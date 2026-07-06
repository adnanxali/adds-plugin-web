import { navLinks, product } from "./marketing-data";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-950 py-10 text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
        <div className="max-w-sm">
          <p className="text-lg font-semibold">{product.name}</p>
          <p className="mt-3 text-sm leading-6 text-zinc-400">{product.tagline}</p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <p className="text-sm font-semibold">Product</p>
            <div className="mt-3 flex flex-col gap-2">
              {navLinks.map((link) => (
                <a key={link.href} className="text-sm text-zinc-400 transition hover:text-white focus-visible-ring" href={link.href}>
                  {link.label}
                </a>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold">Legal</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-zinc-400">
              <span>Privacy placeholder</span>
              <span>Terms placeholder</span>
            </div>
          </div>
        </div>
      </div>
      <p className="mx-auto mt-8 max-w-7xl px-5 text-sm text-zinc-500 sm:px-6 lg:px-8">
        Copyright 2026 {product.name}. All rights reserved.
      </p>
    </footer>
  );
}
