import { useQuery } from "@tanstack/react-query";
import { getTestCasesForProject } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useTestCases(projectId) {
  return useQuery({
    queryKey: queryKeys.testCases.byProject(projectId),
    queryFn: () => getTestCasesForProject(projectId),
    enabled: Boolean(projectId),
  });
}

export default useTestCases;
