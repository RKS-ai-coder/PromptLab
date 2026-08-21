import { Link } from "react-router-dom";
import { Scale, MoreVertical, Edit2, Trash2, ArrowUpRight, Calendar } from "lucide-react";

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export default function RubricCard({ rubric, onEdit, onDelete }) {
  const formattedDate = rubric.created_at
    ? new Date(rubric.created_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <Card className="group flex flex-col justify-between hover:shadow-lg hover:border-indigo-500/40 transition-all bg-card/90">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold transition-transform group-hover:scale-105">
              <Scale className="h-5 w-5" />
            </div>
            <div className="space-y-0.5">
              <Link
                to={`/rubrics/${rubric.id}`}
                className="hover:underline underline-offset-2"
              >
                <CardTitle className="text-base font-semibold leading-tight line-clamp-1">
                  {rubric.name}
                </CardTitle>
              </Link>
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
                  aria-label="Rubric actions"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={() => onEdit(rubric)}>
                <Edit2 className="mr-2 h-3.5 w-3.5" />
                <span>Edit Rubric</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                destructive
                onClick={() => onDelete(rubric)}
              >
                <Trash2 className="mr-2 h-3.5 w-3.5" />
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <CardDescription className="line-clamp-2 mt-2.5 text-xs leading-relaxed min-h-[2rem]">
          {rubric.description || (
            <span className="italic text-muted-foreground/60">No description provided</span>
          )}
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="h-px bg-border/60 w-full" />
      </CardContent>

      <CardFooter className="pt-0 flex items-center justify-between">
        <span className="text-[11px] font-mono text-muted-foreground bg-muted/60 px-2 py-0.5 rounded">
          Rubric #{rubric.id}
        </span>

        <Button asChild variant="ghost" size="sm" className="gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-600 font-medium">
          <Link to={`/rubrics/${rubric.id}`}>
            <span>Configure Criteria</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
