"use client";

import { useState } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

const NAV_ITEMS = [
  { label: "Bikes", href: "#bikes" },
  { label: "Compare", href: "#compare" },
  { label: "Calculators", href: "#calculators" },
  { label: "EV & BaaS", href: "#ev-baas" },
  { label: "Reviews", href: "#reviews" },
  { label: "Pricing", href: "#pricing" },
] as const;

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
      <div className="mx-auto max-w-[1120px]">
        <nav
          aria-label="Primary navigation"
          className="overflow-hidden rounded-[14px] border border-black/[0.08] bg-white/80 shadow-[0_8px_32px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-xl transition-colors duration-200 dark:border-white/[0.08] dark:bg-[#121212]/75 dark:shadow-[0_8px_32px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)]"
        >
          {/* Top Bar Row */}
          <div className="flex h-[54px] items-center justify-between px-4 sm:px-5">
            {/* Left: Brand Logo */}
            <a
              href="#"
              aria-label="Next Bikers Home"
              className="flex shrink-0 items-center transition-opacity duration-150 hover:opacity-90"
            >
              <Image
                src="/brand/light_theme_logo_nextbikers.svg"
                alt="Next Bikers"
                width={149}
                height={20}
                priority
                className="block h-5 w-auto dark:hidden"
              />
              <Image
                src="/brand/dark_theme_logo_nextbikers.svg"
                alt="Next Bikers"
                width={149}
                height={20}
                priority
                className="hidden h-5 w-auto dark:block"
              />
            </a>

            {/* Center: Static Navigation Options (Desktop) */}
            <ul className="hidden items-center gap-1 md:flex">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="inline-flex h-8 items-center rounded-lg px-3 text-[13px] font-medium whitespace-nowrap text-neutral-600 transition-colors duration-150 hover:bg-black/[0.05] hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-white/[0.05] dark:hover:text-neutral-100"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            {/* Right: Actions (Desktop) */}
            <div className="hidden shrink-0 items-center gap-2 md:flex">
              <ThemeToggle />
              <a
                href="#sign-in"
                className="inline-flex h-8 items-center rounded-lg px-3 text-[13px] font-medium whitespace-nowrap text-neutral-600 transition-colors duration-150 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-neutral-100"
              >
                Sign in
              </a>
              <a
                href="#get-started"
                className="inline-flex h-8 items-center rounded-lg bg-neutral-950 px-3.5 text-[13px] font-medium whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-colors duration-150 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] dark:hover:bg-white"
              >
                Get Started
              </a>
            </div>

            {/* Mobile Controls */}
            <div className="flex items-center gap-2 md:hidden">
              <ThemeToggle />
              <button
                type="button"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-menu"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/[0.08] bg-black/[0.03] text-neutral-700 transition-colors duration-150 hover:bg-black/[0.07] hover:text-neutral-950 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-neutral-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Expandable Section (inside the same navbar container) */}
          <div
            id="mobile-nav-menu"
            aria-hidden={!mobileMenuOpen}
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
              mobileMenuOpen
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden">
              <div className="border-t border-black/[0.08] px-3 pt-2 pb-3 dark:border-white/[0.08]">
                <ul className="flex flex-col gap-0.5">
                  {NAV_ITEMS.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        tabIndex={mobileMenuOpen ? 0 : -1}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex h-10 items-center rounded-lg px-3 text-[14px] font-medium text-neutral-700 transition-colors duration-150 hover:bg-black/[0.05] hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>

                <div className="mt-2.5 flex flex-col gap-2 border-t border-black/[0.08] pt-2.5 dark:border-white/[0.08]">
                  <a
                    href="#sign-in"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-10 items-center justify-center rounded-lg border border-black/[0.08] bg-black/[0.03] text-[14px] font-medium text-neutral-800 transition-colors duration-150 hover:bg-black/[0.07] hover:text-neutral-950 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-neutral-200 dark:hover:bg-white/[0.07] dark:hover:text-white"
                  >
                    Sign in
                  </a>
                  <a
                    href="#get-started"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-10 items-center justify-center rounded-lg bg-neutral-950 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
                  >
                    Get Started
                  </a>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
