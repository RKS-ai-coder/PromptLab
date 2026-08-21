import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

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

import { projectSchema } from "../schemas/projectSchema";
import { useCreateProject } from "../hooks/useCreateProject";
import { useUpdateProject } from "../hooks/useUpdateProject";

export default function ProjectFormDialog({
  open,
  onOpenChange,
  project = null,
}) {
  const isEditing = Boolean(project);
  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  // Populate or reset form fields when dialog opens or project changes
  useEffect(() => {
    if (open) {
      if (project) {
        form.reset({
          name: project.name || "",
          description: project.description || "",
        });
      } else {
        form.reset({
          name: "",
          description: "",
        });
      }
    }
  }, [open, project, form]);

  async function onSubmit(values) {
    try {
      const payload = {
        name: values.name.trim(),
        description: values.description?.trim() || null,
      };

      if (isEditing) {
        await updateMutation.mutateAsync({
          projectId: project.id,
          ...payload,
        });
        toast.success(`Project "${payload.name}" updated successfully`);
      } else {
        await createMutation.mutateAsync(payload);
        toast.success(`Project "${payload.name}" created successfully`);
      }

      onOpenChange(false);
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail ||
        (isEditing ? "Failed to update project" : "Failed to create project");
      
      if (err.response?.status === 409) {
        form.setError("name", {
          message: errorMsg,
        });
      } else {
        form.setError("root", {
          message: errorMsg,
        });
      }
      toast.error(errorMsg);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Project" : "Create New Project"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update your project title and workspace description."
              : "Set up a new workspace for prompt engineering and evaluation suites."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <FormInput
              control={form.control}
              name="name"
              label="Project Name"
              placeholder="e.g., Customer Support Assistant"
              disabled={isPending}
            />

            <FormTextarea
              control={form.control}
              name="description"
              label="Description (Optional)"
              placeholder="Brief summary of what this project evaluates..."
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
                  "Create Project"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
