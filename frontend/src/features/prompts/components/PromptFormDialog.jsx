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

import { promptSchema } from "../schemas/promptSchema";
import { useCreatePrompt } from "../hooks/useCreatePrompt";
import { useUpdatePrompt } from "../hooks/useUpdatePrompt";

export default function PromptFormDialog({
  open,
  onOpenChange,
  projectId,
  prompt = null,
  onSuccess,
}) {
  const isEditing = Boolean(prompt);
  const createMutation = useCreatePrompt();
  const updateMutation = useUpdatePrompt();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(promptSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  // Populate or reset form on open/change
  useEffect(() => {
    if (open) {
      if (prompt) {
        form.reset({
          title: prompt.title || "",
          description: prompt.description || "",
        });
      } else {
        form.reset({
          title: "",
          description: "",
        });
      }
    }
  }, [open, prompt, form]);

  async function onSubmit(values) {
    try {
      const payload = {
        title: values.title.trim(),
        description: values.description?.trim() || null,
      };

      let result;
      if (isEditing) {
        result = await updateMutation.mutateAsync({
          promptId: prompt.id,
          ...payload,
        });
        toast.success(`Prompt "${payload.title}" updated successfully`);
      } else {
        result = await createMutation.mutateAsync({
          projectId,
          ...payload,
        });
        toast.success(`Prompt "${payload.title}" created successfully`);
      }

      onOpenChange(false);
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail ||
        (isEditing ? "Failed to update prompt" : "Failed to create prompt");

      if (err.response?.status === 409) {
        form.setError("title", {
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
            {isEditing ? "Edit Prompt Details" : "Create New Prompt"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the title and general description of this prompt suite."
              : "Define a new prompt template container to track iterations and version history."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <FormInput
              control={form.control}
              name="title"
              label="Prompt Title"
              placeholder="e.g., Code Reviewer System Prompt"
              disabled={isPending}
            />

            <FormTextarea
              control={form.control}
              name="description"
              label="Description (Optional)"
              placeholder="Brief description of the prompt's role and purpose..."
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
                  "Create Prompt"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
