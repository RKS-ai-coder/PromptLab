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
    detail: (id) => ["projects", "detail", id],
  },
  prompts: {
    all: () => ["prompts"],
    byProject: (projectId) => ["prompts", "project", projectId],
    detail: (promptId) => ["prompts", "detail", promptId],
    versions: (promptId) => ["prompts", "versions", promptId],
  },
  testCases: {
    all: () => ["testCases"],
    byProject: (projectId) => ["testCases", "project", projectId],
    detail: (testCaseId) => ["testCases", "detail", testCaseId],
  },
  rubrics: {
    all: () => ["rubrics"],
    byProject: (projectId) => ["rubrics", "project", projectId],
    detail: (rubricId) => ["rubrics", "detail", rubricId],
    criteria: (rubricId) => ["rubrics", "criteria", rubricId],
  },
  evaluations: {
    all: () => ["evaluations"],
    runsByProject: (projectId) => ["evaluations", "runs", "project", projectId],
    runDetail: (runId) => ["evaluations", "runs", "detail", runId],
    resultsByRun: (runId) => ["evaluations", "results", "run", runId],
    resultDetail: (resultId) => ["evaluations", "results", "detail", resultId],
    summary: (runId) => ["evaluations", "summary", runId],
  },
};

export default queryKeys;
