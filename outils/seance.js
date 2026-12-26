/* Calculs purs des séances (reviser.js compose, revision.js joue) : choix des questions, adresse de partage, bilan, points faibles.
   Aucune dépendance ; testé par tests/seance.test.mjs. Question = { o: outil, q: identifiant, ch: chapitre, e: révision connue ou null }. */

/** Questions d'une sélection. index = indexBanque() ; choix = Map outil → Set de chapitres ; revisions = C.revisionsLocales() ; marques = Set « outil|question ».
    filtre : toutes | neuves (jamais vues) | manquees (dernière réponse fausse) | marquees ; annales = seulement ce qui est déjà tombé. */
export function candidats(index, choix, { revisions = {}, marques = new Set(), filtre = "toutes", annales = false } = {}) {
  const l = [];
  for (const [o, chs] of choix) {
    const x = index[o];
    if (!x) continue;
    for (const ch of chs) for (const q of x.q[ch] || []) {
      const e = revisions[o + "|" + q] || null;
      if (annales && !x.a.has(q)) continue;
      if (filtre === "neuves" ? e : filtre === "manquees" ? !e || e.j : filtre === "marquees" ? !marques.has(o + "|" + q) : false) continue;
      l.push({ o, q, ch, e });
    }
  }
  return l;
}

const melanger = (l, alea) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Ordre de travail : d'abord les questions manquées, puis jamais vues, puis à échéance, enfin les autres (les plus anciennes d'abord). */
const rang = (x, jour) => (!x.e ? 1 : !x.e.j ? 0 : x.e.d <= jour ? 2 : 3 + Math.min(0.9, (Date.parse(x.e.d) - Date.parse(jour)) / 864e5 / 60 || 0));
/** Choisit n questions (0 = toutes) réparties entre les chapitres, à tour de rôle. examen : tirage au sort sans priorité, ordre mélangé. */
export function choisir(liste, n, { examen = false, jour = "9999-12-31", alea = Math.random } = {}) {
  const groupes = new Map();
  for (const x of melanger(liste, alea)) { const k = x.o + "|" + x.ch; if (!groupes.has(k)) groupes.set(k, []); groupes.get(k).push(x); }
  if (!examen) for (const g of groupes.values()) g.sort((a, b) => rang(a, jour) - rang(b, jour));
  const files = melanger([...groupes.values()], alea), max = n > 0 ? Math.min(n, liste.length) : liste.length, r = [];
  while (r.length < max) for (const f of files) if (f.length && r.length < max) r.push(f.shift());
  return examen ? melanger(r, alea) : r;
}

/* ---------- Partage ----------
   Adresse courte, sans serveur : « hematologie.pl1.pl2~physio-sn.og1 ». Identifiants : lettres, chiffres et tirets. */
const SUR = /^[A-Za-z0-9-]{1,80}$/, MAX_PARTAGE = 120;
export function coder(l) {
  const g = new Map();
  for (const { o, q } of l.slice(0, MAX_PARTAGE)) if (SUR.test(o) && SUR.test(q)) { if (!g.has(o)) g.set(o, []); g.get(o).push(q); }
  return [...g].map(([o, qs]) => [o, ...qs].join(".")).join("~");
}
export function decoder(code) {
  const l = [], vus = new Set();
  for (const part of String(code || "").split("~")) {
    const [o, ...qs] = part.split(".");
    if (!SUR.test(o)) continue;
    for (const q of qs) if (SUR.test(q) && !vus.has(o + "|" + q) && l.length < MAX_PARTAGE) { vus.add(o + "|" + q); l.push({ o, q }); }
  }
  return l;
}

/* ---------- Bilan ---------- */
/** Résultats par chapitre, du plus faible au plus fort : [{ o, ch, n, ok }]. res[i] = true (juste), false (faux), autre (sans réponse, compté faux). */
export function parChapitre(l, res) {
  const g = new Map();
  l.forEach((x, i) => { const k = x.o + "|" + (x.ch || ""); if (!g.has(k)) g.set(k, { o: x.o, ch: x.ch || "", n: 0, ok: 0 }); const y = g.get(k); y.n++; if (res[i] === true) y.ok++; });
  return [...g.values()].sort((a, b) => a.ok / a.n - b.ok / b.n || b.n - a.n);
}
/** Chapitres les moins réussis (dernière réponse à chaque question) : au moins min réponses et moins de seuil justes ; [{ o, ch, vues, justes, total }]. */
export function pointsFaibles(index, revisions, { min = 4, seuil = 0.75, garder = () => true } = {}) {
  const g = new Map();
  for (const e of Object.values(revisions)) {
    if (!e || !e.ch || !garder(e) || !index[e.o] || !index[e.o].q[e.ch]) continue;
    const k = e.o + "|" + e.ch;
    if (!g.has(k)) g.set(k, { o: e.o, ch: e.ch, vues: 0, justes: 0, total: index[e.o].q[e.ch].length });
    const x = g.get(k); x.vues++; if (e.j) x.justes++;
  }
  return [...g.values()].filter((x) => x.vues >= min && x.justes / x.vues < seuil).sort((a, b) => a.justes / a.vues - b.justes / b.vues || b.vues - a.vues);
}
/** Résultats de tout le groupe, du moins réussi au mieux réussi : membres = [révisions d'un membre] ; une question ou un chapitre compte dès min membres.
    { questions: [{ o, q, ch, membres, essais, justes }], chapitres: [{ o, ch, membres, essais, justes }] }. */
export function bilanGroupe(membres, min = 3) {
  const qs = new Map(), chs = new Map();
  for (const revs of membres) {
    const vus = new Set();
    const noter = (g, k, x, n, ok) => { if (!g.has(k)) g.set(k, { ...x, membres: 0, essais: 0, justes: 0 }); const y = g.get(k); y.essais += n; y.justes += ok; if (!vus.has(k)) { vus.add(k); y.membres++; } };
    for (const e of Object.values(revs || {})) {
      if (!e || !e.o || !e.q) continue;
      const n = Math.max(1, Number(e.n) || 1), ok = Math.min(n, Number.isFinite(Number(e.ok)) ? Math.max(0, Number(e.ok)) : e.j ? 1 : 0);
      noter(qs, "q|" + e.o + "|" + e.q, { o: e.o, q: e.q, ch: e.ch || "" }, n, ok);
      if (e.ch) noter(chs, "c|" + e.o + "|" + e.ch, { o: e.o, ch: e.ch }, n, ok);
    }
  }
  const trier = (g) => [...g.values()].filter((x) => x.membres >= min).sort((a, b) => a.justes / a.essais - b.justes / b.essais || b.membres - a.membres);
  return { questions: trier(qs), chapitres: trier(chs) };
}
/** Avancement d'un outil d'après la dernière réponse à chaque question : { total, justes, manquees, neuves }. */
export function avancement(index, outil, revisions) {
  const r = { total: 0, justes: 0, manquees: 0, neuves: 0 };
  for (const l of Object.values(index[outil]?.q || {})) for (const q of l) { const e = revisions[outil + "|" + q]; r.total++; r[!e ? "neuves" : e.j ? "justes" : "manquees"]++; }
  return r;
}
/** « 12:05 », « 1:02:05 ». */
export const horloge = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };
/** « 45 s », « 12 min », « 1 h 05 ». */
export const duree = (s) => { s = Math.max(0, Math.round(s)); if (s < 60) return s + " s"; const m = Math.round(s / 60); return m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + String(m % 60).padStart(2, "0") : ""); };
