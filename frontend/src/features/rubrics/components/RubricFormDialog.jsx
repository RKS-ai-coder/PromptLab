import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Scale } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import FormInput from "@/components/common/FormInput";
import FormTextarea from "@/components/common/FormTextarea";

import { rubricSchema } from "../schemas/rubricSchema";
import { useCreateRubric } from "../hooks/useCreateRubric";
import { useUpdateRubric } from "../hooks/useUpdateRubric";

export default function RubricFormDialog({
  open,
  onOpenChange,
  projectId,
  rubric = null,
  onSuccess,
}) {
  const isEditing = Boolean(rubric);
  const createMutation = useCreateRubric();
  const updateMutation = useUpdateRubric();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(rubricSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (rubric) {
        form.reset({
          name: rubric.name || "",
          description: rubric.description || "",
        });
      } else {
        form.reset({
          name: "",
          description: "",
        });
      }
    }
  }, [open, rubric, form]);

  async function onSubmit(values) {
    try {
      const payload = {
        name: values.name.trim(),
        description: values.description?.trim() || null,
      };

      let result;
      if (isEditing) {
        result = await updateMutation.mutateAsync({
          rubricId: rubric.id,
          ...payload,
        });
        toast.success(`Rubric "${payload.name}" updated successfully`);
      } else {
        result = await createMutation.mutateAsync({
          projectId,
          ...payload,
        });
        toast.success(`Rubric "${payload.name}" created successfully`);
      }

      onOpenChange(false);
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail ||
        (isEditing ? "Failed to update rubric" : "Failed to create rubric");
      form.setError("root", {
        message: errorMsg,
      });
      toast.error(errorMsg);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Scale className="h-4 w-4" />
            </div>
            <DialogTitle>
              {isEditing ? "Edit Evaluation Rubric" : "Create New Rubric"}
            </DialogTitle>
          </div>
          <DialogDescription>
            {isEditing
              ? "Update the name and description of this evaluation rubric."
              : "Define an evaluation rubric to organize weighted grading criteria for your LLM runs."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <FormInput
              control={form.control}
              name="name"
              label="Rubric Name"
              placeholder="e.g., Customer Support Quality Rubric"
              disabled={isPending}
            />

            <FormTextarea
              control={form.control}
              name="description"
              label="Description (Optional)"
              placeholder="Describe the evaluation standard and criteria requirements..."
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
                    {isEditing ? "Saving..." : "Creating..."}
                  </>
                ) : isEditing ? (
                  "Save Changes"
                ) : (
                  "Create Rubric"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
