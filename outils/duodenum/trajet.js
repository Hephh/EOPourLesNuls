/* Trajet d'un nutriment (onglet Digestion) : schéma simplifié du tube digestif, vue de face (foie à gauche de l'image,
   estomac à droite). On choisit Glucides, Lipides, Protéines ou Fibres ; la bille suit le trajet étape par étape, se fragmente
   à mesure qu'elle est coupée, les organes qui agissent s'allument et l'explication de l'étape s'affiche dessous.
   Textes repris des frises de la page (mêmes contenus, version courte). Animation coupée si mouvement réduit ou data-anim="off". */
(() => {
  const racine = document.getElementById("trajet");
  if (!racine) return;
  const svg = racine.querySelector("svg"), voie = svg.querySelector("#tj-voie"), bille = svg.querySelector("#tj-bille");
  const carte = racine.querySelector(".tj-carte"), points = racine.querySelector(".tj-points");
  const lecture = racine.querySelector("[data-tj=lecture]"), prec = racine.querySelector("[data-tj=prec]"), suiv = racine.querySelector("[data-tj=suiv]");
  const sansAnim = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.anim === "off";

  /* stations le long du tracé (x, y) : la fraction du chemin est retrouvée par l'échantillonnage du tracé */
  const STATIONS = { bouche: [150, 24], estomac: [212, 132], duodenum: [99, 186], jejunum: [180, 247], grele: [130, 275], ileon: [92, 318], colon: [246, 300] };
  /* sorties : tracés propres, la bille les suit pour la dernière étape */
  const SORTIES = { porte: "tj-porte", lymphe: "tj-lymphe", sang: "tj-sang", general: "tj-general", arteres: "tj-arteres", thoracique: "tj-thoracique", retour: "tj-retour" };

  /* niveaux (0 à 3) = cases de la carte ci-dessus, pour colorer les stations */
  const NIV = {
    glucides: { bouche: 1, estomac: 0, duodenum: 3, grele: 3, colon: 1 },
    lipides: { bouche: 1, estomac: 1, duodenum: 3, grele: 3, colon: 0 },
    proteines: { bouche: 0, estomac: 2, duodenum: 3, grele: 3, colon: 1 },
    fibres: { bouche: 0, estomac: 0, duodenum: 0, grele: 0, colon: 3 },
  };
  const ZONE = { bouche: "bouche", estomac: "estomac", duodenum: "duodenum", jejunum: "grele", grele: "grele", ileon: "grele", colon: "colon" };

  /* étapes : où (station ou sortie), lieu affiché, titre, texte, organes allumés, nombre de fragments de la bille */
  const E = {
    glucides: [
      { a: "bouche", lieu: "Bouche", t: "Amylase salivaire", x: "Amidon → maltose et dextrines. Action brève.", on: ["saliv"], n: 2 },
      { a: "estomac", lieu: "Estomac", t: "Aucune enzyme pour les sucres", x: "L'acidité inactive l'amylase salivaire.", on: ["estomac"], n: 2 },
      { a: "duodenum", lieu: "Duodénum", t: "Amylase pancréatique", x: "Amidon restant → maltose et petits fragments.", on: ["panc", "wirsung"], n: 5 },
      { a: "grele", lieu: "Intestin grêle", t: "Bordure en brosse : maltase, saccharase, lactase", x: "Disaccharides → glucose, fructose, galactose.", on: ["grele"], n: 8 },
      { s: "porte", lieu: "Vers le foie", t: "Veines de l'intestin → veine mésentérique supérieure → veine porte → foie", x: "Absorption : SGLT1, GLUT5, puis GLUT2.", on: ["porte", "foie"], n: 8 },
      { s: "porte", reste: 1, lieu: "Foie", t: "Stockage du glucose", x: "Glycogène (glycogenèse, sous insuline) ; excès → acides gras.", on: ["foie"], n: 8 },
      { s: "general", lieu: "Retour au cœur", t: "Veines hépatiques → veine cave inférieure → oreillette droite → ventricule droit → tronc pulmonaire → artères pulmonaires → poumons → veines pulmonaires → oreillette gauche", x: "Passage par les poumons (petite circulation).", on: ["coeur"], n: 8 },
      { s: "arteres", lieu: "Circulation artérielle", t: "Oreillette gauche → ventricule gauche → aorte → crosse de l'aorte → aorte thoracique → aorte abdominale → artères des organes", x: "Le glucose est distribué à toutes les cellules.", on: ["coeur", "arteres"], n: 8 },
    ],
    lipides: [
      { a: "bouche", lieu: "Bouche", t: "Lipase linguale", x: "Rôle minime chez l'adulte.", on: [], n: 1 },
      { a: "estomac", lieu: "Estomac", t: "Lipase gastrique", x: "Début de la digestion des triglycérides, première émulsion.", on: ["estomac"], n: 2 },
      { a: "duodenum", lieu: "Duodénum", t: "Bile, puis lipase pancréatique", x: "La bile émulsionne ; lipase + colipase : TG → 2-monoglycéride + 2 acides gras.", on: ["vb", "bile", "panc", "wirsung"], n: 6 },
      { a: "jejunum", lieu: "Jéjunum", t: "Micelles, puis chylomicrons", x: "Dans l'entérocyte : TG reconstruits dans le REL, apoB-48 fabriquée dans le REG, chylomicron emballé par l'appareil de Golgi puis expulsé par exocytose.", on: ["grele"], n: 8 },
      { a: "ileon", lieu: "Iléon", t: "Retour des sels biliaires", x: "Réabsorbés, ils retournent au foie (cycle entéro-hépatique).", on: ["grele", "foie"], n: 8 },
      { s: "lymphe", lieu: "Lymphe", t: "Chylifère → vaisseaux lymphatiques → citerne du chyle (de Pecquet) → canal thoracique", x: "Les chylomicrons ne passent pas par la veine porte.", on: ["lymphe"], n: 8 },
      { s: "thoracique", lieu: "Retour au cœur", t: "Canal thoracique → veine sous-clavière gauche → tronc veineux brachiocéphalique gauche → veine cave supérieure → oreillette droite → ventricule droit → tronc pulmonaire → artères pulmonaires → poumons → veines pulmonaires → oreillette gauche", x: "Passage par les poumons (petite circulation).", on: ["lymphe", "coeur"], n: 8 },
      { s: "arteres", lieu: "Circulation artérielle", t: "Oreillette gauche → ventricule gauche → aorte → crosse de l'aorte → aorte thoracique → aorte abdominale", x: "Les chylomicrons circulent dans tout l'organisme.", on: ["coeur", "arteres"], n: 8 },
      { s: "retour", lieu: "Foie", t: "Aorte abdominale → tronc cœliaque → artère hépatique commune → artère hépatique propre → foie", x: "Le foie capte les restes de chylomicrons.", on: ["foie"], n: 8 },
    ],
    proteines: [
      { a: "bouche", lieu: "Bouche", t: "Aucune action chimique", x: "Seulement la mastication.", on: [], n: 1 },
      { a: "estomac", lieu: "Estomac", t: "HCl et pepsine", x: "Protéines → polypeptides.", on: ["estomac"], n: 3 },
      { a: "duodenum", lieu: "Duodénum", t: "Protéases pancréatiques", x: "Trypsine, chymotrypsine… Polypeptides → petits peptides + acides aminés.", on: ["panc", "wirsung"], n: 6 },
      { a: "grele", lieu: "Intestin grêle", t: "Bordure en brosse : peptidases", x: "→ acides aminés, di- et tripeptides.", on: ["grele"], n: 8 },
      { s: "porte", lieu: "Vers le foie", t: "Veines de l'intestin → veine mésentérique supérieure → veine porte → foie", x: "Absorption couplée au sodium (et PepT1).", on: ["porte", "foie"], n: 8 },
      { s: "porte", reste: 1, lieu: "Foie", t: "Tri des acides aminés", x: "Protéines du plasma (albumine) ; excès → urée.", on: ["foie"], n: 8 },
      { s: "general", lieu: "Retour au cœur", t: "Veines hépatiques → veine cave inférieure → oreillette droite → ventricule droit → tronc pulmonaire → artères pulmonaires → poumons → veines pulmonaires → oreillette gauche", x: "Passage par les poumons (petite circulation).", on: ["coeur"], n: 8 },
      { s: "arteres", lieu: "Circulation artérielle", t: "Oreillette gauche → ventricule gauche → aorte → crosse de l'aorte → aorte thoracique → aorte abdominale → artères des organes", x: "Les acides aminés sont distribués à toutes les cellules.", on: ["coeur", "arteres"], n: 8 },
    ],
    fibres: [
      { a: "bouche", lieu: "Bouche", t: "Seulement mâchées", x: "Aucune enzyme humaine ne les coupe.", on: [], n: 1 },
      { a: "ileon", lieu: "Estomac → grêle", t: "Traversée intacte", x: "Ni acide ni enzymes ne les dégradent.", on: [], n: 1 },
      { a: "colon", lieu: "Côlon", t: "Fermentation par le microbiote", x: "Solubles → acides gras à chaîne courte + gaz. Insolubles : volume des selles, transit.", on: ["colon"], n: 5 },
      { s: "sang", lieu: "Côlon", t: "Butyrate", x: "Nourrit les cellules du côlon.", on: ["sang", "colon"], n: 5 },
      { s: "sang", reste: 1, lieu: "Vers le foie", t: "Veines du côlon → veines mésentériques → veine porte → foie", x: "Autres acides gras à chaîne courte.", on: ["foie"], n: 5 },
    ],
  };

  /* fraction du tracé de chaque station (point du tracé le plus proche) */
  const L = voie.getTotalLength(), FR = {};
  for (const [k, [x, y]] of Object.entries(STATIONS)) {
    let best = 0, d = Infinity;
    for (let i = 0; i <= 600; i++) { const p = voie.getPointAtLength((L * i) / 600), dd = (p.x - x) ** 2 + (p.y - y) ** 2; if (dd < d) { d = dd; best = i / 600; } }
    FR[k] = best;
  }
  const pt = (f) => voie.getPointAtLength(L * f);

  /* bille : n fragments disposés en grappe */
  const GRAPPE = [[0, 0], [4, -2], [-4, 2], [2, 4], [-2, -4], [5, 3], [-5, -1], [0, 6]];
  const dessinerBille = (n, nut) => {
    const r = n <= 1 ? 6.5 : n <= 3 ? 4.2 : 3;
    bille.setAttribute("data-nut", nut);
    bille.innerHTML = GRAPPE.slice(0, Math.max(1, n)).map(([x, y]) => `<circle cx="${n <= 1 ? 0 : x}" cy="${n <= 1 ? 0 : y}" r="${r}"/>`).join("");
  };
  const placer = (p) => bille.setAttribute("transform", `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`);

  let nut = "glucides", i = 0, anim = 0, auto = 0, pos = { f: 0, s: null };

  const stationsCouleur = () => svg.querySelectorAll(".tj-stn").forEach((c) => {
    const k = c.dataset.k, niv = NIV[nut][ZONE[k]];
    c.setAttribute("class", "tj-stn n" + niv + (E[nut].some((e) => e.a === k) ? "" : " hors"));
  });

  const allumer = (liste) => svg.querySelectorAll("[data-org]").forEach((g) => g.classList.toggle("on", liste.includes(g.dataset.org)));

  function aller(e, vite) {
    cancelAnimationFrame(anim);
    const fin = e.s ? null : FR[e.a];
    if (sansAnim() || vite) {
      placer(e.s ? (() => { const p = svg.querySelector("#" + SORTIES[e.s]); return p.getPointAtLength(p.getTotalLength()); })() : pt(fin));
      pos = e.s ? { f: pos.f, s: e.s } : { f: fin, s: null };
      return;
    }
    /* déplacement : le long du tube jusqu'à la station, ou de la position actuelle puis le long de la sortie */
    const etapes = [];
    if (e.s) {
      const p = svg.querySelector("#" + SORTIES[e.s]), lp = p.getTotalLength();
      etapes.push({ d: 900 + lp * 6, f: (t) => p.getPointAtLength(lp * t) });
    } else {
      const de = pos.s ? 0 : pos.f;
      if (fin < de) etapes.push({ d: 1, f: () => pt(fin) });
      else etapes.push({ d: 500 + (fin - de) * 2600, f: (t) => pt(de + (fin - de) * t) });
    }
    pos = e.s ? { f: pos.f, s: e.s } : { f: fin, s: null };
    let k = 0, t0 = performance.now();
    const pas = (now) => {
      const et = etapes[k], t = Math.min(1, (now - t0) / et.d), ease = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      placer(et.f(ease));
      if (t < 1) anim = requestAnimationFrame(pas);
      else if (++k < etapes.length) { t0 = now; anim = requestAnimationFrame(pas); }
    };
    anim = requestAnimationFrame(pas);
  }

  const ins = (t) => t.replace(/ ([;:!?])/g, "\u00a0$1"); /* pas de « ; » ni de « : » en début de ligne */
  const rendu = (e, j) => `<p class="tj-lieu"><span>Étape ${j + 1} sur ${E[nut].length}</span>${e.lieu}</p><p class="tj-t">${ins(e.t)}</p><p class="tj-x">${ins(e.x)}</p>`;

  function montrer(n, vite) {
    const liste = E[nut];
    i = Math.max(0, Math.min(liste.length - 1, n));
    const e = liste[i];
    dessinerBille(e.n, nut);
    allumer(e.on);
    svg.querySelectorAll("[data-sortie]").forEach((p) => p.classList.toggle("on", p.dataset.sortie === e.s));
    aller(e, vite || e.reste);
    carte.innerHTML = rendu(e, i);
    points.innerHTML = liste.map((x, j) => `<button type="button" class="tj-pt${j === i ? " ici" : j < i ? " vu" : ""}" data-i="${j}" aria-label="Étape ${j + 1} : ${x.lieu}"${j === i ? ' aria-current="step"' : ""}><span></span></button>`).join("");
    prec.disabled = i === 0;
    suiv.disabled = i === liste.length - 1;
  }

  function arreter() { clearInterval(auto); auto = 0; lecture.setAttribute("aria-pressed", "false"); lecture.querySelector("span").textContent = "Lecture"; }
  function lancer() {
    if (i >= E[nut].length - 1) { pos = { f: 0, s: null }; montrer(0, true); }
    lecture.setAttribute("aria-pressed", "true"); lecture.querySelector("span").textContent = "Pause";
    auto = setInterval(() => { if (i >= E[nut].length - 1) return arreter(); montrer(i + 1); }, 3800);
  }

  /* carte à hauteur constante pour un nutriment : rien ne bouge en changeant d'étape */
  function caler() {
    carte.style.minHeight = "";
    const garde = carte.innerHTML;
    let h = 0;
    E[nut].forEach((e) => { carte.innerHTML = rendu(e, 0); h = Math.max(h, carte.offsetHeight); });
    carte.innerHTML = garde;
    if (h) carte.style.minHeight = h + "px";
  }
  addEventListener("resize", () => { clearTimeout(caler.t); caler.t = setTimeout(caler, 150); });

  function choisir(n) {
    nut = n;
    racine.querySelectorAll("[data-nut-btn]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.nutBtn === n)));
    racine.dataset.nut = n;
    stationsCouleur();
    pos = { f: 0, s: null };
    montrer(0, true);
    caler();
  }

  racine.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.nutBtn) { arreter(); choisir(b.dataset.nutBtn); return; }
    if (b.dataset.i) { arreter(); const j = +b.dataset.i; if (j < i) { pos = { f: 0, s: null }; montrer(j, true); } else montrer(j); return; }
    if (b === prec) { arreter(); pos = { f: 0, s: null }; montrer(i - 1, true); }
    else if (b === suiv) { arreter(); montrer(i + 1); }
    else if (b === lecture) auto ? arreter() : lancer();
  });
  /* toucher une station du schéma : aller à l'étape correspondante */
  svg.addEventListener("click", (ev) => {
    const c = ev.target.closest(".tj-stn");
    if (!c) return;
    const j = E[nut].findIndex((e) => e.a === c.dataset.k);
    if (j >= 0) { arreter(); if (j < i) { pos = { f: 0, s: null }; montrer(j, true); } else montrer(j); }
  });
  /* hors de l'écran ou onglet changé : la lecture s'arrête */
  new IntersectionObserver((es) => es.forEach((x) => { if (!x.isIntersecting && auto) arreter(); if (x.isIntersecting && !parseFloat(carte.style.minHeight)) caler(); })).observe(racine);

  choisir("glucides");
})();
