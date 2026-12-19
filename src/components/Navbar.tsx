import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

const CREST_SRC = '/src/assets/images/academy_crest_logo_1797596283706.jpg';

const NAV_LINKS = [
  { href: '#live', label: 'Live Analysis' },
  { href: '#calc', label: 'Calculator' },
  { href: '#courses', label: 'Course' },
];

export function Navbar() {
  const [imgFailed, setImgFailed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#071721]/95 backdrop-blur-md border-b border-[#1f3d4d]">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-6 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 group"
          aria-label="Key of Forex Academy home"
        >
          {!imgFailed ? (
            <img
              src={CREST_SRC}
              alt="Key of Forex Academy crest"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-10 w-10 rounded-lg object-cover border border-[#28506a] shrink-0"
            />
          ) : (
            <span
              aria-hidden="true"
              className="h-10 w-10 rounded-lg bg-[#0f2836] border border-[#c9a24b]/50 flex items-center justify-center font-display font-extrabold text-[#d9b25c] text-base shrink-0"
            >
              KF
            </span>
          )}
          <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-[#f4f6f5]">
            Key of Forex <span className="text-[#d9b25c]">Academy</span>
          </span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#b5c7cf]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#f4f6f5] hover:underline underline-offset-4 decoration-[#c9a24b] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary CTA + mobile drawer toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#live"
            className="hidden sm:inline-flex items-center justify-center bg-[#c9a24b] text-[#0e2a3a] font-semibold text-sm px-4 py-2 rounded-lg hover:bg-[#d9b25c] transition-colors whitespace-nowrap shrink-0"
          >
            Today&rsquo;s Setup
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#28506a] text-[#eaf0ef] hover:border-[#c9a24b] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#1f3d4d] bg-[#071721] px-5 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-[#cbd8dd] hover:text-[#f4f6f5] py-2 border-b border-[#1f3d4d]/60 last:border-b-0"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#live"
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex items-center justify-center bg-[#c9a24b] text-[#0e2a3a] font-semibold text-sm px-4 py-2.5 rounded-lg"
            >
              See Today&rsquo;s Setup
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
