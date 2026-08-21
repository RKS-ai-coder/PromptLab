import { useState, useMemo } from "react";
import { Search, Plus, CheckSquare2, AlertCircle, RefreshCw } from "lucide-react";

import { useTestCases } from "../hooks/useTestCases";
import TestCaseCard from "./TestCaseCard";
import TestCaseFormDialog from "./TestCaseFormDialog";
import TestCaseDetailModal from "./TestCaseDetailModal";
import DeleteTestCaseDialog from "./DeleteTestCaseDialog";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function TestCaseList({ projectId, onCreateClick }) {
  const { data: testCases, isLoading, isError, error, refetch } = useTestCases(projectId);

  const [searchQuery, setSearchQuery] = useState("");
  const [inspectingTestCase, setInspectingTestCase] = useState(null);
  const [editingTestCase, setEditingTestCase] = useState(null);
  const [deletingTestCase, setDeletingTestCase] = useState(null);

  const filteredTestCases = useMemo(() => {
    if (!testCases) return [];
    if (!searchQuery.trim()) return testCases;

    const q = searchQuery.toLowerCase().trim();
    return testCases.filter(
      (tc) =>
        tc.title.toLowerCase().includes(q) ||
        tc.input_text.toLowerCase().includes(q) ||
        (tc.expected_notes && tc.expected_notes.toLowerCase().includes(q))
    );
  }, [testCases, searchQuery]);

  // Loading State
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-full max-w-sm" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="space-y-3 p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-20 w-full mt-3" />
              <div className="flex items-center justify-between pt-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-7 w-20" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Error State
  if (isError) {
    return (
      <Card className="border-destructive/30 bg-destructive/5 my-6">
        <CardHeader className="text-center py-8">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="h-6 w-6" />
          </div>
          <CardTitle className="text-base text-destructive">
            Failed to load test cases
          </CardTitle>
          <CardDescription className="text-xs">
            {error?.response?.data?.detail || "An unexpected error occurred while fetching test cases for this project."}
          </CardDescription>
          <div className="pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Try Again</span>
            </Button>
          </div>
        </CardHeader>
      </Card>
    );
  }

  // Empty State: No test cases in project yet
  if (!testCases || testCases.length === 0) {
    return (
      <Card className="border-dashed border-2 bg-card/60 my-6">
        <CardHeader className="text-center py-16">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shadow-sm">
            <CheckSquare2 className="h-8 w-8" />
          </div>
          <CardTitle className="text-xl font-bold">No Test Cases Found</CardTitle>
          <CardDescription className="max-w-md mx-auto text-sm mt-1">
            Create test inputs and evaluation criteria to test your prompts systematically against realistic scenarios and edge cases.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center pb-12">
          <Button onClick={onCreateClick} size="lg" className="gap-2">
            <Plus className="h-4 w-4" />
            <span>Create First Test Case</span>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search & Counter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search test cases by title, input, notes..."
            className="pl-9"
          />
        </div>

        <div className="text-xs text-muted-foreground font-medium self-end sm:self-center">
          Showing {filteredTestCases.length} of {testCases.length} test case{testCases.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Filtered Empty State */}
      {filteredTestCases.length === 0 ? (
        <Card className="border-dashed border bg-muted/20 py-12 text-center">
          <CardHeader>
            <CardTitle className="text-base font-medium">
              No matching test cases
            </CardTitle>
            <CardDescription className="text-xs">
              No test cases in this project matched "{searchQuery}".
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSearchQuery("")}
            >
              Clear Search
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTestCases.map((testCase) => (
            <TestCaseCard
              key={testCase.id}
              testCase={testCase}
              onInspect={(tc) => setInspectingTestCase(tc)}
              onEdit={(tc) => setEditingTestCase(tc)}
              onDelete={(tc) => setDeletingTestCase(tc)}
            />
          ))}
        </div>
      )}

      {/* Inspect Detail Modal */}
      <TestCaseDetailModal
        open={Boolean(inspectingTestCase)}
        onOpenChange={(open) => !open && setInspectingTestCase(null)}
        testCase={inspectingTestCase}
        onEdit={(tc) => setEditingTestCase(tc)}
      />

      {/* Edit Test Case Dialog */}
      <TestCaseFormDialog
        open={Boolean(editingTestCase)}
        onOpenChange={(open) => !open && setEditingTestCase(null)}
        projectId={projectId}
        testCase={editingTestCase}
      />

      {/* Delete Test Case Dialog */}
      <DeleteTestCaseDialog
        open={Boolean(deletingTestCase)}
        onOpenChange={(open) => !open && setDeletingTestCase(null)}
        testCase={deletingTestCase}
      />
    </div>
  );
}
