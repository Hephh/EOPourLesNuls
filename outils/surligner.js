/* Mots cherchés, surlignés dans la page ouverte depuis la recherche (recherche.js les confie à sessionStorage « surligner », compte.js les lit une fois).
   API « CSS Custom Highlight » : rien n'est ajouté à la page ; un navigateur qui ne la connaît pas affiche simplement le passage sans surlignage. Couleur : ::highlight(recherche) dans style.css. */
import { reperer } from "./trouver.js?v=c471aff7";

const MAX = 400, HORS = "[hidden], nav, header, script, style, svg, dialog, button";
/** mots : racines rendues par chercher(). Effacé dès que la personne change d'onglet ou de chapitre. */
export function surligner(mots) {
  if (!Array.isArray(mots) || !mots.length || typeof Highlight !== "function" || !window.CSS || !CSS.highlights) return;
  const h = new Highlight();
  CSS.highlights.set("recherche", h);
  let places = [], minuteur = 0;
  const chercher = () => {
    h.clear();
    places = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n && places.length < MAX; n = w.nextNode()) {
      if (n.data.trim().length < 2 || n.parentElement.closest(HORS)) continue;
      for (const [d, f] of reperer(n.data, mots)) { const r = new Range(); r.setStart(n, d); r.setEnd(n, f); places.push(r); h.add(r); }
    }
  };
  /** Bloc visé par l'adresse (fiche, annale, technique, chapitre du résumé), ou null si elle ouvre une page entière (frise). */
  const cible = () => { const d = decodeURIComponent(location.hash.slice(1)).split("/").pop(); return ["", "bl-", "b-", "cas-", "rs-"].map((x) => document.getElementById(x + d)).find(Boolean) || document.querySelector(".cr-fiche"); };
  /** Passage long : le premier mot trouvé est ramené à l'écran ; jamais un mot d'un autre bloc que celui qui est ouvert (réponse d'annale masquée, par exemple). */
  const montrer = () => {
    const bloc = cible(), bas = innerHeight - 90, hauts = places.filter((r) => !bloc || bloc.contains(r.startContainer)).map((r) => r.getBoundingClientRect()).filter((b) => b.width > 0);
    if (!hauts.length || hauts.some((b) => b.top > 60 && b.bottom < bas)) return;
    const b = hauts.find((x) => x.top >= bas - 40);
    if (b) scrollBy({ top: b.top - innerHeight * 0.4, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  // les modules redessinent leur page quand le compte répond : les places sont alors recalculées, et le passage ramené à l'écran si la personne n'a encore rien touché
  let libre = true;
  const debut = Date.now(), GESTES = ["wheel", "touchstart", "pointerdown", "keydown"], toucher = () => { libre = false; }, guider = () => { if (libre && Date.now() - debut < 6000) montrer(); };
  for (const g of GESTES) addEventListener(g, toucher, { once: true, passive: true });
  const obs = new MutationObserver(() => { clearTimeout(minuteur); minuteur = setTimeout(() => { chercher(); setTimeout(guider, 200); }, 120); });
  const finir = () => { obs.disconnect(); clearTimeout(minuteur); CSS.highlights.delete("recherche"); removeEventListener("hashchange", finir); libre = false; };
  chercher();
  obs.observe(document.body, { childList: true, subtree: true });
  setTimeout(guider, 700);
  addEventListener("hashchange", finir);
}
