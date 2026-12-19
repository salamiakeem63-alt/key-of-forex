import React, { useState } from 'react';
import { ChevronDown, Lock, MessageCircle, Unlock } from 'lucide-react';
import { decryptCourseModules } from '../data/coursePayload';
import { CourseModule } from '../types/trading';

const WHATSAPP_PIN_URL =
  'https://wa.me/2348149962245?text=Hello%2C%20I%20would%20like%20to%20request%20the%20PIN%20for%20the%20Market%20Solving%20Strategy%20Course.';

export function CourseSection() {
  const [pin, setPin] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);
  const [modules, setModules] = useState<CourseModule[] | null>(null);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pin.trim();
    if (!/^\d{4}$/.test(trimmed)) {
      setStatusMsg('Enter exactly 4 digits.');
      return;
    }
    setUnlocking(true);
    setStatusMsg('Verifying PIN…');
    try {
      const decrypted = await decryptCourseModules(trimmed);
      setModules(decrypted);
      setStatusMsg(null);
      setPin('');
    } catch {
      setStatusMsg('Incorrect PIN. Request a valid student PIN on WhatsApp.');
    } finally {
      setUnlocking(false);
    }
  };

  const handleLock = () => {
    setModules(null);
    setStatusMsg(null);
    setPin('');
  };

  return (
    <section id="courses" className="py-14 sm:py-16 border-b border-[#1f3d4d] bg-[#091c27]">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#f4f6f5]">
              Market Solving Strategy Course
            </h2>
            <div className="w-12 h-[3px] bg-[#c9a24b] rounded-sm mt-2.5" />
            <p className="text-[#93aab4] mt-3 max-w-[64ch]">
              A structured curriculum taking you from foundational mechanics to solving live price
              action. 3 modules, 22 lessons: Forex Foundations, Price Action Method, and Risk and
              Psychology.
            </p>
          </div>

          {modules && (
            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#28506a] text-xs font-medium text-[#93aab4] hover:text-[#f4f6f5] hover:border-[#c9a24b] transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Lock course
            </button>
          )}
        </div>

        {!modules ? (
          <div className="rounded-2xl border border-[#1f3d4d] bg-[#0f2836] p-6 sm:p-8">
            <div className="flex items-center gap-2.5 text-[#d9b25c] mb-2">
              <Lock className="w-5 h-5" />
              <h3 className="font-display font-bold text-xl text-[#f4f6f5]">
                Enter your 4-digit student PIN
              </h3>
            </div>
            <p className="text-sm text-[#93aab4] max-w-[60ch]">
              The full curriculum is reserved for registered students. Request your access PIN on
              WhatsApp, then enter it below to decrypt the lessons.
            </p>

            <form
              onSubmit={handleUnlock}
              className="mt-5 flex flex-wrap items-center gap-3"
            >
              <label htmlFor="course-pin" className="sr-only">
                4-digit PIN
              </label>
              <input
                id="course-pin"
                type="password"
                inputMode="numeric"
                pattern="[0-9]{4}"
                maxLength={4}
                autoComplete="off"
                placeholder="••••"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="w-32 px-4 py-3 rounded-lg border border-[#28506a] bg-[#091c27] text-center font-mono text-lg tracking-[0.35em] text-[#f4f6f5]"
              />
              <button
                type="submit"
                disabled={unlocking}
                className="inline-flex items-center gap-2 bg-[#c9a24b] text-[#0e2a3a] font-semibold text-sm px-5 py-3 rounded-lg hover:bg-[#d9b25c] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Unlock className="w-4 h-4" />
                Open course
              </button>
              <a
                href={WHATSAPP_PIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25d366] text-[#0b2b1a] font-semibold text-sm px-5 py-3 rounded-lg hover:brightness-105 transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                Request PIN on WhatsApp
              </a>
            </form>

            {statusMsg && (
              <p role="status" className="mt-3 text-xs font-medium text-[#d9b25c]">
                {statusMsg}
              </p>
            )}
          </div>
        ) : (
          <div className="grid gap-4">
            {modules.map((mod, idx) => (
              <details
                key={mod.title}
                open={idx === 0}
                className="group rounded-2xl border border-[#1f3d4d] bg-[#0f2836] overflow-hidden"
              >
                <summary className="cursor-pointer list-none px-6 py-5 flex items-center justify-between gap-4 hover:bg-[#123142] transition-colors">
                  <div>
                    <h3 className="font-display font-bold text-xl text-[#f4f6f5]">
                      {mod.title}
                    </h3>
                    {mod.subtitle && (
                      <p className="text-sm text-[#93aab4] mt-1">{mod.subtitle}</p>
                    )}
                  </div>
                  <ChevronDown className="w-5 h-5 text-[#d9b25c] shrink-0 transition-transform duration-200 group-open:rotate-180" />
                </summary>

                <ol className="px-6 pb-6 divide-y divide-[#1f3d4d]">
                  {mod.steps.map((step, sIdx) => (
                    <li
                      key={`${mod.title}-${sIdx}`}
                      className="pt-5 pb-4 first:pt-4 last:pb-0 grid grid-cols-[2.25rem_1fr] gap-x-3"
                    >
                      <span className="font-display font-extrabold text-lg text-[#d9b25c] tabular-nums">
                        {String(sIdx + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <h4 className="font-semibold text-base text-[#f4f6f5]">
                          {step.title}
                        </h4>
                        {step.paragraphs.map((para, pIdx) => (
                          <p
                            key={pIdx}
                            className="mt-1.5 text-sm sm:text-base text-[#cbd8dd] max-w-[68ch] leading-relaxed"
                          >
                            {para}
                          </p>
                        ))}
                        {step.example && (
                          <p className="mt-2 text-sm text-[#93aab4] max-w-[68ch]">
                            <span className="font-semibold text-[#d9b25c]">Example: </span>
                            {step.example.replace(/^Example:\s*/i, '')}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </details>
            ))}
          </div>
        )}

        <p className="mt-5 text-xs text-[#93aab4]">
          Lessons are for education only and are not financial advice. Examples use rounded figures
          and pip values vary by broker and account currency.
        </p>
      </div>
    </section>
  );
}
