/* =====================================================================
   T.O.G. — animations 3D des techniques de l’épaule, du poignet, de la main et du thorax (Three.js, chargé à la demande
   depuis outils/3d/ ; sans WebGL, le schéma 2D de tog/anim.js s'affiche à la place).
   Personnages aux proportions d'adulte (bassin, thorax, épaules, mains articulées doigt par doigt, vêtements),
   table à têtière, lumière d'une salle. Les prises suivent le vocabulaire du cours (gâchette, pince pouce-index,
   berceau, main à cheval, talon de la main, éminences thénar et hypothénar), calées sur les vidéos de l'école des
   techniques voisines : le praticien pose ses mains, ses bras suivent (cinématique inverse).
   Pour comprendre : os du poignet et de la main sous une peau translucide (violet : ce qui bouge, bleu-gris : ce qui
   reste fixe), épineuse travaillée en ambre, muscle étiré en rouge, flèches et légendes synchronisées (tog/anim.js).
   Glisser pour tourner autour ; pause, ralenti, vue de départ, bascule vers le schéma 2D.
   Un seul moteur WebGL pour toute la page : chaque vue recopie son image dans son propre canevas.
   Dessins originaux : les vidéos de démonstration de l'école restent la référence.
   ===================================================================== */
(function () {
'use strict';
const URL_THREE = '../3d/three.min.js?v=08fd7545'; // Three.js 0.170, hébergé sur le site (disponible hors connexion) ; adresse relative à ce script
let T = null, chargement = null, R = null, M = null, ENV = null, SPH = null;
const PI = Math.PI, PI2 = PI * 2;
const rad = (d) => d * PI / 180;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const doux = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const onde = (p, a, b, c) => (p < a ? doux(p / a) : p < b ? 1 : p < c ? 1 - doux((p - b) / (c - b)) : 0);
const S = (p, n) => Math.sin(PI2 * (n || 1) * p);

let possible = null;
function webgl() {
  if (possible !== null) return possible;
  try { const c = document.createElement('canvas'); possible = !!(window.WebGLRenderingContext && c.getContext('webgl2')); } catch (e) { possible = false; }
  return possible;
}
function charger() {
  if (!chargement) chargement = import(URL_THREE).then((m) => { T = m; materiaux(); return m; }).catch((e) => { chargement = null; throw e; });
  return chargement;
}
// Os sous la peau : dessinés seulement derrière la fenêtre translucide de la scène (fenetre()), pour qu'aucun ne dépasse ailleurs. Sans fenêtre, rien n'est coupé.
const FOYER = { value: null };
function decouper(mat) {
  FOYER.value ||= new T.Vector4(0, 0, 0, 1e3);
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.foyerOs = FOYER;
    sh.vertexShader = 'varying vec3 pointOs;\n' + sh.vertexShader.replace('#include <project_vertex>', 'pointOs = (modelMatrix * vec4(transformed, 1.)).xyz;\n#include <project_vertex>');
    sh.fragmentShader = 'varying vec3 pointOs; uniform vec4 foyerOs;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', 'if (distance(pointOs, foyerOs.xyz) > foyerOs.w) discard;\n#include <clipping_planes_fragment>');
  };
  return mat;
}
function materiaux() {
  const St = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6, metalness: 0 }, o || {}));
  M = {
    brun: St(0x382c28, { vertexColors: true, roughness: 0.84, side: T.DoubleSide }),
    chatain: St(0x67402b, { vertexColors: true, roughness: 0.84, side: T.DoubleSide }),
    teint: St(0xdfa17e, { vertexColors: true, roughness: 0.66 }),
    teint2: St(0xbd8060, { vertexColors: true, roughness: 0.66 }),
    blanc: St(0xbcaa9a, { roughness: 0.45 }),
    peau: St(0xe0ae8c, { roughness: 0.55 }),
    peau2: St(0xc68f6e, { roughness: 0.55 }),
    verre: St(0xeab99a, { transparent: true, opacity: 0.36, roughness: 0.35, depthWrite: false }),
    cheveux: St(0x6a4a33, { roughness: 0.92 }),
    cheveux2: St(0x2b2522, { roughness: 0.92 }),
    yeux: St(0x26221f, { roughness: 0.25 }),
    ongle: St(0xf1cdbb, { roughness: 0.3 }),
    short: St(0x3c414c, { roughness: 0.85 }),
    polo: St(0x1c2230, { roughness: 0.82 }),
    pantalon: St(0x26292f, { roughness: 0.85 }),
    chaussure: St(0xe7eaee, { roughness: 0.55 }),
    semelle: St(0x9aa2ad, { roughness: 0.7 }),
    table: St(0x2b62b5, { roughness: 0.48 }),
    metal: St(0xb3bbc6, { metalness: 0.65, roughness: 0.32 }),
    bois: St(0xb88a5a, { roughness: 0.7 }),
    chaise: St(0x3d4452, { roughness: 0.6 }),
    os: decouper(St(0xf0e4cc, { roughness: 0.45 })),
    osFixe: decouper(St(0x98acc8, { roughness: 0.5 })),
    osMob: decouper(St(0x8b7ff6, { roughness: 0.4, emissive: 0x3a2e9c, emissiveIntensity: 0.4 })),
    epineuse: St(0xd6bf9c, { roughness: 0.5 }),
    actif: decouper(St(0xffae1a, { roughness: 0.4, emissive: 0xb86e00, emissiveIntensity: 0.65 })),
    muscle: St(0xd9584b, { transparent: true, opacity: 0.6, roughness: 0.5, depthWrite: false }),
    lig: St(0xf2c64a, { transparent: true, opacity: 0.85, roughness: 0.4, side: T.DoubleSide, depthWrite: false }),
    tendon: St(0xf4efe2, { roughness: 0.4 }),
    fleche: St(0x4f46e5, { emissive: 0x3730a3, emissiveIntensity: 0.6, roughness: 0.4 }),
    chemin: new T.LineDashedMaterial({ color: 0x4f46e5, dashSize: 0.008, gapSize: 0.006, transparent: true, opacity: 0.9 })
  };
  SPH = new T.SphereGeometry(1, 32, 20);
}

/* ---------- briques de dessin ---------- */
const V3 = (a) => (a.isVector3 ? a.clone() : new T.Vector3(a[0], a[1], a[2]));
const BAS = () => new T.Vector3(0, -1, 0);
function ombre(m) { m.castShadow = true; m.receiveShadow = true; return m; }
function grp(parent, pos, rot) {
  const g = new T.Group();
  if (pos) g.position.set(pos[0], pos[1], pos[2]);
  if (rot) g.rotation.set(rot[0], rot[1], rot[2]);
  if (parent) parent.add(g);
  return g;
}
function maille(geo, mat, parent, pos, rot, sc) {
  const m = ombre(new T.Mesh(geo, mat));
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  if (sc) m.scale.set(sc[0], sc[1], sc[2]);
  if (mat && mat.transparent) { m.castShadow = false; m.receiveShadow = false; m.renderOrder = 2; }
  if (parent) parent.add(m);
  return m;
}
const ell = (parent, pos, r, mat, rot) => maille(SPH, mat, parent, pos, rot, r);
// membre effilé : deux sphères (rayon r1 en haut, r2 en bas, à L sous le pivot) reliées par leur tangente commune
function fuseauGeo(r1, r2, L) {
  const a = Math.asin(clamp((r1 - r2) / L, -0.95, 0.95)), pts = [];
  for (let i = 0; i <= 8; i++) { const t = -PI / 2 + (a + PI / 2) * i / 8; pts.push(new T.Vector2(Math.max(0, r2 * Math.cos(t)), -L + r2 * Math.sin(t))); }
  for (let i = 1; i <= 8; i++) { const t = a + (PI / 2 - a) * i / 8; pts.push(new T.Vector2(Math.max(0, r1 * Math.cos(t)), r1 * Math.sin(t))); }
  return new T.LatheGeometry(pts, 28);
}
const fuseau = (parent, pos, r1, r2, L, mat, rot, sc) => maille(fuseauGeo(r1, r2, L), mat, parent, pos, rot, sc);
const tourGeo = (prof) => new T.LatheGeometry(prof.map(([r, y]) => new T.Vector2(r, y)), 40);
// boîte aux arêtes arrondies (paume, plateaux) : normales calculées depuis la boîte intérieure, sans arêtes vives
function boiteRondeGeo(w, h, d, r) {
  const g = new T.BoxGeometry(w, h, d, 8, 8, 8), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); c.set(clamp(v.x, -hx, hx), clamp(v.y, -hy, hy), clamp(v.z, -hz, hz));
    v.sub(c); if (v.lengthSq() < 1e-14) continue;
    v.setLength(r); n.setXYZ(i, v.x / r, v.y / r, v.z / r); v.add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
function osEntre(parent, A, B, r, mat) {
  const a = V3(A), d = V3(B).sub(a), L = d.length(), m = maille(new T.CapsuleGeometry(r, Math.max(0.0005, L - r), 5, 12), mat, parent);
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  return m;
}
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
  const courbe = new T.CatmullRomCurve3(pts.map(V3)), mat = M.fleche.clone(), r = o.r || 0.006;
  mat.transparent = true;
  const g = grp(parent);
  g.add(new T.Mesh(new T.TubeGeometry(courbe, Math.max(8, pts.length * 4), r, 8, false), mat));
  const tete = (t, s) => { const p = courbe.getPointAt(t), tg = courbe.getTangentAt(t).multiplyScalar(s); const cone = new T.Mesh(new T.ConeGeometry(r * 2.6, r * 6.5, 16), mat); cone.position.copy(p).addScaledVector(tg, r * 2); cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tg); g.add(cone); };
  tete(1, 1); if (o.double) tete(0, -1);
  g.userData.mat = mat;
  return g;
}
function chemin(parent, pts) {
  const l = new T.Line(new T.BufferGeometry().setFromPoints(pts.map(V3)), M.chemin);
  l.computeLineDistances(); parent.add(l); return l;
}
const opa = (f, v) => { if (f && f.userData.mat) { f.userData.mat.opacity = clamp(v, 0, 1); f.visible = v > 0.04; } };

/* ---------- salle : lumière d'ambiance, éclairage, sol, mobilier ---------- */
function environnement() {
  if (ENV) return ENV;
  const s = new T.Scene(), b = new T.BoxGeometry(1, 1, 1), mats = [];
  const bloc = (x, y, z, sx, sy, sz, k, dos) => { const mt = new T.MeshBasicMaterial({ color: 0xffffff, side: dos ? T.BackSide : T.FrontSide }); mt.color.setScalar(k); mats.push(mt); const m = new T.Mesh(b, mt); m.position.set(x, y, z); m.scale.set(sx, sy, sz); s.add(m); };
  bloc(0, 3.3, 0, 14, 7, 14, 0.36, true);
  bloc(0, 6.7, 0, 6, 0.1, 4, 5);
  bloc(-6.9, 3.2, 1.5, 0.1, 2.6, 4, 2.2);
  bloc(6.9, 3, -2, 0.1, 2, 2.5, 1.3);
  bloc(0, -0.15, 0, 14, 0.1, 14, 0.5);
  const pm = new T.PMREMGenerator(moteur());
  ENV = pm.fromScene(s, 0.04).texture;
  pm.dispose(); b.dispose(); mats.forEach((m) => m.dispose());
  return ENV;
}
function decor(scene, cible, detail, hauteurSol) {
  scene.environment = environnement();
  scene.add(new T.HemisphereLight(0xffffff, 0x8a8f99, 0.5));
  const d = new T.DirectionalLight(0xfff6ec, 2.0);
  d.position.set(cible.x + 1.4, cible.y + 2.8, cible.z + 1.9); d.target.position.copy(cible); scene.add(d.target);
  d.castShadow = true; d.shadow.mapSize.set(1024, 1024);
  Object.assign(d.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: 0.5, far: 7 }); d.shadow.camera.updateProjectionMatrix();
  d.shadow.bias = -0.0004; d.shadow.normalBias = 0.012; scene.add(d);
  const d2 = new T.DirectionalLight(0xdfe6ff, 0.4); d2.position.set(cible.x - 2, cible.y + 1.2, cible.z - 1.6); scene.add(d2);
  if (detail) {
    d.position.set(cible.x + 1.9, cible.y + 2.2, cible.z + 1.2);
    d.intensity = 1.78;
    d.shadow.normalBias = 0.004;
    d.shadow.bias = -0.00025;
    d.shadow.intensity = 0.72;
    d2.intensity = 0.95; d2.target = d.target;
    const contre = new T.DirectionalLight(0xffebd6, 1.1);
    contre.position.set(cible.x - 1.8, cible.y + 2.1, cible.z + 0.1);
    contre.target = d.target;
    scene.add(contre);
  }
  const sol = new T.Mesh(new T.PlaneGeometry(14, 14), new T.ShadowMaterial({ opacity: 0.18 })); sol.rotation.x = -PI / 2; sol.position.y = hauteurSol || 0; sol.receiveShadow = true; scene.add(sol);
}
// table de massage : plateau rembourré, têtière percée côté tête (-X) ; table réglée plus bas = sol remonté de « sol »
function table(scene, o) {
  o = o || {};
  const L = o.L || 1.82, l = o.l || 0.66, h = 0.78, sol = o.sol || 0, pied = h - 0.11 - sol, rr = 0.06, g = grp(scene, [o.x || 0, 0, o.z || 0]), f = new T.Shape();
  f.moveTo(-L / 2 + rr, -l / 2); f.lineTo(L / 2 - rr, -l / 2); f.quadraticCurveTo(L / 2, -l / 2, L / 2, -l / 2 + rr);
  f.lineTo(L / 2, l / 2 - rr); f.quadraticCurveTo(L / 2, l / 2, L / 2 - rr, l / 2); f.lineTo(-L / 2 + rr, l / 2);
  f.quadraticCurveTo(-L / 2, l / 2, -L / 2, l / 2 - rr); f.lineTo(-L / 2, -l / 2 + rr); f.quadraticCurveTo(-L / 2, -l / 2, -L / 2 + rr, -l / 2);
  if (o.trou !== false) { const t = new T.Path(); t.absellipse(-L / 2 + 0.15, 0, 0.085, 0.06, 0, PI2, true, 0); f.holes.push(t); }
  const geo = new T.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 5, curveSegments: 20 });
  geo.rotateX(-PI / 2);
  maille(geo, M.table, g, [0, h - 0.068, 0]);
  maille(new T.BoxGeometry(L - 0.5, 0.05, l - 0.14), M.metal, g, [0.1, h - 0.1, 0]);
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => maille(new T.CylinderGeometry(0.022, 0.022, pied, 14), M.metal, g, [a * (L / 2 - 0.16), sol + pied / 2, b * (l / 2 - 0.1)]));
  [1, -1].forEach((b) => maille(new T.CylinderGeometry(0.012, 0.012, L - 0.32, 10), M.metal, g, [0, sol + 0.18 * (1 - sol), b * (l / 2 - 0.1)], [0, 0, PI / 2]));
  return g;
}
function bureau(scene, o) {
  const g = grp(scene, [o.x || 0, 0, o.z || 0]);
  maille(boiteRondeGeo(0.9, 0.04, 0.62, 0.012), M.bois, g, [0, 0.74, 0]);
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => maille(new T.CylinderGeometry(0.018, 0.018, 0.72, 12), M.metal, g, [a * 0.4, 0.36, b * 0.26]));
  return g;
}
function chaise(scene, o) {
  const g = grp(scene, [o.x || 0, 0, o.z || 0], [0, o.r || 0, 0]);
  maille(boiteRondeGeo(0.42, 0.045, 0.4, 0.016), M.chaise, g, [0, 0.44, 0]);
  maille(boiteRondeGeo(0.4, 0.32, 0.03, 0.012), M.chaise, g, [0, 0.7, -0.19]);
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => maille(new T.CylinderGeometry(0.012, 0.012, 0.44, 10), M.metal, g, [a * 0.18, 0.22, b * 0.17]));
  return g;
}

/* ---------- la main : paume, éminences, doigts à trois phalanges, pouce ----------
   Repère : poignet à l'origine, doigts vers -Y, paume tournée vers +Z, pouce vers -X (main droite) ou +X (main gauche). */
const DOIGTS = [
  { x: 0.029, y: -0.094, L: [0.045, 0.027, 0.02], r: 0.0098, e: 1 },
  { x: 0.0095, y: -0.096, L: [0.05, 0.031, 0.022], r: 0.0098, e: 0 },
  { x: -0.01, y: -0.094, L: [0.047, 0.029, 0.021], r: 0.0093, e: -1 },
  { x: -0.028, y: -0.088, L: [0.037, 0.023, 0.019], r: 0.0085, e: -2 }
];
// d : flexion MCP, IPP, IPD de chaque doigt (degrés) ; p : abduction, opposition, flexion MP et IP du pouce ; e : écart des doigts
const POSES = {
  repos: { d: [[16, 22, 10], [18, 25, 12], [20, 28, 13], [22, 30, 14]], p: [12, 14, 10, 12], e: 3 },
  plat: { d: [[2, 3, 2], [2, 3, 2], [3, 4, 2], [4, 5, 3]], p: [10, -30, 4, 4], e: 2 },
  talon: { d: [[-8, 4, 2], [-8, 4, 2], [-6, 5, 3], [-4, 6, 3]], p: [14, -30, 4, 4], e: 4 },
  gachette: { d: [[60, 96, 40], [84, 100, 50], [88, 100, 52], [90, 100, 54]], p: [30, 20, 6, 2], e: 1 },
  pince: { d: [[40, 56, 26], [74, 94, 48], [82, 98, 52], [88, 98, 54]], p: [38, 46, 14, 12], e: 1 },
  empaume: { d: [[36, 46, 26], [38, 48, 27], [40, 50, 28], [42, 52, 28]], p: [48, 26, 14, 10], e: 4 },
  berceau: { d: [[26, 34, 18], [28, 36, 18], [30, 38, 19], [32, 40, 20]], p: [22, 12, 8, 8], e: 2 },
  appui: { d: [[12, 18, 8], [14, 21, 9], [15, 21, 10], [17, 27, 12]], p: [7, 3, 15, 8], e: 2 },
  enveloppe: { d: [[30, 51, 24], [34, 53, 24], [37, 55, 26], [40, 60, 27]], p: [12, 25, 28, 17], e: 1 },
  entrelace: { d: [[60, 70, 30], [62, 72, 30], [64, 72, 32], [66, 74, 32]], p: [16, 4, 2, 2], e: 9 }
};
function main(parent, cote, peau, detail) {
  const ts = cote === 'D' ? -1 : 1, g = grp(parent), H = { g, ts, doigts: [] };
  if (!detail) {
    ell(g, [0, -0.004, 0], [0.032, 0.021, 0.022], peau);
    maille(boiteRondeGeo(0.082, 0.09, 0.03, 0.013), peau, g, [0, -0.051, 0.002]);
    ell(g, [ts * 0.02, -0.037, 0.012], [0.021, 0.032, 0.017], peau, [0, 0, ts * 0.25]);
    ell(g, [-ts * 0.027, -0.05, 0.01], [0.016, 0.033, 0.013], peau);
  }
  DOIGTS.forEach((d) => {
    if (!detail) ell(g, [ts * d.x, d.y + 0.004, -0.006], [0.0115, 0.011, 0.01], peau);
    const ch = [];
    let par = g;
    d.L.forEach((l, k) => {
      const piv = grp(par, k === 0 ? [ts * d.x, d.y, 0.001] : [0, -d.L[k - 1], 0]), r = d.r * (1 - 0.1 * k);
      if (!detail) maille(new T.CapsuleGeometry(r, l, 5, 14), peau, piv, [0, -l / 2, 0]);
      ch.push(piv); par = piv;
    });
    if (!detail) ell(ch[2], [0, -d.L[2] * 0.6, -d.r * 0.66], [d.r * 0.6, d.L[2] * 0.34, d.r * 0.2], M.ongle);
    H.doigts.push({ ch, e: d.e, bout: grp(ch[2], [0, -d.L[2] - d.r * 0.2, d.r * 0.3]) });
  });
  const pb = grp(g, [ts * 0.024, -0.024, 0.011]);
  pb.quaternion.setFromUnitVectors(BAS(), new T.Vector3(ts * 0.6, -0.72, 0.36).normalize());
  const p0 = grp(pb), p1 = grp(p0, [0, -0.043, 0]), p2 = grp(p1, [0, -0.032, 0]);
  if (!detail) maille(new T.CapsuleGeometry(0.0125, 0.043, 5, 14), peau, p0, [0, -0.0215, 0]);
  if (!detail) maille(new T.CapsuleGeometry(0.0108, 0.032, 5, 14), peau, p1, [0, -0.016, 0]);
  if (!detail) maille(new T.CapsuleGeometry(0.0099, 0.027, 5, 14), peau, p2, [0, -0.0135, 0]);
  H.pouce = { p0, p1, p2 };
  H.parties = {
    paume: grp(g, [0, -0.056, 0.019]), talon: grp(g, [0, -0.016, 0.024]),
    thenar: grp(g, [ts * 0.024, -0.038, 0.03]), hypo: grp(g, [-ts * 0.031, -0.052, 0.022]),
    pouce: grp(p2, [0, -0.026, 0.004]), commissure: grp(g, [ts * 0.036, -0.072, 0.012]), m5: grp(g, [-ts * 0.04, -0.08, 0.004]), barre: grp(g, [0, -0.08, 0.015]), index: grp(H.doigts[0].ch[1], [ts * 0.007, -0.013, 0.005]),
    indexBout: H.doigts[0].bout
  };
  // plie : flexion des doigts, commune ou doigt par doigt (index à auriculaire)
  H.poser = (nom, plie, pouce) => {
    const P0 = POSES[nom] || POSES.repos; H.pose = nom;
    H.doigts.forEach((d, i) => { const a = P0.d[i], k = Array.isArray(plie) ? plie[i] : plie == null ? 1 : plie; d.ch[0].rotation.set(-rad(a[0] * k), 0, ts * rad(P0.e * d.e)); d.ch[1].rotation.x = -rad(a[1] * k); d.ch[2].rotation.x = -rad(a[2] * k); });
    const p = pouce || P0.p; p0.rotation.set(-rad(p[1]), 0, ts * rad(p[0] - 20)); p1.rotation.x = -rad(p[2]); p2.rotation.x = -rad(p[3]);
  };
  H.poser('repos');
  return H;
}

/* Haut du corps adapté du modèle adulte MakeHuman HM08 et de ses poids (CC0).
   epaule.bin : en-tête (version, sommets, indices patient et praticien), puis par sommet
   une teinte RVB avec occlusion précalculée et 1 à 3 influences (repère, poids, xyz au 1/10 mm).
   Les deux listes de triangles partagent les sommets. Le polo couvre le tronc du praticien. */
let modeleEpaule, promesseEpaule;
function lireModele(buf) {
  const [version, n, np, no] = new Uint32Array(buf, 0, 4);
  if (version !== 1 || !n || n > 65535 || !(np && no) || np % 3 || no % 3) throw Error('Maillage incompatible');
  const couleurs = new Uint8Array(3 * n), debut = new Uint32Array(n + 1);
  const reperes = new Uint8Array(n * 3), valeurs = new Float32Array(n * 12);
  const octets = new Uint8Array(buf), entiers = new Int16Array(buf);
  let j = 16, k = 0;
  for (let i = 0; i < n; i++) {
    couleurs.set(octets.subarray(j, j + 3), i * 3);
    const nb = octets[j + 3]; j += 4;
    if (!(nb >= 1 && nb <= 3)) throw Error('Sommet incorrect');
    for (let f = 0; f < nb; f++, j += 8, k++) {
      if (octets[j] > 46) throw Error('Repère inconnu');
      reperes[k] = octets[j];
      valeurs[4 * k] = entiers[j / 2 + 1] / 10000;
      valeurs[4 * k + 1] = entiers[j / 2 + 2] / 10000;
      valeurs[4 * k + 2] = entiers[j / 2 + 3] / 10000;
      valeurs[4 * k + 3] = octets[j + 1] / 255;
    }
    debut[i + 1] = k;
  }
  if (j + (np + no) * 2 !== buf.byteLength) throw Error('Maillage incomplet');
  return { n, couleurs, debut, reperes, valeurs, patient: new Uint16Array(buf, j, np), praticien: new Uint16Array(buf, j + np * 2, no) };
}
function chargerEpaule() {
  // Sans ce complément (p. ex. hors connexion avant mise en cache), garder la 3D simplifiée.
  if (!promesseEpaule) promesseEpaule = fetch('tog/epaule.bin?v=40d5ca69')
    .then((r) => { if (!r.ok) throw Error(); return r.arrayBuffer(); })
    .then((b) => { modeleEpaule = lireModele(b); })
    .catch(() => { promesseEpaule = null; });
  return promesseEpaule;
}

/* Membres inférieurs du même modèle (jambes.bin) : en-tête (version, sommets, indices de la peau, du short et du pantalon),
   positions au 1/10 mm dans le repère du bassin, quatre repères et leurs poids par sommet, puis les trois listes de triangles.
   Repères : 0 bassin, puis hanche, genou, cheville, médio-pied, avant-pied, orteils à gauche (1 à 6) et à droite (7 à 12). */
let modeleJambes, promesseJambes;
function lireJambes(buf) {
  const [version, n, a, b, c] = new Uint32Array(buf, 0, 5);
  if (version !== 1 || !n || n > 65535) throw Error('Maillage incompatible');
  const brut = new Int16Array(buf, 20, 3 * n), pos = Float32Array.from(brut, (x) => x / 10000);
  let j = 20 + 6 * n + (n % 2) * 2;
  const reperes = new Uint8Array(buf, j, 4 * n), poids = new Uint8Array(buf, j + 4 * n, 4 * n); j += 8 * n;
  if (j + 2 * (a + b + c) !== buf.byteLength) throw Error('Maillage incomplet');
  const liste = (nb) => { const l = new Uint16Array(buf, j, nb); j += 2 * nb; return l; };
  return { n, pos, reperes, poids, peau: liste(a), short: liste(b), pantalon: liste(c) };
}
function chargerJambes() {
  if (!promesseJambes) promesseJambes = fetch('tog/jambes.bin?v=7d0d54e2')
    .then((r) => { if (!r.ok) throw Error(); return r.arrayBuffer(); })
    .then((b) => { modeleJambes = lireJambes(b); })
    .catch((e) => { promesseJambes = null; throw e; });
  return promesseJambes;
}
// Pivots du pied, dans le repère de leur parent : interligne de Chopart, de Lisfranc, articulations des orteils.
const PIED = [[0, -0.036, 0.042], [0, -0.012, 0.038], [0, -0.024, 0.056]];
function jambes(scene, P) {
  const { pos, reperes, poids } = modeleJambes, os = [P.racine], repos = [[0, 0, 0]];
  for (const [c, s] of [['G', 1], ['D', -1]]) {
    let p = [0, 0, 0];
    for (const [nom, d] of [['hanche', [s * 0.088, -0.012, 0]], ['genou', [0, -0.43, 0]], ['cheville', [0, -0.41, 0]], ['medio', PIED[0]], ['avant', PIED[1]], ['orteils', PIED[2]]]) {
      p = p.map((x, i) => x + d[i]); os.push(P[nom + c]); repos.push(p);
    }
  }
  const inverses = repos.map((p) => new T.Matrix4().makeTranslation(-p[0], -p[1], -p[2]));
  P.tissus = {};
  for (const [nom, mat] of P.prat ? [['pantalon', M.pantalon]] : [['peau', M.teint], ['short', M.short]]) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('skinIndex', new T.BufferAttribute(reperes, 4));
    geo.setAttribute('skinWeight', new T.BufferAttribute(poids, 4, true));
    if (mat.vertexColors) geo.setAttribute('color', new T.BufferAttribute(new Uint8Array(pos.length).fill(252), 3, true));
    geo.setIndex(new T.BufferAttribute(modeleJambes[nom], 1));
    geo.computeVertexNormals();
    const m = ombre(new T.SkinnedMesh(geo, mat));
    m.frustumCulled = false;
    m.bind(new T.Skeleton(os, inverses), new T.Matrix4());
    m.userData.patient = !P.prat; scene.add(m); P.tissus[nom] = m;
  }
}
/* Fenêtre : la peau devient translucide autour d'une articulation, pour montrer les os qui bougent.
   ancre = centre suivi à chaque image, r = rayon, fond = opacité au centre. */
function fenetre(P, ancre, r, fond) {
  const centre = { value: new T.Vector4(0, 0, 0, r) }, w = new T.Vector3();
  for (const m of [P.surface, P.tissus?.peau, P.tissus?.short]) {
    if (!m) continue;
    const mat = m.material.clone(), avant = m.material.onBeforeCompile, ombres = m === P.surface && !!P.actualiserOmbres;
    mat.transparent = true;
    mat.customProgramCacheKey = () => 'fenetre' + fond + ombres;
    mat.onBeforeCompile = (sh, rd) => {
      if (ombres) avant.call(mat, sh, rd);
      sh.uniforms.foyer = centre;
      sh.vertexShader = 'varying vec3 pointFoyer;\n' + sh.vertexShader.replace('#include <project_vertex>', 'pointFoyer = (modelMatrix * vec4(transformed, 1.)).xyz;\n#include <project_vertex>');
      sh.fragmentShader = 'varying vec3 pointFoyer; uniform vec4 foyer;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
        'diffuseColor.a = mix(' + fond.toFixed(2) + ', 1., smoothstep(.55, 1., distance(pointFoyer, foyer.xyz) / foyer.w));\n#include <opaque_fragment>');
    };
    m.material = m.userData.mat = mat; m.userData.foyer = centre;
    m.renderOrder = 2;
    // Paroi opposée, vue de l'intérieur : la table ne se voit pas à travers le corps.
    const fondMat = new T.MeshStandardMaterial({ color: m === P.tissus?.short ? 0x8d6f66 : 0xb98a75, roughness: 0.9, side: T.BackSide });
    const paroi = m.isSkinnedMesh ? new T.SkinnedMesh(m.geometry, fondMat) : new T.Mesh(m.geometry, fondMat);
    if (m.isSkinnedMesh) paroi.bind(m.skeleton, new T.Matrix4());
    paroi.frustumCulled = false; paroi.userData.mat = fondMat; m.parent.add(paroi);
  }
  (P.suivis ||= []).push(() => { ancre.getWorldPosition(w); centre.value.set(w.x, w.y, w.z, r); FOYER.value.set(w.x, w.y, w.z, 0.97 * r); });
}

// Ombres de proximité. Chaque main projette une zone large sous la paume
// et des zones plus petites au bout des doigts, dans le repère du monde.
function ombresDesMains(peau, pr) {
  const points = Object.values(pr.bras).flatMap(({ H }) => [
    H.parties.paume, H.parties.talon, H.parties.pouce, ...H.doigts.map((d) => d.bout)
  ]);
  const centres = points.map((_, i) => new T.Vector4(0, 0, 0, [0.082, 0.052, 0.036, 0.03, 0.03, 0.03, 0.03][i % 7]));
  const mat = peau.material.clone();
  peau.material = peau.userData.mat = mat;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.centres = { value: centres };
    shader.vertexShader = 'varying vec3 pointPeau;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npointPeau = position;');
    shader.fragmentShader = 'varying vec3 pointPeau; uniform vec4 centres[14];\n' + shader.fragmentShader
      .replace('#include <color_fragment>', `
        #include <color_fragment>
        float occlusion = 0.;
        for (int i = 0; i < 14; ++i) {
          vec3 d = (pointPeau - centres[i].xyz) / centres[i].w;
          occlusion = max(occlusion, 1. - smoothstep(0., 1., dot(d, d)));
        }
        diffuseColor.rgb *= 1. - vec3(.36, .44, .49) * occlusion;
      `);
  };
  return () => {
    for (let i = 0; i < points.length; i++) {
      const m = points[i].matrixWorld.elements, c = centres[i];
      c.set(m[12], m[13], m[14], c.w);
    }
  };
}

// Un seul maillage déformé des épaules au bout des doigts. Le squelette garde les
// longueurs, les angles et les points d'appui des gestes, quelle que soit la silhouette.
function anatomie(scene, P) {
  const { n, debut, reperes, valeurs, couleurs, patient, praticien } = modeleEpaule;
  const geo = new T.BufferGeometry(), pos = new T.BufferAttribute(new Float32Array(3 * n), 3);
  geo.setAttribute('position', pos.setUsage(T.DynamicDrawUsage));
  geo.setAttribute('color', new T.BufferAttribute(couleurs, 3, true));
  geo.setIndex(new T.BufferAttribute(P.prat ? praticien : patient, 1));
  const peau = maille(geo, P.prat ? M.teint2 : M.teint, scene);
  peau.frustumCulled = false;
  P.surface = peau; peau.userData.patient = !P.prat;
  const os = [P.thorax.matrixWorld, P.tete.matrixWorld];
  const bras = ['G', 'D'].map((c) => {
    const s = c === 'G' ? 1 : -1, B = P.bras?.[c], main = B ? B.H : P['main' + c];
    const clav = new T.Matrix4(), haut = new T.Matrix4(), deltoide = new T.Matrix4();
    const coude = new T.Matrix4(), milieu = new T.Matrix4(), poignet = new T.Matrix4();
    os.push(clav, deltoide, haut, coude, milieu, poignet, main.g.matrixWorld);
    const pouce = main.pouce;
    for (const pivot of [pouce.p0, pouce.p1, pouce.p2, ...main.doigts.flatMap((d) => d.ch)]) os.push(pivot.matrixWorld);
    const ep = P['epaule' + c], co = B ? B.bas : P['coude' + c];
    const repos = V3([s * 0.178, 0.305, -0.008]), axe = V3([s * 0.657, -0.754, -0.009]).normalize();
    const echelle = V3([1, B ? B.L1 / 0.28 : 1, 1]), avb = V3([1, B ? B.L2 / 0.25 : 1, 1]);
    return () => {
      const a = new T.Vector3().setFromMatrixPosition(ep.matrixWorld);
      const b = new T.Vector3().setFromMatrixPosition(co.matrixWorld);
      const u = b.clone().sub(a).normalize(), v = new T.Vector3().setFromMatrixPosition(main.g.matrixWorld).sub(b).normalize();
      const x = new T.Vector3().crossVectors(u, v).normalize();
      clav.makeTranslation(ep.position.clone().sub(repos)).premultiply(P.thorax.matrixWorld);
      // L'orientation du deltoïde dépend de l'élévation du bras. La rotation axiale
      // s'installe progressivement vers le coude pour éviter de vriller l'aisselle.
      const reposMonde = axe.clone().transformDirection(P.thorax.matrixWorld);
      const rot = new T.Quaternion().setFromUnitVectors(reposMonde, u).multiply(new T.Quaternion().setFromRotationMatrix(P.thorax.matrixWorld));
      const lat = new T.Vector3().crossVectors(axe, V3([0.5 * s, -0.48, 0.72])).normalize();
      deltoide.makeBasis(lat, axe, new T.Vector3().crossVectors(lat, axe)).premultiply(new T.Matrix4().makeRotationFromQuaternion(rot)).scale(echelle).setPosition(a);
      haut.makeBasis(x, u, new T.Vector3().crossVectors(x, u)).scale(echelle).setPosition(a);
      // Répartir la pronation entre le coude et le poignet, y compris en prise inversée.
      const z = x.clone().multiplyScalar(s), y = new T.Vector3().crossVectors(v, z);
      const paume = V3([0, 0, 1]).transformDirection(main.g.matrixWorld);
      const bord = new T.Vector3().crossVectors(v, paume).normalize();
      coude.makeBasis(y, v, z);
      poignet.makeBasis(bord, v, new T.Vector3().crossVectors(bord, v));
      const q = new T.Quaternion().setFromRotationMatrix(coude).slerp(new T.Quaternion().setFromRotationMatrix(poignet), 0.5);
      milieu.makeRotationFromQuaternion(q);
      for (const m of [coude, milieu, poignet]) m.scale(avb).setPosition(b);
    };
  });
  const scapula = new T.Matrix4();
  os.push(scapula);
  // Rentrer la base du cou sous le col du polo.
  const data = P.prat ? valeurs.slice() : valeurs;
  if (P.prat) for (let k = 0; k < debut[n]; k++) {
    const j = k * 4;
    if (![0, 2, 24].includes(reperes[k])) continue;
    const r = Math.hypot(data[j], data[j + 2]), f = seg(data[j + 1], 0.445, 0.394);
    if (r > 0.045) {
      const facteur = 1 + f * (0.045 / r - 1);
      data[j] *= facteur; data[j + 2] *= facteur;
    }
  }
  // Amincir le bras sous la manche du polo, sinon la peau la traverse quand le bras est levé.
  if (P.prat) for (let k = 0; k < debut[n]; k++) {
    if (![3, 4, 25, 26].includes(reperes[k])) continue;
    const j = k * 4, facteur = 1 - 0.35 * seg(data[j + 1], 0.15, 0.12);
    data[j] *= facteur; data[j + 2] *= facteur;
  }
  // Bas du dos : il suit le bassin, puis la charnière lombaire, puis le thorax.
  const bas = [];
  if (P.entier) for (let i = 0; i < n; i++) {
    const j = debut[i] * 4;
    if (reperes[debut[i]] === 0 && debut[i + 1] === debut[i] + 1 && data[j + 1] < 0.04) bas.push([3 * i, V3([data[j], data[j + 1] + 0.22, data[j + 2]])]);
  }
  const matrices = os.map((m) => m.elements);
  // Lissage limité au pli de l'aisselle et au deltoïde, là où le bras et le
  // thorax tirent dans deux directions différentes. Conserver les doigts intacts.
  const plis = new Map(), souffle = [];
  if (!P.prat) {
    for (let i = 0; i < n; i++) {
      const k = debut[i], j = k * 4, rep = reperes[k];
      if ([2, 3, 24, 25].includes(rep) && debut[i + 1] > k + 1) plis.set(i, []);
      if (rep === 0 && data[j + 2] > 0.04) {
        const hauteur = (data[j + 1] - 0.112) / 0.112;
        souffle.push([3 * i, 0.003 * Math.exp(-hauteur * hauteur) * seg(data[j + 2], 0.04, 0.096)]);
      }
    }
    for (let i = 0; i < patient.length; i += 3) {
      const a = patient[i], b = patient[i + 1], c = patient[i + 2];
      plis.get(a)?.push(b); plis.get(b)?.push(c); plis.get(c)?.push(a);
    }
  }
  return (respiration = 0) => {
    bras.forEach((maj) => maj());
    P.actualiserOmbres?.();
    if (P.scap) {
      const origine = P.scap.userData.repos;
      scapula.makeTranslation(-origine.x, -origine.y, -origine.z).premultiply(P.scap.matrixWorld);
    } else scapula.copy(P.thorax.matrixWorld);
    const p = pos.array;
    for (let i = 0; i < n; i++) {
      let x = 0, y = 0, z = 0;
      for (let k = debut[i]; k < debut[i + 1]; k++) {
        const m = matrices[reperes[k]], j = k * 4;
        const a = data[j], b = data[j + 1], c = data[j + 2], w = data[j + 3];
        x += w * (a * m[0] + b * m[4] + c * m[8] + m[12]);
        y += w * (a * m[1] + b * m[5] + c * m[9] + m[13]);
        z += w * (a * m[2] + b * m[6] + c * m[10] + m[14]);
      }
      p[3 * i] = x; p[3 * i + 1] = y; p[3 * i + 2] = z;
    }
    for (const [i, v] of bas) { const q = P.souple(v); p[i] = q.x; p[i + 1] = q.y; p[i + 2] = q.z; }
    for (const [i, voisins] of plis) {
      for (let j = 0; j < 3; j++) {
        let somme = 0;
        for (const v of voisins) somme += p[3 * v + j];
        p[3 * i + j] = 0.55 * p[3 * i + j] + 0.45 * somme / voisins.length;
      }
    }
    const axe = matrices[0];
    for (const [i, poids] of souffle) {
      const d = poids * respiration;
      p[i] += d * axe[8]; p[i + 1] += d * axe[9]; p[i + 2] += d * axe[10];
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
}

/* ---------- le corps ----------
   Repère « debout » : +Y vers la tête, +Z vers l'avant, côté droit en -X ; origine : centre des hanches.
   Tronc tourné au tour (bassin, thorax), épaules, cou, tête, membres effilés, mains articulées ; short (patient) ou
   polo et pantalon (praticien). Épineuses de T1 à T12 en relief sur le dos. */
const PROF_BASSIN = [[0, -0.125], [0.06, -0.121], [0.112, -0.104], [0.15, -0.07], [0.166, -0.025], [0.17, 0.025], [0.163, 0.075], [0.151, 0.12], [0.143, 0.165], [0.14, 0.205], [0.139, 0.245], [0.1, 0.258], [0, 0.262]];
const PROF_THORAX = [[0, -0.065], [0.1, -0.06], [0.136, -0.04], [0.145, -0.005], [0.151, 0.055], [0.161, 0.125], [0.169, 0.195], [0.171, 0.25], [0.165, 0.292], [0.147, 0.326], [0.108, 0.35], [0.072, 0.36], [0.052, 0.368], [0, 0.372]];
const ZB = 0.66, ZT = 0.64;
const rayon = (prof, y) => { for (let i = 1; i < prof.length; i++) { const [r1, y1] = prof[i - 1], [r2, y2] = prof[i]; if (y <= y2) return r1 + (r2 - r1) * clamp((y - y1) / ((y2 - y1) || 1), 0, 1); } return 0; };
const elargi = (prof, k) => prof.map(([r, y]) => [r ? r * k + 0.002 : 0, y]);
function tete(g, peau, cheveux) {
  ell(g, [0, 0.105, -0.006], [0.077, 0.1, 0.094], peau);
  ell(g, [0, 0.056, 0.028], [0.062, 0.062, 0.07], peau);
  ell(g, [0, 0.017, 0.058], [0.03, 0.026, 0.026], peau);
  ell(g, [0, 0.088, 0.096], [0.011, 0.02, 0.016], peau, [-0.3, 0, 0]);
  [-1, 1].forEach((s) => {
    ell(g, [s * 0.077, 0.088, -0.008], [0.01, 0.026, 0.017], peau);
    ell(g, [s * 0.028, 0.108, 0.081], [0.0085, 0.0085, 0.006], M.yeux);
    ell(g, [s * 0.029, 0.124, 0.084], [0.017, 0.0035, 0.006], cheveux, [0, 0, -s * 0.1]);
  });
  maille(new T.SphereGeometry(1, 36, 18, 0, PI2, 0, PI * 0.54), cheveux, g, [0, 0.11, -0.012], [-0.42, 0, 0], [0.082, 0.106, 0.1]);
}
// Chevelure courte. La ligne d’implantation descend derrière l’oreille et
// les sillons, plus marqués sur le dessus, suivent la courbure du crâne.
function cheveuxCourts(P) {
  const geo = new T.SphereGeometry(1, 112, 30), p = geo.attributes.position;
  const col = new Float32Array(p.count * 3), signe = P.prat ? -1 : 1;
  for (let i = 0; i < p.count; i++) {
    const a = (i % 113) / 112 * PI2 - PI / 2, u = Math.floor(i / 113) / 30;
    const f = Math.cos(a), c = Math.sin(a);
    const bord = 1.52 - 0.52 * f + 0.24 * doux(seg(f, -0.08, -0.49))
      + 0.37 * Math.exp(-(((f - 0.28) / 0.115) ** 2)) + 0.035 * Math.cos(7 * a);
    const t = u * bord, h = Math.sin(t), haut = Math.cos(t);
    const pli = 19 * (c * h - signe * 0.46 * haut) + 3 * f * h;
    const boucle = Math.sin(pli) + 0.4 * Math.sin(2.6 * pli + 4 * f * h);
    const k = 1.028 + (0.02 + (P.prat ? 0.065 : 0.12) * doux(seg(f * h, 0, 0.7)) + 0.017 * boucle)
      * doux(seg(u, 1, 0.71)) - 0.16 * doux(seg(u, 0.95, 1));
    const r = 1 + 0.14 * Math.max(0, haut) * h;
    p.setXYZ(i, 0.078 * c * h * k * r - signe * 0.012 * Math.max(0, haut) ** 3,
      0.112 + 0.118 * haut * k, 0.001 + 0.109 * f * h * k * r);
    const ton = 0.81 + 0.14 * boucle;
    col.set([ton, ton, ton], i * 3);
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  maille(geo, P.prat ? M.brun : M.chatain, P.tete);
}
function visage(P) {
  const g = P.tete, cheveux = P.prat ? M.cheveux2 : M.cheveux;
  for (const s of [-1, 1]) {
    ell(g, [s * 0.0297, 0.112, 0.0748], [0.014, 0.012, 0.014], M.blanc);
    ell(g, [s * 0.029, 0.111, 0.0878], [0.0058, 0.0055, 0.0015], M.yeux);
    const pts = [[0.012, 0.131, 0.099], [0.027, 0.133, 0.098], [0.038, 0.134, 0.095], [0.051, 0.131, 0.088]];
    const ligne = new T.CatmullRomCurve3(pts.map(([x, y, z]) => V3([s * x, y, z])));
    maille(new T.TubeGeometry(ligne, 10, 0.002, 6), cheveux, g);
  }
  cheveuxCourts(P);
}
function manche(haut) {
  const forme = tourGeo([[0, -0.17], [0.054, -0.17], [0.055, -0.166], [0.055, -0.162], [0.054, -0.161],
    [0.062, -0.095], [0.066, -0.06], [0.067, -0.015], [0.063, 0.015], [0.055, 0.032], [0.045, 0.047], [0.03, 0.056], [0, 0.062]]);
  const p = forme.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const f = 1 + 0.022 * Math.sin(9 * Math.atan2(p.getX(i), p.getZ(i)) + 16 * p.getY(i));
    p.setXYZ(i, p.getX(i) * f, p.getY(i), p.getZ(i) * f);
  }
  forme.computeVertexNormals();
  maille(forme, M.polo, haut);
}
function pied(ch, mat, chaussure) {
  ell(ch, [0, -0.046, -0.02], [0.033, 0.035, 0.044], mat);
  ell(ch, [0, -0.06, 0.05], [0.043, 0.03, 0.1], mat);
  ell(ch, [0, -0.066, 0.128], [0.047, 0.023, 0.045], mat);
  if (chaussure) ell(ch, [0, 0.0, -0.004], [0.037, 0.045, 0.043], M.pantalon);
  if (chaussure) ell(ch, [0, -0.084, 0.054], [0.05, 0.011, 0.132], M.semelle);
}
function corps(scene, o) {
  o = o || {};
  const prat = o.role === 'praticien', peau = prat ? M.peau2 : M.peau, detail = !!(o.epaule && modeleEpaule), entier = !!(o.entier && detail && modeleJambes), P = { prat, peau, detail, entier };
  P.g = grp(scene); P.racine = grp(P.g);
  if (!detail) maille(tourGeo(PROF_BASSIN), peau, P.racine, null, null, [1, 1, ZB]);
  if (!detail) [-1, 1].forEach((s) => ell(P.racine, [s * 0.064, -0.038, -0.05], [0.08, 0.088, 0.066], peau));
  P.tronc = grp(P.racine, [0, 0.12, 0]);
  P.thorax = grp(P.tronc, [0, 0.1, 0]);
  if (o.epaule && !detail && !prat) P.relief = reliefEpaule(P.thorax);
  else if (!detail) maille(tourGeo(PROF_THORAX), peau, P.thorax, null, null, [1, 1, ZT]);
  [-1, 1].forEach((s) => {
    const k = prat ? 1.08 : 1, mt = prat ? M.polo : peau;
    if (prat && !detail) ell(P.thorax, [s * 0.082, 0.215, -0.083], [0.052 * k, 0.072 * k, 0.018 * k], mt, [0, 0, s * 0.14]);
    if (!o.epaule) ell(P.thorax, [s * 0.07, 0.21, 0.073], [0.068 * k, 0.054 * k, 0.028 * k], mt);
  });
  if (!detail) fuseau(P.thorax, [0, 0.458, 0.006], 0.047, 0.057, 0.1, peau);
  P.tete = grp(P.thorax, [0, 0.452, 0.012]);
  if (detail) visage(P);
  else tete(P.tete, peau, prat ? M.cheveux2 : M.cheveux);
  for (const [c, s] of [['D', -1], ['G', 1]]) {
    const ep = grp(P.thorax, [s * 0.178, 0.305, -0.008]); ep.rotation.order = 'ZXY'; P['epaule' + c] = ep;
    if (!detail) ell(ep, [s * 0.006, -0.012, 0], [0.056, 0.064, 0.055], prat ? M.polo : peau);
    if (!o.brasLibres) {
      if (!detail) fuseau(ep, null, 0.05, 0.037, 0.28, peau);
      const co = grp(ep, [0, -0.28, 0]); P['coude' + c] = co;
      const avb = detail ? [] : [ell(co, [0, 0, -0.004], [0.039, 0.039, 0.037], peau), fuseau(co, null, 0.041, 0.026, 0.25, peau), ell(co, [0, -0.07, 0.006], [0.043, 0.075, 0.036], peau)];
      const po = grp(co, [0, -0.25, 0]); P['poignet' + c] = po;
      P['main' + c] = main(po, c, peau, detail);
      P['avantBras' + c] = avb.concat([P['main' + c].g]);
    }
    const ha = grp(P.racine, [s * 0.088, -0.012, 0]); P['hanche' + c] = ha;
    const ge = grp(ha, [0, -0.43, 0]); P['genou' + c] = ge;
    const ch = grp(ge, [0, -0.41, 0]); P['cheville' + c] = ch;
    if (entier) {
      P['medio' + c] = grp(ch, PIED[0]); P['avant' + c] = grp(P['medio' + c], PIED[1]); P['orteils' + c] = grp(P['avant' + c], PIED[2]);
      if (prat) pied(ch, M.chaussure, true);
      continue;
    }
    fuseau(ha, null, 0.087, 0.054, 0.43, peau);
    ell(ge, [0, 0.008, 0.043], [0.028, 0.032, 0.016], prat ? M.pantalon : peau);
    fuseau(ge, null, 0.054, 0.034, 0.41, peau);
    ell(ge, [0, -0.12, -0.026], [0.05, 0.1, 0.05], prat ? M.pantalon : peau);
    pied(ch, prat ? M.chaussure : peau, prat);
  }
  if (entier) {
    jambes(scene, P);
    // Un point du dos ou du ventre (repère du bassin) selon la courbure de la colonne lombaire, dans le repère du monde.
    const a = new T.Vector3(), b = new T.Vector3(), t = new T.Vector3();
    P.souple = (v) => {
      const kb = 1 - doux(seg(v.y, 0.02, 0.14)), kt = doux(seg(v.y, 0.1, 0.24));
      t.set(0, 0, 0);
      if (kb) t.addScaledVector(a.copy(v).applyMatrix4(P.racine.matrixWorld), kb);
      if (kt) t.addScaledVector(b.set(v.x, v.y - 0.22, v.z).applyMatrix4(P.thorax.matrixWorld), kt);
      if (kb + kt < 1) t.addScaledVector(a.set(v.x, v.y - 0.12, v.z).applyMatrix4(P.tronc.matrixWorld), 1 - kb - kt);
      return t;
    };
  }
  if (detail && !entier && !prat) {
    maille(tourGeo([[0.159, 0.087], [0.16, 0.102], [0.159, 0.125], [0.158, 0.129], [0.131, 0.13], [0.127, 0.105]]), M.short, P.racine, null, null, [1, 1, ZB]);
  }
  if (prat) {
    const haut = elargi(PROF_THORAX.filter(([, y]) => y <= 0.352), 1.04); haut.push([0.075, 0.362]);
    maille(tourGeo(haut), M.polo, P.thorax, null, null, [1, 1, ZT]);
    maille(tourGeo([[0.158, 0.01]].concat(elargi(PROF_BASSIN.filter(([, y]) => y > 0.02), 1.04))), M.polo, P.racine, null, null, [1, 1, ZB]);
    if (!entier) {
    maille(tourGeo(elargi(PROF_BASSIN.filter(([, y]) => y <= 0.05), 1.03).concat([[0, 0.06]])), M.pantalon, P.racine, null, null, [1, 1, ZB]);
    [-1, 1].forEach((s) => ell(P.racine, [s * 0.064, -0.038, -0.05], [0.084, 0.092, 0.07], M.pantalon));
    for (const c of ['D', 'G']) { fuseau(P['hanche' + c], null, 0.094, 0.062, 0.43, M.pantalon); fuseau(P['genou' + c], null, 0.063, 0.045, 0.39, M.pantalon); }
    }
  } else if (!entier) {
    maille(tourGeo(elargi(PROF_BASSIN.filter(([, y]) => y <= 0.115), 1.03).concat([[0.152, 0.12], [0, 0.124]])), M.short, P.racine, null, null, [1, 1, ZB]);
    if (!detail) [-1, 1].forEach((s) => ell(P.racine, [s * 0.064, -0.038, -0.05], [0.083, 0.091, 0.069], M.short));
    for (const c of ['D', 'G']) fuseau(P['hanche' + c], [0, 0.004, 0], 0.094, 0.083, 0.17, M.short);
  }
  P.dosT = (y) => rayon(PROF_THORAX, y) * ZT;
  P.dosB = (y) => rayon(PROF_BASSIN, y) * ZB;
  P.yT = (n) => 0.33 - (n - 1) * 0.031;
  P.vert = [];
  for (let n = 1; n <= 12; n++) { const y = P.yT(n), e = ell(P.thorax, [0, y, -P.dosT(y) + 0.002], [0.0075, 0.0085, 0.006], M.epineuse); e.visible = !!o.rachis; P.vert[n] = e; }
  return P;
}
function activerVert(P, n) {
  for (let i = 1; i <= 12; i++) { const v = P.vert[i], k = i === n ? 1.7 : 1; v.material = i === n ? M.actif : M.epineuse; v.scale.set(0.0075 * k, 0.0085 * k, 0.006 * k); }
}
// installations : dd (tête vers -X, côté droit vers +Z), pv (tête vers -X, côté droit vers -Z), sinon debout ou assis
function placer(P, pose, o) {
  o = o || {};
  const m = new T.Matrix4();
  if (pose === 'dd') { m.makeBasis(V3([0, 0, -1]), V3([-1, 0, 0]), V3([0, 1, 0])); P.g.position.set(o.x || 0, 0.78 + 0.122, o.z || 0); }
  else if (pose === 'pv') { m.makeBasis(V3([0, 0, 1]), V3([-1, 0, 0]), V3([0, -1, 0])); P.g.position.set(o.x || 0, 0.78 + 0.111, o.z || 0); }
  else P.g.position.set(o.x || 0, 0, o.z || 0);
  P.g.quaternion.setFromRotationMatrix(m);
  if (pose !== 'dd' && pose !== 'pv') P.g.rotation.y = o.face || 0;
}
function poseCouche(P, pose) {
  for (const [c, s] of [['D', -1], ['G', 1]]) {
    const dd = pose === 'dd';
    P['epaule' + c].rotation.set(dd ? 0.16 : -0.2, 0, s * 0.09);
    P['coude' + c].rotation.x = -0.12;
    P['poignet' + c].rotation.y = -s * rad(dd ? 160 : 172);
    P['cheville' + c].rotation.x = dd ? 0.35 : 1.15;
  }
}
// praticien debout, en fente : jambe avant fléchie, jambe arrière tendue, pieds au sol
function debout(P, o) {
  const f = o.fente || 0, a = rad(30) * f, b = rad(42) * f, av = o.avant || 'G', ar = av === 'G' ? 'D' : 'G';
  const hy = 0.43 * Math.cos(a) + 0.41 * Math.cos(a - b) + 0.088, e = Math.acos(clamp((hy - 0.088) / 0.84, -1, 1));
  P['hanche' + av].rotation.set(-a, 0, (av === 'G' ? 1 : -1) * 0.05); P['genou' + av].rotation.x = b; P['cheville' + av].rotation.x = a - b;
  P['hanche' + ar].rotation.set(e, 0, (ar === 'G' ? 1 : -1) * 0.06); P['genou' + ar].rotation.x = 0.04; P['cheville' + ar].rotation.x = -e - 0.04;
  P.racine.position.y = hy - 0.006;
  P.racine.rotation.y = o.bassin || 0;
  const pe = o.penche || 0; P.tronc.rotation.x = pe * 0.45; P.thorax.rotation.x = pe * 0.55; P.thorax.rotation.y = o.tourne || 0;
}
function assis(P, o) {
  for (const c of ['D', 'G']) { P['hanche' + c].rotation.set(-PI / 2, 0, (c === 'G' ? 1 : -1) * 0.06); P['genou' + c].rotation.x = PI / 2; P['cheville' + c].rotation.x = 0.1; }
  P.racine.position.y = (o.siege || 0.46) + 0.105;
  const pe = o.penche || 0; P.tronc.rotation.x = pe * 0.45; P.thorax.rotation.x = pe * 0.55;
}
// oriente un pivot pour que son axe -Y pointe vers une direction du monde
function orienter(g, dir) {
  g.parent.updateMatrixWorld(true);
  const q = g.parent.getWorldQuaternion(new T.Quaternion()).invert();
  g.quaternion.setFromUnitVectors(BAS(), dir.clone().normalize().applyQuaternion(q));
  g.updateMatrixWorld(true);
}
// oriente une main du patient : direction de la paume et direction des doigts (monde)
function orienterMain(g, paume, doigts) {
  const z = paume.normalize(), y = doigts.addScaledVector(z, -doigts.dot(z)).normalize().negate();
  g.parent.updateMatrixWorld(true);
  g.quaternion.copy(g.parent.getWorldQuaternion(new T.Quaternion()).invert()).multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y, z), y, z)));
  g.updateMatrixWorld(true);
}
const monde = (o) => { o.updateMatrixWorld(true); return o.getWorldPosition(new T.Vector3()); };

/* ---------- le praticien : corps, bras recalculés à chaque image pour amener ses mains sur les prises ---------- */
function praticien(scene, o) {
  const P = corps(scene, { role: 'praticien', brasLibres: true, epaule: o.epaule, entier: o.entier });
  P.g.position.set(o.x || 0, 0, o.z || 0); P.g.rotation.y = o.face || 0;
  if (o.assis) assis(P, o); else debout(P, o);
  // place : [x, z, orientation, inclinaison du tronc], réglée pour que les deux mains soient à portée, poignets peu fléchis
  if (o.place) { P.g.position.set(o.place[0], 0, o.place[1]); P.g.rotation.y = o.place[2]; P.tronc.rotation.x = o.place[3]; }
  P.bras = {};
  for (const [c, s] of [['D', -1], ['G', 1]]) {
    const haut = grp(scene), bas = grp(scene);
    if (!P.detail) fuseau(haut, [0, -0.07, 0], 0.046, 0.038, 0.23, M.peau2);
    if (P.detail) manche(haut);
    else fuseau(haut, [0, 0.012, 0], 0.061, 0.05, 0.16, M.polo);
    if (!P.detail) ell(bas, [0, 0, 0], [0.04, 0.04, 0.038], M.peau2);
    if (!P.detail) fuseau(bas, null, 0.041, 0.027, 0.27, M.peau2);
    if (!P.detail) ell(bas, [0, -0.075, 0], [0.044, 0.08, 0.036], M.peau2);
    P.bras[c] = { s, haut, bas, H: main(scene, c, M.peau2, P.detail), L1: 0.3, L2: 0.27, epaule: P['epaule' + c] };
  }
  return P;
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
/* une prise :
   - à un point : { ancre, partie (paume, talon, thenar, hypo, pouce, indexBout), paume: direction vers laquelle la paume
     regarde, doigts: direction des doigts } (directions dans le repère de l'ancre, ou du monde avec monde: true) ;
   - à deux points (pince pouce-index, gâchette) : { pouce: ancre, index: ancre, paume: direction indicative } ;
   pose : forme de la main (POSES) ; coude : [latéral, bas, arrière] pour placer le coude. */
function resoudre(pr, cote, s) {
  const B = pr.bras[cote], H = B.H, Q = new T.Quaternion(), W = new T.Vector3(), m = new T.Matrix4();
  if (H.spec !== s) { H.poser(s.pose || 'plat', s.plie, s.anglesPouce); H.spec = s; s._l = null; }
  if (!s._l) {
    H.g.position.set(0, 0, 0); H.g.quaternion.identity(); H.g.updateMatrixWorld(true);
    const loc = (o) => o.getWorldPosition(new T.Vector3());
    s._l = { a: loc(H.parties[s.partie || 'paume']), t: loc(H.parties.pouce), i: loc(H.parties.index) };
  }
  const dir = (v, ref) => (s.monde ? V3(v) : V3(v).applyQuaternion(ref.getWorldQuaternion(new T.Quaternion())));
  if (s.pouce && s.index) {
    const A = s.pouce.getWorldPosition(new T.Vector3()), Bp = s.index.getWorldPosition(new T.Vector3()), n = dir(s.paume || [0, 0, 1], s.pouce).normalize();
    const e1 = A.clone().sub(Bp).normalize(), e2 = n.addScaledVector(e1, -n.dot(e1)).normalize(), e3 = new T.Vector3().crossVectors(e1, e2);
    const l1 = s._l.t.clone().sub(s._l.i).normalize(), nl = new T.Vector3(0, 0, 1), l2 = nl.addScaledVector(l1, -nl.dot(l1)).normalize(), l3 = new T.Vector3().crossVectors(l1, l2);
    const Mw = new T.Matrix4().makeBasis(e1, e2, e3), Ml = new T.Matrix4().makeBasis(l1, l2, l3);
    Q.setFromRotationMatrix(Mw.multiply(Ml.transpose()));
    W.copy(A).add(Bp).multiplyScalar(0.5).sub(s._l.t.clone().add(s._l.i).multiplyScalar(0.5).applyQuaternion(Q));
  } else {
    const C = s.ancre.getWorldPosition(new T.Vector3()), z = dir(s.paume, s.ancre).normalize(), f = dir(s.doigts, s.ancre);
    const y = f.addScaledVector(z, -f.dot(z)).normalize().negate(), x = new T.Vector3().crossVectors(y, z);
    Q.setFromRotationMatrix(m.makeBasis(x, y, z));
    W.copy(C).sub(s._l.a.clone().applyQuaternion(Q));
  }
  const Sp = B.epaule.getWorldPosition(new T.Vector3()), tq = pr.thorax.getWorldQuaternion(new T.Quaternion()), k = s.coude || [0.55, 0.45, 0.3];
  const pole = Sp.clone().addScaledVector(new T.Vector3(B.s, 0, 0).applyQuaternion(tq), k[0]).add(new T.Vector3(0, -k[1], 0)).addScaledVector(new T.Vector3(0, 0, -1).applyQuaternion(tq), k[2]);
  const d = W.clone().sub(Sp), dist = d.length(), Lmax = B.L1 + B.L2 - 0.002;
  if (dist > Lmax) W.copy(Sp).addScaledVector(d, Lmax / dist);   // hors de portée : la main reste au bout du bras
  const E = ik(Sp, W, B.L1, B.L2, pole);
  B.haut.position.copy(Sp); B.haut.quaternion.setFromUnitVectors(BAS(), E.clone().sub(Sp).normalize());
  B.bas.position.copy(E); B.bas.quaternion.setFromUnitVectors(BAS(), W.clone().sub(E).normalize());
  H.g.position.copy(W); H.g.quaternion.copy(Q);
}
function regarder(P, obj) {
  const l = P.thorax.worldToLocal(obj.getWorldPosition(new T.Vector3())).sub(P.tete.position);
  const lacet = clamp(Math.atan2(l.x, l.z), -1, 1), tangage = clamp(Math.atan2(-l.y, Math.hypot(l.x, l.z)), -0.4, 0.95);
  P.tete.rotation.set(tangage * 0.85, lacet * 0.85, 0, 'YXZ');
}

/* ---------- avant-bras et main du patient en détail : os sous une peau translucide (côté droit) ----------
   Repère H : X vers les doigts, Y vers le dos de la main, Z vers le bord ulnaire (le pouce est en -Z). */
function mainPatient(P, o) {
  o = o || {};
  P.avantBrasD.forEach((m) => { m.visible = false; });
  const base = grp(P.coudeD);
  base.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V3([0, -1, 0]), V3([0, 0, 1]), V3([-1, 0, 0])));
  const pro = grp(base), K = { pro };
  const g = K.os = grp(pro, [0.25, 0, 0]);
  const os = (par, pos, r, rot) => { const m = ell(par, pos, r, M.os, rot); m.userData.os = true; return m; };
  const osE = (par, A, B, r) => { const m = osEntre(par, A, B, r, M.os); m.userData.os = true; return m; };
  const peau = (m) => { m.material = M.verre; m.castShadow = false; m.receiveShadow = false; m.renderOrder = 3; return m; };
  // radius, ulna
  osE(g, [-0.24, -0.002, -0.004], [-0.016, 0, -0.009], 0.0085);
  os(g, [-0.013, 0, -0.01], [0.011, 0.0095, 0.016]);
  os(g, [-0.003, -0.002, -0.024], [0.006, 0.005, 0.005]);
  osE(g, [-0.25, 0.001, 0.012], [-0.02, 0, 0.015], 0.0065);
  os(g, [-0.018, 0, 0.015], [0.0085, 0.008, 0.008]);
  os(g, [-0.009, -0.003, 0.022], [0.0038, 0.0038, 0.0038]);
  // carpe : 1re rangée (scaphoïde, lunatum, triquétrum, pisiforme) ; 2e rangée (trapèze, trapézoïde, capitatum, hamatum)
  K.carpe = grp(g);
  K.r1 = grp(K.carpe);
  K.scaphoide = os(K.r1, [0.006, -0.001, -0.015], [0.0085, 0.0068, 0.0095], [0, 0, 0.3]);
  os(K.r1, [0.005, 0, -0.002], [0.0075, 0.0072, 0.007]);
  K.triquetrum = os(K.r1, [0.006, 0, 0.01], [0.0068, 0.0062, 0.0066]);
  K.pisiforme = os(K.r1, [0.008, -0.009, 0.014], [0.0045, 0.0045, 0.0045]);
  K.mid = grp(K.carpe, [0.014, 0, 0]);
  K.r2 = grp(K.mid);
  K.rangee2 = grp(K.r2);
  K.trapeze = os(K.rangee2, [0.008, -0.003, -0.021], [0.0075, 0.0068, 0.0078]);
  K.trapezoide = os(K.rangee2, [0.009, 0.001, -0.0105], [0.006, 0.0065, 0.0055]);
  os(K.rangee2, [0.01, 0, 0.001], [0.0095, 0.0075, 0.0068]);
  K.hamatum = os(K.rangee2, [0.009, 0, 0.0125], [0.0082, 0.007, 0.007]);
  K.crochet = os(K.rangee2, [0.011, -0.0085, 0.013], [0.003, 0.003, 0.003]);
  // métacarpiens et phalanges (doigts légèrement fléchis)
  const MC = [
    { b: [0.012, -0.006, -0.027], t: [0.048, -0.017, -0.046], r: 0.0062, ph: [0.03, 0.022], f: 8 },
    { b: [0.02, 0.001, -0.0105], t: [0.082, 0, -0.016], r: 0.0052, ph: [0.038, 0.023, 0.017], f: 10 },
    { b: [0.022, 0.001, 0.001], t: [0.085, 0, -0.001], r: 0.0052, ph: [0.043, 0.027, 0.018], f: 11 },
    { b: [0.02, 0, 0.0115], t: [0.078, 0, 0.012], r: 0.0046, ph: [0.04, 0.026, 0.018], f: 12 },
    { b: [0.018, -0.0005, 0.0195], t: [0.07, -0.001, 0.023], r: 0.0044, ph: [0.031, 0.019, 0.016], f: 13 }
  ];
  K.m = MC.map((d, i) => {
    const gm = grp(K.r2, d.b), ax = V3(d.t).sub(V3(d.b)), L = ax.length(); ax.normalize();
    osE(gm, [0, 0, 0], ax.clone().multiplyScalar(L).toArray(), d.r);
    os(gm, ax.clone().multiplyScalar(L).toArray(), [d.r * 1.3, d.r * 1.25, d.r * 1.25]);
    const ph = [];
    let par = gm, off = ax.clone().multiplyScalar(L);
    d.ph.forEach((l, k) => {
      const gp = grp(par, off.toArray()), r = 0.0048 - k * 0.0006;
      gp.rotation.z = -rad(d.f);
      osE(gp, [0, 0, 0], ax.clone().multiplyScalar(l).toArray(), r);
      peau(osEntre(gp, [0, 0, 0], ax.clone().multiplyScalar(l).toArray(), r + (i === 0 ? 0.0058 : 0.0046), M.verre));
      ph.push(gp); par = gp; off = ax.clone().multiplyScalar(l);
    });
    if (i === 0) peau(osEntre(gm, ax.clone().multiplyScalar(L * 0.35).toArray(), ax.clone().multiplyScalar(L).toArray(), 0.012, M.verre));
    return { g: gm, ax, L, ph, b: V3(d.b) };
  });
  // peau translucide
  const fa = grp(g, [-0.25, 0, 0.003], [0, 0, PI / 2]);
  peau(fuseau(fa, null, 0.032, 0.0255, 0.238, M.verre, null, [0.72, 1, 1]));
  peau(ell(K.carpe, [0.007, -0.001, 0], [0.017, 0.0165, 0.029], M.verre));
  peau(maille(boiteRondeGeo(0.074, 0.024, 0.071, 0.01), M.verre, K.r2, [0.055, -0.001, 0.003]));
  peau(ell(K.r2, [0.03, -0.011, -0.028], [0.025, 0.013, 0.015], M.verre, [0, -0.5, 0]));
  peau(ell(K.r2, [0.045, -0.009, 0.027], [0.03, 0.0105, 0.011], M.verre));
  K.ancre = (par, pos) => grp(par, pos);
  K.teindre = (obj, mat) => obj.traverse((x) => { if (x.isMesh && x.userData.os) x.material = mat; });
  return K;
}
// fait tourner l'avant-bras sur son axe pour que la paume regarde une direction du monde
function paumeVers(K, d) {
  K.pro.rotation.x = 0; K.pro.updateMatrixWorld(true);
  const q = K.os.getWorldQuaternion(new T.Quaternion()), axe = new T.Vector3(1, 0, 0).applyQuaternion(q), paume = new T.Vector3(0, -1, 0).applyQuaternion(q);
  const a1 = paume.addScaledVector(axe, -paume.dot(axe)).normalize(), b = d.clone().addScaledVector(axe, -d.dot(axe)).normalize();
  let a = Math.acos(clamp(a1.dot(b), -1, 1));
  if (new T.Vector3().crossVectors(a1, b).dot(axe) < 0) a = -a;
  K.pro.rotation.x = a;
}

/* ---------- les scènes : une par technique ----------
   construire(c) installe la scène et renvoie { cam, cible, maj(p) } ; p va de 0 à 1 sur un cycle (légendes de tog/anim.js). */
const D = {};
const H = 0.78;

/* Épaule P1 / P2. Cadrages, côté traité et appuis d'après les démonstrations du Padlet.
   Distances en mètres. Les temps sont normalisés pour rejouer le geste sans les explications.
   Les prises sont solidaires du repère qu'elles suivent (thorax, scapula, humérus ou poignet). */
// Relief cutané continu. La clavicule suit le soulèvement du bras, la scapula suit
// son repère propre. Les coordonnées au repos évitent une dérive au fil des cycles.
function reliefEpaule(thorax) {
  const profil = [];
  for (let i = 0; i <= 56; i++) {
    const y = -0.065 + 0.437 * i / 56;
    profil.push(new T.Vector2(rayon(PROF_THORAX, y), y));
  }
  const geo = new T.LatheGeometry(profil, 80), pos = geo.attributes.position;
  maille(geo, M.peau, thorax);
  const relief = [], cloche = (x, y) => Math.exp(-x * x - y * y);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), u = Math.abs(x), y = pos.getY(i), z = pos.getZ(i) * ZT;
    const surface = seg(Math.abs(z), 0, 0.046);
    const muscle = z > 0 ? 0.012 * cloche((u - 0.074) / 0.069, (y - 0.222) / 0.063)
      : 0.007 * cloche(u / 0.018, (y - 0.17) / 0.19);
    const base = z + surface * muscle;
    pos.setZ(i, base);
    if (y > 0.07 && surface) relief.push({ i, x, y, z: base, surface });
  }
  return (ep, repos, scap) => {
    const angle = scap?.rotation.z || 0, cos = Math.cos(angle), sin = Math.sin(angle);
    for (const { i, x, y, z, surface } of relief) {
      const u = Math.abs(x);
      if (z > 0) {
        const part = ep.x * x > 0 ? seg(u, 0.01, 0.16) : 0;
        const hauteur = 0.305 + 0.12 * u + part * (ep.y - repos.y);
        const os = 0.006 * cloche((y - hauteur) / 0.013, (u - 0.082) / 0.075);
        const lift = part * (ep.z - repos.z) * cloche((y - hauteur) / 0.059, 0);
        pos.setZ(i, z + surface * (os + lift));
      } else {
        const mobile = scap && x > 0;
        const dx = u - (mobile ? scap.position.x : 0.097), dy = y - (mobile ? scap.position.y : 0.237);
        const a = mobile ? dx * cos + dy * sin : dx, b = mobile ? dy * cos - dx * sin : dy;
        const lame = cloche((a - b * 0.24) / 0.051, b / 0.088);
        const epine = cloche(a / 0.065, (b - 0.035 - 0.23 * a) / 0.016);
        pos.setZ(i, z - surface * (0.009 * lame + 0.005 * epine));
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
}
function epaule(c, pose, cote, position) {
  const assise = pose === 'assis', lateral = pose === 'dl';
  const sTable = cote === 'G' ? 0.108 : -0.045;
  const plateau = c.table(assise ? { l: 0.83, x: sTable, z: -0.5, trou: false } : { trou: false });
  if (assise) plateau.rotation.y = PI / 2;
  const P = c.patient(pose, { siege: H, epaule: true, z: assise ? 0 : lateral ? 0.09 : 0.177, x: pose === 'pv' ? 0.06 : 0 });
  const pr = c.praticien({ ...position, epaule: true }), ep = P['epaule' + cote], co = P['coude' + cote], po = P['poignet' + cote];
  if (P.detail) P.actualiserOmbres = ombresDesMains(P.surface, pr);
  const repos = ep.position.clone(), s = cote === 'D' ? -1 : 1;
  // Relief du trapèze et du deltoïde entre le cou et la tête humérale.
  const galbe = !P.detail && ell(P.thorax, null, [0.06, 0.048, 0.057], M.peau);
  c.scene.environmentIntensity = 0.46;
  if (pr.detail) {
    maille(tourGeo([[0.091, 0.339], [0.077, 0.36], [0.062, 0.382], [0.06, 0.385], [0.038, 0.383], [0.034, 0.354]]), M.polo, pr.thorax);
  } else {
    const col = maille(tourGeo([[0.076, 0.347], [0.074, 0.356], [0.056, 0.377], [0.054, 0.379]]), M.polo, pr.thorax);
    col.position.z = 0.003;
  }
  for (const x of [-1, 1]) {
    ell(pr.thorax, [0.034 * x, 0.341, 0.056], [0.026, 0.031, 0.009], M.polo, [0.12, 0.33 * x, 0.45 * x]);
  }
  // Prolonger la ligne des épaules jusqu'au cou, y compris du côté au repos.
  for (const humain of [P, pr]) {
    if (humain.detail && !humain.prat) continue;
    const tissu = humain.prat ? M.polo : M.peau;
    for (const signe of [-1, 1]) {
      if (humain.prat || s !== signe) ell(humain.thorax, [0.115 * signe, 0.316, -0.01], [0.103, 0.046, 0.056], tissu, [0, 0, -0.23 * signe]);
    }
    if (humain.detail) continue;
    ell(humain.tete, [0, 0.044, 0.095], [0.017, 0.0017, 0.0025], M.cheveux);
    ell(humain.tete, [0, 0.106, -0.049], [0.073, 0.095, 0.061], humain.prat ? M.cheveux2 : M.cheveux);
  }
  const cou = V3([s * 0.042, 0.347, -0.012]);
  function suivre(scap) {
    P.scap = scap;
    if (P.detail) return;
    P.relief(ep.position, repos, scap);
    const d = ep.position.clone().sub(cou);
    galbe.position.copy(cou).addScaledVector(d, 0.5);
    galbe.scale.x = d.length() / 2 + 0.025;
    galbe.quaternion.setFromUnitVectors(V3([1, 0, 0]), d.normalize());
  }
  c.regard(pr, ep);
  if (assise) {
    // Une fesse sur le bord de la table : jambe extérieure au sol, l'autre repliée sur la table, à côté du patient et non à travers lui.
    // Le bassin reste tourné vers l'avant, le tronc pivote vers l'épaule.
    const autre = cote === 'D' ? 'G' : 'D', vrille = -pr.g.rotation.y - s * 0.3;
    pr.racine.rotation.y = vrille; pr.tronc.rotation.order = 'YXZ'; pr.tronc.rotation.y = -vrille;
    pr['hanche' + cote].rotation.x = -0.41;
    pr['genou' + cote].rotation.x = 0.82;
    pr['cheville' + cote].rotation.x = -0.41;
    orienter(pr['hanche' + autre], V3([-s * 0.2, -0.04, 1]));
    orienter(pr['genou' + autre], V3([s * 0.8, -0.06, -0.55]));
    orienter(pr['cheville' + autre], V3([s * 0.35, -0.25, -0.9]));
    P['epaule' + autre].rotation.set(-0.18, 0, -s * 0.073);
    P['coude' + autre].rotation.set(-1.16, 0, s * 0.56);
    P['poignet' + autre].rotation.y = s * PI / 2;
    P.tete.rotation.y = s * 0.16;
  } else if (!lateral) {
    // La main du côté libre repose sur la table.
    P.epauleG.rotation.z = 0.14;
    if (pose === 'pv') {
      P.tete.rotation.set(0.12, -1.22, 0); P.tete.position.z = 0.009;
      P.epauleD.rotation.set(-0.17, 0, -0.28);
      P.coudeD.rotation.set(0.15, 0, 0.37); P.poignetD.rotation.y = PI;
    } else {
      ell(P.thorax, [0, 0.55, -0.107], [0.106, 0.128, 0.019], M.table);
    }
  }
  // La forme de la main et le point d'appui restent indépendants de la direction du bras.
  function prise(main, parent, pos, paume, doigts, coude, options) {
    const ancre = c.ancre(parent, pos);
    c.prise(pr, main, { ancre, monde: true, paume, doigts, coude, ...options });
    return ancre;
  }
  function bras(haut, bas, paume, doigts) {
    orienter(ep, haut); orienter(co, bas);
    orienterMain(po, V3(paume), doigts ? V3(doigts) : bas.clone());
  }
  return { P, pr, ep, repos, prise, bras, suivre };
}
// Vitesse et accélération nulles aux extrémités des translations. Dans les
// cercles, la vitesse devient constante entre deux rampes de 18 % du trajet.
function phase(p, a, b) {
  const x = seg(p, a, b);
  return x * x * x * (10 + x * (6 * x - 15));
}
function transfert(p, a, b, c, d) {
  return phase(p, a, b) - phase(p, c, d);
}
function arcTemps(p, a, b) {
  const t = seg(p, a, b), r = 0.18, x = Math.min(t, 1 - t);
  const u = x / r;
  const distance = x < r ? r * u ** 3 * (1 - 0.5 * u) : x - 0.5 * r;
  return t > 0.5 ? 1 - distance / (1 - r) : distance / (1 - r);
}
// Un aller et un retour sans cassure de vitesse aux changements de sens.
function tours(p, a, b, fin, n, retour) {
  return PI2 * (n * arcTemps(p, a, b) - retour * arcTemps(p, b, fin));
}

D['e1-denoyautage'] = (c) => {
  const { P, pr, ep, repos, prise, suivre } = epaule(c, 'assis', 'D',
    { assis: true, siege: H, x: -0.426, z: -0.09, face: 1.32, penche: 0.05 });
  ep.rotation.set(-0.18, 0, -0.09); P.coudeD.rotation.set(-1.1, 0, 0.55); P.poignetD.rotation.y = PI / 2;
  const av = prise('D', P.thorax, [-0.153, 0.291, 0.066], [0.022, -0.31, -0.95], [0.398, 0.889, -0.226], [0.697, 0.311, -0.466], { partie: 'hypo', pose: 'appui', plie: [1.7, 1.251, 1.254, 0.938], anglesPouce: [15, -4, 6, 0] });
  const ar = prise('G', P.thorax, [-0.184, 0.313, -0.078], [0.237, -0.489, 0.839], [-0.359, 0.877, 0.318], [0.971, 0.315, 0.248], { pose: 'appui', plie: [1.7, 1.647, 1.67, 1.167], anglesPouce: [8, -4, -9, 5] });
  const fl = fleche(P.thorax, [[-0.205, 0.391, 0], [-0.276, 0.391, 0]], { r: 0.004 });
  return { cam: [-0.72, 2.026, 1.235], cible: [-0.22, 1.388, 0], detail: [-0.17, 1.415, 0], cycle: 7800,
    etapes: [[0, 0.17, 'Hypothénar sous la coracoïde, seconde main en regard dans le dos.'],
      [0.17, 0.43, 'Rapprocher les mains. La tête humérale se déplace vers le dehors.'],
      [0.43, 0.74, 'Maintenir la décoaptation quelques secondes.'],
      [0.74, 1, 'Relâcher partiellement, puis reprendre.']],
    maj(p) {
      const k = transfert(p, 0.15, 0.43, 0.74, 1);
      av.position.z = 0.077 - 0.011 * k; ar.position.z = -0.087 + 0.009 * k;
      ep.position.x = repos.x - 0.016 * k; pr.thorax.rotation.y = -0.09 * k;
      suivre(); opa(fl, 0.15 + 0.85 * k);
    } };
};

D['ep-gh-levier'] = (c) => {
  const { P, pr, ep, repos, prise, bras, suivre } = epaule(c, 'assis', 'G',
    { assis: true, siege: H, x: 0.471, z: -0.185, face: -1.25, penche: 0.13 });
  // Les deux mains entourent le moignon, en dehors de l'acromion.
  const appui = c.ancre(P.thorax, repos.toArray());
  prise('D', appui, [0.04, 0.065, -0.036], [0.695, -0.641, 0.326], [0.059, 0.503, 0.862], [0.795, 0.335, 0.506], { pose: 'entrelace', plie: 0.49 });
  prise('G', appui, [0.034, 0.063, 0.041], [-0.038, -0.765, -0.642], [-0.476, 0.579, -0.662], [0.527, 0.644, 0.554], { pose: 'entrelace', plie: 0.5 });
  const bas = fleche(appui, [[0.026, 0.224, 0], [0.026, 0.142, 0]], { r: 0.004 });
  const haut = fleche(P.thorax, arc([0.178, 0.305, -0.097], 0.229, 3, 23, 'xy'), { r: 0.004 });
  return { cam: [-0.355, 1.89, -1.173], cible: [0.298, 1.388, -0.075], detail: [0.315, 1.461, -0.01], cycle: 4200,
    etapes: [[0, 0.14, 'Coude et avant-bras sur l’épaule du praticien, doigts entrelacés.'],
      [0.14, 0.59, 'Porter le poids en arrière. Le bras monte, les mains appuient vers le bas.'],
      [0.59, 1, 'Revenir en douceur, en gardant l’appui du coude.']],
    maj(p) {
      const k = transfert(p, 0.09, 0.57, 0.59, 1);
      pr.tronc.rotation.x = 0.13 - 0.12 * k; pr.thorax.rotation.z = 0.126 * k;
      P.thorax.rotation.z = -0.055 * k;
      ep.position.y = repos.y - 0.019 * k; appui.position.copy(ep.position);
      // Coude devant l'épaule du praticien, avant-bras posé dessus, main relâchée à plat sur son omoplate.
      const dos = (v) => V3(v).transformDirection(pr.thorax.matrixWorld);
      const origine = monde(ep), coude = pr.thorax.localToWorld(V3([0.152, 0.41, 0.115])).sub(origine).setLength(0.28);
      const poignet = pr.thorax.localToWorld(V3([0.128, 0.35, -0.13]));
      bras(coude.clone(), poignet.sub(origine).sub(coude), dos([0, 0.22, 1]).toArray(), dos([-0.12, -1, 0.02]).toArray());
      suivre(); opa(bas, 0.22 + 0.78 * k); opa(haut, 0.22 + 0.78 * k);
    } };
};

D['e1-gh-dd'] = (c) => {
  const { P, pr, ep, repos, prise, bras, suivre } = epaule(c, 'dd', 'D',
    { x: -0.105, z: 0.544, face: -1.98, penche: 0.36, fente: 0.87, avant: 'D' });
  // Variante en fente, bras calé contre le thorax du praticien.
  const tete = c.ancre(P.thorax, repos.toArray());
  prise('D', tete, [0.019, -0.045, 0.091], [-0.189, -0.961, 0.203], [-0.946, 0.076, -0.314], [0.361, 1.09, 0.502], { pose: 'enveloppe', plie: [1.1, 0.97, 0.85, 0.7], anglesPouce: [-15, -2, 4, 56] });
  prise('G', tete, [-0.067, -0.009, 0.032], [0.347, 0.056, -0.936], [-0.26, -0.936, -0.238], [0.881, 0.278, 0.158], { pose: 'enveloppe', plie: [0.722, 0.584, 0.641, 0.594], anglesPouce: [25, 26, 27, 39] });
  const fl = fleche(P.thorax, [[-0.07, 0.216, 0.175], [-0.07, 0.101, 0.175]], { r: 0.004 });
  return { cam: [0.167, 2.06, -0.374], cible: [-0.39, 1, 0.34], detail: [-0.49, 0.96, 0.34], cycle: 8500,
    etapes: [[0, 0.13, 'Bras calé en fente, abduction de 30 à 45°. Les pouces se rejoignent en avant.'],
      [0.13, 0.31, 'Traction vers les pieds avec le corps, sans franchir la barrière motrice.'],
      [0.31, 0.62, 'Garder la prise et décrire un cercle vers le dedans.'],
      [0.62, 1, 'Inverser le sens du cercle, puis relâcher la traction.']],
    maj(p) {
      const k = transfert(p, 0.1, 0.3, 0.9, 1), f = tours(p, 0.3, 0.61, 0.92, 1, 1);
      const x = Math.sin(f), y = 1 - Math.cos(f), a = rad(37 + 6.5 * x);
      ep.position.set(repos.x - 0.009 * x, repos.y - 0.022 * k, repos.z + 0.014 * y);
      tete.position.copy(ep.position);
      pr.tronc.rotation.x = 0.162 - 0.081 * k; pr.thorax.rotation.y = -0.09 * x; pr.thorax.rotation.z = 0.052 * y;
      // Mouvement conique autour de l'axe du tronc. L'abduction reste entre 30 et 45°.
      const plan = rad(24 + 9 * y);
      const axe = V3([Math.cos(a), Math.sin(a) * Math.sin(plan), Math.sin(a) * Math.cos(plan)]);
      const coude = monde(ep).addScaledVector(axe, 0.28);
      const appui = pr.thorax.localToWorld(V3([0.204, 0.077, 0.052]));
      // La main dépasse sur le côté du praticien et suit son transfert de poids.
      const direction = (v) => V3(v).transformDirection(pr.thorax.matrixWorld).toArray();
      bras(axe, appui.sub(coude), direction([-0.9, 0, -0.4]), direction([0.46, 0.16, -0.85]));
      suivre(); opa(fl, k * (1 - 0.78 * phase(p, 0.29, 0.38)));
    } };
};

D['ep-gh-locomotive'] = (c) => {
  const { P, pr, ep, repos, prise, bras, suivre } = epaule(c, 'dd', 'D',
    { x: -0.814, z: 0.584, face: 1.65, penche: 0.48, fente: 1.19 });
  const appui = c.ancre(P.thorax, repos.toArray());
  prise('G', appui, [-0.009, 0.023, -0.065], [0.158, 0.969, -0.189], [0.634, -0.718, 0.287], [0.22, 1.015, 0.466], { pose: 'appui', plie: [0.393, 0.307, 0.258, 0.582], anglesPouce: [2, -28, -6, 2] });
  const poignet = c.ancre(c.scene);
  prise('D', poignet, [-0.001, 0.011, 0.001], [0.192, 0.037, -0.981], [0.928, 0.373, 0.007], [0.142, 1.094, 0.469], { pose: 'enveloppe', plie: [1.075, 0.484, 0.91, 1.286], anglesPouce: [3, 35, 33, 15] });
  const montee = fleche(appui, [[0.062, 0.07, 0.042], [0.062, 0.07, 0.144]], { r: 0.004 });
  const descente = fleche(c.scene, [[-0.395, 1.026, 0.665], [-0.395, 0.911, 0.665]], { r: 0.004 });
  return { cam: [0.399, 1.954, -0.304], cible: [-0.538, 1.045, 0.371], detail: [-0.51, 1.028, 0.495], cycle: 4600,
    etapes: [[0, 0.19, 'Abduction et flexion du coude à 90°. Paume sous l’épaule, autre main au poignet.'],
      [0.19, 0.58, 'Circumduction externe. Le coude descend, la main interne soulève l’épaule.'],
      [0.58, 1, 'Le coude remonte pendant que l’épaule redescend.']],
    maj(p) {
      const f = PI2 * arcTemps(p, 0.1, 1), k = (1 - Math.cos(f)) / 2;
      ep.position.z = repos.z + 0.04 * k; appui.position.copy(ep.position);
      const axe = V3([-0.24 * Math.sin(f), 0.26 - 0.54 * k, 1]).normalize();
      const vertical = V3([0, 1, 0]).addScaledVector(axe, -axe.y).normalize();
      bras(axe, vertical, [0.59, -0.76, 0.12], [0.92, 0.4, 0.1]);
      poignet.position.copy(monde(P.poignetD)).add(V3([-0.003, -0.006, 0.034]));
      pr.thorax.rotation.x = 0.11 - 0.065 * Math.sin(f);
      suivre(); opa(montee, k); opa(descente, k);
    } };
};

D['ep-sc-clavicule'] = (c) => {
  const { P, pr, ep, repos, prise, bras, suivre } = epaule(c, 'dd', 'D',
    { x: -0.546, z: 0.626, face: -2.99, penche: 0.28, fente: 0.68, avant: 'D' });
  const clav = c.ancre(P.thorax, [-0.011, 0.311, 0.084]);
  prise('D', clav, [-0.095, -0.013, -0.012], [0.066, -0.981, -0.183], [-0.997, -0.01, -0.075], [1.161, -0.045, 0.403], { partie: 'indexBout', pose: 'berceau', plie: [0.619, 0.4, 0.378, 0.65], anglesPouce: [24, 2, -1, 10] });
  const poignet = c.ancre(c.scene);
  prise('G', poignet, [0.01, 0.004, -0.001], [0.105, -0.275, 0.956], [0.811, 0.518, 0.274], [0.825, 0.381, 0.342], { pose: 'enveloppe', plie: [1.09, 0.951, 0.898, 1.064], anglesPouce: [13, 29, 28, 17] });
  const fl = fleche(clav, [[0.034, 0, 0.045], [0.034, 0, 0.16]], { r: 0.004 });
  P.mainD.poser('berceau', 0.5);
  return { cam: [-0.86, 1.936, -0.818], cible: [-0.462, 1.182, 0.32], detail: [-0.485, 0.995, 0.291], cycle: 9700,
    etapes: [[0, 0.13, 'Main du patient sur l’épaule du praticien. Pulpes derrière la clavicule.'],
      [0.13, 0.3, 'Se redresser. Suivre la clavicule vers le plafond.'],
      [0.3, 0.72, 'Maintenir la traction pendant les circumductions externes.'],
      [0.72, 1, 'Un cercle interne plus petit, puis retour à l’appui initial.']],
    maj(p) {
      const k = transfert(p, 0.1, 0.28, 0.91, 1);
      const f = tours(p, 0.28, 0.72, 0.94, 2, 1), a = p < 0.72 ? 1 : 0.58;
      const x = a * Math.sin(f), y = a * (1 - Math.cos(f));
      ep.position.set(repos.x - 0.008 * y, repos.y + 0.014 * x, repos.z + 0.036 * k);
      clav.rotation.y = 0.17 * k; clav.rotation.z = -0.08 * x;
      pr.tronc.rotation.x = 0.2 - 0.135 * k + 0.05 * x;
      pr.thorax.rotation.y = -0.16 * y; pr.thorax.rotation.z = -0.065 * k;
      // Main posée à plat sur l'épaule du praticien, doigts vers l'arrière : elle suit son thorax.
      const sens = (v) => V3(v).transformDirection(pr.thorax.matrixWorld);
      const origine = monde(ep), cible = pr.thorax.localToWorld(V3([-0.135, 0.421, 0.085]));
      const coude = ik(origine, cible, 0.28, 0.25, origine.clone().add(V3([0.19, 0, -0.16])));
      bras(coude.clone().sub(origine), cible.sub(coude), sens([-0.12, -1, -0.12]).toArray(), sens([0, -0.12, -1]).toArray());
      poignet.position.copy(monde(P.poignetD)).add(V3([-0.025, -0.031, -0.029]));
      suivre(); opa(fl, k);
    } };
};

// Procubitus. L'avant-bras externe porte le bras. La différence entre les deux gestes
// tient au point fixe de la main interne et au déplacement de la scapula sous cette main.
function ventral(c, mobile) {
  const { P, pr, ep, repos, prise, bras, suivre } = epaule(c, 'pv', 'G',
    { x: -0.282, z: 0.539, face: -2.05, penche: 0.585, fente: 1.21, avant: 'D' });
  const scap = c.ancre(P.thorax, [0.103, 0.235, -0.088]);
  scap.userData.repos = scap.position.clone();
  const tete = c.ancre(P.thorax, repos.toArray());
  if (mobile) prise('G', tete, [0.039, 0.059, -0.021], [0.909, 0.281, -0.306], [0.055, -0.53, -0.846], [0.37, 1.151, 0.063], { pose: 'appui', plie: [0.577, 0.614, 0.783, 0.65], anglesPouce: [7, 7, 18, 7] });
  else prise('G', tete, [0.035, 0.055, 0.007], [0.825, 0.5, -0.264], [0.019, -0.339, -0.941], [0.229, 0.908, 0.081], { pose: 'appui', plie: [0.417, 0.57, 0.714, 0.935], anglesPouce: [3, -3, 10, -6] });
  const interne = mobile
    ? prise('D', scap, [-0.043, 0.018, -0.068], [0.164, -0.969, -0.186], [-0.42, -0.073, 0.904], [0.398, -0.937, 0.163], { pose: 'appui', plie: [1.1, 0.75, 0.55, 0.4], anglesPouce: [12, -1, -2, 9] })
    : prise('D', scap, [0.004, 0.02, -0.029], [0.212, -0.966, -0.146], [-0.831, -0.02, 0.556], [0.559, 0.498, 0.395], { pose: 'appui', plie: [0.8, 0.65, 0.45, 0.6], anglesPouce: [10, -15, 7, -9] });
  const traction = fleche(P.thorax, [[0.28, 0.391, -0.061], [0.416, 0.391, -0.061]], { r: 0.004 });
  const cercle = fleche(P.thorax, arc([0.371, 0.315, -0.117], 0.065, -60, 220, 'xy'), { r: 0.0036 });
  return { cam: mobile ? [-0.82, 1.939, -0.509] : [-0.078, 1.8, -0.743], cible: [-0.366, 1, 0.298], detail: [-0.414, 0.99, 0.303], cycle: 8200,
    etapes: [[0, 0.14, 'Bras en berceau dans le plan de la table. Coude à 90°, avant-bras pendant.'],
      [0.14, 0.31, mobile ? 'Traction vers le dehors jusqu’à engager la scapula.' : 'Traction vers le dehors, sans dépasser la barrière gléno-humérale.'],
      [0.31, 0.62, mobile ? 'Coude levé, accompagner la scapula pendant les cercles internes.' : 'Cercles internes. Maintenir la scapula avec la main et l’avant-bras.'],
      [0.62, 1, mobile ? 'Longer le bord spinal sans interrompre le mouvement.' : 'Le bras reste horizontal, la scapula fixe. Relâcher la traction.']],
    maj(p) {
      const k = transfert(p, 0.1, 0.3, 0.9, 1);
      const f = PI2 * 2 * arcTemps(p, 0.29, 0.94), x = Math.sin(f), y = 1 - Math.cos(f);
      const glisse = mobile ? 0.023 * k + 0.01 * y : 0;
      ep.position.set(repos.x + glisse + 0.012 * k, repos.y + 0.013 * x, repos.z - 0.005 * y);
      tete.position.copy(ep.position);
      // L'avant-bras pend verticalement. Garder la paume en position de
      // repos par rapport au coude évite une vrille au passage de la verticale.
      const direction = V3([-0.15 * x, 0, 1]), vertical = V3([0, -1, 0]);
      const paume = direction.clone().cross(vertical).normalize().applyAxisAngle(vertical, -PI / 6);
      bras(direction, vertical, paume.toArray());
      if (mobile) {
        scap.position.set(0.103 + glisse, 0.235 + 0.022 * x, -0.088 + 0.02 * k);
        scap.rotation.z = 0.125 * x;
        const longe = transfert(p, 0.54, 0.71, 0.85, 1);
        interne.position.set(0.009 - 0.052 * longe, -0.028 + 0.046 * longe, -0.032 + 0.007 * (1 - k) - 0.028 * longe);
      }
      pr.tronc.rotation.x = 0.26325 - 0.07 * k - 0.032 * y;
      pr.thorax.rotation.y = 0.09 * x;
      suivre(scap); opa(traction, k * (1 - phase(p, 0.27, 0.36))); opa(cercle, k * phase(p, 0.29, 0.38));
    } };
}
D['e1-gh-pv'] = (c) => ventral(c, false);
D['e1-scap-pv'] = (c) => ventral(c, true);

D['e1-scap-dl'] = (c) => {
  const { P, pr, ep, repos, prise, bras, suivre } = epaule(c, 'dl', 'G',
    { x: -0.423, z: 0.44, face: -3.02, penche: 0.707, fente: 0.78 });
  P.g.rotation.z = PI / 2; P.g.position.y = H + 0.211;
  P.racine.position.y = 0;
  for (const cote of ['D', 'G']) {
    P['hanche' + cote].rotation.x = -0.7; P['genou' + cote].rotation.x = 1.38;
    P['cheville' + cote].rotation.x = -0.3;
  }
  // Main inférieure sous la tête, bras supérieur le long du corps, avant-bras sur le ventre.
  P.tete.rotation.z = 0.18;
  P.epauleD.position.set(-0.15, 0.312, 0.035);   // épaule d'appui avancée, comme en décubitus latéral
  orienter(P.epauleD, V3([-0.51, 0.02, 0.86]));
  orienter(P.coudeD, V3([-0.68, 0.06, -0.72]));
  orienterMain(P.poignetD, V3([0, 1, 0]), V3([-0.25, 0, -1]));
  const scap = c.ancre(P.thorax, [0.078, 0.24, -0.106]);
  scap.userData.repos = scap.position.clone();
  prise('G', scap, [0.001, 0.019, -0.007], [0.411, -0.123, 0.903], [0.864, -0.397, -0.309], [0.846, -0.384, 0.715], { partie: 'indexBout', pose: 'berceau', plie: [0.682, 0.578, 0.615, 0.751], anglesPouce: [24, 7, -1, 17] });
  // L'avant-bras caudal passe entre le flanc et le bras du patient, puis la main descend sur le bord spinal.
  prise('D', scap, [-0.001, -0.051, -0.009], [-0.28, -0.415, 0.866], [-0.694, -0.712, 0.105], [0.817, -0.149, 0.71], { partie: 'indexBout', pose: 'berceau', plie: [0.649, 0.662, 0.629, 0.574], anglesPouce: [23, 14, 6, 5] });
  const vertical = fleche(scap, [[-0.07, -0.096, -0.072], [-0.07, 0.096, -0.072]], { r: 0.004, double: true });
  const lateral = fleche(scap, [[-0.05, -0.119, -0.054], [0.095, -0.119, -0.054]], { r: 0.004, double: true });
  const cercle = fleche(scap, arc([0, 0, -0.118], 0.126, 123, 273, 'xy'), { r: 0.004, double: true });
  return { cam: [-0.458, 1.61, -0.956], cible: [-0.442, 1.038, 0.044], detail: [-0.461, 1.079, -0.017], cycle: 12000,
    etapes: [[0, 0.24, 'Crocheter les deux moitiés du bord spinal. Élever puis abaisser la scapula.'],
      [0.24, 0.47, 'Éloigner la scapula du rachis puis la ramener vers lui.'],
      [0.47, 0.7, 'Faire pivoter la scapula en sonnette externe puis interne.'],
      [0.7, 1, 'Terminer par des cercles, thorax toujours en appui sur l’épaule.']],
    maj(p) {
      const f = PI2 * arcTemps(p, 0.7, 1);
      const dy = 0.032 * S(arcTemps(p, 0, 0.24)) + 0.026 * Math.sin(f);
      const dx = 0.023 * S(arcTemps(p, 0.24, 0.47)) + 0.012 * (1 - Math.cos(f));
      const a = 0.245 * S(arcTemps(p, 0.47, 0.7));
      scap.position.set(0.078 + dx, 0.24 + dy, -0.103 + dx * 0.3); scap.rotation.z = a;
      ep.position.set(repos.x + dx - 0.028 * a, repos.y + dy + 0.094 * a, repos.z + 0.026);
      bras(V3([1, 0.4, 0.2]), V3([0.3, -0.87, 0.36]), [-0.08, -0.18, -1], [0.35, -0.92, -0.16]);
      pr.thorax.rotation.z = -1.1 * dy; pr.thorax.rotation.x = 0.389 - 1.2 * dx;
      suivre(scap);
      opa(vertical, 1 - phase(p, 0.215, 0.25) + phase(p, 0.978, 1));
      opa(lateral, transfert(p, 0.215, 0.25, 0.45, 0.485));
      opa(cercle, transfert(p, 0.45, 0.485, 0.978, 1));
    } };
};

/* poignet et main : patient en décubitus dorsal, bras droit écarté, main tenue hors de la table par le praticien */
function poignet(c, o) {
  c.table();
  const P = c.patient('dd', { x: 0.12 });
  P.epauleD.rotation.set(0.04, 0, -rad(o.abd == null ? 55 : o.abd));
  P.coudeD.rotation.x = -rad(o.coude == null ? 14 : o.coude);
  const K = mainPatient(P);
  paumeVers(K, V3(o.paume || [0, -1, 0]));
  const Wp = monde(K.carpe), dir = V3(o.vers || [0.05, 0, 1]).normalize();
  const pos = Wp.clone().addScaledVector(dir, o.dist || 0.37);
  const pr = c.praticien({ x: pos.x, z: pos.z, face: Math.atan2(Wp.x - pos.x, Wp.z - pos.z), fente: o.fente == null ? 0.3 : o.fente, avant: o.avant || 'G', penche: o.penche == null ? 0.28 : o.penche, place: o.place });
  c.regard(pr, K.carpe);
  K.teindre(K.os, M.osFixe); K.teindre(K.r2, M.os);
  return { P, K, pr, Wp };
}
D['po-mc-circ'] = (c) => {
  const { K, pr, Wp } = poignet(c, { place: [-0.052, 0.956, -3.077, 0.2] });
  K.teindre(K.rangee2, M.osMob);
  const pince = (z1, z2, paume, coude) => ({ pouce: K.ancre(K.r2, [0.012, 0.0175, z1]), index: K.ancre(K.r2, [0.013, -0.019, z2]), paume, pose: 'pince', coude });
  c.prise(pr, 'D', pince(-0.011, -0.009, [-0.63, -0.09, 0.77], [1.01, 0.43, 0.56]));
  c.prise(pr, 'G', pince(0.009, 0.011, [0.31, 0.05, -0.95], [1.04, 1.58, 0.67]));
  const pts = []; for (let i = 0; i <= 48; i++) { const t = PI2 * i / 48; pts.push([0.19, 0.028 * Math.sin(t), 0.012 * Math.cos(t)]); }
  chemin(K.carpe, pts);
  c.etiq(K.ancre(K.rangee2, [0.01, 0.03, 0.0]), '2e rangée du carpe');
  c.etiq(K.ancre(K.r1, [0.0, -0.03, 0.0]), '1re rangée, fixe');
  return { cam: [Wp.x + 0.16, Wp.y + 0.38, Wp.z - 0.34], cible: Wp.toArray(), maj(p) {
    const tr = doux(seg(p, 0, 0.2)) * (1 - doux(seg(p, 0.96, 1))), u = seg(p, 0.2, 0.96), k = u > 0 && u < 1 ? 1 : 0, t = PI2 * 2 * u;
    K.mid.position.x = 0.014 + 0.003 * tr;
    K.mid.rotation.z = -k * rad(15) * Math.sin(t); K.mid.rotation.y = k * rad(6) * Math.cos(t);
  } };
};
D['po-carpe-ouv'] = (c) => {
  const { K, pr, Wp } = poignet(c, { paume: [0, 1, 0], place: [-0.054, 1.021, -3.09, 0.12] });
  // piliers du canal carpien : trapèze et scaphoïde en dehors, hamatum et pisiforme en dedans
  const pilR = grp(K.r2), pilU = grp(K.r2);
  [K.trapeze, K.trapezoide].forEach((x) => pilR.attach(x)); [K.hamatum, K.crochet].forEach((x) => pilU.attach(x));
  [K.trapeze, K.hamatum, K.crochet, K.pisiforme, K.scaphoide].forEach((x) => { x.material = M.osMob; });
  const tendons = [-0.012, -0.004, 0.004, 0.011].map((z, i) => maille(new T.CylinderGeometry(0.0022, 0.0022, 0.13, 10), M.tendon, K.carpe, [0.01, -0.0115 - (i % 2) * 0.002, z], [0, 0, PI / 2]));
  let lig = null;
  c.prise(pr, 'G', { pouce: K.ancre(pilR, [0.008, -0.019, -0.022]), index: K.ancre(pilR, [0.009, 0.017, -0.016]), paume: [0.41, 0.04, 0.91], pose: 'pince', coude: [0.69, 0.39, 0.3] });
  c.prise(pr, 'D', { pouce: K.ancre(pilU, [0.011, -0.019, 0.015]), index: K.ancre(pilU, [0.011, 0.017, 0.012]), paume: [-0.45, 0.02, -0.89], pose: 'pince', coude: [0.59, 0.37, 0.45] });
  const flR = fleche(K.r2, [[0.01, -0.03, -0.018], [0.01, -0.03, -0.036]], { r: 0.0022 }), flU = fleche(K.r2, [[0.01, -0.03, 0.012], [0.01, -0.03, 0.03]], { r: 0.0022 });
  c.etiq(K.ancre(K.carpe, [0.012, -0.03, -0.002]), 'canal carpien');
  c.etiq(K.ancre(K.r2, [0.01, -0.045, -0.03]), 'pouces : s\'écartent');
  c.etiq(K.ancre(K.r2, [0.01, 0.035, 0.0]), 'index : appui dorsal');
  return { cam: [Wp.x + 0.1, Wp.y + 0.46, Wp.z - 0.22], cible: Wp.toArray(), maj(p) {
    const o = onde(p, 0.35, 0.6, 0.9);
    pilR.position.set(0, 0.0012 * o, -0.0045 * o); pilU.position.set(0, 0.0012 * o, 0.0045 * o);
    K.pisiforme.position.z = 0.014 + 0.004 * o;
    if (lig) { K.r2.remove(lig); lig.geometry.dispose(); }
    const a = new T.Vector3(0.009, -0.0115, -0.023 - 0.0045 * o), b = new T.Vector3(0.011, -0.0115, 0.014 + 0.0045 * o);
    lig = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, new T.Vector3(0.01, -0.02 + 0.004 * o, -0.004), b), 18, 0.0026, 8, false), M.lig);
    lig.renderOrder = 4; K.r2.add(lig);
    opa(flR, 0.2 + 0.8 * o); opa(flU, 0.2 + 0.8 * o);
  } };
};
D['po-meta'] = (c) => {
  const { K, pr, Wp } = poignet(c, { place: [-0.094, 0.911, -3.082, 0.205] });
  const M3 = K.m[2], M4 = K.m[3];
  // prises décalées le long des métacarpiens : les deux mains ne se gênent pas
  const gach = (mc, k, paume, coude) => { const pt = mc.ax.clone().multiplyScalar(mc.L * k); return { pouce: K.ancre(mc.g, [pt.x, 0.0105, pt.z]), index: K.ancre(mc.g, [pt.x, -0.0125, pt.z]), paume, pose: 'gachette', coude }; };
  c.prise(pr, 'D', gach(M3, 0.8, [0.3, 0.05, 0.95], [1.16, -0.09, 0.41]));
  c.prise(pr, 'G', gach(M4, 0.42, [0.95, 0.16, -0.28], [0.82, 0.23, 0.76]));
  c.etiq(K.ancre(M3.g, [0.06, 0.02, -0.006]), 'M3'); c.etiq(K.ancre(M4.g, [0.06, 0.02, 0.006]), 'M4');
  return { cam: [Wp.x + 0.18, Wp.y + 0.42, Wp.z - 0.3], cible: [Wp.x, Wp.y, Wp.z + 0.04], maj(p) {
    let a = 0, b = 0;
    if (p < 0.33) a = rad(9) * S(p / 0.33, 2); else if (p < 0.66) b = rad(9) * S((p - 0.33) / 0.33, 2); else { const s = rad(7) * S((p - 0.66) / 0.34, 2); a = s; b = -s; }
    M3.g.rotation.z = a; M4.g.rotation.z = b;
    K.teindre(M3.g, a ? M.osMob : M.osFixe); K.teindre(M4.g, b ? M.osMob : M.osFixe);
  } };
};
/* main le long du corps, tenue contre l'abdomen du praticien (trapézo-métacarpienne, doigts) */
D['po-tm'] = (c) => {
  const { K, pr, Wp } = poignet(c, { abd: 18, coude: 8, paume: [0, 0, -1], vers: [0, 0, 1], dist: 0.2, penche: 0.18, place: [0.208, 0.595, 3.134, 0.1] });
  const M1 = K.m[0];
  K.teindre(M1.g, M.osMob); K.trapeze.material = M.osFixe;
  c.prise(pr, 'G', { pouce: K.ancre(K.rangee2, [0.006, 0.012, -0.023]), index: K.ancre(K.rangee2, [0.006, -0.021, -0.025]), paume: [0.41, 0, 0.92], pose: 'pince', coude: [0.66, -0.03, 0.06] });
  const pt = M1.ax.clone().multiplyScalar(M1.L * 0.6);
  c.prise(pr, 'D', { pouce: K.ancre(M1.g, [pt.x, pt.y + 0.012, pt.z + 0.004]), index: K.ancre(M1.g, [pt.x, pt.y - 0.013, pt.z - 0.004]), paume: [-0.28, -0.03, 0.96], pose: 'gachette', coude: [0.76, 0, 0.84] });
  const pts = []; for (let i = 0; i <= 40; i++) { const t = PI2 * i / 40; pts.push(M1.ax.clone().multiplyScalar(M1.L + 0.052).add(new T.Vector3(0, 0.012 * Math.sin(t), 0.012 * Math.cos(t))).toArray()); }
  chemin(M1.g, pts);
  c.etiq(K.ancre(K.rangee2, [0.004, 0.0, -0.036]), 'trapèze, fixé');
  c.etiq(K.ancre(M1.g, M1.ax.clone().multiplyScalar(M1.L + 0.03).toArray()), '1er métacarpien');
  return { cam: [Wp.x + 0.06, Wp.y + 0.38, Wp.z - 0.32], cible: [Wp.x + 0.02, Wp.y, Wp.z], maj(p) {
    const tr = doux(seg(p, 0, 0.3)) * (1 - doux(seg(p, 0.95, 1))), u = seg(p, 0.3, 0.95), k = u > 0 && u < 1 ? 1 : 0, t = PI2 * 2 * u;
    M1.g.position.copy(M1.b).addScaledVector(M1.ax, 0.0035 * tr);
    M1.g.rotation.set(0, k * rad(10) * Math.sin(t), k * rad(10) * Math.cos(t));
  } };
};
D['po-doigts'] = (c) => {
  const { K, pr, Wp } = poignet(c, { abd: 18, coude: 8, vers: [0, 0, 1], dist: 0.2, penche: 0.3, place: [0.262, 0.542, 3.167, 0.437] });
  const M2 = K.m[1], P1 = M2.ph[0], ax = M2.ax;
  K.teindre(M2.g, M.osFixe); P1.traverse((x) => { if (x.isMesh && x.userData.os) x.material = M.osMob; });
  const pA = ax.clone().multiplyScalar(M2.L * 0.8), pB = ax.clone().multiplyScalar(0.02);
  c.prise(pr, 'G', { pouce: K.ancre(M2.g, [pA.x, 0.0105, pA.z]), index: K.ancre(M2.g, [pA.x, -0.0125, pA.z]), paume: [-0.37, 0.02, 0.93], pose: 'gachette', coude: [0.09, 0.12, -0.05] });
  c.prise(pr, 'D', { pouce: K.ancre(P1, [pB.x, 0.009, pB.z]), index: K.ancre(P1, [pB.x, -0.0105, pB.z]), paume: [0.26, -0.08, 0.96], pose: 'gachette', coude: [0.6, 0.85, 0.24] });
  c.etiq(K.ancre(M2.g, [0.05, 0.022, -0.01]), 'os proximal (M2), fixé');
  c.etiq(K.ancre(P1, [0.025, 0.02, 0]), 'os distal (P1)');
  const base = P1.position.clone(), q0 = P1.quaternion.clone(), q = new T.Quaternion();
  return { cam: [Wp.x + 0.18, Wp.y + 0.38, Wp.z - 0.3], cible: [Wp.x + 0.06, Wp.y, Wp.z - 0.01], maj(p) {
    const ph = Math.min(3, Math.floor(p * 4)), s = S(p * 4 - ph, 2);
    P1.position.copy(base); P1.quaternion.copy(q0);
    if (ph === 0) P1.position.addScaledVector(ax, 0.0028 * s);
    else if (ph === 1) { q.setFromAxisAngle(ax, rad(22) * s); P1.quaternion.premultiply(q); }
    else if (ph === 2) P1.position.y += 0.003 * s;
    else P1.position.z += 0.003 * s;
  } };
};
/* carpe en compression : face à face, assis, comme pour un bras de fer */
D['po-carpe-compr'] = (c) => {
  bureau(c.scene, { x: 0, z: 0 }); chaise(c.scene, { x: 0.06, z: -0.44 }); chaise(c.scene, { x: -0.12, z: 0.6, r: PI });
  const P = c.patient('assis', { x: 0.06, z: -0.44, face: 0, siege: 0.46, penche: 0.34 });
  c.scene.updateMatrixWorld(true);
  const ep = monde(P.epauleD), coude = new T.Vector3(ep.x + 0.04, 0.8, -0.08);
  orienter(P.epauleD, coude.clone().sub(ep));
  orienter(P.coudeD, V3([0.0, 1, 0.12]));
  const K = mainPatient(P);
  paumeVers(K, V3([1, 0, 0]));
  K.teindre(K.os, M.osFixe); K.teindre(K.carpe, M.osMob); K.m.forEach((x) => K.teindre(x.g, M.os));
  const Wp = monde(K.carpe);
  const pr = c.praticien({ x: Wp.x - 0.02, z: 0.5, face: PI, assis: true, siege: 0.46, penche: 0.5, place: [-0.121, 0.596, 3.14, 0.227] });
  c.regard(pr, K.carpe);
  const av = K.ancre(K.carpe, [0.017, -0.023, 0]), ar = K.ancre(K.carpe, [0.007, 0.023, 0]);
  c.prise(pr, 'D', { ancre: av, partie: 'thenar', paume: [0.22, 0.95, -0.24], doigts: [0.32, -0.03, -0.95], pose: 'entrelace', coude: [0.58, 0.9, 0.18] });
  c.prise(pr, 'G', { ancre: ar, partie: 'thenar', paume: [-0.12, -0.95, -0.3], doigts: [-0.08, 0.02, -1], pose: 'entrelace', coude: [-0.23, 1.2, 0.09] });
  const huit = []; for (let i = 0; i <= 64; i++) { const t = PI2 * i / 64; huit.push([0.19, 0.03 * Math.sin(t), -0.022 * Math.sin(2 * t)]); }
  chemin(K.os, huit);
  c.etiq(K.ancre(K.carpe, [0.01, 0.0, -0.04]), 'éminences thénar : avant et arrière du carpe');
  c.etiq(K.ancre(K.os, [0.21, 0.03, 0]), 'mouvements en 8');
  return { cam: [Wp.x - 0.82, Wp.y + 0.32, Wp.z + 0.04], cible: [Wp.x, Wp.y - 0.04, Wp.z + 0.02], maj(p) {
    const cp = doux(seg(p, 0, 0.15)) * (1 - doux(seg(p, 0.95, 1))), u = seg(p, 0.15, 0.95), k = u > 0 && u < 1 ? 1 : 0, t = PI2 * 2 * u;
    av.position.y = -0.023 + 0.0025 * cp; ar.position.y = 0.023 - 0.0025 * cp;
    K.r1.scale.y = K.rangee2.scale.y = 1 - 0.06 * cp;
    K.carpe.rotation.z = k * rad(9) * Math.sin(t); K.carpe.rotation.y = -k * rad(7) * Math.sin(2 * t);
  } };
};

/* thorax : patient en procubitus, épineuses visibles, niveau travaillé en ambre */
D['th-rolling'] = (c) => {
  c.table();
  const P = c.patient('pv', { x: 0.01, rachis: true });
  const pr = c.praticien({ x: -0.2, z: -0.6, face: 0, fente: 0.35, avant: 'D', penche: 0.55, place: [-0.2, -0.529, 0.031, 0.209] });
  const sacrum = c.ancre(P.racine, [0, 0.045, -P.dosB(0.045) - 0.003]), pouce = c.ancre(P.thorax, [-0.009, 0, 0]);
  c.prise(pr, 'G', { ancre: sacrum, partie: 'paume', paume: [0, 0, 1], doigts: [1, 0.15, 0], pose: 'plat', coude: [0.51, 0.99, 1.03] });
  c.prise(pr, 'D', { ancre: pouce, partie: 'pouce', paume: [-0.18, 0.26, 0.95], doigts: [0.99, -0.03, 0.1], pose: 'plat', coude: [0.52, 0.44, 1.08] });
  c.regard(pr, pouce);
  fleche(P.racine, arc([0, 0.05, 0], 0.15, 250, 290, 'xz'), { double: true, r: 0.005 });
  const niv = c.etiq(c.ancre(P.thorax, [0, 0, 0]), 'T12');
  c.etiq(c.ancre(P.racine, [0.05, 0.03, -0.2]), 'main caudale : balancier du sacrum');
  return { cam: [0.2, 1.95, 1.4], cible: [-0.26, 1.02, -0.22], maj(p) {
    const n = 12 - Math.min(11, Math.floor(p * 12)), b = S(p, 12);
    P.racine.rotation.y = rad(5) * b; P.thorax.rotation.y = -rad(2.5) * S(p - 0.012, 12);
    pr.g.position.x = -0.12 - 0.2 * (12 - n) / 11; pr.thorax.rotation.z = rad(2) * b;
    activerVert(P, n);
    const y = P.yT(n); pouce.position.set(-0.009, y, -P.dosT(y) - 0.003 - 0.002 * Math.max(0, b));
    niv.textContent = 'T' + n; niv.__ancre.position.set(0, y + 0.02, -P.dosT(y) - 0.06);
  } };
};
// mobilisations via le membre supérieur : épaule à 90° d'abduction, bras dans le plan de la table, avant-bras pendant
function membreSup(c, o) {
  o = o || {};
  c.table();
  const P = c.patient('pv', { x: 0.01, z: -0.12, rachis: true });
  P.epauleD.rotation.set(0, 0, -PI / 2); P.coudeD.rotation.x = -PI / 2; P.poignetD.rotation.y = 0;
  if (o.tete) { P.tete.rotation.set(0.15, o.tete, 0); P.tete.position.z = 0.004; }
  const ep = monde(P.epauleD);
  const pr = c.praticien({ x: ep.x + 0.24, z: -0.5, face: -1.05, fente: 0.75, avant: 'G', penche: 0.42, place: o.place });
  // main externe à cheval sur la tête humérale et l'acromion ; son avant-bras en berceau sous le bras du patient
  c.prise(pr, 'D', { ancre: c.ancre(P.epauleD, [0.004, -0.02, -0.062]), partie: 'paume', paume: o.paume, doigts: o.doigts, pose: 'plat', coude: o.coude });
  const base = P.epauleD.position.clone();
  return { P, pr, ep, circ(p, n, tire) {
    const f = PI2 * n * p, post = (1 - Math.cos(f)) / 2;
    P.epauleD.position.set(base.x - (tire || 0) * post, base.y + 0.022 * Math.sin(f), base.z - 0.032 * post);
    P.thorax.rotation.y = -rad(3) * post;
    pr.thorax.rotation.x = 0.42 * 0.55 + 0.05 * post;
    return post;
  } };
}
D['th-ms-mob'] = (c) => {
  const B = membreSup(c, { place: [-0.22, -0.555, -1.028, 0.195], paume: [0.04, 0.14, 0.99], doigts: [0.33, 0.94, -0.03], coude: [0.24, 0.64, -0.27] }), P = B.P, pouce = c.ancre(P.thorax, [0, 0, 0]);
  c.prise(B.pr, 'G', { ancre: pouce, partie: 'pouce', paume: [0.26, -0.17, 0.95], doigts: [0.22, 0.98, 0.01], pose: 'plat', coude: [0.46, 0.83, 1.04] });
  c.regard(B.pr, pouce);
  const niv = c.etiq(c.ancre(P.thorax, [0, 0, 0]), 'T1');
  c.etiq(c.ancre(P.coudeD, [0, -0.2, 0.05]), 'avant-bras pendant');
  c.etiq(c.ancre(P.thorax, [-0.2, 0.38, -0.12]), 'circumductions postérieures');
  return { cam: [B.ep.x + 0.22, 1.82, 0.78], cible: [B.ep.x + 0.12, 0.98, -0.3], maj(p) {
    const n = 1 + Math.min(8, Math.floor(p * 9)), post = B.circ(p, 9);
    activerVert(P, n);
    const y = P.yT(n); pouce.position.set(-0.009, y, -P.dosT(y) - 0.003 - 0.002 * post);
    niv.textContent = 'T' + n; niv.__ancre.position.set(0.03, y, -P.dosT(y) - 0.05);
  } };
};
D['th-paravert'] = (c) => {
  const B = membreSup(c, { place: [-0.317, -0.557, -1.04, 0.191], paume: [0.03, 0.1, 0.99], doigts: [0.34, 0.94, -0.01], coude: [0.4, 1.14, -0.53] }), P = B.P;
  const muscle = ell(P.thorax, [0.042, 0.17, -0.083], [0.024, 0.17, 0.016], M.muscle);
  const main = c.ancre(P.thorax, [0, 0, 0]);
  c.prise(B.pr, 'G', { ancre: main, partie: 'thenar', paume: [-0.18, 0, 0.98], doigts: [0.85, 0.54, 0], pose: 'plat', coude: [0.05, 0.41, 0.32] });
  c.regard(B.pr, main);
  const flM = fleche(P.thorax, [[0.06, 0.2, -0.13], [0.12, 0.2, -0.13]], { r: 0.005 }), flB = fleche(P.thorax, [[-0.3, 0.3, -0.06], [-0.4, 0.3, -0.06]], { r: 0.005 });
  c.etiq(c.ancre(P.thorax, [0.1, 0.05, -0.12]), 'paravertébraux du côté opposé');
  c.etiq(c.ancre(P.thorax, [-0.42, 0.3, -0.1]), 'traction vers l\'extérieur');
  return { cam: [B.ep.x + 0.3, 1.85, 0.8], cible: [B.ep.x + 0.16, 0.98, -0.26], maj(p) {
    const post = B.circ(p, 8, 0.014), y = 0.31 - 0.27 * p;
    main.position.set(0.026 + 0.008 * post, y, -P.dosT(y) - 0.006);
    muscle.scale.set(0.024 * (1 + 0.25 * post), 0.17, 0.016); flM.position.y = y - 0.2;
    opa(flM, 0.3 + 0.7 * post); opa(flB, 0.3 + 0.7 * post);
    activerVert(P, 0);
  } };
};
D['th-trapeze'] = (c) => {
  const B = membreSup(c, { tete: 1.25, place: [-0.329, -0.463, -1.097, 0.213], paume: [0.08, 0.1, 0.99], doigts: [0.28, 0.96, -0.01], coude: [0.35, 1.14, -0.2] }), P = B.P;
  const main = c.ancre(P.thorax, [-0.1, 0.362, -0.022]), cou = new T.Vector3(-0.01, 0.42, -0.035);
  c.prise(B.pr, 'G', { ancre: main, partie: 'paume', paume: [-0.34, -0.8, -0.49], doigts: [-0.67, -0.03, 0.75], pose: 'berceau', plie: 0.5, coude: [0.92, 0.61, -0.6] });
  c.regard(B.pr, main);
  let fibre = null;
  const fl = fleche(P.thorax, [[-0.1, 0.39, -0.08], [-0.1, 0.43, -0.03]], { r: 0.005 });
  c.etiq(c.ancre(P.thorax, [-0.12, 0.42, -0.12]), 'trapèze : vers le haut et l\'avant');
  c.etiq(c.ancre(P.tete, [0.05, 0.2, 0]), 'tête tournée à l\'opposé');
  return { cam: [B.ep.x + 0.12, 1.8, 0.75], cible: [B.ep.x + 0.1, 0.98, -0.3], maj(p) {
    const post = B.circ(p, 2);
    main.position.set(-0.1, 0.362 + 0.006 * post, -0.022 + 0.004 * post);
    const acro = P.epauleD.position.clone().add(new T.Vector3(0.012, 0.012, -0.03));
    if (fibre) { P.thorax.remove(fibre); fibre.geometry.dispose(); }
    fibre = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(cou, new T.Vector3(-0.09, 0.372, -0.05), acro), 16, 0.018, 10, false), M.muscle);
    fibre.scale.z = 0.8; fibre.renderOrder = 2; P.thorax.add(fibre);
    opa(fl, 0.3 + 0.7 * post);
    activerVert(P, 0);
  } };
};
D['th-ext'] = (c) => {
  c.table();
  const P = c.patient('pv', { x: -0.33, rachis: true });
  // il tient ses coudes : avant-bras croisés sous le front, au-delà du bout de la table
  const sens = { D: -1, G: 1 };
  for (const cc of ['D', 'G']) {
    const s = sens[cc], ep = monde(P['epaule' + cc]);
    orienter(P['epaule' + cc], V3([-0.92, -0.1, s * 0.3]));
    orienter(P['coude' + cc], V3([-0.18, cc === 'D' ? -0.03 : 0.02, -s * 0.98]));
    // chaque main empaume le coude opposé
    orienterMain(P['poignet' + cc], V3([0.25, -1, 0]), V3([-0.15, -0.15, -s]));
    P['main' + cc].poser('berceau', 1.2);
  }
  P.tete.rotation.x = 0.5; P.tete.position.z = 0.02;
  const pr = c.praticien({ x: -1.36, z: -0.2, face: 1.2, fente: 0.6, avant: 'D', penche: 0.42, place: [-1.426, 0.088, 1.154, 0.506] });
  // main céphalique : maintient les avant-bras du patient sur la cuisse du praticien ; main caudale : talon sur l'épineuse
  c.scene.updateMatrixWorld(true);
  const avb = c.ancre(P.coudeG, P.coudeG.worldToLocal(P.coudeG.localToWorld(V3([0, -0.07, 0])).add(new T.Vector3(0, 0.05, 0))).toArray()), talon = c.ancre(P.thorax, [0, 0, 0]);
  c.prise(pr, 'D', { ancre: avb, partie: 'paume', paume: [0.07, -0.98, 0.17], doigts: [0.59, 0.02, -0.81], monde: true, pose: 'plat', plie: 3, coude: [1.31, 0.2, -0.69] });
  c.prise(pr, 'G', { ancre: talon, partie: 'talon', paume: [0.2, -0.4, 0.89], doigts: [-0.05, -1, 0.05], pose: 'talon', coude: [-0.27, 0.61, 0.49] });
  c.regard(pr, talon);
  const fl = fleche(P.thorax, [[0, 0.06, -0.17], [0, 0.0, -0.11]], { r: 0.005 });
  const niv = c.etiq(c.ancre(P.thorax, [0, 0, 0]), 'T2');
  c.etiq(c.ancre(pr.thorax, [0, 0.62, 0]), 'le praticien se redresse');
  c.etiq(c.ancre(P.coudeG, [0, -0.12, 0.06]), 'avant-bras du patient sur sa cuisse');
  return { cam: [-0.45, 1.72, 1.2], cible: [-0.98, 0.98, -0.06], maj(p) {
    const n = 2 + Math.min(7, Math.floor(p * 8)), u = p * 8 - (n - 2), e = onde(u, 0.4, 0.6, 0.95);
    P.thorax.rotation.x = -rad(8 * e); P.tronc.rotation.x = -rad(3 * e);
    pr.racine.position.y = pr.y0 + 0.03 * e; pr.thorax.rotation.x = pr.t0 - 0.12 * e; pr.genouD.rotation.x = pr.k0 * (1 - 0.35 * e);
    pr.tronc.rotation.x = 0.506 + 0.16 * (n - 2) / 7;   // il se penche à mesure qu'il descend
    activerVert(P, n);
    const y = P.yT(n); talon.position.set(0, y + 0.012, -P.dosT(y) - 0.004 + 0.004 * e);
    fl.position.y = y - 0.03; opa(fl, 0.25 + 0.75 * e);
    niv.textContent = 'T' + n; niv.__ancre.position.set(0.05, y, -P.dosT(y) - 0.06);
  }, init() { pr.y0 = pr.racine.position.y; pr.t0 = pr.thorax.rotation.x; pr.k0 = pr.genouD.rotation.x; } };
};
D['th-assis'] = (c) => {
  c.table();
  // assis en fond de table, près du bout ; le praticien au bout de la table, du côté gauche du patient
  const P = c.patient('assis', { x: 0.58, z: 0.0, face: 0, siege: 0.78 });
  c.scene.updateMatrixWorld(true);
  // mains sur les épaules, coudes superposés devant le thorax
  const devant = monde(P.thorax).add(new T.Vector3(0, 0.2, 0.25));
  for (const [cc, dy] of [['D', -0.02], ['G', 0.035]]) {
    const ep = monde(P['epaule' + cc]);
    orienter(P['epaule' + cc], devant.clone().add(new T.Vector3(0, dy, 0)).sub(ep));
    const autre = monde(P['epaule' + (cc === 'D' ? 'G' : 'D')]);
    orienter(P['coude' + cc], autre.add(new T.Vector3(cc === 'D' ? -0.07 : 0.07, 0.06, 0.05)).sub(monde(P['coude' + cc])));
    // main posée sur l'épaule opposée, doigts repliés en arrière
    const x = cc === 'D' ? 1 : -1;
    orienterMain(P['poignet' + cc], V3([-0.25 * x, -0.8, -0.5]), V3([0.2 * x, 0.15, -0.95]));
    P['main' + cc].poser('berceau', 1.3);
  }
  const pr = c.praticien({ x: 1.0, z: -0.1, face: -1.3, fente: 0, penche: 0.1, place: [0.82, -0.22, -1.369, 0.016] });
  // genou posé sur la table contre le bassin du patient, l'autre pied au sol
  pr.hancheG.rotation.set(-rad(80), 0, 0.12); pr.genouG.rotation.x = rad(100); pr.chevilleG.rotation.x = 0.4;
  const t12 = c.ancre(P.thorax, [-0.032, P.yT(12), -P.dosT(P.yT(12)) - 0.006]), epD = c.ancre(P.thorax, [-0.185, 0.315, 0.1]);
  c.prise(pr, 'G', { ancre: epD, partie: 'paume', paume: [0.46, -0.2, -0.87], doigts: [-0.86, 0.18, 0.48], pose: 'berceau', plie: 0.5, coude: [1.24, -0.19, 0.27] });
  c.prise(pr, 'D', { ancre: t12, partie: 'hypo', paume: [0.26, 0.1, 0.96], doigts: [-0.75, -0.57, -0.34], pose: 'plat', coude: [1.51, -0.2, 0.61] });
  c.regard(pr, t12);
  P.vert.forEach((v) => { if (v) v.visible = true; }); activerVert(P, 12);
  c.etiq(c.ancre(P.thorax, [-0.07, P.yT(12) - 0.03, -0.17]), 'hypothénar : transverse opposée de T12');
  c.etiq(c.ancre(P.thorax, [-0.2, 0.42, 0.1]), 'main externe sur l\'épaule opposée');
  const flInc = fleche(P.tronc, arc([0, 0.1, -0.02], 0.62, 104, 76, 'xy'), { r: 0.006 }), flRot = fleche(P.thorax, arc([0, 0.12, 0], 0.2, 290, 250, 'xz'), { r: 0.006 });
  return { cam: [-0.35, 1.85, -1.3], cible: [0.66, 1.2, -0.02], maj(p) {
    const ext = onde(p, 0.12, 0.75, 0.92), inc = p < 0.25 ? 0 : onde(p - 0.25, 0.12, 0.5, 0.67), rot = p < 0.5 ? 0 : onde(p - 0.5, 0.12, 0.25, 0.42);
    P.thorax.rotation.set(-rad(9 * ext), rad(14 * rot), -rad(9 * inc));
    // le praticien se redresse et s'écarte pendant l'inclinaison : les têtes ne se touchent pas
    pr.thorax.rotation.x = 0.055 - 0.12 * inc; pr.g.position.x = 0.82 + 0.035 * inc;
    opa(flInc, inc * (p < 0.55 ? 1 : 0.3)); opa(flRot, rot);
  } };
};

/* Coude, poignet (glissements), bassin, genou, cheville et pied, lombaires : scènes de anim3d-suite.js, chargées à la première demande. */
const SUITE = 'co-circum co-flex-ext co-tr-post co-tr-ant co-mio po-rui po-rc-glis po-rc-circ po-mc-glis '
  + 'ba-circ-iliaque ba-circ-berceau ba-cuillere-long ba-cuillere-col ba-triple-flex ba-grand-levier ba-circ-pv ba-rot-pv ba-si-pv ba-si-dd ba-si-pompage ba-si-volant '
  + 'ge-tire-fesse ge-essorage ge-patella ge-fibula ge-ft-pv '
  + 'ch-tfi ch-tt-gliss ch-tt-decoapt ch-tire-botte ch-triangle ch-tt-pv ch-sous-tal ch-talo-nav ch-chopart-global ch-nav-pv ch-cub-pv ch-cuneo-1 ch-cuneo-3 ch-lisfranc-m1 ch-lisfranc-global ch-inter-meta '
  + 'lo-rolling lo-circ-hanche lo-psoas lo-etir-long lo-etir-trans lo-flexion-dl lo-flex-ext-dl lo-incl-dl lo-assis';
const DE_LA_SUITE = new Set(SUITE.split(' '));
let promesseSuite;
function chargerSuite() {
  if (!promesseSuite) promesseSuite = Promise.all([charger(), import('./anim3d-suite.js?v=b0d6f161'), chargerEpaule(), chargerJambes()])
    .then(([, m]) => {
      if (!modeleEpaule) throw Error('Maillage absent');
      Object.assign(D, m.default({ T, M, V3, PI, PI2, H, rad, clamp, seg, doux, S, grp, maille, ell, fuseau, tourGeo, osEntre, arc, fleche, opa, orienter, orienterMain, monde, ik, phase, transfert, arcTemps, tours, fenetre, ombresDesMains }));
    }).catch((e) => { promesseSuite = null; throw e; });
  return promesseSuite;
}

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
    if (v.transition) {
      const t = v.transition, k = phase(now, t.debut, t.debut + 540);
      v.cible.lerpVectors(t.de, t.vers, k);
      v.r = t.r + k * (t.fin - t.r);
      v.az = t.az + k * t.angle;
      v.el2 = t.el + k * (v.depart[1] - t.el);
      placerCam(v);
      if (k >= 1) v.transition = null; else encore = true;
      v.sale = true;
    }
    if (v.lecture || v.sale) { dessiner(v); v.sale = false; }
  }
  if (encore) relancer();
}
function dessiner(v) {
  try { v.maj(v.p); } catch (e) { /* une erreur de pose ne doit pas bloquer la page */ }
  v.scene.updateMatrixWorld(true); FOYER.value.set(0, 0, 0, 1e3);
  try { v.bras.forEach((b) => b()); } catch (e) { /* idem */ }
  const r = moteur();
  if (r.__l !== v.l || r.__h !== v.h) { r.setSize(v.l, v.h, false); r.__l = v.l; r.__h = v.h; }
  r.render(v.scene, v.cam);
  v.ctx.clearRect(0, 0, v.l, v.h); v.ctx.drawImage(r.domElement, 0, 0, v.l, v.h);
  const w = new T.Vector3(), L = v.cadre.clientWidth, Hh = v.cadre.clientHeight;
  v.etiq.forEach((e) => {
    e.obj.getWorldPosition(w); w.project(v.cam);
    const vis = w.z < 1 && Math.abs(w.x) < 1.05 && Math.abs(w.y) < 1.05;
    e.s.style.display = vis ? '' : 'none';
    if (vis) e.s.style.transform = 'translate(' + Math.round((w.x + 1) / 2 * L) + 'px,' + Math.round((1 - w.y) / 2 * Hh) + 'px) translate(-50%,-50%)';
  });
  if (v.curseur) v.curseur.value = Math.round(1000 * v.p);
  const et = v.etapes.find((x) => v.p >= x[0] && (v.p < x[1] || x[1] === 1)) || v.etapes[0];
  if (et && v.leg.textContent !== et[2]) {
    v.leg.textContent = et[2];
    if (v.curseur) {
      v.curseur.setAttribute('aria-valuetext', et[2]);
      v.numero.textContent = (v.etapes.indexOf(et) + 1) + ' / ' + v.etapes.length;
    }
  }
}
function fermer(v) {
  VUES.delete(v);
  if (v.obs) v.obs.disconnect();
  if (v.ro) v.ro.disconnect();
  v.scene.traverse((o) => { if (o.geometry && o.geometry !== SPH) o.geometry.dispose(); if (o.isLight && o.shadow) o.shadow.dispose(); if (o.userData.mat) o.userData.mat.dispose(); if (o.material?.isShadowMaterial) o.material.dispose(); });
}
function placerCam(v) {
  const c = v.cible, r = v.r;
  v.cam.position.set(c.x + r * Math.cos(v.el2) * Math.sin(v.az), c.y + r * Math.sin(v.el2), c.z + r * Math.cos(v.el2) * Math.cos(v.az));
  v.cam.lookAt(c);
}
async function monter(el, id, o) {
  o = o || {};
  if (!D[id] && !DE_LA_SUITE.has(id)) return null;
  const jeton = String(Math.random()).slice(2);
  el.dataset.jeton = jeton;
  el.innerHTML = '<p class="anim-titre">Animation 3D · glisser pour tourner autour</p><div class="v3d-cadre"><canvas class="v3d" role="img" aria-label="Animation en trois dimensions de la technique"></canvas><div class="v3d-calque" aria-hidden="true"></div><p class="v3d-attente">Préparation de la 3D…</p></div>'
    + '<div class="anim-bas"><p class="anim-leg"></p><div class="anim-btns"><button type="button" data-a="lecture" aria-pressed="false">Pause</button><button type="button" data-a="lent" aria-pressed="false">Ralenti</button><button type="button" data-a="vue">Recentrer</button>' + (o.basculer ? '<button type="button" data-a="schema">Schéma 2D</button>' : '') + '</div></div>';
  if (o.basculer) el.querySelector('[data-a="schema"]').onclick = o.basculer;
  try { await Promise.all([charger(), DE_LA_SUITE.has(id) ? chargerSuite() : /^e[1p]-/.test(id) && chargerEpaule()]); } catch (e) { if (el.dataset.jeton === jeton && o.repli) o.repli(); return null; }
  if (el.dataset.jeton !== jeton || !el.isConnected) return null;
  const scene = new T.Scene();
  const v = { el, jeton, scene, etiq: [], bras: [], p: 0.3, p0: 0.3, t0: 0, vitesse: 1, lecture: true, visible: true, sale: true, l: 0, h: 0 };
  v.cadre = el.querySelector('.v3d-cadre'); v.canvas = el.querySelector('.v3d'); v.ctx = v.canvas.getContext('2d'); v.leg = el.querySelector('.anim-leg');
  const calque = el.querySelector('.v3d-calque'), prises = [], regards = [], peaux = [], patients = [];
  const c = {
    scene, prises, peaux, regards,
    table: (x) => table(scene, x),
    patient: (pose, x) => {
      x = x || {};
      const P = corps(scene, { role: 'patient', rachis: x.rachis, epaule: x.epaule, entier: x.entier });
      if (P.detail) peaux.push(anatomie(scene, P));
      patients.push(P);
      placer(P, pose, x);
      if (pose === 'dd' || pose === 'pv') poseCouche(P, pose); else assis(P, x);
      scene.updateMatrixWorld(true);
      return P;
    },
    praticien: (x) => {
      const P = praticien(scene, x);
      if (P.detail) peaux.push(anatomie(scene, P));
      scene.updateMatrixWorld(true);
      return P;
    },
    ancre: (parent, pos) => grp(parent, pos),
    prise: (pr, cote, spec) => { prises.push({ pr, cote, spec }); },
    regard: (pr, obj) => { regards.push({ pr, obj }); },
    etiq: (obj, texte) => { const s = document.createElement('span'); s.className = 'l3d'; s.textContent = texte; s.__ancre = obj; calque.append(s); v.etiq.push({ obj, s }); return s; }
  };
  v.c = c;
  v.bras.push(() => {
    prises.forEach((x) => resoudre(x.pr, x.cote, x.spec));
    regards.forEach((x) => regarder(x.pr, x.obj));
    if (peaux.length) {
      scene.updateMatrixWorld(true);
      // Un nombre entier de respirations par cycle évite un saut à la reprise.
      const souffle = S(v.p, Math.max(1, Math.round(v.cycle / 4400)));
      peaux.forEach((maj) => maj(souffle));
    }
    patients.forEach((P) => P.suivis?.forEach((f) => f()));
  });
  let def;
  try { def = D[id](c); if (def.init) def.init(); decor(scene, V3(def.cible), !!def.detail, c.sol); } catch (e) { fermer(v); if (o.repli) o.repli(); return null; }
  v.def = def; v.maj = def.maj; v.cible = V3(def.cible);
  const d = V3(def.cam).sub(v.cible);
  v.r = d.length(); v.el2 = Math.asin(d.y / d.length()); v.az = Math.atan2(d.x, d.z); v.depart = [v.az, v.el2];
  v.cam = new T.PerspectiveCamera(36, 1.6, 0.02, 30); placerCam(v);
  const ref = window.TOG_ANIM && window.TOG_ANIM.legendes ? window.TOG_ANIM.legendes(id) : null;
  v.etapes = def.etapes || (ref && ref.etapes) || [[0, 1, '']]; v.cycle = def.cycle || (ref && ref.cycle) || 5000;
  el.querySelector('.v3d-attente').remove();
  // taille du canevas : suit la largeur du cadre
  const dim = () => { const dpr = clamp(window.devicePixelRatio || 1, def.detail ? 1.35 : 1, 2), L = v.cadre.clientWidth, Hh = v.cadre.clientHeight; if (!L || !Hh) return; v.l = Math.round(L * dpr); v.h = Math.round(Hh * dpr); v.canvas.width = v.l; v.canvas.height = v.h; v.cam.aspect = L / Hh; v.cam.updateProjectionMatrix(); v.sale = true; relancer(); };
  if ('ResizeObserver' in window) { v.ro = new ResizeObserver(dim); v.ro.observe(v.cadre); }
  dim();
  if ('IntersectionObserver' in window) { v.obs = new IntersectionObserver((x) => { if (!el.isConnected || el.dataset.jeton !== jeton) { fermer(v); return; } v.visible = x[0].isIntersecting; if (v.visible) { v.t0 = performance.now(); v.p0 = v.p; v.sale = true; relancer(); } }); v.obs.observe(el); }
  // caméra : glisser (horizontalement au doigt, dans tous les sens à la souris)
  let x0 = 0, y0 = 0, tire = false;
  v.canvas.addEventListener('pointerdown', (e) => { v.transition = null; tire = true; x0 = e.clientX; y0 = e.clientY; try { v.canvas.setPointerCapture(e.pointerId); } catch (x) {} });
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
  const initiale = v.r;
  let detail = false;
  function recentrer() {
    const vers = V3(detail ? def.detail : def.cible), fin = detail ? initiale * 0.54 : initiale;
    if (def.detail && !reduit) {
      const angle = v.depart[0] - v.az;
      v.transition = { debut: performance.now(), de: v.cible.clone(), vers, r: v.r, fin,
        az: v.az, el: v.el2, angle: Math.atan2(Math.sin(angle), Math.cos(angle)) };
    } else {
      [v.az, v.el2] = v.depart;
      v.cible.copy(vers); v.r = fin; placerCam(v);
    }
    v.sale = true; relancer();
  }
  el.querySelector('[data-a="vue"]').onclick = recentrer;
  if (def.detail) {
    // Le gros plan garde le temps du geste. Déplacer le curseur arrête la lecture sur la prise choisie.
    v.p0 = v.p = 0;
    el.querySelector('.anim-titre').innerHTML = '<b>Animation 3D</b><span>Glisser pour tourner</span>';
    el.querySelector('.anim-bas').insertAdjacentHTML('beforebegin',
      '<div class="v3d-temps"><span aria-hidden="true"></span><input type="range" aria-label="Déroulement du geste" min="0" max="1000" value="0"></div>');
    v.curseur = el.querySelector('.v3d-temps input'); v.numero = el.querySelector('.v3d-temps span');
    v.curseur.oninput = () => { v.lecture = false; v.p0 = v.p = Number(v.curseur.value) / 1000; majBouton(); v.sale = true; relancer(); };
    const zoom = document.createElement('button');
    zoom.type = 'button'; zoom.dataset.a = 'detail'; zoom.textContent = 'Gros plan'; zoom.setAttribute('aria-pressed', 'false');
    zoom.onclick = () => { detail = !detail; zoom.setAttribute('aria-pressed', String(detail)); recentrer(); };
    bR.after(zoom);
  }
  VUES.add(v);
  v.t0 = performance.now();
  relancer();
  return v;
}
window.TOG_3D = { existe: (id) => !!D[id] || DE_LA_SUITE.has(id), possible: webgl, monter, ids: () => [...new Set([...Object.keys(D), ...DE_LA_SUITE])] };
})();
