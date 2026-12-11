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
      { a: "bouche", lieu: "Bouche", t: "Amylase salivaire", x: "Amidon → maltose et petits fragments (dextrines). Action brève et limitée.", on: ["saliv"], n: 2 },
      { a: "estomac", lieu: "Estomac", t: "Aucune enzyme pour les sucres", x: "L'acidité inactive l'amylase salivaire.", on: ["estomac"], n: 2 },
      { a: "duodenum", lieu: "Duodénum", t: "Amylase pancréatique", x: "Versée par le pancréas au niveau de la papille. Amidon restant → disaccharides (maltose) et petits fragments.", on: ["panc", "wirsung"], n: 5 },
      { a: "grele", lieu: "Intestin grêle", t: "Bordure en brosse : maltase, saccharase, lactase", x: "Maltose → glucose + glucose · saccharose → glucose + fructose · lactose → glucose + galactose.", on: ["grele"], n: 8 },
      { s: "porte", lieu: "Vers le sang", t: "Veines de l'intestin → veine mésentérique supérieure → veine porte → foie", x: "Glucose et galactose entrent avec le sodium (SGLT1), le fructose par GLUT5 ; tous ressortent par GLUT2, puis rejoignent le foie par la veine porte.", on: ["porte", "foie"], n: 8 },
      { s: "porte", reste: 1, lieu: "Foie", t: "Stockage et transformation", x: "Le foie retient une grande partie du glucose : stocké en glycogène (glycogenèse, favorisée par l'insuline), dégradé par la glycolyse, ou transformé en acides gras quand il est en excès. Fructose et galactose y sont convertis en dérivés du glucose.", on: ["foie"], n: 8 },
      { s: "general", lieu: "Retour au cœur", t: "Veines hépatiques → veine cave inférieure → oreillette droite → ventricule droit → tronc pulmonaire → artères pulmonaires → poumons → veines pulmonaires → oreillette gauche", x: "Passage par les poumons (petite circulation) : le sang se charge en oxygène avant de revenir au cœur gauche.", on: ["coeur"], n: 8 },
      { s: "arteres", lieu: "Circulation artérielle", t: "Oreillette gauche → ventricule gauche → aorte → crosse de l'aorte → aorte thoracique → aorte abdominale → artères des organes → capillaires", x: "Le ventricule gauche éjecte le sang dans l'aorte ; les artères le distribuent à tous les organes. Dans les capillaires, le glucose passe aux cellules : muscles et tissu adipeux sous l'effet de l'insuline (GLUT4), cerveau en continu. Entre les repas, le foie libère du glucose à partir de son glycogène (glycogénolyse).", on: ["coeur", "arteres"], n: 8 },
    ],
    lipides: [
      { a: "bouche", lieu: "Bouche", t: "Lipase linguale", x: "Rôle minime chez l'adulte.", on: [], n: 1 },
      { a: "estomac", lieu: "Estomac", t: "Lipase gastrique", x: "Commence à couper les triglycérides ; le brassage réalise une première émulsion.", on: ["estomac"], n: 2 },
      { a: "duodenum", lieu: "Duodénum", t: "Bile, puis lipase pancréatique", x: "La bile (foie, stockée dans la vésicule, libérée sous l'effet de la CCK) émulsionne : les grosses gouttes deviennent de fines gouttelettes. Lipase pancréatique + colipase : TG → 2-monoglycéride + 2 acides gras.", on: ["vb", "bile", "panc", "wirsung"], n: 6 },
      { a: "jejunum", lieu: "Jéjunum", t: "Micelles, puis chylomicrons", x: "Les sels biliaires transportent les produits de digestion jusqu'à l'entérocyte, où les TG sont reconstruits puis intégrés aux chylomicrons.", on: ["grele"], n: 8 },
      { a: "ileon", lieu: "Iléon", t: "Retour des sels biliaires", x: "Les sels biliaires sont réabsorbés et retournent au foie (cycle entéro-hépatique).", on: ["grele", "foie"], n: 8 },
      { s: "lymphe", lieu: "Vers le sang", t: "Chylifère → vaisseaux lymphatiques → citerne du chyle (de Pecquet) → canal thoracique", x: "Les chylomicrons passent dans la lymphe, sans passer par le foie. Les acides gras à chaîne courte, eux, rejoignent directement la veine porte.", on: ["lymphe"], n: 8 },
      { s: "thoracique", lieu: "Retour au cœur", t: "Canal thoracique → veine sous-clavière gauche → tronc veineux brachiocéphalique gauche → veine cave supérieure → oreillette droite → ventricule droit → tronc pulmonaire → artères pulmonaires → poumons → veines pulmonaires → oreillette gauche", x: "Les chylomicrons entrent dans le sang veineux près du cœur, sans être passés par le foie.", on: ["lymphe", "coeur"], n: 8 },
      { s: "arteres", lieu: "Circulation artérielle", t: "Oreillette gauche → ventricule gauche → aorte → crosse de l'aorte → aorte thoracique → aorte abdominale → artères des organes → capillaires", x: "L'aorte et les artères conduisent les chylomicrons jusqu'aux capillaires de tous les tissus, en particulier du tissu adipeux et des muscles.", on: ["coeur", "arteres"], n: 8 },
      { s: "arteres", reste: 1, lieu: "Tissu adipeux et muscles", t: "Lipoprotéine lipase", x: "Dans les capillaires, la lipoprotéine lipase coupe les triglycérides des chylomicrons : les acides gras entrent dans les cellules, mis en réserve (tissu adipeux) ou utilisés pour l'énergie (muscles, cœur).", on: ["lymphe"], n: 8 },
      { s: "retour", lieu: "Foie", t: "Aorte abdominale → tronc cœliaque → artère hépatique commune → artère hépatique propre → foie", x: "Restes de chylomicrons : les chylomicrons appauvris (remnants) sont captés par le foie, qui renvoie ensuite des lipides vers les tissus sous forme de VLDL. Trajet complet depuis le canal thoracique : veine sous-clavière gauche → tronc veineux brachiocéphalique gauche → veine cave supérieure → oreillette droite → ventricule droit → tronc pulmonaire → artères pulmonaires → poumons → veines pulmonaires → oreillette gauche → ventricule gauche → aorte → crosse de l'aorte → aorte thoracique → aorte abdominale → tronc cœliaque → artère hépatique commune → artère hépatique propre → foie.", on: ["foie"], n: 8 },
    ],
    proteines: [
      { a: "bouche", lieu: "Bouche", t: "Aucune action chimique", x: "Seulement la mastication.", on: [], n: 1 },
      { a: "estomac", lieu: "Estomac", t: "HCl et pepsine", x: "L'HCl (cellules pariétales) déplie les protéines et active le pepsinogène. Pepsine : protéines → polypeptides.", on: ["estomac"], n: 3 },
      { a: "duodenum", lieu: "Duodénum", t: "Protéases pancréatiques", x: "Entérokinase → trypsine, qui active chymotrypsine, élastase et carboxypeptidases (version des manuels ; voir la fiche pour celle du cours). Polypeptides → petits peptides + acides aminés.", on: ["panc", "wirsung"], n: 6 },
      { a: "grele", lieu: "Intestin grêle", t: "Bordure en brosse : aminopeptidases, dipeptidases", x: "→ acides aminés, di- et tripeptides.", on: ["grele"], n: 8 },
      { s: "porte", lieu: "Vers le sang", t: "Veines de l'intestin → veine mésentérique supérieure → veine porte → foie", x: "Acides aminés (transporteurs couplés au sodium) et di/tripeptides (PepT1) → veine porte → foie.", on: ["porte", "foie"], n: 8 },
      { s: "porte", reste: 1, lieu: "Foie", t: "Tri des acides aminés", x: "Le foie fabrique les protéines du plasma (albumine, facteurs de la coagulation). L'excès d'acides aminés est désaminé : l'ammoniac devient de l'urée, éliminée par les reins ; le reste de la molécule sert à la néoglucogenèse ou est mis en réserve.", on: ["foie"], n: 8 },
      { s: "general", lieu: "Retour au cœur", t: "Veines hépatiques → veine cave inférieure → oreillette droite → ventricule droit → tronc pulmonaire → artères pulmonaires → poumons → veines pulmonaires → oreillette gauche", x: "Passage par les poumons (petite circulation) : le sang se charge en oxygène avant de revenir au cœur gauche.", on: ["coeur"], n: 8 },
      { s: "arteres", lieu: "Circulation artérielle", t: "Oreillette gauche → ventricule gauche → aorte → crosse de l'aorte → aorte thoracique → aorte abdominale → artères des organes → capillaires", x: "Les artères distribuent les acides aminés à tous les organes ; dans les capillaires, ils passent aux cellules, qui en fabriquent leurs protéines (muscles, enzymes, hormones, anticorps). L'organisme ne les stocke pas : le surplus est dégradé.", on: ["coeur", "arteres"], n: 8 },
    ],
    fibres: [
      { a: "bouche", lieu: "Bouche", t: "Seulement mâchées", x: "Aucune enzyme humaine ne sait couper les fibres.", on: [], n: 1 },
      { a: "ileon", lieu: "Estomac → grêle", t: "Traversée intacte", x: "Ni l'acide, ni les enzymes du pancréas, ni la bordure en brosse ne les dégradent.", on: [], n: 1 },
      { a: "colon", lieu: "Côlon", t: "Fermentation par le microbiote", x: "Fibres solubles (pectines, inuline…) → acides gras à chaîne courte (acétate, propionate, butyrate) + gaz. Fibres insolubles (cellulose…) : retiennent l'eau, augmentent le volume des selles et accélèrent le transit.", on: ["colon"], n: 5 },
      { s: "sang", lieu: "Ensuite", t: "Butyrate et acides gras à chaîne courte", x: "Le butyrate nourrit les cellules du côlon ; les autres acides gras à chaîne courte passent dans le sang.", on: ["sang", "colon"], n: 5 },
      { s: "sang", reste: 1, lieu: "Foie et tissus", t: "Veines du côlon → veines mésentériques → veine porte → foie", x: "Devenir des acides gras à chaîne courte : le propionate y sert à la néoglucogenèse ; l'acétate passe dans la circulation générale et sert de carburant aux tissus.", on: ["foie"], n: 5 },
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

  function montrer(n, vite) {
    const liste = E[nut];
    i = Math.max(0, Math.min(liste.length - 1, n));
    const e = liste[i];
    dessinerBille(e.n, nut);
    allumer(e.on);
    svg.querySelectorAll("[data-sortie]").forEach((p) => p.classList.toggle("on", p.dataset.sortie === e.s));
    aller(e, vite || e.reste);
    const ins = (t) => t.replace(/ ([;:!?])/g, "\u00a0$1"); /* pas de « ; » ni de « : » en début de ligne */
    carte.innerHTML = `<p class="tj-lieu"><span>Étape ${i + 1} sur ${liste.length}</span>${e.lieu}</p><p class="tj-t">${ins(e.t)}</p><p class="tj-x">${ins(e.x)}</p>`;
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

  function choisir(n) {
    nut = n;
    racine.querySelectorAll("[data-nut-btn]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.nutBtn === n)));
    racine.dataset.nut = n;
    stationsCouleur();
    pos = { f: 0, s: null };
    montrer(0, true);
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
  new IntersectionObserver((es) => es.forEach((x) => { if (!x.isIntersecting && auto) arreter(); })).observe(racine);

  choisir("glucides");
})();
