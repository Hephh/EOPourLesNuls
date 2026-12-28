// Calendrier d'un groupe créé une seule fois dans Firestore (calendriers/{id}), à la mise en ligne de main (mise-en-ligne.yml).
// Le dépôt est public et les emplois du temps réservés aux membres : .github/calendriers/<id>.json est chiffré (AES-256-GCM, clé scellée avec
// le certificat public du compte de service), lisible seulement avec le secret FIREBASE_SERVICE_ACCOUNT (variable CLE).
// Jamais réécrit ensuite : l'admin modifie, réimporte ou supprime le calendrier depuis le site (prive/calendriers = calendriers déjà créés).
//   node .github/calendriers.js                              crée les calendriers manquants
//   node .github/calendriers.js --chiffrer <ics> <id> <nom>  prépare le fichier chiffré ; le .ics (nom d'un étudiant) n'entre jamais dans le dépôt
"use strict";
const crypto = require("crypto"), fs = require("fs"), path = require("path");
const { token, BASE, valeur } = require("./videos-cranien.js");
const DOSSIER = path.join(__dirname, "calendriers");
const COMPTE = "github-mise-en-ligne@eopourlesnuls.iam.gserviceaccount.com";

/** certificats = { <id de clé>: PEM public } */
function chiffrer(objet, certificats) {
  const cle = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", cle, iv);
  const donnees = Buffer.concat([c.update(JSON.stringify(objet), "utf8"), c.final()]).toString("base64");
  const cles = Object.fromEntries(Object.entries(certificats).map(([k, pem]) => [k, crypto.publicEncrypt({ key: pem, oaepHash: "sha256" }, cle).toString("base64")]));
  return { cles, iv: iv.toString("base64"), sceau: c.getAuthTag().toString("base64"), donnees };
}
function dechiffrer(f, compte) {
  const scellee = f.cles[compte.private_key_id];
  if (!scellee) throw new Error("clé du compte de service changée depuis le chiffrement");
  const cle = crypto.privateDecrypt({ key: compte.private_key, oaepHash: "sha256" }, Buffer.from(scellee, "base64"));
  const d = crypto.createDecipheriv("aes-256-gcm", cle, Buffer.from(f.iv, "base64"));
  d.setAuthTag(Buffer.from(f.sceau, "base64"));
  return JSON.parse(Buffer.concat([d.update(Buffer.from(f.donnees, "base64")), d.final()]).toString("utf8"));
}
module.exports = { chiffrer, dechiffrer };

async function preparer([ics, id, nom]) {
  const { lireIcs } = await import("../calendrier-ics.js");
  const evenements = Object.fromEntries(lireIcs(fs.readFileSync(ics, "utf8")));
  const r = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/" + encodeURIComponent(COMPTE));
  if (!r.ok) throw new Error("certificats illisibles : " + r.status);
  fs.writeFileSync(path.join(DOSSIER, id + ".json"), JSON.stringify(chiffrer({ nom, evenements }, await r.json())) + "\n");
  console.log(`${nom} : ${Object.keys(evenements).length} événements chiffrés.`);
}
async function creer() {
  const entetes = { authorization: "Bearer " + (await token()), "content-type": "application/json" }, compte = JSON.parse(process.env.CLE);
  const lire = async (chemin) => {
    const r = await fetch(BASE + chemin, { headers: entetes });
    if (!r.ok && r.status !== 404) throw new Error(`lecture de ${chemin} : ${r.status}`);
    return r.ok ? (await r.json()).fields || {} : null;
  };
  const ecrire = async (chemin, champs) => {
    const r = await fetch(BASE + chemin, { method: "PATCH", headers: entetes, body: JSON.stringify({ fields: champs }) });
    if (!r.ok) throw new Error(`écriture de ${chemin} : ${r.status} ${(await r.text()).slice(0, 200)}`);
  };
  for (const fichier of fs.readdirSync(DOSSIER).filter((f) => f.endsWith(".json"))) {
    const id = fichier.slice(0, -5), faits = (await lire("prive/calendriers")) || {};
    if (faits[id]) { console.log(`Calendrier ${id} : déjà créé, laissé tel quel.`); continue; }
    if (await lire("calendriers/" + id)) console.log(`Calendrier ${id} : déjà présent, laissé tel quel.`);
    else {
      const { nom, evenements } = dechiffrer(JSON.parse(fs.readFileSync(path.join(DOSSIER, fichier), "utf8")), compte);
      await ecrire(`calendriers/${id}?currentDocument.exists=false`, { nom: valeur(nom), evenements: valeur(evenements), majLe: valeur(new Date()) });
      console.log(`Calendrier ${nom} créé : ${Object.keys(evenements).length} événements.`);
    }
    await ecrire(`prive/calendriers?updateMask.fieldPaths=${id}`, { [id]: valeur(new Date()) });
  }
}
if (require.main === module)
  (process.argv[2] === "--chiffrer" ? preparer(process.argv.slice(3)) : creer()).catch((e) => { console.error("::warning::Calendriers : " + (e.message || e)); process.exitCode = 1; });
