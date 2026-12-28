/* Exécuté dans la page par regler.mjs. Cherche l'angle de vue où les os mobiles, les deux mains et les flèches sont le plus visibles :
   la scène est peinte en couleurs de repérage (os en rouge, mains en vert et bleu, flèches en jaune) depuis 72 points de vue, à trois instants.
   Une flèche vue de bout coûte des points ; le cadre recule et se décale jusqu'à contenir les mains, la fenêtre et toutes les flèches du cycle. */
window.__cadrer = async (id) => {
  const el = document.createElement('div'); document.body.append(el); el.style.width = '300px';
  const v = await window.TOG_3D.monter(el, id, { reduit: true }); if (!v) return null;
  const { T, M, moteur } = window.__T, V = T.Vector3, scene = v.scene, c = v.c, R = moteur(), W = 176, H = 110, rt = new T.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4);
  const mat = (col, side) => new T.MeshBasicMaterial({ color: col, side: side ?? T.FrontSide, toneMapped: false }), noir = mat(0), rouge = mat(0xff0000), vert = mat(0x00ff00), vert2 = mat(0x0000ff), bleu = mat(0xffff00), chaud = new Set([M.osMob, M.actif, M.muscle, M.lig]);
  const pr0 = c.prises[0].pr; let foyer = null; const mains = c.prises.map((p) => p.pr.bras[p.cote].H.g), l = [];
  scene.traverse((m) => { if (m.userData.foyer) foyer = m.userData.foyer; });
  const fenetreMat = noir.clone(); fenetreMat.onBeforeCompile = (sh) => { sh.uniforms.foyer = foyer; sh.vertexShader = 'varying vec3 pf;\n' + sh.vertexShader.replace('#include <project_vertex>', 'pf=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>'); sh.fragmentShader = 'varying vec3 pf;uniform vec4 foyer;\n' + sh.fragmentShader.replace('void main() {', 'void main() { if(distance(pf,foyer.xyz)<foyer.w*.8) discard;'); };
  const hs = mains.map(() => ({ value: new V() })), peauP = noir.clone(); peauP.onBeforeCompile = (sh) => { hs.forEach((h, i) => { sh.uniforms['h' + i] = h; }); sh.vertexShader = 'varying vec3 pf;\n' + sh.vertexShader.replace('#include <project_vertex>', 'pf=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>'); sh.fragmentShader = 'varying vec3 pf;' + hs.map((_, i) => 'uniform vec3 h' + i + ';').join('') + '\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + hs.map((_, i) => 'if(distance(pf,h' + i + ')<.095) gl_FragColor=vec4(0.,' + (i ? '0.,1.' : '1.,0.') + ',1.);').join('')); };
  const froid = new Set([M.os, M.osFixe]);
  const releve = () => { l.length = 0; scene.traverse((m) => { if (!m.isMesh) { if (m.isLine || m.isSprite) l.push([m, null, null]); return; } l.push([m, m.material, m.userData.foyer ? fenetreMat : m.userData.patient === true ? noir : chaud.has(m.material) || froid.has(m.material) || fl.has(m) ? null : peauP]); }); };
  const fl = new Set(); scene.traverse((g) => { if (g.userData.mat && !g.isMesh) g.traverse((m) => m.isMesh && fl.add(m)); });
  const dir = (az, e) => new V(Math.cos(e) * Math.sin(az), Math.sin(e), Math.cos(e) * Math.cos(az));
  const temps = [0.2, 0.45, 0.75], pts = [], vues = []; v.cam.aspect = W / H; v.cam.updateProjectionMatrix();
  // cadre : fenêtre, mains et flèches
  const etats = temps.map((t) => { v.p = t; v.maj(t); scene.updateMatrixWorld(true); v.bras.forEach((f) => f()); scene.updateMatrixWorld(true); const f = foyer ? new V(foyer.value.x, foyer.value.y, foyer.value.z) : null; return { f, m: mains.map((g) => g.localToWorld(new V(0, -0.07, 0))), coudes: c.prises.map((p) => p.pr.bras[p.cote].bas.getWorldPosition(new V())) }; });
  const cible = new V(); let n = 0; for (const s of etats) { if (s.f) { cible.addScaledVector(s.f, 1.6); n += 1.6; } for (const m of s.m) { cible.add(m); n++; } } cible.divideScalar(n);
  let ext = 0; for (const s of etats) for (const q of [s.f, ...s.m]) if (q) ext = Math.max(ext, q.distanceTo(cible)); const r = Math.max(1.12, Math.min(1.75, 0.85 + 1.9 * ext)); cible.y += 0.03;
  // tracé des flèches au long du cycle : raccourci (vues de bout, elles ne disent plus rien) et cadre
  const traces = [...new Set([...fl].map((m) => m.parent))].map((g) => ({ g, l: [] }));
  for (const t of [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95]) {
    v.p = t; v.maj(t); scene.updateMatrixWorld(true); v.bras.forEach((f) => f()); scene.updateMatrixWorld(true);
    for (const { g, l: pas } of traces) { let vis = g.userData.mat.opacity > 0.3; for (let k = g; k; k = k.parent) vis &&= k.visible; if (!vis) continue; const m = g.children[0], pos = m.geometry.attributes.position, pts = []; for (let i = 0; i < pos.count; i += 4) pts.push(new V().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld)); pas.push(pts); }
  }
  const raccourci = (d) => Math.min(1, ...traces.flatMap(({ l: pas }) => pas.map((pts) => { const o = pts.reduce((a, w) => a.add(w), new V()).divideScalar(pts.length); let vrai = 0, vu = 0; for (const w of pts) { const x = w.clone().sub(o), z = x.dot(d); vrai = Math.max(vrai, x.length()); vu = Math.max(vu, Math.sqrt(Math.max(0, x.lengthSq() - z * z))); } return vu / vrai; })));
  const res = [];
  for (const t of temps) {
    v.p = t; v.maj(t); scene.updateMatrixWorld(true); v.bras.forEach((f) => f());
    scene.updateMatrixWorld(true); releve(); mains.forEach((g, i) => g.localToWorld(hs[i].value.set(0, -0.075, 0)));
    const vis = l.map(([m]) => m.visible); l.forEach(([m, a, b]) => { if (!a) { m.visible = false; return; } m.material = b || (fl.has(m) ? bleu : chaud.has(a) ? rouge : noir); if (fl.has(m) && a.opacity < 0.3) m.visible = false; if (m.userData.doublure) m.visible = false; });
    let k = 0;
    for (let az = 0; az < 360; az += 20) for (const e of [18, 32, 46, 60]) {
      v.cam.position.copy(cible).addScaledVector(dir(az / 57.2958, e / 57.2958), r); v.cam.lookAt(cible); R.setRenderTarget(rt); R.setClearColor(0, 0); const sh = R.shadowMap.enabled; R.shadowMap.enabled = false; R.clear(); R.render(scene, v.cam); R.shadowMap.enabled = sh; R.readRenderTargetPixels(rt, 0, 0, W, H, px);
      const q = [0, 0, 0, 0]; for (let i = 0; i < px.length; i += 4) { const a = px[i] > 100, b = px[i + 1] > 100, d = px[i + 2] > 100; if (a && b) q[3]++; else if (a) q[0]++; else if (b) q[1]++; else if (d) q[2]++; }
      (res[k] ||= { az, e, q: [0, 0, 0, 0], pres: 0 }).pres = Math.max(res[k].pres, ...[pr0.tete, pr0.thorax].map((g) => 1 - g.getWorldPosition(new V()).distanceTo(v.cam.position) / 0.8)); res[k]['q'].forEach((_, i) => { res[k].q[i] += q[i]; }); k++;
    }
    l.forEach(([m, a], i) => { if (a) m.material = a; m.visible = vis[i]; });
  }
  R.setRenderTarget(null); R.setClearColor(0, 0);
  const mx = [0, 1, 2, 3].map((i) => Math.max(1, ...res.map((x) => x.q[i]))), P = [1.5, 0.9, mains.length > 1 ? 0.9 : 0, traces.length ? 0.7 : 0];
  res.forEach((x) => { x.s = P.reduce((a, p, i) => a + p * Math.pow(x.q[i] / mx[i], 0.6), 0) - 1.6 * x.pres - (x.e > 50 ? 0.25 : x.e < 20 ? 0.12 : 0) - 1.2 * Math.max(0, 0.7 - raccourci(dir(x.az / 57.2958, x.e / 57.2958))); });
  const FORCE = { 'lo-circ-hanche': [320, 18], 'lo-etir-trans': [160, 46], 'ba-si-dd': [300, 32], 'ba-cuillere-col': [280, 18], 'ge-tire-fesse': [300, 60], 'po-rc-glis': [220, 46], 'po-mc-glis': [220, 46], 'po-tm': [240, 60], 'ch-tt-decoapt': [340, 32], 'ch-talo-nav': [240, 32], 'ch-cuneo-1': [240, 60], 'po-doigts': [220, 46], 'ep-sc-clavicule': [200, 32], 'th-assis': [300, 32], 'lo-assis': [340, 32] }[id]; const best = FORCE ? res.find((x) => x.az === FORCE[0] && x.e === FORCE[1]) : res.slice().sort((a, b) => b.s - a.s)[0]; el.dataset.jeton = 'x'; el.remove();
  const actuel = res.map((x) => x).sort((a, b) => Math.abs(Math.atan2(Math.sin(a.az / 57.3 - v.depart[0]), Math.cos(a.az / 57.3 - v.depart[0]))) + Math.abs(a.e / 57.3 - v.depart[1]) - Math.abs(Math.atan2(Math.sin(b.az / 57.3 - v.depart[0]), Math.cos(b.az / 57.3 - v.depart[0]))) - Math.abs(b.e / 57.3 - v.depart[1]))[0];
  // cadre : décalé vers le milieu de ce qu'il doit montrer, puis reculé si besoin (image de 36° de haut, au moins 1,2 fois plus large)
  const D = dir(best.az / 57.2958, best.e / 57.2958), X = new V(Math.cos(best.az / 57.2958), 0, -Math.sin(best.az / 57.2958)), Y = new V().crossVectors(D, X), utile = [...etats.flatMap((s) => [s.f, ...s.m]).filter(Boolean), ...traces.flatMap(({ l: pas }) => pas.flat())].map((w) => { const x = w.clone().sub(cible); return [x.dot(X), x.dot(Y), x.dot(D)]; });
  const milieu = [0, 1].map((i) => { const l = utile.map((u) => u[i]); return (Math.min(...l) + Math.max(...l)) / 2; }), demi = 0.325 * 0.86; let recul = r;
  const besoin = (cx, cy) => Math.max(...utile.map(([x, y, z]) => z + Math.max(Math.abs(y - cy) / demi, Math.abs(x - cx) / (demi * 1.2))));
  if (besoin(0, 0) > r) { cible.addScaledVector(X, milieu[0]).addScaledVector(Y, milieu[1]); recul = Math.min(2.4, Math.max(r, besoin(...milieu))); }
  const detail = (etats[0].f || cible).clone().lerp(cible, 0.35), a3 = (w) => w.toArray().map((x) => Math.round(x * 100) / 100);
  // gros plan (0,54 fois cette distance) : un coude à moins de 33 cm de la caméra y serait à moitié effacé (degagerCamera)
  for (const q of etats.flatMap((s) => s.coudes)) { const w = q.clone().sub(detail), z = w.dot(D); if (Math.hypot(w.dot(X), w.dot(Y)) < 0.7 * (0.54 * recul - z)) recul = Math.min(2.4, Math.max(recul, (z + 0.33) / 0.54)); }
  return { id, vue: { cam: a3(cible.clone().addScaledVector(D, recul)), cible: a3(cible), detail: a3(detail) }, note: [best.az, best.e, best.s.toFixed(2), best.q.map((x, i) => (x / mx[i]).toFixed(2)).join(' '), 'avant', actuel.s.toFixed(2), 'recul', recul.toFixed(2)].join(' ') };
};
