/* Joue tous les parcours dans un vrai navigateur, deux à la fois, et n'affiche que ce qui ne va pas. Environ trois minutes.
   node tests/navigateur/tout.mjs [mot du nom, ex. notes] ; CAPTURES=<dossier> pour garder les écrans. */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ICI = import.meta.dirname,
  mot = process.argv[2] || "",
  fichiers = fs.readdirSync(ICI).filter((f) => /^parcours-.*\.mjs$/.test(f) && f.includes(mot)),
  debut = Date.now();
if (process.env.CAPTURES) fs.mkdirSync(process.env.CAPTURES, { recursive: true });
let ok = 0,
  ko = 0;
const jouer = (f) =>
  new Promise((fin) => {
    const t = Date.now(),
      p = spawn(process.execPath, [path.join(ICI, f)]),
      lignes = [];
    let reste = "";
    const lire = (d) => {
      const l = (reste + d).split("\n");
      reste = l.pop();
      lignes.push(...l);
    };
    p.stdout.on("data", lire);
    p.stderr.on("data", lire);
    p.on("close", (code) => {
      if (reste) lignes.push(reste);
      const mal = lignes.filter((l) => /^(NON|ÉCHEC)/.test(l)),
        bien = lignes.filter((l) => l.startsWith("ok ")).length;
      ok += bien;
      ko += mal.length + (code ? 1 : 0);
      console.log(
        `${f.slice(9, -4).padEnd(12)} ${String(bien).padStart(4)} vérifications, ${Math.round((Date.now() - t) / 1000)} s${mal.length ? "\n  " + mal.join("\n  ") : ""}${code ? `\n  arrêt anormal (${code}) : ${lignes.slice(-6).join(" / ").slice(0, 700)}` : ""}`,
      );
      fin();
    });
  });
await Promise.all(
  [0, 1].map(async () => {
    while (fichiers.length) await jouer(fichiers.shift());
  }),
);
console.log(`${ok} vérifications passées, ${ko} à regarder, ${Math.round((Date.now() - debut) / 1000)} s`);
process.exitCode = ko ? 1 : 0;
