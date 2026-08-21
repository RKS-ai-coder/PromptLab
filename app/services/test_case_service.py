from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.schemas import TestCaseCreateRequest, TestCaseUpdateRequest
from sqlalchemy.exc import IntegrityError
from app.core.exceptions import raise_conflict_from_integrity_error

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



# Test case operations
def create_test_case(
    db: Session,
    project_id: int,
    owner_id: int,
    payload: TestCaseCreateRequest,
) -> models.TestCase | None:
    project = get_project_for_user(db=db, project_id=project_id, owner_id=owner_id)
    if not project:
        return None

    test_case = models.TestCase(
        project_id=project.id,
        title=payload.title,
        input_text=payload.input_text,
        expected_notes=payload.expected_notes,
    )

    db.add(test_case)
    
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise_conflict_from_integrity_error(
            exc,
            default_detail="A test case with this title already exists in this project.",
        )
    
    db.refresh(test_case)

    return test_case


def get_test_cases_for_project(
    db: Session,
    project_id: int,
    owner_id: int,
) -> list[models.TestCase] | None:
    project = get_project_for_user(db=db, project_id=project_id, owner_id=owner_id)
    if not project:
        return None

    stmt = (
        select(models.TestCase)
        .where(models.TestCase.project_id == project_id)
        .order_by(models.TestCase.created_at.desc())
    )
    return list(db.scalars(stmt).all())


def get_test_case_for_user(
    db: Session,
    test_case_id: int,
    owner_id: int,
) -> models.TestCase | None:
    stmt = (
        select(models.TestCase)
        .join(models.Project, models.TestCase.project_id == models.Project.id)
        .where(
            models.TestCase.id == test_case_id,
            models.Project.owner_id == owner_id,
        )
    )
    return db.scalar(stmt)


def update_test_case(
    db: Session,
    test_case: models.TestCase,
    payload: TestCaseUpdateRequest,
) -> models.TestCase:
    if payload.title is not None:
        test_case.title = payload.title

    if payload.input_text is not None:
        test_case.input_text = payload.input_text

    if payload.expected_notes is not None:
        test_case.expected_notes = payload.expected_notes

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise_conflict_from_integrity_error(
            exc,
            default_detail="A test case with this title already exists in this project.",
        )

    db.refresh(test_case)

    return test_case


def delete_test_case(
    db: Session,
    test_case: models.TestCase,
) -> None:
    db.delete(test_case)
    db.commit()