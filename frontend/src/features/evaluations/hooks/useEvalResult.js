import { useQuery } from "@tanstack/react-query";
import { getEvalResult } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useEvalResult(evalResultId) {
  return useQuery({
    queryKey: queryKeys.evaluations.resultDetail(evalResultId),
    queryFn: () => getEvalResult(evalResultId),
    enabled: Boolean(evalResultId),
  });
}

export default useEvalResult;
