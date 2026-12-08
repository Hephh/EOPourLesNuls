/* Écoute : moteur commun de l'onglet « Écoute » de l'hématologie, de la physiologie du SN et de l'anatomie du SNC (fiches, questions, chiffres et
   définitions lus à voix haute), mini-lecteur flottant et fenêtre Picture-in-Picture. Script classique chargé avant app.js.
   Une liste d'éléments (bloc de fiche, question, chiffre, terme), chacun fait de segments { t: texte, p: silence après (s),
   attente: temps pour chercher, r: réponse (affichée seulement quand elle est lue) }. Questions : énoncé, silence, puis réponse.
   Réglages de l'appareil : localStorage o.cle (`hematologie-ecoute`, `physio-sn-ecoute`) { mode, ch, vit, pause, voix, pos }.
   Rien n'est envoyé au compte.
   window.creerEcoute(o) → { vueEcoute }, avec o = {
     H (données du module : fiches, chiffres, lexique ; reçoit H.segmentsEcoute pour generer-audio.py),
     $, esc, pl, toast, doux, vu, chsVus, COURTS (outils de app.js), vue () (onglet affiché),
     cle (localStorage), audio (liste des fichiers ou undefined), dossier ("hematologie/audio/"), nom (« Hématologie »),
     mode ([clé, libellé] du 2e contenu, propre au module), liste (chs, pause, { dire, morceaux }) → éléments de ce contenu,
     dire (règles de lecture en plus, avant les communes), direTitres (titres des blocs et termes du lexique lus avec ces règles aussi),
     migrerVoix } ; notes lues avec les fiches : mnémos et pièges seulement */
window.creerEcoute = function (o) {
"use strict";
const { H, $, esc, pl, toast, doux, vu, chsVus, COURTS } = o;
const EC = { l: [], i: 0, j: 0, joue: false, jeton: 0, t: 0, fin: 0, verrou: null, cle: "" };
const ECFG = (() => { try { return Object.assign({ mode: "fiche", ch: "", vit: 1, pause: 5, voix: "", pos: {} }, JSON.parse(localStorage.getItem(o.cle) || "{}")); } catch (e) { return { mode: "fiche", ch: "", vit: 1, pause: 5, voix: "", pos: {} }; } })();
if (o.migrerVoix && !ECFG.v2) { ECFG.v2 = 1; ECFG.voix = ""; } // 04/12/2026 (hématologie) : voix du site par défaut, même si une voix de l'appareil avait été choisie
const ecSave = () => { try { localStorage.setItem(o.cle, JSON.stringify(ECFG)); } catch (e) {} };
const VOIX_OK = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
/* voix du site : fichiers MP3 générés à l'avance (Google Cloud Text-to-Speech, voix Chirp 3 HD Charon, outils/generer-audio.py), un par segment,
   nommés d'après le texte (cleAudio) ; liste o.audio (window.HEMATO_AUDIO…). Segment sans fichier ou illisible : voix de l'appareil. */
const cleAudio = (t) => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0") + t.length.toString(36); };
const AUDIO_OK = !!o.audio && typeof Audio !== "undefined";
const AUDIOS = new Set(AUDIO_OK ? o.audio : []);
const fichierAudio = (t) => (ECFG.voix === "" && AUDIOS.has(cleAudio(t)) ? o.dossier + cleAudio(t) + ".mp3" : "");
const MODES_EC = [["fiche", "Fiches"], o.mode, ["chif", "Chiffres"], ["def", "Définitions"]];
/* texte lisible par la synthèse : tableaux mis en phrases, symboles et unités en toutes lettres */
const DIRE = [...(o.dire || []), [/→|⇒|⟶/g, ", donne "], [/↑/g, " hausse de "], [/↓/g, " baisse de "], [/≥/g, " supérieur ou égal à "], [/≤/g, " inférieur ou égal à "],
  [/≈|~/g, " environ "], [/×/g, " fois "], [/\s\+\s/g, " plus "], [/\s=\s/g, " : "], [/µg\/L/g, " microgrammes par litre"], [/mmol\/L/g, " millimoles par litre"],
  [/mOsm\/L/g, " milliosmoles par litre"], [/\bg\/L/g, " grammes par litre"], [/\bG\/L/g, " giga par litre"], [/\bT\/L/g, " téra par litre"], [/\bmg\/L/g, " milligrammes par litre"],
  [/\bfL\b/g, " femtolitres"], [/\bpg\b/g, " picogrammes"], [/mmHg/g, " millimètres de mercure"], [/\/mm3|\/mm³/g, " par millimètre cube"], [/\bvs\b/g, "contre"], [/\s*·\s*/g, ", "]];
function dire(html) {
  const d = document.createElement("div");
  d.innerHTML = String(html || "");
  d.querySelectorAll("table").forEach((tb) => {
    const tetes = [...tb.querySelectorAll("thead th")].map((x) => x.textContent.trim());
    const ph = [...tb.querySelectorAll("tbody tr")].map((tr) => {
      const c = [...tr.children].map((x) => x.textContent.trim());
      return (c[0] ? c[0] + " : " : "") + c.slice(1).map((v, k) => (tetes[k + 1] ? tetes[k + 1] + ", " : "") + v).join(" ; ") + ".";
    });
    const p = document.createElement("p"); p.textContent = ph.join(" "); tb.closest(".tdefil") ? tb.closest(".tdefil").replaceWith(p) : tb.replaceWith(p);
  });
  d.querySelectorAll("li, p, summary, h3, h4, dt, dd, br").forEach((x) => x.append(". "));
  let t = d.textContent.replace(/\s+/g, " ");
  for (const [a, b] of DIRE) t = t.replace(a, b);
  return t.replace(/\s*([.;:,])(\s*[.;:,])+/g, "$1").replace(/\s+([.,])/g, "$1").replace(/\s+/g, " ").trim();
}
/* morceaux de 220 caractères au plus (au-delà, certains navigateurs coupent la lecture) */
function morceaux(t) {
  const out = []; let cur = "";
  for (const ph of t.match(/[^.!?;]+[.!?;]*\s*/g) || [t]) {
    if ((cur + ph).length > 220 && cur) { out.push(cur.trim()); cur = ""; }
    if (ph.length > 220) { for (const m of ph.match(/.{1,200}(\s|$)/g)) out.push(m.trim()); } else cur += ph;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}
const titreEc = (t) => (o.direTitres ? dire(t) : t);
/* notes lues avec les fiches : mnémos et pièges seulement (« À vérifier » et « Corrigé » parlent des sources, pas du cours) */
const NOTE_EC = { memo: "Moyen mnémotechnique", piege: "Piège" };
function listeEcoute() {
  const chs = ECFG.ch && vu(ECFG.ch) ? [ECFG.ch] : chsVus(), l = [], P = ECFG.pause;
  if (ECFG.mode === "fiche") for (const ch of chs) for (const b of (H.fiches[ch] || { blocs: [] }).blocs) {
    const s = [{ t: titreEc(b.t) + "." , p: 0.5 }, ...morceaux(dire(b.h)).map((t) => ({ t, p: 0.25 }))];
    for (const [k, n] of b.n || []) if (NOTE_EC[k]) s.push(...morceaux(NOTE_EC[k] + " : " + dire(n)).map((t) => ({ t, p: 0.3 })));
    l.push({ titre: b.t, sous: COURTS[ch], s });
  }
  else if (ECFG.mode === o.mode[0]) l.push(...o.liste(chs, P, { dire, morceaux }));
  else if (ECFG.mode === "chif") for (const c of H.chiffres.filter((x) => chs.includes(x.ch)))
    l.push({ titre: dire(c.q), sous: COURTS[c.ch], s: [{ t: dire(c.q) + ".", p: P, attente: true }, { t: dire(c.r) + "." + (c.m ? " " + dire(c.m) : ""), p: 0.6, r: true }] });
  else for (const x of H.lexique.filter((t) => chs.includes(t.ch)))
    l.push({ titre: x.t, sous: COURTS[x.ch], s: [{ t: titreEc(x.t) + ".", p: P, attente: true }, ...morceaux(dire(x.d) + (x.m ? " Moyen mnémotechnique : " + dire(x.m) : "")).map((t) => ({ t, p: 0.3, r: true }))] });
  return l;
}
const dureeEc = (l) => Math.round(l.reduce((a, it) => a + it.s.reduce((b, s) => b + s.t.length / (14 * ECFG.vit) + s.p, 0), 0) / 60);
function voixFr() {
  if (!VOIX_OK) return [];
  const v = speechSynthesis.getVoices().filter((x) => /^fr/i.test(x.lang));
  const note = (x) => (/natural|premium|enhanced|neural|google|amélie|thomas|audrey|aurélie|denise|henri/i.test(x.name) ? 0 : 1) + (/fr[-_]FR/i.test(x.lang) ? 0 : 0.5);
  return v.sort((a, b) => note(a) - note(b));
}
/* tous les textes à lire, tous chapitres et contenus confondus (outil de génération des fichiers audio) */
H.segmentsEcoute = () => {
  const avant = { mode: ECFG.mode, ch: ECFG.ch }, out = new Set();
  for (const [m] of MODES_EC) { ECFG.mode = m; ECFG.ch = ""; for (const it of listeEcoute()) for (const sg of it.s) out.add(sg.t); }
  Object.assign(ECFG, avant);
  return [...out].map((t) => [cleAudio(t), t]);
};
function majListeEc() {
  const cle = ECFG.mode + "|" + ECFG.ch + "|" + ECFG.pause + "|" + chsVus().join(",");
  if (cle === EC.cle && EC.l.length) return;
  arreterEc();
  EC.cle = cle; EC.l = listeEcoute(); EC.j = 0;
  const pos = ECFG.pos[ECFG.mode + "|" + ECFG.ch] | 0;
  EC.i = pos < EC.l.length ? pos : 0;
}
function vueEcoute() {
  const h = $("v-ecoute");
  majListeEc();
  const n = EC.l.length, vx = voixFr();
  h.innerHTML = `<div class="fhead"><h2>Écoute</h2><p>${n ? pl(n, "élément") + " · environ " + Math.max(1, dureeEc(EC.l)) + " min" : ""}</p></div>
    <div class="modes"><div class="seg" role="group" aria-label="Contenu">${MODES_EC.map(([k, t]) => `<button type="button" data-ec="mode" data-v="${k}" aria-pressed="${ECFG.mode === k}">${t}</button>`).join("")}</div></div>
    <div class="lchips" role="group" aria-label="Chapitre"><button type="button" data-ec="ch" data-v="" aria-pressed="${!ECFG.ch}">Tous</button>${chsVus().map((c) => `<button type="button" data-ec="ch" data-v="${c}" aria-pressed="${ECFG.ch === c}">${esc(COURTS[c])}</button>`).join("")}</div>
    ${!VOIX_OK && !AUDIO_OK ? `<p class="tip">Lecture vocale indisponible sur cet appareil : lecture à l'écran, élément par élément.</p>` : ""}
    ${n ? `<div class="ec-lect" id="ec-lect"></div>
    <div class="ec-regl">
      <div><span class="ec-lab">Vitesse</span><div class="seg" role="group" aria-label="Vitesse">${[0.8, 1, 1.2, 1.5].map((v) => `<button type="button" data-ec="vit" data-v="${v}" aria-pressed="${ECFG.vit === v}">×${String(v).replace(".", ",")}</button>`).join("")}</div></div>
      ${ECFG.mode !== "fiche" ? `<div><span class="ec-lab">Temps pour répondre</span><div class="seg" role="group" aria-label="Temps pour répondre">${[3, 5, 8].map((v) => `<button type="button" data-ec="pause" data-v="${v}" aria-pressed="${ECFG.pause === v}">${v} s</button>`).join("")}</div></div>` : ""}
      ${(AUDIO_OK ? 1 : 0) + vx.length > 1 ? `<label class="ec-voix"><span class="ec-lab">Voix</span><select data-ec="voix">${AUDIO_OK ? `<option value=""${ECFG.voix === "" ? " selected" : ""}>Voix du site</option>` : ""}${vx.map((v) => `<option value="${esc(v.name)}"${v.name === ECFG.voix ? " selected" : ""}>${esc(v.name.replace(/^(Microsoft|Google)\s*/, ""))} (appareil)</option>`).join("")}</select></label>` : ""}
    </div>
    <details class="ec-liste"><summary>Liste des éléments</summary><ol>${EC.l.map((it, k) => `<li><button type="button" data-ec="aller" data-v="${k}"${k === EC.i ? ' aria-current="true"' : ""}><span>${esc(it.titre)}</span><small>${esc(it.sous)}</small></button></li>`).join("")}</ol></details>` : `<p class="vide-d">Rien à écouter dans cette sélection.</p>`}`;
  if (n) lecteurEc();
}
const ICO_EC = {
  lire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
  prec: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 5v14M18 6l-8 6 8 6z"/></svg>',
  suiv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 5v14M6 6l8 6-8 6z"/></svg>',
  pip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><rect x="12" y="11.5" width="7" height="5.5" rx="1" fill="currentColor"/></svg>',
  ouvrir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h5v5M20 4l-7 7M9 20H4v-5M4 20l7-7"/></svg>',
  fermer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  rep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/></svg>'
};
/* zone du lecteur : seule partie redessinée pendant la lecture */
function lecteurEc() {
  majMini();
  const z = $("ec-lect");
  if (!z) return;
  const it = EC.l[EC.i], seg = it.s[EC.j] || it.s[0], n = EC.l.length;
  const qi = it.s.findIndex((s) => s.attente), q = it.s[qi];
  const attente = EC.fin > Date.now() && EC.j === qi;
  const rep = it.s.filter((s, k) => k > qi && k <= EC.j).map((s) => s.t).join(" ");
  const corps = q ? `<p class="ec-q">${esc(q.t)}</p>${EC.j > qi ? `<p class="ec-r">${esc(rep)}</p>` : `<button type="button" class="ec-r cache ec-voir" data-ec="voir">${attente ? "Réponse dans " + Math.ceil((EC.fin - Date.now()) / 1000) + " s" : "Réponse après le temps de recherche"}<b>Voir la réponse</b></button>`}`
    : `<p class="ec-t">${esc(seg.t)}</p>`;
  z.innerHTML = `<p class="ec-sous">${esc(it.sous)} · ${EC.i + 1}/${n}</p><h3 class="ec-titre">${esc(it.titre)}</h3>
    <div class="ec-corps" aria-live="polite">${corps}</div>
    <div class="meter"><i style="width:${(100 * (EC.i + (EC.j + 1) / it.s.length) / n).toFixed(1)}%"></i></div>
    <div class="ec-cmd"><button type="button" class="ec-b" data-ec="prec" aria-label="Élément précédent"${EC.i ? "" : " disabled"}>${ICO_EC.prec}</button>
      <button type="button" class="ec-b" data-ec="rep" aria-label="Répéter l'élément">${ICO_EC.rep}</button>
      <button type="button" class="ec-b ec-jouer" data-ec="jouer" aria-label="${EC.joue ? "Pause" : "Lecture"}">${EC.joue ? ICO_EC.pause : ICO_EC.lire}</button>
      <button type="button" class="ec-b" data-ec="suiv" aria-label="Élément suivant"${EC.i + 1 < n ? "" : " disabled"}>${ICO_EC.suiv}</button>
      ${VOIX_OK || AUDIO_OK ? "" : `<button type="button" class="ec-b" data-ec="pas" aria-label="Segment suivant">${ICO_EC.suiv}</button>`}</div>`;
  document.querySelectorAll("#v-ecoute .ec-liste [data-ec=aller]").forEach((b) => { if (+b.dataset.v === EC.i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
  if ("mediaSession" in navigator) try {
    navigator.mediaSession.metadata = new MediaMetadata({ title: it.titre, artist: o.nom + " · " + it.sous, album: "Écoute" });
    navigator.mediaSession.playbackState = EC.joue ? "playing" : "paused";
  } catch (e) {}
}
function arreterEc(garder) {
  EC.jeton++; clearTimeout(EC.t); clearInterval(EC.tic); EC.fin = 0;
  if (VOIX_OK) try { speechSynthesis.cancel(); } catch (e) {}
  if (EC.audio) try { EC.audio.onended = EC.audio.onerror = null; EC.audio.pause(); } catch (e) {}
  if (!garder) { EC.joue = false; libererVerrou(); }
}
async function verrouEcran() { try { if ("wakeLock" in navigator && !EC.verrou) { EC.verrou = await navigator.wakeLock.request("screen"); EC.verrou.addEventListener("release", () => { EC.verrou = null; }); } } catch (e) {} }
function libererVerrou() { try { if (EC.verrou) EC.verrou.release(); } catch (e) {} EC.verrou = null; }
function jouerEc() {
  if ((!VOIX_OK && !AUDIO_OK) || !EC.l.length) return;
  if (AUDIO_OK && !EC.audio) EC.audio = new Audio(); // créé pendant l'appui : iOS autorise ensuite les lectures enchaînées
  EC.joue = true; EC.actif = true; verrouEcran(); dire1();
}
/* lit le segment courant, puis attend son silence, puis passe au suivant */
function dire1() {
  arreterEc(true);
  const jeton = EC.jeton, it = EC.l[EC.i], seg = it && it.s[EC.j];
  if (!seg) { EC.joue = false; libererVerrou(); lecteurEc(); return; }
  ECFG.pos[ECFG.mode + "|" + ECFG.ch] = EC.i; ecSave();
  lecteurEc();
  let fini = false;
  const apres = () => {
    if (fini || jeton !== EC.jeton) return; fini = true;
    const p = seg.p * 1000 / (seg.attente ? 1 : ECFG.vit);
    if (seg.attente) { EC.fin = Date.now() + p; EC.tic = setInterval(() => { if (jeton === EC.jeton) lecteurEc(); }, 250); lecteurEc(); }
    EC.t = setTimeout(() => { if (jeton !== EC.jeton) return; clearInterval(EC.tic); EC.fin = 0; avancerEc(); }, p);
  };
  const f = fichierAudio(seg.t);
  if (f && EC.audio) {
    const a = EC.audio, repli = () => { if (jeton !== EC.jeton) return; a.onended = a.onerror = null; parlerEc(seg, apres); };
    a.onended = apres; a.onerror = repli;
    a.src = f; a.playbackRate = ECFG.vit; a.preservesPitch = true;
    const pr = a.play(); if (pr && pr.catch) pr.catch((e) => { if (e && e.name === "NotAllowedError") { arreterEc(); lecteurEc(); } else repli(); });
    return;
  }
  if (!VOIX_OK) { apres(); return; }
  parlerEc(seg, apres);
}
function parlerEc(seg, apres) {
  const u = new SpeechSynthesisUtterance(seg.t);
  u.lang = "fr-FR"; u.rate = ECFG.vit;
  const v = voixFr(), choix = v.find((x) => x.name === ECFG.voix) || v[0];
  if (choix) u.voice = choix;
  u.onend = apres;
  u.onerror = (e) => { if (e.error !== "interrupted" && e.error !== "canceled") apres(); };
  speechSynthesis.speak(u);
}
function avancerEc() {
  const it = EC.l[EC.i];
  if (EC.j + 1 < it.s.length) EC.j++;
  else if (EC.i + 1 < EC.l.length) { EC.i++; EC.j = 0; }
  else { EC.joue = false; libererVerrou(); EC.j = it.s.length - 1; ECFG.pos[ECFG.mode + "|" + ECFG.ch] = 0; ecSave(); lecteurEc(); toast("Écoute terminée"); return; }
  if (EC.joue) dire1(); else lecteurEc();
}
function allerEc(i) {
  EC.i = Math.max(0, Math.min(EC.l.length - 1, i)); EC.j = 0;
  ECFG.pos[ECFG.mode + "|" + ECFG.ch] = EC.i; ecSave();
  if (EC.joue) dire1(); else lecteurEc();
}
if ("mediaSession" in navigator) try {
  navigator.mediaSession.setActionHandler("play", () => { if (EC.l.length) { jouerEc(); } });
  navigator.mediaSession.setActionHandler("pause", () => { arreterEc(); lecteurEc(); });
  navigator.mediaSession.setActionHandler("nexttrack", () => allerEc(EC.i + 1));
  navigator.mediaSession.setActionHandler("previoustrack", () => allerEc(EC.i - 1));
} catch (e) {}
if (VOIX_OK) speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", () => { if (o.vue() === "ecoute" && !EC.joue) vueEcoute(); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && EC.joue) verrouEcran(); });

/* ---------- mini-lecteur : l'écoute continue pendant les autres onglets (Cas, QCM…) ----------
   Bandeau flottant au-dessus de la barre du bas (en bas à droite sur ordinateur), et sur les navigateurs qui le permettent
   (Chrome, Edge sur ordinateur : Document Picture-in-Picture) une fenêtre flottante au-dessus des autres applications. */
const PIP_OK = "documentPictureInPicture" in window;
let PIP = null, miniFerme = false;
function miniHtml(fenetre) {
  const it = EC.l[EC.i]; if (!it) return "";
  const seg = it.s[EC.j] || it.s[0], qi = it.s.findIndex((x) => x.attente), q = it.s[qi];
  const attente = EC.fin > Date.now() && EC.j === qi;
  const txt = q ? (EC.j > qi ? it.s.filter((x, k) => k > qi && k <= EC.j).map((x) => x.t).join(" ") : q.t) : seg.t;
  const pct = (100 * (EC.i + (EC.j + 1) / it.s.length) / EC.l.length).toFixed(1);
  return `<div class="ecm${fenetre ? " ecm-f" : ""}${EC.joue ? " joue" : ""}"><i class="ecm-prog" style="width:${pct}%"></i>
    <div class="ecm-txt"><small>${esc(it.sous)} · ${EC.i + 1}/${EC.l.length}${attente ? ` · réponse dans ${Math.ceil((EC.fin - Date.now()) / 1000)} s` : q && EC.j > qi ? " · réponse" : ""}</small><b>${esc(it.titre)}</b><span>${esc(txt)}</span></div>
    <div class="ecm-cmd"><button type="button" class="ecm-b" data-ecm="prec" aria-label="Élément précédent"${EC.i ? "" : " disabled"}>${ICO_EC.prec}</button>
      <button type="button" class="ecm-b ecm-jouer" data-ecm="jouer" aria-label="${EC.joue ? "Pause" : "Lecture"}">${EC.joue ? ICO_EC.pause : ICO_EC.lire}</button>
      <button type="button" class="ecm-b" data-ecm="suiv" aria-label="Élément suivant"${EC.i + 1 < EC.l.length ? "" : " disabled"}>${ICO_EC.suiv}</button>
      ${fenetre ? "" : `${PIP_OK ? `<button type="button" class="ecm-b ecm-p" data-ecm="pip" aria-label="Fenêtre flottante" title="Fenêtre flottante">${ICO_EC.pip}</button>` : ""}
      <button type="button" class="ecm-b ecm-p" data-ecm="ouvrir" aria-label="Ouvrir l'écoute" title="Ouvrir l'écoute">${ICO_EC.ouvrir}</button>
      <button type="button" class="ecm-b ecm-p" data-ecm="fermer" aria-label="Arrêter et fermer" title="Arrêter et fermer">${ICO_EC.fermer}</button>`}</div></div>`;
}
function majMini() {
  let z = $("ec-mini");
  const voir = EC.l.length && EC.actif && !miniFerme && o.vue() !== "ecoute" && !PIP;
  if (!voir) { if (z) z.hidden = true; document.body.classList.remove("ec-mini-on"); }
  else {
    if (!z) { z = document.createElement("div"); z.id = "ec-mini"; z.setAttribute("role", "region"); z.setAttribute("aria-label", "Écoute en cours"); document.body.append(z); }
    z.hidden = false; z.innerHTML = miniHtml(false); document.body.classList.add("ec-mini-on");
  }
  if (PIP) { const r = PIP.document.getElementById("ec-pip"); if (r) r.innerHTML = EC.l.length ? miniHtml(true) : ""; }
}
async function ouvrirPip() {
  if (!PIP_OK || PIP) return;
  try {
    PIP = await documentPictureInPicture.requestWindow({ width: 380, height: 210 });
    const d = PIP.document;
    for (const l of document.querySelectorAll('link[rel="stylesheet"]')) { const c = d.createElement("link"); c.rel = "stylesheet"; c.href = l.href; d.head.append(c); }
    d.documentElement.setAttribute("data-theme", document.documentElement.getAttribute("data-theme") || "light");
    if (document.documentElement.dataset.nuance) d.documentElement.dataset.nuance = document.documentElement.dataset.nuance;
    d.title = "Écoute · " + o.nom;
    d.body.className = "ecm-corps"; d.body.innerHTML = '<div id="ec-pip"></div>';
    d.addEventListener("click", clicMini);
    PIP.addEventListener("pagehide", () => { PIP = null; majMini(); });
    majMini();
  } catch (e) { PIP = null; toast("Fenêtre flottante indisponible"); }
}
function clicMini(e) {
  const b = e.target.closest("[data-ecm]"); if (!b) return;
  const a = b.dataset.ecm;
  if (a === "jouer") { if (EC.joue) { arreterEc(); lecteurEc(); } else jouerEc(); }
  else if (a === "prec") allerEc(EC.i - 1);
  else if (a === "suiv") allerEc(EC.i + 1);
  else if (a === "pip") ouvrirPip();
  else if (a === "ouvrir") location.hash = "#ecoute";
  else if (a === "fermer") { arreterEc(); EC.actif = false; lecteurEc(); }
}
document.addEventListener("click", clicMini);
addEventListener("hashchange", () => { miniFerme = false; majMini(); });
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-ec]");
  if (!b || b.tagName === "SELECT") return;
  const a = b.dataset.ec, v = b.dataset.v;
  if (a === "mode" || a === "ch") { ECFG[a] = v; ecSave(); vueEcoute(); }
  else if (a === "vit" || a === "pause") { ECFG[a] = +v; ecSave(); const joue = EC.joue; if (a === "pause") { EC.cle = ""; vueEcoute(); } else { document.querySelectorAll('#v-ecoute [data-ec=vit]').forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === v)); if (joue) dire1(); } }
  else if (a === "jouer") { if (EC.joue) { arreterEc(); lecteurEc(); } else jouerEc(); }
  else if (a === "prec") allerEc(EC.i - 1);
  else if (a === "suiv") allerEc(EC.i + 1);
  else if (a === "rep") allerEc(EC.i);
  else if (a === "aller") { allerEc(+v); $("ec-lect").scrollIntoView({ block: "nearest", behavior: doux() }); }
  else if (a === "pas") avancerEc();
  else if (a === "voir") {
    /* réponse tout de suite : le temps de recherche est sauté ; à l'arrêt, toute la réponse s'affiche sans être lue */
    const it = EC.l[EC.i], qi = it ? it.s.findIndex((x) => x.attente) : -1;
    if (qi < 0) return;
    if (EC.joue) { EC.j = qi; arreterEc(true); avancerEc(); } else { EC.j = it.s.length - 1; lecteurEc(); }
  }
});
document.addEventListener("change", (e) => { if (e.target.dataset && e.target.dataset.ec === "voix") { ECFG.voix = e.target.value; ecSave(); if (EC.joue) dire1(); } });
return { vueEcoute };
};
