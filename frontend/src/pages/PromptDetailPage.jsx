import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Edit2,
  Trash2,
  FolderKanban,
  AlertCircle,
} from "lucide-react";

import { usePrompt } from "@/features/prompts/hooks/usePrompt";
import { usePromptVersions } from "@/features/prompts/hooks/usePromptVersions";
import { useProject } from "@/features/projects/hooks/useProject";

import VersionHistoryList from "@/features/prompts/components/VersionHistoryList";
import VersionViewer from "@/features/prompts/components/VersionViewer";
import PromptFormDialog from "@/features/prompts/components/PromptFormDialog";
import DeletePromptDialog from "@/features/prompts/components/DeletePromptDialog";
import VersionFormDialog from "@/features/prompts/components/VersionFormDialog";
import DeleteVersionDialog from "@/features/prompts/components/DeleteVersionDialog";

import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function PromptDetailPage() {
  const { promptId } = useParams();
  const navigate = useNavigate();

  const { data: prompt, isLoading: promptLoading, isError: promptError, error: pError, refetch: refetchPrompt } = usePrompt(promptId);
  const { data: versions, isLoading: versionsLoading } = usePromptVersions(promptId);
  const { data: project } = useProject(prompt?.project_id);

  const [selectedVersionId, setSelectedVersionId] = useState(null);

  // Dialog States
  const [editPromptOpen, setEditPromptOpen] = useState(false);
  const [deletePromptOpen, setDeletePromptOpen] = useState(false);
  const [versionFormOpen, setVersionFormOpen] = useState(false);
  const [editingVersion, setEditingVersion] = useState(null);
  const [cloneContent, setCloneContent] = useState("");
  const [deleteVersionOpen, setDeleteVersionOpen] = useState(false);
  const [deletingVersion, setDeletingVersion] = useState(null);

  // Derive the active version safely without setState in effect
  const selectedVersion =
    versions?.find((v) => String(v.id) === String(selectedVersionId)) ||
    (versions && versions.length > 0 ? versions[0] : null);

  const activeVersionId = selectedVersion?.id ?? null;

  if (promptLoading || versionsLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-4 w-36" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-6 lg:grid-cols-[320px_1fr] pt-6 min-h-[500px]">
          <Skeleton className="h-[500px] w-full" />
          <Skeleton className="h-[500px] w-full" />
        </div>
      </div>
    );
  }

  if (promptError || !prompt) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto text-center py-12">
        <Card className="border-destructive/30 bg-destructive/5 p-8">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="h-6 w-6" />
          </div>
          <CardTitle className="text-lg text-destructive">
            Prompt Not Found
          </CardTitle>
          <CardDescription className="mt-1 text-sm">
            {pError?.response?.data?.detail || "The prompt you are looking for does not exist or has been removed."}
          </CardDescription>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button asChild variant="outline" size="sm">
              <Link to="/prompts">
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                <span>Back to Prompts</span>
              </Link>
            </Button>
            <Button variant="default" size="sm" onClick={() => refetchPrompt()}>
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const nextVersionNumber = versions && versions.length > 0 ? versions[0].version_number + 1 : 1;

  // Handlers for version actions
  const handleOpenCreateVersion = () => {
    setEditingVersion(null);
    setCloneContent("");
    setVersionFormOpen(true);
  };

  const handleIterateVersion = (ver) => {
    setEditingVersion(null);
    setCloneContent(ver.content || "");
    setVersionFormOpen(true);
  };

  const handleEditVersion = (ver) => {
    setEditingVersion(ver);
    setCloneContent(ver.content || "");
    setVersionFormOpen(true);
  };

  const handleDeleteVersionClick = (ver) => {
    setDeletingVersion(ver);
    setDeleteVersionOpen(true);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Breadcrumb Hierarchy Context */}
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
          to={project ? `/prompts?projectId=${project.id}` : "/prompts"}
          className="hover:text-foreground transition-colors"
        >
          Prompts
        </Link>
        <span>/</span>
        <span className="text-foreground font-semibold truncate max-w-[200px]">
          {prompt.title}
        </span>
      </div>

      {/* Page Header */}
      <PageHeader
        title={prompt.title}
        description={prompt.description || "Prompt engineering workbench and version iterations."}
        badge={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              Prompt #{prompt.id}
            </Badge>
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
              onClick={() => setEditPromptOpen(true)}
              className="gap-1.5"
            >
              <Edit2 className="h-3.5 w-3.5" />
              <span>Edit Details</span>
            </Button>

            <Button
              variant="destructive"
              size="sm"
              onClick={() => setDeletePromptOpen(true)}
              className="gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </Button>
          </div>
        }
      />

      {/* Two-Column Workbench Layout */}
      <div className="grid gap-6 lg:grid-cols-[340px_1fr] min-h-[600px] items-stretch">
        {/* Left Column: Version History */}
        <div className="h-full min-h-[400px]">
          <VersionHistoryList
            versions={versions || []}
            selectedVersionId={activeVersionId}
            onSelectVersion={(v) => setSelectedVersionId(v.id)}
            onCreateVersionClick={handleOpenCreateVersion}
          />
        </div>

        {/* Right Column: Version Content Viewer */}
        <div className="h-full min-h-[400px]">
          <VersionViewer
            version={selectedVersion}
            onIterate={handleIterateVersion}
            onEdit={handleEditVersion}
            onDelete={handleDeleteVersionClick}
          />
        </div>
      </div>

      {/* Edit Prompt Details Dialog */}
      <PromptFormDialog
        open={editPromptOpen}
        onOpenChange={setEditPromptOpen}
        projectId={prompt.project_id}
        prompt={prompt}
      />

      {/* Delete Prompt Dialog */}
      <DeletePromptDialog
        open={deletePromptOpen}
        onOpenChange={setDeletePromptOpen}
        prompt={prompt}
        onSuccess={() =>
          navigate(project ? `/prompts?projectId=${project.id}` : "/prompts")
        }
      />

      {/* Create / Edit Prompt Version Dialog */}
      <VersionFormDialog
        open={versionFormOpen}
        onOpenChange={setVersionFormOpen}
        promptId={prompt.id}
        version={editingVersion}
        initialContent={cloneContent}
        nextVersionNumber={nextVersionNumber}
        onSuccess={(newVer) => {
          if (newVer?.id) {
            setSelectedVersionId(newVer.id);
          }
        }}
      />

      {/* Delete Version Dialog */}
      <DeleteVersionDialog
        open={deleteVersionOpen}
        onOpenChange={setDeleteVersionOpen}
        promptId={prompt.id}
        version={deletingVersion}
        onSuccess={() => {
          setDeleteVersionOpen(false);
          setDeletingVersion(null);
        }}
      />
    </div>
  );
}
