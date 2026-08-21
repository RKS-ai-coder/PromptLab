import { useQuery } from "@tanstack/react-query";
import { getEvalRunSummary } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useEvalRunSummary(evalRunId) {
  return useQuery({
    queryKey: queryKeys.evaluations.summary(evalRunId),
    queryFn: () => getEvalRunSummary(evalRunId),
    enabled: Boolean(evalRunId),
  });
}

export default useEvalRunSummary;
