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
import { useDeleteEvalRun } from "../hooks/useDeleteEvalRun";

export default function DeleteEvalRunDialog({
  open,
  onOpenChange,
  evalRun,
  onSuccess,
}) {
  const deleteMutation = useDeleteEvalRun();

  if (!evalRun) return null;

  async function handleDelete() {
    try {
      await deleteMutation.mutateAsync(evalRun.id);
      toast.success(`Evaluation Run "${evalRun.name}" deleted successfully`);
      onOpenChange(false);
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail || "Failed to delete evaluation run. Please try again.";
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
              <DialogTitle>Delete Evaluation Run</DialogTitle>
              <DialogDescription className="mt-1">
                Are you sure you want to delete <strong className="text-foreground">"{evalRun.name}"</strong>?
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive">
          This will permanently delete this evaluation run and all recorded model responses, scores, and evaluation notes.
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
              "Delete Evaluation Run"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
