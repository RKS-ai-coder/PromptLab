from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models import User
from app.schemas import (
    PromptCreateRequest,
    PromptUpdateRequest,
    PromptResponse,
    PromptVersionCreateRequest,
    PromptVersionUpdateRequest,
    PromptVersionResponse,
)
from app.services.prompt_service import (
    create_prompt,
    get_prompts_for_project,
    get_prompt_for_user,
    update_prompt,
    delete_prompt,
    create_prompt_version,
    get_versions_for_prompt,
    get_prompt_version_for_user,
    update_prompt_version,
    delete_prompt_version,
)

router = APIRouter(tags=["Prompts"])



# Prompt routes
@router.post(
    "/projects/{project_id}/prompts",
    response_model=PromptResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_prompt_route(
    project_id: int,
    payload: PromptCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    prompt = create_prompt(
        db=db,
        project_id=project_id,
        owner_id=current_user.id,
        payload=payload,
    )

    if not prompt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    return prompt


@router.get(
    "/projects/{project_id}/prompts",
    response_model=list[PromptResponse],
)
def list_prompts_for_project_route(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    prompts = get_prompts_for_project(
        db=db,
        project_id=project_id,
        owner_id=current_user.id,
    )

    if prompts is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    return prompts


@router.get("/prompts/{prompt_id}", response_model=PromptResponse)
def get_prompt_route(
    prompt_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    prompt = get_prompt_for_user(
        db=db,
        prompt_id=prompt_id,
        owner_id=current_user.id,
    )

    if not prompt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prompt not found",
        )

    return prompt


@router.patch("/prompts/{prompt_id}", response_model=PromptResponse)
def update_prompt_route(
    prompt_id: int,
    payload: PromptUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    prompt = get_prompt_for_user(
        db=db,
        prompt_id=prompt_id,
        owner_id=current_user.id,
    )

    if not prompt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prompt not found",
        )

    updated_prompt = update_prompt(db=db, prompt=prompt, payload=payload)
    return updated_prompt


@router.delete("/prompts/{prompt_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_prompt_route(
    prompt_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    prompt = get_prompt_for_user(
        db=db,
        prompt_id=prompt_id,
        owner_id=current_user.id,
    )

    if not prompt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prompt not found",
        )

    delete_prompt(db=db, prompt=prompt)
    return Response(status_code=status.HTTP_204_NO_CONTENT)




# Prompt version routes
@router.post(
    "/prompts/{prompt_id}/versions",
    response_model=PromptVersionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_prompt_version_route(
    prompt_id: int,
    payload: PromptVersionCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    prompt_version = create_prompt_version(
        db=db,
        prompt_id=prompt_id,
        owner_id=current_user.id,
        payload=payload,
    )

    if not prompt_version:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prompt not found",
        )

    return prompt_version


@router.get(
    "/prompts/{prompt_id}/versions",
    response_model=list[PromptVersionResponse],
)
def list_prompt_versions_route(
    prompt_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    versions = get_versions_for_prompt(
        db=db,
        prompt_id=prompt_id,
        owner_id=current_user.id,
    )

    if versions is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prompt not found",
        )

    return versions


@router.patch(
    "/prompt-versions/{version_id}",
    response_model=PromptVersionResponse,
)
def update_prompt_version_route(
    version_id: int,
    payload: PromptVersionUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    prompt_version = get_prompt_version_for_user(
        db=db,
        version_id=version_id,
        owner_id=current_user.id,
    )

    if not prompt_version:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prompt version not found",
        )

    updated_version = update_prompt_version(
        db=db,
        prompt_version=prompt_version,
        payload=payload,
    )
    return updated_version


@router.delete(
    "/prompt-versions/{version_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_prompt_version_route(
    version_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    prompt_version = get_prompt_version_for_user(
        db=db,
        version_id=version_id,
        owner_id=current_user.id,
    )

    if not prompt_version:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prompt version not found",
        )

    delete_prompt_version(db=db, prompt_version=prompt_version)
    return Response(status_code=status.HTTP_204_NO_CONTENT)