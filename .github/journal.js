// Journal des modifications (demande du 08/12/2026 : « des logs avec les nouveautés ajoutées ou corrigées dans l'admin ») :
// écrit journal.json (les 300 derniers commits de la branche publiée, sans les fusions) avant chaque mise en ligne.
// Lu par Admin ▸ Site ▸ Journal des modifications (index.html : journalModifs). Jamais dans le dépôt.
// Type : « correction » si le titre le dit (Correction, corrigé, bug…), sinon « nouveaute ». Titre d'un commit de correction : « … : correction … ».
const { execSync } = require("child_process"), fs = require("fs");
const brut = execSync("git log --no-merges -n 300 --format=%h%x1f%s%x1f%cI%x1f%b%x1e", { maxBuffer: 1 << 24 }).toString();
const CORRECTION = /(?<!annales )corrig|correction|\bbug|répar|plantage|ne \S+ plus|n'\S+ plus|jambages|dépass/i;
const entrees = brut.split("\x1e").map((s) => s.trim()).filter(Boolean).map((l) => {
  const [commit, titre, le, corps = ""] = l.split("\x1f");
  const details = corps.split("\n").map((x) => x.trim()).filter((x) => x && !/^(Co-Authored-By|Claude-Session):/i.test(x)).join(" ");
  return { commit, titre: titre.slice(0, 200), le, details: details.slice(0, 600), type: CORRECTION.test(titre) ? "correction" : "nouveaute" };
}).filter((e) => !/^Merge\b/.test(e.titre));
fs.writeFileSync("journal.json", JSON.stringify({ le: new Date().toISOString(), entrees }));
console.log("journal.json :", entrees.length, "entrées");
