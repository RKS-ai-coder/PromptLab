import api from "@/services/api";

/**
 * Fetch all evaluation runs for a project.
 * FastAPI: GET /projects/{project_id}/eval-runs
 */
export const getEvalRunsForProject = async (projectId) => {
  const { data } = await api.get(`/projects/${projectId}/eval-runs`);
  return data;
};

/**
 * Fetch a single evaluation run by ID.
 * FastAPI: GET /eval-runs/{eval_run_id}
 */
export const getEvalRun = async (evalRunId) => {
  const { data } = await api.get(`/eval-runs/${evalRunId}`);
  return data;
};

/**
 * Create a new evaluation run for a project.
 * FastAPI: POST /projects/{project_id}/eval-runs
 * Payload: { prompt_version_id: number, rubric_id?: number | null, name: string, description?: string | null }
 */
export const createEvalRun = async ({ projectId, ...payload }) => {
  const { data } = await api.post(`/projects/${projectId}/eval-runs`, payload);
  return data;
};

/**
 * Update an evaluation run name, description, or status.
 * FastAPI: PATCH /eval-runs/{eval_run_id}
 * Payload: { name?: string, description?: string | null, status?: "draft" | "running" | "completed" | "failed" }
 */
export const updateEvalRun = async ({ evalRunId, ...payload }) => {
  const { data } = await api.patch(`/eval-runs/${evalRunId}`, payload);
  return data;
};

/**
 * Delete an evaluation run.
 * FastAPI: DELETE /eval-runs/{eval_run_id}
 */
export const deleteEvalRun = async (evalRunId) => {
  await api.delete(`/eval-runs/${evalRunId}`);
  return evalRunId;
};

/**
 * Execute an evaluation run using the LLM & LLM Judge with rubric criteria.
 * FastAPI: POST /eval-runs/{eval_run_id}/execute
 */
export const executeEvalRun = async (evalRunId) => {
  const { data } = await api.post(`/eval-runs/${evalRunId}/execute`);
  return data;
};

/**
 * Fetch all evaluation results for a run.
 * FastAPI: GET /eval-runs/{eval_run_id}/results
 */
export const getEvalResultsForRun = async (evalRunId) => {
  const { data } = await api.get(`/eval-runs/${evalRunId}/results`);
  return data;
};

/**
 * Fetch summary metrics for an evaluation run.
 * FastAPI: GET /eval-runs/{eval_run_id}/summary
 */
export const getEvalRunSummary = async (evalRunId) => {
  const { data } = await api.get(`/eval-runs/${evalRunId}/summary`);
  return data;
};

/**
 * Fetch a single evaluation result by ID.
 * FastAPI: GET /eval-results/{eval_result_id}
 */
export const getEvalResult = async (evalResultId) => {
  const { data } = await api.get(`/eval-results/${evalResultId}`);
  return data;
};

/**
 * Create an evaluation result for a test case in a run.
 * FastAPI: POST /eval-runs/{eval_run_id}/results
 * Payload: { test_case_id: number, output_text?: string | null, score?: number | null, notes?: string | null }
 */
export const createEvalResult = async ({ evalRunId, ...payload }) => {
  const { data } = await api.post(`/eval-runs/${evalRunId}/results`, payload);
  return data;
};

/**
 * Update an evaluation result.
 * FastAPI: PATCH /eval-results/{eval_result_id}
 * Payload: { output_text?: string | null, score?: number | null, notes?: string | null }
 */
export const updateEvalResult = async ({ evalResultId, ...payload }) => {
  const { data } = await api.patch(`/eval-results/${evalResultId}`, payload);
  return data;
};

/**
 * Delete an evaluation result.
 * FastAPI: DELETE /eval-results/{eval_result_id}
 */
export const deleteEvalResult = async (evalResultId) => {
  await api.delete(`/eval-results/${evalResultId}`);
  return evalResultId;
};
