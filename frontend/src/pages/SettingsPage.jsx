import { useState, useEffect } from "react";
import PageHeader from "@/components/common/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Mail, Calendar, KeyRound, Palette, Sun, Moon, Laptop } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  const { data: user, isLoading } = useCurrentUser();

  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("promptlab_theme") || "system";
    }
    return "system";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      localStorage.setItem("promptlab_theme", "dark");
    } else if (theme === "light") {
      root.classList.remove("dark");
      localStorage.setItem("promptlab_theme", "light");
    } else {
      // system
      localStorage.removeItem("promptlab_theme");
      if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }
  }, [theme]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Settings"
        description="Manage your account profile and appearance preferences."
      />

      <div className="space-y-6">
        {/* Account Profile Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">User Profile</CardTitle>
              <Badge variant="outline" className="border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10">
                Active Session
              </Badge>
            </div>
            <CardDescription>
              Personal account details retrieved securely from the FastAPI backend.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-5 w-64" />
                <Skeleton className="h-5 w-36" />
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-lg border border-border p-3 bg-muted/20">
                  <User className="h-5 w-5 text-muted-foreground shrink-0" />
                  <div className="leading-tight truncate">
                    <span className="text-xs text-muted-foreground block">Username</span>
                    <span className="text-sm font-medium text-foreground">{user?.username}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg border border-border p-3 bg-muted/20">
                  <Mail className="h-5 w-5 text-muted-foreground shrink-0" />
                  <div className="leading-tight truncate">
                    <span className="text-xs text-muted-foreground block">Email</span>
                    <span className="text-sm font-medium text-foreground">{user?.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg border border-border p-3 bg-muted/20">
                  <KeyRound className="h-5 w-5 text-muted-foreground shrink-0" />
                  <div className="leading-tight truncate">
                    <span className="text-xs text-muted-foreground block">User ID</span>
                    <span className="text-sm font-mono text-foreground">#{user?.id}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg border border-border p-3 bg-muted/20">
                  <Calendar className="h-5 w-5 text-muted-foreground shrink-0" />
                  <div className="leading-tight truncate">
                    <span className="text-xs text-muted-foreground block">Member Since</span>
                    <span className="text-sm text-foreground">
                      {user?.created_at
                        ? new Date(user.created_at).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "--"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Theme & Appearance Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-purple-500" />
              <CardTitle className="text-base font-semibold">Appearance & Theme</CardTitle>
            </div>
            <CardDescription>
              Customize the look and feel of the PromptLab interface.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3 max-w-md">
              <Button
                type="button"
                variant={theme === "light" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("light")}
                className="gap-2 h-9 justify-center"
              >
                <Sun className="h-4 w-4" />
                <span>Light</span>
              </Button>

              <Button
                type="button"
                variant={theme === "dark" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("dark")}
                className="gap-2 h-9 justify-center"
              >
                <Moon className="h-4 w-4" />
                <span>Dark</span>
              </Button>

              <Button
                type="button"
                variant={theme === "system" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("system")}
                className="gap-2 h-9 justify-center"
              >
                <Laptop className="h-4 w-4" />
                <span>System</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
