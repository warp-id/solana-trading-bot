import { Connection, Keypair, PublicKey, Transaction, VersionedTransaction, clusterApiUrl } from "npm:@solana/web3.js@1.95.8";

const PORT = Number(Deno.env.get("PORT")) || 3000;
const RPC_URL = Deno.env.get("SOLANA_RPC_URL") || clusterApiUrl("mainnet-beta");
const PRIVATE_KEY = Deno.env.get("PRIVATE_KEY");
const JUPITER_API_KEY = Deno.env.get("JUPITER_API_KEY") || "";
const ADMIN_PASS = (Deno.env.get("ADMIN_PASS") || "").trim();
const AUTO_START = Deno.env.get("AUTO_START") === "true";
const TG_TOKEN = Deno.env.get("TG_BOT_TOKEN");
const TG_CHAT = Deno.env.get("TG_CHAT_ID");

const SOL_MINT = "So11111111111111111111111111111111111111112";
const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const SOL_POOL = "58oQChx4yWmvKdwLLZzBi4ChoCc2fqCUWBkwMihLYQo2";
const TOKEN_PROGRAM_ID = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");

const cfg = {
  dexEngine: "JUPITER" as "JUPITER" | "RAYDIUM",
  maxFeeMicroLamports: 35000,
  slippageBps: 100,
  tradeSol: 0.05,           // الحجم الأساسي (أو الحد الأقصى إذا كان الرصيد أقل)
  useDynamicSize: true,     // يحسب حجم الصفقة حسب الرصيد المتاح
  sizePctOfBalance: 25,     // نسبة من رصيد USDC (عند التفعيل)
  dipTrigger: 1.6,
  buyBounce: 0.40,
  cancelDipBounce: 2.2,     // إلغاء مراقبة القاع إذا ارتد بقوة بدون شراء
  rsiMaxBuy: 38,
  rsiPeriod: 14,
  profitTrigger: 2.6,
  trailDrop: 0.45,
  stopLoss: 2.0,
  maxConsecutiveLoss: 2,
  cooldownMinutes: 18,
  maxDailyLoss: 4.0,        // أقصى خسارة يومية بالدولار (تقديري)
  requireUptrend: true,     // يمنع الشراء إذا كان السعر تحت EMA بقوة
  emaTrendGapPct: 0.8,      // أقصى بُعد تحت EMA للسماح بالشراء (%)
  minNetProfitPct: 0.35     // لا يبيع بجني ربح إذا كان الصافي بعد الرسوم أقل من هذا
};

const MIN_FEES = 0.012;
const ROUND_TRIP_FEE_PCT = 0.18;
const MAX_CANDLES = Math.max(50, Math.min(1000, Number(Deno.env.get("MAX_CANDLES")) || 200));
const MAX_MARKERS = 100;
const MAX_LOGS = 120;
const CHART_TIMEFRAMES = [1, 5, 15, 60] as const;
const CHART_RESET_INTERVAL_MS = 60 * 60 * 1000;
const MIN_STRATEGY_CANDLES = 18;
const GECKO_RETRIES = 4;
const GECKO_REQUEST_GAP_MS = 1200;

const JUP_ORDER_API = "https://api.jup.ag/swap/v2/order";
const JUP_EXECUTE_API = "https://api.jup.ag/swap/v2/execute";
const JUP_PRICE_API = ["https://api.jup.ag/price/v3?ids=", SOL_MINT].join("");
const RAY_API = ["https://", "transaction-v1.", "raydium.io"].join("");
const FEE_API = ["https://", "api-v3.", "raydium.io", "/main/auto-fee"].join("");
const TG_API = ["https://", "api.", "telegram.org", "/bot"].join("");
const SCAN_URL = ["https://", "solscan.io", "/tx/"].join("");
const GECKO_OHLCV = (timeframe: "minute" | "hour", aggregate: number) =>
  `https://api.geckoterminal.com/api/v2/networks/solana/pools/${SOL_POOL}/ohlcv/${timeframe}?aggregate=${aggregate}&limit=${MAX_CANDLES}&currency=usd`;

let isTrading = false;
let isPaused = !AUTO_START;
let pos: "SOL" | "USDC" = "USDC";
let lastPrice = 0;
let highPrice = 0;
let lowPrice = 0;
let entryPrice = 0;
let peakProfitPrice = 0;
let currentRSI = 50;
let heldSolAmount = cfg.tradeSol;
let dipActive = false;
let profitTrailActive = false;
let cooldownUntil = 0;
let usdcBal = 100.0;
let solBal = 0.0;
let totalPnL = 0;
let winCount = 0;
let lossCount = 0;
let consecutiveLosses = 0;
let dailyPnL = 0;
let dailyResetAt = startOfUtcDay(Date.now());
let activeSource = "Jupiter";
let lastMonitorLogAt = 0;
let lastMonitorKey = "";

interface Candle { time: number; open: number; high: number; low: number; close: number; }
interface Marker { time: number; type: "BUY" | "SELL"; price: number; }

const logs: string[] = [];
const candles: Candle[] = [];
const markers: Marker[] = [];
const emaLine: number[] = [];
const chartSeries: Record<number, Candle[]> = { 1: candles, 5: [], 15: [], 60: [] };
let lastChartResetAt = Date.now();
let chartResetPending = false;

function startOfUtcDay(ts: number): number {
  const d = new Date(ts);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function ensureDailyReset() {
  const today = startOfUtcDay(Date.now());
  if (today !== dailyResetAt) {
    dailyPnL = 0;
    dailyResetAt = today;
    addLog("📅 تم تصفير الخسارة/الربح اليومي مع بداية يوم جديد (UTC).");
  }
}

const addLog = (m: string) => {
  const t = new Date().toLocaleTimeString("en-US", { hour12: false });
  logs.unshift(`[${t}] ${m}`);
  while (logs.length > MAX_LOGS) logs.pop();
  console.log(m);
};

const notify = async (m: string) => {
  addLog(m);
  if (TG_TOKEN && TG_CHAT) {
    fetch(`${TG_API}${TG_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: TG_CHAT, text: m }),
      signal: AbortSignal.timeout(4000)
    }).catch(() => {});
  }
};

function softLog(key: string, message: string, minIntervalMs = 12000) {
  const now = Date.now();
  if (key === lastMonitorKey && now - lastMonitorLogAt < minIntervalMs) return;
  lastMonitorKey = key;
  lastMonitorLogAt = now;
  addLog(message);
}

function cleanupOldData() {
  for (const series of Object.values(chartSeries)) {
    while (series.length > MAX_CANDLES) series.shift();
  }
  while (emaLine.length > MAX_CANDLES) emaLine.shift();
  while (logs.length > MAX_LOGS) logs.pop();
  const oldestTime = candles.length ? candles[0].time : 0;
  while (markers.length && (markers.length > MAX_MARKERS || markers[0].time < oldestTime)) markers.shift();
}

function clearHourlyChartMemory() {
  cleanupOldData();
  rebuildEMA();
  currentRSI = calcRSI(candles, cfg.rsiPeriod);
  lastChartResetAt = Date.now();
  chartResetPending = false;
  addLog(`🧹 تمت صيانة ذاكرة الرسم؛ الاحتفاظ بآخر ${candles.length} شمعة في RAM دون حفظ على القرص.`);
}

/** Wilder's RSI — أكثر سلاسة من الحساب البسيط */
function calcRSI(data: Candle[], period = 14): number {
  if (data.length <= period) return 50;

  let avgGain = 0;
  let avgLoss = 0;

  for (let i = 1; i <= period; i++) {
    const diff = data[i].close - data[i - 1].close;
    if (diff >= 0) avgGain += diff;
    else avgLoss -= diff;
  }
  avgGain /= period;
  avgLoss /= period;

  for (let i = period + 1; i < data.length; i++) {
    const diff = data[i].close - data[i - 1].close;
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
  }

  if (avgGain === 0 && avgLoss === 0) return 50;
  if (avgLoss === 0) return 100;
  if (avgGain === 0) return 0;
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
}

function hasEnoughStrategyData(): boolean {
  if (candles.length < MIN_STRATEGY_CANDLES + 1) return false;
  const currentBucket = Math.floor(Date.now() / 60000) * 60;
  return candles.filter(c => c.time < currentBucket).length >= MIN_STRATEGY_CANDLES;
}

function calculateEMA(source: Candle[], period = 20): number[] {
  const values: number[] = [];
  const k = 2 / (period + 1);
  for (let i = 0; i < source.length; i++) {
    const close = source[i].close;
    values.push(i === 0 ? close : close * k + values[i - 1] * (1 - k));
  }
  return values;
}

function rebuildEMA() {
  emaLine.length = 0;
  emaLine.push(...calculateEMA(candles, 20));
}

function parseOhlcvRows(rows: unknown): Candle[] {
  if (!Array.isArray(rows)) return [];
  return rows.map((row: any) => ({
    time: Number(row?.[0]), open: Number(row?.[1]), high: Number(row?.[2]),
    low: Number(row?.[3]), close: Number(row?.[4])
  })).filter((c: Candle) =>
    Number.isFinite(c.time) && Number.isFinite(c.open) && Number.isFinite(c.high) &&
    Number.isFinite(c.low) && Number.isFinite(c.close) && c.time > 0 &&
    c.open > 0 && c.high > 0 && c.low > 0 && c.close > 0 &&
    c.high >= Math.max(c.open, c.close) && c.low <= Math.min(c.open, c.close)
  ).sort((a: Candle, b: Candle) => a.time - b.time)
    .filter((c: Candle, i: number, all: Candle[]) => i === 0 || c.time !== all[i - 1].time);
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function fetchGeckoHistory(unit: "minute" | "hour", aggregate: number): Promise<Candle[]> {
  let lastError: unknown = "unknown error";
  for (let attempt = 0; attempt < GECKO_RETRIES; attempt++) {
    try {
      const response = await fetch(GECKO_OHLCV(unit, aggregate), {
        headers: { "Accept": "application/json;version=20230203" },
        signal: AbortSignal.timeout(12000)
      });
      if (response.status === 429) {
        const retryAfter = Number(response.headers.get("retry-after") || 0);
        lastError = new Error("GeckoTerminal HTTP 429 (rate limit)");
        if (attempt < GECKO_RETRIES - 1) {
          const delay = retryAfter > 0 ? retryAfter * 1000 : Math.min(15000, 1800 * (2 ** attempt));
          await sleep(delay + Math.floor(Math.random() * 500));
        }
        continue;
      }
      if (!response.ok) throw new Error(`GeckoTerminal HTTP ${response.status}`);
      const json = await response.json();
      return parseOhlcvRows(json?.data?.attributes?.ohlcv_list).slice(-MAX_CANDLES);
    } catch (error) {
      lastError = error;
      if (attempt < GECKO_RETRIES - 1) await sleep(Math.min(10000, 1200 * (2 ** attempt)));
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

async function loadHistory() {
  const requests: Array<[number, "minute" | "hour", number]> = [
    [1, "minute", 1], [5, "minute", 5], [15, "minute", 15], [60, "hour", 1]
  ];
  let loaded = 0;
  for (const [timeframe, unit, aggregate] of requests) {
    try {
      const history = await fetchGeckoHistory(unit, aggregate);
      if (history.length) {
        chartSeries[timeframe].length = 0;
        chartSeries[timeframe].push(...history);
        loaded++;
        addLog(`📊 تم تحميل ${history.length} شمعة تاريخية (${timeframe}m) إلى RAM`);
      } else addLog(`⚠️ لا توجد بيانات تاريخية للإطار ${timeframe}m`);
    } catch (error) {
      addLog(`⚠️ تعذر تحميل تاريخ ${timeframe}m بعد المحاولات: ${error}`);
    }
    await sleep(GECKO_REQUEST_GAP_MS);
  }
  cleanupOldData();
  rebuildEMA();
  currentRSI = calcRSI(candles, cfg.rsiPeriod);
  if (!loaded) addLog("ℹ️ لم يتم تحميل التاريخ؛ سيجمع البوت الشموع من الأسعار الحية، ولن يتداول آلياً قبل اكتمال البيانات المطلوبة.");
}

function recordSeriesCandle(series: Candle[], price: number, intervalMinutes: number) {
  const seconds = intervalMinutes * 60;
  const bucket = Math.floor(Date.now() / (seconds * 1000)) * seconds;
  const last = series[series.length - 1];
  if (last && last.time === bucket) {
    last.high = Math.max(last.high, price);
    last.low = Math.min(last.low, price);
    last.close = price;
  } else {
    const open = last ? last.close : price;
    series.push({ time: bucket, open, high: Math.max(open, price), low: Math.min(open, price), close: price });
    while (series.length > MAX_CANDLES) series.shift();
  }
}

function recordCandle(price: number) {
  for (const timeframe of CHART_TIMEFRAMES) recordSeriesCandle(chartSeries[timeframe], price, timeframe);
  rebuildEMA();
  currentRSI = calcRSI(candles, cfg.rsiPeriod);
}

function recordMarker(type: "BUY" | "SELL", price: number) {
  markers.push({ time: Math.floor(Date.now() / 60000) * 60, type, price });
  cleanupOldData();
}

function decodeB58(s: string): Uint8Array {
  const A = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", b: number[] = [];
  for (let i = 0; i < s.length; i++) {
    let c = A.indexOf(s[i]);
    if (c < 0) throw new Error("مفتاح Base58 غير صالح");
    for (let j = 0; j < b.length; j++) { c += b[j] * 58; b[j] = c & 255; c >>= 8; }
    while (c > 0) { b.push(c & 255); c >>= 8; }
  }
  for (let i = 0; i < s.length && s[i] === "1"; i++) b.push(0);
  return new Uint8Array(b.reverse());
}

const conn = new Connection(RPC_URL, "confirmed");
let wallet: Keypair | null = null;
if (PRIVATE_KEY) {
  try {
    wallet = Keypair.fromSecretKey(PRIVATE_KEY.startsWith("[") ? Uint8Array.from(JSON.parse(PRIVATE_KEY)) : decodeB58(PRIVATE_KEY.trim()));
    addLog(`✅ محفظة حقيقية متصلة: ${wallet.publicKey.toBase58().slice(0, 6)}...`);
  } catch (e) { addLog(`❌ خطأ المفتاح: ${e}`); }
} else { addLog("🧪 وضع المحاكاة التجريبي نشط ($100 افتراضي)"); }

async function refreshBalances() {
  if (!wallet) return;
  const [lamports, acc] = await Promise.all([
    conn.getBalance(wallet.publicKey),
    conn.getParsedTokenAccountsByOwner(wallet.publicKey, { mint: new PublicKey(USDC_MINT) })
  ]);
  solBal = lamports / 1e9;
  usdcBal = acc.value.reduce((sum, item) =>
    sum + Number(item.account.data.parsed.info.tokenAmount.uiAmount || 0), 0);
}

/** حجم الصفقة بالـ SOL مع احترام الرصيد والإعدادات */
function resolveTradeSol(price: number): number {
  if (!cfg.useDynamicSize || price <= 0) return cfg.tradeSol;
  const usableUsdc = Math.max(0, usdcBal * 0.97);
  const byPct = (usableUsdc * (cfg.sizePctOfBalance / 100)) / price;
  const size = Math.min(cfg.tradeSol, byPct);
  return Math.max(0.01, Number(size.toFixed(4)));
}

function estimateRoundTripFeesUsd(solAmount: number, price: number): number {
  return (solAmount * price) * (ROUND_TRIP_FEE_PCT / 100) + 0.02;
}

async function reclaimRent(): Promise<{ closed: number; reclaimedSol: number }> {
  if (!wallet) throw new Error("تعمل مع المحفظة الحقيقية فقط");
  const tokenAccounts = await conn.getParsedTokenAccountsByOwner(wallet.publicKey, { programId: TOKEN_PROGRAM_ID });
  const emptyAccounts: Array<{ pubkey: PublicKey; lamports: number }> = [];
  for (const item of tokenAccounts.value) {
    const info = item.account.data.parsed.info;
    if (Number(info.tokenAmount.uiAmount || 0) === 0 && info.mint !== USDC_MINT) {
      emptyAccounts.push({ pubkey: item.pubkey, lamports: Number(item.account.lamports || 0) });
    }
  }
  if (emptyAccounts.length === 0) return { closed: 0, reclaimedSol: 0 };

  const batch = emptyAccounts.slice(0, 12);
  const tx = new Transaction();
  for (const account of batch) {
    const pubkey = account.pubkey;
    tx.add({
      keys: [
        { pubkey, isSigner: false, isWritable: true },
        { pubkey: wallet.publicKey, isSigner: false, isWritable: true },
        { pubkey: wallet.publicKey, isSigner: true, isWritable: false }
      ],
      programId: TOKEN_PROGRAM_ID,
      data: Uint8Array.of(9)
    });
  }
  const bh = await conn.getLatestBlockhash("confirmed");
  tx.recentBlockhash = bh.blockhash; tx.feePayer = wallet.publicKey; tx.sign(wallet);
  const sig = await conn.sendRawTransaction(tx.serialize(), { skipPreflight: true });
  await conn.confirmTransaction({ signature: sig, blockhash: bh.blockhash, lastValidBlockHeight: bh.lastValidBlockHeight }, "confirmed");
  await refreshBalances();
  const reclaimedSol = batch.reduce((sum, account) => sum + account.lamports, 0) / 1e9;
  await notify(`♻️ تم إغلاق ${batch.length} حساب فارغ واسترداد ~${reclaimedSol.toFixed(4)} SOL! ${SCAN_URL}${sig}`);
  return { closed: batch.length, reclaimedSol };
}

async function getLivePrice(): Promise<number> {
  if (cfg.dexEngine === "JUPITER") {
    try {
      const headers: Record<string, string> = {};
      if (JUPITER_API_KEY) headers["x-api-key"] = JUPITER_API_KEY;
      const r = await fetch(JUP_PRICE_API, { headers, signal: AbortSignal.timeout(5000) });
      if (r.ok) {
        const j = await r.json();
        const p = Number(j?.[SOL_MINT]?.usdPrice || 0);
        if (p > 0) { activeSource = "Jupiter"; return p; }
      }
    } catch {}
  }
  const q = await swapRaydium(SOL_MINT, USDC_MINT, 1e9, false);
  const p = Number(q.outputAmount) / 1e6;
  if (p <= 0) throw new Error("فشل جلب السعر من جميع المصادر");
  activeSource = "Raydium";
  return p;
}

async function syncState(p: number) {
  lastPrice = p;
  recordCandle(p);
  if (!wallet) {
    pos = "USDC";
    highPrice = p;
    return await notify(`🧪 بدأ الوضع التجريبي | ${isPaused ? "متوقف" : "نشط"} | السعر: $${p.toFixed(2)}`);
  }
  try {
    await refreshBalances();
    pos = "USDC";
    entryPrice = 0;
    peakProfitPrice = 0;
    heldSolAmount = 0;
    highPrice = p;
    const spendableSol = Math.max(0, solBal - MIN_FEES);
    if (spendableSol > 0.001) {
      isPaused = true;
      await notify(`⚠️ وُجد رصيد SOL سابق في المحفظة (${spendableSol.toFixed(4)} SOL بعد احتياطي الرسوم). تم إيقاف التداول تلقائياً؛ لن يعتبره البوت صفقة يملك سعر دخولها، ولن يبيعه تلقائياً.`);
    } else {
      await notify(`🟢 المحفظة متصلة | ${isPaused ? "وضع الاستعداد الآمن" : "التداول الآلي"}\nSOL: ${solBal.toFixed(4)} | USDC: ${usdcBal.toFixed(2)}`);
    }
  } catch (e) {
    isPaused = true;
    addLog(`⚠️ تعذرت مزامنة المحفظة؛ تم إيقاف التداول للحماية: ${e}`);
  }
}

class SwapSubmittedError extends Error {
  constructor(message: string) { super(message); this.name = "SwapSubmittedError"; }
}

function encodeBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length)));
  }
  return btoa(binary);
}

async function swapJupiter(inMint: string, outMint: string, amt: number) {
  if (!JUPITER_API_KEY) throw new Error("JUPITER_API_KEY مطلوب لاستخدام Jupiter Swap API V2؛ سيتم تجربة Raydium إن كان متاحاً.");
  if (!wallet) throw new Error("المحاكاة لا تستدعي مسار إرسال المعاملات.");
  const headers = { "x-api-key": JUPITER_API_KEY };
  const params = new URLSearchParams({
    inputMint: inMint,
    outputMint: outMint,
    amount: String(Math.floor(amt)),
    taker: wallet.publicKey.toBase58(),
    slippageBps: String(cfg.slippageBps)
  });
  const orderRes = await fetch(`${JUP_ORDER_API}?${params.toString()}`, {
    headers,
    signal: AbortSignal.timeout(10000)
  });
  const order = await orderRes.json();
  if (!orderRes.ok || !order?.transaction || !order?.requestId) {
    throw new Error(`Jupiter order failed (${orderRes.status}): ${order?.errorMessage || order?.errorCode || "no transaction"}`);
  }

  const tx = VersionedTransaction.deserialize(Uint8Array.from(atob(order.transaction), c => c.charCodeAt(0)));
  tx.sign([wallet]);
  const signedTransaction = encodeBase64(tx.serialize());

  let executeRes: Response;
  try {
    executeRes = await fetch(JUP_EXECUTE_API, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ signedTransaction, requestId: order.requestId }),
      signal: AbortSignal.timeout(30000)
    });
  } catch (e) {
    throw new SwapSubmittedError(`أُرسلت طلبات تنفيذ Jupiter لكن لم تصل نتيجة مؤكدة؛ افحص المحفظة قبل إعادة المحاولة. ${e}`);
  }

  let execution: any;
  try { execution = await executeRes.json(); }
  catch (e) { throw new SwapSubmittedError(`لم يمكن قراءة نتيجة تنفيذ Jupiter؛ افحص المحفظة قبل إعادة المحاولة. ${e}`); }
  if (!executeRes.ok || execution?.status !== "Success" || !execution?.signature) {
    throw new SwapSubmittedError(`نتيجة تنفيذ Jupiter غير مؤكدة/فاشلة (${execution?.status || executeRes.status}). أوقفنا أي إعادة تلقائية لتجنب صفقة مكررة. ${execution?.error || execution?.errorMessage || ""}`);
  }
  await notify(`✅ تمت الصفقة عبر Jupiter V2! ${SCAN_URL}${execution.signature}`);
  return execution;
}

async function swapRaydium(inMint: string, outMint: string, amt: number, exec = true) {
  const qRes = await fetch(`${RAY_API}/compute/swap-base-in?inputMint=${inMint}&outputMint=${outMint}&amount=${Math.floor(amt)}&slippageBps=${cfg.slippageBps}&txVersion=V0`, { signal: AbortSignal.timeout(5000) });
  if (!qRes.ok) throw new Error(`Raydium HTTP ${qRes.status}`);
  const q = await qRes.json();
  if (!q.success || !q.data) throw new Error("فشل تسعير Raydium");
  if (!exec) return q.data;
  if (!wallet) { await notify("🧪 [صفقة تجريبية عبر Raydium] تم التنفيذ!"); return q.data; }

  const fee = await fetch(FEE_API, { signal: AbortSignal.timeout(4000) })
    .then(r => r.json())
    .then(j => String(Math.min(Number(j?.data?.default?.m || cfg.maxFeeMicroLamports), cfg.maxFeeMicroLamports)))
    .catch(() => String(cfg.maxFeeMicroLamports));

  const txRes = await fetch(`${RAY_API}/transaction/swap-base-in`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ computeUnitPriceMicroLamports: fee, swapResponse: q, txVersion: "V0", wallet: wallet.publicKey.toBase58(), wrapSol: inMint === SOL_MINT, unwrapSol: outMint === SOL_MINT }),
    signal: AbortSignal.timeout(8000)
  });
  const txD = await txRes.json();
  if (!txD.success || !txD.data?.length) throw new Error("فشل بناء معاملة Raydium");

  for (const item of txD.data) {
    const tx = VersionedTransaction.deserialize(Uint8Array.from(atob(item.transaction), c => c.charCodeAt(0)));
    tx.sign([wallet]);
    let sig: string;
    try {
      sig = await conn.sendRawTransaction(tx.serialize(), { skipPreflight: false, maxRetries: 3 });
    } catch (e) {
      throw new SwapSubmittedError(`تعذر التأكد من إرسال معاملة Raydium؛ افحص سجل المحفظة قبل أي إعادة محاولة. ${e}`);
    }
    try {
      const conf = await conn.confirmTransaction(sig, "confirmed");
      if (conf.value.err) throw new Error("فشلت المعاملة على الشبكة");
    } catch (e) {
      throw new SwapSubmittedError(`تم إرسال معاملة Raydium لكن تعذر تأكيدها؛ لا تنفذ مساراً بديلاً تلقائياً. التوقيع: ${sig}. ${e}`);
    }
    await notify(`✅ تمت الصفقة (Raydium)! ${SCAN_URL}${sig}`);
  }
  return q.data;
}

async function executeSwapSmart(inMint: string, outMint: string, amt: number) {
  if (!wallet) {
    await notify("🧪 محاكاة فقط: لم يتم إرسال أي معاملة أو توقيع محفظة.");
    return { simulated: true };
  }
  if (cfg.dexEngine === "JUPITER") {
    try { return await swapJupiter(inMint, outMint, amt); } catch (e) {
      if (e instanceof SwapSubmittedError) throw e;
      addLog(`⚠️ تعذر Jupiter قبل إرسال المعاملة؛ تجربة Raydium: ${e}`);
      return await swapRaydium(inMint, outMint, amt, true);
    }
  } else {
    try { return await swapRaydium(inMint, outMint, amt, true); } catch (e) {
      if (e instanceof SwapSubmittedError) throw e;
      addLog(`⚠️ تعذر Raydium قبل إرسال المعاملة؛ تجربة Jupiter: ${e}`);
      return await swapJupiter(inMint, outMint, amt);
    }
  }
}

async function executeBuy(p: number, reason: string) {
  if (p <= 0) throw new Error("السعر غير متاح حالياً");
  ensureDailyReset();
  if (dailyPnL <= -Math.abs(cfg.maxDailyLoss)) {
    isPaused = true;
    throw new Error(`تم بلوغ حد الخسارة اليومية ($${cfg.maxDailyLoss}). التداول متوقف حتى الغد أو إعادة الضبط.`);
  }

  const tradeSize = resolveTradeSol(p);
  const requiredUsdc = tradeSize * p;

  if (wallet) {
    await refreshBalances();
    if (solBal < MIN_FEES) throw new Error(`رصيد SOL غير كافٍ للرسوم (${solBal.toFixed(4)})`);
    if (usdcBal < requiredUsdc * 1.02) throw new Error(`رصيد USDC غير كافٍ ($${usdcBal.toFixed(2)}) لحجم ${tradeSize} SOL`);
  } else if (usdcBal < requiredUsdc) {
    throw new Error("الرصيد التجريبي USDC غير كافٍ");
  }

  const prevSol = solBal;
  await notify(`${reason} | حجم: ${tradeSize} SOL بسعر $${p.toFixed(2)}`);
  await executeSwapSmart(USDC_MINT, SOL_MINT, requiredUsdc * 1e6);

  if (wallet) {
    await refreshBalances();
    const bought = solBal - prevSol;
    heldSolAmount = bought > 0.001 ? bought : tradeSize;
  } else {
    usdcBal -= requiredUsdc;
    solBal += tradeSize;
    heldSolAmount = tradeSize;
  }
  recordMarker("BUY", p);
  pos = "SOL";
  entryPrice = p;
  peakProfitPrice = p;
  dipActive = false;
  profitTrailActive = false;
}

async function executeSell(p: number, reason: string, applyCooldown = false, forceSell = false) {
  if (p <= 0) throw new Error("السعر غير متاح حالياً");
  const sellAmt = wallet ? Math.min(heldSolAmount, Math.max(0, solBal - MIN_FEES)) : heldSolAmount;
  if (sellAmt <= 0.001) throw new Error("لا توجد كمية SOL كافية للبيع");

  const grossPnL = entryPrice > 0 ? (p - entryPrice) * sellAmt : 0;
  const estFeesUsd = estimateRoundTripFeesUsd(sellAmt, p);
  const netTradePnL = entryPrice > 0 ? grossPnL - estFeesUsd : 0;

  // تجنب جني ربح شكلي إذا كان الصافي بعد الرسوم ضعيفاً (إلا إذا كان ستوب لوز)
  if (!forceSell && !applyCooldown && entryPrice > 0) {
    const netPct = (netTradePnL / (entryPrice * sellAmt)) * 100;
    if (netPct < cfg.minNetProfitPct && p >= entryPrice) {
      softLog("weak-profit", `⏸️ تأجيل البيع: صافي الربح بعد الرسوم ضعيف (${netPct.toFixed(2)}%)`);
      return;
    }
  }

  await notify(`محاولة بيع: ${reason} بسعر $${p.toFixed(2)}`);
  await executeSwapSmart(SOL_MINT, USDC_MINT, sellAmt * 1e9);
  if (wallet) await refreshBalances();
  else {
    usdcBal += (sellAmt * p) - estFeesUsd;
    solBal = Math.max(0, solBal - sellAmt);
  }

  totalPnL += netTradePnL;
  dailyPnL += netTradePnL;
  if (netTradePnL >= 0) {
    winCount++;
    consecutiveLosses = 0;
  } else {
    lossCount++;
    consecutiveLosses++;
  }
  await notify(`${reason} بسعر $${p.toFixed(2)} | صافي تقديري: ${netTradePnL >= 0 ? "+" : ""}$${netTradePnL.toFixed(2)} | يومي: ${dailyPnL >= 0 ? "+" : ""}$${dailyPnL.toFixed(2)}`);

  recordMarker("SELL", p);
  pos = "USDC";
  highPrice = p;
  entryPrice = 0;
  peakProfitPrice = 0;
  profitTrailActive = false;
  if (applyCooldown) cooldownUntil = Date.now() + cfg.cooldownMinutes * 60 * 1000;
  if (consecutiveLosses >= cfg.maxConsecutiveLoss) {
    isPaused = true;
    await notify(`🚨 قاطع الأمان: تم إيقاف التداول الآلي بعد ${consecutiveLosses} خسائر متتالية.`);
  }
  if (dailyPnL <= -Math.abs(cfg.maxDailyLoss)) {
    isPaused = true;
    await notify(`🚨 قاطع يومي: الخسارة اليومية بلغت $${Math.abs(dailyPnL).toFixed(2)}. تم إيقاف التداول.`);
  }
}

function isTrendAllowed(price: number, ema: number): boolean {
  if (!cfg.requireUptrend) return true;
  if (ema <= 0) return true;
  const gapPct = ((ema - price) / ema) * 100;
  // يسمح بالشراء إذا كان السعر فوق EMA أو تحته بمسافة محدودة فقط
  return gapPct <= cfg.emaTrendGapPct;
}

async function tick() {
  if (isTrading) return;
  isTrading = true;
  try {
    ensureDailyReset();
    const p = await getLivePrice();
    if (!Number.isFinite(p) || p <= 0) throw new Error("مصدر السعر أعاد قيمة غير صالحة");
    lastPrice = p;
    recordCandle(p);

    if (!hasEnoughStrategyData()) {
      softLog("collecting", `⏳ جمع بيانات الشموع: ${candles.length} شمعة؛ التداول الآلي محجوب حتى تتوفر ${MIN_STRATEGY_CANDLES} شمعة دقيقة مكتملة.`);
      return;
    }
    if (isPaused || Date.now() < cooldownUntil) return;
    if (highPrice === 0) highPrice = p;
    const curEMA = emaLine[emaLine.length - 1] || p;

    if (pos === "USDC") {
      if (!dipActive) {
        highPrice = Math.max(highPrice, p);
        const drop = Math.max(0, ((highPrice - p) / highPrice) * 100);
        softLog("watch", `مراقبة [${activeSource}] | السعر: $${p.toFixed(2)} | هبوط: -${drop.toFixed(2)}% | RSI: ${currentRSI.toFixed(1)} | EMA: $${curEMA.toFixed(2)}`);
        const rsiOk = currentRSI <= cfg.rsiMaxBuy;
        const dipOk = drop >= cfg.dipTrigger;
        const trendOk = isTrendAllowed(p, curEMA);
        if ((dipOk || (rsiOk && p < curEMA)) && trendOk) {
          dipActive = true;
          lowPrice = p;
          addLog(`🎯 تفعيل ترقب القاع (RSI: ${currentRSI.toFixed(1)} | هبوط ${drop.toFixed(2)}%) عند $${p.toFixed(2)}`);
        } else if ((dipOk || rsiOk) && !trendOk) {
          softLog("trend-block", `⛔ تم تجاهل إشارة شراء بسبب الاتجاه الهابط (السعر تحت EMA بأكثر من ${cfg.emaTrendGapPct}%)`);
        }
      } else {
        if (p < lowPrice) lowPrice = p;
        const bounce = ((p - lowPrice) / lowPrice) * 100;
        if (bounce >= cfg.cancelDipBounce) {
          dipActive = false;
          highPrice = p;
          softLog("dip-cancel", `↩️ إلغاء ترقب القاع بعد ارتداد قوي +${bounce.toFixed(2)}% بدون شروط شراء كاملة`);
          return;
        }
        softLog("bounce", `ترقب ارتداد | السعر: $${p.toFixed(2)} | ارتداد: +${bounce.toFixed(2)}% | RSI: ${currentRSI.toFixed(1)}`);
        if (bounce >= cfg.buyBounce && currentRSI < 55 && isTrendAllowed(p, curEMA)) {
          await executeBuy(p, `📉 شراء بالمؤشرات (RSI: ${currentRSI.toFixed(1)} | ارتداد +${bounce.toFixed(2)}%)`);
        }
      }
    } else {
      if (entryPrice === 0) entryPrice = p;
      const chg = ((p - entryPrice) / entryPrice) * 100;
      if (!profitTrailActive) {
        softLog("hold", `مراقبة بيع | السعر: $${p.toFixed(2)} (${chg >= 0 ? "+" : ""}${chg.toFixed(2)}%) | RSI: ${currentRSI.toFixed(1)}`);
        if (chg >= cfg.profitTrigger || (chg >= 1.6 && currentRSI >= 72)) {
          profitTrailActive = true;
          peakProfitPrice = p;
          addLog(`🚀 تفعيل ملاحقة الربح عند $${p.toFixed(2)}`);
        } else if (chg <= -cfg.stopLoss) {
          await executeSell(p, `🛑 وقف خسارة (${chg.toFixed(2)}%)`, true);
        }
      } else {
        if (p > peakProfitPrice) peakProfitPrice = p;
        const dropFromPeak = ((peakProfitPrice - p) / peakProfitPrice) * 100;
        softLog("trail", `ملاحقة القمة | السعر: $${p.toFixed(2)} | القمة: $${peakProfitPrice.toFixed(2)} (-${dropFromPeak.toFixed(2)}%)`);
        if (dropFromPeak >= cfg.trailDrop) {
          await executeSell(p, `📈 جني ربح متتبع (+${chg.toFixed(2)}%)`, false);
        }
      }
    }
  } catch (e) {
    if (e instanceof SwapSubmittedError) {
      isPaused = true;
      await notify(`🚨 تم إيقاف التداول للحماية: حالة المعاملة غير مؤكدة. افحص التوقيع والمحفظة قبل استئناف التداول. ${e.message}`);
    } else addLog(`⚠️ خطأ: ${e instanceof Error ? e.message : e}`);
  } finally {
    isTrading = false;
    if (chartResetPending) clearHourlyChartMemory();
  }
}

async function startEngine() {
  await loadHistory();
  try {
    const p = await getLivePrice();
    await syncState(p);
  } catch (e) {
    addLog(`⚠️ خطأ أولي: ${e}`);
  }
  const runLoop = async () => {
    await tick();
    setTimeout(runLoop, 6000);
  };
  setTimeout(runLoop, 6000);
}

Deno.serve({ port: PORT }, async (req) => {
  const url = new URL(req.url);
  if (url.pathname === "/health") return new Response("OK", { status: 200 });

  if (url.pathname === "/ui.js") {
    try {
      const js = await Deno.readTextFile("./ui.js");
      return new Response(js, { headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "same-origin"
      } });
    } catch {
      return new Response("alert('ملف ui.js غير موجود');", { headers: { "Content-Type": "application/javascript; charset=utf-8" } });
    }
  }

  if (url.pathname === "/api/status") {
    const pass = (req.headers.get("x-admin-pass") || "").trim();
    const authorized = Boolean(ADMIN_PASS && pass === ADMIN_PASS);
    const requestedTimeframe = Number(url.searchParams.get("timeframe") || 1);
    const timeframe = CHART_TIMEFRAMES.includes(requestedTimeframe as any) ? requestedTimeframe : 1;
    const selectedCandles = chartSeries[timeframe] || candles;
    return Response.json({
      authorized,
      isReal: Boolean(wallet),
      isPaused,
      isTrading,
      position: pos,
      activeSource,
      cooldownUntil,
      lastPrice,
      entryPrice,
      rsi: currentRSI,
      usdcBal: authorized ? usdcBal : 0,
      solBal: authorized ? solBal : 0,
      totalPnL,
      dailyPnL,
      winCount,
      lossCount,
      consecutiveLosses,
      cfg,
      candles: selectedCandles,
      ema: calculateEMA(selectedCandles, 20),
      markers,
      logs,
      timeframe,
      chartResetAt: lastChartResetAt,
      nextChartResetAt: lastChartResetAt + CHART_RESET_INTERVAL_MS,
      chartStorage: "RAM_ONLY",
      strategyReady: hasEnoughStrategyData(),
      strategyCandles: candles.length,
      maxCandles: MAX_CANDLES
    }, { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } });
  }

  if (url.pathname === "/api/control" && req.method === "POST") {
    const pass = (req.headers.get("x-admin-pass") || "").trim();
    if (!ADMIN_PASS || pass !== ADMIN_PASS) return Response.json({ error: "كلمة المرور غير صحيحة" }, { status: 401 });
    try {
      const body = await req.json();
      const action = body?.action;
      if (action === "TOGGLE_PAUSE") {
        isPaused = !isPaused;
        if (!isPaused) consecutiveLosses = 0;
        await notify(isPaused ? "⏸️ تم إيقاف التداول الآلي" : "▶️ تم تشغيل التداول الآلي");
        return Response.json({ ok: true });
      }
      if (action === "BUY") {
        if (isTrading) return Response.json({ error: "هناك عملية تداول قيد التنفيذ" }, { status: 409 });
        if (pos === "SOL") return Response.json({ error: "أنت داخل صفقة SOL بالفعل" }, { status: 400 });
        if (!Number.isFinite(lastPrice) || lastPrice <= 0) return Response.json({ error: "السعر غير متاح" }, { status: 503 });
        isTrading = true;
        try {
          await executeBuy(lastPrice, "🟢 أمر شراء يدوي");
          return Response.json({ ok: true });
        } finally { isTrading = false; }
      }
      if (action === "SELL") {
        if (isTrading) return Response.json({ error: "هناك عملية تداول قيد التنفيذ" }, { status: 409 });
        if (pos === "USDC") return Response.json({ error: "لا توجد صفقة SOL تابعة لجلسة البوت" }, { status: 400 });
        if (!Number.isFinite(lastPrice) || lastPrice <= 0) return Response.json({ error: "السعر غير متاح" }, { status: 503 });
        isTrading = true;
        try {
          await executeSell(lastPrice, "🔴 أمر بيع طارئ", false, true);
          return Response.json({ ok: true });
        } finally { isTrading = false; }
      }
      if (action === "RECLAIM_RENT") {
        if (isTrading) return Response.json({ error: "انتظر انتهاء التداول الحالي" }, { status: 409 });
        isTrading = true;
        try {
          const res = await reclaimRent();
          return Response.json({
            ok: true,
            msg: res.closed > 0
              ? `✅ تم إغلاق ${res.closed} حساب واسترداد ~${res.reclaimedSol.toFixed(4)} SOL`
              : "ℹ️ محفظتك نظيفة!"
          });
        } finally { isTrading = false; }
      }
      if (action === "RESET_STATS") {
        totalPnL = 0;
        dailyPnL = 0;
        winCount = 0;
        lossCount = 0;
        consecutiveLosses = 0;
        markers.length = 0;
        logs.length = 0;
        addLog("🧹 تم مسح السجل وتصفير الإحصائيات");
        return Response.json({ ok: true });
      }
      if (action === "UPDATE_CFG") {
        if (body.dexEngine === "JUPITER" || body.dexEngine === "RAYDIUM") cfg.dexEngine = body.dexEngine;
        const fee = Number(body.maxFeeMicroLamports); if (fee >= 5000 && fee <= 500000) cfg.maxFeeMicroLamports = fee;
        const tSol = Number(body.tradeSol); if (tSol >= 0.01 && tSol <= 50) cfg.tradeSol = tSol;
        const slip = Number(body.slippageBps); if (slip >= 10 && slip <= 1000) cfg.slippageBps = slip;
        const dip = Number(body.dipTrigger); if (dip >= 0.2 && dip <= 30) cfg.dipTrigger = dip;
        const bounce = Number(body.buyBounce); if (bounce >= 0.05 && bounce <= 15) cfg.buyBounce = bounce;
        const cancelDip = Number(body.cancelDipBounce); if (cancelDip >= 0.5 && cancelDip <= 20) cfg.cancelDipBounce = cancelDip;
        const rsi = Number(body.rsiMaxBuy); if (rsi >= 15 && rsi <= 65) cfg.rsiMaxBuy = rsi;
        const tp = Number(body.profitTrigger); if (tp >= 0.5 && tp <= 100) cfg.profitTrigger = tp;
        const trail = Number(body.trailDrop); if (trail >= 0.05 && trail <= 20) cfg.trailDrop = trail;
        const sl = Number(body.stopLoss); if (sl >= 0.3 && sl <= 50) cfg.stopLoss = sl;
        const mLoss = Number(body.maxConsecutiveLoss); if (mLoss >= 1 && mLoss <= 20) cfg.maxConsecutiveLoss = Math.round(mLoss);
        const cd = Number(body.cooldownMinutes); if (cd >= 0 && cd <= 1440) cfg.cooldownMinutes = Math.round(cd);
        const daily = Number(body.maxDailyLoss); if (daily >= 0.5 && daily <= 500) cfg.maxDailyLoss = daily;
        const gap = Number(body.emaTrendGapPct); if (gap >= 0.1 && gap <= 10) cfg.emaTrendGapPct = gap;
        if (typeof body.requireUptrend === "boolean") cfg.requireUptrend = body.requireUptrend;
        if (typeof body.useDynamicSize === "boolean") cfg.useDynamicSize = body.useDynamicSize;
        const pct = Number(body.sizePctOfBalance); if (pct >= 5 && pct <= 80) cfg.sizePctOfBalance = pct;
        const minNet = Number(body.minNetProfitPct); if (minNet >= 0 && minNet <= 5) cfg.minNetProfitPct = minNet;
        addLog("⚙️ تم تحديث الإعدادات بنجاح");
        return Response.json({ ok: true, msg: "✅ تم حفظ وتطبيق الإعدادات!" });
      }
      return Response.json({ error: "أمر غير معروف" }, { status: 400 });
    } catch (e) {
      if (e instanceof SwapSubmittedError) {
        isPaused = true;
        addLog(`🚨 إيقاف أمان بعد حالة معاملة غير مؤكدة: ${e.message}`);
        return Response.json({ error: e.message, tradingPaused: true }, { status: 503 });
      }
      return Response.json({ error: e instanceof Error ? e.message : "خطأ غير متوقع" }, { status: 500 });
    }
  }

  const html = [
    "<!DOCTYPE html>",
    '<html lang="ar" dir="rtl">',
    "<head>",
    '<meta charset="UTF-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />',
    '<meta name="theme-color" content="#080a14" />',
    '<meta name="description" content="لوحة تحكم تداول Solana مع مؤشرات السوق وإدارة المخاطر ومخطط الشموع." />',
    "<title>NOXBOT | منصة تداول سولانا</title>",
    "</head>",
    "<body>",
    '<script src="/ui.js" defer></script>',
    "</body>",
    "</html>"
  ].join("\n");
  const h = new Headers();
  h.set("Content-Type", "text/html; charset=utf-8");
  h.set("Cache-Control", "no-store, no-cache, must-revalidate");
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Referrer-Policy", "same-origin");
  h.set("X-Frame-Options", "DENY");
  return new Response(html, { headers: h });
});

startEngine();
setInterval(clearHourlyChartMemory, CHART_RESET_INTERVAL_MS);
