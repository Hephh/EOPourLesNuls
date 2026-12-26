/* Banc d'essai dans un vrai navigateur, sans réseau : le site servi depuis le dossier du projet, Firebase remplacé par des faux (firebase/),
   comptes et calendrier inventés (donnees.mjs), date simulée. Utilisé par les fichiers parcours-*.mjs ; lancer : node tests/navigateur/tout.mjs */
import { createRequire } from "node:module";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { base, MAITRISE, personnes } from "./donnees.mjs";

export const RACINE = path.join(import.meta.dirname, "..", "..");
/** Playwright du projet, global, ou du conteneur cloud (/opt/node-tools). */
function trouverPlaywright() {
  for (const de of [import.meta.url, path.join(process.execPath, "../../lib/node_modules/"), "/opt/node-tools/node_modules/"])
    try {
      return createRequire(de)("playwright");
    } catch {}
  throw new Error("Playwright introuvable : npm install -g playwright, puis npx playwright install chromium");
}
const { chromium } = trouverPlaywright();

/* ---------- Site ---------- */
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".bin": "application/octet-stream",
};
const serveur = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(RACINE, path.normalize(p));
  if (!f.startsWith(RACINE)) {
    res.writeHead(403);
    return res.end();
  }
  fs.readFile(f, (e, d) => {
    if (e) {
      res.writeHead(404, { "content-type": TYPES[".html"] });
      return res.end(fs.readFileSync(path.join(RACINE, "404.html")));
    }
    const etag = '"' + crypto.createHash("md5").update(d).digest("hex") + '"',
      h = { "content-type": TYPES[path.extname(f)] || "application/octet-stream", etag, "cache-control": "no-cache" };
    if (req.headers["if-none-match"] === etag) {
      res.writeHead(304, h);
      return res.end();
    }
    res.writeHead(200, { ...h, "content-length": d.length });
    res.end(req.method === "HEAD" ? undefined : d);
  });
});
await new Promise((ok) => serveur.listen(0, "127.0.0.1", ok));
export const URL0 = `http://localhost:${serveur.address().port}/`;
/** Réseau coupé pour de bon : plus aucun serveur. */
export const couper = () => {
  serveur.closeAllConnections();
  serveur.close();
};

/* ---------- Navigateur ---------- */
let nav;
export const navigateur = () => (nav ||= chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }));
export const fermer = async () => {
  if (nav) await (await nav).close();
  couper();
};
/** o : role (membre, admin, personne), l, h, theme, quand (date simulée ; null : la vraie), reglages, stock (localStorage), db (retouche des données), mock (faux Firebase), sw (service worker), reduit (sans animation). */
export async function contexte(o = {}) {
  const l = o.l || 1440,
    tel = o.tactile ?? l < 700;
  const ctx = await (
    await navigateur()
  ).newContext({
    viewport: { width: l, height: o.h || 900 },
    deviceScaleFactor: o.dpr || 1,
    hasTouch: tel,
    isMobile: tel,
    locale: "fr-FR",
    timezoneId: "Europe/Paris",
    serviceWorkers: o.sw ? "allow" : "block",
    reducedMotion: o.reduit ? "reduce" : "no-preference",
  });
  for (const f of ["app", "auth", "firestore", "functions"])
    await ctx.route(new RegExp(`gstatic\\.com/firebasejs/.*/firebase-${f}\\.js`), (r) =>
      r.fulfill({
        contentType: "text/javascript",
        headers: { "access-control-allow-origin": "*" },
        body: fs.readFileSync(path.join(import.meta.dirname, "firebase", f + ".js"), "utf8"),
      }),
    );
  await ctx.route(/ipapi\.co|ipwho\.is|web3forms/, (r) => r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "{}" }));
  const quand = new Date(o.quand || "2027-01-12T09:20:00+01:00"),
    db = base(+quand);
  o.db?.(db, +quand);
  const mock = { db, user: o.role === "personne" ? null : personnes[o.role || "membre"], membre: personnes.membre, ...(o.mock || {}) };
  await ctx.addInitScript(
    ({ mock, reglages, stock }) => {
      window.__MOCK__ = mock;
      Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 });
      Object.defineProperty(navigator, "deviceMemory", { get: () => 8 });
      if (sessionStorage.getItem("mock-init")) return;
      sessionStorage.setItem("mock-init", "1");
      localStorage.setItem("reglages", JSON.stringify(reglages));
      for (const [k, v] of Object.entries(stock)) localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
    },
    { mock, reglages: { theme: o.theme || "clair", economie: "off", ...(o.reglages || {}) }, stock: { ...(o.vierge ? {} : MAITRISE), ...(o.stock || {}) } },
  );
  if (o.quand !== null) await ctx.clock.install({ time: quand }).catch(() => {});
  ctx.setDefaultTimeout(o.delai || 15000);
  return ctx;
}
/** Page ouverte et affichée ; p.erreurs = erreurs de console, exceptions et fichiers manquants. */
export async function page(o = {}) {
  const p = await (await contexte(o)).newPage();
  p.erreurs = [];
  p.on("pageerror", (e) => p.erreurs.push("ERREUR " + e.message));
  p.on("console", (m) => {
    if (m.type() === "error" || (m.type() === "warning" && !/WebGL|GPU|swiftshader/i.test(m.text()))) p.erreurs.push(m.type() + " " + m.text().slice(0, 300));
  });
  p.on("requestfailed", (r) => {
    if (!/ipapi|ipwho/.test(r.url())) p.erreurs.push("échec " + r.url() + " " + (r.failure() || {}).errorText);
  });
  p.on("response", (r) => {
    if (r.status() >= 400) p.erreurs.push(r.status() + " " + r.url());
  });
  await p.goto(URL0 + (o.url || ""), { waitUntil: "load" });
  await p.waitForFunction(() => !document.documentElement.hasAttribute("data-acces"), null, { timeout: 15000 }).catch(() => p.erreurs.push("page restée masquée"));
  await p.waitForTimeout(o.attente ?? 700);
  return p;
}
/** Capture d'écran, seulement si CAPTURES=<dossier> est donné. */
export const photo = async (p, nom, plein) => {
  if (process.env.CAPTURES) await p.screenshot({ path: path.join(process.env.CAPTURES, nom + ".png"), fullPage: !!plein });
};
/** Erreurs qui comptent : ni les fichiers créés à la mise en ligne (beta.json, journal.json), ni le service worker coupé. */
export const err = (p) => p.erreurs.filter((x) => !/Service ?Worker|beta\.json|journal\.json|status of 404/i.test(x));
/** Une vérification : « ok » ou « NON », lue par tout.mjs. */
export const dit = (nom, bon, detail) => console.log(bon ? "ok  " : "NON ", nom, detail ?? "");
