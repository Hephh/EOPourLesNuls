/* Exécuté dans la page, sur 120 instants du cycle, retour au début compris.
   vitesse : plus grande vitesse d'une main, d'un coude, d'un appui ou de la tête du praticien (mm/s) ; élevée = membre qui saute d'une image à l'autre.
   torsion : bras vrillé, au patient comme au praticien (degrés entre l'axe du coude et sa place naturelle ; au-delà de 100, la peau s'étrangle sous l'épaule),
   et plus grand changement entre deux images (coude presque tendu dont l'axe se retourne). Absente si tout est normal. */
// torsion d'un bras (degrés, signés) : entre l'axe du coude et la place qu'il prend quand le bras se lève sans tourner sur lui-même
window.__torsion = (P, c) => {
  const { T } = window.__T, V = T.Vector3, ou = (o) => o.getWorldPosition(new V()), s = c === 'G' ? 1 : -1, B = P.bras?.[c], main = B ? B.H : P['main' + c];
  const a = ou(P['epaule' + c]), b = ou(B ? B.bas : P['coude' + c]), u = b.clone().sub(a).normalize(), w = ou(main.g).sub(b).normalize();
  const q = P.thorax.getWorldQuaternion(new T.Quaternion()), axe = new V(s * 0.657, -0.754, -0.009).normalize(), x = new V().crossVectors(u, w).normalize();
  const naturel = new V().crossVectors(axe, new V(0.5 * s, -0.48, 0.72)).normalize().applyQuaternion(q).applyQuaternion(new T.Quaternion().setFromUnitVectors(axe.clone().applyQuaternion(q), u));
  return Math.atan2(new V().crossVectors(naturel, x).dot(u), naturel.dot(x)) * 57.3;
};
window.__vitesse = async (id) => {
  const el = document.createElement('div'); document.body.append(el); el.style.width = '300px';
  const v = await window.TOG_3D.monter(el, id, { reduit: true }); if (!v) return null;
  const { T } = window.__T, V = T.Vector3, pr = v.c.prises[0].pr, N = 120, S = [], tors = {}, corps = [], ou = (o) => o.getWorldPosition(new V());
  v.scene.traverse((m) => { if (m.userData.corps) corps.push(m.userData.corps); });
  for (let i = 0; i <= N; i++) {
    v.p = (i % N) / N; v.maj(v.p); v.scene.updateMatrixWorld(true); v.bras.forEach((f) => f()); v.scene.updateMatrixWorld(true);
    S.push([...['D', 'G'].flatMap((c) => [ou(pr.bras[c].bas), ou(pr.bras[c].H.g)]), ...v.c.prises.map((p) => ou(p.spec.ancre)), ou(pr.tete)]);
    for (const P of corps) for (const c of ['G', 'D']) {
      const d = window.__torsion(P, c), r = tors[(P.prat ? 'praticien ' : 'patient ') + c] ||= { max: 0, saut: 0, d };
      const e = Math.abs(d - r.d); r.saut = Math.max(r.saut, Math.min(e, 360 - e)); r.max = Math.max(r.max, Math.abs(d)); r.d = d;
    }
  }
  let max = 0; for (let i = 1; i <= N; i++) S[i].forEach((a, j) => { max = Math.max(max, a.distanceTo(S[i - 1][j]) * N * 1e6 / v.cycle); });
  el.dataset.jeton = 'x'; el.remove();
  const torsion = Object.entries(tors).filter(([k, r]) => r.max > (k.startsWith('praticien') ? 135 : 100) || r.saut > 20).map(([k, r]) => `${k} ${Math.round(r.max)}° (${Math.round(r.saut)}° d'une image à l'autre)`).join(', ');
  return { vitesse: Math.round(max), ...(torsion && { torsion }) };
};
