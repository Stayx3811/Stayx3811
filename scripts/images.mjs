// Fabrique les images fixes du profil : node scripts/images.mjs
// Aucune dependance. Modifier les listes ci-dessous puis relancer.
import fs from 'node:fs';
const here = new URL('.', import.meta.url).pathname, out = here + '../assets/';
const read = f => fs.readFileSync(here + f);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const save = (f, s) => fs.writeFileSync(out + f, s.replace(/\n\s*/g, '\n').trim() + '\n');
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";

/* ---------- bandeau : le ciel et les dunes du fond d'ecran de yanislameche.fr ---------- */
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const dune = (W, H, base, amp, k, ph) => { // periodique sur W : le defilement boucle sans saut
  let d = `M0 ${H}`;
  for (let x = 0; x <= 2 * W; x += 10) { const t = 2 * Math.PI * x / W; d += `L${x} ${(base - amp * (0.62 * Math.sin(k * t + ph) + 0.38 * Math.sin((k + 1) * t + 2 * ph))).toFixed(1)}`; }
  return d + `L${2 * W} ${H}Z`;
};
const dunes = (W, H, y) => [[y, 26, 1, 0.4, '#7a4a2f', 90], [y + 26, 22, 2, 2.1, '#4c2d1e', 60], [y + 52, 16, 2, 4.0, '#241610', 38]]
  .map(([b, a, k, p, c, s], i) => `<path class="d" style="animation-duration:${s}s" fill="${c}" d="${dune(W, H, b, a, k, p)}"/>`).join('');
const DUNE_CSS = W => `.d{animation:d linear infinite}@keyframes d{to{transform:translateX(-${W}px)}}@media(prefers-reduced-motion:reduce){.d,.s{animation:none}}`;
const stars = Array.from({ length: 70 }, () => `<circle class="s" cx="${(rnd() * 1000).toFixed(0)}" cy="${(rnd() * 150).toFixed(0)}" r="${(0.5 + rnd() * 1.1).toFixed(1)}" style="animation-delay:-${(rnd() * 6).toFixed(1)}s"/>`).join('');
save('bandeau.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300" role="img" aria-label="Yanis Lameche, alias stayxx">
<style>@font-face{font-family:B;font-weight:200 800;src:url(data:font/woff2;base64,${read('polices/BricolageGrotesque-Variable.woff2').toString('base64')})}
.s{fill:#fff;animation:s 6s ease-in-out infinite}@keyframes s{50%{opacity:.25}}${DUNE_CSS(1000)}
.n{font:700 92px B,${SANS};fill:#fbf6ee;letter-spacing:-2px}.a{font:500 27px B,${SANS};fill:#d7e4e4}</style>
<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05202a"/><stop offset=".45" stop-color="#0f4a57"/><stop offset=".68" stop-color="#5b7f78"/><stop offset=".8" stop-color="#d59a6a"/></linearGradient><clipPath id="r"><rect width="1000" height="300" rx="18"/></clipPath></defs>
<g clip-path="url(#r)"><rect width="1000" height="300" fill="url(#c)"/>${stars}${dunes(1000, 300, 228)}</g>
<text class="n" x="500" y="128" text-anchor="middle">Yanis Lameche</text><text class="a" x="500" y="172" text-anchor="middle">alias stayxx</text></svg>`);
save('pied.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 110" aria-hidden="true"><style>${DUNE_CSS(1000)}</style><clipPath id="r"><path d="M0 0H1000V92a18 18 0 0 1-18 18H18a18 18 0 0 1-18-18Z"/></clipPath><g clip-path="url(#r)">${dunes(1000, 110, 36)}</g></svg>`);

/* ---------- texte qui se tape ---------- */
const LINES = ['BUT Réseaux et Télécommunications, 3e année', 'Alternant chez AMGCOM, réseaux et télécoms', "Chef de projet d'AURA, une sonde réseau et Wi-Fi", 'Homelab, micro-soudure et modding de consoles'];
const CW = 11.4, LW = 640, T = 4.6, TOT = T * LINES.length;
for (const [mode, col] of [['dark', '#e0a273'], ['light', '#9a5426']]) {
  const parts = LINES.map((l, i) => {
    const n = [...l].length, w = n * CW, x0 = (LW - w) / 2, t0 = i * T, ty = 1.7, ef = 0.6;
    const ks = [[0, 0]]; for (let k = 1; k <= n; k++) ks.push([t0 + ty * k / n, k]); for (let k = n - 1; k >= 0; k--) ks.push([t0 + T - ef + ef * (n - k) / n - 0.02, k]);
    const kt = ks.map(k => (k[0] / TOT).toFixed(5)).join(';'), an = (a, f) => `<animate attributeName="${a}" calcMode="discrete" dur="${TOT}s" repeatCount="indefinite" keyTimes="${kt}" values="${ks.map(k => f(k[1]).toFixed(1)).join(';')}"/>`;
    const on = `<animate attributeName="opacity" calcMode="discrete" dur="${TOT}s" repeatCount="indefinite" keyTimes="0;${(t0 / TOT || 0.00001).toFixed(5)};${Math.min((t0 + T) / TOT, 0.99999).toFixed(5)}" values="${i ? 0 : 1};1;0"/>`;
    return `<clipPath id="c${i}"><rect x="${x0.toFixed(1)}" y="0" height="40" width="0">${an('width', k => k * CW)}</rect></clipPath><g opacity="0">${on}<text clip-path="url(#c${i})" x="${x0.toFixed(1)}" y="27" textLength="${w.toFixed(1)}">${esc(l)}</text><rect y="9" width="2" height="23" x="${x0.toFixed(1)}">${an('x', k => x0 + k * CW + 2)}</rect></g>`;
  }).join('');
  save(`texte-${mode}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LW} 40" role="img" aria-label="${esc(LINES.join('. '))}"><style>text,rect{fill:${col}}text{font:600 19px ${MONO};white-space:pre}.f{display:none}@media(prefers-reduced-motion:reduce){.m{display:none}.f{display:inline}}</style><g class="m">${parts}</g><text class="f" x="320" y="27" text-anchor="middle">${esc(LINES[0])}</text></svg>`);
}

/* ---------- icones de titres (Lucide, licence ISC) et boutons ---------- */
const I = {
  profil: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  projets: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  reseau: '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
  certifs: '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>',
  activite: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
  etudes: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  alternance: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  aura: '<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/>',
  maison: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  suite: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
};
const lucide = (p, c, a = '') => `<svg xmlns="http://www.w3.org/2000/svg" ${a} viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
for (const [k, p] of Object.entries(I)) save(`icones/${k}.svg`, lucide(p, '#c9783f', 'width="24" height="24"'));
const BTN = [
  ['portfolio', 'yanislameche.fr', '#0f4a57', '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>'],
  ['linkedin', 'LinkedIn', '#0a66c2', '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>'],
  ['contact', 'M’écrire', '#9a5426', '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>'],
];
for (const [k, l, c, p] of BTN) { const w = Math.round(52 + l.length * 8.3); save(`icones/bouton-${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="36" viewBox="0 0 ${w} 36" role="img" aria-label="${l}"><rect width="${w}" height="36" rx="9" fill="${c}"/>${lucide(p, '#fff', 'x="13" y="10" width="16" height="16"')}<text x="37" y="23" fill="#fff" font-family="${SANS}" font-size="14" font-weight="600" textLength="${w - 52}" lengthAdjust="spacingAndGlyphs">${l}</text></svg>`); }

/* ---------- tuiles des technologies ---------- */
const STACK = { cisco: 'Cisco', fortinet: 'Fortinet', pfsense: 'pfSense', opnsense: 'OPNsense', ubiquiti: 'UniFi', wireshark: 'Wireshark', kalilinux: 'Kali Linux', debian: 'Debian', windows: 'Windows Server', proxmox: 'Proxmox', xcpng: 'XCP-ng', openstack: 'OpenStack', raspberrypi: 'Raspberry Pi', php: 'PHP', javascript: 'JavaScript', python: 'Python', bash: 'Bash', powershell: 'PowerShell', mysql: 'MySQL', git: 'Git', arduino: 'Arduino' };
// logos trop sombres sur la tuile : [couleur d'origine, couleur eclaircie]
const CLAIR = { debian: ['#A80030', '#E5486D'], bash: ['#293138', '#5C6875'], mysql: ['#00618A', '#4FA3C7'], wireshark: ['#1679A7', '#3FA7D6'], kalilinux: ['#557C94', '#8DB4CC'] };
for (const [k, l] of Object.entries(STACK)) {
  let g; if (fs.existsSync(here + `logos/${k}.png`)) g = `<image x="26" y="13" width="36" height="36" href="data:image/png;base64,${read(`logos/${k}.png`).toString('base64')}"/>`;
  else g = read(`logos/${k}.svg`).toString().replace(/<\?xml.*?\?>/, '').replace(/<title>.*?<\/title>/, '').replace('<svg', '<svg x="26" y="13" width="36" height="36"').replace(CLAIR[k]?.[0], CLAIR[k]?.[1]);
  save(`stack/${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="88" height="80" viewBox="0 0 88 80" role="img" aria-label="${l}"><rect x=".5" y=".5" width="87" height="79" rx="13" fill="#21242b" stroke="#3a3f49"/>${g}<text x="44" y="67" text-anchor="middle" fill="#e8eaed" font-family="${SANS}" font-size="${l.length > 12 ? 10.5 : 11.5}" font-weight="500">${l}</text></svg>`);
}
/* ---------- logos des diplomes et certifications : [fichier, fond, marge] ---------- */
const LOGOS = { fortinet: ['fortinet.svg', '#21242b', 9], cisco: ['cisco.svg', '#21242b', 7], google: ['google.svg', '#ffffff', 9], anssi: ['anssi.svg', '#ffffff', 0], uga: ['uga.png', '#ffffff', 5], iut: ['iut-valence.png', '#51468b', 5], pix: ['pix.svg', '#3D68FF', 0] };
const tuile = (bg, g) => `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><clipPath id="t"><rect width="40" height="40" rx="9"/></clipPath><g clip-path="url(#t)"><rect width="40" height="40" fill="${bg}"/>${g}</g><rect x=".5" y=".5" width="39" height="39" rx="8.5" fill="none" stroke="#808893" stroke-opacity=".35"/></svg>`;
for (const [k, [f, bg, m]] of Object.entries(LOGOS)) {
  const box = `x="${m}" y="${m}" width="${40 - 2 * m}" height="${40 - 2 * m}"`;
  save(`logos/${k}.svg`, tuile(bg, f.endsWith('.png') ? `<image ${box} href="data:image/png;base64,${read('logos/' + f).toString('base64')}"/>` : read('logos/' + f).toString().replace(/<title>.*?<\/title>/, '').replace('<svg', `<svg ${box}`)));
}
save('logos/bac.svg', tuile('#0f4a57', lucide('<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>', '#fff', 'x="9" y="9" width="22" height="22"')));
console.log('images fixes : ok');
