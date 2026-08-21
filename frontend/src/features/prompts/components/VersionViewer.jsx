import { useState } from "react";
import { toast } from "sonner";
import {
  Copy,
  Check,
  GitBranch,
  Edit2,
  Trash2,
  FileCode,
  Calendar,
  MoreVertical,
} from "lucide-react";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export default function VersionViewer({
  version,
  onIterate,
  onEdit,
  onDelete,
}) {
  const [copied, setCopied] = useState(false);

  if (!version) {
    return (
      <Card className="h-full flex items-center justify-center p-12 border-dashed border-2 bg-card/60">
        <div className="text-center space-y-3 max-w-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <FileCode className="h-6 w-6" />
          </div>
          <CardTitle className="text-base">No Version Selected</CardTitle>
          <p className="text-xs text-muted-foreground">
            Select a prompt version from the version history or create a new one to inspect its template instructions.
          </p>
        </div>
      </Card>
    );
  }

  const content = version.content || "";
  const lines = content.split("\n");
  const charCount = content.length;
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const lineCount = lines.length;

  const formattedDate = version.created_at
    ? new Date(version.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success("Prompt copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy prompt");
    }
  };

  return (
    <Card className="h-full flex flex-col border-border/80 bg-card/90">
      {/* Version Header & Actions */}
      <CardHeader className="p-4 sm:p-5 border-b border-border space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <Badge variant="default" className="font-mono text-sm px-2.5 py-0.5 font-bold">
              v{version.version_number}
            </Badge>

            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              <span>Published {formattedDate}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="gap-1.5 text-xs h-8"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </Button>

            <Button
              variant="default"
              size="sm"
              onClick={() => onIterate(version)}
              className="gap-1.5 text-xs h-8 shadow-xs"
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>New Version from This</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="text-muted-foreground hover:text-foreground"
                    aria-label="Version actions"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={() => onEdit(version)}>
                  <Edit2 className="mr-2 h-3.5 w-3.5" />
                  <span>Edit Version Notes</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  destructive
                  onClick={() => onDelete(version)}
                >
                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                  <span>Delete Version</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Change Notes Banner */}
        {version.change_notes ? (
          <div className="rounded-lg bg-muted/40 border border-border/80 px-3 py-2 text-xs">
            <span className="font-semibold text-foreground/90">Change Notes: </span>
            <span className="text-muted-foreground">{version.change_notes}</span>
          </div>
        ) : (
          <div className="text-[11px] italic text-muted-foreground/70">
            No change notes specified for this version.
          </div>
        )}

        {/* Stats Strip */}
        <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground pt-1 border-t border-border/40">
          <span>{charCount.toLocaleString()} Characters</span>
          <span>•</span>
          <span>{wordCount.toLocaleString()} Words</span>
          <span>•</span>
          <span>{lineCount.toLocaleString()} Lines</span>
        </div>
      </CardHeader>

      {/* Code / Content Viewer */}
      <CardContent className="p-0 flex-1 overflow-hidden flex flex-col bg-muted/20">
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 font-mono text-xs sm:text-sm leading-relaxed select-text">
          <div className="grid grid-cols-[auto_1fr] gap-4">
            {/* Line numbers */}
            <div className="select-none text-right text-muted-foreground/40 text-xs font-mono pr-2 border-r border-border/40 space-y-0.5">
              {lines.map((_, index) => (
                <div key={index} className="h-5 leading-5">
                  {index + 1}
                </div>
              ))}
            </div>

            {/* Code lines */}
            <div className="text-foreground whitespace-pre-wrap break-words space-y-0.5">
              {lines.map((line, index) => (
                <div key={index} className="min-h-[1.25rem] leading-5">
                  {line || <span className="opacity-0">.</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
