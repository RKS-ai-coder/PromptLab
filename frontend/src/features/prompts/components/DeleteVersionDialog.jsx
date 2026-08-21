import { toast } from "sonner";
import { Loader2, AlertTriangle } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useDeletePromptVersion } from "../hooks/useDeletePromptVersion";

export default function DeleteVersionDialog({
  open,
  onOpenChange,
  promptId,
  version,
  onSuccess,
}) {
  const deleteMutation = useDeletePromptVersion();

  if (!version) return null;

  async function handleDelete() {
    try {
      await deleteMutation.mutateAsync({
        versionId: version.id,
        promptId,
      });
      toast.success(`Prompt version v${version.version_number} deleted successfully`);
      onOpenChange(false);
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail || "Failed to delete prompt version. Please try again.";
      toast.error(errorMsg);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>Delete Version v{version.version_number}</DialogTitle>
              <DialogDescription className="mt-1">
                Are you sure you want to delete <strong className="text-foreground">Version {version.version_number}</strong>?
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive">
          This prompt version will be permanently removed. Any evaluation runs linked to this version will no longer reference its content.
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              `Delete v${version.version_number}`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
