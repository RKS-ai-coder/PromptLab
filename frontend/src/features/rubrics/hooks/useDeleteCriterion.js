import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCriterion } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useDeleteCriterion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCriterion,
    onSuccess: (data, variables) => {
      if (variables?.rubricId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.rubrics.detail(variables.rubricId),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.rubrics.criteria(variables.rubricId),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.rubrics.all(),
        });
      }
    },
  });
}

export default useDeleteCriterion;
