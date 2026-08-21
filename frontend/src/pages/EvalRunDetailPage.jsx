import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Edit2,
  Trash2,
  FolderKanban,
  AlertCircle,
  Layers,
  Scale,
  Play,
  Loader2,
} from "lucide-react";

import { useEvalRun } from "@/features/evaluations/hooks/useEvalRun";
import { useEvalResults } from "@/features/evaluations/hooks/useEvalResults";
import { useUpdateEvalRun } from "@/features/evaluations/hooks/useUpdateEvalRun";
import { useExecuteEvalRun } from "@/features/evaluations/hooks/useExecuteEvalRun";
import { useEvalRunSummary } from "@/features/evaluations/hooks/useEvalRunSummary";
import { useProject } from "@/features/projects/hooks/useProject";
import { useTestCases } from "@/features/testCases/hooks/useTestCases";
import { useRubric } from "@/features/rubrics/hooks/useRubric";

import EvalResultsTable from "@/features/evaluations/components/EvalResultsTable";
import EvalRunStatusBadge from "@/features/evaluations/components/EvalRunStatusBadge";
import EditEvalRunDialog from "@/features/evaluations/components/EditEvalRunDialog";
import DeleteEvalRunDialog from "@/features/evaluations/components/DeleteEvalRunDialog";

import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export default function EvalRunDetailPage() {
  const { evalRunId } = useParams();
  const navigate = useNavigate();

  const { data: evalRun, isLoading: runLoading, isError: runError, error: rError, refetch: refetchRun } = useEvalRun(evalRunId);
  const { data: results, isLoading: resultsLoading } = useEvalResults(evalRunId);
  const { data: summary } = useEvalRunSummary(evalRunId);
  const { data: project } = useProject(evalRun?.project_id);
  const { data: testCases, isLoading: tcLoading } = useTestCases(evalRun?.project_id);
  const { data: rubric } = useRubric(evalRun?.rubric_id);

  const updateRunMutation = useUpdateEvalRun();
  const executeRunMutation = useExecuteEvalRun();

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleStatusChange = async (newStatus) => {
    if (!evalRun) return;
    try {
      await updateRunMutation.mutateAsync({
        evalRunId: evalRun.id,
        status: newStatus,
      });
      toast.success(`Evaluation status updated to ${newStatus.toUpperCase()}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to update status");
    }
  };

  const handleExecute = async () => {
    if (!evalRun) return;
    if (!evalRun.rubric_id) {
      toast.error("This evaluation run does not have a rubric assigned. Please edit the run or create a new one with a rubric.");
      return;
    }

    try {
      toast.info("Executing automated LLM Evaluation & Judge scoring...");
      await executeRunMutation.mutateAsync(evalRun.id);
      toast.success("LLM Evaluation execution completed successfully!");
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail || "Evaluation execution failed. Please check your criteria weights and test cases.";
      toast.error(errorMsg);
    }
  };

  if (runLoading || resultsLoading || tcLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-4 w-36" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-4 sm:grid-cols-4 pt-6">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
        <Skeleton className="h-96 w-full mt-6" />
      </div>
    );
  }

  if (runError || !evalRun) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto text-center py-12">
        <Card className="border-destructive/30 bg-destructive/5 p-8">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="h-6 w-6" />
          </div>
          <CardTitle className="text-lg text-destructive">
            Evaluation Run Not Found
          </CardTitle>
          <CardDescription className="mt-1 text-sm">
            {rError?.response?.data?.detail || "The evaluation run you are looking for does not exist or has been removed."}
          </CardDescription>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button asChild variant="outline" size="sm">
              <Link to="/evaluations">
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                <span>Back to Evaluations</span>
              </Link>
            </Button>
            <Button variant="default" size="sm" onClick={() => refetchRun()}>
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const createdDate = evalRun.created_at
    ? new Date(evalRun.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  const isExecuting = executeRunMutation.isPending || evalRun.status === "running";

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
        <Link
          to="/projects"
          className="flex items-center gap-1 hover:text-foreground transition-colors"
        >
          <FolderKanban className="h-3.5 w-3.5" />
          <span>Projects</span>
        </Link>
        <span>/</span>
        {project && (
          <>
            <Link
              to={`/projects/${project.id}`}
              className="hover:text-foreground transition-colors font-medium"
            >
              {project.name}
            </Link>
            <span>/</span>
          </>
        )}
        <Link
          to={project ? `/evaluations?projectId=${project.id}` : "/evaluations"}
          className="hover:text-foreground transition-colors"
        >
          Evaluations
        </Link>
        <span>/</span>
        <span className="text-foreground font-semibold truncate max-w-[200px]">
          {evalRun.name}
        </span>
      </div>

      {/* Page Header */}
      <PageHeader
        title={evalRun.name}
        description={evalRun.description || "Benchmark run execution matrix and qualitative scoring results."}
        badge={
          <div className="flex items-center gap-2 flex-wrap">
            {/* Status with dropdown switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger className="outline-none">
                <EvalRunStatusBadge status={evalRun.status} className="cursor-pointer hover:opacity-80 transition-opacity" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-44">
                <DropdownMenuLabel>Change Status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleStatusChange("draft")}>
                  <span>Set as Draft</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusChange("running")}>
                  <span>Set as Running</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusChange("completed")}>
                  <span>Mark Completed</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusChange("failed")}>
                  <span>Mark Failed</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Badge variant="outline" className="font-mono text-xs gap-1">
              <Layers className="h-3 w-3 text-purple-500" />
              <span>Prompt Version #{evalRun.prompt_version_id}</span>
            </Badge>

            {rubric && (
              <Badge variant="outline" className="font-mono text-xs gap-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30">
                <Scale className="h-3 w-3" />
                <span>Rubric: {rubric.name}</span>
              </Badge>
            )}

            {createdDate && (
              <Badge variant="outline" className="font-mono text-xs gap-1 text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>{createdDate}</span>
              </Badge>
            )}

            {project && (
              <Badge variant="secondary" className="text-xs">
                {project.name}
              </Badge>
            )}
          </div>
        }
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="default"
              size="sm"
              onClick={handleExecute}
              disabled={isExecuting || !evalRun.rubric_id}
              className="gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-xs"
            >
              {isExecuting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Evaluating...</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Execute LLM Evaluation</span>
                </>
              )}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditDialogOpen(true)}
              className="gap-1.5"
            >
              <Edit2 className="h-3.5 w-3.5" />
              <span>Edit Run</span>
            </Button>

            <Button
              variant="destructive"
              size="sm"
              onClick={() => setDeleteDialogOpen(true)}
              className="gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </Button>
          </div>
        }
      />

      {/* Results Matrix & Statistics */}
      <EvalResultsTable
        evalRunId={evalRun.id}
        projectId={evalRun.project_id}
        results={results || []}
        testCases={testCases || []}
        summary={summary}
        rubric={rubric}
      />

      {/* Edit Dialog */}
      <EditEvalRunDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        evalRun={evalRun}
      />

      {/* Delete Dialog */}
      <DeleteEvalRunDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        evalRun={evalRun}
        onSuccess={() =>
          navigate(project ? `/evaluations?projectId=${project.id}` : "/evaluations")
        }
      />
    </div>
  );
}
