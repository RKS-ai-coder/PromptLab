import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPrompt } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useCreatePrompt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPrompt,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.prompts.all(),
      });
      if (variables?.projectId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.prompts.byProject(variables.projectId),
        });
      }
    },
  });
}

export default useCreatePrompt;
