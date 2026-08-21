import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProject } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.all(),
      });
    },
  });
}

export default useCreateProject;
