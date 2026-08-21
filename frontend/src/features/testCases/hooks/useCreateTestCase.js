import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTestCase } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useCreateTestCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTestCase,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.testCases.all(),
      });
      if (variables?.projectId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.testCases.byProject(variables.projectId),
        });
      }
    },
  });
}

export default useCreateTestCase;
