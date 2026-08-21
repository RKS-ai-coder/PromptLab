from .utils import create_user, get_auth_headers


def create_project(client, headers):
    response = client.post(
        "/projects",
        headers=headers,
        json={
            "name": "Test Case Project",
        },
    )

    assert response.status_code == 201

    return response.json()["id"]


def create_test_case(client, headers, project_id, title="Greeting Test"):
    return client.post(
        f"/projects/{project_id}/test-cases",
        headers=headers,
        json={
            "title": title,
            "input_text": "Say hello to the user.",
            "expected_notes": "Should produce a friendly greeting.",
        },
    )


def test_create_test_case(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    response = create_test_case(
        client,
        headers,
        project_id,
    )

    assert response.status_code == 201

    data = response.json()

    assert data["title"] == "Greeting Test"
    assert data["project_id"] == project_id


def test_list_test_cases(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    create_test_case(client, headers, project_id, title="Test 1")
    create_test_case(client, headers, project_id, title="Test 2")

    response = client.get(
        f"/projects/{project_id}/test-cases",
        headers=headers,
    )

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_get_test_case(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    response = create_test_case(
        client,
        headers,
        project_id,
    )

    test_case_id = response.json()["id"]

    response = client.get(
        f"/test-cases/{test_case_id}",
        headers=headers,
    )

    assert response.status_code == 200


def test_update_test_case(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    response = create_test_case(
        client,
        headers,
        project_id,
    )

    test_case_id = response.json()["id"]

    response = client.patch(
        f"/test-cases/{test_case_id}",
        headers=headers,
        json={
            "title": "Updated Test",
            "input_text": "Updated input",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["title"] == "Updated Test"


def test_delete_test_case(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    response = create_test_case(
        client,
        headers,
        project_id,
    )

    test_case_id = response.json()["id"]

    response = client.delete(
        f"/test-cases/{test_case_id}",
        headers=headers,
    )

    assert response.status_code == 204