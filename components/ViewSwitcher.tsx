"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const VIEWS = [
  { href: "/", label: "Prototype" },
  { href: "/case-study", label: "Case study" },
  { href: "/design-system", label: "Design system" },
  { href: "/docs", label: "Docs" },
] as const;

/** Sits outside the product UI. Its height is --switcher-h in globals.css. */
export function ViewSwitcher() {
  const pathname = usePathname();
  return (
    <div className="sticky top-0 z-40 flex h-(--switcher-h) items-center justify-center bg-[#111827] px-4 md:justify-between">
      <p className="hidden text-[12.5px] text-[#D1D5DB] md:block md:w-64">
        Workflow Tags for appse ai
      </p>
      <nav aria-label="Switch view" className="flex rounded-md bg-[#374151] p-0.5">
        {VIEWS.map(({ href, label }) => {
          const active =
            href === "/docs"
              ? pathname === "/docs" || pathname.startsWith("/docs/")
              : pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex h-7 items-center rounded-[5px] whitespace-nowrap px-3 text-[12.5px] font-medium focus-visible:outline-white ${
                active ? "bg-white text-[#111827]" : "text-[#E5E7EB] hover:text-white"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <p className="hidden text-right text-[12.5px] text-[#D1D5DB] md:block md:w-64">
        Shubham Sah
      </p>
    </div>
  );
}
