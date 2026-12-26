/* Recherche dans les cours : calculs purs (recherche.js affiche, surligner.js retrouve les mots dans la page ouverte). Aucune dépendance ; testé par tests/recherche.test.mjs.
   Accents, pluriels, genre et ponctuation ignorés ; mots tous présents (matière et chapitre compris) ; ancienne et nouvelle nomenclature confondues ;
   faute de frappe corrigée quand rien ne correspond ; à défaut, passages qui réunissent le plus de mots. */

/* ---------- Texte comparable ---------- */
const GRECQUES = { α: "alpha", β: "beta", γ: "gamma", δ: "delta", ε: "epsilon", ζ: "zeta", η: "eta", θ: "theta", κ: "kappa", λ: "lambda", μ: "mu", ν: "nu", π: "pi", ρ: "rho", σ: "sigma", τ: "tau", φ: "phi", χ: "chi", ψ: "psi", ω: "omega" };
/** Sans accents, en minuscules, ligatures ouvertes, lettres grecques en toutes lettres ; tout autre signe devient une espace. */
export const simple = (s) => String(s ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae")
  .replace(/[α-ω]/g, (c) => " " + (GRECQUES[c] || "") + " ").replace(/[^a-z0-9]+/g, " ").trim();

const signes = new Map();
const unSigne = (c) => { // un caractère, même résultat que simple() ; "" = accent isolé, " " = séparateur
  let r = signes.get(c);
  if (r === undefined) { const g = GRECQUES[c.normalize("NFKD").toLowerCase()]; r = /[\u0300-\u036f]/.test(c) ? "" : g ? " " + g + " " : simple(c) || " "; signes.set(c, r); }
  return r;
};
/** Texte comparable et, pour chacun de ses signes, sa place dans le texte d'origine. */
export function carte(s) {
  const t = String(s ?? ""), pos = [];
  let n = "";
  for (let i = 0; i < t.length; i++) for (const c of unSigne(t[i])) if (c !== " " || (n && !n.endsWith(" "))) { n += c; pos.push(i); }
  return { n, pos };
}

/* ---------- Mots cherchés ---------- */
const VIDES = new Set("a au aux avec ce ces cet cette comme comment dans de des donner du elle en est et il ils la le les leur ne on ou par pas pour qu que quel quelle quelles quels qui quoi sa se ses son sont sur un une y".split(" "));
/** Racine d'un mot : pluriel, féminin et terminaisons courantes retirés (« occipitaux » et « occipitale » → « occipita »). */
export function racine(m) {
  if (m.length >= 6) for (const [de, vers] of [[/(aux|al|ale|als|ales)$/, "a"], [/(eux|euse|euses)$/, "eu"], [/(if|ifs|ive|ives)$/, "i"], [/(el|els|elle|elles)$/, "el"]]) if (de.test(m)) return m.replace(de, vers);
  return m.length >= 5 ? m.replace(/(es|e|s|x)$/, "") : m;
}
/** Mot à trouver tel quel : une ou deux lettres, un chiffre dedans (C7, T12, CO2), un chiffre romain (VII). */
const exact = (m) => m.length < 3 || /\d/.test(m) || /^[ivx]+$/.test(m);
export function analyser(q) {
  const t = simple(String(q ?? "").replace(/(^|[^\p{L}])(?:[ldcnsjmt]|qu|jusqu|lorsqu|puisqu)['’]/giu, "$1")).replace(/\b(alpha|beta|gamma|delta)(\d+)\b/g, "$1 $2");
  const tous = t ? [...new Set(t.split(" "))] : [], pleins = tous.filter((m) => !VIDES.has(m));
  return { t, mots: (pleins.length ? pleins : tous).slice(0, 8).map((m) => ({ m, r: exact(m) ? m : racine(m), exact: exact(m) })) };
}

/* ---------- Ancienne et nouvelle nomenclature, sigles ----------
   Une ligne = des expressions de même sens ; une recherche avec l'une trouve aussi les autres. */
export const EQUIVALENCES = [
  ["cubitus", "ulna"], ["cubital", "ulnaire"], ["péroné", "fibula"], ["péronier", "fibulaire"], ["omoplate", "scapula"], ["rotule", "patella"], ["rotulien", "patellaire"], ["astragale", "talus"],
  ["apophyse", "processus"], ["sus-épineux", "supra-épineux"], ["sous-épineux", "infra-épineux"], ["sous-scapulaire", "subscapulaire"], ["sous-clavier", "subclavier"], ["grand dentelé", "dentelé antérieur"],
  ["angulaire de l'omoplate", "élévateur de la scapula"], ["long supinateur", "brachio-radial"], ["grand palmaire", "fléchisseur radial du carpe"], ["petit palmaire", "long palmaire"],
  ["cubital antérieur", "fléchisseur ulnaire du carpe"], ["cubital postérieur", "extenseur ulnaire du carpe"], ["premier radial", "long extenseur radial du carpe"], ["deuxième radial", "court extenseur radial du carpe"],
  ["couturier", "sartorius"], ["jumeaux", "gastrocnémien"], ["crural", "fémoral"], ["nerf circonflexe", "nerf axillaire"], ["artère humérale", "artère brachiale"], ["épitrochlée", "épicondyle médial"],
  ["trochin", "tubercule mineur"], ["trochiter", "tubercule majeur"], ["gouttière bicipitale", "sillon intertuberculaire"], ["grande cavité sigmoïde", "incisure trochléaire"], ["petite cavité sigmoïde", "incisure radiale"],
  ["trou déchiré postérieur", "foramen jugulaire", "TDP"], ["trou occipital", "foramen magnum"], ["trou ovale", "foramen ovale"], ["trou grand rond", "foramen rond"], ["trou petit rond", "foramen épineux"],
  ["fente sphénoïdale", "fissure orbitaire supérieure"], ["scissure de Sylvius", "sillon latéral"], ["scissure de Rolando", "sillon central"], ["aqueduc de Sylvius", "aqueduc du mésencéphale"],
  ["bulbe rachidien", "moelle allongée", "bulbe"], ["faisceau de Goll", "faisceau gracile"], ["faisceau de Burdach", "faisceau cunéiforme"], ["trompe d'Eustache", "trompe auditive"], ["trompe de Fallope", "trompe utérine"], ["canal déférent", "conduit déférent"],
  ["atlas", "C1"], ["axis", "C2"], ["épiphyse", "glande pinéale"], ["antéhypophyse", "adénohypophyse"], ["posthypophyse", "neurohypophyse"],
  ["hématie", "globule rouge", "érythrocyte"], ["leucocyte", "globule blanc"], ["plaquette", "thrombocyte"], ["LCR", "LCS", "liquide céphalo-rachidien", "liquide cérébro-spinal"],
  ["ADH", "vasopressine", "hormone antidiurétique"], ["SCM", "SCOM", "sterno-cléido-mastoïdien"], ["SNC", "système nerveux central"], ["SNP", "système nerveux périphérique"], ["HTA", "hypertension artérielle"],
  ["MRP", "mouvement respiratoire primaire"], ["SSB", "symphyse sphéno-basilaire"], ["AVC", "accident vasculaire cérébral"], ["MCP", "métacarpo-phalangienne"],
];
const PAREILS = EQUIVALENCES.map((g) => g.map((x) => [simple(x), x]));
/** Autres façons d'écrire la recherche (5 au plus) : [texte comparable, expression ajoutée]. */
export function variantes(t) {
  const r = [];
  for (const g of PAREILS) for (const [x] of g) {
    const re = new RegExp("(^| )" + x + "[sx]?(?= |$)");
    if (re.test(t)) for (const [y, nom] of g) if (y !== x && r.length < 5) r.push([t.replace(re, "$1" + y), nom]);
  }
  return r;
}

/* ---------- Recherche ----------
   Entrée = { t: titre, x: texte, c: matière et chapitre, …} ; preparer() lui ajoute ses formes comparables (T, X, K). */
export function preparer(e) { e.T = " " + simple(e.t) + " "; e.X = " " + simple(e.x) + " "; e.K = " " + simple(e.c) + " "; return e; }
const dedans = (z, w, plein, debut, milieu) => (z.includes(" " + w.m + " ") ? plein : w.exact ? 0 : z.includes(" " + w.r) ? debut : w.m.length > 3 && z.includes(w.r) ? milieu : 0);
/** Un passage qui répète le mot en parle vraiment : jusqu'à 3 points de plus. */
const repete = (z, w) => { const c = w.exact ? " " + w.m + " " : " " + w.r; let n = -1; for (let i = z.indexOf(c); i >= 0 && n < 5; i = z.indexOf(c, i + 1)) n++; return n > 0 ? n * 0.6 : 0; };
/** Poids d'un mot dans une entrée ; 0 = absent. */
const poids = (e, w) => { const p = dedans(e.X, w, 4, 3, 1); return dedans(e.T, w, 14, 10, 5) + p + (p > 1 ? repete(e.X, w) : 0) || dedans(e.K, w, 2, 2, 0); };

function passer(entrees, a, malus, r) {
  if (!a.mots.length) return;
  const phrase = a.mots.length > 1 ? " " + a.t : "";
  for (const e of entrees) {
    let s = 0;
    for (const w of a.mots) { const p = poids(e, w); if (!p) { s = 0; break; } s += p; }
    if (!s) continue;
    s /= a.mots.length;
    if (e.T === " " + a.t + " ") s += 40; else if (e.T.startsWith(" " + a.t)) s += 14;
    if (phrase) s += e.T.includes(phrase) ? 12 : e.X.includes(phrase) ? 6 : 0;
    s -= malus + Math.min(3, e.X.length / 2500); // à égalité, le passage court (donc précis) d'abord
    const x = r.get(e);
    if (x === undefined || s > x) r.set(e, s);
  }
}
const trier = (r) => [...r].sort((a, b) => b[1] - a[1]).map(([e, s]) => ({ e, s }));
const racines = (l) => [...new Map(l.flatMap((a) => a.mots).map((w) => [w.r, { r: w.r, exact: w.exact }])).values()];

/** Cherche q dans des entrées préparées : { l: [{ e, s }] du meilleur au moins bon, mots: racines à surligner, aussi: [équivalences], corrige: texte cherché à la place ou "",
    absents: [mots que les cours n'emploient pas, écartés], proche: vrai si aucun passage ne réunit tous les mots }. */
export function chercher(entrees, q) {
  const a = analyser(q), vide = { l: [], mots: [], aussi: [], corrige: "", absents: [], proche: false };
  if (!a.mots.length || a.t.length < 2) return vide;
  const essai = (b) => {
    const r = new Map(), v = variantes(b.t).map(([t, y]) => [analyser(t), y]), aussi = [];
    passer(entrees, b, 0, r);
    for (const [c, y] of v) { const n = r.size; passer(entrees, c, 3, r); if (r.size > n) aussi.push(y); }
    return { l: trier(r), mots: racines([b, ...v.map(([c]) => c)]), aussi };
  };
  const direct = essai(a);
  if (direct.l.length) return { ...vide, ...direct };
  const connu = (w) => (w.exact ? entrees.some((e) => e.T.includes(" " + w.m + " ") || e.X.includes(" " + w.m + " ")) : entrees.some((e) => e.T.includes(w.r) || e.X.includes(w.r) || e.K.includes(" " + w.r)));
  const inconnus = a.mots.filter((w) => !connu(w)), c = corriger(entrees, a, inconnus);
  if (c) { const r = essai(analyser(c)); if (r.l.length) return { ...vide, ...r, corrige: afficher(entrees, c) }; }
  if (a.mots.length < 2) return vide;
  if (inconnus.length && inconnus.length < a.mots.length) { // le reste de la recherche, sans les mots que les cours n'emploient pas
    const r = chercher(entrees, a.mots.filter((w) => !inconnus.includes(w)).map((w) => w.m).join(" "));
    return { ...r, absents: inconnus.map((w) => w.m) };
  }
  // aucun passage ne réunit tous les mots : ceux qui en réunissent le plus (au moins la moitié)
  const r = new Map();
  let max = 0;
  for (const e of entrees) {
    let n = 0, s = 0;
    for (const w of a.mots) { const p = dedans(e.T, w, 14, 10, 5) + dedans(e.X, w, 4, 3, 1); if (p) { n++; s += p; } }
    if (n < 1 || n * 2 < a.mots.length) continue;
    if (n > max) { max = n; r.clear(); }
    if (n === max) r.set(e, s);
  }
  return { ...vide, l: trier(r), mots: racines([a]), proche: r.size > 0 };
}

/* ---------- Fautes de frappe ---------- */
const vocabulaires = new WeakMap();
function vocabulaire(entrees) {
  let v = vocabulaires.get(entrees);
  if (!v) { v = new Map(); for (const e of entrees) for (const m of (e.T + e.X).split(" ")) if (m.length > 2) v.set(m, (v.get(m) || 0) + 1); vocabulaires.set(entrees, v); }
  return v;
}
/** Nombre de lettres à changer, ajouter, retirer ou intervertir pour passer de a à b ; max + 1 au-delà. */
export function distance(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let p2 = [], p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const l = [i];
    let mini = i;
    for (let j = 1; j <= b.length; j++) {
      const k = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(p[j] + 1, l[j - 1] + 1, p[j - 1] + k);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, p2[j - 2] + 1);
      l.push(d);
      if (d < mini) mini = d;
    }
    if (mini > max) return max + 1;
    p2 = p; p = l;
  }
  return p[b.length];
}
/** « sternocleidomastoidien » → « sterno cleido mastoidien » : mot collé que le cours écrit en plusieurs morceaux. */
function separer(m, v, n = 3) {
  if (v.has(m)) return m;
  if (n < 2 || m.length < 6) return "";
  for (let i = m.length - 3; i >= 3; i--) if (v.has(m.slice(0, i))) { const s = separer(m.slice(i), v, n - 1); if (s) return m.slice(0, i) + " " + s; }
  return "";
}
/** Mot du cours le plus proche ; un mot en cours de frappe se compare aussi au début des mots. */
function proche(m, v) {
  const max = m.length > 6 ? 2 : 1;
  let mieux = "", note = max + 0.5, vu = 0;
  if (m.length < 4) return "";
  for (const [x, n] of v) {
    if (x.length < 4 || (x[0] !== m[0] && x[1] !== m[1])) continue;
    let d = distance(m, x, max);
    if (d > 0 && x.length > m.length) for (const k of [0, 1]) d = Math.min(d, distance(m, x.slice(0, m.length + k), max) + 0.4);
    if (x[0] !== m[0]) d += 0.3;
    if (m.length < 6 && n < 3) d += 0.5; // mot court : seulement vers un mot courant dans les cours
    if (d < note || (d === note && mieux && n > vu)) { mieux = x; note = d; vu = n; }
  }
  return mieux;
}
/** Recherche corrigée, ou "" si aucun mot inconnu des cours n'a de proche voisin. */
function corriger(entrees, a, inconnus) {
  if (!inconnus.length) return "";
  const v = vocabulaire(entrees);
  let change = false;
  const mots = a.t.split(" ").map((m) => {
    if (!inconnus.some((x) => x.m === m)) return m;
    const c = (m.length > 7 && separer(m, v)) || proche(m, v);
    if (c) change = true;
    return c || m;
  });
  return change ? mots.join(" ") : "";
}
/** Mots écrits comme dans les cours, avec leurs accents. */
const afficher = (entrees, t) => t.split(" ").map((m) => {
  for (const e of entrees) for (const [z, s] of [[e.T, e.t], [e.X, e.x]]) if (z.includes(" " + m + " ")) { const { n, pos } = carte(s), i = (" " + n + " ").indexOf(" " + m + " "); return s.slice(pos[i], pos[i + m.length - 1] + 1).toLowerCase(); }
  return m;
}).join(" ");

/* ---------- Affichage ---------- */
/** Places des mots trouvés dans un texte : [[début, fin]…], dans l'ordre et sans chevauchement ; le mot entier est pris. */
export function reperer(texte, mots) {
  const { n, pos } = carte(texte), l = [], longs = mots.filter((w) => w.r.length > 1);
  for (const { r, exact: tel } of longs.length ? longs : mots) for (let i = n.indexOf(r); i >= 0; i = n.indexOf(r, i + 1)) {
    let d = i, f = i + r.length;
    const debut = !d || n[d - 1] === " ";
    if (tel ? !debut || (f < n.length && n[f] !== " ") : !debut && r.length < 4) continue;
    if (!tel) { while (d && n[d - 1] !== " ") d--; while (f < n.length && n[f] !== " ") f++; }
    l.push([pos[d], pos[f - 1] + 1]);
  }
  l.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const r = [];
  for (const [d, f] of l) { const p = r[r.length - 1]; if (p && d < p[1]) p[1] = Math.max(p[1], f); else r.push([d, f]); }
  return r;
}
/** Texte découpé pour l'affichage : [[morceau, trouvé]…]. */
export function morceaux(texte, mots) {
  const t = String(texte ?? ""), r = [];
  let i = 0;
  for (const [d, f] of reperer(t, mots)) { if (d > i) r.push([t.slice(i, d), false]); r.push([t.slice(d, f), true]); i = f; }
  if (i < t.length) r.push([t.slice(i), false]);
  return r;
}
/** Passage du texte qui réunit le plus de mots cherchés, coupé entre deux mots. */
export function extrait(texte, mots, max = 170) {
  const t = String(texte ?? "").trim();
  if (t.length <= max) return t;
  const l = reperer(t, mots);
  let de = 0, mieux = 0;
  for (const [d] of l) { const dans = l.filter(([a, b]) => a >= d && b <= d + max - 30), n = new Set(dans.map(([a, b]) => simple(t.slice(a, b)))).size; if (n > mieux) { mieux = n; de = d; } }
  let a = Math.max(0, de - 40);
  if (a) { const e = t.indexOf(" ", a); a = e >= 0 && e < de ? e + 1 : de; }
  let b = Math.min(t.length, a + max);
  if (b < t.length) { const e = t.lastIndexOf(" ", b); if (e > a + 40) b = e; }
  return (a ? "… " : "") + t.slice(a, b).replace(/[\s,;:·(«]+$/, "") + (b < t.length ? " …" : "");
}
