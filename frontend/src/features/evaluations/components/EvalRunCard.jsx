import { Link } from "react-router-dom";
import {
  BarChart3,
  MoreVertical,
  Edit2,
  Trash2,
  ArrowUpRight,
  Calendar,
  Layers,
} from "lucide-react";

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import EvalRunStatusBadge from "./EvalRunStatusBadge";
import { useEvalResults } from "../hooks/useEvalResults";

export default function EvalRunCard({ evalRun, onEdit, onDelete }) {
  const { data: results } = useEvalResults(evalRun.id);

  const formattedDate = evalRun.created_at
    ? new Date(evalRun.created_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  const totalResults = results?.length ?? 0;
  const scoredResults = results ? results.filter((r) => r.score !== null && r.score !== undefined) : [];
  const averageScore =
    scoredResults.length > 0
      ? (scoredResults.reduce((acc, curr) => acc + curr.score, 0) / scoredResults.length).toFixed(1)
      : null;

  return (
    <Card className="group flex flex-col justify-between hover:shadow-lg hover:border-purple-500/40 transition-all bg-card/90">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold transition-transform group-hover:scale-105">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div className="space-y-0.5">
              <Link
                to={`/evaluations/${evalRun.id}`}
                className="hover:underline underline-offset-2"
              >
                <CardTitle className="text-base font-semibold leading-tight line-clamp-1">
                  {evalRun.name}
                </CardTitle>
              </Link>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>Created {formattedDate}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <EvalRunStatusBadge status={evalRun.status} />

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Run actions"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem asChild>
                  <Link to={`/evaluations/${evalRun.id}`}>
                    <BarChart3 className="mr-2 h-3.5 w-3.5" />
                    <span>View Results Matrix</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(evalRun)}>
                  <Edit2 className="mr-2 h-3.5 w-3.5" />
                  <span>Edit Run / Status</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  destructive
                  onClick={() => onDelete(evalRun)}
                >
                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                  <span>Delete Run</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <CardDescription className="line-clamp-2 mt-2 text-xs leading-relaxed min-h-[2rem]">
          {evalRun.description || (
            <span className="italic text-muted-foreground/60">No description provided</span>
          )}
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-0 space-y-2">
        <div className="flex items-center justify-between rounded-lg bg-muted/40 p-2.5 text-xs border border-border/70">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Layers className="h-3.5 w-3.5 text-purple-500" />
            <span>Target Version</span>
          </div>
          <Badge variant="outline" className="font-mono text-[11px] font-bold">
            Version ID #{evalRun.prompt_version_id}
          </Badge>
        </div>

        {/* Results / Score Summary Tag */}
        <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
          <span>
            {totalResults} test case{totalResults !== 1 ? "s" : ""} in run
          </span>
          {averageScore !== null ? (
            <span className="font-semibold text-foreground font-mono">
              Avg Score: <span className="text-emerald-600 dark:text-emerald-400 font-bold">{averageScore}</span> / 10
            </span>
          ) : (
            <span className="italic text-[11px]">Unscored</span>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-2 border-t border-border/60 flex items-center justify-between">
        <span className="text-[11px] font-mono text-muted-foreground bg-muted/60 px-2 py-0.5 rounded">
          Run #{evalRun.id}
        </span>

        <Button asChild variant="ghost" size="sm" className="gap-1 text-xs text-purple-600 dark:text-purple-400 hover:text-purple-600 font-medium">
          <Link to={`/evaluations/${evalRun.id}`}>
            <span>Open Workbench</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
