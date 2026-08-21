import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { LogOut, Settings, User as UserIcon, ChevronDown, ShieldCheck } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

export default function UserMenu() {
  const { logout } = useAuth();
  const { data: user, isLoading } = useCurrentUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/auth");
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2.5">
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="hidden sm:flex flex-col gap-1">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-2.5 w-28" />
        </div>
      </div>
    );
  }

  const initial = user?.username ? user.username.charAt(0).toUpperCase() : "U";

  return (
    <div className="flex items-center gap-1">
      {/* Clickable Avatar and Username linking directly to Profile */}
      <Link
        to="/profile"
        className="flex items-center gap-2.5 rounded-full p-1 sm:px-2 sm:py-1 hover:bg-muted/80 transition-colors border border-transparent hover:border-border/80 group outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title="View My Profile"
      >
        <Avatar className="h-8 w-8 bg-primary/10 text-primary border border-primary/20 group-hover:border-primary/50 transition-colors">
          <AvatarFallback className="font-semibold text-xs text-primary">
            {initial}
          </AvatarFallback>
        </Avatar>
        <div className="hidden md:flex flex-col text-left leading-none">
          <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
            {user?.username || "User"}
          </span>
          <span className="text-[11px] text-muted-foreground mt-0.5 max-w-[120px] truncate">
            {user?.email || ""}
          </span>
        </div>
      </Link>

      {/* Dropdown Menu Trigger for Quick Actions */}
      <DropdownMenu>
        <DropdownMenuTrigger className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ChevronDown className="h-4 w-4" />
          <span className="sr-only">Open user menu</span>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel
            className="font-normal cursor-pointer hover:bg-muted/50 rounded-sm transition-colors"
            onClick={() => navigate("/profile")}
          >
            <div className="flex flex-col space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold leading-none text-foreground">
                  {user?.username || "Account"}
                </p>
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              </div>
              <p className="text-xs leading-none text-muted-foreground truncate">
                {user?.email || ""}
              </p>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => navigate("/profile")}>
            <UserIcon className="mr-2 h-4 w-4 text-primary" />
            <span className="font-medium">My Profile</span>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => navigate("/settings")}>
            <Settings className="mr-2 h-4 w-4" />
            <span>Settings</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            destructive
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>Sign Out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
