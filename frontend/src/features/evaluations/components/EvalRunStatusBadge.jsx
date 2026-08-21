import { Loader2, CheckCircle2, XCircle, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function EvalRunStatusBadge({ status, className }) {
  switch (status) {
    case "running":
      return (
        <Badge
          variant="outline"
          className={cn(
            "gap-1.5 border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium",
            className
          )}
        >
          <Loader2 className="h-3 w-3 animate-spin text-blue-500" />
          <span>Running</span>
        </Badge>
      );

    case "completed":
      return (
        <Badge
          variant="success"
          className={cn("gap-1.5 font-medium", className)}
        >
          <CheckCircle2 className="h-3 w-3" />
          <span>Completed</span>
        </Badge>
      );

    case "failed":
      return (
        <Badge
          variant="destructive"
          className={cn("gap-1.5 font-medium", className)}
        >
          <XCircle className="h-3 w-3" />
          <span>Failed</span>
        </Badge>
      );

    case "draft":
    default:
      return (
        <Badge
          variant="outline"
          className={cn("gap-1.5 text-muted-foreground font-medium", className)}
        >
          <FileText className="h-3 w-3" />
          <span>Draft</span>
        </Badge>
      );
  }
}
