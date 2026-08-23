/**
 * Centralized Query Keys factory for TanStack Query.
 * Organizes cache keys hierarchically for precise invalidation and fetching.
 */
export const queryKeys = {
  auth: {
    me: () => ["me"],
  },
  projects: {
    all: () => ["projects"],
    lists: () => ["projects", "list"],
    detail: (id) => ["projects", "detail", id != null ? String(id) : id],
  },
  prompts: {
    all: () => ["prompts"],
    byProject: (projectId) => ["prompts", "project", projectId != null ? String(projectId) : projectId],
    detail: (promptId) => ["prompts", "detail", promptId != null ? String(promptId) : promptId],
    versions: (promptId) => ["prompts", "versions", promptId != null ? String(promptId) : promptId],
  },
  testCases: {
    all: () => ["testCases"],
    byProject: (projectId) => ["testCases", "project", projectId != null ? String(projectId) : projectId],
    detail: (testCaseId) => ["testCases", "detail", testCaseId != null ? String(testCaseId) : testCaseId],
  },
  rubrics: {
    all: () => ["rubrics"],
    byProject: (projectId) => ["rubrics", "project", projectId != null ? String(projectId) : projectId],
    detail: (rubricId) => ["rubrics", "detail", rubricId != null ? String(rubricId) : rubricId],
    criteria: (rubricId) => ["rubrics", "criteria", rubricId != null ? String(rubricId) : rubricId],
  },
  evaluations: {
    all: () => ["evaluations"],
    runsByProject: (projectId) => ["evaluations", "runs", "project", projectId != null ? String(projectId) : projectId],
    runDetail: (runId) => ["evaluations", "runs", "detail", runId != null ? String(runId) : runId],
    resultsByRun: (runId) => ["evaluations", "results", "run", runId != null ? String(runId) : runId],
    resultDetail: (resultId) => ["evaluations", "results", "detail", resultId != null ? String(resultId) : resultId],
    summary: (runId) => ["evaluations", "summary", runId != null ? String(runId) : runId],
  },
};

export default queryKeys;
