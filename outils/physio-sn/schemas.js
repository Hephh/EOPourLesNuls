/* Physiologie du SN : schémas originaux (SVG) dessinés pour ce site, style « atlas » : trait fin bleu nuit, aplats pâles,
   volumes doux, la couleur réservée au sens (influx, ions, voies sensitives et motrices). Couleurs : style.css de ce dossier.
   window.PHYSIOSN.schemas[id] = { l: légende, svg } ou, pour un schéma en étapes, { l, svg, pas: [[titre, texte], …] }.
   Schéma en étapes : data-on="1 2" = mis en valeur à ces étapes ; data-seul="3" = visible à cette étape seulement.
   Influx animé (app.js, animerInflux) : <g class="a-inf" data-mv="…"> ; saut:x0:pas:n (de nœud en nœud), ligne:x0:x1,
   chemin (offset-path), flash:i:n (nœud qui s'allume) ; data-cyc (cycle, ms), data-t (trajet, ms), data-del (départ, ms). */
(function () {
"use strict";
const H = window.PHYSIOSN;
if (!H) return;

/* ---------- briques ---------- */
const f = (n) => Math.round(n * 10) / 10;
const svg = (w, h, corps, titre) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${titre}">${corps}</svg>`;
const T = (x, y, t, c, a) => `<text x="${x}" y="${y}" text-anchor="${a || "middle"}"${c ? ` class="${c}"` : ""}>${t}</text>`;
const L = (x1, y1, x2, y2, c) => `<line class="${c || "lead"}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const P = (d, c, st) => `<path class="${c}" d="${d}"${st ? ` style="${st}"` : ""}/>`;
const FL = (d, c, m) => `<path class="fl ${c || ""}" d="${d}" marker-end="url(#${m || "fl"})"/>`;
const C = (x, y, r, c) => `<circle class="${c}" cx="${f(x)}" cy="${f(y)}" r="${r}"/>`;
const E = (x, y, rx, ry, c, rot) => `<ellipse class="${c}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}/>`;
const RC = (x, y, w, h, c, r) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r == null ? 8 : r}"/>`;
const BT = (cx, cy, w, lignes, c) => { const h = 16 * lignes.length + 12; return RC(cx - w / 2, cy - h / 2, w, h, "a-box " + (c || ""), 10) + lignes.map((t, i) => T(cx, cy - h / 2 + 21 + i * 16 - 1, t, i ? "bt ts tm" : "bt tb ts2")).join(""); };
const NUM = (x, y, n, on) => `<g class="a-num"${on ? ` data-on="${on}"` : ""}><circle cx="${x}" cy="${y}" r="9"/>${T(x, y + 4, n, "bt")}</g>`;
/* prolongements en volume : tous les contours, puis tous les intérieurs (les embranchements se fondent) */
const TUBES = (l, c) => l.map(([d, w]) => P(d, "a-tube-o " + (c || ""), `stroke-width:${f(w + 2.6)}`)).join("") + l.map(([d, w]) => P(d, "a-tube " + (c || ""), `stroke-width:${w}`)).join("")
  + (c === "os" || c === "peau" ? "" : `<g transform="translate(-.5 -.6)">${l.filter(([, w]) => w >= 2.4).map(([d, w]) => P(d, "a-tube-h", `stroke-width:${f(w * 0.32)}`)).join("")}</g>`);
/* courbe lisse passant par des points (Catmull-Rom) */
const lisse = (p, ferme) => {
  const n = p.length, g = (i) => p[ferme ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 0; i < (ferme ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + (ferme ? "Z" : "");
};
const blob = (cx, cy, rx, ry, n, amp, ph) => lisse(Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI, k = 1 + amp * Math.sin(i * 2.3 + (ph || 0)); return [cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]; }), true);
/* sillon sinueux de (x0, y0) à (x1, y1) : ondulation perpendiculaire (circonvolutions) */
const sinueux = (x0, y0, x1, y1, amp, n, ph) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, k = n * 3; return lisse(Array.from({ length: k + 1 }, (_, i) => { const t = i / k, o = amp * Math.sin(t * n * Math.PI + (ph || 0)) * Math.sin(t * Math.PI) ** 0.4; return [x0 + dx * t + nx * o, y0 + dy * t + ny * o]; })); };
const onde = (cx, cy, rx, ry, a, n) => lisse(Array.from({ length: n * 4 }, (_, i) => { const t = (i / (n * 4)) * 2 * Math.PI, k = 1 + a * Math.cos(n * t); return [cx + rx * k * Math.cos(t), cy + ry * k * Math.sin(t)]; }), true);
const NOY = (x, y, r) => C(x, y, r, "a-noy") + C(x + r * 0.3, y - r * 0.25, f(r * 0.32), "a-nucl");
/* corps de Nissl : grains violets autour du noyau (corps cellulaires assez grands) */
const NISSL = (x, y, r) => Array.from({ length: Math.round(r * 0.9) }, (_, i) => { const a = i * 2.39996, d = r * (0.5 + 0.32 * ((i * 7) % 5) / 4); return E(f(x + d * Math.cos(a)), f(y + d * 0.9 * Math.sin(a)), f(r * 0.09 + 0.6), f(r * 0.05 + 0.5), "mn-nissl", Math.round(a * 57) % 180); }).join("");
const SOMA = (x, y, r, c, ph) => P(blob(x, y, r, r * 0.9, 7, 0.1, ph), c || "a-neu") + (r >= 12 ? NISSL(x - r * 0.05, y, r) : "") + NOY(x - r * 0.05, y, f(r * 0.38)) + E(f(x - r * 0.4), f(y - r * 0.45), f(r * 0.22), f(r * 0.12), "mn-reflet", -30);
const IONS = { na: "Na⁺", k: "K⁺", cl: "Cl⁻", ca: "Ca²⁺", an: "A⁻" };
const ION = (x, y, k) => `<g class="ion ion-${k}"><circle cx="${x}" cy="${y}" r="${k === "ca" ? 9.5 : 8.5}"/>${T(x, y + 3, IONS[k], "bt")}</g>`;
/* influx : halo + cœur ; placé par translate, animé à l'intérieur */
const INF = (x, y, mv, o) => `<g transform="translate(${x} ${y})"><g class="a-inf" data-mv="${mv}"${o || ""}><circle class="a-inf-h" r="10"/><circle class="a-inf-c" r="3.4"/></g></g>`;
const INFC = (d, o) => `<g class="a-inf" data-mv="chemin" style="offset-path:path('${d}')"${o || ""}><circle class="a-inf-h" r="10"/><circle class="a-inf-c" r="3.4"/></g>`;
/* coupe de moelle (face dorsale en haut) : substance blanche (sillon médian postérieur, fissure médiane antérieure profonde),
   substance grise en H (cornes dorsales fines dont l'apex reste sous la surface, cornes ventrales larges), canal central dans la commissure grise */
const D_H = "M5,-2 C8,-14 15,-27 22,-36 C25,-40 30,-40 29,-35 C27,-27 24,-19 24,-10 C30,-6 42,-1 46,8 C50,19 47,32 36,34 C26,36 15,26 7,13 L-7,13 C-15,26 -26,36 -36,34 C-47,32 -50,19 -46,8 C-42,-1 -30,-6 -24,-10 C-24,-19 -27,-27 -29,-35 C-30,-40 -25,-40 -22,-36 C-15,-27 -8,-14 -5,-2 Z";
const D_ME = "M0,-48 C34,-48 62,-30 62,0 C62,30 36,50 5,50 L1.2,25 L-1.2,25 L-5,50 C-36,50 -62,30 -62,0 C-62,-30 -34,-48 0,-48 Z";
const MOELLE = (cx, cy, s, att) => `<g transform="translate(${cx} ${cy}) scale(${s})"${att || ""}><path class="a-sb" vector-effect="non-scaling-stroke" d="${D_ME}"/><path class="a-l2" vector-effect="non-scaling-stroke" d="M0,-48 V-5"/><path class="a-sg" vector-effect="non-scaling-stroke" d="${D_H}"/><circle class="a-canal" vector-effect="non-scaling-stroke" cx="0" cy="6" r="2.4"/></g>`;
/* bicouche lipidique horizontale de x0 à x1, centrée en y, sans les intervalles [a, b] (canaux) */
const BICOUCHE = (x0, x1, y, trous) => {
  let s = `<rect class="a-mb" x="${x0}" y="${y - 12}" width="${x1 - x0}" height="24" rx="0"/>`;
  for (let x = x0 + 4; x < x1; x += 8.5) {
    if ((trous || []).some(([a, b]) => x > a - 5 && x < b + 5)) continue;
    s += `<path class="a-lip" d="M${f(x - 1.4)},${y - 8} V${y - 1.5} M${f(x + 1.4)},${y - 8} V${y - 1.5} M${f(x - 1.4)},${y + 8} V${y + 1.5} M${f(x + 1.4)},${y + 8} V${y + 1.5}"/>` + C(x, y - 9, 3.3, "a-tete") + C(x, y + 9, 3.3, "a-tete");
  }
  return s;
};
/* canal : deux sous-unités ; porte fermée (barre) en option */
const CANAL = (x, y, ferme, cl) => RC(x - 17, y - 17, 12, 34, "a-prot " + (cl || ""), 5) + RC(x + 5, y - 17, 12, 34, "a-prot " + (cl || ""), 5) + (ferme ? RC(x - 6, y - 15, 12, 5, "a-porte", 2) : "");


/* ---------- silhouette « rayons X » : peau translucide, squelette ivoire, système nerveux ----------
   H.situer(zones) : petite silhouette affichée dans le coin d'un schéma (app.js), zone(s) entourée(s). */
const SIL = "M98,60 C97,68 95,73 90,75 C72,79 60,86 54,100 L40,166 C38,175 46,179 50,171 L62,122 L64,196 L60,306 C60,314 74,316 76,306 L104,214 L116,214 L144,306 C146,316 160,314 160,306 L156,196 L158,122 L170,171 C174,179 182,175 180,166 L166,100 C160,86 148,79 130,75 C125,73 123,68 122,60 Z";
const OS_X = () => P(blob(110, 33, 18, 21, 9, 0.03), "a-os") + P("M100,47 C102,57 118,57 120,47", "a-os-l")
  + Array.from({ length: 21 }, (_, i) => RC(106.5, 63 + i * 6.3, 7, 4.6, "a-os", 1.5)).join("")
  + P("M108,78 L80,82 M112,78 L140,82", "a-cote") + [0, 1, 2, 3, 4, 5].map((i) => { const y = 86 + i * 10; return P(`M108,${y} C92,${y - 6} 76,${y} 74,${y + 15} M112,${y} C128,${y - 6} 144,${y} 146,${y + 15}`, "a-cote"); }).join("")
  + P("M84,192 C82,208 96,218 110,212 C124,218 138,208 136,192 C126,200 94,200 84,192 Z", "a-os")
  + TUBES([["M70,96 L61,140", 4.4], ["M61,140 L50,166", 3.6], ["M150,96 L159,140", 4.4], ["M159,140 L170,166", 3.6], ["M98,214 L89,262", 5], ["M89,262 L80,304", 4.2], ["M122,214 L131,262", 5], ["M131,262 L140,304", 4.2]], "os");
const NERVEUX_X = () => P(blob(110, 31, 16, 13, 9, 0.06, 1), "a-snc") + P("M110,44 L110,194", "a-snc-l")
  + P("M110,92 C96,94 76,98 66,108 C59,124 54,148 47,168 M110,92 C124,94 144,98 154,108 C161,124 166,148 173,168 M110,192 C100,208 92,240 78,302 M110,192 C120,208 128,240 142,302", "a-nerf");
const ZONES = { encephale: [110, 32, 26], moelle: [110, 128, 20], lombaire: [110, 190, 16], nerf: [58, 138, 16], genou: [131, 262, 17], jambes: [110, 262, 48], tube: [122, 180, 18], tete: [110, 36, 34] };
H.situer = (z) => {
  const l = [].concat(z || []), tout = l.includes("partout");
  return svg(220, 322, P(SIL, "a-peau-x") + E(110, 36, 25, 29, "a-peau-x") + OS_X() + `<g${tout ? ' class="a-tout"' : ""}>${NERVEUX_X()}</g>`
    + l.filter((k) => ZONES[k]).map((k) => { const [x, y, r] = ZONES[k]; return C(x, y, r, "a-zone"); }).join(""), "Situation dans le corps");
};

const S = (H.schemas = {});

/* =========================================================== organisation */
S["carte-sn"] = { l: "Le système nerveux : SNC (encéphale et moelle, en couleur) et SNP (nerfs, ganglions, plexus, récepteurs).",
svg: svg(360, 346, P(SIL, "a-peau-x") + E(110, 36, 25, 29, "a-peau-x") + OS_X()
  + P(blob(110, 31, 17, 14, 9, 0.06, 1), "a-snc") + P("M98,28 C104,22 112,26 116,20 M100,38 C106,34 114,40 122,34", "a-l2")
  + P("M110,46 L110,172", "a-snc-l") + P("M110,172 L110,192 M108.6,172 C107.5,180 106.5,186 106,192 M111.4,172 C112.5,180 113.5,186 114,192", "a-nerf")
  + `<g class="a-nerfs">` + P("M104,50 L94,56 M116,50 L126,56 M105,54 L97,62 M115,54 L123,62", "a-nerf")
  + P("M110,92 C96,94 74,98 64,108 C58,124 52,148 46,168", "a-nerf") + P("M110,92 C124,94 146,98 156,108 C162,124 168,148 174,168", "a-nerf")
  + [112, 124, 136, 148, 160].map((y) => P(`M110,${y} C98,${y + 1} 84,${y + 3} 70,${y + 7} M110,${y} C122,${y + 1} 136,${y + 3} 150,${y + 7}`, "a-nerf")).join("")
  + P("M110,190 C100,206 92,240 76,302", "a-nerf") + P("M110,190 C120,206 128,240 144,302", "a-nerf") + `</g>`
  + [112, 124, 136, 148, 160].map((y) => E(101, y + 0.6, 3.4, 2.4, "a-gang") + E(119, y + 0.6, 3.4, 2.4, "a-gang")).join("")
  + P("M108,168 C102,176 112,184 122,178 C132,172 138,182 132,188 C126,194 114,192 110,198", "a-intestin") + P("M108,168 C102,176 112,184 122,178 C132,172 138,182 132,188 C126,194 114,192 110,198", "a-plexus")
  + [[46, 170], [174, 170], [76, 304], [144, 304]].map(([x, y]) => C(x, y, 3.6, "a-rec")).join("")
  + L(127, 32, 192, 28) + T(196, 26, "Encéphale", "tb ts2", "start") + T(196, 41, "100 milliards de neurones", "ts tm", "start")
  + L(126, 56, 192, 64) + T(196, 66, "Nerfs crâniens", "tb ts2", "start") + T(196, 81, "12 paires", "ts tm", "start")
  + L(112, 104, 192, 106) + T(196, 108, "Moelle épinière", "tb ts2", "start") + T(196, 123, "31 paires de nerfs spinaux", "ts tm", "start")
  + L(122, 137, 192, 146) + T(196, 150, "Ganglion", "tb ts2", "start")
  + L(134, 183, 192, 182) + T(196, 186, "Plexus entériques", "tb ts2", "start") + T(196, 201, "système nerveux entérique", "ts tm", "start")
  + L(131, 244, 192, 240) + T(196, 240, "Nerf", "tb ts2", "start") + T(196, 255, "axones, tissu conjonctif,", "ts tm", "start") + T(196, 269, "vaisseaux", "ts tm", "start")
  + L(147, 302, 192, 300) + T(196, 304, "Récepteurs sensoriels", "tb ts2", "start")
  + C(18, 334, 6, "a-snc") + T(30, 338, "SNC", "tb ts", "start") + L(68, 334, 86, 334, "a-nerf") + T(92, 338, "SNP", "tb ts", "start"), "Carte du système nerveux") };

S["trois-fonctions"] = { o: ["partout"], l: "Trois fonctions : détecter (neurone sensitif), intégrer (interneurones du SNC), répondre (neurone moteur).",
svg: svg(360, 206, T(46, 22, "1. Sensorielle", "tb ts2") + T(46, 37, "détecter", "ts tm") + T(180, 22, "2. Intégrative", "tb ts2") + T(180, 37, "analyser, décider", "ts tm") + T(316, 22, "3. Motrice", "tb ts2") + T(316, 37, "répondre", "ts tm")
  + RC(6, 112, 66, 46, "a-p", 10) + P("M6,124 C22,118 40,128 72,120", "a-l2") + T(38, 148, "peau", "ts tm")
  + RC(138, 54, 84, 96, "a-snc", 18) + T(180, 72, "SNC", "tc ts")
  + TUBES([["M44,124 C70,124 96,110 150,104", 3], ["M98,112 L98,94", 2.4], ["M176,112 C186,112 194,112 200,114", 2.6], ["M208,124 C238,126 262,132 292,132", 3.2]], "sen")
  + SOMA(98, 88, 8, "a-neu", 1) + SOMA(168, 106, 8, "a-neu", 2) + SOMA(206, 120, 9, "a-neu", 3)
  + P("M44,124 l-6,-7 M44,124 l-7,2 M44,124 l-3,-9", "a-rec-l")
  + P(blob(320, 132, 32, 15, 10, 0.04), "a-mu") + P("M296,126 H344 M294,132 H346 M296,138 H344", "a-str") + P("M288,132 H272 M352,132 H356", "a-l2")
  + FL("M66,140 C92,140 112,128 132,122", "fl-sen", "fl-sen") + FL("M228,142 C252,146 268,150 284,150", "fl-mot", "fl-mot")
  + INFC("M44,124 C70,124 96,110 150,104 C162,104 168,106 176,112 C186,112 194,112 206,120 C238,126 262,132 292,132", ' data-cyc="3600" data-t="2400"')
  + T(84, 182, "neurone sensitif", "ts tb") + T(84, 197, "afférent", "ts tm") + T(180, 172, "interneurone", "ts tb") + T(276, 182, "neurone moteur", "ts tb") + T(276, 197, "efférent", "ts tm"), "Trois fonctions du système nerveux") };

S.organisation = { o: ["partout"], l: "Les divisions du système nerveux.",
svg: svg(360, 300, BT(180, 26, 176, ["Système nerveux"])
  + P("M180,40 V54 H84 V64 M180,54 H268 V64", "a-l2") + P("M268,120 V136 M64,150 V136 H300 V150 M182,136 V150", "a-l2") + P("M182,226 V238 H122 V248 M182,238 H248 V248", "a-l2")
  + BT(84, 92, 140, ["SNC", "encéphale", "moelle épinière"], "snc") + BT(268, 92, 164, ["SNP", "nerfs, ganglions,", "récepteurs, plexus"])
  + BT(64, 188, 118, ["Somatique", "volontaire", "muscles", "squelettiques"]) + BT(182, 188, 112, ["Autonome", "involontaire", "cœur, muscles", "lisses, glandes"]) + BT(300, 188, 112, ["Entérique", "involontaire", "tube digestif"])
  + BT(122, 272, 104, ["Sympathique", "urgence"]) + BT(248, 272, 132, ["Parasympathique", "repos, digestion"]), "Divisions du système nerveux") };

/* ================================================================ cellules */
const NEURONE = (ox, oy) => {
  const x = (v) => ox + v, y = (v) => oy + v;
  return TUBES([[`M${x(62)},${y(88)} C${x(52)},${y(74)} ${x(42)},${y(64)} ${x(28)},${y(56)}`, 6], [`M${x(44)},${y(66)} C${x(40)},${y(54)} ${x(42)},${y(44)} ${x(48)},${y(34)}`, 3], [`M${x(34)},${y(60)} C${x(24)},${y(52)} ${x(16)},${y(50)} ${x(8)},${y(52)}`, 2.6],
    [`M${x(60)},${y(112)} C${x(46)},${y(120)} ${x(34)},${y(128)} ${x(20)},${y(134)}`, 6], [`M${x(36)},${y(126)} C${x(30)},${y(138)} ${x(30)},${y(150)} ${x(34)},${y(160)}`, 3], [`M${x(28)},${y(130)} C${x(18)},${y(126)} ${x(10)},${y(126)} ${x(4)},${y(130)}`, 2.4],
    [`M${x(74)},${y(84)} C${x(74)},${y(68)} ${x(78)},${y(54)} ${x(84)},${y(42)}`, 5], [`M${x(78)},${y(58)} C${x(86)},${y(50)} ${x(94)},${y(46)} ${x(102)},${y(46)}`, 2.6], [`M${x(82)},${y(48)} C${x(86)},${y(38)} ${x(88)},${y(30)} ${x(92)},${y(22)}`, 2.4],
    [`M${x(74)},${y(124)} C${x(74)},${y(140)} ${x(78)},${y(152)} ${x(84)},${y(164)}`, 5]])
    + P(`M${x(96)},${y(93)} C${x(104)},${y(99)} ${x(110)},${y(101)} ${x(116)},${y(102)} L${x(116)},${y(106)} C${x(110)},${y(107)} ${x(104)},${y(109)} ${x(96)},${y(115)} Z`, "a-neu")
    + SOMA(x(76), y(104), 23, "a-neu", 0.4)
    + TUBES([[`M${x(114)},${y(104)} H${x(298)}`, 4.4], [`M${x(296)},${y(104)} C${x(308)},${y(104)} ${x(314)},${y(92)} ${x(324)},${y(84)}`, 3], [`M${x(296)},${y(104)} H${x(332)}`, 3], [`M${x(296)},${y(104)} C${x(308)},${y(104)} ${x(314)},${y(118)} ${x(324)},${y(126)}`, 3]])
    + [128, 170, 212, 254].map((a) => RC(x(a), y(95), 34, 18, "a-my", 8) + E(x(a + 17), y(96.5), 7, 2.4, "a-noy") + P(`M${x(a + 4)},${y(99)} H${x(a + 30)}`, "mn-reflet mn-o", "stroke:#fff;stroke-width:2;opacity:.7")).join("")
    + [[326, 82], [334, 104], [326, 128]].map(([a, b]) => C(x(a), y(b), 6, "a-bout")).join("");
};
S.neurone = { o: ["nerf"], l: "Le neurone : les dendrites reçoivent, le corps cellulaire entretient, l'axone conduit le PA jusqu'aux boutons terminaux.",
svg: svg(360, 214, NEURONE(0, 0)
  + INF(116, 104, "saut:0:46:4", ' data-cyc="3400" data-t="1500"')
  + T(6, 24, "Dendrites", "tb ts2", "start") + T(6, 39, "reçoivent", "ts tm", "start")
  + L(110, 99, 112, 70) + T(104, 52, "Zone gâchette", "tb ts2", "start") + T(104, 68, "naissance du PA", "ts tm", "start")
  + L(250, 95, 262, 74) + T(268, 66, "Nœud de Ranvier", "tb ts2")
  + L(187, 113, 178, 130) + T(172, 144, "Gaine de myéline", "tb ts2")
  + L(286, 107, 276, 130) + T(272, 144, "Axone", "tb ts2")
  + T(356, 152, "Boutons", "tb ts2", "end") + T(356, 168, "terminaux", "tb ts2", "end")
  + L(92, 120, 112, 168) + T(116, 180, "Corps cellulaire", "tb ts2", "start") + T(116, 195, "noyau, organites", "ts tm", "start")
  + FL("M246,190 H342", "fl-i", "fl-i") + T(294, 207, "sens de l'influx", "ts tm"), "Structure d'un neurone") };

const MINI_TERM = (x, y, dir) => TUBES([[`M${x},${y} l${8 * dir},-6`, 2], [`M${x},${y} l${9 * dir},0`, 2], [`M${x},${y} l${8 * dir},6`, 2]]);
S["formes-neurones"] = { o: ["partout"], l: "Trois formes de neurones selon le nombre de prolongements.",
svg: svg(360, 206,
  TUBES([["M60,60 L60,134", 3.4], ["M60,52 C50,40 44,34 34,30", 3], ["M60,52 C70,40 76,34 88,32", 3], ["M52,62 C40,62 32,66 24,74", 2.6], ["M68,62 C80,64 88,70 96,78", 2.6], ["M42,36 l-4,-10", 2], ["M80,34 l6,-8", 2]]) + SOMA(60, 58, 13, "a-neu", 2) + MINI_TERM(60, 134, 1) + MINI_TERM(60, 134, -1)
  + TUBES([["M180,36 L180,140", 3], ["M180,40 l-10,-12", 2.2], ["M180,40 l10,-12", 2.2], ["M180,40 l0,-14", 2.2]]) + P(blob(180, 88, 10, 15, 7, 0.05), "a-neu") + NOY(180, 88, 4.5) + MINI_TERM(180, 140, 1) + MINI_TERM(180, 140, -1)
  + TUBES([["M248,110 L350,110", 3], ["M300,110 L300,80", 2.6], ["M248,110 l-8,-8", 2], ["M248,110 l-10,2", 2], ["M248,110 l-6,9", 2]]) + SOMA(300, 70, 12, "a-neu", 3) + MINI_TERM(350, 110, 1)
  + T(60, 170, "Multipolaire", "tb ts2") + T(60, 186, "SNC, motoneurones", "ts tm") + T(180, 170, "Bipolaire", "tb ts2") + T(180, 186, "rétine, oreille", "ts tm") + T(180, 200, "interne, olfaction", "ts tm")
  + T(300, 170, "Unipolaire", "tb ts2") + T(298, 186, "sensitifs, ganglions", "ts tm") + T(298, 200, "spinaux et crâniens", "ts tm")
  + T(300, 140, "dendrites", "ts tm", "end") + L(256, 126, 248, 116), "Formes des neurones") };

const etoile = (cx, cy, l) => TUBES(l.map(([a, r, w]) => [`M${cx},${cy} L${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`, w || 3]));
S.glie = { o: ["encephale", "nerf"], l: "Six gliocytes : quatre dans le SNC, deux dans le SNP.",
svg: svg(360, 322,
  /* astrocyte et capillaire */
  RC(14, 96, 92, 16, "a-cap", 8) + etoile(60, 58, [[-2.6, 30], [-1.6, 28], [-0.5, 30], [0.4, 26], [2.6, 26], [1.2, 34, 3.4], [1.9, 34, 3.4]]) + E(46, 94, 7, 3, "a-pied") + E(73, 94, 7, 3, "a-pied") + P(blob(60, 58, 10, 9, 7, 0.12), "a-glie") + NOY(60, 58, 4)
  + T(60, 132, "Astrocyte", "tb ts2") + T(60, 147, "SNC · BHE, soutien", "ts tm")
  /* oligodendrocyte */
  + TUBES([["M150,32 H210", 2.6], ["M150,96 H210", 2.6], ["M206,64 H240", 2.6]]) + RC(160, 25, 34, 14, "a-my", 6) + RC(158, 89, 34, 14, "a-my", 6) + RC(210, 57, 26, 14, "a-my", 6)
  + etoile(178, 64, [[-1.6, 24, 2.4], [1.6, 24, 2.4], [0, 32, 2.4]]) + P(blob(178, 64, 10, 9, 7, 0.1, 1), "a-glie") + NOY(178, 64, 4)
  + T(180, 132, "Oligodendrocyte", "tb ts2") + T(180, 147, "SNC · myéline", "ts tm")
  /* microglie */
  + etoile(300, 62, [[-2.4, 22, 2], [-1.2, 26, 2], [0, 24, 2], [1, 22, 2], [2.2, 26, 2], [3, 20, 2]]) + etoile(300, 62, [[-1.2, 0, 1]]) + P(blob(300, 62, 9, 6, 7, 0.12, 2), "a-glie") + NOY(300, 62, 3.2) + C(326, 82, 3.4, "a-debris")
  + T(300, 132, "Microglie", "tb ts2") + T(300, 147, "SNC · phagocytose", "ts tm")
  /* épendymocytes */
  + RC(6, 238, 108, 26, "a-lcr", 4) + T(60, 256, "LCR", "ts tm") + [0, 1, 2, 3].map((i) => RC(14 + i * 23, 196, 22, 40, "a-glie", 4) + NOY(25 + i * 23, 212, 3.6) + P(`M${18 + i * 23},236 l-2,7 M${25 + i * 23},236 l0,8 M${32 + i * 23},236 l2,7`, "a-cil")).join("")
  + T(60, 284, "Épendymocytes", "tb ts2") + T(60, 299, "SNC · ventricules,", "ts tm") + T(60, 313, "production du LCR", "ts tm")
  /* cellules satellites */
  + SOMA(180, 226, 19, "a-neu", 1) + [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * 2 * Math.PI + 0.3; return E(f(180 + 25 * Math.cos(a)), f(226 + 25 * Math.sin(a)), 9, 3.6, "a-glie", f((a * 180) / Math.PI + 90)); }).join("")
  + T(180, 284, "Cellules satellites", "tb ts2") + T(180, 299, "SNP · ganglions", "ts tm")
  /* neurolemmocyte */
  + TUBES([["M250,220 H350", 3]]) + RC(268, 210, 64, 20, "a-my", 9) + P("M284,210 C290,200 306,200 312,210", "a-glie") + E(298, 205, 6, 2.6, "a-noy")
  + C(300, 252, 9, "a-my") + C(300, 252, 6, "a-my") + C(300, 252, 3.2, "a-tube-c") + L(318, 206, 334, 190) + T(338, 186, "neurolemme", "ts tm", "end")
  + T(300, 284, "Neurolemmocyte", "tb ts2") + T(300, 299, "SNP · myéline,", "ts tm") + T(300, 313, "régénération", "ts tm")
  + L(6, 172, 354, 172, "a-sep"), "Les six gliocytes") };

const COUPE_MY = (x, y, r) => C(x, y, r + 7, "a-my") + C(x, y, r + 4.5, "a-my-l") + C(x, y, r + 2, "a-my-l") + C(x, y, r, "a-tube-c");
S.myelinisation = { o: ["encephale", "nerf"], l: "Neurolemmocyte (SNP) : un segment d'un seul axone. Oligodendrocyte (SNC) : plusieurs axones à la fois.",
svg: svg(360, 226, T(90, 20, "SNP · neurolemmocyte", "tb ts2") + T(270, 20, "SNC · oligodendrocyte", "tb ts2") + L(180, 30, 180, 206, "a-sep")
  + C(90, 92, 34, "a-glie") + P("M90,58 C120,58 124,96 112,112 C102,124 82,124 72,114 C62,104 64,84 76,76 C88,68 104,76 104,90 C104,100 96,106 88,104", "a-spire") + COUPE_MY(90, 92, 9) + E(90, 60, 11, 5, "a-noy")
  + L(100, 58, 132, 44) + T(134, 42, "neurolemme", "ts tm", "start") + L(115, 100, 140, 108) + T(142, 112, "myéline", "ts tm", "start")
  + TUBES([["M22,166 H158", 3]]) + RC(34, 157, 50, 18, "a-my", 8) + RC(92, 157, 50, 18, "a-my", 8) + L(88, 176, 88, 186) + T(88, 198, "nœud de Ranvier", "ts tm")
  + etoile(270, 112, [[-2.4, 50, 2.6], [-0.75, 50, 2.6], [2.35, 50, 2.6], [0.8, 50, 2.6]]) + P(blob(270, 112, 13, 11, 7, 0.1, 2), "a-glie") + NOY(270, 112, 5)
  + [[-2.4], [-0.75], [2.35], [0.8]].map(([a]) => COUPE_MY(f(270 + 58 * Math.cos(a)), f(112 + 58 * Math.sin(a)), 6)).join("")
  + T(270, 204, "jusqu'à 15 axones,", "ts tm") + T(270, 219, "un segment de chacun", "ts tm") + T(90, 219, "un segment d'un seul axone", "ts tm"), "Deux cellules myélinisantes") };

S["sb-sg"] = { o: ["encephale", "moelle"], l: "Substance grise et substance blanche : position inversée entre moelle et encéphale.",
svg: svg(360, 214, T(90, 20, "Moelle épinière", "tb ts2") + T(270, 20, "Encéphale (coupe)", "tb ts2")
  + MOELLE(90, 96, 1.15)
  + P(onde(270, 102, 74, 66, 0.07, 9), "a-sg") + P(onde(270, 102, 62, 54, 0.07, 9), "a-sb") + P("M270,40 V164", "a-l2")
  + P(blob(248, 114, 12, 9, 7, 0.12), "a-sg") + P(blob(292, 114, 12, 9, 7, 0.12, 2), "a-sg") + P(blob(256, 88, 7, 6, 7, 0.1, 1), "a-sg") + P(blob(284, 88, 7, 6, 7, 0.1, 3), "a-sg")
  + L(104, 92, 150, 70) + T(152, 66, "SG", "tb ts2", "start") + L(156, 104, 162, 104) + T(152, 124, "SB", "tb ts2", "start") + L(146, 116, 156, 118)
  + L(330, 52, 346, 40) + T(350, 36, "SG", "tb ts2", "end") + L(320, 104, 340, 112) + T(350, 126, "SB", "tb ts2", "end")
  + T(90, 184, "SG au centre, en H", "ts tm") + T(90, 199, "SB autour", "ts tm") + T(270, 184, "SG en surface (cortex)", "ts tm") + T(270, 199, "et en îlots ; SB au centre", "ts tm"), "Substances grise et blanche") };

/* ================================================================= signaux */
S.canaux = { o: ["nerf"], l: "Quatre types de canaux ioniques et le phénomène électrique de chacun.",
svg: svg(360, 258, T(8, 100, "extérieur", "ts tm", "start") + T(8, 172, "cytoplasme", "ts tm", "start")
  + BICOUCHE(0, 360, 126, [[33, 67], [123, 157], [213, 247], [303, 337]])
  + [[50, "Canal", "de fuite"], [140, "Voltage-", "dépendant"], [230, "Ligand-", "dépendant"], [320, "Mécano-", "sensible"]].map(([x, a, b]) => T(x, 24, a, "tb ts2") + T(x, 39, b, "tb ts2")).join("")
  + CANAL(50, 126, false) + P("M44,104 l6,-8 l6,8", "a-l2") + ION(50, 150, "k") + FL("M62,150 C70,140 70,112 62,96", "fl-k", "fl-k")
  + CANAL(140, 126, false) + T(128, 116, "+", "tb ts2 tk") + T(152, 116, "+", "tb ts2 tk") + T(128, 145, "−", "tb ts2 tk") + T(152, 145, "−", "tb ts2 tk") + ION(140, 88, "na") + FL("M140,99 V150", "fl-na", "fl-na")
  + CANAL(230, 126, false) + P("M222,107 l8,-10 l8,10 Z", "a-ligand") + ION(212, 84, "na") + FL("M230,100 V150", "fl-na", "fl-na")
  + CANAL(320, 126, false) + FL("M306,98 H290", "fl", "fl") + FL("M334,98 H350", "fl", "fl") + ION(320, 84, "na") + FL("M320,100 V150", "fl-na", "fl-na")
  + [[50, "ouverture", "au hasard"], [140, "variation du", "potentiel"], [230, "fixation", "d'un ligand"], [320, "étirement,", "pression"]].map(([x, a, b]) => T(x, 194, a, "ts tm") + T(x, 208, b, "ts tm")).join("")
  + [[50, "repos"], [140, "PA"], [230, "PG"], [320, "PG"]].map(([x, t]) => RC(x - 30, 222, 60, 26, "a-puce", 13) + T(x, 240, t, "tb ts2")).join(""), "Quatre canaux ioniques") };

S.repos = { o: ["nerf"], l: "Potentiel de repos : une fine couche de charges positives dehors, négatives dedans, contre la membrane (−70 mV).",
svg: svg(360, 268, RC(10, 14, 92, 44, "a-box", 10) + T(56, 44, "−70 mV", "tb") + P("M56,58 V176", "a-elec") + C(56, 178, 3, "a-elec-p") + P("M84,58 V82", "a-elec") + C(84, 84, 3, "a-elec-p")
  + T(352, 26, "Liquide extracellulaire", "tb ts2", "end") + T(352, 41, "riche en Na⁺ et Cl⁻", "ts tm", "end")
  + ION(140, 64, "na") + ION(184, 48, "na") + ION(226, 70, "na") + ION(116, 86, "cl") + ION(206, 92, "na") + ION(160, 98, "cl")
  + [112, 126, 140, 154, 168, 182, 196, 210].map((x) => T(x, 122, "+", "tb ts2 tk")).join("")
  + BICOUCHE(0, 360, 138, [[232, 268], [292, 330]])
  + [112, 126, 140, 154, 168, 182, 196, 210].map((x) => T(x, 166, "−", "tb ts2 tc")).join("")
  + CANAL(250, 138, false) + ION(250, 176, "k") + FL("M262,170 C272,160 272,120 262,108", "fl-k", "fl-k") + T(250, 100, "fuite K⁺", "ts tm")
  + RC(292, 120, 38, 36, "a-pompe", 10) + T(311, 142, "ATP", "bt ts tb")
  + ION(300, 92, "na") + ION(322, 82, "na") + ION(340, 100, "na") + FL("M311,118 V106", "fl-na", "fl-na")
  + ION(300, 184, "k") + ION(324, 188, "k") + FL("M311,158 V172", "fl-k", "fl-k") + T(356, 218, "pompe Na⁺/K⁺", "ts tm", "end") + T(356, 232, "3 Na⁺ dehors, 2 K⁺ dedans", "ts tm", "end")
  + ION(110, 210, "k") + ION(150, 196, "an") + ION(190, 214, "k") + ION(132, 236, "an") + ION(214, 194, "k") + ION(176, 240, "k")
  + T(8, 258, "Cytoplasme : riche en K⁺ et en anions protéiques (A⁻)", "ts tm", "start"), "Potentiel de repos") };

/* courbe du PA : y = 66 − v (mV), temps de x = 46 à 340 */
const PA_SEG = ["M90,136 C98,136 104,128 110,121", "M110,121 C116,96 124,40 136,36", "M136,36 C146,40 156,100 170,136", "M170,136 C176,152 184,156 194,156", "M194,156 C214,156 232,138 252,136 H340"];
S["pa-etapes"] = { o: ["nerf"], l: "Le potentiel d'action pas à pas : courbe et état des canaux.",
pas: [
  ["Le seuil", "Un stimulus dépolarise la membrane (potentiel gradué). Si la dépolarisation atteint le <b>seuil d'excitation, environ −55 mV</b>, à la zone gâchette, le PA se déclenche ; sinon, rien : loi du <b>tout ou rien</b>."],
  ["Dépolarisation", "Les <b>canaux Na⁺ voltage-dépendants</b> s'ouvrent : le Na⁺, plus concentré dehors et attiré par l'intérieur négatif, entre. Chaque entrée ouvre les canaux voisins (rétroactivation) : <b>de −55 à +30 mV</b>."],
  ["Repolarisation", "Vers +30 mV, les canaux Na⁺ s'<b>inactivent</b> ; les canaux K⁺ voltage-dépendants, plus lents, s'ouvrent : le <b>K⁺ sort</b> et le potentiel redescend vers −70 mV."],
  ["Post-hyperpolarisation", "Les canaux K⁺ restent ouverts un peu trop longtemps : la sortie de K⁺ se poursuit jusqu'à environ <b>−90 mV</b>."],
  ["Retour au repos", "Le potentiel revient à <b>−70 mV</b> : le cours l'attribue aux pompes Na⁺/K⁺, le livre à la fermeture des canaux K⁺ (voir « À vérifier »). Pendant le PA, la <b>période réfractaire</b> empêche d'en déclencher un autre. Durée totale : environ 1 ms."]
],
svg: svg(360, 320, T(40, 18, "mV", "ts tm", "end") + L(46, 24, 46, 166, "a-axe") + L(46, 166, 344, 166, "a-axe") + T(342, 182, "temps", "ts tm", "end")
  + [[30, "+30"], [0, "0"], [-70, "−70"], [-90, "−90"]].map(([v, t]) => T(40, 70 - v, t, "ts tm", "end") + L(42, 66 - v, 46, 66 - v, "a-axe")).join("")
  + L(46, 121, 344, 121, "a-seuil") + T(40, 125, "−55", "ts tc", "end") + T(342, 115, "seuil", "ts tc", "end") + L(46, 66, 344, 66, "a-zero")
  + P("M46,136 H90", "a-pa") + PA_SEG.map((d) => P(d, "a-pa")).join("") + PA_SEG.map((d, i) => `<g data-seul="${i + 1}">${P(d, "a-pa-on")}</g>`).join("")
  + NUM(96, 108, 1, "1") + NUM(110, 64, 2, "2") + NUM(164, 72, 3, "3") + NUM(184, 176, 4, "4") + NUM(234, 124, 5, "5")
  /* membrane */
  + T(10, 220, "extérieur", "ts tm", "start") + T(10, 284, "cytoplasme", "ts tm", "start")
  + BICOUCHE(0, 360, 252, [[100, 140], [220, 260]])
  + `<g data-seul="1 5">${CANAL(120, 252, true)}</g><g data-seul="2">${CANAL(120, 252, false, "ouvert")}${ION(120, 212, "na")}${ION(100, 216, "na")}${FL("M120,224 V278", "fl-na", "fl-na")}</g><g data-seul="3 4">${CANAL(120, 252, false)}${C(120, 271, 6, "a-boule")}${P("M120,265 V258", "a-l2")}</g>`
  + `<g data-seul="1 2 5">${CANAL(240, 252, true)}</g><g data-seul="3 4">${CANAL(240, 252, false, "ouvert")}${ION(240, 292, "k")}${ION(262, 288, "k")}${FL("M240,282 V226", "fl-k", "fl-k")}</g>`
  + T(120, 314, "canal Na⁺", "ts tb") + T(240, 314, "canal K⁺", "ts tb")
  + `<g data-seul="1 5">${T(120, 220, "fermé", "ts tm")}</g><g data-seul="3 4">${T(120, 220, "inactivé", "ts tm")}</g><g data-seul="1 2 5">${T(240, 220, "fermé", "ts tm")}</g>`
  + `<g data-seul="5">${RC(310, 236, 34, 32, "a-pompe", 9)}${T(327, 256, "ATP", "bt ts tb")}${T(327, 314, "pompe", "ts tm")}</g>`, "Étapes du potentiel d'action") };

/* conduction : nœuds tous les 42 px de x = 40 à 334 */
const NOEUDS = [40, 82, 124, 166, 208, 250, 292, 334];
S.conduction = { o: ["nerf"], l: "Même distance, même départ : l'influx de l'axone myélinisé saute de nœud en nœud et arrive bien avant.",
svg: svg(360, 236, T(14, 22, "Axone myélinisé : conduction saltatoire", "tb ts2", "start") + T(14, 38, "le PA saute de nœud de Ranvier en nœud de Ranvier", "ts tm", "start")
  + TUBES([["M14,74 H350", 5]]) + NOEUDS.slice(0, -1).map((x) => RC(x + 5, 64, 32, 20, "a-my", 9)).join("")
  + NOEUDS.map((x, i) => `<g transform="translate(${x} 74)"><g class="a-flash" data-mv="flash:${i}:${NOEUDS.length - 1}" data-cyc="5200" data-t="1400"><circle r="7"/></g></g>`).join("")
  + NOEUDS.slice(0, -1).map((x) => P(`M${x},62 C${x + 10},46 ${x + 32},46 ${x + 42},62`, "a-saut")).join("")
  + INF(40, 74, "saut:0:42:7", ' data-cyc="5200" data-t="1400"')
  + L(82, 86, 92, 104) + T(96, 112, "nœud de Ranvier", "ts tm", "start") + L(232, 85, 232, 98) + T(232, 112, "myéline", "ts tm")
  + T(14, 146, "Axone amyélinisé : conduction continue", "tb ts2", "start") + T(14, 162, "le PA avance de proche en proche, plus lentement", "ts tm", "start")
  + TUBES([["M14,196 H350", 5]]) + INF(40, 196, "ligne:0:294", ' data-cyc="5200" data-t="4600"')
  + L(334, 50, 334, 214, "a-arrivee") + T(334, 230, "arrivée", "ts tm"), "Conductions saltatoire et continue") };

/* ================================================================= synapse */
const BOUTON = "M166,0 V34 C166,56 118,66 110,104 C104,136 122,160 150,166 H210 C238,160 256,136 250,104 C242,66 194,56 194,34 V0 Z";
const VES = [[138, 118], [160, 96], [186, 120], [208, 100], [226, 128], [168, 142], [198, 146]];
S.synapse = { o: ["partout"], l: "La synapse chimique en cinq étapes.",
pas: [
  ["Le PA arrive", "Le potentiel d'action parcourt l'axone jusqu'au <b>bouton terminal</b>."],
  ["Entrée de Ca²⁺", "La dépolarisation ouvre les <b>canaux Ca²⁺ voltage-dépendants</b> : le Ca²⁺ entre et déclenche l'<b>exocytose</b> des vésicules synaptiques."],
  ["Libération et diffusion", "Le <b>neurotransmetteur</b> est libéré dans la <b>fente synaptique</b> (20 à 50 nm) et la traverse par diffusion."],
  ["Fixation sur les récepteurs", "Le neurotransmetteur se fixe sur les <b>récepteurs</b> (canaux ligand-dépendants) de la membrane postsynaptique : ils s'ouvrent, des ions passent. Dépolarisation : <b>PPSE</b> ; hyperpolarisation : <b>PPSI</b>."],
  ["Élimination", "Le signal cesse quand le neurotransmetteur quitte la fente : <b>diffusion</b>, <b>dégradation enzymatique</b> (acétylcholinestérase pour l'ACh) ou <b>recapture</b> par le neurone ou un gliocyte."]
],
svg: svg(360, 316, `<g data-on="1 2 3 5">${P(BOUTON, "a-neu")}</g>` + `<g data-on="4">${P("M70,316 C76,250 98,198 142,194 H218 C262,198 284,250 290,316 Z", "a-neu2")}</g>`
  + VES.map(([x, y], i) => `<g${i === 5 ? ' data-seul="1"' : ""}>${C(x, y, 9.5, "a-ves")}${C(x - 3, y - 2, 1.9, "a-nt")}${C(x + 3, y - 1, 1.9, "a-nt")}${C(x, y + 3.5, 1.9, "a-nt")}</g>`).join("")
  + `<g data-seul="2 3 4 5">${P("M156,166 C156,154 180,154 180,166", "a-ves")}</g>`
  + `<g data-on="2">${CANAL(132, 157, false)}${CANAL(228, 157, false)}</g>`
  + [150, 180, 210].map((x) => `<g data-on="4">${RC(x - 11, 186, 9, 16, "a-prot", 3)}${RC(x + 2, 186, 9, 16, "a-prot", 3)}</g>`).join("")
  + `<g data-seul="1">${INFC("M180,0 V70", ' data-cyc="1600" data-t="1200"')}${T(206, 26, "PA", "tb tc", "start")}</g>`
  + `<g data-seul="2">${ION(118, 182, "ca")}${ION(244, 182, "ca")}${FL("M132,176 V150", "fl-ca", "fl-ca")}${FL("M228,176 V150", "fl-ca", "fl-ca")}${FL("M168,136 C168,148 168,152 168,158", "fl", "fl")}</g>`
  + `<g data-seul="3">${[[160, 172], [170, 178], [182, 174], [192, 180], [200, 172], [176, 182]].map(([x, y]) => C(x, y, 2.2, "a-nt")).join("")}${FL("M190,170 L196,176", "fl", "fl")}</g>`
  + `<g data-seul="4">${[[146, 186], [176, 186], [206, 186], [160, 178], [192, 178]].map(([x, y]) => C(x, y, 2.2, "a-nt")).join("")}${ION(150, 230, "na")}${ION(210, 230, "na")}${FL("M150,208 V218", "fl-na", "fl-na")}${FL("M210,208 V218", "fl-na", "fl-na")}${T(180, 264, "PPSE ou PPSI", "tb tc")}</g>`
  + `<g data-seul="5">${C(150, 178, 2.2, "a-nt")}${C(210, 180, 2.2, "a-nt")}${FL("M212,176 C226,168 236,150 232,132", "fl", "fl")}${T(252, 120, "recapture", "ts tb", "start")}${FL("M146,178 C132,180 118,184 104,186", "fl", "fl")}${T(100, 190, "diffusion", "ts tb", "end")}${P("M174,176 l6,6 m0,-6 l-6,6", "a-ciseaux")}${T(180, 216, "dégradation", "ts tb")}</g>`
  + L(112, 96, 92, 84) + T(88, 76, "Bouton", "tb ts2", "end") + T(88, 91, "terminal", "tb ts2", "end")
  + L(218, 98, 266, 72) + T(270, 66, "Vésicule", "tb ts2", "start") + T(270, 81, "synaptique", "tb ts2", "start")
  + L(242, 160, 270, 150) + T(274, 146, "Canal Ca²⁺", "tb ts2", "start")
  + `<g data-seul="1 2 3 4">${L(140, 180, 92, 188)}${T(88, 182, "Fente", "tb ts2", "end")}${T(88, 197, "synaptique", "tb ts2", "end")}</g>`
  + L(218, 196, 270, 212) + T(274, 210, "Récepteurs", "tb ts2", "start")
  + T(180, 296, "neurone postsynaptique", "ts tm"), "Transmission synaptique en cinq étapes") };

/* sommation : trois petites courbes de potentiel à la zone gâchette ; repos y = 150, seuil y = 120 */
const PANNEAU = (x0, titre, sous, d, boutons, pa) => T(x0 + 56, 22, titre, "tb ts2") + T(x0 + 56, 37, sous, "ts tm")
  + boutons.map(([k, i]) => `<g class="a-syn-${k}">${C(x0 + 14 + i * 22, 62, 8, "a-bouton-s")}${T(x0 + 14 + i * 22, 66, k === "e" ? "+" : "−", "bt tb ts")}</g>`).join("")
  + L(x0 + 4, 120, x0 + 108, 120, "a-seuil") + L(x0 + 4, 150, x0 + 108, 150, "a-zero") + P(d, pa ? "a-pa-on" : "a-pa");
S.sommation = { o: ["partout"], l: "Sommation à la zone gâchette : le neurone fait la somme des PPSE et des PPSI.",
svg: svg(360, 214, PANNEAU(4, "Un PPSE", "sous le seuil", "M8,150 H30 C38,150 42,130 50,130 C58,130 64,150 76,150 H108", [["e", 0]])
  + PANNEAU(124, "Deux PPSE", "sommation : PA", "M128,150 H146 C152,150 156,124 162,120 C164,100 168,52 172,50 C176,54 180,140 186,158 C190,164 196,152 204,150 H228", [["e", 0], ["e", 1]], true)
  + PANNEAU(244, "PPSE + PPSI", "ils s'annulent", "M248,150 H268 C274,150 276,140 282,141 C288,142 290,160 298,160 C306,160 310,150 318,150 H348", [["e", 0], ["i", 1]])
  + T(110, 124, "seuil", "ts tc", "end") + T(110, 164, "repos", "ts tm", "end")
  + T(180, 190, "Sommation spatiale : plusieurs boutons en même temps.", "ts tm") + T(180, 206, "Temporelle : un même bouton plusieurs fois de suite.", "ts tm"), "Sommation des potentiels postsynaptiques") };

const RN = (x, y) => C(x, y, 7, "a-neu");
S.reseaux = { o: ["encephale"], l: "Quatre réseaux neuronaux.",
svg: svg(360, 272, T(90, 18, "Divergent", "tb ts2") + T(270, 18, "Convergent", "tb ts2") + T(90, 152, "Réverbérant", "tb ts2") + T(270, 152, "Parallèle à post-décharge", "tb ts2")
  + FL("M38,80 L82,48", "fl") + FL("M38,80 L82,80", "fl") + FL("M38,80 L82,112", "fl") + FL("M98,48 L140,36", "fl") + FL("M98,48 L140,60", "fl") + FL("M98,112 L140,100", "fl") + FL("M98,112 L140,124", "fl") + FL("M98,80 L140,80", "fl")
  + RN(30, 80) + RN(90, 48) + RN(90, 80) + RN(90, 112) + RN(148, 36) + RN(148, 60) + RN(148, 80) + RN(148, 100) + RN(148, 124)
  + FL("M218,44 L314,78", "fl") + FL("M218,80 L312,80", "fl") + FL("M218,116 L314,84", "fl") + RN(210, 44) + RN(210, 80) + RN(210, 116) + RN(322, 80) + T(356, 130, "un seul neurone", "ts tm", "end")
  + FL("M38,206 H76", "fl") + FL("M98,206 H136", "fl") + FL("M148,214 C150,250 40,250 32,218", "fl-i", "fl-i") + RN(30, 206) + RN(90, 206) + RN(150, 206) + T(90, 262, "boucle : respiration, mémoire", "ts tm")
  + FL("M218,206 C240,206 250,176 270,176 C290,176 300,200 316,204", "fl") + FL("M218,206 H312", "fl") + FL("M218,206 C240,206 250,240 270,240 C290,240 300,214 316,210", "fl")
  + RN(210, 206) + RN(258, 176) + RN(286, 180) + RN(270, 240) + RN(322, 206) + T(270, 262, "délais différents : calcul", "ts tm"), "Réseaux neuronaux") };

/* ================================================================== moelle */
const ANG = (cx, cy, r, a) => [f(cx + r * Math.cos((a * Math.PI) / 180)), f(cy + r * Math.sin((a * Math.PI) / 180))];
/* Coupe transversale d'une vertèbre thoracique (postérieur en haut). Canal vertébral centré en (86, 112), rayon 42 :
   sa paroi antérieure est la face postérieure du corps vertébral, ses parois latérales les pédicules, sa paroi postérieure les lames.
   Sac dural (rayon 36) un peu en avant : cavité épidurale plus large en arrière. Moelle (demi-largeur 22) nettement plus petite que le sac :
   espace sous-arachnoïdien visible tout autour. Arachnoïde accolée à la dure-mère ; pie-mère collée à la moelle, jusque dans la fissure. */
S.meninges = { o: ["moelle"], l: "Coupe transversale de la moelle dans le canal vertébral : méninges, espaces et LCR.",
svg: svg(360, 262, (() => { const d = [[86, 4], [92, 7], [95, 20], [96, 40], [98, 55], [111, 61], [123, 69], [134, 79], [150, 80], [164, 84], [168, 92], [163, 100], [149, 102], [139, 106], [140, 124], [139, 142], [133, 176]];
    const arc = lisse([...d, ...d.slice(1).reverse().map(([x, y]) => [172 - x, y])], true);
    const corps = "M36,184 C36,162 42,148 60,146 L112,146 C130,148 136,162 136,184 C136,214 116,232 86,232 C56,232 36,214 36,184 Z";
    const spong = Array.from({ length: 70 }, (_, i) => { const a = i * 2.39996, r = 4 + 36 * Math.sqrt((i + .5) / 70); const x = 86 + r * 1.2 * Math.cos(a), y = 196 + r * 0.74 * Math.sin(a); return y < 160 ? "" : E(f(x), f(y), 1.2, .8, "mn-trait", (i * 47) % 180); }).join("");
    return P(arc, "mn-os mn-ombre") + P(corps, "mn-os mn-ombre") + `<g style="stroke:none">${P(arc, "mn-os")}${P(corps, "mn-os")}</g>` + spong
      + `<path class="mn-trait" d="M43,186 C43,168 49,158 64,156 L108,156 C123,158 129,168 129,186 C129,210 112,225 86,225 C60,225 43,210 43,186 Z"/>`; })()
  + C(86, 112, 42, "a-graisse")
  + C(86, 115, 36, "a-dure") + C(86, 115, 33, "a-lcr") + C(86, 115, 33, "a-arach")
  + [-70, -20, 25, 70, 110, 160, 205, 250].map((a) => { const [x1, y1] = ANG(86, 115, 33, a), [x2, y2] = ANG(86, 116, 23, a + 8); return P(`M${x1},${y1} L${x2},${y2}`, "a-trab"); }).join("")
  + `<g transform="translate(86 116) scale(.36)"><path class="a-pie" vector-effect="non-scaling-stroke" d="${D_ME}"/><path class="a-l2" vector-effect="non-scaling-stroke" d="M0,-48 V-5"/><path class="a-sg" vector-effect="non-scaling-stroke" d="${D_H}"/><circle class="a-canal" vector-effect="non-scaling-stroke" cx="0" cy="6" r="2.4"/></g>`
  + [[120, 76, "Vertèbre", "lame"], [120, 92, "Cavité épidurale", "graisse"], [119.5, 106, "Dure-mère", ""], [119, 115, "Arachnoïde", "avasculaire"], [111.5, 124, "Espace sous-arachnoïdien", "LCR"], [102.4, 129, "Pie-mère", "collée à la moelle"], [92, 122, "Moelle épinière", ""]]
    .map(([x, y, t, s], i) => { const ly = 26 + i * 33; return L(x, y, 174, ly - 4) + T(178, ly, t, "tb ts2", "start") + (s ? T(178, ly + 15, s, "ts tm", "start") : ""); }).join("")
  + T(36, 24, "postérieur", "ts tm") + T(86, 254, "antérieur (corps vertébral)", "ts tm"), "Méninges de la moelle") };

/* colonne : vertèbres C (10 px), T (11 px), L (15 px), sacrum, coccyx ; moelle de y = 8 au cône (y = 232) */
const VERT = [...Array.from({ length: 7 }, (_, i) => [16 + i * 10, 8]), ...Array.from({ length: 12 }, (_, i) => [86 + i * 11, 9]), ...Array.from({ length: 5 }, (_, i) => [219 + i * 15, 13])];
const SORTIES = [...Array.from({ length: 8 }, (_, i) => 15 + i * 10), ...Array.from({ length: 12 }, (_, i) => 96 + i * 11), ...Array.from({ length: 5 }, (_, i) => 233 + i * 15), 302, 310, 318, 326, 333, 344];
const MOELLE_L = lisse([[146.5, 8], [146.3, 36], [144.6, 58], [144.8, 84], [146.5, 104], [146.6, 168], [144.7, 192], [145.2, 212], [150, 232], [154.8, 212], [155.3, 192], [153.4, 168], [153.5, 104], [155.2, 84], [155.4, 58], [153.7, 36], [153.5, 8]]);
S["moelle-colonne"] = { o: ["moelle", "lombaire"], l: "La moelle s'arrête au disque L1-L2 ; les racines suivantes forment la queue de cheval. 31 paires de nerfs spinaux.",
svg: svg(360, 352, VERT.map(([y, h]) => RC(128, y, 44, h, "a-os a-vert", 3)).join("") + P("M126,294 H174 L162,334 H138 Z", "a-os a-vert") + RC(144, 336, 12, 8, "a-os a-vert", 3)
  + SORTIES.map((y, i) => { const g = (s) => { const x0 = 150 + s * (i < 20 ? 4 : 2.5), y0 = i < 20 ? y - 2 : 200 + (i - 20) * 2.6; return i < 20 ? `M${x0},${y0} C${150 + s * 14},${y} ${150 + s * 24},${y + 1} ${150 + s * 34},${y + 6}` : `M${x0},${y0} C${150 + s * 4},${y - 30} ${150 + s * 9},${y - 6} ${150 + s * 34},${y + 4}`; }; return P(g(-1) + " " + g(1), i < 20 ? "a-nerf" : "a-nerf a-queue"); }).join("")
  + P(MOELLE_L + "Z", "a-snc") + P("M150,232 V340", "a-filum")
  + [[16, 86, "8 paires cervicales"], [86, 218, "12 paires thoraciques"], [219, 293, "5 paires lombaires"], [294, 334, "5 paires sacrées"], [336, 346, "1 paire coccygienne"]]
    .map(([a, b, t]) => P(`M188,${a + 1} h4 V${b - 1} h-4`, "a-acc") + T(198, (a + b) / 2 + 4, t, "ts", "start")).join("")
  + L(124, 66, 144, 70) + T(120, 62, "Renflement", "ts tb", "end") + T(120, 76, "cervical", "ts tb", "end")
  + L(124, 184, 145, 186) + T(120, 180, "Renflement", "ts tb", "end") + T(120, 194, "lombaire", "ts tb", "end")
  + L(124, 232, 148, 230) + T(120, 228, "Cône médullaire", "ts tb", "end") + T(120, 242, "disque L1-L2", "ts tm", "end")
  + L(124, 268, 142, 266) + T(120, 268, "Queue de cheval", "ts tb", "end")
  + L(124, 318, 149, 318) + T(120, 314, "Filum terminal", "ts tb", "end") + T(120, 328, "ancre au coccyx", "ts tm", "end"), "Moelle dans la colonne vertébrale") };

S["coupe-moelle"] = { o: ["moelle"], l: "Coupe de moelle : l'influx sensitif entre par la racine dorsale, la commande motrice sort par la racine ventrale.",
svg: svg(360, 262, MOELLE(122, 124, 1.15)
  + TUBES([["M168,82 C192,70 208,62 222,62", 7], ["M244,62 C262,64 274,92 288,110", 7], ["M166,168 C200,170 252,136 288,116", 7], ["M286,112 H356", 12], ["M76,82 C56,72 44,68 28,68", 7], ["M78,168 C58,170 42,162 30,154", 7]])
  + E(233, 60, 15, 12, "a-gang") + E(36, 68, 10, 8, "a-gang")
  + P("M356,104 H290 C276,96 266,66 244,62 M233,61.5 V58", "a-sen") + C(233, 54, 4.5, "a-sen-s") + P("M222,62 C206,62 188,70 160,86 C152,92 146,98 140,104", "a-sen") + FL("M330,92 H300", "fl-sen", "fl-sen")
  + C(152, 150, 5.5, "a-mot-s") + P("M156,152 C186,166 230,150 284,118 H356", "a-mot") + FL("M300,128 H330", "fl-mot", "fl-mot")
  + T(122, 18, "postérieur (dorsal)", "ts tm") + T(122, 196, "antérieur (ventral)", "ts tm")
  + L(150, 82, 172, 36) + T(176, 34, "Corne dorsale : sensitive", "tb ts", "start")
  + L(244, 52, 250, 46) + T(252, 50, "Ganglion spinal", "tb ts", "start")
  + L(292, 104, 300, 70) + T(352, 68, "Racine dorsale", "tb ts", "end")
  + L(320, 114, 324, 150) + T(352, 162, "Nerf spinal (mixte)", "tb ts", "end")
  + L(244, 140, 250, 180) + T(250, 194, "Racine ventrale", "tb ts")
  + L(142, 150, 152, 218) + T(150, 232, "Corne ventrale : motrice", "tb ts", "start")
  + L(68, 140, 30, 200) + T(8, 214, "Substance blanche", "tb ts", "start")
  + L(122, 131, 84, 240) + T(8, 250, "Canal central", "ts tm", "start"), "Coupe transversale de la moelle") };

S.voies = { o: ["encephale", "moelle"], l: "Les voies se croisent : chaque hémisphère sent et commande le côté opposé du corps.",
svg: svg(360, 336, P("M180,22 C120,14 60,30 44,62 C34,84 52,104 86,106 C120,108 150,100 176,104 Z", "a-p") + P("M184,22 C244,14 300,30 316,62 C326,84 308,104 274,106 C240,108 210,100 184,104 Z", "a-p")
  + E(162, 96, 14, 9, "a-dien") + E(198, 96, 14, 9, "a-dien") + P("M170,108 C168,130 170,150 168,170 L192,170 C190,150 192,130 190,108 Z", "a-tronc") + RC(168, 170, 24, 140, "a-snc", 10) + L(180, 14, 180, 320, "a-milieu")
  + P("M196,94 C230,86 256,64 270,46", "a-sen") + P("M198,96 C190,110 186,130 186,170 C186,220 186,262 186,276 C186,284 182,290 174,290", "a-sen") + P("M174,290 C130,291 80,290 44,296", "a-sen") + FL("M90,289 C110,290 126,290 140,290", "fl-sen", "fl-sen")
  + P("M240,40 C226,70 196,100 182,130 C180,142 181,150 180,156 C179,162 174,166 174,172 C174,200 174,240 174,262", "a-mot") + P("M174,262 C150,262 100,256 52,252", "a-mot") + FL("M120,256 C100,255 84,254 70,253", "fl-mot", "fl-mot")
  + RC(14, 244, 30, 20, "a-mu", 8) + C(44, 296, 4, "a-rec")
  + L(260, 56, 300, 126) + T(296, 140, "Cortex", "ts tb") + T(296, 154, "somesthésique", "ts tb")
  + L(238, 44, 238, 22) + T(242, 18, "Cortex moteur", "ts tb", "start")
  + L(146, 96, 94, 136) + T(92, 140, "Thalamus", "ts tb", "end")
  + [[174, 290], [198, 96], [174, 262]].map(([x, y]) => C(x, y, 3.4, "a-relais")).join("") + L(178, 162, 226, 188) + T(230, 192, "Décussation", "ts tb", "start") + T(230, 206, "pyramides du bulbe", "ts tm", "start")
  + T(14, 236, "muscle", "ts tm", "start") + T(14, 316, "récepteur cutané", "ts tm", "start")
  + RC(214, 216, 140, 98, "a-box", 10) + P("M226,234 H244", "a-sen") + T(250, 238, "sensitive", "ts tb", "start") + T(250, 252, "spino-thalamique", "ts tm", "start") + P("M226,268 H244", "a-mot") + T(250, 272, "motrice", "ts tb", "start") + T(250, 286, "pyramidale", "ts tm", "start") + C(235, 300, 3.4, "a-relais") + T(250, 304, "relais (synapse)", "ts tm", "start")
  + T(90, 330, "côté gauche du corps", "ts tm") + T(270, 330, "hémisphère droit", "ts tm"), "Croisement des voies sensitive et motrice") };

/* ================================================================ réflexes */
S["arc-reflexe"] = { o: ["nerf", "moelle"], l: "L'arc réflexe : cinq éléments, de la peau au muscle.",
pas: [
  ["Récepteur sensoriel", "Le stimulus agit sur le <b>récepteur</b> (extrémité d'un neurone sensitif ou cellule spécialisée) : un potentiel gradué naît, puis un PA s'il atteint le seuil."],
  ["Neurone sensitif", "L'influx suit le <b>neurone sensitif (afférent)</b> : nerf spinal, racine dorsale (corps cellulaire dans le ganglion spinal), jusqu'à la substance grise."],
  ["Centre d'intégration", "Une ou plusieurs régions de <b>substance grise</b> (moelle ou tronc cérébral). Une seule synapse : arc <b>monosynaptique</b> ; un ou plusieurs interneurones : arc <b>polysynaptique</b>."],
  ["Neurone moteur", "L'influx repart par le <b>neurone moteur (efférent)</b> : racine ventrale, puis nerf spinal."],
  ["Effecteur", "L'<b>effecteur</b> (muscle squelettique, lisse, cardiaque, ou glande) exécute la réponse : c'est le réflexe."]
],
svg: svg(360, 252, `<g data-on="1">${RC(6, 30, 96, 40, "a-p", 10)}${P("M6,40 C30,34 60,46 102,38", "a-l2")}${C(40, 50, 4.5, "a-rec")}</g>`
  + `<g data-on="5">${P(blob(70, 196, 52, 20, 12, 0.03), "a-mu")}${P("M26,190 H114 M22,196 H118 M26,202 H114", "a-str")}</g>`
  + `<g data-on="3">${MOELLE(276, 116, 0.95)}</g>`
  + `<g data-on="2">${P("M40,50 C80,50 150,40 216,44", "a-sen")}${E(226, 44, 12, 10, "a-gang")}${P("M226,44 V42.5", "a-sen")}${C(226, 39, 3.4, "a-sen-s")}${P("M236,44 C243,52 246,64 248,76", "a-sen")}</g>`
  + `<g data-on="3">${P("M248,76 C252,88 255,98 257,106", "a-sen")}${C(258, 110, 4.5, "a-inter")}${P("M256,114 C252,121 248,127 245,131", "a-inter-l")}</g>`
  + `<g data-on="4">${C(242, 136, 5.5, "a-mot-s")}${P("M240,141 C238,152 232,160 220,166 C190,178 150,186 112,194", "a-mot")}${P("M112,194 l-6,-5 M112,194 l-7,3", "a-mot")}</g>`
  + `<g data-seul="1">${INFC("M40,50 C80,50 150,40 216,44", ' data-cyc="2200" data-t="1600"')}</g><g data-seul="2">${INFC("M40,50 C80,50 150,40 216,44 C232,44 244,58 248,76", ' data-cyc="2600" data-t="2000"')}</g>`
  + `<g data-seul="3">${INFC("M248,76 C252,90 255,100 258,110 C252,120 248,128 242,136", ' data-cyc="1800" data-t="1200"')}</g><g data-seul="4 5">${INFC("M242,136 C238,152 232,160 220,166 C190,178 150,186 112,194", ' data-cyc="2400" data-t="1800"')}</g>`
  + NUM(40, 86, 1, "1") + T(56, 90, "Récepteur", "ts tb", "start")
  + NUM(112, 70, 2, "2") + T(128, 74, "Neurone sensitif", "ts tb", "start")
  + NUM(336, 72, 3, "3") + T(336, 56, "Intégration", "ts tb", "end")
  + NUM(222, 196, 4, "4") + T(222, 220, "Neurone moteur", "ts tb")
  + NUM(70, 236, 5, "5") + T(86, 240, "Effecteur : muscle", "ts tb", "start")
  + T(226, 26, "ganglion spinal", "ts tm") + T(276, 182, "moelle", "ts tm"), "Arc réflexe en cinq éléments") };

const JAMBE = (rot) => `<g${rot ? ` transform="rotate(${rot} 200 192)"` : ""}>${RC(182, 186, 40, 116, "a-peau-x", 20)}${RC(195, 198, 12, 100, "a-os", 6)}${P("M206,190 C210,196 210,204 206,212", "a-tendon")}</g>`;
S.myotatique = { o: ["genou", "lombaire"], l: "Le réflexe myotatique (rotulien) pas à pas.",
pas: [
  ["Percussion", "Le marteau percute le tendon rotulien : le quadriceps est <b>brièvement étiré</b>. Les <b>fuseaux neuromusculaires</b>, sensibles à la longueur du muscle, sont stimulés."],
  ["Neurone sensitif", "Les fuseaux génèrent des influx conduits par le <b>neurone sensitif</b> (corps cellulaire dans le ganglion spinal) jusqu'à la moelle, par la racine dorsale."],
  ["Une seule synapse", "Dans la <b>substance grise</b>, le neurone sensitif excite directement le <b>motoneurone</b> du quadriceps : une seule synapse, arc <b>monosynaptique</b>."],
  ["Neurone moteur", "Si l'excitation atteint le seuil, des PA naissent dans le motoneurone et partent par la racine ventrale vers le quadriceps."],
  ["Contraction", "À la <b>jonction neuromusculaire</b>, l'<b>acétylcholine</b> déclenche un PA musculaire : le quadriceps se contracte, l'étirement disparaît, la jambe s'étend."],
  ["Innervation réciproque", "Une collatérale du neurone sensitif excite un <b>interneurone inhibiteur</b> : le motoneurone des ischio-jambiers (antagonistes) est freiné, ils se relâchent. Ce volet est polysynaptique."]
],
svg: svg(360, 306, `<g data-seul="1 2 3 4">${JAMBE(0)}</g><g data-seul="5 6">${JAMBE(-34)}</g>`
  + RC(20, 156, 190, 66, "a-peau-x", 33) + P("M40,184 H186 C192,184 196,188 196,192 C196,196 192,200 186,200 H40 Z", "a-os")
  + `<g data-on="1 5">${P("M44,182 C62,158 124,154 178,168 C186,171 188,178 182,183 C140,181 82,183 44,182 Z", "a-mu")}${P("M70,170 C100,164 140,164 170,172", "a-str")}</g>`
  + `<g data-on="6">${P("M40,202 C80,216 140,218 182,206 C186,203 186,200 180,200 C140,201 80,201 40,202 Z", "a-mu a-mu2")}</g>`
  + E(203, 180, 6, 9.5, "a-os")
  + `<g data-seul="1">${P("M246,222 L230,200", "a-marteau")}${RC(220, 188, 22, 10, "a-marteau-t", 3)}${P("M250,186 C258,196 258,212 250,222", "a-l2")}</g>`
  + `<g data-on="1">${E(110, 172, 15, 4.5, "a-fuseau")}${P("M100,172 C102,168 104,176 106,172 C108,168 110,176 112,172 C114,168 116,176 118,172", "a-sen-fin")}</g>`
  + MOELLE(290, 64, 0.72)
  + `<g data-on="2 3">${P("M110,168 C114,110 170,46 238,40", "a-sen")}${E(246, 38, 10, 8, "a-gang")}${P("M246,38.5 V36.2", "a-sen")}${C(246, 33, 3, "a-sen-s")}${P("M255,40 C260,38 265,35 268,35 C266,48 263,60 262,69", "a-sen")}</g>`
  + `<g data-on="3 4 5">${C(261, 74, 4.5, "a-mot-s")}${P("M259,78 C250,104 196,120 156,146 C148,152 144,160 142,170", "a-mot")}${P("M142,170 l-5,-4 M142,170 l-1,-6", "a-mot")}</g>`
  + `<g data-on="6">${P("M265,50 C272,54 277,60 279,63", "a-sen")}${C(280, 67, 3.4, "a-inh-s")}${P("M278,70 C276,74 275,76 274,77", "a-sen")}${C(271, 80, 4.5, "a-mot-s")}${P("M270,85 C264,120 230,180 180,198 C160,204 140,206 120,206", "a-mot a-mot2")}${T(356, 138, "interneurone", "ts tb", "end")}${T(356, 152, "inhibiteur", "ts tb", "end")}${L(283, 69, 326, 126)}</g>`
  + `<g data-seul="2">${INFC("M110,168 C114,110 170,46 238,40 C250,40 262,38 268,35 C266,48 263,60 262,69", ' data-cyc="2600" data-t="2000"')}</g>`
  + `<g data-seul="4">${INFC("M261,74 C250,104 196,120 156,146 C148,152 144,160 142,170", ' data-cyc="2200" data-t="1600"')}</g>`
  + L(106, 168, 72, 108) + T(8, 96, "Fuseau", "ts tb", "start") + T(8, 110, "neuromusculaire", "ts tb", "start")
  + T(8, 136, "Quadriceps", "ts tb", "start") + T(30, 238, "Ischio-jambiers", "ts tb", "start")
  + `<g data-seul="5">${T(8, 150, "contraction", "ts tc", "start")}</g><g data-seul="6">${T(30, 252, "relâchement", "ts tc", "start")}</g>`
  + L(209, 204, 236, 250) + T(240, 262, "Tendon rotulien", "ts tb", "start")
  + T(246, 22, "ganglion spinal", "ts tm") + T(290, 116, "moelle", "ts tm"), "Réflexe myotatique") };

S.retrait = { o: ["jambes", "lombaire"], l: "Retrait de la jambe piquée (ipsilatéral) et extension de l'autre (extension croisée, controlatéral), sur plusieurs segments.",
svg: svg(360, 284, RC(166, 10, 28, 150, "a-snc", 12) + RC(174, 16, 12, 138, "a-sg", 6) + L(180, 6, 180, 166, "a-milieu") + [56, 104].map((y) => L(166, y, 194, y, "a-l2")).join("")
  + T(206, 22, "plusieurs segments", "ts tm", "start") + T(206, 36, "de moelle", "ts tm", "start")
  + RC(120, 160, 120, 26, "a-p", 13)
  + TUBES([["M140,176 C120,190 100,200 88,210", 26], ["M88,210 C100,226 112,240 120,250", 22], ["M220,176 C224,206 226,226 228,246", 26], ["M228,246 L234,264", 22]], "peau")
  + TUBES([["M138,178 C120,190 104,198 92,208", 5], ["M92,212 C102,226 110,238 116,248", 4.4], ["M220,180 C223,204 225,224 226,242", 5], ["M228,250 L232,262", 4.4]], "os") + C(90, 210, 4, "a-os") + C(227, 246, 4, "a-os")
  + P("M110,256 l6,-10 l6,10 Z", "a-punaise") + L(150, 270, 300, 270, "a-sol")
  + P("M122,252 C150,180 160,120 174,82", "a-sen") + C(178, 80, 3.5, "a-inter") + C(178, 60, 3.5, "a-inter") + C(178, 104, 3.5, "a-inter") + C(182, 82, 3.5, "a-inter")
  + P("M178,60 V104 M182,82 C186,82 190,84 190,88", "a-inter-l")
  + P("M174,64 C150,100 120,150 104,196 M174,100 C150,130 130,170 112,206", "a-mot") + P("M190,88 C206,120 218,150 226,186 M188,104 C206,140 222,170 230,206", "a-mot a-mot3")
  + T(60, 120, "Retrait", "tb ts2", "middle") + T(60, 136, "fléchisseurs", "ts tm") + T(60, 150, "ipsilatéral", "ts tm")
  + T(300, 120, "Extension", "tb ts2") + T(300, 136, "croisée", "tb ts2") + T(300, 152, "extenseurs", "ts tm") + T(300, 166, "controlatéral", "ts tm")
  + L(114, 252, 70, 232) + T(68, 228, "stimulus", "ts tm", "end") + T(68, 242, "douloureux", "ts tm", "end"), "Réflexes de retrait et d'extension croisée") };

/* =============================================================== encéphale */
S.encephale = { o: ["encephale"], l: "Coupe sagittale de l'encéphale : cerveau, diencéphale, tronc cérébral, cervelet.",
svg: svg(360, 280,
  /* cervelet : écorce plissée (folia en couches) et arbre de vie (substance blanche) */
  P("M168,172 C170,154 196,148 222,154 C244,160 250,182 242,204 C232,226 204,232 184,224 C170,218 164,198 168,172 Z", "mn-cx")
  + [0.84, 0.68, 0.52].map((k) => `<path class="mn-gyr" style="stroke-width:.8" transform="translate(${f(206 * (1 - k))} ${f(190 * (1 - k))}) scale(${k})" d="M168,172 C170,154 196,148 222,154 C244,160 250,182 242,204 C232,226 204,232 184,224 C170,218 164,198 168,172 Z"/>`).join("")
  + P("M176,190 L198,190 M196,190 C204,182 212,172 220,164 M199,190 C210,186 222,182 234,180 M199,191 C210,195 222,199 236,201 M197,192 C204,201 211,210 218,218 M209,176 l8,-2 M212,183 l6,4 M214,197 l4,-6 M210,207 l8,0", "mn-o", "stroke:var(--mn-sb1);stroke-width:2.6")
  /* tronc cérébral et moelle */
  + P("M128,134 C124,148 122,156 120,164 C108,172 108,192 122,198 C124,212 130,224 140,232 L141,276 L161,276 L162,232 C170,222 172,210 170,196 C172,180 168,158 162,138 Z", "a-tronc")
  + P("M121,166 C132,170 150,170 164,166 M122,198 C134,201 152,201 168,197", "mn-trait")
  + P("M166,176 L176,186 L168,196 Z", "mn-lcr")
  /* hémisphère : face médiale, circonvolutions */
  + P("M34,154 C14,132 12,84 36,54 C62,22 120,10 168,16 C210,22 240,50 246,92 C250,118 244,138 232,146 C216,154 198,152 184,148 C172,144 162,140 150,138 C134,138 120,150 104,158 C80,168 52,168 34,154 Z", "mn-cx mn-ombre")
  + P("M58,124 C52,76 102,44 152,44 C196,44 226,70 224,108", "mn-gyr") + [[30, 120, 58, 56, 3, 3], [76, 30, 82, 56, 3, 2, 1], [108, 22, 112, 50, 3, 2], [150, 18, 148, 46, 3, 2, 2], [184, 24, 176, 48, 3, 2], [214, 38, 198, 58, 3, 2, 1],
     [234, 70, 216, 84, 2, 2], [214, 96, 244, 120, 3, 3], [230, 136, 208, 140, 2, 1], [40, 140, 66, 132, 2, 2], [96, 150, 76, 156, 2, 1], [24, 92, 44, 104, 2, 1]]
    .map(([a, b, c, d, amp, n, ph]) => P(sinueux(a, b, c, d, amp, n, ph), "mn-gyr")).join("")
  /* corps calleux, ventricule latéral, diencéphale, hypophyse */
  + P("M66,118 C70,78 120,62 160,64 C194,66 214,84 214,106 C214,116 206,120 200,114 C196,90 178,80 156,80 C116,80 90,94 84,118 C82,128 72,128 66,118 Z", "mn-sb")
  + P("M86,118 C92,98 116,88 156,88 C180,88 194,96 198,110 C190,106 176,104 160,106 C126,108 104,114 92,126 Z", "mn-lcr", "opacity:.75")
  + E(146, 122, 22, 12, "a-dien") + P(blob(112, 140, 12, 8, 8, 0.06, 1), "a-dien2")
  + P("M106,147 C104,154 104,160 102,164", "mn-o", "stroke:var(--mn-cx-o);stroke-width:2") + E(100, 168, 7, 5, "mn-cx")
  + [[150, 70, 252, 16, "Corps calleux"], [162, 120, 252, 58, "Thalamus"], [152, 146, 252, 100, "Mésencéphale"], [232, 196, 252, 190, "Cervelet"]]
    .map(([x, y, lx, ly, t]) => L(x, y, lx, ly) + T(lx + 4, ly + 4, t, "ts tb", "start")).join("")
  + T(256, 42, "diencéphale :", "ts tm", "start") + T(256, 84, "tronc cérébral :", "ts tm", "start")
  + L(64, 40, 36, 26) + T(8, 22, "Cerveau", "tb ts2", "start")
  + [[110, 144, 100, 184, "Hypothalamus"], [100, 172, 100, 204, "Hypophyse"], [112, 184, 100, 226, "Pont"], [126, 214, 100, 248, "Bulbe"]]
    .map(([x, y, lx, ly, t]) => L(x, y, lx, ly - 4) + T(lx - 4, ly, t, "ts tb", "end")).join("")
  + L(142, 260, 136, 268) + T(132, 274, "Moelle épinière", "ts tb", "end"), "Coupe sagittale de l'encéphale") };

S.aires = { o: ["encephale"], l: "Hémisphère gauche, vue latérale : aires motrices, sensitives et du langage.",
svg: (() => {
  const CER = "M36,150 C20,110 36,60 86,40 C140,20 220,20 272,40 C312,58 334,100 324,138 C318,160 300,172 278,180 C256,190 234,200 206,202 C178,204 150,200 128,190 C114,184 108,174 112,166 C98,164 80,166 64,164 C50,162 40,158 36,150 Z";
  return svg(360, 290, `<defs><clipPath id="mn-clip-aires"><path d="${CER}"/></clipPath></defs>`
  /* tronc cérébral et cervelet, sous l'hémisphère */
  + P("M212,186 C210,210 216,226 218,252 L236,252 C236,232 240,212 238,186 Z", "a-tronc") + P("M211,206 C218,210 232,210 239,205", "mn-trait")
  + P(blob(272, 198, 46, 22, 12, 0.03), "mn-cx mn-ombre") + [190, 198, 206, 214].map((y, k) => P(sinueux(232 + k * 3, y, 314 - k * 4, y + 2, 1.6, 6, k), "mn-gyr", "stroke-width:.8")).join("")
  /* hémisphère et circonvolutions */
  + P(CER, "mn-cx mn-ombre")
  + `<g clip-path="url(#mn-clip-aires)">`
  + P("M172,22 C166,52 160,70 158,86 C154,104 150,120 144,144 L170,138 C176,116 180,100 184,82 C186,66 192,50 198,22 Z", "a-aire-mot")
  + P("M198,22 C192,50 186,66 184,82 C180,100 176,116 170,138 L194,132 C200,112 206,96 210,80 C214,62 218,46 226,22 Z", "a-aire-sen")
  + P(blob(126, 143, 20, 10, 8, 0.08), "a-aire-lang") + P(blob(240, 146, 21, 12, 8, 0.08, 2), "a-aire-lang") + P(blob(200, 154, 22, 7, 8, 0.06, 1), "a-aire-sen") + P(blob(312, 122, 16, 22, 8, 0.06, 3), "a-aire-sen")
  + [[52, 64, 150, 52, 4, 5], [44, 100, 146, 90, 4, 6, 1], [42, 132, 110, 128, 3, 3, 2], [72, 46, 92, 86, 3, 2], [110, 34, 120, 84, 3, 3, 1], [134, 30, 140, 70, 3, 2, 2], [62, 112, 70, 150, 3, 2],
     [124, 178, 268, 160, 4, 7, 1], [132, 194, 276, 176, 4, 7], [150, 168, 160, 196, 2, 1], [232, 168, 238, 196, 2, 1],
     [216, 60, 296, 96, 4, 5], [236, 30, 246, 64, 3, 2, 1], [262, 40, 286, 70, 3, 2], [244, 104, 304, 120, 3, 4, 2], [222, 96, 228, 128, 2, 2],
     [300, 64, 314, 100, 3, 2, 1], [282, 140, 316, 158, 3, 2], [296, 120, 312, 136, 2, 1]]
    .map(([a, b, c, d, amp, n, ph]) => P(sinueux(a, b, c, d, amp, n, ph), "mn-gyr")).join("")
  + `</g>`
  + P("M112,162 C140,152 180,142 228,132 C242,129 250,122 256,110", "a-sillon") + P("M198,24 C192,50 186,66 184,82 C180,100 176,116 170,138", "a-sillon")
  + P(CER, "mn-o", "stroke:var(--mn-cx-o);stroke-width:1.3")
  + L(170, 40, 150, 12) + T(146, 14, "Motrice primaire", "ts tb", "end")
  + L(206, 40, 236, 20) + T(356, 14, "Somesthésique primaire", "ts tb", "end")
  + L(112, 148, 60, 210) + T(8, 222, "Broca : parole", "ts tb", "start") + T(8, 239, "(muscles de la parole)", "ts tm", "start")
  + L(258, 150, 334, 166) + T(352, 180, "Wernicke :", "ts tb", "end") + T(352, 197, "compréhension", "ts tm", "end")
  + L(200, 158, 170, 232) + T(170, 246, "Auditive", "ts tb")
  + L(318, 104, 336, 86) + T(352, 80, "Visuelle", "ts tb", "end")
  + L(296, 212, 320, 242) + T(352, 256, "Cervelet", "ts tb", "end")
  + T(76, 84, "frontal", "ts tm") + T(256, 82, "pariétal", "ts tm") + T(272, 126, "occipital", "ts tm") + T(150, 178, "temporal", "ts tm")
  + RC(8, 270, 10, 10, "a-aire-mot", 3) + T(22, 279, "motrice", "ts", "start") + RC(84, 270, 10, 10, "a-aire-sen", 3) + T(98, 279, "sensitive", "ts", "start") + RC(172, 270, 10, 10, "a-aire-lang", 3) + T(186, 279, "langage (associative)", "ts", "start"), "Aires du cortex");
})() };
/* ======================================================= illustrations libres
   Illustrations Servier Medical Art (CC BY-SA 3.0), dans physio-sn/img/, légendes françaises ajoutées par-dessus (numéros + liste).
   ILL(fichier, largeur, hauteur de l'image dans le viewBox, marques [n, x, y, xFlèche?, yFlèche?], légendes [texte, …]) */
const SERVIER = { n: "Servier Medical Art", u: "https://smart.servier.com/", l: "CC BY-SA 3.0", lu: "https://creativecommons.org/licenses/by-sa/3.0/deed.fr" };
const ILL = (fichier, w, h, marques, legendes, titre, cols, iw) => {
  /* iw : largeur de l'image si la légende est à droite (image haute) ; sinon légende dessous, sur cols colonnes */
  const cote = !!iw, lig = cote ? legendes.length : Math.ceil(legendes.length / (cols || 2)), H = cote ? h : h + 20 + lig * 19, y0 = cote ? (h - lig * 22) / 2 + 11 : h + 22;
  return svg(w, H, `<image href="physio-sn/img/${fichier}" x="0" y="0" width="${iw || w}" height="${h}"/>`
    + marques.map(([n, x, y, px, py]) => (px !== undefined ? `<path class="il-fl" d="M${x},${y} L${px},${py}"/>` + C(px, py, 2, "il-pt") : "") + NUM(x, y, n)).join("")
    + legendes.map((t, i) => { const col = cote || i < lig ? 0 : 1, row = cote ? i : i % lig, x = cote ? iw + 8 : col ? w / 2 + 14 : 6, y = y0 + row * (cote ? 22 : 19); return NUM(x + 9, y, i + 1) + T(x + 24, y + 4.5, t, "ts", "start"); }).join(""), titre);
};
S["encephale-il"] = { o: ["encephale"], cr: SERVIER, l: "Coupe sagittale médiane de l'encéphale (face à droite) : cerveau, diencéphale, tronc cérébral, cervelet.",
svg: ILL("encephale-sagittal.webp", 360, 326,
  [[1, 133.6, 40], [2, 200, 95], [3, 170, 137], [4, 238, 176, 198, 172], [5, 250, 214, 221, 208], [6, 184, 188], [7, 180, 224], [8, 164, 270], [9, 159, 311], [10, 107, 231]],
  ["Cortex cérébral", "Corps calleux", "Thalamus", "Hypothalamus", "Hypophyse", "Mésencéphale", "Pont", "Bulbe rachidien", "Moelle épinière", "Cervelet"], "Coupe sagittale de l'encéphale, illustration légendée") };


S["meninges-crane"] = { o: ["encephale"], cr: SERVIER, l: "Méninges autour de l'encéphale (coupe frontale au sommet du crâne) : mêmes trois méninges que pour la moelle ; le LCR circule dans l'espace sous-arachnoïdien.",
svg: ILL("meninges-crane.webp", 360, 254,
  [[1, 161, 29], [2, 64, 105], [3, 44, 145], [4, 125, 110, 130, 131], [5, 150, 172, 151, 147], [6, 105, 172, 127, 143], [7, 274, 161], [8, 313, 200], [9, 202, 222], [10, 161, 93, 159, 123], [11, 205, 81, 172, 119]],
  ["Peau du crâne", "Os du crâne", "Dure-mère", "Arachnoïde", "Espace sous-arachnoïdien : LCR", "Pie-mère", "Cortex : substance grise", "Substance blanche", "Faux du cerveau : repli de la dure-mère", "Sinus veineux", "Granulations arachnoïdiennes"], "Méninges crâniennes, illustration légendée", 1) };
S["neurone-il"] = { o: ["nerf"], cr: SERVIER, l: "Neurone multipolaire myélinisé : dendrites, corps cellulaire et ses organites, axone gainé de myéline, terminaisons axonales.",
svg: ILL("neurone.webp", 360, 191,
  [[1, 100, 182, 127, 145], [2, 160, 25, 151, 80], [3, 110, 86], [4, 92, 132, 111, 104], [5, 128, 140, 131, 103], [6, 172, 58, 166, 89], [7, 192, 128, 185, 95], [8, 231, 58, 231, 89], [9, 265, 128, 265.2, 89], [10, 322, 20, 345, 52]],
  ["Dendrites", "Corps cellulaire", "Noyau", "Corps de Nissl", "Mitochondrie", "Cône d'implantation", "Gaine de myéline", "Axone", "Nœud de Ranvier", "Bouton terminal"], "Neurone, illustration légendée") };
S["moelle-il"] = { o: ["moelle"], cr: SERVIER, l: "Coupe transversale de la moelle (face postérieure en haut) : substance grise en H, substance blanche en cordons.",
svg: ILL("moelle-coupe.webp", 360, 231,
  [[1, 180, 18], [2, 180, 218], [3, 108, 86], [4, 116, 160], [5, 150, 120, 180, 125], [6, 230, 150, 180, 131], [7, 144, 40], [8, 26, 110], [9, 140, 200]],
  ["Sillon médian postérieur", "Fissure médiane antérieure", "Corne dorsale", "Corne ventrale", "Commissure grise", "Canal central", "Cordon postérieur", "Cordon latéral", "Cordon antérieur"], "Coupe de moelle, illustration légendée") };
S["synapse-il"] = { o: ["partout"], cr: SERVIER, l: "Synapse chimique : exocytose des vésicules, diffusion des neurotransmetteurs dans la fente, fixation sur la membrane postsynaptique.",
svg: ILL("synapse.webp", 360, 264.7,
  [[1, 78.8, 97.2], [2, 88.0, 129.5], [3, 165.4, 221.1, 136.2, 213.0], [4, 28.2, 161.9, 46.1, 183.4], [5, 20.4, 242.9, 66.9, 214.7], [6, 148.2, 255.6, 116.2, 238.2], [7, 92.2, 255.6]],
  ["Bouton terminal", "Vésicule synaptique", "Neurotransmetteurs", "Exocytose", "Fente synaptique", "Membrane postsynaptique", "Neurone postsynaptique"], "Synapse chimique, illustration légendée", 1, 176) };
S["nerf-il"] = { o: ["nerf"], cr: SERVIER, l: "Un nerf : faisceaux d'axones entourés de tissu conjonctif, avec ses vaisseaux sanguins ; un axone myélinisé est sorti de son faisceau.",
svg: ILL("nerf.webp", 360, 178,
  [[1, 75, 94], [2, 195, 47], [3, 300, 145, 304, 106], [4, 275, 162, 226, 112], [5, 110, 20, 171, 94]],
  ["Enveloppe conjonctive (épinèvre)", "Faisceau d'axones", "Axone myélinisé", "Vaisseaux sanguins", "Tissu conjonctif"], "Structure d'un nerf, illustration légendée", 1) };
S["glie-il"] = { o: ["encephale"], cr: SERVIER, l: "Les quatre gliocytes du SNC.",
svg: svg(360, 340, `<image href="physio-sn/img/glie-snc.webp" x="0" y="0" width="360" height="302"/>`
  + [[90, 144, "Astrocyte", "BHE, soutien des neurones"], [270, 144, "Oligodendrocyte", "myéline du SNC"], [90, 316, "Microglie", "phagocytose"], [270, 316, "Épendymocyte", "ventricules, LCR"]]
    .map(([x, y, t, s]) => T(x, y, t, "tb ts2") + T(x, y + 16, s, "ts tm")).join(""), "Gliocytes du SNC, illustrations") };
})();
