/* Exécuté dans la page par regler.mjs. Mesure une scène à six instants du cycle, puis cherche (stratégie d'évolution) la place du praticien,
   l'orientation des mains, la position des coudes et la flexion de chaque doigt qui coûtent le moins : main à portée, amplitudes humaines,
   rien dans la peau du patient ni dans la table, pulpes au contact. Longueurs en mètres, angles en degrés. */
window.__regler = async (id, o) => {
  o = o || {};
  const el = document.createElement('div'); document.body.append(el); el.style.width = '300px';
  const v = await window.TOG_3D.monter(el, id, { reduit: true }); if (!v) return null;
  const { T, resoudre } = window.__T, V = T.Vector3;
  const c = v.c, prises = c.prises, pr = prises[0].pr, P0 = c.peaux, scene = v.scene, liens = v.def.liens;
  const pat = []; scene.traverse((m) => { if (m.isMesh && m.geometry.index && m.userData.patient) pat.push(m); });
  const TS = o.temps || [0.02, 0.18, 0.34, 0.5, 0.66, 0.84], img = [];
  // nuage de points de la peau, par instant
  const seau = 0.02, cle = (x, y, z) => ((Math.floor(x / seau) + 200) * 401 + Math.floor(y / seau) + 200) * 401 + Math.floor(z / seau) + 200;
  const ancres = () => prises.map((x) => x.spec.ancre.getWorldPosition(new V()));
  for (const t of TS) {
    v.p = t; v.maj(t); scene.updateMatrixWorld(true); P0.forEach((f) => f(0)); const A = ancres(), pts = [], nor = [], g = new Map();
    const a = new V(), b = new V(), d = new V(), n = new V(), q = new V();
    for (const m of pat) {
      const pos = m.geometry.attributes.position, idx = m.geometry.index.array; let W;
      if (m.isSkinnedMesh) { m.skeleton.update(); W = new Float32Array(pos.count * 3); for (const i of new Set(idx)) { m.applyBoneTransform(i, q.fromBufferAttribute(pos, i)); q.toArray(W, 3 * i); } } else W = pos.array;
      for (let i = 0; i < idx.length; i += 3) {
        a.fromArray(W, 3 * idx[i]); b.fromArray(W, 3 * idx[i + 1]).sub(a); d.fromArray(W, 3 * idx[i + 2]).sub(a); n.crossVectors(b, d); const S = n.length(); if (S < 1e-10) continue; n.divideScalar(S);
        const pres = A.some((x) => x.distanceTo(a) < 0.17), k = Math.max(1, Math.min(6, Math.ceil(Math.sqrt(S) / (pres ? 0.0055 : 0.02))));
        for (let u = 0; u < k; u++) for (let w = 0; w < k - u; w++) { q.copy(a).addScaledVector(b, (u + 0.33) / k).addScaledVector(d, (w + 0.33) / k); const j = pts.length / 3; pts.push(q.x, q.y, q.z); nor.push(n.x, n.y, n.z); const h = cle(q.x, q.y, q.z); if (!g.has(h)) g.set(h, []); g.get(h).push(j); }
      }
    }
    img.push({ t, pts, nor, g });
  }
  // distance signée à la peau : [distance le long de la normale, distance au point le plus proche]
  const sd = (I, x, y, z) => {
    let best = 1e9, bj = -1; const X = Math.floor(x / seau), Y = Math.floor(y / seau), Z = Math.floor(z / seau);
    for (let r = 0; r <= 3; r++) {
      if (r > 1 && best < ((r - 1) * seau) ** 2) break;
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) {
        if (Math.max(Math.abs(i), Math.abs(j), Math.abs(k)) !== r) continue; const l = I.g.get(((X + i + 200) * 401 + Y + j + 200) * 401 + Z + k + 200); if (!l) continue;
        for (const q of l) { const a = I.pts[3 * q] - x, b = I.pts[3 * q + 1] - y, c2 = I.pts[3 * q + 2] - z, e = a * a + b * b + c2 * c2; if (e < best) { best = e; bj = q; } }
      }
    }
    if (bj < 0) return 0.12; const s = (x - I.pts[3 * bj]) * I.nor[3 * bj] + (y - I.pts[3 * bj + 1]) * I.nor[3 * bj + 1] + (z - I.pts[3 * bj + 2]) * I.nor[3 * bj + 2]; const r = Math.sqrt(best); return s >= 0 ? r : -r;
  };
  const tableD = (x, y, z) => (o.sansTable ? 1 : Math.max(Math.abs(x - 0) - 0.925, Math.abs(z) - 0.345, y - 0.78, 0.7 - y));
  const place0 = v.c.reg0 || [pr.sol.x, pr.sol.z, new T.Euler().setFromQuaternion(pr.base, 'YXZ').y, pr.t0];
  const base = prises.map((x) => ({ s: x.spec, paume: new V(...x.spec.paume).normalize(), doigts: new V(...x.spec.doigts).normalize(), coude: x.spec.coude || [0.6, 0.5, 0.2], plie: [].concat(x.spec.plie ?? 1).length === 4 ? x.spec.plie : Array(4).fill(x.spec.plie ?? 1), pouce: x.spec.anglesPouce || o.pouces[x.spec.pose], dec: x.spec.ancre.position.toArray(), leve: x.spec.leve }));
  const NH = 17, dim = 4 + NH * prises.length, ech = [0.09, 0.09, 0.22, 0.06], bornes = [0.3, 0.3, 0.7, 0.2];
  for (let i = 0; i < prises.length; i++) { ech.push(0.22, 0.22, 0.22, 0.3, 0.3, 0.3, 0.006, 0.006, 0.006, 0.25, 0.25, 0.25, 0.25, 8, 10, 8, 10); }
  const q1 = new T.Quaternion(), e1 = new T.Euler(), M4 = new T.Matrix4();
  const applique = (x) => {
    pr.placer([place0[0] + x[0] * ech[0], place0[1] + x[1] * ech[1], place0[2] + x[2] * ech[2], Math.max(-0.05, Math.min(0.42, place0[3] + x[3] * ech[3]))]);
    prises.forEach((pz, i) => {
      const b = base[i], k = 4 + NH * i, y = (j) => x[k + j] * ech[k + j], s = pz.spec;
      const Z = b.paume, Y = b.doigts.clone().addScaledVector(Z, -b.doigts.dot(Z)).normalize().negate(), X = new V().crossVectors(Y, Z); q1.setFromRotationMatrix(M4.makeBasis(X, Y, Z)); q1.multiply(new T.Quaternion().setFromEuler(e1.set(y(0), y(1), y(2))));
      s.paume = new V(0, 0, 1).applyQuaternion(q1).toArray(); s.doigts = new V(0, -1, 0).applyQuaternion(q1).toArray();
      s.coude = b.coude.map((w, j) => Math.max(-0.4, Math.min(1.4, w + y(3 + j)))); s.ancre.position.set(b.dec[0] + y(6), b.dec[1] + y(7), b.dec[2] + y(8));
      s.plie = b.plie.map((w, j) => Math.max(0.05, Math.min(1.9, w + y(9 + j)))); const A = [[-8, 50], [-35, 50], [-4, 45], [-4, 55]]; s.anglesPouce = b.pouce.map((w, j) => Math.max(A[j][0], Math.min(A[j][1], w + y(13 + j))));
      pz.pr.bras[pz.cote].H.spec = null;
    });
  };
  const pos = (g) => { const m = g.matrixWorld.elements; return [m[12], m[13], m[14]]; }, loc = (g, x, y, z) => { const m = g.matrixWorld.elements; return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; };
  const PAUME = [[0, -0.03, 0.002, 0.015], [0.02, -0.055, 0.004, 0.014], [-0.02, -0.055, 0.004, 0.014], [0, -0.08, 0.002, 0.012], [0.027, -0.085, 0.002, 0.011], [-0.026, -0.082, 0.002, 0.011]];
  const PINCE = /gachette|pince/, MOINS = /talon|hypo|thenar|pouce/;
  const lim = (x, a, b) => (x < a ? a - x : x > b ? x - b : 0);
  const cout = (x, detail) => {
    applique(x); let C = 0; const R = detail ? { pen: 0, gap: [0, 0], port: 0, poignet: [0, 0], corps: 0, table: 0, lien: 0 } : null;
    const ajoute = (n, w) => { C += w; };
    for (const I of img) {
      v.maj(I.t); scene.updateMatrixWorld(true);
      const mains = [];
      prises.forEach((pz, i) => {
        resoudre(pr, pz.cote, pz.spec); const B = pr.bras[pz.cote], Hh = B.H; B.haut.updateMatrixWorld(true); B.bas.updateMatrixWorld(true); Hh.g.updateMatrixWorld(true);
        const ep = pos(B.epaule), co = pos(B.bas), po = pos(Hh.g);
        // portée : la main doit atteindre son point
        const but = pz.spec.ancre.getWorldPosition(new V()), eu = Hh.parties[pz.spec.partie || 'paume'].getWorldPosition(new V()), ecart = but.distanceTo(eu); C += 9000 * ecart * ecart; if (R) R.port = Math.max(R.port, ecart);
        const u = new V(co[0] - ep[0], co[1] - ep[1], co[2] - ep[2]).normalize(), w = new V(po[0] - co[0], po[1] - co[1], po[2] - co[2]).normalize(), qi = Hh.g.quaternion.clone().invert(), d = w.clone().applyQuaternion(qi), ts = pz.cote === 'D' ? -1 : 1, s = B.s;
        const flex = Math.atan2(-d.z, -d.y) * 57.3, rad = Math.atan2(-d.x * ts, -d.y) * 57.3; const lf = lim(flex, -52, 52), lr = lim(rad, -28, 18); C += 0.012 * (lf * lf + lr * lr);
        const xh = new V().crossVectors(u, w); let pron = 0; if (xh.lengthSq() > 0.01) { const z = xh.normalize().multiplyScalar(s), pa = new V(0, 0, 1).applyQuaternion(Hh.g.quaternion); pa.addScaledVector(w, -pa.dot(w)).normalize(); pron = Math.atan2(new V().crossVectors(z, pa).dot(w), z.dot(pa)) * 57.3; const l = lim(pron, -78, 78); C += 0.008 * l * l; }
        // rotation de l'humérus dans le repère du thorax
        const tq = pr.thorax.getWorldQuaternion(new T.Quaternion()).invert(), ul = u.clone().applyQuaternion(tq), wl = w.clone().applyQuaternion(tq), sw = new T.Quaternion().setFromUnitVectors(new V(0, -1, 0), ul), av = new V(0, 0, 1).applyQuaternion(sw), wp = wl.addScaledVector(ul, -wl.dot(ul)); let rh = 0;
        if (wp.lengthSq() > 0.02) { wp.normalize(); rh = Math.atan2(new V().crossVectors(av, wp).dot(ul), av.dot(wp)) * 57.3 * (s < 0 ? 1 : -1); const l = Math.min(lim(rh, -90, 60), 100); C += 0.004 * l * l; }
        if (ul.z < -0.35) C += 30 * (ul.z + 0.35) ** 2; if (ul.x * s < -0.4) C += 30 * (ul.x * s + 0.4) ** 2; if (ul.y > 0.1) C += 20 * (ul.y - 0.1) ** 2;
        if (R) { R.poignet[i] = Math.max(R.poignet[i], lim(flex, -60, 65) + lim(rad, -38, 25)); R.pron = Math.max(R.pron || 0, Math.abs(pron)); (R.rh ||= []).push(Math.round(rh)); }
        // points de la main
        const L = [], doigt = [];
        Hh.doigts.forEach((f, j) => { const r = [0.0095, 0.0095, 0.009, 0.0082][j]; const l = [0.045, 0.05, 0.047, 0.037][j]; L.push([...loc(f.ch[0], 0, -l * 0.55, 0), r, 0]); L.push([...pos(f.ch[1]), r, 0]); L.push([...pos(f.ch[2]), r * 0.95, 0.25]); const b2 = loc(f.ch[2], 0, -0.015, 0.0); L.push([...b2, r * 0.9, PINCE.test(pz.spec.pose) ? (j ? 0.02 : 2) : MOINS.test(pz.spec.partie) ? 0.3 : 1]); });
        const pc = Hh.pouce; L.push([...pos(pc.p1), 0.0105, 0]); L.push([...pos(pc.p2), 0.0098, 0.2]); L.push([...loc(pc.p2, 0, -0.02, 0), 0.0092, PINCE.test(pz.spec.pose) || pz.spec.partie === 'pouce' ? 2 : 0.6]);
        PAUME.forEach((q) => L.push([...loc(Hh.g, q[0], q[1], q[2]), q[3], pz.spec.partie === 'paume' || !pz.spec.partie ? 0.5 : 0.1]));
        for (const q of L) {
          const h = sd(I, q[0], q[1], q[2]) - q[3]; const pe = Math.max(0, -h - 0.0008); C += 26000 * pe * pe * (q[4] ? 1 : 1.3); if (R) { R.pen = Math.max(R.pen, pe); }
          if (q[4]) { const e = Math.min(Math.max(0, h - (b0(i))), 0.03); C += 700 * e * e * q[4]; if (R && q[4] >= 1) R.gap[i] = Math.max(R.gap[i], h); }
          const td = tableD(q[0], q[1], q[2]) - q[3] + 0.015; if (td < 0) { C += 9000 * td * td; if (R) R.table = Math.max(R.table, -td); }
        }
        // avant-bras et bras
        for (const [k, r] of [[0.12, 0.028], [0.35, 0.032], [0.6, 0.036], [0.85, 0.038]]) { const q = [0, 1, 2].map((j) => po[j] + (co[j] - po[j]) * k), h = sd(I, ...q) - r, td = tableD(...q) - r; if (h < 0) { C += 5000 * h * h; if (R) R.corps = Math.max(R.corps, -h); } if (td < 0) { C += 5000 * td * td; if (R) R.table = Math.max(R.table, -td); }
          const lt = pr.thorax.worldToLocal(new V(...q)), e = (lt.x / 0.2) ** 2 + (lt.z / 0.145) ** 2; if (lt.y > -0.15 && lt.y < 0.33 && e < 1) C += 30 * (1 - e) ** 2; }
        for (const k of [0.45, 0.8]) { const q = [0, 1, 2].map((j) => ep[j] + (co[j] - ep[j]) * k), h = sd(I, ...q) - 0.045; if (h < 0) { C += 5000 * h * h; if (R) R.corps = Math.max(R.corps, -h); } }
        mains.push(L); C += 6 * Math.max(0, new V(...co).y - ep[1] + 0.02) ** 2 * 100 * 0;
      });
      if (mains.length === 2) for (const a of mains[0]) for (const b of mains[1]) { const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), m = (a[3] + b[3]) * 0.88 - d; if (m > 0) C += 9000 * m * m; }
      // corps du praticien contre le patient et la table
      const T0 = pr.thorax, R0 = pr.racine, corpsP = [];
      for (const x of [-0.12, -0.05, 0.05, 0.12]) { for (const y of [0.02, 0.12, 0.22, 0.3]) corpsP.push([...loc(T0, x, y, 0.106 - 0.9 * x * x * 2), 0]); for (const y of [-0.04, 0.05, 0.14]) corpsP.push([...loc(R0, x, y, 0.105 - 0.9 * x * x * 2), 0]); }
      for (const y of [0.05, 0.15, 0.25]) for (const s of [-1, 1]) corpsP.push([...loc(T0, s * 0.165, y, 0), 0]);
      corpsP.push([...loc(pr.tete, 0, 0.1, 0.02), 0.1]);
      for (const cc of ['D', 'G']) { for (const y of [-0.12, -0.24, -0.36]) corpsP.push([...loc(pr['hanche' + cc], 0, y, 0), 0.075]); for (const y of [0, -0.13, -0.26]) corpsP.push([...loc(pr['genou' + cc], 0, y, 0), 0.055]); }
      for (const q of corpsP) { const h = sd(I, q[0], q[1], q[2]) - q[3]; if (h < 0) { C += 2600 * h * h * (o.contact || 1); if (R) R.corps = Math.max(R.corps, -h); } const td = tableD(q[0], q[1], q[2]) - q[3]; if (td < 0 && !o.assis) { C += 1500 * td * td; if (R) R.table = Math.max(R.table, -td); } }
      if (liens) for (const [a, b, d] of liens()) { const e = a.distanceTo(b) - d; C += 2500 * e * e; if (R) R.lien = Math.max(R.lien, Math.abs(e)); }
    }
    C /= img.length;
    for (let j = 0; j < dim; j++) { const k = j < 4 ? 0.12 : [0.16, 0.16, 0.16, 0.01, 0.01, 0.01, 0.1, 0.1, 0.1, 0.01, 0.01, 0.01, 0.01, 0.012, 0.012, 0.012, 0.012][(j - 4) % NH]; C += k * x[j] * x[j]; }
    if (R) { R.C = C; return R; }
    return C;
  };
  const b0 = (i) => (base[i].leve ? base[i].leve : 0);
  // sep-CMA-ES
  const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
  const cherche = (x0, sigma, vars, it, lam) => {
    const n = vars.length, mu = lam >> 1, w = Array.from({ length: mu }, (_, i) => Math.log(mu + 0.5) - Math.log(i + 1)), sw = w.reduce((a, b) => a + b); w.forEach((_, i) => { w[i] /= sw; }); const me = 1 / w.reduce((a, b) => a + b * b, 0);
    const cs = (me + 2) / (n + me + 5), ds = 1 + cs, cc = 4 / (n + 4), c1 = Math.min(0.5, 2 / ((n + 1.3) ** 2 + me) * (n + 2) / 3), cm = Math.min(1 - c1, 2 * (me - 2 + 1 / me) / ((n + 2) ** 2 + me) * (n + 2) / 3), chi = Math.sqrt(n) * (1 - 1 / (4 * n));
    let m = vars.map((j) => x0[j]), D = Array(n).fill(1), ps = Array(n).fill(0), pc = Array(n).fill(0), best = [cout(x0), x0.slice()];
    for (let g = 0; g < it; g++) {
      const pop = []; for (let k = 0; k < lam; k++) { const z = D.map(gauss), y = z.map((a, i) => a * Math.sqrt(D[i])), x = x0.slice(); vars.forEach((j, i) => { x[j] = m[i] + sigma * y[i]; }); pop.push([cout(x), y, z, x]); }
      pop.sort((a, b) => a[0] - b[0]); if (pop[0][0] < best[0]) best = [pop[0][0], pop[0][3]];
      const yw = Array(n).fill(0), zw = Array(n).fill(0); for (let k = 0; k < mu; k++) for (let i = 0; i < n; i++) { yw[i] += w[k] * pop[k][1][i]; zw[i] += w[k] * pop[k][2][i]; }
      let no = 0; for (let i = 0; i < n; i++) { m[i] += sigma * yw[i]; ps[i] = (1 - cs) * ps[i] + Math.sqrt(cs * (2 - cs) * me) * zw[i]; pc[i] = (1 - cc) * pc[i] + Math.sqrt(cc * (2 - cc) * me) * yw[i]; no += ps[i] ** 2; }
      for (let i = 0; i < n; i++) { let r = 0; for (let k = 0; k < mu; k++) r += w[k] * pop[k][1][i] ** 2; D[i] = (1 - c1 - cm) * D[i] + c1 * pc[i] ** 2 + cm * r; }
      sigma *= Math.exp(cs / ds * (Math.sqrt(no) / chi - 1)); if (sigma > 2) sigma = 2;
    }
    return best;
  };
  const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i), t0 = performance.now();
  let x = Array(dim).fill(0); const avant = cout(x, true);
  if (o.mesurer) { el.dataset.jeton = 'x'; el.remove(); return { id, avant }; }
  const bras = [0, 1, 2, 3, ...prises.flatMap((_, i) => range(4 + NH * i, 4 + NH * i + 6))], k = o.effort || 1;
  let r = [1e9];
  for (let d = 0; d < (o.departs || 1); d++) { const y = x.slice(); if (d) bras.forEach((j) => { y[j] = 1.3 * gauss(); }); const q = cherche(y, 0.8, bras, Math.round(45 * k), 16); if (q[0] < r[0]) r = q; }
  x = r[1];
  for (let i = 0; i < prises.length; i++) { r = cherche(x, 0.6, [...range(4 + NH * i, 4 + NH * i + 3), ...range(4 + NH * i + 6, 4 + NH * (i + 1))], Math.round(45 * k), 14); x = r[1]; }
  r = cherche(x, 0.3, range(0, dim), Math.round(70 * k), 20); x = r[1];
  const apres = cout(x, true), f = (l) => l.map((a) => Math.round(a * 1000) / 1000), reg = { place: f([pr.sol.x, pr.sol.z, new T.Euler().setFromQuaternion(pr.base, 'YXZ').y, pr.t0]) };
  prises.forEach((pz) => { const s = pz.spec; reg[pz.cote] = { paume: f(s.paume), doigts: f(s.doigts), coude: f(s.coude), plie: f(s.plie), anglesPouce: s.anglesPouce.map(Math.round), dec: s.ancre.position.toArray().map((a) => Math.round(a * 1e4) / 1e4) }; });
  el.dataset.jeton = 'x'; el.remove();
  return { id, reg, avant, apres, s: Math.round((performance.now() - t0) / 100) / 10 };
};
