/* =====================================================================
   Administration d'EOPour les nuls : aperçu, contenus, personnes, retours, site, et formulaires du calendrier.
   Chargé par appli.js au premier besoin, seulement pour l'administrateur (les droits sont vérifiés par C.estAdmin et firestore.rules).
   « appli » = appli.js, à l'adresse de la page (carte d'import d'index.html) : ne jamais écrire "./appli.js" ici, il serait chargé deux fois.
   ===================================================================== */
import {
  $, anneeDe, ANNONCE_JOURS, appliquerCatalogue, avatar, BADGE_PREMIUM, C, CAL, calId, carteRetour, CAT, catPublie, CHEVRON, choisirFichier, confirmer,
  dateDe, dateLongue, decaler, depuis, dessinerCalendrier, dessinIcone, esc, fermerModal, fmtDate, GROUPE_CAL, ICO_HEURE, ICO_PLUS, ICONE, ICONE_BULLE,
  ICONE_MAINT, ICONE_REVOIR, ICONE_VERROU, iconeConnue, ICONES, ICONES_MATIERES, jourIso, lienSite, lundiDe, matiereDe, MATIERES, matieresAnnee, modal,
  modeVerrou, nomCal, nomEv, nomOrigine, ORIG, OUTILS, ouvrirCommentaires, ouvrirModal, place, pluriel, rendu, route, sansAccents, slug, svg, toast,
  tuileMatiere, tuileOutil, typeEv, TYPES_EV, vide, visuelOutil, voirCapture, vue, vueAccueil,
} from "appli";
import { indexBanque } from "./outils/index-banque.js?v=5dbfa020";
import { bilanGroupe } from "./outils/seance.js?v=826189e3";

/* ---------- Admin ---------- */
const enMs = (t) => (t && typeof t.toMillis === "function" ? t.toMillis() : 0);

/** « Inscription il y a 3 j », ou la date au-delà d'un mois. */
const quandInscrit = (t) => { const s = depuis(t); return /^(il y a|à l)/.test(s) ? "Inscription " + s : "Inscription le " + dateBadge(t); };
const activiteDe = (m) => (m && m.activite && typeof m.activite === "object" && !Array.isArray(m.activite) ? m.activite : {});
const reussiteDe = (m) => {
  const sc = Object.values(m.scores || {}).filter((s) => s && s.total > 0);
  const t = sc.reduce((a, s) => a + s.total, 0);
  return t ? sc.reduce((a, s) => a + (s.best || 0), 0) / t : -1;
};
/** Les n derniers jours (dates), du plus ancien à aujourd'hui. */
function joursRecents(n = 14) {
  return Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1) + i); return d; });
}
/** Petit graphique en barres (un jour par barre), avec un résumé pour les lecteurs d'écran. */
function barresJours(valeurs, jours, unite) {
  const max = Math.max(1, ...valeurs);
  const total = valeurs.reduce((a, b) => a + b, 0);
  return `<div class="barres" role="img" aria-label="${total} ${unite} sur ${jours.length} jours">
    ${valeurs.map((v, i) => `<div class="barre${i === valeurs.length - 1 ? " auj" : ""}" title="${jours[i].toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} : ${v} ${unite}">
      <span class="barre-n">${v || ""}</span><i style="height:${Math.round((v / max) * 100)}%"></i>
      <small>${jours[i].toLocaleDateString("fr-FR", { weekday: "narrow" })}</small></div>`).join("")}
  </div>`;
}

/* ---------- Admin : quatre sections ----------
   Refonte du 06/12/2026 (« réorganise le panel admin entièrement pour optimiser à fond fonctionnellement et esthétiquement ») :
   Vue d'ensemble (à traiter, raccourcis, chiffres d'activité), Contenus (calendrier, années, matières, outils en lignes dépliables),
   Personnes (comptes et membres réunis : une fiche par personne avec statistiques et accès), Site (accès au site, maintenance,
   alerte, mises en ligne, sauvegarde). Section gardée sur l'appareil (localStorage admin-onglet). Comptes et membres :
   C.comptesAdmin(), relu au plus une fois par minute (donneesAdmin) ; rafraichirAdmin() après chaque écriture. */
const SECTIONS_ADMIN = [["apercu", "Aperçu", ICONES.graphique], ["contenus", "Contenus", ICONES.livre], ["personnes", "Personnes", ICONE.user], ["retours", "Retours", C.iconeRetour()], ["site", "Site", ICONES.reglages]];
let nbRetours = { t: 0, n: 0 }, filtreRetours = "atraiter", typeRetours = "";
const ANCIENS_ONGLETS = { stats: "apercu", organisation: "contenus", comptes: "personnes", membres: "personnes" };
let ongletAdmin = (() => { let v = ""; try { v = localStorage.getItem("admin-onglet") || ""; } catch {} v = ANCIENS_ONGLETS[v] || v; return SECTIONS_ADMIN.some(([k]) => k === v) ? v : "apercu"; })();
let anneeAdmin = null;
let admHaut = false; // changement de section : page remise en haut
let cacheAdmin = null; // { t, d } : comptes et membres, relus au plus une fois par minute
let triPersonnes = "recents", cherchePersonnes = "", filtrePersonnes = "tous";
let selPersonnes = new Set(), dernierCoche = -1; // Personnes : sélection (actions groupées), gardée d'un filtre à l'autre
let outilDeplie = "", chercheOutils = "", filtreOutils = "";
const ICO_EXTERNE = svg('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>');
const ICO_COCHE = svg('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>');

async function donneesAdmin(force) {
  if (!force && cacheAdmin && Date.now() - cacheAdmin.t < 60000) return cacheAdmin.d;
  const d = await C.comptesAdmin();
  cacheAdmin = { t: Date.now(), d };
  return d;
}
/** Après une écriture (accès, création, suppression) : comptes relus, section redessinée. */
function rafraichirAdmin() { cacheAdmin = null; if (location.hash === "#admin") vueAdmin(); }
async function allerAdmin(section, filtre) {
  if (section !== ongletAdmin) selPersonnes.clear();
  ongletAdmin = section;
  try { localStorage.setItem("admin-onglet", section); } catch {}
  if (filtre) { filtrePersonnes = filtre; cherchePersonnes = ""; }
  admHaut = true;
  await vueAdmin();
}
/** Comptes et membres réunis : une ligne par personne { uid, nom, email, vu, compte, admin, membre }. */
function personnesDe(d) {
  const moi = C.utilisateur(), uids = new Set([...d.membres.map((m) => m.uid), ...Object.keys(d.comptes)]);
  const index = new Map(d.membres.map(m => [m.uid, m]));
  return [...uids].map((uid) => {
    const m = index.get(uid) || {}, c = d.comptes[uid] || null;
    return { uid, nom: m.nom || (c && c.nom) || "Sans nom", email: (c && c.email) || m.email || "", vu: enMs(m.vuLe), compte: c, admin: !!moi && uid === moi.uid, membre: m };
  });
}

/* Admin ▸ Rechercher (« / » ou Ctrl K dans l'administration, demande du 20/12/2026 « améliore le panel admin ») : actions, réglages du site,
   sections, filtres, personnes et outils, à partir des données déjà chargées (aucune lecture de plus dans Firestore). Résultats groupés,
   flèches et Entrée ; une personne ouvre sa fiche, un outil s'ouvre déplié dans Contenus. */
function paletteAdmin() {
  const d = cacheAdmin?.d || null, lignes = d ? personnesDe(d) : [], E = [];
  const ajout = (groupe, titre, sous, ico, faire, mots = "") => E.push({ groupe, titre, sous, ico, faire, mots });
  const nouvelOutil = () => { const a = anneeDe(anneeAdmin) || CAT.annees[0]; if (a) formNouvelOutil(a.id, null); else toast("Créer d'abord une année (Contenus)"); };
  ajout("Actions", "Créer un compte", "Identifiants à transmettre", ICONE.user, creerCompteModal, "nouveau membre inscrire");
  ajout("Actions", "Créer un outil", "QCM, fiche ou schéma", ICO.plus, nouvelOutil, "nouveau qcm fiche");
  ajout("Actions", "Publier une annonce", "Notification, pop-up, bandeau", ICONES.megaphone, () => formAnnonce(), "notification message envoyer");
  if (d) ajout("Actions", "Exporter les personnes", "Fichier CSV", ICO.telecharger, () => exporterPersonnes(lignes.filter((l) => !aLaCorbeille(l)), d.mode), "csv excel liste");
  ajout("Site", "Historique des annonces", "Envois et suppression", ICONES.liste, historiqueAnnonces, "notifications");
  ajout("Site", "Maintenance", C.etatMaintenance() ? "Active" : "Désactivée", ICONE_MAINT, formMaintenance);
  ajout("Site", "Alerte e-mail", "À chaque nouvelle inscription", ICONES.mail, () => formAlerte(d?.mode || ""), "web3forms");
  ajout("Site", "Journal des modifications", "Nouveautés et corrections", ICONES.liste, journalModifs, "logs version");
  ajout("Site", "Publier la version bêta", "Dernier envoi, mise en ligne", ICO.envoyer, () => actionAdmin("beta", ""), "beta");
  ajout("Site", "Historique des mises en ligne", "Revenir à une version précédente", ICO_HEURE, () => actionAdmin("versions", ""), "versions restaurer");
  ajout("Site", "Télécharger l'organisation", "Sauvegarde .json", ICO.telecharger, () => actionAdmin("sauver", ""), "sauvegarde backup");
  ajout("Site", "Calendrier", "Modifier sur l'accueil", ICONES.calendrier, () => { location.hash = "#accueil"; }, "emploi du temps cours");
  const clavier = matchMedia("(pointer: fine)").matches;
  SECTIONS_ADMIN.forEach(([k, nom, ico], i) => ajout("Sections", nom, clavier ? `Touche ${i + 1}` : "Section", ico, () => allerAdmin(k)));
  if (d) {
    const etat = (l) => (aLaCorbeille(l) ? "corbeille" : etatAcces(l, d.mode)[0]);
    const n = { premium: lignes.filter((l) => etat(l) !== "corbeille" && l.compte?.premium === true).length, echeance: lignes.filter((l) => etat(l) === "temporaire" && l.compte.expire - Date.now() < 7 * 864e5).length };
    for (const [f, nom] of FILTRES_PERSONNES.slice(1)) {
      const k = n[f] ?? lignes.filter((l) => etat(l) === f).length;
      if (k) ajout("Filtres", `Personnes : ${nom.toLowerCase()}`, pluriel(k, "personne"), ICONE.user, () => allerAdmin("personnes", f));
    }
    for (const l of lignes) E.push({ groupe: "Personnes", titre: l.nom, sous: [l.email, etatAcces(l, d.mode)[1]].filter(Boolean).join(" · "), mots: l.compte?.note || "",
      ico: `<span class="av-s">${avatar({ nom: l.nom, photo: l.membre.photo, avatar: l.membre.avatar, image: l.membre.image })}</span>`, faire: () => fichePersonne(l, d.mode) });
  }
  for (const o of OUTILS.filter((x) => !place(x).supprime)) E.push({ groupe: "Outils", titre: o.titre, sous: [o.matiere, anneeDe(place(o).annee)?.nom].filter(Boolean).join(" · "), ico: visuelOutil(o), mots: o.id,
    faire: async () => {
      outilDeplie = o.id; chercheOutils = ""; filtreOutils = "";
      await allerAdmin("contenus");
      const b = $(`[data-deplier="${CSS.escape(o.id)}"]`);
      b?.scrollIntoView({ block: "center" });
      b?.focus({ preventScroll: true });
    } });
  const ORDRE = ["Actions", "Personnes", "Outils", "Filtres", "Sections", "Site"], MAX = { Personnes: 8, Outils: 6 };
  ouvrirModal(`<div class="palette">
      <label class="palette-champ">${ICONE.loupe}<input id="apal-q" type="search" placeholder="Personne, outil, action…" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="apal-liste" aria-autocomplete="list" aria-label="Rechercher dans l'administration"><kbd>Échap</kbd></label>
      <div class="palette-liste" id="apal-liste" role="listbox" aria-label="Résultats"></div>
      <div class="palette-pied" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> choisir</span><span><kbd>Entrée</kbd> ouvrir</span><span><kbd>Échap</kbd> fermer</span></div>
    </div>`, (m) => {
    m.classList.add("modal-palette", "adm-pal");
    const champ = $("#apal-q", m), liste = $("#apal-liste", m);
    let sel = 0, vus = [];
    const choisir = (e) => { fermerModal(); e.faire(); };
    const dessiner = () => {
      const q = sansAccents(champ.value.trim()), mots = q.split(/\s+/).filter(Boolean);
      const rang = (e) => { const t = sansAccents(e.titre); return t.startsWith(q) ? 0 : t.split(/[\s'’-]+/).some((w) => w.startsWith(mots[0])) ? 1 : 2; };
      const trouves = !mots.length ? E.filter((e) => e.groupe === "Actions" || e.groupe === "Sections")
        : E.filter((e) => mots.every((w) => sansAccents(`${e.titre} ${e.sous} ${e.mots}`).includes(w))).map((e) => ({ e, r: rang(e) })).sort((x, y) => x.r - y.r).map((x) => x.e);
      const groupes = ORDRE.map((g) => [g, trouves.filter((e) => e.groupe === g).slice(0, MAX[g] || 12)]).filter(([, l]) => l.length);
      if (mots.length) groupes.sort((x, y) => rang(x[1][0]) - rang(y[1][0])); // le groupe du meilleur résultat d'abord (tri stable)
      vus = groupes.flatMap(([, l]) => l);
      sel = Math.min(sel, Math.max(0, vus.length - 1));
      let i = 0;
      liste.innerHTML = vus.length ? groupes.map(([g, l]) => `<div role="group" aria-labelledby="apal-g-${g}"><div class="palette-groupe" id="apal-g-${g}">${g}</div>${l.map((e) => { const k = i++; return `<button type="button" class="palette-item${k === sel ? " sel" : ""}" role="option" id="apal-o${k}" aria-selected="${k === sel}" data-i="${k}" tabindex="-1">
        <span class="palette-ico" aria-hidden="true">${e.ico}</span><span class="palette-txt"><b>${esc(e.titre)}</b><small>${esc(e.sous)}</small></span></button>`; }).join("")}</div>`).join("")
        : `<p class="vide-mini">Aucun résultat.</p>`;
      champ.setAttribute("aria-activedescendant", vus.length ? "apal-o" + sel : "");
      liste.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => choisir(vus[+b.dataset.i])));
      liste.querySelector(".sel")?.scrollIntoView({ block: "nearest" });
    };
    champ.oninput = () => { sel = 0; dessiner(); };
    champ.onkeydown = (ev) => {
      if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { sel = (sel + (ev.key === "ArrowDown" ? 1 : -1) + vus.length) % Math.max(1, vus.length); dessiner(); ev.preventDefault(); }
      else if (ev.key === "Enter" && vus[sel]) { ev.preventDefault(); choisir(vus[sel]); }
    };
    dessiner();
    champ.focus();
  });
}

async function vueAdmin() {
  const r = rendu, deja = !!$(".adm", vue), y = scrollY;
  if (!deja) vue.innerHTML = `<h1 class="titre-vue">Administration</h1><p class="vide-mini">Chargement…</p>`;
  if (!(await C.estAdmin())) {
    if (r === rendu) location.hash = "#accueil";
    return;
  }
  if (r !== rendu) return;
  let d = null, erreur = "";
  try { d = await donneesAdmin(); } catch (e) { erreur = C.messageErreur(e) || e.code || "lecture impossible"; }
  if (r !== rendu) return;
  const lignes = d ? personnesDe(d) : [];
  const attente = d ? lignes.filter((l) => !aLaCorbeille(l) && etatAcces(l, d.mode)[0] === "attente").length : 0;
  if (Date.now() - nbRetours.t > 60000) { try { nbRetours = { t: Date.now(), n: await C.nbRetoursNouveaux() }; } catch {} if (r !== rendu) return; }
  const nomSection = { apercu: "Tableau de bord", contenus: "Contenus", personnes: "Personnes", retours: "Retours des membres", site: "Réglages du site" }[ongletAdmin];
  const heure = d && cacheAdmin ? new Date(cacheAdmin.t).toLocaleTimeString("fr-FR", { hour:"2-digit", minute:"2-digit" }) : "";
  const retour = `<a class="adm-retour" href="#accueil">${ICONE.retour}<span>Retour au site</span></a>`;
  vue.innerHTML = `<div class="adm" data-page="${ongletAdmin}">
    <aside class="adm-rail" aria-label="Administration">
      <div class="adm-identite"><img src="icones/eop.svg" width="36" height="36" alt="EOP"><strong>Administration</strong></div>
      <button type="button" class="adm-cherche" data-rac="chercher" aria-keyshortcuts="/ Control+K">${ICONE.loupe}<span>Rechercher</span><kbd aria-hidden="true">/</kbd></button>
      <nav class="adm-nav" aria-label="Sections de l'administration">${SECTIONS_ADMIN.map(([k, nom, ico]) => `<button type="button" data-section="${k}"${ongletAdmin === k ? ' aria-current="page"' : ""}>${ico}<span>${nom}</span>${k === "personnes" && attente ? `<b class="adm-nav-n" aria-label="${pluriel(attente, "inscription")} en attente">${attente}</b>` : ""}${k === "retours" && nbRetours.n ? `<b class="adm-nav-n"><span class="sr-only">, </span>${nbRetours.n}<span class="sr-only"> ${nbRetours.n > 1 ? "nouveaux" : "nouveau"}</span></b>` : ""}</button>`).join("")}</nav>
      <div class="adm-liens"><h2>Raccourcis</h2>
        <button type="button" data-rac="creer">${ICONE.user}Créer un compte</button>
        <button type="button" data-rac="outil">${ICO.plus}Créer un outil</button>
        <a href="#accueil">${ICONES.calendrier}Calendrier</a>
        <button type="button" data-rac="annonce">${ICONES.megaphone}Annonce</button>
      </div>
      <div class="adm-fin">${C.BETA ? `<button type="button" data-rac="beta">${ICONE_BETA}Publier sur le site</button>` : `<a href="${ADRESSE_BETA}index.html#accueil" target="_blank" rel="noopener">${ICONE_BETA}Version bêta</a>`}${retour}</div>
    </aside>
    <div class="adm-espace">
      <div class="adm-mobile">${retour}<strong><img src="icones/eop.svg" width="26" height="26" alt="EOP">Administration</strong></div>
      <header class="adm-entete"><div><h1>${nomSection}</h1>
        <p>${C.BETA ? "<b>Version bêta</b>" : ""}<span>${new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</span></p></div>
        <div class="adm-actions"><button type="button" id="adm-chercher" data-rac="chercher" aria-label="Rechercher" title="Rechercher">${ICONE.loupe}<span>Rechercher</span></button>
        <button type="button" id="stats-maj" aria-label="${heure ? `Mis à jour à ${heure}, actualiser les données` : "Actualiser les données"}" title="Actualiser les données">${ICONE_REVOIR}<span>${heure ? "Mis à jour à "+heure : "Actualiser"}</span></button>
        <button type="button" id="adm-ajouter" aria-label="Actions" aria-expanded="false" aria-controls="adm-menu">${ICO.plus}<span>Actions</span></button></div>
      </header>
      <div id="adm-menu" hidden></div>
      <div class="adm-corps reglages" id="adm-corps"></div>
    </div></div>`;
  const menu = $("#adm-menu"), ajouter = $("#adm-ajouter");
  menu.innerHTML = $(".adm-liens", vue).innerHTML + $(".adm-fin", vue).firstElementChild.outerHTML;
  const bascule = (ouvert) => { menu.hidden = !ouvert; ajouter.setAttribute("aria-expanded", String(ouvert)); };
  ajouter.onclick = () => bascule(menu.hidden);
  $(".adm", vue).onkeydown = e => { if (e.key === "Escape" && !menu.hidden) { bascule(false); ajouter.focus(); } };
  vue.querySelectorAll("[data-rac]").forEach(x => x.onclick = () => {
    if (!menu.hidden) { bascule(false); ajouter.focus(); }
    if (x.dataset.rac === "chercher") return paletteAdmin();
    if (x.dataset.rac === "creer") return creerCompteModal();
    if (x.dataset.rac === "annonce") return formAnnonce();
    if (x.dataset.rac === "beta") return ouvrirBeta();
    const a = anneeDe(anneeAdmin) || CAT.annees[0];
    if (a) formNouvelOutil(a.id, null); else toast("Créer d'abord une année (Contenus)");
  });
  $("#stats-maj").onclick = e => { e.currentTarget.disabled = true; rafraichirAdmin(); };
  vue.querySelectorAll("[data-section]").forEach((b) => (b.onclick = () => allerAdmin(b.dataset.section)));
  const z = $("#adm-corps");
  if (admHaut) { admHaut = false; scrollTo(0, 0); $('.adm-nav [aria-current]', vue).focus({preventScroll:true}); }
  else if (deja) requestAnimationFrame(() => scrollTo(0, y)); // un réglage enregistré ne fait pas remonter la page
  if (ongletAdmin === "contenus") return sectionContenus(z);
  if (ongletAdmin === "site") return sectionSite(z, d);
  if (ongletAdmin === "retours") return sectionRetours(z);
  if (!d) { z.innerHTML = `<p class="erreur vide-mini">Lecture des comptes impossible (${esc(erreur)}).</p>`; return; }
  if (ongletAdmin === "personnes") return sectionPersonnes(z, d, lignes);
  return sectionApercu(z, d, lignes);
}

/* Le graphique exploite les données déjà chargées. Le curseur natif permet aussi
   de lire chaque jour au clavier, au toucher et avec un lecteur d'écran. */
let mesureAdmin = "parties", periodeAdmin = 14;
function graphiqueAdmin(zone, jours, parties, actifs) {
  const graphe = $(".adm-trace", zone), date = $(".adm-jour", zone);
  const format = (j, long) => j.toLocaleDateString("fr-FR", long ? { weekday:"short",day:"numeric",month:"short" } : {day:"numeric",month:"short"});
  function tracer() {
    const valeurs = (mesureAdmin === "parties" ? parties : actifs).slice(-periodeAdmin);
    const dates = jours.slice(-periodeAdmin);
    const max = Math.max(1, ...valeurs);
    const pas = 10 ** Math.floor(Math.log10(max / 4));
    const plafond = Math.ceil(max / (Math.max(1,pas) * 4)) * Math.max(1,pas) * 4;
    const x = i => 100 * (i + .5) / valeurs.length, y = v => 100 - 100 * v / plafond;
    graphe.innerHTML = `
      <div class="adm-axes" aria-hidden="true">${[0,1,2,3,4].map(i => `<span style="bottom:${i*25}%">${+(plafond*i/4).toFixed(1)}</span>`).join("")}</div>
      <div class="adm-barres" aria-hidden="true">${valeurs.map(v => `<i style="height:${100-y(v)}%"></i>`).join("")}</div>
      <div class="adm-dates" aria-hidden="true">${[0,Math.floor(valeurs.length/3),Math.floor(valeurs.length*2/3),valeurs.length-1].map(i => `<span style="left:${i===0?0:i===valeurs.length-1?100:x(i)}%">${format(dates[i],false)}</span>`).join("")}</div>

      <input type="range" min="0" max="${valeurs.length-1}" value="${valeurs.length-1}" step="1" aria-label="Activité quotidienne">`;
    const choix = $("input", graphe);
    function montrer() {
      const i = choix.valueAsNumber, v = valeurs[i];
      graphe.querySelectorAll(".adm-barres i").forEach((barre,j) => barre.classList.toggle("choisie",j===i));
      const lib = mesureAdmin === "parties" ? pluriel(v, "partie") : v + (v > 1 ? " membres actifs" : " membre actif");
      date.innerHTML = `<span>${format(dates[i],true)}</span><b>${lib}</b>`;
      choix.setAttribute("aria-valuetext", format(dates[i],true) + ", " + lib);
    }
    choix.oninput = montrer;
    choix.onpointerdown = e => {
      const rect = graphe.getBoundingClientRect();
      choix.value = Math.floor((e.clientX-rect.left)/rect.width*valeurs.length);
      montrer();
    };
    choix.onpointermove = e => {
      if (e.pointerType !== "mouse" || e.buttons) return;
      const rect = graphe.getBoundingClientRect();
      choix.value = Math.floor((e.clientX-rect.left)/rect.width*valeurs.length);
      montrer();
    };
    montrer();
  }
  const boutons = zone.querySelectorAll("[data-mesure]");
  for (const b of boutons) b.onclick = () => {
    mesureAdmin = b.dataset.mesure;
    boutons.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    tracer();
  };
  const duree = $("select", zone);
  duree.value = periodeAdmin;
  duree.onchange = () => { periodeAdmin = +duree.value; tracer(); };
  tracer();
}

/* ---------- Admin ▸ Retours des membres ---------- */
async function sectionRetours(z) {
  z.innerHTML = `<p class="vide-mini">Chargement…</p>`;
  let l;
  try { l = await C.retoursAdmin(); } catch (e) { z.innerHTML = `<p class="erreur vide-mini">Lecture impossible (${esc(C.messageErreur(e))}).</p>`; return; }
  if (ongletAdmin !== "retours" || !z.isConnected) return;
  nbRetours = { t: Date.now(), n: l.filter((r) => r.statut === "nouveau").length };
  const FILTRES = { atraiter: ["À traiter", (r) => r.statut === "nouveau" || r.statut === "encours"], traites: ["Traités", (r) => r.statut === "fait" || r.statut === "non"], tous: ["Tous", () => true] };
  const dessiner = () => {
    const vus = l.filter(FILTRES[filtreRetours][1]).filter((r) => !typeRetours || r.type === typeRetours);
    const nb = (f) => l.filter(FILTRES[f][1]).length;
    z.innerHTML = `<div class="rt-filtres"><div class="segmente" role="group" aria-label="Retours affichés">${Object.entries(FILTRES).map(([k, [t]]) => `<button type="button" data-rtf="${k}" aria-pressed="${filtreRetours === k}">${t} <b>${nb(k)}</b></button>`).join("")}</div>
      <div class="rt-types" role="group" aria-label="Type">${Object.entries(C.TYPES_RETOUR).map(([k, [t]]) => `<button class="puce" type="button" data-rtt="${k}" aria-pressed="${typeRetours === k}">${esc(t.replace(/^(Un|Une) /, "").replace(/^./, (c) => c.toUpperCase()))} <b>${l.filter((r) => r.type === k && FILTRES[filtreRetours][1](r)).length}</b></button>`).join("")}</div></div>
      ${vus.length ? `<div class="rt-liste">${vus.map((r) => carteRetour(r, true)).join("")}</div>`
        : `<div class="rt-vide"><span class="rt-vide-ico" aria-hidden="true">${ICO_COCHE}</span><p><b>${filtreRetours === "atraiter" ? "Rien à traiter" : "Aucun retour"}</b>${filtreRetours === "atraiter" ? "Tous les retours ont reçu une suite." : "Les retours des membres arriveront ici, avec la page et l'appareil."}</p></div>`}`;
    z.querySelectorAll("[data-rtf]").forEach((b) => (b.onclick = () => { filtreRetours = b.dataset.rtf; dessiner(); }));
    z.querySelectorAll("[data-rtt]").forEach((b) => (b.onclick = () => { typeRetours = typeRetours === b.dataset.rtt ? "" : b.dataset.rtt; dessiner(); }));
    z.querySelectorAll("[data-rt-img]").forEach((b) => (b.onclick = () => voirCapture(b.querySelector("img").src)));
    z.querySelectorAll("[data-rt]").forEach((c) => {
      const r = l.find((x) => x.id === c.dataset.rt);
      $("[data-rt-sup]", c).onclick = () => confirmer("Supprimer ce retour ?", "Le retour disparaît aussi du profil de son auteur.", "Supprimer", async () => {
        try { await C.supprimerRetour(r.id); l = l.filter((x) => x !== r); toast("Retour supprimé"); dessiner(); } catch (e) { toast(C.messageErreur(e)); }
      });
      $("[data-rt-rep]", c).onclick = () => repondreRetour(r, dessiner);
    });
  };
  dessiner();
}
function repondreRetour(r, apres) {
  let statut = r.statut === "nouveau" ? "fait" : r.statut;
  ouvrirModal(`<h3>Répondre à ${esc(r.nom || "ce membre")}</h3>
    <p class="rt-cite">${esc(r.texte.length > 220 ? r.texte.slice(0, 220) + "…" : r.texte)}</p>
    <form id="form-rt">
      <span class="sub">Statut</span>
      <div class="segmente rt-st" role="group" aria-label="Statut">${Object.entries(C.STATUTS_RETOUR).map(([k, t]) => `<button type="button" data-st="${k}" aria-pressed="${statut === k}">${k === "nouveau" ? "Nouveau" : t}</button>`).join("")}</div>
      <label class="sub" for="rt-rep">Réponse visible par le membre (facultatif)</label>
      <textarea class="champ" id="rt-rep" rows="4" maxlength="500" placeholder="Corrigé dans la version du jour."></textarea>
      <label class="rt-notif"><input type="checkbox" id="rt-notif" checked> Prévenir par notification</label>
      <div class="modal-btns"><button class="btn btn-primary" type="submit">Enregistrer</button><button class="btn" type="button" data-fermer>Annuler</button></div>
    </form>`, (m) => {
    $("#rt-rep", m).value = r.reponse || "";
    m.querySelectorAll("[data-st]").forEach((b) => (b.onclick = () => { statut = b.dataset.st; m.querySelectorAll("[data-st]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }));
    $("#form-rt", m).onsubmit = async (e) => {
      e.preventDefault();
      const rep = $("#rt-rep", m).value.trim(), change = rep !== (r.reponse || "");
      try {
        await C.majRetour(r.id, { statut, ...(change ? { reponse: rep } : {}) });
        Object.assign(r, { statut }, change ? { reponse: rep, repLe: Date.now(), vu: false } : {});
        if (rep && change && $("#rt-notif", m).checked) C.envoyerNotifMembre(r.uid, "Réponse à votre retour", rep).catch(() => {});
        fermerModal(); toast("Retour mis à jour"); apres();
      } catch (err) { toast(C.messageErreur(err)); }
    };
  });
}


/* ---------- Admin ▸ Vue d'ensemble ---------- */
function sectionApercu(z, d, lignes) {
  const liste = d.membres, etat = (l) => aLaCorbeille(l) ? "corbeille" : etatAcces(l, d.mode)[0];
  const jours = joursRecents(14);
  const cles = jours.map((x) => C.jourCle(x));
  const auj = cles[cles.length - 1], sept = cles.slice(-7);
  const actifsAuj = liste.filter((m) => activiteDe(m)[auj]).length;
  const actifs7 = liste.filter((m) => sept.some((j) => activiteDe(m)[j])).length;
  const nouveaux = liste.filter((m) => enMs(m.creeLe) && Date.now() - enMs(m.creeLe) < 7 * 864e5).length;
  const vus24 = liste.filter((m) => Date.now() - enMs(m.vuLe) < 864e5).length;
  const enLigne = liste.filter((m) => Date.now() - enMs(m.vuLe) < 5 * 60000).length;
  const parJour = cles.map((j) => liste.reduce((s, m) => s + (Number(activiteDe(m)[j]) || 0), 0));
  const actifsParJour = cles.map((j) => liste.filter((m) => activiteDe(m)[j]).length);
  const parties7 = parJour.slice(-7).reduce((a, b) => a + b, 0);
  let b = 0, t = 0;
  const parOutil = {};
  for (const m of liste) for (const [id, s] of Object.entries(m.scores || {})) {
    if (!s || !(s.total > 0)) continue;
    b += s.best || 0; t += s.total;
    const o = (parOutil[id] ||= { n: 0, b: 0, t: 0 });
    o.n++; o.b += s.best || 0; o.t += s.total;
  }
  const top = Object.entries(parOutil).sort((x, y) => y[1].n - x[1].n).slice(0, 6);
  const recents = lignes.filter((l) => !l.admin && !aLaCorbeille(l) && enMs(l.membre.creeLe)).sort((x, y) => enMs(y.membre.creeLe) - enMs(x.membre.creeLe)).slice(0, 5);
  const titreOutil = (id) => OUTILS.find((o) => o.id === id) || { titre: id };
  // À traiter : ce qui attend une décision de l'admin
  const attente = lignes.filter((l) => etat(l) === "attente");
  const finProche = lignes.filter((l) => etat(l) === "temporaire" && l.compte.expire - Date.now() < 7 * 864e5);
  const expires = lignes.filter((l) => etat(l) === "expire");
  const noms = (l) => l.slice(0, 3).map((x) => x.nom).join(", ") + (l.length > 3 ? "…" : "");
  const taches = [
    attente.length && [ICONE.user, `${pluriel(attente.length, "inscription")} à valider`, noms(attente), "Valider", "attente"],
    finProche.length && [ICO_HEURE, `${finProche.length} accès à échéance sous 7 jours`, noms(finProche), "Voir", "echeance"],
    expires.length && [ICO_HEURE, `${expires.length} accès expiré${expires.length > 1 ? "s" : ""}`, "Vérifier les droits de connexion.", "Voir", "expire"],
    C.etatMaintenance() && [ICONE_MAINT, "Maintenance active", "Les membres voient l'écran de maintenance.", "Régler", "maintenance"],
    nbRetours.n && [C.iconeRetour(), `${nbRetours.n} ${nbRetours.n > 1 ? "nouveaux retours" : "nouveau retour"} des membres`, "Bugs, améliorations, contenus à ajouter, erreurs.", "Lire", "retours"],
  ].filter(Boolean);
  const chiffre = (n, l, s) => `<div><dt>${l}</dt><dd>${n}</dd><dd>${s}</dd></div>`;
  const outils = top.map(([id, s], i) => {
    const p = Math.round(s.b / s.t * 100);
    return `<tr><td>${i+1}</td><th scope="row">${esc(titreOutil(id).titre)}</th><td>${s.n}</td><td><span class="adm-taux"><i style="width:${Math.max(0,Math.min(p,100))}%"></i></span>${p} %</td></tr>`;
  }).join("");
  z.innerHTML = `
    <dl class="adm-mesures">
      ${chiffre(liste.length, "Membres", nouveaux ? "+"+nouveaux+" en 7 jours" : "Aucun nouveau en 7 jours")}
      ${chiffre(actifs7, "Actifs sur 7 jours", actifsAuj+" aujourd’hui")}
      ${chiffre(parties7, "Parties sur 7 jours", pluriel(parJour.at(-1), "partie")+" aujourd’hui")}
      ${chiffre(t ? Math.round(b / t * 100)+" %" : "—", "Réussite", "Meilleurs scores cumulés")}
    </dl>
    <div class="adm-apercu">
      <div class="adm-col">
      <section class="adm-panneau adm-activite">
        <div class="adm-panneau-titre"><h2>Activité</h2><select aria-label="Période du graphique"><option value="7">7 derniers jours</option><option value="14">14 derniers jours</option></select></div>
        <div class="adm-courbe-choix" role="group" aria-label="Indicateur">${[["parties","Parties"],["actifs","Membres actifs"]].map(([cle,lib]) => `<button type="button" data-mesure="${cle}" aria-pressed="${mesureAdmin===cle}">${lib}</button>`).join("")}</div>
        <div class="adm-jour"></div>
        <div class="adm-trace"></div>
      </section>
      <section class="adm-panneau adm-classement"><h2>Outils les plus utilisés</h2>
        ${top.length ? `<table><thead><tr><th aria-label="Rang">N°</th><th>Outil</th><th>Membres</th><th>Réussite</th></tr></thead><tbody>${outils}</tbody></table>` : `<p class="adm-detail">Aucun score enregistré.</p>`}
      </section>
      <section class="adm-panneau adm-manquees" hidden>
        <div class="adm-panneau-titre"><h2>Questions les plus manquées</h2><button class="lien" type="button" id="adm-manq-tout">Tout voir</button></div>
        <div class="groupe" id="adm-manq"></div>
      </section>
      </div>
      <div class="adm-col">
      <section class="adm-panneau adm-priorites">
        <h2>À traiter</h2>
        <div class="groupe">${taches.length ? taches.map(([ico, titre, sous, act, cle]) => `<button class="ligne adm-tache" type="button" data-tache="${cle}"><span class="adm-tache-ico" aria-hidden="true">${ico}</span>
          <span class="ligne-txt"><b>${esc(titre)}</b><small>${esc(sous)}</small></span><span class="chevron" aria-hidden="true">${CHEVRON}</span></button>`).join("")
          : `<div class="ligne adm-tache"><span class="adm-tache-ico ok" aria-hidden="true">${ICO_COCHE}</span><span class="ligne-txt"><b>Tout est à jour</b><small>Aucune demande en attente ni échéance proche.</small></span></div>`}</div>
      </section>
      <section class="adm-panneau adm-presence">
        <div class="adm-panneau-titre"><h2>Présence</h2><button class="lien" type="button" id="adm-tous">Toutes les personnes</button></div>
        <p class="adm-detail">${enLigne} sur les 5 dernières minutes, ${vus24} en 24 h</p>
        <div class="groupe" id="adm-enligne"><p class="adm-detail">Chargement…</p></div>
      </section>
      <section class="adm-panneau adm-inscrits">
        <div class="adm-panneau-titre"><h2>Inscriptions récentes</h2><button class="lien" type="button" id="adm-inscrits">Toutes</button></div>
        <div class="groupe">${recents.length ? recents.map((l) => { const [cl, lib] = etatAcces(l, d.mode); return `<button class="ligne" type="button" data-uid="${esc(l.uid)}"><span class="av-s" aria-hidden="true">${avatar({ nom: l.nom, photo: l.membre.photo, avatar: l.membre.avatar, image: l.membre.image })}</span>
          <span class="ligne-txt"><b>${esc(l.nom)}</b><small>${esc(quandInscrit(enMs(l.membre.creeLe)))}</small></span><span class="acces-badge acces-${cl}">${esc(lib)}</span><span class="chevron" aria-hidden="true">${CHEVRON}</span></button>`; }).join("") : `<p class="adm-detail">Aucune inscription pour l'instant.</p>`}</div>
      </section>
      </div>
    </div>`;
  graphiqueAdmin($(".adm-activite", z), jours, parJour, actifsParJour);
  $("#adm-tous", z).onclick = () => allerAdmin("personnes", "tous");
  $("#adm-inscrits", z).onclick = () => { triPersonnes = "inscription"; allerAdmin("personnes", "tous"); };
  z.querySelectorAll("[data-tache]").forEach((x) => (x.onclick = () => (x.dataset.tache === "maintenance" ? formMaintenance() : x.dataset.tache === "retours" ? (filtreRetours = "atraiter", allerAdmin("retours")) : allerAdmin("personnes", x.dataset.tache))));
  remplirEnLigne(z, lignes, d.mode);
  remplirManquees(z, d);
  z.querySelectorAll("[data-uid]").forEach((x) => (x.onclick = () => fichePersonne(lignes.find((l) => l.uid === x.dataset.uid), d.mode)));
}

/* ---------- Aperçu : questions et chapitres les moins réussis par le groupe ----------
   Réponses de tous les membres, déjà lues avec leur profil (users/{uid}.revisions) : aucune lecture de plus. Une question manquée par beaucoup est
   difficile, mal formulée ou fausse ; un chapitre peu réussi demande une fiche plus claire. Énoncés : recherche.js (titresQuestions). */
const erreurs = (x) => Math.round(100 * (1 - x.justes / x.essais));
const ligneManquee = (x, titres) => { const e = titres.get(x.o + "|" + x.q), o = OUTILS.find((y) => y.id === x.o); return `<a class="ligne adm-manq" href="outils/revision.html?q=${encodeURIComponent(x.o)}:${encodeURIComponent(x.q)}"><span class="ligne-txt"><b>${esc(e ? e.t : "Question retirée")}</b><small>${esc([o ? o.titre : x.o, e && e.chNom, pluriel(x.membres, "membre"), pluriel(x.essais, "réponse")].filter(Boolean).join(" · "))}</small></span><span class="adm-manq-n">${erreurs(x)} %<small>d'erreurs</small></span></a>`; };
async function resultatsGroupe(d) {
  const revs = d.membres.map((m) => m.revisions), b = bilanGroupe(revs);
  if (b.questions.length < 5) b.questions = bilanGroupe(revs, 2).questions; // petit groupe
  const [titres, index] = await Promise.all([import("./recherche.js?v=4c51348c").then((m) => m.titresQuestions()), indexBanque()]);
  b.questions = b.questions.filter((x) => titres.has(x.o + "|" + x.q)); // une question supprimée ne se corrige plus
  return { ...b, titres, index };
}
async function remplirManquees(z, d) {
  const p = $(".adm-manquees", z), l = $("#adm-manq", z);
  let r;
  try { r = await resultatsGroupe(d); } catch (e) { console.warn("Questions manquées :", e.message); return; }
  if (!l.isConnected || !r.questions.length) return;
  l.innerHTML = r.questions.slice(0, 5).map((x) => ligneManquee(x, r.titres)).join("");
  p.hidden = false;
  $("#adm-manq-tout", z).onclick = () => formManquees(r);
}
function formManquees(r) {
  const S = { vue: "questions", outil: "" }, nomO = (id) => { const o = OUTILS.find((x) => x.id === id); return o ? o.titre + (OUTILS.filter((x) => x.titre === o.titre).length > 1 ? ` (${o.annee})` : "") : id; };
  ouvrirModal(`<h3>Résultats du groupe</h3><p>Part de réponses fausses, tous membres et tous essais confondus.</p>
    <div class="adm-manq-choix"><div class="adm-courbe-choix" role="group" aria-label="Affichage">${[["questions", "Questions"], ["chapitres", "Chapitres"]].map(([k, n]) => `<button type="button" data-v="${k}">${n}</button>`).join("")}</div><select class="champ" aria-label="Matière"></select></div>
    <div class="groupe adm-manq-liste"></div><div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>`, (m) => {
    m.classList.add("modal-manquees");
    const choix = $("select", m), liste = $(".adm-manq-liste", m);
    const dessiner = () => {
      const tous = r[S.vue], outils = [...new Set(tous.map((x) => x.o))];
      if (!outils.includes(S.outil)) S.outil = "";
      m.querySelectorAll("[data-v]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === S.vue)));
      choix.innerHTML = `<option value="">Toutes les matières</option>${outils.map((o) => `<option value="${esc(o)}"${o === S.outil ? " selected" : ""}>${esc(nomO(o))}</option>`).join("")}`;
      const l = tous.filter((x) => !S.outil || x.o === S.outil).slice(0, 60);
      liste.innerHTML = l.map((x) => (S.vue === "questions" ? ligneManquee(x, r.titres) : `<div class="ligne adm-manq"><span class="ligne-txt"><b>${esc((r.index[x.o]?.c.find((c) => c[0] === x.ch) || [])[1] || x.ch)}</b><small>${esc([nomO(x.o), pluriel(x.membres, "membre"), pluriel(x.essais, "réponse")].join(" · "))}</small></span><span class="adm-manq-n">${erreurs(x)} %<small>d'erreurs</small></span></div>`)).join("") || `<p class="adm-detail">Pas encore assez de réponses.</p>`;
      liste.scrollTop = 0;
    };
    m.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => { S.vue = b.dataset.v; dessiner(); }));
    choix.onchange = () => { S.outil = choix.value; dessiner(); };
    dessiner();
  });
}

/* ---------- Admin ▸ Personnes : comptes et membres réunis (recherche, filtres par accès, tri, sélection, fiche) ----------
   Sélection (cases à cocher, Maj + clic pour une plage, Échap pour tout désélectionner), gardée d'un filtre à l'autre : barre
   d'actions groupées en bas de la liste (accès permanent ou temporaire, suspension, Premium, notification, export CSV), confirmation
   avec les noms, écritures une à une (C.majAcces, C.definirPremium) puis rafraichirAdmin(). Admin et corbeille : pas de case. */
const FILTRES_PERSONNES = [["tous", "Tous"], ["premium", "Premium"], ["attente", "En attente"], ["temporaire", "Temporaires"], ["echeance", "Sous 7 jours"], ["expire", "Expirés"], ["suspendu", "Suspendus"], ["corbeille", "Corbeille"]];
const TRIS_PERSONNES = [["recents", "Dernière visite"], ["inscription", "Inscription"], ["nom", "Nom"], ["reussite", "Réussite"], ["activite", "Parties sur 7 jours"]];
const ICO_COURONNE = svg('<path d="M4 8.5 8 12l4-6 4 6 4-3.5L18.5 18h-13z"/><path d="M6 21h12"/>');
const ICO_PAUSE = svg('<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>');
/** Parties jouées sur les jours donnés (clés AAAA-MM-JJ). */
const partiesSur = (m, cles) => { const a = activiteDe(m); return cles.reduce((s, k) => s + (Number(a[k]) || 0), 0); };
function sectionPersonnes(z, d, lignes) {
  const cle = (l) => (aLaCorbeille(l) ? "corbeille" : etatAcces(l, d.mode)[0]);
  // « Premium » s'ajoute aux états d'accès : membres Premium hors corbeille
  const garde = (l, f) => {
    if (f === "echeance") return cle(l) === "temporaire" && l.compte.expire - Date.now() < 7 * 864e5;
    if (f === "tous") return cle(l) !== "corbeille";
    if (f === "premium") return cle(l) !== "corbeille" && l.compte?.premium === true;
    return cle(l) === f;
  };
  const nb = (f) => lignes.filter((l) => garde(l, f)).length;
  if (filtrePersonnes !== "tous" && !nb(filtrePersonnes)) filtrePersonnes = "tous";
  if (!TRIS_PERSONNES.some(([v]) => v === triPersonnes)) triPersonnes = "recents";
  const cles7 = joursRecents(7).map((j) => C.jourCle(j));
  const act = new Map(lignes.map((l) => [l.uid, partiesSur(l.membre, cles7)]));
  const modifiable = (l) => !l.admin && !aLaCorbeille(l);
  for (const uid of [...selPersonnes]) { const l = lignes.find((x) => x.uid === uid); if (!l || !modifiable(l)) selPersonnes.delete(uid); }
  const filtresVus = FILTRES_PERSONNES.filter(([f]) => f === "tous" || nb(f));
  const attente = filtrePersonnes === "attente" ? lignes.filter((l) => garde(l, "attente")) : [];
  z.innerHTML = `
    <div class="adm-barre">
      <input class="champ" id="pers-cherche" type="search" placeholder="Chercher un nom, un e-mail, une note" aria-label="Chercher une personne" autocomplete="off">
      <button class="btn adm-exporter" type="button" id="pers-export" aria-label="Exporter la liste affichée (CSV)" title="Exporter la liste affichée (CSV)">${ICO.telecharger}<span>Exporter</span></button>
      <button class="btn btn-primary" type="button" id="pers-creer">${ICO.plus}<span>Créer un compte</span></button>
    </div>
    <div class="adm-filtres">
      <div class="adm-puces-f" role="group" aria-label="Filtrer par accès">${filtresVus.map(([f, nom]) => `<button class="puce" type="button" data-filtre="${f}" aria-pressed="${filtrePersonnes === f}">${nom}<b>${nb(f)}</b></button>`).join("")}</div>
      <label class="adm-choix-f adm-choix-acces"><span>Accès</span><select class="champ" id="pers-filtre">${filtresVus.map(([f, nom]) => `<option value="${f}"${filtrePersonnes === f ? " selected" : ""}>${nom} (${nb(f)})</option>`).join("")}</select></label>
      <label class="adm-choix-f adm-choix-tri"><span>Trier par</span><select class="champ" id="pers-tri">${TRIS_PERSONNES.map(([v, t]) => `<option value="${v}"${triPersonnes === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>
    </div>
    ${attente.length ? `<div class="adm-bandeau"><span>${pluriel(attente.length, "inscription")} en attente</span><button class="btn btn-primary" type="button" id="pers-valider">${ICO_COCHE}<span>Tout valider</span></button></div>` : ""}
    <div class="adm-nb"><label class="adm-tout"><input type="checkbox" id="pers-tout"><span>Tout sélectionner</span></label><span id="pers-nb" role="status"></span></div>
    <div class="adm-colonnes" aria-hidden="true"><span>Personne</span><span class="adm-mail-titre">E-mail</span><span>Dernière visite</span><span>Réussite</span><span>7 jours</span><span>Accès</span></div>
    <div class="groupe adm-pers-liste" id="pers-liste"></div>
    <div class="adm-lot" id="pers-lot" role="region" aria-label="Actions sur la sélection" hidden></div>`;
  const ligne = (l) => {
    const [cl, lib] = etatAcces(l, d.mode), r = reussiteDe(l.membre), p = act.get(l.uid), ok = modifiable(l), choisie = ok && selPersonnes.has(l.uid);
    return `<div class="adm-pers-l${choisie ? " choisie" : ""}">${ok ? `<label class="adm-sel"><input type="checkbox" data-sel="${esc(l.uid)}"${choisie ? " checked" : ""}><span class="sr-only">Sélectionner ${esc(l.nom)}</span></label>` : `<span class="adm-sel" aria-hidden="true"></span>`}
      <button class="ligne adm-pers" type="button" data-uid="${esc(l.uid)}"><span class="av-s" aria-hidden="true">${avatar({ nom: l.nom, photo: l.membre.photo, avatar: l.membre.avatar, image: l.membre.image })}</span>
      <span class="ligne-txt"><b>${esc(l.nom)}${l.compte?.premium === true ? " " + BADGE_PREMIUM : ""}</b><small>${esc(l.email || "E-mail inconnu")}</small>${l.compte?.note ? `<small>${esc(l.compte.note)}</small>` : ""}</span>
      <span class="adm-visite">${l.vu ? depuis(l.vu) : "Jamais"}</span>
      <span class="adm-valeur"><span class="sr-only">Réussite </span>${r >= 0 ? Math.round(r * 100) + " %" : "—"}</span>
      <span class="adm-valeur"><span class="sr-only">Parties sur 7 jours </span>${p || "—"}</span>
      <span class="acces-badge acces-${cl}">${esc(lib)}</span><span class="chevron" aria-hidden="true">${CHEVRON}</span></button></div>`;
  };
  const tout = $("#pers-tout", z), lot = $("#pers-lot", z);
  const choisis = () => lignes.filter((l) => selPersonnes.has(l.uid));
  const qui = (liste) => (liste.length === 1 ? liste[0].nom : pluriel(liste.length, "personne"));
  /** Cases, « Tout sélectionner » (état intermédiaire) et barre d'actions suivent la sélection. */
  const majLot = () => {
    const cases = [...z.querySelectorAll("#pers-liste [data-sel]")];
    for (const c of cases) { c.checked = selPersonnes.has(c.dataset.sel); c.closest(".adm-pers-l").classList.toggle("choisie", c.checked); }
    const n = cases.filter((c) => c.checked).length;
    tout.checked = !!cases.length && n === cases.length;
    tout.indeterminate = n > 0 && n < cases.length;
    tout.disabled = !cases.length;
    const liste = choisis();
    lot.hidden = !liste.length;
    if (!liste.length) return;
    const susp = liste.every((l) => l.compte?.statut === "suspendu"), prem = liste.every((l) => l.compte?.premium === true);
    const b = (k, ico, t) => `<button type="button" data-lot="${k}">${ico}<span>${t}</span></button>`;
    lot.innerHTML = `<div class="adm-lot-n"><button class="adm-lot-x" type="button" data-lot="vider" aria-label="Tout désélectionner" title="Tout désélectionner (Échap)">${ICONE.fermer}</button><span><b>${liste.length}</b> ${liste.length > 1 ? "sélectionnées" : "sélectionnée"}</span></div>
      <div class="adm-lot-act">${b("permanent", ICO_COCHE, "Accès permanent")}${b("temporaire", ICO_HEURE, "Temporaire")}${susp ? b("reactiver", ICONE_REVOIR, "Réactiver") : b("suspendre", ICO_PAUSE, "Suspendre")}${prem ? b("sans-premium", ICO_COURONNE, "Retirer Premium") : b("premium", ICO_COURONNE, "Premium")}${b("notifier", ICO.cloche, "Notifier")}${b("exporter", ICO.telecharger, "Exporter")}</div>
      <button class="adm-lot-menu" type="button" data-lot="menu" aria-haspopup="dialog">Actions</button>`;
    lot.querySelectorAll("[data-lot]").forEach((x) => (x.onclick = () => actionLot(x.dataset.lot)));
  };
  /** Feuille des actions (téléphone) : les mêmes que la barre, avec une ligne d'explication. */
  const menuLot = (liste) => {
    const susp = liste.every((l) => l.compte?.statut === "suspendu"), prem = liste.every((l) => l.compte?.premium === true);
    const items = [["permanent", ICO_COCHE, "Accès permanent"], ["temporaire", ICO_HEURE, "Accès temporaire", "Jusqu'à une date"],
      susp ? ["reactiver", ICONE_REVOIR, "Réactiver l'accès"] : ["suspendre", ICO_PAUSE, "Suspendre l'accès", "Données gardées"],
      prem ? ["sans-premium", ICO_COURONNE, "Retirer Premium"] : ["premium", ICO_COURONNE, "Membre Premium", "Vidéos de l'école et contenus Premium"],
      ["notifier", ICO.cloche, "Notifier", "Notification, pop-up, bandeau"], ["exporter", ICO.telecharger, "Exporter", "Fichier CSV"]];
    ouvrirModal(`<h3>${liste.length > 1 ? liste.length + " personnes sélectionnées" : esc(liste[0].nom)}</h3>
      <div class="groupe adm-lot-feuille">${items.map(([k, ico, t, s]) => `<button class="ligne" type="button" data-k="${k}"><span class="ligne-ico" aria-hidden="true">${ico}</span><span class="ligne-txt"><b>${t}</b>${s ? `<small>${s}</small>` : ""}</span><span class="chevron" aria-hidden="true">${CHEVRON}</span></button>`).join("")}</div>
      <div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>`, (m) => {
      m.querySelectorAll("[data-k]").forEach((x) => (x.onclick = () => { if (x.dataset.k === "exporter") fermerModal(); actionLot(x.dataset.k); }));
    });
  };
  const actionLot = (k) => {
    if (k === "vider") { selPersonnes.clear(); majLot(); return tout.focus(); }
    const liste = choisis();
    if (!liste.length) return;
    if (k === "menu") return menuLot(liste);
    if (k === "exporter") return exporterPersonnes(liste, d.mode);
    if (k === "notifier") return formAnnonce({ pour: { uids: liste.map((l) => l.uid) }, ...(liste.length === 1 ? { nom: liste[0].nom } : {}) });
    const q = qui(liste), acces = (l, o) => C.majAcces(l.uid, { email: l.email, nom: l.nom, ...o });
    const enAttente = liste.some((l) => cle(l) === "attente") ? "Les inscriptions en attente reçoivent un accès permanent." : "";
    const A = {
      permanent: { titre: `Accès permanent pour ${q} ?`, libelle: "Valider", ok: () => `Accès permanent pour ${q}`, faire: (l) => acces(l, { statut: "actif", expire: null }) },
      temporaire: { titre: `Accès temporaire pour ${q}`, date: true, libelle: "Enregistrer", ok: (fin) => `Accès jusqu'au ${dateBadge(fin)} pour ${q}`, faire: (l, fin) => acces(l, { statut: "actif", expire: fin }) },
      suspendre: { titre: `Suspendre l'accès de ${q} ?`, texte: "Données gardées.", libelle: "Suspendre", danger: true, ok: () => `Accès suspendu pour ${q}`, faire: (l) => acces(l, { statut: "suspendu", expire: l.compte?.expire || null }) },
      reactiver: { titre: `Réactiver l'accès de ${q} ?`, libelle: "Réactiver", ok: () => `Accès réactivé pour ${q}`, faire: (l) => acces(l, { statut: "actif", expire: l.compte?.expire || null }) },
      premium: { titre: `Statut Premium pour ${q} ?`, texte: enAttente, libelle: "Rendre Premium", ok: () => `Premium pour ${q}`, faire: (l) => (l.compte?.premium === true ? null : C.definirPremium(l, true)) },
      "sans-premium": { titre: `Retirer Premium à ${q} ?`, libelle: "Retirer Premium", danger: true, ok: () => `Premium retiré à ${q}`, faire: (l) => (l.compte?.premium === true ? C.definirPremium(l, false) : null) },
    }[k];
    if (A) confirmerLot(liste, A);
  };
  let vus = [];
  const dessiner = () => {
    const mots = sansAccents(cherchePersonnes.trim()).split(/\s+/).filter(Boolean);
    const tri = {
      recents: (a, b) => b.vu - a.vu,
      inscription: (a, b) => enMs(b.membre.creeLe) - enMs(a.membre.creeLe),
      nom: (a, b) => a.nom.localeCompare(b.nom, "fr"),
      reussite: (a, b) => reussiteDe(b.membre) - reussiteDe(a.membre),
      activite: (a, b) => act.get(b.uid) - act.get(a.uid) || b.vu - a.vu,
    }[triPersonnes];
    vus = lignes.filter((l) => garde(l, filtrePersonnes) && mots.every((m) => sansAccents(`${l.nom} ${l.email} ${l.compte?.note || ""}`).includes(m))).sort(tri);
    $("#pers-nb", z).textContent = pluriel(vus.length, "personne");
    $("#pers-liste", z).innerHTML = vus.map(ligne).join("") || `<div class="ligne"><span class="ligne-txt"><small>Personne ne correspond à cette recherche.</small></span></div>`;
    z.querySelectorAll("#pers-liste [data-uid]").forEach((x) => (x.onclick = () => fichePersonne(lignes.find((l) => l.uid === x.dataset.uid), d.mode)));
    const cases = [...z.querySelectorAll("#pers-liste [data-sel]")];
    dernierCoche = -1;
    cases.forEach((c, i) => (c.onclick = (e) => {
      const plage = e.shiftKey && dernierCoche >= 0 ? cases.slice(Math.min(i, dernierCoche), Math.max(i, dernierCoche) + 1) : [c];
      for (const x of plage) { if (c.checked) selPersonnes.add(x.dataset.sel); else selPersonnes.delete(x.dataset.sel); }
      dernierCoche = i;
      majLot();
    }));
    majLot();
  };
  const champ = $("#pers-cherche", z);
  champ.value = cherchePersonnes;
  champ.oninput = () => { cherchePersonnes = champ.value; dessiner(); };
  $("#pers-creer", z).onclick = creerCompteModal;
  $("#pers-export", z).onclick = () => exporterPersonnes(vus, d.mode);
  const filtrer = (f, focus) => { filtrePersonnes = f; sectionPersonnes(z, d, lignes); $(focus, z)?.focus(); };
  z.querySelectorAll("[data-filtre]").forEach((x) => (x.onclick = () => filtrer(x.dataset.filtre, `[data-filtre="${x.dataset.filtre}"]`)));
  $("#pers-filtre", z).onchange = (e) => filtrer(e.target.value, "#pers-filtre");
  $("#pers-tri", z).onchange = (e) => { triPersonnes = e.target.value; dessiner(); };
  tout.onchange = () => {
    for (const c of z.querySelectorAll("#pers-liste [data-sel]")) { if (tout.checked) selPersonnes.add(c.dataset.sel); else selPersonnes.delete(c.dataset.sel); }
    majLot();
  };
  z.onkeydown = (e) => { if (e.key === "Escape" && selPersonnes.size && !document.querySelector("dialog[open]")) { selPersonnes.clear(); majLot(); } };
  $("#pers-valider", z)?.addEventListener("click", () => confirmerLot(attente, {
    titre: `Valider ${attente.length > 1 ? "les " + pluriel(attente.length, "inscription") : "l'inscription de " + attente[0].nom} ?`, texte: "Accès permanent.", libelle: "Valider",
    ok: () => (attente.length > 1 ? `${attente.length} inscriptions validées` : "Inscription validée"),
    faire: (l) => C.majAcces(l.uid, { statut: "actif", expire: null, email: l.email, nom: l.nom }),
  }));
  dessiner();
}
/** Confirmation d'une action groupée (noms des personnes, date pour un accès temporaire), puis écritures une à une avec l'avancement. */
function confirmerLot(liste, A) {
  const noms = liste.slice(0, 6).map((l) => l.nom).join(", ") + (liste.length > 6 ? ` et ${pluriel(liste.length - 6, "autre")}` : "");
  const date = A.date ? `<label class="champ-lab" for="lot-fin">Jusqu'au (inclus)</label><input class="champ" type="date" id="lot-fin" value="${jourIso(Date.now() + 30 * 864e5)}" min="${jourIso(Date.now())}">
    <div class="duree-raccourcis">${[[7, "+1 semaine"], [30, "+1 mois"], [90, "+3 mois"], [365, "+1 an"]].map(([n, t]) => `<button class="btn btn-sm" type="button" data-plus="${n}">${t}</button>`).join("")}</div>` : "";
  ouvrirModal(`<h3>${esc(A.titre)}</h3>${liste.length > 1 ? `<p class="lot-noms">${esc(noms)}</p>` : ""}${A.texte ? `<p class="sub">${esc(A.texte)}</p>` : ""}
    <form id="f-lot" novalidate>${date}
      <p class="sub lot-etat" id="lot-etat" role="status" aria-live="polite"></p>
      <div class="modal-btns"><button class="btn ${A.danger ? "btn-danger" : "btn-primary"}" type="submit">${esc(A.libelle)}</button><button class="btn" type="button" data-fermer>Annuler</button></div>
    </form>`, (m) => {
    const champ = $("#lot-fin", m), etat = $("#lot-etat", m);
    m.querySelectorAll("[data-plus]").forEach((b) => (b.onclick = () => { champ.value = jourIso(Date.now() + Number(b.dataset.plus) * 864e5); }));
    $("#f-lot", m).onsubmit = async (e) => {
      e.preventDefault();
      const fin = champ && champ.value ? finDuJour(champ.value) : null;
      if (champ && !(fin > Date.now())) { champ.focus(); etat.textContent = "Choisir une date à venir."; return; }
      m.querySelectorAll("button, input").forEach((x) => (x.disabled = true));
      let fait = 0;
      try {
        for (const l of liste) { etat.textContent = `Enregistrement… ${fait + 1} sur ${liste.length}`; await A.faire(l, fin); fait++; }
        fermerModal();
        toast(A.ok(fin));
      } catch (err) { fermerModal(); toast(`Interrompu après ${fait} sur ${liste.length} : ${C.messageErreur(err) || "enregistrement impossible"}`); }
      selPersonnes.clear();
      rafraichirAdmin();
    };
  });
}
/** Export CSV (séparateur « ; », BOM pour Excel) ; une cellule qui commence par = + - @ est neutralisée (injection de formule). */
function exporterPersonnes(liste, mode) {
  if (!liste.length) return toast("Aucune personne à exporter");
  const cles7 = joursRecents(7).map((j) => C.jourCle(j));
  const cellule = (v) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const lignes = [["Nom", "E-mail", "Accès", "Premium", "Dernière visite", "Inscription", "Réussite (%)", "Parties sur 7 jours", "Note"],
    ...liste.map((l) => {
      const r = reussiteDe(l.membre), cree = enMs(l.membre.creeLe);
      return [l.nom, l.email, aLaCorbeille(l) ? "Supprimé" : etatAcces(l, mode, true)[1], l.compte?.premium === true ? "Oui" : "Non",
        l.vu ? new Date(l.vu).toLocaleString("fr-FR") : "", cree ? new Date(cree).toLocaleDateString("fr-FR") : "", r >= 0 ? Math.round(r * 100) : "", partiesSur(l.membre, cles7), l.compte?.note || ""];
    })];
  const url = URL.createObjectURL(new Blob(["\ufeff" + lignes.map((x) => x.map(cellule).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `personnes-${jourIso(Date.now())}.csv` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast(liste.length > 1 ? `${liste.length} personnes exportées` : "1 personne exportée");
}

/* ---------- Admin ▸ Site : accès au site, maintenance, alerte, mises en ligne, sauvegarde, mon compte ---------- */
/* Journal des modifications (demande du 08/12/2026 : « des logs avec les nouveautés ajoutées ou corrigées dans l'admin ») :
   journal.json, écrit à chaque mise en ligne par .github/journal.js (titres des commits) ; sur la bêta, en plus, ce qui n'est pas encore publié (beta.json). */
const TYPE_CORRECTION = /(?<!annales )corrig|correction|\bbug|répar|plantage|ne \S+ plus|n'\S+ plus|jambages|dépass/i;
async function journalModifs() {
  ouvrirModal(`<h3>Journal des modifications</h3><p>Chargement…</p>`, (m) => m.classList.add("modal-journal"));
  const lire = async (f) => { try { const r = await fetch(f, { cache: "no-cache" }); return r.ok ? await r.json() : null; } catch { return null; } };
  const [j, b] = await Promise.all([lire("journal.json"), C.BETA ? lire("beta.json") : null]);
  const publiees = (j && Array.isArray(j.entrees) ? j.entrees : []);
  const vus = new Set(publiees.map((e) => e.commit));
  const attente = (b && Array.isArray(b.changements) ? b.changements : []).filter((e) => !vus.has(e.commit))
    .map((e) => ({ ...e, type: TYPE_CORRECTION.test(e.titre || "") ? "correction" : "nouveaute" }));
  let filtre = "tout", nb = 40;
  const jour = (iso) => new Date(iso).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const item = (e) => `<li class="jr-item">
      <span class="jr-type jr-${e.type === "correction" ? "corr" : "nouv"}">${e.type === "correction" ? "Correction" : "Nouveauté"}</span>
      <div class="jr-txt"><b>${esc(e.titre)}</b>${e.details ? `<details><summary>Détails</summary><p>${esc(e.details)}</p></details>` : ""}
        <small>${esc(new Date(e.le).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }))} · ${esc(e.commit)}</small></div></li>`;
  const parJour = (liste) => {
    let html = "", dernier = "";
    for (const e of liste) {
      const d = jour(e.le);
      if (d !== dernier) { html += `${dernier ? "</ul>" : ""}<h4 class="jr-jour">${esc(d)}</h4><ul class="jr-liste">`; dernier = d; }
      html += item(e);
    }
    return html + (dernier ? "</ul>" : "");
  };
  const dessiner = () => {
    const garde = (e) => filtre === "tout" || e.type === filtre;
    const compte = (t) => publiees.filter((e) => t === "tout" || e.type === t).length + attente.filter((e) => t === "tout" || e.type === t).length;
    const liste = publiees.filter(garde), att = attente.filter(garde);
    ouvrirModal(`<h3>Journal des modifications</h3>
      <div class="segmente jr-filtres" role="group" aria-label="Type">${[["tout", "Tout"], ["nouveaute", "Nouveautés"], ["correction", "Corrections"]].map(([v, l]) =>
        `<button type="button" data-f="${v}" aria-pressed="${filtre === v}">${l} <small>${compte(v)}</small></button>`).join("")}</div>
      ${att.length ? `<h4 class="jr-jour jr-attente">Sur la bêta, pas encore publié</h4><ul class="jr-liste">${att.map(item).join("")}</ul>` : ""}
      ${liste.length ? parJour(liste.slice(0, nb)) : `<p>${j ? "Aucune entrée." : "Journal disponible après la prochaine mise en ligne du site."}</p>`}
      <div class="modal-btns">${liste.length > nb ? `<button class="btn" type="button" data-plus>Afficher plus</button>` : ""}<button class="btn" type="button" data-fermer>Fermer</button></div>`, (m) => {
      m.classList.add("modal-journal");
      m.querySelectorAll("[data-f]").forEach((x) => (x.onclick = () => { filtre = x.dataset.f; nb = 40; dessiner(); }));
      const p = m.querySelector("[data-plus]"); if (p) p.onclick = () => { nb += 40; dessiner(); };
    });
  };
  dessiner();
}
function sectionSite(z, d) {
  const lignes = d ? personnesDe(d) : [], mode = d ? d.mode : "";
  const sansAcces = lignes.filter((l) => !l.compte && !l.admin);
  const moi = C.utilisateur(), viaEmail = moi && moi.email && !C.compteViaGoogle();
  const maint = C.etatMaintenance();
  const ligneLien = (attr, ico, titre, sous, fin = "") => `<button class="ligne" type="button" ${attr}><span class="ligne-ico" aria-hidden="true">${ico}</span><span class="ligne-txt"><b>${titre}</b><small>${sous}</small></span>${fin}<span class="chevron" aria-hidden="true">${CHEVRON}</span></button>`;
  z.innerHTML = `
    <h2>Annonces</h2>
    <div class="groupe">
      ${ligneLien('data-acte="annonces"', ICONES.megaphone, "Publier une annonce", "Notification, pop-up, bandeau")}
      ${ligneLien('data-acte="annonces-hist"', ICONES.liste, "Historique des annonces", "Envois et suppression")}
    </div>
    <h2>Accès au site</h2>
    <div class="groupe">
      ${mode ? `<div class="ligne colonne adm-acces">
        <div class="segmente" role="group" aria-label="Qui peut entrer"><button type="button" data-mode="libre" aria-pressed="${mode === "libre"}">Inscription libre</button><button type="button" data-mode="invitation" aria-pressed="${mode === "invitation"}">Sur invitation</button></div>
      </div>` : `<div class="ligne"><span class="ligne-txt"><small class="erreur">Mode d'accès illisible pour l'instant.</small></span></div>`}
      ${ligneLien('data-acte="maintenance"', ICONE_MAINT, "Maintenance", maint ? "Écran de maintenance affiché" : "Désactivée", maint ? `<span class="acces-badge acces-suspendu">Active</span>` : "")}
      ${ligneLien('data-acte="alerte"', ICONES.mail, "Alerte e-mail", "À chaque nouvelle inscription")}
      ${sansAcces.length ? ligneLien('data-acte="valider"', ICONES.badge, `Valider ${pluriel(sansAcces.length, "compte")} sans accès défini`, "Accès permanent") : ""}
    </div>
    <h2>Mises en ligne</h2>
    <div class="groupe">
      ${ligneLien('data-acte="journal"', ICONES.liste, "Journal des modifications", "Nouveautés et corrections")}
      ${C.BETA ? "" : `<a class="ligne" href="${ADRESSE_BETA}index.html#accueil" target="_blank" rel="noopener"><span class="ligne-ico" aria-hidden="true">${ICONE_BETA}</span><span class="ligne-txt"><b>Ouvrir la version bêta</b><small>Nouvel onglet</small></span><span class="chevron" aria-hidden="true">${ICO_EXTERNE}</span></a>`}
      ${ligneLien('data-adm="beta" data-id=""', ICO.envoyer, "Publier la version bêta", "Dernier envoi, mise en ligne")}
      ${ligneLien('data-adm="versions" data-id=""', ICO_HEURE, "Historique des mises en ligne", "Revenir à une version précédente")}
    </div>
    <h2>Sauvegarde de l'organisation</h2>
    <div class="groupe">
      ${ligneLien('data-adm="sauver" data-id=""', ICO.telecharger, "Télécharger l'organisation", "Fichier .json")}
      ${ligneLien('data-adm="restaurer" data-id=""', ICO.envoyer, "Restaurer une sauvegarde", "Remplace l'organisation actuelle")}
    </div>
    ${viaEmail ? `<h2>Mon compte</h2><div class="groupe">${ligneLien('data-acte="mon-mdp"', ICO.crayon, "Changer mon mot de passe", esc(moi.email))}</div>` : ""}`;
  for (const titre of z.querySelectorAll("h2")) {
    const groupe = titre.nextElementSibling, section = document.createElement("section");
    titre.before(section);
    section.append(titre, groupe);
  }
  z.querySelectorAll("[data-adm]").forEach((x) => (x.onclick = () => actionAdmin(x.dataset.adm, x.dataset.id)));
  z.querySelectorAll("[data-mode]").forEach((x) => (x.onclick = () => {
    if (x.dataset.mode === mode) return;
    const vers = x.dataset.mode;
    const faire = async () => { try { await C.definirModeAcces(vers); toast(vers === "invitation" ? "Site sur invitation" : "Inscription libre"); } catch (e) { toast(C.messageErreur(e) || "Enregistrement impossible"); } rafraichirAdmin(); };
    if (vers === "invitation" && sansAcces.length) confirmer("Passer sur invitation ?", `${pluriel(sansAcces.length, "compte")} sans accès défini ne pourront plus entrer (ils apparaîtront « en attente »). Il est possible de les valider tous d'abord.`, "Passer sur invitation", faire);
    else faire();
  }));
  $('[data-acte="valider"]', z)?.addEventListener("click", () => confirmer(`Valider ${pluriel(sansAcces.length, "compte")} ?`, "Ils reçoivent un accès permanent ; chacun peut ensuite être suspendu ou limité.", "Valider", async () => {
    try { for (const l of sansAcces) await C.majAcces(l.uid, { statut: "actif", expire: null, email: l.email, nom: l.nom }); toast("Comptes validés"); }
    catch (e) { toast(C.messageErreur(e) || "Validation interrompue"); }
    rafraichirAdmin();
  }));
  $('[data-acte="mon-mdp"]', z)?.addEventListener("click", changerMonMotDePasse);
  $('[data-acte="maintenance"]', z).onclick = formMaintenance;
  $('[data-acte="alerte"]', z).onclick = () => formAlerte(mode);
  $('[data-acte="journal"]', z).onclick = journalModifs;
  $('[data-acte="annonces"]', z).onclick = () => formAnnonce();
  $('[data-acte="annonces-hist"]', z).onclick = historiqueAnnonces;
}
/** Admin ▸ Site ▸ Historique des annonces : les 50 dernières, avec l'envoi de la notification ; supprimer une annonce ou tout l'historique. */
const quandAnnonce = (t) => new Date(t).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).replace(":", " h ");
const destinatairesAnnonce = (a) => (a.pour ? (a.pour.uids ? pluriel(a.pour.uids.length, "personne choisie", "personnes choisies") : `Calendrier ${nomCal(a.pour.cal)}`) : "Tout le monde");
async function historiqueAnnonces() {
  ouvrirModal(`<h3>Historique des annonces</h3><p class="sub">Chargement…</p>`);
  const liste = await C.chargerAnnonces();
  const etat = (a) => !a.notif ? ["neutre", "Sans notification"] : a.le > Date.now() ? ["attente", "Programmée : " + quandAnnonce(a.le)] : a.envoi ? (a.envoi.nb ? ["ok", `Notification reçue par ${pluriel(a.envoi.nb, "appareil")}`] : ["neutre", "Notification envoyée, aucun appareil abonné"]) : ["attente", "Notification en attente d'envoi"];
  const accueil = (a) => a.accueil && a.le <= Date.now() && a.le > Date.now() - ANNONCE_JOURS * 864e5;
  ouvrirModal(`<h3>Historique des annonces</h3>
    <p class="sub">${liste.length ? `${pluriel(liste.length, "annonce")} (50 au plus). Supprimer une annonce la retire de l'accueil et annule un envoi programmé ; une notification déjà reçue disparaît du téléphone à sa prochaine ouverture du site.` : "Aucune annonce publiée."}</p>
    ${liste.length ? `<ul class="annonces-hist">${liste.map((a) => { const [cl, t] = etat(a); return `<li>
      <div class="annonces-hist-tete"><span>${esc(quandAnnonce(a.le))}</span>${accueil(a) ? `<span class="annonce-badge">Sur l'accueil</span>` : ""}${a.popup ? `<span class="annonce-badge doux">Pop-up</span>` : ""}<span class="annonce-badge doux">${esc(destinatairesAnnonce(a))}</span></div>
      ${a.titre ? `<b>${esc(a.titre)}</b>` : ""}<p>${esc(a.texte)}</p>
      ${a.image ? `<img class="annonce-img petite" data-media="${esc(a.image)}" alt="">` : ""}${a.url ? `<small class="sub">Lien : ${esc(a.bouton || "Ouvrir")} · ${esc(a.url)}</small>` : ""}
      <div class="annonces-hist-pied"><span class="annonce-envoi ${cl}">${esc(t)}</span><button class="btn btn-sm" type="button" data-suppr="${esc(a.id)}">Supprimer</button></div></li>`; }).join("")}</ul>` : ""}
    <div class="modal-btns"><button class="btn btn-primary" type="button" data-nouvelle>Publier une annonce</button>${liste.length > 1 ? `<button class="btn btn-danger" type="button" data-tout>Tout supprimer</button>` : ""}<button class="btn" type="button" data-fermer>Fermer</button></div>`, (m) => {
    $("[data-nouvelle]", m).onclick = () => formAnnonce();
    const supprimer = (id, titre, texte) => confirmer(titre, texte, "Supprimer", async () => {
      try { await C.retirerAnnonce(id); toast(id ? "Annonce supprimée" : "Historique vidé"); } catch (x) { toast(C.messageErreur(x) || "Suppression impossible"); }
      historiqueAnnonces();
    });
    m.querySelectorAll("[data-suppr]").forEach((b) => (b.onclick = () => supprimer(b.dataset.suppr, "Supprimer l'annonce ?", "Elle disparaît de l'accueil et de l'historique, pour tout le monde ; un envoi programmé est annulé.")));
    $("[data-tout]", m)?.addEventListener("click", () => supprimer(null, `Supprimer les ${liste.length} annonces ?`, "L'historique est vidé et plus aucune annonce ne s'affiche sur l'accueil."));
  });
  C.hydraterMedias(modal);
}
/** Admin ▸ Site ▸ Annonces (demande du 14/12/2026 : « envoyer des images etc ») : composer une annonce ou une notification.
    Contenu : titre, message, image (réduite, médiathèque), lien + bouton ; affichage au choix : notification sur les appareils, pop-up dans le site,
    bandeau de l'accueil ; destinataires : tout le monde, un calendrier ou des personnes ; envoi tout de suite ou programmé ; modèles ; aperçu.
    `predef` = { pour: { uids: [uid] }, nom } depuis la fiche d'une personne. L'envoi est fait par la fonction Firebase (envoyerAnnonce, sinon minuterie d'une minute). */
const LIENS_ANNONCE = [["./#accueil", "Calendrier (accueil)"], ["./#cours", "Mes cours"], ["./#revoir", "À revoir"], ["./#erreurs", "Mes erreurs"], ["./#reglages", "Réglages"]];
async function formAnnonce(predef = {}) {
  ouvrirModal(`<h3>Annonces</h3><p class="sub">Chargement…</p>`);
  const [liste, modeles] = await Promise.all([C.chargerAnnonces(), C.lireModelesNotif().catch(() => [])]);
  let calendriers = [], gens = null;
  const personne = predef.pour?.uids?.length === 1 ? predef : null;
  const E = { cible: predef.pour ? "personnes" : "tous", cal: "", uids: new Set(predef.pour?.uids || []), image: null, imageUrl: "", lienSel: "", lienExt: "", prog: false, quand: "", notif: true, popup: true, accueil: !personne, modele: "" };
  const inter = (id, titre, sous) => `<button class="ligne" type="button" role="switch" id="${id}" aria-checked="false"><span class="ligne-txt"><b>${titre}</b><small>${sous}</small></span><span class="interrupteur"></span></button>`;
  const outilsLien = OUTILS.filter((o) => o.fichier && !o.beta && !o.prive);
  ouvrirModal(`<h3>${personne ? "Notification à " + esc(personne.nom) : "Annonces"}</h3>
    <form id="f-annonce" class="adm-form env" novalidate>
      ${personne ? `<p class="sub" id="fn-app">Recherche des appareils abonnés…</p>` : ""}
      ${modeles.length ? `<div class="env-modele"><label class="champ-lab" for="fn-modele">Modèle</label><div class="env-ligne"><select class="champ" id="fn-modele"><option value="">Aucun</option>${modeles.map((m) => `<option value="${esc(m.id)}">${esc(m.nom)}</option>`).join("")}</select><button class="btn btn-sm" type="button" data-modele-suppr hidden>Supprimer</button></div></div>` : ""}
      <label class="champ-lab" for="fn-titre">Titre (facultatif)</label>
      <input class="champ" id="fn-titre" type="text" maxlength="60" autocomplete="off" placeholder="Changement de salle">
      <label class="champ-lab" for="fn-texte">Message</label>
      <textarea class="champ" id="fn-texte" maxlength="300" rows="3" placeholder="Le TD de biophysique de jeudi a lieu en salle 12."></textarea>
      <small class="sub" id="fn-compte">0 / 300</small>

      <h4 class="env-t">Image</h4>
      <div class="env-img"><img id="fn-img" alt="" hidden><div class="env-img-btns"><label class="btn btn-sm" for="fn-fichier">Ajouter une image</label><input id="fn-fichier" type="file" accept="image/*" hidden><button class="btn btn-sm" type="button" id="fn-img-x" hidden>Retirer</button></div><small class="sub">Format 2:1, recadré au centre</small></div>

      <h4 class="env-t">Lien</h4>
      <select class="champ" id="fn-lien" aria-label="Page ouverte au clic"><option value="">Aucun lien</option>${LIENS_ANNONCE.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join("")}<optgroup label="Outils">${outilsLien.map((o) => `<option value="${esc(o.fichier)}">${esc(o.titre)}</option>`).join("")}</optgroup><option value="__ext">Adresse externe…</option></select>
      <input class="champ" id="fn-ext" type="url" placeholder="https://" aria-label="Adresse du lien" autocomplete="off" hidden>
      <input class="champ" id="fn-bouton" type="text" maxlength="24" placeholder="Texte du bouton (Ouvrir)" aria-label="Texte du bouton" autocomplete="off" hidden>

      <h4 class="env-t">Affichage</h4>
      <div class="groupe">${inter("fn-notif", "Notification", "Sur les appareils abonnés (Réglages ▸ Notifications), même site fermé")}${inter("fn-popup", "Pop-up dans le site", "Fenêtre de 10 s à l'ouverture d'une page, une fois par appareil")}${inter("fn-accueil", "Bandeau sur l'accueil", `Jusqu'à ce que chacun le ferme (${ANNONCE_JOURS} jours au plus)`)}</div>

      <h4 class="env-t">Destinataires</h4>
      ${personne ? `<p class="sub">${esc(personne.nom)} seulement.</p>` : `<div class="env-choix" role="group" aria-label="Destinataires">
        <button class="puce" type="button" data-cible="tous" aria-pressed="true">Tout le monde</button><button class="puce" type="button" data-cible="cal" aria-pressed="false">Un calendrier</button><button class="puce" type="button" data-cible="personnes" aria-pressed="false">Personnes</button></div>
      <select class="champ" id="fn-cal" aria-label="Calendrier" hidden></select>
      <div id="fn-gens" hidden><input class="champ" id="fn-chercher" type="search" placeholder="Rechercher une personne" aria-label="Rechercher une personne" autocomplete="off"><div class="env-gens" id="fn-liste"></div><small class="sub" id="fn-nb"></small></div>`}

      <h4 class="env-t">Envoi</h4>
      <div class="groupe">${inter("fn-prog", "Programmer", "Choisir la date et l'heure de publication et d'envoi")}</div>
      <input class="champ" id="fn-quand" type="datetime-local" hidden>

      <h4 class="env-t">Aperçu</h4>
      <div id="fn-apercu" class="env-apercu" aria-live="polite"></div>

      <p class="erreur" id="fn-err" role="alert" hidden></p>
      <div class="modal-btns"><button class="btn btn-primary" type="submit" id="fn-ok">Publier</button><button class="btn" type="button" data-modele-enreg>Enregistrer comme modèle</button><button class="btn" type="button" data-fermer>Fermer</button></div>
    </form>
    ${liste.length ? `<button class="ligne lien-hist" type="button" data-hist><span class="ligne-ico" aria-hidden="true">${ICONES.liste}</span><span class="ligne-txt"><b>Historique des annonces</b><small>${pluriel(liste.length, "annonce publiée", "annonces publiées")}, la dernière ${esc(C.momentAnnonce(liste[0].le).toLowerCase())}</small></span><span class="chevron" aria-hidden="true">${CHEVRON}</span></button>` : ""}`, (m) => {
    m.classList.add("modal-cal", "modal-env");
    const titre = $("#fn-titre", m), texteA = $("#fn-texte", m), err = (t) => { const p = $("#fn-err", m); p.textContent = t || ""; p.hidden = !t; };
    const sw = { notif: $("#fn-notif", m), popup: $("#fn-popup", m), accueil: $("#fn-accueil", m), prog: $("#fn-prog", m) };
    const maj = (k) => sw[k].setAttribute("aria-checked", String(!!E[k]));
    const lien = () => { const v = $("#fn-lien", m).value; return v === "__ext" ? $("#fn-ext", m).value.trim() : v; };
    const quandMs = () => (E.prog && $("#fn-quand", m).value ? new Date($("#fn-quand", m).value).getTime() : 0);

    /* aperçu : notification (appareil) et carte du site (pop-up, bandeau) */
    const apercu = () => {
      const t = titre.value.trim(), x = texteA.value.trim() || "Texte de l'annonce", u = lien(), bt = ($("#fn-bouton", m).value.trim() || "Ouvrir");
      const img = E.imageUrl ? `<img class="env-pimg" src="${esc(E.imageUrl)}" alt="">` : "";
      const notif = `<div class="env-notif"><div class="env-notif-t"><img src="icones/icone-192.png?v=2" alt="" width="16" height="16"><span>EOPour les nuls · ${E.prog && quandMs() ? esc(quandAnnonce(quandMs())) : "maintenant"}</span></div><b>${esc(t || "EOPour les nuls")}</b><p>${esc(x)}</p>${img}${u ? `<span class="env-notif-btn">${esc(bt)}</span>` : ""}</div>`;
      const site = `<div class="annonce-site env-site${E.imageUrl ? " avec-img" : ""}">${E.imageUrl ? `<img class="annonce-hero" src="${esc(E.imageUrl)}" alt="">` : ""}<span class="annonce-pastille" aria-hidden="true">${ICONES.megaphone}</span><div class="annonce-corps"><span class="annonce-sur">Annonce · À l'instant</span>${t ? `<b>${esc(t)}</b>` : ""}<p>${esc(x)}</p>${u ? `<span class="annonce-lien">${esc(bt)}</span>` : ""}</div></div>`;
      $("#fn-apercu", m).innerHTML = (E.notif ? `<small class="env-lib">Notification</small>${notif}` : "") + (E.popup || E.accueil ? `<small class="env-lib">${E.popup && E.accueil ? "Pop-up et bandeau" : E.popup ? "Pop-up" : "Bandeau"}</small>${site}` : "") || `<p class="sub">Aucun affichage choisi.</p>`;
    };
    const libelleOk = () => { $("#fn-ok", m).textContent = E.prog ? "Programmer" : E.notif ? "Envoyer" : "Publier"; };
    const tout = () => { for (const k of Object.keys(sw)) maj(k); libelleOk(); apercu(); };
    for (const k of Object.keys(sw)) sw[k].onclick = () => { E[k] = !E[k]; if (k === "prog") { $("#fn-quand", m).hidden = !E.prog; if (E.prog && !$("#fn-quand", m).value) { const d = new Date(Date.now() + 3600000); d.setMinutes(0, 0, 0); $("#fn-quand", m).value = new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); } } tout(); };
    titre.oninput = apercu;
    texteA.oninput = () => { $("#fn-compte", m).textContent = texteA.value.length + " / 300"; apercu(); };
    $("#fn-quand", m).oninput = apercu;
    $("#fn-lien", m).onchange = () => { const v = $("#fn-lien", m).value; $("#fn-ext", m).hidden = v !== "__ext"; $("#fn-bouton", m).hidden = !v; apercu(); };
    $("#fn-ext", m).oninput = apercu; $("#fn-bouton", m).oninput = apercu;

    /* image */
    $("#fn-fichier", m).onchange = (ev) => {
      const f = ev.target.files[0]; ev.target.value = "";
      if (!f) return;
      if (!/^image\//.test(f.type)) return err("Choisir un fichier image.");
      err(""); E.image = f; if (E.imageUrl) URL.revokeObjectURL(E.imageUrl); E.imageUrl = URL.createObjectURL(f);
      $("#fn-img", m).src = E.imageUrl; $("#fn-img", m).hidden = false; $("#fn-img-x", m).hidden = false; apercu();
    };
    $("#fn-img-x", m).onclick = () => { E.image = null; if (E.imageUrl) URL.revokeObjectURL(E.imageUrl); E.imageUrl = ""; $("#fn-img", m).hidden = true; $("#fn-img-x", m).hidden = true; apercu(); };

    /* destinataires */
    if (personne) C.appareilsNotif(personne.pour.uids[0]).then((n) => { $("#fn-app", m).textContent = n ? `${pluriel(n, "appareil abonné", "appareils abonnés")} aux notifications.` : "Aucun appareil abonné : la personne doit activer Réglages ▸ Notifications. Le pop-up reste visible à sa prochaine visite."; }).catch(() => { $("#fn-app", m).textContent = ""; });
    else {
      const cibles = m.querySelectorAll("[data-cible]");
      const nbGens = () => { $("#fn-nb", m).textContent = E.uids.size ? pluriel(E.uids.size, "personne choisie", "personnes choisies") : "Aucune personne choisie"; };
      const listeGens = () => {
        if (!gens) return;
        const q = sansAccents($("#fn-chercher", m).value.trim());
        $("#fn-liste", m).innerHTML = gens.filter((g) => !q || sansAccents(g.nom + " " + g.email).includes(q)).map((g) => `<label class="env-pers"><input type="checkbox" value="${esc(g.uid)}"${E.uids.has(g.uid) ? " checked" : ""}><span><b>${esc(g.nom)}</b><small>${esc(g.email)}</small></span></label>`).join("") || `<p class="sub">Aucune personne trouvée.</p>`;
        nbGens();
      };
      const choisir = async (c) => {
        E.cible = c;
        cibles.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cible === c)));
        $("#fn-cal", m).hidden = c !== "cal"; $("#fn-gens", m).hidden = c !== "personnes";
        if (c === "cal" && !calendriers.length) {
          try { calendriers = await C.listeCalendriers(); } catch { calendriers = []; }
          $("#fn-cal", m).innerHTML = `<option value="">${esc(GROUPE_CAL)} (par défaut)</option>` + calendriers.map((x) => `<option value="${esc(x.id)}">${esc(x.nom)}</option>`).join("");
        }
        if (c === "personnes" && !gens) {
          $("#fn-liste", m).innerHTML = `<p class="sub">Chargement…</p>`;
          try { gens = personnesDe(await donneesAdmin()).filter((g) => g.nom).sort((a, b) => a.nom.localeCompare(b.nom, "fr")); } catch { gens = []; }
          listeGens();
        }
      };
      cibles.forEach((b) => (b.onclick = () => choisir(b.dataset.cible)));
      $("#fn-cal", m).onchange = () => { E.cal = $("#fn-cal", m).value; };
      $("#fn-chercher", m).oninput = listeGens;
      $("#fn-liste", m).onchange = (ev) => { const i = ev.target; if (i.type === "checkbox") { i.checked ? E.uids.add(i.value) : E.uids.delete(i.value); nbGens(); } };
      if (E.cible !== "tous") choisir(E.cible); // destinataires prédéfinis (sélection de Personnes ▸ Notifier) : liste ouverte, cases cochées
    }

    /* modèles */
    const chargerModele = (mod) => {
      titre.value = mod.titre || ""; texteA.value = mod.texte || ""; E.notif = !!mod.notif; E.popup = mod.popup !== false; E.accueil = mod.accueil !== false;
      const v = mod.url || "", connu = v && [...$("#fn-lien", m).options].some((o) => o.value === v);
      $("#fn-lien", m).value = v ? (connu ? v : "__ext") : ""; $("#fn-ext", m).value = connu ? "" : v; $("#fn-ext", m).hidden = !(v && !connu); $("#fn-bouton", m).value = mod.bouton || ""; $("#fn-bouton", m).hidden = !v;
      $("#fn-compte", m).textContent = texteA.value.length + " / 300"; tout();
    };
    $("#fn-modele", m)?.addEventListener("change", (ev) => {
      E.modele = ev.target.value; $("[data-modele-suppr]", m).hidden = !E.modele;
      const mod = modeles.find((x) => x.id === E.modele); if (mod) chargerModele(mod);
    });
    $("[data-modele-suppr]", m)?.addEventListener("click", () => confirmer("Supprimer le modèle ?", "Les annonces déjà publiées ne changent pas.", "Supprimer", async () => {
      try { await C.retirerModeleNotif(E.modele); toast("Modèle supprimé"); } catch (x) { toast(C.messageErreur(x) || "Suppression impossible"); }
      formAnnonce(predef);
    }));
    $("[data-modele-enreg]", m).onclick = () => {
      if (!texteA.value.trim()) return err("Écrire le message avant d'enregistrer le modèle.");
      err(""); const ex = modeles.find((x) => x.id === E.modele);
      confirmerNom(ex ? "Mettre à jour le modèle ?" : "Enregistrer comme modèle", ex ? ex.nom : (titre.value.trim() || "Nouveau modèle"), async (nom) => {
        try { await C.enregistrerModeleNotif({ nom, titre: titre.value, texte: texteA.value, notif: E.notif, popup: E.popup, accueil: E.accueil, url: lien(), bouton: $("#fn-bouton", m).value }, ex && ex.id); toast("Modèle enregistré"); } catch (x) { toast(C.messageErreur(x) || "Enregistrement impossible"); }
        formAnnonce(predef);
      });
    };

    /* envoi */
    $("#f-annonce", m).onsubmit = async (ev) => {
      ev.preventDefault(); err("");
      const texte = texteA.value.trim(), u = lien(), quand = quandMs();
      if (!texte) return err("Écrire le message de l'annonce.");
      if (!E.notif && !E.popup && !E.accueil) return err("Choisir au moins un affichage : notification, pop-up ou bandeau.");
      if (u && !C.urlAnnonceSure(u)) return err("Adresse du lien invalide : elle doit commencer par https://.");
      if (E.cible === "personnes" && !E.uids.size) return err("Choisir au moins une personne.");
      if (E.prog && !(quand > Date.now() + 60000)) return err("Choisir une date de programmation dans le futur.");
      const pour = E.cible === "personnes" ? { uids: [...E.uids] } : E.cible === "cal" ? { cal: E.cal } : null;
      const bouton = ev.submitter || $("#fn-ok", m); bouton.disabled = true; bouton.textContent = "Envoi en cours…";
      let image = "";
      try { if (E.image) image = await C.imagePourAnnonce(E.image); }
      catch (x) { bouton.disabled = false; libelleOk(); return err(x.code === "app/image-lourde" ? "Image trop lourde." : C.messageErreur(x) || "Image refusée."); }
      let id;
      try { id = await C.publierAnnonce({ titre: titre.value, texte, notif: E.notif, popup: E.popup, accueil: E.accueil, image, url: u, bouton: $("#fn-bouton", m).value, pour, quand: E.prog ? quand : 0 }); }
      catch (x) { bouton.disabled = false; libelleOk(); return err(C.messageErreur(x) || "Publication impossible"); }
      if (E.notif && !E.prog) C.envoyerAnnonceMaintenant(id);
      if (vue.querySelector(".cal-page")) dessinerCalendrier();
      resultatAnnonce(id, { notif: E.notif, prog: E.prog ? quand : 0, predef });
    };
    $("[data-hist]", m)?.addEventListener("click", historiqueAnnonces);
    tout();
  });
}
/** Petite fenêtre : demander un nom (modèle). */
function confirmerNom(titre, valeur, action) {
  ouvrirModal(`<h3>${esc(titre)}</h3><form id="f-nom" novalidate><label class="champ-lab" for="fnm">Nom du modèle</label><input class="champ" id="fnm" maxlength="40" value="${esc(valeur)}" autocomplete="off">
    <div class="modal-btns"><button class="btn btn-primary" type="submit">Enregistrer</button><button class="btn" type="button" data-fermer>Annuler</button></div></form>`, (m) => {
    $("#f-nom", m).onsubmit = (e) => { e.preventDefault(); const n = $("#fnm", m).value.trim(); if (!n) return; fermerModal(); action(n); };
    setTimeout(() => $("#fnm", m)?.select(), 50);
  });
}
/** Après l'envoi : récapitulatif et suivi de la remise des notifications (relue toutes les 3 s pendant 1 min 30). */
function resultatAnnonce(id, { notif, prog, predef }) {
  let fini = false, relance = null;
  ouvrirModal(`<h3>${prog ? "Annonce programmée" : "Annonce publiée"}</h3>
    <p>${prog ? `Publication et envoi le ${esc(quandAnnonce(prog))}.` : notif ? "Notification en cours d'envoi." : "Publiée, sans notification."}</p>
    ${notif && !prog ? `<p class="notif-etat" id="fn-etat" role="status" aria-live="polite">Envoi en cours…</p>` : ""}
    <div class="modal-btns"><button class="btn btn-primary" type="button" data-nouvelle>Nouvelle annonce</button><button class="btn" type="button" data-hist>Historique</button><button class="btn" type="button" data-fermer>Fermer</button></div>`, (m) => {
    $("[data-nouvelle]", m).onclick = () => { fini = true; formAnnonce(predef); };
    $("[data-hist]", m).onclick = () => { fini = true; historiqueAnnonces(); };
    modal.addEventListener("close", () => { fini = true; clearTimeout(relance); }, { once: true });
    if (!notif || prog) return;
    const debut = Date.now(), dire = (t, ko) => { const p = $("#fn-etat", m); if (p) { p.textContent = t; p.classList.toggle("erreur", !!ko); } };
    const lire = async () => {
      if (fini) return;
      const a = (await C.chargerAnnonces().catch(() => [])).find((x) => x.id === id);
      if (a && a.envoi && a.envoi.nb) return dire(`Notification reçue par ${pluriel(a.envoi.nb, "appareil")}.`);
      if (a && a.envoi && Date.now() - a.envoi.le > 6000) return dire("Aucun appareil abonné parmi les destinataires : rien n'a été remis. Le pop-up et le bandeau restent visibles.", true);
      if (Date.now() - debut > 90000) return dire("Pas encore envoyée après 1 min 30 : elle partira dès que la fonction Firebase tourne (historique des annonces).", true);
      relance = setTimeout(lire, 3000);
    };
    relance = setTimeout(lire, 2500);
  });
}
/* Admin ▸ Aperçu ▸ En ligne maintenant (demande du 09/12/2026) : signe de vie de moins de 5 min (C.personnesEnLigne), relu chaque minute. */
async function remplirEnLigne(z, lignes, mode) {
  const bloc = $("#adm-enligne", z);
  if (!bloc) return;
  let liste;
  try { liste = await C.personnesEnLigne(); }
  catch (e) { bloc.innerHTML = `<div class="ligne"><span class="ligne-txt"><small>Liste indisponible (règles pas encore publiées ?).</small></span></div>`; return; }
  if (!bloc.isConnected) return;
  const vues = liste.map((p) => ({ p, l: lignes.find((x) => x.uid === p.uid) })).filter((x) => x.l);
  bloc.innerHTML = vues.length ? vues.map(({ p, l }) => `<button class="ligne" type="button" data-enligne="${esc(l.uid)}"><span class="av-s" aria-hidden="true">${avatar({ nom: l.nom, photo: l.membre.photo, avatar: l.membre.avatar, image: l.membre.image })}</span>
      <span class="ligne-txt"><b>${esc(l.nom)}${l.admin ? " (vous)" : ""}</b><small>${p.ou ? esc(p.ou) + " · " : ""}${Date.now() - p.le < 150000 ? "actif en ce moment" : "actif " + depuis(p.le)}</small></span><span class="point-enligne" aria-hidden="true"></span><span class="chevron" aria-hidden="true">${CHEVRON}</span></button>`).join("")
    : `<div class="ligne"><span class="ligne-txt"><small>Personne d'autre en ligne pour l'instant.</small></span></div>`;
  bloc.querySelectorAll("[data-enligne]").forEach((x) => (x.onclick = () => fichePersonne(lignes.find((l) => l.uid === x.dataset.enligne), mode)));
  // liste plus haute que son cadre : fondu en bas tant que la fin n'est pas atteinte
  const fondu = () => bloc.classList.toggle("deborde", bloc.scrollHeight - bloc.clientHeight - bloc.scrollTop > 4);
  bloc.onscroll = fondu; fondu();
  clearTimeout(remplirEnLigne.t);
  remplirEnLigne.t = setTimeout(() => { if (bloc.isConnected) remplirEnLigne(z, lignes, mode); }, 60000);
}

/* Notification à une personne (fiche d'une personne ▸ Notifier) : le même formulaire que les annonces, destinataire déjà choisi, sans bandeau sur l'accueil. */
const formNotif = (l) => formAnnonce({ pour: { uids: [l.uid] }, nom: l.nom });

/* Fiche d'une personne (refonte du 20/12/2026) : en-tête (nom, e-mail, dates, badges), raccourcis (Notifier, Historique, Observer,
   Mot de passe), accès (durée, contenus, Premium, suspension, note), activité (QCM, réussite, jours actifs sur 30 jours, favoris,
   parties sur 14 jours, meilleurs scores), suppression ; Enregistrer reste visible en bas. Ordinateur : panneau à droite
   (admin.css, dialog:has(.fiche-perso)) ; le titre reçoit le focus à l'ouverture. */
function fichePersonne(l, mode) {
  if (!l) return;
  const m = l.membre, a = activiteDe(m), jours = joursRecents(14), [cl, lib] = etatAcces(l, mode, true);
  const scores = Object.entries(m.scores || {}).filter(([, s]) => s && s.total > 0)
    .map(([id, s]) => ({ o: OUTILS.find((x) => x.id === id) || { titre: id }, s }))
    .sort((x, y) => y.s.best / y.s.total - x.s.best / x.s.total);
  const r = reussiteDe(m), cree = enMs(m.creeLe);
  const actifs30 = joursRecents(30).filter((j) => Number(a[C.jourCle(j)]) > 0).length;
  const tete = `<div class="fiche-tete">${avatar({ nom: l.nom, photo: m.photo, avatar: m.avatar, image: m.image })}
      <div><h3 tabindex="-1" autofocus>${esc(l.nom)}</h3><small>${esc(l.email || "E-mail inconnu")}</small><small>${cree ? `Inscription le ${new Date(cree).toLocaleDateString("fr-FR")}` : "Date d'inscription inconnue"} · ${l.vu ? "vu " + depuis(l.vu) : "jamais connecté"}</small><span class="fiche-badges"><span class="acces-badge acces-${cl}">${esc(lib)}</span>${l.compte?.premium === true ? BADGE_PREMIUM : ""}</span></div></div>`;
  const rapide = (id, ico, t) => `<button class="btn fiche-rapide" type="button" id="${id}">${ico}<span>${t}</span></button>`;
  const rapides = (tous) => `<div class="fiche-rapides" role="group" aria-label="Raccourcis">${rapide("cpt-notif", ICO.cloche, "Notifier")}${rapide("cpt-hist", ICO.horloge, "Historique")}${tous ? rapide("cpt-obs", ICO.oeil, "Observer") + (l.email ? rapide("cpt-mdp", ICO.cle, "Mot de passe") : "") : ""}</div>`;
  const stats = `<h4 class="fiche-sous">Activité</h4>
    <div class="stat-tuiles petites">
      <div class="stat-tuile"><b>${scores.length}</b><span>QCM</span></div>
      <div class="stat-tuile"><b>${r < 0 ? "—" : Math.round(r * 100) + " %"}</b><span>réussite</span></div>
      <div class="stat-tuile"><b>${actifs30}</b><span>jours actifs sur 30</span></div>
      <div class="stat-tuile"><b>${Array.isArray(m.favoris) ? m.favoris.length : 0}</b><span>favoris</span></div>
    </div>
    <p class="sub fiche-legende">Parties sur 14 jours</p>
    ${barresJours(jours.map((x) => Number(a[C.jourCle(x)]) || 0), jours, "parties")}
    ${scores.length ? `<details class="fiche-plus"><summary>${CHEVRON}Meilleurs scores (${scores.length})</summary><div class="fiche-scores">${scores.map(({ o, s }) => `<div><span>${esc(o.titre)}</span><b>${s.best}/${s.total}</b></div>`).join("")}</div></details>` : ""}`;
  const hist = () => historiqueMembre({ uid: l.uid, nom: l.nom });
  const fiche = (html) => `<div class="fiche-perso">${html}</div>`;
  if (l.admin) return ouvrirModal(fiche(`${tete}${rapides(false)}${stats}<p class="sub fiche-note">Compte d'administration.</p>
    <div class="modal-btns fiche-pied"><button class="btn" type="button" data-fermer>Fermer</button></div>`), (f) => { $("#cpt-hist", f).onclick = hist; $("#cpt-notif", f).onclick = () => formNotif(l); });
  if (aLaCorbeille(l)) return ouvrirModal(fiche(`${tete}
    <p class="sub fiche-note">Progression, favoris et profil effacés ; accès bloqué. « Rendre l'accès » laisse la personne revenir avec le même identifiant, en repartant de zéro. Sa connexion reste visible dans la console Firebase (Authentication).</p>
    <div class="modal-btns fiche-pied"><button class="btn btn-primary" type="button" data-rendre>Rendre l'accès</button><button class="btn" type="button" data-fermer>Fermer</button></div>`), (f) => {
    $("[data-rendre]", f).onclick = async () => {
      fermerModal();
      try { await C.majAcces(l.uid, { statut: "actif", expire: null, email: l.email, nom: l.nom, restaurer: true }); toast("Accès rendu"); }
      catch (e) { toast(C.messageErreur(e) || "Enregistrement impossible"); }
      rafraichirAdmin();
    };
  });
  const c = l.compte || {}, suspendu = c.statut === "suspendu", enAttente = cl === "attente", premium = c.premium === true;
  ouvrirModal(fiche(`${tete}${rapides(true)}
    <form id="f-acces" class="fiche-acces" novalidate>
      <h4 class="fiche-sous">Accès</h4>
      ${champDuree(c.expire)}
      <button class="ligne" type="button" id="cpt-contenus"><span class="ligne-txt"><b>Contenus de ce compte</b><small>${esc(resumeCompte(l.compte) || "Par défaut")}</small></span><span class="chevron" aria-hidden="true">${CHEVRON}</span></button>
      <button class="ligne" type="button" role="switch" id="cpt-premium" aria-checked="${premium}"><span class="ligne-txt"><b>Membre Premium</b><small>Vidéos de l'école et contenus Premium</small></span><span class="interrupteur"></span></button>
      <button class="ligne" type="button" role="switch" id="cpt-susp" aria-checked="${suspendu}"><span class="ligne-txt"><b>Suspendre l'accès</b><small>Données gardées</small></span><span class="interrupteur"></span></button>
      <label class="champ-lab" for="cpt-note">Note (visible par l'admin seul)</label><input class="champ" id="cpt-note" maxlength="120" value="${esc(c.note || "")}" placeholder="Ex. stagiaire, binôme de TP…">
      ${stats}
      <button class="btn fiche-suppr" type="button" id="cpt-suppr">${ICO.poubelle}<span>Supprimer le compte</span></button>
      <div class="modal-btns fiche-pied"><button class="btn btn-primary" type="submit">${enAttente ? "Valider l'accès" : "Enregistrer"}</button><button class="btn" type="button" data-fermer>Fermer</button></div>
    </form>`), (f) => {
    const duree = brancherDuree(f), susp = $("#cpt-susp", f), prem = $("#cpt-premium", f);
    $("#cpt-contenus", f).onclick = () => (mode === "invitation" && !l.compte ? toast("Compte en attente : valider d'abord son accès") : contenusCompte(l));
    susp.onclick = () => susp.setAttribute("aria-checked", String(susp.getAttribute("aria-checked") !== "true"));
    prem.onclick = () => prem.setAttribute("aria-checked", String(prem.getAttribute("aria-checked") !== "true"));
    $("#f-acces", f).onsubmit = async (e) => {
      e.preventDefault();
      const o = { statut: susp.getAttribute("aria-checked") === "true" ? "suspendu" : "actif", expire: duree(), note: $("#cpt-note", f).value.trim(), email: l.email, nom: l.nom };
      const p = prem.getAttribute("aria-checked") === "true";
      fermerModal();
      try {
        await C.majAcces(l.uid, o);
        if (p !== premium) { l.compte = l.compte || {}; await C.definirPremium(l, p); }
        toast((o.statut === "suspendu" ? "Accès suspendu" : o.expire ? "Accès jusqu'au " + dateCourte(o.expire) : "Accès permanent") + (p !== premium ? (p ? " · membre Premium" : " · Premium retiré") : ""));
      } catch (err) { toast(C.messageErreur(err) || "Enregistrement impossible"); }
      rafraichirAdmin();
    };
    $("#cpt-obs", f).onclick = () => { fermerModal(); C.ouvrirObservation({ uid: l.uid, nom: l.nom }); };
    $("#cpt-hist", f).onclick = hist;
    $("#cpt-notif", f).onclick = () => formNotif(l);
    $("#cpt-mdp", f)?.addEventListener("click", () => confirmer("Réinitialiser le mot de passe ?", `Un e-mail de réinitialisation est envoyé à ${l.email}. Le mot de passe actuel reste valable tant que la personne ne l'a pas changé.`, "Envoyer l'e-mail", async () => {
      try { await C.motDePasseOublie(l.email); toast("E-mail de réinitialisation envoyé à " + l.email); }
      catch (err) { toast(C.messageErreur(err) || "Envoi impossible"); }
    }));
    $("#cpt-suppr", f).onclick = () => confirmer(`Supprimer le compte de ${l.nom} ?`, "Sa progression, ses favoris et son profil sont effacés définitivement, et son accès est bloqué. Cette action ne peut pas être annulée.", "Supprimer", async () => {
      try { await C.supprimerDonneesMembre(l.uid, { email: l.email, nom: l.nom }); toast("Compte supprimé"); }
      catch (err) { toast(C.messageErreur(err) || "Suppression impossible"); }
      rafraichirAdmin();
    });
  });
}

/* ---------- Admin ▸ Comptes : accès au site, comptes permanents ou temporaires, mots de passe ----------
   Les accès sont dans comptes/{uid} (compte.js : majAcces, creerCompte, definirModeAcces…), vérifiés à la connexion et par
   firestore.rules. Firebase ne permet pas de lire ni d'imposer le mot de passe d'un autre membre : à la création, l'admin le
   choisit et le transmet ; ensuite, un e-mail de réinitialisation est envoyé au membre. */
const dateCourte = (ms) => new Date(ms).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
/** Date d'un badge d'accès : sans l'année quand elle est à moins de 300 jours (badge sur une ligne), complète sinon ou si `longue`. */
const dateBadge = (ms, longue) => (longue || Math.abs(ms - Date.now()) > 300 * 864e5 ? dateCourte(ms) : new Date(ms).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }));
const finDuJour = (j) => { const [y, m, d] = String(j).split("-").map(Number); return new Date(y, m - 1, d, 23, 59, 59).getTime(); };
/** Compte supprimé (données effacées, accès bloqué) : Admin ▸ Comptes ▸ Corbeille. Anciennes suppressions : suspendu et sans profil. */
const aLaCorbeille = (l) => !l.admin && !!l.compte && (!!l.compte.supprimeLe || (l.compte.statut === "suspendu" && !(l.membre && l.membre.uid)));
function etatAcces(r, mode, longue) {
  if (r.admin) return ["admin", "Admin"];
  if (aLaCorbeille(r)) return ["suspendu", r.compte.supprimeLe ? "Supprimé le " + dateBadge(r.compte.supprimeLe, longue) : "Supprimé"];
  if (!r.compte) return mode === "invitation" ? ["attente", "En attente"] : ["libre", "Accès libre"];
  if (r.compte.statut === "suspendu") return ["suspendu", "Suspendu"];
  if (r.compte.expire && r.compte.expire <= Date.now()) return ["expire", "Expiré le " + dateBadge(r.compte.expire, longue)];
  if (r.compte.expire) return ["temporaire", "Jusqu'au " + dateBadge(r.compte.expire, longue)];
  return ["permanent", "Permanent"];
}
function motDePasseAuHasard() {
  const a = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789", v = new Uint32Array(12);
  crypto.getRandomValues(v);
  return [...v].map((x) => a[x % a.length]).join("");
}
/* choix de la durée : permanent, ou temporaire jusqu'à une date (raccourcis +1 jour, +1 semaine, +1 mois) */
function champDuree(expire) {
  const temp = !!expire;
  return `<span class="champ-lab">Durée de l'accès</span>
    <div class="segmente" role="group" aria-label="Durée de l'accès"><button type="button" data-duree="permanent" aria-pressed="${!temp}">Permanent</button><button type="button" data-duree="temporaire" aria-pressed="${temp}">Temporaire</button></div>
    <div class="duree-temp" ${temp ? "" : "hidden"}><label class="champ-lab" for="duree-fin">Jusqu'au (inclus)</label><input class="champ" type="date" id="duree-fin" value="${expire ? jourIso(expire) : jourIso(Date.now() + 7 * 864e5)}" min="${jourIso(Date.now())}">
      <div class="duree-raccourcis">${[[1, "+1 jour"], [7, "+1 semaine"], [30, "+1 mois"], [365, "+1 an"]].map(([n, l]) => `<button class="btn btn-sm" type="button" data-plus="${n}">${l}</button>`).join("")}</div></div>`;
}
function brancherDuree(m) {
  const bloc = $(".duree-temp", m), champ = $("#duree-fin", m);
  m.querySelectorAll("[data-duree]").forEach((b) => (b.onclick = () => { m.querySelectorAll("[data-duree]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); bloc.hidden = b.dataset.duree !== "temporaire"; }));
  m.querySelectorAll("[data-plus]").forEach((b) => (b.onclick = () => { champ.value = jourIso(Date.now() + Number(b.dataset.plus) * 864e5); }));
  return () => ($('[data-duree="temporaire"]', m).getAttribute("aria-pressed") === "true" && champ.value ? finDuJour(champ.value) : null);
}
/* Alerte e-mail « nouvel inscrit en attente » : clé d'accès Web3Forms (gratuite, liée à l'adresse de l'admin), site/notifications. */
async function formAlerte(mode) {
  let d;
  try { d = await C.lireNotifications(); } catch (e) { toast(C.messageErreur(e) || "Lecture impossible"); return; }
  ouvrirModal(`<h3>Alerte e-mail</h3>
    <form id="f-alerte" class="adm-form" novalidate>
      <p class="sub">Premier e-mail de Web3Forms : vérifier le dossier des indésirables.</p>
      <ol class="sub alerte-etapes"><li>Ouvrir <a href="https://web3forms.com" target="_blank" rel="noopener">web3forms.com</a>, saisir l'adresse qui doit recevoir les alertes, puis « Create Access Key ».</li><li>Copier la clé reçue par e-mail et la coller ci-dessous.</li></ol>
      <button class="ligne" type="button" role="switch" id="fa-actif" aria-checked="${d.actif}"><span class="ligne-txt"><b>Alerte activée</b><small>Un seul e-mail par personne</small></span><span class="interrupteur"></span></button>
      <label class="champ-lab" for="fa-cle">Clé d'accès Web3Forms</label>
      <input class="champ" id="fa-cle" type="text" maxlength="64" autocomplete="off" spellcheck="false" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx">
      <p class="erreur" id="fa-err" role="alert" hidden></p>
      <div class="modal-btns"><button class="btn btn-primary" type="submit">Enregistrer</button><button class="btn" type="button" data-essai>Envoyer un essai</button><button class="btn" type="button" data-fermer>Annuler</button></div>
    </form>`, (m) => {
    const cle = $("#fa-cle", m), actif = $("#fa-actif", m);
    cle.value = d.cle;
    const err = (t) => { const p = $("#fa-err", m); p.textContent = t || ""; p.hidden = !t; };
    actif.onclick = () => actif.setAttribute("aria-checked", String(actif.getAttribute("aria-checked") !== "true"));
    $("[data-essai]", m).onclick = async (e) => {
      if (!cle.value.trim()) return err("Coller d'abord la clé d'accès.");
      e.target.disabled = true; err("");
      try { await C.testerNotifications(cle.value); toast("E-mail d'essai envoyé"); }
      catch (x) { err(C.messageErreur(x)); }
      e.target.disabled = false;
    };
    $("#f-alerte", m).onsubmit = async (e) => {
      e.preventDefault(); err("");
      const on = actif.getAttribute("aria-checked") === "true";
      if (on && !cle.value.trim()) return err("Coller la clé d'accès pour activer l'alerte.");
      try { await C.definirNotifications({ cle: cle.value, actif: on }); fermerModal(); toast(on ? "Alerte activée" : "Alerte désactivée"); }
      catch (x) { err(C.messageErreur(x) || "Enregistrement impossible"); }
    };
  });
}
/** Réglages propres à un compte, en une ligne (vide s'il n'en a pas). */
function resumeCompte(compte) {
  const n = { ouvert: 0, maint: 0, cache: 0 };
  for (const k of new Set([...((compte && compte.contenus) || []), ...Object.keys((compte && compte.etats) || {})])) { const v = C.etatCompte(compte, k); if (v) n[v]++; }
  return [n.maint && n.maint + " en maintenance", n.cache && pluriel(n.cache, "contenu") + " masqué" + (n.cache > 1 ? "s" : ""), n.ouvert && n.ouvert + " ouvert" + (n.ouvert > 1 ? "s" : "") + " malgré une restriction"].filter(Boolean).join(", ");
}
/** Admin : ce que ce compte voit (site, années, matières, outils, catégories), un réglage par ligne. */
function contenusCompte(l) {
  const OPT = [["", "Par défaut"], ["ouvert", "Ouvert"], ["maint", "En maintenance"], ["cache", "Masqué"]];
  const ligne = (cible, nom, niveau, opts = OPT, detail = C.verrouDe(CAT, cible) ? resumeVerrou(cible) : "") => {
    const v = C.etatCompte(l.compte, cible);
    return `<label class="pers-ligne niv${niveau}"><span>${esc(nom)}${detail ? `<small>${esc(detail)}</small>` : ""}</span><select class="champ" data-cible="${esc(cible)}"${v ? " data-propre" : ""}>${opts.map(([k, t]) => `<option value="${k}"${k === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>`;
  };
  const outil = (o) => {
    const cats = (o.categories || []).filter(([id]) => !(CAT.masques[o.id] || []).includes(id));
    return ligne("o:" + o.id, o.titre, 2) + (cats.length ? `<details class="cc-cats niv2"><summary>${CHEVRON}${esc(o.titre)} : ${pluriel(cats.length, "catégorie")}</summary>${cats.map(([id, nom]) => ligne("c:" + o.id + ":" + id, nom, 3)).join("")}</details>` : "");
  };
  const presents = OUTILS.filter((o) => { const p = place(o); return !p.supprime && !p.cache && !p.enBeta; });
  const annees = CAT.annees.filter((a) => !a.verrou).map((a) => {
    const ms = matieresAnnee(a), outils = presents.filter((o) => place(o).annee === a.id);
    if (!ms.length && !outils.length) return "";
    return `<details class="cc-annee" open><summary>${CHEVRON}${esc(a.nom)}${a.sous ? ` <small>${esc(a.sous)}</small>` : ""}</summary>${ligne("a:" + a.id, "Toute l'année " + a.nom, 0)}${ms.map((m) => ligne("m:" + m.id, m.complet || m.nom, 1) + outils.filter((o) => place(o).matiere?.id === m.id).map(outil).join("")).join("")}${outils.filter((o) => !place(o).matiere).map(outil).join("")}</details>`;
  }).join("");
  ouvrirModal(`<h3>Contenus de ${esc(l.nom)}</h3><p>« Par défaut » : réglage commun à tous. « Masqué » : n'apparaît plus pour ce compte. « En maintenance » : reste affiché, fermé, avec le message de maintenance. « Ouvert » : accessible même si le contenu est fermé aux autres.</p>
    <form id="f-contenus" class="adm-form" novalidate>
      <div class="pers-liste cc-liste">${ligne(C.CIBLE_SITE, "Site entier", 0, [["", "Par défaut"], ["ouvert", "Ouvert"], ["maint", "En maintenance"]], C.etatMaintenance() ? "Maintenance active pour tout le monde" : "")}${annees}</div>
      <p class="erreur" id="cc-err" role="alert" hidden></p>
      <div class="modal-btns"><button class="btn btn-primary" type="submit">Enregistrer</button><button class="btn" type="button" data-fermer>Annuler</button></div>
    </form>`, (m) => {
    const champs = [...m.querySelectorAll("select[data-cible]")];
    champs.forEach((x) => (x.onchange = () => x.toggleAttribute("data-propre", !!x.value)));
    $("#f-contenus", m).onsubmit = async (e) => {
      e.preventDefault();
      const choix = Object.fromEntries(champs.map((x) => [x.dataset.cible, x.value])), b = $('button[type="submit"]', m);
      const vide = presents.find((o) => (o.categories || []).length && !resteUneCategorie(o, (cible) => (cible in choix ? choix[cible] : "")));
      if (vide) { const p = $("#cc-err", m); p.textContent = `${vide.titre} : une catégorie au moins doit rester ouverte, sinon régler l'outil entier.`; p.hidden = false; return; }
      b.disabled = true;
      try { const change = await C.definirEtats(l, choix); fermerModal(); toast(change ? `Contenus de ${l.nom} enregistrés` : "Aucun changement"); }
      catch (x) { b.disabled = false; const p = $("#cc-err", m); p.textContent = C.messageErreur(x) || "Enregistrement impossible"; p.hidden = false; return; }
      rafraichirAdmin();
    };
  });
}
/** Une catégorie de l'outil au moins se lit encore (etat(cible) : réglage d'une personne, "" = comme tout le monde). */
function resteUneCategorie(o, etat = () => "") {
  return o.categories.some(([id]) => {
    if ((CAT.masques[o.id] || []).includes(id)) return false;
    const cible = "c:" + o.id + ":" + id, e = etat(cible);
    return e === "ouvert" || (!e && !C.verrouDe(CAT, cible));
  });
}
function creerCompteModal() {
  ouvrirModal(`<h3>Créer un compte</h3><p>La personne se connectera avec cette adresse et ce mot de passe, puis pourra le changer (« Mot de passe oublié ? »).</p>
    <form id="f-creer" novalidate>
      <label class="champ-lab" for="nv-nom">Prénom et nom</label><input class="champ" id="nv-nom" maxlength="40" autocomplete="off" required>
      <label class="champ-lab" for="nv-email">Adresse e-mail</label><input class="champ" id="nv-email" type="email" inputmode="email" autocomplete="off" placeholder="nom@exemple.fr" required>
      <span class="champ-lab-ligne"><label class="champ-lab" for="nv-mdp">Mot de passe</label><button class="lien" type="button" id="nv-gen">Générer</button></span>
      <input class="champ" id="nv-mdp" autocomplete="new-password" spellcheck="false" value="${motDePasseAuHasard()}">
      ${champDuree(null)}
      <label class="champ-lab" for="nv-note">Note (visible par vous seul)</label><input class="champ" id="nv-note" maxlength="120" placeholder="Ex. stagiaire, essai d'une semaine…">
      <p class="erreur" id="nv-err" role="alert" hidden></p>
      <div class="modal-btns"><button class="btn btn-primary" type="submit">Créer le compte</button><button class="btn" type="button" data-fermer>Annuler</button></div>
    </form>`, (m) => {
    const duree = brancherDuree(m), err = (t) => { const p = $("#nv-err", m); p.textContent = t; p.hidden = !t; };
    $("#nv-gen", m).onclick = () => { $("#nv-mdp", m).value = motDePasseAuHasard(); };
    $("#f-creer", m).onsubmit = async (e) => {
      e.preventDefault();
      const o = { nom: $("#nv-nom", m).value.trim(), email: $("#nv-email", m).value.trim(), mdp: $("#nv-mdp", m).value, expire: duree(), note: $("#nv-note", m).value.trim() };
      if (!o.nom) return err("Indiquez un nom.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)) return err("Adresse e-mail invalide.");
      if (o.mdp.length < 6) return err("Mot de passe trop court (6 caractères minimum).");
      const b = e.submitter || $('[type="submit"]', m); b.disabled = true; err("");
      try {
        await C.creerCompte(o);
        const resume = `${o.nom}\nAdresse : ${o.email}\nMot de passe : ${o.mdp}\nAccès : ${o.expire ? "jusqu'au " + dateCourte(o.expire) : "permanent"}\nSite : ${lienSite()}`;
        ouvrirModal(`<h3>Compte créé</h3><p>Transmettez ces informations à la personne. Le mot de passe ne sera plus affiché ensuite.</p>
          <pre class="identifiants">${esc(resume)}</pre>
          <div class="modal-btns"><button class="btn btn-primary" type="button" id="nv-copier">Copier</button><button class="btn" type="button" data-fermer>Fermer</button></div>`, (m2) => {
          $("#nv-copier", m2).onclick = async () => { try { await navigator.clipboard.writeText(resume); toast("Copié"); } catch { toast("Copie impossible : sélectionnez le texte"); } };
        });
        rafraichirAdmin(); // la liste se met à jour derrière la fenêtre des identifiants
      } catch (x) { b.disabled = false; err(C.messageErreur(x) || "Création impossible"); }
    };
  });
}
function changerMonMotDePasse() {
  ouvrirModal(`<h3>Changer mon mot de passe</h3><form id="f-mon-mdp" novalidate>
      <label class="champ-lab" for="mm-ancien">Mot de passe actuel</label><input class="champ" id="mm-ancien" type="password" autocomplete="current-password">
      <label class="champ-lab" for="mm-nouveau">Nouveau mot de passe</label><input class="champ" id="mm-nouveau" type="password" autocomplete="new-password" placeholder="6 caractères minimum">
      <p class="erreur" id="mm-err" role="alert" hidden></p>
      <div class="modal-btns"><button class="btn btn-primary" type="submit">Changer</button><button class="btn" type="button" data-fermer>Annuler</button></div></form>`, (m) => {
    $("#f-mon-mdp", m).onsubmit = async (e) => {
      e.preventDefault();
      const p = $("#mm-err", m);
      try { await C.changerMotDePasse($("#mm-ancien", m).value, $("#mm-nouveau", m).value); fermerModal(); toast("Mot de passe changé"); }
      catch (x) { p.textContent = C.messageErreur(x); p.hidden = false; }
    };
  });
}

/* ---------- Admin : historique d'un membre (connexions, pages, scores ; compte.js : journalMembre) ----------
   Entrées regroupées en visites (nouvelle visite après 30 min sans activité), par jour ; résumé en tête, filtres, recherche,
   « Voir plus ancien » (pages de 100), export CSV, effacement. */
const TYPES_JOURNAL = { connexion: ["Connexion", "ok"], visite: ["Ouverture du site", ""], page: ["Page", ""], score: ["Score", "info"], questions: ["Questions", "info"], deconnexion: ["Déconnexion", "ko"] };
const FILTRES_JOURNAL = [["", "Tout"], ["questions", "Questions"], ["page", "Pages"], ["score", "Scores"], ["acces", "Accès"]];
const dansFiltreJournal = (e, f) => !f || (f === "acces" ? e.type === "connexion" || e.type === "visite" || e.type === "deconnexion" : e.type === f);
const ECART_VISITE = 30 * 60000;
const dureeJournal = (ms) => (ms < 60000 ? "moins de 1 min" : ms < 3600000 ? Math.round(ms / 60000) + " min" : Math.floor(ms / 3600000) + " h " + String(Math.round((ms % 3600000) / 60000)).padStart(2, "0"));
const ilYaJournal = (t) => {
  const s = (Date.now() - t) / 1000;
  return s < 90 ? "à l'instant" : s < 3600 ? `il y a ${Math.round(s / 60)} min` : s < 86400 ? `il y a ${Math.round(s / 3600)} h` : `il y a ${Math.round(s / 86400)} j`;
};
const heureJournal = (t) => new Date(t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
const jourJournal = (t) => {
  const d = new Date(t), auj = new Date(); auj.setHours(0, 0, 0, 0);
  const ecart = Math.round((auj - new Date(d).setHours(0, 0, 0, 0)) / 864e5);
  return ecart === 0 ? "Aujourd'hui" : ecart === 1 ? "Hier" : d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
};
/** Regroupe les entrées (récentes d'abord) en visites : [{ debut, fin, entrees }]. */
function visitesJournal(l) {
  const v = [];
  for (const e of l) {
    const d = v[v.length - 1];
    if (d && d.debut - e.le <= ECART_VISITE) { d.entrees.push(e); d.debut = e.le; }
    else v.push({ debut: e.le, fin: e.le, entrees: [e] });
  }
  return v;
}
const lieuJournal = (e) => [e.ville, e.pays].filter(Boolean).join(", ");
const appareilJournal = (e) => [e.app, e.nav, e.os].filter(Boolean).join(" · ");

async function historiqueMembre(m) {
  const titre = `<h3>Historique · ${esc(m.nom)}</h3>`;
  const fermer = `<div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>`;
  const classe = (x) => x.classList.add("modal-cal", "modal-hist");
  ouvrirModal(`${titre}<div class="hist-chargement" role="status"><span class="hist-spin" aria-hidden="true"></span>Chargement…</div>`, classe);
  let l = [], suite = false, filtre = "", mot = "";
  const lire = async (avant) => { const r = await C.journalMembre(m.uid, { avant }); l = avant == null ? r.entrees : l.concat(r.entrees); suite = r.suite; };
  try { await lire(null); }
  catch (e) { return ouvrirModal(`${titre}<p class="erreur">${esc(C.messageErreur(e) || "Lecture impossible.")}</p>${fermer}`, classe); }

  const texte = (e) => sansAccents([TYPES_JOURNAL[e.type]?.[0], e.quoi, e.detail, e.page, e.ip, lieuJournal(e), appareilJournal(e), ...(Array.isArray(e.qs) ? e.qs : [])].join(" ").toLowerCase());
  const liste = () => {
    const q = sansAccents(mot.trim().toLowerCase());
    return l.filter((e) => dansFiltreJournal(e, filtre) && (!q || texte(e).includes(q)));
  };
  const ligne = (e) => {
    const [nom, ton] = TYPES_JOURNAL[e.type] || ["Action", ""];
    const manquees = Array.isArray(e.qs) ? e.qs.filter((x) => typeof x === "string") : [];
    return `<li class="hist-e"><time>${heureJournal(e.le)}</time>
      <div><b><span class="hist-type ${ton}">${esc(nom)}</span>${e.type === "page" || e.type === "score" || e.type === "questions" ? " " + esc(e.quoi) : ""}${e.detail ? ` <span class="hist-det">· ${esc(e.detail)}</span>` : ""}</b>
      ${manquees.length ? `<div class="hist-qs"><small>Manquées</small><ul>${manquees.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}</div></li>`;
  };

  const dessiner = (garderDefil) => {
    const defil = garderDefil ? modal.querySelector(".hist")?.scrollTop || 0 : 0;
    const filtrees = liste(), recherche = filtre || mot.trim();
    const visites = visitesJournal(filtrees);
    const toutes = visitesJournal(l);
    const dern = l[0], derniereAdresse = l.find((e) => e.ip);
    const pages = l.filter((e) => e.type === "page").length;
    const Q = l.filter((e) => e.type === "questions"), nbQ = Q.reduce((n, e) => n + (e.nb || 0), 0), okQ = Q.reduce((n, e) => n + (e.ok || 0), 0);
    const appareils = new Set(l.map(appareilJournal).filter(Boolean)).size, adresses = new Set(l.map((e) => e.ip).filter(Boolean)).size;
    const nb = (f) => l.filter((e) => dansFiltreJournal(e, f)).length;
    let j = "", h = "";
    visites.forEach((v, i) => {
      const jour = jourJournal(v.fin);
      if (jour !== j) { j = jour; h += `<li class="hist-jour">${esc(jour)}</li>`; }
      const ref = v.entrees[v.entrees.length - 1], dur = v.fin - v.debut;
      const np = v.entrees.filter((e) => e.type === "page").length, vq = v.entrees.filter((e) => e.type === "questions");
      const nq = vq.reduce((n, e) => n + (e.nb || 0), 0), oq = vq.reduce((n, e) => n + (e.ok || 0), 0);
      const ou = [appareilJournal(ref), lieuJournal(ref), ref.ip].filter(Boolean).join(" · ");
      h += `<li class="hist-visite"><details${recherche || i === 0 ? " open" : ""} data-debut="${v.debut}">
        <summary><span class="hist-chev">${CHEVRON}</span>
          <span class="hist-resume"><b>${heureJournal(v.debut)}${dur >= 60000 ? " – " + heureJournal(v.fin) : ""}</b>
          <small>${[dur >= 60000 ? dureeJournal(dur) : "", np ? pluriel(np, "page") : "", nq ? `${pluriel(nq, "question")} (${oq} juste${oq > 1 ? "s" : ""})` : ""].filter(Boolean).join(" · ") || pluriel(v.entrees.length, "entrée")}</small>
          ${ou ? `<small class="hist-ou">${esc(ou)}</small>` : ""}</span></summary>
        <ul class="hist-liste">${v.entrees.map(ligne).join("")}</ul></details></li>`;
    });
    ouvrirModal(`${titre}
      ${l.length ? `<div class="hist-stats">
        <div><b>${dern ? ilYaJournal(dern.le) : "—"}</b><span>dernière activité</span></div>
        <div><b>${toutes.length}${suite ? "+" : ""}</b><span>visites</span></div>
        <div><b>${pages}${suite ? "+" : ""}</b><span>pages vues</span></div>
        <div><b>${nbQ}${suite ? "+" : ""}</b><span>${nbQ ? `questions · ${Math.round((okQ / nbQ) * 100)} % justes` : "questions"}</span></div>
      </div>
      <p class="sub hist-meta">${appareils ? pluriel(appareils, "appareil") + " · " : ""}${adresses ? pluriel(adresses, "adresse") + " · " : ""}${derniereAdresse ? `dernière : ${esc(derniereAdresse.ip)}${lieuJournal(derniereAdresse) ? " (" + esc(lieuJournal(derniereAdresse)) + ")" : ""} · ` : ""}conservation 90 jours</p>
      <div class="hist-outils">
        <input class="champ" type="search" placeholder="Rechercher (page, adresse, appareil…)" aria-label="Rechercher dans l'historique" value="${esc(mot)}" data-rech>
        <div class="hist-filtres" role="group" aria-label="Filtrer par type">${FILTRES_JOURNAL.map(([f, nom]) => `<button class="puce" type="button" data-f="${f}" aria-pressed="${filtre === f}">${nom}<b>${nb(f)}</b></button>`).join("")}</div>
      </div>
      ${visites.length ? `<ul class="hist">${h}${suite ? `<li><button class="btn hist-plus" type="button" data-plus>Voir plus ancien</button></li>` : ""}</ul>` : `<p class="cal-rien">Aucune entrée ne correspond.${suite ? " Des entrées plus anciennes peuvent exister." : ""}</p>${suite ? `<button class="btn hist-plus" type="button" data-plus>Voir plus ancien</button>` : ""}`}`
      : `<p class="cal-rien">Aucune entrée pour l'instant : l'historique commence à la prochaine visite de ce compte.</p>`}
      <div class="modal-btns hist-pied">
        ${l.length ? `<button class="btn" type="button" data-csv>Exporter (CSV)</button><button class="btn btn-danger" type="button" data-vider>Effacer l'historique</button>` : ""}
        <button class="btn" type="button" data-fermer>Fermer</button>
      </div>`, (x) => {
      classe(x);
      const zone = x.querySelector(".hist"); if (zone) zone.scrollTop = defil;
      const rech = x.querySelector("[data-rech]");
      if (rech) {
        rech.oninput = () => { mot = rech.value; clearTimeout(dessiner.t); dessiner.t = setTimeout(() => { dessiner(); const r = modal.querySelector("[data-rech]"); r?.focus(); r?.setSelectionRange(mot.length, mot.length); }, 180); };
      }
      x.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { filtre = b.dataset.f; dessiner(); }));
      x.querySelector("[data-plus]")?.addEventListener("click", async (ev) => {
        const b = ev.currentTarget; b.disabled = true; b.textContent = "Chargement…";
        try { await lire(l[l.length - 1].le); dessiner(true); } catch (e) { b.disabled = false; b.textContent = "Voir plus ancien"; toast(C.messageErreur(e) || "Lecture impossible"); }
      });
      x.querySelector("[data-csv]")?.addEventListener("click", () => {
        const cel = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
        const lignes = [["Date", "Heure", "Type", "Quoi", "Détail", "Questions manquées", "Page", "Adresse IP", "Ville", "Pays", "Appareil", "Navigateur", "Système"].map(cel).join(";"),
          ...liste().map((e) => { const d = new Date(e.le); return [d.toLocaleDateString("fr-FR"), d.toLocaleTimeString("fr-FR"), TYPES_JOURNAL[e.type]?.[0] || e.type, e.quoi, e.detail, Array.isArray(e.qs) ? e.qs.join(" | ") : "", e.page, e.ip, e.ville, e.pays, e.app, e.nav, e.os].map(cel).join(";"); })];
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob(["﻿" + lignes.join("\r\n")], { type: "text/csv;charset=utf-8" }));
        a.download = "historique-" + slug(m.nom) + "-" + new Date().toISOString().slice(0, 10) + ".csv";
        document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        toast(`${pluriel(liste().length, "entrée")} exportée${liste().length > 1 ? "s" : ""}`);
      });
      x.querySelector("[data-vider]")?.addEventListener("click", () => confirmer("Effacer l'historique ?", `Toutes les entrées de ${m.nom} (connexions, pages, scores) sont supprimées définitivement. L'historique repart à la prochaine visite.`, "Effacer", async () => {
        try { const n = await C.effacerJournalMembre(m.uid); toast(`${pluriel(n, "entrée")} effacée${n > 1 ? "s" : ""}`); }
        catch (e) { toast(C.messageErreur(e) || "Effacement impossible"); }
      }));
    });
  };
  dessiner();
}

/* ---------- Admin ▸ Organisation ▸ Versions du site (Firebase Hosting, compte.js : versionsSite, restaurerVersion) ---------- */
const erreurVersion = (e) => (String(e.code || "").startsWith("app/") ? e.message : C.messageErreur(e)) || "Opération impossible.";
const TYPES_VERSION = { DEPLOY: "Mise en ligne", ROLLBACK: "Restauration ou bêta publiée", SITE_DISABLE: "Site désactivé" };
async function historiqueVersions() {
  ouvrirModal(`<h3>Versions du site</h3><p class="cal-import-aide">Connexion au compte Google du projet…</p>`, (m) => m.classList.add("modal-cal"));
  let l;
  try { l = await C.versionsSite(); }
  catch (e) {
    const popup = /popup/.test(e.code || "");
    return ouvrirModal(`<h3>Versions du site</h3>
      <p class="erreur">${esc(popup ? "Fenêtre Google bloquée ou fermée : autoriser les fenêtres pour ce site, puis recommencer." : erreurVersion(e))}</p>
      <p class="cal-import-aide">Le compte Google choisi doit être propriétaire (ou éditeur) du projet Firebase. Autre possibilité : console Firebase ▸ Hosting ▸ Historique des versions ▸ Restaurer.</p>
      <div class="modal-btns"><button class="btn btn-primary" type="button" data-encore>Réessayer</button><a class="btn" href="https://console.firebase.google.com/project/eopourlesnuls/hosting/sites" target="_blank" rel="noopener">Console Firebase</a><button class="btn" type="button" data-fermer>Fermer</button></div>`,
      (m) => { $("[data-encore]", m).onclick = historiqueVersions; });
  }
  const quand = (t) => new Date(t).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const enLigne = l[0]?.version;
  ouvrirModal(`<h3>Versions du site</h3>
    <p class="cal-import-aide">Données et règles inchangées ; la prochaine mise à jour remplace la version restaurée.</p>
    <div class="versions">${l.map((v, i) => {
      const actuelle = i === 0, meme = v.version === enLigne, dispo = v.etat === "FINALIZED";
      return `<div class="version${actuelle ? " actuelle" : ""}">
        <div class="version-txt"><b>${esc(quand(v.date))}</b><small>${esc(TYPES_VERSION[v.type] || v.type)}${v.par ? " · " + esc(/gserviceaccount\.com$/.test(v.par) ? "automatique (GitHub)" : v.par) : ""}${v.fichiers ? " · " + v.fichiers + " fichiers" : ""}</small>${v.message ? `<span>${esc(v.message)}</span>` : ""}</div>
        ${actuelle ? `<span class="cal-badge doux">En ligne</span>` : meme ? `<small class="version-note">Même version qu'en ligne</small>` : dispo ? `<button class="btn btn-sm" type="button" data-version="${i}">Restaurer</button>` : `<small class="version-note">Plus disponible</small>`}
      </div>`;
    }).join("") || `<p class="cal-rien">Aucune mise en ligne trouvée.</p>`}</div>
    <div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>`, (m) => {
    m.classList.add("modal-cal");
    m.querySelectorAll("[data-version]").forEach((b) => (b.onclick = () => {
      const v = l[Number(b.dataset.version)];
      confirmer("Restaurer cette version ?", `Version du ${quand(v.date)}${v.message ? " (" + v.message + ")" : ""}. Elle remplace le site actuel pour tout le monde.`, "Restaurer", async () => {
        try {
          await C.restaurerVersion(v.version, "Restauration depuis l'admin : version du " + quand(v.date));
          toast("Version restaurée, rechargement…");
          setTimeout(() => location.reload(), 2500);
        } catch (e) { toast(erreurVersion(e)); }
      });
    }));
  });
}

/* ---------- Admin ▸ Organisation ▸ Version bêta (compte.js : versionBeta ; bandeau : reglages.js) ----------
   Chaque envoi sur une branche autre que main est publié par GitHub Actions sur le canal « beta » de Firebase Hosting : adresse séparée,
   mêmes comptes et mêmes données. Ouverte dans un nouvel onglet (lien : pas de fenêtre bloquée), comme l'observation d'un compte. */
const ICONE_BETA = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/></svg>`;
/** Adresse fixe du canal de prévisualisation « beta » de Firebase Hosting : l'ouvrir ne demande plus le compte Google du projet
    (demande du 06/12/2026 : « ne pas avoir à me connecter à chaque fois pour accéder à la bêta ») ; seule la publication le demande. */
const ADRESSE_BETA = "https://eopourlesnuls--beta-amsw522w.web.app/";
async function ouvrirBeta() {
  ouvrirModal(`<h3>Version bêta</h3><p class="cal-import-aide">Connexion au compte Google du projet…</p>`, (m) => m.classList.add("modal-cal"));
  let b;
  try { b = await C.versionBeta(); }
  catch (e) {
    const popup = /popup/.test(e.code || "");
    return ouvrirModal(`<h3>Version bêta</h3>
      <p class="erreur">${esc(popup ? "Fenêtre Google bloquée ou fermée : autoriser les fenêtres pour ce site, puis recommencer." : erreurVersion(e))}</p>
      <p class="cal-import-aide">Le compte Google choisi doit être propriétaire (ou éditeur) du projet Firebase. Autre possibilité : console Firebase ▸ Hosting ▸ Canaux de prévisualisation.</p>
      <div class="modal-btns"><button class="btn btn-primary" type="button" data-encore>Réessayer</button><a class="btn" href="https://console.firebase.google.com/project/eopourlesnuls/hosting/sites" target="_blank" rel="noopener">Console Firebase</a><button class="btn" type="button" data-fermer>Fermer</button></div>`,
      (m) => { m.classList.add("modal-cal"); $("[data-encore]", m).onclick = ouvrirBeta; });
  }
  const quand = (t) => new Date(t).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  if (!b) return ouvrirModal(`<h3>Version bêta</h3>
    <p class="cal-import-aide">Aucune version bêta en ligne.</p>
    <div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>`, (m) => m.classList.add("modal-cal"));
  const lien = b.url + "/index.html#accueil";
  ouvrirModal(`<h3>Version bêta</h3>
    <p class="cal-import-aide">Mêmes comptes et mêmes données que le site.</p>
    <div class="versions"><div class="version actuelle"><div class="version-txt"><b>${esc(b.titre || "Dernier envoi")}</b><small>${esc([b.branche && "Branche " + b.branche, b.commit, b.maj && "publiée " + quand(b.maj)].filter(Boolean).join(" · "))}</small>${b.expire ? `<span>Expire ${esc(quand(b.expire))} sans nouvel envoi</span>` : ""}</div><span class="cal-badge doux">Bêta</span></div></div>
    <p class="cal-import-aide">Connexion Google refusée sur la bêta (« domaine non autorisé ») : ajouter <b>${esc(new URL(b.url).hostname)}</b> dans console Firebase ▸ Authentication ▸ Paramètres ▸ Domaines autorisés (une seule fois : l'adresse ne change pas).</p>
    <div class="modal-btns"><a class="btn btn-primary" href="${esc(lien)}" target="_blank" rel="noopener" data-ouvrir>Ouvrir la version bêta</a>${b.version ? `<button class="btn" type="button" data-publier>Publier sur le site</button>` : ""}<button class="btn" type="button" data-copier>Copier l'adresse</button><button class="btn" type="button" data-fermer>Fermer</button></div>`, (m) => {
    m.classList.add("modal-cal");
    $("[data-publier]", m)?.addEventListener("click", () => confirmer("Publier la version bêta ?", `${b.titre ? "« " + b.titre + " »" + (b.nb > 1 ? ` et ${b.nb - 1} autre${b.nb > 2 ? "s" : ""} modification${b.nb > 2 ? "s" : ""}` : "") + ". " : ""}Elle remplace le site pour tout le monde en quelques secondes, avec ses règles Firestore si elles ont changé. Retour possible par l'historique des mises en ligne.`, "Publier", async () => {
      toast("Publication…");
      try { const r = await C.publierBeta(b); toast(r.regles ? "Version bêta publiée, règles Firestore comprises" : "Version bêta publiée"); }
      catch (e) { toast(erreurVersion(e)); }
    }));
    $("[data-ouvrir]", m).addEventListener("click", () => setTimeout(fermerModal, 0));
    $("[data-copier]", m).onclick = () => navigator.clipboard?.writeText(lien).then(() => toast("Adresse copiée"), () => toast(lien));
  });
}

/* ---------- Admin ▸ Organisation : calendrier, années, matières, outils, images, sauvegarde ---------- */
const copieCat = () => JSON.parse(JSON.stringify({ annees: CAT.annees, matieres: CAT.matieres, outils: CAT.outils, masques: CAT.masques, annonce: CAT.annonce || null, images: CAT.images || {}, verrous: CAT.verrous || {} }));

/** Publie une nouvelle organisation : visible tout de suite par tout le monde. */
async function publierCat(c, message) {
  try {
    const propre = await C.enregistrerCatalogue(c);
    appliquerCatalogue(propre);
    toast(message || "Enregistré");
  } catch (e) {
    toast(C.messageErreur(e) || "Enregistrement impossible");
  }
  if (location.hash === "#admin") vueAdmin();
}

/** Choisit une image et l'envoie dans la médiathèque ; renvoie son id (ou null). */
async function televerserImage(cote, nom) {
  const f = await choisirFichier();
  if (!f) return null;
  toast("Envoi de l'image…");
  try {
    const id = await C.televerserMedia(f, { cote, nom });
    toast("Image ajoutée");
    return id;
  } catch (e) {
    toast(C.messageErreur(e));
    return null;
  }
}

const ICO = {
  crayon: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
  poubelle: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  haut: svg('<path d="m6 15 6-6 6 6"/>'),
  bas: svg('<path d="m6 9 6 6 6-6"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  image: svg('<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'),
  oeil: svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  megaphone: svg('<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>'),
  telecharger: svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  envoyer: svg('<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>'),
  cloche: svg('<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/>'),
  horloge: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  cle: svg('<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l3 3"/>'),
};
const btnAdm = (act, id, ico, label, classe = "") => `<button class="icon-btn adm-ico ${classe}" type="button" data-adm="${act}" data-id="${esc(id)}" aria-label="${esc(label)}" title="${esc(label)}">${ico}</button>`;
const optAnnees = (sel) => CAT.annees.map((x) => `<option value="${esc(x.id)}"${x.id === sel ? " selected" : ""}>${esc(x.nom)}${x.verrou ? " (verrouillée)" : ""}</option>`).join("") + `<option value="-"${sel === "-" ? " selected" : ""}>Aucune (hors accueil)</option>`;
const optMat = (an, sel) => `<option value="">Autres</option>` + CAT.matieres.filter((m) => m.annee === an).map((m) => `<option value="${esc(m.id)}"${m.id === sel ? " selected" : ""}>${esc(m.nom)}</option>`).join("");
const TYPES_PERSO = { qcm: "QCM", fiche: "Fiche / schéma", tog: "Techniques" };

/* ---------- Admin ▸ Contenus : calendrier, années, matières, outils (une ligne par outil, dépliée pour la régler) ---------- */
function sectionContenus(z) {
  if (!anneeDe(anneeAdmin)) anneeAdmin = CAT.annees[0]?.id || null;
  const a = anneeDe(anneeAdmin);
  const matieres = a ? matieresAnnee(a) : [];
  const nbOutils = (m) => OUTILS.filter((o) => place(o).matiere?.id === m.id).length;
  const ligneMat = (m, i) => `<div class="ligne adm-ligne">${tuileMatiere(m, "petite")}
      <span class="ligne-txt"><b>${esc(m.nom)}</b><small>${esc([m.complet, m.prof].filter(Boolean).join(" · ") || "Nom complet et enseignant à renseigner")} · ${pluriel(nbOutils(m), "outil")}${C.verrouDe(CAT, "m:" + m.id) ? " · " + esc(resumeVerrou("m:" + m.id)) : ""}</small></span>
      ${i ? btnAdm("monter-mat", m.id, ICO.haut, "Monter " + m.nom) : ""}${btnAdm("acces", "m:" + m.id, ICONE_VERROU, "Accès à " + m.nom)}${btnAdm("modifier-mat", m.id, ICO.crayon, "Modifier " + m.nom)}${btnAdm("suppr-mat", m.id, ICO.poubelle, "Supprimer " + m.nom, "danger")}</div>`;
  const presents = OUTILS.filter((o) => !place(o).supprime), jetes = OUTILS.filter((o) => place(o).supprime);
  const filtres = [["", "Tous"], ...CAT.annees.map((x) => ["a:" + x.id, x.nom]), ["hors", "Hors accueil"], ["caches", "Cachés"]];
  const passe = (o, f) => { const p = place(o); return !f || (f === "hors" ? p.annee === "-" : f === "caches" ? p.cache || p.enBeta : p.annee === f.slice(2)); };
  const nb = (f) => presents.filter((o) => passe(o, f)).length;
  if (filtreOutils && !nb(filtreOutils)) filtreOutils = "";

  z.innerHTML = `
    ${catPublie ? "" : `<p class="note adm-note">Organisation pas encore publiée (outils.js).</p>`}
    <div class="adm-catalogue">
    <section class="adm-organisation">
    <div class="adm-panneau-titre"><h2>Années</h2><a href="#accueil" class="lien" aria-label="Modifier le calendrier sur l’accueil">Calendrier ↗</a></div>
    <div class="adm-annees" role="group" aria-label="Choisir l'année à organiser">
      ${CAT.annees.map((x) => `<button class="adm-an" type="button" data-adm="voir-annee" data-id="${esc(x.id)}" aria-pressed="${x.id === anneeAdmin}">${x.verrou ? ICONE_VERROU : ""}${esc(x.nom)}</button>`).join("")}
      <button class="adm-an" type="button" data-adm="ajout-annee" data-id="">${ICO.plus}Ajouter</button>
    </div>
    ${a ? `<div class="groupe">
      <div class="ligne adm-ligne"><span class="ligne-ico" aria-hidden="true">${a.verrou ? ICONE_VERROU : ICONES.calendrier}</span>
        <span class="ligne-txt"><b>${esc(a.nom)}</b><small>${esc(a.sous || "")}${a.verrou ? " · verrouillée" : C.verrouDe(CAT, "a:" + a.id) ? " · " + esc(resumeVerrou("a:" + a.id).toLowerCase()) : ""}</small></span>
        ${CAT.annees.indexOf(a) ? btnAdm("monter-annee", a.id, ICO.haut, "Monter " + a.nom) : ""}${btnAdm("modifier-annee", a.id, ICO.crayon, "Modifier " + a.nom)}${btnAdm("suppr-annee", a.id, ICO.poubelle, "Supprimer " + a.nom, "danger")}</div>
      <button class="ligne" type="button" role="switch" data-adm="verrou" data-id="${esc(a.id)}" aria-checked="${!!a.verrou}"><span class="ligne-ico" aria-hidden="true">${ICONE_VERROU}</span><span class="ligne-txt"><b>Verrouiller</b><small>Page et outils fermés</small></span><span class="interrupteur"></span></button>
      <button class="ligne" type="button" data-adm="acces" data-id="a:${esc(a.id)}"><span class="ligne-ico" aria-hidden="true">${ICONE_VERROU}</span><span class="ligne-txt"><b>Accès</b><small>${esc(resumeVerrou("a:" + a.id))}</small></span><span class="chevron" aria-hidden="true">${CHEVRON}</span></button>
    </div>

    <h2>Matières de ${esc(a.nom)}</h2>
    <div class="groupe">
      ${matieres.map(ligneMat).join("") || `<div class="ligne"><span class="ligne-txt"><small>Aucune matière pour l'instant.</small></span></div>`}
      <button class="ligne" type="button" data-adm="ajout-mat" data-id="${esc(a.id)}"><span class="ligne-ico" aria-hidden="true">${ICO.plus}</span><span class="ligne-txt"><b>Ajouter une matière</b></span><span class="chevron" aria-hidden="true">${CHEVRON}</span></button>
      <button class="ligne" type="button" data-adm="nouvel-outil" data-id="${esc(a.id)}"><span class="ligne-ico" aria-hidden="true">${ICONES.qcm}</span><span class="ligne-txt"><b>Créer un outil en ${esc(a.nom)}</b><small>QCM, fiche ou schéma</small></span><span class="chevron" aria-hidden="true">${CHEVRON}</span></button>
    </div>` : ""}

    </section>
    <section class="adm-inventaire"><h2>Outils · ${presents.length}</h2>
    <div class="adm-barre"><input class="champ" id="out-cherche" type="search" placeholder="Chercher un outil ou une matière" aria-label="Chercher un outil" autocomplete="off"></div>
    <div class="adm-filtres"><div class="adm-puces-f" role="group" aria-label="Filtrer les outils">${filtres.filter(([f]) => !f || nb(f)).map(([f, nom]) => `<button class="puce" type="button" data-foutil="${esc(f)}" aria-pressed="${filtreOutils === f}">${esc(nom)}<b>${nb(f)}</b></button>`).join("")}</div></div>
    <div class="groupe adm-outils" id="out-liste"></div>
    ${jetes.length ? `<h2>Corbeille des outils</h2>
    <div class="groupe">${jetes.map((o) => `<div class="ligne adm-ligne">${tuileOutil(o, "petite")}
      <span class="ligne-txt"><b>${esc(o.titre)}</b><small>Supprimé</small></span>
      <button class="btn btn-sm" type="button" data-restaurer="${esc(o.id)}">Restaurer</button></div>`).join("")}</div>` : ""}</section></div>`;

  const dessinerOutils = () => {
    const q = sansAccents(chercheOutils.trim());
    const vus = presents.filter((o) => passe(o, filtreOutils) && (!q || sansAccents([o.titre, o.matiere, place(o).matiere?.nom, o.id].join(" ")).includes(q)));
    $("#out-liste", z).innerHTML = vus.map(ligneOutilAdm).join("") || `<div class="ligne"><span class="ligne-txt"><small>Aucun outil ne correspond.</small></span></div>`;
    z.querySelectorAll("[data-deplier]").forEach((b) => (b.onclick = () => {
      outilDeplie = outilDeplie === b.dataset.deplier ? "" : b.dataset.deplier;
      dessinerOutils();
      $(`[data-deplier="${CSS.escape(b.dataset.deplier)}"]`, z)?.focus();
    }));
    z.querySelectorAll("#out-liste .adm-outil").forEach(brancherOutil);
  };
  z.querySelectorAll("[data-adm]").forEach((b) => (b.onclick = () => actionAdmin(b.dataset.adm, b.dataset.id)));
  z.querySelectorAll("[data-restaurer]").forEach((b) => (b.onclick = () => {
    const c = copieCat();
    const id = b.dataset.restaurer;
    c.outils[id] = { ...(c.outils[id] || {}), supprime: false, cache: true };
    publierCat(c, "Outil restauré (caché : à rendre visible depuis cette page)");
  }));
  const champ = $("#out-cherche", z);
  champ.value = chercheOutils;
  champ.oninput = () => { chercheOutils = champ.value; dessinerOutils(); };
  z.querySelectorAll("[data-foutil]").forEach((b) => (b.onclick = () => {
    filtreOutils = b.dataset.foutil;
    z.querySelectorAll("[data-foutil]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    dessinerOutils();
  }));
  dessinerOutils();
}

/** Une ligne d'outil : en-tête (place, état) toujours visible ; réglages seulement quand elle est dépliée. */
function ligneOutilAdm(o) {
  const p = place(o), an = anneeDe(p.annee), ouvert = outilDeplie === o.id, verrou = C.verrouDe(CAT, "o:" + o.id);
  const ou = (p.enBeta ? "En validation : visible seulement sur la version bêta" : p.cache ? "Caché : n'apparaît nulle part"
    : p.annee === "-" ? "Hors accueil : seulement dans la recherche"
    : an?.verrou ? `${an.nom} est verrouillée : visible par personne`
    : `${an ? an.nom : "?"} › ${p.matiere ? p.matiere.nom : "Autres"}`) + (o.prive && !p.enBeta ? " · privé : visible seulement par l'administrateur" : "");
  const etats = [p.cache && ["suspendu", "Caché"], p.enBeta && ["temporaire", "Bêta"], o.prive && ["temporaire", "Privé"], verrou && ["temporaire", resumeVerrou("o:" + o.id)], p.nouveau && ["permanent", "Nouveau"]].filter(Boolean);
  const imgs = (CAT.images || {})[o.id] || {};
  return `<div class="adm-o${ouvert ? " ouvert" : ""}${p.cache ? " adm-cache" : ""}">
    <button class="adm-o-tete" type="button" data-deplier="${esc(o.id)}" aria-expanded="${ouvert}" aria-controls="o-${esc(o.id)}">
      ${tuileOutil(o, "petite")}
      <span class="ligne-txt"><b>${esc(o.titre)}${o.perso ? ` <span class="badge-mini">${esc(TYPES_PERSO[o.typePerso] || "Perso")}</span>` : ""}</b><small class="${!p.cache && an?.verrou ? "erreur" : ""}">${esc(ou)}</small></span>
      <span class="adm-o-etats">${etats.map(([cl, t]) => `<span class="acces-badge acces-${cl}">${esc(t)}</span>`).join("")}</span>
      <span class="chevron adm-o-chev" aria-hidden="true">${CHEVRON}</span>
    </button>
    ${ouvert ? `<div class="adm-o-corps adm-outil" id="o-${esc(o.id)}" data-outil="${esc(o.id)}">
      <div class="adm-choix">
        <label>Année<select class="champ" data-champ="annee">${optAnnees(p.annee)}</select></label>
        <label>Matière<select class="champ" data-champ="matiere"${p.annee === "-" ? " disabled" : ""}>${optMat(p.annee, p.matiere?.id || "")}</select></label>
      </div>
      <div class="adm-puces">
        <button class="puce" type="button" data-champ="visible" aria-pressed="${!p.cache}">${ICO.oeil} ${p.cache ? "Caché" : "Visible"}</button>
        <button class="puce" type="button" data-champ="nouveau" aria-pressed="${p.nouveau}">${ICONES.etoile} Badge « Nouveau »</button>
        ${o.typePerso === "tog" ? `<a class="puce" href="${esc(o.fichier)}">${ICO.crayon} Modifier les techniques</a>` : o.perso ? `<a class="puce" href="#edit-${esc(o.id)}">${ICO.crayon} Modifier le contenu</a>` : `<button class="puce" type="button" data-champ="affichage">${ICO.crayon} Titre et icône</button>`}
        <button class="puce" type="button" data-champ="acces" aria-pressed="${!!verrou}">${ICONE_VERROU} ${verrou ? esc(resumeVerrou("o:" + o.id)) : "Accès"}</button>
        <button class="puce" type="button" data-champ="commentaires">${ICONE_BULLE} Commentaires</button>
        <a class="puce" href="${esc(o.fichier)}" target="_blank" rel="noopener">${ICO_EXTERNE} Ouvrir</a>
        <button class="puce danger" type="button" data-champ="supprimer">${ICO.poubelle} Supprimer</button>
      </div>
      ${(o.categories || []).length ? `<p class="sub adm-cat-titre">Catégories</p>
      <div class="adm-cats">${o.categories.map(([cid, nom]) => { const off = (CAT.masques[o.id] || []).includes(cid); return `<span class="adm-cat-paire"><button type="button" class="adm-cat${off ? " off" : ""}" data-cat="${esc(cid)}" aria-pressed="${!off}">${esc(nom)}</button><button type="button" class="adm-cat-img" data-catimg="${esc(cid)}" aria-label="Image de ${esc(nom)}" title="Image de ${esc(nom)}">${imgs[cid] ? `<img data-media="${esc(imgs[cid])}" alt="">` : ICO.image}</button><button type="button" class="adm-cat-verrou" data-catverrou="${esc(cid)}" aria-pressed="${!!C.verrouDe(CAT, "c:" + o.id + ":" + cid)}" aria-label="Accès à ${esc(nom)}" title="Accès à ${esc(nom)}">${ICONE_VERROU}</button></span>`; }).join("")}</div>` : ""}
    </div>` : ""}
  </div>`;
}

/** Réglages d'un outil déplié (année, matière, visibilité, badge, accès, catégories) : publiés dans site/catalogue. */
function brancherOutil(el) {
  const id = el.dataset.outil;
  const o = OUTILS.find((x) => x.id === id);
  const maj = (change, msg) => {
    const c = copieCat();
    const p = place(o);
    c.outils[id] = { ...(c.outils[id] || {}), annee: p.annee, matiere: p.matiere ? p.matiere.id : null, cache: p.cache, ...change(c) };
    publierCat(c, msg);
  };
  $('[data-champ="annee"]', el).onchange = (e) => {
    const cible = anneeDe(e.target.value);
    const faire = () => maj(() => ({ annee: e.target.value, matiere: CAT.matieres.find((m) => m.annee === e.target.value)?.id || null }), `Outil déplacé en ${cible ? cible.nom : "hors accueil"}`);
    if (cible?.verrou) confirmer(`Déplacer en ${cible.nom} ?`, `${cible.nom} est verrouillée : l'outil ne sera plus visible par personne tant qu'elle le reste.`, "Déplacer quand même", faire);
    else faire();
    e.target.value = place(o).annee;
  };
  $('[data-champ="matiere"]', el).onchange = (e) => maj(() => ({ matiere: e.target.value || null }), "Outil déplacé");
  $('[data-champ="visible"]', el).onclick = () => maj(() => ({ cache: !place(o).cache }), place(o).cache ? "Outil affiché" : "Outil caché");
  $('[data-champ="nouveau"]', el).onclick = () => maj(() => ({ nouveau: !place(o).nouveau }), place(o).nouveau ? "Badge retiré" : "Badge « Nouveau » ajouté");
  $('[data-champ="affichage"]', el)?.addEventListener("click", () => formOutil(o));
  $('[data-champ="commentaires"]', el).onclick = () => ouvrirCommentaires(o);
  $('[data-champ="acces"]', el).onclick = () => formVerrou("o:" + id);
  el.querySelectorAll("[data-catverrou]").forEach((b) => (b.onclick = () => formVerrou("c:" + id + ":" + b.dataset.catverrou)));
  $('[data-champ="supprimer"]', el).onclick = () => (o.perso ? supprimerOutilPerso(o) : mettreALaCorbeille(o));
  el.querySelectorAll("[data-cat]").forEach((b) => (b.onclick = () => {
    const c = copieCat();
    const liste = new Set(c.masques[id] || []);
    const cid = b.dataset.cat;
    if (liste.has(cid)) liste.delete(cid); else liste.add(cid);
    if (liste.size >= (o.categories || []).length) return toast("Au moins une catégorie doit rester visible");
    c.masques[id] = [...liste];
    publierCat(c, liste.has(cid) ? "Catégorie masquée" : "Catégorie affichée");
  }));
  el.querySelectorAll("[data-catimg]").forEach((b) => (b.onclick = () => imageCategorie(o, b.dataset.catimg)));
}

/** Choix de l'icône d'une matière ou d'un outil : « Automatique » (icône de la matière), une icône du site, ou un emoji.
    Renvoie { html, brancher(m), valeur() → { icone, emoji } } ; tous deux vides = automatique. */
function champIcone({ icone = "", emoji = "", auto = "" }) {
  const v = { icone: iconeConnue(icone) ? icone : "", emoji: icone ? "" : emoji };
  let racine = null;
  const marquer = () => {
    racine.querySelectorAll("[data-ic]").forEach((b) => b.setAttribute("aria-pressed", String(!v.emoji && b.dataset.ic === v.icone)));
    const champ = $("[data-ic-emoji]", racine);
    if (champ.value.trim() !== v.emoji) champ.value = v.emoji;
  };
  const bouton = (cle, nom, dessin) => `<button type="button" data-ic="${esc(cle)}" aria-pressed="false" aria-label="${esc(nom)}" title="${esc(nom)}">${dessin}</button>`;
  return {
    html: `<fieldset class="ch-icone" data-ch-icone><legend class="sub">Icône</legend>
      <div class="ch-icones">${bouton("", "Automatique", auto ? `${auto}<small>Auto</small>` : "Auto")}${ICONES_MATIERES.map(([k, nom, ]) => bouton(k, nom, dessinIcone(k))).join("")}</div>
      <label class="ch-emoji"><span class="sub">Ou un emoji</span><input class="champ" data-ic-emoji maxlength="8" autocomplete="off"></label></fieldset>`,
    brancher(m) {
      racine = $("[data-ch-icone]", m);
      racine.querySelectorAll("[data-ic]").forEach((b) => (b.onclick = () => { v.icone = b.dataset.ic; v.emoji = ""; marquer(); }));
      $("[data-ic-emoji]", racine).oninput = (e) => { v.emoji = e.target.value.trim(); if (v.emoji) v.icone = ""; marquer(); };
      marquer();
    },
    valeur: () => ({ ...v }),
  };
}

/** Titre et icône d'un outil codé (outils.js reste la valeur d'origine ; champs vides = retour à l'origine). */
function formOutil(o) {
  const d = ORIG.get(o.id) || { titre: o.titre, emoji: "" }, p = CAT.outils[o.id] || {};
  const ic = champIcone({ icone: p.icone, emoji: p.emoji && p.emoji !== d.emoji ? p.emoji : "" });
  ouvrirModal(`<h3>Titre et icône</h3><p class="sub">Titre d'origine : ${esc(d.titre)}</p>
    <form id="f-outil" class="adm-form" novalidate>
      <label class="sub" for="fo-titre">Titre</label><input class="champ" id="fo-titre" maxlength="60" placeholder="${esc(d.titre)}">
      ${ic.html}
      <div class="modal-btns"><button class="btn btn-primary" type="submit">Enregistrer</button><button class="btn" type="button" data-fermer>Annuler</button></div>
    </form>`, (f) => {
    $("#fo-titre", f).value = p.titre || "";
    ic.brancher(f);
    $("#f-outil", f).onsubmit = (e) => {
      e.preventDefault();
      const c = copieCat(), titre = $("#fo-titre", f).value.trim(), v = ic.valeur(), pl = place(o);
      const x = { ...(c.outils[o.id] || {}), annee: pl.annee, matiere: pl.matiere ? pl.matiere.id : null, cache: pl.cache };
      if (titre && titre !== d.titre) x.titre = titre; else delete x.titre;
      if (v.icone) x.icone = v.icone; else delete x.icone;
      if (v.emoji) x.emoji = v.emoji; else delete x.emoji;
      c.outils[o.id] = x;
      fermerModal();
      publierCat(c, "Outil modifié");
    };
  });
}

/** Image d'une catégorie d'outil (ex. « Coude » dans M.E.) : remplacer ou revenir au schéma d'origine. */
function imageCategorie(o, cid) {
  const nom = (o.categories.find(([c]) => c === cid) || [, cid])[1];
  const actuelle = ((CAT.images || {})[o.id] || {})[cid];
  const poser = (mediaId) => {
    const c = copieCat();
    const imgs = { ...(c.images[o.id] || {}) };
    if (mediaId) imgs[cid] = mediaId; else delete imgs[cid];
    c.images[o.id] = imgs;
    publierCat(c, mediaId ? `Image de ${nom} changée` : `${nom} : schéma d'origine remis`);
  };
  ouvrirModal(`<h3>Image de « ${esc(nom)} »</h3>
    <div class="apercu-img">${actuelle ? `<img data-media="${esc(actuelle)}" alt="">` : `<p class="sub">Schéma d'origine de l'outil.</p>`}</div>
    <p class="sub">Image carrée, découpée en rond.</p>
    <div class="modal-btns">
      <button class="btn btn-primary" type="button" data-choisir>${actuelle ? "Remplacer l'image" : "Choisir une image"}</button>
      ${actuelle ? `<button class="btn btn-danger" type="button" data-retirer>Remettre le schéma d'origine</button>` : ""}
      <button class="btn" type="button" data-fermer>Annuler</button>
    </div>`, (m) => {
    $("[data-choisir]", m).onclick = async () => { const id = await televerserImage(512, `${o.id} ${cid}`); if (id) { fermerModal(); poser(id); } };
    $("[data-retirer]", m)?.addEventListener("click", () => { fermerModal(); poser(null); });
  });
}

/** Champ « image » d'un formulaire (année, matière, maintenance) : renvoie { html, brancher(m), valeur() }. */
function champImage(actuelle, cote, nom, { titre = "Image (facultatif)", vide = "Aucune image", classe = "" } = {}) {
  let val = actuelle || "";
  const dessin = () => `${val ? `<img class="champ-img-apercu ${classe}" data-media="${esc(val)}" alt="">` : `<span class="champ-img-vide">${vide}</span>`}
    <button class="btn" type="button" data-img-choisir>${val ? "Changer" : "Choisir une image"}</button>
    ${val ? `<button class="btn" type="button" data-img-retirer>Retirer</button>` : ""}`;
  return {
    html: `<span class="sub">${titre}</span><div class="champ-img" data-champ-img>${dessin()}</div>`,
    brancher(m) {
      const box = $("[data-champ-img]", m);
      const lier = () => {
        $("[data-img-choisir]", box).onclick = async () => { const id = await televerserImage(cote, nom()); if (id) { val = id; box.innerHTML = dessin(); lier(); } };
        $("[data-img-retirer]", box)?.addEventListener("click", () => { val = ""; box.innerHTML = dessin(); lier(); });
      };
      lier();
    },
    valeur: () => val,
  };
}

/* Formulaires (fenêtre maison) */
/** Nom lisible d'une cible d'accès (« a:p2 », « m:m-p2-m-e », « o:duodenum », « c:duodenum:clinique »). */
function nomCible(cible) {
  if (cible === C.CIBLE_SITE) return "Site entier";
  const [t, x, y] = cible.split(":");
  if (t === "a") return anneeDe(x)?.nom || x;
  if (t === "m") { const m = matiereDe(x); return m ? `${m.nom} (${anneeDe(m.annee)?.nom || m.annee})` : x; }
  const o = OUTILS.find((k) => k.id === x);
  return (o?.titre || x) + (t === "c" ? " › " + ((o?.categories || []).find(([c]) => c === y)?.[1] || y) : "");
}
function resumeVerrou(cible) {
  const v = C.verrouDe(CAT, cible), mode = modeVerrou(v);
  if (mode === "ouvert") return "Ouvert à tous les membres";
  if (mode === "premium") return "Membres Premium";
  if (mode === "maint") return "En maintenance";
  if (mode === "cache") return "Masqué";
  return (v.mdp && v.comptes ? "Mot de passe ou comptes choisis" : v.mdp ? "Mot de passe" : "Comptes choisis") + (v.cache ? ", masqué aux autres" : "");
}
/** Admin : accès à une année, une matière, un outil ou une catégorie, pour tout le monde (ouvert, restreint, Premium, en maintenance, masqué) et par personne. */
async function formVerrou(cible) {
  const v = C.verrouDe(CAT, cible) || {}, brut = CAT.verrous[cible] || {}, nom = nomCible(cible), [t, oid, cid] = cible.split(":");
  let mode = modeVerrou(C.verrouDe(CAT, cible));
  const MODES = [["ouvert", "Ouvert", "Tous les membres y accèdent."],
    ["restreint", "Restreint", "Accès par mot de passe (une fois par appareil), ou pour les personnes réglées sur « Ouvert » ci-dessous."],
    ["premium", "Premium", "Réservé aux membres Premium, avec la mention « Premium » ; masqué aux autres, sauf aux personnes réglées sur « Ouvert »."],
    ["maint", "Maintenance", "Reste affiché avec la mention « En maintenance » ; s'ouvre seulement pour les personnes réglées sur « Ouvert »."],
    ["cache", "Masqué", "N'apparaît nulle part, sauf pour les personnes réglées sur « Ouvert »."]];
  const pers = champPersonnes(cible, [["", "Par défaut"], ["ouvert", "Ouvert"], ["maint", "En maintenance"], ["cache", "Masqué"]]);
  const img = champImage(brut.img, 640, () => "maintenance " + nom, { titre: "Image de maintenance (facultatif)", vide: "Aucune image : dessin par défaut", classe: "champ-img-large" });
  ouvrirModal(`<h3>Accès : ${esc(nom)}</h3>
    <form id="f-verrou" class="adm-form" novalidate>
      <span class="champ-lab">Pour tout le monde</span>
      <div class="segmente cinq" role="group" aria-label="Pour tout le monde">${MODES.map(([k, l]) => `<button type="button" data-mode-acc="${k}" aria-pressed="${k === mode}">${l}</button>`).join("")}</div>
      <p class="sub" id="vr-aide"></p>
      <div class="verrou-opts" id="vr-opts" hidden>
        <label><input type="checkbox" id="vr-mdp"${v.mdp ? " checked" : ""}><span>Mot de passe</span></label>
        <input class="champ" id="vr-mdp-txt" type="text" maxlength="64" autocomplete="off" aria-label="Mot de passe" placeholder="${v.mdp ? "Laisser vide pour garder l'actuel" : "4 caractères au minimum"}"${v.mdp ? "" : " hidden"}>
        <label><input type="checkbox" id="vr-cache"${v.mdp && v.cache ? " checked" : ""}><span>Masquer aux personnes sans accès</span></label>
      </div>
      <div class="verrou-opts" id="vr-entrees" hidden><span class="champ-lab">Entrés avec le mot de passe</span><div class="pers-liste" id="vr-entrees-l"><p class="sub">Chargement…</p></div></div>
      ${pers.html}
      <div class="verrou-opts" id="vr-maint" hidden>
        <label class="champ-lab" for="vr-msg">Message de maintenance</label>
        <textarea class="champ" id="vr-msg" rows="2" maxlength="300" placeholder="${esc(nom)} est momentanément en maintenance."></textarea>
        ${img.html}
      </div>
      <p class="sub">Les réglages d'une année, d'une matière et d'un outil s'additionnent. Ils sont pris en compte quand la personne ouvre ou recharge une page.</p>
      <p class="erreur" id="vr-err" role="alert" hidden></p>
      <div class="modal-btns"><button class="btn btn-primary" type="submit">Enregistrer</button><button class="btn" type="button" data-fermer>Annuler</button></div>
    </form>`, (m) => {
    const err = (x) => { const p = $("#vr-err", m); p.textContent = x || ""; p.hidden = !x; };
    $("#vr-msg", m).value = brut.msg || "";
    const dessiner = () => {
      m.querySelectorAll("[data-mode-acc]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.modeAcc === mode)));
      $("#vr-aide", m).textContent = MODES.find(([k]) => k === mode)[2];
      $("#vr-opts", m).hidden = mode !== "restreint";
      $("#vr-entrees", m).hidden = mode !== "restreint" || !v.mdp;
      $("#vr-maint", m).hidden = mode !== "maint" && !pers.nb("maint");
    };
    // Personnes entrées avec le mot de passe : « Retirer l'accès » = Masqué pour cette personne (prioritaire sur le mot de passe)
    const entrees = async () => {
      const zone = $("#vr-entrees-l", m), conn = (await pers.charger().then(() => pers.lignes()).catch(() => []));
      let liste = [];
      try { liste = await C.entreesMdp(cible); } catch (e) { zone.innerHTML = `<p class="erreur">${esc(C.messageErreur(e) || "Liste illisible")}</p>`; return; }
      if (!liste.length) { zone.innerHTML = `<p class="sub">Personne n'est encore entré avec le mot de passe (seules les entrées à partir de cette version sont notées).</p>`; return; }
      zone.innerHTML = liste.map((x) => {
        const l = conn.find((c) => c.uid === x.uid), retire = l && C.etatCompte(l.compte, cible) === "cache";
        return `<div class="pers-ligne"><span>${esc(x.nom)}<small>${esc(x.email || "e-mail inconnu")} · le ${new Date(x.le).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</small></span>
          ${l ? `<button class="btn btn-sm${retire ? "" : " btn-danger"}" type="button" data-entree="${esc(x.uid)}" data-retire="${retire ? 1 : 0}">${retire ? "Rétablir" : "Retirer l'accès"}</button>` : `<small>Compte introuvable</small>`}</div>`;
      }).join("");
      zone.querySelectorAll("[data-entree]").forEach((b) => (b.onclick = async () => {
        const l = conn.find((c) => c.uid === b.dataset.entree);
        b.disabled = true;
        try { await C.definirEtats(l, { [cible]: b.dataset.retire === "1" ? "" : "cache" }); toast(b.dataset.retire === "1" ? "Accès rétabli" : "Accès retiré"); pers.redessiner(); entrees(); }
        catch (x) { b.disabled = false; toast(C.messageErreur(x) || "Action impossible"); }
      }));
    };
    entrees();
    m.querySelectorAll("[data-mode-acc]").forEach((b) => (b.onclick = () => { mode = b.dataset.modeAcc; dessiner(); }));
    $("#vr-mdp", m).onchange = (e) => { $("#vr-mdp-txt", m).hidden = !e.target.checked; if (e.target.checked) $("#vr-mdp-txt", m).focus(); };
    img.brancher(m);
    pers.brancher(m, dessiner);
    dessiner();
    $("#f-verrou", m).onsubmit = async (e) => {
      e.preventDefault();
      err("");
      const parMdp = mode === "restreint" && $("#vr-mdp", m).checked, mdp = $("#vr-mdp-txt", m).value.trim(), bouton = $('button[type="submit"]', m);
      if (parMdp && ((!v.mdp && mdp.length < 4) || (mdp && mdp.length < 4))) return err("4 caractères au minimum.");
      bouton.disabled = true;
      try {
        await pers.charger();
        const ouverts = pers.nb("ouvert"), maints = pers.nb("maint");
        if (mode === "restreint" && !parMdp && !ouverts) throw Object.assign(new Error(), { texte: "Choisir un mot de passe, ou au moins une personne « Ouvert »." });
        if (t === "c") {
          const o = OUTILS.find((x) => x.id === oid), autres = { ...o, categories: (o?.categories || []).filter(([x]) => x !== cid) };
          if (mode !== "ouvert" && !resteUneCategorie(autres)) throw Object.assign(new Error(), { texte: "Une catégorie au moins doit rester ouverte : régler plutôt l'accès de l'outil entier." });
          const sans = pers.lignes().find((l) => ["maint", "cache"].includes(pers.lire(l)) && !resteUneCategorie(autres, (k) => C.etatCompte(l.compte, k)));
          if (sans) throw Object.assign(new Error(), { texte: `${sans.nom} : une catégorie au moins doit rester ouverte, sinon régler l'outil entier.` });
        }
        const emp = parMdp ? (mdp ? await C.empreinteMdp(mdp) : v.mdp) : null;
        // comptes d'abord : personne n'est bloqué entre les deux enregistrements
        await pers.enregistrer();
        const c = copieCat();
        if (t === "a") { const a = c.annees.find((x) => x.id === oid); if (a) delete a.mdp; }
        const n = {};
        if (mode === "restreint") Object.assign(n, emp ? { mdp: { sel: emp.sel, hash: emp.hash } } : {}, ouverts || !parMdp ? { comptes: true } : {}, $("#vr-cache", m).checked ? { cache: true } : {});
        if (mode === "maint") Object.assign(n, { maint: true, comptes: true });
        if (mode === "cache") Object.assign(n, { cache: true, comptes: true });
        if (mode === "premium") Object.assign(n, { premium: true, cache: true });
        if (mode === "maint" || maints) { const msg = $("#vr-msg", m).value.trim(), image = img.valeur(); Object.assign(n, msg ? { msg } : {}, image ? { img: image } : {}); }
        if (Object.keys(n).length) c.verrous[cible] = n; else delete c.verrous[cible];
        fermerModal();
        await publierCat(c, `${nom} : ${{ ouvert: "ouvert à tous", restreint: "accès restreint", premium: "réservé aux membres Premium", maint: "en maintenance", cache: "masqué" }[mode]}`);
      } catch (x) { bouton.disabled = false; err(x.texte || C.messageErreur(x) || "Enregistrement impossible"); }
    };
  });
}

function formAnnee(a) {
  const img = champImage(a?.image, 512, () => "année " + ($("#an-nom")?.value || ""));
  ouvrirModal(`<h3>${a ? "Modifier l'année" : "Ajouter une année"}</h3>
    <form id="form-annee" class="adm-form">
      <label class="sub" for="an-nom">Nom court (dans la bulle)</label>
      <input class="champ" id="an-nom" maxlength="8" required placeholder="ex. P6">
      <label class="sub" for="an-sous">Sous-titre</label>
      <input class="champ" id="an-sous" maxlength="30" placeholder="ex. 6e année">
      ${img.html}
      <div class="modal-btns">
        <button class="btn btn-primary" type="submit">${a ? "Enregistrer" : "Ajouter"}</button>
        <button class="btn" type="button" data-fermer>Annuler</button>
      </div>
    </form>`, (m) => {
    $("#an-nom", m).value = a?.nom || "";
    $("#an-sous", m).value = a?.sous || "";
    img.brancher(m);
    $("#form-annee", m).onsubmit = (e) => {
      e.preventDefault();
      const nom = $("#an-nom", m).value.trim(), sous = $("#an-sous", m).value.trim(), image = img.valeur();
      if (!nom) return;
      const c = copieCat();
      if (a) Object.assign(c.annees.find((x) => x.id === a.id), { nom, sous, image });
      else {
        let id = slug(nom), n = 2;
        while (c.annees.some((x) => x.id === id) || ["accueil", "cours", "revoir", "erreurs", "recherche", "favoris", "profil", "reglages", "admin", "a-propos"].includes(id) || /^(dm|edit)-/.test(id)) id = slug(nom) + "-" + n++;
        c.annees.push({ id, nom, sous, image, verrou: false });
        anneeAdmin = id;
      }
      fermerModal();
      publierCat(c, a ? "Année modifiée" : "Année ajoutée");
    };
  });
}

function formMatiere(m, annee) {
  const img = champImage(m?.image, 512, () => "matière " + ($("#mt-nom")?.value || ""), { titre: "Image (facultatif, à la place de l'icône)", vide: "Aucune image : l'icône est utilisée" });
  const origine = MATIERES[nomOrigine(m)] || "📚", ic = champIcone({ icone: m?.icone, emoji: m?.emoji && m.emoji !== origine && m.emoji !== "📚" ? m.emoji : "" });
  ouvrirModal(`<h3>${m ? "Modifier la matière" : "Ajouter une matière"}</h3>
    <form id="form-mat" class="adm-form">
      <label class="sub" for="mt-nom">Nom court</label>
      <input class="champ" id="mt-nom" maxlength="40" required placeholder="ex. Viscéral">
      ${ic.html}
      ${img.html}
      <label class="sub" for="mt-complet">Nom complet (facultatif)</label>
      <input class="champ" id="mt-complet" maxlength="60" placeholder="ex. Ostéopathie viscérale">
      <label class="sub" for="mt-prof">Enseignant (facultatif)</label>
      <input class="champ" id="mt-prof" maxlength="40" placeholder="ex. M. Dupont">
      <div class="modal-btns">
        <button class="btn btn-primary" type="submit">${m ? "Enregistrer" : "Ajouter"}</button>
        <button class="btn" type="button" data-fermer>Annuler</button>
      </div>
    </form>`, (f) => {
    $("#mt-nom", f).value = m?.nom || "";
    $("#mt-complet", f).value = m?.complet || "";
    $("#mt-prof", f).value = m?.prof || "";
    img.brancher(f);
    ic.brancher(f);
    $("#form-mat", f).onsubmit = (e) => {
      e.preventDefault();
      const v = { nom: $("#mt-nom", f).value.trim(), icone: ic.valeur().icone, emoji: ic.valeur().emoji || origine, image: img.valeur(), complet: $("#mt-complet", f).value.trim(), prof: $("#mt-prof", f).value.trim() };
      if (!v.nom) return;
      const c = copieCat();
      if (m) Object.assign(c.matieres.find((x) => x.id === m.id), v);
      else c.matieres.push({ id: "m-" + Date.now().toString(36), annee, ...v });
      fermerModal();
      publierCat(c, m ? "Matière modifiée" : "Matière ajoutée");
    };
  });
}

/** Nouvel outil écrit depuis l'admin : QCM ou fiche/schéma, rangé dans une année et une matière. */
function formNouvelOutil(annee, matiere) {
  ouvrirModal(`<h3>Créer un outil</h3>
    <form id="form-nouvel" class="adm-form">
      <span class="sub">Genre</span>
      <div class="segmente" role="group" aria-label="Genre d'outil">
        <button type="button" data-type="qcm" aria-pressed="true">QCM</button>
        <button type="button" data-type="fiche" aria-pressed="false">Fiche / schéma</button>
      </div>
      <label class="sub" for="no-titre">Titre</label>
      <input class="champ" id="no-titre" maxlength="60" required placeholder="ex. QCM Rachis lombaire">
      <label class="sub" for="no-desc">Description courte (facultatif)</label>
      <input class="champ" id="no-desc" maxlength="140" placeholder="ex. 20 questions d'annales corrigées">
      <div class="adm-choix">
        <label>Année<select class="champ" id="no-annee">${optAnnees(annee || CAT.annees[0]?.id)}</select></label>
        <label>Matière<select class="champ" id="no-mat"></select></label>
      </div>
      <p class="note adm-note">L'outil reste caché tant qu'il n'est pas rendu visible depuis l'éditeur.</p>
      <div class="modal-btns">
        <button class="btn btn-primary" type="submit">Créer et écrire le contenu</button>
        <button class="btn" type="button" data-fermer>Annuler</button>
      </div>
    </form>`, (f) => {
    let type = "qcm";
    f.querySelectorAll("[data-type]").forEach((b) => (b.onclick = () => {
      type = b.dataset.type;
      f.querySelectorAll("[data-type]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    }));
    const selAn = $("#no-annee", f), selMat = $("#no-mat", f);
    const majMat = (sel) => { selMat.innerHTML = optMat(selAn.value, sel); selMat.disabled = selAn.value === "-"; };
    selAn.onchange = () => majMat(CAT.matieres.find((m) => m.annee === selAn.value)?.id || "");
    majMat(matiere || CAT.matieres.find((m) => m.annee === selAn.value)?.id || "");
    $("#form-nouvel", f).onsubmit = async (e) => {
      e.preventDefault();
      const titre = $("#no-titre", f).value.trim();
      if (!titre) return;
      const id = (slug(titre).slice(0, 40) + "-" + Date.now().toString(36)).replace(/^-+/, "");
      const meta = { perso: true, type, titre, emoji: type === "qcm" ? "📝" : "🗂️", description: $("#no-desc", f).value.trim(), annee: selAn.value, matiere: selMat.value || null, cache: true };
      fermerModal();
      try {
        await C.enregistrerContenu(id, { type, titre, questions: [], blocs: [] });
        const c = copieCat();
        c.outils[id] = meta;
        await C.enregistrerCatalogue(c).then(appliquerCatalogue);
        brouillon = null;
        location.hash = "#edit-" + id;
      } catch (err) {
        toast(C.messageErreur(err) || "Création impossible");
      }
    };
  });
}

/** Placer un outil existant dans une matière (depuis la page d'une année, pour l'admin). */
function placerOutil(annee, matiere) {
  const m = matiereDe(matiere);
  ouvrirModal(`<h3>Placer un outil dans ${esc(m ? m.nom : "Autres")}</h3>
    <div class="dest-liste">${OUTILS.map((o) => { const p = place(o); const an = anneeDe(p.annee); return `<button class="ligne" type="button" data-placer="${esc(o.id)}">
      ${tuileOutil(o, "petite")}<span class="ligne-txt"><b>${esc(o.titre)}</b><small>${p.cache ? "caché · " : ""}actuellement : ${an ? esc(an.nom) : "hors accueil"}${p.matiere ? " › " + esc(p.matiere.nom) : ""}</small></span></button>`; }).join("")}</div>
    <div class="modal-btns"><button class="btn" type="button" data-fermer>Annuler</button></div>`, (f) => {
    f.querySelectorAll("[data-placer]").forEach((b) => (b.onclick = () => {
      const c = copieCat();
      c.outils[b.dataset.placer] = { ...(c.outils[b.dataset.placer] || {}), annee, matiere: matiere || null, cache: false, supprime: false };
      fermerModal();
      publierCat(c, "Outil placé").then(() => route());
    }));
  });
}

/** Outil de outils.js : sa page reste dans le code, mais il disparaît du site (restaurable depuis la corbeille). */
function mettreALaCorbeille(o) {
  confirmer(`Supprimer « ${o.titre} » ?`, "Il disparaît de l'accueil, de la recherche et des favoris de tous les membres. Il reste restaurable depuis la Corbeille, en bas de cette page.", "Supprimer", () => {
    const c = copieCat();
    const p = place(o);
    c.outils[o.id] = { ...(c.outils[o.id] || {}), annee: p.annee, matiere: p.matiere ? p.matiere.id : null, supprime: true };
    return publierCat(c, "Outil supprimé (dans la corbeille)");
  });
}

async function supprimerOutilPerso(o) {
  if (o.typePerso === "tog") {
    // ligne T.O.G. : seule la ligne disparaît ; les techniques se gèrent dans l'outil T.O.G.
    return confirmer(`Retirer « ${o.titre} » de l'accueil ?`, "La ligne disparaît pour tout le monde. Les techniques restent dans l'outil T.O.G., où elles se suppriment.", "Retirer", async () => {
      const c = copieCat();
      delete c.outils[o.id];
      delete c.masques[o.id];
      delete c.images[o.id];
      await publierCat(c, "Ligne retirée de l'accueil");
    });
  }
  confirmer(`Supprimer « ${o.titre} » ?`, "Son contenu (questions, blocs, images) est effacé définitivement pour tout le monde.", "Supprimer", async () => {
    try {
      const d = await C.contenu(o.id);
      for (const q of d?.questions || []) if (q.image) C.supprimerMedia(q.image);
      for (const b of d?.blocs || []) if (b.t === "image" && b.v) C.supprimerMedia(b.v);
      await C.supprimerContenu(o.id);
      const c = copieCat();
      delete c.outils[o.id];
      delete c.masques[o.id];
      delete c.images[o.id];
      brouillon = null;
      await publierCat(c, "Outil supprimé");
      if (location.hash.startsWith("#edit-")) location.hash = "#admin";
    } catch (e) {
      toast(C.messageErreur(e) || "Suppression impossible");
    }
  });
}

function monter(liste, i) { if (i > 0) [liste[i - 1], liste[i]] = [liste[i], liste[i - 1]]; }

function actionAdmin(act, id) {
  const c = copieCat();
  switch (act) {
    case "voir-annee": anneeAdmin = id; vueAdmin(); break;
    case "ajout-annee": formAnnee(null); break;
    case "modifier-annee": formAnnee(anneeDe(id)); break;
    case "monter-annee": monter(c.annees, c.annees.findIndex((x) => x.id === id)); publierCat(c, "Ordre des années modifié"); break;
    case "verrou": { const a = c.annees.find((x) => x.id === id); a.verrou = !a.verrou; publierCat(c, a.verrou ? `${a.nom} verrouillée` : `${a.nom} déverrouillée`); break; }
    case "acces": formVerrou(id); break;
    case "suppr-annee": {
      const a = anneeDe(id);
      confirmer(`Supprimer ${a.nom} ?`, `Ses matières sont supprimées aussi. Ses outils ne sont pas effacés : ils restent dans la recherche et pourront être replacés (Outils ▸ Année).`, "Supprimer", async () => {
        const d = copieCat();
        d.annees = d.annees.filter((x) => x.id !== id);
        d.matieres = d.matieres.filter((m) => m.annee !== id);
        for (const o of OUTILS) { const p = place(o); if (p.annee === id) d.outils[o.id] = { ...(d.outils[o.id] || {}), annee: "-", matiere: null, cache: p.cache }; }
        anneeAdmin = null;
        await publierCat(d, `${a.nom} supprimée`);
      });
      break;
    }
    case "ajout-mat": formMatiere(null, id); break;
    case "modifier-mat": formMatiere(matiereDe(id), null); break;
    case "monter-mat": {
      const m = matiereDe(id);
      const memes = c.matieres.filter((x) => x.annee === m.annee);
      const i = memes.findIndex((x) => x.id === id);
      if (i > 0) { const a = c.matieres.indexOf(memes[i - 1]), b = c.matieres.indexOf(memes[i]); [c.matieres[a], c.matieres[b]] = [c.matieres[b], c.matieres[a]]; }
      publierCat(c, "Ordre des matières modifié");
      break;
    }
    case "suppr-mat": {
      const m = matiereDe(id);
      confirmer(`Supprimer ${m.nom} ?`, `Ses outils ne sont pas effacés : ils passent dans « Autres » de la même année et peuvent être replacés.`, "Supprimer", async () => {
        const d = copieCat();
        d.matieres = d.matieres.filter((x) => x.id !== id);
        for (const o of OUTILS) { const p = place(o); if (p.matiere?.id === id) d.outils[o.id] = { ...(d.outils[o.id] || {}), annee: p.annee, matiere: null, cache: p.cache }; }
        await publierCat(d, `${m.nom} supprimée`);
      });
      break;
    }
    case "nouvel-outil": formNouvelOutil(id, null); break;
    case "sauver": telechargerSauvegarde(); break;
    case "versions": historiqueVersions(); break;
    case "beta": ouvrirBeta(); break;
    case "restaurer": choisirFichier("application/json,.json").then((f) => f && restaurerSauvegarde(f)); break;
  }
}

/* ---------- Admin ▸ Site ▸ Sauvegarde de l'organisation ----------
   Fichier .json : années, matières, place des outils, contenus masqués ou restreints (site/catalogue). Ni comptes, ni calendrier, ni images de la médiathèque. */
const TYPE_SAUVEGARDE = "eopourlesnuls-organisation";
function telechargerSauvegarde() {
  const d = new Date(), a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ type: TYPE_SAUVEGARDE, le: d.toISOString(), organisation: copieCat() }, null, 2)], { type: "application/json" }));
  a.download = `organisation-${jourIso(d.getTime())}.json`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast("Organisation téléchargée");
}
/** Remplace l'organisation publiée par celle du fichier, après confirmation (contenu du fichier vérifié avant toute écriture). */
async function restaurerSauvegarde(f) {
  let x = null;
  try { x = JSON.parse(await f.text()); } catch {}
  const o = x && x.type === TYPE_SAUVEGARDE ? x.organisation : null, liste = (l) => Array.isArray(l) && l.every((e) => e && typeof e.id === "string" && typeof e.nom === "string");
  if (!o || !liste(o.annees) || !o.annees.length || !liste(o.matieres) || !o.outils || typeof o.outils !== "object" || Array.isArray(o.outils)) {
    ouvrirModal(`<h3>Fichier non reconnu</h3><p>Choisir un fichier .json obtenu avec « Télécharger l'organisation ». L'organisation actuelle n'a pas changé.</p>
      <div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>`);
    return;
  }
  const le = Date.parse(x.le);
  confirmer("Restaurer cette sauvegarde ?", `Sauvegarde${le ? " du " + dateCourte(le) : ""} : ${pluriel(o.annees.length, "année")}, ${pluriel(o.matieres.length, "matière")}. Elle remplace l'organisation actuelle pour tout le monde, accès restreints compris.`, "Restaurer",
    () => publierCat(o, "Organisation restaurée"));
}

/* ---------- Admin ▸ éditeur d'un outil créé ici (#edit-<id>) ---------- */
let brouillon = null; // { id, sale, titre, emoji, description, type, questions, blocs }

/** Lit des questions collées en texte. Format :
 *  Q: énoncé  (ou « 1. énoncé »)
 *  + bonne proposition   - mauvaise proposition   (ou « A) … » puis « Réponse : A, C »)
 *  E: explication
 */
function lireTexteQcm(txt) {
  const qs = [];
  let q = null;
  const nouvelle = (t) => { q = { q: t, choix: [], bonnes: [], explication: "", image: "" }; qs.push(q); };
  for (const brut of String(txt).split(/\r?\n/)) {
    const l = brut.trim();
    let m;
    if (!l) continue;
    if ((m = l.match(/^(?:Q(?:uestion)?\s*\d*\s*[:.)-]|\d+\s*[.)-])\s*(.+)$/i))) nouvelle(m[1]);
    else if (!q) nouvelle(l);
    else if ((m = l.match(/^(?:R(?:é|e)ponses?|R)\s*:\s*([A-H](?:[\s,;/et]+[A-H])*)\s*$/i))) q.bonnes = [...new Set(m[1].toUpperCase().match(/[A-H]/g).map((x) => "ABCDEFGH".indexOf(x)))].filter((k) => k < q.choix.length);
    else if ((m = l.match(/^(?:E|Expl(?:ication)?|Correction)\s*:\s*(.*)$/i))) q.explication = m[1];
    else if ((m = l.match(/^(?:\+|\*|✓|✔|\[x\])\s*(.+)$/i))) { q.bonnes.push(q.choix.length); q.choix.push(m[1]); }
    else if ((m = l.match(/^(?:-|–|•|\[ \])\s*(.+)$/))) q.choix.push(m[1]);
    else if ((m = l.match(/^[A-H]\s*[).:-]\s*(.+)$/))) q.choix.push(m[1]);
    else if (q.explication) q.explication += "\n" + l;
    else if (!q.choix.length) q.q += " " + l;
    else q.explication = l;
  }
  return qs.filter((x) => x.q && x.choix.length >= 2);
}

async function vueEditeur(id) {
  const r = rendu;
  vue.innerHTML = `<p class="vide-mini">Chargement…</p>`;
  if (!(await C.estAdmin())) { if (r === rendu) location.hash = "#accueil"; return; }
  const p = CAT.outils[id];
  if (!p || !p.perso) { vue.innerHTML = vide(ICONE.grille, "Outil introuvable", "Il a peut-être été supprimé (Admin ▸ Organisation)."); return; }
  if (!brouillon || brouillon.id !== id) {
    const d = (await C.contenu(id)) || {};
    if (r !== rendu) return;
    brouillon = { id, sale: false, titre: p.titre || "", emoji: p.emoji || "📝", description: p.description || "", type: p.type === "fiche" ? "fiche" : "qcm",
      questions: JSON.parse(JSON.stringify(d.questions || [])), blocs: JSON.parse(JSON.stringify(d.blocs || [])) };
  }
  dessinerEditeur();
}

function dessinerEditeur() {
  const b = brouillon;
  const p = CAT.outils[b.id] || {};
  const o = OUTILS.find((x) => x.id === b.id);
  const y = window.scrollY;
  const carteQ = (q, i) => `<div class="ed-carte" data-q="${i}">
      <div class="ed-carte-tete"><b>Question ${i + 1}</b>
        ${i ? `<button class="icon-btn adm-ico" type="button" data-ed="q-monter" aria-label="Monter la question ${i + 1}">${ICO.haut}</button>` : ""}
        <button class="icon-btn adm-ico danger" type="button" data-ed="q-suppr" aria-label="Supprimer la question ${i + 1}">${ICO.poubelle}</button></div>
      <textarea class="champ" data-f="q" rows="2" maxlength="1500" placeholder="Énoncé de la question" aria-label="Énoncé de la question">${esc(q.q)}</textarea>
      <div class="ed-choix">${q.choix.map((c, k) => `<div class="ed-choix-ligne">
        <button class="ed-bonne" type="button" data-ed="bonne" data-k="${k}" aria-pressed="${q.bonnes.includes(k)}" aria-label="Proposition ${"ABCDEFGH"[k]} juste ?" title="Juste / fausse">${"ABCDEFGH"[k]}</button>
        <input class="champ" data-f="choix" data-k="${k}" maxlength="500" value="${esc(c)}" placeholder="Proposition ${"ABCDEFGH"[k]}" aria-label="Proposition ${"ABCDEFGH"[k]}">
        <button class="icon-btn adm-ico" type="button" data-ed="choix-suppr" data-k="${k}" aria-label="Retirer la proposition ${"ABCDEFGH"[k]}">${ICONE.fermer}</button></div>`).join("")}
        ${q.choix.length < 8 ? `<button class="lien ed-ajout" type="button" data-ed="choix-ajout">+ Ajouter une proposition</button>` : ""}
      </div>
      <p class="sub ed-aide">Lettre en vert = proposition juste (un clic pour basculer).</p>
      <textarea class="champ" data-f="explication" rows="2" maxlength="3000" placeholder="Correction (facultatif) : pourquoi c'est juste" aria-label="Correction">${esc(q.explication)}</textarea>
      <div class="ed-image">${q.image ? `<img data-media="${esc(q.image)}" alt=""><button class="btn" type="button" data-ed="q-img-suppr">Retirer l'image</button>` : `<button class="btn" type="button" data-ed="q-img">${ICO.image} Ajouter une image (schéma)</button>`}</div>
    </div>`;
  const NOMS = { titre: "Titre", texte: "Texte", image: "Image / schéma" };
  const carteB = (x, i) => `<div class="ed-carte" data-b="${i}">
      <div class="ed-carte-tete"><b>${NOMS[x.t]}</b>
        ${i ? `<button class="icon-btn adm-ico" type="button" data-ed="b-monter" aria-label="Monter">${ICO.haut}</button>` : ""}
        <button class="icon-btn adm-ico danger" type="button" data-ed="b-suppr" aria-label="Supprimer ce bloc">${ICO.poubelle}</button></div>
      ${x.t === "titre" ? `<input class="champ" data-f="v" maxlength="200" value="${esc(x.v)}" placeholder="Titre de partie" aria-label="Titre de partie">`
      : x.t === "texte" ? `<textarea class="champ" data-f="v" rows="5" maxlength="6000" placeholder="Texte. **gras**, et une ligne qui commence par « - » fait une liste." aria-label="Texte du bloc">${esc(x.v)}</textarea>`
      : `<div class="ed-image">${x.v ? `<img data-media="${esc(x.v)}" alt="">` : ""}<button class="btn" type="button" data-ed="b-img">${ICO.image} ${x.v ? "Changer l'image" : "Choisir l'image"}</button></div>
        <input class="champ" data-f="legende" maxlength="300" value="${esc(x.legende)}" placeholder="Légende (facultatif)" aria-label="Légende de l'image">`}
    </div>`;
  vue.innerHTML = `<div class="profil-barre" style="margin: 0; padding: 0 8px 0 4px;">
      <a class="icon-btn" href="#admin" aria-label="Retour à l'admin">${ICONE.retour}</a><b>${b.type === "qcm" ? "Éditer le QCM" : "Éditer la fiche"}</b><span style="width: 44px;"></span></div>
    <div class="reglages editeur">
      <div class="groupe ed-meta">
        <div class="ed-meta-ligne"><input class="champ ed-emoji" data-m="emoji" maxlength="8" value="${esc(b.emoji)}" aria-label="Emoji">
          <input class="champ" data-m="titre" maxlength="60" value="${esc(b.titre)}" placeholder="Titre" aria-label="Titre"></div>
        <input class="champ" data-m="description" maxlength="140" value="${esc(b.description)}" placeholder="Description courte (facultatif)" aria-label="Description">
        <button class="ligne" type="button" role="switch" data-ed="visible" aria-checked="${!p.cache}"><span class="ligne-txt"><b>Visible par les membres</b><small>${p.cache ? "Caché pour l'instant : seul l'admin peut l'ouvrir" : "Affiché dans sa matière et dans la recherche"}</small></span><span class="interrupteur"></span></button>
      </div>
      ${b.type === "qcm" ? `
        <h2>${b.questions.length} question${b.questions.length > 1 ? "s" : ""}</h2>
        <div class="ed-liste">${b.questions.map(carteQ).join("")}</div>
        <div class="ed-ajouts">
          <button class="btn btn-primary" type="button" data-ed="q-ajout">${ICO.plus} Ajouter une question</button>
          <button class="btn" type="button" data-ed="import">Coller des questions en texte</button>
        </div>`
      : `<h2>${b.blocs.length} bloc${b.blocs.length > 1 ? "s" : ""}</h2>
        <div class="ed-liste">${b.blocs.map(carteB).join("")}</div>
        <div class="ed-ajouts">
          <button class="btn" type="button" data-ed="b-ajout" data-t="titre">${ICO.plus} Titre</button>
          <button class="btn" type="button" data-ed="b-ajout" data-t="texte">${ICO.plus} Texte</button>
          <button class="btn" type="button" data-ed="b-ajout" data-t="image">${ICO.image} Image / schéma</button>
        </div>`}
      <div class="ed-barre">
        <span class="sub" id="ed-etat">${b.sale ? "Modifications non enregistrées" : "Tout est enregistré"}</span>
        ${o ? `<a class="btn" href="${esc(o.fichier)}" target="_blank" rel="noopener">${ICO.oeil} Aperçu</a>` : ""}
        <button class="btn btn-primary" type="button" data-ed="enregistrer">Enregistrer</button>
      </div>
      <button class="lien danger ed-suppr" type="button" data-ed="supprimer">Supprimer cet outil</button>
    </div>`;
  window.scrollTo(0, y);
  const sale = () => { b.sale = true; const e = $("#ed-etat"); if (e) e.textContent = "Modifications non enregistrées"; };
  vue.querySelectorAll("[data-m]").forEach((el) => (el.oninput = () => { b[el.dataset.m] = el.value; sale(); }));
  vue.querySelectorAll("[data-q] [data-f]").forEach((el) => (el.oninput = () => {
    const q = b.questions[+el.closest("[data-q]").dataset.q];
    if (el.dataset.f === "choix") q.choix[+el.dataset.k] = el.value; else q[el.dataset.f] = el.value;
    sale();
  }));
  vue.querySelectorAll("[data-b] [data-f]").forEach((el) => (el.oninput = () => { b.blocs[+el.closest("[data-b]").dataset.b][el.dataset.f] = el.value; sale(); }));
  vue.querySelectorAll("[data-ed]").forEach((el) => (el.onclick = () => actionEditeur(el)));
}

async function actionEditeur(el) {
  const b = brouillon;
  const qi = el.closest("[data-q]") ? +el.closest("[data-q]").dataset.q : -1;
  const bi = el.closest("[data-b]") ? +el.closest("[data-b]").dataset.b : -1;
  const q = b.questions[qi], k = +el.dataset.k;
  const redessiner = () => { b.sale = true; dessinerEditeur(); };
  switch (el.dataset.ed) {
    case "q-ajout": b.questions.push({ q: "", choix: ["", "", "", ""], bonnes: [], explication: "", image: "" }); redessiner();
      requestAnimationFrame(() => vue.querySelector(`[data-q="${b.questions.length - 1}"] textarea`)?.focus()); break;
    case "q-suppr": confirmer(`Supprimer la question ${qi + 1} ?`, q.q || "Question vide", "Supprimer", () => { b.questions.splice(qi, 1); redessiner(); }); break;
    case "q-monter": monter(b.questions, qi); redessiner(); break;
    case "bonne": q.bonnes = q.bonnes.includes(k) ? q.bonnes.filter((x) => x !== k) : [...q.bonnes, k].sort(); redessiner(); break;
    case "choix-ajout": q.choix.push(""); redessiner(); break;
    case "choix-suppr": q.choix.splice(k, 1); q.bonnes = q.bonnes.filter((x) => x !== k).map((x) => (x > k ? x - 1 : x)); redessiner(); break;
    case "q-img": { const id = await televerserImage(1400, `${b.id} q${qi + 1}`); if (id) { q.image = id; redessiner(); } break; }
    case "q-img-suppr": q.image = ""; redessiner(); break;
    case "import": formImport(); break;
    case "b-ajout": {
      if (el.dataset.t === "image") { const id = await televerserImage(1800, b.id); if (!id) return; b.blocs.push({ t: "image", v: id, legende: "" }); }
      else b.blocs.push({ t: el.dataset.t, v: "", legende: "" });
      redessiner();
      break;
    }
    case "b-suppr": b.blocs.splice(bi, 1); redessiner(); break;
    case "b-monter": monter(b.blocs, bi); redessiner(); break;
    case "b-img": { const id = await televerserImage(1800, b.id); if (id) { b.blocs[bi].v = id; redessiner(); } break; }
    case "visible": {
      const c = copieCat();
      c.outils[b.id] = { ...c.outils[b.id], cache: !c.outils[b.id].cache };
      try { appliquerCatalogue(await C.enregistrerCatalogue(c)); toast(c.outils[b.id].cache ? "Outil caché" : "Outil visible"); } catch (e) { toast(C.messageErreur(e)); }
      dessinerEditeur();
      break;
    }
    case "enregistrer": enregistrerBrouillon(); break;
    case "supprimer": supprimerOutilPerso(OUTILS.find((x) => x.id === b.id) || { id: b.id, titre: b.titre }); break;
  }
}

function formImport() {
  ouvrirModal(`<h3>Coller des questions</h3>
    <p class="sub">Une question par paragraphe. Les questions lues sont ajoutées à la suite.</p>
    <pre class="ed-exemple">Q: Le coude comporte combien d'articulations ?
- 1
- 2
+ 3
E: huméro-ulnaire, huméro-radiale, radio-ulnaire sup.

1. Autre question
A) proposition
B) proposition
Réponse : B</pre>
    <textarea class="champ" id="imp-txt" rows="10" placeholder="Coller les questions ici" aria-label="Questions à importer"></textarea>
    <p class="sub" id="imp-lu"></p>
    <div class="modal-btns">
      <button class="btn btn-primary" type="button" data-ok disabled>Ajouter</button>
      <button class="btn" type="button" data-fermer>Annuler</button>
    </div>`, (m) => {
    const t = $("#imp-txt", m), ok = $("[data-ok]", m);
    t.oninput = () => {
      const qs = lireTexteQcm(t.value);
      const sans = qs.filter((q) => !q.bonnes.length).length;
      $("#imp-lu", m).textContent = qs.length ? `${qs.length} question(s) lue(s)${sans ? ` · ${sans} sans bonne réponse (à cocher ensuite)` : ""}` : "Aucune question reconnue pour l'instant.";
      ok.disabled = !qs.length;
    };
    ok.onclick = () => {
      brouillon.questions.push(...lireTexteQcm(t.value));
      brouillon.sale = true;
      fermerModal();
      dessinerEditeur();
      toast("Questions ajoutées : vérifiez-les, puis enregistrez");
    };
  });
}

async function enregistrerBrouillon() {
  const b = brouillon;
  if (!b.titre.trim()) return toast("Ajoutez un titre à l'outil");
  const questions = [];
  for (const [i, q] of b.questions.entries()) {
    const garde = q.choix.map((c, k) => ({ c: c.trim(), bonne: q.bonnes.includes(k) })).filter((x) => x.c);
    if (!q.q.trim() && !garde.length) continue; // question vide : ignorée
    if (!q.q.trim()) return toast(`Question ${i + 1} : énoncé manquant`);
    if (garde.length < 2) return toast(`Question ${i + 1} : il faut au moins 2 propositions`);
    if (!garde.some((x) => x.bonne)) return toast(`Question ${i + 1} : au moins une proposition doit être juste`);
    questions.push({ q: q.q.trim(), choix: garde.map((x) => x.c), bonnes: garde.flatMap((x, k) => (x.bonne ? [k] : [])), explication: q.explication.trim(), image: q.image || "" });
  }
  const blocs = b.blocs.filter((x) => (x.v || "").trim());
  try {
    await C.enregistrerContenu(b.id, { type: b.type, titre: b.titre.trim(), questions, blocs });
    const c = copieCat();
    c.outils[b.id] = { ...c.outils[b.id], titre: b.titre.trim(), emoji: b.emoji.trim() || "📝", description: b.description.trim(), type: b.type };
    appliquerCatalogue(await C.enregistrerCatalogue(c));
    b.questions = JSON.parse(JSON.stringify(questions));
    b.blocs = JSON.parse(JSON.stringify(blocs));
    b.sale = false;
    toast("Enregistré, visible immédiatement" + (c.outils[b.id].cache ? " (une fois l'outil rendu visible)" : ""));
    dessinerEditeur();
  } catch (e) {
    toast(C.messageErreur(e) || "Enregistrement impossible");
  }
}

/** Admin : ajouter (id null, base = valeurs de départ) ou modifier un événement. */
function formEvenement(id, base = {}) {
  const e = id ? C.calendrierLocal(calId())[id] : null;
  if (id && !e) return;
  const v = { type: "cours", date: C.jourCle(), debut: "", fin: "", matiere: "", prof: "", salle: "", titre: "", note: "", etat: "", ...(e || {}), ...base };
  const mats = [...new Map(CAT.matieres.map((x) => [x.nom, x])).values()];
  ouvrirModal(`<h3>${id ? "Modifier l'événement" : "Nouvel événement"}</h3>
    <form class="cal-form" novalidate>
      <div class="segmente cal-types" role="group" aria-label="Type">${Object.entries(TYPES_EV).map(([k, t]) => `<button type="button" data-type="${k}" aria-pressed="${v.type === k}">${esc(t.court || t.nom)}</button>`).join("")}</div>
      <label class="champ-lab">Matière<input class="champ" name="matiere" list="cal-matieres" maxlength="80" autocomplete="off" value="${esc(v.matiere)}"></label>
      <datalist id="cal-matieres">${mats.map((x) => `<option value="${esc(x.nom)}">${esc(x.complet || "")}</option>`).join("")}</datalist>
      <label class="champ-lab"><span>Intitulé <small>facultatif</small></span><input class="champ" name="titre" maxlength="80" placeholder="Ex. : rattrapage, examen pratique" value="${esc(v.titre)}"></label>
      <div class="cal-form-ligne trois"><label class="champ-lab">Date<input class="champ" type="date" name="date" required value="${esc(v.date)}"></label>
        <label class="champ-lab">Début<input class="champ" type="time" name="debut" value="${esc(v.debut)}"></label>
        <label class="champ-lab">Fin<input class="champ" type="time" name="fin" value="${esc(v.fin)}"></label></div>
      <div class="cal-form-ligne"><label class="champ-lab">Professeur<input class="champ" name="prof" maxlength="60" value="${esc(v.prof)}"></label>
        <label class="champ-lab">Salle<input class="champ" name="salle" maxlength="40" value="${esc(v.salle)}"></label></div>
      <label class="champ-lab"><span>Note <small>facultatif</small></span><textarea class="champ" name="note" rows="2" maxlength="300">${esc(v.note)}</textarea></label>
      <label class="champ-lab">Statut<select class="champ" name="etat">${[["", "Normal"], ["modifie", "Modifié (salle, horaire, enseignant)"], ["annule", "Annulé"]].map(([k, t]) => `<option value="${k}"${(v.etat || "") === k ? " selected" : ""}>${t}</option>`).join("")}</select></label>
      ${id ? "" : `<div class="cal-form-ligne rep"><label class="champ-lab">Répéter<select class="champ" name="rep"><option value="0">Une seule fois</option><option value="7">Chaque semaine</option><option value="14">Toutes les deux semaines</option></select></label>
        <label class="champ-lab" data-jusqua hidden>Jusqu'au<input class="champ" type="date" name="jusqua"></label></div>`}
      ${e?.serie ? `<label class="cal-coche"><input type="checkbox" name="suite" checked><span>Appliquer aussi aux événements suivants de la série (sauf la date)</span></label>` : ""}
      <p class="erreur" role="alert" hidden></p>
      <div class="modal-btns"><button class="btn btn-primary" type="submit">Enregistrer</button><button class="btn" type="button" data-fermer>Annuler</button></div>
    </form>`, (m) => {
    m.classList.add("modal-cal");
    const f = $("form", m), err = $(".erreur", f);
    let type = v.type;
    m.querySelectorAll("[data-type]").forEach((b) => (b.onclick = () => { type = b.dataset.type; m.querySelectorAll("[data-type]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }));
    if (f.rep) f.rep.onchange = () => { $("[data-jusqua]", f).hidden = f.rep.value === "0"; };
    f.matiere.onchange = () => { const x = mats.find((y) => y.nom === f.matiere.value.trim()); if (x?.prof && !f.prof.value.trim()) f.prof.value = x.prof; };
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const val = (n) => f[n].value.trim();
      const d = { type, date: val("date"), debut: val("debut"), fin: val("fin"), matiere: val("matiere"), prof: val("prof"), salle: val("salle"), titre: val("titre"), note: val("note"), etat: f.etat.value, annee: "" };
      const pas = Number(f.rep?.value || 0), jusqua = f.jusqua?.value || "";
      const faute = !/^\d{4}-\d{2}-\d{2}$/.test(d.date) ? "Date manquante."
        : !d.matiere && !d.titre ? "Indiquer une matière ou un intitulé."
        : d.fin && !d.debut ? "Indiquer aussi l'heure de début."
        : d.debut && d.fin && d.fin <= d.debut ? "L'heure de fin doit suivre l'heure de début."
        : pas && !(jusqua > d.date) ? "Date de fin de la répétition manquante ou antérieure à la date."
        : pas && (dateDe(jusqua) - dateDe(d.date)) / 864e5 / pas >= 80 ? "80 répétitions au plus." : "";
      if (faute) { err.textContent = faute; err.hidden = false; return; }
      const maj = {};
      if (id) {
        maj[id] = { ...d, serie: e.serie || "" };
        if (e.serie && f.suite?.checked) for (const [k, x] of Object.entries(C.calendrierLocal(calId()))) if (k !== id && x.serie === e.serie && x.date > e.date) maj[k] = { ...d, date: x.date, serie: x.serie, etat: x.etat || "" };
      } else {
        const serie = pas ? C.nouvelIdEvenement() : "";
        for (let j = d.date; ; j = decaler(j, pas)) { maj[C.nouvelIdEvenement()] = { ...d, date: j, serie }; if (!pas || decaler(j, pas) > jusqua) break; }
      }
      const b = $("[type=submit]", f);
      b.disabled = true;
      try {
        await C.enregistrerEvenements(maj, calId());
        const n = Object.keys(maj).length;
        fermerModal();
        toast(n > 1 ? `${n} événements enregistrés` : "Événement enregistré");
        CAL.ref = CAL.choisi = d.date;
        if (vue.querySelector(".cal-page")) dessinerCalendrier();
      } catch (x) { err.textContent = C.messageErreur(x) || "Enregistrement impossible."; err.hidden = false; b.disabled = false; }
    };
  });
}

/* ---------- Admin : import d'un emploi du temps (.ics, export HyperPlanning) ----------
   Lecture du fichier : lireIcs (calendrier-ics.js, testée par tests/ics.test.mjs).
   Identifiant stable par cours (« hp » + numéro HyperPlanning) : réimporter le même fichier met à jour au lieu de doubler ;
   « Remplacer » efface aussi, sur la période, les autres événements (saisis à la main, ou cours retirés de l'emploi du temps). */

function formImportCal() {
  let fichier = [];
  ouvrirModal(`<h3>Importer un emploi du temps</h3>
    <form class="cal-form" novalidate>
      <p class="cal-import-aide">Fichier .ics exporté depuis l'emploi du temps de l'école (HyperPlanning : Exporter ▸ iCal). Matière, professeur, salle et mémo sont repris ; « CC » dans le mémo = contrôle continu, « Partiel » ou « Examen » = partiel.</p>
      <label class="champ-lab">Fichier<input class="champ" type="file" name="fichier" accept=".ics,text/calendar"></label>
      <div class="cal-form-ligne"><label class="champ-lab">Du<input class="champ" type="date" name="du" value="${lundiDe(C.jourCle())}"></label>
        <label class="champ-lab">Au<input class="champ" type="date" name="au"></label></div>
      <label class="cal-coche"><input type="checkbox" name="vac" checked><span>Inclure les vacances</span></label>
      <label class="cal-coche"><input type="checkbox" name="rempl" checked><span>Remplacer les événements déjà présents sur la période</span></label>
      <div class="cal-import-bilan" aria-live="polite"></div>
      <p class="erreur" role="alert" hidden></p>
      <div class="modal-btns"><button class="btn btn-primary" type="submit" disabled>Importer</button><button class="btn" type="button" data-fermer>Annuler</button></div>
    </form>`, (m) => {
    m.classList.add("modal-cal");
    const f = $("form", m), err = $(".erreur", f), bilan = $(".cal-import-bilan", f), b = $("[type=submit]", f);
    const calcul = () => {
      const du = f.du.value, au = f.au.value || "9999-12-31";
      const garder = fichier.filter(([, e]) => e.date >= du && e.date <= au && (f.vac.checked || e.titre !== "Vacances"));
      const nouveaux = new Set(garder.map(([k]) => k)), tous = C.calendrierLocal(calId());
      const retirer = f.rempl.checked ? Object.keys(tous).filter((k) => !nouveaux.has(k) && tous[k].date >= du && tous[k].date <= au) : [];
      return { garder, retirer, maj: garder.filter(([k]) => tous[k]).length };
    };
    const majBilan = () => {
      err.hidden = true;
      if (!fichier.length) { bilan.innerHTML = ""; b.disabled = true; return; }
      const { garder, retirer, maj } = calcul();
      const n = (t) => garder.filter(([, e]) => e.type === t).length;
      const examens = garder.filter(([, e]) => typeEv(e).examen);
      bilan.innerHTML = `<p><b>${pluriel(garder.length, "événement")}</b> : ${n("cours")} cours, ${n("td")} TD, ${n("cc")} CC, ${n("partiel")} examen${n("partiel") > 1 ? "s" : ""}, ${n("autre")} autre${n("autre") > 1 ? "s" : ""}${maj ? ` (dont ${maj} déjà présent${maj > 1 ? "s" : ""}, mis à jour)` : ""}.${retirer.length ? ` ${pluriel(retirer.length, "événement")} retiré${retirer.length > 1 ? "s" : ""} de la période.` : ""}</p>
        ${examens.length ? `<ul class="cal-import-cc">${examens.map(([, e]) => `<li><span class="cal-badge">${esc(typeEv(e).nom)}</span>${esc(fmtDate(e.date, { weekday: "short", day: "numeric", month: "short" }))} · ${esc(nomEv(e))}</li>`).join("")}</ul>` : ""}`;
      b.disabled = !garder.length && !retirer.length;
      b.textContent = garder.length ? `Importer ${pluriel(garder.length, "événement")}` : "Appliquer";
    };
    f.fichier.onchange = async () => {
      const fi = f.fichier.files[0];
      fichier = [];
      if (fi) {
        b.disabled = true;
        try {
          const [{ lireIcs }, texte] = await Promise.all([import("./calendrier-ics.js?v=96722e61"), fi.text()]);
          if (f.fichier.files[0] !== fi) return;
          fichier = lireIcs(texte);
        } catch {
          if (f.fichier.files[0] !== fi) return;
          err.textContent = "Lecture impossible. Vérifiez la connexion et le fichier, puis réessayez.";
          err.hidden = false; bilan.innerHTML = ""; return;
        }
        if (!fichier.length) { err.textContent = "Aucun événement lisible dans ce fichier."; err.hidden = false; bilan.innerHTML = ""; b.disabled = true; return; }
        if (!f.au.value) f.au.value = fichier[fichier.length - 1][1].date;
      }
      majBilan();
    };
    [f.du, f.au, f.vac, f.rempl].forEach((x) => (x.onchange = majBilan));
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      if (f.au.value && f.du.value && f.au.value < f.du.value) { err.textContent = "La fin de la période précède son début."; err.hidden = false; return; }
      const { garder, retirer } = calcul();
      const maj = { ...Object.fromEntries(retirer.map((k) => [k, null])), ...Object.fromEntries(garder) };
      b.disabled = true;
      try {
        const ids = Object.keys(maj);
        for (let i = 0; i < ids.length; i += 400) await C.enregistrerEvenements(Object.fromEntries(ids.slice(i, i + 400).map((k) => [k, maj[k]])), calId());
        fermerModal();
        toast(`${pluriel(garder.length, "événement")} importé${garder.length > 1 ? "s" : ""}`);
        if (garder.length) CAL.ref = CAL.choisi = garder[0][1].date;
        if (vue.querySelector(".cal-page")) dessinerCalendrier();
      } catch (x) { err.textContent = C.messageErreur(x) || "Import impossible."; err.hidden = false; b.disabled = false; }
    };
  });
}

/* ---------- Admin : plusieurs calendriers ----------
   Calendrier par défaut (GROUPE_CAL, site/calendrier) pour tout le monde ; calendriers supplémentaires (compte.js : calendriers/{id})
   suivis par les comptes choisis (comptes/{uid}.calendrier). L'admin choisit celui qu'il affiche et modifie : gardé dans son compte (users/{uid}.cal, C.calendrierAdmin), donc le même sur tous ses appareils. */
function choisirCalAdmin(id) {
  CAL.cal = id || "";
  try { localStorage.setItem("calendrier-admin", CAL.cal); } catch {}
  C.choisirMonCalendrier(CAL.cal).catch(() => {}); // même calendrier sur l'ordinateur et le téléphone
  fermerModal();
  if (vue.querySelector(".cal-page")) vueAccueil();
}
async function gererCalendriers() {
  ouvrirModal(`<h3>Calendriers</h3><p class="cal-import-aide">Chargement…</p>`, (m) => m.classList.add("modal-cal"));
  let liste, d;
  try { [liste, d] = await Promise.all([C.listeCalendriers(), C.comptesAdmin()]); }
  catch (x) { return ouvrirModal(`<h3>Calendriers</h3><p class="erreur">${esc(C.messageErreur(x) || "Lecture impossible.")}</p><div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>`); }
  if (CAL.cal && !liste.some((x) => x.id === CAL.cal)) CAL.cal = "";
  const suivis = {}; // calendrier suivi par chaque compte (choix du membre ou attribution, le plus récent)
  for (const uid of new Set([...d.membres.map((x) => x.uid), ...Object.keys(d.comptes)])) suivis[uid] = C.calendrierDuMembre(d.membres.find((x) => x.uid === uid), d.comptes[uid]);
  const nbComptes = (id) => Object.values(suivis).filter((c) => c === id).length;
  const carte = (id, nom, sous) => `<div class="cal-cal${id === CAL.cal ? " actif" : ""}">
      <div class="cal-cal-txt"><b>${esc(nom)}</b><small>${esc(sous)}</small></div>
      <div class="cal-cal-btns">${id === CAL.cal ? `<span class="cal-badge doux">Affiché</span>` : `<button class="btn btn-sm" type="button" data-voir="${id}">Afficher</button>`}
        ${id ? `<button class="btn btn-sm" type="button" data-comptes="${id}">Comptes</button><button class="btn btn-sm" type="button" data-renommer="${id}">Renommer</button><button class="btn btn-sm btn-danger" type="button" data-suppr-cal="${id}" aria-label="Supprimer ${esc(nom)}">${ICONES.poubelle}</button>` : ""}</div></div>`;
  ouvrirModal(`<h3>Calendriers</h3>
    <p class="cal-import-aide">Chaque compte voit un seul calendrier. Les membres choisissent le leur à la connexion (dès qu'il existe plus d'un calendrier), puis dans Réglages ; « Comptes » permet de corriger. Le choix le plus récent l'emporte. L'ajout d'événements et l'import s'appliquent au calendrier affiché.</p>
    <div class="cal-cals">
      ${carte("", GROUPE_CAL, `Par défaut · ${pluriel(Object.keys(C.calendrierLocal("")).length, "événement")} · ${pluriel(nbComptes(""), "compte")}`)}
      ${liste.map((x) => carte(x.id, x.nom, `${pluriel(x.n, "événement")} · ${pluriel(nbComptes(x.id), "compte")}`)).join("")}
    </div>
    <form class="cal-cal-nouveau" novalidate><label class="champ-lab">Nouveau calendrier<input class="champ" name="nom" maxlength="40" placeholder="Ex. : P2A, rattrapage, Erasmus" required></label>
      <button class="btn btn-primary" type="submit">${ICO_PLUS}Créer</button></form>
    <p class="erreur" role="alert" hidden></p>
    <div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>`, (m) => {
    m.classList.add("modal-cal");
    const err = $(".erreur", m), faute = (x) => { err.textContent = C.messageErreur(x) || "Enregistrement impossible."; err.hidden = false; };
    m.querySelectorAll("[data-voir]").forEach((b) => (b.onclick = () => choisirCalAdmin(b.dataset.voir)));
    m.querySelectorAll("[data-comptes]").forEach((b) => (b.onclick = () => comptesCalendrier(b.dataset.comptes, d)));
    m.querySelectorAll("[data-renommer]").forEach((b) => (b.onclick = () => {
      const x = liste.find((y) => y.id === b.dataset.renommer);
      ouvrirModal(`<h3>Renommer le calendrier</h3><form novalidate><input class="champ" name="nom" maxlength="40" value="${esc(x.nom)}" aria-label="Nom">
        <p class="erreur" role="alert" hidden></p>
        <div class="modal-btns"><button class="btn btn-primary" type="submit">Enregistrer</button><button class="btn" type="button" data-fermer>Annuler</button></div></form>`, (m2) => {
        const f = $("form", m2);
        f.onsubmit = async (ev) => {
          ev.preventDefault();
          try { await C.nommerCalendrier(f.nom.value, x.id); toast("Calendrier renommé"); if (vue.querySelector(".cal-page")) dessinerCalendrier(); gererCalendriers(); }
          catch (e) { const e2 = $(".erreur", f); e2.textContent = C.messageErreur(e) || "Nom manquant."; e2.hidden = false; }
        };
      });
    }));
    m.querySelectorAll("[data-suppr-cal]").forEach((b) => (b.onclick = () => {
      const x = liste.find((y) => y.id === b.dataset.supprCal);
      confirmer(`Supprimer « ${x.nom} » ?`, `${pluriel(x.n, "événement")} effacé${x.n > 1 ? "s" : ""} ; ${pluriel(nbComptes(x.id), "compte")} repasse${nbComptes(x.id) > 1 ? "nt" : ""} sur le calendrier ${GROUPE_CAL}.`, "Supprimer", async () => {
        try { await C.supprimerCalendrier(x.id); toast("Calendrier supprimé"); if (CAL.cal === x.id) choisirCalAdmin(""); }
        catch (e) { toast(C.messageErreur(e) || "Suppression impossible"); }
      });
    }));
    const f = $(".cal-cal-nouveau", m);
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      if (!f.nom.value.trim()) { err.textContent = "Indiquer un nom."; err.hidden = false; return; }
      $("[type=submit]", f).disabled = true;
      try { const id = await C.nommerCalendrier(f.nom.value); toast("Calendrier créé"); choisirCalAdmin(id); }
      catch (x) { faute(x); $("[type=submit]", f).disabled = false; }
    };
  });
}
/** Admin : comptes qui suivent un calendrier supplémentaire (cases à cocher, recherche). */
function comptesCalendrier(id, d) {
  const moi = C.utilisateur(), uids = new Set([...d.membres.map((x) => x.uid), ...Object.keys(d.comptes)]);
  const lignes = [...uids].filter((u) => !moi || u !== moi.uid).map((uid) => {
    const m = d.membres.find((x) => x.uid === uid) || {}, c = d.comptes[uid] || null;
    return { uid, nom: m.nom || (c && c.nom) || "Sans nom", email: (c && c.email) || m.email || "", compte: c, membre: m, suit: C.calendrierDuMembre(m, c) };
  }).filter((l) => !aLaCorbeille(l)).sort((a, b) => ((b.suit === id) - (a.suit === id)) || a.nom.localeCompare(b.nom, "fr"));
  const coche = new Set(lignes.filter((l) => l.suit === id).map((l) => l.uid));
  const ailleurs = (l) => (l.suit !== id ? nomCal(l.suit) : "");
  ouvrirModal(`<h3>Comptes · ${esc(nomCal(id))}</h3>
    <p class="cal-import-aide">Les comptes cochés voient ce calendrier ; décocher remet le calendrier ${esc(GROUPE_CAL)}. Un membre peut ensuite en changer dans Réglages.</p>
    <input class="champ" type="search" data-q placeholder="Rechercher un nom ou un e-mail" aria-label="Rechercher">
    <div class="cal-comptes"></div>
    <p class="erreur" role="alert" hidden></p>
    <div class="modal-btns"><button class="btn btn-primary" type="button" data-ok>Enregistrer</button><button class="btn" type="button" data-retour>Retour</button></div>`, (m) => {
    m.classList.add("modal-cal");
    const liste = $(".cal-comptes", m), err = $(".erreur", m);
    const dessiner = () => {
      const q = sansAccents($("[data-q]", m).value.trim());
      const vus = lignes.filter((l) => !q || sansAccents(l.nom + " " + l.email).includes(q));
      liste.innerHTML = vus.map((l) => `<label class="cal-coche"><input type="checkbox" data-uid="${esc(l.uid)}"${coche.has(l.uid) ? " checked" : ""}><span><b>${esc(l.nom)}</b><small>${esc(l.email || "")}${ailleurs(l) ? " · suit " + esc(ailleurs(l)) : ""}</small></span></label>`).join("") || `<p class="cal-rien">Aucun compte ne correspond.</p>`;
      liste.querySelectorAll("[data-uid]").forEach((x) => (x.onchange = () => { if (x.checked) coche.add(x.dataset.uid); else coche.delete(x.dataset.uid); }));
    };
    $("[data-q]", m).oninput = dessiner;
    dessiner();
    $("[data-retour]", m).onclick = gererCalendriers;
    $("[data-ok]", m).onclick = async (ev) => {
      const b = ev.currentTarget;
      b.disabled = true;
      let n = 0;
      try {
        for (const l of lignes) {
          const avant = l.suit === id, apres = coche.has(l.uid);
          if (avant === apres) continue;
          await C.definirCalendrierCompte(l, apres ? id : "");
          n++;
          d.comptes[l.uid] = l.compte;
        }
        toast(n ? `${pluriel(n, "compte")} mis à jour` : "Aucun changement");
        gererCalendriers();
      } catch (x) { err.textContent = C.messageErreur(x) || "Enregistrement impossible."; err.hidden = false; b.disabled = false; }
    };
  });
}

/** Admin : supprimer un événement (ou, dans une série, celui-ci et les suivants). */
function supprimerEvenement(id) {
  const tous = C.calendrierLocal(calId()), e = tous[id];
  if (!e) return;
  const effacer = async (ids) => {
    try { await C.enregistrerEvenements(Object.fromEntries(ids.map((k) => [k, null])), calId()); toast(ids.length > 1 ? `${ids.length} événements supprimés` : "Événement supprimé"); }
    catch (x) { toast(C.messageErreur(x) || "Suppression impossible"); }
    if (vue.querySelector(".cal-page")) dessinerCalendrier();
  };
  const suite = e.serie ? Object.keys(tous).filter((k) => tous[k].serie === e.serie && tous[k].date >= e.date) : [id];
  const quoi = `${nomEv(e)}, ${dateLongue(e.date)}`;
  if (suite.length < 2) return confirmer("Supprimer l'événement ?", `${quoi}. Il disparaît du calendrier de tout le monde.`, "Supprimer", () => effacer([id]));
  ouvrirModal(`<h3>Supprimer l'événement ?</h3><p>${esc(quoi)}. Cet événement fait partie d'une série.</p>
    <div class="modal-btns"><button class="btn btn-danger" type="button" data-un>Supprimer celui-ci</button>
      <button class="btn btn-danger" type="button" data-suite>Supprimer celui-ci et les ${suite.length - 1} suivants</button>
      <button class="btn" type="button" data-fermer>Annuler</button></div>`, (m) => {
    $("[data-un]", m).onclick = () => { fermerModal(); effacer([id]); };
    $("[data-suite]", m).onclick = () => { fermerModal(); effacer(suite); };
  });
}

/** Admin : maintenance du site, pour tout le monde et/ou pour certaines personnes. */
async function formMaintenance() {
  let d;
  try { d = await C.lireMaintenance(); } catch (e) { toast(C.messageErreur(e) || "Lecture impossible"); return; }
  const pers = champPersonnes(C.CIBLE_SITE, [["", "Par défaut"], ["ouvert", "Ouvert"], ["maint", "En maintenance"]]);
  let image = d.image;
  ouvrirModal(`<h3>Maintenance du site</h3>
    <form id="f-maint" class="adm-form" novalidate>
      <button class="ligne" type="button" role="switch" id="fm-actif" aria-checked="${d.actif}"><span class="ligne-txt"><b>Fermer pour tout le monde</b><small>Entrent seulement : l'admin, les personnes « Ouvert » ci-dessous et le mot de passe</small></span><span class="interrupteur"></span></button>
      <div id="fm-mdp-zone"${d.actif ? "" : " hidden"}><label class="champ-lab" for="fm-mdp">Mot de passe</label>
      <input class="champ" id="fm-mdp" type="text" maxlength="64" autocomplete="off" placeholder="${d.aMdp ? "Laisser vide pour garder l'actuel" : "6 caractères au minimum"}"></div>
      ${pers.html}
      <label class="champ-lab" for="fm-msg">Message affiché</label>
      <textarea class="champ" id="fm-msg" rows="3" maxlength="400" placeholder="Le site est momentanément fermé."></textarea>
      <span class="champ-lab">Image affichée</span>
      <div class="maint-choix" id="fm-img"></div>
      <p class="erreur" id="fm-err" role="alert" hidden></p>
      <div class="modal-btns"><button class="btn btn-primary" type="submit">Enregistrer</button><button class="btn" type="button" data-fermer>Annuler</button></div>
    </form>`, (m) => {
    $("#fm-msg", m).value = d.message;
    const err = (t) => { const p = $("#fm-err", m); p.textContent = t || ""; p.hidden = !t; };
    const actif = $("#fm-actif", m), estActif = () => actif.getAttribute("aria-checked") === "true";
    actif.onclick = () => { actif.setAttribute("aria-checked", String(!estActif())); $("#fm-mdp-zone", m).hidden = !estActif(); };
    const dessiner = () => {
      const z = $("#fm-img", m);
      z.innerHTML = `${image ? `<img class="maint-img" src="${esc(image)}" alt="">` : C.DESSIN_MAINTENANCE}
        <div class="maint-choix-btns"><button class="btn" type="button" data-img>${image ? "Changer l'image" : "Choisir une image"}</button>${image ? `<button class="btn" type="button" data-sans>Remettre le dessin</button>` : ""}</div>`;
      $("[data-img]", z).onclick = async () => { const f = await choisirFichier(); if (!f) return; try { image = await C.imagePourMaintenance(f); err(""); dessiner(); } catch (e) { err(C.messageErreur(e)); } };
      $("[data-sans]", z)?.addEventListener("click", () => { image = ""; dessiner(); });
    };
    dessiner();
    pers.brancher(m);
    $("#f-maint", m).onsubmit = async (e) => {
      e.preventDefault();
      err("");
      const on = estActif(), mdp = on ? $("#fm-mdp", m).value.trim() : "", b = $('button[type="submit"]', m);
      if (on && mdp && mdp.length < 6) return err("6 caractères au minimum.");
      if (on && !mdp && !d.aMdp) return err("Choisissez un mot de passe.");
      b.disabled = true;
      try {
        await pers.enregistrer();
        await C.definirMaintenance({ actif: on, message: $("#fm-msg", m).value.trim(), mdp, image });
        fermerModal();
        toast(on && !d.actif ? "Maintenance activée" : !on && d.actif ? "Maintenance arrêtée" : "Maintenance enregistrée");
      } catch (x) { b.disabled = false; return err(C.messageErreur(x) || "Enregistrement impossible"); }
      if (location.hash === "#admin") rafraichirAdmin(); else route();
    };
  });
}

/** Choix par personne (Accès d'un contenu, Maintenance) : un réglage par compte pour une cible, choisi dans options [[valeur, libellé]].
 *  Renvoie { html, brancher(m, surChange), enregistrer(), lire(uid), lignes(), nb(valeur), charger() }. */
function champPersonnes(cible, options) {
  let lignes = null, choix = {}, surChange = () => {}, racine = null;
  const valeur = (l) => (l.uid in choix ? choix[l.uid] : C.etatCompte(l.compte, cible));
  const charger = async () => {
    if (lignes) return lignes;
    const d = await C.comptesAdmin(), moi = C.utilisateur(), uids = new Set([...d.membres.map((x) => x.uid), ...Object.keys(d.comptes)]);
    lignes = [...uids].filter((u) => (!moi || u !== moi.uid) && (d.mode !== "invitation" || d.comptes[u])).map((uid) => { // « en attente » : à valider d'abord dans Comptes
      const m = d.membres.find((x) => x.uid === uid) || {}, c = d.comptes[uid] || null;
      return { uid, nom: m.nom || (c && c.nom) || "Sans nom", email: (c && c.email) || m.email || "", compte: c };
    }).sort((a, b) => (valeur(b) ? 1 : 0) - (valeur(a) ? 1 : 0) || a.nom.localeCompare(b.nom, "fr"));
    return lignes;
  };
  const resume = () => {
    const n = options.filter(([v]) => v).map(([v, t]) => [t, lignes.filter((l) => valeur(l) === v).length]).filter(([, k]) => k).map(([t, k]) => `${t.toLowerCase()} : ${k}`);
    return n.length ? "Réglage propre · " + n.join(", ") : "Aucun réglage propre à une personne.";
  };
  const dessiner = () => {
    const q = sansAccents($("[data-pers-q]", racine).value.trim()), vus = lignes.filter((l) => !q || sansAccents(l.nom + " " + l.email).includes(q));
    $("[data-pers-l]", racine).innerHTML = vus.map((l) => `<label class="pers-ligne"><span>${esc(l.nom)}<small>${esc(l.email || "e-mail inconnu")}</small></span><select class="champ" data-uid="${esc(l.uid)}"${valeur(l) ? " data-propre" : ""}>${options.map(([v, t]) => `<option value="${v}"${v === valeur(l) ? " selected" : ""}>${t}</option>`).join("")}</select></label>`).join("") || `<p class="sub">Aucun compte.</p>`;
    $("[data-pers-n]", racine).textContent = resume();
    racine.querySelectorAll("select[data-uid]").forEach((x) => (x.onchange = () => { choix[x.dataset.uid] = x.value; x.toggleAttribute("data-propre", !!x.value); $("[data-pers-n]", racine).textContent = resume(); surChange(); }));
  };
  return {
    html: `<span class="champ-lab">Pour certaines personnes</span><div class="pers" data-pers><input class="champ" data-pers-q type="search" placeholder="Chercher un nom ou un e-mail" aria-label="Chercher un compte" autocomplete="off"><div class="pers-liste" data-pers-l><p class="sub">Chargement…</p></div><p class="sub" data-pers-n></p></div>`,
    brancher(m, cb) {
      racine = $("[data-pers]", m);
      if (cb) surChange = cb;
      $("[data-pers-q]", racine).oninput = () => lignes && dessiner();
      charger().then(() => { dessiner(); surChange(); }).catch((e) => { $("[data-pers-l]", racine).innerHTML = `<p class="erreur">${esc(C.messageErreur(e) || "Comptes illisibles")}</p>`; });
    },
    charger,
    redessiner: () => { if (lignes && racine) dessiner(); },
    lignes: () => lignes || [],
    lire: valeur,
    nb: (v) => (lignes || []).filter((l) => valeur(l) === v).length,
    /** Écrit les changements, un compte à la fois. */
    async enregistrer() { for (const l of lignes || []) if (l.uid in choix) await C.definirEtats(l, { [cible]: choix[l.uid] }); },
  };
}

/* Administration : « / » ouvre la recherche, 1 à 5 changent de section (hors champ, fenêtre ouverte, Ctrl, Cmd, Alt). */
document.addEventListener("keydown", (ev) => {
  if (!$(".adm", vue) || ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.closest?.("input, textarea, select, [contenteditable]") || document.querySelector("dialog[open]")) return;
  if (ev.key === "/") { ev.preventDefault(); paletteAdmin(); }
  else if (/^[1-5]$/.test(ev.key) && SECTIONS_ADMIN[+ev.key - 1]) { ev.preventDefault(); allerAdmin(SECTIONS_ADMIN[+ev.key - 1][0]); }
});
export { formEvenement, formImportCal, gererCalendriers, supprimerEvenement, formMaintenance, placerOutil, formNouvelOutil, paletteAdmin, vueAdmin, vueEditeur };
