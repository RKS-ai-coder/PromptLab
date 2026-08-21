import { useState } from "react";
import { toast } from "sonner";
import {
  CheckSquare2,
  MoreVertical,
  Edit2,
  Trash2,
  Eye,
  Copy,
  Check,
  Calendar,
} from "lucide-react";

import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export default function TestCaseCard({
  testCase,
  onInspect,
  onEdit,
  onDelete,
}) {
  const [copied, setCopied] = useState(false);

  const formattedDate = testCase.created_at
    ? new Date(testCase.created_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  const handleCopyInput = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(testCase.input_text || "");
      setCopied(true);
      toast.success("Test input copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy text");
    }
  };

  const charCount = (testCase.input_text || "").length;

  return (
    <Card className="group flex flex-col justify-between hover:shadow-lg hover:border-emerald-500/40 transition-all bg-card/90">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold transition-transform group-hover:scale-105">
              <CheckSquare2 className="h-5 w-5" />
            </div>
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => onInspect(testCase)}
                className="text-left font-semibold text-base leading-tight line-clamp-1 hover:underline underline-offset-2 text-foreground"
              >
                {testCase.title}
              </button>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>Created {formattedDate}</span>
              </div>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Test case actions"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={() => onInspect(testCase)}>
                <Eye className="mr-2 h-3.5 w-3.5" />
                <span>Inspect Details</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(testCase)}>
                <Edit2 className="mr-2 h-3.5 w-3.5" />
                <span>Edit Test Case</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                destructive
                onClick={() => onDelete(testCase)}
              >
                <Trash2 className="mr-2 h-3.5 w-3.5" />
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="space-y-2.5 pt-0">
        {/* Input Text Box */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
            <span>INPUT TEXT:</span>
            <span className="font-mono text-[10px]">{charCount} chars</span>
          </div>
          <div
            onClick={() => onInspect(testCase)}
            className="cursor-pointer rounded-lg border border-border/80 bg-muted/40 p-2.5 font-mono text-xs text-foreground line-clamp-3 leading-relaxed hover:bg-muted/60 transition-colors"
          >
            {testCase.input_text}
          </div>
        </div>

        {/* Expected Notes */}
        {testCase.expected_notes && (
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-muted-foreground">
              CRITERIA / NOTES:
            </span>
            <p className="text-xs text-muted-foreground line-clamp-2 leading-snug">
              {testCase.expected_notes}
            </p>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-2 border-t border-border/60 flex items-center justify-between">
        <Badge variant="outline" className="font-mono text-[10px]">
          TC #{testCase.id}
        </Badge>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="xs"
            onClick={handleCopyInput}
            className="h-7 gap-1 text-xs text-muted-foreground hover:text-foreground"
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

          <Button
            variant="ghost"
            size="xs"
            onClick={() => onInspect(testCase)}
            className="h-7 gap-1 text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-600 font-medium"
          >
            <Eye className="h-3 w-3" />
            <span>Inspect</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
