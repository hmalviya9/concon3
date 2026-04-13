"use client";
import { useState, useEffect, useRef, useMemo } from "react";

/* ═══════════════════════════════════════════════
   COLORS
   ═══════════════════════════════════════════════ */
const C = {
  bg: "#06010F",
  glass: "rgba(255,255,255,0.05)",
  glassBorder: "rgba(255,255,255,0.1)",
  lime: "#A6FF96",
  gold: "#FFD700",
  violet: "#8B5CF6",
  chaos: "#FF0060",
  lethargy: "#777",
  text: "#E8E4EF",
  textMid: "rgba(255,255,255,0.55)",
  textDim: "rgba(255,255,255,0.32)",
  textFaint: "rgba(255,255,255,0.18)",
};

const SF = "'Space Grotesk', sans-serif";
const IF = "'Inter', sans-serif";

/* ═══════════════════════════════════════════════
   DOSE TIERS — defined quantities per form
   ═══════════════════════════════════════════════ */
const DOSE_TIERS = {
  micro: { label: "Micro", color: "#6EE7B7", desc: "Subtle shift, full control" },
  light: { label: "Light", color: C.lime, desc: "Gentle presence, functional" },
  moderate: { label: "Moderate", color: C.gold, desc: "Clearly altered, creative zone" },
  strong: { label: "Strong", color: "#FF8C00", desc: "Deep ride, plan your setting" },
  heavy: { label: "Heavy", color: C.chaos, desc: "Full immersion, not for beginners" },
};

const FORMS = {
  smoke: {
    id: "smoke", label: "Vayu", icon: "🌬", sub: "Smoke",
    unit: "puffs",
    steps:      [1,      2,       3,       5,        7,       10,       15],
    stepLabels: ["1 puff","2 puffs","3 puffs","5 puffs","7 puffs","10 puffs","15 puffs"],
    tiers:      ["micro","light",  "light", "moderate","moderate","strong", "heavy"],
    default: 2,
    k: 0.5, onset: 0, multiplier: 1, totalMin: 120,
    doseToIntensity: (p) => Math.min(100, p * 9),
    // For comparison
    tierQty: { micro: 1, mid: 5, high: 10 },
    tierLabels: { micro: "1 puff", mid: "5 puffs", high: "10 puffs" },
  },
  tea: {
    id: "tea", label: "Jala", icon: "🍵", sub: "Tea",
    unit: "cups",
    steps:      [0.5,      1,       1.5,       2,        3],
    stepLabels: ["½ cup", "1 cup", "1½ cups", "2 cups", "3 cups"],
    tiers:      ["micro", "light", "moderate","strong", "heavy"],
    default: 1,
    k: 0.15, onset: 30, multiplier: 1, totalMin: 240,
    doseToIntensity: (c) => Math.min(100, c * 45),
    tierQty: { micro: 0.5, mid: 1.5, high: 3 },
    tierLabels: { micro: "½ cup", mid: "1½ cups", high: "3 cups" },
  },
  bhang: {
    id: "bhang", label: "Prithvi", icon: "🟤", sub: "Bhang / Munakka",
    unit: "golis",
    steps:      [0.25,  0.5,    1,         1.5,      2,       3,      4],
    stepLabels: ["¼",   "½",   "1 goli",  "1½",    "2 golis","3 golis","4 golis"],
    tiers:      ["micro","light","moderate","moderate","strong","heavy","heavy"],
    default: 2,
    k: 0.08, onset: 90, multiplier: 1.5, totalMin: 420,
    doseToIntensity: (g) => Math.min(100, g * 38),
    tierQty: { micro: 0.25, mid: 1, high: 3 },
    tierLabels: { micro: "¼ goli", mid: "1 goli", high: "3 golis" },
  },
};

const FOODS = [
  { id: "satvik", icon: "🥛", label: "Satvik", sub: "Milk, Ghee", actShift: -0.3, intMult: 1, kMult: 1 },
  { id: "citrus", icon: "🍋", label: "Citrus", sub: "Nimbu, Sour", actShift: 0, intMult: 0.7, kMult: 1.3 },
  { id: "sugar", icon: "🍬", label: "Sweet", sub: "Mithai, Sugar", actShift: 0.3, intMult: 1.15, kMult: 0.9 },
  { id: "heavy", icon: "🍛", label: "Heavy", sub: "Thali, Dal Chawal", actShift: -0.5, intMult: 0.85, kMult: 0.85 },
];

const ZONES = {
  creator: { label: "The Creator", color: C.gold, icon: "✦", vibe: "Creative fire, flow state, ideas streaming" },
  yogi: { label: "The Yogi", color: C.violet, icon: "◎", vibe: "Deep stillness, introspection, inner sight" },
  sinkhole: { label: "The Sinkhole", color: C.lethargy, icon: "◉", vibe: "Heavy couch lock, foggy, no motion" },
  static: { label: "The Static", color: C.chaos, icon: "⚡", vibe: "Overstimulated, racing, chaotic edges" },
  neutral: { label: "Floating", color: C.lime, icon: "○", vibe: "Light drift, gentle presence, easy going" },
};

/* ═══════════════════════════════════════════════
   MENTAL STATE DESCRIPTIONS per tier
   ═══════════════════════════════════════════════ */
const MENTAL_STATES = {
  smoke: {
    micro: {
      mind: "Slight lift in mood, thoughts feel a touch lighter. You stay fully present and sharp.",
      body: "Minor warmth in the chest, slight eye relaxation. Barely noticeable physically.",
      social: "Completely functional. Nobody would notice. Good for focused work or errands.",
      risk: "None. Full control, full clarity.",
    },
    mid: {
      mind: "Noticeable shift. Thoughts become more associative, creative connections emerge. Focus narrows pleasantly.",
      body: "Warm buzz behind the eyes, mild body hum. Breathing deepens naturally.",
      social: "Conversational but more internal. Best for solo creative work or close company.",
      risk: "Low. May lose track of linear tasks. Keep water nearby.",
    },
    high: {
      mind: "Deep immersion. Time distorts, thoughts loop or spiral. Can be profound or overwhelming depending on set and setting.",
      body: "Heavy eyes, dry mouth, possible couch lock. Heart rate may elevate initially.",
      social: "Social functioning drops significantly. Best alone or with a trusted sitter.",
      risk: "Moderate to high. Anxiety possible if setting is wrong. Have grounding tools ready.",
    },
  },
  tea: {
    micro: {
      mind: "A soft undercurrent of calm. Like background music for the mind. Thoughts slow by 10%.",
      body: "Gentle stomach warmth. Tea itself is soothing. Effects barely separable from the drink.",
      social: "Fully functional. Great for evening conversations or light reading.",
      risk: "None. This is the gentlest entry point.",
    },
    mid: {
      mind: "Dreamy clarity. The onset is so gradual you may forget you took it — then it arrives like a warm wave. Creative and reflective.",
      body: "Full body relaxation, mild heaviness in limbs. Digestion may slow.",
      social: "Present but slower. Good for deep conversations, music, or nature walks.",
      risk: "Low. The slow onset can trick you into taking more — resist. It's still coming.",
    },
    high: {
      mind: "Potent and long. The 11-OH-THC conversion makes this feel distinctly different from smoke — more psychedelic, more bodily. Thought loops likely.",
      body: "Deep heaviness, strong body high. May feel unable to move comfortably for hours.",
      social: "Not recommended. This is a solo, lying-down experience.",
      risk: "High. Duration is 4+ hours with slow taper. Cannot be undone once consumed. Start low.",
    },
  },
  bhang: {
    micro: {
      mind: "Barely perceptible warmth in consciousness. Like a light meditation assist.",
      body: "Slight digestive warmth. The spices in traditional preparation aid absorption.",
      social: "Fully functional. Traditional festival microdose — designed for socializing.",
      risk: "None. This is how festivals have used it for centuries.",
    },
    mid: {
      mind: "Clear altered state. The Prithvi (earth) quality grounds the experience — less heady than smoke, more embodied. Devotional or creative states emerge naturally.",
      body: "Solid body stone, warmth radiating from the core. Movement becomes deliberate and slow.",
      social: "Social but altered. Good for temple visits, music sessions, or close-group gatherings.",
      risk: "Moderate. Onset takes 60 to 90 minutes — the most common mistake is redosing too early.",
    },
    high: {
      mind: "Full alchemical transformation. The 11-OH-THC multiplier makes this the most intense form. Ego boundaries thin. Time becomes elastic. Can be genuinely psychedelic.",
      body: "Complete body takeover. Heavy limbs, waves of sensation. 5 to 7 hours of deep immersion.",
      social: "Absolutely not. This is a planned, protected, solo or guided experience only.",
      risk: "Very high. This is not recreational. Respect the plant. Have a sitter, blankets, water, and a safe space locked in.",
    },
  },
};

/* ═══════════════════════════════════════════════
   PREDICTION ENGINE
   ═══════════════════════════════════════════════ */
function calcIntensity(form, raw, t, intM, kM) {
  const cfg = FORMS[form], k = cfg.k * kM;
  let v = 0;
  if (form === "smoke") v = raw * Math.exp(-k * (t / 60));
  else if (form === "tea") v = t < cfg.onset ? raw * (1 - Math.exp(-t / 12)) * 0.25 : raw * Math.exp(-k * ((t - cfg.onset) / 60));
  else v = t < cfg.onset ? raw * (1 - Math.exp(-t / 40)) * 0.18 : raw * cfg.multiplier * Math.exp(-k * ((t - cfg.onset) / 60));
  return Math.max(0, Math.min(100, v * intM));
}

function getZone(int, act) {
  const n = int / 100;
  if (n > 0.6 && act < -0.3) return "sinkhole";
  if (n > 0.6 && act > 0.4) return "static";
  if (n > 0.25 && n < 0.78 && act > 0.15) return "creator";
  if (n > 0.25 && n < 0.78 && act < -0.15) return "yogi";
  return "neutral";
}

function fmtTime(m) { return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 > 0 ? ` ${m % 60}m` : ""}`; }

function predict(form, qty, activity, foods) {
  const cfg = FORMS[form], raw = cfg.doseToIntensity(qty);
  let intM = 1, kM = 1, act = activity;
  foods.forEach(f => { intM *= f.intMult; kM *= f.kMult; act = Math.max(-1, Math.min(1, act + f.actShift)); });

  const pts = [];
  for (let t = 0; t <= cfg.totalMin; t++) {
    const int = calcIntensity(form, raw, t, intM, kM);
    const drift = int > 60 ? -(int - 60) / 400 : 0;
    const a = Math.max(-1, Math.min(1, act + drift + Math.sin(t / 30) * 0.05));
    pts.push({ t, intensity: int, activity: a, zone: getZone(int, a) });
  }

  const peak = pts.reduce((a, b) => b.intensity > a.intensity ? b : a, pts[0]);
  const zd = {}; pts.forEach(p => { zd[p.zone] = (zd[p.zone] || 0) + 1; });
  const dom = Object.entries(zd).sort((a, b) => b[1] - a[1])[0]?.[0] || "neutral";
  const pi = pts.indexOf(peak);
  const half = pts.findIndex((p, i) => i > pi && p.intensity < peak.intensity * 0.5);
  const effEnd = pts.findIndex((p, i) => i > pi && p.intensity < 5);
  const notEnd = pts.findIndex((p, i) => i > pi && p.intensity < 15);

  const onset = cfg.onset === 0 ? "Hits within seconds, full force immediately" : `Takes about ${cfg.onset} min to onset, builds gradually`;
  const peakTxt = `Peak hits ${Math.round(peak.intensity)}% intensity around ${fmtTime(peak.t)}`;
  const zi = ZONES[dom], zp = Math.round((zd[dom] / cfg.totalMin) * 100);
  const zoneTxt = `You'll spend ${zp}% of the ride in ${zi.label} — ${zi.vibe.toLowerCase()}`;
  const ae = effEnd > 0 ? effEnd : cfg.totalMin;
  const durTxt = notEnd > 0 ? `Noticeable for about ${fmtTime(notEnd)}, traces linger until ${fmtTime(ae)}` : `Ride stretches the full ${fmtTime(cfg.totalMin)}, slow and sustained`;
  const comeTxt = half > 0 ? `Comedown starts around ${fmtTime(half)}, gradual and smooth` : "Stays elevated through most of the ride, very slow taper";
  let risk;
  if (peak.intensity > 85 && dom === "static") risk = "⚠ High chaos risk — reduce dose or add Satvik to ground yourself";
  else if (peak.intensity > 85 && dom === "sinkhole") risk = "⚠ Heavy lethargy likely — add Citrus to sharpen or lower dose";
  else if (peak.intensity > 85) risk = "⚠ Strong dose — have water and a calm space ready";
  else if (peak.intensity > 65) risk = "Moderate intensity — comfortable for experienced users";
  else if (peak.intensity > 35) risk = "Mild and manageable — good for creative sessions or meditation";
  else risk = "Light microdose territory — subtle shifts, full functionality";

  return {
    pointers: [
      { num: "01", title: "Onset", text: onset },
      { num: "02", title: "Peak", text: peakTxt },
      { num: "03", title: "Zone", text: zoneTxt },
      { num: "04", title: "Duration", text: durTxt },
      { num: "05", title: "Comedown", text: comeTxt },
      { num: "06", title: "Advisory", text: risk },
    ],
    peak, dominantZone: dom, zoneDurations: zd, points: pts,
  };
}

/* ═══════════════════════════════════════════════
   AETHER BG
   ═══════════════════════════════════════════════ */
function AetherBG({ zone }) {
  const ref = useRef(null), frame = useRef(0);
  const blobs = useRef([{ x: 0.3, y: 0.4, vx: 0.0003, vy: 0.0002, r: 0.3 }, { x: 0.7, y: 0.6, vx: -0.0002, vy: 0.0003, r: 0.26 }, { x: 0.5, y: 0.3, vx: 0.0002, vy: -0.0003, r: 0.22 }]);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); let id;
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    resize(); window.addEventListener("resize", resize);
    const zc = { creator: "rgba(255,215,0,0.05)", yogi: "rgba(139,92,246,0.06)", sinkhole: "rgba(60,60,60,0.08)", static: "rgba(255,0,96,0.05)", neutral: "rgba(46,2,73,0.06)" };
    const loop = () => {
      frame.current++; const tt = frame.current * 0.005, w = c.width, h = c.height;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      blobs.current.forEach((b, i) => {
        b.x += b.vx; b.y += b.vy; if (b.x < 0 || b.x > 1) b.vx *= -1; if (b.y < 0 || b.y > 1) b.vy *= -1;
        const g = ctx.createRadialGradient(b.x * w, b.y * h, 0, b.x * w, b.y * h, b.r * Math.min(w, h));
        g.addColorStop(0, zc[zone] || zc.neutral); g.addColorStop(1, "transparent"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      });
      for (let i = 0; i < 10; i++) {
        const px = (Math.sin(tt * (0.2 + i * 0.07) + i * 5.7) * 0.45 + 0.5) * w;
        const py = (Math.cos(tt * (0.15 + i * 0.06) + i * 4.3) * 0.45 + 0.5) * h;
        ctx.beginPath(); ctx.arc(px, py, 0.7, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(166,255,150,${0.06 + Math.sin(tt + i) * 0.03})`; ctx.fill();
      }
      id = requestAnimationFrame(loop);
    }; loop();
    return () => { cancelAnimationFrame(id); window.removeEventListener("resize", resize); };
  }, [zone]);
  return <canvas ref={ref} style={{ position: "fixed", inset: 0, zIndex: 0 }} />;
}

/* ═══════════════════════════════════════════════
   MINI CURVE
   ═══════════════════════════════════════════════ */
function MiniCurve({ points, dominantZone, totalMin, height = 56 }) {
  const ref = useRef(null), W = 280, H = height;
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 2, 2);
    c.width = W * dpr; c.height = H * dpr; ctx.scale(dpr, dpr); ctx.clearRect(0, 0, W, H);
    const pad = 4, tx = (t) => pad + (t / totalMin) * (W - pad * 2), ty = (v) => pad + (1 - v / 100) * (H - pad * 2);
    const zColor = ZONES[dominantZone]?.color || C.lime;
    ctx.beginPath(); ctx.moveTo(tx(0), ty(0));
    points.forEach(p => ctx.lineTo(tx(p.t), ty(p.intensity)));
    ctx.lineTo(tx(points[points.length - 1].t), ty(0)); ctx.closePath();
    const grd = ctx.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, zColor + "22"); grd.addColorStop(1, "transparent"); ctx.fillStyle = grd; ctx.fill();
    ctx.beginPath(); points.forEach((p, i) => { i === 0 ? ctx.moveTo(tx(p.t), ty(p.intensity)) : ctx.lineTo(tx(p.t), ty(p.intensity)); });
    ctx.strokeStyle = zColor; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.8; ctx.stroke(); ctx.globalAlpha = 1;
  }, [points, dominantZone, totalMin, H]);
  return <canvas ref={ref} style={{ width: "100%", height: H, borderRadius: 8 }} />;
}

/* ═══════════════════════════════════════════════
   UI ATOMS
   ═══════════════════════════════════════════════ */
function Glass({ children, style = {} }) {
  return <div style={{ background: C.glass, border: `1px solid ${C.glassBorder}`, backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", borderRadius: 16, padding: 16, ...style }}>{children}</div>;
}
function Lbl({ children }) {
  return <p style={{ fontSize: 11, color: C.textMid, fontFamily: SF, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 10, fontWeight: 600 }}>{children}</p>;
}

/* ═══════════════════════════════════════════════
   DOSE SCALE BAR
   ═══════════════════════════════════════════════ */
function DoseScale({ currentTier }) {
  const tiers = ["micro", "light", "moderate", "strong", "heavy"];
  const idx = tiers.indexOf(currentTier);
  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ display: "flex", gap: 3, marginBottom: 6 }}>
        {tiers.map((t, i) => (
          <div key={t} style={{
            flex: 1, height: 6, borderRadius: 3,
            background: i <= idx ? DOSE_TIERS[t].color : "rgba(255,255,255,0.06)",
            opacity: i <= idx ? (i === idx ? 1 : 0.4) : 0.3,
            transition: "all 0.4s ease",
            boxShadow: i === idx ? `0 0 10px ${DOSE_TIERS[t].color}50` : "none",
          }} />
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {tiers.map((t, i) => (
          <span key={t} style={{
            fontSize: 9, fontFamily: SF, fontWeight: i === idx ? 700 : 400,
            color: i === idx ? DOSE_TIERS[t].color : C.textDim,
            transition: "all 0.3s",
          }}>{DOSE_TIERS[t].label}</span>
        ))}
      </div>
      <p style={{
        textAlign: "center", marginTop: 8, fontSize: 12, fontFamily: SF, fontWeight: 600,
        color: DOSE_TIERS[currentTier].color,
      }}>
        {DOSE_TIERS[currentTier].label} Dose — {DOSE_TIERS[currentTier].desc}
      </p>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   COMPARISON MATRIX
   ═══════════════════════════════════════════════ */
function ComparisonMatrix() {
  const [expandedCell, setExpandedCell] = useState(null);
  const doseLevels = ["micro", "mid", "high"];
  const doseColors = { micro: "#6EE7B7", mid: C.gold, high: C.chaos };
  const doseLabelsMap = { micro: "Micro", mid: "Moderate", high: "High" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {/* Column headers */}
      <div style={{ display: "grid", gridTemplateColumns: "72px 1fr 1fr 1fr", gap: 6 }}>
        <div />
        {doseLevels.map(d => (
          <div key={d} style={{ textAlign: "center", padding: "6px 4px", borderRadius: 8, background: `${doseColors[d]}10`, border: `1px solid ${doseColors[d]}20` }}>
            <p style={{ fontSize: 10, fontWeight: 700, fontFamily: SF, color: doseColors[d] }}>{doseLabelsMap[d]}</p>
          </div>
        ))}
      </div>

      {/* Rows per form */}
      {Object.values(FORMS).map(form => (
        <div key={form.id}>
          <div style={{ display: "grid", gridTemplateColumns: "72px 1fr 1fr 1fr", gap: 6 }}>
            {/* Row label */}
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 2 }}>
              <span style={{ fontSize: 22 }}>{form.icon}</span>
              <span style={{ fontSize: 10, fontWeight: 600, fontFamily: SF, color: C.text }}>{form.label}</span>
            </div>

            {/* Cells */}
            {doseLevels.map(d => {
              const qty = form.tierQty[d];
              const label = form.tierLabels[d];
              const pred = predict(form.id, qty, 0, []);
              const zone = ZONES[pred.dominantZone];
              const mental = MENTAL_STATES[form.id][d];
              const cellKey = `${form.id}-${d}`;
              const isOpen = expandedCell === cellKey;

              return (
                <div key={d}>
                  <button onClick={() => setExpandedCell(isOpen ? null : cellKey)} style={{
                    width: "100%", padding: "10px 6px", borderRadius: 10, cursor: "pointer", textAlign: "center",
                    background: isOpen ? `${zone.color}15` : "rgba(255,255,255,0.03)",
                    border: isOpen ? `1px solid ${zone.color}30` : "1px solid rgba(255,255,255,0.05)",
                    transition: "all 0.3s",
                  }}>
                    <p style={{ fontSize: 13, fontWeight: 700, fontFamily: SF, color: C.text }}>{label}</p>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4, marginTop: 4 }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: zone.color }} />
                      <p style={{ fontSize: 9, color: zone.color, fontFamily: SF, fontWeight: 500 }}>{zone.label}</p>
                    </div>
                    <p style={{ fontSize: 9, color: C.textDim, fontFamily: SF, marginTop: 3 }}>
                      Peak {Math.round(pred.peak.intensity)}% · {fmtTime(pred.peak.t)}
                    </p>
                    <p style={{ fontSize: 8, color: C.textDim, marginTop: 2 }}>tap to expand ↓</p>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Expanded detail row */}
          {doseLevels.map(d => {
            const cellKey = `${form.id}-${d}`;
            if (expandedCell !== cellKey) return null;
            const mental = MENTAL_STATES[form.id][d];
            const qty = form.tierQty[d];
            const pred = predict(form.id, qty, 0, []);
            const zone = ZONES[pred.dominantZone];

            return (
              <div key={cellKey + "-detail"} style={{
                marginTop: 6, marginBottom: 8, padding: 14, borderRadius: 12,
                background: `${zone.color}08`, border: `1px solid ${zone.color}18`,
                animation: "fadeUp 0.4s ease",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <span style={{ fontSize: 20 }}>{form.icon}</span>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 700, fontFamily: SF, color: C.text }}>{form.label} · {form.tierLabels[d]}</p>
                    <p style={{ fontSize: 10, color: doseColors[d], fontFamily: SF, fontWeight: 500 }}>{doseLabelsMap[d]} Dose</p>
                  </div>
                </div>

                {[
                  { label: "🧠 Mind", text: mental.mind },
                  { label: "🫁 Body", text: mental.body },
                  { label: "👥 Social", text: mental.social },
                  { label: "⚖️ Risk", text: mental.risk },
                ].map((s, i) => (
                  <div key={i} style={{ marginBottom: 10 }}>
                    <p style={{ fontSize: 10, fontWeight: 700, fontFamily: SF, color: C.textMid, marginBottom: 3 }}>{s.label}</p>
                    <p style={{ fontSize: 12, color: C.text, lineHeight: 1.6, fontFamily: IF }}>{s.text}</p>
                  </div>
                ))}

                <div style={{ marginTop: 8 }}>
                  <MiniCurve points={pred.points} dominantZone={pred.dominantZone} totalMin={FORMS[form.id].totalMin} height={44} />
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 2 }}>
                    <span style={{ fontSize: 7, color: C.textDim, fontFamily: SF }}>0m</span>
                    <span style={{ fontSize: 7, color: C.textDim, fontFamily: SF }}>{fmtTime(FORMS[form.id].totalMin)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════════ */
export default function App() {
  const [tab, setTab] = useState("predict"); // predict | compare
  const [form, setForm] = useState("smoke");
  const [doseIdx, setDoseIdx] = useState(FORMS.smoke.default);
  const [actInput, setActInput] = useState(0);
  const [foods, setFoods] = useState([]);
  const [generated, setGenerated] = useState(false);
  const cardRef = useRef(null);

  const cfg = FORMS[form];
  const doseQty = cfg.steps[doseIdx] || cfg.steps[0];
  const doseLabel = cfg.stepLabels[doseIdx] || cfg.stepLabels[0];
  const doseTier = cfg.tiers[doseIdx] || "micro";

  useEffect(() => { setDoseIdx(cfg.default); setGenerated(false); }, [form]);
  useEffect(() => { setGenerated(false); }, [doseIdx, actInput, foods]);

  const prediction = useMemo(() => generated ? predict(form, doseQty, actInput, foods) : null, [generated, form, doseQty, actInput, foods]);
  const toggleFood = (f) => setFoods(p => p.find(x => x.id === f.id) ? p.filter(x => x.id !== f.id) : [...p, f]);
  const zone = prediction?.dominantZone || "neutral";

  return (
    <div style={{ minHeight: "100vh", fontFamily: IF, color: C.text }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        button { font-family: inherit; color: inherit; }
        input[type=range] { -webkit-appearance: none; background: rgba(255,255,255,0.08); border-radius: 99px; height: 6px; outline: none; width: 100%; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; border-radius: 50%; background: #A6FF96; border: 2px solid rgba(0,0,0,0.4); cursor: pointer; box-shadow: 0 0 12px rgba(166,255,150,0.35); }
        input[type=range]::-moz-range-thumb { width: 20px; height: 20px; border-radius: 50%; background: #A6FF96; border: 2px solid rgba(0,0,0,0.4); cursor: pointer; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        @keyframes cardIn { from { opacity:0; transform:translateY(20px) scale(0.97); } to { opacity:1; transform:translateY(0) scale(1); } }
        @keyframes pulse { 0%,100% { box-shadow: 0 0 16px rgba(255,0,96,0.15); } 50% { box-shadow: 0 0 32px rgba(255,0,96,0.4); } }
        ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }
      `}</style>

      <AetherBG zone={zone} />

      <div className="relative z-10" style={{ maxWidth: 460, margin: "0 auto", padding: "24px 14px 48px", minHeight: "100vh", position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={{ marginBottom: 20, animation: "fadeUp 0.5s ease" }}>
          <h1 style={{ fontFamily: SF, fontSize: 24, fontWeight: 700, letterSpacing: -0.5, color: "#fff" }}>Consciousness Console</h1>
          <p style={{ fontSize: 10, color: C.textDim, letterSpacing: 2.5, fontFamily: SF, marginTop: 4, fontWeight: 500 }}>ALCHEMICAL MAPPING</p>
        </div>

        {/* Tab Switch */}
        <div style={{ display: "flex", gap: 4, marginBottom: 16, padding: 3, borderRadius: 12, background: "rgba(255,255,255,0.04)" }}>
          {[
            { id: "predict", label: "Your Dose", icon: "⚗️" },
            { id: "compare", label: "Compare All", icon: "📊" },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, padding: "10px 8px", borderRadius: 10, cursor: "pointer", transition: "all 0.25s",
              background: tab === t.id ? "rgba(255,255,255,0.08)" : "transparent",
              border: tab === t.id ? "1px solid rgba(255,255,255,0.12)" : "1px solid transparent",
            }}>
              <span style={{ fontSize: 14 }}>{t.icon}</span>
              <p style={{ fontSize: 11, fontFamily: SF, fontWeight: 600, color: tab === t.id ? "#fff" : C.textDim, marginTop: 2 }}>{t.label}</p>
            </button>
          ))}
        </div>

        {/* ──── COMPARE TAB ──── */}
        {tab === "compare" && (
          <div style={{ animation: "fadeUp 0.5s ease" }}>
            <Glass>
              <Lbl>Trip Comparison · All Forms × All Doses</Lbl>
              <p style={{ fontSize: 12, color: C.textMid, fontFamily: IF, lineHeight: 1.6, marginBottom: 14 }}>
                Tap any cell to see the full mental state breakdown — what happens to your mind, body, social capacity, and risk level.
              </p>
              <ComparisonMatrix />
            </Glass>
          </div>
        )}

        {/* ──── PREDICT TAB ──── */}
        {tab === "predict" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, animation: "fadeUp 0.6s ease" }}>

            {/* Form */}
            <Glass>
              <Lbl>Form of Delivery</Lbl>
              <div style={{ display: "flex", gap: 6 }}>
                {Object.values(FORMS).map(f => {
                  const sel = form === f.id;
                  return (
                    <button key={f.id} onClick={() => setForm(f.id)} style={{
                      flex: 1, padding: "12px 6px", borderRadius: 12, cursor: "pointer", transition: "all 0.25s",
                      background: sel ? "rgba(166,255,150,0.07)" : "rgba(255,255,255,0.02)",
                      border: sel ? "1px solid rgba(166,255,150,0.22)" : "1px solid rgba(255,255,255,0.05)",
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
                    }}>
                      <span style={{ fontSize: 28, filter: sel ? "drop-shadow(0 0 8px rgba(166,255,150,0.3))" : "none" }}>{f.icon}</span>
                      <span style={{ fontSize: 13, fontFamily: SF, fontWeight: 700, color: sel ? "#fff" : C.textDim }}>{f.label}</span>
                      <span style={{ fontSize: 9, color: sel ? C.textMid : C.textDim, fontWeight: 500 }}>{f.sub}</span>
                    </button>
                  );
                })}
              </div>
            </Glass>

            {/* Dose + Scale */}
            <Glass>
              <Lbl>Quantity</Lbl>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <input type="range" min="0" max={cfg.steps.length - 1} step="1" value={doseIdx}
                  onChange={e => setDoseIdx(Number(e.target.value))} />
                <div style={{
                  minWidth: 72, padding: "8px 14px", borderRadius: 12, textAlign: "center",
                  background: `${DOSE_TIERS[doseTier].color}12`,
                  border: `1px solid ${DOSE_TIERS[doseTier].color}30`,
                }}>
                  <p style={{ fontSize: 18, fontWeight: 700, fontFamily: SF, color: DOSE_TIERS[doseTier].color }}>{doseLabel}</p>
                </div>
              </div>
              <DoseScale currentTier={doseTier} />
            </Glass>

            {/* Activity */}
            <Glass>
              <Lbl>What You Plan To Do</Lbl>
              <input type="range" min="-100" max="100" value={Math.round(actInput * 100)} onChange={e => setActInput(e.target.value / 100)} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                <span style={{ fontSize: 10, color: C.violet, fontFamily: SF, fontWeight: 600 }}>Meditate / Rest</span>
                <span style={{ fontSize: 11, color: C.text, fontFamily: SF, fontWeight: 600 }}>{actInput > 0.15 ? "Active" : actInput < -0.15 ? "Still" : "Balanced"}</span>
                <span style={{ fontSize: 10, color: C.lime, fontFamily: SF, fontWeight: 600 }}>Create / Move</span>
              </div>
            </Glass>

            {/* Food */}
            <Glass>
              <Lbl>Taking With (Optional)</Lbl>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                {FOODS.map(f => {
                  const on = foods.find(x => x.id === f.id);
                  return (
                    <button key={f.id} onClick={() => toggleFood(f)} style={{
                      display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderRadius: 12, cursor: "pointer",
                      background: on ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.02)",
                      border: on ? "1px solid rgba(255,255,255,0.16)" : "1px solid rgba(255,255,255,0.05)",
                      textAlign: "left", transition: "all 0.25s",
                    }}>
                      <span style={{ fontSize: 20 }}>{f.icon}</span>
                      <div>
                        <p style={{ fontSize: 12, fontWeight: 600, color: on ? "#fff" : C.textDim, fontFamily: SF }}>{f.label}</p>
                        <p style={{ fontSize: 9, color: C.textDim, fontWeight: 500 }}>{f.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Glass>

            {/* Generate */}
            <button onClick={() => setGenerated(true)} style={{
              width: "100%", padding: "16px", borderRadius: 14, cursor: "pointer",
              background: "rgba(166,255,150,0.07)", border: "1px solid rgba(166,255,150,0.22)",
              color: C.lime, fontSize: 14, fontWeight: 700, fontFamily: SF, letterSpacing: 1.5, transition: "all 0.3s",
            }}>{generated ? "⟳ REGENERATE" : "REVEAL THE MAP"}</button>

            {/* ════════ THE CARD ════════ */}
            {prediction && (
              <div ref={cardRef} style={{ animation: "cardIn 0.7s cubic-bezier(0.16,1,0.3,1)" }}>
                <div style={{
                  borderRadius: 20, overflow: "hidden",
                  background: "linear-gradient(170deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 100%)",
                  border: `1px solid ${ZONES[prediction.dominantZone]?.color}28`,
                  backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
                }}>
                  {/* Header */}
                  <div style={{
                    padding: "20px 20px 16px",
                    background: `linear-gradient(135deg, ${ZONES[prediction.dominantZone]?.color}0A 0%, transparent 60%)`,
                    borderBottom: "1px solid rgba(255,255,255,0.05)",
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <p style={{ fontSize: 9, color: C.textDim, letterSpacing: 2, fontFamily: SF, marginBottom: 6, fontWeight: 600 }}>CONSCIOUSNESS CONSOLE</p>
                        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                          <span style={{ fontSize: 34, fontWeight: 700, fontFamily: SF, color: "#fff" }}>{doseLabel}</span>
                          <span style={{ fontSize: 15, color: C.textMid, fontFamily: SF, fontWeight: 500 }}>{cfg.label}</span>
                        </div>
                        <p style={{ fontSize: 11, color: C.textMid, marginTop: 4, fontFamily: SF }}>
                          {cfg.sub}{foods.length > 0 ? ` · with ${foods.map(f => f.label).join(", ")}` : ""}
                        </p>
                      </div>
                      <div style={{ padding: "6px 12px", borderRadius: 10, background: `${ZONES[prediction.dominantZone]?.color}18`, border: `1px solid ${ZONES[prediction.dominantZone]?.color}35` }}>
                        <p style={{ fontSize: 10, color: ZONES[prediction.dominantZone]?.color, fontFamily: SF, fontWeight: 700 }}>
                          {ZONES[prediction.dominantZone]?.icon} {ZONES[prediction.dominantZone]?.label}
                        </p>
                      </div>
                    </div>
                    <div style={{ marginTop: 14 }}>
                      <MiniCurve points={prediction.points} dominantZone={prediction.dominantZone} totalMin={cfg.totalMin} />
                      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 2 }}>
                        <span style={{ fontSize: 8, color: C.textDim, fontFamily: SF }}>0m</span>
                        <span style={{ fontSize: 8, color: C.textDim, fontFamily: SF }}>{fmtTime(cfg.totalMin)}</span>
                      </div>
                    </div>
                  </div>

                  {/* 6 Pointers */}
                  <div style={{ padding: "4px 0" }}>
                    {prediction.pointers.map((p, i) => {
                      const isWarn = p.text.startsWith("⚠");
                      return (
                        <div key={i} style={{
                          padding: "13px 20px", borderBottom: i < 5 ? "1px solid rgba(255,255,255,0.04)" : "none",
                          display: "flex", gap: 12, alignItems: "flex-start",
                        }}>
                          <span style={{ fontSize: 11, fontWeight: 700, fontFamily: SF, color: isWarn ? C.chaos : ZONES[prediction.dominantZone]?.color || C.lime, minWidth: 20, marginTop: 1 }}>{p.num}</span>
                          <div>
                            <p style={{ fontSize: 11, fontWeight: 700, fontFamily: SF, color: isWarn ? C.chaos : C.textMid, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>{p.title}</p>
                            <p style={{ fontSize: 13, color: isWarn ? C.chaos : C.text, lineHeight: 1.55, fontFamily: IF, fontWeight: 400 }}>{p.text}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Footer */}
                  <div style={{ padding: "12px 20px", borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <p style={{ fontSize: 8, color: C.textDim, letterSpacing: 2, fontFamily: SF, fontWeight: 600 }}>
                      ALCHEMICAL MAPPING · {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }).toUpperCase()}
                    </p>
                    <div style={{ display: "flex", gap: 6 }}>
                      {Object.entries(prediction.zoneDurations).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([z]) => (
                        <div key={z} style={{ width: 7, height: 7, borderRadius: "50%", background: ZONES[z]?.color, opacity: 0.6 }} />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Share */}
                <button onClick={() => {
                  const text = `${doseLabel} ${cfg.label}\n\n${prediction.pointers.map(p => `${p.num}. ${p.title}: ${p.text}`).join("\n\n")}\n\n— Consciousness Console`;
                  if (navigator.share) navigator.share({ title: "My Consciousness Map", text }).catch(() => {});
                  else navigator.clipboard?.writeText(text).then(() => alert("Copied to clipboard"));
                }} style={{
                  width: "100%", marginTop: 10, padding: "13px", borderRadius: 12, cursor: "pointer",
                  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                  color: C.textMid, fontSize: 12, fontFamily: SF, fontWeight: 600, letterSpacing: 1,
                }}>SHARE THIS MAP</button>
              </div>
            )}
          </div>
        )}

        <p style={{ textAlign: "center", marginTop: 40, fontSize: 9, color: C.textDim, fontFamily: SF, letterSpacing: 2, fontWeight: 500 }}>CONSCIOUSNESS CONSOLE</p>
      </div>
    </div>
  );
}
