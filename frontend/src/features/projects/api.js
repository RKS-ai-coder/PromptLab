import api from "@/services/api";

/**
 * Fetch all projects for the authenticated user.
 * FastAPI: GET /projects
 */
export const getProjects = async () => {
  const { data } = await api.get("/projects");
  return data;
};

/**
 * Fetch a single project by ID.
 * FastAPI: GET /projects/{project_id}
 */
export const getProject = async (projectId) => {
  const { data } = await api.get(`/projects/${projectId}`);
  return data;
};

/**
 * Create a new project.
 * FastAPI: POST /projects
 * Payload: { name: string, description?: string | null }
 */
export const createProject = async (payload) => {
  const { data } = await api.post("/projects", payload);
  return data;
};

/**
 * Update an existing project.
 * FastAPI: PATCH /projects/{project_id}
 * Payload: { name?: string, description?: string | null }
 */
export const updateProject = async ({ projectId, ...payload }) => {
  const { data } = await api.patch(`/projects/${projectId}`, payload);
  return data;
};

/**
 * Delete a project by ID.
 * FastAPI: DELETE /projects/{project_id}
 */
export const deleteProject = async (projectId) => {
  await api.delete(`/projects/${projectId}`);
  return projectId;
};
