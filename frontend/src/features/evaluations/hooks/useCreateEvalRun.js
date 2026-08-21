import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createEvalRun } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useCreateEvalRun() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createEvalRun,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.evaluations.all(),
      });
      if (variables?.projectId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.evaluations.runsByProject(variables.projectId),
        });
      }
    },
  });
}

export default useCreateEvalRun;
