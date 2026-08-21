import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateEvalRun } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useUpdateEvalRun() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateEvalRun,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.evaluations.all(),
      });
      if (variables?.evalRunId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.evaluations.runDetail(variables.evalRunId),
        });
      }
    },
  });
}

export default useUpdateEvalRun;
