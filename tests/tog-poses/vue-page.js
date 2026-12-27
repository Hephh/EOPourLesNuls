/* Exécuté dans la page par regler.mjs. Cherche l'angle de vue où les os mobiles, les deux mains et les flèches sont le plus visibles :
   la scène est peinte en couleurs de repérage (os en rouge, mains en vert et bleu, flèches en jaune) depuis 72 points de vue, à trois instants. */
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
  const etats = temps.map((t) => { v.p = t; v.maj(t); scene.updateMatrixWorld(true); v.bras.forEach((f) => f()); scene.updateMatrixWorld(true); const f = foyer ? new V(foyer.value.x, foyer.value.y, foyer.value.z) : null; return { f, m: mains.map((g) => g.localToWorld(new V(0, -0.07, 0))) }; });
  const cible = new V(); let n = 0; for (const s of etats) { if (s.f) { cible.addScaledVector(s.f, 1.6); n += 1.6; } for (const m of s.m) { cible.add(m); n++; } } cible.divideScalar(n);
  let ext = 0; for (const s of etats) for (const q of [s.f, ...s.m]) if (q) ext = Math.max(ext, q.distanceTo(cible)); const r = Math.max(1.12, Math.min(1.75, 0.85 + 1.9 * ext)); cible.y += 0.03;
  const res = [];
  for (const t of temps) {
    v.p = t; v.maj(t); scene.updateMatrixWorld(true); v.bras.forEach((f) => f());
    scene.updateMatrixWorld(true); releve(); mains.forEach((g, i) => g.localToWorld(hs[i].value.set(0, -0.075, 0)));
    const vis = l.map(([m]) => m.visible); l.forEach(([m, a, b]) => { if (!a) { m.visible = false; return; } m.material = b || (fl.has(m) ? bleu : chaud.has(a) ? rouge : noir); if (fl.has(m) && a.opacity < 0.3) m.visible = false; if (a.side === T.BackSide) m.visible = false; });
    let k = 0;
    for (let az = 0; az < 360; az += 20) for (const e of [18, 32, 46, 60]) {
      v.cam.position.copy(cible).addScaledVector(dir(az / 57.2958, e / 57.2958), r); v.cam.lookAt(cible); R.setRenderTarget(rt); R.setClearColor(0, 0); const sh = R.shadowMap.enabled; R.shadowMap.enabled = false; R.clear(); R.render(scene, v.cam); R.shadowMap.enabled = sh; R.readRenderTargetPixels(rt, 0, 0, W, H, px);
      const q = [0, 0, 0, 0]; for (let i = 0; i < px.length; i += 4) { const a = px[i] > 100, b = px[i + 1] > 100, d = px[i + 2] > 100; if (a && b) q[3]++; else if (a) q[0]++; else if (b) q[1]++; else if (d) q[2]++; }
      (res[k] ||= { az, e, q: [0, 0, 0, 0], pres: 0 }).pres = Math.max(res[k].pres, ...[pr0.tete, pr0.thorax].map((g) => 1 - g.getWorldPosition(new V()).distanceTo(v.cam.position) / 0.8)); res[k]['q'].forEach((_, i) => { res[k].q[i] += q[i]; }); k++;
    }
    l.forEach(([m, a], i) => { if (a) m.material = a; m.visible = vis[i]; });
  }
  R.setRenderTarget(null); R.setClearColor(0, 0);
  const mx = [0, 1, 2, 3].map((i) => Math.max(1, ...res.map((x) => x.q[i]))), P = [1.7, 0.85, mains.length > 1 ? 0.85 : 0, 0.35];
  res.forEach((x) => { x.s = P.reduce((a, p, i) => a + p * Math.pow(x.q[i] / mx[i], 0.6), 0) - 1.6 * x.pres - (x.e > 50 ? 0.25 : x.e < 20 ? 0.12 : 0); });
  const FORCE = { 'lo-circ-hanche': [320, 18], 'lo-etir-trans': [160, 46] }[id]; const best = FORCE ? res.find((x) => x.az === FORCE[0] && x.e === FORCE[1]) : res.slice().sort((a, b) => b.s - a.s)[0]; el.dataset.jeton = 'x'; el.remove();
  const actuel = res.map((x) => x).sort((a, b) => Math.abs(Math.atan2(Math.sin(a.az / 57.3 - v.depart[0]), Math.cos(a.az / 57.3 - v.depart[0]))) + Math.abs(a.e / 57.3 - v.depart[1]) - Math.abs(Math.atan2(Math.sin(b.az / 57.3 - v.depart[0]), Math.cos(b.az / 57.3 - v.depart[0]))) - Math.abs(b.e / 57.3 - v.depart[1]))[0];
  const F = etats[0].f || cible, a3 = (w) => w.toArray().map((x) => Math.round(x * 100) / 100);
  return { id, vue: { cam: a3(cible.clone().addScaledVector(dir(best.az / 57.2958, best.e / 57.2958), r)), cible: a3(cible), detail: a3(F.clone().lerp(cible, 0.35)) }, note: [best.az, best.e, best.s.toFixed(2), best.q.map((x, i) => (x / mx[i]).toFixed(2)).join(' '), 'avant', actuel.s.toFixed(2)].join(' ') };
};
