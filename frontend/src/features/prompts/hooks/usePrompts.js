import { useQuery } from "@tanstack/react-query";
import { getPromptsForProject } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function usePrompts(projectId) {
  return useQuery({
    queryKey: queryKeys.prompts.byProject(projectId),
    queryFn: () => getPromptsForProject(projectId),
    enabled: Boolean(projectId),
  });
}

export default usePrompts;
