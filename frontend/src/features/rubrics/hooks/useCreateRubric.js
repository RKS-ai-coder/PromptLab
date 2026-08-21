import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createRubric } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useCreateRubric() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRubric,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.rubrics.all(),
      });
      if (variables?.projectId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.rubrics.byProject(variables.projectId),
        });
      }
    },
  });
}

export default useCreateRubric;
