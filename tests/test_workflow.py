from .utils import create_user, get_auth_headers


def test_full_promptlab_workflow(client):
    # --------------------------------------------------
    # 1. USER
    # --------------------------------------------------

    create_user(client)

    headers = get_auth_headers(client)

    # --------------------------------------------------
    # 2. PROJECT
    # --------------------------------------------------

    response = client.post(
        "/projects",
        headers=headers,
        json={
            "name": "Full Workflow Project",
            "description": "Integration test",
        },
    )

    assert response.status_code == 201

    project_id = response.json()["id"]

    # --------------------------------------------------
    # 3. PROMPT
    # --------------------------------------------------

    response = client.post(
        f"/projects/{project_id}/prompts",
        headers=headers,
        json={
            "title": "Customer Support Prompt",
            "description": "Support assistant",
        },
    )

    assert response.status_code == 201

    prompt_id = response.json()["id"]

    # --------------------------------------------------
    # 4. PROMPT VERSION
    # --------------------------------------------------

    response = client.post(
        f"/prompts/{prompt_id}/versions",
        headers=headers,
        json={
            "content": (
                "You are a helpful customer support assistant."
            ),
            "change_notes": "Initial version",
        },
    )

    assert response.status_code == 201

    version_id = response.json()["id"]

    # --------------------------------------------------
    # 5. TEST CASE
    # --------------------------------------------------

    response = client.post(
        f"/projects/{project_id}/test-cases",
        headers=headers,
        json={
            "title": "Greeting",
            "input_text": "Hello, I need help.",
            "expected_notes": "Should respond politely.",
        },
    )

    assert response.status_code == 201

    test_case_id = response.json()["id"]

    # --------------------------------------------------
    # 6. RUBRIC
    # --------------------------------------------------

    response = client.post(
        f"/projects/{project_id}/rubrics",
        headers=headers,
        json={
            "name": "Support Quality",
            "description": "Evaluate support quality",
        },
    )

    assert response.status_code == 201

    rubric_id = response.json()["id"]

    # --------------------------------------------------
    # 7. CRITERION
    # --------------------------------------------------

    response = client.post(
        f"/rubrics/{rubric_id}/criteria",
        headers=headers,
        json={
            "name": "Helpfulness",
            "description": "How helpful was the response?",
            "weight": 100,
            "max_score": 10,
        },
    )

    assert response.status_code == 201

    criterion_id = response.json()["id"]

    assert criterion_id is not None

    # --------------------------------------------------
    # 8. EVALUATION RUN
    # --------------------------------------------------

    response = client.post(
        f"/projects/{project_id}/eval-runs",
        headers=headers,
        json={
            "prompt_version_id": version_id,
            "rubric_id": rubric_id,
            "name": "Support Evaluation",
            "description": "First evaluation",
        },
    )

    assert response.status_code == 201

    run_id = response.json()["id"]

    assert response.json()["status"] == "draft"

    # --------------------------------------------------
    # 9. EVALUATION RESULT
    # --------------------------------------------------

    response = client.post(
        f"/eval-runs/{run_id}/results",
        headers=headers,
        json={
            "test_case_id": test_case_id,
            "output_text": "Hello! I'd be happy to help you.",
            "score": 9,
            "notes": "Very good response.",
        },
    )

    assert response.status_code == 201

    result_id = response.json()["id"]

    assert result_id is not None

    # --------------------------------------------------
    # 10. VERIFY RESULT
    # --------------------------------------------------

    response = client.get(
        f"/eval-results/{result_id}",
        headers=headers,
    )

    assert response.status_code == 200

    result = response.json()

    assert result["run_id"] == run_id
    assert result["test_case_id"] == test_case_id
    assert result["score"] == 9

    # --------------------------------------------------
    # 11. VERIFY RUN RESULTS
    # --------------------------------------------------

    response = client.get(
        f"/eval-runs/{run_id}/results",
        headers=headers,
    )

    assert response.status_code == 200

    results = response.json()

    assert len(results) == 1
    assert results[0]["id"] == result_id