/* Hématologie : moteur de la page (programme, fiches, cas cliniques, QCM, cartes, lexique).
   Données : donnees.js (QCM), cas.js (cas, H.questions), lexique.js, schemas.js, fiches.js.
   État sur l'appareil (localStorage « hematologie », champ t), synchronisé avec le compte par Compte.enregistrerModule.
   Chaque question corrigée passe par Compte.noterReponse : « À revoir », « Mes erreurs », maîtrise par chapitre. */
(function () {
"use strict";
const H = window.HEMATO, ID = H.id;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const shuf = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const pl = (n, mot, plur) => n + " " + (n > 1 ? plur || mot + "s" : mot);
const sansAccent = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[-’']/g, " ");
const R = window.Reglages;
const doux = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
const jour = (n) => { const d = new Date(); d.setDate(d.getDate() + (n || 0)); return d.toLocaleDateString("sv-SE"); };
const NOMS = H.chapitres, COURTS = H.courts, CHS = Object.keys(NOMS);
const QS = H.questions(), Q = new Map(QS.map((q) => [q.id, q]));
const LEX = Object.fromEntries(H.lexique.map((t) => [t.id, t]));
const CAS = Object.fromEntries(H.cas.map((c) => [c.id, c]));

/* ---------- chapitres masqués par l'admin (Admin ▸ Organisation) ---------- */
let masques = new Set();
function lireMasques(c) { masques = new Set(c && c.masques && Array.isArray(c.masques[ID]) ? c.masques[ID] : []); }
try { lireMasques(JSON.parse(localStorage.getItem("catalogue") || "null")); } catch (e) {}
const vu = (ch) => !masques.has(ch);
const chsVus = () => CHS.filter(vu);
const chsCas = () => H.ccCas.filter(vu);

/* ---------- état ---------- */
const S = { t: 0, b: [], f: {}, qbest: null, qn: null, ex: [] };
function lireEtat() {
  try {
    const r = JSON.parse(localStorage.getItem(ID) || "null");
    if (!r || typeof r !== "object") return;
    S.t = Number(r.t) || 0;
    S.b = Array.isArray(r.b) ? [...new Set(r.b.filter((x) => typeof x === "string"))] : [];
    S.f = {};
    if (r.f && typeof r.f === "object") for (const [k, v] of Object.entries(r.f)) if (v && typeof v === "object" && /^\d{4}-\d{2}-\d{2}$/.test(v.d)) S.f[k] = { b: Math.max(0, Math.min(5, v.b | 0)), d: v.d };
    S.qbest = Number.isFinite(r.qbest) ? r.qbest : null;
    S.qn = Number.isFinite(r.qn) ? r.qn : null;
    S.ex = Array.isArray(r.ex) ? r.ex.filter((x) => x && Number.isFinite(x.s) && Number.isFinite(x.n)).slice(-12) : [];
  } catch (e) {}
}
lireEtat();
function save() {
  S.t = Date.now();
  try { localStorage.setItem(ID, JSON.stringify(S)); localStorage.setItem("maitrise:" + ID, String(maitrisePct())); } catch (e) {}
  try { if (window.Compte) window.Compte.enregistrerModule(ID, S); } catch (e) {}
}
/* Dernière réponse à chaque question (répétition espacée du site) */
function reponses() {
  const l = {};
  try { const r = JSON.parse(localStorage.getItem("revisions") || "{}"); for (const e of Object.values(r)) if (e && e.o === ID) l[e.q] = e; } catch (e) {}
  return l;
}
const BLOCS = () => chsVus().flatMap((ch) => H.fiches[ch].blocs.map((b) => b.id));
const CQ = () => H.cas.filter((c) => vu(c.ch)).flatMap((c) => c.qs.map((_, i) => "c:" + c.id + "-" + i));
const su = (k) => !!(S.f[k] && S.f[k].b >= 2);
const aRevoir = (k) => !!(S.f[k] && (S.f[k].b === 0 || S.f[k].d <= jour()));
function avancement(ch) {
  const r = reponses(), bl = H.fiches[ch].blocs, qs = QS.filter((q) => q.ch === ch);
  const ok = qs.filter((q) => r[q.id] && r[q.id].j).length, bn = bl.filter((b) => S.b.includes(b.id)).length;
  return { blocs: bn, nb: bl.length, ok, nq: qs.length, pct: Math.round(100 * (0.4 * (bl.length ? bn / bl.length : 1) + 0.6 * (qs.length ? ok / qs.length : 1))) };
}
function maitrisePct() { const l = chsVus(); return l.length ? Math.round(l.reduce((s, ch) => s + avancement(ch).pct, 0) / l.length) : 0; }
/* Cartes et cas : À revoir (demain), Difficile (dans 2 jours), Su (2, 4, 8, 16, 32 jours) */
function juger(k, n) {
  const e = S.f[k] || { b: 0, d: jour() };
  e.b = n === 0 ? 0 : n === 1 ? Math.max(1, Math.min(e.b, 2)) : Math.min(5, Math.max(2, e.b + 1)); // « Su » = su tout de suite, même après « À revoir »
  e.d = jour(n === 0 ? 1 : n === 1 ? 2 : [1, 2, 4, 8, 16, 32][e.b]);
  S.f[k] = e;
  save();
}

/* ---------- outils d'affichage ---------- */
let toastT = 0;
function toast(m) { const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2200); }
function vibrer(ok) { try { if (R && R.lire().vibrations !== false && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ok ? 30 : [60, 40, 60]); } catch (e) {} }
const meter = (p) => `<div class="meter"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;

/* ---------- définitions : mots du lexique soulignés ---------- */
const sigle = (v) => /\d|[A-Z].*[A-Z]|^Ig|^Rh|^t-PA$|^GvL$|^vWF$/.test(v);
const VAR = new Map();
const formes = [];
for (const t of H.lexique) for (const v of t.v) { VAR.set(sigle(v) ? v : v.toLowerCase(), t.id); formes.push(v); }
formes.sort((a, b) => b.length - a.length);
const RX = new RegExp("(^|[^\\p{L}\\p{N}])(" + formes.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[ \\u00a0]")).join("|") + ")(?=s?(?![\\p{L}\\p{N}]))", "giu");
const trouver = (txt) => VAR.get(txt) || VAR.get(txt.replace(/\u00a0/g, " ").toLowerCase()) || null;
function lier(racine, sauf) {
  const deja = new Set(sauf || []);
  const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest("svg,button,a,h2,h3,h4,th,summary,textarea,.sanslex,.nt>b") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  const noeuds = [];
  while (w.nextNode()) if (w.currentNode.nodeValue.trim().length > 1) noeuds.push(w.currentNode);
  for (const n of noeuds) {
    const txt = n.nodeValue;
    let i = 0, frag = null, m;
    RX.lastIndex = 0;
    while ((m = RX.exec(txt))) {
      const mot = m[2], debut = m.index + m[1].length;
      const id = sigle(mot) && !VAR.has(mot) ? null : trouver(mot);
      const fin = debut + mot.length + (txt[debut + mot.length] === "s" && !/\p{L}/u.test(txt[debut + mot.length + 1] || "") ? 1 : 0);
      RX.lastIndex = fin;
      // un sigle ne se reconnaît qu'en majuscules (« NO » et non « no »)
      const forme = id && LEX[id].v.find((v) => v.toLowerCase() === mot.replace(/\u00a0/g, " ").toLowerCase());
      if (!id || deja.has(id) || (forme && sigle(forme) && forme !== mot)) continue;
      deja.add(id);
      frag = frag || document.createDocumentFragment();
      frag.append(txt.slice(i, debut));
      const a = document.createElement("a");
      a.className = "defx"; a.href = "#lexique/" + id; a.dataset.def = id; a.textContent = txt.slice(debut, fin);
      frag.append(a);
      i = fin;
    }
    if (frag) { frag.append(txt.slice(i)); n.replaceWith(frag); }
  }
}
const lierTout = (racine) => racine.querySelectorAll("[data-lex]").forEach((el) => lier(el));

let defOrigine = null;
function fermerDef(rendre) { const p = $("defpop"); if (!p || p.hidden) return; p.hidden = true; if (rendre && defOrigine && defOrigine.isConnected) defOrigine.focus(); }
/* Façons d'expliquer un terme (aides.js) ; le dernier choix est gardé sur l'appareil. */
const AIDES = H.aides || {}, CLE_AIDE = "hematologie-aide";
const FACONS = [["def", "Définition"], ["simple", "Plus simple"], ["autre", "Autrement"], ["schema", "Schéma"], ["tout", "Tout"]];
let facon = "def", defId = null;
try { const f = localStorage.getItem(CLE_AIDE); if (FACONS.some(([k]) => k === f)) facon = f; } catch (e) {}
const schemaDe = (id) => { const a = AIDES[id]; return a && a.f && H.schemas[a.f] ? a.f : ""; };
function faconsDe(id) { return AIDES[id] ? FACONS.filter(([k]) => k !== "schema" || schemaDe(id)) : []; }
function corpsDef(t, f) {
  const a = AIDES[t.id] || {}, tout = f === "tout";
  const bloc = (titre, txt, cl) => (txt ? `<p class="${cl}"><b>${titre}</b>${esc(txt)}</p>` : "");
  return (f === "def" || tout ? `<p>${esc(t.d)}</p>${bloc("Pour comprendre", t.c, "pc")}${bloc("Mnémotechnique", t.m, "mn")}` : "")
    + (f === "simple" || tout ? bloc("Plus simple", a.s, "pc fort") : "")
    + (f === "autre" || tout ? bloc("Autrement", a.a, "pc fort") : "")
    // identifiants propres à la bulle : le même schéma peut être présent dans une fiche masquée
    + ((f === "schema" || tout) && schemaDe(t.id) ? figure(a.f).replace(/ id="ht/g, ' id="dp-ht').replace(/[(]#ht/g, "(#dp-ht") : "");
}
function ouvrirDef(id, el) {
  const t = LEX[id], p = $("defpop");
  if (!t) return;
  if (el && !p.contains(el)) defOrigine = el;
  defId = id;
  const l = faconsDe(id), f = l.some(([k]) => k === facon) ? facon : "def";
  p.innerHTML = `<button class="x" type="button" data-act="fermer-def" aria-label="Fermer la définition">×</button><h3>${esc(t.t)}</h3>${l.length ? `<div class="facons" role="group" aria-label="Explication">${l.map(([k, n]) => `<button type="button" data-act="facon" data-v="${k}" aria-pressed="${k === f}">${n}</button>`).join("")}</div>` : ""}<div class="def-c">${corpsDef(t, f)}</div>${vu(t.ch) ? `<p class="lien"><a href="#fiches/${t.ch}">Fiche : ${esc(NOMS[t.ch])}</a></p>` : ""}`;
  const et = p.querySelector(".etp"), pas = (AIDES[id] || {}).p;
  if (et && pas) allerPas(et, pas);
  lier(p, [id]);
  p.classList.toggle("large", !!p.querySelector(".fig"));
  p.hidden = false;
  p.scrollTop = 0;
  p.setAttribute("aria-label", t.t);
  if (innerWidth >= 700) {
    const r = (defOrigine && defOrigine.isConnected ? defOrigine : document.body).getBoundingClientRect();
    const h = p.offsetHeight, w = p.offsetWidth;
    const bas = r.bottom + 8 + h <= innerHeight - 8;
    p.style.top = Math.max(8, Math.min(innerHeight - h - 8, bas ? r.bottom + 8 : r.top - h - 8)) + "px";
    p.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 12)) + "px";
  }
  p.focus({ preventScroll: true });
}
function choisirFacon(v) {
  facon = v;
  try { localStorage.setItem(CLE_AIDE, v); } catch (e) {}
  ouvrirDef(defId);
  const b = $("defpop").querySelector('[data-act="facon"][aria-pressed="true"]');
  if (b) b.focus({ preventScroll: true });
}

/* ---------- schémas ---------- */
function figure(id) {
  const s = H.schemas[id];
  if (!s) return "";
  if (!s.pas) return `<figure class="fig">${s.svg}<figcaption>${esc(s.l)}</figcaption></figure>`;
  return `<div class="etp bgrid" data-sch="${id}" data-pas="1"><figure class="fig">${s.svg}</figure><div>
    <ol class="etp-t" aria-label="Étapes">${s.pas.map((p, i) => `<li><button type="button" data-act="pas" data-n="${i + 1}"${i ? "" : ' aria-current="step"'} aria-label="Étape ${i + 1} : ${esc(p[0])}">${i + 1}</button></li>`).join("")}</ol>
    <div class="etp-d" aria-live="polite"><h4>${esc(s.pas[0][0])}</h4><p data-lex>${s.pas[0][1]}</p></div>
    <div class="etp-b"><button class="btn" type="button" data-act="pas-moins" disabled>Précédent</button><button class="btn btn-primary" type="button" data-act="pas-plus">Suivant</button></div></div></div>`;
}
/* petites animations des schémas (demandées le 04/12/2026) : à l'arrivée à l'écran, les flèches se tracent et les cellules
   apparaissent l'une après l'autre, puis globules et plaquettes flottent doucement ; tracés pointillés en mouvement (CSS).
   Rien si les animations sont coupées (réglage du site) ou si l'appareil demande moins de mouvement. */
const animOk = () => document.documentElement.dataset.anim !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
const ioFig = "IntersectionObserver" in window ? new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { e.target.classList.add("an-vu"); ioFig.unobserve(e.target); } }, { threshold: 0.25 }) : null;
function animerSchemas(racine) {
  if (!ioFig || !animOk()) return;
  for (const sv of racine.querySelectorAll(".fig svg:not([data-an])")) {
    sv.setAttribute("data-an", "1");
    let i = 0;
    for (const el of sv.querySelectorAll(".s-gr, .s-pq, .s-gb, .s-ac")) {
      if (el.closest("defs, .an-b")) continue;
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "an-b" + (i < 16 ? " an-f" : ""));
      g.style.setProperty("--i", i++);
      el.replaceWith(g); g.append(el);
    }
    sv.querySelectorAll(".fl").forEach((f, k) => { f.setAttribute("pathLength", "1"); f.style.setProperty("--i", k); });
    ioFig.observe(sv);
  }
}
new MutationObserver(() => animerSchemas(document)).observe(document.body, { childList: true, subtree: true });
function allerPas(et, n) {
  const s = H.schemas[et.dataset.sch], N = s.pas.length;
  n = Math.max(1, Math.min(N, n));
  et.dataset.pas = n;
  et.querySelectorAll(".etp-t button").forEach((b) => { if (+b.dataset.n === n) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
  const d = et.querySelector(".etp-d");
  d.innerHTML = `<h4>${esc(s.pas[n - 1][0])}</h4><p>${s.pas[n - 1][1]}</p>`;
  lier(d);
  et.querySelector('[data-act="pas-moins"]').disabled = n === 1;
  et.querySelector('[data-act="pas-plus"]').disabled = n === N;
}

/* ---------- navigation ---------- */
const VUES = ["programme", "fiches", "cas", "qcm", "cartes", "ecoute", "lexique"];
let vue = "", arg = [];
const SER = {}; // série en cours dans une vue (cas, qcm, cartes, programme)
function lireHash() {
  const [v, ...a] = decodeURIComponent(location.hash.replace(/^#/, "")).split("/");
  return [VUES.includes(v) ? v : "programme", a];
}
function afficher(focus) {
  const [v, a] = lireHash();
  const change = v !== vue;
  vue = v; arg = a;
  for (const x of VUES) $("v-" + x).hidden = x !== v;
  document.querySelectorAll(".mtabs a").forEach((l) => { if (l.dataset.v === v) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current"); });
  fermerDef();
  ({ programme: vueProgramme, fiches: vueFiches, cas: vueCas, qcm: vueQcm, cartes: vueCartes, ecoute: vueEcoute, lexique: vueLexique })[v]();
  document.title = ({ programme: "Hématologie", fiches: "Fiches", cas: "Cas cliniques", qcm: "QCM", cartes: "Cartes", ecoute: "Écoute", lexique: "Lexique" })[v] + (v === "programme" ? "" : " · Hématologie") + " · EOPour les nuls";
  const cible = (v === "fiches" && a[1] && $("bl-" + a[1])) || (v === "lexique" && a[0] && $("lx-" + a[0]));
  if (cible) cible.scrollIntoView({ block: "start" });
  else if (change || focus) scrollTo({ top: 0 });
  if (focus && !cible) $("vue").focus({ preventScroll: true });
}
const rafraichir = () => { const y = scrollY; afficher(); scrollTo({ top: y }); };
addEventListener("hashchange", () => afficher(true));

/* ---------- programme ---------- */
function vueProgramme() {
  const h = $("v-programme");
  if (SER.programme) { rendreSerie(h); return; }
  const r = reponses(), bl = BLOCS(), cq = CQ(), qs = QS.filter((q) => vu(q.ch));
  const pF = bl.length ? bl.filter((b) => S.b.includes(b)).length / bl.length : 0, pC = cq.length ? cq.filter(su).length / cq.length : 0;
  const pQ = qs.length ? qs.filter((q) => r[q.id] && r[q.id].j).length / qs.length : 0;
  const best = S.ex.length ? S.ex.reduce((m, e) => Math.max(m, e.s / e.n), 0) : 0;
  const err = qs.filter((q) => r[q.id] && !r[q.id].j).length;
  const st = [["fiches", "Fiches", pF, 52, 78], ["cas", "Cas", pC, 138, 46], ["qcm", "QCM", pQ, 224, 80], ["qcm/examen", "Examen", best, 310, 46]];
  const tot = (pF + pC + pQ + best) / 4;
  const d = "M14,62 C34,92 60,92 80,70 C100,46 124,30 150,44 C178,60 192,92 222,84 C250,76 268,36 310,44 C326,48 334,54 342,62";
  h.innerHTML = `<div class="pband">
    <p class="sur">Contrôle continu</p>
    <h2>Hématologie</h2>
    <p>QCM et choix unique, sur l'ensemble des synthèses. Cas cliniques : de la plasmaphérèse (incluse) à la fin du TD.</p>
    <figure class="route"><svg viewBox="0 0 360 124" role="group" aria-label="Progression : fiches ${Math.round(pF * 100)} %, cas ${Math.round(pC * 100)} %, QCM ${Math.round(pQ * 100)} %"><path class="s-rt" d="${d}"/><path class="s-rt2" id="rt2" d="${d}"/>${st.map(([v, n, p, x, y]) => `<a href="#${v}" class="stn${p >= .8 ? " done" : ""}"><circle cx="${x}" cy="${y}" r="11"/><path class="ck" d="M${x - 5},${y} l4,4 l7,-8"/><text x="${x}" y="${y > 60 ? y + 32 : y - 20}" text-anchor="middle" class="tb">${n}</text></a>`).join("")}</svg></figure>
    <div class="entree">
      <button type="button" class="fort" data-act="seance"><b>Séance du jour</b><span>Environ 10 minutes : cas, QCM et définitions mélangés, en commençant par ce qui n'est pas acquis.</span></button>
      <a href="#cas"><b>Cas cliniques</b><span>${H.cas.filter((c) => vu(c.ch)).length} cas, ${cq.filter(su).length} réponses sues sur ${cq.length}.</span></a>
      <a href="#qcm/examen"><b>Examen blanc</b><span>${S.ex.length ? "Meilleur résultat : " + noteSur20(best) + "/20." : "Questions de cours et de cas, chronométrées, correction à la fin."}</span></a>
      <button type="button" data-act="erreurs"${err ? "" : " disabled"}><b>Mes erreurs</b><span>${err ? pl(err, "question") + " à refaire." : "Aucune erreur enregistrée."}</span></button>
    </div>
  </div>
  <section class="two"><div>
    <h2>Chapitres</h2>
    <ul class="prog-l">${chsVus().map((ch) => { const a = avancement(ch); return `<li><a href="#fiches/${ch}"><span><b>${esc(NOMS[ch])}</b><small>${a.blocs}/${a.nb} blocs, ${a.ok}/${a.nq} questions réussies${H.ccCas.includes(ch) ? "" : ", cas hors contrôle"}</small></span>${meter(a.pct)}<span class="fl-d" aria-hidden="true">›</span></a></li>`; }).join("")}</ul>
  </div><div>
    <h2>Pour réviser vite</h2>
    <ul class="prog-l">
      <li><a href="#fiches/memos"><span><b>Moyens mnémotechniques</b><small>Tous les chapitres, sur une page</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>
      <li><a href="#fiches/chiffres"><span><b>Chiffres à retenir</b><small>${H.chiffres.filter((c) => vu(c.ch)).length} valeurs</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>
      <li><a href="#fiches/pieges"><span><b>Pièges des QCM</b><small>Les confusions les plus fréquentes</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>
      <li><a href="#fiches/verifier"><span><b>Points à vérifier</b><small>Le cours et les ouvrages de référence divergent</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>
      <li><a href="#fiches/plasmapherese/ph-circuit"><span><b>Le circuit de la plasmaphérèse</b><small>Schéma en six étapes</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>
      <li><a href="#fiches/hemostase/hm-etapes"><span><b>Les étapes de l'hémostase</b><small>Schéma en sept étapes</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>
    </ul>
  </div></section>
  <button class="lienbtn" type="button" data-act="effacer">Effacer ma progression dans ce module</button>`;
  const p = $("rt2"), L = p.getTotalLength();
  p.style.strokeDasharray = (L * tot).toFixed(1) + " " + L.toFixed(1);
  if (tot < .01) p.style.opacity = 0;
}
const noteSur20 = (x) => (Math.round(x * 200) / 10).toString().replace(".", ",");

/* ---------- fiches ---------- */
const NOTE = { memo: "Mnémo", piege: "Piège", verif: "À vérifier", hors: "Hors cours" };
const notes = (l) => (l && l.length ? `<div class="notes">${l.map(([k, t]) => `<p class="nt ${k}"><b>${NOTE[k]}</b><span>${t}</span></p>`).join("")}</div>` : "");
const PAGES = { memos: ["Moyens mnémotechniques", "memo"], pieges: ["Pièges des QCM", "piege"], verifier: ["Points à vérifier", "verif"], chiffres: ["Chiffres à retenir", ""] };
function vueFiches() {
  const h = $("v-fiches"), page = PAGES[arg[0]] ? arg[0] : null;
  const ch = page ? null : CHS.includes(arg[0]) && vu(arg[0]) ? arg[0] : chsVus()[0];
  const chips = `<nav class="chips" aria-label="Chapitres">${chsVus().map((c) => { const a = avancement(c); return `<a href="#fiches/${c}"${c === ch ? ' aria-current="true"' : ""}${a.blocs === a.nb ? ' class="fait"' : ""}>${esc(COURTS[c])}<small>${a.blocs}/${a.nb}</small></a>`; }).join("")}${Object.entries(PAGES).map(([k, [n]]) => `<a href="#fiches/${k}"${k === page ? ' aria-current="true"' : ""}>${n}</a>`).join("")}</nav>`;
  if (page) { h.innerHTML = `<div class="fich-tete"><h2>${PAGES[page][0]}</h2></div>${chips}${pageTransverse(page)}`; lierTout(h); return; }
  const f = H.fiches[ch], cas = H.cas.filter((c) => c.ch === ch).length, iCh = chsVus().indexOf(ch), suiv = chsVus()[iCh + 1];
  h.innerHTML = `<div class="fich-tete"><h2>${esc(NOMS[ch])}</h2><p>${f.blocs.filter((b) => S.b.includes(b.id)).length} / ${pl(f.blocs.length, "bloc acquis", "blocs acquis")}</p></div>${chips}<p class="sub">${esc(f.resume)}</p>`
    + f.blocs.map((b) => {
      const fait = S.b.includes(b.id), figs = (b.s || []).map(figure).join(""), texte = `<div data-lex>${b.h || ""}${b.w === "compat" ? widgetCompat() : ""}${notes(b.n)}</div>`;
      return `<article class="dbloc" id="bl-${b.id}"><h3>${esc(b.t)}</h3>${b.large ? (b.h ? `<div data-lex>${b.h}</div>` : "") + figs + `<div data-lex>${notes(b.n)}</div>` : figs ? `<div class="bgrid">${texte}<div>${figs}</div></div>` : `<div class="etroit" style="margin-inline:0;max-width:820px">${texte}</div>`}
        <button class="btn compris${fait ? " fait" : ""}" type="button" data-act="bloc" data-b="${b.id}" aria-pressed="${fait}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>${fait ? "Bloc acquis" : "Marquer comme acquis"}</span></button></article>`;
    }).join("")
    + `<div class="fin"><h3>Vérifier ce chapitre</h3><div class="btns"><button class="btn btn-primary" type="button" data-act="verif-ch" data-ch="${ch}">10 questions sur ce chapitre</button>${cas ? `<a class="btn" href="#cas/${ch}">${pl(cas, "cas clinique", "cas cliniques")}</a>` : ""}${suiv ? `<a class="btn" href="#fiches/${suiv}">Chapitre suivant : ${esc(NOMS[suiv])}</a>` : ""}</div></div>`;
  lierTout(h);
  if (h.querySelector(".compat")) majCompat();
}
function pageTransverse(page) {
  if (page === "chiffres") return chsVus().map((ch) => { const l = H.chiffres.filter((c) => c.ch === ch); return l.length ? `<h3 class="groupe-t">${esc(NOMS[ch])}</h3><table class="chif"><tbody>${l.map((c) => `<tr><td>${esc(c.q)}</td><td>${esc(c.r)}</td></tr>`).join("")}</tbody></table>` : ""; }).join("");
  const k = PAGES[page][1];
  const intro = page === "verifier" ? `<p class="sub">Sur ces points, le cours et les ouvrages de référence divergent ou restent imprécis. La version enseignée en cours reste la référence pour le contrôle ; en cas de doute, demander confirmation à l'enseignant.</p>` : "";
  return intro + chsVus().map((ch) => {
    const l = H.fiches[ch].blocs.flatMap((b) => (b.n || []).filter((n) => n[0] === k).map((n) => `<p class="nt ${k}"><b>${esc(b.t)}</b><span>${n[1]}</span></p>`));
    const ext = page === "memos" ? H.cas.filter((c) => c.ch === ch).flatMap((c) => c.qs.filter((q) => q.m).map((q) => `<p class="nt memo"><b>${esc(c.t)}</b><span>${esc(q.m)}</span></p>`)) : [];
    return l.length || ext.length ? `<h3 class="groupe-t">${esc(NOMS[ch])}</h3><div class="notes trans" data-lex>${l.join("")}</div>${ext.length ? `<details class="ap-pourquoi"><summary>Mnémos des cas cliniques (${ext.length})</summary><div class="notes trans">${ext.join("")}</div></details>` : ""}` : "";
  }).join("");
}

/* Compatibilités transfusionnelles : produit + groupe du receveur → groupes des donneurs possibles */
const COMPAT = { prod: "cgr", grp: "A", rh: "+" };
function widgetCompat() {
  const seg = (nom, l) => `<div class="seg" role="group" aria-label="${nom}">${l.map(([v, t]) => `<button type="button" data-act="compat" data-c="${nom}" data-v="${v}">${t}</button>`).join("")}</div>`;
  return `<div class="compat sanslex"><b>Trouver les donneurs possibles</b>${seg("prod", [["cgr", "Globules rouges"], ["pfc", "Plasma"]])}<span class="sub">Groupe du receveur</span>${seg("grp", ["O", "A", "B", "AB"].map((g) => [g, g]))}<span data-rhz>${seg("rh", [["+", "Rh+"], ["-", "Rh−"]])}</span><span class="sub">Donneurs possibles</span><div class="compat-g"></div><p class="sub" data-exp aria-live="polite"></p></div>`;
}
function majCompat() {
  const z = document.querySelector("#v-fiches .compat");
  if (!z) return;
  const { prod, grp, rh } = COMPAT, ag = (g) => (g === "O" ? [] : g.split("")), anti = (g) => ["A", "B"].filter((x) => !ag(g).includes(x));
  z.querySelectorAll("button[data-c]").forEach((b) => b.setAttribute("aria-pressed", String(COMPAT[b.dataset.c] === b.dataset.v)));
  z.querySelector("[data-rhz]").hidden = prod === "pfc";
  const ok = (d) => (prod === "cgr" ? ag(d).every((x) => ag(grp).includes(x)) : anti(d).every((x) => !ag(grp).includes(x)));
  const suff = prod === "cgr" ? (rh === "-" ? "−" : "+ ou −") : "";
  z.querySelector(".compat-g").innerHTML = ["O", "A", "B", "AB"].map((d) => `<div class="${ok(d) ? "oui" : "non"}">${d}${ok(d) && prod === "cgr" ? `<small>${suff}</small>` : ""}</div>`).join("");
  const an = anti(grp).map((x) => "anti-" + x).join(" et ") || "aucun anticorps anti-A ni anti-B";
  z.querySelector("[data-exp]").textContent = prod === "cgr"
    ? `Le receveur ${grp} possède dans son plasma : ${an}. Le globule rouge du donneur ne doit pas porter l'antigène visé.${rh === "-" ? " Rh− : uniquement du Rh−." : ""}`
    : `Les globules rouges du receveur portent : ${ag(grp).map((x) => "l'antigène " + x).join(" et ") || "aucun antigène A ni B"}. Le plasma du donneur ne doit pas contenir l'anticorps correspondant.`;
}

/* ---------- cas cliniques ---------- */
const CFG = { mode: "tableau", ch: "", rev: false, masque: true };
const cleCas = (c, i) => "c:" + c.id + "-" + i;
function casFiltres() {
  let l = H.cas.filter((c) => vu(c.ch) && (!CFG.ch || c.ch === CFG.ch));
  if (CFG.rev) l = l.filter((c) => c.qs.some((_, i) => !su(cleCas(c, i)) || aRevoir(cleCas(c, i))));
  return l;
}
function vueCas() {
  const h = $("v-cas");
  if (SER.cas) { rendreSerie(h); return; }
  if (arg[0] && H.ccCas.includes(arg[0])) CFG.ch = arg[0];
  const l = casFiltres(), n = l.reduce((s, c) => s + c.qs.length, 0), nm = l.length + n;
  const total = H.cas.filter((c) => vu(c.ch)), ks = CQ();
  const modes = [["tableau", "Tableau"], ["reflexes", "Réflexes"], ["rappel", "Rappel actif"], ["qcm", "QCM"]];
  const aide = { tableau: "Situation, question, réponse attendue, mots-clés. Réponses masquées : appuyer pour les découvrir.", reflexes: "Une carte par question : la situation en quelques mots au recto, la réponse attendue au verso.", rappel: "Répondre par écrit, puis comparer : les mots-clés attendus sont repérés dans la réponse.", qcm: "Choix unique et QCM, comme au contrôle." }[CFG.mode];
  h.innerHTML = `<div class="fhead"><h2>Cas cliniques</h2><p>${ks.filter(su).length} / ${ks.length} réponses sues</p></div>
    <div class="modes"><div class="seg" role="group" aria-label="Mode">${modes.map(([k, t]) => `<button type="button" data-act="cas-mode" data-v="${k}" aria-pressed="${CFG.mode === k}">${t}</button>`).join("")}</div></div>
    <div class="lchips" role="group" aria-label="Chapitre"><button type="button" data-act="cas-ch" data-v="" aria-pressed="${!CFG.ch}">Tous <small>${total.length}</small></button>${chsCas().map((c) => `<button type="button" data-act="cas-ch" data-v="${c}" aria-pressed="${CFG.ch === c}">${esc(COURTS[c])} <small>${total.filter((x) => x.ch === c).length}</small></button>`).join("")}</div>
    <div class="outils-l"><label><input type="checkbox" data-act="cas-rev"${CFG.rev ? " checked" : ""}> Seulement ce qui n'est pas su</label>${CFG.mode === "tableau" ? `<label><input type="checkbox" data-act="cas-masque"${CFG.masque ? " checked" : ""}> Masquer les réponses</label>` : ""}</div>
    <p class="sub">${aide}</p>`
    + (!l.length ? `<p class="vide-d">Tous les cas de cette sélection sont sus.</p>` : CFG.mode === "tableau" ? `<div class="caslist">${l.map(ligneCas).join("")}</div>`
      : `<div class="btns"><button class="btn btn-primary" type="button" data-act="cas-go">Commencer : ${CFG.mode === "qcm" ? pl(nm, "question") : pl(n, "carte")}</button></div>`);
  if (CFG.mode === "tableau") lierTout(h);
}
const point = (k) => `<span class="etat-p${su(k) ? " su" : S.f[k] ? " rev" : ""}" title="${su(k) ? "su" : S.f[k] ? "à revoir" : "pas encore vu"}"></span>`;
const ligneCas = (c) => `<article class="casl" id="cas-${c.id}"><div><h3>${esc(c.t)} <small>${esc(NOMS[c.ch])}</small></h3><p class="sc" data-lex>${esc(c.sc)}</p></div><dl class="cq2" style="padding:0">${c.qs.map((q, i) => blocRep(c, q, i, !CFG.masque)).join("")}</dl></article>`;
const blocRep = (c, q, i, ouvert) => `<div class="cq2" data-cas="${c.id}" data-i="${i}"><dt>${point(cleCas(c, i))} ${esc(q.q)}</dt><dd>${ouvert ? contenuRep(c, q, i) : `<button class="voile" type="button" data-act="voir-rep">Voir la réponse attendue</button>`}</dd></div>`;
const contenuRep = (c, q, i) => `<span class="rep" data-lex><b>${esc(q.r)}</b></span><ul class="cles">${q.k.map((k) => `<li>${esc(k.split("|")[0])}</li>`).join("")}</ul>${q.m ? `<span class="mn">${esc(q.m)}</span>` : ""}<span class="btns juge-t" style="margin-top:8px">${boutonsJuge(cleCas(c, i))}</span>`;
const boutonsJuge = (k) => `<button class="btn btn-sm" type="button" data-act="juge-tab" data-n="0" aria-pressed="${!!S.f[k] && !su(k)}">À revoir</button><button class="btn btn-sm" type="button" data-act="juge-tab" data-n="2" aria-pressed="${su(k)}">Su</button>`;

/* ---------- QCM ---------- */
const QCFG = { src: "tout", type: "tout", chs: new Set(), n: 20, exn: 30 };
function qFiltres() {
  return QS.filter((q) => vu(q.ch) && (QCFG.src === "tout" || q.src === QCFG.src) && (QCFG.type === "tout" || (QCFG.type === "multi") === q.multi) && (!QCFG.chs.size || QCFG.chs.has(q.ch)));
}
function vueQcm() {
  const h = $("v-qcm");
  if (SER.qcm) { rendreSerie(h); return; }
  const r = reponses(), err = QS.filter((q) => vu(q.ch) && r[q.id] && !r[q.id].j);
  const seg = (nom, k, l) => `<fieldset><legend>${nom}</legend><div class="seg">${l.map(([v, t]) => `<button type="button" data-act="q-cfg" data-k="${k}" data-v="${v}" aria-pressed="${String(QCFG[k]) === String(v)}">${t}</button>`).join("")}</div></fieldset>`;
  const dispo = qFiltres().length, vues = QS.filter((q) => vu(q.ch) && r[q.id]).length, tot = QS.filter((q) => vu(q.ch)).length;
  h.innerHTML = `<div class="fhead"><h2>QCM</h2><p>${vues} / ${tot} questions vues</p></div>
  <div class="two" style="padding-top:8px"><div class="config">
    ${seg("Questions", "src", [["tout", "Tout"], ["cours", "Cours"], ["cas", "Cas cliniques"]])}
    ${seg("Type", "type", [["tout", "Tous"], ["multi", "QCM"], ["unique", "Choix unique"]])}
    <fieldset><legend>Chapitres</legend><div class="lchips"><button type="button" data-act="q-ch" data-v="" aria-pressed="${!QCFG.chs.size}">Tous</button>${chsVus().map((c) => `<button type="button" data-act="q-ch" data-v="${c}" aria-pressed="${QCFG.chs.has(c)}">${esc(COURTS[c])}</button>`).join("")}</div></fieldset>
    ${seg("Nombre", "n", [[10, "10"], [20, "20"], [40, "40"], [999, "Toutes"]])}
    <div class="btns" style="margin:0"><button class="btn btn-primary" type="button" data-act="q-go"${dispo ? "" : " disabled"}>S'entraîner : ${pl(Math.min(dispo, QCFG.n), "question")}</button><button class="btn" type="button" data-act="erreurs"${err.length ? "" : " disabled"}>Mes erreurs (${err.length})</button></div>
  </div>
  <div class="config" id="examen">
    <h2>Examen blanc</h2>
    <p class="sub">Cours et cas cliniques mélangés, QCM et choix unique, une minute par question. Aucune correction avant la fin. Une question compte 1 point si toutes les bonnes réponses sont cochées et aucune fausse ; le barème du contrôle peut être différent.</p>
    ${seg("Nombre de questions", "exn", [[20, "20"], [30, "30"], [40, "40"]])}
    <div class="btns" style="margin:0"><button class="btn btn-primary" type="button" data-act="ex-go">Commencer l'examen blanc</button></div>
    ${S.ex.length ? `<div><h4>Derniers résultats</h4><ul class="qlist">${S.ex.slice(-5).reverse().map((e) => `<li>${esc(e.d || "")} : <b>${noteSur20(e.s / e.n)}/20</b> (${e.s} sur ${e.n})</li>`).join("")}</ul></div>` : ""}
  </div></div>`;
  if (arg[0] === "examen") { const x = $("examen"); if (x) x.scrollIntoView({ block: "start" }); }
}

/* ---------- cartes ---------- */
const KCFG = { paquet: "def", ch: "", rev: false };
function cartesDe() {
  const ok = (c) => vu(c.ch) && (!KCFG.ch || c.ch === KCFG.ch);
  let l;
  if (KCFG.paquet === "def") l = H.lexique.filter(ok).map(carteDef);
  else if (KCFG.paquet === "chif") l = H.chiffres.filter(ok).map(carteChif);
  else l = H.cas.filter(ok).flatMap((c) => c.qs.map((_, i) => carteCas(c, i)));
  return KCFG.rev ? l.filter((c) => aRevoir(c.key)) : l;
}
const carteDef = (t) => ({ k: "f", key: "l:" + t.id, ch: t.ch, tag: "Définition · " + NOMS[t.ch], recto: esc(t.t), verso: `<span data-lex>${esc(t.d)}</span>${t.c ? `<span class="ct">${esc(t.c)}</span>` : ""}${t.m ? `<span class="ct"><b>Mnémo</b> ${esc(t.m)}</span>` : ""}`, sauf: t.id });
const carteChif = (c) => ({ k: "f", key: "n:" + sansAccent(c.q).replace(/[^a-z0-9]+/g, "-").slice(0, 50), ch: c.ch, tag: "Chiffre · " + NOMS[c.ch], recto: esc(c.q), verso: `<b>${esc(c.r)}</b>${c.m ? `<span class="ct"><b>Mnémo</b> ${esc(c.m)}</span>` : ""}` });
const carteCas = (c, i) => { const q = c.qs[i]; return { k: "f", key: cleCas(c, i), ch: c.ch, tag: "Cas · " + c.t, recto: esc(q.d), verso: `<span data-lex><b>${esc(q.r)}</b></span>${q.m ? `<span class="ct"><b>Mnémo</b> ${esc(q.m)}</span>` : ""}` }; };
function vueCartes() {
  const h = $("v-cartes");
  if (SER.cartes) { rendreSerie(h); return; }
  const l = cartesDe();
  h.innerHTML = `<div class="fhead"><h2>Cartes</h2><p>${Object.keys(S.f).filter(su).length} sues</p></div>
    <div class="modes"><div class="seg" role="group" aria-label="Paquet">${[["def", "Définitions"], ["chif", "Chiffres"], ["cas", "Cas"]].map(([k, t]) => `<button type="button" data-act="k-paquet" data-v="${k}" aria-pressed="${KCFG.paquet === k}">${t}</button>`).join("")}</div></div>
    <div class="lchips" role="group" aria-label="Chapitre"><button type="button" data-act="k-ch" data-v="" aria-pressed="${!KCFG.ch}">Tous</button>${(KCFG.paquet === "cas" ? chsCas() : chsVus()).map((c) => `<button type="button" data-act="k-ch" data-v="${c}" aria-pressed="${KCFG.ch === c}">${esc(COURTS[c])}</button>`).join("")}</div>
    <div class="outils-l"><label><input type="checkbox" data-act="k-rev"${KCFG.rev ? " checked" : ""}> Seulement les cartes à revoir aujourd'hui</label></div>
    ${l.length ? `<div class="btns"><button class="btn btn-primary" type="button" data-act="k-go">Commencer : ${pl(l.length, "carte")}</button>${l.length > 20 ? `<button class="btn" type="button" data-act="k-go20">20 cartes, les moins sues d'abord</button>` : ""}</div>` : `<p class="vide-d">Aucune carte à revoir dans cette sélection.</p>`}`;
}

/* ---------- lexique ---------- */
let lexF = "";
function vueLexique() {
  const h = $("v-lexique");
  if (!h.firstChild) {
    h.innerHTML = `<div class="fhead"><h2>Lexique</h2><p>${pl(H.lexique.length, "terme")}</p></div><div class="lexbar"><input id="lx-q" type="search" placeholder="Chercher un terme" aria-label="Chercher un terme" autocomplete="off"></div><div id="lx-liste"></div>`;
    $("lx-q").addEventListener("input", (e) => { lexF = e.target.value; listeLex(); });
  }
  if (arg[0] && LEX[arg[0]] && lexF) { lexF = ""; $("lx-q").value = ""; }
  listeLex();
}
function listeLex() {
  const f = sansAccent(lexF).trim(), z = $("lx-liste");
  const ok = (t) => vu(t.ch) && (!f || sansAccent(t.t + " " + t.v.join(" ") + " " + t.d).includes(f));
  const blocs = chsVus().map((ch) => { const l = H.lexique.filter((t) => t.ch === ch && ok(t)); return l.length ? `<h3 class="groupe-t">${esc(NOMS[ch])}</h3><dl class="lex">${l.map((t) => `<div id="lx-${t.id}"><dt>${esc(t.t)}</dt><dd>${esc(t.d)}${t.c ? `<span class="pc">${esc(t.c)}</span>` : ""}${t.m ? `<span class="mn">Mnémo : ${esc(t.m)}</span>` : ""}${AIDES[t.id] ? `<button class="lienbtn autrement" type="button" data-def="${t.id}">Expliquer autrement</button>` : ""}</dd></div>`).join("")}</dl>` : ""; }).join("");
  z.innerHTML = blocs || `<p class="vide-d">Aucun terme ne correspond.</p>`;
}

/* ---------- séries (questions, cartes, rappel, examen) ---------- */
const itemQ = (q) => ({ k: "q", q, ordre: shuf(q.o.map((_, i) => i)), sel: [], fini: false });
const itemR = (c, i) => ({ k: "r", cas: c, i, key: cleCas(c, i), ch: c.ch, txt: "", ouvert: false });
function lancer(v, items, o) {
  if (!items.length) { toast("Aucune question dans cette sélection"); return; }
  SER[v] = Object.assign({ items, i: 0, res: [], retour: v, titre: "Question", debut: Date.now() }, o || {});
  if (SER[v].exam) { SER[v].fin = Date.now() + items.length * 60000; chronoExam(); }
  if (vue !== v) location.hash = "#" + v; else { afficher(); scrollTo({ top: 0 }); }
}
const hote = () => $("v-" + vue);
function rendreSerie(h) {
  const s = SER[vue];
  if (s.bilan) { h.innerHTML = s.exam ? bilanExam(s) : bilanSerie(s); lierTout(h); return; }
  const it = s.items[s.i], n = s.items.length;
  const tete = `<div class="serie-tete"><p>${it.k === "q" ? "Question" : "Carte"} ${s.i + 1} / ${n}</p>${s.exam ? `<span class="chrono" id="chrono" role="timer"></span>` : ""}<button class="lienbtn" type="button" data-act="quitter" style="padding:8px 0">${s.exam ? "Abandonner" : "Quitter"}</button></div>${meter(100 * s.i / n)}`;
  h.innerHTML = `<div class="serie-c">${tete}${it.k === "q" ? corpsQ(it, s) : it.k === "f" ? corpsF(it) : corpsR(it)}</div>`;
  if (it.k !== "f" || it.tourne) lierTout(h);
  if (it.k === "f" && it.tourne && it.sauf) h.querySelectorAll(`.defx[data-def="${it.sauf}"]`).forEach((a) => a.replaceWith(a.textContent));
  if (s.exam) majChrono();
}
const lettre = (i) => "ABCDEFGH"[i];
function corpsQ(it, s) {
  const q = it.q, fini = it.fini && !s.exam;
  const opts = it.ordre.map((k, i) => {
    const [t, bonne, pq] = q.o[k], coche = it.sel.includes(k);
    const cl = fini ? (bonne && coche ? " juste" : bonne ? " manque" : coche ? " fausse" : " terne") : "";
    const et = fini ? (bonne ? (coche ? "juste" : "à cocher") : coche ? "faux" : "") : "";
    return `<button class="opt${cl}" type="button" data-act="opt" data-k="${k}" aria-pressed="${coche}"${fini ? " disabled" : ""}><span class="k">${lettre(i)}</span><span>${esc(t)}${et ? ` <span class="et">(${et})</span>` : ""}${fini && pq ? `<span class="pq" data-lex>${esc(pq)}</span>` : ""}</span></button>`;
  }).join("");
  const ok = fini && juste(it);
  const fb = fini ? `<div class="fb ${ok ? "bien" : "mal"}" aria-live="polite"><b>${ok ? "Juste" : "Faux"}</b>${q.r ? `<p data-lex><span class="sub">Réponse attendue : </span>${esc(q.r)}</p>` : ""}${q.e ? `<p data-lex>${esc(q.e)}</p>` : ""}${q.m ? `<p class="mn">Mnémo : ${esc(q.m)}</p>` : ""}</div>` : "";
  const nav = s.exam ? `<div class="exam-n" aria-label="Questions">${s.items.map((x, i) => `<button type="button" data-act="ex-i" data-n="${i}" class="${x.sel.length ? "fait" : ""}${i === s.i ? " cour" : ""}" aria-label="Question ${i + 1}">${i + 1}</button>`).join("")}</div>` : "";
  const pied = s.exam
    ? `<div class="pied-s"><button class="btn" type="button" data-act="ex-prec"${s.i ? "" : " disabled"}>Précédente</button>${s.i + 1 < s.items.length ? `<button class="btn btn-primary" type="button" data-act="ex-suiv">Suivante</button>` : `<button class="btn btn-primary" type="button" data-act="ex-fin">Terminer</button>`}</div>${s.confirme ? `<div class="tip" role="alert"><p>${s.confirme}</p><div class="btns" style="margin:0"><button class="btn btn-primary" type="button" data-act="ex-fin2">Terminer maintenant</button><button class="btn" type="button" data-act="ex-continuer">Continuer</button></div></div>` : ""}${nav}${s.i + 1 < s.items.length ? `<button class="lienbtn" type="button" data-act="ex-fin">Terminer l'examen</button>` : ""}`
    : `<div class="pied-s">${fini ? `<button class="btn btn-primary" type="button" data-act="suivant">${s.i + 1 < s.items.length ? "Suivante" : "Voir le bilan"}</button>` : q.multi ? `<button class="btn btn-primary" type="button" data-act="valider"${it.sel.length ? "" : " disabled"}>Valider</button>` : ""}</div>`;
  return `<p class="etiq"><b>${q.multi ? "QCM" : "Choix unique"}</b><span>${q.src === "cas" ? "Cas clinique" : "Cours"} · ${esc(NOMS[q.ch])}</span></p>${q.cas ? `<div class="vign"><p><b>${esc(q.cas.t)}.</b> <span${fini ? " data-lex" : ""}>${esc(q.cas.sc)}</span></p></div>` : ""}<h3 class="qtxt">${esc(q.q)}</h3><p class="consigne">${q.multi ? "Plusieurs réponses exactes." : "Une seule réponse exacte."}</p><div class="opts">${opts}</div>${fb}${pied}`;
}
const juste = (it) => it.q.o.every((o, k) => !!o[1] === it.sel.includes(k));
function corpsF(it) {
  const aide = it.tourne && it.sauf && AIDES[it.sauf] ? `<button class="btn" type="button" data-def="${it.sauf}" style="margin-top:10px">Expliquer autrement</button>` : "";
  return `<button class="carte-d${it.tourne ? " retournee" : ""}" type="button" data-act="tourner" style="margin-top:10px"><span class="ctag">${esc(it.tag)}</span><span class="cq">${it.recto}</span>${it.tourne ? `<span class="ca">${it.verso}</span>` : `<span class="chint">Appuyer pour voir la réponse</span>`}</button>${aide}${it.tourne ? piedJuge() : ""}`;
}
const piedJuge = () => `<div class="pied-s"><div class="juge3"><button class="btn j0" type="button" data-act="juge" data-n="0">À revoir</button><button class="btn" type="button" data-act="juge" data-n="1">Difficile</button><button class="btn j2" type="button" data-act="juge" data-n="2">Su</button></div></div>`;
function corpsR(it) {
  const q = it.cas.qs[it.i], t = sansAccent(it.txt);
  const cles = it.ouvert ? `<ul class="cles">${q.k.map((k) => { const v = k.split("|"), oui = v.some((x) => t.includes(sansAccent(x))); return `<li class="${it.txt.trim() ? (oui ? "oui" : "non") : ""}">${esc(v[0])}${it.txt.trim() ? (oui ? " : présent" : " : absent") : ""}</li>`; }).join("")}</ul>` : "";
  return `<p class="etiq"><b>Rappel actif</b><span>${esc(NOMS[it.ch])}</span></p><div class="vign"><p><b>${esc(it.cas.t)}.</b> <span>${esc(it.cas.sc)}</span></p></div><h3 class="qtxt">${esc(q.q)}</h3>
    <label class="consigne" for="rap">Réponse (facultative par écrit)</label><textarea class="rappel" id="rap"${it.ouvert ? " readonly" : ""} placeholder="Quelques mots suffisent">${esc(it.txt)}</textarea>
    ${it.ouvert ? `<div class="fb bien"><b>Réponse attendue</b><p data-lex>${esc(q.r)}</p>${cles}${q.e ? `<p data-lex>${esc(q.e)}</p>` : ""}${q.m ? `<p class="mn">Mnémo : ${esc(q.m)}</p>` : ""}</div>${piedJuge()}` : `<div class="pied-s"><button class="btn btn-primary" type="button" data-act="comparer">Comparer à la réponse attendue</button></div>`}`;
}
function validerQ(it) {
  if (it.fini) return;
  it.fini = true;
  const ok = juste(it), s = SER[vue];
  s.res[s.i] = ok;
  try { if (window.Compte) window.Compte.noterReponse(ID, it.q.id, ok, { ch: it.q.ch }); } catch (e) {}
  // sans compte chargé (hors ligne au premier affichage) : le résultat reste dans la série
  vibrer(ok);
  rendreSerie(hote());
  const fb = hote().querySelector(".fb");
  if (fb) fb.scrollIntoView({ block: "nearest", behavior: doux() });
}
function suivant() {
  const s = SER[vue];
  s.i++;
  if (s.i >= s.items.length) finSerie(s);
  rendreSerie(hote());
  scrollTo({ top: 0 });
}
function finSerie(s) {
  s.bilan = true;
  const qs = s.items.filter((x) => x.k === "q"), ok = s.items.filter((x, i) => x.k === "q" && s.res[i] === true).length;
  if (qs.length >= 10 && (S.qbest == null || ok / qs.length >= S.qbest / S.qn)) { S.qbest = ok; S.qn = qs.length; }
  save();
  try { const C = window.Compte; if (C) { C.noterActivite(); if (qs.length >= 10) C.enregistrerScore(ID, ok, qs.length); } } catch (e) {}
}
function bilanSerie(s) {
  const qs = s.items.map((x, i) => [x, s.res[i]]).filter(([x]) => x.k === "q"), ok = qs.filter(([, r]) => r === true).length;
  const cartes = s.items.length - qs.length, rev = s.items.filter((x, i) => x.k !== "q" && s.res[i] === 0).length;
  const faux = qs.filter(([, r]) => r !== true);
  return `<div class="serie-c qend"><h2>Série terminée</h2>${qs.length ? `<p class="big">${ok}<small> / ${qs.length}</small></p>` : ""}${cartes ? `<p>${pl(cartes, "carte")} vue${cartes > 1 ? "s" : ""}, dont ${rev} à revoir.</p>` : ""}
    <div class="btns">${faux.length ? `<button class="btn btn-primary" type="button" data-act="refaire">Refaire ${pl(faux.length, "question manquée", "questions manquées")}</button>` : ""}<button class="btn${faux.length ? "" : " btn-primary"}" type="button" data-act="quitter">Retour</button></div>
    ${faux.length ? `<h3 class="groupe-t">À reprendre</h3>${faux.map(([x]) => corrige(x, false)).join("")}` : ""}</div>`;
}
const corrige = (it, ok) => { const q = it.q; return `<details class="corrige ${ok ? "ok" : "ko"}"><summary><b>${ok ? "Juste" : "Faux"}</b><span>${q.cas ? esc(q.cas.t) + " : " : ""}${esc(q.q)}</span></summary><ul data-lex>${q.o.map((o, k) => { const c = it.sel.includes(k); return `<li>${o[1] ? "<b>" : ""}${esc(o[0])}${o[1] ? "</b> (exacte)" : c ? " (cochée, fausse)" : ""}${!o[1] && c && o[2] ? " : " + esc(o[2]) : ""}</li>`; }).join("")}</ul>${q.r ? `<p data-lex>Réponse attendue : ${esc(q.r)}</p>` : ""}${q.e ? `<p data-lex>${esc(q.e)}</p>` : ""}${q.m ? `<p class="sub">Mnémo : ${esc(q.m)}</p>` : ""}</details>`; };

/* examen blanc */
let tExam = 0;
function chronoExam() { clearInterval(tExam); tExam = setInterval(() => { const s = SER.qcm; if (!s || !s.exam || s.bilan) { clearInterval(tExam); return; } if (Date.now() >= s.fin) terminerExam(); else majChrono(); }, 1000); }
function majChrono() { const s = SER.qcm, c = $("chrono"); if (!s || !c) return; const r = Math.max(0, Math.round((s.fin - Date.now()) / 1000)); c.textContent = Math.floor(r / 60) + ":" + String(r % 60).padStart(2, "0"); c.classList.toggle("fin", r < 60); }
function composerExam(n) {
  const cours = shuf(QS.filter((q) => vu(q.ch) && q.src === "cours")), cas = shuf(QS.filter((q) => vu(q.ch) && q.src === "cas"));
  const nc = Math.min(cas.length, Math.round(n * .4)), parCh = {}, l = [];
  for (const q of cas) { if (l.length >= nc) break; if (l.some((x) => x.cas === q.cas)) continue; l.push(q); }
  for (const q of cours) { if (l.length >= n) break; parCh[q.ch] = parCh[q.ch] || 0; if (parCh[q.ch] >= Math.ceil(n * .6 / Math.max(1, chsVus().length)) + 1) continue; parCh[q.ch]++; l.push(q); }
  for (const q of cours) { if (l.length >= n) break; if (!l.includes(q)) l.push(q); }
  return shuf(l).map(itemQ);
}
function terminerExam() {
  const s = SER.qcm;
  if (!s || s.bilan) return;
  clearInterval(tExam);
  s.items.forEach((it, i) => { it.fini = true; s.res[i] = juste(it); try { if (window.Compte) window.Compte.noterReponse(ID, it.q.id, s.res[i], { ch: it.q.ch }); } catch (e) {} });
  const ok = s.res.filter(Boolean).length;
  S.ex.push({ d: new Date().toLocaleDateString("fr-FR"), s: ok, n: s.items.length });
  S.ex = S.ex.slice(-12);
  s.dure = Date.now() - s.debut;
  finSerie(s);
  if (vue === "qcm") { rendreSerie(hote()); scrollTo({ top: 0 }); } else toast("Examen blanc terminé : le temps est écoulé");
}
function bilanExam(s) {
  const ok = s.res.filter(Boolean).length, n = s.items.length, parCh = {};
  s.items.forEach((it, i) => { const c = (parCh[it.q.ch] = parCh[it.q.ch] || [0, 0]); c[1]++; if (s.res[i]) c[0]++; });
  const l = Object.entries(parCh).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
  const min = Math.max(1, Math.round((s.dure || 0) / 60000));
  return `<div class="serie-c qend"><h2>Examen blanc</h2><p class="big">${noteSur20(ok / n)}<small> / 20</small></p><p>${pl(ok, "question juste", "questions justes")} sur ${n}, en ${pl(min, "minute")}. Sans réponse : ${s.items.filter((x) => !x.sel.length).length}.</p>
    <div class="btns"><button class="btn btn-primary" type="button" data-act="refaire">Refaire les questions manquées</button><button class="btn" type="button" data-act="quitter">Retour</button></div>
    <h3 class="groupe-t">Par chapitre</h3><div class="bilan-l">${l.map(([ch, [a, b]]) => `<div><a href="#fiches/${ch}">${esc(NOMS[ch])}</a>${meter(100 * a / b)}<b>${a}/${b}</b></div>`).join("")}</div>
    <h3 class="groupe-t">Correction</h3>${s.items.map((it, i) => corrige(it, s.res[i])).join("")}</div>`;
}


/* ---------- écoute : fiches, questions, chiffres et définitions lus à voix haute (synthèse vocale de l'appareil) ----------
   Une liste d'éléments (bloc de fiche, question, chiffre, terme), chacun fait de segments { t: texte, p: silence après (s),
   r: réponse (affichée seulement quand elle est lue) }. Questions : énoncé, silence pour chercher, puis réponse (rappel actif).
   Réglages de l'appareil : localStorage `hematologie-ecoute` { mode, ch, vit, pause, voix, pos }. Rien n'est envoyé au compte. */
const EC = { l: [], i: 0, j: 0, joue: false, jeton: 0, t: 0, fin: 0, verrou: null, cle: "" };
const ECFG = (() => { try { return Object.assign({ mode: "fiche", ch: "", vit: 1, pause: 5, voix: "", pos: {} }, JSON.parse(localStorage.getItem("hematologie-ecoute") || "{}")); } catch (e) { return { mode: "fiche", ch: "", vit: 1, pause: 5, voix: "", pos: {} }; } })();
if (!ECFG.v2) { ECFG.v2 = 1; ECFG.voix = ""; } // 04/12/2026 : voix du site par défaut, même si une voix de l'appareil avait été choisie
const ecSave = () => { try { localStorage.setItem("hematologie-ecoute", JSON.stringify(ECFG)); } catch (e) {} };
const VOIX_OK = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
/* voix du site : fichiers MP3 générés à l'avance (Piper, voix Siwis), un par segment, nommés d'après le texte (cleAudio) ;
   liste dans hematologie/audio/index.js (window.HEMATO_AUDIO). Segment sans fichier ou fichier illisible : voix de l'appareil. */
const cleAudio = (t) => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0") + t.length.toString(36); };
const AUDIO_OK = !!window.HEMATO_AUDIO && typeof Audio !== "undefined";
const AUDIOS = new Set(AUDIO_OK ? window.HEMATO_AUDIO : []);
const fichierAudio = (t) => (ECFG.voix === "" && AUDIOS.has(cleAudio(t)) ? "hematologie/audio/" + cleAudio(t) + ".mp3" : "");
const MODES_EC = [["fiche", "Fiches"], ["qr", "Questions"], ["chif", "Chiffres"], ["def", "Définitions"]];
/* texte lisible par la synthèse : tableaux mis en phrases, symboles et unités en toutes lettres */
const DIRE = [[/→|⇒|⟶/g, ", donne "], [/↑/g, " hausse de "], [/↓/g, " baisse de "], [/≥/g, " supérieur ou égal à "], [/≤/g, " inférieur ou égal à "],
  [/≈|~/g, " environ "], [/×/g, " fois "], [/\s\+\s/g, " plus "], [/\s=\s/g, " : "], [/µg\/L/g, " microgrammes par litre"], [/mmol\/L/g, " millimoles par litre"],
  [/mOsm\/L/g, " milliosmoles par litre"], [/\bg\/L/g, " grammes par litre"], [/\bG\/L/g, " giga par litre"], [/\bT\/L/g, " téra par litre"], [/\bmg\/L/g, " milligrammes par litre"],
  [/\bfL\b/g, " femtolitres"], [/\bpg\b/g, " picogrammes"], [/mmHg/g, " millimètres de mercure"], [/\/mm3|\/mm³/g, " par millimètre cube"], [/\bvs\b/g, "contre"], [/\s*·\s*/g, ", "]];
function dire(html) {
  const d = document.createElement("div");
  d.innerHTML = String(html || "");
  d.querySelectorAll("table").forEach((tb) => {
    const tetes = [...tb.querySelectorAll("thead th")].map((x) => x.textContent.trim());
    const ph = [...tb.querySelectorAll("tbody tr")].map((tr) => {
      const c = [...tr.children].map((x) => x.textContent.trim());
      return (c[0] ? c[0] + " : " : "") + c.slice(1).map((v, k) => (tetes[k + 1] ? tetes[k + 1] + ", " : "") + v).join(" ; ") + ".";
    });
    const p = document.createElement("p"); p.textContent = ph.join(" "); tb.closest(".tdefil") ? tb.closest(".tdefil").replaceWith(p) : tb.replaceWith(p);
  });
  d.querySelectorAll("li, p, summary, h3, h4, dt, dd, br").forEach((x) => x.append(". "));
  let t = d.textContent.replace(/\s+/g, " ");
  for (const [a, b] of DIRE) t = t.replace(a, b);
  return t.replace(/\s*([.;:,])(\s*[.;:,])+/g, "$1").replace(/\s+([.,])/g, "$1").replace(/\s+/g, " ").trim();
}
/* morceaux de 220 caractères au plus (au-delà, certains navigateurs coupent la lecture) */
function morceaux(t) {
  const out = []; let cur = "";
  for (const ph of t.match(/[^.!?;]+[.!?;]*\s*/g) || [t]) {
    if ((cur + ph).length > 220 && cur) { out.push(cur.trim()); cur = ""; }
    if (ph.length > 220) { for (const m of ph.match(/.{1,200}(\s|$)/g)) out.push(m.trim()); } else cur += ph;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}
const NOTE_EC = { memo: "Moyen mnémotechnique", piege: "Piège", verif: "Point à vérifier" };
function listeEcoute() {
  const chs = ECFG.ch && vu(ECFG.ch) ? [ECFG.ch] : chsVus(), l = [], P = ECFG.pause;
  if (ECFG.mode === "fiche") for (const ch of chs) for (const b of (H.fiches[ch] || { blocs: [] }).blocs) {
    const s = [{ t: b.t + "." , p: 0.5 }, ...morceaux(dire(b.h)).map((t) => ({ t, p: 0.25 }))];
    for (const [k, n] of b.n || []) if (NOTE_EC[k]) s.push(...morceaux(NOTE_EC[k] + " : " + dire(n)).map((t) => ({ t, p: 0.3 })));
    l.push({ titre: b.t, sous: COURTS[ch], s });
  }
  else if (ECFG.mode === "qr") {
    let cas = null;
    for (const q of QS.filter((x) => chs.includes(x.ch))) {
      const s = [];
      if (q.cas && q.cas !== cas) s.push(...morceaux("Cas : " + q.cas.t + ". " + dire(q.cas.sc)).map((t) => ({ t, p: 0.4 })));
      cas = q.cas || null;
      s.push({ t: dire(q.q), p: P, attente: true });
      const rep = q.r ? dire(q.r) : q.o.filter((o) => o[1]).map((o) => dire(o[0])).join(" ; ");
      s.push(...morceaux("Réponse : " + rep + ".").map((t) => ({ t, p: 0.3, r: true })));
      if (q.e) s.push(...morceaux(dire(q.e)).slice(0, 2).map((t) => ({ t, p: 0.3, r: true })));
      l.push({ titre: q.cas ? q.cas.t : "Question", sous: COURTS[q.ch], s });
    }
  } else if (ECFG.mode === "chif") for (const c of H.chiffres.filter((x) => chs.includes(x.ch)))
    l.push({ titre: dire(c.q), sous: COURTS[c.ch], s: [{ t: dire(c.q) + ".", p: P, attente: true }, { t: dire(c.r) + "." + (c.m ? " " + dire(c.m) : ""), p: 0.6, r: true }] });
  else for (const x of H.lexique.filter((t) => chs.includes(t.ch)))
    l.push({ titre: x.t, sous: COURTS[x.ch], s: [{ t: x.t + ".", p: P, attente: true }, ...morceaux(dire(x.d) + (x.m ? " Moyen mnémotechnique : " + dire(x.m) : "")).map((t) => ({ t, p: 0.3, r: true }))] });
  return l;
}
const dureeEc = (l) => Math.round(l.reduce((a, it) => a + it.s.reduce((b, s) => b + s.t.length / (14 * ECFG.vit) + s.p, 0), 0) / 60);
function voixFr() {
  if (!VOIX_OK) return [];
  const v = speechSynthesis.getVoices().filter((x) => /^fr/i.test(x.lang));
  const note = (x) => (/natural|premium|enhanced|neural|google|amélie|thomas|audrey|aurélie|denise|henri/i.test(x.name) ? 0 : 1) + (/fr[-_]FR/i.test(x.lang) ? 0 : 0.5);
  return v.sort((a, b) => note(a) - note(b));
}
/* tous les textes à lire, tous chapitres et contenus confondus (outil de génération des fichiers audio) */
H.segmentsEcoute = () => {
  const avant = { mode: ECFG.mode, ch: ECFG.ch }, out = new Set();
  for (const [m] of MODES_EC) { ECFG.mode = m; ECFG.ch = ""; for (const it of listeEcoute()) for (const sg of it.s) out.add(sg.t); }
  Object.assign(ECFG, avant);
  return [...out].map((t) => [cleAudio(t), t]);
};
function majListeEc() {
  const cle = ECFG.mode + "|" + ECFG.ch + "|" + ECFG.pause + "|" + chsVus().join(",");
  if (cle === EC.cle && EC.l.length) return;
  arreterEc();
  EC.cle = cle; EC.l = listeEcoute(); EC.j = 0;
  const pos = ECFG.pos[ECFG.mode + "|" + ECFG.ch] | 0;
  EC.i = pos < EC.l.length ? pos : 0;
}
function vueEcoute() {
  const h = $("v-ecoute");
  majListeEc();
  const n = EC.l.length, vx = voixFr();
  h.innerHTML = `<div class="fhead"><h2>Écoute</h2><p>${n ? pl(n, "élément") + " · environ " + Math.max(1, dureeEc(EC.l)) + " min" : ""}</p></div>
    <div class="modes"><div class="seg" role="group" aria-label="Contenu">${MODES_EC.map(([k, t]) => `<button type="button" data-ec="mode" data-v="${k}" aria-pressed="${ECFG.mode === k}">${t}</button>`).join("")}</div></div>
    <div class="lchips" role="group" aria-label="Chapitre"><button type="button" data-ec="ch" data-v="" aria-pressed="${!ECFG.ch}">Tous</button>${chsVus().map((c) => `<button type="button" data-ec="ch" data-v="${c}" aria-pressed="${ECFG.ch === c}">${esc(COURTS[c])}</button>`).join("")}</div>
    ${!VOIX_OK && !AUDIO_OK ? `<p class="tip">Lecture vocale indisponible sur cet appareil : lecture à l'écran, élément par élément.</p>` : ""}
    ${n ? `<div class="ec-lect" id="ec-lect"></div>
    <div class="ec-regl">
      <div><span class="ec-lab">Vitesse</span><div class="seg" role="group" aria-label="Vitesse">${[0.8, 1, 1.2, 1.5].map((v) => `<button type="button" data-ec="vit" data-v="${v}" aria-pressed="${ECFG.vit === v}">×${String(v).replace(".", ",")}</button>`).join("")}</div></div>
      ${ECFG.mode !== "fiche" ? `<div><span class="ec-lab">Temps pour répondre</span><div class="seg" role="group" aria-label="Temps pour répondre">${[3, 5, 8].map((v) => `<button type="button" data-ec="pause" data-v="${v}" aria-pressed="${ECFG.pause === v}">${v} s</button>`).join("")}</div></div>` : ""}
      ${(AUDIO_OK ? 1 : 0) + vx.length > 1 ? `<label class="ec-voix"><span class="ec-lab">Voix</span><select data-ec="voix">${AUDIO_OK ? `<option value=""${ECFG.voix === "" ? " selected" : ""}>Voix du site</option>` : ""}${vx.map((v) => `<option value="${esc(v.name)}"${v.name === ECFG.voix ? " selected" : ""}>${esc(v.name.replace(/^(Microsoft|Google)\s*/, ""))} (appareil)</option>`).join("")}</select></label>` : ""}
    </div>
    <details class="ec-liste"><summary>Liste des éléments</summary><ol>${EC.l.map((it, k) => `<li><button type="button" data-ec="aller" data-v="${k}"${k === EC.i ? ' aria-current="true"' : ""}><span>${esc(it.titre)}</span><small>${esc(it.sous)}</small></button></li>`).join("")}</ol></details>` : `<p class="vide-d">Rien à écouter dans cette sélection.</p>`}`;
  if (n) lecteurEc();
}
const ICO_EC = {
  lire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
  prec: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 5v14M18 6l-8 6 8 6z"/></svg>',
  suiv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 5v14M6 6l8 6-8 6z"/></svg>',
  pip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><rect x="12" y="11.5" width="7" height="5.5" rx="1" fill="currentColor"/></svg>',
  ouvrir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h5v5M20 4l-7 7M9 20H4v-5M4 20l7-7"/></svg>',
  fermer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  rep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/></svg>'
};
/* zone du lecteur : seule partie redessinée pendant la lecture */
function lecteurEc() {
  majMini();
  const z = $("ec-lect");
  if (!z) return;
  const it = EC.l[EC.i], seg = it.s[EC.j] || it.s[0], n = EC.l.length;
  const qi = it.s.findIndex((s) => s.attente), q = it.s[qi];
  const attente = EC.fin > Date.now() && EC.j === qi;
  const rep = it.s.filter((s, k) => k > qi && k <= EC.j).map((s) => s.t).join(" ");
  const corps = q ? `<p class="ec-q">${esc(q.t)}</p>${EC.j > qi ? `<p class="ec-r">${esc(rep)}</p>` : `<p class="ec-r cache">${attente ? "Réponse dans " + Math.ceil((EC.fin - Date.now()) / 1000) + " s" : "Réponse après le temps de recherche"}</p>`}`
    : `<p class="ec-t">${esc(seg.t)}</p>`;
  z.innerHTML = `<p class="ec-sous">${esc(it.sous)} · ${EC.i + 1}/${n}</p><h3 class="ec-titre">${esc(it.titre)}</h3>
    <div class="ec-corps" aria-live="polite">${corps}</div>
    <div class="meter"><i style="width:${(100 * (EC.i + (EC.j + 1) / it.s.length) / n).toFixed(1)}%"></i></div>
    <div class="ec-cmd"><button type="button" class="ec-b" data-ec="prec" aria-label="Élément précédent"${EC.i ? "" : " disabled"}>${ICO_EC.prec}</button>
      <button type="button" class="ec-b" data-ec="rep" aria-label="Répéter l'élément">${ICO_EC.rep}</button>
      <button type="button" class="ec-b ec-jouer" data-ec="jouer" aria-label="${EC.joue ? "Pause" : "Lecture"}">${EC.joue ? ICO_EC.pause : ICO_EC.lire}</button>
      <button type="button" class="ec-b" data-ec="suiv" aria-label="Élément suivant"${EC.i + 1 < n ? "" : " disabled"}>${ICO_EC.suiv}</button>
      ${VOIX_OK || AUDIO_OK ? "" : `<button type="button" class="ec-b" data-ec="pas" aria-label="Segment suivant">${ICO_EC.suiv}</button>`}</div>`;
  document.querySelectorAll("#v-ecoute .ec-liste [data-ec=aller]").forEach((b) => { if (+b.dataset.v === EC.i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
  if ("mediaSession" in navigator) try {
    navigator.mediaSession.metadata = new MediaMetadata({ title: it.titre, artist: "Hématologie · " + it.sous, album: "Écoute" });
    navigator.mediaSession.playbackState = EC.joue ? "playing" : "paused";
  } catch (e) {}
}
function arreterEc(garder) {
  EC.jeton++; clearTimeout(EC.t); clearInterval(EC.tic); EC.fin = 0;
  if (VOIX_OK) try { speechSynthesis.cancel(); } catch (e) {}
  if (EC.audio) try { EC.audio.onended = EC.audio.onerror = null; EC.audio.pause(); } catch (e) {}
  if (!garder) { EC.joue = false; libererVerrou(); }
}
async function verrouEcran() { try { if ("wakeLock" in navigator && !EC.verrou) { EC.verrou = await navigator.wakeLock.request("screen"); EC.verrou.addEventListener("release", () => { EC.verrou = null; }); } } catch (e) {} }
function libererVerrou() { try { if (EC.verrou) EC.verrou.release(); } catch (e) {} EC.verrou = null; }
function jouerEc() {
  if ((!VOIX_OK && !AUDIO_OK) || !EC.l.length) return;
  if (AUDIO_OK && !EC.audio) EC.audio = new Audio(); // créé pendant l'appui : iOS autorise ensuite les lectures enchaînées
  EC.joue = true; EC.actif = true; verrouEcran(); dire1();
}
/* lit le segment courant, puis attend son silence, puis passe au suivant */
function dire1() {
  arreterEc(true);
  const jeton = EC.jeton, it = EC.l[EC.i], seg = it && it.s[EC.j];
  if (!seg) { EC.joue = false; libererVerrou(); lecteurEc(); return; }
  ECFG.pos[ECFG.mode + "|" + ECFG.ch] = EC.i; ecSave();
  lecteurEc();
  let fini = false;
  const apres = () => {
    if (fini || jeton !== EC.jeton) return; fini = true;
    const p = seg.p * 1000 / (seg.attente ? 1 : ECFG.vit);
    if (seg.attente) { EC.fin = Date.now() + p; EC.tic = setInterval(() => { if (jeton === EC.jeton) lecteurEc(); }, 250); lecteurEc(); }
    EC.t = setTimeout(() => { if (jeton !== EC.jeton) return; clearInterval(EC.tic); EC.fin = 0; avancerEc(); }, p);
  };
  const f = fichierAudio(seg.t);
  if (f && EC.audio) {
    const a = EC.audio, repli = () => { if (jeton !== EC.jeton) return; a.onended = a.onerror = null; parlerEc(seg, apres); };
    a.onended = apres; a.onerror = repli;
    a.src = f; a.playbackRate = ECFG.vit; a.preservesPitch = true;
    const pr = a.play(); if (pr && pr.catch) pr.catch((e) => { if (e && e.name === "NotAllowedError") { arreterEc(); lecteurEc(); } else repli(); });
    return;
  }
  if (!VOIX_OK) { apres(); return; }
  parlerEc(seg, apres);
}
function parlerEc(seg, apres) {
  const u = new SpeechSynthesisUtterance(seg.t);
  u.lang = "fr-FR"; u.rate = ECFG.vit;
  const v = voixFr(), choix = v.find((x) => x.name === ECFG.voix) || v[0];
  if (choix) u.voice = choix;
  u.onend = apres;
  u.onerror = (e) => { if (e.error !== "interrupted" && e.error !== "canceled") apres(); };
  speechSynthesis.speak(u);
}
function avancerEc() {
  const it = EC.l[EC.i];
  if (EC.j + 1 < it.s.length) EC.j++;
  else if (EC.i + 1 < EC.l.length) { EC.i++; EC.j = 0; }
  else { EC.joue = false; libererVerrou(); EC.j = it.s.length - 1; ECFG.pos[ECFG.mode + "|" + ECFG.ch] = 0; ecSave(); lecteurEc(); toast("Écoute terminée"); return; }
  if (EC.joue) dire1(); else lecteurEc();
}
function allerEc(i) {
  EC.i = Math.max(0, Math.min(EC.l.length - 1, i)); EC.j = 0;
  ECFG.pos[ECFG.mode + "|" + ECFG.ch] = EC.i; ecSave();
  if (EC.joue) dire1(); else lecteurEc();
}
if ("mediaSession" in navigator) try {
  navigator.mediaSession.setActionHandler("play", () => { if (EC.l.length) { jouerEc(); } });
  navigator.mediaSession.setActionHandler("pause", () => { arreterEc(); lecteurEc(); });
  navigator.mediaSession.setActionHandler("nexttrack", () => allerEc(EC.i + 1));
  navigator.mediaSession.setActionHandler("previoustrack", () => allerEc(EC.i - 1));
} catch (e) {}
if (VOIX_OK) speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", () => { if (vue === "ecoute" && !EC.joue) vueEcoute(); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && EC.joue) verrouEcran(); });

/* ---------- mini-lecteur : l'écoute continue pendant les autres onglets (Cas, QCM…) ----------
   Bandeau flottant au-dessus de la barre du bas (en bas à droite sur ordinateur), et sur les navigateurs qui le permettent
   (Chrome, Edge sur ordinateur : Document Picture-in-Picture) une fenêtre flottante au-dessus des autres applications. */
const PIP_OK = "documentPictureInPicture" in window;
let PIP = null, miniFerme = false;
function miniHtml(fenetre) {
  const it = EC.l[EC.i]; if (!it) return "";
  const seg = it.s[EC.j] || it.s[0], qi = it.s.findIndex((x) => x.attente), q = it.s[qi];
  const attente = EC.fin > Date.now() && EC.j === qi;
  const txt = q ? (EC.j > qi ? it.s.filter((x, k) => k > qi && k <= EC.j).map((x) => x.t).join(" ") : q.t) : seg.t;
  const pct = (100 * (EC.i + (EC.j + 1) / it.s.length) / EC.l.length).toFixed(1);
  return `<div class="ecm${fenetre ? " ecm-f" : ""}${EC.joue ? " joue" : ""}"><i class="ecm-prog" style="width:${pct}%"></i>
    <div class="ecm-txt"><small>${esc(it.sous)} · ${EC.i + 1}/${EC.l.length}${attente ? ` · réponse dans ${Math.ceil((EC.fin - Date.now()) / 1000)} s` : q && EC.j > qi ? " · réponse" : ""}</small><b>${esc(it.titre)}</b><span>${esc(txt)}</span></div>
    <div class="ecm-cmd"><button type="button" class="ecm-b" data-ecm="prec" aria-label="Élément précédent"${EC.i ? "" : " disabled"}>${ICO_EC.prec}</button>
      <button type="button" class="ecm-b ecm-jouer" data-ecm="jouer" aria-label="${EC.joue ? "Pause" : "Lecture"}">${EC.joue ? ICO_EC.pause : ICO_EC.lire}</button>
      <button type="button" class="ecm-b" data-ecm="suiv" aria-label="Élément suivant"${EC.i + 1 < EC.l.length ? "" : " disabled"}>${ICO_EC.suiv}</button>
      ${fenetre ? "" : `${PIP_OK ? `<button type="button" class="ecm-b ecm-p" data-ecm="pip" aria-label="Fenêtre flottante" title="Fenêtre flottante">${ICO_EC.pip}</button>` : ""}
      <button type="button" class="ecm-b ecm-p" data-ecm="ouvrir" aria-label="Ouvrir l'écoute" title="Ouvrir l'écoute">${ICO_EC.ouvrir}</button>
      <button type="button" class="ecm-b ecm-p" data-ecm="fermer" aria-label="Arrêter et fermer" title="Arrêter et fermer">${ICO_EC.fermer}</button>`}</div></div>`;
}
function majMini() {
  let z = $("ec-mini");
  const voir = EC.l.length && EC.actif && !miniFerme && vue !== "ecoute" && !PIP;
  if (!voir) { if (z) z.hidden = true; document.body.classList.remove("ec-mini-on"); }
  else {
    if (!z) { z = document.createElement("div"); z.id = "ec-mini"; z.setAttribute("role", "region"); z.setAttribute("aria-label", "Écoute en cours"); document.body.append(z); }
    z.hidden = false; z.innerHTML = miniHtml(false); document.body.classList.add("ec-mini-on");
  }
  if (PIP) { const r = PIP.document.getElementById("ec-pip"); if (r) r.innerHTML = EC.l.length ? miniHtml(true) : ""; }
}
async function ouvrirPip() {
  if (!PIP_OK || PIP) return;
  try {
    PIP = await documentPictureInPicture.requestWindow({ width: 380, height: 210 });
    const d = PIP.document;
    for (const l of document.querySelectorAll('link[rel="stylesheet"]')) { const c = d.createElement("link"); c.rel = "stylesheet"; c.href = l.href; d.head.append(c); }
    d.documentElement.setAttribute("data-theme", document.documentElement.getAttribute("data-theme") || "light");
    if (document.documentElement.dataset.nuance) d.documentElement.dataset.nuance = document.documentElement.dataset.nuance;
    d.title = "Écoute · Hématologie";
    d.body.className = "ecm-corps"; d.body.innerHTML = '<div id="ec-pip"></div>';
    d.addEventListener("click", clicMini);
    PIP.addEventListener("pagehide", () => { PIP = null; majMini(); });
    majMini();
  } catch (e) { PIP = null; toast("Fenêtre flottante indisponible"); }
}
function clicMini(e) {
  const b = e.target.closest("[data-ecm]"); if (!b) return;
  const a = b.dataset.ecm;
  if (a === "jouer") { if (EC.joue) { arreterEc(); lecteurEc(); } else jouerEc(); }
  else if (a === "prec") allerEc(EC.i - 1);
  else if (a === "suiv") allerEc(EC.i + 1);
  else if (a === "pip") ouvrirPip();
  else if (a === "ouvrir") location.hash = "#ecoute";
  else if (a === "fermer") { arreterEc(); EC.actif = false; lecteurEc(); }
}
document.addEventListener("click", clicMini);
addEventListener("hashchange", () => { miniFerme = false; majMini(); });
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-ec]");
  if (!b || b.tagName === "SELECT") return;
  const a = b.dataset.ec, v = b.dataset.v;
  if (a === "mode" || a === "ch") { ECFG[a] = v; ecSave(); vueEcoute(); }
  else if (a === "vit" || a === "pause") { ECFG[a] = +v; ecSave(); const joue = EC.joue; if (a === "pause") { EC.cle = ""; vueEcoute(); } else { document.querySelectorAll('#v-ecoute [data-ec=vit]').forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === v)); if (joue) dire1(); } }
  else if (a === "jouer") { if (EC.joue) { arreterEc(); lecteurEc(); } else jouerEc(); }
  else if (a === "prec") allerEc(EC.i - 1);
  else if (a === "suiv") allerEc(EC.i + 1);
  else if (a === "rep") allerEc(EC.i);
  else if (a === "aller") { allerEc(+v); $("ec-lect").scrollIntoView({ block: "nearest", behavior: doux() }); }
  else if (a === "pas") avancerEc();
});
document.addEventListener("change", (e) => { if (e.target.dataset && e.target.dataset.ec === "voix") { ECFG.voix = e.target.value; ecSave(); if (EC.joue) dire1(); } });

/* séance du jour : cas, QCM et cartes mélangés, le moins su d'abord */
function seance() {
  const r = reponses(), poids = (k) => (aRevoir(k) ? 0 : !S.f[k] ? 1 : su(k) ? 3 : 2);
  const cq = shuf(H.cas.filter((c) => vu(c.ch)).flatMap((c) => c.qs.map((_, i) => [c, i]))).sort((a, b) => poids(cleCas(...a)) - poids(cleCas(...b))).slice(0, 5);
  const pq = (q) => (r[q.id] ? (r[q.id].j ? 3 : 0) : 1);
  const qs = shuf(QS.filter((q) => vu(q.ch))).sort((a, b) => pq(a) - pq(b)).slice(0, 7);
  const defs = shuf(H.lexique.filter((t) => vu(t.ch))).sort((a, b) => poids("l:" + a.id) - poids("l:" + b.id)).slice(0, 4);
  const items = shuf([...cq.map(([c, i], n) => (n % 2 ? itemR(c, i) : carteCas(c, i))), ...qs.map(itemQ), ...defs.map(carteDef)]);
  lancer("programme", items);
}
function serieErreurs() {
  const r = reponses(), l = shuf(QS.filter((q) => vu(q.ch) && r[q.id] && !r[q.id].j)).slice(0, 30);
  lancer("qcm", l.map(itemQ));
}

/* ---------- actions ---------- */
document.addEventListener("click", (e) => {
  const d = e.target.closest("[data-def]");
  if (d) { e.preventDefault(); ouvrirDef(d.dataset.def, d); return; }
  const p = $("defpop");
  if (p && !p.hidden && !p.contains(e.target)) fermerDef();
  const b = e.target.closest("[data-act]");
  if (!b || b.tagName === "INPUT") return;
  const act = b.dataset.act, s = SER[vue];
  if (act === "fermer-def") fermerDef(true);
  else if (act === "facon") choisirFacon(b.dataset.v);
  else if (act === "pas") allerPas(b.closest(".etp"), +b.dataset.n);
  else if (act === "pas-plus" || act === "pas-moins") { const et = b.closest(".etp"); allerPas(et, +et.dataset.pas + (act === "pas-plus" ? 1 : -1)); }
  else if (act === "bloc") {
    const id = b.dataset.b, i = S.b.indexOf(id);
    if (i >= 0) S.b.splice(i, 1); else S.b.push(id);
    save();
    const fait = i < 0;
    b.classList.toggle("fait", fait); b.setAttribute("aria-pressed", String(fait)); b.querySelector("span").textContent = fait ? "Bloc acquis" : "Marquer comme acquis";
    const ch = chsVus().find((c) => H.fiches[c].blocs.some((x) => x.id === id));
    if (ch) { const a = avancement(ch), ac = document.querySelector(`#v-fiches .chips a[href="#fiches/${ch}"]`); if (ac) { ac.querySelector("small").textContent = a.blocs + "/" + a.nb; ac.classList.toggle("fait", a.blocs === a.nb); } const t = document.querySelector("#v-fiches .fich-tete p"); if (t) t.textContent = a.blocs + " / " + pl(a.nb, "bloc acquis", "blocs acquis"); }
    try { if (window.Compte) window.Compte.noterActivite(); } catch (x) {}
  }
  else if (act === "verif-ch") lancer("qcm", shuf(QS.filter((q) => q.ch === b.dataset.ch)).slice(0, 10).map(itemQ));
  else if (act === "compat") { COMPAT[b.dataset.c] = b.dataset.v; majCompat(); }
  else if (act === "seance") seance();
  else if (act === "erreurs") serieErreurs();
  else if (act === "effacer") { const z = document.createElement("div"); z.className = "tip"; z.setAttribute("role", "alert"); z.innerHTML = `<p>Effacer les blocs acquis, les cartes et les examens blancs de ce module ? Les réponses aux QCM restent dans « À revoir » et « Mes erreurs ».</p><div class="btns" style="margin:0"><button class="btn btn-danger" type="button" data-act="effacer2">Effacer</button><button class="btn" type="button" data-act="annuler">Annuler</button></div>`; b.replaceWith(z); z.querySelector("button").focus(); }
  else if (act === "effacer2") { S.b = []; S.f = {}; S.qbest = S.qn = null; S.ex = []; save(); rafraichir(); toast("Progression effacée"); }
  else if (act === "annuler") rafraichir();
  else if (act === "cas-mode") { CFG.mode = b.dataset.v; rafraichir(); }
  else if (act === "cas-ch") { CFG.ch = b.dataset.v; if (arg.length) history.replaceState(null, "", "#cas"); arg = []; rafraichir(); }
  else if (act === "cas-go") {
    const l = casFiltres();
    if (CFG.mode === "reflexes") lancer("cas", shuf(l.flatMap((c) => c.qs.map((_, i) => carteCas(c, i)))));
    else if (CFG.mode === "rappel") lancer("cas", l.flatMap((c) => c.qs.map((_, i) => itemR(c, i))));
    else lancer("cas", l.flatMap((c) => [...c.qs.map((_, i) => itemQ(Q.get(c.id + "-" + i))), itemQ(Q.get(c.id + "-m"))]));
  }
  else if (act === "voir-rep") { const z = b.closest("[data-cas]"), c = CAS[z.dataset.cas], i = +z.dataset.i; z.querySelector("dd").innerHTML = contenuRep(c, c.qs[i], i); lierTout(z); }
  else if (act === "juge-tab") { const z = b.closest("[data-cas]"), c = CAS[z.dataset.cas], i = +z.dataset.i; juger(cleCas(c, i), +b.dataset.n); z.querySelector(".etat-p").outerHTML = point(cleCas(c, i)); b.parentElement.innerHTML = boutonsJuge(cleCas(c, i)); const t = document.querySelector("#v-cas .fhead p"); if (t) { const ks = CQ(); t.textContent = ks.filter(su).length + " / " + ks.length + " réponses sues"; } }
  else if (act === "q-cfg") { const v = b.dataset.v; QCFG[b.dataset.k] = /^\d+$/.test(v) ? +v : v; rafraichir(); }
  else if (act === "q-ch") { const v = b.dataset.v; if (!v) QCFG.chs.clear(); else if (QCFG.chs.has(v)) QCFG.chs.delete(v); else QCFG.chs.add(v); rafraichir(); }
  else if (act === "q-go") { const r = reponses(), p = (q) => (r[q.id] ? (r[q.id].j ? 2 : 0) : 1); lancer("qcm", shuf(qFiltres()).sort((a, c) => p(a) - p(c)).slice(0, QCFG.n).map(itemQ)); }
  else if (act === "ex-go") lancer("qcm", composerExam(QCFG.exn), { exam: true });
  else if (act === "k-paquet") { KCFG.paquet = b.dataset.v; if (KCFG.paquet === "cas" && KCFG.ch && !H.ccCas.includes(KCFG.ch)) KCFG.ch = ""; rafraichir(); }
  else if (act === "k-ch") { KCFG.ch = b.dataset.v; rafraichir(); }
  else if (act === "k-go") lancer("cartes", shuf(cartesDe()));
  else if (act === "k-go20") { const p = (c) => (aRevoir(c.key) ? 0 : !S.f[c.key] ? 1 : su(c.key) ? 3 : 2); lancer("cartes", shuf(cartesDe()).sort((a, c) => p(a) - p(c)).slice(0, 20)); }
  else if (!s) return;
  else if (act === "quitter") { SER[vue] = null; if (s.exam) clearInterval(tExam); afficher(); scrollTo({ top: 0 }); }
  else if (act === "opt") {
    const it = s.items[s.i], k = +b.dataset.k;
    if (it.fini) return;
    if (it.q.multi) { const i = it.sel.indexOf(k); if (i >= 0) it.sel.splice(i, 1); else it.sel.push(k); }
    else if (s.exam && it.sel.includes(k)) it.sel = [];
    else it.sel = [k];
    if (!it.q.multi && !s.exam) { validerQ(it); return; }
    hote().querySelectorAll(".opt").forEach((x) => x.setAttribute("aria-pressed", String(it.sel.includes(+x.dataset.k))));
    const v = hote().querySelector('[data-act="valider"]');
    if (v) v.disabled = !it.sel.length;
    if (s.exam) { const n = hote().querySelector(`.exam-n button[data-n="${s.i}"]`); if (n) n.classList.toggle("fait", it.sel.length > 0); }
  }
  else if (act === "valider") validerQ(s.items[s.i]);
  else if (act === "suivant") suivant();
  else if (act === "tourner") { const it = s.items[s.i]; it.tourne = true; rendreSerie(hote()); }
  else if (act === "comparer") { const it = s.items[s.i]; it.txt = $("rap").value; it.ouvert = true; rendreSerie(hote()); hote().querySelector(".fb").scrollIntoView({ block: "nearest", behavior: doux() }); }
  else if (act === "juge") { const it = s.items[s.i], n = +b.dataset.n; juger(it.key, n); s.res[s.i] = n; if (n === 0 && !it.deuxieme && s.items.length < 80) s.items.push(Object.assign({}, it, { tourne: false, ouvert: false, txt: "", deuxieme: true })); suivant(); }
  else if (act === "refaire") { const l = s.items.filter((x, i) => x.k === "q" && s.res[i] !== true).map((x) => itemQ(x.q)); SER[vue] = null; lancer(vue, l); }
  else if (act === "ex-i") { s.i = +b.dataset.n; s.confirme = ""; rendreSerie(hote()); }
  else if (act === "ex-prec") { s.i = Math.max(0, s.i - 1); s.confirme = ""; rendreSerie(hote()); scrollTo({ top: 0 }); }
  else if (act === "ex-suiv") { s.i = Math.min(s.items.length - 1, s.i + 1); s.confirme = ""; rendreSerie(hote()); scrollTo({ top: 0 }); }
  else if (act === "ex-fin") { const v = s.items.filter((x) => !x.sel.length).length; if (!v) { terminerExam(); return; } s.confirme = `${pl(v, "question")} sans réponse. Terminer l'examen ?`; rendreSerie(hote()); hote().querySelector("[role=alert]").scrollIntoView({ block: "nearest", behavior: doux() }); }
  else if (act === "ex-fin2") terminerExam();
  else if (act === "ex-continuer") { s.confirme = ""; rendreSerie(hote()); }
});
document.addEventListener("change", (e) => {
  const a = e.target.dataset && e.target.dataset.act;
  if (a === "cas-rev") { CFG.rev = e.target.checked; rafraichir(); }
  else if (a === "cas-masque") { CFG.masque = e.target.checked; rafraichir(); }
  else if (a === "k-rev") { KCFG.rev = e.target.checked; rafraichir(); }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { fermerDef(true); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName)) return;
  const s = SER[vue];
  if (!s || s.bilan) return;
  const it = s.items[s.i];
  if (it.k === "q") {
    const i = /^[1-8]$/.test(e.key) ? +e.key - 1 : /^[a-h]$/i.test(e.key) ? e.key.toLowerCase().charCodeAt(0) - 97 : -1;
    if (i >= 0 && i < it.ordre.length && !it.fini) { const b = hote().querySelectorAll(".opt")[i]; if (b) { b.click(); e.preventDefault(); } }
    else if (e.key === "Enter" && document.activeElement.tagName !== "BUTTON" && document.activeElement.tagName !== "A") { const b = hote().querySelector('[data-act="suivant"]') || hote().querySelector('[data-act="valider"]:not(:disabled)') || hote().querySelector('[data-act="ex-suiv"]'); if (b) { b.click(); e.preventDefault(); } }
  } else if (it.k === "f") {
    if (!it.tourne && (e.key === " " || e.key === "Enter")) { const b = hote().querySelector('[data-act="tourner"]'); if (b) { b.click(); e.preventDefault(); } }
    else if (it.tourne && /^[1-3]$/.test(e.key)) { const b = hote().querySelector(`[data-act="juge"][data-n="${+e.key - 1}"]`); if (b) b.click(); }
  } else if (it.k === "r" && it.ouvert && /^[1-3]$/.test(e.key)) { const b = hote().querySelector(`[data-act="juge"][data-n="${+e.key - 1}"]`); if (b) b.click(); }
});
addEventListener("scroll", () => { if (innerWidth >= 700) fermerDef(); }, { passive: true });

/* ---------- démarrage et synchronisation ---------- */
addEventListener("catalogue", (e) => { const av = JSON.stringify([...masques]); lireMasques(e.detail); if (JSON.stringify([...masques]) !== av && !SER[vue]) rafraichir(); });
addEventListener("compte-pret", () => { const t = S.t; lireEtat(); if (S.t !== t && !SER[vue]) rafraichir(); });
try { localStorage.setItem("maitrise:" + ID, String(maitrisePct())); } catch (e) {}
afficher();
})();
