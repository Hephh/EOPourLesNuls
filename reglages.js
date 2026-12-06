/* =====================================================================
   Réglages de l'appareil (thème, texte, QCM, objectif…).
   Script CLASSIQUE (pas un module) à charger dans le <head> de chaque page,
   juste après <meta name="theme-color"> : il applique le thème avant
   l'affichage, sans flash. Accès : window.Reglages.lire() / .ecrire(cle, valeur).
   ===================================================================== */
/* Mode observation (Admin ▸ Comptes ou Membres ▸ « Observer ce compte ») : onglet ouvert avec ?observer=<uid>&nom=…, qui montre le site
   comme le voit ce compte. L'onglet travaille sur une copie en mémoire de localStorage (gardée dans sessionStorage, propre à l'onglet) :
   rien n'atteint le localStorage de l'admin ; compte.js charge la progression du compte observé et n'écrit rien dans Firestore. */
(function () {
  var obs = null, base = document.currentScript ? document.currentScript.src : location.href;
  try {
    var q = new URLSearchParams(location.search), uid = q.get("observer");
    if (uid && /^[A-Za-z0-9]{10,64}$/.test(uid)) {
      sessionStorage.setItem("observation", JSON.stringify({ uid: uid, nom: (q.get("nom") || "").slice(0, 40) }));
      sessionStorage.removeItem("observation-donnees");
      q.delete("observer"); q.delete("nom");
      history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash);
    }
    obs = JSON.parse(sessionStorage.getItem("observation") || "null");
  } catch (e) { obs = null; }
  if (!obs || !/^[A-Za-z0-9]{10,64}$/.test(obs.uid)) return;
  var vrai = window.localStorage, donnees = null, a = Object.prototype.hasOwnProperty;
  try { donnees = JSON.parse(sessionStorage.getItem("observation-donnees") || "null"); } catch (e) {}
  if (!donnees || typeof donnees !== "object") {
    donnees = {};
    // Réglages de l'appareil, session et état public : repris de l'appareil ; progression : chargée par compte.js
    try {
      for (var i = 0; i < vrai.length; i++) {
        var k = vrai.key(i);
        if (k === "reglages" || k === "session" || k === "maintenance" || k === "maintenance-ok" || k === "catalogue-complet"
          || k === "calendriers-noms" || k === "calendrier-vue" || k.indexOf("firebase:") === 0) donnees[k] = vrai.getItem(k);
      }
    } catch (e) {}
  }
  var sauver = function () { try { sessionStorage.setItem("observation-donnees", JSON.stringify(donnees)); } catch (e) {} };
  sauver();
  var m = {
    getItem: function (k) { k = String(k); return a.call(donnees, k) ? donnees[k] : null; },
    setItem: function (k, v) { donnees[String(k)] = String(v); sauver(); },
    removeItem: function (k) { delete donnees[String(k)]; sauver(); },
    clear: function () { donnees = {}; sauver(); },
    key: function (i) { var l = Object.keys(donnees); return i < l.length ? l[i] : null; }
  };
  var copie = new Proxy({}, {
    get: function (t, p) { if (p === "length") return Object.keys(donnees).length; if (a.call(m, p)) return m[p]; return typeof p === "string" && a.call(donnees, p) ? donnees[p] : undefined; },
    set: function (t, p, v) { m.setItem(p, v); return true; },
    deleteProperty: function (t, p) { m.removeItem(p); return true; },
    has: function (t, p) { return a.call(donnees, p) || a.call(m, p); },
    ownKeys: function () { return Object.keys(donnees); },
    getOwnPropertyDescriptor: function (t, p) { return a.call(donnees, p) ? { value: donnees[p], enumerable: true, configurable: true, writable: true } : undefined; }
  });
  try { Object.defineProperty(window, "localStorage", { configurable: true, get: function () { return copie; } }); }
  catch (e) { sessionStorage.removeItem("observation"); return; }
  document.documentElement.setAttribute("data-observation", "");
  window.OBSERVATION = { uid: obs.uid, nom: String(obs.nom || "") };
  var quitter = function () {
    try { sessionStorage.removeItem("observation"); sessionStorage.removeItem("observation-donnees"); } catch (e) {}
    window.close();
    setTimeout(function () { location.href = new URL("index.html", base).href; }, 150);
  };
  var bandeau = function () {
    if (!document.body || document.querySelector(".obs-bandeau")) return;
    var d = document.createElement("div"), ic = document.createElement("span"), t = document.createElement("span"), l = document.createElement("small"), n = document.createElement("b"), b = document.createElement("button");
    d.className = "obs-bandeau"; d.setAttribute("role", "status");
    ic.className = "obs-ic"; ic.setAttribute("aria-hidden", "true");
    ic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    t.className = "obs-txt"; l.textContent = "Observation · lecture seule";
    n.textContent = obs.nom || "Compte observé";
    t.append(l, n);
    b.type = "button"; b.textContent = "Quitter"; b.onclick = quitter;
    d.append(ic, t, b);
    document.body.append(d);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bandeau); else bandeau();
})();

/* Version bêta (Admin ▸ Organisation ▸ Version bêta) : canal de prévisualisation « beta » de Firebase Hosting, publié par GitHub Actions
   à chaque envoi sur une branche autre que main (adresse eopourlesnuls--beta-….web.app). Bandeau avec le dernier envoi (beta.json). */
(function () {
  if (!/--beta-/.test(location.hostname)) return;
  var base = document.currentScript ? document.currentScript.src : location.href;
  var publique = location.protocol + "//" + location.hostname.replace(/--beta-[a-z0-9]+/, "") + "/";
  document.documentElement.setAttribute("data-beta", "");
  var bandeau = function () {
    if (!document.body || document.querySelector(".beta-bandeau")) return;
    var d = document.createElement("div"), ic = document.createElement("span"), t = document.createElement("span"), l = document.createElement("small"), n = document.createElement("b"), b = document.createElement("button");
    d.className = "obs-bandeau beta-bandeau"; d.setAttribute("role", "status");
    ic.className = "obs-ic"; ic.setAttribute("aria-hidden", "true");
    ic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/></svg>';
    t.className = "obs-txt"; l.textContent = "Version bêta · données réelles"; n.textContent = "Branche de développement";
    t.append(l, n);
    b.type = "button"; b.textContent = "Quitter";
    b.onclick = function () { window.close(); setTimeout(function () { location.href = publique; }, 150); };
    d.append(ic, t, b);
    document.body.append(d);
    fetch(new URL("beta.json", base).href, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (x) {
      if (!x) return;
      n.textContent = String(x.titre || x.branche || n.textContent).slice(0, 120);
      d.title = [x.branche, x.commit].filter(Boolean).join(" · ");
    }).catch(function () {});
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bandeau); else bandeau();
})();

(function () {
  var DEFAUTS = {
    theme: "clair",           // clair | papier | menthe | auto (suit le téléphone) | sombre | oled (noir pur) | nuit
    texte: 100,               // taille du texte en %, de 85 à 140
    animations: true,
    correction: "immediate",  // immediate | fin (mode examen)
    chrono: 0,                // secondes par question (0 = sans chrono)
    melangerQuestions: true,
    melangerChoix: true,
    vibrations: true,
    objectif: 3,              // QCM terminés par jour
    fun: null                 // mode fun (série, objectif…) : null = pas encore demandé, true, false
  };
  var sombreSysteme = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function lire() {
    var r = {};
    try { r = JSON.parse(localStorage.getItem("reglages")) || {}; } catch (e) {}
    var res = {};
    for (var k in DEFAUTS) res[k] = Object.prototype.hasOwnProperty.call(r, k) ? r[k] : DEFAUTS[k];
    // ancienne valeur « normal / grand » → pourcentage
    if (res.texte === "grand") res.texte = 112; else if (typeof res.texte !== "number") res.texte = 100;
    res.texte = Math.min(140, Math.max(85, Math.round(res.texte)));
    return res;
  }

  function appliquer(r) {
    r = r || lire();
    var d = document.documentElement;
    var NUANCES = { papier: 1, menthe: 1, oled: 1, nuit: 1 };
    var sombre = r.theme === "sombre" || r.theme === "oled" || r.theme === "nuit" || (r.theme === "auto" && !!(sombreSysteme && sombreSysteme.matches));
    d.setAttribute("data-theme", sombre ? "dark" : "light");
    if (NUANCES[r.theme]) d.setAttribute("data-nuance", r.theme); else d.removeAttribute("data-nuance");
    d.style.setProperty("--texte", String(r.texte / 100));
    if (r.animations === false) d.setAttribute("data-anim", "off"); else d.removeAttribute("data-anim");
    if (r.fun === false) d.setAttribute("data-fun", "off"); else d.removeAttribute("data-fun");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", ({ papier: "#f4efe4", menthe: "#eef6f3", oled: "#000000", nuit: "#0e1726" })[r.theme] || (sombre ? "#16181d" : "#f6f7f9"));
  }

  function ecrire(cle, valeur) {
    var r = lire();
    if (cle === "texte") valeur = Math.min(140, Math.max(85, Math.round(Number(valeur) || 100)));
    r[cle] = valeur;
    try { localStorage.setItem("reglages", JSON.stringify(r)); } catch (e) {}
    appliquer(r);
    return r;
  }

  function reinitialiser() {
    try { localStorage.removeItem("reglages"); } catch (e) {}
    appliquer();
  }

  // En mode « auto », suivre le thème du téléphone s'il change pendant la visite.
  if (sombreSysteme) {
    var suivre = function () { if (lire().theme === "auto") appliquer(); };
    if (sombreSysteme.addEventListener) sombreSysteme.addEventListener("change", suivre);
    else if (sombreSysteme.addListener) sombreSysteme.addListener(suivre);
  }

  window.Reglages = { DEFAUTS: DEFAUTS, lire: lire, ecrire: ecrire, appliquer: appliquer, reinitialiser: reinitialiser };
  appliquer();

  // Site réservé aux membres connectés (vérifié par compte.js) : sans session connue sur cet appareil, la page reste
  // masquée jusqu'à la réponse du compte, puis s'affiche ou renvoie à l'écran de connexion. Page publique : <html data-public>.
  try {
    var racine = document.documentElement;
    // Maintenance en cours ou contenus à accès restreint (dernier état connu ici) : masquée aussi jusqu'à la vérification.
    var outil = location.pathname.indexOf("/outils/") >= 0;
    if (!racine.hasAttribute("data-public") && (localStorage.getItem("session") !== "1" || localStorage.getItem("maintenance")
      || (outil && localStorage.getItem("verrous") === "1"))) racine.setAttribute("data-acces", "attente");
  } catch (e) {}
})();
