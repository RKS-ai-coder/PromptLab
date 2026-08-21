import { useQuery } from "@tanstack/react-query";
import { getProjects } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useProjects() {
  return useQuery({
    queryKey: queryKeys.projects.lists(),
    queryFn: getProjects,
  });
}

export default useProjects;
