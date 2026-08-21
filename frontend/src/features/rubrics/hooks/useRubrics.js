import { useQuery } from "@tanstack/react-query";
import { getRubricsForProject } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useRubrics(projectId) {
  return useQuery({
    queryKey: queryKeys.rubrics.byProject(projectId),
    queryFn: () => getRubricsForProject(projectId),
    enabled: Boolean(projectId),
  });
}

export default useRubrics;
