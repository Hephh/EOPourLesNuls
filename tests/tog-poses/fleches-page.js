/* Exécuté dans la page par regler.mjs. Place les flèches des scènes : chacune glisse de quelques centimètres pour ne traverser ni le patient, ni le praticien, ni la table, et rester
   visible depuis la vue de départ. Rend { cache : longueur dans un corps, en % ; decalages : { rang : [x, y, z] } dans le repère de la flèche }. chercher = false : mesure seule. */
window.__fleches = async (id, chercher) => {
  const el = document.createElement('div'); document.body.append(el); el.style.width = '300px';
  const v = await window.TOG_3D.monter(el, id, { reduit: true }); if (!v) return null;
  const { T, M } = window.__T, V = T.Vector3, q = new V(), n = new V(), b = new V(), t = new V(), CASE = 0.012, VUE = 0.03;
  const corps = [[], []], fl = [], P = [];
  v.scene.traverse((m) => {
    if (m.userData.corps && !m.userData.corps.prat) P.push(m.userData.corps);
    if (m.userData.rang !== undefined) fl.push(m);
    if (m.isMesh && m.geometry.index && (!m.frustumCulled || m.material === M.cheveux || m.material === M.cheveux2) && !m.userData.doublure && !m.material.transparent | m.userData.patient) corps[m.userData.patient ? 0 : 1].push(m);
  });
  // points d'une flèche : pourtour du trait, base et pointe des cônes, sans le décalage déjà réglé
  const flèches = fl.sort((a, c) => a.userData.rang - c.userData.rang).map((g) => {
    const [tube, ...cones] = g.children, { path, radius } = tube.geometry.parameters, pts = [];
    for (let i = 0; i <= 12; i++) {
      path.getPointAt(i / 12, q); path.getTangentAt(i / 12, t); n.set(...(Math.abs(t.y) < 0.8 ? [0, 1, 0] : [1, 0, 0])).cross(t).normalize(); b.crossVectors(t, n);
      for (let j = 0; j < 4; j++) pts.push(q.clone().addScaledVector(n, 1.6 * radius * Math.cos(j * Math.PI / 2)).addScaledVector(b, 1.6 * radius * Math.sin(j * Math.PI / 2)));
    }
    for (const c of cones) for (const p of [[0, 3.2, 0], [2.6, -3.2, 0], [-2.6, -3.2, 0], [0, -3.2, 2.6], [0, -3.2, -2.6]]) pts.push(new V(...p).multiplyScalar(radius).applyQuaternion(c.quaternion).add(c.position).sub(tube.position));
    return { g, rang: g.userData.rang, pts, actuel: tube.position.clone(), centre: path.getPointAt(0.5, new V()), long: path.getLength(), instants: [] };
  });
  if (!flèches.length) { el.remove(); return { cache: 0, decalages: {} }; }
  v.cam.updateMatrixWorld(true); const oeil = v.cam.getWorldPosition(new V()), proj = new T.Matrix4().multiplyMatrices(v.cam.projectionMatrix, v.cam.matrixWorldInverse);
  const cle = (x, y) => (Math.floor(x) + 2000) * 4001 + Math.floor(y) + 2000, ranger = (m, k, o) => { const l = m.get(k); if (l) l.push(o); else m.set(k, [o]); };
  for (let i = 0; i < 12; i++) {
    const p = (i + 0.35) / 12; v.p = p; v.maj(p); v.scene.updateMatrixWorld(true); v.bras.forEach((f) => f()); v.c.peaux.forEach((f) => f(0)); v.scene.updateMatrixWorld(true); P.forEach((c) => (c.suivis || []).forEach((f) => f()));
    const vues = flèches.filter((f) => { for (let g = f.g; g; g = g.parent) if (!g.visible) return false; return f.g.userData.mat.opacity > 0.3; });
    if (!vues.length) continue;
    const etat = { corps: [], ecran: new Map(), tris: [] };
    for (const liste of corps) {
      const tris = [], B = [new Map(), new Map(), new Map()];
      for (const m of liste) {
        const pos = m.geometry.attributes.position, W = new Map(); if (m.isSkinnedMesh) m.skeleton.update();
        for (const k of m.geometry.index.array) { let w = W.get(k); if (!w) { q.fromBufferAttribute(pos, k); if (m.isSkinnedMesh) m.applyBoneTransform(k, q); else q.applyMatrix4(m.matrixWorld); W.set(k, w = q.toArray()); } tris.push(w[0], w[1], w[2]); }
      }
      for (let o = 0; o < tris.length; o += 9) {
        for (let ax = 0; ax < 3; ax++) {
          const u = (ax + 1) % 3, w = (ax + 2) % 3, a0 = Math.min(tris[o + u], tris[o + 3 + u], tris[o + 6 + u]) / CASE, a1 = Math.max(tris[o + u], tris[o + 3 + u], tris[o + 6 + u]) / CASE, b0 = Math.min(tris[o + w], tris[o + 3 + w], tris[o + 6 + w]) / CASE, b1 = Math.max(tris[o + w], tris[o + 3 + w], tris[o + 6 + w]) / CASE;
          for (let a = Math.floor(a0); a <= a1; a++) for (let c = Math.floor(b0); c <= b1; c++) ranger(B[ax], cle(a, c), o);
        }
        const E = [0, 3, 6].map((d) => q.fromArray(tris, o + d).applyMatrix4(proj).toArray()); if (E.some((e) => e[2] > 1 || Math.abs(e[0]) > 3 || Math.abs(e[1]) > 3)) continue;
        for (let a = Math.floor(Math.min(E[0][0], E[1][0], E[2][0]) / VUE); a <= Math.max(E[0][0], E[1][0], E[2][0]) / VUE; a++) for (let c = Math.floor(Math.min(E[0][1], E[1][1], E[2][1]) / VUE); c <= Math.max(E[0][1], E[1][1], E[2][1]) / VUE; c++) ranger(etat.ecran, cle(a, c), etat.tris.length + o);
      }
      etat.corps.push([tris, B]); for (const x of tris) etat.tris.push(x);
    }
    for (const f of vues) f.instants.push({ etat, mat: f.g.matrixWorld.clone(), poids: f.g.userData.mat.opacity });
  }
  const dedans = ([tris, B], p) => {
    let voix = 0;
    for (let ax = 0; ax < 3; ax++) {
      const u = (ax + 1) % 3, w = (ax + 2) % 3, pu = p[u], pw = p[w]; let k = 0;
      for (const o of B[ax].get(cle(pu / CASE, pw / CASE)) || []) {
        const au = tris[o + u] - pu, aw = tris[o + w] - pw, bu = tris[o + 3 + u] - pu, bw = tris[o + 3 + w] - pw, cu = tris[o + 6 + u] - pu, cw = tris[o + 6 + w] - pw, e1 = au * bw - aw * bu, e2 = bu * cw - bw * cu, e3 = cu * aw - cw * au, S = e1 + e2 + e3;
        if (!S || (e1 > 0) !== (S > 0) || (e2 > 0) !== (S > 0) || (e3 > 0) !== (S > 0)) continue;
        if ((e2 * tris[o + ax] + e3 * tris[o + 3 + ax] + e1 * tris[o + 6 + ax]) / S > p[ax]) k += S > 0 ? 1 : -1;
      }
      if (k > 0) voix++;
    }
    return voix > 1;
  };
  const d = new V(), e1 = new V(), e2 = new V(), h = new V(), s = new V(), a = new V(), ecran = new V();
  const caché = ({ ecran: E, tris }, w) => {
    ecran.copy(w).applyMatrix4(proj); d.copy(w).sub(oeil); const dist = d.length();
    for (const o of E.get(cle(ecran.x / VUE, ecran.y / VUE)) || []) {
      a.fromArray(tris, o); e1.fromArray(tris, o + 3).sub(a); e2.fromArray(tris, o + 6).sub(a); h.crossVectors(d, e2); const det = e1.dot(h); if (Math.abs(det) < 1e-12) continue;
      s.copy(oeil).sub(a); const u = s.dot(h) / det; if (u < 0 || u > 1) continue; s.cross(e1); const r = d.dot(s) / det; if (r < 0 || u + r > 1) continue;
      const k = e2.dot(s) / det; if (k > 0.02 && k < 1 - 0.004 / dist) return true;
    }
    return false;
  };
  const w = new V(), mesure = (f, dec, vite) => {
    let dans = 0, hors = 0, poids = 0;
    for (const { etat, mat, poids: g } of f.instants) for (let i = 0; i < f.pts.length; i += vite ? 2 : 1) {
      w.copy(f.pts[i]).add(dec).applyMatrix4(mat); const p = w.toArray(); poids += g;
      if (etat.corps.some((c) => dedans(c, p)) || (w.y < 0.785 && w.y > 0.6 && Math.abs(w.x) < 0.93 && Math.abs(w.z) < 0.35)) dans += g; else if (caché(etat, w)) hors += g;
    }
    return poids ? [dans / poids, hors / poids] : [0, 0];
  };
  const decalages = {}; let cache = 0; const note = [];
  // deux flèches au même endroit (aller et retour du même geste) glissent ensemble
  const lots = []; for (const f of flèches) { const l = lots.find(([g]) => g.g.parent === f.g.parent && g.centre.distanceTo(f.centre) < 0.03 && Math.abs(g.long - f.long) < 0.2 * f.long); if (l) l.push(f); else lots.push([f]); }
  for (const lot of lots) {
    const cout = (dec, vite) => { const r = lot.map((f) => mesure(f, dec, vite)), m = [0, 1].map((i) => Math.max(...r.map((x) => x[i]))); return { c: 1.3 * m[0] + (m[0] > 0.02 ? 0.12 : 0) + 0.55 * m[1] + 2 * dec.length(), m }; };
    const zero = new V(); let mieux = lot[0].actuel.clone(), avant = cout(mieux), bilan = avant;
    if (chercher) {
      avant = bilan = cout(zero); mieux = zero;
      const dirs = []; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) dirs.push(new V(x, y, z).normalize());
      if (avant.c > 0.1) {
        let l = []; for (const D of dirs) for (const r of [0.02, 0.035, 0.05, 0.07, 0.09, 0.115, 0.14]) { const dec = D.clone().multiplyScalar(r); if (2 * r < avant.c) l.push([dec, cout(dec, true)]); }
        l = l.sort((x, y) => x[1].c - y[1].c).slice(0, 5).map(([dec]) => [dec, cout(dec)]).sort((x, y) => x[1].c - y[1].c);
        for (const pas of [0.012, 0.006]) for (const [dec] of l.slice(0, 2)) for (const D of dirs) { const x = dec.clone().addScaledVector(D, pas); l.push([x, cout(x)]); }
        l.sort((x, y) => x[1].c - y[1].c); if (l[0] && l[0][1].c < avant.c - 0.08) [mieux, bilan] = l[0];
      }
      if (mieux.length() > 0.001) for (const f of lot) decalages[f.rang] = mieux.toArray().map((x) => Math.round(x * 1000) / 1000);
    }
    cache = Math.max(cache, bilan.m[0]); note.push(`${lot.map((f) => f.rang)} : dedans ${avant.m.map((x) => Math.round(100 * x))} → ${bilan.m.map((x) => Math.round(100 * x))}, ${Math.round(1000 * mieux.length())} mm`);
  }
  el.dataset.jeton = 'x'; el.remove();
  return { cache: Math.round(100 * cache), decalages, note: note.join(' ; ') };
};
