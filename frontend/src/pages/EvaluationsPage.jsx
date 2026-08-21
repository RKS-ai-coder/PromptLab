import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Plus, FolderPlus, FolderKanban } from "lucide-react";

import { useProjects } from "@/features/projects/hooks/useProjects";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ProjectEvaluationSelector from "@/features/evaluations/components/ProjectEvaluationSelector";
import EvalRunList from "@/features/evaluations/components/EvalRunList";
import CreateEvalRunDialog from "@/features/evaluations/components/CreateEvalRunDialog";

export default function EvaluationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: projects, isLoading: projectsLoading } = useProjects();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [localProjectId, setLocalProjectId] = useState(null);

  // Active project ID: priority to local state, then URL query param, then first project
  const urlProjectId = searchParams.get("projectId");
  const selectedProjectId =
    localProjectId ||
    urlProjectId ||
    (projects && projects.length > 0 ? String(projects[0].id) : null);

  const handleSelectProject = (id) => {
    setLocalProjectId(String(id));
    setSearchParams({ projectId: String(id) });
  };

  // Loading State
  if (projectsLoading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-5 sm:grid-cols-3 pt-6">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      </div>
    );
  }

  // If no projects exist at all
  if (!projects || projects.length === 0) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <PageHeader
          title="Evaluations & Benchmark Runs"
          description="Execute benchmark runs, test prompt versions against dataset criteria, and review model performance."
        />

        <Card className="border-dashed border-2 bg-card/60 my-6">
          <CardHeader className="text-center py-16">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-purple-500/10 text-purple-600 dark:text-purple-400 shadow-sm">
              <FolderKanban className="h-8 w-8" />
            </div>
            <CardTitle className="text-xl font-bold">No Projects Available</CardTitle>
            <CardDescription className="max-w-md mx-auto text-sm mt-1">
              Evaluation runs belong to projects. Please create a project workspace first before launching evaluation benchmarks.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center pb-12">
            <Button asChild size="lg" className="gap-2">
              <Link to="/projects">
                <FolderPlus className="h-4 w-4" />
                <span>Go to Projects</span>
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <PageHeader
        title="Evaluations & Benchmark Runs"
        description="Launch LLM benchmark runs, compare prompt versions across datasets, and inspect scored results."
        actions={
          <div className="flex items-center gap-3">
            <ProjectEvaluationSelector
              selectedProjectId={selectedProjectId}
              onSelectProject={handleSelectProject}
            />

            <Button
              onClick={() => setCreateDialogOpen(true)}
              className="gap-2"
              disabled={!selectedProjectId}
            >
              <Plus className="h-4 w-4" />
              <span>New Eval Run</span>
            </Button>
          </div>
        }
      />

      {selectedProjectId ? (
        <EvalRunList
          projectId={selectedProjectId}
          onCreateClick={() => setCreateDialogOpen(true)}
        />
      ) : (
        <div className="py-12 text-center text-muted-foreground text-sm">
          Please select a project above to view its evaluations.
        </div>
      )}

      {selectedProjectId && (
        <CreateEvalRunDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          projectId={selectedProjectId}
        />
      )}
    </div>
  );
}
