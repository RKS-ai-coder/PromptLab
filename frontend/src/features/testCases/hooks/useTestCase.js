import { useQuery } from "@tanstack/react-query";
import { getTestCase } from "../api";
import { queryKeys } from "@/lib/queryKeys";

export function useTestCase(testCaseId) {
  return useQuery({
    queryKey: queryKeys.testCases.detail(testCaseId),
    queryFn: () => getTestCase(testCaseId),
    enabled: Boolean(testCaseId),
  });
}

export default useTestCase;
