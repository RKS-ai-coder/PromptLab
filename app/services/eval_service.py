from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.llm.service import LLMService
from app.llm.judge import JudgeService
from app.llm.scoring import calculate_weighted_score
from app.models import EvalRun, EvalResults, PromptVersion, TestCase, EvalCriterionResult, EvalRubric
from app.services.eval_rubric_service import validate_rubric


async def execute_evaluation(
    db: Session,
    eval_run: EvalRun,
    llm_service: LLMService | None = None,
    judge_service: JudgeService | None = None,
) -> EvalRun:
    run_id = eval_run.id

    prompt_version = db.scalar(
        select(PromptVersion).where(
            PromptVersion.id == eval_run.prompt_version_id
        )
    )
    if not prompt_version:
        raise ValueError("Prompt version not found")

    if not eval_run.rubric_id:
        raise ValueError(
            "Evaluation run must have a rubric before execution."
        )

    rubric = db.scalar(
        select(EvalRubric)
        .options(selectinload(EvalRubric.criteria))
        .where(EvalRubric.id == eval_run.rubric_id)
    )
    if not rubric:
        raise ValueError("Rubric not found.")

    validate_rubric(
        db=db,
        rubric=rubric,
    )

    # Check if specific test cases are pre-assigned in this evaluation run
    existing_results = list(
        db.scalars(
            select(EvalResults).where(EvalResults.run_id == run_id)
        ).all()
    )

    if existing_results:
        selected_tc_ids = [res.test_case_id for res in existing_results]
        test_cases = list(
            db.scalars(
                select(TestCase)
                .where(TestCase.id.in_(selected_tc_ids))
                .order_by(TestCase.id)
            ).all()
        )
    else:
        test_cases = list(
            db.scalars(
                select(TestCase)
                .where(TestCase.project_id == eval_run.project_id)
                .order_by(TestCase.id)
            ).all()
        )

    if not test_cases:
        raise ValueError(
            "No test cases found for this evaluation run. Please add test cases first."
        )

    criteria = [
        {
            "id": criterion.id,
            "name": criterion.name,
            "description": criterion.description,
            "weight": criterion.weight,
            "max_score": criterion.max_score,
        }
        for criterion in rubric.criteria
    ]

    # Clean up previous results before re-evaluating
    for res in existing_results:
        db.delete(res)
    db.flush()

    eval_run.status = "running"
    db.commit()
    db.refresh(eval_run)

    try:
        if llm_service is None:
            llm_service = LLMService()
        if judge_service is None:
            judge_service = JudgeService()

        for test_case in test_cases:
            output = await llm_service.generate(
                prompt=prompt_version.content,
                input_text=test_case.input_text,
            )

            eval_result = EvalResults(
                run_id=run_id,
                test_case_id=test_case.id,
                output_text=output,
            )
            db.add(eval_result)
            db.flush()

            judge_result = await judge_service.evaluate(
                input_text=test_case.input_text,
                output_text=output,
                criteria=criteria,
            )

            evaluations = []
            for evaluation in judge_result.criteria:
                criterion = next(
                    (
                        item
                        for item in criteria
                        if item["name"] == evaluation.criterion
                    ),
                    None,
                )

                if not criterion:
                    raise ValueError(
                        f"Judge returned unknown criterion: {evaluation.criterion}"
                    )

                if evaluation.score < 0 or evaluation.score > criterion["max_score"]:
                    raise ValueError(
                        f"Judge score {evaluation.score} out of bounds for {evaluation.criterion}"
                    )

                criterion_result = EvalCriterionResult(
                    eval_result_id=eval_result.id,
                    criterion_id=criterion["id"],
                    score=evaluation.score,
                    reason=evaluation.reason,
                )
                db.add(criterion_result)

                evaluations.append(
                    {
                        "criterion": evaluation.criterion,
                        "score": evaluation.score,
                    }
                )

            final_score = calculate_weighted_score(
                criteria=criteria,
                evaluations=evaluations,
            )
            eval_result.score = final_score

        eval_run.status = "completed"
        db.commit()
        db.refresh(eval_run)
        return eval_run

    except Exception:
        db.rollback()
        failed_run = db.scalar(select(EvalRun).where(EvalRun.id == run_id))
        if failed_run:
            failed_run.status = "failed"
            db.commit()
            db.refresh(failed_run)
        raise