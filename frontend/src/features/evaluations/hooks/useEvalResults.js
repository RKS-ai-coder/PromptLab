import { useQuery } from "@tanstack/react-query";
import { getEvalResultsForRun } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useEvalResults(evalRunId) {
  return useQuery({
    queryKey: queryKeys.evaluations.resultsByRun(evalRunId),
    queryFn: () => getEvalResultsForRun(evalRunId),
    enabled: Boolean(evalRunId),
  });
}

export default useEvalResults;
