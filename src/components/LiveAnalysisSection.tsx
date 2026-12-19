import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Calculator,
  ImagePlus,
  Lock,
  Pencil,
  Plus,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  clearStoredOwnerDigest,
  getStoredOwnerDigest,
  storeOwnerDigest,
  verifyOwnerPin,
} from '../lib/ownerPin';
import {
  db,
  handleFirestoreError,
  MAX_CHART_IMAGE_LEN,
  MAX_NOTES_LEN,
  MAX_PAIR_LEN,
  MAX_PRICE_LEN,
  MAX_RESULT_LEN,
  OperationType,
  VALID_SIDES,
  VALID_STATUSES,
} from '../lib/firebase';
import {
  AnalysisSide,
  AnalysisStatus,
  AssetCategory,
  TradingAnalysis,
} from '../types/trading';
import { SAMPLE_CHART_IMAGE } from '../data/coursePayload';
import {
  compressChartImage,
  computeSetupMetrics,
  getPairCategory,
  INSTRUMENTS,
} from '../utils/forexMath';

interface LiveAnalysisSectionProps {
  onLoadIntoCalculator: (analysis: TradingAnalysis) => void;
}

type SideFilter = 'All' | AnalysisSide;
type CategoryFilter = 'All' | AssetCategory;

const PAIR_GROUPS = [
  'Forex Majors',
  'Forex Crosses',
  'Metals & Commodities',
  'Crypto',
] as const;

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

export function LiveAnalysisSection({ onLoadIntoCalculator }: LiveAnalysisSectionProps) {
  const [analyses, setAnalyses] = useState<TradingAnalysis[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [filterSide, setFilterSide] = useState<SideFilter>('All');
  const [filterCategory, setFilterCategory] = useState<CategoryFilter>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Owner PIN-only gate & studio form state (no Google Sign-In)
  const [ownerDigest, setOwnerDigest] = useState<string | null>(() => getStoredOwnerDigest());
  const [ownerPinInput, setOwnerPinInput] = useState('');
  const [pinChecking, setPinChecking] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [ownerExpanded, setOwnerExpanded] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);
  const [pairSelect, setPairSelect] = useState('EUR/USD');
  const [customPair, setCustomPair] = useState('');
  const [side, setSide] = useState<AnalysisSide>('Buy');
  const [status, setStatus] = useState<AnalysisStatus>('Analysis ready');
  const [entry, setEntry] = useState('');
  const [stop, setStop] = useState('');
  const [target, setTarget] = useState('');
  const [result, setResult] = useState('');
  const [notes, setNotes] = useState('');
  const [chartImage, setChartImage] = useState('');
  const [formMsg, setFormMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const pinUnlocked = Boolean(ownerDigest);
  const activePair = pairSelect === '__CUSTOM__' ? customPair.trim().toUpperCase() : pairSelect;

  const groupedPairs = useMemo(() => {
    return PAIR_GROUPS.map((groupName) => ({
      groupName,
      items: INSTRUMENTS.filter((item) => item.group === groupName),
    }));
  }, []);

  useEffect(() => {
    const analysesRef = collection(db, 'analyses');
    const q = query(analysesRef, where('isPublished', '==', true), limit(50));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: TradingAnalysis[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          return {
            id: snap.id,
            pair: String(data.pair || ''),
            side: (VALID_SIDES.includes(data.side) ? data.side : 'Wait') as AnalysisSide,
            status: (VALID_STATUSES.includes(data.status)
              ? data.status
              : 'Analysis ready') as AnalysisStatus,
            entry: String(data.entry || ''),
            stop: String(data.stop || ''),
            target: String(data.target || ''),
            result: String(data.result || ''),
            notes: String(data.notes || ''),
            chartImage: String(data.chartImage || ''),
            isPublished: Boolean(data.isPublished),
            authorId: String(data.authorId || 'owner'),
            createdAtIso: timestampToIso(data.createdAt),
            updatedAtIso: timestampToIso(data.updatedAt),
          };
        });
        docs.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
        setAnalyses(docs);
        setLoadingFeed(false);
      },
      (error) => {
        setLoadingFeed(false);
        handleFirestoreError(error, OperationType.LIST, 'analyses');
      }
    );

    return unsubscribe;
  }, []);

  const displayAnalyses = useMemo(() => {
    return analyses.filter((item) => {
      const sideMatch = filterSide === 'All' || item.side === filterSide;
      const catMatch =
        filterCategory === 'All' || getPairCategory(item.pair) === filterCategory;
      return sideMatch && catMatch;
    });
  }, [analyses, filterSide, filterCategory]);

  const draftMetrics = useMemo(() => {
    if (!activePair) return null;
    return computeSetupMetrics(activePair, side, entry, stop, target);
  }, [activePair, side, entry, stop, target]);

  const resetForm = () => {
    setEditId(null);
    setPairSelect('EUR/USD');
    setCustomPair('');
    setSide('Buy');
    setStatus('Analysis ready');
    setEntry('');
    setStop('');
    setTarget('');
    setResult('');
    setNotes('');
    setChartImage('');
  };

  const handleUnlockPin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = ownerPinInput.trim();
    if (!/^\d{4}$/.test(cleaned)) {
      setPinError('Enter exactly 4 digits.');
      return;
    }
    setPinChecking(true);
    setPinError(null);
    const { valid, digest } = await verifyOwnerPin(cleaned);
    setPinChecking(false);
    if (!valid || !digest) {
      setPinError('Wrong PIN.');
      return;
    }
    storeOwnerDigest(digest);
    setOwnerDigest(digest);
    setOwnerPinInput('');
    setOwnerExpanded(true);
  };

  const handleLockDesk = () => {
    clearStoredOwnerDigest();
    setOwnerDigest(null);
    setOwnerExpanded(false);
    setFormMsg(null);
    resetForm();
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormMsg('Compressing chart image…');
    try {
      const compressed = await compressChartImage(file);
      setChartImage(compressed);
      setFormMsg('Chart screenshot ready.');
    } catch (err) {
      setFormMsg(err instanceof Error ? err.message : 'Could not process image.');
    }
  };

  const handleSubmitAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerDigest) return;

    const cleanPair = activePair.slice(0, MAX_PAIR_LEN);
    if (cleanPair.length < 3) {
      setFormMsg('Select or enter a valid instrument pair (e.g. EUR/USD or BTC/USD).');
      return;
    }

    const cleanEntry = entry.trim().slice(0, MAX_PRICE_LEN);
    const cleanStop = stop.trim().slice(0, MAX_PRICE_LEN);
    const cleanTarget = target.trim().slice(0, MAX_PRICE_LEN);
    const cleanResult = result.trim().slice(0, MAX_RESULT_LEN);
    const cleanNotes = notes.trim().slice(0, MAX_NOTES_LEN);
    const cleanChart = chartImage.trim().slice(0, MAX_CHART_IMAGE_LEN);

    setSubmitting(true);
    setFormMsg(editId ? 'Saving changes…' : 'Publishing analysis…');

    try {
      const targetId = editId || `a${Date.now()}`;
      const path = `analyses/${targetId}`;
      const batch = writeBatch(db);

      batch.set(doc(db, 'ownerProofs', targetId), {
        digest: ownerDigest,
        ts: serverTimestamp(),
      });

      if (editId) {
        batch.update(doc(db, 'analyses', targetId), {
          pair: cleanPair,
          side,
          status,
          entry: cleanEntry,
          stop: cleanStop,
          target: cleanTarget,
          result: cleanResult,
          notes: cleanNotes,
          chartImage: cleanChart,
          isPublished: true,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(doc(db, 'analyses', targetId), {
          pair: cleanPair,
          side,
          status,
          entry: cleanEntry,
          stop: cleanStop,
          target: cleanTarget,
          result: cleanResult,
          notes: cleanNotes,
          chartImage: cleanChart,
          isPublished: true,
          authorId: 'owner',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(
          err,
          editId ? OperationType.UPDATE : OperationType.CREATE,
          path
        );
      }

      setFormMsg(editId ? 'Analysis updated.' : 'Live trading post published.');
      resetForm();
    } catch (error) {
      setFormMsg(error instanceof Error ? error.message : 'Unable to save analysis.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (item: TradingAnalysis) => {
    setEditId(item.id);
    const known = INSTRUMENTS.find(
      (i) => i.pairName.toUpperCase() === item.pair.trim().toUpperCase()
    );
    if (known) {
      setPairSelect(known.pairName);
      setCustomPair('');
    } else {
      setPairSelect('__CUSTOM__');
      setCustomPair(item.pair);
    }
    setSide(item.side);
    setStatus(item.status);
    setEntry(item.entry);
    setStop(item.stop);
    setTarget(item.target);
    setResult(item.result);
    setNotes(item.notes);
    setChartImage(item.chartImage);
    setOwnerExpanded(true);
    setFormMsg(`Editing ${item.pair}`);
    document.getElementById('owner-studio')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (item: TradingAnalysis) => {
    if (!ownerDigest || item.isSample) return;
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'ownerProofs', item.id), {
        digest: ownerDigest,
        ts: serverTimestamp(),
      });
      batch.delete(doc(db, 'analyses', item.id));
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `analyses/${item.id}`);
    }
  };

  return (
    <section id="live" className="py-14 sm:py-16 border-b border-[#1f3d4d] bg-[#091c27]">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#f4f6f5]">
              Live trading analysis
            </h2>
            <div className="w-12 h-[3px] bg-[#c9a24b] rounded-sm mt-2.5" />
            <p className="text-[#93aab4] mt-3 max-w-[58ch]">
              Finished forex, metals, and crypto trade setups posted daily, newest first.
            </p>
          </div>

          {/* Interactive Category & Direction Filter Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter setups by market"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0f2836] border border-[#1f3d4d]"
            >
              {(['All', 'Forex', 'Crypto', 'Metals'] as CategoryFilter[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterCategory === cat
                      ? 'bg-[#1f3d4d] text-[#f4f6f5]'
                      : 'text-[#93aab4] hover:text-[#f4f6f5]'
                  }`}
                >
                  {cat === 'All' ? 'All Markets' : cat}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Filter setups by direction"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0f2836] border border-[#1f3d4d]"
            >
              {(['All', 'Buy', 'Sell', 'Wait'] as SideFilter[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterSide(tab)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterSide === tab
                      ? 'bg-[#c9a24b] text-[#0e2a3a]'
                      : 'text-[#93aab4] hover:text-[#f4f6f5]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Feed Content */}
        {loadingFeed ? (
          <div className="rounded-2xl border border-[#1f3d4d] bg-[#0f2836] p-8 text-sm text-[#93aab4]">
            Loading published trading analysis…
          </div>
        ) : displayAnalyses.length === 0 ? (
          <div className="rounded-2xl border border-[#1f3d4d] bg-[#0f2836] p-8 text-sm text-[#93aab4]">
            {analyses.length === 0
              ? 'Today’s analysis will appear here once it is posted.'
              : 'No setups match your current market/direction filter yet.'}
          </div>
        ) : (
          <div className="grid gap-5" aria-live="polite">
            {displayAnalyses.map((item) => {
              const metrics = computeSetupMetrics(
                item.pair,
                item.side,
                item.entry,
                item.stop,
                item.target
              );
              const category = getPairCategory(item.pair);
              const isResultGain = /^[+]/.test(item.result);
              const isResultLoss = /^[-−]/.test(item.result);

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#1f3d4d] bg-[#0f2836] p-6 sm:p-7"
                >
                  {/* Clean Header without pill sandwiches */}
                  <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-[#1f3d4d]">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="font-display font-bold text-2xl text-[#f4f6f5]">
                        {item.pair}
                      </h3>
                      <span className="text-xs font-medium text-[#93aab4]">{category}</span>
                      <span aria-hidden="true" className="text-[#5b7886]">
                        &middot;
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-sm font-semibold ${
                          item.side === 'Buy'
                            ? 'text-[#35c28f]'
                            : item.side === 'Sell'
                              ? 'text-[#ef6f64]'
                              : 'text-[#d9b25c]'
                        }`}
                      >
                        {item.side === 'Buy' && <ArrowUpRight className="w-4 h-4" />}
                        {item.side === 'Sell' && <ArrowDownRight className="w-4 h-4" />}
                        {item.side}
                      </span>
                      <span aria-hidden="true" className="text-[#5b7886]">
                        &middot;
                      </span>
                      <span className="text-sm text-[#b5c7cf]">{item.status}</span>
                      {item.isSample && (
                        <>
                          <span aria-hidden="true" className="text-[#5b7886]">
                            &middot;
                          </span>
                          <span className="text-xs text-[#93aab4]">Featured setup</span>
                        </>
                      )}
                    </div>

                    <time
                      dateTime={item.createdAtIso}
                      className="text-xs text-[#93aab4] font-mono tabular-nums"
                    >
                      {new Date(item.createdAtIso).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </time>
                  </div>

                  {/* Entry / Stop / Target Grid */}
                  <div className="grid grid-cols-3 divide-x divide-[#1f3d4d] my-5">
                    <div className="pr-2.5 sm:pr-4 min-w-0">
                      <span className="block text-xs text-[#93aab4] mb-1">Entry</span>
                      <span className="block font-mono tabular-nums text-base sm:text-xl font-semibold text-[#f4f6f5] break-all">
                        {item.entry || '—'}
                      </span>
                    </div>
                    <div className="px-2.5 sm:px-4 min-w-0">
                      <span className="block text-xs text-[#93aab4] mb-1">Stop loss</span>
                      <span className="block font-mono tabular-nums text-base sm:text-xl font-semibold text-[#ef6f64] break-all">
                        {item.stop || '—'}
                      </span>
                    </div>
                    <div className="pl-2.5 sm:pl-4 min-w-0">
                      <span className="block text-xs text-[#93aab4] mb-1">Target</span>
                      <span className="block font-mono tabular-nums text-base sm:text-xl font-semibold text-[#35c28f] break-all">
                        {item.target || '—'}
                      </span>
                    </div>
                  </div>

                  {/* Pip / Point Risk & Reward-to-Risk Line */}
                  {metrics && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-mono tabular-nums text-[#b5c7cf] pb-4 border-b border-[#1f3d4d]/70">
                      <span>Risk: {metrics.riskLabel}</span>
                      {metrics.stopWarning ? (
                        <span className="inline-flex items-center gap-1.5 text-[#ef6f64] font-sans font-medium">
                          <AlertCircle className="w-4 h-4" />
                          Check the stop side
                        </span>
                      ) : (
                        <>
                          {metrics.rewardLabel && (
                            <>
                              <span aria-hidden="true" className="text-[#5b7886]">
                                &middot;
                              </span>
                              <span>Reward: {metrics.rewardLabel}</span>
                            </>
                          )}
                          {metrics.rrLabel && (
                            <>
                              <span aria-hidden="true" className="text-[#5b7886]">
                                &middot;
                              </span>
                              <span className="text-[#d9b25c] font-semibold">
                                R:R {metrics.rrLabel}
                              </span>
                            </>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {/* Outcome Result if closed */}
                  {item.result && (
                    <p
                      className={`mt-4 text-sm font-semibold ${
                        isResultGain
                          ? 'text-[#35c28f]'
                          : isResultLoss
                            ? 'text-[#ef6f64]'
                            : 'text-[#eaf0ef]'
                      }`}
                    >
                      Outcome: {item.result}
                    </p>
                  )}

                  {/* Analysis Notes */}
                  {item.notes && (
                    <p className="mt-4 text-sm sm:text-base text-[#d2dde1] whitespace-pre-wrap max-w-[70ch] leading-relaxed">
                      {item.notes}
                    </p>
                  )}

                  {/* Optional Chart Screenshot */}
                  {item.chartImage && !failedImages[item.id] && (
                    <div className="mt-5 rounded-xl overflow-hidden border border-[#1f3d4d] bg-[#071721]">
                      <img
                        src={item.chartImage}
                        alt={`Price action chart for ${item.pair}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full max-h-[420px] object-contain"
                      />
                    </div>
                  )}

                  {/* Card Action Bar */}
                  <div className="mt-5 pt-4 border-t border-[#1f3d4d]/60 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onLoadIntoCalculator(item)}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-[#d9b25c] hover:text-[#f4f6f5] transition-colors cursor-pointer"
                    >
                      <Calculator className="w-4 h-4" />
                      Load levels into risk calculator
                    </button>

                    {pinUnlocked && !item.isSample && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#28506a] text-xs font-medium text-[#eaf0ef] hover:border-[#c9a24b] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#28506a] text-xs font-medium text-[#ef6f64] hover:border-[#ef6f64] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Owner Publishing Desk (PIN-only) */}
        <div
          id="owner-studio"
          className="mt-10 rounded-2xl border border-[#1f3d4d] bg-[#0f2836]/70 p-5 sm:p-6"
        >
          {!pinUnlocked ? (
            <div>
              <div className="flex items-center gap-2 text-[#d9b25c] mb-1">
                <Lock className="w-4 h-4" />
                <h3 className="font-display font-bold text-lg text-[#f4f6f5]">
                  Trader publishing desk
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#93aab4]">
                Enter your 4-digit owner PIN to post forex and crypto live trading setups.
              </p>
              <form
                onSubmit={handleUnlockPin}
                className="mt-4 flex flex-wrap items-center gap-3"
              >
                <label htmlFor="owner-desk-pin" className="sr-only">
                  Owner 4-digit PIN
                </label>
                <input
                  id="owner-desk-pin"
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]{4}"
                  maxLength={4}
                  autoComplete="off"
                  placeholder="••••"
                  required
                  value={ownerPinInput}
                  onChange={(e) =>
                    setOwnerPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))
                  }
                  className="w-32 px-3.5 py-2.5 rounded-lg border border-[#28506a] bg-[#091c27] text-center font-mono text-base tracking-[0.35em] text-[#f4f6f5]"
                />
                <button
                  type="submit"
                  disabled={pinChecking}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#c9a24b] text-[#0e2a3a] text-sm font-semibold hover:bg-[#d9b25c] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Unlock className="w-4 h-4" />
                  {pinChecking ? 'Checking…' : 'Unlock desk'}
                </button>
              </form>
              {pinError && (
                <p role="status" className="mt-2.5 text-xs font-medium text-[#ef6f64]">
                  {pinError}
                </p>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-bold text-lg text-[#f4f6f5]">
                    Trader publishing desk
                  </h3>
                  <p className="text-xs sm:text-sm text-[#93aab4] mt-0.5">
                    Desk unlocked. Post live forex pair, metal, or crypto analyses directly to the
                    public feed.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setOwnerExpanded((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#c9a24b] text-[#0e2a3a] text-sm font-semibold hover:bg-[#d9b25c] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {ownerExpanded
                      ? 'Hide Editor'
                      : editId
                        ? 'Edit Setup'
                        : 'New Analysis'}
                  </button>
                  <button
                    type="button"
                    onClick={handleLockDesk}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#28506a] text-sm font-medium text-[#93aab4] hover:text-[#d9b25c] transition-colors cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    Lock
                  </button>
                </div>
              </div>

              {ownerExpanded && (
                <form
                  onSubmit={handleSubmitAnalysis}
                  className="mt-6 pt-6 border-t border-[#1f3d4d] grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  <label className="grid gap-1.5 text-xs font-medium text-[#93aab4]">
                    Forex / Crypto Pair
                    <select
                      value={pairSelect}
                      onChange={(e) => setPairSelect(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm text-[#f4f6f5]"
                    >
                      {groupedPairs.map((group) => (
                        <optgroup key={group.groupName} label={group.groupName}>
                          {group.items.map((inst) => (
                            <option key={inst.key} value={inst.pairName}>
                              {inst.label}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                      <option value="__CUSTOM__">Custom pair…</option>
                    </select>
                  </label>

                  {pairSelect === '__CUSTOM__' && (
                    <label className="grid gap-1.5 text-xs font-medium text-[#93aab4]">
                      Custom Pair Symbol
                      <input
                        type="text"
                        required
                        maxLength={MAX_PAIR_LEN}
                        placeholder="SUI/USD or EUR/TRY"
                        value={customPair}
                        onChange={(e) => setCustomPair(e.target.value)}
                        className="px-3 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm text-[#f4f6f5]"
                      />
                    </label>
                  )}

                  <label className="grid gap-1.5 text-xs font-medium text-[#93aab4]">
                    Direction
                    <select
                      value={side}
                      onChange={(e) => setSide(e.target.value as AnalysisSide)}
                      className="px-3 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm text-[#f4f6f5]"
                    >
                      {VALID_SIDES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="grid gap-1.5 text-xs font-medium text-[#93aab4]">
                    Status
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as AnalysisStatus)}
                      className="px-3 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm text-[#f4f6f5]"
                    >
                      {VALID_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="grid gap-1.5 text-xs font-medium text-[#93aab4]">
                    Entry price
                    <input
                      type="text"
                      maxLength={MAX_PRICE_LEN}
                      placeholder="1.08720 or 94500"
                      value={entry}
                      onChange={(e) => setEntry(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm font-mono tabular-nums text-[#f4f6f5]"
                    />
                  </label>

                  <label className="grid gap-1.5 text-xs font-medium text-[#93aab4]">
                    Stop loss
                    <input
                      type="text"
                      maxLength={MAX_PRICE_LEN}
                      placeholder="1.08800 or 93900"
                      value={stop}
                      onChange={(e) => setStop(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm font-mono tabular-nums text-[#f4f6f5]"
                    />
                  </label>

                  <label className="grid gap-1.5 text-xs font-medium text-[#93aab4]">
                    Target
                    <input
                      type="text"
                      maxLength={MAX_PRICE_LEN}
                      placeholder="1.08450 or 96000"
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm font-mono tabular-nums text-[#f4f6f5]"
                    />
                  </label>

                  <label className="sm:col-span-3 grid gap-1.5 text-xs font-medium text-[#93aab4]">
                    Result (optional, e.g. +1.8R)
                    <input
                      type="text"
                      maxLength={MAX_RESULT_LEN}
                      placeholder="+1.8R"
                      value={result}
                      onChange={(e) => setResult(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm text-[#f4f6f5]"
                    />
                  </label>

                  {draftMetrics && (
                    <div className="sm:col-span-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-[#b5c7cf] bg-[#091c27] border border-[#1f3d4d] rounded-lg px-3.5 py-2.5">
                      <span>Preview Risk: {draftMetrics.riskLabel}</span>
                      {draftMetrics.stopWarning ? (
                        <span className="text-[#ef6f64] font-sans font-medium">
                          Stop is on the wrong side for {side}
                        </span>
                      ) : (
                        <>
                          {draftMetrics.rewardLabel && (
                            <span>Reward: {draftMetrics.rewardLabel}</span>
                          )}
                          {draftMetrics.rrLabel && (
                            <span className="text-[#d9b25c] font-semibold">
                              R:R {draftMetrics.rrLabel}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  <label className="sm:col-span-3 grid gap-1.5 text-xs font-medium text-[#93aab4]">
                    Analysis notes
                    <textarea
                      rows={4}
                      maxLength={MAX_NOTES_LEN}
                      placeholder="Explain the market structure, session timing, and lot size guidance..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-[#1f3d4d] bg-[#091c27] text-sm text-[#f4f6f5]"
                    />
                  </label>

                  <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-4 pt-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#28506a] bg-[#091c27] text-xs font-medium text-[#eaf0ef] hover:border-[#c9a24b] cursor-pointer">
                        <ImagePlus className="w-4 h-4 text-[#d9b25c]" />
                        Upload chart screenshot
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileChange}
                          className="sr-only"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setChartImage(SAMPLE_CHART_IMAGE)}
                        className="text-xs font-medium text-[#93aab4] hover:text-[#d9b25c] transition-colors cursor-pointer"
                      >
                        Use sample chart
                      </button>
                      {chartImage && (
                        <button
                          type="button"
                          onClick={() => setChartImage('')}
                          className="text-xs font-medium text-[#ef6f64] hover:underline cursor-pointer"
                        >
                          Remove chart
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      {editId && (
                        <button
                          type="button"
                          onClick={resetForm}
                          className="px-4 py-2 rounded-lg border border-[#28506a] text-sm font-medium text-[#93aab4] hover:text-[#f4f6f5] cursor-pointer"
                        >
                          Cancel Edit
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-5 py-2.5 rounded-lg bg-[#c9a24b] text-[#0e2a3a] text-sm font-semibold hover:bg-[#d9b25c] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {editId ? 'Save Changes' : 'Post Analysis'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {formMsg && (
                <p role="status" className="mt-3 text-xs font-medium text-[#d9b25c]">
                  {formMsg}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
