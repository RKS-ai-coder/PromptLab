import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteEvalResult } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useDeleteEvalResult() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteEvalResult,
    onSuccess: (evalResultId, variables) => {
      if (variables?.evalRunId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.evaluations.resultsByRun(variables.evalRunId),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.evaluations.runDetail(variables.evalRunId),
        });
      } else {
        queryClient.invalidateQueries({
          queryKey: queryKeys.evaluations.all(),
        });
      }
    },
  });
}

export default useDeleteEvalResult;
