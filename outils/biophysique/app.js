/* Biophysique : moteur de la page (résumé, QCM, examen blanc, cartes), P1 et P2 révisables ensemble.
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
    const r = JSON.parse(localStorage.getItem(ID) || "null");
    if (!r || typeof r !== "object") return;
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
const seg = (nom, act, l, cour) => `<fieldset><legend>${nom}</legend><div class="seg">${l.map(([v, t]) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${String(cour) === String(v)}">${t}</button>`).join("")}</div></fieldset>`;
const barreAnnee = () => `<div class="modes bp-annee"><div class="seg" role="group" aria-label="Année">${[["tout", "P1 et P2"], ["P2", "P2"], ["P1", "P1"]].map(([v, t]) => `<button type="button" data-act="annee" data-v="${v}" aria-pressed="${ANNEE === v}">${t}</button>`).join("")}</div></div>`;
const noteV = (n) => (n ? `${n.v ? `<p class="bp-note verif"><b>À vérifier</b> ${esc(n.v)}</p>` : ""}${n.c ? `<p class="bp-note corr"><b>Corrigé</b> ${esc(n.c)}</p>` : ""}` : "");

/* ---------- navigation ---------- */
const VUES = ["resume", "qcm", "cartes"];
let vue = "", arg = [];
const SER = {};
function lireHash() { const [v, ...a] = decodeURIComponent(location.hash.replace(/^#/, "")).split("/"); return [VUES.includes(v) ? v : "resume", a]; }
function afficher(focus) {
  const [v, a] = lireHash(), change = v !== vue;
  vue = v; arg = a;
  for (const x of VUES) $("v-" + x).hidden = x !== v;
  document.querySelectorAll(".mtabs a").forEach((l) => { if (l.dataset.v === v) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current"); });
  ({ resume: vueResume, qcm: vueQcm, cartes: vueCartes })[v]();
  document.title = ({ resume: "Biophysique", qcm: "QCM · Biophysique", cartes: "Cartes · Biophysique" })[v] + " · EOPour les nuls";
  const cible = v === "resume" && a[0] && $("rs-" + a[0]);
  if (cible) cible.scrollIntoView({ block: "start" });
  else if (change || focus) scrollTo({ top: 0 });
  if (focus && !cible) $("vue").focus({ preventScroll: true });
}
const rafraichir = () => { const y = scrollY; afficher(); scrollTo({ top: y }); };
addEventListener("hashchange", () => afficher(true));

/* ---------- résumé : l'essentiel, tableaux à connaître et questions rédigées, chapitre par chapitre ---------- */
let rsMasque = false;
const tableau = (t) => `<div class="bp-tab"><h4>${esc(t[2])}</h4><table class="stack"><thead><tr>${t[3].map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${t[4].map((l) => `<tr>${l.map((c, i) => `<td data-l="${esc(t[3][i])}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>${t[5] ? `<p class="bp-note ${/^Corrigé/.test(t[5]) ? "corr" : "verif"}">${esc(t[5])}</p>` : ""}</div>`;
function vueResume() {
  const h = $("v-resume"), chs = chsVus();
  const ligne = (r) => `<div><dt>${esc(r[2])}</dt><dd>${rsMasque ? `<button class="voile" type="button" data-act="rs-voir" data-r="${r[0]}">Voir la réponse</button>` : esc(r[3])}</dd></div>`;
  h.innerHTML = `<div class="fhead"><h2>Résumé</h2></div>${barreAnnee()}
  <p class="rs-intro">${ANNEE === "tout" ? "Questions de P2 (cours 5 à 7) et de P1, qui tombent toutes deux au partiel." : esc(H.sources[ANNEE]) + "."} Pour chaque chapitre : l'essentiel, les tableaux à connaître et les questions à rédiger.</p>
  <nav class="chips rs-nav" aria-label="Chapitres">${chs.map((c) => `<a href="#resume/${c}">${H.annee[c]} · ${esc(COURTS[c])}</a>`).join("")}</nav>
  <div class="rs-tete"><h2 class="groupe-t">Chapitres</h2><button class="btn btn-sm" type="button" data-act="rs-masque" aria-pressed="${rsMasque}">${rsMasque ? "Afficher les réponses" : "Masquer les réponses"}</button></div>
  ${chs.map((ch) => {
    const red = H.redigees.filter((r) => r[1] === ch), tabs = H.tableaux.filter((t) => t[1] === ch), nq = QS.filter((q) => q.ch === ch).length;
    return `<article class="rs-ch bp-ch" id="rs-${ch}"><p class="bp-an">${H.annee[ch]}</p><h3>${esc(NOMS[ch])}</h3>
      ${H.essentiel[ch] ? `<ul>${H.essentiel[ch].map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${tabs.map(tableau).join("")}
      ${red.length ? `<h4 class="rs-g">Questions à rédiger</h4><dl class="rs-qa">${red.map(ligne).join("")}</dl>` : ""}
      <div class="btns"><button class="btn btn-sm" type="button" data-act="verif-ch" data-ch="${ch}">S'entraîner : ${pl(Math.min(10, nq), "QCM")} de ce chapitre</button></div></article>`;
  }).join("")}
  <button class="lienbtn" type="button" data-act="effacer">Effacer ma progression dans ce module</button>`;
}

/* ---------- QCM ---------- */
const QCFG = { chs: new Set(), n: 20, exn: 30 };
const qFiltres = () => QS.filter((q) => vu(q.ch) && (!QCFG.chs.size || QCFG.chs.has(q.ch)));
function vueQcm() {
  const h = $("v-qcm");
  if (SER.qcm) { rendreSerie(h); return; }
  for (const c of [...QCFG.chs]) if (!vu(c)) QCFG.chs.delete(c);
  const r = reponses(), tous = QS.filter((q) => vu(q.ch)), err = tous.filter((q) => r[q.id] && !r[q.id].j);
  const dispo = qFiltres().length, vues = tous.filter((q) => r[q.id]).length;
  const ne = Math.min(QCFG.exn, tous.length);
  h.innerHTML = `<div class="fhead"><h2>QCM</h2><p>${vues} / ${tous.length} questions vues</p></div>${barreAnnee()}
  <div class="two" style="padding-top:8px"><div class="config">
    <fieldset><legend>Chapitres</legend><div class="lchips"><button type="button" data-act="q-ch" data-v="" aria-pressed="${!QCFG.chs.size}">Tous</button>${chsVus().map((c) => `<button type="button" data-act="q-ch" data-v="${c}" aria-pressed="${QCFG.chs.has(c)}">${H.annee[c]} · ${esc(COURTS[c])}</button>`).join("")}</div></fieldset>
    ${seg("Nombre", "q-n", [[10, "10"], [20, "20"], [40, "40"], [999, "Toutes"]], QCFG.n)}
    <div class="btns" style="margin:0"><button class="btn btn-primary" type="button" data-act="q-go"${dispo ? "" : " disabled"}>S'entraîner : ${pl(Math.min(dispo, QCFG.n), "question")}</button><button class="btn" type="button" data-act="erreurs"${err.length ? "" : " disabled"}>Mes erreurs (${err.length})</button></div>
    <p class="sub">Questions jamais vues et manquées d'abord.</p>
  </div>
  <div class="config" id="examen">
    <h2>Examen blanc</h2>
    <p class="sub">${ANNEE === "tout" ? "P1 et P2 mélangées, dans la proportion du nombre de questions." : "Questions de " + ANNEE + " seulement."} Une minute par question, correction à la fin. Une question compte 1 point si toutes les bonnes réponses sont cochées et aucune fausse ; le barème du partiel peut être différent.</p>
    ${seg("Nombre de questions", "ex-n", [[20, "20"], [30, "30"], [50, "50"]], QCFG.exn)}
    <div class="btns" style="margin:0"><button class="btn btn-primary" type="button" data-act="ex-go"${ne ? "" : " disabled"}>Commencer l'examen blanc</button></div>
    ${S.ex.length ? `<div><h4>Derniers résultats</h4><ul class="qlist">${S.ex.slice(-5).reverse().map((e) => `<li>${esc(e.d || "")}${e.a && e.a !== "tout" ? " (" + esc(e.a) + ")" : ""} : <b>${noteSur20(e.s / e.n)}/20</b> (${e.s} sur ${e.n})</li>`).join("")}</ul></div>` : ""}
  </div></div>`;
}

/* ---------- cartes : questions rédigées et lignes des tableaux à connaître ---------- */
const KCFG = { paquet: "red", ch: "", rev: false };
function cartesDe() {
  const ok = (ch) => vu(ch) && (!KCFG.ch || ch === KCFG.ch);
  let l;
  if (KCFG.paquet === "red") l = H.redigees.filter((r) => ok(r[1])).map((r) => ({ k: "f", key: r[0], ch: r[1], tag: nomAn(r[1]), recto: esc(r[2]), verso: esc(r[3]) }));
  else l = H.tableaux.filter((t) => ok(t[1])).flatMap((t) => t[4].map((li, i) => ({ k: "f", key: t[0] + ":" + i, ch: t[1], tag: H.annee[t[1]] + " · " + t[2], recto: esc(li[0]),
    verso: li.slice(1).map((c, j) => `<span class="bp-kv"><small>${esc(t[3][j + 1])}</small> ${esc(c)}</span>`).join("") })));
  return KCFG.rev ? l.filter((c) => aRevoir(c.key)) : l;
}
function vueCartes() {
  const h = $("v-cartes");
  if (SER.cartes) { rendreSerie(h); return; }
  if (KCFG.ch && !vu(KCFG.ch)) KCFG.ch = "";
  const l = cartesDe();
  h.innerHTML = `<div class="fhead"><h2>Cartes</h2><p>${Object.keys(S.f).filter(su).length} sues</p></div>${barreAnnee()}
    <div class="modes"><div class="seg" role="group" aria-label="Paquet">${[["red", "Questions à rédiger"], ["tab", "Chiffres et tableaux"]].map(([k, t]) => `<button type="button" data-act="k-paquet" data-v="${k}" aria-pressed="${KCFG.paquet === k}">${t}</button>`).join("")}</div></div>
    <div class="lchips" role="group" aria-label="Chapitre"><button type="button" data-act="k-ch" data-v="" aria-pressed="${!KCFG.ch}">Tous</button>${chsVus().map((c) => `<button type="button" data-act="k-ch" data-v="${c}" aria-pressed="${KCFG.ch === c}">${H.annee[c]} · ${esc(COURTS[c])}</button>`).join("")}</div>
    <div class="outils-l"><label><input type="checkbox" data-act="k-rev"${KCFG.rev ? " checked" : ""}> Seulement les cartes à revoir aujourd'hui</label></div>
    ${l.length ? `<div class="btns"><button class="btn btn-primary" type="button" data-act="k-go">Commencer : ${pl(l.length, "carte")}</button>${l.length > 20 ? `<button class="btn" type="button" data-act="k-go20">20 cartes, les moins sues d'abord</button>` : ""}</div>` : `<p class="vide-d">Aucune carte dans cette sélection.</p>`}`;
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
  if (s.bilan) { h.innerHTML = s.exam ? bilanExam(s) : bilanSerie(s); return; }
  const it = s.items[s.i], n = s.items.length;
  const tete = `<div class="serie-tete"><p>${it.k === "q" ? "Question" : "Carte"} ${s.i + 1} / ${n}</p>${s.exam ? `<span class="chrono" id="chrono" role="timer"></span>` : ""}<button class="lienbtn" type="button" data-act="quitter" style="padding:8px 0">${s.exam ? "Abandonner" : "Quitter"}</button></div>${meter(100 * s.i / n)}`;
  h.innerHTML = `<div class="serie-c">${tete}${it.k === "q" ? corpsQ(it, s) : corpsF(it)}</div>`;
  if (s.exam) majChrono();
}
const lettre = (i) => "ABCDEFGH"[i];
const juste = (it) => it.q.o.every((o, k) => !!o[1] === it.sel.includes(k));
function corpsQ(it, s) {
  const q = it.q, fini = it.fini && !s.exam;
  const opts = it.ordre.map((k, i) => {
    const [t, bonne] = q.o[k], coche = it.sel.includes(k);
    const cl = fini ? (bonne && coche ? " juste" : bonne ? " manque" : coche ? " fausse" : " terne") : "";
    const et = fini ? (bonne ? (coche ? "juste" : "à cocher") : coche ? "faux" : "") : "";
    return `<button class="opt${cl}" type="button" data-act="opt" data-k="${k}" aria-pressed="${coche}"${fini ? " disabled" : ""}><span class="k">${lettre(i)}</span><span>${esc(t)}${et ? ` <span class="et">(${et})</span>` : ""}</span></button>`;
  }).join("");
  const ok = fini && juste(it);
  const fb = fini ? `<div class="fb ${ok ? "bien" : "mal"}" aria-live="polite"><b>${ok ? "Juste" : "Faux"}</b>${q.e ? `<p>${esc(q.e)}</p>` : ""}${noteV(q.n)}</div>` : "";
  const nav = s.exam ? `<div class="exam-n" aria-label="Questions">${s.items.map((x, i) => `<button type="button" data-act="ex-i" data-n="${i}" class="${x.sel.length ? "fait" : ""}${i === s.i ? " cour" : ""}" aria-label="Question ${i + 1}">${i + 1}</button>`).join("")}</div>` : "";
  const pied = s.exam
    ? `<div class="pied-s"><button class="btn" type="button" data-act="ex-prec"${s.i ? "" : " disabled"}>Précédente</button>${s.i + 1 < s.items.length ? `<button class="btn btn-primary" type="button" data-act="ex-suiv">Suivante</button>` : `<button class="btn btn-primary" type="button" data-act="ex-fin">Terminer</button>`}</div>${s.confirme ? `<div class="tip" role="alert"><p>${s.confirme}</p><div class="btns" style="margin:0"><button class="btn btn-primary" type="button" data-act="ex-fin2">Terminer maintenant</button><button class="btn" type="button" data-act="ex-continuer">Continuer</button></div></div>` : ""}${nav}${s.i + 1 < s.items.length ? `<button class="lienbtn" type="button" data-act="ex-fin">Terminer l'examen</button>` : ""}`
    : `<div class="pied-s">${fini ? `<button class="btn btn-primary" type="button" data-act="suivant">${s.i + 1 < s.items.length ? "Suivante" : "Voir le bilan"}</button>` : q.multi ? `<button class="btn btn-primary" type="button" data-act="valider"${it.sel.length ? "" : " disabled"}>Valider</button>` : ""}</div>`;
  return `<p class="etiq"><b>${q.multi ? "QCM" : "Choix unique"}</b><span>${esc(nomAn(q.ch))}</span></p><h3 class="qtxt">${esc(q.q)}</h3><p class="consigne">${q.multi ? "Plusieurs réponses exactes." : "Une seule réponse exacte."}</p><div class="opts">${opts}</div>${fb}${pied}`;
}
function corpsF(it) {
  return `<button class="carte-d${it.tourne ? " retournee" : ""}" type="button" data-act="tourner" style="margin-top:10px"><span class="ctag">${esc(it.tag)}</span><span class="cq">${it.recto}</span>${it.tourne ? `<span class="ca">${it.verso}</span>` : `<span class="chint">Appuyer pour voir la réponse</span>`}</button>${it.tourne ? `<div class="pied-s"><div class="juge3"><button class="btn j0" type="button" data-act="juge" data-n="0">À revoir</button><button class="btn" type="button" data-act="juge" data-n="1">Difficile</button><button class="btn j2" type="button" data-act="juge" data-n="2">Su</button></div></div>` : ""}`;
}
function validerQ(it) {
  if (it.fini) return;
  it.fini = true;
  const ok = juste(it), s = SER[vue];
  s.res[s.i] = ok;
  try { if (window.Compte) window.Compte.noterReponse(ID, it.q.id, ok, { ch: it.q.ch }); } catch (e) {}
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
const corrige = (it, ok) => { const q = it.q; return `<details class="corrige ${ok ? "ok" : "ko"}"><summary><b>${ok ? "Juste" : "Faux"}</b><span>${esc(q.q)}</span></summary><ul>${q.o.map((o, k) => { const c = it.sel.includes(k); return `<li>${o[1] ? "<b>" : ""}${esc(o[0])}${o[1] ? "</b> (exacte)" : c ? " (cochée, fausse)" : ""}</li>`; }).join("")}</ul>${q.e ? `<p>${esc(q.e)}</p>` : ""}${noteV(q.n)}</details>`; };
function bilanSerie(s) {
  const qs = s.items.map((x, i) => [x, s.res[i]]).filter(([x]) => x.k === "q"), ok = qs.filter(([, r]) => r === true).length;
  const cartes = s.items.length - qs.length, rev = s.items.filter((x, i) => x.k !== "q" && s.res[i] === 0).length;
  const faux = qs.filter(([, r]) => r !== true);
  return `<div class="serie-c qend"><h2>Série terminée</h2>${qs.length ? `<p class="big">${ok}<small> / ${qs.length}</small></p>` : ""}${cartes ? `<p>${pl(cartes, "carte")} vue${cartes > 1 ? "s" : ""}, dont ${rev} à revoir.</p>` : ""}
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
  s.items.forEach((it, i) => { it.fini = true; s.res[i] = juste(it); try { if (window.Compte) window.Compte.noterReponse(ID, it.q.id, s.res[i], { ch: it.q.ch }); } catch (e) {} });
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
  const b = e.target.closest("[data-act]");
  if (!b || b.tagName === "INPUT") return;
  const act = b.dataset.act, s = SER[vue];
  if (act === "annee") { ANNEE = b.dataset.v; try { localStorage.setItem(ID + "-annee", ANNEE); } catch (x) {} rafraichir(); }
  else if (act === "rs-masque") { rsMasque = !rsMasque; rafraichir(); }
  else if (act === "rs-voir") { const r = H.redigees.find((x) => x[0] === b.dataset.r); if (r) b.replaceWith(document.createTextNode(r[3])); }
  else if (act === "verif-ch") lancer("qcm", shuf(QS.filter((q) => q.ch === b.dataset.ch)).slice(0, 10).map(itemQ));
  else if (act === "effacer") { const z = document.createElement("div"); z.className = "tip"; z.setAttribute("role", "alert"); z.innerHTML = `<p>Effacer les cartes et les examens blancs de ce module ? Les réponses aux QCM restent dans « À revoir » et « Mes erreurs ».</p><div class="btns" style="margin:0"><button class="btn btn-danger" type="button" data-act="effacer2">Effacer</button><button class="btn" type="button" data-act="annuler">Annuler</button></div>`; b.replaceWith(z); z.querySelector("button").focus(); }
  else if (act === "effacer2") { S.f = {}; S.qbest = S.qn = null; S.ex = []; save(); rafraichir(); toast("Progression effacée"); }
  else if (act === "annuler") rafraichir();
  else if (act === "q-n") { QCFG.n = +b.dataset.v; rafraichir(); }
  else if (act === "ex-n") { QCFG.exn = +b.dataset.v; rafraichir(); }
  else if (act === "q-ch") { const v = b.dataset.v; if (!v) QCFG.chs.clear(); else if (QCFG.chs.has(v)) QCFG.chs.delete(v); else QCFG.chs.add(v); rafraichir(); }
  else if (act === "q-go") { const r = reponses(), p = (q) => (r[q.id] ? (r[q.id].j ? 2 : 0) : 1); lancer("qcm", shuf(qFiltres()).sort((a, c) => p(a) - p(c)).slice(0, QCFG.n).map(itemQ)); }
  else if (act === "erreurs") { const r = reponses(); lancer("qcm", shuf(QS.filter((q) => vu(q.ch) && r[q.id] && !r[q.id].j)).map(itemQ)); }
  else if (act === "ex-go") lancer("qcm", composerExam(QCFG.exn), { exam: true });
  else if (act === "k-paquet") { KCFG.paquet = b.dataset.v; rafraichir(); }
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
  else if (act === "juge") { const it = s.items[s.i], n = +b.dataset.n; juger(it.key, n); s.res[s.i] = n; if (n === 0 && !it.deuxieme && s.items.length < 80) s.items.push(Object.assign({}, it, { tourne: false, deuxieme: true })); suivant(); }
  else if (act === "refaire") { const l = s.items.filter((x, i) => x.k === "q" && s.res[i] !== true).map((x) => itemQ(x.q)); SER[vue] = null; lancer(vue, l); }
  else if (act === "ex-i") { s.i = +b.dataset.n; s.confirme = ""; rendreSerie(hote()); }
  else if (act === "ex-prec") { s.i = Math.max(0, s.i - 1); s.confirme = ""; rendreSerie(hote()); scrollTo({ top: 0 }); }
  else if (act === "ex-suiv") { s.i = Math.min(s.items.length - 1, s.i + 1); s.confirme = ""; rendreSerie(hote()); scrollTo({ top: 0 }); }
  else if (act === "ex-fin") { const v = s.items.filter((x) => !x.sel.length).length; if (!v) { terminerExam(); return; } s.confirme = `${pl(v, "question")} sans réponse. Terminer l'examen ?`; rendreSerie(hote()); hote().querySelector("[role=alert]").scrollIntoView({ block: "nearest", behavior: doux() }); }
  else if (act === "ex-fin2") terminerExam();
  else if (act === "ex-continuer") { s.confirme = ""; rendreSerie(hote()); }
});
document.addEventListener("change", (e) => { if (e.target.dataset && e.target.dataset.act === "k-rev") { KCFG.rev = e.target.checked; rafraichir(); } });
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName)) return;
  const s = SER[vue];
  if (!s || s.bilan) return;
  const it = s.items[s.i];
  if (it.k === "q") {
    const i = /^[1-8]$/.test(e.key) ? +e.key - 1 : /^[a-h]$/i.test(e.key) ? e.key.toLowerCase().charCodeAt(0) - 97 : -1;
    if (i >= 0 && i < it.ordre.length && !it.fini) { const b = hote().querySelectorAll(".opt")[i]; if (b) { b.click(); e.preventDefault(); } }
    else if (e.key === "Enter" && document.activeElement.tagName !== "BUTTON" && document.activeElement.tagName !== "A") { const b = hote().querySelector('[data-act="suivant"]') || hote().querySelector('[data-act="valider"]:not(:disabled)') || hote().querySelector('[data-act="ex-suiv"]'); if (b) { b.click(); e.preventDefault(); } }
  } else if (!it.tourne && (e.key === " " || e.key === "Enter")) { const b = hote().querySelector('[data-act="tourner"]'); if (b) { b.click(); e.preventDefault(); } }
  else if (it.tourne && /^[1-3]$/.test(e.key)) { const b = hote().querySelector(`[data-act="juge"][data-n="${+e.key - 1}"]`); if (b) b.click(); }
});

/* ---------- démarrage et synchronisation ---------- */
addEventListener("catalogue", (e) => { const av = JSON.stringify([...masques]); lireMasques(e.detail); if (JSON.stringify([...masques]) !== av && !SER[vue]) rafraichir(); });
addEventListener("compte-pret", () => { const t = S.t; lireEtat(); if (S.t !== t && !SER[vue]) rafraichir(); });
try { localStorage.setItem("maitrise:" + ID, String(maitrisePct())); } catch (e) {}
insecables(document.body);
afficher();
})();
