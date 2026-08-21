from .utils import create_user, get_auth_headers


def create_project(client, headers, name="Test Project"):
    return client.post(
        "/projects",
        headers=headers,
        json={
            "name": name,
            "description": "Test project description",
        },
    )


def test_create_project(client):
    create_user(client)

    headers = get_auth_headers(client)

    response = create_project(
        client,
        headers,
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Test Project"
    assert data["description"] == "Test project description"
    assert "id" in data
    assert "owner_id" in data


def test_list_projects(client):
    create_user(client)

    headers = get_auth_headers(client)

    create_project(
        client,
        headers,
        name="Project 1",
    )

    create_project(
        client,
        headers,
        name="Project 2",
    )

    response = client.get(
        "/projects",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 2
    assert data[0]["name"] in ["Project 1", "Project 2"]
    assert data[1]["name"] in ["Project 1", "Project 2"]


def test_get_project(client):
    create_user(client)

    headers = get_auth_headers(client)

    response = create_project(
        client,
        headers,
    )

    project_id = response.json()["id"]

    response = client.get(
        f"/projects/{project_id}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["id"] == project_id


def test_update_project(client):
    create_user(client)

    headers = get_auth_headers(client)

    response = create_project(
        client,
        headers,
    )

    project_id = response.json()["id"]

    response = client.patch(
        f"/projects/{project_id}",
        headers=headers,
        json={
            "name": "Updated Project",
            "description": "Updated description",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["name"] == "Updated Project"
    assert data["description"] == "Updated description"


def test_delete_project(client):
    create_user(client)

    headers = get_auth_headers(client)

    response = create_project(
        client,
        headers,
    )

    project_id = response.json()["id"]

    response = client.delete(
        f"/projects/{project_id}",
        headers=headers,
    )

    assert response.status_code == 204

    response = client.get(
        f"/projects/{project_id}",
        headers=headers,
    )

    assert response.status_code == 404


def test_duplicate_project_name_conflict(client):
    create_user(client)

    headers = get_auth_headers(client)

    response = create_project(
        client,
        headers,
        name="Duplicate",
    )

    assert response.status_code == 201

    response = create_project(
        client,
        headers,
        name="Duplicate",
    )

    assert response.status_code in (400, 409)


def test_project_requires_authentication(client):
    response = client.get("/projects")

    assert response.status_code in (401, 403)