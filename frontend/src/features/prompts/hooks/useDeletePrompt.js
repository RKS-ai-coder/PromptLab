import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deletePrompt } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useDeletePrompt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePrompt,
    onSuccess: (promptId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.prompts.all(),
      });
      if (promptId) {
        queryClient.removeQueries({
          queryKey: queryKeys.prompts.detail(promptId),
        });
        queryClient.removeQueries({
          queryKey: queryKeys.prompts.versions(promptId),
        });
      }
    },
  });
}

export default useDeletePrompt;
