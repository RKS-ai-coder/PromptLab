import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Edit2,
  Trash2,
  FileCode2,
  CheckSquare2,
  BarChart3,
  FolderKanban,
  ArrowRight,
  AlertCircle,
  Scale,
} from "lucide-react";

import { useProject } from "@/features/projects/hooks/useProject";
import ProjectFormDialog from "@/features/projects/components/ProjectFormDialog";
import DeleteProjectDialog from "@/features/projects/components/DeleteProjectDialog";

import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const { data: project, isLoading, isError, error, refetch } = useProject(projectId);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-28" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 pt-6">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto text-center py-12">
        <Card className="border-destructive/30 bg-destructive/5 p-8">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="h-6 w-6" />
          </div>
          <CardTitle className="text-lg text-destructive">
            Project Not Found
          </CardTitle>
          <CardDescription className="mt-1 text-sm">
            {error?.response?.data?.detail || "The project you are looking for does not exist or you do not have permission to view it."}
          </CardDescription>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button asChild variant="outline" size="sm">
              <Link to="/projects">
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                <span>Back to Projects</span>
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

  const createdDate = project.created_at
    ? new Date(project.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "--";

  const updatedDate = project.updated_at
    ? new Date(project.updated_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "--";

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Back Link */}
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground hover:text-foreground">
          <Link to="/projects">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            <span>Back to Projects</span>
          </Link>
        </Button>
      </div>

      {/* Page Header with Actions */}
      <PageHeader
        title={project.name}
        description={project.description || "No description provided for this project."}
        badge={
          <Badge variant="outline" className="font-mono text-xs">
            Project #{project.id}
          </Badge>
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
              <span>Edit</span>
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

      {/* Resource Sections Grid */}
      <div className="space-y-4">
        <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
          Project Modules & Workspace
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Prompts Card */}
          <Card className="group hover:border-amber-500/40 hover:shadow-md transition-all flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-2">
                <FileCode2 className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">Prompts & Versions</CardTitle>
              <CardDescription className="text-xs">
                Author, version, and manage system and user prompts.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button asChild variant="outline" size="sm" className="w-full justify-between mt-2">
                <Link to={`/prompts?projectId=${project.id}`}>
                  <span>View Prompts</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Test Cases Card */}
          <Card className="group hover:border-emerald-500/40 hover:shadow-md transition-all flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">
                <CheckSquare2 className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">Test Cases</CardTitle>
              <CardDescription className="text-xs">
                Configure test inputs and expected notes for benchmarking.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button asChild variant="outline" size="sm" className="w-full justify-between mt-2">
                <Link to={`/test-cases?projectId=${project.id}`}>
                  <span>View Test Cases</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Rubrics Card */}
          <Card className="group hover:border-indigo-500/40 hover:shadow-md transition-all flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mb-2">
                <Scale className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">Evaluation Rubrics</CardTitle>
              <CardDescription className="text-xs">
                Define weighted scoring criteria (Accuracy, Tone, etc.).
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button asChild variant="outline" size="sm" className="w-full justify-between mt-2">
                <Link to={`/rubrics?projectId=${project.id}`}>
                  <span>View Rubrics</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Evaluations Card */}
          <Card className="group hover:border-purple-500/40 hover:shadow-md transition-all flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 mb-2">
                <BarChart3 className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">Evaluation Runs</CardTitle>
              <CardDescription className="text-xs">
                Execute automated LLM runs and grade outputs.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button asChild variant="outline" size="sm" className="w-full justify-between mt-2">
                <Link to={`/evaluations?projectId=${project.id}`}>
                  <span>View Runs</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Project Metadata Card */}
      <Card className="bg-card/70 border-border/80">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm font-semibold">Workspace Metadata</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3 text-xs">
            <div className="flex items-center gap-2.5 p-3 rounded-lg bg-muted/30 border border-border">
              <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <span className="text-muted-foreground block text-[10px]">Created At</span>
                <span className="font-medium text-foreground">{createdDate}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-3 rounded-lg bg-muted/30 border border-border">
              <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <span className="text-muted-foreground block text-[10px]">Last Updated</span>
                <span className="font-medium text-foreground">{updatedDate}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-3 rounded-lg bg-muted/30 border border-border">
              <span className="font-mono font-bold text-muted-foreground text-xs shrink-0">#</span>
              <div>
                <span className="text-muted-foreground block text-[10px]">Owner ID</span>
                <span className="font-mono font-medium text-foreground">User #{project.owner_id}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <ProjectFormDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        project={project}
      />

      {/* Delete Dialog */}
      <DeleteProjectDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        project={project}
        onSuccess={() => navigate("/projects")}
      />
    </div>
  );
}
