/* Exécuté dans la page par regler.mjs. Ce que montre vraiment la vue de départ : la scène est rendue avec puis sans l'élément mesuré, cheveux, vêtements et meubles compris.
   os : pixels visibles d'os mobilisé, d'étage travaillé ou de muscle, au moment le moins favorable (image de 420 × 303) ; 0 = caché, ou mal teinté.
   fleche : part visible, en %, de la flèche la plus cachée (un cercle passe forcément en partie derrière le membre qu'il entoure). */
window.__visible = async (id) => {
  const W = 420, H = 303, el = document.createElement('div'); el.style.width = W + 'px'; document.body.append(el);
  const v = await window.TOG_3D.monter(el, id, { reduit: true }); if (!v) return null;
  const { M, dessiner } = window.__T, actifs = new Set([M.osMob, M.actif, M.muscle]), fleches = [];
  v.l = v.canvas.width = W; v.h = v.canvas.height = H; v.cam.aspect = W / H; v.cam.updateProjectionMatrix();
  v.scene.traverse((m) => { if (m.userData.rang !== undefined) fleches.push(m); });
  const image = (t) => { v.p = t; dessiner(v); return v.ctx.getImageData(0, 0, W, H).data; };
  const sans = (l, t) => { l.forEach((m) => m.layers.set(31)); const i = image(t); l.forEach((m) => m.layers.set(0)); return i; };
  const ecart = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++; return n; };
  let os = Infinity, fleche = 1;
  for (const t of [0.1, 0.45, 0.8]) {
    const avec = image(t), l = []; v.scene.traverse((m) => { if (m.isMesh && m.visible && actifs.has(m.material)) l.push(m); });
    os = Math.min(os, ecart(avec, sans(l, t)));
  }
  for (const f of fleches) {
    const vue = Array.from({ length: 40 }, (_, i) => (i + 0.5) / 40).filter((t) => { v.maj(t); let ok = f.userData.mat.opacity >= 0.5; for (let g = f; g; g = g.parent) ok &&= g.visible; return ok; });
    const autres = fleches.filter((g) => g !== f).flatMap((g) => g.children), mat = f.userData.mat;
    if (!vue.length) continue;
    const t = vue[vue.length >> 1], fond = sans([...autres, ...f.children], t), telle = sans(autres, t);
    mat.depthTest = false; f.children.forEach((m) => { m.renderOrder = 99; }); const entiere = sans(autres, t); mat.depthTest = true; f.children.forEach((m) => { m.renderOrder = 3; });
    fleche = Math.min(fleche, ecart(telle, fond) / Math.max(1, ecart(entiere, fond)));
  }
  el.dataset.jeton = 'x'; el.remove();
  return { os, fleche: Math.round(100 * fleche) };
};
