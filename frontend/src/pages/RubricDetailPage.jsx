import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Edit2,
  Trash2,
  Scale,
  FolderKanban,
  AlertCircle,
  Calendar,
} from "lucide-react";

import { useRubric } from "@/features/rubrics/hooks/useRubric";
import { useProject } from "@/features/projects/hooks/useProject";

import CriteriaList from "@/features/rubrics/components/CriteriaList";
import RubricFormDialog from "@/features/rubrics/components/RubricFormDialog";
import DeleteRubricDialog from "@/features/rubrics/components/DeleteRubricDialog";

import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function RubricDetailPage() {
  const { rubricId } = useParams();
  const navigate = useNavigate();

  const { data: rubric, isLoading, isError, error, refetch } = useRubric(rubricId);
  const { data: project } = useProject(rubric?.project_id);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <Skeleton className="h-4 w-36" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-24 w-full pt-6" />
        <Skeleton className="h-96 w-full mt-6" />
      </div>
    );
  }

  if (isError || !rubric) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto text-center py-12">
        <Card className="border-destructive/30 bg-destructive/5 p-8">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="h-6 w-6" />
          </div>
          <CardTitle className="text-lg text-destructive">
            Rubric Not Found
          </CardTitle>
          <CardDescription className="mt-1 text-sm">
            {error?.response?.data?.detail || "The evaluation rubric you are looking for does not exist or has been removed."}
          </CardDescription>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button asChild variant="outline" size="sm">
              <Link to="/rubrics">
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                <span>Back to Rubrics</span>
              </Link>
            </Button>
            <Button variant="default" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const createdDate = rubric.created_at
    ? new Date(rubric.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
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
          to={project ? `/rubrics?projectId=${project.id}` : "/rubrics"}
          className="hover:text-foreground transition-colors"
        >
          Rubrics
        </Link>
        <span>/</span>
        <span className="text-foreground font-semibold truncate max-w-[200px]">
          {rubric.name}
        </span>
      </div>

      {/* Page Header */}
      <PageHeader
        title={rubric.name}
        description={rubric.description || "Weighted scoring criteria dimensions for LLM Judge automated evaluation."}
        badge={
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="font-mono text-xs gap-1">
              <Scale className="h-3 w-3 text-indigo-500" />
              <span>Rubric #{rubric.id}</span>
            </Badge>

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
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditDialogOpen(true)}
              className="gap-1.5"
            >
              <Edit2 className="h-3.5 w-3.5" />
              <span>Edit Rubric</span>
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

      {/* Criteria Workbench */}
      <CriteriaList
        rubricId={rubric.id}
        criteria={rubric.criteria || []}
      />

      {/* Edit Rubric Dialog */}
      <RubricFormDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        projectId={rubric.project_id}
        rubric={rubric}
      />

      {/* Delete Rubric Dialog */}
      <DeleteRubricDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        rubric={rubric}
        onSuccess={() =>
          navigate(project ? `/rubrics?projectId=${project.id}` : "/rubrics")
        }
      />
    </div>
  );
}
