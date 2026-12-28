/* Lecture d'un emploi du temps .ics exporté d'HyperPlanning (Admin ▸ Importer un emploi du temps, admin.js : formImportCal).
   Module à part pour être testé sans navigateur : node --test tests/*.test.mjs. Aucune dépendance.
   Renvoie [[id, événement]] triés par date et heure ; id stable « hp<numéro du cours> » (réimporter met à jour). */
export function lireIcs(texte) {
  const lignes = String(texte).replace(/\r\n?/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const brut = (v) => v.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1");
  const quand = (cle, v) => {
    const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})\d{2}(Z?))?$/.exec(v.trim());
    if (!m) return null;
    if (!m[4]) return { date: `${m[1]}-${m[2]}-${m[3]}`, heure: "" };
    if (!m[6]) return { date: `${m[1]}-${m[2]}-${m[3]}`, heure: `${m[4]}:${m[5]}` }; // heure locale (TZID ou flottante)
    const p = Object.fromEntries(new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]))).map((x) => [x.type, x.value]));
    return { date: `${p.year}-${p.month}-${p.day}`, heure: `${p.hour}:${p.minute}` };
  };
  const res = [], vus = new Set();
  let cur = null;
  for (const l of lignes) {
    if (l === "BEGIN:VEVENT") { cur = {}; continue; }
    if (l === "END:VEVENT") { if (cur) res.push(cur); cur = null; continue; }
    if (!cur) continue;
    const i = l.indexOf(":");
    if (i < 0) continue;
    const cle = l.slice(0, i).split(";")[0].toUpperCase(), v = l.slice(i + 1);
    if (cle === "DTSTART" || cle === "DTEND") cur[cle] = quand(cle, v);
    else if (cle === "SUMMARY" || cle === "DESCRIPTION" || cle === "LOCATION" || cle === "UID" || cle === "STATUS") cur[cle] = brut(v);
  }
  const net = (x) => String(x || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  const evs = [];
  for (const x of res) {
    if (!x.DTSTART) continue;
    const champs = {};
    for (const l of String(x.DESCRIPTION || "").split("\n")) { const k = l.indexOf(" : "); if (k > 0) champs[net(l.slice(0, k)).toLowerCase()] = net(l.slice(k + 3)); }
    const matiere = champs["matière"] || net(String(x.SUMMARY || "").split(" - ")[0]);
    const memo = (champs["mémo"] || "").replace(/^[-–]\s*/, "");
    const salle = champs.salle || champs.salles || net(x.LOCATION);
    const e = { date: x.DTSTART.date, debut: x.DTSTART.heure, fin: x.DTEND?.date === x.DTSTART.date ? x.DTEND.heure : "", matiere, prof: champs.enseignant || "", salle, titre: "", note: memo, annee: "", serie: "", etat: x.STATUS === "CANCELLED" ? "annule" : "" };
    // jours sans cours : journée entière (HyperPlanning les exporte de 8 h à 20 h, ce qui déclenchait les notifications de fin de cours)
    if (/^vacances/i.test(matiere)) Object.assign(e, { type: "autre", debut: "", fin: "", matiere: "", titre: "Vacances", note: "", prof: "", salle: "" });
    else if (/^(jours? )?f[ée]ri[ée]/i.test(matiere.normalize("NFC"))) Object.assign(e, { type: "autre", debut: "", fin: "", matiere: "", titre: "Férié", prof: "", salle: "" });
    else if (/^examen/i.test(matiere)) Object.assign(e, { type: "partiel", matiere: "", titre: "Examen" });
    else if (/\bpartiel\b/i.test(memo)) e.type = "partiel"; // partiel pratique : TD dont seul le mémo le dit
    else if (/\bCC\b/i.test(memo)) e.type = "cc";
    else if (/permanence/i.test(matiere)) e.type = "autre";
    else e.type = champs.td ? "td" : "cours";
    const num = /^Cours-(\d+)/i.exec(x.UID || "")?.[1];
    let id = "hp" + (num || [...String(x.UID || e.date + e.debut + matiere)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36));
    while (vus.has(id)) id += "b";
    vus.add(id);
    evs.push([id.slice(0, 24), e]);
  }
  return evs.sort((a, b) => (a[1].date + a[1].debut).localeCompare(b[1].date + b[1].debut));
}
