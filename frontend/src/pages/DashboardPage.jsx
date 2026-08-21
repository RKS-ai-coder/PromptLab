import { Link } from "react-router-dom";
import {
  FolderKanban,
  FileCode2,
  CheckSquare2,
  Scale,
  BarChart3,
  ArrowRight,
  Plus,
} from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { useProjects } from "@/features/projects/hooks/useProjects";
import { usePrompts } from "@/features/prompts/hooks/usePrompts";
import { useTestCases } from "@/features/testCases/hooks/useTestCases";
import { useRubrics } from "@/features/rubrics/hooks/useRubrics";
import { useEvalRuns } from "@/features/evaluations/hooks/useEvalRuns";

import PageHeader from "@/components/common/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const { data: user, isLoading: userLoading } = useCurrentUser();
  const { data: projects, isLoading: projectsLoading } = useProjects();

  const firstProjectId = projects && projects.length > 0 ? projects[0].id : null;
  const { data: prompts } = usePrompts(firstProjectId);
  const { data: testCases } = useTestCases(firstProjectId);
  const { data: rubrics } = useRubrics(firstProjectId);
  const { data: evalRuns } = useEvalRuns(firstProjectId);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Page Header */}
      <PageHeader
        title={userLoading ? "Dashboard" : `Welcome back, ${user?.username || "Developer"}!`}
        description="PromptLab prompt management and LLM evaluation platform."
        actions={
          <div className="flex items-center gap-2">
            <Button asChild size="sm" className="gap-1.5">
              <Link to="/projects">
                <Plus className="h-4 w-4" />
                <span>New Project</span>
              </Link>
            </Button>
          </div>
        }
      />

      {/* Metrics Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Link to="/projects" className="block group">
          <Card className="h-full hover:border-primary/40 hover:shadow-sm transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Projects</CardTitle>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform">
                <FolderKanban className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono">
                {projectsLoading ? <Skeleton className="h-7 w-12" /> : projects?.length ?? 0}
              </div>
              <CardDescription className="text-xs mt-1">
                Active workspaces
              </CardDescription>
            </CardContent>
          </Card>
        </Link>

        <Link to="/prompts" className="block group">
          <Card className="h-full hover:border-primary/40 hover:shadow-sm transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Prompts</CardTitle>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 group-hover:scale-105 transition-transform">
                <FileCode2 className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono">
                {projectsLoading ? <Skeleton className="h-7 w-12" /> : prompts ? prompts.length : "--"}
              </div>
              <CardDescription className="text-xs mt-1">
                Versioned templates
              </CardDescription>
            </CardContent>
          </Card>
        </Link>

        <Link to="/test-cases" className="block group">
          <Card className="h-full hover:border-primary/40 hover:shadow-sm transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Test Cases</CardTitle>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                <CheckSquare2 className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono">
                {projectsLoading ? <Skeleton className="h-7 w-12" /> : testCases ? testCases.length : "--"}
              </div>
              <CardDescription className="text-xs mt-1">
                Benchmark datasets
              </CardDescription>
            </CardContent>
          </Card>
        </Link>

        <Link to="/rubrics" className="block group">
          <Card className="h-full hover:border-primary/40 hover:shadow-sm transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Rubrics</CardTitle>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 group-hover:scale-105 transition-transform">
                <Scale className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono">
                {projectsLoading ? <Skeleton className="h-7 w-12" /> : rubrics ? rubrics.length : "--"}
              </div>
              <CardDescription className="text-xs mt-1">
                Scoring dimensions
              </CardDescription>
            </CardContent>
          </Card>
        </Link>

        <Link to="/evaluations" className="block group">
          <Card className="h-full hover:border-primary/40 hover:shadow-sm transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Eval Runs</CardTitle>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 group-hover:scale-105 transition-transform">
                <BarChart3 className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono">
                {projectsLoading ? <Skeleton className="h-7 w-12" /> : evalRuns ? evalRuns.length : "--"}
              </div>
              <CardDescription className="text-xs mt-1">
                Automated runs
              </CardDescription>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Quick Navigation Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
            Platform Modules & Workflow
          </h2>
          <span className="text-xs text-muted-foreground">Select a workflow to begin</span>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card className="flex flex-col justify-between group hover:shadow-md hover:border-primary/40 transition-all">
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 mb-2">
                <FolderKanban className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">1. Workspaces</CardTitle>
              <CardDescription>
                Create isolated project workspaces for your LLM applications.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link to="/projects" className="flex items-center justify-between w-full">
                  <span>View Projects</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="flex flex-col justify-between group hover:shadow-md hover:border-primary/40 transition-all">
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-2">
                <FileCode2 className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">2. Prompt Versions</CardTitle>
              <CardDescription>
                Iterate on prompt templates with full version history and diff tracking.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link to="/prompts" className="flex items-center justify-between w-full">
                  <span>Explore Prompts</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="flex flex-col justify-between group hover:shadow-md hover:border-primary/40 transition-all">
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mb-2">
                <Scale className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">3. Eval Rubrics</CardTitle>
              <CardDescription>
                Configure weighted evaluation criteria dimensions (Accuracy, Tone, etc.).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link to="/rubrics" className="flex items-center justify-between w-full">
                  <span>Manage Rubrics</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="flex flex-col justify-between group hover:shadow-md hover:border-primary/40 transition-all">
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 mb-2">
                <BarChart3 className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">4. Benchmark & Evaluate</CardTitle>
              <CardDescription>
                Execute automated LLM runs and grade outputs against rubric criteria.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link to="/evaluations" className="flex items-center justify-between w-full">
                  <span>View Evaluations</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Projects Strip */}
      {projects && projects.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
              Your Workspaces
            </h2>
            <Link
              to="/projects"
              className="text-xs text-primary hover:underline font-medium"
            >
              View all ({projects.length})
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 3).map((project) => (
              <Card key={project.id} className="hover:border-primary/40 transition-all p-4 bg-card/80 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-foreground line-clamp-1">{project.name}</span>
                    <Badge variant="outline" className="font-mono text-[10px]">#{project.id}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {project.description || "No description provided"}
                  </p>
                </div>
                <div className="pt-3 flex items-center justify-between border-t border-border/60 mt-3 text-xs">
                  <Link
                    to={`/projects/${project.id}`}
                    className="text-primary hover:underline font-medium flex items-center gap-1"
                  >
                    <span>Open Project</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                  <span className="text-[11px] text-muted-foreground">
                    {new Date(project.created_at).toLocaleDateString()}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}