from .utils import create_user, get_auth_headers


def create_project(client, headers):
    response = client.post(
        "/projects",
        headers=headers,
        json={
            "name": "Prompt Test Project",
            "description": "Project for prompt tests",
        },
    )

    assert response.status_code == 201

    return response.json()["id"]


def create_prompt(client, headers, project_id, title="Test Prompt"):
    return client.post(
        f"/projects/{project_id}/prompts",
        headers=headers,
        json={
            "title": title,
            "description": "Prompt description",
        },
    )


def test_create_prompt(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    response = create_prompt(
        client,
        headers,
        project_id,
    )

    assert response.status_code == 201

    data = response.json()

    assert data["title"] == "Test Prompt"
    assert data["project_id"] == project_id


def test_list_prompts(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    create_prompt(client, headers, project_id, title="Prompt 1")
    create_prompt(client, headers, project_id, title="Prompt 2")

    response = client.get(
        f"/projects/{project_id}/prompts",
        headers=headers,
    )

    assert response.status_code == 200

    assert len(response.json()) == 2


def test_get_prompt(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    response = create_prompt(
        client,
        headers,
        project_id,
    )

    prompt_id = response.json()["id"]

    response = client.get(
        f"/prompts/{prompt_id}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["id"] == prompt_id


def test_update_prompt(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    response = create_prompt(
        client,
        headers,
        project_id,
    )

    prompt_id = response.json()["id"]

    response = client.patch(
        f"/prompts/{prompt_id}",
        headers=headers,
        json={
            "title": "Updated Prompt",
            "description": "Updated",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["title"] == "Updated Prompt"


def test_delete_prompt(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    response = create_prompt(
        client,
        headers,
        project_id,
    )

    prompt_id = response.json()["id"]

    response = client.delete(
        f"/prompts/{prompt_id}",
        headers=headers,
    )

    assert response.status_code == 204


def test_prompt_versions_crud(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    prompt_response = create_prompt(
        client,
        headers,
        project_id,
    )
    prompt_id = prompt_response.json()["id"]

    # 1. Create version 1
    v1_response = client.post(
        f"/prompts/{prompt_id}/versions",
        headers=headers,
        json={
            "content": "Version 1 content",
            "change_notes": "Initial version",
        },
    )
    assert v1_response.status_code == 201
    v1_data = v1_response.json()
    assert v1_data["version_number"] == 1
    assert v1_data["content"] == "Version 1 content"
    v1_id = v1_data["id"]

    # 2. Create version 2
    v2_response = client.post(
        f"/prompts/{prompt_id}/versions",
        headers=headers,
        json={
            "content": "Version 2 content",
            "change_notes": "Second version",
        },
    )
    assert v2_response.status_code == 201
    v2_data = v2_response.json()
    assert v2_data["version_number"] == 2
    v2_id = v2_data["id"]

    # 3. List versions
    list_response = client.get(
        f"/prompts/{prompt_id}/versions",
        headers=headers,
    )
    assert list_response.status_code == 200
    versions = list_response.json()
    assert len(versions) == 2
    assert versions[0]["version_number"] == 2
    assert versions[1]["version_number"] == 1

    # 4. Update version
    update_response = client.patch(
        f"/prompt-versions/{v1_id}",
        headers=headers,
        json={
            "content": "Updated v1 content",
            "change_notes": "Updated notes",
        },
    )
    assert update_response.status_code == 200
    assert update_response.json()["content"] == "Updated v1 content"

    # 5. Delete version
    del_response = client.delete(
        f"/prompt-versions/{v2_id}",
        headers=headers,
    )
    assert del_response.status_code == 204

    # Verify version deleted
    list_after_del = client.get(
        f"/prompts/{prompt_id}/versions",
        headers=headers,
    )
    assert len(list_after_del.json()) == 1