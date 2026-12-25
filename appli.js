/* =====================================================================
   Accueil d'EOPour les nuls : calendrier, cours, révisions, favoris, profil, réglages (chargé par index.html, module ES).
   L'administration est dans admin.js, chargée seulement par l'administrateur (parAdmin, plus bas).
   ===================================================================== */
import { OUTILS, MATIERES, ANNEES, INFOS_MATIERES, CHAPITRES_TOG, ICONES_DE_MATIERES } from "./outils.js?v=7607096d";
import { ICONES_MATIERES, iconeConnue, dessinIcone } from "./icones-matieres.js?v=caa433f4";
import * as C from "./compte.js?v=e6f49c2d";

const R = window.Reglages;

/* ---------- Outils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const vue = $("#vue");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const sansAccents = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const TEINTES = [174, 199, 228, 256, 282, 322, 350, 18, 146];
/** Teinte d'une matière (0 à 360) : fixée dans outils.js, sinon tirée de son nom. */
const teinteMatiere = (nom) => ICONES_DE_MATIERES[nom]?.[1] ?? teinte(String(nom || ""));
const teinte = (txt) => { let h = 0; for (const c of txt) h = (h * 31 + c.codePointAt(0)) >>> 0; return TEINTES[h % TEINTES.length]; };
const initiale = (nom) => (Array.from(String(nom || "?").trim())[0] || "?").toUpperCase();
const navigateurIntegre = /Instagram|FBAN|FBAV|FB_IAB|Snapchat|Line\/|TikTok|musical_ly|; wv\)/i.test(navigator.userAgent);
const lienSite = () => new URL("./", location.href).href;

const svg = (corps) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${corps}</svg>`;
const ICONE = {
  coeur: svg('<path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/>'),
  envoyer: svg('<path d="M21 3 10 14"/><path d="M21 3l-6.5 18-4.5-7-7-4.5z"/>'),
  loupe: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>'),
  grille: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  retour: svg('<path d="M15 5l-7 7 7 7"/>'),
  fermer: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
};
/* Icônes de l'interface (même trait que la navigation) : pas d'emoji dans les menus, les réglages ni les messages. */
const ICONES = {
  cloche: svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
  livre: svg('<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/><path d="M8 7h8M8 11h6"/>'),
  qcm: svg('<rect x="3" y="3.5" width="7" height="7" rx="1.5"/><rect x="3" y="13.5" width="7" height="7" rx="1.5"/><path d="M13.5 7h7.5M13.5 17h7.5M4.8 7l1.5 1.5 2.4-3"/>'),
  megaphone: svg('<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>'),
  calendrier: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  reglages: svg('<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'),
  crayon: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
  badge: svg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.5-1.6 1.8-2.4 3.2-2.4s2.7.8 3.2 2.4M14.5 10h4M14.5 13.5h3"/>'),
  sortie: svg('<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/>'),
  etincelle: svg('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>'),
  melanger: svg('<path d="M16 4h4v4M4 20 20 4M20 16v4h-4M15 15l5 5M4 4l5 5"/>'),
  liste: svg('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'),
  vibreur: svg('<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4 8v8M20 8v8"/>'),
  etoile: svg('<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'),
  installer: svg('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3"/>'),
  telecharger: svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  coche: svg('<circle cx="12" cy="12" r="9"/><path d="m8 12.4 2.8 2.8L16 9.6"/>'),
  poubelle: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>'),
  graphique: svg('<path d="M5 20v-7M10.5 20V5M16 20v-10M21 20H3"/>'),
};

let minuteurToast;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(minuteurToast);
  minuteurToast = setTimeout(() => (t.hidden = true), 2600);
}

async function partager(titre, url) {
  if (navigator.share) {
    try { await navigator.share({ title: titre, url }); return; }
    catch (e) { if (e.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(url); toast("Lien copié"); }
  catch { toast(url); }
}

function avatar(u) {
  const emoji = C.avatarSur(u?.avatar);
  if (emoji) return `<span class="avatar-ring"><span class="avatar emoji">${emoji}</span></span>`;
  const photo = C.imageSure(u?.image) || C.photoSure(u?.photo);
  const contenu = photo ? `<img src="${esc(photo)}" alt="" referrerpolicy="no-referrer">`
    : u ? esc(initiale(u.nom)) : ICONE.user;
  return `<span class="avatar-ring"><span class="avatar">${contenu}</span></span>`;
}

const vide = (icone, titre, texte) => `<div class="vide">${icone}<h2>${esc(titre)}</h2><p>${esc(texte)}</p></div>`;


/* ---------- Fenêtre modale ---------- */
const modal = $("#modal");
function ouvrirModal(html, brancher) {
  if (!modal.open) modal.className = "modal";
  modal.innerHTML = `<div class="modal-corps">${html}</div>`;
  modal.querySelectorAll("[data-fermer]").forEach((b) => (b.onclick = fermerModal));
  brancher?.(modal);
  if (!modal.open) modal.showModal();
}
function fermerModal() { if (modal.open) modal.close(); }
modal.addEventListener("click", (e) => { if (e.target === modal) fermerModal(); }); // clic sur le fond

function confirmer(titre, texte, libelle, action) {
  ouvrirModal(`<h3>${esc(titre)}</h3><p>${esc(texte)}</p>
    <div class="modal-btns">
      <button class="btn btn-danger" type="button" data-ok>${esc(libelle)}</button>
      <button class="btn" type="button" data-fermer>Annuler</button>
    </div>`, (m) => {
    $("[data-ok]", m).onclick = async () => { fermerModal(); await action(); };
  });
}

/** Valider ou réinitialiser la progression d'un ou plusieurs outils (un module, ou toute une matière). */
function gererProgression(ids, titre, apres) {
  const tous = ids.length > 0 && ids.every((id) => C.estValide(id));
  const multi = ids.length > 1;
  ouvrirModal(`<h3>${esc(titre)}</h3>
    <p>Valider : ${multi ? "ces modules n'alimentent" : "ce module n'alimente"} plus « À revoir » ni « Mes erreurs » ; la progression est conservée.<br>Réinitialiser : scores, révisions et progression ${multi ? "de ces modules sont effacés" : "du module sont effacés"}${C.utilisateur() ? ", sur cet appareil et sur le compte" : ""}.</p>
    <div class="modal-btns">
      <button class="btn" type="button" data-g="valider">${tous ? "Retirer la validation" : "Marquer comme validé"}</button>
      <button class="btn btn-danger" type="button" data-g="raz">Réinitialiser la progression</button>
      <button class="btn" type="button" data-fermer>Annuler</button>
    </div>`, (m) => {
    $("[data-g=valider]", m).onclick = () => { C.definirValides(ids, !tous); fermerModal(); toast(tous ? "Validation retirée" : multi ? "Modules validés" : "Module validé"); apres(); };
    $("[data-g=raz]", m).onclick = () => confirmer("Réinitialiser la progression ?", `${titre} : les scores, les révisions et la progression seront effacés${C.utilisateur() ? ", sur cet appareil et sur le compte" : ""}. Cette action est définitive.`, "Réinitialiser", async () => {
      const ok = await C.reinitialiserOutils(ids);
      toast(ok ? "Progression réinitialisée" : "Progression effacée sur cet appareil (compte injoignable)");
      apres();
    });
  });
}

/* ---------- Catalogue : années, matières, place des outils ----------
   L'admin le publie depuis Admin ▸ Organisation (compte.js, site/catalogue) ; sinon on le déduit de outils.js. */
const slug = (s) => sansAccents(String(s || "")).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "x";
function catalogueDeBase() {
  const annees = ANNEES.map((a) => ({ id: a.id, nom: a.nom, sous: a.sous || "", verrou: !!a.verrou }));
  const matieres = [], outils = {};
  for (const o of OUTILS) {
    const an = (o.annee || "").toLowerCase();
    let m = matieres.find((x) => x.annee === an && x.nom === o.matiere);
    if (!m) {
      const info = INFOS_MATIERES[o.matiere] || {};
      m = { id: "m-" + slug(an + "-" + o.matiere), annee: an, nom: o.matiere, emoji: MATIERES[o.matiere] || o.emoji || "📚", complet: info.nom || "", prof: info.prof || "" };
      matieres.push(m);
    }
    outils[o.id] = { annee: an, matiere: m.id, cache: false };
  }
  return { annees, matieres, outils, masques: {}, masquesBase: {}, annonce: null, images: {}, verrous: {} };
}
const ID_BASE = new Set(OUTILS.map((o) => o.id));                                   // outils de outils.js
const NOMS_MATIERES = new Map(catalogueDeBase().matieres.map((m) => [m.id, m.nom])); // nom d'origine d'une matière, même renommée par l'admin (icône, teinte)
const nomOrigine = (m) => NOMS_MATIERES.get(m?.id) || m?.nom || "";
const ORIG = new Map(OUTILS.map((o) => [o.id, { titre: o.titre, emoji: o.emoji }])); // avant retouche par l'admin
let CAT = catalogueDeBase();
let catPublie = false; // true = l'admin a déjà publié une organisation
let organisation = ""; // organisation affichée, en texte : une lecture identique ne redessine rien
function appliquerCatalogue(c) {
  catPublie = !!c;
  organisation = JSON.stringify(c);
  for (let k = OUTILS.length - 1; k >= 0; k--) if (!ID_BASE.has(OUTILS[k].id)) OUTILS.splice(k, 1);
  const base = catalogueDeBase();
  // Outil ajouté dans outils.js après la dernière publication : sa matière apparaît aussi si l'admin ne l'a pas encore créée
  const rangee = (id) => { const p = (c.outils || {})[id]; return !!p && p.matiere !== undefined; };
  const nouvelles = c ? base.matieres.filter((m) => !c.matieres.some((x) => x.id === m.id || (x.annee === m.annee && x.nom === m.nom))
    && Object.entries(base.outils).some(([id, p]) => !rangee(id) && p.matiere === m.id)) : [];
  CAT = c ? { annees: c.annees, matieres: c.matieres.concat(nouvelles), outils: { ...base.outils, ...c.outils }, masques: c.masques || {}, masquesBase: c.masquesBase || c.masques || {}, annonce: c.annonce || null, images: c.images || {}, verrous: c.verrous || {} } : base;
  for (const o of OUTILS) {
    const p = CAT.outils[o.id] || {}, d = ORIG.get(o.id);
    o.titre = (typeof p.titre === "string" && p.titre) || d.titre;
    o.emoji = (typeof p.emoji === "string" && p.emoji) || d.emoji;
  }
  // Outils écrits depuis l'admin (QCM, fiches) : une seule page, outils/contenu.html?id=…
  // Lignes T.O.G. ajoutées depuis l'outil T.O.G. : page d'une année (outils/tog.html?annee=…) ou, plus anciennes, d'un chapitre (?ch=…)
  for (const [id, p] of Object.entries(CAT.outils)) {
    if (!p || !p.perso || ID_BASE.has(id) || !/^[a-z0-9-]+$/.test(id)) continue;
    if (p.type === "tog") {
      const ch = /^[a-z0-9-]{1,40}$/.test(String(p.ch || "")) ? p.ch : "", an = /^p[1-9]$/.test(String(p.annee || "")) ? p.annee : "";
      if (!ch && !an) continue;
      OUTILS.push({ id, perso: true, typePerso: "tog", onglets: [["techniques", "Techniques"], ["apprendre", "Apprendre"], ["tirage", "Tirage"]], titre: String(p.titre || (ch ? "Chapitre" : "Révision T.O.G.")), emoji: String(p.emoji || "🤲"), type: "Techniques et tirage au sort",
        description: String(p.description || ""), fichier: "outils/tog.html?" + (ch ? "ch=" + ch : "annee=" + an), chapitresTog: ch ? "" : an.toUpperCase(), matiere: matiereDe(p.matiere)?.nom || "", annee: p.annee });
      continue;
    }
    const type = p.type === "fiche" ? "fiche" : "qcm";
    OUTILS.push({ id, perso: true, typePerso: type, titre: String(p.titre || "Sans titre"), emoji: String(p.emoji || "📝"), type: type === "qcm" ? "QCM" : "Fiche",
      description: String(p.description || ""), fichier: "outils/contenu.html?id=" + id, matiere: matiereDe(p.matiere)?.nom || "", annee: p.annee });
  }
}
const anneeDe = (id) => CAT.annees.find((a) => a.id === id) || null;
const matiereDe = (id) => CAT.matieres.find((m) => m.id === id) || null;
/** Où l'outil s'affiche : année, matière (ou null = « Autres »), caché ou non. */
function place(o) {
  const p = CAT.outils[o.id] || {};
  const annee = p.annee || (o.annee || "").toLowerCase();
  let m = matiereDe(p.matiere);
  if (p.matiere !== null && (!m || m.annee !== annee)) m = CAT.matieres.find((x) => x.annee === annee && x.nom === o.matiere) || null;
  if (m && m.annee !== annee) m = null;
  // enBeta : absent partout (outil en validation hors bêta, ou outil privé pour un autre compte que l'administrateur)
  return { annee, matiere: m, cache: !!p.cache || !!p.supprime, enBeta: (!!o.beta && !C.BETA) || (!!o.prive && !jeSuisAdmin), nouveau: !!p.nouveau, supprime: !!p.supprime };
}
/* ---------- Accès : années, matières, outils, catégories ----------
   Réglé dans Admin ▸ Organisation ▸ Accès (CAT.verrous : ouvert, restreint, en maintenance ou masqué pour tout le monde) et par personne
   (même fenêtre, ou Admin ▸ Comptes ▸ Contenus du compte ; voir compte.js). L'admin voit tout. Les fichiers des outils restent lisibles
   par leur adresse ; la page, elle, affiche « Accès restreint », « En maintenance » ou « Contenu indisponible ». */
const accesCible = (cible) => jeSuisAdmin || C.cibleOuverte(CAT, cible);
/** État d'une cible pour la personne connectée : "ouvert" | "ferme" | "maint" | "cache". */
const etatDe = (cible) => (jeSuisAdmin ? "ouvert" : C.etatCible(CAT, cible));
/** L'année se lit : ni verrouillée (« bientôt »), ni restreinte sans accès. */
const ouverte = (a) => !!a && !a.verrou && accesCible("a:" + a.id);
const fermeeParMdp = (a) => !!a && !a.verrou && !ouverte(a);
const anneeMasquee = (a) => !a.verrou && etatDe("a:" + a.id) === "cache";
const matiereOuverte = (m) => !m || accesCible("m:" + m.id);
const matiereMasquee = (m) => etatDe("m:" + m.id) === "cache";
/** Verrou fermé d'un outil (sa matière d'abord), ou null. */
function verrouOutil(o) {
  const m = place(o).matiere;
  return m && !matiereOuverte(m) ? "m:" + m.id : accesCible("o:" + o.id) ? null : "o:" + o.id;
}
const outilsVisibles = () => OUTILS.filter((o) => { const p = place(o); return !p.cache && !p.enBeta && !fermeeParMdp(anneeDe(p.annee)) && !verrouOutil(o); });
/** Outils d'une année, cadenas compris (sauf ceux que l'admin masque aux personnes sans accès). */
const outilsAffiches = (a) => OUTILS.filter((o) => { const p = place(o); if (p.cache || p.enBeta || p.annee !== a.id) return false; const k = verrouOutil(o); return !k || etatDe(k) !== "cache"; });
/** Matières d'une année visibles ici, et « Autres » si des outils n'ont pas de matière. */
const AUTRES = { id: "_autres", nom: "Autres", emoji: "📦", complet: "Autres outils", prof: "" };
/** Matière dont tous les outils sont en validation (bêta) : cachée sur le site principal, comme ses outils. */
const matiereEnBeta = (a, m) => !outilsMatiere(a, m).length && OUTILS.some((o) => { const p = place(o); return p.enBeta && p.annee === a.id && p.matiere?.id === m.id; });
const matieresVisibles = (a) => matieresAnnee(a).filter((m) => !matiereMasquee(m) && !matiereEnBeta(a, m)).concat(outilsAffiches(a).some((o) => !place(o).matiere) ? [AUTRES] : []);
const outilsMatiere = (a, m) => outilsAffiches(a).filter((o) => (place(o).matiere?.id || AUTRES.id) === m.id);
const chapitresFermes = (o) => (o.categories || []).filter(([id]) => !(CAT.masquesBase[o.id] || []).includes(id) && ["ferme", "maint"].includes(etatDe("c:" + o.id + ":" + id)));
/** Catégories d'un outil avec leur lien direct (chapitres pour T.O.G.), sans celles qui sont masquées : [{ id, nom, href, etat, cible, m, pct }]. */
function categoriesDe(o) {
  if (o.chapitresTog) {
    const perso = C.techniquesLocales().chapitres, parId = new Map(perso.map((c) => [c.id, c]));
    const tous = CHAPITRES_TOG.map(([id, nom, annee]) => ({ id, nom, annee, ...Object.fromEntries(Object.entries(parId.get(id) || {}).filter(([k, v]) => ["nom", "annee", "cache"].includes(k) && v)) }))
      .concat(perso.filter((c) => !CHAPITRES_TOG.some(([id]) => id === c.id)).map((c) => ({ id: c.id, nom: c.nom || "Chapitre", annee: c.annee || "P2", cache: c.cache })));
    return tous.filter((c) => !c.cache && String(c.annee).toUpperCase() === o.chapitresTog && /^[a-z0-9-]{1,40}$/.test(c.id))
      .map((c) => ({ id: c.id, nom: String(c.nom).slice(0, 60), href: `outils/tog.html?annee=${o.chapitresTog.toLowerCase()}&ch=${c.id}`, etat: "ouvert", pct: maitriseModule("tog-" + c.id) }));
  }
  const caches = CAT.masquesBase[o.id] || [], m = C.maitrise(o.id);
  return (o.categories || []).filter(([id]) => !caches.includes(id))
    .map(([id, nom]) => ({ id, nom, cible: "c:" + o.id + ":" + id, etat: etatDe("c:" + o.id + ":" + id), href: o.fichier + (o.lienCategorie ? o.lienCategorie + id : ""), m: m[id] || null }))
    .filter((c) => c.etat !== "cache");
}
/** Onglets d'un module (Résumé, Fiches, Annales…) avec leur lien direct : [{ id, nom, href }]. */
const ongletsDe = (o) => (o.onglets || []).map(([id, nom, sous]) => ({ id, nom, href: o.fichier + "#" + id, sous: (sous || []).map(([i, n]) => ({ id: i, nom: n, href: o.fichier + "#" + i })) }));
const iconeEtat = (etat) => (etat === "maint" ? ICONE_MAINT : ICONE_VERROU);
const illustrationMaintenance = (img) => (img ? `<img class="maint-img" data-media="${esc(img)}" alt="">` : C.DESSIN_MAINTENANCE);
/** Pour tout le monde : "ouvert" | "restreint" | "premium" | "maint" | "cache" (v : verrou d'une cible). */
const modeVerrou = (v) => (!v ? "ouvert" : v.premium ? "premium" : v.maint ? "maint" : v.cache && !v.mdp ? "cache" : "restreint");
const BADGE_PREMIUM = `<span class="badge-premium">Premium</span>`;
/** À côté d'un titre : pour l'admin, ce contenu n'est pas ouvert à tous ; pour un membre Premium, ce contenu lui est réservé. */
function badgeAcces(cible) {
  const v = jeSuisAdmin || C.estPremium() ? C.verrouDe(CAT, cible) : null, mode = v ? modeVerrou(v) : "";
  if (mode === "premium") return " " + BADGE_PREMIUM;
  return v && jeSuisAdmin ? ` <span class="badge-mini">${{ maint: "En maintenance", cache: "Masqué", restreint: "Restreint" }[mode]}</span>` : "";
}
/** Carte affichée à la place d'un contenu fermé (restreint, en maintenance, indisponible), avec le formulaire de mot de passe s'il y en a un. */
function carteVerrou(cible, nom) {
  const e = C.ecranCible(CAT, cible, nom);
  return `<section class="carte acces-mdp${e.etat === "maint" ? " acces-maint" : ""}">${e.etat === "maint" ? illustrationMaintenance(e.img) : `<span class="acces-ico" aria-hidden="true">${ICONE_VERROU}</span>`}<h2>${esc(e.titre)}</h2>
    <p class="sub">${esc(e.texte)}</p>
    ${e.mdp ? `<form data-verrou="${esc(cible)}" data-nom="${esc(nom)}"><label class="champ-lab">Mot de passe<input class="champ" type="password" autocomplete="off" required></label><p class="erreur" role="alert" hidden></p><button class="btn btn-primary" type="submit">Déverrouiller</button></form>` : ""}</section>`;
}
function brancherVerrous(racine, apres) {
  racine.querySelectorAll("form[data-verrou]").forEach((f) => (f.onsubmit = async (e) => {
    e.preventDefault();
    const champ = $("input", f), err = $(".erreur", f), b = $("button", f);
    b.disabled = true;
    let ok = false;
    try { ok = await C.deverrouiller(CAT, f.dataset.verrou, champ.value); err.textContent = "Mot de passe incorrect."; } catch { err.textContent = "Vérification impossible sur ce navigateur."; }
    b.disabled = false;
    if (!ok) { err.hidden = false; champ.select(); return; }
    toast(`${f.dataset.nom} : accès ouvert sur cet appareil`);
    C.chargerCatalogue().then((c) => { if (c) appliquerCatalogue(c); apres(); });
  }));
}
function modalVerrou(cible, nom) {
  ouvrirModal(carteVerrou(cible, nom) + `<div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>`, (m) => {
    brancherVerrous(m, () => { fermerModal(); route(); });
    $("input", m)?.focus();
  });
}
/** Chapitres d'un outil fermés à cette personne : une carte chacun. */
function modalChapitres(o) {
  ouvrirModal(`<h3>${esc(o.titre)} : chapitres indisponibles</h3>${chapitresFermes(o).map(([id, nom]) => carteVerrou("c:" + o.id + ":" + id, nom)).join("")}<div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>`, (m) => brancherVerrous(m, () => { fermerModal(); route(); }));
}
const matieresAnnee = (a) => CAT.matieres.filter((m) => m.annee === a.id);
/* Visuel d'une matière ou d'un outil : image de l'admin, sinon l'icône ou l'emoji qu'il a choisis, sinon l'icône du site (icones-matieres.js). */
const EMOJIS_NEUTRES = { "📚": "livre", "📝": "qcm", "🗂️": "fiche", "📦": "boite" }; // emojis proposés par défaut dans l'admin : autant dire « pas de choix »
const imageAdmin = (id) => `<img class="visuel" data-media="${esc(id)}" alt="">`;
function visuelMatiere(m) {
  if (m?.image) return imageAdmin(m.image);
  const nom = nomOrigine(m), choisi = m?.emoji && m.emoji !== MATIERES[nom] && !EMOJIS_NEUTRES[m.emoji];
  return dessinIcone(m?.icone) || (choisi ? esc(m.emoji) : dessinIcone(ICONES_DE_MATIERES[nom]?.[0]) || dessinIcone(EMOJIS_NEUTRES[m?.emoji] || "livre"));
}
function visuelOutil(o) {
  if (!o) return dessinIcone("qcm");
  const choisi = o.emoji && o.emoji !== ORIG.get(o.id)?.emoji && !EMOJIS_NEUTRES[o.emoji];
  if (iconeConnue(CAT.outils[o.id]?.icone)) return dessinIcone(CAT.outils[o.id].icone);
  if (choisi && !(o.typePerso === "tog" && o.emoji === "🤲")) return esc(o.emoji);
  return dessinIcone(o.icone) || (o.perso && o.typePerso !== "tog" ? dessinIcone(o.typePerso === "fiche" ? "fiche" : "qcm") : dessinIcone(ICONES_DE_MATIERES[o.matiere]?.[0]) || dessinIcone("livre"));
}
/** Pastille colorée d'un outil ou d'une matière (décorative : le nom est toujours écrit à côté). */
const tuileOutil = (o, cls = "") => `<span class="tuile${cls ? " " + cls : ""}" style="--h:${teinteMatiere(o?.matiere)}" aria-hidden="true">${visuelOutil(o)}</span>`;
const tuileMatiere = (m, cls = "") => `<span class="tuile${cls ? " " + cls : ""}" style="--h:${teinteMatiere(nomOrigine(m))}" aria-hidden="true">${visuelMatiere(m)}</span>`;
const ICONE_VERROU = svg('<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
const ICONE_MAINT = svg('<path d="M10 3.5h4l4.6 15.5H5.4z"/><path d="M8.1 10h7.8M6.6 15h10.8M3 19.5h18"/>');
const CHEVRON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';

try { for (const k of Object.keys(localStorage)) if (k.startsWith("plan:")) localStorage.removeItem(k); } catch {}

const COULEURS_ANNEES = ["#3b82f6", "#6366f1", "#14b8a6", "#f59e0b", "#ef6b5b", "#a855f7", "#64748b"];
const couleurAnnee = (a) => COULEURS_ANNEES[Math.max(0, CAT.annees.indexOf(a)) % COULEURS_ANNEES.length];
const insecable = (t) => String(t || "").replace(/ /g, "\u00a0"); // nom d'enseignant jamais coupé en fin de ligne (« M. / Boucherat »)
const pluriel = (n, mot, pluriels) => `${n} ${n > 1 ? pluriels || mot + "s" : mot}`; // pluriels : forme plurielle quand ajouter « s » ne suffit pas
const lienRevision = (mode, outil) => "outils/revision.html?mode=" + mode + (outil ? "&outil=" + encodeURIComponent(outil) : "");
const ICONE_REVOIR = svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>');
const ICONE_ERREUR = svg('<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>');
const ICONE_JOUER = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

/** Avancement d'un outil : maîtrise calculée par le module, sinon meilleur score ; null s'il n'a pas été commencé. */
function avancement(o) {
  const mm = maitriseModule(o.id), s = C.scoreLocal(o.id);
  if (mm != null) return { pct: mm, texte: `maîtrise ${mm} %` };
  return s ? { pct: Math.round((s.best / s.total) * 100), texte: `meilleur score ${s.best}/${s.total}` } : null;
}
const jauge = (pct) => `<span class="jauge" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></span>`;
/** Contenu d'une matière en une ligne : ce que propose son outil, ou le nom de ses outils. */
const contenuMatiere = (outils) => (!outils.length ? "Pas encore de contenu" : outils.length === 1 ? outils[0].type || outils[0].titre : outils.map((o) => o.titre).join(", "));

/** Page « Mes cours » : chaque année ouverte en section, avec toutes ses matières (icône, enseignant, contenu, avancement) ; puis les années
    fermées, protégées ou encore vides en tuiles. Une colonne au téléphone, deux ou trois sur ordinateur. */
function cartesAnnees() {
  const annees = CAT.annees.filter((a) => !anneeMasquee(a));
  const pleine = (a) => !a.verrou && !fermeeParMdp(a) && matieresVisibles(a).length;
  const carteMatiere = (a, m) => {
    const outils = outilsMatiere(a, m), libre = matiereOuverte(m === AUTRES ? null : m), av = libre ? outils.map(avancement).filter(Boolean) : [];
    const pct = av.length ? Math.round(av.reduce((n, x) => n + x.pct, 0) / outils.length) : 0;
    return `<li><a class="cours" href="#${esc(a.id)}/${esc(m.id)}">${tuileMatiere(m)}
      <span class="cours-t"><b>${esc(m.complet || m.nom)}${m !== AUTRES ? badgeAcces("m:" + m.id) : ""}</b>${m.prof ? `<small>${esc(insecable(m.prof))}</small>` : ""}<small class="cours-det">${libre ? esc(contenuMatiere(outils)) : `${iconeEtat(etatDe("m:" + m.id))}Accès restreint`}</small>
        ${pct ? `<span class="cours-av">${jauge(pct)}<span><span class="sr-only">Avancement : </span>${pct} %</span></span>` : ""}</span></a></li>`;
  };
  const section = (a) => {
    const mats = matieresVisibles(a);
    return `<section class="an" aria-labelledby="an-${esc(a.id)}">
      <header class="an-tete">${a.image ? `<span class="tuile an-img" aria-hidden="true">${imageAdmin(a.image)}</span>` : ""}<h2 id="an-${esc(a.id)}">${esc(a.sous || a.nom)}${badgeAcces("a:" + a.id)}</h2><span class="sub">${a.sous ? `${esc(a.nom)}<span class="an-nb"> · ${pluriel(mats.length, "matière")}</span>` : pluriel(mats.length, "matière")}</span>
        <a class="an-tout" href="#${esc(a.id)}">Tous les outils<span class="sr-only"> de ${esc(a.nom)}</span>${CHEVRON}</a></header>
      <ul class="cours-grille">${mats.map((m) => carteMatiere(a, m)).join("")}</ul>
    </section>`;
  };
  const tuile = (a) => {
    if (a.verrou) { const sous = a.sous || ""; return `<div class="annee-tuile verrou"><span><b>${esc(a.nom)}</b><small>${esc(/bient[oô]t/i.test(sous) ? sous : sous ? sous + " · bientôt" : "Bientôt")}</small></span>${ICONE_VERROU}</div>`; }
    if (fermeeParMdp(a)) { const maint = etatDe("a:" + a.id) === "maint"; return `<a class="annee-tuile" href="#${esc(a.id)}"><span><b>${esc(a.nom)}</b><small>${maint ? "En maintenance" : "Accès restreint"}</small></span>${maint ? ICONE_MAINT : ICONE_VERROU}</a>`; }
    return `<a class="annee-tuile" href="#${esc(a.id)}"><span><b>${esc(a.nom)}</b><small>Pas encore de matière</small></span>${badgeAcces("a:" + a.id)}</a>`;
  };
  const autres = annees.filter((a) => !pleine(a));
  return `${annees.filter(pleine).map(section).join("")}
    ${autres.length ? `<section class="an" aria-labelledby="annees-t"><header class="an-tete"><h2 id="annees-t">${autres.every((a) => a.verrou) ? "Bientôt" : "Autres années"}</h2></header><div class="annees-tuiles">${autres.map(tuile).join("")}</div></section>` : ""}`;
}
/** « Reprendre » : le dernier outil ouvert (localStorage dernier-outil), s'il est toujours visible pour ce compte. */
function repriseCours() {
  let id = "";
  try { id = localStorage.getItem("dernier-outil") || ""; } catch {}
  const o = id && outilsVisibles().find((x) => x.id === id);
  if (!o) return "";
  const p = place(o), an = anneeDe(p.annee), av = avancement(o);
  return `<a class="reprise" href="${esc(o.fichier)}" data-outil="${esc(o.id)}">${tuileOutil(o)}
    <span class="reprise-t"><b>${esc(o.titre)}</b><small>${((ou) => (av ? `<span class="reprise-ou">${ou} · </span><span class="reprise-av">${esc(av.texte)}</span>` : ou))([p.matiere && p.matiere.nom !== o.titre ? p.matiere.nom : "", an && an.nom].filter(Boolean).map(esc).join(" · "))}</small></span>
    <span class="reprise-go">Reprendre${CHEVRON}</span></a>`;
}

/* Lexique de M.E., pour la recherche rapide (chargé seulement si l'outil est visible) */
let LEXIQUE = null;
function chargerLexique() {
  if (LEXIQUE) return Promise.resolve(LEXIQUE);
  return new Promise((ok) => {
    const s = document.createElement("script");
    s.src = "outils/me-revision/content.js?v=b5606455";
    s.onload = () => { LEXIQUE = (window.CONTENT && window.CONTENT.terms) || []; ok(LEXIQUE); };
    s.onerror = () => ok([]);
    document.head.append(s);
  });
}
/* Lexique d'hématologie, pour la recherche rapide (données puis lexique, seulement si l'outil est visible) */
let LEXIQUE_HEM = null;
function chargerLexiqueHem() {
  if (LEXIQUE_HEM) return Promise.resolve(LEXIQUE_HEM);
  const script = (src) => new Promise((ok) => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = () => ok(); document.head.append(s); });
  return script("outils/hematologie/donnees.js?v=582002c6").then(() => script("outils/hematologie/lexique.js?v=d823411e")).then(() => (LEXIQUE_HEM = (window.HEMATO && window.HEMATO.lexique) || []));
}
/* Lexique de physiologie du SN, pour la recherche rapide (données puis lexique, seulement si l'outil est visible) */
let LEXIQUE_SN = null;
function chargerLexiqueSn() {
  if (LEXIQUE_SN) return Promise.resolve(LEXIQUE_SN);
  const script = (src) => new Promise((ok) => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = () => ok(); document.head.append(s); });
  return script("outils/physio-sn/donnees.js?v=0ab79f96").then(() => script("outils/physio-sn/lexique.js?v=021b69a2")).then(() => (LEXIQUE_SN = (window.PHYSIOSN && window.PHYSIOSN.lexique) || []));
}
/* Lexique d'anatomie du SNC, pour la recherche rapide (données puis lexique, seulement si l'outil est visible) */
let LEXIQUE_SNC = null;
function chargerLexiqueSnc() {
  if (LEXIQUE_SNC) return Promise.resolve(LEXIQUE_SNC);
  const script = (src) => new Promise((ok) => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = () => ok(); document.head.append(s); });
  return script("outils/anat-snc/donnees.js?v=07b18acf").then(() => script("outils/anat-snc/lexique.js?v=4bd37c2b")).then(() => (LEXIQUE_SNC = (window.ANATSNC && window.ANATSNC.lexique) || []));
}
/* Lexique d'anatomie du SNC de P2 (voies, vascularisation), pour la recherche rapide (seulement si l'outil est visible) */
let LEXIQUE_SNC2 = null;
function chargerLexiqueSnc2() {
  if (LEXIQUE_SNC2) return Promise.resolve(LEXIQUE_SNC2);
  const script = (src) => new Promise((ok) => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = () => ok(); document.head.append(s); });
  return script("outils/anat-snc-p2/donnees.js?v=951986a0").then(() => script("outils/anat-snc-p2/lexique.js?v=cff0fbfb")).then(() => (LEXIQUE_SNC2 = (window.ANATSNC2 && window.ANATSNC2.lexique) || []));
}
/* Lexique de physiologie endocrinienne, urinaire et reproduction, pour la recherche rapide (seulement si l'outil est visible) */
let LEXIQUE_ENDOC = null;
function chargerLexiqueEndoc() {
  if (LEXIQUE_ENDOC) return Promise.resolve(LEXIQUE_ENDOC);
  const script = (src) => new Promise((ok) => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = () => ok(); document.head.append(s); });
  return script("outils/physio-endoc/donnees.js?v=31418cf5").then(() => script("outils/physio-endoc/lexique.js?v=d8f1ea97")).then(() => (LEXIQUE_ENDOC = (window.PHYSIOENDOC && window.PHYSIOENDOC.lexique) || []));
}
/* Lexique d'anatomie musculo-squelettique, pour la recherche rapide (seulement si l'outil est visible) */
let LEXIQUE_MSQ = null;
function chargerLexiqueMsq() {
  if (LEXIQUE_MSQ) return Promise.resolve(LEXIQUE_MSQ);
  const script = (src) => new Promise((ok) => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = () => ok(); document.head.append(s); });
  return script("outils/anat-msq/donnees.js?v=1f899be8").then(() => script("outils/anat-msq/lexique.js?v=152037ad")).then(() => (LEXIQUE_MSQ = (window.ANATMSQ && window.ANATMSQ.lexique) || []));
}
/* Lexique d'histoire et concept, pour la recherche rapide (seulement si l'outil est visible) */
let LEXIQUE_HIST = null;
function chargerLexiqueHist() {
  if (LEXIQUE_HIST) return Promise.resolve(LEXIQUE_HIST);
  const script = (src) => new Promise((ok) => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = () => ok(); document.head.append(s); });
  return script("outils/histoire-concept/donnees.js?v=3bca5d2c").then(() => script("outils/histoire-concept/lexique.js?v=73d7fbc7")).then(() => (LEXIQUE_HIST = (window.HISTOIRE && window.HISTOIRE.lexique) || []));
}
/* Lexique d'ostéopathie crânienne ([terme, définition]), pour la recherche rapide (seulement si l'outil est visible) */
let LEXIQUE_CRANIEN = null;
function chargerLexiqueCranien() {
  if (LEXIQUE_CRANIEN) return Promise.resolve(LEXIQUE_CRANIEN);
  const script = (src) => new Promise((ok) => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = () => ok(); document.head.append(s); });
  return script("outils/cranien/donnees.js?v=c0f07c67").then(() => (LEXIQUE_CRANIEN = (window.CRANIEN && window.CRANIEN.lexique) || []));
}
/* Lexique du duodénum, pour la recherche rapide (chargé seulement si l'outil est visible) */
let LEXIQUE_DUO = null;
function chargerLexiqueDuo() {
  if (LEXIQUE_DUO) return Promise.resolve(LEXIQUE_DUO);
  return new Promise((ok) => {
    const s = document.createElement("script");
    s.src = "outils/duodenum/donnees.js?v=09f354dd";
    s.onload = () => { LEXIQUE_DUO = (window.DUODENUM && window.DUODENUM.lexique) || []; ok(LEXIQUE_DUO); };
    s.onerror = () => { LEXIQUE_DUO = []; ok(LEXIQUE_DUO); };
    document.head.append(s);
  });
}


/** Retient l'outil ouvert (pour « Reprendre ») quand on clique sur un lien qui porte data-outil. */
function brancherDernierOutil(racine = vue) {
  racine.querySelectorAll("[data-outil]").forEach((a) => a.addEventListener("click", () => { try { localStorage.setItem("dernier-outil", a.dataset.outil); } catch {} }));
}

const premierDuMois = (t) => t.replace(/(^|\s)1(?=\s\p{L})/u, "$11er"); // « samedi 1er mai »
const dateDuJour = () => { const d = premierDuMois(new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })); return d.charAt(0).toUpperCase() + d.slice(1); };

/* ---------- Aujourd'hui : calendrier de la promo ----------
   Toute la page d'accueil. Événements publiés par l'admin (compte.js : site/calendrier) : cours, TD, CC, partiels.
   En tête, les contrôles à venir (CC, partiels) ; puis la semaine ou le mois. L'admin ajoute, modifie, duplique et supprime
   depuis cette page ; « Répéter chaque semaine » crée une série (même identifiant serie). */
const GROUPE_CAL = "P2B"; // groupe dont c'est l'emploi du temps
const TYPES_EV = {
  cours: { nom: "Cours" },
  td: { nom: "TD / pratique", court: "TD" },
  cc: { nom: "CC", long: "Contrôle continu", examen: true },
  partiel: { nom: "Partiel", long: "Partiel", examen: true },
  autre: { nom: "Autre" },
};
const typeEv = (e) => TYPES_EV[e.type] || TYPES_EV.cours;
const JOURS_COURTS = ["Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam.", "Dim."];
const ICO_PLUS = svg('<path d="M12 5v14M5 12h14"/>');
const ICO_SUIVANT = svg('<path d="M9 5l7 7-7 7"/>');
const ICO_HEURE = svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
const ICO_IMPRIMER = svg('<path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/>');
const ICO_LIEU = svg('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>');
const ICO_AGENDA = svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>');
const ICO_CONGE = svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>');
const CAL = (() => {
  let v = "semaine";
  try { v = ["mois", "liste"].includes(localStorage.getItem("calendrier-vue")) ? localStorage.getItem("calendrier-vue") : "semaine"; } catch {}
  let cal = "";
  try { cal = localStorage.getItem("calendrier-admin") || ""; } catch {}
  let f = [];
  try { const l = JSON.parse(localStorage.getItem("calendrier-filtres") || "[]"); if (Array.isArray(l)) f = l.filter((x) => typeof x === "string" && x.length < 100).slice(0, 30); } catch {}
  return { vue: v, ref: C.jourCle(), choisi: C.jourCle(), cal: /^[a-z0-9]{1,24}$/.test(cal) ? cal : "", q: "", f: new Set(f), mats: false, outils: false };
})();
/** Calendrier affiché : celui choisi par l'admin, sinon celui du compte ("" = calendrier par défaut, GROUPE_CAL). */
const calId = () => (jeSuisAdmin ? (CAL.cal = C.calendrierAdmin() ?? CAL.cal) : C.monCalendrier());
const nomCal = (id) => (id ? C.nomCalendrier(id) || "Calendrier" : GROUPE_CAL);
const dateDe = (cle) => { const [a, m, j] = cle.split("-").map(Number); return new Date(a, m - 1, j); };
const decaler = (cle, n) => { const d = dateDe(cle); d.setDate(d.getDate() + n); return C.jourCle(d); };
const lundiDe = (cle) => decaler(cle, -((dateDe(cle).getDay() + 6) % 7));
const majuscule = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fmtDate = (cle, o) => dateDe(cle).toLocaleDateString("fr-FR", o);
const dateLongue = (cle, annee) => majuscule(premierDuMois(fmtDate(cle, { weekday: "long", day: "numeric", month: "long", ...(annee ? { year: "numeric" } : {}) })));
const heure = (h) => { const [H, M] = h.split(":"); return Number(H) + "h" + (M === "00" ? "" : M); };
const horaire = (e) => (e.debut ? heure(e.debut) + (e.fin ? " – " + heure(e.fin) : "") : "Toute la journée");
const nomEv = (e) => e.matiere || e.titre || typeEv(e).nom;
/* Couleur d'un cours : celle de la matière du site qui lui correspond (champ agenda de outils.js), sinon tirée de son nom. */
const TEINTES_COURS = new Map();
function teinteCours(nom) {
  if (!TEINTES_COURS.has(nom)) {
    const t = sansAccents(nom), o = OUTILS.find((x) => x.agenda?.matiere && new RegExp(x.agenda.matiere).test(t));
    TEINTES_COURS.set(nom, o ? teinteMatiere(o.matiere) : teinte(nom));
  }
  return TEINTES_COURS.get(nom);
}
const teinteEv = (e) => teinteCours(e.matiere || e.titre || e.type);
/** Événements triés par date puis heure. */
function evenementsCal(tous = C.calendrierLocal(calId())) {
  return Object.entries(tous).map(([id, e]) => ({ id, ...e }))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.debut || "").localeCompare(b.debut || ""));
}
/** Congés (vacances, jours fériés) : suites de jours sans cours, week-ends vides compris. [{ titre, note, du, au }] */
function congesCal(evs) {
  const pris = new Set(evs.filter((e) => !C.sansCours(e) && e.etat !== "annule").map((e) => e.date)), res = [];
  const weekendVide = (j) => [0, 6].includes(dateDe(j).getDay()) && !pris.has(j);
  for (const e of evs) {
    if (!C.sansCours(e) || e.etat === "annule") continue;
    const p = res[res.length - 1];
    let j = p ? decaler(p.au, 1) : "";
    while (p && j < e.date && weekendVide(j)) j = decaler(j, 1);
    if (p && p.titre === e.titre && p.note === e.note && j >= e.date) { if (e.date > p.au) p.au = e.date; }
    else res.push({ titre: e.titre, note: e.note, du: e.date, au: e.date });
  }
  for (const c of res) while (c.au !== c.du && weekendVide(decaler(c.au, 1))) c.au = decaler(c.au, 1);
  return res;
}
const congeDu = (conges, j) => conges.find((c) => c.du <= j && j <= c.au);
const jourMois = (j) => premierDuMois(fmtDate(j, { weekday: "long", day: "numeric", month: "long" }));
const periodeConge = (c) => (c.du === c.au ? majuscule(jourMois(c.du)) : `Du ${jourMois(c.du)} au ${jourMois(c.au)}`);
/** Encadré d'un congé (semaine sans cours, jour choisi, vue Liste), avec un lien vers la reprise quand elle est connue. */
function carteConge(c, evs) {
  const r = evs.find((e) => e.date > c.au && e.etat !== "annule" && !C.sansCours(e));
  return `<div class="cal-conge"><span class="cal-conge-ico">${ICO_CONGE}</span><div><b>${esc(c.titre)}${c.note ? ` · ${esc(c.note)}` : ""}</b><small>${esc(periodeConge(c))}</small></div>
    ${r ? `<button class="btn btn-sm" type="button" data-aller="${r.date}">Reprise ${esc(jourMois(r.date))}${ICO_SUIVANT}</button>` : ""}</div>`;
}
/* Cours annulé ou modifié (comme Pronote) : badge, nom barré si annulé ; l'admin le règle dans la fiche (champ etat). */
const ETATS_EV = { annule: "Annulé", modifie: "Modifié" };
const badgeEv = (e) => { const t = typeEv(e); return (ETATS_EV[e.etat] ? `<span class="cal-badge etat-${e.etat}">${ETATS_EV[e.etat]}</span>` : "") + (t.examen ? `<span class="cal-badge">${t.nom}</span>` : t.court ? `<span class="cal-badge doux">${t.court}</span>` : ""); };
const classeEv = (e) => (typeEv(e).examen ? " examen" : "") + (ETATS_EV[e.etat] ? " " + e.etat : "");

/** Un événement dans la semaine ou la liste d'un jour. */
function puceEv(e) {
  return `<button class="cal-ev${classeEv(e)}" type="button" data-ev="${esc(e.id)}" style="--h:${teinteEv(e)}">
    <span class="cal-ev-haut">${badgeEv(e)}<span class="cal-heure">${horaire(e)}</span></span>
    <b class="cal-nom">${esc(nomEv(e))}</b>${e.titre && e.matiere ? `<small>${esc(e.titre)}</small>` : ""}
    ${e.prof ? `<small>${esc(e.prof)}</small>` : ""}${e.salle ? `<small class="cal-salle">${ICO_LIEU}${esc(e.salle)}</small>` : ""}
  </button>`;
}

const minutes = (h) => { const [H, M] = h.split(":").map(Number); return H * 60 + M; };
const finEv = (e) => (e.fin ? minutes(e.fin) : minutes(e.debut) + 60);
const maintenant = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
/** Événements horaires d'un jour, avec leur colonne quand ils se chevauchent : [{ e, s, f, i, n }]. */
function placerJour(liste) {
  const res = [];
  let groupe = [], fins = [], finGroupe = -1;
  const fermer = () => { groupe.forEach((x) => (x.n = fins.length)); groupe = []; fins = []; };
  for (const e of liste.filter((x) => x.debut)) {
    const s = minutes(e.debut), f = Math.max(finEv(e), s + 20);
    if (groupe.length && s >= finGroupe) fermer();
    let i = fins.findIndex((x) => x <= s);
    if (i < 0) { i = fins.length; fins.push(f); } else fins[i] = f;
    const x = { e, s, f, i };
    groupe.push(x); res.push(x);
    finGroupe = Math.max(finGroupe, f);
  }
  fermer();
  return res;
}
/** Bloc d'un événement dans la grille horaire. */
function blocEv(x, h0) {
  const { e, s, f } = x, court = f - s < 50, m = maintenant(), enCours = e.date === C.jourCle() && e.etat !== "annule" && s <= m && m < f, badges = badgeEv(e);
  return `<button class="cal-bloc${classeEv(e)}${court ? " court" : x.n > 1 && f - s < 80 ? " serre" : ""}${enCours ? " encours" : ""}" type="button" data-ev="${esc(e.id)}"
    style="--h:${teinteEv(e)};--d:${s - h0 * 60};--l:${f - s};--i:${x.i};--n:${x.n}${enCours ? `;--p:${Math.round(((m - s) / (f - s)) * 100)}` : ""}" title="${esc(nomEv(e) + " · " + horaire(e))}">
    ${badges ? `<span class="cal-ev-haut">${badges}</span>` : ""}<b class="cal-nom">${esc(nomEv(e))}</b><span class="cal-heure">${horaire(e)}</span>
    ${e.salle ? `<small class="cal-salle">${ICO_LIEU}${esc(e.salle)}</small>` : ""}${e.prof ? `<small>${esc(e.prof)}</small>` : ""}${e.note ? `<small class="cal-note">${esc(e.note)}</small>` : ""}</button>`;
}
/** Ligne de l'agenda d'un jour (téléphone, liste du jour choisi). */
function ligneAgenda(e, j, hl) {
  const T = hl || esc, auj = j === C.jourCle(), m = maintenant();
  const passe = auj && e.debut ? finEv(e) <= m : j < C.jourCle();
  const enCours = auj && e.debut && minutes(e.debut) <= m && m < finEv(e);
  return `<button class="cal-ag${classeEv(e)}${passe ? " passe" : ""}" type="button" data-ev="${esc(e.id)}" style="--h:${teinteEv(e)}">
    <span class="cal-ag-h">${e.debut ? `<b>${heure(e.debut)}</b>${e.fin ? `<small>${heure(e.fin)}</small>` : ""}` : "<small>Journée</small>"}</span>
    <span class="cal-ag-corps">${enCours && e.etat !== "annule" ? `<i class="cal-ag-now" style="--p:${Math.round(((m - minutes(e.debut)) / Math.max(1, finEv(e) - minutes(e.debut))) * 100)}" aria-hidden="true"></i>` : ""}<span class="cal-ev-haut">${badgeEv(e)}${enCours && e.etat !== "annule" ? `<span class="cal-encours">En cours · encore ${dureeH(finEv(e) - m)}</span>` : ""}</span>
      <b class="cal-nom">${T(nomEv(e))}</b>${e.titre && e.matiere ? `<small>${T(e.titre)}</small>` : ""}
      ${e.prof || e.salle ? `<small class="cal-ag-det">${e.prof ? `<span>${ICONE.user}${T(e.prof)}</span>` : ""}${e.salle ? `<span>${ICO_LIEU}${T(e.salle)}</span>` : ""}</small>` : ""}
      ${e.note ? `<small class="cal-ag-note${hl ? "" : " court"}">${T(e.note)}</small>` : ""}</span></button>`;
}

function vueSemaineCal(evs) {
  const l = lundiDe(CAL.ref), auj = C.jourCle();
  const tous = Array.from({ length: 7 }, (_, i) => decaler(l, i));
  const du = (j) => evs.filter((e) => e.date === j);
  const weekend = du(tous[5]).length + du(tous[6]).length > 0;
  const jours = weekend ? tous : tous.slice(0, 5);
  if (!tous.includes(CAL.choisi)) CAL.choisi = tous.includes(auj) ? auj : l;
  // Plage horaire : 8h à 18h au moins, élargie aux événements de la semaine
  let h0 = 8, h1 = 18;
  for (const e of evs) if (e.debut && tous.includes(e.date)) { h0 = Math.min(h0, Math.floor(minutes(e.debut) / 60)); h1 = Math.max(h1, Math.ceil(finEv(e) / 60)); }
  h1 = Math.min(24, h1);
  const conges = congesCal(evs).filter((c) => c.au >= tous[0] && c.du <= tous[6]);
  const journee = jours.some((j) => du(j).some((e) => !e.debut && !C.sansCours(e)));
  const sansCours = conges.length > 0 && !evs.some((e) => tous.includes(e.date) && !C.sansCours(e)); // vacances : pas de grille vide
  const m = maintenant(), ligneNow = m >= h0 * 60 && m <= h1 * 60;
  const tete = (j, i) => `<div class="cal-g-jour${j === auj ? " auj" : ""}"><span>${JOURS_COURTS[i]}</span><b>${dateDe(j).getDate()}</b>${jeSuisAdmin ? `<button class="cal-plus" type="button" data-ajout="${j}" aria-label="Ajouter un événement le ${esc(fmtDate(j, { day: "numeric", month: "long" }))}">${ICO_PLUS}</button>` : ""}</div>`;
  const grille = `<div class="cal-grille" style="--cols:${jours.length};--nh:${h1 - h0}">
    <div class="cal-g-ligne cal-g-tete"><span></span>${jours.map(tete).join("")}</div>
    ${sansCours ? conges.map((c) => carteConge(c, evs)).join("") : `${conges.length ? `<div class="cal-g-ligne cal-g-conges">${conges.map((c) => { const a = jours.filter((j) => j < c.du).length, b = jours.filter((j) => j <= c.au).length; return b > a ? `<span class="cal-conge-bande" style="grid-column:${a + 2} / ${b + 2}" title="${esc(periodeConge(c))}">${esc(c.titre)}${c.note ? ` · ${esc(c.note)}` : ""}</span>` : ""; }).join("")}</div>` : ""}
    ${journee ? `<div class="cal-g-ligne cal-g-journee"><span class="cal-g-lab">Journée</span>${jours.map((j) => `<div>${du(j).filter((e) => !e.debut && !C.sansCours(e)).map((e) => `<button class="cal-mini${classeEv(e)}" type="button" data-ev="${esc(e.id)}" style="--h:${teinteEv(e)}">${typeEv(e).examen ? `<b>${typeEv(e).nom}</b> ` : ""}${esc(nomEv(e))}</button>`).join("")}</div>`).join("")}</div>` : ""}
    <div class="cal-g-ligne cal-g-corps">
      <div class="cal-g-heures" aria-hidden="true">${Array.from({ length: h1 - h0 - 1 }, (_, k) => `<span style="--k:${k + 1}">${h0 + k + 1}h</span>`).join("")}</div>
      ${jours.map((j) => `<div class="cal-g-col${j === auj ? " auj" : ""}${j < auj ? " passe" : ""}" role="group" aria-label="${esc(dateLongue(j))}">${placerJour(du(j)).map((x) => blocEv(x, h0)).join("")}${j === auj && ligneNow ? `<i class="cal-maintenant" style="--d:${m - h0 * 60}"></i>` : ""}</div>`).join("")}
    </div>`}</div>`;
  const choisi = du(CAL.choisi).filter((e) => !C.sansCours(e)), congeChoisi = congeDu(conges, CAL.choisi);
  const bande = `<div class="cal-bande" role="group" aria-label="Jours de la semaine">${tous.map((j, i) => {
    const n = du(j).filter((e) => !C.sansCours(e)), conge = congeDu(conges, j);
    return `<button class="cal-bj${j === auj ? " auj" : ""}${conge ? " conge" : ""}" type="button" data-jour="${j}" aria-pressed="${j === CAL.choisi}"><span aria-hidden="true">${JOURS_COURTS[i].slice(0, 3)}</span><b aria-hidden="true">${dateDe(j).getDate()}</b><span class="sr-only">${esc(dateLongue(j))}${conge ? ", " + esc(conge.titre) : ""}${n.length ? ", " + pluriel(n.length, "événement") : ""}</span><span class="cal-points">${n.slice(0, 3).map((e) => `<i class="${typeEv(e).examen ? "examen" : ""}" style="--h:${teinteEv(e)}"></i>`).join("")}</span></button>`;
  }).join("")}</div>
  <div class="cal-agenda"><div class="cal-jour-tete"><h3>${esc(dateLongue(CAL.choisi))}</h3>${jeSuisAdmin ? `<button class="btn btn-sm" type="button" data-ajout="${CAL.choisi}">${ICO_PLUS}Ajouter</button>` : ""}</div>
    ${congeChoisi ? carteConge(congeChoisi, evs) : ""}${choisi.length ? `<div class="cal-ag-liste">${(() => {
      // Aujourd'hui : repère de l'heure actuelle entre les événements (dans la carte quand un cours est en cours)
      const lignes = choisi.map((e) => ligneAgenda(e, CAL.choisi));
      if (CAL.choisi !== auj || choisi.some((e) => e.debut && e.etat !== "annule" && minutes(e.debut) <= m && m < finEv(e))) return lignes.join("");
      const k = choisi.findIndex((e) => e.debut && minutes(e.debut) > m);
      lignes.splice(k < 0 ? lignes.length : k, 0, `<div class="cal-ag-maint" role="separator" aria-label="Maintenant"><b>${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}</b><i></i></div>`);
      return lignes.join("");
    })()}</div>` : congeChoisi ? "" : `<p class="cal-rien cal-rien-jour">Rien de prévu ce jour-là.</p>`}</div>`;
  return `<div class="cal-semaine-ordi">${grille}</div><div class="cal-semaine-tel">${bande}</div>`;
}

/** En-tête : date du jour, amplitude de la journée, puis le cours en cours, le prochain ou celui de la reprise (toucher = sa fiche). */
function heroCalendrier(evs, mois) {
  const auj = C.jourCle(), m = maintenant(), d = new Date();
  const reels = evs.filter((e) => e.etat !== "annule" && !C.sansCours(e)), ajd = reels.filter((e) => e.date === auj), avecHeure = ajd.filter((e) => e.debut);
  const annules = evs.filter((e) => e.date === auj && e.etat === "annule").length, conge = congeDu(congesCal(evs), auj);
  const enCours = avecHeure.find((e) => minutes(e.debut) <= m && m < finEv(e));
  const suivant = avecHeure.find((e) => minutes(e.debut) > m) || reels.find((e) => e.date > auj);
  const e = enCours || suivant;
  const jour = conge ? (conge.du === conge.au ? esc(conge.titre) + (conge.note ? " · " + esc(conge.note) : "") : `${esc(conge.titre)} jusqu'au ${esc(jourMois(conge.au))}`)
    : ajd.length ? `Aujourd'hui : ${pluriel(ajd.length, "événement")}${avecHeure.length ? `, de ${heure(avecHeure[0].debut)} à ${(() => { const f = Math.max(...avecHeure.map(finEv)); return heure(String(Math.floor(f / 60)).padStart(2, "0") + ":" + String(f % 60).padStart(2, "0")); })()}` : ""}` : "Rien de prévu aujourd'hui";
  const quandE = !e ? "" : enCours ? `jusqu'à ${heure(e.fin || e.debut)}` : e.date === auj ? `à ${heure(e.debut)}` : `${e.date === decaler(auj, 1) ? "demain" : jourMois(e.date)}${e.debut ? " à " + heure(e.debut) : ""}`;
  const suite = !e ? `<p class="cal-suite-vide">Aucun événement à venir.</p>` : `<button class="cal-suite${classeEv(e)}${e.date === auj ? " auj" : ""}" type="button" data-ev="${esc(e.id)}" style="--h:${teinteEv(e)}">
      <span class="cal-suite-sur"><b>${enCours ? "En cours" : conge ? "Reprise" : "Prochain"}</b><span>${esc(quandE)}</span>${enCours ? `<span class="cal-suite-reste">encore ${dureeH(finEv(e) - m)}</span>` : ""}</span>
      <span class="cal-suite-nom"><b class="cal-nom">${esc(nomEv(e))}</b>${badgeEv(e)}</span>
      ${e.salle || e.prof ? `<span class="cal-ag-det">${e.salle ? `<span>${ICO_LIEU}${esc(e.salle)}</span>` : ""}${e.prof ? `<span>${ICONE.user}${esc(e.prof)}</span>` : ""}</span>` : ""}
      ${enCours ? `<span class="cal-suite-jauge" aria-hidden="true"><i style="width:${Math.round(((m - minutes(e.debut)) / Math.max(1, finEv(e) - minutes(e.debut))) * 100)}%"></i></span>` : ""}</button>`;
  return `<section class="cal-hero">
    <div class="cal-hero-date" aria-hidden="true"><span>${esc(d.toLocaleDateString("fr-FR", { weekday: "long" }))}</span><b>${d.getDate()}</b><span>${esc(d.toLocaleDateString("fr-FR", { month: "long" }))}</span></div>
    <div class="cal-hero-txt"><span class="cal-hero-sur">${esc(dateDuJour())}</span><h1>Calendrier ${esc(nomCal(calId()))}</h1>
      <p>${jour}${annules ? ` (${annules} annulé${annules > 1 ? "s" : ""})` : ""}</p></div>
    ${suite}
    ${jeSuisAdmin ? `<div class="cal-hero-actions"><button class="btn cal-hero-btn" type="button" data-ajout="${mois ? CAL.choisi : auj}">${ICO_PLUS}<span>Ajouter<span class="cal-long"> un événement</span></span></button>
      <button class="btn cal-hero-btn doux" type="button" data-import>${ICO_AGENDA}<span>Importer<span class="cal-long"> un emploi du temps</span></span></button>
      <button class="btn cal-hero-btn doux" type="button" data-calendriers>${ICONES.calendrier}<span><span class="cal-long">Calendriers · </span>${esc(nomCal(CAL.cal))}</span></button></div>` : ""}
  </section>`;
}

function vueMoisCal(evs) {
  const premier = CAL.ref.slice(0, 8) + "01", mois = premier.slice(0, 7), auj = C.jourCle();
  const d = dateDe(premier), dernier = C.jourCle(new Date(d.getFullYear(), d.getMonth() + 1, 0));
  const cases = [];
  for (let j = lundiDe(premier); j <= dernier || cases.length % 7; j = decaler(j, 1)) cases.push(j);
  if (!CAL.choisi.startsWith(mois)) CAL.choisi = auj.startsWith(mois) ? auj : premier;
  const du = (j) => evs.filter((e) => e.date === j), conges = congesCal(evs), congeChoisi = congeDu(conges, CAL.choisi);
  const choisi = du(CAL.choisi).filter((e) => !C.sansCours(e));
  return `<div class="cal-mois" role="group" aria-label="${esc(majuscule(fmtDate(premier, { month: "long", year: "numeric" })))}">
    ${JOURS_COURTS.map((j) => `<span class="cal-mois-jour" aria-hidden="true">${j.slice(0, 3)}</span>`).join("")}
    ${cases.map((j) => {
      const liste = du(j).filter((e) => !C.sansCours(e)), n = liste.length, conge = congeDu(conges, j);
      return `<div class="cal-case${j.startsWith(mois) ? "" : " hors"}${j === auj ? " auj" : ""}${j === CAL.choisi ? " choisi" : ""}${conge ? " conge" : ""}">
        <button class="cal-num" type="button" data-jour="${j}" aria-pressed="${j === CAL.choisi}"><span aria-hidden="true">${dateDe(j).getDate()}</span><span class="sr-only">${esc(dateLongue(j))}${conge ? ", " + esc(conge.titre) : ""}${n ? ", " + pluriel(n, "événement") : ""}</span></button>
        <div class="cal-case-ev">${conge && (j === conge.du || dateDe(j).getDay() === 1 || j === premier) ? `<span class="cal-conge-mini">${esc(conge.titre)}</span>` : ""}${liste.slice(0, 3).map((e) => `<button class="cal-mini${classeEv(e)}" type="button" data-ev="${esc(e.id)}" style="--h:${teinteEv(e)}">${typeEv(e).examen ? `<b>${typeEv(e).nom}</b> ` : ""}${e.debut ? heure(e.debut) + " " : ""}${esc(nomEv(e))}</button>`).join("")}${n > 3 ? `<button class="cal-encore" type="button" data-jour="${j}">+${n - 3}</button>` : ""}</div>
        <span class="cal-points" aria-hidden="true">${liste.slice(0, 4).map((e) => `<i class="${typeEv(e).examen ? "examen" : ""}" style="--h:${teinteEv(e)}"></i>`).join("")}</span>
      </div>`;
    }).join("")}
  </div>
  <section class="cal-jour" aria-live="polite">
    <div class="cal-jour-tete"><h3>${esc(dateLongue(CAL.choisi))}</h3>${jeSuisAdmin ? `<button class="btn btn-sm" type="button" data-ajout="${CAL.choisi}">${ICO_PLUS}Ajouter</button>` : ""}</div>
    ${congeChoisi ? carteConge(congeChoisi, evs) : ""}
    <div class="cal-jour-liste">${choisi.length ? choisi.map(puceEv).join("") : congeChoisi ? "" : `<p class="cal-rien">Rien de prévu ce jour-là.</p>`}</div>
  </section>`;
}

function vueAccueil() {
  const r = rendu, avant = JSON.stringify(C.calendrierLocal(calId()));
  dessinerCalendrier();
  C.chargerCalendrier(calId()).then(() => { if (r === rendu && JSON.stringify(C.calendrierLocal(calId())) !== avant) dessinerCalendrier(); });
  const avantA = JSON.stringify(C.annoncesLocales());
  C.chargerAnnonces().then((l) => { if (r === rendu && JSON.stringify(l) !== avantA && vue.querySelector(".cal-page")) dessinerCalendrier(); });
}
/* Annonce de l'admin (Admin ▸ Site ▸ Annonces) : la plus récente des 30 derniers jours, en bandeau au-dessus du calendrier, jusqu'à « Fermer ».
   Annonces fermées gardées sur l'appareil (annonces-vues). */
const ANNONCE_JOURS = 30;
function annonceAffichee() {
  let vues = [];
  try { vues = JSON.parse(localStorage.getItem("annonces-vues") || "[]"); } catch {}
  return C.annoncesLocales().find((a) => a.le > Date.now() - ANNONCE_JOURS * 864e5 && C.annonceVisible(a, "accueil") && !vues.includes(a.id)) || null;
}
function bandeauAnnonce() {
  const a = annonceAffichee();
  if (!a) return "";
  return `<div class="annonce-site${a.image ? " avec-img" : ""}" role="note" id="annonce-site" data-id="${esc(a.id)}">${a.image ? `<img class="annonce-hero" data-media="${esc(a.image)}" alt="">` : ""}<span class="annonce-pastille" aria-hidden="true">${ICONES.megaphone}</span><div class="annonce-corps"><span class="annonce-sur">Annonce · ${esc(C.momentAnnonce(a.le))}</span>${a.titre ? `<b>${esc(a.titre)}</b>` : ""}<p>${esc(a.texte)}</p>${a.url ? `<a class="annonce-lien" href="${esc(a.url)}"${/^https:/.test(a.url) ? ' target="_blank" rel="noopener"' : ""}>${esc(a.bouton || "Ouvrir")}</a>` : ""}</div><button class="annonce-x" type="button" id="annonce-fermer" aria-label="Fermer l'annonce">${ICONE.fermer}</button></div>`;
}
function brancherBandeau() {
  $("#annonce-fermer")?.addEventListener("click", () => {
    const b = $("#annonce-site"); if (!b) return;
    let vues = [];
    try { vues = JSON.parse(localStorage.getItem("annonces-vues") || "[]"); } catch {}
    vues = [b.dataset.id, ...vues.filter((x) => x !== b.dataset.id)].slice(0, 40);
    try { localStorage.setItem("annonces-vues", JSON.stringify(vues)); } catch {}
    b.classList.add("sort"); setTimeout(() => b.remove(), 250);
  });
}
/* Nouvelle annonce reçue en direct (compte.js, ecouterAnnonces) : bandeau de l'accueil remplacé sans recharger la page */
addEventListener("annonces", () => {
  const page = vue.querySelector(".cal-page");
  if (!page) return;
  $("#annonce-site")?.remove();
  const h = bandeauAnnonce();
  if (h) { page.insertAdjacentHTML("afterbegin", h); brancherBandeau(); }
});
/* ---------- recherche, filtres et vue Liste (le meilleur de Pronote, d'HyperPlanning et des agendas de téléphone) ----------
   Recherche instantanée dans tout le calendrier (matière, intitulé, enseignant, salle, note, type, jour, mois), sans accents ni
   majuscules ; plusieurs mots = tous présents. Résultats groupés par jour, mots trouvés surlignés, récapitulatif (nombre, heures,
   à venir) et export .ics de la sélection. Filtres en puces (type, matière) combinables, appliqués aux vues Semaine, Mois et
   Liste, gardés sur l'appareil (calendrier-filtres). Téléphone : balayer pour changer de jour, de mois ou de quinzaine ;
   ordinateur : « / » pour chercher, flèches gauche et droite pour naviguer, « t » pour aujourd'hui. Titre de la période : choisir une date. */
const motsCherches = () => sansAccents(CAL.q).split(/\s+/).filter(Boolean);
const FILTRES_TYPE = [["examen", "Examens"], ["cours", "Cours"], ["td", "TD"], ["etat", "Annulés, modifiés"]];
const typeFiltre = (e) => (typeEv(e).examen ? "examen" : e.type === "td" ? "td" : e.type === "cours" ? "cours" : "autre");
const texteEv = (e) => sansAccents([e.matiere, e.titre, e.prof, e.salle, e.note, typeEv(e).nom, typeEv(e).long, typeEv(e).court, ETATS_EV[e.etat], fmtDate(e.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })].filter(Boolean).join(" "));
/** Événements qui passent les filtres (puces) et, si q est donné, la recherche. */
function filtrerCal(evs, q) {
  const types = [...CAL.f].filter((k) => k.startsWith("t:")).map((k) => k.slice(2)), mats = [...CAL.f].filter((k) => k.startsWith("m:")).map((k) => k.slice(2));
  const mots = q ? motsCherches() : [];
  return evs.filter((e) => (!types.length || types.includes(typeFiltre(e)) || (types.includes("etat") && ETATS_EV[e.etat]))
    && (!mats.length || mats.includes(e.matiere)) && (!mots.length || ((t) => mots.every((m) => t.includes(m)))(texteEv(e))));
}
/** Texte échappé, mots cherchés dans <mark> (comparaison sans accents ni majuscules). */
function surligne(t, mots) {
  t = String(t || "");
  if (!mots.length) return esc(t);
  let n = ""; const pos = [];
  for (let i = 0; i < t.length; i++) { const c = sansAccents(t[i]); for (let k = 0; k < c.length; k++) pos.push(i); n += c; }
  const on = new Array(t.length).fill(false);
  for (const m of mots) for (let k = n.indexOf(m); k >= 0; k = n.indexOf(m, k + 1)) for (let x = k; x < k + m.length; x++) on[pos[x]] = true;
  let out = "", ouvert = false;
  for (let i = 0; i < t.length; i++) { if (on[i] !== ouvert) { out += on[i] ? "<mark>" : "</mark>"; ouvert = on[i]; } out += esc(t[i]); }
  return out + (ouvert ? "</mark>" : "");
}
/** « Aujourd'hui », « Demain », « Dans 5 jours », « Il y a 3 jours » (au-delà de 60 jours : rien). */
function relatifJour(j) {
  const n = Math.round((dateDe(j) - dateDe(C.jourCle())) / 864e5);
  return n === 0 ? "Aujourd'hui" : n === 1 ? "Demain" : n === -1 ? "Hier" : n > 1 && n <= 60 ? `Dans ${n} jours` : n < -1 && n >= -60 ? `Il y a ${-n} jours` : "";
}
const dureeH = (min) => { const h = Math.floor(min / 60), m = min % 60; return min ? `${h ? h + " h" : ""}${m ? (h ? " " : "") + String(m).padStart(h ? 2 : 1, "0") + (h ? "" : " min") : ""}` : "0 h"; };
/** Liste d'événements groupés par jour (en-tête : date et délai), au plus max. */
function parJour(l, max, hl, semaines) {
  const auj = C.jourCle(), tousEv = evenementsCal(), conges = congesCal(tousEv), faits = new Set();
  l = l.filter((e) => { if (!C.sansCours(e)) return true; const c = congeDu(conges, e.date); if (!c || faits.has(c)) return false; faits.add(c); return true; });
  let html = "", j = null, sem = null;
  for (const e of l.slice(0, max)) {
    if (e.date !== j) {
      if (j) html += "</div>";
      if (semaines && lundiDe(e.date) !== sem) { sem = lundiDe(e.date); html += `<h3 class="cal-liste-sem">Semaine du ${esc(fmtDate(sem, { day: "numeric", month: "long" }))}</h3>`; }
      j = e.date;
      const rel = relatifJour(j);
      html += `<h4 class="cal-res-j${j === auj ? " auj" : ""}${j < auj ? " passe" : ""}">${esc(dateLongue(j, j.slice(0, 4) !== auj.slice(0, 4)))}${rel ? `<small>${rel}</small>` : ""}</h4><div class="cal-ag-liste">`;
    }
    html += C.sansCours(e) ? carteConge(congeDu(conges, e.date), tousEv) : ligneAgenda(e, e.date, hl);
  }
  return html + (j ? "</div>" : "") + (l.length > max ? `<p class="cal-rien cal-plus-res">${pluriel(l.length - max, "autre résultat")} : préciser la recherche.</p>` : "");
}
/** Résultats de la recherche : récapitulatif, à venir, puis passés (repliés s'il y a des événements à venir). */
function vueResultatsCal(evs) {
  const res = filtrerCal(evs, true), auj = C.jourCle(), mots = motsCherches(), hl = (t) => surligne(t, mots);
  if (!res.length) return `<div class="cal-vide"><p><b>Aucun résultat pour « ${esc(CAL.q.trim())} »${CAL.f.size ? " avec les filtres actifs" : ""}.</b></p>
    <p>Chercher une matière, un enseignant, une salle, un type (CC, partiel, TD), un jour ou un mois.</p>${CAL.f.size ? `<button class="btn btn-sm" type="button" data-filtres-off>Retirer les filtres</button>` : ""}</div>`;
  const conges = congesCal(evs), futur = (e) => e.date >= auj || (C.sansCours(e) && (congeDu(conges, e.date)?.au || "") >= auj); // vacances en cours : à venir, pas « passées »
  const avenir = res.filter(futur), passes = res.filter((e) => !futur(e)).reverse();
  const actifs = res.filter((e) => e.etat !== "annule"), min = actifs.reduce((n, e) => n + (e.debut && e.fin ? minutes(e.fin) - minutes(e.debut) : 0), 0);
  const prochain = avenir.find((e) => e.etat !== "annule"), exportables = avenir.filter((e) => e.etat !== "annule");
  return `<div class="cal-recap">
      <div><b>${res.length}</b><span>${res.length > 1 ? "événements" : "événement"}</span></div>
      <div><b>${dureeH(min)}</b><span>${res.length > actifs.length ? "hors annulés" : "au total"}</span></div>
      <div><b>${exportables.length}</b><span>à venir</span></div>
      ${prochain ? `<div class="cal-recap-large"><span>Prochain</span><b class="cal-recap-txt">${esc(majuscule(fmtDate(prochain.date, { weekday: "short", day: "numeric", month: "short" })))}${prochain.debut ? ", " + heure(prochain.debut) : ""}</b></div>` : ""}
    </div>
    ${exportables.length ? `<div class="cal-res-actions"><button class="btn btn-sm" type="button" data-ics-sel>${ICO_AGENDA}Ajouter ${exportables.length > 1 ? `les ${exportables.length} événements à venir` : "l'événement à venir"} à l'agenda</button></div>` : ""}
    ${avenir.length ? parJour(avenir, 150, hl) : `<p class="cal-rien">Rien à venir pour cette recherche.</p>`}
    ${passes.length ? `<details class="cal-passes"${avenir.length ? "" : " open"}><summary>Passés (${passes.length})</summary>${parJour(passes, 100, hl)}</details>` : ""}`;
}
/** Vue Liste : deux semaines à partir du lundi de la semaine affichée, jours sans événement omis. */
function vueListeCal(evs) {
  const debut = lundiDe(CAL.ref), fin = decaler(debut, 13);
  const l = evs.filter((e) => e.date >= debut && e.date <= fin);
  return l.length ? `<div class="cal-liste">${parJour(l, 400, null, true)}</div>`
    : `<p class="cal-rien cal-rien-jour">Rien de prévu du ${esc(fmtDate(debut, { day: "numeric", month: "long" }))} au ${esc(fmtDate(fin, { day: "numeric", month: "long" }))}${CAL.f.size ? " avec les filtres actifs" : ""}.</p>`;
}
/** Puces de filtre : types, puis les matières les plus présentes (et celles déjà choisies). */
function puceFiltres(evs) {
  const nb = new Map();
  for (const e of evs) if (e.matiere && !/^examens?$/i.test(e.matiere)) nb.set(e.matiere, (nb.get(e.matiere) || 0) + 1); // matières seulement (pas les titres ni « EXAMEN » d'HyperPlanning)
  const mats = [...nb].sort((a, b) => b[1] - a[1]).slice(0, 16).map(([n]) => n);
  for (const k of CAL.f) if (k.startsWith("m:") && !mats.includes(k.slice(2))) mats.push(k.slice(2));
  mats.sort((a, b) => a.localeCompare(b, "fr"));
  // matières repliées par défaut (une seule ligne de filtres) : seules celles déjà choisies restent visibles
  const vues = CAL.mats ? mats : mats.filter((n) => CAL.f.has("m:" + n));
  const bascule = mats.length > vues.length || CAL.mats ? `<button class="puce cal-puce cal-mats" type="button" data-mats aria-expanded="${!!CAL.mats}">${CAL.mats ? "Moins de matières" : `Matières<b>${mats.length}</b>`}${CHEVRON}</button>` : "";
  const puce = (k, html, cl) => `<button class="puce cal-puce${cl ? " " + cl : ""}" type="button" data-filtre="${esc(k)}" aria-pressed="${CAL.f.has(k)}">${html}</button>`;
  return FILTRES_TYPE.filter(([k]) => k !== "etat" || evs.some((e) => ETATS_EV[e.etat])).map(([k, t]) => puce("t:" + k, esc(t), k === "examen" ? "examen" : "")).join("")
    + (mats.length ? `<span class="cal-sep" aria-hidden="true"></span>` + vues.map((n) => puce("m:" + n, `<i style="--h:${teinteCours(n)}" aria-hidden="true"></i>${esc(n)}`)).join("") + bascule : "");
}
/** Période affichée : semaine, mois ou quinzaine (vue Liste). */
function titrePeriode() {
  const an = C.jourCle().slice(0, 4), annee = (j) => (j.slice(0, 4) === an ? {} : { year: "numeric" }); // année en cours : omise (le titre tient sur une ligne au téléphone)
  if (CAL.vue === "mois") return majuscule(fmtDate(CAL.ref, { month: "long", ...annee(CAL.ref) }));
  const l = lundiDe(CAL.ref), f = decaler(l, CAL.vue === "liste" ? 13 : 6);
  return l.slice(0, 7) === f.slice(0, 7) ? `${dateDe(l).getDate()} – ${fmtDate(f, { day: "numeric", month: "long", ...annee(f) })}`
    : `${fmtDate(l, { day: "numeric", month: "short" })} – ${fmtDate(f, { day: "numeric", month: "short", ...annee(f) })}`;
}
function naviguerCal(n) {
  if (!n) CAL.ref = CAL.choisi = CAL.vue === "mois" ? C.jourCle() : departCal(evenementsCal(C.calendrierLocal(calId())));
  else if (CAL.vue === "mois") { const x = dateDe(CAL.ref); CAL.ref = C.jourCle(new Date(x.getFullYear(), x.getMonth() + n, 1)); }
  else CAL.ref = decaler(CAL.ref, (CAL.vue === "liste" ? 14 : 7) * n);
  dessinerCorps(n);
}
/** Le week-end, sans cours d'ici dimanche : on part du lundi suivant (demande du 06/12/2026 : « quand c'est le week-end et
    qu'il n'y a pas cours, affiche directement la semaine d'après »). En semaine, ou avec un cours ce week-end : aujourd'hui. */
function departCal(evs) {
  const auj = C.jourCle(), j = dateDe(auj).getDay();
  if (j !== 0 && j !== 6) return auj;
  const dim = decaler(auj, j === 6 ? 1 : 0);
  return evs.some((e) => e.date >= auj && e.date <= dim && e.etat !== "annule") ? auj : decaler(dim, 1);
}
function dessinerCalendrier() {
  const tous = C.calendrierLocal(calId());
  const evs = evenementsCal(tous), mois = CAL.vue === "mois";
  // première ouverture (une fois les cours connus) : le week-end sans cours, la semaine suivante
  if (!CAL.depart && evs.length) { CAL.depart = true; if (!mois && CAL.ref === C.jourCle()) CAL.ref = CAL.choisi = departCal(evs); }
  const legende = Object.entries(TYPES_EV).filter(([k]) => k !== "autre").map(([k, t]) => `<span class="cal-leg ${t.examen ? "examen" : k}">${t.examen ? `<span class="cal-badge">${t.nom}</span>${t.long !== t.nom ? t.long : ""}` : t.court ? `<span class="cal-badge doux">${t.court}</span>Travaux dirigés, pratique` : "<i></i>Cours"}</span>`).join("");
  vue.innerHTML = `<div class="cal-page">
    ${jeSuisAdmin && C.etatMaintenance() ? `<div class="annonce alerte" role="note"><span class="annonce-ico" aria-hidden="true">${ICONE_VERROU}</span><div class="annonce-txt"><b>Maintenance active</b><p>Les membres voient l'écran de maintenance.</p><button class="btn annonce-btn" type="button" id="accueil-maint">Gérer</button></div></div>` : ""}
    ${bandeauAnnonce()}
    ${heroCalendrier(evs, mois)}
    ${repriseCours()}
    <section class="carte cal" aria-label="Calendrier">
      <div class="cal-barre" id="cal-barre"></div>
      <div class="cal-cherche" id="cal-cherche" role="search">
        <label class="cal-champ">${ICONE.loupe}<input id="cal-q" type="search" placeholder="Matière, enseignant, salle…" autocomplete="off" enterkeyhint="search" aria-label="Rechercher dans le calendrier" value="${esc(CAL.q)}"><kbd class="cal-kbd" aria-hidden="true">/</kbd></label>
        <div class="cal-filtres" id="cal-filtres" role="group" aria-label="Filtres"></div>
      </div>
      <p class="cal-statut" id="cal-statut" aria-live="polite"></p>
      <div class="cal-corps" id="cal-corps"></div>
    </section>
    ${Object.keys(tous).length ? "" : `<p class="cal-note">${jeSuisAdmin ? "Aucun événement publié. « Ajouter un événement » ou le + d'un jour." : "Aucun événement publié pour l'instant."}</p>`}
    <div class="cal-legende" aria-label="Légende">${legende}</div>
  </div>`;
  $("#accueil-maint")?.addEventListener("click", formMaintenance);
  brancherBandeau();
  const page = $(".cal-page"), champ = $("#cal-q"), corps = $("#cal-corps");
  page.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.ev) return ouvrirEvenement(d.ev);
    if (d.ajout) return formEvenement(null, { date: d.ajout });
    if ("import" in d) return formImportCal();
    if ("calendriers" in d) return gererCalendriers();
    if (d.jour) { CAL.choisi = d.jour; return dessinerCorps(); }
    if (d.aller) { CAL.ref = CAL.choisi = d.aller; return dessinerCorps(1); }
    if ("chercher" in d) { // téléphone : repliée, la recherche ne garde ni texte ni filtre caché
      CAL.outils = !(CAL.outils || CAL.q.trim() || CAL.f.size);
      if (!CAL.outils) { CAL.q = champ.value = ""; CAL.f.clear(); try { localStorage.removeItem("calendrier-filtres"); } catch {} }
      dessinerCorps(); return $("#cal-barre [data-chercher]")?.focus({ preventScroll: true });
    }
    if ("imprimer" in d) return window.print();
    if (d.nav) return naviguerCal(Number(d.nav));
    if (d.cvue) { CAL.vue = d.cvue; try { localStorage.setItem("calendrier-vue", d.cvue); } catch {} return dessinerCorps(); }
    if ("mats" in d) { CAL.mats = !CAL.mats; dessinerCorps(); return $("#cal-filtres [data-mats]")?.focus({ preventScroll: true }); }
    if (d.filtre) {
      CAL.f.has(d.filtre) ? CAL.f.delete(d.filtre) : CAL.f.add(d.filtre);
      try { localStorage.setItem("calendrier-filtres", JSON.stringify([...CAL.f])); } catch {}
      dessinerCorps();
      return $(`#cal-filtres [data-filtre="${CSS.escape(d.filtre)}"]`)?.focus({ preventScroll: true });
    }
    if ("filtresOff" in d) { CAL.f.clear(); try { localStorage.removeItem("calendrier-filtres"); } catch {} return dessinerCorps(); }
    if ("effacer" in d) { CAL.q = champ.value = ""; champ.focus(); return dessinerCorps(); }
    if ("icsSel" in d) {
      const l = filtrerCal(evenementsCal(C.calendrierLocal(calId())), true).filter((e) => e.date >= C.jourCle() && e.etat !== "annule");
      return enregistrerIcs("calendrier-" + (slug(CAL.q.trim()) || "selection"), l.map((e) => [e.id, e]));
    }
    if ("date" in d) { const i = $("#cal-date"); try { i.showPicker(); } catch { i.focus(); i.click(); } }
  });
  page.addEventListener("change", (ev) => { if (ev.target.id === "cal-date" && /^\d{4}-\d{2}-\d{2}$/.test(ev.target.value)) { CAL.ref = CAL.choisi = ev.target.value; dessinerCorps(); } });
  let attente = 0;
  champ.addEventListener("input", () => { clearTimeout(attente); attente = setTimeout(() => { CAL.q = champ.value; dessinerCorps(); }, 90); });
  champ.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && champ.value) { ev.preventDefault(); ev.stopPropagation(); CAL.q = champ.value = ""; dessinerCorps(); } else if (ev.key === "Enter") champ.blur(); });
  // téléphone : balayer vers la gauche ou la droite
  let x0 = null, y0 = 0;
  corps.addEventListener("touchstart", (ev) => { x0 = ev.touches.length === 1 && !CAL.q.trim() ? ev.touches[0].clientX : null; y0 = ev.touches[0].clientY; }, { passive: true });
  corps.addEventListener("touchend", (ev) => {
    if (x0 == null) return;
    const t = ev.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    x0 = null;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
    const n = dx < 0 ? 1 : -1;
    if (CAL.vue === "semaine" && !matchMedia("(min-width: 900px)").matches) {
      CAL.choisi = decaler(CAL.choisi, n);
      if (lundiDe(CAL.choisi) !== lundiDe(CAL.ref)) CAL.ref = CAL.choisi;
      return dessinerCorps(n);
    }
    naviguerCal(n);
  }, { passive: true });
  dessinerCorps();
}
/** Partie qui change sans toucher au champ de recherche : période, puces, statut, vue ou résultats. n = sens du glissement. */
function dessinerCorps(n) {
  const corps = $("#cal-corps");
  if (!corps) return;
  const evs = evenementsCal(C.calendrierLocal(calId())), cherche = !!CAL.q.trim(), mois = CAL.vue === "mois", ouvert = CAL.outils || cherche || CAL.f.size > 0;
  corps.closest(".cal").classList.toggle("outils-ouverts", ouvert);
  $("#cal-barre").innerHTML = `<div class="cal-nav"${cherche ? " hidden" : ""}><button class="icon-btn" type="button" data-nav="-1" aria-label="${mois ? "Mois précédent" : CAL.vue === "liste" ? "Quinzaine précédente" : "Semaine précédente"}">${ICONE.retour}</button>
      <h2 class="cal-titre"><button class="cal-titre-btn" type="button" data-date title="Aller à une date">${esc(titrePeriode())}</button><input id="cal-date" class="cal-date" type="date" tabindex="-1" aria-hidden="true" value="${CAL.choisi}"></h2>
      <button class="icon-btn" type="button" data-nav="1" aria-label="${mois ? "Mois suivant" : CAL.vue === "liste" ? "Quinzaine suivante" : "Semaine suivante"}">${ICO_SUIVANT}</button>${cherche ? "" : `<button class="icon-btn cal-loupe" type="button" data-chercher aria-expanded="${ouvert}" aria-controls="cal-cherche" aria-label="Rechercher et filtrer">${ICONE.loupe}</button>`}</div>
    ${cherche ? `<h2 class="cal-titre cal-titre-res">Recherche</h2><button class="icon-btn cal-loupe" type="button" data-chercher aria-expanded="true" aria-controls="cal-cherche" aria-label="Fermer la recherche">${ICONE.fermer}</button>` : ""}
    <div class="cal-outils">${cherche ? `<button class="btn btn-sm" type="button" data-effacer>Effacer</button>` : `<button class="btn btn-sm" type="button" data-nav="0">Aujourd'hui</button>`}
      <div class="segmente" role="group" aria-label="Affichage">${[["semaine", "Semaine"], ["mois", "Mois"], ["liste", "Liste"]].map(([k, t]) => `<button type="button" data-cvue="${k}" aria-pressed="${!cherche && CAL.vue === k}">${t}</button>`).join("")}</div>${C.appliAndroid() ? "" : `<button class="imp-ouvrir" type="button" data-imprimer title="Imprimer ou enregistrer en PDF">${ICO_IMPRIMER}<span class="sr-only">Imprimer ou enregistrer en PDF</span></button>`}</div>`;
  $("#cal-filtres").innerHTML = puceFiltres(evs);
  const f = filtrerCal(evs, false);
  $("#cal-statut").innerHTML = cherche ? "" : CAL.f.size ? `<span>${pluriel(CAL.f.size, "filtre")} : seuls les événements correspondants sont affichés.</span><button class="lien" type="button" data-filtres-off>Retirer les filtres</button>` : "";
  corps.innerHTML = cherche ? vueResultatsCal(evs) : mois ? vueMoisCal(f) : CAL.vue === "liste" ? vueListeCal(f) : vueSemaineCal(f);
  corps.classList.remove("glisse-g", "glisse-d");
  if (n === 1 || n === -1) { void corps.offsetWidth; corps.classList.add(n > 0 ? "glisse-g" : "glisse-d"); }
}
/* raccourcis clavier du calendrier (ordinateur) */
document.addEventListener("keydown", (ev) => {
  if (!$("#cal-corps") || document.querySelector("dialog[open]") || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if (ev.target.closest?.("input, textarea, select, [contenteditable]")) return;
  if (ev.key === "/") { ev.preventDefault(); $("#cal-q")?.focus(); }
  else if ((ev.key === "ArrowLeft" || ev.key === "ArrowRight") && !CAL.q.trim()) naviguerCal(ev.key === "ArrowLeft" ? -1 : 1);
  else if (ev.key === "t" && !CAL.q.trim()) naviguerCal(0);
});

/** Modules du site liés à un cours ou à un contrôle (champ agenda de outils.js) : d'abord ceux que la note désigne (« Duodénum pratique »),
    sinon ceux de la matière ; les plus proches de l'année du groupe en premier. */
function outilsEvenement(e) {
  const mat = sansAccents(e.matiere || e.titre), note = sansAccents(e.note + " " + e.titre), an = "p" + (/\d/.exec(nomCal(calId())) || [""])[0];
  const l = outilsVisibles().filter((o) => o.agenda), par = (k, t) => l.filter((o) => o.agenda[k] && new RegExp(o.agenda[k]).test(t));
  const precis = par("note", note);
  return (precis.length ? precis : par("matiere", mat)).sort((a, b) => (place(b).annee === an) - (place(a).annee === an)).slice(0, 4);
}
/* L'appli installée reste ouverte des jours : au retour, et chaque minute à l'écran, date du jour, cours en cours et repère de l'heure sont
   remis à jour (sinon l'accueil affichait encore la veille) ; calendrier et annonces relus au bout de 5 min (cours annulé, salle changée). */
let jourAffiche = C.jourCle(), calendrierLu = Date.now();
function actualiserAccueil() {
  if (document.visibilityState !== "visible" || !vue.querySelector(".cal-page")) return;
  if (jourAffiche !== C.jourCle()) {
    jourAffiche = C.jourCle();
    CAL.depart = false; CAL.ref = CAL.choisi = jourAffiche;
    if (!modal.open) dessinerCalendrier();
  } else if (!modal.open && !CAL.q.trim()) {
    const evs = evenementsCal(), h = $(".cal-hero"), corps = $("#cal-corps");
    if (h && !h.contains(document.activeElement)) h.outerHTML = heroCalendrier(evs, CAL.vue === "mois");
    if (CAL.vue === "semaine" && !corps.contains(document.activeElement)) corps.innerHTML = vueSemaineCal(filtrerCal(evs, false));
  }
  if (Date.now() - calendrierLu > 5 * 60000) {
    calendrierLu = Date.now();
    const id = calId(), avant = JSON.stringify(C.calendrierLocal(id));
    C.chargerCalendrier(id).then(() => { if (!modal.open && vue.querySelector(".cal-page") && JSON.stringify(C.calendrierLocal(id)) !== avant) dessinerCalendrier(); });
  }
}
document.addEventListener("visibilitychange", actualiserAccueil);
setInterval(actualiserAccueil, 60000);

/** Fiche d'un événement ; « Ajouter à l'agenda » pour tous, Modifier / Dupliquer / Supprimer pour l'admin. */
function ouvrirEvenement(id) {
  const e = C.calendrierLocal(calId())[id];
  if (!e) return;
  const t = typeEv(e);
  const ligne = (ico, txt) => (txt ? `<li>${ico}<span>${txt}</span></li>` : "");
  ouvrirModal(`<div class="cal-fiche${classeEv(e)}" style="--h:${teinteEv(e)}">
      <span class="cal-fiche-badges">${ETATS_EV[e.etat] ? `<span class="cal-badge etat-${e.etat}">${ETATS_EV[e.etat]}</span>` : ""}<span class="cal-badge${t.examen ? "" : " doux"}">${esc(t.long || t.nom)}</span></span>
      <h3>${esc(nomEv(e))}</h3>${e.titre && e.matiere ? `<p>${esc(e.titre)}</p>` : ""}
      <ul class="cal-infos">
        ${ligne(ICONES.calendrier, esc(dateLongue(e.date, true)))}${ligne(ICO_HEURE, horaire(e))}
        ${ligne(ICONE.user, esc(e.prof))}${ligne(ICO_LIEU, esc(e.salle))}${ligne(ICONES.info, esc(e.note))}
      </ul></div>
    ${((l) => (l.length ? `<div class="cal-reviser"><h4>Réviser</h4>${l.map((o) => `<a href="${esc(o.fichier)}" data-outil="${esc(o.id)}">${tuileOutil(o)}<span><b>${esc(o.titre)}</b><small>${esc([anneeDe(place(o).annee)?.nom, o.type].filter(Boolean).join(" · "))}</small></span>${CHEVRON}</a>`).join("")}</div>` : ""))(outilsEvenement(e))}
    <div class="modal-btns">
      <button class="btn" type="button" data-ics>${ICO_AGENDA}Ajouter à l'agenda</button>
      ${jeSuisAdmin ? `<button class="btn btn-primary" type="button" data-modif>${ICONES.crayon}Modifier</button><button class="btn" type="button" data-dupli>Dupliquer</button><button class="btn btn-danger" type="button" data-suppr>${ICONES.poubelle}Supprimer</button>` : ""}
      <button class="btn" type="button" data-fermer>Fermer</button></div>`, (m) => {
    $("[data-ics]", m).onclick = () => telechargerIcs(id, e);
    brancherDernierOutil(m);
    if (!jeSuisAdmin) return;
    $("[data-modif]", m).onclick = () => formEvenement(id);
    $("[data-dupli]", m).onclick = () => formEvenement(null, { ...e, serie: "" });
    $("[data-suppr]", m).onclick = () => supprimerEvenement(id);
  });
}

/** Lignes VEVENT d'un événement (un cours annulé est exporté STATUS:CANCELLED). */
function veventIcs(id, e) {
  const d = e.date.replace(/-/g, ""), h = (x) => x.replace(":", "") + "00";
  const txt = (s) => String(s).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const t = typeEv(e);
  return ["BEGIN:VEVENT", `UID:${id}@eopourlesnuls`, "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
    ...(e.debut ? [`DTSTART:${d}T${h(e.debut)}`, `DTEND:${d}T${h(e.fin || e.debut)}`] : [`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${decaler(e.date, 1).replace(/-/g, "")}`]),
    "SUMMARY:" + txt((ETATS_EV[e.etat] ? ETATS_EV[e.etat] + " · " : "") + (t.examen ? t.nom + " · " : "") + nomEv(e) + (e.titre && e.matiere ? " · " + e.titre : "")),
    ...(e.salle ? ["LOCATION:" + txt(e.salle)] : []),
    ...(e.prof || e.note ? ["DESCRIPTION:" + txt([e.prof, e.note].filter(Boolean).join("\n"))] : []),
    ...(e.etat === "annule" ? ["STATUS:CANCELLED"] : []),
    "END:VEVENT"];
}
/** Fichier .ics (s'ouvre dans l'agenda du téléphone ou de l'ordinateur) : liste de [id, événement]. */
function enregistrerIcs(nom, liste) {
  const lignes = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//EOPour les nuls//Calendrier " + nomCal(calId()).replace(/[^\w ]/g, "") + "//FR", ...liste.flatMap(([id, e]) => veventIcs(id, e)), "END:VCALENDAR"];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lignes.join("\r\n")], { type: "text/calendar" }));
  a.download = nom + ".ics";
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  if (liste.length > 1) toast(`${liste.length} événements exportés`);
}
const telechargerIcs = (id, e) => enregistrerIcs(slug(nomEv(e)) + "-" + e.date, [[id, e]]);

/* ---------- Mes cours : toutes les années ---------- */
function vueCours() {
  const ouvertes = CAT.annees.filter((a) => !anneeMasquee(a) && !a.verrou && !fermeeParMdp(a)), nbM = ouvertes.reduce((n, a) => n + matieresVisibles(a).length, 0);
  vue.innerHTML = `<div class="page"><div class="page-corps">
    <header class="page-tete"><h1>Mes cours</h1>${nbM ? "" : `<p class="sub">Les matières s'ajouteront ici au fil des cours.</p>`}</header>
    ${repriseCours()}
    ${cartesAnnees()}
  </div></div>`;
  brancherDernierOutil();
}

/* ---------- Une année : tous ses outils en une liste, dans l'ordre des matières, avec leurs onglets ---------- */
const listeOutils = (liste, options) => `<div class="outils">${liste.map((o) => ligneOutil(o, options)).join("")}</div>`;
function vueAnnee(id) {
  const a = anneeDe(id);
  const tete = `<nav class="ariane" aria-label="Fil d'Ariane"><a href="#cours">Mes cours</a><span aria-hidden="true">›</span><span>${esc(a.nom)}</span></nav>
    <header class="page-tete"><h1>${esc(a.nom)}${a.sous ? ` <span class="titre-sous">${esc(a.sous)}</span>` : ""}</h1></header>`;
  const page = (html) => `<div class="page"><div class="page-corps">${tete}${html}</div></div>`;
  if (a.verrou) { vue.innerHTML = page(`<div class="vide">${ICONE_VERROU}<h2>${esc(a.nom)} est verrouillé</h2><p>Ce parcours sera ouvert prochainement.</p></div>`); return; }
  if (!ouverte(a)) {
    vue.innerHTML = page(carteVerrou("a:" + a.id, a.nom));
    brancherVerrous(vue, route);
    $("form input", vue)?.focus();
    return;
  }
  const matieres = matieresVisibles(a);
  if (!matieres.length) {
    vue.innerHTML = page(vide(ICONE.grille, `Pas encore de matière en ${a.nom}`, "Les matières s'ajouteront ici au fil des cours.")
      + (jeSuisAdmin ? `<div class="admin-raccourcis"><span class="sub">Admin</span><a class="btn" href="#admin">Ajouter une matière dans Admin ▸ Contenus</a></div>` : ""));
    return;
  }
  // matières fermées à cette personne : une carte (mot de passe, message) ; sans outil encore : une ligne
  const fermees = matieres.filter((m) => m !== AUTRES && !matiereOuverte(m)), libres = matieres.filter((m) => !fermees.includes(m));
  const lignes = libres.map((m) => {
    const outils = outilsMatiere(a, m);
    return outils.length ? outils.map((o) => ligneOutil(o, { onglets: true, matiere: m })).join("") : `<div class="outil vide-outil"><a class="outil-lien" href="#${esc(a.id)}/${esc(m.id)}">${tuileMatiere(m)}<span class="outil-t"><b>${esc(m.complet || m.nom)}</b><small>Pas encore de contenu</small></span></a></div>`;
  }).join("");
  vue.innerHTML = page(`${lignes ? `<div class="outils">${lignes}</div>` : ""}${fermees.map((m) => carteVerrou("m:" + m.id, m.complet || m.nom)).join("")}
    ${jeSuisAdmin ? `<div class="admin-raccourcis"><span class="sub">Admin · ${esc(a.nom)}</span><button class="btn" type="button" data-creer-m="">Créer un outil ici</button><a class="btn" href="#admin">Gérer les matières</a></div>` : ""}`);
  brancherMatieres(id);
}
function brancherMatieres(id) {
  const mat = (x) => (!x || x === AUTRES.id ? null : x);
  vue.querySelectorAll("[data-placer-m]").forEach((b) => (b.onclick = () => placerOutil(id, mat(b.dataset.placerM))));
  vue.querySelectorAll("[data-creer-m]").forEach((b) => (b.onclick = () => formNouvelOutil(id, mat(b.dataset.creerM))));
  brancherVerrous(vue, route);
  brancherLignes();
}

/* ---------- Une matière : prochaines séances du calendrier, puis ses outils avec leurs onglets ---------- */
/** Séances à venir liées aux outils de la matière (seulement pour l'année du groupe dont le calendrier est affiché) : 3 au plus. */
function seancesMatiere(a, m) {
  const an = "p" + (/\d/.exec(nomCal(calId())) || [""])[0], auj = C.jourCle(), t = maintenant();
  if (a.id !== an) return [];
  const ids = new Set(outilsMatiere(a, m).map((o) => o.id));
  return evenementsCal().filter((e) => e.etat !== "annule" && !C.sansCours(e) && (e.date > auj || (e.date === auj && (!e.debut || finEv(e) > t))) && outilsEvenement(e).some((o) => ids.has(o.id))).slice(0, 3);
}
const ligneSeance = (e) => `<li><button type="button" class="seance${classeEv(e)}" data-seance="${esc(e.id)}">
    <span class="seance-j"><b>${esc(majuscule(fmtDate(e.date, { weekday: "short", day: "numeric", month: "short" })))}</b><small>${esc(horaire(e))}</small></span>
    <span class="seance-t"><span>${esc(e.note || e.titre || nomEv(e))}</span>${e.salle ? `<small>${esc(e.salle)}</small>` : ""}</span>${badgeEv(e)}${CHEVRON}</button></li>`;
function vueMatiere(id, m) {
  const a = anneeDe(id);
  if (!ouverte(a)) return vueAnnee(id);
  const titre = m.complet || m.nom, liste = outilsMatiere(a, m), ouverteM = matiereOuverte(m === AUTRES ? null : m), seances = ouverteM ? seancesMatiere(a, m) : [];
  vue.innerHTML = `<div class="page"><div class="page-corps">
    <nav class="ariane" aria-label="Fil d'Ariane"><a href="#cours">Mes cours</a><span aria-hidden="true">›</span><a href="#${esc(a.id)}">${esc(a.nom)}</a><span aria-hidden="true">›</span><span>${esc(titre)}</span></nav>
    <header class="page-tete matiere-page">${tuileMatiere(m, "grande")}<div><h1>${esc(titre)}${m === AUTRES ? "" : badgeAcces("m:" + m.id)}</h1><p class="sub">${[m.prof, a.sous || a.nom].filter(Boolean).map(esc).join(" · ")}</p></div></header>
    ${!ouverteM ? carteVerrou("m:" + m.id, titre) : !liste.length ? `<p class="vide-mini">Pas encore de contenu dans cette matière.</p>` : liste.map((o) => carteOutil(o, liste.length === 1)).join("")}
    ${seances.length ? `<section class="bloc" aria-labelledby="t-seances"><h2 class="bloc-t" id="t-seances">Prochaines séances</h2><ul class="seances">${seances.map(ligneSeance).join("")}</ul></section>` : ""}
    ${ouverteM && liste.length ? `<div class="matiere-gerer"><button class="btn" type="button" data-gerer-m>${ICONES.reglages}<span>Valider ou réinitialiser la matière</span></button></div>` : ""}
    ${jeSuisAdmin ? `<div class="admin-raccourcis"><span class="sub">Admin · ${esc(m.nom)}</span><button class="btn" type="button" data-placer-m="${esc(m.id)}">Placer un outil ici</button><button class="btn" type="button" data-creer-m="${esc(m.id)}">Créer un outil ici</button></div>` : ""}
  </div></div>`;
  brancherMatieres(id);
  if (ouverteM && liste.length && !Object.keys(C.calendrierLocal(calId())).length) { // appareil qui n'a pas encore ouvert le calendrier : lu une fois
    const r = rendu;
    C.chargerCalendrier(calId()).then((c) => { if (r === rendu && Object.keys(c).length && !modal.open) vueMatiere(id, m); });
  }
  vue.querySelectorAll("[data-seance]").forEach((b) => (b.onclick = () => ouvrirEvenement(b.dataset.seance)));
  $("[data-gerer-m]")?.addEventListener("click", () => gererProgression(liste.filter((o) => !verrouOutil(o)).map((o) => o.id), titre, route));
  brancherDernierOutil();
}

/* ---------- À revoir / Mes erreurs ---------- */
/** Question d'un contenu ouvert à cette personne (outil, matière, année, catégorie). */
function revisable(e) {
  const o = OUTILS.find((x) => x.id === e.o);
  return !o || (!verrouOutil(o) && !fermeeParMdp(anneeDe(place(o).annee)) && !(e.ch && etatDe("c:" + e.o + ":" + e.ch) !== "ouvert"));
}
const questionsDues = () => C.aRevoir().filter(revisable), questionsRatees = () => C.erreurs().filter(revisable);
function nomCategorie(outil, ch) {
  const o = OUTILS.find((x) => x.id === outil);
  return (o?.categories || []).find(([id]) => id === ch)?.[1] || "";
}
function parOutil(liste) {
  const g = new Map();
  for (const e of liste) {
    if (!g.has(e.o)) g.set(e.o, { outil: e.o, total: 0, cats: new Map() });
    const x = g.get(e.o);
    x.total++;
    const c = nomCategorie(e.o, e.ch) || "Sans catégorie";
    x.cats.set(c, (x.cats.get(c) || 0) + 1);
  }
  return [...g.values()];
}
function listeParOutil(liste, mode) {
  return `<div class="outils">${parOutil(liste).map((g) => {
    const o = OUTILS.find((x) => x.id === g.outil);
    return `<div class="outil rev"><a class="outil-lien" href="${lienRevision(mode, g.outil)}">${tuileOutil(o)}
      <span class="outil-t"><b>${esc(o?.titre || g.outil)}</b><small>${[...g.cats].map(([c, n]) => `${esc(c)}${g.cats.size > 1 ? ` (${n})` : ""}`).join(", ")}</small></span>
      <span class="rev-n">${pluriel(g.total, "question")}${CHEVRON}</span></a></div>`;
  }).join("")}</div>`;
}
/** Bascule entre les deux pages de révision (téléphone et tablette ; sur ordinateur, la barre latérale les donne toutes les deux). */
const basculeRevision = (page, dus, err) => `<nav class="segmente bascule-rev" aria-label="Révisions">${[["revoir", "À revoir", dus], ["erreurs", "Mes erreurs", err]].map(([k, t, n]) => `<a href="#${k}"${k === page ? ' aria-current="page"' : ""}>${t}${n ? ` <b>${n}</b>` : ""}</a>`).join("")}</nav>`;
function vueRevoir() {
  const dus = questionsDues(), total = Object.keys(C.revisionsLocales()).length;
  vue.innerHTML = `<div class="page"><div class="page-corps">
    <header class="page-tete"><h1>À revoir</h1><p class="sub">Chaque question revient juste avant d'être oubliée\u00a0: le lendemain si elle est manquée, sinon après 2, 4, 7, 15 puis 30 jours. 20 questions par jour au maximum.</p></header>
    ${basculeRevision("revoir", dus.length, questionsRatees().length)}
    ${dus.length ? `<section class="carte action-rev"><div><h2>${pluriel(dus.length, "question")} pour aujourd'hui</h2><p>Environ ${pluriel(Math.max(1, Math.round(dus.length * 0.5)), "minute")}, toutes matières mélangées.</p></div><a class="btn btn-primary" href="${lienRevision("revoir")}">${ICONE_JOUER}Commencer</a></section>
      <section class="bloc" aria-labelledby="t-rev-m"><h2 class="bloc-t" id="t-rev-m">Par matière</h2>${listeParOutil(dus, "revoir")}</section>`
      : vide(ICONE_REVOIR, "Rien à revoir aujourd'hui", total ? "Tout est à jour." : "Les questions travaillées dans les QCM reviennent ici à l'échéance prévue.")}
  </div></div>`;
}
function vueErreurs() {
  const err = questionsRatees();
  vue.innerHTML = `<div class="page"><div class="page-corps">
    <header class="page-tete"><h1>Mes erreurs</h1><p class="sub">Chaque question manquée arrive ici. Elle en sort dès qu'elle est réussie, ou avec le choix « Je la connais ».</p></header>
    ${basculeRevision("erreurs", questionsDues().length, err.length)}
    ${err.length ? `<section class="carte action-rev"><div><h2>${pluriel(err.length, "question")} à refaire</h2><p>Avec la correction de chaque proposition.</p></div><a class="btn btn-primary" href="${lienRevision("erreurs")}">${ICONE_JOUER}Tout refaire</a></section>
      <section class="bloc" aria-labelledby="t-err-m"><h2 class="bloc-t" id="t-err-m">Par matière</h2>${listeParOutil(err, "erreurs")}</section>`
      : vide(ICONE_ERREUR, "Aucune erreur pour l'instant", "Les questions manquées dans les QCM s'ajoutent ici automatiquement.")}
  </div></div>`;
}

/* ---------- Recherche rapide (Ctrl K) ---------- */
function ouvrirPalette() {
  ouvrirModal(`<div class="palette">
      <label class="palette-champ">${ICONE.loupe}<input id="pal-q" type="search" placeholder="Un outil, une matière, une année, une page…" autocomplete="off" aria-label="Rechercher"><kbd>Échap</kbd></label>
      <div class="palette-liste" id="pal-liste" role="listbox" aria-label="Résultats"></div>
    </div>`, (m) => {
    m.classList.add("modal-palette");
    const champ = $("#pal-q", m), liste = $("#pal-liste", m);
    const entrees = [
      ...outilsVisibles().map((o) => ({ titre: o.titre, sous: [o.type, o.matiere, anneeDe(place(o).annee)?.nom].filter(Boolean).join(" · "), href: o.fichier, ico: visuelOutil(o), h: teinteMatiere(o.matiere), outil: o.id })),
      ...CAT.matieres.filter((x) => ouverte(anneeDe(x.annee)) && matiereOuverte(x)).map((x) => ({ titre: x.complet || x.nom, sous: `Matière · ${anneeDe(x.annee).nom}${x.prof ? " · " + x.prof : ""}`, href: "#" + x.annee + "/" + x.id, ico: visuelMatiere(x), h: teinteMatiere(nomOrigine(x)) })),
      ...CAT.annees.filter((a) => !a.verrou && !anneeMasquee(a)).map((a) => ({ titre: `${a.nom}${a.sous ? " · " + a.sous : ""}`, sous: "Année", href: "#" + a.id, ico: ICONES.calendrier })),
      ...outilsVisibles().flatMap((o) => categoriesDe(o).filter((c) => c.etat === "ouvert").map((c) => ({ titre: c.nom, sous: `Catégorie · ${o.titre}`, href: c.href, ico: visuelOutil(o), h: teinteMatiere(o.matiere), outil: o.id }))),
      ...(LEXIQUE || []).map((t) => ({ titre: t.t, sous: "Lexique M.E. · " + String(t.d || "").slice(0, 70), href: "outils/me-revision.html#lexique", ico: "Aa", outil: "me-revision" })),
      ...((CAT.masques.duodenum || []).includes("digestion") ? [] : LEXIQUE_DUO || []).map(([t, , d]) => ({ titre: t, sous: "Lexique duodénum · " + String(d || "").slice(0, 70), href: "outils/duodenum.html#lexique", ico: "Aa", outil: "duodenum" })),
      ...(LEXIQUE_HEM || []).filter((t) => !(CAT.masques.hematologie || []).includes(t.ch)).map((t) => ({ titre: t.t, sous: "Lexique hématologie · " + String(t.d || "").slice(0, 70), href: "outils/hematologie.html#lexique/" + t.id, ico: "Aa", outil: "hematologie" })),
      ...(LEXIQUE_SN || []).filter((t) => !(CAT.masques["physio-sn"] || []).includes(t.ch)).map((t) => ({ titre: t.t, sous: "Lexique physiologie du SN · " + String(t.d || "").slice(0, 70), href: "outils/physio-sn.html#lexique/" + t.id, ico: "Aa", outil: "physio-sn" })),
      ...(LEXIQUE_SNC || []).filter((t) => !(CAT.masques["anat-snc"] || []).includes(t.ch)).map((t) => ({ titre: t.t, sous: "Lexique anatomie du SNC · " + String(t.d || "").slice(0, 70), href: "outils/anat-snc.html#lexique/" + t.id, ico: "Aa", outil: "anat-snc" })),
      ...(LEXIQUE_SNC2 || []).filter((t) => !(CAT.masques["anat-snc-p2"] || []).includes(t.ch)).map((t) => ({ titre: t.t, sous: "Lexique anatomie du SNC (P2) · " + String(t.d || "").slice(0, 70), href: "outils/anat-snc-p2.html#lexique/" + t.id, ico: "Aa", outil: "anat-snc-p2" })),
      ...(LEXIQUE_ENDOC || []).filter((t) => !(CAT.masques["physio-endoc"] || []).includes(t.ch)).map((t) => ({ titre: t.t, sous: "Lexique physiologie endocrinienne · " + String(t.d || "").slice(0, 70), href: "outils/physio-endoc.html#lexique/" + t.id, ico: "Aa", outil: "physio-endoc" })),
      ...(LEXIQUE_MSQ || []).filter((t) => !(CAT.masques["anat-msq"] || []).includes(t.ch)).map((t) => ({ titre: t.t, sous: "Lexique anatomie musculo-squelettique · " + String(t.d || "").slice(0, 70), href: "outils/anat-msq.html#lexique/" + t.id, ico: "Aa", outil: "anat-msq" })),
      ...(LEXIQUE_HIST || []).filter((t) => !(CAT.masques["histoire-concept"] || []).includes(t.ch)).map((t) => ({ titre: t.t, sous: "Lexique histoire et concept · " + String(t.d || "").slice(0, 70), href: "outils/histoire-concept.html#lexique/" + t.id, ico: "Aa", outil: "histoire-concept" })),
      ...(LEXIQUE_CRANIEN || []).map(([t, d]) => ({ titre: t, sous: "Lexique ostéopathie crânienne · " + String(d || "").slice(0, 70), href: "outils/cranien.html#theorie/lexique/" + encodeURIComponent(t), ico: "Aa", outil: "cranien" })),
      { titre: "À revoir", sous: "Page · répétition espacée", href: "#revoir", ico: ICONE_REVOIR },
      { titre: "Mes erreurs", sous: "Page", href: "#erreurs", ico: ICONE_ERREUR },
      { titre: "Favoris", sous: "Page", href: "#favoris", ico: ICONE.coeur },
      { titre: "Réglages", sous: "Page · thème, taille du texte, QCM", href: "#reglages", ico: ICONES.reglages },
      { titre: "Profil", sous: "Page · compte et progression", href: "#profil", ico: ICONE.user },
      { titre: "À propos", sous: "Page · crédits, vos données", href: "#a-propos", ico: ICONES.info },
      { titre: "Faire un retour", sous: "Bug, amélioration, contenu à ajouter, erreur", href: "#retour", ico: C.iconeRetour() },
    ];
    let sel = 0, vus = [];
    const dessiner = () => {
      const q = sansAccents(champ.value.trim());
      const rang = (e) => { const t = sansAccents(e.titre); return !q || t === q ? 0 : t.startsWith(q) ? 1 : t.includes(q) ? 2 : 3; }; // titre exact, début de titre, titre, puis description
      vus = entrees.filter((e) => !q || sansAccents(e.titre + " " + e.sous).includes(q)).sort((a, b) => rang(a) - rang(b)).slice(0, 12);
      sel = Math.min(sel, Math.max(0, vus.length - 1));
      liste.innerHTML = vus.length ? vus.map((e, i) => `<a class="palette-item${i === sel ? " sel" : ""}" role="option" aria-selected="${i === sel}" href="${esc(e.href)}" data-i="${i}">
        <span class="palette-ico${e.h == null ? "" : " tuile"}"${e.h == null ? "" : ` style="--h:${e.h}"`} aria-hidden="true">${e.ico}</span><span class="palette-txt"><b>${esc(e.titre)}</b><small>${esc(e.sous)}</small></span></a>`).join("")
        : `<p class="vide-mini">Aucun résultat.</p>`;
      liste.querySelectorAll("a").forEach((a) => (a.onclick = () => {
        const e = vus[+a.dataset.i];
        if (e.outil) { try { localStorage.setItem("dernier-outil", e.outil); } catch {} }
        fermerModal();
      }));
      liste.querySelector(".sel")?.scrollIntoView({ block: "nearest" });
    };
    champ.oninput = () => { sel = 0; dessiner(); };
    champ.onkeydown = (ev) => {
      if (ev.key === "ArrowDown") { sel = Math.min(sel + 1, vus.length - 1); dessiner(); ev.preventDefault(); }
      else if (ev.key === "ArrowUp") { sel = Math.max(sel - 1, 0); dessiner(); ev.preventDefault(); }
      else if (ev.key === "Enter" && vus[sel]) { ev.preventDefault(); liste.querySelectorAll("a")[sel].click(); }
    };
    dessiner();
    champ.focus();
  });
}
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if ($(".adm", vue)) paletteAdmin(); else ouvrirPaletteAvecLexique(); }
});
/* Navigation au clavier : « g » puis une lettre ouvre une page, « ? » liste les raccourcis. Inactif dans un champ, une fenêtre ouverte ou avec Ctrl, Cmd, Alt. */
const RACCOURCIS_PAGES = [["a", "accueil", "Aujourd'hui (calendrier)"], ["c", "cours", "Mes cours"], ["r", "revoir", "À revoir"], ["e", "erreurs", "Mes erreurs"], ["f", "favoris", "Favoris"], ["p", "profil", "Profil"], ["s", "reglages", "Réglages"]];
let attenteG = 0;
function aideClavier() {
  const l = (t, d) => `<li><span class="ligne-txt">${d}</span><span>${t}</span></li>`;
  ouvrirModal(`<h3>Raccourcis clavier</h3>
    <ul class="aide-clavier">
      ${l("<kbd>Ctrl</kbd> <kbd>K</kbd>", "Recherche rapide")}
      ${RACCOURCIS_PAGES.map(([k, , nom]) => l(`<kbd>G</kbd> puis <kbd>${k.toUpperCase()}</kbd>`, nom)).join("")}
      ${$(".adm", vue) ? `${l("<kbd>/</kbd>", "Rechercher dans l'administration")}
      ${l("<kbd>1</kbd> à <kbd>5</kbd>", "Aperçu, Contenus, Personnes, Retours, Site")}
      ${l("<kbd>Maj</kbd> + clic", "Sélectionner une plage de personnes")}` : `${l("<kbd>/</kbd>", "Chercher dans le calendrier")}
      ${l("<kbd>←</kbd> <kbd>→</kbd>", "Période précédente ou suivante")}
      ${l("<kbd>T</kbd>", "Revenir à aujourd'hui")}`}
      ${l("<kbd>?</kbd>", "Afficher cette aide")}
      ${l("<kbd>Échap</kbd>", "Fermer une fenêtre")}
    </ul>
    <div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>`);
}
document.addEventListener("keydown", (ev) => {
  if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.closest?.("input, textarea, select, [contenteditable]") || document.querySelector("dialog[open]")) return;
  if (ev.key === "?") { ev.preventDefault(); aideClavier(); return; }
  if (Date.now() < attenteG) {
    attenteG = 0;
    const p = RACCOURCIS_PAGES.find(([k]) => k === ev.key.toLowerCase());
    if (p) { ev.preventDefault(); location.hash = "#" + p[1]; }
  } else if (ev.key.toLowerCase() === "g") attenteG = Date.now() + 1500;
});
/** Les lexiques (M.E., duodénum, hématologie, physiologie du SN, anatomie du SNC de P1 et de P2, anatomie musculo-squelettique, physiologie endocrinienne, ostéopathie crânienne, histoire et concept) sont chargés à la première ouverture, puis la recherche s'ouvre. */
function ouvrirPaletteAvecLexique() {
  const vis = (id) => outilsVisibles().some((o) => o.id === id);
  const attentes = [];
  if (!LEXIQUE && vis("me-revision")) attentes.push(chargerLexique());
  if (!LEXIQUE_DUO && vis("duodenum")) attentes.push(chargerLexiqueDuo());
  if (!LEXIQUE_HEM && vis("hematologie")) attentes.push(chargerLexiqueHem());
  if (!LEXIQUE_SN && vis("physio-sn")) attentes.push(chargerLexiqueSn());
  if (!LEXIQUE_SNC && vis("anat-snc")) attentes.push(chargerLexiqueSnc());
  if (!LEXIQUE_SNC2 && vis("anat-snc-p2")) attentes.push(chargerLexiqueSnc2());
  if (!LEXIQUE_ENDOC && vis("physio-endoc")) attentes.push(chargerLexiqueEndoc());
  if (!LEXIQUE_MSQ && vis("anat-msq")) attentes.push(chargerLexiqueMsq());
  if (!LEXIQUE_CRANIEN && vis("cranien")) attentes.push(chargerLexiqueCranien());
  if (!LEXIQUE_HIST && vis("histoire-concept")) attentes.push(chargerLexiqueHist());
  if (!attentes.length) return ouvrirPalette();
  Promise.all(attentes).then(ouvrirPalette);
}

/* ---------- Barre latérale : compteurs et arbre « Mes cours » ----------
   Années › matières › outils › catégories, à déplier (ce qui est ouvert est retenu sur l'appareil : localStorage « arbre »).
   Clés : « p2 » (année), « p2/m-… » (matière), « o:… » (outil). */
function lireArbre() { try { const l = JSON.parse(localStorage.getItem("arbre") || "[]"); return new Set(Array.isArray(l) ? l.filter((x) => typeof x === "string") : []); } catch { return new Set(); } }
function ecrireArbre(s) { try { localStorage.setItem("arbre", JSON.stringify([...s].slice(-80))); } catch {} }
/** Page d'une année ou d'une matière ouverte : sa branche se déplie (et l'unique outil de la matière). */
function deplierArbre(a, m) {
  const s = lireArbre();
  s.add(a.id);
  if (m) { s.add(a.id + "/" + m.id); const l = outilsMatiere(a, m); if (l.length === 1) s.add("o:" + l[0].id); }
  ecrireArbre(s);
}
function basculerNoeud(b, ouvrir = b.getAttribute("aria-expanded") !== "true") {
  const s = lireArbre(), ul = $(":scope > ul", b.closest("li"));
  b.setAttribute("aria-expanded", String(ouvrir));
  if (ul) ul.hidden = !ouvrir;
  if (ouvrir) s.add(b.dataset.noeud); else s.delete(b.dataset.noeud);
  ecrireArbre(s);
  if (ouvrir && b.dataset.noeud.includes("/") && ul && ul.children.length === 1) { const seul = $(":scope > li > .arbre-ligne > [data-noeud]", ul); if (seul && seul.getAttribute("aria-expanded") !== "true") basculerNoeud(seul, true); }
}
$("#arbre-cours").addEventListener("click", (e) => {
  const b = e.target.closest("[data-noeud]");
  if (b) return basculerNoeud(b);
  const l = e.target.closest("a");
  if (!l) return;
  if (l.dataset.outil) { try { localStorage.setItem("dernier-outil", l.dataset.outil); } catch {} return; }
  // page déjà ouverte : un clic de plus replie ou déplie sa branche
  if (l.getAttribute("href") === location.hash) { const n = $(":scope > [data-noeud]", l.parentElement); if (n) { e.preventDefault(); basculerNoeud(n); } }
});
function majBarreLaterale(actif, matiere) {
  const dus = questionsDues().length, err = questionsRatees().length;
  const b1 = $("#compte-revoir"), b2 = $("#compte-erreurs");
  if (b1) { b1.innerHTML = `${dus}<span class="sr-only"> ${dus > 1 ? "questions" : "question"}</span>`; b1.hidden = !dus; }
  if (b2) { b2.innerHTML = `${err}<span class="sr-only"> ${err > 1 ? "questions" : "question"}</span>`; b2.hidden = !err; }
  const arbre = $("#arbre-cours");
  if (!arbre) return;
  const ouverts = lireArbre();
  const feuille = (lien) => `<li><div class="arbre-ligne">${lien}</div></li>`;
  const noeud = (cle, nom, lien, sous) => (sous ? `<li><div class="arbre-ligne">${lien}<button class="arbre-plus" type="button" data-noeud="${esc(cle)}" aria-expanded="${ouverts.has(cle)}" aria-label="${esc(nom)}">${CHEVRON}</button></div><ul${ouverts.has(cle) ? "" : " hidden"}>${sous}</ul></li>` : feuille(lien));
  const courant = (x) => (x ? ` aria-current="page"` : "");
  const branche = (a, m) => {
    const page = "#" + a.id + "/" + m.id, ici = actif === a.id && matiere === m.id;
    if (m !== AUTRES && !matiereOuverte(m)) return feuille(`<a class="arbre-matiere${ici ? " actif" : ""}" href="${esc(page)}"${courant(ici)}>${iconeEtat(etatDe("m:" + m.id))}<span>${esc(m.nom)}</span></a>`);
    const outils = outilsMatiere(a, m).map((o) => {
      const k = verrouOutil(o);
      if (k) return feuille(`<a class="arbre-outil" href="${esc(page)}">${iconeEtat(etatDe(k))}<span>${esc(o.titre)}</span></a>`);
      return noeud("o:" + o.id, "Onglets de " + o.titre, `<a class="arbre-outil" href="${esc(o.fichier)}" data-outil="${esc(o.id)}"><span>${esc(o.titre)}</span></a>`,
        ongletsDe(o).map((t) => {
          const lien = `<a class="arbre-cat" href="${esc(t.href)}" data-outil="${esc(o.id)}"><span>${esc(t.nom)}</span></a>`;
          return noeud("t:" + o.id + ":" + t.id, "Sections de " + t.nom, lien, t.sous.map((u) => feuille(`<a class="arbre-cat arbre-cat2" href="${esc(u.href)}" data-outil="${esc(o.id)}"><span>${esc(u.nom)}</span></a>`)).join(""));
        }).join(""));
    }).join("");
    return noeud(a.id + "/" + m.id, "Outils de " + m.nom, `<a class="arbre-matiere${ici ? " actif" : ""}" href="${esc(page)}"${courant(ici)}><span>${esc(m.nom)}</span></a>`, outils);
  };
  arbre.innerHTML = `<a class="arbre-titre${actif === "cours" ? " actif" : ""}" href="#cours">Mes cours</a><ul class="arbre-liste">` + CAT.annees.filter((a) => !anneeMasquee(a)).map((a) => {
    const ici = actif === a.id && !matiere, sous = a.sous ? `<small>${esc(a.sous)}</small>` : "";
    if (a.verrou) return `<li><span class="arbre-annee verrou">${ICONE_VERROU}${esc(a.nom)} · bientôt</span></li>`;
    if (fermeeParMdp(a)) return feuille(`<a class="arbre-annee protegee${ici ? " actif" : ""}" href="#${esc(a.id)}"${courant(ici)}>${iconeEtat(etatDe("a:" + a.id))}${esc(a.nom)}${sous}</a>`);
    return noeud(a.id, "Matières de " + a.nom, `<a class="arbre-annee${ici ? " actif" : ""}" href="#${esc(a.id)}"${courant(ici)}><i style="background: ${couleurAnnee(a)};"></i>${esc(a.nom)}${sous}</a>`,
      matieresVisibles(a).map((m) => branche(a, m)).join(""));
  }).join("") + "</ul>";
}

/** Maîtrise d'un module de révision (calculée et gardée par le module lui-même), ou null. */
function maitriseModule(id) { try { const m = localStorage.getItem("maitrise:" + id); return m == null ? null : Math.max(0, Math.min(100, Number(m) || 0)); } catch { return null; } }
const badgesOutil = (o) => `${place(o).nouveau ? ` <span class="badge-nouveau">Nouveau</span>` : ""}${o.beta ? ` <span class="badge-nouveau">Bêta</span>` : ""}${o.prive ? ` <span class="badge-nouveau">Privé</span>` : ""}${badgeAcces("o:" + o.id)}${C.estValide(o.id) ? ` <span class="badge-valide">Validé</span>` : ""}`;
function actionsOutil(o, gerer) {
  const fav = C.favorisLocaux().has(o.id);
  return `<span class="outil-actions">
      ${gerer ? `<button class="action gerer" type="button" data-gerer="${esc(o.id)}" aria-label="Valider ou réinitialiser ${esc(o.titre)}" title="Valider ou réinitialiser">${ICONES.reglages}</button>` : ""}
      <button class="action com" type="button" data-com="${esc(o.id)}" aria-label="Commentaires sur ${esc(o.titre)}" title="Commentaires">${ICONE_BULLE}<span class="com-n"></span></button>
      <button class="action like${fav ? " on" : ""}" type="button" aria-pressed="${fav}" aria-label="${fav ? "Retirer des favoris" : "Ajouter aux favoris"}" title="Favori">${ICONE.coeur}</button>
    </span>`;
}
const chapitresIndisponibles = (o) => { const n = chapitresFermes(o).length; return n ? `<button class="lien outil-chapitres" type="button" data-chapitres="${esc(o.id)}">${pluriel(n, "chapitre")} indisponible${n > 1 ? "s" : ""}</button>` : ""; };
/** Un outil en une ligne (année, favoris, recherche, profil). onglets : liens directs vers ses onglets ; matiere : matière affichée si elle ajoute quelque chose ;
    gerer : bouton « Valider ou réinitialiser ». */
function ligneOutil(o, { onglets = false, matiere = null, gerer = false } = {}) {
  const ferme = verrouOutil(o);
  if (ferme) {
    const e = C.ecranCible(CAT, ferme, o.titre);
    return `<div class="outil ferme"><button class="outil-lien" type="button" data-deverrouiller="${esc(ferme)}" data-nom="${esc(o.titre)}">${tuileOutil(o)}
      <span class="outil-t"><b>${esc(o.titre)}</b><small class="outil-cadenas">${iconeEtat(e.etat)}${e.etat === "maint" ? "En maintenance" : e.mdp ? "Accès par mot de passe" : "Réservé aux comptes autorisés"}</small></span></button></div>`;
  }
  const liste = onglets ? ongletsDe(o) : [], av = avancement(o), nomM = matiere && (matiere.complet || matiere.nom);
  return `<div class="outil" data-id="${esc(o.id)}">
    <a class="outil-lien" href="${esc(o.fichier)}" data-outil="${esc(o.id)}">${tuileOutil(o)}
      <span class="outil-t"><b>${esc(o.titre)}${badgesOutil(o)}</b><small>${[nomM && nomM !== o.titre ? nomM : "", matiere && insecable(matiere.prof), o.type || "Outil"].filter(Boolean).map(esc).join(" · ")}</small>
        ${av ? `<span class="outil-av">${jauge(av.pct)}<small>${esc(majuscule(av.texte))}</small></span>` : ""}</span></a>
    ${actionsOutil(o, gerer)}
    ${chapitresIndisponibles(o)}
    ${liste.length ? `<nav class="outil-onglets" aria-label="Onglets de ${esc(o.titre)}">${liste.map((t) => `<a href="${esc(t.href)}" data-outil="${esc(o.id)}">${esc(t.nom)}</a>`).join("")}</nav>` : ""}
  </div>`;
}
/* Icônes des onglets : les mêmes que dans la barre des modules. */
const ICO_ONGLETS = (() => {
  const livre = '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/><path d="M8 7h8M8 11h6"/>', cases = '<rect x="3" y="3.5" width="7" height="7" rx="1.5"/><rect x="3" y="13.5" width="7" height="7" rx="1.5"/><path d="M13.5 7h7.5M13.5 17h7.5M4.8 7l1.5 1.5 2.4-3"/>',
    chemin = '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5"/>', stetho = '<path d="M6 3H5v6a4 4 0 0 0 8 0V3h-1"/><path d="M9 13v2a5 5 0 0 0 10 0v-2"/><circle cx="19" cy="11" r="2"/>';
  return { resume: '<path d="M5 4h14v16H5z"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>', fiches: livre, fiche: livre, theorie: livre, annales: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>', qcm: cases, quiz: cases,
    jeux: '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r=".6" fill="currentColor"/><circle cx="17.8" cy="14" r=".6" fill="currentColor"/>', cartes: '<rect x="3" y="7" width="13" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
    lexique: '<path d="M4 6h10M4 12h7M4 18h9"/><circle cx="17.5" cy="14.5" r="3.5"/><path d="M20 17l2 2"/>', parcours: chemin, plan: chemin, apprendre: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.8.6 1.5 1.6 1.5 2.6V17h4v-.5c0-1 .7-2 1.5-2.6A6 6 0 0 0 12 3z"/>',
    digestion: '<path d="M12 3 3 8l9 5 9-5-9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 17.5 9 4.5 9-4.5"/>', clinique: stetho, cas: stetho, techniques: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M3.5 6l1.3 1.3L7 5M3.5 12l1.3 1.3L7 11M3.5 18l1.3 1.3L7 17"/>',
    tirage: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.3" fill="currentColor"/>', frise: '<path d="M6 3v18"/><circle cx="6" cy="6.5" r="2" fill="currentColor"/><circle cx="6" cy="12.5" r="2" fill="currentColor"/><circle cx="6" cy="18.5" r="2" fill="currentColor"/><path d="M11.5 6.5H20M11.5 12.5H17M11.5 18.5H20"/>',
    "3d": '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>' };
})();
/** Un outil en carte (page d'une matière) : description entière, avancement, questions du jour et erreurs, onglets en tuiles. seul : son titre répète celui de la matière. */
function carteOutil(o, seul) {
  if (verrouOutil(o)) return listeOutils([o]);
  const av = avancement(o), n = questionsDues().filter((e) => e.o === o.id).length, err = questionsRatees().filter((e) => e.o === o.id).length, liste = ongletsDe(o);
  return `<section class="carte fiche-outil outil" data-id="${esc(o.id)}" aria-labelledby="t-${esc(o.id)}">
    <div class="fo-tete">${seul ? "" : tuileOutil(o)}<div><h2 id="t-${esc(o.id)}">${esc(o.titre)}${badgesOutil(o)}</h2><p class="sub">${esc(o.type || "Outil")}</p></div>${actionsOutil(o)}</div>
    ${o.description ? `<p class="fo-desc">${esc(o.description)}</p>` : ""}
    ${av || n || err ? `<div class="fo-etat">${av ? `<span class="outil-av">${jauge(av.pct)}<small>${esc(majuscule(av.texte))}</small></span>` : ""}${n ? `<a href="${lienRevision("revoir", o.id)}">${ICONE_REVOIR}${n} à revoir</a>` : ""}${err ? `<a href="${lienRevision("erreurs", o.id)}">${ICONE_ERREUR}${pluriel(err, "erreur")}</a>` : ""}</div>` : ""}
    ${chapitresIndisponibles(o)}
    ${liste.length ? `<nav class="fo-onglets" aria-label="Onglets de ${esc(o.titre)}">${liste.map((t) => `<a href="${esc(t.href)}" data-outil="${esc(o.id)}">${svg(ICO_ONGLETS[t.id] || ICO_ONGLETS.fiches)}<span>${esc(t.nom)}</span></a>`).join("")}</nav>`
      : `<a class="btn btn-primary fo-ouvrir" href="${esc(o.fichier)}" data-outil="${esc(o.id)}">Ouvrir</a>`}
  </section>`;
}

function brancherLignes() {
  vue.querySelectorAll("[data-deverrouiller]").forEach((b) => (b.onclick = () => modalVerrou(b.dataset.deverrouiller, b.dataset.nom)));
  vue.querySelectorAll("[data-gerer]").forEach((b) => (b.onclick = () => { const o = OUTILS.find((x) => x.id === b.dataset.gerer); if (o) gererProgression([o.id], o.titre, route); }));
  vue.querySelectorAll("[data-chapitres]").forEach((b) => (b.onclick = () => modalChapitres(OUTILS.find((o) => o.id === b.dataset.chapitres))));
  vue.querySelectorAll(".outil[data-id]").forEach((el) => {
    const id = el.dataset.id;
    const like = $(".like", el);
    like.onclick = () => {
      const actif = C.basculerFavori(id);
      like.classList.toggle("on", actif);
      like.setAttribute("aria-pressed", String(actif));
      like.setAttribute("aria-label", actif ? "Retirer des favoris" : "Ajouter aux favoris");
      like.classList.remove("pop");
      void like.offsetWidth;
      like.classList.add("pop");
    };
    $("[data-com]", el).onclick = () => ouvrirCommentaires(OUTILS.find((o) => o.id === id));
  });
  brancherDernierOutil();
  majCompteurs();
}

/* ---------- Social : commentaires des outils ---------- */
let arretVue = null;          // écoute en direct de la vue ouverte (coupée à chaque changement de page)
const ICONE_BULLE = svg('<path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.6-4.2A8.5 8.5 0 1 1 20.5 11.5z"/>');
const petitAvatar = (u) => `<span class="av-s">${avatar(u)}</span>`;
const quand = (t) => depuis(t).replace("il y a ", "");

/* Commentaires d'un outil, dans la fenêtre maison */
function ouvrirCommentaires(o) {
  const u = C.utilisateur();
  if (!C.comptesActifs) return toast("Les comptes ne sont pas encore disponibles");
  if (!u) { toast("Connectez-vous pour lire et écrire des commentaires"); location.hash = "#profil"; return; }
  let arret = () => {};
  let admin = false;
  C.estAdmin().then((a) => { admin = a; });
  ouvrirModal(`<div class="com-tete"><b>Commentaires</b><small>${esc(o.titre)}</small><button class="icon-btn" type="button" data-fermer aria-label="Fermer">${ICONE.fermer}</button></div>
    <div class="com-liste" id="com-liste"><p class="vide-mini">Chargement…</p></div>
    <form class="com-form" id="com-form">
      ${petitAvatar(u)}
      <input class="champ" id="com-texte" maxlength="500" placeholder="Ajouter un commentaire…" autocomplete="off" enterkeyhint="send" aria-label="Votre commentaire">
      <button class="lien" type="submit">Publier</button>
    </form>`, (m) => {
    m.classList.add("modal-com");
    const liste = $("#com-liste", m), champ = $("#com-texte", m);
    const dessiner = (coms) => {
      if (!coms.length) { liste.innerHTML = `<div class="com-vide">${ICONE_BULLE}<b>Pas encore de commentaire</b><p>Question, précision ou erreur à signaler.</p></div>`; return; }
      liste.innerHTML = coms.map((c) => {
        const aimes = Object.keys(c.aimes && typeof c.aimes === "object" ? c.aimes : {}), moi = aimes.includes(u.uid);
        return `<div class="com" data-id="${esc(c.id)}" data-de="${esc(c.de)}">
        ${petitAvatar({ nom: c.nom, photo: c.photo, avatar: c.avatar })}
        <div class="com-corps"><p><b>${esc(c.nom)}</b> ${esc(c.texte)}</p>
          <small>${quand(c.le)} · <button class="lien com-rep" type="button" data-nom="${esc(c.nom)}">Répondre</button>${c.de === u.uid || admin ? ` · <button class="lien com-suppr" type="button">Supprimer</button>` : ""}</small></div>
        <button class="com-like${moi ? " on" : ""}" type="button" aria-pressed="${moi}" aria-label="${moi ? "Retirer le j'aime" : "J'aime"}${aimes.length ? ", " + pluriel(aimes.length, "j'aime") : ""}">${ICONE.coeur}<span>${aimes.length || ""}</span></button>
      </div>`; }).join("");
      // profil public actuel de chaque auteur : photo importée et pseudo à jour (le commentaire ne garde que le nom, la photo Google et l'avatar du moment)
      C.profils([...new Set(coms.map((c) => c.de))]).then((p) => liste.querySelectorAll(".com[data-de]").forEach((el) => {
        const x = p[el.dataset.de]; if (!x) return;
        el.querySelector(".av-s")?.replaceWith(Object.assign(document.createElement("span"), { className: "av-s", innerHTML: avatar(x) }));
        const nom = el.querySelector(".com-corps b"); if (nom && x.nom && x.nom !== "Membre") nom.textContent = x.nom;
      })).catch(() => {});
      liste.querySelectorAll(".com-like").forEach((b) => (b.onclick = async () => {
        const id = b.closest(".com").dataset.id, aime = b.getAttribute("aria-pressed") !== "true";
        b.disabled = true;
        try { await C.aimerCommentaire(o.id, id, aime); } catch (e) { toast(C.messageErreur(e) || "Action impossible"); }
        b.disabled = false;
      }));
      liste.scrollTop = liste.scrollHeight;
      liste.querySelectorAll(".com-rep").forEach((b) => (b.onclick = () => { champ.value = `@${b.dataset.nom} `; champ.focus(); }));
      liste.querySelectorAll(".com-suppr").forEach((b) => (b.onclick = async () => {
        try { await C.supprimerCommentaire(o.id, b.closest(".com").dataset.id); toast("Commentaire supprimé"); } catch (e) { toast(C.messageErreur(e)); }
      }));
    };
    arret = C.ecouterCommentaires(o.id, dessiner, (e) => { liste.innerHTML = e.code === "app/hors-connexion" ? `<div class="com-vide">${ICONE_BULLE}<b>Hors connexion</b><p>${esc(e.message)}</p></div>` : `<p class="erreur vide-mini">${esc(C.messageErreur(e))}</p>`; });
    $("#com-form", m).onsubmit = async (e) => {
      e.preventDefault();
      const t = champ.value.trim();
      if (!t) return;
      champ.value = "";
      try { await C.ajouterCommentaire(o.id, t); majCompteurs(); } catch (err) { champ.value = t; toast(C.messageErreur(err)); }
    };
    if (matchMedia("(pointer: fine)").matches) champ.focus();
  });
  modal.addEventListener("close", () => { arret(); modal.classList.remove("modal-com"); }, { once: true });
}

/* Nombre de commentaires affiché à côté de chaque outil */
async function majCompteurs() {
  if (!C.utilisateur()) return;
  const boutons = [...vue.querySelectorAll("[data-com]")];
  if (!boutons.length) return;
  const n = await C.nbCommentaires([...new Set(boutons.map((b) => b.dataset.com))]);
  boutons.forEach((b) => { const v = n[b.dataset.com] || 0; const s = $(".com-n", b); if (s) s.textContent = v ? String(v) : ""; });
}

/* ---------- Recherche ---------- */
let recherche = "";

function vueRecherche() {
  vue.innerHTML = `<div class="page"><div class="page-corps">
    <header class="page-tete"><h1>Recherche</h1><p class="sub astuce-clavier">Astuce sur ordinateur : Ctrl K ouvre la recherche rapide depuis n'importe quelle page.</p></header>
    <input id="champ" class="champ" type="search" placeholder="Rechercher un QCM, une matière…" aria-label="Rechercher" autocomplete="off" enterkeyhint="search">
    <div id="resultats"></div></div></div>`;
  const champ = $("#champ");
  champ.value = recherche;
  const maj = () => {
    recherche = champ.value;
    const q = sansAccents(recherche.trim());
    const liste = outilsVisibles().filter((o) => !q || sansAccents(`${o.titre} ${o.matiere} ${o.description}`).includes(q));
    $("#resultats").innerHTML = liste.length ? listeOutils(liste) : vide(ICONE.loupe, "Aucun résultat", "Aucun outil ne correspond à cette recherche.");
    brancherLignes();
  };
  champ.addEventListener("input", maj);
  maj();
  if (matchMedia("(pointer: fine)").matches) champ.focus();
}

/* ---------- Favoris ---------- */
function vueFavoris() {
  const fav = C.favorisLocaux();
  const liste = outilsVisibles().filter((o) => fav.has(o.id));
  vue.innerHTML = `<div class="page"><div class="page-corps"><header class="page-tete"><h1>Favoris</h1><p class="sub">Les outils marqués d'un cœur, à portée de main.</p></header>` + (liste.length ? listeOutils(liste, { onglets: true })
    : vide(ICONE.coeur, "Aucun favori", "Le bouton en forme de cœur, sur chaque outil, l'ajoute à cette liste.")) + `</div></div>`;
  brancherLignes();
}

/* ---------- Profil + connexion ---------- */
let modeInscription = false;

function statsLocales() {
  const faits = OUTILS.map((o) => C.scoreLocal(o.id)).filter(Boolean);
  const best = faits.reduce((a, s) => a + s.best, 0);
  const total = faits.reduce((a, s) => a + s.total, 0);
  return { faits: faits.length, reussite: total ? Math.round((best / total) * 100) : null, favoris: C.favorisLocaux().size };
}

/* ---------- Retours des membres (compte.js : ouvrirRetour, mesRetours, retoursAdmin) ---------- */
const svgT = (c) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${c}</svg>`;
const momentCourt = (ms) => { const d = new Date(ms), auj = new Date(); return d.toDateString() === auj.toDateString() ? "aujourd'hui à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", " h ") : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", ...(d.getFullYear() !== auj.getFullYear() ? { year: "numeric" } : {}) }); };
/** Une carte de retour : type, page, date, statut, texte, capture, réponse ; admin = auteur, appareil et actions. */
function carteRetour(r, admin) {
  const [t, , ico] = C.TYPES_RETOUR[r.type] || ["Retour", "", ""];
  const neuf = !admin && r.reponse && r.vu === false;
  return `<article class="rt${neuf ? " rt-neuf" : ""}" data-rt="${esc(r.id)}">
    <div class="rt-tete"><span class="rt-ico t-${esc(r.type)}">${svgT(ico)}</span><span class="rt-meta"><b>${admin ? esc(r.nom || "Membre") : esc(t)}</b><small>${admin ? esc(t) + " · " : ""}${esc(momentCourt(r.le))}${r.page ? " · " + esc(r.page) : ""}</small></span>
      <span class="rt-statut s-${esc(r.statut)}">${esc((admin && r.statut === "nouveau" ? "Nouveau" : C.STATUTS_RETOUR[r.statut]) || r.statut)}</span></div>
    <p class="rt-txt">${esc(r.texte)}</p>
    ${r.image ? `<button class="rt-img" type="button" data-rt-img><img src="${esc(r.image)}" alt="Capture jointe" loading="lazy"></button>` : ""}
    ${r.reponse ? `<div class="rt-rep"><span>${neuf ? '<i class="rt-pt" aria-hidden="true"></i>Nouvelle réponse' : "Réponse"} · ${esc(momentCourt(r.repLe || r.le))}</span><p>${esc(r.reponse)}</p></div>` : ""}
    ${admin ? `<div class="rt-pied"><small>${esc([r.app, r.os, r.nav, r.ecran].filter(Boolean).join(" · "))}</small><span class="rt-act">
        ${r.url ? `<a class="btn btn-sm" href="${esc(/^outils\//.test(r.url) ? r.url : "index.html" + r.url.replace(/^index\.html/, ""))}" target="_blank" rel="noopener">Ouvrir</a>` : ""}
        <button class="btn btn-sm" type="button" data-rt-sup>Supprimer</button><button class="btn btn-sm btn-primary" type="button" data-rt-rep>${r.reponse ? "Modifier" : "Répondre"}</button></span></div>`
      : r.statut === "nouveau" ? `<div class="rt-pied"><button class="lien" type="button" data-rt-sup>Retirer ce retour</button></div>` : ""}
  </article>`;
}
function voirCapture(src) {
  ouvrirModal(`<img class="rt-grande" src="${esc(src)}" alt="Capture jointe"><div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>`);
  modal.classList.add("modal-capture");
}
/** Profil ▸ Mes retours : chargé à part (une lecture), réponses marquées comme lues. */
async function remplirMesRetours() {
  const z = $("#mes-retours");
  if (!z) return;
  let l = [];
  try { l = await C.mesRetours(); } catch { z.innerHTML = `<p class="sub">Lecture impossible pour le moment.</p>`; return; }
  if (!$("#mes-retours")) return;
  z.innerHTML = l.length ? `<div class="rt-liste">${l.map((r) => carteRetour(r, false)).join("")}</div>`
    : `<div class="rt-vide"><span class="rt-vide-ico" aria-hidden="true">${C.iconeRetour()}</span><p><b>Aucun retour envoyé</b>Un bug, une idée d'amélioration, un contenu à ajouter ou une erreur dans un cours : les réponses apparaissent ici.</p></div>`;
  z.querySelectorAll("[data-rt-img]").forEach((b) => (b.onclick = () => voirCapture(b.querySelector("img").src)));
  z.querySelectorAll("[data-rt-sup]").forEach((b) => (b.onclick = () => {
    const id = b.closest("[data-rt]").dataset.rt;
    confirmer("Retirer ce retour ?", "Le retour est supprimé définitivement.", "Retirer", async () => {
      try { await C.supprimerRetour(id); toast("Retour retiré"); remplirMesRetours(); } catch (e) { toast(C.messageErreur(e)); }
    });
  }));
  C.marquerRetoursVus(l.filter((r) => r.reponse && r.vu === false).map((r) => r.id));
}

function vueProfil() {
  const u = C.utilisateur();
  const st = statsLocales();
  const joues = outilsVisibles().filter((o) => C.scoreLocal(o.id) || maitriseModule(o.id) != null || C.estValide(o.id));
  const stats = `<dl class="stats-profil">
      <div><dt>QCM terminé${st.faits > 1 ? "s" : ""}</dt><dd>${st.faits}</dd></div>
      <div><dt>Réussite</dt><dd>${st.reussite == null ? "–" : st.reussite + " %"}</dd></div>
      <div><dt>À revoir</dt><dd>${questionsDues().length}</dd></div>
    </dl>`;
  const mesQcm = `<section class="bloc" aria-labelledby="t-mes-qcm"><div class="bloc-tete"><h2 id="t-mes-qcm">${u ? "Mes QCM" : "Sur cet appareil"}</h2></div>
      ${joues.length ? listeOutils(joues, { gerer: true }) : `<p class="sub">Les QCM terminés apparaîtront ici, avec le meilleur score de chacun.</p>`}</section>`;
  const tete = `<header class="page-tete page-tete-ligne"><div><h1>Profil</h1>${u ? `<p class="sub">Compte, progression et activité.</p>` : ""}</div>
      <a class="btn" href="#reglages">${ICONES.reglages}Réglages</a></header>`;
  const page = (html) => { vue.innerHTML = `<div class="page"><div class="page-corps">${tete}${html}</div></div>`; };
  if (!u) {
    page(`${C.compteEnAttente() ? `<div class="carte connexion"><h2>${C.horsConnexion() ? "Hors connexion" : "Connexion au compte…"}</h2><p>Votre session est enregistrée sur cet appareil : le compte réapparaît dès que le réseau répond. La progression continue d'être enregistrée ici.</p></div>` : C.comptesActifs ? formulaireConnexion() : `<div class="carte connexion"><h2>Comptes bientôt disponibles</h2><p>En attendant, la progression est enregistrée sur cet appareil.</p></div>`}
      ${stats}${mesQcm}`);
    if (C.comptesActifs && !C.compteEnAttente()) brancherConnexion();
    brancherLignes();
    return;
  }
  page(`<section class="carte profil-carte">${avatar(u)}
      <div class="profil-id"><b>${esc(u.nom)}</b>${u.email ? `<span>${esc(u.email)}</span>` : ""}${membrePremium() ? `<span class="profil-premium">${BADGE_PREMIUM}Vidéos de l'école et contenus réservés</span>` : ""}${u.expire ? `<span>Accès jusqu'au ${new Date(u.expire).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span>` : ""}</div>
      <button class="btn" type="button" id="btn-modifier">${ICONES.crayon}Modifier le profil</button>
    </section>
    ${stats}${mesQcm}
    <section class="bloc" aria-labelledby="t-mes-retours"><div class="bloc-tete"><h2 id="t-mes-retours">Mes retours</h2><button class="btn btn-sm" type="button" id="btn-retour">${C.iconeRetour()}Faire un retour</button></div>
      <div id="mes-retours"><p class="sub">Chargement…</p></div></section>`);
  $("#btn-modifier").onclick = modalProfil;
  $("#btn-retour").onclick = () => C.ouvrirRetour();
  remplirMesRetours();
  brancherLignes();
}

function modalProfil() {
  const u = C.utilisateur();
  if (!u) return;
  let choix = C.avatarSur(u.avatar);
  const photo = C.photoSure(u.photo);
  ouvrirModal(`<h3>Modifier le profil</h3>
    <form id="form-profil">
      <label class="sub" for="champ-nom">Nom affiché</label>
      <input class="champ" id="champ-nom" name="nom" maxlength="40" required>
      <span class="sub">Photo</span>
      <div class="photo-choix">
        <span class="photo-apercu" id="photo-apercu">${avatar({ ...u, avatar: null })}</span>
        <button class="btn" type="button" id="photo-importer">Importer une photo</button>
        ${C.imageSure(u.image) ? `<button class="btn" type="button" id="photo-retirer">Retirer</button>` : ""}
      </div>
      <span class="sub">Ou un avatar</span>
      <div class="emojis" id="emojis">
        <button type="button" class="texte-choix" data-a="" aria-pressed="${!choix}">${photo || C.imageSure(u.image) ? "Photo" : esc(initiale(u.nom))}</button>
        ${C.AVATARS.map((e) => `<button type="button" data-a="${e}" aria-pressed="${choix === e}">${e}</button>`).join("")}
      </div>
      <div class="modal-btns">
        <button class="btn btn-primary" type="submit">Enregistrer</button>
        <button class="btn" type="button" data-fermer>Annuler</button>
      </div>
    </form>`, (m) => {
    $("#champ-nom", m).value = u.nom;
    const boutons = m.querySelectorAll("#emojis button");
    boutons.forEach((b) => (b.onclick = () => {
      choix = b.dataset.a || null;
      boutons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    }));
    $("#photo-importer", m).onclick = async () => {
      const f = await choisirFichier();
      if (!f) return;
      try { await C.majImage(f); toast("Photo mise à jour"); modalProfil(); }
      catch (err) { toast(C.messageErreur(err)); }
    };
    $("#photo-retirer", m)?.addEventListener("click", async () => { await C.majImage(null); toast("Photo retirée"); modalProfil(); });
    $("#form-profil", m).onsubmit = async (e) => {
      e.preventDefault();
      const nom = $("#champ-nom", m).value.trim();
      const avant = C.avatarSur(u.avatar);
      fermerModal();
      if (nom && nom !== u.nom) await C.changerNom(nom);
      if (choix !== avant) await C.majAvatar(choix);
      toast("Profil mis à jour");
    };
  });
}

const LOGO_GOOGLE = `<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;

/* ---------- Maintenance : écran affiché à la place du site (réglée dans Admin ▸ Comptes ▸ Accès au site) ---------- */
let connexionAdmin = false; // « Se connecter » ouvert depuis l'écran de maintenance (admin ou compte qui entre malgré elle)
function vueMaintenance() {
  const m = C.ecranMaintenance(), u = C.utilisateur();
  if (connexionAdmin && !u) {
    vue.innerHTML = cadrePorte(`<div class="maint-connexion">${formulaireConnexion()}<button class="lien" type="button" id="maint-retour">Retour</button></div>`);
    brancherConnexion(vueMaintenance);
    $("#maint-retour").onclick = () => { connexionAdmin = false; vueMaintenance(); };
    return;
  }
  vue.innerHTML = cadrePorte(`<section class="acces-mdp maintenance" aria-labelledby="t-maint">
    ${m.image ? `<img class="maint-img" src="${esc(m.image)}" alt="">` : C.DESSIN_MAINTENANCE}
    <h2 id="t-maint">Site en maintenance</h2>
    <p>${esc(m.message || "Le site est momentanément fermé.")}</p>
    ${m.mdp ? `<form id="form-maint"><label class="champ-lab" for="maint-mdp">Mot de passe</label><input class="champ" id="maint-mdp" type="password" autocomplete="off" required>
      <p class="erreur" role="alert" hidden></p><button class="btn btn-primary btn-plein" type="submit">Entrer</button></form>` : ""}
    <div class="maintenance-pied">${u ? `<button class="lien" type="button" id="maint-sortir">Se déconnecter (${esc(u.nom)})</button>` : `<button class="lien" type="button" id="maint-admin">Se connecter</button>`}</div>
  </section>`);
  $("#maint-sortir")?.addEventListener("click", async () => { await C.deconnexion(true); route(); });
  $("#maint-admin")?.addEventListener("click", () => { connexionAdmin = true; vueMaintenance(); });
  const f = $("#form-maint");
  if (f) f.onsubmit = async (e) => {
    e.preventDefault();
    const err = $(".erreur", f), b = $("button", f), champ = $("input", f);
    b.disabled = true;
    let ok = false;
    try { ok = await C.ouvrirMaintenance(champ.value); err.textContent = "Mot de passe incorrect."; } catch { err.textContent = "Vérification impossible sur ce navigateur."; }
    b.disabled = false;
    if (!ok) { err.hidden = false; champ.select(); }
  };
}
/* ---------- Écran de connexion : le site est réservé aux membres connectés ---------- */
/** Cadre commun de la connexion, d'un accès refusé et de la maintenance : planche et présentation d'un côté, contenu de l'autre. */
function cadrePorte(contenu) {
  const credit = `<small class="porte-credit">Crâne adapté de BodyParts3D © 2008 DBCLS · <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/" target="_blank" rel="noopener">CC BY-SA 2.1 JP</a></small>`; // licence : visible ici, À propos étant réservé aux membres
  const large = matchMedia("(min-width: 900px)").matches;
  return `<div class="porte-page">
    <section class="porte-intro" aria-labelledby="t-porte">
      <span class="marque" aria-hidden="true"><img class="marque-eo" src="icones/eop.svg" alt="" width="38" height="38"><span class="marque-nom">ourLesNuls</span></span>
      <figure class="porte-planche"><img src="icones/gravure.webp" srcset="icones/gravure-mini.webp 252w, icones/gravure.webp 840w" sizes="(max-width:899px) 104px, 420px" width="840" height="800" alt="Crâne humain de trois quarts" decoding="async"></figure>
      <div><h1 id="t-porte">Révisions en ostéopathie</h1>
        <p>Fiches, annales et travaux pratiques, de la P1 à la P5.</p>${large ? credit : ""}</div>
    </section>
    <div class="porte-cote">${contenu}${large ? "" : credit}</div>
  </div>`;
}
function vuePorte() {
  const u = C.utilisateur(), refus = u ? C.refusAcces() : null;
  vue.innerHTML = cadrePorte(refus ? carteRefus(u, refus) : formulaireConnexion());
  if (refus) $("#btn-sortir-porte").onclick = async () => { await C.deconnexion(true); route(); };
  else brancherConnexion(vuePorte);
}
function carteRefus(u, r) {
  if (r.raison === "beta") return `<section class="carte connexion" aria-labelledby="t-refus"><h2 id="t-refus">Version bêta</h2><p>Cette adresse sert à essayer les nouveautés avant leur mise en ligne : elle est réservée à l'administrateur.</p><p class="sub">Compte : ${esc(u.email || u.nom)}</p>
    <a class="btn btn-plein" href="${esc(location.protocol + "//" + location.hostname.replace(/--beta-[a-z0-9]+/, "") + "/")}">Aller sur le site</a>
    <button class="btn" type="button" id="btn-sortir-porte">Se déconnecter</button></section>`;
  const titre = r.raison === "attente" ? "Accès en attente de validation" : r.raison === "suspendu" ? "Accès suspendu" : "Accès temporaire terminé";
  const texte = r.raison === "attente" ? "Votre compte est bien créé : l'administrateur du site doit maintenant valider votre accès. Réessayez un peu plus tard."
    : r.raison === "suspendu" ? "L'accès de ce compte a été suspendu par l'administrateur du site."
    : `Votre accès temporaire a pris fin le ${new Date(r.expire).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}. Pour le prolonger, contactez l'administrateur du site.`;
  return `<section class="carte connexion" aria-labelledby="t-refus"><h2 id="t-refus">${titre}</h2><p>${texte}</p><p class="sub">Compte : ${esc(u.email || u.nom)}</p>
    <button class="btn btn-plein" type="button" id="btn-sortir-porte">Se déconnecter</button></section>`;
}

function formulaireConnexion() {
  const ins = modeInscription;
  return `<section class="carte connexion" aria-labelledby="t-connexion">
    <h2 id="t-connexion">${ins ? "Créer un compte" : "Se connecter"}</h2>
    <p class="connexion-aide">${ins ? "Votre progression, vos favoris et vos révisions vous suivront sur tous vos appareils." : "Retrouvez votre progression, vos favoris et vos révisions sur tous vos appareils."}</p>
    <button class="btn btn-plein btn-google" type="button" id="btn-google">${LOGO_GOOGLE}Continuer avec Google</button>
    ${!C.appliAndroid() && navigateurIntegre ? `<p class="astuce">Pour utiliser Google, ouvrez d'abord le site dans Chrome ou Safari (menu ⋮ → « Ouvrir dans le navigateur »).</p>` : ""}
    <div class="sep">ou</div>
    <form id="form-email" novalidate>
      ${ins ? `<label class="champ-lab" for="cx-nom">Prénom ou pseudo</label><input class="champ" id="cx-nom" name="nom" maxlength="40" autocomplete="nickname">` : ""}
      <label class="champ-lab" for="cx-email">Adresse e-mail</label>
      <input class="champ" id="cx-email" name="email" type="email" placeholder="nom@exemple.fr" autocomplete="email" inputmode="email">
      <span class="champ-lab-ligne"><label class="champ-lab" for="cx-mdp">Mot de passe</label>${ins ? "" : `<button class="lien" type="button" id="btn-oubli">Mot de passe oublié ?</button>`}</span>
      <span class="champ-mdp"><input class="champ" id="cx-mdp" name="mdp" type="password"${ins ? ` placeholder="6 caractères minimum"` : ""} autocomplete="${ins ? "new-password" : "current-password"}"><button class="voir-mdp" type="button" id="btn-voir" aria-label="Afficher le mot de passe" aria-pressed="false">${ICONE_OEIL}</button></span>
      <button class="btn btn-primary btn-plein" type="submit">${ins ? "Créer mon compte" : "Se connecter"}</button>
    </form>
    <p class="erreur" id="erreur" role="alert" hidden></p>
    <p class="bascule">${ins ? "Déjà un compte ?" : "Pas encore de compte ?"}
      <button class="lien" type="button" id="btn-bascule">${ins ? "Se connecter" : "Créer un compte"}</button></p>
  </section>`;
}

const ICONE_OEIL = svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path class="barre" d="M4 4l16 16"/>');
function brancherConnexion(redessiner = vueProfil) {
  const form = $("#form-email"), google = $("#btn-google"), envoi = form.querySelector('button[type="submit"]');
  $("#btn-voir").onclick = (e) => {
    const visible = form.mdp.type === "password";
    form.mdp.type = visible ? "text" : "password";
    e.currentTarget.setAttribute("aria-pressed", String(visible));
    form.mdp.focus();
  };
  /** Compte reconnu, droits en cours de vérification : bouton touché « Connexion… », jusqu'à l'affichage du site. */
  const enCours = (bouton, texte = "Connexion…") => { google.disabled = envoi.disabled = true; bouton.lastChild.textContent = texte; };
  const erreur = (e) => {
    const p = $("#erreur");
    const m = C.messageErreur(e);
    p.textContent = m;
    p.hidden = !m;
  };
  google.onclick = async () => {
    erreur(null);
    try { await C.connexionGoogle(); enCours(google); } catch (e) { erreur(e); }
  };
  $("#btn-bascule").onclick = () => { modeInscription = !modeInscription; redessiner(); };
  $("#btn-oubli")?.addEventListener("click", async () => {
    const email = form.email.value.trim();
    if (!email) return erreur({ code: "app/email-requis" });
    try { await C.motDePasseOublie(email); toast("Si un compte existe pour cette adresse, un e-mail de réinitialisation vient d'être envoyé"); }
    catch (e) { erreur(e); }
  });
  form.onsubmit = async (ev) => {
    ev.preventDefault();
    erreur(null);
    const libelle = envoi.textContent;
    enCours(envoi, modeInscription ? "Création du compte…" : undefined);
    try {
      if (modeInscription) await C.inscriptionEmail(form.nom.value, form.email.value.trim(), form.mdp.value);
      else await C.connexionEmail(form.email.value.trim(), form.mdp.value);
      modeInscription = false;
    } catch (e) {
      erreur(e);
      google.disabled = envoi.disabled = false;
      envoi.textContent = libelle;
    }
  };
}

/* ---------- Réglages ---------- */
let invitInstall = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); invitInstall = e; majInviteInstall(); });
window.addEventListener("appinstalled", () => { invitInstall = null; noterInvite(true); fermerInviteInstall(); toast("Application installée"); });
const estInstallee = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true || C.appliAndroid();
const surIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

/* ---------- Proposition d'installation (1re visite sur téléphone) ----------
   Proposée seulement à un membre connecté (après la création de son compte).
   Android/Chrome : bouton « Installer » (invite native). iPhone/iPad : pas à pas Partager → Sur l'écran d'accueil.
   « Plus tard » : reproposée au plus 3 fois, une semaine plus tard. Toujours dispo dans Réglages ▸ Installer l'appli. */
const UA = navigator.userAgent;
const surIPad = /Macintosh/.test(UA) && navigator.maxTouchPoints > 1;          // iPadOS se présente comme un Mac
const surApple = surIOS || surIPad;
const surAndroid = /Android/i.test(UA);
const safariIOS = surApple && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(UA);
const ICONE_PARTAGE = svg('<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>');
const ICONE_AJOUT = svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>');
function etatInvite() { try { return JSON.parse(localStorage.getItem("install-propose")) || { n: 0, t: 0 }; } catch { return { n: 99, t: 0 }; } }
function noterInvite(fini) {
  const e = etatInvite();
  try { localStorage.setItem("install-propose", JSON.stringify({ n: fini ? 99 : e.n + 1, t: Date.now() })); } catch {}
}
function fermerInviteInstall() {
  const el = $("#invite-install");
  if (!el) return;
  el.classList.add("sortie");
  setTimeout(() => el.remove(), 250);
}
function contenuInvite() {
  if (navigateurIntegre) return {
    texte: "Pour l'installer, ouvrez d'abord le site dans votre navigateur : menu <b>⋯</b> → « Ouvrir dans le navigateur ».",
    bouton: `<button class="btn btn-primary" type="button" data-inv="copier">Copier le lien</button>`,
  };
  if (surApple) return {
    texte: safariIOS ? "Ajoutez-la à votre écran d'accueil en trois étapes :" : "Ajoutez-la à votre écran d'accueil (si l'option n'apparaît pas, ouvrez le site dans Safari) :",
    etapes: [
      `Touchez <span class="inv-ico">${ICONE_PARTAGE}</span> <b>Partager</b>${safariIOS ? (surIPad ? " en haut" : " en bas de Safari") : ""}`,
      `Choisissez <span class="inv-ico">${ICONE_AJOUT}</span> <b>Sur l'écran d'accueil</b> (faites défiler si besoin)`,
      `Touchez <b>Ajouter</b> en haut à droite`,
    ],
    fleche: safariIOS && !surIPad,
  };
  if (invitInstall) return { texte: "Une icône sur votre écran d'accueil, en plein écran, même hors connexion.", bouton: `<button class="btn btn-primary" type="button" data-inv="installer">Installer</button>` };
  return {
    texte: "Ajoutez-la à votre écran d'accueil :",
    etapes: [`Ouvrez le menu <b>⋮</b> du navigateur`, `Touchez <b>Installer l'application</b> ou <b>Ajouter à l'écran d'accueil</b>`],
  };
}
function dessinerInvite(el) {
  const c = contenuInvite();
  el.classList.toggle("avec-fleche", !!c.fleche);
  el.innerHTML = `<img class="inv-icone" src="icones/icone-192.png?v=2" alt="" width="52" height="52">
    <div class="inv-corps">
      <b>Installer EOPour les nuls sur votre téléphone</b>
      <p>${c.texte}</p>
      ${c.etapes ? `<ol class="inv-etapes">${c.etapes.map((e) => `<li>${e}</li>`).join("")}</ol>` : ""}
      <div class="inv-btns">${c.bouton || ""}<button class="btn" type="button" data-inv="plus-tard">Plus tard</button></div>
    </div>
    <button class="icon-btn inv-fermer" type="button" data-inv="plus-tard" aria-label="Fermer">${ICONE.fermer}</button>`;
  el.querySelectorAll("[data-inv]").forEach((b) => (b.onclick = async () => {
    const a = b.dataset.inv;
    if (a === "plus-tard") { noterInvite(false); return fermerInviteInstall(); }
    if (a === "copier") { try { await navigator.clipboard.writeText(lienSite()); toast("Lien copié"); } catch { toast(lienSite()); } return; }
    if (a === "installer" && invitInstall) {
      invitInstall.prompt();
      const choix = await invitInstall.userChoice.catch(() => null);
      invitInstall = null;
      noterInvite(choix?.outcome === "accepted");
      fermerInviteInstall();
    }
  }));
}
/** L'invite Android arrive parfois après l'affichage : on remplace les étapes par le bouton. */
function majInviteInstall() { const el = $("#invite-install"); if (el && surAndroid) dessinerInvite(el); }
let invitePrevue = false;
function proposerInstallation() {
  if (invitePrevue) return;
  if (estInstallee() || !(surApple || surAndroid)) return;
  const e = etatInvite();
  if (e.n >= 3 || Date.now() - e.t < 7 * 864e5) return;
  const montrer = () => {
    if (modal.open) return modal.addEventListener("close", () => setTimeout(montrer, 800), { once: true });
    if ($("#invite-install") || estInstallee()) return;
    const el = document.createElement("aside");
    el.id = "invite-install";
    el.className = "invite-install";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Installer l'application");
    dessinerInvite(el);
    document.body.append(el);
  };
  invitePrevue = true;
  setTimeout(montrer, 3000); // laisser d'abord découvrir l'accueil
}

async function installer() {
  if (estInstallee()) return toast("L'application est déjà installée");
  if (invitInstall) {
    invitInstall.prompt();
    await invitInstall.userChoice.catch(() => {});
    invitInstall = null;
    return;
  }
  ouvrirModal(`<h3>Installer l'application</h3>
    <p>${surIOS
      ? "Dans Safari, touchez le bouton Partager (le carré avec une flèche), puis « Sur l'écran d'accueil »."
      : "Ouvrez le menu du navigateur (⋮), puis « Installer l'application » ou « Ajouter à l'écran d'accueil »."}</p>
    <div class="modal-btns"><button class="btn btn-primary" type="button" data-fermer>OK</button></div>`);
}

function modalSuppression() {
  const google = C.compteViaGoogle();
  ouvrirModal(`<h3>Supprimer votre compte ?</h3>
    <p>Votre compte et toute la progression qui y est enregistrée seront effacés définitivement.
      ${google ? "Google vous demandera de confirmer votre identité." : "Saisissez votre mot de passe pour confirmer."}</p>
    <form id="form-suppr">
      ${google ? "" : `<input class="champ" name="mdp" type="password" placeholder="Mot de passe" autocomplete="current-password">`}
      <p class="erreur" id="erreur-suppr" role="alert" hidden></p>
      <div class="modal-btns">
        <button class="btn btn-danger" type="submit">Supprimer définitivement</button>
        <button class="btn" type="button" data-fermer>Annuler</button>
      </div>
    </form>`, (m) => {
    const f = $("#form-suppr", m);
    f.onsubmit = async (e) => {
      e.preventDefault();
      const bouton = f.querySelector('button[type="submit"]');
      bouton.disabled = true;
      try {
        await C.supprimerCompte(f.mdp?.value);
        fermerModal();
        toast("Compte supprimé");
        location.hash = "#profil";
      } catch (err) {
        const p = $("#erreur-suppr", m);
        const msg = C.messageErreur(err);
        p.textContent = msg;
        p.hidden = !msg;
        bouton.disabled = false;
      }
    };
  });
}

const ACTIONS = {
  profil: modalProfil,
  calendrier: () => choisirCalendrier(),
  uid: async () => {
    const u = C.utilisateur();
    try { await navigator.clipboard.writeText(u.uid); toast("Identifiant copié"); } catch { toast(u.uid); }
  },
  sortir: async () => {
      const fin = () => { toast("Déconnexion effectuée"); location.hash = "#profil"; };
      try { await C.deconnexion(); fin(); }
      catch (e) {
        if (e.code !== "app/non-envoye") return toast(C.messageErreur(e) || "Déconnexion impossible");
        confirmer("Se déconnecter sans enregistrer ?", "Connexion internet indisponible : les dernières réponses de cet appareil ne sont pas encore dans le compte. La déconnexion les effacerait.", "Se déconnecter", async () => { await C.deconnexion(true); fin(); });
      }
    },
  reset: () => confirmer(
    "Réinitialiser votre progression ?",
    `Vos meilleurs scores, vos révisions et vos jours d'activité seront effacés${C.utilisateur() ? ", sur cet appareil et sur votre compte" : ""}. Vos favoris sont conservés.`,
    "Réinitialiser",
    async () => {
      const ok = await C.reinitialiserProgression();
      toast(ok ? "Progression réinitialisée" : "Progression effacée sur cet appareil (compte injoignable)");
      route();
    }),
  supprimer: modalSuppression,
  installer,
  essaiNotif: async () => {
    if (!("Notification" in window) || !navigator.serviceWorker) return toast("Notifications non prises en charge par ce navigateur");
    try {
      let p = Notification.permission;
      if (p === "default") p = await Notification.requestPermission();
      if (p !== "granted") return toast("Notifications bloquées : les autoriser dans les réglages du navigateur (Paramètres du site ▸ Notifications)");
      const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, non) => setTimeout(() => non(new Error("sw")), 8000))]);
      await reg.showNotification("Il reste 10 min", { body: "Exemple · fin à 12 h 30", tag: "essai", renotify: true, icon: "icones/icone-192.png?v=2", badge: "icones/badge-96.png", vibrate: [120, 80, 120] });
      toast("Aperçu envoyé : si rien n'apparaît, vérifier les notifications de l'appli dans les paramètres Android (catégories et mode Ne pas déranger)");
    } catch (e) { toast("Aperçu impossible : " + (e && e.name === "Error" && e.message === "sw" ? "service de l'appli pas prêt, recharger la page" : (e && e.message) || "erreur")); }
  },
  partager: () => partager("EOPour les nuls", lienSite()),
  defauts: () => { R.reinitialiser(); toast("Réglages par défaut rétablis"); route(); },
};

/* Réglages ▸ Hors connexion : interrupteur et avancement (hors-ligne.js ; téléchargement dans sw.js) */
const enMo = (o) => (o / 1e6).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " Mo";
function brancherHorsLigne(H) {
  const b = $("#hl-inter"), z = $("#hl-etat");
  if (!b || !z) return;
  if (!H.possible() || C.observation()) { $("#hors-ligne").previousElementSibling.remove(); $("#hors-ligne").remove(); return; }
  const quand = (t) => { const d = new Date(t), h = d.toLocaleTimeString("fr-FR", { hour: "numeric", minute: "2-digit" }).replace(":", " h "); return (jourIso(t) === jourIso(Date.now()) ? "aujourd'hui" : "le " + d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })) + " à " + h; };
  const dessiner = (e) => {
    if (!z.isConnected) return;
    b.setAttribute("aria-checked", String(e.actif));
    z.hidden = !e.actif;
    if (!e.actif) return;
    const bouton = (t) => `<button class="btn btn-sm" type="button" data-hl>${t}</button>`;
    z.innerHTML = e.phase === "telechargement"
      ? `<p>${e.total ? `Téléchargement : ${enMo(e.octets)} sur ${enMo(e.total)}` : "Vérification…"}</p><span class="jauge"><i style="width:${e.total ? Math.round(100 * e.octets / e.total) : 4}%"></i></span>`
      : e.phase === "erreur" ? `<p class="erreur">${esc(/^Connexion/.test(e.message) ? e.message : "Téléchargement interrompu. Il reprendra à la prochaine ouverture.")}</p>${bouton("Réessayer")}`
      : e.pret ? `<p class="hl-ok">${ICONES.coche}<span><b>Disponible hors connexion</b> · ${enMo(e.taille)}${e.vu ? `<small>À jour, vérifié ${quand(e.vu)}</small>` : ""}</span></p>${bouton("Vérifier")}`
      : `<p>${e.economie ? "En attente : économie de données activée sur cet appareil." : "Pas encore téléchargé."}</p>${bouton("Télécharger")}`;
    const t = z.querySelector("[data-hl]");
    if (t) t.onclick = () => H.telecharger(true);
  };
  const fin = H.suivre((e) => (z.isConnected ? dessiner(e) : fin()));
  H.relireEtat().then(dessiner);
  b.onclick = () => {
    const oui = b.getAttribute("aria-checked") !== "true";
    R.ecrire("horsLigne", oui);
    dessiner(H.lireEtat());
    if (oui) H.telecharger(true); else H.effacer().then(() => toast("Copie effacée de l'appareil"));
  };
}

let notifEtat = ""; // dernier échec d'activation de la notification de fin de cours, gardé à l'écran
function vueReglages() {
  const r = R.lire();
  const u = C.utilisateur();
  const seg = (cle, options) => `<div class="segmente" role="group">${options.map(([v, l]) =>
    `<button type="button" data-reglage="${cle}" data-valeur="${esc(JSON.stringify(v))}" aria-pressed="${r[cle] === v}">${l}</button>`).join("")}</div>`;
  const texte = (titre, detail) => `<span class="ligne-txt"><b>${titre}</b>${detail ? `<small>${detail}</small>` : ""}</span>`;
  const inter = (cle, ico, titre, detail) => `<button class="ligne" type="button" role="switch" data-inter="${cle}" aria-checked="${r[cle] !== false}">
      <span class="ligne-ico" aria-hidden="true">${ico}</span>${texte(titre, detail)}<span class="interrupteur"></span></button>`;
  const action = (nom, ico, titre, detail, classe = "") => `<button class="ligne ${classe}" type="button" data-action="${nom}">
      <span class="ligne-ico" aria-hidden="true">${ico}</span>${texte(titre, detail)}<span class="chevron" aria-hidden="true">›</span></button>`;

  let compte;
  if (u) {
    compte = `<div class="ligne"><span class="ligne-ico" aria-hidden="true">${ICONE.user}</span>${texte(esc(u.nom), esc(u.email || ""))}</div>
      ${action("profil", ICONES.crayon, "Modifier le profil", "Nom, photo et avatar")}
      ${jeSuisAdmin ? "" : action("calendrier", ICONES.calendrier, "Calendrier", "Emploi du temps de l'accueil : " + esc(nomCal(C.monCalendrier())))}
      ${action("uid", ICONES.badge, "Identifiant du compte", `${esc(u.uid)} · copier`)}
      ${action("sortir", ICONES.sortie, "Se déconnecter")}`;
  } else if (C.compteEnAttente()) {
    compte = `<div class="ligne"><span class="ligne-ico" aria-hidden="true">${ICONE.user}</span>${texte("Compte en attente du réseau", "Session enregistrée sur cet appareil")}</div>`;
  } else if (C.comptesActifs) {
    compte = `<a class="ligne" href="#profil"><span class="ligne-ico" aria-hidden="true">${ICONE.user}</span>${texte("Se connecter ou créer un compte", "Pour retrouver votre progression sur tous vos appareils")}<span class="chevron" aria-hidden="true">›</span></a>`;
  } else {
    compte = `<div class="ligne"><span class="ligne-ico" aria-hidden="true">${ICONE.user}</span>${texte("Comptes bientôt disponibles")}</div>`;
  }

  // notification « Il reste 10 min » avant la fin des cours (demande du 08/12/2026), propre à l'appareil
  let notifs = "";
  if (u && !C.observation()) {
    const possible = C.notifFinPossible(), permis = possible === "ok" && C.permissionNotif() === "granted";
    const actif = !!r.notifFin && permis, annOn = (r.notifAnn == null ? !!r.notifFin : !!r.notifAnn) && permis;
    const detail = possible === "ios" ? (estInstallee() ? "Nécessite iOS 16.4 ou plus récent." : "Sur iPhone : ajouter d'abord le site à l'écran d'accueil (Partager ▸ Sur l'écran d'accueil), puis activer l'option depuis l'icône.")
      : possible === "refuse" ? "Notifications bloquées pour ce site dans les réglages du navigateur."
      : possible === "non" ? "Ce navigateur ne permet pas les notifications."
      : "« Il reste 30 min », puis 20 et 10 min avant la fin de chaque cours de votre calendrier, sur cet appareil.";
    notifs = `<h2>Notifications</h2>
    <div class="groupe">
      <button class="ligne" type="button" role="switch" id="notif-fin" aria-checked="${actif}"${possible === "ok" ? "" : ' aria-disabled="true"'}>
        <span class="ligne-ico" aria-hidden="true">${ICONES.cloche}</span>${texte("Fin de cours", detail)}<span class="interrupteur"></span></button>
      <p class="notif-etat" id="notif-etat" role="status" aria-live="polite"${notifEtat ? "" : " hidden"}>${esc(notifEtat)}</p>
      <button class="ligne" type="button" role="switch" id="notif-ann" aria-checked="${annOn}"${possible === "ok" ? "" : ' aria-disabled="true"'}>
        <span class="ligne-ico" aria-hidden="true">${ICONES.megaphone}</span>${texte("Annonces", possible === "ok" ? "Messages de l'administration (changement de salle, cours annulé, nouveauté du site), sur cet appareil." : detail)}<span class="interrupteur"></span></button>
      ${(actif || annOn) && !C.appliAndroid() ? action("essaiNotif", ICONES.etincelle, "Voir un aperçu", "Notification d'exemple sur cet appareil") : ""}
    </div>`;
  }

  vue.innerHTML = `<div class="page"><div class="page-corps">
  <nav class="ariane" aria-label="Fil d'Ariane"><a href="#profil">Profil</a><span aria-hidden="true">›</span><span>Réglages</span></nav>
  <header class="page-tete"><h1>Réglages</h1><p class="sub">Apparence, options des QCM, compte et données.</p></header>
  <div class="reglages">
    <h2>Compte</h2>
    <div class="groupe">${compte}</div>

    ${notifs}

    <h2>Hors connexion</h2>
    <div class="groupe" id="hors-ligne">
      <button class="ligne" type="button" role="switch" id="hl-inter" aria-checked="false">
        <span class="ligne-ico" aria-hidden="true">${ICONES.telecharger}</span>${texte("Garder le site sur cet appareil", "Cours, fiches, QCM, schémas, crâne 3D et calendrier sans connexion (environ 9 Mo)." + (C.estPremium() ? " Les vidéos de l'école demandent une connexion." : ""))}<span class="interrupteur"></span></button>
      <div class="hl-etat" id="hl-etat" role="status" hidden></div>
    </div>

    <h2>Apparence</h2>
    <div class="groupe">
      <div class="ligne colonne">${texte("Thème", "« Auto » suit le réglage clair ou sombre de l'appareil.")}${seg("theme", [["clair", "Clair"], ["papier", "Papier"], ["menthe", "Menthe"], ["auto", "Auto"], ["sombre", "Sombre"], ["oled", "OLED"], ["nuit", "Nuit bleue"]]).replace('class="segmente"', 'class="segmente grille-themes"')}</div>
      <div class="ligne colonne">${texte("Taille du texte", "Agrandit ou réduit tout le texte du site.")}
        <div class="curseur"><span aria-hidden="true" style="font-size: .8rem;">A</span><input type="range" id="taille-texte" min="85" max="140" step="5" value="${r.texte}" aria-label="Taille du texte"><span aria-hidden="true" style="font-size: 1.35rem;">A</span><output id="taille-val">${r.texte} %</output></div></div>
      ${inter("animations", ICONES.etincelle, "Animations")}
    </div>

    <h2>Performances</h2>
    <div class="groupe">
      <div class="ligne colonne">${texte("Mode économie", `Pour un appareil peu puissant ou une connexion limitée : polices de l'appareil, sans effets de transparence, crâne 3D allégé. Toutes les fonctions restent disponibles.${r.economie === "auto" ? (R.appareilLeger() ? " Actif sur cet appareil." : " Inactif sur cet appareil.") : ""}`)}${seg("economie", [["auto", "Automatique"], ["on", "Activé"], ["off", "Désactivé"]])}</div>
    </div>

    <h2>QCM</h2>
    <div class="groupe">
      <div class="ligne colonne">${texte("Correction", "« À la fin » correspond au mode examen : toute la correction détaillée s'affiche à la fin de la série.")}
        ${seg("correction", [["immediate", "Après chaque question"], ["fin", "À la fin"]])}</div>
      <div class="ligne colonne">${texte("Chrono par question", "À zéro, la question est validée telle quelle.")}
        ${seg("chrono", [[0, "Sans"], [30, "30 s"], [60, "60 s"], [90, "90 s"]])}</div>
      ${inter("melangerQuestions", ICONES.melanger, "Mélanger les questions")}
      ${inter("melangerChoix", ICONES.liste, "Mélanger les propositions")}
      ${inter("vibrations", ICONES.vibreur, "Vibrations", "Bonne ou mauvaise réponse (Android)")}
    </div>

    <h2>Progression</h2>
    <div class="groupe">
      ${action("reset", ICONE_REVOIR, "Réinitialiser ma progression", `Scores, révisions et jours d'activité${u ? ", aussi sur votre compte" : ""}`, "danger")}
      ${u ? action("supprimer", ICONES.poubelle, "Supprimer mon compte", "Compte et données, définitivement", "danger") : ""}
    </div>

    <h2>Application</h2>
    <div class="groupe">
      ${action("installer", ICONES.installer, "Installer l'application", estInstallee() ? "Déjà installée" : "Icône sur l'écran d'accueil, en plein écran")}
      ${action("partager", ICONE_PARTAGE, "Partager le site")}
      ${action("defauts", ICONES.reglages, "Rétablir les réglages par défaut")}
    </div>

    <h2>À propos</h2>
    <div class="groupe">
      <a class="ligne" href="#a-propos"><span class="ligne-ico" aria-hidden="true">${ICONES.info}</span>${texte("À propos du site", "Crédits, données et confidentialité")}<span class="chevron" aria-hidden="true">›</span></a>
      <div class="ligne"><span class="ligne-ico" aria-hidden="true">${ICONE_VERROU}</span>${texte("Vos données", "Sans compte, tout reste sur cet appareil. Avec un compte, la progression est enregistrée dans une base hébergée à Paris et seul l'administrateur du site voit la liste des membres. Tout peut être effacé depuis cette page.")}</div>
      <div class="ligne"><span class="ligne-ico" aria-hidden="true"><img class="marque-eo marque-eo-mini" src="icones/eop.svg" alt=""></span>${texte("EOPour les nuls", "Version 19 · plateforme de révision entre étudiants")}</div>
    </div>
  </div></div></div>`;

  vue.querySelectorAll("[data-reglage]").forEach((b) => (b.onclick = () => {
    const cle = b.dataset.reglage;
    R.ecrire(cle, JSON.parse(b.dataset.valeur));
    vue.querySelectorAll(`[data-reglage="${cle}"]`).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));
  $("#taille-texte").addEventListener("input", (e) => {
    const v = R.ecrire("texte", Number(e.target.value)).texte;
    $("#taille-val").textContent = v + " %";
  });
  vue.querySelectorAll("[data-inter]").forEach((b) => (b.onclick = () => {
    const actif = b.getAttribute("aria-checked") !== "true";
    R.ecrire(b.dataset.inter, actif);
    b.setAttribute("aria-checked", String(actif));
  }));
  import("./hors-ligne.js?v=c9798210").then(brancherHorsLigne).catch(() => {});
  const na = $("#notif-ann");
  if (na) na.onclick = async () => {
    if (na.getAttribute("aria-disabled") === "true") return toast(na.querySelector("small").textContent);
    if (na.getAttribute("aria-busy") === "true") return;
    const activer = na.getAttribute("aria-checked") !== "true";
    na.setAttribute("aria-busy", "true");
    const etat = $("#notif-etat");
    const dire = (t, erreur) => { etat.hidden = false; etat.textContent = t; etat.classList.toggle("erreur", !!erreur); };
    if (activer) {
      const permission = C.demanderNotif();
      try { await C.activerNotifFin(permission, dire, { ann: true }); R.ecrire("notifAnn", true); notifEtat = ""; toast("Annonces activées"); }
      catch (e) { notifEtat = e.message || "Activation impossible"; na.removeAttribute("aria-busy"); dire(notifEtat, true); return; }
    } else {
      R.ecrire("notifAnn", false);
      await C.desactiverNotif({ ann: false });
      toast("Annonces désactivées");
    }
    vueReglages();
  };
  const nf = $("#notif-fin");
  if (nf) nf.onclick = async () => {
    if (nf.getAttribute("aria-disabled") === "true") return toast(nf.querySelector("small").textContent);
    if (nf.getAttribute("aria-busy") === "true") return;
    const activer = nf.getAttribute("aria-checked") !== "true";
    nf.setAttribute("aria-busy", "true");
    const etat = $("#notif-etat");
    const dire = (t, erreur) => { etat.hidden = false; etat.textContent = t; etat.classList.toggle("erreur", !!erreur); };
    if (activer) {
      const permission = C.demanderNotif(); // demandée au clic (obligatoire sur iPhone)
      try { await C.activerNotifFin(permission, dire, { fin: true }); R.ecrire("notifFin", true); notifEtat = ""; toast("Notification de fin de cours activée"); }
      catch (e) { R.ecrire("notifFin", false); notifEtat = e.message || "Activation impossible"; nf.removeAttribute("aria-busy"); dire(notifEtat, true); return; }
    } else {
      R.ecrire("notifFin", false);
      await C.desactiverNotif({ fin: false });
      toast("Notification de fin de cours désactivée");
    }
    vueReglages();
  };
  vue.querySelectorAll("[data-action]").forEach((b) => (b.onclick = () => ACTIONS[b.dataset.action]?.()));
}

/* ---------- À propos : le site, son fonctionnement, les données ---------- */
function vueAPropos() {
  vue.innerHTML = `<div class="page"><div class="page-corps">
    <header class="page-tete"><h1>À propos</h1></header>
    <section class="bloc" aria-labelledby="t-ap-contenus"><h2 id="t-ap-contenus" class="ap-h2">Crédits et licences</h2>
      <div class="carte ap-texte">
        <p>Planches du Duodénum (appareil digestif, villosités intestinales) : <a href="https://smart.servier.com/" target="_blank" rel="noopener">Servier Medical Art</a> (Laboratoires Servier), sous licence <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a> ; numéros et légendes françaises ajoutés pour le site.</p>
        <p>Illustrations de la Physiologie du SN (neurone, synapse, nerf, moelle, encéphale, méninges) : <a href="https://smart.servier.com/" target="_blank" rel="noopener">Servier Medical Art</a> (Laboratoires Servier), sous licence <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.fr" target="_blank" rel="noopener">CC BY-SA 3.0</a> ; légendes françaises ajoutées pour le site.</p>
        <p>Illustrations de la Physiologie endocrinienne, urinaire et reproduction (rein, néphron, vessie, glandes, appareils génitaux, cellules, cycle) : <a href="https://smart.servier.com/" target="_blank" rel="noopener">Servier Medical Art</a> (Laboratoires Servier), sous licence <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a> ; images recadrées ou assemblées, numéros, repères et légendes françaises ajoutés pour le site.</p>
        <p>Illustrations de l'Anatomie du SNC (planches à légender) : <a href="https://smart.servier.com/" target="_blank" rel="noopener">Servier Medical Art</a> (Laboratoires Servier), sous licence <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.fr" target="_blank" rel="noopener">CC BY-SA 3.0</a> ; <a href="https://commons.wikimedia.org/wiki/File:Brain_human_normal_inferior_view_with_labels_en.svg" target="_blank" rel="noopener">Patrick J. Lynch</a>, sous licence <a href="https://creativecommons.org/licenses/by/2.5/deed.fr" target="_blank" rel="noopener">CC BY 2.5</a> ; <a href="https://commons.wikimedia.org/wiki/File:Blausen_0896_Ventricles_Brain.png" target="_blank" rel="noopener">Blausen Medical</a>, sous licence <a href="https://creativecommons.org/licenses/by/3.0/deed.fr" target="_blank" rel="noopener">CC BY 3.0</a> (Wikimedia Commons). Légendes d'origine retirées, traits et numéros ajoutés pour le site. Schémas du cours et des sujets de M. Tibessart reproduits avec l'accord de l'enseignant, lettres remplacées par des cases.</p>
        <p>Schémas de l'Anatomie du SNC de P2 (métamère, faisceaux de la moelle, capsule interne, voies motrices, artères, polygone de Willis, sinus veineux) : schémas du cours de M. Tibessart reproduits avec l'accord de l'enseignant, légendes remplacées par des cases.</p>
        <p>Illustrations de l'Anatomie musculo-squelettique (planches à légender, muscles, pronosupination, rotation de l'atlas) : images calculées pour le site à partir du modèle <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html" target="_blank" rel="noopener">BodyParts3D</a>, © The Database Center for Life Science, sous licence <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a> ; structures choisies, recalées et colorées, numéros et légendes françaises ajoutés pour le site.</p>
        <p>Ostéopathie crânienne : techniques et théorie rédigées d'après les cours et la présentation de M. Fabre, avec l'accord de l'enseignant. Crâne en 3D tiré de <a href="https://lifesciencedb.jp/bp3d/" target="_blank" rel="noopener">BodyParts3D</a> (© 2008 Life Science Integrated Database Center), sous licence <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.fr" target="_blank" rel="noopener">CC BY-SA 2.1 Japon</a> ; maillages simplifiés, sutures, repères et mouvements calculés pour le site ; planches des fiches, gravure de l'écran de connexion et de l'aperçu des liens partagés dessinées à partir de ce modèle. Illustrations du crâne de <a href="https://smart.servier.com" target="_blank" rel="noopener">Servier Medical Art</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>), légendes ajoutées.</p>
        <p>Histoire et concept : gravures et photographies anciennes, recadrées pour le site. <a href="https://wellcomecollection.org/" target="_blank" rel="noopener">Wellcome Collection</a>, domaine public : crâne de cheval (1877, détouré), saignée d'après J. Gillray (1804), John Wesley, Benjamin Rush par W. S. Leney d'après T. Sully (1814), carte des États libres et esclavagistes (1856), artères et veines (1806, montage de deux figures), écureuils par J. Bower d'après J. Stewart, os temporal (1852), dure-mère par W. H. Lizars (vers 1827) ; Abraham Lincoln d'après M. Brady (1864), sous licence <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>. <a href="https://www.loc.gov/pictures/" target="_blank" rel="noopener">Library of Congress</a>, sans restriction connue : A. T. Still (1914), Andrew Jackson, « American Progress » d'après J. Gast (1873), « Gold Mining in California » de Currier &amp; Ives (vers 1871). <a href="https://archive.org/details/autobiographyand00stiliala" target="_blank" rel="noopener">Internet Archive</a>, domaine public : portraits et dessins de l'autobiographie de Still (1897), brochure de l'American School of Osteopathy (1899-1900), portrait de J. M. Littlejohn (« Chicago: Its History and Its Builders », 1912).</p>
        <p>Icônes des matières : <a href="https://healthicons.org/" target="_blank" rel="noopener">Health Icons</a> (Resolve to Save Lives), domaine public (<a href="https://creativecommons.org/publicdomain/zero/1.0/deed.fr" target="_blank" rel="noopener">CC0 1.0</a>) ; main : <a href="https://lucide.dev/" target="_blank" rel="noopener">Lucide</a>, sous <a href="icones/LICENCE-LUCIDE.txt" target="_blank" rel="noopener">licence ISC</a> ; duodénum, atome, fiche, QCM et boîte dessinés pour le site.</p>
        <p>Police de caractères : <a href="https://rsms.me/inter/" target="_blank" rel="noopener">Inter</a> (The Inter Project Authors), sous <a href="polices/LICENCE.txt" target="_blank" rel="noopener">licence SIL OFL 1.1</a>.</p>
      </div></section>
    <section class="bloc" aria-labelledby="t-ap-donnees"><h2 id="t-ap-donnees" class="ap-h2">Données et confidentialité</h2>
      <div class="carte ap-texte">
        <p>Sans compte, la progression reste sur cet appareil. Avec un compte, le nom, l'adresse e-mail et la photo sont gérés par Firebase (Google) ; les scores, révisions, favoris et jours d'activité sont stockés dans une base hébergée à Paris.</p>
        <p>Pour la sécurité du site, chaque connexion et chaque activité (date et heure, pages consultées, scores, appareil, navigateur, adresse IP et ville approximative) sont enregistrées dans l'historique du compte, visible par l'administrateur seul et effacé après 90 jours. L'adresse IP et la ville sont obtenues auprès du service ipapi.co (ou ipwho.is).</p>
        <p>Notifications de fin de cours et annonces (options des Réglages) : l'adresse d'envoi fournie par le navigateur (Google, Apple ou Mozilla) et le calendrier suivi sont enregistrés pour chaque appareil abonné, puis effacés quand les deux options sont désactivées, à la déconnexion ou à la suppression du compte. Les notifications partent de Firebase (Google) ; l'administrateur peut aussi envoyer un message à un compte par ce moyen.</p>
        <p>L'heure de dernière activité de chaque compte (signe de vie toutes les 3 minutes quand le site est ouvert) permet à l'administrateur de voir qui est connecté ; elle est effacée avec le compte.</p>
        <p>Lorsque l'inscription est soumise à validation, le nom et l'adresse e-mail d'une nouvelle inscription sont transmis à l'administrateur par e-mail, via le service Web3Forms, afin qu'il valide l'accès.</p>
        <p>Retours (bouton « Faire un retour ») : le message, la capture éventuelle, le nom du membre, la page ouverte et le type d'appareil (téléphone ou ordinateur, système, navigateur, taille de l'écran) sont enregistrés pour l'administrateur, qui peut répondre ; une copie peut lui être envoyée par e-mail via Web3Forms. Chaque membre voit ses retours dans Profil ▸ Mes retours et peut retirer ceux qui ne sont pas encore traités.</p>
        <p>Seul l'administrateur du site voit la liste des membres et leur progression. La progression peut être réinitialisée et le compte supprimé à tout moment, depuis les Réglages.</p>
      </div></section>
  </div></div>`;
}

/* ---------- Petites fonctions communes ---------- */
function depuis(t) {
  if (!t) return "jamais vu";
  const min = Math.round((Date.now() - t) / 60000);
  if (min < 2) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const j = Math.round(h / 24);
  return j < 30 ? `il y a ${j} j` : new Date(t).toLocaleDateString("fr-FR");
}
/** Ouvre le sélecteur de fichiers (à appeler pendant un clic) ; renvoie le fichier choisi ou null. */
function choisirFichier(accept = "image/*") {
  return new Promise((ok) => {
    const i = document.createElement("input");
    i.type = "file";
    i.accept = accept;
    i.onchange = () => ok(i.files[0] || null);
    i.addEventListener("cancel", () => ok(null));
    i.click();
  });
}
const jourIso = (ms) => new Date(ms).toLocaleDateString("sv-SE");

/* ---------- Administration : admin.js, chargé au premier besoin et seulement par l'administrateur ----------
   Les membres ne téléchargent pas ce fichier. Il reprend les fonctions de l'appli sous le nom « appli » (carte d'import d'index.html) : même
   adresse que celle de la page, donc jamais une deuxième copie de l'appli, même si une mise en ligne a lieu pendant que la page est ouverte. */
let moduleAdmin = null;
/** Feuille admin.css, posée une fois ; sans elle (réseau coupé), l'administration s'ouvre quand même. */
const styleAdmin = () => new Promise((fini) => {
  if ($("#style-admin")) return fini();
  const css = document.createElement("link");
  css.id = "style-admin"; css.rel = "stylesheet"; css.href = "admin.css?v=9e70e693";
  css.onload = css.onerror = fini;
  document.head.append(css);
});
const chargerAdmin = () => (moduleAdmin ||= Promise.all([import("./admin.js?v=c20bb3df"), styleAdmin()]).then(([m]) => m).catch((e) => { moduleAdmin = null; throw e; }));
/** Fonction de l'administration, appelée comme si elle était ici ; ecran = page entière (abandonnée si une autre page s'est ouverte entre-temps). */
const parAdmin = (nom, ecran) => async (...a) => {
  const r = rendu;
  let m;
  try { m = await chargerAdmin(); }
  catch (e) {
    console.warn("Administration non chargée :", e.message);
    if (!ecran || r === rendu) toast(C.horsConnexion() ? "Administration : connexion internet nécessaire" : "Administration indisponible : actualiser la page");
    return;
  }
  if (!ecran || r === rendu) return m[nom](...a);
};
const formEvenement = parAdmin("formEvenement"), formImportCal = parAdmin("formImportCal"), gererCalendriers = parAdmin("gererCalendriers"), supprimerEvenement = parAdmin("supprimerEvenement"),
  formMaintenance = parAdmin("formMaintenance"), placerOutil = parAdmin("placerOutil"), formNouvelOutil = parAdmin("formNouvelOutil"), paletteAdmin = parAdmin("paletteAdmin"),
  vueAdmin = parAdmin("vueAdmin", true), vueEditeur = parAdmin("vueEditeur", true);

/* ---------- Navigation ---------- */
const VUES = { accueil: vueAccueil, cours: vueCours, revoir: vueRevoir, erreurs: vueErreurs, recherche: vueRecherche, favoris: vueFavoris, profil: vueProfil, reglages: vueReglages, admin: vueAdmin, "a-propos": vueAPropos };
const LARGEUR_VUE = { profil: "etroite", reglages: "etroite", admin: "moyenne", edit: "moyenne", "a-propos": "moyenne" };
const TITRES_VUE = { accueil: "Calendrier P2B", cours: "Mes cours", revoir: "À revoir", erreurs: "Mes erreurs", recherche: "Recherche", favoris: "Favoris", profil: "Profil", reglages: "Réglages", admin: "Administration", "a-propos": "À propos" };
let rendu = 0;
/** Largeur de la page, et courte entrée en fondu quand on change de page
 *  (pas quand la même page est redessinée, par ex. à l'arrivée du catalogue : elle clignoterait). */
let routePrecedente = null;
function classeVue(largeur, nom) {
  const nouvelle = nom !== routePrecedente;
  routePrecedente = nom;
  const garder = !nouvelle && vue.classList.contains("entree");
  vue.className = "vue vue-" + largeur + (garder ? " entree" : "");
  if (!nouvelle) return;
  void vue.offsetWidth;
  vue.classList.add("entree");
}

/** Onglet de la page ouverte ; au téléphone, « Mes erreurs » n'a pas d'onglet à elle : « À revoir » reste allumé (les deux pages sont liées en haut). */
function marquerOnglet(nom) {
  document.querySelectorAll(".tab").forEach((t) => {
    const actif = t.dataset.vue === nom;
    t.classList.toggle("actif", actif);
    t.classList.toggle("actif-tel", nom === "erreurs" && t.dataset.vue === "revoir");
    if (actif) t.setAttribute("aria-current", "page"); else t.removeAttribute("aria-current");
  });
}
let hashPrecedent = "#accueil";
function route() {
  // #retour (recherche Ctrl K, liens) : fenêtre « Faire un retour » par-dessus la page précédente
  if (location.hash === "#retour") { history.replaceState(null, "", hashPrecedent); C.ouvrirRetour(); }
  hashPrecedent = location.hash || "#accueil";
  rendu++;
  fermerModal();
  arretVue?.();
  arretVue = null;
  // Site réservé aux membres connectés : sinon, seulement l'écran de connexion (rien tant que le compte n'a pas répondu)
  const etat = C.acces();
  document.body.classList.toggle("porte", etat !== "ok");
  if (etat !== "ok") {
    classeVue("porte", "porte");
    document.title = (etat === "maintenance" ? "Maintenance" : "Connexion") + " · EOPour les nuls";
    if (etat === "attente") { vue.innerHTML = ""; return; }
    return etat === "maintenance" ? vueMaintenance() : vuePorte();
  }
  const nom = location.hash.slice(1) || "accueil";
  if (nom.startsWith("edit-")) {
    classeVue("moyenne", nom);
    document.title = "Éditeur · EOPour les nuls";
    majBarreLaterale("admin");
    marquerOnglet("admin");
    return vueEditeur(nom.slice(5));
  }
  const [idAnnee, idMatiere] = nom.split("/");
  const annee = anneeDe(idAnnee) ? idAnnee : null;
  const matiere = !annee || !idMatiere ? null : idMatiere === AUTRES.id ? AUTRES : matieresAnnee(anneeDe(annee)).find((m) => m.id === idMatiere) || null;
  if (annee && nom !== routePrecedente && ouverte(anneeDe(annee))) deplierArbre(anneeDe(annee), matiere);
  const cle = annee ? "cours" : Object.prototype.hasOwnProperty.call(VUES, nom) ? nom : "accueil";
  const onglet = cle === "reglages" ? "profil" : cle;
  classeVue(annee ? "large" : LARGEUR_VUE[cle] || "large", nom);
  document.title = `${matiere ? (matiere.complet || matiere.nom) + " · " + anneeDe(annee).nom : annee ? anneeDe(annee).nom : TITRES_VUE[cle]} · EOPour les nuls`;
  majBarreLaterale(annee || cle, matiere && matiere.id);
  if (annee) {
    marquerOnglet("cours");
    return matiere ? vueMatiere(annee, matiere) : vueAnnee(annee);
  }
  marquerOnglet(onglet);
  VUES[cle]();
}

function majOngletProfil(u) {
  const emoji = C.avatarSur(u?.avatar);
  const photo = C.imageSure(u?.image) || C.photoSure(u?.photo);
  $("#tab-avatar").innerHTML = emoji ? `<span class="emoji">${emoji}</span>`
    : photo ? `<img src="${esc(photo)}" alt="" referrerpolicy="no-referrer">`
    : u ? `<b>${esc(initiale(u.nom))}</b>` : ICONE.user;
}

window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });
// Réponse du compte (connexion, déconnexion) : écran de connexion ou site ; après la connexion, retour à l'outil ouvert avant
window.addEventListener("acces", (e) => {
  if (e.detail === "ok") { const r = C.adresseRetour(); if (r) { location.replace(r); return; } }
  route();
});
window.addEventListener("pageshow", (e) => { if (e.persisted) route(); }); // retour d'un QCM : scores à jour
$("#ouvrir-recherche").onclick = ouvrirPaletteAvecLexique;
$("#ouvrir-retour").onclick = () => C.ouvrirRetour();
$("#tab-retour").onclick = () => C.ouvrirRetour();
$("#recherche-k").onclick = ouvrirPaletteAvecLexique;
let jeSuisAdmin = false;
/** Membre Premium (pas l'admin, qui entre partout) : mention « Premium » à côté de la marque et dans le profil,
    dès l'ouverture d'après le dernier état connu sur l'appareil, puis après chaque vérification du compte. */
const membrePremium = () => C.estMembrePremium();
function marquerPremium() {
  const oui = membrePremium();
  document.documentElement.toggleAttribute("data-premium", oui);
  document.querySelectorAll("a.marque").forEach((a) => a.setAttribute("aria-label", `EOPour les nuls${oui ? " Premium" : ""}, aujourd'hui`));
}
marquerPremium();
/* progression reprise d'un autre appareil (retour dans l'appli) : la page affichée suit, sauf saisie ou fenêtre ouverte */
let compteVu = false;
window.addEventListener("compte-pret", () => { if (compteVu && !modal.open && !location.hash.startsWith("#admin") && !location.hash.startsWith("#edit-") && !vue.querySelector("input:focus, textarea:focus")) route(); });
C.surChangement(async (u) => {
  compteVu = true;
  majOngletProfil(u);
  jeSuisAdmin = await C.estAdmin();
  marquerPremium();
  route();
  $('.tab[data-vue="admin"]').hidden = !jeSuisAdmin;
  if (u && !jeSuisAdmin && !C.observation()) proposerCalendrier();
  if (u && !C.observation()) proposerInstallation(); // seulement une fois connecté (juste après la création du compte pour un nouveau membre)
});

/** Membre : choix de son calendrier (première connexion, ou dès qu'un deuxième calendrier existe ; puis Réglages ▸ Calendrier). */
let calendrierDemande = false;
function proposerCalendrier() {
  if (calendrierDemande) return;
  calendrierDemande = true;
  C.calendrierAChoisir().then((liste) => {
    if (!liste) return;
    if (modal.open) modal.addEventListener("close", () => choisirCalendrier(liste, true), { once: true });
    else choisirCalendrier(liste, true);
  });
}
async function choisirCalendrier(liste, premiere) {
  if (!liste) {
    try { liste = await C.listeCalendriers(); } catch (e) { return toast(C.messageErreur(e) || "Lecture impossible"); }
  }
  const actuel = C.monCalendrier();
  const carte = (id, nom) => `<button class="choix-carte" type="button" data-cal="${id}" aria-pressed="${!premiere && id === actuel}"><span aria-hidden="true">${ICONES.calendrier}</span><b>${esc(nom)}</b>${!premiere && id === actuel ? "<small>Calendrier actuel</small>" : ""}</button>`;
  ouvrirModal(`<h3>Calendrier</h3>
    <p class="sub">Emploi du temps affiché sur l'accueil. Ce choix reste modifiable dans Réglages ▸ Calendrier.</p>
    <div class="choix-mode choix-cal">${carte("", GROUPE_CAL)}${liste.map((x) => carte(x.id, x.nom)).join("")}</div>
    ${premiere ? "" : `<div class="modal-btns"><button class="btn" type="button" data-fermer>Annuler</button></div>`}`, (m) => {
    m.querySelectorAll("[data-cal]").forEach((b) => (b.onclick = async () => {
      const id = b.dataset.cal;
      fermerModal();
      try { await C.choisirMonCalendrier(id); toast("Calendrier " + nomCal(id)); }
      catch (e) { toast(C.messageErreur(e) || "Enregistrement impossible"); }
      route();
    }));
  });
}

// Images de la médiathèque : remplies dès qu'elles apparaissent dans la page ou une fenêtre
new MutationObserver(() => C.hydraterMedias(document.body)).observe(document.body, { childList: true, subtree: true });
// Organisation publiée par l'admin : dernière copie de l'appareil, puis chaque lecture faite par compte.js une fois le compte vérifié
// (événement « catalogue-lu ») ; la page affichée n'est redessinée que si l'organisation a changé, jamais l'écran de connexion
appliquerCatalogue(C.catalogueLocal());
majOngletProfil(null);
route();
window.addEventListener("catalogue-lu", (e) => {
  if (JSON.stringify(e.detail) === organisation) return;
  appliquerCatalogue(e.detail);
  if (location.hash !== "#admin" && !document.body.classList.contains("porte")) route();
});

// Appli installable + hors-ligne (réseau d'abord)
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
/* Fonctions et données reprises par admin.js (CAT, catPublie et rendu y restent à jour : liens vivants des modules). */
export {
  $, anneeDe, ANNONCE_JOURS, appliquerCatalogue, avatar, BADGE_PREMIUM, C, CAL, calId, carteRetour, CAT, catPublie, CHEVRON, choisirFichier, confirmer,
  dateDe, dateLongue, decaler, depuis, dessinerCalendrier, dessinIcone, esc, fermerModal, fmtDate, GROUPE_CAL, ICO_HEURE, ICO_PLUS, ICONE, ICONE_BULLE,
  ICONE_MAINT, ICONE_REVOIR, ICONE_VERROU, iconeConnue, ICONES, ICONES_MATIERES, jourIso, lienSite, lundiDe, matiereDe, MATIERES, matieresAnnee, modal,
  modeVerrou, nomCal, nomEv, nomOrigine, ORIG, OUTILS, ouvrirCommentaires, ouvrirModal, place, pluriel, rendu, route, sansAccents, slug, svg, toast,
  tuileMatiere, tuileOutil, typeEv, TYPES_EV, vide, visuelOutil, voirCapture, vue, vueAccueil,
};
