import { Link } from "react-router-dom";
import { Sparkles, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import UserMenu from "./UserMenu";
import ThemeToggle from "@/components/common/ThemeToggle";

export default function Navbar({ mobileMenuOpen, onToggleMobileMenu }) {
  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-border/80 bg-background/80 px-4 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-3">
        {/* Mobile menu trigger */}
        <Button
          variant="ghost"
          size="icon-sm"
          className="lg:hidden text-muted-foreground hover:text-foreground"
          onClick={onToggleMobileMenu}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>

        {/* Brand Link */}
        <Link
          to="/dashboard"
          className="flex items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg pr-2"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold shadow-sm ring-1 ring-primary/20">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-heading text-lg font-bold tracking-tight text-foreground leading-none">
              PromptLab
            </span>
            <span className="text-[10px] text-muted-foreground font-medium hidden sm:block mt-0.5">
              LLM Evaluation Platform
            </span>
          </div>
        </Link>
      </div>

      {/* Topbar Right Section */}
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <div className="h-4 w-px bg-border hidden sm:block" />
        <UserMenu />
      </div>
    </header>
  );
}
