from typing import List
from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(100), unique=True)
    email: Mapped[str] = mapped_column(String(150), unique=True)
    password: Mapped[str] = mapped_column(String(255))
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    projects: Mapped[List["Project"]] = relationship(
        back_populates="owner", cascade="all, delete-orphan"
    )


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    owner_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"))
    name: Mapped[str] = mapped_column(String(100))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    owner: Mapped["User"] = relationship(back_populates="projects")
    prompts: Mapped[List["Prompt"]] = relationship(
        back_populates="project", cascade="all, delete-orphan"
    )
    test_cases: Mapped[List["TestCase"]] = relationship(
        back_populates="project", cascade="all, delete-orphan"
    )
    eval_runs: Mapped[List["EvalRun"]] = relationship(
        back_populates="project", cascade="all, delete-orphan"
    )
    eval_rubrics: Mapped[List["EvalRubric"]] = relationship(
        back_populates="project", cascade="all, delete-orphan",
    )

    __table_args__ = (
    UniqueConstraint("owner_id", "name", name="uq_projects_owner_name"),
    )


class Prompt(Base):
    __tablename__ = "prompts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[int] = mapped_column(Integer, ForeignKey("projects.id"))
    title: Mapped[str] = mapped_column(String(100))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    project: Mapped["Project"] = relationship(back_populates="prompts")
    prompt_versions: Mapped[List["PromptVersion"]] = relationship(
        back_populates="prompt", cascade="all, delete-orphan"
    )

    __table_args__ = (
    UniqueConstraint("project_id", "title", name="uq_prompts_project_title"),
    )


class PromptVersion(Base):
    __tablename__ = "prompt_versions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    prompt_id: Mapped[int] = mapped_column(Integer, ForeignKey("prompts.id"))
    version_number: Mapped[int] = mapped_column(Integer)
    content: Mapped[str] = mapped_column(Text)
    change_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    prompt: Mapped["Prompt"] = relationship(back_populates="prompt_versions")
    eval_runs: Mapped[List["EvalRun"]] = relationship(back_populates="prompt_version")

    __table_args__ = (
    UniqueConstraint("prompt_id", "version_number", name="uq_prompt_versions_prompt_version"),
    )


class TestCase(Base):
    __tablename__ = "test_cases"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[int] = mapped_column(Integer, ForeignKey("projects.id"))
    title: Mapped[str] = mapped_column(String(100))
    input_text: Mapped[str] = mapped_column(Text)
    expected_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    project: Mapped["Project"] = relationship(back_populates="test_cases")
    eval_results: Mapped[List["EvalResults"]] = relationship(
        back_populates="test_case"
    )

    __table_args__ = (
    UniqueConstraint("project_id", "title", name="uq_test_cases_project_title"),
    )


class EvalRun(Base):
    __tablename__ = "eval_runs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[int] = mapped_column(Integer, ForeignKey("projects.id"))
    prompt_version_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("prompt_versions.id")
    )
    rubric_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("eval_rubrics.id"), nullable=True,
    )
    name: Mapped[str] = mapped_column(String(100))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(50), server_default="draft")
    created_by: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"))
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    project: Mapped["Project"] = relationship(back_populates="eval_runs")
    prompt_version: Mapped["PromptVersion"] = relationship(back_populates="eval_runs")
    eval_results: Mapped[List["EvalResults"]] = relationship(
        back_populates="eval_run", cascade="all, delete-orphan"
    )
    rubric: Mapped["EvalRubric | None"] = relationship(back_populates="eval_runs")


class EvalResults(Base):
    __tablename__ = "eval_results"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    run_id: Mapped[int] = mapped_column(Integer, ForeignKey("eval_runs.id"))
    test_case_id: Mapped[int] = mapped_column(Integer, ForeignKey("test_cases.id"))
    output_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    score: Mapped[int | None] = mapped_column(Integer, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    eval_run: Mapped["EvalRun"] = relationship(back_populates="eval_results")
    test_case: Mapped["TestCase"] = relationship(back_populates="eval_results")
    criterion_results: Mapped[List["EvalCriterionResult"]] = relationship(
        back_populates="eval_result", cascade="all, delete-orphan"
    )

    __table_args__ = (
    UniqueConstraint("run_id", "test_case_id", name="uq_eval_results_run_test_case"),
    )


class EvalRubric(Base):
    __tablename__ = "eval_rubrics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[int] = mapped_column(Integer, ForeignKey("projects.id"))
    name: Mapped[str] = mapped_column(String(100))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(),
    )
    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(),
    )

    project: Mapped["Project"] = relationship(back_populates="eval_rubrics")
    criteria: Mapped[List["EvalCriterion"]] = relationship(
        back_populates="rubric", cascade="all, delete-orphan"
    )
    eval_runs: Mapped[List["EvalRun"]] = relationship(
        back_populates="rubric"
    )


class EvalCriterion(Base):
    __tablename__ = "eval_criteria"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    rubric_id: Mapped[int] = mapped_column(Integer, ForeignKey("eval_rubrics.id"))
    name: Mapped[str] = mapped_column(String(100))
    description: Mapped[str] = mapped_column(Text)
    weight: Mapped[int] = mapped_column(Integer)
    max_score: Mapped[int] = mapped_column(Integer, default=10)
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(),
    )
    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(),
    )

    rubric: Mapped["EvalRubric"] = relationship(back_populates="criteria")
    results: Mapped[List["EvalCriterionResult"]] = relationship(back_populates="criterion")


class EvalCriterionResult(Base):
    __tablename__ = "eval_criterion_results"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    eval_result_id: Mapped[int] = mapped_column(Integer, ForeignKey("eval_results.id"))
    criterion_id: Mapped[int] = mapped_column(Integer, ForeignKey("eval_criteria.id"))
    score: Mapped[int] = mapped_column(Integer)
    reason: Mapped[str] = mapped_column(Text)
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(),
    )
    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(),
    )

    eval_result: Mapped["EvalResults"] = relationship(back_populates="criterion_results")
    criterion: Mapped["EvalCriterion"] = relationship(back_populates="results")

    __table_args__ = (
    UniqueConstraint("eval_result_id", "criterion_id",name="uq_eval_criterion_result"),
    )