import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteProject } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProject,
    onSuccess: (projectId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.all(),
      });
      if (projectId) {
        queryClient.removeQueries({
          queryKey: queryKeys.projects.detail(projectId),
        });
      }
    },
  });
}

export default useDeleteProject;
