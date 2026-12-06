import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/ui/BrandMark";

/** Slim header for standalone pages: brand mark back to the site, a breadcrumb, an optional action. */
export function SubpageHeader({ crumbs, action }: { crumbs: { label: string; href?: string }[]; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-4">
        <Link href="/" className="flex min-h-11 items-center gap-3 rounded-full" aria-label="Back to the portfolio">
          <BrandMark size={28} />
        </Link>
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex min-w-0 items-center gap-2 font-mono text-xs text-subtle">
            {crumbs.map((c, i) => (
              <li
                key={c.label}
                className={`min-w-0 items-center gap-2 ${i > 1 && i === crumbs.length - 1 ? "hidden sm:flex" : "flex"}`}
              >
                {i > 0 && <span aria-hidden="true">/</span>}
                {c.href ? (
                  <Link href={c.href} className="hover:text-fg">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="truncate text-muted">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>
      {action}
    </header>
  );
}
