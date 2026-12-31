/* =====================================================================
   T.O.G. : les scènes 3D des 71 techniques, une fonction D[id] par technique, rangées par région (bassin et hanche, genou, cheville et pied,
   lombaires, coude et poignet, main, dorsales, épaule). Chargé par anim3d.js à la première demande.
   Repères du monde : tête du patient vers -X, plafond +Y. En décubitus dorsal son côté droit est vers +Z, en procubitus vers -Z ; en décubitus latéral
   il est couché sur le côté droit, face à +Z. Le praticien se tient côté +Z ou au bout de la table (+X).
   Une prise = un point de peau trouvé par lancer de rayon, la direction des doigts, puis les réglages mesurés de REGLAGES (place du praticien,
   orientation de la main, coude, flexion de chaque doigt) : ils se recalculent, ils ne se devinent pas (tests/tog-poses/regler.mjs).
   ===================================================================== */
import { REGLAGES } from './anim3d-reglages.js?v=b0de8b8a';

export default function (o) {
const { T, M, V3, PI, PI2, H, rad, clamp, doux, S, grp, maille, ell, osEntre, arc, fleche, opa, orienter, orienterMain, monde, ik, phase, transfert, arcTemps, tours, fenetre, ombresDesMains, chaise } = o;
const D = {};
const vec = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- installation ---------- */
/* Bras libres du patient couché. Posé : coude et poignet au contact de la table, main à plat (u, w : directions horizontales du bras et de l'avant-bras).
   Pendant : le bras s'appuie sur l'arête de la table, d'autant plus incliné que l'épaule en est proche, et l'avant-bras tombe. */
const enPente = ([x, z], d) => { const l = Math.sqrt(1 - d * d) / Math.hypot(x, z); return vec(l * x, d, l * z); };
function brasPose(P, cote, u, w) {
  orienter(P['epaule' + cote], enPente(u, (H + 0.037 - monde(P['epaule' + cote]).y) / 0.28)); orienter(P['coude' + cote], enPente(w, -0.024));
  orienterMain(P['poignet' + cote], vec(0, -1, 0), enPente(w, -0.1)); P['main' + cote].poser('plat');
}
function brasPendant(P, cote, s) {
  const o = monde(P['epaule' + cote]), h = o.y - H, d = 0.335 - Math.abs(o.z), a = Math.acos(0.045 / Math.hypot(h, d)) - Math.atan2(d, h);
  orienter(P['epaule' + cote], enPente([-0.2, s], -Math.sin(a))); orienter(P['coude' + cote], vec(-0.05, -1, s * 0.04));
  orienterMain(P['poignet' + cote], vec(1, 0, -s * 0.3), vec(0, -1, 0)); P['main' + cote].poser('repos', 1);
}
// place du praticien : { x, z, face, penche, fente, avant } ; REGLAGES[id].place la remplace après mesure. « sol » : table réglée plus bas (sol et praticien remontés)
function installer(c, id, pose, x, z, place) {
  const reg = REGLAGES[id] || {};
  c.sol = place.sol || 0;
  if (pose !== 'sans') c.table({ trou: pose === 'pv', sol: c.sol }).position.x = c.tableX = pose === 'dl' ? -0.1 : 0;
  const P = c.patient(pose, { siege: H, x, z }), pr = c.praticien({ fente: 0.5, penche: 0.3, ...place });
  P.actualiserOmbres = ombresDesMains(P.surface, pr);
  c.scene.environmentIntensity = 0.46;
  pr.placer = (l) => { pr.g.rotation.set(0, l[2], 0); pr.g.position.set(l[0], c.sol, l[1]); pr.tronc.rotation.x = l[3]; pr.base = pr.g.quaternion.clone(); pr.sol = pr.g.position.clone(); pr.t0 = l[3]; };
  pr.placer(reg.place || [place.x, place.z, place.face, 0.45 * (place.penche ?? 0.3)]); pr.x0 = pr.thorax.rotation.x; pr.y0 = pr.racine.position.y;
  if (pose === 'dd') {
    brasPose(P, 'D', [0.99, 0.14], [0.99, 0.14]); brasPose(P, 'G', [0.99, -0.14], [0.99, -0.14]);
    ell(P.thorax, [0, 0.55, -0.107], [0.106, 0.128, 0.019], M.table);
  } else if (pose === 'pv') {
    P.tete.rotation.set(0.12, -1.22, 0); P.tete.position.z = 0.009;
    // bras pendant hors de la table quand l'épaule est près du bord, sinon avant-bras posé à côté de la tête : le bassin et le dos restent dégagés
    for (const [cc, s] of [['D', -1], ['G', 1]]) if (s * monde(P['epaule' + cc]).z > 0.14) brasPendant(P, cc, s); else brasPose(P, cc, [-0.25, s * 0.95], [-0.96, -s * 0.24]);
  } else if (pose === 'dl') {
    // Couché sur le côté droit ; le bassin repose sur la table.
    P.racine.position.y = 0;
    P.g.position.set(x, H + 0.168, z); P.g.rotation.set(0, 0, PI / 2);
    P.tronc.rotation.z = -0.09; P.thorax.rotation.z = -0.03; P.tete.rotation.z = 0.2;
    P.epauleD.position.set(-0.15, 0.312, 0.035);
    // bras du dessous posé sur la table, coude au bord au plus, main sous la tête, sur le coussin ; l'autre main repose dessus, devant le thorax
    const e = monde(P.epauleD), t = monde(P.tete), dy = H + 0.04 - e.y, dz = clamp(0.335 - e.z, 0.17, 0.2);
    ell(c.scene, [t.x - 0.17, H + 0.026, t.z], [0.15, 0.044, 0.16], M.table);
    orienter(P.epauleD, vec(-Math.sqrt(0.0784 - dy * dy - dz * dz), dy, dz)); orienter(P.coudeD, enPente([-0.5, -0.87], 0.18)); orienterMain(P.poignetD, vec(0, 1, 0), vec(-0.3, 0, -0.95));
    const o = monde(P.epauleG), but = monde(P.coudeD).lerp(e, 0.3).add(vec(0.075, 0.07, 0.01)), co = ik(o, but, 0.28, 0.25, o.clone().add(vec(0.7, 0, 0.4)));
    orienter(P.epauleG, co.clone().sub(o)); orienter(P.coudeG, but.clone().sub(co)); orienterMain(P.poignetG, vec(0, -1, 0), vec(-1, -0.1, 0.1)); P.mainG.poser('repos', 0.6);
  }
  c.scene.updateMatrixWorld(true);
  const k = { c, id, P, pr, reg };
  k.regard = (obj) => c.regard(pr, obj);
  return k;
}
// direction donnée dans le repère d'un os, exprimée dans le monde
const sens = (parent, x, y, z) => { parent.updateWorldMatrix(true, false); return vec(x, y, z).transformDirection(parent.matrixWorld); };
/* bras du patient au sens clinique (degrés) : rotation de l'humérus (interne < 0 < externe), flexion du coude, pronation < 0 < supination, flexion du poignet.
   À préférer à des directions du monde : l'articulation ne peut pas se retrouver à l'envers. pliDuCoude : direction de l'avant-bras, u étant celle du bras (monde). */
function pliDuCoude(P, cote, u, { rot, coude }) {
  const s = cote === 'G' ? 1 : -1, qt = P.thorax.getWorldQuaternion(new T.Quaternion()), a = u.clone().normalize().applyQuaternion(qt.clone().invert());
  const vers = vec(0, 0, 1).applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0, -1, 0), a)).applyAxisAngle(a, -s * rad(rot));
  return a.multiplyScalar(Math.cos(rad(coude))).addScaledVector(vers, Math.sin(rad(coude))).applyQuaternion(qt);
}
// bras et avant-bras dans ces directions, main au bout
function tendreBras(P, cote, u, w, { pron, poignet = 0 }) {
  const s = cote === 'G' ? 1 : -1, paume = vec().crossVectors(u, w).normalize().multiplyScalar(s).applyAxisAngle(w, -s * rad(pron)), c = Math.cos(rad(poignet)), d = Math.sin(rad(poignet));
  orienter(P['epaule' + cote], u); orienter(P['coude' + cote], w); orienterMain(P['poignet' + cote], paume.clone().multiplyScalar(c).addScaledVector(w, -d), w.clone().multiplyScalar(c).addScaledVector(paume, d));
}
const plierBras = (P, cote, u, x) => tendreBras(P, cote, u, pliDuCoude(P, cote, u, x), x);
// poignet amené à un point : le coude se plie dans le plan que donne la rotation de l'humérus
function brasVers(P, cote, but, x) {
  const o = monde(P['epaule' + cote]), co = ik(o, but, 0.28, 0.25, o.clone().sub(pliDuCoude(P, cote, but.clone().sub(o), { rot: x.rot, coude: 90 })));
  tendreBras(P, cote, co.clone().sub(o).normalize(), but.clone().sub(co).normalize(), x);
}
// main libre posée sur le ventre : le bras traité ne gêne pas le praticien
function mainSurVentre(k, cote) {
  const { P } = k, s = cote === 'D' ? -1 : 1, ep = monde(P['epaule' + cote]);
  const but = P.thorax.localToWorld(vec(s * 0.05, 0.12, 0.13));
  const coude = ik(ep, but, 0.28, 0.25, P.thorax.localToWorld(vec(s * 0.5, 0, 0.02)));
  orienter(P['epaule' + cote], coude.clone().sub(ep)); orienter(P['coude' + cote], but.clone().sub(coude));
  orienterMain(P['poignet' + cote], vec(0, 0, -1).transformDirection(P.thorax.matrixWorld), vec(-s, -0.25, 0.05).transformDirection(P.thorax.matrixWorld));
  P['main' + cote].poser('repos', 0.6);
}
/* membre inférieur : direction de la cuisse et de la jambe (monde). Sans flexion nette, rotule = direction vers laquelle regarde la patella. */
const mBase = new T.Matrix4();
function membre(P, cote, cuisse, jambe, rotule) {
  const ha = P['hanche' + cote], y = cuisse.clone().normalize().negate(), av = (rotule ? rotule.clone() : jambe.clone().negate());
  const z = av.addScaledVector(y, -av.dot(y)).normalize(), x = vec().crossVectors(y, z);
  ha.parent.updateWorldMatrix(true, false);
  ha.quaternion.copy(ha.parent.getWorldQuaternion(new T.Quaternion()).invert()).multiply(new T.Quaternion().setFromRotationMatrix(mBase.makeBasis(x, y, z)));
  const j = jambe.clone().normalize();
  P['genou' + cote].rotation.set(Math.atan2(-j.dot(z), -j.dot(y)), 0, 0);
  ha.updateMatrixWorld(true);
}
const HANCHE = (P, cote) => monde(P['hanche' + cote]);
// amène la cheville à un point : genou dirigé vers « pole »
function chevilleVers(P, cote, but, pole) {
  const h = HANCHE(P, cote), g = ik(h, but, 0.43, 0.41, pole);
  membre(P, cote, g.clone().sub(h), but.clone().sub(g), Math.abs(h.distanceTo(but) - 0.84) < 0.01 ? pole.clone().sub(g) : null);
}
// genou imposé (dans la limite de la longueur de la cuisse), jambe dans une direction
function genouVers(P, cote, but, jambe) { membre(P, cote, but.clone().sub(HANCHE(P, cote)), jambe); }
// pied : direction des orteils et du dos du pied (monde)
function pied(P, cote, orteils, dos) {
  const ch = P['cheville' + cote], z = orteils.clone().normalize(), y = dos.clone().addScaledVector(z, -dos.dot(z)).normalize(), x = vec().crossVectors(y, z);
  ch.parent.updateWorldMatrix(true, false);
  ch.quaternion.copy(ch.parent.getWorldQuaternion(new T.Quaternion()).invert()).multiply(new T.Quaternion().setFromRotationMatrix(mBase.makeBasis(x, y, z)));
  ch.updateMatrixWorld(true);
}
// le corps du praticien bascule autour de ses appuis : ses épaules se déplacent de (dx, dz), ses pieds restent en place
function balancer(pr, dx, dz, bas) {
  const a = vec(dz, 0, -dx).divideScalar(1.35), n = a.length();
  pr.g.quaternion.copy(pr.base);
  if (n > 1e-6) pr.g.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(a.divideScalar(n), n));
  if (bas !== undefined) pr.tronc.rotation.x = pr.t0 + bas;
}
// le praticien s'incline depuis ses hanches : le bassin bascule, les membres inférieurs restent en place
function incliner(pr, a) { pr.racine.rotation.x += a; for (const cc of ['D', 'G']) pr['hanche' + cc].rotation.x -= a; pr.g.updateMatrixWorld(true); }
// praticien assis d'une fesse au bord de la table : pied extérieur au sol, l'autre jambe pend devant le bord
function fesse(pr, cap, tourne, hauteur) {
  pr.racine.position.y = (hauteur ?? H + 0.03) + 0.1;
  pr.racine.rotation.y = cap; pr.tronc.rotation.order = 'YXZ'; pr.tronc.rotation.y = tourne;
  pr.g.updateMatrixWorld(true); pr.y0 = pr.racine.position.y;
}
function jambePrat(pr, cote, genou, chev, orteils) {
  const h = HANCHE(pr, cote), av = genou.clone();
  const g = ik(h, chev, 0.43, 0.41, av);
  membre(pr, cote, g.clone().sub(h), chev.clone().sub(g));
  pied(pr, cote, orteils, vec(0, 1, 0));
}

/* ---------- prises ---------- */
function peauMonde(k) {
  const { c, P } = k, l = [], v = vec();
  c.scene.updateMatrixWorld(true);
  c.peaux.forEach((maj) => maj(0));
  if (P.surface) l.push([P.surface.geometry.attributes.position.array, P.surface.geometry.index.array]);
  for (const m of Object.values(P.tissus || {})) {
    m.skeleton.update();
    const pos = m.geometry.attributes.position, a = new Float32Array(3 * pos.count);
    for (const i of new Set(m.geometry.index.array)) { m.applyBoneTransform(i, v.fromBufferAttribute(pos, i)); v.toArray(a, 3 * i); }
    l.push([a, m.geometry.index.array]);
  }
  return l;
}
// point où la peau est traversée en partant de « de » (repère du parent) dans la direction « vers »
function peau(k, parent, de, vers, max) {
  const l = k.peau || (k.peau = peauMonde(k)), O = parent.localToWorld(V3(de)), d = V3(vers).transformDirection(parent.matrixWorld);
  const a = vec(), b = vec(), e = vec(), n = vec(), h = vec(), q = vec(), s = vec();
  let t = max || 0.2, nn = null;
  for (const [p, idx] of l) for (let i = 0; i < idx.length; i += 3) {
    a.fromArray(p, 3 * idx[i]);
    if (a.distanceToSquared(O) > 0.09) continue;
    b.fromArray(p, 3 * idx[i + 1]).sub(a); e.fromArray(p, 3 * idx[i + 2]).sub(a);
    h.crossVectors(d, e); const det = b.dot(h);
    if (Math.abs(det) < 1e-12) continue;
    s.copy(O).sub(a); const u = s.dot(h) / det;
    if (u < 0 || u > 1) continue;
    q.crossVectors(s, b); const w = d.dot(q) / det;
    if (w < 0 || u + w > 1) continue;
    const r = e.dot(q) / det;
    n.crossVectors(b, e);
    if (r > 0 && r < t && n.dot(d) > 0) { t = r; nn = n.clone().normalize(); }
  }
  return { point: O.addScaledVector(d, nn ? t : 0.06), normale: nn || d };
}
/* main posée : parent suivi, point (résultat de peau, ou coordonnées du parent), direction des doigts (monde), options { partie, pose, plie, paume (monde), leve } */
function tenir(k, cote, parent, ou, doigts, options) {
  const { c, pr, reg } = k, r = reg[cote] || {}, x = options || {};
  parent.updateWorldMatrix(true, false);
  const inv = parent.matrixWorld.clone().invert(), pt = Array.isArray(ou) ? { point: parent.localToWorld(V3(ou)), normale: vec(0, 1, 0) } : ou;
  const paume = x.paume ? V3(x.paume) : pt.normale.clone().negate();
  if (x.leve) pt.point.addScaledVector(paume, -x.leve);
  const ancre = c.ancre(parent, pt.point.clone().applyMatrix4(inv).toArray()), dec = c.ancre(ancre, r.dec || [0, 0, 0]);
  const loc = (v) => v.clone().transformDirection(inv).toArray();
  const { paume: _p, leve: _l, ...reste } = x;
  c.prise(pr, cote, { pose: 'enveloppe', partie: 'paume', ...reste, ancre: dec, paume: loc(paume), doigts: loc(V3(doigts)), ...r, dec: undefined });
  return ancre;
}

// « liens » des réglages : point attendu dans une boîte du repère d'un os (centre, demi-côtés)  ; même chose pour un coude, un poignet ou une pulpe du praticien
const dansBoite = (point, parent, centre, demi) => {
  const l = parent.worldToLocal(point.clone());
  l.fromArray(l.toArray().map((v, i) => clamp(v, centre[i] - demi[i], centre[i] + demi[i])));
  return [point, parent.localToWorld(l), 0];
};
const coudeDans = (k, cote, parent, centre, demi) => dansBoite(monde(k.pr.bras[cote].bas), parent, centre, demi);
// partie : poignet, une des parties de la main, ou le numéro d'un doigt (0 = index, 3 = auriculaire) pour sa pulpe
const partieDans = (k, cote, partie, parent, centre, demi) => { const h = k.pr.bras[cote].H; return dansBoite(monde(partie === 'poignet' ? h.g : h.doigts[partie]?.bout || h.parties[partie]), parent, centre, demi); };

// même chose, le centre étant un point de peau trouvé au départ
const surPeau = (k, cote, partie, parent, de, vers, demi) => { const p = parent.worldToLocal(peau(k, parent, de, vers).point.clone()).toArray(); return () => partieDans(k, cote, partie, parent, p, demi); };

// bras presque tendu : distance de l'épaule au poignet (0,57 m, coude droit) ; sert aussi aux réglages
const brasTendu = (k, cote, d) => [monde(k.pr['epaule' + cote]), monde(k.pr.bras[cote].H.g), d || 0.545];

/* ---------- os montrés sous la peau ---------- */
const os = (par, pos, r, mat, rot) => ell(par, pos, r, mat || M.os, rot);
// genou : fémur, patella, tibia et fibula
function osGenou(P, cote) {
  const m = cote === 'D' ? 1 : -1, f = grp(P['hanche' + cote]), t = grp(P['genou' + cote]), K = { femur: f, tibia: t };
  osEntre(f, [0, -0.1, 0], [0, -0.4, 0.002], 0.0135, M.os);
  for (const s of [-1, 1]) os(f, [s * 0.02, -0.424, -0.006], [0.0175, 0.0205, 0.0255]);
  os(f, [0, -0.41, 0.006], [0.027, 0.022, 0.017]);
  K.patella = grp(f, [0, -0.418, 0.035]); os(K.patella, [0, 0, 0], [0.019, 0.022, 0.0085]);
  os(t, [0, -0.026, -0.002], [0.036, 0.013, 0.024]); os(t, [0, -0.052, 0.012], [0.016, 0.026, 0.015]);
  osEntre(t, [0, -0.04, 0.002], [m * 0.004, -0.39, 0], 0.0125, M.os);
  K.fibula = grp(t, [-m * 0.036, -0.045, -0.014]); os(K.fibula, [0, 0, 0], [0.0105, 0.013, 0.0115]);
  osEntre(K.fibula, [0, -0.004, 0], [m * 0.013, -0.33, 0.008], 0.0062, M.os);
  return K;
}
// cheville et pied : chaque os est un groupe ; m = sens du bord médial
function osPied(P, cote) {
  const m = cote === 'D' ? 1 : -1, ge = P['genou' + cote], ch = P['cheville' + cote], me = P['medio' + cote], av = P['avant' + cote], K = { m };
  const dans = (par, base, l) => l.map(([p, r, rot]) => os(par, [m * p[0] - base[0], p[1] - base[1], p[2] - base[2]], r, M.os, rot ? [rot[0], m * rot[1], m * rot[2]] : null));
  const bm = [0, -0.036, 0.042], ba = [0, -0.048, 0.08];
  K.tibia = grp(ge); osEntre(K.tibia, [0, -0.12, 0], [m * 0.006, -0.392, 0], 0.0115, M.os);
  os(K.tibia, [m * 0.004, -0.396, 0], [0.019, 0.012, 0.018]); os(K.tibia, [m * 0.0185, -0.413, 0.002], [0.0062, 0.0135, 0.0105]);
  K.fibula = grp(ge); osEntre(K.fibula, [-m * 0.026, -0.12, -0.012], [-m * 0.026, -0.4, -0.008], 0.0058, M.os); os(K.fibula, [-m * 0.027, -0.416, -0.007], [0.0075, 0.018, 0.0095]);
  K.talus = grp(ch); dans(K.talus, [0, 0, 0], [[[0.001, -0.009, 0.002], [0.0165, 0.013, 0.022]], [[0.007, -0.021, 0.029], [0.0125, 0.0105, 0.014]]]);
  K.calca = grp(ch); dans(K.calca, [0, 0, 0], [[[-0.002, -0.049, -0.03], [0.0165, 0.02, 0.026]], [[-0.007, -0.042, 0.006], [0.0145, 0.0165, 0.03]]]);
  K.nav = grp(me); dans(K.nav, bm, [[[0.013, -0.03, 0.05], [0.018, 0.0135, 0.0075], [0, 0.25, -0.3]]]);
  K.cub = grp(me); dans(K.cub, bm, [[[-0.019, -0.049, 0.05], [0.012, 0.0115, 0.0165]]]);
  K.cun = [0, 1, 2].map((i) => { const g = grp(me); dans(g, bm, [[[[0.021, -0.042, 0.069], [0.009, 0.0145, 0.0115]], [[0.008, -0.034, 0.067], [0.0068, 0.012, 0.009]], [[-0.005, -0.036, 0.068], [0.0068, 0.0125, 0.0105]]][i]]); return g; });
  const bases = [[0.021, -0.046, 0.084], [0.008, -0.037, 0.08], [-0.005, -0.04, 0.082], [-0.016, -0.05, 0.076], [-0.028, -0.057, 0.07]];
  const tetes = [[0.028, -0.07, 0.136], [0.009, -0.069, 0.142], [-0.008, -0.07, 0.138], [-0.023, -0.071, 0.13], [-0.037, -0.072, 0.12]];
  K.meta = bases.map((b, i) => {
    const pivot = [m * b[0], b[1], b[2]], g = grp(av, [pivot[0] - ba[0], pivot[1] - ba[1], pivot[2] - ba[2]]), t = [m * tetes[i][0] - pivot[0], tetes[i][1] - pivot[1], tetes[i][2] - pivot[2]];
    osEntre(g, [0, 0, 0], t, i ? 0.0048 : 0.0072, M.os); os(g, [0, 0, 0], i ? [0.0062, 0.0075, 0.007] : [0.009, 0.0115, 0.008]); os(g, t, i ? [0.0062, 0.0065, 0.0068] : [0.0095, 0.009, 0.0095]);
    return g;
  });
  K.tout = [K.tibia, K.fibula, K.talus, K.calca, K.nav, K.cub, ...K.cun, ...K.meta];
  return K;
}
// bassin : os coxaux (aile, cavité de la hanche, cadre obturé) et sacrum ; fémur jusqu'au grand trochanter
function osBassin(P, cote) {
  const K = {}, r = P.racine;
  const aile = (s) => {
    const g = grp(r, [s * 0.05, 0.028, -0.055]), w = (x, y, z) => [s * x - s * 0.05, y - 0.028, z + 0.055];
    const geo = new T.SphereGeometry(1, 36, 24), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i), b = p.getY(i), d = p.getZ(i), haut = Math.max(0, b);
      p.setXYZ(i, s * (0.0075 * a + 0.028 * haut * haut + 0.01 * d * haut - 0.016 * d * d), 0.052 * b * (1 - 0.18 * d * d), 0.066 * d * (0.72 + 0.28 * b));
    }
    geo.computeVertexNormals();
    maille(geo, M.os, g, w(0.092, 0.036, -0.006));
    const tube = new T.CatmullRomCurve3([w(0.078, -0.012, -0.012), w(0.07, -0.05, -0.036), w(0.056, -0.077, -0.03), w(0.034, -0.062, 0.012), w(0.012, -0.03, 0.04), w(0.04, -0.012, 0.03)].map(V3), true);
    maille(new T.TubeGeometry(tube, 44, 0.0088, 10, true), M.os, g);
    maille(new T.TorusGeometry(0.0245, 0.0065, 10, 24), M.os, g, w(0.078, -0.012, 0), [0, s * 1.15, 0]);
    return g;
  };
  K.iliaque = aile(cote === 'D' ? -1 : 1); K.autre = aile(cote === 'D' ? 1 : -1);
  K.sacrum = grp(r);
  const geo = new T.SphereGeometry(1, 28, 20), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), l = 0.6 + 0.4 * y; p.setXYZ(i, 0.05 * p.getX(i) * (l + 0.12), 0.056 * y, 0.014 * p.getZ(i) - 0.02 * (1 - y * y) + 0.01 * y); }
  geo.computeVertexNormals();
  maille(geo, M.osFixe, K.sacrum, [0, -0.01, -0.0535]);
  const f = P['hanche' + cote], s = cote === 'D' ? -1 : 1;
  K.femur = grp(f);
  os(K.femur, [-s * 0.004, 0.002, 0], [0.0205, 0.0205, 0.0205]); osEntre(K.femur, [0, 0, 0], [s * 0.036, -0.03, -0.004], 0.0115, M.os);
  os(K.femur, [s * 0.043, -0.026, -0.006], [0.0145, 0.021, 0.0155]); osEntre(K.femur, [s * 0.036, -0.04, -0.004], [s * 0.004, -0.36, 0], 0.013, M.os);
  return K;
}
// rachis lombaire : L1 à L5 (index 1 à 5), replacés à chaque image sur la courbure du bas du dos
const Y_LOMB = (n) => 0.18 - (n - 1) * 0.0305;
function osLombaires(P, scene) {
  const l = [null];
  for (let n = 0; n <= 5; n++) {
    const g = grp(scene);
    maille(new T.CylinderGeometry(0.0215, 0.0225, 0.0215, 24), M.os, g, [0, 0, -0.024], null, [1, 1, 0.78]);
    osEntre(g, [0, 0, -0.044], [0, -0.004, -0.065], 0.0052, M.os);
    os(g, [0, -0.004, -0.0665], [0.005, 0.0105, 0.0058]);
    for (const s of [-1, 1]) osEntre(g, [s * 0.012, 0.002, -0.044], [s * 0.038, 0.004, -0.05], 0.0038, M.os);
    l[n] = g;
  }
  l.maj = () => {
    P.g.updateMatrixWorld(true);
    l.forEach((g, n) => {
      const y = Y_LOMB(n), a = P.souple(vec(0, y, -0.02)).clone(), h = P.souple(vec(0, y + 0.01, -0.02)).clone().sub(a).normalize(), x = P.souple(vec(0.02, y, -0.02)).clone().sub(a).normalize();
      const z = vec().crossVectors(x, h).normalize();
      g.quaternion.setFromRotationMatrix(mBase.makeBasis(x, vec().crossVectors(z, x), z)); g.position.copy(a).addScaledVector(z, 0.02);
      if (l.decale) l.decale(g, n, x, h, z);
      g.updateMatrixWorld(true);
    });
  };
  l.maj();
  return l;
}
/* Muscle en fuseau, effilé à ses deux attaches et aplati contre la peau (normale n) : demi-largeur l, demi-épaisseur e. tracer(points) le déforme sur place, dans le repère de par. */
function fuseau(par, l, e, n) {
  const N = 28, R = 14, m = maille(new T.PlaneGeometry(1, 1, R, N), M.muscle, par), p = m.geometry.attributes.position, c = vec(), t = vec(), a = vec(), b = vec();
  m.renderOrder = 1; m.frustumCulled = false; m.castShadow = false;
  m.tracer = (pts) => {
    const courbe = new T.CatmullRomCurve3(pts);
    for (let i = 0; i <= N; i++) {
      const g = Math.sin(PI * (0.015 + 0.97 * i / N)) ** 0.6; courbe.getPoint(i / N, c); courbe.getTangent(i / N, t); b.copy(n).addScaledVector(t, -n.dot(t)).normalize(); a.crossVectors(b, t);
      for (let j = 0; j <= R; j++) { const f = PI2 * j / R, x = l * g * Math.cos(f), y = e * g * Math.sin(f); p.setXYZ(i * (R + 1) + j, c.x + a.x * x + b.x * y, c.y + a.y * x + b.y * y, c.z + a.z * x + b.z * y); }
    }
    p.needsUpdate = true; m.geometry.computeVertexNormals();
  };
  return m;
}
// les flèches gardent leur couleur ; os mobilisé teinté en dernier quand il est porté par un autre (patella par le fémur, fibula par le tibia)
const teinter = (g, mat) => g.traverse((m) => { if (m.isMesh && !m.parent.userData.mat) m.material = mat; });
// flèche, glissée de quelques centimètres par REGLAGES[id].fleches[rang] pour ne pas traverser un corps
let rang = 0, decalages = null;
const fl = (par, pts, x) => { const g = fleche(par, pts, { r: 0.004, ...x }), i = g.userData.rang = rang++, d = decalages?.[i]; if (d) g.children.forEach((m) => m.position.add(V3(d))); return g; };
// cercle horizontal (monde) de rayon r : dehors puis dedans
const cercle = (f, r) => [r * Math.sin(f), r * (1 - Math.cos(f))];

/* =============== bassin et hanche =============== */
function reposJambes(P, pose) {
  for (const [c, s] of [['D', -1], ['G', 1]]) {
    if (pose === 'dd') { membre(P, c, vec(1, -0.07, -s * 0.05), vec(1, -0.06, -s * 0.05), vec(0, 1, -s * 0.12)); pied(P, c, vec(0.42, 0.88, -s * 0.2), vec(-0.9, 0.42, 0)); }
    else { membre(P, c, vec(1, -0.1, s * 0.05), vec(1, -0.015, s * 0.05), vec(0, -1, 0)); pied(P, c, vec(0.45, -0.9, s * 0.05), vec(-0.9, -0.45, 0)); }
  }
}
/* « Cravater » : genou dans le sillon delto-pectoral interne, jambe sous l'aisselle du praticien ; son bras interne descend en dedans de la cuisse
   et la main revient par l'avant, au-dessus de la patella. flexion = flexion de hanche en degrés, dedans = adduction (m). */
function cravate(c, id, x) {
  x = x || {};
  const k = installer(c, id, 'dd', 0, 0.177, { x: 0.16, z: 0.52, face: -1.95, penche: 0.5, tourne: 0.35, fente: 0.75, avant: 'G', ...x.place });
  const { P, pr } = k;
  reposJambes(P, 'dd'); mainSurVentre(k, 'D');
  const h = HANCHE(P, 'D'), F = rad(x.flexion || 92), g0 = h.clone().add(V3(x.genou || [0.43 * Math.cos(F), 0.43 * Math.sin(F), 0.03 - (x.dedans || 0)]));
  k.sillon = V3(x.sillon || [-0.115, 0.235, 0.115]);
  k.K = osBassin(P, 'D');
  // le genou se déplace de (dx, dz) ; les épaules du praticien l'accompagnent
  k.genou = (dx, dz, suit) => {
    balancer(pr, dx * (suit ?? 1), dz * (suit ?? 1));
    genouVers(P, 'D', g0.clone().add(vec(dx, 0, dz)), V3(x.jambe || [0.86, -0.5, -0.04]));
    P.chevilleD.rotation.x = 0.35;
  };
  k.genou(0, 0);
  k.liens = () => { const l = [[pr.thorax.localToWorld(k.sillon.clone()), monde(P.genouD), 0.07]]; if (k.interne) l.push(coudeDans(k, 'D', P.hancheD, [0.125, -0.2, -0.08], [0.04, 0.1, 0.1])); return l; };
  return k;
}
const mainInterne = (k, y) => { k.interne = true; return tenir(k, 'D', k.P.hancheD, peau(k, k.P.hancheD, [0.004, y || -0.37, 0], [0.3, 0, 1]), [-0.35, 0.75, 0.55], { coude: [0.35, 1, 0.1] }); };

D['ba-circ-iliaque'] = (c) => {
  const k = cravate(c, 'ba-circ-iliaque'), { P, K } = k;
  const ASPECT = peau(k, P.racine, [-0.07, 0.015, 0], [-1, 0, 0.1]);
  tenir(k, 'G', P.racine, ASPECT, [-0.3, -0.75, -0.55], { pose: 'appui', coude: [0.6, 0.4, 0.2] });
  mainInterne(k); k.regard(P.hancheD);
  const f = c.ancre(P.hancheD, [0, 0, 0]); fenetre(P, f, 0.16, 0.3); teinter(K.femur, M.osMob); teinter(K.iliaque, M.osFixe); teinter(K.autre, M.osFixe);
  const trait = fl(c.scene, cerclePts(monde(P.genouD).add(vec(0, 0.09, 0)), 0.09));
  return { cam: [-0.75, 2.02, -1.12], cible: [0.02, 1.13, 0.27], detail: [-0.02, 0.98, 0.3], cycle: 8800, liens: k.liens,
    etapes: [[0, 0.12, 'Hanche à 90°, genou calé dans le sillon delto-pectoral. Main externe étalée sur l’iliaque.'],
      [0.12, 0.55, 'Circumductions internes : le corps du praticien dessine les cercles.'],
      [0.55, 1, 'Circumductions externes. L’iliaque reste fixe sous la main.']],
    maj(p) { const [x, z] = cercle(tours(p, 0.08, 0.53, 0.98, 2, 2), 0.055); k.genou(x, z - 0.03); opa(trait, 0.6); } };
};
D['ba-si-dd'] = (c) => {
  const k = cravate(c, 'ba-si-dd', { flexion: 110 }), { P, K } = k;
  const sulcus = peau(k, P.racine, [-0.046, 0.022, -0.05], [0, 0, -1]);
  tenir(k, 'G', P.racine, sulcus, [-0.12, 0.05, -1], { partie: 'indexBout', pose: 'plat', coude: [0.7, 0.6, 0.1] });
  mainInterne(k); k.regard(P.hancheD);
  fenetre(P, c.ancre(P.racine, [-0.085, 0.01, 0.0]), 0.17, 0.3); teinter(K.iliaque, M.osMob); teinter(K.autre, M.osFixe);
  const post = fl(K.iliaque, arc([-0.075, 0, 0.06], 0.1, 40, 110, 'yz')), ant = fl(K.iliaque, arc([-0.075, 0, 0.06], 0.1, 110, 40, 'yz'));
  return { cam: [-0.62, 1.95, -1.15], cible: [0.02, 1.12, 0.25], detail: [-0.02, 0.96, 0.25], cycle: 9200, liens: k.liens,
    etapes: [[0, 0.12, 'Index et majeur dans le sulcus, en dedans de l’EIPS. Le sacrum est fixé par la table.'],
      [0.12, 0.55, 'Circumduction externe de hanche : l’iliaque part en postériorité.'],
      [0.55, 1, 'Circumduction interne : l’iliaque part en antériorité.']],
    maj(p) {
      const f = tours(p, 0.08, 0.53, 0.98, 2, 2), [x, z] = cercle(f, 0.062), a = (1 - Math.cos(f)) / 2, ext = p < 0.53;
      k.genou(ext ? x : -x, ext ? z : -z * 0.8);
      K.iliaque.rotation.x = rad(ext ? -7 : 6) * a; opa(post, ext ? a : 0); opa(ant, ext ? 0 : a);
    } };
};
D['ba-cuillere-long'] = (c) => {
  const k = cravate(c, 'ba-cuillere-long', { place: { x: 0.2, z: 0.52, face: -1.85, penche: 0.45 }, genou: [0.03, 0.428, 0.01] }), { P, pr, K } = k;
  const pli = peau(k, P.hancheD, [0, -0.115, 0], [0.1, 0, 1]);
  const a = tenir(k, 'D', P.hancheD, pli, [-0.15, -0.25, 0.95], { pose: 'appui', coude: [0.6, 0.6, 0.2] });
  const b = tenir(k, 'G', P.hancheD, pli, [-0.1, -0.15, -1], { pose: 'appui', leve: 0.03, coude: [0.7, 0.5, 0.2] });
  k.regard(P.hancheD);
  fenetre(P, c.ancre(P.hancheD, [-0.03, -0.01, 0]), 0.16, 0.3); teinter(K.femur, M.osMob); teinter(K.iliaque, M.osFixe); teinter(K.autre, M.osFixe);
  const h = HANCHE(P, 'D'), tire = fl(c.scene, [[h.x - 0.02, h.y + 0.13, h.z + 0.13], [h.x + 0.09, h.y + 0.13, h.z + 0.13]]), pousse = fl(c.scene, [[h.x + 0.07, h.y + 0.53, h.z], [h.x - 0.04, h.y + 0.53, h.z]]);
  const x0 = P.hancheD.position.y;
  return { cam: [-0.95, 1.8, -0.95], cible: [0.02, 1.12, 0.27], detail: [0, 1.0, 0.27], cycle: 4200, liens: k.liens,
    etapes: [[0, 0.16, 'Genou contre l’épaule, mains superposées au plus près du pli de l’aine.'],
      [0.16, 0.58, 'Les mains tirent vers les pieds pendant que l’épaule pousse le genou vers la tête.'],
      [0.58, 1, 'Relâcher, puis répéter en rythme.']],
    maj(p) {
      const t = transfert(p, 0.1, 0.45, 0.58, 0.98);
      P.hancheD.position.y = x0 - 0.009 * t; k.genou(-0.045 * t, 0); opa(tire, 0.2 + 0.8 * t); opa(pousse, 0.2 + 0.8 * t);
    } };
};
D['ba-cuillere-col'] = (c) => {
  const k = cravate(c, 'ba-cuillere-col', { place: { x: -0.06, z: 0.6, face: -2.85, penche: 0.35 }, genou: [0.0, 0.425, -0.03], sillon: [-0.1, 0.22, 0.12], jambe: [0.86, -0.5, 0.05] }), { P, K } = k;
  const pli = peau(k, P.hancheD, [0, -0.17, 0], [1, 0, 0.1]);
  tenir(k, 'G', P.hancheD, pli, [0.95, -0.15, -0.2], { pose: 'appui', coude: [0.7, 0.4, 0.1] });
  tenir(k, 'D', P.hancheD, pli, [-0.95, -0.15, -0.2], { pose: 'appui', leve: 0.03, coude: [0.7, 0.4, 0.1] });
  k.regard(P.hancheD);
  fenetre(P, c.ancre(P.hancheD, [-0.03, -0.01, 0]), 0.16, 0.3); teinter(K.femur, M.osMob); teinter(K.iliaque, M.osFixe); teinter(K.autre, M.osFixe);
  const h = HANCHE(P, 'D'), tire = fl(c.scene, [[h.x - 0.12, h.y + 0.26, h.z - 0.04], [h.x - 0.12, h.y + 0.26, h.z + 0.08]]), pousse = fl(c.scene, [[h.x, h.y + 0.53, h.z + 0.05], [h.x, h.y + 0.53, h.z - 0.06]]);
  const x0 = P.hancheD.position.x;
  return { cam: [-0.75, 1.95, -1.05], cible: [0.02, 1.12, 0.3], detail: [0.02, 1.0, 0.27], cycle: 4200, liens: k.liens,
    etapes: [[0, 0.16, 'Genou contre le sternum ou l’épaule, mains superposées en haut de la face interne de la cuisse.'],
      [0.16, 0.58, 'Les mains tirent en dehors, le tronc pousse le genou en dedans, vers l’EIAS opposée.'],
      [0.58, 1, 'Relâcher en gardant une légère adduction, puis répéter en rythme.']],
    maj(p) {
      const t = transfert(p, 0.1, 0.45, 0.58, 0.98);
      P.hancheD.position.x = x0 - 0.008 * t; k.genou(-0.012 * t, -0.045 * t); opa(tire, 0.2 + 0.8 * t); opa(pousse, 0.2 + 0.8 * t);
    } };
};
D['ba-circ-berceau'] = (c) => {
  // table basse : l'avant-bras interne passe sous la jambe, de dehors en dedans, coude près du corps ; le pied dépasse en dedans du bras
  const k = cravate(c, 'ba-circ-berceau', { place: { x: 0.42, z: 0.58, face: -1.8, penche: 0.15, tourne: 0, fente: 0.7, sol: 0.1 }, genou: [-0.01, 0.428, 0.02], jambe: [1, 0.08, -0.08] }), { P, K } = k;
  tenir(k, 'G', P.hancheD, peau(k, P.hancheD, [0, -0.4, 0], [-1, 0, 0.25]), [-0.9, 0.45, -0.3], { coude: [0.5, 1, 0.3] });
  tenir(k, 'D', P.hancheD, peau(k, P.hancheD, [0, -0.4, 0], [1, 0, 0.25]), [-0.7, 0.7, 0.1], { coude: [0.3, 1, 0.3] });
  k.regard(P.hancheD);
  fenetre(P, c.ancre(P.hancheD, [-0.03, -0.01, 0]), 0.16, 0.3); teinter(K.femur, M.osMob); teinter(K.iliaque, M.osFixe); teinter(K.autre, M.osFixe);
  const trait = fl(c.scene, cerclePts(monde(P.genouD).add(vec(0, 0.09, 0)), 0.09));
  return { cam: [-0.95, 1.95, -0.95], cible: [0.12, 1.14, 0.25], detail: [0, 1.12, 0.26], cycle: 8800,
    liens: () => [coudeDans(k, 'D', P.genouD, [-0.08, -0.3, -0.12], [0.04, 0.06, 0.03])],
    etapes: [[0, 0.12, 'Hanche et genou à 90°, jambe posée sur l’avant-bras interne. Les doigts se rejoignent au-dessus de la patella.'],
      [0.12, 0.55, 'Circumductions internes avec le corps, le thorax à distance du membre.'],
      [0.55, 1, 'Circumductions externes, en surveillant le bassin du regard.']],
    maj(p) { const [x, z] = cercle(tours(p, 0.08, 0.53, 0.98, 2, 2), 0.06); k.genou(x, z - 0.03); opa(trait, 0.6); } };
};
function cerclePts(o, r) { const l = []; for (let i = 0; i <= 26; i++) { const a = PI2 * i / 30; l.push([o.x + r * Math.sin(a), o.y, o.z + r * Math.cos(a)]); } return l; }

/* pied à plat sur la table, fixé par la fesse du praticien ; genou fléchi */
function tripleFlexion(c, id, x) {
  const k = installer(c, id, 'dd', -0.12, 0.17, { x: 0.55, z: 0.3, face: -PI / 2, penche: 0.2, fente: 0, ...x.place }), { P, pr } = k;
  reposJambes(P, 'dd'); mainSurVentre(k, 'D');
  const chev = V3(x.cheville || [0.3, H + 0.09, 0.2]);
  k.jambeP = () => { chevilleVers(P, 'D', chev, chev.clone().add(V3(x.pole || [-0.2, 1, 0.12]))); pied(P, 'D', vec(1, 0, 0.12), vec(0, 1, 0)); };
  k.jambeP();
  fesse(pr, 0.95, -0.95 + (x.tourne || 0), H + 0.06);
  const pose = () => {
    const b = pr.g.position;
    jambePrat(pr, 'G', vec(b.x - 0.3, 0.75, b.z + 0.55), vec(b.x - 0.16, 0.09, b.z + 0.42), vec(-0.6, 0, 0.8));
    jambePrat(pr, 'D', vec(b.x - 0.55, 0.85, b.z + 0.6), vec(b.x - 0.26, 0.33, b.z + 0.2), vec(-0.6, -0.4, 0.8));
  };
  pose(); k.assise = pose;
  return k;
}
D['ba-triple-flex'] = (c) => {
  const k = tripleFlexion(c, 'ba-triple-flex', { place: { x: 0.6, z: 0.29, penche: -0.3 } }), { P, pr } = k, K = osBassin(P, 'D');
  const pt = peau(k, P.hancheD, [0, -0.355, 0], [0, 0, 1]);
  tenir(k, 'G', P.hancheD, pt, [-0.35, 0.1, -0.9], { pose: 'entrelace', plie: 0.6, coude: [0.5, 0.5, 0.1] });
  tenir(k, 'D', P.hancheD, pt, [-0.35, 0.1, 0.9], { pose: 'entrelace', plie: 0.6, leve: 0.018, coude: [0.5, 0.5, 0.1] });
  k.regard(c.ancre(P.racine, [0.08, 0.06, 0.08])); k.liens = () => [brasTendu(k, 'D'), brasTendu(k, 'G')];
  fenetre(P, c.ancre(P.hancheD, [-0.03, -0.01, 0]), 0.16, 0.3); teinter(K.femur, M.osMob); teinter(K.iliaque, M.osFixe); teinter(K.autre, M.osFixe);
  const y0 = P.hancheD.position.y, g = monde(P.genouD), tire = fl(c.scene, [[g.x - 0.08, g.y + 0.14, g.z], [g.x + 0.06, g.y + 0.14, g.z]]);
  return { cam: [-0.55, 1.95, -1.35], cible: [0.12, 1.08, 0.2], detail: [0.0, 1.03, 0.22], cycle: 7600, liens: k.liens,
    etapes: [[0, 0.12, 'Assis d’une fesse sur le pied du patient, doigts entrelacés au-dessus de la patella.'],
      [0.12, 0.4, 'Se laisser tomber en arrière, coudes presque tendus : la hanche se met en tension.'],
      [0.4, 0.86, 'Sans perdre la tension, petites tractions en rythme.'],
      [0.86, 1, 'Relâcher.']],
    maj(p) {
      const t = transfert(p, 0.1, 0.36, 0.86, 1), u = clamp((p - 0.4) / 0.46, 0, 1), r = t * (0.72 + 0.28 * Math.sin(PI2 * 4 * u) * Math.min(1, 8 * u, 8 * (1 - u)));
      P.hancheD.position.y = y0 - 0.013 * r; k.jambeP();
      pr.tronc.rotation.x = pr.t0 - 0.13 * r; opa(tire, 0.15 + 0.85 * r);
    } };
};
D['ba-si-pompage'] = (c) => {
  const k = tripleFlexion(c, 'ba-si-pompage', { place: { x: 0.5, z: 0.3, penche: 0.5 }, cheville: [0.26, H + 0.09, 0.2] }), { P, pr } = k, K = osBassin(P, 'D');
  const s = tenir(k, 'G', P.racine, peau(k, P.racine, [-0.046, 0.02, -0.05], [0, 0, -1]), [-0.25, 0.05, -1], { partie: 'indexBout', pose: 'plat', coude: [0.6, 0.6, 0.1] });
  // membre cravaté : le bras interne descend en dedans de la jambe, la main revient par l'avant au-dessus de la patella
  tenir(k, 'D', P.hancheD, peau(k, P.hancheD, [0.004, -0.36, 0], [0.3, 0, 1]), [-0.35, 0.5, 0.75], { coude: [0.35, 1, 0.1] });
  k.regard(P.hancheD); k.liens = () => [coudeDans(k, 'D', P.genouD, [0.12, -0.13, 0], [0.04, 0.09, 0.07])];
  fenetre(P, c.ancre(P.racine, [-0.08, 0.005, -0.01]), 0.17, 0.3); teinter(K.iliaque, M.osMob); teinter(K.autre, M.osFixe);
  const y0 = P.racine.position.y, h = HANCHE(P, 'D'), tire = fl(c.scene, [[h.x + 0.05, h.y + 0.27, h.z + 0.1], [h.x + 0.18, h.y + 0.33, h.z + 0.1]]), i0 = K.iliaque.position.clone();
  return { cam: [-0.75, 1.75, -1.2], cible: [0.05, 1.02, 0.2], detail: [-0.1, 0.93, 0.22], cycle: 3800, liens: k.liens,
    etapes: [[0, 0.14, 'Doigts dans le sulcus, main interne au-dessus de la patella après avoir cravaté le membre.'],
      [0.14, 0.56, 'Reculer : traction dans l’axe du fémur, les doigts tractent les tissus.'],
      [0.56, 1, 'Revenir : les doigts relâchent. Répéter en rythme.']],
    maj(p) {
      const t = transfert(p, 0.08, 0.46, 0.56, 0.98);
      K.iliaque.position.set(i0.x - 0.003 * t, i0.y - 0.006 * t, i0.z + 0.002 * t); k.jambeP();
      s.position.y = s.userData.y0 ?? (s.userData.y0 = s.position.y); s.position.y -= 0.008 * t;
      pr.tronc.rotation.x = pr.t0 - 0.08 * t; opa(tire, 0.15 + 0.85 * t);
    } };
};
D['ba-grand-levier'] = (c) => {
  const k = installer(c, 'ba-grand-levier', 'dd', 0.3, 0.12, { x: 1.36, z: 0.24, face: -PI / 2, penche: 0.12, fente: 0.35, avant: 'G' }), { P, pr } = k, K = osBassin(P, 'D');
  reposJambes(P, 'dd'); mainSurVentre(k, 'D');
  const y0 = P.hancheD.position.y, haut = V3([0.985, 0.17, 0.05]);
  const pose = (t) => { P.hancheD.position.y = y0 - 0.011 * t; membre(P, 'D', haut, haut, vec(0, 1, 0.08)); pied(P, 'D', vec(-0.12, 0.99, 0.06), vec(-1, -0.1, 0)); };
  pose(0);
  tenir(k, 'G', P.chevilleD, peau(k, P.chevilleD, [0, -0.05, -0.02], [0, -0.35, -1]), [-0.9, 0.25, -0.35], { pose: 'berceau', coude: [0.5, 0.6, 0.2] });
  tenir(k, 'D', P.chevilleD, peau(k, P.chevilleD, [0, -0.02, 0.02], [0, 1, 0.8]), [-0.45, -0.1, 0.9], { coude: [0.6, 0.4, 0.2] });
  k.regard(P.hancheD);
  fenetre(P, c.ancre(P.hancheD, [-0.03, -0.01, 0]), 0.16, 0.3); teinter(K.femur, M.osMob); teinter(K.iliaque, M.osFixe); teinter(K.autre, M.osFixe);
  const tire = fl(c.scene, [[0.71, 1.2, 0.24], [0.89, 1.25, 0.24]]);
  return { cam: [-0.15, 1.95, -1.55], cible: [0.76, 1.05, 0.2], detail: [0.33, 0.95, 0.22], cycle: 7600, liens: () => [[pr.racine.localToWorld(vec(-0.05, 0.1, 0.12)), P.chevilleD.localToWorld(vec(0, -0.075, 0)), 0.03]],
    etapes: [[0, 0.12, 'Hanche fléchie de 10 à 20°, pied contre l’EIAS. Une main sous le calcanéus, l’autre sur le dos du pied.'],
      [0.12, 0.4, 'Se laisser tomber en arrière en fléchissant les genoux : la hanche se met en tension.'],
      [0.4, 0.86, 'Petites tractions en rythme, EIAS surveillée du regard.'],
      [0.86, 1, 'Relâcher.']],
    maj(p) {
      const t = transfert(p, 0.1, 0.36, 0.86, 1), u = clamp((p - 0.4) / 0.46, 0, 1), r = t * (0.72 + 0.28 * Math.sin(PI2 * 4 * u) * Math.min(1, 8 * u, 8 * (1 - u)));
      pose(r); balancer(pr, 0.05 * r, 0); opa(tire, 0.15 + 0.85 * r);
    } };
};

/* procubitus, genou à 90° : la main caudale tient la jambe au-dessus de la cheville. cote = membre traité ; le praticien se tient en +Z. */
function jambeLevee(c, id, cote, z, place) {
  const k = installer(c, id, 'pv', 0.1, z, { x: 0.42, z: z + 0.52, face: PI - 0.12, penche: 0.42, fente: 0.5, avant: 'G', ...place }), { P, pr } = k;
  reposJambes(P, 'pv');
  const base = (dx, dz) => { membre(P, cote, vec(1, -0.1, cote === 'D' ? -0.03 : 0.03), vec(dx, 1, dz)); pied(P, cote, vec(1, 0.12, 0), vec(-0.12, -1, 0)); P['cheville' + cote].rotation.y = 0; P['cheville' + cote].rotation.z = 0; };
  base(0, 0);
  k.jambe = base;
  // jambe inclinée de a (vers le praticien) et de b (vers les pieds), en radians : la hanche tourne d'autant
  k.pencheJambe = (a, b) => base(Math.tan(b) / Math.cos(a), Math.tan(a));
  // jambe éloignée : main en dedans et en avant de la cheville, pouce vers le talon, coude bas près du corps
  k.saisir = (x) => cote === 'D'
    ? tenir(k, 'D', P.genouD, peau(k, P.genouD, [0, -0.35, 0], [0.8, 0, 0.6]), [0.6, 0.05, -0.8], { coude: [0.3, 1, 0.2], ...x })
    : tenir(k, 'D', P.genouG, peau(k, P.genouG, [0, -0.35, 0], [-1, 0, 0]), [-0.85, 0.05, -0.5], { coude: [0.7, 0.3, 0.2], ...x });
  return k;
}
D['ba-rot-pv'] = (c) => {
  const k = jambeLevee(c, 'ba-rot-pv', 'D', 0.1, { x: 0.24, z: 0.54, face: PI, penche: 0.35 }), { P } = k, K = osBassin(P, 'D');
  const prise = k.saisir({ coude: [0.6, 0.8, 0.6] }), pivot = vec(-0.8, 0, -0.6);
  tenir(k, 'G', P.racine, peau(k, P.racine, [-0.09, -0.035, -0.02], [-0.8, 0, -0.75]), [-0.35, -0.2, -0.95], { pose: 'appui', coude: [0.6, 0.4, 0.2] });
  k.regard(P.genouD);
  fenetre(P, c.ancre(P.hancheD, [-0.03, -0.01, -0.01]), 0.16, 0.3); teinter(K.femur, M.osMob); teinter(K.iliaque, M.osFixe); teinter(K.autre, M.osFixe);
  const ch = monde(P.chevilleD), trait = fl(c.scene, cerclePts(ch.add(vec(0.04, 0.13, -0.05)), 0.08).map(([x, y, z]) => [x, y, ch.z + 2.2 * (z - ch.z)]));
  return { cam: [-0.75, 2.0, -1.35], cible: [0.28, 1.0, 0.08], detail: [0.1, 0.95, 0.05], cycle: 12800, instants: [0.02, 0.14, 0.19, 0.25, 0.42, 0.64],
    liens: () => [dansBoite(k.pr.sol, c.scene, [0.24, 0, 0.57], [0.05, 1, 0.07])],
    etapes: [[0, 0.1, 'Genou à 90°, prise au-dessus des malléoles. L’autre main sent le grand trochanter.'],
      [0.1, 0.53, 'Circumductions de la jambe : quand elle part en dedans, la hanche tourne en dehors.'],
      [0.53, 1, 'Dans l’autre sens : quand la jambe part en dehors, la hanche tourne en dedans.']],
    maj(p) {
      // 30° en dedans (rotation externe), 48° en dehors (rotation interne)
      const f = tours(p, 0.08, 0.53, 0.98, 1, 1), a = rad(39 * Math.sin(f) - 4.5 * (1 - Math.cos(2 * f))), b = rad(8) * (1 - Math.cos(f));
      k.pencheJambe(a, b); balancer(k.pr, 0.06 * b + (a > 0 ? -0.12 : 0) * Math.sin(a), (a > 0 ? 0.16 : 0.05) * Math.sin(a), a > 0 ? 0 : -0.14 * Math.sin(a)); prise.quaternion.setFromAxisAngle(pivot, 0.8 * Math.max(0, a)); opa(trait, 0.6);
    } };
};
D['ba-si-pv'] = (c) => {
  // praticien à hauteur du bassin, bras tendu à l'aplomb du sacrum ; quand la jambe vient vers lui, il se redresse, le coude droit recule le long du corps et la main pivote sur la cheville
  const k = jambeLevee(c, 'ba-si-pv', 'D', 0.1, { x: 0.2, z: 0.54, face: PI, penche: 0.3 }), { P } = k, K = osBassin(P, 'D');
  const prise = k.saisir({ coude: [0.6, 0.8, 0.6] }), pivot = vec(-0.8, 0, -0.6);
  tenir(k, 'G', P.racine, peau(k, P.racine, [0, -0.035, -0.04], [0, 0, -1]), [-1, 0, -0.12], { partie: 'talon', pose: 'talon', coude: [0.3, 0.4, 0.1] });
  k.regard(P.genouD);
  fenetre(P, c.ancre(P.racine, [-0.06, 0.01, -0.05]), 0.17, 0.3); teinter(K.iliaque, M.osMob); teinter(K.autre, M.osFixe);
  const ouvre = fl(P.racine, [[-0.15, 0.03, -0.1], [-0.19, 0.03, -0.04]]), ferme = fl(P.racine, [[-0.19, 0.03, -0.04], [-0.15, 0.03, -0.1]]);
  return { cam: [-0.75, 2.0, -1.3], cible: [0.25, 1.0, 0.1], detail: [0.08, 0.96, 0.08], cycle: 12800, instants: [0.02, 0.15, 0.2, 0.25, 0.6, 0.65],
    liens: () => [dansBoite(k.pr.sol, c.scene, [0.2, 0, 0.56], [0.05, 1, 0.08])],
    etapes: [[0, 0.1, 'Talon de la main sur le bas du sacrum, coude tendu : le poids du corps le fixe. Genou à 90°.'],
      [0.1, 0.53, 'Jambe en dedans, rotation externe de hanche : la sacro-iliaque bâille en avant.'],
      [0.53, 1, 'Jambe en dehors, rotation interne : l’inverse. La barrière de la hanche est dépassée.']],
    maj(p) {
      const f = tours(p, 0.08, 0.53, 0.98, 2, 2), dedans = p < 0.53, a = (1 - Math.cos(f)) / 2;
      k.pencheJambe(rad(dedans ? 36 : -50) * a, 0.16 * Math.sin(f)); balancer(k.pr, 0.02 * Math.sin(f) + (dedans ? -0.07 : 0.08) * a, (dedans ? 0.05 : -0.13) * a); prise.quaternion.setFromAxisAngle(pivot, rad(dedans ? 28 : 0) * a);
      K.iliaque.rotation.y = rad(dedans ? 6 : -6) * a; opa(ouvre, dedans ? a : 0); opa(ferme, dedans ? 0 : a);
    } };
};
D['ba-circ-pv'] = (c) => {
  const k = installer(c, 'ba-circ-pv', 'pv', 0.1, 0.16, { x: 0.5, z: 0.62, face: PI - 0.25, penche: 0.45, fente: 0.7, avant: 'G' }), { P, pr } = k, K = osBassin(P, 'D');
  reposJambes(P, 'pv');
  const pose = (h, x, z) => { membre(P, 'D', vec(1, 0.24 * h + 0.13 * x - 0.06, -0.05 + 0.13 * z), vec(1, 0.4 + 0.12 * h, -0.04 + 0.05 * z), null); pied(P, 'D', vec(0.75, 0.0, -0.05).add(vec(0, -0.62, 0)), vec(-0.6, -0.8, 0)); };
  pose(1, 0, 0);
  tenir(k, 'D', P.hancheD, peau(k, P.hancheD, [0, -0.33, 0], [0.5, 0, 1]), [-0.35, 0.05, -0.95], { pose: 'berceau', coude: [0.3, 1, 0.1] });
  tenir(k, 'G', P.racine, peau(k, P.racine, [-0.09, -0.03, -0.02], [-0.8, 0, -0.75]), [-0.4, -0.2, -0.95], { pose: 'appui', coude: [0.6, 0.4, 0.2] });
  k.regard(P.hancheD);
  fenetre(P, c.ancre(P.hancheD, [-0.03, -0.01, -0.01]), 0.16, 0.3); teinter(K.femur, M.osMob); teinter(K.iliaque, M.osFixe); teinter(K.autre, M.osFixe);
  const g = monde(P.genouD), tire = fl(c.scene, [[g.x - 0.02, g.y + 0.13, g.z], [g.x + 0.1, g.y + 0.15, g.z]]), trait = fl(c.scene, arc([g.x, g.y + 0.02, g.z], 0.12, 20, 320, 'yz')), y0 = P.hancheD.position.y;
  return { cam: [-0.7, 1.95, -1.35], cible: [0.3, 0.98, 0.1], detail: [0.14, 0.95, 0.06], cycle: 9000,
    etapes: [[0, 0.16, 'Avant-bras en berceau sous le genou, main au-dessus de la patella. L’autre main sur le grand trochanter.'],
      [0.16, 0.3, 'Légère extension de hanche, 10 à 15° au plus, puis légère traction vers les pieds.'],
      [0.3, 1, 'Circumductions : c’est le corps du praticien qui fait le mouvement.']],
    maj(p) {
      const t = transfert(p, 0.06, 0.28, 0.88, 1), f = tours(p, 0.3, 0.6, 0.9, 2, 2), a = p > 0.3 && p < 0.9 ? 1 : 0;
      P.hancheD.position.y = y0 - 0.006 * t; pose(t, 0.6 * a * Math.sin(f), 0.6 * a * (1 - Math.cos(f)) - 0.0);
      balancer(pr, 0.02 * t, 0.03 * a * (1 - Math.cos(f)), 0.03 * a * Math.sin(f)); opa(tire, t * (1 - a)); opa(trait, 0.7 * a);
    } };
};
/* décubitus latéral : praticien face au patient, membres inférieurs du patient sur sa cuisse */
function lateral(c, id, place) {
  const k = installer(c, id, 'dl', -0.05, 0.1, { x: 0.02, z: 0.62, face: PI, penche: 0.3, fente: 0.7, avant: 'G', ...place });
  k.repos = () => { membre(k.P, 'D', vec(1, -0.05, 0.06), vec(1, -0.02, 0.0), vec(0, 0.1, 1)); pied(k.P, 'D', vec(0.5, 0, 0.85), vec(-0.85, 0, 0.5)); };
  k.repos();
  return k;
}
D['ba-si-volant'] = (c) => {
  // praticien penché au ras du bassin : genou du patient contre son EIAS, avant-bras de part et d'autre de l'iliaque comme les mains sur un volant
  const k = lateral(c, 'ba-si-volant', { x: 0.0, z: 0.7, penche: 0.75, fente: 0.9 }), { P, pr } = k, K = osBassin(P, 'G');
  incliner(pr, 0.4);
  const h0 = HANCHE(P, 'G'), pose = (t) => { chevilleVers(P, 'G', h0.clone().add(vec(0.37 - 0.13 * t, -0.1, 0.15)), h0.clone().add(vec(-0.1 - 0.3 * t, -0.02, 1))); pied(P, 'G', vec(0.8, -0.25, 0.55), vec(-0.45, 0.25, 0.85)); };
  pose(0);
  const eips = peau(k, P.racine, [0.05, 0.02, -0.03], [0.1, 0, -1]);
  tenir(k, 'G', K.iliaque, eips, [0.75, -0.55, -0.35], { pose: 'entrelace', plie: 0.5, coude: [0.7, 0.8, 0] });
  tenir(k, 'D', K.iliaque, eips, [-0.75, -0.55, -0.35], { pose: 'entrelace', plie: 0.5, leve: 0.02, coude: [0.7, 0.8, 0] });
  k.liens = () => [coudeDans(k, 'G', P.racine, [0.17, 0.13, 0.17], [0.05, 0.06, 0.07]), coudeDans(k, 'D', P.racine, [0.17, -0.17, 0.17], [0.05, 0.06, 0.07])];
  k.regard(P.racine);
  fenetre(P, c.ancre(P.racine, [0.06, 0.01, -0.02]), 0.16, 0.32); teinter(K.iliaque, M.osMob); teinter(K.autre, M.osFixe);
  const roue = fl(c.scene, arc([-0.05, H + 0.36, 0.1], 0.13, 20, 200, 'xz')), retour = fl(c.scene, arc([-0.05, H + 0.36, 0.1], 0.13, 200, 20, 'xz'));
  return { cam: [-0.55, 2.0, -1.25], cible: [0.05, 1.0, 0.15], detail: [-0.02, 0.98, 0.08], cycle: 5200, liens: k.liens,
    etapes: [[0, 0.1, 'Avant-bras horizontaux autour de l’iliaque, mains jointes en regard de l’EIPS.'],
      [0.1, 0.5, 'Augmenter la fente : la hanche fléchit, l’iliaque se postériorise.'],
      [0.5, 1, 'Revenir : l’iliaque s’antériorise, accompagné par les avant-bras.']],
    maj(p) {
      const t = transfert(p, 0.06, 0.48, 0.52, 0.98), v = p < 0.5;
      pose(t); K.iliaque.rotation.x = rad(5 - 13 * t); balancer(pr, -0.07 * t, 0); opa(roue, v ? t : 0); opa(retour, v ? 0 : 1 - t);
    } };
};

/* =============== genou =============== */
D['ge-tire-fesse'] = (c) => {
  // À califourchon : bas de jambe tenu entre les cuisses du praticien, table basse. e : direction du membre, hors de la table ; w : vers le dehors
  const k = installer(c, 'ge-tire-fesse', 'dd', -0.02, 0.2, { x: 0.6, z: 0.63, face: -2.085, penche: 0.1, fente: 0, sol: 0.12 }), { P, pr } = k, K = osGenou(P, 'D');
  reposJambes(P, 'dd'); mainSurVentre(k, 'D');
  const h0 = HANCHE(P, 'D'), e = vec(0.87, 0, 0.49), w = vec(-0.49, 0, 0.87);
  // la cheville suit les cuisses du praticien : genou plus fléchi quand il avance (v) ; u : genou porté en dehors ou en dedans
  const pose = (t, u, v) => {
    chevilleVers(P, 'D', h0.clone().addScaledVector(e, 0.78 + 0.01 * t - 0.03 * v).add(vec(0, -0.15, 0)), h0.clone().addScaledVector(e, 0.4).add(vec(0, 1, 0)).addScaledVector(w, 0.3 * u));
    P.genouD.position.y = -0.43 - 0.006 * t; pied(P, 'D', vec(0.62, 0.7, 0.35), vec(-0.6, 0.7, -0.34));
  };
  // genoux fléchis, pieds écartés de part et d'autre de la jambe du patient
  const appuis = (t, v) => {
    pr.racine.position.set(0, 0.84 - 0.03 * t, 0.03 * v - 0.02 * t); pr.tronc.rotation.x = pr.t0 - 0.1 * t; pr.g.updateMatrixWorld(true);
    for (const [cc, s] of [['D', -1], ['G', 1]]) jambePrat(pr, cc, pr.g.localToWorld(vec(0.36 * s, 0.5, 0.7)), pr.g.localToWorld(vec(0.25 * s, 0.09, -0.03)), vec(0.3 * s, 0, 1).transformDirection(pr.g.matrixWorld));
  };
  pose(0, 0, 0); appuis(0, 0);
  for (const [cc, m] of [['G', -1], ['D', 1]]) tenir(k, cc, P.hancheD, peau(k, P.hancheD, [0, -0.432, -0.008], [m, 0, 0]), [-0.61, -0.7, -0.34], { pose: 'berceau', plie: 0.7, coude: [0.35, 0.8, 0.3] });
  k.regard(P.genouD);
  fenetre(P, c.ancre(P.hancheD, [0, -0.43, 0]), 0.115, 0.35); teinter(K.tibia, M.osMob); teinter(K.femur, M.osFixe);
  const g = monde(P.genouD), q = (a, r) => g.clone().addScaledVector(w, r * Math.cos(rad(a))).add(vec(0, r * Math.sin(rad(a)), 0)).toArray();
  const tire = fl(c.scene, [-0.09, 0.07].map((d) => g.clone().addScaledVector(e, d).addScaledVector(w, 0.19).add(vec(0, -0.04 - 0.1 * d, 0)).toArray())), trait = fl(c.scene, Array.from({ length: 24 }, (_, i) => q(20 + 300 * i / 23, 0.125)));
  return { cam: [-0.45, 1.75, -0.6], cible: [0.45, 1.0, 0.52], detail: [0.4, 0.95, 0.5], cycle: 9000,
    etapes: [[0, 0.1, 'Bas de la jambe entre les cuisses du praticien, genou déverrouillé, paumes sur les interlignes.'],
      [0.1, 0.3, 'Laisser le poids du corps descendre vers l’arrière : traction.'],
      [0.3, 0.64, 'Garder la traction : circumductions internes.'],
      [0.64, 1, 'Circumductions externes, puis relâcher.']],
    liens: () => [dansBoite(monde(pr.racine), c.scene, [0.6, 0.9, 0.63], [0.03, 1, 0.03])],
    maj(p) {
      const t = transfert(p, 0.08, 0.28, 0.93, 1), f = tours(p, 0.3, 0.63, 0.94, 2, 2), a = p > 0.3 && p < 0.94 ? 1 : 0, v = 1 - Math.cos(f);
      pose(t, Math.sin(f), v); appuis(t, v);
      opa(tire, t * (1 - 0.8 * a)); opa(trait, 0.8 * a);
    } };
};
// genou posé, légèrement fléchi, praticien face au genou, main céphalique (gauche) au-dessus, main caudale (droite) au-dessous
function genouFace(c, id, place) {
  const k = installer(c, id, 'dd', -0.08, 0.2, { x: 0.34, z: 0.66, face: PI, penche: 0.62, fente: 0.4, avant: 'G', ...place }), { P } = k;
  reposJambes(P, 'dd'); mainSurVentre(k, 'D');
  k.K = osGenou(P, 'D');
  k.jambe = () => { chevilleVers(P, 'D', HANCHE(P, 'D').add(vec(0.832, -0.05, 0.03)), HANCHE(P, 'D').add(vec(0.4, 1, 0.12))); pied(P, 'D', vec(0.42, 0.88, 0.2), vec(-0.9, 0.42, 0)); };
  k.jambe();
  return k;
}
D['ge-essorage'] = (c) => {
  const k = genouFace(c, 'ge-essorage', { z: 0.6, penche: 0.55, sol: 0.08 }), { P, K } = k, cu = P.hancheD.quaternion.clone(), ge = P.genouD.quaternion.clone();
  // repères qui tournent autour de l'axe du membre, comme la peau sous les mains
  const haut = grp(P.hancheD, [0, -0.36, 0]), bas = grp(P.genouD, [0, -0.075, 0]);
  tenir(k, 'G', haut, peau(k, haut, [0, 0, 0], [-0.25, 0, 1]), [0.1, -0.35, -0.95], { pose: 'berceau', coude: [0.6, 0.6, 0.2] });
  tenir(k, 'D', bas, peau(k, bas, [0, 0, 0], [-0.25, 0, 1]), [-0.1, -0.35, -0.95], { pose: 'berceau', coude: [0.6, 0.6, 0.2] });
  k.regard(P.genouD);
  fenetre(P, c.ancre(P.hancheD, [0, -0.43, 0.01]), 0.115, 0.35); teinter(K.tibia, M.osMob); teinter(K.fibula, M.osMob); teinter(K.femur, M.osFixe);
  const a = fl(P.hancheD, arc([0, -0.33, 0], 0.095, 150, 40, 'xz')), a2 = fl(P.hancheD, arc([0, -0.33, 0], 0.095, 40, 150, 'xz'));
  const b = fl(P.genouD, arc([0, -0.12, 0], 0.09, 40, 150, 'xz')), b2 = fl(P.genouD, arc([0, -0.12, 0], 0.09, 150, 40, 'xz'));
  const q = new T.Quaternion(), Y = vec(0, 1, 0);
  return { cam: [-0.05, 1.7, -0.75], cible: [0.34, 0.92, 0.3], detail: [0.34, 0.9, 0.3], cycle: 4800,
    liens: () => [brasTendu(k, 'D'), brasTendu(k, 'G')],
    etapes: [[0, 0.5, 'Presser vers la table en tordant : fémur en rotation interne, tibia en rotation externe.'],
      [0.5, 1, 'Relâcher, puis inverser : fémur en rotation externe, tibia en rotation interne.']],
    maj(p) {
      const s = S(p), k1 = Math.abs(s);
      P.hancheD.quaternion.copy(cu).multiply(q.setFromAxisAngle(Y, rad(6) * s)); P.genouD.quaternion.copy(ge).multiply(q.setFromAxisAngle(Y, rad(-13) * s));
      haut.position.y = -0.36 - 0.012 * k1; bas.position.y = -0.075 + 0.012 * k1; haut.position.z = bas.position.z = -0.004 * k1;
      haut.rotation.y = rad(12) * s; bas.rotation.y = rad(-8) * s;
      opa(a, Math.max(0, s)); opa(b, Math.max(0, s)); opa(a2, Math.max(0, -s)); opa(b2, Math.max(0, -s));
    } };
};
D['ge-patella'] = (c) => {
  // table haute, avant-bras posés à la hauteur du genou
  const k = genouFace(c, 'ge-patella', { z: 0.62, penche: 0.45, sol: -0.2 }), { P, K } = k, r0 = K.patella.position.clone();
  // la peau suit peu : les pulpes sont solidaires de la patella. Index au bord interne, pouces au bord externe, hypothénars sur le bas du quadriceps et sur la TTA
  const l = {};
  for (const [cc, m] of [['G', 1], ['D', -1]]) {
    tenir(k, cc, K.patella, peau(k, K.patella, [0.012, 0.009 * m, -0.004], [1, 0.25 * m, 0.6]), [0.4 * m, -0.2, -0.9], { partie: 'indexBout', pose: 'empaume', plie: 0.9, paume: [0.3 * m, -0.93, 0.15], coude: [0.8, 0.45, 0.1] });
    l[cc] = [surPeau(k, cc, 'pouce', K.patella, [-0.012, 0.01 * m, -0.004], [-1, 0.25 * m, 0.6], [0.004, 0.008, 0.004]), m > 0 ? surPeau(k, cc, 'hypo', P.hancheD, [0, -0.345, 0], [0, 0, 1], [0.02, 0.02, 0.004]) : surPeau(k, cc, 'hypo', P.genouD, [0, -0.075, 0], [0, 0, 1], [0.02, 0.02, 0.004])];
  }
  k.regard(P.genouD);
  fenetre(P, c.ancre(P.hancheD, [0, -0.42, 0.02]), 0.105, 0.3); teinter(K.femur, M.osFixe); teinter(K.tibia, M.osFixe); teinter(K.patella, M.osMob);
  const up = fl(K.patella, [[0, 0, 0.03], [0, 0, 0.085]], { r: 0.003 }), lat = fl(P.hancheD, [[-0.045, -0.418, 0.075], [0.045, -0.418, 0.075]], { r: 0.003, double: true }), lon = fl(P.hancheD, [[0, -0.465, 0.075], [0, -0.37, 0.075]], { r: 0.003, double: true }), rot = fl(P.hancheD, arc([0, -0.418, 0.075], 0.04, 20, 320, 'xy'), { r: 0.003 });
  return { cam: [0.05, 1.55, -0.45], cible: [0.34, 0.93, 0.3], detail: [0.34, 0.93, 0.3], cycle: 12000,
    liensMain: (cc) => l[cc].map((f) => f()),
    etapes: [[0, 0.16, 'Hypothénars en appui de part et d’autre, pouces et index aux bords de la patella. Traction vers le plafond.'],
      [0.16, 0.38, 'Sans perdre la traction : mobilisations de dehors en dedans.'],
      [0.38, 0.6, 'Puis de haut en bas.'],
      [0.6, 0.78, 'Puis rotations autour d’un axe antéropostérieur.'],
      [0.78, 1, 'Finir par des circumductions.']],
    maj(p) {
      const t = transfert(p, 0.03, 0.15, 0.95, 1), u = (a, b) => (p > a && p < b ? (p - a) / (b - a) : 0), f = PI2 * 2 * arcTemps(p, 0.78, 0.95);
      const x = 0.008 * S(u(0.16, 0.38), 2) + 0.007 * Math.sin(f), y = 0.008 * S(u(0.38, 0.6), 2) + 0.007 * (Math.cos(f) - 1) * 0.6;
      K.patella.position.set(r0.x + x, r0.y + y, r0.z + 0.004 * t); K.patella.rotation.z = rad(9) * S(u(0.6, 0.78), 2);
      opa(up, p < 0.16 ? t : 0.15); opa(lat, u(0.16, 0.38) ? 0.9 : 0); opa(lon, u(0.38, 0.6) ? 0.9 : 0); opa(rot, p > 0.6 && p < 0.96 ? 0.9 : 0);
    } };
};
D['ge-fibula'] = (c) => {
  const k = tripleFlexion(c, 'ge-fibula', { place: { x: 0.6, z: 0.3, penche: 0.4 }, cheville: [0.3, H + 0.09, 0.19], pole: [-0.2, 1, 0.06] }), { P } = k, K = osGenou(P, 'D');
  const f0 = K.fibula.position.clone();
  tenir(k, 'G', K.fibula, peau(k, K.fibula, [0, 0, 0], [-0.55, 0, 1]), [-0.98, 0.05, -0.1], { partie: 'pouce', pose: 'gachette', plie: [0.62, 0.95, 1, 1], paume: vec(0.1, 0, -1), coude: [0.7, 0.5, 0.2] });
  tenir(k, 'D', P.genouD, peau(k, P.genouD, [0, -0.075, 0], [0.35, 0, 1]), [-0.5, 0.85, 0], { pose: 'plat', coude: [0.6, 0.5, 0.1] });
  k.regard(P.genouD);
  fenetre(P, c.ancre(P.genouD, [-0.02, -0.03, 0]), 0.115, 0.32); teinter(K.tibia, M.osFixe); teinter(K.fibula, M.osMob); teinter(K.femur, M.os);
  const av = fl(P.genouD, [[-0.075, -0.045, -0.05], [-0.075, -0.045, 0.035]], { r: 0.0035, double: true });
  return { cam: [-0.35, 1.6, 0.95], cible: [0.12, 1.1, 0.22], detail: [0.1, 1.12, 0.22], cycle: 3200,
    etapes: [[0, 0.5, 'Tibia fixé en rotation interne. Pouce et index font glisser la tête fibulaire vers l’avant.'],
      [0.5, 1, 'Puis vers l’arrière, en rythme, sans comprimer le nerf fibulaire commun.']],
    // pouce devant la tête de la fibula, index derrière ; l'autre paume sur la tubérosité du tibia
    liensMain: (cc) => (cc === 'G' ? [['index', [-0.045, -0.055, -0.04], [0.01, 0.015, 0.01]]] : [['paume', [0, -0.085, 0.045], [0.015, 0.02, 0.012]]]).map((l) => partieDans(k, cc, l[0], P.genouD, l[1], l[2])),
    maj(p) { const s = S(p); K.fibula.position.set(f0.x - 0.001 * s, f0.y, f0.z + 0.006 * s); opa(av, 0.85); k.jambeP(); } };
};
D['ge-ft-pv'] = (c) => {
  const k = jambeLevee(c, 'ge-ft-pv', 'G', 0.12, { x: 0.5, z: 0.7 }), { P } = k, K = osGenou(P, 'G');
  k.saisir();
  tenir(k, 'G', P.hancheG, peau(k, P.hancheG, [0, -0.4, 0], [0, 0, -1]), [0.7, -0.1, -0.7], { pose: 'appui', coude: [0.6, 0.4, 0.2] });
  k.regard(P.genouG);
  fenetre(P, c.ancre(P.hancheG, [0, -0.43, 0]), 0.115, 0.35); teinter(K.tibia, M.osMob); teinter(K.fibula, M.osMob); teinter(K.femur, M.osFixe);
  const trait = fl(c.scene, cerclePts(monde(P.chevilleG).add(vec(0, 0.13, 0)), 0.07));
  return { cam: [-0.35, 1.9, -0.9], cible: [0.5, 1.02, 0.22], detail: [0.52, 0.95, 0.2], cycle: 7600,
    etapes: [[0, 0.1, 'Genou à 90°, prise au-dessus des malléoles. L’autre main sur l’interligne, au creux poplité.'],
      [0.1, 0.53, 'Circumductions internes de la jambe : la main céphalique fixe le fémur.'],
      [0.53, 1, 'Circumductions externes. Le genou reste proche de 90°.']],
    maj(p) {
      const f = tours(p, 0.08, 0.53, 0.98, 2, 2), x = 0.16 * Math.sin(f), z = 0.1 * (1 - Math.cos(f)) - 0.05;
      k.jambe(x, 0); P.genouG.rotation.z = -z; P.genouG.rotation.y = 0.8 * z; balancer(k.pr, 0.05 * x, 0.1 * z); opa(trait, 0.7);
    } };
};

/* =============== cheville et pied =============== */
/* Pied droit. sur = true : talon posé sur la table, praticien face au pied (main gauche céphalique, main droite caudale) ;
   sinon le pied dépasse du bout de la table et le praticien lui fait face (main gauche externe, main droite interne). */
function piedSurTable(c, id, place) {
  const k = installer(c, id, 'dd', -0.12, 0.21, { x: 0.76, z: 0.76, face: PI, penche: 0.72, fente: 0.5, avant: 'G', ...place }), { P } = k;
  reposJambes(P, 'dd'); mainSurVentre(k, 'D');
  k.pose = (flex, z) => { membre(P, 'D', vec(1, -0.075, 0.05), vec(1, -0.05, 0.05), vec(0, 1, 0.1)); pied(P, 'D', vec(0.5 + flex, 0.86, 0.1), vec(-0.86, 0.5 + flex, 0)); };
  k.pose(0); k.K = osPied(P, 'D');
  k.fen = (r, fond) => fenetre(P, c.ancre(P.medioD, [0, 0, 0.015]), r || 0.105, fond || 0.3);
  k.K.tout.forEach((g) => teinter(g, M.os));
  return k;
}
function piedAuBout(c, id, place) {
  const k = installer(c, id, 'dd', 0.24, 0.14, { x: 1.5, z: 0.26, face: -PI / 2, penche: 0.4, fente: 0.4, avant: 'G', ...place }), { P } = k;
  reposJambes(P, 'dd'); mainSurVentre(k, 'D');
  k.pose = (t, flex, leve) => { membre(P, 'D', vec(1, -0.05 + (leve || 0), 0.05), vec(1, -0.02 + (leve || 0), 0.05), vec(0, 1, 0.06)); pied(P, 'D', vec(0.12 + flex, 1, 0.06), vec(-1, 0.12 + flex, 0)); P.chevilleD.position.y = -0.41 - 0.005 * t; };
  k.pose(0, 0); k.K = osPied(P, 'D');
  k.K.tout.forEach((g) => teinter(g, M.os));
  return k;
}
const suite8 = (f) => [Math.sin(f), Math.sin(2 * f)];
/* prises du pied posé. Main céphalique : grande commissure sur le dos du pied, pouce en dehors, doigts en dedans. Main caudale : doigts autour du bord interne. */
const fixe = (k, parent, de, vers, x) => tenir(k, 'G', parent, peau(k, parent, de, vers), [0.25, -0.35, -0.9], { partie: 'commissure', coude: [0.6, 0.6, 0.2], ...x });
const mobile = (k, parent, de, vers, x) => tenir(k, 'D', parent, peau(k, parent, de, vers), [-0.15, -0.45, -0.88], { partie: 'commissure', coude: [0.6, 0.6, 0.2], ...x });
// circumduction en supination puis en pronation d'une partie du pied
function supination(g, base, p, amp) {
  const f = tours(p, 0.1, 0.54, 0.97, 2, 2);
  g.rotation.set(base.x + rad(amp * 0.6) * Math.sin(f), base.y, base.z + rad(amp) * (1 - Math.cos(f)) * 0.5 * (p < 0.54 ? 1 : -1));
}
const ETAPES_PIED = (pose, quoi) => [[0, 0.11, pose], [0.11, 0.54, 'Circumductions ' + quoi + ' vers la supination, avec le corps.'], [0.54, 1, 'Circumductions vers la pronation. Le bloc fixé ne bouge pas.']];
function anneau(k, parent, z, r) { return fl(parent, arc([0, 0, z], r || 0.062, 25, 325, 'xy'), { r: 0.0032 }); }

D['ch-talo-nav'] = (c) => {
  const k = piedSurTable(c, 'ch-talo-nav'), { P, K } = k, b = P.medioD.rotation.clone();
  fixe(k, P.chevilleD, [0, -0.02, 0.012], [0, 1, 0.5]);
  mobile(k, P.medioD, [0, -0.002, 0.012], [0.75, 0.75, 0]);
  k.regard(P.medioD); k.fen(); teinter(K.nav, M.osMob); [K.talus, K.calca].forEach((g) => teinter(g, M.osFixe));
  const t = anneau(k, P.medioD, 0.11);
  return { cam: [0.62, 1.6, -0.62], cible: [0.78, 0.92, 0.27], detail: [0.77, 0.9, 0.27], cycle: 8200, etapes: ETAPES_PIED('Main céphalique : talus et calcanéus fixés par le poids du corps. Main caudale sur le naviculaire.', 'du naviculaire'),
    maj(p) { supination(P.medioD, b, p, 14); balancer(k.pr, 0.02 * S(p, 2), 0); opa(t, 0.8); } };
};
D['ch-chopart-global'] = (c) => {
  const k = piedSurTable(c, 'ch-chopart-global'), { P, K } = k, b = P.medioD.rotation.clone();
  fixe(k, P.chevilleD, [0, -0.02, 0.012], [0, 1, 0.5]);
  mobile(k, P.medioD, [0, -0.002, 0.014], [0.1, 1, 0]);
  k.regard(P.medioD); k.fen(); [K.nav, K.cub].forEach((g) => teinter(g, M.osMob)); [K.talus, K.calca].forEach((g) => teinter(g, M.osFixe));
  const t = anneau(k, P.medioD, 0.11);
  return { cam: [0.62, 1.6, -0.62], cible: [0.78, 0.92, 0.27], detail: [0.77, 0.9, 0.27], cycle: 8200, etapes: ETAPES_PIED('Main céphalique : talus et calcanéus fixés. Main caudale sur le dos du naviculaire et du cuboïde.', 'du naviculaire et du cuboïde'),
    maj(p) { supination(P.medioD, b, p, 14); balancer(k.pr, 0.02 * S(p, 2), 0); opa(t, 0.8); } };
};
// os tournés autour d'un interligne situé à z dans le repère du médio-pied
function pivoter(parent, liste, pos) { const g = grp(parent, pos); parent.updateMatrixWorld(true); liste.forEach((x) => g.attach(x)); return g; }
D['ch-cuneo-1'] = (c) => {
  const k = piedSurTable(c, 'ch-cuneo-1'), { P, K } = k, g = pivoter(P.medioD, [K.cun[0]], [0.02, -0.004, 0.018]), b = P.avantD.rotation.clone();
  fixe(k, P.medioD, [0, -0.002, 0.004], [0.45, 1, 0]);
  mobile(k, g, [0, 0, 0.012], [0.9, 0.55, 0]);
  k.regard(P.medioD); k.fen(0.1); teinter(K.cun[0], M.osMob); teinter(K.nav, M.osFixe);
  const t = fl(g, arc([0, 0, 0.012], 0.05, 25, 325, 'xy'), { r: 0.0028 });
  return { cam: [0.62, 1.6, -0.6], cible: [0.8, 0.93, 0.27], detail: [0.8, 0.92, 0.26], cycle: 8200, instants: [0.02, 0.18, 0.34, 0.5, 0.63, 0.84], etapes: ETAPES_PIED('Main céphalique : naviculaire fixé par sa face interne. Main caudale sur le premier cunéiforme.', 'du premier cunéiforme'),
    maj(p) { supination(g, { x: 0, y: 0, z: 0 }, p, 16); P.avantD.rotation.z = b.z + 0.3 * g.rotation.z; balancer(k.pr, 0.015 * S(p, 2), 0); opa(t, 0.8); } };
};
D['ch-cuneo-3'] = (c) => {
  const k = piedSurTable(c, 'ch-cuneo-3'), { P, K } = k, g = pivoter(P.medioD, K.cun, [0.006, 0, 0.016]), b = P.avantD.rotation.clone();
  fixe(k, P.medioD, [0, -0.002, 0.002], [0.45, 1, 0]);
  mobile(k, g, [0, 0, 0.012], [0.1, 1, 0], { partie: 'paume' });
  k.regard(P.medioD); k.fen(0.1); K.cun.forEach((x) => teinter(x, M.osMob)); teinter(K.nav, M.osFixe);
  const t = anneau(k, P.medioD, 0.1);
  return { cam: [0.62, 1.6, -0.6], cible: [0.8, 0.93, 0.27], detail: [0.8, 0.92, 0.26], cycle: 8200, etapes: ETAPES_PIED('Main céphalique : naviculaire fixé. Main caudale étalée sur les trois cunéiformes.', 'des trois cunéiformes en bloc'),
    maj(p) { supination(g, { x: 0, y: 0, z: 0 }, p, 13); P.avantD.rotation.z = b.z + 0.8 * g.rotation.z; P.avantD.rotation.x = b.x + 0.8 * g.rotation.x; balancer(k.pr, 0.015 * S(p, 2), 0); opa(t, 0.8); } };
};
D['ch-lisfranc-m1'] = (c) => {
  const k = piedSurTable(c, 'ch-lisfranc-m1', { x: 0.82 }), { P, K } = k, m = K.meta[0], b = m.position.clone();
  fixe(k, P.medioD, [0, -0.002, 0.026], [0.75, 0.9, 0]);
  tenir(k, 'D', m, peau(k, m, [0.004, -0.012, 0.03], [0.35, 1, 0.3]), [-0.45, -0.75, -0.45], { partie: 'pouce', pose: 'gachette', coude: [0.6, 0.6, 0.2] });
  k.regard(P.avantD); k.fen(0.115); teinter(m, M.osMob); teinter(K.cun[0], M.osFixe);
  const tire = fl(m, [[0, 0.03, 0.02], [0.002, 0.02, 0.075]], { r: 0.003 }), t = fl(m, arc([0.005, -0.02, 0.055], 0.042, 25, 325, 'xy'), { r: 0.0028 });
  return { cam: [0.68, 1.6, -0.58], cible: [0.82, 0.95, 0.27], detail: [0.82, 0.95, 0.25], cycle: 8200,
    etapes: [[0, 0.1, 'Premier cunéiforme fixé. Premier métatarsien en gâchette, pouce le long du dos de l’os.'], [0.1, 0.24, 'Traction dans l’axe du métatarsien.'], [0.24, 0.6, 'Circumductions vers la supination.'], [0.6, 1, 'Puis vers la pronation.']],
    maj(p) {
      const tr = transfert(p, 0.08, 0.22, 0.94, 1), f = tours(p, 0.24, 0.6, 0.95, 2, 2);
      m.position.set(b.x, b.y - 0.001 * tr, b.z + 0.0035 * tr); m.rotation.set(rad(5) * Math.sin(f), 0, rad(6) * (1 - Math.cos(f)) * (p < 0.6 ? 1 : -1));
      opa(tire, p < 0.24 ? tr : 0); opa(t, p > 0.24 && p < 0.95 ? 0.8 : 0);
    } };
};
D['ch-tt-gliss'] = (c) => {
  // fente caudale à l'aplomb de la cheville : la main caudale porte le talon, la plante repose sur l'avant-bras
  const k = piedSurTable(c, 'ch-tt-gliss', { x: 0.82, penche: 0.7 }), { P, K } = k;
  k.pose = (flex) => { membre(P, 'D', vec(1, -0.035, 0.05), vec(1, -0.02, 0.05), vec(0, 1, 0.1)); pied(P, 'D', vec(0.12 + flex, 1, 0.1), vec(-1, 0.12 + flex, 0)); };
  k.pose(0); k.peau = null;
  tenir(k, 'D', P.chevilleD, peau(k, P.chevilleD, [0, -0.05, -0.02], [-0.2, -0.45, -1]), [-0.75, 0, -0.65], { pose: 'berceau', coude: [0.5, 0.7, 0.1] });
  const t = grp(P.genouD, [0, -0.36, 0]);
  tenir(k, 'G', t, peau(k, t, [0, 0, 0], [-0.1, 0, 1]), [0.3, 0.1, -0.95], { pose: 'berceau', coude: [0.6, 0.6, 0.2] });
  k.regard(P.chevilleD); fenetre(P, c.ancre(P.chevilleD, [0, -0.01, 0]), 0.11, 0.3); [K.tibia, K.fibula].forEach((g) => teinter(g, M.osMob)); [K.talus, K.calca].forEach((g) => teinter(g, M.osFixe));
  const y = monde(P.chevilleD), recule = fl(c.scene, [[y.x - 0.05, y.y + 0.155, y.z], [y.x - 0.05, y.y + 0.103, y.z]]), flex = fl(P.chevilleD, arc([0, 0, 0.02], 0.19, 55, 88, 'yz'), { r: 0.0035 }), ext = fl(P.chevilleD, arc([0, 0, 0.02], 0.19, 88, 55, 'yz'), { r: 0.0035 });
  const k0 = K.tibia.position.z;
  return { cam: [0.5, 1.6, -0.8], cible: [0.76, 0.93, 0.27], detail: [0.74, 0.9, 0.27], cycle: 5200,
    etapes: [[0, 0.5, 'Flexion dorsale avec l’avant-bras : la main céphalique fait glisser la jambe vers l’arrière.'], [0.5, 1, 'Flexion plantaire : relâcher l’appui sur la jambe.']],
    maj(p) {
      const s = S(p), t2 = Math.max(0, s); k.pose(-0.24 * s);
      K.tibia.position.z = K.fibula.position.z = k0 - 0.0045 * t2; t.position.z = -0.004 * t2;
      balancer(k.pr, -0.03 * s, 0); opa(recule, t2); opa(flex, p < 0.5 ? 0.85 : 0); opa(ext, p < 0.5 ? 0 : 0.85);
    } };
};

/* pieds au-delà du bout de la table */
D['ch-tfi'] = (c) => {
  // fente avant : la plante repose contre la cuisse externe du praticien
  const k = piedAuBout(c, 'ch-tfi', { x: 1.4, z: 0.32, penche: 0.75, fente: 0.6, sol: 0.1 }), { P, pr, K } = k, f0 = K.fibula.position.clone();
  // pouce devant la malléole, index derrière, avant-bras venant du côté des orteils
  for (const [cc, par, s] of [['G', K.fibula, -1], ['D', P.genouD, 1]]) tenir(k, cc, par, peau(k, P.genouD, [s * 0.022, -0.4, 0], [s * 0.35, 0, 1]), sens(P.genouD, s * 0.1, 0.9, -0.5), { partie: 'pouce', pose: 'pince', paume: sens(P.genouD, -s * 0.85, 0, -0.5), coude: [0.6, 0.7, 0.1] });
  k.regard(P.chevilleD); fenetre(P, c.ancre(P.chevilleD, [0, 0, 0]), 0.1, 0.3); teinter(K.fibula, M.osMob); teinter(K.tibia, M.osFixe);
  const ar = fl(P.genouD, [[-0.075, -0.415, 0.03], [-0.075, -0.415, -0.035]], { r: 0.0032 }), av = fl(P.genouD, [[-0.075, -0.415, -0.035], [-0.075, -0.415, 0.03]], { r: 0.0032 });
  return { cam: [0.35, 1.6, 0.95], cible: [1.08, 0.92, 0.25], detail: [1.06, 0.92, 0.24], cycle: 5200,
    liens: () => [dansBoite(P.avantD.localToWorld(vec(0, -0.022, 0.02)), pr.hancheG, [0, -0.14, 0.078], [0.03, 0.1, 0.002])],
    liensMain: (cc) => { const s = cc === 'G' ? -1 : 1; return [partieDans(k, cc, 'index', P.genouD, [s * 0.034, -0.41, -0.03], [0.008, 0.012, 0.01]), partieDans(k, cc, 'poignet', P.genouD, [s * 0.05, -0.47, 0.07], [0.02, 0.02, 0.02])]; },
    etapes: [[0, 0.5, 'Avancer : la cuisse amène la cheville en flexion dorsale, la malléole externe recule.'], [0.5, 1, 'Reculer : flexion plantaire, la malléole externe avance. La malléole interne reste fixe.']],
    maj(p) {
      const s = S(p); k.pose(0, -0.2 * s); balancer(pr, -0.03 * s, 0); K.fibula.position.z = f0.z - 0.0045 * s;
      opa(ar, Math.max(0, s)); opa(av, Math.max(0, -s));
    } };
};
D['ch-tt-decoapt'] = (c) => {
  // jambe levée, pied devant le ventre : le talon repose dans la main externe, la main interne coiffe le cou-de-pied, pouce à la plante
  const k = piedAuBout(c, 'ch-tt-decoapt', { x: 1.36, z: 0.24, penche: 0.25, fente: 0.4 }), { P, pr, K } = k;
  const pose = (t, a, b) => { k.pose(1.3 * t, -0.26, 0.29); P.chevilleD.rotateZ(rad(13) * a); P.chevilleD.rotateX(rad(6) * b); };
  pose(0, 0, 0); k.peau = null;
  tenir(k, 'G', P.chevilleD, peau(k, P.chevilleD, [0, -0.045, -0.02], [-0.15, -0.3, -1]), sens(P.chevilleD, 0.95, 0.1, -0.2), { pose: 'berceau', paume: sens(P.chevilleD, 0.1, 0.25, 0.95), coude: [0.8, 0.7, 0] });
  tenir(k, 'D', P.chevilleD, peau(k, P.chevilleD, [0.006, -0.025, 0.045], [0.1, 1, 0.1]), sens(P.chevilleD, -0.95, 0, -0.2), { pose: 'empaume', paume: sens(P.chevilleD, -0.1, -1, 0), coude: [1, 0.4, 0] });
  k.regard(P.chevilleD); fenetre(P, c.ancre(P.chevilleD, [0, -0.005, 0]), 0.105, 0.3); [K.talus, K.calca].forEach((g) => teinter(g, M.osMob)); [K.tibia, K.fibula].forEach((g) => teinter(g, M.osFixe));
  const y = monde(P.chevilleD), tire = fl(c.scene, [[y.x - 0.12, y.y + 0.16, y.z], [y.x, y.y + 0.2, y.z]]), huit = fl(P.chevilleD, Array.from({ length: 30 }, (_, i) => [0.05 * Math.sin(PI2 * i / 30), -0.03 + 0.028 * Math.sin(2 * PI2 * i / 30), 0.225]), { r: 0.0028 });
  return { cam: [0.4, 1.7, -0.85], cible: [1.06, 1.12, 0.22], detail: [1.05, 1.1, 0.22], cycle: 8200,
    liensMain: (cc) => (cc === 'D'
      ? [['poignet', [0.078, 0, 0.05], [0.02, 0.025, 0.02]], [0, [-0.045, -0.02, 0.075], [0.015, 0.02, 0.02]], [3, [-0.042, -0.01, 0.03], [0.015, 0.02, 0.015]], ['pouce', [0.025, -0.075, 0.07], [0.02, 0.015, 0.03]]]
      : [['poignet', [-0.08, -0.045, -0.05], [0.02, 0.03, 0.025]], [1, [0.035, -0.05, -0.035], [0.015, 0.025, 0.02]]]).map((l) => partieDans(k, cc, l[0], P.chevilleD, l[1], l[2])),
    etapes: [[0, 0.12, 'Une main en coupe derrière le calcanéus, l’autre sur le dos du pied, calée sur le col du talus.'], [0.12, 0.3, 'Traction avec le corps : le talus se dégage de la mortaise.'], [0.3, 1, 'Sans perdre la traction : inversions et éversions enchaînées en 8. Les deux mains restent solidaires.']],
    maj(p) {
      const t = transfert(p, 0.1, 0.28, 0.94, 1), f = PI2 * 2 * arcTemps(p, 0.3, 0.94), [a, b] = suite8(f);
      pose(t, a, b); balancer(pr, 0.03 * t, 0.02 * a); opa(tire, p < 0.3 ? t : 0.15 * t); opa(huit, p > 0.3 && p < 0.95 ? 0.85 : 0);
    } };
};
D['ch-sous-tal'] = (c) => {
  // jambe levée, plante contre le sternum ; avant-bras horizontaux de part et d'autre du talon, doigts croisés derrière lui
  const k = piedAuBout(c, 'ch-sous-tal', { x: 1.36, z: 0.24, penche: 0.75, fente: 0.5 }), { P, pr, K } = k, g = pivoter(P.chevilleD, [K.calca], [0, -0.03, 0]);
  const pose = (d) => { membre(P, 'D', vec(1, 0.27, 0.02), vec(1, 0.32, 0.02), vec(-0.3, 1, 0.06)); pied(P, 'D', vec(-0.32 - d, 1, 0.03), vec(-1, -0.32 - d, 0)); };
  pose(0.12); k.peau = null;
  for (const [cc, s] of [['G', -1], ['D', 1]]) tenir(k, cc, g, peau(k, g, [0, -0.02, -0.02], [s, 0, -0.55]), [-0.25, -0.55, s * 0.8], { partie: 'talon', pose: 'berceau', coude: [1, 0.35, 0.1] });
  k.regard(P.chevilleD); fenetre(P, c.ancre(P.chevilleD, [0, -0.03, 0]), 0.105, 0.3); teinter(K.calca, M.osMob); [K.talus, K.tibia, K.fibula].forEach((x) => teinter(x, M.osFixe));
  const y = monde(g), ab = fl(c.scene, arc([y.x, y.y - 0.12, y.z], 0.15, 140, 220, 'xz'), { r: 0.0035, double: true });
  return { cam: [0.45, 1.75, -0.8], cible: [1.05, 1.12, 0.24], detail: [1.04, 1.08, 0.24], cycle: 6400,
    liens: () => [dansBoite(P.avantD.localToWorld(vec(0, -0.022, 0.02)), pr.thorax, [0, 0.12, 0.131], [0.025, 0.07, 0.001])],
    etapes: [[0, 0.2, 'Plante contre le sternum, mains de part et d’autre du calcanéus, doigts croisés derrière. Se pencher : flexion dorsale maximale, talus verrouillé.'], [0.2, 1, 'Tourner le tronc : un coude avance, l’autre recule. Le calcanéus part en abduction puis en adduction.']],
    maj(p) {
      const t = transfert(p, 0.02, 0.18, 0.95, 1), a = S(arcTemps(p, 0.2, 0.95), 3);
      pose(0.06 + 0.12 * t); g.rotation.y = rad(11) * a; balancer(pr, -0.03 * t, 0); pr.thorax.rotation.y = rad(10) * a; opa(ab, p > 0.2 && p < 0.95 ? 0.85 : 0);
    } };
};
/* Pieds sur la table, praticien au bout, face aux orteils : pouces côte à côte dans l'axe du pied, pointe vers la cheville ; main droite sur le bord interne, main gauche
   sur le bord externe. */
function faceAuxOrteils(c, id, place) {
  const k = installer(c, id, 'dd', 0.06, 0.14, { x: 1.42, z: 0.22, face: -PI / 2, penche: 0.75, fente: 0.4, avant: 'G', sol: 0.13, ...place }), { P } = k;
  reposJambes(P, 'dd'); mainSurVentre(k, 'D');
  membre(P, 'D', vec(1, -0.075, 0.05), vec(1, -0.05, 0.05), vec(0, 1, 0.1)); pied(P, 'D', vec(0.66, 0.75, 0.05), vec(-0.75, 0.66, 0)); k.K = osPied(P, 'D');
  k.main = (cc, parent, pt, paume, x) => { const s = cc === 'D' ? -1 : 1; tenir(k, cc, parent, pt, sens(P.avantD, 0, -0.2, -1), { partie: 'pouce', paume: sens(P.avantD, s * paume[0], paume[1], paume[2]), coude: [0.4, 0.8, 0.3], ...x }); };
  return k;
}
D['ch-lisfranc-global'] = (c) => {
  const k = faceAuxOrteils(c, 'ch-lisfranc-global'), { P, K } = k, b = P.avantD.rotation.clone();
  for (const [cc, x] of [['D', 0.011], ['G', -0.013]]) k.main(cc, P.avantD, peau(k, P.avantD, [x, 0, 0.014], [0, 1, 0]), [0.7, -0.7, 0], { pose: 'berceau', plie: [0.4, 1.3, 1.4, 1.4], anglesPouce: [4, -20, 6, 6] });
  k.regard(P.avantD); fenetre(P, c.ancre(P.avantD, [0, 0, 0]), 0.11, 0.3); [K.talus, K.calca, K.nav, K.cub, ...K.cun].forEach((g) => teinter(g, M.osFixe)); K.meta.forEach((g) => teinter(g, M.osMob));
  const huit = fl(P.medioD, Array.from({ length: 30 }, (_, i) => [0.05 * Math.sin(PI2 * i / 30), 0.02 + 0.025 * Math.sin(2 * PI2 * i / 30), 0.16]), { r: 0.0028 });
  return { cam: [0.45, 1.75, -0.6], cible: [0.98, 0.95, 0.2], detail: [0.97, 0.94, 0.2], cycle: 7200,
    liensMain: (cc) => { const m = cc === 'D' ? 1 : -1; return [partieDans(k, cc, 'poignet', P.avantD, [m * 0.03, 0.05, 0.12], [0.015, 0.015, 0.01]), partieDans(k, cc, 'index', P.avantD, [m * 0.05, 0, -0.02], [0.006, 0.01, 0.02])]; },
    etapes: [[0, 0.2, 'Pouces sur le dos des métatarsiens, index aux bords du pied. Se laisser tomber en avant pour fixer le tarse.'], [0.2, 1, 'Petits mouvements en 8 : le métatarse bouge par rapport au tarse.']],
    maj(p) {
      const t = transfert(p, 0.02, 0.18, 0.95, 1), [x, y] = suite8(PI2 * 2 * arcTemps(p, 0.2, 0.95));
      P.avantD.rotation.set(b.x + rad(5) * y, b.y, b.z + rad(11) * x); balancer(k.pr, -0.03 * t, 0.015 * x); opa(huit, p > 0.2 && p < 0.95 ? 0.85 : 0);
    } };
};
D['ch-inter-meta'] = (c) => {
  // orteils dans les commissures : pouce sur le dos de la moitié distale, index fléchi dessous
  const k = faceAuxOrteils(c, 'ch-inter-meta', { x: 1.45 }), { P, K } = k, A = K.meta[1], B = K.meta[2];
  for (const [cc, m, x] of [['D', A, 0.003], ['G', B, -0.003]]) k.main(cc, m, peau(k, m, [x, -0.015, 0.044], [0, 1, 0.1]), [0.6, -0.8, 0], { pose: 'gachette', anglesPouce: [6, -15, 8, 6], coude: [0.5, 0.7, 0.2] });
  k.regard(P.avantD); fenetre(P, c.ancre(P.avantD, [0, -0.01, 0.03]), 0.11, 0.3);
  const fa = fl(A, [[0, 0.055, 0.055], [0, 0.012, 0.055]], { r: 0.0028, double: true }), fb = fl(B, [[0, 0.055, 0.055], [0, 0.012, 0.055]], { r: 0.0028, double: true });
  const u = (p, a, b) => (p > a && p < b ? (p - a) / (b - a) : 0);
  return { cam: [0.5, 1.7, -0.5], cible: [1.0, 0.97, 0.2], detail: [1.0, 0.97, 0.2], cycle: 9600,
    liensMain: (cc) => { const m = cc === 'D' ? 1 : -1, g = cc === 'D' ? A : B; return [partieDans(k, cc, 'poignet', g, [m * 0.025, 0.03, 0.15], [0.015, 0.015, 0.01]), partieDans(k, cc, 'index', g, [0, -0.045, 0.045], [0.012, 0.012, 0.015])]; },
    etapes: [[0, 0.27, 'Un métatarsien fixé, son voisin en flexion-extension.'], [0.27, 0.54, 'Puis l’inverse.'], [0.54, 0.77, 'Cisaillement : les deux en sens opposés.'], [0.77, 1, 'Ouverture et fermeture de l’espace : pronation de l’un, supination de l’autre.']],
    maj(p) {
      const s1 = S(u(p, 0, 0.27), 2), s2 = S(u(p, 0.27, 0.54), 2), s3 = S(u(p, 0.54, 0.77), 2), s4 = S(u(p, 0.77, 1), 2);
      A.rotation.set(rad(6) * (s1 + s3), 0, rad(9) * s4); B.rotation.set(rad(6) * (s2 - s3), 0, -rad(9) * s4);
      teinter(A, p < 0.27 || p > 0.54 ? M.osMob : M.osFixe); teinter(B, p > 0.27 ? M.osMob : M.osFixe);
      opa(fa, p < 0.27 || (p > 0.54 && p < 0.77) ? 0.85 : 0); opa(fb, p > 0.27 && p < 0.77 ? 0.85 : 0);
    } };
};
D['ch-tire-botte'] = (c) => {
  /* Assis au bord de la table, dos au patient, en dedans de son genou : la cuisse passe derrière le praticien, le creux poplité se cale contre sa hanche droite
     et la jambe croise devant lui, bord médial vers le plafond. */
  const k = installer(c, 'ch-tire-botte', 'dd', -0.12, 0.17, { x: 0.27, z: 0.36, face: 1.1, penche: 0.3, fente: 0 }), { P, pr } = k;
  reposJambes(P, 'dd'); mainSurVentre(k, 'D');
  const cuisse = vec(0.45, 0.2, 0.87), jambe = vec(0.86, -0.02, -0.51), avant = vec(0.5, 0.2, 0.84);
  const pose = (t, a, b) => {
    membre(P, 'D', cuisse, jambe); pied(P, 'D', avant.clone().addScaledVector(jambe, 0.3), jambe.clone().negate()); P.chevilleD.position.y = -0.41 - 0.0065 * t;
    P.chevilleD.rotateZ(rad(8) * a); P.chevilleD.rotateX(rad(7) * b);
  };
  pose(0, 0, 0); const K = osPied(P, 'D');
  pr.racine.position.y = H + 0.1; pr.tronc.rotation.order = 'YXZ'; pr.tronc.rotation.y = 0.35; pr.g.updateMatrixWorld(true);
  const jambesP = () => { const b = pr.sol; jambePrat(pr, 'D', vec(b.x + 0.1, 0.7, b.z + 1), vec(b.x - 0.04, 0.09, b.z + 0.46), vec(0.35, 0, 1)); jambePrat(pr, 'G', vec(b.x + 0.7, 0.7, b.z + 0.7), vec(b.x + 0.3, 0.09, b.z + 0.24), vec(0.85, 0, 0.5)); };
  jambesP();
  tenir(k, 'D', P.chevilleD, peau(k, P.chevilleD, [0, -0.01, 0.026], [0, 1, 0.3]), [0.85, -0.15, -0.45], { partie: 'commissure', paume: [-0.5, -0.25, -0.8], coude: [0.6, 0.5, 0.1] });
  tenir(k, 'G', P.chevilleD, peau(k, P.chevilleD, [0, -0.03, -0.02], [0, 0.35, -1]), [0.55, -0.6, -0.35], { partie: 'commissure', paume: [0.45, 0.1, 0.85], coude: [0.35, 0.9, 0.1] });
  k.regard(P.chevilleD); fenetre(P, c.ancre(P.chevilleD, [0, -0.005, 0]), 0.105, 0.3); [K.talus, K.calca].forEach((g) => teinter(g, M.osMob)); [K.tibia, K.fibula].forEach((g) => teinter(g, M.osFixe));
  const y = monde(P.chevilleD), tire = fl(c.scene, [[y.x + 0.02, y.y + 0.13, y.z - 0.01], [y.x + 0.13, y.y + 0.13, y.z - 0.076]]), t2 = fl(P.chevilleD, arc([0, -0.03, 0.22], 0.05, 25, 325, 'xy'), { r: 0.003 });
  return { cam: [1.35, 1.7, 1.15], cible: [0.4, 0.98, 0.42], detail: [0.45, 0.95, 0.42], cycle: 8200,
    etapes: [[0, 0.12, 'Assis dos au patient, creux poplité contre la crête iliaque. Une commissure au-dessus du calcanéus, l’autre sur le col du talus.'], [0.12, 0.32, 'Traction avec le corps : la tibio-tarsienne se décoapte.'], [0.32, 0.65, 'Petites circumductions internes.'], [0.65, 1, 'Circumductions externes, puis relâcher.']],
    maj(p) {
      const t = transfert(p, 0.1, 0.3, 0.94, 1), f = tours(p, 0.32, 0.64, 0.95, 2, 2);
      pose(t, Math.sin(f), 1 - Math.cos(f)); balancer(pr, 0.03 * t, -0.018 * t); pr.g.updateMatrixWorld(true); jambesP(); opa(tire, p < 0.32 ? t : 0.15 * t); opa(t2, p > 0.32 && p < 0.95 ? 0.85 : 0);
    } };
};
D['ch-triangle'] = (c) => {
  /* Table basse. Cuisse céphalique du praticien sous le creux poplité, genou posé sur la table, en dedans de la jambe du patient ; la jambe du patient descend le long
     de la table. Son coude céphalique, du même côté, prend appui contre son propre genou. */
  const k = installer(c, 'ch-triangle', 'dd', -0.02, 0.14, { x: 0.32, z: 0.69, face: 2.75, penche: 0.93, tourne: -0.2, fente: 0, sol: 0.28 }), { P, pr } = k;
  reposJambes(P, 'dd'); mainSurVentre(k, 'D');
  const pose = (t, a, b) => { membre(P, 'D', vec(0.85, 0.38, 0.28), vec(0.7 - 0.12 * t, -0.53 - 0.16 * t, 0.5), null); pied(P, 'D', vec(0.6 - 0.2 * t, 0.62, 0.42), vec(-0.6, 0.75, -0.25)); P.chevilleD.position.y = -0.41 - 0.0065 * t; P.chevilleD.rotateZ(rad(8) * a); P.chevilleD.rotateX(rad(6) * b); };
  pose(0, 0, 0); const K = osPied(P, 'D'), creux = monde(P.genouD), gp = vec(creux.x - 0.045, H + 0.068, creux.z - 0.11);
  pr.racine.position.y = pr.y0 = 0.74; incliner(pr, 0.42); pr.thorax.rotation.z = 0.15;
  const appui = () => {
    const h = HANCHE(pr, 'G'), b = pr.sol; membre(pr, 'G', gp.clone().sub(h).setLength(0.43), vec(-0.05, -0.02, 1)); pied(pr, 'G', vec(0, -0.6, 0.8), vec(0, -0.8, -0.6));
    jambePrat(pr, 'D', vec(b.x + 1.25, 0.7, b.z - 1), vec(b.x + 0.15, b.y + 0.15, b.z + 0.25), vec(0.65, -0.41, -0.65)); // talon décollé
  };
  appui();
  // main céphalique passée derrière la cheville par le dedans, main caudale devant, par le dehors : pouces en dedans, doigts en dehors
  tenir(k, 'G', P.chevilleD, peau(k, P.chevilleD, [0, -0.02, -0.02], [0.1, 0.1, -1]), [0.2, -0.45, 0.87], { partie: 'commissure', coude: [0.2, 1, -0.2] });
  tenir(k, 'D', P.chevilleD, peau(k, P.chevilleD, [0, -0.02, 0.028], [-0.1, 1, 0.25]), [0.44, -0.67, 0.57], { partie: 'commissure', paume: [-0.24, -0.47, -0.84], coude: [0.7, 0.9, 0.5] });
  k.regard(P.chevilleD); fenetre(P, c.ancre(P.chevilleD, [0, -0.005, 0]), 0.105, 0.3); [K.talus, K.calca].forEach((g) => teinter(g, M.osMob)); [K.tibia, K.fibula].forEach((g) => teinter(g, M.osFixe));
  const g = monde(P.genouD), plie = fl(c.scene, arc([g.x, g.y, g.z + 0.17], 0.27, -20, -52, 'xy')), t2 = fl(P.chevilleD, arc([0, -0.03, 0.22], 0.05, 25, 325, 'xy'), { r: 0.003 });
  return { cam: [1.6, 1.6, 0.35], cible: [0.5, 0.9, 0.36], detail: [0.6, 0.82, 0.46], cycle: 8200,
    liens: () => [[HANCHE(pr, 'G'), gp, 0.43], [monde(pr.racine), vec(0.32, 1.02, 0.69), 0], [monde(pr.bras.G.bas), pr.hancheG.localToWorld(vec(0, -0.38, 0.01)), 0.105], coudeDans(k, 'D', c.scene, [0.55, 1.1, 0.64], [0.06, 0.06, 0.05])],
    liensMain: (cc) => (cc === 'G' ? [[1, [-0.044, -0.045, -0.025], [0.012, 0.018, 0.02]], ['pouce', [0.04, -0.03, -0.005], [0.01, 0.018, 0.018]]] : [[1, [-0.044, -0.025, 0.015], [0.012, 0.018, 0.018]], ['pouce', [0.04, -0.03, 0.025], [0.01, 0.018, 0.018]]]).map((l) => partieDans(k, cc, l[0], P.chevilleD, l[1], l[2])),
    etapes: [[0, 0.12, 'Genou du praticien sous le creux poplité, coude contre son genou, commissure au-dessus du calcanéus.'], [0.12, 0.36, 'Fléchir le genou du patient : le triangle ne se déforme pas, la cheville est tractée.'], [0.36, 0.67, 'Garder la flexion : circumductions internes.'], [0.67, 1, 'Circumductions externes, puis relâcher.']],
    maj(p) {
      const t = transfert(p, 0.08, 0.34, 0.88, 1), f = tours(p, 0.36, 0.63, 0.9, 2, 2);
      pose(t, Math.sin(f), 1 - Math.cos(f)); opa(plie, p < 0.36 ? t : 0.15 * t); opa(t2, p > 0.36 && p < 0.95 ? 0.85 : 0);
    } };
};
// coussin souple entre la cuisse et le genou du praticien : dessous drapé sur la peau, dessus creusé par le pantalon
function coussin(k, [x0, y0, z0], [dx, dz]) {
  const geo = new T.SphereGeometry(1, 48, 24), p = geo.attributes.position;
  // surface lissée par un galet de 7 cm de rayon, vue de dessus (s = 1) ou de dessous (s = -1), jusqu'à la hauteur « haut » : le mollet relevé ne compte pas
  const relief = (faces, s, haut) => {
    const pts = [];
    for (const [a, idx] of faces) for (const i of new Set(idx)) { const q = vec().fromArray(a, 3 * i); if (Math.abs(q.x - x0) < dx + 0.015 && Math.abs(q.z - z0) < dz + 0.03 && q.y > y0 && q.y < y0 + haut) pts.push(q); }
    return (x, z) => s * pts.reduce((m, q) => Math.max(m, s * q.y - ((q.x - x) ** 2 + (q.z - z) ** 2) / 0.14), -9);
  };
  const cuisse = relief(k.peau || (k.peau = peauMonde(k)), 1, 0.092), genou = relief(peauMonde({ c: k.c, P: { tissus: k.pr.tissus } }), -1, 0.2);
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i), Z = p.getZ(i), r = Math.min(1, Math.hypot(X, Z)), n = r && (Math.abs(X / r) ** 4 + Math.abs(Z / r) ** 4) ** -0.25; // disque ouvert en carré arrondi
    const x = x0 + dx * X * n, z = z0 + dz * Z * n, bas = cuisse(x, z), e = Math.sqrt(1 - r ** 5);
    p.setXYZ(i, x, p.getY(i) > 0 ? Math.max(bas + 0.004, Math.min(bas + 0.012 + 0.016 * e, genou(x, z) + 0.001)) : bas + 0.012 * (1 - e), z);
  }
  geo.computeVertexNormals();
  return maille(geo, M.table, k.c.scene);
}
D['ch-tt-pv'] = (c) => {
  // procubitus, table basse, genou à 90° ; genou céphalique du praticien sur le creux poplité (coussin), mains croisées autour de la cheville
  const k = installer(c, 'ch-tt-pv', 'pv', 0.1, 0.12, { x: 0.5, z: 0.6, face: PI, penche: 0.55, fente: 0, sol: 0.32 }), { P, pr } = k;
  reposJambes(P, 'pv');
  const pose = (t, a, b) => { membre(P, 'G', vec(1, -0.1, 0.03), vec(0.12, 1, 0.02)); pied(P, 'G', vec(1, 0.1, 0.1), vec(0.1, -1, 0)); P.chevilleG.position.y = -0.41 - 0.0065 * t; P.chevilleG.rotateZ(rad(8) * a); P.chevilleG.rotateX(rad(7) * b); };
  pose(0, 0, 0); const K = osPied(P, 'G');
  const g = monde(P.genouG), h = HANCHE(pr, 'G');
  membre(pr, 'G', vec(g.x - 0.115, g.y + 0.126, g.z - 0.02).sub(h).setLength(0.43), vec(-0.05, -0.12, 1)); pied(pr, 'G', vec(0, -0.75, 0.65), vec(0, -0.65, -0.75));
  coussin(k, [g.x - 0.13, g.y, g.z], [0.07, 0.08]);
  tenir(k, 'D', P.chevilleG, peau(k, P.chevilleG, [0, -0.02, 0.028], [0, 1, 0.25]), [-0.3, 0.05, -0.95], { partie: 'commissure', coude: [1, 0.4, 0] });
  tenir(k, 'G', P.chevilleG, peau(k, P.chevilleG, [0, -0.045, -0.02], [0, 0.15, -1]), [0.3, 0.05, -0.95], { partie: 'commissure', coude: [1, 0.4, 0] });
  k.regard(P.chevilleG); fenetre(P, c.ancre(P.chevilleG, [0, -0.005, 0]), 0.105, 0.3); [K.talus, K.calca].forEach((x) => teinter(x, M.osMob)); [K.tibia, K.fibula].forEach((x) => teinter(x, M.osFixe));
  const y = monde(P.chevilleG), tire = fl(c.scene, [[y.x - 0.13, y.y - 0.05, y.z], [y.x - 0.13, y.y + 0.08, y.z]]), t2 = fl(P.chevilleG, arc([0, -0.03, 0.22], 0.05, 25, 325, 'xy'), { r: 0.003 });
  return { cam: [-0.15, 1.9, -1.0], cible: [0.55, 1.15, 0.2], detail: [0.56, 1.25, 0.18], cycle: 8200, instants: [0.02, 0.18, 0.34, 0.53, 0.66, 0.84], liens: () => [[HANCHE(pr, 'G'), vec(g.x - 0.115, g.y + 0.126, g.z - 0.02), 0.43]],
    etapes: [[0, 0.12, 'Genou du praticien sur le creux poplité protégé par un coussin. Commissures sur le talus et le calcanéus.'], [0.12, 0.32, 'Se redresser sur son appui : la tibio-tarsienne se décoapte.'], [0.32, 0.65, 'Garder la traction : circumductions internes.'], [0.65, 1, 'Circumductions externes, puis relâcher.']],
    maj(p) {
      const t = transfert(p, 0.1, 0.3, 0.94, 1), f = tours(p, 0.32, 0.64, 0.95, 2, 2);
      pose(t, Math.sin(f), 1 - Math.cos(f)); pr.tronc.rotation.x = pr.t0 - 0.05 * t; opa(tire, p < 0.32 ? t : 0.15 * t); opa(t2, p > 0.32 && p < 0.95 ? 0.85 : 0);
    } };
};
// naviculaire et cuboïde en procubitus : genou fléchi, pied à hauteur de la taille du praticien ; un pouce le long de l'os, l'autre en travers par-dessus
function plante(c, id, cuboide) {
  const k = installer(c, id, 'pv', 0.24, 0.02, { x: 1.5, z: -0.12, face: -PI / 2, penche: 0.3, fente: 0.4, avant: 'G' }), { P } = k;
  reposJambes(P, 'pv');
  const pose = (a, b) => { membre(P, 'D', vec(1, -0.09, -0.05), vec(0.8, 0.6, -0.03)); pied(P, 'D', vec(0.92, -0.38, -0.03), vec(-0.38, -0.92, 0)); P.chevilleD.rotateX(rad(6) * a); P.chevilleD.rotateZ(rad(6) * b); };
  pose(0, 0); const K = osPied(P, 'D'), actif = cuboide ? K.cub : K.nav, X = cuboide ? -0.019 : 0.014, bord = cuboide ? -1 : 1;
  const g = pivoter(P.medioD, [actif], [X, -0.004, 0.008]), sous = c.ancre(P.medioD, [0, 0, 0]);
  const [un, deux] = cuboide ? ['D', 'G'] : ['G', 'D'], pt = peau(k, P.medioD, [X, -0.004, 0.008], [0, -1, 0]);
  // doigts sous le dos du pied, paumes sur ses bords
  const main = (cc, doigts, paume, leve) => { const s = cc === 'G' ? -1 : 1; tenir(k, cc, sous, pt, [doigts[0], doigts[1], doigts[2] * s], { partie: 'pouce', pose: 'berceau', paume: [paume[0], paume[1], paume[2] * s], coude: [0.5, 0.75, 0.2], leve }); };
  main(un, [-0.45, -0.4, 0.8], [-0.15, 0.7, 0.65]); main(deux, [-0.8, -0.4, 0.35], [-0.5, 0.2, 0.8], 0.017);
  k.regard(P.medioD); fenetre(P, c.ancre(P.medioD, [X * 0.6, -0.01, 0.008]), 0.095, 0.28); K.tout.forEach((x) => teinter(x, M.os)); teinter(actif, M.osMob);
  const nom = cuboide ? 'cuboïde' : 'naviculaire', p1 = fl(P.medioD, [[X + 0.01 * bord, -0.1, 0.008], [X + 0.01 * bord, -0.058, 0.008]], { r: 0.0032 }), p2 = fl(P.medioD, [[X - 0.01 * bord, -0.1, 0.008], [X - 0.01 * bord, -0.058, 0.008]], { r: 0.0032 });
  const y = monde(P.medioD);
  return { cam: [y.x - 0.35, y.y + 0.75, y.z - 0.85], cible: [y.x + 0.02, y.y + 0.02, y.z], detail: [y.x + 0.02, y.y + 0.02, y.z], cycle: 8200,
    etapes: [[0, 0.08, 'Un pouce le long du bord ' + (cuboide ? 'externe du cuboïde' : 'interne du naviculaire') + ', l’autre par-dessus ; les autres doigts soutiennent le dos du pied.'],
      [0.08, 0.53, cuboide ? 'Appui au bord externe avec de petites circumductions du pied : pronation du cuboïde.' : 'Appui au bord interne avec de petites circumductions du pied : supination du naviculaire.'],
      [0.53, 1, cuboide ? 'Appui au bord interne : supination du cuboïde.' : 'Appui au bord externe : pronation du naviculaire.']],
    maj(p) {
      const f = tours(p, 0.08, 0.53, 0.97, 3, 3), a = transfert(p, 0.06, 0.14, 0.46, 0.53), b = transfert(p, 0.53, 0.61, 0.9, 0.97);
      pose(Math.sin(f), 1 - Math.cos(f)); g.rotation.z = rad(13) * bord * (a - b); g.position.y = -0.004 + 0.002 * (a + b);
      sous.position.x = 0.008 * bord * (a - b); opa(p1, a); opa(p2, b);
    } };
}
D['ch-nav-pv'] = (c) => plante(c, 'ch-nav-pv', false);
D['ch-cub-pv'] = (c) => plante(c, 'ch-cub-pv', true);

/* =============== lombaires =============== */
const FEN_LOMB = (k, y, r, fond) => fenetre(k.P, k.c.ancre(k.P.tronc, [0, (y ?? 0.1) - 0.12, -0.05]), r || 0.14, fond || 0.34);
// étage travaillé en ambre, les autres en os
function etage(l, n) { l.forEach((g, i) => { const mat = i === n ? M.actif : M.os; if (g.userData.mat0 !== mat) { teinter(g, mat); g.userData.mat0 = mat; } }); }
// ancre posée sur la peau du dos à la hauteur y (repère du bassin), recalculée sur la courbure
function surDos(k, x, y) {
  const a = k.c.ancre(k.c.scene, [0, 0, 0]), pt = peau(k, k.P.racine, [x, y, -0.03], [0, 0, -1]), loc = k.P.racine.worldToLocal(pt.point.clone());
  a.userData.loc = loc; a.position.copy(pt.point); a.updateMatrixWorld(true);
  a.userData.pose = (dx, dy, dz) => { a.position.copy(k.P.souple(vec(loc.x + (dx || 0), loc.y + (dy || 0), loc.z + (dz || 0)))); };
  return { a, pt };
}
function ventreLombaire(c, id, z, place) {
  const k = installer(c, id, 'pv', 0.12, z, { x: 0.08, z: z + 0.53, face: PI, penche: 0.6, fente: 0.4, avant: 'G', ...place });
  reposJambes(k.P, 'pv'); k.L = osLombaires(k.P, c.scene); k.B = osBassin(k.P, 'G');
  [k.B.iliaque, k.B.autre, k.B.femur].forEach((g) => teinter(g, M.os));
  return k;
}
const etiqL = (k, n) => { const e = k.c.etiq(k.c.ancre(k.c.scene, [0, 0, 0]), 'L' + n); return (m) => { e.textContent = m ? 'L' + m : 'T12'; e.__ancre.position.copy(k.P.souple(vec(-0.055, Y_LOMB(m), -0.13))); }; };
D['lo-rolling'] = (c) => {
  const k = ventreLombaire(c, 'lo-rolling', 0.0), { P, pr, L } = k;
  tenir(k, 'D', P.racine, peau(k, P.racine, [0, -0.03, -0.03], [0, 0, -1]), [0.1, 0, -1], { coude: [0.6, 0.5, 0.2], pose: 'appui' });
  const { a, pt } = surDos(k, 0.012, Y_LOMB(5)), nom = etiqL(k, 5);
  tenir(k, 'G', a, pt, [-0.55, 0, -0.85], { partie: 'pouce', pose: 'plat', coude: [0.6, 0.5, 0.2] });
  k.regard(a); FEN_LOMB(k, 0.1, 0.17);
  const va = fl(P.racine, arc([0, -0.03, -0.02], 0.16, 235, 305, 'xz'), { double: true });
  return { cam: [-0.62, 1.9, -0.75], cible: [0.05, 0.96, 0.05], detail: [0.0, 0.96, 0.02], cycle: 12500,
    etapes: [[0, 0.2, 'Balancer le sacrum en rythme. Au même rythme, le pouce accompagne L5.'], [0.2, 0.8, 'Remonter étage par étage, sans perdre le balancement.'], [0.8, 1, 'Jusqu’à L1 : levier inférieur, donc de bas en haut.']],
    maj(p) {
      const i = Math.min(4, Math.floor(p * 5)), n = 5 - i, u = p * 5 - i, s = S(p * 10), saut = i < 4 ? doux(clamp((u - 0.86) / 0.14, 0, 1)) : 0;
      P.racine.rotation.y = rad(7) * s; P.tronc.rotation.y = -rad(4) * s; P.thorax.rotation.y = -rad(3) * s; P.g.updateMatrixWorld(true);
      a.userData.pose(0.002 * s, (i + saut) * 0.0305 * (1 - doux(clamp((p - 0.9) / 0.1, 0, 1))), 0.0); etage(L, n); L.maj(); nom(n); pr.thorax.rotation.x = pr.x0 + 0.03 * s; opa(va, 0.75);
    } };
};
D['lo-etir-long'] = (c) => {
  const k = ventreLombaire(c, 'lo-etir-long', 0.05, { penche: 0.72, x: 0.02 }), { P, pr, L } = k;
  const bas = c.ancre(P.racine, [0, 0, 0]), { a: haut, pt } = surDos(k, 0.04, Y_LOMB(1) - 0.012);
  // avant-bras croisés : la main céphalique (gauche) sur l'hémi-base du sacrum, la main caudale (droite) en regard de L1
  tenir(k, 'G', bas, peau(k, P.racine, [0.032, 0.018, -0.03], [0, 0, -1]), [0.95, 0, -0.35], { partie: 'talon', pose: 'talon', coude: [0.7, 0.2, 0.1] });
  tenir(k, 'D', haut, pt, [-0.95, 0, -0.35], { partie: 'talon', pose: 'talon', coude: [0.7, 0.1, 0.1] });
  k.regard(haut); FEN_LOMB(k, 0.11, 0.15);
  const mus = ell(c.scene, [0, 0, 0], [0.024, 0.09, 0.013], M.muscle), t1 = fl(P.racine, [[0.04, 0.06, -0.17], [0.04, -0.03, -0.17]]), t2 = fl(P.thorax, [[0.04, -0.08, -0.16], [0.04, 0.01, -0.16]]);
  return { cam: [-0.55, 2.0, -0.85], cible: [0.02, 0.98, 0.07], detail: [0.0, 0.97, 0.06], cycle: 5600,
    etapes: [[0, 0.12, 'Avant-bras croisés. Un talon de main sur l’hémi-base du sacrum, l’autre en regard de la transverse de L1.'], [0.12, 0.45, 'S’abaisser vers la table en pliant les coudes : les mains s’écartent, la masse musculaire s’étire.'], [0.45, 1, 'Garder la tension et travailler en rythme.']],
    maj(p) {
      const t = transfert(p, 0.1, 0.42, 0.9, 1) * (0.86 + 0.14 * Math.cos(PI2 * 3 * clamp((p - 0.45) / 0.45, 0, 1)));
      P.g.updateMatrixWorld(true); haut.userData.pose(0, 0.012 * t, 0.004 * t); bas.position.set(0, -0.01 * t, 0.004 * t); pr.tronc.rotation.x = pr.t0 + 0.05 * t;
      mus.position.copy(P.souple(vec(0.036, 0.105, -0.078))); mus.quaternion.copy(P.tronc.getWorldQuaternion(new T.Quaternion())); mus.scale.set(0.024 - 0.003 * t, 0.085 + 0.013 * t, 0.013);
      etage(L, -1); L.maj(); opa(t1, 0.15 + 0.85 * t); opa(t2, 0.15 + 0.85 * t);
    } };
};
D['lo-etir-trans'] = (c) => {
  const k = ventreLombaire(c, 'lo-etir-trans', 0.09, { penche: 0.68, x: 0.05 }), { P, pr, L } = k;
  // côté opposé : le praticien est à gauche du patient, il étire la masse musculaire droite et ramène l'EIAS droite
  const { a, pt } = surDos(k, -0.022, Y_LOMB(4) - 0.012), nom = etiqL(k, 4);
  tenir(k, 'G', a, pt, [-0.35, 0, -0.95], { partie: 'talon', pose: 'talon', coude: [0.6, 0.4, 0.1] });
  tenir(k, 'D', P.racine, peau(k, P.racine, [-0.08, 0.02, 0.02], [-0.8, 0.1, 0.6]), [-0.1, -0.85, -0.3], { partie: 'indexBout', pose: 'berceau', coude: [0.6, 0.3, 0.1] });
  k.regard(a); FEN_LOMB(k, 0.1, 0.15);
  const mus = ell(c.scene, [0, 0, 0], [0.024, 0.09, 0.013], M.muscle), pousse = fl(c.scene, [[0, 0, 0], [0, 0, -0.08]]), tire = fl(c.scene, [[0.09, 1.02, -0.12], [0.09, 1.06, -0.04]]);
  return { cam: [-0.7, 1.95, -0.85], cible: [0.05, 0.97, 0.03], detail: [0.0, 0.97, 0.0], cycle: 9000,
    etapes: [[0, 0.1, 'Talon de la main en dehors des épineuses, du côté opposé. L’autre main crochète l’EIAS.'], [0.1, 0.34, 'Une main ramène l’EIAS, l’autre repousse les muscles en dehors, sans glisser.'], [0.34, 1, 'En rythme, puis remonter la main jusqu’à la charnière dorso-lombaire.']],
    maj(p) {
      const i = Math.min(3, Math.floor(Math.max(0, p - 0.1) / 0.225)), u = p < 0.1 ? 0 : (p - 0.1) / 0.225 - i, t = 0.5 - 0.5 * Math.cos(PI2 * clamp(u / 0.85, 0, 1)), n = 4 - i, saut = i < 3 ? doux(clamp((u - 0.86) / 0.14, 0, 1)) : 0;
      P.racine.rotation.y = -rad(8) * t; P.tronc.rotation.y = rad(4) * t; P.thorax.rotation.y = rad(4) * t; P.g.updateMatrixWorld(true);
      a.userData.pose(-0.009 * t, (i + saut) * 0.0305 * (1 - doux(clamp((p - 0.9) / 0.1, 0, 1))), 0.004 * t);
      mus.position.copy(P.souple(vec(-0.038 - 0.009 * t, 0.105, -0.078))); mus.quaternion.copy(P.tronc.getWorldQuaternion(new T.Quaternion())); mus.scale.set(0.024 - 0.004 * t, 0.095, 0.013 + 0.003 * t);
      pousse.position.copy(a.position).add(vec(0, 0.09, -0.02)); etage(L, -1); L.maj(); nom(n); balancer(pr, 0, -0.012 * t); opa(pousse, 0.15 + 0.85 * t); opa(tire, 0.15 + 0.85 * t);
    } };
};
D['lo-circ-hanche'] = (c) => {
  const k = cravate(c, 'lo-circ-hanche', { flexion: 116 }), { P, pr } = k, L = osLombaires(P, c.scene), nom = etiqL(k, 5);
  const { a, pt } = surDos(k, -0.045, 0.07);
  tenir(k, 'G', a, pt, [-0.1, 0.05, -1], { partie: 'indexBout', pose: 'plat', coude: [0.7, 0.6, 0.1] });
  mainInterne(k); k.regard(P.hancheD); FEN_LOMB(k, 0.1, 0.23, 0.26);
  [k.K.iliaque, k.K.autre, k.K.femur].forEach((g) => teinter(g, M.os));
  const trait = fl(c.scene, cerclePts(monde(P.genouD).add(vec(0, 0.09, 0)), 0.1));
  return { cam: [-0.72, 1.75, -1.2], cible: [0.0, 1.1, 0.22], detail: [-0.08, 0.93, 0.17], cycle: 12000, liens: k.liens,
    etapes: [[0, 0.1, 'Genou dans le sillon delto-pectoral. L’index crochète l’épineuse de L4, le majeur celle de L5.'], [0.1, 0.4, 'Circumductions externes au-delà de la hanche et de la sacro-iliaque : L5 bouge sous L4 fixée.'], [0.4, 1, 'Remonter d’un étage à la fois, jusqu’à T12-L1.']],
    maj(p) {
      const i = Math.min(4, Math.floor(p * 5)), f = PI2 * 5 * p, a2 = (1 - Math.cos(f)) / 2, u = p * 5 - i, saut = i < 4 ? doux(clamp((u - 0.88) / 0.12, 0, 1)) : 0;
      P.racine.rotation.x = rad(-9) * a2; P.racine.rotation.y = rad(-4) * Math.sin(f); P.tronc.rotation.x = rad(5) * a2; P.tronc.rotation.y = rad(3) * Math.sin(f); P.thorax.rotation.x = rad(4) * a2;
      k.genou(0.05 * Math.sin(f) - 0.03 * a2, 0.055 * (1 - Math.cos(f)) - 0.03);
      a.userData.pose(0, (i + saut) * 0.0305 * (1 - doux(clamp((p - 0.9) / 0.1, 0, 1))), 0); etage(L, 5 - i); L.maj(); nom(5 - i); opa(trait, 0.6);
    } };
};
D['lo-psoas'] = (c) => {
  const k = cravate(c, 'lo-psoas', { flexion: 104, dedans: 0.07 }), { P } = k, L = osLombaires(P, c.scene);
  const pt = peau(k, P.racine, [-0.072, 0.085, 0.02], [-0.1, 0, 1]), a = tenir(k, 'G', P.racine, pt, [-0.65, -0.25, -0.75], { partie: 'pouce', pose: 'appui', coude: [0.6, 0.5, 0.2] });
  mainInterne(k); k.regard(a); fenetre(P, c.ancre(P.racine, [-0.06, 0.07, 0.03]), 0.15, 0.3);
  [k.K.iliaque, k.K.autre, k.K.femur].forEach((g) => teinter(g, M.os)); etage(L, -1);
  const psoas = fuseau(c.scene, 0.0165, 0.0165, vec(0, 1, 0)), appui = fl(P.racine, [[-0.072, 0.085, 0.24], [-0.072, 0.085, 0.16]]), z0 = a.position.z;
  return { cam: [-0.85, 1.95, -0.8], cible: [-0.02, 1.08, 0.2], detail: [-0.08, 0.98, 0.2], cycle: 9000, liens: k.liens,
    etapes: [[0, 0.16, 'Hanche en flexion et adduction : le psoas est raccourci. Pouce au tiers externe de la ligne EIAS-ombilic.'], [0.16, 0.8, 'Pression constante du pouce, petites circumductions externes de hanche avec le corps.'], [0.8, 1, 'Arrêter quand le psoas se relâche sous le pouce.']],
    maj(p) {
      const t = transfert(p, 0.03, 0.15, 0.9, 1), f = PI2 * 4 * arcTemps(p, 0.16, 0.9);
      k.genou(0.028 * Math.sin(f), 0.028 * (1 - Math.cos(f)) - 0.03); a.position.z = z0 - 0.012 * t;
      const pts = [vec(-0.026, 0.16, -0.045), vec(-0.05, 0.08, -0.005 - 0.004 * t), vec(-0.068, 0.02, 0.028)].map((v) => P.souple(v).clone()); pts.push(P.hancheD.localToWorld(vec(0.012, -0.05, -0.008)));
      psoas.tracer(pts); L.maj(); opa(appui, 0.15 + 0.85 * t);
    } };
};
/* décubitus latéral, hanches et genoux à 90°, genoux sur la cuisse du praticien : caudale (manivelle) ou céphalique (flexion) */
function manivelle(c, id, place) {
  const o = { cote: 'D', bassin: [-0.14, 0.62], genou: 97, ...place }, m = o.cote === 'D' ? -1 : 1;
  const k = lateral(c, id, { x: o.bassin[0], z: o.bassin[1], face: PI + 0.35 * m, penche: o.penche ?? 0.3, fente: 0, sol: 0.1 }), { P, pr } = k;
  k.L = osLombaires(P, c.scene); k.B = osBassin(P, 'G'); [k.B.iliaque, k.B.autre, k.B.femur].forEach((g) => teinter(g, M.os));
  // f : flexion des hanches (0 à 1), leve : élévation des chevilles (inclinaison) ; jambes serrées l'une sur l'autre
  k.jambes = (f, leve) => {
    const a = rad(74 + 24 * f), b = a - rad(o.genou), cu = (y) => vec(Math.cos(a), y, Math.sin(a)), j = (y) => vec(Math.cos(b), y + leve, Math.sin(b));
    membre(P, 'G', cu(-0.1), j(-0.01)); membre(P, 'D', cu(0.07), j(0.06));
    for (const cc of ['D', 'G']) pied(P, cc, vec(Math.cos(b + 1.36), 0, Math.sin(b + 1.36)), j(0).negate()); // pieds relâchés dans le prolongement des jambes
  };
  k.jambes(0, 0);
  // flexion lombaire : le bassin s'enroule sous le thorax
  k.enrouler = (r, incl) => { P.racine.rotation.x = -rad(r); P.tronc.rotation.x = rad(r * 0.55); P.thorax.rotation.x = rad(r * 0.45); P.racine.rotation.z = rad(incl || 0); P.tronc.rotation.z = -0.09 - rad((incl || 0) * 0.55); P.thorax.rotation.z = -0.03 - rad((incl || 0) * 0.45); P.g.updateMatrixWorld(true); };
  // fente ouverte vers la jambe portante, qui soutient les genoux ; t : appui reporté sur elle
  k.appuis = (t) => {
    pr.racine.position.set(m * 0.03 * t, 0.8 - 0.015 * t, 0.02 * t); pr.tronc.rotation.x = pr.t0; pr.g.updateMatrixWorld(true);
    const L = (x, y, z) => pr.g.localToWorld(vec(x, y, z)), autre = o.cote === 'D' ? 'G' : 'D';
    jambePrat(pr, o.cote, L(m * 0.7, 0.5, 0.75), L(m * 0.4, 0.09, 0.08), vec(m * 0.5, 0, 1).transformDirection(pr.g.matrixWorld));
    jambePrat(pr, autre, L(-m * 0.3, 0.5, 0.8), L(-m * 0.17, 0.09, -0.16), vec(-m * 0.25, 0, 1).transformDirection(pr.g.matrixWorld));
  };
  k.appuis(0);
  k.liens = () => [dansBoite(monde(pr.racine), c.scene, [o.bassin[0], 0.9, o.bassin[1]], [0.04, 1, 0.04])];
  return k;
}
D['lo-flexion-dl'] = (c) => {
  const k = manivelle(c, 'lo-flexion-dl', { cote: 'G', bassin: [0.15, 0.6], penche: 0.95, genou: 130 }), { P, pr, L } = k, nom = etiqL(k, 5);
  const bas = c.ancre(P.racine, [0, 0, 0]), { a: haut, pt } = surDos(k, 0.02, Y_LOMB(5) + 0.008);
  tenir(k, 'D', bas, peau(k, P.racine, [0.02, -0.01, -0.03], [0, 0, -1]), [-0.9, -0.42, 0.05], { partie: 'indexBout', pose: 'plat', coude: [0.7, 0.3, 0] });
  tenir(k, 'G', haut, pt, [0.9, -0.42, 0.05], { partie: 'indexBout', pose: 'plat', coude: [0.7, 0.3, 0] });
  k.regard(haut); FEN_LOMB(k, 0.09, 0.15);
  const t1 = fl(P.racine, [[0.09, 0.0, -0.13], [0.09, -0.08, -0.13]]), t2 = fl(P.thorax, [[0.09, -0.1, -0.13], [0.09, -0.02, -0.13]]);
  return { cam: [-0.45, 1.85, -1.15], cible: [0.05, 0.98, 0.15], detail: [-0.05, 0.96, 0.05], cycle: 9600, contact: 5,
    etapes: [[0, 0.34, 'Augmenter la fente : le rachis s’enroule. Les mains s’écartent et ouvrent l’espace L5-S1.'], [0.34, 1, 'En rythme, puis monter d’un étage à la fois.']],
    // épaules à l'aplomb du bassin du patient, sinon le coude céphalique se lève à hauteur d'épaule
    liens: () => [...k.liens(), dansBoite(pr.thorax.localToWorld(vec(0, 0.45, 0)), c.scene, [-0.04, 1.43, 0.3], [0.05, 0.05, 0.05]), coudeDans(k, 'G', c.scene, [-0.36, 1.17, 0.2], [0.07, 0.05, 0.08])],
    maj(p) {
      const i = Math.min(2, Math.floor(p * 3)), u = p * 3 - i, t = transfert(u, 0.05, 0.45, 0.5, 0.92), saut = i < 2 ? phase(u, 0.9, 1) : -2 * phase(u, 0.55, 1), n = 5 - i;
      k.enrouler(16 * t); k.jambes(1.2 + 0.6 * t, 0); k.appuis(t); haut.userData.pose(0, (i + saut) * 0.0305 + 0.006 * t, 0); bas.position.y = (i + saut) * 0.012 - 0.006 * t;
      etage(L, n); L.maj(); nom(n); opa(t1, 0.15 + 0.85 * t); opa(t2, 0.15 + 0.85 * t);
    } };
};
// chevilles portées dans la paume, doigts sous la malléole du côté de la table
const prendChevilles = (k) => tenir(k, 'D', k.P.genouD, peau(k, k.P.genouD, [0, -0.365, 0], [-0.8, 0, 0.6]), [0.1, -0.1, -1], { pose: 'berceau', coude: [0.5, 0.6, 0] });
D['lo-flex-ext-dl'] = (c) => {
  const k = manivelle(c, 'lo-flex-ext-dl'), { P, pr, L } = k, nom = etiqL(k, 1), { a, pt } = surDos(k, 0.0, Y_LOMB(1));
  prendChevilles(k);
  tenir(k, 'G', a, pt, [0.6, -0.6, -0.4], { partie: 'indexBout', pose: 'plat', coude: [0.7, 0.2, 0] });
  k.regard(a); FEN_LOMB(k, 0.12, 0.16);
  const fx = fl(c.scene, arc([-0.04, H + 0.4, 0.12], 0.17, -20, 55, 'xz')), ex = fl(c.scene, arc([-0.04, H + 0.4, 0.12], 0.17, 55, -20, 'xz'));
  return { cam: [-0.6, 1.95, -1.15], cible: [0.12, 0.98, 0.2], detail: [-0.12, 0.96, 0.06], cycle: 14000,
    etapes: [[0, 0.2, 'Fléchir les hanches jusqu’à engager L1, puis reporter ses appuis d’avant en arrière.'], [0.2, 0.6, 'En extension, les doigts poussent l’épineuse vers l’avant.'], [0.6, 1, 'Descendre d’étage en étage en diminuant la flexion de hanche.']],
    liens: k.liens,
    maj(p) {
      const i = Math.min(4, Math.floor(p * 5)), u = p * 5 - i, s = S(u) * (i < 4 ? 1 : 1 - phase(u, 0.45, 0.7)), n = 1 + i, saut = i < 4 ? phase(u, 0.9, 1) : -4 * phase(u, 0.4, 1);
      k.enrouler(4 + 11 * s); k.jambes(0.55 - 0.1 * (i + saut) + 0.45 * s, 0); k.appuis(s); a.userData.pose(0, -(i + saut) * 0.0305, 0.003 * Math.max(0, -s));
      etage(L, n); L.maj(); nom(n); opa(fx, Math.max(0, s)); opa(ex, Math.max(0, -s));
    } };
};
D['lo-incl-dl'] = (c) => {
  const k = manivelle(c, 'lo-incl-dl'), { P, pr, L } = k, nom = etiqL(k, 5), { a, pt } = surDos(k, 0.013, Y_LOMB(5));
  prendChevilles(k);
  tenir(k, 'G', a, { point: pt.point, normale: vec(0, 0.45, -0.9).normalize() }, [-0.1, -0.98, 0.1], { partie: 'pouce', pose: 'appui', coude: [0.7, 0.1, 0] });
  k.regard(a); FEN_LOMB(k, 0.1, 0.16);
  const monte = fl(c.scene, [[0.6, 1.05, 0.42], [0.6, 1.18, 0.42]]), baisse = fl(c.scene, [[-0.11, 1.17, -0.02], [-0.11, 1.07, -0.02]]);
  return { cam: [-0.6, 1.9, -1.15], cible: [0.14, 0.99, 0.2], detail: [-0.1, 0.97, 0.05], cycle: 11000,
    etapes: [[0, 0.12, 'Fléchir le rachis jusqu’à l’étage choisi. Pouce sur la face latérale de l’épineuse de L5.'], [0.12, 0.4, 'Élever les chevilles vers le plafond et pousser l’épineuse vers la table.'], [0.4, 1, 'Répéter en rythme, puis monter d’un étage, jusqu’à L1.']],
    liens: k.liens,
    maj(p) {
      const i = Math.min(4, Math.floor(p * 5)), u = p * 5 - i, t = transfert(u, 0.08, 0.42, 0.5, 0.88), n = 5 - i, saut = i < 4 ? phase(u, 0.9, 1) : -4 * phase(u, 0.55, 1);
      k.enrouler(8 + i + saut, 7 * t); k.jambes(0.35 + 0.08 * (i + saut), 0.3 * t); k.appuis(t); a.userData.pose(-0.004 * t, (i + saut) * 0.0305, 0);
      etage(L, n); L.maj(); nom(n); opa(monte, 0.15 + 0.85 * t); opa(baisse, 0.15 + 0.85 * t);
    } };
};
/* Patient assis en fond de table, pieds dans le vide ; praticien du côté choisi, un genou plié sur la table derrière le bassin du patient, l'autre pied au sol. */
function auBout(c, id, cote, place) {
  const m = cote === 'D' ? 1 : -1, k = (c.table({ trou: false, sol: 0.12 }), installer(c, id, 'sans', 0.66, -m * (place?.ecart || 0), { x: 0.6, z: m * 0.36, face: 0.3, penche: 0.15, fente: 0, sol: 0.12, ...place })), { P, pr } = k, plie = cote === 'D' ? 'G' : 'D';
  P.g.rotation.y = PI / 2;
  for (const cc of ['D', 'G']) { P['hanche' + cc].rotation.set(-PI / 2, 0, (cc === 'G' ? 1 : -1) * 0.06); P['genou' + cc].rotation.x = PI / 2; P['cheville' + cc].rotation.x = 0.25; }
  P.racine.position.y = H + 0.115; pr.racine.position.y = place?.haut || 0.8;
  // en amazone : le bassin s'ouvre vers la tête de la table, la cuisse longe le bord et la jambe pend au dehors
  if (place?.amazone) { pr.racine.rotation.y = place.amazone; pr.tronc.rotation.order = 'YXZ'; pr.tronc.rotation.y = -place.amazone; }
  c.scene.updateMatrixWorld(true);
  // sinon le genou plié reste derrière le sacrum du patient, sans entrer dans la fesse ; le pied dépasse du bord
  k.jambesP = () => {
    pr.g.updateMatrixWorld(true); const b = pr.sol, h = HANCHE(pr, plie), dx = Math.min(h.x - 0.42, 0.3), dy = h.y - H - 0.07;
    if (place?.amazone) { genouVers(pr, plie, vec(h.x - 0.42, H + 0.085, m * 0.4), vec(-0.08, -1, m * 0.05)); pied(pr, plie, vec(-0.85, -0.45, m * 0.35), vec(-0.4, 1, 0)); }
    else { genouVers(pr, plie, h.clone().add(vec(-dx, -dy, -m * Math.sqrt(Math.max(0.01, 0.1849 - dx * dx - dy * dy)))), vec(-0.12, -0.03, m)); pied(pr, plie, vec(-0.15, -0.62, m * 0.77), vec(0, -0.78, -m * 0.6)); }
    jambePrat(pr, cote, vec(b.x + 1.5, 0.6, b.z + m * 0.25), vec(b.x + 0.2, 0.21, b.z + m * 0.15), vec(0.95, 0, -m * 0.3));
  };
  k.jambesP();
  // bassin au bord du plateau, une fesse dessus
  k.fesse = () => [dansBoite(monde(pr.racine), c.scene, [0.46, 1, m * 0.335], [0.1, 1, 0.025])];
  return k;
}
function enFond(c, id) {
  const k = auBout(c, id, 'G'), { P, pr } = k;
  // mains sur les épaules opposées, coudes superposés : la paume épouse le dessus de l'épaule, les doigts retombent en arrière
  const pose = {};
  const bras = () => {
    const t = (x, y, z) => P.thorax.localToWorld(vec(x, y, z));
    for (const [cc, s, dy] of [['D', -1, 0.05], ['G', 1, 0.12]]) {
      const ep = monde(P['epaule' + cc]), but = P.thorax.localToWorld((pose[cc] || vec(-s * 0.13, 0.375, 0.06)).clone()), co = ik(ep, but, 0.28, 0.25, t(s * 0.02, 0.1 + dy, 0.5));
      orienter(P['epaule' + cc], co.clone().sub(ep)); orienter(P['coude' + cc], but.clone().sub(co));
      orienterMain(P['poignet' + cc], vec(s * 0.25, -0.95, -0.2).transformDirection(P.thorax.matrixWorld), vec(-s * 0.35, -0.1, -0.93).transformDirection(P.thorax.matrixWorld)); P['main' + cc].poser('berceau', [1.25, 1.2, 1.15, 1.1]);
    }
  };
  bras(); c.scene.updateMatrixWorld(true);
  // contact mesuré : dessus de l'épaule opposée, puis poignet reculé de la longueur de la paume
  for (const [cc, s] of [['D', -1], ['G', 1]]) {
    const haut = P.thorax.worldToLocal(peau(k, P.thorax, [-s * 0.155, 0.27, 0.004], [0, 1, 0]).point), dec = P.thorax.worldToLocal(P['main' + cc].parties.paume.getWorldPosition(vec())).sub(P.thorax.worldToLocal(monde(P['poignet' + cc])));
    pose[cc] = haut.sub(dec).add(vec(0, -0.006, 0));
  }
  bras(); k.L = osLombaires(P, c.scene); k.B = osBassin(P, 'D'); [k.B.iliaque, k.B.autre, k.B.femur].forEach((g) => teinter(g, M.os));
  k.bras = bras;
  return k;
}
// main externe sur l'épaule opposée, avant-bras sous les coudes du patient
const epauleOpposee = (k) => tenir(k, 'G', k.P.thorax, peau(k, k.P.thorax, [-0.16, 0.24, 0.02], [-1, 0, 0.3]), sens(k.P.thorax, -0.25, 0.2, -0.95), { pose: 'berceau', paume: sens(k.P.thorax, 0.95, 0, -0.25), coude: [0.5, 0.2, -0.4] });
const lienOppose = (k) => (cc) => (cc === 'G' ? [['poignet', [-0.16, 0.19, 0.15], [0.03, 0.04, 0.03]], [1, [-0.21, 0.26, -0.05], [0.02, 0.04, 0.03]]].map((l) => partieDans(k, cc, l[0], k.P.thorax, l[1], l[2])) : []);
D['lo-assis'] = (c) => {
  const k = enFond(c, 'lo-assis'), { P, pr, bras, jambesP } = k;
  const nom = etiqL(k, 5), { a, pt } = surDos(k, -0.034, Y_LOMB(5));
  tenir(k, 'D', a, pt, sens(P.racine, -0.95, -0.15, 0.1), { partie: 'hypo', pose: 'plat', coude: [0.9, 0.4, 0.4] });
  epauleOpposee(k);
  k.regard(a); FEN_LOMB(k, 0.1, 0.16);
  const flI = fl(P.tronc, arc([0, 0.05, -0.02], 0.8, 101, 79, 'xy'), { r: 0.005 }), flR = fl(P.thorax, arc([0, 0.0, 0], 0.21, 295, 250, 'xz'), { r: 0.005 }), flE = fl(P.thorax, arc([0, 0.05, 0], 0.4, 40, 70, 'yz').map(([x, y, z]) => [x, z, y]), { r: 0.005 });
  return { cam: [-0.75, 1.7, 0.25], cible: [0.6, 1.12, -0.1], detail: [0.55, 1.02, -0.05], cycle: 10500,
    liensMain: lienOppose(k),
    etapes: [[0, 0.25, 'Extension : l’avant-bras externe soulève les coudes du patient.'], [0.25, 0.5, 'Inclinaison du côté du praticien : laisser venir le patient vers soi.'], [0.5, 0.75, 'Rotation : l’hypothénar avance la transverse de L5.'], [0.75, 1, 'Retour au neutre, puis passer à l’étage au-dessus.']],
    maj(p) {
      const e = transfert(p, 0.02, 0.22, 0.76, 0.96), i = transfert(p, 0.25, 0.46, 0.76, 0.96), r = transfert(p, 0.5, 0.7, 0.76, 0.96);
      P.tronc.rotation.set(-rad(7) * e, rad(8) * r, -rad(6.5) * i); P.thorax.rotation.set(-rad(5) * e, rad(7) * r, -rad(5) * i); P.g.updateMatrixWorld(true);
      bras(); a.userData.pose(0, 0, 0.004 * r); etage(k.L, 5); k.L.maj(); nom(5); balancer(pr, 0, -0.045 * i); jambesP();
      opa(flE, p < 0.25 ? e : 0); opa(flI, p > 0.25 && p < 0.52 ? i : 0); opa(flR, p > 0.5 ? r : 0);
    } };
};

/* =============== coude et poignet =============== */
/* Os du bras et de l'avant-bras droits, replacés à chaque image : le radius tourne autour de l'ulna avec la main. */
function osBras(k) {
  const { P, c } = k, g = c.scene, B = { humerus: grp(g), ulna: grp(g), radius: grp(g) };
  osEntre(B.humerus, [0, 0.2, 0], [0, 0.03, 0], 0.0105, M.os); os(B.humerus, [0, 0.004, 0], [0.0265, 0.0115, 0.0115]); os(B.humerus, [-0.022, 0.012, 0], [0.0075, 0.011, 0.008]); os(B.humerus, [0.024, 0.01, 0], [0.007, 0.01, 0.008]); osEntre(B.humerus, [0, 0.05, 0], [0, 0.012, 0], 0.0135, M.os);
  os(B.ulna, [0, 0.0095, -0.011], [0.0095, 0.0125, 0.0095]); os(B.ulna, [0, -0.012, 0.007], [0.0085, 0.009, 0.009]); os(B.ulna, [0, -0.012, -0.007], [0.0095, 0.02, 0.0095]);
  const tigeU = grp(B.ulna), tigeR = grp(B.radius);
  osEntre(tigeU, [0, 0, 0], [0, -1, 0], 0.0062, M.os); osEntre(tigeR, [0, 0, 0], [0, -1, 0], 0.0066, M.os);
  B.tete = grp(B.radius); maille(new T.CylinderGeometry(0.0112, 0.0102, 0.0105, 24), M.os, B.tete); osEntre(B.tete, [0, -0.004, 0], [0, -0.022, 0], 0.0068, M.os);
  B.distR = grp(g); os(B.distR, [0, 0, 0], [0.0125, 0.0115, 0.0095]); os(B.distR, [-0.008, -0.007, 0], [0.004, 0.006, 0.0042]);
  B.distU = grp(g); os(B.distU, [0, 0, 0], [0.0078, 0.009, 0.0075]); os(B.distU, [0.003, -0.009, -0.002], [0.003, 0.0045, 0.003]);
  const u = vec(), v = vec(), x = vec(), z = vec(), tige = (t, a, b) => { t.position.copy(a); const d = b.clone().sub(a), l = d.length(); t.quaternion.setFromUnitVectors(vec(0, -1, 0), d.divideScalar(l)); t.scale.set(1, l, 1); };
  B.dTete = 0; B.dR = 0; B.dU = 0;
  B.maj = () => {
    P.g.updateMatrixWorld(true);
    const ep = monde(P.epauleD), co = monde(P.coudeD), po = monde(P.poignetD), q = P.mainD.g.getWorldQuaternion(new T.Quaternion());
    u.copy(co).sub(ep).normalize(); v.copy(po).sub(co).normalize(); x.crossVectors(u, B.haut || v); // bras presque tendu : l'axe du coude vient de B.haut, sinon il tournerait d'une image à l'autre
    if (x.lengthSq() < 1e-4) x.copy(B.axe || vec(1, 0, 0)); x.normalize(); B.axe = x.clone();
    // côté latéral du coude droit : opposé à la direction de la paume en position neutre
    const lat = x.clone(), base = (y) => { z.crossVectors(lat, y).normalize(); return new T.Quaternion().setFromRotationMatrix(mBase.makeBasis(vec().crossVectors(z, y), y, z.clone().negate())); };
    B.humerus.position.copy(co); B.humerus.quaternion.copy(base(u.clone().negate())); B.ulna.position.copy(co); B.ulna.quaternion.copy(base(v.clone().negate()));
    const pouce = vec(-1, 0, 0).applyQuaternion(q), dos = vec(0, 0, -1).applyQuaternion(q), av = vec(0, 0, 1).applyQuaternion(B.ulna.quaternion);
    B.pouce = pouce; B.dos = dos; B.avant = av; B.lat = lat;
    const bas = po.clone().addScaledVector(v, -0.012), r2 = bas.clone().addScaledVector(pouce, 0.0098).addScaledVector(dos, -B.dR), u2 = bas.clone().addScaledVector(pouce, -0.014).addScaledVector(dos, 0.003 - B.dU);
    const t = co.clone().addScaledVector(v, 0.017).addScaledVector(lat, 0.018).addScaledVector(av, 0.002 + B.dTete);
    B.radius.position.set(0, 0, 0); B.tete.position.copy(t); B.tete.quaternion.setFromUnitVectors(vec(0, -1, 0), r2.clone().sub(t).normalize());
    tige(tigeR, t.clone().addScaledVector(v, 0.018), r2); const inv = B.ulna.matrixWorld.copy(new T.Matrix4().compose(B.ulna.position, B.ulna.quaternion, vec(1, 1, 1))).clone().invert();
    tige(tigeU, vec(0, -0.022, -0.005), u2.clone().applyMatrix4(inv)); const qm = new T.Quaternion().setFromRotationMatrix(mBase.makeBasis(pouce.clone().negate(), v.clone().negate(), vec().crossVectors(pouce.clone().negate(), v.clone().negate())));
    B.distR.position.copy(r2); B.distR.quaternion.copy(qm); B.distU.position.copy(u2); B.distU.quaternion.copy(qm);
    g.updateMatrixWorld(true);
  };
  return B;
}
/* bras droit du patient en décubitus dorsal : coude et poignet placés dans le monde, paume orientée */
function brasP(k, versCoude, versPoignet, paume, doigts) {
  const { P } = k; orienter(P.epauleD, versCoude); orienter(P.coudeD, versPoignet); orienterMain(P.poignetD, paume.clone(), (doigts || versPoignet).clone());
}
function coude(c, id, x) {
  const k = installer(c, id, 'dd', x.dx ?? 0.1, x.dz ?? 0.18, { fente: 0.6, avant: 'G', ...x.place }); reposJambes(k.P, 'dd');
  return equiper(k, x);
}
function equiper(k, x) {
  const { c } = k; k.B = osBras(k); if (x.fen === 'poignet') k.P.mainD.poser('repos', 0.7); else k.P.mainD.poser('repos', 2.6, [2, 34, 26, 34]); k.f = c.ancre(c.scene, [0, 0, 0]); k.replis = [];
  k.suivre = () => { k.B.maj(); k.replis.forEach((f) => f()); k.f.position.copy(monde(x.fen === 'poignet' ? k.P.poignetD : k.P.coudeD)); k.f.quaternion.copy(k.B.ulna.quaternion); k.f.updateMatrixWorld(true); };
  k.voir = (r, fond) => fenetre(k.P, k.f, r || 0.1, fond || 0.3);
  return k;
}
/* flexion du coude dans le plan vertical qui contient le bras : a = angle au-dessus du prolongement du bras (degrés), pro = pronation (0 = supination, 1 = pronation) */
function avantBras(bras, a, pro) {
  const u = bras.clone().normalize(), up = vec(0, 1, 0).addScaledVector(u, -u.y).normalize(), v = u.clone().multiplyScalar(Math.cos(rad(a))).addScaledVector(up, Math.sin(rad(a)));
  // en supination, la paume regarde vers l'avant du bras (la direction de flexion) ; la pronation la tourne vers le corps, puis vers l'arrière
  const sup = up.clone().multiplyScalar(Math.cos(rad(a))).addScaledVector(u, -Math.sin(rad(a))), med = vec().crossVectors(sup, v), t = PI * 0.9 * pro + 0.1;
  return { u, v, paume: sup.multiplyScalar(Math.cos(t)).addScaledVector(med, Math.sin(t)) };
}
function flechir(k, bras, a, pro) {
  const { u, v, paume } = avantBras(bras, a, pro);
  k.pli = [bras, a, pro]; brasP(k, u, v, paume); k.suivre(); return v;
}
// repère du pli du coude : entre celui du bras (w = 0) et celui de l'avant-bras (w = 1). X vers le bord interne, Y vers l'épaule, Z vers l'avant
function auCoude(k, w) {
  const g = grp(k.c.scene); k.replis.push(() => { g.position.copy(monde(k.P.coudeD)); g.quaternion.copy(k.B.humerus.quaternion).slerp(k.B.ulna.quaternion, w); g.updateMatrixWorld(true); });
  k.suivre(); return g;
}
/* poignet du patient tenu par la main interne : paume sur le bord ulnaire, doigts devant, pouce sur la face dorsale. La prise pivote sur le poignet :
   elle suit une partie de la flexion (wa) et de la pronation (wp), comme dans la réalité ; la main du praticien reste dans le prolongement de son avant-bras. */
function auPoignet(k, wa, wp) {
  const g = grp(k.c.scene), [b0, a0, p0] = k.pli;
  k.replis.push(() => {
    const { v, paume } = avantBras(b0, a0 + wa * (k.pli[1] - a0), p0 + wp * (k.pli[2] - p0)), y = v.clone().negate();
    g.position.copy(monde(k.P.poignetD)); g.quaternion.setFromRotationMatrix(mBase.makeBasis(vec().crossVectors(y, paume), y, paume)); g.updateMatrixWorld(true);
  });
  k.suivre(); return g;
}
function tenirPoignet(k, wa, x) {
  const g = k.gP = auPoignet(k, wa, 0.6);
  return tenir(k, 'D', g, peau(k, g, [0, 0.03, 0], [1, 0, 0]), sens(g, 0, 0.5, 0.87), { partie: 'barre', plie: 1.5, coude: [0.6, 0.4, 0.2], ...x });
}
// la prise fait le tour du poignet : majeur devant, pouce derrière
const autourDuPoignet = (k) => [partieDans(k, 'D', 1, k.gP, [-0.012, 0.04, 0.028], [0.014, 0.025, 0.007]), partieDans(k, 'D', 'pouce', k.gP, [-0.008, 0.015, -0.03], [0.014, 0.025, 0.007])];
// bassin du praticien gardé dans une zone (centre et demi-côtés, au sol) pendant les réglages
const placeDans = (k, x, z, d) => dansBoite(monde(k.pr.racine), k.c.scene, [x, 0.9, z], [d, 1, d]);
D['co-flex-ext'] = (c) => {
  const k = coude(c, 'co-flex-ext', { place: { x: 0.42, z: 0.68, face: -1.85, penche: 0.45, sol: -0.12 } }), { P, pr, B } = k, u = vec(0.86, -0.03, 0.51);
  flechir(k, u, 56, 0.05);
  // prise à trois doigts sous le coude : index sur l'olécrâne, pouce sur l'interligne externe, majeur sur l'interligne interne
  const h = auCoude(k, 0.25);
  tenir(k, 'G', h, peau(k, h, [0, 0, 0], [0, 0, -1]), [-0.7, -0.15, -0.7], { partie: 'indexBout', pose: 'berceau', plie: 0.8, paume: vec(-0.35, 0.9, 0), coude: [0.6, 0.5, 0.2] });
  tenirPoignet(k, 0.5);
  k.regard(k.f); k.voir(); [B.humerus].forEach((g) => teinter(g, M.osFixe)); [B.ulna, B.radius, B.distR, B.distU].forEach((g) => teinter(g, M.osMob));
  const o = monde(P.coudeD), e1 = u.clone().normalize(), pts = (a, b) => Array.from({ length: 16 }, (_, i) => { const t = rad(a + (b - a) * i / 15); return [o.x + 0.33 * e1.x * Math.cos(t), o.y + 0.33 * Math.sin(t), o.z + 0.33 * e1.z * Math.cos(t)]; });
  const fx = fl(c.scene, pts(35, 95)), ex = fl(c.scene, pts(95, 35));
  return { cam: [-0.7, 1.7, 1.25], cible: [0.06, 1.0, 0.56], detail: [0.0, 0.95, 0.54], cycle: 5200,
    etapes: [[0, 0.5, 'Flexion du coude, en avançant sur ses appuis. Trois doigts repèrent l’olécrâne et les interlignes.'], [0.5, 1, 'Extension, en reculant : aller jusqu’au bout.']],
    liens: () => [placeDans(k, 0.42, 0.68, 0.08)],
    liensMain: (cc) => (cc === 'G' ? [['pouce', [-0.038, -0.008, -0.01], [0.006, 0.012, 0.012]], [1, [0.03, -0.004, -0.03], [0.01, 0.012, 0.01]]].map((l) => partieDans(k, cc, l[0], h, l[1], l[2])) : autourDuPoignet(k)),
    maj(p) { const t = (1 - Math.cos(PI2 * p)) / 2; flechir(k, u, 4 + 104 * t, 0.05); balancer(pr, 0.03 - 0.08 * t, 0); opa(fx, p < 0.5 ? 0.85 : 0); opa(ex, p < 0.5 ? 0 : 0.85); } };
};
D['co-circum'] = (c) => {
  const k = coude(c, 'co-circum', { place: { x: 0.38, z: 0.68, face: -1.85, penche: 0.45, fente: 0.4 } }), { P, pr, B } = k, u0 = vec(0.5, 0.08, 0.85);
  // coude toujours un peu fléchi (12 à 26°) ; x : vers le dehors, y : vers le bas puis vers le haut du cercle
  const pose = (x, y) => { const u = u0.clone().normalize(), up = vec(0, 1, 0).addScaledVector(u, -u.y).normalize(), lat = vec().crossVectors(up, u), co = u.clone().addScaledVector(lat, 0.08 * x).addScaledVector(up, 0.06 * y), v = u.clone().addScaledVector(up, 0.32 - 0.06 * y).addScaledVector(lat, -0.04 * x); brasP(k, co, v, up.clone().addScaledVector(v, -up.dot(v) / v.lengthSq()).normalize().applyAxisAngle(v.clone().normalize(), -0.55)); k.suivre(); };
  pose(0, 0);
  // main interne (droite) en dedans du coude, main externe en dehors, pouces au pli
  for (const [cc, m] of [['D', 1], ['G', -1]]) tenir(k, cc, k.f, peau(k, k.f, [0, 0, 0], [m, 0, 0]), sens(k.f, 0, 0.8, -0.6), { pose: 'berceau', coude: [0.6, 0.6, 0.2] });
  k.regard(k.f); k.voir(); teinter(B.humerus, M.osFixe); [B.ulna, B.radius, B.distR, B.distU].forEach((g) => teinter(g, M.osMob));
  const o = monde(P.coudeD), trait = fl(c.scene, cerclePts(o.clone().add(vec(0, 0.11, 0)), 0.07));
  return { cam: [-0.75, 1.75, 1.05], cible: [0.0, 0.98, 0.58], detail: [-0.02, 0.96, 0.58], cycle: 7600,
    etapes: [[0, 0.1, 'Coude à peine fléchi pour le déverrouiller. Les pouces se rejoignent au pli du coude.'], [0.1, 0.53, 'Circumductions internes.'], [0.53, 1, 'Circumductions externes.']],
    liensMain: (cc) => { const m = cc === 'D' ? 1 : -1; return [partieDans(k, cc, 'pouce', k.f, [0.011 * m, 0.004, 0.056], [0.006, 0.014, 0.006]), partieDans(k, cc, 1, k.f, [0.016 * m, 0.01, -0.036], [0.012, 0.02, 0.008])]; },
    maj(p) { const f = tours(p, 0.08, 0.53, 0.98, 2, 2); pose(Math.sin(f), -Math.cos(f)); balancer(pr, 0.02 * Math.sin(f), 0.012 * Math.cos(f)); opa(trait, 0.7); } };
};
D['co-tr-post'] = (c) => {
  // bras posé sur la table le long du corps
  const k = coude(c, 'co-tr-post', { dx: 0.1, dz: 0.02, place: { x: 0.27, z: 0.64, face: -1.9, penche: 0.5, sol: -0.1 } }), { P, pr, B } = k, u = vec(0.26, -0.08, 0.1);
  flechir(k, u, 73, 0.26);
  // bord ulnaire dans le pli, tête du cinquième métacarpien devant la tête radiale (côté externe), paume vers l'avant-bras
  const m = auCoude(k, 0.5), creux = grp(m, [-0.02, -0.005, 0.052]);
  tenir(k, 'G', creux, [0, 0, 0], sens(m, 0.95, -0.1, -0.25), { partie: 'm5', pose: 'plat', paume: sens(m, 0, -1, 0), coude: [0.6, 0.3, 0.1] });
  tenirPoignet(k, 0.5);
  k.regard(k.f); k.voir(0.095); teinter(B.humerus, M.osFixe); [B.ulna, B.distU].forEach((g) => teinter(g, M.os)); [B.radius, B.distR].forEach((g) => teinter(g, M.osMob));
  const pousse = fl(k.f, [[-0.02, -0.02, 0.1], [-0.02, -0.02, 0.04]]);
  return { cam: [-0.45, 1.65, 1.35], cible: [0.05, 0.99, 0.5], detail: [0.0, 0.95, 0.5], cycle: 5600,
    etapes: [[0, 0.12, 'Départ en extension et supination. Bord ulnaire de la main dans le pli du coude, devant la tête radiale.'], [0.12, 0.52, 'Vers la flexion et la pronation : la main coincée pousse la tête radiale vers l’arrière.'], [0.52, 1, 'Retour, en rythme.']],
    liens: () => [placeDans(k, 0.27, 0.64, 0.06)],
    liensMain: (cc) => (cc === 'D' ? autourDuPoignet(k) : []),
    maj(p) { const t = transfert(p, 0.08, 0.5, 0.54, 0.98); B.dTete = -0.0045 * t; creux.position.z = 0.052 + 0.008 * t; flechir(k, u, 42 + 62 * t, 0.04 + 0.44 * t); balancer(pr, -0.05 * t, 0); opa(pousse, 0.1 + 0.9 * t); } };
};
D['co-tr-ant'] = (c) => {
  const k = coude(c, 'co-tr-ant', { place: { x: 0.03, z: 0.97, face: -2.85, penche: 0.45, sol: -0.12 } }), { P, pr, B } = k, u = vec(0.9, -0.03, 0.45);
  flechir(k, u, 46, 0.5);
  // pouce derrière la tête radiale (côté externe), index sous l'olécrâne ; l'autre main tient le radius par son bord externe
  const m = auCoude(k, 0.5), h = auCoude(k, 0);
  tenir(k, 'G', m, peau(k, m, [-0.018, -0.017, 0], [-0.4, 0, -1]), [-0.75, -0.1, -0.65], { partie: 'pouce', pose: 'berceau', plie: 0.8, paume: vec(-0.3, 0.95, 0), coude: [0.6, 0.5, 0.2] });
  const w = auPoignet(k, 0.25, 0.6); tenir(k, 'D', w, peau(k, w, [0, 0.03, 0], [-1, 0, 0]), sens(w, 0, 0.7, 0.7), { partie: 'barre', plie: 1.4, coude: [0.6, 0.3, 0.1] });
  k.regard(k.f); k.voir(0.095); teinter(B.humerus, M.osFixe); [B.ulna, B.distU].forEach((g) => teinter(g, M.os)); [B.radius, B.distR].forEach((g) => teinter(g, M.osMob));
  const pousse = fl(k.f, [[-0.022, -0.02, -0.095], [-0.022, -0.02, -0.04]]);
  return { cam: [-0.45, 1.5, 1.4], cible: [0.05, 0.98, 0.52], detail: [0.0, 0.93, 0.52], cycle: 5600,
    etapes: [[0, 0.12, 'Départ en flexion et supination. Pouce derrière la tête radiale, index sur l’olécrâne.'], [0.12, 0.48, 'Vers l’extension et la pronation : le pouce pousse la tête radiale vers l’avant.'], [0.48, 0.62, 'En fin d’extension, petite inclinaison ulnaire du poignet.'], [0.62, 1, 'Retour, en rythme.']],
    liens: () => [placeDans(k, 0.03, 0.97, 0.1)],
    liensMain: (cc) => (cc === 'G' ? [[0, [0.004, 0.004, -0.036], [0.01, 0.012, 0.006]], [1, [0.03, 0, -0.03], [0.012, 0.014, 0.01]]].map((l) => partieDans(k, cc, l[0], h, l[1], l[2]))
      : [['pouce', [-0.008, 0.03, -0.03], [0.012, 0.02, 0.006]], [0, [-0.002, 0.045, 0.028], [0.014, 0.02, 0.007]], [1, [0.002, 0.03, 0.028], [0.014, 0.02, 0.007]]].map((l) => partieDans(k, cc, l[0], w, l[1], l[2]))),
    maj(p) {
      const t = transfert(p, 0.08, 0.46, 0.62, 0.98), i = transfert(p, 0.46, 0.54, 0.58, 0.68); B.dTete = 0.0045 * t; flechir(k, u, 84 - 76 * t, 0.22 + 0.55 * t);
      P.poignetD.rotateZ(rad(12) * i); k.suivre(); balancer(pr, 0.04 * t, 0); opa(pousse, 0.1 + 0.9 * t);
    } };
};
D['co-mio'] = (c) => {
  const k = coude(c, 'co-mio', { dx: 0, dz: 0, place: { x: 0.34, z: 0.55, face: -1.75, penche: 0.7, fente: 0.6 } }), { P, pr, B } = k;
  const o = monde(P.epauleD), co = vec(o.x + 0.27, H + 0.045, o.z + 0.06), po = co.clone().add(vec(0.247, 0.008, 0.035)); k.P.epauleD.rotation.set(0, 0, 0);
  brasP(k, co.clone().sub(o), po.clone().sub(co), vec(0, 1, -0.45), vec(1, 0.05, 0.12)); k.suivre();
  // un repère par os, le long de l'avant-bras (X vers l'ulna, Y vers le coude, Z vers l'avant) ; ils remontent ensemble. Main externe (gauche) sur le radius
  const r = grp(k.f), ul = grp(k.f);
  for (const [cc, g, m] of [['G', r, -1], ['D', ul, 1]]) tenir(k, cc, g, peau(k, g, [0.013 * m, -0.19, 0], [0.3 * m, 0, 1]), [-0.9, -0.4, 0], { partie: 'thenar', pose: 'berceau', plie: 1.6, paume: vec(0, -0.6, 0.8 * m), coude: [0.3, 0.4, 0.2] });
  const m = c.ancre(P.coudeD, [0, -0.13, 0]); k.regard(m); fenetre(P, m, 0.15, 0.32); [B.radius, B.distR, B.ulna, B.distU].forEach((g) => teinter(g, M.osMob)); teinter(B.humerus, M.osFixe);
  const y = monde(m), f1 = fl(c.scene, [[y.x, y.y + 0.07, y.z + 0.03], [y.x, y.y + 0.07, y.z + 0.1]]), f2 = fl(c.scene, [[y.x, y.y + 0.07, y.z - 0.03], [y.x, y.y + 0.07, y.z - 0.1]]); let memb = null;
  return { cam: [-0.35, 1.7, 0.95], cible: [0.08, 0.86, 0.3], detail: [0.08, 0.85, 0.28], cycle: 10500,
    etapes: [[0, 0.33, 'Une main sur le radius, l’autre sur l’ulna. Supination et appui vers la table : les deux os s’écartent.'], [0.33, 0.66, 'Tenir jusqu’au relâchement, puis recommencer quelques centimètres plus haut.'], [0.66, 1, 'Ainsi de suite, sur les deux tiers inférieurs de l’avant-bras.']],
    // pouces allongés sur la face antérieure, autres doigts derrière, coudes tendus
    liensMain: (cc) => { const g = cc === 'D' ? ul : r, m = cc === 'D' ? 1 : -1; return [partieDans(k, cc, 'pouce', g, [0.013 * m, -0.125, 0.037], [0.007, 0.012, 0.006]), partieDans(k, cc, 1, g, [0.008 * m, -0.15, -0.035], [0.012, 0.03, 0.007])]; },
    liens: () => [brasTendu(k, 'D', 0.53), brasTendu(k, 'G', 0.53)],
    maj(p) {
      const i = Math.min(2, Math.floor(p * 3)), u = p * 3 - i, t = transfert(u, 0.06, 0.36, 0.72, 0.88), saut = i < 2 ? phase(u, 0.88, 1) : -2 * phase(u, 0.66, 1), h = (i + saut) * 0.045;
      B.dR = 0; B.dU = 0; k.suivre(); const d = 0.0045 * t; for (const [g, s] of [[B.radius, 1], [B.distR, 1], [B.distU, -1]]) { if (g === B.radius) { g.position.addScaledVector(B.pouce, s * d); } else g.position.addScaledVector(B.pouce, s * d); }
      r.position.set(-d, h, -0.003 * t); ul.position.set(d, h, -0.003 * t);
      if (memb) { c.scene.remove(memb); memb.geometry.dispose(); }
      const a = monde(P.coudeD), b = monde(P.poignetD), v = b.clone().sub(a), pts = []; for (let j = 0; j <= 12; j++) { const w = 0.22 + 0.68 * j / 12, m2 = a.clone().addScaledVector(v, w); pts.push(m2.clone().addScaledVector(B.pouce, 0.013 + d), m2.clone().addScaledVector(B.pouce, -0.013 - d)); }
      const geo = new T.BufferGeometry().setFromPoints(pts), ix = []; for (let j = 0; j < 12; j++) ix.push(2 * j, 2 * j + 1, 2 * j + 2, 2 * j + 1, 2 * j + 3, 2 * j + 2); geo.setIndex(ix); geo.computeVertexNormals(); memb = new T.Mesh(geo, M.lig); memb.renderOrder = 1; c.scene.add(memb);
      pr.tronc.rotation.x = pr.t0 + 0.02 * t; opa(f1, t); opa(f2, t);
    } };
};
/* poignet : os du carpe en deux rangées, dans le repère de la main ; x : directions du bras, de l'avant-bras et de la paume, place du praticien */
function poignetP(c, id, x) {
  const k = coude(c, id, { dx: 0.1, dz: 0.17, fen: 'poignet', ...x });
  brasP(k, vec(...x.bras), vec(...x.avb), vec(...x.paume)); k.suivre();
  return osPoignet(k, x);
}
function osPoignet(k, x) {
  const { c, P } = k, m = P.mainD.g, l = (par, liste) => liste.map(([q, r]) => os(par, [q[2], -q[0], -q[1]], [r[2], r[0], r[1]]));
  // coordonnées (vers les doigts, vers le dos, vers le bord ulnaire)
  k.r1 = grp(P.poignetD); l(k.r1, [[[0.006, -0.001, -0.0125], [0.0085, 0.0068, 0.0095]], [[0.005, 0, 0], [0.0075, 0.0072, 0.007]], [[0.006, 0, 0.0115], [0.0068, 0.0062, 0.0066]], [[0.008, -0.006, 0.0125], [0.0042, 0.0042, 0.0042]]]);
  k.r2 = grp(m); l(k.r2, [[[0.022, -0.003, -0.02], [0.0075, 0.0068, 0.0078]], [[0.023, 0.001, -0.0095], [0.006, 0.0065, 0.0055]], [[0.024, 0, 0.002], [0.0095, 0.0075, 0.0068]], [[0.023, 0, 0.0135], [0.0082, 0.007, 0.007]]]);
  // métacarpiens de l'index à l'auriculaire, chacun articulé à sa base ; puis celui du pouce, et les phalanges si la scène les montre
  k.meta = [[[0.034, 0.001, -0.0115], [0.088, -0.006, -0.027], 0.0048], [[0.036, 0.001, 0.001], [0.09, -0.005, -0.009], 0.0048], [[0.034, 0, 0.0115], [0.088, -0.006, 0.01], 0.0045], [[0.032, -0.001, 0.02], [0.082, -0.007, 0.026], 0.0043]]
    .map(([a, b, r]) => { const g = grp(m, [a[2], -a[0], -a[1]]); osEntre(g, [0, 0, 0], [b[2] - a[2], a[0] - b[0], a[1] - b[1]], r, M.os); if (x.phalanges) os(g, [b[2] - a[2], a[0] - b[0], a[1] - b[1]], [0.0068, 0.0068, 0.007]); return g; });
  k.m1 = grp(P.mainD.pouce.p0); osEntre(k.m1, [0, -0.002, 0], [0, -0.04, 0], 0.0052, M.os);
  if (x.phalanges) k.phal = P.mainD.doigts.map(({ ch }, i) => ch.map((p, j) => { const g = grp(p), L = [[0.045, 0.027, 0.013], [0.05, 0.031, 0.015], [0.047, 0.029, 0.014], [0.037, 0.023, 0.012]][i][j]; osEntre(g, [0, -0.0045, 0], [0, 0.004 - L, 0], 0.0042 - 0.0006 * j, M.os); os(g, [0, -0.004, 0], [0.0062 - 0.0009 * j, 0.0045, 0.0052 - 0.0008 * j]); return g; }));
  k.main = m; if (x.fenetre) fenetre(P, c.ancre(m, x.fenetre), 0.095, 0.28); else k.voir(0.095, 0.28);
  k.regard(P.poignetD); k.B.humerus.visible = k.B.tete.visible = false;
  return k;
}
/* deux prises pouce-index, de part et d'autre du poignet : pouces allongés sur le dos vers le coude, index repliés en travers de la face palmaire.
   Le praticien regarde l'avant-bras depuis la main : sa main droite est du côté du radius. liste : [côté, repère suivi, position du pouce] */
function pinces(k, liste) {
  for (const [cc, g, [x, y]] of liste) {
    const m = cc === 'D' ? 1 : -1;
    tenir(k, cc, g, peau(k, g, [x, y, 0], [0, 0, -1]), sens(g, 0, 1, 0), { partie: 'pouce', pose: 'gachette', plie: [0.8, 0.9, 1, 1], paume: sens(g, m, 0, -0.35), coude: [0.7, 0.5, 0.2] });
  }
  return (cc) => { const [, g, [x, y]] = liste.find((l) => l[0] === cc); return [partieDans(k, cc, 0, g, [x * 0.8, y, 0.027], [0.008, 0.014, 0.005])]; };
}
D['po-rui'] = (c) => {
  // avant-bras posé sur la table, en pronation ; praticien en fente vers la tête, à hauteur du poignet
  const k = poignetP(c, 'po-rui', { dx: 0, dz: 0.02, bras: [0.265, -0.066, 0.085], avb: [0.245, 0.012, 0.04], paume: [0, -1, 0], place: { x: 0.42, z: 0.54, face: -1.75, penche: 0.6, fente: 0.6 } }), { P, pr, B } = k, r = grp(P.poignetD), u = grp(P.poignetD);
  const liensMain = pinces(k, [['D', r, [-0.012, 0.022]], ['G', u, [0.013, 0.024]]]);
  const fr = fl(r, [[-0.018, 0.02, -0.07], [-0.018, 0.02, -0.032]], { r: 0.003, double: true }), fu = fl(u, [[0.018, 0.02, -0.07], [0.018, 0.02, -0.032]], { r: 0.003, double: true });
  const v = (p, a, b) => (p > a && p < b ? (p - a) / (b - a) : 0);
  return { cam: [0.65, 1.55, 0.95], cible: [-0.02, 0.85, 0.32], detail: [-0.02, 0.84, 0.32], cycle: 8600, liensMain,
    etapes: [[0, 0.33, 'Une gâchette sur chaque os, pouces en arrière. Ulna fixée, le radius glisse d’avant en arrière.'], [0.33, 0.66, 'Puis l’inverse : radius fixé, l’ulna glisse.'], [0.66, 1, 'Enfin les deux os en sens contraire : cisaillement.']],
    maj(p) {
      const a = S(v(p, 0, 0.33), 2) + S(v(p, 0.66, 1), 2), b = S(v(p, 0.33, 0.66), 2) - S(v(p, 0.66, 1), 2);
      B.dR = 0.004 * a; B.dU = 0.004 * b; r.position.z = 0.004 * a; u.position.z = 0.004 * b; k.suivre();
      for (const [l, on] of [[[B.radius, B.distR], p < 0.33 || p > 0.66], [[B.ulna, B.distU], p > 0.33]]) l.forEach((g) => teinter(g, on ? M.osMob : M.osFixe));
      opa(fr, p < 0.33 || p > 0.66 ? 0.85 : 0); opa(fu, p > 0.33 ? 0.85 : 0);
    } };
};
/* glissements : grandes commissures sur le bord radial, tourné vers le haut (demi-pronation) ; pouces en arrière, index en avant, mains au contact l'une de l'autre */
function glissement(c, id, rangee) {
  const k = poignetP(c, id, { dz: 0.15, bras: [0.9, -0.03, 0.33], avb: [0.96, 0.02, 0.2], paume: [0, -0.57, -0.82], place: { x: 0.05, z: 0.8, face: PI, penche: 0.5, fente: 0.4 } }), { P, B } = k;
  const avb = grp(P.coudeD, [0, -0.25, 0]); avb.quaternion.copy(P.poignetD.quaternion); avb.updateMatrixWorld(true);
  const fixeSur = rangee === 1 ? avb : k.r1, lieux = rangee === 1 ? { G: [fixeSur, 0.034], D: [k.main, -0.008] } : { G: [fixeSur, 0.006], D: [k.main, -0.03] };
  for (const cc of ['G', 'D']) { const [g, y] = lieux[cc]; tenir(k, cc, g, peau(k, g, [0, y, 0], [-1, 0, 0]), sens(g, 0.7, 0, 0.7), { partie: 'commissure', pose: 'enveloppe', plie: 1, paume: sens(g, 0.7, 0, -0.7), coude: [1, 0.3, 0.1] }); }
  [B.radius, B.ulna, B.distR, B.distU].forEach((g) => teinter(g, M.osFixe)); teinter(k.r1, rangee === 1 ? M.osMob : M.osFixe); teinter(k.r2, rangee === 1 ? M.os : M.osMob);
  const f = fl(avb, [[-0.055, -0.03, -0.045], [-0.055, -0.03, 0.045]], { r: 0.0032, double: true });
  return { cam: [0.2, 1.75, 0.0], cible: [0.07, 0.9, 0.48], detail: [0.07, 0.89, 0.48], cycle: 3000,
    etapes: [[0, 0.5, rangee === 1 ? 'Radius et ulna fixés. La main caudale fait glisser la première rangée vers l’avant.' : 'Première rangée fixée. La main caudale fait glisser la deuxième rangée vers l’avant.'], [0.5, 1, 'Puis vers l’arrière, en cisaillement et en rythme.']],
    liens: () => [dansBoite(monde(k.pr.racine), c.scene, [0.05, 0.9, 0.78], [0.08, 1, 0.05])],
    liensMain: (cc) => { const [g, y] = lieux[cc]; return [partieDans(k, cc, 'pouce', g, [0.002, y, -0.028], [0.012, 0.012, 0.006]), partieDans(k, cc, 0, g, [0.004, y, 0.03], [0.012, 0.012, 0.007])]; },
    maj(p) { const d = 0.0055 * S(p); k.main.position.z = d; k.r1.position.z = rangee === 1 ? d : 0; k.suivre(); opa(f, 0.85); } };
}
D['po-rc-glis'] = (c) => glissement(c, 'po-rc-glis', 1);
D['po-mc-glis'] = (c) => glissement(c, 'po-mc-glis', 2);
D['po-rc-circ'] = (c) => {
  const k = poignetP(c, 'po-rc-circ', { bras: [0.85, -0.02, 0.5], avb: [0.875, 0.14, 0.46], paume: [0, -1, 0], place: { x: 0.38, z: 0.86, face: -2.12, penche: 0.45, fente: 0.5 } }), { P, B } = k, q0 = P.poignetD.quaternion.clone(), p0 = P.poignetD.position.clone();
  const liensMain = pinces(k, [['D', k.r1, [-0.011, -0.007]], ['G', k.r1, [0.011, -0.007]]]);
  [B.radius, B.ulna, B.distR, B.distU].forEach((g) => teinter(g, M.osFixe)); teinter(k.r1, M.osMob); teinter(k.r2, M.os);
  const t = fl(P.coudeD, arc([0, -0.41, 0], 0.05, 25, 325, 'xz'), { r: 0.003 }), q = new T.Quaternion(), e = new T.Euler();
  return { cam: [0.75, 1.6, 0.2], cible: [0.04, 0.93, 0.62], detail: [0.03, 0.92, 0.62], cycle: 7600, liensMain,
    etapes: [[0, 0.16, 'Première rangée tenue entre pouces et index, sans déborder. Légère traction.'], [0.16, 0.56, 'Circumductions internes, en insistant sur la flexion-extension.'], [0.56, 1, 'Circumductions externes.']],
    maj(p) {
      const tr = transfert(p, 0.03, 0.14, 0.95, 1), f = tours(p, 0.16, 0.56, 0.96, 2, 2);
      P.poignetD.position.set(p0.x, p0.y - 0.003 * tr, p0.z); P.poignetD.quaternion.copy(q0).multiply(q.setFromEuler(e.set(rad(16) * Math.sin(f), 0, rad(6) * (1 - Math.cos(f)))));
      k.suivre(); opa(t, p > 0.16 ? 0.8 : 0.2);
    } };
};

/* =============== main et poignet : deuxième rangée, canal carpien, métacarpes, pouce, doigts =============== */
D['po-mc-circ'] = (c) => {
  // mêmes prises que pour la première rangée, sur la rangée distale ; la première reste avec l'avant-bras
  const k = poignetP(c, 'po-mc-circ', { bras: [0.85, -0.02, 0.5], avb: [0.875, 0.14, 0.46], paume: [0, -1, 0], place: { x: 0.41, z: 0.87, face: -2.1, penche: 0.6, fente: 0.5 } }), { P, B } = k;
  const q0 = P.poignetD.quaternion.clone(), p0 = P.poignetD.position.clone(), avb = grp(P.coudeD, [0, -0.25, 0]); avb.quaternion.copy(q0); avb.updateMatrixWorld(true); avb.attach(k.r1);
  const liensMain = pinces(k, [['D', k.r2, [-0.0125, -0.0245]], ['G', k.r2, [0.0125, -0.0245]]]);
  [B.radius, B.ulna, B.distR, B.distU, k.r1].forEach((g) => teinter(g, M.osFixe)); teinter(k.r2, M.osMob);
  const t = fl(P.coudeD, arc([0, -0.42, 0], 0.05, 25, 325, 'xz'), { r: 0.003 }), q = new T.Quaternion(), e = new T.Euler(), axe = vec(0, -0.0145, 0), d0 = axe.clone().applyQuaternion(q0);
  return { cam: [0.75, 1.6, 0.2], cible: [0.04, 0.93, 0.62], detail: [0.03, 0.92, 0.62], cycle: 7600, liensMain,
    etapes: [[0, 0.16, 'Deuxième rangée tenue entre pouces et index. Légère traction : la première rangée reste fixe.'], [0.16, 0.56, 'Circumductions internes, en insistant sur la flexion-extension.'], [0.56, 1, 'Circumductions externes.']],
    maj(p) {
      const tr = transfert(p, 0.03, 0.14, 0.95, 1), f = tours(p, 0.16, 0.56, 0.96, 2, 2);
      P.poignetD.position.copy(p0); P.poignetD.quaternion.copy(q0); k.suivre();
      // la main tourne autour de l'interligne médio-carpien, l'avant-bras ne bouge pas
      P.poignetD.quaternion.multiply(q.setFromEuler(e.set(rad(14) * Math.sin(f), 0, rad(5) * (1 - Math.cos(f)))));
      P.poignetD.position.add(d0).sub(axe.clone().applyQuaternion(P.poignetD.quaternion)); P.poignetD.position.y -= 0.003 * tr; P.poignetD.updateMatrixWorld(true);
      opa(t, p > 0.16 ? 0.8 : 0.2);
    } };
};
D['po-carpe-compr'] = (c) => {
  // assis face à face de part et d'autre de la table, coudes posés dessus comme pour un bras de fer
  c.table({ trou: false });
  const k = installer(c, 'po-carpe-compr', 'sans', 0.06, -0.49, { x: -0.1, z: 0.5, face: PI, penche: 0.3, assis: true, siege: 0.46 }), { P, pr } = k, Y = H + 0.036;
  chaise(c.scene, { x: 0.06, z: -0.5 }); chaise(c.scene, { x: pr.sol.x, z: pr.sol.z + 0.01, r: pr.g.rotation.y });
  P.racine.position.y = 0.565; P.tronc.rotation.x = 0.2; P.thorax.rotation.x = 0.25; P.tete.rotation.x = 0.08; pr.hancheD.rotation.z = -0.62; pr.hancheG.rotation.z = 0.3;
  c.scene.updateMatrixWorld(true);
  // coude à la hauteur de la table, dans une direction horizontale donnée
  const coudeSur = (cc, a) => { const d = Y - monde(P['epaule' + cc]).y, h = Math.sqrt(0.0784 - d * d); orienter(P['epaule' + cc], vec(h * Math.sin(a), d, h * Math.cos(a))); };
  coudeSur('D', 0.1); coudeSur('G', 0.45);
  const avb = vec(0, 0.79, 0.61);
  orienter(P.coudeD, avb); orienterMain(P.poignetD, vec(1, 0, 0), avb.clone());
  orienter(P.coudeG, vec(-0.8, -0.07, 0.6)); orienterMain(P.poignetG, vec(0, -1, 0), vec(-0.9, 0, 0.45)); P.mainG.poser('repos', 0.6);
  equiper(k, { fen: 'poignet' }); osPoignet(k, {});
  const m = k.main, q0 = P.poignetD.quaternion.clone(), av = grp(m), ar = grp(m), x0 = monde(P.poignetD).x;
  tenir(k, 'D', av, peau(k, m, [0, -0.012, 0], [0, 0, 1]), sens(m, -1, 0.15, 0), { partie: 'thenar', pose: 'croise', paume: sens(m, 0, 0, -1), coude: [0.5, 0.8, -0.2] });
  tenir(k, 'G', ar, peau(k, m, [0, -0.012, 0], [0, 0, -1]), sens(m, -1, 0.15, 0), { partie: 'thenar', pose: 'croise', paume: sens(m, 0, 0, 1), coude: [0.5, 0.8, -0.2] });
  [k.B.radius, k.B.ulna, k.B.distR, k.B.distU].forEach((g) => teinter(g, M.osFixe)); teinter(k.r1, M.osMob); teinter(k.r2, M.osMob);
  // doigts croisés : ceux d'une main passent entre ceux de l'autre et se posent sur son dos
  const bouts = [-0.012, 0.008, 0.028, 0.046], liens = (cc) => bouts.map((y, i) => partieDans(k, cc, i, m, [-0.06, y + (cc === 'G' ? 0.012 : 0), cc === 'G' ? 0.036 : -0.036], [0.012, 0.004, 0.006]));
  const pts = Array.from({ length: 41 }, (_, i) => { const t = PI2 * i / 40 + 0.35; return [0.028 * Math.sin(2 * t), -0.47, 0.045 * Math.sin(t)]; });
  const huit = fl(P.coudeD, pts, { r: 0.003 }), serre = [[0.055, 0.105], [-0.055, -0.105]].map(([a, b]) => fl(P.coudeD, [[0.03, -0.262, b], [0.03, -0.262, a]], { r: 0.003 })), q = new T.Quaternion(), e = new T.Euler();
  return { cam: [-1, 1.5, 0.5], cible: [-0.1, 1.0, 0], detail: [-0.1, 1.02, -0.05], cycle: 9000,
    liens: () => [['D', 0.13], ['G', -0.13]].map(([cc, x]) => coudeDans(k, cc, c.scene, [x0 + x, Y, 0.2], [0.07, 0.004, 0.09])),
    liensMain: liens,
    etapes: [[0, 0.2, 'Coudes sur la table. Éminences thénar devant et derrière le carpe, doigts entrelacés : resserrer les mains.'], [0.2, 0.92, 'Garder la compression : mouvements en huit.'], [0.92, 1, 'Relâcher.']],
    maj(p) {
      const t = transfert(p, 0.05, 0.17, 0.92, 1), u = clamp((p - 0.2) / 0.72, 0, 1), f = PI2 * 2 * u, a = phase(p, 0.2, 0.26) * (1 - phase(p, 0.86, 0.92));
      P.poignetD.quaternion.copy(q0).multiply(q.setFromEuler(e.set(a * rad(13) * Math.sin(f), 0, a * rad(6) * Math.sin(2 * f)))); av.position.z = -0.0025 * t; ar.position.z = 0.0025 * t;
      k.r1.scale.z = k.r2.scale.z = 1 - 0.06 * t; k.suivre(); opa(huit, 0.85 * a); serre.forEach((g) => opa(g, t * (1 - 0.75 * a)));
    } };
};
D['po-carpe-ouv'] = (c) => {
  // avant-bras en supination ; chaque main du praticien passe sous le dos de la main, son auriculaire dans une commissure du patient, son pouce au bord du canal carpien
  const k = poignetP(c, 'po-carpe-ouv', { bras: [0.85, -0.02, 0.5], avb: [0.85, 0.14, 0.51], paume: [0, 1, 0], place: { x: 0.41, z: 0.87, face: -2.1, penche: 0.6, fente: 0.5 } }), { P, B } = k, m = k.main;
  P.mainD.poser('plat', 1.4, [44, 6, 8, 10]); k.suivre();
  const cote = (cc) => (cc === 'G' ? -1 : 1), lots = {}, pil = {};
  for (const cc of ['G', 'D']) { const s = cote(cc); lots[cc] = grp(m, [s * 0.016, -0.014, -0.012]); pil[cc] = grp(m); }
  [...k.r1.children, ...k.r2.children].forEach((o) => { const p = m.worldToLocal(monde(o)); if (Math.abs(p.x) > 0.009) pil[p.x < 0 ? 'G' : 'D'].attach(o); });
  teinter(pil.G, M.osMob); teinter(pil.D, M.osMob); [B.radius, B.ulna, B.distR, B.distU].forEach((g) => teinter(g, M.osFixe));
  const liens = {};
  for (const cc of ['G', 'D']) {
    // l'annulaire et ses voisins sous le dos de la main, l'auriculaire par-dessus la paume : commissure dans commissure
    const s = cote(cc), g = lots[cc], loc = (x, y, z) => g.worldToLocal(m.localToWorld(vec(x, y, z))).toArray();
    tenir(k, cc, g, peau(k, m, [s * 0.0145, -0.016, 0], [0, 0, 1]), sens(m, -s, 0.35, 0), { partie: 'pouce', pose: 'repos', plie: [0.3, 0.3, 0.3, 1.5], anglesPouce: [20, 14, 8, 6], paume: sens(m, 0, 0, 1), coude: [0.9, 0.5, 0.2] });
    const web = cc === 'G' ? loc(-0.043, -0.062, 0.008) : loc(0.034, -0.093, 0);
    liens[cc] = [() => partieDans(k, cc, 'web', g, web, [0.007, 0.007, 0.006]), surPeau(k, cc, 0, g, loc(0, -0.014, 0), [0, 0, -1], [0.012, 0.01, 0.004]), surPeau(k, cc, 2, g, loc(-s * 0.01, cc === 'G' ? -0.045 : -0.068, 0), [0, 0, -1], [0.014, 0.012, 0.005]), surPeau(k, cc, 3, g, loc(-s * 0.002, cc === 'G' ? -0.068 : -0.086, 0), [0, 0, 1], [0.014, 0.012, 0.005])];
  }
  // tendons fléchisseurs sous le ligament, tendu entre les deux piliers
  for (const [x, z] of [[-0.006, 0.0065], [-0.001, 0.0095], [0.004, 0.0065], [-0.001, 0.0035]]) osEntre(m, [x, 0.03, z], [x * 1.6, -0.075, z + 0.001], 0.002, M.tendon);
  const lig = new T.Mesh(new T.BufferGeometry(), M.lig); lig.renderOrder = 4; m.add(lig);
  const eR = fl(m, [[-0.012, -0.016, 0.05], [-0.034, -0.016, 0.044]], { r: 0.0028 }), eU = fl(m, [[0.012, -0.016, 0.05], [0.034, -0.016, 0.044]], { r: 0.0028 });
  return { cam: [0.75, 1.7, 0.2], cible: [0.04, 0.93, 0.62], detail: [0.03, 0.93, 0.62], cycle: 5200, contact: 6, liensMain: (cc) => liens[cc].map((f) => f()),
    etapes: [[0, 0.12, 'Auriculaires dans la première et la dernière commissure du patient. Pouces aux bords du canal carpien.'], [0.12, 0.6, 'Supination des deux mains : les pouces s’écartent, les index servent d’appui en arrière. Le canal s’ouvre.'], [0.6, 1, 'Relâcher, puis répéter en rythme.']],
    maj(p) {
      const t = transfert(p, 0.1, 0.42, 0.62, 0.95);
      for (const cc of ['G', 'D']) { const s = cote(cc); lots[cc].rotation.y = s * rad(7) * t; pil[cc].position.set(s * 0.003 * t, 0, 0.0006 * t); pil[cc].rotation.y = s * rad(4) * t; }
      lig.geometry.dispose(); lig.geometry = new T.TubeGeometry(new T.QuadraticBezierCurve3(vec(-0.0165 - 0.003 * t, -0.02, 0.0085), vec(-0.001, -0.019, 0.019 - 0.003 * t), vec(0.0155 + 0.003 * t, -0.018, 0.0085)), 18, 0.0021, 8, false);
      k.suivre(); opa(eR, 0.15 + 0.85 * t); opa(eU, 0.15 + 0.85 * t);
    } };
};
D['po-meta'] = (c) => {
  // une gâchette sur la moitié distale de deux métacarpiens voisins : la main droite du praticien tient M3, la gauche M4
  const k = poignetP(c, 'po-meta', { bras: [0.85, -0.02, 0.5], avb: [0.875, 0.14, 0.46], paume: [0, -1, 0], fenetre: [0, -0.06, 0], place: { x: 0.45, z: 0.9, face: -2.1, penche: 0.6, fente: 0.5 } }), { P } = k, [, m3, m4] = k.meta;
  const lieu = { D: [m3, [-0.0095, -0.04]], G: [m4, [0.0025, -0.04]] };
  pinces(k, [['D', ...lieu.D], ['G', ...lieu.G]]);
  const liens = Object.fromEntries(Object.entries(lieu).map(([cc, [g, [x, y]]]) => [cc, surPeau(k, cc, 0, g, [x, y, 0], [0, 0, 1], [0.008, 0.014, 0.004])]));
  const f3 = fl(m3, [[-0.004, -0.045, -0.075], [-0.004, -0.045, -0.035]], { r: 0.003, double: true }), f4 = fl(m4, [[0.002, -0.045, -0.075], [0.002, -0.045, -0.035]], { r: 0.003, double: true });
  const v = (p, a, b) => (p > a && p < b ? (p - a) / (b - a) : 0);
  return { cam: [0.8, 1.55, 0.3], cible: [0.09, 0.93, 0.66], detail: [0.09, 0.93, 0.66], cycle: 9000, liensMain: (cc) => [liens[cc]()],
    etapes: [[0, 0.33, 'Pouces dans la longueur, index sous les métacarpes. Un métacarpe fixé, son voisin monte et descend.'], [0.33, 0.66, 'Puis l’inverse, comme des touches de piano.'], [0.66, 1, 'Pour finir, cisaillement : les deux en sens contraire.']],
    maj(p) {
      const a = S(v(p, 0, 0.33), 2) + S(v(p, 0.66, 1), 2), b = S(v(p, 0.33, 0.66), 2) - S(v(p, 0.66, 1), 2);
      m3.rotation.x = rad(5) * a; m4.rotation.x = rad(5) * b; k.suivre();
      teinter(m3, p < 0.33 || p > 0.66 ? M.osMob : M.osFixe); teinter(m4, p > 0.33 ? M.osMob : M.osFixe);
      opa(f3, p < 0.33 || p > 0.66 ? 0.85 : 0); opa(f4, p > 0.33 ? 0.85 : 0);
    } };
};
/* main du patient plaquée contre l'abdomen du praticien, bras le long du corps : pouce et doigts */
function contreAbdomen(c, id, x) {
  const k = poignetP(c, id, { bras: [0.97, -0.03, 0.2], avb: [0.97, 0.08, 0.15], ...x, place: { x: 0.18, z: 0.64, face: PI, penche: 0.4, fente: 0.3, ...x.place } });
  k.liens = () => [dansBoite(monde(k.pr.racine), c.scene, [0.18, 0.9, x.recul], [0.05, 1, 0.012])];
  return k;
}
D['po-tm'] = (c) => {
  const k = contreAbdomen(c, 'po-tm', { paume: [0.1, 0, -1], recul: 0.62 }), { P, B } = k, p0 = P.mainD.pouce.p0;
  P.mainD.poser('repos', 0.7, [34, 16, 12, 10]); k.suivre();
  const q0 = p0.quaternion.clone(), o0 = p0.position.clone(), base = k.r2;
  tenir(k, 'G', base, peau(k, base, [-0.019, -0.021, 0], [-0.55, 0, -0.85]), [0.9, -0.35, -0.2], { partie: 'pouce', pose: 'gachette', plie: [0.7, 0.9, 1, 1], paume: vec(0.2, -0.95, -0.2), coude: [0.7, 0.5, 0.2] });
  tenir(k, 'D', p0, peau(k, p0, [0, -0.027, 0], [0, 0, -1]), [-0.95, -0.25, -0.1], { partie: 'pouce', pose: 'gachette', plie: [0.7, 0.9, 1, 1], paume: vec(-0.1, -0.95, -0.3), coude: [0.7, 0.5, 0.2] });
  const liens = { G: surPeau(k, 'G', 0, base, [-0.018, -0.02, 0.003], [-0.35, 0, 0.93], [0.01, 0.012, 0.005]), D: surPeau(k, 'D', 0, p0, [0, -0.027, 0], [0, 0, 1], [0.01, 0.012, 0.005]) };
  teinter(k.r2, M.osFixe); teinter(k.m1, M.osMob); teinter(k.r1, M.os);
  const cercleP = fl(p0, arc([0, -0.105, 0], 0.03, 25, 325, 'xz'), { r: 0.0028 }), tire = fl(p0, [[0.03, -0.05, -0.02], [0.03, -0.09, -0.02]], { r: 0.0028 }), q = new T.Quaternion(), e = new T.Euler();
  return { cam: [-0.35, 1.6, -0.45], cible: [0.12, 0.95, 0.47], detail: [0.12, 0.95, 0.47], cycle: 8600, liens: k.liens, liensMain: (cc) => [liens[cc]()],
    etapes: [[0, 0.12, 'Dos de la main contre l’abdomen. Une prise sur le trapèze, l’autre sur le premier métacarpien.'], [0.12, 0.3, 'Traction dans l’axe du premier métacarpien.'], [0.3, 0.63, 'Garder la traction : circumductions internes.'], [0.63, 1, 'Circumductions externes, puis relâcher.']],
    maj(p) {
      const t = transfert(p, 0.12, 0.28, 0.94, 1), f = tours(p, 0.3, 0.62, 0.94, 2, 2), a = p > 0.3 && p < 0.94 ? 1 : 0;
      p0.quaternion.copy(q0).multiply(q.setFromEuler(e.set(rad(9) * Math.sin(f), 0, rad(9) * (1 - Math.cos(f)) / 2)));
      p0.position.copy(o0).add(vec(0, -0.003 * t, 0).applyQuaternion(q0)); k.suivre(); opa(tire, t * (1 - 0.8 * a)); opa(cercleP, 0.85 * a);
    } };
};
D['po-doigts'] = (c) => {
  const k = contreAbdomen(c, 'po-doigts', { paume: [0, -1, 0], recul: 0.64, phalanges: true, fenetre: [-0.02, -0.095, 0] }), { P } = k, m2 = k.meta[0], ch = P.mainD.doigts[0].ch[0];
  P.mainD.poser('repos', [0.4, 1.7, 1.9, 2.1], [6, 26, 12, 12]); k.suivre();
  const q0 = ch.quaternion.clone(), o0 = ch.position.clone();
  tenir(k, 'G', m2, peau(k, m2, [-0.012, -0.042, 0], [0, 0, -1]), [0.35, -0.25, -0.9], { partie: 'pouce', pose: 'gachette', plie: [0.7, 0.9, 1, 1], paume: vec(0, -0.97, 0.2), coude: [0.7, 0.5, 0.2] });
  tenir(k, 'D', ch, peau(k, ch, [0, -0.022, 0], [0, 0, -1]), [-0.35, -0.25, -0.9], { partie: 'pouce', pose: 'gachette', plie: [0.7, 0.9, 1, 1], paume: vec(0, -0.97, 0.2), coude: [0.7, 0.5, 0.2] });
  const liens = { G: surPeau(k, 'G', 0, m2, [-0.013, -0.045, 0], [0, 0, 1], [0.008, 0.01, 0.004]), D: surPeau(k, 'D', 0, ch, [0, -0.022, 0], [0, 0, 1], [0.006, 0.01, 0.004]) };
  k.meta.forEach((g) => teinter(g, M.os)); teinter(m2, M.osFixe); k.phal[0].forEach((g) => teinter(g, M.osMob));
  const f1 = fl(ch, [[0, -0.075, -0.03], [0, -0.115, -0.03]], { r: 0.0026, double: true }), f2 = fl(ch, arc([0, -0.09, 0], 0.022, 200, 340, 'xz'), { r: 0.0026, double: true }), f3 = fl(ch, [[0, -0.085, -0.045], [0, -0.085, -0.012]], { r: 0.0026, double: true }), f4 = fl(ch, [[-0.03, -0.085, -0.025], [0.02, -0.085, -0.025]], { r: 0.0026, double: true }), q = new T.Quaternion();
  return { cam: [-0.1, 1.65, -0.35], cible: [0.2, 0.93, 0.47], detail: [0.2, 0.92, 0.46], cycle: 12000, liens: k.liens, liensMain: (cc) => [liens[cc]()],
    etapes: [[0, 0.25, 'Main plaquée contre l’abdomen, os proximal fixé au plus près de l’interligne. Traction, compression.'], [0.25, 0.5, 'Rotations autour de l’axe du doigt.'], [0.5, 0.75, 'Translations d’avant en arrière.'], [0.75, 1, 'Translations latérales. Même prise pour les articulations entre les phalanges.']],
    maj(p) {
      const i = Math.min(3, Math.floor(p * 4)), s = S(p * 4 - i, 2), d = vec();
      ch.quaternion.copy(q0); if (i === 0) d.y = -0.0025 * s; else if (i === 1) ch.quaternion.multiply(q.setFromAxisAngle(vec(0, 1, 0), rad(16) * s)); else if (i === 2) d.z = 0.003 * s; else d.x = 0.003 * s;
      ch.position.copy(o0).add(d.applyQuaternion(q0)); k.suivre(); [f1, f2, f3, f4].forEach((f, j) => opa(f, j === i ? 0.85 : 0));
    } };
};

/* =============== rachis thoracique =============== */
// niveau de chaque épineuse (T1 à T12) dans le repère du thorax, profondeur de la peau à cet endroit, et hauteur du corps de la vertèbre au-dessus de la pointe de l'épineuse (oblique vers le bas)
const Y_DOS = (n) => 0.33 - (n - 1) * 0.031;
const PEAU_DOS = [0, -0.0656, -0.0735, -0.0805, -0.0879, -0.0912, -0.0917, -0.094, -0.0939, -0.0939, -0.0928, -0.0857, -0.0823];
const PENTE_DOS = [0, 0.006, 0.008, 0.011, 0.015, 0.018, 0.02, 0.02, 0.018, 0.014, 0.009, 0.006, 0.004];
// peau au-dessus des côtes, à 55, 80, 105 et 125 mm du milieu
const PEAU_COTES = [0, [-0.0832, -0.0952, -0.0967, -0.093], [-0.0976, -0.1068, -0.1078, -0.1016], [-0.105, -0.1134, -0.1113, -0.1022], [-0.1064, -0.1135, -0.1109, -0.0995], [-0.109, -0.1129, -0.1073, -0.095], [-0.11, -0.1089, -0.1014, -0.0889],
  [-0.1095, -0.1061, -0.0946, -0.0769], [-0.1069, -0.1019, -0.0885, -0.0686], [-0.1024, -0.0962, -0.0827, -0.0559], [-0.0969, -0.0882, -0.0723, -0.0471], [-0.09, -0.0811, -0.0656, -0.0424], [-0.0851, -0.0771, -0.0651, -0.046]];
/* Vertèbres thoraciques et arcs postérieurs des côtes. l[n] = vertèbre, l.cotes[n] = ses deux côtes. sous(x, y) : profondeur minimale des côtes, pour qu'elles passent sous la scapula. */
function osDorsaux(k, sous) {
  const { P } = k, l = [null]; l.cotes = [null];
  for (let n = 1; n <= 12; n++) {
    const pointe = PEAU_DOS[n] + 0.0085, h = PENTE_DOS[n], r = 0.0148 + 0.0005 * n, y = Y_DOS(n) + h, g = grp(P.thorax, [0, y, pointe + 0.044]), t = 0.033 - 0.001 * n;
    maille(new T.CylinderGeometry(r, r + 0.0006, 0.0215, 24), M.os, g, null, null, [1, 1, 0.88]);
    osEntre(g, [0, 0, -0.013], [0, -h, -0.0425], 0.0043, M.os); os(g, [0, -h, -0.043], [0.0044, 0.0085, 0.005]);
    for (const s of [-1, 1]) osEntre(g, [s * 0.009, 0.001, -0.017], [s * t, 0.004, -0.027], 0.0043, M.os);
    const cotes = grp(P.thorax);
    for (const s of [-1, 1]) {
      const pts = [[0.013, y + 0.008, pointe + 0.034], [t, y + 0.007, pointe + 0.021], ...[0.055, 0.08, 0.105, 0.125].slice(0, n > 10 ? 13 - n : 4).map((x, i) => [x, y - 0.32 * (x - 0.03), PEAU_COTES[n][i] + (i ? 0.012 : 0.017) + (n > 1 && n < 9 && i ? 0.009 : 0)])];
      let arcCote = new T.CatmullRomCurve3(pts.map(([x, a, b]) => vec(s * x, a, b)));
      if (sous) {
        const l = arcCote.getPoints(18); l.forEach((q) => { q.z = Math.max(q.z, sous(s * q.x, q.y)); });
        for (let t = 0; t < 10; t++) for (let i = 2; i < 18; i++) l[i].z = Math.max((l[i - 1].z + 2 * l[i].z + l[i + 1].z) / 4, sous(s * l[i].x, l[i].y) - 0.003);
        arcCote = new T.CatmullRomCurve3(l);
      }
      maille(new T.TubeGeometry(arcCote, 26, 0.0042, 8), M.os, cotes);
    }
    l[n] = g; l.cotes[n] = cotes; g.userData.q0 = g.quaternion.clone();
  }
  return l;
}
function etageDos(l, n) { for (let i = 1; i <= 12; i++) { const mat = i === n ? M.actif : M.os; if (l[i].userData.mat0 !== mat) { teinter(l[i], mat); l[i].userData.mat0 = mat; } } }
/* Main qui glisse sur le dos à x mètres du milieu : la peau est relevée à chaque étage, l'ancre suit sa hauteur et son inclinaison. poser(n) accepte un étage intermédiaire. */
function railDos(k, x, haut) {
  const { P, c } = k, a = c.ancre(P.thorax, [0, 0, 0]), pts = [null];
  for (let n = 1; n <= 12; n++) { const q = peau(k, P.thorax, [x, Y_DOS(n) + (haut || 0), -0.03], [0, 0, -1]); pts[n] = P.thorax.worldToLocal(q.point); }
  const lire = (n) => { const i = clamp(Math.floor(n), 1, 11), u = n - i; return pts[i].clone().lerp(pts[i + 1], u); };
  a.userData.poser = (n, dx, dy, dz) => { const q = lire(n), h = lire(clamp(n - 0.6, 1, 12)), b = lire(clamp(n + 0.6, 1, 12)); a.position.set(q.x + (dx || 0), q.y + (dy || 0), q.z + (dz || 0)); a.rotation.x = Math.atan2(h.z - b.z, h.y - b.y); a.updateMatrixWorld(true); };
  return a;
}
// procubitus : dos découvert, vertèbres et côtes visibles dans une fenêtre qui suit l'étage travaillé
function surLeVentre(c, id, x, z, place, r) {
  const k = installer(c, id, 'pv', x, z, { face: PI, penche: 0.6, fente: 0.4, avant: 'G', ...place }), { P } = k;
  reposJambes(P, 'pv'); k.V = osDorsaux(k); k.fen = c.ancre(P.thorax, [0, 0, -0.06]); fenetre(P, k.fen, r || 0.13, 0.32);
  const e = c.etiq(c.ancre(P.thorax, [0, 0, 0]), 'T12');
  k.montrer = (n, cote) => { const i = Math.round(n); k.fen.position.y = Y_DOS(n) + 0.01; etageDos(k.V, i); e.textContent = 'T' + i; e.__ancre.position.set((cote || -1) * 0.06, Y_DOS(n), PEAU_DOS[i] - 0.035); };
  return k;
}
// étage travaillé à l'instant p : de a vers b entre deb et fin, un palier par étage, puis retour ; rend { n : étage (décimal pendant le passage), i : numéro du palier, u : avancement dans le palier }
function etages(p, a, b, deb, fin) {
  const nb = Math.abs(b - a) + 1, s = b > a ? 1 : -1, q = clamp((p - deb) / (fin - deb), 0, 0.99999) * nb, i = Math.floor(q), u = q - i, retour = phase(p, fin, 1);
  return { n: a + s * (i + (i < nb - 1 ? doux(clamp((u - 0.8) / 0.2, 0, 1)) : 0)) * (1 - retour), i, u, repos: 1 - retour };
}
D['th-rolling'] = (c) => {
  const k = surLeVentre(c, 'th-rolling', 0.12, 0, { x: -0.06, z: 0.53 }), { P, pr, V } = k, L = osLombaires(P, c.scene); L[0].visible = false;
  tenir(k, 'D', P.racine, peau(k, P.racine, [0, -0.03, -0.03], [0, 0, -1]), [0.1, 0, -1], { coude: [0.6, 0.5, 0.2], pose: 'appui' });
  const a = railDos(k, 0.011); a.userData.poser(12);
  tenir(k, 'G', a, peau(k, P.thorax, [0.011, Y_DOS(12), -0.03], [0, 0, -1]), [-0.55, 0, -0.85], { partie: 'pouce', pose: 'plat', coude: [0.6, 0.5, 0.2] });
  k.regard(a);
  const va = fl(P.racine, arc([0, -0.03, -0.02], 0.16, 235, 305, 'xz'), { double: true });
  return { cam: [-0.75, 1.95, -0.8], cible: [-0.1, 0.96, 0.05], detail: [-0.2, 0.98, 0.02], cycle: 18000,
    etapes: [[0, 0.1, 'Main caudale en travers du sacrum : balancier en rythme. Pouce de la main céphalique sur l’épineuse de T12, du côté du praticien.'], [0.1, 0.86, 'Au même rythme, le pouce articule chaque vertèbre, étage par étage.'], [0.86, 1, 'Jusqu’à T1 : levier inférieur, donc toujours de bas en haut.']],
    maj(p) {
      const { n, repos } = etages(p, 12, 1, 0, 0.88), s = S(p, 24);
      P.racine.rotation.y = rad(6) * s; P.tronc.rotation.y = -rad(2) * s; P.thorax.rotation.y = -rad(2.5) * s; P.g.updateMatrixWorld(true);
      a.userData.poser(n, 0.0015 * s, 0, 0); k.montrer(n); for (let i = 1; i <= 12; i++) V[i].rotation.z = i === Math.round(n) ? -rad(3) * s * repos : 0;
      L.maj(); balancer(pr, -0.05 * (12 - n) / 11, 0); pr.thorax.rotation.x = pr.x0 + 0.02 * s; opa(va, 0.75);
    } };
};
/* « Par le bras » : épaule gauche à 90° d'abduction dans le plan de la table, coude à 90°, avant-bras pendant. Praticien plaqué contre le tronc, en fente vers la tête ;
   son avant-bras externe passe sous le bras (berceau), sa main est à cheval sur la tête humérale et l'acromion : pouce en arrière, doigts en avant. */
function parLeBras(c, id, x) {
  const k = equiperEpaule((x.sol || surLeVentre)(c, id, 0.06, 0.177, { x: -0.25, z: 0.53, face: -2.05, penche: 0.585, fente: 1.1, avant: 'D' }), 'G'), { P, pr, ep, tete, scap } = k;
  const bras = (a) => { const u = vec(a || 0, 0, 1), v = vec(0, -1, 0); k.bras(u, v, u.clone().cross(v).normalize().applyAxisAngle(v, -PI / 6)); };
  bras(); P.mainG.poser('repos', 0.8); k.peau = null; c.scene.updateMatrixWorld(true);
  tenir(k, 'G', tete, peau(k, tete, [0.02, 0, 0], [0.12, 1, 0]), vec(0.05, -0.45, -0.9), { pose: 'appui', plie: [0.6, 0.6, 0.75, 0.7], anglesPouce: [7, 7, 18, 7], paume: vec(0.92, 0.25, -0.3), coude: [0.37, 1.15, 0.06] });
  const poses = { pouce: surPeau(k, 'G', 'pouce', tete, [0.012, 0.028, 0], [0, 0, -1], [0.016, 0.012, 0.005]), index: surPeau(k, 'G', 1, tete, [-0.03, 0.01, 0], [0, 0.75, 0.66], [0.014, 0.014, 0.006]) };
  k.liensG = () => [poses.pouce(), poses.index()];
  // tête humérale déplacée de d, scapula de s = [x, y, z, rotation], bras incliné de a dans le plan de la table
  k.placer = (d, s, a) => { if (s) scap.rotation.z = s[3]; k.glisser(d, s); bras(a); };
  /* Circumduction postérieure (vers le plafond, puis retour) : l'épaule recule et la scapula suit, le thorax tourne un peu ; tire = traction vers le dehors */
  k.circ = (f, tire) => {
    const post = (1 - Math.cos(f)) / 2, y = 0.016 * Math.sin(f), dx = (tire || 0) * post;
    P.thorax.rotation.y = rad(4) * post; k.placer([dx, y, -0.03 * post], [0.8 * dx, 0.7 * y, -0.012 * post, 0.05 * Math.sin(f)]); pr.tronc.rotation.x = pr.t0 - 0.035 * post; return post;
  };
  k.plaque = () => [dansBoite(monde(pr.racine), c.scene, [-0.25, 0.9, 0.53], [0.12, 1, 0.05])];
  k.anneau = fl(P.thorax, arc([0.3, 0.305, -0.1], 0.055, -70, 200, 'yz'), { r: 0.0036 });
  return k;
}
D['th-ms-mob'] = (c) => {
  const k = parLeBras(c, 'th-ms-mob', {}), { P, V } = k, a = railDos(k, 0.011); a.userData.poser(1);
  tenir(k, 'D', a, peau(k, P.thorax, [0.011, Y_DOS(1), -0.03], [0, 0, -1]), [-0.35, 0, -0.93], { partie: 'pouce', pose: 'plat', coude: [0.7, 0.2, 0.2] });
  k.regard(a);
  return { cam: [-0.95, 1.95, -0.65], cible: [-0.33, 1.0, 0.2], detail: [-0.38, 1.0, 0.2], cycle: 15000, liens: k.plaque, liensMain: (cc) => (cc === 'G' ? k.liensG() : []),
    etapes: [[0, 0.12, 'Bras dans le plan de la table, avant-bras en berceau dessous. Pouce de la main interne contre l’épineuse de T1, du côté du praticien.'], [0.12, 0.88, 'Avec le corps, circumductions de l’épaule vers l’arrière seulement. Le pouce accompagne chaque vertèbre.'], [0.88, 1, 'Descendre jusqu’à T9 environ.']],
    maj(p) {
      const { n, u, repos } = etages(p, 1, 9, 0, 0.88), post = k.circ(PI2 * clamp(u / 0.92, 0, 1), 0);
      a.userData.poser(n, -0.0015 * post * repos, 0, 0); k.montrer(n); for (let i = 1; i <= 12; i++) V[i].rotation.y = i === Math.round(n) ? rad(3) * post * repos : 0; opa(k.anneau, 0.8);
    } };
};
D['th-paravert'] = (c) => {
  const k = parLeBras(c, 'th-paravert', {}), { P } = k, a = railDos(k, -0.03); a.userData.poser(2);
  tenir(k, 'D', a, peau(k, P.thorax, [-0.03, Y_DOS(2), -0.03], [0, 0, -1]), [-0.3, 0, -0.95], { partie: 'thenar', pose: 'plat', coude: [0.7, 0.2, 0.2] });
  k.regard(a);
  // masse paravertébrale opposée au praticien, sous la peau relevée
  const mus = fuseau(P.thorax, 0.017, 0.0095, vec(0, 0, -1)); mus.tracer([0, 1, 3, 5, 7, 9, 11, 12.5].map((n) => vec(-0.036, Y_DOS(n), P.thorax.worldToLocal(peau(k, P.thorax, [-0.036, Y_DOS(n), -0.03], [0, 0, -1]).point.clone()).z + 0.0135)));
  const pousse = fl(a, [[-0.02, 0, -0.075], [-0.085, 0, -0.075]], { r: 0.0042 }), tire = fl(P.thorax, [[0.27, 0.39, -0.05], [0.4, 0.39, -0.05]], { r: 0.0042 });
  return { cam: [-0.95, 1.95, -0.65], cible: [-0.3, 1.0, 0.15], detail: [-0.34, 1.0, 0.12], cycle: 14000, liens: k.plaque, liensMain: (cc) => (cc === 'G' ? k.liensG() : []),
    etapes: [[0, 0.12, 'Même installation. Éminence thénar de la main interne en dedans de la masse musculaire, du côté opposé au praticien.'], [0.12, 0.88, 'Circumductions vers l’arrière et traction du bras vers l’extérieur : la main interne repousse les muscles en sens inverse.'], [0.88, 1, 'De haut en bas, la main interne descend peu à peu.']],
    maj(p) {
      const { n, u, repos } = etages(p, 2, 9, 0, 0.88), post = k.circ(PI2 * clamp(u / 0.92, 0, 1), 0.016) * repos;
      a.userData.poser(n, -0.01 * post, 0, 0.003 * post); k.montrer(n); etageDos(k.V, 0); mus.position.x = -0.006 * post; opa(pousse, 0.2 + 0.8 * post); opa(tire, 0.2 + 0.8 * post); opa(k.anneau, 0.5);
    } };
};
D['th-trapeze'] = (c) => {
  const k = parLeBras(c, 'th-trapeze', { sol: ventreEpaule }), { P } = k, a = c.ancre(P.thorax, [0, 0, 0]), K = osEpaule(k, 'G'); osDorsaux(k, sousScapula);
  // faisceau supérieur empaumé entre le cou et l'acromion : talon de la main en arrière, doigts en avant
  tenir(k, 'D', a, peau(k, P.thorax, [0.085, 0.3, -0.02], [0, 0.8, -0.6]), [-0.95, -0.25, -0.2], { pose: 'empaume', plie: 0.9, paume: vec(0.35, -0.93, 0), coude: [0.7, 0, 0.3] });
  k.regard(a); fenetre(P, c.ancre(P.thorax, [0.085, 0.34, -0.03]), 0.14, 0.32);
  const doigts = surPeau(k, 'D', 1, P.thorax, [0.075, 0.33, -0.02], [0, 0.75, 0.66], [0.015, 0.012, 0.006]);
  // de l'occiput à l'acromion, sous la peau relevée ; l'attache externe suit la scapula
  const n = vec(0, 0.8, -0.6), mus = fuseau(P.thorax, 0.019, 0.0085, n), trajet = [[0.022, 0.4], [0.036, 0.35], [0.066, 0.29], [0.105, 0.265]].map(([x, y]) => P.thorax.worldToLocal(peau(k, P.thorax, [x, y, -0.02], n.toArray()).point.clone()).addScaledVector(n, -0.013));
  const pousse = fl(P.thorax, [[0.08, 0.4, -0.1], [0.08, 0.455, -0.05]], { r: 0.0042 });
  return { cam: [-1.1, 1.8, -0.35], cible: [-0.45, 1.0, 0.25], detail: [-0.48, 0.98, 0.25], cycle: 7000, liens: k.plaque, liensMain: (cc) => (cc === 'G' ? k.liensG() : [doigts()]),
    etapes: [[0, 0.12, 'Tête tournée à l’opposé. Main interne sur le faisceau supérieur du trapèze : talon en arrière, doigts en avant.'], [0.12, 1, 'Circumductions de l’épaule vers l’arrière. La main interne s’y oppose : elle repousse le muscle vers le haut et vers l’avant, en rythme.']],
    maj(p) {
      const post = k.circ(PI2 * 3 * p, 0); a.position.set(0, 0.006 * post, 0.005 * post);
      const s = P.epauleG.position, [q0, q1, q2, q3] = trajet; K.maj();
      mus.tracer([q0, q1, q2.clone().add(vec(0, 0.006 * post, 0.005 * post)), q3.clone().add(vec(0, 0.003 * post, 0.003 * post)), vec(s.x - 0.018, s.y + 0.028, s.z - 0.02)]);
      opa(pousse, 0.2 + 0.8 * post); opa(k.anneau, 0.5);
    } };
};
D['th-ext'] = (c) => {
  // il tient ses coudes, avant-bras sortis de la table, front posé dessus ; praticien à la tête, décalé, en fente vers les pieds, la cuisse céphalique (gauche) sous les avant-bras
  const k = surLeVentre(c, 'th-ext', -0.33, 0, { x: -1.225, z: 0.325, face: 2.36, penche: 0.4, fente: 0, sol: 0.08 }), { P, pr, V } = k;
  P.tete.rotation.set(0.1, 0, 0); P.tete.position.z = 0.012;
  for (const [cc, s] of [['D', -1], ['G', 1]]) {
    const ep = P['epaule' + cc]; ep.position.y += 0.03; P.g.updateMatrixWorld(true);
    orienter(ep, vec(-0.8, -0.58, -s * 0.05));
    // main droite par devant le coude gauche ; main gauche posée sur le bras droit, juste au-dessus du coude
    if (cc === 'D') { orienter(P.coudeD, vec(-0.2, 0, 1)); orienterMain(P.poignetD, vec(1, -0.25, 0), vec(0, 0, 1)); } else { orienter(P.coudeG, vec(0.2, 0.2, -1)); orienterMain(P.poignetG, vec(-0.25, -1, 0), vec(0, -0.1, -1)); }
    P['main' + cc].poser('berceau', [1.3, 1.3, 1.3, 1.3]);
  }
  k.peau = null; c.scene.updateMatrixWorld(true);
  const loc = (x, y, z) => pr.sol.clone().add(vec(x, y, z).applyQuaternion(pr.base)), dir = (x, y, z) => vec(x, y, z).applyQuaternion(pr.base);
  // les avant-bras reposent toujours sur la cuisse : coude gauche, poignet droit et dos de la main droite qui le tient (rayons), au plus près de l'axe de la cuisse
  const appuis = [[P.coudeG, 0.036], [P.poignetD, 0.03], [P.mainD.parties.paume, 0.028]], CUISSE = 0.09;
  const ecart = () => { const axe = new T.Line3(monde(pr.hancheG), monde(pr.genouG)), q = vec(); return Math.min(...appuis.map(([o, r]) => { const p = monde(o); return axe.closestPointToPoint(p, true, q).distanceTo(p) - r; })) - CUISSE; };
  // il se redresse (haut : 0 → 1) en portant le bassin au-dessus du pied avant : l'avancée est celle qui garde la cuisse au contact
  let av = 0;
  k.debout = (bas, haut) => {
    pr.tronc.rotation.x = pr.t0 + (bas || 0); pr.racine.position.y = 0.8 + 0.035 * (haut || 0);
    for (let i = 0; i < 12; i++) {
      pr.racine.position.z = av; pr.g.updateMatrixWorld(true); jambePrat(pr, 'G', loc(0.1, 0.5, 1.5), loc(0.09, 0.088, 0.25), dir(0.05, 0, 1));
      const e = ecart(); av = clamp(av + 1.1 * e, -0.1, 0.1); if (Math.abs(e) < 2e-4) break;
    }
    jambePrat(pr, 'D', loc(-1.0, 0.5, 0.5), loc(-0.3, 0.1, -0.2), dir(-0.6, 0, 0.8));
  };
  k.debout(0);
  const a = railDos(k, 0, 0.004); a.userData.poser(2);
  // main céphalique par-dessus le bras gauche du patient, juste au-dessus du coude : elle le maintient sur la cuisse
  const haut = vec(0, 1, 0).transformDirection(P.epauleG.matrixWorld.clone().invert()).toArray();
  tenir(k, 'G', P.epauleG, peau(k, P.epauleG, [0, -0.215, 0], haut), [0.35, -0.3, -0.9], { pose: 'enveloppe', paume: vec(0, -1, -0.15), coude: [0.9, 0.3, 0.2] });
  tenir(k, 'D', a, peau(k, P.thorax, [0, Y_DOS(2) + 0.004, -0.03], [0, 0, -1]), [0.92, 0, -0.38], { partie: 'talon', pose: 'talon', coude: [0.6, 0.2, 0.5] });
  k.regard(a);
  const appui = fl(a, [[0, 0.03, -0.1], [0, -0.03, -0.055]], { r: 0.0045 }), monte = fl(c.scene, [[-1.1, 0.85, -0.22], [-1.1, 0.96, -0.22]], { r: 0.0045 });
  return { cam: [-0.55, 1.75, -1.2], cible: [-0.95, 0.98, 0.05], detail: [-0.85, 0.98, 0], cycle: 16000, liens: () => [dansBoite(monde(pr.racine), c.scene, [-1.27, 0.9, 0.37], [0.02, 0.2, 0.02]), dansBoite(monde(pr.genouG), c.scene, [-1.13, 0.58, 0.1], [0.025, 0.1, 0.025]), [vec(ecart(), 0, 0), vec(), 0]].flatMap((l) => [l, l, l]),
    etapes: [[0, 0.11, 'Avant-bras du patient posés sur la cuisse céphalique du praticien. Talon de la main caudale sur l’épineuse de T2, doigts vers les pieds.'], [0.11, 0.88, 'Se redresser sur le membre inférieur céphalique : extension. En même temps, appuyer vers l’avant et vers le bas.'], [0.88, 1, 'En rythme, étage par étage, jusqu’à T9 environ.']],
    maj(p) {
      const { n, u, repos } = etages(p, 2, 9, 0, 0.88), e = transfert(u, 0.08, 0.42, 0.5, 0.8) * repos;
      P.tronc.rotation.x = -rad(1.3) * e; P.thorax.rotation.x = -rad(3.4) * e; P.g.updateMatrixWorld(true);
      a.userData.poser(n, 0, -0.003 * e, 0.004 * e); k.montrer(n); for (let i = 1; i <= 12; i++) V[i].rotation.x = i === Math.round(n) ? rad(3) * e : 0;
      k.debout(0.2 * (n - 2) / 7 - 0.06 * e, e); opa(appui, 0.2 + 0.8 * e); opa(monte, 0.15 + 0.85 * e);
    } };
};
D['th-assis'] = (c) => {
  // même installation que pour les lombaires ; hypothénar contre la transverse de T12, du côté opposé au praticien
  const k = enFond(c, 'th-assis'), { P, pr, bras, jambesP } = k, y = Y_LOMB(0);
  k.V = osDorsaux(k); k.V[12].visible = false;
  const nom = c.etiq(c.ancre(P.thorax, [0.05, y - 0.22, -0.13]), 'T12'), a = c.ancre(P.thorax, [0, 0, 0]);
  tenir(k, 'D', a, peau(k, P.thorax, [-0.03, y - 0.22, -0.03], [0, 0, -1]), sens(P.racine, -0.95, 0.1, 0.1), { partie: 'hypo', pose: 'plat', coude: [0.9, 0.4, 0.4] });
  epauleOpposee(k); k.regard(a); FEN_LOMB(k, 0.23, 0.15);
  const flI = fl(P.tronc, arc([0, 0.05, -0.02], 0.8, 101, 79, 'xy'), { r: 0.005 }), flR = fl(P.thorax, arc([0, 0.0, 0], 0.21, 295, 250, 'xz'), { r: 0.005 }), flE = fl(P.thorax, arc([0, 0.05, 0], 0.4, 40, 70, 'yz').map(([x, u, z]) => [x, z, u]), { r: 0.005 });
  return { cam: [-0.75, 1.75, 0.25], cible: [0.6, 1.16, -0.1], detail: [0.55, 1.1, -0.05], cycle: 10500, liensMain: lienOppose(k),
    etapes: [[0, 0.25, 'Patient appuyé contre le praticien. Extension : l’avant-bras externe soulève ses coudes.'], [0.25, 0.5, 'Inclinaison du côté du praticien : laisser venir le patient vers soi.'], [0.5, 0.75, 'Rotation du même côté : l’hypothénar avance la transverse opposée de T12.'], [0.75, 1, 'Retour au neutre. T12 mobilisée, remonter d’un étage, et ainsi de suite.']],
    maj(p) {
      const e = transfert(p, 0.02, 0.22, 0.76, 0.96), i = transfert(p, 0.25, 0.46, 0.76, 0.96), r = transfert(p, 0.5, 0.7, 0.76, 0.96);
      P.tronc.rotation.set(-rad(3) * e, rad(3) * r, -rad(3) * i); P.thorax.rotation.set(-rad(9) * e, rad(12) * r, -rad(8.5) * i); P.g.updateMatrixWorld(true);
      bras(); a.position.z = 0.004 * r; etage(k.L, 0); k.L.maj(); nom.textContent = 'T12'; balancer(pr, 0, -0.045 * i); jambesP();
      opa(flE, p < 0.25 ? e : 0); opa(flI, p > 0.25 && p < 0.52 ? i : 0); opa(flR, p > 0.5 ? r : 0);
    } };
};

/* =============== épaule =============== */
/* Scapula, clavicule, manubrium et humérus du côté traité, placés sous la peau relevée (cotes du côté gauche, repère du thorax). La scapula suit k.scap ;
   la clavicule pivote sur le sternum pour rester contre l'acromion : maj() après chaque déplacement. */
function osEpaule(k, cote) {
  const { P } = k, s = cote === 'D' ? -1 : 1, r = k.scap.userData.repos, K = {}, w = (x, y, z) => vec(s * x - r.x, y - r.y, z - r.z), l = (x, y, z) => w(x, y, z).toArray();
  const tube = (par, pts, ray) => maille(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 26, ray, 10), M.os, par);
  K.scapula = grp(k.scap);
  // corps, tendu entre le bord spinal et le bord axillaire, de l'angle inférieur au bord supérieur
  const med = new T.CatmullRomCurve3([w(0.08, 0.156, -0.0965), w(0.066, 0.21, -0.0975), w(0.057, 0.272, -0.0915), w(0.064, 0.318, -0.0735)]);
  const lat = new T.CatmullRomCurve3([w(0.084, 0.154, -0.0955), w(0.113, 0.2, -0.083), w(0.139, 0.262, -0.045), w(0.134, 0.32, -0.036)]);
  // les deux rangées des bouts sont confondues : la sphère n'y a qu'un triangle sur deux
  const geo = new T.SphereGeometry(1, 32, 24), p = geo.attributes.position, a = vec(), b = vec();
  for (let i = 0; i <= 24; i++) for (let j = 0; j <= 32; j++) {
    const v = 1 - clamp((i - 1) / 22, 0, 1), f = PI2 * j / 32, u = (1 - Math.cos(f)) / 2;
    med.getPoint(v, a); a.lerp(lat.getPoint(v, b), u);
    p.setXYZ(33 * i + j, a.x, a.y, a.z - 0.004 * Math.sin(PI * u) + s * 0.0034 * Math.sqrt(Math.max(0, Math.sin(PI * v))) * Math.sin(f));
  }
  geo.computeVertexNormals(); maille(geo, M.os, K.scapula);
  // épine et acromion, coracoïde, col et glène
  tube(K.scapula, [w(0.058, 0.272, -0.093), w(0.1, 0.297, -0.0885), w(0.139, 0.319, -0.0645), w(0.168, 0.333, -0.034)], 0.0046); os(K.scapula, l(0.174, 0.336, -0.0145), [0.0125, 0.005, 0.0205], null, [0, 0, -s * 0.2]);
  tube(K.scapula, [w(0.133, 0.316, -0.024), w(0.136, 0.3255, -0.002), w(0.143, 0.311, 0.02)], 0.0052);
  os(K.scapula, l(0.143, 0.3, -0.021), [0.0115, 0.0165, 0.01]); os(K.scapula, l(0.1505, 0.303, -0.0105), [0.0048, 0.0185, 0.0135]);
  K.humerus = grp(P['epaule' + cote]);
  os(K.humerus, [0, 0, 0], [0.0225, 0.0225, 0.0225]); os(K.humerus, [s * 0.0125, -0.008, 0.002], [0.0115, 0.017, 0.015]); osEntre(K.humerus, [s * 0.004, -0.016, 0], [0, -0.262, 0], 0.0105, M.os); os(K.humerus, [0, -0.272, 0], [0.026, 0.011, 0.011]);
  K.sternum = grp(P.thorax); os(K.sternum, [0, 0.298, 0.058], [0.021, 0.026, 0.0065]);
  const pivot = vec(s * 0.021, 0.3235, 0.049), rel = (x, y, z) => vec(s * x, y, z).sub(pivot), bout = rel(0.163, 0.3395, -0.007).normalize(), acromion = w(0.163, 0.3395, -0.007);
  K.clavicule = grp(P.thorax, pivot.toArray()); os(K.clavicule, [0, 0, 0], [0.0085, 0.0095, 0.0085]);
  tube(K.clavicule, [rel(0.021, 0.3235, 0.049), rel(0.055, 0.3365, 0.0475), rel(0.095, 0.3445, 0.029), rel(0.135, 0.3455, 0.004), rel(0.163, 0.3395, -0.007)], 0.0056);
  K.maj = () => { K.scapula.updateWorldMatrix(true, false); K.clavicule.quaternion.setFromUnitVectors(bout, P.thorax.worldToLocal(K.scapula.localToWorld(acromion.clone())).sub(pivot).normalize()); };
  K.maj();
  return K;
}
// profondeur des côtes sous la lame de la scapula (repère du thorax), avec la place de ses glissements
const sousScapula = (x, y) => {
  const v = clamp((y - 0.155) / 0.164, 0, 1) * 3, i = Math.min(2, Math.floor(v)), f = v - i, l = [[0.08, -0.0965, 0.084, -0.0955], [0.066, -0.0975, 0.113, -0.083], [0.057, -0.0915, 0.139, -0.045], [0.064, -0.0735, 0.134, -0.036]], q = l[i].map((a, j) => a + (l[i + 1][j] - a) * f);
  const u = clamp((x - q[0]) / Math.max(0.012, q[2] - q[0]), 0, 1), dehors = Math.max(0, q[0] - x, x - q[2], 0.155 - y, y - 0.319);
  return q[1] + (q[3] - q[1]) * u + 0.0195 - 0.5 * dehors;
};
// articulation dégagée au bord de la table : k.tete suit la tête humérale (axes du thorax), k.scap la scapula
function equiperEpaule(k, cote) {
  const { c, P } = k, s = cote === 'D' ? -1 : 1, ep = P['epaule' + cote];
  Object.assign(k, { cote, s, ep, repos: ep.position.clone(), tete: c.ancre(P.thorax, ep.position.toArray()), scap: c.ancre(P.thorax, [s * 0.103, 0.235, -0.088]) });
  k.scap.userData.repos = k.scap.position.clone(); if (cote === 'G') P.scap = k.scap; // seule la peau de l'omoplate gauche sait suivre la scapula
  k.bras = (haut, bas, paume, doigts) => { orienter(ep, haut); orienter(P['coude' + cote], bas); orienterMain(P['poignet' + cote], paume, doigts || bas.clone()); };
  // déplacement de la tête humérale et, à part, de la scapula (m, repère du thorax)
  k.glisser = (d, sc) => { ep.position.copy(k.repos).add(V3(d)); k.tete.position.copy(ep.position); if (sc) k.scap.position.copy(k.scap.userData.repos).add(V3(sc)); P.g.updateMatrixWorld(true); };
  k.peau = null; c.scene.updateMatrixWorld(true);
  return k;
}
// main posée sur la cuisse, patient assis
function mainSurCuisse(k, cote) {
  const { P } = k, s = cote === 'D' ? -1 : 1, r = (x, y, z) => P.racine.localToWorld(vec(x, y, z)), d = (x, y, z) => vec(x, y, z).transformDirection(P.racine.matrixWorld);
  const ep = monde(P['epaule' + cote]), but = r(s * 0.105, 0.088, 0.225), co = ik(ep, but, 0.28, 0.25, r(s * 0.6, 0.2, -0.3));
  orienter(P['epaule' + cote], co.clone().sub(ep)); orienter(P['coude' + cote], but.clone().sub(co)); orienterMain(P['poignet' + cote], d(0, -1, 0.05), d(-s * 0.35, -0.1, 1)); P['main' + cote].poser('repos', 0.7);
}
D['e1-denoyautage'] = (c) => {
  const k = equiperEpaule(auBout(c, 'e1-denoyautage', 'D', { x: 0.48, z: 0.35, face: 2.75, penche: 0, ecart: 0.12, haut: 0.9 }), 'D'), { P, pr } = k, K = osEpaule(k, 'D');
  mainSurCuisse(k, 'D'); mainSurCuisse(k, 'G'); P.tete.rotation.y = 0.16; k.peau = null; c.scene.updateMatrixWorld(true);
  const av = c.ancre(P.thorax, [0, 0, 0]), ar = c.ancre(P.thorax, [0, 0, 0]);
  tenir(k, 'D', av, peau(k, P.thorax, [-0.147, 0.287, 0], [0, 0, 1]), sens(P.thorax, 0.4, 0.89, -0.2), { partie: 'hypo', pose: 'appui', plie: [1.5, 1.25, 1.25, 1], paume: sens(P.thorax, 0.05, -0.2, -0.97), coude: [0.7, 0.4, -0.4] });
  tenir(k, 'G', ar, peau(k, P.thorax, [-0.158, 0.29, -0.02], [0, 0, -1]), sens(P.thorax, -0.2, 0.93, 0.25), { pose: 'appui', plie: [1.5, 1.4, 1.4, 1.1], paume: sens(P.thorax, 0.2, -0.3, 0.93), coude: [0.97, 0.3, 0.25] });
  k.regard(k.tete); fenetre(P, c.ancre(k.tete, [0.012, -0.005, 0]), 0.105, 0.32); teinter(K.scapula, M.osFixe); teinter(K.humerus, M.osMob);
  const sort = fl(P.thorax, [[-0.235, 0.3, 0.0], [-0.305, 0.3, 0.0]], { r: 0.0045 }), serre = [[0.17, 0.115], [-0.19, -0.135]].map(([a, b]) => fl(P.thorax, [[-0.12, 0.4, a], [-0.12, 0.37, b]], { r: 0.004 }));
  return { cam: [1.35, 1.95, 0.95], cible: [0.62, 1.38, 0.2], detail: [0.65, 1.4, 0.17], cycle: 7800, liens: k.fesse,
    etapes: [[0, 0.17, 'Hypothénar dans le sillon delto-pectoral, sous la coracoïde ; seconde main en regard, dans le dos.'], [0.17, 0.43, 'Rapprocher les mains : la tête humérale sort vers le dehors, comme un noyau que l’on presse.'], [0.43, 0.74, 'Maintenir la décoaptation quelques secondes.'], [0.74, 1, 'Relâcher en partie, puis reprendre.']],
    maj(p) {
      const t = transfert(p, 0.15, 0.43, 0.74, 1);
      k.glisser([-0.009 * t, 0, 0]); av.position.z = -0.003 * t; ar.position.z = 0.003 * t; pr.thorax.rotation.y = -0.05 * t; mainSurCuisse(k, 'D'); K.maj(); k.jambesP();
      opa(sort, 0.15 + 0.85 * t); serre.forEach((g) => opa(g, 0.15 + 0.85 * t));
    } };
};
D['ep-gh-levier'] = (c) => {
  const k = equiperEpaule(auBout(c, 'ep-gh-levier', 'G', { x: 0.5, z: -0.34, face: -0.4, penche: -0.27, ecart: 0.15, amazone: -0.7, haut: 0.765 }), 'G'), { P, pr, ep } = k, K = osEpaule(k, 'G');
  mainSurCuisse(k, 'D'); P.tete.rotation.y = 0.12;
  // coude devant l'épaule antérieure (gauche) du praticien, avant-bras posé dessus, main relâchée en arrière : coude peu fléchi, comme un bras posé sur une épaule
  const POSE = { rot: -45, coude: 32, pron: 40, poignet: 24 }, appui = () => pr.thorax.localToWorld(vec(0.163, 0.414, 0.005)), bras = () => {
    pr.g.updateMatrixWorld(true); const but = appui().sub(monde(ep)), u = but.clone(); for (let i = 0; i < 4; i++) u.copy(but).addScaledVector(pliDuCoude(P, 'G', u, POSE), -0.1); plierBras(P, 'G', u.normalize(), POSE);
  };
  bras(); P.mainG.poser('repos', 0.4, [4, -24, 6, 6]); k.peau = null; c.scene.updateMatrixWorld(true);
  // axes du bras au départ : dehors (vers le coude), dessus, devant
  const inv = k.tete.matrixWorld.clone().invert(), e1 = monde(P.coudeG).sub(monde(ep)).transformDirection(inv), e3 = vec(0, 0, 1).addScaledVector(e1, -e1.z).normalize(), e2 = e3.clone().cross(e1);
  const m = (x, y, z) => vec().addScaledVector(e1, x).addScaledVector(e2, y).addScaledVector(e3, z), d = (x, y, z) => m(x, y, z).transformDirection(k.tete.matrixWorld);
  for (const [cc, s, coude] of [['D', -1, [0.8, 0.6, 0.1]], ['G', 1, [0.5, 0.8, -0.2]]]) tenir(k, cc, k.tete, peau(k, k.tete, m(0.045, -0.005, 0).toArray(), m(0, 0, s).toArray()), d(-0.1, 0.9, -0.42 * s), { pose: 'croise', paume: d(0, -0.25, -0.97 * s), coude });
  k.regard(k.tete); fenetre(P, c.ancre(k.tete, [0, 0, 0]), 0.105, 0.32); teinter(K.scapula, M.osFixe); teinter(K.humerus, M.osMob);
  const bas = fl(k.tete, [[0.03, 0.215, 0], [0.03, 0.14, 0]], { r: 0.0045 }), haut = fl(P.thorax, arc([0.178, 0.305, -0.11], 0.235, 2, 24, 'xy'), { r: 0.0045 });
  return { cam: [-0.45, 1.95, -0.6], cible: [0.6, 1.42, -0.25], detail: [0.64, 1.45, -0.2], cycle: 4200,
    liens: () => [[appui(), monde(ep), 0.369], dansBoite(appui(), P.thorax, [0.53, 0.4, 0.075], [0.04, 0.04, 0.03]), ...k.fesse()],
    liensMain: (cc) => [0.078, 0.057, 0.036, 0.016].map((x, i) => partieDans(k, cc, i, k.tete, (cc === 'D' ? m(x, 0.052, 0.052) : m(x + 0.0105, 0.052, -0.052)).toArray(), [0.005, 0.014, 0.01])),
    etapes: [[0, 0.14, 'Coude et avant-bras du patient sur l’épaule antérieure du praticien. Doigts entrelacés sur le moignon de l’épaule, en dehors de l’acromion.'], [0.14, 0.59, 'Porter son poids en arrière : le bras part en abduction pendant que les mains appuient vers le bas.'], [0.59, 1, 'Revenir en douceur, en rythme : on berce le patient.']],
    maj(p) {
      const t = transfert(p, 0.09, 0.57, 0.59, 1);
      P.tronc.rotation.z = -0.02 * t; P.thorax.rotation.z = -0.035 * t; k.glisser([0, -0.007 * t, 0]);
      pr.tronc.rotation.x = pr.t0 - 0.12 * t; pr.thorax.rotation.z = 0.12 * t; k.jambesP(); bras(); mainSurCuisse(k, 'D'); K.maj(); opa(bas, 0.2 + 0.8 * t); opa(haut, 0.2 + 0.8 * t);
    } };
};
D['e1-gh-dd'] = (c) => {
  // praticien en fente vers la tête ; l'avant-bras du patient passe entre son bras externe et son thorax
  const k = equiperEpaule(installer(c, 'e1-gh-dd', 'dd', 0, 0.177, { x: -0.1, z: 0.56, face: -1.98, penche: 0.4, fente: 0.87, avant: 'D' }), 'D'), { P, pr, ep } = k, K = osEpaule(k, 'D');
  reposJambes(P, 'dd');
  const bras = (x, y) => {
    const a = rad(37 + 6 * x), plan = rad(24 + 8 * y), axe = vec(Math.cos(a), Math.sin(a) * Math.sin(plan), Math.sin(a) * Math.cos(plan)), co = monde(ep).addScaledVector(axe, 0.28), d = (u, v, w) => vec(u, v, w).transformDirection(pr.thorax.matrixWorld);
    k.bras(axe, pr.thorax.localToWorld(vec(0.25, 0.1, 0.02)).sub(co), d(-0.9, 0, -0.4), d(0.46, 0.16, -0.85));
  };
  pr.g.updateMatrixWorld(true); bras(0, 0); P.mainD.poser('repos', 0.8, [4, -24, 6, 6]); k.peau = null; c.scene.updateMatrixWorld(true);
  const dans = (x, y, z) => vec(x, y, z).transformDirection(ep.matrixWorld.clone().invert()).toArray();
  // main interne : commissure dans le creux axillaire, pouce en avant ; main externe autour de la tête humérale, les deux pouces se rejoignent en avant
  tenir(k, 'D', ep, peau(k, ep, [0, -0.075, 0], dans(0.55, 0.05, -0.83)), [-0.75, -0.6, -0.2], { partie: 'commissure', pose: 'empaume', plie: [0.9, 1, 1, 1], paume: vec(-0.35, 0.05, 0.93), coude: [0.5, 0.5, 0.2] });
  tenir(k, 'G', ep, peau(k, ep, [0, -0.06, 0], dans(-0.44, -0.13, 0.7)), [-0.75, -0.45, -0.48], { pose: 'empaume', plie: [1.1, 1.1, 1.1, 1.1], paume: vec(0.525, 0.16, -0.835), coude: [0.8, 0.4, 0.2] });
  const derriere = { D: [0, 1].map((i) => surPeau(k, 'D', i, ep, [0, -0.075 - 0.02 * i, 0], dans(0.2, -0.94, -0.12), [0.014, 0.016, 0.006])), G: [0, 1].map((i) => surPeau(k, 'G', i, ep, [0, -0.055 - 0.02 * i, 0], dans(0.1, -0.9, 0.35), [0.014, 0.016, 0.006])) };
  k.regard(k.tete); fenetre(P, c.ancre(k.tete, [0.015, -0.01, 0]), 0.105, 0.32); teinter(K.scapula, M.osFixe); teinter(K.humerus, M.osMob);
  const pouce = P.thorax.worldToLocal(peau(k, ep, [0, -0.02, 0], dans(-0.1, 1, 0.1)).point.clone()).sub(k.repos).toArray();
  const tire = fl(P.thorax, [[-0.1, 0.2, 0.16], [-0.1, 0.1, 0.16]], { r: 0.0045 }), tourne = fl(k.tete, arc([-0.02, -0.13, 0.11], 0.05, -150, 130, 'xy'), { r: 0.0038 });
  return { cam: [0.25, 2.05, -0.45], cible: [-0.4, 1, 0.33], detail: [-0.48, 0.96, 0.33], cycle: 8500, instants: [0.02, 0.18, 0.34, 0.43, 0.66, 0.77],
    liens: () => [dansBoite(monde(pr.racine), c.scene, [-0.1, 0.9, 0.56], [0.09, 1, 0.04])],
    liensMain: (cc) => [partieDans(k, cc, 'pouce', k.tete, [pouce[0] + (cc === 'D' ? 0.012 : -0.012), pouce[1], pouce[2] + 0.009], [0.006, 0.014, 0.006]), ...derriere[cc].map((f) => f())],
    etapes: [[0, 0.13, 'Bras calé entre le bras externe et le thorax du praticien, abduction de 30 à 45°. Commissure interne dans le creux axillaire, les pouces se rejoignent en avant.'], [0.13, 0.31, 'Traction vers les pieds avec le corps, sans dépasser la barrière motrice.'], [0.31, 0.62, 'Garder la traction et décrire des cercles vers le dedans.'], [0.62, 1, 'Puis vers le dehors, avant de relâcher la traction.']],
    maj(p) {
      const t = transfert(p, 0.1, 0.3, 0.9, 1), f = tours(p, 0.3, 0.61, 0.92, 1, 1), x = Math.sin(f), y = 1 - Math.cos(f);
      k.glisser([-0.002 * x, -0.009 * t, 0.003 * y]); balancer(pr, 0.03 * t, 0.012 * y, -0.05 * t); pr.thorax.rotation.y = -0.08 * x; pr.g.updateMatrixWorld(true); bras(x, y); K.maj();
      opa(tire, t * (1 - 0.7 * phase(p, 0.29, 0.38))); opa(tourne, t * phase(p, 0.29, 0.38)); tourne.scale.x = p < 0.61 ? 1 : -1;
    } };
};
D['ep-gh-locomotive'] = (c) => {
  // praticien tourné vers les pieds ; main interne glissée sous l'épaule par le haut, main externe au poignet du patient, fléchi en col de cygne
  const k = equiperEpaule(installer(c, 'ep-gh-locomotive', 'dd', 0, 0.177, { x: -0.86, z: 0.56, face: 1.65, penche: 0.45, fente: 0.8 }), 'D'), { P, pr, ep } = k, K = osEpaule(k, 'D');
  reposJambes(P, 'dd');
  const bras = (f) => { const h = (1 - Math.cos(f)) / 2; plierBras(P, 'D', vec(-0.2 * Math.sin(f), 0.24 - 0.44 * h, 1).normalize(), { rot: 0, coude: 90, pron: -8, poignet: 38 }); };
  bras(0); P.mainD.poser('repos', 1); k.peau = null; c.scene.updateMatrixWorld(true);
  tenir(k, 'G', k.tete, peau(k, P.thorax, [-0.15, 0.3, -0.03], [0, 0.25, -1]), [0.9, -0.1, 0.2], { pose: 'appui', paume: vec(0.15, 0.95, -0.1), coude: [0.3, 0.8, 0.3] });
  const dans = (x, y, z) => vec(x, y, z).transformDirection(P.coudeD.matrixWorld.clone().invert()).toArray();
  tenir(k, 'D', P.coudeD, peau(k, P.coudeD, [0, -0.232, 0], dans(-0.3, 0, 1)), [0.93, 0.3, 0.1], { pose: 'enveloppe', paume: vec(0.25, 0, -0.97), coude: [0.3, 0.9, 0.3] });
  k.regard(k.tete); fenetre(P, c.ancre(k.tete, [0.012, -0.005, 0]), 0.105, 0.32); teinter(K.scapula, M.osFixe); teinter(K.humerus, M.osMob);
  const monte = fl(k.tete, [[0.05, 0.05, 0.06], [0.05, 0.05, 0.15]], { r: 0.0045 }), descend = fl(c.scene, [[-0.43, 1.03, 0.66], [-0.43, 0.92, 0.66]], { r: 0.0045 });
  return { cam: [0.4, 1.95, -0.3], cible: [-0.54, 1.05, 0.37], detail: [-0.51, 0.97, 0.36], cycle: 4600,
    liens: () => [dansBoite(monde(pr.racine), c.scene, [-0.86, 0.9, 0.57], [0.08, 1, 0.08])],
    etapes: [[0, 0.19, 'Épaule à 90° d’abduction, coude à 90°. Main interne sous l’épaule, main externe au poignet, en col de cygne.'], [0.19, 0.58, 'Circumduction externe : quand le coude descend vers le sol, la main interne soulève l’épaule vers le plafond.'], [0.58, 1, 'Le coude remonte pendant que l’épaule redescend : mouvement de bielle.']],
    maj(p) {
      const f = PI2 * arcTemps(p, 0.1, 1), h = (1 - Math.cos(f)) / 2;
      k.glisser([0, 0, 0.016 * h], [0, 0, 0.006 * h]); bras(f); pr.thorax.rotation.x = pr.x0 - 0.04 * Math.sin(f); K.maj(); opa(monte, 0.12 + 0.88 * h); opa(descend, 0.12 + 0.88 * h);
    } };
};
D['ep-sc-clavicule'] = (c) => {
  // main du patient sur l'épaule interne (droite) du praticien, qui la maintient ; pulpes de sa main interne derrière la clavicule
  const k = equiperEpaule(installer(c, 'ep-sc-clavicule', 'dd', 0, 0.177, { x: -0.52, z: 0.62, face: -2.9, penche: 0.35, fente: 0.6, avant: 'D', sol: 0.06 }), 'D'), { P, pr, ep } = k, K = osEpaule(k, 'D');
  reposJambes(P, 'dd');
  // paume contre le devant de l'épaule, doigts repliés par-dessus ; coude presque tendu, tourné vers le dehors et les pieds
  const epaulePr = () => pr.thorax.localToWorld(vec(-0.142, 0.318, 0.106)), bras = () => {
    pr.g.updateMatrixWorld(true); brasVers(P, 'D', epaulePr(), { rot: -78, pron: -84, poignet: 24 }); };
  bras(); P.mainD.poser('berceau', 1.15, [14, -10, 8, 8]); k.peau = null; c.scene.updateMatrixWorld(true);
  const clav = c.ancre(P.thorax, [0, 0, 0]), fosse = peau(k, P.thorax, [-0.088, 0.33, 0.012], [0, 0.85, 0.5]);
  tenir(k, 'D', clav, fosse, [-0.93, -0.25, 0.1], { partie: 'indexBout', pose: 'berceau', plie: 1.2, paume: vec(0.35, -0.9, 0), coude: [0.4, 0.9, 0.2] });
  const dans = (x, y, z) => vec(x, y, z).transformDirection(P.coudeD.matrixWorld.clone().invert()).toArray();
  tenir(k, 'G', P.coudeD, peau(k, P.coudeD, [0, -0.225, 0], dans(-1, 0, 0.1)), [0.1, 0.5, 0.86], { pose: 'enveloppe', paume: vec(0.98, 0, -0.1), coude: [0.5, 0.9, 0.1] });
  const pulpes = [1, 2].map((i) => surPeau(k, 'D', i, clav, P.thorax.worldToLocal(clav.localToWorld(vec(-0.088 + 0.018 * i, 0.33, 0.014))).toArray(), [0, 0.85, 0.5], [0.012, 0.01, 0.006]));
  k.regard(clav); fenetre(P, c.ancre(P.thorax, [-0.09, 0.33, 0.02]), 0.11, 0.32); teinter(K.clavicule, M.osMob); teinter(K.sternum, M.osFixe);
  const leve = fl(P.thorax, [[-0.1, 0.33, 0.1], [-0.1, 0.33, 0.2]], { r: 0.0045 }), tourne = fl(P.thorax, arc([-0.1, 0.31, 0.16], 0.055, -140, 130, 'xy'), { r: 0.0038 });
  return { cam: [-0.9, 1.95, -0.8], cible: [-0.46, 1.18, 0.32], detail: [-0.5, 1.0, 0.27], cycle: 9700,
    liens: () => [dansBoite(monde(pr.racine), c.scene, [-0.52, 0.9, 0.62], [0.08, 1, 0.05]), [epaulePr(), monde(ep), 0.515]], liensMain: (cc) => (cc === 'D' ? pulpes.map((f) => f()) : []),
    etapes: [[0, 0.13, 'Main du patient sur l’épaule interne du praticien, maintenue par la main externe. Pulpes de la main interne derrière la clavicule.'], [0.13, 0.3, 'Se redresser : traction du bras vers le plafond, la main interne suit et soulève la clavicule.'], [0.3, 0.72, 'Garder la traction pendant les circumductions externes.'], [0.72, 1, 'Un peu de circumductions internes, puis retour.']],
    maj(p) {
      const t = transfert(p, 0.1, 0.28, 0.91, 1), f = tours(p, 0.28, 0.72, 0.94, 2, 1), a = p < 0.72 ? 1 : 0.58, x = a * Math.sin(f), y = a * (1 - Math.cos(f));
      k.glisser([0.002 * y, 0.008 * x, 0.022 * t + 0.003 * y], [0.002 * y, 0.008 * x, 0.02 * t + 0.003 * y]);
      pr.tronc.rotation.x = pr.t0 - 0.07 * t + 0.02 * x; pr.thorax.rotation.y = -0.05 * y; bras(); K.maj();
      clav.position.set(0.001 * y, 0.004 * x, 0.012 * t); opa(leve, t * (1 - 0.6 * phase(p, 0.27, 0.36))); opa(tourne, t * phase(p, 0.27, 0.36)); tourne.scale.x = p < 0.72 ? 1 : -1;
    } };
};
// procubitus : même installation et même main externe que les mobilisations du dos par le bras
const ventreEpaule = (c, id, x, z, place) => { const k = installer(c, id, 'pv', x, z, place); reposJambes(k.P, 'pv'); return k; };
D['e1-gh-pv'] = (c) => {
  const k = parLeBras(c, 'e1-gh-pv', { sol: ventreEpaule }), { P, pr } = k, K = osEpaule(k, 'G');
  // main interne au ras de l'autre, avant-bras à plat sur l'omoplate : point fixe
  tenir(k, 'D', P.thorax, peau(k, P.thorax, [0.118, 0.29, -0.03], [0, 0, -1]), [-0.95, 0, 0.3], { pose: 'appui', paume: vec(0, -1, 0), coude: [0.5, 0.9, 0.3] });
  const avb = P.thorax.worldToLocal(peau(k, P.thorax, [0.1, 0.09, -0.03], [0, 0, -1]).point.clone());
  k.regard(k.tete); fenetre(P, c.ancre(k.tete, [-0.012, -0.005, 0]), 0.11, 0.32); teinter(K.scapula, M.osFixe); teinter(K.humerus, M.osMob);
  const tire = fl(P.thorax, [[0.27, 0.4, -0.05], [0.4, 0.4, -0.05]], { r: 0.0045 });
  return { cam: [-0.95, 1.95, -0.65], cible: [-0.35, 1, 0.25], detail: [-0.42, 0.98, 0.28], cycle: 8200, liens: () => [...k.plaque(), coudeDans(k, 'D', P.thorax, [0.105, 0.03, avb.z - 0.037], [0.03, 0.05, 0.008])], liensMain: (cc) => (cc === 'G' ? k.liensG() : []),
    etapes: [[0, 0.14, 'Bras à 90° d’abduction dans le plan de la table, avant-bras pendant. Main externe sur la tête humérale, avant-bras en berceau sous le bras.'], [0.14, 0.31, 'Traction vers le dehors, sans dépasser la barrière motrice gléno-humérale.'], [0.31, 0.88, 'Avec le corps, circumductions internes du bras. La main et l’avant-bras internes fixent la scapula.'], [0.88, 1, 'Relâcher la traction.']],
    maj(p) {
      const t = transfert(p, 0.1, 0.3, 0.9, 1), f = PI2 * 2 * arcTemps(p, 0.29, 0.94), x = Math.sin(f), y = 1 - Math.cos(f);
      k.placer([0.007 * t, 0.005 * x, -0.0025 * y], null, -0.13 * x); pr.tronc.rotation.x = pr.t0 - 0.03 * t - 0.015 * y; pr.thorax.rotation.y = 0.04 * x; K.maj(); opa(tire, t * (1 - phase(p, 0.27, 0.36))); opa(k.anneau, t * phase(p, 0.29, 0.38));
    } };
};
D['e1-scap-pv'] = (c) => {
  const k = parLeBras(c, 'e1-scap-pv', { sol: ventreEpaule }), { P, pr, scap } = k, K = osEpaule(k, 'G'), V = osDorsaux(k, sousScapula);
  // main interne à plat sur la scapula : talon à l'angle inférieur, pouce au bord axillaire, auriculaire au bord spinal ; coude levé
  const main = c.ancre(scap, [0, 0, 0]);
  tenir(k, 'D', main, peau(k, P.thorax, [0.092, 0.215, -0.03], [0, 0, -1]), [-0.98, 0, -0.18], { pose: 'plat', paume: vec(0, -1, 0), coude: [1, -0.4, 0.2] });
  k.regard(scap); fenetre(P, c.ancre(scap, [0, 0, 0]), 0.14, 0.32); teinter(K.scapula, M.osMob); V.forEach((g) => { if (g) teinter(g, M.osFixe); }); V.cotes.forEach((g) => { if (g) teinter(g, M.osFixe); });
  const tire = fl(P.thorax, [[0.27, 0.4, -0.05], [0.4, 0.4, -0.05]], { r: 0.0045 }), cercleS = fl(scap, arc([0, 0, -0.1], 0.07, -60, 220, 'xy'), { r: 0.0038 });
  return { cam: [-0.95, 1.95, -0.65], cible: [-0.3, 1, 0.2], detail: [-0.36, 0.98, 0.2], cycle: 8200, liens: k.plaque, liensMain: (cc) => (cc === 'G' ? k.liensG() : []),
    etapes: [[0, 0.14, 'Même installation. Main interne à plat sur la scapula : talon à l’angle inférieur, pouce au bord axillaire, coude levé.'], [0.14, 0.31, 'Traction vers le dehors jusqu’à engager la scapula.'], [0.31, 0.62, 'Avec le corps, circumductions internes du bras : la main accompagne la scapula qui glisse sur le thorax.'], [0.62, 1, 'Sans s’arrêter, la main se déplace le long du bord interne de l’omoplate.']],
    maj(p) {
      const t = transfert(p, 0.1, 0.3, 0.9, 1), f = PI2 * 2 * arcTemps(p, 0.29, 0.94), x = Math.sin(f), y = 1 - Math.cos(f), g = 0.014 * t + 0.005 * y, longe = transfert(p, 0.54, 0.71, 0.85, 1);
      k.placer([g, 0.012 * x, -0.003 * y], [g, 0.014 * x, 0.004 * t, 0.1 * x], -0.1 * x); main.position.set(-0.024 * longe, 0.02 * longe, 0);
      pr.tronc.rotation.x = pr.t0 - 0.03 * t - 0.015 * y; pr.thorax.rotation.y = 0.04 * x; K.maj(); opa(tire, t * (1 - phase(p, 0.27, 0.36))); opa(cercleS, t * phase(p, 0.29, 0.38));
    } };
};
D['e1-scap-dl'] = (c) => {
  // couché sur le côté, face au praticien dont le thorax appuie sur l'épaule : la scapula se décolle des côtes
  const k = equiperEpaule(installer(c, 'e1-scap-dl', 'dl', 0, 0.17, { x: -0.44, z: 0.52, face: -3.05, penche: 0.85, fente: 0.3, sol: 0.1 }), 'G'), { P, pr, ep, scap } = k, K = osEpaule(k, 'G'), V = osDorsaux(k, sousScapula);
  for (const [cc, y] of [['D', 0.02], ['G', -0.09]]) { membre(P, cc, vec(0.62, y, 0.78), vec(0.6, 0.0, -0.8)); pied(P, cc, vec(0.9, 0, 0.35), vec(-0.35, 0, 0.9)); }
  const bras = () => k.bras(vec(0.87, 0.45, 0.2), vec(0.75, -0.58, 0.3), vec(0.1, -0.45, -0.9), vec(0.75, -0.6, 0.2));
  bras(); P.mainG.poser('repos', 0.7); k.peau = null; c.scene.updateMatrixWorld(true);
  // main céphalique : pulpes sur la moitié haute du bord spinal ; main caudale passée sous le bras : moitié basse
  tenir(k, 'G', scap, peau(k, P.thorax, [0.058, 0.285, -0.03], [0, 0, -1]), [0.86, -0.4, -0.31], { partie: 'indexBout', pose: 'berceau', paume: vec(0.41, -0.12, 0.9), coude: [0.85, -0.1, 0.5] });
  tenir(k, 'D', scap, peau(k, P.thorax, [0.066, 0.195, -0.03], [0, 0, -1]), [-0.69, -0.71, 0.1], { partie: 'indexBout', pose: 'berceau', paume: vec(-0.28, -0.42, 0.87), coude: [0.3, 0.9, 0.7] });
  const bord = { G: [[0.055, 0.268], [0.055, 0.25]], D: [[0.071, 0.178], [0.075, 0.162]] }, pulpes = Object.fromEntries(Object.entries(bord).map(([cc, l]) => [cc, l.map(([x, y], i) => surPeau(k, cc, i + 1, scap, scap.worldToLocal(P.thorax.localToWorld(vec(x, y, -0.03))).toArray(), [0, 0, -1], [0.012, 0.014, 0.005]))]));
  k.regard(scap); fenetre(P, c.ancre(scap, [0, 0, 0]), 0.14, 0.32); teinter(K.scapula, M.osMob); V.forEach((g) => { if (g) teinter(g, M.osFixe); }); V.cotes.forEach((g) => { if (g) teinter(g, M.osFixe); });
  const vertical = fl(scap, [[-0.09, -0.09, -0.06], [-0.09, 0.09, -0.06]], { double: true }), lateral = fl(scap, [[-0.06, -0.125, -0.05], [0.07, -0.125, -0.05]], { double: true }), roue = fl(scap, arc([0, 0, -0.1], 0.125, 125, 265, 'xy'), { double: true });
  return { cam: [-0.55, 1.75, -1.1], cible: [-0.43, 1.02, 0.05], detail: [-0.45, 1.05, 0], cycle: 12000,
    liens: () => [[pr.thorax.localToWorld(vec(0, 0.2, 0.118)), P.thorax.localToWorld(vec(0.235, 0.3, 0)), 0.012], dansBoite(monde(pr.racine), c.scene, [-0.42, 0.9, 0.53], [0.1, 1, 0.035]), coudeDans(k, 'D', c.scene, [-0.26, 1.17, 0.4], [0.04, 0.03, 0.05])], liensMain: (cc) => pulpes[cc].map((f) => f()),
    etapes: [[0, 0.24, 'Pulpes des deux mains en crochet sur le bord spinal, thorax appuyé sur l’épaule. Élever puis abaisser la scapula.'], [0.24, 0.47, 'L’éloigner du rachis, puis la ramener.'], [0.47, 0.7, 'Sonnettes externe et interne.'], [0.7, 1, 'Terminer par des circumductions, en insistant sur les zones de tension.']],
    maj(p) {
      const f = PI2 * arcTemps(p, 0.7, 1), dy = 0.018 * S(arcTemps(p, 0, 0.24)) + 0.014 * Math.sin(f), dx = 0.014 * S(arcTemps(p, 0.24, 0.47)) + 0.007 * (1 - Math.cos(f)), a = 0.16 * S(arcTemps(p, 0.47, 0.7));
      k.glisser([dx - 0.028 * a, dy + 0.06 * a, 0], [dx, dy, -0.004 + 0.3 * dx]); scap.rotation.z = a; bras(); balancer(pr, -dy, 0); pr.thorax.rotation.z = -0.4 * dy; K.maj();
      opa(vertical, 1 - phase(p, 0.215, 0.25) + phase(p, 0.978, 1)); opa(lateral, transfert(p, 0.215, 0.25, 0.45, 0.485)); opa(roue, transfert(p, 0.45, 0.485, 0.978, 1));
    } };
};


// angle de vue mesuré : os, mains et flèches les plus visibles
for (const [id, scene] of Object.entries(D)) D[id] = (c) => { rang = 0; decalages = REGLAGES[id]?.fleches; return Object.assign(scene(c), REGLAGES[id]?.vue); };
return D;
}
