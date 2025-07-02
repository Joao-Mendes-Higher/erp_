import { cn } from "@/lib/utils";
import React from "react";

const LogoIcon = React.forwardRef<SVGSVGElement, React.SVGProps<SVGSVGElement>>(({ className, ...props }, ref) => (
    <svg
        ref={ref}
        viewBox="0 0 32 32"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        className={cn("h-8 w-8", className)}
        {...props}
    >
        <path d="M10 4C12.6667 10.6667 12.6667 21.3333 10 28L22 16L10 4Z" />
    </svg>
));
LogoIcon.displayName = "LogoIcon";

const Logo = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center gap-2 text-primary font-bold text-2xl", className)} {...props}>
        <LogoIcon />
        <span>Higher</span>
    </div>
));
Logo.displayName = "Logo";

export { Logo, LogoIcon };
