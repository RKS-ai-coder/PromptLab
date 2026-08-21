import { FolderKanban, Check, ChevronsUpDown } from "lucide-react";
import { useProjects } from "@/features/projects/hooks/useProjects";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectEvaluationSelector({
  selectedProjectId,
  onSelectProject,
}) {
  const { data: projects, isLoading } = useProjects();

  if (isLoading) {
    return <Skeleton className="h-9.5 w-64 rounded-lg" />;
  }

  if (!projects || projects.length === 0) {
    return null;
  }

  const selectedProject = projects.find(
    (p) => String(p.id) === String(selectedProjectId)
  );

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground hidden sm:inline">
        Active Project:
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="sm"
              className="h-9.5 min-w-[200px] max-w-[280px] justify-between gap-2 border-border/80 bg-background/80 px-3 font-normal"
            >
              <div className="flex items-center gap-2 truncate">
                <FolderKanban className="h-4 w-4 text-purple-500 shrink-0" />
                <span className="truncate font-medium text-sm text-foreground">
                  {selectedProject ? selectedProject.name : "Select a project"}
                </span>
              </div>
              <ChevronsUpDown className="h-3.5 w-3.5 opacity-50 shrink-0" />
            </Button>
          }
        />
        <DropdownMenuContent align="start" className="w-64 max-h-72 overflow-y-auto">
          <DropdownMenuLabel>Switch Project Context</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {projects.map((project) => {
            const isSelected = String(project.id) === String(selectedProjectId);
            return (
              <DropdownMenuItem
                key={project.id}
                onClick={() => onSelectProject(project.id)}
                className="justify-between"
              >
                <div className="flex items-center gap-2 truncate">
                  <FolderKanban className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="truncate">{project.name}</span>
                </div>
                {isSelected && <Check className="h-4 w-4 text-primary shrink-0" />}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
