import api from "@/services/api";

/**
 * Fetch all evaluation rubrics for a project.
 * FastAPI: GET /projects/{project_id}/rubrics
 */
export const getRubricsForProject = async (projectId) => {
  const { data } = await api.get(`/projects/${projectId}/rubrics`);
  return data;
};

/**
 * Fetch detailed rubric with criteria by ID.
 * FastAPI: GET /rubrics/{rubric_id}
 */
export const getRubricDetail = async (rubricId) => {
  const { data } = await api.get(`/rubrics/${rubricId}`);
  return data;
};

/**
 * Create a new evaluation rubric for a project.
 * FastAPI: POST /projects/{project_id}/rubrics
 * Payload: { name: string, description?: string | null }
 */
export const createRubric = async ({ projectId, ...payload }) => {
  const { data } = await api.post(`/projects/${projectId}/rubrics`, payload);
  return data;
};

/**
 * Update an evaluation rubric name and description.
 * FastAPI: PATCH /rubrics/{rubric_id}
 * Payload: { name?: string, description?: string | null }
 */
export const updateRubric = async ({ rubricId, ...payload }) => {
  const { data } = await api.patch(`/rubrics/${rubricId}`, payload);
  return data;
};

/**
 * Delete an evaluation rubric.
 * FastAPI: DELETE /rubrics/{rubric_id}
 */
export const deleteRubric = async (rubricId) => {
  await api.delete(`/rubrics/${rubricId}`);
  return rubricId;
};

/**
 * Fetch all criteria for a rubric.
 * FastAPI: GET /rubrics/{rubric_id}/criteria
 */
export const getCriteriaForRubric = async (rubricId) => {
  const { data } = await api.get(`/rubrics/${rubricId}/criteria`);
  return data;
};

/**
 * Create a new criterion in a rubric.
 * FastAPI: POST /rubrics/{rubric_id}/criteria
 * Payload: { name: string, description: string, weight: number (1..100), max_score?: number }
 */
export const createCriterion = async ({ rubricId, ...payload }) => {
  const { data } = await api.post(`/rubrics/${rubricId}/criteria`, payload);
  return data;
};

/**
 * Update a criterion in a rubric.
 * FastAPI: PATCH /rubrics/{rubric_id}/criteria/{criterion_id}
 * Payload: { name?: string, description?: string, weight?: number, max_score?: number }
 */
export const updateCriterion = async ({ rubricId, criterionId, ...payload }) => {
  const { data } = await api.patch(`/rubrics/${rubricId}/criteria/${criterionId}`, payload);
  return data;
};

/**
 * Delete a criterion from a rubric.
 * FastAPI: DELETE /rubrics/{rubric_id}/criteria/{criterion_id}
 */
export const deleteCriterion = async ({ rubricId, criterionId }) => {
  await api.delete(`/rubrics/${rubricId}/criteria/${criterionId}`);
  return { rubricId, criterionId };
};
