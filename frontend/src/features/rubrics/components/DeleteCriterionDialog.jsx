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
import { useDeleteCriterion } from "../hooks/useDeleteCriterion";

export default function DeleteCriterionDialog({
  open,
  onOpenChange,
  rubricId,
  criterion,
  onSuccess,
}) {
  const deleteMutation = useDeleteCriterion();

  if (!criterion) return null;

  async function handleDelete() {
    try {
      await deleteMutation.mutateAsync({
        rubricId,
        criterionId: criterion.id,
      });
      toast.success(`Criterion "${criterion.name}" deleted successfully`);
      onOpenChange(false);
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail || "Failed to delete criterion. Please try again.";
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
              <DialogTitle>Delete Criterion</DialogTitle>
              <DialogDescription className="mt-1">
                Are you sure you want to delete <strong className="text-foreground">"{criterion.name}"</strong>?
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive">
          This criterion with weight <strong>{criterion.weight}%</strong> will be removed from the rubric.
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
              "Delete Criterion"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
