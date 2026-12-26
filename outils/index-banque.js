/* Index des questions de tous les modules et lien de chaque question vers le passage du cours. Aucune dépendance : utilisé par compte.js, l'accueil et revision.js.
   banque.json est refait à partir des données des modules par node .github/versions.js (.github/index.js). */
/** Clé d'une question écrite dans l'admin (même calcul que contenu.html). */
export const cleQ = (t) => { let h = 5381; for (const c of String(t)) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return "q" + h.toString(36); };
const ICI = new URL("./", import.meta.url);

let index = null;
/** Index des questions : { <outil>: { t, c: [[chapitre, nom, court]], q: { <chapitre>: [id] }, a: Set(annales), l: Map(id → [adresse, titre]) } } ; {} si indisponible. */
export function indexBanque() {
  return (index ||= fetch(new URL("banque.json?v=cc80567f", ICI)).then((r) => { if (!r.ok) throw new Error("banque " + r.status); return r.json(); }).then((d) => {
    const res = {};
    for (const [o, x] of Object.entries(d)) {
      const q = {}, l = new Map();
      for (const [ch, s] of Object.entries(x.q)) {
        q[ch] = s ? s.split(" ") : [];
        const f = x.f && x.f[ch] ? x.f[ch].split(" ") : [];
        q[ch].forEach((id, i) => { const b = f[i] && f[i] !== "-" && x.b[+f[i]]; if (b) l.set(id, b); });
      }
      res[o] = { t: x.t, c: x.c, q, a: new Set(x.a ? x.a.split(" ") : []), l };
    }
    return res;
  }).catch((e) => { index = null; console.warn("Index des questions indisponible :", e.message); return {}; }));
}

const A_FICHES = new Set(["hematologie", "physio-sn", "anat-snc", "anat-snc-p2", "physio-endoc", "anat-msq", "histoire-concept"]);
/** Passage du cours qui répond à une question : [adresse depuis outils/, titre]. bloc = [clé, titre] de l'index, sinon le chapitre entier. */
export function lienCours(outil, ch, bloc) {
  if (outil === "duodenum" || outil === "estomac") return bloc ? [`${outil}.html#${bloc[0]}`, bloc[1]] : ch ? [`${outil}.html#cat-${ch}`, ""] : null;
  if (A_FICHES.has(outil)) return bloc ? [`${outil}.html#fiches/${bloc[0]}`, bloc[1]] : ch ? [`${outil}.html#fiches/${ch}`, ""] : null;
  if (outil === "me-revision") return bloc ? [`me-revision.html#fiche/${bloc[0]}`, bloc[1]] : ch ? [`me-revision.html#fiche/c-${ch}`, ""] : null;
  if (outil === "biophysique") return ch ? [`biophysique.html#resume/${ch}`, ""] : null;
  if (outil === "cranien") return bloc ? [`cranien.html#${bloc[0]}`, bloc[1]] : [`cranien.html#${ch && ch !== "techniques" ? "theorie/" + ch : "techniques"}`, ""];
  return null;
}
