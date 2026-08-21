import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deletePromptVersion } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useDeletePromptVersion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePromptVersion,
    onSuccess: (versionId, variables) => {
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

export default useDeletePromptVersion;
