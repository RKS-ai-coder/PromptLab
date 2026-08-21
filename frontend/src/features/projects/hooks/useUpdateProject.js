import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProject } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProject,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.all(),
      });
      if (variables?.projectId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.projects.detail(variables.projectId),
        });
      }
    },
  });
}

export default useUpdateProject;
