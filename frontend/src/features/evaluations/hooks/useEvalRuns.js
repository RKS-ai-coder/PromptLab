import { useQuery } from "@tanstack/react-query";
import { getEvalRunsForProject } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useEvalRuns(projectId) {
  return useQuery({
    queryKey: queryKeys.evaluations.runsByProject(projectId),
    queryFn: () => getEvalRunsForProject(projectId),
    enabled: Boolean(projectId),
  });
}

export default useEvalRuns;
