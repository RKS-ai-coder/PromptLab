import { useState } from "react";
import { Plus } from "lucide-react";

import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import ProjectList from "@/features/projects/components/ProjectList";
import ProjectFormDialog from "@/features/projects/components/ProjectFormDialog";

export default function ProjectsPage() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <PageHeader
        title="Projects"
        description="Organize your prompt templates, test datasets, and evaluation runs into isolated workspaces."
        actions={
          <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            <span>New Project</span>
          </Button>
        }
      />

      <ProjectList onCreateClick={() => setCreateDialogOpen(true)} />

      <ProjectFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </div>
  );
}
