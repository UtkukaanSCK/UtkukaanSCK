// Draws assets/card-dark.svg and assets/card-light.svg: the name, one line,
// and live numbers from the GitHub API (stars, public repositories,
// followers, contributions in the last year, languages by code size).
// Needs GITHUB_TOKEN. Run: node build/make_card.mjs
// .github/workflows/card.yml runs it every day and commits the result.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LOGIN = "UtkukaanSCK";
const NAME = "Utku Kaan Saçak";
const LINE = "Student building a browser, a video player and tools for Claude Code.";

const THEMES = {
  dark: { panel: "#1A1D2E", edge: "#2A2F48", text: "#ECEEF6", muted: "#8F95B2", rule: "#2E3350", track: "#242840" },
  light: { panel: "#F5F6FB", edge: "#E1E4F0", text: "#1A1D2E", muted: "#5D637F", rule: "#DDE1EE", track: "#E7EAF4" },
};

const QUERY = `query($login: String!) {
  user(login: $login) {
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, first: 100) {
      totalCount
      nodes {
        name
        stargazerCount
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
    contributionsCollection { contributionCalendar { totalContributions } }
  }
}`;

async function fetchStats() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set");
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `bearer ${token}`, "content-type": "application/json", "user-agent": "profile-card" },
    body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) throw new Error(JSON.stringify(body.errors ?? body));
  const u = body.data.user;
  const repos = u.repositories.nodes.filter((r) => r.name !== LOGIN);
  const bytes = new Map();
  for (const r of repos) {
    for (const e of r.languages.edges) {
      const cur = bytes.get(e.node.name) ?? { size: 0, color: e.node.color ?? "#8F95B2" };
      cur.size += e.size;
      bytes.set(e.node.name, cur);
    }
  }
  const total = [...bytes.values()].reduce((a, b) => a + b.size, 0) || 1;
  let langs = [...bytes.entries()]
    .map(([name, v]) => ({ name, color: v.color, share: v.size / total }))
    .sort((a, b) => b.share - a.share);
  const top = langs.slice(0, 4);
  const rest = langs.slice(4).reduce((a, l) => a + l.share, 0);
  if (rest > 0.001) top.push({ name: "Other", color: null, share: rest });
  langs = top;
  return {
    stars: repos.reduce((a, r) => a + r.stargazerCount, 0),
    repos: repos.length,
    followers: u.followers.totalCount,
    contributions: u.contributionsCollection.contributionCalendar.totalContributions,
    langs,
  };
}

const W = 960, H = 318;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const num = (n) => n.toLocaleString("en-US");
const pct = (s) => (s >= 0.095 ? Math.round(s * 100) : Math.round(s * 1000) / 10) + "%";
// Rough advance width of 14.5px sans-serif text, used to space the legend.
const textWidth = (s) => s.length * 8.1;

function svg(t, s) {
  const stats = [
    [s.stars, s.stars === 1 ? "star" : "stars"],
    [s.repos, s.repos === 1 ? "public repository" : "public repositories"],
    [s.followers, s.followers === 1 ? "follower" : "followers"],
    [s.contributions, "contributions in the last year"],
  ];
  const colW = 220;
  const cells = stats.map(([n, label], i) => {
    const x = 40 + i * colW;
    const rule = i ? `<line x1="${x - 20}" y1="150" x2="${x - 20}" y2="206" stroke="${t.rule}"/>` : "";
    return `${rule}
  <text class="num" x="${x}" y="186">${num(n)}</text>
  <text class="label" x="${x}" y="208">${esc(label)}</text>`;
  }).join("");

  const barX = 40, barW = W - 80, barY = 246;
  let cx = barX;
  const segs = s.langs.map((l) => {
    const w = l.share * barW;
    const seg = `<rect x="${cx.toFixed(1)}" y="${barY}" width="${Math.max(w, 1).toFixed(1)}" height="8" fill="${l.color ?? t.muted}"/>`;
    cx += w;
    return seg;
  }).join("");

  let lx = barX;
  const legend = s.langs.map((l) => {
    const label = `${l.name} ${pct(l.share)}`;
    const item = `<circle cx="${(lx + 5).toFixed(1)}" cy="${barY + 31}" r="5" fill="${l.color ?? t.muted}"/>
  <text class="legend" x="${(lx + 16).toFixed(1)}" y="${barY + 36}">${esc(label)}</text>`;
    lx += 16 + textWidth(label) + 26;
    return item;
  }).join("\n  ");

  const desc = `${LINE} ${stats.map(([n, l]) => `${num(n)} ${l}`).join(", ")}. Languages: ${s.langs.map((l) => `${l.name} ${pct(l.share)}`).join(", ")}.`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
<title id="t">${esc(NAME)}</title>
<desc id="d">${esc(desc)}</desc>
<style>
  text { font-family: "Segoe UI Variable Display", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif; font-variant-numeric: tabular-nums; }
  .name { font-size: 50px; font-weight: 700; letter-spacing: -1.4px; fill: ${t.text}; }
  .line { font-size: 18px; fill: ${t.muted}; }
  .num { font-size: 34px; font-weight: 650; letter-spacing: -.6px; fill: ${t.text}; }
  .label, .legend { font-size: 15px; fill: ${t.muted}; }
  .legend { font-size: 14.5px; }
</style>
<defs><clipPath id="bar"><rect x="${barX}" y="${barY}" width="${barW}" height="8" rx="4"/></clipPath></defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.panel}" stroke="${t.edge}"/>
<text class="name" x="38" y="78">${esc(NAME)}</text>
<text class="line" x="40" y="112">${esc(LINE)}</text>
${cells}
<rect x="${barX}" y="${barY}" width="${barW}" height="8" rx="4" fill="${t.track}"/>
<g clip-path="url(#bar)">${segs}</g>
  ${legend}
</svg>
`;
}

const stats = await fetchStats();
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(root, "assets"), { recursive: true });
for (const [name, theme] of Object.entries(THEMES)) {
  writeFileSync(join(root, "assets", `card-${name}.svg`), svg(theme, stats), "utf8");
}
console.log(JSON.stringify(stats));
