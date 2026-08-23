from .utils import (
    TEST_EMAIL,
    TEST_PASSWORD,
    TEST_USERNAME,
    create_user,
    login_user,
    signup_user,
)


def test_signup_user(client):
    response = signup_user(client)

    assert response.status_code == 201

    data = response.json()

    assert data["username"] == TEST_USERNAME
    assert data["email"] == TEST_EMAIL
    assert "id" in data
    assert "created_at" in data


def test_signup_duplicate_email(client):
    create_user(client)

    response = signup_user(
        client,
        username="anotheruser",
        email=TEST_EMAIL,
    )

    assert response.status_code in (400, 409)


def test_signup_duplicate_username(client):
    create_user(client)

    response = signup_user(
        client,
        username=TEST_USERNAME,
        email="another@example.com",
    )

    assert response.status_code in (400, 409)


def test_signup_invalid_email(client):
    response = signup_user(
        client,
        email="not-an-email",
    )

    assert response.status_code == 422


def test_signup_short_password(client):
    response = signup_user(
        client,
        password="123",
    )

    assert response.status_code == 422


def test_login_user(client):
    create_user(client)

    response = login_user(client)

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert "user" in data

    assert data["user"]["email"] == TEST_EMAIL


def test_login_user_with_username(client):
    create_user(client)

    response = client.post(
        "/auth/login",
        json={
            "username": TEST_USERNAME,
            "password": TEST_PASSWORD,
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["username"] == TEST_USERNAME


def test_login_user_form_data(client):
    create_user(client)

    response = client.post(
        "/auth/login",
        data={
            "username": TEST_EMAIL,
            "password": TEST_PASSWORD,
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == TEST_EMAIL


def test_login_invalid_password(client):
    create_user(client)

    response = login_user(
        client,
        password="WrongPassword123",
    )

    assert response.status_code == 401


def test_login_nonexistent_user(client):
    response = login_user(
        client,
        email="doesnotexist@example.com",
    )

    assert response.status_code == 401


def test_get_current_user_me(client):
    create_user(client)

    login_resp = login_user(client)
    token = login_resp.json()["access_token"]

    # Valid token
    response = client.get("/users/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert response.json()["email"] == TEST_EMAIL

    # Missing token
    assert client.get("/users/me").status_code == 401

    # Invalid token
    assert client.get("/users/me", headers={"Authorization": "Bearer invalid.token.value"}).status_code == 401