import React, { useEffect, useState } from 'react';
import { Clock, Radio } from 'lucide-react';
import { MarketSessionWindow } from '../types/trading';

const HERO_IMAGE_SRC = '/src/assets/images/hero_trading_desk_1797596285799.jpg';

const SESSION_CONFIG: Omit<MarketSessionWindow, 'isOpen'>[] = [
  { name: 'Sydney', startHourUtc: 22, endHourUtc: 7 },
  { name: 'Tokyo', startHourUtc: 0, endHourUtc: 9 },
  { name: 'London', startHourUtc: 8, endHourUtc: 17 },
  { name: 'New York', startHourUtc: 13, endHourUtc: 22 },
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function getMarketSessionState(now: Date) {
  const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60;
  const day = now.getUTCDay();
  const marketClosedForWeekend =
    day === 6 || (day === 5 && utcHours >= 22) || (day === 0 && utcHours < 22);

  const sessions: MarketSessionWindow[] = SESSION_CONFIG.map((s) => {
    const inWindow =
      s.startHourUtc < s.endHourUtc
        ? utcHours >= s.startHourUtc && utcHours < s.endHourUtc
        : utcHours >= s.startHourUtc || utcHours < s.endHourUtc;
    return {
      ...s,
      isOpen: !marketClosedForWeekend && inWindow,
    };
  });

  return { marketClosedForWeekend, sessions };
}

function getLiveCountdownState(now: Date) {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const d = now.getUTCDate();
  const dow = now.getUTCDay();
  const start = Date.UTC(y, m, d, 13);
  const end = Date.UTC(y, m, d, 15);
  const t = now.getTime();
  const isWeekday = dow > 0 && dow < 6;

  let isLive = false;
  let remainingSec = 0;

  if (isWeekday && t >= start && t < end) {
    isLive = true;
    remainingSec = Math.max(0, Math.floor((end - t) / 1000));
  } else {
    const nextStart = new Date(start);
    if (!(isWeekday && t < start)) {
      nextStart.setUTCDate(nextStart.getUTCDate() + 1);
    }
    while (nextStart.getUTCDay() === 0 || nextStart.getUTCDay() === 6) {
      nextStart.setUTCDate(nextStart.getUTCDate() + 1);
    }
    remainingSec = Math.max(0, Math.floor((nextStart.getTime() - t) / 1000));
  }

  const hours = pad2(Math.floor(remainingSec / 3600));
  const mins = pad2(Math.floor(remainingSec / 60) % 60);
  const secs = pad2(remainingSec % 60);

  const localStartTime = new Date(Date.UTC(y, m, d, 13)).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    isLive,
    countdown: `${hours}:${mins}:${secs}`,
    localStartTime,
  };
}

export function HeroAndSessions() {
  const [now, setNow] = useState<Date>(() => new Date());
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const { marketClosedForWeekend, sessions } = getMarketSessionState(now);
  const { isLive, countdown, localStartTime } = getLiveCountdownState(now);

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#1f3d4d] bg-gradient-to-b from-[#071721] to-[#0a2231]"
    >
      {/* Subtle ambient navy/brass atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(880px_380px_at_88%_-8%,rgba(201,162,75,0.16),transparent_60%),radial-gradient(640px_320px_at_-5%_30%,rgba(53,194,143,0.06),transparent_60%)]"
      />

      <div className="relative max-w-[1140px] mx-auto px-5 sm:px-6 pt-8 pb-12 lg:py-12">
        {/* Market Sessions Strip */}
        <div aria-label="Forex market sessions" className="mb-10">
          <p className="text-xs font-medium tracking-wide text-[#93aab4] mb-3">
            {marketClosedForWeekend
              ? 'Forex market closed for the weekend (reopens Sunday 22:00 UTC)'
              : 'Forex market sessions · Typical hours in UTC'}
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {sessions.map((sess) => (
              <div
                key={sess.name}
                className={`rounded-xl px-4 py-3 border transition-colors ${
                  sess.isOpen
                    ? 'border-[#35c28f]/60 bg-[#35c28f]/10 text-[#d6f5e8]'
                    : 'border-[#28506a] bg-[#0f2836]/80 text-[#93aab4]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-[#f4f6f5]">{sess.name}</span>
                  <span
                    className={`text-xs font-medium ${
                      sess.isOpen ? 'text-[#35c28f]' : 'text-[#93aab4]'
                    }`}
                  >
                    {sess.isOpen ? 'Open' : 'Closed'}
                  </span>
                </div>
                <div className="font-mono tabular-nums text-xs mt-1 text-[#b5c7cf]">
                  {pad2(sess.startHourUtc)}:00&ndash;{pad2(sess.endHourUtc)}:00 UTC
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2-Column Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div>
              <h1 className="font-display font-extrabold text-[clamp(2.2rem,4.3vw,3.5rem)] leading-[1.1] text-[#f4f6f5] text-balance max-w-2xl">
                Real forex analysis, shared every trading day.
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#c5d3d8] max-w-[50ch] leading-relaxed">
                After each analysis is finished, we publish the complete setup here: the pair,
                the entry, the stop, the target, and the exact reasoning behind them.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#live"
                  className="inline-flex items-center justify-center bg-[#c9a24b] text-[#0e2a3a] font-semibold text-base px-6 py-3 rounded-lg hover:bg-[#d9b25c] transition-colors whitespace-nowrap"
                >
                  See Today&rsquo;s Analysis
                </a>
                <a
                  href="#courses"
                  className="inline-flex items-center justify-center border border-[#5b7886] text-[#f4f6f5] font-medium text-base px-6 py-3 rounded-lg hover:border-[#c9a24b] hover:text-[#d9b25c] transition-colors whitespace-nowrap"
                >
                  Strategy Course
                </a>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#a9bcc4]">
                <span>Daily session, Mon&ndash;Fri</span>
                <span aria-hidden="true" className="text-[#5b7886]">
                  &middot;
                </span>
                <span>Every trade logged</span>
                <span aria-hidden="true" className="text-[#5b7886]">
                  &middot;
                </span>
                <span>London&ndash;New York overlap</span>
              </div>
            </div>

            {/* Live Session Countdown Panel */}
            <div
              className={`rounded-2xl border p-5 sm:p-6 ${
                isLive
                  ? 'border-[#35c28f]/60 bg-[#0f2836]'
                  : 'border-[#28506a] bg-[#0f2836]/90'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    {isLive ? (
                      <>
                        <Radio className="w-4 h-4 text-[#35c28f]" />
                        <span className="text-[#35c28f]">Live session in progress</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-4 h-4 text-[#d9b25c]" />
                        <span className="text-[#d9b25c]">Next live session in</span>
                      </>
                    )}
                  </div>
                  <div className="font-mono tabular-nums text-3xl sm:text-4xl font-semibold text-[#f4f6f5] mt-1.5 tracking-tight">
                    {countdown}
                  </div>
                </div>
                <div className="text-sm text-[#a9bcc4] max-w-[26ch]">
                  Daily session: <span className="text-[#eaf0ef] font-medium">13:00&ndash;15:00 UTC</span>,
                  Mon&ndash;Fri. Starts at{' '}
                  <span className="text-[#eaf0ef] font-mono tabular-nums">{localStartTime}</span>{' '}
                  your local time.
                </div>
              </div>
            </div>
          </div>

          {/* Right Column Editorial Trading Desk Image */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[280px] rounded-2xl overflow-hidden border border-[#28506a] bg-[#0f2836]">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE_SRC}
                  alt="Trading desk displaying live currency candlestick chart under a warm brass lamp"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0f2836] to-[#071721]">
                  <span className="font-display text-2xl font-bold text-[#d9b25c]">
                    Key of Forex Academy
                  </span>
                  <span className="mt-2 text-sm text-[#93aab4]">
                    Structured daily market analysis and disciplined risk management
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#071721]/90 via-[#071721]/25 to-transparent"
              />
              <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6">
                <p className="text-xs font-medium text-[#d9b25c]">
                  London&ndash;New York Overlap
                </p>
                <p className="mt-1 text-sm text-[#eaf0ef] font-medium">
                  Precision levels before execution. Accuracy over speed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
