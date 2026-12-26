/* Calculs purs de la progression (compte.js s'en sert) : répétition espacée, puis fusion entre l'appareil et le compte.
   Aucune dépendance ; testé par tests/progression.test.mjs. */

/* ---------- Répétition espacée ---------- */
/** Jours avant de revoir une question, selon sa boîte (0 = manquée). */
export const INTERVALLES = [1, 2, 4, 7, 15, 30];
/** Boîte et échéance après une réponse. e = état connu { b, d } ou null ; auj = "AAAA-MM-JJ" ; plusJours(n) = date dans n jours.
    Réponse juste avant l'échéance (série refaite le même jour, question revue en avance) : rien ne bouge. Avant le 22/12/2026, chaque
    réponse juste montait d'une boîte : trois séries à la suite repoussaient une question d'une semaine sans qu'elle soit retenue. */
export function repeter(e, juste, auj, plusJours) {
  if (!juste) return { b: 0, d: plusJours(1) };
  if (e && e.d > auj) return { b: e.b, d: e.d };
  const b = Math.min(5, (e ? e.b : 0) + 1);
  return { b, d: plusJours(INTERVALLES[b]) };
}

/* ---------- Fusion d'un module entre l'appareil et le compte ----------
   base = dernier état commun à l'appareil et au compte. Chaque côté garde ce qu'il a changé depuis cette base ; si la même valeur a
   changé des deux côtés, la version la plus récente l'emporte. Avant le 22/12/2026, l'état le plus récent remplaçait l'autre en entier :
   un téléphone resté ouvert effaçait la séance faite entre-temps sur ordinateur. */
const estObjet = (x) => !!x && typeof x === "object" && !Array.isArray(x);
/** Texte stable d'une valeur (clés triées : Firestore ne rend pas les clés dans l'ordre de l'appareil). */
export const canon = (x) => JSON.stringify(x, (_, v) => (estObjet(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]])) : v));
export const egal = (a, b) => a === b || canon(a) === canon(b);
/* Fiche datée (carte, technique, meilleur résultat d'un jeu) : elle change d'un bloc, jamais champ par champ. */
const fiche = (x) => estObjet(x) && ("d" in x || "v" in x) && !Object.values(x).some(estObjet);
/* Liste d'éléments distincts (identifiants, résultats d'examens blancs) : fusionnée élément par élément. */
const ensemble = (l) => Array.isArray(l) && l.every((x) => typeof x === "string" || estObjet(x));
const cle = (x) => (typeof x === "string" ? x : canon(x));
const parDate = (d) => String(d).replace(/^(\d{2})\/(\d{2})\/(\d{4})$/, "$3-$2-$1"); // « 22/12/2026 » ou « 2026-12-22 »

function fusionListe(base, a, b, aRecent) {
  const B = new Set((ensemble(base) ? base : []).map(cle)), A = new Set(a.map(cle)), C = new Set(b.map(cle)), vus = new Set(), r = [];
  for (const x of aRecent ? [...a, ...b] : [...b, ...a]) {
    const k = cle(x);
    // gardé s'il est des deux côtés, ou ajouté d'un seul (absent de la base) ; présent dans la base et retiré d'un côté : retiré
    if (!vus.has(k) && ((A.has(k) && C.has(k)) || !B.has(k))) { vus.add(k); r.push(x); }
  }
  return r.length && r.every((x) => estObjet(x) && x.d) ? r.sort((x, y) => parDate(x.d).localeCompare(parDate(y.d))) : r;
}
/** Fusion de deux valeurs ; undefined = absente. aRecent : a l'emporte quand les deux ont changé la même valeur. */
export function fusion3(base, a, b, aRecent) {
  if (egal(a, b)) return a;
  if (base !== undefined) { if (egal(a, base)) return b; if (egal(b, base)) return a; }
  if (a === undefined) return b;
  if (b === undefined) return a;
  if (estObjet(a) && estObjet(b) && !fiche(a) && !fiche(b)) {
    const B = estObjet(base) ? base : {}, r = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const v = fusion3(B[k], a[k], b[k], aRecent); if (v !== undefined) r[k] = v; }
    return r;
  }
  if (ensemble(a) && ensemble(b)) return fusionListe(base, a, b, aRecent);
  return aRecent ? a : b;
}
/** État d'un module fusionné. t = date de dernière modification ; elle dépasse les deux autres quand l'appareil doit reprendre le résultat. */
export function fusionModule(base, local, compte) {
  const tl = Number(local.t) || 0, tc = Number(compte.t) || 0, sans = ({ t, ...x }) => x;
  const r = fusion3(estObjet(base) ? sans(base) : undefined, sans(local), sans(compte), tl >= tc);
  return { ...r, t: egal(r, sans(local)) ? tl : Math.max(tl, tc) + 1 };
}
/** Pourcentages de maîtrise, { <outil>: [%, date de la dernière réponse prise en compte] } : pour chaque outil, le plus récent des deux ; à date
    égale, celui qui a changé depuis la base (dernier état commun). Antérieur à la remise à zéro de l'outil (remise(id), ms) : retiré. */
export function fusionMaitrises(base, a, b, remise = () => 0) {
  const r = {}, bon = (x, id) => (Array.isArray(x) && x.length === 2 && x.every(Number.isFinite) && x[0] >= 0 && x[0] <= 100 && x[1] >= remise(id) ? x : null);
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = bon(a[id], id), y = bon(b[id], id), v = !x ? y : !y ? x : x[1] !== y[1] ? (x[1] > y[1] ? x : y) : egal(x, base[id]) ? y : x;
    if (v) r[id] = v;
  }
  return r;
}
/** Notes personnelles, { <clé>: { d (ms), x (texte), … } } : chacune suit sa dernière modification, et une note modifiée l'emporte sur sa suppression ailleurs.
    Modifiée des deux côtés depuis la base : aucun texte n'est perdu, le plus ancien s'ajoute à la suite du plus récent. */
export function fusionNotes(base, a, b, max = 1500) {
  const r = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k], y = b[k], z = base[k], v = fusion3(z, x, y, (Number(x?.d) || 0) >= (Number(y?.d) || 0));
    if (v === undefined) continue;
    const autre = v === x ? y : x, double = x && y && !egal(x, y) && !egal(x, z) && !egal(y, z) && !String(v.x).includes(String(autre.x).trim());
    r[k] = double ? { ...v, x: (v.x + "\n\n" + autre.x).slice(0, max), d: Math.max(Number(x.d) || 0, Number(y.d) || 0) + 1 } : v;
  }
  return r;
}
/** Ce qui a changé depuis la base : [[chemin, "poser" | "retirer" | "ajouter" | "oter", valeur]]. Seules ces valeurs partent vers le compte :
    une écriture ne touche jamais ce qu'un autre appareil a modifié ailleurs dans le même module. */
export function correctif(base, etat, chemin = []) {
  const r = [];
  for (const k of new Set([...Object.keys(base), ...Object.keys(etat)])) {
    const a = base[k], b = etat[k], c = [...chemin, k];
    if (egal(a, b)) continue;
    if (b === undefined) { r.push([c, "retirer"]); continue; }
    if (estObjet(a) && estObjet(b) && !fiche(a) && !fiche(b) && chemin.length < 4) { r.push(...correctif(a, b, c)); continue; }
    if (ensemble(a) && ensemble(b)) {
      const A = new Set(a.map(cle)), B = new Set(b.map(cle)), plus = b.filter((x) => !A.has(cle(x))), moins = a.filter((x) => !B.has(cle(x)));
      if (plus.length && !moins.length) { r.push([c, "ajouter", plus]); continue; }
      if (moins.length && !plus.length) { r.push([c, "oter", moins]); continue; }
    }
    r.push([c, "poser", b]);
  }
  return r;
}
