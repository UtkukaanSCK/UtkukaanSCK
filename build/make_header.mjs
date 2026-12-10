// Draws assets/header-dark.svg and assets/header-light.svg: a video editor
// timeline where each public project is a clip on its own track, running from
// its first commit to its latest push. A playhead sweeps up to today and the
// clips appear as it passes them. Run: node build/make_header.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const NAME = "Utku Kaan Saçak";
const LINE = "Student building a browser, a video player and tools for Claude Code.";
const NOW = "2026-12-10";
const PROJECTS = [
  { name: "Arena", from: "2026-08-28", to: "2026-08-28" },
  { name: "X-Player", from: "2026-08-29", to: "2026-10-10" },
  { name: "X-Player Desktop", from: "2026-09-04", to: "2026-10-02" },
  { name: "Taser", from: "2026-11-12", to: NOW },
];
const START = "2026-08-25";
const END = "2026-12-16";

const THEMES = {
  dark: {
    panel: "#1A1D2E", edge: "#2A2F48", text: "#ECEEF6", muted: "#8F95B2",
    lane: "#242840", tick: "#3A4062", clip: "#6E8BFF", clipTop: "#9DB1FF",
    head: "#FFB547",
  },
  light: {
    panel: "#F5F6FB", edge: "#E1E4F0", text: "#1A1D2E", muted: "#5D637F",
    lane: "#E7EAF4", tick: "#C5CADD", clip: "#4462E8", clipTop: "#7E93F2",
    head: "#D98200",
  },
};

const W = 960, H = 324;
const X0 = 210, X1 = 920;          // timeline area
const RULER_Y = 150;
const LANE_Y = 172, LANE_H = 24, LANE_GAP = 8;
const SWEEP_DELAY = 0.9, SWEEP_TIME = 4.2;  // seconds

const day = (s) => Date.parse(`${s}T00:00:00Z`) / 86400000;
const span = day(END) - day(START);
const x = (s) => X0 + ((day(s) - day(START)) / span) * (X1 - X0);
const r = (n) => Math.round(n * 10) / 10;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const nowX = x(NOW);
const speed = (nowX - X0) / SWEEP_TIME; // px per second, linear like playback

function months() {
  const out = [];
  for (const [m, label] of [["09", "Sep"], ["10", "Oct"], ["11", "Nov"], ["12", "Dec"]]) {
    out.push({ x: x(`2026-${m}-01`), label });
  }
  return out;
}

function svg(t) {
  const lanes = PROJECTS.map((p, i) => {
    const y = LANE_Y + i * (LANE_H + LANE_GAP);
    const cx = x(p.from);
    const end = Math.min(x(p.to) + (X1 - X0) / span, nowX);
    const w = Math.max(end - cx, 10);
    const delay = SWEEP_DELAY + (cx - X0) / speed;
    const dur = w / speed;
    return `
  <g class="lane" style="animation-delay:${r(0.45 + i * 0.08)}s">
    <text class="lane-name" x="40" y="${y + 16.5}">${esc(p.name)}</text>
    <rect x="${X0}" y="${y}" width="${X1 - X0}" height="${LANE_H}" rx="6" fill="${t.lane}"/>
  </g>
  <g class="clip" style="animation-delay:${r(delay)}s;animation-duration:${r(dur)}s">
    <rect x="${r(cx)}" y="${y}" width="${r(w)}" height="${LANE_H}" rx="6" fill="${t.clip}"/>
    <rect x="${r(cx + 3)}" y="${y + 3}" width="${r(Math.max(w - 6, 4))}" height="2" rx="1" fill="${t.clipTop}" opacity=".7"/>
  </g>`;
  }).join("");

  const ticks = months().map((m) => `
    <line x1="${r(m.x)}" y1="${RULER_Y + 4}" x2="${r(m.x)}" y2="${RULER_Y + 11}" stroke="${t.tick}" stroke-width="1.5"/>
    <text class="month" x="${r(m.x + 5)}" y="${RULER_Y}">${m.label}</text>`).join("");

  const bottom = LANE_Y + PROJECTS.length * (LANE_H + LANE_GAP) - LANE_GAP;
  const travel = r(nowX - X0);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
<title id="t">${esc(NAME)}</title>
<desc id="d">${esc(LINE)} A timeline of projects: ${PROJECTS.map((p) => `${p.name} from ${p.from} to ${p.to}`).join("; ")}.</desc>
<style>
  text { font-family: "Segoe UI Variable Display", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif; font-variant-numeric: tabular-nums; }
  .name { font-size: 50px; font-weight: 700; letter-spacing: -1.4px; fill: ${t.text}; }
  .line { font-size: 18px; fill: ${t.muted}; }
  .lane-name { font-size: 14.5px; font-weight: 600; fill: ${t.text}; }
  .month, .year { font-size: 12.5px; fill: ${t.muted}; }
  .name, .line, .ruler, .lane { animation: fade .7s cubic-bezier(.2,.7,.2,1) backwards; }
  .line { animation-delay: .15s; }
  .ruler { animation-delay: .35s; }
  .clip { transform-box: fill-box; transform-origin: left center; animation-name: grow; animation-timing-function: linear; animation-fill-mode: backwards; }
  .playhead { animation: sweep ${SWEEP_TIME}s linear ${SWEEP_DELAY}s backwards, appear .4s ease .5s backwards; }
  .pulse { transform-box: fill-box; transform-origin: center; animation: pulse 2.4s ease-out ${r(SWEEP_DELAY + SWEEP_TIME)}s infinite; opacity: 0; }
  @keyframes fade { from { opacity: 0; transform: translateY(6px); } }
  @keyframes appear { from { opacity: 0; } }
  @keyframes grow { from { transform: scaleX(0); } }
  @keyframes sweep { from { transform: translateX(-${travel}px); } }
  @keyframes pulse { 0% { opacity: .55; transform: scale(.6); } 100% { opacity: 0; transform: scale(2.4); } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } .pulse { opacity: 0; } }
</style>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.panel}" stroke="${t.edge}"/>
<text class="name" x="38" y="78">${esc(NAME)}</text>
<text class="line" x="40" y="112">${esc(LINE)}</text>
<g class="ruler">
  <text class="year" x="40" y="${RULER_Y}">2026</text>${ticks}
</g>${lanes}
<g class="playhead">
  <line x1="${r(nowX)}" y1="${RULER_Y + 2}" x2="${r(nowX)}" y2="${bottom + 8}" stroke="${t.head}" stroke-width="2"/>
  <circle class="pulse" cx="${r(nowX)}" cy="${RULER_Y - 4}" r="7" fill="${t.head}"/>
  <path d="M${r(nowX - 7)} ${RULER_Y - 10} h14 v7 l-7 7 l-7 -7 z" fill="${t.head}"/>
</g>
</svg>
`;
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(root, "assets"), { recursive: true });
for (const [name, theme] of Object.entries(THEMES)) {
  writeFileSync(join(root, "assets", `header-${name}.svg`), svg(theme), "utf8");
}
console.log("wrote assets/header-dark.svg and assets/header-light.svg");
