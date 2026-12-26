/* Histoire et concept de l'ostéopathie (P2) : moteur de la page (résumé, annales, fiches, frise, cartes, QCM, lexique).
   Demandes du 23/12/2026 : « les annales ont de très fortes chances de tomber » ; « les jeux sont pas hyper importants, c'est vraiment une
   matière où on apprend bêtement les principaux trucs et les annales » : pas d'onglet Jeux ; annales au centre, avec trois modes :
   Réponses (réponse à savoir, mots à retenir en gras), Par cœur (étape 1 : lire puis replacer les mots ; étape 2 : écrire les mots d'après leur
   initiale ; étape 3 : réciter, mots-clés repérés) et Sujet blanc (copie rédigée, note estimée d'après les mots-clés).
   Données : donnees.js (QCM), annales.js (H.cas, H.questions), fiches.js (images, essentiel, fiches), frise.js (dates, personnes, citations),
   lexique.js. Base reprise du moteur de l'anatomie du SNC de P2 (lecture des fiches, mots du lexique, séries).
   État sur l'appareil (localStorage « histoire-concept », champ t), synchronisé avec le compte par Compte.enregistrerModule : b blocs acquis,
   f cartes (répétition espacée : c:<annale>-0, l:<terme>, d:<date>, p:<personne>, q:<citation>), a étape atteinte de chaque annale (1 à 3),
   ex examens blancs QCM, cc sujets blancs { id, d, s, m }, qbest/qn meilleure série.
   Chaque question corrigée passe par Compte.noterReponse : « À revoir », « Mes erreurs », maîtrise par chapitre. */
(function () {
"use strict";
const H = window.HISTOIRE, ID = H.id, DOSSIER = "histoire-concept/";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const shuf = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const pl = (n, mot, plur) => n + " " + (n > 1 ? plur || mot + "s" : mot);
const sansAccent = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[-’']/g, " ");
const R = window.Reglages;
const doux = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
const animOk = () => document.documentElement.dataset.anim !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
const jour = (n) => { const d = new Date(); d.setDate(d.getDate() + (n || 0)); return d.toLocaleDateString("sv-SE"); };
const NOMS = H.chapitres, COURTS = H.courts, CHS = Object.keys(NOMS);
const QS = H.questions(), Q = new Map(QS.map((q) => [q.id, q]));
const LEX = Object.fromEntries(H.lexique.map((t) => [t.id, t]));
const CAS = Object.fromEntries(H.cas.map((c) => [c.id, c]));
const PERS = Object.fromEntries(H.personnes.map((p) => [p.id, p]));

/* ---------- typographie : jamais de « ? », « ! », « : », « ; » ou « » » seul en début de ligne ----------
   Espace insécable posée à l'affichage seulement (les données et les fichiers audio ne changent pas). */
const INSEC = /(?<=\S|^) (?=[?!;:»])/g; // aussi en tête de texte, après un mot souligné ou en gras
function insecables(racine) {
  const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (/^(TEXTAREA|SCRIPT|STYLE|INPUT)$/.test(n.parentNode && n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  for (let n = w.nextNode(); n; n = w.nextNode()) if (/ [?!;:»]|« /.test(n.data)) n.data = n.data.replace(INSEC, (m, i, t) => (t[i + 1] === ":" ? "\u00a0" : "\u202f")).replace(/« /g, "«\u00a0");
}
new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) insecables(n.nodeType === 1 ? n : n.parentNode || document.body); }).observe(document.body, { childList: true, subtree: true });
insecables(document.body);

/* ---------- chapitres masqués par l'admin (Admin ▸ Contenus) ---------- */
let masques = new Set();
function lireMasques(c) { masques = new Set(c && c.masques && Array.isArray(c.masques[ID]) ? c.masques[ID] : []); }
try { lireMasques(JSON.parse(localStorage.getItem("catalogue") || "null")); } catch (e) {}
const vu = (ch) => !masques.has(ch);
const chsVus = () => CHS.filter(vu);
const casVus = () => H.cas.filter((c) => vu(c.ch));
const annalesVues = () => casVus().filter((c) => c.f);

/* ---------- état ---------- */
const S = { t: 0, b: [], f: {}, a: {}, qbest: null, qn: null, ex: [], cc: [] };
function lireEtat() {
  try {
    const r = JSON.parse(localStorage.getItem(ID) || "null") || {}; // rien (remise à zéro faite sur un autre appareil) : état vide
    if (typeof r !== "object") return;
    S.t = Number(r.t) || 0;
    S.b = Array.isArray(r.b) ? [...new Set(r.b.filter((x) => typeof x === "string"))] : [];
    S.f = {};
    if (r.f && typeof r.f === "object") for (const [k, v] of Object.entries(r.f)) if (v && typeof v === "object" && /^\d{4}-\d{2}-\d{2}$/.test(v.d)) S.f[k] = { b: Math.max(0, Math.min(5, v.b | 0)), d: v.d };
    S.a = {};
    if (r.a && typeof r.a === "object") for (const [k, v] of Object.entries(r.a)) if (CAS[k] && v > 0) S.a[k] = Math.min(3, v | 0);
    S.qbest = Number.isFinite(r.qbest) ? r.qbest : null;
    S.qn = Number.isFinite(r.qn) ? r.qn : null;
    S.ex = Array.isArray(r.ex) ? r.ex.filter((x) => x && Number.isFinite(x.s) && Number.isFinite(x.n)).slice(-12) : [];
    S.cc = Array.isArray(r.cc) ? r.cc.filter((x) => x && Number.isFinite(x.s) && Number.isFinite(x.m) && x.m > 0).slice(-20) : [];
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
const cleCas = (c) => "c:" + c.id + "-0";
const su = (k) => !!(S.f[k] && S.f[k].b >= 2);
const aRevoir = (k) => !!(S.f[k] && (S.f[k].b === 0 || S.f[k].d <= jour()));
/* maîtrise d'un chapitre : annales sues 40 %, QCM justes 40 %, blocs acquis 20 % */
function avancement(ch, r) {
  r = r || reponses();
  const bl = H.fiches[ch].blocs, qs = QS.filter((q) => q.ch === ch), cs = H.cas.filter((c) => c.ch === ch);
  const ok = qs.filter((q) => r[q.id] && r[q.id].j).length, bn = bl.filter((b) => S.b.includes(b.id)).length, an = cs.filter((c) => su(cleCas(c))).length;
  const part = (a, b) => (b ? a / b : 1);
  return { blocs: bn, nb: bl.length, ok, nq: qs.length, pct: Math.round(100 * (0.4 * part(an, cs.length) + 0.4 * part(ok, qs.length) + 0.2 * part(bn, bl.length))) };
}
function maitrisePct() { const l = chsVus(), r = reponses(); return l.length ? Math.round(l.reduce((s, ch) => s + avancement(ch, r).pct, 0) / l.length) : 0; }
/* Cartes et annales : À revoir (demain), Difficile (dans 2 jours), Su (2, 4, 8, 16, 32 jours) */
function juger(k, n) {
  const e = S.f[k] || { b: 0, d: jour() };
  if (n === 2 && e.b >= 2 && e.d > jour()) return; // déjà sue et revue avant l'échéance : la prochaine révision ne s'éloigne pas
  e.b = n === 0 ? 0 : n === 1 ? Math.max(1, Math.min(e.b, 2)) : Math.min(5, Math.max(2, e.b + 1)); // « Su » = su tout de suite, même après « À revoir »
  e.d = jour(n === 0 ? 1 : n === 1 ? 2 : [1, 2, 4, 8, 16, 32][e.b]);
  S.f[k] = e;
  save();
}
const activite = () => { try { if (window.Compte) window.Compte.noterActivite(); } catch (e) {} };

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
  aide: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .9-1 1.6v.3M12 17h.01"/>',
  coeur: '<path d="M12 4a4 4 0 0 0-4 4v1a4 4 0 0 0-2 7.4V17a3 3 0 0 0 6 .5zM12 4a4 4 0 0 1 4 4v1a4 4 0 0 1 2 7.4V17a3 3 0 0 1-6 .5z"/>',
  sujet: '<path d="M9 4h6v3H9z"/><path d="M15 5.5h2A1.5 1.5 0 0 1 18.5 7v12a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V7A1.5 1.5 0 0 1 7 5.5h2"/><path d="M9 12l2 2 4-4"/>',
};
const ico = (k, cl) => `<svg class="ico${cl ? " " + cl : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
/* couleur de chaque chapitre */
const TEINTE = { still: "--at-mot", siecle: "--at-k", principes: "--accent", sutherland: "--at-sen", littlejohn: "--at-cl", europe: "--at-ca", loi: "--at-an", fluides: "--at-nt", crac: "--at-inf" };
const teinte = (ch) => `--ch:var(${TEINTE[ch] || "--accent"})`;
/* réponse à savoir : une idée par ligne, mots entre accolades en gras */
const riche = (t) => esc(t).replace(/\{([^}]*)\}/g, "<b>$1</b>");
const genre = (l) => (/^\d\. /.test(l) ? "num" : /^– /.test(l) ? "sous" : "");
const listeRep = (tr) => `<ul class="hc-rep">${tr.split("\n").map((l) => `<li class="${genre(l)}">${riche(l.replace(/^– /, ""))}</li>`).join("")}</ul>`;
/* image : légende sous l'image, sans crédit (À propos ▸ Contenus) */
function figure(id, o) {
  const i = H.images[id];
  if (!i) return "";
  o = o || {};
  return `<figure class="hc-fig${i.nu ? " nu" : ""}${i.h > i.w ? " haute" : ""}"><img src="${DOSSIER}img/${i.f}" width="${i.w}" height="${i.h}" alt="${esc(o.muet ? "Photo jointe à la question" : i.alt)}" decoding="async"${o.vite ? "" : ' loading="lazy"'}>${o.muet || o.sans ? "" : `<figcaption>${esc(i.l)}</figcaption>`}</figure>`;
}
/* image de l'énoncé : seule l'annale posée avec une photo en a une */
const photo = (c) => (c.id === "a20" ? figure(c.img, { muet: true, vite: true }) : "");
const etiquetteF = (c) => (c.f === 2 ? `<span class="hc-tag deux">Tombée deux fois</span>` : c.f === 1 ? `<span class="hc-tag">Tombée en annale</span>` : `<span class="hc-tag poss">Question possible</span>`);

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
/* Façons d'expliquer un terme (s : plus simple, a : autrement) ; le dernier choix est gardé sur l'appareil. */
const AIDES = H.aides || {}, CLE_AIDE = ID + "-aide";
const FACONS = [["def", "Définition"], ["simple", "Plus simple"], ["autre", "Autrement"], ["tout", "Tout"]];
let facon = "def", defId = null;
try { const f = localStorage.getItem(CLE_AIDE); if (FACONS.some(([k]) => k === f)) facon = f; } catch (e) {}
function faconsDe(id) { const a = AIDES[id]; return a ? FACONS.filter(([k]) => (k === "simple" ? a.s : k === "autre" ? a.a : k === "tout" ? a.s && a.a : true)) : []; }
function corpsDef(t, f) {
  const a = AIDES[t.id] || {}, tout = f === "tout";
  const bloc = (titre, txt, cl) => (txt ? `<p class="${cl}"><b>${titre}</b>${esc(txt)}</p>` : "");
  return (f === "def" || tout ? `<p>${esc(t.d)}</p>${bloc("Mnémotechnique", t.m, "mn")}` : "")
    + (f === "simple" || tout ? bloc("Plus simple", a.s, "pc fort") : "")
    + (f === "autre" || tout ? bloc("Autrement", a.a, "pc fort") : "");
}
function ouvrirDef(id, el) {
  const t = LEX[id], p = $("defpop");
  if (!t) return;
  if (el && !p.contains(el)) defOrigine = el;
  defId = id;
  const l = faconsDe(id), f = l.some(([k]) => k === facon) ? facon : "def";
  p.innerHTML = `<button class="x" type="button" data-act="fermer-def" aria-label="Fermer la définition">×</button><h3>${esc(t.t)}</h3>${l.length ? `<div class="facons" role="group" aria-label="Explication">${l.map(([k, n]) => `<button type="button" data-act="facon" data-v="${k}" aria-pressed="${k === f}">${n}</button>`).join("")}</div>` : ""}<div class="corps-def">${corpsDef(t, f)}</div>`;
  lier(p, [id]);
  p.hidden = false;
  p.scrollTop = 0;
  p.setAttribute("aria-label", t.t);
  if (innerWidth >= 700) {
    const r = (defOrigine && defOrigine.isConnected ? defOrigine : document.body).getBoundingClientRect();
    const h = p.offsetHeight, w = p.offsetWidth;
    const bas = r.bottom + 8 + h <= innerHeight - 8;
    p.style.top = Math.max(8, Math.min(innerHeight - h - 8, bas ? r.bottom + 8 : r.top - h - 8)) + "px";
    p.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 12)) + "px";
  } else p.style.top = p.style.left = "";
  p.focus({ preventScroll: true });
}
function choisirFacon(v) {
  facon = v;
  try { localStorage.setItem(CLE_AIDE, v); } catch (e) {}
  ouvrirDef(defId);
  const b = $("defpop").querySelector('[data-act="facon"][aria-pressed="true"]');
  if (b) b.focus({ preventScroll: true });
}

/* ---------- navigation ---------- */
const VUES = ["resume", "annales", "fiches", "frise", "cartes", "qcm", "lexique"];
const TITRES = { resume: "Histoire et concept · P2", annales: "Annales", fiches: "Fiches", frise: "Frise", cartes: "Cartes", qcm: "QCM", lexique: "Lexique" };
let vue = "", arg = [];
const SER = {}; // série en cours dans une vue (annales, qcm, cartes)
function lireHash() {
  let h = location.hash.replace(/^#/, "");
  try { h = decodeURIComponent(h); } catch (e) {}
  const [v, ...a] = h.split("/");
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
  ({ resume: vueResume, annales: vueAnnales, fiches: vueFiches, frise: vueFrise, cartes: vueCartes, qcm: vueQcm, lexique: vueLexique })[v]();
  majPlanLateral();
  majProgLaterale();
  document.title = TITRES[v] + (v === "resume" ? "" : " · Histoire et concept P2") + " · EOPour les nuls";
  const cible = (v === "lexique" && a[0] && $("lx-" + a[0])) || (v === "annales" && a[0] && CAS[a[0]] && !SER.annales && $("cas-" + a[0]));
  if (cible) cible.scrollIntoView({ block: "start" });
  else if (change || focus) scrollTo({ top: 0 });
  if (focus && !cible) $("vue").focus({ preventScroll: true });
}
const rafraichir = () => { const y = scrollY; afficher(); scrollTo({ top: y }); };
addEventListener("hashchange", () => afficher(true));
/* accordéons : état gardé le temps de la visite */
const ouverts = new Set();
ouverts.add("e-" + (chsVus()[0] || "")).add("r-2"); // premier chapitre et premières annales du résumé, ouverts à la première visite
const accordeon = (cle, titre, sous, corps, o) => {
  o = o || {};
  return `<details class="acc-i${o.cl ? " " + o.cl : ""}" data-acc="${cle}"${o.id ? ` id="${o.id}"` : ""}${o.ch ? ` style="${teinte(o.ch)}"` : ""}${o.ouvert || ouverts.has(cle) ? " open" : ""}><summary>${o.avant || (o.ch ? `<span class="acc-d" aria-hidden="true"></span>` : "")}<span class="acc-t"><b>${titre}</b>${sous ? `<small>${sous}</small>` : ""}</span>${o.apres || ""}${ico("b", "chev")}</summary><div class="acc-c">${corps}</div></details>`;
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
const segment = (nom, act, val, l, plein) => `<div class="seg${plein === false ? "" : " plein"}" role="group" aria-label="${nom}">${l.map(([k, t]) => `<button type="button" data-act="${act}" data-v="${k}" aria-pressed="${String(val) === String(k)}">${t}</button>`).join("")}</div>`;
const reglage = (nom, act, val, l) => `<div class="reglage"><span class="rg-l">${nom}</span>${segment(nom, act, val, l)}</div>`;
const interrupteur = (chg, val, t) => `<label class="inter"><input type="checkbox" data-chg="${chg}"${val ? " checked" : ""}><span>${t}</span></label>`;

/* ---------- résumé ----------
   #resume : l'essentiel de chaque chapitre (H.essentiel) ; « Masquer les mots-clés » remplace les mots en gras par des caches à toucher.
   #resume/annales : les questions d'annales avec une réponse en une phrase (rc). */
let rsMasque = false;
function vueResume() {
  const h = $("v-resume"), an = arg[0] === "annales", l = annalesVues(), sues = l.filter((c) => su(cleCas(c))).length;
  const une = `<section class="hc-une" aria-label="Annales"><div class="hc-une-t"><p class="hc-une-k">Priorité de révision</p><h3>${pl(l.length, "question d'annales", "questions d'annales")}, dont ${l.filter((c) => c.f === 2).length} tombées deux fois</h3>
    <p class="hc-une-p">${sues} sur ${l.length} sues par cœur</p>${meter((100 * sues) / Math.max(1, l.length))}
    <div class="btns"><a class="btn btn-primary" href="#annales/parcoeur">Apprendre par cœur</a><a class="btn" href="#annales/reponses">Lire les réponses</a></div></div>
    <img src="${DOSSIER}img/still.webp" width="560" height="730" alt="Andrew Taylor Still" decoding="async"></section>`;
  const nav = `<nav class="seg plein rs-seg" aria-label="Partie du résumé"><a href="#resume"${an ? "" : ' aria-current="page"'}>L'essentiel</a><a href="#resume/annales"${an ? ' aria-current="page"' : ""}>Annales en bref</a></nav>`;
  let corps;
  if (!an) {
    corps = barreAcc(interrupteur("rs-masque", rsMasque, "Masquer les mots-clés"))
      + `<div class="acc">${chsVus().map((ch) => accordeon("e-" + ch, esc(NOMS[ch]), pl(H.essentiel[ch].length, "point à savoir", "points à savoir"), `<ul class="rs-l"${rsMasque ? "" : " data-lex"}>${H.essentiel[ch].map((x) => `<li>${rsMasque ? x.replace(/<b>([\s\S]*?)<\/b>/g, (m, t) => `<button class="hc-cache" type="button" data-act="cache" aria-label="Mot caché : afficher"><span aria-hidden="true">${t}</span></button>`) : x}</li>`).join("")}</ul><a class="acc-lien" href="#fiches/${ch}">Fiche du chapitre${ico("d")}</a>`, { ch })).join("")}</div>
      <div class="rs-pied"><button class="lienbtn" type="button" data-act="effacer">Effacer ma progression dans ce module</button></div>`;
  } else {
    const grp = groupesF(casVus());
    corps = barreAcc(interrupteur("rs-masque", rsMasque, "Masquer les réponses"))
      + `<div class="acc">${grp.map(([f, t, li]) => accordeon("r-" + f, t, pl(li.length, "question"), `<dl class="rs-qa">${li.map((c) => `<div><dt>${esc(c.qs[0].q)}</dt><dd>${rsMasque ? `<button class="voile" type="button" data-act="rs-voir" data-r="${c.id}">Voir la réponse</button>` : `<span data-lex>${esc(c.qs[0].rc)}</span>`}</dd></div>`).join("")}</dl>`)).join("")}</div>`;
  }
  h.innerHTML = `<div class="fhead"><h2>Résumé</h2><p>${an ? "Une phrase par question" : "Le minimum à savoir par cœur"}</p></div>${an ? "" : une}${nav}${corps}`;
  const b = h.querySelector('[data-act="acc-tout"]');
  if (b) b.textContent = libTout(h);
  lierTout(h);
}
const GROUPES = [[2, "Tombées deux fois"], [1, "Tombées une fois"], [0, "Questions possibles, d'après le cours"]];
const groupesF = (l) => GROUPES.map(([f, t]) => [f, t, l.filter((c) => c.f === f)]).filter((g) => g[2].length);

/* ---------- annales : réponses ---------- */
const CFG = { mode: "reponses", ch: "", rev: false };
const PC = { quoi: "2", n: 5 };
const SJ = { quoi: "f", n: 5, chrono: false };
const MODES_AN = [["reponses", "Réponses"], ["parcoeur", "Par cœur"], ["sujet", "Sujet blanc"]];
const NOTE = { memo: "Mnémo", piege: "Piège", verif: "À vérifier", corr: "Corrigé", hors: "Hors cours" };
const notes = (l) => (l && l.length ? `<div class="notes">${l.map(([k, t]) => `<p class="nt ${k}"><b>${NOTE[k]}</b><span>${t}</span></p>`).join("")}</div>` : "");
const ETATS = (k) => (!S.f[k] ? ["", "Pas encore récitée"] : S.f[k].b === 0 ? ["rev", "À revoir"] : su(k) ? ["su", aRevoir(k) ? "Sue, à revoir" : "Sue"] : ["dif", "Difficile"]);
/* étapes du « par cœur » : trois points */
const etapesPts = (c) => { const n = su(cleCas(c)) ? 3 : Math.min(2, S.a[c.id] | 0); return `<span class="hc-etapes" role="img" aria-label="Étape ${n} sur 3">${[1, 2, 3].map((i) => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}</span>`; };
function vueAnnales() {
  const h = $("v-annales");
  if (SER.annales) { if (SER.annales.cc) rendreSujet(h); else rendreSerie(h); return; }
  let ouvrir = "";
  if (arg[0] && MODES_AN.some(([k]) => k === arg[0])) CFG.mode = arg[0];
  else if (arg[0] && NOMS[arg[0]]) { CFG.ch = arg[0]; CFG.mode = "reponses"; }
  else if (arg[0] && CAS[arg[0]]) { CFG.mode = "reponses"; CFG.ch = ""; CFG.rev = false; ouvrir = arg[0]; }
  const l = annalesVues(), sues = l.filter((c) => su(cleCas(c))).length;
  h.innerHTML = `<div class="fhead"><h2>Annales</h2><p>${sues} / ${l.length} questions sues par cœur</p></div>${segment("Mode", "an-mode", CFG.mode, MODES_AN)}`
    + (CFG.mode === "parcoeur" ? ecranPC() : CFG.mode === "sujet" ? ecranSujet() : ecranReponses(ouvrir));
  const b = h.querySelector('[data-act="acc-tout"]');
  if (b) b.textContent = libTout(h);
  lierTout(h);
}
function filtrees() {
  let l = casVus().filter((c) => !CFG.ch || c.ch === CFG.ch);
  if (CFG.rev) l = l.filter((c) => !su(cleCas(c)) || aRevoir(cleCas(c)));
  return l;
}
function ecranReponses(ouvrir) {
  const l = filtrees(), chs = H.ccCas.filter(vu);
  const filtres = `<div class="filtres"><label class="choix-w"><span class="vh">Chapitre</span><select class="choix-l" data-chg="an-ch"><option value="">Tous les chapitres</option>${chs.map((c) => `<option value="${c}"${CFG.ch === c ? " selected" : ""}>${esc(NOMS[c])} (${casVus().filter((x) => x.ch === c).length})</option>`).join("")}</select></label>${interrupteur("an-rev", CFG.rev, "Non sues seulement")}</div>`;
  if (!l.length) return filtres + `<p class="vide-d">Aucune question dans cette sélection.</p>`;
  let n = 0;
  return filtres + barreAcc(`<p>${pl(l.length, "question")}</p>`) + groupesF(l).map(([f, t, li]) => `<section class="hc-grp"><h3 class="liste-t">${t} <small>${li.length}</small></h3><div class="acc">${li.map((c) => {
    n++;
    return accordeon("c-" + c.id, esc(c.qs[0].q), sousCas(c), corpsCas(c), { id: "cas-" + c.id, ch: c.ch, ouvert: c.id === ouvrir, avant: `<span class="hc-num" aria-hidden="true">${n}</span>`, cl: "hc-cas" });
  }).join("")}</div></section>`).join("");
}
const sousCas = (c) => { const [cl, nom] = ETATS(cleCas(c)); return `${etapesPts(c)}<span${cl ? ` class="hc-et ${cl}"` : ""}>${cl ? nom : S.a[c.id] ? "Commencée" : esc(COURTS[c.ch])}</span>`; };
function corpsCas(c) {
  const q = c.qs[0], k = cleCas(c), bl = blocDe(c);
  return `<div class="hc-corps${c.img ? " img" : ""}">${photo(c)}<div class="hc-corps-t"><p class="hc-lab">Réponse à savoir</p><div data-lex>${listeRep(q.tr)}</div>${q.m ? `<p class="mn">Mnémo : ${esc(q.m)}</p>` : ""}<div data-lex>${notes(q.n)}</div></div>${c.img && !photo(c) ? figure(c.img) : ""}</div>
    <div class="hc-act"><button class="btn btn-primary" type="button" data-act="pc-un" data-id="${c.id}">Apprendre</button>${bl ? `<a class="btn" href="#fiches/${bl.ch}/${bl.id}">Fiche liée</a>` : ""}</div>
    <div class="hc-juge" data-cas="${c.id}">${boutonsJuge(k)}</div>`;
}
const blocDe = (c) => { for (const ch of chsVus()) { const b = H.fiches[ch].blocs.find((x) => (x.an || [])[0] === c.id) || H.fiches[ch].blocs.find((x) => (x.an || []).includes(c.id)); if (b) return { ch, id: b.id }; } return null; };
const boutonsJuge = (k) => { const b = S.f[k] ? (S.f[k].b === 0 ? 0 : S.f[k].b >= 2 ? 2 : 1) : -1; return `<span>Récitation</span><div class="juge3">${[["0", "À revoir"], ["1", "Difficile"], ["2", "Su"]].map(([n, t]) => `<button class="btn j${n}" type="button" data-act="juge-cas" data-n="${n}" aria-pressed="${+n === b}">${t}</button>`).join("")}</div>`; };

/* ---------- annales : par cœur ---------- */
const niveau = (c) => Math.max(0, Math.min(3, S.a[c.id] | 0));
/* ordre : à revoir, commencées, nouvelles, sues ; à égalité, les plus tombées d'abord */
const rangPC = (c) => (aRevoir(cleCas(c)) ? 0 : su(cleCas(c)) ? 9 : niveau(c) ? 1 : 2) * 10 - c.f;
const choixPC = () => casVus().filter((c) => (PC.quoi === "2" ? c.f === 2 : PC.quoi === "a" ? c.f > 0 : c.f === 0)).sort((a, b) => rangPC(a) - rangPC(b));
const ETAPES = ["", "Lire et compléter", "Écrire les mots", "Réciter"];
function ecranPC() {
  const l = choixPC(), n = Math.min(PC.n, l.length), sues = l.filter((c) => su(cleCas(c))).length;
  return `<section class="panneau hc-pan" aria-label="Séance par cœur"><h3>Séance</h3>
    <ol class="hc-trois"><li><b>Lire et compléter</b><span>Replacer les mots-clés dans la réponse.</span></li><li><b>Écrire les mots</b><span>D'après leur première lettre.</span></li><li><b>Réciter</b><span>Sans aide ; mots-clés repérés.</span></li></ol>
    ${reglage("Questions", "pc-quoi", PC.quoi, [["2", "Deux fois"], ["a", "Annales"], ["p", "Possibles"]])}
    ${reglage("Par séance", "pc-n", PC.n, [[3, "3"], [5, "5"], [10, "10"]])}
    <div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="pc-go"${n ? "" : " disabled"}>Commencer : ${pl(n, "question")}</button></div>
    <p class="aide">${sues} sur ${l.length} sues dans cette sélection ; à revoir et commencées passent en premier.</p></section>
    <h3 class="liste-t">Avancement</h3><ul class="hc-av">${l.map((c) => { const [cl, nom] = ETATS(cleCas(c)); return `<li style="${teinte(c.ch)}"><button type="button" data-act="pc-un" data-id="${c.id}"><span class="acc-d" aria-hidden="true"></span><span class="hc-av-t"><b>${esc(c.t)}</b><small>${cl ? `<span class="hc-et ${cl}">${nom}</span>` : niveau(c) ? "Étape " + niveau(c) + " terminée" : "À commencer"}</small></span>${etapesPts(c)}${ico("d", "chev")}</button></li>`; }).join("")}</ul>`;
}
/* une séance : étape 1 pour toutes les questions, puis étape 2, puis étape 3 (rappels espacés dans la séance) */
function itemP(c, e) {
  const it = { k: "p", cas: c, key: cleCas(c), ch: c.ch, e, txt: "", ouvert: false };
  if (e < 3) { it.l = decouper(c.qs[0].tr); it.li = 0; it.err = 0; it.lu = false; }
  if (e === 1) prochaineLigne(it, -1);
  if (e === 2) { const t = it.l.flatMap((x) => x.s).filter((x) => x.m), garde = new Set(shuf(t).slice(0, 8)); t.forEach((x) => { x.vu = !garde.has(x); }); }
  return it;
}
function seancePC(l) {
  const items = [];
  for (const e of [1, 2, 3]) for (const c of l) if (e === 3 || e > niveau(c)) items.push(itemP(c, e));
  lancer("annales", items, { titre: "Par cœur" });
}
/* texte à trous : lignes { g: genre, s: [texte | { m: mot, g: groupe }] } ; les mots d'une même énumération se placent dans n'importe quel ordre */
const ENUM = /^\s*(?:[,;]|\bet\b|\bou\b)?\s*(?:et |ou )?(?:des |de |du |les |le |la |l'|d'|un |une |soigner les |catéchiser les )?\s*$/i;
function decouper(tr) {
  let g = 0;
  return tr.split("\n").map((l) => {
    const s = l.replace(/^– /, "").split(/(\{[^}]*\})/).filter((x) => x !== "").map((x) => (x[0] === "{" ? { m: x.slice(1, -1), ok: false } : x));
    let av = null;
    s.forEach((x, i) => { if (!x.m) return; const entre = i && typeof s[i - 1] === "string" ? s[i - 1] : ""; if (!av || !ENUM.test(entre)) g++; x.g = g; av = x; });
    return { g: genre(l), s };
  });
}
/* étape 1 : ligne suivante qui contient des mots à placer, avec ses étiquettes (mots de la ligne et deux intrus) */
function prochaineLigne(it, i) {
  do i++; while (i < it.l.length && !it.l[i].s.some((x) => x.m));
  it.li = i;
  if (i >= it.l.length) { it.fini = true; return; }
  const mots = it.l[i].s.filter((x) => x.m).map((x) => x.m);
  const autres = [...new Set(it.l.flatMap((x, k) => (k === i ? [] : x.s.filter((y) => y.m).map((y) => y.m))))].filter((m) => !mots.includes(m));
  it.pool = shuf([...mots, ...shuf(autres).slice(0, 2)]).map((m) => ({ m, pris: false }));
}
const trou = (x, i) => (x.m === undefined ? esc(x) : i);
function corpsP(it) {
  const c = it.cas, q = c.qs[0];
  const tete = `<div class="hc-pc-t"><p class="etiq"><b>Étape ${it.e} sur 3</b><span>${ETAPES[it.e]}</span></p>${etiquetteF(c)}</div><h2 class="qtxt">${esc(q.q)}</h2>${photo(c)}`;
  if (it.e === 3) return tete + corpsReciter(it, q);
  if (it.e === 2) return tete + corpsEcrire(it, q);
  if (!it.lu) return tete + `<p class="consigne">Lire la réponse et repérer les mots en gras.</p><div class="hc-lire" data-lex>${listeRep(q.tr)}</div>${q.m ? `<p class="mn">Mnémo : ${esc(q.m)}</p>` : ""}${notes((q.n || []).filter((x) => x[0] === "corr"))}<div class="pied-s"><button class="btn btn-primary" type="button" data-act="pc-lu">Compléter la réponse</button></div>`;
  const cour = !it.fini && it.l[it.li].s.find((x) => x.m && !x.ok);
  const lignes = it.l.map((l, i) => `<li class="${l.g}${it.fini || i < it.li ? "" : i === it.li ? " cours" : " avenir"}"${i > it.li && !it.fini ? ' aria-hidden="true"' : ""}>${i > it.li && !it.fini ? `<span class="hc-barre" style="width:${Math.min(96, 24 + l.s.reduce((n, x) => n + (x.m || x).length, 0) * 0.9)}%"></span>` : l.s.map((x) => trou(x, x.ok || it.fini || i < it.li ? `<b class="hc-mis">${esc(x.m)}</b>` : `<span class="hc-vide${x === cour ? " cour" : ""}">${x === cour ? "?" : ""}</span>`)).join("")}</li>`).join("");
  return tete + `<p class="consigne">${it.fini ? "Réponse complète." : "Toucher le mot qui complète la ligne."}</p><ul class="hc-rep hc-trous">${lignes}</ul>`
    + (it.fini ? `<div class="fb ${it.err ? "mal" : "bien"}" aria-live="polite"><b>${it.err ? pl(it.err, "erreur") : "Sans erreur"}</b>${q.m ? `<p class="mn">Mnémo : ${esc(q.m)}</p>` : ""}</div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="suivant">Continuer</button></div>`
      : `<div class="hc-mots" role="group" aria-label="Mots à placer">${it.pool.map((p, i) => `<button type="button" class="hc-mot" data-act="pc-mot" data-i="${i}"${p.pris ? " disabled" : ""}>${esc(p.m)}</button>`).join("")}</div>`);
}
function poserMot(b, clavier) {
  const s = SER.annales, it = s && s.items[s.i], p = it && it.pool && it.pool[+b.dataset.i];
  if (!p || p.pris || it.fini) return;
  const l = it.l[it.li].s, cour = l.find((x) => x.m && !x.ok);
  const cible = l.find((x) => x.m === p.m && !x.ok && (x === cour || x.g === cour.g));
  if (!cible) { it.err++; vibrer(false); b.classList.remove("non"); void b.offsetWidth; b.classList.add("non"); return; }
  cible.ok = true; p.pris = true;
  if (!l.some((x) => x.m && !x.ok)) prochaineLigne(it, it.li);
  if (it.fini) { avancer(it.cas, 1); vibrer(true); }
  const h = hote(), y = scrollY;
  rendreSerie(h);
  scrollTo({ top: y });
  const z = h.querySelector(it.fini ? ".pied-s" : ".hc-mots"), bas = innerHeight - (innerWidth < 1000 ? 72 : 14), r = z.getBoundingClientRect();
  if (r.bottom > bas) scrollBy({ top: r.bottom - bas, behavior: doux() });
  if (clavier) { const f = z.querySelector("button:not(:disabled)"); if (f) f.focus({ preventScroll: true }); }
}
function avancer(c, n) { if ((S.a[c.id] | 0) < n) { S.a[c.id] = n; save(); } }
/* étape 2 : huit mots au plus, première lettre donnée */
const initiales = (m) => m.split(/([\s'’-]+)/).map((x) => (/[\p{L}\d]/u.test(x) ? x[0] + (x.length > 1 ? "…" : "") : x)).join("");
function corpsEcrire(it, q) {
  let n = 0;
  const rep = it.rep || (it.rep = {});
  const lignes = it.l.map((l, i) => `<li class="${l.g}">${l.s.map((x, j) => {
    if (x.m === undefined) return esc(x);
    if (x.vu) return `<b>${esc(x.m)}</b>`;
    const k = i + "-" + j; n++;
    if (it.fini) return pareil(rep[k], x.m) ? `<b class="hc-mis">${esc(x.m)}</b>` : `${(rep[k] || "").trim() ? `<s class="hc-raye">${esc(rep[k].trim())}</s> ` : ""}<b class="hc-corr">${esc(x.m)}</b>`;
    return `<input class="hc-in" type="text" data-pc="${k}" value="${esc(rep[k] || "")}" size="${Math.min(26, Math.max(5, x.m.length))}" placeholder="${esc(initiales(x.m))}" aria-label="Mot ${n}, initiales : ${esc(initiales(x.m).replace(/…/g, ""))}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next">`;
  }).join("")}</li>`).join("");
  return `<p class="consigne">${it.fini ? "Correction." : "Écrire les mots manquants d'après leur première lettre."}</p><ul class="hc-rep hc-ecrire">${lignes}</ul>`
    + (it.fini ? `<div class="fb ${it.part >= 0.7 ? "bien" : "mal"}" aria-live="polite"><b>${it.bons} sur ${it.nb}</b><p>${it.part >= 0.7 ? "Étape validée." : "Étape à refaire : la question revient en fin de séance."}</p>${q.m ? `<p class="mn">Mnémo : ${esc(q.m)}</p>` : ""}</div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="suivant">Continuer</button></div>`
      : `<div class="pied-s"><button class="btn btn-primary" type="button" data-act="pc-verif">Vérifier</button></div>`);
}
const MOIS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
const norme = (t) => sansAccent(t || "").replace(/(\d{1,2})[/.](\d{1,2})[/.](\d{4})/g, (m, j, mo, a) => +j + " " + (MOIS[+mo - 1] || mo) + " " + a).replace(/[^\p{L}\d\s]/gu, " ").replace(/\s+/g, " ").trim().replace(/^(?:l|la|le|les|un|une|des|du|de|d) (?=\S)/, "");
function lev(a, b) {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
  return p[b.length];
}
function pareil(t, m) {
  const a = norme(t), b = norme(m);
  if (!a) return false;
  if (a === b || a.replace(/s\b/g, "") === b.replace(/s\b/g, "")) return true;
  if (a.replace(/\D/g, "") !== b.replace(/\D/g, "")) return false; // un chiffre faux est une erreur
  return b.length > 4 && lev(a, b) <= (b.length > 9 ? 2 : 1);
}
function verifierEcrit(it) {
  document.querySelectorAll("#v-annales [data-pc]").forEach((x) => { it.rep[x.dataset.pc] = x.value; });
  const l = it.l.flatMap((x, i) => x.s.map((y, j) => [y, i + "-" + j])).filter(([y]) => y.m && !y.vu);
  it.nb = l.length; it.bons = l.filter(([y, k]) => pareil(it.rep[k], y.m)).length; it.part = it.nb ? it.bons / it.nb : 1;
  it.fini = true;
  const s = SER.annales;
  if (it.part >= 0.7) avancer(it.cas, 2);
  else if (!it.deuxieme) { const n = itemP(it.cas, 2); n.deuxieme = true; s.items.push(n); }
  vibrer(it.part >= 0.7);
  rendreSerie(hote());
  const fb = hote().querySelector(".hc-ecrire");
  if (fb) fb.scrollIntoView({ block: "nearest", behavior: doux() });
}
/* étape 3 : réciter, par écrit ou à voix haute ; mots-clés repérés dans le texte écrit */
const couverture = (txt, k) => { const t = " " + sansAccent(txt || "") + " "; return String(txt || "").trim() && k.length ? k.filter((x) => x.split("|").some((v) => t.includes(sansAccent(v)))).length / k.length : 0; };
const clesHtml = (txt, k) => { const t = " " + sansAccent(txt || "") + " ", ecrit = !!String(txt || "").trim(); return `<ul class="cles">${k.map((x) => { const v = x.split("|"), oui = ecrit && v.some((y) => t.includes(sansAccent(y))); return `<li class="${ecrit ? (oui ? "oui" : "non") : ""}">${esc(v[0].replace(/^(un|son) /, ""))}${ecrit ? (oui ? " : présent" : " : absent") : ""}</li>`; }).join("")}</ul>`; };
function corpsReciter(it, q) {
  return `<label class="consigne" for="rap">Réciter à voix haute ou par écrit, puis comparer.</label><textarea class="rappel" id="rap" rows="5"${it.ouvert ? " readonly" : ""} placeholder="Réponse rédigée (facultative)">${esc(it.txt)}</textarea>`
    + (it.ouvert ? `<div class="fb bien"><b>Réponse à savoir</b><div data-lex>${listeRep(q.tr)}</div>${it.txt.trim() ? clesHtml(it.txt, q.k) : ""}${q.m ? `<p class="mn">Mnémo : ${esc(q.m)}</p>` : ""}</div>${piedJuge()}` : `<div class="pied-s"><button class="btn btn-primary" type="button" data-act="comparer">Comparer</button></div>`);
}

/* ---------- annales : sujet blanc ----------
   Questions tirées au sort, rédigées à la suite sur une même page ; note estimée d'après les mots-clés, « Compter juste » pour corriger l'estimation. */
const fmt = (n) => (Math.round(n * 10) / 10).toString().replace(".", ",");
function ecranSujet() {
  const l = casSujet(), n = Math.min(SJ.n, l.length);
  return `<section class="panneau hc-pan" aria-label="Sujet blanc"><h3>Sujet blanc</h3><p class="aide">Questions tirées au sort, à rédiger comme à l'examen. Correction à la fin : réponse à savoir, mots-clés présents ou absents, note estimée sur 20.</p>
    ${reglage("Questions", "sj-quoi", SJ.quoi, [["2", "Deux fois"], ["f", "Annales"], ["t", "Tout"]])}
    ${reglage("Nombre", "sj-n", SJ.n, [[5, "5"], [10, "10"], [99, "Toutes"]])}
    ${interrupteur("sj-chrono", SJ.chrono, "Chronomètre : 3 minutes par question")}
    <div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="sj-go">Commencer : ${pl(n, "question")}</button></div>
    ${S.cc.length ? `<h4 class="pan-s">Derniers sujets</h4><ul class="resultats">${S.cc.slice(-5).reverse().map((e) => `<li><span>${esc(e.d || "")}</span><b>${fmt((20 * e.s) / e.m)}/20</b><small>${pl(e.m, "question")}</small></li>`).join("")}</ul>` : ""}</section>`;
}
const casSujet = () => casVus().filter((c) => (SJ.quoi === "2" ? c.f === 2 : SJ.quoi === "f" ? c.f > 0 : true));
let tSujet = 0;
function lancerSujet() {
  // les questions tombées deux fois ont plus de chances de sortir
  const l = casSujet().map((c) => [c, Math.random() + (c.f === 2 ? 0.35 : c.f === 1 ? 0.1 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, SJ.n).map((x) => x[0]);
  if (!l.length) { toast("Aucune question dans cette sélection"); return; }
  SER.annales = { cc: true, l: shuf(l), rep: {}, acc: {}, debut: Date.now(), fin: SJ.chrono ? Date.now() + l.length * 180000 : 0 };
  clearInterval(tSujet);
  if (SER.annales.fin) tSujet = setInterval(() => { const s = SER.annales; if (!s || !s.cc || s.bilan) { clearInterval(tSujet); return; } if (Date.now() >= s.fin) terminerSujet(true); else majChronoSujet(); }, 1000);
  afficher(); scrollTo({ top: 0 });
}
function majChronoSujet() { const s = SER.annales, c = $("chrono-sj"); if (!s || !c) return; const r = Math.max(0, Math.round((s.fin - Date.now()) / 1000)); c.textContent = Math.floor(r / 60) + ":" + String(r % 60).padStart(2, "0"); c.classList.toggle("fin", r < 60); }
const garderSujet = () => { const s = SER.annales; if (s && s.cc) document.querySelectorAll("#v-annales [data-sj]").forEach((x) => { s.rep[x.dataset.sj] = x.value; }); };
function rendreSujet(h) {
  const s = SER.annales;
  if (s.bilan) { h.innerHTML = bilanSujet(s); lierTout(h); return; }
  h.innerHTML = `<div class="cc-tete"><div><h2>Sujet blanc</h2><small>${pl(s.l.length, "question")}</small></div>${s.fin ? `<span class="chrono" id="chrono-sj" role="timer"></span>` : ""}<button class="lienbtn" type="button" data-act="sj-abandon">Quitter</button></div>
    ${s.alerte ? `<div class="tip" role="alert"><p>${s.alerte === "abandon" ? "Quitter le sujet ? Les réponses écrites seront perdues." : s.alerte + " Terminer quand même ?"}</p><div class="btns" style="margin:0"><button class="btn ${s.alerte === "abandon" ? "btn-danger" : "btn-primary"}" type="button" data-act="${s.alerte === "abandon" ? "sj-abandon2" : "sj-fin2"}">${s.alerte === "abandon" ? "Quitter" : "Terminer"}</button><button class="btn" type="button" data-act="sj-continuer">Continuer</button></div></div>` : ""}
    <ol class="cc-parts">${s.l.map((c, i) => `<li class="cc-q"><h3>Question ${i + 1}</h3><label class="hc-sj-q" for="sj-${c.id}">${esc(c.qs[0].q)}</label>${photo(c)}<textarea class="rappel" id="sj-${c.id}" data-sj="${c.id}" rows="5" placeholder="Réponse rédigée">${esc(s.rep[c.id] || "")}</textarea></li>`).join("")}</ol>
    <div class="panneau-pied hc-sj-fin"><button class="btn btn-primary" type="button" data-act="sj-fin">Terminer et corriger</button></div>`;
  majChronoSujet();
}
const partSujet = (s, c) => (s.acc[c.id] ? 1 : couverture(s.rep[c.id], c.qs[0].k));
function terminerSujet(temps) {
  const s = SER.annales;
  if (!s || !s.cc || s.bilan) return;
  clearInterval(tSujet);
  garderSujet();
  s.bilan = true; s.alerte = ""; s.dure = Date.now() - s.debut;
  const pts = s.l.reduce((n, c) => n + partSujet(s, c), 0);
  S.cc.push({ id: "s" + s.l.length, d: new Date().toLocaleDateString("fr-FR"), s: Math.round(pts * 100) / 100, m: s.l.length });
  S.cc = S.cc.slice(-20);
  s.iRes = S.cc.length - 1;
  save();
  try { const C = window.Compte; if (C) { C.noterActivite(); C.enregistrerScore(ID, Math.round((20 * pts) / s.l.length), 20); } } catch (e) {}
  if (vue === "annales") { rendreSujet(hote()); scrollTo({ top: 0 }); } else toast(temps ? "Sujet blanc : temps écoulé, copie corrigée" : "Sujet blanc corrigé");
}
function bilanSujet(s) {
  const pts = s.l.reduce((n, c) => n + partSujet(s, c), 0), min = Math.max(1, Math.round((s.dure || 0) / 60000)), e = S.cc[s.iRes], v = Math.round(pts * 100) / 100;
  if (e && Math.abs(e.s - v) > 0.001) { e.s = v; save(); }
  return `<div class="serie-c qend cc-bilan"><h2>Copie corrigée</h2><p class="big">${fmt((20 * pts) / s.l.length)}<small> / 20</small></p><p class="sub">${pl(s.l.length, "question")} en ${pl(min, "minute")}. Note estimée d'après les mots-clés : un repère, pas une note officielle.</p>
    <div class="btns"><button class="btn btn-primary" type="button" data-act="sj-revoir">Apprendre les questions à revoir</button><button class="btn" type="button" data-act="sj-quitter">Retour</button></div>
    ${s.l.map((c, i) => { const q = c.qs[0], t = s.rep[c.id] || "", p = partSujet(s, c); return `<section class="cc-cor"><h4>Question ${i + 1} <span class="cc-note">${Math.round(100 * p)} %</span></h4><p class="cc-qq">${esc(q.q)}</p><p class="cc-votre">${t.trim() ? `Réponse donnée : « ${esc(t.trim())} »` : "Sans réponse."}</p><div class="fb ${p >= 0.7 ? "bien" : "mal"}"><b>Réponse à savoir</b><div data-lex>${listeRep(q.tr)}</div>${t.trim() ? clesHtml(t, q.k) : ""}<div data-lex>${notes((q.n || []).filter((x) => x[0] !== "hors"))}</div></div>${t.trim() && (s.acc[c.id] || p < 1) ? `<button class="lienbtn" type="button" data-act="sj-acc" data-id="${c.id}">${s.acc[c.id] ? "Annuler « compté juste »" : "Compter juste"}</button>` : ""}</section>`; }).join("")}</div>`;
}

/* ---------- fiches ----------
   Sommaire (#fiches) : reprise de la lecture, chapitres avec leur avancement, pages de révision.
   Lecture (#fiches/<chapitre>[/<bloc> | /fin]) : un bloc à la fois, plan du chapitre, Précédent / Suivant, bilan ; plan dans la barre latérale. */
const PAGES = { memos: ["Moyens mnémotechniques", "memo"], pieges: ["Pièges", "piege"], corrections: ["Erreurs corrigées", "corr"], verifier: ["Points à vérifier", "verif"] };
function notesDe(k) { // notes d'un type, par chapitre : fiches puis annales, sans doublon de texte
  return chsVus().map((ch) => {
    const l = H.fiches[ch].blocs.flatMap((b) => (b.n || []).filter((n) => n[0] === k).map((n) => [b.t, n[1], n[2]]));
    const vus = new Set(l.map((x) => x[2] || x[1]));
    for (const c of H.cas) if (c.ch === ch) for (const q of c.qs) { if (k === "memo" && q.m) l.push([c.t, esc(q.m)]); for (const n of q.n || []) if (n[0] === k && !vus.has(n[2] || n[1])) { vus.add(n[2] || n[1]); l.push([c.t, n[1]]); } }
    return [ch, l];
  }).filter(([, l]) => l.length);
}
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
    const intro = page === "verifier" ? "Le cours et les sources historiques divergent sur ces points. La version du cours reste la référence pour l'examen ; en cas de doute, demander confirmation à l'enseignant." : page === "corrections" ? "Erreurs relevées dans les corrigés d'annales et les fiches qui circulent, avec la version exacte." : "";
    h.innerHTML = `<div class="lect-tete"><div class="lect-haut"><a class="lect-ret" href="#fiches">${ico("g")}<span>Sommaire</span></a></div><h2>${PAGES[page][0]}</h2></div>${intro ? `<p class="aide">${intro}</p>` : ""}${notesDe(PAGES[page][1]).map(([ch, l]) => `<h3 class="groupe-t">${esc(NOMS[ch])}</h3><div class="notes trans" data-lex>${l.map(([t, x]) => `<p class="nt ${PAGES[page][1]}"><b>${esc(t)}</b><span>${x}</span></p>`).join("")}</div>`).join("")}`;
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
  majLecture();
}
function sommaire() {
  const chs = chsVus(), rp = reponses(), tot = chs.reduce((s, ch) => s + H.fiches[ch].blocs.length, 0), acq = chs.reduce((s, ch) => s + avancement(ch, rp).blocs, 0), r = dernierLu();
  const reprise = r ? `<a class="reprise" href="#fiches/${r.ch}/${r.b.id}" style="${teinte(r.ch)}"><span class="rp-ic">${ico("lire")}</span><span class="rp-t"><small>Reprendre la lecture</small><b>${esc(r.b.t)}</b><span>${esc(COURTS[r.ch])} · bloc ${r.i + 1} sur ${H.fiches[r.ch].blocs.length}</span></span>${ico("d", "chev")}</a>` : "";
  const ligne = (ch, i) => { const a = avancement(ch, rp), fini = a.blocs === a.nb, n = annalesVues().filter((c) => c.ch === ch).length; return `<li><a href="#fiches/${ch}" style="${teinte(ch)}"><span class="som-n${fini ? " fait" : ""}">${fini ? ico("ok") : i + 1}</span><span class="som-t"><b>${esc(NOMS[ch])}</b><small>${pl(a.nb, "bloc")}${n ? " · " + pl(n, "annale") : ""}${a.blocs ? " · " + a.blocs + " acquis" : ""}</small><span class="som-m" aria-hidden="true"><i style="width:${Math.round((100 * a.blocs) / a.nb)}%"></i></span></span>${ico("d", "chev")}</a></li>`; };
  const avec = chs.filter((ch) => annalesVues().some((c) => c.ch === ch)), sans = chs.filter((ch) => !avec.includes(ch));
  return `<div class="fhead"><h2>Fiches</h2><p>${acq} / ${pl(tot, "bloc acquis", "blocs acquis")}</p></div>${meter(tot ? (100 * acq) / tot : 0)}${reprise}
  <h3 class="liste-t">Chapitres tombés en annales</h3><ol class="som-l">${avec.map((ch) => ligne(ch, chs.indexOf(ch))).join("")}</ol>
  ${sans.length ? `<h3 class="liste-t">Compléments du cours</h3><ol class="som-l">${sans.map((ch) => ligne(ch, chs.indexOf(ch))).join("")}</ol>` : ""}
  <h3 class="liste-t">Pages de révision</h3>
  <ul class="som-l som-p">${Object.entries(PAGES).map(([k, [t, ty]]) => { const n = notesDe(ty).reduce((s, x) => s + x[1].length, 0); return n ? `<li><a href="#fiches/${k}"><span class="som-ic">${ico(k)}</span><span class="som-t"><b>${t}</b><small>${pl(n, "point")}</small></span>${ico("d", "chev")}</a></li>` : ""; }).join("")}</ul>`;
}
function lecture(ch) {
  const f = H.fiches[ch], n = f.blocs.length;
  const blocs = f.blocs.map((b, k) => {
    const figs = (b.s || []).map((id) => figure(id)).join("");
    const an = (b.an || []).filter((id) => CAS[id] && vu(CAS[id].ch)), reel = an.filter((id) => CAS[id].f);
    const lAn = an.length ? `<div class="hc-lies"><p>${reel.length ? "Tombé en annales" : "Question possible"}</p><ul>${an.map((id) => `<li><a href="#annales/${id}"><span>${esc(CAS[id].qs[0].q)}</span>${ico("d", "chev")}</a></li>`).join("")}</ul></div>` : "";
    const texte = `<div data-lex>${b.h || ""}${notes(b.n)}</div>${lAn}`;
    return `<article class="dbloc" id="bl-${b.id}" hidden><h3 data-n="${k + 1}" tabindex="-1">${esc(b.t)}</h3>${figs ? `<div class="bgrid hc-bgrid"><div>${texte}</div><div class="hc-figs">${figs}</div></div>` : `<div class="etroit">${texte}</div>`}</article>`;
  }).join("");
  return `<div class="lect" style="${teinte(ch)}">
    <div class="lect-tete">
      <div class="lect-haut"><a class="lect-ret" href="#fiches">${ico("g")}<span>Sommaire</span></a>
        <details class="plan"><summary><span class="plan-pos"></span>${ico("b", "chev")}</summary><ol class="plan-l">${f.blocs.map((b, k) => `<li><button type="button" data-act="lect-aller" data-i="${k}"><span class="num-b">${k + 1}</span><span class="plan-t">${esc(b.t)}</span><span class="pf">${ico("ok")}</span></button></li>`).join("")}<li><button type="button" data-act="lect-aller" data-i="${n}"><span class="num-b num-fin">${ico("ok")}</span><span class="plan-t">Bilan du chapitre</span></button></li></ol></details></div>
      <h2>${esc(NOMS[ch])}</h2>
      <div class="lect-prog" role="group" aria-label="Blocs du chapitre">${f.blocs.map((b, k) => `<button type="button" data-act="lect-aller" data-i="${k}" aria-label="Bloc ${k + 1} : ${esc(b.t)}"><i></i></button>`).join("")}</div>
    </div>
    <p class="lect-intro">${esc(f.resume)}</p>
    <div class="lect-corps">${blocs}<section class="lect-fin" hidden></section></div>
    <p class="vh" aria-live="polite" id="lect-annonce"></p>
    <nav class="lect-nav" aria-label="Lecture du chapitre">
      <button class="btn lect-prec" type="button" data-act="lect-prec" aria-label="Bloc précédent" title="Bloc précédent (flèche gauche)" aria-keyshortcuts="ArrowLeft">${ico("g")}<span>Précédent</span></button>
      <button class="btn compris" type="button" data-act="bloc" data-b="" aria-pressed="false">${ico("ok")}<span class="lb-l">Marquer comme acquis</span><span class="lb-c">Acquis</span></button>
      <button class="btn btn-primary lect-suiv" type="button" data-act="lect-suiv" title="Bloc suivant (flèche droite)" aria-keyshortcuts="ArrowRight"><span>Suivant</span>${ico("d")}</button>
    </nav>
  </div>`;
}
/* bilan du chapitre : blocs acquis, blocs à reprendre, annales et QCM du chapitre */
function finChapitre(ch) {
  const f = H.fiches[ch], ok = f.blocs.filter((b) => S.b.includes(b.id)).length, manq = f.blocs.map((b, k) => [b, k]).filter(([b]) => !S.b.includes(b.id));
  const cas = H.cas.filter((c) => c.ch === ch).length;
  return `<div class="fin-c"><span class="fin-ic${manq.length ? "" : " fait"}" aria-hidden="true">${ico(manq.length ? "lire" : "ok")}</span><h3 tabindex="-1">Bilan du chapitre</h3>
    <p class="fin-n"><b>${ok}</b> / ${pl(f.blocs.length, "bloc acquis", "blocs acquis")}</p>${meter((100 * ok) / f.blocs.length)}
    ${manq.length ? `<p class="fin-s">À reprendre</p><ul class="fin-l">${manq.map(([b, k]) => `<li><button type="button" data-act="lect-aller" data-i="${k}"><span class="num-b">${k + 1}</span><span>${esc(b.t)}</span>${ico("d", "chev")}</button></li>`).join("")}</ul>` : `<p class="fin-s">Tous les blocs du chapitre sont acquis.</p>`}
    <div class="fin-btns">${cas ? `<button class="btn btn-primary" type="button" data-act="pc-ch" data-ch="${ch}">Annales du chapitre par cœur</button>` : ""}<button class="btn" type="button" data-act="verif-ch" data-ch="${ch}">10 QCM sur ce chapitre</button></div></div>`;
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

/* ---------- frise : dates, personnes, citations ----------
   Dates : celles des annales d'abord (k) ; un côté se masque (date ou événement) pour réciter, chaque cache se lève au toucher. */
const FR = { quoi: "k", cache: "" };
const EPOQUES = [[1828.5, "Avant Still"], [1918, "La vie de Still, 1828-1917"], [1981, "Ses héritiers"], [9999, "La reconnaissance"]];
const SOUS_FRISE = [["dates", "Dates"], ["personnes", "Personnes"], ["citations", "Citations"]];
let auteurs = true;
const avatar = (p, cl) => `<span class="hc-av-p${cl ? " " + cl : ""}" style="${teinte(p.ch)}" aria-hidden="true">${p.p ? `<img src="${DOSSIER}img/p-${p.p}.webp" width="144" height="144" alt="" loading="lazy" decoding="async">` : esc(p.n.replace(/^R\. /, "").split(/[\s-]+/).filter((x) => /^\p{Lu}/u.test(x)).map((x) => x[0]).filter((_, i, l) => i === 0 || i === l.length - 1).join(""))}</span>`;
function vueFrise() {
  const h = $("v-frise"), sous = SOUS_FRISE.some(([k]) => k === arg[0]) ? arg[0] : "dates";
  const nav = `<nav class="seg plein" aria-label="Partie de la frise">${SOUS_FRISE.map(([k, t]) => `<a href="#frise${k === "dates" ? "" : "/" + k}"${k === sous ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>`;
  const tete = (t, p) => `<div class="fhead"><h2>${t}</h2><p>${p}</p></div>${nav}`;
  if (sous === "dates") {
    const l = H.frise.filter((e) => vu(e.ch) && (FR.quoi === "tout" || e.k));
    let i = 0;
    const grp = EPOQUES.map(([fin, t]) => { const li = []; while (i < l.length && l[i].a < fin) li.push(l[i++]); return [t, li]; }).filter((g) => g[1].length);
    h.innerHTML = tete("Frise", pl(H.frise.filter((e) => e.k && vu(e.ch)).length, "date d'annales", "dates d'annales") + " à savoir")
      + `<div class="hc-fr-r">${segment("Masquer", "fr-cache", FR.cache, [["", "Tout voir"], ["d", "Cacher dates"], ["t", "Cacher faits"]])}${interrupteur("fr-tout", FR.quoi === "tout", "Ajouter les dates hors annales")}</div>`
      + grp.map(([t, li]) => `<section class="hc-ep"><h3>${t}</h3><ol class="hc-frise">${li.map(evenement).join("")}</ol></section>`).join("")
      + `<div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="fr-cartes">Réviser ces dates en cartes</button></div>`;
  } else if (sous === "personnes") {
    h.innerHTML = tete("Personnes", pl(H.personnes.filter((p) => vu(p.ch)).length, "nom") + " à reconnaître")
      + `<section class="hc-fil" aria-label="Qui a formé qui"><h3>Qui a formé qui</h3><ul class="hc-arbre">${branche(H.filiation)}</ul></section>`
      + Object.entries(H.groupes).map(([g, t]) => { const l = H.personnes.filter((p) => p.g === g && vu(p.ch)); return l.length ? `<h3 class="liste-t">${t}</h3><ul class="hc-pers">${l.map((p) => `<li id="pe-${p.id}" style="${teinte(p.ch)}">${avatar(p)}<div><p class="hc-pe-n"><b>${esc(p.n)}</b>${p.v ? `<span>${p.v}</span>` : ""}</p><p class="hc-pe-r">${esc(p.r)}</p><ul data-lex>${p.l.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></li>`).join("")}</ul>` : ""; }).join("")
      + `<div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="k-dir" data-v="pers">Réviser les personnes en cartes</button></div>`;
  } else {
    h.innerHTML = tete("Citations", "Qui l'a dit, et ce que la phrase illustre") + `<div class="hc-fr-r">${interrupteur("auteurs", !auteurs, "Masquer les réponses")}</div>`
      + `<ul class="hc-cits">${H.citations.filter((c) => vu(c.ch)).map((c) => `<li style="${teinte(c.ch)}"><blockquote><p>« ${esc(c.t)} »</p></blockquote>${auteurs ? `<p class="hc-ci-r"><b>${esc(auteur(c))}</b><span>${esc(c.i)}</span></p>` : `<button class="voile" type="button" data-act="cit-voir" data-c="${c.id}">Voir la réponse</button>`}${c.k ? `<span class="hc-tag">Annales</span>` : ""}</li>`).join("")}</ul>`
      + `<div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="k-dir" data-v="cit">Réviser les citations en cartes</button></div>`;
  }
  lierTout(h);
}
const auteur = (c) => (c.qui === "cours" ? "Formule du cours" : PERS[c.qui].n);
const branche = (x) => { const p = PERS[x.n]; return `<li><a class="hc-noeud" href="#pe-${x.n}" data-act="pers-aller" data-id="${x.n}" style="${teinte(p.ch)}">${avatar(p, "petit")}<span><b>${esc(p.n.replace(/^Andrew Taylor |^William Garner |^John Martin |^John |^Harold |^Rollin |^Viola /, ""))}</b><small>${esc(x.s)}</small></span></a>${x.e ? `<ul>${x.e.map(branche).join("")}</ul>` : ""}</li>`; };
function evenement(e) {
  const cache = (t, cl) => `<button class="hc-cache ${cl}" type="button" data-act="cache" aria-label="${cl === "date" ? "Date cachée" : "Événement caché"} : afficher"><span aria-hidden="true">${esc(t)}</span></button>`;
  return `<li style="${teinte(e.ch)}"${e.k ? ' class="cle"' : ""}><div class="hc-ev"><p class="hc-ev-d">${FR.cache === "d" ? cache(e.d, "date") : `<b>${esc(e.d)}</b>`}</p><p class="hc-ev-t">${FR.cache === "t" ? cache(e.t, "fait") : e.an && CAS[e.an] && vu(CAS[e.an].ch) && !FR.cache ? `<a href="#annales/${e.an}" title="Voir la question d'annale">${esc(e.t)}${ico("d")}</a>` : esc(e.t)}</p>${e.x && !FR.cache ? `<p class="hc-ev-x" data-lex>${esc(e.x)}</p>` : ""}</div>${e.img && !FR.cache ? `<img class="hc-ev-i" src="${DOSSIER}img/${H.images[e.img].f}" width="${H.images[e.img].w}" height="${H.images[e.img].h}" alt="" loading="lazy" decoding="async">` : ""}</li>`;
}

/* ---------- QCM ---------- */
const QCFG = { src: "tout", chs: new Set(), n: 20, exn: 30 };
let choixOuvert = false;
const qFiltres = () => QS.filter((q) => vu(q.ch) && (QCFG.src === "tout" || q.src === QCFG.src) && (!QCFG.chs.size || QCFG.chs.has(q.ch)));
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
    ${seg("Questions", "src", [["tout", "Tout"], ["cas", "Annales"], ["cours", "Cours"]])}
    <div class="reglage"><span class="rg-l">Chapitres</span><details class="choix" id="q-chs"${choixOuvert ? " open" : ""}><summary><span>${esc(libCh)}</span>${ico("b", "chev")}</summary><div class="lchips"><button type="button" data-act="q-ch" data-v="" aria-pressed="${!nCh}">Tous</button>${chsVus().map((c) => `<button type="button" data-act="q-ch" data-v="${c}" aria-pressed="${QCFG.chs.has(c)}">${esc(COURTS[c])}</button>`).join("")}</div></details></div>
    ${seg("Nombre", "n", [[10, "10"], [20, "20"], [40, "40"], [999, "Toutes"]])}
    <div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="q-go"${dispo ? "" : " disabled"}>S'entraîner : ${pl(Math.min(dispo, QCFG.n), "question")}</button><button class="btn" type="button" data-act="erreurs"${err.length ? "" : " disabled"}>Mes erreurs (${err.length})</button></div>
  </section>
  <section class="panneau" id="examen" aria-labelledby="qcm-t2"><h3 id="qcm-t2">Examen blanc</h3>
    <p class="aide">Annales et cours mélangés, une minute par question, correction à la fin. Une question vaut 1 point si toutes les bonnes réponses sont cochées et aucune fausse.</p>
    ${seg("Questions", "exn", [[20, "20"], [30, "30"], [40, "40"]])}
    <div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="ex-go">Commencer l'examen blanc</button></div>
    ${S.ex.length ? `<h4 class="pan-s">Derniers résultats</h4><ul class="resultats">${S.ex.slice(-5).reverse().map((e) => `<li><span>${esc(e.d || "")}</span><b>${fmt((20 * e.s) / e.n)}/20</b><small>${e.s} sur ${e.n}</small></li>`).join("")}</ul>` : ""}
  </section></div>`;
  if (arg[0] === "examen") { const x = $("examen"); if (x) x.scrollIntoView({ block: "start" }); }
}

/* ---------- cartes ---------- */
const KCFG = { paquet: "cas", ch: "", rev: false, sens: "ed", tout: false };
const PAQUETS = [["cas", "Annales"], ["dates", "Dates"], ["pers", "Personnes"], ["def", "Définitions"], ["cit", "Citations"]];
const carteDef = (t) => ({ k: "f", key: "l:" + t.id, ch: t.ch, tag: "Définition · " + NOMS[t.ch], recto: esc(t.t), verso: `<span data-lex>${esc(t.d)}</span>${t.m ? `<span class="ct"><b>Mnémo</b> ${esc(t.m)}</span>` : ""}`, sauf: t.id });
const carteDate = (e) => ({ k: "f", key: "d:" + e.id, ch: e.ch, tag: "Date · " + COURTS[e.ch], recto: KCFG.sens === "ed" ? `${esc(e.t)}<span class="cq-s">Quelle date ?</span>` : `${esc(e.d)}<span class="cq-s">Quel événement ?</span>`, verso: `<b>${esc(KCFG.sens === "ed" ? e.d : e.t)}</b>${e.x ? `<span class="ct" data-lex>${esc(e.x)}</span>` : ""}` });
const cartePers = (p) => ({ k: "f", key: "p:" + p.id, ch: p.ch, tag: "Personne", recto: `${p.p ? avatar(p, "grand") : ""}${esc(p.n)}`, verso: `<b>${esc(p.r)}</b>${p.v ? `<span class="ct">${p.v}</span>` : ""}<span class="ct" data-lex>${p.l.map(esc).join("<br>")}</span>` });
const carteCit = (c) => ({ k: "f", key: "q:" + c.id, ch: c.ch, tag: "Citation", recto: `« ${esc(c.t)} »<span class="cq-s">Qui l'a dit ? À propos de quoi ?</span>`, verso: `<b>${esc(auteur(c))}</b><span class="ct" data-lex>${esc(c.i)}</span>` });
const carteCas = (c) => { const q = c.qs[0]; return { k: "f", key: cleCas(c), ch: c.ch, tag: c.f === 2 ? "Annale · tombée deux fois" : c.f ? "Annale" : "Question possible", recto: `${c.id === "a20" ? `<img class="hc-ph" src="${DOSSIER}img/${H.images[c.img].f}" width="${H.images[c.img].w}" height="${H.images[c.img].h}" alt="Photo jointe à la question" decoding="async">` : ""}${esc(c.id === "a20" ? q.q : q.d)}`, verso: `<div data-lex class="cv-l">${listeRep(q.tr)}</div>${q.m ? `<span class="ct"><b>Mnémo</b> ${esc(q.m)}</span>` : ""}`, bloc: true }; };
function cartesDe(tout) {
  const ok = (c) => vu(c.ch) && (!KCFG.ch || c.ch === KCFG.ch);
  const l = ({ cas: () => H.cas.filter((c) => ok(c) && (KCFG.tout || c.f)).map(carteCas), dates: () => H.frise.filter((e) => ok(e) && (KCFG.tout || e.k)).map(carteDate), pers: () => H.personnes.filter((p) => ok(p) && (KCFG.tout || p.k)).map(cartePers), def: () => H.lexique.filter(ok).map(carteDef), cit: () => H.citations.filter(ok).map(carteCit) })[KCFG.paquet]();
  return KCFG.rev && !tout ? l.filter((c) => aRevoir(c.key)) : l;
}
function vueCartes() {
  const h = $("v-cartes");
  if (SER.cartes) { rendreSerie(h); return; }
  if (arg[0] && PAQUETS.some(([k]) => k === arg[0])) { KCFG.paquet = arg[0]; KCFG.ch = ""; }
  const l = cartesDe(), tous = cartesDe(true);
  const nv = tous.filter((c) => !S.f[c.key]).length, rv = tous.filter((c) => aRevoir(c.key)).length, sues = tous.filter((c) => su(c.key)).length, n = Object.keys(S.f).filter(su).length;
  const src = { cas: H.cas, dates: H.frise, pers: H.personnes, def: H.lexique, cit: H.citations }[KCFG.paquet], chs = chsVus().filter((c) => src.some((x) => x.ch === c));
  h.innerHTML = `<div class="fhead"><h2>Cartes</h2><p>${n ? pl(n, "carte sue", "cartes sues") : "Aucune carte sue"} · répétition espacée</p></div>
    <div class="panneaux"><section class="panneau" aria-label="Paquet de cartes">
    <div class="reglage"><span class="rg-l">Paquet</span><div class="hc-paq" role="group" aria-label="Paquet">${PAQUETS.map(([k, t]) => `<button type="button" data-act="k-paquet" data-v="${k}" aria-pressed="${KCFG.paquet === k}">${t}</button>`).join("")}</div></div>
    ${KCFG.paquet === "dates" ? reglage("Question posée", "k-sens", KCFG.sens, [["ed", "Fait : quelle date ?"], ["de", "Date : quel fait ?"]]) : ""}
    <div class="reglage"><span class="rg-l">Chapitre</span><label class="choix-w"><span class="vh">Chapitre</span><select class="choix-l" data-chg="k-ch"><option value="">Tous les chapitres</option>${chs.map((c) => `<option value="${c}"${KCFG.ch === c ? " selected" : ""}>${esc(NOMS[c])}</option>`).join("")}</select></label></div>
    <div class="k-stats" role="list"><div role="listitem"><b>${nv}</b><span>Nouvelles</span></div><div role="listitem" class="${rv ? "rev" : ""}"><b>${rv}</b><span>À revoir</span></div><div role="listitem" class="${sues ? "su" : ""}"><b>${sues}</b><span>Sues</span></div></div>
    ${["cas", "dates", "pers"].includes(KCFG.paquet) ? interrupteur("k-tout", KCFG.tout, KCFG.paquet === "cas" ? "Ajouter les questions possibles" : KCFG.paquet === "dates" ? "Ajouter les dates hors annales" : "Ajouter les noms hors annales") : ""}
    ${interrupteur("k-rev", KCFG.rev, "À revoir aujourd'hui seulement")}
    ${l.length ? `<div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="k-go">Commencer : ${pl(l.length, "carte")}</button>${l.length > 20 ? `<button class="btn" type="button" data-act="k-go20">20 cartes, les moins sues</button>` : ""}</div>` : `<p class="vide-d">Aucune carte à revoir dans cette sélection.</p>`}
    </section></div>`;
}

/* ---------- lexique ---------- */
let lexF = "";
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
  const entree = (t) => `<div id="lx-${t.id}"${t.id === cible ? ' class="cible"' : ""}><dt><span>${esc(t.t)}</span>${AIDES[t.id] ? `<button class="lx-aide" type="button" data-def="${t.id}" aria-label="Expliquer autrement : ${esc(t.t)}" title="Expliquer autrement">${ico("aide")}</button>` : ""}</dt><dd>${esc(t.d)}${t.m ? `<span class="mn">Mnémo : ${esc(t.m)}</span>` : ""}</dd></div>`;
  const grp = chsVus().map((ch) => [ch, H.lexique.filter((t) => t.ch === ch && ok(t))]).filter(([, l]) => l.length);
  const n = grp.reduce((s, [, l]) => s + l.length, 0);
  z.innerHTML = !grp.length ? `<p class="vide-d">Aucun terme ne correspond à « ${esc(lexF.trim())} ».</p>`
    : (f ? `<p class="aide">${pl(n, "terme trouvé", "termes trouvés")}</p>` : barreAcc(`<p>${pl(grp.length, "chapitre")}</p>`))
    + `<div class="acc">${grp.map(([ch, l]) => accordeon("lx-" + ch, esc(NOMS[ch]), pl(l.length, "terme"), `<dl class="lex">${l.map(entree).join("")}</dl>`, { ch, cl: "lx-ch", ouvert: !!f || (tc && tc.ch === ch) })).join("")}</div>`;
  const b = z.querySelector('[data-act="acc-tout"]');
  if (b) b.textContent = libTout($("v-lexique"));
}

/* ---------- séries (questions, cartes, par cœur, examen) ---------- */
const itemQ = (q) => ({ k: "q", q, ordre: shuf(q.o.map((_, i) => i)), sel: [], fini: false });
function lancer(v, items, o) {
  if (!items.length) { toast("Aucune question dans cette sélection"); return; }
  SER[v] = Object.assign({ items, i: 0, res: [], debut: Date.now() }, o || {});
  if (SER[v].exam) { SER[v].fin = Date.now() + items.length * 60000; chronoExam(); }
  if (vue !== v) location.hash = "#" + v; else { afficher(); scrollTo({ top: 0 }); }
}
const hote = () => $("v-" + vue);
function rendreSerie(h) {
  const s = SER[vue];
  if (s.bilan) { h.innerHTML = s.exam ? bilanExam(s) : bilanSerie(s); lierTout(h); return; }
  const it = s.items[s.i], n = s.items.length;
  const tete = `<div class="serie-tete"><p>${it.k === "f" ? "Carte" : it.k === "p" ? "Par cœur" : "Question"} ${s.i + 1} / ${n}</p>${s.exam ? `<span class="chrono" id="chrono" role="timer"></span>` : ""}<button class="lienbtn" type="button" data-act="quitter" style="padding:8px 0">${s.exam ? "Abandonner" : "Quitter"}</button></div>${meter((100 * s.i) / n)}`;
  h.innerHTML = `<div class="serie-c">${tete}${it.k === "q" ? corpsQ(it, s) : it.k === "f" ? corpsF(it) : corpsP(it)}</div>`;
  if (it.k !== "f" || it.tourne) lierTout(h);
  if (it.k === "f" && it.tourne && it.sauf) h.querySelectorAll(`.defx[data-def="${it.sauf}"]`).forEach((a) => a.replaceWith(a.textContent));
  if (s.exam) majChrono();
}
const lettre = (i) => "ABCDEFGH"[i];
const juste = (it) => it.q.o.every((o, k) => !!o[1] === it.sel.includes(k));
/** Marquer, revoir le cours, signaler : barre commune à tous les modules (compte.js). fini : question corrigée. */
const outilsQ = (q, fini) => { const C = window.Compte; return C && C.outilsQuestion ? C.outilsQuestion(ID, q.id, { ch: q.ch, t: q.q, corrigee: !!fini }) : ""; };
function corpsQ(it, s) {
  const q = it.q, fini = it.fini && !s.exam;
  const opts = it.ordre.map((k, i) => {
    const [t, bonne, pq] = q.o[k], coche = it.sel.includes(k);
    const cl = fini ? (bonne && coche ? " juste" : bonne ? " manque" : coche ? " fausse" : " terne") : "";
    const et = fini ? (bonne ? (coche ? "juste" : "à cocher") : coche ? "faux" : "") : "";
    return `<button class="opt${cl}" type="button" data-act="opt" data-k="${k}" aria-pressed="${coche}"${fini ? " disabled" : ""}><span class="k">${lettre(i)}</span><span>${esc(t)}${et ? ` <span class="et">(${et})</span>` : ""}${fini && pq ? `<span class="pq" data-lex>${esc(pq)}</span>` : ""}</span></button>`;
  }).join("");
  const ok = fini && juste(it);
  const fb = fini ? `<div class="fb ${ok ? "bien" : "mal"}" aria-live="polite"><b>${ok ? "Juste" : "Faux"}</b>${q.cas ? `<p class="hc-lab">Réponse à savoir</p><div data-lex>${listeRep(q.cas.qs[0].tr)}</div>` : ""}${q.e ? `<p data-lex>${esc(q.e)}</p>` : ""}${q.m ? `<p class="mn">Mnémo : ${esc(q.m)}</p>` : ""}</div>` : "";
  const nav = s.exam ? `<div class="exam-n" aria-label="Questions">${s.items.map((x, i) => `<button type="button" data-act="ex-i" data-n="${i}" class="${x.sel.length ? "fait" : ""}${i === s.i ? " cour" : ""}" aria-label="Question ${i + 1}">${i + 1}</button>`).join("")}</div>` : "";
  const pied = s.exam
    ? `<div class="pied-s"><button class="btn" type="button" data-act="ex-prec"${s.i ? "" : " disabled"}>Précédente</button>${s.i + 1 < s.items.length ? `<button class="btn btn-primary" type="button" data-act="ex-suiv">Suivante</button>` : `<button class="btn btn-primary" type="button" data-act="ex-fin">Terminer</button>`}</div>${s.confirme ? `<div class="tip" role="alert"><p>${s.confirme}</p><div class="btns" style="margin:0"><button class="btn btn-primary" type="button" data-act="ex-fin2">Terminer maintenant</button><button class="btn" type="button" data-act="ex-continuer">Continuer</button></div></div>` : ""}${nav}${s.i + 1 < s.items.length ? `<button class="lienbtn" type="button" data-act="ex-fin">Terminer l'examen</button>` : ""}`
    : `<div class="pied-s">${fini ? `<button class="btn btn-primary" type="button" data-act="suivant">${s.i + 1 < s.items.length ? "Suivante" : "Voir le bilan"}</button>` : q.multi ? `<button class="btn btn-primary" type="button" data-act="valider"${it.sel.length ? "" : " disabled"}>Valider</button>` : ""}</div>`;
  return `<p class="etiq"><b>${q.cas ? (q.cas.f ? "Annale" : "Question possible") : "Cours"}</b><span>${esc(NOMS[q.ch])}</span></p><h2 class="qtxt">${esc(q.q)}</h2>${q.cas ? photo(q.cas) : ""}<p class="consigne">${q.multi ? "Une ou plusieurs réponses exactes." : "Une seule réponse exacte."}</p><div class="opts">${opts}</div>${fb}${outilsQ(q, fini)}${pied}`;
}
function corpsF(it) {
  const aide = it.tourne && it.sauf && AIDES[it.sauf] ? `<button class="btn" type="button" data-def="${it.sauf}" style="margin-top:10px">Expliquer autrement</button>` : "";
  return it.tourne ? `<div class="carte-d retournee${it.bloc ? " longue" : ""}"><span class="ctag">${esc(it.tag)}</span><div class="cq">${it.recto}</div><div class="ca">${it.verso}</div></div>${aide}${piedJuge()}`
    : `<button class="carte-d" type="button" data-act="tourner"><span class="ctag">${esc(it.tag)}</span><span class="cq">${it.recto}</span><span class="chint">Appuyer pour voir la réponse</span></button>`;
}
const piedJuge = () => `<div class="pied-s"><div class="juge3"><button class="btn j0" type="button" data-act="juge" data-n="0">À revoir</button><button class="btn" type="button" data-act="juge" data-n="1">Difficile</button><button class="btn j2" type="button" data-act="juge" data-n="2">Su</button></div></div>`;
function validerQ(it) {
  if (it.fini) return;
  it.fini = true;
  const ok = juste(it), s = SER[vue];
  s.res[s.i] = ok;
  try { if (window.Compte) window.Compte.noterReponse(ID, it.q.id, ok, { ch: it.q.ch, t: it.q.q }); } catch (e) {}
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
  const pc = s.items.filter((x) => x.k === "p");
  if (pc.length) {
    const l = [...new Set(pc.map((x) => x.cas))], rev = l.filter((c) => !su(cleCas(c)));
    return `<div class="serie-c qend"><h2>Séance terminée</h2><p class="big">${l.length - rev.length}<small> / ${l.length} sues</small></p><ul class="hc-av">${l.map((c) => { const [cl, nom] = ETATS(cleCas(c)); return `<li style="${teinte(c.ch)}"><a href="#annales/${c.id}" data-act="quitter"><span class="acc-d" aria-hidden="true"></span><span class="hc-av-t"><b>${esc(c.t)}</b><small><span class="hc-et ${cl}">${nom}</span></small></span>${etapesPts(c)}${ico("d", "chev")}</a></li>`; }).join("")}</ul>
      <div class="btns">${rev.length ? `<button class="btn btn-primary" type="button" data-act="pc-encore">Reprendre ${pl(rev.length, "question")}</button>` : `<button class="btn btn-primary" type="button" data-act="pc-go">Séance suivante</button>`}<button class="btn" type="button" data-act="quitter">Retour</button></div></div>`;
  }
  const qs = s.items.map((x, i) => [x, s.res[i]]).filter(([x]) => x.k === "q"), ok = qs.filter(([, r]) => r === true).length;
  const cartes = s.items.length - qs.length, rev = s.items.filter((x, i) => x.k !== "q" && s.res[i] === 0).length;
  const faux = qs.filter(([, r]) => r !== true);
  return `<div class="serie-c qend"><h2>Série terminée</h2>${qs.length ? `<p class="big">${ok}<small> / ${qs.length}</small></p>` : ""}${cartes ? `<p>${pl(cartes, "carte")} vue${cartes > 1 ? "s" : ""}, dont ${rev} à revoir.</p>` : ""}
    <div class="btns">${faux.length ? `<button class="btn btn-primary" type="button" data-act="refaire">Refaire ${pl(faux.length, "question manquée", "questions manquées")}</button>` : ""}<button class="btn${faux.length ? "" : " btn-primary"}" type="button" data-act="quitter">Retour</button></div>
    ${faux.length ? `<h3 class="groupe-t">À reprendre</h3>${faux.map(([x]) => corrige(x, false)).join("")}` : ""}</div>`;
}
const corrige = (it, ok) => { const q = it.q; return `<details class="corrige ${ok ? "ok" : "ko"}"><summary><b>${ok ? "Juste" : "Faux"}</b><span>${esc(q.q)}</span></summary><ul data-lex>${q.o.map((o, k) => { const c = it.sel.includes(k); return `<li>${o[1] ? "<b>" : ""}${esc(o[0])}${o[1] ? "</b> (exacte)" : c ? " (cochée, fausse)" : ""}${!o[1] && c && o[2] ? " : " + esc(o[2]) : ""}</li>`; }).join("")}</ul>${q.cas ? `<div data-lex>${listeRep(q.cas.qs[0].tr)}</div>` : ""}${q.e ? `<p data-lex>${esc(q.e)}</p>` : ""}${q.m ? `<p class="sub">Mnémo : ${esc(q.m)}</p>` : ""}${outilsQ(q, true)}</details>`; };

/* examen blanc (QCM) */
let tExam = 0;
function chronoExam() { clearInterval(tExam); tExam = setInterval(() => { const s = SER.qcm; if (!s || !s.exam || s.bilan) { clearInterval(tExam); return; } if (Date.now() >= s.fin) terminerExam(); else majChrono(); }, 1000); }
function majChrono() { const s = SER.qcm, c = $("chrono"); if (!s || !c) return; const r = Math.max(0, Math.round((s.fin - Date.now()) / 1000)); c.textContent = Math.floor(r / 60) + ":" + String(r % 60).padStart(2, "0"); c.classList.toggle("fin", r < 60); }
function composerExam(n) { // deux tiers d'annales
  const cas = shuf(QS.filter((q) => vu(q.ch) && q.cas && q.cas.f)), cours = shuf(QS.filter((q) => vu(q.ch) && (!q.cas || !q.cas.f)));
  const nc = Math.min(cas.length, Math.round((n * 2) / 3));
  return shuf([...cas.slice(0, nc), ...cours.slice(0, n - nc)]).map(itemQ);
}
function terminerExam() {
  const s = SER.qcm;
  if (!s || s.bilan) return;
  clearInterval(tExam);
  s.items.forEach((it, i) => { it.fini = true; s.res[i] = juste(it); try { if (window.Compte) window.Compte.noterReponse(ID, it.q.id, s.res[i], { ch: it.q.ch, t: it.q.q }); } catch (e) {} });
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
  const l = Object.entries(parCh).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]), min = Math.max(1, Math.round((s.dure || 0) / 60000));
  return `<div class="serie-c qend"><h2>Examen blanc</h2><p class="big">${fmt((20 * ok) / n)}<small> / 20</small></p><p>${pl(ok, "question juste", "questions justes")} sur ${n}, en ${pl(min, "minute")}. Sans réponse : ${s.items.filter((x) => !x.sel.length).length}.</p>
    <div class="btns">${ok < n ? `<button class="btn btn-primary" type="button" data-act="refaire">Refaire les questions manquées</button>` : ""}<button class="btn" type="button" data-act="quitter">Retour</button></div>
    <h3 class="groupe-t">Par chapitre</h3><div class="bilan-l">${l.map(([ch, [a, b]]) => `<div><a href="#fiches/${ch}">${esc(NOMS[ch])}</a>${meter((100 * a) / b)}<b>${a}/${b}</b></div>`).join("")}</div>
    <h3 class="groupe-t">Correction</h3>${s.items.map((it, i) => corrige(it, s.res[i])).join("")}</div>`;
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
  else if (act === "cache") { const x = document.createElement("b"); x.className = "hc-leve"; x.textContent = b.textContent; b.replaceWith(x); }
  else if (act === "bloc") {
    const id = b.dataset.b;
    if (!id) return;
    const i = S.b.indexOf(id);
    if (i >= 0) S.b.splice(i, 1); else S.b.push(id);
    save();
    if (LECT) majLecture();
    majProgLaterale();
    activite();
  }
  else if (act === "lect-prec" && LECT) montrer(LECT.i - 1, { sens: -1, defiler: true, annoncer: true });
  else if (act === "lect-suiv" && LECT) montrer(LECT.i + 1, { sens: 1, defiler: true, annoncer: true });
  else if (act === "lect-aller" && LECT) { const k = +b.dataset.i; montrer(k, { sens: k > LECT.i ? 1 : -1, defiler: true, annoncer: true }); }
  else if (act === "lect-ch-suiv") location.hash = b.dataset.v ? "#fiches/" + b.dataset.v : "#fiches";
  else if (act === "verif-ch") lancer("qcm", shuf(QS.filter((q) => q.ch === b.dataset.ch)).slice(0, 10).map(itemQ));
  else if (act === "pc-ch") seancePC(H.cas.filter((c) => c.ch === b.dataset.ch).sort((x, y) => rangPC(x) - rangPC(y)).slice(0, 5));
  else if (act === "rs-voir") { const x = document.createElement("span"); x.dataset.lex = ""; x.textContent = CAS[b.dataset.r].qs[0].rc; const z = b.parentElement; b.replaceWith(x); lierTout(z); }
  else if (act === "cit-voir") { const c = H.citations.find((x) => x.id === b.dataset.c), x = document.createElement("p"); x.className = "hc-ci-r"; x.innerHTML = `<b>${esc(auteur(c))}</b><span>${esc(c.i)}</span>`; b.replaceWith(x); }
  else if (act === "pers-aller") { e.preventDefault(); const x = $("pe-" + b.dataset.id); if (x) { x.scrollIntoView({ block: "center", behavior: doux() }); x.classList.remove("vise"); void x.offsetWidth; x.classList.add("vise"); } }
  else if (act === "acc-tout") { const v = b.closest(".dview"), l = [...v.querySelectorAll("details.acc-i")], ouvrir = !l.every((x) => x.open); l.forEach((x) => { x.open = ouvrir; }); b.textContent = libTout(v); }
  else if (act === "effacer") { const z = document.createElement("div"); z.className = "tip"; z.setAttribute("role", "alert"); z.innerHTML = `<p>Effacer les blocs acquis, les annales apprises, les cartes, les sujets blancs et les examens blancs de ce module ? Les réponses aux QCM restent dans « À revoir » et « Mes erreurs ».</p><div class="btns" style="margin:0"><button class="btn btn-danger" type="button" data-act="effacer2">Effacer</button><button class="btn" type="button" data-act="annuler">Annuler</button></div>`; b.replaceWith(z); z.querySelector("button").focus(); }
  else if (act === "effacer2") { S.b = []; S.f = {}; S.a = {}; S.qbest = S.qn = null; S.ex = []; S.cc = []; save(); rafraichir(); toast("Progression effacée"); }
  else if (act === "annuler") rafraichir();
  /* annales */
  else if (act === "an-mode") { CFG.mode = b.dataset.v; const x = "#annales" + (CFG.mode === "reponses" ? "" : "/" + CFG.mode); history.replaceState(null, "", x); rafraichir(); }
  else if (act === "pc-quoi") { PC.quoi = b.dataset.v; rafraichir(); }
  else if (act === "pc-n") { PC.n = +b.dataset.v; rafraichir(); }
  else if (act === "pc-go") seancePC(choixPC().slice(0, PC.n));
  else if (act === "pc-un") { const c = CAS[b.dataset.id]; lancer("annales", [1, 2, 3].filter((x) => x > (niveau(c) === 3 ? 2 : niveau(c))).map((x) => itemP(c, x))); }
  else if (act === "pc-encore") { const l = [...new Set(s.items.map((x) => x.cas))].filter((c) => !su(cleCas(c))); seancePC(l); }
  else if (act === "pc-lu") { s.items[s.i].lu = true; rendreSerie(hote()); scrollTo({ top: 0 }); }
  else if (act === "pc-mot") poserMot(b, e.detail === 0);
  else if (act === "pc-verif") verifierEcrit(s.items[s.i]);
  else if (act === "juge-cas") {
    const z = b.closest("[data-cas]"), c = CAS[z.dataset.cas];
    juger(cleCas(c), +b.dataset.n);
    if (+b.dataset.n === 2) avancer(c, 3);
    z.innerHTML = boutonsJuge(cleCas(c));
    const a = $("cas-" + c.id);
    if (a) a.querySelector("summary small").innerHTML = sousCas(c);
    const t = document.querySelector("#v-annales .fhead p"), l = annalesVues();
    if (t) t.textContent = l.filter((x) => su(cleCas(x))).length + " / " + l.length + " questions sues par cœur";
    majProgLaterale(); activite();
    const f = z.querySelector(`[data-n="${b.dataset.n}"]`); if (f) f.focus({ preventScroll: true });
  }
  else if (act === "sj-quoi") { SJ.quoi = b.dataset.v; rafraichir(); }
  else if (act === "sj-n") { SJ.n = +b.dataset.v; rafraichir(); }
  else if (act === "sj-go") lancerSujet();
  else if (act.startsWith("sj-")) actionSujet(act, b);
  /* frise */
  else if (act === "fr-cache") { FR.cache = b.dataset.v; rafraichir(); }
  else if (act === "fr-cartes") { KCFG.paquet = "dates"; KCFG.ch = ""; KCFG.rev = false; KCFG.tout = FR.quoi === "tout"; SER.cartes = null; location.hash = "#cartes"; }
  else if (act === "k-dir") { KCFG.paquet = b.dataset.v; KCFG.ch = ""; KCFG.rev = false; SER.cartes = null; location.hash = "#cartes"; }
  /* QCM et cartes */
  else if (act === "q-cfg") { const v = b.dataset.v; QCFG[b.dataset.k] = /^\d+$/.test(v) ? +v : v; rafraichir(); }
  else if (act === "q-ch") { const v = b.dataset.v; if (!v) QCFG.chs.clear(); else if (QCFG.chs.has(v)) QCFG.chs.delete(v); else QCFG.chs.add(v); choixOuvert = true; rafraichir(); const x = hote().querySelector(`[data-act="q-ch"][data-v="${v}"]`); if (x) x.focus({ preventScroll: true }); }
  else if (act === "q-go") { const r = reponses(), o = (q) => (r[q.id] ? (r[q.id].j ? 2 : 0) : 1) * 10 - (q.cas ? q.cas.f : 0); lancer("qcm", shuf(qFiltres()).sort((x, y) => o(x) - o(y)).slice(0, QCFG.n).map(itemQ)); }
  else if (act === "erreurs") { const r = reponses(); lancer("qcm", shuf(QS.filter((q) => vu(q.ch) && r[q.id] && !r[q.id].j)).map(itemQ)); }
  else if (act === "ex-go") lancer("qcm", composerExam(QCFG.exn), { exam: true });
  else if (act === "k-paquet") { KCFG.paquet = b.dataset.v; KCFG.ch = ""; if (arg.length) { history.replaceState(null, "", "#cartes"); arg = []; } rafraichir(); }
  else if (act === "k-sens") { KCFG.sens = b.dataset.v; rafraichir(); }
  else if (act === "k-go") lancer("cartes", shuf(cartesDe()));
  else if (act === "k-go20") { const o = (c) => (aRevoir(c.key) ? 0 : !S.f[c.key] ? 1 : su(c.key) ? 3 : 2); lancer("cartes", shuf(cartesDe()).sort((x, y) => o(x) - o(y)).slice(0, 20)); }
  else if (!s) return;
  else if (act === "quitter") { SER[vue] = null; if (s.exam) clearInterval(tExam); if (b.tagName !== "A" || b.getAttribute("href") === location.hash) { afficher(); scrollTo({ top: 0 }); } }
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
  else if (act === "tourner") { const it = s.items[s.i]; if (!it.tourne) { it.tourne = true; rendreSerie(hote()); } }
  else if (act === "comparer") { const it = s.items[s.i]; it.txt = $("rap").value; it.ouvert = true; rendreSerie(hote()); hote().querySelector(".fb").scrollIntoView({ block: "nearest", behavior: doux() }); }
  else if (act === "juge") {
    const it = s.items[s.i], n = +b.dataset.n;
    juger(it.key, n);
    if (it.k === "p" && n === 2) avancer(it.cas, 3);
    s.res[s.i] = n;
    if (n === 0 && !it.deuxieme && s.items.length < 80) s.items.push(it.k === "p" ? Object.assign(itemP(it.cas, 3), { deuxieme: true }) : Object.assign({}, it, { tourne: false, deuxieme: true }));
    suivant();
  }
  else if (act === "refaire") { const l = s.items.filter((x, i) => x.k === "q" && s.res[i] !== true).map((x) => itemQ(x.q)); SER[vue] = null; lancer(vue, l); }
  else if (act === "ex-i") { s.i = +b.dataset.n; s.confirme = ""; rendreSerie(hote()); }
  else if (act === "ex-prec") { s.i = Math.max(0, s.i - 1); s.confirme = ""; rendreSerie(hote()); scrollTo({ top: 0 }); }
  else if (act === "ex-suiv") { s.i = Math.min(s.items.length - 1, s.i + 1); s.confirme = ""; rendreSerie(hote()); scrollTo({ top: 0 }); }
  else if (act === "ex-fin") { const v = s.items.filter((x) => !x.sel.length).length; if (!v) { terminerExam(); return; } s.confirme = `${pl(v, "question")} sans réponse. Terminer l'examen ?`; rendreSerie(hote()); hote().querySelector("[role=alert]").scrollIntoView({ block: "nearest", behavior: doux() }); }
  else if (act === "ex-fin2") terminerExam();
  else if (act === "ex-continuer") { s.confirme = ""; rendreSerie(hote()); }
});
function actionSujet(act, b) {
  const s = SER.annales;
  if (!s || !s.cc) return;
  const h = hote(), alerte = () => { const a = h.querySelector("[role=alert]"); if (a) a.scrollIntoView({ block: "center", behavior: doux() }); };
  if (act === "sj-quitter") { SER.annales = null; afficher(); scrollTo({ top: 0 }); }
  else if (act === "sj-revoir") { const l = s.l.filter((c) => partSujet(s, c) < 0.7); SER.annales = null; seancePC(l.length ? l.slice(0, 5) : s.l.slice(0, 5)); }
  else if (act === "sj-acc") { s.acc[b.dataset.id] = !s.acc[b.dataset.id]; const y = scrollY; rendreSujet(h); scrollTo({ top: y }); }
  else if (s.bilan) return;
  else if (act === "sj-fin") { garderSujet(); const v = s.l.filter((c) => !(s.rep[c.id] || "").trim()).length; if (!v) { terminerSujet(); return; } s.alerte = pl(v, "question") + " sans réponse."; rendreSujet(h); alerte(); }
  else if (act === "sj-fin2") terminerSujet();
  else if (act === "sj-abandon") { garderSujet(); if (!Object.values(s.rep).some((x) => String(x).trim())) { clearInterval(tSujet); SER.annales = null; afficher(); scrollTo({ top: 0 }); return; } s.alerte = "abandon"; rendreSujet(h); alerte(); }
  else if (act === "sj-abandon2") { clearInterval(tSujet); SER.annales = null; afficher(); scrollTo({ top: 0 }); }
  else if (act === "sj-continuer") { garderSujet(); const y = scrollY; s.alerte = ""; rendreSujet(h); scrollTo({ top: y }); }
}
document.addEventListener("input", (e) => {
  const x = e.target, s = SER.annales;
  if (!x.dataset || !s) return;
  if (x.dataset.sj && s.cc && !s.bilan) s.rep[x.dataset.sj] = x.value;
  else if (x.dataset.pc && s.items) { const it = s.items[s.i]; if (it && it.rep) it.rep[x.dataset.pc] = x.value; }
  else if (x.id === "rap" && s.items) s.items[s.i].txt = x.value;
});
document.addEventListener("change", (e) => {
  const x = e.target, a = x.dataset && x.dataset.chg;
  if (!a) return;
  if (a === "an-ch") { CFG.ch = x.value; if (arg.length) history.replaceState(null, "", "#annales"); arg = []; }
  else if (a === "an-rev") { CFG.rev = x.checked; if (arg.length) history.replaceState(null, "", "#annales"); arg = []; }
  else if (a === "sj-chrono") SJ.chrono = x.checked;
  else if (a === "fr-tout") FR.quoi = x.checked ? "tout" : "k";
  else if (a === "auteurs") auteurs = !x.checked;
  else if (a === "k-ch") KCFG.ch = x.value;
  else if (a === "k-rev") KCFG.rev = x.checked;
  else if (a === "k-tout") KCFG.tout = x.checked;
  else if (a === "rs-masque") rsMasque = x.checked;
  else return;
  rafraichir();
  const y = hote().querySelector(`[data-chg="${a}"]`);
  if (y) y.focus({ preventScroll: true });
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { fermerDef(true); return; }
  const x = document.activeElement, s = SER[vue];
  /* étape 2 : Entrée passe au mot suivant, puis à « Vérifier » */
  if (e.key === "Enter" && x && x.dataset && x.dataset.pc) { e.preventDefault(); const l = [...document.querySelectorAll("#v-annales [data-pc]")], i = l.indexOf(x); if (l[i + 1]) l[i + 1].focus(); else { x.blur(); const v = document.querySelector('[data-act="pc-verif"]'); if (v) v.focus(); } return; }
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(x && x.tagName)) return;
  if (!s || s.bilan || s.cc) return;
  const it = s.items[s.i], clic = (q) => { const b = hote().querySelector(q); if (b) { b.click(); e.preventDefault(); } };
  if (it.k === "q") {
    const i = /^[1-8]$/.test(e.key) ? +e.key - 1 : /^[a-h]$/i.test(e.key) ? e.key.toLowerCase().charCodeAt(0) - 97 : -1;
    if (i >= 0 && i < it.ordre.length && !it.fini) { const b = hote().querySelectorAll(".opt")[i]; if (b) { b.click(); e.preventDefault(); } }
    else if (e.key === "Enter" && x.tagName !== "BUTTON" && x.tagName !== "A") clic('[data-act="suivant"], [data-act="valider"]:not(:disabled), [data-act="ex-suiv"]');
  } else if (it.k === "f") {
    if (!it.tourne && (e.key === " " || e.key === "Enter")) clic('[data-act="tourner"]');
    else if (it.tourne && /^[1-3]$/.test(e.key)) clic(`[data-act="juge"][data-n="${+e.key - 1}"]`);
  } else if (it.k === "p") {
    if (it.e === 3 && it.ouvert && /^[1-3]$/.test(e.key)) clic(`[data-act="juge"][data-n="${+e.key - 1}"]`);
    else if (it.e === 1 && it.lu && !it.fini && /^[1-9]$/.test(e.key)) { const b = hote().querySelectorAll(".hc-mot:not(:disabled)")[+e.key - 1]; if (b) b.click(); }
    else if (e.key === "Enter" && x.tagName !== "BUTTON" && x.tagName !== "A") clic('[data-act="pc-lu"], [data-act="suivant"]');
  }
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
