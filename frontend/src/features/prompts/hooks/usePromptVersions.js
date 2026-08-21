import { useQuery } from "@tanstack/react-query";
import { getPromptVersions } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function usePromptVersions(promptId) {
  return useQuery({
    queryKey: queryKeys.prompts.versions(promptId),
    queryFn: () => getPromptVersions(promptId),
    enabled: Boolean(promptId),
  });
}

export default usePromptVersions;
