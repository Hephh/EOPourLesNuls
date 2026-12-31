// Index du site, tirés des données des modules (lancé par versions.js avant chaque commit ; un test vérifie qu'ils sont à jour) :
// - outils/banque.json : les questions de chaque module, par chapitre (séance sur mesure, points faibles) ;
// - outils/recherche.json : le texte des fiches, annales, lexiques, techniques et questions (recherche dans tous les cours).
// Nouveau module : l'ajouter à MODULES (fichiers à lire, variable globale), à OUTILS et à outils/banque.js.
const fs = require("fs"), path = require("path"), vm = require("vm");
const RACINE = path.join(__dirname, ".."), DOSSIER = path.join(RACINE, "outils");

const MODULES = {
  hematologie: ["HEMATO", "donnees", "cas", "lexique", "aides", "schemas", "fiches"],
  "physio-sn": ["PHYSIOSN", "donnees", "annales", "lexique", "schemas", "fiches"],
  "anat-snc": ["ANATSNC", "donnees", "annales", "lexique", "schemas", "fiches"],
  "anat-snc-p2": ["ANATSNC2", "donnees", "annales", "lexique", "schemas", "fiches"],
  "physio-endoc": ["PHYSIOENDOC", "donnees", "annales", "lexique", "schemas", "fiches"],
  "anat-msq": ["ANATMSQ", "donnees", "muscles", "annales", "lexique", "schemas", "fiches"],
  "histoire-concept": ["HISTOIRE", "donnees", "annales", "lexique", "fiches", "frise"],
  biophysique: ["BIOPHY", "donnees", "lexique"],
  cranien: ["CRANIEN", "donnees"],
  duodenum: ["DUODENUM", "donnees"],
  estomac: ["ESTOMAC", "donnees"],
  "me-revision": ["CONTENT", "content", "fiches", "qcm"],
  tog: ["TOG_BASE", "techniques", "techniques-p1"],
};

/** Données d'un module : ses scripts classiques exécutés dans une fausse page. */
function donnees(id, racine = DOSSIER) {
  const [globale, ...fichiers] = MODULES[id];
  const w = { document: { documentElement: { dataset: {} }, addEventListener() {}, querySelector: () => null }, localStorage: { getItem: () => null, setItem() {} }, console };
  w.window = w; vm.createContext(w);
  for (const f of fichiers) vm.runInContext(fs.readFileSync(path.join(racine, id, f + ".js"), "utf8"), w, { filename: id + "/" + f + ".js" });
  return w[globale];
}

const ENTITES = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", eacute: "é", rarr: "→", larr: "←", times: "×", deg: "°", hellip: "…", laquo: "«", raquo: "»" };
/** Texte seul d'un fragment HTML : cellules et paragraphes séparés par « · », renvois [[id|texte]] remplacés par leur texte. */
function texte(h) {
  return String(h ?? "").replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, "$1").replace(/\[\[([^\]]*)\]\]/g, "$1")
    .replace(/<(svg|style|script|button)\b[\s\S]*?<\/\1>/g, " ").replace(/<\/(p|li|td|th|tr|h\d|div|dt|dd|summary|figcaption|thead)>|<br\s*\/?>/g, " · ").replace(/<[^>]+>/g, "")
    .replace(/&(#?\w+);/g, (m, e) => ENTITES[e] ?? (/^#\d+$/.test(e) ? String.fromCodePoint(+e.slice(1)) : m))
    .replace(/[\s\u00a0\u202f]+/g, " ").replace(/\s*\n\s*/g, " ").replace(/([:;,.!?])(\s*·)+/g, "$1").replace(/(\s*·\s*)+/g, " · ").replace(/^[\s·]+|[\s·]+$/g, "");
}
const joindre = (...l) => l.flat().map(texte).filter(Boolean).join(" · ");

const questionsDe = (H) => (typeof H.questions === "function" ? H.questions() : H.quiz || H.qcm || []);
/** Annale (ou cas clinique) : ce qui est déjà tombé. */
const estAnnale = (q) => q.src === "cas" || q.src === "an" || (q.src === "props" && /^v-x\d+$/.test(q.id));

/* Bloc de fiche qui répond à une question : lien écrit dans les données quand il existe (bloc du module viscéral, muscle, annale citée par un bloc),
   sinon le bloc du même chapitre qui partage les mots les plus rares avec l'énoncé, la bonne réponse et la correction. Aucun bloc assez proche : null. */
const MOTS_VIDES = new Set("avec dans pour plus moins sans sous elle elles leur leurs cette sont etre avoir fait entre vers chez deux trois quatre cinq quel quelle quels quelles lequel laquelle parmi selon toute toutes tous tout reponse reponses exacte exactes inexacte juste fausse vrai faux question donner citer decrire nommer definir comment pourquoi quand aussi mais donc ainsi alors comme autre autres meme memes peut peuvent doit doivent seul seule".split(" "));
const mots = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").split(/[^a-z0-9α-ω]+/).filter((m) => m.length > 3 && !MOTS_VIDES.has(m)).map((m) => (m.length > 4 ? m.replace(/(?:es|s|x)$/, "") : m));
/** Blocs d'une fiche de M.E. : un par intertitre, mêmes identifiants que dans me-revision/app.js (BL) ; l'introduction = « c-<catégorie> ». */
function blocsMe(H, ch) {
  let n = 0;
  return (H.fiches[ch] || "").split(/(?=<h3>)/).map((p) => { const m = /^<h3>([\s\S]*?)<\/h3>([\s\S]*)$/.exec(p); return m ? { id: ch + "-" + n++, t: m[1], h: m[2] } : { id: "c-" + ch, t: "", h: p }; }).filter((b) => texte(b.h));
}
/** Ostéopathie crânienne : blocs de la théorie (#theorie/<chapitre>/<rang>) et techniques (#techniques/<numéro>). */
const blocsCranien = (H) => ({ ...Object.fromEntries(H.theorie.map((c) => [c.id, { blocs: (c.blocs || []).map((b, i) => ({ id: "theorie/" + c.id + "/" + (i + 1), t: b.t, h: b.h, nom: c.nom + " : " + b.t })) }])),
  techniques: { blocs: H.techniques.map((t) => ({ id: "techniques/" + t.n, t: t.court || t.titre, h: Object.values(t).flat().filter((x) => typeof x === "string").join(" ") })) } });
function relier(H) {
  const fiches = H.theorie ? blocsCranien(H) : H.titre ? H.fiches || {} : H.chapters ? Object.fromEntries(H.chapters.map((c) => [c.id, { blocs: blocsMe(H, c.id).filter((b) => b.t) }])) : {};
  const blocs = Object.entries(fiches).flatMap(([ch, f]) => (f.blocs || []).map((b) => ({ ch, id: b.id, titre: b.nom || b.t, mu: b.mu, an: b.an || [], t: new Set(mots(texte(b.t))), m: new Set(mots(texte(b.t) + " " + joindre(b.h, (b.n || []).map((n) => n[1])))) })));
  if (!blocs.length) return () => null;
  const df = {}; for (const b of blocs) for (const m of b.m) df[m] = (df[m] || 0) + 1;
  const idf = (m) => Math.log((blocs.length + 1) / ((df[m] || 0) + 0.5));
  return (q) => {
    if (q.mu) return blocs.find((b) => [].concat(b.mu || []).includes(q.mu)) || null;
    if (H.theorie) { // tableaux des biseaux et des foramens ; numéro de technique écrit dans l'énoncé
      if (H.biseaux.some((b) => b.id === q.id)) return { ch: q.ch, id: "theorie/biseaux", titre: "Biseaux des sutures" };
      if (H.pivots.some((x) => x[0] === q.id)) return { ch: q.ch, id: "theorie/biseaux", titre: "Biseaux des sutures" };
      if (H.reperes.some((x) => x[0] === q.id)) return { ch: q.ch, id: "theorie/points", titre: "Points craniométriques" };
      if (H.foramens.some((f) => f.id === q.id)) return { ch: q.ch, id: "theorie/foramens", titre: "Foramens et contenu" };
      const n = (/\((\d{2})\)/.exec(q.q) || [])[1], t = n && blocs.find((b) => b.id === "techniques/" + n);
      if (t) return t;
    }
    const cas = q.cas && blocs.filter((b) => b.an.includes(q.cas.id)), l = cas && cas.length ? cas : blocs.filter((b) => b.ch === q.ch);
    const enonce = new Set(mots(texte(q.q))), appui = new Set([...mots(joindre(q.o.filter((x) => x[1]).map((x) => x[0]))), ...mots(joindre(q.e, q.ex, q.r))]);
    const note = (b) => { let s = 0; for (const m of new Set([...enonce, ...appui])) if (b.m.has(m)) s += idf(m) * (enonce.has(m) ? 1.4 : 1) * (b.t.has(m) ? 2.2 : 1); return s / Math.pow(b.m.size + 25, 0.35); };
    const n = l.map((b) => [note(b), b]).sort((x, y) => y[0] - x[0]);
    return n.length && (n[0][0] >= 1.1 || (cas && cas.length)) ? n[0][1] : null;
  };
}
/** Questions par chapitre : { t (titre), c: [[id, nom, nom court]], q: { <chapitre>: "id id…" }, a: "annales", b: { <chapitre>: ["bloc bloc…", { …}] } }.
    f : bloc de fiche de chaque question, { <chapitre>: "3 0 - 2…" } (même ordre que q, « - » : aucun), numéros dans b = [[chapitre/bloc, titre]]. */
function banque() {
  const r = {};
  for (const id of Object.keys(MODULES)) {
    const H = donnees(id), qs = questionsDe(H);
    if (!qs.length) continue;
    const chs = H.chapters ? H.chapters.map((c) => [c.id, c.name, c.short || c.name]) : Object.entries(H.chapitres).map(([k, n]) => [k, n, (H.courts || {})[k] || n]);
    const q = Object.fromEntries(chs.map(([k]) => [k, []])), f = Object.fromEntries(chs.map(([k]) => [k, []])), b = [], rang = {}, bloc = relier(H);
    const numero = (cle, titre) => { if (!(cle in rang)) { rang[cle] = b.length; b.push([cle, texte(titre)]); } return rang[cle]; };
    const page = id === "duodenum" || id === "estomac" ? fs.readFileSync(path.join(DOSSIER, id + ".html"), "utf8") : "", titreDe = (x) => (new RegExp('id="' + x + '"[^>]*>[\\s\\S]*?<h[23][^>]*>([\\s\\S]*?)</h[23]>').exec(page) || [])[1];
    for (const x of qs) {
      q[x.ch].push(x.id);
      if (page) { const t = x.b && titreDe(x.b); f[x.ch].push(t ? numero(x.b, t) : "-"); continue; }
      const y = bloc(x);
      f[x.ch].push(y ? numero(H.titre && !H.theorie ? y.ch + "/" + y.id : y.id, y.titre) : "-");
    }
    const lier = (o) => Object.fromEntries(Object.entries(o).map(([k, l]) => [k, l.join(" ")]));
    r[id] = { t: H.titre || "Révision M.E.", c: chs, q: lier(q), a: qs.filter(estAnnale).map((x) => x.id).join(" ") };
    if (b.length) Object.assign(r[id], { b, f: lier(f) });
  }
  return r;
}

/** Texte de chaque module : { <module>: [[type, chapitre, identifiant, titre, texte, adresse?]] }.
    Types : f fiche, l lexique, a annale ou cas, q question, t technique, d bloc d'un module viscéral, r autre page (l'adresse est alors donnée). */
function recherche() {
  const r = {};
  for (const id of Object.keys(MODULES)) {
    const H = donnees(id), l = [], mettre = (type, ch, cle, titre, txt, adresse) => { const e = [type, ch || "", cle, texte(titre), texte(txt)]; if (adresse) e.push(adresse); if (e[3]) l.push(e); };
    if (id === "tog") {
      const annee = Object.fromEntries(H.chapitres.map((c) => [c.id, (c.annee || "P2").toLowerCase()]));
      for (const t of H.techniques) mettre("t", t.ch, t.id, t.titre, joindre([t.art, t.type].filter(Boolean).join(", "), "Patient : " + t.patient, "Praticien : " + t.praticien, t.mains, t.temps, "Action : " + t.action, t.pieges || [], t.variante || "", t.repere || ""), "?annee=" + annee[t.ch] + "#t-" + t.id);
      r[id] = l;
      continue;
    }
    // fiches : un bloc par entrée (modules récents), page entière par chapitre (M.E.), blocs écrits dans la page (viscéral)
    if (H.titre) for (const [ch, f] of Object.entries(H.fiches || {})) for (const b of f.blocs) mettre("f", ch, b.id, b.t, joindre(b.h, (b.n || []).map((n) => n[1])));
    if (id === "me-revision") for (const c of H.chapters) {
      for (const b of blocsMe(H, c.id)) mettre("r", c.id, b.id, c.name + (b.t ? " : " + texte(b.t) : ""), b.h, "#fiche/" + b.id);
    }
    if (id === "duodenum" || id === "estomac") {
      const page = fs.readFileSync(path.join(DOSSIER, id + ".html"), "utf8");
      for (const m of page.matchAll(/<article class="dbloc" id="([\w-]+)" data-ch="([\w-]+)">([\s\S]*?)<\/article>/g)) { const t = /<h[23][^>]*>([\s\S]*?)<\/h[23]>/.exec(m[3]); mettre("d", m[2], m[1], t ? t[1] : m[1], m[3].replace(t ? t[0] : "", "")); }
    }
    if (id === "biophysique") {
      for (const [ch, p] of Object.entries(H.essentiel)) mettre("r", ch, "essentiel-" + ch, H.chapitres[ch], joindre(p), "#resume/" + ch);
      for (const a of H.annales) mettre("a", a.ch, a.id, a.q, a.r, "#annales");
      for (const [cle, ch, titre, tete, lignes] of H.tableaux) mettre("r", ch, cle, titre, joindre(tete.join(", "), lignes.map((x) => x.join(" : "))), "#resume/" + ch);
    }
    if (id === "cranien") {
      for (const t of H.techniques) mettre("t", "techniques", String(t.n), t.titre + " (" + (H.groupes.find((g) => g.id === t.g) || {}).nom + ")", joindre(t.axes || [], Object.entries(t).filter(([k, v]) => !["n", "g", "titre", "court", "axes"].includes(k) && (typeof v === "string" ? /\s/.test(v) : Array.isArray(v) && v.every((x) => typeof x === "string"))).map(([, v]) => v).flat()), "#techniques/" + t.n);
      for (const c of H.theorie) for (const [i, b] of (c.blocs || []).entries()) mettre("r", c.id, "theorie-" + c.id + "-" + (i + 1), c.nom + " : " + b.t, b.h, "#theorie/" + c.id + "/" + (i + 1));
      for (const f of H.foramens) mettre("r", "nerfs", f.id, f.nom, "Contenu : " + f.c + " · " + f.os, "#theorie/foramens");
      for (const p of H.points) mettre("r", "bases", "pt-" + p.id, p.nom, p.d, "#theorie/points");
    }
    if (id === "histoire-concept") {
      for (const e of H.frise) mettre("r", e.ch, "fr-" + e.id, e.d + " : " + e.t, e.x, "#frise");
      for (const p of H.personnes) mettre("r", p.ch, "pe-" + p.id, p.n + (p.v ? " (" + p.v + ")" : ""), joindre(p.r, p.l), "#frise");
      for (const c of H.citations) mettre("r", c.ch, "ci-" + c.id, "« " + c.t + " »", joindre((H.personnes.find((p) => p.id === c.qui) || { n: "Citation du cours" }).n, c.i), "#frise");
    }
    // annales et cas cliniques : énoncé, puis chaque question et sa réponse
    if (H.titre && id !== "biophysique") for (const c of H.cas || []) {
      const numero = /Question \d+/.test(c.t || ""), titre = numero || !c.t ? c.sc || c.en : c.t; // « Sujet 1 · Question 2 » ne dit rien du contenu
      mettre("a", c.ch, c.id, texte(titre).replace(/\.$/, ""), joindre([c.t, c.sc, c.en].filter((x) => x && x !== titre), c.qs.map((q) => q.q + " " + q.r)));
    }
    // lexique ; « ~ » : autres façons d'écrire le terme, cherchées mais pas affichées
    for (const t of H.lexique || H.terms || []) {
      if (!Array.isArray(t)) {
        const autres = [t.syn, ...(t.v || [])].filter((v) => v && v.toLowerCase() !== t.t.toLowerCase());
        mettre("l", t.ch, t.id, t.t, joindre(t.d, H.terms ? "" : t.s, t.r, t.c, t.m, t.a, t.ex) + (autres.length ? " ~ " + autres.join(", ") : "")); // M.E. (terms) : s = clé du schéma
        continue;
      }
      // [terme, catégorie, définition] (duodénum, onglet « Digestion ») ou [terme, définition] (crânien)
      const def = t.length > 2 ? t[2] : t[1];
      mettre("l", id === "duodenum" ? "digestion" : "", texte(t[0]), t[0], def, (id === "cranien" ? "#theorie/lexique/" : "#lexique/") + encodeURIComponent(t[0]));
    }
    for (const q of questionsDe(H)) { const ok = q.o.map((x, i) => (Array.isArray(x) ? [x[0], x[1]] : [x, i === 0])).filter((x) => x[1]).map((x) => x[0]); mettre("q", q.ch, q.id, q.q, joindre(q.src === "props" ? "" : ok.join(" ; "), q.e || q.ex || "")); }
    r[id] = l;
  }
  return r;
}

/** Contenu attendu des fichiers d'index, { <chemin>: texte } : une ligne par module (banque) ou par entrée (recherche), pour des différences lisibles. */
function calculer() {
  const lignes = (o, f) => "{\n" + Object.entries(o).map(([k, v]) => JSON.stringify(k) + ":" + f(v)).join(",\n") + "\n}\n";
  return { "outils/banque.json": lignes(banque(), JSON.stringify), "outils/recherche.json": lignes(recherche(), (l) => "[\n" + l.map((x) => JSON.stringify(x)).join(",\n") + "\n]") };
}
/** Écrit les index qui ont changé ; rend la liste de leurs noms. verifier : ne rien écrire. */
function mettreAJour(verifier) {
  const change = [];
  for (const [f, t] of Object.entries(calculer())) { const c = path.join(RACINE, f); if (!fs.existsSync(c) || fs.readFileSync(c, "utf8") !== t) { change.push(f); if (!verifier) fs.writeFileSync(c, t); } }
  return change;
}
module.exports = { MODULES, donnees, texte, banque, recherche, calculer, mettreAJour };
if (require.main === module) { const l = mettreAJour(process.argv.includes("--verifier")); console.log(l.length ? "Index " + (process.argv.includes("--verifier") ? "à mettre à jour" : "mis à jour") + " : " + l.join(", ") : "Index à jour."); }
