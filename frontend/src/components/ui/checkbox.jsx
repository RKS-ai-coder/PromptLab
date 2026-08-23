import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const Checkbox = React.forwardRef(({ className, checked, onCheckedChange, disabled, ...props }, ref) => {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      ref={ref}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled && onCheckedChange) {
          onCheckedChange(!checked);
        }
      }}
      className={cn(
        "peer h-4 w-4 shrink-0 rounded border border-primary ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center transition-colors",
        checked
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-transparent border-input hover:border-primary/50",
        className
      )}
      {...props}
    >
      {checked && <Check className="h-3 w-3 text-current stroke-[3]" />}
    </button>
  );
});
Checkbox.displayName = "Checkbox";

export { Checkbox };
