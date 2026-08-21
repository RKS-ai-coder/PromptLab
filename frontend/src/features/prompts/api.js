import api from "@/services/api";

/**
 * Fetch all prompts belonging to a project.
 * FastAPI: GET /projects/{project_id}/prompts
 */
export const getPromptsForProject = async (projectId) => {
  const { data } = await api.get(`/projects/${projectId}/prompts`);
  return data;
};

/**
 * Fetch a single prompt by ID.
 * FastAPI: GET /prompts/{prompt_id}
 */
export const getPrompt = async (promptId) => {
  const { data } = await api.get(`/prompts/${promptId}`);
  return data;
};

/**
 * Create a new prompt in a project.
 * FastAPI: POST /projects/{project_id}/prompts
 * Payload: { title: string, description?: string | null }
 */
export const createPrompt = async ({ projectId, ...payload }) => {
  const { data } = await api.post(`/projects/${projectId}/prompts`, payload);
  return data;
};

/**
 * Update an existing prompt title/description.
 * FastAPI: PATCH /prompts/{prompt_id}
 * Payload: { title?: string, description?: string | null }
 */
export const updatePrompt = async ({ promptId, ...payload }) => {
  const { data } = await api.patch(`/prompts/${promptId}`, payload);
  return data;
};

/**
 * Delete a prompt.
 * FastAPI: DELETE /prompts/{prompt_id}
 */
export const deletePrompt = async (promptId) => {
  await api.delete(`/prompts/${promptId}`);
  return promptId;
};

/**
 * Fetch all versions of a prompt.
 * FastAPI: GET /prompts/{prompt_id}/versions
 */
export const getPromptVersions = async (promptId) => {
  const { data } = await api.get(`/prompts/${promptId}/versions`);
  return data;
};

/**
 * Create a new version for a prompt.
 * FastAPI: POST /prompts/{prompt_id}/versions
 * Payload: { content: string, change_notes?: string | null }
 */
export const createPromptVersion = async ({ promptId, ...payload }) => {
  const { data } = await api.post(`/prompts/${promptId}/versions`, payload);
  return data;
};

/**
 * Update an existing prompt version.
 * FastAPI: PATCH /prompt-versions/{version_id}
 * Payload: { content?: string, change_notes?: string | null }
 */
export const updatePromptVersion = async ({ versionId, ...payload }) => {
  const { data } = await api.patch(`/prompt-versions/${versionId}`, payload);
  return data;
};

/**
 * Delete a prompt version.
 * FastAPI: DELETE /prompt-versions/{version_id}
 */
export const deletePromptVersion = async (versionId) => {
  await api.delete(`/prompt-versions/${versionId}`);
  return versionId;
};
