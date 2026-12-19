import React, { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { InstrumentKey } from '../types/trading';
import {
  calculateRiskPosition,
  INSTRUMENTS,
  pairToInstrumentKey,
} from '../utils/forexMath';

interface RiskCalculatorProps {
  prefillSignal: {
    pair: string;
    entry: string;
    stop: string;
    target: string;
    nonce: number;
  } | null;
}

const GROUPS = [
  'Forex Majors',
  'Forex Crosses',
  'Metals & Commodities',
  'Crypto',
] as const;

export function RiskCalculator({ prefillSignal }: RiskCalculatorProps) {
  const [instrument, setInstrument] = useState<InstrumentKey>('eurusd');
  const [riskAmount, setRiskAmount] = useState('10');
  const [entryPrice, setEntryPrice] = useState('1.0850');
  const [stopPrice, setStopPrice] = useState('1.0830');
  const [targetPrice, setTargetPrice] = useState('1.0890');

  useEffect(() => {
    if (!prefillSignal) return;
    const key = pairToInstrumentKey(prefillSignal.pair);
    setInstrument(key);
    if (prefillSignal.entry) setEntryPrice(prefillSignal.entry);
    if (prefillSignal.stop) setStopPrice(prefillSignal.stop);
    if (prefillSignal.target) setTargetPrice(prefillSignal.target);
  }, [prefillSignal]);

  const groupedInstruments = useMemo(() => {
    return GROUPS.map((groupName) => ({
      groupName,
      items: INSTRUMENTS.filter((item) => item.group === groupName),
    }));
  }, []);

  const handleInstrumentChange = (nextKey: InstrumentKey) => {
    setInstrument(nextKey);
    const meta = INSTRUMENTS.find((i) => i.key === nextKey);
    if (meta) {
      setEntryPrice(meta.defaultEntry);
      setStopPrice(meta.defaultStop);
      setTargetPrice(meta.defaultTarget);
    }
  };

  const handleReset = () => {
    const meta = INSTRUMENTS.find((i) => i.key === instrument) ?? INSTRUMENTS[0];
    setRiskAmount('10');
    setEntryPrice(meta.defaultEntry);
    setStopPrice(meta.defaultStop);
    setTargetPrice(meta.defaultTarget);
  };

  const result = calculateRiskPosition(
    instrument,
    riskAmount,
    entryPrice,
    stopPrice,
    targetPrice
  );

  return (
    <section id="calc" className="py-14 sm:py-16 border-b border-[#1f3d4d] bg-[#091c27]">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#f4f6f5]">
              Risk calculator
            </h2>
            <div className="w-12 h-[3px] bg-[#c9a24b] rounded-sm mt-2.5" />
            <p className="text-[#93aab4] mt-3 max-w-[58ch]">
              Calculate your exact position size across forex majors, crosses, metals, and crypto
              before entering any trade. An educational sizing tool, not financial advice.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#93aab4] hover:text-[#d9b25c] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset defaults
          </button>
        </div>

        <div className="rounded-2xl border border-[#1f3d4d] bg-[#0f2836] p-6 sm:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <label className="grid gap-1.5 text-xs font-medium text-[#93aab4]">
              Instrument
              <select
                value={instrument}
                onChange={(e) => handleInstrumentChange(e.target.value as InstrumentKey)}
                className="px-3.5 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm text-[#f4f6f5]"
              >
                {groupedInstruments.map((group) => (
                  <optgroup key={group.groupName} label={group.groupName}>
                    {group.items.map((inst) => (
                      <option key={inst.key} value={inst.key}>
                        {inst.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>

            <label className="grid gap-1.5 text-xs font-medium text-[#93aab4]">
              Amount to risk (USD)
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={riskAmount}
                onChange={(e) => setRiskAmount(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm font-mono tabular-nums text-[#f4f6f5]"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-medium text-[#93aab4]">
              Entry price
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm font-mono tabular-nums text-[#f4f6f5]"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-medium text-[#93aab4]">
              Stop loss price
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={stopPrice}
                onChange={(e) => setStopPrice(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm font-mono tabular-nums text-[#f4f6f5]"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-medium text-[#93aab4]">
              Take profit (optional)
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm font-mono tabular-nums text-[#f4f6f5]"
              />
            </label>
          </div>

          <div className="mt-7 pt-6 border-t border-[#1f3d4d] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-[#1f3d4d]">
            <div className="lg:pr-6">
              <span className="block text-xs text-[#93aab4] mb-1">Position size</span>
              <span className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#d9b25c]">
                {result.lotsText}
              </span>
            </div>
            <div className="lg:px-6">
              <span className="block text-xs text-[#93aab4] mb-1">Loss if stop is hit</span>
              <span className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#ef6f64]">
                {result.lossText}
              </span>
            </div>
            <div className="lg:px-6">
              <span className="block text-xs text-[#93aab4] mb-1">Profit at target</span>
              <span className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#35c28f]">
                {result.winText}
              </span>
            </div>
            <div className="lg:pl-6">
              <span className="block text-xs text-[#93aab4] mb-1">Reward : risk</span>
              <span className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#f4f6f5]">
                {result.rrText}
              </span>
            </div>
          </div>

          <p className="mt-6 text-xs text-[#93aab4] leading-relaxed">
            {result.contractNote} Amounts are in US dollars; check your broker&rsquo;s contract
            specifications before placing an order.
          </p>
        </div>
      </div>
    </section>
  );
}
