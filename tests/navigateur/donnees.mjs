import { ANNEES, INFOS_MATIERES, MATIERES, OUTILS } from "../../outils.js";
import fs from "node:fs";
/* Données de démonstration (personnes inventées). t0 = moment simulé. */
export const ADMIN = "2WA3n1y7a0O103qDwYrqB5y2nTp2",
  MEMBRE = "membreDemo0000000001";
const ts = (ms) => ({ __ts: ms });
const J = 864e5;
export const lundi = (ms) => {
  const d = new Date(ms);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
};
const iso = (d) => {
  const p = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
};
const plus = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export function calendrier(t0) {
  const ev = {};
  let n = 0;
  const l0 = lundi(t0);
  const mod = [
    // jour, début, fin, type, matière, prof, salle, note, état
    [0, "08:30", "10:30", "cours", "Anatomie MSQ", "M. Tibessart", "Amphi A", "", ""],
    [0, "10:45", "12:45", "cours", "Physiologie endocrinienne", "Mme Delmas", "Amphi A", "Néphron", ""],
    [0, "14:00", "17:00", "td", "TOG LPA", "M. Alcoulombre", "Salle 12", "Épaule : révisions des techniques", ""],
    [1, "09:00", "11:00", "cours", "Viscéral LPA", "M. Roux", "Amphi B", "Duodénum pratique", ""],
    [1, "11:15", "12:45", "cours", "Biophysique", "M. Garnier", "Amphi B", "Ondes", "modifie"],
    [1, "14:00", "16:00", "td", "Cervico-céphalique", "M. Fabre", "Salle 4", "Techniques 18 à 24", ""],
    [1, "14:00", "15:00", "autre", "", "", "Salle 2", "", "", "Réunion des délégués"],
    [2, "08:30", "10:00", "cc", "Anatomie du SNC", "M. Tibessart", "Amphi A", "Voies motrices et sensitives", ""],
    [2, "10:15", "12:15", "cours", "M.E.", "M. Boucherat", "Salle 7", "Poignet et main", ""],
    [3, "09:00", "12:00", "td", "TOG LPA", "M. Alcoulombre", "Salle 12", "", "annule"],
    [3, "13:30", "15:30", "cours", "Histoire et concept de l'ostéopathie", "Ph. Lasserre", "Amphi B", "Sutherland et ses élèves", ""],
    [3, "15:45", "17:45", "cours", "Physiologie du SN", "Mme Delmas", "Amphi B", "", ""],
    [4, "09:00", "11:00", "partiel", "", "", "Amphi A", "Anatomie musculo-squelettique, S1", "", "Examen"],
    [4, "14:00", "16:00", "td", "Viscéral LPA", "M. Roux", "Salle 5", "Estomac", ""],
  ];
  for (let s = -3; s <= 5; s++)
    for (const [j, debut, fin, type, matiere, prof, salle, note, etat, titre] of mod) {
      const d = plus(l0, s * 7 + j);
      if ((type === "cc" || type === "partiel") && s % 2) continue;
      const dt = iso(d);
      if (dt >= "2026-12-21" && dt <= "2027-01-03") continue;
      ev["d" + (n++).toString(36)] = { date: dt, debut, fin, type, matiere, prof, salle, titre: titre || "", note, annee: "", serie: "", etat: etat || "" };
    }
  for (let i = 0; i < 14; i++) {
    const d = iso(plus(new Date(2026, 11, 21, 12), i));
    ev["v" + i] = { date: d, debut: "", fin: "", type: "autre", matiere: "", prof: "", salle: "", titre: "Vacances de Noël", note: "", annee: "", serie: "", etat: "" };
  }
  return ev;
}
const BANQUE = JSON.parse(fs.readFileSync(new URL("../../outils/banque.json", import.meta.url)));
const IDS = Object.fromEntries(
  ["hematologie", "physio-sn", "anat-snc-p2", "anat-msq", "duodenum", "me-revision"].map((o) => [
    o,
    Object.entries(BANQUE[o].q).flatMap(([ch, l]) => l.split(" ").map((q) => [q, ch])),
  ]),
);
const jourIso = (ms) => iso(new Date(ms));
/** Révisions réalistes : clé « outil|question », boîte, échéance, dernière réponse. */
const revs = (t0) => {
  const r = {};
  let i = 0;
  const nb = { "me-revision": 14, duodenum: 12, hematologie: 18, "physio-sn": 10, "anat-snc-p2": 9, "anat-msq": 16 };
  for (const [o, l] of Object.entries(IDS))
    for (const [q, ch] of l.slice(0, nb[o])) {
      i++;
      const faux = i % 6 === 0,
        du = i % 3 === 0;
      r[o + "|" + q] = {
        o,
        q,
        ch: ch || null,
        b: faux ? 0 : 1 + (i % 4),
        d: jourIso(t0 + (du ? -(i % 3) : 2 + (i % 9)) * J),
        n: 1 + (i % 3),
        ok: faux ? 0 : 1,
        j: !faux,
        t: t0 - (i % 9) * J - 36e5,
      };
    }
  return r;
};
export function base(t0) {
  const noms = [
    "Camille Durand",
    "Alex Martin",
    "Lou Bernard",
    "Sacha Petit",
    "Charlie Robert",
    "Noa Richard",
    "Maxence Simon",
    "Eden Laurent",
    "Morgan Lefèvre",
    "Andréa Michel",
    "Dominique Garcia",
    "Jo David",
    "Claude Bertrand",
    "Yaël Roux",
    "Ange Vincent",
    "Swann Fournier",
  ];
  const av = ["🦴", "🧠", null, "🦊", "🫀", null, "🐼", null, "🩺", "🌟", null, "🐸", null, "☕", null, "📚"];
  const db = {};
  const act = (g) => {
    const a = {};
    for (let i = 0; i < 40; i++) if ((i * 7 + g * 3) % 5 < 2) a[iso(new Date(t0 - i * J))] = 1 + ((i + g) % 4);
    return a;
  };
  noms.forEach((nom, i) => {
    const uid = "demo" + String(i).padStart(16, "0");
    db["users/" + uid] = {
      nom,
      email:
        nom
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(" ", ".") + "@exemple.fr",
      photo: null,
      avatar: av[i],
      image: null,
      favoris: ["duodenum"],
      scores: { "me-revision": { best: 8 + i, total: 30 }, hematologie: { best: 14 + i, total: 40 } },
      activite: act(i),
      revisions: {},
      modules: {},
      creeLe: ts(t0 - (i * 6 + 1) * J),
      vuLe: ts(t0 - i * i * 36e5 * 2 - 6e4 * i),
      ou: i < 3 ? ["Duodénum › Quiz", "Révision T.O.G.", "Anatomie musculo-squelettique"][i] : "",
    };
    db["profils/" + uid] = { nom, photo: null, avatar: av[i], image: null, majLe: ts(t0) };
    if (i !== 14)
      db["comptes/" + uid] = {
        email: db["users/" + uid].email,
        nom,
        statut: i === 9 ? "suspendu" : "actif",
        type: i === 5 || i === 7 ? "temporaire" : "permanent",
        expire: i === 5 ? ts(t0 + 3 * J) : i === 7 ? ts(t0 - 5 * J) : null,
        note: i === 3 ? "P2A" : "",
        ...(i === 1 || i === 4 ? { premium: true } : {}),
        creePar: ADMIN,
        creeLe: ts(t0 - 30 * J),
        majLe: ts(t0 - 10 * J),
      };
  });
  const scores = { "me-revision": { best: 41, total: 61 }, duodenum: { best: 18, total: 24 }, hematologie: { best: 96, total: 203 } };
  db["users/" + MEMBRE] = {
    nom: "Camille Durand",
    email: "camille@exemple.fr",
    photo: null,
    avatar: "🧠",
    image: null,
    favoris: ["duodenum", "tog", "anat-msq"],
    scores,
    activite: act(2),
    revisions: revs(t0),
    modules: {},
    creeLe: ts(t0 - 60 * J),
    vuLe: ts(t0),
    cal: { id: "", t: t0 - 5 * J },
  };
  db["users/" + ADMIN] = {
    nom: "Admin",
    email: "admin@exemple.fr",
    photo: null,
    avatar: "🦴",
    image: null,
    favoris: ["cranien"],
    scores: { cranien: { best: 90, total: 136 } },
    activite: act(1),
    revisions: {},
    modules: {},
    creeLe: ts(t0 - 90 * J),
    vuLe: ts(t0),
    cal: { id: "", t: t0 - 5 * J },
  };
  db["comptes/" + MEMBRE] = {
    email: "camille@exemple.fr",
    nom: "Camille Durand",
    statut: "actif",
    type: "permanent",
    expire: null,
    note: "",
    creePar: ADMIN,
    creeLe: ts(t0 - 60 * J),
    majLe: ts(t0 - 60 * J),
  };
  db["site/acces"] = { mode: "invitation", majLe: ts(t0) };
  db["site/calendrier"] = { evenements: calendrier(t0), majLe: ts(t0) };
  db["site/notifications"] = { cle: "demo", actif: false, majLe: ts(t0) };
  db["retours/r1"] = {
    uid: "demo0000000000000001",
    nom: "Alex Martin",
    type: "bug",
    texte: "Dans l'onglet Quiz du duodénum, le bouton Suivant passe sous la barre du bas sur mon téléphone.",
    page: "Duodénum · Quiz",
    url: "outils/duodenum.html#quiz",
    app: "Téléphone",
    nav: "Safari",
    os: "iOS",
    ecran: "390×844",
    statut: "nouveau",
    le: ts(t0 - 5 * 36e5),
  };
  db["retours/r2"] = {
    uid: "demo0000000000000003",
    nom: "Sacha Petit",
    type: "contenu",
    texte: "Ajouter les techniques du rachis cervical.",
    page: "Révision T.O.G.",
    url: "outils/tog.html",
    app: "Ordinateur",
    nav: "Chrome",
    os: "Windows",
    ecran: "1440×900",
    statut: "encours",
    reponse: "Prévu après les partiels.",
    repLe: ts(t0 - J),
    le: ts(t0 - 2 * J),
  };
  db["retours/r3"] = {
    uid: MEMBRE,
    nom: "Camille Durand",
    type: "idee",
    texte: "Pouvoir réviser plusieurs matières à la fois.",
    page: "Accueil",
    url: "index.html",
    app: "Téléphone",
    nav: "Chrome",
    os: "Android",
    ecran: "360×800",
    statut: "fait",
    reponse: "Disponible dans « À revoir ».",
    repLe: ts(t0 - 36e5),
    le: ts(t0 - 3 * J),
  };
  db["commentaires/duodenum/liste/c1"] = {
    de: "demo0000000000000002",
    nom: "Lou Bernard",
    photo: null,
    avatar: null,
    texte: "Le schéma de la sécrétine et de la CCK est tombé l'an dernier.",
    le: ts(t0 - 3 * J),
    aimes: { demo0000000000000001: true },
  };
  return db;
}
export const MAITRISE = {
  "maitrise:duodenum": "46",
  "maitrise:me-revision": "38",
  "maitrise:hematologie": "27",
  "maitrise:anat-msq": "12",
  "maitrise:tog": "61",
  "dernier-outil": "duodenum",
};
export const personnes = {
  admin: { uid: ADMIN, email: "admin@exemple.fr", displayName: "Admin", photoURL: null, google: true },
  membre: { uid: MEMBRE, email: "camille@exemple.fr", displayName: "Camille Durand", photoURL: null },
};

/** Organisation publiée équivalente à celle du code, pour essayer masques et verrous. */
export const organisation = (plus = {}) => {
  const ms = [];
  const o = {};
  for (const x of OUTILS) {
    const id = (x.annee + "-" + x.matiere)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[^a-z0-9]+/g, "-");
    if (!ms.some((m) => m.id === id))
      ms.push({
        id,
        annee: x.annee.toLowerCase(),
        nom: x.matiere,
        emoji: MATIERES[x.matiere] || "📘",
        complet: INFOS_MATIERES[x.matiere]?.complet || "",
        prof: INFOS_MATIERES[x.matiere]?.prof || "",
      });
    o[x.id] = { annee: x.annee.toLowerCase(), matiere: id };
  }
  return { annees: ANNEES.map((a) => ({ ...a })), matieres: ms, outils: o, masques: {}, verrous: {}, majLe: 1, ...plus };
};
