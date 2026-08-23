import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Edit3, Scale } from "lucide-react";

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
import { usePrompts } from "@/features/prompts/hooks/usePrompts";
import { usePromptVersions } from "@/features/prompts/hooks/usePromptVersions";
import { useRubrics } from "@/features/rubrics/hooks/useRubrics";

export default function EditEvalRunDialog({
  open,
  onOpenChange,
  evalRun,
  onSuccess,
}) {
  const updateMutation = useUpdateEvalRun();
  const isPending = updateMutation.isPending;

  const projectId = evalRun?.project_id;
  const { data: prompts, isLoading: promptsLoading } = usePrompts(projectId);
  const { data: rubrics, isLoading: rubricsLoading } = useRubrics(projectId);

  const form = useForm({
    resolver: zodResolver(evalRunUpdateSchema),
    defaultValues: {
      name: "",
      description: "",
      status: "draft",
      prompt_id: "",
      prompt_version_id: "",
      rubric_id: "",
    },
  });

  const selectedPromptId = useWatch({ control: form.control, name: "prompt_id" });
  const { data: versions, isLoading: versionsLoading } = usePromptVersions(selectedPromptId);

  useEffect(() => {
    if (open && evalRun) {
      form.reset({
        name: evalRun.name || "",
        description: evalRun.description || "",
        status: evalRun.status || "draft",
        prompt_id: "",
        prompt_version_id: evalRun.prompt_version_id || "",
        rubric_id: evalRun.rubric_id || "",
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
        prompt_version_id: values.prompt_version_id ? Number(values.prompt_version_id) : undefined,
        rubric_id: values.rubric_id ? Number(values.rubric_id) : null,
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
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <Edit3 className="h-4 w-4" />
            </div>
            <DialogTitle>Edit Evaluation Run</DialogTitle>
          </div>
          <DialogDescription>
            Update the title, notes, target prompt version, rubric, or status of this run.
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                        <option value="draft">Draft (Pending)</option>
                        <option value="running">Running (In Progress)</option>
                        <option value="completed">Completed (Finalized)</option>
                        <option value="failed">Failed (Aborted)</option>
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Rubric Selector */}
              <FormField
                control={form.control}
                name="rubric_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      <Scale className="h-3.5 w-3.5 text-indigo-500" />
                      <span>Rubric</span>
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
                          {rubricsLoading ? "Loading..." : "-- No Rubric Assigned --"}
                        </option>
                        {rubrics?.map((rubric) => (
                          <option key={rubric.id} value={rubric.id}>
                            {rubric.name}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Optional Change Prompt & Version */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="prompt_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Change Prompt Template</FormLabel>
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
                        <option value="">-- Keep Current Prompt --</option>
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

              <FormField
                control={form.control}
                name="prompt_version_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prompt Version</FormLabel>
                    <FormControl>
                      <select
                        className="flex h-9.5 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground shadow-xs transition-colors focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none disabled:opacity-50"
                        disabled={isPending || versionsLoading || (!selectedPromptId && !versions)}
                        value={field.value ?? ""}
                        onChange={(e) => {
                          const val = e.target.value ? Number(e.target.value) : "";
                          field.onChange(val);
                        }}
                      >
                        {versions && versions.length > 0 ? (
                          versions.map((ver) => (
                            <option key={ver.id} value={ver.id}>
                              Version v{ver.version_number} (ID #{ver.id})
                            </option>
                          ))
                        ) : (
                          <option value={evalRun?.prompt_version_id || ""}>
                            Current Version #{evalRun?.prompt_version_id}
                          </option>
                        )}
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
