/* =====================================================================
   Recherche : fenêtre rapide (loupe, Ctrl K) et page de résultats #recherche[/texte[/type[/outil]]].
   Chargé par appli.js au premier besoin (ouvrirRecherche, parRecherche). Comme admin.js et reviser.js, il reprend l'appli sous le nom « appli »
   (carte d'import d'index.html). Calculs : outils/trouver.js (testé). Textes : outils/recherche.json, une entrée par bloc de fiche, terme du lexique,
   sujet d'annale, technique ou question, refait par node .github/versions.js (.github/index.js). S'y ajoutent les contenus écrits dans l'admin,
   les techniques T.O.G. modifiées, les outils, les pages et le calendrier. Rien d'un contenu fermé à cette personne n'apparaît.
   Benchmark du 26/12/2026 (AMBOSS, Anki, Notion) : réponse dès les premières lettres, définition lisible sans ouvrir la page, passage exact ouvert
   avec les mots surlignés, fautes de frappe corrigées, questions trouvées transformées en séance.
   ===================================================================== */
import {
  $, anneeDe, anneeMasquee, brancherLignes, C, calId, CAT, categoriesDe, CHAPITRES_TOG, CHEVRON, esc, evenementsCal, fermerModal, fmtDate, horaire, ICONE, ICONE_ERREUR, ICONE_REVOIR, ICONES, jourIso,
  listeOutils, majuscule, matiereOuverte, modal, nomEv, nomOrigine, OUTILS, outilsVisibles, ouverte, ouvrirEvenement, place, pluriel, rendu, teinteMatiere, texteEv, vide, visuelMatiere, visuelOutil, vue,
} from "appli";
import { cleQ, indexBanque } from "./outils/index-banque.js?v=b11130a5";
import { choisir } from "./outils/seance.js?v=826189e3";
import { analyser, chercher, extrait, morceaux, preparer, simple } from "./outils/trouver.js?v=c471aff7";

/* ---------- Textes des cours ---------- */
const GROUPE = { l: "lexique", f: "cours", d: "cours", r: "cours", t: "techniques", a: "annales", q: "questions" };
const NOMS = { notes: "Mes notes", lexique: "Lexique", cours: "Cours", techniques: "Techniques", annales: "Annales et cas cliniques", questions: "Questions" };
const COURTS = { ...NOMS, annales: "Annales" };
const PREFERENCE = { notes: 100, lexique: 8, cours: 6, techniques: 4, annales: 2, questions: 0 }; // à pertinence voisine, la définition puis le cours d'abord
const outilDe = (id) => OUTILS.find((o) => o.id === id);
const souffler = () => new Promise((ok) => setTimeout(ok));

let textes = null; // promesse des entrées préparées, gardée le temps de la visite
function chargerTextes() {
  return (textes ||= Promise.all([fetch("outils/recherche.json?v=8a790401").then((r) => { if (!r.ok) throw new Error("textes " + r.status); return r.json(); }), indexBanque()]).then(async ([d, banque]) => {
    const l = [];
    for (const [m, x] of Object.entries(d)) {
      const chs = new Map(m === "tog" ? CHAPITRES_TOG : (banque[m]?.c || []).map((c) => [c[0], c[1]]));
      for (const [type, ch, id, t, texte, a] of x) {
        const o = m === "tog" && /annee=p1/.test(a || "") ? "tog-p1" : m, [vu, autres] = texte.split(" ~ "), outil = outilDe(o);
        const e = preparer({ o, m, type, k: GROUPE[type], ch, id, a, t, x: texte, c: [outil?.titre, outil?.matiere, chs.get(ch)].filter(Boolean).join(" ") });
        if (autres) e.x = vu; // les autres façons d'écrire un terme se cherchent sans s'afficher
        e.chNom = chs.get(ch) || "";
        l.push(e);
        if (l.length % 400 === 0) await souffler(); // petits appareils : la saisie reste fluide
      }
    }
    return l;
  }).catch((e) => { textes = null; throw e; }));
}
/** Contenus écrits dans l'administration (outils créés, techniques T.O.G. ajoutées ou modifiées). */
async function textesAdmin(visibles, base) {
  const l = [], tog = C.techniquesLocales();
  for (const [id, t] of Object.entries(tog.techniques)) if (t && t.titre && !t.supprime) {
    const b = base.find((e) => e.m === "tog" && e.id === id), ch = t.ch || b?.ch || "", c = tog.chapitres.find((x) => x.id === ch), nom = c?.nom || (CHAPITRES_TOG.find((x) => x[0] === ch) || [])[1] || "";
    const annee = String(c?.annee || (CHAPITRES_TOG.find((x) => x[0] === ch) || [])[2] || "P2").toUpperCase(), o = annee === "P1" ? "tog-p1" : "tog";
    const x = [t.art, t.type, t.patient, t.praticien, ...[t.mains, t.temps].flat(), t.action, t.variante].filter((y) => typeof y === "string" && y).join(" · ");
    l.push(preparer({ o, m: "tog", type: "t", k: "techniques", ch, id, a: `?annee=${annee.toLowerCase()}#t-${id}`, t: t.titre, x: x.length > 80 || !b ? x : b.x, c: "T.O.G. " + nom, chNom: nom }));
  }
  await Promise.all(visibles.filter((o) => o.typePerso === "qcm" || o.typePerso === "fiche").map(async (o) => {
    const d = await C.contenu(o.id).catch(() => null), c = [o.titre, o.matiere].filter(Boolean).join(" ");
    for (const q of d?.questions || []) if (q.q) l.push(preparer({ o: o.id, m: "", type: "q", k: "questions", ch: "tout", id: cleQ(q.q), t: q.q, x: [(q.bonnes || []).map((k) => q.choix?.[k]).join(" ; "), q.explication].filter(Boolean).join(" · "), c, chNom: "" }));
    let titre = o.titre;
    for (const b of d?.blocs || []) { if (b.t === "titre") titre = b.v; else if (b.t === "texte") l.push(preparer({ o: o.id, m: "", type: "f", k: "cours", ch: "", id: "", a: "contenu", t: titre, x: b.v.replace(/[*_#]+/g, ""), c, chNom: "" })); }
  }));
  return l;
}
/** Entrées ouvertes à cette personne : outil visible, chapitre ni masqué ni fermé, technique non retirée. */
async function textesOuverts() {
  const visibles = outilsVisibles(), base = await chargerTextes(), ids = new Set(visibles.map((o) => o.id)), perso = C.notes().map((n) => ({ ...n, o: n.o === "tog" && !ids.has("tog") ? "tog-p1" : n.o })).filter((n) => ids.has(n.o) && n.a)
    .map((n) => preparer({ o: n.o, m: "", type: "n", k: "notes", ch: "", id: n.cle, a: n.a, t: n.i, x: n.x, c: outilDe(n.o)?.titre || "", chNom: "" })), tog = C.techniquesLocales(), plus = await textesAdmin(visibles, base);
  const cachesTog = new Set(tog.chapitres.filter((c) => c.cache).map((c) => c.id)), masques = CAT.masques;
  return base.filter((e) => ids.has(e.o) && !(masques[e.m] || []).includes(e.ch) && !(e.m === "tog" && (tog.techniques[e.id]?.supprime || tog.techniques[e.id]?.titre || cachesTog.has(e.ch)))).concat(plus.filter((e) => ids.has(e.o) && !cachesTog.has(e.ch)), perso);
}
/** Énoncés de toutes les questions, pour l'administration (questions les plus manquées) : Map « outil|question » → entrée (t : énoncé, chNom : chapitre). */
export async function titresQuestions() {
  const base = await chargerTextes();
  return new Map([...base, ...await textesAdmin(outilsVisibles(), base)].filter((e) => e.type === "q").map((e) => [e.o + "|" + e.id, e]));
}
const adresse = (e) => {
  if (e.type === "n") return e.a;
  if (e.type === "q") return `outils/revision.html?q=${encodeURIComponent(e.o)}:${encodeURIComponent(e.id)}`;
  if (!e.m) return `outils/contenu.html?id=${encodeURIComponent(e.o)}`;
  const page = `outils/${e.m}.html`;
  return page + (e.a || (e.type === "f" ? `#fiches/${e.ch}/${e.id}` : e.type === "l" ? `#lexique/${e.id}` : e.type === "a" ? `#${e.m === "hematologie" ? "cas" : "annales"}/${e.id}` : "#" + e.id));
};

/* ---------- Outils, matières, pages et calendrier ---------- */
const PAGES = [
  ["Réviser", "Questions à revoir, points faibles", "#revoir", ICONE_REVOIR], ["Séance sur mesure", "Matières, chapitres, mode examen", "#entrainement", ICONES.reglages], ["Mes erreurs", "Questions manquées", "#erreurs", ICONE_ERREUR],
  ["Questions marquées", "Questions gardées de côté", "#marquees", ICONES.signet], ["Mes notes", "Notes personnelles sous les fiches et les questions", "#notes", ICONES.note], ["Calendrier", "Emploi du temps", "#accueil", ICONES.calendrier], ["Favoris", "Outils favoris", "#favoris", ICONE.coeur],
  ["Réglages", "Thème, taille du texte, QCM, notifications", "#reglages", ICONES.reglages], ["Profil", "Compte et progression", "#profil", ICONE.user], ["À propos", "Crédits, vos données", "#a-propos", ICONES.info],
  ["Faire un retour", "Bug, amélioration, contenu à ajouter, erreur", "#retour", C.iconeRetour()],
];
function raccourcis() {
  const visibles = outilsVisibles();
  return [
    ...visibles.map((o) => ({ titre: o.titre, sous: [o.type, o.matiere, anneeDe(place(o).annee)?.nom].filter(Boolean).join(" · "), href: o.fichier, ico: visuelOutil(o), h: teinteMatiere(o.matiere), outil: o.id, cles: `${o.id} ${String(o.matiere || "").replace(/\./g, "")} ${o.description || ""}` })),
    ...CAT.matieres.filter((x) => ouverte(anneeDe(x.annee)) && matiereOuverte(x)).map((x) => ({ titre: x.complet || x.nom, sous: `Matière · ${anneeDe(x.annee).nom}${x.prof ? " · " + x.prof : ""}`, href: "#" + x.annee + "/" + x.id, ico: visuelMatiere(x), h: teinteMatiere(nomOrigine(x)), cles: x.nom.replace(/\./g, "") })),
    ...CAT.annees.filter((a) => !a.verrou && !anneeMasquee(a)).map((a) => ({ titre: `${a.nom}${a.sous ? " · " + a.sous : ""}`, sous: "Année", href: "#" + a.id, ico: ICONES.calendrier })),
    ...visibles.flatMap((o) => categoriesDe(o).filter((c) => c.etat === "ouvert").map((c) => ({ titre: c.nom, sous: `Chapitre · ${o.titre}`, href: c.href, ico: visuelOutil(o), h: teinteMatiere(o.matiere), outil: o.id }))),
    ...PAGES.map(([titre, sous, href, ico]) => ({ titre, sous, href, ico, cles: "page" })),
  ];
}
/** Outils et pages : tous les mots présents ; titre exact, début de titre, titre, puis description. */
function trouverRaccourcis(l, q) {
  const a = analyser(q);
  if (!a.mots.length) return [];
  return l.map((e) => {
    const t = " " + simple(e.titre) + " ", tout = t + simple(e.sous + " " + (e.cles || "")) + " ", debut = (z, w) => z.includes(" " + (w.m.length < 3 ? w.m : w.r)) || (w.m.length > 3 && z.includes(w.r));
    if (!a.mots.every((w) => debut(tout, w))) return null;
    return { e, s: t === " " + a.t + " " ? 60 : t.startsWith(" " + a.t) ? 40 : a.mots.every((w) => debut(t, w)) ? 20 : 4 };
  }).filter(Boolean).sort((x, y) => y.s - x.s).map((x) => x.e);
}
/** Prochaines séances du calendrier qui contiennent tous les mots. */
function trouverSeances(q) {
  const a = analyser(q), auj = jourIso(new Date());
  if (!a.mots.length || a.t.length < 3) return [];
  return evenementsCal().filter((e) => e.date >= auj && !C.sansCours(e)).filter((e) => { const z = " " + simple(texteEv(e)) + " "; return a.mots.every((w) => z.includes(" " + (w.exact ? w.m + " " : w.r))); });
}

/* ---------- Recherches récentes (sur l'appareil) ---------- */
const CLE = "recherches";
const recentes = () => { try { const l = JSON.parse(localStorage.getItem(CLE) || "[]"); return Array.isArray(l) ? l.filter((x) => typeof x === "string").slice(0, 8) : []; } catch { return []; } };
function retenir(q) {
  const t = q.trim().slice(0, 80);
  if (simple(t).length < 2) return;
  try { localStorage.setItem(CLE, JSON.stringify([t, ...recentes().filter((x) => simple(x) !== simple(t))].slice(0, 8))); } catch {}
}
const pucesRecentes = () => ((l) => (l.length ? `<div class="rch-recentes"><h2>Recherches récentes</h2><div class="rch-puces">${l.map((q) => `<button class="puce" type="button" data-rq="${esc(q)}">${esc(q)}</button>`).join("")}<button class="lien" type="button" data-roubli>Effacer</button></div></div>` : ""))(recentes());

let relire = null; // recherche affichée : contenus relus quand le compte ou l'organisation change (événement d'appli.js)
window.addEventListener("droits-relus", () => relire?.());

/* ---------- Une ligne de résultat ---------- */
const marquer = (t, mots) => morceaux(t, mots).map(([m, v]) => (v ? `<mark>${esc(m)}</mark>` : esc(m))).join("");
function ligne(e, mots, long) {
  const o = outilDe(e.o), titre = marquer(e.t, mots), src = [o?.titre, e.chNom].filter(Boolean).join(" · "), reste = mots.filter((w) => !e.T.includes(w.r)); // l'extrait montre ce que le titre ne dit pas
  // question : la réponse ne s'affiche pas, elle se découvre en répondant
  const texte = e.type === "q" ? (mots.some((w) => e.T.includes(w.r)) ? "" : "Mot présent dans la correction") : marquer(extrait(e.x, reste, long ? (e.type === "l" ? 320 : 220) : e.type === "l" ? 190 : 130), mots);
  return `<span class="tuile petite" style="--h:${teinteMatiere(o?.matiere)}" aria-hidden="true">${visuelOutil(o)}</span><span class="res-t"><b>${titre}</b>${texte ? `<span class="res-x">${texte}</span>` : ""}<small>${esc(src)}</small></span>`;
}
/** Avant d'ouvrir un passage : mots à surligner sur la page d'arrivée (outils/surligner.js), recherche retenue. */
function partir(q, mots, e) {
  retenir(q);
  try { localStorage.setItem("dernier-outil", e.o); } catch {}
  try { if (e.type !== "q") sessionStorage.setItem("surligner", JSON.stringify({ m: mots, le: Date.now() })); } catch {}
}
const lienPage = (q, type = "", outil = "") => "#recherche/" + [q.trim(), type, outil].map(encodeURIComponent).join("/").replace(/\/+$/, "");
/** Résultats rangés par type, du groupe le plus pertinent au moins pertinent : [[type, [{ e, s }]]…]. */
function parGroupe(l) {
  const g = new Map();
  for (const x of l) { if (!g.has(x.e.k)) g.set(x.e.k, []); g.get(x.e.k).push(x); }
  return [...g].sort((a, b) => b[1][0].s + PREFERENCE[b[0]] - a[1][0].s - PREFERENCE[a[0]]);
}
/** Ce qui a été compris de la recherche : correction, équivalences, mots absents. */
function precision(r) {
  const p = [];
  if (r.corrige) p.push(`Résultats pour « ${esc(r.corrige)} ».`);
  if (r.absents.length) p.push(`Absent des cours : ${r.absents.map((m) => `« ${esc(m)} »`).join(", ")}.`);
  if (r.proche) p.push("Aucun passage ne réunit tous les mots : résultats les plus proches.");
  if (r.aussi.length) p.push(`Aussi cherché : ${r.aussi.map(esc).join(", ")}.`);
  return p.join(" ");
}
const indisponible = () => (C.horsConnexion() ? "Cours : une connexion est nécessaire à la première recherche." : "Textes des cours indisponibles : actualiser la page.");

/* ---------- Fenêtre rapide ----------
   Le cadre et le champ sont posés par appli.js (ouvrirRecherche), pour que le clavier du téléphone s'ouvre dès l'appui ; ce module y branche les résultats. */
export function brancherPalette(m) {
  const champ = $("#pal-q", m), liste = $("#pal-liste", m), avant = $("#pal-avant", m), mot = $("#pal-mot", m), defile = liste?.parentElement, tactile = matchMedia("(pointer: coarse)").matches;
  if (!champ || !liste) return;
  let base = raccourcis(), l = null, erreur = false, vus = [], sel = 0, minuteur = 0, dessine = null; // dessine : recherche affichée
  const option = (html, x) => { const i = vus.push(x) - 1; return `<a class="palette-item${x.cls || ""}" role="option" id="pal-${i}" aria-selected="false" href="${esc(x.href)}" data-i="${i}">${html}</a>`; };
  const raccourci = (e) => option(`<span class="palette-ico${e.h == null ? "" : " tuile"}"${e.h == null ? "" : ` style="--h:${e.h}"`} aria-hidden="true">${e.ico}</span><span class="palette-txt"><b>${esc(e.titre)}</b><small>${esc(e.sous)}</small></span>`, e);
  const groupe = (nom, lignes) => `<div role="group" aria-label="${nom}"><div class="palette-groupe" aria-hidden="true">${nom}</div>${lignes.join("")}</div>`;
  const marquerSel = (n) => {
    const items = liste.querySelectorAll("[role=option]");
    sel = Math.max(0, Math.min(n, items.length - 1));
    items.forEach((a, i) => { a.classList.toggle("sel", i === sel); a.setAttribute("aria-selected", String(i === sel)); });
    if (items[sel]) champ.setAttribute("aria-activedescendant", items[sel].id); else champ.removeAttribute("aria-activedescendant");
    return items[sel];
  };
  const dessiner = () => {
    const q = champ.value.trim(), court = simple(q).length < 2;
    vus = [];
    dessine = q;
    avant.innerHTML = court ? pucesRecentes() : "";
    mot.innerHTML = "";
    if (court) {
      liste.innerHTML = groupe("Outils", base.filter((e) => e.outil && !e.sous.startsWith("Chapitre")).map(raccourci)) + groupe("Pages", base.filter((e) => e.cles === "page").map(raccourci));
      brancher();
      return;
    }
    const outils = trouverRaccourcis(base, q).slice(0, tactile ? 3 : 4), seances = trouverSeances(q).slice(0, 2), r = l ? chercher(l, q) : null, g = r ? parGroupe(r.l) : [];
    let h = outils.length ? groupe("Outils et pages", outils.map(raccourci)) : "";
    if (seances.length) h += groupe("Calendrier", seances.map((e) => option(`<span class="palette-ico" aria-hidden="true">${ICONES.calendrier}</span><span class="palette-txt"><b>${esc(nomEv(e))}</b><small>${esc(majuscule(fmtDate(e.date, { weekday: "short", day: "numeric", month: "short" })))} · ${esc(horaire(e))}${e.salle ? " · " + esc(e.salle) : ""}</small></span>`, { href: "#accueil", ev: e.id })));
    if (r && r.l.length) {
      if (precision(r)) avant.innerHTML = `<p class="palette-note">${precision(r)}</p>`;
      h += g.map(([k, x]) => groupe(NOMS[k], x.slice(0, k === "questions" || k === "annales" ? 2 : 3).map(({ e }) => option(ligne(e, r.mots), { href: adresse(e), e, mots: r.mots, cls: " res" })))).join("");
      h += option(`<span class="palette-ico" aria-hidden="true">${ICONE.loupe}</span><span class="palette-txt"><b>${r.l.length === 1 ? "Ouvrir la page de recherche" : `Voir les ${r.l.length} résultats`}</b></span>`, { href: lienPage(q), tout: true });
    } else if (!l) mot.innerHTML = `<p class="palette-note">${erreur ? indisponible() : "Lecture des cours…"}</p>`;
    else if (!h) mot.innerHTML = `<p class="vide-mini">Aucun résultat pour « ${esc(q)} ».</p>`;
    liste.innerHTML = h;
    brancher();
  };
  const brancher = () => {
    marquerSel(0);
    defile.scrollTop = 0;
    avant.querySelectorAll("[data-rq]").forEach((b) => (b.onclick = () => { champ.value = b.dataset.rq; dessiner(); champ.focus(); }));
    const oubli = $("[data-roubli]", avant);
    if (oubli) oubli.onclick = () => { try { localStorage.removeItem(CLE); } catch {} dessiner(); champ.focus(); };
    liste.querySelectorAll("[role=option]").forEach((a) => (a.onclick = (ev) => {
      const x = vus[+a.dataset.i], q = champ.value.trim();
      if (x.ev) { ev.preventDefault(); fermerModal(); ouvrirEvenement(x.ev); return; }
      if (x.outil) { try { localStorage.setItem("dernier-outil", x.outil); } catch {} }
      if (x.tout) retenir(q);
      if (x.e) {
        partir(q, x.mots, x.e);
        if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return;
        ev.preventDefault(); // la page de résultats entre dans l'historique : « retour » y ramène, pas à la page d'avant la recherche
        history.pushState(null, "", lienPage(q));
        location.href = x.href;
        return;
      }
      fermerModal();
    }));
  };
  champ.oninput = () => { clearTimeout(minuteur); minuteur = setTimeout(dessiner, l ? 60 : 0); };
  champ.onkeydown = (ev) => {
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); marquerSel(sel + (ev.key === "ArrowDown" ? 1 : -1))?.scrollIntoView({ block: "nearest" }); }
    else if (ev.key === "Enter" && !ev.isComposing) {
      ev.preventDefault();
      clearTimeout(minuteur);
      const q = champ.value.trim();
      if (tactile && simple(q).length > 1) { retenir(q); champ.blur(); fermerModal(); location.hash = lienPage(q); return; } // « Rechercher » du clavier : tous les résultats
      if (dessine !== q) dessiner();
      liste.querySelectorAll("[role=option]")[sel]?.click();
    }
  };
  defile.addEventListener("touchmove", () => champ.blur(), { passive: true }); // clavier du téléphone replié dès que la liste défile
  const lire = () => textesOuverts().then((x) => { l = x; }, (e) => { erreur = true; console.warn("Textes des cours :", e.message); }).then(() => { if (modal.open && champ.isConnected && champ.value.trim()) { const s = sel; dessiner(); marquerSel(s); } });
  dessiner();
  lire();
  relire = () => { if (!modal.open || !champ.isConnected) return; base = raccourcis(); if (!champ.value.trim()) dessiner(); lire(); };
}

/* ---------- Page de résultats ---------- */
const PAGE = 30;
export async function vueRecherche(morceauxHash = []) {
  const lireMorceau = (x) => { try { return decodeURIComponent(x || ""); } catch { return ""; } };
  const [q0, t0, o0] = [0, 1, 2].map((i) => lireMorceau(morceauxHash[i]));
  const S = { q: q0, type: NOMS[t0] ? t0 : "", outil: o0, n: PAGE }, r0 = rendu, y = history.state && history.state.y;
  vue.innerHTML = `<div class="page"><div class="page-corps rch">
    <header class="page-tete"><h1>Recherche</h1><p class="sub" id="rch-sous">Fiches, lexiques, annales, techniques et questions de toutes les matières ouvertes.</p></header>
    <form class="rch-barre" role="search" action="#"><label class="cal-champ rch-champ">${ICONE.loupe}<span class="sr-only">Rechercher dans les cours</span><input id="champ" type="search" placeholder="Terme, muscle, nerf, question…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label></form>
    <div id="rch-filtres" class="rch-filtres" hidden></div>
    <p id="rch-etat" class="rch-etat" role="status"></p>
    <div id="resultats" class="rch-res"></div></div></div>`;
  const champ = $("#champ"), zone = $("#resultats"), etat = $("#rch-etat"), filtres = $("#rch-filtres");
  champ.value = S.q;
  let base = raccourcis(), l = null, minuteur = 0;
  const adresser = () => history.replaceState(history.state, "", S.q.trim() ? lienPage(S.q, S.type, S.outil) : "#recherche");
  const accueil = () => {
    filtres.hidden = true;
    etat.textContent = "";
    zone.innerHTML = pucesRecentes() + `<section class="bloc" aria-labelledby="t-rch-o"><h2 class="bloc-t" id="t-rch-o">Outils</h2>${listeOutils(outilsVisibles())}</section>`;
    zone.querySelectorAll("[data-rq]").forEach((b) => (b.onclick = () => { champ.value = S.q = b.dataset.rq; S.type = S.outil = ""; S.n = PAGE; maj(); }));
    const oubli = $("[data-roubli]", zone);
    if (oubli) oubli.onclick = () => { try { localStorage.removeItem(CLE); } catch {} accueil(); };
    brancherLignes();
  };
  const maj = () => {
    adresser();
    $("#rch-sous").hidden = simple(S.q).length > 1;
    if (simple(S.q).length < 2) return accueil();
    if (!l) { filtres.hidden = true; etat.textContent = l === false ? "" : "Lecture des cours…"; zone.innerHTML = l === false ? vide(ICONE.loupe, "Recherche indisponible", indisponible()) : ""; return; }
    const r = chercher(l, S.q), outils = trouverRaccourcis(base, S.q).slice(0, 4);
    // matières : celles qui ont des résultats ; types : dans la matière choisie
    const nbO = new Map();
    for (const { e } of r.l) nbO.set(e.o, (nbO.get(e.o) || 0) + 1);
    if (S.outil && !nbO.has(S.outil)) S.outil = "";
    const dansO = S.outil ? r.l.filter(({ e }) => e.o === S.outil) : r.l, g = parGroupe(dansO);
    if (S.type && !g.some(([k]) => k === S.type)) S.type = "";
    adresser();
    filtres.hidden = !r.l.length;
    filtres.innerHTML = `<div class="rch-types" role="group" aria-label="Type de résultat"><button class="puce" type="button" data-type="" aria-pressed="${!S.type}">Tout <span class="n">${dansO.length}</span></button>${Object.keys(NOMS).filter((k) => g.some((x) => x[0] === k)).map((k) => `<button class="puce" type="button" data-type="${k}" aria-pressed="${S.type === k}">${COURTS[k]} <span class="n">${g.find((x) => x[0] === k)[1].length}</span></button>`).join("")}</div>
      ${nbO.size > 1 ? `<label class="rch-mat"><span class="sr-only">Matière</span><select class="champ" id="rch-outil"><option value="">Toutes les matières</option>${[...nbO].sort((a, b) => b[1] - a[1]).map(([id, n]) => { const o = outilDe(id), nom = o ? o.titre + (outilsVisibles().filter((x) => x.titre === o.titre).length > 1 ? ` (${anneeDe(place(o).annee)?.nom || o.annee})` : "") : id; return `<option value="${esc(id)}"${S.outil === id ? " selected" : ""}>${esc(nom)} (${n})</option>`; }).join("")}</select></label>` : ""}`;
    filtres.querySelectorAll("[data-type]").forEach((b) => (b.onclick = () => { S.type = b.dataset.type; S.n = PAGE; maj(); $(`[data-type="${S.type}"]`, filtres)?.focus(); }));
    const choixO = $("#rch-outil", filtres);
    if (choixO) choixO.onchange = () => { S.outil = choixO.value; S.n = PAGE; maj(); $("#rch-outil", filtres)?.focus(); };
    etat.innerHTML = r.l.length ? `<span class="sr-only">${pluriel(dansO.length, "résultat")}. </span>${precision(r) ? `<span>${precision(r)}</span>` : ""}` : "";
    const bloc = (k, x, max) => {
      const qs = k === "questions" ? x.map(({ e }) => ({ o: e.o, q: e.id, ch: e.ch || "tout" })) : [];
      return `<section class="bloc" aria-labelledby="t-rch-${k}"><div class="bloc-tete"><h2 id="t-rch-${k}">${NOMS[k]} <span class="n">${x.length}</span></h2>${qs.length > 1 ? `<button class="btn" type="button" data-seance>${qs.length > 20 ? "S'entraîner sur 20 questions" : `S'entraîner sur ces ${qs.length} questions`}</button>` : ""}</div>
        <div class="outils res-liste">${x.slice(0, max).map(({ e }) => `<a class="res" href="${esc(adresse(e))}" data-k="${r.l.findIndex((y) => y.e === e)}">${ligne(e, r.mots, true)}${CHEVRON}</a>`).join("")}</div>
        ${x.length > max ? (S.type ? `<button class="btn rch-suite" type="button" data-suite>Afficher la suite (${x.length - max})</button>` : `<button class="btn rch-suite" type="button" data-tout="${k}">Voir les ${x.length} résultats</button>`) : ""}</section>`;
    };
    const seances = S.type || S.outil ? [] : trouverSeances(S.q).slice(0, 3);
    zone.innerHTML = (!S.type && !S.outil && outils.length ? `<section class="bloc" aria-labelledby="t-rch-o"><h2 class="bloc-t" id="t-rch-o">Outils et pages</h2><div class="rch-raccourcis">${outils.map((e) => `<a class="rch-rac" href="${esc(e.href)}"><span class="palette-ico${e.h == null ? "" : " tuile"}"${e.h == null ? "" : ` style="--h:${e.h}"`} aria-hidden="true">${e.ico}</span><span class="palette-txt"><b>${esc(e.titre)}</b><small>${esc(e.sous)}</small></span></a>`).join("")}</div></section>` : "")
      + (seances.length ? `<section class="bloc" aria-labelledby="t-rch-cal"><h2 class="bloc-t" id="t-rch-cal">Calendrier</h2><ul class="seances">${seances.map((e) => `<li><button type="button" class="seance" data-ev="${esc(e.id)}"><span class="seance-j"><b>${esc(majuscule(fmtDate(e.date, { weekday: "short", day: "numeric", month: "short" })))}</b><small>${esc(horaire(e))}</small></span><span class="seance-t"><span>${esc(nomEv(e))}</span>${e.salle ? `<small>${esc(e.salle)}</small>` : ""}</span>${CHEVRON}</button></li>`).join("")}</ul></section>` : "")
      + (S.type ? g.filter(([k]) => k === S.type).map(([k, x]) => bloc(k, x, S.n)).join("") : g.map(([k, x]) => bloc(k, x, k === "questions" ? 4 : 5)).join(""))
      || `<div class="vide">${ICONE.loupe}<h2>Aucun résultat pour « ${esc(S.q.trim())} »</h2><p>Vérifier l'orthographe, ou essayer un terme plus général.</p><button class="btn" type="button" data-manque>Signaler un contenu manquant</button></div>`;
    zone.querySelectorAll("a.res").forEach((a) => (a.onclick = () => { partir(S.q, r.mots, r.l[+a.dataset.k].e); history.replaceState({ ...history.state, y: scrollY }, ""); }));
    zone.querySelectorAll("[data-ev]").forEach((b) => (b.onclick = () => ouvrirEvenement(b.dataset.ev)));
    zone.querySelectorAll("[data-tout]").forEach((b) => (b.onclick = () => { S.type = b.dataset.tout; S.n = PAGE; maj(); scrollTo(0, 0); }));
    const suite = $("[data-suite]", zone), seance = $("[data-seance]", zone), manque = $("[data-manque]", zone);
    if (suite) suite.onclick = () => { const n = S.n; S.n += PAGE; maj(); zone.querySelectorAll("a.res")[n]?.focus({ preventScroll: true }); };
    if (seance) seance.onclick = async () => {
      const rev = C.revisionsLocales(), qs = dansO.filter(({ e }) => e.k === "questions").map(({ e }) => ({ o: e.o, q: e.id, ch: e.ch || "tout", e: rev[e.o + "|" + e.id] || null }));
      retenir(S.q);
      const { ouvrirSeance } = await import("./reviser.js?v=d1aa8042");
      ouvrirSeance(choisir(qs, 20, { jour: C.jourCle() }), { titre: "Recherche : " + (r.corrige || S.q.trim()).slice(0, 60) });
    };
    if (manque) manque.onclick = () => C.ouvrirRetour("contenu");
  };
  champ.oninput = () => { S.q = champ.value; S.n = PAGE; clearTimeout(minuteur); minuteur = setTimeout(() => { if (r0 === rendu) maj(); }, l ? 90 : 0); };
  $(".rch-barre").onsubmit = (ev) => { ev.preventDefault(); retenir(S.q); if (matchMedia("(pointer: coarse)").matches) champ.blur(); };
  maj();
  if (!S.q || matchMedia("(pointer: fine)").matches) champ.focus({ preventScroll: true });
  if (!Object.keys(C.calendrierLocal(calId())).length) C.chargerCalendrier(calId()).then(() => { if (r0 === rendu && l && S.q) maj(); });
  const lire = async () => { try { l = await textesOuverts(); } catch (e) { l = false; console.warn("Textes des cours :", e.message); } if (r0 === rendu && (S.q || l === false)) maj(); };
  relire = () => { if (r0 === rendu) { base = raccourcis(); lire(); } };
  await lire();
  if (y && r0 === rendu) scrollTo(0, y);
}
