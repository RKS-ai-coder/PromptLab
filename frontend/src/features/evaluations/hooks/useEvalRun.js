import { useQuery } from "@tanstack/react-query";
import { getEvalRun } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useEvalRun(evalRunId) {
  return useQuery({
    queryKey: queryKeys.evaluations.runDetail(evalRunId),
    queryFn: () => getEvalRun(evalRunId),
    enabled: Boolean(evalRunId),
  });
}

export default useEvalRun;
