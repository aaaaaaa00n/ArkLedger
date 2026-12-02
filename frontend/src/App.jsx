import { useEffect, useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Wallet,
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Languages,
  EyeOff,
  Anchor,
  Activity,
  Flame,
} from "lucide-react";

const SCAM_SCENARIOS = [
  {
    id: "scam-1",
    channel: "SMS · Fake-KYC / Urgency",
    sender: "+88017XXXX412",
    bn: "জরুরি নোটিশ: আপনার bKash একাউন্ট KYC আপডেট না থাকায় ২৪ ঘন্টায় বন্ধ হবে। এখনই *247# ডায়াল করে PIN ও OTP দিন অথবা লিংকে যান: bkash-kyc-bd.info",
    en: "URGENT: Your bKash account lacks KYC and will suspend in 24h. Dial *247# and share PIN/OTP or visit bkash-kyc-bd.info immediately.",
    isScam: true,
    tactic: "urgency-fear + fake-KYC + spoofed-link/OTP",
    redFlags: [
      "২৪ ঘন্টায় বন্ধ (Artificial panic)",
      "PIN ও OTP দিন (Real MFS never asks)",
      "bkash-kyc-bd.info (Spoofed URL)",
    ],
    feedback:
      "MFS providers never ask for your PIN/OTP or suspend accounts via unofficial links. Verify only inside the official app or by calling 16247.",
  },
  {
    id: "scam-2",
    channel: "SMS · Freelancer / Job Deposit Bait",
    sender: "+88019XXXX884",
    bn: "অভিনন্দন! আপনার পার্ট-টাইম অনলাইন জব কনফার্ম হয়েছে। আজকের টাস্ক আনলক করতে ১,৫০০ টাকা ভেরিফিকেশন ফি পাঠান (১০ মিনিটে ৩,০০০ টাকা রিটার্ন)।",
    en: "Congrats! Your part-time remote job is confirmed. Send Tk 1,500 verification deposit now to unlock tasks (Tk 3,000 instant return in 10 min).",
    isScam: true,
    tactic: "prize-bait / job-scam + urgency-fear",
    redFlags: [
      "ভেরিফিকেশন ফি পাঠান (Upfront fee trap)",
      "১০ মিনিটে দ্বিগুণ রিটার্ন (Guaranteed profit bait)",
    ],
    feedback:
      "Legitimate employers never ask you to deposit money via MFS to unlock salary or tasks. This is the #1 youth scam vector in Bangladesh.",
  },
  {
    id: "scam-3",
    channel: "SMS · Official Fee Receipt",
    sender: "bKash",
    bn: "Cash Out Tk 2,000.00 to 018XXXX901 successful. Fee Tk 37.00. Balance Tk 4,163.00. TrxID 9K8L2M4P.",
    en: "Cash Out Tk 2,000.00 to 018XXXX901 successful. Fee Tk 37.00. Balance Tk 4,163.00. TrxID 9K8L2M4P.",
    isScam: false,
    tactic: "legitimate-receipt (No action requested)",
    redFlags: [
      "Verified sender header (bKash)",
      "Zero URLs, zero PIN/OTP requests, valid TrxID",
    ],
    feedback:
      "Safe receipt! Notice the Tk 37 cash-out fee—My Finance tracks cumulative silent fee drains like this without ever touching your inbox.",
  },
];

const SAMPLE_SMS = [
  {
    label: "bKash Cash-Out",
    raw: "Cash Out Tk 2,000.00 to 01819001122 successful. Fee Tk 37.00. Balance Tk 4,163.00. TrxID 9K8L2M4P.",
    parsed: {
      id: "tx-9K8L2M4P",
      provider: "bKash",
      type: "Cash Out",
      amount: 2000,
      fee: 37,
      balance: 4163,
      counterparty: "01819001122",
      trxId: "9K8L2M4P",
    },
  },
  {
    label: "Nagad Send Money",
    raw: "Send Money Tk 1,500.00 to 01755009988 successful. Charge Tk 5.00. Balance Tk 2,658.00. TrxID 7N2X9Q1W.",
    parsed: {
      id: "tx-7N2X9Q1W",
      provider: "Nagad",
      type: "Send Money",
      amount: 1500,
      fee: 5,
      balance: 2658,
      counterparty: "01755009988",
      trxId: "7N2X9Q1W",
    },
  },
];

function formatTk(amount) {
  return `Tk ${Math.round(amount).toLocaleString("en-US")}`;
}

export default function App() {
  const [tab, setTab] = useState("arena");
  const [lang, setLang] = useState("bn");

  // Sync <html lang="..."> with BN/EN toggle for screen readers & translation
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Zone A: Trial Arena State
  const [scamIdx, setScamIdx] = useState(0);
  const [choice, setChoice] = useState(null);
  const [unanchoredAC, setUnanchoredAC] = useState(120);
  const [bankedAC, setBankedAC] = useState(240);
  const [quarantinedAC, setQuarantinedAC] = useState(0);
  const [burnedAC, setBurnedAC] = useState(0);
  const [breachScenarioIdx, setBreachScenarioIdx] = useState(null);
  const [reclaimMode, setReclaimMode] = useState(false);
  const [reclaimUsedForBreach, setReclaimUsedForBreach] = useState(false);
  const [reclaimOutcome, setReclaimOutcome] = useState(null); // "recovered" | "burned" | null
  const [wardenChoice, setWardenChoice] = useState(null);

  // Zone B: My Finance State (each logged item carries a stable id)
  const [smsInput, setSmsInput] = useState(SAMPLE_SMS[0].raw);
  const [parsedLog, setParsedLog] = useState([SAMPLE_SMS[0].parsed]);
  const [parseNotice, setParseNotice] = useState(null);

  const curScam = SCAM_SCENARIOS[scamIdx];
  const replayPending =
    reclaimMode || (quarantinedAC > 0 && !reclaimUsedForBreach);

  const handleScamGuess = (guessScam) => {
    if (choice !== null) return;
    setChoice(guessScam);
    const isCorrect = guessScam === curScam.isScam;

    // 1x Reclamation Replay resolution
    if (reclaimMode) {
      if (isCorrect) {
        setUnanchoredAC((v) => v + quarantinedAC + 60);
        setQuarantinedAC(0);
        setReclaimOutcome("recovered");
      } else {
        setBurnedAC((b) => b + quarantinedAC);
        setQuarantinedAC(0);
        setReclaimOutcome("burned");
      }
      setReclaimMode(false);
      setBreachScenarioIdx(null);
      return;
    }

    // Standard encounter resolution
    setReclaimOutcome(null);
    if (isCorrect) {
      setUnanchoredAC((v) => v + 60);
    } else if (unanchoredAC > 0) {
      setQuarantinedAC((q) => q + unanchoredAC);
      setUnanchoredAC(0);
      setBreachScenarioIdx(scamIdx);
      setReclaimUsedForBreach(false);
    }
  };

  const handleStartReclamation = () => {
    if (quarantinedAC <= 0 || reclaimUsedForBreach || breachScenarioIdx === null) {
      return;
    }
    setScamIdx(breachScenarioIdx);
    setChoice(null);
    setReclaimMode(true);
    setReclaimUsedForBreach(true);
    setReclaimOutcome(null);
  };

  const handleNextScenario = () => {
    if (replayPending) return;
    setChoice(null);
    setReclaimOutcome(null);
    setScamIdx((i) => (i + 1) % SCAM_SCENARIOS.length);
  };

  const handleRelayAnchor = () => {
    if (unanchoredAC === 0) return;
    setBankedAC((b) => b + unanchoredAC);
    setUnanchoredAC(0);
  };

  const handleMockParse = () => {
    const trimmed = smsInput.trim();
    if (!trimmed) {
      setParseNotice({ type: "warn", text: "Paste an SMS first." });
      return;
    }

    const matchedSample = SAMPLE_SMS.find((s) =>
      trimmed.includes(s.parsed.trxId)
    );
    const candidate = matchedSample
      ? matchedSample.parsed
      : {
          id: "tx-MOCK-UI",
          provider: trimmed.toLowerCase().includes("nagad") ? "Nagad" : "bKash",
          type: "Sample Preview",
          amount: 1000,
          fee: 19,
          balance: 3200,
          counterparty: "01XXXXXXXXX",
          trxId: "MOCK-UI",
        };

    const alreadyLogged = parsedLog.some(
      (item) => item.trxId === candidate.trxId
    );
    if (alreadyLogged) {
      setParseNotice({
        type: "warn",
        text: `TrxID ${candidate.trxId} is already logged — duplicate skipped so fees are not double-counted.`,
      });
      return;
    }

    setParsedLog((prev) => [candidate, ...prev]);
    setParseNotice({
      type: "ok",
      text: `Logged ${candidate.provider} ${candidate.type} (${candidate.trxId}).`,
    });
  };

  const totalFees = parsedLog.reduce((sum, item) => sum + item.fee, 0);
  const latestBalance = parsedLog[0]?.balance ?? 4163;
  const trailingDailyBurn = 350;
  const cashCrunchDays = (latestBalance / trailingDailyBurn).toFixed(1);

  return (
    <div className="relative min-h-screen bg-[#030906] text-[#e6f4ec] p-4 md:p-8 overflow-hidden">
      {/* Ambient Dark-Green Subsurface Light Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full bg-[#10b981]/14 blur-[130px]" />
        <div className="absolute top-1/3 -right-28 w-[520px] h-[520px] rounded-full bg-[#065f46]/22 blur-[140px]" />
        <div className="absolute -bottom-36 left-1/3 w-[480px] h-[480px] rounded-full bg-[#047857]/16 blur-[140px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto space-y-5">
        {/* Floating Liquid Glass Header */}
        <header className="liquid-glass rounded-[28px] px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0b2a1c]/80 border border-[#34d399]/30 px-3 py-1 text-[11px] font-bold text-[#a7f3d0]">
                <span className="w-2 h-2 rounded-full bg-[#34d399] shadow-[0_0_8px_#34d399]" />
                ARKLEDGER // STATIC UI
              </span>
              <span className="rounded-full bg-[#061810]/70 border border-[#6ee7b7]/15 px-3 py-1 text-[11px] font-medium text-[#86efac]/80">
                ROUND 1 PROTOTYPE · ZERO BACKEND
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-bold tracking-tight text-[#ecfdf5]">
              Tactical Financial Survival &amp; MFS Fraud Inoculation
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setLang((l) => (l === "bn" ? "en" : "bn"))}
            aria-label={
              lang === "bn"
                ? "Switch scenario language to English"
                : "Switch scenario language to Bangla"
            }
            className="neu-raised rounded-full px-4 py-2.5 text-xs font-semibold text-[#d1fae5] flex items-center gap-2 self-start md:self-auto cursor-pointer"
          >
            <Languages className="w-4 h-4 text-[#6ee7b7]" aria-hidden="true" />
            <span>{lang === "bn" ? "বাংলা (BN)" : "ENGLISH (EN)"}</span>
          </button>
        </header>

        {/* Liquid Glass Segmented Tab Switcher */}
        <nav
          aria-label="ArkLedger Zones"
          className="liquid-glass rounded-[26px] p-2 grid grid-cols-1 md:grid-cols-3 gap-2"
        >
          {[
            {
              id: "arena",
              icon: ShieldAlert,
              title: "ZONE A // TRIAL ARENA",
              sub: "CC-02 Signal Mimic + CC-01 Warden",
            },
            {
              id: "finance",
              icon: Wallet,
              title: "ZONE B // MY FINANCE",
              sub: "SMS-Paste Parser + Hidden Fees",
            },
            {
              id: "partner",
              icon: BarChart3,
              title: "PARTNER DASHBOARD",
              sub: "Cohort Aggregates (<20 Suppressed)",
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(item.id)}
                className={`rounded-[20px] px-4 py-3 text-left transition-all cursor-pointer ${
                  active
                    ? "neu-emerald-btn text-[#ecfdf5]"
                    : "hover:bg-[#0d2b1e]/45 text-[#9bc4b0] border border-transparent"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Icon
                    className={`w-4 h-4 ${
                      active ? "text-[#a7f3d0]" : "text-[#6ee7b7]/70"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.title}</span>
                </div>
                <div className="text-[11px] opacity-80 mt-0.5">{item.sub}</div>
              </button>
            );
          })}
        </nav>

        {/* Sanctuary Firewall Status Pill */}
        <div className="neu-inset rounded-full px-5 py-2.5 flex items-center gap-2.5 text-xs text-[#a7f3d0]">
          <Lock className="w-3.5 h-3.5 text-[#34d399] shrink-0" aria-hidden="true" />
          <span>
            <strong className="text-[#ecfdf5]">SANCTUARY FIREWALL ACTIVE:</strong>{" "}
            In-game breaches in Trial Arena never touch real records in My Finance.
          </span>
        </div>

        {/* ================= ZONE A: TRIAL ARENA ================= */}
        {tab === "arena" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* CC-02 Signal Mimic */}
            <section className="lg:col-span-2 liquid-glass-deep rounded-[28px] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#6ee7b7]/15 pb-3">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#34d399]" aria-hidden="true" />
                  <span className="text-xs font-bold tracking-wider text-[#ecfdf5]">
                    CC-02 // SIGNAL MIMIC (STATIC MOCKUP)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {reclaimMode && (
                    <span className="rounded-full bg-[#146342] border border-[#6ee7b7]/40 px-3 py-1 text-[11px] font-bold text-[#ecfdf5]">
                      1x RECLAMATION REPLAY
                    </span>
                  )}
                  <span className="rounded-full bg-[#061810]/80 border border-[#6ee7b7]/15 px-3 py-1 text-[11px] text-[#86efac]">
                    {curScam.channel}
                  </span>
                </div>
              </div>

              {/* Recessed Neumorphic SMS Display */}
              <div className="neu-inset rounded-[22px] p-5 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-[#6ee7b7]/75">
                  <span>FROM: {curScam.sender}</span>
                  <span>
                    {reclaimMode
                      ? `REPLAYING BREACHED ENCOUNTER #${scamIdx + 1}`
                      : `SIMULATED ENCOUNTER #${scamIdx + 1}`}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#ecfdf5]">
                  {lang === "bn" ? curScam.bn : curScam.en}
                </p>
              </div>

              {/* Tactile Neumorphic Decision Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleScamGuess(true)}
                  disabled={choice !== null}
                  className="neu-emerald-btn rounded-full px-5 py-2.5 text-xs font-bold text-[#ecfdf5] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  FLAG AS SCAM
                </button>
                <button
                  type="button"
                  onClick={() => handleScamGuess(false)}
                  disabled={choice !== null}
                  className="neu-raised rounded-full px-5 py-2.5 text-xs font-bold text-[#d1fae5] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  MARK AS SAFE
                </button>
                <button
                  type="button"
                  onClick={handleNextScenario}
                  disabled={replayPending}
                  title={
                    replayPending
                      ? "Complete the 1x Reclamation Replay before advancing"
                      : "Load next scenario"
                  }
                  className="neu-raised rounded-full ml-auto px-4 py-2.5 text-xs font-medium text-[#a7f3d0] flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  {replayPending ? "Replay Required" : "Next Scenario"}
                </button>
              </div>

              {/* Diagnostic Feedback Panel */}
              {choice !== null && (
                <div className="liquid-glass rounded-[22px] p-4 space-y-2.5 text-xs">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {reclaimOutcome === "burned" ? (
                      <Flame className="w-4 h-4 text-[#a7f3d0]" aria-hidden="true" />
                    ) : choice === curScam.isScam ? (
                      <CheckCircle2 className="w-4 h-4 text-[#34d399]" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-[#a7f3d0]" aria-hidden="true" />
                    )}
                    <span className="text-[#ecfdf5]">
                      {reclaimOutcome === "recovered"
                        ? "RECLAIMED! Quarantined credits + 60 AC recovered to At-Risk AC."
                        : reclaimOutcome === "burned"
                        ? "CREDITS BURNED! Second failure destroyed quarantined credits."
                        : choice === curScam.isScam
                        ? "THREAT NEUTRALIZED (+60 Unanchored AC)"
                        : quarantinedAC > 0
                        ? "PROTOCOL BREACH — At-Risk AC moved to Quarantine. Run 1x Reclamation Replay."
                        : "PROTOCOL BREACH — Review tactic feedback below."}
                    </span>
                  </div>
                  <div className="text-[#86efac]">
                    <strong className="text-[#ecfdf5]">Tactic Label:</strong> {curScam.tactic}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {curScam.redFlags.map((flag) => (
                      <span
                        key={flag}
                        className="neu-inset rounded-full px-3 py-1 text-[11px] text-[#d1fae5]"
                      >
                        {flag}
                      </span>
                    ))}
                  </div>
                  <p className="text-[#d1fae5]/90 leading-relaxed">{curScam.feedback}</p>
                </div>
              )}
            </section>

            {/* Right Column: Relay Anchor + CC-01 Warden */}
            <aside className="space-y-5">
              {/* Relay Anchor Card */}
              <div className="liquid-glass rounded-[28px] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#6ee7b7]/15 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Anchor className="w-4 h-4 text-[#34d399]" aria-hidden="true" />
                    <h2 className="text-xs font-bold text-[#ecfdf5]">
                      RELAY ANCHOR &amp; QUARANTINE
                    </h2>
                  </div>
                  {burnedAC > 0 && (
                    <span className="text-[10px] text-[#86efac]/75">
                      Burned: {burnedAC} AC
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="neu-inset rounded-[18px] p-2.5">
                    <div className="text-[10px] text-[#86efac]/70">AT RISK</div>
                    <div className="text-sm font-bold text-[#ecfdf5] mt-0.5">{unanchoredAC} AC</div>
                  </div>
                  <div className="neu-inset rounded-[18px] p-2.5 border border-[#34d399]/30">
                    <div className="text-[10px] text-[#34d399]">BANKED</div>
                    <div className="text-sm font-bold text-[#a7f3d0] mt-0.5">{bankedAC} AC</div>
                  </div>
                  <div className="neu-inset rounded-[18px] p-2.5">
                    <div className="text-[10px] text-[#86efac]/70">QUARANTINE</div>
                    <div className="text-sm font-bold text-[#ecfdf5] mt-0.5">{quarantinedAC} AC</div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleRelayAnchor}
                    disabled={unanchoredAC === 0}
                    className="neu-emerald-btn rounded-full py-2.5 text-xs font-bold text-[#ecfdf5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Bank at Relay Anchor
                  </button>
                  {quarantinedAC > 0 && !reclaimUsedForBreach && !reclaimMode && (
                    <button
                      type="button"
                      onClick={handleStartReclamation}
                      className="neu-raised rounded-full py-2.5 text-xs font-bold text-[#a7f3d0] cursor-pointer"
                    >
                      Run 1x Reclamation Replay
                    </button>
                  )}
                </div>
              </div>

              {/* CC-01 Month-End Warden Card */}
              <div className="liquid-glass rounded-[28px] p-5 space-y-3">
                <h2 className="text-xs font-bold border-b border-[#6ee7b7]/15 pb-2.5 text-[#ecfdf5]">
                  CC-01 // MONTH-END WARDEN (DAY 18)
                </h2>
                <p className="text-xs text-[#a7f3d0]/90 leading-relaxed">
                  Allowance left: <strong className="text-[#ecfdf5]">Tk 3,200</strong>. Sudden
                  phone display repair costs <strong className="text-[#ecfdf5]">Tk 1,800</strong>.
                </p>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setWardenChoice("emergency")}
                    className={`w-full text-left text-xs p-3 rounded-[16px] cursor-pointer ${
                      wardenChoice === "emergency"
                        ? "neu-emerald-btn text-[#ecfdf5]"
                        : "neu-raised text-[#d1fae5]"
                    }`}
                  >
                    A) Use emergency buffer &amp; trim discretionary spend
                  </button>
                  <button
                    type="button"
                    onClick={() => setWardenChoice("loan")}
                    className={`w-full text-left text-xs p-3 rounded-[16px] cursor-pointer ${
                      wardenChoice === "loan"
                        ? "neu-inset text-[#86efac]"
                        : "neu-raised text-[#d1fae5]"
                    }`}
                  >
                    B) Take instant 15%/week unverified loan app
                  </button>
                </div>
                {wardenChoice && (
                  <p className="text-[11px] font-medium text-[#6ee7b7] leading-relaxed">
                    {wardenChoice === "emergency"
                      ? "Liquidity protected! Necessary repairs are never penalized as mistakes."
                      : "Credit Blight triggered: compounding debt drains Month-End survival."}
                  </p>
                )}
              </div>
            </aside>
          </div>
        )}

        {/* ================= ZONE B: MY FINANCE ================= */}
        {tab === "finance" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="liquid-glass-deep rounded-[28px] p-6 space-y-4">
              <div className="border-b border-[#6ee7b7]/15 pb-3">
                <span className="text-xs font-bold text-[#ecfdf5]">
                  MANUAL SMS-PASTE PARSER (ZERO INBOX ACCESS)
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {SAMPLE_SMS.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => {
                      setSmsInput(s.raw);
                      setParseNotice(null);
                    }}
                    className="neu-raised rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-[#a7f3d0] cursor-pointer"
                  >
                    Load: {s.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="sms-paste-input"
                  className="block text-[11px] font-semibold text-[#a7f3d0]"
                >
                  Paste bKash or Nagad transaction SMS
                </label>
                <textarea
                  id="sms-paste-input"
                  rows={3}
                  value={smsInput}
                  onChange={(e) => {
                    setSmsInput(e.target.value);
                    if (parseNotice) setParseNotice(null);
                  }}
                  placeholder="Paste a bKash or Nagad SMS here..."
                  className="neu-inset w-full rounded-[20px] p-4 text-xs text-[#ecfdf5] focus:outline-none focus:border-[#34d399]/50"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleMockParse}
                  className="neu-emerald-btn rounded-full px-5 py-2.5 text-xs font-bold text-[#ecfdf5] cursor-pointer"
                >
                  Preview Deterministic Parse (Mock UI)
                </button>
              </div>

              {parseNotice && (
                <div
                  role="status"
                  className={`neu-inset rounded-[16px] px-4 py-2.5 text-[11px] ${
                    parseNotice.type === "ok" ? "text-[#34d399]" : "text-[#a7f3d0]"
                  }`}
                >
                  {parseNotice.text}
                </div>
              )}

              <p className="text-[11px] text-[#86efac]/75 leading-relaxed">
                Static Round 1 UI preview. Post-Dec 11 build uses rule-based parsing + Supabase Row-Level Security with zero SMS analytics logging.
              </p>
            </section>

            <section className="liquid-glass-deep rounded-[28px] p-6 space-y-4">
              <h2 className="text-xs font-bold border-b border-[#6ee7b7]/15 pb-3 text-[#ecfdf5]">
                HIDDEN-FEE &amp; CASH-CRUNCH READOUT
              </h2>

              <div className="grid grid-cols-3 gap-3">
                <div className="neu-inset rounded-[20px] p-3.5">
                  <div className="text-[10px] text-[#86efac]/75">BALANCE</div>
                  <div className="text-base font-bold text-[#ecfdf5] mt-1">
                    {formatTk(latestBalance)}
                  </div>
                </div>
                <div className="neu-inset rounded-[20px] p-3.5">
                  <div className="text-[10px] text-[#86efac]/75">HIDDEN FEES</div>
                  <div className="text-base font-bold text-[#34d399] mt-1">
                    {formatTk(totalFees)}
                  </div>
                </div>
                <div className="neu-raised rounded-[20px] p-3.5">
                  <div className="text-[10px] text-[#a7f3d0]">CASH-CRUNCH</div>
                  <div className="text-base font-bold text-[#ecfdf5] mt-1">
                    {cashCrunchDays} Days
                  </div>
                </div>
              </div>

              <div className="neu-inset rounded-[16px] px-4 py-2.5 text-[11px] text-[#a7f3d0]">
                Plain arithmetic (never ML): Balance ({formatTk(latestBalance)}) / Trailing Avg Burn ({formatTk(trailingDailyBurn)}/day)
              </div>

              <div className="space-y-2">
                {parsedLog.map((tx) => (
                  <div
                    key={tx.id}
                    className="neu-inset rounded-[16px] px-4 py-2.5 flex justify-between items-center text-xs"
                  >
                    <span className="text-[#d1fae5]">
                      {tx.provider} · {tx.type} ({tx.trxId})
                    </span>
                    <span className="text-[#ecfdf5]">
                      {formatTk(tx.amount)}{" "}
                      <strong className="text-[#34d399]">
                        (Fee {formatTk(tx.fee)})
                      </strong>
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ================= PARTNER DASHBOARD ================= */}
        {tab === "partner" && (
          <section className="liquid-glass-deep rounded-[28px] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#6ee7b7]/15 pb-3">
              <span className="text-xs font-bold text-[#ecfdf5]">
                PARTNER COHORT ANALYTICS (STATIC DEMO DATA)
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0b2a1c] border border-[#34d399]/30 px-3 py-1 text-[11px] font-bold text-[#a7f3d0]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#34d399]" aria-hidden="true" />
                NO INDIVIDUAL SCORES · NO CREDIT UNDERWRITING
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: "Cohort CC-02 Pass Rate (n=142)", pct: 78 },
                { label: "Fake-KYC Tactic Recognition", pct: 84 },
                { label: "Job-Scam Tactic Recognition", pct: 69 },
              ].map((m) => (
                <div key={m.label} className="neu-raised rounded-[22px] p-4 space-y-3">
                  <div className="flex justify-between items-start gap-2 text-xs font-bold text-[#ecfdf5]">
                    <span>{m.label}</span>
                    <span className="text-[#34d399]">{m.pct}%</span>
                  </div>
                  <div className="neu-inset w-full h-3.5 rounded-full p-0.5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#059669] to-[#6ee7b7] shadow-[0_0_12px_rgba(52,211,153,0.45)]"
                      style={{ width: `${m.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="neu-inset rounded-[20px] p-4 text-xs flex items-center gap-3 text-[#a7f3d0]">
              <EyeOff className="w-4 h-4 text-[#34d399] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#ecfdf5]">Privacy Cell Suppression:</strong>{" "}
                Sub-cohort &ldquo;Sylhet Campus Pilot (n=14)&rdquo; is automatically suppressed because cells with fewer than 20 users are never displayed.
              </span>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}