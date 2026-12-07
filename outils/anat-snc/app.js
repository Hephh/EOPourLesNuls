/* Anatomie du SNC : moteur de la page (programme, fiches, annales et CC blanc, QCM, jeux, cartes, écoute, lexique).
   Copie adaptée du moteur de la physiologie du SN (outils/physio-sn/app.js) : même état, mêmes séries, même écoute.
   Données : donnees.js (QCM), annales.js (sujets, annales, H.questions), lexique.js (et H.aides), schemas.js (planches à légender),
   fiches.js ; jeux.js (window.creerJeux : onglet Jeux, comparaison tolérante des légendes écrites). Aucun dessin anatomique propre au
   site : seulement des planches sous licence libre, créditées sous chaque figure.
   État sur l'appareil (localStorage « anat-snc », champ t), synchronisé avec le compte par Compte.enregistrerModule : b blocs acquis,
   f cartes (répétition espacée), qbest/qn meilleure série, ex examens blancs QCM, cc copies de CC blanc { id, d, s, m }, j jeux.
   Chaque question corrigée passe par Compte.noterReponse : « À revoir », « Mes erreurs », maîtrise par chapitre. */
(function () {
"use strict";
const H = window.ANATSNC, ID = H.id;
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

/* ---------- typographie : jamais de « ? », « ! », « : », « ; » ou « » » seul en début de ligne ----------
   Espace insécable posée à l'affichage seulement (les données et les fichiers audio ne changent pas). */
const INSEC = /(?<=\S) (?=[?!;:»])/g;
function insecables(racine) {
  const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (/^(TEXTAREA|SCRIPT|STYLE|INPUT)$/.test(n.parentNode && n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  for (let n = w.nextNode(); n; n = w.nextNode()) if (/ [?!;:»]|« /.test(n.data)) n.data = n.data.replace(INSEC, (m, i, t) => (t[i + 1] === ":" ? "\u00a0" : "\u202f")).replace(/« /g, "«\u00a0");
}
new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) insecables(n.nodeType === 1 ? n : n.parentNode || document.body); }).observe(document.body, { childList: true, subtree: true });
insecables(document.body);

/* ---------- chapitres masqués par l'admin (Admin ▸ Organisation) ---------- */
let masques = new Set();
function lireMasques(c) { masques = new Set(c && c.masques && Array.isArray(c.masques[ID]) ? c.masques[ID] : []); }
try { lireMasques(JSON.parse(localStorage.getItem("catalogue") || "null")); } catch (e) {}
const vu = (ch) => !masques.has(ch);
const chsVus = () => CHS.filter(vu);
const chsCas = () => H.ccCas.filter(vu);

/* ---------- état ---------- */
const S = { t: 0, b: [], f: {}, qbest: null, qn: null, ex: [], cc: [], j: {} };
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
    S.cc = Array.isArray(r.cc) ? r.cc.filter((x) => x && typeof x.id === "string" && Number.isFinite(x.s) && Number.isFinite(x.m) && x.m > 0).slice(-20) : [];
    S.j = {};
    if (r.j && typeof r.j === "object") for (const [k, v] of Object.entries(r.j)) if (v && Number.isFinite(v.b)) S.j[k] = { b: Math.max(0, Math.min(100, Math.round(v.b))), n: Math.max(0, v.n | 0), d: typeof v.d === "string" ? v.d.slice(0, 10) : "" };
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
const sigle = (v) => /\d|[A-Z].*[A-Z]/.test(v);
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
const AIDES = H.aides || {}, CLE_AIDE = "anat-snc-aide";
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
    + ((f === "schema" || tout) && schemaDe(t.id) ? figure(a.f, { bulle: true }) : "");
}
function ouvrirDef(id, el) {
  const t = LEX[id], p = $("defpop");
  if (!t) return;
  if (el && !p.contains(el)) defOrigine = el;
  defId = id;
  const l = faconsDe(id), f = l.some(([k]) => k === facon) ? facon : "def";
  p.innerHTML = `<button class="x" type="button" data-act="fermer-def" aria-label="Fermer la définition">×</button><h3>${esc(t.t)}</h3>${l.length ? `<div class="facons" role="group" aria-label="Explication">${l.map(([k, n]) => `<button type="button" data-act="facon" data-v="${k}" aria-pressed="${k === f}">${n}</button>`).join("")}</div>` : ""}<div class="def-c">${corpsDef(t, f)}</div>${vu(t.ch) ? `<p class="lien"><a href="#fiches/${t.ch}">Fiche : ${esc(NOMS[t.ch])}</a></p>` : ""}`;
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

/* ---------- planches (schémas des fiches) ----------
   Image sous licence libre, traits et cases numérotées (schemas.js), légende en liste dessous et crédit. Toucher une ligne de la
   légende ou une case met les deux en valeur ; « Masquer les légendes » cache les noms pour s'interroger (toucher une ligne la révèle). */
const creditHtml = (cr) => (cr ? `<small class="fig-cr">Illustration : <a href="${cr.u}" target="_blank" rel="noopener">${esc(cr.n)}</a>, licence <a href="${cr.lu}" target="_blank" rel="noopener">${esc(cr.l)}</a>${cr.m ? ", " + esc(cr.m) : ""}</small>` : "");
function figure(id, o) {
  const s = H.schemas[id];
  if (!s) return "";
  o = o || {};
  const p = H.planches[s.planche];
  if (!p) return `<figure class="fig">${s.svg}<figcaption>${esc(s.l)}${creditHtml(s.cr)}</figcaption></figure>`;
  const rang = H.ordrePlanche(p.id), num = (i) => (p.sym ? p.sym[i] : String(rang.indexOf(i) + 1));
  const masque = !!o.masque;
  const outils = o.bulle ? "" : `<div class="pl-outils"><button class="btn btn-sm" type="button" data-act="pl-masque" aria-pressed="${masque}">${masque ? "Afficher les légendes" : "Masquer les légendes"}</button><a class="btn btn-sm" href="#jeux/pl/${p.id}">S'entraîner sur ce schéma</a></div>`;
  return `<figure class="fig pl-fig${masque ? " masque" : ""}" data-pl="${p.id}">${s.svg}${outils}<ol class="pl-leg${p.sym ? " sym" : ""}" aria-label="Légende">${rang.map((i) => `<li><button type="button" class="pl-li" data-act="pl-li" data-i="${i}" aria-pressed="false"><span class="pl-n">${esc(num(i))}</span><span class="pl-nom">${esc(p.cibles[i].n)}</span></button></li>`).join("")}</ol><figcaption>${esc(s.l)}${creditHtml(s.cr)}</figcaption></figure>`;
}
/* une ligne de la légende et sa case, mises en valeur ensemble (et la ligne révélée si les légendes sont masquées) */
function surligner(fig, i) {
  fig.querySelectorAll(".pl-svg .on").forEach((x) => x.classList.remove("on"));
  fig.querySelectorAll(`.pl-svg [data-i="${i}"]`).forEach((x) => x.classList.add("on"));
  fig.querySelectorAll(".pl-li").forEach((b) => { const oui = +b.dataset.i === i; b.setAttribute("aria-pressed", String(oui)); if (oui) b.parentElement.classList.add("vu"); });
}
const animOk = () => document.documentElement.dataset.anim !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- navigation ---------- */
const VUES = ["programme", "fiches", "annales", "qcm", "jeux", "cartes", "ecoute", "lexique"];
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
  ({ programme: vueProgramme, fiches: vueFiches, annales: vueAnnales, qcm: vueQcm, jeux: () => J.vueJeux(a), cartes: vueCartes, ecoute: vueEcoute, lexique: vueLexique })[v]();
  document.title = ({ programme: "Anatomie du SNC", fiches: "Fiches", annales: "Annales et CC blanc", qcm: "QCM", jeux: "Jeux", cartes: "Cartes", ecoute: "Écoute", lexique: "Lexique" })[v] + (v === "programme" ? "" : " · Anatomie du SNC") + " · EOPour les nuls";
  const cible = (v === "fiches" && a[1] && $("bl-" + a[1])) || (v === "lexique" && a[0] && $("lx-" + a[0])) || (v === "annales" && a[0] && CAS[a[0]] && !SER.annales && $("cas-" + a[0])) || (v === "jeux" && a[0] === "nerfs" && !J.enCours() && $("jx-nerfs"));
  if (cible) cible.scrollIntoView({ block: "start" });
  else if (change || focus) scrollTo({ top: 0 });
  if (focus && !cible) $("vue").focus({ preventScroll: true });
}
const rafraichir = () => { const y = scrollY; afficher(); scrollTo({ top: y }); };
addEventListener("hashchange", () => afficher(true));

/* ---------- programme ----------
   Progression dessinée comme un axone myélinisé (même tracé que la physiologie du SN) : étapes = nœuds de Ranvier ; à l'ouverture,
   l'influx saute de nœud en nœud jusqu'à la dernière étape atteinte. */
const ROUTE = "M16,74 C42,100 72,98 98,74 C124,50 150,36 180,52 C208,68 224,96 254,88 C284,80 302,50 344,54";
let routeVue = false;
const meilleurCC = () => (S.cc.length ? S.cc.reduce((m, x) => Math.max(m, x.s / x.m), 0) : 0);
function vueProgramme() {
  const h = $("v-programme");
  if (SER.programme) { rendreSerie(h); return; }
  const r = reponses(), bl = BLOCS(), cq = CQ(), qs = QS.filter((q) => vu(q.ch));
  const pF = bl.length ? bl.filter((b) => S.b.includes(b)).length / bl.length : 0, pC = cq.length ? cq.filter(su).length / cq.length : 0;
  const pQ = qs.length ? qs.filter((q) => r[q.id] && r[q.id].j).length / qs.length : 0;
  const bCC = meilleurCC(), err = qs.filter((q) => r[q.id] && !r[q.id].j).length;
  const st = [["fiches", "Fiches", pF], ["annales/tableau", "Annales", pC], ["qcm", "QCM", pQ], ["annales/cc", "CC blanc", bCC]];
  const tot = (pF + pC + pQ + bCC) / 4, nPl = Object.values(H.planches).filter((p) => vu(p.ch)).length;
  const jeuxJoues = Object.values(S.j).reduce((s, e) => s + (e.n || 0), 0);
  h.innerHTML = `<div class="pband">
    <h2>Anatomie du système nerveux central</h2>
    <p>Préparation du CC : ${pl(H.sujets.length, "sujet corrigé", "sujets corrigés")} et des sujets inédits en conditions réelles, ${pl(nPl, "schéma", "schémas")} à légender, fiches des ${CHS.length} chapitres, ${pl(QS.filter((q) => q.src === "cours").length, "QCM", "QCM")} de cours, jeux, cartes et écoute.</p>
    <figure class="route rt-axone"><svg viewBox="0 0 360 142" role="group" aria-label="Progression : fiches ${Math.round(pF * 100)} %, annales ${Math.round(pC * 100)} %, QCM ${Math.round(pQ * 100)} %, CC blanc ${Math.round(bCC * 100)} %">
      <path class="rt-o" d="${ROUTE}"/><path class="rt-i" d="${ROUTE}"/><path class="rt-myo" id="rt-myo" d="${ROUTE}"/><path class="rt-my" id="rt-my" d="${ROUTE}"/><path class="rt-inf" id="rt-inf" d="${ROUTE}"/><g id="rt-st"></g>
      <g class="rt-pa" id="rt-pa"><circle class="a-inf-h" r="12"/><circle class="a-inf-c" r="4"/></g></svg></figure>
    <div class="entree">
      <a href="#annales/cc" class="fort"><b>CC blanc</b><span>30 minutes, comme au contrôle : schémas à légender, QCM et questions rédigées, note sur 20. ${S.cc.length ? "Meilleure note : " + noteSur20(bCC) + "/20." : "Sujets 1 et 2, ou sujet inédit."}</span></a>
      <a href="#jeux"><b>Légender les schémas</b><span>${pl(nPl, "planche")} : étiquettes à placer, cases à révéler, noms à écrire.${jeuxJoues ? " " + pl(jeuxJoues, "partie jouée", "parties jouées") + "." : ""}</span></a>
      ${vu("nerfs") ? `<a href="#jeux/nerfs"><b>Nerfs crâniens</b><span>Numéro, nom, fonction et origine apparente des douze paires, en jeux.</span></a>` : ""}
      <button type="button" data-act="seance"><b>Séance du jour</b><span>Environ 10 minutes : annales, QCM et définitions mélangés, en commençant par ce qui n'est pas acquis.</span></button>
      <a href="#qcm/examen"><b>Examen blanc QCM</b><span>${S.ex.length ? "Meilleur résultat : " + noteSur20(S.ex.reduce((m, e) => Math.max(m, e.s / e.n), 0)) + "/20." : "QCM de cours et d'annales, chronométrés, correction à la fin."}</span></a>
      <button type="button" data-act="erreurs"${err ? "" : " disabled"}><b>Mes erreurs</b><span>${err ? pl(err, "question") + " à refaire." : "Aucune erreur enregistrée."}</span></button>
    </div>
  </div>
  <section class="two"><div>
    <h2>Chapitres</h2>
    <ul class="prog-l">${chsVus().map((ch) => { const a = avancement(ch), n = H.cas.filter((c) => c.ch === ch).length; return `<li><a href="#fiches/${ch}"><span><b>${esc(NOMS[ch])}</b><small>${a.blocs}/${a.nb} blocs, ${a.ok}/${a.nq} questions réussies${n ? ", " + pl(n, "question d'annale", "questions d'annales") : ""}</small></span>${meter(a.pct)}<span class="fl-d" aria-hidden="true">›</span></a></li>`; }).join("")}</ul>
  </div><div>
    <h2>Pour réviser vite</h2>
    <ul class="prog-l">
      ${vu("nerfs") ? `<li><a href="#fiches/nerfs/nc-tableau"><span><b>Les 12 nerfs crâniens</b><small>Numéro, nom, type, fonction, origine apparente</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>` : ""}
      ${vu("noyaux") ? `<li><a href="#fiches/noyaux/nx-ganglions"><span><b>Noyaux gris centraux</b><small>Coupe horizontale, capsule interne</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>` : ""}
      ${vu("tronc") ? `<li><a href="#fiches/tronc/tc-ventricules"><span><b>Ventricules et LCR</b><small>Trajet du LCR, de la corne frontale au canal central</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>` : ""}
      ${vu("lobes") ? `<li><a href="#fiches/lobes/lob-aires"><span><b>Aires primaires</b><small>M1, S1, V1, A1, O1, G1</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>` : ""}
      <li><a href="#fiches/annales"><span><b>Tombé en annales</b><small>Les passages des fiches déjà demandés au CC</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>
      <li><a href="#fiches/memos"><span><b>Moyens mnémotechniques</b><small>Tous les chapitres, sur une page</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>
      <li><a href="#fiches/chiffres"><span><b>Chiffres à retenir</b><small>${H.chiffres.filter((c) => vu(c.ch)).length} valeurs</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>
      <li><a href="#fiches/pieges"><span><b>Pièges</b><small>Les confusions les plus fréquentes</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>
      <li><a href="#fiches/verifier"><span><b>Points à vérifier</b><small>Le cours, les corrigés et les manuels divergent</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>
    </ul>
  </div></section>
  <button class="lienbtn" type="button" data-act="effacer">Effacer ma progression dans ce module</button>`;
  dessinerRoute(st, tot);
}
/* nœuds de Ranvier = étapes ; myéline entre les nœuds ; trait de l'influx = progression moyenne */
function dessinerRoute(st, tot) {
  const p = $("rt-my"); if (!p || !p.getTotalLength) return;
  const L = p.getTotalLength(), fr = [0.1, 0.37, 0.64, 0.91], pos = fr.map((x) => x * L);
  /* myéline en segments arrondis (épaisseur w) entre deux étapes ; nœud = intervalle de 14 px ; axone nu avant la première et après la dernière */
  const w = 20, da = [];
  for (let i = 1; i < pos.length; i++) da.push(Math.max(0.1, pos[i] - pos[i - 1] - 14 - w), 14 + w);
  da[da.length - 1] = L;
  for (const el of [p, $("rt-myo")]) { el.style.strokeDasharray = da.map((n) => n.toFixed(1)).join(" "); el.style.strokeDashoffset = (-(pos[0] + 7 + w / 2)).toFixed(1); }
  const pts = pos.map((q) => p.getPointAtLength(q));
  $("rt-st").innerHTML = st.map(([v, n, pc], i) => { const { x, y } = pts[i], bas = i % 2 === 0; return `<a href="#${v}" class="stn${pc >= 0.8 ? " done" : ""}"><title>${n} : ${Math.round(pc * 100)} %</title><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11"/><path class="ck" d="M${(x - 5).toFixed(1)},${y.toFixed(1)} l4,4 l7,-8"/><text x="${x.toFixed(1)}" y="${(bas ? y + 32 : y - 20).toFixed(1)}" text-anchor="middle" class="tb">${n}</text><text x="${x.toFixed(1)}" y="${(bas ? y + 47 : y - 35).toFixed(1)}" text-anchor="middle" class="ts tm">${Math.round(pc * 100)} %</text></a>`; }).join("");
  const inf = $("rt-inf");
  inf.style.strokeDasharray = (L * tot).toFixed(1) + " " + L.toFixed(1);
  if (tot < 0.01) inf.style.opacity = 0;
  /* l'influx saute jusqu'au dernier nœud atteint (au moins 20 %), une fois par ouverture de la page */
  const pa = $("rt-pa"), der = st.reduce((m, s, i) => (s[2] >= 0.2 ? i : m), -1);
  if (der < 0 || routeVue || !animOk() || !pa.animate) { if (der >= 0) pa.setAttribute("transform", `translate(${pts[der].x.toFixed(1)} ${pts[der].y.toFixed(1)})`); else pa.style.display = "none"; return; }
  routeVue = true;
  const k = [{ offset: 0, transform: `translate(${pts[0].x}px,${pts[0].y}px)`, opacity: 0 }, { offset: 0.08, transform: `translate(${pts[0].x}px,${pts[0].y}px)`, opacity: 1 }];
  for (let i = 1; i <= der; i++) { const t0 = 0.08 + (0.92 * (i - 1)) / der; k.push({ offset: t0 + (0.92 / der) * 0.55, transform: `translate(${pts[i - 1].x}px,${pts[i - 1].y}px)`, opacity: 1 }, { offset: t0 + 0.92 / der, transform: `translate(${pts[i].x}px,${pts[i].y}px)`, opacity: 1 }); }
  if (der === 0) k.push({ offset: 1, transform: `translate(${pts[0].x}px,${pts[0].y}px)`, opacity: 1 });
  pa.animate(k, { duration: 500 + der * 420, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" });
}
const noteSur20 = (x) => (Math.round(x * 200) / 10).toString().replace(".", ",");

/* ---------- fiches ---------- */
/* Passages qui répondent à une annale (H.marques) : fond teinté et lien vers la question. */
const espaces = (t) => t.replace(/\s+/g, " ");
function marquerAnnales(h) {
  const cibles = new Map(); // élément → [annales]
  for (const [bloc, texte, id] of H.marques || []) {
    const c = CAS[id], art = h.querySelector("#bl-" + bloc);
    if (!c || !vu(c.ch) || !art) continue;
    const liste = texte.startsWith("liste:"), t = espaces(liste ? texte.slice(6) : texte);
    const el = [...art.querySelectorAll(":scope > .bgrid > [data-lex] :is(p, li, tr, h4), :scope > [data-lex] :is(p, li, tr, h4), :scope > .etroit :is(p, li, tr, h4)")]
      .filter((x) => !x.closest(".notes, .an-liens") && espaces(x.textContent).includes(t)).pop();
    const cible = el && (liste ? el.closest("table, ol, ul") || el : el);
    if (!cible) { console.warn("Annale non repérée :", bloc, texte); continue; }
    if (!cibles.has(cible)) cibles.set(cible, []);
    if (!cibles.get(cible).includes(id)) cibles.get(cible).push(id);
  }
  for (const [el, ids] of cibles) {
    const liens = ids.map((id) => `<a class="an-tag" href="#annales/${id}" title="${esc(CAS[id].t)} : ${esc(CAS[id].sc)}">${/^cq/.test(id) ? "QCM du cours" : "Annale · " + esc(CAS[id].t.replace("Question ", "Q"))}</a>`).join("");
    if (/^(OL|UL)$/.test(el.tagName)) el.querySelectorAll(":scope > li").forEach((li) => li.classList.add("an-m"));
    else el.classList.add("an-m");
    if (/^(TABLE|OL|UL)$/.test(el.tagName)) el.insertAdjacentHTML("beforebegin", `<div class="an-tags">${liens}</div>`);
    else (el.tagName === "TR" ? el.lastElementChild : el).insertAdjacentHTML("beforeend", ` <span class="an-tags">${liens}</span>`);
  }
}
const NOTE = { memo: "Mnémo", piege: "Piège", verif: "À vérifier", corr: "Corrigé", hors: "Hors cours" };
const notes = (l) => (l && l.length ? `<div class="notes">${l.map(([k, t]) => `<p class="nt ${k}"><b>${NOTE[k]}</b><span>${t}</span></p>`).join("")}</div>` : "");
/* passages marqués « +++ » ou « au partiel » dans les notes du propriétaire : citation sous le titre, texte repris surligné (mark.pn) */
const sourcePn = (b) => (b.pn ? `<p class="pn-src"><b>Signalé dans les notes de cours</b>${b.pn.map((c) => `<q>${esc(c)}</q>`).join("")}<small>Passage repris : surligné dans le bloc.</small></p>` : "");
const PAGES = { annales: ["Tombé en annales", ""], memos: ["Moyens mnémotechniques", "memo"], pieges: ["Pièges", "piege"], corrections: ["Erreurs corrigées", "corr"], verifier: ["Points à vérifier", "verif"], chiffres: ["Chiffres à retenir", ""] };
function vueFiches() {
  const h = $("v-fiches"), page = PAGES[arg[0]] ? arg[0] : null;
  const ch = page ? null : CHS.includes(arg[0]) && vu(arg[0]) ? arg[0] : chsVus()[0];
  const chips = `<nav class="chips" aria-label="Chapitres">${chsVus().map((c) => { const a = avancement(c); return `<a href="#fiches/${c}"${c === ch ? ' aria-current="true"' : ""}${a.blocs === a.nb ? ' class="fait"' : ""}>${esc(COURTS[c])}<small>${a.blocs}/${a.nb}</small></a>`; }).join("")}${Object.entries(PAGES).map(([k, [n]]) => `<a href="#fiches/${k}"${k === page ? ' aria-current="true"' : ""}>${n}</a>`).join("")}</nav>`;
  if (page) { h.innerHTML = `<div class="fich-tete"><h2>${PAGES[page][0]}</h2></div>${chips}${pageTransverse(page)}`; lierTout(h); return; }
  const f = H.fiches[ch], cas = H.cas.filter((c) => c.ch === ch).length, iCh = chsVus().indexOf(ch), suiv = chsVus()[iCh + 1];
  h.innerHTML = `<div class="fich-tete"><h2>${esc(NOMS[ch])}</h2><p>${f.blocs.filter((b) => S.b.includes(b.id)).length} / ${pl(f.blocs.length, "bloc acquis", "blocs acquis")}</p></div>${chips}<p class="sub">${esc(f.resume)}</p>`
    + f.blocs.map((b) => {
      const fait = S.b.includes(b.id), figs = (b.s || []).map((id) => figure(id)).join("");
      const an = (b.an || []).filter((id) => CAS[id] && vu(CAS[id].ch)), lAn = an.length ? `<p class="an-liens">Annales : ${an.map((id) => `<a href="#annales/${id}">${esc(CAS[id].t)}</a>`).join(", ")}</p>` : "";
      const texte = `<div data-lex>${b.h || ""}${notes(b.n)}${lAn}</div>`;
      return `<article class="dbloc${b.p ? " partiel-b" : ""}" id="bl-${b.id}"><h3>${esc(b.t)}${b.p ? ` <span class="partiel">Annoncé au partiel</span>` : ""}</h3>${sourcePn(b)}${b.large ? (b.h ? `<div data-lex>${b.h}</div>` : "") + figs + `<div data-lex>${notes(b.n)}</div>` : figs ? `<div class="bgrid">${texte}<div>${figs}</div></div>` : `<div class="etroit" style="margin-inline:0;max-width:820px">${texte}</div>`}
        <button class="btn compris${fait ? " fait" : ""}" type="button" data-act="bloc" data-b="${b.id}" aria-pressed="${fait}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>${fait ? "Bloc acquis" : "Marquer comme acquis"}</span></button></article>`;
    }).join("")
    + `<div class="fin"><h3>Vérifier ce chapitre</h3><div class="btns"><button class="btn btn-primary" type="button" data-act="verif-ch" data-ch="${ch}">10 questions sur ce chapitre</button>${cas ? `<a class="btn" href="#annales/${ch}">${pl(cas, "question d'annale", "questions d'annales")}</a>` : ""}${suiv ? `<a class="btn" href="#fiches/${suiv}">Chapitre suivant : ${esc(NOMS[suiv])}</a>` : ""}</div></div>`;
  lierTout(h);
  marquerAnnales(h);
}
function pageTransverse(page) {
  if (page === "annales") return `<p class="sub">Blocs des fiches dont le contenu a déjà été demandé : sujets de CC corrigés et QCM posés en cours. Dans les fiches, les passages concernés sont surlignés.</p>` + chsVus().map((ch) => {
    const l = H.fiches[ch].blocs.filter((b) => (b.an || []).some((id) => CAS[id]));
    return l.length ? `<h3 class="groupe-t">${esc(NOMS[ch])}</h3><ul class="prog-l">${l.map((b) => `<li><a href="#fiches/${ch}/${b.id}"><span><b>${esc(b.t)}</b><small>${b.an.filter((id) => CAS[id]).map((id) => esc(CAS[id].t)).join(", ")}</small></span><span></span><span class="fl-d" aria-hidden="true">›</span></a></li>`).join("")}</ul>` : "";
  }).join("");
  if (page === "chiffres") return chsVus().map((ch) => { const l = H.chiffres.filter((c) => c.ch === ch); return l.length ? `<h3 class="groupe-t">${esc(NOMS[ch])}</h3><table class="chif"><tbody>${l.map((c) => `<tr><td>${esc(c.q)}</td><td>${esc(c.r)}</td></tr>`).join("")}</tbody></table>` : ""; }).join("");
  const k = PAGES[page][1];
  const intro = page === "verifier" ? `<p class="sub">Sur ces points, le cours, les corrigés et les manuels d'anatomie divergent ou restent imprécis. La version enseignée en cours reste la référence pour le CC ; en cas de doute, demander confirmation à l'enseignant.</p>`
    : page === "corrections" ? `<p class="sub">Erreurs relevées dans les supports ou les corrigés qui circulent, avec la version exacte.</p>` : "";
  return intro + chsVus().map((ch) => {
    const l = H.fiches[ch].blocs.flatMap((b) => (b.n || []).filter((n) => n[0] === k).map((n) => `<p class="nt ${k}"><b>${esc(b.t)}</b><span>${n[1]}</span></p>`));
    const ext = page === "memos" ? H.cas.filter((c) => c.ch === ch).flatMap((c) => c.qs.filter((q) => q.m).map((q) => `<p class="nt memo"><b>${esc(c.t)}</b><span>${esc(q.m)}</span></p>`))
      : page === "corrections" ? H.cas.filter((c) => c.ch === ch).flatMap((c) => c.qs.filter((q) => q.e && /^Correction/.test(q.e)).map((q) => `<p class="nt corr"><b>${esc(c.t)}</b><span>${esc(q.e)}</span></p>`)) : [];
    return l.length || ext.length ? `<h3 class="groupe-t">${esc(NOMS[ch])}</h3><div class="notes trans" data-lex>${l.join("")}</div>${ext.length ? `<details class="ap-pourquoi"><summary>${page === "memos" ? "Mnémos des annales" : "Corrigés des annales"} (${ext.length})</summary><div class="notes trans">${ext.join("")}</div></details>` : ""}` : "";
  }).join("");
}

/* ---------- annales ---------- */
const CFG = { mode: "cc", ch: "", rev: false, masque: true };
const MODES_AN = [["cc", "CC blanc"], ["tableau", "Tableau"], ["reflexes", "Cartes"], ["rappel", "Rappel"], ["qcm", "QCM"]];
const cleCas = (c, i) => "c:" + c.id + "-" + i;
function casFiltres() {
  let l = H.cas.filter((c) => vu(c.ch) && (!CFG.ch || c.ch === CFG.ch));
  if (CFG.rev) l = l.filter((c) => c.qs.some((_, i) => !su(cleCas(c, i)) || aRevoir(cleCas(c, i))));
  return l;
}
function vueAnnales() {
  const h = $("v-annales");
  if (SER.annales) { if (SER.annales.cc) rendreCC(h); else rendreSerie(h); return; }
  if (arg[0] && MODES_AN.some(([k]) => k === arg[0])) CFG.mode = arg[0];
  else if (arg[0] && H.ccCas.includes(arg[0])) { CFG.ch = arg[0]; if (CFG.mode === "cc") CFG.mode = "tableau"; }
  else if (arg[0] && CAS[arg[0]]) { CFG.mode = "tableau"; CFG.ch = ""; CFG.rev = false; }
  const l = casFiltres(), n = l.reduce((s, c) => s + c.qs.length, 0), nm = n + l.filter((c) => c.mq).length;
  const total = H.cas.filter((c) => vu(c.ch)), ks = CQ();
  const aide = { tableau: "Les questions des sujets de CC et les QCM posés en cours, avec la réponse attendue (corrigée) et les mots-clés. Réponses masquées : appuyer pour les découvrir.", reflexes: "Une carte par question : la question en quelques mots au recto, la réponse attendue au verso.", rappel: "Répondre par écrit, puis comparer : les mots-clés attendus sont repérés dans la réponse.", qcm: "Les mêmes questions en QCM et choix unique, pour vérifier les notions." }[CFG.mode];
  h.innerHTML = `<div class="fhead"><h2>Annales</h2><p>${CFG.mode === "cc" ? (S.cc.length ? pl(S.cc.length, "copie corrigée", "copies corrigées") : "Aucune copie corrigée") : ks.filter(su).length + " / " + ks.length + " réponses sues"}</p></div>
    <div class="modes"><div class="seg" role="group" aria-label="Mode">${MODES_AN.map(([k, t]) => `<button type="button" data-act="cas-mode" data-v="${k}" aria-pressed="${CFG.mode === k}">${t}</button>`).join("")}</div></div>`
    + (CFG.mode === "cc" ? ecranCC() : `<div class="lchips" role="group" aria-label="Chapitre"><button type="button" data-act="cas-ch" data-v="" aria-pressed="${!CFG.ch}">Tous <small>${total.length}</small></button>${chsCas().map((c) => `<button type="button" data-act="cas-ch" data-v="${c}" aria-pressed="${CFG.ch === c}">${esc(COURTS[c])} <small>${total.filter((x) => x.ch === c).length}</small></button>`).join("")}</div>
    <div class="outils-l"><label><input type="checkbox" data-act="cas-rev"${CFG.rev ? " checked" : ""}> Seulement ce qui n'est pas su</label>${CFG.mode === "tableau" ? `<label><input type="checkbox" data-act="cas-masque"${CFG.masque ? " checked" : ""}> Masquer les réponses</label>` : ""}</div>
    <p class="sub">${aide}</p>`
    + (!l.length ? `<p class="vide-d">Toutes les annales de cette sélection sont sues.</p>` : CFG.mode === "tableau" ? `<div class="caslist">${l.map(ligneCas).join("")}</div>`
      : `<div class="btns"><button class="btn btn-primary" type="button" data-act="cas-go"${(CFG.mode === "qcm" ? nm : n) ? "" : " disabled"}>Commencer : ${CFG.mode === "qcm" ? pl(nm, "question") : CFG.mode === "reflexes" ? pl(n, "carte") : pl(n, "question")}</button></div>${CFG.mode !== "qcm" && n < nm ? `<p class="sub">Les QCM posés en cours n'ont pas de question rédigée : mode QCM ou Tableau.</p>` : ""}`));
  if (CFG.mode === "tableau") lierTout(h);
}
const point = (k) => `<span class="etat-p${su(k) ? " su" : S.f[k] ? " rev" : ""}" title="${su(k) ? "su" : S.f[k] ? "à revoir" : "pas encore vu"}"></span>`;
const pts = (n) => (n ? String(n).replace(".", ",") + (n >= 2 ? " points" : " point") : "");
const ligneCas = (c) => `<article class="casl" id="cas-${c.id}"><div><h3>${esc(c.t)}${c.pts ? ` <span class="pts">${pts(c.pts)}</span>` : ""} <small>${esc(NOMS[c.ch])}</small></h3><p class="sc" data-lex>${esc(c.sc)}</p>${c.pl && H.schemas[c.pl] ? figure(c.pl, { masque: CFG.masque }) : ""}</div><dl class="cq2" style="padding:0">${c.qs.map((q, i) => blocRep(c, q, i, !CFG.masque)).join("")}${c.mq ? blocMq(c, !CFG.masque) : ""}</dl></article>`;
const blocRep = (c, q, i, ouvert) => `<div class="cq2" data-cas="${c.id}" data-i="${i}"><dt>${point(cleCas(c, i))} ${esc(q.q)}</dt><dd>${ouvert ? contenuRep(c, q, i) : `<button class="voile" type="button" data-act="voir-rep">Voir la réponse attendue</button>`}</dd></div>`;
const contenuRep = (c, q, i) => `<span class="rep" data-lex><b>${esc(q.r)}</b></span><ul class="cles">${q.k.map((k) => `<li>${esc(k.split("|")[0])}</li>`).join("")}</ul>${q.e ? `<span class="rep-e" data-lex>${esc(q.e)}</span>` : ""}${q.m ? `<span class="mn">${esc(q.m)}</span>` : ""}<span class="btns juge-t" style="margin-top:8px">${boutonsJuge(cleCas(c, i))}</span>`;
const boutonsJuge = (k) => `<button class="btn btn-sm" type="button" data-act="juge-tab" data-n="0" aria-pressed="${!!S.f[k] && !su(k)}">À revoir</button><button class="btn btn-sm" type="button" data-act="juge-tab" data-n="2" aria-pressed="${su(k)}">Su</button>`;
/* QCM du sujet (ou posé en cours) : propositions, puis correction (exactes en gras, explication des fausses) */
const blocMq = (c, ouvert) => `<div class="cq2" data-mq="${c.id}"><dt>${esc(c.mq.q)} <small class="mq-t">QCM</small></dt><dd>${ouvert ? contenuMq(c) : `<ol class="mq-o" type="a">${c.mq.o.map((o) => `<li>${esc(o[0])}</li>`).join("")}</ol><button class="voile" type="button" data-act="voir-mq">Voir la correction</button>`}</dd></div>`;
const contenuMq = (c) => `<ol class="mq-o" type="a" data-lex>${c.mq.o.map((o) => `<li class="${o[1] ? "oui" : "non"}">${o[1] ? `<b>${esc(o[0])}</b> <span class="mq-v">exacte</span>` : esc(o[0])}${o[2] ? `<small>${esc(o[2])}</small>` : ""}</li>`).join("")}</ol>${c.mq.e ? `<p class="rep-e" data-lex>${esc(c.mq.e)}</p>` : ""}`;

/* ---------- CC blanc ----------
   Sujets de H.sujets (30 minutes) ou sujet inédit tiré au hasard : deux planches à légender (4 points chacune), deux questions
   rédigées (3 points), six QCM (1 point). Copie sur une seule page, comme sur papier ; correction à la fin. Légendes reconnues par
   J.correspond (accents, articles et petites fautes tolérés ; « Compter juste » corrige une réponse mal reconnue), questions rédigées
   estimées d'après les mots-clés, QCM notés selon la règle du sujet : « demi » (0,5 point avec une erreur ou un oubli) ou « tout ». */
let tCC = 0;
const fmt = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
function partiesSujet(sj) {
  return sj.cas.map((id) => CAS[id]).filter((c) => c && vu(c.ch)).flatMap((c) => {
    if (c.pl && H.planches[c.pl]) {
      const p = H.planches[c.pl], idx = c.plc || p.cibles.map((_, i) => i), qs = (c.cc || []).filter((i) => c.qs[i]);
      return [{ k: "pl", c, p, idx, qs, pts: c.pts || idx.length + qs.length }];
    }
    if (c.cc && c.cc.length) return [{ k: "ecrit", c, qs: c.cc.filter((i) => c.qs[i]), pts: c.pts || c.cc.length }];
    return c.mq && Q.get(c.id + "-m") ? [{ k: "qcm", c, q: Q.get(c.id + "-m"), pts: c.pts || 1 }] : [];
  });
}
function sujetInedit() {
  const pls = shuf(Object.values(H.planches).filter((p) => vu(p.ch) && p.cibles.length >= 7)).slice(0, 2);
  const ecr = shuf(H.cas.filter((c) => vu(c.ch)).flatMap((c) => c.qs.map((q, i) => [c, i, q])).filter(([, , q]) => q.k.length >= 2 && !/^(Légender|Donner un titre|Nommer le plan)/.test(q.q))).slice(0, 2);
  const qcm = shuf(QS.filter((q) => vu(q.ch) && q.multi && (q.src === "cours" || /-m$/.test(q.id)))).slice(0, 6);
  return { id: "x", t: "Sujet inédit", duree: 30, regle: "demi", bareme: "Deux schémas (8 points), deux questions rédigées (6 points), six QCM (6 points ; 1 point si tout est juste, 0,5 avec une erreur ou un oubli).",
    parts: [...pls.map((p) => ({ k: "pl", c: null, p, idx: p.cibles.map((_, i) => i), qs: [], pts: 4 })), ...ecr.map(([c, i]) => ({ k: "ecrit", c, qs: [i], pts: 3 })), ...qcm.map((q) => ({ k: "qcm", c: q.cas, q, pts: 1 }))] };
}
const nomSujet = (id) => (id === "x" ? "Sujet inédit" : (H.sujets.find((x) => x.id === id) || { t: id }).t);
function ecranCC() {
  const res = (id) => S.cc.filter((x) => x.id === id), meil = (id) => { const l = res(id); return l.length ? Math.max(...l.map((x) => (20 * x.s) / x.m)) : null; };
  const carte = (id, t, desc) => `<article class="cc-sj"><div><h3>${esc(t)}</h3><p>${desc}</p>${meil(id) != null ? `<p class="cc-meil">Meilleure note : <b>${fmt(meil(id))}/20</b> · ${pl(res(id).length, "copie")}</p>` : ""}</div><button class="btn btn-primary" type="button" data-act="cc-go" data-id="${id}">Commencer : 30 minutes</button></article>`;
  return `<p class="sub">Conditions du contrôle : 30 minutes chronométrées, copie sur une page (schémas à légender, questions rédigées, QCM), correction et note sur 20 à la fin. Légendes reconnues malgré les accents et les petites fautes de frappe ; questions rédigées estimées d'après les mots-clés attendus.</p>
    <div class="cc-sjs">${H.sujets.filter((sj) => partiesSujet(sj).length).map((sj) => carte(sj.id, sj.t, esc(sj.bareme) + (sj.manque ? " " + esc(sj.manque) : ""))).join("")}${carte("x", "Sujet inédit", "Nouveau tirage à chaque copie : deux schémas parmi les planches du module, deux questions rédigées, six QCM ; barème du sujet 1, sur 20.")}</div>
    ${S.cc.length ? `<h3 class="groupe-t">Dernières copies</h3><ul class="qlist">${S.cc.slice(-6).reverse().map((x) => `<li>${esc(x.d || "")} · ${esc(nomSujet(x.id))} : <b>${fmt((20 * x.s) / x.m)}/20</b></li>`).join("")}</ul>` : ""}`;
}
function lancerCC(id) {
  const sj = id === "x" ? sujetInedit() : Object.assign({}, H.sujets.find((x) => x.id === id));
  if (!sj.parts) sj.parts = partiesSujet(sj);
  if (!sj.parts.length) { toast("Sujet indisponible"); return; }
  SER.annales = { cc: true, sj, rep: {}, acc: {}, debut: Date.now(), fin: Date.now() + (sj.duree || 30) * 60000 };
  clearInterval(tCC);
  tCC = setInterval(tickCC, 1000);
  if (vue !== "annales") location.hash = "#annales"; else { afficher(); scrollTo({ top: 0 }); }
}
function tickCC() {
  const s = SER.annales;
  if (!s || !s.cc || s.bilan) { clearInterval(tCC); return; }
  if (Date.now() >= s.fin) terminerCC(true); else majChronoCC();
}
function majChronoCC() {
  const s = SER.annales, c = $("cc-chrono");
  if (!s || !s.cc || !c) return;
  const r = Math.max(0, Math.round((s.fin - Date.now()) / 1000));
  c.textContent = Math.floor(r / 60) + ":" + String(r % 60).padStart(2, "0");
  c.classList.toggle("fin", r < 120);
}
/* numéros des cases d'une planche, restreints aux repères demandés (ordre de lecture) */
const numPl = (p, idx) => { const r = H.ordrePlanche(p.id).filter((i) => idx.includes(i)); return (i) => (p.sym ? p.sym[i] : String(r.indexOf(i) + 1)); };
const ordrePl = (p, idx) => H.ordrePlanche(p.id).filter((i) => idx.includes(i));
function rendreCC(h) {
  const s = SER.annales;
  if (s.bilan) { h.innerHTML = bilanCC(s); lierTout(h); return; }
  const sj = s.sj;
  h.innerHTML = `<div class="cc-tete"><div><b>${esc(sj.t)}</b><small>${pl(sj.parts.length, "question")} · ${fmt(sj.parts.reduce((t, x) => t + x.pts, 0))} points</small></div><span class="chrono" id="cc-chrono" role="timer" aria-label="Temps restant"></span><button class="lienbtn" type="button" data-act="cc-abandon">Abandonner</button></div>
    <p class="sub cc-bareme">${esc(sj.bareme || "")}${sj.manque ? " " + esc(sj.manque) : ""}</p>
    ${s.alerte === "abandon" ? `<div class="tip" role="alert"><p>Abandonner ce CC blanc ? La copie n'est pas gardée.</p><div class="btns" style="margin:0"><button class="btn btn-danger" type="button" data-act="cc-abandon2">Abandonner</button><button class="btn" type="button" data-act="cc-continuer">Continuer</button></div></div>` : ""}
    <ol class="cc-parts">${sj.parts.map((pa, n) => `<li class="cc-q" id="ccq-${n}">${enonceCC(pa, n, s)}</li>`).join("")}</ol>
    ${s.alerte === "vide" ? `<div class="tip" role="alert"><p>${esc(s.vides)}. Rendre la copie ?</p><div class="btns" style="margin:0"><button class="btn btn-primary" type="button" data-act="cc-fin2">Rendre la copie</button><button class="btn" type="button" data-act="cc-continuer">Continuer</button></div></div>` : ""}
    <div class="btns"><button class="btn btn-primary" type="button" data-act="cc-fin">Rendre la copie</button></div>`;
  majChronoCC();
}
function enonceCC(pa, n, s) {
  const tt = `<h3>Question ${n + 1} <span class="pts">${pts(pa.pts)}</span></h3>`;
  if (pa.k === "pl") {
    const num = numPl(pa.p, pa.idx);
    return tt + `<p class="sc">${esc(pa.c ? pa.c.sc : "Légender le schéma (" + pl(pa.idx.length, "élément") + ").")}</p><div class="cc-pl"><figure class="fig pl-fig cc-fig" data-n="${n}">${H.svgPlanche(pa.p.id, { num, classe: (i) => (pa.idx.includes(i) ? "" : "pl-off") })}<figcaption>${creditHtml(pa.p.cr)}</figcaption></figure>
      <div class="cc-leg">${ordrePl(pa.p, pa.idx).map((i) => `<label class="cc-l"><span class="pl-n">${esc(num(i))}</span><input type="text" data-cc="${n}:${i}" value="${esc(s.rep[n + ":" + i] || "")}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" aria-label="Légende ${esc(num(i))}"></label>`).join("")}</div></div>
      ${pa.qs.map((i) => ecritCC(pa.c.qs[i].q, n + ":q" + i, s)).join("")}`;
  }
  if (pa.k === "ecrit") return tt + pa.qs.map((i) => ecritCC(pa.c.qs[i].q, n + ":q" + i, s)).join("");
  const q = pa.q, sel = s.rep[n + ":o"] || [];
  return tt + `<p class="qtxt cc-qcm">${esc(q.q)}</p><p class="consigne">Une ou plusieurs réponses exactes.</p><div class="opts">${q.o.map((o, k) => `<button class="opt" type="button" data-act="cc-opt" data-n="${n}" data-k="${k}" aria-pressed="${sel.includes(k)}"><span class="k">${lettre(k)}</span><span>${esc(o[0])}</span></button>`).join("")}</div>`;
}
const ecritCC = (q, k, s) => `<label class="cc-ec"><span>${esc(q)}</span><textarea class="rappel" data-cc="${k}" rows="3" placeholder="Réponse rédigée">${esc(s.rep[k] || "")}</textarea></label>`;
/* part des mots-clés attendus présents dans un texte (0 à 1) */
function couvertureTxt(txt, k) {
  const t = sansAccent(txt || "");
  if (!String(txt || "").trim() || !k || !k.length) return 0;
  return k.filter((x) => x.split("|").some((v) => t.includes(sansAccent(v)))).length / k.length;
}
function noteCC(s) {
  let tot = 0, max = 0;
  const det = s.sj.parts.map((pa, n) => {
    let g = 0;
    const d = { pa, n };
    if (pa.k === "pl" || pa.k === "ecrit") {
      const u = pa.pts / ((pa.k === "pl" ? pa.idx.length : 0) + pa.qs.length);
      d.lab = pa.k === "pl" ? ordrePl(pa.p, pa.idx).map((i) => { const k = n + ":" + i, t = s.rep[k] || "", ok = !!s.acc[k] || (!!t.trim() && J.correspond(t, pa.p.cibles, i, pa.idx)); if (ok) g += u; return { i, k, t, ok }; }) : [];
      d.ecr = pa.qs.map((i) => { const k = n + ":q" + i, t = s.rep[k] || "", q = pa.c.qs[i], cov = s.acc[k] ? 1 : couvertureTxt(t, q.k); g += u * cov; return { i, k, t, q, cov, u }; });
    } else {
      const sel = s.rep[n + ":o"] || [], err = pa.q.o.filter((o, k) => !!o[1] !== sel.includes(k)).length;
      d.sel = sel; d.err = err;
      g = !sel.length ? 0 : err === 0 ? pa.pts : s.sj.regle === "demi" && err === 1 ? pa.pts / 2 : 0;
    }
    d.g = g; tot += g; max += pa.pts;
    return d;
  });
  return { s: tot, m: max, det };
}
function videsCC(s) {
  let l = 0, e = 0, q = 0;
  s.sj.parts.forEach((pa, n) => {
    if (pa.k === "pl") l += pa.idx.filter((i) => !(s.rep[n + ":" + i] || "").trim()).length;
    if (pa.k !== "qcm") e += pa.qs.filter((i) => !(s.rep[n + ":q" + i] || "").trim()).length;
    else if (!(s.rep[n + ":o"] || []).length) q++;
  });
  return [l && pl(l, "légende vide", "légendes vides"), e && pl(e, "question rédigée sans réponse", "questions rédigées sans réponse"), q && pl(q, "QCM sans réponse", "QCM sans réponse")].filter(Boolean).join(", ");
}
function terminerCC(temps) {
  const s = SER.annales;
  if (!s || !s.cc || s.bilan) return;
  clearInterval(tCC);
  document.querySelectorAll("#v-annales [data-cc]").forEach((x) => { s.rep[x.dataset.cc] = x.value; });
  s.bilan = true; s.alerte = ""; s.dure = Date.now() - s.debut;
  const r = noteCC(s);
  s.sj.parts.forEach((pa, n) => {
    if (pa.k !== "qcm") return;
    const sel = s.rep[n + ":o"] || [];
    try { if (window.Compte && sel.length) window.Compte.noterReponse(ID, pa.q.id, pa.q.o.every((o, k) => !!o[1] === sel.includes(k)), { ch: pa.q.ch }); } catch (e) {}
  });
  S.cc.push({ id: s.sj.id, d: new Date().toLocaleDateString("fr-FR"), s: Math.round(r.s * 100) / 100, m: r.m });
  S.cc = S.cc.slice(-20);
  s.iRes = S.cc.length - 1;
  save();
  try { const C = window.Compte; if (C) { C.noterActivite(); C.enregistrerScore(ID, Math.round((20 * r.s) / r.m), 20); } } catch (e) {}
  if (vue === "annales") { rendreCC(hote()); scrollTo({ top: 0 }); } else toast(temps ? "CC blanc : temps écoulé, copie corrigée" : "CC blanc corrigé");
}
function bilanCC(s) {
  const r = noteCC(s), n20 = r.m ? (20 * r.s) / r.m : 0, min = Math.max(1, Math.round((s.dure || 0) / 60000));
  const e = S.cc[s.iRes];
  if (e && e.id === s.sj.id && Math.abs(e.s - Math.round(r.s * 100) / 100) > 0.001) { e.s = Math.round(r.s * 100) / 100; save(); }
  return `<div class="serie-c qend cc-bilan"><h2>${esc(s.sj.t)} : copie corrigée</h2><p class="big">${fmt(n20)}<small> / 20</small></p>
    <p class="sub">${fmt(r.s)} sur ${fmt(r.m)} points${Math.abs(r.m - 20) > 0.001 ? ", ramenés sur 20" : ""}, en ${pl(min, "minute")}. Légendes reconnues automatiquement ; questions rédigées estimées d'après les mots-clés : un repère, pas une note officielle.</p>
    <div class="btns"><button class="btn btn-primary" type="button" data-act="cc-go" data-id="${s.sj.id}">${s.sj.id === "x" ? "Autre sujet inédit" : "Refaire ce sujet"}</button>${s.sj.id === "x" ? "" : `<button class="btn" type="button" data-act="cc-go" data-id="x">Sujet inédit</button>`}<button class="btn" type="button" data-act="cc-quitter">Retour</button></div>
    <div class="bilan-l">${r.det.map((d) => `<div><button class="lienbtn" type="button" data-act="cc-aller" data-n="${d.n}">Question ${d.n + 1}</button>${meter((100 * d.g) / d.pa.pts)}<b>${fmt(d.g)}/${fmt(d.pa.pts)}</b></div>`).join("")}</div>
    <h3 class="groupe-t">Correction</h3>${r.det.map(corrCC).join("")}</div>`;
}
function corrCC(d) {
  const pa = d.pa, tt = `<h4>Question ${d.n + 1} <span class="cc-note">${fmt(d.g)} / ${pts(pa.pts)}</span></h4>`;
  const ecr = (d.ecr || []).map((x) => `<div class="cc-rep"><p class="cc-qq">${esc(x.q.q)}</p><p class="cc-votre">${x.t.trim() ? `Réponse donnée : « ${esc(x.t.trim())} »` : "Sans réponse."}</p><div class="fb ${x.cov >= 0.7 ? "bien" : "mal"}"><b>Réponse attendue</b><p data-lex>${esc(x.q.r)}</p><ul class="cles">${x.q.k.map((k) => { const v = k.split("|"), oui = !!x.t.trim() && v.some((y) => sansAccent(x.t).includes(sansAccent(y))); return `<li class="${x.t.trim() ? (oui ? "oui" : "non") : ""}">${esc(v[0])}${x.t.trim() ? (oui ? " : présent" : " : absent") : ""}</li>`; }).join("")}</ul>${x.q.e ? `<p data-lex>${esc(x.q.e)}</p>` : ""}${x.q.m ? `<p class="mn">Mnémo : ${esc(x.q.m)}</p>` : ""}</div><p class="cc-pts">${fmt(x.u * x.cov)} / ${fmt(x.u)} point${x.u >= 2 ? "s" : ""} estimé${x.cov < 1 ? ` <button class="lienbtn" type="button" data-act="cc-acc" data-k="${x.k}">${SER.annales.acc[x.k] ? "Annuler" : "Compter juste"}</button>` : SER.annales.acc[x.k] ? ` <button class="lienbtn" type="button" data-act="cc-acc" data-k="${x.k}">Annuler</button>` : ""}</p></div>`).join("");
  if (pa.k === "pl") {
    const num = numPl(pa.p, pa.idx), ok = {};
    d.lab.forEach((x) => { ok[x.i] = x.ok; });
    return `<section class="cc-cor" id="ccc-${d.n}">${tt}<figure class="fig pl-fig cc-fig">${H.svgPlanche(pa.p.id, { num, classe: (i) => (!pa.idx.includes(i) ? "pl-off" : ok[i] ? "ok" : "ko") })}<figcaption>${creditHtml(pa.p.cr)}</figcaption></figure>
      <ol class="cc-res">${d.lab.map((x) => `<li class="${x.ok ? "oui" : "non"}"><span class="pl-n">${esc(num(x.i))}</span><span><b>${esc(pa.p.cibles[x.i].n)}</b>${x.ok ? (SER.annales.acc[x.k] ? ` · compté juste <button class="lienbtn" type="button" data-act="cc-acc" data-k="${x.k}">Annuler</button>` : x.t.trim() && sansAccent(x.t.trim()) !== sansAccent(pa.p.cibles[x.i].n) ? ` <small>(« ${esc(x.t.trim())} »)</small>` : "") : x.t.trim() ? ` <small>· réponse donnée : « ${esc(x.t.trim())} »</small> <button class="lienbtn" type="button" data-act="cc-acc" data-k="${x.k}">Compter juste</button>` : ` <small>· sans réponse</small>`}</span></li>`).join("")}</ol>${ecr}</section>`;
  }
  if (pa.k === "ecrit") return `<section class="cc-cor" id="ccc-${d.n}">${tt}${ecr}</section>`;
  const q = pa.q;
  return `<section class="cc-cor" id="ccc-${d.n}">${tt}<p class="cc-qq">${esc(q.q)}</p><ol class="mq-o cc-mq" type="a" data-lex>${q.o.map((o, k) => { const c = d.sel.includes(k); return `<li class="${o[1] ? (c ? "oui" : "manque") : c ? "non" : ""}">${o[1] ? `<b>${esc(o[0])}</b>` : esc(o[0])} <span class="mq-v">${o[1] ? (c ? "exacte, cochée" : "exacte, non cochée") : c ? "fausse, cochée" : ""}</span>${o[2] && (c || o[1]) ? `<small>${esc(o[2])}</small>` : ""}</li>`; }).join("")}</ol>${q.e ? `<p class="rep-e" data-lex>${esc(q.e)}</p>` : ""}<p class="cc-pts">${!d.sel.length ? "Sans réponse : 0 point." : d.err === 0 ? "Tout juste." : pl(d.err, "erreur ou oubli", "erreurs ou oublis") + (s_regle() === "demi" && d.err === 1 ? " : moitié des points." : " : 0 point.")}</p></section>`;
}
const s_regle = () => (SER.annales && SER.annales.sj.regle) || "tout";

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
    ${seg("Questions", "src", [["tout", "Tout"], ["cours", "Cours"], ["cas", "Annales"]])}
    ${seg("Type", "type", [["tout", "Tous"], ["multi", "QCM"], ["unique", "Choix unique"]])}
    <fieldset><legend>Chapitres</legend><div class="lchips"><button type="button" data-act="q-ch" data-v="" aria-pressed="${!QCFG.chs.size}">Tous</button>${chsVus().map((c) => `<button type="button" data-act="q-ch" data-v="${c}" aria-pressed="${QCFG.chs.has(c)}">${esc(COURTS[c])}</button>`).join("")}</div></fieldset>
    ${seg("Nombre", "n", [[10, "10"], [20, "20"], [40, "40"], [999, "Toutes"]])}
    <div class="btns" style="margin:0"><button class="btn btn-primary" type="button" data-act="q-go"${dispo ? "" : " disabled"}>S'entraîner : ${pl(Math.min(dispo, QCFG.n), "question")}</button><button class="btn" type="button" data-act="erreurs"${err.length ? "" : " disabled"}>Mes erreurs (${err.length})</button></div>
  </div>
  <div class="config" id="examen">
    <h2>Examen blanc</h2>
    <p class="sub">Cours et annales mélangés, QCM et choix unique, une minute par question. Aucune correction avant la fin. Une question compte 1 point si toutes les bonnes réponses sont cochées et aucune fausse ; le barème du contrôle peut être différent.</p>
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
  else if (KCFG.paquet === "nerfs") l = vu("nerfs") ? J.NERFS.flatMap(cartesNerf) : [];
  else l = H.cas.filter(ok).flatMap((c) => c.qs.map((_, i) => carteCas(c, i)));
  return KCFG.rev ? l.filter((c) => aRevoir(c.key)) : l;
}
const carteDef = (t) => ({ k: "f", key: "l:" + t.id, ch: t.ch, tag: "Définition · " + NOMS[t.ch], recto: esc(t.t), verso: `<span data-lex>${esc(t.d)}</span>${t.c ? `<span class="ct">${esc(t.c)}</span>` : ""}${t.m ? `<span class="ct"><b>Mnémo</b> ${esc(t.m)}</span>` : ""}`, sauf: t.id });
const carteChif = (c) => ({ k: "f", key: "n:" + sansAccent(c.q).replace(/[^a-z0-9]+/g, "-").slice(0, 50), ch: c.ch, tag: "Chiffre · " + NOMS[c.ch], recto: esc(c.q), verso: `<b>${esc(c.r)}</b>${c.m ? `<span class="ct"><b>Mnémo</b> ${esc(c.m)}</span>` : ""}` });
/* nerfs crâniens : numéro → nom, type, fonction, origine apparente ; fonction → numéro et nom */
const cartesNerf = (n) => [
  { k: "f", key: "nc:" + n.r, ch: "nerfs", tag: "Nerf crânien · numéro", recto: "Nerf " + esc(n.r), verso: `<b>${esc(J.nomNerf(n))}</b><span class="ct">${esc(n.type)} : ${esc(n.fct)}</span><span class="ct"><b>Origine apparente</b> ${esc(n.em)}</span>` },
  { k: "f", key: "nc:f:" + n.r, ch: "nerfs", tag: "Nerf crânien · fonction", recto: esc(n.fct), verso: `<b>${esc(n.r)} · ${esc(J.nomNerf(n))}</b><span class="ct">${esc(n.type)}</span>` }];
const carteCas = (c, i) => { const q = c.qs[i]; return { k: "f", key: cleCas(c, i), ch: c.ch, tag: "Annale · " + c.t, recto: esc(q.d), verso: `<span data-lex><b>${esc(q.r)}</b></span>${q.m ? `<span class="ct"><b>Mnémo</b> ${esc(q.m)}</span>` : ""}` }; };
function vueCartes() {
  const h = $("v-cartes");
  if (SER.cartes) { rendreSerie(h); return; }
  const l = cartesDe();
  h.innerHTML = `<div class="fhead"><h2>Cartes</h2><p>${((n) => (n ? pl(n, "carte sue", "cartes sues") : "Aucune carte sue"))(Object.keys(S.f).filter(su).length)}</p></div>
    <div class="modes"><div class="seg" role="group" aria-label="Paquet">${[["def", "Définitions"], ["nerfs", "Nerfs crâniens"], ["chif", "Chiffres"], ["cas", "Annales"]].filter(([k]) => k !== "nerfs" || vu("nerfs")).map(([k, t]) => `<button type="button" data-act="k-paquet" data-v="${k}" aria-pressed="${KCFG.paquet === k}">${t}</button>`).join("")}</div></div>
    ${KCFG.paquet === "nerfs" ? `<p class="sub">Vingt-quatre cartes : du numéro au nom, au type, à la fonction et à l'origine apparente, puis de la fonction au numéro.</p>` : `<div class="lchips" role="group" aria-label="Chapitre"><button type="button" data-act="k-ch" data-v="" aria-pressed="${!KCFG.ch}">Tous</button>${(KCFG.paquet === "cas" ? chsCas() : chsVus()).map((c) => `<button type="button" data-act="k-ch" data-v="${c}" aria-pressed="${KCFG.ch === c}">${esc(COURTS[c])}</button>`).join("")}</div>`}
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
  return `<p class="etiq"><b>${q.multi ? "QCM" : "Choix unique"}</b><span>${q.cas && /^cq/.test(q.cas.id) ? "QCM du cours" : q.src === "cas" ? "Annale" : "Cours"} · ${esc(NOMS[q.ch])}</span></p>${q.cas && !/^cq/.test(q.cas.id) ? `<div class="vign"><p><b>${esc(q.cas.t)}.</b> <span${fini ? " data-lex" : ""}>${esc(q.cas.sc)}</span></p>${q.cas.pl && H.schemas[q.cas.pl] ? `<details class="vign-fig"><summary>Schéma du sujet</summary>${figure(q.cas.pl, { masque: true, bulle: true })}</details>` : ""}</div>` : ""}<h3 class="qtxt">${esc(q.q)}</h3><p class="consigne">${q.multi ? "Plusieurs réponses exactes." : "Une seule réponse exacte."}</p><div class="opts">${opts}</div>${fb}${pied}`;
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
  const bar = it.cas.pts ? ` · ${pts(it.cas.pts)} pour la question entière` : "";
  return `<p class="etiq"><b>Rappel actif</b><span>${esc(NOMS[it.ch])}${bar}</span></p><div class="vign"><p><b>${esc(it.cas.t)}.</b> <span>${esc(it.cas.sc)}</span></p></div><h3 class="qtxt">${esc(q.q)}</h3>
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
  const nc = Math.min(cas.length, Math.round(n * .5)), parCh = {}, l = [];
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


/* ---------- écoute : moteur commun ecoute/moteur.js (fiches, annales, chiffres et définitions lus à voix haute) ---------- */
const ROMAINS = { I: "un", II: "deux", III: "trois", IV: "quatre", V: "cinq", VI: "six", VII: "sept", VIII: "huit", IX: "neuf", X: "dix", XI: "onze", XII: "douze" };
const { vueEcoute } = window.creerEcoute({
  H, $, esc, pl, toast, doux, vu, chsVus, COURTS, vue: () => vue,
  cle: "anat-snc-ecoute", audio: window.ANATSNC_AUDIO, dossier: "anat-snc/audio/", nom: "Anatomie du SNC",
  notes: { corr: "Corrigé" }, direTitres: true,
  /* règles de lecture (titres des blocs et termes du lexique compris) : sigle entre parenthèses après son nom en toutes lettres (non lu),
     lettre V (forme de la capsule interne), branches du trijumeau et aire visuelle (V1, V2), ventricules (V3, V4),
     nerfs crâniens en chiffres romains (lettres isolées seulement : « Vite » ou « VL » restent tels quels), sigles */
  dire: [[/(central|périphérique|cérébro-spinal|cérébral|épinière|grise|blanche|supplémentaire) \((SNC|SNP|LCR|TC|ME|SG|SB|AMS)\)/g, "$1"], [/\s\/\s/g, ", "], [/(\p{Ll})\.(?=\p{Lu})/gu, "$1. "], [/ \(λ\)/g, ""],
    [/(\d+) C, 12 T, 5 L, 5 S(, 1 Co)?/g, (m, n, co) => n + " cervicales, 12 thoraciques, 5 lombaires, 5 sacrées" + (co ? ", 1 coccygienne" : "")],
    [/(en|un|ouverture du) V(?![\p{L}\p{N}])/gu, "$1 vé"], [/V1, V2(,| et) V3/g, "vé un, vé deux et vé trois"], [/V3(?= mandibulaire)|(?<=andibulaire \()V3/g, "vé trois"],
    [/(?<![\p{L}\p{N}])V([12])(?![\p{L}\p{N}])/gu, (m, d) => "vé " + (d === "1" ? "un" : "deux")], [/([Vv]entricule) \(V[34]\)/g, "$1"], [/ \(VL\)/g, ""],
    [/(?<![\p{L}\p{N}])V3(?![\p{L}\p{N}])/gu, "troisième ventricule"], [/(?<![\p{L}\p{N}])V4(?![\p{L}\p{N}])/gu, "quatrième ventricule"],
    [/(?<![\p{L}\p{N}])(XII|XI|X|IX|VIII|VII|VI|IV|V|III|II|I)(?![\p{L}\p{N}])/gu, (m) => ROMAINS[m]],
    [/\bDL6\b/g, "D L six"], [/\bOS4\b/g, "O S quatre"], [/N°/g, "numéro"], [/(\d)\s?°/g, "$1 degrés"], [/\s*≠\s*/g, " différent de "], [/\s*↔\s*/g, " et "],
    [/\b1\/3\b/g, "un tiers"], [/\b2\/3\b/g, "deux tiers"], [/\bC1-C8\b/g, "C1 à C8"],
    [/\bTC\b/g, "tronc cérébral"], [/\bME\b/g, "moelle épinière"], [/\bSG\b/g, "substance grise"], [/\bSB\b/g, "substance blanche"], [/\bVL\b/g, "ventricule latéral"],
    [/\bPA\b/g, "potentiel d'action"], [/\bSN\b/g, "système nerveux"],
    [/\b(SNC|SNP|SNA|LCR|QCM|DAP|AMS|GH|TSH|ACTH|FSH|LH|MSH|ADH|PRL|CC)\b/g, (m) => m.split("").join(" ")]],
  mode: ["an", "Annales"],
  liste: (chs, P, { dire, morceaux }) => {
    const l = [];
    for (const c of H.cas.filter((x) => chs.includes(x.ch))) {
      c.qs.forEach((q, i) => {
        const s = [];
        if (!i) s.push({ t: dire(c.t) + (c.pts ? ", " + pts(c.pts) : "") + ". " + dire(c.sc), p: 0.4 });
        s.push({ t: dire(q.q), p: P * 2, attente: true });
        s.push(...morceaux("Réponse attendue : " + dire(q.r)).map((t) => ({ t, p: 0.3, r: true })));
        if (q.m) s.push({ t: "Moyen mnémotechnique : " + dire(q.m), p: 0.4, r: true });
        l.push({ titre: c.t + (c.qs.length > 1 ? " · " + (i + 1) : ""), sous: COURTS[c.ch], s });
      });
      if (!c.mq) continue;
      /* QCM du sujet ou du cours : énoncé, propositions, silence, puis propositions exactes */
      const s = [{ t: (c.qs.length ? "Q C M du sujet. " : dire(c.t) + ". ") + dire(c.mq.q), p: 0.4 }];
      c.mq.o.forEach((o, k) => s.push({ t: "Proposition " + (k + 1) + " : " + dire(o[0]) + ".", p: 0.5 }));
      Object.assign(s[s.length - 1], { p: P * 2, attente: true });
      s.push(...morceaux("Exactes : " + c.mq.o.filter((o) => o[1]).map((o) => dire(o[0])).join(" ; ") + ".").map((t) => ({ t, p: 0.4, r: true })));
      l.push({ titre: c.t + (c.qs.length ? " · QCM" : ""), sous: COURTS[c.ch], s });
    }
    return l;
  }
});

/* jeux (jeux.js) : schémas à légender, nerfs crâniens, classer, associer, ordre, vrai ou faux, intrus */
const J = window.creerJeux({ $, esc, pl, shuf, toast, vibrer, sansAccent, S, save, vu });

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
  else if (act === "pl-li") surligner(b.closest(".pl-fig"), +b.dataset.i);
  else if (act === "pl-masque") {
    const f = b.closest(".pl-fig"), m = !f.classList.contains("masque");
    f.classList.toggle("masque", m); b.setAttribute("aria-pressed", String(m)); b.textContent = m ? "Afficher les légendes" : "Masquer les légendes";
    f.querySelectorAll(".pl-leg li").forEach((li) => li.classList.remove("vu"));
  }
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
  else if (act === "seance") seance();
  else if (act === "erreurs") serieErreurs();
  else if (act === "effacer") { const z = document.createElement("div"); z.className = "tip"; z.setAttribute("role", "alert"); z.innerHTML = `<p>Effacer les blocs acquis, les cartes, les copies de CC blanc, les résultats des jeux et les examens blancs de ce module ? Les réponses aux QCM restent dans « À revoir » et « Mes erreurs ».</p><div class="btns" style="margin:0"><button class="btn btn-danger" type="button" data-act="effacer2">Effacer</button><button class="btn" type="button" data-act="annuler">Annuler</button></div>`; b.replaceWith(z); z.querySelector("button").focus(); }
  else if (act === "effacer2") { S.b = []; S.f = {}; S.qbest = S.qn = null; S.ex = []; S.cc = []; S.j = {}; save(); rafraichir(); toast("Progression effacée"); }
  else if (act === "annuler") rafraichir();
  else if (act === "cas-mode") { CFG.mode = b.dataset.v; if (arg.length) history.replaceState(null, "", "#annales"); arg = []; rafraichir(); }
  else if (act === "cas-ch") { CFG.ch = b.dataset.v; if (arg.length) history.replaceState(null, "", "#annales"); arg = []; rafraichir(); }
  else if (act === "cas-go") {
    const l = casFiltres();
    if (CFG.mode === "reflexes") lancer("annales", shuf(l.flatMap((c) => c.qs.map((_, i) => carteCas(c, i)))));
    else if (CFG.mode === "rappel") lancer("annales", l.flatMap((c) => c.qs.map((_, i) => itemR(c, i))));
    else lancer("annales", l.flatMap((c) => [...c.qs.map((_, i) => itemQ(Q.get(c.id + "-" + i))), ...(c.mq ? [itemQ(Q.get(c.id + "-m"))] : [])]));
  }
  else if (act === "voir-mq") { const z = b.closest("[data-mq]"); z.querySelector("dd").innerHTML = contenuMq(CAS[z.dataset.mq]); lierTout(z); }
  else if (act === "voir-rep") { const z = b.closest("[data-cas]"), c = CAS[z.dataset.cas], i = +z.dataset.i; z.querySelector("dd").innerHTML = contenuRep(c, c.qs[i], i); lierTout(z); }
  else if (act === "juge-tab") { const z = b.closest("[data-cas]"), c = CAS[z.dataset.cas], i = +z.dataset.i; juger(cleCas(c, i), +b.dataset.n); z.querySelector(".etat-p").outerHTML = point(cleCas(c, i)); b.parentElement.innerHTML = boutonsJuge(cleCas(c, i)); const t = document.querySelector("#v-annales .fhead p"); if (t) { const ks = CQ(); t.textContent = ks.filter(su).length + " / " + ks.length + " réponses sues"; } }
  else if (act === "q-cfg") { const v = b.dataset.v; QCFG[b.dataset.k] = /^\d+$/.test(v) ? +v : v; rafraichir(); }
  else if (act === "q-ch") { const v = b.dataset.v; if (!v) QCFG.chs.clear(); else if (QCFG.chs.has(v)) QCFG.chs.delete(v); else QCFG.chs.add(v); rafraichir(); }
  else if (act === "q-go") { const r = reponses(), p = (q) => (r[q.id] ? (r[q.id].j ? 2 : 0) : 1); lancer("qcm", shuf(qFiltres()).sort((a, c) => p(a) - p(c)).slice(0, QCFG.n).map(itemQ)); }
  else if (act === "ex-go") lancer("qcm", composerExam(QCFG.exn), { exam: true });
  else if (act === "k-paquet") { KCFG.paquet = b.dataset.v; if (KCFG.paquet === "cas" && KCFG.ch && !H.ccCas.includes(KCFG.ch)) KCFG.ch = ""; rafraichir(); }
  else if (act === "k-ch") { KCFG.ch = b.dataset.v; rafraichir(); }
  else if (act === "k-go") lancer("cartes", shuf(cartesDe()));
  else if (act === "k-go20") { const p = (c) => (aRevoir(c.key) ? 0 : !S.f[c.key] ? 1 : su(c.key) ? 3 : 2); lancer("cartes", shuf(cartesDe()).sort((a, c) => p(a) - p(c)).slice(0, 20)); }
  else if (act === "cc-go") lancerCC(b.dataset.id);
  else if (act.startsWith("cc-")) actionCC(act, b);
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
  else if (act === "comparer") { const it = s.items[s.i]; it.txt = $("rap").value; it.ouvert = true; it.cov = couvertureTxt(it.txt, it.cas.qs[it.i].k); rendreSerie(hote()); hote().querySelector(".fb").scrollIntoView({ block: "nearest", behavior: doux() }); }
  else if (act === "juge") { const it = s.items[s.i], n = +b.dataset.n; juger(it.key, n); s.res[s.i] = n; if (n === 0 && !it.deuxieme && s.items.length < 80) s.items.push(Object.assign({}, it, { tourne: false, ouvert: false, txt: "", deuxieme: true })); suivant(); }
  else if (act === "refaire") { const l = s.items.filter((x, i) => x.k === "q" && s.res[i] !== true).map((x) => itemQ(x.q)); SER[vue] = null; lancer(vue, l); }
  else if (act === "ex-i") { s.i = +b.dataset.n; s.confirme = ""; rendreSerie(hote()); }
  else if (act === "ex-prec") { s.i = Math.max(0, s.i - 1); s.confirme = ""; rendreSerie(hote()); scrollTo({ top: 0 }); }
  else if (act === "ex-suiv") { s.i = Math.min(s.items.length - 1, s.i + 1); s.confirme = ""; rendreSerie(hote()); scrollTo({ top: 0 }); }
  else if (act === "ex-fin") { const v = s.items.filter((x) => !x.sel.length).length; if (!v) { terminerExam(); return; } s.confirme = `${pl(v, "question")} sans réponse. Terminer l'examen ?`; rendreSerie(hote()); hote().querySelector("[role=alert]").scrollIntoView({ block: "nearest", behavior: doux() }); }
  else if (act === "ex-fin2") terminerExam();
  else if (act === "ex-continuer") { s.confirme = ""; rendreSerie(hote()); }
});
function actionCC(act, b) {
  const s = SER.annales;
  if (!s || !s.cc) return;
  const h = hote(), garder = () => document.querySelectorAll("#v-annales [data-cc]").forEach((x) => { s.rep[x.dataset.cc] = x.value; });
  const alerte = () => { const a = h.querySelector("[role=alert]"); if (a) a.scrollIntoView({ block: "center", behavior: doux() }); };
  if (act === "cc-quitter") { SER.annales = null; afficher(); scrollTo({ top: 0 }); }
  else if (act === "cc-acc") { s.acc[b.dataset.k] = !s.acc[b.dataset.k]; const y = scrollY; rendreCC(h); scrollTo({ top: y }); }
  else if (act === "cc-aller") { const x = $("ccc-" + b.dataset.n); if (x) x.scrollIntoView({ block: "start", behavior: doux() }); }
  else if (s.bilan) return;
  else if (act === "cc-opt") {
    const k = b.dataset.n + ":o", v = +b.dataset.k, l = s.rep[k] || (s.rep[k] = []), j = l.indexOf(v);
    if (j >= 0) l.splice(j, 1); else l.push(v);
    b.setAttribute("aria-pressed", String(j < 0));
  }
  else if (act === "cc-fin") { garder(); const v = videsCC(s); if (!v) { terminerCC(); return; } s.alerte = "vide"; s.vides = v.charAt(0).toUpperCase() + v.slice(1); rendreCC(h); alerte(); }
  else if (act === "cc-fin2") terminerCC();
  else if (act === "cc-abandon") { garder(); s.alerte = "abandon"; rendreCC(h); alerte(); }
  else if (act === "cc-abandon2") { clearInterval(tCC); SER.annales = null; afficher(); scrollTo({ top: 0 }); }
  else if (act === "cc-continuer") { const y = scrollY; s.alerte = ""; rendreCC(h); scrollTo({ top: y }); }
}
/* planches des fiches, du tableau des annales et de la bulle : toucher une case (ou près de son point) met sa ligne de légende en valeur ;
   copie du CC blanc : toucher une case place le curseur dans sa légende */
document.addEventListener("click", (e) => {
  const svg = e.target.closest && e.target.closest(".pl-svg");
  if (!svg || svg.closest("#v-jeux")) return;
  const cc = svg.closest(".cc-fig[data-n]");
  if (cc) {
    const s = SER.annales, pa = s && s.cc && !s.bilan && s.sj.parts[+cc.dataset.n];
    if (!pa) return;
    const i = J.caseProche(svg, e, pa.p, (k) => pa.idx.includes(k)), x = i >= 0 && document.querySelector(`#v-annales input[data-cc="${cc.dataset.n}:${i}"]`);
    if (x) x.focus();
    return;
  }
  const fig = svg.closest(".pl-fig"), p = fig && H.planches[fig.dataset.pl];
  if (!p) return;
  const i = J.caseProche(svg, e, p);
  if (i >= 0) surligner(fig, i);
});
document.addEventListener("input", (e) => {
  const x = e.target, s = SER.annales;
  if (x.dataset && x.dataset.cc && s && s.cc && !s.bilan) s.rep[x.dataset.cc] = x.value;
});
/* légende en cours de saisie : sa case mise en valeur sur la planche */
document.addEventListener("focusin", (e) => {
  const x = e.target.closest && e.target.closest("input[data-cc]");
  if (!x) return;
  const [n, i] = x.dataset.cc.split(":"), fig = document.querySelector(`#ccq-${n} .cc-fig`);
  if (!fig) return;
  fig.querySelectorAll(".on").forEach((y) => y.classList.remove("on"));
  fig.querySelectorAll(`[data-i="${i}"]`).forEach((y) => y.classList.add("on"));
});
/* Entrée dans une légende : légende suivante */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || !e.target.matches || !e.target.matches("input[data-cc]")) return;
  e.preventDefault();
  const l = [...document.querySelectorAll("#v-annales [data-cc]")], i = l.indexOf(e.target);
  if (l[i + 1]) l[i + 1].focus(); else e.target.blur();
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
  if (!s || s.bilan || s.cc) return;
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
