from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from sqlalchemy.exc import IntegrityError

from app import models
from app.schemas import EvalResultCreateRequest, EvalResultUpdateRequest
from app.core.exceptions import raise_conflict_from_integrity_error


# EvalRun ownership helper
def get_eval_run_for_user(
    db: Session,
    eval_run_id: int,
    owner_id: int,
) -> models.EvalRun | None:
    stmt = (
        select(models.EvalRun)
        .join(models.Project, models.EvalRun.project_id == models.Project.id)
        .where(
            models.EvalRun.id == eval_run_id,
            models.Project.owner_id == owner_id,
        )
    )
    return db.scalar(stmt)


# TestCase project consistency helper
def get_test_case_for_project(
    db: Session,
    test_case_id: int,
    project_id: int,
    owner_id: int,
) -> models.TestCase | None:
    stmt = (
        select(models.TestCase)
        .join(models.Project, models.TestCase.project_id == models.Project.id)
        .where(
            models.TestCase.id == test_case_id,
            models.Project.id == project_id,
            models.Project.owner_id == owner_id,
        )
    )
    return db.scalar(stmt)


# EvalResult CRUD
def create_eval_result(
    db: Session,
    eval_run_id: int,
    owner_id: int,
    payload: EvalResultCreateRequest,
) -> models.EvalResults | None:
    eval_run = get_eval_run_for_user(
        db=db,
        eval_run_id=eval_run_id,
        owner_id=owner_id,
    )
    if not eval_run:
        return None

    test_case = get_test_case_for_project(
        db=db,
        test_case_id=payload.test_case_id,
        project_id=eval_run.project_id,
        owner_id=owner_id,
    )
    if not test_case:
        return None

    eval_result = models.EvalResults(
        run_id=eval_run.id,
        test_case_id=test_case.id,
        output_text=payload.output_text,
        score=payload.score,
        notes=payload.notes,
    )

    db.add(eval_result)

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise_conflict_from_integrity_error(
            exc,
            default_detail="An eval result for this test case already exists in this run.",
        )

    db.refresh(eval_result)
    return eval_result


def get_results_for_run(
    db: Session,
    eval_run_id: int,
    owner_id: int,
) -> list[models.EvalResults] | None:
    eval_run = get_eval_run_for_user(
        db=db,
        eval_run_id=eval_run_id,
        owner_id=owner_id,
    )
    if not eval_run:
        return None

    stmt = (
        select(models.EvalResults)
        .options(
            selectinload(models.EvalResults.criterion_results)
        )
        .where(models.EvalResults.run_id == eval_run_id)
        .order_by(models.EvalResults.id)
    )
    return list(db.scalars(stmt).all())


def get_result_for_user(
    db: Session,
    eval_result_id: int,
    owner_id: int,
) -> models.EvalResults | None:
    stmt = (
        select(models.EvalResults)
        .options(
            selectinload(models.EvalResults.criterion_results)
        )
        .join(models.EvalRun, models.EvalResults.run_id == models.EvalRun.id)
        .join(models.Project, models.EvalRun.project_id == models.Project.id)
        .where(
            models.EvalResults.id == eval_result_id,
            models.Project.owner_id == owner_id,
        )
    )
    return db.scalar(stmt)


def update_eval_result(
    db: Session,
    eval_result: models.EvalResults,
    payload: EvalResultUpdateRequest,
) -> models.EvalResults:
    if payload.output_text is not None:
        eval_result.output_text = payload.output_text

    if payload.score is not None:
        eval_result.score = payload.score

    if payload.notes is not None:
        eval_result.notes = payload.notes

    db.commit()
    db.refresh(eval_result)
    return eval_result


def delete_eval_result(
    db: Session,
    eval_result: models.EvalResults,
) -> None:
    db.delete(eval_result)
    db.commit()


def get_run_summary(
    db: Session,
    eval_run_id: int,
    owner_id: int,
) -> dict | None:
    results = get_results_for_run(
        db=db,
        eval_run_id=eval_run_id,
        owner_id=owner_id,
    )
    if results is None:
        return None

    scores = [
        result.score
        for result in results
        if result.score is not None
    ]

    average_score = (
        round(sum(scores) / len(scores), 2)
        if scores
        else None
    )

    return {
        "run_id": eval_run_id,
        "total_results": len(results),
        "average_score": average_score,
    }