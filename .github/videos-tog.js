// Import T.O.G. en production. Ne transfère que les références, jamais les fichiers vidéo.
// node .github/videos-tog.js avec ESSAI=1 vérifie les deux Padlet sans contacter Firestore.
"use strict";
const { token, BASE, valeur, postsPadlet } = require("./videos-cranien");
const window = {};
require("vm").runInNewContext(require("fs").readFileSync(require.resolve("../outils/tog/videos-padlet.js"), "utf8"), { window });
const { tableaux, posts } = window.TOG_PADLET;
const champs = x => x?.mapValue?.fields || {};
const racine = BASE.split("/v1/")[1];

// Manipuler les valeurs Firestore brutes pour préserver tous les types des fiches.
// Une seule opération atomique, avec contrôle de révision des deux documents.
function preparer(publication, prive, trouves) {
  const fiches = structuredClone(publication?.fields || {});
  const videos = structuredClone(champs(prive?.fields?.videos));
  const padlet = champs(videos.padlet), complements = champs(videos.complements);
  let migration = false, changement = false;
  if (fiches.videos) {
    videos.complements = { mapValue: { fields: { ...champs(fiches.videos), ...complements } } };
    delete fiches.videos;
    migration = true;
  }
  for (const t of Object.values(champs(fiches.techniques))) {
    const f = champs(t);
    if (!f.padletVideo && !f.padletDuree) continue;
    const h = /\/wish\/([a-zA-Z0-9]+)/.exec(f.padlet?.stringValue || "")?.[1];
    if (h && f.padletVideo?.stringValue) padlet[h] ??= valeur({ video: f.padletVideo.stringValue, duree: Number(f.padletDuree?.integerValue || 0) });
    delete f.padletVideo;
    delete f.padletDuree;
    migration = true;
  }
  for (const { h, sid, duree } of trouves) {
    const ancien = champs(padlet[h]);
    if (ancien.video?.stringValue === sid && Number(ancien.duree?.integerValue) === duree) continue;
    padlet[h] = valeur({ video: sid, duree });
    changement = true;
  }
  if (!migration && !changement) return [];
  if (Object.keys(padlet).length) videos.padlet = { mapValue: { fields: padlet } };
  const ecrire = (nom, doc, fields) => ({
    update: { name: racine + nom, fields },
    updateTransforms: [{ fieldPath: "majLe", setToServerValue: "REQUEST_TIME" }],
    currentDocument: doc ? { updateTime: doc.updateTime } : { exists: false },
  });
  const writes = [ecrire("premium/tog", prive, { videos: { mapValue: { fields: videos } } })];
  if (migration) writes.push(ecrire("site/techniques", publication, fiches));
  return writes;
}

async function importer() {
  const trouves = [];
  for (const [annee, t] of Object.entries(tableaux)) {
    try {
      const liste = await postsPadlet(t.id, t.section);
      const lies = Object.values(posts).filter(([a]) => a === annee).map(([, h]) => h);
      console.log(annee, lies.filter(h => liste.some(p => p.h === h)).length, "/", lies.length, "publications retrouvées");
      trouves.push(...liste);
    } catch (e) {
      if (process.env.ESSAI) throw e;
      console.warn("::warning::Padlet " + annee + " indisponible. Références déjà enregistrées conservées.");
    }
  }
  if (process.env.ESSAI) return;
  const headers = { authorization: "Bearer " + await token(), "content-type": "application/json" };
  const lire = async nom => {
    const r = await fetch(BASE + nom, { headers });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error("Lecture " + nom + " refusée (" + r.status + ")");
    return r.json();
  };
  const [publication, prive] = await Promise.all([lire("site/techniques"), lire("premium/tog")]);
  const writes = preparer(publication, prive, trouves);
  if (!writes.length) return;
  const rep = await fetch(BASE.slice(0, -1) + ":commit", { method: "POST", headers, body: JSON.stringify({ writes }) });
  if (!rep.ok) throw new Error("Import T.O.G. refusé (" + rep.status + "). Aucune modification.");
  console.log("Références T.O.G. réservées aux Premium.");
}
module.exports = { preparer };
if (require.main === module) importer().catch(e => { console.error(e.message); process.exitCode = 1; });
