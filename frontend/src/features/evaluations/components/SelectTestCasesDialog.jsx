import { useState, useMemo } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  ListFilter,
  Search,
  CheckSquare,
  Square,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { useCreateEvalResult } from "../hooks/useCreateEvalResult";

export default function SelectTestCasesDialog({
  open,
  onOpenChange,
  evalRunId,
  testCases = [],
  results = [],
}) {
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState(new Set());

  const createResultMutation = useCreateEvalResult();

  const alreadyAddedIds = useMemo(() => {
    return new Set(results.map((r) => r.test_case_id));
  }, [results]);

  const availableTestCases = useMemo(() => {
    return testCases.filter((tc) => !alreadyAddedIds.has(tc.id));
  }, [testCases, alreadyAddedIds]);

  const filteredTestCases = useMemo(() => {
    if (!search.trim()) {
      return availableTestCases;
    }

    const q = search.toLowerCase();

    return availableTestCases.filter(
      (tc) =>
        tc.title.toLowerCase().includes(q) ||
        tc.input_text.toLowerCase().includes(q) ||
        (tc.expected_notes &&
          tc.expected_notes.toLowerCase().includes(q))
    );
  }, [availableTestCases, search]);

  const handleOpenChange = (nextOpen) => {
    if (nextOpen) {
      setSearch("");
      setSelectedIds(
        new Set(availableTestCases.map((tc) => tc.id))
      );
    }

    onOpenChange(nextOpen);
  };

  const handleToggle = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  const handleSelectAll = () => {
    setSelectedIds(
      new Set(filteredTestCases.map((tc) => tc.id))
    );
  };

  const handleDeselectAll = () => {
    setSelectedIds(new Set());
  };

  const handleConfirm = async () => {
    const toAdd = Array.from(selectedIds);

    if (toAdd.length === 0) {
      toast.error("Please select at least one test case to add.");
      return;
    }

    try {
      toast.info(
        `Adding ${toAdd.length} selected test cases to this evaluation run...`
      );

      for (const tcId of toAdd) {
        await createResultMutation.mutateAsync({
          evalRunId,
          test_case_id: tcId,
          output_text: null,
          score: null,
          notes: null,
        });
      }

      toast.success(
        `Added ${toAdd.length} test cases to the evaluation run!`
      );

      handleOpenChange(false);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to add test cases"
      );
    }
  };

  const isPending = createResultMutation.isPending;

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
    >
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ListFilter className="h-4 w-4" />
            </div>

            <DialogTitle>
              Select Test Cases for Evaluation
            </DialogTitle>
          </div>

          <DialogDescription>
            Choose the specific test cases you want to benchmark
            in this evaluation run.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2 flex-1 overflow-hidden flex flex-col">
          {/* Search and Selection Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />

              <Input
                placeholder="Search test cases by title or input..."
                className="pl-8.5 h-9 text-xs"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                disabled={isPending}
              />
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
                disabled={
                  filteredTestCases.length === 0 ||
                  isPending
                }
                className="h-8 text-xs gap-1"
              >
                <CheckSquare className="h-3.5 w-3.5" />
                <span>Select All</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDeselectAll}
                disabled={
                  selectedIds.size === 0 ||
                  isPending
                }
                className="h-8 text-xs gap-1"
              >
                <Square className="h-3.5 w-3.5" />
                <span>Clear</span>
              </Button>
            </div>
          </div>

          {/* Test Cases Checkbox List */}
          <div className="flex-1 overflow-y-auto border border-border/80 rounded-xl divide-y divide-border/60 max-h-[360px] bg-muted/10 p-1">
            {filteredTestCases.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted-foreground">
                {availableTestCases.length === 0
                  ? "All test cases from this project have already been added to this run."
                  : "No test cases match your search query."}
              </div>
            ) : (
              filteredTestCases.map((tc) => {
                const isSelected = selectedIds.has(tc.id);

                return (
                  <div
                    key={tc.id}
                    onClick={() =>
                      !isPending && handleToggle(tc.id)
                    }
                    className={`flex items-start gap-3 p-3 transition-colors cursor-pointer rounded-lg ${
                      isSelected
                        ? "bg-primary/5 border border-primary/20"
                        : "hover:bg-muted/40"
                    }`}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() =>
                        handleToggle(tc.id)
                      }
                      onClick={(e) =>
                        e.stopPropagation()
                      }
                      disabled={isPending}
                      className="mt-0.5"
                    />

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-xs text-foreground truncate">
                          {tc.title}
                        </span>

                        <Badge
                          variant="outline"
                          className="font-mono text-[10px] shrink-0"
                        >
                          #{tc.id}
                        </Badge>
                      </div>

                      <p className="font-mono text-[11px] text-muted-foreground line-clamp-2 leading-relaxed whitespace-pre-wrap">
                        {tc.input_text}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
            <span>
              {selectedIds.size} of{" "}
              {availableTestCases.length} available test
              cases selected
            </span>

            {alreadyAddedIds.size > 0 && (
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  {alreadyAddedIds.size} already in this run
                </span>
              </span>
            )}
          </div>
        </div>

        <DialogFooter className="pt-2 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleConfirm}
            disabled={
              isPending || selectedIds.size === 0
            }
            className="gap-1.5"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Adding Test Cases...</span>
              </>
            ) : (
              <span>
                Add {selectedIds.size} Test Cases
              </span>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
