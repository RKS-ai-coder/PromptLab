import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Calendar,
  KeyRound,
  ShieldCheck,
  Palette,
  Sun,
  Moon,
  Laptop,
  FolderKanban,
  FileCode2,
  CheckSquare2,
  BarChart3,
  LogOut,
  Sparkles,
} from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { useAuth } from "@/hooks/useAuth";
import { useProjects } from "@/features/projects/hooks/useProjects";
import PageHeader from "@/components/common/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";

export default function ProfilePage() {
  const { data: user, isLoading: userLoading } = useCurrentUser();
  const { data: projects } = useProjects();
  const { logout } = useAuth();
  const navigate = useNavigate();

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
      localStorage.removeItem("promptlab_theme");
      if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }
  }, [theme]);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/auth");
  };

  const initial = user?.username ? user.username.charAt(0).toUpperCase() : "U";

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "--";

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Page Header */}
      <PageHeader
        title="User Profile"
        description="View your PromptLab account information, activity statistics, and preferences."
        badge={
          <Badge variant="success" className="gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Active Account</span>
          </Badge>
        }
      />

      {/* Profile Banner Card */}
      <Card className="border-border/80 bg-gradient-to-br from-card via-card to-muted/30 overflow-hidden shadow-sm">
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 justify-between">
            <div className="flex items-center gap-5">
              <Avatar className="h-20 w-20 bg-primary/10 text-primary border-2 border-primary/20 shadow-md">
                <AvatarFallback className="font-bold text-2xl text-primary">
                  {initial}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-1">
                {userLoading ? (
                  <>
                    <Skeleton className="h-7 w-40" />
                    <Skeleton className="h-4 w-52" />
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                        {user?.username}
                      </h2>
                      <Badge variant="outline" className="font-mono text-xs">
                        User #{user?.id}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5" />
                      <span>{user?.email}</span>
                    </p>
                  </>
                )}
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/20 gap-1.5 self-end sm:self-auto"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Account Details & Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2">
        {/* Account Details */}
        <Card className="bg-card/90 border-border/80">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-semibold">Account Information</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Verified identity details from the backend authentication service.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 pt-2">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border text-xs">
              <span className="text-muted-foreground flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>Username</span>
              </span>
              <span className="font-semibold text-foreground">{user?.username || "--"}</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border text-xs">
              <span className="text-muted-foreground flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>Email Address</span>
              </span>
              <span className="font-medium text-foreground">{user?.email || "--"}</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border text-xs">
              <span className="text-muted-foreground flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-muted-foreground" />
                <span>User Identifier</span>
              </span>
              <span className="font-mono text-foreground font-medium">#{user?.id}</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border text-xs">
              <span className="text-muted-foreground flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Member Since</span>
              </span>
              <span className="text-foreground">{memberSince}</span>
            </div>
          </CardContent>
        </Card>

        {/* Workspace Summary */}
        <Card className="bg-card/90 border-border/80 flex flex-col justify-between">
          <div>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-blue-500" />
                <CardTitle className="text-base font-semibold">Workspace Overview</CardTitle>
              </div>
              <CardDescription className="text-xs">
                Your current active workspaces and evaluation assets.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-left space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
                    <FolderKanban className="h-4 w-4" />
                    <span>Projects</span>
                  </div>
                  <div className="text-2xl font-bold font-mono text-foreground">
                    {projects?.length ?? 0}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-left space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-purple-600 dark:text-purple-400">
                    <Sparkles className="h-4 w-4" />
                    <span>Status</span>
                  </div>
                  <div className="text-sm font-semibold text-foreground pt-1">
                    Full Access
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Button asChild variant="outline" size="sm" className="w-full justify-center text-xs">
                  <Link to="/projects">
                    <span>Manage Workspaces & Projects</span>
                  </Link>
                </Button>
              </div>
            </CardContent>
          </div>
        </Card>
      </div>

      {/* Theme & Appearance Card */}
      <Card className="bg-card/90 border-border/80">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-purple-500" />
            <CardTitle className="text-base font-semibold">Appearance & Theme</CardTitle>
          </div>
          <CardDescription className="text-xs">
            Switch between light, dark, or system appearance modes.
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
  );
}
