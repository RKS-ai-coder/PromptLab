import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, ListChecks, Info } from "lucide-react";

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

import { criterionSchema } from "../schemas/criterionSchema";
import { useCreateCriterion } from "../hooks/useCreateCriterion";
import { useUpdateCriterion } from "../hooks/useUpdateCriterion";

export default function CriterionFormDialog({
  open,
  onOpenChange,
  rubricId,
  criterion = null,
  currentTotalWeight = 0,
  onSuccess,
}) {
  const isEditing = Boolean(criterion);
  const createMutation = useCreateCriterion();
  const updateMutation = useUpdateCriterion();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(criterionSchema),
    defaultValues: {
      name: "",
      description: "",
      weight: 10,
      max_score: 10,
    },
  });

  const currentWeightInput = useWatch({ control: form.control, name: "weight" }) || 0;

  // Weight calculation
  const baseWeight = isEditing ? currentTotalWeight - (criterion?.weight || 0) : currentTotalWeight;
  const maxAvailableWeight = Math.max(0, 100 - baseWeight);
  const newTotalWeight = baseWeight + Number(currentWeightInput || 0);

  useEffect(() => {
    if (open) {
      if (criterion) {
        form.reset({
          name: criterion.name || "",
          description: criterion.description || "",
          weight: criterion.weight || 10,
          max_score: criterion.max_score || 10,
        });
      } else {
        const defaultWeight = maxAvailableWeight > 0 ? Math.min(25, maxAvailableWeight) : 10;
        form.reset({
          name: "",
          description: "",
          weight: defaultWeight,
          max_score: 10,
        });
      }
    }
  }, [open, criterion, maxAvailableWeight, form]);

  async function onSubmit(values) {
    try {
      const payload = {
        name: values.name.trim(),
        description: values.description.trim(),
        weight: Number(values.weight),
        max_score: Number(values.max_score || 10),
      };

      let result;
      if (isEditing) {
        result = await updateMutation.mutateAsync({
          rubricId,
          criterionId: criterion.id,
          ...payload,
        });
        toast.success(`Criterion "${payload.name}" updated successfully`);
      } else {
        result = await createMutation.mutateAsync({
          rubricId,
          ...payload,
        });
        toast.success(`Criterion "${payload.name}" added successfully`);
      }

      onOpenChange(false);
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail ||
        (isEditing ? "Failed to update criterion" : "Failed to add criterion");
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
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <ListChecks className="h-4 w-4" />
            </div>
            <DialogTitle>
              {isEditing ? "Edit Evaluation Criterion" : "Add Evaluation Criterion"}
            </DialogTitle>
          </div>
          <DialogDescription>
            Define an evaluation dimension (e.g. Accuracy, Tone, Formatting) with weight percentage.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <FormInput
              control={form.control}
              name="name"
              label="Criterion Name"
              placeholder="e.g., Factual Accuracy & Hallucination Check"
              disabled={isPending}
            />

            <FormTextarea
              control={form.control}
              name="description"
              label="Grading Guidelines & Description"
              placeholder="Explain how the LLM Judge should evaluate and grade this dimension..."
              rows={3}
              disabled={isPending}
            />

            <div className="grid grid-cols-2 gap-4">
              {/* Weight Field */}
              <FormField
                control={form.control}
                name="weight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weight Percentage (%)</FormLabel>
                    <FormControl>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        className="flex h-9.5 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground shadow-xs transition-colors focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none disabled:opacity-50"
                        disabled={isPending}
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Max Score Field */}
              <FormField
                control={form.control}
                name="max_score"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Score</FormLabel>
                    <FormControl>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        className="flex h-9.5 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground shadow-xs transition-colors focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none disabled:opacity-50"
                        disabled={isPending}
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Weight Budget Info Banner */}
            <div className="rounded-lg border border-border/80 bg-muted/40 p-3 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Total Rubric Weight Budget:</span>
                </span>
                <span className="font-mono font-bold text-foreground">
                  {newTotalWeight}% / 100%
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Max available weight for this criterion: <strong>{maxAvailableWeight}%</strong>.
                The backend requires all criteria in a rubric to total exactly <strong>100%</strong> for evaluation execution.
              </p>
            </div>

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
                    {isEditing ? "Saving..." : "Adding..."}
                  </>
                ) : isEditing ? (
                  "Save Criterion"
                ) : (
                  "Add Criterion"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
