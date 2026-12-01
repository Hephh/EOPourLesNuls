/* =====================================================================
   T.O.G. (P2) — animations des techniques (schémas originaux, dessinés pour le site).
   Chaque animation montre la mécanique de la technique : ce qui reste fixe (gris, cadenas), ce qui bouge (violet),
   les mains du praticien (orange), le sens du mouvement (flèches) et le rythme, avec une légende qui suit les temps.
   Ce ne sont pas des reproductions de posture : les vidéos de démonstration de l'école restent la référence.
   API : window.TOG_ANIM.existe(id), window.TOG_ANIM.monter(element, id, { reduit }).
   Une animation = { cycle (ms), etapes [[début, fin, légende]], svg (dessin, éléments animés marqués data-k), maj(p, r) }
   où p va de 0 à 1 sur un cycle et r donne les éléments par leur data-k. Viewbox commune : 320 × 200.
   ===================================================================== */
(function () {
'use strict';
const PI2 = Math.PI * 2;
const r1 = (n) => Math.round(n * 10) / 10;
const rad = (d) => d * Math.PI / 180;
const seg = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
const doux = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const va = (p) => 0.5 - 0.5 * Math.cos(PI2 * p);                       // 0 → 1 → 0, en douceur
const onde = (p, a, b, c) => (p < a ? doux(p / a) : p < b ? 1 : p < c ? 1 - doux((p - b) / (c - b)) : 0); // monte, tient, redescend
const K = (k) => (k ? ' data-k="' + k + '"' : '');
function fl(x1, y1, x2, y2, k, cls) {
  const a = Math.atan2(y2 - y1, x2 - x1), t = 7;
  return '<path class="' + (cls || 'a-fl') + '"' + K(k) + ' d="M' + r1(x1) + ' ' + r1(y1) + 'L' + r1(x2) + ' ' + r1(y2) + 'M' + r1(x2 - t * Math.cos(a - 0.5)) + ' ' + r1(y2 - t * Math.sin(a - 0.5)) + 'L' + r1(x2) + ' ' + r1(y2) + 'L' + r1(x2 - t * Math.cos(a + 0.5)) + ' ' + r1(y2 - t * Math.sin(a + 0.5)) + '"/>';
}
function arc(cx, cy, r, a1, a2, k, cls) { // flèche courbe, angles en degrés, de a1 vers a2
  const P = (a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
  const [x1, y1] = P(a1), [x2, y2] = P(a2), sens = a2 > a1 ? 1 : 0, grand = Math.abs(a2 - a1) > 180 ? 1 : 0;
  const tg = rad(a2) + (sens ? Math.PI / 2 : -Math.PI / 2), t = 7;
  return '<path class="' + (cls || 'a-fl') + '"' + K(k) + ' d="M' + r1(x1) + ' ' + r1(y1) + 'A' + r + ' ' + r + ' 0 ' + grand + ' ' + sens + ' ' + r1(x2) + ' ' + r1(y2)
    + 'M' + r1(x2 - t * Math.cos(tg - 0.5)) + ' ' + r1(y2 - t * Math.sin(tg - 0.5)) + 'L' + r1(x2) + ' ' + r1(y2) + 'L' + r1(x2 - t * Math.cos(tg + 0.5)) + ' ' + r1(y2 - t * Math.sin(tg + 0.5)) + '"/>';
}
const T = (x, y, s, cls, ancre, k) => '<text x="' + x + '" y="' + y + '"' + (cls ? ' class="' + cls + '"' : '') + (ancre ? ' text-anchor="' + ancre + '"' : '') + K(k) + '>' + s + '</text>';
const main = (x, y, rx, ry, k, rot) => '<ellipse class="a-main"' + K(k) + ' cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '') + '/>';
const cad = (x, y, k) => '<g' + K(k) + ' transform="translate(' + x + ' ' + y + ')"><rect x="-6" y="-1" width="12" height="9" rx="2" style="fill:var(--fixe-l)"/><path d="M-3.5 -1v-3a3.5 3.5 0 0 1 7 0v3" style="fill:none;stroke:var(--fixe-l);stroke-width:1.8"/></g>';
const R = (x, y, w, h, rx, cls, k) => '<rect class="' + cls + '"' + K(k) + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '"/>';
const tr = (el, s) => { if (el) el.setAttribute('transform', s); };
const op = (el, v) => { if (el) el.setAttribute('opacity', String(Math.round(Math.max(0, Math.min(1, v)) * 100) / 100)); };
const autour = (cx, cy, a, sx, sy) => 'translate(' + cx + ' ' + cy + ') rotate(' + r1(a) + ')' + (sx != null ? ' scale(' + (Math.round(sx * 1000) / 1000) + ' ' + (Math.round((sy == null ? sx : sy) * 1000) / 1000) + ')' : '') + ' translate(' + -cx + ' ' + -cy + ')';
const table = (y) => R(8, y, 304, 8, 3, 'a-table');

/* ---------- dessins communs ---------- */
// poignet et main, vue dorsale (main droite, doigts en haut : pouce à gauche)
const OS_RADIUS = '<path class="a-fixe" d="M100 200 L103 152 Q108 136 134 134 L158 136 L160 200 Z"/>';
const OS_ULNA = '<path class="a-fixe" d="M166 200 L167 148 Q170 134 188 136 Q198 140 195 154 L190 200 Z"/>';
const R1 = (cls) => R(108, 112, 24, 20, 8, cls) + R(134, 112, 22, 20, 8, cls) + R(158, 114, 20, 18, 8, cls) + R(180, 118, 12, 12, 6, cls);
const R2 = (cls) => R(98, 88, 22, 22, 8, cls) + R(121, 90, 18, 20, 7, cls) + R(141, 86, 24, 26, 8, cls) + R(167, 88, 22, 24, 8, cls);
const METAS = '<path class="a-trait" style="stroke-width:9" d="M108 88 L82 48M130 86 L127 24M153 84 L153 18M177 86 L180 24M195 90 L204 36"/>';
// colonne vue de dos : vertèbres v1… à partir de y0, pas régulier
const colonne = (x, y0, n, pas, debut) => { let h = ''; for (let i = 0; i < n; i++) h += R(x - 8, y0 + i * pas - 4, 16, 8, 3, 'a-os', 'v' + (i + (debut || 1))); return h; };
const activer = (r, n, actif, debut) => { for (let i = debut || 1; i < (debut || 1) + n; i++) { const v = r['v' + i]; if (v) v.setAttribute('class', i === actif ? 'a-actif' : 'a-os'); } };

const A = {};

/* ================= ÉPAULE ================= */
A['ep-gh-levier'] = {
  cycle: 3400,
  etapes: [[0, 0.5, 'Le praticien recule : l\'épaule part en abduction pendant que ses mains appuient vers le bas sur le moignon'], [0.5, 1, 'Il revient : on berce le patient, en rythme']],
  svg: '<path class="a-peau" d="M44 200 V110 Q44 84 70 78 L100 72 Q110 68 112 56 H128 Q130 68 140 72 L172 78 Q190 82 194 98 V200 Z"/><circle class="a-peau" cx="120" cy="36" r="20"/>'
    + '<path class="a-os" opacity=".55" d="M146 88 L184 92 L158 144 Z"/>'
    + '<g data-k="bras"><rect class="a-mob" x="185" y="92" width="16" height="70" rx="8"/><circle class="a-mob" cx="193" cy="164" r="9"/></g>'
    + '<path class="a-main" data-k="epPr" d="M-20 6 A20 20 0 0 1 20 6 Z"/>'
    + main(196, 84, 20, 8, 'mains') + fl(196, 46, 196, 70, 'flBas') + arc(193, 92, 92, 96, 40, 'flAbd')
    + T(150, 30, 'appui vers le bas') + T(258, 150, 'abduction', 'a-cle') + T(26, 194, 'vue de dos', 'a-pt') + T(220, 186, 'épaule du praticien', 'a-pt', 'middle', 'lEp') + T(234, 74, 'mains entrelacées', 'a-pt'),
  maj(p, r) {
    const v = va(p), th = 16 + 52 * v;
    tr(r.bras, autour(193, 92, -th));
    const ex = 193 + 72 * Math.sin(rad(th)), ey = 92 + 72 * Math.cos(rad(th));
    tr(r.epPr, 'translate(' + r1(ex) + ' ' + r1(ey + 12) + ')');
    tr(r.lEp, 'translate(' + r1(ex - 220) + ' ' + r1(ey + 12 - 174) + ')');
    tr(r.mains, 'translate(0 ' + r1(4 * v) + ')');
    op(r.flBas, 0.25 + 0.75 * v); op(r.flAbd, 0.25 + 0.75 * (p < 0.5 ? 1 : 0.3));
  }
};
A['ep-gh-locomotive'] = {
  cycle: 3800,
  etapes: [[0, 0.3, 'Bras à 90° d\'abduction, coude à 90° : circumductions externes, le coude tourne vers l\'arrière'], [0.3, 0.7, 'Le coude descend vers le sol : la main interne remonte l\'épaule vers le plafond'], [0.7, 1, 'Les deux mains à contretemps : c\'est la bielle de la locomotive']],
  svg: table(178) + '<rect class="a-peau" x="24" y="148" width="190" height="30" rx="14"/><circle class="a-peau" cx="30" cy="150" r="16"/>'
    + T(270, 16, 'plafond', 'a-pt', 'middle') + fl(270, 34, 270, 20) + T(292, 172, 'sol', 'a-pt', 'middle')
    + '<circle class="a-chemin" cx="196" cy="86" r="40"/>' + arc(196, 86, 54, 205, 320)
    + '<line class="a-trait" data-k="hum" x1="100" y1="140" x2="196" y2="46"/>'
    + '<line class="a-trait-m" style="stroke-width:8" data-k="avb" x1="196" y1="46" x2="196" y2="12"/>'
    + main(196, 14, 11, 8, 'mExt')
    + '<circle class="a-os" data-k="epaule" cx="100" cy="140" r="13"/>' + '<circle class="a-mob" data-k="coude" cx="196" cy="46" r="9"/>'
    + main(100, 158, 20, 6, 'mInt') + fl(64, 166, 64, 142, 'flHaut')
    + T(100, 116, 'épaule', 'a-pt', 'middle', 'lEp') + T(214, 124, 'coude', 'a-pt') + T(60, 194, 'main interne sous l\'épaule', 'a-pt') + T(214, 14, 'main externe (col de cygne)', 'a-pt'),
  maj(p, r) {
    const f = PI2 * p - Math.PI / 2, cx = 196 + 40 * Math.cos(f), cy = 86 + 40 * Math.sin(f), lift = (1 + Math.sin(f)) / 2, ey = 140 - 12 * lift;
    r.coude.setAttribute('cx', r1(cx)); r.coude.setAttribute('cy', r1(cy));
    r.hum.setAttribute('x2', r1(cx)); r.hum.setAttribute('y2', r1(cy)); r.hum.setAttribute('y1', r1(ey));
    r.avb.setAttribute('x1', r1(cx)); r.avb.setAttribute('y1', r1(cy)); r.avb.setAttribute('x2', r1(cx)); r.avb.setAttribute('y2', r1(cy - 34));
    tr(r.mExt, 'translate(' + r1(cx - 196) + ' ' + r1(cy - 34 - 12 - 2) + ')');
    r.epaule.setAttribute('cy', r1(ey)); tr(r.mInt, 'translate(0 ' + r1(-12 * lift) + ')'); tr(r.lEp, 'translate(0 ' + r1(-12 * lift) + ')');
    op(r.flHaut, lift);
  }
};
A['ep-sc-clavicule'] = {
  cycle: 6400,
  etapes: [[0, 0.32, '1. Traction du membre supérieur vers le plafond : les doigts soulèvent la clavicule (lift)'], [0.32, 0.9, '2. Sans perdre la traction : circumductions, externes surtout'], [0.9, 1, 'On relâche, puis on recommence']],
  svg: '<path class="a-peau" d="M50 200 V96 Q52 66 96 58 L138 52 H182 L224 58 Q268 66 270 96 V200 Z"/>'
    + R(152, 62, 16, 96, 6, 'a-fixe') + T(160, 176, 'sternum', 'a-pt', 'middle')
    + '<path class="a-trait" style="stroke-width:9;opacity:.5" d="M152 68 C128 60 114 78 74 62"/>'
    + '<path data-k="ombre" d="M168 70 C192 62 206 80 250 64" style="fill:none;stroke:var(--line);stroke-width:10;stroke-linecap:round" opacity="0"/>'
    + main(210, 78, 13, 6, 'doigts')
    + '<g data-k="clav"><path class="a-trait-m" style="stroke-width:10" d="M168 68 C192 60 206 78 250 62"/><circle class="a-mob" cx="252" cy="62" r="7"/></g>'
    + '<ellipse class="a-chemin" cx="252" cy="62" rx="13" ry="9"/>'
    + '<g data-k="lift"><circle cx="276" cy="104" r="10" class="a-fl"/><circle cx="276" cy="104" r="3" style="fill:var(--fleche)"/></g>' + T(276, 128, 'vers le plafond', 'a-pt', 'middle', 'lLift')
    + T(210, 100, 'doigts derrière la clavicule', 'a-pt', 'middle') + T(250, 40, 'clavicule', 'a-cle', 'middle') + T(16, 20, 'patient vu du plafond', 'a-pt'),
  maj(p, r) {
    const L = p < 0.9 ? doux(seg(p, 0, 0.28)) : 1 - doux(seg(p, 0.9, 1));
    const u = seg(p, 0.32, 0.9), a = u > 0 && u < 1 ? 8 * Math.sin(PI2 * 2 * u) : 0, s = 1 + 0.06 * L + (u > 0 && u < 1 ? 0.03 * Math.cos(PI2 * 2 * u) : 0);
    tr(r.clav, autour(168, 68, -a, s));
    tr(r.doigts, autour(168, 68, -a, s) + ' translate(0 ' + r1(-3 * L) + ')');
    tr(r.ombre, 'translate(0 ' + r1(7 * L) + ')'); op(r.ombre, 0.6 * L);
    op(r.lift, L); op(r.lLift, L);
  }
};

/* ================= COUDE ================= */
A['co-circum'] = {
  cycle: 5600,
  etapes: [[0, 0.15, 'Très légère flexion : le coude est déverrouillé'], [0.15, 1, 'Circumductions internes et externes : les compartiments interne et externe s\'ouvrent tour à tour']],
  svg: R(148, 6, 24, 86, 10, 'a-os') + '<path class="a-os" d="M136 84 Q160 104 184 84 L180 100 Q160 112 140 100 Z"/>'
    + '<path data-k="gapG" d="M138 104 L148 110 L138 116 Z" style="fill:var(--ok)" opacity="0"/><path data-k="gapD" d="M182 104 L172 110 L182 116 Z" style="fill:var(--ok)" opacity="0"/>'
    + '<g data-k="avb">' + R(138, 106, 17, 86, 7, 'a-mob') + R(164, 104, 17, 88, 7, 'a-mob') + '</g>'
    + '<ellipse class="a-chemin" cx="160" cy="190" rx="22" ry="7"/>'
    + main(124, 98, 13, 26, '') + main(196, 98, 13, 26, '') + main(160, 100, 10, 5, '')
    + T(108, 62, 'main externe', 'a-pt', 'end') + T(212, 62, 'main interne', 'a-pt') + T(160, 126, 'pouces au pli', 'a-pt', 'middle')
    + T(126, 150, 'radius', 'a-pt', 'end') + T(194, 150, 'ulna', 'a-pt') + T(96, 112, 'ouverture', 'a-pt', 'end', 'lG') + T(224, 112, 'ouverture', 'a-pt', 'start', 'lD'),
  maj(p, r) {
    const d = doux(seg(p, 0, 0.12)), u = seg(p, 0.15, 1), a = u > 0 ? 9 * Math.sin(PI2 * 2 * u) : 0;
    tr(r.avb, autour(160, 104, a, 1, 1 - 0.06 * d - (u > 0 ? 0.04 * (1 - Math.cos(PI2 * 2 * u)) / 2 : 0)));
    op(r.gapD, Math.max(0, a) / 9); op(r.lD, Math.max(0, a) / 9);
    op(r.gapG, Math.max(0, -a) / 9); op(r.lG, Math.max(0, -a) / 9);
  }
};
A['co-flex-ext'] = {
  cycle: 3800,
  etapes: [[0, 0.45, 'Flexion du coude, en avançant sur ses appuis'], [0.45, 1, 'Extension, en reculant : bien aller jusqu\'au bout de l\'extension']],
  svg: R(30, 98, 134, 22, 10, 'a-os') + T(70, 90, 'humérus', 'a-pt', 'middle')
    + arc(162, 108, 58, 0, -96, '', 'a-chemin')
    + '<g data-k="avb">' + R(162, 100, 120, 17, 8, 'a-mob') + '<ellipse class="a-os" cx="292" cy="108" rx="12" ry="10"/>' + main(260, 108, 12, 13, '') + '</g>'
    + main(168, 124, 18, 9, '') + '<circle cx="176" cy="126" r="3" style="fill:var(--main-l)"/><circle cx="158" cy="120" r="3" style="fill:var(--main-l)"/><circle cx="168" cy="130" r="3" style="fill:var(--main-l)"/>'
    + T(168, 150, 'prise à 3 doigts (index sur l\'olécrâne)', 'a-pt', 'middle')
    + '<g data-k="pieds"><rect x="120" y="176" width="28" height="9" rx="4" class="a-main"/><rect x="176" y="176" width="28" height="9" rx="4" class="a-main"/></g>'
    + fl(150, 196, 124, 196) + fl(174, 196, 200, 196) + T(232, 186, 'appuis : va-et-vient', 'a-pt'),
  maj(p, r) {
    const f = onde(p, 0.45, 0.47, 0.9), ang = 100 * f;
    tr(r.avb, autour(162, 108, -ang));
    tr(r.pieds, 'translate(' + r1(-10 * f) + ' 0)');
  }
};
A['co-tr-post'] = {
  cycle: 4200,
  etapes: [[0, 0.5, 'D\'extension-supination vers flexion-pronation : la main coincée dans le pli du coude pousse la tête radiale vers l\'arrière'], [0.5, 1, 'Retour, en rythme ; jamais plus de 90° de pronation']],
  svg: R(24, 98, 132, 20, 9, 'a-os') + T(60, 90, 'humérus', 'a-pt', 'middle') + T(20, 22, 'avant', 'a-pt') + T(20, 194, 'arrière (la table)', 'a-pt') + R(8, 156, 304, 6, 3, 'a-table')
    + '<g data-k="avb">' + R(160, 110, 124, 13, 6, 'a-os') + R(162, 94, 120, 13, 6, 'a-mob') + '</g>'
    + '<circle class="a-mob" data-k="tete" cx="160" cy="100" r="8"/>'
    + main(170, 82, 14, 7, 'm5', -20) + fl(170, 52, 166, 76, 'flPush')
    + T(176, 46, 'M5 contre l\'avant de la tête radiale', 'a-pt') + T(136, 140, 'tête radiale', 'a-pt', 'middle')
    + '<circle cx="268" cy="44" r="27" style="fill:var(--surface);stroke:var(--line)"/><circle class="a-os" cx="268" cy="48" r="6"/>'
    + arc(268, 48, 17, 180, 270, '', 'a-chemin') + '<circle class="a-mob" data-k="rad2" cx="251" cy="48" r="6"/>' + T(268, 86, 'pronation, 90° au plus', 'a-pt', 'middle'),
  maj(p, r) {
    const f = onde(p, 0.45, 0.52, 0.92);
    tr(r.avb, autour(158, 108, -70 * f));
    tr(r.tete, 'translate(0 ' + r1(4 * f) + ')'); tr(r.m5, 'translate(0 ' + r1(6 * f) + ')'); op(r.flPush, 0.2 + 0.8 * f);
    const a = rad(180 + 90 * f); r.rad2.setAttribute('cx', r1(268 + 17 * Math.cos(a))); r.rad2.setAttribute('cy', r1(48 + 17 * Math.sin(a)));
  }
};
A['co-tr-ant'] = {
  cycle: 4600,
  etapes: [[0, 0.45, 'De flexion-supination vers extension-pronation : le pouce placé derrière la tête radiale la pousse vers l\'avant'], [0.45, 0.62, 'En fin d\'extension : petite inclinaison ulnaire du poignet, sans hyperextension (butée sur la crête iliaque)'], [0.62, 1, 'Retour, en rythme']],
  svg: R(24, 98, 132, 20, 9, 'a-os') + T(60, 90, 'humérus', 'a-pt', 'middle') + T(20, 22, 'avant', 'a-pt') + T(20, 194, 'arrière', 'a-pt')
    + '<g data-k="avb">' + R(160, 110, 112, 13, 6, 'a-os') + R(162, 94, 108, 13, 6, 'a-mob') + '<g data-k="poing">' + R(270, 92, 24, 30, 9, 'a-os') + main(282, 92, 10, 6, '') + '</g></g>'
    + '<circle class="a-mob" data-k="tete" cx="160" cy="100" r="8"/>'
    + main(160, 122, 10, 6, 'pouce') + fl(146, 154, 154, 128, 'flPush') + T(100, 172, 'le pouce pousse vers l\'avant', 'a-pt', 'middle')
    + '<path d="M300 104 q12 -18 0 -40" style="fill:none;stroke:var(--main-l);stroke-width:6;stroke-linecap:round"/>' + T(304, 56, 'butée', 'a-pt', 'end')
    + '<circle cx="250" cy="36" r="24" style="fill:var(--surface);stroke:var(--line)"/><circle class="a-os" cx="250" cy="40" r="6"/>'
    + arc(250, 40, 15, 180, 270, '', 'a-chemin') + '<circle class="a-mob" data-k="rad2" cx="235" cy="40" r="6"/>' + T(204, 30, 'pronation', 'a-pt', 'end'),
  maj(p, r) {
    const e = onde(p, 0.42, 0.62, 0.95), flex = 70 * (1 - e);
    tr(r.avb, autour(158, 108, -flex));
    tr(r.poing, autour(270, 107, 14 * seg(e, 0.85, 1)));
    tr(r.tete, 'translate(0 ' + r1(-4 * e) + ')'); tr(r.pouce, 'translate(0 ' + r1(-5 * e) + ')'); op(r.flPush, 0.2 + 0.8 * e);
    const a = rad(180 + 90 * e); r.rad2.setAttribute('cx', r1(250 + 15 * Math.cos(a))); r.rad2.setAttribute('cy', r1(40 + 15 * Math.sin(a)));
  }
};
A['co-mio'] = {
  cycle: 8100,
  etapes: [[0, 0.33, 'Supination des deux mains et appui vers la table : radius et ulna s\'écartent, la membrane s\'étire ; on tient jusqu\'au relâchement'], [0.33, 0.66, 'On remonte de quelques centimètres et on recommence'], [0.66, 1, 'Ainsi de suite sur les deux tiers inférieurs de l\'avant-bras']],
  svg: (function () {
    let m = ''; for (let y = 16; y < 186; y += 9) m += 'M142 ' + y + ' L178 ' + (y + 12);
    return '<g data-k="rad">' + R(112, 12, 30, 178, 12, 'a-os') + '</g><g data-k="uln">' + R(178, 8, 26, 182, 11, 'a-os') + '</g>'
      + '<path class="a-memb" data-k="memb" d="' + m + '"/>'
      + '<g data-k="pouces">' + main(127, 160, 9, 15, '') + main(191, 160, 8, 15, '') + fl(112, 160, 96, 160) + fl(208, 160, 224, 160) + '</g>'
      + '<path d="M240 70 V190" style="stroke:var(--muted);stroke-width:1.5;stroke-dasharray:3 4"/>' + T(246, 132, '2/3 inférieurs', 'a-pt')
      + T(126, 8, 'coude', 'a-pt', 'middle') + T(98, 104, 'radius', 'a-pt', 'end') + T(214, 104, 'ulna', 'a-pt') + T(160, 198, 'poignet', 'a-pt', 'middle');
  })(),
  maj(p, r) {
    const s = Math.min(2, Math.floor(p * 3)), u = p * 3 - s, press = onde(u, 0.3, 0.7, 0.92), dx = 4 * press, Y = [0, -36, -72][s];
    tr(r.rad, 'translate(' + r1(-dx) + ' 0)'); tr(r.uln, 'translate(' + r1(dx) + ' 0)');
    tr(r.memb, autour(160, 100, 0, 1 + dx / 18, 1));
    tr(r.pouces, 'translate(0 ' + Y + ')');
    r.pouces.querySelectorAll('path').forEach((x) => op(x, press));
  }
};

/* ================= POIGNET ET MAIN ================= */
A['po-rui'] = {
  cycle: 7200,
  etapes: [[0, 0.3, 'Mise en tension, ulna fixée : le radius glisse d\'avant en arrière'], [0.3, 0.6, 'Puis l\'inverse : radius fixé, l\'ulna glisse'], [0.6, 1, 'Enfin, cisaillement : les deux os en sens opposés']],
  svg: T(160, 16, 'avant (face palmaire)', 'a-pt', 'middle') + T(160, 196, 'arrière (face dorsale)', 'a-pt', 'middle') + T(14, 100, 'coupe au-dessus du poignet', 'a-pt')
    + '<g data-k="rad"><path class="a-os" d="M72 100 Q74 70 122 70 Q170 72 176 96 Q174 126 124 128 Q76 128 72 100 Z"/>' + main(122, 56, 14, 7, '') + main(122, 142, 14, 7, '') + T(122, 104, 'radius', 'a-cle', 'middle') + '</g>'
    + '<g data-k="uln"><circle class="a-os" cx="220" cy="100" r="22"/>' + main(220, 68, 12, 6, '') + main(220, 132, 12, 6, '') + T(220, 104, 'ulna', 'a-cle', 'middle') + '</g>'
    + cad(176, 56, 'cadU') + cad(64, 56, 'cadR') + T(250, 160, 'pouces en arrière', 'a-pt') + T(250, 40, 'index en avant', 'a-pt'),
  maj(p, r) {
    const tension = doux(seg(p, 0, 0.06)) * (1 - doux(seg(p, 0.96, 1)));
    let ry = 0, uy = 0;
    if (p < 0.3) ry = 9 * Math.sin(PI2 * 2 * (p / 0.3));
    else if (p < 0.6) uy = 9 * Math.sin(PI2 * 2 * ((p - 0.3) / 0.3));
    else if (p < 0.96) { const s = 8 * Math.sin(PI2 * 2 * ((p - 0.6) / 0.36)); ry = s; uy = -s; }
    tr(r.rad, 'translate(' + r1(-3 * tension) + ' ' + r1(ry) + ')'); tr(r.uln, 'translate(' + r1(3 * tension) + ' ' + r1(uy) + ')');
    op(r.cadU, p < 0.3 ? 1 : 0); op(r.cadR, p >= 0.3 && p < 0.6 ? 1 : 0);
  }
};
function glissementLateral(fixeR1) {
  return {
    cycle: 4600,
    etapes: [[0, 1, fixeR1 ? 'La main céphalique fixe la 1re rangée ; la caudale fait glisser la 2e rangée d\'avant en arrière, en cisaillement' : 'La main céphalique fixe radius et ulna (appui sur l\'abdomen ou l\'EIAS) ; la caudale fait glisser la 1re rangée d\'avant en arrière']],
    svg: T(20, 20, 'avant (face palmaire)', 'a-pt') + T(20, 192, 'arrière (face dorsale)', 'a-pt') + T(300, 20, 'vue de profil', 'a-pt', 'end')
      + R(14, 90, 154, 34, 12, 'a-fixe') + cad(40, 78) + T(90, 146, 'avant-bras fixé', 'a-pt', 'middle')
      + (fixeR1 ? R(170, 92, 22, 30, 8, 'a-fixe') + main(176, 107, 20, 24, '') : main(150, 107, 22, 26, ''))
      + '<g data-k="dist">' + (fixeR1 ? '' : R(170, 92, 22, 30, 8, 'a-mob')) + R(194, 90, 24, 34, 8, fixeR1 ? 'a-mob' : 'a-os') + R(220, 93, 82, 26, 10, 'a-os') + main(fixeR1 ? 206 : 181, 107, 14, 22, '') + '</g>'
      + fl(fixeR1 ? 206 : 181, 76, fixeR1 ? 206 : 181, 58) + fl(fixeR1 ? 206 : 181, 138, fixeR1 ? 206 : 181, 156)
      + T(fixeR1 ? 206 : 181, 174, fixeR1 ? '2e rangée' : '1re rangée', 'a-cle', 'middle'),
    maj(p, r) { tr(r.dist, 'translate(0 ' + r1(8 * Math.sin(PI2 * 3 * p)) + ')'); }
  };
}
A['po-rc-glis'] = glissementLateral(false);
A['po-mc-glis'] = glissementLateral(true);
function circumCarpe(rangee) {
  const piv = rangee === 1 ? [148, 134] : [148, 112];
  return {
    cycle: 5800,
    etapes: [[0, 0.2, 'Légère traction sur la ' + (rangee === 1 ? '1re' : '2e') + ' rangée'], [0.2, 1, 'Puis circumductions internes et externes, en insistant sur la flexion-extension']],
    svg: OS_RADIUS + OS_ULNA + (rangee === 2 ? R1('a-fixe') : '')
      + '<g data-k="g">' + (rangee === 1 ? R1('a-mob') : '') + R2(rangee === 2 ? 'a-mob' : 'a-os') + METAS + main(120, rangee === 1 ? 122 : 99, 9, 6, '') + main(168, rangee === 1 ? 123 : 100, 9, 6, '') + '</g>'
      + '<ellipse class="a-chemin" cx="150" cy="24" rx="30" ry="9"/>'
      + T(232, 124, rangee === 1 ? '1re rangée (mobile)' : '1re rangée (fixée)', 'a-pt') + T(232, 98, rangee === 2 ? '2e rangée (mobile)' : '2e rangée', 'a-pt') + T(232, 170, 'radius et ulna', 'a-pt') + T(20, 190, 'vue dorsale', 'a-pt') + T(24, 120, 'pouces sur la rangée', 'a-pt'),
    maj(p, r) {
      const tire = doux(seg(p, 0, 0.15)) * (1 - doux(seg(p, 0.95, 1))), u = seg(p, 0.2, 0.95), a = u > 0 && u < 1 ? 7 * Math.sin(PI2 * 2 * u) : 0;
      const sy = u > 0 && u < 1 ? 1 - 0.12 * (1 - Math.cos(PI2 * 2 * u)) / 2 : 1;
      tr(r.g, 'translate(0 ' + r1(-4 * tire) + ') ' + autour(piv[0], piv[1], a, 1, sy));
    }
  };
}
A['po-rc-circ'] = circumCarpe(1);
A['po-mc-circ'] = circumCarpe(2);
A['po-carpe-compr'] = {
  cycle: 6600,
  etapes: [[0, 0.15, 'Les éminences thénar se rapprochent : compression du carpe d\'avant en arrière'], [0.15, 0.95, 'Sans relâcher la compression : mouvements en 8 (lemniscate)'], [0.95, 1, 'On relâche, puis on recommence']],
  svg: OS_RADIUS + OS_ULNA
    + '<g data-k="g"><g data-k="carpe">' + R1('a-mob') + R2('a-mob') + '</g>' + METAS + main(148, 112, 46, 24, 'thenar') + '</g>'
    + '<path class="a-chemin" d="M262 40 C276 24 296 24 296 40 C296 56 276 56 262 40 C248 24 228 24 228 40 C228 56 248 56 262 40 Z"/><circle data-k="pt" cx="262" cy="40" r="5" style="fill:var(--fleche)"/>'
    + T(262, 74, 'lemniscate', 'a-pt', 'middle') + T(20, 190, 'vue dorsale', 'a-pt') + T(232, 118, 'éminences thénar', 'a-pt') + T(232, 132, 'devant et derrière le carpe', 'a-pt'),
  maj(p, r) {
    const c = doux(seg(p, 0, 0.12)) * (1 - doux(seg(p, 0.95, 1))), u = seg(p, 0.15, 0.95), t = PI2 * 2 * u;
    const x = u > 0 && u < 1 ? Math.sin(t) : 0, y = u > 0 && u < 1 ? Math.sin(t) * Math.cos(t) : 0;
    tr(r.carpe, autour(148, 110, 0, 1 - 0.07 * c, 1));
    tr(r.thenar, autour(148, 112, 0, 1 - 0.1 * c, 1 - 0.1 * c));
    tr(r.g, 'translate(' + r1(10 * x) + ' ' + r1(10 * y) + ') ' + autour(148, 134, 4 * x));
    r.pt.setAttribute('cx', r1(262 + 34 * x)); r.pt.setAttribute('cy', r1(40 + 32 * y));
  }
};
A['po-carpe-ouv'] = {
  cycle: 5000,
  etapes: [[0, 0.6, 'Supination des deux mains en écartant les pouces : le canal carpien s\'ouvre par l\'avant'], [0.6, 1, 'Les index tiennent la face dorsale du carpe ; on relâche, puis on recommence']],
  svg: T(160, 16, 'face palmaire (avant)', 'a-pt', 'middle') + T(160, 196, 'face dorsale', 'a-pt', 'middle') + T(300, 30, 'coupe du carpe', 'a-pt', 'end')
    + '<path class="a-memb" data-k="ret" style="stroke-width:3" d="M100 84 Q155 70 210 88"/>'
    + '<g data-k="tend"><circle cx="138" cy="98" r="6" class="a-muscle"/><circle cx="156" cy="94" r="6" class="a-muscle"/><circle cx="174" cy="98" r="6" class="a-muscle"/><circle cx="156" cy="108" r="5" class="a-muscle"/></g>'
    + R(86, 90, 26, 26, 9, 'a-mob', 'o0') + R(118, 110, 26, 22, 8, 'a-os', 'o1') + R(150, 114, 28, 24, 8, 'a-os', 'o2') + R(186, 94, 26, 26, 9, 'a-mob', 'o3')
    + main(94, 76, 12, 7, 'pG') + main(214, 80, 12, 7, 'pD') + fl(82, 70, 62, 62, 'flG') + fl(226, 74, 246, 66, 'flD')
    + main(120, 150, 12, 6, '') + main(190, 150, 12, 6, '') + T(156, 82, 'canal carpien', 'a-cle', 'middle') + T(40, 92, 'pouces', 'a-pt') + T(236, 156, 'index', 'a-pt'),
  maj(p, r) {
    const o = onde(p, 0.35, 0.6, 0.9);
    tr(r.o0, 'translate(' + r1(-10 * o) + ' ' + r1(3 * o) + ')'); tr(r.o1, 'translate(' + r1(-4 * o) + ' ' + r1(-2 * o) + ')');
    tr(r.o2, 'translate(' + r1(4 * o) + ' ' + r1(-2 * o) + ')'); tr(r.o3, 'translate(' + r1(10 * o) + ' ' + r1(3 * o) + ')');
    tr(r.pG, 'translate(' + r1(-11 * o) + ' 0)'); tr(r.pD, 'translate(' + r1(11 * o) + ' 0)');
    r.ret.setAttribute('d', 'M' + r1(100 - 10 * o) + ' 84 Q155 ' + r1(70 + 6 * o) + ' ' + r1(210 + 10 * o) + ' 88');
    op(r.flG, 0.2 + 0.8 * o); op(r.flD, 0.2 + 0.8 * o);
  }
};
A['po-tm'] = {
  cycle: 6200,
  etapes: [[0, 0.3, 'Trapèze fixé (main plaquée sur l\'abdomen ou l\'EIAS) ; traction dans l\'axe du 1er métacarpien'], [0.3, 0.95, 'Puis circumductions internes et externes, sans relâcher la traction'], [0.95, 1, 'Retour']],
  svg: '<rect class="a-peau" x="150" y="112" width="130" height="78" rx="18"/>' + T(214, 156, 'main du patient', 'a-pt', 'middle')
    + R(112, 120, 32, 28, 9, 'a-fixe') + cad(104, 112) + main(128, 156, 17, 7, '') + T(128, 182, 'trapèze tenu en pince', 'a-pt', 'middle')
    + '<path class="a-chemin" d="M128 124 L58 8"/><circle class="a-chemin" cx="88" cy="56" r="13"/>'
    + '<g data-k="m1"><line class="a-trait-m" x1="126" y1="118" x2="88" y2="56"/>' + main(108, 88, 17, 8, '', -58) + '</g>'
    + T(40, 96, 'M1 (prise en gâchette)', 'a-pt') + T(20, 190, 'vue dorsale', 'a-pt'),
  maj(p, r) {
    const d = 6 * doux(seg(p, 0, 0.25)) * (1 - doux(seg(p, 0.95, 1))), u = seg(p, 0.3, 0.95), a = u > 0 && u < 1 ? 10 * Math.sin(PI2 * 2 * u) : 0;
    tr(r.m1, 'translate(' + r1(-0.52 * d) + ' ' + r1(-0.86 * d) + ') ' + autour(126, 118, a, u > 0 && u < 1 ? 1 + 0.05 * Math.cos(PI2 * 2 * u) : 1));
  }
};
A['po-meta'] = {
  cycle: 7400,
  etapes: [[0, 0.33, 'Un métacarpe fixé, son voisin en flexion-extension : touches de piano'], [0.33, 0.66, 'Puis l\'inverse'], [0.66, 1, 'Enfin, cisaillement des deux métacarpes']],
  svg: R(16, 82, 54, 62, 12, 'a-fixe') + T(43, 160, 'carpe', 'a-pt', 'middle') + T(300, 20, 'deux métacarpes voisins', 'a-pt', 'end')
    + '<g data-k="mA"><line class="a-trait" x1="74" y1="96" x2="262" y2="92"/>' + main(222, 93, 18, 8, '') + '</g>'
    + '<g data-k="mB"><line class="a-trait-m" x1="74" y1="130" x2="262" y2="134"/>' + main(222, 133, 18, 8, '') + '</g>'
    + cad(282, 92, 'cadA') + cad(282, 134, 'cadB') + T(160, 40, 'flexion', 'a-pt', 'middle') + T(160, 188, 'extension', 'a-pt', 'middle') + fl(160, 64, 160, 48) + fl(160, 160, 160, 176),
  maj(p, r) {
    let a = 0, b = 0;
    if (p < 0.33) b = 7 * Math.sin(PI2 * 2 * (p / 0.33));
    else if (p < 0.66) a = 7 * Math.sin(PI2 * 2 * ((p - 0.33) / 0.33));
    else { const s = 6 * Math.sin(PI2 * 2 * ((p - 0.66) / 0.34)); a = s; b = -s; }
    tr(r.mA, autour(74, 96, a)); tr(r.mB, autour(74, 130, b));
    op(r.cadA, p < 0.33 ? 1 : 0); op(r.cadB, p >= 0.33 && p < 0.66 ? 1 : 0);
  }
};
A['po-doigts'] = {
  cycle: 8400,
  etapes: [[0, 0.25, 'Os proximal fixé : tractions et compressions de l\'os distal'], [0.25, 0.5, 'Rotations'], [0.5, 0.75, 'Translations d\'avant en arrière'], [0.75, 1, 'Translations latéro-médiales']],
  svg: R(26, 94, 134, 24, 10, 'a-fixe') + cad(40, 82) + main(116, 106, 22, 17, '') + T(90, 140, 'os proximal (fixé)', 'a-pt', 'middle')
    + '<g data-k="dist">' + R(164, 96, 112, 20, 9, 'a-mob') + main(226, 106, 19, 14, '') + '</g>' + T(220, 140, 'os distal', 'a-cle', 'middle')
    + '<g data-k="i0">' + fl(188, 72, 166, 72) + fl(190, 72, 212, 72) + '</g>'
    + '<g data-k="i1">' + arc(222, 106, 26, 210, 330) + '</g>'
    + '<g data-k="i2">' + fl(290, 100, 290, 76) + fl(290, 112, 290, 136) + '</g>'
    + '<g data-k="i3"><circle cx="292" cy="62" r="9" class="a-fl"/><circle cx="292" cy="62" r="2.5" style="fill:var(--fleche)"/><path class="a-fl" d="M285 151l14 14M299 151l-14 14"/><circle cx="292" cy="158" r="9" class="a-fl"/></g>',
  maj(p, r) {
    const ph = Math.min(3, Math.floor(p * 4)), u = p * 4 - ph, s = Math.sin(PI2 * 2 * u);
    let t = '';
    if (ph === 0) t = 'translate(' + r1(5 * s) + ' 0)';
    else if (ph === 1) t = autour(220, 106, 0, 1, r1(0.7 + 0.3 * Math.cos(PI2 * 2 * u)));
    else if (ph === 2) t = 'translate(0 ' + r1(7 * s) + ')';
    else t = autour(164, 106, 0, 1 + 0.08 * s, 1 + 0.08 * s);
    tr(r.dist, t);
    ['i0', 'i1', 'i2', 'i3'].forEach((k, i) => op(r[k], i === ph ? 1 : 0.08));
  }
};

/* ================= THORAX ET RACHIS DORSAL ================= */
A['th-rolling'] = {
  cycle: 12000,
  etapes: [[0, 1, 'Balancier rythmique du sacrum ; au même rythme, le pouce articule chaque vertèbre, de T12 jusqu\'à T1 (levier inférieur : de bas en haut)']],
  svg: '<rect class="a-peau" x="82" y="0" width="156" height="150" rx="34"/><path class="a-peau" d="M92 138 Q160 126 228 138 L220 190 Q160 200 100 190 Z"/>'
    + colonne(160, 14, 12, 11)
    + '<g data-k="sac"><path class="a-os" d="M140 148 L180 148 L160 186 Z"/>' + main(160, 164, 36, 9, '') + '</g>'
    + main(160, 0, 40, 11, 'mC') + '<circle class="a-main" data-k="pouce" cx="174" cy="0" r="6"/>'
    + T(150, 18, 'T1', 'a-pt', 'end') + T(150, 139, 'T12', 'a-pt', 'end') + T(250, 170, 'sacrum : balancier', 'a-pt') + T(250, 30, 'vu du plafond', 'a-pt') + T(196, 0, 'T12', 'a-cle', 'start', 'niv'),
  maj(p, r) {
    const niv = 12 - Math.min(11, Math.floor(p * 12)), b = Math.sin(PI2 * p * 12), y = 14 + (niv - 1) * 11;
    tr(r.sac, autour(160, 170, 5 * b));
    activer(r, 12, niv);
    const v = r['v' + niv]; if (v) tr(v, autour(160, y, 7 * b));
    tr(r.mC, 'translate(0 ' + y + ')'); tr(r.pouce, 'translate(0 ' + y + ')');
    r.niv.textContent = 'T' + niv; tr(r.niv, 'translate(0 ' + (y + 4) + ')');
  }
};
function sceneMembreSup(extra) {
  return '<rect class="a-peau" x="64" y="10" width="132" height="190" rx="30"/><circle class="a-peau" cx="130" cy="-4" r="22"/>'
    + '<path class="a-os" opacity=".5" d="M158 30 L194 34 L170 86 Z"/>' + colonne(130, 30, 9, 16)
    + '<g data-k="bras"><line class="a-trait" x1="200" y1="40" x2="274" y2="40"/><circle class="a-os" cx="278" cy="40" r="9"/>' + main(202, 40, 15, 12, '')
    + '<path d="M210 54 H270" style="stroke:var(--main-l);stroke-width:3;stroke-dasharray:5 4;fill:none"/></g>'
    + '<circle class="a-chemin" cx="200" cy="40" r="10"/>' + arc(200, 40, 22, 200, 340)
    + T(278, 64, 'avant-bras pendant', 'a-pt', 'middle') + T(236, 84, 'avant-bras du praticien en berceau', 'a-pt', 'middle') + T(20, 194, 'vu du plafond', 'a-pt') + (extra || '');
}
A['th-ms-mob'] = {
  cycle: 10800,
  etapes: [[0, 1, 'Avec son corps, le praticien fait des circumductions uniquement postérieures de l\'épaule ; le pouce accompagne chaque vertèbre, de T1 vers T9']],
  svg: sceneMembreSup('<circle class="a-main" data-k="pouce" cx="140" cy="0" r="6"/>' + T(118, 34, 'T1', 'a-pt', 'end') + T(118, 162, 'T9', 'a-pt', 'end') + T(148, 0, 'T1', 'a-cle', 'start', 'niv')),
  maj(p, r) {
    const niv = 1 + Math.min(8, Math.floor(p * 9)), f = PI2 * p * 9, y = 30 + (niv - 1) * 16;
    tr(r.bras, 'translate(' + r1(5 * Math.cos(f)) + ' ' + r1(5 * Math.sin(f)) + ')');
    activer(r, 9, niv);
    const v = r['v' + niv]; if (v) tr(v, autour(130, y, 6 * Math.sin(f)));
    tr(r.pouce, 'translate(0 ' + y + ')'); r.niv.textContent = 'T' + niv; tr(r.niv, 'translate(0 ' + (y + 4) + ')');
  }
};
A['th-paravert'] = {
  cycle: 9000,
  etapes: [[0, 1, 'Circumductions postérieures et traction du bras vers l\'extérieur ; la main repousse les paravertébraux du côté opposé en sens inverse, de haut en bas']],
  svg: sceneMembreSup(R(88, 26, 26, 140, 10, 'a-muscle', 'muscle') + main(116, 40, 9, 14, 'mI') + fl(100, 40, 76, 40, 'flM') + fl(286, 40, 306, 40, 'flB') + T(76, 186, 'paravertébraux opposés', 'a-pt', 'middle')),
  maj(p, r) {
    const f = PI2 * p * 8, s = (1 + Math.sin(f)) / 2, y = 40 + 110 * p;
    tr(r.bras, 'translate(' + r1(5 * Math.cos(f) + 3 * s) + ' ' + r1(5 * Math.sin(f)) + ')');
    tr(r.mI, 'translate(0 ' + r1(y - 40) + ')'); tr(r.flM, 'translate(0 ' + r1(y - 40) + ')');
    tr(r.muscle, autour(101, 96, 0, 1 + 0.18 * s, 1));
    op(r.flM, 0.3 + 0.7 * s); op(r.flB, 0.3 + 0.7 * s);
    activer(r, 9, 0);
  }
};
A['th-trapeze'] = {
  cycle: 4200,
  etapes: [[0, 1, 'Circumductions postérieures de l\'épaule ; la main s\'y oppose et repousse le trapèze vers le haut et vers l\'avant : le muscle s\'étire']],
  svg: sceneMembreSup('<path class="a-muscle" data-k="muscle" d="M138 6 Q170 8 202 32" style="fill:none;stroke:var(--muscle-l);stroke-width:14;stroke-linecap:round;opacity:.75"/>'
    + main(172, 16, 13, 9, 'mI') + fl(172, 4, 172, -14, 'flM') + '<path d="M112 -6 l-8 -3 l8 -3" style="fill:none;stroke:var(--muted);stroke-width:2"/>'
    + T(96, 22, 'tête tournée à l\'opposé', 'a-pt', 'end') + T(214, 14, 'trapèze supérieur', 'a-pt')),
  maj(p, r) {
    const f = PI2 * p * 2, s = (1 + Math.sin(f)) / 2;
    tr(r.bras, 'translate(' + r1(5 * Math.cos(f)) + ' ' + r1(5 * Math.sin(f)) + ')');
    tr(r.mI, 'translate(0 ' + r1(-4 * s) + ')'); op(r.flM, 0.3 + 0.7 * s);
    r.muscle.setAttribute('d', 'M138 6 Q170 ' + r1(8 - 3 * s) + ' ' + r1(202 + 5 * Math.cos(f)) + ' ' + r1(32 + 5 * Math.sin(f)));
    activer(r, 9, 0);
  }
};
A['th-ext'] = {
  cycle: 9600,
  etapes: [[0, 1, 'Le praticien se redresse : extension du rachis dorsal ; le talon de la main appuie vers l\'avant et vers le bas, étage par étage, de T1 à T9']],
  svg: table(176) + '<rect class="a-peau" x="150" y="146" width="160" height="30" rx="14"/>' + T(300, 140, 'vue de profil', 'a-pt', 'end')
    + '<g data-k="haut"><rect class="a-peau" x="36" y="142" width="124" height="34" rx="15"/><circle class="a-peau" cx="26" cy="132" r="15"/>' + R(6, 138, 40, 10, 5, 'a-os') + main(24, 156, 24, 8, '') + '</g>'
    + T(26, 196, 'avant-bras du patient sur la cuisse du praticien', 'a-pt')
    + (function () { let h = ''; for (let i = 0; i < 9; i++) h += '<circle class="a-os" data-k="v' + (i + 1) + '" cx="' + (60 + i * 16) + '" cy="' + r1(140 - 6 * Math.sin(Math.PI * i / 8)) + '" r="5"/>'; return h; })()
    + main(0, 0, 9, 13, 'talon', 35) + fl(0, 0, 10, 14, 'fl') + T(150, 110, 'T1 … T9', 'a-pt', 'middle') + T(0, 0, 'T2', 'a-cle', 'middle', 'niv'),
  maj(p, r) {
    const niv = 2 + Math.min(7, Math.floor(p * 8)), u = p * 8 - (niv - 2), e = onde(u, 0.4, 0.6, 0.95);
    const x = 60 + (niv - 1) * 16, y = 140 - 6 * Math.sin(Math.PI * (niv - 1) / 8);
    tr(r.haut, autour(150, 158, -7 * e));
    activer(r, 9, niv);
    tr(r.talon, 'translate(' + r1(x - 6) + ' ' + r1(y - 20 + 3 * e) + ')');
    tr(r.fl, 'translate(' + r1(x - 10) + ' ' + r1(y - 34 + 3 * e) + ')'); op(r.fl, 0.25 + 0.75 * e);
    tr(r.niv, 'translate(' + r1(x) + ' ' + r1(y - 40) + ')'); r.niv.textContent = 'T' + niv;
  }
};
A['th-assis'] = {
  cycle: 8400,
  etapes: [[0, 0.25, '1. Extension : l\'avant-bras du praticien soulève les coudes du patient'], [0.25, 0.5, '2. Inclinaison du côté du praticien : il laisse venir le patient vers lui'], [0.5, 0.75, '3. Rotation du côté du praticien : l\'hypothénar avance la transverse opposée'], [0.75, 1, '4. Retour au neutre ; on enchaîne en circumduction, puis on monte d\'un étage']],
  svg: table(178) + '<path class="a-peau" d="M110 178 Q112 150 160 148 Q208 150 210 178 Z"/>' + main(232, 168, 16, 8, '') + T(232, 196, 'genou du praticien', 'a-pt', 'middle')
    + '<g data-k="tronc"><path class="a-peau" d="M106 152 V70 Q108 44 136 40 L184 40 Q212 44 214 70 V152 Z"/><circle class="a-peau" cx="160" cy="22" r="18"/>' + colonne(160, 60, 8, 12, 5)
    + fl(160, 34, 160, 4, 'flExt') + '</g>'
    + '<rect class="a-actif" x="152" y="148" width="16" height="8" rx="3"/>' + T(176, 160, 'T12', 'a-cle')
    + main(144, 152, 9, 6, 'hypo') + fl(130, 166, 130, 146, 'flRot') + T(96, 180, 'hypothénar : transverse opposée', 'a-pt', 'middle')
    + arc(160, 152, 120, 252, 268, 'flInc') + T(276, 40, 'vue de dos', 'a-pt', 'end'),
  maj(p, r) {
    const e = onde(p, 0.15, 0.78, 0.95), i = p < 0.25 ? 0 : onde(p - 0.25, 0.15, 0.53, 0.7), ro = p < 0.5 ? 0 : onde(p - 0.5, 0.15, 0.28, 0.45);
    tr(r.tronc, 'translate(0 ' + r1(-4 * e) + ') ' + autour(160, 152, 9 * i, 1 - 0.08 * ro, 1));
    op(r.flExt, e * (p < 0.3 ? 1 : 0.25)); op(r.flInc, i * (p < 0.55 ? 1 : 0.25)); op(r.flRot, ro);
    tr(r.hypo, 'translate(0 ' + r1(-3 * ro) + ')');
  }
};

/* ---------- montage : dessin, légende synchronisée, pause et ralenti ---------- */
let n = 0;
const enCours = new Set();
function monter(el, id, opts) {
  const a = A[id]; if (!a || !el) return null;
  n++;
  const jeton = 's' + n; el.dataset.jeton = jeton;
  el.innerHTML = '<p class="anim-titre">Animation : la mécanique de la technique</p><svg viewBox="0 0 320 200" role="img" aria-label="Animation schématique de la technique" overflow="visible">' + a.svg + '</svg>'
    + '<div class="anim-bas"><p class="anim-leg"></p><div class="anim-btns"><button type="button" data-a="lecture" aria-pressed="false">Pause</button><button type="button" data-a="lent" aria-pressed="false">Ralenti</button>' + (opts && opts.basculer ? '<button type="button" data-a="trois">Voir en 3D</button>' : '') + '</div></div>';
  if (opts && opts.basculer) el.querySelector('[data-a="trois"]').onclick = opts.basculer;
  const r = {}; el.querySelectorAll('[data-k]').forEach((x) => { r[x.dataset.k] = x; });
  const leg = el.querySelector('.anim-leg'), bL = el.querySelector('[data-a="lecture"]'), bR = el.querySelector('[data-a="lent"]');
  const reduit = (opts && opts.reduit) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let p = 0.3, t0 = 0, p0 = 0.3, vitesse = 1, lecture = !reduit, visible = true, raf = 0;
  const dessiner = () => {
    try { a.maj(p, r); } catch (e) { /* dessin incomplet : on garde l'image précédente */ }
    const e = a.etapes.find((x) => p >= x[0] && p < x[1]) || a.etapes[0];
    if (leg.textContent !== e[2]) leg.textContent = e[2];
  };
  const image = (now) => {
    raf = 0;
    if (!el.isConnected || el.dataset.jeton !== jeton) { arreter(); return; }
    p = (p0 + (now - t0) * vitesse / a.cycle) % 1;
    dessiner();
    if (lecture && visible) raf = requestAnimationFrame(image);
  };
  const lancer = () => { if (!raf && lecture && visible) { t0 = performance.now(); p0 = p; raf = requestAnimationFrame(image); } };
  const figer = () => { if (raf) cancelAnimationFrame(raf); raf = 0; p0 = p; };
  const obs = 'IntersectionObserver' in window ? new IntersectionObserver((x) => { visible = x[0].isIntersecting; if (visible) lancer(); else figer(); }) : null;
  if (obs) obs.observe(el);
  function arreter() { figer(); if (obs) obs.disconnect(); enCours.delete(ctrl); }
  bL.textContent = lecture ? 'Pause' : 'Lecture'; bL.setAttribute('aria-pressed', String(!lecture));
  bL.onclick = () => { lecture = !lecture; bL.textContent = lecture ? 'Pause' : 'Lecture'; bL.setAttribute('aria-pressed', String(!lecture)); if (lecture) lancer(); else figer(); };
  bR.onclick = () => { figer(); vitesse = vitesse === 1 ? 0.45 : 1; bR.setAttribute('aria-pressed', String(vitesse !== 1)); lancer(); };
  const ctrl = { arreter };
  enCours.add(ctrl);
  dessiner();
  lancer();
  return ctrl;
}
window.TOG_ANIM = { existe: (id) => !!A[id], monter, ids: () => Object.keys(A), legendes: (id) => (A[id] ? { etapes: A[id].etapes, cycle: A[id].cycle } : null) };
})();
