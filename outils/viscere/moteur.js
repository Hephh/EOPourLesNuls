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
const S = { b: [], known: [], rev: [], cpos: 0, order: null, qbest: null, qn: null, qdone: false };
try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (r && typeof r === 'object') Object.assign(S, r); } catch (e) {}
const ids = (a, ok) => (Array.isArray(a) ? [...new Set(a.filter((x) => typeof x === 'string' && ok(x)))] : []);
S.b = ids(S.b, (x) => BLOCS_TOUS.some((b) => b.id === x));
S.known = ids(S.known, (x) => !!CARTE[x]);
S.rev = ids(S.rev, (x) => !!CARTE[x]);
if (!Array.isArray(S.order) || S.order.length !== D.cartes.length || S.order.some((x) => !CARTE[x])) S.order = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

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
  Object.assign(S, { b: [], known: [], rev: [], cpos: 0, order: null, qbest: null, qn: null, qdone: false });
  save(); deck = []; qs = []; mode = 'all';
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

/* ---------- navigation ---------- */
const vueOuverte = (v) => { const s = $('v-' + v); return !!s && (!s.dataset.ch || visible(s.dataset.ch)); };
function route() {
  const h = decodeURIComponent((location.hash || '').slice(1));
  let v = VUES.includes(h) ? h : vueDe(h) || VUES[0];
  if (!vueOuverte(v)) v = VUES[0];
  VUES.forEach((x) => { $('v-' + x).hidden = x !== v; });
  document.querySelectorAll('.mtabs a').forEach((a) => a.setAttribute('aria-current', a.dataset.v === v ? 'page' : 'false'));
  if (v === VUES[0]) dessinerParcours();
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
})();
