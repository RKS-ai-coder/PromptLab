import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateCriterion } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useUpdateCriterion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCriterion,
    onSuccess: (data, variables) => {
      if (variables?.rubricId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.rubrics.detail(variables.rubricId),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.rubrics.criteria(variables.rubricId),
        });
      }
    },
  });
}

export default useUpdateCriterion;
