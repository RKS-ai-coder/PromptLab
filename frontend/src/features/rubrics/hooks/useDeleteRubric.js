import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteRubric } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useDeleteRubric() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRubric,
    onSuccess: (rubricId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.rubrics.all(),
      });
      if (rubricId) {
        queryClient.removeQueries({
          queryKey: queryKeys.rubrics.detail(rubricId),
        });
      }
    },
  });
}

export default useDeleteRubric;
