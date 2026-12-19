import { AnalysisSide, AssetCategory, InstrumentKey } from '../types/trading';

export interface SetupMetrics {
  riskLabel: string;
  rewardLabel: string | null;
  rrLabel: string | null;
  stopWarning: boolean;
}

export interface InstrumentOption {
  key: InstrumentKey;
  label: string;
  pairName: string;
  category: AssetCategory;
  group: 'Forex Majors' | 'Forex Crosses' | 'Metals & Commodities' | 'Crypto';
  quoteType: 'usdq' | 'jpy' | 'usd_base' | 'cross' | 'gold' | 'silver' | 'crypto';
  contractUnits: number;
  defaultEntry: string;
  defaultStop: string;
  defaultTarget: string;
}

export const INSTRUMENTS: InstrumentOption[] = [
  // Forex Majors
  { key: 'eurusd', label: 'EUR/USD', pairName: 'EUR/USD', category: 'Forex', group: 'Forex Majors', quoteType: 'usdq', contractUnits: 100000, defaultEntry: '1.0850', defaultStop: '1.0830', defaultTarget: '1.0890' },
  { key: 'gbpusd', label: 'GBP/USD', pairName: 'GBP/USD', category: 'Forex', group: 'Forex Majors', quoteType: 'usdq', contractUnits: 100000, defaultEntry: '1.2650', defaultStop: '1.2625', defaultTarget: '1.2700' },
  { key: 'audusd', label: 'AUD/USD', pairName: 'AUD/USD', category: 'Forex', group: 'Forex Majors', quoteType: 'usdq', contractUnits: 100000, defaultEntry: '0.6540', defaultStop: '0.6520', defaultTarget: '0.6580' },
  { key: 'nzdusd', label: 'NZD/USD', pairName: 'NZD/USD', category: 'Forex', group: 'Forex Majors', quoteType: 'usdq', contractUnits: 100000, defaultEntry: '0.5920', defaultStop: '0.5900', defaultTarget: '0.5960' },
  { key: 'usdjpy', label: 'USD/JPY', pairName: 'USD/JPY', category: 'Forex', group: 'Forex Majors', quoteType: 'jpy', contractUnits: 100000, defaultEntry: '153.40', defaultStop: '153.10', defaultTarget: '154.00' },
  { key: 'usdcad', label: 'USD/CAD', pairName: 'USD/CAD', category: 'Forex', group: 'Forex Majors', quoteType: 'usd_base', contractUnits: 100000, defaultEntry: '1.3920', defaultStop: '1.3895', defaultTarget: '1.3970' },
  { key: 'usdchf', label: 'USD/CHF', pairName: 'USD/CHF', category: 'Forex', group: 'Forex Majors', quoteType: 'usd_base', contractUnits: 100000, defaultEntry: '0.8840', defaultStop: '0.8820', defaultTarget: '0.8880' },

  // Forex Crosses
  { key: 'eurgbp', label: 'EUR/GBP', pairName: 'EUR/GBP', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '0.8340', defaultStop: '0.8320', defaultTarget: '0.8380' },
  { key: 'eurjpy', label: 'EUR/JPY', pairName: 'EUR/JPY', category: 'Forex', group: 'Forex Crosses', quoteType: 'jpy', contractUnits: 100000, defaultEntry: '162.50', defaultStop: '162.10', defaultTarget: '163.30' },
  { key: 'euraud', label: 'EUR/AUD', pairName: 'EUR/AUD', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '1.6520', defaultStop: '1.6480', defaultTarget: '1.6600' },
  { key: 'eurcad', label: 'EUR/CAD', pairName: 'EUR/CAD', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '1.5040', defaultStop: '1.5005', defaultTarget: '1.5110' },
  { key: 'eurchf', label: 'EUR/CHF', pairName: 'EUR/CHF', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '0.9410', defaultStop: '0.9385', defaultTarget: '0.9460' },
  { key: 'eurnzd', label: 'EUR/NZD', pairName: 'EUR/NZD', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '1.8120', defaultStop: '1.8075', defaultTarget: '1.8210' },
  { key: 'gbpjpy', label: 'GBP/JPY', pairName: 'GBP/JPY', category: 'Forex', group: 'Forex Crosses', quoteType: 'jpy', contractUnits: 100000, defaultEntry: '194.20', defaultStop: '193.70', defaultTarget: '195.20' },
  { key: 'gbpaud', label: 'GBP/AUD', pairName: 'GBP/AUD', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '1.9640', defaultStop: '1.9590', defaultTarget: '1.9740' },
  { key: 'gbpcad', label: 'GBP/CAD', pairName: 'GBP/CAD', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '1.7820', defaultStop: '1.7780', defaultTarget: '1.7900' },
  { key: 'gbpchf', label: 'GBP/CHF', pairName: 'GBP/CHF', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '1.1240', defaultStop: '1.1210', defaultTarget: '1.1300' },
  { key: 'gbpnzd', label: 'GBP/NZD', pairName: 'GBP/NZD', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '2.1520', defaultStop: '2.1460', defaultTarget: '2.1640' },
  { key: 'audjpy', label: 'AUD/JPY', pairName: 'AUD/JPY', category: 'Forex', group: 'Forex Crosses', quoteType: 'jpy', contractUnits: 100000, defaultEntry: '99.40', defaultStop: '99.05', defaultTarget: '100.10' },
  { key: 'audcad', label: 'AUD/CAD', pairName: 'AUD/CAD', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '0.9080', defaultStop: '0.9055', defaultTarget: '0.9130' },
  { key: 'audchf', label: 'AUD/CHF', pairName: 'AUD/CHF', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '0.5780', defaultStop: '0.5760', defaultTarget: '0.5820' },
  { key: 'audnzd', label: 'AUD/NZD', pairName: 'AUD/NZD', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '1.1020', defaultStop: '1.0995', defaultTarget: '1.1070' },
  { key: 'nzdjpy', label: 'NZD/JPY', pairName: 'NZD/JPY', category: 'Forex', group: 'Forex Crosses', quoteType: 'jpy', contractUnits: 100000, defaultEntry: '90.20', defaultStop: '89.90', defaultTarget: '90.80' },
  { key: 'nzdcad', label: 'NZD/CAD', pairName: 'NZD/CAD', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '0.8240', defaultStop: '0.8215', defaultTarget: '0.8290' },
  { key: 'nzdchf', label: 'NZD/CHF', pairName: 'NZD/CHF', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '0.5240', defaultStop: '0.5220', defaultTarget: '0.5280' },
  { key: 'cadjpy', label: 'CAD/JPY', pairName: 'CAD/JPY', category: 'Forex', group: 'Forex Crosses', quoteType: 'jpy', contractUnits: 100000, defaultEntry: '109.50', defaultStop: '109.15', defaultTarget: '110.20' },
  { key: 'cadchf', label: 'CAD/CHF', pairName: 'CAD/CHF', category: 'Forex', group: 'Forex Crosses', quoteType: 'cross', contractUnits: 100000, defaultEntry: '0.6350', defaultStop: '0.6330', defaultTarget: '0.6390' },
  { key: 'chfjpy', label: 'CHF/JPY', pairName: 'CHF/JPY', category: 'Forex', group: 'Forex Crosses', quoteType: 'jpy', contractUnits: 100000, defaultEntry: '172.40', defaultStop: '171.95', defaultTarget: '173.30' },

  // Metals & Commodities
  { key: 'xauusd', label: 'Gold (XAU/USD)', pairName: 'XAU/USD', category: 'Metals', group: 'Metals & Commodities', quoteType: 'gold', contractUnits: 100, defaultEntry: '2640.00', defaultStop: '2632.00', defaultTarget: '2656.00' },
  { key: 'xagusd', label: 'Silver (XAG/USD)', pairName: 'XAG/USD', category: 'Metals', group: 'Metals & Commodities', quoteType: 'silver', contractUnits: 5000, defaultEntry: '30.50', defaultStop: '30.20', defaultTarget: '31.10' },

  // Crypto Pairs
  { key: 'btcusd', label: 'Bitcoin (BTC/USD)', pairName: 'BTC/USD', category: 'Crypto', group: 'Crypto', quoteType: 'crypto', contractUnits: 1, defaultEntry: '94500', defaultStop: '93900', defaultTarget: '95700' },
  { key: 'ethusd', label: 'Ethereum (ETH/USD)', pairName: 'ETH/USD', category: 'Crypto', group: 'Crypto', quoteType: 'crypto', contractUnits: 1, defaultEntry: '3320', defaultStop: '3270', defaultTarget: '3420' },
  { key: 'solusd', label: 'Solana (SOL/USD)', pairName: 'SOL/USD', category: 'Crypto', group: 'Crypto', quoteType: 'crypto', contractUnits: 1, defaultEntry: '188.00', defaultStop: '183.00', defaultTarget: '198.00' },
  { key: 'xrpusd', label: 'XRP (XRP/USD)', pairName: 'XRP/USD', category: 'Crypto', group: 'Crypto', quoteType: 'crypto', contractUnits: 1, defaultEntry: '2.150', defaultStop: '2.080', defaultTarget: '2.290' },
  { key: 'bnbusd', label: 'BNB (BNB/USD)', pairName: 'BNB/USD', category: 'Crypto', group: 'Crypto', quoteType: 'crypto', contractUnits: 1, defaultEntry: '645.00', defaultStop: '635.00', defaultTarget: '665.00' },
  { key: 'adausd', label: 'Cardano (ADA/USD)', pairName: 'ADA/USD', category: 'Crypto', group: 'Crypto', quoteType: 'crypto', contractUnits: 1, defaultEntry: '0.920', defaultStop: '0.890', defaultTarget: '0.980' },
  { key: 'dogeusd', label: 'Dogecoin (DOGE/USD)', pairName: 'DOGE/USD', category: 'Crypto', group: 'Crypto', quoteType: 'crypto', contractUnits: 1, defaultEntry: '0.320', defaultStop: '0.305', defaultTarget: '0.350' },
  { key: 'ltcusd', label: 'Litecoin (LTC/USD)', pairName: 'LTC/USD', category: 'Crypto', group: 'Crypto', quoteType: 'crypto', contractUnits: 1, defaultEntry: '104.00', defaultStop: '101.00', defaultTarget: '110.00' },
  { key: 'avaxusd', label: 'Avalanche (AVAX/USD)', pairName: 'AVAX/USD', category: 'Crypto', group: 'Crypto', quoteType: 'crypto', contractUnits: 1, defaultEntry: '36.50', defaultStop: '35.20', defaultTarget: '39.10' },
  { key: 'linkusd', label: 'Chainlink (LINK/USD)', pairName: 'LINK/USD', category: 'Crypto', group: 'Crypto', quoteType: 'crypto', contractUnits: 1, defaultEntry: '22.40', defaultStop: '21.60', defaultTarget: '24.00' },
  { key: 'dotusd', label: 'Polkadot (DOT/USD)', pairName: 'DOT/USD', category: 'Crypto', group: 'Crypto', quoteType: 'crypto', contractUnits: 1, defaultEntry: '7.40', defaultStop: '7.10', defaultTarget: '8.00' },
  { key: 'tonusd', label: 'Toncoin (TON/USD)', pairName: 'TON/USD', category: 'Crypto', group: 'Crypto', quoteType: 'crypto', contractUnits: 1, defaultEntry: '5.50', defaultStop: '5.25', defaultTarget: '6.00' },
];

const CRYPTO_PREFIXES = new Set([
  'BTC', 'ETH', 'SOL', 'XRP', 'BNB', 'ADA', 'DOGE', 'LTC', 'AVAX', 'LINK', 'DOT', 'TON',
  'MATIC', 'POL', 'SUI', 'NEAR', 'ARB', 'OP', 'SHIB', 'PEPE', 'UNI', 'ATOM', 'TRX',
]);

const FOREX_CODES = new Set(['EUR', 'GBP', 'USD', 'JPY', 'CHF', 'CAD', 'AUD', 'NZD']);

export function getPairCategory(pair: string): AssetCategory {
  const upper = pair.trim().toUpperCase();
  const base = upper.split('/')[0] || '';
  if (upper.startsWith('XAU') || upper.startsWith('XAG') || upper.includes('OIL')) {
    return 'Metals';
  }
  if (CRYPTO_PREFIXES.has(base) || upper.includes('USDT')) {
    return 'Crypto';
  }
  if (FOREX_CODES.has(base)) {
    return 'Forex';
  }
  return 'Crypto';
}

function formatDistanceLabel(dist: number, category: AssetCategory, pair: string): string {
  if (category === 'Forex') {
    const pip = /JPY$/.test(pair.toUpperCase()) ? 0.01 : 0.0001;
    return `${(dist / pip).toFixed(1)} pips`;
  }
  if (dist >= 10) return `$${dist.toFixed(2)}`;
  if (dist >= 0.1) return `$${dist.toFixed(3)}`;
  return `$${dist.toFixed(4)}`;
}

export function computeSetupMetrics(
  pair: string,
  side: AnalysisSide,
  entryStr: string,
  stopStr: string,
  targetStr: string
): SetupMetrics | null {
  const entry = parseFloat(entryStr);
  const stop = parseFloat(stopStr);
  const target = parseFloat(targetStr);

  if (!Number.isFinite(entry) || !Number.isFinite(stop) || entry === stop) {
    return null;
  }

  const category = getPairCategory(pair);
  const riskDist = Math.abs(entry - stop);
  const riskLabel = formatDistanceLabel(riskDist, category, pair);

  const stopValid =
    side === 'Buy' ? stop < entry : side === 'Sell' ? stop > entry : true;

  if (!stopValid) {
    return {
      riskLabel,
      rewardLabel: null,
      rrLabel: null,
      stopWarning: true,
    };
  }

  let rewardLabel: string | null = null;
  let rrLabel: string | null = null;

  if (Number.isFinite(target)) {
    const rewardDist = Math.abs(target - entry);
    const targetValid =
      side === 'Buy' ? target > entry : side === 'Sell' ? target < entry : true;
    if (targetValid) {
      rewardLabel = formatDistanceLabel(rewardDist, category, pair);
      rrLabel = `1:${(rewardDist / riskDist).toFixed(2)}`;
    }
  }

  return {
    riskLabel,
    rewardLabel,
    rrLabel,
    stopWarning: false,
  };
}

export interface CalculatorResult {
  lotsText: string;
  lossText: string;
  winText: string;
  rrText: string;
  contractNote: string;
}

export function calculateRiskPosition(
  instrumentKey: InstrumentKey,
  riskStr: string,
  entryStr: string,
  stopStr: string,
  targetStr: string
): CalculatorResult {
  const inst = INSTRUMENTS.find((i) => i.key === instrumentKey) ?? INSTRUMENTS[0];
  const risk = parseFloat(riskStr);
  const entry = parseFloat(entryStr);
  const stop = parseFloat(stopStr);
  const target = parseFloat(targetStr);

  let per = 100000;
  if (inst.quoteType === 'jpy') {
    per = inst.pairName.startsWith('USD/') ? 100000 / entry : 100000 / 153;
  } else if (inst.quoteType === 'usd_base') {
    per = 100000 / entry;
  } else if (inst.quoteType === 'cross') {
    per = 100000;
  } else if (inst.quoteType === 'gold') {
    per = 100;
  } else if (inst.quoteType === 'silver') {
    per = 5000;
  } else if (inst.quoteType === 'crypto') {
    per = 1;
  }

  const dist = Math.abs(entry - stop);
  const valid = risk > 0 && entry > 0 && stop > 0 && dist > 0 && Number.isFinite(per);
  const lots = valid ? Math.floor((risk / (dist * per)) * 100 + 1e-6) / 100 : 0;

  const contractNote =
    inst.category === 'Crypto'
      ? `Assumes 1 coin/unit per 1.00 lot for ${inst.pairName}.`
      : inst.category === 'Metals'
        ? `Assumes ${inst.contractUnits.toLocaleString()} oz per 1.00 lot for ${inst.pairName}.`
        : inst.quoteType === 'cross'
          ? `Assumes 100,000 units per 1.00 lot (cross quote normalized to USD).`
          : `Assumes 100,000 units per 1.00 lot for ${inst.pairName}.`;

  if (!valid || lots <= 0) {
    return {
      lotsText: valid ? 'Below 0.01 lot' : '—',
      lossText: '—',
      winText: '—',
      rrText: '—',
      contractNote,
    };
  }

  const formatMoney = (n: number) =>
    n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const loss = lots * dist * per;
  const hasTarget = Number.isFinite(target) && target > 0;

  return {
    lotsText: `${lots.toFixed(2)} lots`,
    lossText: `$${formatMoney(loss)}`,
    winText: hasTarget ? `$${formatMoney(lots * Math.abs(target - entry) * per)}` : '—',
    rrText: hasTarget ? `1 : ${(Math.abs(target - entry) / dist).toFixed(2)}` : '—',
    contractNote,
  };
}

export function pairToInstrumentKey(pair: string): InstrumentKey {
  const normalized = pair.trim().toUpperCase();
  const match = INSTRUMENTS.find((i) => i.pairName === normalized);
  return match ? match.key : 'eurusd';
}

export async function compressChartImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxWidth = 1080;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        let dataUrl = canvas.toDataURL('image/webp', 0.78);
        if (dataUrl.length > 220000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.68);
        }
        if (dataUrl.length > 245000) {
          reject(new Error('Chart image is too large even after compression. Try a smaller screenshot.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
