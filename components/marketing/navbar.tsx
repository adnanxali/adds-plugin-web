"use client";

import { useState } from "react";
import { navLinks, product } from "./marketing-data";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [notice, setNotice] = useState("");

  function showComingSoon(label: string) {
    setNotice(`${label} will be available in a later phase.`);
    window.setTimeout(() => setNotice(""), 3200);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6 lg:px-8" aria-label="Primary navigation">
        <a className="flex items-center gap-3 rounded-md focus-visible-ring" href="#top" aria-label={`${product.name} home`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-teal-600 text-sm font-bold text-white">TA</span>
          <span className="text-lg font-semibold text-zinc-950">{product.name}</span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a key={link.href} className="text-sm font-medium text-zinc-600 transition hover:text-zinc-950 focus-visible-ring" href={link.href}>
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <button className="rounded-md px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 focus-visible-ring" type="button" onClick={() => showComingSoon("Login")}>
            Login
          </button>
          <a className="rounded-md bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 focus-visible-ring" href="/console">
            Start Advertising
          </a>
        </div>

        <button
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 focus-visible-ring md:hidden"
          type="button"
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsOpen((value) => !value)}
        >
          Menu
        </button>
      </nav>

      {isOpen ? (
        <div id="mobile-navigation" className="border-t border-zinc-200 bg-white px-5 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a key={link.href} className="rounded-md px-2 py-2 text-sm font-medium text-zinc-700 focus-visible-ring" href={link.href} onClick={() => setIsOpen(false)}>
                {link.label}
              </a>
            ))}
            <button className="rounded-md px-2 py-2 text-left text-sm font-medium text-zinc-700 focus-visible-ring" type="button" onClick={() => showComingSoon("Login")}>
              Login
            </button>
            <a className="rounded-md bg-teal-600 px-4 py-2 text-center text-sm font-semibold text-white focus-visible-ring" href="/console" onClick={() => setIsOpen(false)}>
              Start Advertising
            </a>
          </div>
        </div>
      ) : null}

      {notice ? (
        <div className="mx-auto max-w-7xl px-5 pb-3 text-sm text-teal-800 sm:px-6 lg:px-8" role="status" aria-live="polite">
          {notice}
        </div>
      ) : null}
    </header>
  );
}
