import { useState, useMemo } from "react";
import { Search, Plus, BarChart3, AlertCircle, RefreshCw } from "lucide-react";

import { useEvalRuns } from "../hooks/useEvalRuns";
import EvalRunCard from "./EvalRunCard";
import EditEvalRunDialog from "./EditEvalRunDialog";
import DeleteEvalRunDialog from "./DeleteEvalRunDialog";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const STATUS_FILTERS = [
  { label: "All Runs", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Running", value: "running" },
  { label: "Completed", value: "completed" },
  { label: "Failed", value: "failed" },
];

export default function EvalRunList({ projectId, onCreateClick }) {
  const { data: evalRuns, isLoading, isError, error, refetch } = useEvalRuns(projectId);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingRun, setEditingRun] = useState(null);
  const [deletingRun, setDeletingRun] = useState(null);

  const filteredRuns = useMemo(() => {
    if (!evalRuns) return [];

    return evalRuns.filter((run) => {
      // Status filter
      if (statusFilter !== "all" && run.status !== statusFilter) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = run.name.toLowerCase().includes(q);
        const matchesDesc = run.description && run.description.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc) {
          return false;
        }
      }

      return true;
    });
  }, [evalRuns, searchQuery, statusFilter]);

  // Loading State
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-full max-w-sm" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="space-y-3 p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-16 w-full mt-3" />
              <div className="flex items-center justify-between pt-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-7 w-24" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Error State
  if (isError) {
    return (
      <Card className="border-destructive/30 bg-destructive/5 my-6">
        <CardHeader className="text-center py-8">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="h-6 w-6" />
          </div>
          <CardTitle className="text-base text-destructive">
            Failed to load evaluation runs
          </CardTitle>
          <CardDescription className="text-xs">
            {error?.response?.data?.detail || "An unexpected error occurred while fetching evaluations for this project."}
          </CardDescription>
          <div className="pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Try Again</span>
            </Button>
          </div>
        </CardHeader>
      </Card>
    );
  }

  // Empty State: No evaluation runs in project yet
  if (!evalRuns || evalRuns.length === 0) {
    return (
      <Card className="border-dashed border-2 bg-card/60 my-6">
        <CardHeader className="text-center py-16">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-purple-500/10 text-purple-600 dark:text-purple-400 shadow-sm">
            <BarChart3 className="h-8 w-8" />
          </div>
          <CardTitle className="text-xl font-bold">No Evaluation Runs Found</CardTitle>
          <CardDescription className="max-w-md mx-auto text-sm mt-1">
            Launch your first evaluation benchmark to test a prompt version across test cases, inspect outputs, and record qualitative scores.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center pb-12">
          <Button onClick={onCreateClick} size="lg" className="gap-2">
            <Plus className="h-4 w-4" />
            <span>Launch First Evaluation Run</span>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search runs by name or description..."
            className="pl-9"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-lg self-start sm:self-auto overflow-x-auto max-w-full">
          {STATUS_FILTERS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                "px-2.5 py-1 rounded-md text-xs font-medium transition-colors select-none whitespace-nowrap",
                statusFilter === tab.value
                  ? "bg-background text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filtered Empty State */}
      {filteredRuns.length === 0 ? (
        <Card className="border-dashed border bg-muted/20 py-12 text-center">
          <CardHeader>
            <CardTitle className="text-base font-medium">
              No matching evaluation runs
            </CardTitle>
            <CardDescription className="text-xs">
              No evaluation runs matched the current search or status filter.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
              }}
            >
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRuns.map((run) => (
            <EvalRunCard
              key={run.id}
              evalRun={run}
              onEdit={(r) => setEditingRun(r)}
              onDelete={(r) => setDeletingRun(r)}
            />
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <EditEvalRunDialog
        open={Boolean(editingRun)}
        onOpenChange={(open) => !open && setEditingRun(null)}
        evalRun={editingRun}
      />

      {/* Delete Dialog */}
      <DeleteEvalRunDialog
        open={Boolean(deletingRun)}
        onOpenChange={(open) => !open && setDeletingRun(null)}
        evalRun={deletingRun}
      />
    </div>
  );
}
