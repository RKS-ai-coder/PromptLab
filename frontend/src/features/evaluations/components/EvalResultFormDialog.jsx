import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Award, CheckSquare2 } from "lucide-react";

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
import FormTextarea from "@/components/common/FormTextarea";

import { evalResultSchema } from "../schemas/evalResultSchema";
import { useCreateEvalResult } from "../hooks/useCreateEvalResult";
import { useUpdateEvalResult } from "../hooks/useUpdateEvalResult";

export default function EvalResultFormDialog({
  open,
  onOpenChange,
  evalRunId,
  testCases = [],
  evalResult = null,
  onSuccess,
}) {
  const isEditing = Boolean(evalResult);
  const createMutation = useCreateEvalResult();
  const updateMutation = useUpdateEvalResult();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(evalResultSchema),
    defaultValues: {
      test_case_id: "",
      output_text: "",
      score: "",
      notes: "",
    },
  });

  const selectedTestCaseId = useWatch({ control: form.control, name: "test_case_id" });
  const selectedTestCase = testCases.find((tc) => String(tc.id) === String(selectedTestCaseId));

  useEffect(() => {
    if (open) {
      if (evalResult) {
        form.reset({
          test_case_id: evalResult.test_case_id,
          output_text: evalResult.output_text || "",
          score: evalResult.score !== null && evalResult.score !== undefined ? String(evalResult.score) : "",
          notes: evalResult.notes || "",
        });
      } else {
        form.reset({
          test_case_id: testCases.length > 0 ? testCases[0].id : "",
          output_text: "",
          score: "",
          notes: "",
        });
      }
    }
  }, [open, evalResult, testCases, form]);

  async function onSubmit(values) {
    try {
      const parsedScore =
        values.score !== "" && values.score !== null && values.score !== undefined
          ? Number(values.score)
          : null;

      const payload = {
        output_text: values.output_text?.trim() || null,
        score: parsedScore,
        notes: values.notes?.trim() || null,
      };

      let result;
      if (isEditing) {
        result = await updateMutation.mutateAsync({
          evalResultId: evalResult.id,
          evalRunId,
          ...payload,
        });
        toast.success("Evaluation result updated successfully");
      } else {
        result = await createMutation.mutateAsync({
          evalRunId,
          test_case_id: Number(values.test_case_id),
          ...payload,
        });
        toast.success("Evaluation result recorded successfully");
      }

      onOpenChange(false);
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail ||
        (isEditing ? "Failed to update result" : "Failed to record evaluation result");

      if (err.response?.status === 409) {
        form.setError("test_case_id", {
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
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <Award className="h-4 w-4" />
            </div>
            <DialogTitle>
              {isEditing ? "Edit / Grade Result" : "Record & Grade Model Output"}
            </DialogTitle>
          </div>
          <DialogDescription>
            Record generated model responses and assign a benchmark score (0–10) with reviewer notes.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            {/* Test Case Selector */}
            <FormField
              control={form.control}
              name="test_case_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Test Case</FormLabel>
                  <FormControl>
                    <select
                      className="flex h-9.5 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground shadow-xs transition-colors focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none disabled:opacity-50"
                      disabled={isPending || isEditing || testCases.length === 0}
                      value={field.value ?? ""}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    >
                      {testCases.map((tc) => (
                        <option key={tc.id} value={tc.id}>
                          {tc.title} (TC #{tc.id})
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Test Case Input Reference Preview */}
            {selectedTestCase && (
              <div className="rounded-lg border border-border/70 bg-muted/30 p-3 space-y-1 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-foreground">
                  <CheckSquare2 className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Test Input Prompt:</span>
                </div>
                <p className="font-mono text-muted-foreground line-clamp-2 pl-5 whitespace-pre-wrap">
                  {selectedTestCase.input_text}
                </p>
                {selectedTestCase.expected_notes && (
                  <p className="text-[11px] text-muted-foreground/80 pl-5 pt-0.5">
                    <span className="font-medium text-foreground">Criteria:</span> {selectedTestCase.expected_notes}
                  </p>
                )}
              </div>
            )}

            {/* Output Text Textarea */}
            <FormTextarea
              control={form.control}
              name="output_text"
              label="Generated Model Output"
              placeholder="Paste or enter the model's generated response to this test case..."
              rows={6}
              className="font-mono text-xs sm:text-sm leading-relaxed"
              disabled={isPending}
            />

            {/* Score Selector (0 to 10) */}
            <FormField
              control={form.control}
              name="score"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Score (0–10)</FormLabel>
                    <span className="text-xs font-mono font-semibold text-primary">
                      {field.value !== "" && field.value !== null && field.value !== undefined
                        ? `${field.value} / 10`
                        : "Unscored"}
                    </span>
                  </div>
                  <FormControl>
                    <div className="space-y-2">
                      <select
                        className="flex h-9.5 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground shadow-xs transition-colors focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none disabled:opacity-50"
                        disabled={isPending}
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        <option value="">No Score (Unscored)</option>
                        {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map((s) => (
                          <option key={s} value={s}>
                            {s} / 10 {s >= 8 ? "(Excellent)" : s >= 6 ? "(Good)" : s >= 4 ? "(Acceptable)" : "(Poor)"}
                          </option>
                        ))}
                      </select>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Review Notes Textarea */}
            <FormTextarea
              control={form.control}
              name="notes"
              label="Evaluation Notes & Observations (Optional)"
              placeholder="Critique on tone, accuracy, hallucination checks, constraint adherence..."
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
                    {isEditing ? "Saving..." : "Recording..."}
                  </>
                ) : isEditing ? (
                  "Save Result"
                ) : (
                  "Record Result"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
