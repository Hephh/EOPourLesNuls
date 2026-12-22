/* =====================================================================
   Site hors connexion, côté page (demande du 22/12/2026 : « que les données du site soient accessibles même hors ligne pour les
   gens avec APK »). Le téléchargement se fait dans sw.js : il continue quand on change de page et reprend s'il est interrompu.
   - Automatique dans l'appli Android et l'appli installée ; ailleurs, sur demande (Réglages ▸ Hors connexion).
     Réglage de l'appareil « horsLigne » : null = automatique, true = gardé, false = non.
   - Vérifié à chaque ouverture, au plus toutes les 10 min : seuls les fichiers modifiés sont repris.
   - Économie de données activée sur le téléphone : rien sans demande.
   ===================================================================== */
const LISTE_ETAT = new URL("./_hors-ligne", import.meta.url).href, VU = "hors-ligne-vu", CACHE = "eopourlesnuls-v1";
const reglages = () => (window.Reglages ? window.Reglages.lire() : {});
export const possible = () => typeof navigator !== "undefined" && "serviceWorker" in navigator && "caches" in window && location.protocol !== "file:";
const android = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
export const automatique = () => android() || matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
export const actif = () => { const v = reglages().horsLigne; return v === true || (v !== false && automatique()); };
const economie = () => !!(navigator.connection && navigator.connection.saveData);

/* phase : "" (rien en cours) | "telechargement" | "erreur" ; pret = copie entière sur l'appareil ; taille en octets ; le, vu = dates (ms) */
let etat = { phase: "", pret: false, taille: 0, le: 0, vu: 0, octets: 0, total: 0, message: "" };
const abonnes = new Set();
export const lireEtat = () => ({ ...etat, actif: actif(), economie: economie() });
export function suivre(cb) { abonnes.add(cb); return () => abonnes.delete(cb); }
const changer = (x) => { etat = { ...etat, ...x }; for (const cb of abonnes) { try { cb(lireEtat()); } catch (e) { console.error(e); } } };

/** État enregistré par le service worker. */
export async function relireEtat() {
  if (!possible()) return lireEtat();
  try {
    const r = await (await caches.open(CACHE)).match(LISTE_ETAT), d = r ? await r.json() : null;
    changer({ pret: !!(d && d.v), taille: (d && d.taille) || 0, le: (d && d.le) || 0, vu: Number(localStorage.getItem(VU)) || 0 });
  } catch {}
  return lireEtat();
}

let branche = false, enAttente = false, quandPret = null, echecs = 0, minuteur = 0;
function brancher() {
  if (branche) return;
  branche = true;
  navigator.serviceWorker.addEventListener("message", (e) => {
    const m = e.data && e.data.horsLigne;
    if (!m) return;
    if (m.phase === "telechargement") changer({ phase: "telechargement", octets: m.octets, total: m.total, message: "" });
    else if (m.phase === "erreur") {
      changer({ phase: "erreur", message: m.message });
      clearTimeout(minuteur);
      if (actif() && echecs < 5) minuteur = setTimeout(() => telecharger(false), 30000 * ++echecs);   // réseau perdu en route : repris tout seul
    }
    else if (m.phase === "efface") changer({ phase: "", pret: false, taille: 0, le: 0, octets: 0, total: 0 });
    else if (m.phase === "pret") {
      enAttente = false; echecs = 0; clearTimeout(minuteur);
      const vu = Date.now();
      try { localStorage.setItem(VU, String(vu)); } catch {}
      changer({ phase: "", pret: true, taille: m.taille, vu, ...(m.nouveaux ? { le: vu } : {}), message: "" });
      if (m.premiere) { try { navigator.storage?.persist?.(); } catch {} }
      if (quandPret) quandPret(m);
    }
  });
  navigator.serviceWorker.startMessages?.();
  addEventListener("reseau", (e) => { if (e.detail && etat.phase === "erreur") telecharger(false); });
  // service worker tout juste remplacé par sa nouvelle version : la demande est renvoyée au nouveau
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (enAttente) envoyer("telecharger"); });
}
async function envoyer(quoi) {
  brancher();
  const reg = await navigator.serviceWorker.ready, sw = reg.active || navigator.serviceWorker.controller;
  if (sw) sw.postMessage({ horsLigne: quoi });
}

/** Télécharge ce qui manque ou a changé. force : demandé par la personne (même avec l'économie de données, même vérifié à l'instant). */
export async function telecharger(force) {
  if (!possible() || (!force && !actif())) return;
  if (navigator.onLine === false) { if (force) changer({ phase: "erreur", message: "Connexion internet nécessaire pour télécharger." }); return; }
  if (!force && economie()) return;
  if (!force && etat.pret && Date.now() - (Number(localStorage.getItem(VU)) || 0) < 600000) return;
  enAttente = true;
  if (force) changer({ phase: "telechargement", octets: 0, total: 0, message: "" });
  await envoyer("telecharger");
}
export async function effacer() { if (possible()) await envoyer("effacer"); }

/** Au chargement d'une page : état relu, puis vérification quand la page a fini de s'afficher. fini(m) : copie complète et à jour. */
export async function entretenir(fini) {
  if (!possible()) return;
  quandPret = fini || null;
  await relireEtat();
  if (!actif()) return;
  await new Promise((ok) => setTimeout(ok, 2500));   // la page d'abord
  await telecharger(false);
}
