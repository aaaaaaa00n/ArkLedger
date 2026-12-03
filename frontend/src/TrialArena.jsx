import { useEffect, useState } from "react";
import {
  Anchor,
  ArrowLeft,
  BatteryMedium,
  Brain,
  CheckCircle2,
  ChevronRight,
  Coins,
  Lock,
  MessageSquareWarning,
  Radio,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Signal,
  Skull,
  Star,
  Swords,
  Target,
  TrendingDown,
  Trophy,
  Wallet,
  Wifi,
  Wrench,
} from "lucide-react";
import { SCAM_SCENARIOS } from "./scenarios";

// Static Round 1 mockup: all game state lives in the browser and resets on refresh.
const REWARD_AC = 60;
const XP_PER_WIN = 40;
const XP_PER_LEVEL = 200;
const SAN_MAX = 100;

const MISSIONS = [
  {
    id: "cc02",
    code: "CC-02",
    name: "Signal Mimic",
    tagline: "Spot the scam before it spots you",
    icon: MessageSquareWarning,
    objective:
      "Three suspicious signals are inbound. Flag each one as SCAM or SAFE. Real MFS providers never ask for your PIN or OTP.",
    rules: [
      `Correct call: +${REWARD_AC} AC (at risk until banked) and +${XP_PER_WIN} XP`,
      "Wrong call: Protocol Breach. Unbanked AC go to Quarantine and SAN drops",
      "One Reclamation replay per breach. Fail it and the credits burn",
    ],
  },
  {
    id: "cc01",
    code: "CC-01",
    name: "Month-End Warden",
    tagline: "Survive 30 days on Tk 12,000",
    icon: Wallet,
    objective:
      "Day 18 of 30. A shock expense just hit. Protect your liquidity until month-end. Necessary spending is never a mistake.",
    rules: [
      "Every choice moves your Sanity (SAN) meter",
      "Predatory credit triggers Credit Blight, a compounding drain",
      "Reach day 30 with a buffer to earn 3 stars",
    ],
  },
  {
    id: "cc03",
    code: "CC-03",
    name: "Compounding Broker",
    tagline: "App-loan and BNPL debt trap",
    icon: TrendingDown,
    locked: true,
  },
];

const starsFor = (correct, total) =>
  correct === 0 ? 0 : correct === total ? 3 : correct >= total - 1 ? 2 : 1;

function Stars({ count, size = "w-4 h-4" }) {
  return (
    <div className="flex gap-0.5" aria-label={`${count} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <Star
          key={i}
          className={`${size} ${
            i < count ? "fill-[#fbbf24] text-[#fbbf24]" : "text-[#6ee7b7]/25"
          }`}
        />
      ))}
    </div>
  );
}

function Meter({ label, value, max, tone = "emerald", icon: Icon }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const fill =
    tone === "danger"
      ? "from-[#b91c1c] to-[#f87171]"
      : tone === "warn"
        ? "from-[#b45309] to-[#fbbf24]"
        : "from-[#059669] to-[#6ee7b7]";
  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-[#86efac]/80">
        <span className="flex items-center gap-1">
          {Icon && <Icon className="w-3 h-3" />}
          {label}
        </span>
        <span className="text-[#ecfdf5]">
          {value}/{max}
        </span>
      </div>
      <div className="neu-inset mt-1 h-2.5 rounded-full p-[2px]">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${fill} transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function TrialArena({ lang }) {
  const [screen, setScreen] = useState("map"); // map | briefing | encounter | debrief | warden
  const [missionId, setMissionId] = useState(null);

  // Player progression
  const [xp, setXp] = useState(120);
  const [san, setSan] = useState(80);
  const [stars, setStars] = useState({ cc02: 0, cc01: 0 });

  // ArkCredits economy
  const [unanchoredAC, setUnanchoredAC] = useState(120);
  const [bankedAC, setBankedAC] = useState(240);
  const [quarantinedAC, setQuarantinedAC] = useState(0);
  const [bankPulse, setBankPulse] = useState(0);

  // CC-02 run state
  const [encIdx, setEncIdx] = useState(0);
  const [choice, setChoice] = useState(null);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [reclaiming, setReclaiming] = useState(false);
  const [reclaimResult, setReclaimResult] = useState(null); // "recovered" | "burned" | null
  const [breachIdx, setBreachIdx] = useState(null);
  const [incoming, setIncoming] = useState(false); // SMS "arriving" animation

  // CC-01 run state
  const [wardenChoice, setWardenChoice] = useState(null);

  const mission = MISSIONS.find((m) => m.id === missionId);
  const scam = SCAM_SCENARIOS[encIdx];
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const xpIntoLevel = xp % XP_PER_LEVEL;
  const isLast = encIdx === SCAM_SCENARIOS.length - 1;

  // Clear the "incoming message" typing indicator shortly after an encounter opens
  useEffect(() => {
    if (!incoming) return undefined;
    const t = setTimeout(() => setIncoming(false), 900);
    return () => clearTimeout(t);
  }, [incoming]);

  const openBriefing = (id) => {
    setMissionId(id);
    setScreen("briefing");
  };

  const deploy = () => {
    if (missionId === "cc02") {
      setEncIdx(0);
      setChoice(null);
      setFirstTryCorrect(0);
      setReclaiming(false);
      setReclaimResult(null);
      setBreachIdx(null);
      setIncoming(true);
      setScreen("encounter");
    } else {
      setWardenChoice(null);
      setScreen("warden");
    }
  };

  const backToMap = () => {
    setScreen("map");
    setMissionId(null);
  };

  const bank = () => {
    if (unanchoredAC === 0) return;
    setBankedAC((b) => b + unanchoredAC);
    setUnanchoredAC(0);
    setBankPulse((p) => p + 1);
  };

  // On small screens the result card sits below the phone, so bring it into view
  const revealResult = () => {
    if (typeof window === "undefined" || window.innerWidth >= 1024) return;
    setTimeout(() => {
      document.getElementById("encounter-result")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const guess = (saysScam) => {
    if (choice !== null || incoming) return;
    setChoice(saysScam);
    revealResult();
    const correct = saysScam === scam.isScam;

    if (reclaiming) {
      setReclaiming(false);
      if (correct) {
        setUnanchoredAC((v) => v + quarantinedAC + REWARD_AC);
        setXp((v) => v + XP_PER_WIN);
        setReclaimResult("recovered");
      } else {
        setSan((v) => Math.max(0, v - 10));
        setReclaimResult("burned");
      }
      setQuarantinedAC(0);
      return;
    }

    setReclaimResult(null);
    if (correct) {
      setUnanchoredAC((v) => v + REWARD_AC);
      setXp((v) => v + XP_PER_WIN);
      setSan((v) => Math.min(SAN_MAX, v + 5));
      setFirstTryCorrect((v) => v + 1);
    } else {
      setQuarantinedAC((v) => v + unanchoredAC);
      setUnanchoredAC(0);
      setSan((v) => Math.max(0, v - 20));
      setBreachIdx(encIdx);
    }
  };

  const startReclamation = () => {
    if (quarantinedAC === 0 || reclaiming) return;
    setReclaiming(true);
    setReclaimResult(null);
    setChoice(null);
    if (breachIdx !== null) setEncIdx(breachIdx);
    setIncoming(true);
  };

  const nextEncounter = () => {
    if (isLast) {
      const earned = starsFor(firstTryCorrect, SCAM_SCENARIOS.length);
      setStars((s) => ({ ...s, cc02: Math.max(s.cc02, earned) }));
      setScreen("debrief");
      return;
    }
    setEncIdx((i) => i + 1);
    setChoice(null);
    setReclaimResult(null);
    setIncoming(true);
  };

  const chooseWarden = (opt) => {
    if (wardenChoice) return;
    setWardenChoice(opt);
    if (opt === "buffer") {
      setSan((v) => Math.min(SAN_MAX, v + 5));
      setXp((v) => v + XP_PER_WIN);
      setStars((s) => ({ ...s, cc01: Math.max(s.cc01, 3) }));
    } else {
      setSan((v) => Math.max(0, v - 25));
      setStars((s) => ({ ...s, cc01: Math.max(s.cc01, 1) }));
    }
  };

  const correctNow = choice !== null && choice === scam.isScam;
  const breached = choice !== null && !correctNow;

  return (
    <div className="space-y-5">
      {/* ===== HUD ===== */}
      <div className="hud-bar liquid-glass rounded-[24px] px-4 py-3 grid grid-cols-[auto_1fr] md:grid-cols-[auto_1fr_auto] gap-x-5 gap-y-3 items-center">
        <div className="flex items-center gap-3">
          <div className="level-badge w-11 h-11 rounded-2xl flex flex-col items-center justify-center">
            <span className="text-[8px] font-bold text-[#a7f3d0] leading-none">LV</span>
            <span className="game-title text-lg leading-none text-[#ecfdf5]">{level}</span>
          </div>
          <div className="text-[10px] leading-tight">
            <div className="font-bold text-[#ecfdf5] tracking-wider">OPERATOR</div>
            <div className="text-[#86efac]/80">Day 18 / 30</div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-2 min-w-0">
          <Meter label="XP" value={xpIntoLevel} max={XP_PER_LEVEL} icon={Trophy} />
          <Meter
            label="SANITY"
            value={san}
            max={SAN_MAX}
            tone={san < 35 ? "danger" : san < 60 ? "warn" : "emerald"}
            icon={Brain}
          />
        </div>
        <div className="col-span-2 md:col-span-1 flex items-center gap-2 justify-between md:justify-end">
          <div className="flex gap-1.5 text-[10px] font-bold">
            <span className="hud-chip" title="At risk until banked">
              <Coins className="w-3 h-3 text-[#fbbf24]" />
              {unanchoredAC}
            </span>
            <span key={bankPulse} className="hud-chip hud-chip-banked anim-pop" title="Banked (safe)">
              <ShieldCheck className="w-3 h-3" />
              {bankedAC}
            </span>
            <span
              className={`hud-chip ${quarantinedAC > 0 ? "hud-chip-danger" : ""}`}
              title="Quarantine"
            >
              <Lock className="w-3 h-3" />
              {quarantinedAC}
            </span>
          </div>
          <button
            type="button"
            onClick={bank}
            disabled={unanchoredAC === 0}
            className="neu-emerald-btn rounded-full px-3 py-1.5 text-[10px] font-bold text-[#ecfdf5] flex items-center gap-1 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <Anchor className="w-3 h-3" />
            BANK
          </button>
        </div>
      </div>

      {/* ===== MISSION MAP ===== */}
      {screen === "map" && (
        <section className="liquid-glass-deep rounded-[28px] p-5 md:p-7 anim-fade">
          <div className="flex flex-wrap items-end justify-between gap-2 mb-6">
            <div>
              <div className="text-[10px] font-bold tracking-[0.25em] text-[#34d399]">
                ZONE A · TRIAL ARENA
              </div>
              <h2 className="game-title text-2xl md:text-3xl text-[#ecfdf5] mt-1">Mission Map</h2>
            </div>
            <div className="text-[11px] text-[#86efac]/80">
              Zero real money at risk · ArkCredits have no cash value
            </div>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* connecting route (desktop) */}
            <div className="map-route hidden md:block" aria-hidden="true" />

            {MISSIONS.slice(0, 2).map((m, i) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => openBriefing(m.id)}
                  className="mission-node group relative flex flex-col text-left rounded-[22px] p-4 cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="node-icon w-12 h-12 rounded-2xl flex items-center justify-center">
                      <Icon className="w-6 h-6 text-[#a7f3d0]" />
                    </div>
                    <span className="text-[10px] font-bold text-[#86efac]/70">0{i + 1}</span>
                  </div>
                  <div className="mt-3 text-[10px] font-bold tracking-widest text-[#34d399]">
                    {m.code}
                  </div>
                  <div className="game-title text-base text-[#ecfdf5]">{m.name}</div>
                  <div className="text-[11px] text-[#a7f3d0]/80 mt-0.5">{m.tagline}</div>
                  <div className="mt-auto pt-3 flex items-center justify-between">
                    <Stars count={stars[m.id]} />
                    <span className="text-[10px] font-bold text-[#6ee7b7] flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                      PLAY <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              );
            })}

            {/* Relay Anchor node */}
            <button
              type="button"
              onClick={bank}
              disabled={unanchoredAC === 0}
              className="mission-node mission-node-anchor relative flex flex-col text-left rounded-[22px] p-4 cursor-pointer disabled:cursor-default"
            >
              <div className="node-icon w-12 h-12 rounded-2xl flex items-center justify-center shrink-0">
                <Anchor className="w-6 h-6 text-[#fbbf24]" />
              </div>
              <div className="mt-3 text-[10px] font-bold tracking-widest text-[#fbbf24]">
                CHECKPOINT
              </div>
              <div className="game-title text-base text-[#ecfdf5]">Relay Anchor</div>
              <div className="text-[11px] text-[#a7f3d0]/80 mt-0.5">
                {unanchoredAC > 0
                  ? `Bank ${unanchoredAC} AC before your next breach`
                  : "All credits safely banked"}
              </div>
            </button>

            {/* Locked stretch mission */}
            <div className="mission-node mission-node-locked relative flex flex-col rounded-[22px] p-4">
              <div className="node-icon w-12 h-12 rounded-2xl flex items-center justify-center">
                <Lock className="w-6 h-6 text-[#6ee7b7]/50" />
              </div>
              <div className="mt-3 text-[10px] font-bold tracking-widest text-[#6ee7b7]/50">
                CC-03 · STRETCH
              </div>
              <div className="game-title text-base text-[#ecfdf5]/60">Compounding Broker</div>
              <div className="text-[11px] text-[#a7f3d0]/50 mt-0.5">
                Unlocks in the full build
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ===== BRIEFING ===== */}
      {screen === "briefing" && mission && (
        <section className="liquid-glass-deep rounded-[28px] p-5 md:p-7 anim-fade max-w-2xl mx-auto">
          <button
            type="button"
            onClick={backToMap}
            className="text-[11px] font-bold text-[#86efac] flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> MISSION MAP
          </button>
          <div className="mt-4 flex items-center gap-4">
            <div className="node-icon w-16 h-16 rounded-[20px] flex items-center justify-center shrink-0">
              <mission.icon className="w-8 h-8 text-[#a7f3d0]" />
            </div>
            <div>
              <div className="text-[10px] font-bold tracking-[0.25em] text-[#34d399]">
                MISSION BRIEFING · {mission.code}
              </div>
              <h2 className="game-title text-2xl md:text-3xl text-[#ecfdf5]">{mission.name}</h2>
            </div>
          </div>

          <div className="neu-inset rounded-[20px] p-4 mt-5 text-sm leading-relaxed text-[#d1fae5]">
            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-[#34d399] mb-1.5">
              <Target className="w-3.5 h-3.5" /> OBJECTIVE
            </div>
            {mission.objective}
          </div>

          <ul className="mt-4 space-y-2">
            {mission.rules.map((r) => (
              <li key={r} className="flex items-start gap-2 text-xs text-[#a7f3d0]">
                <ChevronRight className="w-3.5 h-3.5 mt-0.5 text-[#34d399] shrink-0" />
                {r}
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={deploy}
            className="deploy-btn mt-6 w-full rounded-full py-3.5 game-title text-base text-[#ecfdf5] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Swords className="w-5 h-5" /> DEPLOY
          </button>
        </section>
      )}

      {/* ===== CC-02 ENCOUNTER ===== */}
      {screen === "encounter" && (
        <section
          key={`${encIdx}-${reclaiming}`}
          className={`grid grid-cols-1 lg:grid-cols-[minmax(0,340px)_1fr] gap-5 items-start anim-fade ${
            breached ? "anim-shake" : ""
          }`}
        >
          {/* Phone frame */}
          <div className="phone-frame mx-auto w-full max-w-[340px] rounded-[38px] p-3">
            <div className="rounded-[30px] bg-[#020805] overflow-hidden">
              <div className="flex items-center justify-between px-5 pt-3 pb-2 text-[10px] text-[#a7f3d0]/80">
                <span>9:41</span>
                <span className="w-20 h-4 rounded-full bg-black" aria-hidden="true" />
                <span className="flex items-center gap-1">
                  <Signal className="w-3 h-3" />
                  <Wifi className="w-3 h-3" />
                  <BatteryMedium className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="px-4 py-2.5 border-b border-[#6ee7b7]/10 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#0b2a1c] flex items-center justify-center">
                  <Radio className="w-4 h-4 text-[#6ee7b7]" />
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-bold text-[#ecfdf5]">{scam.sender}</div>
                  <div className="text-[10px] text-[#86efac]/70">{scam.channel}</div>
                </div>
              </div>
              <div className="px-4 py-5 min-h-[230px] space-y-2">
                <div className="text-center text-[9px] text-[#6ee7b7]/50 tracking-widest">
                  SIMULATED · TODAY
                </div>
                {incoming ? (
                  <div className="sms-bubble inline-flex gap-1 px-4 py-3" aria-label="Message incoming">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </div>
                ) : (
                  <div className="sms-bubble anim-msg px-3.5 py-3 text-[13px] leading-relaxed text-[#ecfdf5]">
                    {lang === "bn" ? scam.bn : scam.en}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 p-3 border-t border-[#6ee7b7]/10">
                <button
                  type="button"
                  onClick={() => guess(true)}
                  disabled={choice !== null || incoming}
                  className="action-scam rounded-2xl py-3 text-xs font-bold flex flex-col items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ShieldAlert className="w-5 h-5" />
                  FLAG SCAM
                </button>
                <button
                  type="button"
                  onClick={() => guess(false)}
                  disabled={choice !== null || incoming}
                  className="action-safe rounded-2xl py-3 text-xs font-bold flex flex-col items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  MARK SAFE
                </button>
              </div>
            </div>
          </div>

          {/* Mission panel */}
          <div className="space-y-4">
            <div className="liquid-glass rounded-[24px] p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] font-bold tracking-[0.25em] text-[#34d399]">
                  CC-02 · SIGNAL MIMIC
                </div>
                <div className="game-title text-lg text-[#ecfdf5]">
                  {reclaiming ? "Reclamation Replay" : `Encounter ${encIdx + 1} / ${SCAM_SCENARIOS.length}`}
                </div>
              </div>
              <div className="flex gap-1.5" aria-hidden="true">
                {SCAM_SCENARIOS.map((s, i) => (
                  <span
                    key={s.id}
                    className={`w-6 h-1.5 rounded-full ${
                      i < encIdx || (i === encIdx && choice !== null)
                        ? "bg-[#34d399]"
                        : i === encIdx
                          ? "bg-[#34d399]/50 anim-blink"
                          : "bg-[#6ee7b7]/15"
                    }`}
                  />
                ))}
              </div>
            </div>

            {choice === null && (
              <div className="liquid-glass rounded-[24px] p-5 text-xs text-[#a7f3d0] leading-relaxed">
                {reclaiming ? (
                  <>
                    <strong className="text-[#fbbf24]">RECLAMATION REPLAY:</strong> one chance
                    to recover <strong className="text-[#ecfdf5]">{quarantinedAC} AC</strong>. A
                    second breach burns them.
                  </>
                ) : (
                  <>
                    <strong className="text-[#ecfdf5]">Read the signal.</strong> Look for
                    pressure, requests for PIN/OTP, odd links, and money-for-money promises. Take
                    your time. There is no timer, just like real life should be.
                  </>
                )}
              </div>
            )}

            {choice !== null && (
              <div
                id="encounter-result"
                className={`result-card scroll-mt-4 rounded-[24px] p-5 space-y-3 anim-pop ${
                  reclaimResult === "burned" || (breached && !reclaimResult)
                    ? "result-breach"
                    : "result-win"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {reclaimResult === "burned" ? (
                    <Skull className="w-7 h-7 text-[#f87171]" />
                  ) : breached ? (
                    <ShieldAlert className="w-7 h-7 text-[#f87171]" />
                  ) : (
                    <ShieldCheck className="w-7 h-7 text-[#34d399]" />
                  )}
                  <div>
                    <div className="game-title text-lg text-[#ecfdf5]">
                      {reclaimResult === "recovered"
                        ? "Reclamation Successful"
                        : reclaimResult === "burned"
                          ? "Credits Burned"
                          : correctNow
                            ? "Threat Neutralized"
                            : "Protocol Breach"}
                    </div>
                    <div className="text-[11px] font-bold">
                      {reclaimResult === "recovered" ? (
                        <span className="text-[#34d399]">Quarantined AC recovered · +{REWARD_AC} AC · +{XP_PER_WIN} XP</span>
                      ) : reclaimResult === "burned" ? (
                        <span className="text-[#f87171]">Second breach · quarantined AC lost · SAN −10</span>
                      ) : correctNow ? (
                        <span className="text-[#34d399]">+{REWARD_AC} AC at risk · +{XP_PER_WIN} XP · SAN +5</span>
                      ) : (
                        <span className="text-[#f87171]">Unbanked AC moved to Quarantine · SAN −20</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-[#d1fae5]">
                  <span className="font-bold text-[#ecfdf5]">Tactic:</span> {scam.tactic}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {scam.redFlags.map((f) => (
                    <span key={f} className="neu-inset rounded-full px-3 py-1 text-[11px] text-[#d1fae5]">
                      {f}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-[#d1fae5]/90 leading-relaxed">{scam.feedback}</p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {quarantinedAC > 0 && !reclaiming && (
                    <button
                      type="button"
                      onClick={startReclamation}
                      className="replay-btn rounded-full px-4 py-2.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> RECLAMATION REPLAY
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={nextEncounter}
                    className="neu-emerald-btn rounded-full px-4 py-2.5 text-xs font-bold text-[#ecfdf5] flex items-center gap-1 cursor-pointer"
                  >
                    {isLast ? "MISSION DEBRIEF" : "NEXT ENCOUNTER"} <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ===== DEBRIEF ===== */}
      {screen === "debrief" && (
        <section className="liquid-glass-deep rounded-[28px] p-6 md:p-8 text-center anim-pop max-w-xl mx-auto">
          <Trophy className="w-12 h-12 mx-auto text-[#fbbf24]" />
          <div className="text-[10px] font-bold tracking-[0.25em] text-[#34d399] mt-3">
            MISSION COMPLETE · CC-02
          </div>
          <h2 className="game-title text-3xl text-[#ecfdf5] mt-1">Signal Mimic Cleared</h2>
          <div className="flex justify-center mt-4">
            <Stars count={starsFor(firstTryCorrect, SCAM_SCENARIOS.length)} size="w-8 h-8" />
          </div>
          <div className="grid grid-cols-3 gap-3 mt-6 text-left">
            <div className="neu-inset rounded-[18px] p-3">
              <div className="text-[10px] text-[#86efac]/75">FIRST-TRY</div>
              <div className="game-title text-lg text-[#ecfdf5]">
                {firstTryCorrect}/{SCAM_SCENARIOS.length}
              </div>
            </div>
            <div className="neu-inset rounded-[18px] p-3">
              <div className="text-[10px] text-[#86efac]/75">AT RISK</div>
              <div className="game-title text-lg text-[#fbbf24]">{unanchoredAC} AC</div>
            </div>
            <div className="neu-inset rounded-[18px] p-3">
              <div className="text-[10px] text-[#86efac]/75">BANKED</div>
              <div className="game-title text-lg text-[#34d399]">{bankedAC} AC</div>
            </div>
          </div>
          {unanchoredAC > 0 && (
            <p className="text-[11px] text-[#fbbf24] mt-4">
              Tip: bank your at-risk credits at the Relay Anchor before the next mission.
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {unanchoredAC > 0 && (
              <button
                type="button"
                onClick={bank}
                className="replay-btn rounded-full px-5 py-2.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Anchor className="w-3.5 h-3.5" /> BANK {unanchoredAC} AC
              </button>
            )}
            <button
              type="button"
              onClick={backToMap}
              className="neu-emerald-btn rounded-full px-5 py-2.5 text-xs font-bold text-[#ecfdf5] cursor-pointer"
            >
              RETURN TO MISSION MAP
            </button>
          </div>
        </section>
      )}

      {/* ===== CC-01 WARDEN ===== */}
      {screen === "warden" && (
        <section className="liquid-glass-deep rounded-[28px] p-5 md:p-7 anim-fade max-w-2xl mx-auto space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold tracking-[0.25em] text-[#34d399]">
                CC-01 · MONTH-END WARDEN
              </div>
              <h2 className="game-title text-2xl text-[#ecfdf5]">Day 18 of 30</h2>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-[#86efac]/75">ALLOWANCE LEFT</div>
              <div className="game-title text-xl text-[#ecfdf5]">
                Tk {wardenChoice === "buffer" ? "1,400" : "3,200"}
              </div>
            </div>
          </div>

          {/* 30-day track */}
          <div className="grid grid-cols-[repeat(30,minmax(0,1fr))] gap-[3px]" aria-label="Day 18 of 30">
            {Array.from({ length: 30 }, (_, i) => (
              <span
                key={i}
                className={`h-2.5 rounded-sm ${
                  i < 17 ? "bg-[#34d399]/70" : i === 17 ? "bg-[#fbbf24] anim-blink" : "bg-[#6ee7b7]/12"
                }`}
              />
            ))}
          </div>

          <div className="event-card rounded-[22px] p-4 flex items-start gap-3 anim-pop">
            <div className="w-11 h-11 rounded-2xl bg-[#451a03]/60 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5 text-[#fbbf24]" />
            </div>
            <div>
              <div className="text-[10px] font-bold tracking-widest text-[#fbbf24]">SHOCK EVENT</div>
              <div className="game-title text-base text-[#ecfdf5]">Phone display cracked</div>
              <div className="text-xs text-[#d1fae5]/90 mt-0.5">
                Repair costs <strong className="text-[#ecfdf5]">Tk 1,800</strong>. You need the
                phone for classes and bKash.
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => chooseWarden("buffer")}
              disabled={wardenChoice !== null}
              className={`choice-card rounded-[20px] p-4 text-left cursor-pointer disabled:cursor-default ${
                wardenChoice === "buffer" ? "choice-picked" : wardenChoice ? "opacity-40" : ""
              }`}
            >
              <div className="text-[10px] font-bold text-[#34d399]">OPTION A</div>
              <div className="text-sm font-bold text-[#ecfdf5] mt-0.5">
                Use emergency buffer, trim snacks and rides
              </div>
            </button>
            <button
              type="button"
              onClick={() => chooseWarden("loan")}
              disabled={wardenChoice !== null}
              className={`choice-card rounded-[20px] p-4 text-left cursor-pointer disabled:cursor-default ${
                wardenChoice === "loan" ? "choice-picked-bad" : wardenChoice ? "opacity-40" : ""
              }`}
            >
              <div className="text-[10px] font-bold text-[#fbbf24]">OPTION B</div>
              <div className="text-sm font-bold text-[#ecfdf5] mt-0.5">
                Instant app loan, 15% per week, no checks
              </div>
            </button>
          </div>

          {wardenChoice && (
            <div
              className={`result-card rounded-[22px] p-4 anim-pop ${
                wardenChoice === "buffer" ? "result-win" : "result-breach"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="game-title text-lg text-[#ecfdf5]">
                    {wardenChoice === "buffer" ? "Liquidity Protected" : "Credit Blight Triggered"}
                  </div>
                  <div className="text-xs text-[#d1fae5]/90 mt-0.5">
                    {wardenChoice === "buffer"
                      ? "Necessary repairs are never penalized. You reach month-end with Tk 1,400 and SAN +5."
                      : "Tk 1,800 at 15%/week becomes about Tk 3,150 in 4 weeks. SAN −25. This drain follows you to day 30."}
                  </div>
                </div>
                <Stars count={wardenChoice === "buffer" ? 3 : 1} size="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={backToMap}
                className="neu-emerald-btn mt-4 rounded-full px-5 py-2.5 text-xs font-bold text-[#ecfdf5] cursor-pointer"
              >
                RETURN TO MISSION MAP
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
