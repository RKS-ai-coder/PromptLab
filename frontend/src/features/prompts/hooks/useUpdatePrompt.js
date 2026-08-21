import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePrompt } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useUpdatePrompt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePrompt,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.prompts.all(),
      });
      if (variables?.promptId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.prompts.detail(variables.promptId),
        });
      }
    },
  });
}

export default useUpdatePrompt;
