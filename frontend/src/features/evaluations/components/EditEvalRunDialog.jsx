import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Edit3 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormMessage, FormControl } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import FormInput from "@/components/common/FormInput";
import FormTextarea from "@/components/common/FormTextarea";

import { evalRunUpdateSchema } from "../schemas/evalRunSchema";
import { useUpdateEvalRun } from "../hooks/useUpdateEvalRun";

export default function EditEvalRunDialog({
  open,
  onOpenChange,
  evalRun,
  onSuccess,
}) {
  const updateMutation = useUpdateEvalRun();
  const isPending = updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(evalRunUpdateSchema),
    defaultValues: {
      name: "",
      description: "",
      status: "draft",
    },
  });

  useEffect(() => {
    if (open && evalRun) {
      form.reset({
        name: evalRun.name || "",
        description: evalRun.description || "",
        status: evalRun.status || "draft",
      });
    }
  }, [open, evalRun, form]);

  async function onSubmit(values) {
    if (!evalRun) return;

    try {
      const payload = {
        name: values.name.trim(),
        description: values.description?.trim() || null,
        status: values.status,
      };

      const result = await updateMutation.mutateAsync({
        evalRunId: evalRun.id,
        ...payload,
      });

      toast.success(`Evaluation Run "${payload.name}" updated successfully`);
      onOpenChange(false);
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail || "Failed to update evaluation run. Please try again.";
      form.setError("root", {
        message: errorMsg,
      });
      toast.error(errorMsg);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <Edit3 className="h-4 w-4" />
            </div>
            <DialogTitle>Edit Evaluation Run</DialogTitle>
          </div>
          <DialogDescription>
            Update the title, notes, or execution status of this benchmark run.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <FormInput
              control={form.control}
              name="name"
              label="Evaluation Name"
              disabled={isPending}
            />

            {/* Status Select */}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Run Status</FormLabel>
                  <FormControl>
                    <select
                      className="flex h-9.5 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground shadow-xs transition-colors focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none disabled:opacity-50"
                      disabled={isPending}
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                    >
                      <option value="draft">Draft (Pending Evaluation)</option>
                      <option value="running">Running (In Progress)</option>
                      <option value="completed">Completed (Evaluation Finalized)</option>
                      <option value="failed">Failed (Execution Error / Aborted)</option>
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormTextarea
              control={form.control}
              name="description"
              label="Description (Optional)"
              rows={3}
              disabled={isPending}
            />

            {form.formState.errors.root && (
              <p className="text-sm text-destructive font-medium">
                {form.formState.errors.root.message}
              </p>
            )}

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
