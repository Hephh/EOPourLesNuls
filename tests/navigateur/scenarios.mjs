/* Scénarios : [nom, options de page, actions]. Joués sur deux adresses et comparés. */
const adm = (onglet, o = {}) => ({ role: "admin", l: 1440, h: 1000, url: "#admin", stock: { "admin-onglet": onglet }, attente: 700, ...o });
const clic =
  (s, n = 0) =>
  async (p) => {
    await p.locator(s).nth(n).click();
    await p.waitForTimeout(350);
  };
const texte =
  (t, n = 0) =>
  async (p) => {
    await p.getByText(t, { exact: false }).nth(n).click();
    await p.waitForTimeout(400);
  };
const m = (url, o = {}) => ({ role: "membre", l: 1440, h: 1000, url, attente: 600, ...o });
export const SCENARIOS = [
  ["m-accueil", m("#accueil")],
  ["m-accueil-tel", m("#accueil", { l: 360, h: 780 })],
  ["m-cours", m("#cours")],
  ["m-p2", m("#p2")],
  ["m-matiere", m("#p2/m-p2-visceral")],
  ["m-revoir", m("#revoir")],
  ["m-erreurs", m("#erreurs")],
  ["m-favoris", m("#favoris")],
  ["m-recherche", m("#recherche")],
  ["m-profil", m("#profil")],
  ["m-reglages", m("#reglages")],
  ["m-apropos", m("#a-propos")],
  ["m-porte", m("", { role: "personne" })],
  ["m-evenement", m("#accueil"), [clic(".cal-bloc", 1)]],
  ["m-mois", m("#accueil"), [clic('[data-cvue="mois"]')]],
  ["m-liste", m("#accueil"), [clic('[data-cvue="liste"]')]],
  [
    "m-palette",
    m("#accueil"),
    [
      async (p) => {
        await p.keyboard.press("Control+k");
        await p.waitForTimeout(1200);
      },
    ],
  ],
  ["m-modifprofil", m("#profil"), [clic("#btn-modifier")]],
  [
    "m-raccourcis",
    m("#accueil"),
    [
      async (p) => {
        await p.keyboard.press("?");
        await p.waitForTimeout(300);
      },
    ],
  ],
  ["a-accueil", { role: "admin", l: 1440, h: 1000, url: "#accueil", attente: 700 }],
  ["a-ajout", { role: "admin", l: 1440, h: 1000, url: "#accueil", attente: 700 }, [clic(".cal-hero [data-ajout]")]],
  ["a-import", { role: "admin", l: 1440, h: 1000, url: "#accueil", attente: 700 }, [clic("[data-import]")]],
  ["a-calendriers", { role: "admin", l: 1440, h: 1000, url: "#accueil", attente: 700 }, [clic("[data-calendriers]")]],
  ["a-modif-ev", { role: "admin", l: 1440, h: 1000, url: "#accueil", attente: 700 }, [clic(".cal-bloc", 1), clic("[data-modif]")]],
  ["a-suppr-ev", { role: "admin", l: 1440, h: 1000, url: "#accueil", attente: 700 }, [clic(".cal-bloc", 1), clic("[data-suppr]")]],
  ["a-p2", { role: "admin", l: 1440, h: 1000, url: "#p2", attente: 700 }],
  ["a-placer", { role: "admin", l: 1440, h: 1000, url: "#p2", attente: 700 }, [clic(".matiere a, a[href^='#p2/']"), clic("[data-placer-m]")]],
  ["a-creer", { role: "admin", l: 1440, h: 1000, url: "#p2", attente: 700 }, [clic("[data-creer-m]")]],
  ["a-apercu", adm("apercu")],
  ["a-contenus", adm("contenus")],
  ["a-personnes", adm("personnes")],
  ["a-retours", adm("retours")],
  ["a-site", adm("site")],
  ["a-apercu-tel", adm("apercu", { l: 360, h: 780 })],
  [
    "a-palette",
    adm("apercu"),
    [
      async (p) => {
        await p.keyboard.press("/");
        await p.waitForTimeout(400);
      },
    ],
  ],
  [
    "a-touche3",
    adm("apercu"),
    [
      async (p) => {
        await p.keyboard.press("3");
        await p.waitForTimeout(700);
      },
    ],
  ],
  [
    "a-ctrlk",
    adm("apercu"),
    [
      async (p) => {
        await p.keyboard.press("Control+k");
        await p.waitForTimeout(500);
      },
    ],
  ],
  ["a-fiche", adm("personnes"), [clic(".adm-pers-l button, .adm-pers-l a", 2)]],
  ["a-annonce", adm("apercu"), [clic('.adm-liens [data-rac="annonce"]')]],
  ["a-creercompte", adm("apercu"), [clic('.adm-liens [data-rac="creer"]')]],
  ["a-maintenance", adm("site"), [texte("Maintenance")]],
  ["a-repondre", adm("retours"), [clic("[data-rt-rep]")]],
];

/* SUPPLEMENT : fenêtres et formulaires de l'administration */
export const db2 = { "site/catalogue": undefined };
const dA =
  (act, n = 0) =>
  async (p) => {
    await p.locator(`[data-adm="${act}"]`).nth(n).scrollIntoViewIfNeeded();
    await p.locator(`[data-adm="${act}"]`).nth(n).click();
    await p.waitForTimeout(450);
  };
const ouvrirTout = async (p) => {
  await p.evaluate(() =>
    document.querySelectorAll("dialog[open] details:not([open]), .vue details:not([open])").forEach((d, i) => {
      if (i < 12) d.open = true;
    }),
  );
  await p.waitForTimeout(250);
};
SCENARIOS.push(
  ["a-accesannee", adm("contenus"), [dA("acces"), ouvrirTout]],
  ["a-accesannee-tel", adm("contenus", { l: 360, h: 780 }), [dA("acces"), ouvrirTout]],
  ["a-ajoutannee", adm("contenus"), [dA("ajout-annee")]],
  ["a-ajoutmat", adm("contenus"), [dA("ajout-mat")]],
  ["a-verrou", adm("contenus"), [dA("verrou")]],
  [
    "a-outil",
    adm("contenus"),
    [
      async (p) => {
        await p.locator("[data-deplier]").first().click();
        await p.waitForTimeout(400);
      },
    ],
  ],
  ["a-nouveloutil", adm("contenus"), [dA("nouvel-outil")]],
  [
    "a-hist",
    adm("personnes"),
    [
      clic(".adm-pers-l button, .adm-pers-l a", 2),
      clic("#cpt-hist"),
      async (p) => {
        await p.waitForTimeout(500);
      },
    ],
  ],
  [
    "a-hist-tel",
    adm("personnes", { l: 360, h: 780 }),
    [
      clic(".adm-pers-l button, .adm-pers-l a", 2),
      clic("#cpt-hist"),
      async (p) => {
        await p.waitForTimeout(500);
      },
    ],
  ],
  ["a-notif", adm("personnes"), [clic(".adm-pers-l button, .adm-pers-l a", 2), clic("#cpt-notif")]],
  ["a-fiche-tel", adm("personnes", { l: 360, h: 780 }), [clic(".adm-pers-l button, .adm-pers-l a", 2)]],
  ["a-journal", adm("site"), [texte("Journal des modifications")]],
  ["a-alerte", adm("site"), [texte("Alerte e-mail")]],
  ["a-inscr", adm("site"), [texte("Inscription")]],
  ["a-site-tel", adm("site", { l: 360, h: 780 })],
  ["a-contenus-tel", adm("contenus", { l: 360, h: 780 })],
  ["a-personnes-tel", adm("personnes", { l: 360, h: 780 })],
  ["a-retours-tel", adm("retours", { l: 360, h: 780 })],
  ["a-apercu-s", adm("apercu", { theme: "sombre" })],
  ["a-personnes-s", adm("personnes", { theme: "sombre" })],
  ["a-ajout-tel", { role: "admin", l: 360, h: 780, url: "#accueil", attente: 700 }, [clic(".cal-hero [data-ajout]")]],
  ["a-calendriers-tel", { role: "admin", l: 360, h: 780, url: "#accueil", attente: 700 }, [clic("[data-calendriers]")]],
);

const img =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAIIA4QDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD1uiiitiQooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKCQBknAFM86L/non/fQosIfRUP2uD+/+ho+1wf3/wBDT5ZdguiaioftcH9/9DTxPERnzF/OjlfYLj6KQEMMqQR6ilpDCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiikLqpwzAfU0gtcWimGaNerj8OaT7RF/e/Q0XRXJLsSUVH9oi/vfoaUTxMcBx+PFF0HJLsPopA6E4DKT7GloJasFFFFMAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAopCQoyxAHqarS3yjiMbj6npTUW9hXsWqie6hT+LcfReaoSTSSn5249O1R1sqXcnmLb37Z+RAB71C1xM3WQ8enFRUVooRXQV2KSSck5JpKKKoQUUUUAFFFFABUi3EynIkb8Tmo6KGkwLSXzj7yhuO3FWEu4X43bT/tVm0Vm6cWO7NgEEZByDRWSkjxnKMRVuO+ycSLj3WspUmtilIt0UiOrruVgR7UtZlBRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRTHmSPqefQUm7DSbdkPpGdUGWYCqr3LtwuFH61CTk5NZup2OiOHb+ItNdIPugt+lRG5kPQgfQVFRUObZvGjBdBS7MMMxP1NJRRUmtrBRRRQAUUUUAFKGZfusR9DSUUASrcyL3B+oqVLtT99SPcVVoqlJozlSg+hfWRH+6wNOrOqVLiReD8w96tVO5zyw7+yy5RUcc6PxnB9DUlaJ3OdxcXZhRRRTEFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRSMwRSzHAHegBarz3ax5Vfmb9BUFxdmTKJwnr3NVq2hT6shy7D5JXlbLnPoPSmUUVulYkKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigByO0bbkODVyG9VuJMKfXtVGiplFS3GnY2KKzoLloflPKZ6en0q+jrIu5DkVzSg4lp3HUUUVIwooooAKKKKACiiigApGdUGWOBTJZ1jBA5b0qm7s7bmPNRKdjanRctXsSyXLNwnyj9ahoorFtvc7YxUVZBRRRSKCiiigAooooAKKKKACiiigAooooAKKKKACiiigAqWO4dBg/MPSoqKabWwpRUlZl9JFkGVP1p1ZysVIIOCKtxXAfhsBv51rGd9ziqUXHVbE1FFFaGAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRTZJFiQsx4/nQIJJFiQsx4/nWdNO8x5OFzwPSkmmaZ9zdOw9KjrphDl1ZDdwooorQQUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFPjleJsoceo9aZRQ1cDUhmWZNy9e49KkrJjkaJwynn+daUMyzJuXr3HpXNOHLqi07klFFFZlBRRRQAVBPcbTtQ89z6UTz7coh57n0qrWUp9EdVKjf3pATk5NFFFZHWFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQBYhuDnbIeOxqzWdU8E+3COeOx9K1jPozlq0ftRLVFFFanIFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFACMwRSzHAHes2eYzSZ52joPSpLu48xtiH5B19zVauinC2rIbCiiitSQooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAp8UhikDr26j1plFG4GtHIsqBlPH8qdWdbTmF8E/IetaIIIyDkGuSceVmidwqG4m2Dap+Y+nanyyCNMnr2FUWYsSSck1jOVtDpo0+Z8z2CiiisTtCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigCzbzceWx+h/pVis4HByKuwS+YuCfmHWtYS6M469O3vIkooorU5gooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACq93P5abVPzN3HapyQqlj0Ayay5ZDLIXPHoPStKcbslsZRRRXSQFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAVds58jy3PTkEnt6VSp8YOd2azqtKLbLpxcpJInlkMj55x2FMoorzG7nrJJKyCiiigYUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFORzG4Yf/AK6bRQDV1ZmgrBlDDoaWq1rJz5Z+oqzXRF3R5tSHJKwUUUVRAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAVb6XCiMdW5P0qjUk0hllL9u30qOuuEbKxm3cKKKKoQUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFAB1qYDAxTEGTn0qSuLEzu+U78LCy5gooorlOsKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAASCCOorQRg6Bh3rPqzav1Q/UVcHZ2OevG8b9ixRRRW5xBRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABUV0+y3b1bgVLVK/c7lTsBmqgryE9ipRRRXWZhRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFKBk4oBK5IgwtOoorypPmbZ7EY8sUgoooqSgooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAp0TbJFb0NNooE1dWNGimQtuiUn0p9dKPMas7BRRRTEFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAVmXDbrhzjHOPyrTJAGScAVkEknJOSa2pLVsiQlFFFbkhRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFOQfNTafH3rKs7QZrRV6iJKKKK809UKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigC1aH5WX0OanqpanEhGeoq3W8Njz6ytNhRRRVmQUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFADJv8AUSf7p/lWVWld/wDHs/4fzrNropbESCiiitSQooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACpI/u/jUdSp90Vz4h+4dOGXvjqKKK4D0QooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAJLf/Xr+P8qu1Qj/ANan+8Kv1tT2OLEL3kwooorQ5wooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAIbv/AI9n/D+dZtaV3/x7P+H86za6KXwkS3CiiitSQooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACpU+6KiqVPuiufE/Ajqwvxv0HUUUVwHoBRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAOj/wBan+8Kv1Qj/wBan+8Kv1rT2OPE7oKKKK1OYKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigBk4BgfIz8prKrXIDKVPQjBrIrelsyJBRRRWxIUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABUkf3fxqOpI+9YV17h0YZ2qD6KKK889IKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigCS3GZ1zV2qlqAZeew4q3W1PY4cQ/fCiiitDAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigArLuFK3Dg+ua1Ko3yYkVuPmFaUn7xMtirRRRXSQFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAU5PvU2lBwQama5otFwlyyTJqKKK8o9cKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigCzaD5Wb1OKsVHAu2FenPNSV0RVkebUd5thRRRVEBRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFQ3ab7c46rzU1BAIwRkGmnZ3EY9FOkQxyMh7Gm12GYUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQBKhyop1RxnnFSV5tWPLNnq0Zc0EwooorI1CiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACnRrvkC+pptWLVMkue3ApxV2RUlyxbLNFFFdJ5oUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAVL6MnbIO3BqlWu6B0Kt0IrKkQxuUbqK6KUrqxEkNooorUkKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigBRwc1KDkZqGnxt2rnxELxuuh1YafLLlfUkooorgPQCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAADJwKvxpsjC+lVraPc289B0+tW61gupx4id3yoKKKK1OYKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACqt7DuXzB1Uc/SrVFOLs7iepj0VPcweS+VB2Hp7e1QV1ppq6MwooopgFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABVuzg3ZkbpyAKhghM0mOdo6n0rSACqFHQDArKpKysVFdSjIhjcqfzptXZovMT/aHSqRGDg158o2Z6dKpzrzCiiipNQooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKVVLMFHU0lW7eLYu453H9KqKuzOpNQjclRQiBR2paKK3PObvqFFFFMAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAGyIJEKN0NZksZikKHn0PrWrUc0KzJtbr2PpVwnyslq5l0U6SNonKsOf502uogKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKciF3Cr1JpFUuwVRkntWlb24hX1Y9TUTmooaVx0MQhj2jnuT60+iiuVu5YVXuYcgyL17irFFJq6LhJxd0Z1FTzwbcug47j0qCudqx6MJqSugooopFBRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFSwQeYdzfd/nTSuTKSirsdbw7j5jdAeBVqgDAwKK3Ssjz5zc3dhRRRVEBRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQBHNCsybW69j6VnSRPE21xj37GtWmyRrKhVhx/KrhPlJauZNFTz2zQkkcp61BXSmnqiAooopgFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFORGdtqqSfanwwPMeBhc8n0rQihSFcKOvUnqaznNRGlcbb24hX1Y9TUtFFczbbuywooooGFFFFABVae3wd0Y47gVZoqWky4TcHdGdRVua3D5ZeG9PWqjKVJBGCKxcWjvhUU1oFFFFSWFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFAGTgVZitsfNJ19KaTZE5qCuxkMBc7mBC/zq2BgYFFFbxikcE6jm9QoooqiAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAIBGCMg1UnsgctFwf7vb8Kt0U4ycdhNXMl0ZG2spB96bWs8aSDDqDVSWxYcxncPQ9a3jUT3IcSpRTnRkbaykH3ptaiCiiigAooooAKKKKACiiigAooooAKKKKACilALHCgk+gqzHZOx/eHaPTqaTkluFisAWOFBJ9BVqGyJ5l4H90GrUcMcQ+RefXvT6wlVb2LURAAowoAHoKWiisigooooAKKKKACiiigAooooAKZJEsg+Yc+o60+ikCbTuilJA6c4yPUVHWjUT2yPyPlPtWbh2OuGI6SKdFPeCROSMj1FMrNqx0pp7BRRRSGFFFFABRRRQAUUUUAFFFFABRRRQAUUU9Ink5VePU0WuJtLVjKekLydBx6mrEdsq8v8AMf0qYDAwK0UO5zzxCWkSOOFY+nJ9TUlFFapWORtt3YUUUUxBRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFACMqsMMoI9xUD2UbfdJQ/mKsUU1JrYVjPeylU/Lhh7GoWRk+8pXPqMVrUVoqr6i5THorVMMTZzGvPU4pn2SD+5+pq/aoXKZtFX/sMX95/zFH2GL+8/5in7WIuVlCir/wBhi/vP+Yp4tIAPuZ98mj2sQ5WZtKqsxwqkn2FaYgiUYEa/iM1JUur2Q+Uzks5m6qFGO5qwljGvLsW/QVZorN1JMdkNSNIxhFA+lOooqBhRRRQMKKKKACiiigAooooAKKKKACiiigAooooAKKKKACmPDG/VRn1FPopWuNNrYrNaf3G/A1EYZF6ofw5q9RUOCNo15rczqK0CoYYYA/WmmCJjkoPw4qfZs1WJXVFGirhtoz0BH0NJ9kj9W/OlyMr6xAqUVb+yR+rfnQLWMHnJ+po5GHt4FSirogiBzsH408Kq/dUD6Cn7NkvEroiisUjdENSpaMfvsB7CrVFUoIyliJPYjWCNf4c/XmpKKKtKxi5N7hRRRTEFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQB//2Q==";
const dbE = (d) => {
  d["site/catalogue"] = {
    annees: [
      { id: "p1", nom: "P1", sous: "1re année" },
      { id: "p2", nom: "P2", sous: "2e année" },
    ],
    matieres: [{ id: "p2-visceral", annee: "p2", nom: "Viscéral", emoji: "🫀" }],
    outils: {
      "qcm-foie": { perso: true, type: "qcm", titre: "QCM · Le foie", emoji: "📝", annee: "p2", matiere: "p2-visceral" },
      "fiche-foie": { perso: true, type: "fiche", titre: "Vascularisation du foie", emoji: "🗂️", icone: "estomac", annee: "p2", matiere: "p2-visceral" },
    },
    masques: {},
    verrous: {},
  };
  d["contenus/qcm-foie"] = {
    type: "qcm",
    titre: "QCM · Le foie",
    questions: [
      {
        q: "Concernant la veine porte :",
        choix: [
          "Elle draine le tube digestif",
          "Elle naît derrière la tête du pancréas",
          "Elle apporte la majorité de l'oxygène du foie",
          "Elle se jette dans la veine cave supérieure",
        ],
        bonnes: [0, 1],
        explication: "Réunion des veines mésentérique supérieure et splénique.\nPrès des trois quarts du débit hépatique.",
        image: "img1",
      },
      { q: "Le foie est situé :", choix: ["Dans l'hypochondre droit", "Dans la fosse iliaque gauche"], bonnes: [0], explication: "", image: "" },
    ],
  };
  d["contenus/fiche-foie"] = {
    type: "fiche",
    titre: "Vascularisation du foie",
    blocs: [
      { t: "titre", v: "Double apport" },
      {
        t: "texte",
        v: "Le foie reçoit **deux apports** : l'artère hépatique propre et la veine porte.\n\n- Artère hépatique propre : sang oxygéné\n- Veine porte : nutriments du tube digestif",
      },
      { t: "image", v: "img1", legende: "Rapports de la veine porte" },
    ],
  };
  d["medias/img1"] = { data: img, nom: "schema", le: 0 };
};
const err = (p) => p.erreurs.filter((e) => !/Service/.test(e));
SCENARIOS.push(
  ["a-editeur", { role: "admin", l: 1440, h: 1400, url: "#edit-qcm-foie", db: dbE, attente: 1200 }],
  ["a-editeur-tel", { role: "admin", l: 360, h: 1400, url: "#edit-qcm-foie", db: dbE, attente: 1200 }],
  ["a-editeur-fiche", { role: "admin", l: 1440, h: 1000, url: "#edit-fiche-foie", db: dbE, attente: 1200, theme: "sombre" }],
);
