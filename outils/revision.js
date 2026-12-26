/* Page de révision (revision.html) : joue une série de questions de tous les modules.
   ?mode=revoir | erreurs | marquees [&outil=id]   listes tenues par compte.js
   ?mode=seance                                    séance composée sur l'accueil (reviser.js), gardée dans localStorage « seance » : reprise où elle en était
   ?s=<code>[&x=1&t=minutes]                       séance partagée par un lien (seance.js : coder, decoder)
   ?q=<outil>:<question>                           une seule question
   Séance = { v, d, titre, examen, duree (s, 0 : sans limite), ecoule (s), l: [[outil, question, chapitre]], ordre: [ordre des propositions],
   rep: [propositions choisies], res: [juste ?], i, fini }. Mode étude : correction après chaque question ; mode examen : correction à la fin,
   questions dans l'ordre voulu, temps compté seulement quand la page est à l'écran. Styles : qcm.css (rv-*). */
import * as C from "../compte.js?v=76a8a1d0";
import { chargerQuestions } from "./banque.js?v=4195757f";
import { indexBanque, lienCours } from "./index-banque.js?v=b11130a5";
import { coder, decoder, parChapitre, horloge, duree } from "./seance.js?v=826189e3";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pl = (n, mot, plur) => `${n} ${n > 1 ? plur || mot + "s" : mot}`;
const svg = (c, l = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${c}</svg>`;
const JUSTE = svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 2.4), FAUX = svg('<path d="M7 7l10 10M17 7 7 17"/>', 2.4), VIDE = svg('<path d="M6 12h12"/>', 2.4);
const GAUCHE = svg('<path d="M15 5l-7 7 7 7"/>'), CHEVRON = svg('<path d="m9 6 6 6-6 6"/>'), LIEN = svg('<path d="M10 14a4 4 0 0 0 5.7 0l3.1-3.1a4 4 0 0 0-5.7-5.7L11.6 6.7"/><path d="M14 10a4 4 0 0 0-5.7 0l-3.1 3.1a4 4 0 0 0 5.7 5.7l1.5-1.5"/>');
const GRILLE = svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>');
const LETTRES = "ABCDEFGH", CLE = "seance", ACCUEIL = "../index.html";
const params = new URLSearchParams(location.search);
const MODE = params.has("q") ? "question" : params.has("s") ? "partage" : ["erreurs", "marquees", "seance"].includes(params.get("mode")) ? params.get("mode") : "revoir";
const FILTRE = params.get("outil") || "";
const R = window.Reglages ? window.Reglages.lire() : {};
const TEXTES = {
  revoir: { nom: "À revoir", note: "Une question réussie revient plus tard ; manquée, elle revient demain.", vide: ["Rien à revoir aujourd'hui", "Les questions travaillées apparaîtront ici à l'échéance prévue."], retour: "revoir" },
  erreurs: { nom: "Mes erreurs", note: "Une question réussie sort de « Mes erreurs ».", vide: ["Aucune erreur à refaire", "Les questions manquées apparaissent ici."], retour: "erreurs" },
  marquees: { nom: "Questions marquées", note: "Une question reste marquée tant que la marque n'est pas retirée.", vide: ["Aucune question marquée", "Le bouton « Marquer », sous chaque question, l'ajoute à cette liste."], retour: "marquees" },
  seance: { nom: "Séance sur mesure", note: "La séance est enregistrée sur cet appareil : elle reprend où elle en est.", vide: ["Aucune séance en cours", "Choisir les matières et le nombre de questions pour en composer une."], retour: "entrainement" },
  question: { nom: "Question", note: "", vide: ["Question indisponible", "Elle a été retirée, ou son chapitre n'est pas ouvert."], retour: "revoir" },
};
TEXTES.partage = { ...TEXTES.seance, vide: ["Séance indisponible", "Le lien est incomplet, ou ses questions ne sont pas ouvertes."] };
const T = TEXTES[MODE];
$("#rv-quitter").href = ACCUEIL + "#" + T.retour;

let S = null, items = [], apres = null, INDEX = {}, revue = "manquees";
const garde = () => MODE === "seance"; // seule une séance est gardée d'une visite à l'autre
const lireSeance = () => { try { const s = JSON.parse(localStorage.getItem(CLE)); return s && s.v === 1 && Array.isArray(s.l) && s.l.length ? s : null; } catch { return null; } };
const sauver = () => { if (garde() && S) try { localStorage.setItem(CLE, JSON.stringify(S)); } catch {} };
const neuve = (l, o = {}) => ({ v: 1, d: new Date().toISOString(), titre: o.titre || "", examen: !!o.examen, duree: Number(o.duree) || 0, ecoule: 0, l, ordre: [], rep: [], res: [], i: 0, fini: false });
let minuteurToast;
function dire(t) { const z = $("#toast"); z.textContent = t; z.hidden = false; clearTimeout(minuteurToast); minuteurToast = setTimeout(() => { z.hidden = true; }, 2600); }
const vibrer = (juste) => { if (R.vibrations !== false && typeof navigator.vibrate === "function") navigator.vibrate(juste ? 35 : [70, 50, 70]); };

/* ---------- Préparation ---------- */
/** Retire les questions d'un contenu fermé à cette personne, d'une catégorie masquée, ou qui n'existent plus ; ajoute les énoncés. */
async function preparer() {
  const cat = (await C.chargerCatalogue()) || C.catalogueLocal(), fermes = new Set();
  if (cat) for (const o of new Set(S.l.map((x) => x[0]))) if ((await C.verrousFermes(cat, o)).length) fermes.add(o);
  const [banque, index] = await Promise.all([chargerQuestions(S.l.filter((x) => !fermes.has(x[0]))), indexBanque()]);
  INDEX = index;
  const ok = S.l.map(([o, id, ch]) => { const q = banque.get(o + "|" + id); return q && !((q.ch || ch) && (cat?.masques?.[o] || []).includes(q.ch || ch)) ? { o, id, ch: q.ch || ch || null, ...q } : null; });
  if (ok.some((x) => !x)) for (const k of ["ordre", "rep", "res", "l"]) S[k] = Array.from(S.l, (_, j) => S[k][j]).filter((_, j) => ok[j]); // « l » en dernier : sa longueur sert aux autres
  items = ok.filter(Boolean);
  items.forEach((it, k) => {
    S.l[k] = [it.o, it.id, it.ch];
    if (!Array.isArray(S.ordre[k]) || S.ordre[k].length !== it.opts.length) S.ordre[k] = it.melange ? melange(it.opts.length) : it.opts.map((_, j) => j);
    if (!Array.isArray(S.rep[k])) S.rep[k] = [];
    if (typeof S.res[k] !== "boolean") S.res[k] = null;
  });
  S.i = Math.min(Math.max(0, S.i | 0), Math.max(0, items.length - 1));
}
const melange = (n) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const exacte = (k) => items[k].opts.every((o, j) => o.bonne === S.rep[k].includes(j));

/* ---------- En-tête ---------- */
function entete() {
  const n = items.length, z = $("#rv-segments"), cl = (k) => (S.examen && !S.fini ? (S.rep[k].length ? "fait" : "") : S.res[k] === true ? "ok" : S.res[k] === false ? "ko" : "");
  z.classList.toggle("continu", n > 30);
  z.innerHTML = n > 30 ? `<i style="width:${(100 * (S.fini ? n : S.examen ? S.rep.filter((r) => r.length).length : S.i + (S.res[S.i] === null ? 0 : 1))) / n}%"></i>` : items.map((_, k) => `<i class="${[cl(k), k === S.i && !S.fini && !cl(k) ? "cour" : ""].filter(Boolean).join(" ")}"></i>`).join("");
  $("#rv-compte").textContent = S.fini ? "Terminé" : n > 1 ? `${S.i + 1} / ${n}` : "";
  chrono();
}
function chrono() {
  const z = $("#rv-chrono"), reste = S.duree - S.ecoule;
  z.hidden = !S.examen || S.fini;
  if (z.hidden) return;
  z.textContent = S.duree ? horloge(reste) : horloge(S.ecoule);
  z.setAttribute("aria-label", S.duree ? "Temps restant" : "Temps écoulé");
  z.classList.toggle("urgent", !!S.duree && reste <= 60);
}
/* Temps compté quand la page est à l'écran ; une veille de l'appareil ne compte pas (saut de plus de 3 s ignoré). */
let dernier = Date.now(), depuisSauvegarde = 0;
setInterval(() => {
  const t = Date.now(), d = (t - dernier) / 1000; dernier = t;
  if (!S || S.fini || !items.length || document.visibilityState !== "visible" || d > 3) return;
  S.ecoule += d;
  if ((depuisSauvegarde += d) > 5) { depuisSauvegarde = 0; sauver(); }
  if (S.examen && S.duree && S.ecoule >= S.duree) terminer(true); else chrono();
}, 1000);
addEventListener("pagehide", () => sauver());
document.addEventListener("visibilitychange", () => { dernier = Date.now(); if (document.visibilityState === "hidden") sauver(); });

/* ---------- Question ---------- */
const bilanTexte = () => {
  const ok = S.res.filter((x) => x === true).length, ko = S.res.filter((x) => x === false).length, reste = items.length - ok - ko;
  return `${pl(ok, "juste")} · ${pl(ko, "fausse")} · ${pl(reste, "restante")}`;
};
/** Propositions d'une question ; corrigee : état de chacune et explication. */
function options(k, corrigee) {
  const it = items[k], rep = S.rep[k];
  return S.ordre[k].map((j, rang) => {
    const o = it.opts[j], coche = rep.includes(j);
    const cl = !corrigee ? "" : o.bonne ? (coche ? " ok" : " manque") : coche ? " ko" : "";
    const etat = !corrigee ? "" : o.bonne ? (coche || it.seul ? JUSTE : JUSTE + "à cocher") : coche ? FAUX : "";
    return `<button class="rv-opt${it.seul ? " seul" : ""}${cl}" type="button" data-k="${j}" aria-pressed="${coche}"${corrigee ? " disabled" : ""}><span class="rv-lettre">${LETTRES[rang]}</span>
      <span class="rv-opt-txt"><span>${esc(o.texte)}</span>${corrigee && o.pourquoi ? `<span class="rv-pourquoi">${esc(o.pourquoi)}</span>` : ""}</span><span class="rv-etat" aria-hidden="true">${etat}</span></button>`;
  }).join("");
}
const bonnesLettres = (k) => S.ordre[k].map((j, rang) => (items[k].opts[j].bonne ? LETTRES[rang] : "")).filter(Boolean).join(", ").replace(/, (\w)$/, " et $1");
function correction(k) {
  const it = items[k], juste = S.res[k], l = bonnesLettres(k);
  return `<section class="rv-correction ${juste ? "ok" : "ko"}" aria-live="polite">
      <p class="rv-verdict">${juste ? "Juste" : l.length > 1 ? `Faux : les bonnes réponses sont ${l}` : `Faux : la bonne réponse est ${l}`}</p>${it.ex ? `<p>${esc(it.ex)}</p>` : ""}</section>`;
}
const outils = (k, corrigee) => C.outilsQuestion(items[k].o, items[k].id, { ch: items[k].ch, t: items[k].q, corrigee });
function planifier() {
  return `<section class="rv-quand" aria-label="Prochaine révision"><span>Prochaine révision de cette question</span>
      <button class="btn" type="button" data-quand="bientot" aria-pressed="false">Bientôt</button><button class="btn" type="button" data-quand="jours" aria-pressed="false">Dans quelques jours</button><button class="btn" type="button" data-quand="sue" aria-pressed="false">Je la connais</button></section>`;
}
function afficher(focus) {
  const k = S.i, it = items[k], corrigee = !S.examen && S.res[k] !== null, n = it.opts.length;
  apres = null;
  entete();
  const consigne = it.vf ? "Proposition exacte ou non" : it.seul ? "Une seule réponse juste" : "Une ou plusieurs réponses justes";
  const seule = items.length === 1 && !S.examen && !T.note; // une question ouverte par son adresse : rien à résumer à côté
  $("#rv-page").innerHTML = `<div class="rv-corps">
    <div class="rv-main">
      <div class="rv-puces"><span class="src">${esc(it.source)}</span><span>${esc(it.outilNom)}${it.chNom ? " · " + esc(it.chNom) : ""}</span></div>
      ${it.contexte ? `<p class="rv-contexte">${esc(it.contexte)}${it.schema ? ` <a href="${esc(it.schema)}">Voir le schéma du sujet</a>` : ""}</p>` : ""}
      <h1 id="rv-question" class="rv-question" tabindex="-1">${esc(it.q)}</h1>
      <img id="rv-image" class="rv-image" alt="" hidden>
      <p class="rv-consigne">${consigne}<span class="rv-aide"> · touches 1 à ${n} pour cocher, ${S.examen ? "← → pour changer de question" : "Entrée pour valider"}, M pour marquer</span></p>
      <div class="rv-opts" id="rv-opts" role="group" aria-labelledby="rv-question">${options(k, corrigee)}</div>
      <div id="rv-correction" class="rv-suite">${corrigee ? correction(k) : ""}</div>
      <div id="rv-outils">${outils(k, corrigee)}</div>
      ${S.examen ? `<div class="rv-actions rv-nav"><button class="btn" type="button" id="rv-prec"${k ? "" : " disabled"}>${GAUCHE}<span class="sr-only">Question précédente</span></button>
        <button class="btn rv-ouvrir" type="button" id="rv-voir">${GRILLE}<span id="rv-faites">${reponses()}</span></button>
        <button class="btn btn-primary" type="button" id="rv-action">${k + 1 < items.length ? "Suivante" : "Terminer"}</button></div>`
      : `<div class="rv-actions"><button class="btn btn-primary" type="button" id="rv-action"${corrigee || S.rep[k].length ? "" : " disabled"}>${corrigee ? suite() : "Valider"}</button></div>`}
    </div>
    ${seule ? "" : `<aside class="rv-aside">${S.examen ? `<section class="carte rv-lateral"><b>${esc(S.titre || T.nom)}</b>${grille()}<button class="btn" type="button" data-fin>Terminer</button></section>`
      : `<section class="carte"><b>${esc((MODE === "seance" && S.titre) || T.nom)}</b><span id="rv-bilan">${items.length > 1 ? bilanTexte() : ""}</span>${T.note ? `<small>${T.note}</small>` : ""}</section>`}</aside>`}
  </div>`;
  if (it.image) C.media(it.image).then((d) => { const img = $("#rv-image"); if (d && img && S.i === k) { img.src = d; img.hidden = false; } });
  brancherOptions();
  $("#rv-action").onclick = action;
  if (S.examen) { $("#rv-prec").onclick = () => aller(S.i - 1); $("#rv-voir").onclick = ouvrirGrille; brancherGrille($("#rv-page")); }
  if (focus) $("#rv-question").focus({ preventScroll: true });
  scrollTo({ top: 0 });
}
const suite = () => (MODE === "question" ? "Fermer" : S.i + 1 < items.length ? "Question suivante" : "Voir le bilan");
const brancherOptions = () => document.querySelectorAll("#rv-opts .rv-opt").forEach((b) => (b.onclick = () => cocher(+b.dataset.k)));
function cocher(j) {
  const k = S.i, it = items[k], rep = new Set(S.rep[k]);
  if (S.fini || (!S.examen && S.res[k] !== null)) return;
  if (rep.has(j)) rep.delete(j); else { if (it.seul) rep.clear(); rep.add(j); } // réponse unique : la précédente est remplacée
  S.rep[k] = [...rep];
  document.querySelectorAll("#rv-opts .rv-opt").forEach((b) => b.setAttribute("aria-pressed", String(rep.has(+b.dataset.k))));
  if (S.examen) {
    $("#rv-faites").innerHTML = reponses();
    document.querySelectorAll(`.rv-grille [data-n="${k}"]`).forEach((b) => b.classList.toggle("fait", rep.size > 0));
    entete();
  } else $("#rv-action").disabled = !rep.size;
  sauver();
}
function valider() {
  const k = S.i, it = items[k], juste = exacte(k);
  S.res[k] = juste;
  apres = C.noterReponse(it.o, it.id, juste, { ch: it.ch, t: it.q });
  sauver();
  vibrer(juste);
  $("#rv-opts").innerHTML = options(k, true);
  $("#rv-correction").innerHTML = correction(k) + planifier();
  $("#rv-outils").innerHTML = outils(k, true);
  const b = $("#rv-bilan"); if (b && items.length > 1) b.textContent = bilanTexte();
  document.querySelectorAll("[data-quand]").forEach((x) => (x.onclick = () => {
    C.planifierRevision(it.o, it.id, x.dataset.quand, apres);
    document.querySelectorAll("[data-quand]").forEach((y) => y.setAttribute("aria-pressed", String(y === x)));
  }));
  entete();
  $("#rv-action").textContent = suite();
  $("#rv-action").disabled = false;
  $("#rv-correction").scrollIntoView({ block: "nearest", behavior: "smooth" });
}
function action() {
  if (S.examen) { if (S.i + 1 < items.length) aller(S.i + 1); else demanderFin(); return; }
  if (S.res[S.i] === null) { if (S.rep[S.i].length) valider(); return; }
  if (MODE === "question") { if (history.length > 1) history.back(); else location.href = ACCUEIL + "#revoir"; return; }
  if (S.i + 1 < items.length) aller(S.i + 1); else terminer();
}
function aller(k) { if (k < 0 || k >= items.length) return; S.i = k; sauver(); afficher(true); }

/* ---------- Mode examen : liste des questions, fin ---------- */
const reponses = () => `<span class="sr-only">Questions : </span>${S.rep.filter((r) => r.length).length} / ${items.length}<span class="sr-only"> réponses</span>`;
function grille() {
  return `<div class="rv-grille" role="group" aria-label="Questions">${items.map((it, k) => `<button type="button" data-n="${k}" class="${[S.rep[k].length ? "fait" : "", C.estMarquee(it.o, it.id) ? "repere" : ""].filter(Boolean).join(" ")}"${k === S.i ? ' aria-current="true"' : ""}><span class="sr-only">Question </span>${k + 1}<span class="sr-only">${S.rep[k].length ? ", répondue" : ", sans réponse"}${C.estMarquee(it.o, it.id) ? ", marquée" : ""}</span></button>`).join("")}</div>`;
}
function brancherGrille(z) {
  z.querySelectorAll(".rv-grille button").forEach((b) => (b.onclick = () => { fermerDlg(); aller(+b.dataset.n); }));
  z.querySelectorAll("[data-fin]").forEach((b) => (b.onclick = demanderFin));
}
const dlg = $("#rv-dlg"), fermerDlg = () => { if (dlg.open) dlg.close(); };
dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("[data-fermer]")) fermerDlg(); });
function ouvrirDlg(html) { fermerDlg(); dlg.innerHTML = `<div class="modal-corps">${html}</div>`; dlg.showModal(); return dlg; }
function ouvrirGrille() {
  brancherGrille(ouvrirDlg(`<h3>Questions</h3><p>${pl(S.rep.filter((r) => r.length).length, "réponse")} sur ${items.length}. Les questions marquées portent un repère.</p>${grille()}
    <div class="modal-btns"><button class="btn btn-primary" type="button" data-fin>Terminer</button><button class="btn" type="button" data-fermer>Continuer</button></div>`));
}
function demanderFin() {
  const vides = S.rep.filter((r) => !r.length).length;
  ouvrirDlg(`<h3>Terminer la séance ?</h3><p>${vides ? `${pl(vides, "question")} sans réponse ${vides > 1 ? "seront comptées fausses" : "sera comptée fausse"}.` : "Toutes les questions ont une réponse."} La correction s'affiche ensuite.</p>
    <div class="modal-btns"><button class="btn btn-primary" type="button" id="rv-finir">Terminer</button><button class="btn" type="button" data-fermer>Continuer</button></div>`);
  $("#rv-finir").onclick = () => { fermerDlg(); terminer(); };
}
/** Fin de la série : en mode examen, chaque réponse donnée entre alors dans la répétition espacée. */
function terminer(tempsEcoule) {
  if (S.fini) return;
  S.fini = true;
  S.horsTemps = !!tempsEcoule;
  if (S.examen) {
    if (S.duree) S.ecoule = Math.min(S.ecoule, S.duree);
    items.forEach((it, k) => { if (!S.rep[k].length) return; S.res[k] = exacte(k); C.noterReponse(it.o, it.id, S.res[k], { ch: it.ch, t: it.q }); });
  }
  C.noterActivite();
  if (garde()) C.noterSeance({ n: items.length, ok: S.res.filter((x) => x === true).length, s: S.ecoule, examen: S.examen, outils: items.map((x) => x.o) });
  sauver();
  bilan();
}

/* ---------- Bilan ---------- */
function bilan() {
  fermerDlg();
  entete();
  const n = items.length, ok = S.res.filter((x) => x === true).length, vides = S.rep.filter((r) => !r.length).length, faux = items.map((_, k) => k).filter((k) => S.res[k] !== true);
  const reste = MODE === "erreurs" ? C.erreurs().length : MODE === "revoir" ? C.aRevoir().length : 0;
  const nomCh = (o, ch) => (INDEX[o]?.c.find((c) => c[0] === ch) || [])[2] || items.find((x) => x.o === o)?.outilNom || "", plusieurs = new Set(items.map((x) => x.o)).size > 1;
  const lignes = parChapitre(items.map((x) => ({ o: x.o, ch: x.ch })), S.res);
  if (!faux.length) revue = "toutes";
  const details = [`${Math.round((100 * ok) / n)} %`, `en ${duree(S.ecoule)}`, n > 1 ? `${duree(S.ecoule / n)} par question` : "", vides && S.examen ? `${vides} sans réponse` : ""].filter(Boolean).join(" · ");
  const boutons = [reste ? `<a class="btn btn-primary" href="revision.html?mode=${MODE}">Continuer (${reste})</a>` : "",
    faux.length ? `<button class="btn${reste ? "" : " btn-primary"}" type="button" id="rv-refaire">Refaire ${faux.length > 1 ? `les ${faux.length} questions manquées` : "la question manquée"}</button>` : "",
    garde() ? `<a class="btn${faux.length ? "" : " btn-primary"}" href="${ACCUEIL}#entrainement">Nouvelle séance</a>` : `<a class="btn${reste || faux.length ? "" : " btn-primary"}" href="${ACCUEIL}#revoir">Réviser</a>`,
    garde() && n > 1 ? `<button class="btn" type="button" id="rv-partager">${LIEN}Partager</button>` : ""].join("");
  $("#rv-page").innerHTML = `<div class="rv-bilan">
    <section class="rv-note"><p>${S.horsTemps ? "Temps écoulé" : garde() ? "Séance terminée" : "Série terminée"}</p><h1><b>${ok}</b> / ${n}<span class="sr-only"> réponses justes</span></h1><p>${details}</p>
      ${ok === n ? "<p>Toutes les réponses sont exactes.</p>" : S.examen ? "" : "<p>Les questions manquées reviennent demain et restent dans « Mes erreurs ».</p>"}<div class="btns">${boutons}</div></section>
    ${lignes.length > 1 ? `<section aria-labelledby="t-ch"><h2 id="t-ch">Par chapitre</h2><ul class="rv-chs">${lignes.map((x) => `<li><span class="rv-ch-t"><b>${esc(nomCh(x.o, x.ch))}</b>${plusieurs ? `<small>${esc(INDEX[x.o]?.t || "")}</small>` : ""}</span>
      <span class="jauge" aria-hidden="true"><i class="${x.ok / x.n < 0.5 ? "ko" : x.ok / x.n < 0.8 ? "" : "ok"}" style="width:${(100 * x.ok) / x.n}%"></i></span><span class="rv-ch-n">${x.ok} / ${x.n}</span></li>`).join("")}</ul></section>` : ""}
    <section class="rv-revue" aria-labelledby="t-rev"><div class="rv-revue-tete"><h2 id="t-rev">Correction</h2>${faux.length && faux.length < n ? `<div class="segmente" role="group" aria-label="Questions affichées"><button type="button" data-revue="manquees" aria-pressed="${revue === "manquees"}">Manquées <b>${faux.length}</b></button><button type="button" data-revue="toutes" aria-pressed="${revue === "toutes"}">Toutes <b>${n}</b></button></div>` : ""}</div>
      <div id="rv-liste"></div></section></div>`;
  const liste = () => { $("#rv-liste").innerHTML = (revue === "manquees" ? faux : items.map((_, k) => k)).map(corrigee).join(""); };
  liste();
  document.querySelectorAll("[data-revue]").forEach((b) => (b.onclick = () => { revue = b.dataset.revue; document.querySelectorAll("[data-revue]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); liste(); }));
  $("#rv-refaire")?.addEventListener("click", () => { const l = faux.map((k) => S.l[k]), titre = S.titre; if (garde()) { S = neuve(l, { titre }); lancer(); } else rejouer(l); });
  $("#rv-partager")?.addEventListener("click", partager);
  scrollTo({ top: 0 });
}
/** Une question corrigée, repliée. */
function corrigee(k) {
  const it = items[k], r = S.res[k];
  return `<details class="rv-q ${r === true ? "ok" : "ko"}"><summary>${r === true ? JUSTE : S.rep[k].length ? FAUX : VIDE}<span><span class="sr-only">${r === true ? "Juste : " : S.rep[k].length ? "Faux : " : "Sans réponse : "}</span>${esc(it.q)}</span>${CHEVRON}</summary>
    <div class="rv-q-corps">${it.contexte ? `<p class="rv-contexte">${esc(it.contexte)}</p>` : ""}<div class="rv-opts">${options(k, true)}</div>${it.ex ? `<p class="expl">${esc(it.ex)}</p>` : ""}${outils(k, true)}</div></details>`;
}
/** Questions manquées d'une liste (« À revoir », « Mes erreurs ») : refaites tout de suite, sans quitter la page. */
async function rejouer(l) { S = neuve(l); await preparer(); revue = "manquees"; afficher(true); }
async function partager() {
  const u = new URL("revision.html", location.href);
  u.search = "?s=" + coder(S.l.map(([o, q]) => ({ o, q }))) + (S.examen ? "&x=1" + (S.duree ? "&t=" + Math.round(S.duree / 60) : "") : "");
  try { if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ title: "Séance de révision", text: `${pl(items.length, "question")} sur EOPourLesNuls`, url: u.href }); return; } }
  catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(u.href); dire("Lien copié"); } catch { ouvrirDlg(`<h3>Lien de la séance</h3><p>À copier pour partager les mêmes questions.</p><input class="champ" readonly value="${esc(u.href)}" aria-label="Lien de la séance"><div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>`).querySelector("input").select(); }
}

/* ---------- Clavier ---------- */
addEventListener("marque", () => document.querySelectorAll(".rv-lateral .rv-grille button").forEach((b) => b.classList.toggle("repere", C.estMarquee(items[+b.dataset.n].o, items[+b.dataset.n].id))));
document.addEventListener("keydown", (e) => {
  if (!S || !items.length || S.fini || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]") || !$("#rv-opts")) return;
  if (/^[1-8]$/.test(e.key)) { const j = S.ordre[S.i][+e.key - 1]; if (j !== undefined) { cocher(j); e.preventDefault(); } }
  else if (e.key.toLowerCase() === "m") $('#rv-outils [data-q-act="marquer"]')?.click();
  else if (S.examen && e.key === "ArrowLeft") aller(S.i - 1);
  else if (S.examen && e.key === "ArrowRight") aller(S.i + 1);
  else if (e.key === "Enter" && !["A", "BUTTON"].includes(document.activeElement?.tagName)) { e.preventDefault(); action(); }
  else if (e.key === "Enter" && document.activeElement?.classList.contains("rv-opt")) { e.preventDefault(); action(); } // proposition cochée, puis Entrée : valider
});

/* ---------- Départ ---------- */
function pageVide(titre, texte) {
  $("#rv-page").innerHTML = `<div class="rv-etat-page"><h1>${titre}</h1><p>${texte}</p><div class="btns">${MODE === "seance" || MODE === "partage" ? `<a class="btn btn-primary" href="${ACCUEIL}#entrainement">Composer une séance</a>` : `<a class="btn btn-primary" href="${ACCUEIL}#cours">Mes cours</a>`}<a class="btn" href="${ACCUEIL}#revoir">Réviser</a></div></div>`;
}
/** Listes du compte. Rien sur l'appareil (page ouverte directement, première connexion) : la progression du compte arrive d'abord, 8 s au plus. */
async function listeCompte() {
  const lire = () => (MODE === "erreurs" ? C.erreurs() : MODE === "marquees" ? C.marquees() : C.aRevoir()).filter((e) => !FILTRE || e.o === FILTRE);
  if (!lire().length) await Promise.race([C.pret, new Promise((ok) => setTimeout(ok, 8000))]);
  // 20 erreurs à la fois, les plus récentes ; questions marquées dans le désordre, 40 au plus (au-delà : séance sur mesure)
  const l = lire().map((e) => [e.o, e.q, e.ch]);
  return MODE === "erreurs" ? l.slice(0, 20) : MODE === "marquees" ? melange(l.length).map((i) => l[i]).slice(0, 40) : l;
}
async function lancer() {
  await preparer();
  if (!items.length) return pageVide(...T.vide);
  document.title = `${(MODE === "seance" && S.titre) || T.nom} · EOPour les nuls`;
  revue = "manquees";
  sauver();
  if (S.fini) bilan(); else afficher();
}
/** Lien partagé : présentation de la séance, puis elle devient la séance en cours de cet appareil. */
async function accueillirPartage() {
  S = neuve(decoder(params.get("s")).map(({ o, q }) => [o, q, null]), { titre: "Séance partagée", examen: params.get("x") === "1", duree: 60 * Math.min(240, Math.max(0, parseInt(params.get("t"), 10) || 0)) });
  await preparer();
  if (!items.length) return pageVide(...T.vide);
  const noms = [...new Set(items.map((x) => x.outilNom))], enCours = lireSeance();
  $("#rv-page").innerHTML = `<div class="rv-etat-page"><h1>Séance partagée</h1><p>${pl(items.length, "question")} · ${esc(noms.join(", "))}<br>${S.examen ? "Correction à la fin" + (S.duree ? `, ${duree(S.duree)}` : ", sans limite de temps") : "Correction après chaque question"}</p>
    ${enCours && !enCours.fini ? `<p class="rv-serre">La séance en cours sur cet appareil sera remplacée.</p>` : ""}<div class="btns"><button class="btn btn-primary" type="button" id="rv-go">Commencer</button><a class="btn" href="${ACCUEIL}#revoir">Réviser</a></div></div>`;
  $("#rv-go").onclick = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch {} location.replace("revision.html?mode=seance"); };
}
async function demarrer() {
  if (MODE === "partage") return accueillirPartage();
  if (MODE === "seance") { S = lireSeance(); if (!S) return pageVide(...T.vide); }
  else if (MODE === "question") { const [o, ...q] = String(params.get("q")).split(":"); S = neuve([[o, q.join(":"), null]]); }
  else S = neuve(await listeCompte());
  return lancer();
}
demarrer();
