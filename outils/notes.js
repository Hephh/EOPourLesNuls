/* Notes personnelles : affichage et saisie sous les blocs de cours de tous les modules et sous les questions corrigées.
   Chargé par compte.js (chargerNotes), qui garde et synchronise les textes : ce fichier ne l'importe pas, il reçoit ses fonctions { noteDe, ecrireNote, max }.
   Enregistrement pendant la saisie (1 s après la dernière touche, à la sortie du champ, à la fermeture de la page) : rien à valider, rien à perdre. */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 13.5V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6"/><path d="M8.5 8.5h7M8.5 12h4M19.5 16.5v5M17 19h5"/></svg>';
const jour = (ms) => { const d = new Date(ms); return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) }); };
/** Intitulé d'un bloc : texte de son titre, sans les étiquettes qui l'accompagnent. */
const intitule = (e) => { const h = e.querySelector("h2, h3, h4, .acc-t > :first-child, .tech-titres b"), t = h && ([...h.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(" ").trim() || h.textContent); return (t || "").replace(/\s+/g, " ").trim().slice(0, 120); };

/* Blocs qui reçoivent une note : [sélecteur, identifiant(bloc), adresse(identifiant, hash découpé), endroit(bloc)]. Identifiants = ceux de la progression, jamais changés. */
const FIN = (e) => e;
const PLACES = [
  [".lect-corps > article.dbloc[id^='bl-']", (e) => e.id.slice(3), (id, h) => `#fiches/${h[1] || ""}/${id}`, FIN], // fiches lues bloc par bloc
  ["article.dbloc[id]:not([id^='bl-'])", (e) => e.id, (id) => "#" + id, FIN], // duodénum, estomac
  ["article.bloc[id^='b-']", (e) => e.id.slice(2), (id) => "#fiche/" + id, FIN], // M.E.
  ["article.tech.ouverte[id^='t-']", (e) => e.id.slice(2), (id) => location.search + "#t-" + id, (e) => e.querySelector(".tech-corps")], // T.O.G.
  ["details.acc-i[id^='rs-']", (e) => e.id, (id) => "#resume/" + id.slice(3), (e) => e.querySelector(".acc-c")], // biophysique
  ["article.cr-fiche", () => "technique-" + (location.hash.split("/")[1] || "").replace(/\D/g, ""), (id) => "#techniques/" + id.slice(10), FIN], // ostéopathie crânienne : technique, puis théorie
  [".cr-chap > section.dbloc", (e, h) => `theorie-${h[1]}-${[...e.parentElement.querySelectorAll(":scope > section.dbloc")].indexOf(e) + 1}`, (id) => "#theorie/" + id.slice(8).replace(/-(\d+)$/, "/$1"), FIN],
];

export function creer({ noteDe, ecrireNote, max }) {
  let enCours = null, n = 0; // { cle, infos, champ, etat, minuteur, zone, fin }
  /** Enregistre la saisie en cours, si elle a changé. */
  const garder = () => {
    if (!enCours) return;
    clearTimeout(enCours.minuteur);
    const x = enCours.champ.value.trim();
    if (x === (noteDe(enCours.cle)?.x || "")) return;
    ecrireNote(enCours.cle, x, enCours.infos);
    enCours.etat.textContent = x ? "Enregistrée" : "";
  };
  addEventListener("pagehide", garder);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") garder(); });

  function lecture(zone, cle, infos, fin) {
    const v = noteDe(cle);
    zone.classList.toggle("vide", !v);
    zone.innerHTML = v ? `<p class="mnote-t">Ma note<small>${esc(jour(v.d))}</small><button class="mnote-b" type="button">Modifier<span class="sr-only"> la note${infos.i ? " : " + esc(infos.i) : ""}</span></button></p><p class="mnote-x">${esc(v.x)}</p>`
      : `<button class="mnote-b mnote-ajout" type="button">${ICO}Ajouter une note<span class="sr-only">${infos.i ? " : " + esc(infos.i) : ""}</span></button>`;
    zone.querySelector("button").onclick = () => saisie(zone, cle, infos, fin);
  }
  function saisie(zone, cle, infos, fin, texte) {
    if (enCours && enCours.cle !== cle) fermer();
    const id = "note-" + ++n, v = noteDe(cle);
    zone.classList.remove("vide");
    zone.innerHTML = `<label class="mnote-t" for="${id}">Ma note</label><textarea class="champ" id="${id}" rows="3" maxlength="${max}" placeholder="Moyen mnémotechnique, précision du cours, point à revoir…"></textarea>
      <div class="mnote-p"><span class="mnote-e" role="status"></span>${v ? `<button class="mnote-b" type="button" data-n="suppr">Supprimer</button>` : ""}<button class="btn btn-sm" type="button" data-n="fin">Terminer</button></div>`;
    const champ = zone.querySelector("textarea"), etat = zone.querySelector(".mnote-e"), ajuster = () => { champ.style.height = "auto"; champ.style.height = Math.min(champ.scrollHeight + 2, 420) + "px"; };
    champ.value = texte ?? v?.x ?? "";
    enCours = { cle, infos, champ, etat, minuteur: 0, zone, fin };
    document.documentElement.setAttribute("data-note", ""); // barres collées en bas : elles laissent la place à la saisie (style.css)
    champ.oninput = () => { ajuster(); etat.textContent = ""; clearTimeout(enCours?.minuteur); if (enCours) enCours.minuteur = setTimeout(garder, 1000); };
    champ.onblur = () => { if (enCours?.champ === champ) garder(); };
    champ.onkeydown = (e) => { if (e.key === "Escape" || (e.key === "Enter" && (e.ctrlKey || e.metaKey))) { e.preventDefault(); fermer(true); } };
    zone.querySelector('[data-n="fin"]').onclick = () => fermer(true);
    const s = zone.querySelector('[data-n="suppr"]');
    if (s) s.onclick = () => { if (!s.dataset.sur) { s.dataset.sur = "1"; s.textContent = "Confirmer la suppression"; setTimeout(() => { if (s.isConnected) { delete s.dataset.sur; s.textContent = "Supprimer"; } }, 5000); return; } champ.value = ""; fermer(true); };
    ajuster();
    champ.focus({ preventScroll: true });
    champ.setSelectionRange(champ.value.length, champ.value.length);
    zone.scrollIntoView({ block: "nearest" });
  }
  /** Fin de la saisie : note enregistrée (vide : supprimée), puis affichée. focus : rendu au bouton de la note. */
  function fermer(focus) {
    if (!enCours) return;
    garder();
    const { zone, cle, infos, fin } = enCours;
    enCours = null;
    document.documentElement.removeAttribute("data-note");
    if (!zone.isConnected) return;
    if (fin && !noteDe(cle)) { zone.remove(); fin(); return; }
    lecture(zone, cle, infos, fin);
    if (focus) zone.querySelector("button").focus({ preventScroll: true });
    fin?.();
  }
  // touches et glissés de la saisie : jamais pour le module (bloc suivant, réponse A…)
  const isoler = (zone) => { for (const ev of ["keydown", "keyup", "touchstart", "touchmove", "touchend"]) zone.addEventListener(ev, (e) => { if (e.target.closest("textarea")) e.stopPropagation(); }, { passive: true }); };

  /** Pose une note dans zone. infos = { i : intitulé, a : adresse } ; ouvrir : saisie directe ; fin : appelée à la fermeture. */
  function monter(zone, cle, infos, fin, ouvrir) {
    if (!zone.dataset.note) { zone.dataset.note = cle; isoler(zone); }
    if (enCours && enCours.cle === cle && !enCours.zone.isConnected) return saisie(zone, cle, infos, fin, enCours.champ.value); // module redessiné pendant la saisie
    if (ouvrir) saisie(zone, cle, infos, fin); else lecture(zone, cle, infos, fin);
  }
  /** Module ouvert : une note sous chaque bloc de cours, reposée quand le module redessine sa page. */
  function installer(outil, page) {
    let minuteur = 0;
    const poser = () => {
      const h = location.hash.slice(1).split("/");
      for (const [sel, idDe, adresse, endroit] of PLACES) for (const e of document.querySelectorAll(sel)) {
        const o = endroit(e), id = idDe(e, h);
        if (!o || !id || !/^[A-Za-z0-9_-]{1,80}$/.test(id) || o.querySelector(":scope > .mnote")) continue;
        const zone = document.createElement("div");
        zone.className = "mnote mnote-bloc";
        zone.setAttribute("role", "group");
        zone.setAttribute("aria-label", "Note personnelle");
        o.append(zone);
        monter(zone, outil + "|b:" + id, { i: intitule(e), a: "outils/" + page + adresse(id, h) });
      }
    };
    new MutationObserver(() => { clearTimeout(minuteur); minuteur = setTimeout(poser, 60); }).observe(document.body, { childList: true, subtree: true });
    addEventListener("hashchange", () => setTimeout(poser, 60));
    poser();
  }
  return { monter, installer, garder };
}
