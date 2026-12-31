/* =====================================================================
   Comptes + progression
   - Sans compte : scores, favoris et jours d'activité gardés sur l'appareil (localStorage).
   - Avec Firebase configuré : connexion Google ou e-mail, synchro entre
     appareils dans Firestore (un document par membre : users/{uid}).
   Les pages n'écrivent jamais directement dans Firestore : elles passent ici.
   ===================================================================== */
import { FIREBASE_CONFIG } from "./firebase-config.js?v=dbaa6a46";
import { egal, fusion3, fusionModule, fusionNotes, fusionMaitrises, correctif, repeter, INTERVALLES } from "./progression.js?v=2f5b9a55";

const CDN = "https://www.gstatic.com/firebasejs/13.4.0/";

export const comptesActifs = Boolean(FIREBASE_CONFIG);

/* ---------- Réseau ----------
   navigator.onLine ne suffit pas (une appli Android sans l'autorisation « état du réseau » se croit toujours connectée) : une demande au
   site qui échoue compte aussi (sonderReseau). Événement « reseau » (detail : true = connecté) quand l'état change. */
let reseauCoupe = typeof navigator !== "undefined" && navigator.onLine === false;
export const horsConnexion = () => reseauCoupe;

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- Stockage local ---------- */
const cleScore = (id) => `score:outils/${id}.html`; // format d'origine, conservé

function lire(cle, defaut) {
  try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; }
}
function ecrire(cle, valeur) {
  try { localStorage.setItem(cle, JSON.stringify(valeur)); } catch {}
}
const scoreValide = (s) => s && Number.isFinite(s.best) && Number.isFinite(s.total) && s.total > 0;

export function scoreLocal(id) {
  const s = lire(cleScore(id), null);
  return scoreValide(s) ? { best: s.best, total: s.total } : null;
}
function scoresLocaux() {
  const res = {};
  try {
    for (const cle of Object.keys(localStorage)) {
      const m = /^score:outils\/(.+)\.html$/.exec(cle);
      if (m) { const s = scoreLocal(m[1]); if (s) res[m[1]] = s; }
    }
  } catch {}
  return res;
}
export function favorisLocaux() {
  const f = lire("favoris", []);
  return new Set(Array.isArray(f) ? f : []);
}
const ecrireFavoris = (set) => ecrire("favoris", [...set]);

/* Activité : nombre de QCM terminés par jour, ex. { "2026-11-26": 2 } (120 derniers jours). */
export const jourCle = (d = new Date()) => d.toLocaleDateString("sv-SE"); // AAAA-MM-JJ, heure locale
export function activiteLocale() {
  const a = lire("activite", {});
  return a && typeof a === "object" && !Array.isArray(a) ? a : {};
}
function elaguer(a) {
  const res = {};
  for (const k of Object.keys(a).sort().slice(-120)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isFinite(a[k]) && a[k] > 0) res[k] = a[k];
  }
  return res;
}
function viderAppareil() {
  try {
    // progression des modules (duodénum, estomac, T.O.G.…) : elle est dans le compte, on ne la laisse pas à un autre membre
    for (const id of listeModules()) localStorage.removeItem(id);
    for (const cle of Object.keys(localStorage)) {
      if (cle === "favoris" || cle === "activite" || cle === "revisions" || cle === "modules" || cle === "techniques" || cle === "droits" || cle === "remise" || cle === "progression-de" || cle === "seance" || cle === "seance-choix" || cle === "recherches" || cle === "envoi-refuse"
        || cle.startsWith("score:outils/") || cle.startsWith("maitrise:") || cle.startsWith("base:") || cle.startsWith("reinit-vu:")) localStorage.removeItem(cle);
    }
  } catch {}
}

/* Seules les photos de profil Google sont acceptées (voir firestore.rules). */
export const photoSure = (p) => (typeof p === "string" && /^https:\/\/lh\d\.googleusercontent\.com\//.test(p) && p.length <= 600 ? p : null);
export const AVATARS = ["🦴", "🫀", "🧠", "🫁", "🩺", "💊", "🧬", "🔬", "📚", "☕", "🦊", "🐼", "🐸", "🦁", "🐙", "🌟", "🔥", "🍀"];
export const avatarSur = (a) => (typeof a === "string" && AVATARS.includes(a) ? a : null);
/** Photo importée par le membre : petite image en data URL (voir firestore.rules). */
export const imageSure = (p) => (typeof p === "string" && p.length <= 90000 && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(p) ? p : null);

/* ---------- État du compte ---------- */
let fb = null;            // { auth, db, A, F } une fois Firebase chargé
let courant = null;       // { uid, nom, email, photo, avatar } ou null
let creeAuth = 0;         // date de création du compte connecté (Firebase Auth, ms) : alerte « nouvel inscrit »
let adminCache = null;
let nomEnAttente = null;  // prénom saisi à l'inscription, appliqué dès la création du compte
let calEnAttente = null;  // calendrier choisi à l'inscription : { id, sur (compte forcément nouveau) }
const abonnes = new Set();
let finPret, finVerif;
/** Se résout quand on sait si quelqu'un est connecté et que sa progression est synchronisée (immédiat sans Firebase). */
export const pret = new Promise((r) => (finPret = r));
const verifie = new Promise((r) => (finVerif = r)); // compte et droits vérifiés, avant la synchronisation

export const utilisateur = () => courant;

/* ---------- Mode observation (admin) ----------
   « Observer ce compte » ouvre un onglet où le site s'affiche comme pour ce compte : sa progression (users/{uid}), ses droits
   (comptes/{uid} : contenus, calendrier…), sans les droits d'admin. reglages.js remplace localStorage par une copie propre à l'onglet ;
   ici, toutes les écritures Firestore et les actions de connexion deviennent sans effet. Réservé à l'admin (vérifié à l'ouverture). */
const OBS = (() => {
  const o = typeof window !== "undefined" ? window.OBSERVATION : null;
  return o && /^[A-Za-z0-9]{10,64}$/.test(o.uid) ? { uid: o.uid, nom: String(o.nom || "").slice(0, 40) } : null;
})();
/** Compte observé dans cet onglet ({ uid, nom }), ou null. */
export const observation = () => OBS;
/** Admin : ouvre l'observation d'un compte dans un nouvel onglet. m = { uid, nom }. */
export function ouvrirObservation(m) {
  const u = new URL("./index.html", import.meta.url);
  u.searchParams.set("observer", m.uid);
  u.searchParams.set("nom", String(m.nom || "").slice(0, 40));
  u.hash = "#accueil";
  window.open(u.href, "_blank", "noopener");
}
function finObservation() {
  try { sessionStorage.removeItem("observation"); sessionStorage.removeItem("observation-donnees"); } catch {}
  location.replace(new URL("./index.html", import.meta.url).href);
}
const rien = async () => {};
function sansEcriture(F) {
  const lot = () => { const b = { set: () => b, update: () => b, delete: () => b, commit: rien }; return b; };
  return { ...F, setDoc: rien, updateDoc: rien, deleteDoc: rien, addDoc: async (c) => F.doc(c), writeBatch: lot,
    runTransaction: async () => { throw Object.assign(new Error("Mode observation"), { code: "app/observation" }); } };
}
function sansConnexion(A) {
  const r = {};
  for (const k of ["signOut", "updateProfile", "updatePassword", "updateEmail", "deleteUser", "sendPasswordResetEmail", "sendEmailVerification",
    "reauthenticateWithPopup", "reauthenticateWithCredential", "signInWithPopup", "signInWithCredential", "signInWithEmailAndPassword", "createUserWithEmailAndPassword", "linkWithPopup"]) r[k] = rien;
  return { ...A, ...r };
}
export function surChangement(cb) { abonnes.add(cb); return () => abonnes.delete(cb); }
function notifier() {
  for (const cb of abonnes) { try { cb(courant); } catch (e) { console.error(e); } }
}

/* ---------- Accès réservé aux membres connectés ----------
   Tout le site exige un compte connecté. reglages.js masque chaque page (html[data-acces="attente"]) tant que la connexion
   n'est pas confirmée, sauf si l'appareil a déjà une session (clé « session » : affichage immédiat, vérifié ensuite).
   L'accueil (<html data-porte>) affiche lui-même l'écran de connexion ; les autres pages y renvoient puis y reviennent
   après la connexion (sessionStorage « retour »). Pages publiques : <html data-public> (404).
   Limite : les fichiers du site restent lisibles par leur adresse ; les données Firestore, elles, sont réservées aux
   membres connectés (firestore.rules). */
const CLE_SESSION = "session";
let authConnue = false; // Firebase Auth a répondu (ou ne répondra pas : comptes désactivés, réseau absent)
let verifEnCours = false; // connexion en cours : droits du compte pas encore vérifiés, rien ne s'affiche avant (sauf session déjà connue ici)
/** Appareil d'un membre dont le compte n'a pas encore répondu (réseau lent, absent) : ne pas lui proposer de se connecter. */
export const compteEnAttente = () => comptesActifs && !courant && sessionConnue() && (!authConnue || !fb);
const sessionConnue = () => { try { return localStorage.getItem(CLE_SESSION) === "1"; } catch { return false; } };
/** "ok" : la page peut s'afficher ; "attente" : on ne sait pas encore ; "refuse" : personne n'est connecté ; "maintenance" : site fermé. */
export function acces() {
  if (!comptesActifs) return "ok";
  const m = maintenanceFerme(); // "" | "site" (tout le monde) | "compte" (ce compte seulement)
  if (m) return authConnue || (m === "site" && maintenanceLue) ? "maintenance" : "attente";
  if (courant) return refus ? "refuse" : verifEnCours && !sessionConnue() ? "attente" : "ok";
  if (!authConnue) return sessionConnue() ? "ok" : "attente";
  if (!fb) return sessionConnue() ? "ok" : "refuse"; // Firebase injoignable (hors ligne) : l'appareil d'un membre reste ouvert
  return "refuse";
}
function appliquerAcces() {
  const etat = acces(), html = document.documentElement;
  if (etat !== "attente") {
    if (etat === "ok" || html.hasAttribute("data-public") || html.hasAttribute("data-porte")) {
      // page d'outil : les verrous sont vérifiés avant l'affichage
      if (etat === "ok") verifierContenu().catch(() => {}).finally(() => html.removeAttribute("data-acces"));
      else html.removeAttribute("data-acces");
    } else {
      try { sessionStorage.setItem("retour", location.href); } catch {}
      location.replace(new URL("./index.html", import.meta.url).href);
      return;
    }
  }
  window.dispatchEvent(new CustomEvent("acces", { detail: etat }));
}
/** Après chaque réponse de Firebase Auth (ou son absence) : session mémorisée, page affichée ou renvoyée à l'accueil. */
function surAuth() {
  finVerif();
  authConnue = true;
  verifEnCours = false;
  try {
    if (courant && !refus) localStorage.setItem(CLE_SESSION, "1");
    else if (fb) localStorage.removeItem(CLE_SESSION);
  } catch {}
  appliquerAcces();
}
/** Organisation publiée (places, contenus masqués ou restreints) relue dès que le compte est vérifié, sans attendre la synchronisation.
    Appareil qui ne l'a jamais reçue (première connexion) : rien ne s'affiche avant de la connaître (5 s au plus), sinon les contenus
    masqués par l'admin y apparaissent quelques secondes. */
async function organisationPubliee() {
  finVerif();
  if (!fb || !courant || refus || horsConnexion()) return;
  lectureOuverture = chargerCatalogue();
  if (!catalogueBrut()) await Promise.race([lectureOuverture, new Promise((r) => setTimeout(r, 5000))]);
}
let lectureOuverture = null;
/** Organisation lue à l'ouverture de la page, sans nouvelle lecture (copie de l'appareil hors connexion). */
export const catalogueOuverture = async () => (await lectureOuverture) || catalogueLocal();
/* Accès géré par l'admin (Admin ▸ Comptes) : comptes/{uid} = { email, nom, statut: "actif" | "suspendu",
   type: "permanent" | "temporaire", expire (date ou null), note, creePar, creeLe, majLe } ; site/acces = { mode: "libre" | "invitation" }.
   « libre » : tout compte connecté entre, sauf suspendu ou expiré ; « invitation » : seulement les comptes créés ou validés par l'admin.
   Vérifié ici à chaque connexion (écran adapté) et par firestore.rules (fonction membre()). L'admin entre toujours. */
let refus = null; // null, ou { raison: "attente" | "suspendu" | "expire" | "beta", expire }
/** Version bêta (canal de prévisualisation « beta » de Firebase Hosting) : réservée à l'admin. */
export const BETA = typeof location !== "undefined" && /--beta-/.test(location.hostname);
const cleEtat = (uid) => "acces-compte:" + uid;
const refusConnu = () => { try { return JSON.parse(localStorage.getItem(cleEtat(courant.uid))); } catch { return null; } };
async function verifierCompte() {
  refus = null;
  if (!fb || !courant) return;
  if (horsConnexion() && !BETA) { refus = refusConnu(); return; } // vérifié au retour du réseau (reprendreSession)
  const { F, db } = fb;
  const fiche = Promise.all([F.getDoc(F.doc(db, "comptes", courant.uid)), F.getDoc(F.doc(db, "site", "acces"))]);
  fiche.catch(() => {}); // demandée en même temps que le test d'administration (un aller-retour de moins) ; son erreur est traitée plus bas
  if (await testerAdmin()) { ecrireDroits(true); return; }
  if (BETA && !OBS) { refus = { raison: "beta" }; return; } // version bêta : admin seulement (ou admin en observation)
  try {
    const [c, m] = await fiche;
    const invitation = m.exists() && m.data().mode === "invitation";
    ecrireDroits(false, c.exists() ? c.data() : {});
    if (c.exists()) {
      const d = c.data(), exp = d.expire && d.expire.toMillis ? d.expire.toMillis() : null;
      if (d.statut === "suspendu") refus = { raison: "suspendu" };
      else if (exp && exp <= Date.now()) refus = { raison: "expire", expire: exp };
      else if (exp) courant.expire = exp;
    } else if (invitation) refus = { raison: "attente" };
    try { localStorage.setItem(cleEtat(courant.uid), JSON.stringify(refus)); } catch {}
    // alerte e-mail : personne en attente (sur invitation), ou compte créé il y a moins de 2 jours sans fiche (inscription libre)
    if (refus && refus.raison === "attente") alerterAttente(courant, true);
    else if (!c.exists() && !refus && creeAuth && Date.now() - creeAuth < 2 * 864e5) alerterAttente(courant, false);
  } catch (e) {
    refus = refusConnu(); // réseau absent ou règles pas encore publiées : dernier état connu sur cet appareil
  }
}
/** Pourquoi un compte connecté n'entre pas (null s'il entre) : { raison: "attente" | "suspendu" | "expire", expire }. */
export const refusAcces = () => refus;

/* ---------- Contenus à accès restreint, en maintenance ou masqués (Admin ▸ Organisation ▸ Accès, Admin ▸ Comptes) ----------
   Pour tout le monde : site/catalogue.verrous = { <cible>: { mdp?: { sel, hash }, comptes?, cache?, maint?, msg?, img? } } ; cible :
   « a:<année> », « m:<matière> », « o:<outil> » ou « c:<outil>:<catégorie> ». Ancien format annees[].mdp encore lu.
     restreint = mdp et/ou comptes (cache : masqué aux personnes sans accès) ; en maintenance = maint + comptes ; masqué = cache + comptes ;
     msg et img (médiathèque) : message et image de l'écran de maintenance de la cible.
   Pour un compte : comptes/{uid}.contenus = cibles ouvertes malgré tout ; comptes/{uid}.etats = { <cible>: "maint" | "cache" }, qui
   l'emporte sur le réglage général (« s:site » : le site entier). L'admin voit toujours tout.
   Mot de passe : saisi une fois par appareil (« mdp-ok:<cible> » = hash, un nouveau mot de passe referme). Toutes les cibles du chemin
   (année, matière, outil) doivent être ouvertes. Seul le hash PBKDF2 est publié. Pas en direct : pris en compte à l'ouverture d'une page.
   Limite : les fichiers du site restent lisibles par leur adresse ; les contenus écrits dans l'admin (contenus/{id}) fermés à un compte
   sont aussi protégés par firestore.rules. */
const CLE_DROITS = "droits"; // { uid, admin, contenus, etats, calendrier } du dernier compte vérifié ici : affichage immédiat, puis vérification
export const CIBLE_SITE = "s:site";
const CIBLE = /^[amoc]:[a-z0-9:_-]{1,90}$/;
const objet = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
/** États propres à un compte : { <cible>: "maint" | "cache" }. */
export function etatsSurs(e) {
  const r = {};
  for (const [k, v] of Object.entries(objet(e)).slice(0, 300)) if ((CIBLE.test(k) || k === CIBLE_SITE) && (v === "maint" || v === "cache")) r[k] = v;
  return r;
}
const contenusSurs = (l) => (Array.isArray(l) ? l.filter((x) => typeof x === "string").slice(0, 300) : []);
let droits = lire(CLE_DROITS, null);
if (droits) droits = { ...objet(droits), contenus: contenusSurs(objet(droits).contenus), etats: etatsSurs(objet(droits).etats), calendrier: idCalendrierSur(objet(droits).calendrier), calLe: Number(objet(droits).calLe) || 0 };
/** Droits du compte vérifié (compte = comptes/{uid}), gardés sur l'appareil ; la copie du catalogue suit (catégories fermées). */
function ecrireDroits(admin, compte = {}) {
  droits = { uid: courant.uid, admin: !!admin, premium: !!admin || compte.premium === true, contenus: admin ? [] : contenusSurs(compte.contenus), etats: admin ? {} : etatsSurs(compte.etats), calendrier: admin ? "" : idCalendrierSur(compte.calendrier), calLe: admin ? 0 : msCalAdmin(compte) };
  ecrire(CLE_DROITS, droits);
  const c = catalogueBrut();
  if (c) garderCatalogue(c); else drapeauVerrous(null);
}
function droitsActuels() {
  const d = droits && (!courant || droits.uid === courant.uid) ? droits : null;
  const admin = adminCache === true || (adminCache === null && !!(d && d.admin));
  return { admin, premium: admin || !!(d && d.premium === true), contenus: d ? d.contenus : [], etats: d ? d.etats : {} };
}
/* ---------- Membres Premium (demande du 14/12/2026) ----------
   comptes/{uid}.premium = true (écrit par l'admin : Admin ▸ Personnes ▸ fiche ▸ « Membre Premium ») ; l'admin l'est toujours.
   Bonus : contenus en mode « Premium » (verrou { premium: true, cache: true } : ouverts aux Premium, masqués aux autres)
   et vidéos de l'école des modules (premium/{outil} = { videos, majLe }, lisible par les Premium seulement : firestore.rules). */
/** Le compte connecté est Premium (ou admin). Dernier état connu sur l'appareil tant que verifierCompte() n'a pas répondu. */
export const estPremium = () => droitsActuels().premium;
/** Membre Premium au sens propre (pas l'admin) : mention « Premium » de la marque et du profil. */
export const estMembrePremium = () => { const d = droitsActuels(); return d.premium && !d.admin; };
const mdpSur = (m) => !!(m && typeof m.hash === "string" && typeof m.sel === "string");
function verrousSurs(v) {
  const r = {};
  for (const [k, x] of Object.entries(objet(v))) {
    if (!CIBLE.test(k) || !x || typeof x !== "object") continue;
    const e = {};
    if (mdpSur(x.mdp)) e.mdp = { sel: x.mdp.sel, hash: x.mdp.hash };
    if (x.comptes === true) e.comptes = true;
    if (x.cache === true) e.cache = true;
    if (x.maint === true) e.maint = true;
    if (x.premium === true) e.premium = true;
    if (typeof x.msg === "string" && x.msg.trim()) e.msg = x.msg.trim().slice(0, 300);
    if (typeof x.img === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(x.img)) e.img = x.img;
    if (e.mdp || e.comptes || e.premium || e.msg || e.img) r[k] = e;
  }
  return r;
}
/** Empreinte d'un mot de passe : PBKDF2-SHA-256, 150 000 tours (seule donnée publiée). */
export async function hacherMdp(mdp, sel) {
  const enc = new TextEncoder();
  const cle = await crypto.subtle.importKey("raw", enc.encode(mdp), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode(sel), iterations: 150000, hash: "SHA-256" }, cle, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function empreinteMdp(mdp) {
  const sel = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  return { sel, hash: await hacherMdp(mdp, sel) };
}
/** Verrou d'une cible dans un catalogue, ou null. */
export function verrouDe(c, cible) {
  const v = { ...((c && c.verrous && c.verrous[cible]) || {}) };
  if (cible.startsWith("a:")) { const a = ((c && c.annees) || []).find((x) => "a:" + x.id === cible); if (a && mdpSur(a.mdp)) v.mdp = a.mdp; }
  return v.mdp || v.comptes || v.premium ? v : null;
}
const cleMdpOk = (cible) => "mdp-ok:" + (cible.startsWith("a:") ? cible.slice(2) : cible);
/** État d'une cible sur cet appareil, avec ce compte : "ouvert" | "ferme" (mot de passe, comptes choisis) | "maint" | "cache". */
export function etatCible(c, cible) {
  const d = droitsActuels();
  if (d.admin) return "ouvert";
  if (d.etats[cible]) return d.etats[cible];
  const v = verrouDe(c, cible);
  if (!v || d.contenus.includes(cible) || (v.premium && d.premium)) return "ouvert";
  try { if (v.mdp && localStorage.getItem(cleMdpOk(cible)) === v.mdp.hash) return "ouvert"; } catch {}
  return v.maint ? "maint" : v.cache ? "cache" : "ferme";
}
/** La cible se lit sur cet appareil, avec ce compte. */
export const cibleOuverte = (c, cible) => etatCible(c, cible) === "ouvert";
/** Ce qui s'affiche à la place d'une cible fermée : { etat, titre, texte, img (médiathèque), mdp (formulaire de mot de passe) }. */
export function ecranCible(c, cible, nom) {
  const etat = etatCible(c, cible), v = verrouDe(c, cible) || {}, brut = objet(objet(c && c.verrous)[cible]), perso = droitsActuels().etats[cible];
  const sujet = nom || "Ce contenu", mdp = !!v.mdp && !perso;
  if (etat === "maint") return { etat, titre: "En maintenance", texte: brut.msg || `${sujet} est momentanément en maintenance.`, img: brut.img || "", mdp };
  if (etat === "cache" && !mdp) return { etat, titre: "Contenu indisponible", texte: `${sujet} n'est pas accessible avec ce compte.`, img: "", mdp };
  return { etat: "ferme", titre: "Accès restreint", img: "", mdp,
    texte: mdp ? `${sujet} est protégé par un mot de passe.${v.comptes ? " Les comptes autorisés y accèdent directement." : ""}` : `${sujet} est réservé aux comptes autorisés.` };
}
/** Essaie un mot de passe ; s'il est bon, la cible reste ouverte sur cet appareil. */
export async function deverrouiller(c, cible, mdp) {
  const v = verrouDe(c, cible);
  if (!v || !v.mdp) return false;
  if ((await hacherMdp(String(mdp || "").trim(), v.mdp.sel)) !== v.mdp.hash) return false;
  try { localStorage.setItem(cleMdpOk(cible), v.mdp.hash); } catch {}
  noterEntreeMdp(cible);
  return true;
}
/* Qui est entré avec le mot de passe : acces-mdp/{uid} = { nom, email, cibles: { <cible>: date } }, écrit par le membre, lu et effacé par l'admin
   (Admin ▸ Accès d'un contenu ▸ « Entrés avec le mot de passe » : Retirer l'accès = état « Masqué » de cette personne pour la cible). */
async function noterEntreeMdp(cible) {
  try {
    if (!fb || !courant || OBS || !CIBLE.test(cible)) return;
    const { F, db } = fb;
    await F.setDoc(F.doc(db, "acces-mdp", courant.uid), { nom: String(courant.nom || "").slice(0, 40), email: courant.email ? String(courant.email).slice(0, 120) : null, cibles: { [cible]: F.serverTimestamp() } }, { merge: true });
  } catch (e) { console.warn("Entrée par mot de passe non notée :", e.code || e.message); }
}
/** Admin : personnes entrées avec le mot de passe d'une cible : [{ uid, nom, email, le }], les plus récentes d'abord. */
export async function entreesMdp(cible) {
  exigerComptes();
  const { F, db } = fb;
  const r = await F.getDocs(F.collection(db, "acces-mdp"));
  return r.docs.map((d) => { const x = d.data(), t = objet(x.cibles)[cible]; return t ? { uid: d.id, nom: String(x.nom || "Sans nom"), email: x.email || "", le: t.toMillis ? t.toMillis() : 0 } : null; })
    .filter(Boolean).sort((a, b) => b.le - a.le);
}
/** Catégories d'outil fermées : ajoutées aux catégories masquées (les modules les masquent sans rien changer). */
function avecVerrous(c) {
  if (!c) return c;
  const ids = [...new Set([...Object.keys(c.verrous || {}), ...Object.keys(droitsActuels().etats)])].filter((k) => k.startsWith("c:") && !cibleOuverte(c, k));
  if (!ids.length) return c;
  const masques = { ...c.masques }; // masquesBase : ce que l'admin masque à tout le monde
  for (const k of ids) { const [, o, cat] = k.split(":"); masques[o] = [...new Set([...(Array.isArray(masques[o]) ? masques[o] : []), cat])]; }
  return { ...c, masques, masquesBase: c.masques };
}
/** Place d'un outil (même règle que l'accueil) : { annee: { id, nom… } ou null, matiere: { id, nom, complet, prof } ou null }, ou null si inconnu. */
export async function placeOutil(c, id) {
  const p = objet(objet(c && c.outils)[id]);
  const an = (x, ref) => ((c && c.annees) || (ref && ref.ANNEES) || []).find((a) => a.id === x) || null;
  const mat = (x) => ((c && c.matieres) || []).find((m) => m.id === x) || null;
  if (p.annee === "-") return { annee: null, matiere: null };
  const direct = mat(p.matiere);
  if (p.annee && an(p.annee) && (p.matiere === null || (direct && direct.annee === p.annee))) return { annee: an(p.annee), matiere: direct };
  let ref;
  try { ref = await import("./outils.js?v=21344ed2"); } catch { return null; }
  const o = ref.OUTILS.find((x) => x.id === id);
  const annee = p.annee || (o ? o.annee.toLowerCase() : "");
  if (!annee || annee === "-") return annee ? { annee: null, matiere: null } : null;
  let matiere = p.matiere === null ? null : direct && direct.annee === annee ? direct : null;
  if (!matiere && p.matiere !== null && o) {
    const slug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "x";
    const info = (ref.INFOS_MATIERES || {})[o.matiere] || {};
    matiere = ((c && c.matieres) || []).find((m) => m.annee === annee && m.nom === o.matiere)
      || { id: "m-" + slug(annee + "-" + o.matiere), annee, nom: o.matiere, complet: info.nom || "", prof: info.prof || "" };
  }
  return { annee: an(annee, ref) || { id: annee, nom: annee.toUpperCase() }, matiere };
}
/** Verrous fermés d'une page d'outil, de l'année à l'outil : liste de cibles (vide si tout est ouvert). */
export async function verrousFermes(c, id) {
  try { // outil en validation : « Pas encore ouvert » hors bêta ; outil privé : administrateur seulement (site et bêta)
    const o = (await import("./outils.js?v=21344ed2")).OUTILS.find((x) => x.id === id);
    if (o && ((o.beta && !BETA) || (o.prive && !droitsActuels().admin))) return ["b:" + id];
  } catch {}
  if (!c && !Object.keys(droitsActuels().etats).length) return [];
  const p = await placeOutil(c, id);
  if (p && p.annee && p.annee.verrou && !droitsActuels().admin) return ["a:" + p.annee.id];
  return [p && p.annee && "a:" + p.annee.id, p && p.matiere && "m:" + p.matiere.id, "o:" + id].filter((x) => x && !cibleOuverte(c, x));
}
/** En-tête d'une page d'outil : [data-fil] (fil d'Ariane) et [data-retour] (liens de retour) suivent la place publiée de l'outil. */
let situation = "";
async function situerPage(catalogue) {
  const c = catalogue || catalogueBrut(), id = outilDeLaPage(c);
  if (!id || (!document.querySelector("[data-fil]") && !document.querySelector("[data-retour]"))) return;
  const p = await placeOutil(c, id);
  if (!p) return;
  const accueil = new URL("./index.html", import.meta.url).href, { annee, matiere } = p;
  const etapes = [["Mes cours", accueil + "#cours"], annee && [annee.nom, accueil + "#" + annee.id],
    annee && matiere && [(matiere.complet || matiere.nom) + (matiere.prof ? " · " + matiere.prof : ""), accueil + "#" + annee.id + "/" + matiere.id]].filter(Boolean);
  if (situation === JSON.stringify(etapes)) return;
  situation = JSON.stringify(etapes);
  const [nomRetour, retour] = etapes[etapes.length - 1];
  document.querySelectorAll("[data-retour]").forEach((a) => {
    a.href = retour;
    if (!a.textContent.trim()) a.setAttribute("aria-label", "Retour : " + (annee && matiere ? matiere.nom + " (" + annee.nom + ")" : nomRetour));
  });
  document.querySelectorAll("[data-fil]").forEach((nav) => {
    nav.replaceChildren(...etapes.flatMap(([nom, href], i) => {
      const a = document.createElement("a");
      a.href = href; a.textContent = nom;
      return i ? [" › ", a] : [a];
    }));
  });
}
/** Outil de la page ouverte (null : page sans verrou possible). */
function outilDeLaPage(c) {
  const f = location.pathname.split("/").pop().replace(/\.html$/, ""), q = new URLSearchParams(location.search);
  if (!/\/outils\//.test(location.pathname) || f === "revision") return null;
  if (f === "contenu") return q.get("id");
  if (f !== "tog") return f;
  const an = String(q.get("annee") || "").toLowerCase(), ch = q.get("ch");
  const perso = Object.entries((c && c.outils) || {}).find(([, p]) => p && p.perso && p.type === "tog" && (ch ? p.ch === ch : p.annee === an));
  return perso ? perso[0] : an === "p1" ? "tog-p1" : "tog";
}
/** Page d'outil : écran « accès restreint » à la place du contenu tant qu'un verrou est fermé. */
let verifContenu = 0;
async function verifierContenu(catalogue) {
  const html = document.documentElement, n = ++verifContenu;
  if (html.hasAttribute("data-porte") || html.hasAttribute("data-public")) return;
  const c = catalogue || catalogueBrut(), id = outilDeLaPage(c);
  if (id) situerPage(c).catch(() => {});
  const fermes = id ? await verrousFermes(c, id) : [];
  if (n !== verifContenu) return;
  const ecran = document.getElementById("ecran-verrou");
  if (!fermes.length) { if (ecran) ecran.remove(); html.removeAttribute("data-verrou"); return; }
  html.setAttribute("data-verrou", "");
  const cible = fermes[0], bientot = etatCible(c, cible) === "ouvert"; // année « bientôt » (verrouillée)
  const e = bientot ? { etat: "ferme", titre: "Pas encore ouvert", texte: "Ce contenu sera ouvert prochainement.", img: "", mdp: false } : ecranCible(c, cible);
  const htmlSur = (t) => String(t).replace(/[&<>"']/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[x]);
  const zone = ecran || document.createElement("div");
  zone.id = "ecran-verrou";
  zone.innerHTML = `<section class="carte acces-mdp${e.etat === "maint" ? " acces-maint" : ""}" aria-labelledby="t-verrou">${e.etat === "maint" ? (e.img ? `<img class="maint-img" data-media="${htmlSur(e.img)}" alt="">` : DESSIN_MAINTENANCE) : `<span class="acces-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>`}
    <h2 id="t-verrou">${e.titre}</h2>
    <p class="sub">${htmlSur(e.texte)}</p>
    ${e.mdp ? `<form id="form-verrou"><label class="champ-lab" for="mdp-verrou">Mot de passe</label><input class="champ" id="mdp-verrou" type="password" autocomplete="off" required><p class="erreur" role="alert" hidden></p><button class="btn btn-primary" type="submit">Déverrouiller</button></form>` : ""}
    <a class="lien" href="${new URL("./index.html", import.meta.url).href}">Retour à l'accueil</a></section>`;
  if (!ecran) document.body.append(zone);
  hydraterMedias(zone);
  const form = zone.querySelector("form");
  if (!form) return;
  form.onsubmit = async (ev) => {
    ev.preventDefault();
    const err = form.querySelector(".erreur"), b = form.querySelector("button"), champ = form.querySelector("input");
    b.disabled = true;
    let ok = false;
    try { ok = await deverrouiller(c, cible, champ.value); err.textContent = "Mot de passe incorrect."; } catch { err.textContent = "Vérification impossible sur ce navigateur."; }
    b.disabled = false;
    if (ok) return location.reload();
    err.hidden = false;
    champ.select();
  };
}

/* ---------- Maintenance du site (Admin ▸ Comptes ▸ Maintenance) ----------
   site/maintenance = { actif, message, image (petite data URL), sel, hash } : lu par tous avant la connexion, écrit par l'admin.
   Active : seuls entrent l'admin, les comptes « Ouvert » (comptes/{uid}.contenus contient « s:site ») et les appareils où le mot de passe
   a été saisi (« maintenance-ok » = hash). Pour certaines personnes seulement : comptes/{uid}.etats["s:site"] = "maint".
   L'accueil affiche l'écran de maintenance à la place du site. */
export const DESSIN_MAINTENANCE = `<svg class="maint-img maint-dessin" viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="60" cy="88" rx="46" ry="5" class="md-ombre"/><path class="md-c" d="M53 14h14l20 64H33z"/><path class="md-b" d="M48.5 31h23l4.4 14H44.1zM41 55h38l4.4 14H36.6z"/><rect class="md-c" x="24" y="76" width="72" height="10" rx="3"/><path class="md-o" d="M60 14h7l20 64H60z"/></svg>`;
const LIM_IMAGE_MAINTENANCE = 120000;
const imageMaintenance = (d) => (typeof d === "string" && d.length <= LIM_IMAGE_MAINTENANCE && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(d) ? d : "");
const maintenanceSure = (m) => (m && typeof m === "object" ? { actif: m.actif === true && typeof m.hash === "string" && typeof m.sel === "string",
  message: String(m.message || "").slice(0, 400), image: imageMaintenance(m.image), sel: String(m.sel || ""), hash: String(m.hash || "") } : null);
let maintenance = maintenanceSure(lire("maintenance", null)), maintenanceLue = false;
/** "" (ouvert) | "site" (fermé pour tout le monde) | "compte" (fermé pour ce compte). */
function maintenanceFerme() {
  const d = droitsActuels();
  if (d.admin) return "";
  if (d.etats[CIBLE_SITE]) return "compte";
  if (!maintenance || !maintenance.actif || d.contenus.includes(CIBLE_SITE)) return "";
  try { return localStorage.getItem("maintenance-ok") === maintenance.hash && maintenance.hash ? "" : "site"; } catch { return "site"; }
}
function ecouterMaintenance() {
  return new Promise((ok) => {
    const fin = () => { maintenanceLue = true; ok(); };
    setTimeout(fin, 3000);
    try {
      fb.F.onSnapshot(fb.F.doc(fb.db, "site", "maintenance"), (snap) => {
        if (!snap.exists() && snap.metadata.fromCache) return; // hors ligne : dernier état connu
        maintenance = snap.exists() ? maintenanceSure(snap.data()) : null;
        try { if (maintenance && maintenance.actif) localStorage.setItem("maintenance", JSON.stringify(maintenance)); else localStorage.removeItem("maintenance"); } catch {}
        fin();
        if (authConnue && !verifEnCours) appliquerAcces();
      }, fin); // règles pas encore publiées : pas de maintenance
    } catch { fin(); }
  });
}
/** Maintenance du site pour tout le monde : { message, image… }, ou null. */
export const etatMaintenance = () => (maintenance && maintenance.actif ? maintenance : null);
/** Écran de maintenance : { message, image, mdp (le mot de passe ouvre le site ; jamais pour un compte choisi) }. */
export const ecranMaintenance = () => ({ message: (maintenance && maintenance.message) || "", image: (maintenance && maintenance.image) || "", mdp: maintenanceFerme() === "site" && !!maintenance.hash });
export async function ouvrirMaintenance(mdp) {
  if (!maintenance || !maintenance.actif) return true;
  if (!maintenance.hash || (await hacherMdp(String(mdp || "").trim(), maintenance.sel)) !== maintenance.hash) return false;
  try { localStorage.setItem("maintenance-ok", maintenance.hash); } catch {}
  appliquerAcces();
  return true;
}
/** Admin : active ou désactive la maintenance. o = { actif, message, mdp (vide : mot de passe gardé), image (data URL, "" : aucune) }. */
export async function definirMaintenance(o) {
  exigerComptes();
  const { F, db } = fb, ref = F.doc(db, "site", "maintenance");
  const snap = await F.getDoc(ref), d = snap.exists() ? snap.data() : {};
  const e = o.mdp ? await empreinteMdp(String(o.mdp).trim()) : { sel: d.sel || "", hash: d.hash || "" };
  if (o.actif && !e.hash) throw Object.assign(new Error("Mot de passe requis"), { code: "app/mdp-maintenance" });
  await F.setDoc(ref, { actif: !!o.actif, message: String(o.message || "").slice(0, 400), image: imageMaintenance(o.image), sel: e.sel, hash: e.hash, majLe: F.serverTimestamp() });
}
/** Petite image de l'écran de maintenance : réduite jusqu'à tenir dans le document public (data URL). */
export async function imagePourMaintenance(fichier) {
  for (const [cote, q] of [[520, 0.82], [420, 0.74], [320, 0.66], [240, 0.6]]) {
    const d = await compresserImage(fichier, cote, q);
    if (imageMaintenance(d)) return d;
  }
  throw Object.assign(new Error("Image trop lourde"), { code: "app/image-lourde" });
}
/** Admin : réglage enregistré (même désactivé), pour l'afficher dans l'admin. */
export async function lireMaintenance() {
  exigerComptes();
  const snap = await fb.F.getDoc(fb.F.doc(fb.db, "site", "maintenance"));
  const d = snap.exists() ? snap.data() : {};
  return { actif: d.actif === true, message: String(d.message || ""), image: imageMaintenance(d.image), aMdp: !!d.hash };
}

/** Page à rouvrir après la connexion (outil ouvert avant de se connecter), sur ce site seulement ; lue une seule fois. */
export function adresseRetour() {
  let r = null;
  try { r = sessionStorage.getItem("retour"); sessionStorage.removeItem("retour"); } catch {}
  if (!r) return null;
  try { const u = new URL(r); return u.origin === location.origin ? u.href : null; } catch { return null; }
}

async function demarrer() {
  if (!comptesActifs) { surAuth(); return finPret(); }
  try {
    const [App, A, F] = await Promise.all([
      import(CDN + "firebase-app.js"),
      import(CDN + "firebase-auth.js"),
      import(CDN + "firebase-firestore.js"),
    ]);
    const app = App.initializeApp(FIREBASE_CONFIG);
    const auth = A.getAuth(app);
    auth.languageCode = "fr";
    fb = { auth, db: F.getFirestore(app), A: OBS ? sansConnexion(A) : A, F: OBS ? sansEcriture(F) : F, App };
    const maintenancePrete = ecouterMaintenance();
    A.onAuthStateChanged(auth, async (u) => {
      adminCache = null;
      verifEnCours = !!u;
      creeAuth = u && u.metadata && u.metadata.creationTime ? Date.parse(u.metadata.creationTime) || 0 : 0;
      courant = u ? {
        uid: u.uid,
        nom: (nomEnAttente || u.displayName || (u.email || "").split("@")[0] || "Moi").slice(0, 40),
        email: u.email || null,
        photo: photoSure(u.photoURL),
        image: null,
        avatar: null,
      } : null;
      if (u && calEnAttente) { // envoyé au compte par synchroniser(), même en attente de validation ; Google peut rouvrir un ancien compte : son choix reste
        if (calEnAttente.sur || Date.now() - creeAuth < 10 * 60000) ecrire(CLE_CHOIX_CAL, { uid: u.uid, id: calEnAttente.id, t: Date.now() });
        calEnAttente = null;
      }
      if (OBS) { // l'admin connecté prend l'identité du compte observé, sans droits d'admin
        if (!u || !(await testerAdmin())) return finObservation();
        courant = { uid: OBS.uid, nom: OBS.nom || "Membre", email: null, photo: null, image: null, avatar: null };
        adminCache = false;
      }
      if (!u) { droits = null; try { localStorage.removeItem(CLE_DROITS); } catch {} drapeauVerrous(catalogueBrut()); }
      await Promise.all([u ? verifierCompte() : null, horsConnexion() ? null : maintenancePrete]); // compte suspendu, expiré ou en attente, site fermé : écran adapté
      await organisationPubliee();
      surAuth(); // la page s'affiche sans attendre la synchronisation
      if (u && !refus && /\/outils\//.test(location.pathname)) installerBoutonRetour();
      if (u && !horsConnexion()) await suiteSession(); // hors connexion : au retour du réseau (reprendreSession)
      finPret();
      notifier();
      if (u && !refus && !OBS) garderSite();
    });
  } catch (e) {
    console.warn("Comptes indisponibles :", e.message);
    fb = null;
    surAuth();
    finPret();
  }
}
/** Une fois le compte vérifié, avec le réseau : journal, synchronisation, notifications, annonces. */
async function suiteSession() {
  if (!OBS) journalOuverture();
  try { await synchroniser(); envoiReussi(); }
  catch (e) { echecEnvoi("Synchro impossible", e); }
  if (!OBS) majNotifFin();
  if (!refus) ecouterAnnonces();
}
/** Page ouverte hors connexion, réseau revenu : compte vérifié, progression envoyée, page à jour. */
let reprise = null;
function reprendreSession() {
  if (!fb) { // Firebase n'avait pas pu être chargé : l'accueil se recharge ; une page d'outil continue (progression sur l'appareil, envoyée à la page suivante)
    if (comptesActifs && document.documentElement.hasAttribute("data-porte") && sessionConnue() && !saisieEnCours()) location.reload();
    return;
  }
  if (!courant || syncFaite) { resynchroniser(); return; }
  reprise ||= (async () => {
    await verifierCompte();
    await organisationPubliee();
    surAuth();
    await suiteSession();
    notifier();
    if (!refus && !OBS) garderSite();
  })().catch((e) => console.warn("Reprise impossible :", e.code || e.message)).finally(() => { reprise = null; });
}
Promise.resolve().then(() => { if (comptesActifs && !authConnue && acces() === "ok") appliquerAcces(); }); // session connue : page affichée tout de suite, puis vérifiée
demarrer();

/* Fusionne l'appareil et le compte, puis n'écrit que ce qui a changé (ouvrir une page ne renvoie plus toute la progression).
   Modules et favoris : fusion à trois voies (progression.js) avec la base « base:<id> », dernier état commun à l'appareil et au compte ;
   ce qui a été fait sur deux appareils est réuni. Rejouée au retour dans l'appli et au retour du réseau (resynchroniser).
   ⚠️ Tout nouveau champ du document doit être ajouté ici (et dans firestore.rules). */
let syncFaite = false, derniereSync = 0, syncEnCours = null;
function synchroniser() { return syncEnCours || (syncEnCours = fusionnerCompte().finally(() => { syncEnCours = null; })); }
/** Les pages ouvertes relisent leur progression sur l'appareil (elles écoutent « compte-pret »). */
const prevenirPages = () => window.dispatchEvent(new Event("compte-pret"));
async function fusionnerCompte() {
  const { F, db } = fb;
  const u = courant;
  const ref = F.doc(db, "users", u.uid);
  const snap = await F.getDoc(ref);
  if (!courant || courant.uid !== u.uid) return; // déconnexion entre-temps
  const distant = snap.exists() ? snap.data() : {};

  // Progression d'un autre compte restée ici (session expirée sans déconnexion) : jamais versée dans celui-ci
  const proprietaire = lire("progression-de", null);
  if (proprietaire && proprietaire !== u.uid) { effacerProgressionLocale(true); ecrireFavoris(new Set()); try { localStorage.removeItem("base:favoris"); localStorage.removeItem("remise"); } catch {} }
  ecrire("progression-de", u.uid);

  // Progression remise à zéro depuis un autre appareil : la copie de cet appareil est plus ancienne, on l'efface d'abord
  const remise = Number(distant.remise) > 0 ? Math.floor(Number(distant.remise)) : 0;
  const effacee = remise > (Number(lire("remise", 0)) || 0);
  if (effacee) { effacerProgressionLocale(); ecrire("remise", remise); }

  // Remises à zéro par outil : union de l'appareil et du compte, appliquée une fois par appareil
  const dz = distant.modules && distant.modules.reinit && distant.modules.reinit.o && typeof distant.modules.reinit.o === "object" ? distant.modules.reinit.o : {};
  const rz = { ...dz };
  for (const [id, m] of Object.entries(reinitLocal())) rz[id] = Math.max(Number(rz[id]) || 0, Number(m) || 0);
  const raz = new Set(appliquerReinit(rz));
  const avantRz = (o, t) => { const m = Number(rz[o]) || 0; return m > 0 && (Number(t) || 0) < m; };

  // Scores : on garde le meilleur de l'appareil et du compte
  const scores = {};
  for (const [id, s] of Object.entries(distant.scores || {})) {
    if (scoreValide(s) && !raz.has(id)) scores[id] = { best: s.best, total: s.total };
  }
  for (const [id, s] of Object.entries(scoresLocaux())) {
    const d = scores[id];
    if (!d || s.best / s.total > d.best / d.total) scores[id] = s;
  }
  for (const [id, s] of Object.entries(scores)) ecrire(cleScore(id), s);

  // Favoris : ajouts et retraits faits de chaque côté depuis la dernière synchronisation (hors ligne compris)
  const favCompte = Array.isArray(distant.favoris) ? distant.favoris : null, favBase = lire("base:favoris", null);
  const favoris = new Set(!favCompte ? favorisLocaux() : !favBase ? favCompte : fusion3(favBase, [...favorisLocaux()], favCompte, true));
  ecrireFavoris(favoris);

  // Activité : maximum par jour
  const activite = { ...(distant.activite && typeof distant.activite === "object" ? distant.activite : {}) };
  for (const [j, n] of Object.entries(activiteLocale())) activite[j] = Math.max(activite[j] || 0, n);
  const act = elaguer(activite);
  ecrire("activite", act);

  // Révisions (répétition espacée) : la plus récente de chaque question gagne
  const revs = { ...(distant.revisions && typeof distant.revisions === "object" ? distant.revisions : {}) };
  for (const [k, e] of Object.entries(revisionsLocales())) { const d = revs[k]; if (!d || (Number(d.t) || 0) < (Number(e.t) || 0)) revs[k] = e; }
  const revisions = {};
  for (const [k, e] of Object.entries(revs).sort((a, b) => (Number(b[1]?.t) || 0) - (Number(a[1]?.t) || 0)).slice(0, MAX_REVISIONS)) {
    const s = revisionSure(e);
    if (s && !avantRz(s.o, s.t)) revisions[k] = s;
  }
  ecrire("revisions", revisions);

  // Modules de révision : fusion de l'appareil et du compte ; un état antérieur à une remise à zéro du module est écarté
  const modules = {};
  let change = effacee || raz.size > 0; // l'appareil reçoit du nouveau (ou une remise à zéro) : les pages ouvertes doivent le relire
  lotModules = {};    // ce qui attendait est dans l'état de l'appareil, donc dans la fusion ; l'envoyer ensuite effacerait l'apport du compte
  const dm = objet(distant.modules);
  const remiseModule = (cle) => Object.entries(rz).filter(([o]) => cleModuleDe(o) === cle).reduce((x, [, m]) => Math.max(x, Number(m) || 0), 0);
  releverMaitrises();
  for (const id of new Set([...Object.keys(dm), ...listeModules()])) {
    if (!idModuleValide(id)) continue;
    if (id === "reinit") { const t = Math.max(Number(etatModule(id)?.t) || 0, Number(dm[id]?.t) || 0); modules[id] = { t, o: rz }; ecrire(id, modules[id]); continue; }
    if (id === "notes") { const l = objet(etatModule(id)), d = objet(dm[id]), n = fusionNotes(objet(objet(lire("base:notes", null)).n), objet(l.n), objet(d.n)), pareil = egal(n, objet(l.n)); modules[id] = { t: Math.max(Number(l.t) || 0, Number(d.t) || 0) + (pareil ? 0 : 1), n }; if (!pareil) { ecrire(id, modules[id]); change = true; } continue; }
    if (id === "maitrises") { modules[id] = reunirMaitrises(objet(etatModule(id)), objet(dm[id]), remiseModule, () => { change = true; }); continue; }
    const mz = remiseModule(id);
    const apresRz = (e) => (e && typeof e === "object" && !Array.isArray(e) && !(mz && (Number(e.t) || 0) < mz) ? e : null);
    const l = apresRz(etatModule(id)), d = apresRz(dm[id]);
    if (!l && !d) continue;
    modules[id] = !d ? l : !l ? d : fusionModule(lire("base:" + id, null), l, d);
    if (!l || !egal(l, modules[id])) { ecrire(id, modules[id]); change = true; }
  }
  ecrire("modules", Object.keys(modules));

  // Calendrier choisi par le membre : le plus récent de l'appareil et du compte
  const cd = choixCalSur(distant.cal), cl = choixCalLocal();
  const cal = !cd ? cl : !cl ? cd : cl.t >= cd.t ? cl : cd;
  if (cal) ecrire(CLE_CHOIX_CAL, { uid: u.uid, ...cal });

  if (nomEnAttente) { u.nom = nomEnAttente; nomEnAttente = null; }
  else if (distant.nom) u.nom = String(distant.nom).slice(0, 40);
  u.avatar = avatarSur(distant.avatar);
  if (OBS) { u.email = typeof distant.email === "string" ? distant.email : null; u.photo = photoSure(distant.photo); }
  u.image = imageSure(distant.image);
  u.nouveau = !snap.exists();

  // tout de suite après l'écriture sur l'appareil, sans attendre le compte : une page ouverte ne réécrit jamais un état dépassé
  if (change) prevenirPages();

  const etat = {
    nom: u.nom, email: u.email ? String(u.email).slice(0, 120) : null, photo: u.photo, avatar: u.avatar, image: u.image,
    favoris: [...favoris], scores, activite: act, revisions, ...(cal ? { cal } : {}), ...(remise ? { remise } : {}),
  };
  if (!snap.exists()) await F.setDoc(ref, { ...etat, modules, creeLe: F.serverTimestamp(), vuLe: F.serverTimestamp() });
  else {
    const args = [];
    const cartes = { scores: etat.scores, activite: etat.activite, revisions: etat.revisions }; // une entrée par outil, jour ou question
    for (const [k, v] of Object.entries(etat)) if (!(k in cartes && estCarte(distant[k])) && !egal(v, distant[k])) args.push(k, v);
    for (const [k, v] of Object.entries(cartes)) if (estCarte(distant[k])) args.push(...champs([k], distant[k], v));
    for (const id of new Set([...Object.keys(dm), ...Object.keys(modules)])) {
      if (modules[id] === undefined) args.push(new F.FieldPath("modules", id), F.deleteField());
      else if (estCarte(dm[id])) args.push(...champs(["modules", id], dm[id], modules[id]));
      else args.push(new F.FieldPath("modules", id), modules[id]);
    }
    for (const k of Object.keys(distant)) if (!CHAMPS_MEMBRE.includes(k)) args.push(new F.FieldPath(k), F.deleteField()); // ancien champ, refusé par les règles
    if (!distant.creeLe) args.push("creeLe", F.serverTimestamp());
    await F.updateDoc(ref, "vuLe", F.serverTimestamp(), ...args);
  }
  for (const [id, e] of Object.entries(modules)) ecrire("base:" + id, e);
  ecrire("base:favoris", [...favoris]);
  syncFaite = true; derniereSync = Date.now();
  if (Object.keys(lotModules).length) { clearTimeout(minuteurModules); minuteurModules = setTimeout(envoyerModules, 500); } // sauvegardes faites pendant la synchronisation
  await majProfilPublic();
}
const estCarte = (x) => !!x && typeof x === "object" && !Array.isArray(x);
/* champs de users/{uid} acceptés par firestore.rules (profilValide) */
const CHAMPS_MEMBRE = ["nom", "email", "photo", "avatar", "image", "favoris", "scores", "activite", "revisions", "modules", "cal", "remise", "creeLe", "vuLe", "ou"];
/** Arguments de updateDoc pour passer une carte de champs de « avant » à « apres » : seulement les valeurs changées. */
function champs(chemin, avant, apres) {
  const { F } = fb;
  return correctif(avant, apres).flatMap(([c, action, v]) => [new F.FieldPath(...chemin, ...c),
    action === "retirer" ? F.deleteField() : action === "ajouter" ? F.arrayUnion(...v) : action === "oter" ? F.arrayRemove(...v) : v]);
}
/* Retour dans l'appli (elle reste ouverte des jours) ou retour du réseau : la progression faite ailleurs est reprise avant de continuer.
   Au plus une fois par minute ; les pages ne sont redessinées que si quelque chose a changé. */
async function resynchroniser() {
  if (!fb || !courant || refus || OBS || !syncFaite || Date.now() - derniereSync < 60000) return;
  try { await synchroniser(); envoiReussi(); } catch (e) { echecEnvoi("Synchro impossible", e); }
}

/* Profil public (profils/{uid}) : nom et avatar visibles des autres membres connectés,
   pour les commentaires et la messagerie. Rien d'autre (ni e-mail, ni progression). */
async function majProfilPublic() {
  if (!fb || !courant) return;
  const { F, db } = fb, p = { nom: courant.nom, photo: courant.photo || null, avatar: courant.avatar || null, image: courant.image || null };
  const trace = [courant.uid, p.nom, p.photo, p.avatar, p.image ? p.image.length + p.image.slice(-24) : ""].join("|"); // déjà publié d'ici : rien à écrire
  if (lire("profil-publie", "") === trace) return;
  try {
    await F.setDoc(F.doc(db, "profils", courant.uid), { ...p, majLe: F.serverTimestamp() });
    ecrire("profil-publie", trace);
  } catch (e) {
    console.warn("Profil public non synchronisé :", e.code || e.message);
  }
}

/* ---------- Journal des connexions et des actions (Admin ▸ Membres ▸ fiche ; mention dans « À propos ») ----------
   journal/{uid}/entrees/{id} = { type: connexion | visite | page | score | deconnexion, quoi, detail, page, le, ip, ville, pays, app, nav, os } :
   écrit par le membre, lu et effacé par l'admin seul ; entrées de plus de 90 jours effacées à la lecture. Rien en mode observation. */
const GARDE_JOURNAL = 90 * 864e5;
const coupe = (v, n) => String(v == null ? "" : v).slice(0, n);
function appareil() {
  const ua = navigator.userAgent || "";
  const os = /Android/i.test(ua) ? "Android" : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "iOS" : /Windows/i.test(ua) ? "Windows" : /Mac OS X/i.test(ua) ? "macOS" : /CrOS/.test(ua) ? "ChromeOS" : /Linux/i.test(ua) ? "Linux" : "Autre";
  const nav = /Edg\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /OPR\/|Opera/.test(ua) ? "Opera" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /CriOS|Chrome/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "Autre";
  const app = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) ? "Tablette" : /Mobi|iPhone|Android/i.test(ua) ? "Téléphone" : "Ordinateur";
  const appli = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches;
  return { app: app + (appli ? " · appli installée" : ""), nav, os };
}
let lieuEnCours = null;
function lieu() { // adresse IP et ville approximative, une fois par onglet (service public ipapi.co, sinon ipwho.is)
  if (lieuEnCours) return lieuEnCours;
  lieuEnCours = (async () => {
    try { const l = JSON.parse(sessionStorage.getItem("journal-lieu") || "null"); if (l && l.ip) return l; } catch {}
    const lire = async (url, f) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 4000); try { const r = await fetch(url, { signal: c.signal, cache: "no-store" }); return r.ok ? f(await r.json()) : null; } finally { clearTimeout(t); } };
    let l = null;
    try { l = await lire("https://ipapi.co/json/", (j) => (j && j.ip ? { ip: j.ip, ville: [j.city, j.region].filter(Boolean).join(", "), pays: j.country_name || "" } : null)); } catch {}
    if (!l) try { l = await lire("https://ipwho.is/", (j) => (j && j.ip ? { ip: j.ip, ville: [j.city, j.region].filter(Boolean).join(", "), pays: j.country || "" } : null)); } catch {}
    l = l ? { ip: coupe(l.ip, 45), ville: coupe(l.ville, 80), pays: coupe(l.pays, 60) } : { ip: "", ville: "", pays: "" };
    try { if (l.ip) sessionStorage.setItem("journal-lieu", JSON.stringify(l)); } catch {}
    return l;
  })();
  return lieuEnCours;
}
async function journaliser(type, quoi, detail, plus = {}) {
  if (OBS || !fb || !courant) return;
  try {
    const { F, db } = fb, uid = courant.uid, l = await lieu();
    await F.addDoc(F.collection(db, "journal", uid, "entrees"), {
      type, quoi: coupe(quoi, 80), detail: coupe(detail, 160), page: coupe(decodeURIComponent(location.pathname.split("/").pop() || "index.html") + location.hash.replace(/^#recherche\/.*/, "#recherche"), 80), // le texte cherché n'est pas noté
      le: F.serverTimestamp(), ...l, ...appareil(), ...plus,
    });
  } catch (e) { /* journal facultatif : jamais bloquant */ }
}
/* Notification « Il reste 10 min » avant la fin des cours (demande du 08/12/2026), réglage notifFin de l'appareil (Réglages ▸ Fin de cours).
   Abonnement Web Push du navigateur (clé publique site/vapid) gardé dans notifs/{empreinte de l'adresse} = { uid, cal, abo, le } ;
   envoyé par .github/notifications.js (GitHub Actions, toutes les 30 min). iPhone : seulement depuis l'appli installée (iOS 16.4+). */
const CLE_NOTIF = "notif-fin-id";
/* Appli Android (dossier android-app/, coque Capacitor qui affiche le site) : notifications par Firebase Cloud Messaging, bien plus fiables que le
   navigateur (jeton géré par Google Play services, message gardé jusqu'à 4 semaines, reçu après un redémarrage sans ouvrir l'appli).
   `appareils/{id}` = { uid, cal, token, fin, ann, le } ; id aléatoire propre à l'installation (localStorage appareil-id). */
export const appliAndroid = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const pushNatif = () => window.Capacitor.Plugins.PushNotifications;
/** Autorisation des notifications : « granted » dans l'appli une fois activées, sinon celle du navigateur. */
export const permissionNotif = () => (appliAndroid() ? (localStorage.getItem("notif-natif") === "1" ? "granted" : "default") : Notification.permission);
export const demanderNotif = () => (appliAndroid() ? Promise.resolve("default") : Notification.requestPermission());
let natifEcoute = false;
async function jetonNatif(demander) {
  const P = pushNatif();
  const droit = await (demander ? P.requestPermissions() : P.checkPermissions());
  if (droit.receive !== "granted") {
    try { localStorage.removeItem("notif-natif"); } catch {}
    if (demander) throw Object.assign(new Error("Notifications refusées : les autoriser dans Paramètres du téléphone ▸ Applications ▸ EOPour les nuls ▸ Notifications."), { code: "notif/refus" });
    return null;
  }
  if (!natifEcoute) {
    natifEcoute = true;
    // appli ouverte : Android n'affiche rien tout seul, la fenêtre d'annonce du site prend le relais
    // appli ouverte au premier plan : une annonce arrive aussi par le pop-up du site (avec son image) ; les autres messages gardent la fenêtre simple
    P.addListener("pushNotificationReceived", (n) => { try { if (!/^annonce-/.test((n.data && n.data.tag) || "")) fenetreAnnonce({ titre: n.title || "", texte: n.body || "", le: Date.now() }); } catch {} });
    // clic sur la notification : page du site (accueil, outil) dans l'appli, adresse externe dans le navigateur
    P.addListener("pushNotificationActionPerformed", (a) => {
      const u = urlAnnonceSure(a && a.notification && a.notification.data && a.notification.data.url);
      if (!u) return;
      if (/^https:/.test(u)) { try { window.open(u, "_blank"); } catch {} }
      else if (/^\.\/#/.test(u)) location.hash = u.slice(2);
      else if (/^#/.test(u)) location.hash = u.slice(1);
      else location.href = location.origin + "/" + u.replace(/^\.\//, "");
    });
  }
  try { await P.createChannel({ id: "rappels", name: "Rappels et annonces", description: "Fin de cours, annonces et messages", importance: 5, visibility: 1, vibration: true }); } catch {}
  return new Promise((ok, non) => {
    const fin = setTimeout(() => non(Object.assign(new Error("Google Play services ne répond pas : vérifier la connexion internet et que Google Play services est à jour."), { code: "notif/inscription" })), 25000);
    Promise.all([
      P.addListener("registration", (j) => { clearTimeout(fin); ok(j.value); }),
      P.addListener("registrationError", (e) => { clearTimeout(fin); non(Object.assign(new Error("Inscription refusée : " + ((e && e.error) || "erreur")), { code: "notif/inscription" })); }),
    ]).then((ls) => { const t = setTimeout(() => ls.forEach((l) => l.remove()), 26000); void t; P.register(); });
  });
}
async function enregistrerNatif(jeton, force) {
  const q = quoiNotif(force), { F, db } = fb;
  let id = localStorage.getItem("appareil-id");
  if (!id) { id = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, "0")).join(""); localStorage.setItem("appareil-id", id); }
  await F.setDoc(F.doc(db, "appareils", id), { uid: courant.uid, cal: calendrierSuivi(), token: jeton, fin: q.fin, ann: q.ann, le: F.serverTimestamp() });
  try { localStorage.setItem("notif-natif", "1"); localStorage.setItem("natif-jeton", jeton); } catch {}
}
/** "ok", "ios" (à installer d'abord sur l'écran d'accueil), "refuse" (bloquées dans le navigateur) ou "non" (navigateur sans notifications). */
export function notifFinPossible() {
  if (appliAndroid()) return "ok";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window))
    return /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "ios" : "non";
  return Notification.permission === "denied" ? "refuse" : "ok";
}
const octets = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
async function empreinte(t) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(h)].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const calendrierSuivi = () => (droitsActuels().admin ? calendrierAdmin() || "" : monCalendrier());
async function abonnement(creer) {
  const { F, db } = fb;
  const d = await F.getDoc(F.doc(db, "site", "vapid"));
  const cle = d.exists() && d.data().publique;
  if (!cle) throw Object.assign(new Error("Notifications pas encore disponibles sur le site."), { code: "notif/indisponible" });
  const reg = await avecDelai(navigator.serviceWorker.ready, 10000, "Service de l'appli pas encore prêt : recharger la page puis réessayer.", "notif/sw");
  let abo = await reg.pushManager.getSubscription();
  const k = abo && abo.options && abo.options.applicationServerKey;
  if (abo && k && octets(cle).join() !== new Uint8Array(k).join()) { await abo.unsubscribe().catch(() => {}); abo = null; } // clé changée
  if (!abo && creer) abo = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octets(cle) });
  return abo;
}
/* Ce que l'appareil reçoit : fin = « Il reste N min », ann = annonces de l'admin. Réglage notifAnn absent (null) : suit la fin de cours. */
function quoiNotif(force = {}) {
  const r = (window.Reglages && window.Reglages.lire()) || {};
  const fin = "fin" in force ? !!force.fin : !!r.notifFin;
  const ann = "ann" in force ? !!force.ann : r.notifAnn == null ? fin : !!r.notifAnn;
  return { fin, ann };
}
async function enregistrerAbonnement(abo, force) {
  const j = abo.toJSON(), id = await empreinte(j.endpoint), q = quoiNotif(force);
  const { F, db } = fb;
  await F.setDoc(F.doc(db, "notifs", id), {
    uid: courant.uid, cal: calendrierSuivi(), abo: { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, fin: q.fin, ann: q.ann, le: F.serverTimestamp(),
  });
  try { localStorage.setItem(CLE_NOTIF, id); } catch {}
}
// chaque étape a une limite de temps : l'interrupteur ne reste jamais bloqué sans explication
const avecDelai = (p, ms, message, code) => Promise.race([p, new Promise((_, non) => setTimeout(() => non(Object.assign(new Error(message), { code })), ms))]);
function messageNotif(e) {
  const n = (e && (e.name || "")) + " " + (e && (e.message || ""));
  if (e && e.code && String(e.code).startsWith("notif/")) return e.message;
  if (e && e.code === "permission-denied") return "Enregistrement refusé par la base de données (règles). Code : permission-denied.";
  if (/NotAllowed/i.test(n)) return "Notifications refusées pour ce site : les autoriser dans les réglages du navigateur (cadenas ou Paramètres du site ▸ Notifications).";
  if (/AbortError|push service/i.test(n)) return "Le service de notifications du téléphone ne répond pas (Google Play ou navigateur). Code : " + (e.name || "AbortError") + "." + (/SamsungBrowser/i.test(navigator.userAgent) ? " Essayer depuis Chrome (⋮ ▸ Ajouter à l'écran d'accueil)." : "");
  if (/InvalidState|InvalidAccess/i.test(n)) return "Inscription impossible sur ce navigateur. Code : " + e.name + ".";
  return "Activation impossible : " + (e && (e.code || e.name || "erreur")) + (e && e.message ? " · " + String(e.message).slice(0, 120) : "");
}
/** Active la notification sur cet appareil. permission : résultat de Notification.requestPermission() demandé au clic ;
    etape(texte) : avancement affiché sous l'interrupteur. Erreur : message en français prêt à afficher. */
export async function activerNotifFin(permission, etape = () => {}, force = { fin: true }) {
  const MAIN = "Paramètres du téléphone ▸ Applications ▸ EOPour les nuls (ou Chrome) ▸ Notifications ▸ Autoriser ; dans Chrome : ⋮ ▸ Paramètres ▸ Paramètres des sites ▸ Notifications ▸ eopourlesnuls.web.app ▸ Autoriser. Puis réessayer.";
  try {
    exigerComptes();
    if (!courant) throw Object.assign(new Error("Connexion nécessaire."), { code: "notif/connexion" });
    if (OBS) throw Object.assign(new Error("Indisponible en observation."), { code: "notif/observation" });
    if (appliAndroid()) {
      etape("Autorisation d'Android…");
      const jeton = await jetonNatif(true);
      etape("Enregistrement…");
      await avecDelai(enregistrerNatif(jeton, force), 15000, "Enregistrement impossible (connexion internet ?).", "notif/enregistrement");
      return;
    }
    etape("Autorisation du navigateur…");
    // déjà autorisé : pas de demande. Sinon la demande peut rester sans réponse (Chrome la cache dans une appli installée) :
    // après 8 s on tente quand même l'inscription, qui réussit si l'autorisation a été donnée dans les réglages.
    let p = Notification.permission;
    if (p !== "granted") {
      try { p = await avecDelai(Promise.resolve(permission || Notification.requestPermission()), 8000, "", "notif/autorisation"); }
      catch { p = "sans réponse"; }
    }
    if (p === "denied") throw Object.assign(new Error("Notifications refusées pour ce site. Autoriser à la main : " + MAIN), { code: "notif/refus" });
    etape("Inscription de l'appareil…");
    let abo;
    const CONSEIL = /SamsungBrowser/i.test(navigator.userAgent)
      ? " Samsung Internet n'obtient pas de réponse du service de notifications : installer le site depuis Chrome (⋮ ▸ Ajouter à l'écran d'accueil) et activer les notifications depuis cette icône. Vérifier aussi que Google Play services n'est pas en « Applis en veille prolongée » (Paramètres ▸ Batterie)."
      : /Android/i.test(navigator.userAgent) ? " Vérifier que Google Play services est à jour et n'est pas mis en veille par l'économiseur de batterie, puis réessayer." : "";
    try { abo = await avecDelai(abonnement(true), 25000, "Le téléphone n'a pas pu s'inscrire aux notifications (délai dépassé)." + CONSEIL, "notif/inscription"); }
    catch (e) {
      if (p !== "granted" && !(e && e.code === "notif/indisponible")) throw Object.assign(new Error("Le navigateur n'a pas donné l'autorisation. Autoriser à la main : " + MAIN), { code: "notif/refus" });
      throw e;
    }
    etape("Enregistrement…");
    await avecDelai(enregistrerAbonnement(abo, force), 15000, "Enregistrement impossible (connexion internet ?).", "notif/enregistrement");
  } catch (e) {
    console.warn("Notification de fin de cours :", e);
    let diag = "";
    if (!appliAndroid()) try {
      const reg = await avecDelai(navigator.serviceWorker.getRegistration(), 3000, "", "x");
      const etat = reg && reg.pushManager.permissionState ? await avecDelai(reg.pushManager.permissionState({ userVisibleOnly: true }), 3000, "", "x") : "?";
      const appli = matchMedia("(display-mode: standalone)").matches ? "appli" : "navigateur";
      diag = ` (détail : ${Notification.permission} · ${etat} · ${appli} · ${reg ? "sw" : "sans sw"})`;
    } catch {}
    throw Object.assign(new Error(messageNotif(e) + diag), { code: (e && e.code) || "notif/erreur" });
  }
}
/** Coupe une sorte de notification (force = { fin: false } ou { ann: false }) ; l'appareil reste abonné si l'autre reste active. */
export async function desactiverNotif(force) {
  const q = quoiNotif(force);
  if ((q.fin || q.ann) && fb && courant && !OBS && appliAndroid()) {
    try { const j = localStorage.getItem("natif-jeton"); if (j) { await enregistrerNatif(j, force); return; } } catch {}
  }
  if ((q.fin || q.ann) && fb && courant && !OBS) {
    try { const abo = await abonnement(false); if (abo) { await enregistrerAbonnement(abo, force); return; } } catch {}
  }
  await desactiverNotifFin();
}
/** Désactive toute notification sur cet appareil (abonnement du navigateur et document retirés). */
export async function desactiverNotifFin() {
  if (!fb) return;
  if (appliAndroid()) {
    let nid = null; try { nid = localStorage.getItem("appareil-id"); localStorage.removeItem("notif-natif"); localStorage.removeItem("natif-jeton"); } catch {}
    if (nid && courant && !OBS) await fb.F.deleteDoc(fb.F.doc(fb.db, "appareils", nid)).catch(() => {});
    return;
  }
  let id = null;
  try { id = localStorage.getItem(CLE_NOTIF); localStorage.removeItem(CLE_NOTIF); } catch {}
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const abo = reg && (await reg.pushManager.getSubscription());
    if (abo) { id = id || (await empreinte(abo.endpoint)); await abo.unsubscribe(); }
  } catch {}
  if (id && courant && !OBS) await fb.F.deleteDoc(fb.F.doc(fb.db, "notifs", id)).catch(() => {});
}
/** À chaque ouverture (une fois par onglet) et après un changement de calendrier : abonnement et calendrier suivi tenus à jour. */
export async function majNotifFin(forcer) {
  if (OBS || !fb || !courant || refus || !window.Reglages) return;
  const q = quoiNotif();
  if (!q.fin && !q.ann) return;
  if (notifFinPossible() !== "ok") return;
  if (appliAndroid()) {
    // jeton Google renouvelé et calendrier suivi tenus à jour à chaque ouverture de l'appli
    try { const j = await jetonNatif(false); if (j) await enregistrerNatif(j); } catch (e) { console.warn("Notifications de l'appli :", e.message); }
    return;
  }
  if (Notification.permission !== "granted") return;
  try {
    if (!forcer && sessionStorage.getItem("notif-fin-maj") === courant.uid) return;
    sessionStorage.setItem("notif-fin-maj", courant.uid);
  } catch {}
  try {
    /* Réparation automatique : si le serveur a effacé l'abonnement de cet appareil (refus 404 ou 410 du service de notifications), le
       navigateur peut encore en garder un mort ; il est alors supprimé et un neuf est créé, sans action de la personne. */
    const ancien = await abonnement(false);
    if (ancien && !(await fb.F.getDoc(fb.F.doc(fb.db, "notifs", await empreinte(ancien.endpoint)))).exists()) await ancien.unsubscribe().catch(() => {});
    await enregistrerAbonnement(await abonnement(true));
  } catch (e) { console.warn("Notification de fin de cours :", e.message); }
}

/* ---------- Annonces de l'admin (demande du 09/12/2026 : « des broadcast qui envoient une petite notif et publient ») ----------
   site/annonces = { liste: { <id>: { titre, texte, le (ms), notif, envoi?: { le, nb } } }, majLe } : lu par les membres, écrit par l'admin ;
   affichées en bandeau sur l'accueil ; notification envoyée par .github/notifications.js (champ envoi écrit par le compte de service).
   Envoi immédiat : l'admin déclenche le workflow « annonces » par l'API GitHub avec un jeton gardé sur son appareil (localStorage). */
/* Annonce enrichie (14/12/2026 : « envoyer des images etc ») : image (identifiant dans medias/, servie aux notifications par la fonction imageNotif),
   url + bouton (ouverts au clic), popup / accueil (false = pas de fenêtre / pas de bandeau ; absent = oui), pour = { uids } ou { cal } (absent = tout le monde),
   le = date de publication, future si l'envoi est programmé. */
export const urlAnnonceSure = (u) => { u = String(u || "").trim().slice(0, 300); return /^https:\/\/[^\s]+$/.test(u) || /^(\.\/|#|outils\/)[^\s]*$/.test(u) ? u : ""; };
const pourSur = (p) => (p && Array.isArray(p.uids) ? { uids: p.uids.filter((u) => typeof u === "string").slice(0, 200) } : p && typeof p.cal === "string" ? { cal: p.cal.slice(0, 24) } : null);
const annoncesSures = (l) => Object.entries(l && typeof l === "object" ? l : {})
  .filter(([, a]) => a && typeof a.texte === "string" && Number.isFinite(a.le))
  .map(([id, a]) => ({ id, titre: String(a.titre || "").slice(0, 80), texte: a.texte.slice(0, 400), le: a.le, notif: !!a.notif, envoi: a.envoi && typeof a.envoi === "object" ? { le: Number(a.envoi.le) || 0, nb: Number(a.envoi.nb) || 0 } : null,
    popup: a.popup !== false, accueil: a.accueil !== false, image: /^[A-Za-z0-9]{8,40}$/.test(a.image || "") ? a.image : "", url: urlAnnonceSure(a.url), bouton: String(a.bouton || "").slice(0, 24), pour: pourSur(a.pour) }))
  .sort((a, b) => b.le - a.le);
/** Annonce à montrer à ce compte, dans la zone « popup » ou « accueil » : publiée (pas programmée plus tard), zone active, destinataire. */
export function annonceVisible(a, zone) {
  if (a.le > Date.now() + 1000) return false;
  if (zone === "popup" ? !a.popup : zone === "accueil" ? !a.accueil : false) return false;
  const p = a.pour;
  if (!p) return true;
  if (p.uids) return !!courant && p.uids.includes(courant.uid);
  return monCalendrier() === (p.cal || "");
}
/** Annonces gardées sur l'appareil (les plus récentes d'abord). */
export function annoncesLocales() { return annoncesSures(lire("annonces", {})); }
/** Annonces publiées (relues sur le serveur, gardées sur l'appareil). */
export async function chargerAnnonces() {
  await pret;
  if (!fb || !courant || refus) return annoncesLocales();
  try {
    const snap = await fb.F.getDoc(fb.F.doc(fb.db, "site", "annonces"));
    const liste = (snap.exists() && snap.data().liste) || {};
    if (!OBS) ecrire("annonces", JSON.parse(JSON.stringify(liste, (k, v) => (v && typeof v.toMillis === "function" ? v.toMillis() : v))));
    return annoncesSures(liste);
  } catch { return annoncesLocales(); }
}
/* Écoute en direct (demande du 09/12/2026 : « qu'elles apparaissent sans refresh [...] même sur un module ; disparaît en 10 s mais reste sur
   l'accueil ») : à chaque nouvelle annonce, fenêtre en haut de l'écran sur toute page du site (10 s), une seule fois par appareil
   (localStorage annonces-pop) et seulement pour les annonces des dernières 24 h ; événement « annonces » pour le bandeau de l'accueil. */
let annoncesEcoutees = false, minuteurAnnonce = null;
function ecouterAnnonces() {
  if (annoncesEcoutees || !fb) return;
  annoncesEcoutees = true;
  // fenêtre d'une annonce nouvelle, et rendez-vous à l'heure de la prochaine annonce programmée (la page reste ouverte)
  const evaluer = () => {
    const liste = annoncesSures(lire("annonces", {}));
    window.dispatchEvent(new CustomEvent("annonces"));
    const vues = lire("annonces-pop", []), fermees = lire("annonces-vues", []);
    const neuve = liste.find((a) => a.le > Date.now() - 864e5 && annonceVisible(a, "popup") && !vues.includes(a.id) && !fermees.includes(a.id));
    if (neuve) { ecrire("annonces-pop", [neuve.id, ...vues].slice(0, 40)); fenetreAnnonce(neuve); }
    clearTimeout(minuteurAnnonce);
    const prochaine = Math.min(...liste.map((a) => a.le).filter((t) => t > Date.now() + 1000), Infinity);
    if (prochaine < Date.now() + 2 * 864e5) minuteurAnnonce = setTimeout(evaluer, Math.min(prochaine - Date.now() + 1500, 2147000000));
  };
  try {
    fb.F.onSnapshot(fb.F.doc(fb.db, "site", "annonces"), (snap) => {
      if (snap.metadata.fromCache && !snap.exists()) return;
      const liste = (snap.exists() && snap.data().liste) || {};
      ecrire("annonces", JSON.parse(JSON.stringify(liste, (k, v) => (v && typeof v.toMillis === "function" ? v.toMillis() : v))));
      retirerNotifsSupprimees(Object.keys(liste));
      evaluer();
    }, () => { annoncesEcoutees = false; });
  } catch { annoncesEcoutees = false; }
}
/* Notifications d'annonces encore affichées sur l'appareil (tag « annonce-<id> ») dont l'annonce a été supprimée : retirées. */
async function retirerNotifsSupprimees(ids) {
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (!reg || !reg.getNotifications) return;
    for (const n of await reg.getNotifications()) if (/^annonce-/.test(n.tag) && !ids.includes(n.tag.slice(8))) n.close();
  } catch {}
}
const ICO_ANNONCE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/></svg>';
const echapper = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
/** Moment d'une annonce en mots : « À l'instant », « Il y a 5 min », « Aujourd'hui à 9 h 05 », « 9 décembre ». */
export function momentAnnonce(le) {
  const min = Math.round((Date.now() - le) / 60000), d = new Date(le);
  if (min < 2) return "À l'instant";
  if (min < 60) return `Il y a ${min} min`;
  if (d.toDateString() === new Date().toDateString()) return "Aujourd'hui à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", " h ");
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
}
function fenetreAnnonce(a) {
  if (!document.body) return;
  document.querySelector(".annonce-pop")?.remove();
  const f = document.createElement("div");
  f.className = "annonce-pop" + (a.image ? " avec-img" : "");
  f.setAttribute("role", "status");
  f.innerHTML = `${a.image ? `<img class="annonce-hero" data-media="${echapper(a.image)}" alt="">` : ""}<span class="annonce-pastille" aria-hidden="true">${ICO_ANNONCE}</span><div class="annonce-corps"><span class="annonce-sur">Annonce · ${echapper(momentAnnonce(a.le))}</span>${a.titre ? `<b>${echapper(a.titre)}</b>` : ""}<p>${echapper(a.texte)}</p>${a.url ? `<a class="annonce-lien" href="${echapper(a.url)}"${/^https:/.test(a.url) ? ' target="_blank" rel="noopener"' : ""}>${echapper(a.bouton || "Ouvrir")}</a>` : ""}</div><button class="annonce-x" type="button" aria-label="Fermer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><i class="annonce-temps" aria-hidden="true"></i>`;
  const fermer = () => { f.classList.add("sort"); setTimeout(() => f.remove(), 250); };
  f.querySelector(".annonce-x").onclick = fermer;
  let t = setTimeout(fermer, 10000), reste = 10000, debut = Date.now();
  // pause tant que le doigt ou la souris est dessus (le temps de lire)
  f.addEventListener("pointerenter", () => { clearTimeout(t); reste -= Date.now() - debut; f.classList.add("pause"); });
  f.addEventListener("pointerleave", () => { debut = Date.now(); t = setTimeout(fermer, Math.max(1500, reste)); f.classList.remove("pause"); });
  document.body.append(f);
  hydraterMedias(f);
  try { if (window.Reglages?.lire().vibrations !== false && navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(60); } catch {}
}
/** Admin : publie une annonce. notif = notification sur les appareils abonnés ; popup / accueil = fenêtre et bandeau (true par défaut) ;
    image = identifiant de medias/ ; url + bouton = lien ; pour = { uids: [...] } ou { cal: "" | id } ; quand = date (ms) d'une publication programmée. Renvoie son id. */
export async function publierAnnonce({ titre, texte, notif, popup = true, accueil = true, image = "", url = "", bouton = "", pour = null, quand = 0 }) {
  exigerComptes();
  titre = String(titre || "").trim().slice(0, 60); texte = String(texte || "").trim().slice(0, 300);
  if (!texte) throw Object.assign(new Error("Message vide."), { code: "annonce/vide" });
  if (!notif && !popup && !accueil) throw Object.assign(new Error("Choisir au moins un affichage."), { code: "annonce/aucun" });
  const { F, db } = fb, ref = F.doc(db, "site", "annonces");
  const snap = await F.getDoc(ref), liste = (snap.exists() && snap.data().liste) || {};
  const id = "a" + Date.now().toString(36);
  const a = { titre, texte, le: quand > Date.now() + 60000 ? Math.round(quand) : Date.now(), notif: !!notif };
  if (!popup) a.popup = false;
  if (!accueil) a.accueil = false;
  if (/^[A-Za-z0-9]{8,40}$/.test(image)) a.image = image;
  const u = urlAnnonceSure(url);
  if (u) { a.url = u; a.bouton = String(bouton || "").trim().slice(0, 24); }
  const p = pourSur(pour);
  if (p && (p.cal !== undefined || p.uids.length)) a.pour = p;
  liste[id] = a;
  const garder = Object.entries(liste).sort((x, y) => (y[1].le || 0) - (x[1].le || 0)).slice(0, 50); // 50 dernières (historique)
  await F.setDoc(ref, { liste: Object.fromEntries(garder), majLe: F.serverTimestamp() });
  ecrire("annonces", Object.fromEntries(garder));
  return id;
}
/** Admin : remet tout de suite une annonce publiée (la minuterie le ferait en moins d'une minute) ; sans effet sur une annonce déjà envoyée ou programmée. */
export function envoyerAnnonceMaintenant(id) {
  import(CDN + "firebase-functions.js").then((Fn) => Fn.httpsCallable(Fn.getFunctions(fb.App.getApp(), "europe-west1"), "envoyerAnnonce")({ id })).catch(() => {});
}
/** Admin : enregistre l'image d'une annonce (réduite à 1024 px au plus) dans la médiathèque ; renvoie son identifiant. */
/* Recadrée au centre en 2:1 (1024 x 512) : c'est le format des grandes images de notification Android et du pop-up, l'aperçu montre donc exactement le résultat. */
export async function imagePourAnnonce(fichier) {
  const url = URL.createObjectURL(fichier);
  try {
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = url; });
    const L = 1024, H = 512, k = Math.max(L / img.naturalWidth, H / img.naturalHeight);
    const cv = document.createElement("canvas"); cv.width = L; cv.height = H;
    const g = cv.getContext("2d");
    g.drawImage(img, (L - img.naturalWidth * k) / 2, (H - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
    const blob = await new Promise((ok) => cv.toBlob(ok, "image/webp", 0.82));
    if (!blob) throw new Error("Image illisible");
    return televerserMedia(new File([blob], "annonce.webp", { type: blob.type || "image/webp" }), { cote: 1024, nom: "Annonce" });
  } catch (e) { throw e.code ? e : Object.assign(new Error("Image illisible"), { code: "app/image" }); }
  finally { URL.revokeObjectURL(url); }
}
/** Adresse publique d'une image d'annonce (fonction imageNotif), pour l'aperçu des notifications. */
export const adresseImageAnnonce = (id) => "https://europe-west1-eopourlesnuls.cloudfunctions.net/imageNotif?id=" + encodeURIComponent(id);
/* Modèles d'annonce (admin seul) : site/modelesNotif = { liste: { <id>: { nom, titre, texte, notif, popup, accueil, url, bouton } } }. */
export async function lireModelesNotif() {
  exigerComptes();
  const snap = await fb.F.getDoc(fb.F.doc(fb.db, "site", "modelesNotif"));
  return Object.entries((snap.exists() && snap.data().liste) || {}).map(([id, m]) => ({ id, ...m })).sort((a, b) => String(a.nom).localeCompare(String(b.nom), "fr"));
}
export async function enregistrerModeleNotif(m, id) {
  exigerComptes();
  const { F, db } = fb, ref = F.doc(db, "site", "modelesNotif");
  const snap = await F.getDoc(ref), liste = (snap.exists() && snap.data().liste) || {};
  const cle = id || "m" + Date.now().toString(36);
  liste[cle] = { nom: String(m.nom || "Modèle").slice(0, 40), titre: String(m.titre || "").slice(0, 60), texte: String(m.texte || "").slice(0, 300), notif: !!m.notif, popup: m.popup !== false, accueil: m.accueil !== false,
    url: urlAnnonceSure(m.url), bouton: String(m.bouton || "").slice(0, 24) };
  if (Object.keys(liste).length > 30) throw Object.assign(new Error("30 modèles au plus."), { code: "annonce/modeles" });
  await F.setDoc(ref, { liste, majLe: F.serverTimestamp() });
  return cle;
}
export async function retirerModeleNotif(id) {
  exigerComptes();
  const { F, db } = fb, ref = F.doc(db, "site", "modelesNotif");
  const snap = await F.getDoc(ref), liste = (snap.exists() && snap.data().liste) || {};
  delete liste[id];
  await F.setDoc(ref, { liste, majLe: F.serverTimestamp() });
}
/** Admin : supprime une annonce, ou toutes (id omis) : elle disparaît de l'accueil et de l'historique ; une notification déjà reçue
    est retirée du centre de notifications de chaque appareil à sa prochaine ouverture du site (retirerNotifsSupprimees). */
export async function retirerAnnonce(id) {
  exigerComptes();
  const { F, db } = fb, ref = F.doc(db, "site", "annonces");
  const snap = await F.getDoc(ref);
  let liste = (snap.exists() && snap.data().liste) || {};
  const images = (id ? [liste[id]] : Object.values(liste)).map((a) => a && a.image).filter(Boolean);
  if (id) delete liste[id]; else liste = {};
  await F.setDoc(ref, { liste, majLe: F.serverTimestamp() });
  ecrire("annonces", liste);
  const encore = new Set(Object.values(liste).map((a) => a && a.image)); // une image reprise par un autre envoi (modèle) reste
  for (const m of images) if (!encore.has(m)) await supprimerMedia(m);
}
const CLE_JETON_GH = "jeton-github";
export const jetonGithub = () => { try { return localStorage.getItem(CLE_JETON_GH) || ""; } catch { return ""; } };
export function definirJetonGithub(j) { try { if (j) localStorage.setItem(CLE_JETON_GH, String(j).trim()); else localStorage.removeItem(CLE_JETON_GH); } catch {} }
/** Admin : lance tout de suite l'envoi des notifications d'annonces (workflow annonces.yml sur main). */
export async function envoyerAnnoncesMaintenant(jeton = jetonGithub()) {
  if (!jeton) throw Object.assign(new Error("Aucun jeton GitHub sur cet appareil."), { code: "annonce/jeton" });
  const rep = await fetch("https://api.github.com/repos/Hephh/EOPourLesNuls/actions/workflows/annonces.yml/dispatches", {
    method: "POST", headers: { authorization: "Bearer " + jeton, accept: "application/vnd.github+json", "content-type": "application/json" },
    body: JSON.stringify({ ref: "main" }),
  });
  if (rep.status === 204) return true;
  const t = rep.status === 401 ? "Jeton GitHub refusé (expiré ou mal copié)." : rep.status === 403 || rep.status === 404 ? "Jeton GitHub sans le droit « Actions : lecture et écriture » sur le dépôt, ou workflow pas encore sur main." : "GitHub a répondu " + rep.status + ".";
  throw Object.assign(new Error(t), { code: "annonce/github" });
}
/* Personnes connectées, visibles dans l'admin seulement (demande du 09/12/2026) : users/{uid}.vuLe rafraîchi par signalPresence ;
   en ligne = vu il y a moins de 5 min. */
/** Admin : personnes connectées [{ uid, le (ms) }], la plus récente d'abord. */
export async function personnesEnLigne() {
  exigerComptes();
  const { F, db } = fb;
  const q = F.query(F.collection(db, "users"), F.where("vuLe", ">", F.Timestamp.fromMillis(Date.now() - 5 * 60000)));
  return (await F.getDocs(q)).docs.map((d) => ({ uid: d.id, le: d.data().vuLe && d.data().vuLe.toMillis ? d.data().vuLe.toMillis() : Date.now(), ou: String(d.data().ou || "").slice(0, 80) })).sort((a, b) => b.le - a.le);
}
/* Notification envoyée par l'admin à une personne (demande du 09/12/2026) : envois/{id} = { uid, titre, corps, fait, le },
   remis tout de suite par la fonction envoyerNotif (appelée par le bouton), sinon par finDeCours (moins d'une minute) à tous les appareils abonnés de la personne, puis complété par
   { fait: true, envoyes, appareils, envoyeLe }. */
/** Admin : nombre d'appareils abonnés aux notifications d'un compte. */
export async function appareilsNotif(uid) {
  exigerComptes();
  const { F, db } = fb;
  const nb = async (c) => (await F.getCountFromServer(F.query(F.collection(db, c), F.where("uid", "==", uid)))).data().count;
  return (await nb("notifs")) + (await nb("appareils"));
}
export async function envoyerNotifMembre(uid, titre, corps) {
  exigerComptes();
  const { F, db } = fb;
  const ref = await F.addDoc(F.collection(db, "envois"), {
    uid, titre: String(titre || "").trim().slice(0, 60) || "EOPour les nuls", corps: String(corps || "").trim().slice(0, 180), fait: false, le: F.serverTimestamp(),
  });
  // remise immédiate par la fonction envoyerNotif ; en cas d'échec, la minuterie (chaque minute) prend le relais
  import(CDN + "firebase-functions.js").then((Fn) => Fn.httpsCallable(Fn.getFunctions(fb.App.getApp(), "europe-west1"), "envoyerNotif")({ id: ref.id })).catch(() => {});
  return ref.id;
}
/** Suit un envoi : cb({ fait, envoyes, appareils }) à chaque changement ; renvoie la fonction d'arrêt. */
export function suivreEnvoi(id, cb) {
  const { F, db } = fb;
  return F.onSnapshot(F.doc(db, "envois", id), (d) => d.exists() && cb(d.data()), () => {});
}

const titrePage = () => coupe(document.title.replace(/\s*[·|–-]\s*EOPour les nuls.*$/i, ""), 80) || "Page";
let dernierePage = "";
function journalOuverture() {
  let nouvelle = false;
  try { nouvelle = sessionStorage.getItem("journal-onglet") !== courant.uid; sessionStorage.setItem("journal-onglet", courant.uid); } catch {}
  if (nouvelle) journaliser("visite", "Ouverture du site", "");
  const noter = () => setTimeout(() => { const t = titrePage(), cle = t + location.hash.replace(/^#recherche\/.*/, "#recherche"); if (cle === dernierePage) return; dernierePage = cle; journaliser("page", t, ""); }, 400);
  noter();
  if (!journalOuverture.ecoute) { journalOuverture.ecoute = true; window.addEventListener("hashchange", () => { if (courant && !OBS) noter(); }); }
}
/** Admin : entrées du journal d'un membre, les plus récentes d'abord, par pages de `n` (100). `avant` = date (ms) de la dernière entrée déjà lue.
    La première page efface au passage les entrées de plus de 90 jours. Renvoie { entrees, suite } (suite = reste-t-il des entrées plus anciennes). */
export async function journalMembre(uid, { avant = null, n = 100 } = {}) {
  exigerComptes();
  const { F, db } = fb, col = F.collection(db, "journal", uid, "entrees");
  if (avant == null) {
    try {
      const vieux = await F.getDocs(F.query(col, F.where("le", "<", F.Timestamp.fromMillis(Date.now() - GARDE_JOURNAL)), F.limit(200)));
      await Promise.all(vieux.docs.map((d) => F.deleteDoc(d.ref).catch(() => {})));
    } catch {}
  }
  const filtre = avant == null ? [] : [F.where("le", "<", F.Timestamp.fromMillis(avant))];
  const snap = await F.getDocs(F.query(col, ...filtre, F.orderBy("le", "desc"), F.limit(n + 1)));
  const docs = snap.docs.slice(0, n);
  return {
    entrees: docs.map((d) => { const x = d.data(); return { ...x, le: x.le && x.le.toMillis ? x.le.toMillis() : Date.now() }; }),
    suite: snap.docs.length > n,
  };
}
/** Admin : efface tout le journal d'un membre (par lots de 200). Renvoie le nombre d'entrées effacées. */
export async function effacerJournalMembre(uid) {
  exigerComptes();
  const { F, db } = fb, col = F.collection(db, "journal", uid, "entrees");
  let total = 0;
  for (;;) {
    const lot = await F.getDocs(F.query(col, F.limit(200)));
    if (!lot.docs.length) return total;
    await Promise.all(lot.docs.map((d) => F.deleteDoc(d.ref)));
    total += lot.docs.length;
  }
}

/* ---------- Progression ---------- */
/** Enregistre un score de fin de QCM. synchro : true = compte à jour, false = échec réseau, null = pas connecté. */
export async function enregistrerScore(id, best, total) {
  const ancien = scoreLocal(id);
  const ameliore = !ancien || ancien.total !== total || best > ancien.best;
  const score = ameliore ? { best, total } : ancien;
  if (ameliore) ecrire(cleScore(id), score);
  // réseau absent ou muet : la fin de série s'affiche sans attendre ; le score part avec la synchronisation, au retour du réseau
  const plusTard = () => ({ score, synchro: courant || sessionConnue() ? false : null });
  if (horsConnexion()) return plusTard();
  await Promise.race([pret, pause(3000)]);
  if (!fb || !courant) return plusTard();
  journaliser("score", titrePage(), best + " / " + total + (ameliore && ancien ? " · nouveau record" : ""));
  if (!ameliore) return { score, synchro: true };
  try {
    const { F, db } = fb;
    const envoi = F.setDoc(F.doc(db, "users", courant.uid), { scores: { [id]: score }, vuLe: F.serverTimestamp() }, { merge: true }).then(() => true);
    return { score, synchro: (await Promise.race([envoi, pause(4000)])) === true };
  } catch (e) {
    echecEnvoi("Score non synchronisé", e);
    return { score, synchro: false };
  }
}

/** À appeler à la fin de chaque partie (complète ou « refaire mes erreurs »). Renvoie le total du jour. */
export async function noterActivite() {
  const a = activiteLocale();
  const j = jourCle();
  a[j] = (a[j] || 0) + 1;
  const res = elaguer(a);
  ecrire("activite", res);
  if (horsConnexion()) return res[j];
  await pret;
  if (fb && courant) {
    const { F, db } = fb;
    try {
      await F.setDoc(F.doc(db, "users", courant.uid), { activite: { [j]: res[j] }, vuLe: F.serverTimestamp() }, { merge: true });
    } catch (e) {
      echecEnvoi("Activité non synchronisée", e);
    }
  }
  return res[j];
}

/** Ajoute/retire un favori (forcer = true/false pour imposer l'état). Renvoie le nouvel état. */
export function basculerFavori(id, forcer) {
  const fav = favorisLocaux();
  const actif = forcer ?? !fav.has(id);
  if (actif) fav.add(id); else fav.delete(id);
  ecrireFavoris(fav);
  if (fb && courant) {
    const { F, db } = fb;
    F.setDoc(F.doc(db, "users", courant.uid), { favoris: actif ? F.arrayUnion(id) : F.arrayRemove(id) }, { merge: true })
      .catch((e) => console.warn("Favori non synchronisé :", e.code || e.message));
  }
  return actif;
}

/** Efface scores et jours d'activité (favoris conservés), ici et sur le compte. false = compte injoignable. */
/** notes : les notes personnelles aussi (autre compte sur cet appareil) ; une remise à zéro de la progression les garde. */
function effacerProgressionLocale(notes = false) {
  try {
    for (const cle of Object.keys(localStorage)) {
      if (cle === "activite" || cle === "revisions" || cle.startsWith("score:outils/") || cle.startsWith("maitrise:") || cle === "seance" || (notes && (cle === "recherches" || cle === "seance-choix")) || (cle.startsWith("base:") && cle !== "base:favoris" && (notes || cle !== "base:notes"))) localStorage.removeItem(cle);
    }
    const garde = notes ? [] : listeModules().filter((id) => id === "notes");
    for (const id of listeModules()) if (!garde.includes(id)) localStorage.removeItem(id);
    if (garde.length) ecrire("modules", garde); else localStorage.removeItem("modules");
  } catch {}
}
/* ---------- Valider ou réinitialiser un module (Profil ▸ Mes QCM, page d'une matière) ----------
   « valides » = { t, l: [id d'outil] } : un outil validé n'alimente plus « À revoir » ni « Mes erreurs » (sa progression est gardée).
   « reinit » = { t, o: { <id d'outil>: date en ms } } : progression de cet outil remise à zéro ; chaque appareil l'applique une fois
   (localStorage « reinit-vu:<id> »), et les révisions et états de module plus anciens que la date sont écartés à la synchronisation.
   Les deux sont des « modules » (users/{uid}.modules.valides / .reinit), donc synchronisés sans règle de plus. */
const cleModuleDe = (id) => (/^tog/.test(id) ? "tog" : id === "me-revision" ? "me" : id); // module où l'outil garde son état
const reinitLocal = () => { const e = etatModule("reinit"); return e && e.o && typeof e.o === "object" ? e.o : {}; };
export const valides = () => { const e = etatModule("valides"); return new Set(e && Array.isArray(e.l) ? e.l.filter((x) => typeof x === "string") : []); };
export const estValide = (id) => valides().has(id);
export function definirValides(ids, valide) {
  const l = valides();
  for (const id of ids) (valide ? l.add(id) : l.delete(id));
  const etat = { t: Date.now(), l: [...l].slice(0, 200) };
  ecrire("valides", etat);
  enregistrerModule("valides", etat);
}
/** Efface sur cet appareil la progression des outils dont la remise à zéro est plus récente que celle déjà appliquée ; renvoie leurs identifiants. */
function appliquerReinit(o) {
  const faits = [];
  for (const [id, m] of Object.entries(o)) {
    if (!(Number(m) > (Number(lire("reinit-vu:" + id, 0)) || 0))) continue;
    try {
      localStorage.removeItem(cleScore(id)); localStorage.removeItem("maitrise:" + id); localStorage.removeItem(cleModuleDe(id)); localStorage.removeItem("base:" + cleModuleDe(id));
      const r = revisionsLocales();
      for (const k of Object.keys(r)) if (r[k] && r[k].o === id) delete r[k];
      ecrire("revisions", r);
    } catch {}
    ecrire("reinit-vu:" + id, Number(m));
    faits.push(id);
  }
  return faits;
}
/** Remet à zéro la progression d'outils (scores, révisions, état du module), sur cet appareil et sur le compte. */
export async function reinitialiserOutils(ids) {
  const t = Date.now(), o = { ...reinitLocal() };
  for (const id of ids) o[id] = t;
  const etat = { t, o };
  ecrire("reinit", etat);
  enregistrerModule("reinit", etat);
  await pret;
  if (fb && courant && !OBS) {
    try { if (syncEnCours) await syncEnCours.catch(() => {}); await synchroniser(); return true; } catch (e) { console.warn("Remise à zéro non synchronisée :", e.code || e.message); }
  }
  appliquerReinit(o);
  return false;
}
/* Remise à zéro : sa date (users/{uid}.remise, ms) est gardée dans le compte ; un autre appareil qui ne l'a pas encore vue
   efface sa copie locale avant de fusionner (sinon il remettrait les anciens scores). Dernière date vue : localStorage « remise ». */
export async function reinitialiserProgression() {
  effacerProgressionLocale();
  const remise = Date.now();
  ecrire("remise", remise);
  await pret;
  if (!fb || !courant) return true;
  try {
    const ref = fb.F.doc(fb.db, "users", courant.uid), notes = objet(objet((await fb.F.getDoc(ref)).data()).modules).notes; // les notes personnelles restent
    await fb.F.updateDoc(ref, { scores: {}, activite: {}, revisions: {}, modules: notes ? { notes } : {}, remise });
    return true;
  } catch (e) {
    console.warn("Réinitialisation non synchronisée :", e.code || e.message);
    return false;
  }
}

/* ---------- Modules de révision (duodénum, estomac…) ----------
   L'état complet d'un module (blocs compris, cartes, mode apprentissage) est gardé sur l'appareil sous la clé = id du
   module, avec t = date de dernière modification ; la liste des modules est dans « modules ». Connecté, il est aussi
   enregistré dans users/{uid}.modules.<id> et fusionné avec celui des autres appareils (progression.js) : on reprend où l'on veut.
   Une page de module garde son état en mémoire : elle doit le relire sur l'événement « compte-pret » (toujours, même en pleine série). */
const CLES_RESERVEES = new Set(["modules", "revisions", "activite", "favoris", "catalogue", "reglages", "techniques", "session", "remise"]);
const idModuleValide = (id) => typeof id === "string" && /^[a-z0-9-]{1,40}$/.test(id) && !CLES_RESERVEES.has(id);
function listeModules() { const l = lire("modules", []); return Array.isArray(l) ? l.filter(idModuleValide) : []; }
function etatModule(id) { const e = lire(id, null); return e && typeof e === "object" && !Array.isArray(e) ? e : null; }
let lotModules = {}, minuteurModules = null, envoisEnCours = 0;
const suivreEnvoiProgression = (p) => { envoisEnCours++; return p.finally(() => { envoisEnCours--; }); };
/** Des réponses de cet appareil ne sont pas encore dans le compte (hors ligne, envoi en cours) : se déconnecter les effacerait. */
export function progressionNonEnvoyee() {
  return envoisEnCours > 0 || !syncFaite || Object.keys(lotRevisions).length > 0
    || listeModules().some((id) => { const e = etatModule(id); return !!e && !egal(e, lire("base:" + id, null)); });
}
/* Maîtrise affichée par l'accueil et le profil : chaque module écrit son pourcentage dans « maitrise:<outil> ». Ces pourcentages suivent le compte
   (module « maitrises » = { t, m: { <outil>: [%, date de la dernière réponse prise en compte] } }) : sans cela, un autre appareil affichait une progression vide ou
   ancienne tant que chaque module n'y avait pas été ouvert. */
function releverMaitrises() {
  const m = { ...objet(objet(etatModule("maitrises")).m) };
  let change = false, revs = null;
  for (const cle of Object.keys(localStorage)) {
    if (!cle.startsWith("maitrise:")) continue;
    const id = cle.slice(9), pct = Math.round(Number(localStorage.getItem(cle)));
    if (!(pct >= 0 && pct <= 100) || (m[id] && m[id][0] === pct)) continue;
    revs = revs || Object.values(revisionsLocales());
    m[id] = [pct, revs.reduce((t, r) => (r && r.o === id && Number(r.t) > t ? Number(r.t) : t), Number((etatModule(cleModuleDe(id)) || {}).t) || 1)];
    change = true;
  }
  if (!change) return null;
  const etat = { t: Date.now(), m }, l = listeModules();
  ecrire("maitrises", etat);
  if (!l.includes("maitrises")) { l.push("maitrises"); ecrire("modules", l); }
  return etat;
}
/** Réunit les pourcentages de l'appareil (l) et du compte (d), et les écrit pour l'accueil. */
function reunirMaitrises(l, d, remiseModule, change) {
  const lm = objet(l.m), dm = objet(d.m), m = fusionMaitrises(objet(objet(lire("base:maitrises", null)).m), lm, dm, (id) => remiseModule(cleModuleDe(id)));
  const etat = d.t && egal(m, dm) ? d : l.t && egal(m, lm) ? l : { t: Math.max(Number(l.t) || 0, Number(d.t) || 0) + 1, m };
  for (const id of new Set([...Object.keys(lm), ...Object.keys(m)])) {
    const v = m[id] ? String(m[id][0]) : null;
    if (localStorage.getItem("maitrise:" + id) === v) continue;
    try { if (v === null) localStorage.removeItem("maitrise:" + id); else localStorage.setItem("maitrise:" + id, v); } catch {}
    change();
  }
  if (!egal(l, etat)) ecrire("maitrises", etat);
  return etat;
}
/** À appeler à chaque sauvegarde d'un module (l'état doit contenir t, date en ms). */
export function enregistrerModule(id, etat) {
  if (!idModuleValide(id) || !etat || typeof etat !== "object") return;
  const l = listeModules();
  if (!l.includes(id)) { l.push(id); ecrire("modules", l); }
  const mt = releverMaitrises();
  if (!fb || !courant) return;
  lotModules[id] = JSON.parse(JSON.stringify(etat));
  if (mt) lotModules.maitrises = mt;
  clearTimeout(minuteurModules);
  minuteurModules = setTimeout(envoyerModules, 2000);
}
/* Envoie les modules modifiés : les seules valeurs changées depuis la base (correctif), pour ne jamais effacer ce qu'un autre appareil a
   écrit dans le même module. Avant la première synchronisation de la page, rien : elle s'en charge. */
async function envoyerModules() {
  clearTimeout(minuteurModules);
  if (!fb || !courant || OBS || !syncFaite) return;
  const { F, db } = fb, lot = lotModules, args = [];
  lotModules = {};
  for (const [id, etat] of Object.entries(lot)) {
    const base = lire("base:" + id, null);
    if (base) args.push(...champs(["modules", id], base, etat)); else args.push(new F.FieldPath("modules", id), etat);
  }
  if (!args.length) return;
  try {
    await suivreEnvoiProgression(F.updateDoc(F.doc(db, "users", courant.uid), ...args));
    for (const [id, etat] of Object.entries(lot)) ecrire("base:" + id, etat);
  } catch (err) {
    echecEnvoi("Modules non synchronisés", err);
    lotModules = { ...lot, ...lotModules }; // nouvel essai à la prochaine sauvegarde ou synchronisation
  }
}

/* ---------- Répétition espacée (« À revoir ») et « Mes erreurs » ----------
   revisions = { "<outil>|<question>": { o, q, ch (catégorie), b (boîte 0 à 5), d (jour où la revoir, AAAA-MM-JJ),
   n (essais), ok (justes), j (dernière réponse juste ?), t (date en ms) } }.
   Sur l'appareil (localStorage « revisions ») et dans le compte (users/{uid}.revisions, fusionné par synchroniser()). */
const MAX_A_REVOIR = 20;                       // jamais plus de 20 questions par jour (pas de « pile infinie »)
const MAX_REVISIONS = 2500;
const plusJours = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return jourCle(d); };
export function revisionsLocales() {
  const r = lire("revisions", {});
  return r && typeof r === "object" && !Array.isArray(r) ? r : {};
}
function revisionSure(e) {
  if (!e || typeof e !== "object" || typeof e.o !== "string" || typeof e.q !== "string") return null;
  return {
    o: e.o.slice(0, 80), q: e.q.slice(0, 80), ch: typeof e.ch === "string" ? e.ch.slice(0, 40) : null,
    b: Math.min(5, Math.max(0, Number(e.b) | 0)), d: /^\d{4}-\d{2}-\d{2}$/.test(e.d) ? e.d : jourCle(),
    n: Math.max(0, Number(e.n) | 0), ok: Math.max(0, Number(e.ok) | 0), j: !!e.j, t: Number(e.t) || 0,
  };
}
let lotRevisions = {}, minuteurRevisions = null;
function pousserRevision(cle, e) {
  if (!fb || !courant) return;
  lotRevisions[cle] = e;
  clearTimeout(minuteurRevisions);
  minuteurRevisions = setTimeout(envoyerRevisions, 1500);
}
async function envoyerRevisions() {
  clearTimeout(minuteurRevisions);
  const lot = lotRevisions;
  if (!fb || !courant || !Object.keys(lot).length) return;
  lotRevisions = {};
  try { await suivreEnvoiProgression(fb.F.setDoc(fb.F.doc(fb.db, "users", courant.uid), { revisions: lot }, { merge: true })); }
  catch (err) { echecEnvoi("Révisions non synchronisées", err); }
}
function majRevision(cle, f) {
  const toutes = revisionsLocales();
  const e = revisionSure(f(revisionSure(toutes[cle])));
  if (!e) return null;
  toutes[cle] = e;
  ecrire("revisions", toutes);
  pousserRevision(cle, e);
  return e;
}
/* Questions répondues, vues par l'admin (demande du 14/12/2026 : « savoir sur quelles questions ils sont ») : à chaque question corrigée,
   la page affiche « <page> › <énoncé> » dans « En ligne maintenant » (users/{uid}.ou) ; le décompte est écrit au journal en une entrée
   « questions » { quoi = page, nb, ok, qs = énoncés manqués } 45 s après la dernière réponse, ou quand la page se ferme. */
let tallyQ = null, minuteurQ = null, derniereQ = "", derniereQAt = 0;
function suivreQuestion(juste, texte) {
  if (OBS || !fb || !courant) return;
  const t = coupe(String(texte || "").replace(/\s+/g, " ").trim(), 100);
  if (!tallyQ) tallyQ = { quoi: titrePage(), nb: 0, ok: 0, qs: [] };
  tallyQ.nb++;
  if (juste) tallyQ.ok++; else if (t && tallyQ.qs.length < 10 && !tallyQ.qs.includes(t)) tallyQ.qs.push(t);
  if (t) { derniereQ = ouEnCours().slice(0, 28) + " › " + t; derniereQAt = Date.now(); setTimeout(signalPresence, 800); }
  clearTimeout(minuteurQ); minuteurQ = setTimeout(viderQuestions, 45000);
}
function viderQuestions() {
  clearTimeout(minuteurQ);
  const t = tallyQ; tallyQ = null;
  if (!t || !t.nb) return;
  journaliser("questions", t.quoi, `${t.nb} question${t.nb > 1 ? "s" : ""} · ${t.ok} juste${t.ok > 1 ? "s" : ""}`, { nb: t.nb, ok: t.ok, qs: t.qs });
}
/* Appli quittée ou écran éteint : ce qui attendait (1,5 à 2 s) part tout de suite. */
function quitterPage() { viderQuestions(); envoyerRevisions(); envoyerModules(); }
if (typeof document !== "undefined") {
  let aRelire = false; // un autre onglet a enregistré de la progression : relue ici dès que cet onglet est à l'écran, avant toute action
  const relire = () => { if (aRelire && document.visibilityState === "visible") { aRelire = false; prevenirPages(); } };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") quitterPage(); else { relire(); resynchroniser(); } });
  addEventListener("pagehide", quitterPage);
  addEventListener("storage", (e) => { if (e.key && e.newValue && listeModules().includes(e.key)) { aRelire = true; relire(); } });
}
/** À appeler quand une question est corrigée (juste = toutes les bonnes cases, aucune fausse). info.t = énoncé (pour l'admin). */
export function noterReponse(outil, question, juste, info = {}) {
  outil = String(outil);
  question = String(question);
  suivreQuestion(juste, info.t);
  return majRevision(outil + "|" + question, (e) => {
    const { b, d } = repeter(e, juste, jourCle(), plusJours);
    return { o: outil, q: question, ch: info.ch || e?.ch || null, b, d,
      n: (e?.n || 0) + 1, ok: (e?.ok || 0) + (juste ? 1 : 0), j: !!juste, t: Date.now() };
  });
}
/** Après la correction, l'élève choisit : « bientot » (demain), « jours » (dans 3 jours) ou « sue » (je la connais).
    apres = résultat de noterReponse : changer d'avis repart de là, au lieu de cumuler les choix. */
export function planifierRevision(outil, question, choix, apres) {
  const cle = outil + "|" + question;
  if (!revisionsLocales()[cle]) return null;
  return majRevision(cle, (actuel) => {
    const e = apres && apres.o === outil && apres.q === question ? apres : actuel;
    const b = choix === "sue" ? Math.min(5, e.b + 1) : choix === "bientot" ? 0 : Math.max(1, e.b);
    const jours = choix === "bientot" ? 1 : choix === "jours" ? 3 : INTERVALLES[b] * 2;
    return { ...e, b, d: plusJours(jours), j: choix === "sue" ? true : e.j, t: Date.now() };
  });
}
/** Questions à revoir aujourd'hui (les plus en retard d'abord), 20 au plus. */
export function aRevoir(limite = MAX_A_REVOIR) {
  const auj = jourCle();
  const v = valides();
  return Object.values(revisionsLocales()).map(revisionSure).filter((e) => e && e.d <= auj && !v.has(e.o))
    .sort((a, b) => a.d.localeCompare(b.d) || a.b - b.b).slice(0, limite);
}
/** Questions dont la dernière réponse était fausse, les plus récentes d'abord. */
export function erreurs() {
  const v = valides();
  return Object.values(revisionsLocales()).map(revisionSure).filter((e) => e && !e.j && !v.has(e.o)).sort((a, b) => b.t - a.t);
}
export const NIVEAUX_MAITRISE = ["À découvrir", "Vu", "En progrès", "Familier", "Maîtrisé"];
/** Maîtrise d'un outil par catégorie : { <catégorie>: { vues, justes, niveau 0 à 4 } }. */
export function maitrise(outil) {
  const res = {};
  for (const e of Object.values(revisionsLocales()).map(revisionSure)) {
    if (!e || e.o !== outil || !e.ch) continue;
    const m = (res[e.ch] ||= { vues: 0, justes: 0, sues: 0 });
    m.vues++;
    if (e.j) m.justes++;
    if (e.b >= 3) m.sues++;
  }
  for (const m of Object.values(res)) {
    const taux = m.justes / m.vues;
    m.niveau = taux < 0.5 ? 1 : taux < 0.8 ? 2 : m.sues >= Math.max(3, m.vues * 0.6) ? 4 : 3;
  }
  return res;
}

/* ---------- Questions marquées et historique des séances (26/12/2026) ----------
   « marques » = { t, m: { "<outil>|<question>": [chapitre, date en ms] } } et « seances » = { t, h: [{ d: "AAAA-MM-JJTHH:MM", n, ok, s (secondes),
   x (1 : mode examen), m: "outil,outil" }] } : deux « modules » de plus, donc synchronisés sans règle Firestore à republier. */
const MAX_MARQUES = 500, MAX_SEANCES = 20;
const marquesLocales = () => objet(objet(etatModule("marques")).m);
/** Questions marquées, les plus récentes d'abord : [{ o, q, ch, t }]. */
export function marquees() {
  return Object.entries(marquesLocales()).map(([k, v]) => { const i = k.indexOf("|"); return i > 0 && Array.isArray(v) ? { o: k.slice(0, i), q: k.slice(i + 1), ch: typeof v[0] === "string" ? v[0] : null, t: Number(v[1]) || 0 } : null; })
    .filter(Boolean).sort((a, b) => b.t - a.t);
}
export const estMarquee = (outil, question) => Object.prototype.hasOwnProperty.call(marquesLocales(), outil + "|" + question);
export function marquer(outil, question, oui, ch) {
  const m = { ...marquesLocales() }, cle = outil + "|" + question;
  if (oui) m[cle] = [ch || null, Date.now()]; else delete m[cle];
  const l = Object.entries(m).sort((a, b) => (Number(b[1]?.[1]) || 0) - (Number(a[1]?.[1]) || 0)).slice(0, MAX_MARQUES);
  const etat = { t: Date.now(), m: Object.fromEntries(l) };
  ecrire("marques", etat);
  enregistrerModule("marques", etat);
  return !!oui;
}
/* ---------- Notes personnelles ----------
   Sous un bloc de cours ou une question corrigée (26/12/2026, attente la plus citée d'AMBOSS et d'UWorld avec les questions marquées). État « notes » =
   { t, n: { "<outil>|b:<bloc>" ou "<outil>|q:<question>": { d (ms), x (texte), i (intitulé), a (adresse depuis la racine) } } } : un « module » de plus, donc
   synchronisé sans règle Firestore. Fusion : fusionNotes (progression.js). Saisie : outils/notes.js. Mode observation : jamais montrées. */
const MAX_NOTES = 300, MAX_NOTE = 1500, notesLocales = () => (OBS ? {} : objet(objet(etatModule("notes")).n));
const noteSure = (v) => (v && typeof v === "object" && typeof v.x === "string" && v.x.trim() ? { d: Number(v.d) || 0, x: v.x.slice(0, MAX_NOTE), i: String(v.i || "").slice(0, 120), a: /^outils\/[a-z0-9-]+\.html[^"'<>\s]*$/i.test(v.a) ? v.a : "" } : null);
export const noteDe = (cle) => noteSure(notesLocales()[cle]);
/** Toutes les notes, la plus récente d'abord : [{ cle, o (outil), d, x, i, a }]. */
export const notes = () => Object.entries(notesLocales()).map(([cle, v]) => { const n = noteSure(v); return n && { cle, o: cle.split("|")[0], ...n }; }).filter(Boolean).sort((a, b) => b.d - a.d);
/** Écrit une note (texte vide : supprimée). infos = { i, a }. */
export function ecrireNote(cle, x, infos = {}) {
  if (OBS || !/^[A-Za-z0-9-]{1,60}\|[bq]:[A-Za-z0-9_-]{1,80}$/.test(cle)) return null;
  const n = { ...notesLocales() }, v = noteSure({ ...n[cle], ...infos, x: String(x || "").trim(), d: Date.now() });
  if (v) n[cle] = v; else delete n[cle];
  const etat = { t: Date.now(), n: Object.fromEntries(Object.entries(n).sort((a, b) => (Number(b[1]?.d) || 0) - (Number(a[1]?.d) || 0)).slice(0, MAX_NOTES)) };
  ecrire("notes", etat);
  enregistrerModule("notes", etat);
  dispatchEvent(new CustomEvent("note", { detail: cle }));
  return v;
}
let moduleNotes = null;
const API_NOTES = { noteDe, ecrireNote, max: MAX_NOTE };
/** Module de saisie, chargé au premier besoin : monter(zone, cle, infos, ouvrir), installer(outil). */
export const chargerNotes = () => (moduleNotes ||= import("./outils/notes.js?v=d1cd51c2").then((m) => m.creer(API_NOTES)).catch((e) => { moduleNotes = null; throw e; }));

/** Dernières séances sur mesure, de la plus récente à la plus ancienne. */
export function historiqueSeances() {
  const h = objet(etatModule("seances")).h;
  return Array.isArray(h) ? h.filter((x) => x && typeof x === "object" && typeof x.d === "string" && Number(x.n) > 0).sort((a, b) => b.d.localeCompare(a.d)) : [];
}
export function noterSeance({ n, ok, s = 0, examen = false, outils = [] }) {
  const d = new Date(), deux = (x) => String(x).padStart(2, "0");
  const etat = { t: Date.now(), h: [{ d: `${jourCle(d)}T${deux(d.getHours())}:${deux(d.getMinutes())}`, n, ok, s: Math.round(s), x: examen ? 1 : 0, m: [...new Set(outils)].join(",").slice(0, 200) }, ...historiqueSeances()].slice(0, MAX_SEANCES).reverse() };
  ecrire("seances", etat);
  enregistrerModule("seances", etat);
}

/* ---------- Outils d'une question, communs à tous les modules et à revision.js ----------
   outilsQuestion() rend leur HTML : « Marquer » toujours ; une fois corrigée, « Revoir le cours » (passage précis d'après outils/index-banque.js) et
   « Signaler » (retour prérempli). Les clics sont pris en charge ici, pour toutes les pages. Styles : .q-outils (style.css). */
const ICO_Q = {
  marquer: '<path d="M6.5 20.5V5A1.5 1.5 0 0 1 8 3.5h8A1.5 1.5 0 0 1 17.5 5v15.5L12 16.5z"/>',
  cours: '<path d="M3.5 5.5A1.5 1.5 0 0 1 5 4h6v15H5a1.5 1.5 0 0 0-1.5 1.5z"/><path d="M20.5 5.5A1.5 1.5 0 0 0 19 4h-6v15h6a1.5 1.5 0 0 1 1.5 1.5z"/>',
  signaler: '<path d="M5.5 21V4M5.5 4.5h11l-2.3 4 2.3 4h-11"/>',
  note: '<path d="M19 13.5V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6"/><path d="M8.5 8.5h7M8.5 12h4M19.5 16.5v5M17 19h5"/>',
};
const svgQ = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO_Q[k]}</svg>`;
let indexQ = null, lireIndexQ = null, completer = 0; // index-banque.js, chargé à la première question corrigée
function passageCours(outil, question, ch) {
  if (!indexQ) return null;
  const l = indexQ.lienCours(outil, ch, indexQ.banque[outil]?.l.get(question));
  return l && [new URL("outils/" + l[0], import.meta.url).href, l[1] || nomChapitre(outil, ch)];
}
const nomChapitre = (outil, ch) => (indexQ?.banque[outil]?.c.find((c) => c[0] === ch) || [])[1] || "";
/** Liens « Revoir le cours » affichés avant l'arrivée de l'index : complétés dès qu'il est là. */
function completerCours() {
  lireIndexQ ||= import("./outils/index-banque.js?v=5dbfa020").then(async (m) => { indexQ = { lienCours: m.lienCours, banque: await m.indexBanque() }; }).catch(() => { lireIndexQ = null; });
  lireIndexQ.then(() => {
    for (const z of document.querySelectorAll(".q-outils")) {
      const a = z.querySelector(".q-cours[hidden]"), l = a && passageCours(z.dataset.outil, z.dataset.q, z.dataset.ch);
      if (!l) continue;
      a.href = l[0]; a.hidden = false;
      if (l[1]) a.querySelector("b").textContent = l[1];
    }
  });
}
export function outilsQuestion(outil, question, { ch = "", t = "", corrigee = false } = {}) {
  const l = corrigee ? passageCours(outil, question, ch) : null;
  if (corrigee && !l && !completer) completer = setTimeout(() => { completer = 0; completerCours(); }, 0);
  return `<div class="q-outils" data-outil="${echapper(outil)}" data-q="${echapper(question)}" data-ch="${echapper(ch || "")}" data-t="${echapper(coupe(String(t).replace(/\s+/g, " ").trim(), 160))}">
    ${corrigee ? `<a class="q-cours" href="${l ? echapper(l[0]) : "#"}"${l ? "" : " hidden"}>${svgQ("cours")}<span>Revoir le cours<b>${echapper((l && l[1]) || "")}</b></span></a>` : ""}
    <button class="q-outil" type="button" data-q-act="marquer" aria-pressed="${estMarquee(outil, question)}">${svgQ("marquer")}<span>Marquer</span></button>
    ${corrigee && !OBS ? `<button class="q-outil" type="button" data-q-act="note" aria-expanded="false">${svgQ("note")}<span>Note</span></button>` : ""}
    ${corrigee ? `<button class="q-outil" type="button" data-q-act="signaler">${svgQ("signaler")}<span>Signaler</span></button>` : ""}
    ${corrigee && noteDe(outil + "|q:" + question) ? `<div class="mnote"><p class="mnote-t">Ma note</p><p class="mnote-x">${echapper(noteDe(outil + "|q:" + question).x)}</p></div>` : ""}
  </div>`;
}
if (typeof document !== "undefined") document.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-q-act]"), z = b && b.closest(".q-outils");
  if (!z) return;
  const { outil, q, ch, t } = z.dataset;
  if (b.dataset.qAct === "marquer") {
    const oui = marquer(outil, q, b.getAttribute("aria-pressed") !== "true", ch);
    for (const x of document.querySelectorAll(".q-outils")) if (x.dataset.outil === outil && x.dataset.q === q) x.querySelector('[data-q-act="marquer"]')?.setAttribute("aria-pressed", String(oui));
    dispatchEvent(new CustomEvent("marque", { detail: { outil, q, oui } }));
  } else if (b.dataset.qAct === "note") {
    let zone = z.querySelector(".mnote");
    if (!zone) { zone = document.createElement("div"); zone.className = "mnote"; z.append(zone); }
    b.setAttribute("aria-expanded", "true");
    chargerNotes().then((N) => N.monter(zone, outil + "|q:" + q, { i: t, a: `outils/revision.html?q=${outil}:${q}` }, () => b.setAttribute("aria-expanded", "false"), true)).catch(() => direReseau("Notes indisponibles sans connexion."));
  } else ouvrirRetour("erreur", { titre: t, page: [indexQ?.banque[outil]?.t || titrePage(), nomChapitre(outil, ch)].filter(Boolean).join(" · "), url: "outils/revision.html?q=" + outil + ":" + q });
});

/* ---------- Connexion ---------- */
function exigerComptes() {
  if (horsConnexion()) throw Object.assign(new Error("Hors connexion"), { code: "app/hors-connexion" });
  if (!fb) throw Object.assign(new Error("Comptes indisponibles"), { code: "app/comptes-indisponibles" });
}
// la session (courant) arrive par onAuthStateChanged, juste après la connexion : on l'attend 5 s au plus, sans bloquer
function noterConnexion(mode) {
  const debut = Date.now();
  const essai = () => { if (courant) journaliser("connexion", "Connexion", mode); else if (Date.now() - debut < 5000) setTimeout(essai, 200); };
  essai();
}
/** cal : calendrier choisi sur l'écran d'inscription ("" = par défaut, null = aucun choix), gardé seulement si le compte vient d'être créé. */
export async function connexionGoogle(cal = null) {
  exigerComptes();
  calEnAttente = cal === null ? null : { id: idCalendrierSur(cal), sur: false };
  if (appliAndroid()) {
    // appli Android : fenêtre Google native (le popup web est refusé dans une WebView), puis connexion Firebase avec le jeton obtenu
    const r = await window.Capacitor.Plugins.FirebaseAuthentication.signInWithGoogle();
    const jeton = r && r.credential && r.credential.idToken;
    if (!jeton) throw Object.assign(new Error("Connexion Google sans réponse."), { code: "auth/google-natif" });
    await fb.A.signInWithCredential(fb.auth, fb.A.GoogleAuthProvider.credential(jeton));
  } else await fb.A.signInWithPopup(fb.auth, new fb.A.GoogleAuthProvider());
  noterConnexion("Google");
}
export async function connexionEmail(email, mdp) {
  exigerComptes();
  calEnAttente = null;
  await fb.A.signInWithEmailAndPassword(fb.auth, email, mdp);
  noterConnexion("E-mail et mot de passe");
}
export async function inscriptionEmail(nom, email, mdp, cal = null) {
  exigerComptes();
  nom = String(nom || "").trim().slice(0, 40);
  if (!nom) throw Object.assign(new Error("Nom requis"), { code: "app/nom-requis" });
  nomEnAttente = nom;
  calEnAttente = cal === null ? null : { id: idCalendrierSur(cal), sur: true };
  try {
    const { user } = await fb.A.createUserWithEmailAndPassword(fb.auth, email, mdp);
    await fb.A.updateProfile(user, { displayName: nom }).catch(() => {});
  } catch (e) {
    nomEnAttente = calEnAttente = null;
    throw e;
  }
}
export async function motDePasseOublie(email) {
  exigerComptes();
  await fb.A.sendPasswordResetEmail(fb.auth, email);
}
/** Déconnexion : l'appareil est vidé, donc la progression doit d'abord être dans le compte. Hors ligne avec des réponses non envoyées :
    erreur « app/non-envoye » (la page demande confirmation, puis rappelle avec forcer = true). */
export async function deconnexion(forcer) {
  if (!fb) return;
  if (!forcer && !OBS && courant && !refus) {
    quitterPage();
    if (progressionNonEnvoyee()) await Promise.race([synchroniser().catch(() => {}), new Promise((r) => setTimeout(r, 6000))]);
    if (progressionNonEnvoyee()) throw Object.assign(new Error("Progression non enregistrée"), { code: "app/non-envoye" });
  }
  // journal : 1,5 s au plus (hors ligne, addDoc n'aboutit qu'au retour du réseau ; la déconnexion ne doit jamais attendre)
  await Promise.race([journaliser("deconnexion", "Déconnexion", ""), new Promise((r) => setTimeout(r, 1500))]);
  if (!OBS && courant) {
    let id = null; try { id = localStorage.getItem(CLE_NOTIF); } catch {}
    if (id) await Promise.race([fb.F.deleteDoc(fb.F.doc(fb.db, "notifs", id)).catch(() => {}), new Promise((r) => setTimeout(r, 1000))]);
    let aid = null; try { aid = appliAndroid() && localStorage.getItem("appareil-id"); } catch {}
    if (aid) await Promise.race([fb.F.deleteDoc(fb.F.doc(fb.db, "appareils", aid)).catch(() => {}), new Promise((r) => setTimeout(r, 1000))]);
  }
  viderAppareil(); // la progression est dans le compte : on évite de la mélanger avec un autre compte
  await fb.A.signOut(fb.auth);
}
export async function changerNom(nom) {
  exigerComptes();
  nom = String(nom || "").trim().slice(0, 40);
  if (!nom || !courant) return;
  courant.nom = nom;
  notifier();
  await fb.A.updateProfile(fb.auth.currentUser, { displayName: nom }).catch(() => {});
  try {
    await fb.F.setDoc(fb.F.doc(fb.db, "users", courant.uid), { nom }, { merge: true });
  } catch (e) {
    console.warn("Nom non synchronisé :", e.code || e.message);
  }
  await majProfilPublic();
}
/** Avatar emoji (liste AVATARS) ou null pour revenir à la photo Google / l'initiale. */
export async function majAvatar(emoji) {
  exigerComptes();
  if (!courant) return;
  courant.avatar = avatarSur(emoji);
  notifier();
  try {
    await fb.F.setDoc(fb.F.doc(fb.db, "users", courant.uid), { avatar: courant.avatar }, { merge: true });
  } catch (e) {
    console.warn("Avatar non synchronisé :", e.code || e.message);
  }
  await majProfilPublic();
}
/** Photo de profil importée (fichier image) : réduite à 256 px, remplace l'avatar emoji. null = la retirer. */
export async function majImage(fichier) {
  exigerComptes();
  if (!courant) return;
  let data = null;
  if (fichier) {
    data = await compresserImage(fichier, 256, 0.82);
    if (data.length > 90000) data = await compresserImage(fichier, 192, 0.7);
    if (!imageSure(data)) throw Object.assign(new Error("Image trop lourde"), { code: "app/image-lourde" });
  }
  courant.image = data;
  if (data) courant.avatar = null;
  notifier();
  try {
    await fb.F.setDoc(fb.F.doc(fb.db, "users", courant.uid), { image: data, avatar: courant.avatar }, { merge: true });
  } catch (e) {
    console.warn("Photo non synchronisée :", e.code || e.message);
  }
  await majProfilPublic();
}
export function compteViaGoogle() {
  const user = fb?.auth.currentUser;
  return !!user && (user.providerData || []).some((p) => p.providerId === "google.com");
}
/** Supprime définitivement le compte et ses données. Firebase exige de reconfirmer l'identité juste avant. */
export async function supprimerCompte(motDePasse) {
  exigerComptes();
  const { A, F, auth, db } = fb;
  const user = auth.currentUser;
  if (!user) return;
  if (compteViaGoogle()) await A.reauthenticateWithPopup(user, new A.GoogleAuthProvider());
  else await A.reauthenticateWithCredential(user, A.EmailAuthProvider.credential(user.email, motDePasse || ""));
  await F.deleteDoc(F.doc(db, "profils", user.uid)).catch(() => {});
  await F.deleteDoc(F.doc(db, "users", user.uid));
  viderAppareil();
  await A.deleteUser(user);
}

/* ---------- Admin ---------- */
/** Admin = les règles Firestore l'autorisent à lire tous les profils (UID listé dans firestore.rules). */
export async function estAdmin() {
  await pret;
  return testerAdmin();
}
async function testerAdmin() {
  if (!fb || !courant) return false;
  if (adminCache === null) {
    const { F, db } = fb;
    // Réponse du serveur obligatoire : hors connexion, getDocs renvoie un résultat vide tiré du cache, sans erreur,
    // ce qui donnait à tort les droits d'administrateur à un membre dont l'appareil était hors ligne au chargement.
    try {
      const r = await (F.getDocsFromServer || F.getDocs)(F.query(F.collection(db, "users"), F.limit(1)));
      adminCache = !r.metadata.fromCache && !r.empty;
    } catch (e) {
      if (e && e.code === "permission-denied") adminCache = false;
      else return !!(droits && droits.uid === courant.uid && droits.admin); // réseau indisponible : dernier état vérifié sur cet appareil, sans le mémoriser
    }
  }
  return adminCache;
}
/* ---------- Admin ▸ Comptes : accès, comptes permanents ou temporaires, mots de passe ---------- */
/** Tous les comptes : profils privés (users), accès (comptes) et mode d'accès du site. */
export async function comptesAdmin() {
  exigerComptes();
  const { F, db } = fb;
  const [u, c, m] = await Promise.all([F.getDocs(F.collection(db, "users")), F.getDocs(F.collection(db, "comptes")), F.getDoc(F.doc(db, "site", "acces"))]);
  const comptes = {};
  c.docs.forEach((d) => { const x = d.data(); comptes[d.id] = { ...x, expire: x.expire && x.expire.toMillis ? x.expire.toMillis() : null, calendrierLe: msCalAdmin(x), supprimeLe: x.supprimeLe && x.supprimeLe.toMillis ? x.supprimeLe.toMillis() : null }; });
  return { membres: u.docs.map((d) => ({ uid: d.id, ...d.data() })), comptes, mode: m.exists() && m.data().mode === "invitation" ? "invitation" : "libre" };
}
/** Admin : accès d'un compte. o = { statut: "actif" | "suspendu", expire: date en ms ou null (permanent), note, email, nom, restaurer (sort de la corbeille) }. */
export async function majAcces(uid, o) {
  exigerComptes();
  const { F, db } = fb;
  const ref = F.doc(db, "comptes", uid), snap = await F.getDoc(ref), p = snap.exists() ? snap.data() : {};
  const pris = (k, n) => String(o[k] != null ? o[k] : p[k] || "").slice(0, n);
  await F.setDoc(ref, {
    email: pris("email", 120), nom: pris("nom", 40), note: pris("note", 120),
    statut: (o.statut || p.statut) === "suspendu" ? "suspendu" : "actif",
    type: o.expire ? "temporaire" : "permanent",
    expire: o.expire ? F.Timestamp.fromMillis(Number(o.expire)) : null,
    creePar: p.creePar || courant.uid, creeLe: p.creeLe || F.serverTimestamp(), majLe: F.serverTimestamp(),
    ...(Array.isArray(p.contenus) && p.contenus.length ? { contenus: p.contenus } : {}),
    ...(Object.keys(etatsSurs(p.etats)).length ? { etats: etatsSurs(p.etats) } : {}),
    ...(idCalendrierSur(p.calendrier) ? { calendrier: p.calendrier } : {}),
    ...(p.calendrierLe ? { calendrierLe: p.calendrierLe } : {}),
    ...(p.premium === true ? { premium: true } : {}),
    ...(p.supprimeLe && !o.restaurer ? { supprimeLe: p.supprimeLe } : {}), // compte à la corbeille (o.restaurer : en sort)
  });
}
/** Réglage d'une cible pour un compte : "" (comme tout le monde) | "ouvert" | "maint" | "cache". */
export const etatCompte = (compte, cible) => etatsSurs(compte && compte.etats)[cible] || (contenusSurs(compte && compte.contenus).includes(cible) ? "ouvert" : "");
/** Admin : réglages d'un compte, { <cible>: "" | "ouvert" | "maint" | "cache" } (seuls les changements sont écrits). m = { uid, email, nom, compte }. */
export async function definirEtats(m, choix) {
  exigerComptes();
  const { F, db } = fb, args = [];
  let contenus = contenusSurs(m.compte && m.compte.contenus);
  const etats = etatsSurs(m.compte && m.compte.etats);
  for (const [cible, apres] of Object.entries(choix)) {
    if (etatCompte(m.compte, cible) === apres) continue;
    const perso = apres === "maint" || apres === "cache";
    args.push(new F.FieldPath("etats", cible), perso ? apres : F.deleteField());
    if (perso) etats[cible] = apres; else delete etats[cible];
    contenus = contenus.filter((x) => x !== cible).concat(apres === "ouvert" ? [cible] : []);
  }
  if (!args.length) return false;
  if (!m.compte) { await majAcces(m.uid, { statut: "actif", expire: null, email: m.email, nom: m.nom }); m.compte = {}; }
  await F.updateDoc(F.doc(db, "comptes", m.uid), ...args, "contenus", contenus, "majLe", F.serverTimestamp());
  Object.assign(m.compte, { contenus, etats });
  return true;
}
/** Admin : membre Premium ou non. m = { uid, email, nom, compte } ; une fiche active est créée si le compte n'en a pas. */
export async function definirPremium(m, oui) {
  exigerComptes();
  const { F, db } = fb;
  if (!m.compte) { await majAcces(m.uid, { statut: "actif", expire: null, email: m.email, nom: m.nom }); m.compte = {}; }
  await F.updateDoc(F.doc(db, "comptes", m.uid), { premium: oui ? true : F.deleteField(), majLe: F.serverTimestamp() });
  if (oui) m.compte.premium = true; else delete m.compte.premium;
}
/** Vidéos de l'école d'un module, réservées aux Premium : { <technique>: { post, video, duree, titre } }, ou null sans droit. */
export async function videosPremium(outil) {
  await pret;
  if (!fb || !courant || !estPremium() || !/^[a-z0-9-]{1,60}$/.test(String(outil))) return null;
  try {
    const d = await fb.F.getDoc(fb.F.doc(fb.db, "premium", String(outil)));
    const v = d.exists() ? objet(d.data().videos) : {}, r = {};
    for (const [k, x] of Object.entries(v)) {
      if (!/^[A-Za-z0-9_-]{1,20}$/.test(k) || !x || !/^[0-9a-f]{32}$/.test(x.video || "")) continue;
      r[k] = { post: String(x.post || "").slice(0, 40), video: x.video, duree: Math.max(0, Math.round(Number(x.duree) || 0)), titre: String(x.titre || "").slice(0, 120) };
    }
    return r;
  } catch (e) { console.warn("Vidéos Premium illisibles :", e.code || e.message); return {}; }
}
/** Admin : enregistre les vidéos Premium d'un module (premium/{outil}). */
export async function enregistrerVideosPremium(outil, videos) {
  exigerComptes();
  const r = {};
  for (const [k, x] of Object.entries(objet(videos))) if (/^[A-Za-z0-9_-]{1,20}$/.test(k) && x && /^[0-9a-f]{32}$/.test(x.video || "")) r[k] = { post: String(x.post || "").slice(0, 40), video: x.video, duree: Math.max(0, Math.round(Number(x.duree) || 0)), titre: String(x.titre || "").slice(0, 120) };
  await fb.F.setDoc(fb.F.doc(fb.db, "premium", String(outil)), { videos: r, majLe: fb.F.serverTimestamp() });
}
/** Admin : « libre » (tout compte connecté entre) ou « invitation » (seulement les comptes créés ou validés). */
export async function definirModeAcces(mode) {
  exigerComptes();
  await fb.F.setDoc(fb.F.doc(fb.db, "site", "acces"), { mode: mode === "invitation" ? "invitation" : "libre", majLe: fb.F.serverTimestamp() });
}
/* ---------- Alerte e-mail à l'admin : nouvel inscrit en attente (mode « sur invitation ») ----------
   Pas de serveur (plan Spark) : le navigateur de la personne en attente envoie le message par Web3Forms (api.web3forms.com),
   avec la clé d'accès que l'admin a créée à son adresse (site/notifications = { cle, actif, majLe }, lisible par tout compte
   connecté, puisque la personne en attente n'est pas encore membre). Une seule fois par compte et par appareil
   (localStorage « alerte-attente:<uid> ») ; rien en mode observation. Mention dans À propos ▸ Données et confidentialité. */
const WEB3FORMS = "https://api.web3forms.com/submit";
async function envoyerAlerte(cle, sujet, lignes) {
  const r = await fetch(WEB3FORMS, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ access_key: cle, subject: sujet, from_name: "EOPour les nuls", ...lignes }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.success === false) throw Object.assign(new Error(j.message || "Envoi refusé"), { code: "app/alerte" });
}
async function alerterAttente(u, attente) {
  if (OBS || !fb || !u) return;
  const drapeau = "alerte-attente:" + u.uid;
  try { if (localStorage.getItem(drapeau)) return; } catch { return; }
  try {
    const snap = await fb.F.getDoc(fb.F.doc(fb.db, "site", "notifications"));
    const d = snap.exists() ? snap.data() : {};
    if (!d.actif || !d.cle) return;
    await envoyerAlerte(d.cle, (attente ? "Nouvel inscrit en attente : " : "Nouvel inscrit : ") + (u.nom || u.email || "sans nom"), {
      Nom: u.nom || "—", "E-mail": u.email || "—",
      Inscription: new Date(creeAuth || Date.now()).toLocaleString("fr-FR"),
      [attente ? "Valider l'accès" : "Gérer l'accès"]: new URL("index.html#admin", import.meta.url).href + " (Admin ▸ Personnes)",
    });
    localStorage.setItem(drapeau, String(Date.now()));
  } catch {} // hors ligne ou clé invalide : nouvel essai à la prochaine ouverture
}
/** Admin : réglage de l'alerte e-mail (clé Web3Forms, active ou non). */
export async function lireNotifications() {
  exigerComptes();
  const snap = await fb.F.getDoc(fb.F.doc(fb.db, "site", "notifications"));
  const d = snap.exists() ? snap.data() : {};
  return { cle: String(d.cle || ""), actif: d.actif === true };
}
export async function definirNotifications({ cle, actif }) {
  exigerComptes();
  cle = String(cle || "").trim();
  if (cle && !/^[A-Za-z0-9-]{8,64}$/.test(cle)) throw Object.assign(new Error("Clé d'accès invalide"), { code: "app/cle" });
  await fb.F.setDoc(fb.F.doc(fb.db, "site", "notifications"), { cle, actif: !!actif && !!cle, majLe: fb.F.serverTimestamp() });
}
/** Admin : e-mail d'essai avec la clé saisie. */
export async function testerNotifications(cle) {
  await envoyerAlerte(String(cle || "").trim(), "Essai de l'alerte « nouvel inscrit en attente »", {
    Message: "Les alertes arriveront à cette adresse.", Envoi: new Date().toLocaleString("fr-FR"),
  });
}
/** Admin : crée un compte e-mail + mot de passe sans quitter sa propre session (seconde instance de Firebase, en mémoire). */
export async function creerCompte(o) {
  exigerComptes();
  const nom = String(o.nom || "").trim().slice(0, 40), email = String(o.email || "").trim();
  if (!nom) throw Object.assign(new Error("Nom requis"), { code: "app/nom-requis" });
  const appli = fb.App.initializeApp(FIREBASE_CONFIG, "creation-" + Date.now());
  try {
    const auth2 = fb.A.initializeAuth(appli, { persistence: fb.A.inMemoryPersistence });
    const { user } = await fb.A.createUserWithEmailAndPassword(auth2, email, String(o.mdp || ""));
    await fb.A.updateProfile(user, { displayName: nom }).catch(() => {});
    await fb.A.signOut(auth2).catch(() => {});
    await majAcces(user.uid, { statut: "actif", expire: o.expire || null, note: o.note || "", email, nom });
    return user.uid;
  } finally {
    fb.App.deleteApp(appli).catch(() => {});
  }
}
/** Admin : supprime les données d'un membre (profil privé et public) et bloque son accès. La connexion elle-même reste dans
 *  Firebase Authentication (à effacer depuis la console si besoin). */
export async function supprimerDonneesMembre(uid, info) {
  exigerComptes();
  await majAcces(uid, { statut: "suspendu", expire: null, email: info && info.email, nom: info && info.nom });
  const { F, db } = fb;
  await F.updateDoc(F.doc(db, "comptes", uid), "supprimeLe", F.serverTimestamp()); // Admin ▸ Comptes ▸ Corbeille
  await F.deleteDoc(F.doc(db, "users", uid)).catch(() => {});
  await F.deleteDoc(F.doc(db, "profils", uid)).catch(() => {});
  try { for (const d of (await F.getDocs(F.query(F.collection(db, "notifs"), F.where("uid", "==", uid)))).docs) await F.deleteDoc(d.ref); } catch {}
  try { for (const d of (await F.getDocs(F.query(F.collection(db, "appareils"), F.where("uid", "==", uid)))).docs) await F.deleteDoc(d.ref); } catch {}
}
/** Le membre connecté (compte e-mail) change son mot de passe ; Firebase exige le mot de passe actuel. */
export async function changerMotDePasse(ancien, nouveau) {
  exigerComptes();
  const user = fb.auth.currentUser;
  if (!user || !user.email) return;
  await fb.A.reauthenticateWithCredential(user, fb.A.EmailAuthProvider.credential(user.email, ancien || ""));
  await fb.A.updatePassword(user, nouveau);
}

export async function membres() {
  exigerComptes();
  const { F, db } = fb;
  const snap = await F.getDocs(F.collection(db, "users"));
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
}

/* ---------- Catalogue du site (modifiable par l'admin) ----------
   Document public site/catalogue = { annees: [{ id, nom, sous, verrou, mdp?: { sel, hash } }],
   matieres: [{ id, annee, nom, emoji, complet, prof }], outils: { <id>: { annee, matiere, cache } },
   masques: { <id d'outil>: [catégories masquées] }, verrous: { <cible>: accès restreint } }. Absent : l'accueil suit outils.js. */
const CLE_CATALOGUE = "catalogue", CLE_CATALOGUE_COMPLET = "catalogue-complet";
/* Outil changé de matière dans outils.js : { outil: identifiant de l'ancienne matière }. Chaque publication de l'admin recopie la place de tous
   les outils, même jamais touchés : une place enregistrée dans l'ancienne matière est oubliée, l'outil suit outils.js. */
const MATIERES_QUITTEES = { "anat-msq": "m-p2-anatomie" };
function placesSures(outils) {
  const l = { ...outils };
  for (const [id, m] of Object.entries(MATIERES_QUITTEES)) if (l[id] && l[id].matiere === m) { l[id] = { ...l[id] }; delete l[id].matiere; }
  return l;
}
function catalogueSur(c) {
  if (!c || typeof c !== "object" || !Array.isArray(c.annees)) return null;
  return {
    annees: c.annees.filter((a) => a && typeof a.id === "string"),
    matieres: Array.isArray(c.matieres) ? c.matieres.filter((m) => m && typeof m.id === "string") : [],
    outils: c.outils && typeof c.outils === "object" ? placesSures(c.outils) : {},
    masques: c.masques && typeof c.masques === "object" ? c.masques : {},
    annonce: annonceSure(c.annonce),
    images: c.images && typeof c.images === "object" && !Array.isArray(c.images) ? c.images : {},
    verrous: verrousSurs(c.verrous),
  };
}
/** Annonce de l'admin affichée en haut de l'accueil (lien : une année « #p2 » ou un outil du site). */
function annonceSure(a) {
  if (!a || typeof a !== "object" || typeof a.texte !== "string" || !a.texte.trim()) return null;
  const lien = typeof a.lien === "string" && /^(#[a-z0-9-]+|outils\/[a-z0-9-]+\.html(\?id=[a-z0-9-]+)?)$/.test(a.lien) ? a.lien : "";
  return { id: String(a.id || "").slice(0, 20), titre: String(a.titre || "").slice(0, 60), texte: a.texte.slice(0, 400), lien };
}
/** Dernier catalogue connu sur cet appareil (affichage immédiat, hors ligne). */
export function catalogueLocal() { return avecVerrous(catalogueBrut()); }
function catalogueBrut() { return catalogueSur(lire(CLE_CATALOGUE_COMPLET, null)) || catalogueSur(lire(CLE_CATALOGUE, null)); }
/** Garde le catalogue sur l'appareil : complet (verrous compris) pour la vérification, et tel que les modules le lisent. */
function garderCatalogue(c) {
  try {
    if (!c) { localStorage.removeItem(CLE_CATALOGUE); localStorage.removeItem(CLE_CATALOGUE_COMPLET); }
    else { ecrire(CLE_CATALOGUE_COMPLET, c); ecrire(CLE_CATALOGUE, avecVerrous(c)); }
    drapeauVerrous(c);
  } catch {}
}
/** « verrous » = 1 : reglages.js masque les pages d'outils jusqu'à la vérification (contenus fermés, pour tous ou pour ce compte). */
function drapeauVerrous(c) {
  try {
    if ((c && (Object.keys(c.verrous || {}).length || c.annees.some((a) => mdpSur(a.mdp)))) || Object.keys(droitsActuels().etats).length) localStorage.setItem("verrous", "1");
    else localStorage.removeItem("verrous");
  } catch {}
}
/** Catalogue publié par l'admin, ou null s'il n'a jamais été publié (une seule lecture à la fois). */
let catalogueEnCours = null;
export function chargerCatalogue() {
  return catalogueEnCours || (catalogueEnCours = lireCatalogue().finally(() => { catalogueEnCours = null; }));
}
async function lireCatalogue() {
  await verifie;
  if (!fb || !courant || refus || horsConnexion()) return catalogueLocal();
  try {
    const { F, db } = fb;
    const snap = await F.getDoc(F.doc(db, "site", "catalogue"));
    const c = snap.exists() ? catalogueSur(snap.data()) : null;
    garderCatalogue(c);
    situerPage(c).catch(() => {});
    if (acces() === "ok") verifierContenu(c);
    const lu = avecVerrous(c);
    window.dispatchEvent(new CustomEvent("catalogue-lu", { detail: lu })); // l'accueil suit chaque lecture
    return lu;
  } catch (e) {
    console.warn("Catalogue illisible :", e.code || e.message);
    return catalogueLocal();
  }
}
/** Admin : publie le catalogue pour tout le monde. */
export async function enregistrerCatalogue(c) {
  exigerComptes();
  const propre = catalogueSur(c);
  const { F, db } = fb;
  await F.setDoc(F.doc(db, "site", "catalogue"), { ...propre, majLe: F.serverTimestamp() });
  garderCatalogue(propre);
  return propre;
}

/* ---------- Admin : versions du site (Firebase Hosting) ----------
   Historique des mises en ligne et retour à une version précédente, par l'API Firebase Hosting, avec le compte Google du
   propriétaire du projet : jeton OAuth demandé par une fenêtre Google (seconde instance de Firebase en mémoire, la session
   reste intacte), gardé en mémoire 50 min, jamais enregistré. Ne touche ni Firestore ni ses règles. */
let jetonHosting = null;
async function jetonGoogleHosting() {
  exigerComptes();
  if (jetonHosting && jetonHosting.exp > Date.now()) return jetonHosting.jeton;
  const { A, App } = fb;
  const appli = App.initializeApp(FIREBASE_CONFIG, "versions-" + Date.now());
  try {
    const auth2 = A.initializeAuth(appli, { persistence: A.inMemoryPersistence, popupRedirectResolver: A.browserPopupRedirectResolver });
    const p = new A.GoogleAuthProvider();
    p.addScope("https://www.googleapis.com/auth/firebase");
    p.setCustomParameters({ prompt: "select_account" });
    let cred = null;
    try { cred = A.GoogleAuthProvider.credentialFromResult(await A.signInWithPopup(auth2, p)); }
    catch (e) { cred = A.GoogleAuthProvider.credentialFromError(e); if (!cred) throw e; } // compte e-mail du même nom : jeton quand même fourni
    if (!cred || !cred.accessToken) throw Object.assign(new Error("Autorisation Google refusée"), { code: "app/jeton" });
    jetonHosting = { jeton: cred.accessToken, exp: Date.now() + 50 * 60000 };
    return cred.accessToken;
  } finally { App.deleteApp(appli).catch(() => {}); }
}
const URL_HOSTING = () => "https://firebasehosting.googleapis.com/v1beta1/sites/" + encodeURIComponent(FIREBASE_CONFIG.projectId);
const appelHosting = (chemin, init) => appelGoogle(URL_HOSTING() + chemin, init);
async function appelGoogle(url, init = {}) {
  const jeton = await jetonGoogleHosting();
  const r = await fetch(url, { ...init, headers: { Authorization: "Bearer " + jeton, "Content-Type": "application/json" } });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401) jetonHosting = null;
    throw Object.assign(new Error((d.error && d.error.message) || "Erreur " + r.status), { code: "app/hosting-" + r.status });
  }
  return d;
}
/** Admin : dernières mises en ligne, la plus récente (en ligne) d'abord.
    [{ id, type: "DEPLOY" | "ROLLBACK" | …, date (ms), par (e-mail), message, version (nom complet), etat, fichiers }] */
export async function versionsSite() {
  const d = await appelHosting("/channels/live/releases?pageSize=30");
  return (d.releases || []).map((x) => ({
    id: String(x.name || "").split("/").pop(), type: x.type || "", date: Date.parse(x.releaseTime) || 0,
    par: (x.releaseUser && x.releaseUser.email) || "", message: String(x.message || "").slice(0, 300),
    version: (x.version && x.version.name) || "", etat: (x.version && x.version.status) || "", fichiers: Number(x.version && x.version.fileCount) || 0,
  }));
}
/** Admin : remet en ligne une version précédente (nouvelle mise en ligne de type « ROLLBACK »). */
export async function restaurerVersion(version, message) {
  if (!/^sites\/[^/]+\/versions\/[A-Za-z0-9_-]+$/.test(String(version))) throw Object.assign(new Error("Version inconnue"), { code: "app/version" });
  return appelHosting("/channels/live/releases?versionName=" + encodeURIComponent(version), { method: "POST", body: JSON.stringify({ message: String(message || "").slice(0, 200) }) });
}

/** Admin : version bêta, publiée par GitHub Actions à chaque envoi sur une branche autre que main (canal « beta », mêmes comptes et
    mêmes données que le site). { url, maj, expire (ms), branche, commit, titre } ou null s'il n'y en a pas. */
export async function versionBeta() {
  let c;
  try { c = await appelHosting("/channels/beta"); }
  catch (e) { if (e.code === "app/hosting-404") return null; throw e; }
  const url = String(c.url || "").replace(/\/$/, "");
  if (!/^https:\/\/[a-z0-9-]+--beta-[a-z0-9]+\.web\.app$/.test(url)) return null;
  let x = {};
  try { const r = await fetch(url + "/beta.json", { cache: "no-store" }); if (r.ok) x = objet(await r.json()); } catch {}
  const t = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  return { url, maj: Date.parse(c.updateTime) || 0, expire: Date.parse(c.expireTime) || 0, branche: t(x.branche, 100), commit: t(x.commit, 40), titre: t(x.titre, 200),
    nb: Array.isArray(x.changements) ? x.changements.length : 0, version: (c.release && c.release.version && c.release.version.status === "FINALIZED" && c.release.version.name) || "",
    regles: typeof x.regles === "string" && /service cloud\.firestore/.test(x.regles) ? x.regles : "" };
}
/** Admin : publie la version bêta sur le site (même fichiers, sans nouvelle construction) ; d'abord les règles Firestore de la bêta
    (beta.json), si elles diffèrent de celles en service. b = résultat de versionBeta(). → { regles: true si elles ont été publiées }.
    La branche n'est pas fusionnée dans main par ce bouton : la prochaine mise en ligne depuis main doit la contenir (voir CLAUDE.md). */
const URL_REGLES = "https://firebaserules.googleapis.com/v1/";
export async function publierBeta(b) {
  if (!b || !b.version) throw Object.assign(new Error("Aucune version bêta prête à publier."), { code: "app/beta" });
  let regles = false;
  if (b.regles) {
    const projet = "projects/" + FIREBASE_CONFIG.projectId, rel = await appelGoogle(URL_REGLES + projet + "/releases/cloud.firestore").catch(() => null);
    const actuel = rel && rel.rulesetName ? await appelGoogle(URL_REGLES + rel.rulesetName).catch(() => null) : null;
    const texte = actuel && actuel.source && actuel.source.files && actuel.source.files[0] ? actuel.source.files[0].content : "";
    if (texte.trim() !== b.regles.trim()) {
      const rs = await appelGoogle(URL_REGLES + projet + "/rulesets", { method: "POST", body: JSON.stringify({ source: { files: [{ name: "firestore.rules", content: b.regles }] } }) });
      await appelGoogle(URL_REGLES + projet + "/releases/cloud.firestore", { method: "PATCH", body: JSON.stringify({ release: { name: projet + "/releases/cloud.firestore", rulesetName: rs.name } }) });
      regles = true;
    }
  }
  await restaurerVersion(b.version, ("Bêta publiée · " + [b.commit, b.titre].filter(Boolean).join(" · ")).slice(0, 200));
  return { regles };
}

/* ---------- Calendrier de l'accueil ----------
   site/calendrier = { evenements: { <id>: { date, debut, fin, type, matiere, prof, salle, titre, note, annee, serie } }, majLe } :
   lu par les membres, écrit par l'admin seul. Dernier état gardé sur l'appareil (localStorage « calendrier ») pour l'affichage immédiat.
   type : cours | td | cc | partiel | autre ; serie = même identifiant pour les cours répétés chaque semaine. */
export const TYPES_EVENEMENT = ["cours", "td", "cc", "partiel", "autre"];
const idEvenementSur = (id) => typeof id === "string" && /^[a-z0-9]{1,24}$/.test(id);
/* Plusieurs calendriers : "" = calendrier par défaut (site/calendrier) ; les autres dans calendriers/{id} = { nom, evenements, majLe },
   créés par l'admin. Un compte suit celui de comptes/{uid}.calendrier (absent = calendrier par défaut). */
function idCalendrierSur(id) { return typeof id === "string" && /^[a-z0-9]{1,24}$/.test(id) ? id : ""; }
/* Choix du membre (premier passage sur l'accueil, puis Réglages) : users/{uid}.cal = { id, t } ; choix de l'admin : comptes/{uid}.calendrier
   + calendrierLe. Le plus récent des deux l'emporte. */
const CLE_CHOIX_CAL = "calendrier-choix"; // { uid, id, t } : choix du membre, sur l'appareil
function choixCalSur(x) { x = objet(x); return Number(x.t) > 0 ? { id: idCalendrierSur(x.id), t: Math.floor(Number(x.t)) } : null; }
/** Date (ms) du dernier choix de l'admin pour un compte ; 1 pour une attribution antérieure à cette date. */
function msCalAdmin(c) {
  c = objet(c);
  const t = c.calendrierLe && c.calendrierLe.toMillis ? c.calendrierLe.toMillis() : Number(c.calendrierLe) || 0;
  return t || (idCalendrierSur(c.calendrier) ? 1 : 0);
}
/** Calendrier suivi par un membre : m = users/{uid} (champ cal), c = comptes/{uid}. */
export function calendrierDuMembre(m, c) {
  const ch = choixCalSur(m && m.cal), le = msCalAdmin(c);
  if (le && (!ch || le >= ch.t)) return idCalendrierSur(c.calendrier);
  return ch ? ch.id : "";
}
function choixCalLocal() {
  const c = objet(lire(CLE_CHOIX_CAL, null)), uid = courant ? courant.uid : droits && droits.uid;
  return uid && c.uid === uid ? choixCalSur(c) : null;
}
/** Admin : calendrier affiché, gardé dans son compte pour être le même sur tous ses appareils (null = pas encore choisi). */
export function calendrierAdmin() { const c = choixCalLocal(); return c ? c.id : null; }
/** Calendrier du compte connecté ("" = calendrier par défaut). */
export function monCalendrier() {
  const d = droits && (!courant || droits.uid === courant.uid) ? droits : null;
  if (!d || d.admin) return "";
  return calendrierDuMembre({ cal: choixCalLocal() }, { calendrier: d.calendrier, calendrierLe: d.calLe });
}
/** Membre : choisit son calendrier ("" = par défaut), sur l'appareil puis dans son compte. */
export async function choisirMonCalendrier(cal) {
  const choix = { id: idCalendrierSur(cal), t: Date.now() };
  if (courant) ecrire(CLE_CHOIX_CAL, { uid: courant.uid, ...choix }); // sur l'appareil tout de suite
  await pret;
  if (!fb || !courant) return;
  ecrire(CLE_CHOIX_CAL, { uid: courant.uid, ...choix });
  const { F, db } = fb;
  await F.setDoc(F.doc(db, "users", courant.uid), { cal: choix, vuLe: F.serverTimestamp() }, { merge: true });
  majNotifFin(true); // notification de fin de cours : le nouveau calendrier
}
/** Membre sans calendrier choisi ni attribué : calendriers proposés [{ id, nom }] (null s'il n'y a rien à choisir). */
export async function calendrierAChoisir() {
  await pret;
  if (!fb || !courant || refus || (await estAdmin())) return null;
  if (choixCalLocal() || (droits && droits.uid === courant.uid && droits.calLe)) return null;
  try { const l = await listeCalendriers(); return l.length ? l : null; } catch { return null; }
}
const cleCal = (cal) => (cal ? "calendrier:" + cal : "calendrier");
const refCal = (cal) => (cal ? fb.F.doc(fb.db, "calendriers", cal) : fb.F.doc(fb.db, "site", "calendrier"));
const calDe = (cal) => idCalendrierSur(cal === undefined ? monCalendrier() : cal);
/** Nom d'un calendrier supplémentaire, gardé sur l'appareil ("" s'il est inconnu). */
export function nomCalendrier(cal) { const n = lire("calendriers-noms", {}); return cal && typeof n[cal] === "string" ? n[cal] : ""; }
function garderNomCalendrier(cal, nom) { if (!cal) return; const n = objet(lire("calendriers-noms", {})); n[cal] = String(nom || "").slice(0, 40); ecrire("calendriers-noms", n); }
/** Jour sans cours (vacances, férié, pont) : HyperPlanning l'exporte de 8 h à 20 h, « Férié » comme une matière. Même règle dans functions/rappels.js. */
const SANS_COURS = /^\s*(vacances|f[ée]ri[ée]|jours? f[ée]ri|pont(?![a-zà-ÿ]))/i;
export const sansCours = (e) => SANS_COURS.test(String((e && (e.matiere || e.titre)) || "").normalize("NFC"));
function evenementSur(e) {
  if (!e || typeof e !== "object" || typeof e.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) return null;
  const heure = (h) => (typeof h === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(h) ? h : "");
  const txt = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  // journée entière, sans heures : ni « En cours » jusqu'à 20 h, ni notification de fin de cours, ni heures comptées
  if (sansCours(e)) e = { ...e, type: "autre", debut: "", fin: "", matiere: "", titre: e.matiere || e.titre };
  return {
    date: e.date, debut: heure(e.debut), fin: heure(e.fin),
    type: TYPES_EVENEMENT.includes(e.type) ? e.type : "cours",
    matiere: txt(e.matiere, 80), prof: txt(e.prof, 60), salle: txt(e.salle, 40), titre: txt(e.titre, 80), note: txt(e.note, 300),
    annee: typeof e.annee === "string" && /^[a-z0-9-]{1,20}$/.test(e.annee) ? e.annee : "",
    serie: idEvenementSur(e.serie) ? e.serie : "",
    etat: e.etat === "annule" || e.etat === "modifie" ? e.etat : "", // cours annulé ou modifié (salle, horaire, enseignant)
  };
}
function calendrierSur(d) {
  const res = {};
  const ev = d && typeof d === "object" && d.evenements && typeof d.evenements === "object" ? d.evenements : {};
  for (const [id, e] of Object.entries(ev)) { const s = idEvenementSur(id) && evenementSur(e); if (s) res[id] = s; }
  return res;
}
let compteurEvenement = 0;
/** Identifiant d'un nouvel événement (ou d'une nouvelle série). */
export const nouvelIdEvenement = () => (Date.now().toString(36) + (compteurEvenement++).toString(36) + Math.random().toString(36).slice(2, 6)).slice(0, 24);
/** Événements connus sur cet appareil : { <id>: événement }. */
export function calendrierLocal(cal) { return calendrierSur({ evenements: lire(cleCal(calDe(cal)), {}) }); }
/** Événements publiés par l'admin (une seule lecture à la fois par calendrier). cal omis = calendrier du compte. */
const calendrierEnCours = {};
export function chargerCalendrier(cal) {
  const c = calDe(cal);
  return calendrierEnCours[c] || (calendrierEnCours[c] = lireCalendrier(c).finally(() => { delete calendrierEnCours[c]; }));
}
async function lireCalendrier(cal) {
  await pret;
  if (!fb || !courant) return calendrierLocal(cal);
  try {
    const snap = await fb.F.getDoc(refCal(cal));
    if (cal && !snap.exists()) { // calendrier supprimé par l'admin : retour au calendrier par défaut
      const ch = choixCalLocal();
      if (ch && ch.id === cal) ecrire(CLE_CHOIX_CAL, { uid: courant.uid, id: "", t: ch.t });
      try { localStorage.removeItem(cleCal(cal)); } catch {}
      return lireCalendrier("");
    }
    const c = calendrierSur(snap.exists() ? snap.data() : null);
    if (cal && snap.exists()) garderNomCalendrier(cal, snap.data().nom);
    ecrire(cleCal(cal), c);
    if (snap.exists()) corrigerSansCours(cal, snap.data().evenements, c);
    return c;
  } catch (e) {
    console.warn("Calendrier illisible :", e.code || e.message);
    return calendrierLocal(cal);
  }
}
/* Vacances et jours fériés déjà publiés avec des heures (8 h – 20 h) : réécrits en journée entière à l'ouverture par l'administrateur,
   sinon la fonction finDeCours envoie « Il reste 10 min » chaque soir de vacances (constaté le 22/12/2026). Sans effet une fois corrigés. */
async function corrigerSansCours(cal, brut, propre) {
  if (OBS || adminCache !== true) return;
  const { F } = fb, args = [];
  for (const [id, e] of Object.entries(objet(brut))) if (propre[id] && sansCours(e) && (e.debut || e.fin)) args.push(new F.FieldPath("evenements", id), propre[id]);
  if (!args.length) return;
  try { await F.updateDoc(refCal(cal), ...args, new F.FieldPath("majLe"), F.serverTimestamp()); }
  catch (e) { console.warn("Vacances non corrigées :", e.code || e.message); }
}
/** Admin : calendriers supplémentaires [{ id, nom, n (nombre d'événements) }], par nom. */
export async function listeCalendriers() {
  exigerComptes();
  const { F, db } = fb;
  const s = await F.getDocs(F.collection(db, "calendriers"));
  const l = s.docs.filter((d) => idCalendrierSur(d.id)).map((d) => { const x = d.data(); garderNomCalendrier(d.id, x.nom); return { id: d.id, nom: String(x.nom || "Sans nom").slice(0, 40), n: Object.keys(objet(x.evenements)).length }; });
  return l.sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}
/** Admin : crée (id omis) ou renomme un calendrier supplémentaire ; renvoie son id. */
export async function nommerCalendrier(nom, id) {
  exigerComptes();
  const { F } = fb, n = String(nom || "").trim().slice(0, 40);
  if (!n) throw Object.assign(new Error("Nom requis"), { code: "app/nom-requis" });
  const cal = idCalendrierSur(id) || nouvelIdEvenement();
  if (id) await F.updateDoc(refCal(cal), "nom", n, "majLe", F.serverTimestamp());
  else await F.setDoc(refCal(cal), { nom: n, evenements: {}, majLe: F.serverTimestamp() });
  garderNomCalendrier(cal, n);
  return cal;
}
/** Admin : supprime un calendrier supplémentaire ; ses comptes repassent sur le calendrier par défaut. */
export async function supprimerCalendrier(cal) {
  exigerComptes();
  if (!idCalendrierSur(cal)) return;
  const { F, db } = fb;
  const s = await F.getDocs(F.query(F.collection(db, "comptes"), F.where("calendrier", "==", cal)));
  for (const d of s.docs) await F.updateDoc(d.ref, "calendrier", F.deleteField(), "majLe", F.serverTimestamp());
  await F.deleteDoc(refCal(cal));
  try { localStorage.removeItem(cleCal(cal)); } catch {}
}
/** Admin : calendrier suivi par un compte ("" = par défaut), prioritaire sur le choix du membre jusqu'à ce qu'il en change.
    m = { uid, email, nom, compte } (fiche créée si besoin). */
export async function definirCalendrierCompte(m, cal) {
  exigerComptes();
  const c = idCalendrierSur(cal);
  if (!m.compte) { await majAcces(m.uid, { statut: "actif", expire: null, email: m.email, nom: m.nom }); m.compte = {}; }
  const { F, db } = fb;
  await F.updateDoc(F.doc(db, "comptes", m.uid), "calendrier", c || F.deleteField(), "calendrierLe", F.serverTimestamp(), "majLe", F.serverTimestamp());
  if (c) m.compte.calendrier = c; else delete m.compte.calendrier;
  m.compte.calendrierLe = Date.now();
  return true;
}
/** Admin : ajoute, modifie (événement) ou retire (null) des événements : { <id>: événement | null } ; cal = calendrier ("" = par défaut). */
export async function enregistrerEvenements(maj, cal = "") {
  exigerComptes();
  const { F } = fb;
  cal = idCalendrierSur(cal);
  const ref = refCal(cal);
  const propres = {};
  for (const [id, e] of Object.entries(maj)) {
    if (!idEvenementSur(id)) continue;
    if (e === null) { propres[id] = null; continue; }
    const s = evenementSur(e);
    if (s) propres[id] = s;
  }
  const args = [];
  for (const [id, e] of Object.entries(propres)) args.push(new F.FieldPath("evenements", id), e === null ? F.deleteField() : e);
  if (!args.length) return calendrierLocal();
  args.push(new F.FieldPath("majLe"), F.serverTimestamp());
  try {
    await F.updateDoc(ref, ...args);
  } catch (e) {
    if (e.code !== "not-found") throw e;
    // tout premier événement : le document n'existe pas encore
    if (cal) throw e; // calendrier supprimé entre-temps
    await F.setDoc(ref, { evenements: Object.fromEntries(Object.entries(propres).filter(([, x]) => x)), majLe: F.serverTimestamp() });
  }
  // sur l'appareil tout de suite, puis relecture
  const local = calendrierLocal(cal);
  for (const [id, e] of Object.entries(propres)) { if (e) local[id] = e; else delete local[id]; }
  ecrire(cleCal(cal), local);
  return chargerCalendrier(cal);
}

/* ---------- Images : compression dans le navigateur, médiathèque de l'admin ----------
   Pas de Firebase Storage (plan gratuit) : les images sont réduites puis gardées en data URL
   dans Firestore (medias/{id} = { data, nom, le }, lu par tous, écrit par l'admin). */
const LIM_MEDIA = 900000;
const mediasCache = new Map();

/** Réduit une image (fichier) à « cote » px de côté maximum ; renvoie une data URL WebP (JPEG si WebP impossible). */
export async function compresserImage(fichier, cote = 1600, qualite = 0.82) {
  if (!fichier || !/^image\//.test(fichier.type || "")) throw Object.assign(new Error("Pas une image"), { code: "app/image" });
  const url = URL.createObjectURL(fichier);
  try {
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = url; });
    const k = Math.min(1, cote / Math.max(img.naturalWidth, img.naturalHeight));
    const cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(img.naturalWidth * k));
    cv.height = Math.max(1, Math.round(img.naturalHeight * k));
    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
    let data = cv.toDataURL("image/webp", qualite);
    if (!data.startsWith("data:image/webp")) data = cv.toDataURL("image/jpeg", qualite);
    return data;
  } catch {
    throw Object.assign(new Error("Image illisible"), { code: "app/image" });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Admin : enregistre une image dans la médiathèque, renvoie son identifiant. */
export async function televerserMedia(fichier, { cote = 1600, nom = "" } = {}) {
  exigerComptes();
  let data = await compresserImage(fichier, cote);
  if (data.length > LIM_MEDIA) data = await compresserImage(fichier, Math.round(cote * 0.7), 0.72);
  if (data.length > LIM_MEDIA) data = await compresserImage(fichier, Math.round(cote * 0.5), 0.65);
  if (data.length > LIM_MEDIA) throw Object.assign(new Error("Image trop lourde"), { code: "app/image-lourde" });
  const { F, db } = fb;
  const ref = F.doc(F.collection(db, "medias"));
  await F.setDoc(ref, { data, nom: String(nom || fichier.name || "").slice(0, 80), le: F.serverTimestamp() });
  mediasCache.set(ref.id, Promise.resolve(data));
  return ref.id;
}
/** Admin : retire une image de la médiathèque (silencieux si déjà absente). */
export async function supprimerMedia(id) {
  if (!fb || !id) return;
  mediasCache.delete(id);
  try { localStorage.removeItem("media:" + id); } catch {}
  try { await (await cacheDonnees())?.delete(cleMedia(id)); } catch {}
  try { await fb.F.deleteDoc(fb.F.doc(fb.db, "medias", id)); } catch (e) { console.warn("Image non supprimée :", e.code || e.message); }
}
const cacheDonnees = () => ("caches" in window ? caches.open("eo-donnees") : Promise.resolve(null));
const cleMedia = (id) => new URL("./_media/" + encodeURIComponent(id), import.meta.url).href;
const mediaSur = (d) => (typeof d === "string" && /^data:image\/(webp|jpeg|png);base64,/.test(d) ? d : null);
/** Une image de la médiathèque (data URL), ou null. Gardée sur l'appareil (une image ne change jamais : nouvel identifiant à chaque envoi),
    les petites dans localStorage (affichage immédiat), les grandes dans Cache Storage « eo-donnees ». */
export function media(id) {
  if (!id || typeof id !== "string") return Promise.resolve(null);
  if (!mediasCache.has(id)) {
    mediasCache.set(id, (async () => {
      try { const l = mediaSur(localStorage.getItem("media:" + id)); if (l) return l; } catch {}
      try { const c = await cacheDonnees(), r = c && (await c.match(cleMedia(id))); if (r) return mediaSur(await r.text()); } catch {}
      await pret;
      if (!fb || horsConnexion()) { mediasCache.delete(id); return null; }
      try {
        const snap = await fb.F.getDoc(fb.F.doc(fb.db, "medias", id));
        const d = snap.exists() ? mediaSur(snap.data().data) : null;
        if (d) try { if (d.length < 150000) localStorage.setItem("media:" + id, d); else await (await cacheDonnees())?.put(cleMedia(id), new Response(d)); } catch {}
        return d;
      } catch (e) {
        console.warn("Image illisible :", e.code || e.message);
        mediasCache.delete(id);
        return null;
      }
    })());
  }
  return mediasCache.get(id);
}
/** Remplit toutes les balises <img data-media="id"> d'un bloc de page. */
// image lue dans Firestore seulement à l'approche de l'écran (300 px) : lectures et données économisées sur une longue page ou une fenêtre fermée
let ioMedias = null;
const remplirMedia = (img) => media(img.dataset.media).then((d) => { if (d) img.src = d; else img.classList.add("media-absente"); });
export function hydraterMedias(racine = document) {
  racine.querySelectorAll("img[data-media]:not([src])").forEach((img) => {
    img.setAttribute("src", "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=");
    if (!("IntersectionObserver" in window)) { remplirMedia(img); return; }
    ioMedias ||= new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { ioMedias.unobserve(e.target); remplirMedia(e.target); } }, { rootMargin: "300px" });
    ioMedias.observe(img);
  });
}

/* ---------- Contenus créés depuis l'admin (QCM, fiches et schémas) ----------
   contenus/{id} = { type: "qcm" | "fiche", titre, questions: [{ q, choix[], bonnes[], explication, image }],
   blocs: [{ t: "titre" | "texte" | "image", v, legende }], majLe }. Lu par tous, écrit par l'admin. */
export async function contenu(id) {
  await pret;
  const cle = "contenu:" + id;
  if (!fb || horsConnexion()) return lire(cle, null);
  try {
    const snap = await fb.F.getDoc(fb.F.doc(fb.db, "contenus", id));
    if (!snap.exists()) return null;
    const { majLe, ...d } = snap.data();
    ecrire(cle, d);
    return d;
  } catch (e) {
    console.warn("Contenu illisible :", e.code || e.message);
    return lire(cle, null);
  }
}
export async function enregistrerContenu(id, d) {
  exigerComptes();
  const propre = {
    type: d.type === "fiche" ? "fiche" : "qcm",
    titre: String(d.titre || "").slice(0, 80),
    questions: (d.questions || []).slice(0, 300).map((q) => ({
      q: String(q.q || "").slice(0, 1500),
      choix: (q.choix || []).slice(0, 8).map((c) => String(c || "").slice(0, 500)),
      bonnes: (q.bonnes || []).filter((k) => Number.isInteger(k) && k >= 0 && k < 8),
      explication: String(q.explication || "").slice(0, 3000),
      image: typeof q.image === "string" ? q.image.slice(0, 40) : "",
    })),
    blocs: (d.blocs || []).slice(0, 300).map((b) => ({
      t: ["titre", "texte", "image"].includes(b.t) ? b.t : "texte",
      v: String(b.v || "").slice(0, 6000),
      legende: String(b.legende || "").slice(0, 300),
    })),
  };
  await fb.F.setDoc(fb.F.doc(fb.db, "contenus", id), { ...propre, majLe: fb.F.serverTimestamp() });
  ecrire("contenu:" + id, propre);
  return propre;
}
export async function supprimerContenu(id) {
  exigerComptes();
  try { localStorage.removeItem("contenu:" + id); } catch {}
  await fb.F.deleteDoc(fb.F.doc(fb.db, "contenus", id));
}

/* ---------- Techniques T.O.G. ----------
   site/techniques : fiches et liens publics des posts, disponibles hors ligne.
   premium/tog : clés de lecture par post et vidéos complémentaires par technique.
   Les deux documents sont écrits ensemble. Seul le premier va dans localStorage. */
const LIM_MORCEAU = 1000000;
const MAX_MORCEAUX = 40;
function techniquesSures(d) {
  const o = objet(d), techniques = {};
  for (const [id, fiche] of Object.entries(objet(o.techniques))) {
    const { padletVideo, padletDuree, ...publique } = objet(fiche);
    techniques[id] = publique;
  }
  return {
    chapitres: Array.isArray(o.chapitres) ? o.chapitres.filter((c) => c && typeof c.id === "string").slice(0, 60) : [],
    techniques, videos: {},
  };
}
export function techniquesLocales() { return techniquesSures(lire("techniques", null)); }

export async function chargerTechniques(avecVideos = true) {
  await pret;
  const uid = courant?.uid;
  let d = techniquesLocales();
  if (!fb || !uid || horsConnexion()) return d;
  const { F, db } = fb;
  try {
    const snap = await F.getDoc(F.doc(db, "site", "techniques"));
    d = techniquesSures(snap.data());
    ecrire("techniques", d);
  } catch (e) { console.warn("Techniques illisibles :", e.code || e.message); }
  if (!avecVideos || !estPremium() || courant?.uid !== uid) return d;
  try {
    // Validation par les règles côté serveur, même après un changement de compte sur cet appareil.
    const snap = await F.getDocFromServer(F.doc(db, "premium", "tog"));
    if (courant?.uid !== uid || !estPremium()) return d;
    const medias = objet(snap.data()?.videos);
    return { ...d, videos: objet(medias.complements), padlet: objet(medias.padlet), initialiserPadlet: !medias.padlet };
  } catch (e) { console.warn("Vidéos T.O.G. indisponibles :", e.code || e.message); }
  return d;
}
/** Admin. Remplacer la fiche entière sans écraser les autres techniques du chapitre. */
export async function enregistrerTechniques(maj) {
  exigerComptes();
  const { F, db } = fb, lot = F.writeBatch(db);
  const ecrireChamp = (collection, doc, chemin, valeur) => {
    let donnees = valeur === null ? F.deleteField() : valeur;
    for (const cle of [...chemin].reverse()) donnees = { [cle]: donnees };
    lot.set(F.doc(db, collection, doc), { ...donnees, majLe: F.serverTimestamp() },
      { mergeFields: [new F.FieldPath(...chemin), "majLe"] });
  };
  for (const [k, v] of Object.entries(maj)) {
    const [type, id] = k.split(".");
    if (type === "videos") {
      ecrireChamp("premium", "tog", ["videos", "complements", id], v);
    } else if (type === "techniques" && v) {
      const { padletVideo, padletDuree, ...fiche } = v;
      const post = /\/wish\/([a-zA-Z0-9]+)\b/.exec(fiche.padlet || "");
      if (post && /^[a-f0-9]{32}$/.test(padletVideo)) {
        ecrireChamp("premium", "tog", ["videos", "padlet", post[1]], { video: padletVideo, duree: padletDuree || 0 });
      }
      ecrireChamp("site", "techniques", [type, id], fiche);
    } else ecrireChamp("site", "techniques", k.split("."), v);
  }
  await lot.commit();
  return chargerTechniques();
}
const cacheVideos = () => ("caches" in window && courant && estPremium() ? caches.open("eo-videos-" + courant.uid) : Promise.resolve(null));
const cleVideo = (id) => new URL("./_video/" + encodeURIComponent(id), import.meta.url).href;
const idVideoSur = (v) => v && typeof v.id === "string" && /^[A-Za-z0-9]{1,40}$/.test(v.id);
const nomMorceau = (i) => String(i).padStart(3, "0");
/** La vidéo est-elle déjà enregistrée sur cet appareil (lecture sans téléchargement) ? */
export async function videoEnCache(v) {
  if (!courant || !estPremium() || !idVideoSur(v)) return false;
  try { const c = await cacheVideos(); return !!(c && (await c.match(cleVideo(v.id)))); } catch { return false; }
}
/** Vidéo envoyée par l'admin (Blob), depuis l'appareil ou sinon Firestore. progression(0 à 1) facultatif. */
export async function lireVideo(v, progression) {
  await pret;
  if (!fb || !courant || !estPremium() || !idVideoSur(v)) return null;
  const uid = courant.uid;
  try {
    const c = await cacheVideos();
    const r = c && (await c.match(cleVideo(v.id)));
    if (r && courant?.uid === uid && estPremium()) return await r.blob();
  } catch {}
  if (courant?.uid !== uid || !estPremium()) return null;
  const { F, db } = fb;
  const n = Math.min(MAX_MORCEAUX, Math.max(1, Number(v.morceaux) || 1));
  const parts = new Array(n);
  let suivant = 0, faits = 0;
  const lireUn = async (i) => {
    const snap = await F.getDoc(F.doc(db, "videos", v.id, "morceaux", nomMorceau(i)));
    if (!snap.exists()) throw Object.assign(new Error("Morceau manquant"), { code: "app/video-incomplete" });
    parts[i] = snap.get("d").toUint8Array();
    progression?.(++faits / n);
  };
  // trois morceaux à la fois
  await Promise.all(Array.from({ length: Math.min(3, n) }, async () => { while (suivant < n) await lireUn(suivant++); }));
  if (courant?.uid !== uid || !estPremium()) return null;
  const blob = new Blob(parts, { type: v.type === "video/webm" ? "video/webm" : "video/mp4" });
  try { const c = await cacheVideos(); if (c) await c.put(cleVideo(v.id), new Response(blob, { headers: { "Content-Type": blob.type } })); } catch {}
  return blob;
}
async function effacerVideo(v) {
  if (!idVideoSur(v) || !fb) return;
  const { F, db } = fb;
  const n = Math.min(MAX_MORCEAUX, Math.max(1, Number(v.morceaux) || MAX_MORCEAUX));
  for (let i = 0; i < n; i++) await F.deleteDoc(F.doc(db, "videos", v.id, "morceaux", nomMorceau(i))).catch(() => {});
  await F.deleteDoc(F.doc(db, "videos", v.id)).catch(() => {});
  try { const c = await cacheVideos(); if (c) await c.delete(cleVideo(v.id)); } catch {}
}
/** Admin : envoie la vidéo (Blob mp4 ou webm, déjà compressée) d'une technique ; remplace la précédente. */
export async function envoyerVideo(tech, blob, { duree = 0, nom = "" } = {}, progression) {
  exigerComptes();
  const type = /^video\/webm/.test(blob.type) ? "video/webm" : "video/mp4";
  const n = Math.ceil(blob.size / LIM_MORCEAU);
  if (!n || n > MAX_MORCEAUX) throw Object.assign(new Error("Vidéo trop lourde"), { code: "app/video-lourde" });
  const { F, db } = fb;
  const ref = F.doc(F.collection(db, "videos"));
  const octets = new Uint8Array(await blob.arrayBuffer());
  for (let i = 0; i < n; i++) {
    const bout = octets.slice(i * LIM_MORCEAU, Math.min(octets.length, (i + 1) * LIM_MORCEAU));
    await F.setDoc(F.doc(db, "videos", ref.id, "morceaux", nomMorceau(i)), { d: F.Bytes.fromUint8Array(bout) });
    progression?.((i + 1) / n);
  }
  const meta = { id: ref.id, type, taille: blob.size, duree: Math.round(duree) || 0, morceaux: n };
  await F.setDoc(ref, { tech, type, taille: blob.size, duree: meta.duree, morceaux: n, nom: String(nom || "").slice(0, 80), le: F.serverTimestamp() });
  try { const c = await cacheVideos(); if (c) await c.put(cleVideo(ref.id), new Response(blob, { headers: { "Content-Type": type } })); } catch {}
  const ancienne = (await chargerTechniques()).videos[tech];
  await enregistrerTechniques({ ["videos." + tech]: meta });
  if (ancienne && ancienne.id !== meta.id) await effacerVideo(ancienne);
  return meta;
}
/** Admin : vidéo hébergée ailleurs (YouTube, Google Drive, Padlet…) : on ne garde que son adresse https. */
export async function lierVideo(tech, lien) {
  exigerComptes();
  lien = String(lien || "").trim();
  if (!/^https:\/\/[^\s"'<>]{4,500}$/.test(lien)) throw Object.assign(new Error("Lien invalide"), { code: "app/lien" });
  const ancienne = (await chargerTechniques()).videos[tech];
  await enregistrerTechniques({ ["videos." + tech]: { lien } });
  if (ancienne && ancienne.id) await effacerVideo(ancienne);
}
/** Admin : retire la vidéo (envoyée ou liée) d'une technique. */
export async function retirerVideo(tech) {
  exigerComptes();
  const ancienne = (await chargerTechniques()).videos[tech];
  await enregistrerTechniques({ ["videos." + tech]: null });
  if (ancienne && ancienne.id) await effacerVideo(ancienne);
}

/* ---------- Social : profils publics, commentaires ----------
   Réservé aux membres connectés. Les pages passent toujours par ces fonctions. */
/* ---------- Retours des membres (demande du 16/12/2026 : « un moyen sympa rapide [...] de me faire un feedback ») ----------
   retours/{id} = { uid, nom, type: bug | idee | contenu | erreur, texte (≤ 2000), page, url, app, nav, os, ecran, image?, le, statut: nouveau,
   reponse?, repLe?, vu? } : créé par le membre (statut « nouveau »), lu par son auteur et l'admin ; l'admin change statut et réponse,
   l'auteur marque la réponse comme lue (vu). Alerte e-mail à l'admin si Admin ▸ Comptes ▸ Alerte e-mail est active. */
export const TYPES_RETOUR = {
  bug: ["Un bug", "Quelque chose ne fonctionne pas", '<path d="M8 9a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0z"/><path d="M12 11v8M4 13h4M16 13h4M5 18l3-1.5M19 18l-3-1.5M5 8l3 1.5M19 8l-3 1.5M9.5 5.5 8 3.5M14.5 5.5 16 3.5"/>',
    "Ce qui se passe, ce qui était attendu, et comment le reproduire."],
  idee: ["Une amélioration", "Plus clair, plus pratique", '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
    "Ce qui pourrait être plus simple ou plus clair, et comment."],
  contenu: ["Un contenu à ajouter", "Cours, questions, fiches", '<path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2z"/><path d="M4 17a2 2 0 0 1 2-2h13"/><path d="M12 6.5v5M9.5 9h5"/>',
    "Matière, chapitre et contenu souhaité (QCM, fiche, schéma, annale…)."],
  erreur: ["Une erreur de contenu", "Réponse fausse, faute, schéma", '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4.5L17 13H5"/>',
    "Question ou passage concerné, et la correction proposée (avec la source si possible)."],
};
export const STATUTS_RETOUR = { nouveau: "Envoyé", encours: "En cours", fait: "Traité", non: "Non retenu" };
const LIM_RETOUR = 2000, LIM_IMG_RETOUR = 160000;
const ICO_RETOUR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 12a8.5 8.5 0 0 1-12.3 7.6L3.5 20.5l1-4.4A8.5 8.5 0 1 1 20.5 12z"/><path d="M12 8.5v7M8.5 12h7"/></svg>';
export const iconeRetour = () => ICO_RETOUR;
const svgRetour = (c) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${c}</svg>`;
/** Image jointe : réduite jusqu'à tenir dans le document (≤ 160 000 caractères). */
export async function imagePourRetour(fichier) {
  for (const [c, q] of [[1100, 0.78], [850, 0.7], [620, 0.62]]) { const d = await compresserImage(fichier, c, q); if (d.length <= LIM_IMG_RETOUR) return d; }
  throw Object.assign(new Error("Image trop lourde"), { code: "app/image" });
}
/** Page en cours, en clair : « Anatomie du SNC · Jeux ». */
function pageEnCours() {
  const onglet = document.querySelector('nav [aria-current="page"], nav [aria-selected="true"], [role=tablist] [aria-selected="true"]');
  const t = onglet ? String(onglet.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30) : "";
  const base = titrePage();
  return coupe(t && !base.includes(t) ? base + " · " + t : base, 120);
}
export async function envoyerRetour({ type, texte, avecPage = true, image = "", question = null }) {
  exigerComptes();
  if (!courant) throw Object.assign(new Error("Connexion requise"), { code: "app/connexion-requise" });
  if (!TYPES_RETOUR[type]) throw Object.assign(new Error("Type manquant"), { code: "app/retour" });
  texte = texteSur(texte, LIM_RETOUR - (question ? 220 : 0));
  if (!texte) throw Object.assign(new Error("Texte manquant"), { code: "app/retour" });
  if (question) texte += `\n\nQuestion : « ${coupe(question.titre, 160)} »`;
  const { F, db } = fb, a = appareil();
  const page = question ? coupe(question.page, 120) : avecPage ? pageEnCours() : "", url = question ? coupe(question.url, 200) : avecPage ? coupe(decodeURIComponent(location.pathname.replace(/^.*?\/(outils\/)?([^/]*)$/, "$1$2") || "index.html") + location.search + location.hash, 200) : "";
  const d = { uid: courant.uid, nom: coupe(courant.nom || "Membre", 40), type, texte, page, url, app: coupe(a.app, 40), nav: coupe(a.nav, 30), os: coupe(a.os, 20),
    ecran: `${innerWidth}×${innerHeight}`, statut: "nouveau", le: F.serverTimestamp() };
  if (image) d.image = image;
  await F.addDoc(F.collection(db, "retours"), d);
  // alerte e-mail de l'admin (facultative, jamais bloquante)
  (async () => {
    const snap = await F.getDoc(F.doc(db, "site", "notifications"));
    const n = snap.exists() ? snap.data() : {};
    if (!n.actif || !n.cle) return;
    await envoyerAlerte(n.cle, `Retour : ${TYPES_RETOUR[type][0].toLowerCase()} (${d.nom})`, {
      Type: TYPES_RETOUR[type][0], Message: texte, Page: page || "—", Appareil: `${a.app} · ${a.os} · ${a.nav}`, Membre: d.nom,
      Gérer: new URL("index.html#admin", import.meta.url).href + " (Admin ▸ Retours)",
    });
  })().catch(() => {});
}
const retourSur = (s) => { const d = s.data(); return { id: s.id, ...d, le: d.le?.toMillis?.() || Date.now(), repLe: d.repLe?.toMillis?.() || 0 }; };
/** Les retours du membre connecté, du plus récent au plus ancien. */
export async function mesRetours() {
  if (!fb || !courant) return [];
  const { F, db } = fb;
  const r = await F.getDocs(F.query(F.collection(db, "retours"), F.where("uid", "==", courant.uid), F.limit(100)));
  return r.docs.map(retourSur).sort((a, b) => b.le - a.le);
}
export async function marquerRetoursVus(ids) {
  if (OBS || !fb || !ids.length) return;
  await Promise.all(ids.map((id) => fb.F.updateDoc(fb.F.doc(fb.db, "retours", id), { vu: true }).catch(() => {})));
}
/** Admin : tous les retours (200 derniers) ; nombre de retours non lus. */
export async function retoursAdmin() {
  exigerComptes();
  const { F, db } = fb;
  return (await F.getDocs(F.query(F.collection(db, "retours"), F.orderBy("le", "desc"), F.limit(200)))).docs.map(retourSur);
}
export async function nbRetoursNouveaux() {
  if (!fb) return 0;
  const { F, db } = fb;
  return (await F.getCountFromServer(F.query(F.collection(db, "retours"), F.where("statut", "==", "nouveau")))).data().count;
}
/** Admin : statut et réponse ; une réponse nouvelle remet « vu » à faux (pastille chez le membre). */
export async function majRetour(id, { statut, reponse }) {
  exigerComptes();
  const { F, db } = fb, m = {};
  if (STATUTS_RETOUR[statut]) m.statut = statut;
  if (reponse !== undefined) { m.reponse = texteSur(reponse, 500); m.repLe = F.serverTimestamp(); m.vu = false; }
  await F.updateDoc(F.doc(db, "retours", id), m);
}
export async function supprimerRetour(id) {
  exigerComptes();
  await fb.F.deleteDoc(fb.F.doc(fb.db, "retours", id));
}

/** Fenêtre « Faire un retour » (toutes les pages) : type, texte, page jointe, capture d'écran ; brouillon gardé dans l'onglet. */
const CLE_BROUILLON = "retour-brouillon";
let fbDlg = null;
/** question = { titre, page, url } : retour sur une question précise (bouton « Signaler »), jointe au message. */
export function ouvrirRetour(typeInitial, question = null) {
  if (!document.body) return;
  if (!courant) { location.href = new URL("index.html#profil", import.meta.url).href; return; }
  let brouillon = {};
  if (!question) try { brouillon = JSON.parse(sessionStorage.getItem(CLE_BROUILLON) || "{}") || {}; } catch {}
  let type = TYPES_RETOUR[typeInitial] ? typeInitial : TYPES_RETOUR[brouillon.type] ? brouillon.type : "", image = "";
  const page = pageEnCours();
  fbDlg?.remove();
  const d = fbDlg = document.createElement("dialog");
  d.className = "fb-dlg";
  d.setAttribute("aria-labelledby", "fb-titre");
  d.innerHTML = `<form class="fb-corps" novalidate>
    <header class="fb-tete"><span class="fb-pastille" aria-hidden="true">${ICO_RETOUR}</span><div><h2 id="fb-titre">${question ? "Signaler une question" : "Faire un retour"}</h2></div>
      <button class="fb-x" type="button" data-fb="fermer"><span class="sr-only">Fermer</span>${svgRetour('<path d="M6 6l12 12M18 6 6 18"/>')}</button></header>
    ${question ? `<p class="fb-question"><span class="fb-leg">Question concernée</span>${echapper(question.titre)}</p>` : ""}
    <fieldset class="fb-types"${question ? " hidden" : ""}><legend class="fb-leg">Type de retour</legend>${Object.entries(TYPES_RETOUR).map(([k, [t, s, ico]]) =>
      `<label class="fb-type"><input type="radio" name="fb-type" value="${k}"${k === type ? " checked" : ""}><span class="fb-type-ico">${svgRetour(ico)}</span><span class="fb-type-t"><b>${t}</b><small>${s}</small></span></label>`).join("")}</fieldset>
    <label class="fb-champ"><span class="fb-leg">Message</span><textarea name="texte" rows="4" maxlength="${LIM_RETOUR}" placeholder="Choisir d'abord un type de retour."></textarea></label>
    <div class="fb-extras">
      ${page && !question ? `<label class="fb-ctx"><input type="checkbox" name="page" checked><span class="fb-ctx-c" aria-hidden="true">${svgRetour('<path d="m5 12.5 4.5 4.5L19 7.5"/>')}</span><span>Joindre la page : <b>${echapper(page)}</b></span></label>` : ""}
      <div class="fb-img-zone"><button class="fb-img-btn" type="button" data-fb="image">${svgRetour('<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-8 8"/>')}<span>Ajouter une capture</span></button>
        <div class="fb-img" hidden><img alt="Capture jointe"><button type="button" data-fb="sans-image"><span class="sr-only">Retirer la capture</span>${svgRetour('<path d="M6 6l12 12M18 6 6 18"/>')}</button></div></div>
    </div>
    <p class="fb-err" role="alert"></p>
    <div class="fb-pied"><small class="fb-compte" aria-live="polite"></small><button class="btn btn-primary fb-envoyer" type="submit">${svgRetour('<path d="M21 3 10 14"/><path d="M21 3l-6.5 18-4.5-7-7-4.5z"/>')}<span>Envoyer</span></button></div>
  </form>`;
  document.body.append(d);
  const f = d.querySelector("form"), ta = f.texte, err = d.querySelector(".fb-err"), compte = d.querySelector(".fb-compte"), env = d.querySelector(".fb-envoyer");
  ta.value = brouillon.texte || "";
  const maj = () => {
    if (type) ta.placeholder = question ? "Ce qui est faux ou peu clair, et la correction proposée (avec la source si possible)." : TYPES_RETOUR[type][3];
    const n = ta.value.trim().length;
    compte.textContent = n > LIM_RETOUR * 0.8 ? `${n} / ${LIM_RETOUR}` : "";
    env.disabled = !type || !n;
    if (!question) try { sessionStorage.setItem(CLE_BROUILLON, JSON.stringify({ type, texte: ta.value })); } catch {}
  };
  f.addEventListener("change", (e) => { if (e.target.name === "fb-type") { type = e.target.value; maj(); err.textContent = ""; if (!ta.value) ta.focus({ preventScroll: true }); } });
  ta.addEventListener("input", maj);
  // le clavier du téléphone ne recouvre pas la fenêtre (posée en bas de l'écran)
  const vv = window.visualViewport;
  const clavier = () => { if (!vv) return; d.style.setProperty("--fb-bas", Math.max(0, innerHeight - vv.height - vv.offsetTop) + "px"); d.style.setProperty("--fb-haut", vv.height + "px"); };
  vv?.addEventListener("resize", clavier); vv?.addEventListener("scroll", clavier); clavier();
  const fermer = () => { d.classList.add("sort"); setTimeout(() => { d.close(); d.remove(); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180); vv?.removeEventListener("resize", clavier); vv?.removeEventListener("scroll", clavier); };
  d.addEventListener("cancel", (e) => { e.preventDefault(); fermer(); });
  d.addEventListener("click", (e) => {
    if (e.target === d) return fermer(); // clic sur le fond
    const b = e.target.closest("[data-fb]"); if (!b) return;
    const a = b.dataset.fb;
    if (a === "fermer") fermer();
    else if (a === "sans-image") { image = ""; d.querySelector(".fb-img").hidden = true; d.querySelector(".fb-img-btn").hidden = false; }
    else if (a === "image") {
      const i = document.createElement("input"); i.type = "file"; i.accept = "image/*";
      i.onchange = async () => {
        const fi = i.files && i.files[0]; if (!fi) return;
        try { image = await imagePourRetour(fi); const z = d.querySelector(".fb-img"); z.querySelector("img").src = image; z.hidden = false; d.querySelector(".fb-img-btn").hidden = true; err.textContent = ""; }
        catch (x) { err.textContent = "Image illisible ou trop lourde."; }
      };
      i.click();
    }
  });
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (!type) { err.textContent = "Choisir le type de retour."; return; }
    if (!ta.value.trim()) { err.textContent = "Écrire le message."; ta.focus(); return; }
    env.disabled = true; env.classList.add("charge"); err.textContent = "";
    try {
      await envoyerRetour({ type, texte: ta.value, avecPage: !!(f.page && f.page.checked), image, question });
      if (!question) try { sessionStorage.removeItem(CLE_BROUILLON); } catch {}
      f.outerHTML = `<div class="fb-corps fb-merci" tabindex="-1"><span class="fb-ok" aria-hidden="true">${svgRetour('<circle cx="12" cy="12" r="9.5"/><path class="fb-ok-t" d="m7.5 12.5 3 3 6-6.5"/>')}</span>
        <h2>Retour envoyé</h2><p>Merci. La réponse apparaîtra dans Profil ▸ Mes retours.</p>
        <div class="fb-pied"><a class="btn" href="${new URL("index.html#profil", import.meta.url).href}">Mes retours</a><button class="btn btn-primary" type="button" data-fb="fermer">Fermer</button></div></div>`;
      d.querySelector(".fb-merci").focus();
      try { if (window.Reglages?.lire().vibrations !== false && navigator.vibrate) navigator.vibrate(30); } catch {}
    } catch (x) {
      env.disabled = false; env.classList.remove("charge");
      err.textContent = MESSAGES[x?.code] || (x?.code === "app/image" ? "Image illisible ou trop lourde." : "Envoi impossible. Vérifier la connexion, puis réessayer.");
    }
  };
  maj();
  d.showModal();
  if (question) ta.focus({ preventScroll: true });
  else if (!type) d.querySelector(".fb-type input").focus({ preventScroll: true });
}
/** Pages d'outils : bouton « Faire un retour » au bout de l'en-tête. */
/** Modules : loupe de l'en-tête et Ctrl K, vers la recherche dans tous les cours (recherche.js, page #recherche). */
function installerRecherche(entete) {
  const a = document.createElement("a"), adresse = new URL("./index.html#recherche", import.meta.url).href;
  a.className = "rch-ouvrir"; a.href = adresse; a.title = "Rechercher dans tous les cours (Ctrl K)";
  a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span class="sr-only">Rechercher dans tous les cours</span>';
  entete.append(a);
  document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") { e.preventDefault(); location.href = adresse; } });
}
/** Modules : une note personnelle sous chaque bloc de cours (outils/notes.js), une fois la page affichée. */
function installerNotes() {
  const page = location.pathname.split("/").pop(), id = page.replace(/\.html$/, "");
  if (OBS || !/^[a-z0-9-]+\.html$/.test(page) || id === "revision" || id === "contenu") return;
  setTimeout(() => chargerNotes().then((n) => n.installer(id, page)).catch((e) => console.warn("Notes :", e.message)), 0);
}
/** Page ouverte depuis la recherche : mots cherchés surlignés (outils/surligner.js), une seule fois. */
function surlignerRecherche() {
  try {
    const s = JSON.parse(sessionStorage.getItem("surligner") || "null");
    if (!s) return;
    sessionStorage.removeItem("surligner");
    if (Date.now() - s.le < 60000) import("./outils/surligner.js?v=1b3012ba").then((m) => m.surligner(s.m)).catch(() => {});
  } catch {}
}
if (typeof document !== "undefined" && /\/outils\//.test(location.pathname)) { if (document.readyState === "loading") addEventListener("DOMContentLoaded", surlignerRecherche); else surlignerRecherche(); }
function installerBoutonRetour() {
  if (document.documentElement.hasAttribute("data-porte") || document.querySelector(".fb-ouvrir")) return;
  const h = document.querySelector("header.top, header.rv-tete");
  if (!h) return;
  const b = document.createElement("button");
  b.type = "button"; b.className = "fb-ouvrir";
  b.innerHTML = ICO_RETOUR + '<span class="sr-only">Faire un retour</span>';
  b.title = "Faire un retour";
  b.onclick = () => ouvrirRetour();
  if (h.matches(".top")) installerRecherche(h);
  h.append(b);
  installerImpression();
  installerNotes();
}

/** Modules : bouton « Imprimer » de l'en-tête (ordinateur ; ni appli Android, ni crâne 3D). Chapitre des fiches en entier, volets dépliés : styles d'impression de style.css. */
function installerImpression() {
  const b = document.querySelector("header.top .fb-ouvrir");
  if (!b || document.querySelector(".imp-ouvrir") || typeof window.print !== "function" || appliAndroid() || /cranien/.test(location.pathname)) return;
  const i = document.createElement("button");
  i.type = "button"; i.className = "imp-ouvrir"; i.title = "Imprimer ou enregistrer en PDF";
  i.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/></svg><span class="sr-only">Imprimer ou enregistrer en PDF</span>';
  i.onclick = () => window.print();
  b.before(i);
}

/** Modules : la marque du site en tête de la barre latérale (ordinateur), lien vers l'accueil ; masquée au téléphone (styles des modules, .mt-marque). */
function installerMarque() {
  const nav = document.querySelector("nav.mtabs");
  if (!nav || nav.querySelector(".mt-marque")) return;
  const d = document.createElement("div"), a = document.createElement("a"), img = new Image(34, 34);
  d.className = "mt-marque"; // dernier enfant : les règles :nth-child des onglets ne changent pas
  a.href = new URL("./index.html#accueil", import.meta.url).href;
  img.src = new URL("./icones/eop.svg", import.meta.url).href;
  img.alt = "EOP";
  a.innerHTML = '<b>ourLesNuls</b><span class="sr-only">, accueil</span>';
  a.prepend(img);
  d.append(a);
  nav.append(d);
}
if (/\/outils\//.test(location.pathname)) installerMarque();

const LIM_COMMENTAIRE = 500;
const texteSur = (t, max) => String(t || "").replace(/\s+$/g, "").replace(/^\s+/g, "").slice(0, max);
const profilsCache = new Map();
const profilSur = (uid, d) => ({ uid, nom: (d && typeof d.nom === "string" && d.nom) || "Membre", photo: photoSure(d?.photo), image: imageSure(d?.image), avatar: avatarSur(d?.avatar) });

/** Profils publics de quelques membres : { uid: { uid, nom, photo, avatar } } (mis en cache). */
export async function profils(uids) {
  await pret;
  const res = {};
  const manquants = [...new Set(uids)].filter((u) => u && !profilsCache.has(u));
  if (fb && courant && manquants.length) {
    const { F, db } = fb;
    await Promise.all(manquants.map(async (u) => {
      try { const s = await F.getDoc(F.doc(db, "profils", u)); profilsCache.set(u, profilSur(u, s.exists() ? s.data() : null)); }
      catch { profilsCache.set(u, profilSur(u, null)); }
    }));
  }
  for (const u of uids) res[u] = profilsCache.get(u) || profilSur(u, null);
  return res;
}
/* Commentaires d'un outil : commentaires/{outil}/liste/{id} = { de, nom, photo, avatar, texte, le } */
const listeCommentaires = (outil) => fb.F.collection(fb.db, "commentaires", outil, "liste");
/** Suit les commentaires d'un outil en direct. cb(liste du plus ancien au plus récent). Renvoie la fonction d'arrêt. */
export function ecouterCommentaires(outil, cb, surErreur) {
  if (horsConnexion()) { surErreur?.({ code: "app/hors-connexion", message: "Connexion internet nécessaire pour lire les commentaires." }); return () => {}; }
  if (!fb || !courant) return () => {};
  const { F } = fb;
  return F.onSnapshot(F.query(listeCommentaires(outil), F.orderBy("le", "asc"), F.limit(300)),
    (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data(), le: d.data().le?.toMillis?.() || Date.now() }))),
    (e) => surErreur?.(e));
}
export async function ajouterCommentaire(outil, texte) {
  exigerComptes();
  if (!courant) throw Object.assign(new Error("Connexion requise"), { code: "app/connexion-requise" });
  texte = texteSur(texte, LIM_COMMENTAIRE);
  if (!texte) return;
  const { F } = fb;
  await F.addDoc(listeCommentaires(outil), {
    de: courant.uid, nom: courant.nom, photo: courant.photo || null, avatar: courant.avatar || null, texte, le: F.serverTimestamp(),
  });
  oublierNbCom(outil);
}
/** Aime (ou n'aime plus) un commentaire : commentaires/{outil}/liste/{id}.aimes = { <uid>: true }. */
export async function aimerCommentaire(outil, id, aime) {
  exigerComptes();
  if (!courant) throw Object.assign(new Error("Connexion requise"), { code: "app/connexion-requise" });
  const { F, db } = fb;
  await F.updateDoc(F.doc(db, "commentaires", outil, "liste", id), new F.FieldPath("aimes", courant.uid), aime ? true : F.deleteField());
}
/** L'auteur ou l'admin. */
export async function supprimerCommentaire(outil, id) {
  exigerComptes();
  await fb.F.deleteDoc(fb.F.doc(fb.db, "commentaires", outil, "liste", id));
  oublierNbCom(outil);
}
/** Nombre de commentaires par outil : { id: n } (0 si illisible). Gardé 10 min dans l'onglet (sessionStorage « nb-com ») :
    un comptage coûte environ 3 lectures Firestore (règles comprises), à chaque liste d'outils affichée sinon (quota gratuit : 50 000/jour). */
const CLE_NB_COM = "nb-com", DUREE_NB_COM = 10 * 60000;
const lireNbCom = () => { try { const c = JSON.parse(sessionStorage.getItem(CLE_NB_COM)); return c && typeof c === "object" ? c : {}; } catch { return {}; } };
const ecrireNbCom = (c) => { try { sessionStorage.setItem(CLE_NB_COM, JSON.stringify(c)); } catch {} };
function oublierNbCom(outil) { const c = lireNbCom(); delete c[outil]; ecrireNbCom(c); }
export async function nbCommentaires(ids) {
  await pret;
  const res = {};
  if (!fb || !courant) return res;
  const { F } = fb, cache = lireNbCom(), maintenant = Date.now();
  await Promise.all(ids.map(async (id) => {
    const c = cache[id];
    if (c && maintenant - c.t < DUREE_NB_COM) { res[id] = c.n; return; }
    try { res[id] = (await F.getCountFromServer(listeCommentaires(id))).data().count; cache[id] = { n: res[id], t: maintenant }; } catch { res[id] = 0; }
  }));
  ecrireNbCom(cache);
  return res;
}

/* ---------- Messages d'erreur ---------- */
const MESSAGES = {
  "auth/invalid-credential": "E-mail ou mot de passe incorrect.",
  "auth/wrong-password": "Mot de passe incorrect.",
  "auth/user-not-found": "E-mail ou mot de passe incorrect.",
  "auth/invalid-email": "Adresse e-mail invalide.",
  "auth/missing-email": "Saisissez votre adresse e-mail.",
  "auth/missing-password": "Saisissez votre mot de passe.",
  "auth/email-already-in-use": "Un compte existe déjà avec cette adresse : connectez-vous.",
  "auth/weak-password": "Mot de passe trop court (6 caractères minimum).",
  "auth/too-many-requests": "Trop de tentatives. Réessayez dans quelques minutes.",
  "auth/network-request-failed": "Connexion internet indisponible.",
  "auth/popup-blocked": "Fenêtre bloquée par le navigateur : autorisez les fenêtres pop-up ou utilisez votre adresse e-mail.",
  "auth/operation-not-supported-in-this-environment": "Connexion Google impossible ici : ouvrez le site dans Chrome ou Safari, ou utilisez votre adresse e-mail.",
  "auth/web-storage-unsupported": "Connexion Google impossible ici : ouvrez le site dans Chrome ou Safari, ou utilisez votre adresse e-mail.",
  "auth/unauthorized-domain": "Ce site n'est pas encore autorisé dans Firebase (domaine à ajouter).",
  "auth/operation-not-allowed": "Ce mode de connexion n'est pas encore activé dans Firebase.",
  "auth/requires-recent-login": "Pour votre sécurité, reconnectez-vous puis réessayez.",
  "auth/user-mismatch": "Ce compte Google n'est pas celui qui est connecté au site.",
  "permission-denied": "Action refusée par les règles de sécurité (les dernières règles Firestore sont-elles publiées ?).",
  "app/email-requis": "Saisissez votre adresse e-mail, puis choisissez « Mot de passe oublié ? ».",
  "app/mdp-maintenance": "Choisissez un mot de passe pour activer la maintenance.",
  "app/nom-requis": "Indiquez un prénom ou un pseudo.",
  "app/cle": "Clé d'accès invalide : la copier telle quelle depuis Web3Forms.",
  "app/alerte": "Envoi refusé par Web3Forms : vérifier la clé d'accès et l'adresse confirmée.",
  "app/comptes-indisponibles": "Les comptes ne sont pas disponibles pour le moment.",
  "app/hors-connexion": "Connexion internet nécessaire pour cette action.",
  "unavailable": "Connexion internet indisponible.",
  "app/image": "Ce fichier n'est pas une image lisible (JPEG, PNG ou WebP).",
  "app/image-lourde": "Image trop lourde, même réduite. Choisissez une image plus petite.",
  "app/connexion-requise": "Connectez-vous (onglet Profil) pour commenter.",
  "app/video-lourde": "Vidéo trop lourde, même compressée : raccourcissez-la (2 minutes au plus conseillées).",
  "app/video-longue": "Vidéo trop longue (5 minutes au plus) : raccourcissez-la avant de l'envoyer.",
  "app/video-illisible": "Ce fichier n'est pas une vidéo lisible par ce navigateur (essayez un MP4).",
  "app/video-navigateur": "Ce navigateur ne sait pas compresser les vidéos : utilisez Chrome, Edge ou Firefox sur ordinateur.",
  "app/video-incomplete": "Vidéo incomplète : elle doit être renvoyée par l'admin.",
  "app/lien": "Adresse invalide : collez un lien complet commençant par https://",
  "auth/admin-restricted-operation": "Création de compte refusée par Firebase (vérifiez que la connexion par e-mail est activée).",
};
export function messageErreur(e) {
  if (!e) return "";
  const code = e.code || "";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return "";
  return MESSAGES[code] || `Erreur inattendue (${code || e.message || "inconnue"}).`;
}

/* ---------- Nouvelle version du site ----------
   L'appli installée reste ouverte en arrière-plan : en y revenant (et toutes les 10 min), l'empreinte de la page (ETag) est
   redemandée au serveur. Si elle a changé : l'accueil se recharge seul (sauf fenêtre ouverte) ; une page d'outil affiche
   « Mettre à jour » pour ne pas interrompre une série en cours. */
let empreinteSite = null, verifVersion = 0;
async function empreintePage() {
  try {
    const arret = new AbortController(), minuteur = setTimeout(() => arret.abort(), 6000); // réseau muet (train, sous-sol) = réseau absent
    const r = await fetch(location.pathname + location.search, { method: "HEAD", cache: "no-store", signal: arret.signal }).finally(() => clearTimeout(minuteur));
    return r.ok ? r.headers.get("etag") || r.headers.get("last-modified") : null;
  } catch { return undefined; } // réseau absent
}
function proposerMiseAJour() {
  if (document.getElementById("maj-version")) return;
  const b = document.createElement("div");
  b.id = "maj-version";
  b.className = "maj-version";
  b.setAttribute("role", "status");
  b.innerHTML = `<span>Nouvelle version du site disponible.</span><button class="btn btn-sm btn-primary" type="button">Mettre à jour</button>`;
  b.querySelector("button").onclick = () => location.reload();
  document.body.append(b);
}
/* ---------- Réseau absent, réseau revenu ----------
   Signal discret : une icône dans l'en-tête (une ligne dans la barre latérale sur ordinateur) tant que le réseau manque, et un mot
   en bas de l'écran quand il se coupe ou revient. Au retour : compte vérifié, progression envoyée. */
const ICO_COUPE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.6 5.6A6.5 6.5 0 0 1 18 10a4.5 4.5 0 0 1 2.6 7.6"/><path d="M5.8 9.3A5 5 0 0 0 7.5 19H17"/><path d="m3.5 3.5 17 17"/></svg>';
let finMot = 0;
/** action : [libellé, fonction], bouton facultatif à droite du message. */
function direReseau(texte, ms = 4500, action = null) {
  let m = document.getElementById("reseau-mot");
  if (!m) { m = Object.assign(document.createElement("div"), { id: "reseau-mot", className: "reseau-mot" }); m.setAttribute("role", "status"); document.body.append(m); }
  m.innerHTML = (reseauCoupe ? ICO_COUPE : "") + "<span></span>";
  m.lastChild.textContent = texte;
  if (action) { const b = document.createElement("button"); b.type = "button"; b.textContent = action[0]; b.onclick = () => { m.remove(); action[1](); }; m.append(b); }
  clearTimeout(finMot);
  finMot = setTimeout(() => m.remove(), ms);
}
const MOT_COUPE = "Hors connexion. La progression sera envoyée au retour du réseau.";
/* Compte qui refuse un enregistrement (règles, limite, quota), à ne pas confondre avec une coupure : la progression reste sur l'appareil et la personne
   le sait, une fois par visite, puis dans son profil (envoiRefuse) jusqu'au prochain enregistrement réussi. */
const PASSAGER = /unavailable|deadline-exceeded|cancelled|aborted|network|unauthenticated|hors-connexion/;
export const envoiRefuse = () => { const x = lire("envoi-refuse", null); return x && x.code ? x : null; };
const envoiReussi = () => { try { localStorage.removeItem("envoi-refuse"); } catch {} };
/** Signalement d'un enregistrement refusé : retour « bug » déjà rédigé. */
export function signalerRefus() {
  const x = envoiRefuse();
  try { sessionStorage.setItem(CLE_BROUILLON, JSON.stringify({ type: "bug", texte: `Progression non enregistrée sur le compte${x ? ` (${x.code})` : ""}.` })); } catch {}
  ouvrirRetour("bug");
}
function echecEnvoi(quoi, e) {
  console.warn(quoi + " :", (e && (e.code || e.message)) || e);
  const code = String((e && e.code) || "");
  if (!code || PASSAGER.test(code) || OBS || reseauCoupe) return;
  ecrire("envoi-refuse", { code, le: Date.now() });
  try { if (sessionStorage.getItem("envoi-dit")) return; sessionStorage.setItem("envoi-dit", "1"); } catch {}
  direReseau("Progression gardée sur cet appareil : le compte n'a pas pu l'enregistrer.", 12000, ["Signaler", signalerRefus]);
}
/** Le mot « Hors connexion » a déjà été dit pour cette coupure (dans cet onglet) ; le premier appel le note. */
function motDit() { try { const d = sessionStorage.getItem("reseau-dit") === "1"; sessionStorage.setItem("reseau-dit", "1"); return d; } catch { return false; } }
function signalReseau() {
  const hote = document.querySelector("header.topbar, header.top, header.rv-tete"), cote = document.querySelector("nav.tabbar .tab-profil");
  document.querySelectorAll(".reseau-puce").forEach((x) => x.remove());
  if (!reseauCoupe) return;
  const puce = (classe, texte) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "reseau-puce " + classe; b.title = "Hors connexion";
    b.innerHTML = ICO_COUPE + `<span class="${texte ? "tab-label" : "sr-only"}">Hors connexion</span>`;
    b.onclick = () => direReseau(MOT_COUPE, 6000);
    return b;
  };
  if (hote) hote.insertBefore(puce("icone", false), hote.querySelector(".topbar-retour, .fb-ouvrir"));
  if (cote) cote.before(puce("tab tab-ordi", true));
}
function majReseau(coupe) {
  if (coupe === reseauCoupe) return;
  reseauCoupe = coupe;
  signalReseau();
  if (!coupe) { try { sessionStorage.removeItem("reseau-dit"); } catch {} direReseau("Connexion rétablie.", 2500); }
  else if (!motDit()) direReseau(MOT_COUPE);
  window.dispatchEvent(new CustomEvent("reseau", { detail: !coupe }));
  if (!coupe) reprendreSession();
}
/** Demande légère au site : dit si le réseau répond, et donne l'empreinte de la page en ligne. */
async function sonderReseau() {
  const e = await empreintePage();
  majReseau(e === undefined);
  return e;
}
if (typeof document !== "undefined" && location.protocol !== "file:") {
  addEventListener("offline", () => majReseau(true));
  addEventListener("online", sonderReseau);
  setInterval(() => { if (reseauCoupe && document.visibilityState === "visible") sonderReseau(); }, 20000);
  // page ouverte hors connexion : l'icône toujours, le mot une seule fois par coupure
  if (reseauCoupe) Promise.resolve().then(() => { signalReseau(); if (!motDit()) direReseau(MOT_COUPE); });
  // vidéos de l'école (lecteur de Padlet, jamais recopiées) : sans réseau, une phrase à la place de la vignette cassée, et pas de lecteur vide
  addEventListener("error", (e) => { const i = e.target; if (i && i.tagName === "IMG" && /^https:\/\/videodelivery\.net\//.test(i.src)) { i.hidden = true; i.parentElement.classList.add("video-coupee"); } }, true);
  addEventListener("click", (e) => { if (reseauCoupe && e.target.closest && e.target.closest(".pvid-affiche, .cr-affiche")) { e.preventDefault(); e.stopImmediatePropagation(); direReseau("Connexion internet nécessaire pour les vidéos de l'école."); } }, true);
}

/* ---------- Site gardé hors connexion (hors-ligne.js, sw.js) ----------
   Fichiers du site : téléchargés par le service worker. Ici, ce que l'admin publie : catalogue, calendrier, techniques, contenus créés
   dans l'admin et leurs images (une fois par jour, ou quand le site vient d'être mis à jour). */
async function garderSite() {
  try {
    const h = await import("./hors-ligne.js?v=c9798210");
    await h.entretenir((m) => {
      if (m.premiere && !document.getElementById("hl-etat")) direReseau("Site disponible hors connexion.", 4000);
      if (m.nouveaux || Date.now() - lire("hors-ligne-donnees", 0) > 864e5) garderDonnees().catch(() => {});
    });
  } catch (e) { console.warn("Copie hors connexion impossible :", e.message); }
}
export async function garderDonnees() {
  await pret;
  if (!fb || !courant || refus || OBS || horsConnexion()) return;
  await Promise.all([chargerCatalogue(), chargerCalendrier(), chargerTechniques(false)]);
  const c = catalogueLocal() || {}, images = new Set([...(c.annees || []), ...(c.matieres || [])].map((x) => x.image));
  for (const [id, cats] of Object.entries(objet(c.images))) for (const m of Object.values(objet(cats))) if (!objet(objet(c.outils)[id]).supprime) images.add(m);
  for (const [id, o] of Object.entries(objet(c.outils))) {
    if (!o || !o.perso || o.type === "tog" || o.supprime || (await verrousFermes(c, id)).length) continue;
    const d = await contenu(id);
    for (const q of (d && d.questions) || []) images.add(q.image);
    for (const b of (d && d.blocs) || []) if (b.t === "image") images.add(b.v);
  }
  for (const m of images) if (m) await media(m);
  ecrire("hors-ligne-donnees", Date.now());
}

/* nouvelle version du site : l'accueil se recharge seul ; une page d'outil aussi au retour dans l'appli (demande du 08/12/2026 :
   « force la maj sur les autres comptes »), sauf saisie en cours ou fenêtre ouverte : le bandeau « Mettre à jour » s'affiche alors */
const saisieEnCours = () => !!document.querySelector("dialog[open]") || [...document.querySelectorAll("textarea, input[type=text], input:not([type])")].some((x) => x.value.trim());
async function verifierVersion(retour) {
  if (reseauCoupe && !retour && verifVersion) return; // sonderReseau s'en charge toutes les 20 s
  if (!retour && Date.now() - verifVersion < 30000) return;
  verifVersion = Date.now();
  const e = await sonderReseau();
  if (!e) return;
  if (empreinteSite === null) { empreinteSite = e; return; }
  if (e !== empreinteSite) nouvelleVersion(retour);
}
function nouvelleVersion(retour) {
  if ((document.documentElement.hasAttribute("data-porte") || retour) && !saisieEnCours()) location.reload();
  else proposerMiseAJour();
}
// page affichée d'après la copie de l'appareil (réseau lent), alors qu'une version plus récente vient d'arriver (sw.js)
if (typeof navigator !== "undefined" && "serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", (e) => { if (e.data && e.data.pagePerimee) nouvelleVersion(false); });
/* Présence : « vuLe » rafraîchi toutes les 3 min tant que la page est visible (Admin ▸ Aperçu : membres en ligne = vus il y a moins de 5 min). */
/* « ou » = page ou outil en cours (titre de la page sans le nom du site, 80 caractères), lu par l'admin dans la liste « En ligne maintenant » ;
   renvoyé aussitôt (20 s au plus tôt) quand la personne change de page. */
let dernierSignal = 0, dernierOu = "";
const ouEnCours = () => String(document.title || "").replace(/\s*·\s*EOPour les nuls\s*$/i, "").replace(/^EOPour les nuls$/i, "Accueil").trim().slice(0, 80);
async function signalPresence() {
  if (!fb || !courant || OBS || document.visibilityState !== "visible") return;
  const page = ouEnCours(), ou = (derniereQ && Date.now() - derniereQAt < 600000 && derniereQ.startsWith(page.slice(0, 28) + " ›") ? derniereQ : page).slice(0, 80), depuis = Date.now() - dernierSignal;
  if (depuis < (ou !== dernierOu ? 20000 : 150000)) return;
  dernierSignal = Date.now(); dernierOu = ou;
  try { await fb.F.setDoc(fb.F.doc(fb.db, "users", courant.uid), { vuLe: fb.F.serverTimestamp(), ou }, { merge: true }); } catch {}
}
if (typeof document !== "undefined" && location.protocol !== "file:") {
  setInterval(signalPresence, 180000);
  addEventListener("hashchange", () => setTimeout(signalPresence, 800));
  document.addEventListener("visibilitychange", signalPresence);
  setTimeout(signalPresence, 20000);
  verifierVersion();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") verifierVersion(true); });
  addEventListener("pageshow", (e) => { if (e.persisted) verifierVersion(); });
  setInterval(() => { if (document.visibilityState === "visible") verifierVersion(); }, 10 * 60000);
}
