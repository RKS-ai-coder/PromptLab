import api from "@/services/api";

/**
 * Fetch all test cases for a specific project.
 * FastAPI: GET /projects/{project_id}/test-cases
 */
export const getTestCasesForProject = async (projectId) => {
  const { data } = await api.get(`/projects/${projectId}/test-cases`);
  return data;
};

/**
 * Fetch a single test case by ID.
 * FastAPI: GET /test-cases/{test_case_id}
 */
export const getTestCase = async (testCaseId) => {
  const { data } = await api.get(`/test-cases/${testCaseId}`);
  return data;
};

/**
 * Create a new test case in a project.
 * FastAPI: POST /projects/{project_id}/test-cases
 * Payload: { title: string, input_text: string, expected_notes?: string | null }
 */
export const createTestCase = async ({ projectId, ...payload }) => {
  const { data } = await api.post(`/projects/${projectId}/test-cases`, payload);
  return data;
};

/**
 * Update an existing test case.
 * FastAPI: PATCH /test-cases/{test_case_id}
 * Payload: { title?: string, input_text?: string, expected_notes?: string | null }
 */
export const updateTestCase = async ({ testCaseId, ...payload }) => {
  const { data } = await api.patch(`/test-cases/${testCaseId}`, payload);
  return data;
};

/**
 * Delete a test case.
 * FastAPI: DELETE /test-cases/{test_case_id}
 */
export const deleteTestCase = async (testCaseId) => {
  await api.delete(`/test-cases/${testCaseId}`);
  return testCaseId;
};
