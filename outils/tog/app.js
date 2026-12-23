/* =====================================================================
   T.O.G. (P1 et P2) — techniques de palpation, mobilisation et TOG.
   Page unique outils/tog.html : ?ch=<chapitre> pour un chapitre (Épaule, Coude…), sinon tous les chapitres, à cocher.
   Onglets : #techniques (fiches, vidéos, antisèche), #apprendre (séance guidée), #tirage (comme à l'examen).
   Contenu : tog/techniques.js et techniques-p1.js (window.TOG_BASE), corrigé ou complété par l'admin depuis cette page
   (site/techniques, via window.Compte). Vidéos : celle de l'école (tog/videos-padlet.js, window.TOG_PADLET : lecteur de
   Padlet intégré pour les Premium, lien externe pour tous) et animation 3D ou 2D (tog/anim3d.js,
   tog/anim.js) ; en plus, vidéos envoyées par l'admin (compressées ici, stockées par compte.js) ou liens (YouTube, Drive).
   Méthodes : rappel actif (le nom s'affiche, on récite, puis grille de 4 éléments), répétition espacée par technique
   (1, 2, 4, 8, 16, 32 jours), exercices ciblés sur ce qui manque, répétition mentale guidée, pratique du geste,
   chapitres mélangés, tirage au sort chronométré comme à l'examen ; séances Veille et Matin.
   Progression : localStorage « tog », synchronisée avec le compte (Compte.enregistrerModule) ;
   S.k[id] = { b boîte 0 à 6, d jour à revoir, n passages, ok réussites, v dernière fois (ms), e éléments retrouvés }.
   ===================================================================== */
(function () {
'use strict';

/* ---------- outils ---------- */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const shuf = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const jour = (n) => { const d = new Date(); d.setDate(d.getDate() + (n || 0)); return d.toLocaleDateString('sv-SE'); };
const dateFr = (j) => { const [y, m, d] = String(j).split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); };
const objet = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const idOk = (x) => typeof x === 'string' && /^[a-z0-9-]{1,40}$/.test(x);
const lienOk = (x) => typeof x === 'string' && /^https:\/\/[^\s"'<>]{4,500}$/.test(x);
const slug = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'x';
const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const pluriel = (n, mot) => n + ' ' + mot + (n > 1 ? 's' : '');
const moment = () => { const h = new Date().getHours(); return h >= 17 || h < 4 ? 'veille' : h < 12 ? 'matin' : null; };
let toastT = 0;
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }
function vibrer(ok) { try { const r = window.Reglages ? window.Reglages.lire() : {}; if (r.vibrations !== false && navigator.vibrate) navigator.vibrate(ok ? 12 : [30, 40, 30]); } catch (e) {} }
const C = () => window.Compte || null;
const msg = (e, defaut) => { try { return (C() && C().messageErreur(e)) || defaut; } catch (x) { return defaut; } };
const voixDispo = () => 'speechSynthesis' in window;
function parler(texte, fin) {
  if (!voixDispo()) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texte); u.lang = 'fr-FR'; u.rate = 0.98;
    const v = speechSynthesis.getVoices().find((x) => /^fr/i.test(x.lang)); if (v) u.voice = v;
    if (fin) u.onend = fin;
    speechSynthesis.speak(u);
  } catch (e) {}
}
function taire() { try { if (voixDispo()) speechSynthesis.cancel(); } catch (e) {} }

const ico = (d, w) => '<svg viewBox="0 0 24 24" width="' + (w || 18) + '" height="' + (w || 18) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const ICO = {
  chevron: ico('<path d="m6 9 6 6 6-6"/>'),
  chrono: ico('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>', 16),
  video: ico('<rect x="3" y="5" width="13" height="14" rx="2.5"/><path d="m16 10 5-3v10l-5-3z"/>'),
  ext: ico('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  crayon: ico('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
  plus: ico('<path d="M12 5v14M5 12h14"/>'),
  poubelle: ico('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  audio: ico('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
  agenda: ico('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>'),
  de: ico('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'),
  oeil: ico('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  lien: ico('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  envoi: ico('<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>'),
  ampoule: ico('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.8.6 1.5 1.6 1.5 2.6V17h4v-.5c0-1 .7-2 1.5-2.6A6 6 0 0 0 12 3z"/>')
};
/* pictogrammes d'installation du patient (dessins simplifiés) */
const PICTO = {
  dd: '<rect x="6" y="34" width="84" height="5" rx="2" class="pt"/><circle cx="17" cy="27" r="6"/><path d="M13 22.5q4-3 8 0" class="pv"/><rect x="24" y="24" width="56" height="10" rx="5"/>',
  pv: '<rect x="6" y="34" width="74" height="5" rx="2" class="pt"/><circle cx="17" cy="27" r="6"/><path d="M13 31.5q4 3 8 0" class="pv"/><rect x="24" y="24" width="56" height="10" rx="5"/><path d="M80 29q8 1 9 9" class="pv"/>',
  dl: '<rect x="6" y="34" width="84" height="5" rx="2" class="pt"/><circle cx="16" cy="24" r="6"/><rect x="22" y="22" width="34" height="12" rx="6"/><path d="M56 30q12-14 22-4l6 8" class="pv"/>',
  assis: '<rect x="6" y="30" width="58" height="5" rx="2" class="pt"/><circle cx="58" cy="7" r="5.5"/><rect x="53" y="13" width="10" height="17" rx="4"/><rect x="42" y="24" width="18" height="7" rx="3.5"/><path d="M44 31v13" class="pv"/><circle cx="80" cy="9" r="5" class="pr"/><path d="M80 14v16m0 0-4 13m4-13 4 13M74 20h12" class="pv pr"/>',
  chaise: '<rect x="30" y="22" width="36" height="4" rx="2" class="pt"/><circle cx="13" cy="9" r="5.5"/><rect x="8" y="15" width="10" height="16" rx="4"/><path d="M18 21q10-2 13-1M30 20l2-12" class="pv"/><circle cx="83" cy="9" r="5" class="pr"/><rect x="78" y="15" width="10" height="16" rx="4" class="pr"/><path d="M78 21q-10-2-13-1M66 20l-2-12" class="pv pr"/><path d="M6 44h20M76 44h20" class="pv"/>'
};
const picto = (pos) => '<svg viewBox="0 0 96 48" class="picto-svg" aria-hidden="true">' + (PICTO[pos] || PICTO.dd) + '</svg>';

/* ---------- contenu : base + corrections et ajouts de l'admin ---------- */
const BASE = window.TOG_BASE || { chapitres: [], techniques: [] };
const BASE_IDS = new Set(BASE.techniques.map((t) => t.id));
const BASE_CH = new Set(BASE.chapitres.map((c) => c.id));
const PADLET = lienOk(BASE.padlet) ? BASE.padlet : '';
/* vidéos de l'école (Padlet de la promo, section TOG) : on affiche le lecteur de Padlet, sans recopier les fichiers */
const PAD = Object.assign({ lecteur: '', compte: '', tableaux: {}, posts: {} }, window.TOG_PADLET || {});
const SID = /^[0-9a-f]{32}$/;
const postPadlet = (annee, h) => (PAD.tableaux[annee] && lienOk(PAD.tableaux[annee].url) ? PAD.tableaux[annee].url + '/wish/' + h : '');
const lecteurPadlet = (sid, auto) => PAD.lecteur + encodeURIComponent('https://api.cloudflare.com/client/v4/accounts/' + PAD.compte + '/stream/' + sid) + (auto ? '&autoplay=true' : '');
const miniature = (sid) => 'https://videodelivery.net/' + sid + '/thumbnails/thumbnail.jpg?time=6s&height=360';
const premium = () => ADMIN || C()?.estPremium?.() === true;
const idPost = (lien) => /^https:\/\/padlet\.com\/[^/?#]+\/[^/?#]+\/wish\/([a-zA-Z0-9]+)(?:[/?#]|$)/.exec(lien || '')?.[1];
const aVideo = (t) => !!(premium() && t && lienOk(PAD.lecteur) && /^[0-9a-f]{32}$/.test(PAD.compte) && SID.test(t.padletVideo || ''));
const dureeTxt = (s) => (s >= 60 ? Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') : s > 0 ? s + ' s' : '');
const POSITIONS = { dd: 'Décubitus dorsal', pv: 'Procubitus', dl: 'Décubitus latéral', assis: 'Assis en fond de table', chaise: 'Assis face à la table' };
const TYPES = ['Mobilisation', 'Étirement', 'Technique globale'];
const ELEMENTS = [['inst', 'Installation', 'patient et praticien'], ['prises', 'Prises', 'les deux mains'], ['real', 'Réalisation', 'les temps, dans l\'ordre'], ['action', 'Action', 'le but de la technique']];

let ADMIN = false, DIST;
function prendreDist(d, autorise = premium()) {
  d = objet(d);
  DIST = { chapitres: Array.isArray(d.chapitres) ? d.chapitres : [], techniques: objet(d.techniques),
    videos: autorise ? objet(d.videos) : {}, padlet: autorise ? objet(d.padlet) : {} };
}
// Aucune donnée de lecture provenant du stockage partagé entre comptes (y compris les anciennes versions).
try { prendreDist(JSON.parse(localStorage.getItem('techniques')), false); } catch (e) { prendreDist({}, false); }
let FERMEES = new Set(); // années dont la ligne T.O.G. est à accès restreint pour ce compte (Admin ▸ Organisation ▸ Accès)
let CHAP = [], TECH = [], TECHS = {};
const texte = (x, n) => (typeof x === 'string' ? x.trim().slice(0, n) : '');
const lignes = (x) => (Array.isArray(x) ? x.filter((v) => typeof v === 'string' && v.trim()).map((v) => v.trim().slice(0, 600)).slice(0, 20) : []);
function propreTech(o) {
  const r = {};
  [['titre', 120], ['art', 120], ['groupe', 60], ['type', 40], ['patient', 600], ['praticien', 900], ['action', 600], ['variante', 900], ['repere', 600], ['resume', 600]]
    .forEach(([k, n]) => { if (typeof o[k] === 'string') r[k] = texte(o[k], n); });
  ['mains', 'temps', 'pieges'].forEach((k) => { if (Array.isArray(o[k])) r[k] = lignes(o[k]); });
  if (idOk(o.ch)) r.ch = o.ch;
  if (POSITIONS[o.pos]) r.pos = o.pos;
  if (typeof o.padlet === 'string') r.padlet = lienOk(o.padlet) && idPost(o.padlet) ? o.padlet : '';
  if (o.supprime === true) r.supprime = true;
  return r;
}
function propreChap(o) {
  const r = { cache: o.cache === true };
  const nom = texte(o.nom, 60), emoji = texte(o.emoji, 8);
  if (nom) r.nom = nom;
  if (emoji) r.emoji = emoji;
  if (typeof o.source === 'string') r.source = texte(o.source, 120);
  if (/^P[1-5]$/.test(o.annee || '')) r.annee = o.annee;
  if (idOk(o.partie)) r.partie = o.partie;
  return r;
}
function fusionner() {
  const dc = (DIST.chapitres || []).filter((c) => c && idOk(c.id));
  const parId = new Map(dc.map((c) => [c.id, c]));
  CHAP = BASE.chapitres.map((c) => Object.assign({}, c, parId.has(c.id) ? propreChap(parId.get(c.id)) : {}))
    .concat(dc.filter((c) => !BASE_CH.has(c.id)).map((c) => Object.assign({ id: c.id, nom: 'Chapitre', emoji: '🤲', ajoute: true }, propreChap(c))))
    .filter((c) => !FERMEES.has(/^P[1-5]$/i.test(c.annee || '') ? c.annee.toUpperCase() : 'P2'));
  TECH = [];
  for (const t0 of BASE.techniques) {
    const pv = PAD.posts[t0.id];
    const t = Array.isArray(pv) ? { ...t0, padlet: postPadlet(pv[0], pv[1]) } : t0;
    const o = DIST.techniques[t.id];
    const m = o && typeof o === 'object' ? propreTech(o) : null;
    const r = m ? Object.assign({}, t, m, { modifiee: true }) : Object.assign({}, t);
    if (r.supprime) { if (ADMIN) TECH.push(Object.assign(r, { masquee: true })); } else TECH.push(r);
  }
  for (const [id, o] of Object.entries(DIST.techniques)) {
    if (BASE_IDS.has(id) || !idOk(id) || !o || typeof o !== 'object') continue;
    const m = propreTech(o);
    if (m.supprime || !m.titre || !m.ch) continue;
    TECH.push(Object.assign({ id, ajoutee: true }, m));
  }
  TECH.forEach((t) => {
    // Résolution après les corrections de l'admin. Un autre lien ne peut pas rejouer l'ancien flux.
    const post = idPost(t.padlet), v = post && DIST.padlet[post];
    if (premium() && v && SID.test(v.video)) {
      t.padletVideo = v.video;
      t.padletDuree = Math.max(0, Math.round(Number(v.duree) || 0));
    }
    ['mains', 'temps', 'pieges', 'vf', 'pq'].forEach((k) => { if (!Array.isArray(t[k])) t[k] = []; });
    ['titre', 'art', 'type', 'patient', 'praticien', 'action'].forEach((k) => { if (typeof t[k] !== 'string') t[k] = ''; });
  });
  TECH = TECH.filter((t) => CHAP.some((c) => c.id === t.ch));
  TECHS = {};
  TECH.forEach((t) => { TECHS[t.id] = t; });
}
const chVisibles = () => CHAP.filter((c) => !c.cache || ADMIN);
const chActif = (id) => CHAP.some((c) => c.id === id && !c.cache);
const PARAMS = new URLSearchParams(location.search);
const CH_URL = PARAMS.get('ch');
// année d'entrée (?annee=p1 depuis P1, p2 depuis P2) : sélection de départ, gardée à part pour chaque entrée
const ENTREE = /^p[1-5]$/.test(String(PARAMS.get('annee') || '').toLowerCase()) ? PARAMS.get('annee').toLowerCase() : '';
const chFixe = () => (idOk(CH_URL) ? chVisibles().find((c) => c.id === CH_URL) || null : null);
const nomCh = (id) => (CHAP.find((c) => c.id === id) || {}).nom || '';
const PARTIES = { bassin: 'Bassin et hanche', genou: 'Genou', cheville: 'Cheville et pied', lombaire: 'Rachis lombaire', epaule: 'Épaule', coude: 'Coude', poignet: 'Poignet et main', thorax: 'Thorax et rachis dorsal' };
const anneeCh = (c) => (/^P[1-5]$/i.test(c.annee || '') ? c.annee.toUpperCase() : 'P2');
const partieCh = (c) => (typeof c.partie === 'string' && c.partie ? c.partie : c.id);
const nomPartie = (p) => PARTIES[p] || ((CHAP.find((c) => partieCh(c) === p) || {}).nom) || p;

/* ---------- progression ---------- */
const KEY = 'tog';
const INTERVALLES = [0, 1, 2, 4, 8, 16, 32];
function lireS() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && typeof s === 'object' && !Array.isArray(s) ? s : null; } catch (e) { return null; } }
let S = lireS() || {};
function normaliser() {
  S.k = objet(S.k);
  S.sel = objet(S.sel);
  S.tir = objet(S.tir);
  if (!Array.isArray(S.tir.sac)) S.tir.sac = [];
  if (!Array.isArray(S.tir.hist)) S.tir.hist = [];
  S.tir.n = [1, 3, 5].includes(S.tir.n) ? S.tir.n : 1;
  S.tir.chrono = [0, 60, 120, 180].includes(S.tir.chrono) ? S.tir.chrono : 0;
  S.tir.prio = S.tir.prio === 'faibles' ? 'faibles' : 'hasard';
  S.tir.fiche = S.tir.fiche === 'visible' ? 'visible' : 'cachee';
  S.ap = objet(S.ap);
  if (![2, 10, 30, 60].includes(Number(S.ap.duree))) S.ap.duree = 10;
  S.ap.duree = Number(S.ap.duree);
  if (!Array.isArray(S.ap.faibles)) S.ap.faibles = [];
  if (S.vueFiche !== 'antiseche') S.vueFiche = 'fiches';
}
normaliser();
/* choix de l'entrée courante : années cochées et parties du corps (aucune partie cochée = toutes) */
const anneesDispo = () => [...new Set(chVisibles().map(anneeCh))].sort();
function choix() {
  const k = ENTREE || 'tout';
  const c = S.sel[k] = objet(S.sel[k]), dispo = anneesDispo();
  c.annees = (Array.isArray(c.annees) ? c.annees : []).filter((a) => dispo.includes(a));
  if (!c.annees.length) c.annees = ENTREE && dispo.includes(ENTREE.toUpperCase()) ? [ENTREE.toUpperCase()] : dispo.slice();
  if (!Array.isArray(c.parties)) c.parties = [];
  return c;
}
const chDesAnnees = (c) => chVisibles().filter((x) => c.annees.includes(anneeCh(x)));
function selection() {
  const f = chFixe(); if (f) return [f.id];
  const c = choix(), dispo = chDesAnnees(c), parties = c.parties.filter((p) => dispo.some((x) => partieCh(x) === p));
  return dispo.filter((x) => !parties.length || parties.includes(partieCh(x))).map((x) => x.id);
}
const dansSel = (t) => selection().includes(t.ch);
const scope = () => TECH.filter((t) => !t.masquee && chActif(t.ch) && dansSel(t)); // pour apprendre et tirer
const affichees = () => TECH.filter(dansSel);                                       // pour la liste (l'admin voit tout)
const etat = (id) => (S.k[id] && typeof S.k[id] === 'object' ? S.k[id] : null);
const nouvelle = (id) => !etat(id);
const due = (id) => { const e = etat(id); return !!e && String(e.d) <= jour(); };
const niveau = (id) => { const e = etat(id); return e ? Math.min(4, Number(e.b) || 0) / 4 : 0; };
const maitrise = (ts) => (ts.length ? Math.round(ts.reduce((a, t) => a + niveau(t.id), 0) / ts.length * 100) : 0);
function statut(id) {
  const e = etat(id);
  if (!e) return ['nouvelle', 'Jamais vue'];
  if (String(e.d) <= jour()) return ['due', 'À revoir'];
  if (e.b >= 4) return ['sue', 'Sue'];
  return ['encours', 'En cours'];
}
/** Résultat d'un rappel : sus = 4 booléens (installation, prises, réalisation, action). Renvoie le nombre retrouvé. */
function noterTechnique(id, sus) {
  const nb = sus.filter(Boolean).length, e = etat(id) || { b: 0, n: 0, ok: 0 };
  let b = Number(e.b) || 0, d;
  if (nb === 4 && b > 0 && String(e.d) > jour()) d = e.d; // retrouvée en entier avant l'échéance (tirage répété) : elle ne s'éloigne pas
  else if (nb === 4) { b = Math.min(6, b + 1); d = jour(INTERVALLES[b]); }
  else if (nb === 3) { b = Math.max(1, b); d = jour(1); }
  else { b = 0; d = jour(1); }
  S.k[id] = { b, d, n: (Number(e.n) || 0) + 1, ok: (Number(e.ok) || 0) + (nb === 4 ? 1 : 0), v: Date.now(), e: sus.map((x) => (x ? 1 : 0)) };
  save();
  return nb;
}
function publierMaitrise() {
  try {
    const vus = TECH.filter((t) => !t.masquee && chActif(t.ch));
    for (const a of ['P1', 'P2']) {
      const l = vus.filter((t) => CHAP.some((c) => c.id === t.ch && anneeCh(c) === a));
      if (l.some((t) => etat(t.id))) localStorage.setItem(a === 'P2' ? 'maitrise:tog' : 'maitrise:tog-p1', String(maitrise(l)));
    }
    for (const c of CHAP) {
      const l = vus.filter((t) => t.ch === c.id);
      if (l.some((t) => etat(t.id))) localStorage.setItem('maitrise:tog-' + c.id, String(maitrise(l)));
    }
  } catch (e) {}
}
function save() {
  S.t = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  publierMaitrise();
  try { if (C() && C().enregistrerModule) C().enregistrerModule(KEY, S); } catch (e) {}
}

/* ---------- fenêtre maison (pas d'alert / confirm / prompt) ---------- */
const modal = $('modal');
function ouvrirModal(html, brancher) {
  modal.innerHTML = '<div class="modal-corps">' + html + '</div>';
  modal.querySelectorAll('[data-fermer]').forEach((b) => { b.onclick = fermerModal; });
  if (brancher) brancher(modal);
  if (!modal.open) modal.showModal();
}
function fermerModal() { if (modal.open && !modal.dataset.occupe) modal.close(); }
modal.addEventListener('click', (e) => { if (e.target === modal) fermerModal(); });
modal.addEventListener('cancel', (e) => { if (modal.dataset.occupe) e.preventDefault(); });
function confirmer(titre, txt, libelle, action) {
  ouvrirModal('<h3>' + esc(titre) + '</h3><p>' + esc(txt) + '</p><div class="modal-btns"><button class="btn btn-danger" type="button" data-ok>' + esc(libelle) + '</button><button class="btn" type="button" data-fermer>Annuler</button></div>', (m) => {
    m.querySelector('[data-ok]').onclick = async () => { fermerModal(); await action(); };
  });
}

/* page d'un chapitre : l'année est rappelée dans l'adresse (compte.js en déduit la place de l'outil : fil d'Ariane, accès) */
if (idOk(CH_URL) && !ENTREE) { const c0 = BASE.chapitres.find((c) => c.id === CH_URL); if (c0) history.replaceState(null, '', location.pathname + '?annee=' + anneeCh(c0).toLowerCase() + '&ch=' + c0.id + location.hash); }

/* ---------- navigation ---------- */
const VUES = ['techniques', 'apprendre', 'tirage'];
let VUE = '';
const OUVERTES = new Set();
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  let v = VUES.includes(h) ? h : null, cible = null;
  if (!v && h.startsWith('t-') && TECHS[h.slice(2)]) { v = 'techniques'; cible = h.slice(2); }
  if (!v) v = 'techniques'; // ligne « Révision T.O.G. » de l'accueil : on arrive sur les fiches, Apprendre et Tirage sont à un onglet
  const change = v !== VUE;
  VUE = v;
  for (const x of VUES) $('v-' + x).hidden = x !== v;
  document.querySelectorAll('.mtabs a').forEach((a) => { if (a.dataset.v === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const f = chFixe();
  $('titre').textContent = f ? f.nom : v === 'tirage' ? 'Tirage au sort' : v === 'apprendre' ? 'Apprendre les techniques' : 'Techniques';
  document.title = $('titre').textContent + ' · T.O.G. · EOPour les nuls';
  if (v === 'techniques') rendreTechniques(cible);
  else if (v === 'apprendre') { if (SE) rendreEtape(); else apAccueil(); }
  else rendreTirage();
  if (change && !cible) window.scrollTo(0, 0);
}
function rendre() { route(); }
window.addEventListener('hashchange', route);

/* ---------- éléments communs ---------- */
/* choix des années et des parties du corps (comme les catégories du module M.E.) ; sur une page de chapitre : rappel du chapitre */
function puces() {
  const f = chFixe();
  if (f) return '<p class="ch-fixe">' + esc(f.emoji ? f.emoji + ' ' : '') + 'Chapitre <b>' + esc(f.nom) + '</b> (' + anneeCh(f) + ') · <a href="tog.html?annee=' + anneeCh(f).toLowerCase() + '#' + VUE + '">choisir d\'autres parties du corps</a></p>';
  const c = choix(), annees = anneesDispo(), dispo = chDesAnnees(c);
  const parties = [...new Set(dispo.map(partieCh))], actives = c.parties.filter((p) => parties.includes(p));
  const nb = (p) => TECH.filter((t) => !t.masquee && dispo.some((x) => x.id === t.ch && partieCh(x) === p)).length;
  return '<div class="sel-l"><span>Années</span><div class="lchips" role="group" aria-label="Années à réviser">' + annees.map((a) => '<button type="button" data-annee="' + a + '" aria-pressed="' + c.annees.includes(a) + '">' + a + '</button>').join('') + '</div></div>'
    + '<div class="sel-l"><span>Parties du corps</span><div class="lchips" role="group" aria-label="Parties du corps à réviser"><button type="button" data-partie="*" aria-pressed="' + !actives.length + '">Toutes</button>'
    + parties.map((p) => '<button type="button" data-partie="' + esc(p) + '" aria-pressed="' + actives.includes(p) + '">' + esc(nomPartie(p)) + ' · ' + nb(p) + '</button>').join('') + '</div></div>';
}
function basculerAnnee(a) {
  const c = choix(), n = c.annees.includes(a) ? c.annees.filter((x) => x !== a) : c.annees.concat(a);
  if (!n.length) { toast('Gardez au moins une année'); return; }
  c.annees = n.sort(); save(); rendre();
}
function basculerPartie(p) {
  const c = choix();
  if (p === '*') c.parties = [];
  else c.parties = c.parties.includes(p) ? c.parties.filter((x) => x !== p) : c.parties.concat(p);
  save(); rendre();
}
function stats(ts) {
  const m = maitrise(ts), dues = ts.filter((t) => due(t.id)).length, nv = ts.filter((t) => nouvelle(t.id)).length;
  return '<div class="ap-stats"><div><b>' + m + ' %</b><span>maîtrise</span></div><div><b>' + dues + '</b><span>à revoir aujourd\'hui</span></div><div><b>' + nv + '</b><span>jamais ' + (nv > 1 ? 'vues' : 'vue') + '</span></div></div>'
    + '<div class="meter"><i style="width:' + m + '%"></i></div>';
}
const a2d = (id) => !!(window.TOG_ANIM && window.TOG_ANIM.existe(id));
const a3d = (id) => !!(window.TOG_3D && window.TOG_3D.existe(id) && window.TOG_3D.possible());
const aAnim = (id) => a2d(id) || a3d(id);
function monterAnimations(racine) {
  if (!racine) return;
  racine.querySelectorAll('.anim[data-anim]:not([data-monte])').forEach((el) => monterUne(el, el.dataset.anim));
}
/* 3D par défaut quand WebGL est là ; le schéma 2D reste en bascule (préférence gardée) et sert de secours hors ligne */
function monterUne(el, id, mode) {
  el.dataset.monte = '1';
  const deux = a2d(id), trois = a3d(id), reduit = document.documentElement.dataset.anim === 'off';
  const m = mode || (trois && S.anim !== '2d' ? '3d' : deux ? '2d' : trois ? '3d' : '');
  if (m === '3d') window.TOG_3D.monter(el, id, { reduit, basculer: deux ? () => { S.anim = '2d'; save(); monterUne(el, id, '2d'); } : null, repli: () => {
    if (deux) monterUne(el, id, '2d');
    else el.textContent = '3D indisponible sur cet appareil.';
  } });
  else if (m === '2d') window.TOG_ANIM.monter(el, id, { reduit, basculer: trois ? () => { S.anim = '3d'; save(); monterUne(el, id, '3d'); } : null });
}
/* vidéo de l'école : une affiche (miniature) ; le lecteur de Padlet ne se charge qu'au clic, et démarre aussitôt.
   auto : lecteur tout de suite (après « Dévoiler » au tirage, le clic vient d'avoir lieu). */
const cadrePadlet = (t) => !aVideo(t) ? '' : '<div class="video-cadre"><iframe src="' + esc(lecteurPadlet(t.padletVideo, true)) + '" title="Démonstration : ' + esc(t.titre) + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
function videoEcole(t, auto) {
  if (!aVideo(t)) return '';
  if (auto && C()?.horsConnexion?.()) auto = false; // sans réseau : l'affiche, avec sa phrase
  return '<figure class="pvid">' + (auto ? cadrePadlet(t)
    : '<button type="button" class="pvid-affiche" data-act="pvid" data-id="' + esc(t.id) + '" aria-label="Lire la vidéo de démonstration' + (t.padletDuree ? ' (' + dureeTxt(t.padletDuree) + ')' : '') + '">'
      + '<img src="' + esc(miniature(t.padletVideo)) + '" alt="" decoding="async">'
      + '<span class="pvid-lire" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg></span>'
      + (t.padletDuree ? '<span class="pvid-duree">' + esc(dureeTxt(t.padletDuree)) + '</span>' : '') + '</button>')
    + '<figcaption>Démonstration de l\'école' + (lienOk(t.padlet) ? ' · <a href="' + esc(t.padlet) + '" target="_blank" rel="noopener">voir sur Padlet</a>' : '') + '</figcaption></figure>';
}
/* Une seule vue active. Changer de support retire le lecteur ou libère la scène 3D. */
function mediaHtml(t, auto = false) {
  const anim = aAnim(t.id), video = aVideo(t);
  const lien = lienOk(t.padlet) && idPost(t.padlet) ? '<a class="media-padlet" href="' + esc(t.padlet) + '" target="_blank" rel="noopener">' + ICO.ext + 'Voir sur Padlet</a>' : '';
  const animation = anim ? '<div class="anim" data-anim="' + esc(t.id) + '"></div>' : '';
  if (!video) return animation + lien;
  if (!anim || !window.TOG_3D?.existe(t.id)) return videoEcole(t, auto);
  const bouton = (mode, nom) => '<button type="button" data-act="support" data-id="' + esc(t.id) + '" data-mode="' + mode + '" aria-pressed="' + ((mode === 'video') === auto) + '">' + nom + '</button>';
  return '<div class="media-choix seg" role="group" aria-label="Support de démonstration">'
    + bouton('animation', 'Animation') + bouton('video', 'Vidéo de l’école') + '</div>'
    + '<div class="media-contenu">' + (auto ? videoEcole(t, true) : animation) + '</div>';
}
function changerSupport(t, bouton) {
  if (!aVideo(t) || bouton.getAttribute('aria-pressed') === 'true') return;
  const zone = bouton.parentElement.nextElementSibling;
  bouton.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === bouton)));
  if (bouton.dataset.mode === 'video') zone.innerHTML = videoEcole(t, true);
  else { zone.innerHTML = '<div class="anim" data-anim="' + esc(t.id) + '"></div>'; monterAnimations(zone); }
}
function ficheHtml(t, avecMedia) {
  return (avecMedia ? mediaHtml(t) : '')
    + '<div class="tech-grille">'
    + '<section class="tg-inst"><h4>Installation</h4><p><b>Patient.</b> ' + esc(t.patient) + '</p><p><b>Praticien.</b> ' + esc(t.praticien) + '</p></section>'
    + '<section class="tg-prises"><h4>Prises</h4><ul>' + t.mains.map((m) => '<li>' + esc(m) + '</li>').join('') + '</ul></section>'
    + '<section class="tg-real"><h4>Réalisation</h4><ol>' + t.temps.map((m) => '<li>' + esc(m) + '</li>').join('') + '</ol></section>'
    + '<section class="tg-action"><h4>Action</h4><p>' + esc(t.action) + '</p></section>'
    + '</div>'
    + (t.pieges.length ? '<div class="warn"><b>Points d\'attention</b><ul>' + t.pieges.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul></div>' : '')
    + (t.variante ? '<div class="tip"><b>Variante.</b> ' + esc(t.variante) + '</div>' : '')
    + (t.repere ? '<div class="bonus"><b>Pour s\'en souvenir.</b> ' + esc(t.repere) + '</div>' : '');
}
const resumeDe = (t) => t.resume || [t.patient, t.mains[0], t.temps[0], t.action].filter(Boolean).join(' ');

/* ---------- vidéos : envoyées (Firestore, par compte.js) ou liens ---------- */
const URLS = {};
const tailleMo = (o) => (o / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' Mo';
function embed(l) {
  if (!lienOk(l)) return null;
  let m = /^https:\/\/(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/.exec(l) || /^https:\/\/youtu\.be\/([A-Za-z0-9_-]{11})/.exec(l);
  if (m) return { src: 'https://www.youtube-nocookie.com/embed/' + m[1] + '?rel=0&playsinline=1', nom: 'YouTube' };
  m = /^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=)([A-Za-z0-9_-]{10,})/.exec(l);
  if (m) return { src: 'https://drive.google.com/file/d/' + m[1] + '/preview', nom: 'Google Drive' };
  return null;
}
function zoneVideo(t, avecAdmin) {
  if (!premium()) return '';
  const v = DIST.videos[t.id];
  let h = '';
  if (v && v.id) h += '<button class="btn" type="button" data-act="video" data-id="' + esc(t.id) + '">' + ICO.video + 'Voir la vidéo' + (v.taille ? ' · ' + tailleMo(v.taille) : '') + '</button>';
  else if (v && lienOk(v.lien)) {
    const e = embed(v.lien);
    h += e ? '<button class="btn" type="button" data-act="video" data-id="' + esc(t.id) + '">' + ICO.video + 'Voir la vidéo (' + e.nom + ')</button>'
      : '<a class="btn" href="' + esc(v.lien) + '" target="_blank" rel="noopener">' + ICO.ext + 'Voir la vidéo</a>';
  }
  if (avecAdmin && ADMIN) {
    h += '<button class="btn adm" type="button" data-act="envoyer" data-id="' + esc(t.id) + '">' + ICO.envoi + (v && v.id ? 'Remplacer la vidéo' : 'Envoyer une vidéo') + '</button>'
      + '<button class="btn adm" type="button" data-act="lier" data-id="' + esc(t.id) + '">' + ICO.lien + 'Lien vidéo</button>'
      + (v ? '<button class="btn adm danger" type="button" data-act="retirer" data-id="' + esc(t.id) + '">' + ICO.poubelle + 'Retirer la vidéo</button>' : '');
  }
  return h ? '<div class="tech-videos">' + h + '</div><div class="video-zone" data-vz="' + esc(t.id) + '"></div>' : '';
}
async function jouerVideo(id, bouton) {
  if (!premium()) return;
  const zone = bouton.closest('.tech-corps, .ap-carte, .tir-carte')?.querySelector('[data-vz="' + CSS.escape(id) + '"]');
  const v = DIST.videos[id];
  if (!zone || !v) return;
  if (v.lien) {
    const e = embed(v.lien); if (!e) return;
    zone.innerHTML = '<div class="video-cadre"><iframe src="' + esc(e.src) + '" title="Vidéo : ' + esc((TECHS[id] || {}).titre) + '" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
    return;
  }
  if (URLS[id]) { afficherLecteur(zone, URLS[id]); return; }
  zone.innerHTML = '<p class="sub">Chargement de la vidéo… <b class="pct">0 %</b></p>';
  try {
    const blob = await C().lireVideo(v, (p) => { const b = zone.querySelector('.pct'); if (b) b.textContent = Math.round(p * 100) + ' %'; });
    if (!premium() || !zone.isConnected) return;
    if (!blob) throw new Error('Vidéo indisponible');
    URLS[id] = URL.createObjectURL(blob);
    afficherLecteur(zone, URLS[id]);
  } catch (e) {
    zone.innerHTML = '<p class="erreur">' + esc(msg(e, 'Vidéo indisponible pour le moment.')) + '</p>';
  }
}
function afficherLecteur(zone, url) {
  zone.innerHTML = '<video class="lecteur" controls playsinline loop preload="metadata" src="' + esc(url) + '"></video>'
    + '<div class="vitesses" role="group" aria-label="Vitesse de lecture"><span>Vitesse</span>' + [0.5, 0.75, 1].map((r) => '<button type="button" data-vitesse="' + r + '" aria-pressed="' + (r === 1) + '">' + String(r).replace('.', ',') + '×</button>').join('') + '</div>';
  const vid = zone.querySelector('video');
  // vidéo enregistrée par MediaRecorder : durée inconnue tant qu'on n'a pas cherché la fin
  vid.addEventListener('loadedmetadata', () => {
    if (vid.duration === Infinity) { vid.currentTime = 1e101; vid.addEventListener('timeupdate', function f() { vid.removeEventListener('timeupdate', f); vid.currentTime = 0; }); }
  }, { once: true });
  zone.querySelectorAll('[data-vitesse]').forEach((b) => { b.onclick = () => { vid.playbackRate = Number(b.dataset.vitesse); zone.querySelectorAll('[data-vitesse]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }; });
  vid.play().catch(() => {});
}

/* ---------- vue Techniques : fiches (ou antisèche) ---------- */
function carteTechnique(t) {
  const ouv = OUVERTES.has(t.id), [cl, lib] = statut(t.id);
  return '<article class="tech' + (ouv ? ' ouverte' : '') + (t.masquee ? ' masquee' : '') + '" id="t-' + esc(t.id) + '">'
    + '<button class="tech-tete" type="button" data-tech="' + esc(t.id) + '" aria-expanded="' + ouv + '">'
    + '<span class="picto" aria-hidden="true">' + picto(t.pos) + '</span>'
    + '<span class="tech-titres"><b>' + esc(t.titre) + '</b><small>' + esc([t.art, t.type].filter(Boolean).join(' · ')) + (t.masquee ? ' · masquée' : '') + '</small></span>'
    + '<span class="etat etat-' + cl + '">' + lib + '</span><span class="chev" aria-hidden="true">' + ICO.chevron + '</span></button>'
    + (ouv ? '<div class="tech-corps">' + ficheHtml(t, true) + zoneVideo(t, true)
      + '<div class="btns"><button class="btn btn-primary" type="button" data-act="entrainer" data-id="' + esc(t.id) + '">' + ICO.ampoule + 'M\'entraîner sur cette technique</button>'
      + (ADMIN ? '<button class="btn adm" type="button" data-act="modifier" data-id="' + esc(t.id) + '">' + ICO.crayon + 'Modifier</button>' : '') + '</div></div>' : '')
    + '</article>';
}
function basculerTechnique(id) {
  if (OUVERTES.has(id)) OUVERTES.delete(id); else OUVERTES.add(id);
  const el = $('t-' + id);
  if (!el || !TECHS[id]) { rendreTechniques(); return; }
  el.outerHTML = carteTechnique(TECHS[id]);
  monterAnimations($('t-' + id));
}
function antisecheHtml(ts, titre) {
  const parCh = chVisibles().filter((c) => ts.some((t) => t.ch === c.id));
  return '<div class="anti">' + (titre ? '<h3>' + esc(titre) + '</h3>' : '')
    + parCh.map((c) => '<h4>' + esc(c.nom) + '</h4><ul>' + ts.filter((t) => t.ch === c.id).map((t) => '<li><b>' + esc(t.titre) + '.</b> ' + esc(resumeDe(t)) + '</li>').join('') + '</ul>').join('')
    + '</div>' + (voixDispo() ? '<button class="btn" type="button" data-act="ecouter">' + ICO.audio + '<span>Écouter l\'antisèche</span></button>' : '');
}
function avecQuoi(ts) {
  const n = ts.length, nv = ts.filter(aVideo).length, na = ts.filter((t) => aAnim(t.id)).length;
  const liens = ts.some((t) => idPost(t.padlet) && !aVideo(t));
  return [na && (na === n ? 'avec animation' : pluriel(na, 'animation')), nv && pluriel(nv, 'vidéo') + ' de l’école', liens && 'accès au Padlet'].filter(Boolean).join(' · ') || 'fiches de révision';
}
/* techniques d'un chapitre, rangées par groupe (articulation, ou position pour le rachis) quand le chapitre en a au moins deux ;
   les techniques sans groupe (ajoutées par l'admin) viennent à la fin */
function listeGroupee(liste) {
  const groupes = [];
  for (const t of liste) { const g = t.groupe || ''; let x = groupes.find((y) => y.g === g); if (!x) groupes.push(x = { g, ts: [] }); x.ts.push(t); }
  if (groupes.filter((x) => x.g).length < 2) return liste.map(carteTechnique).join('');
  groupes.sort((a, b) => (a.g ? 0 : 1) - (b.g ? 0 : 1));
  return groupes.map((x) => '<h4 class="grp-titre">' + esc(x.g || 'Autres techniques') + '<span>' + x.ts.length + '</span></h4>' + x.ts.map(carteTechnique).join('')).join('');
}
function rendreTechniques(cible) {
  const f = chFixe(), ts = affichees(), act = ts.filter((t) => !t.masquee), an = f ? [] : choix().annees;
  if (cible && TECHS[cible]) OUVERTES.add(cible);
  let h = '<div class="pband"><p class="sur">T.O.G. · palpation, mobilisation et TOG</p><h2>' + (f ? esc(f.nom) : 'Les techniques' + (an.length === 1 ? ' de ' + esc(an[0]) : '')) + '</h2>'
    + '<p class="sub">' + (f && f.source ? esc(f.source) + ' · ' : '') + pluriel(act.length, 'technique') + ' · ' + avecQuoi(act) + '</p>'
    + puces() + stats(act)
    + '<div class="btns"><a class="btn btn-primary" href="#apprendre">' + ICO.ampoule + 'Séance guidée</a><a class="btn" href="#tirage">' + ICO.de + 'Tirage au sort</a></div>'
    + '<div class="seg vue-fiche" role="group" aria-label="Affichage"><button type="button" data-fiche="fiches" aria-pressed="' + (S.vueFiche !== 'antiseche') + '">Fiches détaillées</button><button type="button" data-fiche="antiseche" aria-pressed="' + (S.vueFiche === 'antiseche') + '">Antisèche</button></div>'
    + '</div>';
  if (S.vueFiche === 'antiseche') {
    h += '<div class="pband">' + antisecheHtml(act, 'Antisèche') + '<p class="sub petit">Une ligne par technique : installation, prise clé, mouvement, action. À relire la veille, ou à écouter le matin même.</p></div>';
  } else {
    for (const c of chVisibles().filter((x) => selection().includes(x.id))) {
      const liste = ts.filter((t) => t.ch === c.id);
      h += '<section class="ch-bloc" aria-label="' + esc(c.nom) + '"><h3 class="ch-titre">' + esc((c.emoji ? c.emoji + ' ' : '') + c.nom) + ' <span class="badge">' + anneeCh(c) + '</span>' + (c.cache ? ' <span class="badge">masqué</span>' : '')
        + (liste.length ? '<span class="ch-n">' + pluriel(liste.length, 'technique') + '</span>' : '') + '</h3>'
        + (liste.length ? listeGroupee(liste) : '<p class="vide-d">Pas encore de technique dans ce chapitre.</p>')
        + (ADMIN ? '<button class="btn adm" type="button" data-act="ajouter" data-ch="' + esc(c.id) + '">' + ICO.plus + 'Ajouter une technique dans « ' + esc(c.nom) + ' »</button>' : '')
        + '</section>';
    }
  }
  const anneesVues = [...new Set(chVisibles().filter((c) => selection().includes(c.id)).map(anneeCh))];
  [['P1', BASE.padletP1], ['P2', PADLET]].forEach(([a, l]) => { if (lienOk(l) && anneesVues.includes(a)) h += '<p class="padlet-l"><a href="' + esc(l) + '" target="_blank" rel="noopener">' + ICO.ext + 'Vidéos de démonstration de l\'école, ' + a + ' (Padlet de la promo, section TOG)</a></p>'; });
  if (ADMIN && !f) h += adminChapitres();
  $('v-techniques').innerHTML = h;
  monterAnimations($('v-techniques'));
  if (cible && $('t-' + cible)) $('t-' + cible).scrollIntoView({ block: 'start' });
}

/* ---------- exercices générés à partir des fiches ---------- */
// mots qui distinguent deux installations : deux réponses qui ont les mêmes ne peuvent pas servir de piège l'une à l'autre
const MOTS_INST = ['décubitus dorsal', 'procubitus', 'assis', 'chaise', 'fond de table', 'bord', 'milieu', 'centré', 'pronation', 'supination', 'neutre', 'pieds', 'sorti', 'allongé', 'front', 'épaule libre', 'coudes superposés', 'bras de fer', 'tête tournée',
  'debout', 'derrière', 'à la tête', 'du côté traité', 'en dedans', 'en dehors', 'fente céphalique', 'fente caudale', 'fente avant', 'légère fente', 'genou', 'fesse', 'plaqué', 'face au patient', 'épaule', 'coude', 'poignet', 'main', 'lombaire', 'regard', 'aplomb', 'chaise'];
const signature = (s) => MOTS_INST.filter((m) => norm(s).includes(m)).sort().join('|');
function genererQcm(t, k) {
  if (!t) return null;
  const autres = TECH.filter((x) => x.id !== t.id && !x.masquee);
  const memeCh = shuf(autres.filter((x) => x.ch === t.ch)), autresCh = shuf(autres.filter((x) => x.ch !== t.ch));
  const pieges = (vals, bonne, egal, n) => {
    const r = [], vus = new Set([norm(bonne)]);
    for (const v of vals) {
      if (!v || vus.has(norm(v)) || egal(v, bonne)) continue;
      vus.add(norm(v)); r.push(v);
      if (r.length >= n) break;
    }
    return r;
  };
  const q = (enonce, bonne, faux, cite) => (faux.length < 2 ? null : { q: enonce, cite: cite || '', o: shuf([{ t: bonne, ok: true }].concat(faux.map((f) => ({ t: f, ok: false })))) });
  if (k === 'patient' || k === 'praticien') {
    const bonne = t[k]; if (!bonne) return null;
    const faux = pieges(memeCh.concat(autresCh).map((x) => x[k]), bonne, (a, b) => signature(a) === signature(b), 3);
    return q(k === 'patient' ? 'Comment le patient est-il installé pour « ' + t.titre + ' » ?' : 'Où se place le praticien pour « ' + t.titre + ' » ?', bonne, faux);
  }
  if (k === 'action') {
    const faux = pieges(autresCh.concat(memeCh.filter((x) => norm(x.art) !== norm(t.art))).map((x) => x.action), t.action, () => false, 3);
    return t.action ? q('Quelle est l\'action de « ' + t.titre + ' » ?', t.action, faux) : null;
  }
  // Associer le nom et le geste : pièges pris d'abord dans la même articulation, puis le même chapitre (les plus faciles à confondre)
  if (k === 'geste' || k === 'nom' || k === 'resume') {
    const proches = shuf(memeCh.filter((x) => norm(x.art) === norm(t.art))).concat(shuf(memeCh.filter((x) => norm(x.art) !== norm(t.art))), autresCh);
    const choix = (val) => {
      const r = [], vus = new Set([norm(val(t))]);
      for (const x of proches) { const v = val(x); if (!v || vus.has(norm(v))) continue; vus.add(norm(v)); r.push(x); if (r.length >= 3) break; }
      return r;
    };
    const qn = (enonce, val, cite) => { const f = choix(val); return f.length < 2 ? null : { q: enonce, cite: cite || '', nomGeste: k, o: shuf([t].concat(f).map((x) => ({ t: val(x), ok: x.id === t.id, id: x.id }))) }; };
    if (k === 'geste') return aVideo(t) || aAnim(t.id) ? qn('Quelle est cette technique ?', (x) => x.titre) : null;
    if (k === 'resume') return t.resume ? qn('Quelle technique correspond à cette description ?', (x) => x.titre, t.resume) : null;
    return qn('Quel geste correspond à « ' + t.titre + ' » ?', (x) => x.resume || '');
  }
  if (k === 'prise') {
    const ailleurs = new Set(autres.flatMap((x) => x.mains.map(norm)));
    const propre = shuf(t.mains.filter((m) => m.length > 25 && !ailleurs.has(norm(m))))[0];
    if (!propre) return null;
    const faux = pieges(memeCh.concat(autresCh).map((x) => x.titre), t.titre, () => false, 3);
    return q('Quelle technique utilise cette prise ?', t.titre, faux, propre);
  }
  return null;
}
/** Jusqu'à n exercices variés sur une technique (QCM, vrai ou faux, remise dans l'ordre, « Pourquoi ? »). */
function exercicesDe(t, n, exclure) {
  const ex = ['patient', 'praticien', 'prise', 'action', 'geste', 'nom'].map((k) => ({ t: 'qcm', id: t.id, k }));
  if (t.vf.length) ex.push({ t: 'vf', id: t.id }, { t: 'vf', id: t.id });
  if (t.temps.length >= 3) ex.push({ t: 'ordre', id: t.id });
  if (t.pq.length) ex.push({ t: 'pourquoi', id: t.id });
  const r = [], types = new Set(exclure || []);
  for (const e of shuf(ex)) {
    const cle = e.t + (e.k || '');
    if (types.has(cle) || (e.t === 'qcm' && !genererQcm(t, e.k))) continue;
    types.add(cle); r.push(e);
    if (r.length >= n) break;
  }
  return r;
}
function intercaler(a, b) {
  if (!b.length) return a;
  const r = [], pas = Math.max(1, Math.floor(a.length / (b.length + 1)));
  let j = 0;
  a.forEach((x, i) => { r.push(x); if ((i + 1) % pas === 0 && j < b.length) r.push(b[j++]); });
  while (j < b.length) r.push(b[j++]);
  return r;
}

/* ---------- mode apprentissage (#apprendre) ---------- */
const FORMATS = {
  2: { nom: '2 min', sous: 'rappel express', tech: 1, neuves: 0, quiz: 2, travail: [120], pause: [30] },
  10: { nom: '10 min', sous: '10 min + 2 min de pause', tech: 3, neuves: 2, quiz: 3, travail: [600], pause: [120] },
  30: { nom: '30 min', sous: '1 pomodoro : 25 + 5', tech: 7, neuves: 4, quiz: 6, travail: [1500], pause: [300] },
  60: { nom: '1 h', sous: '2 pomodoros : 25 + 5', tech: 14, neuves: 8, quiz: 10, travail: [1500, 1500], pause: [300, 300] },
  veille: { nom: '45 min', sous: 'veille d\'examen', tech: 10, travail: [1500, 1200], pause: [300, 300] },
  matin: { nom: '15 min', sous: 'le matin même', tech: 6, travail: [900], pause: [120] },
  une: { nom: '10 min', sous: 'une technique', travail: [600], pause: [60] },
  noms: { nom: '10 min', sous: 'noms et gestes', tech: 12, travail: [600], pause: [120] }
};
const DUREES = [2, 10, 30, 60];
const SEANCES_EXAMEN = [['veille', 'Veille d\'examen', '45 min · diagnostic, reprise de ce qui manque, tirage blanc'], ['matin', 'Le matin même', '15 min · rappel express et antisèche'], ['examen', 'Examen blanc', 'tirage chronométré, comme le jour de l\'examen']];
let SE = null, TIC = 0, MENTAL_T = 0;
function apAccueil() {
  const ts = scope(), mo = moment(), F = FORMATS[S.ap.duree];
  const dues = ts.filter((t) => due(t.id)).length, nv = ts.filter((t) => nouvelle(t.id)).length;
  $('v-apprendre').innerHTML = '<div class="pband"><p class="sur">Mode apprentissage</p><h2>' + (mo === 'veille' ? 'Révision de la veille' : mo === 'matin' ? 'Révision du matin' : 'Apprendre les techniques') + '</h2>'
    + '<p class="sub">Rappel actif : le nom d\'une technique s\'affiche, à réciter ou à réaliser, puis à comparer avec la fiche. Les éléments manquants sont retravaillés aussitôt ; chaque technique revient à intervalles croissants.</p>'
    + puces() + stats(ts)
    + '<h3 class="ap-h">' + 'Avant l\'examen pratique' + '</h3>'
    + '<div class="ap-durees ap-examen" role="group" aria-label="Séances d\'examen">' + SEANCES_EXAMEN.map(([v, nom, sous]) => '<button type="button" data-ap="seance" data-v="' + v + '"' + (mo === v ? ' class="conseille"' : '') + '><b>' + nom + '</b><span>' + sous + '</span>' + (mo === v ? '<em>Conseillé maintenant</em>' : '') + '</button>').join('') + '</div>'
    + '<h3 class="ap-h">Associer le nom et le geste</h3><div class="ap-durees ap-noms" role="group" aria-label="Noms et gestes"><button type="button" data-ap="seance" data-v="noms"' + (ts.length ? '' : ' disabled') + '><b>Noms et gestes</b><span>12 questions · geste → nom, nom → geste, description → nom</span></button></div>'
    + '<h3 class="ap-h">Séance libre</h3><div class="ap-durees" role="group" aria-label="Durée de la séance">' + DUREES.map((v) => '<button type="button" data-ap="duree" data-v="' + v + '" aria-pressed="' + (S.ap.duree === v) + '"><b>' + FORMATS[v].nom + '</b><span>' + FORMATS[v].sous + '</span></button>').join('') + '</div>'
    + '<button class="btn btn-primary btn-plein ap-go" type="button" data-ap="go"' + (ts.length ? '' : ' disabled') + '>' + ICO.chrono + 'Commencer : ' + F.nom + '</button>'
    + '<p class="sub petit">' + (dues ? pluriel(dues, 'technique') + ' à revoir aujourd\'hui. ' : '') + (nv ? nv + ' jamais ' + (nv > 1 ? 'vues' : 'vue') + '. ' : '') + 'Arrêt possible à tout moment : la progression est enregistrée.</p></div>'
    + '<details class="ap-pourquoi"><summary>Méthode</summary><ul>'
    + '<li><b>Rappel actif</b> : récitation sans la fiche.</li>'
    + '<li><b>Grille en 4 éléments</b> : repérage de ce qui manque, seul retravaillé.</li>'
    + '<li><b>Répétition espacée</b> : une technique sue revient dans 1, 2, 4, 8, 16 puis 32 jours ; une technique manquée revient le lendemain.</li>'
    + '<li><b>Répétition mentale</b> : représentation du geste étape par étape, en complément de la pratique.</li>'
    + '<li><b>Pratique</b> : geste refait sur un partenaire ou à vide, chaque temps nommé.</li>'
    + '<li><b>Animations et vidéos</b> : ce qui bouge, ce qui reste fixe, rôle de chaque prise.</li>'
    + '<li><b>Noms et gestes</b> : association dans les deux sens, avec les techniques les plus proches comme pièges ; chaque correction rappelle ce que le nom désigne.</li>'
    + '<li><b>Mélange des chapitres</b> : alternance des techniques, tirées au hasard comme à l\'examen.</li>'
    + '<li><b>La veille</b> : autoévaluation, travail de ce qui manque, sommeil préservé.</li>'
    + '</ul></details>';
}
function construireSeance(type, cible) {
  const ts = scope(), F = FORMATS[type];
  if (!F) return;
  let etapes = [];
  if (type === 'une') {
    const t = TECHS[cible]; if (!t) return;
    if (nouvelle(t.id)) etapes.push({ t: 'decouvrir', id: t.id });
    etapes.push({ t: 'rappel', id: t.id });
    etapes = etapes.concat(exercicesDe(t, 3));
    etapes.push({ t: 'pratique', id: t.id });
  } else if (type === 'noms') {
    // 12 questions dans les deux sens ; techniques les moins sues d'abord, puis au hasard ; les erreurs reviennent avant le bilan
    const ordre = shuf(ts).sort((a, b) => (etat(a.id) ? etat(a.id).b : -1) - (etat(b.id) ? etat(b.id).b : -1));
    const sens = ['geste', 'nom', 'resume'];
    let k = 0;
    for (const t of ordre.concat(shuf(ts))) {
      if (etapes.length >= F.tech) break;
      for (let n = 0; n < 3; n++) { const s2 = sens[(k + n) % 3]; if (genererQcm(t, s2)) { etapes.push({ t: 'qcm', id: t.id, k: s2 }); k++; break; } }
    }
  } else if (type === 'veille') {
    shuf(ts).forEach((t) => etapes.push({ t: 'diag', id: t.id }));
    etapes.push({ t: 'triage' });
  } else if (type === 'matin') {
    const faibles = S.ap.faibles.filter((id) => ts.some((t) => t.id === id));
    const basses = ts.filter((t) => etat(t.id)).sort((a, b) => etat(a.id).b - etat(b.id).b).map((t) => t.id);
    const prio = [...new Set(faibles.concat(basses, shuf(ts).map((t) => t.id)))];
    prio.slice(0, F.tech).forEach((id) => etapes.push({ t: 'rappel', id, rapide: true }));
    etapes.push({ t: 'antiseche' });
  } else {
    const dues = ts.filter((t) => due(t.id)).sort((a, b) => String(etat(a.id).d).localeCompare(String(etat(b.id).d)) || etat(a.id).b - etat(b.id).b);
    const neuves = ts.filter((t) => nouvelle(t.id));
    let rev = dues.slice(0, F.tech);
    let nv = neuves.slice(0, Math.max(0, Math.min(F.neuves, F.tech - rev.length)));
    if (!rev.length && !nv.length) {
      if (neuves.length) nv = neuves.slice(0, Math.max(1, F.neuves));
      else rev = ts.filter((t) => etat(t.id)).sort((a, b) => (etat(a.id).b - etat(b.id).b) || (etat(a.id).v - etat(b.id).v)).slice(0, F.tech); // révision anticipée
    }
    // une nouvelle technique : découverte et une question tout de suite, puis son rappel après la technique suivante
    const travail = shuf(rev).map((t) => ({ t, neuve: false })).concat(nv.map((t) => ({ t, neuve: true })));
    const attente = [];
    for (const { t, neuve } of travail) {
      if (neuve) { etapes.push({ t: 'decouvrir', id: t.id }); etapes = etapes.concat(exercicesDe(t, 1, ['ordre', 'pourquoi'])); }
      else etapes.push({ t: 'rappel', id: t.id });
      while (attente.length) etapes.push(attente.shift());
      if (neuve) attente.push({ t: 'rappel', id: t.id, apres: true });
    }
    etapes = etapes.concat(attente);
    // exercices mélangés sur d'autres techniques déjà vues (tous chapitres de la sélection)
    const deja = new Set(travail.map((x) => x.t.id)), mix = [];
    for (const t of shuf(ts.filter((x) => etat(x.id) && !deja.has(x.id)))) { mix.push(...exercicesDe(t, 1)); if (mix.length >= F.quiz) break; }
    etapes = intercaler(etapes, mix);
  }
  if (!etapes.length) { toast('Aucune technique dans la sélection'); return; }
  etapes.push({ t: 'fin' });
  SE = { type, etapes, i: 0, ok: 0, n: 0, faites: [], erreurs: [], reprise: false, diag: {}, faibles: [], avant: maitrise(ts), F,
    debut: Date.now(), ph: 0, finPh: Date.now() + F.travail[0] * 1000, pauseDue: false, enPause: false, fini: false };
  razEtape();
  chrono();
  if (VUE === 'apprendre') rendreEtape(); else location.hash = '#apprendre';
}
function razEtape() {
  Object.assign(SE, { rep: null, vu: false, indice: false, sus: [false, false, false, false], valide: false, nb: null, ord: [], ordFini: false, vfRep: null, pqVu: false, pqNote: null, pratique: null, fois: 0, mental: null });
  clearInterval(MENTAL_T);
  taire();
}
function noter(ok) { SE.n++; if (ok) SE.ok++; vibrer(ok); }
function chrono() {
  clearInterval(TIC);
  const maj = () => {
    if (!SE) { clearInterval(TIC); return; }
    const reste = (SE.finPh - Date.now()) / 1000, derniere = SE.ph >= SE.F.travail.length - 1, multi = SE.F.travail.length > 1;
    if (!SE.enPause && !SE.fini && reste <= 0 && !SE.pauseDue) { SE.pauseDue = true; vibrer(true); }
    const txt = SE.fini ? 'Séance terminée' : SE.enPause ? (reste > 0 ? 'Pause · ' + mmss(reste) : 'Pause terminée')
      : SE.pauseDue ? 'Temps écoulé : ' + (derniere ? 'bilan' : 'pause') + ' après cette étape' : (multi ? 'Pomodoro ' + (SE.ph + 1) + '/' + SE.F.travail.length : 'Travail') + ' · ' + mmss(reste);
    document.querySelectorAll('.ap-chrono-t').forEach((el) => { el.textContent = txt; });
    const g = document.querySelector('.ap-pause-t'); if (g) g.textContent = reste > 0 ? mmss(reste) : '00:00';
  };
  maj(); TIC = setInterval(maj, 1000);
}
function terminer() {
  SE.fini = true; SE.pauseDue = false; SE.enPause = false;
  SE.minutes = Math.max(1, Math.round((Date.now() - SE.debut) / 60000));
  const iFin = SE.etapes.findIndex((x) => x.t === 'fin');
  SE.i = iFin < 0 ? SE.etapes.push({ t: 'fin' }) - 1 : iFin;
  S.ap.derniere = jour();
  if (SE.type === 'veille') S.ap.faibles = SE.faibles.slice(0, 12);
  save();
  razEtape();
  try { if (C() && C().noterActivite) C().noterActivite(); } catch (e) {}
}
function apSuivant() {
  if (!SE) return;
  // les erreurs de la séance reviennent une fois, juste avant le bilan
  if (!SE.reprise && SE.etapes[SE.i + 1] && SE.etapes[SE.i + 1].t === 'fin' && SE.erreurs.length) {
    SE.reprise = true;
    SE.etapes.splice(SE.i + 1, 0, ...SE.erreurs.map((x) => Object.assign({}, x, { reprise: true, q: x.q ? Object.assign({}, x.q, { o: shuf(x.q.o) }) : null, mel: null })));
  }
  if (SE.pauseDue && !SE.fini) {
    if (SE.ph >= SE.F.travail.length - 1) { terminer(); rendreEtape(); return; }
    SE.pauseDue = false; SE.enPause = true;
    SE.finPh = Date.now() + SE.F.pause[Math.min(SE.ph, SE.F.pause.length - 1)] * 1000;
    SE.i++;
    razEtape();
    rendreEtape();
    return;
  }
  SE.i++;
  if (!SE.etapes[SE.i] || SE.etapes[SE.i].t === 'fin') terminer(); else razEtape();
  rendreEtape();
  const v = $('vue'); if (v) v.scrollIntoView({ block: 'start' });
}
function reprendre() {
  SE.enPause = false;
  SE.ph = Math.min(SE.ph + 1, SE.F.travail.length - 1);
  SE.finPh = Date.now() + SE.F.travail[SE.ph] * 1000;
  rendreEtape();
}
const sur = (t) => '<p class="sur">' + esc(t) + '</p>';
const suite = (lib) => '<button class="btn btn-primary btn-plein" type="button" data-ap="suite">' + (lib || 'Continuer') + '</button>';
function optionsHtml(o, rep, longues) {
  return '<div class="opts' + (longues ? ' opts-longues' : '') + '">' + o.map((x, i) => {
    const c = rep == null ? '' : x.ok ? ' juste' : i === rep ? ' fausse' : ' terne';
    return '<button type="button" class="opt' + c + '" data-ap="rep" data-i="' + i + '"' + (rep != null ? ' disabled' : '') + '><span class="k">' + (i + 1) + '</span><span>' + esc(x.t) + '</span></button>';
  }).join('') + '</div>';
}
/** Correction des exercices « nom et geste » : relier le nom à ce qu'il décrit. */
function lienNomGeste(t, faux) {
  const carte = (x, cl) => '<div class="ng-carte' + cl + '"><b>' + esc(x.titre) + '</b><span class="ng-art">' + esc([x.art, x.type, POSITIONS[x.pos]].filter(Boolean).join(' · ')) + '</span>'
    + '<span>' + esc(resumeDe(x)) + '</span>' + (x.repere ? '<span class="ng-repere"><b>Pour s\'en souvenir.</b> ' + esc(x.repere) + '</span>' : '') + '</div>';
  return '<div class="ng-correction">' + carte(t, ' juste') + (faux && faux.id !== t.id ? '<p class="sub petit">Le choix fait correspond à une autre technique :</p>' + carte(faux, ' autre') : '') + '</div>';
}
function grilleHtml(sus, attr) {
  return '<p class="ap-conf-t">Éléments retrouvés</p><div class="grille" role="group" aria-label="Éléments retrouvés">'
    + ELEMENTS.map(([k, nom, sous], i) => '<button type="button" data-' + attr + '="el" data-i="' + i + '" aria-pressed="' + !!sus[i] + '"><b>' + nom + '</b><span>' + sous + '</span></button>').join('') + '</div>';
}
function bilanRappel(id, nb, sus, tirage) {
  const manque = ELEMENTS.filter((x, i) => !sus[i]).map((x) => x[1].toLowerCase());
  const e = etat(id);
  if (nb === 4) return '<div class="fb bien">Les 4 éléments. Prochaine révision : ' + esc(dateFr(e.d)) + '.</div>';
  if (nb === 3) return '<div class="fb mal">Manquant : ' + esc(manque.join(', ')) + '. La technique revient demain.</div>';
  return '<div class="fb mal">À reprendre : ' + esc(manque.join(', ')) + (tirage ? '. La technique revient demain (onglet Apprendre).' : '. Des exercices ciblés suivent, et la technique revient en fin de séance.') + '</div>';
}
function etapeHtml(e) {
  const t = TECHS[e.id];
  if (e.id && !t) return '<p>Cette technique n\'est plus disponible.</p>' + suite();
  switch (e.t) {
    case 'decouvrir':
      return sur('Découverte · ' + nomCh(t.ch)) + '<h3 class="ap-q">' + esc(t.titre) + '</h3><p class="sub">' + esc(t.art) + '</p>'
        + '<p class="sub petit">Fiche' + (aVideo(t) ? ' et vidéo de l\'école' : aAnim(t.id) ? ' et animation' : '') + ' à étudier avant la récitation.</p>'
        + ficheHtml(t, true) + zoneVideo(t, false) + suite('Continuer');
    case 'rappel': {
      let h = sur((e.examen ? 'Tirage blanc · ' : e.reprise || e.suite ? 'Nouvel essai · ' : 'Rappel · ') + nomCh(t.ch)) + '<h3 class="ap-q">' + esc(t.titre) + '</h3><p class="sub">' + esc(t.art) + '</p>';
      if (!SE.vu) {
        return h + '<p>' + (e.rapide ? 'En quelques secondes : installation, prise clé, mouvement, action.' : e.examen ? 'Installation, placement, réalisation, explication de l\'action.' : 'Sans la fiche, à voix haute ou en réalisant le geste : installation (patient, praticien), prises des deux mains, réalisation dans l\'ordre, action.') + '</p>'
          + (SE.indice ? '<p class="indice">' + picto(t.pos) + '<span><b>' + esc(POSITIONS[t.pos] || '') + '.</b> ' + esc(t.patient) + '</span></p>' : '<button class="btn" type="button" data-ap="indice">Un indice : l\'installation</button>')
          + '<button class="btn btn-primary btn-plein" type="button" data-ap="voir">' + ICO.oeil + 'Voir la fiche et comparer</button>';
      }
      h += ficheHtml(t, !e.rapide);
      if (!SE.valide) return h + grilleHtml(SE.sus, 'ap') + '<button class="btn btn-primary btn-plein" type="button" data-ap="valider">Valider</button>';
      return h + bilanRappel(e.id, SE.nb, SE.sus) + suite();
    }
    case 'qcm': {
      e.q = e.q || genererQcm(t, e.k);
      if (!e.q) return '<p>Question indisponible.</p>' + suite();
      const ng = e.q.nomGeste;
      let h = sur((e.reprise ? 'Erreur reprise · ' : ng ? 'Nom et geste · ' : e.suite ? 'Ciblé · ' : 'Mélange · ') + nomCh(t.ch)) + '<h3 class="ap-q">' + esc(e.q.q) + '</h3>'
        + (ng === 'geste' ? '<div class="ng-media">' + mediaHtml(t) + '</div>' : '')
        + (e.q.cite ? '<blockquote class="cite">« ' + esc(e.q.cite) + ' »</blockquote>' : '') + optionsHtml(e.q.o, SE.rep, ng === 'nom');
      if (SE.rep != null) {
        const ok = e.q.o[SE.rep].ok, choisi = TECHS[e.q.o[SE.rep].id];
        h += '<div class="fb ' + (ok ? 'bien' : 'mal') + '">' + (ok ? 'Exact.' : ng ? 'Réponse manquée.' : 'La bonne réponse : ' + esc(e.q.o.find((x) => x.ok).t)) + '</div>';
        if (ng) h += lienNomGeste(t, ok ? null : choisi);
        h += suite();
      }
      return h;
    }
    case 'vf': {
      e.v = e.v || shuf(t.vf)[0];
      let h = sur((e.reprise ? 'Erreur reprise · ' : 'Vrai ou faux · ') + esc(t.titre)) + '<p class="ap-prop">' + esc(e.v[0]) + '</p>';
      if (SE.vfRep == null) return h + '<div class="ap-vf"><button class="btn" type="button" data-ap="vf" data-v="1">Vrai</button><button class="btn" type="button" data-ap="vf" data-v="0">Faux</button></div>';
      const ok = SE.vfRep === !!e.v[1];
      return h + '<div class="fb ' + (ok ? 'bien' : 'mal') + '">' + (ok ? 'Exact : ' : 'Non : c\'est ') + (e.v[1] ? 'vrai' : 'faux') + '. ' + esc(e.v[2] || '') + '</div>' + suite();
    }
    case 'ordre': {
      if (!e.mel) { let m; do { m = shuf(t.temps.map((x, i) => i)); } while (t.temps.length > 1 && m.every((k, i) => k === i)); e.mel = m; }
      let h = sur((e.reprise ? 'Erreur reprise · ' : 'Dans l\'ordre · ') + nomCh(t.ch)) + '<h3 class="ap-q">' + esc(t.titre) + ' : temps à remettre dans l\'ordre</h3><p class="sub petit">Sélectionner les étapes de la première à la dernière ; sélectionner une étape placée pour la retirer.</p>'
        + '<ol class="ap-ordre">' + SE.ord.map((k, j) => '<li class="' + (SE.ordFini ? (k === j ? 'juste' : 'fausse') : '') + '"><button type="button" data-ap="ord-retirer" data-j="' + j + '"' + (SE.ordFini ? ' disabled' : '') + '>' + esc(t.temps[k]) + '</button></li>').join('') + '</ol>';
      if (!SE.ordFini) return h + '<div class="ap-items">' + e.mel.filter((k) => !SE.ord.includes(k)).map((k) => '<button class="btn" type="button" data-ap="ord" data-k="' + k + '">' + esc(t.temps[k]) + '</button>').join('') + '</div>';
      const ok = SE.ord.every((k, j) => k === j);
      return h + '<div class="fb ' + (ok ? 'bien' : 'mal') + '">' + (ok ? 'Le bon ordre.' : 'L\'ordre du cours :<ol>' + t.temps.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol>') + '</div>' + suite();
    }
    case 'pourquoi': {
      e.p = e.p || shuf(t.pq)[0];
      let h = sur('Pourquoi ? · ' + esc(t.titre)) + '<h3 class="ap-q">' + esc(e.p[0]) + '</h3>';
      if (!SE.pqVu) return h + '<textarea class="ap-texte" aria-label="Réponse (facultative)" placeholder="Explication libre (facultative)"></textarea><button class="btn btn-primary btn-plein" type="button" data-ap="pq-voir">Voir la réponse</button>';
      h += '<div class="tip"><b>Réponse.</b> ' + esc(e.p[1]) + '</div>';
      if (SE.pqNote == null) return h + '<div class="ap-vf"><button class="btn" type="button" data-ap="pq-note" data-v="1">Je l\'avais</button><button class="btn" type="button" data-ap="pq-note" data-v="0">À revoir</button></div>';
      return h + suite();
    }
    case 'pratique': {
      let h = sur('Pratique · ' + nomCh(t.ch)) + '<h3 class="ap-q">' + esc(t.titre) + '</h3>';
      if (!SE.pratique) return h + '<p>Mode de répétition</p><div class="choix2">'
        + '<button type="button" data-ap="pratique" data-v="reel"><b>Pratique réelle</b><span>Sur un partenaire ou à vide : 3 fois lentement, en nommant chaque temps</span></button>'
        + '<button type="button" data-ap="pratique" data-v="mental"><b>Répétition mentale</b><span>Yeux fermés, guidée étape par étape (environ une minute)</span></button></div>'
        + '<button class="lienbtn" type="button" data-ap="suite">Passer</button>';
      if (SE.pratique === 'reel') return h + '<ol class="pratique-l">' + t.temps.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol>'
        + '<div class="fois" role="group" aria-label="Répétitions faites">' + [1, 2, 3].map((n) => '<button type="button" data-ap="fois" data-v="' + n + '" aria-pressed="' + (SE.fois >= n) + '">' + n + (n === 1 ? 're' : 'e') + ' fois</button>').join('') + '</div>'
        + suite(SE.fois >= 3 ? 'Terminé' : 'Continuer');
      const M = SE.mental;
      return h + '<div class="mental"><p class="mental-n">' + (M && M.fini ? 'Répétition terminée' : 'Étape ' + ((M ? M.k : 0) + 1) + ' sur ' + (M ? M.etapes.length : 1)) + '</p><p class="mental-t" aria-live="polite">' + esc(M ? (M.fini ? 'Fin de la répétition. À refaire en pratique réelle.' : M.etapes[M.k]) : '') + '</p><div class="meter"><i></i></div>'
        + '<div class="btns"><button class="btn btn-sm" type="button" data-ap="m-pause">' + (M && M.pause ? 'Reprendre' : 'Pause') + '</button><button class="btn btn-sm" type="button" data-ap="m-suivant">Étape suivante</button>'
        + (voixDispo() ? '<button class="btn btn-sm" type="button" data-ap="m-voix" aria-pressed="' + !!(M && M.voix) + '">' + ICO.audio + 'Voix</button>' : '') + '</div></div>' + suite('Terminé');
    }
    case 'diag':
      return sur('Diagnostic express · ' + nomCh(t.ch)) + '<h3 class="ap-q">' + esc(t.titre) + '</h3><p>Réalisation possible maintenant, du début à la fin, sans vérifier.</p>'
        + '<div class="ap-diag"><button class="btn" type="button" data-ap="diag" data-v="2">Sue</button><button class="btn" type="button" data-ap="diag" data-v="1">Hésitante</button><button class="btn" type="button" data-ap="diag" data-v="0">Non sue</button></div>';
    case 'triage': {
      const ids = Object.keys(SE.diag), z = ids.filter((i) => SE.diag[i] === 0), u = ids.filter((i) => SE.diag[i] === 1), d = ids.filter((i) => SE.diag[i] === 2);
      const liste = z.concat(u).slice(0, FORMATS.veille.tech);
      return sur('Diagnostic terminé') + '<h3 class="ap-q">' + d.length + ' sue' + (d.length > 1 ? 's' : '') + ', ' + u.length + ' hésitante' + (u.length > 1 ? 's' : '') + ', ' + z.length + ' à apprendre</h3>'
        + (liste.length ? '<p>Ce soir, on ne travaille que celles-ci, les plus fragiles d\'abord :</p><ul class="ap-liste">' + liste.map((i) => '<li>' + esc(TECHS[i].titre) + (SE.diag[i] === 0 ? ' <span class="etat etat-due">à apprendre</span>' : '') + '</li>').join('') + '</ul>' : '<p>Tout semble su : le tirage blanc va le vérifier.</p>')
        + '<p class="sub petit">Puis un tirage blanc de 3 techniques, chronométré, comme demain.</p><button class="btn btn-primary btn-plein" type="button" data-ap="triage">Commencer</button>';
    }
    case 'antiseche': {
      const ts = scope(), faibles = ts.filter((x) => S.ap.faibles.includes(x.id) || (etat(x.id) && etat(x.id).b < 3));
      return sur('Antisèche') + '<h3 class="ap-q">L\'essentiel, à lire ou à écouter</h3><p class="sub">Dernière lecture, points faibles d\'abord.</p>'
        + antisecheHtml(faibles.length ? faibles.concat(ts.filter((x) => !faibles.includes(x))) : ts, '') + suite('Terminer');
    }
    case 'fin': return finHtml();
  }
  return suite();
}
function finHtml() {
  const ts = scope(), apres = maitrise(ts);
  const prochaine = Object.values(S.k).map((x) => String(x.d)).filter((d) => d > jour()).sort()[0];
  const faites = SE.faites.filter((f, i, a) => a.findIndex((x) => x.id === f.id) === i);
  return sur('Séance terminée') + '<h3 class="ap-q">' + SE.minutes + ' min · ' + pluriel(faites.length, 'technique') + ' récitée' + (faites.length > 1 ? 's' : '') + '</h3>'
    + '<div class="ap-maitrise"><span>Maîtrise de la sélection</span><b>' + SE.avant + ' % → ' + apres + ' %</b><div class="meter"><i style="width:' + apres + '%"></i></div></div>'
    + (SE.n ? '<p>' + SE.ok + ' réponse' + (SE.ok > 1 ? 's' : '') + ' juste' + (SE.ok > 1 ? 's' : '') + ' sur ' + SE.n + ' aux exercices.</p>' : '')
    + (faites.length ? '<ul class="ap-liste res-liste">' + faites.map((f) => '<li><span>' + esc((TECHS[f.id] || {}).titre || '') + '</span><b class="note n' + f.nb + '">' + f.nb + '/4</b></li>').join('') + '</ul>' : '')
    + (SE.type === 'veille' ? '<div class="tip"><b>Ce soir</b> : fin des révisions. <b>Demain matin</b> : rappel express de 15 minutes.</div>' : '')
    + (SE.type === 'matin' ? '<div class="tip"><b>Avant l\'examen</b> : une ou deux techniques en répétition mentale, sans relecture.</div>' : '')
    + '<p class="sub">' + (prochaine ? 'Prochaine révision prévue : ' + esc(dateFr(prochaine)) + '.' : '') + ' Pause conseillée : ' + Math.round(SE.F.pause[0] / 60 * 10) / 10 + ' min, loin de l\'écran.</p>'
    + '<div class="btns"><button class="btn" type="button" data-ap="agenda">' + ICO.agenda + (SE.type === 'veille' ? 'Rappel pour demain matin' : 'Rappel dans l\'agenda') + '</button><button class="btn btn-primary" type="button" data-ap="accueil">Nouvelle séance</button><a class="btn" href="#tirage">' + ICO.de + 'Tirage au sort</a></div>';
}
function rendreEtape() {
  const AP = $('v-apprendre');
  if (!SE) { apAccueil(); return; }
  if (SE.enPause) {
    AP.innerHTML = '<div class="ap-carte ap-pause"><p class="sur">Pause</p><p class="big ap-pause-t">' + mmss((SE.finPh - Date.now()) / 1000) + '</p><p>Pause sans écran.</p><button class="btn btn-primary btn-plein" type="button" data-ap="reprendre">Reprendre</button></div>';
    chrono();
    return;
  }
  const e = SE.etapes[SE.i] || { t: 'fin' };
  const total = SE.etapes.length - 1;
  AP.innerHTML = '<div class="ap-barre"><span class="ap-chrono">' + ICO.chrono + '<span class="ap-chrono-t"></span></span><span class="ap-pos">' + (e.t === 'fin' ? 'Bilan' : Math.min(SE.i + 1, total) + ' / ' + total) + '</span>'
    + (e.t === 'fin' ? '' : '<button class="lienbtn" type="button" data-ap="stop" aria-label="Arrêter la séance">Arrêter</button>') + '</div>'
    + '<div class="meter"><i style="width:' + Math.round(Math.min(SE.i, total) / Math.max(1, total) * 100) + '%"></i></div>'
    + '<div class="ap-carte">' + etapeHtml(e) + '</div>';
  monterAnimations(AP);
  chrono();
  if (e.t === 'pratique' && SE.pratique === 'mental') majBarreMental();
}
/* répétition mentale guidée : une étape à la fois, avance seule (et lue à voix haute si demandé) */
const dureeMental = (s) => Math.max(4500, Math.min(15000, String(s).length * 70));
function demarrerMental(t) {
  const etapes = ['Yeux fermés, respiration calme. La table, puis le patient.', 'Le patient : ' + t.patient, 'Le praticien : ' + t.praticien]
    .concat(t.mains.map((m) => 'Les mains. ' + m), t.temps.map((x, i) => 'Temps ' + (i + 1) + '. ' + x), ['Action : ' + t.action, 'Le geste en entier, d\'un seul trait.']);
  SE.mental = { etapes, k: 0, debut: Date.now(), pause: false, ecoule: 0, voix: false, fini: false };
  tickMental();
}
function tickMental() {
  clearInterval(MENTAL_T);
  MENTAL_T = setInterval(() => {
    const M = SE && SE.mental;
    if (!M) { clearInterval(MENTAL_T); return; }
    if (M.pause || M.fini) return;
    if (Date.now() - M.debut >= dureeMental(M.etapes[M.k])) etapeMentale(1);
    majBarreMental();
  }, 200);
}
function etapeMentale(pas) {
  const M = SE.mental;
  if (M.k + pas >= M.etapes.length) { M.fini = true; clearInterval(MENTAL_T); taire(); }
  else { M.k += pas; M.debut = Date.now(); if (M.voix) parler(M.etapes[M.k]); }
  const z = document.querySelector('.mental'); if (!z) return;
  z.querySelector('.mental-n').textContent = M.fini ? 'Répétition terminée' : 'Étape ' + (M.k + 1) + ' sur ' + M.etapes.length;
  z.querySelector('.mental-t').textContent = M.fini ? 'Fin de la répétition. À refaire en pratique réelle.' : M.etapes[M.k];
}
function majBarreMental() {
  const M = SE && SE.mental, i = document.querySelector('.mental .meter i');
  if (!M || !i) return;
  const p = M.fini ? 1 : (M.pause ? M.ecoule : Date.now() - M.debut) / dureeMental(M.etapes[M.k]);
  i.style.width = Math.min(100, p * 100) + '%';
}
function validerRappel(e) {
  const nb = noterTechnique(e.id, SE.sus);
  SE.valide = true; SE.nb = nb;
  noter(nb === 4);
  SE.faites.push({ id: e.id, nb });
  if (nb < 4 && SE.type === 'veille' && !SE.faibles.includes(e.id)) SE.faibles.push(e.id);
  if (nb < 4 && !e.suite && !e.reprise && !e.examen) {
    const t = TECHS[e.id], ajout = [];
    if (!SE.sus[1]) ajout.push({ t: 'qcm', id: e.id, k: 'prise', suite: true });
    if (!SE.sus[0]) ajout.push({ t: 'qcm', id: e.id, k: Math.random() < 0.5 ? 'patient' : 'praticien', suite: true });
    if (!SE.sus[2] && t.temps.length >= 3) ajout.push({ t: 'ordre', id: e.id, suite: true });
    if (!SE.sus[3]) ajout.push({ t: 'qcm', id: e.id, k: 'action', suite: true });
    if (SE.type !== 'matin') ajout.push({ t: 'pratique', id: e.id, suite: true });
    SE.etapes.splice(SE.i + 1, 0, ...ajout.filter((x) => x.t !== 'qcm' || genererQcm(t, x.k)));
    if (nb <= 2) { const iFin = SE.etapes.findIndex((x) => x.t === 'fin'); SE.etapes.splice(iFin < 0 ? SE.etapes.length : iFin, 0, { t: 'rappel', id: e.id, suite: true }); }
  }
}
function lancerVeille() {
  const ids = Object.keys(SE.diag);
  const liste = ids.filter((i) => SE.diag[i] === 0).concat(ids.filter((i) => SE.diag[i] === 1)).slice(0, FORMATS.veille.tech);
  const ajout = [];
  liste.forEach((id) => { if (SE.diag[id] === 0) ajout.push({ t: 'decouvrir', id }); ajout.push({ t: 'rappel', id }); });
  const ts = scope();
  shuf(ts).slice(0, Math.min(3, ts.length)).forEach((t) => ajout.push({ t: 'rappel', id: t.id, examen: true }));
  SE.etapes.splice(SE.i + 1, 0, ...ajout);
}
function rappelAgenda() {
  const matin = SE && SE.type === 'veille';
  const prochaine = matin ? jour(1) : (Object.values(S.k).map((x) => String(x.d)).filter((d) => d > jour()).sort()[0] || jour(1));
  const [y, m, dd] = prochaine.split('-').map(Number), now = new Date();
  const debut = matin ? new Date(y, m - 1, dd, 7, 0) : new Date(y, m - 1, dd, now.getHours(), now.getMinutes());
  const fin = new Date(debut.getTime() + (matin ? 15 : 12) * 60000);
  const t = (x) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const url = location.origin + location.pathname + (idOk(CH_URL) ? '?ch=' + CH_URL : ENTREE ? '?annee=' + ENTREE : '') + '#apprendre';
  const titre = matin ? 'Techniques T.O.G. : rappel du matin (15 min)' : 'Techniques T.O.G. : révision (10 min)';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EOPour les nuls//FR', 'BEGIN:VEVENT', 'UID:' + Date.now() + '-tog@eopourlesnuls', 'DTSTAMP:' + t(new Date()), 'DTSTART:' + t(debut), 'DTEND:' + t(fin),
    'SUMMARY:' + titre, 'DESCRIPTION:Séance guidée sur EOPour les nuls : ' + url, 'URL:' + url, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + titre, 'TRIGGER:-PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  a.download = 'revision-techniques.ics';
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  toast('Rappel téléchargé (fichier d\'agenda)');
}
function actionAp(a, b) {
  const e = SE ? SE.etapes[SE.i] : null;
  switch (a) {
    case 'duree': S.ap.duree = Number(b.dataset.v); save(); apAccueil(); return;
    case 'go': construireSeance(String(S.ap.duree)); return;
    case 'seance': if (b.dataset.v === 'examen') { examenBlanc(); return; } construireSeance(b.dataset.v); return;
    case 'accueil': SE = null; clearInterval(TIC); apAccueil(); return;
    case 'stop': terminer(); rendreEtape(); return;
    case 'suite': apSuivant(); return;
    case 'reprendre': reprendre(); return;
    case 'agenda': rappelAgenda(); return;
  }
  if (!e) return;
  switch (a) {
    case 'voir': SE.vu = true; break;
    case 'indice': SE.indice = true; break;
    case 'el': { const i = Number(b.dataset.i); SE.sus[i] = !SE.sus[i]; b.setAttribute('aria-pressed', String(SE.sus[i])); return; }
    case 'valider': validerRappel(e); break;
    case 'rep': {
      if (SE.rep != null) return;
      SE.rep = Number(b.dataset.i);
      const ok = e.q.o[SE.rep].ok;
      noter(ok);
      if (!ok && !e.reprise) SE.erreurs.push(e);
      break;
    }
    case 'vf': {
      if (SE.vfRep != null) return;
      SE.vfRep = b.dataset.v === '1';
      const ok = SE.vfRep === !!e.v[1];
      noter(ok);
      if (!ok && !e.reprise) SE.erreurs.push(e);
      break;
    }
    case 'ord': {
      SE.ord.push(Number(b.dataset.k));
      if (SE.ord.length === TECHS[e.id].temps.length) {
        SE.ordFini = true;
        const ok = SE.ord.every((k, j) => k === j);
        noter(ok);
        if (!ok && !e.reprise) SE.erreurs.push(e);
      }
      break;
    }
    case 'ord-retirer': SE.ord.splice(Number(b.dataset.j), 1); break;
    case 'pq-voir': SE.pqVu = true; break;
    case 'pq-note': SE.pqNote = b.dataset.v === '1'; noter(SE.pqNote); if (!SE.pqNote && !e.reprise) SE.erreurs.push(e); break;
    case 'pratique': SE.pratique = b.dataset.v; if (SE.pratique === 'mental') demarrerMental(TECHS[e.id]); break;
    case 'fois': SE.fois = Number(b.dataset.v) === SE.fois ? SE.fois - 1 : Number(b.dataset.v); break;
    case 'm-pause': {
      const M = SE.mental; if (!M || M.fini) return;
      if (M.pause) { M.pause = false; M.debut = Date.now() - M.ecoule; } else { M.pause = true; M.ecoule = Date.now() - M.debut; taire(); }
      b.textContent = M.pause ? 'Reprendre' : 'Pause';
      return;
    }
    case 'm-suivant': if (SE.mental && !SE.mental.fini) { SE.mental.pause = false; etapeMentale(1); } return;
    case 'm-voix': {
      const M = SE.mental; if (!M) return;
      M.voix = !M.voix; b.setAttribute('aria-pressed', String(M.voix));
      if (M.voix && !M.fini) { M.debut = Date.now(); parler(M.etapes[M.k]); } else taire();
      return;
    }
    case 'diag': SE.diag[e.id] = Number(b.dataset.v); apSuivant(); return;
    case 'triage': lancerVeille(); apSuivant(); return;
    default: return;
  }
  rendreEtape();
}

/* ---------- tirage au sort (#tirage) ---------- */
let TIR = null, TIC_TIR = 0;
function optionsTirage() {
  const seg = (nom, cle, vals) => '<div class="tir-opt"><span>' + nom + '</span><div class="seg" role="group" aria-label="' + nom + '">'
    + vals.map(([v, l]) => '<button type="button" data-tir="opt" data-cle="' + cle + '" data-v="' + v + '" aria-pressed="' + (String(S.tir[cle]) === String(v)) + '">' + l + '</button>').join('') + '</div></div>';
  return '<div class="tir-opts">' + seg('Techniques par tirage', 'n', [[1, '1'], [3, '3'], [5, '5']]) + seg('Chrono par technique', 'chrono', [[0, 'Libre'], [60, '1 min'], [120, '2 min'], [180, '3 min']])
    + seg('Tirage', 'prio', [['hasard', 'Au hasard'], ['faibles', 'Points faibles d\'abord']]) + seg('Fiche', 'fiche', [['cachee', 'Cachée : je passe'], ['visible', 'Visible : j\'interroge']]) + '</div>';
}
function rendreTirage() {
  const V = $('v-tirage');
  if (TIR) { V.innerHTML = tirageEnCours(); monterAnimations(V); majChronoTirage(); return; }
  const ts = scope(), dispo = S.tir.sac.filter((id) => ts.some((t) => t.id === id)).length;
  const hist = S.tir.hist.filter((x) => TECHS[x.id]).slice(0, 8);
  V.innerHTML = '<div class="pband"><p class="sur">Tirage au sort · comme à l\'examen pratique</p><h2>Tirer une technique au hasard</h2>'
    + '<p class="sub">Tirage parmi les chapitres choisis, sans répétition avant que toutes les techniques soient passées. En binôme : l\'un tire et lit la fiche, l\'autre réalise.</p>'
    + puces() + optionsTirage()
    + '<button class="btn btn-primary btn-plein tir-go" type="button" data-tir="tirer"' + (ts.length ? '' : ' disabled') + '>' + ICO.de + 'Tirer au sort</button>'
    + '<p class="sub petit">' + pluriel(ts.length, 'technique') + ' dans la sélection' + (S.tir.prio === 'hasard' && dispo ? ' · encore ' + dispo + ' avant que le tirage ne recommence' : '') + '.</p></div>'
    + (hist.length ? '<div class="pband"><h3 class="ap-h">Derniers tirages</h3><ul class="ap-liste res-liste">' + hist.map((x) => '<li><span>' + esc(TECHS[x.id].titre) + '</span>' + (x.nb == null ? '<b class="note">passée</b>' : '<b class="note n' + x.nb + '">' + x.nb + '/4</b>') + '</li>').join('') + '</ul></div>' : '');
}
function tirer(ids) {
  const ts = scope();
  if (!ts.length) return;
  let liste = ids;
  if (!liste) {
    const n = Math.min(S.tir.n, ts.length);
    if (S.tir.prio === 'faibles') {
      const poids = (t) => (nouvelle(t.id) ? 1.5 : Number(etat(t.id).b) || 0) - (due(t.id) ? 1 : 0) + Math.random() * 0.8;
      liste = ts.map((t) => [t.id, poids(t)]).sort((a, b) => a[1] - b[1]).slice(0, n).map((x) => x[0]);
    } else {
      const dispo = new Set(ts.map((t) => t.id));
      S.tir.sac = S.tir.sac.filter((id) => dispo.has(id));
      liste = [];
      while (liste.length < n) {
        if (!S.tir.sac.length) S.tir.sac = shuf([...dispo].filter((id) => !liste.includes(id)));
        if (!S.tir.sac.length) break;
        liste.push(S.tir.sac.shift());
      }
    }
  }
  TIR = { ids: liste, i: 0, res: [] };
  nouvelleTechniqueTirage();
  save();
  if (VUE === 'tirage') rendreTirage(); else location.hash = '#tirage';
}
function nouvelleTechniqueTirage() {
  Object.assign(TIR, { vu: S.tir.fiche === 'visible', devoile: false, sus: [false, false, false, false], valide: false, nb: null, sonne: false, reste: S.tir.chrono, fin: S.tir.chrono ? Date.now() + S.tir.chrono * 1000 : 0, pause: false });
  clearInterval(TIC_TIR);
  if (S.tir.chrono) TIC_TIR = setInterval(majChronoTirage, 500);
}
function majChronoTirage() {
  if (!TIR || !S.tir.chrono) return;
  const el = document.querySelector('.tir-chrono-t'); if (!el) return;
  const reste = TIR.pause ? TIR.reste : (TIR.fin - Date.now()) / 1000;
  if (reste <= 0 && !TIR.sonne && !TIR.valide) { TIR.sonne = true; vibrer(false); }
  el.textContent = reste > 0 ? mmss(reste) : 'Temps écoulé';
  el.parentNode.classList.toggle('fini', reste <= 0);
}
function examenBlanc() {
  S.tir.n = 3; S.tir.chrono = 120; S.tir.fiche = 'cachee'; S.tir.prio = 'hasard';
  tirer();
}
function tirageEnCours() {
  if (TIR.i >= TIR.ids.length) {
    clearInterval(TIC_TIR);
    const faits = TIR.res.filter((r) => r.nb != null), moyenne = faits.length ? faits.reduce((a, r) => a + r.nb, 0) / faits.length : 0;
    const manquees = TIR.res.filter((r) => r.nb != null && r.nb < 4).map((r) => r.id);
    return '<div class="pband tir-carte"><p class="sur">Tirage terminé</p><h2>' + (faits.length ? 'Moyenne : ' + moyenne.toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' / 4' : 'Aucune technique évaluée') + '</h2>'
      + '<ul class="ap-liste res-liste">' + TIR.res.map((r) => '<li><span>' + esc((TECHS[r.id] || {}).titre || '') + '</span>' + (r.nb == null ? '<b class="note">passée</b>' : '<b class="note n' + r.nb + '">' + r.nb + '/4</b>') + '</li>').join('') + '</ul>'
      + '<div class="btns"><button class="btn btn-primary" type="button" data-tir="tirer">' + ICO.de + 'Nouveau tirage</button>'
      + (manquees.length ? '<button class="btn" type="button" data-tir="refaire" data-ids="' + esc(manquees.join(',')) + '">Retirer les techniques manquées</button>' : '')
      + '<button class="btn" type="button" data-tir="fin">Terminer</button></div></div>';
  }
  const t = TECHS[TIR.ids[TIR.i]];
  if (!t) { TIR.i++; return tirageEnCours(); }
  return '<div class="pband tir-carte"><p class="sur">Technique ' + (TIR.i + 1) + ' sur ' + TIR.ids.length + ' · ' + esc(nomCh(t.ch)) + '</p><h2 class="tir-nom">' + esc(t.titre) + '</h2><p class="sub">' + esc(t.art) + '</p>'
    + (S.tir.chrono ? '<div class="tir-chrono">' + ICO.chrono + '<span class="tir-chrono-t">' + mmss(S.tir.chrono) + '</span><button class="btn btn-sm" type="button" data-tir="chrono">' + (TIR.pause ? 'Reprendre' : 'Pause') + '</button></div>' : '')
    + '<div class="tir-spoiler">' + spoilerHtml(t) + '</div><div class="tir-corps">' + corpsTirage(t) + '</div></div>';
}
/* Le média reste dans le volet supérieur, même quand on ouvre la fiche. */
function spoilerHtml(t) {
  const v = premium() && DIST.videos[t.id], video = aVideo(t) || (v && (v.id || lienOk(v.lien)));
  const anim = aAnim(t.id);
  if (!video && !anim && !idPost(t.padlet)) return '';
  if (!TIR.devoile) {
    return '<button type="button" class="spoiler" data-tir="devoiler"><span class="spoiler-fond" aria-hidden="true"></span><span class="spoiler-txt">' + ICO.oeil
      + '<b>' + (video ? 'Vidéo masquée' : anim ? 'Animation masquée' : 'Lien Padlet masqué') + '</b><small>Appuyer pour dévoiler</small></span></button>';
  }
  return '<div class="spoiler-ouvert">' + mediaHtml(t, true) + zoneVideo(t, false) + '</div>';
}
function corpsTirage(t) {
  if (!TIR.vu) {
    return '<p>Installation du patient, placement, réalisation, explication de l\'action.</p>'
      + '<button class="btn btn-primary btn-plein" type="button" data-tir="voir">' + ICO.oeil + 'Voir la fiche et m\'évaluer</button><button class="lienbtn" type="button" data-tir="passer">Passer cette technique</button>';
  }
  const h = ficheHtml(t, false);
  if (!TIR.valide) return h + grilleHtml(TIR.sus, 'tir') + '<button class="btn btn-primary btn-plein" type="button" data-tir="valider">Valider</button>';
  return h + bilanRappel(t.id, TIR.nb, TIR.sus, true) + '<button class="btn btn-primary btn-plein" type="button" data-tir="suivant">' + (TIR.i + 1 < TIR.ids.length ? 'Technique suivante' : 'Voir le résultat') + '</button>';
}
/* met à jour une seule partie de la carte : la vidéo dévoilée continue de jouer */
function majPartieTirage(classe, html) {
  const z = document.querySelector('#v-tirage .' + classe);
  if (!z) { rendreTirage(); return; }
  z.innerHTML = html;
  monterAnimations(z);
}
function actionTir(a, b) {
  switch (a) {
    case 'opt': { const cle = b.dataset.cle, v = b.dataset.v; S.tir[cle] = cle === 'n' || cle === 'chrono' ? Number(v) : v; save(); rendreTirage(); return; }
    case 'tirer': tirer(); return;
    case 'refaire': tirer(String(b.dataset.ids || '').split(',').filter((id) => TECHS[id])); return;
    case 'fin': TIR = null; clearInterval(TIC_TIR); rendreTirage(); return;
  }
  if (!TIR) return;
  const id = TIR.ids[TIR.i], t = TECHS[id];
  switch (a) {
    case 'voir':
      TIR.vu = true;
      if (!TIR.devoile && !aVideo(t) && aAnim(id)) {
        TIR.devoile = true;
        majPartieTirage('tir-spoiler', spoilerHtml(t));
      }
      majPartieTirage('tir-corps', corpsTirage(t));
      return;
    case 'devoiler': {
      TIR.devoile = true;
      majPartieTirage('tir-spoiler', spoilerHtml(t));
      const bt = document.querySelector('#v-tirage .tir-spoiler [data-act="video"]');
      if (bt && !aVideo(t)) jouerVideo(id, bt);
      return;
    }
    case 'el': { const i = Number(b.dataset.i); TIR.sus[i] = !TIR.sus[i]; b.setAttribute('aria-pressed', String(TIR.sus[i])); return; }
    case 'valider': {
      TIR.valide = true; TIR.nb = noterTechnique(id, TIR.sus); vibrer(TIR.nb === 4);
      TIR.res.push({ id, nb: TIR.nb });
      S.tir.hist.unshift({ id, nb: TIR.nb, j: jour() }); S.tir.hist = S.tir.hist.slice(0, 20); save();
      majPartieTirage('tir-corps', corpsTirage(t));
      return;
    }
    case 'chrono':
      if (TIR.pause) { TIR.pause = false; TIR.fin = Date.now() + TIR.reste * 1000; } else { TIR.pause = true; TIR.reste = Math.max(0, (TIR.fin - Date.now()) / 1000); }
      b.textContent = TIR.pause ? 'Reprendre' : 'Pause';
      majChronoTirage();
      return;
    case 'passer': TIR.res.push({ id, nb: null }); S.tir.hist.unshift({ id, nb: null, j: jour() }); S.tir.hist = S.tir.hist.slice(0, 20); save(); TIR.i++; nouvelleTechniqueTirage(); break;
    case 'suivant': TIR.i++; nouvelleTechniqueTirage(); break;
    default: return;
  }
  rendreTirage();
  $('vue').scrollIntoView({ block: 'start' });
}

/* ---------- admin : techniques, chapitres, vidéos (écrit par compte.js) ---------- */
function adminChapitres() {
  return '<div class="pband adm-ch"><h3 class="ap-h">Admin · chapitres</h3><p class="sub petit">Un nouveau polycopié ? Ajoutez son chapitre : il apparaît dans les parties du corps de cette page, pour son année. L\'accueil garde une seule ligne « Révision T.O.G. » par année.</p>'
    + '<ul class="adm-liste">' + CHAP.map((c) => '<li><span>' + esc((c.emoji ? c.emoji + ' ' : '') + c.nom) + ' · ' + anneeCh(c) + (c.cache ? ' · masqué' : '') + '</span><span class="btns"><button class="btn btn-sm" type="button" data-act="ch-modifier" data-ch="' + esc(c.id) + '">Modifier</button><button class="btn btn-sm" type="button" data-act="ch-cacher" data-ch="' + esc(c.id) + '">' + (c.cache ? 'Afficher' : 'Masquer') + '</button></span></li>').join('') + '</ul>'
    + '<button class="btn" type="button" data-act="ch-ajouter">' + ICO.plus + 'Ajouter un chapitre</button>'
    + '<h3 class="ap-h adm-pad-h">Admin · vidéos de l\'école</h3><p class="sub petit">' + pluriel(TECH.filter((t) => !t.masquee && aVideo(t)).length, 'technique') + ' avec la vidéo du Padlet de la promo. Une nouvelle vidéo publiée dans la section TOG d\'un Padlet ? Vérifiez ici et rattachez-la à sa technique.</p>'
    + '<button class="btn" type="button" data-act="ch-padlet">' + ICO.video + 'Vidéos du Padlet</button></div>';
}

/* ---------- admin : vidéos des Padlet de la promo (API publique de Padlet, lue au moment de vérifier) ---------- */
async function postsPadlet(tab, toutes) {
  let tout = [], suite = '';
  for (let g = 0; g < 30; g++) {
    const r = await fetch('https://padlet.com/api/10/wishes?wall_hashid=' + encodeURIComponent(tab.id) + '&page_start=' + encodeURIComponent(suite), { credentials: 'omit' });
    if (!r.ok) throw new Error('Padlet ne répond pas (' + r.status + ')');
    const j = await r.json();
    tout = tout.concat(Array.isArray(j.data) ? j.data : []);
    suite = j.meta && j.meta.next ? String(j.meta.next) : '';
    if (!suite) break;
    if (suite.includes('page_start=')) suite = new URL(suite, 'https://padlet.com').searchParams.get('page_start') || '';
  }
  return tout.map((w) => (w && w.attributes) || {}).filter((a) => toutes || a.wall_section_id === tab.section).map((a) => {
    const l = a.attachment_link || {}, m = /stream%2F([0-9a-f]{32})/.exec(l.embed_code || '');
    return { h: String(a.hashid || '').replace(/^post_/, ''), titre: String(a.subject || a.headline || 'Sans titre').replace(/\s+/g, ' ').trim(), sid: m ? m[1] : '', duree: Math.round((l.metadata && l.metadata.duration) || 0) };
  }).filter((p) => p.h && p.sid);
}
/* lien collé par l'admin (https://padlet.com/…/wish/<post>) : post cherché dans le Padlet connu qui a cette adresse */
async function trouverPost(lien) {
  const m = /^https:\/\/padlet\.com\/[^/?#]+\/[^/?#]+\/wish\/([A-Za-z0-9]+)/.exec(lien || '');
  if (!m) return null;
  for (const tab of Object.values(PAD.tableaux)) {
    if (!tab || !lienOk(tab.url) || !lien.startsWith(tab.url + '/')) continue;
    const p = (await postsPadlet(tab, true)).find((x) => x.h === m[1]);
    if (p) return p;
  }
  return null;
}
/* rapprochement titre du post / technique, pour proposer la bonne technique en premier */
const MOTS_VIDES = new Set(['mobilisation', 'mobilisations', 'technique', 'techniques', 'articulation', 'articulations', 'articulaire', 'avec', 'dans', 'pour', 'rapport', 'decubitus', 'position', 'musculaire', 'muscles']);
const motsDe = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/procubitus/g, 'ventral').split(/[^a-z0-9]+/).filter((x) => x.length > 3 && !MOTS_VIDES.has(x));
const proches = (p, ts) => { const a = new Set(motsDe(p.titre)); return ts.map((t) => ({ t, s: motsDe(t.titre + ' ' + t.art).filter((x) => a.has(x)).length })).sort((x, y) => y.s - x.s); };
async function videosPadlet() {
  const fin = '<div class="modal-btns"><button class="btn" type="button" data-fermer>Fermer</button></div>';
  ouvrirModal('<h3>Vidéos du Padlet</h3><p class="sub">Lecture des sections TOG des Padlet de la promo…</p>' + fin);
  let posts;
  try {
    posts = (await Promise.all(Object.entries(PAD.tableaux).map(async ([a, tab]) => (await postsPadlet(tab)).map((p) => Object.assign(p, { annee: a, lien: postPadlet(a, p.h) }))))).flat();
  } catch (e) {
    if (modal.open) ouvrirModal('<h3>Vidéos du Padlet</h3><p class="erreur">Padlet ne répond pas pour le moment. Réessayez dans quelques minutes.</p>' + fin);
    return;
  }
  if (!modal.open) return;
  const actives = TECH.filter((t) => !t.masquee);
  const sids = new Set(posts.map((p) => p.sid)), prises = new Set(actives.filter(aVideo).map((t) => t.padletVideo));
  const nouveaux = posts.filter((p) => !prises.has(p.sid));
  const parties = actives.filter((t) => aVideo(t) && !sids.has(t.padletVideo));
  const sans = actives.filter((t) => !aVideo(t));
  const anneeT = (t) => anneeCh(CHAP.find((c) => c.id === t.ch) || {});
  const choixTech = (p) => {
    const ts = actives.filter((t) => anneeT(t) === p.annee);
    const tri = proches(p, ts.filter((t) => !aVideo(t))).concat(proches(p, ts.filter(aVideo)));
    const meilleur = tri.length && tri[0].s > 0 && !aVideo(tri[0].t) ? tri[0].t.id : '';
    return '<select class="champ" data-pour="' + esc(p.sid) + '" aria-label="Technique de cette vidéo"><option value="">Choisir la technique…</option>'
      + tri.map(({ t }) => '<option value="' + esc(t.id) + '"' + (t.id === meilleur ? ' selected' : '') + '>' + esc(nomCh(t.ch) + ' · ' + t.titre + (aVideo(t) ? ' (a déjà une vidéo)' : '')) + '</option>').join('') + '</select>';
  };
  const parAnnee = Object.keys(PAD.tableaux).map((a) => a + ' : ' + pluriel(posts.filter((p) => p.annee === a).length, 'vidéo')).join(' · ');
  ouvrirModal('<h3>Vidéos du Padlet</h3><p class="sub">' + esc(parAnnee) + ' dans les sections TOG ; ' + pluriel(prises.size, 'technique') + ' en ont une.</p>'
    + (nouveaux.length
      ? '<h4 class="pad-h">' + (nouveaux.length > 1 ? nouveaux.length + ' vidéos à rattacher' : 'Une vidéo à rattacher') + '</h4><ul class="pad-liste">' + nouveaux.map((p) => '<li data-li="' + esc(p.sid) + '"><div class="pad-t"><b>' + esc(p.titre) + '</b><small>' + esc(p.annee) + (p.duree ? ' · ' + esc(dureeTxt(p.duree)) : '') + ' · <a href="' + esc(p.lien) + '" target="_blank" rel="noopener">voir sur Padlet</a></small></div>'
        + '<div class="pad-c">' + choixTech(p) + '<button class="btn btn-primary btn-sm" type="button" data-rattacher="' + esc(p.sid) + '">Rattacher</button></div></li>').join('') + '</ul>'
      : '<p class="fb bien">Toutes les vidéos des Padlet sont rattachées à leur technique.</p>')
    + (parties.length ? '<h4 class="pad-h">Plus sur le Padlet</h4><p class="sub petit">Ces vidéos ont été retirées du Padlet : leur lecteur ne marche plus.</p><ul class="pad-liste">' + parties.map((t) => '<li data-li="' + esc(t.id) + '"><div class="pad-t"><b>' + esc(t.titre) + '</b><small>' + esc(nomCh(t.ch)) + '</small></div><div class="pad-c"><button class="btn btn-sm" type="button" data-retirer="' + esc(t.id) + '">Retirer la vidéo</button></div></li>').join('') + '</ul>' : '')
    + (sans.length ? '<details class="pad-sans"><summary>' + pluriel(sans.length, 'technique') + ' sans vidéo de l\'école</summary><ul>' + sans.map((t) => '<li>' + esc(nomCh(t.ch) + ' · ' + t.titre) + '</li>').join('') + '</ul></details>' : '')
    + '<p class="sub petit">La fiche affiche le lecteur de Padlet : les fichiers restent sur Padlet. Pour changer la vidéo d\'une technique, collez le lien de son post dans «&nbsp;Modifier&nbsp;».</p>' + fin, (m) => {
    m.querySelectorAll('[data-rattacher]').forEach((b) => { b.onclick = async () => {
      const p = posts.find((x) => x.sid === b.dataset.rattacher), sel = m.querySelector('select[data-pour="' + CSS.escape(b.dataset.rattacher) + '"]');
      const id = sel && sel.value, t = id && TECHS[id];
      if (!p || !t) { toast('Choisissez la technique de cette vidéo'); return; }
      b.disabled = true; sel.disabled = true;
      const ok = await publier({ ['techniques.' + id]: Object.assign({}, DIST.techniques[id] || {}, { padlet: p.lien, padletVideo: p.sid, padletDuree: p.duree }) }, 'Vidéo rattachée à « ' + t.titre + ' »');
      const li = b.closest('li');
      if (ok && li) li.querySelector('.pad-c').innerHTML = '<span class="pad-ok">Rattachée à « ' + esc(t.titre) + ' »</span>';
      else { b.disabled = false; sel.disabled = false; }
    }; });
    m.querySelectorAll('[data-retirer]').forEach((b) => { b.onclick = async () => {
      const id = b.dataset.retirer; if (!TECHS[id]) return;
      b.disabled = true;
      const ok = await publier({ ['techniques.' + id]: Object.assign({}, DIST.techniques[id] || {}, { padlet: '', padletVideo: '' }) }, 'Vidéo retirée');
      if (ok) b.closest('.pad-c').innerHTML = '<span class="pad-ok">Retirée</span>'; else b.disabled = false;
    }; });
  });
}
async function publier(maj, message) {
  try {
    prendreDist(await C().enregistrerTechniques(maj));
    fusionner();
    rendre();
    toast(message);
    return true;
  } catch (e) {
    toast(msg(e, 'Enregistrement impossible'));
    return false;
  }
}
function editer(id, ch) {
  const t = id ? TECHS[id] : null;
  const v = t || { ch: ch || (chFixe() || CHAP[0] || {}).id, titre: '', art: '', type: 'Mobilisation', pos: 'dd', patient: '', praticien: '', mains: [], temps: [], action: '', pieges: [], variante: '', repere: '', resume: '', padlet: '' };
  const zone = (k, lab, n, aide) => '<label class="champ-lab" for="ed-' + k + '">' + lab + (aide ? ' <small>(' + aide + ')</small>' : '') + '</label><textarea class="champ" id="ed-' + k + '" rows="' + n + '">' + esc(Array.isArray(v[k]) ? v[k].join('\n') : v[k] || '') + '</textarea>';
  const champ = (k, lab, max, extra) => '<label class="champ-lab" for="ed-' + k + '">' + lab + '</label><input class="champ" id="ed-' + k + '" maxlength="' + max + '" value="' + esc(v[k] || '') + '"' + (extra || '') + '>';
  ouvrirModal('<h3>' + (t ? 'Modifier la technique' : 'Nouvelle technique') + '</h3><form id="ed" class="ed-form" novalidate>'
    + champ('titre', 'Titre', 120, ' required')
    + '<label class="champ-lab" for="ed-ch">Chapitre</label><select class="champ" id="ed-ch">' + CHAP.map((c) => '<option value="' + esc(c.id) + '"' + (c.id === v.ch ? ' selected' : '') + '>' + esc(c.nom) + '</option>').join('') + '</select>'
    + champ('art', 'Articulation ou structure', 120)
    + champ('groupe', 'Groupe dans la partie du corps <small>(intertitre de la liste, facultatif)</small>', 60, ' list="ed-groupes" placeholder="Ex. Sacro-iliaque, En décubitus latéral…"')
    + '<datalist id="ed-groupes">' + [...new Set(TECH.map((x) => x.groupe).filter(Boolean))].map((g) => '<option value="' + esc(g) + '">').join('') + '</datalist>'
    + champ('type', 'Type', 40, ' list="ed-types"') + '<datalist id="ed-types">' + TYPES.map((x) => '<option value="' + x + '">').join('') + '</datalist>'
    + '<label class="champ-lab" for="ed-pos">Installation du patient (pictogramme)</label><select class="champ" id="ed-pos">' + Object.entries(POSITIONS).map(([k, l]) => '<option value="' + k + '"' + (k === v.pos ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>'
    + zone('patient', 'Patient', 2) + zone('praticien', 'Praticien', 3) + zone('mains', 'Prises', 4, 'une par ligne') + zone('temps', 'Réalisation', 5, 'un temps par ligne, dans l\'ordre')
    + zone('action', 'Action', 2) + zone('pieges', 'Points d\'attention', 3, 'un par ligne') + zone('variante', 'Variante', 2) + zone('repere', 'Pour s\'en souvenir', 2) + zone('resume', 'Antisèche', 2, 'une ligne')
    + '<label class="champ-lab" for="ed-padlet">Vidéo de l\'école <small>(lien du post sur le Padlet de la promo : sa vidéo s\'affiche dans la fiche)</small></label><input class="champ" id="ed-padlet" type="url" placeholder="https://padlet.com/…/wish/…" value="' + esc(v.padlet || '') + '">'
    + '<p class="erreur" id="ed-err" role="alert" hidden></p>'
    + '<div class="modal-btns"><button class="btn btn-primary" type="submit">Enregistrer</button>'
    + (t && !t.ajoutee && t.modifiee && !t.masquee ? '<button class="btn" type="button" id="ed-orig">Rétablir la version d\'origine</button>' : '')
    + (t ? '<button class="btn' + (t.masquee ? '' : ' btn-danger') + '" type="button" id="ed-suppr">' + (t.ajoutee ? 'Supprimer la technique' : t.masquee ? 'Réafficher la technique' : 'Masquer la technique') + '</button>' : '')
    + '<button class="btn" type="button" data-fermer>Annuler</button></div></form>', (m) => {
    const val = (k) => m.querySelector('#ed-' + k).value;
    const liste = (k) => val(k).split('\n').map((x) => x.trim()).filter(Boolean);
    const err = (txt) => { const p = m.querySelector('#ed-err'); p.textContent = txt; p.hidden = false; };
    m.querySelector('#ed').onsubmit = async (ev) => {
      ev.preventDefault();
      const d = { titre: val('titre').trim(), ch: val('ch'), art: val('art').trim(), groupe: val('groupe').trim(), type: val('type').trim(), pos: val('pos'), patient: val('patient').trim(), praticien: val('praticien').trim(),
        mains: liste('mains'), temps: liste('temps'), action: val('action').trim(), pieges: liste('pieges'), variante: val('variante').trim(), repere: val('repere').trim(), resume: val('resume').trim(), padlet: val('padlet').trim() };
      if (!d.titre) return err('Indiquez un titre.');
      if (!d.temps.length) return err('Indiquez au moins un temps de réalisation.');
      if (d.padlet && (!lienOk(d.padlet) || !idPost(d.padlet))) return err('Indiquez le lien d’une publication Padlet.');
      const nid = t ? t.id : 'x-' + slug(d.titre) + '-' + Date.now().toString(36).slice(-4);
      const bouton = m.querySelector('[type="submit"]'); bouton.disabled = true;
      // vidéo de l'école : gardée si le lien n'a pas changé, sinon lue sur le post Padlet collé
      const avant = t ? t.padlet || '' : '';
      let pv = t && d.padlet === avant ? { padletVideo: t.padletVideo || '', padletDuree: t.padletDuree || 0 } : { padletVideo: '', padletDuree: 0 }, sansLecteur = false;
      if (d.padlet && d.padlet !== avant) {
        bouton.textContent = 'Lecture du post Padlet…';
        try { const p = await trouverPost(d.padlet); if (p) pv = { padletVideo: p.sid, padletDuree: p.duree }; } catch (e) {}
        sansLecteur = !pv.padletVideo;
      }
      Object.assign(d, pv);
      fermerModal();
      const fait = t ? 'Technique enregistrée' : 'Technique ajoutée';
      if (await publier({ ['techniques.' + nid]: d }, sansLecteur ? fait + ' ; sa vidéo s\'ouvrira sur Padlet' : fait)) { OUVERTES.add(nid); rendre(); }
    };
    const orig = m.querySelector('#ed-orig');
    if (orig) orig.onclick = () => confirmer('Rétablir la version d\'origine ?', 'Vos modifications de cette technique sont effacées pour tout le monde.', 'Rétablir', () => publier({ ['techniques.' + t.id]: null }, 'Version d\'origine rétablie'));
    const suppr = m.querySelector('#ed-suppr');
    if (suppr) suppr.onclick = () => {
      if (t.ajoutee) confirmer('Supprimer « ' + t.titre + ' » ?', 'La technique et sa vidéo sont effacées définitivement pour tout le monde.', 'Supprimer', async () => {
        if (DIST.videos[t.id]) { try { await C().retirerVideo(t.id); } catch (e) {} }
        publier({ ['techniques.' + t.id]: null }, 'Technique supprimée');
      });
      else if (t.masquee) { const o = Object.assign({}, DIST.techniques[t.id] || {}); delete o.supprime; fermerModal(); publier({ ['techniques.' + t.id]: Object.keys(o).length ? o : null }, 'Technique réaffichée'); }
      else confirmer('Masquer « ' + t.titre + ' » ?', 'Elle disparaît des fiches, des séances et du tirage pour tous les membres ; vous pourrez la réafficher.', 'Masquer', () => publier({ ['techniques.' + t.id]: Object.assign({}, DIST.techniques[t.id] || {}, { supprime: true }) }, 'Technique masquée'));
    };
  });
}
function editerChapitre(id) {
  const c = id ? CHAP.find((x) => x.id === id) : null;
  ouvrirModal('<h3>' + (c ? 'Modifier le chapitre' : 'Nouveau chapitre') + '</h3><form id="f-ch" novalidate>'
    + '<label class="champ-lab" for="ch-nom">Nom</label><input class="champ" id="ch-nom" maxlength="60" required value="' + esc(c ? c.nom : '') + '" placeholder="Ex. Hanche, Rachis lombaire…">'
    + '<label class="champ-lab" for="ch-emoji">Emoji</label><input class="champ" id="ch-emoji" maxlength="8" value="' + esc(c ? c.emoji || '' : '🤲') + '">'
    + '<label class="champ-lab" for="ch-annee">Année</label><select class="champ" id="ch-annee">' + ['P1', 'P2', 'P3', 'P4', 'P5'].map((a) => '<option' + ((c ? anneeCh(c) : (ENTREE || 'p2').toUpperCase()) === a ? ' selected' : '') + '>' + a + '</option>').join('') + '</select>'
    + '<label class="champ-lab" for="ch-partie">Partie du corps <small>(pour réviser plusieurs chapitres ensemble)</small></label><input class="champ" id="ch-partie" maxlength="40" list="ch-parties" value="' + esc(c ? nomPartie(partieCh(c)) : '') + '" placeholder="Ex. Hanche, Rachis cervical…"><datalist id="ch-parties">' + [...new Set(Object.values(PARTIES).concat(CHAP.map((x) => nomPartie(partieCh(x)))))].map((p) => '<option value="' + esc(p) + '">').join('') + '</datalist>'
    + '<label class="champ-lab" for="ch-source">Source <small>(facultatif)</small></label><input class="champ" id="ch-source" maxlength="120" value="' + esc(c ? c.source || '' : '') + '" placeholder="Ex. Polycopié Hanche">'
    + '<p class="erreur" id="ch-err" role="alert" hidden></p>'
    + '<div class="modal-btns"><button class="btn btn-primary" type="submit">Enregistrer</button><button class="btn" type="button" data-fermer>Annuler</button></div></form>', (m) => {
    m.querySelector('#f-ch').onsubmit = async (ev) => {
      ev.preventDefault();
      const nom = m.querySelector('#ch-nom').value.trim(), emoji = m.querySelector('#ch-emoji').value.trim(), source = m.querySelector('#ch-source').value.trim(), annee = m.querySelector('#ch-annee').value;
      const libPartie = m.querySelector('#ch-partie').value.trim() || nom;
      const partie = Object.keys(PARTIES).find((k) => norm(PARTIES[k]) === norm(libPartie)) || (CHAP.find((x) => norm(nomPartie(partieCh(x))) === norm(libPartie)) || {}).partie || slug(libPartie);
      if (!nom) { const p = m.querySelector('#ch-err'); p.textContent = 'Indiquez un nom.'; p.hidden = false; return; }
      let nid = c ? c.id : slug(nom);
      if (!c) { let k = 2; const base = nid; while (CHAP.some((x) => x.id === nid)) nid = base + '-' + k++; }
      const liste = (DIST.chapitres || []).filter((x) => x && idOk(x.id) && x.id !== nid);
      const ancien = (DIST.chapitres || []).find((x) => x && x.id === nid) || {};
      liste.push(Object.assign({}, ancien, { id: nid, nom, emoji, source, annee, partie, cache: !!(c && c.cache) }));
      fermerModal();
      if (await publier({ chapitres: liste }, c ? 'Chapitre enregistré' : 'Chapitre ajouté') && !c) ajouterAuCatalogue({ id: nid, nom, emoji, annee });
    };
  });
}
async function cacherChapitre(id) {
  const c = CHAP.find((x) => x.id === id); if (!c) return;
  const liste = (DIST.chapitres || []).filter((x) => x && idOk(x.id) && x.id !== id);
  const ancien = (DIST.chapitres || []).find((x) => x && x.id === id) || { id };
  liste.push(Object.assign({}, ancien, { id, cache: !c.cache }));
  publier({ chapitres: liste }, c.cache ? 'Chapitre affiché' : 'Chapitre masqué pour les membres');
}
/* nouveau chapitre : il apparaît dans la page T.O.G. de son année. L'accueil n'a qu'une ligne « Révision T.O.G. » par année :
   celle de outils.js pour P1 et P2, ajoutée ici au catalogue publié pour une autre année. */
const LIGNES_ANNEE = { p1: 'tog-p1', p2: 'tog' };
async function ajouterAuCatalogue(c) {
  const annee = String(c.annee || 'P2').toLowerCase();
  if (LIGNES_ANNEE[annee]) { toast('Chapitre ajouté : il apparaît dans « Révision T.O.G. » de ' + annee.toUpperCase()); return; }
  try {
    const cat = await C().chargerCatalogue();
    if (!cat) { toast('Publiez une fois l\'organisation (Admin ▸ Organisation) pour voir la ligne T.O.G. de ' + annee.toUpperCase() + ' sur l\'accueil'); return; }
    const id = 'tog-' + annee;
    if (cat.outils[id]) return;
    const ref = Object.values(cat.outils).find((o) => o && o.annee === annee && cat.matieres.some((m) => m.id === o.matiere && m.nom === 'T.O.G.')) || {};
    let mat = cat.matieres.find((x) => x.id === ref.matiere) || cat.matieres.find((x) => x.annee === annee && x.nom === 'T.O.G.');
    if (!mat) { mat = { id: 'm-' + annee + '-t-o-g', annee, nom: 'T.O.G.', emoji: '🤲', complet: 'Palpation, mobilisation et TOG', prof: 'M. Alcoulombre' }; cat.matieres.push(mat); }
    cat.outils[id] = { perso: true, type: 'tog', titre: 'Révision T.O.G.', emoji: '🤲', annee, matiere: mat.id, description: '', cache: false };
    await C().enregistrerCatalogue(cat);
    toast('Chapitre ajouté ; « Révision T.O.G. » apparaît sur l\'accueil (' + annee.toUpperCase() + ' › T.O.G.)');
  } catch (e) {
    toast(msg(e, 'Chapitre ajouté ; ligne de l\'accueil à placer dans Admin ▸ Organisation'));
  }
}

/* vidéo envoyée par l'admin : compressée ici (480p, environ 4 Mo par minute), puis découpée et envoyée par compte.js */
const TYPES_ENREG = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
const erreurCode = (code) => Object.assign(new Error(code), { code });
function infosVideo(fichier) {
  return new Promise((ok, ko) => {
    const v = document.createElement('video'), url = URL.createObjectURL(fichier);
    v.preload = 'metadata'; v.muted = true; v.playsInline = true;
    v.onloadedmetadata = () => { URL.revokeObjectURL(url); ok({ duree: v.duration, l: v.videoWidth, h: v.videoHeight }); };
    v.onerror = () => { URL.revokeObjectURL(url); ko(erreurCode('app/video-illisible')); };
    v.src = url;
  });
}
/* à appeler pendant le clic : la lecture avec le son n'est permise qu'après un geste de l'utilisateur */
function preparerVideo(fichier, infos, prog, controle) {
  if (/^video\/(mp4|webm)$/.test(fichier.type) && fichier.size <= 8e6) return Promise.resolve({ blob: fichier, duree: isFinite(infos.duree) ? infos.duree : 0 }); // déjà légère et lisible partout
  let type = null;
  try { type = window.MediaRecorder && MediaRecorder.isTypeSupported ? TYPES_ENREG.find((x) => MediaRecorder.isTypeSupported(x)) : null; } catch (e) { type = null; }
  const cv = document.createElement('canvas');
  if (!type || !cv.captureStream) return Promise.reject(erreurCode('app/video-navigateur'));
  if (isFinite(infos.duree) && infos.duree > 300) return Promise.reject(erreurCode('app/video-longue'));
  const url = URL.createObjectURL(fichier), v = document.createElement('video');
  v.playsInline = true; v.preload = 'auto'; v.src = url;
  const AC = window.AudioContext || window.webkitAudioContext, ac = AC ? new AC() : null;
  let dest = null;
  if (ac) { try { const src = ac.createMediaElementSource(v); dest = ac.createMediaStreamDestination(); src.connect(dest); } catch (e) { dest = null; } }
  const l = infos.l || 854, hh = infos.h || 480, k = Math.min(1, 854 / Math.max(l, hh));
  cv.width = Math.max(2, Math.round(l * k / 2) * 2); cv.height = Math.max(2, Math.round(hh * k / 2) * 2);
  const ctx = cv.getContext('2d'), flux = cv.captureStream(30);
  if (dest) dest.stream.getAudioTracks().forEach((p) => flux.addTrack(p));
  const duree = isFinite(infos.duree) && infos.duree > 0 ? infos.duree : 60;
  const debit = Math.max(350000, Math.min(800000, Math.round(8e6 * 8 / duree) - 64000));
  const rec = new MediaRecorder(flux, { mimeType: type, videoBitsPerSecond: debit, audioBitsPerSecond: 64000 });
  const parts = [];
  rec.ondataavailable = (e) => { if (e.data && e.data.size) parts.push(e.data); };
  return new Promise((ok, ko) => {
    let fini = false, demarre = false;
    const nettoyer = () => { document.removeEventListener('visibilitychange', vis); try { v.pause(); } catch (e) {} URL.revokeObjectURL(url); if (ac) ac.close().catch(() => {}); };
    // onglet caché : on met en pause, sinon les images manqueraient
    const vis = () => { if (fini) return; if (document.hidden) { v.pause(); if (rec.state === 'recording') rec.pause(); } else { if (rec.state === 'paused') rec.resume(); v.play().catch(() => {}); } };
    document.addEventListener('visibilitychange', vis);
    const echec = (code) => { if (fini) return; fini = true; try { if (rec.state !== 'inactive') rec.stop(); } catch (e) {} nettoyer(); ko(erreurCode(code)); };
    controle.arreter = () => echec('annule');
    rec.onstop = () => { if (!fini || controle.annule) return; nettoyer(); ok({ blob: new Blob(parts, { type: type.split(';')[0] }), duree: isFinite(v.duration) && v.duration > 0 ? v.duration : duree }); };
    const dessiner = () => {
      if (fini) return;
      ctx.drawImage(v, 0, 0, cv.width, cv.height);
      if (isFinite(v.duration) && v.duration > 0) prog(Math.min(1, v.currentTime / v.duration));
      if (!v.ended) { if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(dessiner); else requestAnimationFrame(dessiner); }
    };
    v.addEventListener('playing', () => { if (demarre || fini) return; demarre = true; try { rec.start(1000); } catch (e) { echec('app/video-navigateur'); return; } dessiner(); });
    v.onended = () => { if (fini) return; fini = true; ctx.drawImage(v, 0, 0, cv.width, cv.height); setTimeout(() => { try { rec.stop(); } catch (e) {} }, 200); };
    v.onerror = () => echec('app/video-illisible');
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    v.play().catch(() => echec('app/video-illisible'));
  });
}
function modalVideo(id) {
  const t = TECHS[id]; if (!t) return;
  let fichier = null, infos = null;
  const controle = { annule: false, arreter: null };
  ouvrirModal('<h3>Vidéo : ' + esc(t.titre) + '</h3><p>Choisissez la vidéo (téléphone ou ordinateur). Elle est compressée ici, en 480p, puis envoyée : la préparation dure à peu près la durée de la vidéo. Gardez cet onglet affiché pendant ce temps. Conseil : 2 minutes au plus.</p>'
    + '<button class="btn" type="button" id="v-choisir">' + ICO.video + 'Choisir une vidéo</button><p class="sub" id="v-info"></p>'
    + '<div class="meter" id="v-barre" hidden><i></i></div><p class="sub" id="v-etat" aria-live="polite"></p>'
    + '<div class="modal-btns"><button class="btn btn-primary" type="button" id="v-go" disabled>Préparer et envoyer</button><button class="btn" type="button" id="v-annuler">Annuler</button></div>', (m) => {
    const info = m.querySelector('#v-info'), etatV = m.querySelector('#v-etat'), barre = m.querySelector('#v-barre'), go = m.querySelector('#v-go');
    const avancer = (txt, p) => { etatV.textContent = txt + ' ' + Math.round(p * 100) + ' %'; barre.hidden = false; barre.firstChild.style.width = Math.round(p * 100) + '%'; };
    m.querySelector('#v-choisir').onclick = () => {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'video/*';
      inp.onchange = async () => {
        fichier = inp.files[0] || null; if (!fichier) return;
        go.disabled = true; info.textContent = 'Lecture de la vidéo…';
        try {
          infos = await infosVideo(fichier);
          const leger = /^video\/(mp4|webm)$/.test(fichier.type) && fichier.size <= 8e6;
          info.textContent = fichier.name + ' · ' + tailleMo(fichier.size) + (isFinite(infos.duree) ? ' · ' + mmss(infos.duree) : '') + (leger ? ' · envoyée telle quelle' : isFinite(infos.duree) ? ' · environ ' + tailleMo(Math.min(8e6, infos.duree * 1e5)) + ' après compression' : '');
          go.disabled = false;
        } catch (e) { info.textContent = msg(e, 'Vidéo illisible'); }
      };
      inp.click();
    };
    go.onclick = () => {
      if (!fichier || !infos) return;
      go.disabled = true; m.querySelector('#v-choisir').disabled = true; modal.dataset.occupe = '1';
      avancer('Préparation…', 0);
      preparerVideo(fichier, infos, (p) => avancer('Préparation…', p), controle)
        .then(({ blob, duree }) => {
          if (blob.size > 38e6) throw erreurCode('app/video-lourde');
          avancer('Envoi…', 0);
          return C().envoyerVideo(t.id, blob, { duree, nom: fichier.name }, (p) => avancer('Envoi…', p));
        })
        .then(async () => {
          try { prendreDist(await C().chargerTechniques()); } catch (e) {}
          delete modal.dataset.occupe; fermerModal(); fusionner(); OUVERTES.add(t.id); rendre();
          toast('Vidéo ajoutée');
        })
        .catch((e) => {
          delete modal.dataset.occupe;
          if (e && e.code === 'annule') return;
          etatV.textContent = msg(e, 'Envoi impossible'); go.disabled = false; m.querySelector('#v-choisir').disabled = false;
        });
    };
    m.querySelector('#v-annuler').onclick = () => {
      if (controle.arreter && modal.dataset.occupe) { controle.annule = true; controle.arreter(); }
      delete modal.dataset.occupe; fermerModal();
    };
  });
}
function modalLien(id) {
  const t = TECHS[id]; if (!t) return;
  const actuel = (DIST.videos[id] || {}).lien || '';
  ouvrirModal('<h3>Lien vidéo : ' + esc(t.titre) + '</h3><p>Une vidéo de plus, hébergée ailleurs : YouTube (même non répertoriée) et Google Drive s\'affichent dans la page ; les autres liens (Vimeo…) s\'ouvrent dans un nouvel onglet. La vidéo de l\'école (Padlet de la promo) se règle dans «&nbsp;Modifier&nbsp;».</p>'
    + '<form id="f-lien" novalidate><label class="champ-lab" for="l-url">Adresse de la vidéo</label><input class="champ" id="l-url" type="url" placeholder="https://…" value="' + esc(actuel) + '"><p class="erreur" id="l-err" role="alert" hidden></p>'
    + '<div class="modal-btns"><button class="btn btn-primary" type="submit">Enregistrer</button><button class="btn" type="button" data-fermer>Annuler</button></div></form>', (m) => {
    m.querySelector('#f-lien').onsubmit = async (ev) => {
      ev.preventDefault();
      const url = m.querySelector('#l-url').value.trim(), p = m.querySelector('#l-err');
      if (!lienOk(url)) { p.textContent = 'Collez une adresse complète, commençant par https://'; p.hidden = false; return; }
      fermerModal();
      try { await C().lierVideo(t.id, url); prendreDist(await C().chargerTechniques()); fusionner(); rendre(); toast('Lien enregistré'); }
      catch (e) { toast(msg(e, 'Enregistrement impossible')); }
    };
  });
}
function action(a, b) {
  const id = b.dataset.id;
  switch (a) {
    case 'entrainer': construireSeance('une', id); return;
    case 'video': jouerVideo(id, b); return;
    case 'support': changerSupport(TECHS[id], b); return;
    case 'pvid': if (TECHS[id] && aVideo(TECHS[id])) b.outerHTML = cadrePadlet(TECHS[id]); return;
    case 'ch-padlet': if (ADMIN) videosPadlet(); return;
    case 'envoyer': modalVideo(id); return;
    case 'lier': modalLien(id); return;
    case 'retirer': confirmer('Retirer la vidéo ?', 'Elle disparaît pour tous les membres. Une vidéo envoyée est effacée définitivement.', 'Retirer', async () => {
      try { await C().retirerVideo(id); prendreDist(await C().chargerTechniques()); fusionner(); rendre(); toast('Vidéo retirée'); }
      catch (e) { toast(msg(e, 'Suppression impossible')); }
    }); return;
    case 'modifier': editer(id); return;
    case 'ajouter': editer(null, b.dataset.ch); return;
    case 'ch-ajouter': editerChapitre(null); return;
    case 'ch-modifier': editerChapitre(b.dataset.ch); return;
    case 'ch-cacher': cacherChapitre(b.dataset.ch); return;
    case 'ecouter': {
      const lab = b.querySelector('span');
      if (voixDispo() && speechSynthesis.speaking) { taire(); if (lab) lab.textContent = 'Écouter l\'antisèche'; return; }
      const zone = b.previousElementSibling; if (!zone) return;
      parler(zone.innerText.replace(/→/g, ', puis ').replace(/\s+/g, ' '), () => { if (lab && lab.isConnected) lab.textContent = 'Écouter l\'antisèche'; });
      if (lab) lab.textContent = 'Arrêter la lecture';
    }
  }
}

/* ---------- clics (délégués) ---------- */
document.addEventListener('click', (ev) => {
  if (ev.target.closest('#modal')) return;
  const b = ev.target.closest('[data-tech],[data-act],[data-annee],[data-partie],[data-fiche],[data-ap],[data-tir]');
  if (!b || b.disabled) return;
  if (b.dataset.tech) basculerTechnique(b.dataset.tech);
  else if (b.dataset.annee) basculerAnnee(b.dataset.annee);
  else if (b.dataset.partie) basculerPartie(b.dataset.partie);
  else if (b.dataset.fiche) { S.vueFiche = b.dataset.fiche; save(); rendreTechniques(); }
  else if (b.dataset.act) action(b.dataset.act, b);
  else if (b.dataset.ap) actionAp(b.dataset.ap, b);
  else if (b.dataset.tir) actionTir(b.dataset.tir, b);
});

/* ---------- démarrage ---------- */
fusionner();
route();
let generation = 0;
window.addEventListener('compte-pret', async () => {
  const chargement = ++generation;
  const avaitVideos = ADMIN || Object.keys(DIST.padlet).length || Object.keys(DIST.videos).length;
  ADMIN = false;
  if (avaitVideos) {
    for (const id of Object.keys(URLS)) { URL.revokeObjectURL(URLS[id]); delete URLS[id]; }
    prendreDist(DIST, false);
    fusionner();
    for (const vue of VUES) $('v-' + vue).replaceChildren();
    route();
  }
  // état plus récent venu du compte (autre appareil)
  const s = lireS();
  if (s ? (Number(s.t) || 0) > (Number(S.t) || 0) : S.t) { S = s || {}; normaliser(); } // rien : remis à zéro sur un autre appareil
  const Cp = C();
  if (Cp) {
    const [admin, d] = await Promise.all([Promise.resolve().then(() => Cp.estAdmin()).catch(() => false), Promise.resolve().then(() => Cp.chargerTechniques()).catch(() => ({}))]);
    if (chargement !== generation) return;
    ADMIN = !!admin;
    prendreDist(d);
    // Première ouverture en bêta avant l'import automatique. Seule une lecture Premium
    // autorisée par le serveur peut signaler que le document n'existe pas encore.
    if (premium() && d.initialiserPadlet) {
      const listes = await Promise.all(Object.values(PAD.tableaux).map((tab) => postsPadlet(tab).catch(() => [])));
      if (chargement !== generation || !premium()) return;
      for (const p of listes.flat()) DIST.padlet[p.h] = { video: p.sid, duree: p.duree };
    }
    try {
      const cat = await Cp.catalogueOuverture(), f = new Set();
      for (const a of ['P1', 'P2', 'P3', 'P4', 'P5']) if (cat && (await Cp.verrousFermes(cat, a === 'P1' ? 'tog-p1' : a === 'P2' ? 'tog' : 'tog-' + a.toLowerCase())).length) f.add(a);
      if (chargement !== generation) return;
      FERMEES = f;
    } catch (e) {}
  }
  if (chargement !== generation) return;
  fusionner();
  publierMaitrise();
  if ((!SE && !TIR) || avaitVideos || premium()) route();
});
})();
