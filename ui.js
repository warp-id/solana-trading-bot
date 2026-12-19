
/* Four selectable dashboard themes */
const themeStyle = document.createElement("style");
themeStyle.textContent = `
:root{color-scheme:dark}
body{transition:background .25s ease,color .25s ease!important}
body[data-theme="midnight"]{background:radial-gradient(ellipse at 12% 8%,#172554 0%,#080d19 48%,#03050b 100%)!important;color:#eaf2ff!important}
body[data-theme="light"]{background:linear-gradient(135deg,#eef4fb,#dce7f2)!important;color:#172033!important;color-scheme:light}
body[data-theme="emerald"]{background:radial-gradient(ellipse at 15% 10%,#064e3b,#071a18 52%,#020b0a)!important;color:#e7fff5!important}
body[data-theme="cyber"]{background:radial-gradient(ellipse at 15% 10%,#3b0764,#10051d 52%,#05030b)!important;color:#fff0ff!important}
body[data-theme="light"] div[style*="rgba(17,24,39"],body[data-theme="light"] div[style*="rgba(15,23,42"]{background:rgba(255,255,255,.88)!important;border:1px solid #cbd5e1!important;box-shadow:0 8px 28px rgba(30,41,59,.09)!important;color:#172033!important}
body[data-theme="light"] div[style*="color:#94a3b8"],body[data-theme="light"] span[style*="color:#94a3b8"]{color:#526176!important}
body[data-theme="light"] canvas{background:#f8fbff!important}
body[data-theme="midnight"] div[style*="rgba(17,24,39"],body[data-theme="midnight"] div[style*="rgba(15,23,42"]{background:rgba(12,20,36,.82)!important;border-color:rgba(96,165,250,.22)!important}
body[data-theme="emerald"] div[style*="rgba(17,24,39"],body[data-theme="emerald"] div[style*="rgba(15,23,42"]{background:rgba(3,35,29,.84)!important;border-color:rgba(52,211,153,.25)!important;box-shadow:0 10px 32px rgba(0,0,0,.32)!important}
body[data-theme="cyber"] div[style*="rgba(17,24,39"],body[data-theme="cyber"] div[style*="rgba(15,23,42"]{background:rgba(30,10,48,.82)!important;border-color:rgba(232,121,249,.3)!important;box-shadow:0 0 24px rgba(192,38,211,.12)!important}
body[data-theme="light"] input,body[data-theme="light"] select{background:#fff!important;color:#172033!important;border-color:#cbd5e1!important}
.theme-switcher{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.theme-switcher button{border:1px solid var(--theme-border,#64748b);border-radius:999px;padding:7px 10px;font-size:11px;font-weight:700;cursor:pointer;background:rgba(100,116,139,.12);color:inherit}
body[data-theme="light"] .theme-switcher button{background:#fff;color:#334155}
.theme-switcher button[aria-pressed="true"]{outline:2px solid #38bdf8;outline-offset:2px}
@media(max-width:600px){body{padding:10px!important}.theme-switcher{width:100%}.theme-switcher button{flex:1}.theme-switcher button{padding:8px 5px}.theme-switcher button{font-size:10px}}
`;
document.head.append(themeStyle);

/* NOXBOT responsive trading-terminal design */
const premiumStyle = document.createElement("style");
premiumStyle.textContent = `
:root{color-scheme:dark;--nx-bg:#080a14;--nx-panel:rgba(16,19,36,.9);--nx-line:rgba(139,150,190,.16);--nx-text:#edf0ff;--nx-muted:#9299b8;--nx-cyan:#50d7e8;--nx-violet:#9875ff;--nx-green:#36d6a0;--nx-red:#ff667f}
html,body{min-height:100%;background:var(--nx-bg)!important}
body{display:grid!important;grid-template-columns:minmax(0,1.7fr) minmax(280px,.8fr)!important;grid-template-areas:"header header" "stats stats" "controls controls" "settings settings" "chart log"!important;gap:18px!important;width:100%!important;max-width:1600px!important;margin:0 auto!important;padding:24px!important;box-sizing:border-box!important;color:var(--nx-text)!important;font-family:Inter,ui-sans-serif,system-ui,-apple-system,sans-serif!important;background:radial-gradient(ellipse at 12% 0%,rgba(80,74,170,.2),transparent 34%),radial-gradient(ellipse at 90% 8%,rgba(25,125,158,.12),transparent 30%),#080a14!important}
.nx-header{grid-area:header;background:linear-gradient(110deg,rgba(22,25,48,.97),rgba(13,18,34,.96))!important;border:1px solid var(--nx-line)!important;border-radius:20px!important;padding:18px 22px!important;box-shadow:0 16px 48px rgba(0,0,0,.28)!important}
.nx-stats{grid-area:stats;display:grid!important;grid-template-columns:repeat(7,minmax(0,1fr))!important;gap:12px!important;margin:0!important}
.nx-stats>div{background:linear-gradient(145deg,rgba(23,27,51,.97),rgba(13,17,33,.96))!important;border:1px solid var(--nx-line)!important;border-radius:16px!important;padding:16px!important;min-width:0!important;min-height:78px!important;box-shadow:0 10px 28px rgba(0,0,0,.18)!important}
.nx-stats>div>div:first-child{color:var(--nx-muted)!important;font-size:11px!important}
.nx-stats>div>div:last-child{font-size:clamp(15px,1.5vw,21px)!important;font-weight:750!important;letter-spacing:-.4px!important;overflow-wrap:anywhere}
.nx-controls,.nx-settings,.nx-chart,.nx-log{background:var(--nx-panel)!important;border:1px solid var(--nx-line)!important;border-radius:20px!important;box-shadow:0 16px 42px rgba(0,0,0,.24)!important;backdrop-filter:blur(18px)!important;min-width:0!important}
.nx-controls{grid-area:controls;padding:16px 20px!important}
.nx-settings{grid-area:settings}
.nx-chart{grid-area:chart;padding:20px!important}
.nx-log{grid-area:log;padding:20px!important;align-self:start!important}
.nx-chart canvas{height:390px!important;background:linear-gradient(180deg,rgba(8,12,27,.98),rgba(11,15,31,.86))!important;border:1px solid rgba(139,150,190,.1)!important}
button{font-family:inherit!important;transition:transform .18s ease,filter .18s ease,box-shadow .18s ease!important}
button:hover{filter:brightness(1.13)!important;transform:translateY(-1px)!important}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--nx-cyan)!important;outline-offset:2px!important}
input,select{border-radius:10px!important;border:1px solid rgba(139,150,190,.24)!important;background:#0b1020!important;color:#edf0ff!important;min-height:40px!important}
.theme-switcher button{border-color:var(--nx-line)!important;background:rgba(118,112,190,.12)!important;color:#d8dcf5!important}
.theme-switcher button[aria-pressed="true"]{background:rgba(120,103,255,.22)!important;outline:1px solid var(--nx-violet)!important}
body[data-theme="light"]{color-scheme:dark!important;color:var(--nx-text)!important;background:#080a14!important}
body[data-theme="light"] .nx-header,body[data-theme="light"] .nx-controls,body[data-theme="light"] .nx-settings,body[data-theme="light"] .nx-chart,body[data-theme="light"] .nx-log,body[data-theme="light"] .nx-stats>div{background:var(--nx-panel)!important;color:var(--nx-text)!important;border-color:var(--nx-line)!important}
body[data-theme="light"] input,body[data-theme="light"] select{background:#0b1020!important;color:#edf0ff!important;border-color:rgba(139,150,190,.24)!important}
body[data-theme="emerald"]{background:radial-gradient(ellipse at 12% 0%,rgba(16,120,90,.18),transparent 36%),#07110f!important}
body[data-theme="cyber"]{background:radial-gradient(ellipse at 12% 0%,rgba(130,55,190,.22),transparent 36%),#0c0715!important}
@media(max-width:1120px){body{grid-template-columns:minmax(0,1fr)!important;grid-template-areas:"header" "stats" "controls" "settings" "chart" "log"!important;padding:16px!important}.nx-stats{grid-template-columns:repeat(4,minmax(0,1fr))!important}}
@media(max-width:650px){body{padding:10px!important;gap:12px!important}.nx-header{padding:14px!important}.nx-stats{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}.nx-stats>div{padding:12px!important;min-height:68px!important}.nx-stats>div>div:last-child{font-size:17px!important}.nx-controls,.nx-chart,.nx-log{padding:12px!important}.nx-chart canvas{height:300px!important}.theme-switcher{width:100%}.theme-switcher button{flex:1;padding:8px 5px;font-size:10px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
`;
document.head.append(premiumStyle);

document.documentElement.dir = "rtl";
document.body.style.cssText = "font-family:system-ui,-apple-system,sans-serif;background:radial-gradient(circle at 15% 15%,#1e1b4b 0%,#090d16 45%,#04070d 100%);min-height:100vh;color:#f1f5f9;padding:18px;max-width:1080px;margin:auto;box-sizing:border-box";
const el = (t, s, x = "") => { const e = document.createElement(t); if (s) e.style.cssText = s; e.innerText = x; return e; };
const glass = "background:rgba(17,24,39,0.74);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(148,163,184,0.16);box-shadow:0 8px 32px rgba(0,0,0,0.45);border-radius:16px;";

const topB = el("div", glass + "display:flex;justify-content:space-between;align-items:center;padding:14px 20px;margin-bottom:16px;flex-wrap:wrap;gap:10px");
topB.className = "nx-header";
const bdg = el("span", "padding:6px 14px;border-radius:20px;font-size:13px;font-weight:600;background:#10b98122;color:#10b981;border:1px solid #10b981", "جاري الاتصال...");
topB.append(el("h2", "margin:0;font-size:20px;background:linear-gradient(90deg,#38bdf8,#a855f7);-webkit-background-clip:text;-webkit-text-fill-color:transparent", "⚡ منصة تداول سولانا | الشموع الاحترافية"), bdg);

const themePicker = el("div", "theme-switcher");
themePicker.setAttribute("aria-label","اختيار تصميم الواجهة");
const themes = [
  ["midnight","🌌 ليلي"],
  ["light","☀️ فاتح"],
  ["emerald","🌿 أخضر"],
  ["cyber","💜 سايبري"]
];
let activeTheme = localStorage.getItem("noxbot_theme") || "midnight";
function applyTheme(name){
  activeTheme = name;
  document.body.dataset.theme = name;
  localStorage.setItem("noxbot_theme",name);
  themePicker.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.theme===name)));
}
themes.forEach(([name,label])=>{
  const b=el("button","",label);
  b.type="button"; b.dataset.theme=name;
  b.onclick=()=>applyTheme(name);
  themePicker.append(b);
});
topB.append(themePicker);
applyTheme(activeTheme);


const grd = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(142px,1fr));gap:12px;margin-bottom:16px");
grd.className = "nx-stats";
const mk = (t, col = "#38bdf8") => {
  const c = el("div", glass + "padding:14px 16px");
  const v = el("div", "font-size:17px;font-weight:700;color:" + col, "-");
  c.append(el("div", "font-size:12px;color:#94a3b8;margin-bottom:5px", t), v);
  grd.append(c); return v;
};
const pV = mk("سعر SOL اللحظي", "#38bdf8");
const rsiV = mk("مؤشر RSI (14)", "#f59e0b");
const posV = mk("وضع البوت", "#fbbf24");
const pnlV = mk("صافي الربح (الصافي)", "#10b981");
const winV = mk("نسبة النجاح", "#60a5fa");
const uV = mk("رصيد USDC", "#34d399");
const sV = mk("رصيد SOL", "#c084fc");

const ctrlBox = el("div", glass + "padding:14px 18px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px");
ctrlBox.className = "nx-controls";
const lockInfo = el("span", "font-size:13px;color:#94a3b8", "🔒 التحكم والأرصدة مقفلة بكلمة مرور");
const btnGrp = el("div", "display:flex;gap:8px;flex-wrap:wrap;align-items:center");
const mkBtn = (txt, bg, col) => {
  const b = el("button", "padding:8px 13px;border-radius:10px;border:1px solid " + col + ";background:" + bg + ";color:" + col + ";font-weight:600;font-size:13px;cursor:pointer;transition:all 0.2s", txt);
  b.onmouseenter = () => b.style.opacity = "0.82";
  b.onmouseleave = () => b.style.opacity = "1";
  return b;
};
const unlockBtn = mkBtn("🔑 فتح القفل", "#38bdf822", "#38bdf8");
const pauseBtn = mkBtn("▶️ تشغيل / إيقاف", "#10b98122", "#10b981");
const buyBtn = mkBtn("🟢 شراء يدوي", "#10b98122", "#10b981");
const sellBtn = mkBtn("🔴 بيع طارئ", "#ef444422", "#ef4444");
const settingsToggleBtn = mkBtn("⚙️ لوحة الإعدادات الكاملة", "#a855f722", "#a855f7");
const reclaimBtn = mkBtn("♻️ استرداد إيجار SOL", "#f59e0b22", "#f59e0b");
const resetBtn = mkBtn("🧹 مسح السجل", "#94a3b822", "#94a3b8");

const adminBtns = [pauseBtn, buyBtn, sellBtn, settingsToggleBtn, reclaimBtn, resetBtn];
adminBtns.forEach(b => b.style.display = "none");
btnGrp.append(unlockBtn, ...adminBtns);
ctrlBox.append(lockInfo, btnGrp);

const settingsPanel = el("div", glass + "padding:18px;margin-bottom:16px;display:none;border:1px solid rgba(168,85,247,0.35)");
settingsPanel.className = "nx-settings";
const spHead = el("div", "display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1px solid rgba(148,163,184,0.15);padding-bottom:10px");
spHead.append(el("span", "font-size:15px;font-weight:700;color:#e2e8f0", "⚙️ التحكم الكامل في استراتيجية البوت والغاز والمنصة"), el("span", "font-size:12px;color:#a855f7", "تُطبق التغييرات فوراً في الرام"));

const spGrid = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:14px");
const inputStyle = "width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.25);background:rgba(9,13,22,0.85);color:#f8fafc;font-size:13px;margin-top:4px";

const mkField = (label, type = "number", step = "0.01", options = null) => {
  const box = el("div", "");
  box.append(el("label", "font-size:12px;color:#94a3b8;display:block", label));
  let inp;
  if (options) {
    inp = document.createElement("select");
    inp.style.cssText = inputStyle;
    options.forEach(o => {
      const opt = document.createElement("option");
      opt.value = o.val; opt.innerText = o.txt;
      inp.append(opt);
    });
  } else {
    inp = document.createElement("input");
    inp.type = type; inp.step = step;
    inp.style.cssText = inputStyle;
  }
  box.append(inp);
  spGrid.append(box);
  return inp;
};

const inDex = mkField("منفذ التداول الأساسي (DEX)", "select", "", [
  { val: "JUPITER", txt: "Jupiter (أقل عمولة + احتياطي Raydium)" },
  { val: "RAYDIUM", txt: "Raydium (مباشر + احتياطي Jupiter)" }
]);
const inFee = mkField("مستوى رسوم الغاز (Priority Fee)", "select", "", [
  { val: "20000", txt: "اقتصادي جداً (توفير 85% غاز)" },
  { val: "35000", txt: "متوازن موصى به (توفير 80% غاز)" },
  { val: "80000", txt: "سريع (لوقت الازدحام)" },
  { val: "150000", txt: "فائق السرعة" }
]);
const inTradeSol = mkField("حجم الصفقة (SOL)", "number", "0.01");
const inSlippage = mkField("الانزلاق السعري المسموح (%)", "number", "0.1");
const inDip = mkField("نسبة الهبوط لترقب القاع (%)", "number", "0.1");
const inBounce = mkField("نسبة الارتداد للشراء (%)", "number", "0.05");
const inRsi = mkField("الحد الأقصى لـ RSI للشراء", "number", "1");
const inTp = mkField("هدف تفعيل جني الربح (%)", "number", "0.1");
const inTrail = mkField("التراجع من القمة للبيع (%)", "number", "0.05");
const inSl = mkField("نسبة وقف الخسارة (%)", "number", "0.1");
const inMaxLoss = mkField("إيقاف تلقائي بعد X خسائر", "number", "1");
const inCooldown = mkField("مدة التهدئة بعد الخسارة (دقيقة)", "number", "1");
const inCancelBounce = mkField("إلغاء ترقب القاع بعد ارتداد (%)", "number", "0.1");
const inDailyLoss = mkField("حد الخسارة اليومية بالدولار", "number", "0.1");
const inEmaGap = mkField("السماح بالابتعاد عن EMA (%)", "number", "0.1");
const inSizePct = mkField("نسبة الرصيد لكل صفقة (%)", "number", "1");
const inMinNet = mkField("أقل صافي ربح للبيع (%)", "number", "0.05");
const inRequireUptrend = mkField("اشتراط اتجاه صاعد", "select", "", [{val:"true",txt:"مفعل"},{val:"false",txt:"معطل"}]);
const inDynamicSize = mkField("حجم صفقة ديناميكي حسب الرصيد", "select", "", [{val:"true",txt:"مفعل"},{val:"false",txt:"معطل"}]);

const saveCfgBtn = mkBtn("💾 حفظ وتطبيق الإعدادات فوراً", "#10b98133", "#10b981");
saveCfgBtn.style.width = "100%";
saveCfgBtn.style.padding = "10px";
settingsPanel.append(spHead, spGrid, saveCfgBtn);

settingsToggleBtn.onclick = () => {
  const isHidden = settingsPanel.style.display === "none";
  settingsPanel.style.display = isHidden ? "block" : "none";
  if (isHidden && latestData?.cfg) {
    const c = latestData.cfg;
    inDex.value = c.dexEngine;
    inFee.value = String(c.maxFeeMicroLamports);
    inTradeSol.value = c.tradeSol;
    inSlippage.value = (c.slippageBps / 100).toFixed(2);
    inDip.value = c.dipTrigger;
    inBounce.value = c.buyBounce;
    inRsi.value = c.rsiMaxBuy;
    inTp.value = c.profitTrigger;
    inTrail.value = c.trailDrop;
    inSl.value = c.stopLoss;
    inMaxLoss.value = c.maxConsecutiveLoss;
    inCooldown.value = c.cooldownMinutes;
    inCancelBounce.value = c.cancelDipBounce;
    inDailyLoss.value = c.maxDailyLoss;
    inEmaGap.value = c.emaTrendGapPct;
    inSizePct.value = c.sizePctOfBalance;
    inMinNet.value = c.minNetProfitPct;
    inRequireUptrend.value = String(c.requireUptrend);
    inDynamicSize.value = String(c.useDynamicSize);
  }
};

saveCfgBtn.onclick = () => {
  sendCmd("UPDATE_CFG", {
    dexEngine: inDex.value,
    maxFeeMicroLamports: Number(inFee.value),
    tradeSol: Number(inTradeSol.value),
    slippageBps: Math.round(Number(inSlippage.value) * 100),
    dipTrigger: Number(inDip.value),
    buyBounce: Number(inBounce.value),
    rsiMaxBuy: Number(inRsi.value),
    profitTrigger: Number(inTp.value),
    trailDrop: Number(inTrail.value),
    stopLoss: Number(inSl.value),
    maxConsecutiveLoss: Number(inMaxLoss.value),
    cooldownMinutes: Number(inCooldown.value),
    cancelDipBounce: Number(inCancelBounce.value),
    maxDailyLoss: Number(inDailyLoss.value),
    emaTrendGapPct: Number(inEmaGap.value),
    sizePctOfBalance: Number(inSizePct.value),
    minNetProfitPct: Number(inMinNet.value),
    requireUptrend: inRequireUptrend.value === "true",
    useDynamicSize: inDynamicSize.value === "true"
  });
};

let adminPass = sessionStorage.getItem("sol_admin_pass") || "";
function updateLockUI() {
  const unlocked = Boolean(adminPass);
  unlockBtn.innerText = unlocked ? "🔒 قفل التحكم" : "🔑 فتح القفل";
  lockInfo.innerText = unlocked ? "🛡️ وضع التحكم الكامل مفعل (الأرصدة والإعدادات متاحة)" : "🔒 الأرصدة والتحكم مخفية (اضغط فتح القفل لإدخال ADMIN_PASS)";
  lockInfo.style.color = unlocked ? "#10b981" : "#94a3b8";
  adminBtns.forEach(b => b.style.display = unlocked ? "inline-block" : "none");
  if (!unlocked) settingsPanel.style.display = "none";
}
updateLockUI();

unlockBtn.onclick = () => {
  if (adminPass) {
    adminPass = "";
    sessionStorage.removeItem("sol_admin_pass");
    updateLockUI();
    ref();
    return;
  }
  const p = prompt("أدخل كلمة المرور السرية (ADMIN_PASS):");
  if (p && p.trim()) {
    adminPass = p.trim();
    sessionStorage.setItem("sol_admin_pass", adminPass);
    updateLockUI();
    ref();
  }
};

async function sendCmd(action, payload = {}) {
  if (!adminPass) return alert("يرجى إدخال كلمة المرور أولاً");
  if (["BUY", "SELL", "RESET_STATS", "RECLAIM_RENT"].includes(action) && !confirm("هل أنت متأكد من تنفيذ الأمر: " + action + " ؟")) return;
  try {
    const res = await fetch("/api/control", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-pass": adminPass },
      body: JSON.stringify({ action, ...payload })
    });
    const j = await res.json();
    if (!res.ok) {
      alert("❌ مرفوض: " + (j.error || "حدث خطأ"));
      if (res.status === 401) {
        adminPass = "";
        sessionStorage.removeItem("sol_admin_pass");
        updateLockUI();
      }
      return;
    }
    if (j.msg) alert(j.msg);
    ref();
  } catch {
    alert("⚠️ تعذر الاتصال بالخادم");
  }
}
pauseBtn.onclick = () => sendCmd("TOGGLE_PAUSE");
buyBtn.onclick = () => sendCmd("BUY");
sellBtn.onclick = () => sendCmd("SELL");
reclaimBtn.onclick = () => sendCmd("RECLAIM_RENT");
resetBtn.onclick = () => sendCmd("RESET_STATS");

const chartWrap = el("div", glass + "padding:16px;margin-bottom:16px;position:relative");
chartWrap.className = "nx-chart";
const chartHead = el("div", "display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px");
chartHead.append(el("span", "font-size:14px;font-weight:600;color:#e2e8f0", "📊 مخطط الشموع اليابانية متعدد الأطر + EMA 20"), el("span", "font-size:12px;color:#94a3b8", "🟡 EMA 20 | 🟣 الدخول | 🟢 الهدف | 🔴 وقف الخسارة"));
const timeframeBar = el("div", "display:flex;gap:7px;flex-wrap:wrap;margin:0 0 12px");
let selectedTimeframe = 1;
const timeframeButtons = new Map();
for (const tf of [1, 5, 15, 60]) {
  const label = tf === 60 ? "1 ساعة" : `${tf} دقيقة`;
  const b = mkBtn(label, tf === 1 ? "#38bdf833" : "#0f172a", tf === 1 ? "#38bdf8" : "#94a3b8");
  b.onclick = () => {
    selectedTimeframe = tf;
    timeframeButtons.forEach((button, key) => {
      button.style.background = key === tf ? "#38bdf833" : "#0f172a";
      button.style.borderColor = key === tf ? "#38bdf8" : "#475569";
      button.style.color = key === tf ? "#38bdf8" : "#94a3b8";
    });
    ref();
  };
  timeframeButtons.set(tf, b);
  timeframeBar.append(b);
}
const ramStatus = el("span", "align-self:center;margin-inline-start:6px;color:#94a3b8;font-size:11px", "RAM فقط · مسح تلقائي كل ساعة");
timeframeBar.append(ramStatus);
const tip = el("div", "position:absolute;top:52px;right:24px;background:rgba(15,23,42,0.94);border:1px solid rgba(56,189,248,0.4);padding:6px 12px;border-radius:8px;font-size:12px;font-family:monospace;color:#e2e8f0;pointer-events:none;display:none;direction:ltr", "");
const cvs = document.createElement("canvas");
cvs.style.cssText = "width:100%;height:360px;display:block;border-radius:10px;background:rgba(8,12,22,0.8);cursor:crosshair";
chartWrap.append(chartHead, timeframeBar, tip, cvs);

const lBox = el("div", glass + "padding:16px");
lBox.className = "nx-log";
const lLst = el("div", "max-height:240px;overflow-y:auto;font-family:monospace;font-size:12px;line-height:1.7");
lBox.append(el("div", "font-size:14px;font-weight:600;color:#e2e8f0;margin-bottom:10px", "📜 السجل المباشر والمؤشرات"), lLst);

document.body.append(topB, grd, ctrlBox, settingsPanel, chartWrap, lBox);

let latestData = null, smoothPrice = 0, lastLogHash = "", hoverX = -1, chartDirty = true, statusRequestInFlight = false;

cvs.addEventListener("mousemove", e => { const r = cvs.getBoundingClientRect(); hoverX = e.clientX - r.left; chartDirty = true; });
cvs.addEventListener("mouseleave", () => { hoverX = -1; tip.style.display = "none"; chartDirty = true; });
cvs.addEventListener("touchmove", e => { if (e.touches[0]) { const r = cvs.getBoundingClientRect(); hoverX = e.touches[0].clientX - r.left; chartDirty = true; } }, {passive:true});

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const W = cvs.clientWidth, H = cvs.clientHeight || 360;
  if (cvs.width !== Math.round(W * dpr) || cvs.height !== Math.round(H * dpr)) {
    cvs.width = W * dpr; cvs.height = H * dpr;
    chartDirty = true;
  }
}
window.addEventListener("resize", resizeCanvas);

function renderLoop() {
  requestAnimationFrame(renderLoop);
  if (!latestData || !latestData.candles || !latestData.candles.length) return;

  const targetP = Number(latestData.lastPrice || 0);
  if (smoothPrice === 0) smoothPrice = targetP;
  else smoothPrice += (targetP - smoothPrice) * 0.14;

  pV.innerText = "$" + smoothPrice.toFixed(2);
  if (!chartDirty && Math.abs(targetP - smoothPrice) < 0.015) return;
  chartDirty = false;

  resizeCanvas();
  const dpr = window.devicePixelRatio || 1;
  const W = cvs.clientWidth, H = cvs.clientHeight || 360;
  const ctx = cvs.getContext("2d");
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, W, H);

  const list = latestData.candles.map((c, idx) =>
    idx === latestData.candles.length - 1
      ? { ...c, close: smoothPrice, high: Math.max(c.high, smoothPrice), low: Math.min(c.low, smoothPrice) }
      : c
  );

  const padL = 12, padR = 68, padT = 20, padB = 28;
  const plotW = W - padL - padR, plotH = H - padT - padB;

  const ep = Number(latestData.entryPrice || 0);
  const tp = ep > 0 ? ep * (1 + latestData.cfg.profitTrigger / 100) : 0;
  const sl = ep > 0 ? ep * (1 - latestData.cfg.stopLoss / 100) : 0;

  let minP = Infinity, maxP = -Infinity;
  list.forEach(c => { if (c.low < minP) minP = c.low; if (c.high > maxP) maxP = c.high; });
  if (ep > 0 && latestData.position === "SOL") {
    minP = Math.min(minP, sl); maxP = Math.max(maxP, tp);
  }
  const span = Math.max(maxP - minP, 0.05);
  minP -= span * 0.08; maxP += span * 0.08;
  const yOf = p => padT + ((maxP - p) / (maxP - minP)) * plotH;

  ctx.strokeStyle = "rgba(148,163,184,0.09)";
  ctx.lineWidth = 1;
  ctx.font = "11px monospace";
  ctx.fillStyle = "#94a3b8";
  for (let i = 0; i <= 5; i++) {
    const val = minP + ((maxP - minP) * (i / 5));
    const y = yOf(val);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    ctx.fillText("$" + val.toFixed(2), W - padR + 6, y + 4);
  }

  if (ep > 0 && latestData.position === "SOL") {
    const drawLvl = (price, color, label) => {
      const y = yOf(price);
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillText(label + " $" + price.toFixed(2), padL + 6, y - 4);
      ctx.restore();
    };
    drawLvl(ep, "#c084fc", "Entry");
    drawLvl(tp, "#10b981", "TP");
    drawLvl(sl, "#ef4444", "SL");
  }

  const count = list.length;
  const step = plotW / Math.max(count, 15);
  const bodyW = Math.max(Math.min(step * 0.65, 14), 3);

  const ema = latestData.ema || [];
  if (ema.length > 1) {
    ctx.beginPath();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1.8;
    ema.forEach((v, i) => {
      const x = padL + i * step + step / 2, y = yOf(v);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  list.forEach((c, i) => {
    const x = padL + i * step + step / 2;
    const isUp = c.close >= c.open;
    const col = isUp ? "#10b981" : "#ef4444";
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = 1.3;

    ctx.beginPath();
    ctx.moveTo(x, yOf(c.high));
    ctx.lineTo(x, yOf(c.low));
    ctx.stroke();

    const yO = yOf(c.open), yC = yOf(c.close);
    ctx.fillRect(x - bodyW / 2, Math.min(yO, yC), bodyW, Math.max(Math.abs(yC - yO), 2));

    (latestData.markers || []).forEach(m => {
      if (m.time >= c.time && m.time < c.time + selectedTimeframe * 60) {
        const isBuy = m.type === "BUY";
        const my = isBuy ? yOf(c.low) + 14 : yOf(c.high) - 14;
        ctx.fillStyle = isBuy ? "#10b981" : "#ef4444";
        ctx.beginPath();
        if (isBuy) { ctx.moveTo(x, my - 8); ctx.lineTo(x - 6, my + 4); ctx.lineTo(x + 6, my + 4); }
        else { ctx.moveTo(x, my + 8); ctx.lineTo(x - 6, my - 4); ctx.lineTo(x + 6, my - 4); }
        ctx.fill();
      }
    });

    if (i % Math.ceil(count / 6) === 0) {
      const d = new Date(c.time * 1000);
      const lbl = d.getHours().toString().padStart(2, "0") + ":" + d.getMinutes().toString().padStart(2, "0");
      ctx.fillStyle = "#64748b";
      ctx.fillText(lbl, x - 14, H - 8);
    }
  });

  if (hoverX >= padL && hoverX <= W - padR) {
    const idx = Math.min(Math.max(Math.floor((hoverX - padL) / step), 0), list.length - 1);
    const hc = list[idx];
    if (hc) {
      const hx = padL + idx * step + step / 2;
      ctx.strokeStyle = "rgba(226,232,240,0.25)";
      ctx.beginPath(); ctx.moveTo(hx, padT); ctx.lineTo(hx, H - padB); ctx.stroke();
      const d = new Date(hc.time * 1000);
      const ts = d.getHours().toString().padStart(2, "0") + ":" + d.getMinutes().toString().padStart(2, "0");
      tip.style.display = "block";
      tip.innerText = `[${ts}] O:$${hc.open.toFixed(2)} H:$${hc.high.toFixed(2)} L:$${hc.low.toFixed(2)} C:$${hc.close.toFixed(2)}`;
    }
  }

  if (smoothPrice > 0) {
    const ly = yOf(smoothPrice);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#38bdf8";
    ctx.beginPath(); ctx.moveTo(padL, ly); ctx.lineTo(W - padR, ly); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(W - padR + 2, ly - 9, padR - 4, 18);
    ctx.fillStyle = "#ffffff";
    ctx.fillText("$" + smoothPrice.toFixed(2), W - padR + 5, ly + 4);
  }
  ctx.restore();
}

async function ref() {
  if (statusRequestInFlight) return;
  statusRequestInFlight = true;
  try {
    const headers = adminPass ? { "x-admin-pass": adminPass } : {};
    const res = await fetch(`/api/status?timeframe=${selectedTimeframe}`, { headers, cache: "no-store", signal: AbortSignal.timeout(7000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const d = await res.json();
    latestData = d;
    chartDirty = true;
    const resetIn = Math.max(0, Math.ceil((Number(d.nextChartResetAt || 0) - Date.now()) / 60000));
    ramStatus.innerText = `RAM فقط · تنظيف بعد ${resetIn} دقيقة`;
    chartHead.firstChild.innerText = `📊 الشموع اليابانية (${selectedTimeframe === 60 ? "1 ساعة" : selectedTimeframe + " دقيقة"}) + EMA 20`;

    bdg.innerText = (d.isReal ? "🟢 محفظة حقيقية" : "🧪 محاكاة تجريبية") + " | " + d.cfg.dexEngine + (d.strategyReady ? " | الاستراتيجية جاهزة" : " | يجمع بيانات الشموع");
    bdg.style.color = d.isReal ? "#10b981" : "#f59e0b";
    bdg.style.borderColor = d.isReal ? "#10b981" : "#f59e0b";
    bdg.style.background = d.isReal ? "#10b98122" : "#f59e0b22";

    const rsi = Number(d.rsi || 50);
    rsiV.innerText = rsi.toFixed(1);
    rsiV.style.color = rsi <= d.cfg.rsiMaxBuy ? "#10b981" : rsi >= 70 ? "#ef4444" : "#f59e0b";

    posV.innerText = d.isPaused ? "⏸️ متوقف مؤقتاً" : (d.position === "SOL" ? "🚀 داخل صفقة (SOL)" : "🔎 يترقب فرصة (USDC)");
    posV.style.color = d.isPaused ? "#94a3b8" : (d.position === "SOL" ? "#38bdf8" : "#fbbf24");
    pauseBtn.innerText = d.isPaused ? "▶️ استئناف التداول" : "⏸️ إيقاف مؤقت";

    const pnl = Number(d.totalPnL || 0);
    pnlV.innerText = (pnl >= 0 ? "+" : "") + "$" + pnl.toFixed(2);
    pnlV.style.color = pnl >= 0 ? "#10b981" : "#ef4444";

    const totalT = d.winCount + d.lossCount;
    const rate = totalT > 0 ? ((d.winCount / totalT) * 100).toFixed(0) + "% (" + d.winCount + "/" + totalT + ")" : "0% (0/0)";
    winV.innerText = rate;

    if (d.authorized) {
      uV.innerText = "$" + Number(d.usdcBal || 0).toFixed(2);
      sV.innerText = Number(d.solBal || 0).toFixed(4) + " SOL";
    } else {
      uV.innerText = "****";
      sV.innerText = "****";
    }

    const hash = (d.logs || []).join("|");
    if (hash !== lastLogHash) {
      lastLogHash = hash;
      lLst.innerHTML = "";
      (d.logs || []).forEach(line => {
        const row = el("div", "padding:4px 8px;border-bottom:1px solid rgba(148,163,184,0.08);color:#cbd5e1", line);
        lLst.append(row);
      });
    }
  } catch (e) {
    bdg.innerText = "⚠️ تعذر تحديث البيانات";
    bdg.style.color = "#ff667f";
  } finally {
    statusRequestInFlight = false;
  }
}

requestAnimationFrame(renderLoop);
ref();
setInterval(ref, 2500);

// ============================================================
// Premium trading-terminal layout (presentation only).
// Trading logic, API routes, commands and data polling are unchanged.
// ============================================================
document.body.classList.add("nox-dashboard");
[topB, grd, ctrlBox, settingsPanel, chartWrap, lBox].forEach((node, i) => {
  node.classList.add(["nox-header","nox-stats","nox-controls","nox-settings","nox-chart","nox-activity"][i]);
});
themeStyle.textContent += `
.nox-dashboard{
  width:min(100%,1480px)!important;max-width:1480px!important;margin:0 auto!important;
  padding:22px!important;box-sizing:border-box!important;display:grid!important;
  grid-template-columns:minmax(0,1.18fr) minmax(320px,.82fr);
  grid-template-areas:"header header" "chart stats" "controls activity" "settings settings";
  gap:16px!important;align-items:start;
  background:radial-gradient(ellipse at 12% 0%,rgba(37,99,235,.16),transparent 36%),#070b14!important;
}
.nox-dashboard>.nox-header{grid-area:header;margin:0!important;min-height:66px;padding:14px 20px!important;position:relative}
.nox-dashboard>.nox-stats{grid-area:stats;margin:0!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}
.nox-dashboard>.nox-stats>div{min-height:76px;padding:15px!important;border-radius:14px!important;background:linear-gradient(145deg,rgba(20,30,51,.96),rgba(10,16,29,.96))!important;border:1px solid rgba(100,150,220,.15)!important;box-shadow:0 10px 28px rgba(0,0,0,.2)!important}
.nox-dashboard>.nox-stats>div:first-child{grid-column:span 2;min-height:94px}
.nox-dashboard>.nox-stats>div:first-child>div:last-child{font-size:27px!important}
.nox-dashboard>.nox-controls{grid-area:controls;margin:0!important;align-items:flex-start!important;flex-direction:column!important;padding:17px!important}
.nox-dashboard>.nox-controls>div:last-child{width:100%;display:flex;flex-wrap:wrap;gap:9px!important}
.nox-dashboard>.nox-controls button{min-height:40px;padding:9px 13px!important;border-radius:10px!important}
.nox-dashboard>.nox-settings{grid-area:settings;margin:0!important}
.nox-dashboard>.nox-chart{grid-area:chart;margin:0!important;min-width:0;padding:18px!important}
.nox-dashboard>.nox-chart canvas{height:360px!important;background:linear-gradient(180deg,rgba(7,13,26,.98),rgba(8,13,24,.72))!important;border:1px solid rgba(100,140,200,.10)}
.nox-dashboard>.nox-activity{grid-area:activity;min-width:0;padding:17px!important;margin:0!important}
.nox-dashboard .theme-switcher{margin-inline-start:auto}
.nox-dashboard .theme-switcher button{border-color:rgba(125,160,210,.25);background:rgba(20,35,60,.55);padding:8px 12px}
.nox-dashboard button{transition:transform .16s ease,filter .16s ease,box-shadow .16s ease}
.nox-dashboard button:hover{filter:brightness(1.13);transform:translateY(-1px)}
.nox-dashboard input,.nox-dashboard select{min-height:40px;border-radius:10px!important}
.nox-dashboard .nox-chart,.nox-dashboard .nox-activity,.nox-dashboard .nox-controls,.nox-dashboard .nox-settings,.nox-dashboard .nox-header{
  border-color:rgba(100,150,220,.17)!important;box-shadow:0 14px 36px rgba(0,0,0,.24)!important
}
.nox-dashboard .nox-activity>div:last-child{max-height:390px!important;overflow:auto!important}
.nox-dashboard[data-theme="light"],body[data-theme="light"].nox-dashboard{background:linear-gradient(135deg,#edf3fa,#e4ebf5)!important;color:#152238!important}
body[data-theme="light"].nox-dashboard>.nox-stats>div{background:linear-gradient(145deg,#fff,#f5f8fc)!important;border-color:#d7e0ec!important;box-shadow:0 8px 24px rgba(30,50,80,.07)!important}
body[data-theme="light"].nox-dashboard>.nox-header,body[data-theme="light"].nox-dashboard>.nox-chart,body[data-theme="light"].nox-dashboard>.nox-activity,body[data-theme="light"].nox-dashboard>.nox-controls,body[data-theme="light"].nox-dashboard>.nox-settings{background:rgba(255,255,255,.92)!important;border-color:#d6e0ed!important;color:#172033!important}
body[data-theme="light"].nox-dashboard .nox-chart canvas{background:#f8fbff!important}
body[data-theme="emerald"].nox-dashboard{background:radial-gradient(ellipse at 12% 0%,rgba(5,150,105,.18),transparent 38%),#04120f!important}
body[data-theme="emerald"].nox-dashboard>.nox-stats>div{background:linear-gradient(145deg,rgba(6,45,37,.97),rgba(4,25,23,.97))!important;border-color:rgba(52,211,153,.18)!important}
body[data-theme="cyber"].nox-dashboard{background:radial-gradient(ellipse at 12% 0%,rgba(168,85,247,.2),transparent 38%),#0c0615!important}
body[data-theme="cyber"].nox-dashboard>.nox-stats>div{background:linear-gradient(145deg,rgba(42,17,61,.97),rgba(20,9,35,.97))!important;border-color:rgba(216,120,255,.2)!important}
@media(max-width:900px){
  .nox-dashboard{grid-template-columns:minmax(0,1fr) minmax(260px,.85fr);gap:12px!important;padding:14px!important}
  .nox-dashboard>.nox-header{grid-column:1/-1}
  .nox-dashboard>.nox-chart{grid-column:1}
  .nox-dashboard>.nox-stats{grid-column:2}
}
@media(max-width:650px){
  .nox-dashboard{display:flex!important;flex-direction:column!important;padding:10px!important;gap:11px!important}
  .nox-dashboard>.nox-header,.nox-dashboard>.nox-stats,.nox-dashboard>.nox-controls,.nox-dashboard>.nox-settings,.nox-dashboard>.nox-chart,.nox-dashboard>.nox-activity{width:100%;box-sizing:border-box}
  .nox-dashboard>.nox-header{padding:13px!important;gap:10px!important}
  .nox-dashboard>.nox-header h2{font-size:16px!important}
  .nox-dashboard>.nox-stats{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}
  .nox-dashboard>.nox-stats>div{min-height:68px;padding:12px!important}
  .nox-dashboard>.nox-chart{padding:12px!important}
  .nox-dashboard>.nox-chart canvas{height:300px!important}
  .nox-dashboard>.nox-controls>div:last-child{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
  .nox-dashboard>.nox-controls button{width:100%;font-size:12px!important}
  .nox-dashboard .theme-switcher{width:100%;margin:0}
  .nox-dashboard .theme-switcher button{flex:1}
}
`;
