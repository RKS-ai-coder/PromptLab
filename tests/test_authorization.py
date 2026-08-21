from .utils import create_user, get_auth_headers


def test_cross_user_isolation(client):
    # Create User A
    create_user(
        client,
        username="usera",
        email="usera@example.com",
        password="Password123",
    )
    headers_a = get_auth_headers(
        client,
        email="usera@example.com",
        password="Password123",
    )

    # Create User B
    create_user(
        client,
        username="userb",
        email="userb@example.com",
        password="Password123",
    )
    headers_b = get_auth_headers(
        client,
        email="userb@example.com",
        password="Password123",
    )

    # 1. User A creates a project
    p_resp = client.post(
        "/projects",
        headers=headers_a,
        json={"name": "User A Project", "description": "Private project"},
    )
    assert p_resp.status_code == 201
    project_id = p_resp.json()["id"]

    # User B cannot access User A's project
    assert client.get(f"/projects/{project_id}", headers=headers_b).status_code == 404
    assert client.patch(f"/projects/{project_id}", headers=headers_b, json={"name": "Hacked"}).status_code == 404
    assert client.delete(f"/projects/{project_id}", headers=headers_b).status_code == 404

    # User B listing projects should NOT see User A's project
    b_projects = client.get("/projects", headers=headers_b).json()
    assert len(b_projects) == 0

    # 2. User A creates prompt and version
    prompt_resp = client.post(
        f"/projects/{project_id}/prompts",
        headers=headers_a,
        json={"title": "User A Prompt"},
    )
    assert prompt_resp.status_code == 201
    prompt_id = prompt_resp.json()["id"]

    v_resp = client.post(
        f"/prompts/{prompt_id}/versions",
        headers=headers_a,
        json={"content": "User A Version Content"},
    )
    assert v_resp.status_code == 201
    version_id = v_resp.json()["id"]

    # User B cannot access User A's prompt or prompt version
    assert client.get(f"/projects/{project_id}/prompts", headers=headers_b).status_code == 404
    assert client.get(f"/prompts/{prompt_id}", headers=headers_b).status_code == 404
    assert client.patch(f"/prompts/{prompt_id}", headers=headers_b, json={"title": "Hacked"}).status_code == 404
    assert client.delete(f"/prompts/{prompt_id}", headers=headers_b).status_code == 404

    assert client.get(f"/prompts/{prompt_id}/versions", headers=headers_b).status_code == 404
    assert client.patch(f"/prompt-versions/{version_id}", headers=headers_b, json={"content": "Hacked"}).status_code == 404
    assert client.delete(f"/prompt-versions/{version_id}", headers=headers_b).status_code == 404

    # 3. User A creates a test case
    tc_resp = client.post(
        f"/projects/{project_id}/test-cases",
        headers=headers_a,
        json={"title": "User A Test Case", "input_text": "Hello"},
    )
    assert tc_resp.status_code == 201
    tc_id = tc_resp.json()["id"]

    # User B cannot access User A's test case
    assert client.get(f"/projects/{project_id}/test-cases", headers=headers_b).status_code == 404
    assert client.get(f"/test-cases/{tc_id}", headers=headers_b).status_code == 404
    assert client.patch(f"/test-cases/{tc_id}", headers=headers_b, json={"title": "Hacked"}).status_code == 404
    assert client.delete(f"/test-cases/{tc_id}", headers=headers_b).status_code == 404

    # 4. User A creates rubric and criterion
    r_resp = client.post(
        f"/projects/{project_id}/rubrics",
        headers=headers_a,
        json={"name": "User A Rubric"},
    )
    assert r_resp.status_code == 201
    rubric_id = r_resp.json()["id"]

    c_resp = client.post(
        f"/rubrics/{rubric_id}/criteria",
        headers=headers_a,
        json={"name": "Quality", "description": "Quality check", "weight": 100, "max_score": 10},
    )
    assert c_resp.status_code == 201
    crit_id = c_resp.json()["id"]

    # User B cannot access User A's rubric or criteria
    assert client.get(f"/projects/{project_id}/rubrics", headers=headers_b).status_code == 404
    assert client.get(f"/rubrics/{rubric_id}", headers=headers_b).status_code == 404
    assert client.patch(f"/rubrics/{rubric_id}", headers=headers_b, json={"name": "Hacked"}).status_code == 404
    assert client.delete(f"/rubrics/{rubric_id}", headers=headers_b).status_code == 404

    assert client.get(f"/rubrics/{rubric_id}/criteria", headers=headers_b).status_code == 404
    assert client.patch(f"/rubrics/{rubric_id}/criteria/{crit_id}", headers=headers_b, json={"name": "Hacked"}).status_code == 404
    assert client.delete(f"/rubrics/{rubric_id}/criteria/{crit_id}", headers=headers_b).status_code == 404

    # 5. User A creates eval run
    run_resp = client.post(
        f"/projects/{project_id}/eval-runs",
        headers=headers_a,
        json={"prompt_version_id": version_id, "rubric_id": rubric_id, "name": "User A Run"},
    )
    assert run_resp.status_code == 201
    run_id = run_resp.json()["id"]

    # User B cannot access User A's eval run
    assert client.get(f"/projects/{project_id}/eval-runs", headers=headers_b).status_code == 404
    assert client.get(f"/eval-runs/{run_id}", headers=headers_b).status_code == 404
    assert client.patch(f"/eval-runs/{run_id}", headers=headers_b, json={"name": "Hacked"}).status_code == 404
    assert client.delete(f"/eval-runs/{run_id}", headers=headers_b).status_code == 404
    assert client.post(f"/eval-runs/{run_id}/execute", headers=headers_b).status_code == 404

    # 6. User A creates an eval result
    res_resp = client.post(
        f"/eval-runs/{run_id}/results",
        headers=headers_a,
        json={"test_case_id": tc_id, "output_text": "Sample", "score": 9},
    )
    assert res_resp.status_code == 201
    result_id = res_resp.json()["id"]

    # User B cannot access User A's eval result
    assert client.get(f"/eval-runs/{run_id}/results", headers=headers_b).status_code == 404
    assert client.get(f"/eval-results/{result_id}", headers=headers_b).status_code == 404
    assert client.patch(f"/eval-results/{result_id}", headers=headers_b, json={"score": 0}).status_code == 404
    assert client.delete(f"/eval-results/{result_id}", headers=headers_b).status_code == 404
    assert client.get(f"/eval-runs/{run_id}/summary", headers=headers_b).status_code == 404
