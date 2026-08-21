TEST_USERNAME = "testuser"
TEST_EMAIL = "test@example.com"
TEST_PASSWORD = "TestPassword123"


def signup_user(
    client,
    username: str = TEST_USERNAME,
    email: str = TEST_EMAIL,
    password: str = TEST_PASSWORD,
):
    return client.post(
        "/auth/signup",
        json={
            "username": username,
            "email": email,
            "password": password,
        },
    )


def login_user(
    client,
    email: str = TEST_EMAIL,
    password: str = TEST_PASSWORD,
):
    return client.post(
        "/auth/login",
        json={
            "email": email,
            "password": password,
        },
    )


def create_user(
    client,
    username: str = TEST_USERNAME,
    email: str = TEST_EMAIL,
    password: str = TEST_PASSWORD,
):
    response = signup_user(
        client,
        username=username,
        email=email,
        password=password,
    )

    assert response.status_code == 201, response.text

    return response


def get_auth_headers(
    client,
    email: str = TEST_EMAIL,
    password: str = TEST_PASSWORD,
):
    response = login_user(
        client,
        email=email,
        password=password,
    )

    assert response.status_code == 200, response.text

    token = response.json()["access_token"]

    return {
        "Authorization": f"Bearer {token}",
    }