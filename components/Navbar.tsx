"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import ThemeToggle from "@/components/ThemeToggle";

export const NAV_LINKS = [
  { href: "/", label: "Solve" },
  { href: "/scramble", label: "Scramble" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-neutral-200 bg-neutral-50 px-5 dark:border-white/[0.07] dark:bg-[#101010] sm:px-8">
      <div className="flex items-center gap-6 sm:gap-10">
        <Link href="/" className="flex items-center gap-3">
          <div className="grid size-8 grid-cols-2 gap-[3px] rounded-md bg-neutral-200 p-[5px] dark:bg-white/[0.08]">
            <span className="rounded-[2px] bg-neutral-900 dark:bg-white" />
            <span className="rounded-[2px] bg-neutral-500 dark:bg-white/40" />
            <span className="rounded-[2px] bg-neutral-500 dark:bg-white/40" />
            <span className="rounded-[2px] bg-neutral-900 dark:bg-white" />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold tracking-tight text-neutral-950 dark:text-white">
              Rubik&apos;s Solver
            </p>
            <p className="text-[10px] tracking-[0.12em] text-neutral-500 uppercase">
              Cube toolkit
            </p>
          </div>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition ${active
                  ? "bg-neutral-200 text-neutral-950 dark:bg-white/[0.08] dark:text-white"
                  : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-white/[0.05] dark:hover:text-white"
                  }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <ThemeToggle />
    </header>
  );
}
