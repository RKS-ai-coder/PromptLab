import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateEvalResult } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useUpdateEvalResult() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateEvalResult,
    onSuccess: (data, variables) => {
      if (variables?.evalRunId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.evaluations.resultsByRun(variables.evalRunId),
        });
      } else {
        queryClient.invalidateQueries({
          queryKey: queryKeys.evaluations.all(),
        });
      }
      if (variables?.evalResultId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.evaluations.resultDetail(variables.evalResultId),
        });
      }
    },
  });
}

export default useUpdateEvalResult;
