// Dessine la carte d'activite et le serpent a partir des chiffres affiches sur le profil GitHub (prives compris, en nombre).
// En ligne : GITHUB_TOKEN=... node scripts/activite.mjs dist
// Hors ligne : node scripts/activite.mjs dist donnees.json
import fs from 'node:fs';
const LOGIN = 'Stayx3811', EQUIPE = { owner: 'aura-projet', name: 'aura-projet.github.io' }; // depot d'equipe compte dans les langages
const [out = 'dist', local] = process.argv.slice(2);
const LANGS = 'languages(first:12){edges{size node{name color}}}';
const query = `{user(login:"${LOGIN}"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}} repositories(first:50,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){nodes{nameWithOwner ${LANGS}}}} aura:repository(owner:"${EQUIPE.owner}",name:"${EQUIPE.name}"){nameWithOwner ${LANGS}}}`;
let data;
if (local) data = JSON.parse(fs.readFileSync(local)).data;
else {
  const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { Authorization: 'bearer ' + process.env.GITHUB_TOKEN, 'User-Agent': LOGIN }, body: JSON.stringify({ query }) });
  const j = await r.json(); if (!r.ok || !j.data?.user) throw new Error('GitHub ' + r.status + ' ' + JSON.stringify(j.errors || j.message)); data = j.data;
}
const cal = data.user.contributionsCollection.contributionCalendar, weeks = cal.weeks.map(w => w.contributionDays), days = weeks.flat();
let run = 0, best = 0; for (const d of days) best = Math.max(best, run = d.contributionCount ? run + 1 : 0);
const actifs = days.filter(d => d.contributionCount).length;
const sum = new Map(); for (const r of [...data.user.repositories.nodes, data.aura].filter(Boolean)) for (const e of r.languages.edges) { const v = sum.get(e.node.name) || [0, e.node.color || '#888']; v[0] += e.size; sum.set(e.node.name, v); }
const total = [...sum.values()].reduce((a, v) => a + v[0], 0) || 1, langs = [...sum].map(([n, [s, c]]) => [n, s / total, c]).sort((a, b) => b[1] - a[1]).slice(0, 6);

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const THEMES = {
  dark: { bg: '#16181c', bd: '#30343d', tx: '#e8eaed', t2: '#a2a9b4', ac: '#e0a273', cells: ['#21262d', '#5a3a26', '#8d5632', '#c9783f', '#f0b080'], snake: '#4fb3bf' },
  light: { bg: '#ffffff', bd: '#d8dbe0', tx: '#16161a', t2: '#54545c', ac: '#9a5426', cells: ['#ebedf0', '#f1d3bb', '#e0a273', '#c06f38', '#7c3f1a'], snake: '#0f6b7a' },
};
const LV = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

function carte(t) {
  const st = [[cal.totalContributions, 'contributions', 'sur 12 mois'], [actifs, 'jours actifs', 'sur 12 mois'], [best, 'jours de suite', 'plus longue série']];
  const s = st.map(([n, a, b], i) => `<g transform="translate(${28 + i * 128} 0)"><text y="88" fill="${t.ac}" font-size="40" font-weight="700">${n}</text><text y="114" fill="${t.tx}" font-size="14" font-weight="600">${a}</text><text y="134" fill="${t.t2}" font-size="12.5">${b}</text></g>`).join('');
  let x = 0; const W = 388, X = 432;
  const bar = langs.map(([, p, c]) => { const w = p / langs.reduce((a, l) => a + l[1], 0) * W, r = `<rect x="${(X + x).toFixed(1)}" y="58" width="${w.toFixed(1)}" height="12" fill="${c}"/>`; x += w; return r; }).join('');
  const leg = langs.map(([n, p, c], i) => `<g transform="translate(${X + (i % 3) * 132} ${98 + Math.floor(i / 3) * 28})"><circle cx="5" cy="-4" r="5" fill="${c}"/><text x="16" fill="${t.tx}" font-size="13">${n} <tspan fill="${t.t2}">${(p * 100).toFixed(p < 0.01 ? 1 : 0)} %</tspan></text></g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 846 156" font-family="${FONT}" role="img" aria-label="${cal.totalContributions} contributions publiques sur 12 mois, ${actifs} jours actifs, ${best} jours de suite. Langages : ${langs.map(l => l[0]).join(', ')}."><rect x=".5" y=".5" width="845" height="155" rx="14" fill="${t.bg}" stroke="${t.bd}"/><text x="28" y="36" fill="${t.t2}" font-size="13" font-weight="600">Mon activité</text><text x="${X}" y="36" fill="${t.t2}" font-size="13" font-weight="600">Langages de mes dépôts</text>${s}<clipPath id="b"><rect x="${X}" y="58" width="${W}" height="12" rx="6"/></clipPath><g clip-path="url(#b)">${bar}</g>${leg}</svg>\n`;
}

function serpent(t) {
  const C = 14, S = 11, N = 5, STEP = 0.11, W = weeks.length;
  const cells = weeks.flatMap((w, x) => w.map(d => ({ x, y: new Date(d.date + 'T00:00:00Z').getUTCDay(), n: d.contributionCount, l: LV[d.contributionLevel] || 0 })));
  const path = [[-1, 3]], left = new Set(cells.filter(c => c.n)), eaten = new Map();
  const go = (tx, ty) => { let [x, y] = path.at(-1); while (x !== tx) path.push([x += Math.sign(tx - x), y]); while (y !== ty) path.push([x, y += Math.sign(ty - y)]); };
  while (left.size) { // va toujours vers la case pleine la plus proche
    const [x, y] = path.at(-1); let b, bd = 1e9; for (const c of left) { const d = Math.abs(c.x - x) + Math.abs(c.y - y); if (d < bd) { bd = d; b = c; } }
    const from = path.length; go(b.x, b.y);
    for (let i = from; i < path.length; i++) for (const c of left) if (c.x === path[i][0] && c.y === path[i][1]) { eaten.set(c, i); left.delete(c); }
    if (left.has(b)) { eaten.set(b, path.length - 1); left.delete(b); }
  }
  go(W + N, path.at(-1)[1]); const L = path.length + 8, D = (L * STEP).toFixed(1); while (path.length < L) path.push(path.at(-1));
  const px = v => v * C + 4, anim = (a, vals) => `<animate attributeName="${a}" dur="${D}s" repeatCount="indefinite" values="${vals.join(';')}"/>`;
  const grid = cells.map(c => `<rect x="${px(c.x)}" y="${px(c.y)}" width="${S}" height="${S}" rx="2.5" fill="${t.cells[c.l]}">${eaten.has(c) ? `<animate attributeName="fill" calcMode="discrete" dur="${D}s" repeatCount="indefinite" keyTimes="0;${(eaten.get(c) / (L - 1)).toFixed(4)}" values="${t.cells[c.l]};${t.cells[0]}"/>` : ''}</rect>`).join('');
  const body = Array.from({ length: N }, (_, i) => { const at = k => path[Math.max(0, k - i)], s = S - i * 1.1, o = (S - s) / 2;
    return `<rect width="${s.toFixed(1)}" height="${s.toFixed(1)}" rx="${(3.5 - i * 0.3).toFixed(1)}" fill="${t.snake}" x="${-C}" y="${px(3)}">${anim('x', path.map((_, k) => +(px(at(k)[0]) + o).toFixed(1)))}${anim('y', path.map((_, k) => +(px(at(k)[1]) + o).toFixed(1)))}</rect>`; }).reverse().join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W * C + 5} ${7 * C + 5}" role="img" aria-label="Un serpent mange les cases de mes contributions GitHub">${grid}${body}</svg>\n`;
}
fs.mkdirSync(out, { recursive: true });
for (const [n, t] of Object.entries(THEMES)) { fs.writeFileSync(`${out}/activite-${n}.svg`, carte(t)); fs.writeFileSync(`${out}/serpent-${n}.svg`, serpent(t)); }
console.log(`${cal.totalContributions} contributions, ${actifs} jours actifs, serie ${best}, langages ${langs.map(l => l[0]).join(' ')}`);
