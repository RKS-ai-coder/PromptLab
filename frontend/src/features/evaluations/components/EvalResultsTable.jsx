import { useState, useMemo } from "react";
import { toast } from "sonner";
import {
  Award,
  Plus,
  Edit2,
  Trash2,
  Copy,
  Check,
  Eye,
  CheckSquare2,
  ListPlus,
  ListFilter,
  Sparkles,
  Layers,
  ChevronDown,
  ChevronRight,
  ListChecks,
} from "lucide-react";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

import EvalResultFormDialog from "./EvalResultFormDialog";
import DeleteEvalResultDialog from "./DeleteEvalResultDialog";
import SelectTestCasesDialog from "./SelectTestCasesDialog";
import TestCaseDetailModal from "@/features/testCases/components/TestCaseDetailModal";
import { useCreateEvalResult } from "../hooks/useCreateEvalResult";

function ScoreBadge({ score, maxScore = 100 }) {
  if (score === null || score === undefined) {
    return (
      <Badge variant="outline" className="font-mono text-xs text-muted-foreground bg-muted/40">
        Unscored
      </Badge>
    );
  }

  const ratio = maxScore > 0 ? score / maxScore : score / 100;
  let colorClass = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
  if (ratio < 0.4) {
    colorClass = "bg-destructive/10 text-destructive border-destructive/30";
  } else if (ratio < 0.7) {
    colorClass = "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30";
  }

  return (
    <Badge variant="outline" className={`font-mono text-xs font-bold px-2 py-0.5 ${colorClass}`}>
      {score} / {maxScore}
    </Badge>
  );
}

export default function EvalResultsTable({
  evalRunId,
  _projectId,
  results = [],
  testCases = [],
  summary = null,
  rubric = null,
}) {
  const [editingResult, setEditingResult] = useState(null);
  const [deletingResult, setDeletingResult] = useState(null);
  const [inspectingTestCase, setInspectingTestCase] = useState(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectTestCasesOpen, setSelectTestCasesOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [expandedRowId, setExpandedRowId] = useState(null);

  const createResultMutation = useCreateEvalResult();

  // Map test cases by ID for instant O(1) lookup
  const testCaseMap = useMemo(() => {
    const map = new Map();
    testCases.forEach((tc) => map.set(tc.id, tc));
    return map;
  }, [testCases]);

  // Map criteria by ID if rubric is available
  const criteriaMap = useMemo(() => {
    const map = new Map();
    if (rubric?.criteria) {
      rubric.criteria.forEach((c) => map.set(c.id, c));
    }
    return map;
  }, [rubric]);

  // Calculated Summary Metrics with backend fallback
  const metrics = useMemo(() => {
    const total = summary?.total_results ?? results.length;
    const scoredList = results.filter((r) => r.score !== null && r.score !== undefined);
    const scoredCount = scoredList.length;
    const unscoredCount = total - scoredCount;
    const avgScore =
      summary?.average_score !== null && summary?.average_score !== undefined
        ? Number(summary.average_score).toFixed(1)
        : scoredCount > 0
        ? (scoredList.reduce((acc, curr) => acc + curr.score, 0) / scoredCount).toFixed(1)
        : null;
    const highScores = scoredList.filter((r) => r.score >= 7).length;
    const passRate = scoredCount > 0 ? Math.round((highScores / scoredCount) * 100) : null;

    return { total, scoredCount, unscoredCount, avgScore, passRate };
  }, [results, summary]);

  // Test cases not yet evaluated in this run
  const unassignedTestCases = useMemo(() => {
    const evaluatedIds = new Set(results.map((r) => r.test_case_id));
    return testCases.filter((tc) => !evaluatedIds.has(tc.id));
  }, [testCases, results]);

  const handleCopyOutput = async (id, text) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success("Output copied to clipboard");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Failed to copy text");
    }
  };

  // Batch populate unassigned test cases into the run
  const handleBatchPopulate = async () => {
    if (unassignedTestCases.length === 0) return;

    toast.info(`Adding ${unassignedTestCases.length} test cases to this run...`);
    try {
      for (const tc of unassignedTestCases) {
        await createResultMutation.mutateAsync({
          evalRunId,
          test_case_id: tc.id,
          output_text: null,
          score: null,
          notes: null,
        });
      }
      toast.success(`Populated ${unassignedTestCases.length} test cases into this evaluation run!`);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to batch populate test cases");
    }
  };

  const toggleRowExpansion = (id) => {
    setExpandedRowId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-6">
      {/* Metrics Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="bg-card/80">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block">Test Cases Evaluated</span>
              <span className="text-2xl font-bold font-mono text-foreground">
                {metrics.total}
              </span>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <CheckSquare2 className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block">Scored / Graded</span>
              <span className="text-2xl font-bold font-mono text-foreground">
                {metrics.scoredCount} <span className="text-xs text-muted-foreground font-normal">/ {metrics.total}</span>
              </span>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Award className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block">Average Score</span>
              <span className="text-2xl font-bold font-mono text-foreground">
                {metrics.avgScore !== null ? `${metrics.avgScore}` : "--"}
                {metrics.avgScore !== null && <span className="text-xs text-muted-foreground font-normal"> / 10</span>}
              </span>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block">Pass Rate (Score ≥ 7)</span>
              <span className="text-2xl font-bold font-mono text-foreground">
                {metrics.passRate !== null ? `${metrics.passRate}%` : "--"}
              </span>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Layers className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results Table Card */}
      <Card className="border-border/80 bg-card/90">
        <CardHeader className="p-4 sm:p-5 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 space-y-0">
          <div className="space-y-0.5">
            <CardTitle className="text-base font-semibold">Evaluation Results Matrix</CardTitle>
            <p className="text-xs text-muted-foreground">
              Review test inputs, inspect model outputs, and assign qualitative scores.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {unassignedTestCases.length > 0 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectTestCasesOpen(true)}
                  disabled={createResultMutation.isPending}
                  className="gap-1.5 text-xs h-8 text-primary border-primary/30 hover:bg-primary/5"
                >
                  <ListFilter className="h-3.5 w-3.5" />
                  <span>Choose Test Cases</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBatchPopulate}
                  disabled={createResultMutation.isPending}
                  className="gap-1.5 text-xs h-8 text-muted-foreground"
                >
                  <ListPlus className="h-3.5 w-3.5" />
                  <span>Populate All ({unassignedTestCases.length})</span>
                </Button>
              </>
            )}

            <Button
              size="sm"
              onClick={() => setCreateModalOpen(true)}
              className="gap-1.5 text-xs h-8 shadow-xs"
              disabled={testCases.length === 0}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Record / Grade Result</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {results.length === 0 ? (
            <div className="py-16 text-center space-y-3 px-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <Award className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">No Results Recorded Yet</p>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Click "Execute Evaluation" to run the LLM benchmark, or select specific test cases to benchmark.
                </p>
              </div>
              <div className="pt-2 flex items-center justify-center gap-2 flex-wrap">
                {testCases.length > 0 && (
                  <>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => setSelectTestCasesOpen(true)}
                      disabled={createResultMutation.isPending}
                      className="gap-1.5"
                    >
                      <ListFilter className="h-3.5 w-3.5" />
                      <span>Choose Test Cases to Benchmark</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleBatchPopulate}
                      disabled={createResultMutation.isPending}
                      className="gap-1.5"
                    >
                      <ListPlus className="h-3.5 w-3.5" />
                      <span>Populate All ({testCases.length})</span>
                    </Button>
                  </>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCreateModalOpen(true)}
                  disabled={testCases.length === 0}
                  className="gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Record Result Manually</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold uppercase tracking-wider">
                    <th className="py-3 px-4 w-8"></th>
                    <th className="py-3 px-4 min-w-[220px]">Test Case Input</th>
                    <th className="py-3 px-4 min-w-[280px]">Generated Model Output</th>
                    <th className="py-3 px-4 min-w-[100px] text-center">Score</th>
                    <th className="py-3 px-4 min-w-[200px]">Notes / Reasoning</th>
                    <th className="py-3 px-4 w-20 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {results.map((result) => {
                    const testCase = testCaseMap.get(result.test_case_id);
                    const isCopied = copiedId === result.id;
                    const isExpanded = expandedRowId === result.id;
                    const hasCriteriaResults = result.criterion_results && result.criterion_results.length > 0;

                    return (
                      <tbody key={result.id} className="contents">
                        <tr className="hover:bg-muted/20 transition-colors group">
                          {/* Expander Column */}
                          <td className="py-3.5 pl-3 pr-1 align-top text-center">
                            {hasCriteriaResults ? (
                              <button
                                type="button"
                                onClick={() => toggleRowExpansion(result.id)}
                                className="text-muted-foreground hover:text-foreground p-0.5 rounded transition-colors"
                                title={isExpanded ? "Collapse criteria breakdown" : "Expand criteria breakdown"}
                              >
                                {isExpanded ? (
                                  <ChevronDown className="h-3.5 w-3.5 text-primary" />
                                ) : (
                                  <ChevronRight className="h-3.5 w-3.5" />
                                )}
                              </button>
                            ) : null}
                          </td>

                          {/* Test Case Column */}
                          <td className="py-3.5 px-4 align-top">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-foreground line-clamp-1">
                                  {testCase ? testCase.title : `Test Case #${result.test_case_id}`}
                                </span>
                                {testCase && (
                                  <button
                                    type="button"
                                    onClick={() => setInspectingTestCase(testCase)}
                                    className="text-muted-foreground hover:text-foreground p-0.5 rounded"
                                    title="Inspect test case details"
                                  >
                                    <Eye className="h-3 w-3" />
                                  </button>
                                )}
                              </div>
                              <p className="font-mono text-[11px] text-muted-foreground line-clamp-2 leading-relaxed whitespace-pre-wrap">
                                {testCase ? testCase.input_text : "--"}
                              </p>
                              {hasCriteriaResults && (
                                <button
                                  type="button"
                                  onClick={() => toggleRowExpansion(result.id)}
                                  className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 pt-0.5"
                                >
                                  <ListChecks className="h-3 w-3" />
                                  <span>{result.criterion_results.length} criteria evaluated</span>
                                </button>
                              )}
                            </div>
                          </td>

                          {/* Generated Output Column */}
                          <td className="py-3.5 px-4 align-top">
                            {result.output_text ? (
                              <div className="group/code relative rounded-lg border border-border/80 bg-muted/30 p-2.5 font-mono text-[11px] leading-relaxed text-foreground whitespace-pre-wrap max-h-32 overflow-y-auto">
                                <button
                                  type="button"
                                  onClick={() => handleCopyOutput(result.id, result.output_text)}
                                  className="absolute right-2 top-2 rounded bg-background/80 p-1 opacity-0 group-hover/code:opacity-100 hover:bg-background transition-opacity border border-border shadow-2xs"
                                  title="Copy output text"
                                >
                                  {isCopied ? (
                                    <Check className="h-3 w-3 text-emerald-500" />
                                  ) : (
                                    <Copy className="h-3 w-3 text-muted-foreground" />
                                  )}
                                </button>
                                {result.output_text}
                              </div>
                            ) : (
                              <span className="italic text-muted-foreground text-[11px]">
                                No output generated yet
                              </span>
                            )}
                          </td>

                          {/* Score Column */}
                          <td className="py-3.5 px-4 align-top text-center">
                            <ScoreBadge score={result.score} />
                          </td>

                          {/* Notes Column */}
                          <td className="py-3.5 px-4 align-top">
                            {result.notes ? (
                              <p className="text-muted-foreground leading-relaxed line-clamp-3">
                                {result.notes}
                              </p>
                            ) : (
                              <span className="italic text-muted-foreground/60 text-[11px]">
                                No notes
                              </span>
                            )}
                          </td>

                          {/* Action Menu */}
                          <td className="py-3.5 px-4 align-top text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    className="text-muted-foreground hover:text-foreground"
                                    aria-label="Result actions"
                                  >
                                    <Edit2 className="h-3.5 w-3.5" />
                                  </Button>
                                }
                              />
                              <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem onClick={() => setEditingResult(result)}>
                                  <Edit2 className="mr-2 h-3.5 w-3.5" />
                                  <span>Grade / Edit</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  destructive
                                  onClick={() => setDeletingResult(result)}
                                >
                                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                                  <span>Delete Result</span>
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>

                        {/* Expanded Criteria Breakdown Row */}
                        {isExpanded && hasCriteriaResults && (
                          <tr className="bg-muted/15 border-b border-border/80">
                            <td colSpan={6} className="p-4 pl-10">
                              <div className="rounded-xl border border-border/80 bg-background/90 p-4 space-y-3 shadow-xs">
                                <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                                  <ListChecks className="h-4 w-4 text-indigo-500" />
                                  <span>LLM Judge Criterion-by-Criterion Evaluation:</span>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                  {result.criterion_results.map((cr) => {
                                    const criterionInfo = criteriaMap.get(cr.criterion_id);
                                    const criterionName = criterionInfo?.name || `Criterion #${cr.criterion_id}`;
                                    const weight = criterionInfo?.weight;

                                    return (
                                      <div
                                        key={cr.id}
                                        className="rounded-lg border border-border/70 bg-muted/30 p-3 space-y-1.5 text-xs"
                                      >
                                        <div className="flex items-center justify-between">
                                          <span className="font-semibold text-foreground">
                                            {criterionName}
                                            {weight !== undefined && (
                                              <span className="text-[10px] text-muted-foreground font-normal ml-1.5">
                                                ({weight}%)
                                              </span>
                                            )}
                                          </span>
                                          <ScoreBadge score={cr.score} />
                                        </div>
                                        <p className="text-muted-foreground text-[11px] leading-relaxed">
                                          {cr.reason || "No reasoning provided."}
                                        </p>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Inspect Test Case Details Modal */}
      <TestCaseDetailModal
        open={Boolean(inspectingTestCase)}
        onOpenChange={(open) => !open && setInspectingTestCase(null)}
        testCase={inspectingTestCase}
      />

      {/* Create Result Dialog */}
      <EvalResultFormDialog
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        evalRunId={evalRunId}
        testCases={unassignedTestCases.length > 0 ? unassignedTestCases : testCases}
      />

      {/* Edit / Grade Result Dialog */}
      <EvalResultFormDialog
        open={Boolean(editingResult)}
        onOpenChange={(open) => !open && setEditingResult(null)}
        evalRunId={evalRunId}
        testCases={testCases}
        evalResult={editingResult}
      />

      {/* Select Specific Test Cases Dialog */}
      <SelectTestCasesDialog
        open={selectTestCasesOpen}
        onOpenChange={setSelectTestCasesOpen}
        evalRunId={evalRunId}
        testCases={testCases}
        results={results}
      />

      {/* Delete Result Dialog */}
      <DeleteEvalResultDialog
        open={Boolean(deletingResult)}
        onOpenChange={(open) => !open && setDeletingResult(null)}
        evalRunId={evalRunId}
        evalResult={deletingResult}
      />
    </div>
  );
}
