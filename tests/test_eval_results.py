from .utils import create_user, get_auth_headers


def setup_eval_environment(client, headers):
    project_response = client.post(
        "/projects",
        headers=headers,
        json={
            "name": "Result Project",
        },
    )

    assert project_response.status_code == 201

    project_id = project_response.json()["id"]

    prompt_response = client.post(
        f"/projects/{project_id}/prompts",
        headers=headers,
        json={
            "title": "Result Prompt",
        },
    )

    assert prompt_response.status_code == 201

    prompt_id = prompt_response.json()["id"]

    version_response = client.post(
        f"/prompts/{prompt_id}/versions",
        headers=headers,
        json={
            "content": "Answer the question.",
        },
    )

    assert version_response.status_code == 201

    version_id = version_response.json()["id"]

    test_case_response = client.post(
        f"/projects/{project_id}/test-cases",
        headers=headers,
        json={
            "title": "Basic Test",
            "input_text": "Hello",
        },
    )

    assert test_case_response.status_code == 201

    test_case_id = test_case_response.json()["id"]

    run_response = client.post(
        f"/projects/{project_id}/eval-runs",
        headers=headers,
        json={
            "prompt_version_id": version_id,
            "name": "Result Run",
        },
    )

    assert run_response.status_code == 201

    run_id = run_response.json()["id"]

    return run_id, test_case_id


def test_create_eval_result(client):
    create_user(client)

    headers = get_auth_headers(client)

    run_id, test_case_id = setup_eval_environment(
        client,
        headers,
    )

    response = client.post(
        f"/eval-runs/{run_id}/results",
        headers=headers,
        json={
            "test_case_id": test_case_id,
            "output_text": "Hello!",
            "score": 8,
            "notes": "Good response",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["run_id"] == run_id
    assert data["test_case_id"] == test_case_id
    assert data["output_text"] == "Hello!"
    assert data["score"] == 8


def test_list_eval_results(client):
    create_user(client)

    headers = get_auth_headers(client)

    run_id, test_case_id = setup_eval_environment(
        client,
        headers,
    )

    response = client.post(
        f"/eval-runs/{run_id}/results",
        headers=headers,
        json={
            "test_case_id": test_case_id,
            "output_text": "Hello!",
            "score": 9,
        },
    )

    assert response.status_code == 201

    response = client.get(
        f"/eval-runs/{run_id}/results",
        headers=headers,
    )

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_get_eval_result(client):
    create_user(client)

    headers = get_auth_headers(client)

    run_id, test_case_id = setup_eval_environment(
        client,
        headers,
    )

    response = client.post(
        f"/eval-runs/{run_id}/results",
        headers=headers,
        json={
            "test_case_id": test_case_id,
            "output_text": "Hello!",
            "score": 7,
        },
    )

    result_id = response.json()["id"]

    response = client.get(
        f"/eval-results/{result_id}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["id"] == result_id


def test_update_eval_result(client):
    create_user(client)

    headers = get_auth_headers(client)

    run_id, test_case_id = setup_eval_environment(
        client,
        headers,
    )

    response = client.post(
        f"/eval-runs/{run_id}/results",
        headers=headers,
        json={
            "test_case_id": test_case_id,
            "output_text": "Initial",
            "score": 5,
        },
    )

    result_id = response.json()["id"]

    response = client.patch(
        f"/eval-results/{result_id}",
        headers=headers,
        json={
            "output_text": "Updated",
            "score": 9,
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["output_text"] == "Updated"
    assert data["score"] == 9


def test_delete_eval_result(client):
    create_user(client)

    headers = get_auth_headers(client)

    run_id, test_case_id = setup_eval_environment(
        client,
        headers,
    )

    response = client.post(
        f"/eval-runs/{run_id}/results",
        headers=headers,
        json={
            "test_case_id": test_case_id,
            "output_text": "Delete me",
            "score": 5,
        },
    )

    result_id = response.json()["id"]

    response = client.delete(
        f"/eval-results/{result_id}",
        headers=headers,
    )

    assert response.status_code == 204