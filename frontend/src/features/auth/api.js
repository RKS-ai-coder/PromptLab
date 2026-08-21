import api from "@/services/api";

/**
 * Log in a user.
 * FastAPI's OAuth2PasswordRequestForm expects application/x-www-form-urlencoded format
 * with 'username' and 'password' fields (where username holds the email).
 */
export const login = async ({ email, username, password }) => {
  const params = new URLSearchParams();
  params.append("username", email || username);
  params.append("password", password);

  const { data } = await api.post("/auth/login", params, {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });
  return data;
};

/**
 * Register a new user.
 * FastAPI expects SignupRequest: { username, email, password }
 */
export const signup = async ({ username, email, password }) => {
  const { data } = await api.post("/auth/signup", {
    username,
    email,
    password,
  });
  return data;
};

/**
 * Fetch authenticated user profile.
 * FastAPI GET /users/me
 */
export const getCurrentUser = async () => {
  const { data } = await api.get("/users/me");
  return data;
};