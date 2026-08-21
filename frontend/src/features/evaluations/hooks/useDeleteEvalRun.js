import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteEvalRun } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useDeleteEvalRun() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteEvalRun,
    onSuccess: (evalRunId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.evaluations.all(),
      });
      if (evalRunId) {
        queryClient.removeQueries({
          queryKey: queryKeys.evaluations.runDetail(evalRunId),
        });
        queryClient.removeQueries({
          queryKey: queryKeys.evaluations.resultsByRun(evalRunId),
        });
      }
    },
  });
}

export default useDeleteEvalRun;
