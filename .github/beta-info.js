// Version bêta : écrit beta.json (branche, dernier commit, modifications depuis main, règles Firestore à publier).
// Lancé par .github/workflows/mise-en-ligne.yml avant hosting:channel:deploy ; lu par le bandeau de la bêta (reglages.js)
// et par Admin ▸ Version bêta (compte.js : versionBeta, publierBeta). Jamais dans le dépôt.
const { execSync } = require("child_process"), fs = require("fs");
const git = (a) => execSync("git " + a, { maxBuffer: 1 << 24 }).toString();
let brut = "";
try { brut = git("log origin/main..HEAD -n 40 --format=%h%x1f%s%x1f%cI%x1f%b%x1e"); } catch { brut = git("log -n 15 --format=%h%x1f%s%x1f%cI%x1f%b%x1e"); }
const changements = brut.split("\x1e").map((s) => s.trim()).filter(Boolean).map((l) => {
  const [commit, titre, le, corps = ""] = l.split("\x1f");
  const details = corps.split("\n").map((x) => x.trim()).filter((x) => x && !/^(Co-Authored-By|Claude-Session):/i.test(x)).join(" ");
  return { commit, titre: titre.slice(0, 200), le, details: details.slice(0, 600) };
});
fs.writeFileSync("beta.json", JSON.stringify({
  branche: String(process.env.BRANCHE || "").slice(0, 100),
  commit: git("log -1 --format=%h").trim(),
  titre: git("log -1 --format=%s").trim().slice(0, 200),
  le: new Date().toISOString(),
  changements,
  regles: fs.readFileSync("firestore.rules", "utf8"),
}));
console.log("beta.json :", changements.length, "modifications");
