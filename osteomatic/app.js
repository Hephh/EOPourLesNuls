/* =====================================================================
   OsteoMatic : vue #osteomatic de l'accueil (index.html la charge à la demande ; réservée à l'administrateur pour l'instant).
   - Anamnèse : une question à la fois ; question Oui / Non = carte à balayer (droite = oui, gauche = non) ou boutons,
     « Je ne sais pas », question précédente ; question à choix = tuiles. Arbre : arbre.js. Résultat : techniques du cours,
     raisonnement, alertes, points à vérifier, autres pistes, réponses modifiables, fiches citées.
   - Techniques : toutes les techniques du cours par zone, recherche sans accents.
   Données lues dans les fichiers des modules (mêmes adresses que leurs pages : monter ces ?v= avec les leurs) ;
   corrections T.O.G. de l'admin reprises de la copie de l'appareil (Compte.techniquesLocales), sans lecture Firestore.
   État de l'onglet (historique des réponses, onglet, recherche) : sessionStorage « osteomatic ».
   ===================================================================== */
import { NOEUDS, DEPART, COURS, ESTOMAC, ZONES, GROUPES } from "./arbre.js?v=1";

const SOURCES = ["outils/tog/techniques.js?v=3", "outils/tog/techniques-p1.js?v=3", "outils/cranien/donnees.js?v=6"];
const FEUILLE = "osteomatic/style.css?v=1";
const CLE = "osteomatic";
const POS = { dd: "Décubitus dorsal", pv: "Procubitus", dl: "Décubitus latéral", assis: "Assis" };
const MODULE = { tog: "T.O.G.", cr: "Crânien", es: "Viscéral" };
const MAX_AFFINER = 3; // au-delà, la position du patient départage les techniques proposées

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const sansAccents = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
const reduit = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.anim === "off";
const svg = (c, cl = "") => `<svg${cl ? ` class="${cl}"` : ""} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${c}</svg>`;
const IC = {
  route: svg('<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5"/>'),
  gauche: svg('<path d="M15 5l-7 7 7 7"/>'),
  droite: svg('<path d="M9 5l7 7-7 7"/>'),
  annuler: svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  alerte: svg('<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.01"/>'),
  verif: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17.5v.01"/>'),
  lit: svg('<path d="M3 7v12M21 19v-5a3 3 0 0 0-3-3H3"/><circle cx="7.5" cy="9" r="1.8"/><path d="M3 15h18"/>'),
  loupe: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  livre: svg('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>'),
  recommencer: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
};

/* ---------- état de l'onglet ---------- */
const E = (() => {
  const d = { o: "anamnese", h: [], q: "", z: "tout" };
  try {
    const e = JSON.parse(sessionStorage.getItem(CLE));
    if (e && typeof e === "object") {
      d.o = e.o === "techniques" ? "techniques" : "anamnese";
      d.h = Array.isArray(e.h) ? e.h.filter((x) => Array.isArray(x) && typeof x[0] === "string" && (typeof x[1] === "string" || Number.isInteger(x[1]))).slice(0, 60) : [];
      d.q = typeof e.q === "string" ? e.q.slice(0, 80) : "";
      d.z = ZONES.some((z) => z.id === e.z) ? e.z : "tout";
    }
  } catch { /* état illisible : départ */ }
  return d;
})();
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(E)); } catch { /* stockage plein ou refusé */ } };

/* ---------- techniques du cours ---------- */
let TECH = null, chargement = null, ctx = null, hote = null;
const script = (src) => new Promise((ok, ko) => {
  const s = document.createElement("script");
  s.src = src;
  s.onload = ok;
  s.onerror = () => { s.remove(); ko(new Error(src)); };
  document.head.append(s);
});
async function chargerDonnees() {
  if (!window.TOG_BASE) await script(SOURCES[0]);
  if (!window.TOG_BASE.padletP1) await script(SOURCES[1]); // complément P1 (posé par techniques-p1.js)
  if (!window.CRANIEN) await script(SOURCES[2]);
  TECH = construire();
}
/** Positions compatibles : code de la fiche, plus celles que nomme l'installation du patient (« Assis ou en décubitus dorsal »). */
function positions(code, texte) {
  const s = new Set();
  if (POS[code]) s.add(code); else if (code === "chaise") s.add("assis");
  const t = sansAccents(texte);
  if (/\bassis\b/.test(t)) s.add("assis");
  if (/decubitus dorsal/.test(t)) s.add("dd");
  if (/procubitus|decubitus ventral/.test(t)) s.add("pv");
  if (/decubitus lateral/.test(t)) s.add("dl");
  return [...s];
}
const couper = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); if (s.length <= n) return s; const c = s.slice(0, n); return c.slice(0, Math.max(c.lastIndexOf(" "), n - 20)).replace(/[,;:.\s]+$/, "") + "…"; };
const groupeTog = (t) => (t.ch === "epaule" || t.ch === "epaule-p1" ? "epaule" : t.ch === "bassin" ? (/sacro-iliaque/i.test(t.art || "") ? "sacro-iliaque" : "hanche") : GROUPES.some((g) => g.id === t.ch) ? t.ch : "autres");
function construire() {
  const M = new Map();
  const B = window.TOG_BASE, chap = new Map(B.chapitres.map((c) => [c.id, c]));
  const dist = (ctx && ctx.C && ctx.C.techniquesLocales && ctx.C.techniquesLocales()) || { techniques: {} };
  const txt = (o, k, n) => (typeof o[k] === "string" && o[k].trim() ? o[k].trim().slice(0, n) : "");
  const ajouter = (t) => {
    const c = chap.get(t.ch), annee = c && /^P[1-5]$/.test(c.annee || "") ? c.annee : "P2";
    M.set("tog:" + t.id, {
      ref: "tog:" + t.id, mod: "tog", titre: t.titre, annee, lieu: c ? c.nom : "", art: t.art || "", pos: positions(t.pos, t.patient), inst: t.patient || "",
      resume: t.resume || t.action || "", groupe: groupeTog(t), lien: `outils/tog.html?annee=${annee.toLowerCase()}&ch=${encodeURIComponent(t.ch)}#t-${encodeURIComponent(t.id)}`,
    });
  };
  const ids = new Set();
  for (const t0 of B.techniques) {
    ids.add(t0.id);
    const o = dist.techniques && dist.techniques[t0.id];
    if (o && typeof o === "object" && o.supprime === true) continue;
    ajouter(o && typeof o === "object" ? { ...t0, titre: txt(o, "titre", 120) || t0.titre, resume: txt(o, "resume", 600) || t0.resume, art: txt(o, "art", 120) || t0.art, patient: txt(o, "patient", 600) || t0.patient, pos: POS[o.pos] || o.pos === "chaise" ? o.pos : t0.pos } : t0);
  }
  // techniques ajoutées depuis la page T.O.G. (dans un chapitre existant) : liste « Techniques » seulement, pas dans l'arbre
  for (const [id, o] of Object.entries(dist.techniques || {})) {
    if (ids.has(id) || !o || typeof o !== "object" || o.supprime === true || !/^[a-z0-9-]{1,60}$/.test(id)) continue;
    const titre = txt(o, "titre", 120);
    if (titre && chap.has(o.ch)) ajouter({ id, ch: o.ch, titre, art: txt(o, "art", 120), pos: o.pos, patient: txt(o, "patient", 600), resume: txt(o, "resume", 600) });
  }
  const H = window.CRANIEN;
  for (const t of H.techniques) {
    const g = H.groupes.find((x) => x.id === t.g) || {}, x = t.technique || {};
    const prise = (x.mains || []).length ? x.mains.join(" ") : (x.variantes || []).length ? x.variantes.map((v) => v.t + " : " + (v.l || []).join(" ")).join(" ") : t.manque || "";
    M.set("cr:" + t.n, {
      ref: "cr:" + t.n, mod: "cr", num: t.n, titre: t.titre, annee: "P2", lieu: [g.nom, g.td].filter(Boolean).join(" · "), art: t.court || "", pos: positions("", x.patient), inst: x.patient || "",
      resume: couper(prise, 240), groupe: "cr-" + t.g, lien: `outils/cranien.html#techniques/${t.n}`,
    });
  }
  for (const t of ESTOMAC) {
    M.set("es:" + t.id, { ref: "es:" + t.id, mod: "es", titre: t.titre, annee: "P2", lieu: "Estomac", art: "", pos: [t.pos], inst: t.inst, resume: t.but, groupe: "estomac", lien: `outils/estomac.html#${t.id}` });
  }
  return M;
}

/* ---------- moteur de l'arbre ---------- */
const enfants = (nd) => (nd.o ? nd.o.map((o) => o.va || o.r).concat(nd.nsp ? [nd.nsp] : []) : [nd.oui, nd.non]);
const memo = new Map();
/** Techniques atteignables depuis une cible (nœud ou résultat), sans doublon. */
function sousArbre(c) {
  if (!c) return [];
  if (typeof c !== "string") return c.t.slice();
  if (memo.has(c)) return memo.get(c);
  const s = new Set();
  for (const x of enfants(NOEUDS[c])) for (const ref of sousArbre(x)) s.add(ref);
  const l = [...s];
  memo.set(c, l);
  return l;
}
const memoP = new Map();
/** Questions restantes au plus (barre d'avancement). */
function profondeur(c) {
  if (!c || typeof c !== "string") return 0;
  if (memoP.has(c)) return memoP.get(c);
  const p = 1 + Math.max(0, ...enfants(NOEUDS[c]).map(profondeur));
  memoP.set(c, p);
  return p;
}
const posTech = (ref) => (TECH && TECH.get(ref) ? TECH.get(ref).pos : []);
/** Résultat de plus de MAX_AFFINER techniques, d'installations différentes : une question sur la position du patient. */
function aAffiner(r) {
  if (!TECH || r.t.length <= MAX_AFFINER) return false;
  const l = r.t.map(posTech).filter((p) => p.length);
  const toutes = new Set(l.flat());
  return toutes.size > 1 && l.some((p) => p.length < toutes.size);
}
const versCible = (c) => (typeof c === "string" ? (NOEUDS[c] ? { n: c } : null) : aAffiner(c) ? { n: "#pos", res: c } : { res: c, filtre: null });
function suivre(cur, r) {
  if (cur.n === "#pos") return r === "tout" || POS[r] ? { res: cur.res, filtre: r === "tout" ? null : r } : null;
  const nd = NOEUDS[cur.n];
  if (nd.o) return r === "nsp" ? (nd.nsp ? versCible(nd.nsp) : null) : nd.o[r] ? versCible(nd.o[r].va || nd.o[r].r) : null;
  if (r === "oui") return versCible(nd.oui);
  if (r === "non" || (r === "nsp" && nd.nsp !== false)) return versCible(nd.non);
  return null;
}
const question = (cur) => (cur.n === "#pos" ? "Position possible pour le patient ?" : NOEUDS[cur.n].q || NOEUDS[cur.n].c);
function libelle(cur, r) {
  if (r === "nsp") return "Je ne sais pas";
  if (cur.n === "#pos") return r === "tout" ? "Toutes les positions" : POS[r];
  const nd = NOEUDS[cur.n];
  return nd.o ? nd.o[r].t : r === "oui" ? "Oui" : "Non";
}
/** Rejoue l'historique depuis le départ : position actuelle, réponses données, pistes laissées par « Je ne sais pas ». */
function rejouer() {
  let cur = { n: DEPART };
  const pas = [], pistes = [];
  for (const [id, r] of E.h) {
    if (!cur.n || cur.n !== id) break;
    const suiv = suivre(cur, r);
    if (!suiv) break;
    pas.push({ q: question(cur), rep: libelle(cur, r), r });
    if (r === "nsp" && cur.n !== "#pos" && !NOEUDS[cur.n].o) pistes.push({ q: NOEUDS[cur.n].q, refs: sousArbre(NOEUDS[cur.n].oui) });
    cur = suiv;
  }
  // arbre modifié depuis (ou réponse sur la position pas encore rejouable tant que les fiches chargent) : historique raccourci
  if (pas.length < E.h.length && TECH) { E.h = E.h.slice(0, pas.length); garder(); }
  return { cur, pas, pistes };
}
const zoneDe = () => { const h = E.h[0]; return h && h[0] === DEPART && NOEUDS[DEPART].o[h[1]] ? NOEUDS[DEPART].o[h[1]].pic : null; };

/* ---------- affichage ---------- */
export function afficher(el, c) {
  hote = el;
  ctx = c;
  if (!document.querySelector("link[data-osteomatic]")) {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = FEUILLE;
    l.dataset.osteomatic = "";
    document.head.append(l);
  }
  dessiner();
  if (!TECH) {
    (chargement ||= chargerDonnees()).then(() => { if (hote === el && el.querySelector(".om")) dessiner(); }, () => {
      chargement = null;
      const z = el.querySelector("[data-om-attente]");
      if (z) z.innerHTML = `<p class="om-erreur">Fiches des techniques indisponibles : une connexion est nécessaire au premier chargement.</p><button class="btn btn-sm" type="button" data-om="recharger">Réessayer</button>`;
    });
  }
  document.addEventListener("keydown", clavier);
  c.arret(() => document.removeEventListener("keydown", clavier));
}

function dessiner(anim) {
  if (!hote) return;
  const nbTech = TECH ? TECH.size : 94;
  hote.innerHTML = `<div class="om">
    <header class="om-tete">
      <div class="om-titre"><span class="om-logo" aria-hidden="true">${IC.route}</span><div><h1>OsteoMatic <span class="badge-nouveau">Privé</span></h1><p class="sub">Anamnèse guidée vers les techniques du cours</p></div></div>
      <div class="segmente om-onglets" role="group" aria-label="Affichage">
        <button type="button" data-om-onglet="anamnese" aria-pressed="${E.o === "anamnese"}">Anamnèse</button>
        <button type="button" data-om-onglet="techniques" aria-pressed="${E.o === "techniques"}">Techniques <span class="om-nb">${nbTech}</span></button>
      </div>
    </header>
    <div class="om-corps">${E.o === "techniques" ? vueTechniques() : vueAnamnese()}</div>
  </div>`;
  brancher(hote.querySelector(".om"));
  if (anim) animerEntree();
}

/* ----- anamnèse ----- */
function vueAnamnese() {
  const { cur, pas, pistes } = rejouer();
  if (!cur.n) return vueResultat(cur, pas, pistes);
  const nd = cur.n === "#pos" ? null : NOEUDS[cur.n];
  const possibles = cur.n === "#pos" ? cur.res.t : sousArbre(cur.n);
  const reste = cur.n === "#pos" ? 1 : profondeur(cur.n);
  const avance = Math.round((pas.length / (pas.length + reste)) * 100);
  const fil = pas.slice(-4).map((p) => esc(p.rep)).join(' <span aria-hidden="true">›</span> ');
  const choix = cur.n === "#pos" || nd.o;
  const nsp = choix ? cur.n !== "#pos" && !!nd.nsp : nd.nsp !== false;
  const large = hote.clientWidth >= 860; // deux colonnes (style.css : @container om)
  return `<div class="om-jeu">
    <div class="om-colonne">
      <div class="om-etat"><span>Question <b>${pas.length + 1}</b></span><span class="om-possibles"><b>${possibles.length}</b> ${possibles.length > 1 ? "techniques possibles" : "technique possible"}</span></div>
      <div class="om-meter" aria-hidden="true"><i style="width:${avance}%"></i></div>
      ${pas.length ? `<p class="om-fil">${pas.length > 4 ? '<span aria-hidden="true">…</span> ' : ""}${fil}</p>` : ""}
      <div class="om-pile">
        ${choix ? "" : '<div class="om-carte dessous" aria-hidden="true"></div>'}
        ${choix ? carteChoix(cur, nd, possibles) : carteOuiNon(nd)}
      </div>
      ${choix ? "" : `<div class="om-boutons${nsp ? " avec-nsp" : ""}"><button type="button" class="btn om-non" data-om="non">${IC.gauche}Non</button>${nsp ? '<button type="button" class="btn om-nsp" data-om="nsp">Je ne sais pas</button>' : ""}<button type="button" class="btn om-oui" data-om="oui">Oui${IC.droite}</button></div>`}
      ${pas.length || (choix && nsp) ? `<div class="om-second">
        ${pas.length ? `<button type="button" class="btn btn-sm" data-om="retour">${IC.annuler}Question précédente</button>` : ""}
        ${choix && nsp ? '<button type="button" class="btn btn-sm" data-om="nsp">Je ne sais pas</button>' : ""}
      </div>` : ""}
      ${choix ? "" : '<p class="om-aide">Balayer la carte vers la droite pour oui, vers la gauche pour non</p>'}
    </div>
    <details class="om-cote"${large ? " open" : ""}>
      <summary>Encore possibles <span class="om-nb">${possibles.length}</span></summary>
      ${listePossibles(possibles)}
    </details>
  </div>`;
}
function sourceCarte(src) {
  const l = (src || []).map((k) => COURS[k] && COURS[k][0]).filter(Boolean);
  return l.length ? `<p class="om-sur">${esc(l[0])}</p>` : "";
}
function carteOuiNon(nd) {
  return `<div class="om-carte haut" id="om-carte" tabindex="0" role="group" aria-roledescription="carte" aria-labelledby="om-q"${nd.s ? ' aria-describedby="om-s"' : ""}>
    ${sourceCarte(nd.src)}
    <h2 class="om-q" id="om-q">${esc(nd.q)}</h2>
    ${nd.l ? `<ul class="om-l">${nd.l.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${nd.s ? `<p class="om-s" id="om-s">${esc(nd.s)}</p>` : ""}
    <span class="om-tampon oui" aria-hidden="true">Oui</span><span class="om-tampon non" aria-hidden="true">Non</span>
  </div>`;
}
/** Petite silhouette de la première question : la zone en couleur (pictogramme, pas un dessin anatomique). */
function silhouette(zone) {
  const on = (z) => (z === zone ? ' class="on"' : "");
  return `<svg class="om-pic" viewBox="0 0 48 76" aria-hidden="true">
    <path${on("ms")} d="M14.5 23 9 43M33.5 23 39 43"/>
    <path${on("mi")} d="m19.5 49-1.5 23M28.5 49l1.5 23"/>
    <rect${on("tr")} x="13.5" y="19" width="21" height="29" rx="7"/>
    <circle${on("tete")} cx="24" cy="9" r="7.5"/>
  </svg>`;
}
function carteChoix(cur, nd, possibles) {
  let opts, q, s = "";
  if (cur.n === "#pos") {
    const l = cur.res.t, compte = (p) => l.filter((ref) => { const x = posTech(ref); return !x.length || x.includes(p); }).length;
    opts = Object.keys(POS).filter((p) => l.some((ref) => posTech(ref).includes(p))).map((p) => ({ t: POS[p], s: pluriel(compte(p), "technique"), v: p }));
    opts.push({ t: "Toutes les positions", s: pluriel(l.length, "technique"), v: "tout" });
    q = question(cur);
    s = `${cur.res.titre ? cur.res.titre + " : " : ""}${pluriel(l.length, "technique")} du cours, installations différentes.`;
  } else {
    opts = nd.o.map((o, i) => ({ t: o.t, s: o.s, pic: o.pic, v: i, n: sousArbre(o.va || o.r).length }));
    q = nd.c;
    s = nd.s || "";
  }
  const zones = opts.some((o) => o.pic);
  return `<div class="om-carte haut om-choix" id="om-carte" tabindex="-1" role="group" aria-labelledby="om-q">
    ${cur.n !== "#pos" && nd.src ? sourceCarte(nd.src) : ""}
    <h2 class="om-q" id="om-q">${esc(q)}</h2>
    ${s ? `<p class="om-s">${esc(s)}</p>` : ""}
    <div class="om-options${zones ? " om-zones-opt" : ""}">${opts.map((o, i) => `<button type="button" class="om-opt" data-om-opt="${esc(o.v)}">
      ${o.pic ? silhouette(o.pic) : ""}<span class="om-opt-t"><b>${esc(o.t)}</b>${o.s ? `<small>${esc(o.s)}</small>` : ""}</span>
      ${o.n != null && !o.pic ? `<span class="om-opt-n"><span class="sr-only">Techniques possibles : </span>${o.n}</span>` : ""}${i < 9 ? `<kbd aria-hidden="true">${i + 1}</kbd>` : ""}
    </button>`).join("")}</div>
  </div>`;
}
function listePossibles(refs) {
  if (!TECH) return `<div class="om-attente" data-om-attente><p class="sub">Chargement des fiches…</p></div>`;
  const l = refs.map((r) => TECH.get(r)).filter(Boolean);
  const max = 12;
  if (l.length > 20) { // au départ : répartition par module plutôt qu'une longue liste
    const parMod = Object.keys(MODULE).map((m) => [m, l.filter((t) => t.mod === m)]).filter(([, x]) => x.length);
    return `<ul class="om-poss">${parMod.map(([m, x]) => `<li><span class="om-mod m-${m}">${esc(MODULE[m])}</span><span>${pluriel(x.length, "technique")} · ${esc([...new Set(x.map((t) => t.annee))].sort().join(" et "))}</span></li>`).join("")}</ul>`;
  }
  return `<ul class="om-poss">${l.slice(0, max).map((t) => `<li><span class="om-mod m-${t.mod}">${esc(MODULE[t.mod])}</span><a href="${esc(t.lien)}">${t.num ? `${t.num}. ` : ""}${esc(t.titre)}</a></li>`).join("")}</ul>${l.length > max ? `<p class="om-plus">et ${l.length - max} autres</p>` : ""}`;
}

/* ----- résultat ----- */
function carteTech(t) {
  const pos = t.inst || t.pos.map((p) => POS[p]).join(", ");
  return `<a class="om-tech" href="${esc(t.lien)}">
    <span class="om-tech-meta"><span class="om-mod m-${t.mod}">${esc(MODULE[t.mod])} · ${esc(t.annee)}</span><span class="om-tech-lieu">${esc(t.lieu)}</span></span>
    <b class="om-tech-t">${t.num ? `<span class="om-num">${t.num}</span>` : ""}${esc(t.titre)}</b>
    ${pos ? `<span class="om-tech-pos">${IC.lit}<span>${esc(pos)}</span></span>` : ""}
    ${t.resume ? `<span class="om-tech-r">${esc(t.resume)}</span>` : ""}
    <span class="om-tech-ouvrir">Ouvrir la fiche${IC.droite}</span>
  </a>`;
}
const ligneTech = (t) => `<li><a class="om-ligne" href="${esc(t.lien)}"><span class="om-ligne-t"><b>${t.num ? `${t.num}. ` : ""}${esc(t.titre)}</b><small>${esc([MODULE[t.mod] + " · " + t.annee, t.lieu, t.pos.map((p) => POS[p]).join(", ")].filter(Boolean).join(" · "))}</small></span>${IC.droite}</a></li>`;
function vueResultat(cur, pas, pistes) {
  const r = cur.res;
  if (!TECH && r.t.length) {
    return `<div class="om-res-attente" data-om-attente><p class="sub">Chargement des fiches…</p></div>`;
  }
  const compatible = (ref) => { const p = posTech(ref); return !cur.filtre || !p.length || p.includes(cur.filtre); };
  const tech = r.t.filter(compatible).map((ref) => TECH.get(ref)).filter(Boolean);
  const autresPos = r.t.filter((ref) => !compatible(ref)).map((ref) => TECH.get(ref)).filter(Boolean);
  const dejaVues = new Set(r.t);
  const aussi = (r.aussi || []).filter((ref) => !dejaVues.has(ref)).map((ref) => TECH.get(ref)).filter(Boolean);
  const blocsPistes = pistes.map((p) => ({ q: p.q, l: p.refs.filter((ref) => !dejaVues.has(ref)).map((ref) => TECH.get(ref)).filter(Boolean) })).filter((p) => p.l.length);
  const titre = r.titre || (tech[0] && tech[0].titre) || "Orientation";
  const zone = ZONES.find((z) => z.id === zoneDe());
  const cours = [...new Set(r.src || [])].filter((k) => COURS[k]);
  return `<div class="om-res">
    <div class="om-res-main">
      <header class="om-res-tete">
        <p class="om-sur">Orientation${zone ? " · " + esc(zone.nom) : ""}</p>
        <h2 id="om-res-t" tabindex="-1">${esc(titre)}</h2>
        ${r.x ? `<p class="om-x">${esc(r.x)}</p>` : ""}
      </header>
      ${r.al ? `<p class="om-alerte">${IC.alerte}<span>${esc(r.al)}</span></p>` : ""}
      ${r.n ? `<p class="om-note">${IC.info}<span>${esc(r.n)}</span></p>` : ""}
      ${tech.length ? `<section class="om-bloc"><h3 class="om-h3">${tech.length > 1 ? "Techniques du cours" : "Technique du cours"}${cur.filtre ? ` <small>${esc(POS[cur.filtre])}</small>` : ""} <span class="om-nb">${tech.length}</span></h3>
        <div class="om-techs">${tech.map(carteTech).join("")}</div></section>`
        : `<p class="om-vide">${esc(r.vide || "Aucune technique du cours pour cette réponse.")}</p>`}
      ${autresPos.length ? `<section class="om-bloc"><h3 class="om-h3">Autres installations <span class="om-nb">${autresPos.length}</span></h3><ul class="om-lignes">${autresPos.map(ligneTech).join("")}</ul></section>` : ""}
      ${aussi.length ? `<section class="om-bloc"><h3 class="om-h3">À envisager aussi <span class="om-nb">${aussi.length}</span></h3><ul class="om-lignes">${aussi.map(ligneTech).join("")}</ul></section>` : ""}
      ${blocsPistes.map((p) => `<section class="om-bloc"><h3 class="om-h3">Réponse incertaine</h3><p class="om-piste-q">${esc(p.q)}</p><ul class="om-lignes">${p.l.slice(0, 6).map(ligneTech).join("")}</ul>${p.l.length > 6 ? `<p class="om-plus">et ${p.l.length - 6} autres</p>` : ""}</section>`).join("")}
    </div>
    <aside class="om-res-cote">
      ${r.v ? `<div class="om-verif">${IC.verif}<div><b>À vérifier</b><p>${esc(r.v)}</p></div></div>` : ""}
      <section class="om-bloc"><h3 class="om-h3">Réponses</h3><ol class="om-recap">${pas.map((p, i) => `<li><button type="button" class="om-recap-b" data-om-aller="${i}"><span>${esc(p.q)}</span><b>${esc(p.rep)}</b></button></li>`).join("")}</ol>
        <p class="om-aide-g">Toucher une réponse pour la modifier.</p></section>
      ${cours.length ? `<section class="om-bloc"><h3 class="om-h3">Fiches du cours</h3><div class="om-cours">${cours.map((k) => `<a class="puce" href="${esc(COURS[k][1])}">${IC.livre}${esc(COURS[k][0])}</a>`).join("")}</div></section>` : ""}
    </aside>
    <div class="om-res-actions">
      <button type="button" class="btn" data-om="retour">${IC.annuler}Question précédente</button>
      ${zone ? `<button type="button" class="btn" data-om-voir="${esc(zone.id)}">Techniques : ${esc(zone.nom)}</button>` : ""}
      <button type="button" class="btn btn-primary" data-om="recommencer">${IC.recommencer}Nouvelle anamnèse</button>
    </div>
    <p class="om-pied">Orientation construite à partir des fiches du cours ; le choix d'une technique suit l'examen clinique.</p>
  </div>`;
}

/* ----- toutes les techniques ----- */
function vueTechniques() {
  return `<div class="om-cat">
    <div class="om-filtres">
      <label class="om-champ">${IC.loupe}<input class="champ" type="search" id="om-q-tech" placeholder="Rechercher une technique" aria-label="Rechercher une technique" autocomplete="off" enterkeyhint="search" value="${esc(E.q)}"></label>
      <div class="om-zones" role="group" aria-label="Zone">${[{ id: "tout", nom: "Tout" }, ...ZONES].map((z) => `<button type="button" class="puce" data-om-z="${z.id}" aria-pressed="${E.z === z.id}">${esc(z.nom)}</button>`).join("")}</div>
    </div>
    <div id="om-liste">${listeTechniques()}</div>
  </div>`;
}
function listeTechniques() {
  if (!TECH) return `<div class="om-attente" data-om-attente><p class="sub">Chargement des fiches…</p></div>`;
  const q = sansAccents(E.q.trim());
  const mots = q.split(/\s+/).filter(Boolean);
  const l = [...TECH.values()].filter((t) => {
    const g = GROUPES.find((x) => x.id === t.groupe);
    if (E.z !== "tout" && (!g || g.zone !== E.z)) return false;
    if (!mots.length) return true;
    const h = sansAccents([t.num, t.titre, t.art, t.lieu, t.inst, t.resume, MODULE[t.mod], t.annee].join(" "));
    return mots.every((m) => h.includes(m));
  });
  if (!l.length) return `<div class="om-vide-cat">${IC.loupe}<p><b>Aucune technique</b>Aucune fiche ne correspond à cette recherche.</p></div>`;
  // recherche : dans chaque groupe, les intitulés qui contiennent les mots d'abord
  const rang = (t) => (mots.length && !mots.every((m) => sansAccents(t.titre).includes(m)) ? 1 : 0);
  const groupes = GROUPES.concat([{ id: "autres", zone: "tout", nom: "Autres techniques" }])
    .map((g) => ({ g, l: l.filter((t) => t.groupe === g.id).map((t, i) => [rang(t), i, t]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]) }))
    .filter((x) => x.l.length);
  return `<p class="om-compte">${pluriel(l.length, "technique")}${E.q.trim() || E.z !== "tout" ? ` sur ${TECH.size}` : ""}</p>
    <div class="om-groupes">${groupes.map(({ g, l: lg }) => {
      const mods = Object.keys(MODULE).filter((m) => lg.some((t) => t.mod === m)).map((m) => MODULE[m] + " · " + [...new Set(lg.filter((t) => t.mod === m).map((t) => t.annee))].sort().join(" et ")).join(", ");
      return `<section class="om-groupe"><header><h2>${esc(g.nom)}</h2><small>${esc(mods)} · ${lg.length}</small></header><ul class="om-lignes">${lg.map(ligneTech).join("")}</ul></section>`;
    }).join("")}</div>`;
}

/* ---------- interactions ---------- */
function brancher(racine) {
  if (!racine) return;
  racine.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    if (b.dataset.omOnglet) { E.o = b.dataset.omOnglet; garder(); dessiner(); return; }
    if (b.dataset.omZ) { E.z = b.dataset.omZ; garder(); racine.querySelectorAll("[data-om-z]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); $liste(); return; }
    if (b.dataset.omVoir) { E.o = "techniques"; E.z = b.dataset.omVoir; E.q = ""; garder(); dessiner(); window.scrollTo(0, 0); return; }
    if (b.dataset.omAller != null) { E.h = E.h.slice(0, Number(b.dataset.omAller)); garder(); dessiner(true); window.scrollTo(0, 0); return; }
    if (b.dataset.omOpt != null) { const v = b.dataset.omOpt; repondre(/^\d+$/.test(v) ? Number(v) : v); return; }
    const a = b.dataset.om;
    if (a === "oui" || a === "non" || a === "nsp") repondre(a);
    else if (a === "retour") retour();
    else if (a === "recommencer") { E.h = []; garder(); dessiner(true); window.scrollTo(0, 0); }
    else if (a === "recharger") afficher(hote, ctx);
  });
  const champ = racine.querySelector("#om-q-tech");
  if (champ) champ.addEventListener("input", () => { E.q = champ.value.slice(0, 80); garder(); $liste(); });
  const carte = racine.querySelector(".om-carte.haut:not(.om-choix)");
  if (carte) glisser(carte);
}
function $liste() { const z = hote && hote.querySelector("#om-liste"); if (z) z.innerHTML = listeTechniques(); }

function vibrer() {
  try { if (window.Reglages && window.Reglages.lire().vibrations && navigator.vibrate) navigator.vibrate(8); } catch { /* pas de vibreur */ }
}
function repondre(r) {
  const { cur } = rejouer();
  if (!cur.n || !suivre(cur, r)) return;
  const ouiNon = cur.n !== "#pos" && !NOEUDS[cur.n].o;
  if (ouiNon) envoler(r === "oui" ? 1 : r === "non" ? -1 : 0);
  vibrer();
  E.h.push([cur.n, r]);
  garder();
  dessiner(true);
  annoncer();
}
function retour() {
  if (!E.h.length) return;
  E.h.pop();
  garder();
  dessiner(true);
  annoncer();
}
/** Nouvelle question ou résultat : focus sur la carte (lue par les lecteurs d'écran grâce à son titre), carte visible à l'écran. */
function annoncer() {
  const { cur } = rejouer();
  const fin = !cur.n, cible = hote.querySelector(fin ? "#om-res-t" : "#om-carte");
  if (cible) {
    cible.focus({ preventScroll: true });
    const r = cible.getBoundingClientRect();
    if (r.top < 60 || r.bottom > innerHeight - 70) cible.scrollIntoView({ block: fin ? "start" : "center", behavior: reduit() ? "auto" : "smooth" });
  }
}
function animerEntree() {
  if (reduit()) return;
  const c = hote.querySelector(".om-carte.haut, .om-res");
  if (c) c.classList.add("entre");
}
/** La carte répondue s'envole (droite = oui, gauche = non, bas = je ne sais pas) pendant que la suivante est déjà là. */
function envoler(sens) {
  const el = hote.querySelector("#om-carte");
  if (!el || reduit()) return;
  const r = el.getBoundingClientRect(), v = el.cloneNode(true);
  v.removeAttribute("id");
  v.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
  v.setAttribute("aria-hidden", "true");
  v.classList.add("vole");
  v.classList.remove("entre", "glisse");
  Object.assign(v.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
  if (sens) v.style.setProperty(sens > 0 ? "--oui" : "--non", "1");
  document.body.append(v);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    v.style.transform = sens ? `translateX(${sens * (innerWidth * 0.9 + r.width)}px) rotate(${sens * 16}deg)` : `translateY(${Math.round(r.height * 0.5)}px) scale(.92)`;
    v.style.opacity = "0";
  }));
  setTimeout(() => v.remove(), 380);
}
/** Balayage de la carte Oui / Non (souris, doigt, stylet) ; un geste vertical laisse défiler la page. */
function glisser(el) {
  let x0 = 0, y0 = 0, t0 = 0, dx = 0, actif = false, horiz = null, id = null;
  const remettre = () => { el.style.transform = ""; el.style.removeProperty("--oui"); el.style.removeProperty("--non"); };
  el.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    actif = true; horiz = null; dx = 0; x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); id = e.pointerId;
  });
  el.addEventListener("pointermove", (e) => {
    if (!actif || e.pointerId !== id) return;
    const ddx = e.clientX - x0, ddy = e.clientY - y0;
    if (horiz === null && Math.hypot(ddx, ddy) > 8) {
      horiz = Math.abs(ddx) > Math.abs(ddy) * 1.1;
      if (horiz) { try { el.setPointerCapture(id); } catch { /* pointeur déjà relâché */ } el.classList.add("glisse"); }
    }
    if (!horiz) return;
    dx = ddx;
    el.style.transform = `translateX(${dx}px) rotate(${dx * 0.05}deg)`;
    el.style.setProperty("--oui", Math.max(0, Math.min(1, dx / 110)).toFixed(2));
    el.style.setProperty("--non", Math.max(0, Math.min(1, -dx / 110)).toFixed(2));
  });
  const fin = (e) => {
    if (!actif || e.pointerId !== id) return;
    actif = false;
    el.classList.remove("glisse");
    const dt = Math.max(1, performance.now() - t0);
    if (horiz && (Math.abs(dx) > 100 || (Math.abs(dx) > 35 && Math.abs(dx) / dt > 0.55))) { repondre(dx > 0 ? "oui" : "non"); return; }
    remettre();
  };
  el.addEventListener("pointerup", fin);
  el.addEventListener("pointercancel", fin);
}
/** Clavier (ordinateur) : → oui, ← non, ↓ je ne sais pas, Retour arrière question précédente, 1 à 9 pour un choix. */
function clavier(e) {
  if (!hote || !hote.querySelector(".om") || E.o !== "anamnese" || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
  if (document.querySelector("dialog[open]")) return;
  const { cur } = rejouer();
  if (e.key === "Backspace") { if (E.h.length) { e.preventDefault(); retour(); } return; }
  if (!cur.n) return;
  const choix = cur.n === "#pos" || NOEUDS[cur.n].o;
  if (!choix && e.key === "ArrowRight") { e.preventDefault(); repondre("oui"); }
  else if (!choix && e.key === "ArrowLeft") { e.preventDefault(); repondre("non"); }
  else if (e.key === "ArrowDown" && hote.querySelector('[data-om="nsp"]')) { e.preventDefault(); repondre("nsp"); }
  else if (choix && /^[1-9]$/.test(e.key)) {
    const b = hote.querySelectorAll("[data-om-opt]")[Number(e.key) - 1];
    if (b) { e.preventDefault(); b.click(); }
  }
}
