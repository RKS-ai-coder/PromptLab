import { useState, useMemo } from "react";
import { Search, Plus, Scale, AlertCircle, RefreshCw } from "lucide-react";

import { useRubrics } from "../hooks/useRubrics";
import RubricCard from "./RubricCard";
import RubricFormDialog from "./RubricFormDialog";
import DeleteRubricDialog from "./DeleteRubricDialog";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function RubricList({ projectId, onCreateClick }) {
  const { data: rubrics, isLoading, isError, error, refetch } = useRubrics(projectId);

  const [searchQuery, setSearchQuery] = useState("");
  const [editingRubric, setEditingRubric] = useState(null);
  const [deletingRubric, setDeletingRubric] = useState(null);

  const filteredRubrics = useMemo(() => {
    if (!rubrics) return [];
    if (!searchQuery.trim()) return rubrics;

    const q = searchQuery.toLowerCase().trim();
    return rubrics.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.description && r.description.toLowerCase().includes(q))
    );
  }, [rubrics, searchQuery]);

  // Loading State
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-full max-w-sm" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="space-y-3 p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-12 w-full mt-3" />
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
            Failed to load rubrics
          </CardTitle>
          <CardDescription className="text-xs">
            {error?.response?.data?.detail || "An unexpected error occurred while fetching rubrics for this project."}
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

  // Empty State: No rubrics in project yet
  if (!rubrics || rubrics.length === 0) {
    return (
      <Card className="border-dashed border-2 bg-card/60 my-6">
        <CardHeader className="text-center py-16">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shadow-sm">
            <Scale className="h-8 w-8" />
          </div>
          <CardTitle className="text-xl font-bold">No Rubrics in This Project</CardTitle>
          <CardDescription className="max-w-md mx-auto text-sm mt-1">
            Create an evaluation rubric to define weighted scoring dimensions (e.g. Accuracy, Helpfulness, Tone) for automated LLM evaluations.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center pb-12">
          <Button onClick={onCreateClick} size="lg" className="gap-2">
            <Plus className="h-4 w-4" />
            <span>Create Your First Rubric</span>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search & Counter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search rubrics by name or description..."
            className="pl-9"
          />
        </div>

        <div className="text-xs text-muted-foreground font-medium self-end sm:self-center">
          Showing {filteredRubrics.length} of {rubrics.length} rubric{rubrics.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Filtered Empty State */}
      {filteredRubrics.length === 0 ? (
        <Card className="border-dashed border bg-muted/20 py-12 text-center">
          <CardHeader>
            <CardTitle className="text-base font-medium">
              No matching rubrics
            </CardTitle>
            <CardDescription className="text-xs">
              No rubrics in this project matched "{searchQuery}".
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSearchQuery("")}
            >
              Clear Search
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRubrics.map((rubric) => (
            <RubricCard
              key={rubric.id}
              rubric={rubric}
              onEdit={(r) => setEditingRubric(r)}
              onDelete={(r) => setDeletingRubric(r)}
            />
          ))}
        </div>
      )}

      {/* Edit Rubric Dialog */}
      <RubricFormDialog
        open={Boolean(editingRubric)}
        onOpenChange={(open) => !open && setEditingRubric(null)}
        projectId={projectId}
        rubric={editingRubric}
      />

      {/* Delete Rubric Dialog */}
      <DeleteRubricDialog
        open={Boolean(deletingRubric)}
        onOpenChange={(open) => !open && setDeletingRubric(null)}
        rubric={deletingRubric}
      />
    </div>
  );
}
