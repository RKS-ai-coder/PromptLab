from .utils import create_user, get_auth_headers


def create_project(client, headers):
    response = client.post(
        "/projects",
        headers=headers,
        json={
            "name": "Rubric Project",
        },
    )

    assert response.status_code == 201

    return response.json()["id"]


def create_rubric(client, headers, project_id):
    return client.post(
        f"/projects/{project_id}/rubrics",
        headers=headers,
        json={
            "name": "Quality Rubric",
            "description": "Response quality evaluation",
        },
    )


def create_criterion(
    client,
    headers,
    rubric_id,
    name="Quality",
    weight=100,
):
    return client.post(
        f"/rubrics/{rubric_id}/criteria",
        headers=headers,
        json={
            "name": name,
            "description": "Measures quality",
            "weight": weight,
            "max_score": 10,
        },
    )


def test_create_rubric(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    response = create_rubric(
        client,
        headers,
        project_id,
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Quality Rubric"
    assert data["project_id"] == project_id


def test_create_criterion(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    rubric_response = create_rubric(
        client,
        headers,
        project_id,
    )

    rubric_id = rubric_response.json()["id"]

    response = create_criterion(
        client,
        headers,
        rubric_id,
        weight=100,
    )

    assert response.status_code == 201

    assert response.json()["weight"] == 100


def test_criterion_weight_cannot_exceed_100(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    rubric_id = create_rubric(
        client,
        headers,
        project_id,
    ).json()["id"]

    create_criterion(
        client,
        headers,
        rubric_id,
        name="Criterion 1",
        weight=60,
    )

    response = create_criterion(
        client,
        headers,
        rubric_id,
        name="Criterion 2",
        weight=50,
    )

    assert response.status_code in (400, 422)


def test_multiple_criteria_can_total_100(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    rubric_id = create_rubric(
        client,
        headers,
        project_id,
    ).json()["id"]

    response1 = create_criterion(
        client,
        headers,
        rubric_id,
        name="Quality",
        weight=60,
    )

    response2 = create_criterion(
        client,
        headers,
        rubric_id,
        name="Accuracy",
        weight=40,
    )

    assert response1.status_code == 201
    assert response2.status_code == 201


def test_get_rubric_detail(client):
    create_user(client)

    headers = get_auth_headers(client)

    project_id = create_project(
        client,
        headers,
    )

    rubric_id = create_rubric(
        client,
        headers,
        project_id,
    ).json()["id"]

    create_criterion(
        client,
        headers,
        rubric_id,
    )

    response = client.get(
        f"/rubrics/{rubric_id}",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert "criteria" in data
    assert len(data["criteria"]) == 1


def test_update_and_delete_rubric_and_criteria(client):
    create_user(client)
    headers = get_auth_headers(client)

    project_id = create_project(client, headers)
    rubric_id = create_rubric(client, headers, project_id).json()["id"]

    # 1. Update rubric
    u_resp = client.patch(
        f"/rubrics/{rubric_id}",
        headers=headers,
        json={"name": "Updated Rubric", "description": "Updated Description"},
    )
    assert u_resp.status_code == 200
    assert u_resp.json()["name"] == "Updated Rubric"

    # 2. Create criterion
    c_resp = create_criterion(client, headers, rubric_id, name="Original Crit", weight=50)
    assert c_resp.status_code == 201
    crit_id = c_resp.json()["id"]

    # 3. Update criterion weight (valid)
    cu_resp = client.patch(
        f"/rubrics/{rubric_id}/criteria/{crit_id}",
        headers=headers,
        json={"name": "Updated Crit", "weight": 70},
    )
    assert cu_resp.status_code == 200
    assert cu_resp.json()["weight"] == 70

    # 4. Update criterion weight (invalid > 100)
    cu_invalid = client.patch(
        f"/rubrics/{rubric_id}/criteria/{crit_id}",
        headers=headers,
        json={"weight": 110},
    )
    assert cu_invalid.status_code in (400, 422)

    # 5. Delete criterion
    cd_resp = client.delete(f"/rubrics/{rubric_id}/criteria/{crit_id}", headers=headers)
    assert cd_resp.status_code == 204

    # 6. Delete rubric
    rd_resp = client.delete(f"/rubrics/{rubric_id}", headers=headers)
    assert rd_resp.status_code == 204

    assert client.get(f"/rubrics/{rubric_id}", headers=headers).status_code == 404