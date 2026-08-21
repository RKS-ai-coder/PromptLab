from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.schemas import (
    EvalRubricCreateRequest,
    EvalRubricUpdateRequest,
    EvalCriterionCreateRequest,
    EvalCriterionUpdateRequest,
)


# Project lookup helper
def get_project_for_user(
    db: Session,
    project_id: int,
    owner_id: int,
) -> models.Project | None:
    stmt = select(models.Project).where(
        models.Project.id == project_id,
        models.Project.owner_id == owner_id,
    )
    return db.scalar(stmt)


# Rubric lookup helper
def get_rubric_for_project(
    db: Session,
    rubric_id: int,
    project_id: int,
    owner_id: int,
) -> models.EvalRubric | None:
    stmt = (
        select(models.EvalRubric)
        .join(
            models.Project,
            models.EvalRubric.project_id == models.Project.id,
        )
        .where(
            models.EvalRubric.id == rubric_id,
            models.EvalRubric.project_id == project_id,
            models.Project.owner_id == owner_id,
        )
    )

    return db.scalar(stmt)


def get_rubric_for_user(
    db: Session,
    rubric_id: int,
    owner_id: int,
) -> models.EvalRubric | None:
    stmt = (
        select(models.EvalRubric)
        .join(
            models.Project,
            models.EvalRubric.project_id == models.Project.id,
        )
        .where(
            models.EvalRubric.id == rubric_id,
            models.Project.owner_id == owner_id,
        )
    )

    return db.scalar(stmt)


# Rubric CRUD
def create_rubric(
    db: Session,
    project_id: int,
    owner_id: int,
    payload: EvalRubricCreateRequest,
) -> models.EvalRubric | None:

    project = get_project_for_user(
        db=db,
        project_id=project_id,
        owner_id=owner_id,
    )

    if not project:
        return None

    rubric = models.EvalRubric(
        project_id=project.id,
        name=payload.name,
        description=payload.description,
    )

    db.add(rubric)
    db.commit()
    db.refresh(rubric)

    return rubric


def get_rubrics_for_project(
    db: Session,
    project_id: int,
    owner_id: int,
) -> list[models.EvalRubric] | None:

    project = get_project_for_user(
        db=db,
        project_id=project_id,
        owner_id=owner_id,
    )

    if not project:
        return None

    stmt = (
        select(models.EvalRubric)
        .where(
            models.EvalRubric.project_id == project_id
        )
        .order_by(
            models.EvalRubric.created_at.desc()
        )
    )

    return list(db.scalars(stmt).all())


def get_rubric_detail(
    db: Session,
    rubric_id: int,
    owner_id: int,
) -> models.EvalRubric | None:

    return get_rubric_for_user(
        db=db,
        rubric_id=rubric_id,
        owner_id=owner_id,
    )


def update_rubric(
    db: Session,
    rubric: models.EvalRubric,
    payload: EvalRubricUpdateRequest,
) -> models.EvalRubric:

    if payload.name is not None:
        rubric.name = payload.name

    if payload.description is not None:
        rubric.description = payload.description

    db.commit()
    db.refresh(rubric)

    return rubric


def delete_rubric(
    db: Session,
    rubric: models.EvalRubric,
) -> None:

    db.delete(rubric)
    db.commit()


# Criterion lookup helper
def get_criterion(
    db: Session,
    criterion_id: int,
    rubric_id: int,
    owner_id: int,
) -> models.EvalCriterion | None:

    stmt = (
        select(models.EvalCriterion)
        .join(
            models.EvalRubric,
            models.EvalCriterion.rubric_id
            == models.EvalRubric.id,
        )
        .join(
            models.Project,
            models.EvalRubric.project_id
            == models.Project.id,
        )
        .where(
            models.EvalCriterion.id == criterion_id,
            models.EvalCriterion.rubric_id == rubric_id,
            models.Project.owner_id == owner_id,
        )
    )

    return db.scalar(stmt)


def get_criteria_for_rubric(
    db: Session,
    rubric_id: int,
) -> list[models.EvalCriterion]:

    stmt = (
        select(models.EvalCriterion)
        .where(
            models.EvalCriterion.rubric_id == rubric_id
        )
        .order_by(
            models.EvalCriterion.id
        )
    )

    return list(db.scalars(stmt).all())


# Criterion weight helper
def get_total_weight(
    db: Session,
    rubric_id: int,
    exclude_criterion_id: int | None = None,
) -> int:

    criteria = get_criteria_for_rubric(
        db=db,
        rubric_id=rubric_id,
    )

    total = 0

    for criterion in criteria:
        if (
            exclude_criterion_id is not None
            and criterion.id == exclude_criterion_id
        ):
            continue

        total += criterion.weight

    return total


# Criterion CRUD
def create_criterion(
    db: Session,
    rubric: models.EvalRubric,
    payload: EvalCriterionCreateRequest,
) -> models.EvalCriterion:

    total_weight = get_total_weight(
        db=db,
        rubric_id=rubric.id,
    )

    if total_weight + payload.weight > 100:
        raise ValueError(
            f"Total criterion weight cannot exceed 100. "
            f"Current weight: {total_weight}, "
            f"requested: {payload.weight}."
        )

    criterion = models.EvalCriterion(
        rubric_id=rubric.id,
        name=payload.name,
        description=payload.description,
        weight=payload.weight,
        max_score=payload.max_score,
    )

    db.add(criterion)
    db.commit()
    db.refresh(criterion)

    return criterion


def update_criterion(
    db: Session,
    criterion: models.EvalCriterion,
    payload: EvalCriterionUpdateRequest,
) -> models.EvalCriterion:

    new_weight = (
        payload.weight
        if payload.weight is not None
        else criterion.weight
    )

    total_weight = get_total_weight(
        db=db,
        rubric_id=criterion.rubric_id,
        exclude_criterion_id=criterion.id,
    )

    if total_weight + new_weight > 100:
        raise ValueError(
            f"Total criterion weight cannot exceed 100. "
            f"Current weight excluding this criterion: {total_weight}, "
            f"requested: {new_weight}."
        )

    if payload.name is not None:
        criterion.name = payload.name

    if payload.description is not None:
        criterion.description = payload.description

    if payload.weight is not None:
        criterion.weight = payload.weight

    if payload.max_score is not None:
        criterion.max_score = payload.max_score

    db.commit()
    db.refresh(criterion)

    return criterion


def delete_criterion(
    db: Session,
    criterion: models.EvalCriterion,
) -> None:

    db.delete(criterion)
    db.commit()


# Rubric validation
def validate_rubric(
    db: Session,
    rubric: models.EvalRubric,
) -> None:

    criteria = get_criteria_for_rubric(
        db=db,
        rubric_id=rubric.id,
    )

    if not criteria:
        raise ValueError(
            "Rubric must contain at least one criterion."
        )

    total_weight = sum(
        criterion.weight
        for criterion in criteria
    )

    if total_weight != 100:
        raise ValueError(
            f"Rubric weights must total 100. "
            f"Current total: {total_weight}."
        )