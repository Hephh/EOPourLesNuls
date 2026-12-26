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
  /** Passage long : le premier mot trouvé sous le titre est ramené à l'écran. */
  const montrer = () => {
    const hauts = places.map((r) => r.getBoundingClientRect()).filter((b) => b.width > 0), bas = innerHeight - 90;
    if (!hauts.length || hauts.some((b) => b.top > 60 && b.bottom < bas)) return;
    const b = hauts.find((x) => x.top >= bas - 40 && x.top < innerHeight * 3);
    if (b) scrollBy({ top: b.top - innerHeight * 0.4, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  // les modules redessinent leur page quand le compte répond : les places sont alors recalculées
  const obs = new MutationObserver(() => { clearTimeout(minuteur); minuteur = setTimeout(chercher, 120); });
  const finir = () => { obs.disconnect(); clearTimeout(minuteur); CSS.highlights.delete("recherche"); removeEventListener("hashchange", finir); };
  chercher();
  obs.observe(document.body, { childList: true, subtree: true });
  setTimeout(montrer, 700);
  addEventListener("hashchange", finir);
}
