from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.core.database import SessionLocal
from app.core.security import hash_password


DEMO_USERNAME = "demo_user"
DEMO_EMAIL = "demo@promptlab.dev"
DEMO_PASSWORD = "demo12345"


def get_or_create_demo_user(db: Session) -> models.User:
    stmt = select(models.User).where(models.User.email == DEMO_EMAIL)
    user = db.scalar(stmt)

    if user:
        return user

    user = models.User(
        username=DEMO_USERNAME,
        email=DEMO_EMAIL,
        password=hash_password(DEMO_PASSWORD),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def get_or_create_project(db: Session, owner_id: int) -> models.Project:
    stmt = select(models.Project).where(
        models.Project.owner_id == owner_id,
        models.Project.name == "Customer Support Prompt Evaluation",
    )
    project = db.scalar(stmt)

    if project:
        return project

    project = models.Project(
        owner_id=owner_id,
        name="Customer Support Prompt Evaluation",
        description="Evaluate prompt versions for customer support assistant behavior.",
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


def get_or_create_prompt(db: Session, project_id: int) -> models.Prompt:
    stmt = select(models.Prompt).where(
        models.Prompt.project_id == project_id,
        models.Prompt.title == "Support Assistant Prompt",
    )
    prompt = db.scalar(stmt)

    if prompt:
        return prompt

    prompt = models.Prompt(
        project_id=project_id,
        title="Support Assistant Prompt",
        description="Prompt used to evaluate support assistant quality.",
    )
    db.add(prompt)
    db.commit()
    db.refresh(prompt)
    return prompt


def get_or_create_prompt_version(db: Session, prompt_id: int) -> models.PromptVersion:
    stmt = select(models.PromptVersion).where(
        models.PromptVersion.prompt_id == prompt_id,
        models.PromptVersion.version_number == 1,
    )
    version = db.scalar(stmt)

    if version:
        return version

    version = models.PromptVersion(
        prompt_id=prompt_id,
        version_number=1,
        content=(
            "You are a helpful and professional customer support assistant. "
            "Respond clearly, politely, and concisely. "
            "If the user reports a billing or refund issue, apologize, acknowledge the issue, "
            "and guide them through the next best step."
        ),
        change_notes="Initial baseline support prompt.",
    )
    db.add(version)
    db.commit()
    db.refresh(version)
    return version


def get_or_create_test_case(
    db: Session,
    project_id: int,
    title: str,
    input_text: str,
    expected_notes: str,
) -> models.TestCase:
    stmt = select(models.TestCase).where(
        models.TestCase.project_id == project_id,
        models.TestCase.title == title,
    )
    test_case = db.scalar(stmt)

    if test_case:
        return test_case

    test_case = models.TestCase(
        project_id=project_id,
        title=title,
        input_text=input_text,
        expected_notes=expected_notes,
    )
    db.add(test_case)
    db.commit()
    db.refresh(test_case)
    return test_case


def get_or_create_eval_rubric(db: Session, project_id: int) -> models.EvalRubric:
    stmt = select(models.EvalRubric).where(
        models.EvalRubric.project_id == project_id,
        models.EvalRubric.name == "Customer Support Quality Rubric",
    )
    rubric = db.scalar(stmt)

    if rubric:
        return rubric

    rubric = models.EvalRubric(
        project_id=project_id,
        name="Customer Support Quality Rubric",
        description="Rubric for evaluating customer support response quality.",
    )
    db.add(rubric)
    db.commit()
    db.refresh(rubric)

    c1 = models.EvalCriterion(
        rubric_id=rubric.id,
        name="Empathy & Tone",
        description="Acknowledge frustration and maintain polite, professional tone.",
        weight=50,
        max_score=10,
    )
    c2 = models.EvalCriterion(
        rubric_id=rubric.id,
        name="Actionability",
        description="Provide clear and helpful next steps to resolve the issue.",
        weight=50,
        max_score=10,
    )
    db.add(c1)
    db.add(c2)
    db.commit()
    db.refresh(rubric)
    return rubric


def get_or_create_eval_run(
    db: Session,
    project_id: int,
    prompt_version_id: int,
    rubric_id: int | None,
    created_by: int,
) -> models.EvalRun:
    stmt = select(models.EvalRun).where(
        models.EvalRun.project_id == project_id,
        models.EvalRun.name == "Baseline Support Evaluation",
    )
    eval_run = db.scalar(stmt)

    if eval_run:
        return eval_run

    eval_run = models.EvalRun(
        project_id=project_id,
        prompt_version_id=prompt_version_id,
        rubric_id=rubric_id,
        name="Baseline Support Evaluation",
        description="Initial evaluation run for the baseline support prompt.",
        status="completed",
        created_by=created_by,
    )
    db.add(eval_run)
    db.commit()
    db.refresh(eval_run)
    return eval_run


def get_or_create_eval_result(
    db: Session,
    run_id: int,
    test_case_id: int,
    output_text: str,
    score: int,
    notes: str,
    criterion_evals: list[dict] | None = None,
) -> models.EvalResults:
    stmt = select(models.EvalResults).where(
        models.EvalResults.run_id == run_id,
        models.EvalResults.test_case_id == test_case_id,
    )
    result = db.scalar(stmt)

    if result:
        return result

    result = models.EvalResults(
        run_id=run_id,
        test_case_id=test_case_id,
        output_text=output_text,
        score=score,
        notes=notes,
    )
    db.add(result)
    db.commit()
    db.refresh(result)

    if criterion_evals:
        for ce in criterion_evals:
            c_res = models.EvalCriterionResult(
                eval_result_id=result.id,
                criterion_id=ce["criterion_id"],
                score=ce["score"],
                reason=ce["reason"],
            )
            db.add(c_res)
        db.commit()
        db.refresh(result)

    return result


def seed() -> None:
    db = SessionLocal()

    try:
        print("Seeding PromptLab demo data...")

        user = get_or_create_demo_user(db)
        print(f"✓ Demo user ready: {user.email}")

        project = get_or_create_project(db, owner_id=user.id)
        print(f"✓ Project ready: {project.name}")

        prompt = get_or_create_prompt(db, project_id=project.id)
        print(f"✓ Prompt ready: {prompt.title}")

        prompt_version = get_or_create_prompt_version(db, prompt_id=prompt.id)
        print(f"✓ Prompt version ready: v{prompt_version.version_number}")

        refund_test = get_or_create_test_case(
            db=db,
            project_id=project.id,
            title="Refund request after double charge",
            input_text="I was charged twice for the same order. Can you help me get a refund?",
            expected_notes="Should apologize, acknowledge billing issue, and explain next support/refund steps.",
        )
        print(f"✓ Test case ready: {refund_test.title}")

        delay_test = get_or_create_test_case(
            db=db,
            project_id=project.id,
            title="Delayed order complaint",
            input_text="My order was supposed to arrive 3 days ago and I still haven't received it.",
            expected_notes="Should acknowledge frustration, apologize, and suggest tracking / escalation steps.",
        )
        print(f"✓ Test case ready: {delay_test.title}")

        rubric = get_or_create_eval_rubric(db, project_id=project.id)
        print(f"✓ Rubric ready: {rubric.name}")

        criteria = rubric.criteria

        eval_run = get_or_create_eval_run(
            db=db,
            project_id=project.id,
            prompt_version_id=prompt_version.id,
            rubric_id=rubric.id,
            created_by=user.id,
        )
        print(f"✓ Eval run ready: {eval_run.name}")

        c1_id = criteria[0].id if len(criteria) > 0 else None
        c2_id = criteria[1].id if len(criteria) > 1 else None

        refund_crit_evals = []
        if c1_id:
            refund_crit_evals.append({"criterion_id": c1_id, "score": 8, "reason": "Good polite tone and empathy."})
        if c2_id:
            refund_crit_evals.append({"criterion_id": c2_id, "score": 8, "reason": "Clear steps provided."})

        get_or_create_eval_result(
            db=db,
            run_id=eval_run.id,
            test_case_id=refund_test.id,
            output_text=(
                "I'm sorry you were charged twice for your order. "
                "I can help with that. Please share your order ID, and we’ll verify the duplicate charge "
                "and guide you through the refund process."
            ),
            score=8,
            notes="Good tone and acknowledgement; could mention refund timeline.",
            criterion_evals=refund_crit_evals,
        )
        print("✓ Eval result ready for refund test")

        delay_crit_evals = []
        if c1_id:
            delay_crit_evals.append({"criterion_id": c1_id, "score": 7, "reason": "Good empathy."})
        if c2_id:
            delay_crit_evals.append({"criterion_id": c2_id, "score": 7, "reason": "Could offer faster escalation."})

        get_or_create_eval_result(
            db=db,
            run_id=eval_run.id,
            test_case_id=delay_test.id,
            output_text=(
                "I’m sorry your order hasn’t arrived yet. "
                "Please share your order number so I can help check the shipment status and next steps."
            ),
            score=7,
            notes="Good empathy; could be more explicit about escalation options.",
            criterion_evals=delay_crit_evals,
        )
        print("✓ Eval result ready for delayed-order test")

        print("\nPromptLab demo seed completed successfully.")
        print(f"Demo login email: {DEMO_EMAIL}")
        print(f"Demo login password: {DEMO_PASSWORD}")

    finally:
        db.close()


if __name__ == "__main__":
    seed()