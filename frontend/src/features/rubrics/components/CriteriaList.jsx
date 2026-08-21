import { useState, useMemo } from "react";
import { Plus, Edit2, Trash2, CheckCircle2, AlertCircle, ListChecks } from "lucide-react";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import CriterionFormDialog from "./CriterionFormDialog";
import DeleteCriterionDialog from "./DeleteCriterionDialog";

export default function CriteriaList({
  rubricId,
  criteria = [],
}) {
  const [editingCriterion, setEditingCriterion] = useState(null);
  const [deletingCriterion, setDeletingCriterion] = useState(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const totalWeight = useMemo(() => {
    return criteria.reduce((sum, c) => sum + (c.weight || 0), 0);
  }, [criteria]);

  const isValidForEvaluation = totalWeight === 100;

  return (
    <div className="space-y-6">
      {/* Total Weight Status Card */}
      <Card className="border-border/80 bg-card/90">
        <CardContent className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <ListChecks className="h-4 w-4" />
              </div>
              <div>
                <span className="text-sm font-semibold text-foreground block">
                  Total Criteria Weight: <span className="font-mono">{totalWeight}%</span> / 100%
                </span>
                <span className="text-xs text-muted-foreground">
                  {isValidForEvaluation
                    ? "Rubric criteria weights total 100%. This rubric is ready for evaluation runs."
                    : `Current total is ${totalWeight}%. ${100 - totalWeight}% remaining to reach the 100% requirement.`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              {isValidForEvaluation ? (
                <Badge variant="success" className="gap-1 px-2.5 py-1 text-xs">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>100% Ready</span>
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1 px-2.5 py-1 text-xs border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{100 - totalWeight}% Remaining</span>
                </Badge>
              )}

              <Button
                size="sm"
                onClick={() => setCreateModalOpen(true)}
                disabled={totalWeight >= 100}
                className="gap-1.5 text-xs h-8"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Criterion</span>
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden flex">
            {criteria.map((c, idx) => {
              const colors = [
                "bg-indigo-500",
                "bg-emerald-500",
                "bg-amber-500",
                "bg-purple-500",
                "bg-blue-500",
                "bg-rose-500",
              ];
              const color = colors[idx % colors.length];
              return (
                <div
                  key={c.id}
                  style={{ width: `${c.weight}%` }}
                  className={`h-full ${color} transition-all`}
                  title={`${c.name}: ${c.weight}%`}
                />
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Criteria Table Card */}
      <Card className="border-border/80 bg-card/90">
        <CardHeader className="p-4 sm:p-5 border-b border-border flex flex-row items-center justify-between space-y-0">
          <div className="space-y-0.5">
            <CardTitle className="text-base font-semibold">Evaluation Criteria</CardTitle>
            <p className="text-xs text-muted-foreground">
              Define the qualitative and quantitative dimensions evaluated by the LLM Judge.
            </p>
          </div>

          <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">
            {criteria.length} criteria
          </span>
        </CardHeader>

        <CardContent className="p-0">
          {criteria.length === 0 ? (
            <div className="py-16 text-center space-y-3 px-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <ListChecks className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">No Criteria Defined Yet</p>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Add evaluation criteria (e.g. Accuracy 40%, Relevance 30%, Tone 30%) to evaluate responses.
                </p>
              </div>
              <Button
                size="sm"
                onClick={() => setCreateModalOpen(true)}
                className="gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add First Criterion</span>
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold uppercase tracking-wider">
                    <th className="py-3 px-4 min-w-[200px]">Criterion Dimension</th>
                    <th className="py-3 px-4 min-w-[280px]">Grading Guidelines</th>
                    <th className="py-3 px-4 w-28 text-center">Weight</th>
                    <th className="py-3 px-4 w-24 text-center">Max Score</th>
                    <th className="py-3 px-4 w-20 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {criteria.map((criterion) => (
                    <tr
                      key={criterion.id}
                      className="hover:bg-muted/20 transition-colors group"
                    >
                      <td className="py-3.5 px-4 font-semibold text-foreground align-top">
                        {criterion.name}
                      </td>

                      <td className="py-3.5 px-4 text-muted-foreground leading-relaxed align-top">
                        {criterion.description}
                      </td>

                      <td className="py-3.5 px-4 text-center align-top">
                        <Badge variant="outline" className="font-mono text-xs font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30">
                          {criterion.weight}%
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 text-center align-top font-mono font-medium text-foreground">
                        {criterion.max_score}
                      </td>

                      <td className="py-3.5 px-4 text-right align-top">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setEditingCriterion(criterion)}
                            className="text-muted-foreground hover:text-foreground"
                            title="Edit criterion"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setDeletingCriterion(criterion)}
                            className="text-muted-foreground hover:text-destructive"
                            title="Delete criterion"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Criterion Dialog */}
      <CriterionFormDialog
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        rubricId={rubricId}
        currentTotalWeight={totalWeight}
      />

      {/* Edit Criterion Dialog */}
      <CriterionFormDialog
        open={Boolean(editingCriterion)}
        onOpenChange={(open) => !open && setEditingCriterion(null)}
        rubricId={rubricId}
        criterion={editingCriterion}
        currentTotalWeight={totalWeight}
      />

      {/* Delete Criterion Dialog */}
      <DeleteCriterionDialog
        open={Boolean(deletingCriterion)}
        onOpenChange={(open) => !open && setDeletingCriterion(null)}
        rubricId={rubricId}
        criterion={deletingCriterion}
      />
    </div>
  );
}
