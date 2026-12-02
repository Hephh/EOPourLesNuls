/* Hématologie : schémas originaux (SVG) dessinés pour ce site. Couleurs et traits : style.css de ce dossier.
   window.HEMATO.schemas[id] = { l: légende, svg } ou, pour un schéma en étapes, { l, svg, pas: [[titre, texte], …] }.
   Dans un schéma en étapes : data-on="1 2" = mis en valeur à ces étapes ; data-seul="3" = visible à cette étape seulement. */
(function () {
"use strict";
const H = window.HEMATO;
if (!H) return;

/* ---------- briques ---------- */
const svg = (w, h, corps, titre) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${titre}">${corps}</svg>`;
const T = (x, y, t, c, a) => `<text x="${x}" y="${y}" text-anchor="${a || "middle"}"${c ? ` class="${c}"` : ""}>${t}</text>`;
const GR = (x, y, r, plus) => { r = r || 11; return `<g class="s-gr" transform="translate(${x} ${y})"><ellipse rx="${r}" ry="${(r * .86).toFixed(1)}"/><ellipse class="s-gr-i" rx="${(r * .5).toFixed(1)}" ry="${(r * .36).toFixed(1)}"/>${plus || ""}</g>`; };
const AC = (x, y, rot, s, c) => `<path class="${c || "s-ac"}" transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s || 1})" d="M0,11 V0 L-7,-8 M0,0 L7,-8"/>`;
const PQ = (x, y, r) => { r = r || 7; return `<path class="s-pq" transform="translate(${x} ${y})" d="M${-r},0 C${-r},${-r * .7} ${-r * .3},${-r} 0,${-r * .8} C${r * .5},${-r} ${r},${-r * .5} ${r},0 C${r},${r * .6} ${r * .4},${r} 0,${r * .8} C${-r * .5},${r} ${-r},${r * .6} ${-r},0 Z"/>`; };
const FL = (d, c, m) => `<path class="fl ${c || ""}" d="${d}" marker-end="url(#${m || "fl"})"/>`;
const L = (x1, y1, x2, y2, c) => `<line class="${c || "lead"}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const C = (x, y, r, c) => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`;
const RC = (x, y, w, h, c, r) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r == null ? 8 : r}"/>`;
const BT = (cx, cy, w, lignes, c) => { const h = 16 * lignes.length + 14; return RC(cx - w / 2, cy - h / 2, w, h, "s-bt " + (c || ""), 10) + lignes.map((t, i) => T(cx, cy - h / 2 + 22 + i * 16 - 1, t, i ? "bt ts" : "bt tb ts2")).join(""); };

let nTube = 0;
const tube = (x, y, w, h, couches, bouchon) => {
  const id = "ht" + (++nTube), r = w / 2, d = `M${x},${y} V${y + h - r} a${r},${r} 0 0 0 ${w},0 V${y} Z`, m = Math.min(10, h * .06);
  const verre = `<linearGradient id="${id}v"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".16" stop-color="#fff" stop-opacity="0"/><stop offset=".27" stop-color="#fff" stop-opacity=".42"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>`;
  const cap = `<linearGradient id="${id}b" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>`;
  const bornes = couches.slice(1).map(([a]) => `<rect class="s-interf" x="${x}" y="${(y + h * a - .6).toFixed(1)}" width="${w}" height="1.2"/>`).join("");
  return `<defs>${verre}${bouchon ? cap : ""}<clipPath id="${id}"><path d="${d}"/></clipPath></defs><ellipse class="s-ombre" cx="${x + r}" cy="${y + h + 4}" rx="${(w * .55).toFixed(1)}" ry="3.5"/>
  <g clip-path="url(#${id})">${couches.map(([a, b, c]) => `<rect class="${c}" x="${x}" y="${(y + h * a).toFixed(1)}" width="${w}" height="${(h * (b - a)).toFixed(1)}"/>`).join("")}${bornes}<path class="s-air" d="M${x},${y} H${x + w} V${(y + m).toFixed(1)} Q${x + r},${(y + m * 1.8).toFixed(1)} ${x},${(y + m).toFixed(1)} Z"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}v)"/></g>
  <path class="s-verre" d="${d}"/><path class="s-reflet" d="M${(x + w * .2).toFixed(1)},${(y + m + 8).toFixed(1)} V${(y + h - r - 2).toFixed(1)}"/>${bouchon ? RC(x - 4, y - 16, w + 8, 20, bouchon, 5) + `<rect x="${x - 4}" y="${y - 16}" width="${w + 8}" height="20" rx="5" fill="url(#${id}b)"/>` + [1, 2, 3, 4, 5].map(k => `<path class="s-strie" d="M${(x - 4 + (w + 8) * k / 6).toFixed(1)},${y - 12} V${y}"/>`).join("") : ""}`;
};

/* Noyaux des globules blancs */
const PNN = (x, y, r) => { r = r || 18; return `<g transform="translate(${x} ${y}) scale(${r / 18})"><circle class="s-gb" r="18"/><g class="s-noy"><circle cx="-7" cy="-4" r="5.5"/><circle cx="0" cy="4" r="5.5"/><circle cx="7.5" cy="-3" r="5.5"/><path class="s-noyl" d="M-5,-1 L0,4 L6,-1"/></g></g>`; };
const PNE = (x, y, r) => { r = r || 18; return `<g transform="translate(${x} ${y}) scale(${r / 18})"><circle class="s-gb" r="18"/><g class="s-roses">${[[-10, -9], [-3, -13], [5, -13], [11, -8], [13, 1], [11, 9], [4, 13], [-4, 13], [-11, 9], [-13, 0], [0, -7], [0, 8]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.4"/>`).join("")}</g><g class="s-noy"><circle cx="-5.5" cy="0" r="5.6"/><circle cx="5.5" cy="0" r="5.6"/><path class="s-noyl" d="M-3,0 H3"/></g></g>`; };
const PNB = (x, y, r) => { r = r || 18; return `<g transform="translate(${x} ${y}) scale(${r / 18})"><circle class="s-gb" r="18"/><g class="s-noy"><ellipse rx="10" ry="8"/></g><g class="s-bleus">${[[-9, -8], [-2, -11], [6, -9], [11, -2], [9, 7], [2, 11], [-6, 10], [-11, 3], [-4, -2], [4, 2], [0, -5], [-2, 6], [7, -3]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3"/>`).join("")}</g></g>`; };
const MONO = (x, y, r) => { r = r || 20; return `<g transform="translate(${x} ${y}) scale(${r / 20})"><path class="s-gb" d="M-20,0 C-21,-12 -10,-21 2,-20 C14,-20 21,-9 20,2 C19,14 9,21 -3,20 C-14,19 -20,11 -20,0 Z"/><path class="s-noy" d="M-11,-6 C-10,-15 8,-16 11,-6 C13,2 10,11 4,10 C0,9 3,2 -2,0 C-7,-1 -12,0 -11,-6 Z"/></g>`; };
const LY = (x, y, r, t) => { r = r || 17; return `<g transform="translate(${x} ${y})"><circle class="s-gb" r="${r}"/><circle class="s-noy" r="${(r * .72).toFixed(1)}"/>${t ? `<text class="bt tb s-lyt" y="4.5" text-anchor="middle">${t}</text>` : ""}</g>`; };
const CSH = (x, y, r) => `<g transform="translate(${x} ${y})"><circle class="s-csh" r="${r || 22}"/><circle class="s-csh-n" r="${(r || 22) * .62}"/></g>`;

/* Hémoglobine : quatre chaînes */
const HB = (x, y, r, b, nom, sous) => { const d = r * .86, p = [[-d, -d, "s-a", "α"], [d, -d, b[0], b[1]], [-d, d, b[0], b[1]], [d, d, "s-a", "α"]];
  return `<g transform="translate(${x} ${y})">${p.map(([a, c, k, l]) => `<circle class="${k}" cx="${a}" cy="${c}" r="${r}"/><rect class="s-heme" x="${a - 4}" y="${c + r * .2}" width="8" height="8" rx="1.5" transform="rotate(45 ${a} ${c + r * .2 + 4})"/><text class="bt tb ts" x="${a}" y="${c - r * .1}" text-anchor="middle">${l}</text>`).join("")}</g>` + T(x, y + r * 2 + 18, nom, "tb") + (sous ? sous.map((t, i) => T(x, y + r * 2 + 34 + i * 15, t, "ts tm")).join("") : ""); };

/* Courbe d'électrophorèse */
const courbe = (ox, pics, gamma) => {
  const base = 150, val = (x, l) => l.reduce((s, [c, w, a]) => s + a * Math.exp(-(((x - c) / w) ** 2)), 0);
  const ligne = (l) => { let d = ""; for (let x = 0; x <= 108; x += 1.5) d += `${d ? "L" : "M"}${(ox + x).toFixed(1)},${(base - val(x, l)).toFixed(1)} `; return d; };
  const tout = [...pics, ...gamma];
  return `<path class="s-elf" d="${ligne(tout)}L${ox + 108},${base} L${ox},${base} Z"/><path class="s-elg" d="${ligne(gamma)}L${ox + 108},${base} L${ox},${base} Z"/><path class="s-ell" d="${ligne(tout)}"/>${L(ox, base, ox + 108, base, "s-axe")}`
    + T(ox + 16, 165, "alb", "ts tm") + T(ox + 43, 165, "α", "ts tm") + T(ox + 68, 165, "β", "ts tm") + T(ox + 92, 165, "γ", "ts tc");
};
const PICS = [[16, 7, 98], [35, 4.5, 15], [50, 6, 30], [68, 6.5, 27]];

const S = (H.schemas = {});

/* ------------------------------------------------------------------ plasma */
S.tubes = { l: "Même sang, deux tubes : avec anticoagulant on recueille du plasma, sans anticoagulant du sérum.",
svg: svg(360, 292, T(137, 22, "Tube citraté", "tb") + T(223, 22, "Tube sec", "tb")
  + tube(112, 48, 50, 190, [[0, .55, "s-pl"], [.55, .585, "s-buffy"], [.585, 1, "s-sang"]], "s-bch-c")
  + tube(198, 48, 50, 190, [[0, .5, "s-ser"], [.5, 1, "s-caillot"]], "s-bch-s")
  + `<path class="s-caillot-h" d="M198,146 q8,-9 16,-2 t16,-1 t18,0"/>`
  + `<g class="s-fibres"><path d="M203,166 q20,-10 40,6 M203,190 q22,10 40,-8 M208,214 q14,-12 32,2 M206,178 q18,16 36,30"/></g>`
  + L(104, 92, 113, 92) + C(113, 92, 2.4, "lead-pt") + T(102, 78, "Plasma", "tb", "end") + T(102, 95, "55 %", "", "end") + T(102, 113, "fibrinogène", "tm ts2", "end") + T(102, 128, "présent", "tm ts2", "end")
  + L(104, 156, 113, 156) + C(113, 156, 2.4, "lead-pt") + T(102, 153, "globules blancs,", "ts tm", "end") + T(102, 167, "plaquettes", "ts tm", "end")
  + L(104, 204, 113, 204) + C(113, 204, 2.4, "lead-pt") + T(102, 201, "Globules", "", "end") + T(102, 218, "rouges", "", "end")
  + L(247, 92, 256, 92) + C(247, 92, 2.4, "lead-pt") + T(258, 84, "Sérum", "tb", "start") + T(258, 102, "fibrinogène", "tm ts2", "start") + T(258, 117, "absent", "tm ts2", "start")
  + L(247, 192, 256, 192) + C(247, 192, 2.4, "lead-pt") + T(258, 185, "Caillot", "tb", "start") + T(258, 203, "fibrine", "tm ts2", "start") + T(258, 218, "+ cellules", "tm ts2", "start")
  + T(137, 264, "Hémostase", "tc") + T(137, 281, "TP, TCA", "tm ts2") + T(223, 264, "Biochimie", "tc") + T(223, 281, "ionogramme", "tm ts2"), "Comparaison d'un tube de plasma et d'un tube de sérum") };

S.composition = { l: "Du plasma aux protéines, puis aux globulines : chaque barre détaille une partie de la précédente.",
svg: svg(360, 274, T(10, 18, "Plasma", "tb", "start")
  + RC(10, 26, 308, 32, "s-eau", 6) + RC(320, 26, 20, 32, "s-prot", 3) + RC(342, 26, 8, 32, "s-aut", 3)
  + T(164, 47, "Eau : 90 à 92 %", "bt") + T(350, 18, "autres 1 à 2 %", "ts tm", "end")
  + `<path class="s-zoom" d="M320,58 H340 L350,108 H10 Z"/>` + T(180, 94, "Protéines : 6 à 8 %, soit 60 à 80 g/L", "tb ts2")
  + RC(10, 108, 200, 34, "s-alb-b", 6) + RC(212, 108, 118, 34, "s-glo", 6) + RC(332, 108, 18, 34, "s-fib-b", 4)
  + T(110, 130, "Albumine 35 à 50 g/L", "bt ts2") + T(271, 130, "Globulines 20–35", "bt ts")
  + L(341, 143, 341, 156) + T(350, 169, "Fibrinogène 2 à 4 g/L", "ts", "end")
  + `<path class="s-zoom" d="M212,142 H330 L350,200 H10 Z" opacity=".7"/>`
  + RC(10, 200, 110, 32, "s-g-a", 6) + RC(124, 200, 110, 32, "s-g-b", 6) + RC(238, 200, 112, 32, "s-g-g", 6)
  + T(65, 221, "alpha", "bt tb") + T(179, 221, "bêta", "bt tb") + T(294, 221, "gamma", "bt tb")
  + T(65, 249, "inflammation,", "ts tm") + T(65, 264, "transport de la B12", "ts tm") + T(179, 249, "fer, LDL,", "ts tm") + T(179, 264, "complément", "ts tm") + T(294, 249, "anticorps", "ts tm") + T(294, 264, "(plasmocytes)", "ts tm"), "Composition du plasma en barres") };

S.oncotique = { l: "L'albumine retient l'eau dans le capillaire. Quand elle manque, l'eau passe dans les tissus.",
svg: svg(360, 282, T(180, 18, "Albumine normale", "tb") + RC(20, 32, 320, 46, "s-cap", 23)
  + [48, 92, 136, 180, 224, 268, 312].map((x, i) => `<ellipse class="s-alb" cx="${x}" cy="${i % 2 ? 48 : 62}" rx="10" ry="7"/>`).join("")
  + [80, 180, 280].map((x) => FL(`M${x},110 V86`, "fl-e", "fl-e")).join("") + T(180, 126, "pression oncotique ≈ 25 mmHg : l'eau reste", "tm ts2")
  + T(180, 160, "Albumine &lt; 35 g/L", "tb") + RC(20, 172, 320, 40, "s-cap", 20)
  + [110, 250].map((x) => `<ellipse class="s-alb" cx="${x}" cy="192" rx="10" ry="7"/>`).join("")
  + [70, 140, 220, 290].map((x) => FL(`M${x},208 V238`, "fl-e", "fl-e")).join("")
  + [52, 88, 122, 160, 202, 240, 270, 310].map((x, i) => `<path class="s-goutte" transform="translate(${x} ${246 + (i % 2) * 3})" d="M0,-7 C4,-2 5,1 5,3 A5,5 0 0 1 -5,3 C-5,1 -4,-2 0,-7 Z"/>`).join("")
  + T(180, 276, "l'eau fuit vers le secteur interstitiel : œdème", "tm ts2"), "Rôle de l'albumine dans la pression oncotique") };

S.electrophorese = { l: "Trois profils à reconnaître. Seule la zone gamma change : en nappe (plusieurs clones) ou en pic étroit (un seul clone).",
svg: svg(360, 214, [[4, "Normal", [[92, 11, 22]], ["albumine :", "pic le plus haut"]], [126, "Polyclonal", [[92, 12, 64]], ["infection,", "auto-immunité"]], [248, "Monoclonal", [[92, 3.2, 104], [92, 11, 8]], ["tumeur :", "myélome multiple"]]]
  .map(([x, t, g, l]) => T(x + 54, 24, t, "tb") + courbe(x, PICS, g) + T(x + 54, 188, l[0], "ts tm") + T(x + 54, 203, l[1], "ts tm")).join(""), "Électrophorèse normale, polyclonale et monoclonale") };

/* ------------------------------------------------------------------ propriétés */
S.aspects = { l: "La couleur du plasma oriente avant même le dosage.",
svg: svg(360, 186, [[45, "s-as-n", "Jaune paille", ["normal", "(bilirubine)"]], [135, "s-as-i", "Ictérique", ["excès de", "bilirubine"]], [225, "s-as-l", "Lactescent", ["triglycérides", "très élevés"]], [315, "s-as-h", "Rosé", ["hémolyse :", "GR détruits"]]]
  .map(([x, c, t, l]) => tube(x - 18, 22, 36, 96, [[0, .62, c], [.62, .66, "s-buffy"], [.66, 1, "s-sang"]], "s-bch-n") + T(x, 142, t, "tb ts2") + T(x, 160, l[0], "ts tm") + T(x, 175, l[1], "ts tm")).join(""), "Aspects du plasma") };

/* ------------------------------------------------------------------ plasmaphérèse */
S.plasmapherese = { l: "Le circuit de la plasmaphérèse.",
pas: [
  ["Le sang sort du patient", "Le sang quitte le patient et circule dans un appareil extérieur : c'est une <b>épuration extracorporelle</b>. Il contient les cellules et le plasma, avec les anticorps nocifs (en bleu)."],
  ["L'appareil sépare", "Le plasma (jaune) est séparé des cellules : <b>globules rouges, globules blancs et plaquettes</b>. Les anticorps et les protéines anormales sont dissous dans le plasma, donc du côté jaune."],
  ["Le plasma est retiré", "Le plasma part avec ce qu'il contient : <b>anticorps nocifs ou protéines anormales</b>. C'est le seul élément éliminé."],
  ["Le volume est compensé", "Un <b>liquide de substitution</b> remplace le plasma retiré : plasma de donneurs humains ou substitut artificiel."],
  ["Les cellules reviennent", "Les cellules, <b>conservées</b> depuis le début, sont réinjectées avec le liquide de substitution."],
  ["Le résultat", "La quantité d'anticorps circulants chute en peu de temps : la cible (myéline, récepteurs…) n'est plus attaquée. D'où son usage dans les <b>situations aiguës</b>."]
],
svg: svg(360, 356,
  `<g data-on="1 5 6"><circle class="s-corps" cx="48" cy="222" r="19"/><path class="s-corps" d="M16,340 V284 Q16,248 48,248 Q80,248 80,284 V340 Z"/></g>` + T(48, 353, "Patient", "tb ts2")
  + `<g data-seul="1 2 3 4">${AC(38, 285, 20, .9)}${AC(60, 300, -25, .9)}${AC(40, 318, 160, .9)}</g><g data-seul="5">${AC(50, 300, 10, .8)}</g>`
  + `<g data-on="1"><path class="tuy tuy-s" d="M74,262 C104,262 104,250 104,222 V112 H130"/><path class="chev-s" d="M126,104 L140,112 L126,120 Z"/>${T(96, 100, "sang", "ts tm", "end")}</g>`
  + T(176, 28, "Séparateur", "tb") + `<g data-on="1 2 3">${RC(136, 40, 80, 152, "s-mach", 16)}</g>`
  + `<g data-seul="1">${RC(148, 54, 56, 124, "s-melange", 12)}${GR(164, 80, 8)}${GR(188, 104, 8)}${GR(164, 130, 8)}${GR(190, 152, 8)}${AC(188, 76, 15, .75)}${AC(166, 106, -20, .75)}${AC(170, 160, 30, .75)}</g>`
  + `<g data-seul="2 3 4 5 6">${RC(148, 54, 56, 58, "s-pl", 10)}${RC(148, 114, 56, 64, "s-sang", 10)}${GR(163, 130, 8)}${GR(187, 134, 8)}${GR(174, 156, 8)}<circle class="s-gb" cx="192" cy="158" r="6"/><circle class="s-noy" cx="192" cy="158" r="3.6"/>${PQ(160, 164, 4)}</g>`
  + `<g data-seul="2">${AC(162, 76, 15, .75)}${AC(186, 84, -20, .75)}${AC(174, 96, 160, .75)}</g>`
  + `<g data-on="3"><path class="tuy tuy-p" d="M206,78 H252"/><path class="chev-p" d="M249,70 L263,78 L249,86 Z"/>${RC(262, 40, 80, 84, "s-poche-p", 12)}${AC(282, 66, 15, .9)}${AC(312, 72, -25, .9)}${AC(296, 98, 170, .9)}${AC(324, 102, 30, .9)}${T(302, 142, "plasma retiré", "tb ts2")}${T(302, 158, "avec les anticorps", "ts tm")}</g>`
  + `<g data-on="4 5"><path class="tuy tuy-u" d="M262,236 H190"/><path class="chev-u" d="M194,228 L180,236 L194,244 Z"/>${RC(262, 196, 80, 78, "s-poche-s", 12)}${T(302, 232, "liquide de", "bt ts2")}${T(302, 249, "substitution", "bt ts2")}${T(302, 294, "plasma de donneurs", "ts tm")}${T(302, 309, "ou artificiel", "ts tm")}</g>`
  + `<g data-on="5"><path class="tuy tuy-c" d="M176,194 V300 H96"/><path class="chev-c" d="M98,292 L84,300 L98,308 Z"/>${T(94, 326, "cellules conservées", "tb ts2", "start")}${T(94, 342, "+ liquide de substitution", "ts tm", "start")}</g>`
  + `<g data-seul="6">${T(48, 180, "anticorps", "tc ts2")}${T(48, 195, "effondrés", "tc ts2")}</g>`, "Circuit de la plasmaphérèse en six étapes") };

const myel = (y, abime) => `<path class="s-axone" d="M34,${y} H350"/><circle class="s-nerf" cx="24" cy="${y}" r="15"/><circle class="s-noy" cx="24" cy="${y}" r="6"/>` + [52, 126, 200, 274].map((x, i) => abime && abime.includes(i) ? `<path class="s-myel s-myel-x" d="M${x + 2},${y - 16} q8,-5 16,0 t16,-1 t14,2 q6,6 2,14 t-2,14 q-10,6 -16,2 t-14,1 t-16,-2 q-5,-7 -1,-14 t1,-15 Z"/>` : RC(x, y - 17, 64, 34, "s-myel", 16)).join("");
S.myeline = { l: "Syndrome de Guillain-Barré : les auto-anticorps attaquent la gaine de myéline des nerfs périphériques ; le message nerveux ralentit ou s'arrête.",
svg: svg(360, 252, T(180, 18, "Nerf sain : le message saute de gaine en gaine", "tb ts2")
  + myel(64) + [[40, 122], [122, 196], [196, 270], [270, 344]].map(([a, b]) => `<path class="s-saut" d="M${a},44 Q${(a + b) / 2},20 ${b},44" marker-end="url(#fl-ok)"/>`).join("")
  + L(84, 82, 92, 96) + T(96, 104, "gaine de myéline", "ts tm", "start") + L(30, 82, 20, 98) + T(4, 110, "neurone", "ts tm", "start") 
  + T(180, 146, "Guillain-Barré : la gaine est détruite", "tb ts2")
  + myel(196, [1, 2]) + AC(146, 164, 180, .95) + AC(174, 160, 180, .95) + AC(220, 160, 180, .95) + AC(248, 164, 180, .95)
  + `<path class="s-saut" d="M40,176 Q81,152 122,176" marker-end="url(#fl-ok)"/><path class="s-lent" d="M126,180 q12,-6 24,0 t24,0 t24,0 t24,0 t24,0" marker-end="url(#fl-ko)"/>`
  + T(202, 238, "auto-anticorps : message ralenti ou bloqué", "ts2 tk"), "Nerf sain et nerf démyélinisé") };

const jonction = (x, bloque) => `<g transform="translate(${x} 0)"><path class="s-nerf" d="M70,26 H98 V50 C132,50 146,66 146,82 C146,98 22,98 22,82 C22,66 36,50 70,50 Z"/>${[[50, 78], [66, 70], [84, 80], [102, 70], [118, 78]].map(([a, b]) => C(a, b, 6, "s-ves")).join("")}
  ${(bloque ? [[46, 112], [84, 108], [122, 113], [64, 120], [104, 119]] : [[84, 108], [58, 112], [112, 112]]).map(([a, b]) => C(a, b, 2.8, "s-ach")).join("")}
  <path class="s-muscle" d="M6,146 H162 V190 H6 Z"/>${[34, 68, 102, 136].map((a) => `<path class="s-recep" d="M${a - 8},136 V146 M${a + 8},136 V146 M${a - 8},146 H${a + 8}"/>${bloque ? AC(a, 130, 180, .8) : C(a, 141, 3.2, "s-ach")}`).join("")}
  ${[166, 178].map((b) => `<path class="s-strie" d="M14,${b} H154"/>`).join("")}</g>`;
S.jonction = { l: "Myasthénie grave : les anticorps occupent les récepteurs de l'acétylcholine. Une fois retirés, le message repasse.",
svg: svg(360, 240, T(84, 18, "Myasthénie", "tb") + jonction(0, true) + T(84, 212, "récepteurs bloqués", "ts2 tk") + T(84, 230, "muscle faible", "tm ts2")
  + FL("M170,110 H190", "fl-a", "fl-a")
  + T(276, 18, "Après plasmaphérèse", "tb") + jonction(192, false) + T(276, 212, "récepteurs libres", "ts2 to") + T(276, 230, "contraction", "tm ts2"), "Jonction neuromusculaire avant et après plasmaphérèse") };

/* ------------------------------------------------------------------ hématopoïèse */
/* silhouette de face (corps à l'échelle s, tête de rayon t) : repères internes en unités de la silhouette */
const SIL = "M-6,24 V28 C-24,30 -30,34 -32,46 L-36,92 C-37,98 -30,99 -29,93 L-25,54 L-22,54 L-22,100 L-20,160 C-20,165 -10,165 -10,160 L-3,108 H3 L10,160 C10,165 20,165 20,160 L22,100 L22,54 L25,54 L29,93 C30,99 37,98 36,92 L32,46 C30,34 24,30 6,28 V24 Z";
const silhouette = (x, y, s, t, dedans) => `<g transform="translate(${x} ${y}) scale(${s})"><circle class="s-sil" cx="0" cy="${25 - t}" r="${t}"/><path class="s-sil" d="${SIL}"/>${dedans || ""}</g>`;
const COTES = [40, 47, 54, 61].map((y) => `<path class="s-cote" d="M-3,${y} C-13,${y - 2} -19,${y + 2} -20,${y + 9} M3,${y} C13,${y - 2} 19,${y + 2} 20,${y + 9}"/>`).join("");
const STERNUM = '<rect class="s-mo" x="-3" y="33" width="6" height="30" rx="2"/>', VERT = [66, 73, 80, 87, 94].map((y) => `<rect class="s-mo" x="-4" y="${y}" width="8" height="5" rx="1.5"/>`).join("");
const BASSIN = '<path class="s-mo" d="M0,101 C-6,95 -18,93 -21,99 C-22,107 -12,113 -5,111 L0,107 L5,111 C12,113 22,107 21,99 C18,93 6,95 0,101 Z"/>';
S.sites = { l: "Le lieu de fabrication du sang change avec l'âge. En rouge : là où se fabrique le sang.",
svg: svg(360, 250, T(58, 20, "Fœtus", "tb") + T(180, 20, "Naissance", "tb") + T(302, 20, "Adulte", "tb")
  + silhouette(58, 40, .78, 17, '<path class="foie" d="M-19,66 C-17,57 6,55 15,62 C17,71 6,77 -5,81 C-13,83 -21,77 -19,66 Z"/><ellipse class="rate" cx="18" cy="74" rx="4.5" ry="7" transform="rotate(-15 18 74)"/>')
  + FL("M104,110 H124", "fl-a", "fl-a")
  + silhouette(180, 36, .86, 14, COTES.replace(/s-cote/g, "s-cote s-cote-f") + STERNUM + VERT + BASSIN + [[-1, 1], [1, 1]].map(([k]) => `<path class="s-mo-l" d="M${k * 28},50 L${k * 31},73 M${k * 31},76 L${k * 33},91 M${k * 13},112 L${k * 15},134 M${k * 15},138 L${k * 15},157"/>`).join(""))
  + FL("M232,110 H252", "fl-a", "fl-a")
  + silhouette(302, 36, .86, 12, COTES + STERNUM + VERT + BASSIN + [[-1], [1]].map(([k]) => `<circle class="s-mo2" cx="${k * 27}" cy="50" r="3.2"/><circle class="s-mo2" cx="${k * 13}" cy="113" r="3.6"/><circle class="s-mo2" cx="${k * 33}" cy="90" r="2.4"/><circle class="s-mo2" cx="${k * 15}" cy="157" r="2.6"/>`).join(""))
  + T(58, 200, "foie et rate", "ts2")
  + T(180, 200, "moelle osseuse,", "ts2") + T(180, 216, "seul site :", "ts tm") + T(180, 231, "tous les os", "ts tm")
  + T(302, 200, "bassin, sternum,", "ts2 tb") + T(302, 215, "vertèbres", "ts2 tb") + T(302, 232, "aussi : côtes,", "ts tm") + T(302, 246, "bouts des os longs", "ts tm"), "Sites de l'hématopoïèse selon l'âge, sur trois silhouettes") };

const ligne = (x, y, icone, t, s) => icone(x, y) + T(x + 24, y - 2, t, "ts2", "start") + T(x + 24, y + 14, s, "ts tm", "start");
S.lignees = { l: "Une cellule souche, deux lignées. Lymphoïde : uniquement des lymphocytes ; myéloïde : tout le reste.",
svg: svg(360, 352, CSH(180, 38, 22) + T(180, 43, "CSH", "bt tb ts2") + `<path class="fl" d="M202,30 C236,4 240,62 203,48" marker-end="url(#fl)"/>` + T(242, 34, "auto-", "ts tm", "start") + T(242, 49, "renouvellement", "ts tm", "start") + T(118, 34, "multipotence", "ts tm", "end")
  + FL("M164,56 L100,92") + FL("M196,56 L262,92")
  + RC(14, 96, 152, 30, "s-lg-m", 15) + T(90, 116, "Lignée myéloïde", "tb bt") + RC(194, 96, 152, 30, "s-lg-l", 15) + T(270, 116, "Lignée lymphoïde", "tb bt")
  + ligne(32, 158, (x, y) => GR(x, y, 13), "Globules rouges", "stimulés par l'EPO")
  + ligne(32, 208, (x, y) => PQ(x - 6, y - 4, 6) + PQ(x + 6, y + 3, 6) + PQ(x - 4, y + 9, 5), "Plaquettes", "stimulées par la TPO")
  + ligne(32, 258, (x, y) => PNN(x, y, 14), "Polynucléaires", "PNN, PNE, PNB")
  + ligne(32, 308, (x, y) => MONO(x, y, 15), "Monocytes", "puis macrophages")
  + ligne(212, 158, (x, y) => LY(x, y, 14, "B"), "Lymphocytes B", "puis plasmocytes")
  + ligne(212, 208, (x, y) => LY(x, y, 14, "T"), "Lymphocytes T", "CD4+ et CD8+")
  + ligne(212, 258, (x, y) => LY(x, y, 14, "NK"), "Lymphocytes NK", "immunité innée")
  + T(180, 346, "Les cellules souches logent dans les niches de la moelle.", "ts tm"), "Arbre de l'hématopoïèse") };

S.greffes = { l: "Autogreffe : les cellules du patient. Allogreffe : celles d'un donneur compatible, qui attaquent aussi la tumeur.",
svg: svg(360, 330, T(10, 18, "Autogreffe", "tb", "start")
  + BT(58, 62, 104, ["Patient", "prélèvement"], "b1") + FL("M112,62 H124") + BT(181, 62, 108, ["Chimiothérapie", "massive"], "b2") + FL("M237,62 H249") + BT(304, 62, 104, ["Réinjection", "ses cellules"], "b1")
  + T(180, 112, "But : reconstituer la moelle (« sauvetage »)", "ts2 tm") + L(10, 130, 350, 130, "s-sep")
  + T(10, 156, "Allogreffe", "tb", "start")
  + BT(58, 202, 104, ["Donneur sain", "HLA compatible"], "b3") + FL("M112,202 H124") + BT(181, 202, 108, ["Greffon", "CSH, lympho. T"], "b3") + FL("M237,202 H249") + BT(304, 202, 104, ["Patient", "moelle neuve"], "b1")
  + LY(120, 268, 14, "T") + FL("M140,268 H196", "fl-ok", "fl-ok") + `<circle class="s-tum" cx="224" cy="268" r="20"/><path class="s-tum-n" d="M214,262 q10,-8 18,2 q4,10 -6,14 q-12,2 -12,-16 Z"/>`
  + T(180, 306, "Effet GvL : les lymphocytes T du donneur attaquent", "ts2 tm") + T(180, 322, "les cellules tumorales restantes", "ts2 tm"), "Autogreffe et allogreffe") };

/* ------------------------------------------------------------------ globule rouge */
S.gr = { l: "Disque biconcave sans noyau ni mitochondries. À droite, l'hémoglobine : quatre chaînes, quatre hèmes, un atome de fer par hème.",
svg: svg(360, 232, GR(84, 64, 44) + T(84, 126, "vue de face", "tm ts2")
  + `<path class="s-gr-p" d="M36,166 C36,146 62,158 84,158 C106,158 132,146 132,166 C132,186 106,174 84,174 C62,174 36,186 36,166 Z"/>` + T(84, 204, "profil biconcave", "tm ts2") + T(84, 221, "≈ 120 jours", "tm ts2")
  + HB(266, 84, 30, ["s-b", "β"], "HbA : 2 α et 2 β") + T(266, 188, "dans chaque chaîne : un hème", "ts tm") + T(266, 204, "avec Fe²⁺, qui fixe l'oxygène", "ts tm"), "Globule rouge et hémoglobine") };

S.hb = { l: "La chaîne associée à alpha change : bêta chez l'adulte, gamma chez le fœtus. Dans la drépanocytose, la chaîne bêta est anormale (HbS).",
svg: svg(360, 170, HB(62, 54, 21, ["s-b", "β"], "HbA", ["adulte", "α2β2"]) + HB(180, 54, 21, ["s-g", "γ"], "HbF", ["fœtus : plus", "d'affinité pour l'O₂"]) + HB(298, 54, 21, ["s-s", "βˢ"], "HbS", ["drépanocytose", "(qualité)"]), "Hémoglobines A, F et S") };

const faux = (x, y, r) => `<path class="s-faux" transform="translate(${x} ${y}) rotate(${r})" d="M-17,6 C-12,-10 12,-10 17,6 C8,-2 -8,-2 -17,6 Z"/>`;
S.faucille = { l: "Drépanocytose : sans oxygène, l'HbS polymérise, le globule rouge prend la forme d'une faucille et bouche les petits vaisseaux.",
svg: svg(360, 178, T(180, 18, "Globules rouges normaux", "tb ts2") + RC(14, 28, 332, 44, "s-vais", 22) + [[48, 46], [92, 56], [138, 44], [186, 54], [232, 46], [282, 56]].map(([x, y]) => GR(x, y, 12)).join("") + FL("M300,50 H336", "fl-gr", "fl-gr")
  + T(180, 104, "HbS en hypoxie : faucilles", "tb ts2") + RC(14, 114, 332, 40, "s-vais", 20) + faux(60, 136, 10) + faux(108, 130, -20)
  + `<path class="s-retr" d="M176,114 C196,114 204,124 226,124 H346 V144 H226 C204,144 196,154 176,154 Z"/>` + faux(162, 124, 30) + faux(166, 144, -30) + faux(190, 134, 80) + faux(206, 132, 0)
  + T(290, 138, "bouché", "bt ts2 tk") + T(180, 172, "douleur, destruction des globules rouges", "ts tm"), "Faucilles dans un petit vaisseau") };

S.epo = { l: "Boucle de régulation : le rein mesure l'oxygène et commande la moelle par l'EPO.",
svg: svg(360, 286, BT(180, 34, 150, ["Oxygène en baisse", "(hypoxie)"], "b2")
  + `<path class="rein" d="M276,96 C298,84 324,98 324,130 C324,162 300,176 280,166 C268,158 280,146 280,132 C280,118 264,108 276,96 Z"/>` + T(302, 136, "Rein", "bt tb ts2")
  + FL("M250,52 C276,62 290,72 296,84")
  + `<g class="s-os-r"><path d="M96,214 q-12,-10 -20,2 q-10,0 -8,14 q-6,12 8,16 q8,10 18,0 h164 q10,10 18,0 q14,-4 8,-16 q2,-14 -8,-14 q-8,-12 -20,-2 Z"/></g>` + T(176, 240, "Moelle osseuse", "bt tb ts2")
  + FL("M292,178 C284,200 276,206 268,210", "fl-a", "fl-a") + T(312, 202, "EPO", "tc")
  + GR(46, 136, 13) + GR(66, 160, 13) + GR(38, 166, 13) + FL("M84,208 C70,202 62,192 60,184") + T(20, 112, "globules rouges", "ts2", "start")
  + FL("M60,100 C70,70 90,52 104,44") + T(180, 268, "Plus de globules rouges, plus d'oxygène :", "ts tm") + T(180, 283, "la sécrétion d'EPO diminue.", "ts tm"), "Boucle rein, EPO, moelle") };

/* ------------------------------------------------------------------ anémies, transfusion */
S.recyclage = { l: "Fin de vie du globule rouge : la globine et le fer sont recyclés, l'hème est éliminé.",
svg: svg(360, 452, GR(180, 26, 16) + T(204, 24, "globule rouge", "ts2", "start") + T(204, 40, "de 120 jours", "ts tm", "start") + FL("M180,44 V60")
  + `<path class="s-macro" d="M132,92 C130,68 158,60 180,64 C204,58 232,70 228,94 C232,112 204,120 180,116 C156,122 130,112 132,92 Z"/>` + T(180, 88, "macrophage", "bt tb ts2") + T(180, 104, "surtout la rate", "bt ts")
  + FL("M144,112 L74,140") + FL("M180,118 V140") + FL("M216,112 L292,140")
  + BT(62, 158, 104, ["Globine"], "b1") + BT(180, 158, 92, ["Fer"], "b4") + BT(298, 158, 108, ["Hème"], "b2")
  + FL("M62,174 V194") + BT(62, 217, 108, ["acides aminés", "réutilisés"], "b0")
  + FL("M180,174 V194") + BT(180, 217, 100, ["ferritine", "stock"], "b0") + FL("M180,240 V258") + BT(180, 281, 112, ["transferrine", "vers la moelle"], "b0")
  + FL("M298,174 V194") + BT(298, 225, 116, ["bilirubine", "non conjuguée", "(toxique)"], "b0")
  + FL("M298,254 V272") + T(290, 268, "albumine", "ts tc", "end") + `<path class="foie" d="M246,290 C250,276 286,272 330,278 C352,284 350,306 330,314 C300,326 268,328 254,318 C246,310 244,300 246,290 Z"/>` + T(298, 304, "foie", "bt tb ts2")
  + FL("M298,324 V342") + BT(298, 365, 116, ["bilirubine", "conjuguée"], "b0") + FL("M240,366 H210") + T(226, 358, "bile", "ts tc") + BT(152, 366, 110, ["intestin"], "b0")
  + FL("M126,384 L84,408") + FL("M172,384 L216,408") + T(76, 426, "selles marron", "ts2") + T(76, 442, "stercobiline", "ts tm") + T(222, 426, "urines jaunes", "ts2") + T(222, 442, "urobilinogène", "ts tm"), "Recyclage du globule rouge") };

S.anemies = { l: "Centrale : l'usine (moelle) manque de matières premières. Périphérique : l'usine tourne, mais les camions (globules rouges) sont perdus ou détruits.",
svg: svg(360, 236, T(88, 20, "Centrale", "tb") + T(272, 20, "Périphérique", "tb") + L(180, 8, 180, 228, "s-sep")
  + `<g class="s-usine"><path d="M24,118 V74 L52,90 V74 L80,90 V74 L108,90 V60 H124 V118 Z"/><rect x="112" y="38" width="10" height="24"/><rect x="36" y="98" width="12" height="20"/><rect x="62" y="98" width="12" height="20"/><rect x="88" y="98" width="12" height="20"/></g>`
  + `<path class="s-croix" d="M132,84 l20,20 M152,84 l-20,20"/>` + T(80, 138, "moelle : production", "ts tm")
  + [["carence en fer", "la plus fréquente"], ["carence en B12 ou B9", "gros GR fragiles"]].map(([a, b], i) => T(88, 166 + i * 36, a, "ts2") + T(88, 181 + i * 36, b, "ts tm")).join("")
  + `<g class="s-camion"><rect x="212" y="74" width="62" height="34" rx="4"/><path d="M276,84 h22 l12,14 v10 h-34 Z"/><circle cx="230" cy="112" r="8"/><circle cx="292" cy="112" r="8"/></g>` + GR(230, 91, 9) + GR(254, 91, 9)
  + `<path class="s-croix" d="M320,78 l20,20 M340,78 l-20,20"/>` + T(272, 138, "GR perdus ou détruits", "ts tm")
  + [["hémorragie", "aiguë ou chronique"], ["hémolyse (&lt; 120 j)", "signe d'alerte : ictère"]].map(([a, b], i) => T(272, 166 + i * 36, a, "ts2") + T(272, 181 + i * 36, b, "ts tm")).join(""), "Anémie centrale et anémie périphérique") };

const ANT = { A: (a) => `<path class="s-an-a" transform="rotate(${a}) translate(0 -29)" d="M0,-9 L7,4 H-7 Z"/>`, B: (a) => `<rect class="s-an-b" transform="rotate(${a}) translate(0 -29)" x="-5.5" y="-8" width="11" height="11"/>` };
const groupe = (x, nom, ant, acs, txt) => `<g transform="translate(${x} 80)"><ellipse class="s-gr-n" rx="25" ry="25"/>${ant.map(([k, a]) => ANT[k](a)).join("")}<text class="bt tb s-grp" y="6" text-anchor="middle">${nom}</text></g>` + acs.map((k, i) => `<g>${AC(x + (acs.length > 1 ? (i ? 15 : -15) : 0), 172, 0, 1.25, k === "A" ? "s-ac-a" : "s-ac-b")}</g>`).join("") + (acs.length ? "" : T(x, 178, "aucun", "ts2 tm")) + txt.map((t, i) => T(x, 206 + i * 15, t, "ts2")).join("");
S.groupes = { l: "Chaque groupe porte ses antigènes sur le globule rouge et, dans le plasma, les anticorps de ce qu'il n'a pas.",
svg: svg(360, 232, T(8, 20, "Globule rouge : antigènes", "ts tm", "start") + T(8, 146, "Plasma : anticorps naturels (IgM)", "ts tm", "start")
  + groupe(46, "A", [["A", 0], ["A", 72], ["A", 144], ["A", 216], ["A", 288]], ["B"], ["anti-B"])
  + groupe(134, "B", [["B", 0], ["B", 72], ["B", 144], ["B", 216], ["B", 288]], ["A"], ["anti-A"])
  + groupe(224, "AB", [["A", 0], ["B", 60], ["A", 120], ["B", 180], ["A", 240], ["B", 300]], [], [])
  + groupe(314, "O", [], ["A", "B"], ["anti-A", "et anti-B"]), "Antigènes et anticorps du système ABO") };

const los = (x, o, titre, f) => { const p = { h: [x, 64], g: [x - 48, 136], d: [x + 48, 136], b: [x, 208] }; return T(x, 22, titre, "tb") + [["h", "g"], ["h", "d"], ["g", "b"], ["d", "b"]].map(([a, b]) => { const [x1, y1] = p[a], [x2, y2] = p[b], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d; return FL(`M${(x1 + ux * 24).toFixed(1)},${(y1 + uy * 24).toFixed(1)} L${(x2 - ux * 27).toFixed(1)},${(y2 - uy * 27).toFixed(1)}`, f, f === "fl-gr" ? "fl-gr" : "fl-pl"); }).join("") + ["h", "g", "d", "b"].map((k, i) => `<circle class="${f === "fl-gr" ? "s-c-gr" : "s-c-pl"}" cx="${p[k][0]}" cy="${p[k][1]}" r="22"/>` + T(p[k][0], p[k][1] + 5, o[i], "bt tb")).join(""); };
S.compat = { l: "Sens des dons : pour les globules rouges, O donne à tous ; pour le plasma, AB donne à tous. Chaque groupe donne aussi au même groupe.",
svg: svg(360, 262, los(92, ["O", "A", "B", "AB"], "Globules rouges", "fl-gr") + los(268, ["AB", "A", "B", "O"], "Plasma", "fl-pl") + L(180, 10, 180, 252, "s-sep") + T(92, 252, "O donneur universel", "ts2 tm") + T(268, 252, "AB donneur universel", "ts2 tm"), "Compatibilités des globules rouges et du plasma") };

const GRD = (x, y, r) => GR(x, y, r || 11, `<text class="bt tb s-d" y="4" text-anchor="middle">D</text>`);
S.rhesus = { l: "Mère Rh−, fœtus Rh+ : de la sensibilisation à la prévention.",
pas: [
  ["Première grossesse", "La mère est Rh− (pas d'antigène D), le fœtus Rh+. Les deux circulations sont séparées par le placenta : pas d'anti-D, car ces anticorps <b>ne sont pas naturels</b>."],
  ["Passage du sang fœtal", "À l'<b>accouchement</b>, lors d'une fausse couche ou d'une amniocentèse, des globules rouges du fœtus (antigène D) passent dans le sang de la mère."],
  ["Sensibilisation", "La mère fabrique des anti-D. La première réponse est lente et faite d'<b>IgM</b>, trop grosses pour passer le placenta : le premier enfant n'est pas touché."],
  ["Grossesse suivante", "La mémoire immunitaire répond vite, avec des <b>IgG</b>, petites, qui traversent le placenta et détruisent les globules rouges du fœtus : anémie sévère, ictère nucléaire, hépatosplénomégalie, anasarque."],
  ["Prévention", "L'<b>anti-D injecté</b> (vers 28 semaines, après l'accouchement dans les 72 heures, après tout saignement) détruit les globules rouges fœtaux avant que la mère ne s'immunise."]
],
svg: svg(360, 262, RC(8, 34, 148, 190, "s-mere", 18) + RC(204, 34, 148, 190, "s-foet", 18) + `<path class="s-plac" d="M164,30 Q186,60 168,96 Q188,130 168,164 Q186,200 166,230 L192,230 Q210,200 194,164 Q210,130 194,96 Q210,60 192,30 Z"/>`
  + T(82, 24, "Mère Rh−", "tb ts2") + T(278, 24, "Fœtus Rh+", "tb ts2") + T(180, 250, "placenta", "ts tm")
  + GR(36, 66, 12) + GR(70, 60, 12) + GR(34, 206, 12) + GR(126, 206, 12)
  + `<g data-seul="1 2 3 5">${GRD(238, 66)}${GRD(280, 78)}${GRD(316, 60)}${GRD(250, 116)}${GRD(298, 130)}${GRD(236, 176)}${GRD(316, 184)}</g>`
  + `<g data-seul="2">${GRD(110, 98)}${GRD(78, 130)}${FL("M226,112 H136", "fl-ko", "fl-ko")}${T(180, 88, "", "")}</g>`
  + `<g data-seul="3">${GRD(104, 92)}${[0, 72, 144, 216, 288].map((a) => `<g transform="translate(88 144) rotate(${a})">${AC(0, -16, 0, .9)}</g>`).join("")}${T(82, 190, "IgM", "tc")}${FL("M118,146 H158", "fl-ko", "fl-ko")}<path class="s-croix" d="M172,138 l14,14 M186,138 l-14,14"/></g>`
  + `<g data-seul="4">${AC(84, 106, 0, 1)}${AC(112, 146, 20, 1)}${AC(70, 160, -15, 1)}${T(80, 134, "IgG", "tc")}${FL("M128,120 H222", "fl-a", "fl-a")}${AC(240, 92, 30, .9)}${AC(292, 100, -20, .9)}${AC(262, 160, 10, .9)}${[[238, 70], [286, 80], [318, 62], [256, 132], [306, 140], [240, 190], [318, 190]].map(([x, y], i) => i % 2 ? GRD(x, y) : `<path class="s-grx" transform="translate(${x} ${y})" d="M-11,-2 l5,-6 l4,4 l5,-5 l6,5 l-2,6 l4,5 l-6,4 l-4,-3 l-5,5 l-5,-4 l2,-5 Z"/>`).join("")}${T(278, 216, "hémolyse", "ts2 tk")}</g>`
  + `<g data-seul="5">${AC(110, 92, 200, 1, "s-ac-i")}${AC(58, 128, 160, 1, "s-ac-i")}<path class="s-grx" transform="translate(104 116)" d="M-11,-2 l5,-6 l4,4 l5,-5 l6,5 l-2,6 l4,5 l-6,4 l-4,-3 l-5,5 l-5,-4 l2,-5 Z"/><path class="s-grx" transform="translate(64 152)" d="M-11,-2 l5,-6 l4,4 l5,-5 l6,5 l-2,6 l4,5 l-6,4 l-4,-3 l-5,5 l-5,-4 l2,-5 Z"/>${T(82, 182, "anti-D injecté", "tc")}</g>`, "Allo-immunisation fœto-maternelle en cinq étapes") };

/* ------------------------------------------------------------------ produits sanguins */
const poche = (x, y, c, n) => `<path class="s-poche ${c}" d="M${x - 30},${y} h60 q8,0 8,10 v48 q0,12 -12,12 h-52 q-12,0 -12,-12 v-48 q0,-10 8,-10 Z"/><path class="s-poche-t" d="M${x - 10},${y + 70} v10 M${x + 10},${y + 70} v10"/>` + T(x, y + 40, n, "bt tb" + (c === "p-sang" || c === "p-cgr" ? " tw2" : ""));
S.psl = { l: "Un don de sang, trois produits. On transfuse seulement le composant qui manque.",
svg: svg(360, 280, poche(180, 12, "p-sang", "don") + FL("M148,86 L84,112") + FL("M180,96 V112") + FL("M212,86 L276,112")
  + poche(62, 118, "p-cgr", "CGR") + poche(180, 118, "p-cp", "CP") + poche(298, 118, "p-pfc", "PFC")
  + [[62, "globules rouges", "oxygène", "Hb &lt; 7 g/dL"], [180, "plaquettes", "saignement", "&lt; 10 G/L"], [298, "plasma", "facteurs", "hémorragie, CIVD"]].map(([x, a, b, c]) => T(x, 222, a, "ts2 tb") + T(x, 240, b, "ts tm") + T(x, 258, c, "ts2 tc")).join(""), "Produits sanguins labiles") };

S.fenetre = { l: "Le virus est détectable avant les anticorps : le DGV raccourcit la période où un don infecté passerait inaperçu.",
svg: svg(360, 214, RC(40, 34, 190, 116, "s-fen", 4) + RC(40, 34, 66, 116, "s-fen2", 4) + L(24, 150, 348, 150, "s-axe")
  + `<path class="s-cv" d="M56,148 C80,146 92,132 110,96 C124,66 150,52 190,58 C240,66 300,92 344,104"/><path class="s-ca" d="M176,148 C206,146 220,128 244,94 C268,62 300,50 344,46"/>`
  + T(290, 124, "virus (ARN/ADN)", "ts tk", "middle") + T(300, 36, "anticorps", "ts tc", "middle")
  + L(40, 28, 40, 156, "s-rep") + L(106, 34, 106, 156, "s-rep") + L(230, 34, 230, 156, "s-rep")
  + T(40, 172, "contamination", "ts tm") + T(112, 172, "DGV", "tb ts2") + T(112, 188, "positif", "ts tm") + T(230, 172, "sérologie", "tb ts2") + T(230, 188, "positive", "ts tm") + T(168, 26, "fenêtre sérologique", "ts2 tk") + T(180, 210, "temps →", "ts tm"), "Fenêtre sérologique et DGV") };

/* ------------------------------------------------------------------ leucocytes */
S.leucocytes = { l: "Reconnaître les globules blancs : noyau, granules, proportion, rôle.",
svg: svg(360, 296, [[60, 40, PNN, 27, "Neutrophile", "40 à 75 %", "bactéries, pus"], [180, 40, PNE, 27, "Éosinophile", "1 à 6 %", "parasites, allergie"], [300, 40, PNB, 27, "Basophile", "&lt; 1 %", "histamine, IgE"], [106, 190, MONO, 31, "Monocyte", "2 à 10 %", "macrophage, CPA"], [254, 190, LY, 26, "Lymphocyte", "B, T, NK", "mémoire, anticorps"]]
  .map(([x, y, f, r, n, p, role]) => f(x, y, r) + T(x, y + 50, n, "tb") + T(x, y + 68, p, "ts2 tc") + T(x, y + 85, role, "ts tm")).join(""), "Les cinq types de globules blancs") };

S.cmh = { l: "Qui reconnaît quoi. Le produit fait toujours 8 : CD4 × CMH II, CD8 × CMH I.",
svg: svg(360, 384, [0, 1, 2].map((i) => L(8, 92 + i * 92, 352, 92 + i * 92, "s-sep")).join("")
  + MONO(40, 40, 24) + T(40, 84, "CPA", "ts2 tb") + `<rect class="s-cmh2" x="66" y="33" width="34" height="14" rx="4"/>` + T(83, 28, "CMH II", "ts tc") + LY(128, 40, 24, "CD4") + FL("M158,40 H186", "fl-a", "fl-a") + T(194, 30, "chef d'orchestre :", "ts2 tb", "start") + T(194, 47, "active B, CD8+,", "ts2", "start") + T(194, 64, "macrophages", "ts2", "start")
  + `<circle class="s-inf" cx="40" cy="132" r="24"/>` + T(4, 176, "cellule infectée", "ts2 tb", "start") + `<rect class="s-cmh1" x="66" y="125" width="34" height="14" rx="4"/>` + T(83, 120, "CMH I", "ts tc") + LY(128, 132, 24, "CD8") + FL("M158,132 H186", "fl-ko", "fl-ko") + T(194, 122, "tueur :", "ts2 tb", "start") + T(194, 139, "perforines, granzymes,", "ts2", "start") + T(194, 156, "apoptose", "ts2", "start")
  + `<circle class="s-inf" cx="40" cy="224" r="24"/>` + T(40, 268, "sans CMH I", "ts2 tb") + `<path class="s-croix" d="M76,217 l14,14 M90,217 l-14,14"/>` + LY(128, 224, 24, "NK") + FL("M158,224 H186", "fl-ko", "fl-ko") + T(194, 214, "immunité innée :", "ts2 tb", "start") + T(194, 231, "détruit la cellule", "ts2", "start") + T(194, 248, "qui se cache des CD8+", "ts2", "start")
  + LY(40, 330, 24, "B") + FL("M70,320 L98,310") + FL("M70,340 L98,352") + LY(122, 304, 17) + AC(150, 296, 90, .8) + AC(152, 314, 90, .8) + LY(122, 358, 17) + T(172, 301, "plasmocyte :", "ts2 tb", "start") + T(172, 317, "anticorps", "ts2", "start") + T(150, 355, "B mémoire :", "ts2 tb", "start") + T(150, 371, "base de la vaccination", "ts2", "start"), "Lymphocytes et CMH") };

/* ------------------------------------------------------------------ hémostase */
const endo = (x1, x2) => { let r = ""; for (let x = x1; x + 34 <= x2 + 1; x += 36) r += RC(x, 150, 34, 16, "s-endo", 7) + `<ellipse class="s-endo-n" cx="${x + 17}" cy="158" rx="7" ry="3.5"/>`; return r; };
const plq = [[146, 142], [162, 138], [178, 142], [194, 138], [210, 142], [226, 141]], plq2 = [[154, 126], [172, 123], [190, 125], [208, 124], [222, 128]], plq3 = [[166, 110], [184, 108], [202, 111]];
const etoile = (x, y) => `<path class="s-pq s-pqa" transform="translate(${x} ${y})" d="M0,-10 L3,-4 L10,-5 L5,0 L10,6 L3,4 L0,10 L-3,4 L-10,6 L-5,0 L-10,-5 L-3,-4 Z"/>`;
S.hemostase = { l: "De la lésion à la dissolution du caillot.",
pas: [
  ["Au repos", "L'endothélium intact est <b>anti-thrombotique</b> : les plaquettes circulent sans s'attacher."],
  ["La lésion", "La paroi lésée expose le <b>collagène</b> et le <b>facteur de von Willebrand (vWF)</b>, et libère le <b>facteur tissulaire</b>."],
  ["1. Adhésion", "Le <b>vWF</b> fait le pont entre le collagène et le récepteur <b>GP Ib</b> : les plaquettes se collent à la brèche."],
  ["2. Activation", "Les plaquettes changent de forme et dégranulent : <b>thromboxane A2</b> et <b>ADP</b> recrutent d'autres plaquettes."],
  ["3. Agrégation", "Le récepteur <b>GP IIb/IIIa</b> fixe le <b>fibrinogène</b>, qui relie les plaquettes : le clou plaquettaire est formé, mais fragile."],
  ["4. Coagulation", "Hémostase secondaire : la cascade des facteurs produit la <b>thrombine</b>, qui transforme le fibrinogène soluble en <b>fibrine</b> insoluble. Le filet stabilise le caillot."],
  ["5. Fibrinolyse", "Le <b>t-PA</b> active le plasminogène en <b>plasmine</b>, qui découpe la fibrine. Débris : PDF, dont les <b>D-dimères</b>."]
],
svg: svg(360, 246, RC(0, 46, 360, 104, "s-lum", 0) + `<path class="s-tissu" d="M0,166 H360 V236 H0 Z"/>` + `<g class="s-coll">${[178, 192, 206, 220].map((y, i) => `<path d="M0,${y} q30,${i % 2 ? -8 : 8} 60,0 t60,0 t60,0 t60,0 t60,0 t60,0"/>`).join("")}</g>`
  + endo(0, 144) + endo(216, 360) + `<g data-seul="1">${endo(144, 216)}</g>`
  + GR(40, 76, 12) + GR(96, 104, 12) + GR(300, 80, 12) + GR(334, 112, 12) + `<g data-seul="1 2">${PQ(70, 92, 8)}${PQ(186, 80, 8)}${PQ(262, 104, 8)}</g>`
  + `<g data-seul="2 3 4 5 6 7"><path class="s-breche" d="M144,150 V168 H216 V150"/></g>`
  + `<g data-seul="2">${T(180, 190, "collagène exposé", "tb ts2")}${T(180, 212, "facteur tissulaire libéré", "tb ts2")}${[152, 166, 180, 194, 208].map((x) => `<path class="s-vwf" d="M${x},168 q-4,-8 0,-14"/>`).join("")}${T(180, 144, "vWF", "tc")}</g>`
  + `<g data-seul="3 4 5 6 7">${[150, 166, 182, 198, 212].map((x) => `<path class="s-vwf" d="M${x},168 q-4,-8 0,-18"/>`).join("")}</g>`
  + `<g data-seul="3">${plq.map(([x, y]) => PQ(x - 4, y, 8)).join("")}${L(150, 130, 112, 96)}${T(108, 90, "GP Ib", "tc", "end")}${L(216, 160, 250, 186)}${T(254, 192, "vWF", "tc", "start")}${PQ(262, 80, 8)}</g>`
  + `<g data-seul="4">${plq.map(([x, y]) => etoile(x - 4, y)).join("")}${[[140, 112], [160, 104], [184, 100], [206, 106], [228, 112], [172, 116], [196, 116]].map(([x, y]) => C(x, y, 2.6, "s-pt-a")).join("")}${T(184, 84, "thromboxane A2, ADP", "tc")}${PQ(120, 100, 8)}${PQ(258, 92, 8)}${FL("M126,104 L140,120")}${FL("M252,98 L238,120")}</g>`
  + `<g data-seul="5 6 7">${[...plq, ...plq2, ...plq3].map(([x, y]) => etoile(x - 2, y)).join("")}</g>`
  + `<g data-seul="5">${[[150, 134, 164, 130], [168, 132, 182, 128], [186, 132, 200, 128], [160, 118, 176, 114], [178, 116, 196, 114], [196, 118, 210, 120]].map(([a, b, c, d]) => L(a, b, c, d, "s-fbg")).join("")}${T(184, 88, "GP IIb/IIIa + fibrinogène", "tc")}${T(184, 70, "clou plaquettaire (fragile)", "ts2 tb")}</g>`
  + `<g data-seul="6">${["M132,140 C160,96 200,92 236,140", "M136,132 C170,110 206,112 234,130", "M144,146 C150,110 190,94 224,118", "M140,118 C176,136 206,132 232,146", "M156,100 C170,130 196,134 214,104"].map((d) => `<path class="s-fib" d="${d}"/>`).join("")}${T(184, 84, "fibrine : le filet", "tb ts2 tf")}${T(184, 64, "thrombine", "tc")}</g>`
  + `<g data-seul="7">${["M132,140 C146,118 160,108 170,104", "M200,104 C214,110 228,126 236,140", "M144,146 C150,130 160,120 168,116", "M200,120 C214,126 226,138 232,146"].map((d) => `<path class="s-fib" d="${d}"/>`).join("")}<g class="s-cis"><path d="M184,86 L176,108 M184,86 L192,108"/><circle cx="174" cy="112" r="4"/><circle cx="194" cy="112" r="4"/></g>${T(184, 76, "plasmine", "tc")}${[[246, 92], [262, 100], [280, 94], [296, 104]].map(([x, y]) => `<path class="s-fib" d="M${x - 5},${y} q5,-5 10,0"/>`).join("")}${T(284, 122, "D-dimères", "tb ts2 tf")}</g>`
  + T(8, 62, "sang", "ts tm", "start") + T(8, 232, "paroi", "ts tm", "start"), "Étapes de l'hémostase").replace("0 0 360 246", "0 44 360 194") };

S.sites_action = { l: "Les antiplaquettaires empêchent les plaquettes de s'agréger ; les anticoagulants laissent le clou plaquettaire se former, mais sans filet de fibrine pour le solidifier.",
svg: svg(360, 236, RC(8, 30, 160, 196, "s-cad", 14) + RC(192, 30, 160, 196, "s-cad", 14) + T(88, 20, "Antiplaquettaires", "tb") + T(272, 20, "Anticoagulants", "tb")
  + [[46, 62, 86, 58], [86, 58, 124, 74], [58, 104, 102, 108], [102, 108, 124, 74]].map(([a, b, c, d]) => L(a, b, c, d, "s-lien")).join("")
  + [[46, 62], [86, 58], [124, 74], [58, 104], [102, 108]].map(([x, y]) => PQ(x, y, 9)).join("")
  + `<path class="s-croix" d="M60,54 l10,10 M70,54 l-10,10 M108,60 l10,10 M118,60 l-10,10 M74,100 l10,10 M84,100 l-10,10"/>`
  + T(88, 140, "plaquettes séparées :", "ts2") + T(88, 156, "pas d'agrégation", "ts2") + T(88, 174, "aspirine, Plavix", "ts tm") + T(88, 198, "risque modéré", "tb ts2") + T(88, 214, "prudence en structurel", "ts tm")
  + [[256, 88], [272, 82], [288, 88], [262, 102], [282, 102], [272, 94]].map(([x, y]) => etoile(x, y)).join("")
  + ["M228,112 C244,56 300,56 316,112", "M236,92 C258,118 288,118 308,92", "M232,70 C256,92 290,92 312,70"].map((d) => `<path class="s-fib-x" d="${d}"/>`).join("")
  + `<path class="s-croix" d="M306,52 l14,14 M320,52 l-14,14"/>` + T(313, 80, "fibrine", "ts tf")
  + T(272, 140, "clou plaquettaire seul,", "ts2") + T(272, 156, "sans filet de fibrine", "ts2") + T(272, 174, "AVK, AOD", "ts tm") + T(272, 198, "risque significatif", "tb ts2 tk") + T(272, 214, "thrust déconseillé", "ts tm"), "Action des antiplaquettaires et des anticoagulants") };

/* ------------------------------------------------------------------ organes */
S.rate = { l: "La rate dans l'hypocondre gauche (vue de face) : sous le diaphragme, derrière les 9e à 11e côtes, tenue par quatre ligaments.",
svg: svg(360, 322, `<path class="s-dia" d="M8,96 C60,52 150,36 206,44 C286,52 334,92 350,150 L338,154 C322,104 280,68 204,60 C150,54 70,70 18,108 Z"/>` + T(86, 48, "diaphragme", "tm ts2")
  + `<g class="cotes"><path class="cote-bord" d="M330,118 C350,132 356,150 352,168"/><path class="cote-os" d="M330,118 C350,132 356,150 352,168"/><path class="cote-bord" d="M322,158 C346,174 354,192 350,212"/><path class="cote-os" d="M322,158 C346,174 354,192 350,212"/><path class="cote-bord" d="M314,204 C340,220 348,238 344,258"/><path class="cote-os" d="M314,204 C340,220 348,238 344,258"/></g>`
  + T(334, 112, "9", "ts tm") + T(326, 152, "10", "ts tm") + T(318, 198, "11", "ts tm")
  + `<path class="sto-g" d="M118,66 C170,66 206,94 204,142 C202,190 168,214 122,220 C96,224 78,236 64,232 C50,226 56,208 74,204 C108,196 128,180 128,146 C128,120 112,104 106,86 C104,74 108,66 118,66 Z"/>` + T(160, 166, "estomac", "bt ts2")
  + `<path class="rein" d="M196,222 C214,212 234,222 236,248 C238,276 220,290 202,284 C192,278 200,264 200,254 C200,242 186,232 196,222 Z"/>` + T(214, 256, "rein", "bt ts2 tw2")
  + `<path class="colon-o" d="M70,296 C120,292 190,290 262,270 C290,262 296,284 296,316"/><path class="colon-i" d="M70,296 C120,292 190,290 262,270 C290,262 296,284 296,316"/>`
  + `<g class="s-lig"><path d="M262,74 L268,116"/><path d="M204,134 L240,146"/><path d="M236,232 L254,200"/><path d="M336,236 C318,252 300,256 282,256"/></g>`
  + `<path class="rate" d="M246,124 C262,102 300,104 314,132 C326,160 314,200 288,214 C268,222 250,208 252,186 C256,168 236,146 246,124 Z"/>` + T(284, 166, "rate", "bt tb tw2")
  + T(252, 92, "phréno-splénique", "tc ts2", "end") + T(240, 126, "gastro-splénique", "tc ts2", "end") + T(178, 250, "spléno-rénal", "tc ts2", "end") + T(352, 286, "phrénico-colique", "tc ts", "end") + T(352, 301, "gauche", "tc ts", "end"), "Rate et ligaments") };

/* ------------------------------------------------------------------ illustrations ajoutées le 03/12/2026 */
const SAT = (x, y, r) => C(x, y, r || 26, "s-sat");
S.constantes = { l: "pH tenu dans une fourchette étroite. Osmolarité : surtout le sodium ; pression oncotique : uniquement les protéines.",
svg: svg(360, 252, T(180, 18, "pH du sang", "tb ts2") + RC(20, 36, 320, 22, "s-regle", 11) + `<rect class="s-zone" x="160" y="36" width="40" height="22"/><path class="s-pt-a" d="M172,26 H188 L180,35 Z"/>`
  + [[20, "7,0"], [100, "7,2"], [260, "7,6"], [340, "7,8"]].map(([x, t]) => L(x, 58, x, 64, "s-axe") + T(x, 78, t, "ts tm")).join("")
  + T(180, 80, "7,35 à 7,45", "tb ts2 to") + T(70, 100, "acidose", "ts tm") + T(290, 100, "alcalose", "ts tm")
  + RC(8, 116, 166, 128, "s-cad", 14) + RC(186, 116, 166, 128, "s-cad", 14)
  + T(91, 138, "Osmolarité", "tb ts2") + T(91, 155, "280 à 295 mOsm/L", "ts tm")
  + [[52, 186], [78, 176], [104, 190], [130, 178], [66, 206], [94, 208], [122, 204]].map(([x, y]) => C(x, y, 7, "s-na")).join("") + T(91, 236, "le sodium (Na⁺)", "ts2 tb")
  + T(269, 138, "Pression oncotique", "tb ts2") + T(269, 155, "≈ 25 mmHg", "ts tm")
  + [[236, 184, 0], [270, 178, 20], [302, 190, -15], [250, 208, 10], [288, 208, -5]].map(([x, y, a]) => `<ellipse class="s-alb" cx="${x}" cy="${y}" rx="13" ry="8" transform="rotate(${a} ${x} ${y})"/>`).join("") + T(269, 236, "les protéines", "ts2 tb"), "Constantes du plasma : pH, osmolarité, pression oncotique") };

S.fonctions = { l: "Les cinq fonctions du plasma, dans l'ordre du mnémo « THÉ DéTendu ».",
svg: svg(360, 296, [[150, 46], [300, 104], [272, 226], [88, 226], [60, 104]].map(([x, y]) => L(180, 150, x, y, "s-rep")).join("") + `<path class="s-goutte-s" d="M180,104 C198,128 210,144 210,160 A30,30 0 0 1 150,160 C150,144 162,128 180,104 Z"/>` + T(180, 172, "plasma", "tb ts2")
  + SAT(150, 46) + T(150, 52, "O₂", "tb ts2") + T(184, 42, "Transport", "ts2 tb", "start") + T(184, 58, "gaz, nutriments, déchets", "ts tm", "start")
  + SAT(300, 104) + PQ(300, 104, 11) + T(300, 148, "Hémostase", "ts2 tb") + T(300, 164, "TP, TCA", "ts tm")
  + SAT(272, 226) + `<path class="s-icone" d="M256,222 H288 M272,210 V240 M262,240 H282 M256,222 l-5,10 h10 Z M288,222 l-5,10 h10 Z"/>` + T(272, 270, "Équilibre", "ts2 tb") + T(272, 286, "eau, ions, pH", "ts tm")
  + SAT(88, 226) + AC(88, 232, 0, 1.15) + T(88, 270, "Défense", "ts2 tb") + T(88, 286, "anticorps, complément", "ts tm")
  + SAT(60, 104) + `<path class="s-icone" d="M60,88 V110"/><circle class="s-thermo" cx="60" cy="114" r="6"/><path class="s-thermo-l" d="M60,96 V112"/>` + T(62, 148, "Thermorégulation", "ts2 tb") + T(62, 164, "chaleur vers la peau", "ts tm"), "Cinq fonctions du plasma autour d'une goutte") };

const myelMini = (x, y) => `<path class="s-axone" d="M${x - 34},${y} H${x + 34}" style="stroke-width:6"/>` + RC(x - 26, y - 10, 24, 20, "s-myel", 9) + RC(x + 2, y - 10, 24, 20, "s-myel", 9);
S.indications = { l: "Toujours la même idée : retirer du plasma ce qui attaque la cible. « Guillain Mange Sans Huile ».",
svg: svg(360, 310, T(70, 18, "Maladie", "ts tm") + T(196, 18, "on retire", "ts tm") + T(302, 18, "cible", "ts tm")
  + [["Guillain-Barré", ""], ["Myasthénie", "grave"], ["Sclérose", "en plaques"], ["Hypercholest.", "familiale"]].map(([a, b], i) => { const y = 28 + i * 68; return RC(6, y, 348, 60, "s-cad", 12) + T(16, y + (b ? 26 : 35), a, "ts2 tb", "start") + (b ? T(16, y + 43, b, "ts2 tb", "start") : "") + FL(`M224,${y + 26} H254`); }).join("")
  + AC(184, 50, 0, 1) + AC(206, 46, 20, 1) + T(196, 78, "auto-anticorps", "ts tm") + myelMini(302, 50) + T(302, 78, "myéline", "ts tm")
  + AC(184, 118, 0, 1) + AC(206, 114, -20, 1) + T(196, 146, "anticorps", "ts tm") + `<path class="s-muscle" d="M272,116 H332 V132 H272 Z"/><path class="s-recep" d="M284,106 V116 M296,106 V116 M284,116 H296 M308,106 V116 M320,106 V116 M308,116 H320"/>` + T(302, 146, "récepteurs ACh", "ts tm")
  + T(196, 192, "?", "tb ts2") + T(196, 206, "éléments de", "ts tm") + T(196, 219, "la poussée", "ts tm") + `<g transform="translate(302 184) scale(.72) translate(-302 -190)"><path class="s-cerveau" d="M276,192 C274,176 292,168 304,174 C316,166 334,176 330,190 C336,204 318,212 304,206 C290,212 270,206 276,192 Z"/><path class="s-icone" d="M290,180 q6,6 0,12 M306,178 q-6,8 2,14 M318,184 q-6,6 0,12" style="stroke-width:1.4"/></g>` + T(302, 207, "système nerveux", "ts tm") + T(302, 220, "central", "ts tm")
  + [[184, 252], [200, 260], [212, 248]].map(([x, y]) => `<ellipse class="s-ldl" cx="${x}" cy="${y}" rx="8" ry="6"/>`).join("") + T(196, 282, "LDL", "ts tm") + `<path class="s-art" d="M272,242 H332 V266 H272 Z"/><path class="s-plaque" d="M290,266 C294,256 306,254 312,266 Z"/>` + T(302, 282, "artères", "ts tm")
  + T(180, 304, "pas d'indication si rien n'est à retirer (carence en fer)", "ts tm"), "Quatre indications de la plasmaphérèse") };

const REIN = (x, y, s) => `<path class="rein" transform="translate(${x} ${y}) scale(${s})" d="M-4,-34 C18,-46 44,-32 44,0 C44,32 20,46 0,36 C-12,28 0,16 0,2 C0,-12 -16,-22 -4,-34 Z"/>`;
const FOIE = (x, y, s) => `<path class="foie" transform="translate(${x} ${y}) scale(${s})" d="M-52,-10 C-48,-24 -12,-28 32,-22 C54,-16 52,6 32,14 C2,26 -30,28 -44,18 C-52,10 -54,0 -52,-10 Z"/>`;
S.regulation = { l: "Deux hormones commandent la moelle : l'EPO du rein pour les globules rouges, la TPO du foie pour les plaquettes. Les cellules souches vivent dans les niches.",
svg: svg(360, 262, REIN(42, 52, .72) + T(54, 100, "rein", "ts2 tb") + FOIE(316, 46, .62) + T(316, 82, "foie", "ts2 tb")
  + FL("M80,56 C108,64 124,82 136,104", "fl-a", "fl-a") + T(118, 66, "EPO", "tc", "start") + FL("M282,58 C252,66 236,82 224,104", "fl-a", "fl-a") + T(244, 66, "TPO", "tc", "end")
  + RC(110, 106, 140, 84, "s-niche", 24) + [[126, 150, 60], [234, 150, -60], [134, 170, -25], [228, 170, 25], [180, 182, 0]].map(([x, y, a]) => `<ellipse class="s-endo" cx="${x}" cy="${y}" rx="13" ry="6" transform="rotate(${a} ${x} ${y})"/>`).join("") + CSH(180, 154, 18) + T(180, 159, "CSH", "bt tb ts")
  + T(180, 124, "niche de la moelle", "ts tm")
  + FL("M132,192 L98,214") + GR(70, 222, 11) + GR(90, 236, 11) + T(80, 258, "globules rouges", "ts2")
  + FL("M228,192 L262,214") + PQ(276, 222, 7) + PQ(292, 230, 7) + PQ(280, 238, 6) + T(284, 258, "plaquettes", "ts2"), "Régulation de l'hématopoïèse : EPO, TPO et niches") };

S.sources = { l: "Trois sources de cellules souches pour une greffe : « MSC », Moelle, Sang périphérique, Cordon.",
svg: svg(360, 190, `<g class="s-os-r"><path d="M22,72 C30,44 92,38 104,62 C112,80 98,110 76,118 C62,122 52,112 48,102 C40,90 18,94 22,72 Z"/></g>` + [[48, 76], [64, 66], [80, 78], [62, 92], [88, 98]].map(([x, y]) => C(x, y, 4, "s-mo2")).join("") + `<path class="s-aig" d="M96,22 L70,82"/><path class="s-aig-p" d="M90,16 h14 l-4,12 h-8 Z"/>`
  + T(60, 150, "Moelle osseuse", "ts2 tb") + T(60, 166, "dans l'os", "ts tm")
  + `<path class="s-sil" d="M130,92 H226 C234,92 236,108 226,108 H130 Z"/><path class="s-tub" d="M188,92 C186,70 196,56 210,50"/>` + `<path class="s-poche p-sang" d="M206,30 h24 q6,0 6,8 v20 q0,6 -6,6 h-24 q-6,0 -6,-6 v-20 q0,-8 6,-8 Z"/>` + CSH(166, 100, 6)
  + T(180, 150, "Sang périphérique", "ts2 tb") + T(180, 166, "après stimulation", "ts tm") + T(180, 181, "médicamenteuse", "ts tm")
  + `<ellipse class="s-plac" cx="300" cy="96" rx="40" ry="24"/><path class="s-cordon" d="M300,72 C290,58 312,50 302,36 C294,26 310,20 304,10"/>` + CSH(284, 96, 7) + CSH(304, 104, 7) + CSH(318, 90, 7)
  + T(300, 150, "Sang de cordon", "ts2 tb") + T(300, 166, "très riche en CSH", "ts tm"), "Trois sources de cellules souches") };

const helice = (x, y) => { let a = "", b = "", r = ""; for (let i = 0; i <= 24; i++) { const t = i / 24, X = x - 30 + 60 * t, s = Math.sin(t * Math.PI * 3) * 9; a += (i ? "L" : "M") + X.toFixed(1) + "," + (y + s).toFixed(1); b += (i ? "L" : "M") + X.toFixed(1) + "," + (y - s).toFixed(1); if (i % 2) r += `M${X.toFixed(1)},${(y + s).toFixed(1)} V${(y - s).toFixed(1)}`; } return `<path class="s-adn-b" d="${r}"/><path class="s-adn" d="${a}"/><path class="s-adn s-adn2" d="${b}"/>`; };
S.cofacteurs = { l: "Le fer sert à l'hème ; la B12 et la B9 servent à la division de l'ADN, la B12 aussi à la myéline.",
svg: svg(360, 302, BT(68, 44, 116, ["Fer", "viande, végétaux"], "b2") + BT(68, 134, 116, ["Vitamine B12", "produits animaux"], "b4") + BT(68, 214, 116, ["Vitamine B9", "légumes verts"], "b3")
  + FL("M128,44 H222") + C(258, 44, 20, "s-a") + `<rect class="s-heme" x="254" y="40" width="8" height="8" rx="1.5" transform="rotate(45 258 44)"/>` + T(258, 78, "hème (hémoglobine)", "ts2")
  + FL("M128,124 C170,112 190,108 214,108") + `<path class="s-axone" d="M226,108 H330" style="stroke-width:6"/>` + RC(238, 98, 36, 20, "s-myel", 9) + RC(280, 98, 36, 20, "s-myel", 9) + T(278, 134, "myéline", "ts2")
  + FL("M128,142 C170,154 196,166 220,170") + FL("M128,214 C170,206 196,190 220,180") + helice(262, 176) + T(262, 206, "division de l'ADN", "ts2")
  + L(10, 240, 350, 240, "s-sep") + GR(96, 266, 11) + T(96, 296, "normal", "ts tm") + GR(232, 266, 22) + T(232, 298, "sans B12 : énorme, immature", "ts2 tk"), "Les trois cofacteurs du globule rouge") };

S.crispr = { l: "BCL11A est le frein de l'HbF. CRISPR-Cas9 coupe ce frein dans les cellules souches du patient : l'HbF revient et compense le manque d'HbA.",
svg: svg(360, 278, T(10, 22, "Avant", "tb", "start") + L(10, 56, 250, 56, "s-adn") + RC(24, 44, 82, 24, "s-gene-r", 8) + T(65, 61, "BCL11A", "bt tb ts tw2") + `<path class="s-inh" d="M108,56 H140 M140,46 V66"/>` + RC(146, 44, 72, 24, "s-gene-o", 8) + T(182, 61, "gène γ", "bt ts")
  + T(300, 52, "pas d'HbF", "ts2 tm") + T(300, 68, "(frein serré)", "ts tm")
  + L(10, 96, 350, 96, "s-sep") + T(10, 116, "Après CRISPR-Cas9", "tb", "start") + T(350, 116, "dans les CSH du patient", "ts tm", "end")
  + L(10, 162, 250, 162, "s-adn") + RC(24, 150, 82, 24, "s-gene-x", 8) + T(65, 167, "BCL11A", "bt ts tk") + `<g class="s-cis"><path d="M58,134 L72,150 M72,134 L58,150"/><circle cx="56" cy="131" r="4"/><circle cx="74" cy="131" r="4"/></g>`
  + RC(146, 150, 72, 24, "s-gene-v", 8) + T(182, 167, "gène γ", "bt tb ts tw2") + FL("M222,162 H262", "fl-ok", "fl-ok")
  + HB(300, 150, 11, ["s-g", "γ"], "HbF", ["produite", "à nouveau"])
  + T(180, 254, "BCL11A = le frein de l'HbF : on retire le frein", "ts2 tc") + T(180, 270, "approuvée en 2023", "ts tm"), "Thérapie génique par CRISPR-Cas9") };

S.securite = { l: "Avant de transfuser : « 2-3-O-C ».",
svg: svg(360, 190, L(50, 76, 310, 76, "s-rep")
  + [[50, "2"], [137, "3"], [223, "O"], [310, "C"]].map(([x, t]) => SAT(x, 76, 30) + T(x, 30, t, "tb ts2 tc")).join("")
  + RC(38, 60, 9, 32, "s-tubi", 4) + RC(53, 60, 9, 32, "s-tubi", 4) + RC(38, 60, 9, 8, "s-bch-c", 2) + RC(53, 60, 9, 8, "s-bch-c", 2)
  + RC(121, 60, 32, 30, "s-cal", 4) + RC(121, 60, 32, 8, "s-cal-h", 3) + T(137, 86, "3 j", "tb ts")
  + RC(209, 58, 28, 36, "s-cal", 3) + `<path class="s-icone" d="M215,68 h16 M215,76 h16 M215,84 h10" style="stroke-width:1.6"/>`
  + GR(302, 76, 11) + `<circle class="s-cm" cx="318" cy="76" r="10"/>`
  + [[50, "2 groupes", "deux", "déterminations"], [137, "RAI", "moins de", "3 jours"], [223, "Ordonnance", "", ""], [310, "Cross-match", "compatibilité", "au laboratoire"]].map(([x, a, b, c]) => T(x, 130, a, "ts2 tb") + (b ? T(x, 146, b, "ts tm") + T(x, 161, c, "ts tm") : "")).join(""), "Quatre vérifications avant une transfusion") };

S.plaquettes = { l: "Fragments de mégacaryocytes, sans noyau, stimulés par la TPO du foie ; 8 à 10 jours de vie ; la rate en garde un tiers.",
svg: svg(360, 262, FOIE(60, 24, .5) + T(112, 28, "foie", "ts tm", "start") + FL("M60,42 V66", "fl-a", "fl-a") + T(66, 58, "TPO", "tc", "start")
  + `<g transform="translate(60 120)"><circle class="s-gb" r="40"/><g class="s-noy"><circle cx="-12" cy="-8" r="11"/><circle cx="6" cy="-12" r="10"/><circle cx="12" cy="6" r="11"/><circle cx="-6" cy="10" r="10"/></g></g>` + PQ(104, 104, 6) + PQ(108, 126, 6)
  + T(60, 182, "mégacaryocyte", "ts2 tb") + T(60, 198, "dans la moelle", "ts tm")
  + RC(120, 96, 130, 52, "s-vais", 26) + [[146, 116], [176, 130], [204, 114], [230, 128]].map(([x, y]) => PQ(x, y, 7)).join("") + FL("M112,116 H124")
  + T(185, 86, "150 à 400 G/L", "ts2 tb") + T(185, 170, "2 à 4 µm, sans noyau", "ts tm") + T(185, 186, "vie : 8 à 10 jours", "ts2 tc")
  + FL("M252,108 L278,82") + `<path class="rate" transform="translate(310 62)" d="M-20,-30 C-8,-46 26,-42 32,-14 C38,12 26,40 6,46 C-10,50 -22,38 -18,20 C-14,6 -30,-12 -20,-30 Z"/>` + T(310, 124, "rate : garde", "ts tm") + T(310, 139, "un tiers", "ts tm")
  + FL("M252,138 L278,178") + `<path class="s-macro" transform="translate(310 198) scale(.6)" d="M-48,0 C-50,-24 -22,-30 0,-28 C24,-32 52,-20 48,2 C52,20 24,28 0,26 C-24,30 -50,20 -48,0 Z"/>` + T(310, 236, "macrophages :", "ts tm") + T(310, 251, "élimination", "ts tm"), "Vie d'une plaquette") };

S.moelle = { l: "Adulte : moelle rouge (qui fabrique le sang) dans les os plats et courts et aux extrémités des os longs ; ailleurs, moelle jaune (graisse).",
svg: svg(360, 232, `<g class="s-os-r"><path d="M40,32 C40,14 76,14 76,32 C78,48 70,58 66,64 V160 C70,166 80,176 78,190 C76,206 40,206 38,190 C36,176 46,166 50,160 V64 C46,58 38,48 40,32 Z"/></g>`
  + `<ellipse class="s-mo" cx="58" cy="36" rx="13" ry="13"/><ellipse class="s-mo" cx="58" cy="188" rx="13" ry="12"/><rect class="s-mj" x="52" y="58" width="12" height="108" rx="6"/>`
  + L(72, 36, 92, 36) + T(96, 32, "extrémités :", "ts2", "start") + T(96, 48, "moelle rouge", "ts2 tk", "start")
  + L(64, 112, 92, 112) + T(96, 108, "diaphyse :", "ts2", "start") + T(96, 124, "moelle jaune (graisse)", "ts tm", "start")
  + `<g class="s-os-r"><path d="M240,50 C250,24 326,18 344,42 C354,62 338,98 308,108 C292,114 280,104 274,94 C262,78 232,74 240,50 Z"/></g>` + [[262, 56], [282, 44], [304, 40], [326, 48], [292, 62], [316, 66], [298, 84], [334, 70], [276, 72]].map(([x, y]) => C(x, y, 5, "s-mo")).join("")
  + T(292, 134, "os plats et courts", "ts2 tb") + T(292, 150, "bassin, sternum,", "ts tm") + T(292, 165, "vertèbres, côtes", "ts tm")
  + L(10, 208, 350, 208, "s-sep") + T(180, 226, "Enfant : moelle rouge dans tous les os", "ts2"), "Moelle rouge et moelle jaune chez l'adulte") };

S.don = { l: "Quatre piliers (« BAVoN ») et les critères à retenir (« 6-4-8 »). En France, le don est géré par l'EFS.",
svg: svg(360, 286, `<path class="s-toit" d="M24,58 L180,14 L336,58 Z"/>` + T(180, 48, "Le don du sang", "tb ts2")
  + [[60, "B", "Bénévolat"], [140, "A", "Anonymat"], [220, "V", "Volontariat"], [300, "N", "Non-profit"]].map(([x, l, t]) => RC(x - 13, 62, 26, 82, "s-col", 3) + T(x, 110, l, "tb ts2 tc") + T(x, 170, t, "ts tb")).join("")
  + RC(24, 144, 312, 10, "s-socle", 3)
  + [[6, 186, "18 à 70 ans", "65 ans : plaquettes, plasma"], [184, 186, "50 kg", "au moins"], [6, 236, "6 dons par an (H), 4 (F)", ""], [184, 236, "8 semaines", "entre deux dons de sang total"]].map(([x, y, a, b]) => RC(x, y, 170, 44, "s-cad", 12) + T(x + 85, y + (b ? 19 : 27), a, "ts2 tb") + (b ? T(x + 85, y + 35, b, "ts tm") : "")).join(""), "Principes et critères du don du sang") };

H.schemaNoms = { plasmapherese: "Circuit de la plasmaphérèse", rhesus: "Allo-immunisation Rhésus", hemostase: "Étapes de l'hémostase" };
})();
