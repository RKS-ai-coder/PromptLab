import { History, Plus, Sparkles, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function VersionHistoryList({
  versions = [],
  selectedVersionId,
  onSelectVersion,
  onCreateVersionClick,
}) {
  const latestVersion = versions.length > 0 ? versions[0] : null;

  return (
    <Card className="h-full flex flex-col border-border/80 bg-card/90">
      <CardHeader className="p-4 pb-3 border-b border-border flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-primary" />
          <CardTitle className="text-sm font-semibold">Version History</CardTitle>
          <span className="text-xs font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
            {versions.length}
          </span>
        </div>

        <Button
          size="sm"
          variant="outline"
          onClick={onCreateVersionClick}
          className="h-8 gap-1.5 text-xs font-medium"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Version</span>
        </Button>
      </CardHeader>

      <CardContent className="p-3 overflow-y-auto flex-1 space-y-2">
        {versions.length === 0 ? (
          <div className="py-12 text-center space-y-3 px-4">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-foreground">No Versions Created Yet</p>
              <p className="text-[11px] text-muted-foreground">
                Author your initial prompt template to publish Version 1 (v1).
              </p>
            </div>
            <Button size="sm" onClick={onCreateVersionClick} className="gap-1.5 text-xs mt-2">
              <Plus className="h-3.5 w-3.5" />
              <span>Create v1</span>
            </Button>
          </div>
        ) : (
          versions.map((version) => {
            const isSelected = String(version.id) === String(selectedVersionId);
            const isLatest = latestVersion && version.id === latestVersion.id;

            const formattedDate = version.created_at
              ? new Date(version.created_at).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "";

            return (
              <div
                key={version.id}
                onClick={() => onSelectVersion(version)}
                className={cn(
                  "group relative cursor-pointer rounded-xl border p-3 transition-all select-none",
                  isSelected
                    ? "border-primary bg-primary/5 shadow-xs ring-1 ring-primary/30"
                    : "border-border/70 hover:border-border hover:bg-muted/40"
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={isSelected ? "default" : "outline"}
                      className={cn(
                        "font-mono text-xs px-2 py-0.5 font-bold transition-colors",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "border-border bg-background"
                      )}
                    >
                      v{version.version_number}
                    </Badge>

                    {isLatest && (
                      <Badge variant="success" className="text-[10px] px-1.5 py-0 font-medium">
                        Latest
                      </Badge>
                    )}
                  </div>

                  {isSelected && (
                    <span className="text-[10px] font-semibold text-primary uppercase tracking-wider">
                      Selected
                    </span>
                  )}
                </div>

                <p className="text-xs text-foreground/90 line-clamp-2 leading-snug">
                  {version.change_notes || (
                    <span className="italic text-muted-foreground text-[11px]">
                      No change notes recorded
                    </span>
                  )}
                </p>

                <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t border-border/40">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{formattedDate}</span>
                  </div>
                  <span className="font-mono text-[10px]">
                    {version.content ? `${version.content.length} chars` : ""}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
