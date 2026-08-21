from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models import User
from app.schemas import (
    EvalRubricCreateRequest,
    EvalRubricUpdateRequest,
    EvalRubricResponse,
    EvalRubricDetailResponse,
    EvalCriterionCreateRequest,
    EvalCriterionUpdateRequest,
    EvalCriterionResponse,
)
from app.services.eval_rubric_service import (
    create_rubric,
    get_rubrics_for_project,
    get_rubric_for_project,
    get_rubric_for_user,
    update_rubric,
    delete_rubric,
    create_criterion,
    get_criteria_for_rubric,
    get_criterion,
    update_criterion,
    delete_criterion,
)

router = APIRouter(tags=["Eval Rubrics"])


@router.post(
    "/projects/{project_id}/rubrics",
    response_model=EvalRubricResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_rubric_route(
    project_id: int,
    payload: EvalRubricCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rubric = create_rubric(
        db=db,
        project_id=project_id,
        owner_id=current_user.id,
        payload=payload,
    )

    if not rubric:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    return rubric


@router.get(
    "/projects/{project_id}/rubrics",
    response_model=list[EvalRubricResponse],
)
def list_rubrics_route(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rubrics = get_rubrics_for_project(
        db=db,
        project_id=project_id,
        owner_id=current_user.id,
    )

    if rubrics is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    return rubrics


@router.get(
    "/rubrics/{rubric_id}",
    response_model=EvalRubricDetailResponse,
)
def get_rubric_route(
    rubric_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rubric = get_rubric_for_user(
        db=db,
        rubric_id=rubric_id,
        owner_id=current_user.id,
    )

    if not rubric:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rubric not found",
        )

    return rubric


@router.patch(
    "/rubrics/{rubric_id}",
    response_model=EvalRubricResponse,
)
def update_rubric_route(
    rubric_id: int,
    payload: EvalRubricUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rubric = get_rubric_for_user(
        db=db,
        rubric_id=rubric_id,
        owner_id=current_user.id,
    )

    if not rubric:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rubric not found",
        )

    return update_rubric(
        db=db,
        rubric=rubric,
        payload=payload,
    )


@router.delete(
    "/rubrics/{rubric_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_rubric_route(
    rubric_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rubric = get_rubric_for_user(
        db=db,
        rubric_id=rubric_id,
        owner_id=current_user.id,
    )

    if not rubric:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rubric not found",
        )

    delete_rubric(
        db=db,
        rubric=rubric,
    )

    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post(
    "/rubrics/{rubric_id}/criteria",
    response_model=EvalCriterionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_criterion_route(
    rubric_id: int,
    payload: EvalCriterionCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rubric = get_rubric_for_user(
        db=db,
        rubric_id=rubric_id,
        owner_id=current_user.id,
    )

    if not rubric:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rubric not found",
        )

    try:
        return create_criterion(
            db=db,
            rubric=rubric,
            payload=payload,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.get(
    "/rubrics/{rubric_id}/criteria",
    response_model=list[EvalCriterionResponse],
)
def list_criteria_route(
    rubric_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rubric = get_rubric_for_user(
        db=db,
        rubric_id=rubric_id,
        owner_id=current_user.id,
    )

    if not rubric:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rubric not found",
        )

    return get_criteria_for_rubric(
        db=db,
        rubric_id=rubric_id,
    )


@router.patch(
    "/rubrics/{rubric_id}/criteria/{criterion_id}",
    response_model=EvalCriterionResponse,
)
def update_criterion_route(
    rubric_id: int,
    criterion_id: int,
    payload: EvalCriterionUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    criterion = get_criterion(
        db=db,
        criterion_id=criterion_id,
        rubric_id=rubric_id,
        owner_id=current_user.id,
    )

    if not criterion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Criterion not found",
        )

    try:
        return update_criterion(
            db=db,
            criterion=criterion,
            payload=payload,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.delete(
    "/rubrics/{rubric_id}/criteria/{criterion_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_criterion_route(
    rubric_id: int,
    criterion_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    criterion = get_criterion(
        db=db,
        criterion_id=criterion_id,
        rubric_id=rubric_id,
        owner_id=current_user.id,
    )

    if not criterion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Criterion not found",
        )

    delete_criterion(
        db=db,
        criterion=criterion,
    )

    return Response(status_code=status.HTTP_204_NO_CONTENT)