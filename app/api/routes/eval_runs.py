from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.exceptions import LLMProviderError
from app.llm.provider import sanitize_error_message
from app.models import User
from app.schemas import (
    EvalRunCreateRequest,
    EvalRunUpdateRequest,
    EvalRunResponse,
)
from app.services.eval_run_service import (
    create_eval_run,
    get_eval_runs_for_project,
    get_eval_run_for_user,
    update_eval_run,
    delete_eval_run,
)

from app.services.eval_service import execute_evaluation

router = APIRouter(tags=["Eval Runs"])


@router.post(
    "/projects/{project_id}/eval-runs",
    response_model=EvalRunResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_eval_run_route(
    project_id: int,
    payload: EvalRunCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    eval_run = create_eval_run(
        db=db,
        project_id=project_id,
        owner_id=current_user.id,
        payload=payload,
    )

    if not eval_run:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project or prompt version not found",
        )

    return eval_run


@router.get(
    "/projects/{project_id}/eval-runs",
    response_model=list[EvalRunResponse],
)
def list_eval_runs_for_project_route(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    eval_runs = get_eval_runs_for_project(
        db=db,
        project_id=project_id,
        owner_id=current_user.id,
    )

    if eval_runs is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    return eval_runs


@router.get("/eval-runs/{eval_run_id}", response_model=EvalRunResponse)
def get_eval_run_route(
    eval_run_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    eval_run = get_eval_run_for_user(
        db=db,
        eval_run_id=eval_run_id,
        owner_id=current_user.id,
    )

    if not eval_run:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Eval run not found",
        )

    return eval_run


@router.patch("/eval-runs/{eval_run_id}", response_model=EvalRunResponse)
def update_eval_run_route(
    eval_run_id: int,
    payload: EvalRunUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    eval_run = get_eval_run_for_user(
        db=db,
        eval_run_id=eval_run_id,
        owner_id=current_user.id,
    )

    if not eval_run:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Eval run not found",
        )

    updated_eval_run = update_eval_run(
        db=db,
        eval_run=eval_run,
        payload=payload,
    )
    return updated_eval_run


@router.delete("/eval-runs/{eval_run_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_eval_run_route(
    eval_run_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    eval_run = get_eval_run_for_user(
        db=db,
        eval_run_id=eval_run_id,
        owner_id=current_user.id,
    )

    if not eval_run:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Eval run not found",
        )

    delete_eval_run(db=db, eval_run=eval_run)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post(
    "/eval-runs/{eval_run_id}/execute",
    response_model=EvalRunResponse,
)
async def execute_eval_run_route(
    eval_run_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    eval_run = get_eval_run_for_user(
        db=db,
        eval_run_id=eval_run_id,
        owner_id=current_user.id,
    )

    if not eval_run:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Eval run not found",
        )

    if eval_run.status == "running":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Evaluation is already running",
        )

    try:
        return await execute_evaluation(
            db=db,
            eval_run=eval_run,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )
    except LLMProviderError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Evaluation execution failed: {sanitize_error_message(exc)}",
        )