"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const BASE = "/comercial";

const items = [
  { href: `${BASE}/dashboard`, label: "Visão Comercial" },
  { href: `${BASE}/fees`, label: "FeeS / Taxas" },
];

export function CommercialNav() {
  const pathname = usePathname();

  return (
    <nav className="mb-4 flex gap-2">
      {items.map((item) => {
        const active = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium border",
              active
                ? "bg-primary text-primary-foreground"
                : "bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
