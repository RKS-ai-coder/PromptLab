import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCriterion } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useCreateCriterion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCriterion,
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

export default useCreateCriterion;
