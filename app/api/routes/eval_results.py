from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models import User
from app.schemas import (
    EvalResultCreateRequest,
    EvalResultUpdateRequest,
    EvalResultResponse,
    EvalRunSummaryResponse,
)
from app.services.eval_result_service import (
    create_eval_result,
    get_results_for_run,
    get_result_for_user,
    update_eval_result,
    delete_eval_result,
    get_run_summary,
)


router = APIRouter(tags=["Evaluation Results"])


@router.post(
    "/eval-runs/{eval_run_id}/results",
    response_model=EvalResultResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_eval_result_route(
    eval_run_id: int,
    payload: EvalResultCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = create_eval_result(
        db=db,
        eval_run_id=eval_run_id,
        owner_id=current_user.id,
        payload=payload,
    )

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evaluation run or test case not found",
        )

    return result


@router.get(
    "/eval-runs/{eval_run_id}/results",
    response_model=list[EvalResultResponse],
)
def list_eval_results_route(
    eval_run_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    results = get_results_for_run(
        db=db,
        eval_run_id=eval_run_id,
        owner_id=current_user.id,
    )

    if results is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evaluation run not found",
        )

    return results


@router.get(
    "/eval-results/{eval_result_id}",
    response_model=EvalResultResponse,
)
def get_eval_result_route(
    eval_result_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = get_result_for_user(
        db=db,
        eval_result_id=eval_result_id,
        owner_id=current_user.id,
    )

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evaluation result not found",
        )

    return result


@router.patch(
    "/eval-results/{eval_result_id}",
    response_model=EvalResultResponse,
)
def update_eval_result_route(
    eval_result_id: int,
    payload: EvalResultUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = get_result_for_user(
        db=db,
        eval_result_id=eval_result_id,
        owner_id=current_user.id,
    )

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evaluation result not found",
        )

    updated_result = update_eval_result(
        db=db,
        eval_result=result,
        payload=payload,
    )
    return updated_result


@router.delete(
    "/eval-results/{eval_result_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_eval_result_route(
    eval_result_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = get_result_for_user(
        db=db,
        eval_result_id=eval_result_id,
        owner_id=current_user.id,
    )

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evaluation result not found",
        )

    delete_eval_result(db=db, eval_result=result)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get(
    "/eval-runs/{eval_run_id}/summary",
    response_model=EvalRunSummaryResponse,
)
def get_eval_run_summary_route(
    eval_run_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    summary = get_run_summary(
        db=db,
        eval_run_id=eval_run_id,
        owner_id=current_user.id,
    )

    if summary is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evaluation run not found",
        )

    return summary