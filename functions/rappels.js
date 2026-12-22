// Rappels « Il reste 30, 20, 10 min » : calcul pur, sans dépendance, testé par tests/rappels.test.mjs (index.js l'utilise).
// Jamais de rappel un jour sans cours : HyperPlanning exporte « Vacances » et « Férié » comme des événements de 8 h à 20 h.
const RAPPELS = [30, 20, 10]; // minutes avant la fin
const TYPES = new Set(["cours", "td", "autre"]);
const SANS_COURS = /^\s*(vacances|f[ée]ri[ée]|jours? f[ée]ri|pont(?![a-zà-ÿ]))/i;
const sansCours = (ev) => SANS_COURS.test(String(ev.matiere || ev.titre || "").normalize("NFC"));

// heure de Paris → instant (la fonction tourne en UTC)
function instantParis(date, hm) {
  const [a, m, j] = date.split("-").map(Number), [h, mi] = hm.split(":").map(Number);
  const utc = Date.UTC(a, m - 1, j, h, mi);
  const decalage = (t) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(t)).map((x) => [x.type, x.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - t;
  };
  return utc - decalage(utc - decalage(utc));
}

// rappels dus dans (depuis, jusque] : [{ cal, t, reste, id, ev }], le plus proche de la fin d'abord à heure égale
function rappels(cals, depuis, jusque) {
  const res = [];
  for (const [cal, evs] of Object.entries(cals)) {
    for (const [id, ev] of Object.entries(evs)) {
      if (!ev || !TYPES.has(ev.type || "cours") || ev.etat === "annule" || sansCours(ev)) continue;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(ev.date || "") || !/^\d{2}:\d{2}$/.test(ev.debut || "") || !/^\d{2}:\d{2}$/.test(ev.fin || "")) continue;
      const debut = instantParis(ev.date, ev.debut), fin = instantParis(ev.date, ev.fin);
      for (const reste of RAPPELS) {
        const t = fin - reste * 60000;
        if (fin - debut > reste * 60000 && t > depuis && t <= jusque) res.push({ cal, t, reste, id, ev });
      }
    }
  }
  return res.sort((a, b) => a.t - b.t || a.reste - b.reste);
}

module.exports = { rappels, instantParis, sansCours };
