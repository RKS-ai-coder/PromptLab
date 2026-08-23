import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, BarChart3, Scale } from "lucide-react";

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

import { evalRunCreateSchema } from "../schemas/evalRunSchema";
import { useCreateEvalRun } from "../hooks/useCreateEvalRun";
import { usePrompts } from "@/features/prompts/hooks/usePrompts";
import { usePromptVersions } from "@/features/prompts/hooks/usePromptVersions";
import { useRubrics } from "@/features/rubrics/hooks/useRubrics";

export default function CreateEvalRunDialog({
  open,
  onOpenChange,
  projectId,
  onSuccess,
}) {
  const createMutation = useCreateEvalRun();
  const { data: prompts, isLoading: promptsLoading } = usePrompts(projectId);
  const { data: rubrics, isLoading: rubricsLoading } = useRubrics(projectId);

  const form = useForm({
    resolver: zodResolver(evalRunCreateSchema),
    defaultValues: {
      name: "",
      description: "",
      prompt_id: "",
      prompt_version_id: "",
      rubric_id: "",
    },
  });

  const selectedPromptId = useWatch({ control: form.control, name: "prompt_id" });
  const selectedPromptVersionId = useWatch({ control: form.control, name: "prompt_version_id" });
  const { data: versions, isLoading: versionsLoading } = usePromptVersions(selectedPromptId);

  // Auto-select latest version only when no valid version is selected
  useEffect(() => {
    if (versions && versions.length > 0) {
      const currentVersionId = form.getValues("prompt_version_id");
      const isValid = versions.some((v) => String(v.id) === String(currentVersionId));
      if (!currentVersionId || !isValid) {
        form.setValue("prompt_version_id", versions[0].id, { shouldValidate: true });
      }
    } else {
      form.setValue("prompt_version_id", "", { shouldValidate: true });
    }
  }, [versions, selectedPromptId, form]);

  // Reset form on open
  useEffect(() => {
    if (open) {
      form.reset({
        name: "",
        description: "",
        prompt_id: prompts && prompts.length > 0 ? prompts[0].id : "",
        prompt_version_id: "",
        rubric_id: rubrics && rubrics.length > 0 ? rubrics[0].id : "",
      });
    }
  }, [open, prompts, rubrics, form]);

  async function onSubmit(values) {
    try {
      const payload = {
        name: values.name.trim(),
        description: values.description?.trim() || null,
        prompt_version_id: Number(values.prompt_version_id),
        rubric_id: values.rubric_id ? Number(values.rubric_id) : null,
      };

      const result = await createMutation.mutateAsync({
        projectId,
        ...payload,
      });

      toast.success(`Evaluation Run "${payload.name}" launched successfully!`);
      onOpenChange(false);
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail || "Failed to create evaluation run. Please try again.";
      form.setError("root", {
        message: errorMsg,
      });
      toast.error(errorMsg);
    }
  }

  const isPending = createMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <BarChart3 className="h-4 w-4" />
            </div>
            <DialogTitle>New Evaluation Run</DialogTitle>
          </div>
          <DialogDescription>
            Select a prompt template, target version, and evaluation rubric to benchmark responses.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <FormInput
              control={form.control}
              name="name"
              label="Evaluation Run Name"
              placeholder="e.g., Benchmark Run: Support Assistant v2"
              disabled={isPending}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Prompt Selector */}
              <FormField
                control={form.control}
                name="prompt_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Prompt</FormLabel>
                    <FormControl>
                      <select
                        className="flex h-9.5 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground shadow-xs transition-colors focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none disabled:opacity-50"
                        disabled={isPending || promptsLoading || !prompts || prompts.length === 0}
                        value={field.value ?? ""}
                        onChange={(e) => {
                          const val = e.target.value ? Number(e.target.value) : "";
                          field.onChange(val);
                        }}
                      >
                        <option value="" disabled>
                          {promptsLoading ? "Loading prompts..." : "Select a prompt template"}
                        </option>
                        {prompts?.map((prompt) => (
                          <option key={prompt.id} value={prompt.id}>
                            {prompt.title} (ID #{prompt.id})
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Prompt Version Selector */}
              <FormField
                control={form.control}
                name="prompt_version_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prompt Version</FormLabel>
                    <FormControl>
                      <select
                        className="flex h-9.5 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground shadow-xs transition-colors focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none disabled:opacity-50"
                        disabled={
                          isPending ||
                          versionsLoading ||
                          !selectedPromptId ||
                          !versions ||
                          versions.length === 0
                        }
                        value={field.value ?? ""}
                        onChange={(e) => {
                          const val = e.target.value ? Number(e.target.value) : "";
                          field.onChange(val);
                        }}
                      >
                        <option value="" disabled>
                          {!selectedPromptId
                            ? "Select a prompt first"
                            : versionsLoading
                            ? "Loading versions..."
                            : versions?.length === 0
                            ? "No versions available"
                            : "Select version"}
                        </option>
                        {versions?.map((version) => (
                          <option key={version.id} value={version.id}>
                            Version v{version.version_number}
                            {version.change_notes ? ` - ${version.change_notes}` : ""}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Rubric Selector */}
            <FormField
              control={form.control}
              name="rubric_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Scale className="h-3.5 w-3.5 text-indigo-500" />
                      <span>Evaluation Rubric (Required for LLM Judge)</span>
                    </span>
                  </FormLabel>
                  <FormControl>
                    <select
                      className="flex h-9.5 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground shadow-xs transition-colors focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none disabled:opacity-50"
                      disabled={isPending || rubricsLoading}
                      value={field.value ?? ""}
                      onChange={(e) => {
                        const val = e.target.value ? Number(e.target.value) : "";
                        field.onChange(val);
                      }}
                    >
                      <option value="">
                        {rubricsLoading
                          ? "Loading rubrics..."
                          : (!rubrics || rubrics.length === 0)
                          ? "No rubrics found (Manual scoring only)"
                          : "-- Select an Evaluation Rubric --"}
                      </option>
                      {rubrics?.map((rubric) => (
                        <option key={rubric.id} value={rubric.id}>
                          {rubric.name} (Rubric #{rubric.id})
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormTextarea
              control={form.control}
              name="description"
              label="Evaluation Description (Optional)"
              placeholder="Notes on the evaluation objective, dataset criteria, or target model configuration..."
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
              <Button
                type="submit"
                disabled={isPending || !selectedPromptVersionId}
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Launching Run...
                  </>
                ) : (
                  "Create Evaluation Run"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
