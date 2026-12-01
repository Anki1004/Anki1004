// The profile is drawn as a metro map: every project is a station. This script writes every SVG in assets/.
// Weekly commit bars come from the public contribution calendar. Node 18+, no token. Usage: node scripts/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const USER = 'Anki1004';
const W = 900;
const SANS = "'Segoe UI',-apple-system,BlinkMacSystemFont,Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,'Cascadia Mono',Consolas,Menlo,monospace";
const C = { bg: '#0e1320', panel: '#161d2e', line: '#2a344d', ink: '#f4f6fb', mute: '#9aa6bf', blue: '#3b8cff', yellow: '#ffc531', violet: '#a784ff', green: '#35d29a', red: '#ff5d6c' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const t = (x, y, s, { size = 14, fill = C.ink, w = 400, anchor = 'start', font = SANS, ls = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}">${esc(s)}</text>`;
const svg = (h, body, { w = W, label = '' } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>\n`;
const board = (w, h) => `<rect width="${w}" height="${h}" rx="18" fill="${C.bg}"/><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="17.5" fill="none" stroke="${C.line}"/>`;
const station = (x, y, color, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.bg}" stroke="${color}" stroke-width="4"/>`;
const train = (path, color, dur, begin = 0) =>
  `<g><rect x="-15" y="-7" width="30" height="14" rx="6" fill="${color}"/><rect x="-9" y="-3" width="6" height="5" rx="1" fill="${C.bg}"/><rect x="1" y="-3" width="6" height="5" rx="1" fill="${C.bg}"/><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" rotate="auto" path="${path}" keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear"/></g>`;
const out = (name, s) => writeFileSync(`assets/${name}.svg`, s);

// ---------------------------------------------------------------- contribution data
const html = await (await fetch(`https://github.com/users/${USER}/contributions`, { headers: { 'User-Agent': 'profile-build' } })).text();
const cells = [...html.matchAll(/data-date="([0-9-]+)" id="contribution-day-component-(\d+)-(\d+)"/g)].map((m) => ({ date: m[1], key: `${m[2]}-${m[3]}`, week: +m[3] }));
const tips = new Map([...html.matchAll(/<tool-tip[^>]*for="contribution-day-component-(\d+-\d+)"[^>]*>([^<]*)</g)].map((m) => [m[1], +(m[2].match(/^(\d+) contribution/)?.[1] || 0)]));
if (cells.length < 300 || tips.size < 300) throw new Error('contribution calendar did not parse; keeping the old pictures');
const weeks = [];
for (const c of cells) weeks[c.week] = (weeks[c.week] || 0) + (tips.get(c.key) || 0);
const total = weeks.reduce((a, b) => a + (b || 0), 0);
const dates = cells.map((c) => c.date).sort();
const month = (d) => new Date(`${d}T00:00:00Z`).toLocaleString('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });

// ---------------------------------------------------------------- hero: name + route map
{
  const H = 452;
  const BY = 292, YY = 384;
  const bx = [236, 410, 584, 758], yx = [172, 308, 444, 580, 716, 838];
  const bNames = ['UPI Pulse', 'Data Jobs', 'Delhi Metro', 'AI Race'];
  const yNames = ['Resume Banao', 'Calculators', 'PlayZone', 'Vapsi', 'MatchFix', 'Portfolio'];
  const blue = `M64 338 L110 ${BY} H866`, yellow = `M64 338 L110 ${YY} H866`;
  const stat = (x, n, label, color) => t(x, 150, n, { size: 30, w: 700, fill: color, font: MONO }) + t(x, 170, label, { size: 12, fill: C.mute });
  const stations = (xs, names, y, color, dy) => xs.map((x, i) => station(x, y, color) + t(x, y + dy, names[i], { size: 14, w: 600, anchor: 'middle' })).join('');
  out('hero', svg(H, `${board(W, H)}
<style>.p{animation:p 2.4s ease-out infinite;transform-origin:64px 338px}@keyframes p{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.9);opacity:0}}.d{animation:d 1.6s steps(1) infinite}@keyframes d{50%{opacity:.25}}@media (prefers-reduced-motion:reduce){.p,.d{animation:none}}</style>
${t(40, 74, 'Ankit Gupta', { size: 50, w: 800, ls: -1 })}
${t(40, 106, 'Data analyst, New Delhi', { size: 19, w: 600, fill: C.green })}
${t(40, 140, 'I turn public data into dashboards,', { size: 17, fill: C.mute })}
${t(40, 164, 'and ideas into websites people can use.', { size: 17, fill: C.mute })}
<rect x="500" y="34" width="360" height="156" rx="12" fill="${C.panel}" stroke="${C.line}"/>
<circle class="d" cx="522" cy="62" r="5" fill="${C.green}"/>
${t(536, 67, 'OPEN TO DATA ANALYST ROLES', { size: 12.5, w: 700, font: MONO, ls: 0.5 })}
<line x1="516" y1="86" x2="844" y2="86" stroke="${C.line}"/>
${stat(522, '4', 'dashboards', C.blue)}${stat(626, '6', 'live websites', C.yellow)}${stat(730, total.toLocaleString('en-US'), 'commits, 12 months', C.violet)}
<line x1="40" y1="222" x2="860" y2="222" stroke="${C.line}"/>
${t(40, 250, 'ROUTE MAP', { size: 11, w: 700, fill: C.mute, font: MONO, ls: 2 })}
${t(866, 250, 'each station is a project, listed below', { size: 12, fill: C.mute, anchor: 'end' })}
<path d="${blue}" fill="none" stroke="${C.blue}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${yellow}" fill="none" stroke="${C.yellow}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
${stations(bx, bNames, BY, C.blue, -16)}${stations(yx, yNames, YY, C.yellow, 30)}
<circle class="p" cx="64" cy="338" r="20" fill="none" stroke="${C.ink}" stroke-width="2"/>
<circle cx="64" cy="338" r="20" fill="${C.ink}"/>${t(64, 343, 'AG', { size: 14, w: 800, fill: C.bg, anchor: 'middle' })}
${train(blue, C.ink, 14)}${train(yellow, C.ink, 18, 2)}
${t(866, 436, 'Power BI · DAX · SQL · Python · JavaScript', { size: 12, fill: C.mute, anchor: 'end', font: MONO })}
`, { label: 'Ankit Gupta, data analyst in New Delhi. A metro route map: a blue line with four Power BI dashboards and a yellow line with six live websites.' }));
}

// ---------------------------------------------------------------- hero for phones
{
  const w = 440, h = 640;
  const blueN = ['UPI Pulse', 'Data Jobs', 'Delhi Metro', 'AI Race'];
  const yellowN = ['Resume Banao', 'Calculators', 'PlayZone', 'Vapsi', 'MatchFix', 'Portfolio'];
  const col = (x, color, names, head) => {
    const p = `M${x} 300 V${340 + (names.length - 1) * 48}`;
    return t(x - 8, 278, head, { size: 12, w: 700, fill: color, font: MONO, ls: 1 }) +
      `<path d="${p}" stroke="${color}" stroke-width="7" stroke-linecap="round" fill="none"/>` +
      names.map((n, i) => station(x, 324 + i * 48, color) + t(x + 20, 330 + i * 48, n, { size: 17, w: 600 })).join('') + train(p, C.ink, names.length * 3);
  };
  out('hero-narrow', svg(h, `${board(w, h)}
${t(24, 66, 'Ankit Gupta', { size: 46, w: 800, ls: -1 })}
${t(24, 100, 'Data analyst, New Delhi', { size: 21, w: 600, fill: C.green })}
${t(24, 138, 'I turn public data into dashboards,', { size: 19, fill: C.mute })}
${t(24, 164, 'and ideas into websites people can use.', { size: 19, fill: C.mute })}
<rect x="24" y="188" width="392" height="48" rx="12" fill="${C.panel}" stroke="${C.line}"/>
<circle cx="50" cy="212" r="6" fill="${C.green}"/>${t(68, 218, 'OPEN TO DATA ANALYST ROLES', { size: 16, w: 700, font: MONO })}
${col(40, C.blue, blueN, 'DASHBOARDS')}${col(250, C.yellow, yellowN, 'LIVE SITES')}
${t(24, 618, `${total.toLocaleString('en-US')} commits in the last 12 months`, { size: 15, fill: C.mute, font: MONO })}`,
    { w, label: 'Ankit Gupta, data analyst in New Delhi. Open to data analyst roles.' }));
}

// ---------------------------------------------------------------- line signs
function sign(name, color, line, title, note) {
  out(name, svg(76, `${board(W, 76)}
<rect x="24" y="22" width="128" height="32" rx="16" fill="${color}"/>${t(88, 43, line, { size: 13, w: 800, fill: C.bg, anchor: 'middle', ls: 1 })}
${t(172, 47, title, { size: 24, w: 700 })}
${t(876, 44, note, { size: 13, fill: C.mute, anchor: 'end' })}
<rect x="24" y="68" width="852" height="3" rx="1.5" fill="${color}" opacity=".35"/>`, { label: `${line}: ${title}` }));
}
for (const [name, color, line, title] of [['sign-blue', C.blue, 'BLUE LINE', 'Dashboards'], ['sign-yellow', C.yellow, 'YELLOW LINE', 'Live websites'], ['sign-violet', C.violet, 'VIOLET LINE', 'How I work']]) {
  out(`${name}-narrow`, svg(76, `${board(440, 76)}
<rect x="16" y="21" width="150" height="34" rx="17" fill="${color}"/>${t(91, 44, line, { size: 15, w: 800, fill: C.bg, anchor: 'middle', ls: 1 })}
${t(184, 47, title, { size: 24, w: 700 })}`, { w: 440, label: `${line}: ${title}` }));
}
sign('sign-blue', C.blue, 'BLUE LINE', 'Dashboards', 'Power BI on real public data. Open a station for the repo.');
sign('sign-yellow', C.yellow, 'YELLOW LINE', 'Live websites', 'Open a station to use the site.');
sign('sign-violet', C.violet, 'VIOLET LINE', 'How I work and what I use', '');

// ---------------------------------------------------------------- station cards
function card(file, code, color, title, big, unit, l1, l2, action) {
  const w = 440, h = 436;
  const img = readFileSync(`assets/shots/${file}.jpg`).toString('base64');
  out(`card-${file}`, svg(h, `${board(w, h)}
<clipPath id="c"><rect x="14" y="62" width="412" height="258" rx="10"/></clipPath>
<circle cx="34" cy="33" r="17" fill="${color}"/>${t(34, 38, code, { size: 13, w: 800, fill: C.bg, anchor: 'middle' })}
${t(62, 40, title, { size: 21, w: 700 })}
<image x="14" y="62" width="412" height="258" preserveAspectRatio="xMidYMin slice" clip-path="url(#c)" href="data:image/jpeg;base64,${img}"/>
<rect x="14" y="62" width="412" height="258" rx="10" fill="none" stroke="${C.line}"/>
<text x="16" y="360" font-family="${SANS}"><tspan font-family="${MONO}" font-size="28" font-weight="700" fill="${color}">${esc(big)}</tspan><tspan dx="10" font-size="13" fill="${C.mute}">${esc(unit)}</tspan></text>
${t(16, 387, l1, { size: 14 })}${t(16, 407, l2, { size: 14 })}
${t(424, 426, `${action} →`, { size: 12.5, w: 700, fill: color, anchor: 'end' })}`, { w, label: `${title}: ${big} ${unit}. ${l1} ${l2}` }));
}
card('upi', 'B1', C.blue, 'UPI Pulse', '24.5 bn', 'UPI transactions in August 2026', '125 months of official NPCI data: the growth', 'curve, the apps and where the money goes.', 'Open repo');
card('jobs', 'B2', C.blue, 'Data Jobs Market', '785,741', 'real job postings from 2023', 'Roles, skills and salaries worldwide, modelled', 'with 54 DAX measures.', 'Open repo');
card('metro', 'B3', C.blue, 'Delhi Metro in Numbers', '82.45 lakh', 'journeys on the record day', 'Official DMRC ridership and 229 stations on an', 'offline map, in English and Hindi.', 'Open repo');
card('airace', 'B4', C.blue, 'The AI Race', '1,065', 'notable AI models, 1950 to 2026', "Epoch AI's data: compute, cost, who builds the", 'models and how open they are.', 'Open repo');
card('resumebanao', 'Y1', C.yellow, 'Resume Banao', '69', 'resume templates', 'AI resume builder for Indian job seekers, with', 'an ATS checker and cover letters.', 'Open site');
card('calculators', 'Y2', C.yellow, 'All Smart Calculators', '150+', 'free calculators', 'Money, health, maths and study. Works in the', 'browser, no signup.', 'Open site');
card('playzone', 'Y3', C.yellow, '360 PlayZone', '40+', 'browser games', 'Arcade, puzzle, dress up and two-player games.', 'No download, no signup.', 'Play');
card('vapsi', 'Y4', C.yellow, 'Vapsi', '0', 'bytes uploaded', 'Account frozen after a cyber fraud? Paste the', 'SMS, get the letters and a checklist.', 'Open site');
card('matchfix', 'Y5', C.yellow, 'MatchFix', '5', 'portals, one name', 'Name or date of birth differs between records?', 'Find out which one to fix first.', 'Open site');
card('portfolio', 'Y6', C.yellow, 'Portfolio', 'Résumé', 'and everything else', 'Dashboards, products, background and how to', 'reach me.', 'Visit');

// ---------------------------------------------------------------- violet line: process, tools, commits
{
  const H = 392;
  const steps = [['Measure', 'first'], ['Build', 'it'], ['Test it', 'in a real browser'], ['Write down', 'what the numbers said']];
  const sx = [90, 330, 570, 810];
  const chips = (y, label, items) => {
    let x = 130;
    return t(40, y + 18, label, { size: 12, w: 700, fill: C.mute, font: MONO, ls: 1.5 }) + items.map((s) => {
      const cw = Math.round(s.length * 7.4) + 26;
      const g = `<rect x="${x}" y="${y}" width="${cw}" height="27" rx="13.5" fill="${C.panel}" stroke="${C.line}"/>${t(x + cw / 2, y + 18, s, { size: 13, anchor: 'middle' })}`;
      x += cw + 8;
      return g;
    }).join('');
  };
  const max = Math.max(...weeks.map((v) => v || 0), 1), step = 820 / weeks.length;
  const bars = weeks.map((v = 0, i) => {
    const h = v ? Math.max(3, (v / max) * 62) : 1.5;
    return `<rect x="${(40 + i * step + 1.5).toFixed(1)}" y="${(356 - h).toFixed(1)}" width="${(step - 3).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${v === max ? C.violet : '#46506b'}"/>`;
  }).join('');
  const path = `M${sx[0]} 52 H${sx[3]}`;
  out('violet', svg(H, `${board(W, H)}
<path d="${path}" stroke="${C.violet}" stroke-width="7" stroke-linecap="round"/>
${sx.map((x, i) => station(x, 52, C.violet) + t(x, 86, steps[i][0], { size: 15, w: 700, anchor: 'middle' }) + t(x, 106, steps[i][1], { size: 12.5, fill: C.mute, anchor: 'middle' })).join('')}
${train(path, C.ink, 12)}
<line x1="40" y1="130" x2="860" y2="130" stroke="${C.line}"/>
${chips(148, 'DATA', ['Power BI', 'DAX', 'Power Query', 'SQL', 'Python', 'pandas', 'Excel'])}
${chips(188, 'WEB', ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Cloudflare Pages', 'Vercel'])}
<line x1="40" y1="238" x2="860" y2="238" stroke="${C.line}"/>
${t(40, 266, `${total.toLocaleString('en-US')} contributions in the last 12 months, week by week`, { size: 14, w: 600 })}
${bars}
${t(40, 376, month(dates[0]), { size: 11, fill: C.mute, font: MONO })}${t(860, 376, month(dates.at(-1)), { size: 11, fill: C.mute, font: MONO, anchor: 'end' })}`,
    { label: 'How I work: measure first, build, test in a real browser, write down what the numbers said. Tools and a weekly contribution chart.' }));
}

// ---------------------------------------------------------------- last stop + buttons
out('next', svg(112, `${board(W, 112)}
${t(450, 46, 'NEXT STATION', { size: 12, w: 700, fill: C.green, anchor: 'middle', font: MONO, ls: 3 })}
${t(450, 84, 'Your team. Open to data analyst roles, internships and freelance work.', { size: 21, w: 700, anchor: 'middle' })}`, { label: 'Next station: your team. Open to data analyst roles, internships and freelance work.' }));
for (const [name, label, color] of [['btn-email', 'Email me', C.green], ['btn-portfolio', 'Portfolio', C.blue], ['btn-leetcode', 'LeetCode', C.yellow]]) {
  out(name, svg(48, `<rect width="200" height="48" rx="24" fill="${C.bg}"/><rect x="1" y="1" width="198" height="46" rx="23" fill="none" stroke="${color}" stroke-width="2"/><circle cx="30" cy="24" r="6" fill="${color}"/>${t(106, 30, label, { size: 16, w: 700, anchor: 'middle' })}`, { w: 200, label }));
}
console.log(`built: ${total} contributions, ${weeks.length} weeks`);
