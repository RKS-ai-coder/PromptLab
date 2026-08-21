from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app import models
from app.schemas import (
    PromptCreateRequest,
    PromptUpdateRequest,
    PromptVersionCreateRequest,
    PromptVersionUpdateRequest,
)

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



# Prompt operations
def create_prompt(
    db: Session,
    project_id: int,
    owner_id: int,
    payload: PromptCreateRequest,
) -> models.Prompt | None:
    project = get_project_for_user(db=db, project_id=project_id, owner_id=owner_id)
    if not project:
        return None

    prompt = models.Prompt(
        project_id=project.id,
        title=payload.title,
        description=payload.description,
    )

    db.add(prompt)

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise_conflict_from_integrity_error(
            exc,
            default_detail="A prompt with this title already exists in this project.",
        )

    db.refresh(prompt)

    return prompt


def get_prompts_for_project(
    db: Session,
    project_id: int,
    owner_id: int,
) -> list[models.Prompt] | None:
    project = get_project_for_user(db=db, project_id=project_id, owner_id=owner_id)
    if not project:
        return None

    stmt = (
        select(models.Prompt)
        .where(models.Prompt.project_id == project_id)
        .order_by(models.Prompt.created_at.desc())
    )
    return list(db.scalars(stmt).all())


def get_prompt_for_user(
    db: Session,
    prompt_id: int,
    owner_id: int,
) -> models.Prompt | None:
    stmt = (
        select(models.Prompt)
        .join(models.Project, models.Prompt.project_id == models.Project.id)
        .where(
            models.Prompt.id == prompt_id,
            models.Project.owner_id == owner_id,
        )
    )
    return db.scalar(stmt)


def update_prompt(
    db: Session,
    prompt: models.Prompt,
    payload: PromptUpdateRequest,
) -> models.Prompt:
    if payload.title is not None:
        prompt.title = payload.title

    if payload.description is not None:
        prompt.description = payload.description

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise_conflict_from_integrity_error(
            exc,
            default_detail="A prompt with this title already exists in this project.",
        )
    
    db.refresh(prompt)

    return prompt


def delete_prompt(
    db: Session,
    prompt: models.Prompt,
) -> None:
    db.delete(prompt)
    db.commit()



# Prompt version operations
def create_prompt_version(
    db: Session,
    prompt_id: int,
    owner_id: int,
    payload: PromptVersionCreateRequest,
) -> models.PromptVersion | None:
    prompt = get_prompt_for_user(db=db, prompt_id=prompt_id, owner_id=owner_id)
    if not prompt:
        return None

    latest_version_stmt = select(func.max(models.PromptVersion.version_number)).where(
        models.PromptVersion.prompt_id == prompt_id
    )
    latest_version = db.scalar(latest_version_stmt)
    next_version_number = 1 if latest_version is None else latest_version + 1

    prompt_version = models.PromptVersion(
        prompt_id=prompt.id,
        version_number=next_version_number,
        content=payload.content,
        change_notes=payload.change_notes,
    )

    db.add(prompt_version)
    
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise_conflict_from_integrity_error(
            exc,
            default_detail="This prompt version already exists.",
        )
    
    db.refresh(prompt_version)

    return prompt_version


def get_versions_for_prompt(
    db: Session,
    prompt_id: int,
    owner_id: int,
) -> list[models.PromptVersion] | None:
    prompt = get_prompt_for_user(db=db, prompt_id=prompt_id, owner_id=owner_id)
    if not prompt:
        return None

    stmt = (
        select(models.PromptVersion)
        .where(models.PromptVersion.prompt_id == prompt_id)
        .order_by(models.PromptVersion.version_number.desc())
    )
    return list(db.scalars(stmt).all())


def get_prompt_version_for_user(
    db: Session,
    version_id: int,
    owner_id: int,
) -> models.PromptVersion | None:
    stmt = (
        select(models.PromptVersion)
        .join(models.Prompt, models.PromptVersion.prompt_id == models.Prompt.id)
        .join(models.Project, models.Prompt.project_id == models.Project.id)
        .where(
            models.PromptVersion.id == version_id,
            models.Project.owner_id == owner_id,
        )
    )
    return db.scalar(stmt)


def update_prompt_version(
    db: Session,
    prompt_version: models.PromptVersion,
    payload: PromptVersionUpdateRequest,
) -> models.PromptVersion:
    if payload.content is not None:
        prompt_version.content = payload.content

    if payload.change_notes is not None:
        prompt_version.change_notes = payload.change_notes

    db.commit()
    db.refresh(prompt_version)

    return prompt_version


def delete_prompt_version(
    db: Session,
    prompt_version: models.PromptVersion,
) -> None:
    db.delete(prompt_version)
    db.commit()