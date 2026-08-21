import { useMutation, useQueryClient } from "@tanstack/react-query";
import { executeEvalRun } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useExecuteEvalRun() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: executeEvalRun,
    onSuccess: (data, evalRunId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.evaluations.all(),
      });
      if (evalRunId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.evaluations.runDetail(evalRunId),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.evaluations.resultsByRun(evalRunId),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.evaluations.summary(evalRunId),
        });
      }
    },
  });
}

export default useExecuteEvalRun;
