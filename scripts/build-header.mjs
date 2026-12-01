// Draws the profile header (light and dark) from the public contribution calendar. Node 18+, no token.
// The bars are real weekly totals for the last 12 months. Usage: node scripts/build-header.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const USER = 'Anki1004';
const html = await (await fetch(`https://github.com/users/${USER}/contributions`, { headers: { 'User-Agent': 'profile-build' } })).text();
const cells = [...html.matchAll(/data-date="([0-9-]+)" id="contribution-day-component-(\d+)-(\d+)"/g)].map((m) => ({ date: m[1], key: `${m[2]}-${m[3]}`, week: +m[3] }));
const tips = new Map([...html.matchAll(/<tool-tip[^>]*for="contribution-day-component-(\d+-\d+)"[^>]*>([^<]*)</g)].map((m) => [m[1], +(m[2].match(/^(\d+) contribution/)?.[1] || 0)]));
if (cells.length < 300 || tips.size < 300) throw new Error('contribution calendar did not parse; keeping the old header');

const weeks = [];
for (const c of cells) weeks[c.week] = (weeks[c.week] || 0) + (tips.get(c.key) || 0);
const total = weeks.reduce((a, b) => a + (b || 0), 0);
const max = Math.max(...weeks, 1);
const month = (d) => new Date(`${d}T00:00:00Z`).toLocaleString('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const dates = cells.map((c) => c.date).sort();

const W = 900, H = 250, X = 2, BASE = 222, TOP = 150, step = (W - 2 * X) / weeks.length;
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const themes = {
  light: { ink: '#1f2328', mute: '#59636e', bar: '#c9d1d9', hi: '#0f766e', rule: '#d1d9e0' },
  dark: { ink: '#f0f6fc', mute: '#9198a1', bar: '#3d444d', hi: '#2dd4bf', rule: '#30363d' },
};
mkdirSync('assets', { recursive: true });
for (const [name, c] of Object.entries(themes)) {
  const bars = weeks.map((v = 0, i) => {
    const h = v ? Math.max(3, (v / max) * (BASE - TOP)) : 1.5;
    return `<rect x="${(X + i * step + 2).toFixed(1)}" y="${(BASE - h).toFixed(1)}" width="${(step - 4).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${v === max ? c.hi : c.bar}"/>`;
  }).join('');
  writeFileSync(`assets/header-${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${SANS}">
<text x="${X}" y="46" font-size="40" font-weight="700" fill="${c.ink}">Ankit Gupta</text>
<text x="${X}" y="82" font-size="19" fill="${c.ink}">Data analyst. I turn public data into dashboards, and ideas into websites people can use.</text>
<text x="${X}" y="110" font-size="15" fill="${c.mute}">Power BI · DAX · SQL · Python · JavaScript · New Delhi, India</text>
<text x="${W - X}" y="140" text-anchor="end" font-size="14" fill="${c.mute}"><tspan fill="${c.hi}" font-weight="700">${total.toLocaleString('en-US')}</tspan> contributions in the last 12 months, week by week</text>
${bars}
<line x1="${X}" y1="${BASE + 1}" x2="${W - X}" y2="${BASE + 1}" stroke="${c.rule}"/>
<text x="${X}" y="242" font-size="12" fill="${c.mute}">${month(dates[0])}</text>
<text x="${W - X}" y="242" text-anchor="end" font-size="12" fill="${c.mute}">${month(dates.at(-1))}</text>
</svg>
`);
}
console.log(`header built: ${total} contributions, ${weeks.length} weeks`);
