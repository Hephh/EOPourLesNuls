/* Exécuté dans la page par regler.mjs. Mesure une scène à six instants du cycle, puis cherche (stratégie d'évolution) la place du praticien,
   l'orientation des mains, la position des coudes et la flexion de chaque doigt qui coûtent le moins : main à portée, amplitudes humaines,
   rien dans la peau du patient ni dans la table, pulpes au contact. Longueurs en mètres, angles en degrés. */
window.__regler = async (id, o) => {
  o = o || {};
  const el = document.createElement('div'); document.body.append(el); el.style.width = '300px';
  const v = await window.TOG_3D.monter(el, id, { reduit: true }); if (!v) return null;
  const { T, resoudre } = window.__T, V = T.Vector3;
  const c = v.c, prises = c.prises, pr = prises[0].pr, P0 = c.peaux, scene = v.scene, liens = v.def.liens, liensMain = v.def.liensMain, fermete = v.def.contact || 2.5; // contact : poids du corps à corps
  const patients = []; scene.traverse((m) => { if (m.userData.corps && !m.userData.corps.prat) patients.push(m.userData.corps); });
  const membres = [pr.g, ...Object.values(pr.bras).flatMap((B) => [B.haut, B.bas, B.H.g])], duPraticien = (m) => { for (let q = m; q; q = q.parent) if (membres.includes(q)) return true; return false; };
  // corps du patient : peau du haut et du bas, short
  const pat = []; scene.traverse((m) => { if (m.isMesh && m.geometry.index && m.userData.patient) pat.push(m); });
  const TS = o.temps || v.def.instants || [0.02, 0.18, 0.34, 0.5, 0.66, 0.84], img = [];
  // nuage de points de la peau, par instant
  const seau = 0.02, cle = (x, y, z) => ((Math.floor(x / seau) + 200) * 401 + Math.floor(y / seau) + 200) * 401 + Math.floor(z / seau) + 200;
  /* Un point est-il dans le corps ? Traversées de la peau comptées avec leur sens sur trois demi-droites, à la majorité. Les plis de flexion (genou, coude, hanche)
     enferment de la peau à l'intérieur du corps : ces morceaux ne comptent pas comme une surface à toucher. */
  const casier = 0.012, trieur = (tris) => {
    const B = [new Map(), new Map(), new Map()], n = tris.length / 9;
    for (let ax = 0; ax < 3; ax++) { const u = (ax + 1) % 3, w = (ax + 2) % 3; for (let i = 0; i < n; i++) { const o = 9 * i, U = [tris[o + u], tris[o + 3 + u], tris[o + 6 + u]], W = [tris[o + w], tris[o + 3 + w], tris[o + 6 + w]]; const u1 = Math.floor(Math.max(...U) / casier), w1 = Math.floor(Math.max(...W) / casier); for (let a = Math.floor(Math.min(...U) / casier); a <= u1; a++) for (let b = Math.floor(Math.min(...W) / casier); b <= w1; b++) { const h = (a + 500) * 1009 + b + 500; if (!B[ax].has(h)) B[ax].set(h, []); B[ax].get(h).push(o); } } }
    return (x, y, z) => {
      const p = [x, y, z]; let voix = 0;
      for (let ax = 0; ax < 3; ax++) {
        const u = (ax + 1) % 3, w = (ax + 2) % 3, pu = p[u], pw = p[w], l = B[ax].get((Math.floor(pu / casier) + 500) * 1009 + Math.floor(pw / casier) + 500); let k = 0;
        if (l) for (const o of l) {
          const au = tris[o + u] - pu, aw = tris[o + w] - pw, bu = tris[o + 3 + u] - pu, bw = tris[o + 3 + w] - pw, cu = tris[o + 6 + u] - pu, cw = tris[o + 6 + w] - pw;
          const e1 = au * bw - aw * bu, e2 = bu * cw - bw * cu, e3 = cu * aw - cw * au, S = e1 + e2 + e3; if (!S || (e1 > 0) !== (S > 0) || (e2 > 0) !== (S > 0) || (e3 > 0) !== (S > 0)) continue;
          if ((e2 * tris[o + ax] + e3 * tris[o + 3 + ax] + e1 * tris[o + 6 + ax]) / S > p[ax]) k += S > 0 ? 1 : -1;
        }
        if (k > 0) voix++;
      }
      return voix > 1;
    };
  };
  const ancres = () => prises.map((x) => x.spec.ancre.getWorldPosition(new V()));
  for (const t of TS) {
    v.p = t; v.maj(t); scene.updateMatrixWorld(true); P0.forEach((f) => f(0)); const A = ancres(), pts = [], nor = [], g = new Map(), tris = [], brut = [];
    const a = new V(), b = new V(), d = new V(), n = new V(), q = new V();
    for (const m of pat) {
      const pos = m.geometry.attributes.position, idx = m.geometry.index.array; let W;
      if (m.isSkinnedMesh) { m.skeleton.update(); W = new Float32Array(pos.count * 3); for (const i of new Set(idx)) { m.applyBoneTransform(i, q.fromBufferAttribute(pos, i)); q.toArray(W, 3 * i); } } else { W = new Float32Array(pos.count * 3); for (let i = 0; i < pos.count; i++) q.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld).toArray(W, 3 * i); }
      for (let i = 0; i < idx.length; i += 3) {
        for (let j = 0; j < 3; j++) for (let q3 = 0; q3 < 3; q3++) tris.push(W[3 * idx[i + j] + q3]);
        a.fromArray(W, 3 * idx[i]); b.fromArray(W, 3 * idx[i + 1]).sub(a); d.fromArray(W, 3 * idx[i + 2]).sub(a); n.crossVectors(b, d); const S = n.length(); if (S < 1e-10) continue; n.divideScalar(S);
        const pres = A.some((x) => x.distanceTo(a) < 0.17), k = Math.max(1, Math.min(6, Math.ceil(Math.sqrt(S) / (pres ? 0.0055 : 0.02))));
        for (let u = 0; u < k; u++) for (let w = 0; w < k - u; w++) { q.copy(a).addScaledVector(b, (u + 0.33) / k).addScaledVector(d, (w + 0.33) / k); brut.push([q.x, q.y, q.z, n.x, n.y, n.z]); }
      }
    }
    const dedans = trieur(tris);
    for (const [x, y, z, nx, ny, nz] of brut) { if (dedans(x + 0.003 * nx, y + 0.003 * ny, z + 0.003 * nz)) continue; const h = cle(x, y, z); if (!g.has(h)) g.set(h, []); g.get(h).push(pts.length / 3); pts.push(x, y, z); nor.push(nx, ny, nz); }
    img.push({ t, pts, nor, g, dedans, A });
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
    if (bj < 0) return I.dedans(x, y, z) ? -0.07 : 0.12; const s = (x - I.pts[3 * bj]) * I.nor[3 * bj] + (y - I.pts[3 * bj + 1]) * I.nor[3 * bj + 1] + (z - I.pts[3 * bj + 2]) * I.nor[3 * bj + 2]; const r = Math.sqrt(best);
    // loin de la peau, la normale du point le plus proche ne dit plus de quel côté on est (pli de la fesse, entre les cuisses)
    return (r > 0.025 ? !I.dedans(x, y, z) : s >= 0) ? r : -r;
  };
  const tableD = (x, y, z) => (o.sansTable ? 1 : Math.max(Math.abs(x - (v.c.tableX || 0)) - 0.925, Math.abs(z) - 0.345, y - 0.78, 0.7 - y));
  // distance à la peau relevée une fois par petit cube : assez précise pour le tronc et les jambes du praticien
  const approche = (I, [x, y, z]) => { const m = I.memo ||= new Map(), A = Math.round(x / 0.006), B = Math.round(y / 0.006), C = Math.round(z / 0.006), h = ((A + 500) * 1009 + B + 500) * 1009 + C + 500; let d = m.get(h); if (d === undefined) m.set(h, d = sd(I, A * 0.006, B * 0.006, C * 0.006)); return d; };
  // autour de chaque main : grille de 4 mm remplie au besoin, lue par interpolation
  const PAS = 0.004, NB = 96, fin = (I, i, x, y, z) => {
    const G = (I.G ||= [])[i] ||= { o: I.A[i].toArray().map((w) => w - NB / 2 * PAS), d: new Float32Array(NB ** 3).fill(NaN) };
    let a = (x - G.o[0]) / PAS, b = (y - G.o[1]) / PAS, c2 = (z - G.o[2]) / PAS; const A = Math.floor(a), B = Math.floor(b), C = Math.floor(c2); if (A < 0 || B < 0 || C < 0 || A > NB - 2 || B > NB - 2 || C > NB - 2) return approche(I, [x, y, z]);
    a -= A; b -= B; c2 -= C; let s = 0;
    for (let n = 0; n < 8; n++) { const u = n & 1, w = n >> 1 & 1, t = n >> 2, k = ((A + u) * NB + B + w) * NB + C + t; let d = G.d[k]; if (d !== d) G.d[k] = d = sd(I, G.o[0] + (A + u) * PAS, G.o[1] + (B + w) * PAS, G.o[2] + (C + t) * PAS); s += d * (u ? a : 1 - a) * (w ? b : 1 - b) * (t ? c2 : 1 - c2); }
    return s;
  };
  // peau des mains du praticien : une centaine de points par main, dans le repère de la phalange ou de la paume qui les porte
  const chair = (() => {
    v.p = TS[0]; v.maj(TS[0]); scene.updateMatrixWorld(true); v.bras.forEach((f) => f()); P0.forEach((f) => f(0)); scene.updateMatrixWorld(true);
    let peauPr = null; scene.traverse((m) => { if (m.isMesh && !m.isSkinnedMesh && m.userData.patient === false) peauPr = m; }); if (!peauPr) return prises.map(() => []);
    const p = peauPr.geometry.attributes.position, a = new V(), d = new V(), vus = [...new Set(peauPr.geometry.index.array)];
    return prises.map(({ cote }) => {
      const B = pr.bras[cote], H = B.H, f = (o) => o.getWorldPosition(new V()), g = f(H.g), seg = [[B.bas, f(B.bas), g, 'avant-bras']];
      H.doigts.forEach((x, j) => { const n = ['index', 'majeur', 'annulaire', 'auriculaire'][j], q = [...x.ch.map(f), f(x.bout)]; seg.push([H.g, g, q[0], 'paume'], [x.ch[0], q[0], q[1], n], [x.ch[1], q[1], q[2], n], [x.ch[2], q[2], q[3], n]); });
      const t = [f(H.pouce.p1), f(H.pouce.p2), f(H.parties.pouce)]; seg.push([H.g, g, t[0], 'paume'], [H.pouce.p1, t[0], t[1], 'pouce'], [H.pouce.p2, t[1], t[2], 'pouce']);
      const l = [];
      for (const i of vus) {
        a.fromBufferAttribute(p, i); let m = 0.045, s = null; for (const x of seg) { d.copy(x[2]).sub(x[1]); const k = Math.max(0, Math.min(1, a.clone().sub(x[1]).dot(d) / d.lengthSq())), e = d.multiplyScalar(k).add(x[1]).distanceTo(a); if (e < m) { m = e; s = x; } }
        if (s && !(s[3] === 'avant-bras' && a.distanceTo(g) > 0.14)) { const w = a.clone(); l.push([s[0], ...s[0].worldToLocal(a.clone()).toArray(), s[3], w, 1e9]); }
      }
      const choix = []; let q = l[0]; while (q && choix.length < 130) { choix.push(q); let far = null; for (const x of l) { x[6] = Math.min(x[6], x[5].distanceToSquared(q[5])); if (!far || x[6] > far[6]) far = x; } q = far[6] > 0 ? far : null; }
      return choix.map((x) => x.slice(0, 5));
    });
  })();
  // corps du praticien : points relevés sur ses vêtements et sa tête, éloignés les uns des autres, dans le repère de l'os ou du volume qui les porte
  const tenue = (() => {
    const noms = new Map(Object.entries({ thorax: 'thorax', tronc: 'tronc', racine: 'bassin', tete: 'tête', hancheD: 'cuisse D', hancheG: 'cuisse G', genouD: 'jambe D', genouG: 'jambe G', chevilleD: 'pied D', chevilleG: 'pied G' }).map(([k, n]) => [pr[k], n])), l = [], a = new V(), choix = [];
    for (const c2 of ['D', 'G']) noms.set(pr.bras[c2].haut, 'manche ' + c2);
    v.p = TS[0]; v.maj(TS[0]); scene.updateMatrixWorld(true); v.bras.forEach((f) => f()); scene.updateMatrixWorld(true);
    const nomme = (g) => { for (let q = g; q; q = q.parent) if (noms.has(q)) return noms.get(q); return null; };
    scene.traverse((m) => {
      const peauPr = m.isSkinnedMesh && m.userData.patient === false, polo = m.userData.porteurs; if (!m.isMesh || !m.geometry.index || !m.visible || !(peauPr || polo || (duPraticien(m) && nomme(m)))) return;
      const p = m.geometry.attributes.position, ia = m.geometry.attributes.skinIndex, wa = m.geometry.attributes.skinWeight; if (peauPr) m.skeleton.update();
      for (const i of new Set(m.geometry.index.array)) {
        a.fromBufferAttribute(p, i); let os = m;
        if (peauPr) { let k = 0; for (let j = 1; j < 4; j++) if (wa.getComponent(i, j) > wa.getComponent(i, k)) k = j; os = m.skeleton.bones[ia.getComponent(i, k)]; m.applyBoneTransform(i, a); os.worldToLocal(a); }
        if (polo) { os = polo[i]; os.worldToLocal(a); }
        const w = os.localToWorld(a.clone()); l.push([os, a.x, a.y, a.z, nomme(os), 1, w, 1e9]);
      }
    });
    // un point tous les 9 cm sur tout le corps, tous les 3 cm environ là où le patient est proche
    const semer = (liste, nb, pas) => { let q = liste[0]; for (const x of liste) x[7] = 1e9; for (let n = 0; q && n < nb && q[7] > pas * pas; n++) { if (!q[8]) { q[8] = 1; choix.push(q); } let far = null; for (const x of liste) { x[7] = Math.min(x[7], x[6].distanceToSquared(q[6])); if (!far || x[7] > far[7]) far = x; } q = far; } };
    semer(l, 130, 0.05); semer(l.filter((x) => Math.min(...[img[0], img[3]].map((I) => approche(I, x[6].toArray()))) < 0.119), 320, 0.028);
    return choix.map((x) => x.slice(0, 6));
  })();
  /* nombre d'enroulement d'une surface autour d'un point, valable même si elle est ouverte (bras sous une manche). Triangles réunis par cubes de 4 cm :
     un cube éloigné compte comme un seul élément de surface, ce qui évite de reprendre toute la surface pour chaque point. */
  const enrouleur = (t) => {
    const g = new Map(); for (let i = 0; i < t.length; i += 9) { const h = [0, 1, 2].map((j) => Math.floor((t[i + j] + t[i + 3 + j] + t[i + 6 + j]) / 0.12)).join(); if (!g.has(h)) g.set(h, []); g.get(h).push(i); }
    const cubes = [...g.values()].map((l) => {
      const n = [0, 0, 0], c = [0, 0, 0]; let S = 0, r = 0;
      for (const i of l) { const u = [0, 1, 2].map((j) => t[i + 3 + j] - t[i + j]), w = [0, 1, 2].map((j) => t[i + 6 + j] - t[i + j]), v2 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], s = Math.hypot(...v2) + 1e-12; S += s; for (let j = 0; j < 3; j++) { n[j] += v2[j] / 2; c[j] += s * (t[i + j] + t[i + 3 + j] + t[i + 6 + j]) / 3; } }
      for (let j = 0; j < 3; j++) c[j] /= S; for (const i of l) for (let k = 0; k < 9; k += 3) r = Math.max(r, Math.hypot(t[i + k] - c[0], t[i + k + 1] - c[1], t[i + k + 2] - c[2]));
      return { l, n, c, loin: 9 * r * r };
    });
    return (x, y, z) => {
      let s = 0;
      for (const { l, n, c, loin } of cubes) {
        const X = c[0] - x, Y = c[1] - y, Z = c[2] - z, d2 = X * X + Y * Y + Z * Z; if (d2 > loin) { s += (n[0] * X + n[1] * Y + n[2] * Z) / (2 * d2 * Math.sqrt(d2)); continue; }
        for (const i of l) {
          const a = t[i] - x, b = t[i + 1] - y, c2 = t[i + 2] - z, d = t[i + 3] - x, e = t[i + 4] - y, f = t[i + 5] - z, g2 = t[i + 6] - x, h = t[i + 7] - y, k = t[i + 8] - z, m1 = Math.sqrt(a * a + b * b + c2 * c2), m2 = Math.sqrt(d * d + e * e + f * f), m3 = Math.sqrt(g2 * g2 + h * h + k * k);
          s += Math.atan2(a * (e * k - f * h) + b * (f * g2 - d * k) + c2 * (d * h - e * g2), m1 * m2 * m3 + (a * d + b * e + c2 * f) * m3 + (d * g2 + e * h + f * k) * m1 + (g2 * a + h * b + k * c2) * m2);
        }
      }
      return s / (2 * Math.PI);
    };
  };
  // l'inverse : une main, un pied ou un genou du patient dans le tronc ou les cuisses du praticien. Volumes relevés une fois, dans le repère du thorax et du bassin
  const volumes = o.mesurer ? [] : (() => {
    v.p = TS[0]; v.maj(TS[0]); scene.updateMatrixWorld(true); const tris = [], q = new V();
    scene.traverse((m) => {
      const peauPr = m.isSkinnedMesh && m.userData.patient === false; if (!m.isMesh || !m.geometry.index || !m.visible || !(peauPr || m.userData.porteurs || (duPraticien(m) && m.geometry.attributes.position.count > 200))) return;
      const p = m.geometry.attributes.position; if (peauPr) m.skeleton.update(); for (const i of m.geometry.index.array) { q.fromBufferAttribute(p, i); if (peauPr) m.applyBoneTransform(i, q); else q.applyMatrix4(m.matrixWorld); tris.push(q.x, q.y, q.z); }
    });
    return [[pr.thorax, [-0.24, 0.24], [-0.16, 0.62], [-0.2, 0.24]], [pr.racine, [-0.3, 0.3], [-0.95, 0.12], [-0.3, 0.5]], ...['D', 'G'].map((c2) => [pr.bras[c2].haut, [-0.08, 0.08], [-0.24, 0.07], [-0.08, 0.08]])].map(([os, X, Y, Z]) => {
      const inv = os.matrixWorld.clone().invert(), l = new Float32Array(tris.length), g = new Map(), P = 0.012, vox = new Map(), k = (a, b, c2) => ((a + 200) * 401 + b + 200) * 401 + c2 + 200;
      for (let i = 0; i < tris.length; i += 3) { q.fromArray(tris, i).applyMatrix4(inv).toArray(l, i); const h = k(...[0, 1, 2].map((j) => Math.floor(l[i + j] / 0.024))); if (!g.has(h)) g.set(h, []); g.get(h).push(i); }
      const dans = trieur(l), enroule = enrouleur(l);
      for (let a = Math.ceil(X[0] / P); a * P < X[1]; a++) for (let b = Math.ceil(Y[0] / P); b * P < Y[1]; b++) for (let c2 = Math.ceil(Z[0] / P); c2 * P < Z[1]; c2++) {
        const x = a * P, y = b * P, z = c2 * P; if (!dans(x, y, z)) continue; let d = 0.0049; const A = Math.floor(x / 0.024), B = Math.floor(y / 0.024), C = Math.floor(z / 0.024);
        for (let r = 0; r <= 2 && d > ((r - 1) * 0.024) ** 2; r++) for (let u = -r; u <= r; u++) for (let w = -r; w <= r; w++) for (let n = -r; n <= r; n++) { if (Math.max(Math.abs(u), Math.abs(w), Math.abs(n)) !== r) continue; for (const j of g.get(k(A + u, B + w, C + n)) || []) d = Math.min(d, (l[j] - x) ** 2 + (l[j + 1] - y) ** 2 + (l[j + 2] - z) ** 2); }
        if (d > 0.00014 && enroule(x, y, z) < 0.5) continue; // creux de l'aisselle, compté à tort comme plein
        vox.set(k(a, b, c2), Math.sqrt(d));
      }
      return [os, (x, y, z) => vox.get(k(Math.round(x / P), Math.round(y / P), Math.round(z / P))) || 0];
    });
  })();
  for (const I of img) {
    // peau du patient proche du praticien, un point tous les 2 cm
    v.p = I.t; v.maj(I.t); scene.updateMatrixWorld(true); const pres = new Set(), prat = tenue.map(([os, x, y, z]) => os.localToWorld(new V(x, y, z))); I.proches = [];
    for (let i = 0; i < I.pts.length; i += 3) { const x = I.pts[i], y = I.pts[i + 1], z = I.pts[i + 2], h = cle(x, y, z); if (pres.has(h)) continue; if (prat.some((w) => (w.x - x) ** 2 + (w.y - y) ** 2 + (w.z - z) ** 2 < 0.0225)) { pres.add(h); I.proches.push([x, y, z]); } }
  }
  const place0 = [pr.sol.x, pr.sol.z, new T.Euler().setFromQuaternion(pr.base, 'YXZ').y, pr.t0];
  const base = prises.map((x) => ({ s: x.spec, paume: new V(...(x.spec.paume || [0, 0, 1])).normalize(), doigts: new V(...(x.spec.doigts || [0, -1, 0])).normalize(), coude: x.spec.coude || [0.6, 0.5, 0.2], plie: [].concat(x.spec.plie ?? 1).length === 4 ? x.spec.plie : Array(4).fill(x.spec.plie ?? 1), pouce: x.spec.anglesPouce || o.pouces[x.spec.pose], dec: x.spec.ancre.position.toArray(), leve: x.spec.leve }));
  const NH = 17, dim = 4 + NH * prises.length, ech = [0.09, 0.09, 0.22, 0.06], bornes = [0.3, 0.3, 0.7, 0.2];
  for (let i = 0; i < prises.length; i++) { ech.push(0.22, 0.22, 0.22, 0.3, 0.3, 0.3, 0.006, 0.006, 0.006, 0.25, 0.25, 0.25, 0.25, 8, 10, 8, 10); }
  const q1 = new T.Quaternion(), e1 = new T.Euler(), M4 = new T.Matrix4();
  const applique = (x) => {
    pr.placer([place0[0] + x[0] * ech[0], place0[1] + x[1] * ech[1], place0[2] + x[2] * ech[2], Math.max(Math.min(-0.05, place0[3] - 0.08), Math.min(0.42, place0[3] + x[3] * ech[3]))]);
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
  const NOMS = [...['index', 'majeur', 'annulaire', 'auriculaire'].flatMap((d) => ['P1', 'IPP', 'IPD', 'bout'].map((x) => d + ' ' + x)), 'pouce MP', 'pouce IP', 'pouce bout', ...PAUME.map((_, i) => 'paume ' + i)];
  const PINCE = /gachette|pince/, MOINS = /talon|hypo|thenar|pouce/;
  const lim = (x, a, b) => (x < a ? a - x : x > b ? x - b : 0);
  // points de la main dans le monde : [x, y, z, rayon, poids du contact avec la peau]
  const pointsMain = (Hh, spec) => {
    const L = [];
    Hh.doigts.forEach((f, j) => { const r = [0.0095, 0.0095, 0.009, 0.0082][j]; const l = [0.045, 0.05, 0.047, 0.037][j]; L.push([...loc(f.ch[0], 0, -l * 0.55, 0), r, 0]); L.push([...pos(f.ch[1]), r, 0]); L.push([...pos(f.ch[2]), r * 0.95, 0.25]); const b2 = loc(f.ch[2], 0, -0.015, 0.0); L.push([...b2, r * 0.9, PINCE.test(spec.pose) ? (j ? 0.02 : 2) : MOINS.test(spec.partie) ? 0.3 : 1]); });
    const pc = Hh.pouce; L.push([...pos(pc.p1), 0.0105, 0]); L.push([...pos(pc.p2), 0.0098, 0.2]); L.push([...loc(pc.p2, 0, -0.02, 0), 0.0092, PINCE.test(spec.pose) || spec.partie === 'pouce' ? 2 : 0.6]);
    PAUME.forEach((q) => L.push([...loc(Hh.g, q[0], q[1], q[2]), q[3], spec.partie === 'paume' || !spec.partie ? 0.5 : 0.1]));
    return L;
  };
  // forme de la main : deux doigts voisins restent pliés à peu près pareil (l'index d'une pince est libre), le pouce et les pulpes n'entrent ni dans les doigts ni dans la paume
  const forme = (Hh, spec, L) => {
    const f = Hh.doigts.map((d) => -57.3 * d.ch.reduce((a, g) => a + g.rotation.x, 0)); let C = 0;
    for (let j = PINCE.test(spec.pose) ? 1 : 0; j < 3; j++) C += 0.003 * lim(f[j + 1] - f[j], -28, 28) ** 2;
    const touche = (a, b) => { const m = (a[3] + b[3]) * 0.88 - Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (m > 0) C += 6000 * m * m; };
    for (const a of [17, 18]) for (let b = 0; b < 16; b++) touche(L[a], L[b]);
    for (const a of [3, 7, 11, 15, 18]) for (let b = 19; b < 25; b++) if (a !== 18 || (b !== 20 && b !== 21)) touche(L[a], L[b]);
    return C;
  };
  const coutTotal = (x, detail) => {
    if (!o.mesurer) applique(x); let C = 0; const note = (quoi, h, t) => { if (h > 0.004) { const l = R.pires[quoi] ||= [0, 0]; if (h > l[0]) R.pires[quoi] = [h, t]; } }, R = detail ? { pires: {}, pen: 0, gap: [0, 0], port: 0, poignet: [0, 0], corps: 0, table: 0, lien: 0 } : null;
    const ajoute = (n, w) => { C += w; };
    for (const I of img) {
      v.maj(I.t); scene.updateMatrixWorld(true);
      const mains = [];
      prises.forEach((pz, i) => {
        resoudre(pr, pz.cote, pz.spec); const B = pr.bras[pz.cote], Hh = B.H; B.haut.updateMatrixWorld(true); B.bas.updateMatrixWorld(true); Hh.g.updateMatrixWorld(true);
        const ep = pos(B.epaule), co = pos(B.bas), po = pos(Hh.g);
        // portée : la main doit atteindre son point
        const but = pz.spec.ancre.getWorldPosition(new V()), eu = Hh.parties[pz.spec.partie || 'paume'].getWorldPosition(new V()), ecart = but.distanceTo(eu); C += 9000 * ecart * ecart; if (R) R.port = Math.max(R.port, ecart);
        // bras : amplitudes humaines et posture sans effort (bras-page.js)
        const s = B.s, u = new V(co[0] - ep[0], co[1] - ep[1], co[2] - ep[2]).normalize(), w = new V(po[0] - co[0], po[1] - co[1], po[2] - co[2]).normalize(), qt = pr.thorax.getWorldQuaternion(new T.Quaternion());
        const an = window.__angles(u, w, Hh.g.quaternion, qt, s), { flex, dev } = an, ul = u.clone().applyQuaternion(qt.invert()); C += window.__effort(an);
        if (ul.z < -0.35) C += 30 * (ul.z + 0.35) ** 2; if (ul.x * s < -0.4) C += 30 * (ul.x * s + 0.4) ** 2; if (ul.y > 0.1) C += 20 * (ul.y - 0.1) ** 2;
        if (R) { R.poignet[i] = Math.max(R.poignet[i], lim(flex, -60, 65) + lim(dev, -38, 25)); R.pron = Math.max(R.pron || 0, Math.abs(an.pron || 0)); R.effort = Math.max(R.effort || 0, window.__effort(an)); }
        // points de la main
        const L = pointsMain(Hh, pz.spec);
        for (const q of L) {
          const h = fin(I, i, q[0], q[1], q[2]) - q[3]; const pe = Math.max(0, -h - 0.0008); C += 26000 * pe * pe * (q[4] ? 1 : 1.3); if (R) { R.pen = Math.max(R.pen, pe); note(pz.cote + ' ' + NOMS[L.indexOf(q)], pe, I.t); }
          if (q[4]) { const e = Math.min(Math.max(0, h - (b0(i))), 0.03); C += 700 * e * e * q[4]; if (R && q[4] >= 1) R.gap[i] = Math.max(R.gap[i], h); }
          const td = tableD(q[0], q[1], q[2]) - q[3] + 0.015; if (td < 0) { C += 9000 * td * td; if (R) { R.table = Math.max(R.table, -td); note('table ' + pz.cote + ' ' + NOMS[L.indexOf(q)], -td, I.t); } }
        }
        for (const [os, x, y, z, nom] of chair[i]) { const q = loc(os, x, y, z), h = fin(I, i, ...q) + 0.003; if (h < 0) { C += 12000 * h * h; if (R) { R.pen = Math.max(R.pen, 0.003 - h); note(pz.cote + ' peau ' + nom, 0.003 - h, I.t); } } }
        // avant-bras et bras
        for (const [k, r] of [[0.12, 0.028], [0.35, 0.032], [0.6, 0.036], [0.85, 0.038]]) { const q = [0, 1, 2].map((j) => po[j] + (co[j] - po[j]) * k), h = fin(I, i, ...q) - r, td = tableD(...q) - r; if (h < 0) { C += 5000 * h * h; if (R) { R.corps = Math.max(R.corps, -h); note(pz.cote + ' avant-bras ' + k, -h, I.t); } } if (td < 0) { C += 5000 * td * td; if (R) { R.table = Math.max(R.table, -td); note('table ' + pz.cote + ' avant-bras', -td, I.t); } }
          const lt = pr.thorax.worldToLocal(new V(...q)), e = (lt.x / 0.2) ** 2 + (lt.z / 0.145) ** 2; if (lt.y > -0.15 && lt.y < 0.33 && e < 1) C += 30 * (1 - e) ** 2; }
        for (const k of [0.45, 0.8]) { const q = [0, 1, 2].map((j) => ep[j] + (co[j] - ep[j]) * k), h = sd(I, ...q) - 0.045; if (h < 0) { C += 5000 * h * h; if (R) { R.corps = Math.max(R.corps, -h); note(pz.cote + ' bras ' + k, -h, I.t); } } }
        mains.push(L); C += forme(Hh, pz.spec, L);
      });
      if (mains.length === 2) for (const a of mains[0]) for (const b of mains[1]) { const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), m = (a[3] + b[3]) * 0.88 - d; if (m > 0) C += 9000 * m * m; }
      // corps du praticien contre le patient et la table
      for (const [os, x, y, z, nom, poids] of tenue) { const q = loc(os, x, y, z), h = approche(I, q) + 0.003; if (h < 0) { C += 1500 * h * h * poids * fermete; if (R) { R.corps = Math.max(R.corps, -h); note('corps ' + nom, -h, I.t); } } const td = o.assis ? 1 : tableD(...q); if (td < 0) { C += 5000 * td * td; if (R) { R.table = Math.max(R.table, -td); note('table ' + nom, -td, I.t); } } }
      for (const [os, dans] of volumes) { const m = os.matrixWorld.clone().invert().elements; for (const [x, y, z] of I.proches) { const d = dans(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]); if (d) { C += 1500 * d * d * fermete; if (R) { R.corps = Math.max(R.corps, d); note('patient dans ' + (os === pr.thorax ? 'thorax' : os === pr.racine ? 'bassin' : 'manche'), d, I.t); } } } }
      for (const P of patients) for (const cc of ['D', 'G']) C += 0.01 * lim(Math.abs(window.__torsion(P, cc)), 0, 85) ** 2;
      for (const [a, b, d] of [...(liens ? liens() : []), ...(liensMain ? prises.flatMap((x) => liensMain(x.cote)) : [])]) { const e = a.distanceTo(b) - d; C += 2500 * e * e; if (R) R.lien = Math.max(R.lien, Math.abs(e)); }
    }
    C /= img.length;
    for (let j = 0; j < dim; j++) { const k = j < 4 ? 0.12 : [0.16, 0.16, 0.16, 0.01, 0.01, 0.01, 0.1, 0.1, 0.1, 0.01, 0.01, 0.01, 0.01, 0.012, 0.012, 0.012, 0.012][(j - 4) % NH]; C += k * x[j] * x[j]; }
    if (R) { R.C = C; return R; }
    return C;
  };
  const b0 = (i) => (base[i].leve ? base[i].leve : 0);
  // sep-CMA-ES
  const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
  const cherche = (x0, sigma, vars, it, lam, cout = coutTotal) => {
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
  /* Prise seule, sans le bras : orientations très différentes essayées autour du point de contact ; la meilleure devient le point de départ des autres recherches. */
  const prise = (i, departs) => {
    const { spec: s, cote } = prises[i], B = pr.bras[cote], Hh = B.H, k0 = 4 + NH * i, vars = [...range(k0, k0 + 3), ...range(k0 + 6, k0 + NH)], Y = new V(), W = new V(), q2 = new T.Quaternion(), un = new V(1, 1, 1);
    applique(Array(dim).fill(0));
    const vues = [img[0], img[2], img[4]].map((I) => { v.maj(I.t); scene.updateMatrixWorld(true); return { I, A: s.ancre.parent.matrixWorld.clone(), Q: s.ancre.parent.getWorldQuaternion(new T.Quaternion()), ep: new V(...pos(B.epaule)) }; });
    const seule = (x) => {
      applique(x); Hh.poser(s.pose || 'plat', s.plie, s.anglesPouce); Hh.spec = null; let C = 0;
      const Z = new V(...s.paume), D0 = new V(...s.doigts), y = D0.addScaledVector(Z, -D0.dot(Z)).normalize().negate(), ql = new T.Quaternion().setFromRotationMatrix(M4.makeBasis(new V().crossVectors(y, Z), y, Z));
      Hh.g.position.set(0, 0, 0); Hh.g.quaternion.identity(); Hh.g.updateMatrixWorld(true); const part = new V(...pos(Hh.parties[s.partie || 'paume']));
      for (const { I, A, Q, ep } of vues) {
        q2.copy(Q).multiply(ql); W.copy(s.ancre.position).applyMatrix4(A).sub(part.clone().applyQuaternion(q2)); Hh.g.position.copy(W); Hh.g.quaternion.copy(q2); Hh.g.updateMatrixWorld(true);
        const L = pointsMain(Hh, s); C += forme(Hh, s, L);
        for (const q of L) {
          const h = fin(I, i, q[0], q[1], q[2]) - q[3], pe = Math.max(0, -h - 0.0008); C += 26000 * pe * pe; if (q[4]) { const e = Math.min(Math.max(0, h - b0(i)), 0.03); C += 700 * e * e * q[4]; }
          const td = tableD(q[0], q[1], q[2]) - q[3] + 0.015; if (td < 0) C += 9000 * td * td;
        }
        for (const [os, x, y, z] of chair[i]) { const h = fin(I, i, ...loc(os, x, y, z)) + 0.003; if (h < 0) C += 12000 * h * h; }
        // avant-bras : dans le prolongement de la main, hors du corps, vers l'épaule
        Y.set(0, 1, 0).applyQuaternion(q2); for (const l of [0.07, 0.15, 0.23]) { const q = [W.x + l * Y.x, W.y + l * Y.y, W.z + l * Y.z], h = fin(I, i, ...q) - 0.03, td = tableD(...q) - 0.03; if (h < 0) C += 2000 * h * h; if (td < 0) C += 2000 * td * td; }
        const l = Math.max(0, Math.acos(Math.max(-1, Math.min(1, ep.clone().sub(W).normalize().dot(Y)))) - 1); C += 3 * l * l;
        if (liensMain) { v.maj(I.t); scene.updateMatrixWorld(true); Hh.g.position.copy(W); Hh.g.quaternion.copy(q2); Hh.g.updateMatrixWorld(true); for (const [a, b, d] of liensMain(cote)) { const e = a.distanceTo(b) - d; C += 4000 * e * e; } }
      }
      C /= vues.length; for (const j of vars) C += (j < k0 + 3 ? 0.04 : j < k0 + 9 ? 0.1 : 0.012) * x[j] * x[j];
      return C;
    };
    let r = [1e9];
    for (let d = 0; d < departs; d++) { const x0 = Array(dim).fill(0); if (d) for (let j = k0; j < k0 + 3; j++) x0[j] = 4 * gauss(); const q = cherche(x0, 0.7, vars, 34, 12, seule); if (q[0] < r[0]) r = q; }
    r = cherche(r[1], 0.3, vars, 60, 14, seule);
    applique(r[1]); Object.assign(base[i], { paume: new V(...s.paume), doigts: new V(...s.doigts), plie: s.plie.slice(), pouce: s.anglesPouce.slice(), dec: s.ancre.position.toArray() });
    return r[0];
  };
  /* Contrôle indépendant des réglages, sur les maillages affichés : chaque point de la peau et des vêtements du praticien est cherché dans le corps du patient,
     et chaque point du patient dans le tronc, le bassin et les membres du praticien. Profondeur la plus grande par région. */
  const maillages = () => {
    const R = {}, liste = [];
    scene.traverse((m) => { if (m.isMesh && m.geometry.index && m.userData.patient !== true && (m.userData.patient === false || m.userData.porteurs || duPraticien(m))) liste.push(m); });
    const note = (quoi, h, t, q) => { if (h > 0.003 && h > (R[quoi]?.[0] || 0)) R[quoi] = [h, t, q]; }, a = new V(), q = new V(), W = new V();
    for (const I of img) {
      v.p = I.t; v.maj(I.t); scene.updateMatrixWorld(true); v.bras.forEach((f) => f()); scene.updateMatrixWorld(true); P0.forEach((f) => f(0));
      const seg = [], S = (nom, A, B, r) => seg.push([nom, A.getWorldPosition(new V()), B.getWorldPosition(new V()), r]);
      for (const cc of ['D', 'G']) { const B = pr.bras[cc]; S('bras ' + cc, B.haut, B.bas, 0.05); S('avant-bras ' + cc, B.bas, B.H.g, 0.035); S('cuisse ' + cc, pr['hanche' + cc], pr['genou' + cc], 0.08); S('jambe ' + cc, pr['genou' + cc], pr['cheville' + cc], 0.05); S('pied ' + cc, pr['cheville' + cc], pr['orteils' + cc] || pr['cheville' + cc], 0.05); B.H.doigts.forEach((f, j) => S(['index', 'majeur', 'annulaire', 'auriculaire'][j] + ' ' + cc, f.ch[0], f.bout, 0.009)); S('pouce ' + cc, B.H.pouce.p1, B.H.parties.pouce, 0.01); S('paume ' + cc, B.H.g, B.H.parties.paume, 0.035); }
      S('tronc', pr.racine, pr.tete, 0.12); S('tête', pr.tete, pr.tete, 0.1);
      const region = (x, y, z) => { let m = 1e9, r = ''; W.set(x, y, z); for (const [nom, A, B, ray] of seg) { a.copy(B).sub(A); const l = a.lengthSq(), k = l ? Math.max(0, Math.min(1, q.copy(W).sub(A).dot(a) / l)) : 0, d = q.copy(A).addScaledVector(a, k).distanceTo(W) / ray; if (d < m) { m = d; r = nom; } } return r; };
      const tris = [];
      for (const m of liste) {
        const p = m.geometry.attributes.position, idx = m.geometry.index.array, X = new Float32Array(3 * p.count), vus = new Set(idx); if (m.isSkinnedMesh) m.skeleton.update();
        for (const i of vus) { q.fromBufferAttribute(p, i); if (m.isSkinnedMesh) m.applyBoneTransform(i, q); else q.applyMatrix4(m.matrixWorld); q.toArray(X, 3 * i); }
        for (const i of vus) { const x = X[3 * i], y = X[3 * i + 1], z = X[3 * i + 2]; if (I.dedans(x, y, z)) note(region(x, y, z), Math.abs(sd(I, x, y, z)), I.t, [x, y, z]); }
        if (m.geometry.attributes.position.count > 200) for (const i of idx) tris.push(X[3 * i], X[3 * i + 1], X[3 * i + 2]);
      }
      // patient dans le praticien : profondeur = distance au point du praticien le plus proche, comptée seulement pour les parties épaisses
      const dans = trieur(tris), enroule = enrouleur(tris), g = new Map(); for (let i = 0; i < tris.length; i += 3) { const h = cle(tris[i], tris[i + 1], tris[i + 2]); if (!g.has(h)) g.set(h, []); g.get(h).push(i); }
      for (let i = 0; i < I.pts.length; i += 6) {
        const x = I.pts[i], y = I.pts[i + 1], z = I.pts[i + 2]; if (!dans(x, y, z)) continue; let d = 1e9; const A = Math.floor(x / seau), B = Math.floor(y / seau), C = Math.floor(z / seau);
        for (let r = 0; r <= 3 && d > ((r - 1) * seau) ** 2; r++) for (let u = -r; u <= r; u++) for (let w = -r; w <= r; w++) for (let k = -r; k <= r; k++) { if (Math.max(Math.abs(u), Math.abs(w), Math.abs(k)) !== r) continue; for (const j of g.get(((A + u + 200) * 401 + B + w + 200) * 401 + C + k + 200) || []) d = Math.min(d, (tris[j] - x) ** 2 + (tris[j + 1] - y) ** 2 + (tris[j + 2] - z) ** 2); }
        d = Math.min(0.07, Math.sqrt(d)); const quoi = 'patient dans ' + region(x, y, z);
        if (d > Math.max(0.003, R[quoi]?.[0] || 0) && enroule(x, y, z) > 0.5) note(quoi, d, I.t, [x, y, z]);
      }
    }
    return R;
  };
  const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i), t0 = performance.now();
  let x = Array(dim).fill(0); const avant = coutTotal(x, true);
  if (o.mesurer) { const reel = maillages(); el.dataset.jeton = 'x'; el.remove(); return { id, avant, reel }; }
  const bras = [0, 1, 2, 3, ...prises.flatMap((_, i) => range(4 + NH * i, 4 + NH * i + 6))], k = o.effort || 1;
  if (o.prise) prises.forEach((_, i) => prise(i, o.prise));
  let r = [1e9];
  if (o.doigts) {
    for (let i = 0; i < prises.length; i++) { r = cherche(x, 0.8, range(4 + NH * i + 9, 4 + NH * (i + 1)), Math.round(45 * k), 12); x = r[1]; }
    r = cherche(x, 0.3, range(4, dim), Math.round(60 * k), 18); x = r[1];
  } else {
    for (let d = 0; d < (o.departs || 1); d++) { const y = x.slice(); if (d) bras.forEach((j) => { y[j] = 1.3 * gauss(); }); const q = cherche(y, 0.8, bras, Math.round(45 * k), 16); if (q[0] < r[0]) r = q; }
    x = r[1];
    for (let i = 0; i < prises.length; i++) { r = cherche(x, 0.6, [...range(4 + NH * i, 4 + NH * i + 3), ...range(4 + NH * i + 6, 4 + NH * (i + 1))], Math.round(45 * k), 14); x = r[1]; }
    r = cherche(x, 0.3, range(0, dim), Math.round(70 * k), 20); x = r[1];
  }
  const apres = coutTotal(x, true), f = (l) => l.map((a) => Math.round(a * 1000) / 1000), reg = { place: f([pr.sol.x, pr.sol.z, new T.Euler().setFromQuaternion(pr.base, 'YXZ').y, pr.t0]) };
  prises.forEach((pz) => { const s = pz.spec; reg[pz.cote] = { paume: f(s.paume), doigts: f(s.doigts), coude: f(s.coude), plie: f(s.plie), anglesPouce: s.anglesPouce.map(Math.round), dec: s.ancre.position.toArray().map((a) => Math.round(a * 1e4) / 1e4) }; });
  el.dataset.jeton = 'x'; el.remove();
  return { id, reg, avant, apres, s: Math.round((performance.now() - t0) / 100) / 10 };
};
