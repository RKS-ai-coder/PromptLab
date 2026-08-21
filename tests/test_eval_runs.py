from .utils import create_user, get_auth_headers


def setup_eval_run(client, headers):
    project_response = client.post(
        "/projects",
        headers=headers,
        json={
            "name": "Evaluation Project",
        },
    )

    assert project_response.status_code == 201

    project_id = project_response.json()["id"]

    prompt_response = client.post(
        f"/projects/{project_id}/prompts",
        headers=headers,
        json={
            "title": "Evaluation Prompt",
            "description": "Prompt used for evaluation",
        },
    )

    assert prompt_response.status_code == 201

    prompt_id = prompt_response.json()["id"]

    version_response = client.post(
        f"/prompts/{prompt_id}/versions",
        headers=headers,
        json={
            "content": "You are a helpful assistant.",
            "change_notes": "Initial version",
        },
    )

    assert version_response.status_code == 201

    version_id = version_response.json()["id"]

    return project_id, version_id


def test_create_eval_run(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id, version_id = setup_eval_run(
        client,
        headers,
    )

    response = client.post(
        f"/projects/{project_id}/eval-runs",
        headers=headers,
        json={
            "prompt_version_id": version_id,
            "name": "First Evaluation",
            "description": "Evaluation run",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "First Evaluation"
    assert data["project_id"] == project_id
    assert data["prompt_version_id"] == version_id
    assert data["status"] == "draft"


def test_list_eval_runs(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id, version_id = setup_eval_run(
        client,
        headers,
    )

    for name in ["Run 1", "Run 2"]:
        response = client.post(
            f"/projects/{project_id}/eval-runs",
            headers=headers,
            json={
                "prompt_version_id": version_id,
                "name": name,
            },
        )

        assert response.status_code == 201

    response = client.get(
        f"/projects/{project_id}/eval-runs",
        headers=headers,
    )

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_update_eval_run(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id, version_id = setup_eval_run(
        client,
        headers,
    )

    response = client.post(
        f"/projects/{project_id}/eval-runs",
        headers=headers,
        json={
            "prompt_version_id": version_id,
            "name": "Original",
        },
    )

    run_id = response.json()["id"]

    response = client.patch(
        f"/eval-runs/{run_id}",
        headers=headers,
        json={
            "name": "Updated",
        },
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Updated"


def test_get_eval_run(client):
    create_user(client)
    headers = get_auth_headers(client)
    project_id, version_id = setup_eval_run(client, headers)

    create_resp = client.post(
        f"/projects/{project_id}/eval-runs",
        headers=headers,
        json={"prompt_version_id": version_id, "name": "Get Test Run"},
    )
    run_id = create_resp.json()["id"]

    response = client.get(f"/eval-runs/{run_id}", headers=headers)
    assert response.status_code == 200
    assert response.json()["id"] == run_id


def test_delete_eval_run(client):
    create_user(client)
    headers = get_auth_headers(client)
    project_id, version_id = setup_eval_run(client, headers)

    create_resp = client.post(
        f"/projects/{project_id}/eval-runs",
        headers=headers,
        json={"prompt_version_id": version_id, "name": "Delete Test Run"},
    )
    run_id = create_resp.json()["id"]

    del_resp = client.delete(f"/eval-runs/{run_id}", headers=headers)
    assert del_resp.status_code == 204

    get_resp = client.get(f"/eval-runs/{run_id}", headers=headers)
    assert get_resp.status_code == 404