import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  FileCode2,
  CheckSquare2,
  Scale,
  BarChart3,
  User,
  Settings,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    name: "Dashboard",
    to: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Projects",
    to: "/projects",
    icon: FolderKanban,
  },
  {
    name: "Prompts",
    to: "/prompts",
    icon: FileCode2,
  },
  {
    name: "Test Cases",
    to: "/test-cases",
    icon: CheckSquare2,
  },
  {
    name: "Rubrics",
    to: "/rubrics",
    icon: Scale,
  },
  {
    name: "Evaluations",
    to: "/evaluations",
    icon: BarChart3,
  },
  {
    name: "Profile",
    to: "/profile",
    icon: User,
  },
  {
    name: "Settings",
    to: "/settings",
    icon: Settings,
  },
];

export default function Sidebar({ onItemClick, className }) {
  return (
    <aside
      className={cn(
        "w-64 border-r border-border bg-sidebar shrink-0 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between",
        className
      )}
    >
      <div className="space-y-6">
        <div className="space-y-1">
          <div className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Platform
          </div>
          <nav className="space-y-1 mt-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onItemClick}
                  className={({ isActive }) =>
                    cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="rounded-xl border border-border/80 bg-card/60 p-3.5 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-1">
          <div className="flex h-5 w-5 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Sparkles className="h-3 w-3" />
          </div>
          <span className="text-xs font-semibold text-foreground">PromptLab</span>
          <span className="ml-auto text-[10px] font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">v0.1.0</span>
        </div>
        <p className="text-[11px] text-muted-foreground leading-snug">
          LLM Prompt Engineering & Evaluation Benchmark Suite
        </p>
      </div>
    </aside>
  );
}
