/* Anatomie musculo-squelettique (P2, S1) : fiches. Un chapitre = des blocs { id, t: titre, h: texte (HTML), s: planche(s) ou schéma(s)
   de schemas.js, w: widget interactif (prono), n: notes, an: sujets liés, x: 1 = hors des cours fournis, large: 1 = schéma sous le texte }.
   carte(id) : carte d'identité d'un muscle (muscles.js) ; corrige(id) : réponse d'un sujet (annales.js), partie par partie : une correction
   se fait dans ces fichiers, pas ici.
   Notes : [type, texte], type = memo (mnémotechnique), piege, verif (à vérifier), corr (corrigé : erreur du support de cours), hors (hors cours).
   Les id ne changent jamais (progression). H.essentiel : points clés du Résumé. H.chiffres : { ch, q, r, m? }, tableau et cartes. */
(function () {
"use strict";
const H = window.ANATMSQ;
if (!H || !H.cas) return;
const tab = (tetes, lignes, c) => `<div class="tdefil"><table class="stack${tetes.length === 2 ? " t2" : ""}${c ? " " + c : ""}"><thead><tr>${tetes.map((t) => `<th>${t || '<span class="vh">Critère</span>'}</th>`).join("")}</tr></thead><tbody>${lignes.map((l) => `<tr>${l.map((x, i) => `<td data-l="${tetes[i]}"><span>${x}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const ul = (l) => `<ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const ol = (l) => `<ol class="etapes">${l.map((x) => `<li>${x}</li>`).join("")}</ol>`;
const doi = (id, t) => `<a href="https://doi.org/${id}" target="_blank" rel="noopener">${t}</a>`;
const dl = (l) => `<dl class="mu-dl">${l.map(([t, c]) => `<div><dt>${t}</dt><dd>${c}</dd></div>`).join("")}</dl>`;
/* carte d'identité d'un muscle ; image : muscle seul sur les os (img/mu-<id>.webp) */
H.imageMuscle = (id, c) => { const m = H.muscle[id], t = (H.images || {})[id]; return t ? `<img class="${c || "mu-img"}" src="anat-msq/img/mu-${id}.webp" width="${t[0]}" height="${t[1]}" alt="${c === "mu-q" ? "Muscle à reconnaître, en rouge sur le squelette" : m.n + ", en rouge sur le squelette"}" loading="lazy" decoding="async">` : ""; };
const carte = (id, sans) => {
  const m = H.muscle[id], t = (l) => (l.length > 1 ? ul(l) : l[0]);
  return `<div class="mu-carte">${H.imageMuscle(id)}<div><p class="mu-lo">${m.lo}${m.al.length ? `<span> · Autre nom : ${m.al.join(", ")}</span>` : ""}</p>`
    + dl([["Origine", m.O], ["Trajet", m.J], ["Terminaison", m.T], ["Fonctions", m.F], ["Innervation", m.I], ["Rapports", m.R]].filter(([k, l]) => l && l.length && !(sans || []).includes(k)).map(([k, l]) => [k, t(l)])) + `</div></div>`;
};
H.carteMuscle = carte;
/* bloc « carte d'un muscle » */
const mu = (id, bid, x) => Object.assign({ id: bid, t: H.muscle[id].n, mu: id, h: carte(id) }, H.muscle[id].an ? { an: [H.muscle[id].an] } : null, x);
const CAS = Object.fromEntries(H.cas.map((c) => [c.id, c]));
const corrige = (id, quoi) => dl(CAS[id].qs.filter((_, i) => !quoi || quoi.includes(i)).map((q) => [q.q, q.r]));
const su = (id, bid, t, x) => Object.assign({ id: bid, t, an: [id], h: corrige(id) }, x);

H.fiches = {
/* ============================================================== bras */
bras: { resume: "Cinq muscles, deux loges, deux nerfs : le musculo-cutané fléchit le coude, le radial l'étend.", blocs: [
  { id: "br-loges", t: "Deux loges, deux nerfs", s: ["bras-ant"],
    h: tab(["Loge", "Muscles", "Nerf", "Action sur le coude"], [
      ["Antérieure, plan superficiel", "Biceps brachial", "Musculo-cutané", "Flexion"],
      ["Antérieure, plan profond", "Coraco-brachial, brachial", "Musculo-cutané", "Flexion (brachial)"],
      ["Postérieure", "Triceps brachial, anconé", "Radial", "Extension"]])
      + `<p>Les deux loges sont séparées par les cloisons intermusculaires médiale et latérale.</p>`,
    n: [["memo", "<b>CBB</b> en avant : <b>C</b>oraco-brachial, <b>B</b>rachial, <b>B</b>iceps, tous au nerf musculo-cutané."]] },
  mu("bic", "br-biceps", { an: ["b7"], n: [["piege", "Le chef long part <b>au-dessus</b> de la cavité glénoïdale (supraglénoïdal), celui du triceps <b>au-dessous</b> (infraglénoïdal)."], ["piege", "Tubérosité <b>radiale</b> : biceps. Tubérosité <b>ulnaire</b> : brachial."]] }),
  mu("bra", "br-brachial", { an: ["b9"], n: [["piege", "Fléchisseur seulement : il se termine sur l'ulna, qui ne tourne pas. Aucune action de supination."]] }),
  mu("cb", "br-coraco", { n: [["memo", "Son nom donne ses insertions : du <b>coraco</b>ïde à l'humérus (<b>brachial</b>). Seul muscle du bras traversé par un nerf."]] }),
  mu("tri", "br-triceps", { an: ["b8"], s: ["bras-post"], n: [["memo", "Vaste <b>latéral</b> au-dessus du sillon, vaste <b>médial</b> au-dessous : le nerf radial passe entre les deux."]] }),
  mu("anc", "br-ancone", { n: [["memo", "Triangle entre l'épicondyle latéral et l'olécrâne : il continue le triceps en dehors."]] }),
  { id: "br-sillon", t: "Sillon du nerf radial", an: ["n7"],
    h: `<p>Gouttière de la face postérieure de l'humérus, oblique <b>en bas et en dehors</b>. Elle contient le <b>nerf radial</b> et l'<b>artère profonde du bras</b>.</p>`
      + ul(["Au-dessus : insertion du vaste latéral du triceps.", "Au-dessous : insertion du vaste médial.", "Recouverte par le vaste latéral."])
      + `<p>Une fracture de la diaphyse de l'humérus expose le nerf : main tombante, extension du poignet et des doigts impossible.</p>` },
  { id: "br-insertions", t: "Insertions à ne pas confondre",
    h: tab(["Relief", "Muscle"], [
      ["Processus coracoïde, sommet", "Coraco-brachial et chef court du biceps (tendon commun)"], ["Tubercule supraglénoïdal", "Chef long du biceps"], ["Tubercule infraglénoïdal", "Chef long du triceps"],
      ["Tubérosité radiale", "Biceps brachial"], ["Tubérosité ulnaire (coronoïde)", "Brachial"], ["Olécrâne", "Triceps brachial ; anconé sur la face latérale"]]) }
] },

/* ============================================================== os du coude */
"coude-os": { resume: "Trois extrémités : la palette de l'humérus, la tête du radius, le crochet de l'ulna. Les surfaces articulaires tombent à l'examen.", blocs: [
  { id: "os-palette", t: "Palette humérale", an: ["b1"], s: ["coude-ant"],
    h: `<p>Extrémité inférieure de l'humérus, <b>aplatie d'avant en arrière</b> et <b>déjetée en avant : 45°</b> avec la diaphyse. Son diamètre transversal est plus grand que l'antéro-postérieur.</p><p>Surfaces articulaires, de dedans en dehors : <b>trochlée</b>, <b>zone capitulo-trochléenne</b>, <b>capitulum</b>. De chaque côté, un épicondyle palpable.</p>`,
    n: [["memo", "Le <b>C</b>apitulum est sur le <b>C</b>ôté (latéral), la trochlée du côté du tronc."]] },
  { id: "os-trochlee", t: "Trochlée", an: ["b1"], s: ["coude-post"],
    h: `<p>Poulie enroulée autour du bord inférieur de la palette, arc de <b>330°</b>, plus large en arrière.</p>`
      + ul(["<b>Deux joues</b>, convexes dans tous les sens ; la joue médiale est plus volumineuse et descend plus bas.", "<b>Une gorge</b> oblique : en bas et en dedans en avant, en haut et en dedans en arrière.", "Elle répond à l'<b>incisure trochléaire</b> de l'ulna.", "Au-dessus : fossette <b>coronoïdienne</b> en avant, fossette <b>olécranienne</b> en arrière. La capsule s'attache à leurs bords."]),
    n: [["corr", "Le cours d'ostéologie donne une gorge « verticale » en avant, celui d'arthrologie une gorge oblique en bas et en dedans : retenir l'obliquité, qui explique le valgus et le déplacement de l'axe."]] },
  { id: "os-capitulum", t: "Capitulum et zone conoïde", an: ["b1"],
    h: `<p><b>Capitulum</b> (ancien condyle) : demi-sphère de <b>180°</b>, à la face antérieure. Il regarde <b>en bas et en avant</b> et répond à la cupule de la tête radiale. Au-dessus : fossette radiale (supra-condylienne).</p><p><b>Zone capitulo-trochléenne</b> (conoïde), entre les deux : elle répond au <b>biseau</b> de la tête radiale.</p>` },
  { id: "os-epimed", t: "Épicondyle médial (épitrochlée)",
    h: `<p>Saillant, il descend plus bas que le latéral.</p>`
      + tab(["Face", "Éléments"], [["Antérieure, plan superficiel", "Rond pronateur, fléchisseur radial du carpe, long palmaire, fléchisseur ulnaire du carpe"], ["Antérieure, plan profond", "Fléchisseur superficiel des doigts, ligament latéral interne, capsule"], ["Postérieure", "Gouttière verticale du <b>nerf ulnaire</b>"]]),
    n: [["memo", "De dehors en dedans : <b>R</b>ond pronateur, fléchisseur <b>R</b>adial, long <b>P</b>almaire, fléchisseur <b>U</b>lnaire. Quatre doigts posés sur l'épicondyle médial donnent leur direction."]] },
  { id: "os-epilat", t: "Épicondyle latéral", an: ["a10"],
    h: tab(["Face", "Éléments"], [["Antérieure, plan superficiel", "Court extenseur radial du carpe, extenseur des doigts, extenseur du petit doigt, extenseur ulnaire du carpe"], ["Antérieure, plan profond", "Supinateur (faisceau superficiel), ligament latéral externe, capsule"], ["Postérieure", "Anconé"]]),
    n: [["piege", "Le brachio-radial et le long extenseur radial du carpe ne partent pas de l'épicondyle, mais du bord latéral de l'humérus, au-dessus."]] },
  { id: "os-radius", t: "Extrémité supérieure du radius", s: ["coude-ant"],
    h: ul(["<b>Tête</b>, cylindrique, ovale, en surplomb du col. Face supérieure : <b>cupule</b> (capitulum) et <b>biseau</b>, en avant et en dedans (zone conoïde). <b>Pourtour</b> cartilagineux, plus haut en avant et en dedans : incisure radiale de l'ulna en dedans, ligament annulaire ailleurs.",
      "<b>Col</b>, oblique en bas et en dedans : capsule, supinateur, ligament carré à la face médiale.", "<b>Tubérosité radiale</b>, à la partie antéro-médiale, à la jonction du col et de la diaphyse : tendon du biceps en arrière, bourse séreuse en avant."]),
    n: [["verif", "Arc de la tête radiale : 40° dans le cours d'ostéologie, 140° dans celui d'arthrologie. Explication probable : 40° pour la cupule, 140° pour le mouvement qu'elle permet sur le capitulum (180 − 40)."]] },
  { id: "os-olecrane", t: "Olécrâne : cinq faces", s: ["ulna-sup"],
    h: tab(["Face", "Description et insertions"], [["Antérieure", "Articulaire avec la trochlée ; surplombée par le <b>bec olécranien</b>"], ["Supérieure", "<b>Triceps</b> en arrière, capsule en avant, bourse séreuse entre les deux"], ["Postérieure", "Bifurcation du bord postérieur : fléchisseur ulnaire du carpe en dedans, extenseur ulnaire du carpe en dehors"], ["Latérale", "Capsule, ligament latéral externe, <b>anconé</b>, triceps"], ["Médiale", "Capsule, ligament latéral interne, fléchisseur profond des doigts, triceps"]]) },
  { id: "os-coronoide", t: "Processus coronoïde : quatre faces", s: ["coude-ant"],
    h: tab(["Face", "Description et insertions"], [["Supérieure", "Articulaire avec la trochlée ; en avant, le bec et le <b>tubercule coronoïdien</b> (ligament latéral interne)"], ["Antérieure", "De dehors en dedans : long fléchisseur du pouce, <b>brachial</b> (tubérosité ulnaire), rond pronateur, fléchisseur superficiel des doigts ; en bas, fléchisseur profond"], ["Médiale", "Fléchisseur profond des doigts"], ["Latérale", "<b>Incisure radiale</b> de l'ulna : bord antérieur et bord postérieur pour le ligament annulaire, bord inférieur pour le ligament carré"]]) },
  { id: "os-incisure", t: "Incisure trochléaire", an: ["b3"],
    h: `<p>Arc de <b>190°</b>, formé par la face antérieure de l'olécrâne et la face supérieure du processus coronoïde, séparées par un sillon transversal.</p><p>Une <b>crête longitudinale</b>, du bec olécranien au bec coronoïdien, répond à la gorge de la trochlée et sépare deux surfaces pour les joues. La capsule s'insère au pourtour ; les deux becs sont <b>intra-capsulaires</b>.</p>` },
  { id: "os-arcs", t: "Arcs articulaires",
    h: tab(["Surface", "Arc"], [["Trochlée", "330°"], ["Incisure trochléaire", "190°"], ["Capitulum", "180°"], ["Tête radiale", "40° ou 140° selon le cours"]])
      + `<p>330 − 190 = <b>140°</b> et 180 − 40 = <b>140°</b> : amplitude permise par les surfaces, proche de la flexion active (145°).</p>` }
] },

/* ============================================================== coude */
coude: { resume: "Une seule cavité, trois articulations de types différents, deux groupes de mouvements : flexion-extension et pronosupination.", blocs: [
  { id: "cd-types", t: "Trois articulations dans une cavité", an: ["b3"], s: ["coude-ant"],
    h: tab(["Articulation", "Type", "Mouvement"], [["Huméro-ulnaire", "<b>Trochléenne</b>", "Flexion, extension"], ["Huméro-radiale", "<b>Énarthrose</b>", "Suit les deux autres"], ["Radio-ulnaire supérieure", "<b>Trochoïde</b>", "Pronation, supination"]]),
    n: [["memo", "<b>T-E-T</b>, de dedans en dehors puis entre les os : <b>T</b>rochléenne, <b>É</b>narthrose, <b>T</b>rochoïde."]] },
  { id: "cd-capsule", t: "Capsule et synoviale",
    h: ul(["<b>Humérus</b> : bord latéral du capitulum, bords des fossettes radiale, coronoïdienne et olécranienne, bord médial de la trochlée. Les épicondyles restent en dehors.", "<b>Ulna</b> : pourtour des surfaces articulaires, sauf au niveau des becs.", "<b>Radius</b> : col, à un demi-centimètre de la tête.", "Mince, adhérente au ligament annulaire, renforcée par les ligaments."])
      + `<p><b>Synoviale</b> : trois culs-de-sac. Antérieur (fossettes radiale et coronoïdienne), postérieur (fossette olécranienne), inférieur (autour du col du radius).</p>` },
  { id: "cd-lli", t: "Ligament latéral interne", an: ["b4"],
    h: `<p>Le <b>plus puissant</b> (160 kg). De l'épicondyle médial, le long de la trochlée, en dehors des muscles épitrochléens.</p>`
      + tab(["Faisceau", "Direction", "Terminaison"], [["Antérieur", "En bas et en avant", "Entre le bec et le tubercule coronoïdiens"], ["Moyen, épais et large", "En bas et en avant", "Tubercule coronoïdien"], ["Postérieur (<b>Bardinet</b>)", "En bas et en arrière", "Face médiale de l'olécrâne"]]) },
  { id: "cd-lle", t: "Ligament latéral externe", an: ["b4"],
    h: `<p>100 kg. De l'épicondyle latéral, le long du capitulum, en dedans des muscles épicondyliens.</p>`
      + tab(["Faisceau", "Direction", "Terminaison"], [["Antérieur", "Cravate la tête radiale <b>en avant</b>", "Bord antérieur de l'incisure radiale de l'ulna"], ["Moyen", "Cravate la tête radiale <b>en arrière</b>", "Bord postérieur de l'incisure radiale"], ["Postérieur", "En bas et en arrière", "Face latérale de l'olécrâne"]]),
    n: [["piege", "Aucun faisceau ne s'insère sur le radius : il doit pouvoir tourner."]] },
  { id: "cd-annulaire", t: "Ligament annulaire", an: ["b2"], h: corrige("b2") },
  { id: "cd-carre", t: "Ligament carré (de Denucé)", s: ["ulna-sup"],
    h: `<p>Quadrilatère, presque <b>horizontal</b>, sous la tête radiale. Tendu du <b>bord inférieur de l'incisure radiale</b> de l'ulna à la <b>face médiale du col</b> du radius. Il renforce la capsule et limite la pronation comme la supination.</p>`,
    n: [["corr", "Le cours l'appelle « ligament carré ou radio-ulnaire inférieur ». Il appartient à l'articulation radio-ulnaire <b>supérieure</b> ; les ligaments radio-ulnaires inférieurs sont au poignet."]] },
  { id: "cd-flexion", t: "Flexion du coude", an: ["b5"], h: corrige("b5"),
    n: [["verif", "Une phrase du cours, « 3 fossettes = 1° en plus », n'a pas pu être expliquée : à demander à l'enseignant."]] },
  { id: "cd-extension", t: "Extension du coude", an: ["b6"], h: corrige("b6"),
    n: [["memo", "Flexion arrêtée par le <b>coronoïde</b>, extension arrêtée par l'<b>olécrâne</b>. Faisceaux postérieurs tendus en flexion, antérieurs en extension."]] },
  { id: "cd-valgus", t: "Valgus et axe du coude",
    h: `<p>En position anatomique, l'humérus et l'ulna forment un angle de <b>170°</b> : valgus physiologique, l'ulna étant oblique en bas et en dehors. Deux causes : la joue médiale de la trochlée descend plus bas, et la gorge est oblique en arrière.</p><p>L'axe de flexion est perpendiculaire à la gorge. Il se déplace d'environ <b>10°</b> : oblique en haut et en dedans en flexion, en bas et en dedans en fin d'extension.</p>` },
  { id: "cd-stabilite", t: "Stabilité du coude",
    h: tab(["Position", "Huméro-ulnaire", "Huméro-radiale"], [["Extension, traction (port d'un objet)", "Très bonne : ligaments latéraux (100 et 160 kg), triceps, biceps, brachial", "Mauvaise : ligament annulaire et biceps seuls ; tendance à la luxation vers le bas"], ["Extension, pression (chute sur la main)", "Bonne : processus coronoïde contre la trochlée", "Bonne : tête radiale contre le capitulum"], ["Flexion", "Bonne : crochet ulnaire tenu par le brachial et le triceps", "Instable : le biceps tire la tête radiale vers le haut"]]) }
] },

/* ============================================================== radius et ulna */
"avb-os": { resume: "Deux os courbés, unis en haut, en bas et par une membrane : tout y prépare la pronosupination.", blocs: [
  { id: "av-radius", t: "Diaphyse du radius", s: ["ru-ant"],
    h: `<p>En dehors de l'ulna. Dans le plan frontal : <b>concave en dehors</b> en haut, <b>concave en dedans</b> en bas (courbure pronatrice). Dans le plan sagittal : concave en avant. Sans ces courbures, pas de pronosupination.</p>`
      + tab(["Face ou bord", "Insertions"], [["Antérieure", "Deux tiers supérieurs : long fléchisseur du pouce. Tiers inférieur : carré pronateur"], ["Postérieure", "Partie moyenne : long abducteur du pouce, puis court extenseur du pouce. En bas glissent les tendons de l'extenseur des doigts"], ["Latérale", "En haut : supinateur. Au milieu : <b>rond pronateur</b>, sommet de la courbure"], ["Bord antérieur", "Fléchisseur superficiel des doigts, supinateur"], ["Bord médial (interosseux)", "Corde oblique, fléchisseur profond des doigts, membrane interosseuse"]]),
    n: [["corr", "Le cours place aussi une insertion du rond pronateur à la partie inférieure de la face postérieure. Elle est à la partie moyenne de la face <b>latérale</b>, comme il l'écrit quelques lignes plus bas."]] },
  { id: "av-radius-inf", t: "Extrémité inférieure du radius : cinq faces", s: ["avb-inf"],
    h: tab(["Face", "Description"], [["Antérieure", "Carré pronateur ; ligament radio-carpien antérieur"], ["Latérale", "Base de la styloïde : brachio-radial. Gouttière antérieure et gouttière postérieure"], ["Postérieure", "Deux gouttières, ligament radio-carpien postérieur"], ["Médiale", "Triangulaire : carré pronateur en haut, <b>incisure ulnaire</b> en bas, avec le ligament triangulaire à son bord inférieur"], ["Inférieure", "Articulaire, concave, vers le bas, l'avant et le dedans : <b>scaphoïde</b> en dehors, <b>lunatum</b> en dedans, séparés par une crête"]]),
    n: [["corr", "Le cours fait répondre l'incisure ulnaire au « pourtour de la tête radiale » : il s'agit de la tête <b>ulnaire</b>."]] },
  { id: "av-gouttieres", t: "Gouttières du radius et de l'ulna",
    h: tab(["Gouttière", "Tendons"], [["Latérale antérieure (radius)", "Long abducteur et court extenseur du pouce"], ["Latérale postérieure (radius)", "Long extenseur radial du carpe en dehors, court extenseur radial en dedans"], ["Postérieure, en dehors (radius)", "Long extenseur du pouce"], ["Postérieure, en dedans (radius)", "Extenseur des doigts et extenseur de l'index"], ["Antérieure (ulna)", "Fléchisseur ulnaire du carpe"], ["Postérieure (ulna)", "Extenseur ulnaire du carpe"]]),
    n: [["corr", "Dans la gouttière latérale antérieure, le cours met le long abducteur en arrière et le court extenseur en avant. C'est l'inverse : le long abducteur est <b>en avant</b>, comme au bord antérieur de la tabatière anatomique. Une cloison les sépare chez un tiers des personnes environ (" + doi("10.1016/s0363-5023(09)91111-x", "étude anatomique") + ")."]] },
  { id: "av-ulna", t: "Diaphyse de l'ulna", s: ["ru-post"],
    h: `<p>En dedans du radius. Courbures inverses, beaucoup moins marquées ; concave en avant.</p>`
      + tab(["Face ou bord", "Insertions"], [["Antérieure", "Deux tiers supérieurs : fléchisseur profond des doigts. Tiers inférieur : carré pronateur"], ["Médiale", "Deux tiers supérieurs : fléchisseur profond des doigts. En bas : sous la peau"], ["Postéro-latérale", "En haut : <b>anconé</b>. Champ latéral, de haut en bas : long abducteur, court extenseur, long extenseur du pouce, extenseur de l'index. Champ médial : glissement de l'extenseur ulnaire du carpe"], ["Bord latéral (interosseux)", "Membrane interosseuse ; en haut, il se divise autour de la <b>fosse bicipitale</b> (supinateur)"], ["Bord postérieur, en S", "Fléchisseur ulnaire du carpe en dedans, extenseur ulnaire du carpe en dehors"]]) },
  { id: "av-ulna-inf", t: "Tête et styloïde de l'ulna",
    h: ul(["<b>Tête</b> : pourtour en croissant, articulaire avec l'incisure ulnaire du radius ; face inférieure articulaire avec le ligament triangulaire.", "<b>Processus styloïde</b> : en dedans et un peu en arrière. Base : ligament triangulaire. Sommet : ligament latéral interne du poignet."])
      + `<p>La styloïde <b>radiale</b> descend <b>1 à 1,5 cm</b> plus bas que l'ulnaire : l'abduction du poignet est donc plus limitée que l'adduction.</p>`,
    n: [["piege", "Tête du radius : <b>en haut</b>. Tête de l'ulna : <b>en bas</b>."]] },
  { id: "av-triangulaire", t: "Radio-ulnaire inférieure et ligament triangulaire", an: ["a14"], s: ["avb-inf"], h: corrige("a14") },
  { id: "av-membrane", t: "Membrane interosseuse", an: ["a15"], s: ["ru-ant"], h: corrige("a15"),
    n: [["verif", "Sa partie la plus solide, la bande centrale, va du radius, en haut, à l'ulna, en bas : même sens que la couche antérieure du cours (" + doi("10.1016/j.jhsa.2008.10.025", "étude anatomique") + ")."], ["piege", "Proposition J du sujet blanc de janvier 2027 : « de l'ulna vers le radius » est faux."]] },
  { id: "av-corde", t: "Corde oblique (de Weitbrecht)",
    h: dl([["Origine", "Face antérieure du processus coronoïde, près du bord latéral, au-dessus du long fléchisseur du pouce."], ["Trajet", "Oblique en bas et en dehors : sens inverse de la membrane interosseuse."], ["Terminaison", "Bord médial du radius, sous la tubérosité radiale."]]) }
] },

/* ============================================================== pronosupination */
pronosup: { resume: "Le radius tourne autour de l'ulna. Deux sujets d'examen à savoir réciter : pronation et supination.", blocs: [
  { id: "ps-def", t: "Définitions, position de référence, axe", an: ["a2", "a3"], w: ["prono"],
    h: `<p><b>Pronation</b> : paume vers le bas, pouce en dedans. <b>Supination</b> : paume vers le haut, pouce en dehors.</p>`
      + ul(["<b>Position de référence</b> : coude fléchi à 90°, collé au corps (pour ne pas faire tourner l'épaule), paume en dedans, pouce en haut, poignet en rectitude.", "<b>Axe</b> longitudinal : centres de la tête radiale et de la tête ulnaire, prolongé par le 3e doigt.", "<b>Ulna</b> supposée fixe, radius mobile."]),
    n: [["memo", "<b>Sup</b>ination : on porte la <b>soup</b>e dans la paume. <b>Pro</b>nation : on <b>prend</b> par le dessus."], ["corr", "Dans le cours, l'axe de la supination reprend par erreur le texte de la position de référence : c'est le même axe que celui de la pronation."]] },
  { id: "ps-compar", t: "Pronation et supination côte à côte", an: ["a2", "a3"], large: 1,
    h: tab(["", "Pronation", "Supination"], [
      ["Amplitude", "<b>85°</b>", "<b>90°</b>"], ["Tête radiale", "Tourne en dedans dans son anneau", "Tourne en dehors dans son anneau"], ["Cupule", "En dedans sous le capitulum", "En dehors sous le capitulum"], ["Biseau", "Glisse sous la zone conoïde", "Se dégage de la zone conoïde"],
      ["Axe de la tête", "Se déplace en dehors : grand diamètre", "Petit diamètre"], ["Face supérieure de la tête", "S'incline en dehors", "Horizontale"], ["Radio-ulnaire inférieure", "Le radius tourne en dedans autour de la tête ulnaire", "Mécanisme inverse"], ["Fin du mouvement", "Diaphyses <b>croisées</b>, radius en avant", "Diaphyses <b>parallèles</b>"],
      ["Muscles moteurs", "Carré pronateur (déroulement), rond pronateur (traction) : <b>nerf médian</b>", "Supinateur (déroulement, <b>nerf radial</b>), biceps (traction, <b>nerf musculo-cutané</b>)"],
      ["Ligaments tendus", "Ligament carré, radio-ulnaire inférieur <b>postérieur</b>", "Ligament carré, radio-ulnaire inférieur <b>antérieur</b>, membrane interosseuse"], ["Autre limite", "Muscles antérieurs comprimés", "Incisure ulnaire contre la styloïde ulnaire"]]),
    n: [["memo", "Un muscle qui <b>déroule</b> et un muscle qui <b>tire</b> au sommet de la courbure, de chaque côté."],
      ["verif", "Déplacement de l'axe de la tête radiale : le cours l'écrit « en dehors » dans les deux mouvements. Les mesures montrent un déplacement en avant et en dehors en pronation, donc inverse en supination (" + doi("10.1016/j.jse.2015.07.002", "étude en trois dimensions") + ")."],
      ["verif", "Ligaments radio-ulnaires : le cours tend le postérieur en pronation et l'antérieur en supination, comme " + doi("10.1016/s0363-5023(10)80075-9", "cette étude") + " ; d'autres décrivent l'inverse pour leurs fibres profondes."]] },
  { id: "ps-secondaires", t: "Les quatre mouvements associés de la tête radiale", an: ["a3"],
    h: `<p>En <b>pronation</b>, en plus de la rotation dans l'anneau :</p>` + ol(["La <b>cupule</b> tourne en dedans sous le capitulum.", "Le <b>biseau</b> glisse en dedans sous la zone conoïde.", "L'<b>axe</b> de la tête se déplace en dehors : la tête ovale présente son grand diamètre et libère la place de la tubérosité radiale, face à la fosse bicipitale.", "Le <b>plan</b> de la face supérieure s'incline en dehors : les diaphyses se croisent."]),
    n: [["memo", "<b>C-B-A-P</b> : <b>C</b>upule, <b>B</b>iseau, <b>A</b>xe, <b>P</b>lan."]] },
  { id: "ps-muscles", t: "Muscles moteurs", an: ["a8"],
    h: tab(["Mouvement", "Muscle", "Mode d'action", "Nerf"], [["Pronation", "Carré pronateur", "Déroulement", "Médian"], ["Pronation", "Rond pronateur", "Traction au sommet de la courbure", "Médian"], ["Supination", "Supinateur", "Déroulement", "Radial"], ["Supination", "Biceps brachial", "Traction au sommet de la courbure", "Musculo-cutané"]]),
    n: [["memo", "Trois nerfs pour tourner la main : <b>médian</b> pour la pronation, <b>radial</b> et <b>musculo-cutané</b> pour la supination."]] },
  { id: "ps-angle", t: "Angle de croisement des deux os",
    h: `<p>Proposition F du sujet blanc de janvier 2027 : « leurs axes longitudinaux forment un angle d'environ 30° ». Le croisement est exact ; l'angle ne figure dans aucun des cours fournis.</p>`,
    n: [["verif", "Aucune mesure publiée de 30° retrouvée. Sur le modèle en trois dimensions qui sert aux planches du module, l'angle entre les axes des deux os est d'environ 12° en pronation complète. À demander aux enseignants ; la proposition ne compte pas dans la note des sujets blancs."]] }
] },

/* ============================================================== loge antérieure */
"loge-ant": { resume: "Huit muscles en quatre plans, presque tous au nerf médian. Le sujet « Décrire le muscle… » y pioche souvent.", blocs: [
  { id: "la-plans", t: "Quatre plans, huit muscles", s: ["avb-ant"],
    h: `<p>Plans comptés de la profondeur à la surface.</p>` + tab(["Plan", "Muscles", "Nerf"], [["Premier, profond", "Carré pronateur", "Médian"], ["Deuxième", "Fléchisseur profond des doigts, long fléchisseur du pouce", "Médian ; moitié médiale du fléchisseur profond : nerf ulnaire"], ["Troisième", "Fléchisseur superficiel des doigts", "Médian"], ["Quatrième, superficiel", "De dehors en dedans : rond pronateur, fléchisseur radial du carpe, long palmaire, fléchisseur ulnaire du carpe", "Médian, sauf le fléchisseur <b>ulnaire</b> : nerf ulnaire"]]),
    n: [["memo", "De la profondeur à la surface : 1, 2, 1, puis 4 muscles."], ["piege", "À l'avant-bras, le nerf <b>ulnaire</b> ne commande qu'un muscle et demi : fléchisseur ulnaire du carpe et moitié médiale du fléchisseur profond."]] },
  mu("rp", "la-rp", { n: [["memo", "Le nerf <b>médian</b> passe entre ses deux chefs. Le nerf ulnaire passe entre ceux du fléchisseur <b>ulnaire</b> du carpe, le radial entre ceux du supinateur."]] }),
  mu("frc", "la-frc", { n: [["verif", "Son tendon a son propre tunnel, séparé du canal carpien, contre le trapèze ; il se termine surtout sur M2, avec une part vers M3 (" + doi("10.2106/00004623-199407000-00008", "étude anatomique") + ")."]] }),
  mu("lp", "la-lp", { n: [["piege", "Son tendon passe <b>en avant</b> du rétinaculum : il n'est pas dans le canal carpien. Il manque chez une partie de la population."]] }),
  mu("fuc", "la-fuc", { an: ["a18"], n: [["corr", "Le cours de myologie lui donne « flexion et abduction (selon l'axe de la main) », celui de cinésiologie le classe parmi les <b>adducteurs</b> du poignet : inclinaison ulnaire."], ["memo", "Trois « ulnaire » : muscle, nerf, et artère, tous du même côté au poignet."]] }),
  mu("fcs", "la-fcs", { an: ["a16"], s: ["avb-ant-moy"], n: [["memo", "<b>S</b>uperficiel = <b>P2</b>, <b>P</b>rofond = <b>P3</b> : plus le muscle est profond, plus il va loin."]] }),
  mu("fcp", "la-fcp", { n: [["memo", "Le <b>P</b>rofond <b>P</b>erfore, le superficiel est perforé."]] }),
  mu("lfp", "la-lfp", { an: ["a17"], s: ["avb-ant-prof"] }),
  mu("cp", "la-cp", { an: ["a1"], n: [["memo", "Un carré qui va d'un os à l'autre, au tiers inférieur : il s'enroule en supination, se déroule en pronation."], ["piege", "Sujet du blanc de janvier 2027 : penser au <b>débord</b> sur la face médiale du radius et au trajet le plus profond de la loge."]] }),
  { id: "la-median", t: "Muscles du nerf médian : origines et fonctions", an: ["a9"], h: corrige("a9") }
] },

/* ============================================================== loges latérale et postérieure */
"loge-post": { resume: "Douze muscles, un seul nerf : le radial. L'épicondyle latéral, la tabatière et le supinateur reviennent dans les annales.", blocs: [
  { id: "lp-plans", t: "Trois groupes, un nerf", s: ["avb-post"],
    h: tab(["Groupe", "Muscles"], [["Latéral", "Brachio-radial, long extenseur radial du carpe, court extenseur radial du carpe, supinateur"], ["Postérieur, plan superficiel", "Extenseur des doigts, extenseur du petit doigt, extenseur ulnaire du carpe, anconé"], ["Postérieur, plan profond", "Long abducteur du pouce, court extenseur du pouce, long extenseur du pouce, extenseur de l'index"]])
      + `<p>Innervation : <b>nerf radial</b> pour tous. Tronc du nerf : brachio-radial, long extenseur radial, anconé. Branche profonde : les autres.</p>`,
    n: [["piege", "Le <b>brachio-radial</b> est fléchisseur du coude, bien qu'il dépende du nerf radial."]] },
  mu("brr", "lp-brr", { an: ["a19"] }),
  mu("lerc", "lp-lerc", { an: ["a20"], n: [["memo", "<b>L</b>ong = M<b>2</b>, <b>C</b>ourt = M<b>3</b> : le long s'arrête au premier des deux."]] }),
  mu("cerc", "lp-cerc"),
  mu("sup", "lp-sup", { an: ["a7", "a8"], s: ["avb-post-prof"] }),
  mu("ecd", "lp-ecd", { an: ["a22"] }),
  mu("ev", "lp-ev"),
  mu("euc", "lp-euc", { an: ["a23"] }),
  mu("labd", "lp-labd", { n: [["corr", "Le cours place le court extenseur du pouce « au-dessus » du long abducteur. Il naît <b>au-dessous</b> de lui, comme dans la liste des insertions de l'ulna."]] }),
  mu("cext", "lp-cext"),
  mu("lext", "lp-lext", { an: ["a21"], n: [["memo", "Pouce : long abducteur sur <b>M1</b>, court extenseur sur <b>P1</b>, long extenseur sur <b>P2</b>. Un os plus loin à chaque fois."]] }),
  mu("eii", "lp-eii"),
  { id: "lp-tabatiere", t: "Tabatière anatomique", an: ["a11"], s: ["tabatiere"], h: corrige("a11"),
    n: [["memo", "Bord antérieur à <b>deux</b> tendons (long abducteur, court extenseur), bord postérieur à <b>un</b> (long extenseur). Une douleur au fond, après une chute, fait craindre une fracture du scaphoïde."]] },
  { id: "lp-epicondyle", t: "Muscles de l'épicondyle latéral : terminaisons et fonctions", an: ["a10"], h: corrige("a10") }
] },

/* ============================================================== carpe et poignet */
poignet: { resume: "Huit os en deux rangées, deux articulations qui se partagent chaque mouvement.", blocs: [
  { id: "po-carpe", t: "Huit os, deux rangées", s: ["carpe-ant"],
    h: tab(["Rangée", "De dehors en dedans"], [["Première, antébrachiale", "<b>Scaphoïde, lunatum, triquetrum, pisiforme</b>"], ["Deuxième, carpienne", "<b>Trapèze, trapézoïde, capitatum, hamatum</b>"]])
      + tab(["Face du carpe", "Description"], [["Supérieure", "Condyle carpien : scaphoïde, lunatum, triquetrum"], ["Inférieure", "Irrégulière, face aux bases des métacarpiens"], ["Antérieure", "Gouttière concave. Bord latéral : tubercule du scaphoïde et crête du trapèze. Bord médial : pisiforme et hamulus de l'hamatum"], ["Postérieure", "Convexe : glissement des tendons extenseurs"]]),
    n: [["memo", "<b>S</b>i <b>L</b>e <b>T</b>riangle <b>P</b>ique, <b>T</b>u <b>T</b>e <b>C</b>oinces l'<b>H</b>ameçon : scaphoïde, lunatum, triquetrum, pisiforme, trapèze, trapézoïde, capitatum, hamatum (l'hameçon, c'est son crochet)."]] },
  { id: "po-rang1", t: "Première rangée, os par os", s: ["carpe-post"],
    h: tab(["Os", "Repères et rapports"], [["Scaphoïde", "Le plus latéral. <b>Tubercule</b> en bas et en dehors : ligament latéral externe, court abducteur du pouce, rétinaculum. Face latérale : échancrure pour l'<b>artère radiale</b>. Face supérieure : radius. Face inférieure : trapèze et trapézoïde. Face médiale : lunatum et capitatum"], ["Lunatum", "Croissant concave en bas, <b>coiffe la tête du capitatum</b>. Corne antérieure plus basse que la postérieure. Face supérieure : radius en dehors, ligament triangulaire en dedans"], ["Triquetrum", "Pyramide à base latérale. Face supérieure : ligament triangulaire. Face antérieure : <b>pisiforme</b>. Face postérieure : tubercule du ligament latéral interne"], ["Pisiforme", "Arrondi, en avant du triquetrum. Gouttière latérale pour l'<b>artère et le nerf ulnaires</b>. Fléchisseur ulnaire du carpe en haut, abducteur du petit doigt en bas"]]),
    n: [["corr", "Le cours décrit une face supérieure « concave » du triquetrum : elle participe au condyle carpien, <b>convexe</b>."], ["corr", "Pisiforme : le cours y insère l'« adducteur du V ». C'est l'<b>abducteur</b> du petit doigt."]] },
  { id: "po-rang2", t: "Deuxième rangée, os par os",
    h: tab(["Os", "Repères et rapports"], [["Trapèze", "<b>Crête</b> antérieure : rétinaculum, opposant et court fléchisseur du pouce ; en dedans, <b>gouttière</b> du fléchisseur radial du carpe. Face inférieure <b>en selle</b>, pour M1. Face médiale : trapézoïde et M2"], ["Trapézoïde", "Coin à sommet antérieur, entre trapèze et capitatum. Face inférieure : M2"], ["Capitatum", "Le plus volumineux. <b>Tête</b> (scaphoïde, lunatum), col, corps. Face antérieure : court fléchisseur et adducteur du pouce. Face inférieure : M2, M3, M4"], ["Hamatum", "Face antérieure : <b>hamulus</b>, crochet qui regarde en dehors : rétinaculum, court fléchisseur et opposant du petit doigt. Face inférieure : M4 et M5. Faces supérieure et médiale : lunatum et triquetrum"]]),
    n: [["hors", "L'hamatum est noté « cf. cours » dans le support : cette ligne vient de l'anatomie classique."]] },
  { id: "po-rc", t: "Articulation radio-carpienne", an: ["m7"], h: corrige("m7"),
    n: [["corr", "Le cours écrit deux fois le même texte pour les ligaments ulno-carpien et radio-carpien postérieur. Le ligament ulno-carpien naît du bord antérieur du ligament triangulaire (" + doi("10.1054/jhsb.2001.0562", "étude anatomique") + ")."]] },
  { id: "po-mc", t: "Articulation médio-carpienne",
    h: `<p>Entre les deux rangées. <b>Arthrodie</b> en dehors, <b>condylienne</b> en dedans.</p>`
      + ul(["<b>En dehors</b> : face inférieure du scaphoïde, face au trapèze et au trapézoïde.", "<b>En dedans</b> : lunatum et triquetrum, face à la tête du capitatum et à l'hamatum."])
      + `<p>Ligaments antérieurs : quatre partent du capitatum (vers le scaphoïde, le triquetrum, l'hamatum, le trapèze et le trapézoïde), un unit scaphoïde et trapèze. Un ligament postérieur part du triquetrum. Deux ligaments latéraux : scaphoïde-trapèze, triquetrum-hamulus.</p>` },
  { id: "po-fe", t: "Flexion et extension du poignet", an: ["m2"], h: corrige("m2"),
    n: [["memo", "Flexion : <b>R</b>adio d'abord (50 + 35). Extension : l'inverse (35 + 50)."], ["verif", "Les mesures confirment une extension surtout médio-carpienne ; en flexion, les deux articulations participent presque à égalité (" + doi("10.1016/s0268-0033(99)00064-9", "étude") + ")."]] },
  { id: "po-abd", t: "Abduction du poignet", an: ["m1"], h: corrige("m1") },
  { id: "po-add", t: "Adduction du poignet",
    h: dl([["Définition", "Mouvement qui rapproche l'axe de la main du plan médio-sagittal : inclinaison ulnaire. Même axe que l'abduction."], ["Amplitude", "<b>45°</b> : 15° dans la radio-carpienne, 30° dans la médio-carpienne."], ["Mécanisme", "Inverse de l'abduction : la première rangée va en dehors, la deuxième en dedans."], ["Muscles", "Fléchisseur ulnaire du carpe et extenseur ulnaire du carpe."], ["Limites", "Butée du triquetrum contre l'ulna, de l'hamatum contre le triquetrum ; ligaments latéraux externes."]]),
    n: [["memo", "15 et 45 : l'adduction vaut trois fois l'abduction, car la styloïde radiale descend plus bas."]] },
  { id: "po-henke", t: "Mécanisme de Henké", an: ["m8"], h: corrige("m8"),
    n: [["verif", "Le cours donne deux listes contraires, l'une entre parenthèses. Celle retenue ici suit son exemple (« les fléchisseurs entraînent la radio-carpienne en flexion et abduction ») et les mesures du poignet : la médio-carpienne va d'extension-abduction en flexion-adduction (" + doi("10.1016/j.jhsa.2004.04.010", "étude") + ")."]] }
] },

/* ============================================================== os de la main */
"main-os": { resume: "Cinq métacarpiens, quatorze phalanges : surtout des insertions à situer.", blocs: [
  { id: "mo-meta", t: "Un métacarpien type", s: ["main-os"],
    h: ul(["<b>Base</b>, en haut : cuboïde, articulée avec le carpe et les métacarpiens voisins.", "<b>Corps</b> : triangulaire à la coupe, concave en avant. Faces latérales : muscles interosseux.", "<b>Tête</b>, en bas : arrondie, un peu aplatie sur les côtés ; surface articulaire plus étendue en avant. Tubercules latéraux pour les ligaments."])
      + `<p>Comptés de dehors en dedans : M1 pour le pouce, M5 pour le petit doigt. L'axe de la main suit M3.</p>`,
    n: [["piege", "La <b>tête</b> d'un métacarpien est en bas (contre la phalange), sa <b>base</b> en haut (contre le carpe)."]] },
  { id: "mo-propres", t: "Caractères propres de M1 à M5",
    h: tab(["Os", "Caractères", "Insertions"], [["M1", "Court, volumineux, en avant des autres. Base <b>en selle</b>, face au trapèze", "Long abducteur du pouce (base), opposant du pouce, premier interosseux dorsal"], ["M2", "Le <b>plus long</b>. Base fourchue : trapèze, trapézoïde, capitatum", "Fléchisseur radial du carpe en avant, <b>long</b> extenseur radial du carpe en arrière"], ["M3", "Le plus gros des doigts longs. Base : capitatum ; <b>processus styloïde</b> en arrière et en dehors", "<b>Court</b> extenseur radial du carpe, adducteur du pouce"], ["M4", "Très grêle. Base : hamatum (facette latérale)", "Interosseux"], ["M5", "Très court. Base : hamatum (facette médiale) ; tubercule médial", "<b>Extenseur ulnaire du carpe</b>, opposant du petit doigt"]]),
    n: [["corr", "Le cours écrit que la base de M1 est articulaire avec M2 : elle ne répond qu'au trapèze, ce qui rend le pouce mobile."], ["corr", "Sur le tubercule de M5, « cubital supérieur » dans le cours : lire « cubital postérieur », donc extenseur ulnaire du carpe."]] },
  { id: "mo-phal", t: "Phalanges",
    h: tab(["Phalange", "Description", "Insertions"], [["Proximale (P1)", "Corps aplati, concave en avant. Base en cavité glénoïde", "Interosseux, sur les tubercules latéraux"], ["Moyenne (P2)", "Base à deux versants séparés par une crête", "<b>Fléchisseur superficiel</b>, sur les bords latéraux"], ["Distale (P3)", "Petite, terminée en croissant", "<b>Fléchisseur profond</b> en avant, extenseur en arrière"]])
      + `<p>Le pouce n'a que <b>deux</b> phalanges : quatorze phalanges au total.</p>` },
  { id: "mo-pouce", t: "Insertions sur le pouce et le petit doigt",
    h: tab(["Os", "Insertion"], [["P1 du pouce, tubercule <b>latéral</b>", "Court fléchisseur, court abducteur"], ["P1 du pouce, tubercule <b>médial</b>", "Adducteur, premier interosseux palmaire"], ["P1 du pouce, face dorsale", "Court extenseur du pouce"], ["P2 du pouce, face palmaire", "Long fléchisseur du pouce"], ["P2 du pouce, face dorsale", "Long extenseur du pouce"], ["P1 du petit doigt, tubercule médial", "Abducteur et court fléchisseur du petit doigt"], ["P1 du petit doigt, tubercule latéral", "Quatrième interosseux palmaire"]]),
    n: [["corr", "Petit doigt : le cours écrit « adducteur du 5e doigt » sur le tubercule médial. C'est l'<b>abducteur</b>."]] }
] },

/* ============================================================== articulations et mouvements de la main */
"main-art": { resume: "Un type articulaire par étage, un muscle par phalange : tout le chapitre tient dans deux tableaux.", blocs: [
  { id: "ma-types", t: "Un type articulaire par étage", s: ["main-os"],
    h: tab(["Articulation", "Type", "Mouvements"], [["Trapézo-métacarpienne", "<b>Toroïde</b> (en selle)", "Deux axes, plus une rotation automatique"], ["Carpo-métacarpiennes de M2 à M5", "Arthrodies", "Faibles ; celle de M2 est la plus fixe"], ["Intermétacarpiennes", "Arthrodies", "Glissements entre les bases"], ["Métacarpo-phalangiennes", "<b>Condyliennes</b>", "Flexion, extension, latéralité"], ["Interphalangiennes", "<b>Trochléennes</b>", "Flexion, extension"]]) },
  { id: "ma-tm", t: "Trapézo-métacarpienne du pouce", an: ["m9"], h: corrige("m9"),
    n: [["memo", "Position de repos : M1 à <b>30°</b> en dehors de M2 et <b>40°</b> en avant."], ["corr", "Abduction de M1 : le cours de myologie la dirige « en avant et en dedans », celui de cinésiologie « en dehors et en avant ». Retenir la cinésiologie : M1 s'éloigne de l'axe de la main."]] },
  { id: "ma-mcp1", t: "Métacarpo-phalangienne du pouce",
    h: ul(["<b>Condylienne</b>. Tête de M1, plus large et plus étendue en avant ; cavité glénoïde de P1, agrandie par un <b>fibro-cartilage</b> qui contient deux sésamoïdes.", "Ligaments latéraux : origine <b>en arrière du centre de courbure</b> ; un faisceau vers P1, un faisceau vers les sésamoïdes. Ils se tendent en flexion.", "Flexion <b>60 à 70°</b> en actif, 80 à 90° en passif. Extension 0°.", "Latéralité : quelques degrés, en extension seulement. Rotation axiale passive : 60°.", "Flexion : thénariens, sauf l'opposant. Extension : court extenseur du pouce."]) },
  { id: "ma-ip1", t: "Interphalangienne du pouce",
    h: `<p><b>Trochléenne</b>. Flexion 75 à 80° en actif, 90° en passif : long fléchisseur du pouce. Extension 5 à 10° en actif, 30° en passif : long extenseur du pouce, avec l'aide du court abducteur et du premier interosseux palmaire.</p>` },
  { id: "ma-mcp", t: "Métacarpo-phalangiennes des doigts longs",
    h: tab(["Mouvement", "Amplitude", "Muscles"], [["Flexion", "90° pour l'index, de plus en plus jusqu'au 5e doigt", "Interosseux et lombricaux, puis fléchisseurs des doigts"], ["Extension", "30 à 40° en actif, jusqu'à 90° en passif chez l'hyperlaxe", "Extenseur des doigts, extenseurs de l'index et du petit doigt"], ["Latéralité", "30° pour l'index, en extension seulement", "Interosseux ; pour le 5e doigt, ses muscles propres"], ["Rotation", "50°, passive", "Laxité ligamentaire"]])
      + `<p>Les ligaments latéraux naissent <b>en arrière du centre de courbure</b> : détendus en extension, tendus en flexion. Le ligament transverse intermétacarpien palmaire unit les fibro-cartilages des quatre derniers doigts.</p>`,
    n: [["corr", "« La flexion augmente de 2° au 5e doigt » dans le cours : lire « du 2e au 5e doigt »."]] },
  { id: "ma-ip", t: "Interphalangiennes des doigts longs",
    h: tab(["", "Proximale", "Distale"], [["Flexion", "<b>Plus de 90°</b>", "<b>Moins de 90°</b>"], ["Extension active", "Nulle", "Très faible"], ["Extension passive", "Nulle", "30°"], ["Fléchisseur", "Superficiel", "Profond"], ["Extenseurs", "Interosseux et lombricaux", "Interosseux et lombricaux"]]) },
  { id: "ma-doigt", t: "Un doigt : qui bouge quoi",
    h: tab(["Phalange", "Flexion", "Extension"], [["P1", "<b>Interosseux, lombricaux</b>", "<b>Extenseur des doigts</b>"], ["P2", "Fléchisseur superficiel", "Interosseux (si la métacarpo-phalangienne est en extension), lombricaux (toujours)"], ["P3", "Fléchisseur profond", "Interosseux (si la métacarpo-phalangienne est en extension), lombricaux (toujours)"]])
      + `<p>P1 est un os <b>intercalé</b> entre une articulation mobile et une articulation congruente. Fléchisseurs et extenseurs ne la stabilisent pas : ce sont les bandelettes latérales des <b>interosseux</b>.</p>`,
    n: [["memo", "Les petits muscles font l'inverse des grands : ils <b>fléchissent P1</b> et <b>étendent P2 et P3</b>."]] },
  { id: "ma-retin", t: "Ligament rétinaculaire",
    h: `<p>Il agit passivement, tendu entre l'interphalangienne proximale et la distale.</p>` + ul(["L'<b>extension</b> de la proximale le tend : extension passive de la distale.", "La <b>flexion</b> de la distale le tend : flexion passive de la proximale."]) }
] },

/* ============================================================== muscles et aponévroses de la main */
"main-musc": { resume: "Thénar, hypothénar, loge moyenne : le nerf médian d'un côté, l'ulnaire partout ailleurs.", blocs: [
  { id: "mm-loges", t: "Trois groupes, deux nerfs", s: ["main-pal"],
    h: tab(["Groupe", "Muscles", "Nerf"], [["Thénar (pouce)", "Court abducteur, opposant, court fléchisseur (superficiel)", "<b>Médian</b>"], ["Thénar (pouce)", "Court fléchisseur (profond), adducteur", "<b>Ulnaire</b>"], ["Hypothénar (petit doigt)", "Court palmaire, abducteur, court fléchisseur, opposant", "<b>Ulnaire</b>"], ["Loge moyenne", "Lombricaux 1 et 2", "<b>Médian</b>"], ["Loge moyenne", "Lombricaux 3 et 4, interosseux", "<b>Ulnaire</b>"]]),
    n: [["memo", "Nerf médian à la main : <b>LOAF</b>. Deux <b>L</b>ombricaux latéraux, <b>O</b>pposant, court <b>A</b>bducteur, court <b>F</b>léchisseur (superficiel). Tout le reste : nerf ulnaire."]] },
  mu("abd1", "mm-abd1"), mu("opp1", "mm-opp1"), mu("cf1", "mm-cf1"), mu("add1", "mm-add1", { an: ["m10"] }),
  mu("abd5", "mm-abd5"), mu("cf5", "mm-cf5"), mu("opp5", "mm-opp5"),
  mu("pc", "mm-pc", { n: [["verif", "Le cours le rattache au nerf ulnaire sans préciser : c'est la branche <b>superficielle</b> (" + doi("10.1097/00002060-199805000-00009", "étude") + ")."]] }),
  mu("iod", "mm-iod", { an: ["m12"], s: ["main-prof"], n: [["memo", "<b>D</b>orsaux = <b>D</b>istance (ils écartent). <b>P</b>almaires = <b>P</b>roximité (ils rapprochent)."]] }),
  mu("iop", "mm-iop", { n: [["verif", "Quatre interosseux palmaires dans le cours, le premier pour le pouce. Il est présent dans neuf mains sur dix environ (" + doi("10.1002/ca.21253", "étude anatomique") + ") ; d'autres livres n'en comptent que trois."]] }),
  mu("lom", "mm-lom", { an: ["m11"] }),
  { id: "mm-apo", t: "Aponévrose palmaire moyenne", an: ["m5"], h: corrige("m5") },
  { id: "mm-apo2", t: "Autres aponévroses et gaines",
    h: tab(["Aponévrose", "Étendue"], [["Palmaire externe", "Mince ; de M1 à M3, sur l'éminence thénar"], ["Palmaire interne", "Mince ; sur l'éminence hypothénar, recouverte par le court palmaire"], ["Palmaire profonde", "Sous les tendons fléchisseurs, contre les interosseux ; en bas, elle s'épaissit en <b>ligament transverse intermétacarpien</b>"], ["Dorsales", "Superficielle, autour des tendons extenseurs ; profonde, mince"]])
      + `<p>Entre elles se forment <b>quatre gaines tendineuses</b> (fléchisseurs superficiel et profond) et <b>quatre gaines inter-tendineuses</b> (lombricaux, vaisseaux et nerfs digitaux).</p>` },
  { id: "mm-canal", t: "Canal carpien", an: ["m6"], s: ["carpe-ant"], h: corrige("m6"),
    n: [["memo", "<b>10</b> éléments : 4 + 4 + 1 tendons et 1 nerf."], ["piege", "Hamulus de l'hamatum : bord <b>médial</b> du canal (proposition G du sujet blanc de janvier 2027)."]] }
] },

/* ============================================================== nerfs et artères (hors des cours fournis) */
nerfs: { resume: "Médian, ulnaire, radial : un trajet, des muscles, un territoire de peau. Trajets et arcades tombent dans les annales.", blocs: [
  { id: "ne-plexus", t: "Du plexus brachial aux nerfs", x: 1,
    h: tab(["Faisceau (ancien nom)", "Nerfs"], [["Latéral (tronc secondaire antéro-latéral)", "<b>Musculo-cutané</b>, racine latérale du <b>médian</b>"], ["Médial (tronc secondaire antéro-médial)", "Racine médiale du <b>médian</b>, <b>ulnaire</b>, cutanés médiaux du bras et de l'avant-bras"], ["Postérieur (tronc secondaire postérieur)", "<b>Axillaire</b>, <b>radial</b>"]])
      + `<p>Le plexus naît des rameaux ventraux de C5 à T1. Il passe entre les scalènes antérieur et moyen, puis par le sommet de la fosse axillaire.</p>`,
    n: [["memo", "Le <b>M</b> du nerf médian : ses deux racines dessinent un M avec le musculo-cutané et l'ulnaire, devant l'artère axillaire."]] },
  { id: "ne-bilan", t: "Cinq nerfs, cinq territoires moteurs", x: 1, large: 1,
    h: tab(["Nerf", "Muscles", "Perte principale"], [["Musculo-cutané", "Coraco-brachial, brachial, biceps", "Flexion du coude, supination"], ["Axillaire", "Deltoïde, petit rond", "Abduction du bras"], ["Radial", "Triceps, anconé, loges latérale et postérieure de l'avant-bras", "Extension du coude, du poignet et des doigts : <b>main tombante</b>"], ["Médian", "Loge antérieure de l'avant-bras (presque toute), thénar (presque tout), lombricaux 1 et 2", "Pronation, opposition du pouce"], ["Ulnaire", "Fléchisseur ulnaire du carpe, moitié médiale du fléchisseur profond, muscles de la main sauf ceux du médian", "Écartement des doigts : <b>griffe ulnaire</b>"]]) },
  su("n1", "ne-median", "Nerf médian, du coude au poignet", { x: 1, s: ["traj-median"], n: [["memo", "Il passe toujours <b>entre deux</b> : deux chefs du rond pronateur, deux fléchisseurs des doigts, deux tendons au poignet."], ["piege", "Aucune branche au bras."]] }),
  su("n2", "ne-ulnaire", "Nerf ulnaire au coude", { x: 1, s: ["traj-ulnaire"] }),
  su("n3", "ne-ulnaire2", "Nerf ulnaire à l'avant-bras, au poignet et à la main", { x: 1, n: [["memo", "Au poignet, de dehors en dedans : <b>artère</b>, <b>nerf</b>, <b>pisiforme</b>."]] }),
  su("n7", "ne-radial", "Nerf radial", { x: 1, s: ["traj-radial"] }),
  su("n4", "ne-sensitif", "Territoires sensitifs de la main", { x: 1, s: ["sensitif"], n: [["memo", "Trois zones propres à tester : pulpe de l'<b>index</b> (médian), pulpe du <b>5e doigt</b> (ulnaire), dos du <b>premier espace</b> (radial)."]] }),
  { id: "ne-arteres", t: "Artères du membre supérieur", x: 1, s: ["arteres"],
    h: ol(["<b>Subclavière</b>, jusqu'au bord latéral de la première côte.", "<b>Axillaire</b>, jusqu'au bord inférieur du grand pectoral (ou du grand rond).", "<b>Brachiale</b>, en dedans du biceps, jusqu'au pli du coude. Branche : artère profonde du bras, avec le nerf radial.", "<b>Radiale</b>, sous le brachio-radial, puis gouttière du pouls, tabatière anatomique et arcade palmaire profonde.", "<b>Ulnaire</b>, sous les épitrochléens, puis en dehors du nerf ulnaire et arcade palmaire superficielle. Branche : artère interosseuse commune."]) },
  su("n5", "ne-aps", "Arcade palmaire superficielle", { x: 1, s: ["arcades"], n: [["memo", "<b>S</b>uperficielle = <b>U</b>lnaire, <b>P</b>rofonde = <b>R</b>adiale : « <b>SU</b>r la <b>PR</b>ise »."]] }),
  su("n6", "ne-app", "Arcade palmaire profonde", { x: 1, s: ["arcades"] }),
  su("a12", "ne-pouls", "Gouttière du pouls radial", { x: 1 })
] },

/* ============================================================== rachis (hors des cours fournis) */
rachis: { resume: "Vertèbres types, ligaments, disque et mouvements couplés.", blocs: [
  { id: "ra-cervicale", t: "Vertèbre cervicale type (C3 à C6)", x: 1, s: ["vc-sup"],
    h: ul(["<b>Corps</b> petit, plus large que profond. Plateau supérieur bordé par deux <b>uncus</b> : articulations unco-vertébrales, de C3 à C7.", "<b>Processus transverse</b> percé du <b>foramen transversaire</b> ; tubercule antérieur et tubercule postérieur, avec le sillon du nerf spinal entre les deux.", "<b>Facettes articulaires</b> à 45°, obliques en bas et en arrière.", "<b>Processus épineux</b> court et bifide. Canal vertébral triangulaire et large."]),
    n: [["memo", "Un <b>trou</b> dans la transverse : vertèbre cervicale. Une <b>facette costale</b> : vertèbre thoracique."]] },
  { id: "ra-artere", t: "Artère vertébrale et foramens transversaires", x: 1, s: ["vc-sup"],
    h: `<p>Branche de l'artère subclavière, elle entre dans le foramen transversaire de <b>C6</b>, monte jusqu'à <b>C1</b>, contourne en arrière la masse latérale de l'atlas et entre dans le crâne par le foramen magnum.</p>`,
    n: [["piege", "Proposition K du sujet blanc de janvier 2027 : « de C7 à C1 » est faux. Entrée en C6 dans 93 % des cas, en C7 dans moins de 1 % (" + doi("10.1227/01.NEU.0000219931.64378.B5", "étude anatomique") + ")."]] },
  { id: "ra-atlas", t: "Atlas (C1)", x: 1, s: ["atlas"],
    h: `<p>Ni corps ni processus épineux : un <b>anneau</b>.</p>` + ul(["Deux <b>masses latérales</b> : cavités supérieures, concaves, pour les condyles de l'occipital ; facettes inférieures pour l'axis.", "<b>Arc antérieur</b> : tubercule antérieur en avant, facette pour la dent en arrière.", "<b>Arc postérieur</b> : tubercule postérieur ; sillon de l'artère vertébrale.", "Processus transverses longs : ils débordent sur les côtés, entre mandibule et mastoïde."]) },
  su("t3", "ra-axis", "Axis (C2) : surfaces articulaires", { x: 1, s: ["axis", "axis-post"], n: [["memo", "Quatre étages : la <b>dent</b>, les facettes <b>supérieures</b>, les facettes <b>inférieures</b>, le <b>plateau</b> inférieur."]] }),
  su("t30", "ra-thoracique", "Vertèbre thoracique type", { x: 1, s: ["vt-lat", "vt-sup"] }),
  su("t6", "ra-disque", "Disque intervertébral", { x: 1, s: ["disque"], n: [["memo", "Le noyau fuit toujours du côté <b>opposé</b> au pincement."]] }),
  su("t5", "ra-longitudinaux", "Ligaments longitudinaux", { x: 1, n: [["memo", "<b>A</b>ntérieur freine l'<b>extension</b>, <b>P</b>ostérieur freine la <b>flexion</b> : chacun s'oppose au mouvement qui l'étire."]] }),
  su("t4", "ra-jaunes", "Ligaments jaunes", { x: 1 }),
  su("t23", "ra-nuchal", "Ligament nuchal", { x: 1 }),
  su("t24", "ra-quatre", "Les ligaments cervicaux vertébraux", { x: 1, n: [["verif", "Sujet « citer et décrire les ligaments cervicaux vertébraux (4) » : la liste attendue n'est pas dans les documents fournis. Les quatre retenus ici sont les plus probables."]] }),
  su("t9", "ra-odontoide", "Ligaments occipito-odontoïdiens", { x: 1 }),
  su("t7", "ra-couple", "Rotation et inclinaison du rachis cervical inférieur", { x: 1, s: ["couple"], n: [["memo", "Bas du cou : <b>même côté</b>. Haut du cou : <b>côté opposé</b>, pour compenser."], ["verif", "Mesures en trois dimensions concordantes : inclinaison du même côté sous C2, du côté opposé au-dessus (" + doi("10.1097/01.brs.0000195173.47334.1f", "étude") + ")."]] }),
  su("t8", "ra-rotsup", "Rotation du rachis cervical supérieur", { x: 1, s: ["rotation"], n: [["verif", "Mesures : 36° de chaque côté entre C1 et C2, moins de 2° entre l'occiput et C1 (" + doi("10.1097/01.brs.0000116998.55056.3c", "étude") + ")."]] }),
  su("t20", "ra-flexion", "Flexion du rachis thoracique", { x: 1 }),
  su("t21", "ra-extension", "Extension du rachis thoracique", { x: 1 }),
  su("t26", "ra-masse", "Masse commune et érecteurs du rachis", { x: 1, n: [["memo", "De dehors en dedans : <b>I</b>lio-costal, <b>L</b>ongissimus, <b>É</b>pineux. « <b>I</b>l <b>L</b>ève l'<b>É</b>chine. »"]] }),
  mu("mul", "ra-multifide", { x: 1, an: ["t29"], n: [["piege", "Proposition O du sujet blanc de janvier 2027 : extension, inclinaison <b>du même côté</b>, rotation <b>du côté opposé</b>."]] })
] },

/* ============================================================== thorax (hors des cours fournis) */
thorax: { resume: "L'arc costal de K5 est la première question du sujet blanc de janvier 2027 ; le diaphragme revient trois fois dans les annales.", blocs: [
  { id: "th-cotes", t: "Douze paires de côtes", x: 1,
    h: tab(["Côtes", "Nom", "Attache antérieure"], [["K1 à K7", "Vraies côtes", "Chacune par son cartilage, sur le sternum"], ["K8 à K10", "Fausses côtes", "Cartilage uni à celui de la côte du dessus"], ["K11 et K12", "Côtes flottantes", "Aucune"]])
      + `<p>En arrière, K1 à K10 s'articulent avec le corps des vertèbres et avec leur processus transverse. <b>K11 et K12 n'ont pas d'articulation costo-transversaire.</b></p>`,
    n: [["piege", "Propositions I et N du sujet blanc de janvier 2027 : T11 et T12 sans facette transversaire, facette supérieure du corps pour la côte de <b>même numéro</b>. Les deux sont exactes."]] },
  su("t1", "th-k5", "Arc costal de K5 : surfaces et types articulaires", { x: 1, s: ["k5"], large: 1, n: [["memo", "D'arrière en avant : <b>T</b>ête, <b>T</b>ubercule, <b>C</b>artilage, <b>S</b>ternum. Types : arthrodie double, trochoïde (ou arthrodie), synchondrose, arthrodie."], ["verif", "Articulation costo-transversaire : trochoïde pour les uns, arthrodie pour les autres. Employer le terme du cours."]] }),
  su("t2", "th-k1", "Première côte : insertions et innervation", { x: 1, s: ["k1"], n: [["memo", "Sur K1, d'avant en arrière : <b>veine</b>, <b>scalène antérieur</b>, <b>artère</b>, <b>scalène moyen</b>."]] }),
  su("t31", "th-mouvements", "Mouvements des côtes à l'inspiration", { x: 1, n: [["memo", "Côtes du haut : <b>pompe à bras</b>, d'avant en arrière. Côtes du bas : <b>anse de seau</b>, sur les côtés."]] }),
  mu("ice", "th-intercostaux", { x: 1 }),
  mu("dia", "th-diaphragme", { x: 1, s: ["diaphragme"] }),
  su("t16", "th-piliers", "Piliers du diaphragme", { x: 1, s: ["diaphragme"], n: [["memo", "Le droit est le plus long : <b>L3</b> à droite, <b>L2</b> à gauche. Le foie pousse à droite, il faut un pilier plus fort."]] }),
  su("t17", "th-orifices", "Orifices du diaphragme", { x: 1, s: ["diaphragme"], n: [["memo", "<b>8, 10, 12</b> : veine <b>cave</b>, <b>œsophage</b>, <b>aorte</b>. D'avant en arrière et de haut en bas."]] }),
  su("t18", "th-endo", "Fascia endothoracique", { x: 1 }),
  su("t19", "th-inspirateurs", "Muscles inspirateurs accessoires", { x: 1, n: [["memo", "Condition commune : le point fixe est en haut (tête, cou ou épaule fixés)."]] })
] },

/* ============================================================== cou (hors des cours fournis) */
cou: { resume: "Scalènes, sous-occipitaux, SCOM, trapèze : insertions et rapports, avec un seul fil conducteur, l'occiput et la première côte.", blocs: [
  su("t15", "cu-defile", "Défilé des scalènes", { x: 1, s: ["k1", "cou-ant"], n: [["memo", "La <b>veine</b> passe <b>devant</b> le scalène antérieur, l'<b>artère</b> derrière : elle ne risque donc pas le défilé."]] }),
  mu("sca", "cu-sca", { x: 1, an: ["t28"], n: [["piege", "Proposition M du sujet blanc de janvier 2027 : tubercules <b>antérieurs</b> de C3 à C6, exacte."]] }),
  mu("scm", "cu-scm", { x: 1 }), mu("scp", "cu-scp", { x: 1 }),
  mu("scom", "cu-scom", { x: 1, an: ["t22"], n: [["memo", "Il incline vers son oreille et tourne le visage de l'autre côté."]] }),
  mu("trap", "cu-trapeze", { x: 1, an: ["t27"], s: ["dos"] }),
  mu("lco", "cu-longcou", { x: 1, an: ["t13"], s: ["cou-ant"] }),
  mu("set", "cu-semiepineux", { x: 1, an: ["t12"], s: ["cou-post"] }),
  su("t10", "cu-ssocc", "Muscles sous-occipitaux", { x: 1, s: ["ss-occ"], n: [["memo", "Deux partent de <b>C2</b> (grand droit, oblique inférieur), deux de <b>C1</b> (petit droit, oblique supérieur). Un seul n'atteint pas l'occiput : l'oblique inférieur."]] }),
  su("t11", "cu-occiput", "Insertions de l'occiput (C0)", { x: 1, s: ["ss-occ"], n: [["memo", "De haut en bas : ligne supérieure (superficiels), entre les lignes (semi-épineux, oblique supérieur), ligne inférieure (les deux droits)."]] }),
  su("t14", "cu-aponevrose", "Aponévrose cervicale moyenne", { x: 1 }),
  su("t25", "cu-carotide", "Artère carotide interne", { x: 1, n: [["piege", "<b>Aucune</b> branche au cou : c'est l'externe qui irrigue la face et le cou."]] })
] },

/* ============================================================== épaule (hors des cours fournis) */
epaule: { resume: "Articulation la plus mobile du corps, donc tenue par des muscles. Abduction, espaces axillaires et ligaments reviennent souvent.", blocs: [
  su("e1", "ep-surfaces", "Surfaces articulaires de la gléno-humérale", { x: 1, s: ["scapula-post"] }),
  { id: "ep-coiffe", t: "Coiffe des rotateurs : ligaments actifs", x: 1, an: ["e6"], s: ["epaule-post"],
    h: tab(["Muscle", "Origine", "Terminaison", "Fonction", "Nerf"], ["sse", "ise", "pro", "ssc"].map((id) => { const m = H.muscle[id]; return [`<b>${m.n}</b>`, m.c.O, m.c.T, m.c.F, m.c.I]; }))
      + `<p>S'y ajoute le <b>chef long du biceps</b>, qui passe au-dessus de la tête humérale. Ensemble, ils plaquent la tête contre la cavité glénoïdale pendant que le deltoïde élève le bras.</p>`,
    n: [["memo", "<b>S-I-P-S</b> : <b>S</b>upra-épineux, <b>I</b>nfra-épineux, <b>P</b>etit rond (tubercule majeur), <b>S</b>ubscapulaire (tubercule mineur)."]] },
  su("e2", "ep-coracohumeral", "Ligament coraco-huméral", { x: 1 }),
  su("e3", "ep-coracoclav", "Ligaments coraco-claviculaires", { x: 1, n: [["memo", "<b>C</b>onoïde = <b>C</b>entral (médial), en <b>c</b>ône. Trapézoïde = latéral, aplati."]] }),
  su("e7", "ep-abduction", "Mécanisme d'abduction", { x: 1, s: ["abduction"], n: [["memo", "Trois temps, <b>60° chacun</b> : gléno-humérale, scapula, rachis."], ["hors", "Mesures : les trois étages bougent dès le début, avec environ 2° de gléno-humérale pour 1° de scapula. Le découpage en trois temps est celui des livres d'examen."]] }),
  su("e4", "ep-abd", "Abducteurs : origines et innervations", { x: 1 }),
  su("e5", "ep-add", "Adducteurs : origines et innervations", { x: 1 }),
  su("e8", "ep-espaces", "Espaces axillaires", { x: 1, s: ["epaule-post"], n: [["memo", "Le chef long du triceps est la <b>frontière</b> : en dehors, un <b>carré</b> pour le nerf axillaire ; en dedans, un <b>triangle</b> pour l'artère de la scapula ; en dessous, le nerf radial."]] }),
  su("e9", "ep-sommet", "Sommet de la fosse axillaire", { x: 1 }),
  su("e10", "ep-axillaire", "Nerf axillaire", { x: 1 }),
  su("e11", "ep-scapula", "Muscles de la scapula : terminaisons et fonctions", { x: 1 }),
  mu("del", "ep-deltoide", { x: 1 }), mu("sse", "ep-supra", { x: 1 }), mu("ise", "ep-infra", { x: 1 }), mu("pro", "ep-petitrond", { x: 1 }), mu("ssc", "ep-subscap", { x: 1, s: ["epaule-ant"] }),
  mu("gro", "ep-grandrond", { x: 1 }), mu("gdo", "ep-granddorsal", { x: 1, an: ["e12"], s: ["dos"], n: [["memo", "Au sillon intertuberculaire : <b>grand pectoral</b> en dehors, <b>grand rond</b> en dedans, <b>grand dorsal</b> au milieu, au fond."]] }),
  mu("gpe", "ep-grandpec", { x: 1, s: ["pectoral"] }), mu("ppe", "ep-petitpec", { x: 1 }), mu("dan", "ep-dentele", { x: 1 }), mu("els", "ep-elevateur", { x: 1 }), mu("rho", "ep-rhomboides", { x: 1 }), mu("scl", "ep-subclavier", { x: 1 })
] }
};

/* ============================================================== points clés du Résumé */
H.essentiel = {
  bras: ["Loge antérieure : coraco-brachial, brachial, biceps ; nerf <b>musculo-cutané</b> ; flexion.", "Loge postérieure : triceps, anconé ; nerf <b>radial</b> ; extension.", "Tubérosité <b>radiale</b> : biceps. Tubérosité <b>ulnaire</b> : brachial.", "Sillon du nerf radial : en bas et en dehors, entre vaste latéral et vaste médial."],
  "coude-os": ["Palette humérale déjetée de <b>45°</b> en avant ; trochlée <b>330°</b>, capitulum <b>180°</b>, incisure trochléaire <b>190°</b>.", "Cupule : capitulum. Biseau : zone conoïde. Pourtour : incisure radiale et ligament annulaire.", "Épicondyle médial : cinq épitrochléens, nerf ulnaire en arrière.", "Épicondyle latéral : court extenseur radial, extenseurs des doigts, du petit doigt, extenseur ulnaire, supinateur, anconé."],
  coude: ["Huméro-ulnaire <b>trochléenne</b>, huméro-radiale <b>énarthrose</b>, radio-ulnaire supérieure <b>trochoïde</b>.", "Ligament annulaire : union et surface articulaire, d'un bord à l'autre de l'incisure radiale.", "Flexion <b>145°</b> / <b>160°</b> ; extension 0°, 5 à 10° chez l'hyperlaxe ; valgus <b>170°</b>.", "Flexion arrêtée par le coronoïde et la tête radiale, extension par l'olécrâne."],
  "avb-os": ["Radius : courbure pronatrice, rond pronateur à son sommet.", "Styloïde radiale <b>1 à 1,5 cm</b> plus basse que l'ulnaire.", "Ligament triangulaire : de la base de la styloïde ulnaire au bord inférieur de l'incisure ulnaire du radius.", "Membrane interosseuse : fibres du <b>radius vers l'ulna</b>, 90 kg et 65 kg."],
  pronosup: ["Pronation <b>85°</b>, supination <b>90°</b>, radius mobile autour de l'ulna.", "Tête radiale : cupule, biseau, axe, plan.", "Pronation : carré et rond pronateurs, nerf médian. Supination : supinateur (radial) et biceps (musculo-cutané).", "Diaphyses croisées en pronation, parallèles en supination."],
  "loge-ant": ["Quatre plans : 4 muscles, 1, 2, 1.", "Fléchisseur superficiel : <b>P2</b>. Fléchisseur profond : <b>P3</b>.", "Nerf médian partout, sauf fléchisseur ulnaire du carpe et moitié médiale du fléchisseur profond.", "Carré pronateur : tiers inférieur, de l'ulna au radius."],
  "loge-post": ["Un seul nerf : le <b>radial</b>.", "Long extenseur radial : <b>M2</b>. Court : <b>M3</b>. Extenseur ulnaire : <b>M5</b>.", "Pouce : long abducteur sur M1, court extenseur sur P1, long extenseur sur P2.", "Tabatière : deux tendons en avant, un en arrière, artère radiale au fond, sur le scaphoïde et le trapèze."],
  poignet: ["Scaphoïde, lunatum, triquetrum, pisiforme ; trapèze, trapézoïde, capitatum, hamatum.", "Radio-carpienne <b>condylienne</b> : radius et ligament triangulaire.", "Flexion 50 + 35, extension 35 + 50, abduction 7 + 8, adduction 15 + 30.", "Abduction : fléchisseur radial et long extenseur radial du carpe."],
  "main-os": ["M1 en selle, M2 le plus long, M3 dans l'axe de la main, M4 grêle, M5 court.", "Base en haut, tête en bas.", "Fléchisseur superficiel sur P2, profond sur P3."],
  "main-art": ["Trapézo-métacarpienne <b>toroïde</b>, métacarpo-phalangiennes <b>condyliennes</b>, interphalangiennes <b>trochléennes</b>.", "Ligaments latéraux tendus en flexion : latéralité en extension seulement.", "Interosseux et lombricaux : fléchissent P1, étendent P2 et P3.", "Opposition : antépulsion, adduction, rotation interne."],
  "main-musc": ["Nerf médian à la main : LOAF. Le reste : nerf ulnaire.", "Interosseux dorsaux écartent, palmaires rapprochent, axe sur le 3e doigt.", "Canal carpien : nerf médian et neuf tendons.", "Aponévrose palmaire moyenne : quatre bandelettes, trois fosses ovales."],
  nerfs: ["Nerf médian : entre les deux chefs du rond pronateur, puis entre les deux fléchisseurs des doigts.", "Nerf ulnaire : derrière l'épicondyle médial, puis en dehors du pisiforme.", "Nerf radial : sillon de l'humérus, puis supinateur.", "Arcade superficielle : artère ulnaire. Profonde : artère radiale."],
  rachis: ["C2 : dent, facettes supérieures, facettes inférieures, plateau inférieur.", "Rachis cervical inférieur : rotation et inclinaison du <b>même côté</b>.", "C1-C2 : près de la moitié de la rotation du cou.", "Ligament longitudinal antérieur : extension. Postérieur, jaunes, nuchal : flexion."],
  thorax: ["K5 : T4, T5 et disque ; transverse de T5 ; cartilage ; sternum.", "Orifices : <b>T8</b> veine cave, <b>T10</b> œsophage, <b>T12</b> aorte.", "Piliers : <b>L3</b> à droite, <b>L2</b> à gauche.", "K1 : veine, scalène antérieur, artère, scalène moyen."],
  cou: ["Défilé des scalènes : artère subclavière et plexus brachial.", "SCOM : inclinaison du même côté, rotation du côté opposé ; nerf accessoire (XI).", "Sous-occipitaux : nerf sous-occipital (C1).", "Carotide interne : aucune branche au cou."],
  epaule: ["Coiffe : supra-épineux, infra-épineux, petit rond, subscapulaire.", "Abduction en trois temps : gléno-humérale, scapula, rachis.", "Espace latéral : nerf axillaire. Médial : artère circonflexe de la scapula. Dessous : nerf radial.", "Nerf axillaire : deltoïde et petit rond."]
};

/* ============================================================== chiffres à savoir */
H.chiffres = [
  { ch: "coude-os", q: "Angle entre la palette humérale et la diaphyse", r: "45°" },
  { ch: "coude-os", q: "Arc de la trochlée humérale", r: "330°" },
  { ch: "coude-os", q: "Arc du capitulum", r: "180°" },
  { ch: "coude-os", q: "Arc de l'incisure trochléaire", r: "190°" },
  { ch: "coude", q: "Valgus physiologique du coude", r: "170°" },
  { ch: "coude", q: "Flexion active du coude", r: "145°" },
  { ch: "coude", q: "Flexion passive du coude", r: "160°" },
  { ch: "coude", q: "Hyperextension du sujet hyperlaxe", r: "5 à 10°" },
  { ch: "coude", q: "Déplacement de l'axe du coude", r: "10°" },
  { ch: "coude", q: "Efficacité maximale du biceps", r: "90° de flexion" },
  { ch: "coude", q: "Efficacité maximale du brachio-radial", r: "110 à 120° de flexion" },
  { ch: "coude", q: "Efficacité maximale du triceps", r: "20 à 30° de flexion" },
  { ch: "coude", q: "Résistance du ligament latéral interne", r: "160 kg" },
  { ch: "coude", q: "Résistance du ligament latéral externe", r: "100 kg" },
  { ch: "avb-os", q: "Membrane interosseuse : résistance à l'écartement", r: "90 kg" },
  { ch: "avb-os", q: "Membrane interosseuse : résistance au cisaillement", r: "65 kg" },
  { ch: "avb-os", q: "Différence de hauteur des deux styloïdes", r: "1 à 1,5 cm" },
  { ch: "pronosup", q: "Amplitude de la pronation", r: "85°" },
  { ch: "pronosup", q: "Amplitude de la supination", r: "90°" },
  { ch: "poignet", q: "Inclinaison de la cavité glénoïdale antébrachiale", r: "20 à 30°" },
  { ch: "poignet", q: "Flexion du poignet", r: "85° (50 + 35)" },
  { ch: "poignet", q: "Extension du poignet", r: "85° (35 + 50)" },
  { ch: "poignet", q: "Abduction du poignet", r: "15° (7 + 8)" },
  { ch: "poignet", q: "Adduction du poignet", r: "45° (15 + 30)" },
  { ch: "main-art", q: "Position de repos de M1 par rapport à M2", r: "30° en dehors, 40° en avant" },
  { ch: "main-art", q: "Antépulsion et rétropulsion du pouce", r: "50 à 70°" },
  { ch: "main-art", q: "Abduction et adduction du pouce", r: "40 à 60°" },
  { ch: "main-art", q: "Métacarpo-phalangienne du pouce : flexion active", r: "60 à 70°" },
  { ch: "main-art", q: "Métacarpo-phalangienne du pouce : flexion passive", r: "80 à 90°" },
  { ch: "main-art", q: "Interphalangienne du pouce : flexion active", r: "75 à 80°" },
  { ch: "main-art", q: "Métacarpo-phalangienne de l'index : flexion", r: "90°" },
  { ch: "main-art", q: "Métacarpo-phalangiennes : extension active", r: "30 à 40°" },
  { ch: "main-art", q: "Latéralité de l'index", r: "30°" },
  { ch: "main-musc", q: "Tendons dans le canal carpien", r: "9" },
  { ch: "main-musc", q: "Bandelettes prétendineuses", r: "4" },
  { ch: "rachis", q: "Rotation entre C1 et C2, de chaque côté", r: "35 à 40°" },
  { ch: "rachis", q: "Nombre de disques intervertébraux", r: "23" },
  { ch: "rachis", q: "Inclinaison des facettes cervicales", r: "45°" },
  { ch: "thorax", q: "Foramen de la veine cave inférieure", r: "T8" },
  { ch: "thorax", q: "Hiatus œsophagien", r: "T10" },
  { ch: "thorax", q: "Hiatus aortique", r: "T12" },
  { ch: "thorax", q: "Vraies côtes", r: "7" },
  { ch: "epaule", q: "Amplitude totale de l'abduction du bras", r: "180°" },
  { ch: "epaule", q: "Part de la scapula dans l'abduction", r: "60°" }
];
})();
