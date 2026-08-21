import { useQuery } from "@tanstack/react-query";
import { getProject } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useProject(projectId) {
  return useQuery({
    queryKey: queryKeys.projects.detail(projectId),
    queryFn: () => getProject(projectId),
    enabled: Boolean(projectId),
  });
}

export default useProject;
