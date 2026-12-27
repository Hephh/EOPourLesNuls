/* Exécuté dans la page : plus grande vitesse d'une main, d'un coude, d'un appui ou de la tête du praticien sur le cycle, retour au début compris (mm/s).
   Une valeur élevée = membre qui saute d'une image à l'autre. */
window.__vitesse = async (id) => {
  const el = document.createElement('div'); document.body.append(el); el.style.width = '300px';
  const v = await window.TOG_3D.monter(el, id, { reduit: true }); if (!v) return null;
  const V = window.__T.T.Vector3, pr = v.c.prises[0].pr, N = 120, S = [], ou = (o) => o.getWorldPosition(new V());
  for (let i = 0; i <= N; i++) {
    v.p = (i % N) / N; v.maj(v.p); v.scene.updateMatrixWorld(true); v.bras.forEach((f) => f()); v.scene.updateMatrixWorld(true);
    S.push([...['D', 'G'].flatMap((c) => [ou(pr.bras[c].bas), ou(pr.bras[c].H.g)]), ...v.c.prises.map((p) => ou(p.spec.ancre)), ou(pr.tete)]);
  }
  let max = 0; for (let i = 1; i <= N; i++) S[i].forEach((a, j) => { max = Math.max(max, a.distanceTo(S[i - 1][j]) * N * 1e6 / v.cycle); });
  el.dataset.jeton = 'x'; el.remove(); return Math.round(max);
};
