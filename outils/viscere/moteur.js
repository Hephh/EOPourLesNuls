/* Moteur commun des modules viscéraux (duodénum, estomac…) : parcours, fiche en blocs, cartes, quiz,
   et, si la page les contient, lexique et carte clinique de l'abdomen.
   La page charge ses données (ex. duodenum/donnees.js → window.DUODENUM), pose window.MODULE = ces données,
   puis charge ce fichier. Tout le reste est lu dans la page :
   - vues : <section class="dview" id="v-…"> (onglets .mtabs a[data-v]) ; data-ch = catégorie masquable ;
   - blocs à comprendre : <article class="dbloc" id="…" data-ch="…"> avec <button class="compris" data-b="…"> ;
   - parcours : stations <a class="stn" data-i="0…3"> d'un tracé #rt-prog (leur cercle est posé sur le tracé).
   Progression détaillée sur l'appareil (localStorage = id du module) ; chaque question corrigée passe par
   ../compte.js (window.Compte) : « À revoir », « Mes erreurs », maîtrise par catégorie, score, activité du jour. */
(function () {
'use strict';
const D = window.MODULE;
const ID = D.id;
const KEY = D.id;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const shuf = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const pl = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const R = window.Reglages;
const doux = () => (RM.matches ? 'auto' : 'smooth');

/* ---------- catégories masquées par l'admin (Admin ▸ Organisation) ---------- */
let MASQ = new Set();
function lireMasques(c) { MASQ = new Set((c && c.masques && Array.isArray(c.masques[ID])) ? c.masques[ID] : []); }
try { lireMasques(JSON.parse(localStorage.getItem('catalogue') || 'null')); } catch (e) {}
const visible = (ch) => !MASQ.has(ch);
const BLOCS_TOUS = [...document.querySelectorAll('button.compris')].map((b) => { const a = b.closest('.dbloc'); return { id: b.dataset.b, ch: a ? a.dataset.ch : '' }; });
const blocs = () => BLOCS_TOUS.filter((b) => visible(b.ch)).map((b) => b.id);
const cartes = () => D.cartes.filter((c) => visible(c.ch));
const questions = () => D.quiz.filter((q) => visible(q.ch));
const CARTE = Object.fromEntries(D.cartes.map((c) => [c.id, c]));
const QUEST = Object.fromEntries(D.quiz.map((q) => [q.id, q]));
const QN = () => Math.min(20, questions().length);
const VUES = [...document.querySelectorAll('.dview')].map((s) => s.id.slice(2));
const vueDe = (id) => { const el = id && document.getElementById(id); const v = el && el.closest('.dview'); return v ? v.id.slice(2) : null; };

function appliquerMasques() {
  document.querySelectorAll('[data-ch]').forEach((el) => { if (!el.classList.contains('dview')) el.hidden = !visible(el.dataset.ch); });
  document.querySelectorAll('.mtabs a').forEach((a) => { const v = $('v-' + a.dataset.v); a.hidden = !!(v && v.dataset.ch && !visible(v.dataset.ch)); });
}

/* ---------- état (sur l'appareil) ---------- */
const S = { b: [], known: [], rev: [], cpos: 0, order: null, qbest: null, qn: null, qdone: false, ap: null };
try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (r && typeof r === 'object') Object.assign(S, r); } catch (e) {}
const ids = (a, ok) => (Array.isArray(a) ? [...new Set(a.filter((x) => typeof x === 'string' && ok(x)))] : []);
S.b = ids(S.b, (x) => BLOCS_TOUS.some((b) => b.id === x));
S.known = ids(S.known, (x) => !!CARTE[x]);
S.rev = ids(S.rev, (x) => !!CARTE[x]);
if (!Array.isArray(S.order) || S.order.length !== D.cartes.length || S.order.some((x) => !CARTE[x])) S.order = null;
let apresSave = () => {}; // fixé par le mode apprentissage : maîtrise publiée, synchronisation avec le compte
const save = () => { S.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} try { apresSave(); } catch (e) {} };

let toastT = 0;
function toast(m) { const t = $('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }
function vibrer(ok) { try { if (R && R.lire().vibrations !== false && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ok ? 30 : [60, 40, 60]); } catch (e) {} }

/* ---------- parcours ---------- */
const prog = $('rt-prog');
const ST = [...document.querySelectorAll('.stn')].sort((a, b) => a.dataset.i - b.dataset.i).map((s) => { const c = s.querySelector('circle'); return [+c.getAttribute('cx'), +c.getAttribute('cy')]; });
let TL = 0, SL = null;
function mesurer() {
  try {
    TL = prog.getTotalLength(); if (!TL) return;
    SL = ST.map(([x, y]) => { let b = 0, bd = Infinity; for (let i = 0; i <= 400; i++) { const l = TL * i / 400, p = prog.getPointAtLength(l), d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; b = l; } } return b; });
  } catch (e) { SL = null; }
}
function etapes() {
  const B = blocs(), C = cartes(), n = QN();
  const f = S.b.filter((x) => B.includes(x)).length;
  const vues = C.filter((c) => S.known.includes(c.id) || S.rev.includes(c.id)).length, toutes = vues >= C.length;
  const arev = C.filter((c) => S.rev.includes(c.id)).length;
  return [
    { done: f >= B.length, st: f + '/' + B.length + ' blocs compris' },
    { done: toutes, st: vues + '/' + C.length + ' cartes vues' },
    { done: !!S.qdone, st: S.qbest == null ? 'pas encore fait' : 'meilleur score : ' + S.qbest + '/' + (S.qn || n) },
    { done: toutes && !!S.qdone && !arev, st: arev ? pl(arev, 'carte') + ' à revoir' : 'rien à revoir pour le moment' }
  ];
}
const GO = [['Commencer : la fiche', '#fiche'], ['Continuer : les cartes', '#cartes'], ['Continuer : le quiz', '#quiz'], ['Reprendre les cartes à revoir', '#cartes']];
function dessinerParcours() {
  if (!prog) return;
  const s = etapes(), cur = s.findIndex((x) => !x.done);
  s.forEach((x, i) => {
    const st0 = $('st' + i); if (st0) st0.textContent = x.st;
    const r = $('row' + i); if (r) { r.classList.toggle('done', x.done); r.classList.toggle('cur', i === cur); }
    const st = document.querySelector('.stn[data-i="' + i + '"]'); if (st) st.classList.toggle('done', x.done);
  });
  if (!SL) mesurer();
  if (SL) {
    const len = cur < 0 ? TL : SL[cur];
    prog.style.strokeDasharray = len + ' ' + (TL + 40);
    const p = cur < 0 ? prog.getPointAtLength(TL) : { x: ST[cur][0], y: ST[cur][1] };
    $('tok').style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)';
  }
  const go = $('go');
  if (cur < 0) { go.textContent = 'Parcours terminé : refaire le quiz'; go.setAttribute('href', '#quiz'); go.dataset.rev = ''; go.dataset.redo = '1'; }
  else { go.textContent = cur === 0 && S.b.length ? 'Continuer : la fiche' : GO[cur][0]; go.setAttribute('href', GO[cur][1]); go.dataset.rev = cur === 3 ? '1' : ''; go.dataset.redo = ''; }
}

/* ---------- blocs « J'ai compris » (dans une ou plusieurs vues) ---------- */
function dessinerFiche() {
  const B = blocs(), n = S.b.filter((x) => B.includes(x)).length;
  document.querySelectorAll('.fcount').forEach((el) => { el.textContent = n + '/' + B.length; });
  document.querySelectorAll('.fbar').forEach((el) => { el.style.width = (B.length ? n / B.length * 100 : 0) + '%'; });
  document.querySelectorAll('button.compris').forEach((b) => { const on = S.b.includes(b.dataset.b); b.classList.toggle('fait', on); b.setAttribute('aria-pressed', String(on)); b.querySelector('span').textContent = on ? 'Compris' : 'J\'ai compris'; });
  document.querySelectorAll('.chips a').forEach((a) => a.classList.toggle('fait', S.b.includes(a.getAttribute('href').slice(1))));
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button.compris'); if (!b) return;
  const id = b.dataset.b, i = S.b.indexOf(id);
  if (i < 0) S.b.push(id); else S.b.splice(i, 1);
  save(); dessinerFiche();
  if (i < 0) {
    const B = blocs();
    if (S.b.filter((x) => B.includes(x)).length === B.length) toast('Tous les blocs sont compris');
    // bloc suivant de la même vue, sinon la fin de la vue
    let suiv = b.closest('.dbloc').nextElementSibling;
    while (suiv && !(suiv.matches('.dbloc, .fin') && !suiv.hidden)) suiv = suiv.nextElementSibling;
    if (suiv) setTimeout(() => suiv.scrollIntoView({ behavior: doux(), block: 'start' }), 200);
  }
});

/* ---------- cartes ---------- */
let mode = 'all', deck = [], pos = 0, flip = false, pend = '';
function construirePaquet() {
  const vis = new Set(cartes().map((c) => c.id));
  if (mode === 'rev') { deck = S.rev.filter((x) => vis.has(x)); pos = 0; }
  else { deck = (S.order || D.cartes.map((c) => c.id)).filter((x) => vis.has(x)); pos = Math.min(S.cpos || 0, deck.length); }
}
function afficherCarte() {
  const vis = new Set(cartes().map((c) => c.id));
  $('n-all').textContent = vis.size; $('n-rev').textContent = S.rev.filter((x) => vis.has(x)).length;
  $('dk-all').setAttribute('aria-pressed', String(mode === 'all')); $('dk-rev').setAttribute('aria-pressed', String(mode === 'rev'));
  const fin = pos >= deck.length;
  $('card').hidden = fin; $('judge').hidden = true; $('cdone').hidden = !fin;
  $('c-pos').textContent = fin ? deck.length : pos + 1; $('c-tot').textContent = deck.length;
  $('cbar').style.width = (deck.length ? Math.min(pos, deck.length) / deck.length * 100 : 100) + '%';
  flip = false;
  if (fin) { paquetFini(); return; }
  const c = CARTE[deck[pos]];
  const tg = $('c-tag'); tg.hidden = !c.g; tg.textContent = c.g ? D.etiquettes[c.g] : '';
  $('c-q').textContent = c.q;
  $('c-a').innerHTML = esc(c.a).split('\n').join('<br>') + (c.t ? '<span class="ct"><b>Moyen mnémotechnique</b> : ' + esc(c.t) + '</span>' : '');
  $('c-a').hidden = true; $('c-hint').hidden = false; $('card').classList.remove('retournee');
}
function retourner() { if (pos >= deck.length) return; flip = !flip; $('c-a').hidden = !flip; $('c-hint').hidden = flip; $('judge').hidden = !flip; $('card').classList.toggle('retournee', flip); }
const retirer = (a, v) => { const i = a.indexOf(v); if (i >= 0) a.splice(i, 1); };
function juger(ok) {
  if (!flip || pos >= deck.length) return;
  const id = deck[pos];
  if (ok) { retirer(S.rev, id); if (!S.known.includes(id)) S.known.push(id); }
  else { retirer(S.known, id); if (!S.rev.includes(id)) S.rev.push(id); if (mode === 'rev') deck.push(id); }
  pos++; if (mode === 'all') S.cpos = pos;
  save(); afficherCarte();
  if (pos >= deck.length) $('cdone').focus(); else $('card').focus();
}
function paquetFini() {
  const vis = new Set(cartes().map((c) => c.id));
  const r = S.rev.filter((x) => vis.has(x)).length, k = S.known.filter((x) => vis.has(x)).length;
  $('cd-t').textContent = !deck.length && mode === 'all' ? 'Aucune carte' : mode === 'rev' ? (r ? 'Encore ' + pl(r, 'carte') + ' à revoir' : 'Plus rien à revoir') : 'Paquet terminé';
  $('cd-p').textContent = pl(k, 'carte') + ' ' + (k > 1 ? 'sues' : 'sue') + ', ' + r + ' à revoir.';
  const b = $('cd-rev'); b.hidden = !r; b.textContent = r > 1 ? 'Revoir les ' + r + ' cartes à revoir' : 'Revoir la carte à revoir';
}
$('card').addEventListener('click', retourner);
$('b-rev').addEventListener('click', () => juger(false));
$('b-ok').addEventListener('click', () => juger(true));
$('dk-all').addEventListener('click', () => { mode = 'all'; construirePaquet(); afficherCarte(); });
$('dk-rev').addEventListener('click', () => { mode = 'rev'; construirePaquet(); afficherCarte(); });
$('cd-rev').addEventListener('click', () => { mode = 'rev'; construirePaquet(); afficherCarte(); $('card').focus(); });
$('cd-all').addEventListener('click', () => { S.order = null; S.cpos = 0; save(); mode = 'all'; construirePaquet(); afficherCarte(); $('card').focus(); });
$('cd-shuf').addEventListener('click', () => { S.order = shuf(D.cartes.map((c) => c.id)); S.cpos = 0; save(); mode = 'all'; construirePaquet(); afficherCarte(); $('card').focus(); });

/* ---------- quiz ---------- */
let qs = [], qi = 0, sc = 0, manquees = [], repondu = false, complet = true, pendQuiz = false;
function lancerQuiz(liste, estComplet) {
  qs = shuf(liste).slice(0, QN()); qi = 0; sc = 0; manquees = []; complet = !!estComplet;
  $('q-end').hidden = true; $('qbox').hidden = false;
  if (!qs.length) { $('qbox').hidden = true; $('q-end').hidden = false; $('qe-score').textContent = ''; $('qe-msg').textContent = 'Aucune question disponible.'; $('qe-redo').hidden = true; $('qe-wh').hidden = true; $('qe-list').innerHTML = ''; return; }
  afficherQuestion();
}
function afficherQuestion() {
  const q = QUEST[qs[qi]]; repondu = false;
  $('q-pos').textContent = qi + 1; $('q-tot').textContent = qs.length; $('q-score').textContent = sc;
  $('qbar').style.width = (qi / qs.length * 100) + '%';
  const tg = $('q-tag'); tg.hidden = !q.g; tg.textContent = q.g ? D.etiquettes[q.g] : '';
  $('q-text').textContent = q.q;
  $('q-opts').innerHTML = shuf(q.o.map((t, i) => ({ t, ok: i === 0 }))).map((o, i) => '<button type="button" class="opt" data-ok="' + (o.ok ? 1 : 0) + '"><span class="k">' + (i + 1) + '</span><span>' + esc(o.t) + '</span></button>').join('');
  $('q-fb').hidden = true; $('q-next').hidden = true;
}
function repondre(btn) {
  if (repondu) return; repondu = true;
  const ok = btn.dataset.ok === '1', id = qs[qi], q = QUEST[id];
  $('q-opts').querySelectorAll('.opt').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.ok === '1' ? 'juste' : (b === btn ? 'fausse' : 'terne')); });
  if (ok) sc++; else manquees.push(id);
  const fb = $('q-fb'); fb.className = 'fb ' + (ok ? 'bien' : 'mal'); fb.innerHTML = '<b>' + (ok ? 'Exact.' : 'Inexact.') + '</b> ' + esc(q.e); fb.hidden = false;
  $('q-score').textContent = sc;
  vibrer(ok);
  /* répétition espacée du site (« À revoir », « Mes erreurs », maîtrise par catégorie) */
  try { if (window.Compte) window.Compte.noterReponse(ID, id, ok, { ch: q.ch }); } catch (e) {}
  const nx = $('q-next'); nx.textContent = qi + 1 < qs.length ? 'Question suivante' : 'Voir le résultat'; nx.hidden = false;
  nx.focus({ preventScroll: true }); nx.scrollIntoView({ block: 'nearest', behavior: doux() });
}
function questionSuivante() { if (!repondu) return; qi++; if (qi < qs.length) { afficherQuestion(); $('q-text').scrollIntoView({ block: 'nearest' }); } else finirQuiz(); }
function finirQuiz() {
  $('qbox').hidden = true; $('q-end').hidden = false; $('qbar').style.width = '100%';
  const n = qs.length, r = sc / n, w = manquees.length;
  if (complet) { S.qdone = true; if (S.qbest == null || sc / n >= S.qbest / (S.qn || n)) { S.qbest = sc; S.qn = n; } save(); }
  /* site : activité du jour à chaque série, meilleur score pour une série complète */
  try { const C = window.Compte; if (C) { C.noterActivite(); if (complet) C.enregistrerScore(ID, sc, n); } } catch (e) {}
  $('qe-score').textContent = sc + '/' + n;
  $('qe-msg').textContent = r >= 0.85 ? 'Très bon résultat.' : r >= 0.6 ? 'Bon résultat. Relisez les bonnes réponses ci-dessous, puis refaites les questions manquées.' : 'Reprenez la fiche sur ces points, puis refaites le quiz.';
  $('qe-redo').hidden = !w; $('qe-redo').textContent = w > 1 ? 'Refaire les ' + w + ' questions manquées' : 'Refaire la question manquée';
  $('qe-wh').hidden = !w;
  $('qe-list').innerHTML = manquees.map((i) => '<li><b>' + esc(QUEST[i].q) + '</b><br>' + esc(QUEST[i].o[0]) + '</li>').join('');
  $('q-end').focus({ preventScroll: true }); window.scrollTo(0, 0);
}
$('q-opts').addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (b) repondre(b); });
$('q-next').addEventListener('click', questionSuivante);
$('qe-redo').addEventListener('click', () => lancerQuiz(manquees.slice(), false));
$('qe-all').addEventListener('click', () => lancerQuiz(questions().map((q) => q.id), true));

/* ---------- clavier ---------- */
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT') return;
  if (!$('v-cartes').hidden) {
    if ((e.key === ' ' || e.key === 'Enter') && tag !== 'BUTTON' && tag !== 'A') { e.preventDefault(); retourner(); }
    else if (e.key === 'ArrowLeft' && flip) juger(false);
    else if (e.key === 'ArrowRight' && flip) juger(true);
  } else if (!$('v-quiz').hidden && !$('qbox').hidden) {
    if (/^[1-4]$/.test(e.key) && !repondu) { const b = $('q-opts').querySelectorAll('.opt')[+e.key - 1]; if (b) repondre(b); }
    else if (e.key === 'Enter' && repondu && tag !== 'BUTTON') questionSuivante();
  }
});

/* ---------- liens internes ---------- */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const h = a.getAttribute('href');
  if (a.dataset.rev === '1') pend = 'rev'; else if (h === '#cartes') pend = 'all';
  if (a.dataset.redo === '1') pendQuiz = true;
  if (location.hash === h) { e.preventDefault(); route(); }
});

/* ---------- remise à zéro ---------- */
let arme = false;
if ($('reset')) $('reset').addEventListener('click', () => {
  const b = $('reset');
  if (!arme) { arme = true; b.textContent = 'Confirmer : effacer la progression de ce module'; setTimeout(() => { arme = false; b.textContent = 'Effacer ma progression dans ce module'; }, 4000); return; }
  arme = false;
  Object.assign(S, { b: [], known: [], rev: [], cpos: 0, order: null, qbest: null, qn: null, qdone: false, ap: { appris: [], c: {}, duree: S.ap ? S.ap.duree : 10 } });
  save(); deck = []; qs = []; mode = 'all'; SE = null; clearInterval(TIC);
  b.textContent = 'Progression effacée';
  dessinerParcours(); dessinerFiche();
});

/* ---------- lexique (facultatif) ---------- */
if ($('lx-q') && D.lexique) {
  let lxc = '';
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const dessinerLexique = () => {
    const q = norm($('lx-q').value.trim());
    const r = D.lexique.filter(([t, c, d]) => (!lxc || c === lxc) && (!q || norm(t + ' ' + d).includes(q)));
    $('lx-n').textContent = r.length ? pl(r.length, 'terme') : '';
    $('lx-e').hidden = !!r.length;
    $('lx-l').innerHTML = r.map(([t, c, d]) => '<div><dt>' + esc(t) + '<span class="cat">' + esc(D.lexCats[c]) + '</span></dt><dd>' + esc(d) + '</dd></div>').join('');
    $('lx-c').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === lxc)));
  };
  $('lx-c').innerHTML = '<button type="button" data-c="">Tout</button>' + Object.keys(D.lexCats).map((k) => '<button type="button" data-c="' + k + '">' + esc(D.lexCats[k]) + '</button>').join('');
  $('lx-c').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; lxc = b.dataset.c; dessinerLexique(); });
  $('lx-q').addEventListener('input', dessinerLexique);
  dessinerLexique();
}

/* ---------- clinique : carte de l'abdomen (facultative) ---------- */
if ($('zones') && D.pathologies) {
  const ZG = [['hd', 10, 132, 44, 152, ['Hypochondre', 'droit'], 88], ['epi', 132, 228, 44, 152, ['Épigastre'], 180], ['hg', 228, 350, 44, 152, ['Hypochondre', 'gauche'], 272], ['fd', 10, 132, 152, 262, ['Flanc', 'droit'], 88], ['omb', 132, 228, 152, 262, ['Région', 'ombilicale'], 180], ['fg', 228, 350, 152, 262, ['Flanc', 'gauche'], 272], ['fid', 10, 132, 262, 386, ['Fosse iliaque', 'droite'], 88], ['hypo', 132, 228, 262, 386, ['Hypogastre'], 180], ['fig', 228, 350, 262, 386, ['Fosse iliaque', 'gauche'], 272]];
  const PAT = D.pathologies;
  let zsel = ''; const ssel = new Set();
  const okP = (p) => (!zsel || p.z.includes(zsel)) && [...ssel].every((s) => p.s.includes(s));
  const okS = (p) => [...ssel].every((s) => p.s.includes(s));
  $('zones').innerHTML = ZG.map(([id, x0, x1, y0, y1, L, cx]) => '<g class="zone" data-z="' + id + '" role="button" tabindex="0" aria-pressed="false"><rect class="zr" clip-path="url(#tclip)" x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '"/>' + L.map((t, i) => '<text class="zt" x="' + cx + '" y="' + (y0 + 30 + i * 16) + '" text-anchor="middle">' + esc(t) + '</text>').join('') + '<circle class="zb" cx="' + cx + '" cy="' + (y0 + 72) + '" r="11"/><text class="zbt" x="' + cx + '" y="' + (y0 + 76.5) + '" text-anchor="middle"></text></g>').join('');
  $('zx').innerHTML = ['dos', 'epaule'].map((z) => '<button type="button" data-z="' + z + '" aria-pressed="false">' + esc(D.zones[z]) + '</button>').join('');
  $('sx').innerHTML = Object.keys(D.signes).map((k) => '<button type="button" data-s="' + k + '" aria-pressed="false">' + esc(D.signes[k]) + '</button>').join('');
  const dessinerClinique = () => {
    const r = PAT.filter(okP);
    $('cl-n').textContent = r.length ? pl(r.length, 'piste') : 'Aucune piste';
    $('pats-e').hidden = !!r.length;
    $('pats').innerHTML = r.map((p) => '<article class="patc"><h4>' + esc(p.n) + '</h4><p class="org">' + esc(p.o) + '</p><dl><dt>Mécanisme</dt><dd>' + esc(p.m) + '</dd><dt>Signes</dt><dd>' + esc(p.x) + '</dd>' + (p.d ? '<dt>Diagnostic</dt><dd>' + esc(p.d) + '</dd>' : '') + '</dl><p class="alerte"><b>Attention</b> : ' + esc(p.r) + '</p><p class="sub petit">Lien avec le cours : ' + esc(p.l) + '</p></article>').join('');
    document.querySelectorAll('#zones .zone').forEach((g) => {
      const z = g.dataset.z, n = PAT.filter((p) => p.z.includes(z) && okS(p)).length;
      g.setAttribute('aria-pressed', String(zsel === z)); g.setAttribute('aria-label', D.zones[z] + ' : ' + pl(n, 'piste'));
      const c = g.querySelector('.zb'), t = g.querySelector('.zbt'); c.classList.toggle('z0', !n); t.classList.toggle('z0', !n); t.textContent = n;
    });
    document.querySelectorAll('#zx button').forEach((b) => { const n = PAT.filter((p) => p.z.includes(b.dataset.z) && okS(p)).length; b.setAttribute('aria-pressed', String(zsel === b.dataset.z)); b.textContent = D.zones[b.dataset.z] + ' (' + n + ')'; });
    document.querySelectorAll('#sx button').forEach((b) => b.setAttribute('aria-pressed', String(ssel.has(b.dataset.s))));
  };
  const choisirZone = (z) => { zsel = zsel === z ? '' : z; dessinerClinique(); };
  $('zones').addEventListener('click', (e) => { const g = e.target.closest('.zone'); if (g) choisirZone(g.dataset.z); });
  $('zones').addEventListener('keydown', (e) => { const g = e.target.closest('.zone'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choisirZone(g.dataset.z); } });
  $('zx').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) choisirZone(b.dataset.z); });
  $('sx').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const s = b.dataset.s; if (ssel.has(s)) ssel.delete(s); else ssel.add(s); dessinerClinique(); });
  $('cl-reset').addEventListener('click', () => { zsel = ''; ssel.clear(); dessinerClinique(); });
  dessinerClinique();
}

/* ---------- mode apprentissage (vue #v-apprendre, conteneur #ap) ----------
   Séance guidée, fondée sur des méthodes validées pour apprendre vite et retenir, pensée pour qui révise peu souvent,
   et souvent la veille au soir ou le matin même :
   - séances de la durée choisie (2, 10, 30 min, 1 h) : test préalable, un bloc à la fois, rappel actif avec certitude,
     exercice varié (ordre, associations, schéma à légender), « Pourquoi ? », erreurs reprises, thèmes mélangés, cartes ;
   - « Veille d'examen » (45 min) : diagnostic express (une question par bloc, sans relire), puis seulement les blocs
     manqués, puis un mini examen blanc au format du CC ; conseil de dormir (le sommeil consolide) ;
   - « Le matin même » (15 min) : aucune nouveauté, échauffement par rappel actif sur les points faibles de la veille,
     puis l'antisèche (lecture ou écoute) ;
   - « Examen blanc » : questions à plusieurs réponses justes, comme au CC, corrigées à la fin ;
   - « Points faibles » : les catégories les plus manquées (répétition espacée du site), travaillées en priorité ;
   - remise à niveau après 3 jours d'absence ; durée en rythme pomodoro (pause à la fin de l'étape en cours).
   Données : D.exercices = { ordres, paires, legendes }, D.pourquoi. Progression : S.ap = { appris, c, duree, derniere, faibles }.
   ?seance=veille|matin|examen dans l'adresse lance directement la séance (liens de l'accueil). */
const AP = $('ap');
const jour = (n) => { const d = new Date(); d.setDate(d.getDate() + (n || 0)); return d.toLocaleDateString('sv-SE'); };
const INTERVALLES = [1, 2, 4, 8, 16, 32];
const FORMATS = {
  2: { nom: '2 min', sous: 'rappel express', blocs: 0, mix: 3, cartes: 3, travail: [120], pause: [30] },
  10: { nom: '10 min', sous: '10 min + 2 min de pause', blocs: 2, mix: 2, cartes: 6, travail: [600], pause: [120] },
  30: { nom: '30 min', sous: '1 pomodoro : 25 + 5', blocs: 5, mix: 4, cartes: 12, travail: [1500], pause: [300] },
  60: { nom: '1 h', sous: '2 pomodoros : 25 + 5', blocs: 10, mix: 8, cartes: 20, travail: [1500, 1500], pause: [300, 300] },
  remise: { nom: '5 min', sous: 'remise à niveau', blocs: 0, mix: 6, cartes: 8, travail: [300], pause: [60] },
  veille: { nom: '45 min', sous: 'veille d\'examen', blocs: 0, mix: 0, cartes: 0, travail: [1500, 1200], pause: [300, 300] },
  matin: { nom: '15 min', sous: 'le matin même', blocs: 0, mix: 8, cartes: 0, travail: [900], pause: [120] },
  examen: { nom: '15 min', sous: 'examen blanc', blocs: 0, mix: 0, cartes: 0, travail: [900], pause: [120] },
  faibles: { nom: '15 min', sous: 'points faibles', blocs: 3, mix: 2, cartes: 4, travail: [900], pause: [180] }
};
const DUREES = ['2', '10', '30', '60'];
if (!S.ap || typeof S.ap !== 'object') S.ap = { appris: [], c: {} };
S.ap.appris = ids(S.ap.appris, (x) => BLOCS_TOUS.some((b) => b.id === x));
S.ap.faibles = ids(S.ap.faibles, (x) => BLOCS_TOUS.some((b) => b.id === x));
if (!S.ap.c || typeof S.ap.c !== 'object') S.ap.c = {};
for (const k of Object.keys(S.ap.c)) if (!CARTE[k]) delete S.ap.c[k];
if (!DUREES.includes(String(S.ap.duree))) S.ap.duree = 10;
const POURQUOI = D.pourquoi || {};
const EX = D.exercices || {};
let SE = null, apCat = 'auto', TIC = 0;
const titreBloc = (id) => { const h = document.querySelector('#' + CSS.escape(id) + ' h3'); return h ? h.textContent : id; };
const chDe = (b) => (BLOCS_TOUS.find((x) => x.id === b) || {}).ch;
const questionsDe = (b) => D.quiz.filter((q) => q.b === b && visible(q.ch));
const catsAp = () => [...new Set(BLOCS_TOUS.map((b) => b.ch))].filter(visible);
const blocsCat = (ch) => blocs().filter((id) => chDe(id) === ch);
const appris = (id) => S.ap.appris.includes(id);
const cartesDues = () => Object.keys(S.ap.c).filter((k) => visible(CARTE[k].ch) && S.ap.c[k].d <= jour()).sort((a, b) => S.ap.c[a].d.localeCompare(S.ap.c[b].d));
const catConseillee = () => catsAp().find((ch) => blocsCat(ch).some((id) => !appris(id))) || null;
const exDe = (b) => [].concat((EX.ordres || []).filter((x) => x.b === b).map((x) => ({ t: 'ordre', ex: x })), (EX.paires || []).filter((x) => x.b === b).map((x) => ({ t: 'paires', ex: x })), (EX.legendes || []).filter((x) => x.b === b).map((x) => ({ t: 'legende', ex: x })));
const ludique = () => document.documentElement.dataset.fun !== 'off';
const joursAbsence = () => (S.ap.derniere ? Math.round((new Date(jour()) - new Date(S.ap.derniere)) / 864e5) : null);
const moment = () => { const h = new Date().getHours(); return h >= 17 || h < 4 ? 'veille' : h < 12 ? 'matin' : null; };
function maitrisePct() {
  const B = blocs(), C = cartes();
  const a = B.length ? B.filter(appris).length / B.length : 0, c = C.length ? C.filter((x) => S.ap.c[x.id] && S.ap.c[x.id].x >= 2).length / C.length : 0;
  return Math.round((a * 0.6 + c * 0.4) * 100);
}
/* après chaque sauvegarde : maîtrise affichée par l'accueil, état envoyé au compte (synchronisation entre appareils) */
apresSave = () => {
  try { localStorage.setItem('maitrise:' + ID, String(maitrisePct())); } catch (e) {}
  try { if (window.Compte && window.Compte.enregistrerModule) window.Compte.enregistrerModule(KEY, S); } catch (e) {}
};
/* points faibles : catégories dont moins de 70 % des réponses récentes sont justes (répétition espacée du site) */
function pointsFaibles() {
  let m = {}; try { if (window.Compte && window.Compte.maitrise) m = window.Compte.maitrise(ID); } catch (e) {}
  return Object.entries(m).filter(([ch, x]) => D.chapitres[ch] && visible(ch) && x.vues >= 2 && x.justes / x.vues < 0.7).sort((a, b) => a[1].justes / a[1].vues - b[1].justes / b[1].vues).map(([ch, x]) => ({ ch, justes: x.justes, vues: x.vues }));
}
const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const ICO_CHRONO = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>';
const ICO_AGENDA = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/></svg>';
const ICO_AUDIO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
function marquerAppris(b) {
  if (!appris(b)) S.ap.appris.push(b);
  if (!S.b.includes(b)) S.b.push(b);
  if (SE && !SE.appris.includes(b)) SE.appris.push(b);
  save();
}
const renommerIds = (h, racine) => { [...racine.querySelectorAll('svg [id]')].forEach((el) => { h = h.split('id="' + el.id + '"').join('id="' + el.id + '-ap"').split('url(#' + el.id + ')').join('url(#' + el.id + '-ap)'); }); return h; };
function contenuBloc(b) {
  const art = $(b); if (!art) return '';
  // les identifiants internes des schémas (flèches, découpes) sont renommés pour ne pas viser l'original caché
  return renommerIds(art.innerHTML.replace(/<button class="btn compris"[\s\S]*?<\/button>/, '').replace(/<h3>[\s\S]*?<\/h3>/, ''), art);
}
function schemaBloc(b) { const art = $(b), svg = art && art.querySelector('svg'); return svg ? renommerIds(svg.outerHTML, art) : ''; }
function vraiFaux(q, extra) {
  const vrai = Math.random() < 0.5;
  return Object.assign({ t: 'vf', b: q.b, q: q.id, vrai, prop: vrai ? q.o[0] : shuf(q.o.slice(1))[0] }, extra || {});
}
/* examen blanc au format du CC : chaque question réunit 5 propositions (énoncé → réponse), une ou plusieurs justes */
function examenBlanc(n) {
  const pool = shuf(D.quiz.filter((q) => q.b && visible(q.ch))), items = [];
  for (let i = 0; i + 5 <= pool.length && items.length < n; i += 5) {
    const props = pool.slice(i, i + 5).map((q) => { const vrai = Math.random() < 0.5; return { q: q.id, vrai, txt: vrai ? q.o[0] : shuf(q.o.slice(1))[0] }; });
    if (!props.some((p) => p.vrai)) { props[0].vrai = true; props[0].txt = QUEST[props[0].q].o[0]; }
    items.push({ props, sel: [] });
  }
  return { t: 'exam', items, k: 0, fini: false };
}
/* blocs à travailler : lecture, rappel, exercice varié, et « Pourquoi ? » si peu de blocs */
function etapesBlocs(liste, avecPre, avecPourquoi) {
  const out = [];
  liste.forEach((b) => {
    const q = shuf(questionsDe(b));
    if (avecPre && q.length >= 2) out.push({ t: 'pre', b, q: q[1].id });
    out.push({ t: 'lire', b });
    if (q.length) out.push({ t: 'rappel', b, q: q[0].id }); else out.push({ t: 'acquis', b });
    const ex = shuf(exDe(b))[0]; if (ex) out.push(Object.assign({ b }, ex));
    if (avecPourquoi && POURQUOI[b]) out.push({ t: 'pourquoi', b });
  });
  return out;
}
function construireSeance(type) {
  const F = FORMATS[type], cats = catsAp(), nouveaux = [];
  let etapes = [];
  if (type === 'remise') {
    // une question par bloc déjà appris : une erreur le fait repasser « à réapprendre »
    shuf(S.ap.appris.filter((b) => blocs().includes(b))).slice(0, F.mix).forEach((b, i) => {
      const q = shuf(questionsDe(b))[0]; if (q) etapes.push(i % 2 ? vraiFaux(q, { remise: true }) : { t: 'mix', b, q: q.id, remise: true });
    });
  } else if (type === 'veille') {
    // 1. diagnostic express, tous thèmes mélangés ; 2. triage ; 3. blocs manqués ; 4. mini examen blanc
    shuf(blocs().filter((b) => questionsDe(b).length)).forEach((b) => { const q = shuf(questionsDe(b))[0]; etapes.push({ t: 'mix', b, q: q.id, diag: true, rapide: true }); });
    etapes.push({ t: 'triage' });
    etapes.push(examenBlanc(5));
  } else if (type === 'matin') {
    // échauffement : d'abord les points faibles de la veille, puis les blocs non sus, puis le reste ; rien de nouveau à lire
    const prio = [...new Set([...S.ap.faibles, ...blocs().filter((b) => !appris(b)), ...shuf(blocs())])].filter((b) => blocs().includes(b) && questionsDe(b).length);
    prio.slice(0, F.mix).forEach((b, i) => { const q = shuf(questionsDe(b))[0]; etapes.push(i % 2 ? vraiFaux(q, { matin: true }) : { t: 'mix', b, q: q.id, rapide: true, matin: true }); });
    etapes.push({ t: 'antiseche' });
  } else if (type === 'examen') {
    etapes.push(examenBlanc(8));
  } else {
    let ordre;
    if (type === 'faibles') {
      const f = pointsFaibles().map((x) => x.ch);
      blocs().filter((b) => f.includes(chDe(b))).sort((a, b) => f.indexOf(chDe(a)) - f.indexOf(chDe(b))).slice(0, F.blocs).forEach((b) => nouveaux.push(b));
    } else {
      if (apCat === 'auto') { const c0 = catConseillee(); ordre = c0 ? [c0].concat(cats.filter((c) => c !== c0)) : []; } else ordre = [apCat];
      for (const ch of ordre) for (const id of blocsCat(ch)) if (nouveaux.length < F.blocs && !appris(id)) nouveaux.push(id);
    }
    etapes = etapes.concat(etapesBlocs(nouveaux, type !== 'faibles', true));
    // questions d'autres blocs déjà appris, mélangées, en alternant QCM et vrai ou faux
    const autres = shuf(S.ap.appris.filter((b) => !nouveaux.includes(b) && blocs().includes(b))).slice(0, F.mix);
    autres.forEach((b, i) => { const q = shuf(questionsDe(b))[0]; if (q) etapes.push(i % 2 ? vraiFaux(q) : { t: 'mix', b, q: q.id }); });
    // un défi varié sur un bloc déjà appris (ordre, associations ou schéma)
    const defi = shuf(S.ap.appris.filter((b) => !nouveaux.includes(b) && blocs().includes(b)).flatMap(exDe))[0];
    if (defi) etapes.push(Object.assign({ b: defi.ex.b, defi: true }, defi));
    // rien d'appris et pas de nouveau bloc (rappel express) : questions de découverte du prochain thème
    if (!nouveaux.length && !autres.length) {
      const ch = (apCat === 'auto' ? catConseillee() : apCat) || cats[0];
      shuf(D.quiz.filter((q) => q.b && visible(q.ch) && chDe(q.b) === ch)).slice(0, F.mix).forEach((q) => etapes.push({ t: 'pre', b: q.b, q: q.id, decouverte: true }));
    }
  }
  // cartes : les plus en retard d'abord (plafonnées), puis des nouvelles des thèmes travaillés
  if (F.cartes) {
    const themes = new Set(nouveaux.map(chDe));
    if (!themes.size) S.ap.appris.forEach((b) => themes.add(chDe(b)));
    const dues = cartesDues().slice(0, F.cartes);
    const neuves = type === 'remise' ? [] : D.cartes.filter((c) => themes.has(c.ch) && visible(c.ch) && !S.ap.c[c.id]).slice(0, Math.max(0, F.cartes - dues.length)).map((c) => c.id);
    [...dues, ...neuves].forEach((id) => etapes.push({ t: 'carte', id }));
  }
  etapes.push({ t: 'fin' });
  SE = { type, etapes, i: 0, ok: 0, n: 0, serie: 0, appris: [], oublies: [], faibles: [], remise: type === 'remise', verifies: etapes.filter((x) => x.remise).length, absence: joursAbsence(), avant: maitrisePct(), F, debut: Date.now(), ph: 0, finPh: Date.now() + F.travail[0] * 1000, pauseDue: false, enPause: false, fini: false };
  razEtape();
  chrono();
}
function razEtape() { Object.assign(SE, { rep: null, conf: null, vu: false, ordre: null, ord: null, ordMel: null, ordFini: false, pg: null, pd: null, sel: null, trouve: null, err: 0, flash: null, cibles: null, res: null, vfRep: null }); arreterAudio(); }
/* note une réponse : score de la séance, série, message de série (mode ludique) */
function noter(ok) {
  SE.n++; if (ok) { SE.ok++; SE.serie++; } else SE.serie = 0;
  vibrer(ok);
}
const serieHtml = () => (ludique() && SE.serie >= 3 ? ' <span class="ap-serie">' + SE.serie + ' bonnes réponses de suite</span>' : '');
/* chronomètre : met à jour l'affichage chaque seconde ; à 0 en travail, la pause est due à la fin de l'étape */
function chrono() {
  clearInterval(TIC);
  const maj = () => {
    if (!SE) { clearInterval(TIC); return; }
    const reste = (SE.finPh - Date.now()) / 1000, multi = SE.F.travail.length > 1 || SE.F.travail[0] >= 1500;
    if (!SE.enPause && !SE.fini && reste <= 0 && !SE.pauseDue) { SE.pauseDue = true; vibrer(true); }
    const txt = SE.enPause ? (reste > 0 ? 'Pause · ' + mmss(reste) : 'Pause terminée') : SE.pauseDue ? 'Temps écoulé : pause après cette étape' : (multi ? 'Pomodoro ' + (SE.ph + 1) + '/' + SE.F.travail.length : 'Travail') + ' · ' + mmss(reste);
    document.querySelectorAll('.ap-chrono-t').forEach((el) => { el.textContent = txt; });
    const g = document.querySelector('.ap-pause-t'); if (g) g.textContent = reste > 0 ? mmss(reste) : '00:00';
    const bt = document.querySelector('[data-ap="reprendre"]'); if (bt && reste <= 0 && !bt.dataset.fini) { bt.dataset.fini = '1'; bt.classList.add('btn-primary'); }
  };
  maj(); TIC = setInterval(maj, 1000);
}
function demarrerPause() {
  SE.pauseDue = false; SE.enPause = true;
  SE.finPh = Date.now() + SE.F.pause[Math.min(SE.ph, SE.F.pause.length - 1)] * 1000;
}
function terminer() {
  SE.fini = true; SE.pauseDue = false;
  SE.minutes = Math.max(1, Math.round((Date.now() - SE.debut) / 60000));
  SE.i = SE.etapes.findIndex((x) => x.t === 'fin');
  S.ap.derniere = jour();
  if (SE.type === 'veille') S.ap.faibles = SE.faibles.slice();
  save();
  demarrerPause();
  try { if (window.Compte) window.Compte.noterActivite(); } catch (e) {}
}
/* rappel au format iCalendar, à ouvrir dans l'agenda du téléphone ou de l'ordinateur */
function rappelAgenda(seance) {
  const matinSuivant = seance === 'matin';
  const prochaine = matinSuivant ? jour(1) : (Object.values(S.ap.c).map((c) => c.d).filter((d) => d > jour()).sort()[0] || jour(1));
  const [y, m, dd] = prochaine.split('-').map(Number), maintenant = new Date();
  const debut = matinSuivant ? new Date(y, m - 1, dd, 7, 0) : new Date(y, m - 1, dd, maintenant.getHours(), maintenant.getMinutes());
  const F = FORMATS[matinSuivant ? 'matin' : S.ap.duree], fin = new Date(debut.getTime() + (F.travail.reduce((a, b) => a + b, 0) + F.pause.reduce((a, b) => a + b, 0)) * 1000);
  const t = (x) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const url = location.origin + location.pathname + (matinSuivant ? '?seance=matin' : '') + '#apprendre';
  const titre = matinSuivant ? 'Le matin même : ' + D.titre + ' (15 min)' : 'Révision ' + D.titre + ' (' + F.nom + ')';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EOPour les nuls//FR', 'BEGIN:VEVENT', 'UID:' + Date.now() + '-' + ID + '@eopourlesnuls', 'DTSTAMP:' + t(new Date()), 'DTSTART:' + t(debut), 'DTEND:' + t(fin),
    'SUMMARY:' + titre, 'DESCRIPTION:Séance guidée sur EOPour les nuls : ' + url, 'URL:' + url,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + titre, 'TRIGGER:-PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  a.download = 'revision-' + ID + '.ics';
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  toast('Rappel prêt : ouvrez le fichier pour l\'ajouter à votre agenda');
}
/* antisèche : l'essentiel du parcours et les moyens mnémotechniques des cartes, à lire ou à écouter */
function antisecheHtml() {
  const ess = [...document.querySelectorAll('#v-plan .ess li')].filter((li) => !li.hidden).map((li) => '<li>' + li.innerHTML + '</li>').join('');
  const mn = cartes().filter((c) => c.t).map((c) => '<li><span class="sub">' + esc(c.q) + '</span><br>' + esc(c.t) + '</li>').join('');
  const fb = S.ap.faibles.filter((b) => blocs().includes(b)).map((b) => '<li>' + esc(titreBloc(b)) + '</li>').join('');
  return '<div class="anti">' + (fb ? '<h4>À surveiller : vos points faibles</h4><ul>' + fb + '</ul>' : '') + '<h4>L\'essentiel</h4><ul>' + ess + '</ul>' + (mn ? '<h4>Moyens mnémotechniques</h4><ul class="anti-mn">' + mn + '</ul>' : '') + '</div>'
    + ('speechSynthesis' in window ? '<button class="btn" type="button" data-ap="ecouter">' + ICO_AUDIO + '<span>Écouter l\'antisèche</span></button>' : '');
}
function arreterAudio() { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {} }
function ecouter(btn) {
  if (speechSynthesis.speaking) { arreterAudio(); btn.lastChild.textContent = 'Écouter l\'antisèche'; return; }
  const zone = btn.parentNode.querySelector('.anti'); if (!zone) return;
  const texte = zone.innerText.replace(/→/g, ', donne ').replace(/≥|>/g, ' plus de ').replace(/\s+/g, ' ');
  const u = new SpeechSynthesisUtterance(texte); u.lang = 'fr-FR'; u.rate = 0.98;
  const voix = speechSynthesis.getVoices().find((v) => /^fr/i.test(v.lang)); if (voix) u.voice = voix;
  u.onend = () => { if (btn.isConnected) btn.lastChild.textContent = 'Écouter l\'antisèche'; };
  speechSynthesis.speak(u); btn.lastChild.textContent = 'Arrêter la lecture';
}
const CONF = [['sur', 'Sûr'], ['hesite', 'Hésitant'], ['hasard', 'Au hasard']];
function optionsHtml(q, rep) {
  const o = SE.ordre || (SE.ordre = shuf(q.o.map((t, i) => ({ t, ok: i === 0 }))));
  return '<div class="opts">' + o.map((x, i) => {
    let c = ''; if (rep != null) c = x.ok ? ' juste' : (i === rep ? ' fausse' : ' terne');
    return '<button type="button" class="opt' + c + '" data-ap="rep" data-i="' + i + '"' + (rep != null ? ' disabled' : '') + '><span class="k">' + (i + 1) + '</span><span>' + esc(x.t) + '</span></button>';
  }).join('') + '</div>';
}
const SEANCES_EXAMEN = [['veille', 'Veille d\'examen', '45 min · diagnostic, blocs manqués, examen blanc'], ['matin', 'Le matin même', '15 min · échauffement et antisèche'], ['examen', 'Examen blanc', '15 min · format du CC, plusieurs réponses justes']];
function apAccueil() {
  const B = blocs(), n = B.filter(appris).length, dues = cartesDues().length, cc = catConseillee(), F = FORMATS[S.ap.duree], abs = joursAbsence(), mo = moment(), pf = pointsFaibles();
  const puces = [['auto', cc ? 'Suite conseillée : ' + (D.chapitres[cc] || cc) : 'Révision espacée']].concat(catsAp().map((ch) => [ch, (D.chapitres[ch] || ch) + ' · ' + blocsCat(ch).filter(appris).length + '/' + blocsCat(ch).length]));
  const retour = abs != null && abs >= 3 && n ? '<div class="ap-retour"><div><b>Dernière séance il y a ' + abs + ' jours.</b><span>Une remise à niveau de 5 minutes vérifie ce qui est resté ; ce qui est oublié sera réappris, et cela va beaucoup plus vite que la première fois.</span></div><button class="btn btn-primary" type="button" data-ap="seance" data-v="remise">' + ICO_CHRONO + 'Remise à niveau (5 min)</button></div>' : '';
  const examen = '<h3 class="ap-h">' + (mo === 'veille' ? 'Un examen demain ?' : mo === 'matin' ? 'Un examen ce matin ?' : 'Un examen approche ?') + '</h3><div class="ap-durees ap-examen" role="group" aria-label="Séances d\'examen">'
    + SEANCES_EXAMEN.map(([v, nom, sous]) => '<button type="button" data-ap="seance" data-v="' + v + '"' + (mo === v ? ' class="conseille"' : '') + '><b>' + nom + '</b><span>' + sous + '</span>' + (mo === v ? '<em>Conseillé maintenant</em>' : '') + '</button>').join('') + '</div>';
  const faibles = pf.length ? '<h3 class="ap-h">Vos points faibles</h3><div class="ap-faibles">' + pf.slice(0, 4).map((x) => '<span>' + esc(D.chapitres[x.ch]) + ' · ' + x.justes + '/' + x.vues + ' justes</span>').join('') + '</div><button class="btn btn-plein" type="button" data-ap="seance" data-v="faibles">Travailler mes points faibles (15 min)</button>' : '';
  AP.innerHTML = '<div class="pband"><p class="sur">Mode apprentissage</p><h2>' + (mo === 'veille' ? 'Révision de la veille' : mo === 'matin' ? 'Révision du matin' : 'Une séance guidée, à la durée de votre choix') + '</h2>'
    + '<p class="sub">Une question avant de lire, un seul bloc à la fois, puis vous retrouvez l\'information vous-même : QCM, vrai ou faux, remise dans l\'ordre, associations, schéma à légender. Les erreurs reviennent en fin de séance.</p>'
    + retour
    + '<div class="ap-stats"><div><b>' + maitrisePct() + ' %</b><span>maîtrise du module</span></div><div><b>' + n + '/' + B.length + '</b><span>blocs appris</span></div><div><b>' + dues + '</b><span>cartes à revoir aujourd\'hui</span></div></div>'
    + '<div class="meter"><i style="width:' + maitrisePct() + '%"></i></div>'
    + examen + faibles
    + '<h3 class="ap-h">Ou une séance libre</h3><div class="ap-durees" role="group" aria-label="Durée de la séance">' + DUREES.map((v) => '<button type="button" data-ap="duree" data-v="' + v + '" aria-pressed="' + (S.ap.duree === +v) + '"><b>' + FORMATS[v].nom + '</b><span>' + FORMATS[v].sous + '</span></button>').join('') + '</div>'
    + '<div class="lchips ap-cats">' + puces.map(([v, l]) => '<button type="button" data-ap="cat" data-v="' + esc(v) + '" aria-pressed="' + (apCat === v) + '">' + esc(l) + '</button>').join('') + '</div>'
    + '<button class="btn btn-primary btn-plein ap-go" type="button" data-ap="go">' + ICO_CHRONO + 'Commencer : ' + F.nom + '</button>'
    + '<p class="sub petit">Peu de temps ? 2 minutes suffisent pour garder le fil. Vous pouvez vous arrêter à tout moment : ce qui est fait reste enregistré' + (window.Compte && window.Compte.utilisateur && window.Compte.utilisateur() ? ' et suit votre compte sur vos autres appareils' : '') + '.</p></div>'
    + '<details class="ap-pourquoi ap-anti-d"><summary>Antisèche du module : lire ou écouter</summary>' + antisecheHtml() + '</details>'
    + '<details class="ap-pourquoi"><summary>Pourquoi cette méthode ?</summary><ul>'
    + '<li><b>La veille</b> : se tester d\'abord permet de ne travailler que ce qui n\'est pas su ; relire ce que l\'on sait déjà fait perdre du temps. Puis dormir : le sommeil consolide ce qui vient d\'être revu, une nuit blanche fait perdre plus qu\'elle ne fait gagner.</li>'
    + '<li><b>Le matin</b> : réactiver par quelques questions vaut mieux que relire ; on n\'apprend rien de nouveau, on consolide.</li>'
    + '<li><b>Question avant de lire</b> : essayer de répondre, même sans savoir, prépare la mémoire à retenir la réponse.</li>'
    + '<li><b>Rappel actif</b> : retrouver l\'information sans la relire fixe bien plus que la relecture.</li>'
    + '<li><b>Formats variés</b> : ordonner, associer, situer sur un schéma obligent à manipuler la notion autrement.</li>'
    + '<li><b>Niveau de certitude</b> : une erreur faite avec assurance, une fois corrigée, est particulièrement bien retenue.</li>'
    + '<li><b>« Pourquoi ? »</b> : expliquer avec ses mots relie la notion à ce que l\'on sait déjà.</li>'
    + '<li><b>Mélange et révisions espacées</b> : alterner les thèmes et revenir sur une notion à intervalles croissants rend le souvenir durable.</li>'
    + '<li><b>Rythme pomodoro</b> : une durée fixée à l\'avance aide à se lancer ; une courte pause sans écran laisse la mémoire consolider.</li>'
    + '</ul></details>';
}
function etapeHtml(e) {
  const q = e.q ? QUEST[e.q] : null;
  const pre = (txt) => '<p class="sur">' + (e.defi ? 'Défi · ' : '') + (e.remise && e.t === 'vf' ? 'Remise à niveau · ' : '') + txt + '</p>';
  if (e.t === 'pre') {
    return pre((e.decouverte ? 'Découverte' : 'Avant de lire') + ' · ' + esc(titreBloc(e.b))) + '<h3 class="ap-q">' + esc(q.q) + '</h3><p class="sub petit">Répondez même sans savoir : essayer d\'abord aide à retenir la réponse.</p>' + optionsHtml(q, SE.rep)
      + (SE.rep != null ? (e.decouverte ? '<p class="fb bien"><b>La réponse est en vert.</b> ' + esc(q.e) + '</p><button class="btn btn-primary btn-plein" type="button" data-ap="suite">Continuer</button>'
        : '<p class="fb bien"><b>La réponse est en vert.</b> Le bloc qui suit l\'explique.</p><button class="btn btn-primary btn-plein" type="button" data-ap="suite">Lire le bloc</button>') : '');
  }
  if (e.t === 'lire') return pre('Lecture') + '<h3 class="ap-q">' + esc(titreBloc(e.b)) + '</h3><div class="ap-lecture">' + contenuBloc(e.b) + '</div><button class="btn btn-primary btn-plein" type="button" data-ap="suite">J\'ai lu : vérifier sans regarder</button>';
  if (e.t === 'rappel' || e.t === 'mix') {
    const lab = e.diag ? 'Diagnostic express · ' + esc(titreBloc(e.b)) : e.matin ? 'Échauffement' : e.remise ? 'Vérification : est-ce resté ?' : e.t === 'rappel' ? 'Rappel actif · sans regarder' : (e.retry ? 'Nouvel essai' : 'Mélange · autre thème');
    let h = pre(lab) + '<h3 class="ap-q">' + esc(q.q) + '</h3>';
    if (!SE.conf && !e.rapide) return h + '<p class="ap-conf-t">Avant de répondre : quel est votre niveau de certitude ?</p><div class="seg ap-conf">' + CONF.map(([v, l]) => '<button type="button" data-ap="conf" data-v="' + v + '">' + l + '</button>').join('') + '</div>';
    h += optionsHtml(q, SE.rep);
    if (SE.rep != null) {
      const ok = SE.ordre[SE.rep].ok;
      const msg = ok ? (SE.conf === 'hasard' ? '<b>Juste, mais au hasard.</b> Cette question reviendra.' : '<b>Exact.</b>') : (SE.conf === 'sur' ? '<b>Erreur faite avec assurance.</b> Lisez bien l\'explication : c\'est le type d\'erreur que l\'on corrige le mieux.' : e.diag ? '<b>Inexact.</b> Ce bloc sera travaillé juste après le diagnostic.' : e.remise ? '<b>Inexact.</b> Ce bloc repasse « à réapprendre ».' : e.matin ? '<b>Inexact.</b> Relisez bien la correction : c\'est elle qui comptera tout à l\'heure.' : '<b>Inexact.</b> Elle reviendra en fin de séance.');
      h += '<p class="fb ' + (ok ? 'bien' : 'mal') + '">' + msg + ' ' + esc(q.e) + serieHtml() + '</p><button class="btn btn-primary btn-plein" type="button" data-ap="suite">Continuer</button>';
    }
    return h;
  }
  if (e.t === 'vf') {
    let h = pre(e.matin ? 'Échauffement · vrai ou faux' : 'Vrai ou faux') + '<h3 class="ap-q">' + esc(q.q) + '</h3><div class="ap-prop">' + esc(e.prop) + '</div>';
    if (SE.vfRep == null) return h + '<div class="ap-vf"><button class="btn" type="button" data-ap="vf" data-v="1">Vrai</button><button class="btn" type="button" data-ap="vf" data-v="0">Faux</button></div>';
    const ok = (SE.vfRep === 1) === e.vrai;
    return h + '<p class="fb ' + (ok ? 'bien' : 'mal') + '"><b>' + (ok ? 'Exact' : 'Inexact') + ' : c\'est ' + (e.vrai ? 'vrai' : 'faux') + '.</b> ' + (e.vrai ? '' : 'La bonne réponse : ' + esc(q.o[0]) + '. ') + esc(q.e) + (e.remise && !ok ? ' Ce bloc repasse « à réapprendre ».' : '') + serieHtml() + '</p><button class="btn btn-primary btn-plein" type="button" data-ap="suite">Continuer</button>';
  }
  if (e.t === 'triage') {
    const diag = SE.etapes.filter((x) => x.diag).length, sus = diag - SE.faibles.length;
    return pre('Diagnostic terminé') + '<h3 class="ap-q">' + sus + ' bloc' + (sus > 1 ? 's' : '') + ' sur ' + diag + ' déjà su' + (sus > 1 ? 's' : '') + '</h3>'
      + (SE.faibles.length ? '<p>Inutile de relire ce que vous savez : on travaille seulement ' + (SE.faibles.length > 1 ? 'ces ' + SE.faibles.length + ' blocs' : 'ce bloc') + ', puis un examen blanc.</p><ul class="ap-liste">' + SE.faibles.map((b) => '<li>' + esc(titreBloc(b)) + '</li>').join('') + '</ul><button class="btn btn-primary btn-plein" type="button" data-ap="suite">Travailler ' + (SE.faibles.length > 1 ? 'ces blocs' : 'ce bloc') + '</button>'
        : '<p>Tout est su : place à l\'examen blanc pour vous mettre en conditions.</p><button class="btn btn-primary btn-plein" type="button" data-ap="suite">Passer à l\'examen blanc</button>');
  }
  if (e.t === 'antiseche') return pre('Antisèche') + '<h3 class="ap-q">À parcourir avant l\'épreuve</h3>' + antisecheHtml() + '<button class="btn btn-primary btn-plein" type="button" data-ap="suite">Terminer</button>';
  if (e.t === 'exam') {
    const it = e.items[e.k];
    if (!e.items.length) return pre('Examen blanc') + '<p>Pas assez de questions disponibles.</p><button class="btn btn-primary btn-plein" type="button" data-ap="suite">Continuer</button>';
    if (!e.fini) {
      return pre('Examen blanc · question ' + (e.k + 1) + '/' + e.items.length) + '<h3 class="ap-q">Parmi les propositions suivantes, lesquelles sont exactes ?</h3><p class="sub petit">Une ou plusieurs réponses justes, comme au CC. Correction à la fin.</p><div class="ap-exam">'
        + it.props.map((p, j) => '<button type="button" data-ap="ex-sel" data-j="' + j + '" aria-pressed="' + it.sel.includes(j) + '"><span class="k">' + 'ABCDE'[j] + '</span><span><span class="ex-q">' + esc(QUEST[p.q].q) + '</span><b>' + esc(p.txt) + '</b></span></button>').join('') + '</div>'
        + '<button class="btn btn-primary btn-plein" type="button" data-ap="ex-suite">' + (e.k + 1 < e.items.length ? 'Question suivante' : 'Terminer et corriger') + '</button>';
    }
    const parfaits = e.items.filter((x) => x.props.every((p, j) => p.vrai === x.sel.includes(j))).length;
    return pre('Examen blanc · correction') + '<p class="big">' + (Math.round(parfaits / e.items.length * 200) / 10).toLocaleString('fr-FR') + '<small> / 20</small></p><p>' + parfaits + ' question' + (parfaits > 1 ? 's' : '') + ' sur ' + e.items.length + ' entièrement juste' + (parfaits > 1 ? 's' : '') + ' (toutes les bonnes cases et aucune fausse).</p>'
      + e.items.map((x, k) => '<div class="ap-corr"><p class="sur">Question ' + (k + 1) + '</p>' + x.props.map((p, j) => { const coche = x.sel.includes(j), etat = p.vrai && coche ? 'juste' : p.vrai ? 'oubliee' : coche ? 'fausse' : 'neutre'; return '<div class="ap-corr-l ' + etat + '"><span class="k">' + 'ABCDE'[j] + '</span><span><span class="ex-q">' + esc(QUEST[p.q].q) + '</span><b>' + esc(p.txt) + '</b><small>' + (p.vrai ? 'Exacte' : 'Fausse : ' + esc(QUEST[p.q].o[0])) + (etat === 'oubliee' ? ' · oubliée' : etat === 'fausse' ? ' · cochée à tort' : '') + '</small></span></div>'; }).join('') + '</div>').join('')
      + '<button class="btn btn-primary btn-plein" type="button" data-ap="suite">Continuer</button>';
  }
  if (e.t === 'ordre') {
    const it = e.ex.items;
    if (!SE.ordMel) { SE.ordMel = shuf(it.map((_, i) => i)); if (SE.ordMel.every((v, k) => v === k)) SE.ordMel.reverse(); SE.ord = []; }
    let h = pre('Remettre dans l\'ordre') + '<h3 class="ap-q">' + esc(e.ex.titre) + '</h3><ol class="ap-ordre">' + SE.ord.map((i, k) => '<li class="' + (SE.ordFini ? (i === k ? 'juste' : 'fausse') : '') + '"><button type="button" data-ap="ord-retire" data-k="' + k + '"' + (SE.ordFini ? ' disabled' : '') + '>' + esc(it[i]) + '</button></li>').join('') + '</ol>';
    if (!SE.ordFini) {
      return h + '<div class="ap-items">' + SE.ordMel.filter((i) => !SE.ord.includes(i)).map((i) => '<button type="button" class="btn" data-ap="ord-ajout" data-i="' + i + '">' + esc(it[i]) + '</button>').join('') + '</div>'
        + '<p class="sub petit">Touchez les éléments dans l\'ordre ; touchez un élément placé pour le retirer.</p><button class="btn btn-primary btn-plein" type="button" data-ap="ord-valider"' + (SE.ord.length < it.length ? ' disabled' : '') + '>Valider</button>';
    }
    const ok = SE.ord.every((i, k) => i === k);
    return h + '<p class="fb ' + (ok ? 'bien' : 'mal') + '">' + (ok ? '<b>Ordre exact.</b>' : '<b>Pas tout à fait.</b> L\'ordre correct : ' + it.map(esc).join(' → ') + '.') + serieHtml() + '</p><button class="btn btn-primary btn-plein" type="button" data-ap="suite">Continuer</button>';
  }
  if (e.t === 'paires') {
    const P = e.ex.paires;
    if (!SE.pg) { SE.pg = shuf(P.map((_, i) => i)); SE.pd = shuf(P.map((_, i) => i)); SE.trouve = []; SE.err = 0; }
    const fini = SE.trouve.length === P.length;
    let h = pre('Associations') + '<h3 class="ap-q">' + esc(e.ex.titre) + '</h3><div class="ap-paires"><div>'
      + SE.pg.map((i) => '<button type="button" class="ap-pg' + (SE.trouve.includes(i) ? ' trouve' : '') + '" data-ap="p-g" data-i="' + i + '" aria-pressed="' + (SE.sel === i) + '"' + (SE.trouve.includes(i) ? ' disabled' : '') + '>' + esc(P[i][0]) + '</button>').join('') + '</div><div>'
      + SE.pd.map((i) => '<button type="button" class="ap-pd' + (SE.trouve.includes(i) ? ' trouve' : '') + (SE.flash === i ? ' erreur' : '') + '" data-ap="p-d" data-i="' + i + '"' + (SE.trouve.includes(i) ? ' disabled' : '') + '>' + esc(P[i][1]) + '</button>').join('') + '</div></div>';
    if (!fini) return h + '<p class="sub petit">Touchez un élément à gauche, puis son correspondant à droite.</p>';
    return h + '<p class="fb ' + (SE.err ? 'mal' : 'bien') + '"><b>' + (SE.err ? 'Associations terminées avec ' + pl(SE.err, 'erreur') + '.' : 'Toutes les associations sont justes du premier coup.') + '</b>' + serieHtml() + '</p><button class="btn btn-primary btn-plein" type="button" data-ap="suite">Continuer</button>';
  }
  if (e.t === 'legende') {
    if (!SE.cibles) { SE.cibles = shuf(e.ex.cibles).slice(0, 3); SE.res = []; }
    const fini = SE.res.length >= SE.cibles.length, cur = SE.cibles[SE.res.length];
    const marques = SE.res.map((r, k) => { const [nom, x, y] = SE.cibles[k]; return (r.ok ? '' : '<circle class="ap-m-faux" cx="' + r.x + '" cy="' + r.y + '" r="7"/>') + '<circle class="ap-m-' + (r.ok ? 'ok' : 'cible') + '" cx="' + x + '" cy="' + y + '" r="9"/><text class="ap-m" x="' + x + '" y="' + (y - 14) + '" text-anchor="middle">' + esc(nom) + '</text>'; }).join('');
    const fig = schemaBloc(e.b).replace(/<\/svg>\s*$/, '<g class="ap-marques">' + marques + '</g></svg>');
    const nbOk = SE.res.filter((r) => r.ok).length;
    return pre('Schéma à légender') + '<h3 class="ap-q">' + (fini ? esc(e.ex.titre) : 'Touchez sur le schéma : ' + esc(cur[0])) + '</h3><p class="sub petit">' + (fini ? '' : (SE.res.length + 1) + ' sur ' + SE.cibles.length + ' · les légendes sont masquées') + '</p>'
      + '<div class="ap-leg sans-legende" data-ap="leg">' + fig + '</div>'
      + (fini ? '<p class="fb ' + (nbOk === SE.cibles.length ? 'bien' : 'mal') + '"><b>' + nbOk + ' sur ' + SE.cibles.length + ' bien situés.</b> Les bonnes positions sont en vert' + (nbOk < SE.cibles.length ? ', vos touches erronées en rouge' : '') + '.' + serieHtml() + '</p><button class="btn btn-primary btn-plein" type="button" data-ap="suite">Continuer</button>' : '');
  }
  if (e.t === 'pourquoi') {
    const [qq, rr] = POURQUOI[e.b];
    return pre('Expliquer avec vos mots') + '<h3 class="ap-q">' + esc(qq) + '</h3><textarea class="ap-texte" rows="4" placeholder="Votre explication, en une ou deux phrases (rien n\'est enregistré)"></textarea>'
      + (SE.vu ? '<div class="tip"><b>Réponse modèle</b> : ' + esc(rr) + '</div><p class="sub petit">Votre explication contenait-elle l\'idée principale ?</p><div class="btns"><button class="btn" type="button" data-ap="suite">Oui</button><button class="btn" type="button" data-ap="suite">En partie</button><button class="btn" type="button" data-ap="suite" data-relire="' + esc(e.b) + '">Non, à relire</button></div>'
        : '<button class="btn btn-primary btn-plein" type="button" data-ap="voir">Comparer avec la réponse modèle</button>');
  }
  if (e.t === 'carte') {
    const c = CARTE[e.id], neuve = !S.ap.c[e.id];
    return pre((neuve ? 'Nouvelle carte' : 'Carte à revoir') + ' · ' + esc(D.chapitres[c.ch] || '')) + '<h3 class="ap-q">' + esc(c.q) + '</h3>'
      + (SE.vu ? '<div class="ca ap-rep">' + esc(c.a).split('\n').join('<br>') + (c.t ? '<span class="ct"><b>Moyen mnémotechnique</b> : ' + esc(c.t) + '</span>' : '') + '</div><div class="judge ap-juge"><button class="btn rev" type="button" data-ap="carte" data-v="0">À revoir</button><button class="btn" type="button" data-ap="carte" data-v="1">Difficile</button><button class="btn kn" type="button" data-ap="carte" data-v="2">Facile</button></div>'
        : '<p class="sub petit">Formulez la réponse dans votre tête, puis vérifiez.</p><button class="btn btn-primary btn-plein" type="button" data-ap="voir">Afficher la réponse</button>');
  }
  if (e.t === 'fin') {
    if (!SE.fini) terminer();
    const apres = maitrisePct(), dem = Object.keys(S.ap.c).filter((k) => S.ap.c[k].d <= jour(1)).length;
    let bilan = '';
    if (SE.remise) bilan = SE.oublies.length ? '<p>' + pl(SE.oublies.length, 'bloc') + ' à réapprendre : ' + (SE.oublies.length > 1 ? 'ils seront proposés' : 'il sera proposé') + ' dans la prochaine séance. C\'est normal après une pause, et cela revient vite.</p>' : '<p>Tout ce qui avait été appris est resté.</p>';
    else if (SE.absence != null && SE.absence >= 3) bilan = '<p>Reprendre après ' + SE.absence + ' jours compte autant qu\'une séance de plus : le fil est repris.</p>';
    let conseil = '<p>La régularité fait retenir : une courte séance par jour vaut mieux qu\'une longue de temps en temps.' + (dem ? ' Demain : ' + pl(dem, 'carte') + ' à revoir.' : '') + '</p>';
    let agenda = '<button class="btn" type="button" data-ap="ics">' + ICO_AGENDA + 'Ajouter la prochaine séance à mon agenda</button>';
    if (SE.type === 'veille') {
      conseil = '<div class="tip"><b>Ce soir</b> : arrêtez-vous et dormez. Le sommeil consolide ce que vous venez de revoir ; une nuit blanche fait perdre plus qu\'elle ne fait gagner.<br><b>Demain matin</b> : la séance « Le matin même » (15 min) réactive l\'essentiel et vos points faibles.</div>';
      agenda = '<button class="btn" type="button" data-ap="ics" data-v="matin">' + ICO_AGENDA + 'Rappel demain matin (7 h)</button>';
    } else if (SE.type === 'matin') {
      conseil = '<div class="tip"><b>Avant l\'épreuve</b> : plus de nouvelle notion. Relisez seulement l\'antisèche si besoin, respirez, et faites confiance à ce que vous venez de réactiver.</div>';
      agenda = '';
    }
    return '<div class="cdone"><h3>Séance terminée</h3><p>' + SE.minutes + ' min · ' + (SE.appris.length ? pl(SE.appris.length, 'bloc') + ' appris · ' : '') + (SE.n ? SE.ok + ' bonne' + (SE.ok > 1 ? 's' : '') + ' réponse' + (SE.ok > 1 ? 's' : '') + ' sur ' + SE.n : 'aucune question') + '.</p>'
      + (SE.remise ? '<div class="ap-maitrise"><span>Blocs vérifiés et retenus</span><b>' + (SE.verifies - SE.oublies.length) + ' sur ' + SE.verifies + '</b><div class="meter"><i style="width:' + (SE.verifies ? (SE.verifies - SE.oublies.length) / SE.verifies * 100 : 0) + '%"></i></div></div>' : '<div class="ap-maitrise"><span>Maîtrise du module</span><b>' + SE.avant + ' % → ' + apres + ' %</b><div class="meter"><i style="width:' + apres + '%"></i></div></div>') + bilan
      + '<div class="ap-pause ap-pause-fin"><p class="sur">Pause</p><p class="big ap-pause-t"></p><p>Levez-vous et faites une vraie pause, sans écran : la mémoire consolide ce qui vient d\'être appris.</p></div>'
      + conseil
      + '<div class="btns"><button class="btn btn-primary" type="button" data-ap="nouvelle">Nouvelle séance</button>' + agenda + '<a class="btn" href="#plan">Retour au parcours</a></div></div>';
  }
  return '';
}
function apEtape() {
  if (!SE) { apAccueil(); return; }
  const e = SE.etapes[SE.i], tot = SE.etapes.length;
  if (e.t === 'acquis' && !SE.enPause) { marquerAppris(e.b); apSuivant(); return; }
  const tete = '<div class="ap-barre"><button class="lienbtn" type="button" data-ap="stop" aria-label="Arrêter la séance">Arrêter</button><span class="ap-chrono">' + ICO_CHRONO + '<span class="ap-chrono-t"></span></span><span class="prog">' + Math.min(SE.i + 1, tot) + '/' + tot + '</span></div><div class="meter"><i style="width:' + (SE.i / tot * 100) + '%"></i></div>';
  const h = SE.enPause && !SE.fini
    ? '<div class="ap-pause"><p class="sur">Pause · pomodoro ' + (SE.ph + 1) + '/' + SE.F.travail.length + ' terminé</p><p class="big ap-pause-t"></p><p>Levez-vous, bougez, regardez au loin, buvez un verre d\'eau. Une courte pause sans écran aide la mémoire à consolider ce qui vient d\'être appris.</p><button class="btn btn-plein" type="button" data-ap="reprendre">Reprendre : pomodoro ' + (SE.ph + 2) + '/' + SE.F.travail.length + '</button></div>'
    : etapeHtml(e);
  AP.innerHTML = tete + '<div class="ap-carte">' + h + '</div>';
  chrono();
}
function apSuivant() {
  const e = SE.etapes[SE.i];
  // après le diagnostic de la veille : on insère seulement les blocs manqués
  if (e && e.t === 'triage' && !e.fait) { e.fait = true; SE.etapes.splice(SE.i + 1, 0, ...etapesBlocs(SE.faibles, false, SE.faibles.length <= 4)); }
  SE.i++; razEtape();
  const suiv = SE.etapes[SE.i];
  if (SE.pauseDue && suiv && suiv.t !== 'fin') {
    if (SE.ph >= SE.F.travail.length - 1) terminer(); // dernier temps de travail écoulé : bilan, puis pause
    else demarrerPause();
  }
  apEtape(); window.scrollTo(0, 0);
}
/* réponse fausse : reprise en fin de séance, ou bloc noté faible (diagnostic), ou à réapprendre (remise à niveau) */
function apresErreur(e) {
  if (e.remise) { retirer(S.ap.appris, e.b); if (!SE.oublies.includes(e.b)) SE.oublies.push(e.b); save(); return; }
  if (e.diag) { if (!SE.faibles.includes(e.b)) SE.faibles.push(e.b); retirer(S.ap.appris, e.b); save(); return; }
  if (e.matin) { if (!S.ap.faibles.includes(e.b)) S.ap.faibles.push(e.b); save(); return; }
  if (e.retry || !e.q) return;
  const k = SE.etapes.findIndex((x, j) => j > SE.i && (x.t === 'carte' || x.t === 'fin' || x.t === 'exam' || x.t === 'antiseche'));
  SE.etapes.splice(k, 0, { t: 'mix', b: e.b, q: e.q, retry: true });
}
function lancer(type) { arreterAudio(); construireSeance(type); apEtape(); window.scrollTo(0, 0); }
if (AP) {
  AP.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-ap]'); if (!btn || btn.disabled) return;
    const a = btn.dataset.ap;
    if (a === 'cat') { apCat = btn.dataset.v; apAccueil(); return; }
    if (a === 'duree') { S.ap.duree = +btn.dataset.v; save(); apAccueil(); return; }
    if (a === 'go' || a === 'nouvelle') { lancer(String(S.ap.duree)); return; }
    if (a === 'seance') { lancer(btn.dataset.v); return; }
    if (a === 'stop') { SE = null; clearInterval(TIC); arreterAudio(); apAccueil(); dessinerFiche(); window.scrollTo(0, 0); return; }
    if (a === 'ics') { rappelAgenda(btn.dataset.v); return; }
    if (a === 'ecouter') { ecouter(btn); return; }
    if (a === 'reprendre') { SE.enPause = false; SE.ph++; SE.finPh = Date.now() + SE.F.travail[SE.ph] * 1000; apEtape(); window.scrollTo(0, 0); return; }
    const e = SE && SE.etapes[SE.i]; if (!e) return;
    if (a === 'conf') { SE.conf = btn.dataset.v; apEtape(); return; }
    if (a === 'voir') { SE.vu = true; apEtape(); return; }
    if (a === 'rep') {
      SE.rep = +btn.dataset.i; const q = QUEST[e.q], ok = SE.ordre[SE.rep].ok;
      if (e.t !== 'pre') {
        const bon = ok && SE.conf !== 'hasard';
        noter(ok);
        try { if (window.Compte) window.Compte.noterReponse(ID, q.id, bon, { ch: q.ch }); } catch (x) {}
        if (bon) { if (e.b && (e.t === 'rappel' || e.retry || e.diag)) marquerAppris(e.b); if (e.matin) { retirer(S.ap.faibles, e.b); save(); } } else apresErreur(e);
      }
      apEtape(); return;
    }
    if (a === 'vf') {
      SE.vfRep = +btn.dataset.v; const q = QUEST[e.q], ok = (SE.vfRep === 1) === e.vrai;
      noter(ok);
      try { if (window.Compte) window.Compte.noterReponse(ID, q.id, ok, { ch: q.ch }); } catch (x) {}
      if (!ok) apresErreur(e); else if (e.matin) { retirer(S.ap.faibles, e.b); save(); }
      apEtape(); return;
    }
    if (a === 'ex-sel') { const it = e.items[e.k], j = +btn.dataset.j, k = it.sel.indexOf(j); if (k >= 0) it.sel.splice(k, 1); else it.sel.push(j); btn.setAttribute('aria-pressed', String(k < 0)); return; }
    if (a === 'ex-suite') {
      if (e.k + 1 < e.items.length) { e.k++; apEtape(); window.scrollTo(0, 0); return; }
      e.fini = true;
      e.items.forEach((it) => {
        noter(it.props.every((p, j) => p.vrai === it.sel.includes(j)));
        // chaque proposition jugée compte pour la répétition espacée de sa question
        it.props.forEach((p, j) => { const juste = p.vrai === it.sel.includes(j), qq = QUEST[p.q]; try { if (window.Compte) window.Compte.noterReponse(ID, qq.id, juste, { ch: qq.ch }); } catch (x) {} if (!juste && qq.b && !S.ap.faibles.includes(qq.b)) S.ap.faibles.push(qq.b); });
      });
      save(); apEtape(); window.scrollTo(0, 0); return;
    }
    if (a === 'ord-ajout') { SE.ord.push(+btn.dataset.i); apEtape(); return; }
    if (a === 'ord-retire') { SE.ord.splice(+btn.dataset.k, 1); apEtape(); return; }
    if (a === 'ord-valider') { SE.ordFini = true; noter(SE.ord.every((i, k) => i === k)); apEtape(); return; }
    if (a === 'p-g') { SE.sel = +btn.dataset.i; SE.flash = null; apEtape(); return; }
    if (a === 'p-d') {
      if (SE.sel == null) return;
      const i = +btn.dataset.i;
      if (i === SE.sel) { SE.trouve.push(i); SE.flash = null; } else { SE.err++; SE.flash = i; }
      SE.sel = null;
      if (SE.trouve.length === e.ex.paires.length) noter(SE.err === 0);
      apEtape(); return;
    }
    if (a === 'leg') {
      const svg = btn.querySelector('svg'); if (!svg || !SE.cibles || SE.res.length >= SE.cibles.length) return;
      const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse()), [, x, y, r] = SE.cibles[SE.res.length];
      const ok = Math.hypot(p.x - x, p.y - y) <= r + 6;
      SE.res.push({ ok, x: Math.round(p.x), y: Math.round(p.y) });
      if (SE.res.length === SE.cibles.length) noter(SE.res.every((z) => z.ok)); else vibrer(ok);
      apEtape(); return;
    }
    if (a === 'carte') {
      const v = +btn.dataset.v, c = S.ap.c[e.id] || { x: 0, d: jour() };
      if (v === 0) { c.x = 0; c.d = jour(); if (!e.refait) SE.etapes.splice(SE.etapes.length - 1, 0, { t: 'carte', id: e.id, refait: true }); }
      else if (v === 1) { c.x = Math.max(1, c.x); c.d = jour(1); }
      else { c.x = Math.min(5, c.x + 1); c.d = jour(INTERVALLES[c.x]); }
      S.ap.c[e.id] = c; save(); apSuivant(); return;
    }
    if (a === 'suite') {
      if (btn.dataset.relire) { retirer(S.ap.appris, btn.dataset.relire); save(); }
      apSuivant();
    }
  });
  // état plus récent reçu du compte (autre appareil) : on le reprend
  window.addEventListener('compte-pret', () => {
    try {
      const r = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (r && (Number(r.t) || 0) > (Number(S.t) || 0) && !SE) { Object.assign(S, r); if (!S.ap || typeof S.ap !== 'object') S.ap = { appris: [], c: {} }; S.ap.appris = S.ap.appris || []; S.ap.c = S.ap.c || {}; S.ap.faibles = S.ap.faibles || []; route(); }
      apresSave();
      if (!SE && !$('v-apprendre').hidden) apAccueil();
    } catch (e) {}
  });
}
/* lien direct depuis l'accueil : ?seance=veille|matin|examen lance la séance */
function demarrageDirect() {
  const p = new URLSearchParams(location.search).get('seance');
  if (!AP || !['veille', 'matin', 'examen', 'faibles', 'remise'].includes(p)) return;
  history.replaceState(null, '', location.pathname + '#apprendre');
  route(); lancer(p);
}

/* ---------- navigation ---------- */
const vueOuverte = (v) => { const s = $('v-' + v); return !!s && (!s.dataset.ch || visible(s.dataset.ch)); };
function route() {
  const h = decodeURIComponent((location.hash || '').slice(1));
  let v = VUES.includes(h) ? h : vueDe(h) || VUES[0];
  if (!vueOuverte(v)) v = VUES[0];
  VUES.forEach((x) => { $('v-' + x).hidden = x !== v; });
  document.querySelectorAll('.mtabs a').forEach((a) => a.setAttribute('aria-current', a.dataset.v === v ? 'page' : 'false'));
  if (v === VUES[0]) dessinerParcours();
  if (v === 'apprendre' && AP) apEtape();
  dessinerFiche();
  if (v === 'cartes') { if (pend || !deck.length) { if (pend) mode = pend; construirePaquet(); pend = ''; } afficherCarte(); }
  if (v === 'quiz' && (pendQuiz || !qs.length)) { pendQuiz = false; lancerQuiz(questions().map((q) => q.id), true); }
  const el = h && !VUES.includes(h) ? $(h) : null;
  if (el && !el.hidden) el.scrollIntoView(); else window.scrollTo(0, 0);
}
addEventListener('hashchange', route);
window.addEventListener('catalogue', (e) => {
  const avant = [...MASQ].sort().join();
  lireMasques(e.detail);
  if ([...MASQ].sort().join() === avant) return; // rien n'a changé : ne pas relancer la série en cours
  appliquerMasques(); deck = []; qs = []; route();
});
appliquerMasques();
route();
demarrageDirect();
})();
