import { useState, useMemo } from "react";
import { Search, Plus, FileCode2, AlertCircle, RefreshCw } from "lucide-react";

import { usePrompts } from "../hooks/usePrompts";
import PromptCard from "./PromptCard";
import PromptFormDialog from "./PromptFormDialog";
import DeletePromptDialog from "./DeletePromptDialog";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function PromptList({ projectId, onCreateClick }) {
  const { data: prompts, isLoading, isError, error, refetch } = usePrompts(projectId);

  const [searchQuery, setSearchQuery] = useState("");
  const [editingPrompt, setEditingPrompt] = useState(null);
  const [deletingPrompt, setDeletingPrompt] = useState(null);

  const filteredPrompts = useMemo(() => {
    if (!prompts) return [];
    if (!searchQuery.trim()) return prompts;

    const q = searchQuery.toLowerCase().trim();
    return prompts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
    );
  }, [prompts, searchQuery]);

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
            Failed to load prompts
          </CardTitle>
          <CardDescription className="text-xs">
            {error?.response?.data?.detail || "An unexpected error occurred while fetching prompts for this project."}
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

  // Empty State: No prompts created in this project yet
  if (!prompts || prompts.length === 0) {
    return (
      <Card className="border-dashed border-2 bg-card/60 my-6">
        <CardHeader className="text-center py-16">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-500/10 text-amber-600 dark:text-amber-400 shadow-sm">
            <FileCode2 className="h-8 w-8" />
          </div>
          <CardTitle className="text-xl font-bold">No Prompts in This Project</CardTitle>
          <CardDescription className="max-w-md mx-auto text-sm mt-1">
            Create your first prompt template to start authoring system messages, prompt variations, and version history.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center pb-12">
          <Button onClick={onCreateClick} size="lg" className="gap-2">
            <Plus className="h-4 w-4" />
            <span>Create Your First Prompt</span>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search prompts by title or description..."
            className="pl-9"
          />
        </div>

        <div className="text-xs text-muted-foreground font-medium self-end sm:self-center">
          Showing {filteredPrompts.length} of {prompts.length} prompt{prompts.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Filtered Empty State */}
      {filteredPrompts.length === 0 ? (
        <Card className="border-dashed border bg-muted/20 py-12 text-center">
          <CardHeader>
            <CardTitle className="text-base font-medium">
              No matching prompts
            </CardTitle>
            <CardDescription className="text-xs">
              No prompts in this project matched "{searchQuery}".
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
          {filteredPrompts.map((prompt) => (
            <PromptCard
              key={prompt.id}
              prompt={prompt}
              onEdit={(p) => setEditingPrompt(p)}
              onDelete={(p) => setDeletingPrompt(p)}
            />
          ))}
        </div>
      )}

      {/* Edit Prompt Dialog */}
      <PromptFormDialog
        open={Boolean(editingPrompt)}
        onOpenChange={(open) => !open && setEditingPrompt(null)}
        projectId={projectId}
        prompt={editingPrompt}
      />

      {/* Delete Prompt Dialog */}
      <DeletePromptDialog
        open={Boolean(deletingPrompt)}
        onOpenChange={(open) => !open && setDeletingPrompt(null)}
        prompt={deletingPrompt}
      />
    </div>
  );
}
