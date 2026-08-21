from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.schemas import ProjectCreateRequest, ProjectUpdateRequest
from sqlalchemy.exc import IntegrityError
from app.core.exceptions import raise_conflict_from_integrity_error


def create_project(db: Session, owner_id: int, payload: ProjectCreateRequest) -> models.Project:
    project = models.Project(
        owner_id=owner_id,
        name=payload.name,
        description=payload.description,
    )

    db.add(project)
    
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise_conflict_from_integrity_error(
            exc,
            default_detail="A project with this name already exists for this user.",
        )

    db.refresh(project)

    return project


def get_projects_for_user(db: Session, owner_id: int) -> list[models.Project]:
    stmt = (
        select(models.Project)
        .where(models.Project.owner_id == owner_id)
        .order_by(models.Project.created_at.desc())
    )
    return list(db.scalars(stmt).all())


def get_project_for_user(db: Session, project_id: int, owner_id: int) -> models.Project | None:
    stmt = select(models.Project).where(
        models.Project.id == project_id,
        models.Project.owner_id == owner_id,
    )
    return db.scalar(stmt)


def update_project(db: Session, project: models.Project, payload: ProjectUpdateRequest,) -> models.Project:
    if payload.name is not None:
        project.name = payload.name

    if payload.description is not None:
        project.description = payload.description

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise_conflict_from_integrity_error(
            exc,
            default_detail="A project with this name already exists for this user.",
        )
    
    db.refresh(project)

    return project


def delete_project(db: Session, project: models.Project) -> None:
    db.delete(project)
    db.commit()