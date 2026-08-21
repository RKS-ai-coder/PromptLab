import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateTestCase } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useUpdateTestCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTestCase,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.testCases.all(),
      });
      if (variables?.testCaseId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.testCases.detail(variables.testCaseId),
        });
      }
    },
  });
}

export default useUpdateTestCase;
