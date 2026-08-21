import { useQuery } from "@tanstack/react-query";
import { getRubricDetail } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useRubric(rubricId) {
  return useQuery({
    queryKey: queryKeys.rubrics.detail(rubricId),
    queryFn: () => getRubricDetail(rubricId),
    enabled: Boolean(rubricId),
  });
}

export default useRubric;
