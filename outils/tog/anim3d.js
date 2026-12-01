/* =====================================================================
   T.O.G. (P2) — animations 3D des techniques (Three.js, chargé à la demande depuis jsDelivr).
   Une scène par technique : le patient (mannequin) sur la table, le praticien en transparence (ses bras sont
   recalculés à chaque image pour rejoindre ses mains), ses mains en orange, ce qui bouge en violet, ce qui reste
   fixe en gris-bleu, le niveau vertébral travaillé en ambre, et des flèches. Les gestes fins (carpe, doigts,
   tête radiale, membrane interosseuse) sont montrés en gros plan sur des os simplifiés.
   Glisser pour tourner autour. Légendes synchronisées (reprises de tog/anim.js), pause, ralenti, vue de départ,
   bascule vers le schéma 2D ; sans WebGL ou sans réseau, le schéma 2D s'affiche à la place.
   Un seul moteur WebGL pour toute la page : chaque vue recopie son image dans son propre canevas.
   Dessins originaux et simplifiés : les vidéos de démonstration de l'école restent la référence pour la posture.
   ===================================================================== */
(function () {
'use strict';
const URL_THREE = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
let T = null, chargement = null, R = null, M = null, Y = null;
const PI = Math.PI, PI2 = PI * 2;
const rad = (d) => d * PI / 180;
const seg = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
const doux = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const va = (p) => 0.5 - 0.5 * Math.cos(PI2 * p);
const onde = (p, a, b, c) => (p < a ? doux(p / a) : p < b ? 1 : p < c ? 1 - doux((p - b) / (c - b)) : 0);
const S = (p, n) => Math.sin(PI2 * (n || 1) * p);
const Cs = (p, n) => Math.cos(PI2 * (n || 1) * p);

let possible = null;
function webgl() {
  if (possible !== null) return possible;
  try { const c = document.createElement('canvas'); possible = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { possible = false; }
  return possible;
}
function charger() {
  if (!chargement) chargement = import(URL_THREE).then((m) => { T = m; Y = new T.Vector3(0, 1, 0); materiaux(); return m; }).catch((e) => { chargement = null; throw e; });
  return chargement;
}
function materiaux() {
  const St = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6, metalness: 0.02 }, o || {}));
  M = {
    peau: St(0xe6c2ab, { roughness: 0.72 }),
    mob: St(0x8b7ff6, { roughness: 0.45, emissive: 0x2a2080, emissiveIntensity: 0.25 }),
    fixe: St(0x98a6bd, { roughness: 0.55 }),
    os: St(0xf1e7d2, { roughness: 0.5 }),
    main: St(0xf38a4a, { roughness: 0.5 }),
    prat: St(0x8a95ab, { transparent: true, opacity: 0.2, depthWrite: false, roughness: 0.8 }),
    table: St(0x4c5b72, { roughness: 0.85 }),
    metal: St(0xb5bcc6, { metalness: 0.5, roughness: 0.35 }),
    fleche: St(0x4f46e5, { emissive: 0x3730a3, emissiveIntensity: 0.7, roughness: 0.4 }),
    actif: St(0xffae1a, { emissive: 0xb86e00, emissiveIntensity: 0.7 }),
    muscle: St(0xe0796e, { transparent: true, opacity: 0.85, roughness: 0.55 }),
    memb: St(0xe0796e, { transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false }),
    chemin: new T.LineDashedMaterial({ color: 0x6b7280, dashSize: 0.02, gapSize: 0.016, transparent: true, opacity: 0.8 })
  };
}

/* ---------- briques de dessin ---------- */
const V = (a) => new T.Vector3(a[0], a[1], a[2]);
function ombre(m) { m.castShadow = true; m.receiveShadow = true; return m; }
const capsule = (r, L, mat) => ombre(new T.Mesh(new T.CapsuleGeometry(r, Math.max(0.001, L - 2 * r), 6, 16), mat));
function boule(r, mat, sx, sy, sz) { const m = ombre(new T.Mesh(new T.SphereGeometry(r, 26, 18), mat)); m.scale.set(sx || 1, sy || sx || 1, sz || sx || 1); return m; }
const boite = (x, y, z, mat) => ombre(new T.Mesh(new T.BoxGeometry(x, y, z), mat));
function groupe(parent, pos) { const g = new T.Group(); if (pos) g.position.set(pos[0], pos[1], pos[2]); parent.add(g); return g; }
function membre(parent, pos, L, r, mat) { const piv = groupe(parent, pos); const c = capsule(r, L, mat); c.position.y = -L / 2; piv.add(c); piv.userData.c = c; return piv; }
function osEntre(parent, A, B, r, mat) {
  const a = V(A), d = V(B).sub(a), L = d.length(), m = capsule(r, L, mat);
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); parent.add(m); return m;
}
function placer(m, A, B) {
  const d = B.clone().sub(A), L = d.length();
  m.position.copy(A).addScaledVector(d, 0.5);
  if (L > 1e-6) m.quaternion.setFromUnitVectors(Y, d.multiplyScalar(1 / L));
  m.scale.set(1, Math.max(L, 1e-4), 1);
}
const pastille = (parent, pos, sx, sy, sz) => { const b = boule(0.016, M.main, sx || 1.3, sy || 0.6, sz || 1); b.position.set(pos[0], pos[1], pos[2]); parent.add(b); return b; };
function arc(c, r, a1, a2, plan, n) {
  const pts = []; n = n || 24;
  for (let i = 0; i <= n; i++) {
    const a = rad(a1 + (a2 - a1) * i / n), u = r * Math.cos(a), v = r * Math.sin(a);
    pts.push(plan === 'xz' ? [c[0] + u, c[1], c[2] + v] : plan === 'yz' ? [c[0], c[1] + u, c[2] + v] : [c[0] + u, c[1] + v, c[2]]);
  }
  return pts;
}
function fleche(parent, pts, o) {
  o = o || {};
  const courbe = new T.CatmullRomCurve3(pts.map(V)), mat = M.fleche.clone(), r = o.r || 0.009;
  mat.transparent = true;
  const g = groupe(parent);
  g.add(new T.Mesh(new T.TubeGeometry(courbe, Math.max(8, pts.length * 4), r, 8, false), mat));
  const tete = (t, s) => { const p = courbe.getPointAt(t), tg = courbe.getTangentAt(t).multiplyScalar(s); const cone = new T.Mesh(new T.ConeGeometry(r * 2.7, r * 7, 16), mat); cone.position.copy(p).addScaledVector(tg, r * 2); cone.quaternion.setFromUnitVectors(Y, tg); g.add(cone); };
  tete(1, 1); if (o.double) tete(0, -1);
  g.userData.mat = mat;
  return g;
}
function chemin(parent, pts) {
  const geo = new T.BufferGeometry().setFromPoints(pts.map(V)), l = new T.Line(geo, M.chemin);
  l.computeLineDistances(); parent.add(l); return l;
}
const opa = (f, v) => { if (f && f.userData.mat) { f.userData.mat.opacity = Math.max(0, Math.min(1, v)); f.visible = v > 0.04; } };
function teindre(objs, mat) { (Array.isArray(objs) ? objs : [objs]).forEach((o) => { if (!o) return; o.traverse ? o.traverse((x) => { if (x.isMesh && x.material !== M.main && x.material !== M.fleche) x.material = mat; }) : (o.material = mat); }); }

/* ---------- décor : lumières, sol, table ---------- */
function decor(scene) {
  scene.add(new T.HemisphereLight(0xffffff, 0x9aa1ad, 1.5));
  const d = new T.DirectionalLight(0xffffff, 2.3);
  d.position.set(1.6, 3.4, 2.2); d.castShadow = true; d.shadow.mapSize.set(1024, 1024);
  Object.assign(d.shadow.camera, { left: -1.8, right: 1.8, top: 1.8, bottom: -1.8, near: 0.5, far: 8 }); d.shadow.camera.updateProjectionMatrix();
  d.shadow.bias = -0.0006; d.shadow.normalBias = 0.02; scene.add(d);
  const d2 = new T.DirectionalLight(0xdde3ff, 0.75); d2.position.set(-2, 1.6, -1.8); scene.add(d2);
  const sol = new T.Mesh(new T.PlaneGeometry(12, 12), new T.ShadowMaterial({ opacity: 0.16 })); sol.rotation.x = -PI / 2; sol.receiveShadow = true; scene.add(sol);
}
function table(scene, o) {
  o = o || {};
  const L = o.L || 2.1, l = o.l || 0.66, h = 0.78, g = groupe(scene, [o.x || 0, 0, o.z || 0]);
  const plateau = boite(L, 0.08, l, M.table); plateau.position.y = h - 0.04; g.add(plateau);
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { const p = capsule(0.025, h - 0.08, M.metal); p.position.set(a * (L / 2 - 0.12), (h - 0.08) / 2, b * (l / 2 - 0.08)); g.add(p); });
  return g;
}

/* ---------- le patient : mannequin articulé ----------
   Repère « debout » : +Y vers la tête, +Z vers l'avant, côté droit du patient en -X.
   Installations : dd (tête vers -X, côté droit vers +Z), pv (tête vers -X, côté droit vers -Z), assis (face à +Z). */
function patient(scene, pose, o) {
  o = o || {};
  const P = {}, mat = M.peau, g1 = groupe(scene), g2 = groupe(g1), racine = groupe(g2);
  P.g1 = g1; P.racine = racine;
  P.bassin = boule(0.15, mat, 1.08, 0.62, 0.74); racine.add(P.bassin);
  P.tronc = groupe(racine);
  const lombes = capsule(0.135, 0.26, mat); lombes.position.y = 0.1; lombes.scale.set(1.12, 1, 0.74); P.tronc.add(lombes);
  P.thorax = groupe(P.tronc, [0, 0.13, 0]);
  P.torse = capsule(0.16, 0.44, mat); P.torse.position.y = 0.18; P.torse.scale.set(1.18, 1, 0.76); P.thorax.add(P.torse);
  const cou = capsule(0.045, 0.13, mat); cou.position.y = 0.43; P.thorax.add(cou);
  P.tete = groupe(P.thorax, [0, 0.47, 0]);
  const t = boule(0.1, mat, 0.9, 1.1, 1); t.position.y = 0.1; P.tete.add(t);
  const nez = boule(0.02, mat); nez.position.set(0, 0.1, 0.098); P.tete.add(nez);
  for (const [c, s] of [['D', -1], ['G', 1]]) {
    const ep = membre(P.thorax, [s * 0.215, 0.34, 0], 0.29, 0.05, mat); ep.rotation.order = 'ZXY'; P['epaule' + c] = ep;
    const co = membre(ep, [0, -0.29, 0], 0.26, 0.042, mat); P['coude' + c] = co;
    const po = groupe(co, [0, -0.26, 0]); P['poignet' + c] = po;
    const m = boule(0.045, mat, 0.95, 1.7, 0.5); m.position.y = -0.07; po.add(m); P['main' + c] = m;
    const ha = membre(racine, [s * 0.095, -0.05, 0], 0.44, 0.068, mat); P['hanche' + c] = ha;
    const ge = membre(ha, [0, -0.44, 0], 0.42, 0.052, mat); P['genou' + c] = ge;
    const pied = boite(0.085, 0.06, 0.22, mat); pied.position.set(0, -0.44, 0.06); ge.add(pied);
  }
  // épineuses de T1 (en haut) à T12 (niveau du pivot du thorax), et sacrum
  P.vert = [];
  for (let i = 1; i <= 12; i++) { const v = boule(0.021, M.os, 1, 0.8, 0.8); v.position.set(0, 0.4 - (i - 1) * (0.4 / 11), -0.128); v.visible = !!o.rachis; P.thorax.add(v); P.vert[i] = v; }
  P.sacrum = boule(0.04, M.os, 1, 1.3, 0.5); P.sacrum.position.set(0, -0.03, -0.1); P.sacrum.visible = !!o.rachis; racine.add(P.sacrum);
  const h = 0.78;
  if (pose === 'dd') { g1.rotation.y = PI / 2; g2.rotation.x = -PI / 2; g1.position.set(o.x == null ? 0 : o.x, h + 0.118, o.z || 0); }
  else if (pose === 'pv') { g1.rotation.y = -PI / 2; g2.rotation.x = PI / 2; g1.position.set(o.x == null ? 0.2 : o.x, h + 0.118, o.z || 0); }
  else {
    g1.position.set(o.x || 0, h + 0.09, o.z || 0); if (o.face) g1.rotation.y = o.face;
    P.hancheD.rotation.x = P.hancheG.rotation.x = -PI / 2; P.genouD.rotation.x = P.genouG.rotation.x = PI / 2;
  }
  return P;
}
function activerVert(P, n) { for (let i = 1; i <= 12; i++) { const v = P.vert[i]; if (!v) continue; v.material = i === n ? M.actif : M.os; v.scale.set(i === n ? 1.7 : 1, i === n ? 1.4 : 0.8, i === n ? 1.4 : 0.8); } }

/* ---------- le praticien : silhouette transparente, bras par cinématique inverse ---------- */
function praticien(scene, o) {
  const g = groupe(scene, [o.x, 0, o.z]); g.rotation.y = Math.atan2(o.face[0], o.face[1]);
  const hy = o.assis ? (o.hy || 0.86) : 0.96, haut = groupe(g, [0, hy, 0]);
  const torse = capsule(0.16, 0.52, M.prat); torse.position.y = 0.26; torse.scale.set(1.15, 1, 0.72); torse.castShadow = false; haut.add(torse);
  const tete = boule(0.1, M.prat, 0.9, 1.1, 1); tete.position.y = 0.66; tete.castShadow = false; haut.add(tete);
  const jambe = (A, B, r) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 14), M.prat); placer(m, V(A), V(B)); g.add(m); };
  if (o.assis) { [[-1, 0], [1, 0]].forEach(([s]) => { jambe([s * 0.1, hy - 0.02, 0], [-0.32 + s * 0.04, hy - 0.06, 0.14], 0.065); jambe([-0.32 + s * 0.04, hy - 0.06, 0.14], [-0.4 + s * 0.06, 0.04, 0.2], 0.05); }); }
  else { const f = o.fente || 0; jambe([-0.1, hy - 0.02, 0], [-0.14, 0.04, f], 0.065); jambe([0.1, hy - 0.02, 0], [0.14, 0.04, -f * 0.6], 0.065); }
  const bras = [-1, 1].map((s) => {
    const a = new T.Mesh(new T.CylinderGeometry(0.045, 0.042, 1, 14), M.prat), b = new T.Mesh(new T.CylinderGeometry(0.04, 0.035, 1, 14), M.prat), coude = boule(0.044, M.prat);
    [a, b, coude].forEach((x) => { x.castShadow = false; scene.add(x); });
    return { s, epaule: new T.Vector3(s * 0.2, 0.46, 0.02), a, b, coude };
  });
  return { g, haut, bras, L1: 0.3, L2: 0.29 };
}
function ik(Sp, Tg, L1, L2, pole) {
  const d = Tg.clone().sub(Sp), dir = d.clone().normalize();
  const dist = Math.min(Math.max(d.length(), Math.abs(L1 - L2) + 1e-3), L1 + L2 - 1e-3);
  const a = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const p = pole.clone().sub(Sp); p.addScaledVector(dir, -p.dot(dir));
  if (p.lengthSq() < 1e-8) p.set(0, -1, 0);
  p.normalize();
  return Sp.clone().addScaledVector(dir, a).addScaledVector(p, h);
}
function mitaine(scene) {
  const g = groupe(scene), paume = boule(0.044, M.main, 1, 0.45, 1.35); g.add(paume);
  const pouce = capsule(0.014, 0.075, M.main); pouce.position.set(0.045, 0, 0.02); pouce.rotation.set(PI / 2, 0, -0.5); g.add(pouce);
  return g;
}

/* ---------- squelette de la main et du poignet (gros plans) ----------
   Main droite en pronation (dos vers +Y), avant-bras vers -X, doigts vers +X, pouce du côté +Z. */
function squelette(scene, o) {
  o = o || {};
  const K = { racine: groupe(scene, [o.x || 0, o.y || 0.86, o.z || 0]) }, g = K.racine;
  K.gR = groupe(g); K.gU = groupe(g);
  K.radius = osEntre(K.gR, [-0.62, 0, 0.055], [-0.1, 0.004, 0.06], 0.04, M.os);
  K.ulna = osEntre(K.gU, [-0.62, 0, -0.055], [-0.118, 0, -0.06], 0.03, M.os);
  const sty = boule(0.016, M.os); sty.position.set(-0.098, 0, 0.098); K.gR.add(sty);
  const styU = boule(0.012, M.os); styU.position.set(-0.11, 0.004, -0.088); K.gU.add(styU);
  K.carpe = groupe(g, [-0.06, 0, 0]);
  K.r1 = groupe(K.carpe);
  [[0, 0.072, 0.034], [0, 0.024, 0.03], [0, -0.022, 0.027], [0.014, -0.056, 0.017]].forEach(([x, z, r], i) => { const b = boule(r, M.os, 1.05, 0.8, 1); b.position.set(x, i === 3 ? -0.022 : 0, z); K.r1.add(b); });
  K.mc = groupe(K.carpe, [0.055, 0, 0]);
  K.r2 = groupe(K.mc);
  K.r2os = [[0.01, 0.088, 0.03], [0.012, 0.047, 0.025], [0.012, 0.006, 0.033], [0.012, -0.042, 0.03]].map(([x, z, r]) => { const b = boule(r, M.os, 1.05, 0.85, 1); b.position.set(x, 0, z); K.r2.add(b); return b; });
  K.metas = groupe(K.mc, [0.04, 0, 0]);
  const base = [[-0.005, 0.1], [0, 0.046], [0.002, 0.013], [0, -0.02], [-0.004, -0.05]], tete = [[0.1, 0.17], [0.235, 0.05], [0.245, 0.013], [0.235, -0.024], [0.215, -0.058]];
  K.m = base.map((b, i) => {
    const gm = groupe(K.metas, [b[0], 0, b[1]]), dx = tete[i][0] - b[0], dz = tete[i][1] - b[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    gm.userData.os = osEntre(gm, [0, 0, 0], [dx, 0, dz], i === 0 ? 0.017 : 0.014, M.os); gm.userData.axe = new T.Vector3(ux, 0, uz);
    const Ls = i === 0 ? [0.062, 0.046] : [0.085, 0.055, 0.04], ph = [];
    let parent = gm, off = [dx, 0, dz];
    Ls.forEach((l, k) => { const gp = groupe(parent, off); gp.userData.os = osEntre(gp, [0, 0, 0], [ux * l, -0.006, uz * l], 0.011 - k * 0.0015, M.os); ph.push(gp); parent = gp; off = [ux * l, -0.006, uz * l]; });
    gm.userData.ph = ph;
    return gm;
  });
  return K;
}

/* ---------- les scènes : une par technique ----------
   construire(c) installe la scène et renvoie { cam: position, cible, maj(p) } ; p va de 0 à 1 sur un cycle. */
const D = {};
const H = 0.78;
D['ep-gh-levier'] = (c) => {
  c.table();
  const P = c.patient('assis', { z: -0.02 });
  teindre([P.epauleD, P.coudeD], M.mob);
  const pr = c.praticien({ x: -0.2, z: -0.44, face: [0.3, 1], assis: true });
  const a = c.ancre(P.thorax, [-0.205, 0.41, -0.03]), b = c.ancre(P.thorax, [-0.25, 0.4, 0.03]);
  c.mains(pr, [a, b]);
  P.epauleD.rotation.y = -0.7; P.coudeD.rotation.x = -rad(95);
  const flBas = fleche(P.thorax, [[-0.235, 0.64, 0], [-0.235, 0.5, 0]]);
  const flAbd = fleche(P.thorax, arc([-0.215, 0.34, 0.08], 0.42, -100, -152, 'xy'));
  c.etiq(c.ancre(P.thorax, [-0.235, 0.68, 0]), 'appui vers le bas');
  c.etiq(c.ancre(P.thorax, [-0.62, 0.22, 0.1]), 'abduction');
  c.etiq(c.ancre(pr.haut, [0, 0.82, 0]), 'praticien assis derrière');
  return { cam: [-1.65, 1.72, 0.55], cible: [-0.22, 1.2, -0.1], maj(p) {
    const v = va(p);
    P.epauleD.rotation.z = -rad(25 + 45 * v);
    a.position.y = 0.41 - 0.022 * v; b.position.y = 0.4 - 0.022 * v;
    pr.haut.rotation.x = -rad(9 * v);
    opa(flBas, 0.3 + 0.7 * v); opa(flAbd, p < 0.5 ? 1 : 0.25);
  } };
};
D['ep-gh-locomotive'] = (c) => {
  c.table();
  const P = c.patient('dd', { z: 0.1 });
  teindre([P.epauleD, P.coudeD], M.mob);
  P.epauleD.rotation.z = -PI / 2; P.coudeD.rotation.x = -PI / 2;
  const pr = c.praticien({ x: -0.62, z: 0.92, face: [1, -0.25], fente: 0.22 });
  const sous = c.ancre(P.thorax, [-0.215, 0.34, -0.15]), poignet = c.ancre(P.poignetD, [0, -0.02, 0]);
  c.mains(pr, [poignet, sous]);
  const cercle = fleche(P.thorax, arc([-0.505, 0.34, 0], 0.075, 30, 320, 'yz'));
  const flHaut = fleche(P.thorax, [[-0.33, 0.34, -0.06], [-0.33, 0.34, 0.1]]);
  c.etiq(c.ancre(P.thorax, [-0.215, 0.34, -0.22]), 'main interne sous l\'épaule');
  c.etiq(c.ancre(P.poignetD, [0, -0.06, 0]), 'main externe : col de cygne');
  c.etiq(c.ancre(P.thorax, [-0.505, 0.24, -0.05]), 'coude : circumduction');
  return { cam: [0.35, 1.9, -1.25], cible: [-0.45, 0.98, 0.35], maj(p) {
    const f = PI2 * p, lift = (1 + Math.sin(f)) / 2;
    P.epauleD.rotation.z = -PI / 2 + rad(11) * Math.cos(f);
    P.epauleD.rotation.x = rad(15) * Math.sin(f);
    P.epauleD.position.z = 0.04 * lift; sous.position.z = -0.15 + 0.04 * lift;
    opa(flHaut, lift); opa(cercle, 0.85);
  } };
};
D['ep-sc-clavicule'] = (c) => {
  c.table();
  const P = c.patient('dd', { z: 0.1 });
  const clav = groupe(P.thorax, [-0.03, 0.31, 0.112]);
  osEntre(clav, [0, 0, 0], [-0.17, 0.045, -0.035], 0.017, M.mob);
  teindre([P.epauleD, P.coudeD], M.mob);
  P.epauleD.rotation.x = -rad(82); P.epauleD.rotation.z = -rad(14); P.coudeD.rotation.x = -rad(12);
  const pr = c.praticien({ x: -0.42, z: 0.66, face: [-0.45, -1], fente: 0.2 });
  const doigts = c.ancre(clav, [-0.09, 0.012, -0.03]), mainP = c.ancre(P.poignetD, [0, -0.07, 0]);
  c.mains(pr, [mainP, doigts]);
  const flHaut = fleche(P.thorax, [[-0.15, 0.37, 0.15], [-0.15, 0.37, 0.3]]);
  const cercle = fleche(P.thorax, arc([-0.205, 0.36, 0.13], 0.045, 0, 300, 'xy'));
  c.etiq(c.ancre(clav, [-0.1, 0.06, 0.02]), 'clavicule');
  c.etiq(c.ancre(P.thorax, [-0.15, 0.37, 0.33]), 'traction vers le plafond');
  c.etiq(c.ancre(P.poignetD, [0, -0.12, 0]), 'main du patient sur l\'épaule du praticien');
  return { cam: [-1.0, 1.85, -0.75], cible: [-0.5, 1.02, 0.3], maj(p) {
    const L = p < 0.9 ? doux(seg(p, 0, 0.28)) : 1 - doux(seg(p, 0.9, 1)), u = seg(p, 0.32, 0.9), k = u > 0 && u < 1 ? 1 : 0;
    P.epauleD.rotation.x = -rad(82 + 7 * L) + k * rad(6) * Math.sin(PI2 * 2 * u);
    P.epauleD.rotation.z = -rad(14) + k * rad(8) * Math.cos(PI2 * 2 * u);
    P.epauleD.position.z = 0.03 * L;
    clav.rotation.y = rad(10) * L + k * rad(6) * Math.sin(PI2 * 2 * u); clav.rotation.z = k * rad(6) * Math.cos(PI2 * 2 * u);
    opa(flHaut, p < 0.34 ? 1 : 0.15); opa(cercle, k ? 1 : 0.1);
  } };
};
D['co-circum'] = (c) => {
  c.table();
  const P = c.patient('dd', { z: 0.08 });
  teindre(P.epauleD, M.fixe); teindre(P.coudeD, M.mob);
  P.epauleD.rotation.z = -rad(25);
  const pr = c.praticien({ x: -0.12, z: 0.86, face: [0, -1], fente: 0.15 });
  const ext = c.ancre(P.coudeD, [-0.065, -0.01, 0]), int = c.ancre(P.coudeD, [0.065, -0.01, 0]);
  c.mains(pr, [ext, int]);
  const cercle = fleche(P.coudeD, arc([0, -0.22, 0], 0.055, 0, 300, 'xz'));
  c.etiq(c.ancre(P.coudeD, [0, 0.03, 0.06]), 'pouces au pli du coude');
  c.etiq(c.ancre(P.coudeD, [0, -0.29, 0]), 'circumductions');
  return { cam: [0.3, 1.8, -1.05], cible: [-0.22, 0.95, 0.35], maj(p) {
    const d = doux(seg(p, 0, 0.12)), u = seg(p, 0.15, 1), k = u > 0 ? 1 : 0;
    P.coudeD.rotation.x = -rad(14 + 10 * d + k * 7 * Math.sin(PI2 * 2 * u));
    P.coudeD.rotation.z = k * rad(8) * Math.cos(PI2 * 2 * u);
    opa(cercle, k ? 0.9 : 0.15);
  } };
};
D['co-flex-ext'] = (c) => {
  c.table();
  const P = c.patient('dd', { z: 0.1 });
  teindre(P.epauleD, M.fixe); teindre(P.coudeD, M.mob);
  P.epauleD.rotation.z = -rad(42);
  const pr = c.praticien({ x: 0.08, z: 0.96, face: [-0.6, -1], fente: 0.25 });
  const ext = c.ancre(P.coudeD, [0, 0.015, -0.055]), int = c.ancre(P.coudeD, [0, -0.21, 0.01]);
  c.mains(pr, [int, ext]);
  const fl = fleche(P.epauleD, arc([0, -0.29, 0], 0.2, 170, 95, 'yz'));
  c.etiq(c.ancre(P.coudeD, [0, 0.03, -0.11]), 'prise à 3 doigts derrière le coude');
  c.etiq(c.ancre(P.coudeD, [0, -0.3, 0]), 'jusqu\'en extension');
  return { cam: [0.5, 1.75, -1.1], cible: [-0.16, 0.95, 0.45], maj(p) {
    const f = onde(p, 0.45, 0.47, 0.9);
    P.coudeD.rotation.x = -rad(100 * f);
    pr.g.position.x = 0.08 - 0.07 * f;
    opa(fl, p < 0.47 ? 1 : 0.35);
  } };
};
// coude en gros plan : humérus, ulna, radius et tête radiale
function coudeOs(c) {
  const sc = c.scene, plan = boite(1.3, 0.04, 0.5, M.table); plan.position.set(0.1, H - 0.02, 0); sc.add(plan);
  const hum = osEntre(sc, [-0.62, 0.9, 0], [-0.03, 0.9, 0], 0.045, M.fixe);
  const cond = boule(0.055, M.fixe, 0.8, 0.8, 1.35); cond.position.set(0, 0.9, 0); sc.add(cond);
  const fa = groupe(sc, [0, 0.9, 0]), pro = groupe(fa);
  osEntre(pro, [0.04, 0.012, 0.036], [0.55, 0, 0.042], 0.021, M.mob);
  osEntre(pro, [-0.035, -0.012, -0.03], [0.56, -0.004, -0.036], 0.022, M.os);
  const ole = boule(0.03, M.os, 1, 1.1, 1); ole.position.set(-0.04, -0.02, -0.03); pro.add(ole);
  const tete = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 0.034, 24), M.mob); ombre(tete); tete.rotation.z = PI / 2; tete.position.set(0.04, 0.012, 0.036); fa.add(tete);
  const mainP = boule(0.048, M.os, 1.25, 0.55, 1.05); mainP.position.set(0.6, 0, 0); pro.add(mainP);
  const pouceP = boule(0.016, M.os, 1, 1, 2); pouceP.position.set(0.58, 0, 0.06); pro.add(pouceP);
  c.etiq(c.ancre(sc, [-0.4, 0.97, 0]), 'humérus'); c.etiq(c.ancre(fa, [0.05, -0.06, 0.07]), 'tête radiale');
  return { fa, pro, tete, mainP };
}
D['co-tr-post'] = (c) => {
  const K = coudeOs(c);
  const m5 = boule(0.04, M.main, 1.2, 0.55, 1.1); m5.position.set(0.045, 0.98, 0.04); c.scene.add(m5);
  const fl = fleche(c.scene, [[0.045, 1.13, 0.04], [0.045, 1.03, 0.04]]);
  const rot = fleche(K.fa, arc([0.32, 0, 0], 0.085, 100, 10, 'yz'));
  c.etiq(c.ancre(c.scene, [0.12, 1.07, 0.05]), 'M5 dans le pli du coude');
  c.etiq(c.ancre(K.fa, [0.32, 0.12, 0]), 'pronation : 90° au plus');
  return { cam: [0.42, 1.42, 0.82], cible: [0.12, 0.93, 0], maj(p) {
    const f = onde(p, 0.45, 0.52, 0.92);
    K.fa.rotation.z = rad(70 * f); K.pro.rotation.x = -rad(90 * f);
    K.tete.position.y = 0.012 - 0.012 * f; m5.position.y = 0.98 - 0.02 * f;
    opa(fl, 0.25 + 0.75 * f); opa(rot, 0.25 + 0.75 * f);
  } };
};
D['co-tr-ant'] = (c) => {
  const K = coudeOs(c);
  const pouce = boule(0.022, M.main, 1, 0.6, 1.6); pouce.position.set(0.045, 0.85, 0.045); c.scene.add(pouce);
  const fl = fleche(c.scene, [[0.045, 0.74, 0.045], [0.045, 0.83, 0.045]]);
  const butee = capsule(0.04, 0.16, M.main); butee.rotation.x = PI / 2; butee.position.set(0.72, 0.9, 0.0); butee.material = M.prat; c.scene.add(butee);
  c.etiq(c.ancre(c.scene, [0.05, 0.79, 0.1]), 'pouce derrière la tête radiale');
  c.etiq(c.ancre(c.scene, [0.74, 0.99, 0]), 'butée : crête iliaque');
  return { cam: [0.4, 1.4, 0.86], cible: [0.14, 0.92, 0], maj(p) {
    const e = onde(p, 0.42, 0.62, 0.95);
    K.fa.rotation.z = rad(70 * (1 - e)); K.pro.rotation.x = -rad(90 * e);
    K.mainP.rotation.y = rad(16) * seg(e, 0.85, 1);
    K.tete.position.y = 0.012 + 0.012 * e; pouce.position.y = 0.85 + 0.022 * e;
    opa(fl, 0.25 + 0.75 * e);
  } };
};
D['co-mio'] = (c) => {
  const sc = c.scene, plan = boite(1.2, 0.04, 0.5, M.table); plan.position.set(0, H - 0.02, 0); sc.add(plan);
  const gR = groupe(sc), gU = groupe(sc);
  osEntre(gR, [-0.5, 0.86, 0.05], [0.3, 0.86, 0.056], 0.024, M.os); osEntre(gU, [-0.5, 0.86, -0.05], [0.3, 0.86, -0.054], 0.021, M.os);
  const memb = new T.Mesh(new T.PlaneGeometry(0.8, 0.075), M.memb); memb.rotation.x = -PI / 2; memb.position.set(-0.1, 0.86, 0.001); sc.add(memb);
  const gT = groupe(sc);
  const th = [1, -1].map((s) => { const g = groupe(gT, [0, 0.89, s * 0.052]); const b = boule(0.024, M.main, 2.2, 0.5, 1); g.add(b); const f = boule(0.012, M.main, 2.4, 0.7, 1); f.position.set(0, -0.06, -s * 0.03); g.add(f); return g; });
  const flG = fleche(gT, [[0, 0.92, 0.07], [0, 0.92, 0.14]]), flD = fleche(gT, [[0, 0.92, -0.07], [0, 0.92, -0.14]]);
  c.etiq(c.ancre(sc, [0.32, 0.9, 0.08]), 'radius'); c.etiq(c.ancre(sc, [0.32, 0.9, -0.08]), 'ulna');
  c.etiq(c.ancre(sc, [-0.42, 0.88, 0]), 'membrane interosseuse'); c.etiq(c.ancre(gT, [0, 0.98, 0]), 'pouces : face antérieure');
  return { cam: [0.62, 1.32, 0.62], cible: [-0.02, 0.86, 0], maj(p) {
    const s = Math.min(2, Math.floor(p * 3)), u = p * 3 - s, press = onde(u, 0.3, 0.7, 0.92), X = [0.18, 0.02, -0.14][s];
    gR.position.z = 0.012 * press; gU.position.z = -0.012 * press; memb.scale.y = 1 + 0.32 * press;
    gT.position.x = X; th[0].position.z = 0.052 + 0.012 * press; th[1].position.z = -0.052 - 0.012 * press;
    th[0].rotation.x = -0.35 * press; th[1].rotation.x = 0.35 * press;
    opa(flG, press); opa(flD, press);
  } };
};
// poignet et main
function zoomMain(c, o) {
  const plan = boite(1.25, 0.04, 0.6, M.table); plan.position.set(o && o.planX || 0, H - 0.02, 0); c.scene.add(plan);
  return squelette(c.scene, o);
}
D['po-rui'] = (c) => {
  const K = zoomMain(c);
  const pads = (g, z) => { pastille(g, [-0.2, 0.045, z]); pastille(g, [-0.2, -0.045, z]); };
  pads(K.gR, 0.06); pads(K.gU, -0.06);
  const flR = fleche(c.scene, [[-0.3, 0.86, 0.13], [-0.3, 0.94, 0.13]], { double: true }), flU = fleche(c.scene, [[-0.3, 0.86, -0.13], [-0.3, 0.94, -0.13]], { double: true });
  c.etiq(c.ancre(K.gR, [-0.45, 0.05, 0.06]), 'radius'); c.etiq(c.ancre(K.gU, [-0.45, 0.05, -0.06]), 'ulna'); c.etiq(c.ancre(K.gR, [-0.2, 0.08, 0.06]), 'pouces dessus, index dessous');
  return { cam: [0.1, 1.3, 0.72], cible: [-0.2, 0.86, 0], maj(p) {
    const tension = doux(seg(p, 0, 0.06)) * (1 - doux(seg(p, 0.96, 1)));
    let ry = 0, uy = 0;
    if (p < 0.3) ry = 0.013 * S(p / 0.3, 2); else if (p < 0.6) uy = 0.013 * S((p - 0.3) / 0.3, 2); else if (p < 0.96) { const s = 0.011 * S((p - 0.6) / 0.36, 2); ry = s; uy = -s; }
    K.gR.position.set(0, ry, 0.004 * tension); K.gU.position.set(0, uy, -0.004 * tension);
    K.radius.material = ry !== 0 ? M.mob : M.fixe; K.ulna.material = uy !== 0 ? M.mob : M.fixe;
    opa(flR, ry !== 0 ? 1 : 0.1); opa(flU, uy !== 0 ? 1 : 0.1);
  } };
};
function glissement(c, rangee) {
  const K = zoomMain(c);
  teindre([K.gR, K.gU], M.fixe);
  if (rangee === 2) teindre(K.r1, M.fixe);
  teindre(rangee === 1 ? K.r1 : K.r2, M.mob);
  const fixeX = rangee === 1 ? -0.13 : -0.06, mobX = rangee === 1 ? -0.06 : -0.005;
  pastille(rangee === 1 ? K.gR : K.r1, [rangee === 1 ? fixeX : 0, 0.045, 0.01], 1.6, 0.6, 2.2); pastille(rangee === 1 ? K.gR : K.r1, [rangee === 1 ? fixeX : 0, -0.045, 0.01], 1.6, 0.6, 2.2);
  const mob = rangee === 1 ? K.carpe : K.mc;
  pastille(rangee === 1 ? K.r1 : K.r2, [0.01, 0.042, 0], 1.3, 0.6, 2.2); pastille(rangee === 1 ? K.r1 : K.r2, [0.01, -0.042, 0], 1.3, 0.6, 2.2);
  const fl = fleche(c.scene, [[mobX, 0.8, 0.16], [mobX, 0.93, 0.16]], { double: true });
  c.etiq(c.ancre(c.scene, [fixeX - 0.12, 0.94, 0]), rangee === 1 ? 'avant-bras fixé' : '1re rangée fixée');
  c.etiq(c.ancre(c.scene, [mobX + 0.02, 0.97, 0.12]), rangee === 1 ? '1re rangée : avant ↔ arrière' : '2e rangée : avant ↔ arrière');
  return { cam: [0.32, 1.28, 0.7], cible: [-0.06, 0.86, 0], maj(p) { mob.position.y = 0.012 * S(p, 3); opa(fl, 0.9); } };
}
D['po-rc-glis'] = (c) => glissement(c, 1);
D['po-mc-glis'] = (c) => glissement(c, 2);
function circum(c, rangee) {
  const K = zoomMain(c);
  teindre([K.gR, K.gU], M.fixe);
  if (rangee === 2) teindre(K.r1, M.fixe);
  teindre(rangee === 1 ? K.r1 : K.r2, M.mob);
  const g = rangee === 1 ? K.carpe : K.mc, cible = rangee === 1 ? K.r1 : K.r2;
  [0.04, -0.03].forEach((z) => { pastille(cible, [0.005, 0.04, z]); pastille(cible, [0.005, -0.04, z], 2, 0.6, 0.8); });
  chemin(K.racine, arc([0.33, 0, 0], 0.06, 0, 360, 'yz', 40));
  c.etiq(c.ancre(cible, [0, 0.08, 0]), (rangee === 1 ? '1re' : '2e') + ' rangée : traction puis circumductions');
  return { cam: [0.62, 1.22, 0.62], cible: [0.05, 0.86, 0], maj(p) {
    const tire = doux(seg(p, 0, 0.15)) * (1 - doux(seg(p, 0.95, 1))), u = seg(p, 0.2, 0.95), k = u > 0 && u < 1 ? 1 : 0;
    g.position.x = (rangee === 1 ? -0.06 : 0.055) + 0.01 * tire;
    g.rotation.z = k * rad(14) * Math.sin(PI2 * 2 * u); g.rotation.y = k * rad(7) * Math.cos(PI2 * 2 * u);
  } };
}
D['po-rc-circ'] = (c) => circum(c, 1);
D['po-mc-circ'] = (c) => circum(c, 2);
D['po-carpe-compr'] = (c) => {
  const sc = c.scene, plan = boite(1.0, 0.04, 0.7, M.table); plan.position.set(0, H - 0.02, 0); sc.add(plan);
  const K = squelette(sc, { y: 1.38 }); K.racine.rotation.z = PI / 2;
  teindre([K.r1, K.r2], M.mob); teindre([K.gR, K.gU], M.fixe);
  const thA = boule(0.05, M.main, 0.45, 1.5, 1.7), thB = boule(0.05, M.main, 0.45, 1.5, 1.7); thA.position.set(0.03, 0.07, 0); thB.position.set(0.03, -0.07, 0); K.carpe.add(thA, thB);
  const huit = []; for (let i = 0; i <= 60; i++) { const t = PI2 * i / 60; huit.push([0.42, 0.06 * Math.sin(t), -0.05 * Math.sin(2 * t)]); }
  chemin(K.racine, huit);
  c.etiq(c.ancre(K.carpe, [0.03, 0.15, 0]), 'éminences thénar devant et derrière le carpe');
  c.etiq(c.ancre(K.racine, [0.48, 0, 0]), 'mouvements en 8');
  c.etiq(c.ancre(sc, [0, H + 0.04, 0.2]), 'coude posé sur la table');
  return { cam: [0.95, 1.6, 1.0], cible: [0, 1.32, 0], maj(p) {
    const cp = doux(seg(p, 0, 0.12)) * (1 - doux(seg(p, 0.95, 1))), u = seg(p, 0.15, 0.95), t = PI2 * 2 * u, k = u > 0 && u < 1 ? 1 : 0;
    thA.position.y = 0.07 - 0.012 * cp; thB.position.y = -0.07 + 0.012 * cp;
    K.carpe.rotation.z = k * rad(11) * Math.sin(t); K.carpe.rotation.y = k * rad(9) * Math.sin(2 * t);
  } };
};
D['po-carpe-ouv'] = (c) => {
  const sc = c.scene, plan = boite(0.9, 0.04, 0.6, M.table); plan.position.set(0, H - 0.02, 0); sc.add(plan);
  const yc = 1.0, R0 = 0.12, A0 = [-58, -20, 20, 58], noms = ['hamatum', 'capitatum', 'trapézoïde', 'trapèze'];
  const osA = A0.map((a, i) => { const b = boule(0.034, i === 0 || i === 3 ? M.mob : M.os, 2.4, 0.9, 1.05); sc.add(b); return b; });
  const tendons = [-0.04, -0.013, 0.013, 0.04].map((z, i) => { const t = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.5, 12), M.muscle); t.rotation.z = PI / 2; t.position.set(0, yc - 0.05 + (i % 2) * 0.016, z); sc.add(t); return t; });
  let ret = null;
  const pouces = [1, -1].map((s) => boule(0.026, M.main, 1.6, 0.7, 1.1)), index = [1, -1].map((s) => boule(0.02, M.main, 1.6, 0.6, 1));
  pouces.concat(index).forEach((b) => sc.add(b));
  const flG = fleche(sc, [[0, yc + 0.03, 0.16], [0, yc + 0.03, 0.23]]), flD = fleche(sc, [[0, yc + 0.03, -0.16], [0, yc + 0.03, -0.23]]);
  c.etiq(c.ancre(sc, [0, yc - 0.02, 0]), 'canal carpien'); c.etiq(c.ancre(sc, [0, yc + 0.1, 0.18]), 'pouces : s\'écartent'); c.etiq(c.ancre(sc, [0, yc - 0.22, 0]), 'index : appui sur la face dorsale');
  const pos = (o) => {
    const Rr = R0 * (1 + 0.25 * o), yb = yc - R0;
    return A0.map((a) => { const ar = rad(a * (1 + 0.28 * o)); return [0, yb + Rr - Rr * Math.cos(ar), Rr * Math.sin(ar)]; });
  };
  return { cam: [0.62, 1.18, 0.32], cible: [0, 0.97, 0], maj(p) {
    const o = onde(p, 0.35, 0.6, 0.9), P = pos(o);
    osA.forEach((b, i) => { b.position.set(P[i][0], P[i][1], P[i][2]); b.rotation.x = -rad(A0[i] * (1 + 0.28 * o)); });
    if (ret) { sc.remove(ret); ret.geometry.dispose(); }
    const bord = (q) => new T.Vector3(0, q[1] + 0.03, q[2]);
    const courbe = new T.QuadraticBezierCurve3(bord(P[0]), new T.Vector3(0, yc + 0.06 - 0.02 * o, 0), bord(P[3]));
    ret = new T.Mesh(new T.TubeGeometry(courbe, 20, 0.008, 8, false), M.memb); sc.add(ret);
    pouces[0].position.set(0.02, P[3][1] + 0.05, P[3][2] + 0.01); pouces[1].position.set(0.02, P[0][1] + 0.05, P[0][2] - 0.01);
    index[0].position.set(0.02, yc - R0 - 0.05, 0.06); index[1].position.set(0.02, yc - R0 - 0.05, -0.06);
    opa(flG, 0.2 + 0.8 * o); opa(flD, 0.2 + 0.8 * o);
  } };
};
D['po-tm'] = (c) => {
  const K = zoomMain(c, { y: 0.92 });
  K.racine.rotation.x = -PI / 2;
  teindre(K.r2os[0], M.fixe); teindre(K.m[0], M.mob);
  pastille(K.r2, [0.01, 0.04, 0.09]); pastille(K.r2, [0.01, -0.04, 0.09]);
  pastille(K.m[0], [0.05, 0.035, 0.035], 1.2, 0.6, 2); pastille(K.m[0], [0.05, -0.035, 0.035], 1.2, 0.6, 2);
  const g = K.m[0], ax = g.userData.axe, base = g.position.clone();
  chemin(g.parent, arc([0.105, 0, 0.175], 0.03, 0, 360, 'xy', 36));
  c.etiq(c.ancre(K.r2, [0.01, 0.08, 0.1]), 'trapèze tenu en pince (fixé)'); c.etiq(c.ancre(g, [0.12, 0.05, 0.08]), 'M1 : traction puis circumductions');
  return { cam: [0.35, 1.32, 0.78], cible: [0.02, 0.95, 0.05], maj(p) {
    const d = 0.012 * doux(seg(p, 0, 0.25)) * (1 - doux(seg(p, 0.95, 1))), u = seg(p, 0.3, 0.95), k = u > 0 && u < 1 ? 1 : 0;
    g.position.copy(base).addScaledVector(ax, d);
    g.rotation.y = k * rad(11) * Math.sin(PI2 * 2 * u); g.rotation.z = k * rad(11) * Math.cos(PI2 * 2 * u);
  } };
};
D['po-meta'] = (c) => {
  const K = zoomMain(c);
  const A = K.m[2], B = K.m[3];
  [A, B].forEach((g) => { pastille(g, [0.17, 0.03, 0], 1.4, 0.6, 1); pastille(g, [0.17, -0.03, 0], 1.4, 0.6, 1); });
  c.etiq(c.ancre(A, [0.24, 0.05, 0.02]), 'M3'); c.etiq(c.ancre(B, [0.24, 0.05, -0.02]), 'M4');
  return { cam: [0.6, 1.2, 0.5], cible: [0.12, 0.86, 0], maj(p) {
    let a = 0, b = 0;
    if (p < 0.33) b = rad(9) * S(p / 0.33, 2); else if (p < 0.66) a = rad(9) * S((p - 0.33) / 0.33, 2); else { const s = rad(7) * S((p - 0.66) / 0.34, 2); a = s; b = -s; }
    A.rotation.z = a; B.rotation.z = b;
    teindre(A, a !== 0 ? M.mob : M.fixe); teindre(B, b !== 0 ? M.mob : M.fixe);
  } };
};
D['po-doigts'] = (c) => {
  const K = zoomMain(c);
  const m = K.m[1], p1 = m.userData.ph[0], ax = m.userData.axe, base = p1.position.clone();
  teindre(m.userData.os, M.fixe); teindre(p1, M.mob);
  const ongle = boule(0.008, M.actif, 1.4, 0.6, 1); ongle.position.set(ax.x * 0.06, 0.013, ax.z * 0.06); p1.add(ongle);
  pastille(m, [0.19, 0.03, 0.04]); pastille(m, [0.19, -0.03, 0.04]); pastille(p1, [0.04, 0.03, 0.002]); pastille(p1, [0.04, -0.03, 0.002]);
  c.etiq(c.ancre(m, [0.14, 0.06, 0.05]), 'os proximal fixé'); c.etiq(c.ancre(p1, [0.05, 0.06, 0]), 'os distal');
  const q = new T.Quaternion();
  return { cam: [0.55, 1.1, 0.42], cible: [0.26, 0.86, 0.05], maj(p) {
    const ph = Math.min(3, Math.floor(p * 4)), u = p * 4 - ph, s = S(u, 2);
    p1.position.copy(base); p1.quaternion.identity();
    if (ph === 0) p1.position.addScaledVector(ax, 0.008 * s);
    else if (ph === 1) { q.setFromAxisAngle(ax, rad(30) * s); p1.quaternion.copy(q); }
    else if (ph === 2) p1.position.y += 0.009 * s;
    else p1.position.z += 0.009 * s;
  } };
};
// thorax : rachis visible, niveau travaillé en ambre
D['th-rolling'] = (c) => {
  c.table();
  const P = c.patient('pv', { rachis: true });
  const pr = c.praticien({ x: 0.22, z: -0.6, face: [0, 1], fente: 0.15 });
  const sacrum = c.ancre(P.racine, [0, -0.03, -0.14]), pouce = c.ancre(P.thorax, [0, 0, -0.14]);
  c.mains(pr, [pouce, sacrum]);
  const niv = c.etiq(c.ancre(P.thorax, [0, 0, -0.2]), 'T12');
  c.etiq(c.ancre(P.racine, [0, -0.05, -0.22]), 'balancier du sacrum');
  return { cam: [0.55, 2.0, 1.3], cible: [0.02, 0.92, 0], maj(p) {
    const n = 12 - Math.min(11, Math.floor(p * 12)), b = S(p, 12);
    P.racine.rotation.y = rad(4) * b; P.thorax.rotation.y = -rad(2) * b;
    activerVert(P, n);
    const v = P.vert[n].position; pouce.position.set(-0.02, v.y, -0.14); niv.textContent = 'T' + n; niv.__ancre.position.set(0, v.y, -0.22);
  } };
};
function membreSup(c, extra) {
  c.table();
  const P = c.patient('pv', { z: -0.08, rachis: true });
  P.epauleD.rotation.z = -PI / 2; P.coudeD.rotation.x = -PI / 2;
  teindre([P.epauleD, P.coudeD], M.mob);
  const pr = c.praticien({ x: -0.32, z: -0.74, face: [-0.35, 1], fente: 0.28 });
  const ext = c.ancre(P.epauleD, [0, 0.02, -0.08]);
  const cercle = fleche(P.thorax, arc([-0.215, 0.34, -0.06], 0.05, 200, 340, 'yz'));
  return { P, pr, ext, cercle, circ(p, n) { const f = PI2 * n * p; P.epauleD.position.y = 0.34 + 0.025 * Math.cos(f); P.epauleD.position.z = -0.03 * (1 + Math.sin(f)) / 2; P.epauleD.rotation.x = rad(8) * Math.sin(f); return f; } };
}
D['th-ms-mob'] = (c) => {
  const B = membreSup(c), P = B.P, pouce = c.ancre(P.thorax, [0, 0, -0.14]);
  c.mains(B.pr, [B.ext, pouce]);
  const niv = c.etiq(c.ancre(P.thorax, [0, 0, -0.2]), 'T1');
  c.etiq(c.ancre(P.epauleD, [0, -0.29, 0.02]), 'avant-bras pendant'); c.etiq(c.ancre(P.thorax, [-0.215, 0.42, -0.14]), 'circumductions postérieures');
  return { cam: [-0.3, 2.35, 1.05], cible: [-0.32, 0.9, -0.22], maj(p) {
    const n = 1 + Math.min(8, Math.floor(p * 9)); B.circ(p, 9);
    activerVert(P, n);
    const v = P.vert[n].position; pouce.position.set(-0.02, v.y, -0.14); niv.textContent = 'T' + n; niv.__ancre.position.set(0, v.y, -0.2);
  } };
};
D['th-paravert'] = (c) => {
  const B = membreSup(c), P = B.P;
  const muscle = capsule(0.032, 0.36, M.muscle); muscle.position.set(0.058, 0.2, -0.12); muscle.scale.set(1, 1, 0.45); P.thorax.add(muscle);
  const main = c.ancre(P.thorax, [0.035, 0.34, -0.14]);
  c.mains(B.pr, [B.ext, main]);
  const flM = fleche(P.thorax, [[0.06, 0.34, -0.17], [0.15, 0.34, -0.17]]), flB = fleche(P.coudeD, [[0, 0.02, 0.06], [0, 0.02, 0.06]].map((x, i) => [x[0] - i * 0.12, x[1], x[2]]));
  c.etiq(c.ancre(P.thorax, [0.11, 0.06, -0.15]), 'paravertébraux du côté opposé');
  return { cam: [-0.15, 2.35, 1.05], cible: [-0.2, 0.9, -0.12], maj(p) {
    const f = B.circ(p, 8), s = (1 + Math.sin(f)) / 2;
    main.position.y = 0.36 - 0.3 * p; flM.position.y = -0.3 * p;
    muscle.scale.x = 1 + 0.28 * s; opa(flM, 0.3 + 0.7 * s); opa(flB, 0.3 + 0.7 * s);
    activerVert(P, 0);
  } };
};
D['th-trapeze'] = (c) => {
  const B = membreSup(c), P = B.P;
  P.tete.rotation.y = rad(55);
  const trap = new T.Group(); P.thorax.add(trap);
  const fibre = osEntre(trap, [-0.035, 0.44, -0.07], [-0.2, 0.36, -0.06], 0.03, M.muscle);
  const main = c.ancre(P.thorax, [-0.12, 0.42, -0.1]);
  c.mains(B.pr, [B.ext, main]);
  const fl = fleche(P.thorax, [[-0.12, 0.45, -0.16], [-0.12, 0.53, -0.1]]);
  c.etiq(c.ancre(P.thorax, [-0.12, 0.5, -0.17]), 'trapèze : vers le haut et l\'avant'); c.etiq(c.ancre(P.tete, [0.1, 0.22, 0]), 'tête tournée à l\'opposé');
  return { cam: [-0.75, 2.2, 0.95], cible: [-0.55, 0.95, -0.2], maj(p) {
    const f = B.circ(p, 2), s = (1 + Math.sin(f)) / 2;
    main.position.y = 0.42 + 0.012 * s; fibre.scale.x = fibre.scale.z = 1 + 0.15 * s; opa(fl, 0.3 + 0.7 * s);
    activerVert(P, 0);
  } };
};
D['th-ext'] = (c) => {
  c.table();
  const P = c.patient('pv', { rachis: true });
  for (const [cc, s] of [['D', -1], ['G', 1]]) { P['epaule' + cc].rotation.x = -rad(160); P['epaule' + cc].rotation.z = s * rad(12); P['coude' + cc].rotation.x = -rad(115); }
  const pr = c.praticien({ x: -1.42, z: 0.2, face: [1, -0.15], fente: 0.3 });
  const talon = c.ancre(P.thorax, [0, 0.35, -0.15]), avb = c.ancre(P.coudeD, [0.05, -0.18, 0]);
  c.mains(pr, [avb, talon]);
  const fl = fleche(P.thorax, [[0, 0.42, -0.27], [0, 0.36, -0.17]]);
  const niv = c.etiq(c.ancre(P.thorax, [0, 0.35, -0.24]), 'T2');
  c.etiq(c.ancre(pr.haut, [0, 0.85, 0]), 'le praticien se redresse');
  return { cam: [-0.35, 1.6, 1.6], cible: [-0.55, 1.0, 0], maj(p) {
    const n = 2 + Math.min(7, Math.floor(p * 8)), u = p * 8 - (n - 2), e = onde(u, 0.4, 0.6, 0.95);
    P.thorax.rotation.x = -rad(10 * e); pr.haut.rotation.x = -rad(6 * e); pr.haut.position.y = 0.96 + 0.03 * e;
    activerVert(P, n);
    const y = P.vert[n].position.y; talon.position.set(0, y, -0.15); fl.position.y = y - 0.36; niv.textContent = 'T' + n; niv.__ancre.position.y = y; opa(fl, 0.25 + 0.75 * e);
  } };
};
D['th-assis'] = (c) => {
  c.table();
  const P = c.patient('assis', { z: 0.02, rachis: true });
  P.epauleD.rotation.x = -rad(95); P.epauleD.rotation.z = rad(28); P.coudeD.rotation.x = -rad(140);
  P.epauleG.rotation.x = -rad(85); P.epauleG.rotation.z = -rad(28); P.coudeG.rotation.x = -rad(140);
  const pr = c.praticien({ x: -0.16, z: -0.5, face: [0.25, 1], fente: -0.1 });
  const hypo = c.ancre(P.tronc, [0.03, 0.13, -0.14]), epauleOp = c.ancre(P.thorax, [0.2, 0.37, 0]);
  c.mains(pr, [epauleOp, hypo]);
  const flRot = fleche(P.tronc, [[0.06, 0.13, -0.2], [0.06, 0.13, -0.12]]);
  const flInc = fleche(P.tronc, arc([0, 0.13, -0.16], 0.55, 80, 100, 'xy'));
  activerVert(P, 12);
  c.etiq(c.ancre(P.tronc, [0.03, 0.1, -0.21]), 'hypothénar : transverse opposée de T12');
  return { cam: [1.25, 1.7, -0.95], cible: [0, 1.15, -0.05], maj(p) {
    const e = onde(p, 0.15, 0.78, 0.95), i = p < 0.25 ? 0 : onde(p - 0.25, 0.15, 0.53, 0.7), r = p < 0.5 ? 0 : onde(p - 0.5, 0.15, 0.28, 0.45);
    P.thorax.rotation.set(-rad(8 * e), -rad(14 * r), rad(10 * i));
    opa(flInc, i * (p < 0.55 ? 1 : 0.3)); opa(flRot, r);
  } };
};

/* ---------- vues : moteur partagé, caméra orbitale, étiquettes, boucle ---------- */
function moteur() {
  if (R) return R;
  R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  R.setPixelRatio(1); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setClearColor(0x000000, 0);
  return R;
}
const VUES = new Set();
let RAF = 0;
function relancer() { if (!RAF) RAF = requestAnimationFrame(boucle); }
function boucle(now) {
  RAF = 0;
  let encore = false;
  for (const v of VUES) {
    if (!v.el.isConnected || v.el.dataset.jeton !== v.jeton) { fermer(v); continue; }
    if (!v.visible || !v.l) continue;
    if (v.lecture) { v.p = (v.p0 + (now - v.t0) * v.vitesse / v.cycle) % 1; encore = true; }
    if (v.lecture || v.sale) { dessiner(v); v.sale = false; }
  }
  if (encore) relancer();
}
const tmp = () => new T.Vector3();
function dessiner(v) {
  try { v.maj(v.p); } catch (e) { /* une erreur de pose ne doit pas bloquer la page */ }
  v.scene.updateMatrixWorld(true);
  v.bras.forEach((b) => b());
  const r = moteur();
  if (r.__l !== v.l || r.__h !== v.h) { r.setSize(v.l, v.h, false); r.__l = v.l; r.__h = v.h; }
  r.render(v.scene, v.cam);
  v.ctx.clearRect(0, 0, v.l, v.h); v.ctx.drawImage(r.domElement, 0, 0, v.l, v.h);
  const w = tmp(), L = v.cadre.clientWidth, Hh = v.cadre.clientHeight;
  v.etiq.forEach((e) => {
    e.obj.getWorldPosition(w); w.project(v.cam);
    const vis = w.z < 1 && Math.abs(w.x) < 1.05 && Math.abs(w.y) < 1.05;
    e.s.style.display = vis ? '' : 'none';
    if (vis) e.s.style.transform = 'translate(' + Math.round((w.x + 1) / 2 * L) + 'px,' + Math.round((1 - w.y) / 2 * Hh) + 'px) translate(-50%,-50%)';
  });
  const et = v.etapes.find((x) => v.p >= x[0] && v.p < x[1]) || v.etapes[0];
  if (et && v.leg.textContent !== et[2]) v.leg.textContent = et[2];
}
function fermer(v) {
  VUES.delete(v);
  if (v.obs) v.obs.disconnect();
  if (v.ro) v.ro.disconnect();
  v.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
}
function placerCam(v) {
  const c = v.cible, r = v.r;
  v.cam.position.set(c.x + r * Math.cos(v.el2) * Math.sin(v.az), c.y + r * Math.sin(v.el2), c.z + r * Math.cos(v.el2) * Math.cos(v.az));
  v.cam.lookAt(c);
}
async function monter(el, id, o) {
  o = o || {};
  const construire = D[id];
  if (!construire) return null;
  const jeton = String(Math.random()).slice(2);
  el.dataset.jeton = jeton;
  el.innerHTML = '<p class="anim-titre">Animation 3D · glisser pour tourner autour</p><div class="v3d-cadre"><canvas class="v3d" role="img" aria-label="Animation en trois dimensions de la technique"></canvas><div class="v3d-calque" aria-hidden="true"></div><p class="v3d-attente">Préparation de la 3D…</p></div>'
    + '<div class="anim-bas"><p class="anim-leg"></p><div class="anim-btns"><button type="button" data-a="lecture" aria-pressed="false">Pause</button><button type="button" data-a="lent" aria-pressed="false">Ralenti</button><button type="button" data-a="vue">Recentrer</button>' + (o.basculer ? '<button type="button" data-a="schema">Schéma 2D</button>' : '') + '</div></div>';
  if (o.basculer) el.querySelector('[data-a="schema"]').onclick = o.basculer;
  try { await charger(); } catch (e) { if (el.dataset.jeton === jeton && o.repli) o.repli(); return null; }
  if (el.dataset.jeton !== jeton || !el.isConnected) return null;
  const scene = new T.Scene();
  decor(scene);
  const v = { el, jeton, scene, etiq: [], bras: [], p: 0.3, p0: 0.3, t0: 0, vitesse: 1, lecture: true, visible: true, sale: true, l: 0, h: 0 };
  v.cadre = el.querySelector('.v3d-cadre'); v.canvas = el.querySelector('.v3d'); v.ctx = v.canvas.getContext('2d'); v.leg = el.querySelector('.anim-leg');
  const calque = el.querySelector('.v3d-calque');
  const c = {
    scene,
    table: (x) => table(scene, x),
    patient: (pose, x) => patient(scene, pose, x),
    praticien: (x) => praticien(scene, x),
    ancre: (parent, pos) => groupe(parent, pos),
    etiq: (obj, texte) => { const s = document.createElement('span'); s.className = 'l3d'; s.textContent = texte; s.__ancre = obj; calque.append(s); v.etiq.push({ obj, s }); return s; },
    mains: (pr, cibles) => {
      const mit = cibles.map(() => mitaine(scene));
      v.bras.push(() => {
        pr.haut.updateMatrixWorld(true);
        pr.bras.forEach((b, i) => {
          const cible = cibles[i], Sp = pr.haut.localToWorld(b.epaule.clone());
          const Tg = cible ? cible.getWorldPosition(new T.Vector3()) : pr.haut.localToWorld(new T.Vector3(b.s * 0.24, -0.12, 0.08));
          const E = ik(Sp, Tg, pr.L1, pr.L2, pr.haut.localToWorld(new T.Vector3(b.s * 0.7, -0.1, -0.35)));
          placer(b.a, Sp, E); placer(b.b, E, Tg); b.coude.position.copy(E);
          if (mit[i]) { mit[i].position.copy(Tg); mit[i].lookAt(Tg.clone().add(Tg.clone().sub(E))); }
        });
      });
    }
  };
  let def;
  try { def = construire(c); } catch (e) { if (o.repli) o.repli(); return null; }
  v.maj = def.maj; v.cible = V(def.cible);
  const d = V(def.cam).sub(v.cible);
  // gros plans du poignet et de la main : caméra plus proche
  v.r = d.length() * (/^po-/.test(id) ? 0.74 : 1); v.el2 = Math.asin(d.y / d.length()); v.az = Math.atan2(d.x, d.z); v.depart = [v.az, v.el2];
  v.cam = new T.PerspectiveCamera(36, 1.6, 0.05, 30); placerCam(v);
  const ref = window.TOG_ANIM && window.TOG_ANIM.legendes ? window.TOG_ANIM.legendes(id) : null;
  v.etapes = (ref && ref.etapes) || [[0, 1, '']]; v.cycle = (ref && ref.cycle) || 5000;
  el.querySelector('.v3d-attente').remove();
  // taille du canevas : suit la largeur du cadre
  const dim = () => { const dpr = Math.min(2, window.devicePixelRatio || 1), L = v.cadre.clientWidth, Hh = v.cadre.clientHeight; if (!L || !Hh) return; v.l = Math.round(L * dpr); v.h = Math.round(Hh * dpr); v.canvas.width = v.l; v.canvas.height = v.h; v.cam.aspect = L / Hh; v.cam.updateProjectionMatrix(); v.sale = true; relancer(); };
  if ('ResizeObserver' in window) { v.ro = new ResizeObserver(dim); v.ro.observe(v.cadre); }
  dim();
  if ('IntersectionObserver' in window) { v.obs = new IntersectionObserver((x) => { v.visible = x[0].isIntersecting; if (v.visible) { v.t0 = performance.now(); v.p0 = v.p; v.sale = true; relancer(); } }); v.obs.observe(el); }
  // caméra : glisser (horizontalement au doigt, dans tous les sens à la souris)
  let x0 = 0, y0 = 0, tire = false;
  v.canvas.addEventListener('pointerdown', (e) => { tire = true; x0 = e.clientX; y0 = e.clientY; try { v.canvas.setPointerCapture(e.pointerId); } catch (x) {} });
  v.canvas.addEventListener('pointermove', (e) => {
    if (!tire) return;
    v.az -= (e.clientX - x0) * 0.01;
    if (e.pointerType === 'mouse') v.el2 = Math.max(0.06, Math.min(1.45, v.el2 + (e.clientY - y0) * 0.008));
    x0 = e.clientX; y0 = e.clientY; placerCam(v); v.sale = true; relancer();
  });
  ['pointerup', 'pointercancel'].forEach((t) => v.canvas.addEventListener(t, () => { tire = false; }));
  const bL = el.querySelector('[data-a="lecture"]'), bR = el.querySelector('[data-a="lent"]');
  const reduit = o.reduit || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const majBouton = () => { bL.textContent = v.lecture ? 'Pause' : 'Lecture'; bL.setAttribute('aria-pressed', String(!v.lecture)); };
  if (reduit) v.lecture = false;
  majBouton();
  bL.onclick = () => { v.lecture = !v.lecture; v.t0 = performance.now(); v.p0 = v.p; majBouton(); v.sale = true; relancer(); };
  bR.onclick = () => { v.p0 = v.p; v.t0 = performance.now(); v.vitesse = v.vitesse === 1 ? 0.45 : 1; bR.setAttribute('aria-pressed', String(v.vitesse !== 1)); relancer(); };
  el.querySelector('[data-a="vue"]').onclick = () => { [v.az, v.el2] = v.depart; placerCam(v); v.sale = true; relancer(); };
  VUES.add(v);
  v.t0 = performance.now();
  relancer();
  return v;
}
window.TOG_3D = { existe: (id) => !!D[id], possible: webgl, monter, ids: () => Object.keys(D) };
})();
