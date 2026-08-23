from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from enum import Enum



# User schemas
class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Auth schemas
class SignupRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=72)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=72)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# Project schemas
class ProjectCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = None


class ProjectUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = None


class ProjectResponse(BaseModel):
    id: int
    owner_id: int
    name: str
    description: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)



# Prompt schemas
class PromptCreateRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=100)
    description: str | None = None


class PromptUpdateRequest(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = None


class PromptResponse(BaseModel):
    id: int
    project_id: int
    title: str
    description: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)



# Prompt Version schemas
class PromptVersionCreateRequest(BaseModel):
    content: str = Field(..., min_length=1)
    change_notes: str | None = None


class PromptVersionUpdateRequest(BaseModel):
    content: str = Field(..., min_length=1)
    change_notes: str | None = None


class PromptVersionResponse(BaseModel):
    id: int
    prompt_id: int
    version_number: int
    content: str
    change_notes: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Test case schemas
class TestCaseCreateRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=100)
    input_text: str = Field(..., min_length=1)
    expected_notes: str | None = None


class TestCaseUpdateRequest(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=100)
    input_text: str | None = Field(default=None, min_length=1)
    expected_notes: str | None = None


class TestCaseResponse(BaseModel):
    id: int
    project_id: int
    title: str
    input_text: str
    expected_notes: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)



# Eval run schemas
class EvalRunStatus(str, Enum):
    draft = "draft"
    running = "running"
    completed = "completed"
    failed = "failed"


class EvalRunCreateRequest(BaseModel):
    prompt_version_id: int
    rubric_id: int | None = None
    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=1000)


class EvalRunUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=1000)
    status: EvalRunStatus | None = None
    prompt_version_id: int | None = None
    rubric_id: int | None = None


class EvalRunResponse(BaseModel):
    id: int
    project_id: int
    prompt_version_id: int
    rubric_id: int | None
    name: str
    description: str | None
    status: EvalRunStatus
    created_by: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)



# Eval Rubric schemas
class EvalRubricCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=1000)


class EvalRubricUpdateRequest(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=1,
        max_length=100,
    )
    description: str | None = Field(
        default=None,
        max_length=1000,
    )


class EvalRubricResponse(BaseModel):
    id: int
    project_id: int
    name: str
    description: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Eval Criterion schemas
class EvalCriterionCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: str = Field(..., min_length=1)
    weight: int = Field(gt=0, le=100)
    max_score: int = Field(default=10, gt=0)


class EvalCriterionUpdateRequest(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=1,
        max_length=100,
    )
    description: str | None = Field(
        default=None,
        min_length=1,
    )
    weight: int | None = Field(
        default=None,
        gt=0,
        le=100,
    )
    max_score: int | None = Field(
        default=None,
        gt=0,
    )


class EvalCriterionResponse(BaseModel):
    id: int
    rubric_id: int
    name: str
    description: str
    weight: int
    max_score: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class EvalRubricDetailResponse(BaseModel):
    id: int
    project_id: int
    name: str
    description: str | None
    criteria: list[EvalCriterionResponse]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Eval Criterion Result schemas
class CriterionEval(BaseModel):
    criterion: str
    score: int
    reason: str


class JudgeEvalResponse(BaseModel):
    criteria: list[CriterionEval]


class EvalCriterionResultResponse(BaseModel):
    id: int
    eval_result_id: int
    criterion_id: int
    score: int
    reason: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Eval Result schemas
class EvalResultCreateRequest(BaseModel):
    test_case_id: int
    output_text: str | None = None
    score: int | None = None
    notes: str | None = None


class EvalResultUpdateRequest(BaseModel):
    output_text: str | None = None
    score: int | None = None
    notes: str | None = None


class EvalResultResponse(BaseModel):
    id: int
    run_id: int
    test_case_id: int
    output_text: str | None
    score: int | None
    notes: str | None
    criterion_results: list[EvalCriterionResultResponse] = []
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Eval Run Summary schemas
class EvalRunSummaryResponse(BaseModel):
    run_id: int
    total_results: int
    average_score: float | None