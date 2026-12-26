/* Biophysique : moteur de la page (résumé, annales corrigées, QCM, examen blanc, cartes, lexique et définitions), P1 et P2 révisables ensemble.
   Mise en page et séries reprises de la physiologie du SN (physio-sn/app.js), sans fiches, écoute ni lexique.
   État sur l'appareil (localStorage « biophysique », champ t), synchronisé par Compte.enregistrerModule.
   Chaque question corrigée passe par Compte.noterReponse : « À revoir », « Mes erreurs », maîtrise par chapitre. */
(function () {
"use strict";
const H = window.BIOPHY, ID = H.id;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const shuf = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const pl = (n, mot, plur) => n + " " + (n > 1 ? plur || mot + "s" : mot);
const R = window.Reglages;
const doux = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
const jour = (n) => { const d = new Date(); d.setDate(d.getDate() + (n || 0)); return d.toLocaleDateString("sv-SE"); };
const NOMS = H.chapitres, COURTS = H.courts, CHS = Object.keys(NOMS);
const QS = H.qcm.map((q) => Object.assign({}, q, { multi: q.o.filter((x) => x[1]).length > 1 }));

/* ---------- typographie : jamais de « ? », « ! », « : », « ; » seul en début de ligne (espace insécable à l'affichage) ---------- */
const INSEC = /(?<=\S) (?=[?!;:»])/g;
function insecables(racine) {
  const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (/^(TEXTAREA|SCRIPT|STYLE|INPUT)$/.test(n.parentNode && n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  for (let n = w.nextNode(); n; n = w.nextNode()) if (/ [?!;:»]|« /.test(n.data)) n.data = n.data.replace(INSEC, (m, i, t) => (t[i + 1] === ":" ? " " : " ")).replace(/« /g, "« ");
}
new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) insecables(n.nodeType === 1 ? n : n.parentNode || document.body); }).observe(document.body, { childList: true, subtree: true });

/* ---------- chapitres masqués par l'admin et année choisie (P1, P2 ou les deux) ---------- */
let masques = new Set();
function lireMasques(c) { masques = new Set(c && c.masques && Array.isArray(c.masques[ID]) ? c.masques[ID] : []); }
try { lireMasques(JSON.parse(localStorage.getItem("catalogue") || "null")); } catch (e) {}
let ANNEE = "tout";
try { const a = localStorage.getItem(ID + "-annee"); if (a === "P1" || a === "P2") ANNEE = a; } catch (e) {}
const vu = (ch) => !masques.has(ch) && (ANNEE === "tout" || H.annee[ch] === ANNEE);
const chsVus = () => CHS.filter(vu).sort((a, b) => H.annee[b].localeCompare(H.annee[a])); // P2 d'abord
const nomAn = (ch) => H.annee[ch] + " · " + NOMS[ch];

/* ---------- état ---------- */
const S = { t: 0, f: {}, qbest: null, qn: null, ex: [] };
function lireEtat() {
  try {
    const r = JSON.parse(localStorage.getItem(ID) || "null") || {}; // rien (remise à zéro faite sur un autre appareil) : état vide
    if (typeof r !== "object") return;
    S.t = Number(r.t) || 0;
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
function reponses() {
  const l = {};
  try { const r = JSON.parse(localStorage.getItem("revisions") || "{}"); for (const e of Object.values(r)) if (e && e.o === ID) l[e.q] = e; } catch (e) {}
  return l;
}
const su = (k) => !!(S.f[k] && S.f[k].b >= 2);
const aRevoir = (k) => !!(S.f[k] && (S.f[k].b === 0 || S.f[k].d <= jour()));
/* Maîtrise : part des questions dont la dernière réponse est juste (toutes années, chapitres non masqués) */
function maitrisePct() { const r = reponses(), l = QS.filter((q) => !masques.has(q.ch)); return l.length ? Math.round(100 * l.filter((q) => r[q.id] && r[q.id].j).length / l.length) : 0; }
function juger(k, n) {
  const e = S.f[k] || { b: 0, d: jour() };
  if (n === 2 && e.b >= 2 && e.d > jour()) return; // déjà sue et revue avant l'échéance : la prochaine révision ne s'éloigne pas
  e.b = n === 0 ? 0 : n === 1 ? Math.max(1, Math.min(e.b, 2)) : Math.min(5, Math.max(2, e.b + 1));
  e.d = jour(n === 0 ? 1 : n === 1 ? 2 : [1, 2, 4, 8, 16, 32][e.b]);
  S.f[k] = e;
  save();
}

/* ---------- outils d'affichage ---------- */
let toastT = 0;
function toast(m) { const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2200); }
function vibrer(ok) { try { if (R && R.lire().vibrations !== false && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ok ? 30 : [60, 40, 60]); } catch (e) {} }
const meter = (p) => `<div class="meter"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
const noteSur20 = (x) => (Math.round(x * 200) / 10).toString().replace(".", ",");
const seg = (nom, act, l, cour) => `<div class="reglage"><span class="rg-l" id="rg-${act}">${nom}</span><div class="seg plein" role="group" aria-labelledby="rg-${act}">${l.map(([v, t]) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${String(cour) === String(v)}">${t}</button>`).join("")}</div></div>`;
const barreAnnee = () => `<div class="modes bp-annee"><div class="seg" role="group" aria-label="Année">${[["tout", "P1 et P2"], ["P2", "P2"], ["P1", "P1"]].map(([v, t]) => `<button type="button" data-act="annee" data-v="${v}" aria-pressed="${ANNEE === v}">${t}</button>`).join("")}</div></div>`;
/* puces de chapitre : « Tous » puis chaque chapitre visible, avec le nombre d'éléments de la sélection */
/** Un seul chapitre à la fois : liste déroulante, avec le nombre de questions. */
const choixCh = (act, nb, actuel) => { const chs = chsVus(), tot = chs.reduce((t, c) => t + nb(c), 0); return `<label class="choix-w choix-seul"><span class="sr-only">Chapitre</span><select class="choix-l" data-chg="${act}"><option value="">Tous les chapitres (${tot})</option>${chs.map((c) => `<option value="${c}"${actuel === c ? " selected" : ""}>${H.annee[c]} · ${esc(NOMS[c])} (${nb(c)})</option>`).join("")}</select></label>`; };
const puces = (act, nb, actif, label) => { const chs = chsVus(), tot = chs.reduce((t, c) => t + nb(c), 0); return `<div class="lchips" role="group" aria-label="${label || "Chapitre"}"><button type="button" data-act="${act}" data-v="" aria-pressed="${actif("")}">Tous <small>${tot}</small></button>${chs.map((c) => `<button type="button" data-act="${act}" data-v="${c}" aria-pressed="${actif(c)}">${H.annee[c]} · ${esc(COURTS[c])} <small>${nb(c)}</small></button>`).join("")}</div>`; };
const noteV = (n) => (n ? `${n.v ? `<p class="bp-note verif"><b>À vérifier</b> ${esc(n.v)}</p>` : ""}${n.c ? `<p class="bp-note corr"><b>Corrigé</b> ${esc(n.c)}</p>` : ""}` : "");

/* ---------- définitions : mots du lexique soulignés (lexique.js), bulle Définition / Plus simple / Autrement / Tout ---------- */
const LEXL = H.lexique || [];
const LEX = Object.fromEntries(LEXL.map((t) => [t.id, t]));
const sansAccent = (x) => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[-’']/g, " ");
const sigle = (v) => /\d|[A-Z].*[A-Z]/.test(v);
const VAR = new Map(), formes = [];
for (const t of LEXL) for (const v of t.v) { VAR.set(sigle(v) ? v : v.toLowerCase(), t.id); formes.push(v); }
formes.sort((a, b) => b.length - a.length);
const RX = formes.length ? new RegExp("(^|[^\\p{L}\\p{N}])(" + formes.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[ \\u00a0]")).join("|") + ")(?=s?(?![\\p{L}\\p{N}]))", "giu") : null;
const trouver = (txt) => VAR.get(txt) || VAR.get(txt.replace(/\u00a0/g, " ").toLowerCase()) || null;
/* chaque terme n'est souligné qu'une fois par bloc ; un sigle n'est reconnu qu'en majuscules */
function lier(racine, sauf) {
  if (!RX) return;
  const deja = new Set(sauf || []);
  const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest("svg,button,a,h2,h3,h4,th,summary,textarea,.sanslex") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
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
const lierTout = (racine) => { if (racine) racine.querySelectorAll("[data-lex]").forEach((el) => lier(el)); };
let defOrigine = null, defId = null, facon = "def";
const CLE_AIDE = ID + "-aide", FACONS = [["def", "Définition"], ["simple", "Plus simple"], ["autre", "Autrement"], ["tout", "Tout"]];
try { const f = localStorage.getItem(CLE_AIDE); if (FACONS.some(([k]) => k === f)) facon = f; } catch (e) {}
const faconsDe = (t) => (t.s || t.a ? FACONS.filter(([k]) => (k !== "simple" || t.s) && (k !== "autre" || t.a)) : []);
function fermerDef(rendre) { const p = $("defpop"); if (!p || p.hidden) return; p.hidden = true; if (rendre && defOrigine && defOrigine.isConnected) defOrigine.focus(); }
function corpsDef(t, f) {
  const tout = f === "tout", bloc = (titre, txt, cl) => (txt ? `<p class="${cl}"><b>${titre}</b>${esc(txt)}</p>` : "");
  return (f === "def" || tout ? `<p>${esc(t.d)}</p>${bloc("Mnémotechnique", t.m, "mn")}` : "") + (f === "simple" || tout ? bloc("Plus simple", t.s, "pc fort") : "") + (f === "autre" || tout ? bloc("Autrement", t.a, "pc fort") : "");
}
function ouvrirDef(id, el) {
  const t = LEX[id], p = $("defpop");
  if (!t || !p) return;
  if (el && !p.contains(el)) defOrigine = el;
  defId = id;
  const l = faconsDe(t), f = l.some(([k]) => k === facon) ? facon : "def";
  p.innerHTML = `<button class="x" type="button" data-act="fermer-def" aria-label="Fermer la définition">×</button><h3>${esc(t.t)}</h3>${l.length ? `<div class="facons" role="group" aria-label="Explication">${l.map(([k, n]) => `<button type="button" data-act="facon" data-v="${k}" aria-pressed="${k === f}">${n}</button>`).join("")}</div>` : ""}<div class="def-c">${corpsDef(t, f)}</div><p class="lien"><a href="#lexique/${t.id}">Lexique</a>${vu(t.ch) ? ` · <a href="#resume/${t.ch}">Résumé : ${esc(H.annee[t.ch] + " · " + NOMS[t.ch])}</a>` : ""}</p>`;
  lier(p.querySelector(".def-c"), [id]);
  p.hidden = false;
  p.scrollTop = 0;
  p.setAttribute("aria-label", t.t);
  if (innerWidth >= 700) {
    const r = (defOrigine && defOrigine.isConnected ? defOrigine : document.body).getBoundingClientRect();
    const h = p.offsetHeight, w = p.offsetWidth, bas = r.bottom + 8 + h <= innerHeight - 8;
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
/* onglet Lexique : termes des chapitres visibles, recherche sans accents */
let lexF = "";
function vueLexique() {
  const h = $("v-lexique");
  if (!h.querySelector("#lx-q")) {
    h.innerHTML = `<div class="fhead"><h2>Lexique</h2><p id="lx-n"></p></div>${barreAnnee()}<div class="lexbar"><input id="lx-q" type="search" placeholder="Chercher un terme" aria-label="Chercher un terme" autocomplete="off"></div><div id="lx-liste"></div>`;
    $("lx-q").addEventListener("input", (e) => { lexF = e.target.value; listeLex(); });
  } else h.querySelector(".bp-annee").outerHTML = barreAnnee();
  if (arg[0] && LEX[arg[0]] && lexF) { lexF = ""; $("lx-q").value = ""; }
  listeLex(arg[0] && LEX[arg[0]] ? arg[0] : "");
}
const IC_AIDE = `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .9-1 1.6v.3M12 17h.01"/></svg>`;
function listeLex(cible) {
  const f = sansAccent(lexF).trim(), z = $("lx-liste"), tc = cible && LEX[cible];
  const ok = (t) => vu(t.ch) && (!f || sansAccent(t.t + " " + t.v.join(" ") + " " + t.d).includes(f));
  const entree = (t) => `<div id="lx-${t.id}"${t.id === cible ? ' class="cible"' : ""}><dt><span>${esc(t.t)}</span>${t.s || t.a ? `<button class="lx-aide" type="button" data-def="${t.id}" aria-label="Expliquer autrement : ${esc(t.t)}" title="Expliquer autrement">${IC_AIDE}</button>` : ""}</dt><dd data-lex>${esc(t.d)}${t.m ? `<span class="mn">Mnémo : ${esc(t.m)}</span>` : ""}</dd></div>`;
  const grp = chsVus().map((ch) => [ch, LEXL.filter((t) => t.ch === ch && ok(t))]).filter(([, l]) => l.length), n = grp.reduce((s, [, l]) => s + l.length, 0);
  z.innerHTML = !grp.length ? `<p class="vide-d">Aucun terme ne correspond à « ${esc(lexF.trim())} ».</p>`
    : (f ? `<p class="aide">${pl(n, "terme trouvé", "termes trouvés")}</p>` : barreAcc(`<p>${pl(grp.length, "chapitre")}</p>`))
    + `<div class="acc">${grp.map(([ch, l]) => accordeon("lx-" + ch, "", esc(NOMS[ch]), H.annee[ch] + " · " + pl(l.length, "terme"), `<dl class="lex">${l.map(entree).join("")}</dl>`, "", { ouvert: !!f || !!(tc && tc.ch === ch) })).join("")}</div>`;
  $("lx-n").textContent = pl(chsVus().reduce((s, ch) => s + LEXL.filter((t) => t.ch === ch).length, 0), "terme");
  z.querySelectorAll("dd[data-lex]").forEach((dd) => lier(dd, [dd.parentElement.id.slice(3)]));
  majTout($("v-lexique"));
}

/* ---------- navigation ---------- */
const VUES = ["resume", "annales", "qcm", "cartes", "lexique"];
let vue = "", arg = [];
const SER = {};
function lireHash() { const [v, ...a] = decodeURIComponent(location.hash.replace(/^#/, "")).split("/"); return [VUES.includes(v) ? v : "resume", a]; }
/** Maîtrise du module en bas de la barre latérale (ordinateur), comme dans les autres modules. */
function maitriseLaterale() {
  const nav = document.querySelector(".mtabs"), p = maitrisePct();
  let z = nav.querySelector(".mt-prog");
  if (!z) { z = document.createElement("div"); z.className = "mt-prog"; nav.append(z); }
  z.innerHTML = `<p><span>Maîtrise du module</span><b>${p} %</b></p>${meter(p)}`;
}
function afficher(focus) {
  const [v, a] = lireHash(), change = v !== vue;
  vue = v; arg = a;
  for (const x of VUES) $("v-" + x).hidden = x !== v;
  document.querySelectorAll(".mtabs a").forEach((l) => { if (l.dataset.v === v) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current"); });
  fermerDef();
  maitriseLaterale();
  ({ resume: vueResume, annales: vueAnnales, qcm: vueQcm, cartes: vueCartes, lexique: vueLexique })[v]();
  if (v !== "lexique" && !SER[v]) lierTout($("v-" + v));
  document.title = ({ resume: "Biophysique", annales: "Annales · Biophysique", lexique: "Lexique · Biophysique", qcm: "QCM · Biophysique", cartes: "Cartes · Biophysique" })[v] + " · EOPour les nuls";
  const cible = (v === "resume" && a[0] && $("rs-" + a[0])) || (v === "lexique" && a[0] && $("lx-" + a[0]));
  if (cible && cible.matches("details")) cible.open = true; // lien vers un chapitre du résumé : ouvert
  if (cible) cible.scrollIntoView({ block: "start" });
  else if (change || focus) scrollTo({ top: 0 });
  if (focus && !cible) $("vue").focus({ preventScroll: true });
}
const rafraichir = () => { const y = scrollY; afficher(); scrollTo({ top: y }); };
addEventListener("hashchange", () => afficher(true));

/* ---------- résumé : un accordéon par chapitre (l'essentiel, tableaux à connaître, questions à rédiger), P2 puis P1 ---------- */
let rsMasque = false;
const tableau = (t) => `<div class="bp-tab"><h4>${esc(t[2])}</h4><table class="stack"><thead><tr>${t[3].map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${t[4].map((l) => `<tr>${l.map((c, i) => `<td data-l="${esc(t[3][i])}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>${t[5] ? `<p class="bp-note ${/^Corrigé/.test(t[5]) ? "corr" : "verif"}">${esc(t[5])}</p>` : ""}</div>`;
/* accordéons du résumé : une ligne par chapitre ou par sujet, ouverte au toucher ; état gardé le temps de la visite (styles : viscere/style.css) */
const ouverts = new Set();
const FLECHE = (d, cl) => `<svg class="ico ${cl || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const accordeon = (cle, n, titre, sous, corps, id, o) => `<details class="acc-i" data-acc="${cle}"${id ? ` id="${id}"` : ""}${(o && o.ouvert) || ouverts.has(cle) ? " open" : ""}><summary>${n ? `<span class="acc-n" aria-hidden="true">${n}</span>` : ""}<span class="acc-t"><b>${titre}</b>${sous ? `<small>${sous}</small>` : ""}</span>${FLECHE("M6 9l6 6 6-6", "chev")}</summary><div class="acc-c">${corps}</div></details>`;
const libTout = (h) => { const l = [...h.querySelectorAll("details.acc-i")]; return l.length && l.every((d) => d.open) ? "Tout replier" : "Tout déplier"; };
const barreAcc = (gauche) => `<div class="acc-barre">${gauche}<button class="lienbtn" type="button" data-act="acc-tout">Tout déplier</button></div>`;
const interMasque = () => `<label class="inter"><input type="checkbox" data-act="rs-masque"${rsMasque ? " checked" : ""}><span>Masquer les réponses</span></label>`;
function majTout(h) { const b = h.querySelector('[data-act="acc-tout"]'); if (b) b.textContent = libTout(h); }
document.addEventListener("toggle", (e) => {
  const d = e.target;
  if (d.id === "q-chs") { choixOuvert = d.open; return; }
  if (!d.matches || !d.matches("details.acc-i[data-acc]")) return;
  if (d.open) ouverts.add(d.dataset.acc); else ouverts.delete(d.dataset.acc);
  const v = d.closest(".dview");
  if (v) majTout(v);
}, true);
function vueResume() {
  const h = $("v-resume"), chs = chsVus();
  const ligne = (r) => `<div><dt>${esc(r[2])}</dt><dd>${rsMasque ? `<button class="voile" type="button" data-act="rs-voir" data-r="${r[0]}">Voir la réponse</button>` : esc(r[3])}</dd></div>`;
  const chapitre = (ch, i) => {
    const red = H.redigees.filter((r) => r[1] === ch), tabs = H.tableaux.filter((t) => t[1] === ch), nq = QS.filter((q) => q.ch === ch).length, ess = H.essentiel[ch] || [];
    return accordeon("e-" + ch, i + 1, esc(NOMS[ch]), [ess.length && pl(ess.length, "point clé", "points clés"), tabs.length && pl(tabs.length, "tableau", "tableaux"), red.length && pl(red.length, "question à rédiger", "questions à rédiger")].filter(Boolean).join(" · "),
      `${ess.length ? `<ul class="rs-l" data-lex>${ess.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${tabs.map(tableau).join("")}
      ${red.length ? `<h4 class="rs-g">Questions à rédiger</h4><dl class="rs-qa" data-lex>${red.map(ligne).join("")}</dl>` : ""}
      <div class="btns"><button class="btn btn-sm" type="button" data-act="verif-ch" data-ch="${ch}">S'entraîner : ${pl(Math.min(10, nq), "QCM")} de ce chapitre</button></div>`, "rs-" + ch);
  };
  const annees = ["P2", "P1"].map((a) => [a, chs.filter((c) => H.annee[c] === a)]).filter(([, l]) => l.length);
  h.innerHTML = `<div class="fhead"><h2>Résumé</h2><p>${ANNEE === "tout" ? "Programme de P2 et de P1, qui tombent tous deux au partiel" : esc(H.sources[ANNEE])}</p></div>${barreAnnee()}
    ${barreAcc(interMasque())}${annees.map(([a, l]) => `${annees.length > 1 ? `<h3 class="acc-g">${a}</h3>` : ""}<div class="acc">${l.map(chapitre).join("")}</div>`).join("")}
    <button class="lienbtn" type="button" data-act="effacer">Effacer ma progression dans ce module</button>`;
  majTout(h);
}

/* ---------- annales : questions des documents avec leur réponse (corrigée si fausse, note « Corrigé ») ; QCM : réponses exactes seulement ---------- */
const ACFG = { mode: "tableau", ch: "", rev: false, masque: true };
const AN = Object.fromEntries(H.annales.map((a) => [a.id, a]));
const okA = (ch) => vu(ch) && (!ACFG.ch || ch === ACFG.ch);
function anFiltrees() { let l = H.annales.filter((a) => okA(a.ch)); if (ACFG.rev) l = l.filter((a) => !su(a.id) || aRevoir(a.id)); return l; }
function qcmFiltres() { const rp = reponses(); let l = QS.filter((q) => okA(q.ch)); if (ACFG.rev) l = l.filter((q) => !(rp[q.id] && rp[q.id].j)); return l; }
const corr = (c) => (c ? `<p class="bp-note corr"><b>Corrigé</b> ${esc(c.charAt(0).toUpperCase() + c.slice(1))}</p>` : "");
const repAn = (a) => (a.tab ? `<table class="stack bp-antab"><thead><tr>${a.tab[0].map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${a.tab[1].map((l) => `<tr>${l.map((c, i) => `<td data-l="${esc(a.tab[0][i])}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>` : `<p class="bp-rep" data-lex>${esc(a.r)}</p>`) + corr(a.c);
const point = (k) => `<span class="etat-p${su(k) ? " su" : S.f[k] ? " rev" : ""}" title="${su(k) ? "Su" : S.f[k] ? "À revoir" : "Pas encore vu"}"></span>`;
const boutonsJuge = (k) => `<button class="btn btn-sm" type="button" data-act="juge-tab" data-n="0" aria-pressed="${!!S.f[k] && !su(k)}">À revoir</button><button class="btn btn-sm" type="button" data-act="juge-tab" data-n="2" aria-pressed="${su(k)}">Su</button>`;
const contenuRep = (a) => `${repAn(a)}<span class="btns juge-t">${boutonsJuge(a.id)}</span>`;
const blocAn = (a) => `<div class="cq2" data-an="${a.id}"><dt>${point(a.id)} <span data-lex>${esc(a.q)}</span></dt><dd>${ACFG.masque ? `<button class="voile" type="button" data-act="voir-rep">Voir la réponse</button>` : contenuRep(a)}</dd></div>`;
const contenuCorr = (q) => `<ul class="bp-corr" data-lex>${q.o.filter((o) => o[1]).map((o) => `<li>${esc(o[0])}</li>`).join("")}</ul>${q.n && q.n.c ? corr(q.n.c) : ""}`;
const blocQcm = (q, rp) => `<div class="cq2" data-q="${q.id}"><dt><span class="etat-p${rp[q.id] ? (rp[q.id].j ? " su" : " rev") : ""}"></span> <span data-lex>${esc(q.q)}</span></dt><dd>${ACFG.masque ? `<button class="voile" type="button" data-act="voir-corr">Voir la réponse</button>` : contenuCorr(q)}</dd></div>`;
function vueAnnales() {
  const h = $("v-annales");
  if (SER.annales) { rendreSerie(h); return; }
  if (ACFG.ch && !vu(ACFG.ch)) ACFG.ch = "";
  const qcmMode = ACFG.mode === "qcm", rp = reponses();
  const tous = H.annales.filter((a) => vu(a.ch)), lA = anFiltrees(), lQ = qcmMode ? qcmFiltres() : [];
  const modes = [["tableau", "Questions à rédiger"], ["qcm", "QCM"], ["rappel", "Rappel"], ["sujet", "Sujet"]];
  const aide = {
    tableau: "Questions à rédiger des documents de P2 et de P1, avec la réponse du document.",
    qcm: "Questions des documents avec la ou les réponses exactes.",
    rappel: "Répondre par écrit, puis comparer à la réponse du document.",
    sujet: "Toutes les questions à rédiger de la sélection à la suite, puis correction question par question. Note sur 20 d'après la correction : Su = 1 point, Difficile = 0,5." }[ACFG.mode];
  const parCh = (l, f) => { const chs = chsVus().filter((ch) => l.some((e) => e.ch === ch)); return barreAcc(`<p>${pl(l.length, "question")}</p>`) + `<div class="acc">${chs.map((ch) => { const x = l.filter((e) => e.ch === ch); return accordeon("a-" + ACFG.mode + "-" + ch, "", esc(NOMS[ch]), H.annee[ch] + " · " + pl(x.length, "question"), `<dl class="cq2">${x.map(f).join("")}</dl>`, "", { ouvert: chs.length === 1 }); }).join("")}</div>`; };
  const n = qcmMode ? lQ.length : lA.length;
  h.innerHTML = `<div class="fhead"><h2>Annales</h2><p>${tous.filter((a) => su(a.id)).length} / ${tous.length} réponses sues</p></div>${barreAnnee()}
    <div class="modes"><div class="seg plein" role="group" aria-label="Mode">${modes.map(([k, t]) => `<button type="button" data-act="an-mode" data-v="${k}" aria-pressed="${ACFG.mode === k}">${t}</button>`).join("")}</div></div>
    ${choixCh("an-ch", (c) => (qcmMode ? QS : H.annales).filter((q) => q.ch === c).length, ACFG.ch)}
    <div class="bp-inter"><label class="inter"><input type="checkbox" data-act="an-rev"${ACFG.rev ? " checked" : ""}><span>${qcmMode ? "Pas encore réussies seulement" : "Non sues seulement"}</span></label>${ACFG.mode === "tableau" || qcmMode ? `<label class="inter"><input type="checkbox" data-act="an-masque"${ACFG.masque ? " checked" : ""}><span>Masquer les réponses</span></label>` : ""}</div>
    <p class="aide">${aide}</p>`
    + (!n ? `<p class="vide-d">${ACFG.rev ? "Tout est su dans cette sélection." : "Aucune question dans cette sélection."}</p>`
      : ACFG.mode === "tableau" ? parCh(lA, blocAn)
      : qcmMode ? `${parCh(lQ, (q) => blocQcm(q, rp))}<div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="an-qcm">S'entraîner sur ces ${pl(n, "question")}</button></div>`
      : `<div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="an-go">Commencer : ${pl(n, "question")}</button></div>`);
}
const itemR = (a) => ({ k: "r", a, key: a.id, ch: a.ch, txt: "", ouvert: false });
function corpsR(it) {
  return `<p class="etiq"><b>${SER[vue] && SER[vue].sujet ? "Sujet complet" : "Rappel actif"}</b><span>${esc(nomAn(it.ch))}</span></p><p class="qtxt bp-qtxt" data-lex>${esc(it.a.q)}</p>
    <label class="consigne" for="rap">Réponse (facultative par écrit)</label><textarea class="rappel" id="rap"${it.ouvert ? " readonly" : ""} placeholder="Quelques mots suffisent">${esc(it.txt)}</textarea>
    ${it.ouvert ? `<div class="fb bien"><b>Réponse</b>${repAn(it.a)}</div><div class="pied-s"><div class="juge3"><button class="btn j0" type="button" data-act="juge" data-n="0">À revoir</button><button class="btn" type="button" data-act="juge" data-n="1">Difficile</button><button class="btn j2" type="button" data-act="juge" data-n="2">Su</button></div></div>` : `<div class="pied-s"><button class="btn btn-primary" type="button" data-act="comparer">Voir la réponse</button></div>`}`;
}
/* sujet complet : chaque question vaut 1 point (Su 1, Difficile 0,5, À revoir 0), note ramenée sur 20 */
function bilanSujet(s) {
  const l = s.items.map((x, i) => [x, s.res[i]]).filter(([x]) => x.k === "r" && !x.deuxieme), pts = (r) => (r === 2 ? 1 : r === 1 ? 0.5 : 0);
  const moy = l.length ? l.reduce((t, [, r]) => t + pts(r), 0) / l.length : 0;
  return `<div class="serie-c qend"><h2>Sujet terminé</h2><p class="big">${noteSur20(moy)}<small> / 20</small></p><p class="sub">Note d'après la correction de chaque question : Su = 1 point, Difficile = 0,5, À revoir = 0.</p>
    <div class="btns"><button class="btn btn-primary" type="button" data-act="quitter">Retour</button></div>
    <h3 class="groupe-t">Par question</h3><div class="bilan-l">${l.map(([x, r]) => `<div><span>${esc(x.a.q)}</span>${meter(100 * pts(r))}<b>${String(pts(r)).replace(".", ",")}</b></div>`).join("")}</div></div>`;
}

/* ---------- QCM ---------- */
const QCFG = { chs: new Set(), n: 20, exn: 30 };
const qFiltres = () => QS.filter((q) => vu(q.ch) && (!QCFG.chs.size || QCFG.chs.has(q.ch)));
let choixOuvert = false; // liste des chapitres dépliée
function vueQcm() {
  const h = $("v-qcm");
  if (SER.qcm) { rendreSerie(h); return; }
  for (const c of [...QCFG.chs]) if (!vu(c)) QCFG.chs.delete(c);
  const r = reponses(), tous = QS.filter((q) => vu(q.ch)), err = tous.filter((q) => r[q.id] && !r[q.id].j);
  const dispo = qFiltres().length, vues = tous.filter((q) => r[q.id]).length;
  const ne = Math.min(QCFG.exn, tous.length);
  const nCh = QCFG.chs.size, libCh = !nCh ? "Tous les chapitres" : nCh === 1 ? NOMS[[...QCFG.chs][0]] : pl(nCh, "chapitre");
  h.innerHTML = `<div class="fhead"><h2>QCM</h2><p>${vues} / ${tous.length} questions vues${err.length ? " · " + pl(err.length, "erreur") + " à reprendre" : ""}</p></div>${barreAnnee()}
  <div class="panneaux">
  <section class="panneau" aria-labelledby="qcm-t1"><h3 id="qcm-t1">Entraînement</h3><p class="aide">Correction après chaque question ; les questions jamais vues et les erreurs passent en premier.</p>
    <div class="reglage"><span class="rg-l">Chapitres</span><details class="choix" id="q-chs"${choixOuvert ? " open" : ""}><summary><span>${esc(libCh)} <span class="bp-nb">(${pl(dispo, "question")})</span></span>${FLECHE("M6 9l6 6 6-6", "chev")}</summary>${puces("q-ch", (c) => QS.filter((q) => q.ch === c).length, (c) => (c ? QCFG.chs.has(c) : !QCFG.chs.size), "Chapitres")}</details></div>
    ${seg("Nombre", "q-n", [[10, "10"], [20, "20"], [40, "40"], [999, "Toutes"]], QCFG.n)}
    <div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="q-go"${dispo ? "" : " disabled"}>S'entraîner : ${pl(Math.min(dispo, QCFG.n), "question")}</button><button class="btn" type="button" data-act="erreurs"${err.length ? "" : " disabled"}>Mes erreurs (${err.length})</button></div>
  </section>
  <section class="panneau" id="examen" aria-labelledby="qcm-t2"><h3 id="qcm-t2">Examen blanc</h3>
    <p class="aide">${ANNEE === "tout" ? "P1 et P2 mélangées, dans la proportion du nombre de questions." : "Questions de " + ANNEE + " seulement."} Une minute par question, correction à la fin. Une question vaut 1 point si toutes les bonnes réponses sont cochées et aucune fausse ; le barème du partiel peut être différent.</p>
    ${seg("Questions", "ex-n", [[20, "20"], [30, "30"], [50, "50"]], QCFG.exn)}
    <div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="ex-go"${ne ? "" : " disabled"}>Commencer l'examen blanc</button></div>
    ${S.ex.length ? `<h4 class="pan-s">Derniers résultats</h4><ul class="resultats">${S.ex.slice(-5).reverse().map((e) => `<li><span>${esc(e.d || "")}${e.a && e.a !== "tout" ? " · " + esc(e.a) : ""}</span><b>${noteSur20(e.s / e.n)}/20</b><small>${e.s} sur ${e.n}</small></li>`).join("")}</ul>` : ""}
  </section></div>`;
}

/* ---------- cartes : questions rédigées et lignes des tableaux à connaître ---------- */
const KCFG = { paquet: "red", ch: "", rev: false };
function cartesDe(tout) {
  const ok = (ch) => vu(ch) && (!KCFG.ch || ch === KCFG.ch);
  let l;
  if (KCFG.paquet === "red") l = H.redigees.filter((r) => ok(r[1])).map((r) => ({ k: "f", key: r[0], ch: r[1], tag: nomAn(r[1]), recto: esc(r[2]), verso: esc(r[3]) }));
  else l = H.tableaux.filter((t) => ok(t[1])).flatMap((t) => t[4].map((li, i) => ({ k: "f", key: t[0] + ":" + i, ch: t[1], tag: H.annee[t[1]] + " · " + t[2], recto: esc(li[0]),
    verso: li.slice(1).map((c, j) => `<span class="bp-kv"><small>${esc(t[3][j + 1])}</small> ${esc(c)}</span>`).join("") })));
  return KCFG.rev && !tout ? l.filter((c) => aRevoir(c.key)) : l;
}
function vueCartes() {
  const h = $("v-cartes");
  if (SER.cartes) { rendreSerie(h); return; }
  if (KCFG.ch && !vu(KCFG.ch)) KCFG.ch = "";
  const l = cartesDe(), tous = cartesDe(true);
  const nv = tous.filter((c) => !S.f[c.key]).length, rv = tous.filter((c) => aRevoir(c.key)).length, sues = tous.filter((c) => su(c.key)).length;
  h.innerHTML = `<div class="fhead"><h2>Cartes</h2><p>${((n) => (n ? pl(n, "carte sue", "cartes sues") : "Aucune carte sue"))(Object.keys(S.f).filter(su).length)} · répétition espacée</p></div>${barreAnnee()}
    <div class="panneaux"><section class="panneau" aria-label="Paquet de cartes">
    ${seg("Paquet", "k-paquet", [["red", "Questions à rédiger"], ["tab", "Chiffres et tableaux"]], KCFG.paquet)}
    <div class="reglage"><span class="rg-l" id="rg-kch">Chapitre</span>${choixCh("k-ch", (c) => (KCFG.paquet === "red" ? H.redigees.filter((r) => r[1] === c).length : H.tableaux.filter((t) => t[1] === c).reduce((n, t) => n + t[4].length, 0)), KCFG.ch)}</div>
    <div class="k-stats" role="list"><div role="listitem"><b>${nv}</b><span>Nouvelles</span></div><div role="listitem" class="${rv ? "rev" : ""}"><b>${rv}</b><span>À revoir</span></div><div role="listitem" class="${sues ? "su" : ""}"><b>${sues}</b><span>Sues</span></div></div>
    <label class="inter"><input type="checkbox" data-act="k-rev"${KCFG.rev ? " checked" : ""}><span>À revoir aujourd'hui seulement</span></label>
    ${l.length ? `<div class="panneau-pied"><button class="btn btn-primary" type="button" data-act="k-go">Commencer : ${pl(l.length, "carte")}</button>${l.length > 20 ? `<button class="btn" type="button" data-act="k-go20">20 cartes, les moins sues</button>` : ""}</div>` : `<p class="vide-d">Aucune carte dans cette sélection.</p>`}
    </section></div>`;
}

/* ---------- séries (questions, cartes, examen) ---------- */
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
  const tete = `<div class="serie-tete"><p>${it.k === "f" ? "Carte" : "Question"} ${s.i + 1} / ${n}</p>${s.exam ? `<span class="chrono" id="chrono" role="timer"></span>` : ""}<button class="lienbtn" type="button" data-act="quitter" style="padding:8px 0">${s.exam ? "Abandonner" : "Quitter"}</button></div>${meter(100 * s.i / n)}`;
  h.innerHTML = `<div class="serie-c">${tete}${it.k === "q" ? corpsQ(it, s) : it.k === "r" ? corpsR(it) : corpsF(it)}</div>`;
  lierTout(h);
  if (s.exam) majChrono();
}
const lettre = (i) => "ABCDEFGH"[i];
const juste = (it) => it.q.o.every((o, k) => !!o[1] === it.sel.includes(k));
/** Marquer, revoir le cours, signaler : barre commune à tous les modules (compte.js). fini : question corrigée. */
const outilsQ = (q, fini) => { const C = window.Compte; return C && C.outilsQuestion ? C.outilsQuestion(ID, q.id, { ch: q.ch, t: q.q, corrigee: !!fini }) : ""; };
function corpsQ(it, s) {
  const q = it.q, fini = it.fini && !s.exam;
  const opts = it.ordre.map((k, i) => {
    const [t, bonne] = q.o[k], coche = it.sel.includes(k);
    const cl = fini ? (bonne && coche ? " juste" : bonne ? " manque" : coche ? " fausse" : " terne") : "";
    const et = fini ? (bonne ? (coche ? "juste" : "à cocher") : coche ? "faux" : "") : "";
    return `<button class="opt${cl}" type="button" data-act="opt" data-k="${k}" aria-pressed="${coche}"${fini ? " disabled" : ""}><span class="k">${lettre(i)}</span><span>${esc(t)}${et ? ` <span class="et">(${et})</span>` : ""}</span></button>`;
  }).join("");
  const ok = fini && juste(it);
  const fb = fini ? `<div class="fb ${ok ? "bien" : "mal"}" aria-live="polite"><b>${ok ? "Juste" : "Faux"}</b>${q.e ? `<p data-lex>${esc(q.e)}</p>` : ""}${noteV(q.n)}</div>` : "";
  const nav = s.exam ? `<div class="exam-n" aria-label="Questions">${s.items.map((x, i) => `<button type="button" data-act="ex-i" data-n="${i}" class="${x.sel.length ? "fait" : ""}${i === s.i ? " cour" : ""}" aria-label="Question ${i + 1}">${i + 1}</button>`).join("")}</div>` : "";
  const pied = s.exam
    ? `<div class="pied-s"><button class="btn" type="button" data-act="ex-prec"${s.i ? "" : " disabled"}>Précédente</button>${s.i + 1 < s.items.length ? `<button class="btn btn-primary" type="button" data-act="ex-suiv">Suivante</button>` : `<button class="btn btn-primary" type="button" data-act="ex-fin">Terminer</button>`}</div>${s.confirme ? `<div class="tip" role="alert"><p>${s.confirme}</p><div class="btns" style="margin:0"><button class="btn btn-primary" type="button" data-act="ex-fin2">Terminer maintenant</button><button class="btn" type="button" data-act="ex-continuer">Continuer</button></div></div>` : ""}${nav}${s.i + 1 < s.items.length ? `<button class="lienbtn" type="button" data-act="ex-fin">Terminer l'examen</button>` : ""}`
    : `<div class="pied-s">${fini ? `<button class="btn btn-primary" type="button" data-act="suivant">${s.i + 1 < s.items.length ? "Suivante" : "Voir le bilan"}</button>` : q.multi ? `<button class="btn btn-primary" type="button" data-act="valider"${it.sel.length ? "" : " disabled"}>Valider</button>` : ""}</div>`;
  return `<p class="etiq"><b>${q.multi ? "QCM" : "Choix unique"}</b><span>${esc(nomAn(q.ch))}</span></p><h3 class="qtxt">${esc(q.q)}</h3><p class="consigne">${q.multi ? "Plusieurs réponses exactes." : "Une seule réponse exacte."}</p><div class="opts">${opts}</div>${fb}${outilsQ(q, fini)}${pied}`;
}
function corpsF(it) {
  return `<button class="carte-d${it.tourne ? " retournee" : ""}" type="button" data-act="tourner" style="margin-top:10px"><span class="ctag">${esc(it.tag)}</span><span class="cq">${it.recto}</span>${it.tourne ? `<span class="ca" data-lex>${it.verso}</span>` : `<span class="chint">Appuyer pour voir la réponse</span>`}</button>${it.tourne ? `<div class="pied-s"><div class="juge3"><button class="btn j0" type="button" data-act="juge" data-n="0">À revoir</button><button class="btn" type="button" data-act="juge" data-n="1">Difficile</button><button class="btn j2" type="button" data-act="juge" data-n="2">Su</button></div></div>` : ""}`;
}
function validerQ(it) {
  if (it.fini) return;
  it.fini = true;
  const ok = juste(it), s = SER[vue];
  s.res[s.i] = ok;
  try { if (window.Compte) window.Compte.noterReponse(ID, it.q.id, ok, { ch: it.q.ch, t: it.q.q }); } catch (e) {}
  vibrer(ok);
  rendreSerie(hote());
  try { localStorage.setItem("maitrise:" + ID, String(maitrisePct())); } catch (e) {}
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
const corrige = (it, ok) => { const q = it.q; return `<details class="corrige ${ok ? "ok" : "ko"}"><summary><b>${ok ? "Juste" : "Faux"}</b><span>${esc(q.q)}</span></summary><ul>${q.o.map((o, k) => { const c = it.sel.includes(k); return `<li>${o[1] ? "<b>" : ""}${esc(o[0])}${o[1] ? "</b> (exacte)" : c ? " (cochée, fausse)" : ""}</li>`; }).join("")}</ul>${q.e ? `<p data-lex>${esc(q.e)}</p>` : ""}${noteV(q.n)}${outilsQ(q, true)}</details>`; };
function bilanSerie(s) {
  if (s.sujet) return bilanSujet(s);
  const qs = s.items.map((x, i) => [x, s.res[i]]).filter(([x]) => x.k === "q"), ok = qs.filter(([, r]) => r === true).length;
  const cartes = s.items.length - qs.length, rev = s.items.filter((x, i) => x.k !== "q" && s.res[i] === 0).length;
  const faux = qs.filter(([, r]) => r !== true);
  return `<div class="serie-c qend"><h2>Série terminée</h2>${qs.length ? `<p class="big">${ok}<small> / ${qs.length}</small></p>` : ""}${cartes ? `<p>${pl(cartes, s.items[0].k === "r" ? "question" : "carte")} vue${cartes > 1 ? "s" : ""}, dont ${rev} à revoir.</p>` : ""}
    <div class="btns">${faux.length ? `<button class="btn btn-primary" type="button" data-act="refaire">Refaire ${pl(faux.length, "question manquée", "questions manquées")}</button>` : ""}<button class="btn${faux.length ? "" : " btn-primary"}" type="button" data-act="quitter">Retour</button></div>
    ${faux.length ? `<h3 class="groupe-t">À reprendre</h3>${faux.map(([x]) => corrige(x, false)).join("")}` : ""}</div>`;
}

/* examen blanc : questions des chapitres visibles, réparties par chapitre au prorata */
let tExam = 0;
function chronoExam() { clearInterval(tExam); tExam = setInterval(() => { const s = SER.qcm; if (!s || !s.exam || s.bilan) { clearInterval(tExam); return; } if (Date.now() >= s.fin) terminerExam(); else majChrono(); }, 1000); }
function majChrono() { const s = SER.qcm, c = $("chrono"); if (!s || !c) return; const r = Math.max(0, Math.round((s.fin - Date.now()) / 1000)); c.textContent = Math.floor(r / 60) + ":" + String(r % 60).padStart(2, "0"); c.classList.toggle("fin", r < 60); }
function composerExam(n) {
  const tous = QS.filter((q) => vu(q.ch)), l = [];
  n = Math.min(n, tous.length);
  for (const ch of chsVus()) { const qs = shuf(tous.filter((q) => q.ch === ch)); l.push(...qs.slice(0, Math.floor(n * qs.length / tous.length))); }
  for (const q of shuf(tous)) { if (l.length >= n) break; if (!l.includes(q)) l.push(q); }
  return shuf(l).map(itemQ);
}
function terminerExam() {
  const s = SER.qcm;
  if (!s || s.bilan) return;
  clearInterval(tExam);
  s.items.forEach((it, i) => { it.fini = true; s.res[i] = juste(it); try { if (window.Compte) window.Compte.noterReponse(ID, it.q.id, s.res[i], { ch: it.q.ch, t: it.q.q }); } catch (e) {} });
  const ok = s.res.filter(Boolean).length;
  S.ex.push({ d: new Date().toLocaleDateString("fr-FR"), s: ok, n: s.items.length, a: ANNEE });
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
    <div class="btns">${ok < n ? `<button class="btn btn-primary" type="button" data-act="refaire">Refaire les questions manquées</button>` : ""}<button class="btn${ok < n ? "" : " btn-primary"}" type="button" data-act="quitter">Retour</button></div>
    <h3 class="groupe-t">Par chapitre</h3><div class="bilan-l">${l.map(([ch, [a, b]]) => `<div><a href="#resume/${ch}">${esc(nomAn(ch))}</a>${meter(100 * a / b)}<b>${a}/${b}</b></div>`).join("")}</div>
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
  else if (act === "annee") { ANNEE = b.dataset.v; try { localStorage.setItem(ID + "-annee", ANNEE); } catch (x) {} rafraichir(); }
  else if (act === "rs-masque") { rsMasque = !rsMasque; rafraichir(); }
  else if (act === "acc-tout") { const v = b.closest(".dview"), l = [...v.querySelectorAll("details.acc-i")], ouvrir = !l.every((d) => d.open); l.forEach((d) => { d.open = ouvrir; }); b.textContent = libTout(v); }
  else if (act === "rs-voir") { const r = H.redigees.find((x) => x[0] === b.dataset.r); if (r) { const dd = b.parentElement; b.replaceWith(document.createTextNode(r[3])); lier(dd); } }
  else if (act === "verif-ch") lancer("qcm", shuf(QS.filter((q) => q.ch === b.dataset.ch)).slice(0, 10).map(itemQ));
  else if (act === "effacer") { const z = document.createElement("div"); z.className = "tip"; z.setAttribute("role", "alert"); z.innerHTML = `<p>Effacer les cartes et les examens blancs de ce module ? Les réponses aux QCM restent dans « À revoir » et « Mes erreurs ».</p><div class="btns" style="margin:0"><button class="btn btn-danger" type="button" data-act="effacer2">Effacer</button><button class="btn" type="button" data-act="annuler">Annuler</button></div>`; b.replaceWith(z); z.querySelector("button").focus(); }
  else if (act === "effacer2") { S.f = {}; S.qbest = S.qn = null; S.ex = []; save(); rafraichir(); toast("Progression effacée"); }
  else if (act === "annuler") rafraichir();
  else if (act === "q-n") { QCFG.n = +b.dataset.v; rafraichir(); }
  else if (act === "ex-n") { QCFG.exn = +b.dataset.v; rafraichir(); }
  else if (act === "q-ch") { const v = b.dataset.v; if (!v) QCFG.chs.clear(); else if (QCFG.chs.has(v)) QCFG.chs.delete(v); else QCFG.chs.add(v); choixOuvert = true; rafraichir(); const x = hote().querySelector(`[data-act="q-ch"][data-v="${v}"]`); if (x) x.focus({ preventScroll: true }); }
  else if (act === "q-go") { const r = reponses(), p = (q) => (r[q.id] ? (r[q.id].j ? 2 : 0) : 1); lancer("qcm", shuf(qFiltres()).sort((a, c) => p(a) - p(c)).slice(0, QCFG.n).map(itemQ)); }
  else if (act === "erreurs") { const r = reponses(); lancer("qcm", shuf(QS.filter((q) => vu(q.ch) && r[q.id] && !r[q.id].j)).map(itemQ)); }
  else if (act === "ex-go") lancer("qcm", composerExam(QCFG.exn), { exam: true });
  else if (act === "an-mode") { ACFG.mode = b.dataset.v; rafraichir(); }
  else if (act === "an-go") { const l = anFiltrees().map(itemR); lancer("annales", ACFG.mode === "sujet" ? l : shuf(l), { sujet: ACFG.mode === "sujet" }); }
  else if (act === "an-qcm") { const r = reponses(), p = (q) => (r[q.id] ? (r[q.id].j ? 2 : 0) : 1); lancer("qcm", shuf(qcmFiltres()).sort((a, c) => p(a) - p(c)).map(itemQ)); }
  else if (act === "voir-rep") { const z = b.closest("[data-an]"); z.querySelector("dd").innerHTML = contenuRep(AN[z.dataset.an]); lierTout(z); }
  else if (act === "voir-corr") { const z = b.closest("[data-q]"), q = QS.find((x) => x.id === z.dataset.q); if (q) { z.querySelector("dd").innerHTML = contenuCorr(q); lierTout(z); } }
  else if (act === "juge-tab") { const z = b.closest("[data-an]"), k = z.dataset.an; juger(k, +b.dataset.n); z.querySelector(".etat-p").outerHTML = point(k); b.parentElement.innerHTML = boutonsJuge(k); const t = document.querySelector("#v-annales .fhead p"); if (t) { const l = H.annales.filter((a) => vu(a.ch)); t.textContent = l.filter((a) => su(a.id)).length + " / " + l.length + " réponses sues"; } }
  else if (act === "k-paquet") { KCFG.paquet = b.dataset.v; rafraichir(); }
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
  else if (act === "comparer") { const it = s.items[s.i]; it.txt = $("rap").value; it.ouvert = true; rendreSerie(hote()); hote().querySelector(".fb").scrollIntoView({ block: "nearest", behavior: doux() }); }
  else if (act === "tourner") { const it = s.items[s.i]; it.tourne = true; rendreSerie(hote()); }
  else if (act === "juge") { const it = s.items[s.i], n = +b.dataset.n; juger(it.key, n); s.res[s.i] = n; if (n === 0 && !it.deuxieme && !s.sujet && s.items.length < 80) s.items.push(Object.assign({}, it, { tourne: false, ouvert: false, txt: "", deuxieme: true })); suivant(); }
  else if (act === "refaire") { const l = s.items.filter((x, i) => x.k === "q" && s.res[i] !== true).map((x) => itemQ(x.q)); SER[vue] = null; lancer(vue, l); }
  else if (act === "ex-i") { s.i = +b.dataset.n; s.confirme = ""; rendreSerie(hote()); }
  else if (act === "ex-prec") { s.i = Math.max(0, s.i - 1); s.confirme = ""; rendreSerie(hote()); scrollTo({ top: 0 }); }
  else if (act === "ex-suiv") { s.i = Math.min(s.items.length - 1, s.i + 1); s.confirme = ""; rendreSerie(hote()); scrollTo({ top: 0 }); }
  else if (act === "ex-fin") { const v = s.items.filter((x) => !x.sel.length).length; if (!v) { terminerExam(); return; } s.confirme = `${pl(v, "question")} sans réponse. Terminer l'examen ?`; rendreSerie(hote()); hote().querySelector("[role=alert]").scrollIntoView({ block: "nearest", behavior: doux() }); }
  else if (act === "ex-fin2") terminerExam();
  else if (act === "ex-continuer") { s.confirme = ""; rendreSerie(hote()); }
});
document.addEventListener("change", (e) => {
  const a = e.target.dataset && (e.target.dataset.act || e.target.dataset.chg);
  if (a === "an-ch") { ACFG.ch = e.target.value; rafraichir(); }
  else if (a === "k-ch") { KCFG.ch = e.target.value; rafraichir(); }
  else if (a === "k-rev") { KCFG.rev = e.target.checked; rafraichir(); }
  else if (a === "an-rev") { ACFG.rev = e.target.checked; rafraichir(); }
  else if (a === "an-masque") { ACFG.masque = e.target.checked; rafraichir(); }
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
  } else if (it.k === "r") { if (it.ouvert && /^[1-3]$/.test(e.key)) { const b = hote().querySelector(`[data-act="juge"][data-n="${+e.key - 1}"]`); if (b) b.click(); } }
  else if (!it.tourne && (e.key === " " || e.key === "Enter")) { const b = hote().querySelector('[data-act="tourner"]'); if (b) { b.click(); e.preventDefault(); } }
  else if (it.tourne && /^[1-3]$/.test(e.key)) { const b = hote().querySelector(`[data-act="juge"][data-n="${+e.key - 1}"]`); if (b) b.click(); }
});

/* ---------- démarrage et synchronisation ---------- */
addEventListener("catalogue", (e) => { const av = JSON.stringify([...masques]); lireMasques(e.detail); if (JSON.stringify([...masques]) !== av && !SER[vue]) rafraichir(); });
addEventListener("compte-pret", () => { const t = S.t; lireEtat(); if (S.t !== t && !SER[vue]) rafraichir(); });
try { localStorage.setItem("maitrise:" + ID, String(maitrisePct())); } catch (e) {}
addEventListener("scroll", () => { if (innerWidth >= 700) fermerDef(); }, { passive: true });
insecables(document.body);
afficher();
})();
