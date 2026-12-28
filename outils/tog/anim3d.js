/* =====================================================================
   T.O.G. : moteur des animations 3D (Three.js, chargé à la demande depuis outils/3d/ ; sans WebGL, le schéma 2D de tog/anim.js
   s'affiche à la place). Les 71 scènes sont dans anim3d-suite.js, leurs réglages mesurés dans anim3d-reglages.js.
   Ici : personnages (epaule.bin, jambes.bin), table et lumière, prises (le praticien pose ses mains, ses bras suivent :
   cinématique inverse), vues. Os sous une peau translucide : violet pour ce qui bouge, bleu-gris pour ce qui reste fixe,
   ambre pour l'étage travaillé, rouge pour le muscle. Flèches et légendes suivent le geste.
   Glisser pour tourner autour ; pause, ralenti, vue de départ, gros plan, bascule vers le schéma 2D.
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
const S = (p, n) => Math.sin(PI2 * (n || 1) * p);

let possible = null;
function webgl() {
  if (possible !== null) return possible;
  try { const c = document.createElement('canvas'); possible = !!(window.WebGLRenderingContext && c.getContext('webgl2')); } catch (e) { possible = false; }
  return possible;
}
const leger = () => document.documentElement.hasAttribute('data-leger');   // mode économie (reglages.js)
/* Ombres en deux couches. Ce qui touche presque la peau (doigts, paume) garde un bord net ; ce qui en est à plus de 3 à 9 cm (tête, épaules, avant-bras du praticien) donne une
   ombre large et fondue, comme sous un plafonnier : sinon une tête penchée laisse sur le ventre une tache au bord franc, qui passe pour une marque de la peau.
   Longueurs en unités de la carte d'ombre : CADRE.cote (m) en largeur, CADRE.fond (m) en profondeur. pente : marge d'une surface oblique, qui s'ombrerait elle-même. */
const CADRE = { cote: 2.6, pres: 0.5, fond: 6.5 };
function ombresFondues() {
  const n = (x) => x.toFixed(5), RAYON = n(0.065 / CADRE.cote), PRES = n(0.03 / CADRE.fond), FONDU = n(0.06 / CADRE.fond), pente = (x) => n(x * CADRE.cote / CADRE.fond);
  T.ShaderChunk.shadowmap_pars_fragment = T.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(', `float ombreProche( sampler2D carte, vec2 uv, float z ) {
    float d = z - unpackRGBAToDepth( texture2D( carte, uv ) );
    return d > 0.0 ? smoothstep( ${PRES}, ${PRES} + ${FONDU}, d ) : 1.0;
  }
  float getShadow(`).replace(/if \( frustumTest \) \{([\s\S]*?#endif)/, (_, filtre) => `if ( frustumTest ) {
      float pente = ${pente(1.45)}, loin = 0.0, grain = 6.28319 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
      #ifdef STANDARD
        float face = max( abs( dot( normalize( vNormal ), directionalLights[ 0 ].direction ) ), 0.2 );
        pente = ${pente(1.15)} * sqrt( 1.0 - face * face ) / face + ${pente(0.3)};
      #endif
      vec2 sens = vec2( cos( grain ), sin( grain ) );
      for ( int i = 0; i < 16; i ++ ) {
        float r = sqrt( ( float( i ) + 0.5 ) / 16.0 ) * ${RAYON}, seuil = ${PRES} + r * pente;
        loin += smoothstep( seuil, seuil + ${FONDU}, shadowCoord.z - unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + r * sens ) ) ) / 16.0;
        sens = mat2( -0.73737, 0.67549, -0.67549, -0.73737 ) * sens;
      }${filtre.replace(/texture2DCompare/g, 'ombreProche')}
      shadow = max( shadow - loin, 0.0 );`);
}
function charger() {
  if (!chargement) chargement = import(URL_THREE).then((m) => { T = m; if (!leger()) ombresFondues(); materiaux(); return m; }).catch((e) => { chargement = null; throw e; });
  return chargement;
}
// Os sous la peau : dessinés seulement derrière la fenêtre translucide de la scène (fenetre()), pour qu'aucun ne dépasse ailleurs. Sans fenêtre, rien n'est coupé.
const FOYER = { value: null };
function decouper(mat) {
  FOYER.value ||= new T.Vector4(0, 0, 0, 1e3);
  // marque ses pixels au pochoir : la paroi opposée du corps (fenetre()) ne s'y dessine pas, un pli de l'aine ou du genou ne coupe pas un os en deux
  Object.assign(mat, { stencilWrite: true, stencilRef: 2, stencilZPass: T.ReplaceStencilOp }); mat.userData.dedans = true;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.foyerOs = FOYER;
    sh.vertexShader = 'varying vec3 pointOs;\n' + sh.vertexShader.replace('#include <project_vertex>', 'pointOs = (modelMatrix * vec4(transformed, 1.)).xyz;\n#include <project_vertex>');
    sh.fragmentShader = 'varying vec3 pointOs; uniform vec4 foyerOs;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', 'if (distance(pointOs, foyerOs.xyz) > foyerOs.w) discard;\n#include <clipping_planes_fragment>');
  };
  return mat;
}
// Tout ce qui passe à moins de 25 cm de la caméra s'efface par tramage, la part des pixels effacés suivant l'opacité voulue : une cuisse ou une manche ne remplit jamais l'écran en gros plan.
function degagerCamera() { T.ShaderChunk.clipping_planes_fragment += '\nif (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) < 1. - smoothstep(.15, .27, 1. / gl_FragCoord.w)) discard;'; }
/* Praticien entre la caméra et l'articulation (percee()) : deux images superposées (dessiner()), la scène entière, à peine visible, sur la scène sans son corps, où ne restent que ses avant-bras et ses mains.
   La peau y paraît peu à peu du coude au poignet (attribut membre : lelongDuBras). Cette partie translucide est dessinée après le reste, en une seule épaisseur : profondeur, puis couleur (voile = 1, 2) ; elle s'estompe
   aussi sur ses contours. P.boules : fond arrondi de chaque poignet, pour ne pas voir l'intérieur de la main. */
const SANS_CORPS = { value: 0 }, VOILE = 0.1;
function fondre(mat, voile) {
  mat.customProgramCacheKey = () => 'bras' + voile;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.sansCorps = SANS_CORPS;
    sh.vertexShader = 'attribute float membre; centroid varying float leMembre;\n' + sh.vertexShader.replace('#include <project_vertex>', 'leMembre = membre;\n#include <project_vertex>');
    sh.fragmentShader = 'centroid varying float leMembre; uniform float sansCorps;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      float plein = max(1. - sansCorps, smoothstep(1., 1.85, leMembre));
      if (${voile ? 'plein == 0. || plein == 1.' : 'plein < 1.'}) discard;${voile > 1 ? ' diffuseColor.a = plein * smoothstep(0., mix(.6, .05, plein), dot(normalize(vNormal), normalize(vViewPosition)));' : ''}`);
  };
  return mat;
}
// Place d'un sommet le long du bras : 0 au tronc, 1 au coude, 2 au poignet et à la main.
function lelongDuBras(i) {
  const { debut, reperes, valeurs } = modeleEpaule; let a = 0;
  for (let k = debut[i]; k < debut[i + 1]; k++) {
    const r = reperes[k], j = r > 23 ? r - 22 : r, y = valeurs[4 * k + 1]; if (j < 3 || r === 46) continue;
    a += valeurs[4 * k + 3] * (j < 5 ? clamp(y / 0.28, 0, 1) : j < 8 ? 1 + clamp(y / 0.25, 0, 1) : 2);
  }
  return a;
}
function materiaux() {
  const St = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6, metalness: 0 }, o || {}));
  M = {
    brun: St(0x382c28, { vertexColors: true, roughness: 0.84, side: T.DoubleSide }),
    chatain: St(0x67402b, { vertexColors: true, roughness: 0.84, side: T.DoubleSide }),
    teint: St(0xdfa17e, { vertexColors: true, roughness: 0.66 }),
    teint2: fondre(St(0xbd8060, { vertexColors: true, roughness: 0.66 }), 0),
    teint3: fondre(St(0xbd8060, { vertexColors: true, roughness: 0.66, transparent: true }), 2),
    boule: St(0xbd8060, { roughness: 0.66 }),
    fond3: fondre(new T.MeshBasicMaterial({ transparent: true, colorWrite: false }), 1),
    blanc: St(0xbcaa9a, { roughness: 0.45 }),
    cheveux: St(0x6a4a33, { roughness: 0.92 }),
    cheveux2: St(0x2b2522, { roughness: 0.92 }),
    yeux: St(0x26221f, { roughness: 0.25 }),
    // tissus doublés : l'intérieur se voit par l'ourlet
    short: St(0x3c414c, { vertexColors: true, roughness: 0.85, side: T.DoubleSide, shadowSide: T.BackSide }),
    polo: St(0x1c2230, { roughness: 0.82, side: T.DoubleSide, shadowSide: T.BackSide }),
    pantalon: St(0x26292f, { roughness: 0.85, side: T.DoubleSide, shadowSide: T.BackSide }),
    chaussure: St(0xe7eaee, { roughness: 0.55 }),
    semelle: St(0x9aa2ad, { roughness: 0.7 }),
    table: St(0x2b62b5, { roughness: 0.48 }),
    metal: St(0xb3bbc6, { metalness: 0.65, roughness: 0.32 }),
    chaise: St(0x3d4452, { roughness: 0.6 }),
    os: decouper(St(0xf0e4cc, { roughness: 0.45 })),
    osFixe: decouper(St(0x98acc8, { roughness: 0.5 })),
    osMob: decouper(St(0x8b7ff6, { roughness: 0.4, emissive: 0x3a2e9c, emissiveIntensity: 0.4 })),
    actif: decouper(St(0xffae1a, { roughness: 0.4, emissive: 0xb86e00, emissiveIntensity: 0.65 })),
    muscle: St(0xd9584b, { transparent: true, opacity: 0.6, roughness: 0.5, depthWrite: false }),
    lig: St(0xf2c64a, { transparent: true, opacity: 0.85, roughness: 0.4, side: T.DoubleSide, depthWrite: false }),
    tendon: St(0xf4efe2, { roughness: 0.4 }),
    fleche: St(0x4f46e5, { emissive: 0x3730a3, emissiveIntensity: 0.6, roughness: 0.4 })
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
// boîte aux arêtes arrondies (chaise) : normales calculées depuis la boîte intérieure, sans arêtes vives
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
  g.children.forEach((m) => { m.renderOrder = 3; }); // après la peau : une flèche estompée se fond dans ce qui est vraiment derrière elle
  g.userData.mat = mat;
  return g;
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
  ENV = pm.fromScene(s, 0.04).texture; degagerCamera(); // après : le sol de cette salle passe à 10 cm de sa caméra
  pm.dispose(); b.dispose(); mats.forEach((m) => m.dispose());
  return ENV;
}
function decor(scene, cible, hauteurSol) {
  scene.environment = environnement();
  scene.add(new T.HemisphereLight(0xffffff, 0x8a8f99, 0.5));
  const lampe = (couleur, force, x, y, z) => { const l = new T.DirectionalLight(couleur, force); l.position.set(cible.x + x, cible.y + y, cible.z + z); l.target.position.copy(cible); scene.add(l, l.target); return l; };
  const d = lampe(0xfff6ec, 1.78, 1.9, 2.2, 1.2);
  lampe(0xdfe6ff, 0.95, -2, 1.2, -1.6); lampe(0xffebd6, 1.1, -1.8, 2.1, 0.1);
  d.castShadow = true; d.shadow.mapSize.set(1024, 1024);
  const b = CADRE.cote / 2; Object.assign(d.shadow.camera, { left: -b, right: b, top: b, bottom: -b, near: CADRE.pres, far: CADRE.pres + CADRE.fond }); d.shadow.camera.updateProjectionMatrix();
  Object.assign(d.shadow, { bias: -0.00025, normalBias: 0.004, intensity: 0.72 });
  const sol = new T.Mesh(new T.PlaneGeometry(14, 14), new T.ShadowMaterial({ opacity: 0.18 })); sol.rotation.x = -PI / 2; sol.position.y = hauteurSol || 0; sol.receiveShadow = true; scene.add(sol);
}
// table de massage : plateau rembourré, têtière percée côté tête (-X) ; table réglée plus bas = sol remonté de « sol »
function table(scene, o) {
  o = o || {};
  const L = 1.82, l = 0.66, h = 0.78, sol = o.sol || 0, pied = h - 0.11 - sol, rr = 0.06, g = grp(scene), f = new T.Shape();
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
  entrelace: { d: [[60, 70, 30], [62, 72, 30], [64, 72, 32], [66, 74, 32]], p: [16, 4, 2, 2], e: 9 },
  croise: { d: [[52, 52, 22], [54, 54, 22], [56, 54, 24], [58, 56, 24]], p: [16, 4, 2, 2], e: 12 }
};
function main(parent, cote) {
  const ts = cote === 'D' ? -1 : 1, g = grp(parent), H = { g, ts, doigts: [] };
  DOIGTS.forEach((d) => {
    const ch = [];
    let par = g;
    d.L.forEach((l, k) => {
      par = grp(par, k === 0 ? [ts * d.x, d.y, 0.001] : [0, -d.L[k - 1], 0]); ch.push(par);
    });
    H.doigts.push({ ch, e: d.e, bout: grp(ch[2], [0, -d.L[2] - d.r * 0.2, d.r * 0.3]) });
  });
  const pb = grp(g, [ts * 0.024, -0.024, 0.011]);
  pb.quaternion.setFromUnitVectors(BAS(), new T.Vector3(ts * 0.6, -0.72, 0.36).normalize());
  const p0 = grp(pb), p1 = grp(p0, [0, -0.043, 0]), p2 = grp(p1, [0, -0.032, 0]);
  H.pouce = { p0, p1, p2 };
  H.parties = {
    paume: grp(g, [0, -0.056, 0.019]), talon: grp(g, [0, -0.016, 0.024]),
    thenar: grp(g, [ts * 0.024, -0.038, 0.03]), hypo: grp(g, [-ts * 0.031, -0.052, 0.022]),
    pouce: grp(p2, [0, -0.026, 0.004]), commissure: grp(g, [ts * 0.036, -0.072, 0.012]), m5: grp(g, [-ts * 0.04, -0.08, 0.004]), web: grp(g, [-ts * 0.019, -0.1, 0]), barre: grp(g, [0, -0.08, 0.015]), index: grp(H.doigts[0].ch[1], [ts * 0.007, -0.013, 0.005]),
    indexBout: H.doigts[0].bout
  };
  // plie : flexion des doigts, commune ou doigt par doigt (index à auriculaire), dans les amplitudes d'une vraie main
  H.poser = (nom, plie, pouce) => {
    const P0 = POSES[nom] || POSES.repos; H.pose = nom;
    H.doigts.forEach((d, i) => { const a = P0.d[i], k = Array.isArray(plie) ? plie[i] : plie == null ? 1 : plie; d.ch[0].rotation.set(-rad(Math.min(90, a[0] * k)), 0, ts * rad(P0.e * d.e)); d.ch[1].rotation.x = -rad(Math.min(108, a[1] * k)); d.ch[2].rotation.x = -rad(Math.min(72, a[2] * k)); });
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
  if (!promesseEpaule) promesseEpaule = fetch('tog/epaule.bin?v=9f2f676b')
    .then((r) => { if (!r.ok) throw Error(); return r.arrayBuffer(); })
    .then((b) => { modeleEpaule = lireModele(b); })
    .catch((e) => { promesseEpaule = null; throw e; });
  return promesseEpaule;
}

/* Membres inférieurs du même modèle (jambes.bin) : en-tête (version, sommets, indices de la peau, du short et du pantalon),
   positions au 1/10 mm dans le repère du bassin, quatre repères et leurs poids par sommet, puis les trois listes de triangles.
   Repères : 0 bassin, puis hanche, genou, cheville, médio-pied, avant-pied, orteils à gauche (1 à 6) et à droite (7 à 12), enfin genou à mi-flexion (13 à gauche, 14 à droite). */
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
  if (!promesseJambes) promesseJambes = fetch('tog/jambes.bin?v=6f16089f')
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
  // Repère à mi-flexion de chaque genou : la peau et le tissu y gardent leur volume quand la jambe se plie.
  for (const [c, i] of [['G', 2], ['D', 8]]) {
    const demi = grp(P['hanche' + c], [0, -0.43, 0]), genou = P['genou' + c], droit = new T.Quaternion();
    demi.updateMatrixWorld = function () { this.quaternion.slerpQuaternions(droit, genou.quaternion, 0.5); T.Object3D.prototype.updateMatrixWorld.call(this, true); };
    os.push(demi); repos.push(repos[i]);
  }
  const inverses = repos.map((p) => new T.Matrix4().makeTranslation(-p[0], -p[1], -p[2]));
  P.tissus = {};
  for (const [nom, mat] of P.prat ? [['pantalon', M.pantalon]] : [['peau', M.teint], ['short', M.short]]) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('skinIndex', new T.BufferAttribute(reperes, 4));
    geo.setAttribute('skinWeight', new T.BufferAttribute(poids, 4, true));
    // Pli entre les fesses assombri : hanches fléchies, le tissu s'y recoupe et ses facettes accrocheraient la lumière.
    if (mat.vertexColors) geo.setAttribute('color', new T.BufferAttribute(Uint8Array.from(pos, (_, i) => { const [x, , z] = pos.subarray(i - i % 3); return 252 * (nom === 'short' ? 1 - 0.75 * seg(z, 0.02, -0.03) * seg(Math.abs(x), 0.03, 0.008) : 1); }), 3, true));
    geo.setIndex(new T.BufferAttribute(modeleJambes[nom], 1));
    // « sous » : part de la peau cachée par le short, effacée dans la fenêtre (sinon son bord y dessine un liseré).
    if (nom === 'peau') geo.setAttribute('sous', new T.BufferAttribute(Float32Array.from({ length: pos.length / 3 }, (_, i) => seg(pos[3 * i + 1], -0.196, -0.185)), 1));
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
    mat.transparent = true; mat.side = T.FrontSide;
    mat.customProgramCacheKey = () => 'fenetre' + ombres;
    mat.onBeforeCompile = (sh, rd) => {
      if (ombres) avant.call(mat, sh, rd);
      sh.uniforms.foyer = centre; sh.uniforms.fond = { value: fond };
      sh.vertexShader = 'attribute float sous; varying float vSous; varying vec3 pointFoyer;\n' + sh.vertexShader.replace('#include <project_vertex>', 'vSous = sous; pointFoyer = (modelMatrix * vec4(transformed, 1.)).xyz;\n#include <project_vertex>');
      sh.fragmentShader = 'varying float vSous; varying vec3 pointFoyer; uniform vec4 foyer; uniform float fond;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
        `float plein = smoothstep(.55, 1., distance(pointFoyer, foyer.xyz) / foyer.w); diffuseColor.a = mix(fond * (1. - vSous), 1., plein);
        if (diffuseColor.a < .01) discard;\n#include <opaque_fragment>`);
    };
    m.material = m.userData.mat = mat; m.userData.foyer = centre;
    m.renderOrder = 2;
    // Trois passages avant la peau. L'intérieur : une couleur unie peinte à la place de ce que la fenêtre laisserait voir (table, doigts qui s'enfoncent dans la chair), sur les pixels marqués au pochoir.
    // La paroi opposée, de la même couleur, sauf sur les os : sa profondeur cache une flèche qui passe derrière le corps. La couleur ne dépend que du regard, sinon les plis et les bords de l'habit y dessineraient des déchirures.
    // Le voile : une seule épaisseur de peau, sans les plis ni l'autre jambe, qui se verraient à travers la fenêtre.
    const habit = m === P.tissus?.short, fondu = { color: 0xcfa995, stencilWrite: true };
    const interieur = new T.MeshBasicMaterial({ ...fondu, depthWrite: false, stencilRef: 1, stencilZPass: T.ReplaceStencilOp });
    const paroi = new T.MeshBasicMaterial({ ...fondu, side: T.BackSide, stencilRef: 2, stencilFunc: T.NotEqualStencilFunc });
    const voile = new T.MeshBasicMaterial({ colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
    const teinter = (mat, nom, hors) => {
      mat.customProgramCacheKey = () => nom;
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.foyer = centre;
        sh.vertexShader = 'varying vec3 pointFoyer;\n' + sh.vertexShader.replace('#include <project_vertex>', 'pointFoyer = (modelMatrix * vec4(transformed, 1.)).xyz;\n#include <project_vertex>');
        sh.fragmentShader = 'varying vec3 pointFoyer; uniform vec4 foyer;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          vec3 ecartFoyer = pointFoyer - foyer.xyz; float ecartRegard = length(cross(ecartFoyer, normalize(pointFoyer - cameraPosition))) / foyer.w; if (${hors}) discard;`)
          .replace('#include <opaque_fragment>', 'outgoingLight *= 1. - .3 * smoothstep(.1, 1.1, ecartRegard);\n#include <opaque_fragment>');
      };
    };
    teinter(interieur, 'interieur', 'length(ecartFoyer) > foyer.w');
    // Habit : seulement au fond de la fenêtre, le flanc d'un pli ou l'ouverture d'un ourlet y paraîtrait.
    teinter(paroi, 'paroi' + habit, habit ? 'dot(ecartFoyer, normalize(foyer.xyz - cameraPosition)) < -.02 || ecartRegard > 1.' : 'false');
    for (const [doublure, ordre] of [[interieur, 1], [paroi, 1.3], [voile, 1.9]]) {
      const d = m.isSkinnedMesh ? new T.SkinnedMesh(m.geometry, doublure) : new T.Mesh(m.geometry, doublure);
      if (m.isSkinnedMesh) d.bind(m.skeleton, new T.Matrix4());
      d.frustumCulled = false; d.renderOrder = ordre; d.userData.mat = doublure; d.userData.doublure = true; m.parent.add(d); // doublure : à ignorer par les mesures de tests/tog-poses
    }
  }
  // Pixels marqués : tout est repoussé au loin, les os se dessinent ensuite sans être cachés par ce qui dépasse dans le corps.
  const loin = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: 'void main() { gl_Position = vec4(position.xy, 1., 1.); }', fragmentShader: 'void main() {}', colorWrite: false, depthFunc: T.AlwaysDepth, stencilWrite: true, stencilRef: 1, stencilFunc: T.EqualStencilFunc }));
  loin.frustumCulled = false; loin.renderOrder = 1.1; loin.userData.mat = loin.material; loin.userData.doublure = true; P.surface.parent.add(loin);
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

// Bras du modèle au repos (repère du thorax) : épaule, direction de l'humérus, axe latéral.
function brasAuRepos(s) {
  const axe = V3([s * 0.657, -0.754, -0.009]).normalize();
  return { repos: V3([s * 0.178, 0.305, -0.008]), axe, lat: new T.Vector3().crossVectors(axe, V3([0.5 * s, -0.48, 0.72])).normalize() };
}
/* Polo du praticien, taillé une fois dans la peau du même modèle : tronc, épaules et haut des bras, coupés net à l'encolure et aux manches, prolongés sous la taille.
   sommets = indices dans le modèle, ecart = distance du tissu à la peau (plus grande dans les creux), coupes = [a, b, t] entre deux sommets. */
let patronPolo;
const MANCHE = 0.166, ENCOLURE = (z) => 0.405 - 0.26 * z;
// col rabattu, de l'intérieur de l'encolure au bord du pan : [hauteur le long du cou, distance vers l'extérieur]
const COL = [[-0.006, -0.001], [0.01, 0], [0.021, -0.001], [0.0245, 0.0012], [0.022, 0.0048], [0.008, 0.0075], [-0.007, 0.0105], [-0.0065, 0.008]], NC = 44;
function taillerPolo() {
  const { n, debut, reperes, valeurs, patient } = modeleEpaule, repos = Array(n), bras = new Float32Array(n).fill(-1), v = new T.Vector3();
  const cotes = [1, -1].map((s) => { const { repos: o, axe, lat } = brasAuRepos(s); return { o, axe, lat, face: new T.Vector3().crossVectors(lat, axe), tour: 0 }; });
  const lire = (k) => valeurs.subarray(4 * k, 4 * k + 3), infl = (i) => Array.from({ length: debut[i + 1] - debut[i] }, (_, j) => debut[i] + j);
  // le repère du bras est tourné autour de l'humérus par rapport à celui du deltoïde : angle relevé sur les sommets qui suivent les deux
  for (const [c, [d, h]] of [[3, 4], [25, 26]].entries()) {
    let x = 0, y = 0;
    for (let i = 0; i < n; i++) { const l = infl(i), a = l.find((k) => reperes[k] === d), b = l.find((k) => reperes[k] === h); if (a === undefined || b === undefined) continue; const p = lire(a), q = lire(b), t = Math.atan2(p[2], p[0]) - Math.atan2(q[2], q[0]); x += Math.cos(t); y += Math.sin(t); }
    cotes[c].tour = Math.atan2(y, x);
  }
  for (let i = 0; i < n; i++) {
    const l = infl(i); if (![0, 1, 2, 3, 4, 24, 25, 26, 46].includes(reperes[l[0]])) continue;
    for (const k of l) {
      const r = reperes[k], [x, y, z] = lire(k), c = cotes[r > 23 ? 1 : 0];
      if ([3, 4, 25, 26].includes(r)) bras[i] = y;
      if (repos[i]) continue;
      if ([0, 2, 24, 46].includes(r)) repos[i] = new T.Vector3(x, y, z);
      else if (r === 1) repos[i] = new T.Vector3(x, y + 0.452, z + 0.012);
      else if ([3, 4, 25, 26].includes(r)) { const t = r === 4 || r === 26 ? c.tour : 0, a = x * Math.cos(t) - z * Math.sin(t), b = x * Math.sin(t) + z * Math.cos(t); repos[i] = c.o.clone().addScaledVector(c.lat, a).addScaledVector(c.axe, y).addScaledVector(c.face, b); }
    }
  }
  const dedans = (i) => Math.min(MANCHE - bras[i], ENCOLURE(repos[i].z) - repos[i].y), tous = [], rang = new Map(), sommets = [];
  const num = (i) => { let k = rang.get(i); if (k === undefined) { rang.set(i, k = sommets.length); sommets.push(i); } return k; };
  for (let i = 0; i < patient.length; i += 3) { const l = [...patient.subarray(i, i + 3)]; if (l.every((k) => repos[k] && bras[k] < 0.24) && l.some((k) => dedans(k) > 0)) tous.push(...l.map(num)); }
  const N = sommets.length, P = sommets.map((i) => repos[i]), voisins = Array.from({ length: N }, () => new Set());
  for (let i = 0; i < tous.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { voisins[tous[i + a]].add(tous[i + b]); voisins[tous[i + b]].add(tous[i + a]); }
  // le tissu passe au-dessus des creux (sillon du dos, pectoraux, taille) : écart mesuré sur une forme lissée
  const lisse = P.map((p) => p.clone()), normales = P.map(() => new T.Vector3()), a = new T.Vector3(), b = new T.Vector3();
  for (let i = 0; i < tous.length; i += 3) { const [x, y, z] = [P[tous[i]], P[tous[i + 1]], P[tous[i + 2]]]; a.subVectors(y, x); b.subVectors(z, x); a.cross(b); for (let j = 0; j < 3; j++) normales[tous[i + j]].add(a); }
  normales.forEach((q) => q.normalize());
  for (let t = 0; t < 14; t++) { const l = lisse.map((p, i) => { v.set(0, 0, 0); for (const j of voisins[i]) v.add(lisse[j]); return v.divideScalar(voisins[i].size).lerp(p, 0.5).clone(); }); l.forEach((p, i) => { lisse[i] = p; }); }
  let ecart = Float32Array.from(P, (p, i) => 0.007 + clamp(a.subVectors(lisse[i], p).dot(normales[i]), 0, 0.016) + 0.006 * seg(p.y, 0.1, -0.08) + 0.005 * seg(bras[sommets[i]], 0.05, MANCHE));
  for (let t = 0; t < 4; t++) ecart = ecart.map((e, i) => { let s = 0; for (const j of voisins[i]) s += ecart[j]; return Math.max(0.006, 0.5 * e + 0.5 * s / voisins[i].size); });
  // coupe des triangles à cheval sur l'encolure ou le bord d'une manche
  const tri = [], coupes = [], bord = { cou: [], G: [], D: [] }, faites = new Map();
  const couper = (x, y) => { const h = Math.min(x, y) + '-' + Math.max(x, y); let k = faites.get(h); if (k === undefined) { const u = dedans(sommets[x]), w = dedans(sommets[y]); faites.set(h, k = N + coupes.length); coupes.push([x, y, u / (u - w)]); } return k; };
  for (let i = 0; i < tous.length; i += 3) {
    const l = [0, 1, 2].map((j) => tous[i + j]), forme = [], fil = [];
    for (let j = 0; j < 3; j++) { const x = l[j], y = l[(j + 1) % 3], u = dedans(sommets[x]) > 0, w = dedans(sommets[y]) > 0; if (u) forme.push(x); if (u !== w) { const k = couper(x, y); forme.push(k); fil.push([k, u]); } }
    for (let j = 2; j < forme.length; j++) tri.push(forme[0], forme[j - 1], forme[j]);
    if (fil.length === 2) { const [x, y] = fil[0][1] ? [fil[0][0], fil[1][0]] : [fil[1][0], fil[0][0]], q = P[l[0]]; (bras[sommets[l[0]]] > 0.1 ? bord[q.x > 0 ? 'G' : 'D'] : bord.cou).push([x, y]); }
  }
  // tour de taille : arêtes libres en bas du tronc
  const libres = new Map(); for (let i = 0; i < tous.length; i += 3) for (const [x, y] of [[0, 1], [1, 2], [2, 0]]) { const p = tous[i + x], q = tous[i + y]; if (P[p].y > -0.15 || P[q].y > -0.15) continue; const h = Math.min(p, q) + '-' + Math.max(p, q); libres.has(h) ? libres.delete(h) : libres.set(h, [p, q]); }
  // sous la taille, le tissu tombe droit jusqu'à un ourlet qui passe au large du pantalon, puis se retourne : anneaux [rayon, hauteur] sous chaque sommet du bord
  const { pos: J, pantalon } = modeleJambes, tissu = [...new Set(pantalon)].map((i) => [Math.atan2(J[3 * i], J[3 * i + 2]), Math.hypot(J[3 * i], J[3 * i + 2]), J[3 * i + 1]]), ourlet = new Map();
  const large = (f, h) => tissu.reduce((m, [g, d, y]) => (Math.abs(y - h) < 0.016 && Math.cos(g - f) > 0.97 ? Math.max(m, d) : m), 0), rayon = new Map();
  for (const k of new Set([...libres.values()].flat())) {
    const f = Math.atan2(P[k].x, P[k].z), R = Math.max(large(f, 0.02), large(f, 0.002)) + 0.008; rayon.set(f, R);
    ourlet.set(k, [[R - 0.0005, 0.02], [R, 0], [R - 0.001, -0.004], [R - 0.006, -0.001]].map(([d, y]) => V3([d * Math.sin(f), y, d * Math.cos(f)])));
  }
  P.forEach((p, i) => { const y = p.y + 0.22, f = Math.atan2(p.x, p.z), m = seg(y, 0.2, 0.05); if (!m || bras[sommets[i]] > 0) return; let s = 0, t = 0; for (const [g, R] of rayon) { const w = Math.exp(-(((1 - Math.cos(g - f)) / 0.02) ** 2)); s += w * R; t += w; } if (t) ecart[i] += m * Math.max(0, s / t - Math.hypot(p.x, p.z) - ecart[i]); });
  // encolure rééchantillonnée à angles réguliers : [sommet, sommet suivant, part du second]
  const lieu = (k) => (k < N ? P[k].clone() : P[coupes[k - N][0]].clone().lerp(P[coupes[k - N][1]], coupes[k - N][2]));
  const tourCou = [...new Set(bord.cou.flat())].map((k) => { const p = lieu(k); return [Math.atan2(p.x, p.z), k]; }).sort((x, y) => x[0] - y[0]);
  const cou = Array.from({ length: NC }, (_, j) => { const f = (j / NC) * 2 * Math.PI - Math.PI, i = tourCou.findIndex(([g]) => g > f), n = tourCou.length, [g, x] = tourCou[(i < 1 ? n : i) - 1], [d, y] = tourCou[i < 0 ? 0 : i], tour = (t) => (t + 4 * Math.PI) % (2 * Math.PI); return [x, y, tour(f - g) / (tour(d - g) || 1)]; });
  return { sommets, ecart, tous, tri, coupes, bord, cou, taille: [...libres.values()], ourlet };
}
/* Polo porté : à chaque image, la peau du patron se déforme comme celle du corps ; le tissu s'en décolle, s'écarte des cuisses fléchies et reçoit ses ourlets. */
function polo(scene, P, matrices) {
  const { sommets, ecart, tous, tri, coupes, bord, cou, taille, ourlet } = patronPolo ||= taillerPolo(), { debut, reperes, valeurs } = modeleEpaule;
  const N = sommets.length, idx = [...tri], tronc = [], plis = new Map(), manches = [], bords = [], v = new T.Vector3(), haut = new T.Vector3(), dehors = new T.Vector3(), inv = new T.Matrix4();
  const bande = (x, y, a, b) => idx.push(y, x, a, y, a, b);
  let nb = N + coupes.length;
  for (const l of [bord.G, bord.D]) {
    const dans = new Map([...new Set(l.flat())].map((k) => [k, nb++]));
    for (const [x, y] of l) bande(x, y, dans.get(x), dans.get(y));
    manches.push([...dans]);
  }
  const col = nb, tour = cou.map(() => new T.Vector3()); nb += NC * COL.length;
  for (let j = 1; j < COL.length; j++) for (let i = 0; i < NC; i++) { const k = (i + 1) % NC, a = col + (j - 1) * NC, b = col + j * NC; bande(a + i, a + k, b + i, b + k); }
  const anneaux = new Map([...ourlet].map(([k, l]) => [k, [k, ...l.map((q) => { bords.push([nb, q]); return nb++; })]]));
  for (const [x, y] of taille) { const a = anneaux.get(x), b = anneaux.get(y); for (let j = 1; j < a.length; j++) bande(a[j - 1], b[j - 1], a[j], b[j]); }
  sommets.forEach((i, k) => {
    const j = 4 * debut[i], r = reperes[debut[i]], seul = debut[i + 1] === debut[i] + 1;
    if (r === 0 && seul && valeurs[j + 1] < 0.04) tronc.push([k, V3([valeurs[j], valeurs[j + 1] + 0.22, valeurs[j + 2]])]);
    if ([2, 3, 24, 25].includes(r) && !seul) plis.set(k, []);
  });
  for (let i = 0; i < tous.length; i += 3) { const [a, b, c] = [tous[i], tous[i + 1], tous[i + 2]]; plis.get(a)?.push(b); plis.get(b)?.push(c); plis.get(c)?.push(a); }
  const bas = [...tronc.filter(([, q]) => q.y < 0.13), ...bords].map(([k]) => k);
  const geo = new T.BufferGeometry(), pos = new T.BufferAttribute(new Float32Array(3 * nb), 3), p = pos.array, nor = new Float32Array(3 * N);
  geo.setAttribute('position', pos.setUsage(T.DynamicDrawUsage)); geo.setIndex(idx);
  P.polo = maille(geo, M.polo, scene); P.polo.frustumCulled = false;
  // os qui porte chaque sommet, pour les mesures de tests/tog-poses
  const porteur = (k) => { let m = debut[sommets[k]]; for (let j = m; j < debut[sommets[k] + 1]; j++) if (valeurs[4 * j + 3] > valeurs[4 * m + 3]) m = j; const r = reperes[m]; return r === 3 || r === 4 ? P.bras.G.haut : r === 25 || r === 26 ? P.bras.D.haut : P.thorax; };
  const porteurs = P.polo.userData.porteurs = Array.from({ length: nb }, (_, k) => (k < N ? porteur(k) : k < N + coupes.length ? porteur(coupes[k - N][0]) : P.thorax));
  manches.forEach((l) => l.forEach(([k, d]) => { porteurs[d] = porteurs[k]; })); for (const [k, q] of [...tronc, ...bords]) if (q.y < 0.11) porteurs[k] = P.racine;
  return () => {
    for (let i = 0; i < N; i++) {
      let x = 0, y = 0, z = 0;
      for (let k = debut[sommets[i]]; k < debut[sommets[i] + 1]; k++) {
        const m = matrices[reperes[k]], j = k * 4, a = valeurs[j], b = valeurs[j + 1], c = valeurs[j + 2], w = valeurs[j + 3];
        x += w * (a * m[0] + b * m[4] + c * m[8] + m[12]); y += w * (a * m[1] + b * m[5] + c * m[9] + m[13]); z += w * (a * m[2] + b * m[6] + c * m[10] + m[14]);
      }
      p[3 * i] = x; p[3 * i + 1] = y; p[3 * i + 2] = z;
    }
    for (const [k, q] of tronc) P.souple(q).toArray(p, 3 * k);
    for (const [k, l] of plis) for (let j = 0; j < 3; j++) { let s = 0; for (const q of l) s += p[3 * q + j]; p[3 * k + j] = 0.55 * p[3 * k + j] + 0.45 * s / l.length; }
    nor.fill(0);
    for (let i = 0; i < tous.length; i += 3) {
      const a = 3 * tous[i], b = 3 * tous[i + 1], c = 3 * tous[i + 2], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], wx = p[c] - p[a], wy = p[c + 1] - p[a + 1], wz = p[c + 2] - p[a + 2];
      const x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; for (const k of [a, b, c]) { nor[k] += x; nor[k + 1] += y; nor[k + 2] += z; }
    }
    for (let i = 0; i < N; i++) { const k = 3 * i, e = ecart[i] / (Math.hypot(nor[k], nor[k + 1], nor[k + 2]) || 1); for (let j = 0; j < 3; j++) p[k + j] += e * nor[k + j]; }
    for (const [k, q] of bords) v.copy(q).applyMatrix4(P.racine.matrixWorld).toArray(p, 3 * k);
    for (const h of [P.hancheD, P.hancheG]) {
      inv.copy(h.matrixWorld).invert();
      for (const k of bas) { v.fromArray(p, 3 * k).applyMatrix4(inv); const d = Math.hypot(v.x / 0.075, v.z / 0.112), f = seg(v.y, 0.02, -0.02); if (d < 1 && f && v.y > -0.43) { const g = 1 + f * (1 / Math.max(d, 0.08) - 1); v.x *= g; v.z *= g; v.applyMatrix4(h.matrixWorld).toArray(p, 3 * k); } }
    }
    coupes.forEach(([a, b, t], i) => { for (let j = 0; j < 3; j++) p[3 * (N + i) + j] = p[3 * a + j] + t * (p[3 * b + j] - p[3 * a + j]); });
    for (const l of manches) {
      v.set(0, 0, 0); for (const [k] of l) { v.x += p[3 * k]; v.y += p[3 * k + 1]; v.z += p[3 * k + 2]; } v.divideScalar(l.length); const c = v.toArray();
      for (const [k, d] of l) for (let j = 0; j < 3; j++) p[3 * d + j] = 0.9 * p[3 * k + j] + 0.1 * c[j];
    }
    // col : bord de l'encolure lissé, un peu plus bas sous le menton
    cou.forEach(([a, b, t], i) => tour[i].fromArray(p, 3 * a).lerp(v.fromArray(p, 3 * b), t));
    for (let t = 0; t < 3; t++) { const l = tour.map((q) => q.clone()); tour.forEach((q, i) => q.multiplyScalar(0.5).addScaledVector(l[(i + 1) % NC], 0.25).addScaledVector(l[(i + NC - 1) % NC], 0.25)); }
    v.set(0, 0, 0); for (const q of tour) v.addScaledVector(q, 1 / NC);
    haut.set(0, 1, 0.1).transformDirection(P.thorax.matrixWorld);
    tour.forEach((q, i) => {
      dehors.subVectors(q, v).addScaledVector(haut, -dehors.dot(haut)).normalize(); const f = 1 - 0.45 * Math.exp(-(((i / NC - 0.5) / 0.07) ** 2));
      COL.forEach(([h, d], j) => { for (let k = 0; k < 3; k++) p[3 * (col + j * NC + i) + k] = q.getComponent(k) + (h > 0 ? f * h : h) * haut.getComponent(k) + (0.0015 + d) * dehors.getComponent(k); });
    });
    pos.needsUpdate = true; geo.computeVertexNormals();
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
  if (P.prat) {
    geo.setAttribute('membre', new T.BufferAttribute(Float32Array.from({ length: n }, (_, i) => lelongDuBras(i)), 1));
    P.voiles = [M.fond3, M.teint3].map((mat, k) => { const m = maille(geo, mat, scene); m.renderOrder = 5 + k; m.frustumCulled = m.visible = false; m.receiveShadow = m.userData.doublure = true; return m; });
    P.boules = ['G', 'D'].map(() => { const m = ell(scene, [0, 0, 0], [1, 1, 1], M.boule); m.castShadow = m.visible = m.matrixAutoUpdate = false; m.userData.doublure = true; return m; });
  }
  const os = [P.thorax.matrixWorld, P.tete.matrixWorld], fondPoignet = new T.Matrix4().makeScale(0.0254, 0.012, 0.021).setPosition(0, 0.2176, -0.0015);
  const bras = ['G', 'D'].map((c, i) => {
    const s = c === 'G' ? 1 : -1, B = P.bras?.[c], main = B ? B.H : P['main' + c], boule = P.boules?.[i];
    const clav = new T.Matrix4(), haut = new T.Matrix4(), deltoide = new T.Matrix4();
    const coude = new T.Matrix4(), milieu = new T.Matrix4(), poignet = new T.Matrix4();
    os.push(clav, deltoide, haut, coude, milieu, poignet, main.g.matrixWorld);
    const pouce = main.pouce;
    for (const pivot of [pouce.p0, pouce.p1, pouce.p2, ...main.doigts.flatMap((d) => d.ch)]) os.push(pivot.matrixWorld);
    const ep = P['epaule' + c], co = B ? B.bas : P['coude' + c];
    const { repos, axe, lat } = brasAuRepos(s);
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
      if (boule) { boule.matrix.multiplyMatrices(poignet, fondPoignet); boule.matrixWorldNeedsUpdate = true; }
    };
  });
  const scapula = new T.Matrix4();
  os.push(scapula);
  const data = P.prat ? valeurs.slice() : valeurs;
  // Amincir le bras sous la manche du polo, sinon la peau la traverse quand le bras est levé.
  if (P.prat) for (let k = 0; k < debut[n]; k++) {
    if (![3, 4, 25, 26].includes(reperes[k])) continue;
    const j = k * 4, facteur = 1 - 0.35 * seg(data[j + 1], 0.15, 0.12);
    data[j] *= facteur; data[j + 2] *= facteur;
  }
  // Bas du dos : il suit le bassin, puis la charnière lombaire, puis le thorax.
  const bas = [];
  if (!P.prat) for (let i = 0; i < n; i++) {
    const j = debut[i] * 4;
    if (reperes[debut[i]] === 0 && debut[i + 1] === debut[i] + 1 && data[j + 1] < 0.04) bas.push([3 * i, V3([data[j], data[j + 1] + 0.22, data[j + 2]])]);
  }
  if (!P.prat) { const sous = new Float32Array(n); for (const [i, v] of bas) sous[i / 3] = seg(v.y, 0.068, 0.056); geo.setAttribute('sous', new T.BufferAttribute(sous, 1)); }
  const matrices = os.map((m) => m.elements), utiles = Uint16Array.from(new Set(P.prat ? praticien : patient)), vetir = P.prat && polo(scene, P, matrices);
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
    for (const i of utiles) {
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
    if (vetir) vetir();
  };
}

/* ---------- le corps ----------
   Repère « debout » : +Y vers la tête, +Z vers l'avant, côté droit en -X ; origine : centre des hanches.
   Squelette de pivots ; la peau, le short et le pantalon sont les maillages des modèles, le polo est tourné au tour. */
// Chevelure courte. La ligne d’implantation descend derrière l’oreille et
// les sillons, plus marqués sur le dessus, suivent la courbure du crâne.
function cheveuxCourts(P) {
  const geo = new T.SphereGeometry(1, 112, 36), p = geo.attributes.position;
  const col = new Float32Array(p.count * 3), signe = P.prat ? -1 : 1;
  for (let i = 0; i < p.count; i++) {
    const a = (i % 113) / 112 * PI2 - PI / 2, u = 1 - (1 - Math.floor(i / 113) / 36) ** 1.5; // anneaux serrés vers le bord : ligne nette sur la peau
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
function chausser(ch) {
  ell(ch, [0, -0.046, -0.02], [0.033, 0.035, 0.044], M.chaussure);
  ell(ch, [0, -0.06, 0.05], [0.043, 0.03, 0.1], M.chaussure);
  ell(ch, [0, -0.066, 0.128], [0.047, 0.023, 0.045], M.chaussure);
  ell(ch, [0, 0.0, -0.004], [0.037, 0.045, 0.043], M.pantalon);
  ell(ch, [0, -0.084, 0.054], [0.05, 0.011, 0.132], M.semelle);
}
function corps(scene, prat) {
  const P = { prat };
  P.g = grp(scene); P.racine = grp(P.g);
  P.tronc = grp(P.racine, [0, 0.12, 0]);
  P.thorax = grp(P.tronc, [0, 0.1, 0]);
  P.tete = grp(P.thorax, [0, 0.452, 0.012]);
  visage(P);
  for (const [c, s] of [['D', -1], ['G', 1]]) {
    const ep = grp(P.thorax, [s * 0.178, 0.305, -0.008]); ep.rotation.order = 'ZXY'; P['epaule' + c] = ep;
    if (!prat) {
      const co = grp(ep, [0, -0.28, 0]), po = grp(co, [0, -0.25, 0]);
      P['coude' + c] = co; P['poignet' + c] = po; P['main' + c] = main(po, c);
    }
    const ha = grp(P.racine, [s * 0.088, -0.012, 0]), ge = grp(ha, [0, -0.43, 0]), ch = grp(ge, [0, -0.41, 0]);
    P['hanche' + c] = ha; P['genou' + c] = ge; P['cheville' + c] = ch;
    P['medio' + c] = grp(ch, PIED[0]); P['avant' + c] = grp(P['medio' + c], PIED[1]); P['orteils' + c] = grp(P['avant' + c], PIED[2]);
    if (prat) chausser(ch);
  }
  jambes(scene, P);
  // Un point du dos ou du ventre (repère du bassin) selon la courbure de la colonne lombaire, dans le repère du monde.
  const a = new T.Vector3(), b = new T.Vector3(), t = new T.Vector3();
  P.souple = (v) => {
    const kb = 1 - doux(seg(v.y, 0.05, 0.16)), kt = doux(seg(v.y, 0.1, 0.24));
    t.set(0, 0, 0);
    if (kb) t.addScaledVector(a.copy(v).applyMatrix4(P.racine.matrixWorld), kb);
    if (kt) t.addScaledVector(b.set(v.x, v.y - 0.22, v.z).applyMatrix4(P.thorax.matrixWorld), kt);
    if (kb + kt < 1) t.addScaledVector(a.set(v.x, v.y - 0.12, v.z).applyMatrix4(P.tronc.matrixWorld), 1 - kb - kt);
    return t;
  };
  return P;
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
  const P = corps(scene, true);
  P.g.position.set(o.x || 0, 0, o.z || 0); P.g.rotation.y = o.face || 0;
  if (o.assis) assis(P, o); else debout(P, o);
  P.bras = {};
  for (const [c, s] of [['D', -1], ['G', 1]]) {
    const haut = grp(scene), bas = grp(scene);
    P.bras[c] = { s, haut, bas, H: main(scene, c), L1: 0.3, L2: 0.27, epaule: P['epaule' + c] };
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
/* une prise : { ancre, partie (paume, talon, thenar, hypo, pouce, indexBout…), paume : direction vers laquelle la paume regarde,
   doigts : direction des doigts (repère de l'ancre), pose : forme de la main (POSES), coude : [latéral, bas, arrière] pour placer le coude }. */
function resoudre(pr, cote, s) {
  const B = pr.bras[cote], H = B.H, Q = new T.Quaternion(), W = new T.Vector3(), m = new T.Matrix4();
  if (H.spec !== s) { H.poser(s.pose || 'plat', s.plie, s.anglesPouce); H.spec = s; s._l = null; }
  if (!s._l) {
    H.g.position.set(0, 0, 0); H.g.quaternion.identity(); H.g.updateMatrixWorld(true);
    s._l = H.parties[s.partie || 'paume'].getWorldPosition(new T.Vector3());
  }
  const q = s.ancre.getWorldQuaternion(new T.Quaternion()), z = V3(s.paume).applyQuaternion(q).normalize(), f = V3(s.doigts).applyQuaternion(q);
  const y = f.addScaledVector(z, -f.dot(z)).normalize().negate(), x = new T.Vector3().crossVectors(y, z);
  Q.setFromRotationMatrix(m.makeBasis(x, y, z));
  s.ancre.getWorldPosition(W).sub(s._l.clone().applyQuaternion(Q));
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

/* ---------- les scènes : une par technique, dans anim3d-suite.js ----------
   construire(c) installe la scène et renvoie { cam, cible, detail, cycle, etapes, maj(p) } ; p va de 0 à 1 sur un cycle. */
const H = 0.78; // hauteur de la table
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

// Liste connue avant de charger les scènes : elle dit quelles techniques ont une animation.
const SCENES = new Set(('ep-gh-levier ep-gh-locomotive ep-sc-clavicule e1-denoyautage e1-gh-dd e1-gh-pv e1-scap-pv e1-scap-dl '
  + 'co-circum co-flex-ext co-tr-post co-tr-ant co-mio po-rui po-rc-glis po-rc-circ po-mc-glis po-mc-circ po-carpe-compr po-carpe-ouv po-meta po-tm po-doigts '
  + 'ba-circ-iliaque ba-circ-berceau ba-cuillere-long ba-cuillere-col ba-triple-flex ba-grand-levier ba-circ-pv ba-rot-pv ba-si-pv ba-si-dd ba-si-pompage ba-si-volant '
  + 'ge-tire-fesse ge-essorage ge-patella ge-fibula ge-ft-pv '
  + 'ch-tfi ch-tt-gliss ch-tt-decoapt ch-tire-botte ch-triangle ch-tt-pv ch-sous-tal ch-talo-nav ch-chopart-global ch-nav-pv ch-cub-pv ch-cuneo-1 ch-cuneo-3 ch-lisfranc-m1 ch-lisfranc-global ch-inter-meta '
  + 'lo-rolling lo-circ-hanche lo-psoas lo-etir-long lo-etir-trans lo-flexion-dl lo-flex-ext-dl lo-incl-dl lo-assis '
  + 'th-rolling th-ms-mob th-paravert th-trapeze th-ext th-assis').split(' '));
let D = null, promesseSuite;
function chargerSuite() {
  if (!promesseSuite) promesseSuite = Promise.all([charger(), import('./anim3d-suite.js?v=be534d42'), chargerEpaule(), chargerJambes()])
    .then(([, m]) => {
      D = m.default({ T, M, V3, PI, PI2, H, rad, clamp, seg, doux, S, grp, maille, ell, osEntre, arc, fleche, opa, orienter, orienterMain, monde, ik, phase, transfert, arcTemps, tours, fenetre, ombresDesMains, chaise });
    }).catch((e) => { promesseSuite = null; throw e; });
  return promesseSuite;
}

/* ---------- vues : moteur partagé, caméra orbitale, étiquettes, boucle ---------- */
function moteur() {
  if (R) return R;
  R = new T.WebGLRenderer({ antialias: !leger(), alpha: true, stencil: true, powerPreference: 'low-power' });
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
    // praticien qui barre la vue : il s'efface, ou revient, en un cinquième de seconde
    if (v.percee !== v.barree) { const pas = Math.min(50, now - v.vu) / 200; v.percee += clamp(v.barree - v.percee, -pas, pas); v.sale = true; }
    v.vu = now;
    if (v.lecture || v.sale) { dessiner(v); v.sale = false; }
    if (v.percee !== v.barree) encore = true;
  }
  if (encore) relancer();
}
// La vue est-elle barrée par le praticien ? Écart entre son corps, en volumes simples, et les lignes qui vont de la caméra au milieu de l'image et à l'articulation.
function percee(v) {
  const P = v.praticien, C = v.cam.position, a = new T.Vector3(), b = new T.Vector3(), q = new T.Vector3(); if (!P) return;
  const ligne = (w) => { const axe = new T.Vector3(w.x, w.y, w.z).sub(C), L = axe.length(); return [axe.divideScalar(L), L - 0.12]; };
  const centre = ligne(v.cible), foyer = FOYER.value.w < 10 ? ligne(FOYER.value) : centre, marge = v.barree ? 0.03 : 0;
  const barre = (volumes, lignes) => volumes.some(([g, ya, h, yb, r]) => {
    g.localToWorld(a.set(0, ya, 0)); h.localToWorld(b.set(0, yb, 0));
    for (let k = 0; k < 5; k++) for (const [axe, L] of lignes) { q.lerpVectors(a, b, k / 4).sub(C); if (q.addScaledVector(axe, -clamp(q.dot(axe), 0, L)).length() - r < marge) return true; }
    return false;
  });
  const corps = [[P.racine, -0.05, P.thorax, 0.3, 0.16], [P.tete, 0.02, P.tete, 0.17, 0.1]];
  for (const c of 'DG') corps.push([P['hanche' + c], 0, P['genou' + c], 0, 0.08], [P['genou' + c], 0, P['cheville' + c], 0, 0.055]);
  // jamais à la vue de départ, réglée pour tout montrer ; en gros plan, un haut de bras suffit à cacher l'articulation
  const depart = Math.cos(v.az - v.depart[0]) > 0.985 && Math.abs(v.el2 - v.depart[1]) < 0.1;
  if (!depart && (barre(corps, [centre, foyer]) || (v.r < 0.75 * v.r0 && barre(Object.values(P.bras).map(({ haut, bas }) => [haut, 0, bas, 0, 0.055]), [foyer])))) { v.barree = 1; v.barrage.copy(C); }
  else if (!v.barrage.equals(C)) v.barree = 0; // effacé, il le reste tant que la caméra ne bouge pas : sinon il clignoterait à chaque passage du geste
  if (v.reduit) v.percee = v.barree;
}
function dessiner(v) {
  try { v.maj(v.p); } catch (e) { /* une erreur de pose ne doit pas bloquer la page */ }
  v.scene.updateMatrixWorld(true); FOYER.value.set(0, 0, 0, 1e3);
  try { v.bras.forEach((b) => b()); } catch (e) { /* idem */ }
  percee(v);
  const r = moteur(), P = v.praticien, efface = doux(v.percee);
  if (r.__l !== v.l || r.__h !== v.h) { r.setSize(v.l, v.h, false); r.__l = v.l; r.__h = v.h; }
  const image = (opacite, mode) => { r.render(v.scene, v.cam); v.ctx.globalAlpha = opacite; v.ctx.globalCompositeOperation = mode; v.ctx.drawImage(r.domElement, 0, 0, v.l, v.h); };
  v.ctx.clearRect(0, 0, v.l, v.h);
  const voile = leger() ? 0 : VOILE * seg(v.r / v.r0, 0.58, 0.95), opacite = 1 - (1 - voile) * efface; // plus rien de son corps en gros plan, ni en mode économie
  r.shadowMap.autoUpdate = efface < 1; // effacé, le praticien ne porte plus d'ombre : celles de l'image sans son corps servent aux deux
  if (opacite > 0) image(opacite, 'source-over');
  if (efface) {
    const montrer = (corps) => { P.corps.forEach((m) => { m.visible = corps; }); [...P.voiles, ...P.boules].forEach((m) => { m.visible = !corps; }); SANS_CORPS.value = +!corps; };
    r.shadowMap.autoUpdate = true; montrer(false); image(1, 'destination-over'); montrer(true);
  }
  const w = new T.Vector3(), L = v.cadre.clientWidth, Hh = v.cadre.clientHeight;
  v.etiq.forEach((e) => {
    e.obj.getWorldPosition(w); w.project(v.cam);
    const vis = w.z < 1 && Math.abs(w.x) < 1.05 && Math.abs(w.y) < 1.05;
    e.s.style.display = vis ? '' : 'none';
    if (vis) e.s.style.transform = 'translate(' + Math.round((w.x + 1) / 2 * L) + 'px,' + Math.round((1 - w.y) / 2 * Hh) + 'px) translate(-50%,-50%)';
  });
  v.curseur.value = Math.round(1000 * v.p);
  const et = v.etapes.find((x) => v.p >= x[0] && (v.p < x[1] || x[1] === 1)) || v.etapes[0];
  if (et && v.leg.textContent !== et[2]) {
    v.leg.textContent = et[2];
    v.curseur.setAttribute('aria-valuetext', et[2]);
    v.numero.textContent = (v.etapes.indexOf(et) + 1) + ' / ' + v.etapes.length;
  }
}
function fermer(v) {
  VUES.delete(v);
  if (v.obs) v.obs.disconnect();
  if (v.ro) v.ro.disconnect();
  // matières non libérées : leurs programmes graphiques, une trentaine en tout, servent au geste suivant, affiché plus vite
  v.scene.traverse((o) => { if (o.geometry && o.geometry !== SPH) o.geometry.dispose(); if (o.isLight && o.shadow) o.shadow.dispose(); });
}
function placerCam(v) {
  const c = v.cible, r = v.r;
  v.cam.position.set(c.x + r * Math.cos(v.el2) * Math.sin(v.az), c.y + r * Math.sin(v.el2), c.z + r * Math.cos(v.el2) * Math.cos(v.az));
  v.cam.lookAt(c);
}
async function monter(el, id, o) {
  o = o || {};
  if (!SCENES.has(id)) return null;
  const jeton = String(Math.random()).slice(2);
  el.dataset.jeton = jeton;
  el.innerHTML = '<p class="anim-titre"><b>Animation 3D</b><span>Glisser pour tourner</span></p><div class="v3d-cadre"><canvas class="v3d" role="img" aria-label="Animation en trois dimensions de la technique"></canvas><div class="v3d-calque" aria-hidden="true"></div><p class="v3d-attente">Préparation de la 3D…</p></div>'
    + '<div class="v3d-temps"><span aria-hidden="true"></span><input type="range" aria-label="Déroulement du geste" min="0" max="1000" value="0" disabled></div>'
    + '<div class="anim-bas"><p class="anim-leg"></p><div class="anim-btns"><button type="button" data-a="lecture" aria-pressed="false">Pause</button><button type="button" data-a="lent" aria-pressed="false">Ralenti</button><button type="button" data-a="detail" aria-pressed="false">Gros plan</button><button type="button" data-a="vue">Recentrer</button>' + (o.basculer ? '<button type="button" data-a="schema">Schéma 2D</button>' : '') + '</div></div>';
  if (o.basculer) el.querySelector('[data-a="schema"]').onclick = o.basculer;
  try { await chargerSuite(); } catch (e) { if (el.dataset.jeton === jeton && o.repli) o.repli(); return null; }
  if (el.dataset.jeton !== jeton || !el.isConnected) return null;
  const scene = new T.Scene();
  const v = { el, jeton, scene, etiq: [], bras: [], p: 0, p0: 0, t0: 0, vitesse: 1, lecture: true, visible: true, sale: true, l: 0, h: 0, barree: 0, barrage: new T.Vector3(), percee: 0, vu: 0 };
  v.cadre = el.querySelector('.v3d-cadre'); v.canvas = el.querySelector('.v3d'); v.ctx = v.canvas.getContext('2d'); v.leg = el.querySelector('.anim-leg');
  v.curseur = el.querySelector('.v3d-temps input'); v.numero = el.querySelector('.v3d-temps span');
  const calque = el.querySelector('.v3d-calque'), prises = [], regards = [], peaux = [], patients = [];
  const c = {
    scene, prises, peaux, regards,
    table: (x) => table(scene, x),
    patient: (pose, x) => {
      x = x || {};
      const P = corps(scene, false);
      peaux.push(anatomie(scene, P));
      patients.push(P);
      placer(P, pose, x);
      if (pose === 'dd' || pose === 'pv') poseCouche(P, pose); else assis(P, x);
      scene.updateMatrixWorld(true);
      return P;
    },
    praticien: (x) => {
      const deja = new Set(); scene.traverse((m) => deja.add(m));
      const P = v.praticien = praticien(scene, x);
      peaux.push(anatomie(scene, P));
      P.corps = []; scene.traverse((m) => { if (m.isMesh && !deja.has(m) && m !== P.surface && !P.voiles.includes(m) && !P.boules.includes(m)) P.corps.push(m); });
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
    scene.updateMatrixWorld(true);
    // Un nombre entier de respirations par cycle évite un saut à la reprise.
    const souffle = S(v.p, Math.max(1, Math.round(v.cycle / 4400)));
    peaux.forEach((maj) => maj(souffle));
    FOYER.value.set(0, 0, 0, 1e3);
    patients.forEach((P) => P.suivis?.forEach((f) => f()));
  });
  let def;
  try { def = D[id](c); decor(scene, V3(def.cible), c.sol); } catch (e) { fermer(v); if (o.repli) o.repli(); return null; }
  scene.traverse((m) => { if (m.material?.userData?.dedans) m.renderOrder = 1.2; }); // os : après l'intérieur du corps (fenetre())
  v.def = def; v.maj = def.maj; v.cible = V3(def.cible);
  const d = V3(def.cam).sub(v.cible);
  v.r = v.r0 = d.length(); v.el2 = Math.asin(d.y / d.length()); v.az = Math.atan2(d.x, d.z); v.depart = [v.az, v.el2];
  v.cam = new T.PerspectiveCamera(36, 1.6, 0.02, 30); placerCam(v);
  v.etapes = def.etapes; v.cycle = def.cycle;
  // programmes graphiques préparés sans bloquer la page, pendant trois secondes au plus : la première image fera le reste
  try { await Promise.race([moteur().compileAsync(scene, v.cam), new Promise((fin) => { setTimeout(fin, 3000); })]); } catch (e) { /* idem : ne bloque pas la page */ }
  if (el.dataset.jeton !== jeton || !el.isConnected) { fermer(v); return null; }
  el.querySelector('.v3d-attente').remove();
  // taille du canevas : suit la largeur du cadre
  const dim = () => { const dpr = leger() ? 1 : clamp(window.devicePixelRatio || 1, 1.35, 2), L = v.cadre.clientWidth, Hh = v.cadre.clientHeight; if (!L || !Hh) return; v.l = Math.round(L * dpr); v.h = Math.round(Hh * dpr); v.canvas.width = v.l; v.canvas.height = v.h; v.cam.aspect = L / Hh; v.cam.updateProjectionMatrix(); v.sale = true; relancer(); };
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
  if (reduit) { v.lecture = false; v.reduit = true; }
  majBouton();
  bL.onclick = () => { v.lecture = !v.lecture; v.t0 = performance.now(); v.p0 = v.p; majBouton(); v.sale = true; relancer(); };
  bR.onclick = () => { v.p0 = v.p; v.t0 = performance.now(); v.vitesse = v.vitesse === 1 ? 0.45 : 1; bR.setAttribute('aria-pressed', String(v.vitesse !== 1)); relancer(); };
  const initiale = v.r;
  let detail = false;
  function recentrer() {
    const vers = V3(detail ? def.detail : def.cible), fin = detail ? initiale * 0.54 : initiale;
    if (!reduit) {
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
  // Le gros plan garde le temps du geste. Déplacer le curseur arrête la lecture sur la prise choisie.
  v.curseur.disabled = false;
  v.curseur.oninput = () => { v.lecture = false; v.p0 = v.p = Number(v.curseur.value) / 1000; majBouton(); v.sale = true; relancer(); };
  const zoom = el.querySelector('[data-a="detail"]');
  zoom.onclick = () => { detail = !detail; zoom.setAttribute('aria-pressed', String(detail)); recentrer(); };
  VUES.add(v);
  v.t0 = performance.now();
  relancer();
  return v;
}
window.TOG_3D = { existe: (id) => SCENES.has(id), possible: webgl, monter, ids: () => [...SCENES] };
})();
