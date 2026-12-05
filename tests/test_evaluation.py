import asyncio
import logging
from unittest.mock import AsyncMock, MagicMock, patch
import pytest

import app.llm.service as llm_service_module
from app.core.config import settings
from app.core.exceptions import LLMConfigurationError, LLMProviderError
from app.llm.judge import JudgeService
from app.llm.scoring import calculate_weighted_score
from app.llm.service import LLMService
from app.schemas import JudgeEvalResponse, CriterionEval
from .utils import create_user, get_auth_headers


def test_scoring_weighted_score():
    criteria = [
        {"name": "Accuracy", "weight": 60, "max_score": 10},
        {"name": "Clarity", "weight": 40, "max_score": 10},
    ]
    evaluations = [
        {"criterion": "Accuracy", "score": 8},
        {"criterion": "Clarity", "score": 9},
    ]

    score = calculate_weighted_score(criteria, evaluations)
    # (8/10)*60 + (9/10)*40 = 48 + 36 = 84
    assert score == 84


def test_scoring_custom_max_score():
    criteria = [
        {"name": "Speed", "weight": 50, "max_score": 5},
        {"name": "Quality", "weight": 50, "max_score": 100},
    ]
    evaluations = [
        {"criterion": "Speed", "score": 4},
        {"criterion": "Quality", "score": 80},
    ]

    score = calculate_weighted_score(criteria, evaluations)
    # (4/5)*50 + (80/100)*50 = 40 + 40 = 80
    assert score == 80


def test_scoring_invalid_score_bounds():
    criteria = [{"name": "Quality", "weight": 100, "max_score": 10}]
    with pytest.raises(ValueError, match="Invalid score"):
        calculate_weighted_score(criteria, [{"criterion": "Quality", "score": 15}])

    with pytest.raises(ValueError, match="Invalid score"):
        calculate_weighted_score(criteria, [{"criterion": "Quality", "score": -1}])


def test_scoring_unknown_criterion():
    criteria = [{"name": "Quality", "weight": 100, "max_score": 10}]
    with pytest.raises(ValueError, match="Unknown criterion"):
        calculate_weighted_score(criteria, [{"criterion": "Unknown", "score": 5}])


def setup_eval_pipeline(client, headers):
    # 1. Project
    p_resp = client.post("/projects", headers=headers, json={"name": "Pipeline Project"})
    assert p_resp.status_code == 201
    project_id = p_resp.json()["id"]

    # 2. Prompt & Version
    pr_resp = client.post(f"/projects/{project_id}/prompts", headers=headers, json={"title": "Pipeline Prompt"})
    assert pr_resp.status_code == 201
    prompt_id = pr_resp.json()["id"]

    v_resp = client.post(f"/prompts/{prompt_id}/versions", headers=headers, json={"content": "Be concise."})
    assert v_resp.status_code == 201
    version_id = v_resp.json()["id"]

    # 3. Test Cases
    tc1 = client.post(f"/projects/{project_id}/test-cases", headers=headers, json={"title": "TC1", "input_text": "Q1"})
    assert tc1.status_code == 201
    tc2 = client.post(f"/projects/{project_id}/test-cases", headers=headers, json={"title": "TC2", "input_text": "Q2"})
    assert tc2.status_code == 201

    # 4. Rubric & Criteria
    r_resp = client.post(f"/projects/{project_id}/rubrics", headers=headers, json={"name": "Pipeline Rubric"})
    assert r_resp.status_code == 201
    rubric_id = r_resp.json()["id"]

    c1 = client.post(
        f"/rubrics/{rubric_id}/criteria",
        headers=headers,
        json={"name": "Accuracy", "description": "Accurate facts", "weight": 60, "max_score": 10},
    )
    assert c1.status_code == 201

    c2 = client.post(
        f"/rubrics/{rubric_id}/criteria",
        headers=headers,
        json={"name": "Clarity", "description": "Clear response", "weight": 40, "max_score": 10},
    )
    assert c2.status_code == 201

    # 5. Eval Run
    run_resp = client.post(
        f"/projects/{project_id}/eval-runs",
        headers=headers,
        json={
            "prompt_version_id": version_id,
            "rubric_id": rubric_id,
            "name": "Pipeline Run",
        },
    )
    assert run_resp.status_code == 201
    run_id = run_resp.json()["id"]

    return project_id, run_id, rubric_id


def test_execute_eval_run_success(client, monkeypatch):
    monkeypatch.setattr(settings, "LLM_PROVIDER", "mock")
    create_user(client)
    headers = get_auth_headers(client)

    project_id, run_id, rubric_id = setup_eval_pipeline(client, headers)

    mock_llm_generate = AsyncMock(return_value="Generated LLM response")
    mock_judge_evaluate = AsyncMock(
        return_value=JudgeEvalResponse(
            criteria=[
                CriterionEval(criterion="Accuracy", score=8, reason="Accurate"),
                CriterionEval(criterion="Clarity", score=9, reason="Clear"),
            ]
        )
    )

    with patch("app.services.eval_service.LLMService.generate", mock_llm_generate), \
         patch("app.services.eval_service.JudgeService.evaluate", mock_judge_evaluate):
        response = client.post(f"/eval-runs/{run_id}/execute", headers=headers)

    assert response.status_code == 200
    run_data = response.json()
    assert run_data["status"] == "completed"

    # Verify results
    results_resp = client.get(f"/eval-runs/{run_id}/results", headers=headers)
    assert results_resp.status_code == 200
    results = results_resp.json()
    assert len(results) == 2
    for r in results:
        assert r["score"] == 84
        assert r["output_text"] == "Generated LLM response"
        assert len(r["criterion_results"]) == 2

    # Verify summary
    summary_resp = client.get(f"/eval-runs/{run_id}/summary", headers=headers)
    assert summary_resp.status_code == 200
    summary = summary_resp.json()
    assert summary["total_results"] == 2
    assert summary["average_score"] == 84.0


def test_execute_eval_run_failure(client, monkeypatch):
    monkeypatch.setattr(settings, "LLM_PROVIDER", "mock")
    create_user(client)
    headers = get_auth_headers(client)

    project_id, run_id, rubric_id = setup_eval_pipeline(client, headers)

    mock_llm_generate = AsyncMock(side_effect=RuntimeError("LLM API error"))

    with patch("app.services.eval_service.LLMService.generate", mock_llm_generate):
        response = client.post(f"/eval-runs/{run_id}/execute", headers=headers)

    assert response.status_code == 500

    # Verify status changed to failed
    run_resp = client.get(f"/eval-runs/{run_id}", headers=headers)
    assert run_resp.status_code == 200
    assert run_resp.json()["status"] == "failed"


def test_execute_eval_run_missing_rubric(client):
    create_user(client)
    headers = get_auth_headers(client)

    project_id, run_id, rubric_id = setup_eval_pipeline(client, headers)

    # Create run without rubric
    v_id = client.get(f"/eval-runs/{run_id}", headers=headers).json()["prompt_version_id"]
    no_rubric_run = client.post(
        f"/projects/{project_id}/eval-runs",
        headers=headers,
        json={"prompt_version_id": v_id, "name": "No Rubric Run"},
    )
    assert no_rubric_run.status_code == 201
    no_rubric_id = no_rubric_run.json()["id"]

    response = client.post(f"/eval-runs/{no_rubric_id}/execute", headers=headers)
    assert response.status_code == 400
    assert "rubric" in response.json()["detail"].lower()


def test_execute_eval_run_invalid_rubric_weights(client):
    create_user(client)
    headers = get_auth_headers(client)

    # Project & Rubric with total weight 60 (not 100)
    p_resp = client.post("/projects", headers=headers, json={"name": "Bad Weight Project"})
    project_id = p_resp.json()["id"]

    pr_resp = client.post(f"/projects/{project_id}/prompts", headers=headers, json={"title": "Prompt"})
    v_resp = client.post(f"/prompts/{pr_resp.json()['id']}/versions", headers=headers, json={"content": "Content"})
    v_id = v_resp.json()["id"]

    client.post(f"/projects/{project_id}/test-cases", headers=headers, json={"title": "TC", "input_text": "Q"})

    r_resp = client.post(f"/projects/{project_id}/rubrics", headers=headers, json={"name": "Incomplete Rubric"})
    rubric_id = r_resp.json()["id"]
    client.post(
        f"/rubrics/{rubric_id}/criteria",
        headers=headers,
        json={"name": "Partial", "description": "Desc", "weight": 60, "max_score": 10},
    )

    run_resp = client.post(
        f"/projects/{project_id}/eval-runs",
        headers=headers,
        json={"prompt_version_id": v_id, "rubric_id": rubric_id, "name": "Run"},
    )
    run_id = run_resp.json()["id"]

    response = client.post(f"/eval-runs/{run_id}/execute", headers=headers)
    assert response.status_code == 400
    assert "100" in response.json()["detail"]


@pytest.mark.parametrize(
    "bad_key",
    [
        "",
        "   ",
        "your-gemini-api-key",
        "your-actual-gemini-api-key",
        "AQ.short",
        "AQ.malformed key with spaces 123456",
        "short",
    ],
)
def test_gemini_provider_rejects_bad_key(monkeypatch, bad_key):
    monkeypatch.setattr(settings, "LLM_PROVIDER", "gemini")
    monkeypatch.setattr(settings, "LLM_API_KEY", bad_key)

    with pytest.raises(LLMConfigurationError):
        LLMService()

    with pytest.raises(LLMConfigurationError):
        JudgeService()


@pytest.mark.parametrize(
    "valid_key",
    [
        "AIzaSyValidLookingDummyKey1234567890",
        "AQ.Ab8RN6ValidGoogleAIStudioKey1234567890",
    ],
)
def test_gemini_provider_accepts_valid_key_formats(monkeypatch, valid_key):
    monkeypatch.setattr(settings, "LLM_PROVIDER", "gemini")
    monkeypatch.setattr(settings, "LLM_MODEL", "gemini-3.5-flash-lite")
    monkeypatch.setattr(settings, "LLM_API_KEY", valid_key)

    mock_llm = MagicMock()
    with patch("langchain_google_genai.ChatGoogleGenerativeAI", return_value=mock_llm):
        service = LLMService()
        judge = JudgeService()

    assert service.provider == "gemini"
    assert judge.provider == "gemini"


def test_gemini_provider_bad_key_marks_eval_run_failed(client, monkeypatch):
    create_user(client)
    headers = get_auth_headers(client)
    _, run_id, _ = setup_eval_pipeline(client, headers)

    monkeypatch.setattr(settings, "LLM_PROVIDER", "gemini")
    monkeypatch.setattr(settings, "LLM_API_KEY", "bad-key")

    response = client.post(f"/eval-runs/{run_id}/execute", headers=headers)
    assert response.status_code == 503
    assert "LLM_API_KEY" in response.json()["detail"]

    run_resp = client.get(f"/eval-runs/{run_id}", headers=headers)
    assert run_resp.status_code == 200
    assert run_resp.json()["status"] == "failed"


def test_gemini_auth_error_does_not_fallback_or_retry_and_marks_failed(client, monkeypatch):
    create_user(client)
    headers = get_auth_headers(client)
    _, run_id, _ = setup_eval_pipeline(client, headers)

    monkeypatch.setattr(settings, "LLM_PROVIDER", "gemini")
    monkeypatch.setattr(settings, "LLM_API_KEY", "AIzaSyValidLookingDummyKey1234567890")
    monkeypatch.setattr(settings, "LLM_MODEL", "gemini-2.5-flash")

    mock_llm = MagicMock()
    mock_llm.ainvoke = AsyncMock(side_effect=Exception("401 UNAUTHENTICATED: API_KEY_INVALID"))

    with patch("langchain_google_genai.ChatGoogleGenerativeAI", return_value=mock_llm):
        response = client.post(f"/eval-runs/{run_id}/execute", headers=headers)

    assert response.status_code == 503
    assert "authentication" in response.json()["detail"].lower()
    assert mock_llm.ainvoke.await_count == 1

    run_resp = client.get(f"/eval-runs/{run_id}", headers=headers)
    assert run_resp.status_code == 200
    assert run_resp.json()["status"] == "failed"


def test_mock_provider_prefixes_outputs_and_judge_reasons(client, monkeypatch, caplog):
    monkeypatch.setattr(settings, "LLM_PROVIDER", "mock")
    monkeypatch.setattr(settings, "LLM_MODEL", "gemini-2.5-flash")

    with caplog.at_level(logging.WARNING):
        llm_service = LLMService()
        judge_service = JudgeService()

    assert any("LLM_PROVIDER=mock" in rec.message for rec in caplog.records)

    async def check_unit_outputs():
        spam_out = await llm_service.generate("Classify spam", "Urgent winner claim free prize!")
        sentiment_out = await llm_service.generate("Analyze sentiment", "This is great!")
        support_out = await llm_service.generate("Customer support assistant", "Need help")
        general_out = await llm_service.generate("Summarize", "Some text")
        for out in (spam_out, sentiment_out, support_out, general_out):
            assert out.startswith("[MOCK] ")

        judge_res = await judge_service.evaluate(
            input_text="Some input",
            output_text=general_out,
            criteria=[{"name": "Accuracy", "description": "Accurate", "weight": 100, "max_score": 10}],
        )
        assert all(c.reason.startswith("[MOCK] ") for c in judge_res.criteria)

    asyncio.run(check_unit_outputs())

    create_user(client)
    headers = get_auth_headers(client)
    _, run_id, _ = setup_eval_pipeline(client, headers)

    exec_resp = client.post(f"/eval-runs/{run_id}/execute", headers=headers)
    assert exec_resp.status_code == 200
    assert exec_resp.json()["status"] == "completed"

    results = client.get(f"/eval-runs/{run_id}/results", headers=headers).json()
    assert len(results) == 2
    for res in results:
        assert res["output_text"].startswith("[MOCK] ")
        for crit_res in res["criterion_results"]:
            assert crit_res["reason"].startswith("[MOCK] ")


def test_model_name_is_used_as_configured_without_rewrite(monkeypatch):
    assert not hasattr(llm_service_module, "get_gemini_model_name")

    monkeypatch.setattr(settings, "LLM_PROVIDER", "gemini")
    monkeypatch.setattr(settings, "LLM_MODEL", "gemini-2.5-flash")
    monkeypatch.setattr(settings, "LLM_API_KEY", "AIzaSyValidLookingDummyKey1234567890")

    mock_llm = MagicMock()
    with patch("langchain_google_genai.ChatGoogleGenerativeAI", return_value=mock_llm) as mock_ctor:
        service = LLMService()
        judge = JudgeService()

    assert service.model == "gemini-2.5-flash"
    assert judge.model == "gemini-2.5-flash"
    for call in mock_ctor.call_args_list:
        assert call.kwargs["model"] == "gemini-2.5-flash"


def test_gemini_retries_transient_errors(monkeypatch):
    monkeypatch.setattr(settings, "LLM_PROVIDER", "gemini")
    monkeypatch.setattr(settings, "LLM_MODEL", "gemini-2.5-flash")
    monkeypatch.setattr(settings, "LLM_API_KEY", "AIzaSyValidLookingDummyKey1234567890")

    mock_response = MagicMock()
    mock_response.content = "Real Gemini answer"

    mock_llm = MagicMock()
    mock_llm.ainvoke = AsyncMock(
        side_effect=[
            TimeoutError("Request timed out"),
            Exception("429 Too Many Requests"),
            mock_response,
        ]
    )

    with patch("langchain_google_genai.ChatGoogleGenerativeAI", return_value=mock_llm):
        service = LLMService()

    async def run_test():
        with patch("asyncio.sleep", AsyncMock(return_value=None)):
            return await service.generate("Prompt", "Input")

    result = asyncio.run(run_test())
    assert result == "Real Gemini answer"
    assert mock_llm.ainvoke.await_count == 3


def test_gemini_judge_exhausts_retries_on_transient_errors(monkeypatch):
    from langchain_core.runnables import RunnableLambda

    monkeypatch.setattr(settings, "LLM_PROVIDER", "gemini")
    monkeypatch.setattr(settings, "LLM_MODEL", "gemini-2.5-flash")
    monkeypatch.setattr(settings, "LLM_API_KEY", "AIzaSyValidLookingDummyKey1234567890")

    calls = 0

    async def failing_judge(_prompt_value):
        nonlocal calls
        calls += 1
        raise Exception("503 Service Unavailable")

    mock_llm = MagicMock()
    mock_llm.with_structured_output.return_value = RunnableLambda(failing_judge)

    with patch("langchain_google_genai.ChatGoogleGenerativeAI", return_value=mock_llm):
        judge = JudgeService()

    async def run_test():
        with patch("asyncio.sleep", AsyncMock(return_value=None)):
            await judge.evaluate(
                input_text="Q1",
                output_text="A1",
                criteria=[{"name": "Accuracy", "description": "Accurate", "weight": 100, "max_score": 10}],
            )

    with pytest.raises(LLMProviderError, match="failed after retries"):
        asyncio.run(run_test())
    assert calls == 3


def test_gemini_unsupported_model_does_not_retry_and_marks_failed(client, monkeypatch):
    create_user(client)
    headers = get_auth_headers(client)
    _, run_id, _ = setup_eval_pipeline(client, headers)

    monkeypatch.setattr(settings, "LLM_PROVIDER", "gemini")
    monkeypatch.setattr(settings, "LLM_API_KEY", "AIzaSyValidLookingDummyKey1234567890")
    monkeypatch.setattr(settings, "LLM_MODEL", "gemini-1.5-flash")

    mock_llm = MagicMock()
    mock_llm.ainvoke = AsyncMock(
        side_effect=Exception("404 NOT_FOUND: models/gemini-1.5-flash is not found")
    )

    with patch("langchain_google_genai.ChatGoogleGenerativeAI", return_value=mock_llm):
        response = client.post(f"/eval-runs/{run_id}/execute", headers=headers)

    assert response.status_code == 503
    detail = response.json()["detail"]
    assert "LLM_MODEL" in detail
    assert "gemini-1.5-flash" in detail
    assert mock_llm.ainvoke.await_count == 1

    run_resp = client.get(f"/eval-runs/{run_id}", headers=headers)
    assert run_resp.status_code == 200
    assert run_resp.json()["status"] == "failed"


def test_gemini_errors_and_retry_logs_redact_api_key(monkeypatch, caplog):
    secret_key = "AIzaSySecretKeyShouldNeverLeak1234567"
    monkeypatch.setattr(settings, "LLM_PROVIDER", "gemini")
    monkeypatch.setattr(settings, "LLM_MODEL", "gemini-3.5-flash-lite")
    monkeypatch.setattr(settings, "LLM_API_KEY", secret_key)

    mock_llm = MagicMock()
    mock_llm.ainvoke = AsyncMock(
        side_effect=Exception(
            f"503 Service Unavailable for https://generativelanguage.googleapis.com/v1beta/models?key={secret_key}"
        )
    )

    with patch("langchain_google_genai.ChatGoogleGenerativeAI", return_value=mock_llm):
        service = LLMService()

    async def run_test():
        with patch("asyncio.sleep", AsyncMock(return_value=None)):
            await service.generate("Prompt", "Input")

    with caplog.at_level(logging.WARNING):
        with pytest.raises(LLMProviderError) as exc_info:
            asyncio.run(run_test())

    assert secret_key not in str(exc_info.value)
    assert "[REDACTED]" in str(exc_info.value)
    for record in caplog.records:
        assert secret_key not in record.getMessage()


def test_gemini_extracts_text_from_block_list_response(monkeypatch):
    monkeypatch.setattr(settings, "LLM_PROVIDER", "gemini")
    monkeypatch.setattr(settings, "LLM_MODEL", "gemini-3.5-flash-lite")
    monkeypatch.setattr(settings, "LLM_API_KEY", "AIzaSyValidLookingDummyKey1234567890")

    mock_response = MagicMock()
    mock_response.content = [
        {"type": "thinking", "thinking": "internal chain"},
        {"type": "text", "text": "Clean final output"},
    ]
    mock_llm = MagicMock()
    mock_llm.ainvoke = AsyncMock(return_value=mock_response)

    with patch("langchain_google_genai.ChatGoogleGenerativeAI", return_value=mock_llm) as mock_ctor:
        service = LLMService()
        result = asyncio.run(service.generate("Prompt", "Input"))

    assert result == "Clean final output"
    assert mock_ctor.call_args.kwargs["model"] == "gemini-3.5-flash-lite"
    assert mock_ctor.call_args.kwargs["timeout"] == 60
    assert mock_ctor.call_args.kwargs["max_retries"] == 1


def test_gemini_ignores_google_api_key_env_when_llm_api_key_missing(monkeypatch):
    monkeypatch.setenv("GOOGLE_API_KEY", "AIzaSyEnvVarShouldNotBypassLLMAPIKEY123")
    monkeypatch.setattr(settings, "LLM_PROVIDER", "gemini")
    monkeypatch.setattr(settings, "LLM_MODEL", "gemini-3.5-flash-lite")
    monkeypatch.setattr(settings, "LLM_API_KEY", "")

    with pytest.raises(LLMConfigurationError, match="LLM_API_KEY"):
        LLMService()