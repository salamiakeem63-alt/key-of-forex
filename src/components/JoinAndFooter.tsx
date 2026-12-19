import React from 'react';
import { MessageCircle } from 'lucide-react';

export function JoinAndFooter() {
  return (
    <footer className="border-t border-[#1f3d4d] bg-[#071721] py-10">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-6 text-xs sm:text-sm text-[#93aab4] space-y-4">
        <p className="leading-relaxed max-w-[85ch]">
          <strong className="text-[#eaf0ef]">Risk warning:</strong> Trading forex and leveraged
          products carries a high risk of loss and is not suitable for everyone. Content on Key of
          Forex Academy is for education only and is not financial advice. Past results do not
          guarantee future results. Never trade money you can&rsquo;t afford to lose.
        </p>
        <div className="pt-2 border-t border-[#1f3d4d]/70 flex flex-wrap items-center justify-between gap-4">
          <span>&copy; 2026 Key of Forex Academy</span>
          <a
            href="https://wa.me/2348149962245"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#d9b25c] hover:underline"
          >
            <MessageCircle className="w-4 h-4" />
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </footer>
  );
}
