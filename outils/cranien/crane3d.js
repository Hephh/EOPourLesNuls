/* =====================================================================
   Ostéopathie crânienne : crâne en 3D (module ES, chargé à la demande).
   Modèle : BodyParts3D (© 2008 DBCLS, CC BY-SA 2.1 JP), maillages simplifiés, dans crane.bin :
   "CRN1" + longueur (uint32) + JSON { min, max, os: [{ k, nom, nv, nt, p, i, a }] }, puis par os :
   positions quantifiées (uint16 × 3), indices (uint16), attributs (uint8 × 2 : os voisin ou 255, poids de la suture).
   Repère en mm : x vers la gauche du sujet (os droits en x < 0), y vers le haut, z vers l'avant.
   Repères craniométriques calculés sur ces maillages et vérifiés sur images agrandies (14/12/2026).
   Animation MRP : rotations rigides amplifiées autour des axes du cours (schéma, pas une mesure).
   ===================================================================== */
const URL_THREE = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export const REPERES = {
  bregma: [-1.05, 67.81, 29.11], lambda: [-2.16, 25.08, -82.38], nasion: [-0.22, -22.07, 87.87], vertex: [-1.09, 75.9, -4.12],
  basion: [-2.57, -62.96, -1.38], opisthion: [-2.99, -68.78, -37.27], inion: [-0.49, -4.7, -92.14],
  ssb: [-0.08, -44.03, 16.24], "ssb-haut": [-0.08, -40.52, 11.25], selle: [0.07, -32.81, 23.83],
  "clinoide-ant-d": [-12.83, -23.8, 26.62], "clinoide-ant-g": [12.97, -23.8, 26.57],
  "asterion-d": [-54.91, -35.49, -42.85], "asterion-g": [54.43, -35.22, -42.43],
  "pterion-d": [-51.53, -9.53, 39.64], "pterion-g": [50.42, -8.31, 40.89],
  "pop-d": [-41.27, -3.45, -76.87], "pop-g": [38.62, -3.87, -78.24],
  "pfp-d": [-37.67, 54.91, 32.44], "pfp-g": [34.62, 54.91, 32.91],
  "csm-d": [-45.43, -60.46, -35.67], "csm-g": [44.45, -61.52, -35.77],
  "jugulaire-d": [-37.83, -59.21, -5.4], "jugulaire-g": [38.22, -59.21, -7.48],
  "ss-d": [-45.52, -37.95, 39.64], "ss-g": [43.76, -39.58, 39.64],
  "apex-d": [-11.27, -44.59, 10.96], "apex-g": [11.25, -44.94, 11.24],
  "jug-temporal-d": [-38.3, -59.16, -5.68], "jug-temporal-g": [37.7, -58.81, -7.49],
  "mastoide-d": [-53.33, -63.51, -7.98], "mastoide-g": [52.9, -63.48, -8.29],
  "cae-d": [-58.34, -48.37, 4.31], "cae-g": [58.39, -48.37, 4.32],
  "fente-d": [-19.7, -23.9, 43.0], "fente-g": [19.7, -23.9, 43.1],
};
/* nom, et « f » si le nom est féminin (accord de droit / gauche) */
const NOMS_REP = {
  bregma: ["Bregma"], lambda: ["Lambda"], nasion: ["Nasion"], vertex: ["Vertex"], basion: ["Basion"], opisthion: ["Opisthion"], inion: ["Inion"],
  ssb: ["SSB"], "ssb-haut": ["Bord supérieur de la SSB"], selle: ["Selle turcique"], "clinoide-ant": ["Clinoïde antérieure", "f"], asterion: ["Astérion"],
  pterion: ["Ptérion"], pop: ["POP"], pfp: ["PFP"], csm: ["Pivot CSM"], jugulaire: ["Apophyse jugulaire", "f"], ss: ["Point SS"], apex: ["Apex pétreux"],
  "jug-temporal": ["Surface jugulaire", "f"], mastoide: ["Mastoïde", "f"], cae: ["Conduit auditif externe"], fente: ["Fente sphénoïdale", "f"],
};
export const nomRepere = (k) => {
  const m = /^(.*?)-(d|g)$/.exec(k), n = NOMS_REP[m ? m[1] : k];
  if (!n) return k;
  return m ? n[0] + (m[2] === "d" ? " droit" : " gauche") + (n[1] ? "e" : "") : n[0];
};
/* os qui porte le repère (il suit l'os pendant l'animation) */
const PORTEUR = { lambda: "occipital", basion: "occipital", opisthion: "occipital", inion: "occipital", "ssb-haut": "occipital", selle: "sphenoide" };
for (const s of ["d", "g"]) {
  Object.assign(PORTEUR, { ["clinoide-ant-" + s]: "sphenoide", ["fente-" + s]: "sphenoide", ["jugulaire-" + s]: "occipital",
    ["pop-" + s]: "parietal-" + s, ["pfp-" + s]: "parietal-" + s });
  for (const k of ["csm", "ss", "apex", "jug-temporal", "mastoide", "cae"]) PORTEUR[k + "-" + s] = "temporal-" + s;
}
export const CRANE = ["occipital", "sphenoide", "temporal-d", "temporal-g", "parietal-d", "parietal-g", "frontal", "ethmoide"];
export const NOMS_OS = { occipital: "Occiput", sphenoide: "Sphénoïde", "temporal-d": "Temporal droit", "temporal-g": "Temporal gauche",
  "parietal-d": "Pariétal droit", "parietal-g": "Pariétal gauche", frontal: "Frontal", ethmoide: "Ethmoïde", vomer: "Vomer",
  "zygomatique-d": "Zygomatique (malaire) droit", "zygomatique-g": "Zygomatique (malaire) gauche", "maxillaire-d": "Maxillaire droit",
  "maxillaire-g": "Maxillaire gauche", "nasal-d": "Os nasal droit", "nasal-g": "Os nasal gauche", "lacrymal-d": "Lacrymal droit",
  "lacrymal-g": "Lacrymal gauche", "palatin-d": "Palatin droit", "palatin-g": "Palatin gauche", "cornet-d": "Cornet inférieur droit",
  "cornet-g": "Cornet inférieur gauche", mandibule: "Mandibule" };

/* axes du cours : extrémités en mm (les axes pairs ont deux segments) */
const R = REPERES;
const prolonger = (a, b, k) => [a.map((v, i) => v - (b[i] - v) * k), b.map((v, i) => v + (b[i] - v) * k)];
const Z_OCC = (R["jugulaire-d"][2] + R["jugulaire-g"][2]) / 2;
export const AXES = {
  occ: { nom: "Occiput : flexion/extension", seg: [[[-70, R["ssb-haut"][1], Z_OCC], [70, R["ssb-haut"][1], Z_OCC]]], c: "--ax-occ" },
  sph: { nom: "Sphénoïde : flexion/extension", seg: [[[-70, -34, 26.6], [70, -34, 26.6]]], c: "--ax-sph" },
  tmp: { nom: "Temporal : RE/RI", seg: [prolonger(R["jug-temporal-d"], R["apex-d"], 0.35), prolonger(R["jug-temporal-g"], R["apex-g"], 0.35)], c: "--ax-tmp" },
  ra: { nom: "Temporal : RA/RP", seg: [prolonger(R["cae-d"], R["cae-g"], 0.15)], c: "--ax-ra" },
  par: { nom: "Pariétal : RE/RI", seg: [prolonger(R["pop-d"], R["pfp-d"], 0.12), prolonger(R["pop-g"], R["pfp-g"], 0.12)], c: "--ax-par" },
};

/* sutures : nom selon la paire d'os, et, pour trois paires, selon la portion (position du sommet sur le crâne).
   Occiput / temporal : autour de l'apophyse jugulaire = pétro-jugulaire ; vers l'apex du rocher = pétro-basilaire ; vers l'astérion = occipito-mastoïdienne.
   Sphénoïde / temporal : partie médiale (rocher, |x| < 30 mm) = sphéno-pétreuse ; partie latérale = sphéno-squameuse.
   Pariétal / temporal : en arrière de l'incisure pariétale (z < astérion + 15 mm) = pariéto-mastoïdienne ; devant = pariéto-squameuse. */
export const SUTURES = { ssb: "SSB", lambdoide: "Suture lambdoïde", om: "Suture occipito-mastoïdienne", pj: "Suture pétro-jugulaire", pb: "Suture pétro-basilaire",
  ssq: "Suture sphéno-squameuse", sp: "Suture sphéno-pétreuse", psq: "Suture pariéto-squameuse", pm: "Suture pariéto-mastoïdienne", cor: "Suture coronale",
  sag: "Suture sagittale", fs: "Suture fronto-sphénoïdale", spa: "Suture sphéno-pariétale", fe: "Suture fronto-ethmoïdale", se: "Suture sphéno-ethmoïdale",
  fz: "Suture fronto-zygomatique", sz: "Suture sphéno-zygomatique", tz: "Suture temporo-zygomatique", fn: "Suture fronto-nasale", fm: "Suture fronto-maxillaire" };
const ID_SUT = Object.keys(SUTURES);
const PAIRE_SUT = { "occipital|sphenoide": ["ssb"], "occipital|parietal": ["lambdoide"], "occipital|temporal": ["om", "pj", "pb"], "sphenoide|temporal": ["ssq", "sp"],
  "parietal|temporal": ["psq", "pm"], "frontal|parietal": ["cor"], "parietal|parietal": ["sag"], "frontal|sphenoide": ["fs"], "parietal|sphenoide": ["spa"],
  "ethmoide|frontal": ["fe"], "ethmoide|sphenoide": ["se"], "frontal|zygomatique": ["fz"], "sphenoide|zygomatique": ["sz"], "temporal|zygomatique": ["tz"],
  "frontal|nasal": ["fn"], "frontal|maxillaire": ["fm"] };
const baseOs = (k) => k.replace(/-(d|g)$/, "");
const clePaire = (a, b) => [baseOs(a), baseOs(b)].sort().join("|");
export const sousSutures = (a, b) => PAIRE_SUT[clePaire(a, b)] || [];
function classer(a, b, x, y, z) {
  const l = sousSutures(a, b);
  if (l.length < 2) return l[0] || null;
  const c = x < 0 ? "d" : "g", d3 = (p) => [x - p[0], y - p[1], z - p[2]], pr = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  if (l[0] === "om") {
    const J = REPERES["jugulaire-" + c], v = d3(J);
    if (Math.hypot(...v) < 9) return "pj";
    const A = REPERES["apex-" + c], S = REPERES["asterion-" + c], ua = d3(J).map((_, i) => A[i] - J[i]), us = ua.map((_, i) => S[i] - J[i]);
    return pr(v, ua) / Math.hypot(...ua) > pr(v, us) / Math.hypot(...us) ? "pb" : "om";
  }
  if (l[0] === "ssq") return Math.abs(x) < 30 ? "sp" : "ssq";
  return z < REPERES["asterion-" + c][2] + 15 ? "pm" : "psq";
}
export const nomSuture = (id) => SUTURES[id] || "";
export const NB_COUL_SUT = 6;
/* portions de suture d'une liste [os, os, portion?], dans l'ordre de la légende (couleur i = --sut-(i+1)) */
export function ordreSutures(l) {
  const o = [];
  for (const [a, b, id] of l || []) for (const x of id ? [id] : sousSutures(a, b)) if (!o.includes(x)) o.push(x);
  return o;
}

/* mouvement de chaque os en inspir MRP (s = +1) : pivot, axe, angle en degrés (amplifié) */
const sous = (a, b) => a.map((v, i) => v - b[i]);
const MRP = {
  sphenoide: { p: [0, -34, 26.6], u: [1, 0, 0], a: 8 },
  occipital: { p: [0, R["ssb-haut"][1], Z_OCC], u: [1, 0, 0], a: -4 },
  "temporal-d": { p: R["jug-temporal-d"], u: sous(R["apex-d"], R["jug-temporal-d"]), a: 6 },
  "temporal-g": { p: R["jug-temporal-g"], u: sous(R["apex-g"], R["jug-temporal-g"]), a: -6 },
  "parietal-d": { p: R["pop-d"], u: sous(R["pfp-d"], R["pop-d"]), a: -3 },
  "parietal-g": { p: R["pop-g"], u: sous(R["pfp-g"], R["pop-g"]), a: 3 },
};

/* vues de dessus et endocrâne : caméra un peu en arrière, pour avoir le front en haut de l'écran (comme dans les atlas) */
const VUES = { face: [0, 0, 1], "lat-d": [-1, 0.08, 0.02], "lat-g": [1, 0.08, 0.02], dos: [0, 0.05, -1], haut: [0, 1, -0.03], bas: [0, -1, 0.02],
  "34": [-0.78, 0.4, 0.6], endo: [0, 1, -0.12] };
export const NOMS_VUES = [["face", "Face"], ["lat-d", "Profil droit"], ["lat-g", "Profil gauche"], ["dos", "Arrière"], ["haut", "Dessus"], ["bas", "Dessous"], ["endo", "Endocrâne"]];

let promesseThree = null;
export function webglPossible() {
  try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; }
}

/* ---------------------------------------------------------------------
   creerCrane(hote, { bin }) → visualiseur. Une seule instance par page :
   son élément (v.el) passe d'un conteneur à l'autre (onglet 3D, jeux).
   --------------------------------------------------------------------- */
export async function creerCrane(hote, opts = {}) {
  if (!webglPossible()) throw new Error("webgl");
  promesseThree = promesseThree || import(URL_THREE);
  const [T, donnees] = await Promise.all([promesseThree, fetch(opts.bin || "cranien/crane.bin?v=1").then((r) => { if (!r.ok) throw new Error("bin"); return r.arrayBuffer(); })]);

  /* ----- DOM ----- */
  const el = document.createElement("div");
  el.className = "c3";
  el.innerHTML = `<canvas aria-label="Crâne en 3D : faire glisser pour tourner, pincer ou molette pour zoomer, toucher un os ou un point pour son nom" role="img"></canvas><div class="c3-labs" aria-hidden="true"></div><p class="c3-aide">Glisser pour tourner · pincer pour zoomer · toucher un os</p><div class="c3-phase" hidden></div><p class="c3-info" aria-live="polite" hidden></p><div class="c3-survol" hidden></div>`;
  hote.append(el);
  const cv = el.querySelector("canvas"), labs = el.querySelector(".c3-labs"), info = el.querySelector(".c3-info"), aide = el.querySelector(".c3-aide"), phaseEl = el.querySelector(".c3-phase"), survol = el.querySelector(".c3-survol");

  const rendu = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "low-power" });
  rendu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  rendu.setClearColor(0x000000, 0);
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(30, 1, 5, 3000);
  scene.add(cam);
  // lumière d'ambiance faible, lumière principale venue d'en haut à gauche, contre-jour doux : le relief de l'os se lit (sinon aspect « gonflé »)
  const hemi = new T.HemisphereLight(0xfffaf0, 0x4a4038, 0.6); scene.add(hemi);
  // lumières attachées à la caméra, cible comprise (sinon elles éclairent dans l'axe de la vue et aplatissent tout)
  const lum = new T.DirectionalLight(0xffffff, 2.8); lum.position.set(-0.7, 0.9, 0.3); cam.add(lum, lum.target); lum.target.position.set(0, 0, -1);
  const lum2 = new T.DirectionalLight(0xdfe8ff, 0.6); lum2.position.set(0.9, -0.3, 0.2); cam.add(lum2, lum2.target); lum2.target.position.set(0, 0, -1);

  /* ----- maillages ----- */
  // matériau de l'os : bords assombris selon l'angle de vue, pour lire les volumes et les creux
  const matOs = () => {
    const mt = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, side: T.DoubleSide });
    mt.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace("#include <dithering_fragment>",
        "#include <dithering_fragment>\n  float bordOs = abs(dot(normalize(normal), normalize(vViewPosition)));\n  gl_FragColor.rgb *= mix(0.5, 1.0, smoothstep(0.0, 0.55, bordOs));");
    };
    return mt;
  };
  const dv = new DataView(donnees), lj = dv.getUint32(4, true);
  const H = JSON.parse(new TextDecoder().decode(new Uint8Array(donnees, 8, lj))), base = 8 + lj, mn = H.min, mx = H.max;
  const os = {}, groupe = new T.Group(); scene.add(groupe);
  H.os.forEach((o, idx) => {
    const q = new Uint16Array(donnees, base + o.p, o.nv * 3), pos = new Float32Array(o.nv * 3);
    for (let i = 0; i < o.nv * 3; i++) { const a = i % 3; pos[i] = mn[a] + q[i] / 65535 * (mx[a] - mn[a]); }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.setIndex(new T.BufferAttribute(new Uint16Array(donnees, base + o.i, o.nt * 3).slice(), 1));
    g.computeVertexNormals(); g.computeBoundingSphere();
    g.setAttribute("color", new T.BufferAttribute(new Float32Array(o.nv * 3), 3));
    const m = new T.Mesh(g, matOs());
    m.name = o.k; m.matrixAutoUpdate = false;
    groupe.add(m);
    os[o.k] = { m, idx, at: new Uint8Array(donnees, base + o.a, o.nv * 2), nv: o.nv };
  });
  const parIdx = Object.fromEntries(Object.entries(os).map(([k, v]) => [v.idx, k]));
  for (const [k, o] of Object.entries(os)) {
    const P = o.m.geometry.attributes.position.array;
    o.su = new Uint8Array(o.nv).fill(255);
    for (let v = 0; v < o.nv; v++) {
      const vo = o.at[v * 2];
      if (vo === 255 || !parIdx[vo]) continue;
      const id = classer(k, parIdx[vo], P[v * 3], P[v * 3 + 1], P[v * 3 + 2]);
      if (id) o.su[v] = ID_SUT.indexOf(id);
    }
  }

  /* creux et reliefs : ombrage des creux calculé sur le maillage (sommets voisins au-dessus du plan tangent = creux), pour lire le relief */
  for (const o of Object.values(os)) {
    const g = o.m.geometry, P = g.attributes.position.array, Nm = g.attributes.normal.array, ix = g.index.array;
    const som = new Float32Array(o.nv * 3), nb = new Uint16Array(o.nv), lg = new Float32Array(o.nv);
    for (let i = 0; i < ix.length; i += 3) for (const [u, v] of [[ix[i], ix[i + 1]], [ix[i + 1], ix[i + 2]], [ix[i + 2], ix[i]]]) for (const [a, b] of [[u, v], [v, u]]) {
      som[a * 3] += P[b * 3]; som[a * 3 + 1] += P[b * 3 + 1]; som[a * 3 + 2] += P[b * 3 + 2]; nb[a]++;
      lg[a] += Math.hypot(P[b * 3] - P[a * 3], P[b * 3 + 1] - P[a * 3 + 1], P[b * 3 + 2] - P[a * 3 + 2]);
    }
    const cav = new Float32Array(o.nv);
    for (let v = 0; v < o.nv; v++) {
      if (!nb[v]) continue;
      const dx = som[v * 3] / nb[v] - P[v * 3], dy = som[v * 3 + 1] / nb[v] - P[v * 3 + 1], dz = som[v * 3 + 2] / nb[v] - P[v * 3 + 2];
      cav[v] = (dx * Nm[v * 3] + dy * Nm[v * 3 + 1] + dz * Nm[v * 3 + 2]) / (lg[v] / nb[v] || 1);
    }
    // lissage (une passe), puis facteur de luminosité : creux assombris, arêtes légèrement éclaircies
    const lis = new Float32Array(o.nv), cnt = new Uint16Array(o.nv);
    for (let i = 0; i < ix.length; i += 3) for (const [a, b] of [[ix[i], ix[i + 1]], [ix[i + 1], ix[i]], [ix[i + 1], ix[i + 2]], [ix[i + 2], ix[i + 1]], [ix[i + 2], ix[i]], [ix[i], ix[i + 2]]]) { lis[a] += cav[b]; cnt[a]++; }
    o.cav = new Float32Array(o.nv);
    for (let v = 0; v < o.nv; v++) {
      const c = (cav[v] + (cnt[v] ? lis[v] / cnt[v] : 0)) / 2;
      o.cav[v] = Math.min(1.06, Math.max(0.58, 1 - 1.6 * c));
    }
  }

  /* ----- état ----- */
  const E = { face: false, seul: null, sutures: false, paires: [], pts: [], etiq: true, axes: [], s: 0, anim: false, coupe: null, sel: null, marques: [] };
  const plan = new T.Plane(new T.Vector3(0, -1, 0), 0);
  const visible = (k) => (E.seul ? E.seul.includes(k) : (E.face || CRANE.includes(k)));

  let couleurs = {};
  const lireCouleurs = () => {
    const cs = getComputedStyle(document.documentElement), c = (n, d) => new T.Color((cs.getPropertyValue(n) || "").trim() || d);
    couleurs = { occipital: c("--os-occipital", "#7f9bd6"), sphenoide: c("--os-sphenoide", "#e0b25a"), temporal: c("--os-temporal", "#6fbf98"),
      parietal: c("--os-parietal", "#c4b2e6"), frontal: c("--os-frontal", "#e8cfb0"), ethmoide: c("--os-ethmoide", "#e39a8f"), face: c("--os-face", "#e6dfd2"),
      suture: c("--os-suture", "#5b2a22"), sel: c("--os-sel", "#d0312d"),
      sut: Array.from({ length: NB_COUL_SUT }, (_, i) => c("--sut-" + (i + 1), "#d0312d")), point: c("--os-point", "#1f5fd1"), ok: c("--ok", "#1e8e3e"), ko: c("--ko", "#d0312d") };
    for (const [k, a] of Object.entries(AXES)) a.col = c(a.c, "#333");
    if (matsSut) { matsSut.coul.forEach((m, i) => m.color.copy(couleurs.sut[i])); matsSut.fin.color.copy(couleurs.suture); }
  };
  const coulOs = (k) => couleurs[k.replace(/-(d|g)$/, "")] || couleurs.face;
  const tmp = new T.Color(), os0 = new T.Color();
  /* style « planche » : papier, trait d'encre (contour et arêtes), ombres en aplats, sutures de la technique en rouge */
  const PAPIER = new T.Color("#fbf8f1"), ENCRE = new T.Color("#2b2723"), ROUGE = new T.Color("#c0281f");
  /* sutures choisies : [os, os, portion?] ; une couleur par portion, dans l'ordre de la légende */
  function selection() {
    const coul = new Map(), paires = new Set(), ordre = [];
    for (const [a, b, id] of E.paires) {
      paires.add(a + "|" + b); paires.add(b + "|" + a);
      for (const s of id ? [id] : sousSutures(a, b)) {
        if (!ordre.includes(s)) ordre.push(s);
        const c = couleurs.sut[ordre.indexOf(s) % NB_COUL_SUT];
        coul.set(a + "|" + b + "|" + s, c); coul.set(b + "|" + a + "|" + s, c);
      }
    }
    return { coul, paires, ordre };
  }
  const net = (w, a, b) => Math.min(1, Math.max(0, (w - a) / (b - a)));
  function peindre() {
    const { coul, ordre } = selection();
    for (const [k, o] of Object.entries(os)) {
      // sutures colorées : os ramenés vers l'ivoire, pour qu'aucune suture ne se confonde avec la teinte d'un os
      const base0 = E.gravure ? PAPIER : ordre.length ? os0.copy(coulOs(k)).lerp(couleurs.face, 0.7) : coulOs(k), col = o.m.geometry.attributes.color.array;
      for (let v = 0; v < o.nv; v++) {
        tmp.copy(base0);
        const vo = o.at[v * 2], w = o.at[v * 2 + 1] / 255;
        if (vo !== 255 && !E.gravure) {   // léger halo de la couleur de la suture, sous le trait net
          const c = visible(parIdx[vo]) && coul.get(k + "|" + parIdx[vo] + "|" + ID_SUT[o.su[v]]);
          if (c) tmp.lerp(c, 0.3 * net(w, 0.35, 0.7));
        }
        if (E.sel && (E.sel === k || (Array.isArray(E.sel) && E.sel.includes(k)))) tmp.lerp(couleurs.sel, 0.22);
        if (!E.gravure) tmp.multiplyScalar(o.cav[v]);
        col[v * 3] = tmp.r; col[v * 3 + 1] = tmp.g; col[v * 3 + 2] = tmp.b;
      }
      o.m.geometry.attributes.color.needsUpdate = true;
      o.m.visible = visible(k);
    }
    /* traits des sutures : couleur de la légende pour celles de la technique, trait fin pour les autres (« Sutures »), rouge et encre en planche */
    for (const [cle, r] of Object.entries(rubans)) {
      const [a, v] = cle.split("|"), c = coul.get(cle), i = c ? ordre.indexOf(cle.split("|")[2]) % NB_COUL_SUT : -1;
      r.visible = visible(a) && visible(v) && (!!c || E.sutures);
      if (!r.visible) continue;
      if (E.gravure) { r.material = c ? grav.rouge : grav.encre; r.geometry = c ? r.userData.r : r.userData.e; }
      else { r.material = c ? matsSut.coul[i] : matsSut.fin; r.geometry = c ? r.userData.c : r.userData.e; }
    }
    demander();
  }

  /* rubans des sutures : arêtes du maillage dont les deux sommets touchent le même os voisin, posés sur la surface ;
     un groupe par os, os voisin et portion (clé « os|voisin|portion ») ; trois largeurs : fin (e), planche (r), couleur (c) */
  const decal = { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 };
  const matsSut = { coul: [], fin: new T.MeshBasicMaterial({ color: 0x5b2a22, ...decal }) };
  for (let i = 0; i < NB_COUL_SUT; i++) matsSut.coul.push(new T.MeshBasicMaterial({ color: 0xd0312d, ...decal }));
  const rubans = {};
  {
    const P = new T.Vector3(), Q = new T.Vector3(), N = new T.Vector3(), S = new T.Vector3(), D = new T.Vector3();
    // ruban de demi-largeur hw (mm) sur l'arête PQ, à 0,25 mm au-dessus de la surface, face avant vers l'extérieur de l'os
    const ruban = (l, hw) => {
      const c = [[P, -hw], [P, hw], [Q, hw], [Q, -hw]].map(([x, e]) => x.clone().addScaledVector(N, 0.25).addScaledVector(S, e));
      const sens = D.subVectors(c[1], c[0]).cross(S.clone().subVectors(c[2], c[0])).dot(N) >= 0;
      for (const v of sens ? [c[0], c[1], c[2], c[0], c[2], c[3]] : [c[0], c[2], c[1], c[0], c[3], c[2]]) l.push(v.x, v.y, v.z);
    };
    const geo = (a) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(a, 3)); return g; };
    for (const [k, o] of Object.entries(os)) {
      const pos = o.m.geometry.attributes.position, nor = o.m.geometry.attributes.normal, ix = o.m.geometry.index.array, vu = new Set(), groupes = {};
      const ok = (v, min) => o.at[v * 2] !== 255 && o.at[v * 2 + 1] > min;
      for (let i = 0; i < ix.length; i += 3) for (const [u, v] of [[ix[i], ix[i + 1]], [ix[i + 1], ix[i + 2]], [ix[i + 2], ix[i]]]) {
        if (!ok(u, 150) || !ok(v, 150) || o.at[u * 2] !== o.at[v * 2] || !parIdx[o.at[u * 2]]) continue;
        const c = u < v ? u + "," + v : v + "," + u;
        if (vu.has(c)) continue; vu.add(c);
        const cle = k + "|" + parIdx[o.at[u * 2]] + "|" + (o.su[u] === 255 ? "" : ID_SUT[o.su[u]]);
        const l = groupes[cle] = groupes[cle] || { e: [], r: [], c: [] };
        P.fromBufferAttribute(pos, u); Q.fromBufferAttribute(pos, v);
        N.fromBufferAttribute(nor, u).add(D.fromBufferAttribute(nor, v)).normalize();
        S.subVectors(Q, P).cross(N).normalize();
        if (ok(u, 205) && ok(v, 205)) ruban(l.e, 0.28);
        ruban(l.r, 0.55); ruban(l.c, 0.8);
      }
      for (const [cle, l] of Object.entries(groupes)) {
        const r = new T.Mesh(geo(l.e), matsSut.fin);
        r.userData = { e: r.geometry, r: geo(l.r), c: geo(l.c) };
        r.matrixAutoUpdate = false; r.renderOrder = 2; r.visible = false;
        o.m.add(r); rubans[cle] = r;
      }
    }
  }

  let grav = null;
  // contour d'encre masqué en coupe (sinon vu par l'intérieur, en taches noires)
  const majContour = () => {
    if (!grav) return;
    for (const x of grav.extra) x.visible = !!E.gravure && !(E.coupe != null && x.isMesh);
    grav.trait.opacity = E.coupe != null ? 0.95 : 0.5;   // en coupe, sans contour : arêtes plus marquées
  };
  function gravure(b) {
    E.gravure = !!b;
    if (b && !grav) {
      const paliers = new Uint8Array([140, 200, 240]), gm = new T.DataTexture(paliers, paliers.length, 1, T.RedFormat);
      gm.minFilter = gm.magFilter = T.NearestFilter; gm.needsUpdate = true;
      const coque = new T.MeshBasicMaterial({ color: ENCRE, side: T.BackSide });
      coque.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normal * 0.55;"); };
      const trait = new T.LineBasicMaterial({ color: ENCRE, transparent: true, opacity: 0.5 });
      grav = { toon: new T.MeshToonMaterial({ vertexColors: true, gradientMap: gm, side: T.DoubleSide }), extra: [], trait };
      for (const o of Object.values(os)) {
        const c = new T.Mesh(o.m.geometry, coque), l = new T.LineSegments(new T.EdgesGeometry(o.m.geometry, 40), trait);
        c.matrixAutoUpdate = l.matrixAutoUpdate = false;
        o.m.add(c, l); grav.extra.push(c, l); o.std = o.m.material;
      }
      grav.rouge = new T.MeshBasicMaterial({ color: ROUGE, ...decal });
      grav.encre = new T.MeshBasicMaterial({ color: ENCRE, ...decal });
    }
    for (const o of Object.values(os)) if (grav) o.m.material = b ? grav.toon : o.std;
    // planche : lumière plus douce (sinon les aplats du dessin virent au blanc)
    hemi.intensity = b ? 1.1 : 0.6; lum.intensity = b ? 1.5 : 2.8; lum2.intensity = b ? 0.2 : 0.6;
    majContour();
    peindre();
  }

  /* ----- points ----- */
  const geoPt = new T.SphereGeometry(2.1, 16, 12), geoPick = new T.SphereGeometry(6, 8, 6);
  const pts = {};   // clé → { m, pick, lab, w, h }
  const matPick = new T.MeshBasicMaterial({ visible: false });
  function majPoints() {
    for (const [k, p] of Object.entries(pts)) if (!E.pts.includes(k)) { groupe.remove(p.m, p.pick); p.lab.remove(); delete pts[k]; }
    for (const k of E.pts) {
      if (pts[k] || !R[k]) continue;
      const m = new T.Mesh(geoPt, new T.MeshBasicMaterial({ color: couleurs.point, depthTest: true }));
      const pick = new T.Mesh(geoPick, matPick); pick.name = "pt:" + k;
      m.renderOrder = 4;
      groupe.add(m, pick);
      const lab = document.createElement("span"); lab.className = "c3-lab"; lab.textContent = nomRepere(k);
      labs.append(lab);
      pts[k] = { m, pick, lab, w: 0, h: 0 };
    }
    for (const p of Object.values(pts)) p.lab.hidden = !E.etiq;
    placerPoints();
  }
  const v3 = new T.Vector3();
  function posPoint(k, cible) {
    cible.set(...R[k]);
    const po = PORTEUR[k];
    if (po && MRP[po] && E.s) cible.applyMatrix4(os[po].m.matrix);
    return cible;
  }
  function placerPoints() { for (const [k, p] of Object.entries(pts)) { posPoint(k, p.m.position); p.pick.position.copy(p.m.position); p.m.updateMatrix(); p.pick.updateMatrix(); } }

  /* ----- axes ----- */
  const axesObj = {};
  const geoCyl = new T.CylinderGeometry(0.9, 0.9, 1, 10, 1);
  function majAxes() {
    for (const [k, o] of Object.entries(axesObj)) if (!E.axes.includes(k)) { groupe.remove(o); delete axesObj[k]; }
    for (const k of E.axes) {
      if (axesObj[k] || !AXES[k]) continue;
      const g = new T.Group();
      for (const [a, b] of AXES[k].seg) {
        const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A);
        const cyl = new T.Mesh(geoCyl, new T.MeshBasicMaterial({ color: AXES[k].col, depthTest: false, transparent: true, opacity: 0.92 }));
        cyl.scale.set(1, d.length(), 1);
        cyl.position.copy(A).addScaledVector(d, 0.5);
        cyl.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
        cyl.renderOrder = 6;
        g.add(cyl);
      }
      axesObj[k] = g; groupe.add(g);
    }
    demander();
  }

  /* ----- marques (jeux : réponse juste ou fausse) ----- */
  function marquer(pos, ok) {
    const m = new T.Mesh(new T.SphereGeometry(3, 16, 12), new T.MeshBasicMaterial({ color: ok ? couleurs.ok : couleurs.ko, depthTest: false }));
    m.renderOrder = 8; m.position.set(...pos);
    groupe.add(m); E.marques.push(m); demander();
  }
  function effacerMarques() { for (const m of E.marques) groupe.remove(m); E.marques = []; demander(); }

  /* ----- mouvement MRP ----- */
  const mat = new T.Matrix4(), mA = new T.Matrix4(), mB = new T.Matrix4(), ax = new T.Vector3();
  function poser(s) {
    E.s = s;
    for (const [k, o] of Object.entries(os)) {
      const p = MRP[k];
      if (!p || !s) { o.m.matrix.identity(); continue; }
      ax.set(...p.u).normalize();
      mA.makeTranslation(p.p[0], p.p[1], p.p[2]);
      mat.makeRotationAxis(ax, T.MathUtils.degToRad(p.a * s));
      mB.makeTranslation(-p.p[0], -p.p[1], -p.p[2]);
      o.m.matrix.copy(mA).multiply(mat).multiply(mB);
    }
    for (const o of Object.values(os)) o.m.matrixWorldNeedsUpdate = true;
    placerPoints();
    demander();
  }

  /* ----- caméra et commandes ----- */
  const cible = new T.Vector3(0, -10, 0);
  const sph = { r: 430, th: 0, ph: Math.PI / 2 }, depart = { vue: "lat-d", zoom: 1 };
  let largeur = 1, hauteur = 1;
  function distanceVue(zoom) {
    const vfov = T.MathUtils.degToRad(cam.fov), hfov = 2 * Math.atan(Math.tan(vfov / 2) * cam.aspect);
    return 118 / Math.sin(Math.min(vfov, hfov) / 2) / (zoom || 1);
  }
  // un à trois os seuls (sphénoïde de la 33, choix « Os ») : caméra centrée sur eux, sinon ils tombent en bas du cadre
  function centrer(nom) {
    cible.set(0, nom === "endo" ? -42 : nom === "bas" ? -30 : -10, nom === "endo" ? 8 : 0);
    const seul = E.seul ? [].concat(E.seul).filter((k) => os[k]) : [];
    if (!seul.length || seul.length > 3 || nom === "endo") return;
    const b = new T.Box3();
    for (const k of seul) { const g = os[k].m.geometry; if (!g.boundingBox) g.computeBoundingBox(); b.union(g.boundingBox); }
    b.getCenter(cible);
  }
  function vue(nom, zoom) {
    depart.vue = nom; depart.zoom = zoom || 1;
    const d = new T.Vector3(...(VUES[nom] || VUES["lat-d"])).normalize();
    sph.th = Math.atan2(d.x, d.z); sph.ph = Math.acos(Math.max(-1, Math.min(1, d.y)));
    sph.r = distanceVue(zoom);
    E.coupe = nom === "endo" ? -12 : E.coupeForcee ?? null;
    centrer(nom);
    rendu.clippingPlanes = E.coupe == null ? [] : [plan];
    majContour();
    plan.constant = E.coupe == null ? 0 : E.coupe;
    poserCam();
  }
  function poserCam() {
    sph.ph = Math.max(0.04, Math.min(Math.PI - 0.04, sph.ph));
    sph.r = Math.max(90, Math.min(1400, sph.r));
    cam.position.set(cible.x + sph.r * Math.sin(sph.ph) * Math.sin(sph.th), cible.y + sph.r * Math.cos(sph.ph), cible.z + sph.r * Math.sin(sph.ph) * Math.cos(sph.th));
    cam.lookAt(cible);
    demander(true);
  }

  const pointeurs = new Map();
  let geste = null, appui = null, rappel = null;
  const posPx = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", (e) => {
    cv.setPointerCapture(e.pointerId);
    pointeurs.set(e.pointerId, posPx(e));
    if (pointeurs.size === 1) appui = { t: performance.now(), p: posPx(e), bouge: 0 };
    else appui = null;
    geste = null;
    aide.classList.add("vu");
  });
  cv.addEventListener("pointermove", (e) => {
    if (!pointeurs.has(e.pointerId)) return;
    const avant = pointeurs.get(e.pointerId), p = posPx(e);
    if (pointeurs.size === 1) {
      const dx = p[0] - avant[0], dy = p[1] - avant[1];
      if (appui) appui.bouge += Math.abs(dx) + Math.abs(dy);
      sph.th -= dx * 0.0085; sph.ph -= dy * 0.0085;
      poserCam();
    } else if (pointeurs.size === 2) {
      const [a, b] = [...pointeurs.entries()].map(([id, q]) => (id === e.pointerId ? p : q));
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (geste) { sph.r *= geste / Math.max(d, 1); poserCam(); }
      geste = d;
    }
    pointeurs.set(e.pointerId, p);
  });
  const fin = (e) => {
    if (!pointeurs.has(e.pointerId)) return;
    pointeurs.delete(e.pointerId);
    if (pointeurs.size < 2) geste = null;
    if (appui && pointeurs.size === 0 && appui.bouge < 8 && performance.now() - appui.t < 450) toucher(appui.p);
    if (pointeurs.size === 0) appui = null;
  };
  cv.addEventListener("pointerup", fin);
  /* survol à la souris : nom du point, de la suture ou de l'os sous le pointeur */
  let survolAttente = 0, survolPos = null;
  const cacherSurvol = () => { survol.hidden = true; survolPos = null; };
  cv.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || pointeurs.size || rappel) { if (!survol.hidden) cacherSurvol(); return; }
    survolPos = posPx(e);
    if (survolAttente) return;
    survolAttente = requestAnimationFrame(() => {
      survolAttente = 0;
      if (!survolPos) return;
      const nom = nomSous(viser(survolPos));
      survol.hidden = !nom;
      if (!nom) return;
      survol.textContent = nom;
      const w = survol.offsetWidth, x = Math.min(survolPos[0] + 14, largeur - w - 6), y = survolPos[1] + 18 + survol.offsetHeight > hauteur ? survolPos[1] - survol.offsetHeight - 10 : survolPos[1] + 18;
      survol.style.transform = `translate(${Math.round(Math.max(6, x))}px,${Math.round(y)}px)`;
    });
  });
  cv.addEventListener("pointerleave", cacherSurvol);
  cv.addEventListener("pointerdown", cacherSurvol);
  cv.addEventListener("pointercancel", fin);
  cv.addEventListener("wheel", (e) => { e.preventDefault(); sph.r *= Math.pow(1.0015, e.deltaY); poserCam(); aide.classList.add("vu"); }, { passive: false });
  cv.addEventListener("dblclick", () => vue(depart.vue, depart.zoom));
  cv.tabIndex = 0;
  cv.addEventListener("keydown", (e) => {
    const k = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key];
    if (k) { e.preventDefault(); sph.th += k[0]; sph.ph += k[1]; poserCam(); }
    else if (e.key === "+" || e.key === "=") { sph.r /= 1.15; poserCam(); }
    else if (e.key === "-") { sph.r *= 1.15; poserCam(); }
  });

  /* ----- toucher : os ou point ----- */
  const rc = new T.Raycaster(), ndc = new T.Vector2();
  function viser(px) {
    ndc.set(px[0] / largeur * 2 - 1, 1 - px[1] / hauteur * 2);
    rc.setFromCamera(ndc, cam);
    const cibles = Object.values(os).filter((o) => o.m.visible).map((o) => o.m).concat(Object.values(pts).map((p) => p.pick));
    const hits = rc.intersectObjects(cibles, false).filter((h) => E.coupe == null || h.point.y <= E.coupe + 0.01);
    const pt = hits.find((h) => h.object.name.startsWith("pt:"));
    const osHit = hits.find((h) => !h.object.name.startsWith("pt:"));
    return { point: pt && (!osHit || pt.distance < osHit.distance + 6) ? pt.object.name.slice(3) : null, os: osHit ? osHit.object.name : null, pos: osHit ? osHit.point.toArray() : null,
      sut: osHit ? sutureSous(osHit) : null };
  }
  /* suture sous le pointeur : sommet du triangle touché le plus proche d'un os voisin visible */
  function sutureSous(h) {
    const o = os[h.object.name];
    if (!o || !h.face) return null;
    let best = null;
    for (const v of [h.face.a, h.face.b, h.face.c]) {
      const vo = o.at[v * 2], w = o.at[v * 2 + 1];
      if (vo === 255 || w < 90 || !parIdx[vo] || !visible(parIdx[vo]) || (best && w <= best.w)) continue;
      best = { w, voisin: parIdx[vo], id: o.su[v] === 255 ? null : ID_SUT[o.su[v]] };
    }
    if (!best) return null;
    const nom = best.id ? SUTURES[best.id] : "Suture entre " + (NOMS_OS[h.object.name] || h.object.name) + " et " + (NOMS_OS[best.voisin] || best.voisin);
    return { id: best.id, nom, entre: [h.object.name, best.voisin] };
  }
  const nomSous = (h) => (h.point ? nomRepere(h.point) : h.sut ? h.sut.nom : h.os ? NOMS_OS[h.os] || h.os : "");
  function toucher(px) {
    const h = viser(px);
    if (rappel) { rappel(h); return; }
    if (h.point) montrerInfo(nomRepere(h.point), opts.defPoint ? opts.defPoint(h.point) : "");
    else if (h.sut) { if (E.sel) { E.sel = null; peindre(); } montrerInfo(h.sut.nom, "entre " + h.sut.entre.map((k) => NOMS_OS[k] || k).join(" et ")); }
    else if (h.os) { E.sel = E.sel === h.os ? null : h.os; peindre(); montrerInfo(E.sel ? NOMS_OS[h.os] || h.os : "", ""); }
    else { if (E.sel) { E.sel = null; peindre(); } montrerInfo("", ""); }
  }
  function montrerInfo(titre, texte) {
    info.hidden = !titre;
    info.innerHTML = titre ? `<b>${esc(titre)}</b>${texte ? " · " + esc(texte) : ""}` : "";
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /* ----- étiquettes : position à l'écran, chevauchements, points cachés ----- */
  let attenteVisi = 0;
  function placerEtiquettes(immobile) {
    if (!E.etiq) return;
    const places = [];
    const liste = Object.entries(pts).map(([k, p]) => { v3.copy(p.m.position).project(cam); return [k, p, (v3.x + 1) / 2 * largeur, (1 - v3.y) / 2 * hauteur, v3.z]; })
      .sort((a, b) => a[3] - b[3]);
    for (const [k, p, x, y, z] of liste) {
      if (!p.w) { p.w = p.lab.offsetWidth; p.h = p.lab.offsetHeight; }
      let lx = Math.min(Math.max(4, x + 7), largeur - p.w - 4), ly = y - p.h - 5, essais = 0;
      while (essais < 4 && places.some((r) => lx < r[0] + r[2] && lx + p.w > r[0] && ly < r[1] + r[3] && ly + p.h > r[1])) { ly += p.h + 2; essais++; }
      const hors = z > 1 || x < 0 || x > largeur || y < 0 || y > hauteur || essais >= 4;
      p.lab.style.transform = `translate(${Math.round(lx)}px,${Math.round(Math.max(2, ly))}px)`;
      p.lab.classList.toggle("off", hors || !!p.cache);
      if (!hors) places.push([lx, ly, p.w, p.h]);
    }
    if (immobile) {
      clearTimeout(attenteVisi);
      attenteVisi = setTimeout(() => {   // un point caché derrière un os : étiquette estompée
        for (const p of Object.values(pts)) {
          const dist = cam.position.distanceTo(p.m.position);
          rc.set(cam.position, v3.copy(p.m.position).sub(cam.position).normalize());
          const h = rc.intersectObjects(Object.values(os).filter((o) => o.m.visible).map((o) => o.m), false).find((q) => E.coupe == null || q.point.y <= E.coupe + 0.01);
          p.cache = !!(h && h.distance < dist - 6);
        }
        placerEtiquettes(false);
      }, 160);
    }
  }

  /* ----- boucle de rendu (à la demande) ----- */
  let attente = 0, camBouge = false, anim0 = 0, tAnim = 0;
  const reduit = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.anim === "off";
  function demander(cam) { camBouge = camBouge || !!cam; if (!attente) attente = requestAnimationFrame(image); }
  function image(t) {
    attente = 0;
    if (E.anim) {
      if (!anim0) anim0 = t - tAnim;
      tAnim = t - anim0;
      const s = Math.sin(tAnim / 5000 * Math.PI * 2), ds = Math.cos(tAnim / 5000 * Math.PI * 2);
      poser(s);
      majPhase(s, ds);
      if (opts.surPhase) opts.surPhase(s);
      // image suivante par demander() seulement : une seule image en attente à la fois
      // (poser() en demandait déjà une ; une seconde ici doublait le nombre d'images à chaque image et figeait la page)
      demander();
    }
    rendu.render(scene, cam);
    placerEtiquettes(camBouge && !E.anim);
    camBouge = false;
  }
  function majPhase(s, ds) {
    phaseEl.hidden = false;
    const insp = ds >= 0;
    phaseEl.className = "c3-phase " + (insp ? "insp" : "exp");
    phaseEl.textContent = insp ? "Inspir MRP · flexion, RE" : "Expir MRP · extension, RI";
    void s;
  }

  const ro = new ResizeObserver(() => {
    // cadrage gardé : le crâne entier reste visible quand la forme du cadre change (premier affichage, téléphone tourné), zoom du membre conservé
    const avant = distanceVue(depart.zoom);
    largeur = Math.max(1, el.clientWidth); hauteur = Math.max(1, el.clientHeight);
    rendu.setSize(largeur, hauteur, false);
    cam.aspect = largeur / hauteur; cam.updateProjectionMatrix();
    sph.r *= distanceVue(depart.zoom) / avant;
    poserCam();
    for (const p of Object.values(pts)) p.w = 0;
    demander(true);
  });
  ro.observe(el);
  const mo = new MutationObserver(() => { lireCouleurs(); peindre(); for (const p of Object.values(pts)) p.m.material.color.copy(couleurs.point); for (const k of Object.keys(axesObj)) { groupe.remove(axesObj[k]); delete axesObj[k]; } majAxes(); });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-nuance"] });

  lireCouleurs();
  vue("lat-d");
  peindre();

  /* ----- interface publique ----- */
  const V = {
    el,
    vue,
    preset(d = {}) {
      E.seul = d.seul || null; E.face = !!d.face; E.paires = d.sut || []; E.sutures = !!d.sutures; E.pts = d.pts || []; E.etiq = d.etiq !== false; E.axes = d.axes || []; E.sel = null;
      E.coupeForcee = d.coupe ?? null;
      effacerMarques(); montrerInfo("", "");
      if (!d.anim) this.repos();   // sinon le crâne reste figé dans la phase de la vue précédente
      if (!!d.gravure !== !!E.gravure) gravure(d.gravure);
      peindre(); majPoints(); majAxes(); vue(d.vue || "lat-d", d.zoom);
      if (d.anim) this.anim(!reduit());
    },
    face(b) { E.face = !!b; peindre(); },
    sutures(b) { E.sutures = !!b; peindre(); },
    paires(l) { E.paires = l || []; peindre(); },
    points(l, etiq = true) { E.pts = l || []; E.etiq = etiq; majPoints(); demander(true); },
    axes(l) { E.axes = l || []; majAxes(); },
    seul(l) { E.seul = l || null; peindre(); centrer(depart.vue); poserCam(); for (const p of Object.values(pts)) p.w = 0; demander(true); },
    anim(b) {
      E.anim = !!b;
      if (E.anim) { anim0 = 0; demander(); }
      else phaseEl.hidden = E.s === 0;
      return E.anim;
    },
    enAnim: () => E.anim,
    phase(s) { E.anim = false; poser(s); if (s) majPhase(s, s > 0 ? 1 : -1); else phaseEl.hidden = true; },
    repos() { E.anim = false; tAnim = 0; poser(0); phaseEl.hidden = true; },
    surToucher(fn) { rappel = fn; },
    marquer, effacerMarques,
    info: montrerInfo,
    selection(k) { E.sel = k || null; peindre(); },
    etat: () => ({ ...E }),
    reduit,
    redessiner() { for (const p of Object.values(pts)) p.w = 0; demander(true); },
    gravure,
    /* position à l'écran (px du cadre) des repères, et repère caché derrière un os : pour les planches légendées */
    projeter(cles) {
      scene.updateMatrixWorld();
      const cibles = Object.values(os).filter((o) => o.m.visible).map((o) => o.m);
      return cles.filter((k) => R[k]).map((k) => {
        const p = posPoint(k, new T.Vector3()), dist = cam.position.distanceTo(p);
        rc.set(cam.position, p.clone().sub(cam.position).normalize());
        const h = rc.intersectObjects(cibles, false).find((q) => E.coupe == null || q.point.y <= E.coupe + 0.01);
        p.project(cam);
        return { k, nom: nomRepere(k), x: (p.x + 1) / 2 * largeur, y: (1 - p.y) / 2 * hauteur, cache: !!(h && h.distance < dist - 12) };
      });
    },
    rendre() { rendu.render(scene, cam); },
    viser,
    taille: () => [largeur, hauteur],
  };
  return V;
}
