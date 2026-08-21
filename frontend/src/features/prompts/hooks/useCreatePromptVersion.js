import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPromptVersion } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useCreatePromptVersion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPromptVersion,
    onSuccess: (data, variables) => {
      if (variables?.promptId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.prompts.versions(variables.promptId),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.prompts.detail(variables.promptId),
        });
      }
    },
  });
}

export default useCreatePromptVersion;
