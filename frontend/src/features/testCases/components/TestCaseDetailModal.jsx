import { useState } from "react";
import { toast } from "sonner";
import { Copy, Check, Calendar, Clock, Edit2, CheckSquare2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function TestCaseDetailModal({
  open,
  onOpenChange,
  testCase,
  onEdit,
}) {
  const [copied, setCopied] = useState(false);

  if (!testCase) return null;

  const handleCopyInput = async () => {
    try {
      await navigator.clipboard.writeText(testCase.input_text || "");
      setCopied(true);
      toast.success("Input text copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy text");
    }
  };

  const createdDate = testCase.created_at
    ? new Date(testCase.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "--";

  const updatedDate = testCase.updated_at
    ? new Date(testCase.updated_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "--";

  const lines = (testCase.input_text || "").split("\n");
  const charCount = (testCase.input_text || "").length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader className="pb-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckSquare2 className="h-4 w-4" />
            </div>
            <DialogTitle className="truncate pr-6">
              {testCase.title}
            </DialogTitle>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className="font-mono text-[10px]">
              Test Case #{testCase.id}
            </Badge>
            <span className="text-xs text-muted-foreground">
              Created {createdDate}
            </span>
          </div>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto pr-1 flex-1 py-1">
          {/* Input Text Section */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Test Input Payload
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-muted-foreground">
                  {charCount.toLocaleString()} chars • {lines.length} line{lines.length !== 1 ? "s" : ""}
                </span>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={handleCopyInput}
                  className="gap-1 h-6 text-[11px]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-3 font-mono text-xs text-foreground whitespace-pre-wrap break-words max-h-56 overflow-y-auto leading-relaxed select-text">
              {testCase.input_text}
            </div>
          </div>

          {/* Expected Notes Section */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-foreground uppercase tracking-wider">
              Expected Output & Criteria
            </span>
            <div className="rounded-xl border border-border bg-card p-3 text-xs leading-relaxed text-foreground">
              {testCase.expected_notes ? (
                <p className="whitespace-pre-wrap">{testCase.expected_notes}</p>
              ) : (
                <span className="italic text-muted-foreground">
                  No expected notes or criteria provided for this test case.
                </span>
              )}
            </div>
          </div>

          {/* Timestamps */}
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs border-t border-border">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>Created: {createdDate}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              <span>Updated: {updatedDate}</span>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-2 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          <Button
            type="button"
            onClick={() => {
              onOpenChange(false);
              if (onEdit) onEdit(testCase);
            }}
            className="gap-1.5"
          >
            <Edit2 className="h-3.5 w-3.5" />
            <span>Edit Test Case</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
