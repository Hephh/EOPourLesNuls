/* =====================================================================
   Ostéopathie crânienne (P2) : moteur de la page outils/cranien.html.
   Données : window.CRANIEN (donnees.js). Crâne 3D : crane3d.js (module ES chargé à la demande, une seule instance).
   Progression : localStorage « cranien » = { t, tech: { <n>: { e: 1 su | 0 à revoir, n, d } }, q: { <id>: 1 | 0 }, j: { <jeu>: { b, n, d } }, lu },
   synchronisée par Compte.enregistrerModule ; maîtrise dans « maitrise:cranien ».
   Vidéos de l'école : membres Premium et administrateur seulement (Compte.videosPremium lit Firestore premium/cranien) ;
   aucune trace des vidéos dans les fichiers du site.
   ===================================================================== */
(() => {
  "use strict";
  const H = window.CRANIEN, ID = "cranien";
  const URL3D = new URL("cranien/crane3d.js?v=13", location.href).href;
  const PADLET = { id: "board_m41pvaePPWmKvxVO", lecteur: "https://mediagci.padlet.com/1/widget?url=", compte: "cc33bc6b9fa2dcffb7db4d7877260139" };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const typo = (s) => String(s).replace(/ ([:;?!»])/g, " $1").replace(/« /g, "« ");
  const esc = (s) => typo(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const melanger = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const C = () => window.Compte;
  const reduit = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.anim === "off";
  const groupe = (id) => H.groupes.find((g) => g.id === id);
  const tech = (n) => H.techniques.find((t) => t.id === String(n));
  const titre = (t) => (document.title = t + " · Ostéopathie crânienne · EOPour les nuls");
  const duree = (s) => (s ? Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0") + " s" : "");

  const SVG = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    tourne: SVG('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 3.5V8h4.5"/>'),
    cube: SVG('<path d="M12 3 4 7.5v9L12 21l8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>'),
    lire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    pause: SVG('<path d="M9 5v14M15 5v14"/>'),
    gauche: SVG('<path d="M15 5l-7 7 7 7"/>'), droite: SVG('<path d="M9 5l7 7-7 7"/>'),
    tourner: SVG('<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 21v-5h-5"/>'),
    fermer: SVG('<path d="M6 6l12 12M18 6 6 18"/>'),
  };
  const PREM = '<span class="badge-premium">Premium</span>';

  /* ---------- progression ---------- */
  const vierge = () => ({ t: 0, tech: {}, q: {}, j: {}, lu: {} });
  function lire() {
    try {
      const s = JSON.parse(localStorage.getItem(ID) || "null");
      if (s && typeof s === "object") {
        const v = vierge();
        for (const k of ["tech", "q", "j", "lu"]) v[k] = s[k] && typeof s[k] === "object" && !Array.isArray(s[k]) ? s[k] : {};
        v.t = +s.t || 0;
        return v;
      }
    } catch (e) { /* état illisible : on repart de zéro */ }
    return vierge();
  }
  let S = lire();
  const nbSues = () => H.techniques.filter((t) => S.tech[t.id]?.e === 1).length;
  function maitrise() {
    const q = H.qcm.filter((x) => S.q[x.id] === 1).length / H.qcm.length;
    return Math.round(100 * (nbSues() / H.techniques.length + q) / 2);
  }
  function save() {
    S.t = Date.now();
    try { localStorage.setItem(ID, JSON.stringify(S)); localStorage.setItem("maitrise:" + ID, String(maitrise())); } catch (e) { /* stockage plein */ }
    C()?.enregistrerModule?.(ID, S);
  }
  let tToast = 0;
  function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tToast); tToast = setTimeout(() => t.classList.remove("on"), 1800); }

  /* ---------- compte : administrateur, Premium, vidéos ---------- */
  let ADMIN = false, PREMIUM = false, VID = null;
  addEventListener("compte-pret", async () => {
    S = lire();
    try { ADMIN = !!(await C().estAdmin()); } catch (e) { ADMIN = false; }
    PREMIUM = ADMIN || !!C().estPremium?.();
    VID = null;
    if (PREMIUM) { try { VID = (await C().videosPremium(ID)) || {}; } catch (e) { VID = {}; } }
    // nouvelle mise en page seulement là où le compte change l'affichage (vidéos, avancement), jamais au milieu d'une partie
    const enJeu = vueCourante === "jeux" && /^#jeux\//.test(location.hash);
    if (["techniques", "tirage", "theorie"].includes(vueCourante) || (vueCourante === "qcm" && !QS.serie) || (vueCourante === "jeux" && !enJeu)) route();
  });
  const SID = /^[0-9a-f]{32}$/;
  const aVideo = (t) => !!(PREMIUM && VID && VID[t.n] && SID.test(VID[t.n].video || ""));
  const lecteur = (v) => PADLET.lecteur + encodeURIComponent("https://api.cloudflare.com/client/v4/accounts/" + PADLET.compte + "/stream/" + v.video) + "&autoplay=true";
  const cadre = (n, v) => `<div class="cr-cadre"><iframe src="${esc(lecteur(v))}" title="Démonstration de la technique ${n}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  function blocVideo(t) {
    if (!aVideo(t)) return "";
    const v = VID[t.n], commune = Object.keys(VID).filter((k) => k !== String(t.n) && VID[k].post === v.post);
    return `<figure class="cr-video"><button type="button" class="cr-affiche" data-act="video" data-n="${t.n}" aria-label="Lire la démonstration de l'école${v.duree ? " (" + duree(v.duree) + ")" : ""}">`
      + `<img src="https://videodelivery.net/${v.video}/thumbnails/thumbnail.jpg?time=6s&amp;height=360" alt="" decoding="async" loading="lazy">`
      + `<span class="cr-lire">${IC.lire}</span>${v.duree ? `<span class="cr-duree">${duree(v.duree)}</span>` : ""}</button>`
      + `<figcaption>${PREM}Démonstration de l'école${commune.length ? " · vidéo commune avec la technique " + commune.join(", ") : ""}</figcaption></figure>`;
  }
  function ouvrirVideo(n) {
    const v = VID?.[n];
    if (!v) return;
    let d = $("#cr-dlg");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "cr-dlg"; d.className = "cr-dlg";
      document.body.append(d);
      d.addEventListener("close", () => (d.innerHTML = ""));
      d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-fermer]")) d.close(); });
    }
    d.innerHTML = `<div class="cr-dlg-tete"><b>Technique ${n}</b>${PREM}<button type="button" class="ib" data-fermer aria-label="Fermer">${IC.fermer}</button></div>${cadre(n, v)}`;
    d.showModal();
  }

  /* admin : vidéos de la section crânienne du Padlet P2 (API publique de Padlet, comme T.O.G.) */
  const PREFIXE = { occiput: /^occiput\b/i, temporal: /^temporal\b/i, sphenoide: /^sph[ée]no[ïi]de\b/i };
  const REGLES = { 18: /diagnostic|flexion/i, 19: /lambdo/i, 20: /ast[ée]rion/i, 21: /[ée]talement/i, 23: /diagnostic|RE\s*\/\s*RI/i,
    24: /pari[ée]to.?squam/i, 25: /pari[ée]to.?mast|masto[ïi]de.{0,12}pari/i, 26: /occipito.?mast/i, 27: /foramen jugulaire|TDP/i,
    28: /p[ée]tro.?jugulaire/i, 29: /p[ée]tro.?basilaire/i, 30: /diagnostic|flexion/i, 31: /sph[ée]no.?squam/i, 32: /sph[ée]no.?p[ée]tro/i,
    33: /fente/i, 34: /pt[ée]rion/i };
  let IMPORT = null;
  function blocAdmin() {
    if (!ADMIN) return "";
    const n = VID ? Object.keys(VID).length : 0;
    return `<details class="cr-admin"><summary>Admin · vidéos Premium <span>${n} / ${H.techniques.length} techniques</span></summary>
      <p class="petit">Vidéos de la section crânienne du Padlet P2, lues par l'API publique de Padlet, enregistrées dans Firestore (premium/cranien) : lisibles par les membres Premium et l'administrateur seulement.</p>
      <button type="button" class="btn btn-sm" data-act="padlet">Lire le Padlet</button><div id="cr-import" aria-live="polite"></div></details>`;
  }
  async function postsPadlet() {
    let tout = [], suite = "";
    for (let g = 0; g < 30; g++) {
      const r = await fetch("https://padlet.com/api/10/wishes?wall_hashid=" + encodeURIComponent(PADLET.id) + "&page_start=" + encodeURIComponent(suite), { credentials: "omit" });
      if (!r.ok) throw new Error("Padlet ne répond pas (" + r.status + ")");
      const j = await r.json();
      tout = tout.concat(Array.isArray(j.data) ? j.data : []);
      suite = j.meta && j.meta.next ? String(j.meta.next) : "";
      if (!suite) break;
      if (suite.includes("page_start=")) suite = new URL(suite, "https://padlet.com").searchParams.get("page_start") || "";
    }
    return tout.map((w) => (w && w.attributes) || {}).map((a) => {
      const l = a.attachment_link || {}, m = /stream%2F([0-9a-f]{32})/.exec(l.embed_code || "");
      return { h: String(a.hashid || "").replace(/^post_/, ""), titre: String(a.subject || a.headline || "").normalize("NFC").replace(/\s+/g, " ").trim(), sid: m ? m[1] : "", duree: Math.round((l.metadata && l.metadata.duration) || 0) };
    }).filter((p) => /^[A-Za-z0-9]{6,40}$/.test(p.h) && p.sid);
  }
  async function lirePadlet() {
    const z = $("#cr-import");
    z.innerHTML = `<p class="petit">Lecture du Padlet…</p>`;
    try {
      const posts = await postsPadlet(), trouve = {};
      for (const t of H.techniques) {
        const p = posts.find((x) => PREFIXE[t.g].test(x.titre) && REGLES[t.n].test(x.titre));
        if (p) trouve[t.n] = { post: p.h, video: p.sid, duree: p.duree, titre: p.titre.slice(0, 120) };
      }
      IMPORT = trouve;
      z.innerHTML = `<table class="cr-table"><thead><tr><th>N°</th><th>Post du Padlet</th></tr></thead><tbody>${H.techniques.map((t) => `<tr><td class="num">${t.n}</td><td>${trouve[t.n] ? esc(trouve[t.n].titre) : '<span class="cr-gris">Aucune vidéo</span>'}</td></tr>`).join("")}</tbody></table>`
        + `<button type="button" class="btn btn-primary btn-sm" data-act="padlet-ok">Enregistrer ${Object.keys(trouve).length} vidéos</button>`;
    } catch (e) { z.innerHTML = `<p class="cr-erreur">Lecture impossible : ${esc(e.message || e)}</p>`; }
  }

  /* =====================================================================
     Techniques : liste et fiche (7 points clés)
     ===================================================================== */
  function ligneTech(t) {
    const st = S.tech[t.id], e = st ? (st.e === 1 ? "su" : "revoir") : "neuf";
    const lib = { su: "Su", revoir: "À revoir", neuf: "Pas encore évalué" }[e];
    return `<li><a class="cr-ligne" href="#techniques/${t.n}"><span class="cr-num">${t.n}</span>${PL && PL.t[t.n] ? `<img class="cr-mini" src="cranien/img/t${t.n}-mini.webp" alt="" width="380" height="250" loading="lazy" decoding="async">` : ""}<span class="cr-lt">${esc(t.titre)}<small class="cr-suivi ${e === "neuf" ? "cr-sr" : e}">${lib}</small></span>`
      + `${aVideo(t) ? `<span class="cr-vid" title="Démonstration (Premium)">${IC.lire}<span class="cr-sr">Vidéo Premium</span></span>` : ""}`
      + `</a><a class="cr-acces3d" href="#3d/${t.n}" aria-label="3D de la technique ${t.n}, ${esc(t.titre)}">${IC.cube}3D</a></li>`;
  }
  function vueTechniques(rest) {
    if (rest[0]) return vueFiche(rest[0]);
    titre("Techniques");
    const m = maitrise();
    $("#v-techniques").innerHTML = `<div class="etroit cr-techs">
      <header class="atlas">
        <div><span class="sur">Anatomie · P2</span><h2>Techniques<br>crâniennes</h2>
        <p>${nbSues()} / ${H.techniques.length} maîtrisées</p>
        <a href="#tirage" class="demarrer">${IC.tourne} Tirage au sort</a></div>
        <a href="#3d" class="orbite"><img src="cranien/img/atlas.webp" width="800" height="800" alt=""><span>${IC.cube} Explorer en 3D</span></a>
      </header>
      <div class="bilan-cr"><div><b>Progression globale</b> <strong>${m} %</strong><progress value="${m}" max="100" aria-label="Progression globale"></progress></div>
        <a href="#jeux/mystere">${IC.cube}<span>Os mystère<small>Défi 3D · 6 os</small></span>${IC.droite}</a></div>
      ${blocAdmin()}
      ${H.groupes.map((g) => `<section class="cr-groupe" aria-labelledby="g-${g.id}"><h3 id="g-${g.id}">${esc(g.nom)}<span>${esc(g.td)}</span></h3><ul class="cr-liste">${H.techniques.filter((t) => t.g === g.id).map(ligneTech).join("")}</ul></section>`).join("")}
      <p class="cr-sous cr-credit">Crâne adapté de BodyParts3D © 2008 DBCLS, <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/" target="_blank" rel="noopener">CC BY-SA 2.1 JP</a></p>
    </div>`;
  }
  const liste = (l) => (l && l.length ? `<ul>${l.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "");
  const etapes = (l) => (l && l.length ? `<ol>${l.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : "");
  function corpsTechnique(t) {
    const x = t.technique || {};
    let h = "";
    if (x.patient || x.praticien) h += `<h4>Installation</h4><ul>${x.patient ? `<li><b>Patient</b> : ${esc(x.patient)}</li>` : ""}${x.praticien ? `<li><b>Praticien</b> : ${esc(x.praticien)}</li>` : ""}</ul>`;
    if (x.rep) h += `<h4>Repérage</h4><p>${esc(x.rep)}</p>`;
    if (x.mains) h += `<h4>Prises</h4>${liste(x.mains)}`;
    if (x.real) h += `<h4>Réalisation</h4>${etapes(x.real)}`;
    for (const v of x.variantes || []) h += `<h4>${esc(v.t)}</h4>${etapes(v.l)}`;
    if (t.manque) h += `<p class="cr-manque">${esc(t.manque)}</p>`;
    return h;
  }
  /* mouvements du point 6 : petite animation au trait (img/mv-<id>.webp, générée hors du site) au survol ou au bouton */
  const MV_DE = [[/^Occiput en flexion/, "occ"], [/^(Sphénoïde en flexion|Flexion : petites ailes|Grande aile en flexion|Grandes ailes en RE)/, "sph"],
    [/^Temporal (en|maintenu en) RE/, "tmp"], [/^RA( :|\/RP)/, "ra"], [/^(Pariétal en RE|Grande aile, pariétal et temporal en RE)/, "par"]];
  const MV_NOM = { occ: "Occiput en flexion", sph: "Sphénoïde en flexion", tmp: "Temporal en rotation externe", ra: "Temporal en rotation antérieure", par: "Pariétaux en rotation externe" };
  const mvDe = (x) => (MV_DE.find(([r]) => r.test(x)) || [])[1];
  const boutonMv = (id) => `<button type="button" class="cr-mv-b" data-act="mv" data-mv="${id}" aria-label="Animation : ${esc(MV_NOM[id])}" title="Voir le mouvement">${IC.tourne}</button>`;
  const ligneMv = (x) => { const id = mvDe(x); return id ? `<li class="cr-mvl" data-mv="${id}">${esc(x)} ${boutonMv(id)}</li>` : `<li>${esc(x)}</li>`; };
  /* ---------- petits dessins des points clés (vignettes.js) : axes et sutures tirés du crâne 3D, coupes de principe des biseaux,
     repères de la planche ; agrandis au toucher ---------- */
  const VG = window.CRANIEN_VG || { t: {}, gen: { dim: {}, leg: {} } };
  const AX_NOM = { occ: ["Occiput", "F/E", "flexion/extension"], sph: ["Sphénoïde", "F/E", "flexion/extension"], tmp: ["Temporal", "RE/RI"], ra: ["Temporal", "RA/RP"], par: ["Pariétal", "RE/RI"] };
  const LOUPE = SVG('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20M10.5 7.5v6M7.5 10.5h6"/>');
  function legendeVg(t, k, long) {
    const c = VG.t[t.n] || {};
    if (k === "ax") return c.ax.map((a) => `<li><i class="ax-${a}"></i>${esc(AX_NOM[a][0])} ${esc(AX_NOM[a][long ? AX_NOM[a].length - 1 : 1])}</li>`).join("");
    if (k === "su") return (VG.gen.leg[t.n] || []).map((nom, i) => `<li><i style="background:var(--sut-${i % 6 + 1})"></i>${esc(maj(nom))}</li>`).join("") + (ptsSu(t).length ? legendeVg(t, "pt", long) : "");
    return ptsCranio(t).map(([, nom, , , cache], i) => `<li class="${cache ? "cache" : ""}"><b>${i + 1}</b>${esc(nom)}${cache && long ? " (autre face)" : ""}</li>`).join("");
  }
  /* vignette des points : seulement les points craniométriques de la nomenclature (Lambda, Bregma, Ptérion, Astérion, Inion, Nasion, Basion, Opisthion) */
  const CRANIO = { lambda: "Lambda", bregma: "Bregma", pterion: "Ptérion", asterion: "Astérion", inion: "Inion", nasion: "Nasion", basion: "Basion", opisthion: "Opisthion" };
  const ptsCranio = (t) => {
    const p = PL && PL.t[t.n];
    if (!p) return [];
    const l = p.p.filter(([k]) => CRANIO[k.replace(/-(d|g)$/, "")]), cotes = new Set(l.map(([k]) => k.replace(/-(d|g)$/, "")).filter((b, i, a) => a.indexOf(b) !== i));
    return l.map(([k, , x, y, c]) => { const b = k.replace(/-(d|g)$/, ""), s = /-g$/.test(k) ? " gauche" : /-d$/.test(k) && cotes.has(b) ? " droit" : ""; return [k, CRANIO[b] + s, x, y, c]; });
  };
  /* point 4 : points de la nomenclature d'abord, autres repères du cours ensuite (texte du cours inchangé) */
  const RE_CRANIO = /^(Lambda|Bregma|Ptérion|Astérion|Inion|Nasion|Basion|Opisthion)\b/;
  function listePoints(t) {
    const a = t.points.filter((p) => RE_CRANIO.test(p)), b = t.points.filter((p) => !RE_CRANIO.test(p));
    if (!a.length) return `<p class="cr-vide">Aucun point craniométrique de la nomenclature sous les doigts ni dans le geste.</p>${b.length ? `<h4>Repères du cours</h4>${liste(b)}` : ""}`;
    return liste(a) + (b.length ? `<h4>Autres repères du cours</h4>${liste(b)}` : "");
  }
  /* points craniométriques posés sur l'image des sutures, numérotés comme la vignette des points */
  const ptsSu = (t) => { const l = (VG.gen.pt || {})[t.n] || [], ordre = ptsCranio(t).map((q) => q[0]); return l.filter(([k]) => ordre.includes(k)).map(([k, x, y, c]) => [ordre.indexOf(k) + 1, x, y, c]); };
  const TITRE_VG = { ax: "Axes", su: "Sutures", pt: "Points craniométriques" };
  function imageVg(t, k) {
    if (k !== "pt") {
      const d = VG.gen.dim[k + t.n];
      if (!d) return "";
      const pts = k === "su" ? ptsSu(t) : [];
      if (!pts.length) return `<img src="cranien/img/${k}-${t.n}.webp" width="${d[0]}" height="${d[1]}" alt="" loading="lazy" decoding="async">`;
      const r = Math.round(Math.max(d[0], d[1]) * 0.036);
      return `<svg viewBox="0 0 ${d[0]} ${d[1]}" aria-hidden="true"><image href="cranien/img/su-${t.n}.webp" width="${d[0]}" height="${d[1]}"/>${pts.map(([i, x, y, cache]) =>
        `<g class="vg-pt${cache ? " cache" : ""}"><circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y + r * 0.4}" text-anchor="middle" style="font-size:${Math.round(r * 1.15)}px">${i}</text></g>`).join("")}</svg>`;
    }
    const p = { p: ptsCranio(t) };
    if (!p.p.length) return "";
    const r = 15;
    return `<svg viewBox="0 0 ${PL.w} ${PL.h}" aria-hidden="true"><image href="cranien/img/t${t.n}.webp" width="${PL.w}" height="${PL.h}"/>${p.p.map(([, , x, y, cache], i) =>
      `<g class="vg-pt${cache ? " cache" : ""}"><circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y + 6}" text-anchor="middle">${i + 1}</text></g>`).join("")}</svg>`;
  }
  function vignette(t, k) {
    const c = VG.t[t.n] || {};
    if ((k === "ax" && !c.ax) || (k === "su" && !c.su)) return "";
    const img = imageVg(t, k);
    if (!img) return "";
    const d = VG.gen.dim[k + t.n], large = d && d[0] / d[1] > 1.5;
    return `<figure class="cr-vg vg-${k}${large ? " large" : ""}"><button type="button" class="cr-vg-b" data-act="vg" data-k="${k}" data-n="${t.n}" aria-label="Agrandir le dessin : ${TITRE_VG[k]}">${img}<span class="cr-vg-z">${LOUPE}</span></button>
      <figcaption><ul class="cr-vg-leg">${legendeVg(t, k)}</ul></figcaption></figure>`;
  }
  function ouvrirVg(k, n) {
    const t = tech(n), c = VG.t[n] || {};
    if (!t) return;
    let d = $("#cr-vgd");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "cr-vgd"; d.className = "cr-dlg cr-vgd";
      document.body.append(d);
      d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-fermer]")) d.close(); });
    }
    const vue = k === "ax" ? "Base du crâne vue d'en haut" + (c.ax.includes("par") ? " ; voûte vue de dessus (pariétaux)" : "")
      : k === "su" ? (PL_VUE[c.su.vue] || "") : (NOMS_VUE_PL[(t.d3 || {}).vue || "lat-d"] || "");
    const note = k === "ax" && c.occRE ? `<p class="petit">Axes verticaux de RE/RI de l'occiput (centre des fosses occipitales) : non représentés.</p>`
      : k === "ax" ? `<p class="petit">Axes tracés d'après le cours sur le modèle 3D.</p>` : k === "pt" || (k === "su" && ptsSu(t).some((q) => q[3])) ? `<p class="petit">Cercle pointillé : repère situé sur l'autre face ou en profondeur.</p>` : "";
    d.innerHTML = `<div class="cr-dlg-tete"><b>${TITRE_VG[k]} · technique ${n}</b><button type="button" class="ib" data-fermer aria-label="Fermer">${IC.fermer}</button></div>
      <div class="cr-vgd-img">${imageVg(t, k).replace(' loading="lazy"', "")}</div><div class="cr-vgd-pied"><p class="cr-vgd-vue">${esc(vue)}</p><ul class="cr-vg-leg">${legendeVg(t, k, true)}</ul>${note}</div>`;
    d.showModal();
  }
  const PL_VUE = { "lat-d": "Vue latérale droite", dos: "Vue postérieure", bas: "Vue inférieure (exocrâne)", endo: "Base vue d'en haut (endocrâne)" };
  /* coupes de principe des biseaux : l'os de gauche recouvre celui de droite (exocrâne en haut) */
  const OS_BIS = { occiput: "occipital", "pariétal": "parietal", temporal: "temporal", "sphénoïde": "sphenoide", frontal: "frontal" };
  const txtSvg = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle">${esc(s)}</text>`;
  function coupe(id) {
    const b = H.biseaux.find((x) => x.id === id), plaque = (os) => `fill:var(--os-${os})`;
    if (b) return [`<path d="M4 6H112L84 50H4Z" style="${plaque(OS_BIS[b.a])}"/><path d="M116 6H196V50H88Z" style="${plaque(OS_BIS[b.b])}"/><path d="M112 6 84 50M116 6 88 50" class="bord"/>`
      + txtSvg(46, 34, maj(b.a)) + txtSvg(156, 34, maj(b.b)), `<b>${esc(b.s)}</b> ${esc(b.p)}`, `${maj(b.a)} sur ${b.b}`];
    if (id === "lr") return [`<path d="M4 6H96V20H124V36H96V50H4Z" style="${plaque("occipital")}"/><path d="M100 6H196V50H100V40H128V16H100Z" style="${plaque("temporal")}"/>`
      + txtSvg(48, 34, "Occiput") + txtSvg(164, 34, "Temporal"), "<b>Pétro-basilaire</b> languette et rainure", "Rail plein occipital, rail creux temporal"];
    if (id === "boule") return [`<path d="M4 54V38H70C70 16 130 16 130 38H196V54Z" style="${plaque("occipital")}"/><path d="M4 2H196V32H136C136 10 64 10 64 32H4Z" style="${plaque("temporal")}"/>`
      + txtSvg(36, 23, "Temporal") + txtSvg(36, 51, "Occiput"), "<b>Pétro-jugulaire</b> boule d'attelage", "Surface volumineuse sur l'occiput, creusée sur le temporal"];
    if (id === "fpst") return [[["frontal", "Frontal"], ["parietal", "Pariétal"], ["sphenoide", "Sphénoïde"], ["temporal", "Temporal"]].map(([os, nom], i) =>
      `<rect x="${4 + i * 24}" y="${42 - i * 11}" width="120" height="13" rx="3" style="${plaque(os)}"/>` + txtSvg(16 + i * 24, 53 - i * 11, nom[0])).join(""),
      "<b>Ptérion</b> de la profondeur à la superficie", "Frontal, pariétal, sphénoïde, temporal : le temporal recouvre les trois autres"];
    return null;
  }
  function blocBiseaux(t) {
    const l = ((VG.t[t.n] || {}).bis || []).map(coupe).filter(Boolean);
    if (!l.length) return "";
    return `<figure class="cr-bis"><ul>${l.map(([svg, leg, sous]) => `<li><svg viewBox="0 0 200 56" role="img" aria-label="${esc(sous)}">${svg}</svg><p>${leg}<span>${esc(sous)}</span></p></li>`).join("")}</ul>
      <figcaption>Schémas de principe en coupe, exocrâne en haut ; l'os de gauche recouvre celui de droite.</figcaption></figure>`;
  }
  function cle(t, k, nom, j) {
    const corps = k === "technique" ? corpsTechnique(t) : k === "points" ? vignette(t, "pt") + listePoints(t) + (t.contenu ? `<h4>Contenu</h4>${liste(t.contenu)}` : "")
      : k === "rotation" ? (t.rotation && t.rotation.length ? `<ul>${t.rotation.map(ligneMv).join("")}</ul>` : "")
      : k === "axes" ? vignette(t, "ax") + liste(t.axes) : k === "sutures" ? vignette(t, "su") + liste(t.sutures) : k === "biseau" ? liste(t.biseau) + blocBiseaux(t) : liste(t[k]);
    return `<li class="cr-cle" id="cle-${k}"><h3><span class="cr-cle-n">${j + 1}</span>${esc(nom)}</h3><div class="cr-cle-c">${corps}</div><button type="button" class="btn btn-sm cr-voir" data-act="voir">Afficher la réponse</button></li>`;
  }
  function vueFiche(n) {
    const t = tech(n);
    if (!t) { location.replace("#techniques"); return; }
    titre("Technique " + t.n);
    const i = H.techniques.indexOf(t), av = H.techniques[i - 1], ap = H.techniques[i + 1], g = groupe(t.g);
    const rappel = localStorage.getItem("cranien-rappel") === "1", lex = localStorage.getItem("cranien-lexique") === "1";
    $("#v-techniques").innerHTML = `<article class="cr-fiche${rappel ? " rappel" : ""}">
      <a class="cr-retour" href="#techniques">${IC.gauche}Techniques</a>
      <header class="cr-fiche-tete"><span class="cr-num grand">${t.n}</span><div><p class="cr-meta">${esc(g.nom)} · ${esc(g.td)}</p><h2>${esc(t.titre)}</h2></div></header>
      <div class="cr-fiche-grille">
        <div role="group" class="cr-fiche-cote" aria-label="Planche et vidéo">${figureTech(t, localStorage.getItem("cranien-planche"))}${blocVideo(t)}</div>
        <div class="cr-fiche-corps">
          <div class="cr-outils"><a class="btn btn-sm" href="#3d/${t.n}">${IC.cube}Crâne 3D</a>
            <span class="cr-modes"><label class="cr-inter" title="Mode rappel : réponses masquées"><input type="checkbox" data-chg="rappel"${rappel ? " checked" : ""}>Rappel</label>
            <label class="cr-inter" title="Mode lexique : définitions au toucher"><input type="checkbox" data-chg="lexique"${lex ? " checked" : ""}>Lexique</label></span></div>
          <nav class="cr-som" aria-label="Points clés">${H.cles.map(([k], j) => `<button type="button" data-act="aller" data-k="${k}" ><span aria-hidden="true">${j + 1}</span>${COURT[k] || esc(H.cles[j][1])}<b class="sr-only">, point clé ${j + 1}${COURT[k] && COURT[k] !== H.cles[j][1] ? " : " + esc(H.cles[j][1]) : ""}</b></button>`).join("")}</nav>
          <ol class="cr-cles">${H.cles.map(([k, nom], j) => cle(t, k, nom, j)).join("")}</ol>
          ${t.rem ? `<section class="cr-note"><h3>Remarques</h3>${liste(t.rem)}</section>` : ""}
          ${t.v ? `<section class="cr-note verif"><h3>À vérifier</h3>${liste(t.v)}</section>` : ""}
          <section class="cr-juge" aria-label="Auto-évaluation"><p id="cr-eval">${evalTxt(t)}</p>
            <div class="judge"><button type="button" class="btn rev" data-act="juger" data-e="0" data-n="${t.n}">À revoir</button><button type="button" class="btn kn" data-act="juger" data-e="1" data-n="${t.n}">Su</button></div></section>
          <nav class="cr-pn" aria-label="Techniques voisines">${av ? `<a href="#techniques/${av.n}">${IC.gauche}<span><small>Technique ${av.n}</small>${esc(av.court)}</span></a>` : "<span></span>"}${ap ? `<a class="suiv" href="#techniques/${ap.n}"><span><small>Technique ${ap.n}</small>${esc(ap.court)}</span>${IC.droite}</a>` : "<span></span>"}</nav>
        </div>
      </div>
    </article>`;
    if (lex) lierLexique($("#v-techniques .cr-fiche"));
    majSommaire();
  }
  /* sommaire des 7 points clés, collé en haut pendant la lecture : saut direct, point clé en cours surligné */
  const COURT = { axes: "Axes", biseau: "Biseau", sutures: "Sutures", points: "Points", technique: "Technique", rotation: "Rotation", inspi: "Inspi" };
  /* bas du sommaire une fois collé (au départ il est encore à sa place dans la page) */
  const hautSom = () => { const n = $(".cr-som"); return n ? (parseFloat(getComputedStyle(n).top) || 0) + n.offsetHeight : 0; };
  function allerCle(k) {
    const el = $("#cle-" + k);
    if (!el) return;
    scrollTo({ top: scrollY + el.getBoundingClientRect().top - hautSom() - 8, behavior: reduit() ? "auto" : "smooth" });
    el.querySelector("h3")?.setAttribute("tabindex", "-1");
    el.querySelector("h3")?.focus({ preventScroll: true });
  }
  let rafSom = 0;
  function majSommaire() {
    const nav = $(".cr-som");
    if (!nav || $("#v-techniques").hidden) return;
    const lim = hautSom() + 40, cles = $$(".cr-cle");
    let cur = cles[0];
    for (const c of cles) if (c.getBoundingClientRect().top <= lim) cur = c;
    // en bas de page : dernier point clé visible
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && cles.length) cur = cles.filter((c) => c.getBoundingClientRect().top < innerHeight).pop() || cur;
    const k = cur && cur.id.slice(4);
    for (const b of $$("button", nav)) {
      b.classList.toggle("vu", !!$("#cle-" + b.dataset.k + ".vu"));
      if (b.dataset.k === k) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    }
  }
  addEventListener("scroll", () => { if (!rafSom) rafSom = requestAnimationFrame(() => { rafSom = 0; majSommaire(); }); }, { passive: true });
  /* =====================================================================
     Planches de la fiche (style des manuels : dessin au trait, noms reliés par des traits, explication)
     1. Rendu au trait du modèle 3D (img/t<n>.webp, repères projetés dans planches.js, script hors du site).
     2. Illustration Servier Medical Art (CC BY 4.0), légendes ajoutées : chaque repère vérifié sur l'image agrandie (14/12/2026).
     ===================================================================== */
  const PL = window.CRANIEN_PL || null;
  const NOMS_OS_PL = { occipital: "Occiput", sphenoide: "Sphénoïde", "temporal-d": "Temporal droit", "temporal-g": "Temporal gauche",
    "parietal-d": "Pariétal droit", "parietal-g": "Pariétal gauche", frontal: "Frontal", ethmoide: "Ethmoïde" };
  const NOMS_VUE_PL = { "lat-d": "Vue latérale droite", dos: "Vue postérieure", bas: "Vue inférieure (exocrâne)", endo: "Base vue d'en haut (endocrâne)", face: "Vue antérieure", haut: "Vue supérieure" };
  const SERVIER = {
    profil: { src: "cranien/img/servier-profil.webp", w: 424, h: 467, titre: "Crâne, vue latérale droite", m: {
      frontal: ["os", "Frontal", 320, 60], parietal: ["os", "Pariétal", 170, 90], occipital: ["os", "Occiput", 35, 250], temporal: ["os", "Écaille du temporal", 140, 200],
      gdaile: ["pt", "Grande aile du sphénoïde", 280, 228], pterion: ["pt", "Ptérion", 251, 178], asterion: ["pt", "Astérion", 63, 231], cae: ["pt", "Conduit auditif externe", 201, 301],
      mastoide: ["pt", "Apophyse mastoïde", 165, 325], coronale: ["sut", "Suture coronale", 262, 110], lambdoide: ["sut", "Suture lambdoïde", 36, 186],
      pasq: ["sut", "Suture pariéto-squameuse", 150, 155], pamast: ["sut", "Suture pariéto-mastoïdienne", 86, 228], sphsq: ["sut", "Suture sphéno-squameuse", 246, 225],
      occmast: ["sut", "Suture occipito-mastoïdienne", 61, 258] } },
    dessus: { src: "cranien/img/servier-dessus.webp", w: 328, h: 412, titre: "Crâne, vue supérieure (face en haut)", m: {
      frontal: ["os", "Frontal", 165, 70], par1: ["os", "Pariétal", 85, 270], par2: ["os", "Pariétal", 250, 270], occipital: ["pt", "Occiput", 168, 399],
      bregma: ["pt", "Bregma", 170, 162], lambda: ["pt", "Lambda", 168, 380], coronale: ["sut", "Suture coronale", 85, 139], sagittale: ["sut", "Suture sagittale", 167, 280],
      lambdoide: ["sut", "Suture lambdoïde", 125, 391] } },
  };
  /* planche Servier de chaque technique : [image, repères, sutures en rouge] */
  const SV_T = {
    18: ["profil", ["occipital", "parietal", "temporal", "lambdoide", "occmast", "asterion", "mastoide"], ["lambdoide", "occmast"]],
    19: ["dessus", ["lambda", "lambdoide", "sagittale", "par1", "par2", "occipital", "bregma"], ["lambdoide"]],
    20: ["profil", ["asterion", "lambdoide", "pamast", "occmast", "mastoide", "occipital", "parietal", "temporal"], ["lambdoide", "pamast", "occmast"]],
    21: ["profil", ["occipital", "occmast", "mastoide", "cae", "temporal", "asterion"], ["occmast"]],
    23: ["profil", ["temporal", "cae", "mastoide", "pasq", "sphsq", "occmast", "asterion"], []],
    24: ["profil", ["pasq", "pterion", "asterion", "parietal", "temporal"], ["pasq"]],
    25: ["profil", ["pamast", "asterion", "mastoide", "parietal", "temporal"], ["pamast"]],
    26: ["profil", ["occmast", "asterion", "mastoide", "occipital", "temporal"], ["occmast"]],
    27: ["profil", ["occmast", "mastoide", "cae", "occipital", "temporal"], []],
    28: ["profil", ["cae", "mastoide", "temporal", "occipital", "occmast"], []],
    29: ["profil", ["temporal", "occipital", "cae", "mastoide"], []],
    30: ["profil", ["gdaile", "pterion", "frontal", "temporal", "sphsq", "coronale"], []],
    31: ["profil", ["sphsq", "gdaile", "temporal", "pterion", "cae"], ["sphsq"]],
    32: ["profil", ["gdaile", "temporal", "sphsq", "cae"], []],
    33: ["profil", ["gdaile", "frontal", "pterion", "temporal"], []],
    34: ["profil", ["pterion", "coronale", "pasq", "sphsq", "frontal", "parietal", "temporal", "gdaile"], ["coronale", "pasq", "sphsq"]],
  };
  /* dessin des noms : os écrits sur l'os ; repères et sutures à gauche ou à droite, reliés par un trait, sans chevauchement.
     Sur une planche étroite (téléphone) : numéros sur l'image et liste des noms sous la planche, pour rester lisible. */
  const LARGE_PL = matchMedia("(min-width:700px)");
  function svgLegende({ src, w, h, mx, marques, alt, cls }) {
    const large = LARGE_PL.matches, fs = large ? 19 : Math.round(26 * w / 760), LH = Math.round(fs * 1.25), larg = (s) => s.length * fs * 0.54;
    const autres = marques.filter((m) => m.t !== "os").sort((a, b) => a.y - b.y || a.x - b.x), boites = [];
    let traits = "", textes = "", points = "", liste = "";
    if (large) {
      const cotes = { g: [], d: [] };
      for (const m of autres) cotes[m.x < w / 2 ? "g" : "d"].push(m);
      for (const l of Object.values(cotes)) {
        const min = fs, max = h - 6;
        l.forEach((m) => (m.ly = Math.min(Math.max(m.y + fs * 0.35, min), max)));
        for (let i = 1; i < l.length; i++) l[i].ly = Math.max(l[i].ly, l[i - 1].ly + LH);
        for (let i = l.length - 1; i >= 0; i--) l[i].ly = Math.min(l[i].ly, i === l.length - 1 ? max : l[i + 1].ly - LH);
      }
      const xg = -mx + 6, xd = w + mx - 6;
      for (const [cote, l] of Object.entries(cotes)) for (const m of l) {
        const tx = cote === "g" ? xg : xd, lg = larg(m.nom), bout = cote === "g" ? xg + lg + 6 : xd - lg - 6;
        boites.push(cote === "g" ? [xg, m.ly - fs * 0.8, xg + lg, m.ly + fs * 0.25] : [xd - lg, m.ly - fs * 0.8, xd, m.ly + fs * 0.25]);
        traits += `<line x1="${bout.toFixed(1)}" y1="${(m.ly - fs * 0.33).toFixed(1)}" x2="${m.x}" y2="${m.y}"${m.cache ? ' class="cache"' : ""}/>`;
        textes += `<text x="${tx}" y="${m.ly.toFixed(1)}" text-anchor="${cote === "g" ? "start" : "end"}" class="${m.t}${m.rouge ? " rouge" : ""}${m.cache ? " cache" : ""}">${esc(m.nom)}</text>`;
        points += m.t === "sut" ? `<circle cx="${m.x}" cy="${m.y}" r="${fs * 0.16}" class="sut${m.rouge ? " rouge" : ""}"/>` : `<circle cx="${m.x}" cy="${m.y}" r="${fs * 0.24}" class="pt${m.cache ? " cache" : ""}"/>`;
      }
    } else {
      autres.forEach((m, i) => {
        const r = fs * 0.5, c = `${m.t}${m.rouge ? " rouge" : ""}${m.cache ? " cache" : ""}`;
        boites.push([m.x - r, m.y - r, m.x + r, m.y + r]);
        points += `<g class="pl-n ${c}"><circle cx="${m.x}" cy="${m.y}" r="${r}"/><text x="${m.x}" y="${(m.y + fs * 0.24).toFixed(1)}" text-anchor="middle" style="font-size:${(fs * 0.66).toFixed(1)}px">${i + 1}</text></g>`;
        liste += `<li class="${c}"><span>${i + 1}</span>${esc(m.nom)}</li>`;
      });
    }
    /* nom d'un os : sur l'os, décalé d'une ligne s'il chevauche un autre nom */
    const fo = fs * 0.86, croise = (p, q) => p[0] < q[2] && q[0] < p[2] && p[1] < q[3] && q[1] < p[3];
    for (const m of marques) if (m.t === "os") {
      /* nom complet, sinon abrégé (« Pariétal g. ») quand les deux côtés se touchent */
      let pose = null;
      for (const nom of [m.nom, m.nom.replace(/ (droit|gauche)$/, (_, c) => " " + c[0] + ".")]) {
        const lg = nom.length * fo * 0.74, x = large ? m.x : Math.min(Math.max(m.x, lg / 2 + 4), w - lg / 2 - 4);
        for (const d of [0, 1, -1, 2, -2]) {
          const y = m.y + d * fo * 1.15, bx = [x - lg / 2, y - fo * 0.8, x + lg / 2, y + fo * 0.2];
          if (!boites.some((q) => croise(bx, q))) { pose = { nom, x, y, bx }; break; }
        }
        if (pose) break;
      }
      if (!pose) { const lg = m.nom.length * fo * 0.74; pose = { nom: m.nom, x: m.x, y: m.y, bx: [m.x - lg / 2, m.y - fo * 0.8, m.x + lg / 2, m.y + fo * 0.2] }; }
      boites.push(pose.bx);
      textes += `<text x="${pose.x.toFixed(1)}" y="${pose.y.toFixed(1)}" text-anchor="middle" class="os" style="font-size:${fo.toFixed(1)}px">${esc(pose.nom)}</text>`;
    }
    return { liste: liste && `<ol class="pl-num">${liste}</ol>`, svg: `<svg class="pl-svg ${cls || ""}" viewBox="${large ? -mx : 0} 0 ${large ? w + 2 * mx : w} ${h}" role="img" aria-label="${esc(alt)}" style="font-size:${fs}px">
      <image href="${src}" x="0" y="0" width="${w}" height="${h}"/><g class="pl-traits">${traits}</g><g class="pl-pts">${points}</g><g class="pl-noms">${textes}</g></svg>` };
  }
  function planche3d(t) {
    const p = PL && PL.t[t.n];
    if (!p) return null;
    const d = t.d3 || {};
    const marques = p.p.map(([k, nom, x, y, c]) => ({ t: "pt", nom: nom + (c ? " (autre face)" : ""), x, y, cache: !!c }))
      .concat(p.o.filter(([k]) => NOMS_OS_PL[k]).map(([k, x, y]) => ({ t: "os", nom: NOMS_OS_PL[k], x, y })));
    const vue = d.seul && d.seul.length === 1 ? NOMS_OS_PL[d.seul[0]] + ", vue antérieure" : NOMS_VUE_PL[d.vue || "lat-d"] || "";
    const sut = [...new Set((d.sut || []).map(nomSut))];
    return { ...svgLegende({ src: `cranien/img/t${t.n}.webp`, w: PL.w, h: PL.h, mx: 0, marques, alt: `Technique ${t.n}, ${vue} : ${marques.map((m) => m.nom).join(", ")}` }),
      vue, sut, cache: p.p.some((q) => q[4]) };
  }
  function plancheServier(t) {
    const s = SV_T[t.n], im = s && SERVIER[s[0]];
    if (!im) return null;
    /* repères : seulement les points craniométriques de la technique (champ cr), comme sur la planche au trait */
    const cr = (t.cr || []).map((k) => k.replace(/-(d|g)$/, ""));
    const cles = s[1].filter((k) => im.m[k] && (im.m[k][0] !== "pt" || cr.includes(k))).concat(cr.filter((k) => im.m[k] && !s[1].includes(k)));
    const marques = cles.map((k) => { const [ty, nom, x, y] = im.m[k]; return { t: ty, nom, x, y, rouge: s[2].includes(k) }; });
    return { ...svgLegende({ src: im.src, w: im.w, h: im.h, mx: 150, marques, alt: `${im.titre} : ${marques.map((m) => m.nom).join(", ")}`, cls: "servier" }), titre: im.titre, rouges: s[2].map((k) => im.m[k][1]) };
  }
  function figureTech(t, ong) {
    const a = planche3d(t), b = plancheServier(t);
    if (!a && !b) return "";
    const choix = ong === "servier" && b ? "servier" : a ? "trait" : "servier";
    const leg = choix === "trait"
      ? `<p class="pl-titre">Technique ${t.n} · ${esc(a.vue)}</p>
        ${a.sut.length ? `<p class="pl-l"><i class="pl-rouge"></i>Sutures de la technique : ${esc(a.sut.map(maj).join(", "))}</p>` : ""}
        ${a.cache ? `<p class="pl-l"><i class="pl-cache"></i>Repère situé sur l'autre face ou en profondeur</p>` : ""}
        ${t.rotation && t.rotation[0] ? (mvDe(t.rotation[0]) ? `<p class="pl-expl cr-mvl" data-mv="${mvDe(t.rotation[0])}">${esc(t.rotation[0])} ${boutonMv(mvDe(t.rotation[0]))}</p>` : `<p class="pl-expl">${esc(t.rotation[0])}</p>`) : ""}`
      : `<p class="pl-titre">${esc(b.titre)}</p>
        ${b.rouges.length ? `<p class="pl-l"><i class="pl-rouge"></i>En rouge : ${esc(b.rouges.join(", "))}</p>` : ""}`;
    return `<figure class="pl" id="cr-pl">
      ${a && b ? `<div class="seg pl-seg" role="group" aria-label="Image de la technique"><button type="button" data-act="pl" data-o="trait" aria-pressed="${choix === "trait"}">Planche</button><button type="button" data-act="pl" data-o="servier" aria-pressed="${choix === "servier"}">Servier</button></div>` : ""}
      <a class="pl-cadre" href="#3d/${t.n}"><span aria-hidden="true">${(choix === "trait" ? a : b).svg}</span><span class="pl-3d">${IC.cube}3D<b class="sr-only"> : ouvrir la technique ${t.n} sur le crâne</b></span></a>
      ${(choix === "trait" ? a : b).liste}<figcaption>${leg}</figcaption></figure>`;
  }

  /* ---------- mode lexique : termes du lexique soulignés une fois par point clé, définition au toucher ---------- */
  let LEXRE = null;
  const LEXF = {};
  function regLex() {
    if (LEXRE) return LEXRE;
    const formes = [];
    H.lexique.forEach(([m], i) => { for (const f of m.split(/\s*\/\s*/)) if (f.length > 1) { formes.push(f); LEXF[f.toLowerCase()] = { i, f }; } });
    formes.sort((a, b) => b.length - a.length);
    LEXRE = new RegExp("(?<![\\p{L}\\p{N}])(" + formes.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?![\\p{L}\\p{N}])", "giu");
    return LEXRE;
  }
  /* un sigle (SSB, RE, CAE…) n'est reconnu qu'en majuscules */
  const idxLex = (txt) => { const e = LEXF[txt.toLowerCase()]; return !e || (/^[A-Z]{2,}$/.test(e.f) && txt !== e.f) ? null : e.i; };
  function lierLexique(racine) {
    const re = regLex();
    for (const bloc of $$(".cr-cle, .cr-note", racine)) {
      const vus = new Set(), noeuds = [];
      const w = document.createTreeWalker(bloc, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest("h3, button, a, .lx, .cr-vg, .cr-bis") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
      while (w.nextNode()) noeuds.push(w.currentNode);
      for (const n of noeuds) {
        const txt = n.nodeValue;
        let m, fin = 0, frag = null;
        re.lastIndex = 0;
        while ((m = re.exec(txt))) {
          const i = idxLex(m[1]);
          if (i == null || vus.has(i)) continue;
          vus.add(i);
          frag = frag || document.createDocumentFragment();
          frag.append(txt.slice(fin, m.index));
          const b = document.createElement("button");
          b.type = "button"; b.className = "lx"; b.dataset.act = "lx"; b.dataset.i = i; b.textContent = m[1];
          b.setAttribute("aria-haspopup", "dialog");
          frag.append(b);
          fin = m.index + m[1].length;
        }
        if (frag) { frag.append(txt.slice(fin)); n.replaceWith(frag); }
      }
    }
  }
  /* bulle sous le mot sur ordinateur, feuille en bas de l'écran sur téléphone */
  let lxActif = null;
  function fermerDef() { const p = $("#cr-def"); if (p) p.hidden = true; if (lxActif) lxActif.setAttribute("aria-expanded", "false"); lxActif = null; }
  function montrerDef(b) {
    if (lxActif === b) { fermerDef(); return; }
    const [m, d] = H.lexique[+b.dataset.i] || [];
    if (!m) return;
    let p = $("#cr-def");
    if (!p) {
      p = document.createElement("div");
      p.id = "cr-def"; p.className = "cr-bulle"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Définition");
      document.body.append(p);
      p.addEventListener("click", (e) => { if (e.target.closest("[data-fermer], a")) fermerDef(); });
    }
    p.innerHTML = `<div class="cr-bulle-t"><b>${esc(m)}</b><button type="button" class="ib" data-fermer aria-label="Fermer">${IC.fermer}</button></div><p>${esc(d)}</p><a href="#theorie/lexique/${encodeURIComponent(m)}">Lexique complet</a>`;
    const bulle = matchMedia("(min-width:700px) and (hover:hover)").matches;
    p.classList.toggle("feuille", !bulle);
    p.style.left = p.style.top = "";
    p.hidden = false;
    if (bulle) {
      const r = b.getBoundingClientRect(), pw = p.offsetWidth, ph = p.offsetHeight;
      p.style.left = Math.min(Math.max(12, r.left + r.width / 2 - pw / 2), innerWidth - pw - 12) + "px";
      p.style.top = (r.bottom + 8 + ph > innerHeight - 8 ? r.top - ph - 8 : r.bottom + 8) + "px";
    }
    if (lxActif) lxActif.setAttribute("aria-expanded", "false");
    lxActif = b; b.setAttribute("aria-expanded", "true");
  }
  document.addEventListener("pointerdown", (e) => { if (lxActif && !e.target.closest("#cr-def, .lx")) fermerDef(); });
  /* animation d'un mouvement : au survol (souris) d'une ligne, ou épinglée par son bouton (toucher, clavier) */
  let mvActif = null, mvEpingle = false;
  function fermerMv() { const p = $("#cr-mvb"); if (p) p.hidden = true; if (mvActif) mvActif.querySelector(".cr-mv-b")?.setAttribute("aria-expanded", "false"); mvActif = null; mvEpingle = false; }
  function montrerMv(el, epingle) {
    const id = el.dataset.mv;
    if (!MV_NOM[id]) return;
    if (mvActif === el && epingle && mvEpingle) { fermerMv(); return; }
    let p = $("#cr-mvb");
    if (!p) {
      p = document.createElement("div");
      p.id = "cr-mvb"; p.className = "cr-bulle cr-mvbulle"; p.setAttribute("role", "dialog");
      document.body.append(p);
      p.addEventListener("click", (e) => { if (e.target.closest("[data-fermer]")) fermerMv(); });
    }
    p.setAttribute("aria-label", MV_NOM[id]);
    p.innerHTML = `<div class="cr-bulle-t"><b>${esc(MV_NOM[id])}</b><button type="button" class="ib" data-fermer aria-label="Fermer">${IC.fermer}</button></div>
      <div class="mv-anim" role="img" aria-label="${esc(MV_NOM[id])} : sens du mouvement" style="background-image:url('cranien/img/mv-${id}.webp')"></div>
      <p class="mv-leg"><i aria-hidden="true"></i>Sens du mouvement · déplacements amplifiés</p>`;
    const bulle = matchMedia("(min-width:700px) and (hover:hover)").matches;
    p.classList.toggle("feuille", !bulle);
    p.classList.toggle("survol", !epingle);
    p.style.left = p.style.top = "";
    p.hidden = false;
    if (bulle) {
      const r = el.getBoundingClientRect(), pw = p.offsetWidth, ph = p.offsetHeight;
      const gauche = r.left - pw - 12 > 12 ? r.left - pw - 12 : Math.min(Math.max(12, r.left), innerWidth - pw - 12);
      p.style.left = gauche + "px";
      p.style.top = Math.min(Math.max(12, r.top + r.height / 2 - ph / 2), innerHeight - ph - 12) + "px";
      if (gauche >= r.left - pw - 12 && gauche < r.left) p.style.top = (r.bottom + 8 + ph > innerHeight - 8 ? r.top - ph - 8 : r.bottom + 8) + "px";
    }
    if (mvActif && mvActif !== el) mvActif.querySelector(".cr-mv-b")?.setAttribute("aria-expanded", "false");
    mvActif = el; mvEpingle = !!epingle;
    el.querySelector(".cr-mv-b")?.setAttribute("aria-expanded", "true");
  }
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse" || mvEpingle) return;
    const el = e.target.closest(".cr-mvl[data-mv]");
    if (el && el !== mvActif && !el.closest(".rappel .cr-cle:not(.vu) .cr-cle-c")) montrerMv(el, false);
  });
  document.addEventListener("pointerout", (e) => {
    if (e.pointerType !== "mouse" || mvEpingle || !mvActif) return;
    if (!e.relatedTarget || !mvActif.contains(e.relatedTarget)) fermerMv();
  });
  document.addEventListener("pointerdown", (e) => { if (mvEpingle && !e.target.closest("#cr-mvb, .cr-mv-b")) fermerMv(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && mvActif) { const b = mvActif.querySelector(".cr-mv-b"); fermerMv(); b?.focus(); } });
  addEventListener("scroll", () => { if (mvActif && !$("#cr-mvb")?.classList.contains("feuille")) fermerMv(); }, { passive: true });
  addEventListener("hashchange", fermerMv);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && lxActif) { const b = lxActif; fermerDef(); b.focus(); } });
  addEventListener("scroll", () => { if (lxActif && !$("#cr-def")?.classList.contains("feuille")) fermerDef(); }, { passive: true });
  addEventListener("hashchange", fermerDef);
  /* passage téléphone ↔ ordinateur : légendes redessinées */
  LARGE_PL.addEventListener("change", () => { const z = $("#cr-pl"), t = tech((location.hash.match(/^#techniques\/(\d+)/) || [])[1]); if (z && t) z.outerHTML = figureTech(t, localStorage.getItem("cranien-planche")); });

  const evalTxt = (t) => { const st = S.tech[t.id]; return st ? `Dernière évaluation : <b>${st.e === 1 ? "Su" : "À revoir"}</b>` : "Les 7 points clés de cette technique"; };
  function noterTech(t, e) {
    const st = S.tech[t.id];
    S.tech[t.id] = { e, n: ((st && st.n) || 0) + 1, d: Date.now() };
    save();
  }

  /* =====================================================================
     Tirage au sort : cartes à balayer (droite = su, gauche = à revoir, toucher = retourner)
     ===================================================================== */
  const TR = { pile: [], i: 0, res: {}, os: "tous", recto: localStorage.getItem("cranien-recto") === "titre" ? "titre" : "num", flip: false, fini: false };
  function nouveauTirage(l) {
    TR.pile = melanger(l || H.techniques.filter((t) => TR.os === "tous" || t.g === TR.os));
    TR.i = 0; TR.res = {}; TR.flip = false; TR.fini = false;
  }
  function vueTirage() {
    titre("Tirage au sort");
    if (!TR.pile.length) nouveauTirage();
    $("#v-tirage").innerHTML = `<div class="etroit tr">
      <header class="cr-tete"><h2>Tirage au sort</h2><p class="cr-sous">Une technique au hasard : intitulé et 7 points clés de mémoire, puis vérification au verso.</p></header>
      <div class="tr-reglages">
        <div class="seg" role="group" aria-label="Os tirés">${[["tous", "Tout"], ...H.groupes.map((g) => [g.id, g.nom])].map(([id, nom]) => `<button type="button" data-act="tr-os" data-os="${id}" aria-pressed="${TR.os === id}">${esc(nom)}</button>`).join("")}</div>
        <div class="seg" role="group" aria-label="Recto de la carte">${[["num", "Numéro"], ["titre", "Intitulé"]].map(([id, nom]) => `<button type="button" data-act="tr-recto" data-r="${id}" aria-pressed="${TR.recto === id}">Recto : ${nom}</button>`).join("")}</div>
      </div>
      <div id="tr-jeu"></div>
    </div>`;
    dessinerTirage();
  }
  const recto = (t) => {
    const g = groupe(t.g);
    return `<p class="tr-os">${esc(g.nom)} · ${esc(g.td)}</p>`
      + (TR.recto === "num" ? `<p class="tr-gros">${t.n}</p><p class="tr-q">Intitulé et 7 points clés</p>` : `<p class="tr-moyen">${esc(t.titre)}</p><p class="tr-q">Numéro et 7 points clés</p>`);
  };
  function resumeCle(t, k) {
    const x = t.technique || {};
    if (k === "sutures" || k === "points") return t[k].join(" · ");
    if (k === "technique") {
      const l = (x.mains || []).concat(x.real || []);
      return l.length ? l.join(" ") : x.variantes ? x.variantes.map((v) => v.t + " : " + v.l.join(" ")).join(" ") : t.manque || "";
    }
    if (k === "inspi") return t.inspi.join(" ");
    return t[k][0] || "";
  }
  const verso = (t) => `<div class="tr-vtete"><span class="cr-num">${t.n}</span><b>${esc(t.titre)}</b></div>`
    + `<dl class="tr-cles">${H.cles.map(([k, nom]) => `<div><dt>${esc(nom)}</dt><dd>${esc(resumeCle(t, k))}</dd></div>`).join("")}</dl>`
    + `<div class="tr-vpied"><a class="btn btn-sm" href="#techniques/${t.n}" data-stop>Fiche complète</a>${aVideo(t) ? `<button type="button" class="btn btn-sm" data-act="video-dlg" data-n="${t.n}" data-stop>${IC.lire}Vidéo ${PREM}</button>` : ""}</div>`;
  function dessinerTirage() {
    const z = $("#tr-jeu");
    if (!z) return;
    const n = TR.pile.length, i = TR.i, vals = Object.values(TR.res), su = vals.filter((x) => x === 1).length, rev = vals.filter((x) => x === 0).length;
    if (i >= n) return finTirage(z, su, rev);
    const t = TR.pile[i], ensuite = TR.pile[i + 1];
    z.innerHTML = `<div class="tr-etat"><span>Carte <b>${i + 1}</b>&nbsp;/&nbsp;${n}</span><span class="tr-score"><span class="cr-ok">Su ${su}</span><span class="cr-ko">À revoir ${rev}</span></span></div>
      <div class="meter"><i style="width:${Math.round(i / n * 100)}%"></i></div>
      <div class="tr-pile">
        ${ensuite ? `<div class="tr-carte dessous" aria-hidden="true"><div class="tr-int"><div class="tr-face tr-recto">${recto(ensuite)}</div></div></div>` : ""}
        <div class="tr-carte haut${TR.flip ? " retournee" : ""}" id="tr-carte" tabindex="0" role="group" aria-roledescription="carte" aria-label="${TR.flip ? "Verso" : "Recto"} de la carte ${i + 1}">
          <div class="tr-int"><div class="tr-face tr-recto"${TR.flip ? " inert" : ""}>${recto(t)}</div><div class="tr-face tr-verso"${TR.flip ? "" : " inert"}>${verso(t)}</div></div>
          <span class="tr-tampon su" aria-hidden="true">Su</span><span class="tr-tampon rev" aria-hidden="true">À revoir</span>
        </div>
      </div>
      <div class="tr-boutons"><button type="button" class="btn rev" data-act="tr-rev">${IC.gauche}À revoir</button><button type="button" class="btn tr-flip" data-act="tr-flip" aria-label="Retourner la carte">${IC.tourner}</button><button type="button" class="btn kn" data-act="tr-su">Su${IC.droite}</button></div>
      <p class="tr-aide">Balayer vers la droite : su · vers la gauche : à revoir · toucher la carte : retourner</p>`;
    brancherCarte($("#tr-carte"));
  }
  function retourner() {
    const el = $("#tr-carte");
    if (!el) return;
    TR.flip = !TR.flip;
    el.classList.toggle("retournee", TR.flip);
    el.setAttribute("aria-label", (TR.flip ? "Verso" : "Recto") + " de la carte " + (TR.i + 1));
    $(".tr-recto", el).toggleAttribute("inert", TR.flip);
    $(".tr-verso", el).toggleAttribute("inert", !TR.flip);
    if (TR.flip) $(".tr-verso", el).scrollTop = 0;
  }
  function brancherCarte(el) {
    if (!el) return;
    let x0 = 0, y0 = 0, t0 = 0, dx = 0, actif = false, horiz = null, id = null;
    el.addEventListener("pointerdown", (e) => {
      if (e.button > 0 || e.target.closest("[data-stop]")) return;
      actif = true; horiz = null; dx = 0; x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); id = e.pointerId;
    });
    el.addEventListener("pointermove", (e) => {
      if (!actif || e.pointerId !== id) return;
      const ddx = e.clientX - x0, ddy = e.clientY - y0;
      if (horiz === null && Math.hypot(ddx, ddy) > 8) {
        horiz = Math.abs(ddx) > Math.abs(ddy) * 1.1;
        if (horiz) { try { el.setPointerCapture(id); } catch (err) { /* pointeur déjà relâché */ } el.classList.add("glisse"); }
      }
      if (!horiz) return;
      dx = ddx;
      el.style.transform = `translateX(${dx}px) rotate(${dx * 0.05}deg)`;
      el.style.setProperty("--su", Math.max(0, Math.min(1, dx / 110)).toFixed(2));
      el.style.setProperty("--rev", Math.max(0, Math.min(1, -dx / 110)).toFixed(2));
    });
    const fin = (e) => {
      if (!actif || e.pointerId !== id) return;
      actif = false;
      el.classList.remove("glisse");
      const dt = Math.max(1, performance.now() - t0);
      if (horiz && (Math.abs(dx) > 100 || (Math.abs(dx) > 35 && Math.abs(dx) / dt > 0.55))) { juger(dx > 0 ? 1 : 0); return; }
      el.style.transform = ""; el.style.removeProperty("--su"); el.style.removeProperty("--rev");
      if (horiz === null && e.type === "pointerup" && dt < 550) retourner();
    };
    el.addEventListener("pointerup", fin);
    el.addEventListener("pointercancel", fin);
    el.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target === el) { e.preventDefault(); retourner(); } });
  }
  function juger(e) {
    const t = TR.pile[TR.i];
    if (!t) return;
    TR.res[t.id] = e;
    noterTech(t, e);
    const el = $("#tr-carte");
    if (el && !reduit()) {   // la carte s'envole pendant que la suivante est déjà là : on peut balayer vite
      const r = el.getBoundingClientRect(), vol = el.cloneNode(true);
      vol.removeAttribute("id"); vol.setAttribute("aria-hidden", "true"); vol.classList.add("vole");
      Object.assign(vol.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
      vol.style.setProperty(e ? "--su" : "--rev", "1");
      document.body.append(vol);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        vol.style.transform = `translateX(${(e ? 1 : -1) * (innerWidth * 0.9 + r.width)}px) rotate(${e ? 18 : -18}deg)`;
        vol.style.opacity = "0";
      }));
      setTimeout(() => vol.remove(), 360);
    }
    TR.i++; TR.flip = false;
    dessinerTirage();
    if ($("#tr-carte") && document.activeElement && document.activeElement.closest?.(".tr-boutons") == null) $("#tr-carte").focus({ preventScroll: true });
  }
  function finTirage(z, su, rev) {
    const aRevoir = TR.pile.filter((t) => TR.res[t.id] === 0);
    z.innerHTML = `<div class="cr-fin"><h3>Tirage terminé</h3><p class="cr-sous">${TR.pile.length} cartes · <span class="cr-ok">Su ${su}</span> · <span class="cr-ko">À revoir ${rev}</span></p>
      ${aRevoir.length ? `<ul class="cr-liste">${aRevoir.map(ligneTech).join("")}</ul>` : ""}
      <div class="cr-actions">${aRevoir.length ? `<button type="button" class="btn btn-primary" data-act="tr-reprendre">Reprendre les À revoir (${aRevoir.length})</button>` : ""}<button type="button" class="btn${aRevoir.length ? "" : " btn-primary"}" data-act="tr-nouveau">Nouveau tirage</button></div></div>`;
    if (!TR.fini) { TR.fini = true; C()?.noterActivite?.(); }
  }

  /* =====================================================================
     Crâne 3D
     ===================================================================== */
  let V3 = null, V3p = null, M3 = null;
  const C3 = { sut: true, pts: true, details: false, axes: false, face: true, vue: "34", seul: null, dessin: false, profondeur: -12 };
  const PTS_EXT = ["bregma", "lambda", "nasion", "inion", "pterion-d", "pterion-g", "asterion-d", "asterion-g", "pfp-d", "pfp-g", "pop-d", "pop-g", "ss-d", "ss-g", "csm-d", "csm-g", "cae-d", "cae-g", "mastoide-d", "mastoide-g", "basion", "opisthion"];
  const PTS_ENDO = ["selle", "clinoide-ant-d", "clinoide-ant-g", "apex-d", "apex-g", "ssb", "basion", "opisthion"];
  const base = (k) => k.replace(/-(d|g)$/, "");
  const principaux = PTS_EXT.filter(k => Object.hasOwn(CRANIO, base(k)));
  function pointsLibres() {
    if (!C3.pts || C3.seul) return [];
    if (C3.vue === "endo") return PTS_ENDO;
    return C3.details ? PTS_EXT : principaux;
  }
  function actualiserPoints() {
    const points = pointsLibres();
    $(".c3-commandes [data-act='c3-noms']").hidden = !points.length;
    V3?.points(points);
    V3?.info("", "");
  }
  const defPoint = (k) => (H.points.find((p) => base(p.k) === base(k)) || {}).d || "";
  function crane(hote) {
    if (V3) { hote.replaceChildren(V3.el); V3.redessiner(); return Promise.resolve(V3); }
    hote.innerHTML = `<div class="c3-charge"><span class="c3-rond" aria-hidden="true"></span>Chargement du crâne 3D</div>`;
    if (!V3p) {
      V3p = import(URL3D).then((m) => {
        M3 = m;
        return m.creerCrane(document.createElement("div"), { bin: "cranien/crane.bin?v=1", defPoint, surEtape: majGesteUI, surPhase: (s) => { const r = $("#v-3d input[data-chg='c3-phase']"); if (r && document.activeElement !== r) r.value = Math.round(s * 100); } });
      }).then((v) => (V3 = v));
      V3p.catch(() => (V3p = null));
    }
    return V3p.then((v) => {
      if (!hote.isConnected) return v;
      hote.replaceChildren(v.el);
      v.redessiner();
      return v;
    }, (e) => {
      hote.innerHTML = `<div class="vide-d">${e && e.message === "webgl" ? "Crâne 3D indisponible : WebGL est désactivé sur cet appareil." : "Crâne 3D indisponible : une connexion est nécessaire au premier chargement."}</div>`;
      throw e;
    });
  }
  const NOM_SUT = { "occipital|parietal": "lambdoïde", "occipital|temporal": "occipito-mastoïdienne, pétro-jugulaire et pétro-basilaire", "occipital|sphenoide": "SSB",
    "parietal|temporal": "pariéto-squameuse et pariéto-mastoïdienne", "sphenoide|temporal": "sphéno-squameuse et sphéno-pétreuse", "frontal|sphenoide": "fronto-sphénoïdale",
    "frontal|parietal": "coronale", "parietal|sphenoide": "sphéno-pariétale", "parietal|parietal": "sagittale" };
  const NOM_PORTION = { om: "occipito-mastoïdienne", pj: "pétro-jugulaire", pb: "pétro-basilaire", ssq: "sphéno-squameuse", sp: "sphéno-pétreuse",
    psq: "pariéto-squameuse", pm: "pariéto-mastoïdienne" };
  const nomSut = ([a, b, id]) => NOM_PORTION[id] || NOM_SUT[[base(a), base(b)].sort().join("|")] || a + " / " + b;
  /* légende des sutures de la 3D : une couleur par portion, comme sur le crâne (couleur i = --sut-(i+1)) */
  const legSutures = (l) => M3
    ? M3.ordreSutures(l).map((id, i) => `<li><i class="sut-c" style="background:var(--sut-${i % M3.NB_COUL_SUT + 1})"></i>${esc(maj(M3.nomSuture(id).replace(/^Suture /, "")))}</li>`).join("")
    : [...new Set(l.map(nomSut))].map((s) => `<li><i class="sel"></i>${esc(maj(s))}</li>`).join("");
  const OS_LEG = [["occipital", "Occiput", ["occipital"]], ["sphenoide", "Sphénoïde", ["sphenoide"]], ["temporal", "Temporaux", ["temporal-d", "temporal-g"]],
    ["parietal", "Pariétaux", ["parietal-d", "parietal-g"]], ["frontal", "Frontal", ["frontal"]], ["ethmoide", "Ethmoïde", ["ethmoide"]]];
  const NOMS_VUES = [["face", "Face"], ["lat-d", "Profil droit"], ["lat-g", "Profil gauche"], ["dos", "Arrière"], ["haut", "Dessus"], ["bas", "Dessous"], ["endo", "Endocrâne"], ["34", "Trois quarts"]];
  const AXES_LEG = [["occ", "Occiput : flexion/extension"], ["sph", "Sphénoïde : flexion/extension"], ["tmp", "Temporal : RE/RI"], ["ra", "Temporal : RA/RP"], ["par", "Pariétal : RE/RI"]];
  function vuePour(k) {
    if (/-d$/.test(k)) return /apex|clinoide/.test(k) ? "endo" : "lat-d";
    if (/-g$/.test(k)) return /apex|clinoide/.test(k) ? "endo" : "lat-g";
    return { lambda: "dos", inion: "dos", opisthion: "bas", basion: "bas", bregma: "haut", vertex: "haut", nasion: "face", selle: "endo", ssb: "endo" }[k] || "34";
  }
  const blocAnim = () => `<div class="c3-bloc"><p class="c3-t">Mouvement du MRP</p>
      <div class="c3-anim"><button type="button" class="btn btn-sm" data-act="c3-anim">${IC.lire}<span>Animer</span></button>
      <input type="range" min="-100" max="100" value="0" step="1" data-chg="c3-phase" aria-label="Phase du MRP : expir à gauche, inspir à droite"></div>
      <div class="c3-ech"><span>Expir · extension, RI</span><span>Inspir · flexion, RE</span></div>
      <p class="c3-note">Rotations rigides autour des axes du cours, amplifiées : schéma du sens des mouvements, sans amplitude ni malléabilité réelles.</p></div>`;
  /* geste de la technique (3D) : étapes, lecture, légende des flèches */
  const FL_LEG = [["app", "Appui (os déprimé)"], ["tr", "Traction"], ["mv", "Sens du mouvement"]];
  function blocGeste(t) {
    const g = M3 && M3.GESTES[t.n];
    if (!g) return "";
    const kinds = new Set(g.etapes.flatMap((e) => (e.f || []).map((f) => f.k)));
    return `<div class="c3-bloc"><p class="c3-t">Geste de la technique</p>
      <div class="c3-lecteur">
        <button type="button" class="btn" data-act="c3-pas" data-sens="-1" aria-label="Étape précédente" title="Étape précédente">${IC.gauche}</button>
        <button type="button" class="btn btn-primary" data-act="c3-geste">${IC.lire}<span>Lire</span></button>
        <button type="button" class="btn" data-act="c3-pas" data-sens="1" aria-label="Étape suivante" title="Étape suivante">${IC.droite}</button>
        <button type="button" class="btn" data-act="c3-lent" aria-label="Ralenti" aria-pressed="false" title="Ralenti">½×</button>
      </div>
      <span class="cr-sr" id="c3-annonce" role="status" aria-atomic="true"></span>
      <ol class="c3-etapes">${g.etapes.map((e, i) => (e.t ? `<li><button type="button" data-act="c3-etape" data-i="${i}">${esc(e.t)}</button></li>` : "")).join("")}</ol>
      <ul class="c3-leg c3-fl">${FL_LEG.filter(([k]) => kinds.has(k)).map(([k, nom]) => `<li><i class="fl-${k}"></i>${nom}</li>`).join("")}</ul>
      <p class="c3-note">Déplacements amplifiés : sens du geste et répercussions sur les sutures, sans amplitude réelle.</p></div>`;
  }
  function majGesteUI(i, lecture) {
    const b = $("#v-3d [data-act='c3-geste']");
    if (b) { b.innerHTML = (lecture ? IC.pause : IC.lire) + `<span>${lecture ? "Pause" : "Lire"}</span>`; b.setAttribute("aria-pressed", String(!!lecture)); }
    if (i === -2) return;
    const etapes = $$("#v-3d [data-act='c3-etape']");
    for (const x of etapes) { if (+x.dataset.i === i) x.setAttribute("aria-current", "step"); else x.removeAttribute("aria-current"); }
    const rang = etapes.findIndex(x => +x.dataset.i === i), annonce = $("#c3-annonce");
    const texte = rang < 0 ? "Repos" : `Étape ${rang + 1} sur ${etapes.length}. ${etapes[rang].textContent}`;
    if (annonce && annonce.textContent !== texte) annonce.textContent = texte;
  }
  const legAxes = (l) => `<ul class="c3-leg">${AXES_LEG.filter(([k]) => l.includes(k)).map(([k, nom]) => `<li><i class="ax-${k}"></i>${esc(nom)}</li>`).join("")}</ul>`;
  function panneau3d(t, pt) {
    if (t) {
      const d = t.d3 || {};
      return `${blocGeste(t)}${d.sut && d.sut.length ? `<div class="c3-bloc"><p class="c3-t">Sutures</p><ul class="c3-leg">${legSutures(d.sut)}</ul></div>` : ""}
        ${d.pts && d.pts.length ? `<div class="c3-bloc"><p class="c3-t">Points</p><p class="c3-liste">${d.pts.map((k) => esc(M3 ? M3.nomRepere(k) : k)).join(" · ")}</p></div>` : ""}
        ${d.axes && d.axes.length ? `<div class="c3-bloc"><p class="c3-t">Axes</p>${legAxes(d.axes)}</div>` : ""}
`;
    }
    if (pt) return `<div class="c3-bloc"><a class="cr-retour" href="#3d">${IC.gauche}Tous les repères</a><p class="c3-t">${esc(M3 ? M3.nomRepere(pt) : pt)}</p><p>${esc(defPoint(pt))}</p></div>`;
    return `<div class="c3-bloc"><p class="c3-t">Afficher</p><div class="c3-bascules">${[["sut", "Sutures"], ["pts", "Points"], ["axes", "Axes"], ["face", "Face"]].map(([k, nom]) => `<label class="cr-inter"><input type="checkbox" data-chg="c3" data-k="${k}"${C3[k] ? " checked" : ""}>${nom}</label>`).join("")}</div>
        ${C3.axes ? legAxes(AXES_LEG.map((a) => a[0])) : ""}</div>
      <div class="c3-bloc reperes-atlas">
        <label class="c3-t" for="repere-atlas">Points craniométriques</label>
        <select id="repere-atlas" data-chg="repere">
          <option value="">Localiser un point…</option>
          ${H.points.filter(p => Object.hasOwn(CRANIO, p.id)).map(p => {
            const pair = p.k.endsWith("-d");
            return (pair ? ["d","g"] : [""]).map(cote => `<option value="${cote ? p.id + "-" + cote : p.k}">${esc(p.nom)}${cote ? (cote === "d" ? " droit" : " gauche") : ""}</option>`).join("");
          }).join("")}
        </select>
        <label class="cr-inter"><input type="checkbox" data-chg="c3" data-k="details"${C3.details ? " checked" : ""}>Repères supplémentaires</label>
        <p class="c3-note">Touche un point pour lire sa définition. Choisis la vue de dessous pour comparer basion et opisthion.</p>
      </div>
      ${blocAnim()}
      <div class="c3-bloc"><p class="c3-t">Vue</p><div class="c3-vues">${NOMS_VUES.map(([k, nom]) => `<button type="button" class="cr-chip" data-act="c3-vue" data-vue="${k}" aria-pressed="${C3.vue === k}">${nom}</button>`).join("")}</div></div>
      <div class="c3-bloc"><p class="c3-t">Os</p><div class="c3-os">${OS_LEG.map(([k, nom]) => `<button type="button" class="cr-chip" data-act="c3-os" data-os="${k}" aria-pressed="${C3.seul === k}"><i class="os-${k}"></i>${nom}</button>`).join("")}</div>
        <p class="c3-note">Toucher un os sur le crâne : son nom. Toucher un os ici : l'afficher seul.</p></div>`;
  }
  function presetLibre() {
    const ol = OS_LEG.find((o) => o[0] === C3.seul);
    return { vue: C3.vue, atlas: true, gravure: C3.dessin, sutures: C3.sut, pts: pointsLibres(), axes: C3.axes ? AXES_LEG.map((a) => a[0]) : [], face: C3.face, seul: ol ? ol[2] : null };
  }
  function vue3d(rest) {
    const pt = rest[0] === "pt" && rest[1] ? rest[1] : null, t = !pt && rest[0] ? tech(rest[0]) : null;
    titre(t ? "Technique " + t.n + " en 3D" : "Crâne 3D");
    $("#v-3d").innerHTML = `<div class="c3-page">
      <div class="c3-haut">${t ? `<a class="cr-retour" href="#techniques/${t.n}">${IC.gauche}Technique ${t.n} · ${esc(t.court)}</a>` : pt ? `<a class="cr-retour" href="#theorie/points">${IC.gauche}Points craniométriques</a>` : `<h2>Crâne 3D</h2><p class="cr-sous">Os, sutures, points craniométriques, axes et mouvement du MRP</p>`}</div>
      <div class="c3-atelier">
        <div class="outils-atlas">
          ${!t && !pt ? `<button data-act="c3-style" aria-pressed="${C3.dessin}">Gravure</button>` : ""}
          <button data-act="c3-tour" data-dir="-1" aria-label="Tourner à gauche">${IC.gauche}</button>
          <button data-act="c3-tour" data-dir="1" aria-label="Tourner à droite">${IC.droite}</button>
          <button data-act="c3-grand" aria-pressed="false">Agrandir</button>
        </div>
        <div class="c3-scene" id="c3-hote"></div>
        ${!t && !pt ? `<label class="coupe-atlas" ${C3.vue === "endo" ? "" : "hidden"}>Hauteur de coupe
        <input type="range" min="-42" max="65" value="${C3.profondeur}" data-chg="profondeur">
      </label>` : ""}
        <div class="c3-commandes" role="group" aria-label="Commandes de la vue 3D" hidden>
          <button type="button" data-act="c3-zoom" data-z="-1" aria-label="Dézoomer" title="Dézoomer">${SVG('<path d="M5 12h14"/>')}</button>
          <button type="button" data-act="c3-zoom" data-z="1" aria-label="Zoomer" title="Zoomer">${SVG('<path d="M5 12h14M12 5v14"/>')}</button>
          <button type="button" data-act="c3-centrer">${SVG('<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/><circle cx="12" cy="12" r="3"/>')}Recentrer</button>
          <button type="button" data-act="c3-noms" aria-pressed="true" aria-label="Noms des repères" ${(t ? t.d3?.pts?.length : pt || C3.pts) ? "" : "hidden"}>Noms</button>
        </div>
      </div>
      <div class="c3-panneau" id="c3-panneau">${panneau3d(t, pt)}</div>
    </div>`;
    crane($("#c3-hote")).then((v) => {
      if (vueCourante !== "3d") return;
      v.surToucher(null);
      if (t) v.preset(Object.assign({ sutures: true }, t.d3, { anim: false, geste: t.n }));
      else if (pt) v.preset({ vue: vuePour(pt), pts: [pt], sutures: true, zoom: 1.07, atlas: true });
      else { v.preset(presetLibre()); if (C3.vue === "endo") v.profondeur(C3.profondeur); }
      if (t || pt) $("#c3-panneau").innerHTML = panneau3d(t, pt);   // noms des points (module chargé)
      majAnimUI();
      $(".c3-commandes").hidden = false;
      if (!pt && !t) $(".c3-commandes [data-act='c3-noms']").hidden = !pointsLibres().length;
      if (t) majGesteUI(v.etapeCourante(), v.enGeste());
    }).catch(() => {});
  }
  function majAnimUI() {
    const b = $("#v-3d [data-act='c3-anim']");
    if (!b || !V3) return;
    const en = V3.enAnim();
    b.innerHTML = (en ? IC.pause : IC.lire) + `<span>${en ? "Pause" : "Animer"}</span>`;
    b.setAttribute("aria-pressed", String(en));
  }

  /* =====================================================================
     Théorie
     ===================================================================== */
  const FIG_BISEAU = `<figure class="cr-fig"><svg viewBox="0 0 340 168" role="img" aria-label="Coupe de deux os voisins : l'os à biseau interne recouvre l'os à biseau externe">
    <text x="8" y="22" class="t-m">Exocrâne (table externe)</text><text x="8" y="106" class="t-m">Endocrâne (table interne)</text>
    <path d="M8 40H190L150 82H8Z" class="os-a"/><path d="M198 40H332V82H158Z" class="os-b"/>
    <path d="M190 40 150 82M198 40 158 82" class="bord"/>
    <text x="84" y="138" text-anchor="middle" class="t-a">Biseau interne</text><text x="84" y="156" text-anchor="middle">recouvre</text>
    <text x="252" y="138" text-anchor="middle" class="t-b">Biseau externe</text><text x="252" y="156" text-anchor="middle">est recouvert</text></svg></figure>`;
  const PAGES_TH = [["biseaux", "Qui recouvre qui", "Biseaux des sutures du programme"], ["points", "Points craniométriques", "Définitions et repérage sur le crâne 3D"],
    ["foramens", "Orifices et contenu", "Ce qui passe par chaque orifice de la base"], ["lexique", "Lexique", H.lexique.length + " termes"]];
  function vueTheorie(rest) {
    const id = rest[0];
    if (id) {
      const ch = H.theorie.find((c) => c.id === id);
      if (ch) return chapitre(ch);
      const p = PAGES_TH.find((x) => x[0] === id);
      if (p) return pageTh(p, rest.slice(1).join("/"));
    }
    titre("Théorie");
    $("#v-theorie").innerHTML = `<div class="etroit"><header class="cr-tete"><h2>Théorie</h2><p class="cr-sous">Axes, biseaux, mobilité des os, nerfs crâniens, membranes et sinus</p></header>
      <section class="cr-groupe"><h3>Chapitres</h3><ul class="cr-liste">${H.theorie.map((c, i) => `<li><a class="cr-ligne" href="#theorie/${c.id}"><span class="cr-num">${i + 1}</span><span class="cr-lt">${esc(c.nom)}<small>${c.blocs.length} fiches</small></span><span class="cr-etat ${S.lu[c.id] ? "su" : "neuf"}" title="${S.lu[c.id] ? "Lu" : "Non lu"}"><span class="cr-sr">${S.lu[c.id] ? "Lu" : "Non lu"}</span></span></a></li>`).join("")}</ul></section>
      <section class="cr-groupe"><h3>Tableaux</h3><ul class="cr-liste">${PAGES_TH.map(([pid, nom, d]) => `<li><a class="cr-ligne" href="#theorie/${pid}"><span class="cr-lt">${esc(nom)}<small>${esc(d)}</small></span><span class="cr-chev">${IC.droite}</span></a></li>`).join("")}</ul></section></div>`;
  }
  function chapitre(ch) {
    titre(ch.nom);
    const i = H.theorie.indexOf(ch), av = H.theorie[i - 1], ap = H.theorie[i + 1];
    if (!S.lu[ch.id]) { S.lu[ch.id] = 1; save(); }
    $("#v-theorie").innerHTML = `<article class="etroit cr-chap"><a class="cr-retour" href="#theorie">${IC.gauche}Théorie</a><h2>${esc(ch.nom)}</h2>
      ${ch.blocs.map((b) => `<section class="dbloc"><h3>${esc(b.t)}</h3>${b.fig === "biseau" ? FIG_BISEAU : ""}<div class="cr-texte">${typo(b.h)}</div>${b.v ? `<p class="cr-note verif"><b>À vérifier</b> · ${esc(b.v)}</p>` : ""}</section>`).join("")}
      <nav class="cr-pn" aria-label="Chapitres voisins">${av ? `<a href="#theorie/${av.id}">${IC.gauche}<span><small>Chapitre précédent</small>${esc(av.nom)}</span></a>` : "<span></span>"}${ap ? `<a class="suiv" href="#theorie/${ap.id}"><span><small>Chapitre suivant</small>${esc(ap.nom)}</span>${IC.droite}</a>` : "<span></span>"}</nav></article>`;
  }
  /* q : terme cherché (#theorie/lexique/<terme>, depuis la recherche Ctrl K de l'accueil) */
  const cleLexique = (texte) => texte.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/œ/g, "oe").replace(/’/g, "'");
  function pageTh([id, nom], q) {
    titre(nom);
    let h = "";
    if (id === "biseaux") {
      h = `<p>Biseau interne : l'os <b>recouvre</b> son voisin. Biseau externe : l'os <b>est recouvert</b>.</p>${FIG_BISEAU}
        <div class="cr-defile"><table class="cr-table"><thead><tr><th>Suture et portion</th><th>Recouvre</th><th>Recouvert</th></tr></thead><tbody>${H.biseaux.map((b) => `<tr><td><b>${esc(b.s)}</b><br><span class="cr-gris">${esc(b.p)}</span></td><td>${esc(maj(b.a))}</td><td>${esc(maj(b.b))}</td></tr>`).join("")}</tbody></table></div>
        <p class="cr-gris">Pariéto-mastoïdienne : biseau non précisé dans les polycopiés.</p>`;
    } else if (id === "points") {
      h = `<dl class="cr-def">${H.points.map((p) => `<div><dt>${esc(p.nom)}<a class="btn btn-sm" href="#3d/pt/${p.k}">${IC.cube}En 3D</a></dt><dd>${esc(p.d)}</dd></div>`).join("")}</dl>`;
    } else if (id === "foramens") {
      h = `<div class="cr-defile"><table class="cr-table"><thead><tr><th>Orifice</th><th>Contenu</th></tr></thead><tbody>${H.foramens.map((f) => `<tr><td><b>${esc(f.nom)}</b><br><span class="cr-gris">${esc(f.os)}</span></td><td>${esc(f.c)}</td></tr>`).join("")}</tbody></table></div>`;
    } else if (id === "lexique") {
      h = `<div class="lexbar"><input type="search" data-chg="lex" placeholder="Rechercher un terme" aria-label="Rechercher dans le lexique" autocomplete="off"></div>
        <dl class="lex" id="cr-lex">${H.lexique.map(([m, d]) => `<div data-txt="${esc(cleLexique(m + " " + d))}"><dt>${esc(m)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl><p class="vide-d" id="cr-lex-vide" hidden>Aucun terme</p>`;
    }
    const defis = { biseaux:["sens","pivots"], points:["quatre","balise","mot"], foramens:["duos"] }[id];
    const liens = defis ? `<nav class="cr-actions passer-jeu" aria-label="Entraînement">
      ${defis.map(k => `<a class="btn btn-sm" href="#jeux/${k}">${IC.lire}${esc(ateliers.find(j => j.id === k).nom)}</a>`).join("")}</nav>` : "";
    $("#v-theorie").innerHTML = `<article class="etroit cr-chap"><a class="cr-retour" href="#theorie">${IC.gauche}Théorie</a><h2>${esc(nom)}</h2>${liens}${h}</article>`;
    const champ = id === "lexique" && q ? $("#v-theorie .lexbar input") : null;
    if (champ) { champ.value = q; champ.dispatchEvent(new Event("input", { bubbles: true })); }
  }

  /* =====================================================================
     Jeux
     ===================================================================== */
  // Les trois ateliers réutilisent les données du cours et le bilan commun.
  const medians = ["inion","nasion","basion","opisthion"];
  const jonctions = ["bregma","lambda","pterion","asterion"];
  const ateliers = [
    { id: "quatre", nom: "Les quatre repères", d: "Inion, nasion, basion, opisthion. Associe chaque nom à sa position.", tag: "Repères · 4 paires", paires: true },
    { id: "balise", nom: "Point mystère", d: "Identifie le repère marqué en rose sur le crâne.", tag: "3D · 8 repères", d3: 1, mystere: true },
    { id: "sens", nom: "Interne ou externe ?", d: "Déduis le sens du biseau, puis vérifie la coupe.", tag: "Biseaux · 10 portions" },
    { id: "pivots", nom: "Points de bascule", d: "Repère où s’inverse le recouvrement des os.", tag: "Sutures · 6 défis" },
    { id: "mystere", nom: "Os mystère", d: "Fais tourner le modèle et reconnais l’os isolé.", tag: "3D · 6 os", d3: 1, mystere: true },
    { id: "duos", nom: "Duos", d: "Relie chaque orifice à ce qui le traverse.", tag: "Association · 4 paires", paires:true },
    { id: "mot", nom: "Le mot juste", d: "Retrouve le repère à partir de sa définition.", tag: "Mémoire · 5 mots" },
  ];
  const pictosJeux = {
    balise: SVG('<path d="M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="3"/>'),
    sens: SVG('<path d="M2 6h13l-6 12H2zM22 18H9l6-12h7z"/>'),
    pivots: SVG('<path d="M2 12h20M12 2v20M3 8l9-5 9 5M3 16l9 5 9-5"/>'),
    mystere: IC.cube, points3d: SVG('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>'),
    duos: SVG('<rect x="3" y="4" width="7" height="10" rx="2"/><rect x="14" y="10" width="7" height="10" rx="2"/><path d="M14 5h4v2M6 17v2h4"/>'),
    mot: SVG('<path d="M3 19L10 4l7 15M6 13h8m3 6h5"/>'),
    biseaux: SVG('<path d="M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>'),
    phases: IC.tourne, os3d: IC.cube, numeros: SVG('<path d="M10 3L6 21M18 3l-4 18M3 9h18M2 15h18"/>'),
    foramens: SVG('<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="2"/><circle cx="15" cy="14" r="2"/>')
  };
  function carteJeu(x) {
    const r = S.j[x.id];
    if (x.id === "quatre") return `<a class="atelier vedette" href="#jeux/quatre">
      <span class="atelier-corps"><small>${x.tag}</small><strong>${x.nom}</strong>
      <span>${x.d}</span><b>${r ? "Record · " + r.b + " % · Rejouer" : "Jouer maintenant"} →</b></span>
      <img src="cranien/img/studio.webp" width="800" height="800" alt=""></a>`;
    return `<a class="atelier" href="#jeux/${x.id}">
      <span class="atelier-picto">${pictosJeux[x.id]}</span>
      <span class="atelier-corps"><small>${x.tag || (x.d3 ? "Exploration 3D" : "Quiz")}</small>
      <strong>${esc(x.nom)}</strong><span>${esc(x.d)}</span>
      ${r ? `<b>Record · ${r.b} %</b>` : ""}</span>${IC.droite}</a>`;
  }
  function plateauDuos(J) {
    const colonne = (items, cote) => items.map(f => `<button type="button" class="paire" data-act="paire" data-cote="${cote}" data-id="${f.id}" aria-pressed="false">${esc(f[cote])}</button>`).join("");
    $("#jeu-q").innerHTML = '<p class="cr-meta">Associe les deux colonnes dans l’ordre de ton choix.</p>';
    $("#jeu-r").innerHTML = `<div class="duos"><div>${colonne(J.m,"nom")}</div><div>${colonne(melanger([...J.m]),"c")}</div></div><p role="status" id="duo-info">Un point par paire trouvée du premier coup.</p>`;
    J.rates = new Set();
    etatDuos(J);
  }
  function etatDuos(J) {
    $("#jeu-etat").textContent = J.i + " / " + J.m.length + " paires retrouvées";
    $("#jeu-barre").style.width = 100 * J.i / J.m.length + "%";
  }
  function associer(b) {
    const J = JEU, a = J.choix;
    for (const x of $$(".paire:not(:disabled)")) x.setAttribute("aria-pressed", "false");
    const info = $("#duo-info");
    if (!a || a.dataset.cote === b.dataset.cote) {
      J.choix = a === b ? null : b;
      if (J.choix) b.setAttribute("aria-pressed", "true");
      info.textContent = J.choix ? "Choisis la correspondance dans l’autre colonne." : "Sélection annulée.";
      return;
    }
    J.choix = null;
    const gauche = a.dataset.cote === "nom" ? a : b;
    if (a.dataset.id !== b.dataset.id) {
      J.rates.add(gauche.dataset.id);
      info.textContent = "À réessayer · " + gauche.textContent + " et " + (a === gauche ? b : a).textContent + " ne vont pas ensemble.";
      return;
    }
    if (!J.rates.has(a.dataset.id)) J.bons++;
    a.disabled = b.disabled = true;
    J.i++;
    for (const x of [a,b]) x.prepend("✓ " + J.i + " · ");
    etatDuos(J);
    info.textContent = "Paire " + J.i + " trouvée !";
    if (J.i === J.m.length) {
      info.innerHTML = '<button class="btn btn-primary" data-act="duo-fin">Voir le résultat</button>';
      $("button", info).focus();
    } else $(".paire:not(:disabled)").focus({preventScroll:true});
  }
  function motJuste() {
    $("#jeu-r").innerHTML = `<form id="mot-form"><label for="mot-rep">Nom du repère</label>
      <input id="mot-rep" autocomplete="off" spellcheck="false" placeholder="Accents facultatifs">
      <div class="cr-actions"><button class="btn btn-primary" type="submit">Vérifier</button>
      <button type="button" class="btn" data-act="indice">Indice</button>
      <button type="button" class="btn" data-act="solution">Je passe</button></div><p role="status" id="mot-indice"></p></form>`;
    $("#mot-form").onsubmit = e => {
      e.preventDefault();
      const val = $("#mot-rep").value.trim();
      if (val) corrigerMot(val);
      else $("#mot-rep").focus();
    };
  }
  function corrigerMot(val) {
    const J = JEU, M = J.m[J.i];
    if (J.rep !== null) return;
    const ok = cleLexique(val) === cleLexique(M.ok);
    J.rep = ok ? 1 : 0;
    if (ok) J.bons++;
    if (!ok) (J.erreurs ||= []).push(M);
    M.e = val ? "Ta réponse · " + val : "Question passée";
    dessinerJeu();
  }
  const JEUX = [
    ...ateliers,
    { id: "biseaux", nom: "Qui recouvre qui ?", d: "Biseaux des sutures du programme" },
    { id: "phases", nom: "Inspir ou expir ?", d: "Sens du mouvement des os pendant le MRP" },
    { id: "points3d", nom: "Points sur le crâne", d: "Toucher le point demandé sur le crâne 3D", d3: 1 },
    { id: "os3d", nom: "Os du crâne", d: "Toucher l'os demandé sur le crâne 3D", d3: 1 },
    { id: "numeros", nom: "Numéros des techniques", d: "Intitulé de la technique tirée" },
    { id: "foramens", nom: "Orifices et contenu", d: "Ce qui passe par chaque orifice" },
  ];
  const PTS_JEU = ["bregma", "lambda", ...medians, "pterion", "asterion", "pfp", "pop", "ss", "csm", "mastoide", "cae"];
  const OS_JEU = [["occipital", "Occiput"], ["sphenoide", "Sphénoïde"], ["temporal", "Temporal"], ["parietal", "Pariétal"], ["frontal", "Frontal"], ["zygomatique", "Zygomatique (malaire)"], ["maxillaire", "Maxillaire"], ["nasal", "Os nasal"]];
  let JEU = null;
  function manches(id) {
    if (id === "sens") {
      const internes = new Set(melanger(H.biseaux).slice(0,5));
      return melanger(H.biseaux).map(b => {
        const os = internes.has(b) ? b.a : b.b;
        return { q: maj(os) + " · " + b.s, sous:b.p, quest:"Quel biseau pour cet os ?",
          o:["Interne","Externe"], ok:os === b.a ? "Interne" : "Externe", coupe:b.id,
          e:maj(b.a) + " (interne) recouvre " + maj(b.b) + " (externe)." };
      });
    }
    if (id === "pivots") {
      const pivots = [["Lambdoïde","POP"],["Occipito-mastoïdienne","CSM"],["Sphéno-squameuse","Point SS"]];
      return [false,true].flatMap(inverse => melanger(pivots).map(([suture,point]) => {
        const portions = H.biseaux.filter(b => b.s === suture);
        return { quest:inverse ? "Quelle suture change ici de biseau ?" : "Où le biseau change-t-il ?",
          q: inverse ? point : suture, o:melanger(pivots.map(p => p[inverse ? 0 : 1])),
          ok:inverse ? suture : point, e:portions.map(b => maj(b.p) + " · " + b.a + " sur " + b.b).join(". ") };
      }));
    }
    if (id === "balise") {
      const groupes = [medians,jonctions];
      return melanger(groupes.flatMap(ids => {
        const points = ids.map(k => H.points.find(p => p.id === k));
        return points.map(p => ({ q:"Quel est ce repère ?", quest:"Point rose · tourne le crâne", pt:p.k,
          ok:p.nom, o:melanger(points.map(x => x.nom)), e:p.d }));
      }));
    }
    if (id === "quatre") return melanger(H.points.filter(p => medians.includes(p.id)))
      .map(p => ({id:p.id, nom:p.nom, c:p.d.split(" (")[0]}));
    if (id === "duos") return melanger(H.foramens).slice(0, 4);
    if (id === "mot") return melanger(H.points.filter(p => [...medians,...jonctions].includes(p.id))).slice(0, 5).map(p => ({ q: p.d, quest: "Quel repère ?", ok: p.nom }));
    if (id === "mystere") {
      const osJeu = OS_LEG.map(([k,nom,os]) => [k, ({ temporal:"Temporal", parietal:"Pariétal" })[k] || nom, os]);
      return melanger(osJeu).map(([k, nom, os]) => ({
      q: "Quel os vois-tu ?", quest: "Fais pivoter le modèle", os: os[0], ok: nom,
      o: melanger([nom, ...melanger(osJeu.filter(x => x[0] !== k)).slice(0, 3).map(x => x[1])])
      }));
    }
    if (id === "biseaux") return melanger(H.biseaux).map((b) => ({ id: b.id, ch: "bases", q: b.s, sous: b.p, quest: "Os qui recouvre l'autre", o: melanger([maj(b.a), maj(b.b)]), ok: maj(b.a), e: b.src }));
    if (id === "phases") return melanger(H.phases).slice(0, 12).map(([qid, p, ph]) => ({ id: qid, ch: "bases", q: p, quest: "Phase du MRP", o: [H.nomPhase.i, H.nomPhase.e], ok: H.nomPhase[ph] }));
    if (id === "numeros") return melanger(H.techniques).slice(0, 10).map((t) => {
      const autres = melanger(H.techniques.filter((x) => x !== t && x.g === t.g)).slice(0, 3);
      return { id: "n" + t.n, ch: "techniques", q: "Technique " + t.n, quest: "Intitulé", o: melanger([t, ...autres]).map((x) => x.titre), ok: t.titre, e: groupe(t.g).nom + " · " + groupe(t.g).td };
    });
    if (id === "foramens") return melanger(H.foramens).slice(0, 8).map((f) => {
      const autres = melanger(H.foramens.filter((x) => x !== f)).slice(0, 3);
      return { id: f.id, ch: "nerfs", q: f.nom, quest: "Contenu", o: melanger([f, ...autres]).map((x) => x.c), ok: f.c, e: f.os };
    });
    if (id === "points3d") return melanger(PTS_JEU).slice(0, 8).map((k) => ({ k, q: (H.points.find((p) => p.id === k) || {}).nom || k, quest: "Toucher sur le crâne" }));
    return melanger(OS_JEU).map(([k, nom]) => ({ k, q: nom, quest: "Toucher sur le crâne" }));
  }
  function vueJeux(rest) {
    const j = JEUX.find((x) => x.id === rest[0]);
    if (j) return lancerJeu(j);
    titre("Jeux");
    const faits = JEUX.filter(x => S.j[x.id]).length;
    $("#v-jeux").innerHTML = `<div class="ludotheque">
      <header class="zone-jeux"><span class="sur">Entraînement</span><h2>Jeux de révision</h2>
      <p>${faits ? faits + " / " + JEUX.length + " jeux terminés" : "Choisis une partie pour commencer."}</p></header>
      <h3>Les nouveaux défis</h3><div class="ateliers nouveaux">${ateliers.map(carteJeu).join("")}</div>
      <h3>Les classiques</h3><div class="ateliers">${JEUX.slice(ateliers.length).map(carteJeu).join("")}</div></div>`;
  }
  function montrerMystere(J) {
    const m = J.m[J.i];
    if (!m || J !== JEU || !J.modele || vueCourante !== "jeux") return;
    J.modele.surToucher(() => {});
    if (m.pt) J.modele.preset({vue:vuePour(m.pt), pts:[m.pt], etiq:false, balise:true, sutures:true, zoom:1.04});
    else J.modele.preset({ vue:"34", seul:[m.os], gravure:true, zoom:m.os === "ethmoide" ? 2.7 : 1.48 });
    $("#jeu-r").hidden = false;
  }
  function lancerJeu(j, reprise) {
    titre(j.nom);
    JEU = { j, m: reprise || manches(j.id), reprise: !!reprise, i: 0, bons: 0, rep: null, touche: null };
    $("#v-jeux").innerHTML = `<div class="etroit jeu"><a class="cr-retour" href="#jeux">${IC.gauche}Jeux</a><h2>${esc(j.nom)}</h2>
      <div class="tr-etat" id="jeu-etat"></div><div class="meter"><i id="jeu-barre"></i></div>
      <div class="jeu-q" id="jeu-q"></div>${j.d3 ? '<div class="c3-scene jeu-scene" id="jeu-3d"></div>' : ""}<div id="jeu-r"></div></div>`;
    if (j.paires) return plateauDuos(JEU);
    if (j.d3) {
      const session = JEU;
      if (j.mystere) {
        $("#jeu-3d").classList.add("os-cache");
        $("#jeu-r").hidden = true;
      }
      crane($("#jeu-3d")).then((v) => {
        if (JEU !== session || vueCourante !== "jeux") return;
        if (j.mystere) { session.modele = v; return montrerMystere(session); }
        v.preset(j.id === "os3d" ? { vue: "34", face: true, sutures: true } : { vue: "lat-d", sutures: true });
        v.surToucher(toucher3d);
      }).catch(() => {});
    }
    dessinerJeu();
  }
  function dessinerJeu() {
    const J = JEU, n = J.m.length;
    if (J.i >= n) return finJeu();
    const M = J.m[J.i];
    $("#jeu-etat").innerHTML = `<span>Question <b>${J.i + 1}</b>&nbsp;/&nbsp;${n}</span><span class="tr-score"><span class="cr-ok">${J.bons} juste${J.bons > 1 ? "s" : ""}</span></span>`;
    $("#jeu-barre").style.width = Math.round(J.i / n * 100) + "%";
    $("#jeu-q").innerHTML = `<p class="cr-meta">${esc(M.quest)}</p><p class="jeu-enonce">${esc(M.q)}</p>${M.sous ? `<p class="cr-gris">${esc(M.sous)}</p>` : ""}`;
    if (J.j.id === "mot" && J.rep === null) { motJuste(); if (J.i) $("#mot-rep").focus(); return; }
    if (J.j.mystere && J.rep === null) montrerMystere(J);
    const r = $("#jeu-r");
    let h = "";
    if (M.o) h += `<div class="opts">${M.o.map((x, k) => { const c = J.rep === null ? "" : x === M.ok ? " juste" : k === J.rep ? " fausse" : " terne"; return `<button type="button" class="opt${c}" data-act="jeu-opt" data-k="${k}"${J.rep === null ? "" : " disabled"}><span class="k">${"ABCD"[k]}</span><span>${esc(x)}</span></button>`; }).join("")}</div>`;
    else if (J.rep === null) h += `<p class="jeu-consigne">Toucher le crâne à l'endroit demandé. Faire glisser pour tourner.</p>`;
    if (J.rep !== null) {
      const juste = M.o ? M.o[J.rep] === M.ok : J.rep === 1;
      const det = M.o ? (juste ? "" : "Réponse : " + M.ok) : J.j.id === "mot" ? M.ok : J.touche || "";
      if (M.pt && J.modele) J.modele.points([M.pt], true);
      if (M.coupe) {
        const [svg,leg,alt] = coupe(M.coupe);
        h += `<figure class="cr-bis retour-bis"><svg viewBox="0 0 200 56" role="img" aria-label="${esc(alt)}">${svg}</svg><figcaption>${leg} · exocrâne en haut</figcaption></figure>`;
      }
      h += `<div class="fb ${juste ? "bien" : "mal"}"><b>${juste ? "Exact" : "Inexact"}</b>${det ? " · " + esc(det) : ""}${M.e ? `<br><span class="cr-gris">${esc(M.e)}</span>` : ""}</div>
        <button type="button" class="btn btn-primary" data-act="jeu-suiv">${J.i + 1 < n ? "Question suivante" : "Résultat"}</button>`;
    }
    r.innerHTML = h;
    if (J.rep !== null) {
      const fb = $(".fb", r);
      fb.tabIndex = -1;
      fb.focus({preventScroll:true});
      fb.scrollIntoView({block:"nearest"});
    } else if (J.i) $("#jeu-etat").scrollIntoView({block:"start"});
  }
  function repondreJeu(k) {
    const J = JEU, M = J.m[J.i];
    if (!M || J.rep !== null) return;
    const juste = M.o[k] === M.ok;
    J.rep = k;
    if (!juste) (J.erreurs ||= []).push(M);
    if (juste) J.bons++;
    if (M.id) C()?.noterReponse?.(ID, M.id, juste, { ch: M.ch, t: M.q + " · " + M.quest });
    dessinerJeu();
  }
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  function toucher3d(h) {
    const J = JEU, M = J && J.m[J.i];
    if (!M || J.rep !== null || !V3 || !M3) return;
    let juste = false;
    if (J.j.id === "points3d") {
      if (!h.pos) return;
      const cles = Object.keys(M3.REPERES).filter((k) => base(k) === M.k);
      let best = null;
      for (const k of cles) { const d = dist(h.pos, M3.REPERES[k]); if (!best || d < best.d) best = { k, d }; }
      juste = !!best && best.d <= 14;
      V3.marquer(M3.REPERES[best.k], true);
      if (!juste) V3.marquer(h.pos, false);
      J.touche = juste ? "" : `Point juste en vert, à ${Math.round(best.d)} mm du point touché`;
    } else {
      if (!h.os) return;
      juste = base(h.os) === M.k;
      const cibles = Object.keys(M3.NOMS_OS).filter((k) => base(k) === M.k);
      V3.selection(cibles);
      J.touche = juste ? "" : "Os touché : " + (M3.NOMS_OS[h.os] || h.os) + " · os demandé en rouge";
    }
    J.rep = juste ? 1 : 0;
    if (!juste) (J.erreurs ||= []).push(M);
    if (juste) J.bons++;
    dessinerJeu();
  }
  function finJeu() {
    const J = JEU, n = J.m.length, p = Math.round(J.bons / n * 100), r = S.j[J.j.id];
    if (!J.reprise) S.j[J.j.id] = { b: Math.max(p, r ? r.b : 0), n: ((r && r.n) || 0) + 1, d: Date.now() };
    save();
    C()?.noterActivite?.();
    if (V3) { V3.surToucher(null); V3.effacerMarques(); V3.selection(null); }
    $("#jeu-3d")?.remove();
    $("#jeu-etat").textContent = "";
    $("#jeu-q").innerHTML = "";
    $("#jeu-barre").style.width = "100%";
    $("#jeu-r").innerHTML = `<div class="cr-fin"><h3 tabindex="-1">${J.reprise ? "Reprise terminée" : "Partie terminée"}</h3><p class="cr-sous"><b>${J.bons}&nbsp;/&nbsp;${n}</b> · ${p}&nbsp;%${!J.reprise && r && p > r.b ? " · nouveau record" : ""}</p>
      ${J.j.paires ? `<p>${J.bons} sur ${n} du premier coup</p><dl class="rev-paires">${J.m.map(f => `<div><dt>${esc(f.nom)}</dt><dd>${esc(f.c)}</dd></div>`).join("")}</dl>` : ""}
      <div class="cr-actions">${J.erreurs?.length ? `<button class="btn btn-primary" data-act="jeu-reprise">Reprendre mes erreurs (${J.erreurs.length})</button>` : ""}<button type="button" class="btn" data-act="jeu-rejouer">Rejouer</button><a class="btn" href="#jeux">Autres jeux</a></div></div>`;
    $("#jeu-r h3").focus();
  }

  /* =====================================================================
     QCM
     ===================================================================== */
  const QS = { chs: new Set(), serie: null };
  const questionsChoisies = () => H.qcm.filter(q => !QS.chs.size || QS.chs.has(q.ch));
  const erreursChoisies = () => questionsChoisies().filter(q => S.q[q.id] === 0);
  function majChoixQcm() {
    const n = Math.min(10, questionsChoisies().length), erreurs = erreursChoisies().length;
    const go = $("#v-qcm [data-act='qcm-go']"), err = $("#v-qcm [data-act='qcm-err']");
    go.textContent = "Série de " + n;
    go.disabled = !n;
    err.textContent = "Mes erreurs (" + erreurs + ")";
    err.disabled = !erreurs;
  }
  function vueQcm() {
    if (QS.serie) return dessinerQcm();
    titre("QCM");
    $("#v-qcm").innerHTML = `<div class="etroit"><header class="cr-tete"><h2>QCM</h2><p class="cr-sous">${H.qcm.length} questions · une ou plusieurs réponses exactes</p></header>
      <p class="c3-t">Chapitres <span class="cr-gris">(aucun choisi : tous)</span></p>
      <div class="cr-chips">${H.chQcm.map(([id, nom]) => `<button type="button" class="cr-chip" data-act="qcm-ch" data-ch="${id}" aria-pressed="${QS.chs.has(id)}">${esc(nom)}<span>${H.qcm.filter((q) => q.ch === id).length}</span></button>`).join("")}</div>
      <div class="cr-actions"><button type="button" class="btn btn-primary" data-act="qcm-go"></button><button type="button" class="btn" data-act="qcm-err"></button></div></div>`;
    majChoixQcm();
  }
  function lancerQcm(l) {
    if (!l.length) return vueQcm();
    QS.serie = { qs: melanger(l).slice(0, 10).map((q) => ({ q, o: melanger(q.o.map((t) => ({ t: t.replace(/^\*/, ""), ok: t.charAt(0) === "*" }))) })), i: 0, bons: 0, sel: new Set(), fait: false, faux: [] };
    dessinerQcm();
    scrollTo(0, 0);
  }
  function dessinerQcm() {
    const s = QS.serie, z = $("#v-qcm");
    if (s.i >= s.qs.length) return finQcm();
    titre("QCM");
    const { q, o } = s.qs[s.i], multi = o.filter((x) => x.ok).length > 1;
    let fb = "";
    if (s.fait) {
      const juste = o.every((x, k) => x.ok === s.sel.has(k));
      const lettres = (test) => o.map((x, k) => test(x, k) ? "ABCDE"[k] : "").filter(Boolean).join(", ");
      const correction = juste ? "" : `<div>Votre choix · ${lettres((x, k) => s.sel.has(k))}</div><div>Réponse${multi ? "s" : ""} attendue${multi ? "s" : ""} · ${lettres(x => x.ok)}</div>`;
      const lien = q.ch === "techniques" ? "#techniques" : "#theorie/" + q.ch;
      fb = `<div class="fb ${juste ? "bien" : "mal"}" tabindex="-1" role="group" aria-label="Correction"><b>${juste ? "Exact" : "Inexact"}</b>${q.e ? " · " + esc(q.e) : ""}${correction}
        ${!juste || !q.e ? `<a href="${lien}">Revoir le cours · ${esc(H.chapitres[q.ch])}</a>` : ""}</div><button type="button" class="btn btn-primary" data-act="qcm-suiv">${s.i + 1 < s.qs.length ? "Question suivante" : "Résultat"}</button>`;
    } else if (multi) fb = `<button type="button" class="btn btn-primary" data-act="qcm-valider"${s.sel.size ? "" : " disabled"}>Valider</button>`;
    z.innerHTML = `<div class="etroit qcm">
      <div class="tr-etat"><span>Question <b>${s.i + 1}</b>&nbsp;/&nbsp;${s.qs.length}</span><button type="button" class="btn btn-sm" data-act="qcm-stop">Arrêter</button></div>
      <div class="meter"><i style="width:${Math.round(s.i / s.qs.length * 100)}%"></i></div>
      <p class="cr-meta">${esc(H.chapitres[q.ch] || "")}${multi ? " · plusieurs réponses exactes" : ""}</p>
      <h2 class="qcm-q" tabindex="-1">${esc(q.q)}</h2>
      <div class="opts" role="group" aria-label="Propositions">${o.map((x, k) => { const c = !s.fait ? (s.sel.has(k) ? " choisie" : "") : x.ok ? " juste" : s.sel.has(k) ? " fausse" : " terne"; return `<button type="button" class="opt${c}" data-act="qcm-opt" data-k="${k}"${s.fait ? " disabled" : ""}${multi && !s.fait ? ` aria-pressed="${s.sel.has(k)}"` : ""}><span class="k">${"ABCDE"[k]}</span><span>${esc(x.t)}</span></button>`; }).join("")}</div>
      ${fb}</div>`;
    const cible = $(s.fait ? ".fb" : ".qcm-q", z);
    cible.focus({ preventScroll: true });
    cible.scrollIntoView({ block: "nearest" });
  }
  function corrigerQcm() {
    const s = QS.serie, { q, o } = s.qs[s.i], juste = o.every((x, k) => x.ok === s.sel.has(k));
    s.fait = true;
    if (juste) s.bons++; else s.faux.push(q);
    S.q[q.id] = juste ? 1 : 0;
    save();
    C()?.noterReponse?.(ID, q.id, juste, { ch: q.ch, t: q.q });
    dessinerQcm();
  }
  function finQcm() {
    const s = QS.serie, n = s.qs.length;
    C()?.enregistrerScore?.(ID, s.bons, n);
    C()?.noterActivite?.();
    QS.serie = null;
    QS.reprise = s.faux;
    $("#v-qcm").innerHTML = `<div class="etroit"><div class="cr-fin"><h3>Série terminée</h3><p class="cr-sous"><b>${s.bons}&nbsp;/&nbsp;${n}</b> · ${Math.round(s.bons / n * 100)}&nbsp;%</p>
      ${s.faux.length ? `<h4>À reprendre</h4><ul class="cr-faux">${s.faux.map((q) => `<li><b>${esc(q.q)}</b><br>${q.o.filter((t) => t.charAt(0) === "*").map((t) => esc(t.slice(1))).join(" · ")}</li>`).join("")}</ul>` : ""}
      <div class="cr-actions">${s.faux.length ? `<button type="button" class="btn btn-primary" data-act="qcm-reprise">Reprendre mes erreurs (${s.faux.length})</button>` : ""}<button type="button" class="btn" data-act="qcm-go">Nouvelle série</button><button type="button" class="btn" data-act="qcm-retour">Choix des chapitres</button></div></div></div>`;
    const bilan = $("#v-qcm .cr-fin h3");
    bilan.tabIndex = -1;
    bilan.focus();
  }

  /* =====================================================================
     Navigation et événements
     ===================================================================== */
  const ONGLETS = { techniques: vueTechniques, tirage: vueTirage, "3d": vue3d, theorie: vueTheorie, jeux: vueJeux, qcm: vueQcm };
  let vueCourante = "";
  function quitter() {
    if (V3) { V3.anim(false); V3.surToucher(null); }
  }
  function route() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ""));
    const [v0, ...rest] = h.split("/");
    const v = ONGLETS[v0] ? v0 : "techniques";
    quitter();
    vueCourante = v;
    for (const s of $$(".dview")) s.hidden = s.id !== "v-" + v;
    for (const a of $$(".mtabs a")) { if (a.dataset.v === v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }
    ONGLETS[v](rest);
  }

  const ACT = {
    voir: (b) => { b.closest(".cr-cle").classList.add("vu"); majSommaire(); },
    vg: (b) => ouvrirVg(b.dataset.k, b.dataset.n),
    aller: (b) => allerCle(b.dataset.k),
    lx: (b) => { fermerMv(); montrerDef(b); },
    mv: (b) => { fermerDef(); montrerMv(b.closest(".cr-mvl"), true); },
    pl: (b) => {
      const t = tech((location.hash.match(/^#techniques\/(\d+)/) || [])[1]);
      if (!t) return;
      localStorage.setItem("cranien-planche", b.dataset.o);
      $("#cr-pl").outerHTML = figureTech(t, b.dataset.o);
      $(`#cr-pl [data-o="${b.dataset.o}"]`)?.focus();
    },
    juger: (b) => {
      const t = tech(b.dataset.n);
      if (!t) return;
      noterTech(t, +b.dataset.e);
      $("#cr-eval").innerHTML = evalTxt(t);
      toast(+b.dataset.e ? "Noté : su" : "Noté : à revoir");
    },
    video: (b) => { const v = VID?.[b.dataset.n]; if (v) b.outerHTML = cadre(b.dataset.n, v); },
    "video-dlg": (b) => ouvrirVideo(b.dataset.n),
    padlet: () => lirePadlet(),
    "padlet-ok": async () => {
      if (!IMPORT) return;
      try { await C().enregistrerVideosPremium(ID, IMPORT); VID = IMPORT; toast("Vidéos enregistrées"); route(); }
      catch (e) { toast("Enregistrement refusé : règles Firestore à republier ?"); }
    },
    "tr-os": (b) => { TR.os = b.dataset.os; nouveauTirage(); vueTirage(); },
    "tr-recto": (b) => { TR.recto = b.dataset.r; localStorage.setItem("cranien-recto", TR.recto); vueTirage(); },
    "tr-su": () => juger(1),
    "tr-rev": () => juger(0),
    "tr-flip": () => retourner(),
    "tr-reprendre": () => { nouveauTirage(TR.pile.filter((t) => TR.res[t.id] === 0)); dessinerTirage(); },
    "tr-nouveau": () => { nouveauTirage(); dessinerTirage(); },
    "c3-tour": b => V3?.tourner(+b.dataset.dir),
    "c3-style": b => {
      C3.dessin = !C3.dessin;
      V3?.gravure(C3.dessin);
      b.setAttribute("aria-pressed", String(C3.dessin));
    },
    "c3-grand": b => {
      const grand = b.closest(".c3-atelier").classList.toggle("etendu");
      b.textContent = grand ? "Réduire" : "Agrandir";
      b.setAttribute("aria-pressed",String(grand));
      if (grand) b.closest(".c3-atelier").scrollIntoView({block:"start"});
    },
    "c3-geste": () => { if (!V3) return; majGesteUI(-2, V3.gesteLecture(!V3.enGeste())); },
    "c3-etape": (b) => { if (V3) V3.gesteEtape(+b.dataset.i); },
    "c3-pas": (b) => {
      if (!V3) return;
      const indices = [-1, ...$$(".c3-etapes button").map(x => +x.dataset.i)];
      const i = indices.indexOf(V3.etapeCourante());
      V3.gesteEtape(indices[(i + +b.dataset.sens + indices.length) % indices.length]);
    },
    "c3-lent": (b) => {
      const lent = b.getAttribute("aria-pressed") !== "true";
      V3?.ralenti(lent); b.setAttribute("aria-pressed", String(lent));
    },
    "c3-zoom": (b) => V3?.zoom(+b.dataset.z),
    "c3-centrer": () => {
      V3?.recentrer();
      const r = $(".coupe-atlas input");
      if (r) r.value = C3.profondeur = -12;
    },
    "c3-noms": (b) => {
      const noms = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(noms));
      $("#c3-hote").classList.toggle("sans-noms", !noms);
    },
    "c3-anim": () => { if (!V3) return; V3.anim(!V3.enAnim()); majAnimUI(); },
    "c3-vue": (b) => {
      C3.vue = b.dataset.vue;
      $(".coupe-atlas").hidden = C3.vue !== "endo";
      if (C3.vue === "endo") $(".c3-atelier").scrollIntoView({block:"start"});
      if (V3) { V3.vue(C3.vue, 1, true); if (C3.vue === "endo") V3.profondeur(C3.profondeur); actualiserPoints(); }
      for (const x of $$("[data-act='c3-vue']")) x.setAttribute("aria-pressed", String(x === b));
    },
    "c3-os": (b) => {
      C3.seul = C3.seul === b.dataset.os ? null : b.dataset.os;
      const ol = OS_LEG.find((o) => o[0] === C3.seul);
      V3?.seul(ol ? ol[2] : null);
      actualiserPoints();
      for (const x of $$("[data-act='c3-os']")) x.setAttribute("aria-pressed", String(x.dataset.os === C3.seul));
    },
    "jeu-opt": (b) => repondreJeu(+b.dataset.k),
    paire: associer,
    "duo-fin": finJeu,
    indice: () => {
      const mot = JEU.m[JEU.i].ok;
      $("#mot-indice").textContent = mot[0] + " · " + mot.length + " lettres";
      $("#mot-rep").focus();
    },
    solution: () => corrigerMot(""),
    "jeu-suiv": () => { JEU.i++; JEU.rep = null; JEU.touche = null; if (V3) { V3.effacerMarques(); V3.selection(null); } dessinerJeu(); },
    "jeu-reprise": () => lancerJeu(JEU.j, melanger(JEU.erreurs)),
    "jeu-rejouer": () => lancerJeu(JEU.j),
    "qcm-ch": (b) => { const c = b.dataset.ch; if (QS.chs.has(c)) QS.chs.delete(c); else QS.chs.add(c); b.setAttribute("aria-pressed", String(QS.chs.has(c))); majChoixQcm(); },
    "qcm-go": () => lancerQcm(questionsChoisies()),
    "qcm-err": () => lancerQcm(erreursChoisies()),
    "qcm-opt": (b) => {
      const s = QS.serie;
      if (!s || s.fait) return;
      const k = +b.dataset.k, multi = s.qs[s.i].o.filter((x) => x.ok).length > 1;
      if (!multi) { s.sel = new Set([k]); corrigerQcm(); return; }
      if (s.sel.has(k)) s.sel.delete(k); else s.sel.add(k);
      b.classList.toggle("choisie", s.sel.has(k));
      b.setAttribute("aria-pressed", String(s.sel.has(k)));
      $("#v-qcm [data-act='qcm-valider']").disabled = !s.sel.size;
    },
    "qcm-valider": () => { if (QS.serie?.sel.size) corrigerQcm(); },
    "qcm-suiv": () => { const s = QS.serie; s.i++; s.sel = new Set(); s.fait = false; dessinerQcm(); },
    "qcm-stop": () => { QS.serie = null; vueQcm(); },
    "qcm-reprise": () => lancerQcm(QS.reprise),
    "qcm-retour": () => vueQcm(),
  };
  const CHG = {
    lexique: (el, e) => {
      if (e.type !== "change") return;
      localStorage.setItem("cranien-lexique", el.checked ? "1" : "0");
      const f = $(".cr-fiche");
      if (el.checked) lierLexique(f);
      else for (const b of $$(".lx", f)) b.replaceWith(b.textContent);
      fermerDef();
      toast(el.checked ? "Mode lexique : toucher un mot souligné" : "Mode lexique désactivé");
    },
    rappel: (el) => {
      localStorage.setItem("cranien-rappel", el.checked ? "1" : "0");
      const f = $(".cr-fiche");
      f.classList.toggle("rappel", el.checked);
      for (const x of $$(".cr-cle.vu", f)) x.classList.remove("vu");
    },
    repere: (el, e) => {
      if (e.type === "change" && el.value) location.hash = "3d/pt/" + el.value;
    },
    c3: (el, e) => {
      if (e.type !== "change") return;
      const k = el.dataset.k;
      C3[k] = el.checked;
      if (k === "details" && el.checked) {
        C3.pts = true;
        $("#v-3d [data-k='pts']").checked = true;
      }
      if (k === "pts" || k === "details") return actualiserPoints();
      if (!V3) return;
      if (k === "sut") V3.sutures(el.checked);
      else if (k === "axes") { V3.axes(el.checked ? AXES_LEG.map((a) => a[0]) : []); $("#c3-panneau").innerHTML = panneau3d(null, null); majAnimUI(); }
      else if (k === "face") V3.face(el.checked);
    },
    profondeur: el => { C3.profondeur = +el.value; V3?.profondeur(C3.profondeur); },
    "c3-phase": (el, e) => { if (e.type !== "input" || !V3) return; V3.phase(+el.value / 100); majAnimUI(); },
    lex: (el, e) => {
      if (e.type !== "input") return;
      const q = cleLexique(el.value);
      let n = 0;
      for (const d of $$("#cr-lex > div")) { const ok = !q || d.dataset.txt.includes(q); d.hidden = !ok; if (ok) n++; }
      $("#cr-lex-vide").hidden = n > 0;
    },
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || !b.closest("#vue") || b.disabled) return;
    const f = ACT[b.dataset.act];
    if (f) { e.preventDefault(); f(b, e); }
  });
  for (const ev of ["input", "change"]) document.addEventListener(ev, (e) => { const el = e.target.closest?.("[data-chg]"); if (el && CHG[el.dataset.chg]) CHG[el.dataset.chg](el, e); });
  document.addEventListener("keydown", (e) => {
    if (vueCourante === "3d" && e.key === "Escape") $("#v-3d .etendu [data-act='c3-grand']")?.click();
    if (vueCourante !== "tirage" || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.("input, textarea, select, dialog")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); juger(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); juger(0); }
    else if ((e.key === " " || e.key === "Enter") && (e.target === document.body || e.target.id === "tr-carte")) { e.preventDefault(); retourner(); }
  });
  addEventListener("hashchange", () => { route(); scrollTo(0, 0); });
  route();
})();
