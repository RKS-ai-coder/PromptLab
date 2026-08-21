import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Sparkles } from "lucide-react";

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
import FormTextarea from "@/components/common/FormTextarea";
import FormInput from "@/components/common/FormInput";

import { promptVersionSchema } from "../schemas/promptVersionSchema";
import { useCreatePromptVersion } from "../hooks/useCreatePromptVersion";
import { useUpdatePromptVersion } from "../hooks/useUpdatePromptVersion";

export default function VersionFormDialog({
  open,
  onOpenChange,
  promptId,
  version = null,
  initialContent = "",
  nextVersionNumber,
  onSuccess,
}) {
  const isEditing = Boolean(version);
  const createMutation = useCreatePromptVersion();
  const updateMutation = useUpdatePromptVersion();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(promptVersionSchema),
    defaultValues: {
      content: "",
      change_notes: "",
    },
  });

  const contentValue = useWatch({ control: form.control, name: "content" }) || "";
  const charCount = contentValue.length;
  const wordCount = contentValue.trim() ? contentValue.trim().split(/\s+/).length : 0;

  // Populate or reset form fields
  useEffect(() => {
    if (open) {
      if (version) {
        form.reset({
          content: version.content || "",
          change_notes: version.change_notes || "",
        });
      } else {
        form.reset({
          content: initialContent || "",
          change_notes: "",
        });
      }
    }
  }, [open, version, initialContent, form]);

  async function onSubmit(values) {
    try {
      const payload = {
        content: values.content,
        change_notes: values.change_notes?.trim() || null,
      };

      let result;
      if (isEditing) {
        result = await updateMutation.mutateAsync({
          versionId: version.id,
          promptId,
          ...payload,
        });
        toast.success(`Prompt version v${version.version_number} updated`);
      } else {
        result = await createMutation.mutateAsync({
          promptId,
          ...payload,
        });
        toast.success(
          `Version ${result.version_number ? `v${result.version_number}` : ""} published successfully`
        );
      }

      onOpenChange(false);
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail ||
        (isEditing ? "Failed to update version" : "Failed to create new prompt version");
      form.setError("root", {
        message: errorMsg,
      });
      toast.error(errorMsg);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles className="h-4 w-4" />
            </div>
            <DialogTitle>
              {isEditing
                ? `Edit Version v${version.version_number}`
                : nextVersionNumber
                ? `Publish New Version (v${nextVersionNumber})`
                : "Create New Prompt Version"}
            </DialogTitle>
          </div>
          <DialogDescription>
            {isEditing
              ? "Modify the prompt content or change notes for this version."
              : "Author or iterate on your prompt template. A new immutable version number will be assigned automatically."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <div>
              <FormTextarea
                control={form.control}
                name="content"
                label="Prompt Template Content"
                placeholder="You are a helpful AI assistant... Enter system instructions, few-shot examples, or prompt template here."
                rows={10}
                className="font-mono text-xs sm:text-sm leading-relaxed"
                disabled={isPending}
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground px-1">
                <span>Use clear instructions and template variables as needed.</span>
                <span>
                  {charCount.toLocaleString()} chars • {wordCount.toLocaleString()} words
                </span>
              </div>
            </div>

            <FormInput
              control={form.control}
              name="change_notes"
              label="Change Notes (Optional)"
              placeholder="e.g., Added concise formatting instruction and output schema"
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
                    {isEditing ? "Saving..." : "Publishing..."}
                  </>
                ) : isEditing ? (
                  "Save Changes"
                ) : (
                  "Publish Version"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
