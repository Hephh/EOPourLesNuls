/* Fiches d'un module, un bloc à la fois (présentation mise au point pour l'anatomie du SNC de P2 : « le scroll infini sur tel je trouve pas ça top »).
   Sommaire (#fiches) : reprise de la lecture, chapitres avec leur avancement, pages de révision.
   Lecture (#fiches/<chapitre>[/<bloc> | /fin]) : plan du chapitre, barre de progression par bloc, Précédent / Acquis / Suivant (barre collée en bas,
   flèches du clavier, balayage sur téléphone), bilan en fin de chapitre ; sur ordinateur, chapitres, blocs et maîtrise dans la barre latérale.
   Utilisé par l'hématologie, la physiologie du SN et l'anatomie du SNC de P1 ; les modules plus récents gardent leur propre copie dans app.js.

   const LEC = creerLecture({
     id, H, NOMS, COURTS, PAGES,           identifiant du module, données (H.fiches, H.cas, H.chiffres), noms des chapitres, pages de révision
     chsVus, vu, avancement, maitrise,     chapitres visibles, chapitre visible ?, avancement d'un chapitre, maîtrise du module en %
     acquis(id),                           bloc marqué comme acquis ?
     corps(b), page(k), lien(ch),          contenu d'un bloc, d'une page de révision, lien vers les annales ou les cas du chapitre
     apres(zone), montre(b),               après chaque affichage de la vue, à chaque bloc montré (widgets)
     actif(), adresse([...]), animOk })    vue des fiches affichée ?, adresse changée sans recharger la vue
   LEC.afficher(zone, arg), LEC.act(action, bouton), LEC.maj() après un bloc acquis, LEC.fermer() en quittant la vue. Styles : viscere/style.css. */
(function () {
"use strict";
const ICO = {
  d: '<path d="M9 6l6 6-6 6"/>', g: '<path d="M15 6l-6 6 6 6"/>', b: '<path d="M6 9l6 6 6-6"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  lire: '<path d="M3.5 5.5A1.5 1.5 0 0 1 5 4h6v15H5a1.5 1.5 0 0 0-1.5 1.5z"/><path d="M20.5 5.5A1.5 1.5 0 0 0 19 4h-6v15h6a1.5 1.5 0 0 1 1.5 1.5z"/>',
  annales: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  partiel: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  memos: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.1V16h5v-.1c0-.8.4-1.6 1.1-2.1A6 6 0 0 0 12 3z"/>',
  pieges: '<path d="M10.3 4.2L2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 10v4M12 17.5h.01"/>',
  corrections: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 10"/>',
  verifier: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .9-1 1.6v.3M12 17h.01"/>',
  chiffres: '<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
};
const ico = (k, cl) => `<svg class="ico${cl ? " " + cl : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pl = (n, mot, plur) => n + " " + (n > 1 ? plur || mot + "s" : mot);
const meter = (p) => `<div class="meter"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
const champ = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);

window.creerLecture = function (M) {
  const { H, NOMS, COURTS, PAGES } = M, CLE_LU = M.id + "-lu";
  let zone = null, L = null; // lecture en cours : { ch, i } (i = nombre de blocs : bilan du chapitre)
  const blocs = (ch) => H.fiches[ch].blocs;

  /* ---------- sommaire ---------- */
  function dernierLu() {
    try {
      const [ch, b] = (localStorage.getItem(CLE_LU) || "").split("/"), i = H.fiches[ch] && M.vu(ch) ? blocs(ch).findIndex((x) => x.id === b) : -1;
      return i >= 0 ? { ch, i, b: blocs(ch)[i] } : null;
    } catch (e) { return null; }
  }
  /** Nombre d'entrées d'une page de révision. */
  function nombre(page) {
    const bl = M.chsVus().flatMap(blocs), cas = H.cas.filter((c) => M.vu(c.ch));
    if (page === "annales") return pl(bl.filter((b) => (b.an || []).some((id) => H.cas.some((c) => c.id === id))).length, "bloc lié", "blocs liés");
    if (page === "partiel") return pl(bl.filter((b) => b.p).length, "bloc");
    if (page === "chiffres") return pl(H.chiffres.filter((c) => M.vu(c.ch)).length, "chiffre");
    const k = PAGES[page][1], n = bl.reduce((s, b) => s + (b.n || []).filter((x) => x[0] === k).length, 0)
      + (page === "memos" ? cas.reduce((s, c) => s + c.qs.filter((q) => q.m).length, 0) : page === "corrections" ? cas.reduce((s, c) => s + c.qs.filter((q) => q.e && /^(Correction|Corrigé)/.test(q.e)).length, 0) : 0);
    return ({ memos: pl(n, "mnémo"), pieges: pl(n, "piège"), corrections: pl(n, "correction"), verifier: pl(n, "point") })[page] || String(n);
  }
  function sommaire() {
    const chs = M.chsVus(), av = chs.map((ch) => M.avancement(ch)), tot = av.reduce((s, a) => s + a.nb, 0), acq = av.reduce((s, a) => s + a.blocs, 0), r = dernierLu();
    const reprise = r ? `<a class="reprise" href="#fiches/${r.ch}/${r.b.id}"><span class="rp-ic">${ico("lire")}</span><span class="rp-t"><small>Reprendre la lecture</small><b>${esc(r.b.t)}</b><span>${esc(COURTS[r.ch])} · bloc ${r.i + 1} sur ${blocs(r.ch).length}</span></span>${ico("d", "chev")}</a>` : "";
    return `<div class="fhead"><h2>Fiches</h2><p>${acq} / ${pl(tot, "bloc acquis", "blocs acquis")}</p></div>${meter(tot ? (100 * acq) / tot : 0)}${reprise}
    <h3 class="liste-t">Chapitres</h3>
    <ol class="som-l">${chs.map((ch, i) => { const a = av[i], fini = a.nb && a.blocs === a.nb; return `<li><a href="#fiches/${ch}"><span class="som-n${fini ? " fait" : ""}">${fini ? ico("ok") : i + 1}</span><span class="som-t"><b>${esc(NOMS[ch])}</b><small>${pl(a.nb, "bloc")}${a.blocs ? " · " + a.blocs + " acquis" : ""}</small><span class="som-m" aria-hidden="true"><i style="width:${Math.round((100 * a.blocs) / (a.nb || 1))}%"></i></span></span>${ico("d", "chev")}</a></li>`; }).join("")}</ol>
    <h3 class="liste-t">Pages de révision</h3>
    <ul class="som-l som-p">${Object.entries(PAGES).map(([k, [t]]) => `<li><a href="#fiches/${k}"><span class="som-ic">${ico(k)}</span><span class="som-t"><b>${t}</b><small>${nombre(k)}</small></span>${ico("d", "chev")}</a></li>`).join("")}</ul>`;
  }

  /* ---------- lecture d'un chapitre ---------- */
  function lecture(ch) {
    const f = H.fiches[ch], n = f.blocs.length;
    return `<div class="lect">
      <div class="lect-tete">
        <div class="lect-haut"><a class="lect-ret" href="#fiches">${ico("g")}<span>Sommaire</span></a>
          <details class="plan"><summary><span class="plan-pos"></span>${ico("b", "chev")}</summary><ol class="plan-l">${f.blocs.map((b, k) => `<li><button type="button" data-act="lect-aller" data-i="${k}"><span class="num-b">${k + 1}</span><span class="plan-t">${esc(b.t)}</span><span class="pf">${ico("ok")}</span></button></li>`).join("")}<li><button type="button" data-act="lect-aller" data-i="${n}"><span class="num-b num-fin">${ico("ok")}</span><span class="plan-t">Bilan du chapitre</span></button></li></ol></details></div>
        <h2>${esc(NOMS[ch])}</h2>
        <div class="lect-prog" role="group" aria-label="Blocs du chapitre">${f.blocs.map((b, k) => `<button type="button" data-act="lect-aller" data-i="${k}" aria-label="Bloc ${k + 1} : ${esc(b.t)}"><i></i></button>`).join("")}</div>
      </div>
      <p class="lect-intro">${esc(f.resume)}</p>
      <div class="lect-corps">${f.blocs.map((b, k) => `<article class="dbloc${b.p ? " partiel-b" : ""}" id="bl-${b.id}" hidden><h3 data-n="${k + 1}" tabindex="-1"><span>${esc(b.t)}${b.p ? ` <span class="partiel">Annoncé au partiel</span>` : ""}</span></h3>${M.corps(b)}</article>`).join("")}<section class="lect-fin" hidden></section></div>
      <p class="sr-only" aria-live="polite" data-annonce></p>
      <nav class="lect-nav" aria-label="Lecture du chapitre">
        <button class="btn lect-prec" type="button" data-act="lect-prec" aria-label="Bloc précédent" title="Bloc précédent (flèche gauche)" aria-keyshortcuts="ArrowLeft">${ico("g")}<span>Précédent</span></button>
        <button class="btn compris" type="button" data-act="bloc" data-b="" aria-pressed="false">${ico("ok")}<span class="lb-l">Marquer comme acquis</span><span class="lb-c">Acquis</span></button>
        <button class="btn btn-primary lect-suiv" type="button" data-act="lect-suiv" title="Bloc suivant (flèche droite)" aria-keyshortcuts="ArrowRight"><span>Suivant</span>${ico("d")}</button>
      </nav>
    </div>`;
  }
  /** Bilan du chapitre : blocs acquis, blocs à reprendre, vérification par QCM et annales. */
  function bilan(ch) {
    const l = blocs(ch), ok = l.filter((b) => M.acquis(b.id)).length, manq = l.map((b, k) => [b, k]).filter(([b]) => !M.acquis(b.id));
    return `<div class="fin-c"><span class="fin-ic${manq.length ? "" : " fait"}" aria-hidden="true">${ico(manq.length ? "lire" : "ok")}</span><h3 tabindex="-1">Bilan du chapitre</h3>
      <p class="fin-n"><b>${ok}</b> / ${pl(l.length, "bloc acquis", "blocs acquis")}</p>${meter((100 * ok) / l.length)}
      ${manq.length ? `<p class="fin-s">À reprendre</p><ul class="fin-l">${manq.map(([b, k]) => `<li><button type="button" data-act="lect-aller" data-i="${k}"><span class="num-b">${k + 1}</span><span>${esc(b.t)}</span>${ico("d", "chev")}</button></li>`).join("")}</ul>` : `<p class="fin-s">Tous les blocs du chapitre sont acquis.</p>`}
      <div class="fin-btns"><button class="btn btn-primary" type="button" data-act="verif-ch" data-ch="${ch}">10 questions sur ce chapitre</button>${M.lien(ch)}</div></div>`;
  }
  /** Affiche le bloc i (i = nombre de blocs : bilan). o.sens : animation, o.defiler : remonter au début du bloc. */
  function montrer(i, o) {
    if (!L) return;
    i = Math.max(0, Math.min(blocs(L.ch).length, i));
    if (i === L.i) return;
    L.i = i;
    maj(o);
    const b = blocs(L.ch)[i];
    if (b && M.montre) M.montre(b);
  }
  const aller = (i) => { if (L) montrer(i, { sens: i > L.i ? 1 : -1, defiler: true, annoncer: true }); };
  function maj(o) {
    if (!L) return;
    o = o || {};
    const h = zone, ch = L.ch, l = blocs(ch), n = l.length, i = L.i, b = l[i], q = (s) => h.querySelector(s);
    h.querySelectorAll(".lect-corps > .dbloc").forEach((a, k) => { a.hidden = k !== i; });
    const fin = q(".lect-fin");
    fin.hidden = i !== n;
    if (i === n) fin.innerHTML = bilan(ch);
    q(".lect-intro").hidden = i !== 0;
    q(".plan-pos").innerHTML = b ? `Bloc <b>${i + 1}</b> sur ${n}` : "Bilan du chapitre";
    h.querySelectorAll(".plan-l button").forEach((x) => { const k = +x.dataset.i; x.toggleAttribute("aria-current", k === i); if (k < n) x.classList.toggle("fait", M.acquis(l[k].id)); });
    h.querySelectorAll(".lect-prog button").forEach((x) => { const k = +x.dataset.i; x.classList.toggle("fait", M.acquis(l[k].id)); x.toggleAttribute("aria-current", k === i); });
    const prec = q(".lect-prec"), c = q(".lect-nav .compris"), s = q(".lect-suiv"), chs = M.chsVus(), suiv = chs[chs.indexOf(ch) + 1];
    prec.disabled = i === 0;
    c.hidden = !b;
    if (b) { const fait = M.acquis(b.id); c.dataset.b = b.id; c.setAttribute("aria-pressed", String(fait)); c.classList.toggle("fait", fait); c.querySelector(".lb-l").textContent = fait ? "Bloc acquis" : "Marquer comme acquis"; }
    s.dataset.act = b ? "lect-suiv" : "lect-ch-suiv";
    s.querySelector("span").textContent = b ? (i === n - 1 ? "Bilan" : "Suivant") : suiv ? "Chapitre suivant" : "Sommaire";
    s.dataset.v = b ? "" : suiv || "";
    q(".lect-nav").classList.toggle("au-bilan", !b);
    const hash = "#fiches/" + ch + "/" + (b ? b.id : "fin");
    if (location.hash !== hash) history.replaceState(null, "", hash);
    M.adresse([ch, b ? b.id : "fin"]);
    try { if (b) localStorage.setItem(CLE_LU, ch + "/" + b.id); } catch (e) {}
    lateral();
    const plan = q("details.plan");
    if (plan) plan.open = false;
    const cible = b ? h.querySelector("#bl-" + CSS.escape(b.id)) : fin;
    if (o.sens && M.animOk()) { cible.classList.remove("entre-g", "entre-d"); void cible.offsetWidth; cible.classList.add(o.sens > 0 ? "entre-d" : "entre-g"); }
    if (o.defiler) {
      const y = cible.getBoundingClientRect().top + scrollY - 72;
      if (scrollY > y || (i === 0 && scrollY > 0)) scrollTo({ top: i === 0 ? 0 : Math.max(0, y) });
    }
    if (o.annoncer) q("[data-annonce]").textContent = b ? `Bloc ${i + 1} sur ${n} : ${b.t}` : "Bilan du chapitre";
  }

  /* ---------- barre latérale (ordinateur) : chapitres, blocs du chapitre ouvert, maîtrise du module ---------- */
  function lateral() {
    const nav = document.querySelector(".mtabs"), lien = nav && nav.querySelector(':scope > a[data-v="fiches"]');
    if (!lien) return;
    let z = nav.querySelector(".mt-plan");
    if (!M.actif()) { if (z) z.remove(); return; }
    if (!z) { z = document.createElement("ol"); z.className = "mt-plan"; z.setAttribute("aria-label", "Chapitres des fiches"); lien.after(z); }
    z.innerHTML = M.chsVus().map((ch) => {
      const a = M.avancement(ch), cur = L && L.ch === ch;
      return `<li><a href="#fiches/${ch}"${cur ? ' aria-current="true"' : ""}><span class="mp-t">${esc(COURTS[ch])}</span><small>${a.blocs}/${a.nb}</small></a>${cur ? `<ol class="mp-b">${blocs(ch).map((b, k) => `<li><a href="#fiches/${ch}/${b.id}" data-i="${k}"${k === L.i ? ' aria-current="step"' : ""}${M.acquis(b.id) ? ' class="fait"' : ""}><span class="num-b">${k + 1}</span><span>${esc(b.t)}</span></a></li>`).join("")}</ol>` : ""}</li>`;
    }).join("");
  }
  function progression() {
    const nav = document.querySelector(".mtabs");
    if (!nav) return;
    let z = nav.querySelector(".mt-prog");
    if (!z) { z = document.createElement("div"); z.className = "mt-prog"; nav.append(z); }
    const p = M.maitrise();
    z.innerHTML = `<p><span>Maîtrise du module</span><b>${p} %</b></p>${meter(p)}`;
  }

  /* ---------- vue ---------- */
  function afficher(h, arg) {
    zone = h;
    L = null;
    const page = PAGES[arg[0]] ? arg[0] : null, ch = !page && H.fiches[arg[0]] && M.vu(arg[0]) ? arg[0] : null;
    if (page) h.innerHTML = `<div class="lect-tete"><div class="lect-haut"><a class="lect-ret" href="#fiches">${ico("g")}<span>Sommaire</span></a></div><h2>${PAGES[page][0]}</h2></div>${M.page(page)}`;
    else if (!ch) h.innerHTML = sommaire();
    else {
      L = { ch, i: arg[1] === "fin" ? blocs(ch).length : Math.max(0, blocs(ch).findIndex((b) => b.id === arg[1])) };
      h.innerHTML = lecture(ch);
    }
    if (page || ch) M.apres(h, ch);
    if (ch) { maj(); const b = blocs(ch)[L.i]; if (b && M.montre) M.montre(b); } else lateral();
    progression();
  }
  function act(a, b) {
    if (a === "lect-ch-suiv") location.hash = b.dataset.v ? "#fiches/" + b.dataset.v : "#fiches";
    else if (L) aller(a === "lect-prec" ? L.i - 1 : a === "lect-suiv" ? L.i + 1 : +b.dataset.i);
  }

  /* clavier : flèches gauche et droite ; Échap ferme le plan */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { const d = document.querySelector("details.plan[open]"); if (d) { d.open = false; d.querySelector("summary").focus(); } return; }
    if (!L || !M.actif() || (e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || champ()) return;
    const bulle = document.getElementById("defpop");
    if ((bulle && !bulle.hidden) || document.querySelector("dialog[open]")) return;
    e.preventDefault();
    aller(L.i + (e.key === "ArrowRight" ? 1 : -1));
  });
  /* balayage horizontal sur le texte d'un bloc (téléphone) : jamais depuis le bord de l'écran (retour du navigateur), ni sur un schéma à toucher,
     un champ ou une zone qui défile horizontalement */
  let balai = null;
  document.addEventListener("touchstart", (e) => {
    balai = null;
    if (!L || !M.actif() || e.touches.length !== 1) return;
    const t = e.touches[0], c = e.target.closest && e.target.closest(".lect-corps");
    if (!c || t.clientX < 24 || t.clientX > innerWidth - 24 || e.target.closest(".pl-svg, .wid, .compat, .etp, input, textarea, select")) return;
    for (let el = e.target; el && el !== c; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 2 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)) return;
    balai = { x: t.clientX, y: t.clientY, t: Date.now() };
  }, { passive: true });
  document.addEventListener("touchend", (e) => {
    const d = balai;
    balai = null;
    if (!d || !L || !M.actif()) return;
    const t = e.changedTouches[0], dx = t.clientX - d.x, dy = t.clientY - d.y;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.5 || Date.now() - d.t > 700 || String(getSelection() || "").length) return;
    aller(L.i + (dx < 0 ? 1 : -1));
  }, { passive: true });
  /* plan fermé par un toucher ailleurs ; blocs du même chapitre dans la barre latérale : sans recharger la vue */
  document.addEventListener("click", (e) => {
    document.querySelectorAll("details.plan[open]").forEach((d) => { if (!d.contains(e.target)) d.open = false; });
    const a = e.target.closest && e.target.closest(".mt-plan a[data-i]");
    if (a && L && M.actif() && a.getAttribute("href").split("/")[1] === L.ch) { e.preventDefault(); aller(+a.dataset.i); }
  });

  return { afficher, act, maj() { maj(); progression(); }, progression, fermer() { L = null; lateral(); } };
};
})();
