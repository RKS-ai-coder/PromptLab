from unittest.mock import AsyncMock, patch
import pytest

from app.llm.scoring import calculate_weighted_score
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


def test_execute_eval_run_success(client):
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


def test_execute_eval_run_failure(client):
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