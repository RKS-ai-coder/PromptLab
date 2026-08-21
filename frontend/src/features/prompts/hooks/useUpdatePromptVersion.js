import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePromptVersion } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useUpdatePromptVersion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePromptVersion,
    onSuccess: (data, variables) => {
      if (variables?.promptId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.prompts.versions(variables.promptId),
        });
      } else {
        queryClient.invalidateQueries({
          queryKey: queryKeys.prompts.all(),
        });
      }
    },
  });
}

export default useUpdatePromptVersion;
