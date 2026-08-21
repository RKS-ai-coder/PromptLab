import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, CheckSquare2 } from "lucide-react";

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

import { testCaseSchema } from "../schemas/testCaseSchema";
import { useCreateTestCase } from "../hooks/useCreateTestCase";
import { useUpdateTestCase } from "../hooks/useUpdateTestCase";

export default function TestCaseFormDialog({
  open,
  onOpenChange,
  projectId,
  testCase = null,
  onSuccess,
}) {
  const isEditing = Boolean(testCase);
  const createMutation = useCreateTestCase();
  const updateMutation = useUpdateTestCase();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(testCaseSchema),
    defaultValues: {
      title: "",
      input_text: "",
      expected_notes: "",
    },
  });

  const inputValue = useWatch({ control: form.control, name: "input_text" }) || "";
  const inputCharCount = inputValue.length;

  // Populate or reset form fields
  useEffect(() => {
    if (open) {
      if (testCase) {
        form.reset({
          title: testCase.title || "",
          input_text: testCase.input_text || "",
          expected_notes: testCase.expected_notes || "",
        });
      } else {
        form.reset({
          title: "",
          input_text: "",
          expected_notes: "",
        });
      }
    }
  }, [open, testCase, form]);

  async function onSubmit(values) {
    try {
      const payload = {
        title: values.title.trim(),
        input_text: values.input_text,
        expected_notes: values.expected_notes?.trim() || null,
      };

      let result;
      if (isEditing) {
        result = await updateMutation.mutateAsync({
          testCaseId: testCase.id,
          ...payload,
        });
        toast.success(`Test case "${payload.title}" updated successfully`);
      } else {
        result = await createMutation.mutateAsync({
          projectId,
          ...payload,
        });
        toast.success(`Test case "${payload.title}" created successfully`);
      }

      onOpenChange(false);
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail ||
        (isEditing ? "Failed to update test case" : "Failed to create test case");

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
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckSquare2 className="h-4 w-4" />
            </div>
            <DialogTitle>
              {isEditing ? "Edit Test Case" : "Create New Test Case"}
            </DialogTitle>
          </div>
          <DialogDescription>
            {isEditing
              ? "Update the test input and expected evaluation criteria."
              : "Define test inputs and evaluation criteria to benchmark prompt outputs."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <FormInput
              control={form.control}
              name="title"
              label="Test Case Title"
              placeholder="e.g., Edge Case: Incomplete User Question"
              disabled={isPending}
            />

            <div>
              <FormTextarea
                control={form.control}
                name="input_text"
                label="Test Input Text / Payload"
                placeholder="Enter sample user query, JSON payload, or input text to test prompt against..."
                rows={6}
                className="font-mono text-xs sm:text-sm leading-relaxed"
                disabled={isPending}
              />
              <div className="mt-1 flex justify-end text-[11px] text-muted-foreground px-1">
                <span>{inputCharCount.toLocaleString()} characters</span>
              </div>
            </div>

            <FormTextarea
              control={form.control}
              name="expected_notes"
              label="Expected Output / Grading Criteria (Optional)"
              placeholder="e.g., Response should ask for clarification politely without hallucinating policy numbers."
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
                  "Create Test Case"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
