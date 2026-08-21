import { useQuery } from "@tanstack/react-query";
import { getPrompt } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function usePrompt(promptId) {
  return useQuery({
    queryKey: queryKeys.prompts.detail(promptId),
    queryFn: () => getPrompt(promptId),
    enabled: Boolean(promptId),
  });
}

export default usePrompt;
