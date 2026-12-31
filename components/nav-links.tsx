"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Search" },
];

export function NavLinks() {
  return <NavList pathname={usePathname()} />;
}

/** Also used as the Suspense fallback, before the pathname is known. */
export function NavList({ pathname }: { pathname?: string }) {
  return (
    <ul className="flex items-center gap-1 sm:gap-2">
      {LINKS.map(({ href, label }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className="inline-flex min-h-10 items-center px-2 text-sm max-[360px]:px-1 text-muted transition-colors hover:text-foreground aria-[current=page]:text-foreground"
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
