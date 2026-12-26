/* Anatomie musculo-squelettique (P2, S1) : moteur de la page (résumé, fiches, annales, QCM, jeux, cartes, lexique).
   Copie adaptée du moteur de la physiologie endocrinienne (outils/physio-endoc/app.js) : même état, mêmes séries. Propre au module : sujets
   blancs à la disposition de janvier 2027 (rédaction, QCM de 15 propositions à points négatifs, schéma à légender), copie gardée sur
   l'appareil, notes ajustables au curseur, version à imprimer ; cartes de muscles ; widget de pronosupination.
   Données : donnees.js (chapitres, propositions, QCM), muscles.js, annales.js (H.cas, H.sujets, H.questions), lexique.js (et H.aides),
   schemas.js (planches et schémas en étapes), fiches.js ; jeux.js (window.creerJeux : onglet Jeux). Crédits : À propos ▸ Contenus seulement.
   État sur l'appareil (localStorage « anat-msq », champ t), synchronisé avec le compte par Compte.enregistrerModule : b blocs acquis,
   f cartes (répétition espacée), qbest/qn meilleure série, cc copies de sujet blanc { id, d, s, m }, j jeux { b, p, n, d }.
   Chaque QCM corrigé passe par Compte.noterReponse : « À revoir », « Mes erreurs », maîtrise par chapitre. */
(function () {
"use strict";
const H = window.ANATMSQ, ID = H.id;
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
const INSEC = /(?<=\S|^) (?=[?!;:»])/g; // aussi au début d'un nœud de texte : « <b>mot</b> : suite »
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
const S = { t: 0, b: [], f: {}, qbest: null, qn: null, cc: [], j: {} };
function lireEtat() {
  try {
    const r = JSON.parse(localStorage.getItem(ID) || "null") || {}; // rien (remise à zéro faite sur un autre appareil) : état vide
    if (typeof r !== "object") return;
    S.t = Number(r.t) || 0;
    S.b = Array.isArray(r.b) ? [...new Set(r.b.filter((x) => typeof x === "string"))] : [];
    S.f = {};
    if (r.f && typeof r.f === "object") for (const [k, v] of Object.entries(r.f)) if (v && typeof v === "object" && /^\d{4}-\d{2}-\d{2}$/.test(v.d)) S.f[k] = { b: Math.max(0, Math.min(5, v.b | 0)), d: v.d };
    S.qbest = Number.isFinite(r.qbest) ? r.qbest : null;
    S.qn = Number.isFinite(r.qn) ? r.qn : null;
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
  if (n === 2 && e.b >= 2 && e.d > jour()) return; // déjà sue et revue avant l'échéance : la prochaine révision ne s'éloigne pas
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
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  imprimer: '<path d="M7 9V4h10v5"/><path d="M7 17H5.5A1.5 1.5 0 0 1 4 15.5v-5A1.5 1.5 0 0 1 5.5 9h13a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H17"/><path d="M7 14h10v6H7z"/>',
  tirage: '<path d="M4 7h3.5c5 0 5 10 10 10H20M4 17h3.5c1.6 0 2.7-1 3.6-2.4M13.9 9.4C14.8 8 15.9 7 17.5 7H20"/><path d="M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/>',
  stylo: '<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19z"/><path d="M13.5 7l3.5 3.5"/>',
  qcm: '<rect x="3" y="3.5" width="7" height="7" rx="1.5"/><rect x="3" y="13.5" width="7" height="7" rx="1.5"/><path d="M13.5 7h7.5M13.5 17h7.5M4.8 7l1.5 1.5 2.4-3"/>',
  chiffres: '<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
  sujet: '<path d="M9 4h6v3H9z"/><path d="M15 5.5h2A1.5 1.5 0 0 1 18.5 7v12a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V7A1.5 1.5 0 0 1 7 5.5h2"/><path d="M9 12l2 2 4-4"/>',
  cible: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  aide: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .9-1 1.6v.3M12 17h.01"/>',
};
const ico = (k, cl) => `<svg class="ico${cl ? " " + cl : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
/* une couleur par partie du cours (H.parties) : bras et coude, avant-bras, main, nerfs et vaisseaux, rachis et thorax, épaule */
const PARTIE = Object.fromEntries(H.parties.flatMap(([, , chs, l]) => chs.map((ch) => [ch, l])));
const teinte = (ch) => `--ch:var(--pe-${PARTIE[ch] || "b"})`;
/* chapitres visibles, rangés par partie : [[nom de la partie, lettre, chapitres]] */
const partiesVues = () => H.parties.map(([, nom, chs, l]) => [nom, l, chs.filter(vu)]).filter(([, , c]) => c.length);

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
const AIDES = H.aides || {}, CLE_AIDE = "anat-msq-aide";
const FACONS = [["def", "Définition"], ["simple", "Plus simple"], ["autre", "Autrement"], ["schema", "Schéma"], ["tout", "Tout"]];
let facon = "def", defId = null;
try { const f = localStorage.getItem(CLE_AIDE); if (FACONS.some(([k]) => k === f)) facon = f; } catch (e) {}
const schemaDe = (id) => { const a = AIDES[id]; return a && a.f && H.schemas[a.f] ? a.f : ""; };
/* seulement les façons remplies pour ce terme ; « Tout » dès qu'il y en a deux en plus de la définition */
function faconsDe(id) {
  const a = AIDES[id];
  if (!a) return [];
  const l = FACONS.filter(([k]) => ({ def: true, simple: a.s, autre: a.a, schema: schemaDe(id) })[k]);
  return l.length > 2 ? [...l, FACONS[4]] : l;
}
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

/* ---------- schémas des fiches ----------
   Planche : image sous licence libre, traits et cases numérotées (schemas.js), légende en liste dessous. Toucher une ligne de la
   légende ou une case met les deux en valeur ; « Masquer les légendes » cache les noms pour s'interroger (toucher une ligne la révèle). */
function figure(id, o) {
  const s = H.schemas[id];
  if (!s) return "";
  o = o || {};
  if (s.pas) return `<div class="etp bgrid" data-sch="${id}" data-pas="1"><figure class="fig">${s.svg}<figcaption>${esc(s.l)}</figcaption></figure><div>
    <ol class="etp-t" aria-label="Étapes">${s.pas.map((p, i) => `<li><button type="button" data-act="pas" data-n="${i + 1}"${i ? "" : ' aria-current="step"'} aria-label="Étape ${i + 1} : ${esc(p[0])}">${i + 1}</button></li>`).join("")}</ol>
    <div class="etp-d" aria-live="polite"><h4>${esc(s.pas[0][0])}</h4><p data-lex>${s.pas[0][1]}</p></div>
    <div class="etp-b"><button class="btn" type="button" data-act="pas-moins" disabled>Précédent</button><button class="btn btn-primary" type="button" data-act="pas-plus">Suivant</button></div></div></div>`;
  const p = H.planches[s.planche];
  if (!p) return `<figure class="fig">${s.svg}<figcaption>${esc(s.l)}</figcaption></figure>`;
  const rang = H.ordrePlanche(p.id), num = (i) => (p.sym ? p.sym[i] : String(rang.indexOf(i) + 1));
  const masque = !!o.masque;
  const outils = o.bulle ? "" : `<div class="pl-outils"><button class="btn btn-sm" type="button" data-act="pl-masque" aria-pressed="${masque}">${masque ? "Afficher les légendes" : "Masquer les légendes"}</button><a class="btn btn-sm" href="#jeux/pl/${p.id}">S'entraîner sur ce schéma</a></div>`;
  return `<figure class="fig pl-fig${masque ? " masque" : ""}" data-pl="${p.id}">${s.svg}${outils}<ol class="pl-leg${p.sym ? " sym" : ""}" aria-label="Légende">${rang.map((i) => `<li><button type="button" class="pl-li" data-act="pl-li" data-i="${i}" aria-pressed="false"><span class="pl-n">${esc(num(i))}</span><span class="pl-nom">${esc(p.cibles[i].n)}</span></button></li>`).join("")}</ol><figcaption>${esc(s.l)}</figcaption></figure>`;
}
/* une ligne de la légende et sa case, mises en valeur ensemble (et la ligne révélée si les légendes sont masquées) */
function surligner(fig, i) {
  fig.querySelectorAll(".pl-svg .on").forEach((x) => x.classList.remove("on"));
  fig.querySelectorAll(`.pl-svg [data-i="${i}"]`).forEach((x) => x.classList.add("on"));
  fig.querySelectorAll(".pl-li").forEach((b) => { const oui = +b.dataset.i === i; b.setAttribute("aria-pressed", String(oui)); if (oui) b.parentElement.classList.add("vu"); });
}
const animOk = () => document.documentElement.dataset.anim !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- schémas en étapes ---------- */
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

/* ---------- widget des fiches (b.w) : pronosupination ----------
   Avant-bras droit vu de devant, humérus fixe, en onze images calculées (img/prono.webp : bande de 11 images de 230 sur 521 px), de la
   supination à la pronation, 17° par image : radius en jaune, ulna en bleu. Curseur, clavier ou glissé horizontal sur l'image. */
const PRONO_N = 11;
const pronoEtat = (i) => {
  const a = 90 - 17 * i;
  return {
    t: i === 5 ? "Position de référence" : a > 0 ? "Supination" : "Pronation", a: i === 5 ? "0°" : "environ " + Math.abs(a) + "°",
    main: i <= 2 ? "Paume vers le haut, pouce en dehors" : i >= 8 ? "Paume vers le bas, pouce en dedans" : i === 5 ? "Paume en dedans, pouce en haut" : a > 0 ? "Paume en haut et en dedans" : "Paume en bas et en dedans",
    os: i <= 3 ? "Radius en dehors de l'ulna, diaphyses parallèles" : i <= 6 ? "Extrémité inférieure du radius en avant de la tête ulnaire" : "Diaphyses croisées, radius en avant de l'ulna",
  };
};
function wProno() {
  return `<div class="wid wpr sanslex" data-w="prono"><div class="wpr-g"><div class="wpr-v"><div class="wpr-i" role="img" aria-label="Avant-bras droit vu de devant : radius en jaune, ulna en bleu"></div></div>
    <div class="wpr-d"><p class="wpr-t" aria-live="polite"><b></b><span></span></p><dl class="wid-l un"><div><dt>Main (coude fléchi)</dt><dd data-p="main"></dd></div><div><dt>Os</dt><dd data-p="os"></dd></div></dl>
    <ul class="wpr-c"><li class="r">Radius, mobile</li><li class="u">Ulna, supposée fixe</li></ul></div></div>
    <label class="wpr-r"><span class="vh">Position de l'avant-bras</span><input type="range" min="0" max="${PRONO_N - 1}" step="1" value="0" data-prono></label>
    <div class="wpr-m"><button type="button" data-act="w-prono" data-v="0">Supination<small>supinateur, biceps</small></button><button type="button" data-act="w-prono" data-v="5">Référence</button><button type="button" data-act="w-prono" data-v="10">Pronation<small>carré et rond pronateurs</small></button></div></div>`;
}
function allerProno(w, i) {
  i = Math.max(0, Math.min(PRONO_N - 1, Math.round(i)));
  const e = pronoEtat(i), r = w.querySelector("[data-prono]");
  w.querySelector(".wpr-i").style.backgroundPositionX = (100 * i) / (PRONO_N - 1) + "%";
  if (+r.value !== i) r.value = i;
  r.style.setProperty("--p", (100 * i) / (PRONO_N - 1));
  r.setAttribute("aria-valuetext", e.t + ", " + e.a);
  w.querySelector(".wpr-t b").textContent = e.t;
  w.querySelector(".wpr-t span").textContent = e.a;
  for (const k of ["main", "os"]) w.querySelector(`[data-p="${k}"]`).textContent = e[k];
  w.querySelectorAll(".wpr-m button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.v === i)));
}
const WIDGETS = { prono: wProno };
const brancherWidgets = (h) => h.querySelectorAll(".wpr").forEach((w) => allerProno(w, 0));
document.addEventListener("input", (e) => { if (e.target.matches && e.target.matches("[data-prono]")) allerProno(e.target.closest(".wpr"), +e.target.value); });
/* glissé sur l'image : une image du mouvement tous les 14 px */
let glisse = null;
document.addEventListener("pointerdown", (e) => { const v = e.target.closest && e.target.closest(".wpr-v"); if (v) { const w = v.closest(".wpr"); glisse = { w, x: e.clientX, i: +w.querySelector("[data-prono]").value }; } });
document.addEventListener("pointermove", (e) => { if (glisse) allerProno(glisse.w, glisse.i + (e.clientX - glisse.x) / 14); });
for (const ev of ["pointerup", "pointercancel"]) document.addEventListener(ev, () => { glisse = null; });
function actionWidget(act, b) { if (act === "w-prono") allerProno(b.closest(".wpr"), +b.dataset.v); }

/* ---------- navigation ---------- */
const VUES = ["resume", "fiches", "annales", "qcm", "jeux", "cartes", "lexique"];
let vue = "", arg = [];
const SER = {}; // série ou copie en cours dans une vue (annales, qcm, cartes)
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
  document.title = ({ resume: "Anatomie MSQ · P2", fiches: "Fiches", annales: "Annales", qcm: "QCM", jeux: "Jeux", cartes: "Cartes", lexique: "Lexique" })[v] + (v === "resume" ? "" : " · Anatomie MSQ P2") + " · EOPour les nuls";
  const cible = (v === "lexique" && a[0] && $("lx-" + a[0])) || (v === "annales" && a[0] && CAS[a[0]] && !SER.annales && $("cas-" + a[0]));
  if (cible) cible.scrollIntoView({ block: "start" });
  else if (change || focus) scrollTo({ top: 0 });
  if (focus && !cible) $("vue").focus({ preventScroll: true });
}
const rafraichir = () => { const y = scrollY; afficher(); scrollTo({ top: y }); };
addEventListener("hashchange", () => afficher(true));

/* ---------- résumé ----------
   Deux parties (#resume : l'essentiel de chaque chapitre, H.essentiel ; #resume/annales : sujets des annales avec une réponse courte, rc, sinon r),
   chacune en accordéons par chapitre ou par thème ; « Masquer les réponses » pour s'interroger. */
let rsMasque = false;
const repCourte = (q) => q.rc || q.r;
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
/* entrée directe vers les sujets blancs : copie en cours, sinon disposition de l'examen */
function carteExamen() {
  const c = copieEnCours(), l = S.cc.filter((x) => complet(x.id));
  return `<a class="reprise rp-ex" href="#annales/cc"><span class="rp-ic">${ico("sujet")}</span><span class="rp-t"><small>${c ? "Copie en cours" : "Format de l'examen"}</small><b>${c ? esc(c.sj.t) : "Sujets blancs"}</b><span>${c ? "Reprendre où la copie s'est arrêtée" : (l.length ? `Meilleure note : ${fmt(Math.max(...l.map(sur20)))}/20` : "Rédaction, QCM, schéma à légender")}</span></span>${ico("d", "chev")}</a>`;
}
function vueResume() {
  const h = $("v-resume"), an = arg[0] === "annales";
  const ligne = (q, r, id) => `<div><dt>${esc(q)}</dt><dd>${rsMasque ? `<button class="voile" type="button" data-act="rs-voir" data-r="${esc(id)}">Voir la réponse</button>` : `<span data-lex>${esc(r)}</span>`}</dd></div>`;
  const lignes = (c) => c.qs.map((q, i) => ligne(q.d, repCourte(q), c.id + "-" + i));
  const nav = `<nav class="seg plein rs-seg" aria-label="Partie du résumé"><a href="#resume"${an ? "" : ' aria-current="page"'}>L'essentiel</a><a href="#resume/annales"${an ? ' aria-current="page"' : ""}>Sujets d'annales</a></nav>`;
  let corps;
  if (!an) {
    const n = chsVus().length;
    corps = barreAcc(`<p>${pl(n, "chapitre")}</p>`) + partiesVues().map(([nom, l, chs]) => `<h3 class="groupe-t partie-t p-${l}">${esc(nom)}</h3><div class="acc">${chs.map((ch) => accordeon("e-" + ch, esc(NOMS[ch]), pl(H.essentiel[ch].length, "point clé", "points clés"), `<ul class="rs-l" data-lex>${H.essentiel[ch].map((x) => `<li>${x}</li>`).join("")}</ul><a class="acc-lien" href="#fiches/${ch}">Lire les fiches du chapitre ${ico("d")}</a>`, { ch })).join("")}</div>`).join("")
      + `<button class="lienbtn" type="button" data-act="effacer">Effacer ma progression dans ce module</button>`;
  } else {
    const cas = H.cas.filter((c) => vu(c.ch) && tombe(c));
    const grp = Object.entries(H.themes).map(([t, nom]) => ["g-" + t, nom, cas.filter((c) => c.id[0] === t)]).filter((g) => g[2].length);
    corps = barreAcc(`<label class="inter"><input type="checkbox" data-chg="rs-masque"${rsMasque ? " checked" : ""}><span>Masquer les réponses</span></label>`)
      + `<div class="acc">${grp.map(([k, t, l]) => accordeon(k, esc(t), pl(l.length, "sujet d'annale", "sujets d'annales"), l.map((c) => `<h4 class="rs-su">${esc(titreCas(c))}${marques(c)}</h4><dl class="rs-qa">${lignes(c).join("")}</dl>`).join(""), { ch: l[0].ch })).join("")}</div>
      <p class="rs-pied"><a href="#annales/tableau">Énoncés complets et réponses détaillées</a></p>`;
  }
  h.innerHTML = `<div class="fhead"><h2>Résumé</h2><p>${an ? "Sujets des annales et réponses courtes" : "L'essentiel de chaque chapitre"}</p></div>${carteExamen()}${nav}${corps}`;
  const b = h.querySelector('[data-act="acc-tout"]');
  if (b) b.textContent = libTout(h);
  lierTout(h);
}
function reponseRs(id) { const [cid, i] = id.split("-"); return repCourte(CAS[cid].qs[+i]); }

/* ---------- fiches ---------- */
const NOTE = { memo: "Mnémo", piege: "Piège", verif: "À vérifier", corr: "Corrigé", hors: "Hors cours" };
const notes = (l) => (l && l.length ? `<div class="notes">${l.map(([k, t]) => `<p class="nt ${k}"><b>${NOTE[k]}</b><span>${t}</span></p>`).join("")}</div>` : "");
const PAGES = { annales: ["Tombé en annales", ""], memos: ["Moyens mnémotechniques", "memo"], pieges: ["Pièges", "piege"], corrections: ["Erreurs corrigées", "corr"], verifier: ["Points à vérifier", "verif"], chiffres: ["Chiffres à retenir", ""] };
/* nombre d'entrées d'une page de révision (sommaire des fiches) */
function nbPage(page) {
  const chs = chsVus(), bl = chs.flatMap((ch) => H.fiches[ch].blocs);
  if (page === "annales") return pl(bl.filter((b) => (b.an || []).some((id) => CAS[id] && tombe(CAS[id]))).length, "bloc lié", "blocs liés");
  if (page === "chiffres") return pl(H.chiffres.filter((c) => vu(c.ch)).length, "chiffre");
  const k = PAGES[page][1], n = bl.reduce((s, b) => s + (b.n || []).filter((x) => x[0] === k).length, 0);
  return ({ memos: pl(n, "mnémo"), pieges: pl(n, "piège"), corrections: pl(n, "correction"), verifier: pl(n, "point") })[page];
}
/* ---------- fiches ----------
   Sommaire (#fiches) : reprise de la lecture, chapitres avec leur avancement, pages de révision.
   Lecture (#fiches/<chapitre>[/<bloc> | /fin]) : un bloc à la fois (13/12/2026 : « le scroll infini sur tel je trouve pas ça top »),
   plan du chapitre, barre de progression par bloc, Précédent / Suivant (barre collée en bas, flèches du clavier, balayage sur téléphone),
   bilan en fin de chapitre ; sur ordinateur, plan des chapitres et des blocs dans la barre latérale (majPlanLateral). */
const CLE_LU = ID + "-lu", HORS = new Set(H.hors || []);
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
  brancherWidgets(h);
  majLecture();
}
function sommaire() {
  const chs = chsVus(), rp = reponses(), tot = chs.reduce((s, ch) => s + H.fiches[ch].blocs.length, 0), acq = chs.reduce((s, ch) => s + avancement(ch, rp).blocs, 0), r = dernierLu();
  const reprise = r ? `<a class="reprise" href="#fiches/${r.ch}/${r.b.id}" style="${teinte(r.ch)}"><span class="rp-ic">${ico("lire")}</span><span class="rp-t"><small>Reprendre la lecture</small><b>${esc(r.b.t)}</b><span>${esc(COURTS[r.ch])} · bloc ${r.i + 1} sur ${H.fiches[r.ch].blocs.length}</span></span>${ico("d", "chev")}</a>` : "";
  return `<div class="fhead"><h2>Fiches</h2><p>${acq} / ${pl(tot, "bloc acquis", "blocs acquis")}</p></div>${meter(tot ? (100 * acq) / tot : 0)}${reprise}
  ${partiesVues().map(([nom, l, cs]) => `<h3 class="liste-t partie-t p-${l}">${esc(nom)}</h3>
  <ol class="som-l">${cs.map((ch) => { const a = avancement(ch, rp), fini = a.blocs === a.nb; return `<li><a href="#fiches/${ch}" style="${teinte(ch)}"><span class="som-n${fini ? " fait" : ""}">${fini ? ico("ok") : chs.indexOf(ch) + 1}</span><span class="som-t"><b>${esc(NOMS[ch])}</b><small>${pl(a.nb, "bloc")}${a.blocs ? " · " + a.blocs + " acquis" : ""}</small><span class="som-m" aria-hidden="true"><i style="width:${Math.round((100 * a.blocs) / a.nb)}%"></i></span></span>${ico("d", "chev")}</a></li>`; }).join("")}</ol>`).join("")}
  <h3 class="liste-t">Pages de révision</h3>
  <ul class="som-l som-p">${Object.entries(PAGES).map(([k, [t]]) => `<li><a href="#fiches/${k}"><span class="som-ic">${ico(k)}</span><span class="som-t"><b>${t}</b><small>${nbPage(k)}</small></span>${ico("d", "chev")}</a></li>`).join("")}</ul>`;
}
function lecture(ch) {
  const f = H.fiches[ch], n = f.blocs.length;
  const blocs = f.blocs.map((b, k) => {
    const figs = (b.s || []).map((id) => figure(id)).join("") + (b.w || []).map((w) => (WIDGETS[w] ? WIDGETS[w]() : "")).join("");
    const an = (b.an || []).filter((id) => CAS[id] && vu(CAS[id].ch)), lAn = an.length ? `<p class="an-liens">${an.length > 1 ? "Sujets" : "Sujet"} : ${an.map((id) => `<a href="#annales/${id}">${esc(titreCas(CAS[id]))}</a>`).join(", ")}</p>` : "";
    const texte = `<div data-lex>${b.h || ""}${notes(b.n)}${lAn}</div>`;
    return `<article class="dbloc" id="bl-${b.id}" hidden><h3 data-n="${k + 1}" tabindex="-1">${esc(b.t)}${b.x && !HORS.has(ch) ? ` <span class="complement">Hors des cours fournis</span>` : ""}</h3>${b.large ? (b.h ? `<div data-lex>${b.h}</div>` : "") + figs + `<div data-lex>${notes(b.n)}${lAn}</div>` : figs ? `<div class="bgrid">${texte}<div>${figs}</div></div>` : `<div class="etroit">${texte}</div>`}</article>`;
  }).join("");
  return `<div class="lect" style="${teinte(ch)}">
    <div class="lect-tete">
      <div class="lect-haut"><a class="lect-ret" href="#fiches">${ico("g")}<span>Sommaire</span></a>
        <details class="plan"><summary><span class="plan-pos"></span>${ico("b", "chev")}</summary><ol class="plan-l">${f.blocs.map((b, k) => `<li><button type="button" data-act="lect-aller" data-i="${k}"><span class="num-b">${k + 1}</span><span class="plan-t">${esc(b.t)}</span><span class="pf">${ico("ok")}</span></button></li>`).join("")}<li><button type="button" data-act="lect-aller" data-i="${n}"><span class="num-b num-fin">${ico("ok")}</span><span class="plan-t">Bilan du chapitre</span></button></li></ol></details></div>
      <h2>${esc(NOMS[ch])}</h2>${HORS.has(ch) ? `<p class="lect-hors">Hors des cours fournis : à comparer avec le cours des enseignants</p>` : ""}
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
/* bilan du chapitre : blocs acquis, blocs à reprendre, vérification par QCM et annales */
function finChapitre(ch) {
  const f = H.fiches[ch], ok = f.blocs.filter((b) => S.b.includes(b.id)).length, manq = f.blocs.map((b, k) => [b, k]).filter(([b]) => !S.b.includes(b.id));
  const cas = H.cas.filter((c) => c.ch === ch).length;
  return `<div class="fin-c"><span class="fin-ic${manq.length ? "" : " fait"}" aria-hidden="true">${ico(manq.length ? "lire" : "ok")}</span><h3 tabindex="-1">Bilan du chapitre</h3>
    <p class="fin-n"><b>${ok}</b> / ${pl(f.blocs.length, "bloc acquis", "blocs acquis")}</p>${meter((100 * ok) / f.blocs.length)}
    ${manq.length ? `<p class="fin-s">À reprendre</p><ul class="fin-l">${manq.map(([b, k]) => `<li><button type="button" data-act="lect-aller" data-i="${k}"><span class="num-b">${k + 1}</span><span>${esc(b.t)}</span>${ico("d", "chev")}</button></li>`).join("")}</ul>` : `<p class="fin-s">Tous les blocs du chapitre sont acquis.</p>`}
    <div class="fin-btns"><button class="btn btn-primary" type="button" data-act="verif-ch" data-ch="${ch}">10 questions sur ce chapitre</button>${cas ? `<a class="btn" href="#annales/${ch}">${pl(cas, "sujet")}</a>` : ""}</div></div>`;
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
  z.innerHTML = partiesVues().map(([nom, l, chs]) => `<li class="mp-g p-${l}">${esc(nom)}</li>` + chs.map((ch) => {
    const a = avancement(ch, rp), cur = LECT && LECT.ch === ch;
    return `<li style="${teinte(ch)}"><a href="#fiches/${ch}"${cur ? ' aria-current="true"' : ""}><span class="mp-d" aria-hidden="true"></span><span class="mp-t">${esc(COURTS[ch])}</span><small>${a.blocs}/${a.nb}</small></a>${cur ? `<ol class="mp-b">${H.fiches[ch].blocs.map((b, k) => `<li><a href="#fiches/${ch}/${b.id}" data-i="${k}"${k === LECT.i ? ' aria-current="step"' : ""}${S.b.includes(b.id) ? ' class="fait"' : ""}><span class="num-b">${k + 1}</span><span>${esc(b.t)}</span></a></li>`).join("")}</ol>` : ""}</li>`;
  }).join("")).join("");
}
function pageTransverse(page) {
  const liste = (filtre, sous) => chsVus().map((ch) => {
    const bl = H.fiches[ch].blocs, l = bl.filter(filtre);
    return l.length ? `<h3 class="groupe-t">${esc(NOMS[ch])}</h3><ul class="som-l som-p">${l.map((b) => `<li><a href="#fiches/${ch}/${b.id}" style="${teinte(ch)}"><span class="som-n">${bl.indexOf(b) + 1}</span><span class="som-t"><b>${esc(b.t)}</b><small>${sous(b)}</small></span>${ico("d", "chev")}</a></li>`).join("")}</ul>` : "";
  }).join("");
  const sujets = (b) => (b.an || []).filter((id) => CAS[id] && tombe(CAS[id]));
  if (page === "annales") return `<p class="aide">Blocs liés aux sujets du sujet blanc de janvier 2027 et des listes d'annales.</p>` + liste((b) => sujets(b).length, (b) => sujets(b).map((id) => esc(CAS[id].sc.replace(/\.$/, "")) + (CAS[id].li > 1 ? ` (${CAS[id].li} listes)` : CAS[id].j ? " (janvier 2027)" : "")).join(", "));
  if (page === "chiffres") return chsVus().map((ch) => { const l = H.chiffres.filter((c) => c.ch === ch); return l.length ? `<h3 class="groupe-t">${esc(NOMS[ch])}</h3><table class="chif"><tbody>${l.map((c) => `<tr><td>${esc(c.q)}</td><td>${esc(c.r)}</td></tr>`).join("")}</tbody></table>` : ""; }).join("");
  const k = PAGES[page][1];
  const intro = page === "verifier" ? `<p class="aide">Sur ces points, le cours et les sources publiées divergent. La version enseignée reste la réponse attendue à l'examen ; en cas de doute, demander confirmation aux enseignants.</p>`
    : page === "corrections" ? `<p class="aide">Erreurs relevées dans les supports de cours, avec la version exacte.</p>` : "";
  return intro + chsVus().map((ch) => {
    const l = H.fiches[ch].blocs.flatMap((b) => (b.n || []).filter((n) => n[0] === k).map((n) => `<p class="nt ${k}"><b>${esc(b.t)}</b><span>${n[1]}</span></p>`));
    return l.length ? `<h3 class="groupe-t">${esc(NOMS[ch])}</h3><div class="notes trans" data-lex>${l.join("")}</div>` : "";
  }).join("");
}

/* ---------- annales ----------
   94 sujets rédactionnels rangés par thème (H.themes, première lettre de l'identifiant), avec leur origine : sujet blanc de janvier 2027 (j),
   nombre de listes d'annales qui les citent (li), sinon sujet possible tiré du cours. Quatre façons de travailler : Sujet blanc, Sujets
   (tableau), Cartes, Rappel. CFG.ch : "" (tout), « t:<thème> » ou un chapitre ; CFG.or : "" (tous), « li » (tombés), « po » (possibles). */
const CFG = { mode: "cc", ch: "", or: "", rev: false, masque: true, conf: "" };
const MODES_AN = [["cc", "Sujet blanc"], ["tableau", "Sujets"], ["reflexes", "Cartes"], ["rappel", "Rappel"]];
const cleCas = (c, i) => "c:" + c.id + "-" + i;
const themeDe = (c) => c.id[0], titreCas = (c) => c.sc.replace(/\.$/, "");
const tombe = (c) => !!(c.li || c.j);
const marques = (c) => `<span class="su-m">${c.j ? `<span class="j">Janvier 2027</span>` : ""}${c.li ? `<span class="l">Cité par ${c.li > 1 ? c.li + " listes" : "une liste"}</span>` : ""}${tombe(c) ? "" : `<span>Sujet possible</span>`}</span>`;
function casFiltres() {
  let l = H.cas.filter((c) => vu(c.ch) && (!CFG.ch || (CFG.ch.startsWith("t:") ? themeDe(c) === CFG.ch.slice(2) : c.ch === CFG.ch)) && (!CFG.or || (CFG.or === "li") === tombe(c)));
  if (CFG.rev) l = l.filter((c) => c.qs.some((_, i) => !su(cleCas(c, i)) || aRevoir(cleCas(c, i))));
  return l;
}
function vueAnnales() {
  const h = $("v-annales");
  /* un lien vers un sujet ou un autre mode ferme la correction ou la série affichée ; une copie en cours reste gardée (CLE_COPIE) */
  if (SER.annales && arg[0]) {
    if (!SER.annales.cc) SER.annales = null;
    else if (arg[0] !== "cc") { quitterCC(); }
  }
  if (SER.annales) { if (SER.annales.cc) rendreCC(h); else rendreSerie(h); return; }
  let ouvrir = "";
  if (arg[0] && MODES_AN.some(([k]) => k === arg[0])) CFG.mode = arg[0];
  else if (arg[0] && H.ccCas.includes(arg[0])) { CFG.ch = arg[0]; CFG.or = ""; if (CFG.mode === "cc") CFG.mode = "tableau"; }
  else if (arg[0] && CAS[arg[0]]) { CFG.mode = "tableau"; CFG.ch = CFG.or = ""; CFG.rev = false; ouvrir = arg[0]; }
  const l = casFiltres(), n = l.reduce((s, c) => s + c.qs.length, 0), total = H.cas.filter((c) => vu(c.ch)), ks = CQ(), cop = S.cc.filter((x) => complet(x.id)).length;
  const aide = { tableau: "Sujets rédactionnels, avec une réponse rédigée d'après le cours et une répartition possible des 20 points. Toucher un sujet pour l'ouvrir.", reflexes: "Une carte par partie de réponse : la question au recto, la réponse attendue au verso.", rappel: "Répondre par écrit, puis comparer : les mots-clés attendus sont repérés dans la réponse." }[CFG.mode];
  const opt = (v, t, k) => `<option value="${v}"${CFG.ch === v ? " selected" : ""}>${esc(t)} (${k})</option>`;
  const groupes = Object.entries(H.themes).map(([t, nom]) => {
    const cs = total.filter((c) => themeDe(c) === t), chs = chsCas().filter((ch) => cs.some((c) => c.ch === ch));
    return cs.length ? `<optgroup label="${esc(nom)}">${opt("t:" + t, nom + " : tout", cs.length)}${chs.length > 1 ? chs.map((ch) => opt(ch, COURTS[ch], cs.filter((c) => c.ch === ch).length)).join("") : ""}</optgroup>` : "";
  }).join("");
  const ori = (v, t) => `<option value="${v}"${CFG.or === v ? " selected" : ""}>${t} (${total.filter((c) => !v || (v === "li") === tombe(c)).length})</option>`;
  const filtres = `<div class="filtres"><label class="choix-w"><span class="vh">Thème ou chapitre</span><select class="choix-l" data-chg="cas-ch">${opt("", "Tous les thèmes", total.length)}${groupes}</select></label>
    <label class="choix-w"><span class="vh">Origine des sujets</span><select class="choix-l" data-chg="cas-or">${ori("", "Toutes les origines")}${ori("li", "Annales et sujet de janvier")}${ori("po", "Sujets possibles")}</select></label>
    <label class="inter"><input type="checkbox" data-chg="cas-rev"${CFG.rev ? " checked" : ""}><span>Non sus seulement</span></label>${CFG.mode === "tableau" ? `<label class="inter"><input type="checkbox" data-chg="cas-masque"${CFG.masque ? " checked" : ""}><span>Masquer les réponses</span></label>` : ""}</div>`;
  /* sans filtre : un titre par thème */
  const parTheme = Object.keys(H.themes).map((t) => [t, l.filter((c) => themeDe(c) === t)]).filter(([, x]) => x.length);
  const liste = parTheme.map(([t, x]) => `${parTheme.length > 1 ? `<h3 class="groupe-t">${esc(H.themes[t])} <small>${x.length}</small></h3>` : ""}<div class="acc caslist">${x.map((c) => ligneCas(c, c.id === ouvrir)).join("")}</div>`).join("");
  h.innerHTML = `<div class="fhead"><h2>Annales</h2><p>${CFG.mode === "cc" ? (cop ? pl(cop, "sujet blanc corrigé", "sujets blancs corrigés") : "Disposition du sujet de janvier 2027") : ks.filter(su).length + " / " + ks.length + " réponses sues"}</p></div>
    <div class="seg plein" role="group" aria-label="Mode">${MODES_AN.map(([k, t]) => `<button type="button" data-act="cas-mode" data-v="${k}" aria-pressed="${CFG.mode === k}">${t}</button>`).join("")}</div>`
    + (CFG.mode === "cc" ? ecranCC() : filtres + `<p class="aide">${aide}</p>`
    + (!l.length ? `<p class="vide-d">Aucun sujet dans cette sélection.</p>` : CFG.mode === "tableau" ? barreAcc(`<p>${pl(l.length, "sujet")}</p>`) + liste
      : `<div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="cas-go">Commencer : ${pl(n, CFG.mode === "reflexes" ? "carte" : "question")}</button></div>`));
  const b = h.querySelector('[data-act="acc-tout"]');
  if (b) b.textContent = libTout(h);
  if (CFG.mode === "tableau") lierTout(h);
}
const point = (k) => `<span class="etat-p${su(k) ? " su" : S.f[k] ? " rev" : ""}" title="${su(k) ? "su" : S.f[k] ? "à revoir" : "pas encore vu"}"></span>`;
/* un sujet = une ligne repliable : titre, origine, état de chaque partie ; dépliée : énoncé, réponses attendues et points */
const etatsCas = (c) => c.qs.map((_, i) => { const k = cleCas(c, i); return `<i class="${su(k) ? "su" : S.f[k] ? "rev" : ""}"></i>`; }).join("");
const ligneCas = (c, ouvert) => accordeon("cas-" + c.id, esc(titreCas(c)), `${esc(H.genres[c.g])}${marques(c)}`,
  `<div class="su-en"><p class="sc" data-lex>${esc(c.en)}</p><button class="btn btn-sm" type="button" data-act="cc-go" data-id="r:${c.id}">Rédiger ce sujet, noté sur 20</button></div><dl class="cq2" style="padding:0">${c.qs.map((q, i) => blocRep(c, q, i, !CFG.masque)).join("")}</dl>`,
  { id: "cas-" + c.id, ch: c.ch, cl: "casd", ccl: "casl", ouvert, fin: `<span class="acc-etats" aria-hidden="true">${etatsCas(c)}</span>` });
const blocRep = (c, q, i, ouvert) => `<div class="cq2" data-cas="${c.id}" data-i="${i}"><dt>${point(cleCas(c, i))} ${esc(q.q)} <small class="su-pt">${pts(q.pt)}</small></dt><dd>${ouvert ? contenuRep(c, q, i) : `<button class="voile" type="button" data-act="voir-rep">Voir la réponse attendue</button>`}</dd></div>`;
/* réponse attendue en lignes courtes : une phrase par ligne, terme avant « : » en gras (lecture rapide sur téléphone) */
const repHtml = (r) => {
  const ph = String(r).split(/(?<=[.;])\s+(?=[A-ZÉÈÀÂÎŒ0-9])/).filter(Boolean);
  const ligne = (t) => { const m = t.match(/^([^:]{2,48}?) : ([\s\S]+)$/); return m ? `<b>${esc(m[1])}</b> : ${esc(m[2])}` : esc(t); };
  return ph.length > 1 ? `<ul class="rep-l">${ph.map((t) => `<li>${ligne(t)}</li>`).join("")}</ul>` : `<span>${ligne(ph[0] || "")}</span>`;
};
const contenuRep = (c, q, i) => `${c.mu && !i ? H.imageMuscle(c.mu, "mu-r") : ""}<div class="rep" data-lex>${repHtml(q.r)}</div>${q.e ? `<span class="rep-e" data-lex>${esc(q.e)}</span>` : ""}${q.m ? `<span class="mn">${esc(q.m)}</span>` : ""}<span class="btns juge-t" style="margin-top:8px">${boutonsJuge(cleCas(c, i))}</span>`;
const boutonsJuge = (k) => `<button class="btn btn-sm" type="button" data-act="juge-tab" data-n="0" aria-pressed="${!!S.f[k] && !su(k)}">À revoir</button><button class="btn btn-sm" type="button" data-act="juge-tab" data-n="2" aria-pressed="${su(k)}">Su</button>`;

/* ---------- mots-clés d'une réponse écrite ----------
   « a|b » : une notion, écrite de l'une des façons ; « 3:a|b/c|d » : trois éléments attendus parmi la liste, synonymes séparés par « / ».
   Mots courts (4 lettres au plus) et chiffres reconnus entiers ; un passage déjà reconnu ne compte pas deux fois dans une liste. */
const cherche = (t, v) => {
  v = sansAccent(v);
  const e = v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = /^\d/.test(v) ? new RegExp("(?<![0-9])" + e + "(?![0-9])").exec(t) : v.length <= 4 ? new RegExp("(?<![a-z0-9])" + e + "s?(?![a-z0-9])").exec(t) : t.includes(v) ? { index: t.indexOf(v), 0: v } : null;
  return m ? [m.index, m.index + m[0].length] : null;
};
/* mot entier de la réponse attendue qui contient le radical cherché (affichage) ; sinon le radical */
function motDe(v, r) {
  const i = cherche(sansAccent(r), v);
  if (!i || sansAccent(r).length !== r.length) return v;
  let [a, b] = i;
  while (a > 0 && /[\p{L}\p{N}]/u.test(r[a - 1])) a--;
  while (b < r.length && /[\p{L}\p{N}]/u.test(r[b])) b++;
  return r.slice(a, b);
}
/* analyse d'un texte : [{ t: libellé, n: attendus, x: trouvés }] */
function clesDe(txt, q) {
  const t = sansAccent(txt || ""), vide = !String(txt || "").trim();
  return q.k.map((k) => {
    const m = /^(\d+):(.*)$/.exec(k);
    if (!m) { const v = k.split("|"); return { t: v.map((x) => motDe(x, q.r)).find((x, i) => x !== v[i]) || motDe(v[0], q.r), n: 1, x: !vide && v.some((x) => cherche(t, x)) ? 1 : 0 }; }
    const n = +m[1], l = m[2].split("|").map((x) => x.split("/")).sort((a, b) => Math.max(...b.map((y) => y.length)) - Math.max(...a.map((y) => y.length)));
    let reste = t, x = 0;
    if (!vide) for (const syn of l) { const f = syn.map((y) => cherche(reste, y)).find(Boolean); if (f) { x++; reste = reste.slice(0, f[0]) + " ".repeat(f[1] - f[0]) + reste.slice(f[1]); } }
    return { t: n + " éléments de la liste", n, x: Math.min(n, x), l: true };
  });
}
const partDe = (cles) => { const n = cles.reduce((s, c) => s + c.n, 0); return n ? cles.reduce((s, c) => s + c.x, 0) / n : 0; };
const listeCles = (cles, ecrit) => `<ul class="cles">${cles.map((c) => `<li class="${ecrit ? (c.x >= c.n ? "oui" : "non") : ""}">${esc(c.t)}${ecrit ? (c.l ? ` : ${c.x} sur ${c.n}` : c.x ? " : présent" : " : absent") : ""}</li>`).join("")}</ul>`;

/* ---------- sujets blancs : disposition du sujet de janvier 2027 ----------
   Partie I, trois questions rédactionnelles sur 20 ; partie II, un QCM de 15 propositions A à O (+1 par exacte cochée, −0,5 par inexacte
   cochée, 0 pour une exacte non cochée) ; partie III, dix structures à légender à 2 points, 1 point de bonus pour le titre et la vue.
   Sujet : { id, t, off?, red: [sujets], qcm: [propositions], pl: planche } (H.sujets). Autres identifiants : « x » sujet inédit, « p1 » à
   « p3 » une seule partie, « q » QCM sur les chapitres choisis, « r:<sujet> » une seule question rédactionnelle.
   Copie sur une page, gardée sur l'appareil (CLE_COPIE) jusqu'à la remise ; page fermée = chronomètre arrêté.
   Examen : 1 heure, total ramené sur 20 (24/12/2026). Choix du site, absents du sujet officiel : cinq notes à poids égaux, points de chaque
   partie d'une réponse, QCM jamais sous zéro et ramené sur 20, bonus partagé entre le titre et la vue. Proposition à confirmer (v : null) :
   ni comptée, ni pénalisée. */
let tCC = 0, DUREE = 60;
const CLE_COPIE = ID + "-copie", CLE_DUREE = ID + "-duree";
const DUREES = [[60, "1 h"], [90, "1 h 30"], [120, "2 h"], [0, "Libre"]];
try { const d = localStorage.getItem(CLE_DUREE); if (d !== null && DUREES.some(([v]) => v === +d)) DUREE = +d; } catch (e) {}
/* pas d'impression dans l'appli Android */
const IMPRIME = typeof window.print === "function" && !(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const fmt = (x) => String(Math.round(x * 100) / 100).replace(".", ",").replace("-", "−");
const pts = (n) => fmt(n) + (n >= 2 ? " points" : " point");
const PROPS = Object.fromEntries(H.props.map((p) => [p.id, p]));
const SEULES = { p1: ["Rédaction", "Trois questions rédactionnelles", "stylo"], p2: ["QCM", "15 propositions, points négatifs", "qcm"], p3: ["Schéma", "10 structures, titre et vue", "cible"] };
const complet = (id) => id === "x" || /^s\d+$/.test(id);
const sur20 = (x) => Math.min(20, (20 * x.s) / x.m);
const nomSujet = (id) => (id === "x" ? "Sujet inédit" : id === "q" ? "QCM au format de l'examen" : SEULES[id] ? SEULES[id][0] + " : une seule partie" : id.startsWith("r:") ? (CAS[id.slice(2)] ? CAS[id.slice(2)].sc.replace(/\.$/, "") : "Question rédactionnelle") : (H.sujets.find((x) => x.id === id) || { t: id }).t);

/* tirages : un sujet cité par les annales sort plus souvent, un sujet entièrement su moins souvent */
const poids = (c) => (1 + 2 * (c.li || 0) + (c.j ? 1 : 0)) * (c.qs.every((_, i) => su(cleCas(c, i))) ? 0.4 : 1);
function tirerSujet(genres, sauf) {
  const l = H.cas.filter((c) => vu(c.ch) && genres.includes(c.g) && !sauf.includes(c.id));
  let x = Math.random() * l.reduce((s, c) => s + poids(c), 0);
  for (const c of l) { x -= poids(c); if (x <= 0) return c; }
  return l[l.length - 1] || null;
}
/* même équilibre qu'en janvier : une question d'os ou d'articulation, un muscle, un mécanisme ou une question d'ensemble */
const tirerRed = () => [["os", "art", "region"], ["muscle"], ["meca", "liste", "nerf"]].reduce((l, g) => { const c = tirerSujet(g, l); return c ? [...l, c.id] : l; }, []);
/* 15 propositions dont 8 à 11 exactes, réparties entre les chapitres ; manquées puis jamais vues d'abord */
function tirerProps(chs) {
  const r = reponses(), rang = (p) => { const e = r["v-" + p.id]; return (e ? (e.j ? 2 : 0) : 1) + Math.random() * 0.99; };
  const dispo = H.props.filter((p) => p.v !== null && vu(p.ch) && (!chs || !chs.size || chs.has(p.ch))).map((p) => [rang(p), p]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const n = Math.min(15, dispo.length), max = Math.max(2, Math.ceil(n / Math.max(1, new Set(dispo.map((p) => p.ch)).size)) + 1), l = [], parCh = {};
  const prendre = (v, k) => { for (const p of dispo) { if (k < 1) return; if (p.v !== v || l.includes(p) || (parCh[p.ch] || 0) >= max) continue; l.push(p); parCh[p.ch] = (parCh[p.ch] || 0) + 1; k--; } };
  const oui = 8 + Math.floor(Math.random() * 4);
  prendre(1, Math.min(oui, n));
  prendre(0, n - l.length);
  for (const p of dispo) if (l.length < n && !l.includes(p)) l.push(p);
  return shuf(l).map((p) => p.id);
}
const tirerPl = () => (shuf(Object.values(H.planches).filter((p) => vu(p.ch) && p.cibles.length >= 10))[0] || {}).id || null;
function sujetDe(id) {
  const f = H.sujets.find((x) => x.id === id);
  if (f) return { id, t: f.t, red: f.red.filter((c) => CAS[c] && vu(CAS[c].ch)), qcm: f.qcm.filter((p) => PROPS[p] && vu(PROPS[p].ch)), pl: H.planches[f.pl] && vu(H.planches[f.pl].ch) ? f.pl : null };
  if (id.startsWith("r:")) return CAS[id.slice(2)] ? { id, t: "Question rédactionnelle", red: [id.slice(2)], qcm: [], pl: null } : null;
  if (id !== "x" && id !== "q" && !SEULES[id]) return null;
  return { id, t: nomSujet(id), red: id === "x" || id === "p1" ? tirerRed() : [], qcm: id === "x" || id === "p2" ? tirerProps() : id === "q" ? tirerProps(QCFG.chs) : [], pl: id === "x" || id === "p3" ? tirerPl() : null };
}
/* contenu d'un sujet, relu dans les données (une copie gardée ne contient que des identifiants) */
function partsDe(sj) {
  const p = sj.pl && H.planches[sj.pl] ? H.planches[sj.pl] : null;
  return { red: (sj.red || []).map((id) => CAS[id]).filter(Boolean), qcm: (sj.qcm || []).map((id) => PROPS[id]).filter(Boolean), pl: p, idx: p ? p.cibles.map((_, i) => i).slice(0, 10) : [] };
}

/* écran de départ */
function ecranCC() {
  const c = copieEnCours(), meil = (id) => { const l = S.cc.filter((x) => x.id === id); return l.length ? Math.max(...l.map(sur20)) : null; };
  const fait = (id, sinon) => { const n = S.cc.filter((x) => x.id === id).length, m = meil(id); return n ? `${pl(n, "copie")} · meilleure note <b>${fmt(m)}/20</b>` : sinon; };
  const encours = c ? `<div class="tip bl-cours"${CFG.conf ? ' role="alert"' : ""}><p><b>Copie en cours : ${esc(c.sj.t)}</b>, ${duree(c.ecoule)} de travail.${CFG.conf ? ` Commencer « ${esc(nomSujet(CFG.conf))} » efface cette copie.` : ""}</p><div class="btns" style="margin:0"><button class="btn btn-primary" type="button" data-act="cc-reprendre">Reprendre la copie</button>${CFG.conf ? `<button class="btn btn-danger" type="button" data-act="cc-go" data-id="${esc(CFG.conf)}" data-force="1">Commencer le nouveau sujet</button><button class="btn" type="button" data-act="cc-annuler">Annuler</button>` : `<button class="btn" type="button" data-act="cc-jeter">Supprimer</button>`}</div></div>` : "";
  const grand = (id, t, d, b, i) => `<article class="panneau bl-g${id === "s1" ? " off" : ""}"><div class="cc-sj-t"><span class="som-ic">${ico(i)}</span><h3>${t}</h3></div><p class="aide">${d}</p><p class="bl-fait">${fait(id, "Aucune copie")}</p><div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="cc-go" data-id="${id}">${b}</button>${IMPRIME ? `<button class="btn bl-imp" type="button" data-act="cc-imprimer" data-id="${id}">${ico("imprimer")}<span>Imprimer</span></button>` : ""}</div></article>`;
  const ligne = (id, t, d, i) => `<li><button class="bl-li" type="button" data-act="cc-go" data-id="${id}">${i ? `<span class="som-ic">${ico(i)}</span>` : `<span class="som-n${meil(id) != null ? " fait" : ""}">${id.slice(1)}</span>`}<span class="som-t"><b>${t}</b><small>${d}</small></span>${ico("d", "chev")}</button></li>`;
  return `${encours}
    <ol class="bl-dispo" aria-label="Disposition de l'examen"><li><b>I. Rédaction</b><small>3 questions, 20 points chacune</small></li><li><b>II. QCM</b><small>15 propositions, points négatifs</small></li><li><b>III. Schéma</b><small>10 légendes, bonus titre et vue</small></li></ol>
    <div class="reglage bl-duree"><span class="rg-l" id="rg-duree">Durée (1 h à l'examen)</span><div class="seg plein" role="group" aria-labelledby="rg-duree">${DUREES.map(([v, t]) => `<button type="button" data-act="cc-duree" data-v="${v}" aria-pressed="${DUREE === v}">${t}</button>`).join("")}</div></div>
    <div class="panneaux bl-gds">${H.sujets.filter((x) => x.off).map((sj) => grand(sj.id, "Janvier 2027", "Le sujet blanc donné pour l'entraînement : mêmes questions, même barème, schéma redessiné avec les mêmes structures.", "Commencer", "annales")).join("")}${grand("x", "Sujet inédit", "Nouveau tirage à chaque copie : une question d'os ou d'articulation, un muscle, un mécanisme, 15 propositions, un schéma.", "Commencer", "tirage")}</div>
    <h3 class="groupe-t">Huit autres sujets</h3><ol class="som-l bl-l bl-n">${H.sujets.filter((x) => !x.off).map((sj) => ligne(sj.id, "Sujet " + sj.id.slice(1), meil(sj.id) != null ? `Note <b>${fmt(meil(sj.id))}/20</b>` : "À faire")).join("")}</ol>
    <h3 class="groupe-t">Une seule partie</h3><ul class="som-l bl-l">${Object.entries(SEULES).map(([id, [t, d, i]]) => ligne(id, t, fait(id, d), i)).join("")}</ul>
    <h3 class="groupe-t">Méthode</h3><div class="acc">${accordeon("bl-plans", "Plans types de la rédaction", "Muscle, articulation, mécanisme, os", `<dl class="bl-plan"><div><dt>Décrire un muscle</dt><dd>Origine, trajet, terminaison, fonctions, innervation.</dd></div><div><dt>Décrire une articulation</dt><dd>Type, surfaces, moyens d'union (capsule, ligaments), synoviale, mouvements.</dd></div><div><dt>Expliquer un mécanisme</dt><dd>Définition, position de référence, axe et plan, amplitude, déplacement des surfaces, freins, muscles moteurs.</dd></div><div><dt>Décrire un os</dt><dd>Situation, parties, faces et bords, surfaces articulaires, insertions.</dd></div></dl>`)}${accordeon("bl-neg", "QCM à points négatifs", "Quand cocher, quand s'abstenir", `<p>Une exacte cochée rapporte 1 point, une inexacte cochée en retire 0,5 : cocher est rentable en moyenne dès qu'une proposition paraît exacte plus d'une fois sur trois. Une exacte oubliée ne coûte que le point non gagné.</p>`)}${accordeon("bl-note", "Calcul de la note", "Barème de l'examen et choix du site", `<p>Examen : 1 heure, points de chaque question et barème du QCM fixés par le sujet, total ramené sur 20. Choix du site : cinq notes à poids égaux ; QCM jamais sous zéro, puis ramené sur 20 ; points de chaque partie d'une réponse ; bonus partagé entre le titre et la vue. Les réponses rédigées sont estimées d'après les mots-clés, puis ajustées au curseur.</p>`)}</div>
    ${S.cc.length ? `<section class="panneau cc-hist" aria-labelledby="cc-hist-t"><h3 id="cc-hist-t">Dernières copies</h3><ul class="resultats">${S.cc.slice(-6).reverse().map((x) => `<li><span>${esc(x.d || "")} · ${esc(nomSujet(x.id))}</span><b>${fmt(sur20(x))}/20</b><small></small></li>`).join("")}</ul></section>` : ""}`;
}
const duree = (ms) => { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? pl(m, "minute") : Math.floor(m / 60) + " h" + (m % 60 ? " " + String(m % 60).padStart(2, "0") : ""); };

/* copie en cours : gardée toutes les 5 secondes, à chaque pause de frappe et à la mise en veille */
function garderCopie() {
  const s = SER.annales;
  if (!s || !s.cc || s.bilan) return;
  s.garde = Date.now();
  try { localStorage.setItem(CLE_COPIE, JSON.stringify({ sj: s.sj, rep: s.rep, ecoule: s.ecoule, duree: s.duree })); } catch (e) {}
}
function copieEnCours() {
  try { const c = JSON.parse(localStorage.getItem(CLE_COPIE) || "null"); if (!c || !c.sj || typeof c.sj.t !== "string" || !c.rep) return null; const P = partsDe(c.sj); return P.red.length || P.qcm.length || P.pl ? c : null; } catch (e) { return null; }
}
const jeterCopie = () => { try { localStorage.removeItem(CLE_COPIE); } catch (e) {} };
function lancerCC(id, force) {
  if (!force && copieEnCours()) { CFG.conf = id; CFG.de = [vue, CFG.mode]; CFG.mode = "cc"; if (SER.annales && SER.annales.cc) quitterCC(); if (vue !== "annales") location.hash = "#annales/cc"; else afficher(); scrollTo({ top: 0 }); return; }
  const sj = sujetDe(id);
  if (!sj || !(sj.red.length || sj.qcm.length || sj.pl)) { toast("Sujet indisponible"); return; }
  ouvrirCC({ sj, rep: {}, ecoule: 0, duree: complet(id) ? DUREE : 0 }, force && CFG.de);
}
/* de : [onglet, mode] où revenir à la fin, si la copie a été confirmée depuis l'écran des sujets */
function ouvrirCC(c, de) {
  const [retour, mode] = de || [vue, CFG.mode];
  if (SER.annales && SER.annales.cc && SER.annales.bilan) enregistrerCC(SER.annales);
  history.replaceState(null, "", vue === "annales" ? "#annales/cc" : location.hash);
  SER.annales = { cc: true, sj: c.sj, rep: c.rep, acc: {}, ecoule: Number(c.ecoule) || 0, duree: Number(c.duree) || 0, top: Date.now(), retour, mode };
  CFG.conf = ""; CFG.de = null; CFG.mode = "cc";
  clearInterval(tCC);
  tCC = setInterval(tickCC, 1000);
  garderCopie();
  if (vue !== "annales") location.hash = "#annales/cc"; else { afficher(); scrollTo({ top: 0 }); }
}
/* sortie de la copie (gardée) ou de la correction (note enregistrée) */
function quitterCC() {
  const s = SER.annales;
  if (!s || !s.cc) return;
  if (s.bilan) enregistrerCC(s); else { compterCC(s); garderCopie(); }
  clearInterval(tCC);
  SER.annales = null;
}
function compterCC(s) { const t = Date.now(); s.ecoule += t - s.top; s.top = t; }
function tickCC() {
  const s = SER.annales;
  if (!s || !s.cc || s.bilan) { clearInterval(tCC); return; }
  compterCC(s);
  if (s.duree && !s.fini && s.ecoule >= s.duree * 60000) {
    s.fini = true;
    if (vue === "annales") { const y = scrollY; s.alerte = "temps"; rendreCC(hote()); scrollTo({ top: y }); alerteCC(); } else toast("Sujet blanc : temps écoulé");
  }
  majChronoCC();
  if (Date.now() - (s.garde || 0) > 5000) garderCopie();
}
/* temps restant ; après la fin, temps dépassé ; durée libre, temps passé */
function majChronoCC() {
  const s = SER.annales, c = $("cc-chrono");
  if (!s || !s.cc || !c) return;
  const r = s.duree ? s.duree * 60 - Math.floor(s.ecoule / 1000) : Math.floor(s.ecoule / 1000), a = Math.abs(r), h = Math.floor(a / 3600);
  c.textContent = (r < 0 ? "+" : "") + (h ? h + ":" + String(Math.floor(a / 60) % 60).padStart(2, "0") : Math.floor(a / 60)) + ":" + String(a % 60).padStart(2, "0");
  c.classList.toggle("fin", !!s.duree && r < 300);
}
const alerteCC = () => { const a = document.querySelector("#v-annales [role=alert]"); if (a) { a.scrollIntoView({ block: "center", behavior: doux() }); const b = a.querySelector("button"); if (b) b.focus({ preventScroll: true }); } };

/* numéros des cases de la planche, dans l'ordre de lecture */
const ordrePl = (P) => H.ordrePlanche(P.pl.id).filter((i) => P.idx.includes(i));
const numPl = (P) => { const r = ordrePl(P); return (i) => String(r.indexOf(i) + 1); };
/* avancement de chaque partie : [numéro, compte, mot lu après le compte] */
function etatCC(s) {
  const P = partsDe(s.sj), r = s.rep, plein = (k) => !!(r[k] || "").trim(), l = [];
  if (P.red.length) { const n = P.red.filter((_, i) => plein("q" + i)).length; l.push([1, n + "/" + P.red.length, "rédigées"]); }
  if (P.qcm.length) { const n = (r.o || []).length; l.push([2, String(n), n > 1 ? "cochées" : "cochée"]); }
  if (P.pl) { const n = P.idx.filter((i) => plein("l" + i)).length; l.push([3, n + "/" + P.idx.length, "légendées"]); }
  return l;
}
const ROM = ["", "I", "II", "III"];
const puceCC = ([n, t, lu]) => `<button type="button" data-act="cc-partie" data-n="${n}"><b><span class="sr-only">Partie </span>${ROM[n]}</b><span class="bl-nt">${t}<span class="sr-only"> ${lu}</span></span></button>`;
function majNavCC() { const s = SER.annales, n = document.querySelector(".bl-nav"); if (s && s.cc && n) { const l = etatCC(s); n.querySelectorAll("button").forEach((b, i) => { if (!l[i]) return; b.querySelector(".bl-nt").innerHTML = l[i][1] + `<span class="sr-only"> ${l[i][2]}</span>`; }); } }
function rendreCC(h) {
  const s = SER.annales;
  if (s.bilan) { h.innerHTML = bilanCC(s); lierTout(h); return; }
  const P = partsDe(s.sj), sel = s.rep.o || [], num = P.pl ? numPl(P) : null, nb = P.red.length + (P.qcm.length ? 1 : 0) + (P.pl ? 1 : 0);
  const tp = (n, t, p) => `<div class="bl-tp"><h3 id="bl-t${n}"><span>Partie ${ROM[n]}.</span> ${t}</h3>${p ? `<b>${p}</b>` : ""}</div>`;
  const champ = (k, etiq, nom, lab) => `<label class="cc-l"><span class="pl-n">${etiq}</span><input type="text" data-cc="${k}" value="${esc(s.rep[k] || "")}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" aria-label="${lab}"${nom ? ` placeholder="${nom}"` : ""}></label>`;
  const alerte = {
    quitter: ["Quitter la copie ? Elle reste gardée sur cet appareil, chronomètre arrêté.", `<button class="btn btn-primary" type="button" data-act="cc-plus-tard">Reprendre plus tard</button><button class="btn btn-danger" type="button" data-act="cc-abandon">Supprimer la copie</button><button class="btn" type="button" data-act="cc-continuer">Continuer</button>`],
    vide: [`${s.vides || ""}. Rendre la copie ?${P.red.length ? " Une réponse rédigée sur papier se note à la correction, au curseur." : ""}`, `<button class="btn btn-primary" type="button" data-act="cc-fin2">Rendre la copie</button><button class="btn" type="button" data-act="cc-continuer">Continuer</button>`],
    temps: ["Temps écoulé.", `<button class="btn btn-primary" type="button" data-act="cc-fin2">Rendre la copie</button><button class="btn" type="button" data-act="cc-continuer">Terminer sans limite</button>`],
  }[s.alerte];
  const boite = alerte ? `<div class="tip bl-alerte" role="alert"><p>${esc(alerte[0])}</p><div class="btns" style="margin:0">${alerte[1]}</div></div>` : "";
  h.innerHTML = `<div class="fhead"><h2>${esc(s.sj.t)}</h2><p>${s.sj.id === "s1" ? "Sujet blanc distribué pour l'entraînement" : pl(nb, "note") + " sur 20"}</p></div>
    <div class="cc-tete bl-tete"><nav class="bl-nav" aria-label="Parties du sujet">${etatCC(s).map(puceCC).join("")}</nav><span class="chrono" id="cc-chrono" role="timer" aria-label="${s.duree ? "Temps restant" : "Temps passé"}"></span><button class="ib bl-x" type="button" data-act="cc-sortir" aria-label="Quitter la copie">${ico("x")}</button></div>
    ${s.alerte && s.alerte !== "vide" ? boite : ""}<div class="copie">
    ${P.red.length ? `<section class="bl-s" id="bl-1" aria-labelledby="bl-t1">${tp(1, "Questions rédactionnelles")}<p class="bl-c">Chaque question rédactionnelle est notée sur 20 points.</p>
      ${P.red.map((c, n) => `<div class="cc-q" id="ccq-${n}"><h4>Question ${n + 1} <span class="pts">20 points</span></h4><label class="cc-ec"><span>${esc(c.en)}</span><textarea class="rappel bl-ta" data-cc="q${n}" rows="8" placeholder="Réponse rédigée, ou copie sur papier">${esc(s.rep["q" + n] || "")}</textarea></label></div>`).join("")}</section>` : ""}
    ${P.qcm.length ? `<section class="bl-s" id="bl-2" aria-labelledby="bl-t2">${tp(2, "QCM", "20 points")}<p class="bl-c">Il y a de 1 à ${P.qcm.length} réponses possibles. Cocher les bonnes réponses.</p>
      <ul class="bl-bar" aria-label="Barème à points négatifs"><li><b>+1</b><span>par proposition exacte cochée</span></li><li><b>−0,5</b><span>par proposition inexacte cochée</span></li><li><b>0</b><span>pour une exacte non cochée</span></li></ul>
      <div class="cc-q"><p class="qtxt" id="bl-q">Parmi ces propositions, lesquelles sont exactes ?</p><div class="opts bl-o" role="group" aria-labelledby="bl-q">${P.qcm.map((p, i) => `<button class="opt" type="button" data-act="cc-opt" data-k="${i}" aria-pressed="${sel.includes(i)}"><span class="k">${lettre(i)}</span><span>${esc(p.t)}</span></button>`).join("")}</div></div></section>` : ""}
    ${P.pl ? `<section class="bl-s" id="bl-3" aria-labelledby="bl-t3">${tp(3, "Schéma à légender", "20 points")}<p class="bl-c">Légender les ${P.idx.length} structures anatomiques indiquées : 2 points par réponse exacte. Ajouter le titre et la vue du schéma : 1 point bonus.</p>
      <div class="cc-q"><div class="cc-pl"><figure class="fig pl-fig cc-fig" data-pl="${P.pl.id}">${H.svgPlanche(P.pl.id, { muet: true, num, classe: (i) => (P.idx.includes(i) ? "" : "pl-off") })}</figure>
      <div class="cc-leg"><div class="bl-tv">${champ("tt", "T", "Titre du schéma", "Titre du schéma")}${champ("tv", "V", "Vue", "Vue du schéma")}</div>${ordrePl(P).map((i) => champ("l" + i, num(i), "", "Légende " + num(i))).join("")}</div></div></div></section>` : ""}
    </div>${s.alerte === "vide" ? boite : `<div class="btns bl-fin"><button class="btn btn-primary" type="button" data-act="cc-fin">Rendre la copie</button></div>`}`;
  majChronoCC();
}
function videsCC(s) {
  const P = partsDe(s.sj), vide = (k) => !(s.rep[k] || "").trim(), a = P.red.filter((_, n) => vide("q" + n)).length, b = P.qcm.length && !(s.rep.o || []).length, c = P.idx.filter((i) => vide("l" + i)).length;
  const l = [a && pl(a, "question rédactionnelle sans texte", "questions rédactionnelles sans texte"), b && "QCM sans réponse", c && pl(c, "légende vide", "légendes vides")].filter(Boolean).join(", ");
  return l && l[0].toUpperCase() + l.slice(1);
}

/* notes : estimation par mots-clés (au demi-point) ou curseur (s.acc) pour la rédaction, barème officiel pour le QCM et le schéma */
function noteCC(s) {
  const P = partsDe(s.sj), det = [];
  P.red.forEach((c, n) => {
    const t = s.rep["q" + n] || "";
    const qs = c.qs.map((q, i) => { const k = "q" + n + "-" + i, cles = clesDe(t, q), est = Math.round(2 * q.pt * partDe(cles)) / 2; return { q, i, k, cles, v: s.acc[k] != null ? s.acc[k] : est }; });
    det.push({ k: "red", n, nom: "Question " + (n + 1), c, t, qs, g: qs.reduce((x, q) => x + q.v, 0), m: 20 });
  });
  if (P.qcm.length) {
    const sel = s.rep.o || [], ex = P.qcm.filter((p) => p.v === 1).length, bon = P.qcm.filter((p, i) => p.v === 1 && sel.includes(i)).length, faux = P.qcm.filter((p, i) => p.v === 0 && sel.includes(i)).length, brut = bon - 0.5 * faux;
    det.push({ k: "qcm", n: P.red.length, nom: "QCM", l: P.qcm, sel, ex, bon, faux, brut, g: ex ? (20 * Math.max(0, brut)) / ex : 0, m: 20 });
  }
  if (P.pl) {
    const lab = ordrePl(P).map((i) => { const k = "l" + i, t = s.rep[k] || ""; return { i, k, t, ok: !!s.acc[k] || (!!t.trim() && J.correspond(t, P.pl.cibles, i, P.idx)) }; });
    const tv = sansAccent((s.rep.tt || "") + " " + (s.rep.tv || "")), cle = (l) => !!tv.trim() && l.split("|").some((v) => cherche(tv, v));
    const bonus = [["tt", cle(P.pl.kt)], ["tv", cle(P.pl.kv)]].map(([k, ok]) => ({ k, ok: !!s.acc[k] || ok }));
    det.push({ k: "pl", n: det.length, nom: "Schéma", P, lab, bonus, g: (20 * lab.filter((x) => x.ok).length) / P.idx.length + 0.5 * bonus.filter((x) => x.ok).length, m: 20 });
  }
  const m = 20 * det.length, g = det.reduce((x, d) => x + d.g, 0);
  return { det, s: g, m, n20: m ? Math.min(20, (20 * g) / m) : 0 };
}
/* la rédaction alimente les cartes : partie réussie à 80 % = sue, à moitié = difficile, sinon à revoir ; recalculé depuis l'état d'avant la copie */
function cartesCC(s, r) {
  s.avant = s.avant || {};
  for (const d of r.det) if (d.k === "red") for (const x of d.qs) {
    if (!d.t.trim() && s.acc[x.k] == null) continue;
    const k = cleCas(d.c, x.i), part = x.v / x.q.pt;
    if (!(k in s.avant)) s.avant[k] = S.f[k] ? Object.assign({}, S.f[k]) : null;
    if (s.avant[k]) S.f[k] = Object.assign({}, s.avant[k]); else delete S.f[k];
    juger(k, part >= 0.8 ? 2 : part >= 0.5 ? 1 : 0);
  }
}
function terminerCC() {
  const s = SER.annales;
  if (!s || !s.cc || s.bilan) return;
  clearInterval(tCC);
  compterCC(s);
  s.bilan = true; s.alerte = ""; s.aNoter = true;
  jeterCopie();
  const r = noteCC(s), q = r.det.find((d) => d.k === "qcm");
  if (q && q.sel.length) q.l.forEach((p, i) => { if (p.v !== null) try { window.Compte.noterReponse(ID, "v-" + p.id, q.sel.includes(i) === !!p.v, { ch: p.ch, t: p.t }); } catch (e) {} });
  S.cc.push({ id: s.sj.id, d: new Date().toLocaleDateString("fr-FR"), s: Math.round(r.s * 100) / 100, m: r.m });
  S.cc = S.cc.slice(-20);
  s.iRes = S.cc.length - 1;
  cartesCC(s, r);
  save();
  if (vue === "annales") { rendreCC(hote()); scrollTo({ top: 0 }); } else toast("Copie corrigée");
}
/* note définitive envoyée au compte en quittant la correction (les curseurs ont pu la changer) */
function enregistrerCC(s) {
  if (!s.aNoter) return;
  s.aNoter = false;
  try { const C = window.Compte; C.noterActivite(); if (complet(s.sj.id)) C.enregistrerScore(ID, Math.round(noteCC(s).n20), 20); } catch (e) {}
}
addEventListener("pagehide", () => { const s = SER.annales; if (!s || !s.cc) return; if (s.bilan) enregistrerCC(s); else { compterCC(s); garderCopie(); } });
document.addEventListener("visibilitychange", () => { if (document.hidden) garderCopie(); });

/* correction */
const FICHE_AN = {};
for (const ch of CHS) for (const b of H.fiches[ch].blocs) for (const id of b.an || []) if (!FICHE_AN[id]) FICHE_AN[id] = "#fiches/" + ch + "/" + b.id;
const ligneBilan = (d) => `<div data-n="${d.n}"><button class="lienbtn" type="button" data-act="cc-aller" data-n="${d.n}">${d.nom}</button>${meter((100 * d.g) / d.m)}<b>${fmt(d.g)}/20</b></div>`;
function bilanCC(s) {
  const r = noteCC(s), seul = r.det.length === 1, papier = r.det.some((d) => d.k === "red" && !d.t.trim()), inedit = !/^s\d/.test(s.sj.id) && !s.sj.id.startsWith("r:");
  return `<div class="serie-c qend cc-bilan"><h2>${esc(s.sj.t)} : correction</h2><p class="big"><span id="cc-n20">${fmt(r.n20)}</span><small> / 20</small></p>
    <p class="sub">${duree(s.ecoule)} de travail.${seul ? "" : ` ${pl(r.det.length, "note")} sur 20, à poids égaux.`} ${r.det.some((d) => d.k === "red") ? "Réponses rédigées estimées d'après les mots-clés, à ajuster au curseur." : ""}</p>
    ${papier ? `<p class="tip">Copie rédigée sur papier : comparer chaque partie à la réponse attendue, puis régler ses points au curseur.</p>` : ""}
    <div class="btns"><button class="btn btn-primary" type="button" data-act="cc-go" data-id="${s.sj.id}">${inedit ? "Nouveau tirage" : "Refaire ce sujet"}</button>${complet(s.sj.id) && s.sj.id !== "x" ? `<button class="btn" type="button" data-act="cc-go" data-id="x">Sujet inédit</button>` : ""}<button class="btn" type="button" data-act="cc-quitter">Retour</button></div>
    ${seul ? "" : `<div class="bilan-l bl-bil">${r.det.map(ligneBilan).join("")}</div>`}
    ${r.det.map((d) => ({ red: corrRed, qcm: corrQcm, pl: corrPl })[d.k](d, s)).join("")}</div>`;
}
const teteCorr = (d, titre) => `<h3 class="bl-ct">${titre}<span class="cc-note"><b data-g="${d.n}">${fmt(d.g)}</b> / 20</span></h3>`;
const corrRed = (d) => `<section class="cc-cor" id="ccc-${d.n}">${teteCorr(d, d.nom)}<p class="cc-qq">${esc(d.c.en)}</p>
  ${d.t.trim() ? `<details class="bl-rep"><summary>Réponse donnée</summary><p>${esc(d.t.trim())}</p></details>` : ""}${d.c.mu ? H.imageMuscle(d.c.mu, "mu-r") : ""}
  ${d.qs.map((x) => `<div class="bl-pa"><div class="bl-pt"><h4>${esc(x.q.q)}</h4><output data-o="${x.k}">${fmt(x.v)} / ${fmt(x.q.pt)}</output></div><div data-lex>${repHtml(x.q.r)}</div>${d.t.trim() ? listeCles(x.cles, true) : ""}${x.q.e ? `<p class="rep-e" data-lex>${esc(x.q.e)}</p>` : ""}<label class="bl-cu"><span>Points</span><input type="range" min="0" max="${x.q.pt}" step="0.5" value="${x.v}" style="--p:${(100 * x.v) / x.q.pt}" data-acc="${x.k}" aria-label="Points pour : ${esc(x.q.q)}" aria-valuetext="${pts(x.v)} sur ${fmt(x.q.pt)}"></label></div>`).join("")}
  ${FICHE_AN[d.c.id] ? `<p class="cc-pts"><a href="${FICHE_AN[d.c.id]}">Revoir la fiche</a></p>` : ""}</section>`;
const corrQcm = (d) => `<section class="cc-cor" id="ccc-${d.n}">${teteCorr(d, "QCM")}<p class="bl-calc">${pl(d.bon, "exacte cochée", "exactes cochées")} sur ${d.ex} (${d.bon ? "+" : ""}${fmt(d.bon)}), ${pl(d.faux, "inexacte cochée", "inexactes cochées")} (${fmt(-0.5 * d.faux)}) : <b>${pts(d.brut)} sur ${d.ex}</b>${d.brut < 0 ? ", compté zéro" : ""}, soit ${fmt(d.g)}/20.</p>
  <ol class="bl-co" data-lex>${d.l.map((p, i) => { const c = d.sel.includes(i), e = p.v === null ? ["conf", "À confirmer auprès des enseignants : ni comptée, ni pénalisée", ""] : p.v ? (c ? ["oui", "Exacte, cochée", "+1"] : ["manque", "Exacte, non cochée", "0"]) : c ? ["non", "Inexacte, cochée", "−0,5"] : ["", "Inexacte, non cochée", "0"]; return `<li class="${e[0]}"><span class="k" aria-hidden="true">${lettre(i)}</span><div><p>${esc(p.t)}</p><p class="bl-st"><b>${e[1]}</b>${e[2] ? `<span>${e[2]}</span>` : ""}</p>${p.e ? `<p class="bl-ex">${esc(p.e)}</p>` : ""}</div></li>`; }).join("")}</ol></section>`;
function corrPl(d, s) {
  const P = d.P, num = numPl(P), ok = Object.fromEntries(d.lab.map((x) => [x.i, x.ok]));
  const etat = (x, nom, t) => `<b>${esc(nom)}</b>${x.ok ? (s.acc[x.k] ? ` <small>· comptée juste</small> <button class="lienbtn" type="button" data-act="cc-acc" data-k="${x.k}">Annuler</button>` : t && sansAccent(t) !== sansAccent(nom) ? ` <small>(« ${esc(t)} »)</small>` : "") : `${t ? ` <small>· réponse donnée : « ${esc(t)} »</small>` : ` <small>· sans réponse</small>`} <button class="lienbtn" type="button" data-act="cc-acc" data-k="${x.k}">Compter juste</button>`}`;
  const [titre, vuePl] = H.titreVue(P.pl);
  return `<section class="cc-cor" id="ccc-${d.n}">${teteCorr(d, "Schéma à légender")}<div class="cc-pl"><figure class="fig pl-fig cc-fig" data-pl="${P.pl.id}">${H.svgPlanche(P.pl.id, { num, classe: (i) => (!P.idx.includes(i) ? "pl-off" : ok[i] ? "ok" : "ko") })}<figcaption>${esc(P.pl.l)}</figcaption></figure>
    <div><ol class="cc-res un">${d.lab.map((x) => `<li class="${x.ok ? "oui" : "non"}"><span class="pl-n">${esc(num(x.i))}</span><span>${etat(x, P.pl.cibles[x.i].n, x.t.trim())}</span></li>`).join("")}</ol>
    <p class="bl-bt">Bonus : titre et vue</p><ul class="cc-res un">${d.bonus.map((x) => `<li class="${x.ok ? "oui" : "non"}"><span class="pl-n">${x.k === "tt" ? "T" : "V"}</span><span>${etat(x, x.k === "tt" ? titre : vuePl, (s.rep[x.k] || "").trim())} <small>· 0,5 point</small></span></li>`).join("")}</ul></div></div></section>`;
}
/* version papier : sujet à la disposition officielle, corrigé sur une page à part ; hors de l'appli Android (impression absente) */
async function imprimerCC(id) {
  const sj = sujetDe(id);
  if (!sj) return;
  const P = partsDe(sj), num = P.pl ? numPl(P) : null, lignes = (n) => `<div class="im-l" style="height:${n * 8}mm"></div>`;
  let z = $("impression");
  if (!z) { z = document.createElement("section"); z.id = "impression"; document.body.append(z); }
  z.innerHTML = `<h1>${esc(sj.t)}</h1><p class="im-s">Anatomie musculo-squelettique · P2 · S1 · Entraînement</p>
    ${P.red.length ? `<h2>Partie I – Questions rédactionnelles</h2><p>Chaque question rédactionnelle est notée sur 20 points.</p>${P.red.map((c, n) => `<div class="im-q"><h3>Question ${n + 1} (20 points)</h3><p>${esc(c.en)}</p>${lignes(n === 0 ? 20 : 26)}</div>`).join("")}` : ""}
    ${P.qcm.length ? `<h2 class="im-p">Partie II – QCM (20 points)</h2><p>Il y a de 1 à ${P.qcm.length} réponses possibles. Entourer les bonnes réponses.</p><p>Barème à points négatifs : +1 point par proposition exacte cochée ; −0,5 point par proposition inexacte cochée ; 0 point pour une proposition exacte non cochée.</p><p><b>Parmi ces propositions, lesquelles sont exactes ?</b></p><ol class="im-o" type="A">${P.qcm.map((p) => `<li>${esc(p.t)}</li>`).join("")}</ol>` : ""}
    ${P.pl ? `<h2 class="im-p">Partie III – Schéma à légender (20 points)</h2><p>Légender les ${P.idx.length} structures anatomiques indiquées : 2 points par réponse exacte. Ajouter le titre et la vue du schéma (1 point bonus).</p><div class="im-pl">${H.svgPlanche(P.pl.id, { muet: true, num, classe: (i) => (P.idx.includes(i) ? "" : "pl-off") })}<ol>${ordrePl(P).map(() => `<li></li>`).join("")}</ol></div><p class="im-tv">Titre :</p><p class="im-tv">Vue :</p>` : ""}
    <h1 class="im-p">Corrigé</h1>${P.red.map((c, n) => `<h3>Question ${n + 1} : ${esc(c.sc)}</h3><dl>${c.qs.map((q) => `<div><dt>${esc(q.q)} (${pts(q.pt)})</dt><dd>${esc(q.r)}</dd></div>`).join("")}</dl>`).join("")}
    ${P.qcm.length ? `<h3>QCM</h3><p>Exactes : ${P.qcm.map((p, i) => (p.v === 1 ? lettre(i) : "")).filter(Boolean).join(", ")}.${P.qcm.some((p) => p.v === null) ? ` À confirmer : ${P.qcm.map((p, i) => (p.v === null ? lettre(i) : "")).filter(Boolean).join(", ")}.` : ""}</p><ol class="im-o" type="A">${P.qcm.map((p) => `<li>${esc(p.e || (p.v ? "Exacte." : "Inexacte."))}</li>`).join("")}</ol>` : ""}
    ${P.pl ? `<h3>Schéma : ${esc(P.pl.t)}</h3><ol class="im-c">${ordrePl(P).map((i) => `<li>${esc(P.pl.cibles[i].n)}</li>`).join("")}</ol>` : ""}`;
  const img = z.querySelector("svg image");
  if (img) { const i = new Image(); i.src = img.getAttribute("href"); try { await i.decode(); } catch (e) {} }
  const titre = document.title;
  document.title = sj.t;
  document.documentElement.classList.add("imprime");
  const fin = () => { document.documentElement.classList.remove("imprime"); document.title = titre; z.innerHTML = ""; removeEventListener("afterprint", fin); };
  addEventListener("afterprint", fin);
  window.print();
}

/* ---------- QCM ----------
   Deux entraînements sur les chapitres choisis : au format de l'examen (15 propositions, correction à la fin : sujet « q ») et question par
   question (cours à choix unique ou multiple, muscles : origine, terminaison, fonction, innervation ; propositions exactes ou non). */
const QCFG = { src: "tout", chs: new Set(), n: 20 };
const SRC = { cours: "Cours", muscles: "Muscle", props: "Exact ou non" };
let choixOuvert = false;
function qFiltres() { return QS.filter((q) => vu(q.ch) && (QCFG.src === "tout" || q.src === QCFG.src) && (!QCFG.chs.size || QCFG.chs.has(q.ch))); }
function vueQcm() {
  const h = $("v-qcm");
  if (SER.qcm) { rendreSerie(h); return; }
  const r = reponses(), err = QS.filter((q) => vu(q.ch) && r[q.id] && !r[q.id].j);
  const seg = (nom, k, l) => `<div class="reglage"><span class="rg-l" id="rg-${k}">${nom}</span><div class="seg plein" role="group" aria-labelledby="rg-${k}">${l.map(([v, t]) => `<button type="button" data-act="q-cfg" data-k="${k}" data-v="${v}" aria-pressed="${String(QCFG[k]) === String(v)}">${t}</button>`).join("")}</div></div>`;
  const dispo = qFiltres().length, vues = QS.filter((q) => vu(q.ch) && r[q.id]).length, tot = QS.filter((q) => vu(q.ch)).length;
  const nCh = QCFG.chs.size, libCh = !nCh ? "Tous les chapitres" : nCh === 1 ? NOMS[[...QCFG.chs][0]] : pl(nCh, "chapitre");
  const pr = H.props.filter((p) => p.v !== null && vu(p.ch) && (!nCh || QCFG.chs.has(p.ch))), prVues = pr.filter((p) => r["v-" + p.id]).length, der = S.cc.filter((x) => x.id === "q" || x.id === "p2").slice(-3).reverse();
  h.innerHTML = `<div class="fhead"><h2>QCM</h2><p>${vues} / ${tot} questions vues${err.length ? " · " + pl(err.length, "erreur") + " à reprendre" : ""}</p></div>
  <div class="reglage q-chx"><span class="rg-l">Chapitres</span><details class="choix" id="q-chs"${choixOuvert ? " open" : ""}><summary><span>${esc(libCh)}</span>${ico("b", "chev")}</summary><div class="lchips"><button type="button" data-act="q-ch" data-v="" aria-pressed="${!nCh}">Tous</button>${chsVus().map((c) => `<button type="button" data-act="q-ch" data-v="${c}" aria-pressed="${QCFG.chs.has(c)}">${esc(COURTS[c])}</button>`).join("")}</div></details></div>
  <div class="panneaux">
  <section class="panneau" aria-labelledby="qcm-t1"><h3 id="qcm-t1">Format de l'examen</h3><p class="aide">${Math.min(15, pr.length)} propositions, plusieurs exactes, correction à la fin. Les propositions manquées ou jamais vues passent en premier.</p>
    <ul class="bl-bar"><li><b>+1</b><span>exacte cochée</span></li><li><b>−0,5</b><span>inexacte cochée</span></li><li><b>0</b><span>exacte oubliée</span></li></ul>
    <p class="q-vu">${prVues} / ${pl(pr.length, "proposition vue", "propositions vues")}</p>
    <div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="cc-go" data-id="q">Commencer : ${pl(Math.min(15, pr.length), "proposition")}</button></div>
    ${der.length ? `<h4 class="pan-s">Derniers résultats</h4><ul class="resultats">${der.map((x) => `<li><span>${esc(x.d || "")}</span><b>${fmt(sur20(x))}/20</b><small></small></li>`).join("")}</ul>` : ""}
  </section>
  <section class="panneau" aria-labelledby="qcm-t2"><h3 id="qcm-t2">Question par question</h3><p class="aide">Correction après chaque question ; les questions jamais vues et les erreurs passent en premier.</p>
    ${seg("Questions", "src", [["tout", "Tout"], ["cours", "Cours"], ["muscles", "Muscles"], ["props", "Vrai-faux"]])}
    ${seg("Nombre", "n", [[10, "10"], [20, "20"], [40, "40"], [999, "Toutes"]])}
    <div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="q-go"${dispo ? "" : " disabled"}>S'entraîner : ${pl(Math.min(dispo, QCFG.n), "question")}</button><button class="btn" type="button" data-act="erreurs"${err.length ? "" : " disabled"}>Mes erreurs (${err.length})</button></div>
  </section></div>`;
}

/* ---------- cartes ---------- */
const KCFG = { paquet: "mus", ch: "", rev: false };
const chsMus = () => chsVus().filter((ch) => H.muscles.some((m) => m.ch === ch));
const PAQ = { def: ["Définitions", () => chsVus().filter((ch) => H.lexique.some((t) => t.ch === ch))], mus: ["Muscles", chsMus], chif: ["Chiffres", () => chsVus().filter((ch) => H.chiffres.some((c) => c.ch === ch))], cas: ["Sujets", chsCas] };
function cartesDe(tout) {
  const ok = (c) => vu(c.ch) && (!KCFG.ch || c.ch === KCFG.ch);
  let l;
  if (KCFG.paquet === "def") l = H.lexique.filter(ok).map(carteDef);
  else if (KCFG.paquet === "mus") l = H.muscles.filter(ok).map(carteMus);
  else if (KCFG.paquet === "chif") l = H.chiffres.filter(ok).map(carteChif);
  else l = H.cas.filter(ok).flatMap((c) => c.qs.map((_, i) => carteCas(c, i)));
  return KCFG.rev && !tout ? l.filter((c) => aRevoir(c.key)) : l;
}
const carteDef = (t) => ({ k: "f", key: "l:" + t.id, ch: t.ch, tag: "Définition · " + NOMS[t.ch], recto: esc(t.t), verso: `<span data-lex>${esc(t.d)}</span>${t.c ? `<span class="ct">${esc(t.c)}</span>` : ""}${t.m ? `<span class="ct"><b>Mnémo</b> ${esc(t.m)}</span>` : ""}`, sauf: t.id });
/* carte d'un muscle : nom et situation au recto ; origine, terminaison, fonction et innervation en forme courte au verso */
const ORTF = [["O", "Origine"], ["T", "Terminaison"], ["F", "Fonction"], ["I", "Innervation"]];
const carteMus = (m) => ({ k: "f", key: "m:" + m.id, ch: m.ch, tag: "Muscle · " + COURTS[m.ch], recto: `${H.imageMuscle(m.id, "mu-c")}<span>${esc(m.n)}</span>`, verso: `<span class="cv-l cv-m">${ORTF.filter(([k]) => m.c[k]).map(([k, t]) => `<span><b>${t}</b>${esc(m.c[k])}</span>`).join("")}</span>` });
const carteChif = (c) => ({ k: "f", key: "n:" + sansAccent(c.q).replace(/[^a-z0-9]+/g, "-").slice(0, 50), ch: c.ch, tag: "Chiffre · " + NOMS[c.ch], recto: esc(c.q), verso: `<b>${esc(c.r)}</b>${c.m ? `<span class="ct"><b>Mnémo</b> ${esc(c.m)}</span>` : ""}` });
const carteCas = (c, i) => { const q = c.qs[i]; return { k: "f", key: cleCas(c, i), ch: c.ch, tag: "Sujet · " + COURTS[c.ch], recto: esc(q.d), verso: `<span class="cv-r" data-lex>${repHtml(q.r).replace(/<(\/?)(ul|li)/g, "<$1span").replace(/<span class="rep-l">/, '<span class="cv-l">')}</span>${q.m ? `<span class="ct"><b>Mnémo</b> ${esc(q.m)}</span>` : ""}` }; };
function vueCartes() {
  const h = $("v-cartes");
  if (SER.cartes) { rendreSerie(h); return; }
  const l = cartesDe(), tous = cartesDe(true);
  const nv = tous.filter((c) => !S.f[c.key]).length, rv = tous.filter((c) => aRevoir(c.key)).length, sues = tous.filter((c) => su(c.key)).length;
  h.innerHTML = `<div class="fhead"><h2>Cartes</h2><p>${((n) => (n ? pl(n, "carte sue", "cartes sues") : "Aucune carte sue"))(Object.keys(S.f).filter(su).length)} · répétition espacée</p></div>
    <div class="panneaux"><section class="panneau" aria-label="Paquet de cartes">
    <div class="reglage"><span class="rg-l" id="rg-paquet">Paquet</span><div class="seg plein" role="group" aria-labelledby="rg-paquet">${["mus", "def", "chif", "cas"].map((k) => `<button type="button" data-act="k-paquet" data-v="${k}" aria-pressed="${KCFG.paquet === k}">${PAQ[k][0]}</button>`).join("")}</div></div>
    <div class="reglage"><span class="rg-l">Chapitre</span><label class="choix-w"><span class="vh">Chapitre</span><select class="choix-l" data-chg="k-ch"><option value="">Tous les chapitres</option>${PAQ[KCFG.paquet][1]().map((c) => `<option value="${c}"${KCFG.ch === c ? " selected" : ""}>${esc(NOMS[c])}</option>`).join("")}</select></label></div>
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

/* ---------- séries (questions, cartes, rappel) ---------- */
const itemQ = (q) => ({ k: "q", q, ordre: q.src === "props" ? [0, 1] : shuf(q.o.map((_, i) => i)), sel: [], fini: false });
const itemR = (c, i) => ({ k: "r", cas: c, i, key: cleCas(c, i), ch: c.ch, txt: "", ouvert: false });
function lancer(v, items, o) {
  if (!items.length) { toast("Aucune question dans cette sélection"); return; }
  if (v === "annales" && location.hash !== "#annales") history.replaceState(null, "", "#annales");
  SER[v] = Object.assign({ items, i: 0, res: [], retour: v, titre: "Question", debut: Date.now() }, o || {});
  if (vue !== v) location.hash = "#" + v; else { afficher(); scrollTo({ top: 0 }); }
}
const hote = () => $("v-" + vue);
function rendreSerie(h) {
  const s = SER[vue];
  if (s.bilan) { h.innerHTML = bilanSerie(s); lierTout(h); return; }
  const it = s.items[s.i], n = s.items.length;
  const tete = `<div class="serie-tete"><p>${it.k === "f" ? "Carte" : "Question"} ${s.i + 1} / ${n}</p><button class="lienbtn" type="button" data-act="quitter" style="padding:8px 0">Quitter</button></div>${meter(100 * s.i / n)}`;
  h.innerHTML = `<div class="serie-c">${tete}${it.k === "q" ? corpsQ(it, s) : it.k === "f" ? corpsF(it) : corpsR(it)}</div>`;
  if (it.k !== "f" || it.tourne) lierTout(h);
  if (it.k === "f" && it.tourne && it.sauf) h.querySelectorAll(`.defx[data-def="${it.sauf}"]`).forEach((a) => a.replaceWith(a.textContent));
}
const lettre = (i) => "ABCDEFGHIJKLMNO"[i];
/** Marquer, revoir le cours, signaler : barre commune à tous les modules (compte.js). fini : question corrigée. */
const outilsQ = (q, fini) => { const C = window.Compte; return C && C.outilsQuestion ? C.outilsQuestion(ID, q.id, { ch: q.ch, t: q.q, corrigee: !!fini }) : ""; };
function corpsQ(it, s) {
  const q = it.q, fini = it.fini, vf = q.src === "props";
  const opts = it.ordre.map((k, i) => {
    const [t, bonne, pq] = q.o[k], coche = it.sel.includes(k);
    const cl = fini ? (bonne && coche ? " juste" : bonne ? " manque" : coche ? " fausse" : " terne") : "";
    const et = fini ? (bonne ? (coche ? "juste" : "à cocher") : coche ? "faux" : "") : "";
    return `<button class="opt${cl}" type="button" data-act="opt" data-k="${k}" aria-pressed="${coche}"${fini ? " disabled" : ""}><span class="k">${lettre(i)}</span><span>${esc(t)}${et && !vf ? ` <span class="et">(${et})</span>` : ""}${fini && pq ? `<span class="pq" data-lex>${esc(pq)}</span>` : ""}</span></button>`;
  }).join("");
  const ok = fini && juste(it);
  const fb = fini ? `<div class="fb ${ok ? "bien" : "mal"}" aria-live="polite"><b>${ok ? "Juste" : "Faux"}</b>${q.e ? `<p data-lex>${esc(q.e)}</p>` : ""}${q.mu ? `<div class="fb-mu">${H.imageMuscle(q.mu, "mu-r")}<dl>${ORTF.filter(([k]) => H.muscle[q.mu].c[k]).map(([k, t]) => `<div><dt>${t}</dt><dd>${esc(H.muscle[q.mu].c[k])}</dd></div>`).join("")}</dl></div>` : ""}</div>` : "";
  const pied = `<div class="pied-s">${fini ? `<button class="btn btn-primary" type="button" data-act="suivant">${s.i + 1 < s.items.length ? "Suivante" : "Voir le bilan"}</button>` : q.multi ? `<button class="btn btn-primary" type="button" data-act="valider"${it.sel.length ? "" : " disabled"}>Valider</button>` : ""}</div>`;
  return `<p class="etiq"><b>${vf ? "Exact ou non" : q.multi ? "Plusieurs réponses" : "Choix unique"}</b><span>${vf ? "" : SRC[q.src] + " · "}${esc(NOMS[q.ch])}</span></p><h2 class="qtxt">${esc(q.q)}</h2><p class="consigne">${vf ? "Cette proposition est-elle exacte ?" : q.multi ? "Plusieurs réponses exactes." : "Une seule réponse exacte."}</p><div class="opts">${opts}</div>${fb}${outilsQ(q, fini)}${pied}`;
}
const juste = (it) => it.q.o.every((o, k) => !!o[1] === it.sel.includes(k));
function corpsF(it) {
  const aide = it.tourne && it.sauf && AIDES[it.sauf] ? `<button class="btn" type="button" data-def="${it.sauf}" style="margin-top:10px">Expliquer autrement</button>` : "";
  return `<button class="carte-d${it.tourne ? " retournee" : ""}" type="button" data-act="tourner" style="margin-top:10px"><span class="ctag">${esc(it.tag)}</span><span class="cq">${it.recto}</span>${it.tourne ? `<span class="ca">${it.verso}</span>` : `<span class="chint">Appuyer pour voir la réponse</span>`}</button>${aide}${it.tourne ? piedJuge() : ""}`;
}
const piedJuge = () => `<div class="pied-s"><div class="juge3"><button class="btn j0" type="button" data-act="juge" data-n="0">À revoir</button><button class="btn" type="button" data-act="juge" data-n="1">Difficile</button><button class="btn j2" type="button" data-act="juge" data-n="2">Su</button></div></div>`;
function corpsR(it) {
  const q = it.cas.qs[it.i], cles = it.ouvert ? clesDe(it.txt, q) : [];
  return `<p class="etiq"><b>Rappel actif</b><span>${esc(NOMS[it.ch])}</span></p><div class="vign"><p>${esc(it.cas.en)}</p></div><h2 class="qtxt">${esc(q.q)}</h2>
    <label class="consigne" for="rap">Réponse (facultative par écrit)</label><textarea class="rappel" id="rap"${it.ouvert ? " readonly" : ""} placeholder="Quelques mots suffisent">${esc(it.txt)}</textarea>
    ${it.ouvert ? `<div class="fb bien"><b>Réponse attendue</b><div data-lex>${repHtml(q.r)}</div>${listeCles(cles, !!it.txt.trim())}${q.e ? `<p data-lex>${esc(q.e)}</p>` : ""}${q.m ? `<p class="mn">Mnémo : ${esc(q.m)}</p>` : ""}</div>${piedJuge()}` : `<div class="pied-s"><button class="btn btn-primary" type="button" data-act="comparer">Comparer à la réponse attendue</button></div>`}`;
}
function validerQ(it) {
  if (it.fini) return;
  it.fini = true;
  const ok = juste(it), s = SER[vue];
  s.res[s.i] = ok;
  try { if (window.Compte) window.Compte.noterReponse(ID, it.q.id, ok, { ch: it.q.ch, t: it.q.q }); } catch (e) {}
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
const corrige = (it, ok) => { const q = it.q; return `<details class="corrige ${ok ? "ok" : "ko"}"><summary><b>${ok ? "Juste" : "Faux"}</b><span>${esc(q.q)}</span></summary><ul data-lex>${q.o.map((o, k) => { const c = it.sel.includes(k); return `<li>${o[1] ? "<b>" : ""}${esc(o[0])}${o[1] ? "</b> (réponse juste)" : c ? " (réponse donnée)" : ""}${!o[1] && c && o[2] ? " : " + esc(o[2]) : ""}</li>`; }).join("")}</ul>${q.e ? `<p data-lex>${esc(q.e)}</p>` : ""}${outilsQ(q, true)}</details>`; };


/* jeux (jeux.js) */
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
  else if (act === "pas") allerPas(b.closest(".etp"), +b.dataset.n);
  else if (act === "pas-plus" || act === "pas-moins") { const et = b.closest(".etp"); allerPas(et, +et.dataset.pas + (act === "pas-plus" ? 1 : -1)); }
  else if (act.startsWith("w-")) actionWidget(act, b);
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
  else if (act === "verif-ch") { SER.qcm = null; lancer("qcm", shuf(QS.filter((q) => q.ch === b.dataset.ch)).slice(0, 10).map(itemQ)); }
  else if (act === "rs-voir") { const sp = document.createElement("span"); sp.dataset.lex = ""; sp.textContent = reponseRs(b.dataset.r); b.replaceWith(sp); lierTout(sp.parentElement); }
  else if (act === "acc-tout") { const v = b.closest(".dview"), l = [...v.querySelectorAll("details.acc-i")], ouvrir = !l.every((d) => d.open); l.forEach((d) => { d.open = ouvrir; }); b.textContent = libTout(v); }
  else if (act === "effacer") { const z = document.createElement("div"); z.className = "tip"; z.setAttribute("role", "alert"); z.innerHTML = `<p>Effacer les blocs acquis, les cartes, les notes des sujets blancs et les résultats des jeux de ce module ? Les réponses aux QCM restent dans « À revoir » et « Mes erreurs ».</p><div class="btns" style="margin:0"><button class="btn btn-danger" type="button" data-act="effacer2">Effacer</button><button class="btn" type="button" data-act="annuler">Annuler</button></div>`; b.replaceWith(z); z.querySelector("button").focus(); }
  else if (act === "effacer2") { S.b = []; S.f = {}; S.qbest = S.qn = null; S.cc = []; S.j = {}; save(); rafraichir(); toast("Progression effacée"); }
  else if (act === "annuler") rafraichir();
  else if (act === "cas-mode") { CFG.mode = b.dataset.v; if (arg.length) history.replaceState(null, "", "#annales"); arg = []; rafraichir(); }
  else if (act === "cas-go") {
    const l = casFiltres();
    if (CFG.mode === "reflexes") lancer("annales", shuf(l.flatMap((c) => c.qs.map((_, i) => carteCas(c, i)))));
    else lancer("annales", l.flatMap((c) => c.qs.map((_, i) => itemR(c, i))));
  }
  else if (act === "voir-rep") { const z = b.closest("[data-cas]"), c = CAS[z.dataset.cas], i = +z.dataset.i; z.querySelector("dd").innerHTML = contenuRep(c, c.qs[i], i); lierTout(z); }
  else if (act === "juge-tab") { const z = b.closest("[data-cas]"), c = CAS[z.dataset.cas], i = +z.dataset.i; juger(cleCas(c, i), +b.dataset.n); z.querySelector(".etat-p").outerHTML = point(cleCas(c, i)); b.parentElement.innerHTML = boutonsJuge(cleCas(c, i)); const et = document.querySelector(`#cas-${c.id} .acc-etats`); if (et) et.innerHTML = etatsCas(c); const t = document.querySelector("#v-annales .fhead p"); if (t) { const ks = CQ(); t.textContent = ks.filter(su).length + " / " + ks.length + " réponses sues"; } }
  else if (act === "q-cfg") { const v = b.dataset.v; QCFG[b.dataset.k] = /^\d+$/.test(v) ? +v : v; rafraichir(); }
  else if (act === "q-ch") { const v = b.dataset.v; if (!v) QCFG.chs.clear(); else if (QCFG.chs.has(v)) QCFG.chs.delete(v); else QCFG.chs.add(v); choixOuvert = true; rafraichir(); const x = hote().querySelector(`[data-act="q-ch"][data-v="${v}"]`); if (x) x.focus({ preventScroll: true }); }
  else if (act === "q-go") { const r = reponses(), p = (q) => (r[q.id] ? (r[q.id].j ? 2 : 0) : 1); lancer("qcm", shuf(qFiltres()).sort((a, c) => p(a) - p(c)).slice(0, QCFG.n).map(itemQ)); }
  else if (act === "erreurs") { const r = reponses(); lancer("qcm", shuf(QS.filter((q) => vu(q.ch) && r[q.id] && !r[q.id].j)).map(itemQ)); }
  else if (act === "k-paquet") { KCFG.paquet = b.dataset.v; if (KCFG.ch && !PAQ[KCFG.paquet][1]().includes(KCFG.ch)) KCFG.ch = ""; rafraichir(); }
  else if (act === "k-go") lancer("cartes", shuf(cartesDe()));
  else if (act === "k-go20") { const p = (c) => (aRevoir(c.key) ? 0 : !S.f[c.key] ? 1 : su(c.key) ? 3 : 2); lancer("cartes", shuf(cartesDe()).sort((a, c) => p(a) - p(c)).slice(0, 20)); }
  else if (act === "cc-go") lancerCC(b.dataset.id, !!b.dataset.force);
  else if (act.startsWith("cc-")) actionCC(act, b);
  else if (!s) return;
  else if (act === "quitter") { SER[vue] = null; afficher(); scrollTo({ top: 0 }); }
  else if (act === "opt") {
    const it = s.items[s.i], k = +b.dataset.k;
    if (it.fini) return;
    if (it.q.multi) { const i = it.sel.indexOf(k); if (i >= 0) it.sel.splice(i, 1); else it.sel.push(k); }
    else it.sel = [k];
    if (!it.q.multi) { validerQ(it); return; }
    hote().querySelectorAll(".opt").forEach((x) => x.setAttribute("aria-pressed", String(it.sel.includes(+x.dataset.k))));
    const v = hote().querySelector('[data-act="valider"]');
    if (v) v.disabled = !it.sel.length;
  }
  else if (act === "valider") validerQ(s.items[s.i]);
  else if (act === "suivant") suivant();
  else if (act === "tourner") { const it = s.items[s.i]; it.tourne = true; rendreSerie(hote()); }
  else if (act === "comparer") { const it = s.items[s.i]; it.txt = $("rap").value; it.ouvert = true; rendreSerie(hote()); hote().querySelector(".fb").scrollIntoView({ block: "nearest", behavior: doux() }); }
  else if (act === "juge") { const it = s.items[s.i], n = +b.dataset.n; juger(it.key, n); s.res[s.i] = n; if (n === 0 && !it.deuxieme && s.items.length < 80) s.items.push(Object.assign({}, it, { tourne: false, ouvert: false, txt: "", deuxieme: true })); suivant(); }
  else if (act === "refaire") { const l = s.items.filter((x, i) => x.k === "q" && s.res[i] !== true).map((x) => itemQ(x.q)); SER[vue] = null; lancer(vue, l); }
});
/* sujets blancs : choix d'un sujet, copie, correction */
function actionCC(act, b) {
  if (act === "cc-duree") { DUREE = +b.dataset.v; try { localStorage.setItem(CLE_DUREE, String(DUREE)); } catch (e) {} rafraichir(); const x = hote().querySelector(`[data-act="cc-duree"][data-v="${DUREE}"]`); if (x) x.focus({ preventScroll: true }); return; }
  if (act === "cc-reprendre") { const c = copieEnCours(); if (c) ouvrirCC(c); return; }
  if (act === "cc-jeter") { jeterCopie(); rafraichir(); toast("Copie supprimée"); return; }
  if (act === "cc-annuler") { CFG.conf = ""; CFG.de = null; rafraichir(); return; }
  if (act === "cc-imprimer") { imprimerCC(b.dataset.id); return; }
  const s = SER.annales;
  if (!s || !s.cc) return;
  const h = hote(), redire = () => { const y = scrollY; rendreCC(h); scrollTo({ top: y }); };
  const sortir = () => { const r = s.retour, m = s.mode; quitterCC(); if (m) CFG.mode = m; if (r && r !== "annales") { location.hash = "#" + r; return; } history.replaceState(null, "", "#annales"); afficher(); scrollTo({ top: 0 }); };
  if (act === "cc-quitter") sortir();
  else if (act === "cc-aller") { const x = $("ccc-" + b.dataset.n); if (x) x.scrollIntoView({ block: "start", behavior: doux() }); }
  else if (act === "cc-acc") { s.acc[b.dataset.k] = !s.acc[b.dataset.k]; redire(); majNoteCC(); }
  else if (s.bilan) return;
  else if (act === "cc-partie") { const x = $("bl-" + b.dataset.n); if (x) x.scrollIntoView({ block: "start", behavior: doux() }); }
  else if (act === "cc-opt") {
    const l = (s.rep.o = s.rep.o || []), k = +b.dataset.k, i = l.indexOf(k);
    if (i >= 0) l.splice(i, 1); else l.push(k);
    b.setAttribute("aria-pressed", String(i < 0));
    majNavCC(); garderCopie();
  }
  else if (act === "cc-fin") { const v = videsCC(s); if (!v) { terminerCC(); return; } s.alerte = "vide"; s.vides = v; redire(); alerteCC(); }
  else if (act === "cc-fin2") terminerCC();
  else if (act === "cc-sortir") {
    compterCC(s);
    if (s.ecoule < 60000 && !Object.values(s.rep).some((v) => String(v).trim())) { s.cc = false; jeterCopie(); clearInterval(tCC); SER.annales = null; if (s.mode) CFG.mode = s.mode; if (s.retour !== "annales") location.hash = "#" + s.retour; else { history.replaceState(null, "", "#annales"); afficher(); scrollTo({ top: 0 }); } return; }
    s.alerte = "quitter"; redire(); alerteCC();
  }
  else if (act === "cc-plus-tard") sortir();
  else if (act === "cc-abandon") { sortir(); jeterCopie(); rafraichir(); toast("Copie supprimée"); }
  else if (act === "cc-continuer") { s.alerte = ""; redire(); }
}
/* saisie de la copie ; à la correction, points d'une partie au curseur */
document.addEventListener("input", (e) => { if (e.target.type === "range") e.target.style.setProperty("--p", (100 * (e.target.value - e.target.min)) / (e.target.max - e.target.min)); });
let tFrappe = 0;
document.addEventListener("input", (e) => {
  const x = e.target, s = SER.annales;
  if (!x.dataset || !s || !s.cc) return;
  if (x.dataset.cc && !s.bilan) { s.rep[x.dataset.cc] = x.value; majNavCC(); clearTimeout(tFrappe); tFrappe = setTimeout(garderCopie, 600); }
  else if (x.dataset.acc && s.bilan) { s.acc[x.dataset.acc] = +x.value; majNoteCC(); }
});
document.addEventListener("change", (e) => { const s = SER.annales; if (e.target.dataset && e.target.dataset.acc && s && s.cc && s.bilan) { cartesCC(s, noteCC(s)); save(); } });
function majNoteCC() {
  const s = SER.annales, h = $("v-annales"), r = noteCC(s), e = S.cc[s.iRes];
  $("cc-n20").textContent = fmt(r.n20);
  for (const d of r.det) {
    const g = h.querySelector(`[data-g="${d.n}"]`), l = h.querySelector(`.bl-bil [data-n="${d.n}"]`);
    if (g) g.textContent = fmt(d.g);
    if (l) { l.querySelector("b").textContent = fmt(d.g) + "/20"; l.querySelector(".meter i").style.width = Math.min(100, (100 * d.g) / d.m) + "%"; }
    if (d.k === "red") for (const x of d.qs) { const o = h.querySelector(`[data-o="${x.k}"]`), c = h.querySelector(`input[data-acc="${x.k}"]`); if (o) o.textContent = fmt(x.v) + " / " + fmt(x.q.pt); if (c) c.setAttribute("aria-valuetext", pts(x.v) + " sur " + fmt(x.q.pt)); }
  }
  s.aNoter = true;
  if (e && e.id === s.sj.id) { e.s = Math.round(r.s * 100) / 100; save(); }
}
/* légendes : Entrée passe au champ suivant ; le champ actif met sa case en valeur */
document.addEventListener("keydown", (e) => {
  const x = e.target;
  if (e.key !== "Enter" || !x.dataset || !x.dataset.cc || x.tagName !== "INPUT") return;
  e.preventDefault();
  const l = [...document.querySelectorAll(".copie .cc-leg input")], n = l[l.indexOf(x) + 1];
  if (n) n.focus(); else x.blur();
});
document.addEventListener("focusin", (e) => {
  const x = e.target, m = x.dataset && /^l(\d+)$/.exec(x.dataset.cc || ""), f = m && x.closest(".cc-pl");
  if (f) { f.querySelectorAll(".pl-svg .on").forEach((g) => g.classList.remove("on")); f.querySelectorAll(`.pl-svg [data-i="${m[1]}"]`).forEach((g) => g.classList.add("on")); }
  suivreClavier();
});
document.addEventListener("focusout", () => setTimeout(suivreClavier));
/** Clavier du téléphone ouvert sur une légende (html[data-clavier]) : l'en-tête et la barre du bas laissent la place au schéma et au champ. */
function suivreClavier() {
  const x = document.activeElement, vv = window.visualViewport, R = document.documentElement, l = x && x.tagName === "INPUT" && x.closest(".copie .cc-leg, .jx-saisie");
  const oui = !!(l && vv && vv.height < 540 && innerWidth < 1000);
  if (vv) R.style.setProperty("--vvt", oui ? Math.round(vv.offsetTop) + "px" : "0px");
  R.toggleAttribute("data-clavier", oui);
  if (l && l.matches(".cc-leg")) requestAnimationFrame(montrerChamp);
}
/** Champ de légende en cours : gardé sous la barre et le schéma collés en haut, au-dessus de la barre du bas ou du clavier. */
function montrerChamp() {
  const x = document.activeElement, l = x && x.tagName === "INPUT" && x.closest(".copie .cc-leg"), barre = document.querySelector(".bl-tete");
  if (!l || !barre) return;
  const r = x.getBoundingClientRect(), f = l.parentNode.querySelector(".cc-fig").getBoundingClientRect(), onglets = document.querySelector(".mtabs"), t = onglets && onglets.getBoundingClientRect(), vv = window.visualViewport;
  const haut = 10 + (f.right > r.left ? Math.max(barre.getBoundingClientRect().bottom, f.bottom) : barre.getBoundingClientRect().bottom);
  let bas = vv ? vv.offsetTop + vv.height : innerHeight;
  if (t && t.top > haut) bas = Math.min(bas, t.top);
  const d = r.top < haut ? r.top - haut : Math.max(0, Math.min(r.bottom + 10 - bas, r.top - haut));
  if (d) scrollBy(0, d);
}
if (window.visualViewport) for (const n of ["resize", "scroll"]) visualViewport.addEventListener(n, suivreClavier);
/* planches des fiches, de la bulle et des copies : toucher une case (ou près de son point) met sa légende en valeur */
document.addEventListener("click", (e) => {
  const svg = e.target.closest && e.target.closest(".pl-svg");
  if (!svg || svg.closest("#v-jeux")) return;
  const fig = svg.closest(".pl-fig"), p = fig && H.planches[fig.dataset.pl];
  if (!p) return;
  const i = J.caseProche(svg, e, p);
  if (i < 0) return;
  const s = SER.annales, copie = fig.closest(".copie");
  if (copie && s && s.cc && i < 10) { const x = copie.querySelector(`[data-cc="l${i}"]`); if (x) x.focus(); }
  surligner(fig, i);
});
document.addEventListener("change", (e) => {
  const x = e.target, a = x.dataset && x.dataset.chg;
  if (!a) return;
  if (a === "cas-ch" || a === "cas-or") { CFG[a === "cas-ch" ? "ch" : "or"] = x.value; if (arg.length) history.replaceState(null, "", "#annales"); arg = []; }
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
    else if (e.key === "Enter" && document.activeElement.tagName !== "BUTTON" && document.activeElement.tagName !== "A") { const b = hote().querySelector('[data-act="suivant"]') || hote().querySelector('[data-act="valider"]:not(:disabled)'); if (b) { b.click(); e.preventDefault(); } }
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
  if (!c || t.clientX < 24 || t.clientX > innerWidth - 24 || e.target.closest(".pl-svg, .ms-svg, .wpr, input, textarea, select")) return;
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
