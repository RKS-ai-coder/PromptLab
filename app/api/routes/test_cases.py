from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models import User
from app.schemas import (
    TestCaseCreateRequest,
    TestCaseUpdateRequest,
    TestCaseResponse,
)
from app.services.test_case_service import (
    create_test_case,
    get_test_cases_for_project,
    get_test_case_for_user,
    update_test_case,
    delete_test_case,
)

router = APIRouter(tags=["Test Cases"])


@router.post(
    "/projects/{project_id}/test-cases",
    response_model=TestCaseResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_test_case_route(
    project_id: int,
    payload: TestCaseCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    test_case = create_test_case(
        db=db,
        project_id=project_id,
        owner_id=current_user.id,
        payload=payload,
    )

    if not test_case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    return test_case


@router.get(
    "/projects/{project_id}/test-cases",
    response_model=list[TestCaseResponse],
)
def list_test_cases_for_project_route(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    test_cases = get_test_cases_for_project(
        db=db,
        project_id=project_id,
        owner_id=current_user.id,
    )

    if test_cases is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    return test_cases


@router.get("/test-cases/{test_case_id}", response_model=TestCaseResponse)
def get_test_case_route(
    test_case_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    test_case = get_test_case_for_user(
        db=db,
        test_case_id=test_case_id,
        owner_id=current_user.id,
    )

    if not test_case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test case not found",
        )

    return test_case


@router.patch("/test-cases/{test_case_id}", response_model=TestCaseResponse)
def update_test_case_route(
    test_case_id: int,
    payload: TestCaseUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    test_case = get_test_case_for_user(
        db=db,
        test_case_id=test_case_id,
        owner_id=current_user.id,
    )

    if not test_case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test case not found",
        )

    updated_test_case = update_test_case(
        db=db,
        test_case=test_case,
        payload=payload,
    )
    return updated_test_case


@router.delete("/test-cases/{test_case_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_test_case_route(
    test_case_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    test_case = get_test_case_for_user(
        db=db,
        test_case_id=test_case_id,
        owner_id=current_user.id,
    )

    if not test_case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test case not found",
        )

    delete_test_case(db=db, test_case=test_case)
    return Response(status_code=status.HTTP_204_NO_CONTENT)