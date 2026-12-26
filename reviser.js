/* =====================================================================
   Réviser (#revoir), Mes erreurs (#erreurs), Questions marquées (#marquees) et Séance sur mesure (#entrainement[/outil,outil]).
   Chargé par appli.js au premier besoin (parReviser). Comme admin.js, il reprend l'appli sous le nom « appli » (carte d'import d'index.html).
   Calculs : outils/seance.js (testé) ; questions par chapitre : outils/index-banque.js ; séance jouée par outils/revision.html?mode=seance
   (localStorage « seance »). Benchmark du 26/12/2026 (UWorld, AMBOSS, Anki) : composer sa séance par matière, chapitre et statut des questions,
   correction immédiate ou à la fin, bilan par chapitre, points faibles, questions marquées.
   ===================================================================== */
import {
  $, anneeDe, C, CAT, CHEVRON, confirmer, esc, fmtDate, ICONE, ICONE_ERREUR, ICONE_JOUER, ICONES, jauge, lienRevision, ligneRevision, majuscule, nomCategorie, OUTILS, outilsVisibles, place, pluriel,
  questionsDues, questionsRatees, rendu, revisable, route, toast, tuileOutil, vide, vue,
} from "appli";
import { indexBanque, cleQ } from "./outils/index-banque.js?v=b11130a5";
import { avancement, candidats, choisir, duree, pointsFaibles } from "./outils/seance.js?v=826189e3";

const ICO = {
  composer: ICONES.reglages,
  marque: ICONES.signet,
};
const CLE = "seance", CLE_CFG = "seance-choix";
const lire = (cle) => { try { return JSON.parse(localStorage.getItem(cle)); } catch { return null; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch {} };
const outilDe = (id) => OUTILS.find((o) => o.id === id);

/* ---------- Questions ouvertes à cette personne ---------- */
let perso = null; // questions des outils créés dans l'admin : lues une fois par visite
/** Index des questions, réduit aux outils et chapitres visibles ici ; un outil créé dans l'admin y entre avec un seul chapitre (« tout »). */
async function indexOuvert() {
  const visibles = outilsVisibles(), base = await indexBanque(), r = {};
  perso ||= Promise.all(visibles.filter((o) => o.typePerso === "qcm").map(async (o) => [o.id, ((await C.contenu(o.id).catch(() => null)) || {}).questions || []]));
  const p = Object.fromEntries(await perso);
  for (const o of visibles) {
    if (p[o.id]?.length) { r[o.id] = { t: o.titre, c: [["tout", "Toutes les questions", "Toutes"]], q: { tout: p[o.id].map((q) => cleQ(q.q)) }, a: new Set() }; continue; }
    const x = base[o.id], masques = CAT.masques[o.id] || [];
    if (!x) continue;
    const c = x.c.filter(([ch]) => !masques.includes(ch) && x.q[ch]?.length);
    if (c.length) r[o.id] = { ...x, c, q: Object.fromEntries(c.map(([ch]) => [ch, x.q[ch]])) };
  }
  return r;
}

/* ---------- Séance en cours ---------- */
const seanceEnCours = () => { const s = lire(CLE); return s && s.v === 1 && Array.isArray(s.l) && s.l.length && !s.fini ? s : null; };
const faites = (s) => (s.examen ? (s.rep || []).filter((r) => r && r.length).length : (s.res || []).filter((r) => typeof r === "boolean").length);
/** Enregistre la séance et ouvre la page qui la joue. l = questions choisies (candidats). */
export function ouvrirSeance(l, { titre = "", examen = false, limite = 0 } = {}) {
  const partir = () => {
    ecrire(CLE, { v: 1, d: new Date().toISOString(), titre, examen, duree: examen ? limite : 0, ecoule: 0, l: l.map((x) => [x.o, x.q, x.ch === "tout" ? null : x.ch]), ordre: [], rep: [], res: [], i: 0, fini: false });
    location.href = lienRevision("seance");
  };
  const s = seanceEnCours();
  if (s && faites(s)) confirmer("Remplacer la séance en cours ?", `${s.titre || "Séance sur mesure"} : ${faites(s)} réponses sur ${s.l.length}. Les réponses données en mode étude restent dans la progression.`, "Remplacer", partir);
  else partir();
}
function carteReprise() {
  const s = seanceEnCours();
  if (!s) return "";
  const n = faites(s);
  return `<section class="reprise reprise-seance"><span class="tuile" aria-hidden="true">${ICO.composer}</span><span class="reprise-t"><b>${esc(s.titre || "Séance sur mesure")}</b><small>${n} / ${s.l.length} · ${s.examen ? "correction à la fin" : "correction immédiate"}</small></span>
    <button class="lien" type="button" data-abandon>Abandonner</button><a class="btn btn-primary" href="${lienRevision("seance")}">Reprendre</a></section>`;
}
function brancherReprise() {
  $("[data-abandon]", vue)?.addEventListener("click", () => confirmer("Abandonner la séance ?", "Les réponses déjà corrigées restent dans la progression.", "Abandonner", () => { localStorage.removeItem(CLE); route(); }));
}

/* ---------- Réviser ---------- */
function parOutil(liste) {
  const g = new Map();
  for (const e of liste) {
    if (!g.has(e.o)) g.set(e.o, { outil: e.o, total: 0, cats: new Map() });
    const x = g.get(e.o), c = nomCategorie(e.o, e.ch) || "Sans catégorie";
    x.total++;
    x.cats.set(c, (x.cats.get(c) || 0) + 1);
  }
  return [...g.values()];
}
function listeParOutil(liste, mode) {
  return `<div class="outils">${parOutil(liste).map((g) => {
    const o = outilDe(g.outil);
    return `<div class="outil rev"><a class="outil-lien" href="${lienRevision(mode, g.outil)}">${tuileOutil(o)}
      <span class="outil-t"><b>${esc(o?.titre || g.outil)}</b><small>${[...g.cats].map(([c, n]) => `${esc(c)}${g.cats.size > 1 ? ` (${n})` : ""}`).join(", ")}</small></span>
      <span class="rev-n">${g.total}<span class="rev-mot">${g.total > 1 ? " questions" : " question"}</span>${CHEVRON}</span></a></div>`;
  }).join("")}</div>`;
}
/** Questions qui arrivent à échéance dans les jours à venir : « 8 demain, 34 dans les 7 jours ». */
function aVenir() {
  const auj = C.jourCle(), dans = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return C.jourCle(d); }, demain = dans(1), sept = dans(7);
  const l = Object.values(C.revisionsLocales()).filter((e) => e && e.d > auj && !C.estValide(e.o) && revisable(e)).sort((a, b) => a.d.localeCompare(b.d));
  const n1 = l.filter((e) => e.d === demain).length, n7 = l.filter((e) => e.d <= sept).length;
  return { premiere: l[0]?.d || "", nPremiere: l.filter((e) => e.d === l[0]?.d).length, texte: [n1 ? `${pluriel(n1, "question")} demain` : "", n7 > n1 ? `${n7} dans les 7 jours` : ""].filter(Boolean).join(", ") };
}
const lien = (href, ico, titre, texte, n) => `<div class="outil rev"><a class="outil-lien" href="${href}"><span class="tuile" aria-hidden="true">${ico}</span><span class="outil-t"><b>${titre}</b><small>${texte}</small></span><span class="rev-n">${n == null ? "" : n}${CHEVRON}</span></a></div>`;
export function vueReviser() {
  const r = rendu, dus = questionsDues(), err = questionsRatees(), mar = C.marquees().filter(revisable), v = aVenir(), nbNotes = C.notes().length, jour = (d) => fmtDate(d, { weekday: "long", day: "numeric", month: "long" });
  vue.innerHTML = `<div class="page"><div class="page-corps">
    <header class="page-tete"><h1>Réviser</h1></header>
    ${carteReprise()}
    <div class="hub">
      <section class="carte action-rev hub-jour"><div><h2>${dus.length ? `${pluriel(dus.length, "question")} à revoir aujourd'hui` : "Rien à revoir aujourd'hui"}</h2>
        <p>${dus.length ? `Environ ${pluriel(Math.max(1, Math.round(dus.length * 0.5)), "minute")}, toutes matières mélangées.` : v.premiere ? `Prochaine échéance ${jour(v.premiere)} : ${pluriel(v.nPremiere, "question")}.` : "Les questions travaillées reviennent ici à l'échéance prévue."}</p>
        ${dus.length && v.texte ? `<p>À venir : ${v.texte}.</p>` : ""}</div>
        ${dus.length ? `<a class="btn btn-primary" href="${lienRevision("revoir")}">${ICONE_JOUER}Commencer</a>` : `<a class="btn btn-primary" href="#entrainement">Composer une séance</a>`}</section>
      <div class="outils hub-liens">
        ${lien("#entrainement", ICO.composer, "Séance sur mesure", "Matières, chapitres, durée, mode examen")}
        ${lien("#erreurs", ICONE_ERREUR, "Mes erreurs", err.length ? "Questions manquées, à refaire" : "Aucune erreur pour l'instant", err.length)}
        ${lien("#notes", ICONES.note, "Mes notes", nbNotes ? "Sous les fiches et les questions" : "Bouton « Ajouter une note » sous chaque bloc de cours", nbNotes)}
        ${lien("#marquees", ICO.marque, "Questions marquées", mar.length ? "Gardées pour plus tard" : "Bouton « Marquer » sous chaque question", mar.length)}
      </div>
      <section class="bloc hub-faibles" aria-labelledby="t-faibles" hidden><h2 class="bloc-t" id="t-faibles">Points faibles</h2><div class="outils" id="faibles"></div></section>
      ${dus.length ? `<section class="bloc hub-mat" aria-labelledby="t-rev-m"><h2 class="bloc-t" id="t-rev-m">À revoir par matière</h2>${listeParOutil(dus, "revoir")}</section>` : ""}
      <section class="bloc hub-avance" aria-labelledby="t-avance" hidden><h2 class="bloc-t" id="t-avance">Avancement</h2><div class="outils" id="avance"></div><p class="sub" id="avance-reste"></p></section>
    </div>
    <p class="sub hub-regle">Répétition espacée : une question manquée revient le lendemain, une question réussie après 2, 4, 7, 15 puis 30 jours. 20 questions par jour au maximum.</p>
  </div></div>`;
  brancherReprise();
  indexOuvert().then((index) => { if (r === rendu) { dessinerFaibles(index); dessinerAvancement(index); } });
}
/* Barre d'avancement : justes, manquées, et le reste jamais vu */
const barreAvancement = (a) => { const pct = (n) => ((100 * n) / a.total).toFixed(1) + "%"; return `<span class="prep-barre" aria-hidden="true"><i style="width:${pct(a.justes)}"></i><i class="ko" style="width:${pct(a.manquees)}"></i></span>`; };
/** Où en est chaque matière commencée (dernière réponse à chaque question) ; un appui prépare une séance sur elle. */
function dessinerAvancement(index) {
  const rev = C.revisionsLocales(), l = outilsVisibles().filter((o) => index[o.id] && !C.estValide(o.id)).map((o) => [o, avancement(index, o.id, rev)]), faits = l.filter(([, a]) => a.neuves < a.total), reste = l.filter(([, a]) => a.total && a.neuves === a.total), z = $("#avance");
  if (!faits.length || !z) return;
  const vues = (a) => { const p = (100 * (a.total - a.neuves)) / a.total; return (p < 1 ? "moins de 1" : Math.floor(p)) + " %"; }, nom = (o) => esc(o.titre) + (l.filter(([x]) => x.titre === o.titre).length > 1 ? ` (${esc(anneeDe(place(o).annee)?.nom || o.annee)})` : "");
  z.innerHTML = faits.sort((x, y) => y[1].neuves / y[1].total - x[1].neuves / x[1].total).reverse().map(([o, a]) => `<div class="outil rev"><a class="outil-lien" href="#entrainement/${esc(o.id)}">${tuileOutil(o)}<span class="outil-t"><b>${nom(o)}</b>${barreAvancement(a)}<small>${vues(a)} vues · ${pluriel(a.justes, "juste")} · ${pluriel(a.manquees, "manquée")}</small></span><span class="rev-n">${CHEVRON}</span></a></div>`).join("");
  $("#avance-reste").innerHTML = reste.length ? `Pas encore ${reste.length > 1 ? "commencées" : "commencée"} : ${reste.map(([o]) => `<a href="#entrainement/${esc(o.id)}">${nom(o)}</a>`).join(", ")}.` : "";
  z.closest("section").hidden = false;
}
/** Chapitres les moins réussis d'après la dernière réponse à chaque question ; un appui lance dix questions du chapitre, les manquées d'abord. */
function dessinerFaibles(index) {
  const l = pointsFaibles(index, C.revisionsLocales(), { garder: (e) => !C.estValide(e.o) && revisable(e) }).slice(0, 5), z = $("#faibles");
  if (!l.length || !z) return;
  const nom = (x) => index[x.o].c.find((c) => c[0] === x.ch) || ["", "", ""];
  z.innerHTML = l.map((x, i) => { const pct = Math.round((100 * x.justes) / x.vues); return `<div class="outil rev"><button class="outil-lien" type="button" data-faible="${i}">${tuileOutil(outilDe(x.o))}
    <span class="outil-t"><b>${esc(nom(x)[1])}</b><small>${esc(index[x.o].t)} · ${x.justes} ${x.justes > 1 ? "justes" : "juste"} sur ${x.vues}</small><span class="outil-av">${jauge(pct)}</span></span><span class="rev-n"><span class="rev-mot">S'entraîner</span>${CHEVRON}</span></button></div>`; }).join("");
  z.closest("section").hidden = false;
  z.querySelectorAll("[data-faible]").forEach((b) => (b.onclick = () => {
    const x = l[+b.dataset.faible], c = candidats(index, new Map([[x.o, new Set([x.ch])]]), { revisions: C.revisionsLocales() });
    ouvrirSeance(choisir(c, 10, { jour: C.jourCle() }), { titre: `${index[x.o].t} : ${nom(x)[2]}` });
  }));
}
/** Contrôle du calendrier (appli.js, ouvrirEvenement) : pour chaque outil lié, questions justes, manquées et jamais vues, puis le rythme pour tout voir avant la date. */
export async function dessinerPreparation(zone, outils, jours) {
  const index = await indexOuvert(), rev = C.revisionsLocales();
  if (!zone.isConnected) return;
  const l = outils.map((o) => [o, index[o.id] ? avancement(index, o.id, rev) : null]), neuves = l.reduce((n, [, a]) => n + (a ? a.neuves : 0), 0);
  const compte = (a) => (a.neuves === a.total ? `${pluriel(a.total, "question")}, aucune vue` : `${pluriel(a.justes, "juste")} · ${pluriel(a.manquees, "manquée")} · ${a.neuves} jamais ${a.neuves > 1 ? "vues" : "vue"}`);
  const parJour = Math.ceil(neuves / Math.max(1, jours)); // au-delà de 60 par jour, le rythme n'a plus de sens : mieux vaut limiter la séance aux chapitres du contrôle
  zone.innerHTML = l.map(([o, a]) => ligneRevision(o, a && a.total ? `${barreAvancement(a)}<small>${compte(a)}</small>` : "")).join("")
    + (!neuves || jours < 1 ? "" : parJour > 60 ? "<p>Séance à limiter aux chapitres du contrôle.</p>" : `<p>Pour voir ${neuves > 1 ? `les ${neuves} questions restantes` : "la question restante"} avant le contrôle : ${jours > 1 ? `${parJour} par jour` : "aujourd'hui"}.</p>`);
}
const ariane = (titre) => `<nav class="ariane" aria-label="Fil d'Ariane"><a href="#revoir">Réviser</a><span aria-hidden="true">›</span><span>${titre}</span></nav>`;
export function vueErreurs() {
  const err = questionsRatees();
  vue.innerHTML = `<div class="page"><div class="page-corps">${ariane("Mes erreurs")}
    <header class="page-tete"><h1>Mes erreurs</h1><p class="sub">Chaque question manquée arrive ici. Elle en sort dès qu'elle est réussie, ou avec le choix « Je la connais ».</p></header>
    ${err.length ? `<section class="carte action-rev"><div><h2>${pluriel(err.length, "question")} à refaire</h2><p>${err.length > 20 ? "20 à la fois, les plus récentes d'abord." : "Avec la correction de chaque proposition."}</p></div><a class="btn btn-primary" href="${lienRevision("erreurs")}">${ICONE_JOUER}${err.length > 20 ? "Commencer" : "Tout refaire"}</a></section>
      <section class="bloc" aria-labelledby="t-err-m"><h2 class="bloc-t" id="t-err-m">Par matière</h2>${listeParOutil(err, "erreurs")}</section>`
      : vide(ICONE_ERREUR, "Aucune erreur pour l'instant", "Les questions manquées dans les QCM s'ajoutent ici automatiquement.")}
  </div></div>`;
}

/* ---------- Questions marquées ---------- */
/** Notes personnelles (compte.js : notes, ecrireNote ; saisie : outils/notes.js), par matière, avec le lien vers le bloc ou la question. */
export function vueNotes() {
  const l = C.notes(), visibles = outilsVisibles(), de = (id) => visibles.find((o) => o.id === id) || (id === "tog" ? visibles.find((o) => o.id === "tog-p1") : null), g = new Map(visibles.map((o) => [o.id, []]));
  for (const n of l) { const k = de(n.o)?.id || ""; if (!g.has(k)) g.set(k, []); g.get(k).push(n); }
  const groupes = [...g].filter(([, x]) => x.length), ligne = (n, ouvert) => `<article class="note-l"><h3>${ouvert && n.a ? `<a href="${esc(n.a)}">${esc(n.i || "Ouvrir")}</a>` : esc(n.i || "Note")}<small>${/\|q:/.test(n.cle) ? "Question" : "Cours"}</small></h3><div class="mnote" data-cle="${esc(n.cle)}"></div></article>`;
  vue.innerHTML = `<div class="page"><div class="page-corps">${ariane("Mes notes")}
    <header class="page-tete page-tete-ligne"><div><h1>Mes notes</h1>${l.length ? `<p class="sub">${pluriel(l.length, "note")}, visible${l.length > 1 ? "s" : ""} dans ce compte seulement.</p>` : ""}</div>${l.length ? `<button class="btn btn-imprimer" type="button" id="notes-imp">${ICONES.imprimer}Imprimer</button>` : ""}</header>
    ${groupes.length ? groupes.map(([id, x]) => `<section class="bloc" aria-labelledby="t-n-${esc(id || "autres")}"><h2 class="bloc-t" id="t-n-${esc(id || "autres")}">${esc(id ? de(id).titre + (visibles.filter((o) => o.titre === de(id).titre).length > 1 ? ` (${anneeDe(place(de(id)).annee)?.nom || de(id).annee})` : "") : "Contenus fermés")}</h2><div class="outils notes-l">${x.map((n) => ligne(n, id)).join("")}</div></section>`).join("")
      : vide(ICONES.note, "Aucune note", "« Ajouter une note », sous chaque bloc de cours et chaque question corrigée, la garde ici.")}
  </div></div>`;
  if (!l.length) return;
  const parCle = new Map(l.map((n) => [n.cle, n]));
  C.chargerNotes().then((N) => vue.querySelectorAll(".notes-l [data-cle]").forEach((z) => { const n = parCle.get(z.dataset.cle); N.monter(z, n.cle, { i: n.i, a: n.a }, () => { if (!C.noteDe(n.cle)) { toast("Note supprimée"); route(); } }); }), (e) => console.warn("Notes :", e.message));
  $("#notes-imp").onclick = () => print();
}
export async function vueMarquees() {
  const l = C.marquees().filter(revisable), r = rendu;
  const page = (html) => { vue.innerHTML = `<div class="page"><div class="page-corps">${ariane("Questions marquées")}<header class="page-tete"><h1>Questions marquées</h1></header>${html}</div></div>`; };
  if (!l.length) return page(vide(ICO.marque, "Aucune question marquée", "Le bouton « Marquer », sous chaque question, la garde ici pour y revenir."));
  page(`<section class="carte action-rev"><div><h2>${pluriel(l.length, "question marquée", "questions marquées")}</h2><p>Une question reste ici tant que la marque n'est pas retirée.</p></div><a class="btn btn-primary" href="${lienRevision("marquees")}">${ICONE_JOUER}Commencer</a></section>
    <div class="outils" id="marquees" aria-busy="true"><p class="vide-mini">Chargement…</p></div>`);
  const { chargerQuestions } = await import("./outils/banque.js?v=a168caef"), banque = await chargerQuestions(l.map((x) => [x.o, x.q]));
  const z = $("#marquees");
  if (r !== rendu || !z) return;
  z.removeAttribute("aria-busy");
  z.innerHTML = l.map((x) => { const q = banque.get(x.o + "|" + x.q), o = outilDe(x.o); return `<div class="outil rev"><a class="outil-lien" href="outils/revision.html?q=${esc(encodeURIComponent(x.o + ":" + x.q))}">${tuileOutil(o)}
      <span class="outil-t"><b class="q-extrait">${esc(q ? q.q : "Question indisponible hors connexion")}</b><small>${esc([o?.titre || q?.outilNom, q?.chNom].filter(Boolean).join(" · "))}</small></span></a>
      <span class="outil-actions"><button class="action" type="button" data-retirer="${esc(x.o + "|" + x.q)}" title="Retirer la marque">${ICONE.fermer}<span class="sr-only">Retirer la marque : ${esc((q ? q.q : "").slice(0, 80))}</span></button></span></div>`; }).join("");
  z.querySelectorAll("[data-retirer]").forEach((b) => (b.onclick = () => { const [o, ...q] = b.dataset.retirer.split("|"); C.marquer(o, q.join("|"), false); toast("Marque retirée"); route(); }));
}

/* ---------- Séance sur mesure ----------
   Choix gardé sur l'appareil : { choix: { <outil>: [chapitres] }, filtre, annales, n (0 : toutes), examen, rythme (secondes par question, 0 : sans limite) }. */
const FILTRES = [["toutes", "Toutes"], ["neuves", "Jamais vues"], ["manquees", "Manquées"], ["marquees", "Marquées"]], NOMBRES = [10, 20, 40, 60, 0], RYTHMES = [[0, "Sans limite"], [45, "45 s"], [60, "1 min"], [90, "1 min 30"]];
let ouverts = new Set(); // outils dont les chapitres sont dépliés
export async function vueEntrainement(cibles = []) {
  const r = rendu;
  vue.innerHTML = `<div class="page"><div class="page-corps">${ariane("Séance sur mesure")}<header class="page-tete"><h1>Séance sur mesure</h1></header>${carteReprise()}<div id="sm"><p class="vide-mini">Chargement des questions…</p></div></div></div>`;
  brancherReprise();
  const index = await indexOuvert();
  if (r !== rendu) return;
  const zone = $("#sm"), dispo = outilsVisibles().filter((o) => index[o.id]);
  if (!dispo.length) { zone.innerHTML = vide(ICO.composer, "Aucune question disponible", C.horsConnexion() ? "Une connexion est nécessaire pour préparer la première séance." : "Les matières ouvertes n'ont pas encore de questions."); return; }
  const rev = C.revisionsLocales(), marques = new Set(C.marquees().map((x) => x.o + "|" + x.q));
  const cfg = { choix: {}, filtre: "toutes", annales: false, n: 20, examen: false, rythme: 60, ...(lire(CLE_CFG) || {}) };
  const choix = new Map(), tous = (o) => index[o].c.map((c) => c[0]);
  for (const o of dispo) {
    const chs = cibles.length ? (cibles.includes(o.id) ? tous(o.id) : []) : (Array.isArray(cfg.choix[o.id]) ? cfg.choix[o.id] : []).filter((ch) => index[o.id].q[ch]);
    if (chs.length) choix.set(o.id, new Set(chs));
  }
  if (!choix.size) { const d = localStorage.getItem("dernier-outil"); if (index[d]) choix.set(d, new Set(tous(d))); }
  if (cibles.length) { cfg.filtre = "toutes"; cfg.annales = false; }

  const annees = CAT.annees.filter((a) => dispo.some((o) => place(o).annee === a.id)), total = (o) => Object.values(index[o].q).reduce((n, l) => n + l.length, 0);
  const seg = (nom, options, valeur, attr = "") => `<div class="segmente" role="group" aria-label="${nom}"${attr}>${options.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === valeur}">${l}</button>`).join("")}</div>`;
  zone.className = "sm";
  zone.innerHTML = `<div class="sm-matieres">${annees.map((a) => `<section class="bloc" aria-labelledby="sm-${esc(a.id)}"><div class="bloc-tete"><h2 id="sm-${esc(a.id)}">${esc(a.nom)}</h2><button class="lien" type="button" data-annee="${esc(a.id)}"></button></div>
      <div class="outils">${dispo.filter((o) => place(o).annee === a.id).map((o) => `<div class="sm-outil" data-o="${esc(o.id)}">
        <label class="sm-tete"><input type="checkbox">${tuileOutil(o)}<span class="outil-t"><b>${esc(o.titre)}</b><small></small></span></label>
        ${index[o.id].c.length > 1 ? `<button class="sm-plus" type="button" aria-expanded="${ouverts.has(o.id)}" aria-controls="sm-ch-${esc(o.id)}">${CHEVRON}<span class="sr-only">Chapitres : ${esc(o.titre)}</span></button>
        <div class="sm-chs" id="sm-ch-${esc(o.id)}"${ouverts.has(o.id) ? "" : " hidden"}>${index[o.id].c.map(([ch, nom, court]) => `<button class="puce" type="button" data-ch="${esc(ch)}" title="${esc(nom)}">${esc(court)}<b></b></button>`).join("")}</div>` : ""}
      </div>`).join("")}</div></section>`).join("")}</div>
    <aside class="sm-options"><section class="carte">
      <h2>Questions</h2><div class="sm-filtres" role="group" aria-label="Questions">${FILTRES.map(([v, l]) => `<button class="puce" type="button" data-filtre="${v}">${l}<b></b></button>`).join("")}</div>
      <button class="ligne sm-annales" type="button" role="switch" aria-checked="${cfg.annales}"><span class="ligne-txt"><b>Annales et cas cliniques seulement</b><small></small></span><span class="interrupteur"></span></button>
      <h2>Nombre</h2>${seg("Nombre de questions", NOMBRES.map((n) => [n, n || "Toutes"]), cfg.n, ' data-seg="n"')}
      <h2>Correction</h2>${seg("Correction", [["false", "Immédiate"], ["true", "À la fin"]], String(cfg.examen), ' data-seg="examen"')}
      <div class="sm-temps"><h2>Temps par question</h2>${seg("Temps par question", RYTHMES, cfg.rythme, ' data-seg="rythme"')}</div>
      <div class="sm-lancer"><p id="sm-resume" role="status"></p><button class="btn btn-primary" type="button" id="sm-go">${ICONE_JOUER}<span>Commencer</span></button></div>
    </section></aside>
    ${historique()}`;

  const contexte = (o = {}) => ({ revisions: rev, marques, filtre: cfg.filtre, annales: cfg.annales, ...o });
  const compter = (o, ch) => candidats(index, new Map([[o, new Set([ch])]]), contexte()).length;
  let liste = [];
  /** Met à jour l'affichage d'après la sélection, sans redessiner la page (le défilement et le focus restent en place). */
  function maj() {
    for (const el of zone.querySelectorAll(".sm-outil")) {
      const o = el.dataset.o, s = choix.get(o) || new Set(), c = tous(o), b = $("input", el);
      b.checked = s.size === c.length; b.indeterminate = s.size > 0 && s.size < c.length;
      el.classList.toggle("choisi", s.size > 0);
      $("small", el).textContent = s.size && s.size < c.length ? `${pluriel(s.size, "chapitre")} sur ${c.length}` : pluriel(total(o), "question");
      el.querySelectorAll("[data-ch]").forEach((x) => { const n = compter(o, x.dataset.ch); x.setAttribute("aria-pressed", String(s.has(x.dataset.ch))); $("b", x).textContent = n; });
    }
    for (const b of zone.querySelectorAll("[data-annee]")) b.textContent = dispo.filter((o) => place(o).annee === b.dataset.annee).every((o) => (choix.get(o.id) || new Set()).size === tous(o.id).length) ? "Tout retirer" : "Tout choisir";
    for (const b of zone.querySelectorAll("[data-filtre]")) { const n = candidats(index, choix, contexte({ filtre: b.dataset.filtre })).length; b.setAttribute("aria-pressed", String(b.dataset.filtre === cfg.filtre)); $("b", b).textContent = n; }
    const an = candidats(index, choix, contexte({ annales: true })).length, ligne = $(".sm-annales", zone);
    ligne.setAttribute("aria-checked", String(cfg.annales));
    $("small", ligne).textContent = an ? pluriel(an, "question déjà tombée", "questions déjà tombées") : "Aucune dans cette sélection";
    liste = candidats(index, choix, contexte());
    const n = cfg.n ? Math.min(cfg.n, liste.length) : liste.length, m = [...choix.values()].filter((s) => s.size).length;
    $(".sm-temps", zone).hidden = !cfg.examen;
    $("#sm-resume").innerHTML = !m ? "Choisir au moins une matière." : !n ? "Aucune question avec ces choix." : `<b>${pluriel(n, "question")}</b> <span>${m > 1 ? m + " matières" : esc(outilDe([...choix].find(([, s]) => s.size)[0]).titre)} · ${cfg.examen && cfg.rythme ? duree(n * cfg.rythme) : "environ " + duree(n * 30)}</span>`;
    $("#sm-go").disabled = !n;
    ecrire(CLE_CFG, { ...cfg, choix: Object.fromEntries([...choix].filter(([, s]) => s.size).map(([o, s]) => [o, [...s]])) });
  }
  zone.onchange = (e) => { const el = e.target.closest(".sm-outil"); if (!el) return; if (e.target.checked) choix.set(el.dataset.o, new Set(tous(el.dataset.o))); else choix.delete(el.dataset.o); maj(); };
  zone.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const o = b.closest(".sm-outil")?.dataset.o;
    if (b.classList.contains("sm-plus")) { const ouvre = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", String(ouvre)); $("#" + CSS.escape("sm-ch-" + o)).hidden = !ouvre; if (ouvre) ouverts.add(o); else ouverts.delete(o); return; }
    if (b.dataset.ch) { const s = new Set(choix.get(o) || []); if (s.has(b.dataset.ch)) s.delete(b.dataset.ch); else s.add(b.dataset.ch); if (s.size) choix.set(o, s); else choix.delete(o); return maj(); }
    if (b.dataset.annee) { const l = dispo.filter((x) => place(x).annee === b.dataset.annee), plein = l.every((x) => (choix.get(x.id) || new Set()).size === tous(x.id).length); for (const x of l) if (plein) choix.delete(x.id); else choix.set(x.id, new Set(tous(x.id))); return maj(); }
    if (b.dataset.filtre) { cfg.filtre = b.dataset.filtre; return maj(); }
    if (b.classList.contains("sm-annales")) { cfg.annales = !cfg.annales; return maj(); }
    const s = b.closest("[data-seg]");
    if (s) { cfg[s.dataset.seg] = s.dataset.seg === "examen" ? b.dataset.v === "true" : Number(b.dataset.v); s.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); return maj(); }
    if (b.id === "sm-go") {
      const l = choisir(liste, cfg.n, { examen: cfg.examen, jour: C.jourCle() }), os = [...new Set(l.map((x) => x.o))], chs = new Set(l.map((x) => x.ch));
      const titre = os.length > 2 ? `${os.length} matières` : os.map((x) => index[x].t).join(" et ") + (os.length === 1 && chs.size === 1 && index[os[0]].c.length > 1 ? " : " + index[os[0]].c.find((c) => c[0] === [...chs][0])[2] : "");
      ouvrirSeance(l, { titre, examen: cfg.examen, limite: l.length * cfg.rythme });
    }
  };
  maj();
}
/** Dernières séances terminées (compte.js : historiqueSeances). */
function historique() {
  const l = C.historiqueSeances().slice(0, 6);
  if (!l.length) return "";
  return `<section class="bloc sm-histo" aria-labelledby="t-histo"><h2 class="bloc-t" id="t-histo">Séances précédentes</h2><ul class="seances">${l.map((s) => { const noms = String(s.m || "").split(",").map((o) => outilDe(o)?.titre).filter(Boolean); return `<li><div class="seance">
      <span class="seance-j"><b>${esc(majuscule(fmtDate(s.d.slice(0, 10), { day: "numeric", month: "short" })))}</b><small>${esc(s.d.slice(11, 16).replace(":", " h "))}</small></span>
      <span class="seance-t"><span>${esc(noms.length > 3 ? `${noms.slice(0, 2).join(", ")} et ${noms.length - 2} autres` : noms.join(", ") || "Séance")}</span><small>${s.x ? "Correction à la fin" : "Correction immédiate"} · ${duree(s.s)}</small></span>
      <span class="rev-n">${s.ok} / ${s.n}</span></div></li>`; }).join("")}</ul></section>`;
}
