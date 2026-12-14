/* Anatomie du SNC (P2) : moteur de la page (résumé, fiches, annales et CC blanc, QCM, jeux, cartes, lexique).
   Copie adaptée du moteur de l'anatomie du SNC de P1 (outils/anat-snc/app.js) : même état, mêmes séries ; CC blanc de 15 minutes,
   questions rédigées « tout ou rien » (qs[].tout), QCM au format CC (cinq propositions, tout ou rien : q.cc).
   Données : donnees.js (QCM), annales.js (sujets, annales, H.questions), lexique.js (et H.aides), schemas.js (planches à légender),
   fiches.js ; jeux.js (window.creerJeux : onglet Jeux, comparaison tolérante des légendes écrites). Aucun dessin anatomique propre au
   site : seulement des planches sous licence libre, créditées sous chaque figure.
   État sur l'appareil (localStorage « anat-snc-p2 », champ t), synchronisé avec le compte par Compte.enregistrerModule : b blocs acquis,
   f cartes (répétition espacée), qbest/qn meilleure série, ex examens blancs QCM, cc copies de CC blanc { id, d, s, m }, j jeux { b, p, n, d }.
   Chaque question corrigée passe par Compte.noterReponse : « À revoir », « Mes erreurs », maîtrise par chapitre. */
(function () {
"use strict";
const H = window.ANATSNC2, ID = H.id;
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
    if (r.j && typeof r.j === "object") for (const [k, v] of Object.entries(r.j)) if (v && Number.isFinite(v.b)) { S.j[k] = { b: Math.max(0, Math.min(100, Math.round(v.b))), n: Math.max(0, v.n | 0), d: typeof v.d === "string" ? v.d.slice(0, 10) : "" }; if (Number.isFinite(v.p) && v.p > 0) S.j[k].p = Math.min(100000, Math.round(v.p)); }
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
function avancement(ch, r) {
  r = r || reponses();
  const bl = H.fiches[ch].blocs, qs = QS.filter((q) => q.ch === ch);
  const ok = qs.filter((q) => r[q.id] && r[q.id].j).length, bn = bl.filter((b) => S.b.includes(b.id)).length;
  return { blocs: bn, nb: bl.length, ok, nq: qs.length, pct: Math.round(100 * (0.4 * (bl.length ? bn / bl.length : 1) + 0.6 * (qs.length ? ok / qs.length : 1))) };
}
function maitrisePct() { const l = chsVus(), r = reponses(); return l.length ? Math.round(l.reduce((s, ch) => s + avancement(ch, r).pct, 0) / l.length) : 0; }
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
/* icônes au trait (même dessin que la barre des onglets) */
const ICO = {
  d: '<path d="M9 6l6 6-6 6"/>', g: '<path d="M15 6l-6 6 6 6"/>', b: '<path d="M6 9l6 6 6-6"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  lire: '<path d="M3.5 5.5A1.5 1.5 0 0 1 5 4h6v15H5a1.5 1.5 0 0 0-1.5 1.5z"/><path d="M20.5 5.5A1.5 1.5 0 0 0 19 4h-6v15h6a1.5 1.5 0 0 1 1.5 1.5z"/>',
  annales: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  memos: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.1V16h5v-.1c0-.8.4-1.6 1.1-2.1A6 6 0 0 0 12 3z"/>',
  pieges: '<path d="M10.3 4.2L2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 10v4M12 17.5h.01"/>',
  corrections: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 10"/>',
  verifier: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .9-1 1.6v.3M12 17h.01"/>',
  chiffres: '<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', liste: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  sujet: '<path d="M9 4h6v3H9z"/><path d="M15 5.5h2A1.5 1.5 0 0 1 18.5 7v12a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V7A1.5 1.5 0 0 1 7 5.5h2"/><path d="M9 12l2 2 4-4"/>',
  cible: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  aide: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .9-1 1.6v.3M12 17h.01"/>',
};
const ico = (k, cl) => `<svg class="ico${cl ? " " + cl : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
/* couleur de chaque chapitre (mêmes repères que les schémas : moteur et artères en rouge, sensitif et veines en bleu) */
const TEINTE = { moelle: "--at-nt", motricite: "--at-mot", extrapyr: "--at-k", sensibilite: "--at-sen", arteres: "--at-mot", territoires: "--at-ca", veines: "--at-sen", rappels: "--at-an" };
const teinte = (ch) => `--ch:var(${TEINTE[ch] || "--accent"})`;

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
const AIDES = H.aides || {}, CLE_AIDE = "anat-snc-p2-aide";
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
const creditHtml = (cr) => (!cr ? "" : `<small class="fig-cr">${cr.u ? `Illustration : <a href="${cr.u}" target="_blank" rel="noopener">${esc(cr.n)}</a>` : "Schéma : " + esc(cr.n)}${cr.l ? `, licence <a href="${cr.lu}" target="_blank" rel="noopener">${esc(cr.l)}</a>` : ""}${cr.m ? ", " + esc(cr.m) : ""}</small>`);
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
const VUES = ["resume", "fiches", "annales", "qcm", "jeux", "cartes", "lexique"];
let vue = "", arg = [];
const SER = {}; // série en cours dans une vue (annales, qcm, cartes)
function lireHash() {
  const [v, ...a] = decodeURIComponent(location.hash.replace(/^#/, "")).split("/");
  return [VUES.includes(v) ? v : "resume", a];
}
function afficher(focus) {
  const [v, a] = lireHash();
  const change = v !== vue;
  vue = v; arg = a;
  for (const x of VUES) $("v-" + x).hidden = x !== v;
  document.querySelectorAll(".mtabs > a").forEach((l) => { if (l.dataset.v === v) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current"); });
  fermerDef();
  if (v !== "fiches") LECT = null;
  ({ resume: vueResume, fiches: vueFiches, annales: vueAnnales, qcm: vueQcm, jeux: () => J.vueJeux(a), cartes: vueCartes, lexique: vueLexique })[v]();
  majPlanLateral();
  majProgLaterale();
  document.documentElement.toggleAttribute("data-lecture", v === "fiches" && !!LECT); // téléphone : lecture plein écran
  document.title = ({ resume: "Anatomie du SNC · P2", fiches: "Fiches", annales: "Annales et CC blanc", qcm: "QCM", jeux: "Jeux", cartes: "Cartes", lexique: "Lexique" })[v] + (v === "resume" ? "" : " · Anatomie du SNC P2") + " · EOPour les nuls";
  const cible = (v === "lexique" && a[0] && $("lx-" + a[0])) || (v === "annales" && a[0] && CAS[a[0]] && !SER.annales && $("cas-" + a[0]));
  if (cible) cible.scrollIntoView({ block: "start" });
  else if (change || focus) scrollTo({ top: 0 });
  if (focus && !cible) $("vue").focus({ preventScroll: true });
}
const rafraichir = () => { const y = scrollY; afficher(); scrollTo({ top: y }); };
addEventListener("hashchange", () => afficher(true));

/* ---------- résumé ----------
   L'essentiel de chaque chapitre (H.essentiel, fiches.js), puis les questions des annales avec une réponse courte (rc, sinon r)
   et les propositions exactes des QCM ; « Masquer les réponses » pour s'interroger (toucher une réponse la révèle). */
let rsMasque = false;
const repCourte = (q) => q.rc || q.r;
const exactes = (mq) => mq.o.filter((o) => o[1]).map((o) => o[0]).join(" ; ") + ".";
/* accordéons (résumé, tableau des annales, lexique) : une ligne par chapitre ou par sujet, ouverte au toucher ; état gardé le temps de la visite */
const ouverts = new Set();
const accordeon = (cle, titre, sous, corps, o) => {
  o = o || {};
  return `<details class="acc-i${o.cl ? " " + o.cl : ""}" data-acc="${cle}"${o.id ? ` id="${o.id}"` : ""}${o.ch ? ` style="${teinte(o.ch)}"` : ""}${o.ouvert || ouverts.has(cle) ? " open" : ""}><summary>${o.ch ? `<span class="acc-d" aria-hidden="true"></span>` : ""}<span class="acc-t"><b>${titre}</b>${sous ? `<small>${sous}</small>` : ""}</span>${o.fin || ""}${ico("b", "chev")}</summary><div class="acc-c${o.ccl ? " " + o.ccl : ""}">${corps}</div></details>`;
};
const libTout = (h) => { const l = [...h.querySelectorAll("details.acc-i")]; return l.length && l.every((d) => d.open) ? "Tout replier" : "Tout déplier"; };
const barreAcc = (gauche) => `<div class="acc-barre">${gauche}<button class="lienbtn" type="button" data-act="acc-tout">Tout déplier</button></div>`;
document.addEventListener("toggle", (e) => {
  const d = e.target;
  if (d.id === "q-chs") { choixOuvert = d.open; return; }
  if (!d.matches || !d.matches("details.acc-i[data-acc]")) return;
  if (d.open) ouverts.add(d.dataset.acc); else ouverts.delete(d.dataset.acc);
  const v = d.closest(".dview"), b = v && v.querySelector('[data-act="acc-tout"]');
  if (b) b.textContent = libTout(v);
}, true);
/* ---------- résumé ----------
   Deux parties (#resume : l'essentiel de chaque chapitre, H.essentiel ; #resume/annales : questions des annales avec une réponse courte, rc, sinon r,
   et propositions exactes des QCM), chacune en accordéons par chapitre ou par sujet ; « Masquer les réponses » pour s'interroger. */
function vueResume() {
  const h = $("v-resume"), an = arg[0] === "annales";
  const ligne = (q, r, id) => `<div><dt>${esc(q)}</dt><dd>${rsMasque ? `<button class="voile" type="button" data-act="rs-voir" data-r="${esc(id)}">Voir la réponse</button>` : `<span data-lex>${esc(r)}</span>`}</dd></div>`;
  const lignes = (c) => [...c.qs.map((q, i) => ligne(q.d, repCourte(q), c.id + "-" + i)), ...(c.mq ? [ligne((c.qs.length ? "QCM : " : "") + c.mq.q.replace(/\s*:$/, "") + " : propositions exactes ?", exactes(c.mq), c.id + "-m")] : [])];
  const nav = `<nav class="seg plein rs-seg" aria-label="Partie du résumé"><a href="#resume"${an ? "" : ' aria-current="page"'}>L'essentiel</a><a href="#resume/annales"${an ? ' aria-current="page"' : ""}>Questions d'annales</a></nav>`;
  let corps;
  if (!an) {
    const chs = chsVus().filter((ch) => H.essentiel[ch]);
    corps = barreAcc(`<p>${pl(chs.length, "chapitre")}</p>`) + `<div class="acc">${chs.map((ch) => accordeon("e-" + ch, esc(NOMS[ch]), pl(H.essentiel[ch].length, "point clé", "points clés"), `<ul class="rs-l" data-lex>${H.essentiel[ch].map((x) => `<li>${x}</li>`).join("")}</ul><a class="acc-lien" href="#fiches/${ch}">Lire les fiches du chapitre ${ico("d")}</a>`, { ch })).join("")}</div>
      <button class="lienbtn" type="button" data-act="effacer">Effacer ma progression dans ce module</button>`;
  } else {
    const cas = H.cas.filter((c) => vu(c.ch));
    const grp = [["g-s1", "Sujet d'entraînement", cas.filter((c) => c.id.startsWith("s1")), "sujet"], ...chsVus().map((ch) => ["g-" + ch, esc(NOMS[ch]), cas.filter((c) => c.id.startsWith("qt") && c.ch === ch), ch])].filter((g) => g[2].length);
    corps = barreAcc(`<label class="inter"><input type="checkbox" data-chg="rs-masque"${rsMasque ? " checked" : ""}><span>Masquer les réponses</span></label>`)
      + `<div class="acc">${grp.map(([k, t, l, ch]) => { const li = l.flatMap(lignes); return accordeon(k, t, (ch !== "sujet" ? "Questions types · " : "Sujet corrigé · ") + pl(li.length, "question"), `<dl class="rs-qa">${li.join("")}</dl>`, { ch }); }).join("")}</div>
      <p class="rs-pied"><a href="#annales/tableau">Réponses détaillées, barème et schémas</a> · <a href="#annales/cc">CC blanc</a></p>`;
  }
  h.innerHTML = `<div class="fhead"><h2>Résumé</h2><p>${an ? "Questions des annales et réponses courtes" : "L'essentiel de chaque chapitre"}</p></div>${nav}${corps}`;
  const b = h.querySelector('[data-act="acc-tout"]');
  if (b) b.textContent = libTout(h);
  lierTout(h);
}
function reponseRs(id) {
  const [cid, i] = id.split("-"), c = CAS[cid];
  return i === "m" ? exactes(c.mq) : repCourte(c.qs[+i]);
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
    const liens = ids.map((id) => `<a class="an-tag" href="#annales/${id}" title="${esc(CAS[id].t)} : ${esc(CAS[id].sc)}">${/^qt/.test(id) ? "Question type" : "Annale · " + esc(CAS[id].t.replace(/^.*Question /, "Q"))}</a>`).join("");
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
/* nombre d'entrées d'une page de révision (sommaire des fiches) */
function nbPage(page) {
  const chs = chsVus(), bl = chs.flatMap((ch) => H.fiches[ch].blocs), cas = H.cas.filter((c) => vu(c.ch));
  if (page === "annales") return pl(bl.filter((b) => (b.an || []).some((id) => CAS[id])).length, "bloc lié", "blocs liés");
  if (page === "chiffres") return pl(H.chiffres.filter((c) => vu(c.ch)).length, "chiffre");
  const k = PAGES[page][1], n = bl.reduce((s, b) => s + (b.n || []).filter((x) => x[0] === k).length, 0)
    + (page === "memos" ? cas.reduce((s, c) => s + c.qs.filter((q) => q.m).length, 0) : page === "corrections" ? cas.reduce((s, c) => s + c.qs.filter((q) => q.e && /^(Correction|Corrigé)/.test(q.e)).length, 0) : 0);
  return ({ memos: pl(n, "mnémo"), pieges: pl(n, "piège"), corrections: pl(n, "correction"), verifier: pl(n, "point") })[page];
}
/* ---------- fiches ----------
   Sommaire (#fiches) : reprise de la lecture, chapitres avec leur avancement, pages de révision.
   Lecture (#fiches/<chapitre>[/<bloc> | /fin]) : un bloc à la fois (13/12/2026 : « le scroll infini sur tel je trouve pas ça top »),
   plan du chapitre, barre de progression par bloc, Précédent / Suivant (barre collée en bas, flèches du clavier, balayage sur téléphone),
   bilan en fin de chapitre ; sur ordinateur, plan des chapitres et des blocs dans la barre latérale (majPlanLateral). */
const CLE_LU = ID + "-lu";
function dernierLu() {
  try {
    const [ch, b] = (localStorage.getItem(CLE_LU) || "").split("/");
    const i = CHS.includes(ch) && vu(ch) ? H.fiches[ch].blocs.findIndex((x) => x.id === b) : -1;
    return i >= 0 ? { ch, i, b: H.fiches[ch].blocs[i] } : null;
  } catch (e) { return null; }
}
let LECT = null; // lecture en cours : { ch, i } (i = nombre de blocs : bilan du chapitre)
function vueFiches() {
  const h = $("v-fiches"), page = PAGES[arg[0]] ? arg[0] : null;
  LECT = null;
  h.dataset.ch = "";
  if (page) {
    h.innerHTML = `<div class="lect-tete"><div class="lect-haut"><a class="lect-ret" href="#fiches">${ico("g")}<span>Sommaire</span></a></div><h2>${PAGES[page][0]}</h2></div>${pageTransverse(page)}`;
    lierTout(h);
    return;
  }
  const ch = CHS.includes(arg[0]) && vu(arg[0]) ? arg[0] : null;
  if (!ch) { h.innerHTML = sommaire(); return; }
  const f = H.fiches[ch], n = f.blocs.length, k = f.blocs.findIndex((b) => b.id === arg[1]);
  LECT = { ch, i: arg[1] === "fin" ? n : Math.max(0, k) };
  h.dataset.ch = ch;
  h.innerHTML = lecture(ch);
  lierTout(h);
  marquerAnnales(h);
  majLecture();
}
function sommaire() {
  const chs = chsVus(), rp = reponses(), tot = chs.reduce((s, ch) => s + H.fiches[ch].blocs.length, 0), acq = chs.reduce((s, ch) => s + avancement(ch, rp).blocs, 0), r = dernierLu();
  const reprise = r ? `<a class="reprise" href="#fiches/${r.ch}/${r.b.id}" style="${teinte(r.ch)}"><span class="rp-ic">${ico("lire")}</span><span class="rp-t"><small>Reprendre la lecture</small><b>${esc(r.b.t)}</b><span>${esc(COURTS[r.ch])} · bloc ${r.i + 1} sur ${H.fiches[r.ch].blocs.length}</span></span>${ico("d", "chev")}</a>` : "";
  return `<div class="fhead"><h2>Fiches</h2><p>${acq} / ${pl(tot, "bloc acquis", "blocs acquis")}</p></div>${meter(tot ? (100 * acq) / tot : 0)}${reprise}
  <h3 class="liste-t">Chapitres</h3>
  <ol class="som-l">${chs.map((ch, i) => { const a = avancement(ch, rp), fini = a.blocs === a.nb; return `<li><a href="#fiches/${ch}" style="${teinte(ch)}"><span class="som-n${fini ? " fait" : ""}">${fini ? ico("ok") : i + 1}</span><span class="som-t"><b>${esc(NOMS[ch])}</b><small>${pl(a.nb, "bloc")}${a.blocs ? " · " + a.blocs + " acquis" : ""}</small><span class="som-m" aria-hidden="true"><i style="width:${Math.round((100 * a.blocs) / a.nb)}%"></i></span></span>${ico("d", "chev")}</a></li>`; }).join("")}</ol>
  <h3 class="liste-t">Pages de révision</h3>
  <ul class="som-l som-p">${Object.entries(PAGES).map(([k, [t]]) => `<li><a href="#fiches/${k}"><span class="som-ic">${ico(k)}</span><span class="som-t"><b>${t}</b><small>${nbPage(k)}</small></span>${ico("d", "chev")}</a></li>`).join("")}</ul>`;
}
function lecture(ch) {
  const f = H.fiches[ch], n = f.blocs.length;
  const blocs = f.blocs.map((b, k) => {
    const figs = (b.s || []).map((id) => figure(id)).join("");
    const an = (b.an || []).filter((id) => CAS[id] && vu(CAS[id].ch)), lAn = an.length ? `<p class="an-liens">Annales : ${an.map((id) => `<a href="#annales/${id}">${esc(CAS[id].t)}</a>`).join(", ")}</p>` : "";
    const texte = `<div data-lex>${b.h || ""}${notes(b.n)}${lAn}</div>`;
    return `<article class="dbloc${b.p ? " partiel-b" : ""}" id="bl-${b.id}" hidden><h3 data-n="${k + 1}" tabindex="-1">${esc(b.t)}${b.p ? ` <span class="partiel">Annoncé au partiel</span>` : ""}</h3>${sourcePn(b)}${b.large ? (b.h ? `<div data-lex>${b.h}</div>` : "") + figs + `<div data-lex>${notes(b.n)}${lAn}</div>` : figs ? `<div class="bgrid">${texte}<div>${figs}</div></div>` : `<div class="etroit">${texte}</div>`}</article>`;
  }).join("");
  return `<div class="lect" style="${teinte(ch)}">
    <div class="lect-tete">
      <div class="lect-haut"><a class="lect-ret" href="#fiches" aria-label="Retour au sommaire">${ico("g", "ret-g")}${ico("x", "ret-x")}<span>Sommaire</span></a>
        <span class="lect-titre"><b>${esc(COURTS[ch] || NOMS[ch])}</b><small class="lect-pos-h"></small></span>
        <details class="plan"><summary aria-label="Plan du chapitre"><span class="plan-pos"></span>${ico("b", "chev")}${ico("liste", "plan-ic")}</summary><ol class="plan-l">${f.blocs.map((b, k) => `<li><button type="button" data-act="lect-aller" data-i="${k}"><span class="num-b">${k + 1}</span><span class="plan-t">${esc(b.t)}</span><span class="pf">${ico("ok")}</span></button></li>`).join("")}<li><button type="button" data-act="lect-aller" data-i="${n}"><span class="num-b num-fin">${ico("ok")}</span><span class="plan-t">Bilan du chapitre</span></button></li></ol></details></div>
      <h2>${esc(NOMS[ch])}</h2>
      <div class="lect-prog" role="group" aria-label="Blocs du chapitre">${f.blocs.map((b, k) => `<button type="button" data-act="lect-aller" data-i="${k}" aria-label="Bloc ${k + 1} : ${esc(b.t)}"><i></i></button>`).join("")}</div>
    </div>
    <p class="lect-intro">${esc(f.resume)}</p>
    <div class="lect-corps">${blocs}<section class="lect-fin" hidden></section></div>
    <p class="vh" aria-live="polite" id="lect-annonce"></p>
    <nav class="lect-nav" aria-label="Lecture du chapitre">
      <button class="btn lect-prec" type="button" data-act="lect-prec" aria-label="Bloc précédent" title="Bloc précédent (flèche gauche)" aria-keyshortcuts="ArrowLeft">${ico("g")}<span>Précédent</span></button>
      <span class="lect-pos" aria-hidden="true"></span>
      <button class="btn compris" type="button" data-act="bloc" data-b="" aria-pressed="false">${ico("ok")}<span class="lb-l">Marquer comme acquis</span><span class="lb-c">Acquis</span></button>
      <button class="btn btn-primary lect-suiv" type="button" data-act="lect-suiv" title="Bloc suivant (flèche droite)" aria-keyshortcuts="ArrowRight"><span>Suivant</span>${ico("d")}</button>
    </nav>
  </div>`;
}
/* bilan du chapitre : blocs acquis, blocs à reprendre, vérification par QCM et annales */
function finChapitre(ch) {
  const f = H.fiches[ch], ok = f.blocs.filter((b) => S.b.includes(b.id)).length, manq = f.blocs.map((b, k) => [b, k]).filter(([b]) => !S.b.includes(b.id));
  const cas = H.cas.filter((c) => c.ch === ch).length;
  return `<div class="fin-c"><span class="fin-ic${manq.length ? "" : " fait"}" aria-hidden="true">${ico(manq.length ? "lire" : "ok")}</span><h3 tabindex="-1">Bilan du chapitre</h3>
    <p class="fin-n"><b>${ok}</b> / ${pl(f.blocs.length, "bloc acquis", "blocs acquis")}</p>${meter((100 * ok) / f.blocs.length)}
    ${manq.length ? `<p class="fin-s">À reprendre</p><ul class="fin-l">${manq.map(([b, k]) => `<li><button type="button" data-act="lect-aller" data-i="${k}"><span class="num-b">${k + 1}</span><span>${esc(b.t)}</span>${ico("d", "chev")}</button></li>`).join("")}</ul>` : `<p class="fin-s">Tous les blocs du chapitre sont acquis.</p>`}
    <div class="fin-btns"><button class="btn btn-primary" type="button" data-act="verif-ch" data-ch="${ch}">10 questions sur ce chapitre</button>${cas ? `<a class="btn" href="#annales/${ch}">${pl(cas, "question d'annale", "questions d'annales")}</a>` : ""}</div></div>`;
}
/* affiche le bloc i (i = nombre de blocs : bilan) ; o.sens : animation, o.defiler : remonter au début du bloc */
function montrer(i, o) {
  if (!LECT) return;
  const n = H.fiches[LECT.ch].blocs.length;
  i = Math.max(0, Math.min(n, i));
  if (i === LECT.i && !(o && o.force)) return;
  LECT.i = i;
  majLecture(o || {});
}
function majLecture(o) {
  o = o || {};
  const h = $("v-fiches"), ch = LECT.ch, f = H.fiches[ch], n = f.blocs.length, i = LECT.i, b = f.blocs[i];
  const vis = h.querySelectorAll(".lect-corps > .dbloc"), fin = h.querySelector(".lect-fin");
  vis.forEach((a, k) => { a.hidden = k !== i; });
  fin.hidden = i !== n;
  if (i === n) fin.innerHTML = finChapitre(ch);
  h.querySelector(".lect-intro").hidden = i !== 0;
  h.querySelector(".plan-pos").innerHTML = b ? `Bloc <b>${i + 1}</b> sur ${n}` : "Bilan du chapitre";
  h.querySelector(".lect-pos-h").textContent = b ? `Bloc ${i + 1} sur ${n}` : "Bilan du chapitre";
  h.querySelector(".lect-pos").textContent = b ? `${i + 1} / ${n}` : "Bilan";
  h.querySelectorAll(".plan-l button").forEach((x) => { const k = +x.dataset.i; x.toggleAttribute("aria-current", k === i); if (k < n) x.classList.toggle("fait", S.b.includes(f.blocs[k].id)); });
  h.querySelectorAll(".lect-prog button").forEach((x) => { const k = +x.dataset.i; x.classList.toggle("fait", S.b.includes(f.blocs[k].id)); x.toggleAttribute("aria-current", k === i); });
  const prec = h.querySelector(".lect-prec"), c = h.querySelector(".lect-nav .compris"), s = h.querySelector(".lect-suiv");
  prec.disabled = i === 0;
  c.hidden = !b;
  if (b) { const fait = S.b.includes(b.id); c.dataset.b = b.id; c.setAttribute("aria-pressed", String(fait)); c.classList.toggle("fait", fait); c.querySelector(".lb-l").textContent = fait ? "Bloc acquis" : "Marquer comme acquis"; }
  const suiv = chsVus()[chsVus().indexOf(ch) + 1];
  s.dataset.act = b ? "lect-suiv" : "lect-ch-suiv";
  s.querySelector("span").textContent = b ? (i === n - 1 ? "Bilan" : "Suivant") : suiv ? "Chapitre suivant" : "Sommaire";
  s.dataset.v = b ? "" : suiv || "";
  h.querySelector(".lect-nav").classList.toggle("au-bilan", !b);
  const hash = "#fiches/" + ch + "/" + (b ? b.id : "fin");
  if (location.hash !== hash) history.replaceState(null, "", hash);
  arg = [ch, b ? b.id : "fin"];
  try { if (b) localStorage.setItem(CLE_LU, ch + "/" + b.id); } catch (e) {}
  majPlanLateral();
  const plan = h.querySelector("details.plan");
  if (plan) plan.open = false;
  const cible = b ? $("bl-" + b.id) : fin;
  if (o.sens && animOk()) { cible.classList.remove("entre-g", "entre-d"); void cible.offsetWidth; cible.classList.add(o.sens > 0 ? "entre-d" : "entre-g"); }
  if (o.defiler) {
    const y = cible.getBoundingClientRect().top + scrollY - 72;
    if (scrollY > y || (i === 0 && scrollY > 0)) scrollTo({ top: i === 0 ? 0 : Math.max(0, y) });
  }
  if (o.annoncer) $("lect-annonce").textContent = b ? `Bloc ${i + 1} sur ${n} : ${b.t}` : "Bilan du chapitre";
}
/* barre latérale (ordinateur) : chapitres des fiches, et blocs du chapitre ouvert */
function majPlanLateral() {
  const nav = document.querySelector(".mtabs"), lien = nav && nav.querySelector(':scope > a[data-v="fiches"]');
  if (!lien) return;
  let z = nav.querySelector(".mt-plan");
  if (vue !== "fiches") { if (z) z.remove(); return; }
  if (!z) { z = document.createElement("ol"); z.className = "mt-plan"; z.setAttribute("aria-label", "Chapitres des fiches"); lien.after(z); }
  const rp = reponses();
  z.innerHTML = chsVus().map((ch) => {
    const a = avancement(ch, rp), cur = LECT && LECT.ch === ch;
    return `<li style="${teinte(ch)}"><a href="#fiches/${ch}"${cur ? ' aria-current="true"' : ""}><span class="mp-d" aria-hidden="true"></span><span class="mp-t">${esc(COURTS[ch])}</span><small>${a.blocs}/${a.nb}</small></a>${cur ? `<ol class="mp-b">${H.fiches[ch].blocs.map((b, k) => `<li><a href="#fiches/${ch}/${b.id}" data-i="${k}"${k === LECT.i ? ' aria-current="step"' : ""}${S.b.includes(b.id) ? ' class="fait"' : ""}><span class="num-b">${k + 1}</span><span>${esc(b.t)}</span></a></li>`).join("")}</ol>` : ""}</li>`;
  }).join("");
}
function pageTransverse(page) {
  if (page === "annales") return `<p class="aide">Blocs des fiches liés au sujet d'entraînement et aux questions types. Dans les fiches, les passages demandés au sujet d'entraînement sont surlignés.</p>` + chsVus().map((ch) => {
    const bl = H.fiches[ch].blocs, l = bl.filter((b) => (b.an || []).some((id) => CAS[id]));
    return l.length ? `<h3 class="groupe-t">${esc(NOMS[ch])}</h3><ul class="som-l som-p">${l.map((b) => `<li><a href="#fiches/${ch}/${b.id}" style="${teinte(ch)}"><span class="som-n">${bl.indexOf(b) + 1}</span><span class="som-t"><b>${esc(b.t)}</b><small>${b.an.filter((id) => CAS[id]).map((id) => esc(CAS[id].t)).join(", ")}</small></span>${ico("d", "chev")}</a></li>`).join("")}</ul>` : "";
  }).join("");
  if (page === "chiffres") return chsVus().map((ch) => { const l = H.chiffres.filter((c) => c.ch === ch); return l.length ? `<h3 class="groupe-t">${esc(NOMS[ch])}</h3><table class="chif"><tbody>${l.map((c) => `<tr><td>${esc(c.q)}</td><td>${esc(c.r)}</td></tr>`).join("")}</tbody></table>` : ""; }).join("");
  const k = PAGES[page][1];
  const intro = page === "verifier" ? `<p class="aide">Sur ces points, le cours, les corrigés et les manuels d'anatomie divergent ou restent imprécis. La version enseignée en cours reste la référence pour le CC ; en cas de doute, demander confirmation à l'enseignant.</p>`
    : page === "corrections" ? `<p class="aide">Erreurs relevées dans les supports ou les corrigés qui circulent, avec la version exacte.</p>` : "";
  return intro + chsVus().map((ch) => {
    const l = H.fiches[ch].blocs.flatMap((b) => (b.n || []).filter((n) => n[0] === k).map((n) => `<p class="nt ${k}"><b>${esc(b.t)}</b><span>${n[1]}</span></p>`));
    const ext = page === "memos" ? H.cas.filter((c) => c.ch === ch).flatMap((c) => c.qs.filter((q) => q.m).map((q) => `<p class="nt memo"><b>${esc(c.t)}</b><span>${esc(q.m)}</span></p>`))
      : page === "corrections" ? H.cas.filter((c) => c.ch === ch).flatMap((c) => c.qs.filter((q) => q.e && /^(Correction|Corrigé)/.test(q.e)).map((q) => `<p class="nt corr"><b>${esc(c.t)}</b><span>${esc(q.e)}</span></p>`)) : [];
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
  let ouvrir = "";
  if (arg[0] && MODES_AN.some(([k]) => k === arg[0])) CFG.mode = arg[0];
  else if (arg[0] && H.ccCas.includes(arg[0])) { CFG.ch = arg[0]; if (CFG.mode === "cc") CFG.mode = "tableau"; }
  else if (arg[0] && CAS[arg[0]]) { CFG.mode = "tableau"; CFG.ch = ""; CFG.rev = false; ouvrir = arg[0]; }
  const l = casFiltres(), n = l.reduce((s, c) => s + c.qs.length, 0), nm = n + l.filter((c) => c.mq).length;
  const total = H.cas.filter((c) => vu(c.ch)), ks = CQ();
  const aide = { tableau: "Sujet d'entraînement corrigé et questions types rédigées d'après le cours : réponse attendue, mots-clés, barème. Toucher une annale pour l'ouvrir.", reflexes: "Une carte par question : la question en quelques mots au recto, la réponse attendue au verso.", rappel: "Répondre par écrit, puis comparer : les mots-clés attendus sont repérés dans la réponse.", qcm: "Les mêmes questions en QCM et choix unique, pour vérifier les notions." }[CFG.mode];
  const filtres = `<div class="filtres"><label class="choix-w"><span class="vh">Chapitre</span><select class="choix-l" data-chg="cas-ch"><option value="">Tous les chapitres (${total.length})</option>${chsCas().map((c) => `<option value="${c}"${CFG.ch === c ? " selected" : ""}>${esc(NOMS[c])} (${total.filter((x) => x.ch === c).length})</option>`).join("")}</select></label>
    <label class="inter"><input type="checkbox" data-chg="cas-rev"${CFG.rev ? " checked" : ""}><span>Non sues seulement</span></label>${CFG.mode === "tableau" ? `<label class="inter"><input type="checkbox" data-chg="cas-masque"${CFG.masque ? " checked" : ""}><span>Masquer les réponses</span></label>` : ""}</div>`;
  const nb = CFG.mode === "qcm" ? nm : n;
  h.innerHTML = `<div class="fhead"><h2>Annales</h2><p>${CFG.mode === "cc" ? (S.cc.length ? pl(S.cc.length, "copie corrigée", "copies corrigées") : "CC blanc de 15 minutes") : ks.filter(su).length + " / " + ks.length + " réponses sues"}</p></div>
    <div class="seg plein" role="group" aria-label="Mode">${MODES_AN.map(([k, t]) => `<button type="button" data-act="cas-mode" data-v="${k}" aria-pressed="${CFG.mode === k}">${t}</button>`).join("")}</div>`
    + (CFG.mode === "cc" ? ecranCC() : filtres + `<p class="aide">${aide}</p>`
    + (!l.length ? `<p class="vide-d">Toutes les annales de cette sélection sont sues.</p>` : CFG.mode === "tableau" ? barreAcc(`<p>${pl(l.length, "annale")}</p>`) + `<div class="acc caslist">${l.map((c) => ligneCas(c, c.id === ouvrir)).join("")}</div>`
      : `<div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="cas-go"${nb ? "" : " disabled"}>Commencer : ${CFG.mode === "qcm" ? pl(nm, "question") : CFG.mode === "reflexes" ? pl(n, "carte") : pl(n, "question")}</button></div>${CFG.mode !== "qcm" && l.some((c) => !c.qs.length) ? `<p class="aide">Les QCM posés en cours n'ont pas de question rédigée : mode QCM ou Tableau.</p>` : ""}`));
  const b = h.querySelector('[data-act="acc-tout"]');
  if (b) b.textContent = libTout(h);
  if (CFG.mode === "tableau") lierTout(h);
}
const point = (k) => `<span class="etat-p${su(k) ? " su" : S.f[k] ? " rev" : ""}" title="${su(k) ? "su" : S.f[k] ? "à revoir" : "pas encore vu"}"></span>`;
const pts = (n) => (n ? String(n).replace(".", ",") + (n >= 2 ? " points" : " point") : "");
/* une annale = une ligne repliable : titre, chapitre, barème, état de chaque question ; dépliée : énoncé, schéma, réponses */
const etatsCas = (c) => c.qs.map((_, i) => { const k = cleCas(c, i); return `<i class="${su(k) ? "su" : S.f[k] ? "rev" : ""}"></i>`; }).join("");
const ligneCas = (c, ouvert) => accordeon("cas-" + c.id, esc(c.t), [esc(COURTS[c.ch]), pts(c.pts), pl(c.qs.length + (c.mq ? 1 : 0), "question")].filter(Boolean).join(" · "),
  `<div><p class="sc" data-lex>${esc(c.sc)}</p>${c.pl && H.schemas[c.pl] ? figure(c.pl, { masque: CFG.masque }) : ""}</div><dl class="cq2" style="padding:0">${c.qs.map((q, i) => blocRep(c, q, i, !CFG.masque)).join("")}${c.mq ? blocMq(c, !CFG.masque) : ""}</dl>`,
  { id: "cas-" + c.id, ch: c.ch, cl: "casd", ccl: "casl", ouvert, fin: c.qs.length ? `<span class="acc-etats" aria-hidden="true">${etatsCas(c)}</span>` : "" });
const blocRep = (c, q, i, ouvert) => `<div class="cq2" data-cas="${c.id}" data-i="${i}"><dt>${point(cleCas(c, i))} ${esc(q.q)}</dt><dd>${ouvert ? contenuRep(c, q, i) : `<button class="voile" type="button" data-act="voir-rep">Voir la réponse attendue</button>`}</dd></div>`;
/* réponse attendue en lignes courtes : une phrase par ligne, terme avant « : » en gras (lecture rapide sur téléphone) */
const repHtml = (r) => {
  const ph = String(r).split(/(?<=[.;])\s+(?=[A-ZÉÈÀÂÎ0-9])/).filter(Boolean);
  const ligne = (t) => { const m = t.match(/^([^:]{2,48}?) : ([\s\S]+)$/); return m ? `<b>${esc(m[1])}</b> : ${esc(m[2])}` : esc(t); };
  return ph.length > 1 ? `<ul class="rep-l">${ph.map((t) => `<li>${ligne(t)}</li>`).join("")}</ul>` : `<span>${ligne(ph[0] || "")}</span>`;
};
const contenuRep = (c, q, i) => `<div class="rep" data-lex>${repHtml(q.r)}</div>${q.e ? `<span class="rep-e" data-lex>${esc(q.e)}</span>` : ""}${q.m ? `<span class="mn">${esc(q.m)}</span>` : ""}<span class="btns juge-t" style="margin-top:8px">${boutonsJuge(cleCas(c, i))}</span>`;
const boutonsJuge = (k) => `<button class="btn btn-sm" type="button" data-act="juge-tab" data-n="0" aria-pressed="${!!S.f[k] && !su(k)}">À revoir</button><button class="btn btn-sm" type="button" data-act="juge-tab" data-n="2" aria-pressed="${su(k)}">Su</button>`;
/* QCM du sujet (ou posé en cours) : propositions, puis correction (exactes en gras, explication des fausses) */
const blocMq = (c, ouvert) => `<div class="cq2" data-mq="${c.id}"><dt>${esc(c.mq.q)} <small class="mq-t">QCM</small></dt><dd>${ouvert ? contenuMq(c) : `<ol class="mq-o" type="a">${c.mq.o.map((o) => `<li>${esc(o[0])}</li>`).join("")}</ol><button class="voile" type="button" data-act="voir-mq">Voir la correction</button>`}</dd></div>`;
const contenuMq = (c) => `<ol class="mq-o" type="a" data-lex>${c.mq.o.map((o) => `<li class="${o[1] ? "oui" : "non"}">${o[1] ? `<b>${esc(o[0])}</b> <span class="mq-v">exacte</span>` : esc(o[0])}${o[2] ? `<small>${esc(o[2])}</small>` : ""}</li>`).join("")}</ol>${c.mq.e ? `<p class="rep-e" data-lex>${esc(c.mq.e)}</p>` : ""}`;

/* ---------- CC blanc ----------
   Sujet d'entraînement (H.sujets, 15 minutes) ou sujet inédit tiré au hasard : une planche à légender (huit cases, 4 points), quatre QCM
   au format CC (2 points, tout ou rien), deux questions à réponse courte (4 points ; « tout » : entièrement bonne ou fausse). Copie sur une seule page, comme sur papier ; correction à la fin. Légendes reconnues par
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
  const p = shuf(Object.values(H.planches).filter((x) => vu(x.ch) && x.cibles.length >= 6))[0];
  const idx = p ? shuf(p.cibles.map((_, i) => i)).slice(0, 8) : [];
  const ecr = shuf(H.cas.filter((c) => vu(c.ch)).flatMap((c) => c.qs.map((q, i) => [c, i, q])).filter(([, , q]) => q.k.length >= 3 && !/^Légender/.test(q.q))).slice(0, 2);
  const qcm = shuf(QS.filter((q) => vu(q.ch) && q.cc)).slice(0, 4);
  return { id: "x", t: "Sujet inédit", duree: 15, regle: "tout", bareme: "Un schéma à légender (4 points), quatre QCM (2 points chacun, tout ou rien, sans points négatifs), deux questions à réponse courte (4 points chacune).",
    parts: [...(p ? [{ k: "pl", c: null, p, idx, qs: [], pts: 4 }] : []), ...qcm.map((q) => ({ k: "qcm", c: q.cas, q, pts: 2 })), ...ecr.map(([c, i]) => ({ k: "ecrit", c, qs: [i], pts: 4 }))] };
}
const nomSujet = (id) => (id === "x" ? "Sujet inédit" : (H.sujets.find((x) => x.id === id) || { t: id }).t);
function ecranCC() {
  const res = (id) => S.cc.filter((x) => x.id === id), meil = (id) => { const l = res(id); return l.length ? Math.max(...l.map((x) => (20 * x.s) / x.m)) : null; };
  const carte = (id, t, desc) => `<article class="panneau cc-sj"><div class="cc-sj-t"><span class="som-ic">${ico("sujet")}</span><h3>${esc(t)}</h3></div><p class="aide">${desc}</p>${meil(id) != null ? `<p class="cc-meil">Meilleure note <b>${fmt(meil(id))}/20</b> · ${pl(res(id).length, "copie")}</p>` : ""}<div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="cc-go" data-id="${id}">Commencer : ${id === "x" ? 15 : (H.sujets.find((x) => x.id === id) || { duree: 15 }).duree} minutes</button></div></article>`;
  return `<p class="aide">Conditions du contrôle : 15 minutes chronométrées, copie sur une page (schéma à légender, QCM, questions à réponse courte), note sur 20 à la fin. Légendes reconnues malgré les accents et les fautes de frappe ; questions rédigées estimées d'après les mots-clés attendus.</p>
    <div class="panneaux cc-sjs">${H.sujets.filter((sj) => partiesSujet(sj).length).map((sj) => carte(sj.id, sj.t, esc(sj.bareme) + (sj.manque ? " " + esc(sj.manque) : ""))).join("")}${carte("x", "Sujet inédit", "Nouveau tirage à chaque copie : un schéma parmi les planches du module (huit cases), quatre QCM au format CC, deux questions à réponse courte ; barème du sujet d'entraînement, sur 20.")}</div>
    ${S.cc.length ? `<section class="panneau cc-hist" aria-labelledby="cc-hist-t"><h3 id="cc-hist-t">Dernières copies</h3><ul class="resultats">${S.cc.slice(-6).reverse().map((x) => `<li><span>${esc(x.d || "")} · ${esc(nomSujet(x.id))}</span><b>${fmt((20 * x.s) / x.m)}/20</b><small></small></li>`).join("")}</ul></section>` : ""}`;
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
    <p class="aide cc-bareme">${esc(sj.bareme || "")}${sj.manque ? " " + esc(sj.manque) : ""}</p>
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
  if (pa.k === "ecrit") return tt + pa.qs.map((i) => ecritCC(pa.c.qs[i].q + (pa.c.qs[i].tout ? " Réponse entièrement bonne ou fausse." : ""), n + ":q" + i, s)).join("");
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
      d.ecr = pa.qs.map((i) => { const k = n + ":q" + i, t = s.rep[k] || "", q = pa.c.qs[i], cov = s.acc[k] ? 1 : q.tout ? (couvertureTxt(t, q.k) >= 1 ? 1 : 0) : couvertureTxt(t, q.k); g += u * cov; return { i, k, t, q, cov, u }; });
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
  const ecr = (d.ecr || []).map((x) => `<div class="cc-rep"><p class="cc-qq">${esc(x.q.q)}</p><p class="cc-votre">${x.t.trim() ? `Réponse donnée : « ${esc(x.t.trim())} »` : "Sans réponse."}</p><div class="fb ${x.cov >= 0.7 ? "bien" : "mal"}"><b>Réponse attendue</b><p data-lex>${esc(x.q.r)}</p><ul class="cles">${x.q.k.map((k) => { const v = k.split("|"), oui = !!x.t.trim() && v.some((y) => sansAccent(x.t).includes(sansAccent(y))); return `<li class="${x.t.trim() ? (oui ? "oui" : "non") : ""}">${esc(v[0])}${x.t.trim() ? (oui ? " : présent" : " : absent") : ""}</li>`; }).join("")}</ul>${x.q.e ? `<p data-lex>${esc(x.q.e)}</p>` : ""}${x.q.m ? `<p class="mn">Mnémo : ${esc(x.q.m)}</p>` : ""}</div><p class="cc-pts">${fmt(x.u * x.cov)} / ${fmt(x.u)} point${x.u >= 2 ? "s" : ""} estimé${x.q.tout ? ", tout ou rien" : ""}${x.cov < 1 ? ` <button class="lienbtn" type="button" data-act="cc-acc" data-k="${x.k}">${SER.annales.acc[x.k] ? "Annuler" : "Compter juste"}</button>` : SER.annales.acc[x.k] ? ` <button class="lienbtn" type="button" data-act="cc-acc" data-k="${x.k}">Annuler</button>` : ""}</p></div>`).join("");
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
  return QS.filter((q) => vu(q.ch) && (QCFG.src === "tout" || q.src === QCFG.src) && (QCFG.type === "tout" || (QCFG.type === "cc" ? q.cc : !q.cc && !q.multi)) && (!QCFG.chs.size || QCFG.chs.has(q.ch)));
}
function vueQcm() {
  const h = $("v-qcm");
  if (SER.qcm) { rendreSerie(h); return; }
  const r = reponses(), err = QS.filter((q) => vu(q.ch) && r[q.id] && !r[q.id].j);
  const seg = (nom, k, l) => `<div class="reglage"><span class="rg-l" id="rg-${k}">${nom}</span><div class="seg plein" role="group" aria-labelledby="rg-${k}">${l.map(([v, t]) => `<button type="button" data-act="q-cfg" data-k="${k}" data-v="${v}" aria-pressed="${String(QCFG[k]) === String(v)}">${t}</button>`).join("")}</div></div>`;
  const dispo = qFiltres().length, vues = QS.filter((q) => vu(q.ch) && r[q.id]).length, tot = QS.filter((q) => vu(q.ch)).length;
  const nCh = QCFG.chs.size, libCh = !nCh ? "Tous les chapitres" : nCh === 1 ? NOMS[[...QCFG.chs][0]] : pl(nCh, "chapitre");
  h.innerHTML = `<div class="fhead"><h2>QCM</h2><p>${vues} / ${tot} questions vues${err.length ? " · " + pl(err.length, "erreur") + " à reprendre" : ""}</p></div>
  <div class="panneaux">
  <section class="panneau" aria-labelledby="qcm-t1"><h3 id="qcm-t1">Entraînement</h3><p class="aide">Correction après chaque question ; les questions jamais vues et les erreurs passent en premier.</p>
    ${seg("Questions", "src", [["tout", "Tout"], ["cours", "Cours"], ["cas", "Annales"]])}
    ${seg("Type", "type", [["tout", "Tous"], ["cc", "Format CC"], ["unique", "Choix unique"]])}
    <div class="reglage"><span class="rg-l">Chapitres</span><details class="choix" id="q-chs"${choixOuvert ? " open" : ""}><summary><span>${esc(libCh)}</span>${ico("b", "chev")}</summary><div class="lchips"><button type="button" data-act="q-ch" data-v="" aria-pressed="${!nCh}">Tous</button>${chsVus().map((c) => `<button type="button" data-act="q-ch" data-v="${c}" aria-pressed="${QCFG.chs.has(c)}">${esc(COURTS[c])}</button>`).join("")}</div></details></div>
    ${seg("Nombre", "n", [[10, "10"], [20, "20"], [40, "40"], [999, "Toutes"]])}
    <div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="q-go"${dispo ? "" : " disabled"}>S'entraîner : ${pl(Math.min(dispo, QCFG.n), "question")}</button><button class="btn" type="button" data-act="erreurs"${err.length ? "" : " disabled"}>Mes erreurs (${err.length})</button></div>
  </section>
  <section class="panneau" id="examen" aria-labelledby="qcm-t2"><h3 id="qcm-t2">Examen blanc</h3>
    <p class="aide">Cours et annales mélangés, une minute par question, correction à la fin. Une question vaut 1 point si toutes les bonnes réponses sont cochées et aucune fausse.</p>
    ${seg("Questions", "exn", [[20, "20"], [30, "30"], [40, "40"]])}
    <div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="ex-go">Commencer l'examen blanc</button></div>
    ${S.ex.length ? `<h4 class="pan-s">Derniers résultats</h4><ul class="resultats">${S.ex.slice(-5).reverse().map((e) => `<li><span>${esc(e.d || "")}</span><b>${noteSur20(e.s / e.n)}/20</b><small>${e.s} sur ${e.n}</small></li>`).join("")}</ul>` : ""}
  </section></div>`;
  if (arg[0] === "examen") { const x = $("examen"); if (x) x.scrollIntoView({ block: "start" }); }
}
let choixOuvert = false;

/* ---------- cartes ---------- */
const KCFG = { paquet: "def", ch: "", rev: false };
function cartesDe(tout) {
  const ok = (c) => vu(c.ch) && (!KCFG.ch || c.ch === KCFG.ch);
  let l;
  if (KCFG.paquet === "def") l = H.lexique.filter(ok).map(carteDef);
  else if (KCFG.paquet === "chif") l = H.chiffres.filter(ok).map(carteChif);
  else l = H.cas.filter(ok).flatMap((c) => c.qs.map((_, i) => carteCas(c, i)));
  return KCFG.rev && !tout ? l.filter((c) => aRevoir(c.key)) : l;
}
const carteDef = (t) => ({ k: "f", key: "l:" + t.id, ch: t.ch, tag: "Définition · " + NOMS[t.ch], recto: esc(t.t), verso: `<span data-lex>${esc(t.d)}</span>${t.c ? `<span class="ct">${esc(t.c)}</span>` : ""}${t.m ? `<span class="ct"><b>Mnémo</b> ${esc(t.m)}</span>` : ""}`, sauf: t.id });
const carteChif = (c) => ({ k: "f", key: "n:" + sansAccent(c.q).replace(/[^a-z0-9]+/g, "-").slice(0, 50), ch: c.ch, tag: "Chiffre · " + NOMS[c.ch], recto: esc(c.q), verso: `<b>${esc(c.r)}</b>${c.m ? `<span class="ct"><b>Mnémo</b> ${esc(c.m)}</span>` : ""}` });
const carteCas = (c, i) => { const q = c.qs[i]; return { k: "f", key: cleCas(c, i), ch: c.ch, tag: (/^qt/.test(c.id) ? "" : "Annale · ") + c.t, recto: esc(q.d), verso: `<span data-lex><b>${esc(q.r)}</b></span>${q.m ? `<span class="ct"><b>Mnémo</b> ${esc(q.m)}</span>` : ""}` }; };
function vueCartes() {
  const h = $("v-cartes");
  if (SER.cartes) { rendreSerie(h); return; }
  const l = cartesDe(), tous = cartesDe(true);
  const nv = tous.filter((c) => !S.f[c.key]).length, rv = tous.filter((c) => aRevoir(c.key)).length, sues = tous.filter((c) => su(c.key)).length;
  const chs = KCFG.paquet === "cas" ? chsCas() : chsVus();
  h.innerHTML = `<div class="fhead"><h2>Cartes</h2><p>${((n) => (n ? pl(n, "carte sue", "cartes sues") : "Aucune carte sue"))(Object.keys(S.f).filter(su).length)} · répétition espacée</p></div>
    <div class="panneaux"><section class="panneau" aria-label="Paquet de cartes">
    <div class="reglage"><span class="rg-l" id="rg-paquet">Paquet</span><div class="seg plein" role="group" aria-labelledby="rg-paquet">${[["def", "Définitions"], ["chif", "Chiffres"], ["cas", "Annales"]].map(([k, t]) => `<button type="button" data-act="k-paquet" data-v="${k}" aria-pressed="${KCFG.paquet === k}">${t}</button>`).join("")}</div></div>
    <div class="reglage"><span class="rg-l">Chapitre</span><label class="choix-w"><span class="vh">Chapitre</span><select class="choix-l" data-chg="k-ch"><option value="">Tous les chapitres</option>${chs.map((c) => `<option value="${c}"${KCFG.ch === c ? " selected" : ""}>${esc(NOMS[c])}</option>`).join("")}</select></label></div>
    <div class="k-stats" role="list"><div role="listitem"><b>${nv}</b><span>Nouvelles</span></div><div role="listitem" class="${rv ? "rev" : ""}"><b>${rv}</b><span>À revoir</span></div><div role="listitem" class="${sues ? "su" : ""}"><b>${sues}</b><span>Sues</span></div></div>
    <label class="inter"><input type="checkbox" data-chg="k-rev"${KCFG.rev ? " checked" : ""}><span>À revoir aujourd'hui seulement</span></label>
    ${l.length ? `<div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="k-go">Commencer : ${pl(l.length, "carte")}</button>${l.length > 20 ? `<button class="btn" type="button" data-act="k-go20">20 cartes, les moins sues</button>` : ""}</div>` : `<p class="vide-d">Aucune carte à revoir dans cette sélection.</p>`}
    </section></div>`;
}

/* ---------- lexique ---------- */
let lexF = "";
/* Lexique : recherche, puis un accordéon par chapitre (fermés sauf pendant une recherche ou pour le terme demandé par #lexique/<terme>) */
function vueLexique() {
  const h = $("v-lexique");
  if (!h.firstChild) {
    h.innerHTML = `<div class="fhead"><h2>Lexique</h2><p>${pl(H.lexique.filter((t) => vu(t.ch)).length, "terme")} · un mot souligné dans les fiches ouvre sa définition</p></div><div class="lexbar"><input id="lx-q" type="search" placeholder="Chercher un terme" aria-label="Chercher un terme" autocomplete="off" enterkeyhint="search"></div><div id="lx-liste"></div>`;
    $("lx-q").addEventListener("input", (e) => { lexF = e.target.value; listeLex(); });
  }
  if (arg[0] && LEX[arg[0]] && lexF) { lexF = ""; $("lx-q").value = ""; }
  listeLex(arg[0] && LEX[arg[0]] ? arg[0] : "");
}
function listeLex(cible) {
  const f = sansAccent(lexF).trim(), z = $("lx-liste"), tc = cible && LEX[cible];
  const ok = (t) => vu(t.ch) && (!f || sansAccent(t.t + " " + t.v.join(" ") + " " + t.d).includes(f));
  const entree = (t) => `<div id="lx-${t.id}"${t.id === cible ? ' class="cible"' : ""}><dt><span>${esc(t.t)}</span>${AIDES[t.id] ? `<button class="lx-aide" type="button" data-def="${t.id}" aria-label="Expliquer autrement : ${esc(t.t)}" title="Expliquer autrement">${ico("aide")}</button>` : ""}</dt><dd>${esc(t.d)}${t.c ? `<span class="pc">${esc(t.c)}</span>` : ""}${t.m ? `<span class="mn">Mnémo : ${esc(t.m)}</span>` : ""}</dd></div>`;
  const grp = chsVus().map((ch) => [ch, H.lexique.filter((t) => t.ch === ch && ok(t))]).filter(([, l]) => l.length);
  const n = grp.reduce((s, [, l]) => s + l.length, 0);
  z.innerHTML = !grp.length ? `<p class="vide-d">Aucun terme ne correspond à « ${esc(lexF.trim())} ».</p>`
    : (f ? `<p class="aide">${pl(n, "terme trouvé", "termes trouvés")}</p>` : barreAcc(`<p>${pl(grp.length, "chapitre")}</p>`))
    + `<div class="acc">${grp.map(([ch, l]) => accordeon("lx-" + ch, esc(NOMS[ch]), pl(l.length, "terme"), `<dl class="lex">${l.map(entree).join("")}</dl>`, { ch, cl: "lx-ch", ouvert: !!f || (tc && tc.ch === ch) })).join("")}</div>`;
  const b = z.querySelector('[data-act="acc-tout"]');
  if (b) b.textContent = libTout($("v-lexique"));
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
  const tete = `<div class="serie-tete"><p>${it.k === "f" ? "Carte" : "Question"} ${s.i + 1} / ${n}</p>${s.exam ? `<span class="chrono" id="chrono" role="timer"></span>` : ""}<button class="lienbtn" type="button" data-act="quitter" style="padding:8px 0">${s.exam ? "Abandonner" : "Quitter"}</button></div>${meter(100 * s.i / n)}`;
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
    : `<div class="pied-s">${fini ? `<button class="btn btn-primary" type="button" data-act="suivant">${s.i + 1 < s.items.length ? "Suivante" : "Voir le bilan"}</button>` : q.multi || q.cc ? `<button class="btn btn-primary" type="button" data-act="valider"${it.sel.length ? "" : " disabled"}>Valider</button>` : ""}</div>`;
  return `<p class="etiq"><b>${q.cc ? "Format CC" : "Choix unique"}</b><span>${q.cas ? (/^qt/.test(q.cas.id) ? "Question type" : "Annale") : "Cours"} · ${esc(NOMS[q.ch])}</span></p>${q.cas ? `<div class="vign"><p><b>${esc(q.cas.t)}.</b> <span${fini ? " data-lex" : ""}>${esc(q.cas.sc)}</span></p>${q.cas.pl && H.schemas[q.cas.pl] ? `<details class="vign-fig"><summary>Schéma du sujet</summary>${figure(q.cas.pl, { masque: true, bulle: true })}</details>` : ""}</div>` : ""}<h3 class="qtxt">${esc(q.q)}</h3><p class="consigne">${q.cc ? "Une ou plusieurs réponses exactes (format CC : tout ou rien)." : "Une seule réponse exacte."}</p><div class="opts">${opts}</div>${fb}${pied}`;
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


/* jeux (jeux.js) : schémas à légender, repérer, construire la voie, fiche d'identité, côté du déficit, territoires, trajet du sang, classer, associer, chasse à l'erreur */
const J = window.creerJeux({ $, esc, pl, shuf, toast, vibrer, sansAccent, S, save, vu, lier: lierTout });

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
    const id = b.dataset.b;
    if (!id) return;
    const i = S.b.indexOf(id);
    if (i >= 0) S.b.splice(i, 1); else S.b.push(id);
    save();
    if (LECT) majLecture();
    majProgLaterale();
    try { if (window.Compte) window.Compte.noterActivite(); } catch (x) {}
  }
  else if (act === "lect-prec" && LECT) montrer(LECT.i - 1, { sens: -1, defiler: true, annoncer: true });
  else if (act === "lect-suiv" && LECT) montrer(LECT.i + 1, { sens: 1, defiler: true, annoncer: true });
  else if (act === "lect-aller" && LECT) { const k = +b.dataset.i; montrer(k, { sens: k > LECT.i ? 1 : -1, defiler: true, annoncer: true }); }
  else if (act === "lect-ch-suiv") location.hash = b.dataset.v ? "#fiches/" + b.dataset.v : "#fiches";
  else if (act === "verif-ch") lancer("qcm", shuf(QS.filter((q) => q.ch === b.dataset.ch)).slice(0, 10).map(itemQ));
  else if (act === "rs-voir") { const sp = document.createElement("span"); sp.dataset.lex = ""; sp.textContent = reponseRs(b.dataset.r); b.replaceWith(sp); lierTout(sp.parentElement); }
  else if (act === "acc-tout") { const v = b.closest(".dview"), l = [...v.querySelectorAll("details.acc-i")], ouvrir = !l.every((d) => d.open); l.forEach((d) => { d.open = ouvrir; }); b.textContent = libTout(v); }
  else if (act === "effacer") { const z = document.createElement("div"); z.className = "tip"; z.setAttribute("role", "alert"); z.innerHTML = `<p>Effacer les blocs acquis, les cartes, les copies de CC blanc, les résultats des jeux et les examens blancs de ce module ? Les réponses aux QCM restent dans « À revoir » et « Mes erreurs ».</p><div class="btns" style="margin:0"><button class="btn btn-danger" type="button" data-act="effacer2">Effacer</button><button class="btn" type="button" data-act="annuler">Annuler</button></div>`; b.replaceWith(z); z.querySelector("button").focus(); }
  else if (act === "effacer2") { S.b = []; S.f = {}; S.qbest = S.qn = null; S.ex = []; S.cc = []; S.j = {}; save(); rafraichir(); toast("Progression effacée"); }
  else if (act === "annuler") rafraichir();
  else if (act === "cas-mode") { CFG.mode = b.dataset.v; if (arg.length) history.replaceState(null, "", "#annales"); arg = []; rafraichir(); }
  else if (act === "cas-go") {
    const l = casFiltres();
    if (CFG.mode === "reflexes") lancer("annales", shuf(l.flatMap((c) => c.qs.map((_, i) => carteCas(c, i)))));
    else if (CFG.mode === "rappel") lancer("annales", l.flatMap((c) => c.qs.map((_, i) => itemR(c, i))));
    else lancer("annales", l.flatMap((c) => [...c.qs.map((_, i) => itemQ(Q.get(c.id + "-" + i))), ...(c.mq ? [itemQ(Q.get(c.id + "-m"))] : [])]));
  }
  else if (act === "voir-mq") { const z = b.closest("[data-mq]"); z.querySelector("dd").innerHTML = contenuMq(CAS[z.dataset.mq]); lierTout(z); }
  else if (act === "voir-rep") { const z = b.closest("[data-cas]"), c = CAS[z.dataset.cas], i = +z.dataset.i; z.querySelector("dd").innerHTML = contenuRep(c, c.qs[i], i); lierTout(z); }
  else if (act === "juge-tab") { const z = b.closest("[data-cas]"), c = CAS[z.dataset.cas], i = +z.dataset.i; juger(cleCas(c, i), +b.dataset.n); z.querySelector(".etat-p").outerHTML = point(cleCas(c, i)); b.parentElement.innerHTML = boutonsJuge(cleCas(c, i)); const et = document.querySelector(`#cas-${c.id} .acc-etats`); if (et) et.innerHTML = etatsCas(c); const t = document.querySelector("#v-annales .fhead p"); if (t) { const ks = CQ(); t.textContent = ks.filter(su).length + " / " + ks.length + " réponses sues"; } }
  else if (act === "q-cfg") { const v = b.dataset.v; QCFG[b.dataset.k] = /^\d+$/.test(v) ? +v : v; rafraichir(); }
  else if (act === "q-ch") { const v = b.dataset.v; if (!v) QCFG.chs.clear(); else if (QCFG.chs.has(v)) QCFG.chs.delete(v); else QCFG.chs.add(v); choixOuvert = true; rafraichir(); const x = hote().querySelector(`[data-act="q-ch"][data-v="${v}"]`); if (x) x.focus({ preventScroll: true }); }
  else if (act === "q-go") { const r = reponses(), p = (q) => (r[q.id] ? (r[q.id].j ? 2 : 0) : 1); lancer("qcm", shuf(qFiltres()).sort((a, c) => p(a) - p(c)).slice(0, QCFG.n).map(itemQ)); }
  else if (act === "erreurs") { const r = reponses(); lancer("qcm", shuf(QS.filter((q) => vu(q.ch) && r[q.id] && !r[q.id].j)).map(itemQ)); }
  else if (act === "ex-go") lancer("qcm", composerExam(QCFG.exn), { exam: true });
  else if (act === "k-paquet") { KCFG.paquet = b.dataset.v; if (KCFG.paquet === "cas" && KCFG.ch && !H.ccCas.includes(KCFG.ch)) KCFG.ch = ""; rafraichir(); }
  else if (act === "k-go") lancer("cartes", shuf(cartesDe()));
  else if (act === "k-go20") { const p = (c) => (aRevoir(c.key) ? 0 : !S.f[c.key] ? 1 : su(c.key) ? 3 : 2); lancer("cartes", shuf(cartesDe()).sort((a, c) => p(a) - p(c)).slice(0, 20)); }
  else if (act === "cc-go") lancerCC(b.dataset.id);
  else if (act.startsWith("cc-")) actionCC(act, b);
  else if (!s) return;
  else if (act === "quitter") { SER[vue] = null; if (s.exam) clearInterval(tExam); afficher(); scrollTo({ top: 0 }); }
  else if (act === "opt") {
    const it = s.items[s.i], k = +b.dataset.k;
    if (it.fini) return;
    if (it.q.multi || it.q.cc) { const i = it.sel.indexOf(k); if (i >= 0) it.sel.splice(i, 1); else it.sel.push(k); }
    else if (s.exam && it.sel.includes(k)) it.sel = [];
    else it.sel = [k];
    if (!it.q.multi && !it.q.cc && !s.exam) { validerQ(it); return; }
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
  const x = e.target, a = x.dataset && x.dataset.chg;
  if (!a) return;
  if (a === "cas-ch") { CFG.ch = x.value; if (arg.length) history.replaceState(null, "", "#annales"); arg = []; }
  else if (a === "cas-rev") CFG.rev = x.checked;
  else if (a === "cas-masque") CFG.masque = x.checked;
  else if (a === "k-ch") KCFG.ch = x.value;
  else if (a === "k-rev") KCFG.rev = x.checked;
  else if (a === "rs-masque") rsMasque = x.checked;
  else return;
  rafraichir();
  const y = hote().querySelector(`[data-chg="${a}"]`);
  if (y) y.focus({ preventScroll: true });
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

/* ---------- lecture des fiches : clavier, balayage, plan ---------- */
/* flèches gauche et droite : bloc précédent ou suivant */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { const d = document.querySelector("details.plan[open]"); if (d) { d.open = false; d.querySelector("summary").focus(); } return; }
  if (vue !== "fiches" || !LECT || (e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName) || !$("defpop").hidden) return;
  e.preventDefault();
  montrer(LECT.i + (e.key === "ArrowRight" ? 1 : -1), { sens: e.key === "ArrowRight" ? 1 : -1, defiler: true, annoncer: true });
});
/* balayage horizontal sur le texte d'un bloc (téléphone) : jamais depuis le bord de l'écran (retour du navigateur), ni sur un schéma,
   un champ ou une zone qui défile horizontalement */
let balai = null;
document.addEventListener("touchstart", (e) => {
  balai = null;
  if (vue !== "fiches" || !LECT || e.touches.length !== 1) return;
  const t = e.touches[0], c = e.target.closest && e.target.closest(".lect-corps");
  if (!c || t.clientX < 24 || t.clientX > innerWidth - 24 || e.target.closest(".pl-svg, input, textarea, select")) return;
  for (let el = e.target; el && el !== c; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 2 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)) return;
  balai = { x: t.clientX, y: t.clientY, t: Date.now() };
}, { passive: true });
document.addEventListener("touchend", (e) => {
  const d = balai;
  balai = null;
  if (!d || !LECT || vue !== "fiches") return;
  const t = e.changedTouches[0], dx = t.clientX - d.x, dy = t.clientY - d.y;
  if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.5 || Date.now() - d.t > 700 || String(getSelection() || "").length) return;
  montrer(LECT.i + (dx < 0 ? 1 : -1), { sens: dx < 0 ? 1 : -1, defiler: true, annoncer: true });
}, { passive: true });
/* plan du chapitre : fermé par un toucher ailleurs ; blocs du même chapitre dans la barre latérale : sans recharger la vue */
document.addEventListener("click", (e) => {
  document.querySelectorAll("details.plan[open]").forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  const a = e.target.closest && e.target.closest(".mt-plan a[data-i]");
  if (a && LECT && vue === "fiches" && a.getAttribute("href").split("/")[1] === LECT.ch) { e.preventDefault(); montrer(+a.dataset.i, { sens: +a.dataset.i > LECT.i ? 1 : -1, defiler: true, annoncer: true }); }
});
/* barre latérale (ordinateur) : maîtrise du module */
function majProgLaterale() {
  const nav = document.querySelector(".mtabs");
  if (!nav) return;
  let z = nav.querySelector(".mt-prog");
  if (!z) { z = document.createElement("div"); z.className = "mt-prog"; nav.append(z); }
  const p = maitrisePct();
  z.innerHTML = `<p><span>Maîtrise du module</span><b>${p} %</b></p>${meter(p)}`;
}

/* ---------- démarrage et synchronisation ---------- */
addEventListener("catalogue", (e) => { const av = JSON.stringify([...masques]); lireMasques(e.detail); if (JSON.stringify([...masques]) !== av && !SER[vue]) rafraichir(); });
addEventListener("compte-pret", () => { const t = S.t; lireEtat(); if (S.t !== t && !SER[vue]) rafraichir(); });
try { localStorage.setItem("maitrise:" + ID, String(maitrisePct())); } catch (e) {}
afficher();
})();
