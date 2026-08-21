import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createEvalResult } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useCreateEvalResult() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createEvalResult,
    onSuccess: (data, variables) => {
      if (variables?.evalRunId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.evaluations.resultsByRun(variables.evalRunId),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.evaluations.runDetail(variables.evalRunId),
        });
      }
    },
  });
}

export default useCreateEvalResult;
