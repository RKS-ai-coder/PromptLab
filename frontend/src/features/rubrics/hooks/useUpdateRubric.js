import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateRubric } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useUpdateRubric() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateRubric,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.rubrics.all(),
      });
      if (variables?.rubricId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.rubrics.detail(variables.rubricId),
        });
      }
    },
  });
}

export default useUpdateRubric;
