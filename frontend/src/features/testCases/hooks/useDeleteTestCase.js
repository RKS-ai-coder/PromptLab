import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteTestCase } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useDeleteTestCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTestCase,
    onSuccess: (testCaseId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.testCases.all(),
      });
      if (testCaseId) {
        queryClient.removeQueries({
          queryKey: queryKeys.testCases.detail(testCaseId),
        });
      }
    },
  });
}

export default useDeleteTestCase;
