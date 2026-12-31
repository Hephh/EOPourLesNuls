/* Exécuté dans la page par regler.mjs. Angles des bras au sens clinique, en degrés, pour le patient comme pour le praticien : épaule, coude, avant-bras, poignet.
   __angles(u, w, main, thorax, s) : u = direction du bras, w = direction de l'avant-bras (monde) ; main et thorax = leur orientation ; s = 1 à gauche, -1 à droite.
   coude : flexion ; elev : bras écarté du corps ; plan : -90 en arrière, 0 sur le côté, 90 devant, au-delà croisé devant le tronc ; rot : rotation de l'humérus (interne < 0 < externe) ;
   pron : pronation < 0 < supination ; flex : extension < 0 < flexion du poignet ; dev : inclinaison ulnaire < 0 < radiale. */
(() => {
  const D = 180 / Math.PI, lim = (x, a, b) => (x < a ? x - a : x > b ? x - b : 0);
  const entre = (t, x, j = 1) => { if (x <= t[0][0]) return t[0][j]; for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const a = t[i - 1], b = t[i]; return a[j] + (b[j] - a[j]) * (x - a[0]) / (b[0] - a[0]); } return t[t.length - 1][j]; };
  // élévation la plus grande selon le plan du mouvement
  const ELEV = [[-180, 25], [-135, 38], [-90, 60], [-65, 72], [-45, 92], [-30, 120], [-15, 165], [0, 180], [110, 180], [125, 140], [135, 115], [150, 65], [180, 35]];
  // rotation de l'humérus, comptée depuis le bras levé sans tourner sur lui-même : bornes selon l'élévation, puis le plan
  const ROT = [
    [0, [[-180, -95, 80], [180, -95, 80]]],
    [45, [[-90, -105, 65], [0, -90, 90], [45, -95, 85], [90, -105, 70], [135, -120, 50]]],
    [90, [[-45, -65, 100], [0, -80, 100], [45, -95, 85], [90, -118, 58], [130, -138, 25]]],
    [135, [[-45, -30, 135], [0, -40, 130], [45, -65, 110], [90, -95, 78], [130, -135, 40]]],
    [180, [[-45, 15, 215], [0, 30, 200], [45, -30, 135], [90, -115, 45], [130, -155, 5]]]
  ];
  const bornes = (elev, plan) => { const l = ROT.map(([t, r]) => [t, entre(r, plan, 1), entre(r, plan, 2)]); return [entre(l, elev, 1), entre(l, elev, 2)]; };
  window.__angles = (u, w, main, thorax, s) => {
    const { T } = window.__T, V = T.Vector3, inv = thorax.clone().invert(), a = u.clone().applyQuaternion(inv), b = w.clone().applyQuaternion(inv), r = {};
    r.coude = Math.acos(Math.max(-1, Math.min(1, a.dot(b)))) * D; r.elev = Math.acos(Math.max(-1, Math.min(1, -a.y))) * D; r.plan = Math.atan2(a.z, s * a.x) * D;
    // bras presque tendu : l'axe du coude, donc la rotation de l'humérus et celle de l'avant-bras, ne se lisent plus
    const x = new V().crossVectors(u, w), pli = x.length(); r.rot = r.pron = null;
    if (pli > 0.07) {
      const av = new V(0, 0, 1).applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0, -1, 0), a)), p = b.clone().addScaledVector(a, -b.dot(a)).normalize(); r.rot = -s * Math.atan2(new V().crossVectors(av, p).dot(a), av.dot(p)) * D;
      const z = x.normalize().multiplyScalar(s), pa = new V(0, 0, 1).applyQuaternion(main); pa.addScaledVector(w, -pa.dot(w)).normalize(); r.pron = -s * Math.atan2(new V().crossVectors(z, pa).dot(w), z.dot(pa)) * D;
    }
    const d = w.clone().applyQuaternion(main.clone().invert()); r.flex = Math.atan2(-d.z, -d.y) * D; r.dev = Math.atan2(-d.x * s, -d.y) * D;
    return r;
  };
  // au-delà des amplitudes humaines, en degrés
  window.__exces = (r) => {
    const e = { coude: lim(r.coude, 0, 145), pron: lim(r.pron || 0, -88, 88), flex: lim(r.flex, -78, 78), dev: lim(r.dev, -38, 25) }, [i, x] = bornes(r.elev, r.plan);
    e.elev = r.elev > 168 ? 0 : lim(r.elev, 0, entre(ELEV, r.plan)); if (e.elev) e.elev = Math.min(e.elev, Math.abs((r.plan > 0 ? 120 : -10) - r.plan) * Math.sin(r.elev / D));
    let q = r.rot ?? 0; if (r.elev > 100 && r.plan < 60 && q < i - 90) q += 360; e.rot = r.rot === null ? 0 : lim(q, i, x); if (Math.abs(e.rot) > 180) e.rot = 360 - Math.abs(e.rot); e.rot *= Math.min(1, 2 * Math.sin(Math.min(90, r.coude) / D));
    return e;
  };
  /* Un bras qui travaille reste près du corps, coude ouvert, poignet dans l'axe : [début, fin de la zone sans effort, coût par degré au carré], puis la même chose là où la posture se voit.
     Ajouté aux réglages du praticien : sans lui, la recherche garde un coude levé ou un poignet cassé dès que la main est bien posée. */
  const AISE = { coude: [0, 100, 0.004, 0, 122, 0.05], rot: [-72, 38, 0.003, -92, 55, 0.02], pron: [-68, 68, 0.005, -84, 84, 0.03], flex: [-48, 32, 0.006, -62, 45, 0.04], dev: [-20, 10, 0.009, -31, 19, 0.05] };
  const LEVE = [[-90, 30], [-45, 38], [0, 44], [30, 48], [60, 62], [110, 62], [140, 50], [180, 40]]; // bras levé sans effort : vers l'avant plus que sur le côté
  window.__effort = (r) => {
    const h = r.elev - entre(LEVE, r.plan); let C = 0.0028 * Math.max(0, h) ** 2 + 0.02 * Math.max(0, h - 24) ** 2; for (const k in AISE) if (r[k] !== null) { const [a, b, m, c, d, n] = AISE[k]; C += m * lim(r[k], a, b) ** 2 + n * lim(r[k], c, d) ** 2; }
    const [i, x] = bornes(r.elev, r.plan); C += 0.02 * lim(r.elev, 0, entre(ELEV, r.plan) - 12) ** 2; if (r.rot !== null) C += 0.02 * Math.min(100, Math.abs(lim(r.rot, i + 10, x - 10))) ** 2;
    return C;
  };
  const du = (P, c) => {
    const { T } = window.__T, ou = (o) => o.getWorldPosition(new T.Vector3()), B = P.bras?.[c], main = B ? B.H : P['main' + c], a = ou(P['epaule' + c]), b = ou(B ? B.bas : P['coude' + c]), p = ou(main.g);
    return window.__angles(b.clone().sub(a).normalize(), p.sub(b).normalize(), main.g.getWorldQuaternion(new T.Quaternion()), P.thorax.getWorldQuaternion(new T.Quaternion()), c === 'G' ? 1 : -1);
  };
  // bras du patient en l'air à côté de la table, sans main ni cuisse pour le tenir : cm au-delà du bord ; un bras qui pend ou que le praticien porte compte pour 0
  const enLair = (P, c, prats, x0) => {
    const { T } = window.__T, V = T.Vector3, ou = (o) => o.getWorldPosition(new V()), e = ou(P['epaule' + c]), b = ou(P['coude' + c]), p = ou(P['main' + c].g), d = Math.max(Math.abs(p.x - x0) - 0.925, Math.abs(p.z) - 0.345);
    if (d < 0.02 || p.y < 0.72 || b.y - p.y > 0.2) return 0;
    const porte = prats.some((pr) => ['G', 'D'].some((k) => { const cuisse = new T.Line3(ou(pr['hanche' + k]), ou(pr['genou' + k])); return [0, 0.25, 0.5, 0.75, 1].some((f) => { const m = b.clone().lerp(p, f); return cuisse.closestPointToPoint(m, true, new V()).distanceTo(m) < 0.155; }); }));
    const tenu = porte || prats.some((pr) => ['G', 'D'].some((k) => { const m = pr.bras[k].H.g.localToWorld(new V(0, -0.08, 0)); return [new T.Line3(e, b), new T.Line3(b, p), new T.Line3(p, P['main' + c].g.localToWorld(new V(0, -0.15, 0)))].some((l) => l.closestPointToPoint(m, true, new V()).distanceTo(m) < 0.12); }));
    return tenu ? 0 : Math.round(100 * d);
  };
  /* Les quatre bras sur tout le cycle : { 'praticien D': { max, min, exces: { angle: [degrés, instant] }, effort, vide } } */
  window.__bras = async (id, N = 60) => {
    const el = document.createElement('div'); document.body.append(el); el.style.width = '300px';
    const v = await window.TOG_3D.monter(el, id, { reduit: true }); if (!v) return null;
    const corps = [], R = {}; v.scene.traverse((m) => { if (m.userData.corps) corps.push(m.userData.corps); });
    for (let i = 0; i < N; i++) {
      v.p = i / N; v.maj(v.p); v.scene.updateMatrixWorld(true); v.bras.forEach((f) => f()); v.scene.updateMatrixWorld(true);
      for (const P of corps) for (const c of ['G', 'D']) {
        const a = du(P, c), e = window.__exces(a), r = R[(P.prat ? 'praticien ' : 'patient ') + c] ||= { max: {}, min: {}, exces: {} };
        for (const k in a) if (a[k] !== null) { r.max[k] = Math.max(r.max[k] ?? -1e9, a[k]); r.min[k] = Math.min(r.min[k] ?? 1e9, a[k]); }
        if (P.prat) r.effort = Math.max(r.effort || 0, window.__effort(a)); else r.vide = Math.max(r.vide || 0, enLair(P, c, corps.filter((x) => x.prat), v.c.tableX || 0));
        for (const k in e) if (Math.abs(e[k]) > 3 && Math.abs(e[k]) > Math.abs(r.exces[k]?.[0] || 0)) r.exces[k] = [Math.round(e[k]), Math.round(100 * v.p) / 100];
      }
    }
    el.dataset.jeton = 'x'; el.remove();
    return R;
  };
})();
