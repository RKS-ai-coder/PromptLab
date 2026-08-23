from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.schemas import EvalRunCreateRequest, EvalRunUpdateRequest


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


# PromptVersion ownership + project validation helper
def get_prompt_version_for_project(
    db: Session,
    prompt_version_id: int,
    project_id: int,
    owner_id: int,
) -> models.PromptVersion | None:
    stmt = (
        select(models.PromptVersion)
        .join(models.Prompt, models.PromptVersion.prompt_id == models.Prompt.id)
        .join(models.Project, models.Prompt.project_id == models.Project.id)
        .where(
            models.PromptVersion.id == prompt_version_id,
            models.Project.id == project_id,
            models.Project.owner_id == owner_id,
        )
    )
    return db.scalar(stmt)



# Eval run CRUD
def create_eval_run(
    db: Session,
    project_id: int,
    owner_id: int,
    payload: EvalRunCreateRequest,
) -> models.EvalRun | None:
    project = get_project_for_user(db=db, project_id=project_id, owner_id=owner_id)
    if not project:
        return None

    prompt_version = get_prompt_version_for_project(
        db=db,
        prompt_version_id=payload.prompt_version_id,
        project_id=project_id,
        owner_id=owner_id,
    )
    if not prompt_version:
        return None

    rubric = None

    if payload.rubric_id is not None:
        rubric = get_rubric_for_project(
            db=db,
            rubric_id=payload.rubric_id,
            project_id=project_id,
            owner_id=owner_id,
        )

        if not rubric:
            return None

    eval_run = models.EvalRun(
        project_id=project.id,
        prompt_version_id=prompt_version.id,
        rubric_id=rubric.id if rubric else None,
        name=payload.name,
        description=payload.description,
        status="draft",
        created_by=owner_id,
    )

    db.add(eval_run)
    db.commit()
    db.refresh(eval_run)

    return eval_run


def get_eval_runs_for_project(
    db: Session,
    project_id: int,
    owner_id: int,
) -> list[models.EvalRun] | None:
    project = get_project_for_user(db=db, project_id=project_id, owner_id=owner_id)
    if not project:
        return None

    stmt = (
        select(models.EvalRun)
        .where(models.EvalRun.project_id == project_id)
        .order_by(models.EvalRun.created_at.desc())
    )
    return list(db.scalars(stmt).all())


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


def update_eval_run(
    db: Session,
    eval_run: models.EvalRun,
    payload: EvalRunUpdateRequest,
) -> models.EvalRun:
    if payload.name is not None:
        eval_run.name = payload.name

    if payload.description is not None:
        eval_run.description = payload.description

    if payload.status is not None:
        eval_run.status = payload.status

    if payload.prompt_version_id is not None:
        eval_run.prompt_version_id = payload.prompt_version_id

    if payload.rubric_id is not None:
        eval_run.rubric_id = payload.rubric_id

    db.commit()
    db.refresh(eval_run)

    return eval_run


def delete_eval_run(
    db: Session,
    eval_run: models.EvalRun,
) -> None:
    db.delete(eval_run)
    db.commit()


def get_rubric_for_project(
    db: Session,
    rubric_id: int,
    project_id: int,
    owner_id: int,
) -> models.EvalRubric | None:
    stmt = (
        select(models.EvalRubric)
        .where(
            models.EvalRubric.id == rubric_id,
            models.EvalRubric.project_id == project_id,
        )
        .join(
            models.Project,
            models.EvalRubric.project_id == models.Project.id,
        )
        .where(
            models.Project.owner_id == owner_id,
        )
    )
    return db.scalar(stmt)