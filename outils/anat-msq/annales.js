/* Anatomie musculo-squelettique (P2, S1) : sujets rédactionnels, corrigés sur 20 comme à l'examen.
   Origine : sujet blanc de janvier 2027, tableur de 80 questions P1 et P2, liste manuscrite d'annales (sujets de P1 écartés) ; s'y ajoutent des
   sujets possibles, tirés du cours. { id, ch, sc: sujet en quelques mots, en: énoncé, g: genre (os, art, meca, muscle, liste, nerf, region),
     li: nombre de listes qui le citent (0 = sujet possible), j: 1 = sujet blanc de janvier 2027, mu: muscle (muscles.js) quand la réponse en vient,
     qs: [{ q, d: recto des cartes, r: réponse attendue, rc: réponse courte, k: mots-clés, pt: points sur 20, e: remarque }] }.
   Points : répartition choisie pour le site (seul le total sur 20 est officiel). k : « a|b » = une notion, écrite de l'une des façons ;
   « 3:a|b/c|d » = trois éléments attendus parmi la liste, synonymes séparés par « / ».
   Les id ne changent jamais et ne contiennent pas de tiret (progression : <id>-0, <id>-1…). Lettre = partie (H.themes).
   Réponses sans cours fourni (rachis, thorax, cou, épaule, nerfs, vaisseaux) : anatomie classique, signalée « hors des cours fournis ». */
(function () {
"use strict";
const H = window.ANATMSQ;
if (!H || !H.muscle) return;

H.themes = { b: "Bras et coude", a: "Avant-bras", m: "Poignet et main", n: "Nerfs et vaisseaux", t: "Rachis, thorax et cou", e: "Épaule" };
H.genres = { os: "Os", art: "Articulation, ligament", meca: "Mécanisme", muscle: "Muscle", liste: "Plusieurs muscles", nerf: "Nerf, artère", region: "Région" };

const p = (q, d, pt, r, k, x) => Object.assign({ q, d, r, k, pt }, x);
/* sujet « Décrire le muscle… » : les cinq parties viennent de muscles.js */
const PTS = { O: 6, J: 3, T: 5, F: 3, I: 3 };
const muscle = (id, mid, x) => {
  const m = H.muscle[mid], du = H.duMuscle(m), P = Object.assign({}, PTS, (x && x.pts) || {});
  const txt = (l) => l.join(" ");
  const part = (c, q, d) => Object.assign({ q, d: `${m.n} : ${d}`, r: txt(m[c]), k: m.k[c], pt: P[c] }, m.c[c] ? { rc: m.c[c] + "." } : null);
  const qs = [part("O", "Origine", "origine ?"), part("J", "Trajet", "trajet ?"), part("T", "Terminaison", "terminaison ?"), part("F", "Fonctions", "fonctions ?"), part("I", "Innervation", "innervation ?")];
  if (x && x.plus) qs.push(...x.plus);
  return Object.assign({ id, ch: m.ch, sc: `${m.n}.`, en: `Décrire ${m.art === "les" ? "les muscles" : "le muscle"} ${m.n.charAt(0).toLowerCase() + m.n.slice(1)}.`, g: "muscle", li: 0, mu: mid, qs }, x && x.o);
};

H.cas = [
/* ================================================================ bras et coude */
{ id: "b1", ch: "coude-os", sc: "Surfaces articulaires de la palette humérale.", en: "Décrire les surfaces articulaires de la palette humérale.", g: "os", li: 1, qs: [
  p("Présentation de la palette humérale", "Palette humérale : forme, orientation, surfaces de dedans en dehors ?", 3,
    "Extrémité inférieure de l'humérus, aplatie d'avant en arrière et déjetée en avant : angle de 45° avec la diaphyse. Surfaces, de dedans en dehors : la trochlée, la zone capitulo-trochléenne (conoïde) et le capitulum.",
    ["aplati", "45", "trochlée", "capitulum|condyle"], { rc: "Aplatie, déjetée en avant de 45° ; trochlée, zone conoïde, capitulum." }),
  p("Trochlée", "Trochlée humérale : forme, arc, joues, gorge, rapports ?", 8,
    "Poulie enroulée autour du bord inférieur de la palette, sur un arc de 330°, plus large en arrière qu'en avant. Deux joues convexes séparées par une gorge oblique ; la joue médiale est plus volumineuse et descend plus bas. Elle s'articule avec l'incisure trochléaire de l'ulna. Au-dessus : fossette coronoïdienne en avant, fossette olécranienne en arrière.",
    ["poulie", "330", "joue", "gorge", "médiale|interne", "incisure trochléaire|grande cavité sigmoïde|ulna", "coronoïdienne|sus trochléenne|supra trochléenne", "olécranienne|olécrânienne"], { rc: "Poulie de 330°, deux joues et une gorge ; incisure trochléaire ; fossettes coronoïdienne et olécranienne." }),
  p("Zone capitulo-trochléenne", "Zone capitulo-trochléenne : versants et rapport ?", 3,
    "Zone conoïde, entre la trochlée et le capitulum : un versant latéral (capitulum) et un versant médial (trochlée). Elle répond au biseau de la tête radiale.",
    ["conoïde|versant", "biseau"], { rc: "Deux versants, face au biseau de la tête radiale." }),
  p("Capitulum", "Capitulum : forme, arc, orientation, rapports ?", 6,
    "Demi-sphère de 180°, implantée à la face antérieure ; elle regarde en avant et en bas. Elle s'articule avec la cupule de la tête radiale et elle est surmontée par la fossette radiale (supra-condylienne).",
    ["demi sphère|hémisphère|sphère", "180", "avant|antérieure", "bas", "cupule|tête radiale|tête du radius", "fossette"], { rc: "Demi-sphère de 180°, en avant et en bas ; cupule radiale ; fossette radiale au-dessus." })] },

{ id: "b2", ch: "coude", sc: "Ligament annulaire du coude.", en: "Décrire le ligament annulaire.", g: "art", li: 2, qs: [
  p("Définition", "Ligament annulaire : définition ?", 5,
    "Anneau fibreux qui cravate la tête radiale. Il est à la fois un moyen d'union et une surface articulaire de l'articulation radio-ulnaire supérieure, de type trochoïde.",
    ["tête radiale|tête du radius", "moyen d'union|union", "surface articulaire", "radio ulnaire|radio cubitale", "trochoïde"], { rc: "Moyen d'union et surface articulaire de la radio-ulnaire supérieure (trochoïde)." }),
  p("Extrémités", "Ligament annulaire : insertions de ses deux extrémités ?", 5,
    "Antérieure : bord antérieur de l'incisure radiale de l'ulna, avec le faisceau antérieur du ligament latéral externe. Postérieure : bord postérieur de l'incisure radiale, avec le faisceau moyen du ligament latéral externe.",
    ["incisure radiale|petite cavité sigmoïde", "antérieur", "postérieur", "latéral externe|lle|collatéral radial"], { rc: "Bords antérieur et postérieur de l'incisure radiale de l'ulna." }),
  p("Faces et bords", "Ligament annulaire : faces et bords ?", 6,
    "Face profonde : encroûtée de cartilage, elle répond au pourtour de la tête radiale. Face superficielle : elle adhère à la capsule. Bords supérieur et inférieur : insertion de la synoviale ; le bord inférieur, de diamètre plus étroit, retient la tête radiale.",
    ["cartilage", "pourtour|tête radiale", "capsule", "synoviale", "étroit"], { rc: "Face profonde cartilagineuse, face superficielle adhérente à la capsule, bord inférieur plus étroit." }),
  p("Constitution", "Ligament annulaire : de quoi est-il fait ?", 4,
    "Des fibres propres, et des fibres de renforcement venues des deux premiers faisceaux (antérieur et moyen) du ligament latéral externe.",
    ["fibres propres", "latéral externe|lle|collatéral radial"], { rc: "Fibres propres et fibres venues du ligament latéral externe." })] },

{ id: "b3", ch: "coude", sc: "Surfaces articulaires du coude et leurs types.", en: "Décrire les surfaces articulaires du coude et donner le type de chaque articulation.", g: "art", li: 0, qs: [
  p("Types articulaires", "Coude : trois articulations et leurs types ?", 6,
    "Huméro-ulnaire : trochléenne. Huméro-radiale : énarthrose. Radio-ulnaire supérieure : trochoïde. Une seule cavité articulaire réunit les trois.",
    ["trochléenne|ginglyme", "énarthrose|sphéroïde", "trochoïde"], { rc: "Huméro-ulnaire trochléenne, huméro-radiale énarthrose, radio-ulnaire supérieure trochoïde." }),
  p("Humérus", "Coude : surfaces de l'humérus ?", 4,
    "Trochlée (arc de 330°), zone capitulo-trochléenne et capitulum (arc de 180°).", ["trochlée", "330", "capitulum|condyle", "180"], { rc: "Trochlée 330°, zone capitulo-trochléenne, capitulum 180°." }),
  p("Ulna", "Coude : surfaces de l'ulna ?", 5,
    "Incisure trochléaire (arc de 190°) : face antérieure de l'olécrâne et face supérieure du processus coronoïde, crête longitudinale du bec olécranien au bec coronoïdien, face à la gorge de la trochlée. Incisure radiale : face latérale du processus coronoïde, face au pourtour de la tête radiale.",
    ["incisure trochléaire|grande cavité sigmoïde", "190", "olécrâne|olécrane", "coronoïde", "incisure radiale|petite cavité sigmoïde"], { rc: "Incisure trochléaire (190°) et incisure radiale." }),
  p("Radius et ligament annulaire", "Coude : surfaces du radius et du ligament annulaire ?", 5,
    "Tête radiale : face supérieure avec la cupule (capitulum) et le biseau (zone conoïde), et pourtour encroûté de cartilage. Ligament annulaire : face profonde cartilagineuse, face au pourtour.",
    ["cupule", "biseau", "pourtour", "annulaire"], { rc: "Cupule, biseau et pourtour ; face profonde du ligament annulaire." })] },

{ id: "b4", ch: "coude", sc: "Ligaments latéraux du coude.", en: "Décrire les ligaments latéraux interne et externe du coude.", g: "art", li: 0, qs: [
  p("Ligament latéral interne : généralités et faisceau antérieur", "Ligament latéral interne : place, faisceau antérieur ?", 5,
    "Le plus puissant des ligaments du coude, en dehors des muscles épitrochléens ; trois faisceaux nés de l'épicondyle médial, le long de la trochlée. Faisceau antérieur : région antéro-inférieure de l'épicondyle médial, oblique en bas et en avant, jusqu'au bord antérieur de l'incisure trochléaire, entre le bec et le tubercule coronoïdiens.",
    ["puissant", "épicondyle médial|épitrochlée", "trois faisceaux|3 faisceaux|antérieur", "coronoïd"], { rc: "Épicondyle médial, puis entre le bec et le tubercule coronoïdiens." }),
  p("Ligament latéral interne : faisceaux moyen et postérieur", "Ligament latéral interne : faisceaux moyen et postérieur ?", 5,
    "Faisceau moyen, épais et large : du bord inférieur de l'épicondyle médial au tubercule coronoïdien. Faisceau postérieur (de Bardinet) : de la partie postéro-inférieure de l'épicondyle médial à la face médiale de l'olécrâne, le long du bord antérieur.",
    ["tubercule coronoïdien", "bardinet|postérieur", "olécrâne|olécrane"], { rc: "Moyen : tubercule coronoïdien. Postérieur (Bardinet) : face médiale de l'olécrâne." }),
  p("Ligament latéral externe : faisceaux antérieur et moyen", "Ligament latéral externe : faisceaux antérieur et moyen ?", 6,
    "En dedans des muscles épicondyliens. Faisceau antérieur : de la partie antéro-inférieure de l'épicondyle latéral, il cravate la tête radiale en avant, se confond avec le ligament annulaire et se termine au bord antérieur de l'incisure radiale de l'ulna. Faisceau moyen : du bord inférieur de l'épicondyle latéral, il cravate la tête radiale en arrière et se termine au bord postérieur de l'incisure radiale.",
    ["épicondyle", "cravate|tête radiale", "annulaire", "incisure radiale|petite cavité sigmoïde"], { rc: "Ils cravatent la tête radiale et se terminent aux bords de l'incisure radiale de l'ulna." }),
  p("Ligament latéral externe : faisceau postérieur", "Ligament latéral externe : faisceau postérieur ?", 4,
    "De la partie postéro-inférieure de l'épicondyle latéral, oblique en bas et en arrière, à la face latérale de l'olécrâne, le long du bord antérieur.",
    ["olécrâne|olécrane", "arrière|postérieur|postéro"], { rc: "Face latérale de l'olécrâne." })] },

{ id: "b5", ch: "coude", sc: "Mécanisme de flexion du coude.", en: "Décrire le mécanisme de flexion du coude.", g: "meca", li: 0, qs: [
  p("Définition, position de référence et axe", "Flexion du coude : définition, référence, axe ?", 5,
    "Mouvement dans un plan sagittal, qui rapproche la face antérieure de l'avant-bras de celle du bras. Référence : position anatomique, bras le long du corps, paume en avant, valgus physiologique de 170°. Axe : perpendiculaire au plan de la gorge de la trochlée ; il se déplace d'environ 10° entre les deux positions extrêmes.",
    ["sagittal", "face antérieure|rapproche", "170|valgus", "trochlée|gorge"], { rc: "Plan sagittal ; axe perpendiculaire à la gorge de la trochlée." }),
  p("Amplitudes", "Flexion du coude : amplitudes active et passive ?", 3,
    "Active : 145°. Passive : 160°. L'orientation à 45° de la palette humérale et de l'incisure trochléaire augmente l'amplitude.", ["145", "160"], { rc: "145° en actif, 160° en passif." }),
  p("Mécanisme", "Flexion du coude : mécanisme ?", 4,
    "Les fléchisseurs rapprochent leurs insertions : l'incisure trochléaire de l'ulna pivote sur la trochlée et la tête radiale glisse sur le capitulum. En fin de mouvement, le bec coronoïdien et la tête radiale se logent dans leurs fossettes.",
    ["incisure trochléaire|ulna", "trochlée", "tête radiale|radius", "capitulum|condyle"], { rc: "L'ulna pivote sur la trochlée, la tête radiale glisse sur le capitulum." }),
  p("Muscles moteurs", "Flexion du coude : muscles et angle d'efficacité ?", 4,
    "Brachial. Biceps brachial, maximum d'efficacité à 90°. Brachio-radial, maximum à 110-120°. Accessoires : les muscles épitrochléens.",
    ["brachial", "biceps", "brachio radial|long supinateur", "90"], { rc: "Brachial, biceps (90°), brachio-radial (110-120°)." }),
  p("Limites", "Flexion du coude : limites ?", 4,
    "En actif : contact des masses musculaires. En passif : écrasement de ces masses, butée de la tête radiale dans la fossette radiale et du bec coronoïdien dans la fossette coronoïdienne, tension de la capsule postérieure et des faisceaux postérieurs des ligaments latéraux, résistance du triceps.",
    ["masses musculaires|muscul", "coronoïd", "tête radiale", "capsule|faisceaux postérieurs", "triceps"], { rc: "Masses musculaires, butées osseuses, capsule et faisceaux postérieurs, triceps." })] },

{ id: "b6", ch: "coude", sc: "Mécanisme d'extension du coude.", en: "Décrire le mécanisme d'extension du coude.", g: "meca", li: 0, qs: [
  p("Définition, position de référence et axe", "Extension du coude : définition, référence, axe ?", 5,
    "Mouvement dans un plan sagittal, qui éloigne la face antérieure de l'avant-bras de celle du bras. Référence : toute position de flexion. Axe perpendiculaire au plan de la gorge de la trochlée ; en fin d'extension, il est oblique en bas et en dedans.",
    ["sagittal", "éloigne", "flexion", "trochlée|gorge"], { rc: "Plan sagittal, depuis une position de flexion ; même axe que la flexion." }),
  p("Amplitude", "Extension du coude : amplitude ?", 3, "Extension pure : 0°. Hyperextension de 5 à 10° chez les sujets hyperlaxes.", ["0", "hyperlaxe|hyperextension|5"], { rc: "0° ; 5 à 10° d'hyperextension chez l'hyperlaxe." }),
  p("Mécanisme", "Extension du coude : mécanisme ?", 4, "Les extenseurs rapprochent leurs insertions : l'incisure trochléaire de l'ulna pivote en arrière sur la trochlée, l'olécrâne se loge dans la fossette olécranienne, la tête radiale glisse sur le capitulum.",
    ["trochlée", "olécrâne|olécrane|olécranien", "tête radiale|capitulum"], { rc: "L'ulna pivote en arrière sur la trochlée ; l'olécrâne gagne sa fossette." }),
  p("Muscles moteurs", "Extension du coude : muscles moteurs ?", 4, "Triceps brachial, le plus efficace entre 20 et 30° de flexion. Anconé, qui stabilise le coude en extension. Accessoires : les muscles épicondyliens.",
    ["triceps", "anconé", "20|30"], { rc: "Triceps (20-30°) et anconé." }),
  p("Limites", "Extension du coude : limites ?", 4, "Butée du bec olécranien dans la fossette olécranienne. Tension de la partie antérieure de la capsule et des faisceaux antérieurs des ligaments latéraux. Résistance des fléchisseurs.",
    ["olécranien|olécrâne|olécrânien", "fossette", "capsule", "faisceaux antérieurs|ligaments latéraux", "fléchisseur"], { rc: "Butée olécranienne, capsule et faisceaux antérieurs, fléchisseurs." })] },

muscle("b7", "bic"), muscle("b8", "tri"), muscle("b9", "bra"),

/* ================================================================ avant-bras */
muscle("a1", "cp", { o: { j: 1, li: 1 } }),

{ id: "a2", ch: "pronosup", sc: "Mécanisme de supination de l'avant-bras.", en: "Décrire le mécanisme de supination de l'avant-bras.", g: "meca", li: 1, j: 1, qs: [
  p("Définition, position de référence, axe et amplitude", "Supination : définition, référence, axe, amplitude ?", 5,
    "Rotation de l'avant-bras qui porte la paume de la main vers le haut et le pouce en dehors. Référence : coude fléchi à 90°, collé au corps, paume en dedans, pouce en haut, poignet en rectitude. Axe longitudinal, passant par les centres des articulations radio-ulnaires supérieure et inférieure. Amplitude : 90°.",
    ["paume|haut", "pouce|dehors", "coude fléchi|coude au corps|référence", "axe|longitudinal", "90"], { rc: "Paume en haut, pouce en dehors ; axe par les deux radio-ulnaires ; 90°." }),
  p("Articulation radio-ulnaire supérieure", "Supination : que fait la tête radiale ?", 6,
    "Ulna supposée fixe. Mouvement principal : la tête radiale tourne en dehors autour de son axe, dans l'anneau ostéo-ligamentaire. Mouvements associés : la cupule tourne en dehors sous le capitulum ; le biseau se dégage de la zone conoïde ; l'axe de la tête se déplace, la tête présentant son plus petit diamètre ; le plan de sa face supérieure devient horizontal.",
    ["tête radiale|tête du radius", "dehors|latéral|externe", "annulaire|anneau", "cupule", "biseau", "horizontal"], { rc: "La tête tourne en dehors dans son anneau ; cupule, biseau, axe et plan de la face supérieure suivent.",
    e: "À vérifier : le cours déplace l'axe de la tête « en dehors » dans la pronation comme dans la supination. Les mesures montrent une tête en dehors en pronation, donc plus en dedans en supination." }),
  p("Articulation radio-ulnaire inférieure et résultat", "Supination : radio-ulnaire inférieure et fin du mouvement ?", 4,
    "Mécanisme inverse de la pronation : l'extrémité inférieure du radius tourne en dehors autour de la tête ulnaire et le ligament triangulaire balaie la face inférieure de celle-ci. La diaphyse radiale décrit un tronc de cône ; en fin de mouvement, les deux diaphyses sont parallèles.",
    ["tête ulnaire|tête de l'ulna|radio ulnaire inférieure|radio ulnaire distale", "triangulaire", "tronc de cône|cône", "parallèle"], { rc: "Le radius tourne en dehors autour de la tête ulnaire ; diaphyses parallèles." }),
  p("Muscles moteurs", "Supination : muscles moteurs, mode d'action, nerf ?", 3,
    "Biceps brachial : traction au sommet de la courbure du radius, nerf musculo-cutané. Supinateur : déroulement, nerf radial.",
    ["biceps", "supinateur", "musculo cutané", "radial"], { rc: "Biceps brachial (traction) et supinateur (déroulement)." }),
  p("Limites", "Supination : limites ?", 2,
    "Tension du ligament carré, du ligament radio-ulnaire inférieur antérieur et de la membrane interosseuse ; contact du bord postérieur de l'incisure ulnaire du radius sur la styloïde ulnaire.",
    ["carré|denucé", "radio ulnaire", "membrane interosseuse", "styloïde"], { rc: "Ligament carré, radio-ulnaire antérieur, membrane interosseuse, contact sur la styloïde ulnaire." })] },

{ id: "a3", ch: "pronosup", sc: "Mécanisme de pronation de l'avant-bras.", en: "Décrire le mécanisme de pronation de l'avant-bras.", g: "meca", li: 2, qs: [
  p("Définition, position de référence, axe et amplitude", "Pronation : définition, référence, axe, amplitude ?", 5,
    "Rotation de l'avant-bras qui porte la paume de la main vers le bas et le pouce en dedans. Référence : coude fléchi à 90°, collé au corps, paume en dedans, pouce en haut, poignet en rectitude. Axe longitudinal, passant par les centres des articulations radio-ulnaires supérieure et inférieure, prolongé par le 3e doigt. Amplitude : 85°.",
    ["paume|bas", "pouce|dedans", "coude fléchi|coude au corps|référence", "axe|longitudinal", "85"], { rc: "Paume en bas, pouce en dedans ; axe par les deux radio-ulnaires ; 85°." }),
  p("Articulation radio-ulnaire supérieure", "Pronation : mouvement principal et quatre mouvements associés de la tête radiale ?", 6,
    "Ulna supposée fixe. Mouvement principal : la tête radiale tourne en dedans autour de son axe, dans l'anneau ostéo-ligamentaire. Quatre mouvements associés : la cupule tourne en dedans sous le capitulum ; le biseau glisse en dedans sous la zone conoïde ; l'axe de la tête se déplace en dehors, car la tête ovale présente son grand diamètre et laisse passer la tubérosité radiale face à la fosse bicipitale ; le plan de la face supérieure s'incline en dehors.",
    ["tête radiale|tête du radius", "dedans|médial|interne", "annulaire|anneau", "cupule", "biseau", "axe|grand diamètre|ovale", "incline|plan"], { rc: "La tête tourne en dedans ; cupule, biseau, axe (en dehors) et plan de la face supérieure suivent." }),
  p("Articulation radio-ulnaire inférieure et résultat", "Pronation : radio-ulnaire inférieure et fin du mouvement ?", 4,
    "Liée mécaniquement à la supérieure : l'incisure ulnaire du radius décrit une translation circonférentielle en dedans autour de la tête ulnaire ; le ligament triangulaire balaie la face inférieure de celle-ci. La diaphyse radiale décrit un tronc de cône ; en fin de mouvement, elle a croisé l'ulna en avant et les deux concavités forment une loge pour les muscles.",
    ["tête ulnaire|tête de l'ulna|radio ulnaire inférieure|radio ulnaire distale", "triangulaire", "tronc de cône|cône", "crois"], { rc: "Le radius tourne en dedans autour de la tête ulnaire et croise l'ulna en avant." }),
  p("Muscles moteurs", "Pronation : muscles moteurs, mode d'action, nerf ?", 3,
    "Carré pronateur : déroulement. Rond pronateur : traction au sommet de la courbure pronatrice. Tous deux dépendent du nerf médian.",
    ["carré pronateur|carré", "rond pronateur|rond", "médian"], { rc: "Carré pronateur (déroulement) et rond pronateur (traction), nerf médian." }),
  p("Limites", "Pronation : limites ?", 2,
    "Compression des muscles antérieurs entre les deux diaphyses ; tension du ligament carré et du ligament radio-ulnaire inférieur postérieur.",
    ["muscles antérieurs|muscul", "carré|denucé", "radio ulnaire"], { rc: "Muscles antérieurs comprimés, ligament carré, radio-ulnaire postérieur." })] },

muscle("a4", "rp", { pts: { O: 5, J: 2, T: 4, F: 3, I: 2 }, plus: [
  p("Rapports vasculo-nerveux", "Rond pronateur : rapports vasculo-nerveux ?", 4,
    "Le nerf médian passe entre ses deux chefs, huméral et ulnaire. L'artère ulnaire passe en arrière de lui, séparée du nerf par le chef ulnaire. L'artère radiale croise sa face superficielle. Il forme la limite médiale de la fosse cubitale, où descendent l'artère brachiale et le nerf médian.",
    ["nerf médian|médian", "deux chefs|entre ses|chef", "artère ulnaire|artère radiale|artère brachiale"], { rc: "Nerf médian entre ses deux chefs, artère ulnaire en arrière, artère radiale en avant." })],
  o: { li: 1, sc: "Rond pronateur et rapports vasculo-nerveux.", en: "Décrire le muscle rond pronateur et donner ses rapports vasculo-nerveux." } }),
muscle("a5", "frc", { o: { li: 2 } }),
muscle("a6", "fcp", { o: { li: 1 } }),
muscle("a7", "sup", { o: { li: 1 } }),

{ id: "a8", ch: "pronosup", sc: "Origines et innervations des muscles supinateurs.", en: "Donner les origines et les innervations des muscles supinateurs de l'avant-bras.", g: "liste", li: 1, qs: [
  p("Supinateur : origine", "Supinateur : origine ?", 6, "Faisceau superficiel : épicondyle latéral de l'humérus (face antérieure) et bord postérieur de l'incisure radiale de l'ulna, le long de la crête supinatrice. Faisceau profond : ulna, dans la fosse bicipitale, sous l'incisure radiale.",
    ["épicondyle latéral|épicondyle", "ulna|cubitus", "fosse|crête|incisure radiale"], { rc: "Épicondyle latéral et ulna, sous l'incisure radiale." }),
  p("Supinateur : innervation", "Supinateur : innervation ?", 4, "Nerf radial, par sa branche profonde, qui traverse le muscle entre ses deux faisceaux.", ["radial"], { rc: "Nerf radial, branche profonde." }),
  p("Biceps brachial : origine", "Biceps brachial : origine ?", 6, "Chef court : sommet du processus coracoïde, par un tendon commun avec le coraco-brachial. Chef long : tubercule supraglénoïdal de la scapula et labrum glénoïdal.",
    ["coracoïde", "supraglénoïd|supra glénoïd|sus glénoïd"], { rc: "Processus coracoïde (chef court), tubercule supraglénoïdal (chef long)." }),
  p("Biceps brachial : innervation", "Biceps brachial : innervation ?", 4, "Nerf musculo-cutané, issu du faisceau latéral (tronc secondaire antéro-latéral) du plexus brachial.", ["musculo cutané|musculocutané"], { rc: "Nerf musculo-cutané." })] },

{ id: "a9", ch: "loge-ant", sc: "Origines et fonctions des muscles du nerf médian à l'avant-bras.", en: "Donner les origines et les fonctions des muscles de l'avant-bras innervés par le nerf médian.", g: "liste", li: 2, qs: [
  p("Rond pronateur", "Rond pronateur : origine et fonction ?", 3, "Origine : épicondyle médial (chef huméral) et processus coronoïde (chef ulnaire). Fonctions : pronation, flexion accessoire du coude.", ["épicondyle médial|épitrochlée", "coronoïde", "pronation"], { rc: "Épicondyle médial et processus coronoïde ; pronation." }),
  p("Fléchisseur radial du carpe et long palmaire", "Fléchisseur radial du carpe, long palmaire : origine et fonctions ?", 5, "Origine commune : épicondyle médial, face antérieure. Fléchisseur radial du carpe : flexion et abduction du poignet. Long palmaire : flexion du poignet, tension de l'aponévrose palmaire.",
    ["épicondyle médial|épitrochlée", "flexion", "abduction|inclinaison radiale", "aponévrose|long palmaire|petit palmaire"], { rc: "Épicondyle médial ; flexion du poignet, avec abduction pour le fléchisseur radial." }),
  p("Fléchisseur superficiel des doigts", "Fléchisseur superficiel des doigts : origine et fonction ?", 4, "Origine : épicondyle médial, processus coronoïde et bord antérieur du radius, réunis par une arcade tendineuse. Fonctions : flexion de P2 sur P1, puis de P1 et du poignet.",
    ["épicondyle médial|épitrochlée", "coronoïde", "radius", "P2|phalange moyenne|deuxième phalange"], { rc: "Épicondyle médial, coronoïde, radius ; flexion de P2." }),
  p("Long fléchisseur du pouce et carré pronateur", "Long fléchisseur du pouce, carré pronateur : origine et fonctions ?", 5, "Long fléchisseur du pouce : deux tiers supérieurs de la face antérieure du radius et membrane interosseuse ; flexion de P2 du pouce. Carré pronateur : tiers inférieur de la face antérieure de l'ulna ; pronation.",
    ["radius", "membrane interosseuse", "pouce", "ulna|cubitus", "pronation"], { rc: "Radius : flexion de P2 du pouce. Ulna, tiers inférieur : pronation." }),
  p("Fléchisseur profond des doigts, moitié latérale", "Fléchisseur profond des doigts (moitié du nerf médian) : origine, fonction ?", 3, "Origine : deux tiers supérieurs de la face antérieure de l'ulna et membrane interosseuse. Le nerf médian commande les faisceaux de l'index et du médius : flexion de P3. Les faisceaux des 4e et 5e doigts dépendent du nerf ulnaire.",
    ["ulna|cubitus", "P3|phalange distale|troisième phalange", "index|médius|2e|latéra"], { rc: "Ulna et membrane interosseuse ; flexion de P3 de l'index et du médius." })] },

{ id: "a10", ch: "loge-post", sc: "Terminaisons et fonctions des muscles de l'épicondyle latéral.", en: "Donner les terminaisons et les fonctions des muscles insérés sur l'épicondyle latéral.", g: "liste", li: 1, qs: [
  p("Court extenseur radial du carpe", "Court extenseur radial du carpe : terminaison, fonction ?", 3, "Terminaison : base du 3e métacarpien, processus styloïde, face dorsale. Fonction : extension du poignet.", ["troisième métacarpien|3e métacarpien|M3|3ème métacarpien", "extension"], { rc: "Base de M3 ; extension du poignet." }),
  p("Extenseur des doigts et extenseur du petit doigt", "Extenseur des doigts, extenseur du petit doigt : terminaison, fonction ?", 6, "Extenseur des doigts : faces dorsales de P1, P2 et P3 des quatre derniers doigts ; extension des doigts, surtout de P1, puis du poignet. Extenseur du petit doigt : tendon extenseur du 5e doigt ; extension du petit doigt.",
    ["P1|première phalange", "P2|P3|dorsale", "quatre derniers|4 derniers|2 à 5", "extension", "cinquième|5e|petit doigt|5ème|V"], { rc: "Phalanges des doigts 2 à 5 ; extension des doigts." }),
  p("Extenseur ulnaire du carpe", "Extenseur ulnaire du carpe : terminaison, fonctions ?", 4, "Terminaison : tubercule médial de la base du 5e métacarpien. Fonctions : extension et adduction (inclinaison ulnaire) du poignet.", ["cinquième métacarpien|5e métacarpien|M5|5ème métacarpien", "extension", "adduction|inclinaison ulnaire|inclinaison cubitale"], { rc: "Base de M5 ; extension et adduction du poignet." }),
  p("Supinateur", "Supinateur : terminaison, fonction ?", 4, "Terminaison : radius, col et bord antérieur pour le faisceau superficiel, face latérale (partie supérieure) pour le profond. Fonction : supination, par déroulement.", ["radius", "col|face latérale|bord antérieur", "supination"], { rc: "Col et haut du radius ; supination." }),
  p("Anconé", "Anconé : terminaison, fonction ?", 3, "Origine à la face postérieure de l'épicondyle. Terminaison : face latérale de l'olécrâne et quart supérieur de la face postérieure de l'ulna. Fonction : extension du coude, stabilité en extension.", ["olécrâne|olécrane|ulna", "extension|stabilis"], { rc: "Olécrâne et haut de l'ulna ; extension et stabilité du coude." })] },

{ id: "a11", ch: "loge-post", sc: "Tabatière anatomique et muscles participants.", en: "Décrire la tabatière anatomique et donner les origines et terminaisons des muscles participants.", g: "region", li: 2, qs: [
  p("Situation et limites", "Tabatière anatomique : situation et limites ?", 5,
    "Dépression triangulaire de la face latérale du poignet, visible pouce en extension. En avant : tendons du long abducteur et du court extenseur du pouce. En arrière : tendon du long extenseur du pouce. En haut : processus styloïde du radius. Sommet en bas, vers la base du 1er métacarpien.",
    ["long abducteur", "court extenseur", "long extenseur", "styloïde"], { rc: "En avant, long abducteur et court extenseur du pouce ; en arrière, long extenseur du pouce." }),
  p("Plancher et contenu", "Tabatière anatomique : plancher et contenu ?", 5,
    "Plancher : scaphoïde et trapèze, croisés par les tendons des extenseurs radiaux du carpe. Contenu : artère radiale, oblique vers le premier espace interosseux. Dans le toit, sous la peau : branche superficielle du nerf radial et origine de la veine céphalique.",
    ["scaphoïde", "trapèze", "artère radiale", "nerf radial|céphalique"], { rc: "Plancher : scaphoïde et trapèze. Contenu : artère radiale." }),
  p("Long abducteur du pouce", "Long abducteur du pouce : origine et terminaison ?", 4,
    "Origine : faces postérieures de l'ulna, de la membrane interosseuse et du radius. Terminaison : base du 1er métacarpien, partie latérale.",
    ["ulna|cubitus", "radius", "membrane", "premier métacarpien|1er métacarpien|M1"], { rc: "Ulna, membrane interosseuse, radius ; base de M1." }),
  p("Court extenseur du pouce", "Court extenseur du pouce : origine et terminaison ?", 3,
    "Origine : membrane interosseuse et faces postérieures du radius et de l'ulna, sous le long abducteur. Terminaison : base de la phalange proximale du pouce, face dorsale.",
    ["membrane|radius|ulna", "phalange proximale|première phalange|P1|1ère phalange"], { rc: "Membrane interosseuse, radius et ulna ; base de P1 du pouce." }),
  p("Long extenseur du pouce", "Long extenseur du pouce : origine et terminaison ?", 3,
    "Origine : face postérieure de l'ulna, sous le court extenseur, et membrane interosseuse. Terminaison : base de la phalange distale du pouce, face dorsale.",
    ["ulna|cubitus", "phalange distale|deuxième phalange|P2|2ème phalange|2e phalange"], { rc: "Ulna ; base de P2 du pouce." })] },

{ id: "a12", ch: "nerfs", sc: "Gouttière du pouls radial.", en: "Décrire la gouttière du pouls radial.", g: "region", li: 1, x: 1, qs: [
  p("Limites", "Gouttière du pouls radial : limites ?", 10,
    "Située au tiers inférieur de la face antérieure de l'avant-bras. En dehors : tendon du brachio-radial. En dedans : tendon du fléchisseur radial du carpe. En arrière : carré pronateur, long fléchisseur du pouce, puis extrémité inférieure du radius. En avant : fascia et peau.",
    ["brachio radial|long supinateur", "fléchisseur radial|frc|grand palmaire", "carré pronateur|radius", "peau|fascia|superficiel"], { rc: "Brachio-radial en dehors, fléchisseur radial du carpe en dedans, radius et carré pronateur en arrière." }),
  p("Contenu", "Gouttière du pouls radial : contenu ?", 6,
    "Artère radiale et ses deux veines satellites. La branche superficielle du nerf radial n'y est plus : au tiers inférieur, elle a quitté l'artère en passant en arrière du tendon du brachio-radial.",
    ["artère radiale", "veine"], { rc: "Artère radiale et ses veines." }),
  p("Intérêt", "Gouttière du pouls radial : intérêt ?", 4,
    "L'artère, superficielle, s'écrase contre le radius : prise du pouls. Plus bas, elle contourne le processus styloïde et entre dans la tabatière anatomique.",
    ["pouls", "radius|superficiel"], { rc: "Prise du pouls : artère superficielle, contre le radius." })] },

muscle("a13", "labd", { o: { li: 1 } }),

{ id: "a14", ch: "avb-os", sc: "Ligament triangulaire et radio-ulnaire inférieure.", en: "Décrire l'articulation radio-ulnaire inférieure et le ligament triangulaire.", g: "art", li: 0, qs: [
  p("Type et surfaces osseuses", "Radio-ulnaire inférieure : type et surfaces ?", 5,
    "Trochoïde. Pourtour de la tête ulnaire, en croissant, et incisure ulnaire du radius : face médiale de l'extrémité inférieure, concave en dedans, sous l'insertion du carré pronateur.",
    ["trochoïde", "tête ulnaire|tête de l'ulna", "incisure ulnaire|petite cavité sigmoïde"], { rc: "Trochoïde ; tête ulnaire et incisure ulnaire du radius." }),
  p("Ligament triangulaire : insertions", "Ligament triangulaire : forme et insertions ?", 7,
    "Lame fibro-cartilagineuse horizontale, sous la tête ulnaire. Sommet médial : base du processus styloïde de l'ulna, dans l'échancrure qui le sépare de la tête. Base latérale : bord inférieur de l'incisure ulnaire du radius.",
    ["fibro cartilag", "styloïde", "ulna", "bord inférieur|incisure ulnaire", "radius"], { rc: "De la base de la styloïde ulnaire au bord inférieur de l'incisure ulnaire du radius." }),
  p("Ligament triangulaire : faces et rôle", "Ligament triangulaire : faces et rôle ?", 5,
    "Face supérieure cartilagineuse, face à la tête ulnaire. Face inférieure cartilagineuse, face au lunatum et au triquetrum. Bords antérieur et postérieur épais. Moyen d'union, surface articulaire, et cloison entre la radio-ulnaire inférieure et la radio-carpienne.",
    ["cartilag", "tête ulnaire|tête de l'ulna", "lunatum|triquetrum", "cloison|sépare"], { rc: "Tête ulnaire au-dessus, lunatum et triquetrum au-dessous ; cloison entre deux articulations." }),
  p("Autres moyens d'union", "Radio-ulnaire inférieure : autres moyens d'union ?", 3,
    "Capsule mince et lâche, renforcée par les ligaments radio-ulnaires antérieur et postérieur ; synoviale avec un cul-de-sac supérieur.",
    ["capsule", "radio ulnaire", "antérieur|postérieur"], { rc: "Capsule lâche, ligaments radio-ulnaires antérieur et postérieur." })] },

{ id: "a15", ch: "avb-os", sc: "Membrane interosseuse de l'avant-bras.", en: "Décrire la membrane interosseuse de l'avant-bras.", g: "art", li: 0, qs: [
  p("Situation et insertions", "Membrane interosseuse : insertions et bord supérieur ?", 6,
    "Membrane fibreuse tendue du bord médial du radius au bord latéral de l'ulna. En bas, l'insertion se poursuit sur le bord postérieur de la face médiale de l'extrémité inférieure du radius. Bord supérieur libre, concave en haut.",
    ["radius", "ulna|cubitus", "bord interne|bord médial|interosseu", "libre|concave"], { rc: "Du bord médial du radius au bord latéral de l'ulna ; bord supérieur libre." }),
  p("Structure", "Membrane interosseuse : direction des fibres ?", 6,
    "Couche antérieure, la plus importante : fibres obliques en bas et en dedans, du radius vers l'ulna. Couche postérieure : fibres obliques en bas et en dehors.",
    ["antérieure", "dedans|médial|ulna", "postérieure", "dehors|latéral"], { rc: "Antérieure : en bas et en dedans. Postérieure : en bas et en dehors." }),
  p("Rôle et résistance", "Membrane interosseuse : rôle et résistance ?", 5,
    "S'oppose à l'écartement des deux os (90 kg) et au cisaillement (65 kg) ; contrôle le glissement vertical du radius par rapport à l'ulna. Sa tension limite la supination.",
    ["écartement", "glissement|cisaillement", "90|65"], { rc: "S'oppose à l'écartement (90 kg) et au cisaillement (65 kg)." }),
  p("Muscles insérés", "Membrane interosseuse : muscles insérés ?", 3,
    "Face antérieure : fléchisseur profond des doigts et long fléchisseur du pouce. Face postérieure : long abducteur, court extenseur et long extenseur du pouce, extenseur de l'index.",
    ["fléchisseur profond|fcp", "long fléchisseur du pouce", "long abducteur|extenseur"], { rc: "En avant, les deux fléchisseurs profonds ; en arrière, les muscles du pouce et de l'index." })] },

muscle("a16", "fcs"), muscle("a17", "lfp"), muscle("a18", "fuc"), muscle("a19", "brr"), muscle("a20", "lerc"), muscle("a21", "lext"), muscle("a22", "ecd"), muscle("a23", "euc"),

/* ================================================================ poignet et main */
{ id: "m1", ch: "poignet", sc: "Mécanisme d'abduction du poignet.", en: "Décrire l'abduction du poignet.", g: "meca", li: 1, qs: [
  p("Définition et axe", "Abduction du poignet : définition, position de référence, axe ?", 5,
    "Mouvement dans un plan frontal, qui éloigne l'axe de la main du plan médio-sagittal du corps : inclinaison radiale. Référence : poignet en rectitude. Axe antéro-postérieur, passant par la tête du capitatum (centre de la courbure transversale du condyle).",
    ["frontal", "éloigne|radiale|radial", "antéro postérieur", "capitatum|grand os"], { rc: "Plan frontal, inclinaison radiale ; axe antéro-postérieur par la tête du capitatum." }),
  p("Amplitude", "Abduction du poignet : amplitude et répartition ?", 3, "15° : 7° dans l'articulation radio-carpienne, 8° dans la médio-carpienne.", ["15", "7", "8"], { rc: "15° : 7° + 8°." }),
  p("Mécanisme", "Abduction du poignet : que font les deux rangées ?", 6,
    "Rotation d'ensemble des os du carpe. La première rangée se déplace en dedans : le lunatum se place sous la tête ulnaire. La deuxième rangée se déplace en dehors. Les mouvements parasites de flexion et d'extension des deux rangées se compensent (mécanisme de Henké).",
    ["première rangée|1ère rangée|1re rangée", "dedans|médial", "lunatum|semi lunaire", "deuxième rangée|2ème rangée|2e rangée", "dehors|latéral"], { rc: "Première rangée en dedans (lunatum sous l'ulna), deuxième en dehors." }),
  p("Muscles moteurs", "Abduction du poignet : muscles moteurs ?", 3, "Fléchisseur radial du carpe et long extenseur radial du carpe : leurs actions de flexion et d'extension s'annulent. Accessoires : long abducteur et court extenseur du pouce.",
    ["fléchisseur radial|frc|grand palmaire", "long extenseur radial|lerc|premier radial|1er radial"], { rc: "Fléchisseur radial et long extenseur radial du carpe." }),
  p("Limites", "Abduction du poignet : limites ?", 3, "Butée du tubercule du scaphoïde sur la styloïde radiale, puis du trapèze sur le scaphoïde ; tension du ligament latéral interne ; résistance des muscles adducteurs.",
    ["scaphoïde", "styloïde", "ligament|interne"], { rc: "Scaphoïde contre la styloïde radiale, ligaments internes, adducteurs." })] },

{ id: "m2", ch: "poignet", sc: "Flexion et extension du poignet.", en: "Décrire la flexion et l'extension du poignet.", g: "meca", li: 0, qs: [
  p("Définition et axe", "Flexion et extension du poignet : définition, axe ?", 4, "Mouvements dans le plan sagittal : la flexion rapproche la face palmaire de la main de la face antérieure de l'avant-bras, l'extension l'en éloigne. Axe transversal, entre le lunatum et le capitatum.",
    ["sagittal", "palmaire|antérieure", "transversal", "lunatum|capitatum"], { rc: "Plan sagittal ; axe transversal entre lunatum et capitatum." }),
  p("Amplitudes", "Flexion et extension du poignet : amplitudes ?", 4, "Flexion 85° : 50° dans la radio-carpienne, 35° dans la médio-carpienne. Extension 85° : 35° dans la radio-carpienne, 50° dans la médio-carpienne.", ["85", "50", "35"], { rc: "85° chacune ; flexion 50 + 35, extension 35 + 50." }),
  p("Mécanisme", "Flexion et extension du poignet : que font les deux rangées ?", 4, "Flexion : la première rangée bascule en arrière sous le radius, la deuxième sous la première. Extension : les deux rangées basculent en avant.", ["première rangée|1ère rangée|1re rangée", "deuxième rangée|2ème rangée|2e rangée|la deuxième|la 2e", "arrière", "avant"], { rc: "Flexion : les rangées glissent en arrière. Extension : en avant." }),
  p("Muscles moteurs", "Flexion et extension du poignet : muscles ?", 4, "Flexion : fléchisseur ulnaire du carpe, fléchisseur radial du carpe, long palmaire. Extension : extenseur ulnaire du carpe, long et court extenseurs radiaux du carpe. Fléchisseurs et extenseurs des doigts, si leur action est bloquée.",
    ["fléchisseur ulnaire|fuc", "fléchisseur radial|frc", "long palmaire", "extenseur ulnaire|euc", "extenseur radial|extenseurs radiaux|lerc|cerc"], { rc: "Fléchisseurs du carpe et long palmaire ; extenseurs du carpe." }),
  p("Limites", "Flexion et extension du poignet : limites ?", 4, "Flexion : butées du lunatum contre le rebord antérieur du radius et du capitatum contre la corne antérieure du lunatum, tension des ligaments postérieurs. Extension : butées sur le rebord postérieur du radius et la corne postérieure du lunatum, tension des ligaments antérieurs. Résistance des muscles opposés.",
    ["lunatum", "radius", "capitatum|corne", "ligament|capsule"], { rc: "Butées du lunatum et du capitatum, ligaments et muscles opposés." })] },

muscle("m3", "cf1", { o: { li: 1 } }),
muscle("m4", "opp1", { o: { li: 1 } }),

{ id: "m5", ch: "main-musc", sc: "Aponévrose palmaire moyenne superficielle.", en: "Décrire l'aponévrose palmaire moyenne superficielle.", g: "region", li: 1, qs: [
  p("Situation et forme", "Aponévrose palmaire moyenne : forme et continuités ?", 5, "Lame très épaisse et très résistante, au creux de la main, entre le ligament annulaire antérieur du carpe et la racine des doigts. Triangulaire, à sommet supérieur. Elle se continue en haut par le tendon du long palmaire, sur les côtés par les aponévroses palmaires externe et interne.",
    ["triangulaire", "sommet supérieur|sommet", "long palmaire|petit palmaire", "épais|résistant"], { rc: "Triangle à sommet supérieur, suite du tendon du long palmaire." }),
  p("Rapports", "Aponévrose palmaire moyenne : rapports ?", 5, "En superficie : tissu sous-cutané et muscle court palmaire (palmaire cutané). En profondeur : ligament annulaire antérieur du carpe, tendons des fléchisseurs et lombricaux, branches terminales du nerf médian, arcade palmaire superficielle.",
    ["sous cutané|court palmaire|palmaire cutané|peau", "tendons|fléchisseur", "médian", "arcade"], { rc: "Au-dessous d'elle : tendons fléchisseurs, nerf médian, arcade palmaire superficielle." }),
  p("Fibres longitudinales", "Aponévrose palmaire moyenne : fibres longitudinales ?", 5, "Rayonnées, condensées en avant des tendons fléchisseurs en quatre bandelettes prétendineuses. En bas, les fibres moyennes gagnent la peau ; les fibres perforantes, internes et externes, contournent l'articulation métacarpo-phalangienne et rejoignent le tendon extenseur à la base de P1.",
    ["quatre|4", "prétendineuse|bandelette", "perforante", "extenseur|métacarpo phalangienne"], { rc: "Quatre bandelettes prétendineuses ; fibres perforantes vers le tendon extenseur." }),
  p("Fibres transversales", "Aponévrose palmaire moyenne : fibres transversales ?", 5, "Ligament transverse superficiel, au niveau de la tête des métacarpiens, et ligament palmaire interdigital, 2 cm plus bas. Entre les deux : trois fossettes, les fosses ovales.",
    ["transverse superficiel|transverse", "interdigital", "trois|3|ovales"], { rc: "Ligament transverse superficiel et ligament interdigital ; trois fosses ovales." })] },

{ id: "m6", ch: "main-musc", sc: "Canal carpien : limites et contenu.", en: "Décrire le canal carpien : limites et contenu.", g: "region", li: 0, qs: [
  p("Parois osseuses", "Canal carpien : parois osseuses ?", 8, "Gouttière concave en avant, formée par la face antérieure des os du carpe. Bord latéral : tubercule du scaphoïde et crête du trapèze. Bord médial : pisiforme et hamulus de l'hamatum.",
    ["scaphoïde", "trapèze", "pisiforme", "hamulus|hamatum|os crochu"], { rc: "En dehors, scaphoïde et trapèze ; en dedans, pisiforme et hamulus." }),
  p("Paroi antérieure", "Canal carpien : paroi antérieure ?", 4, "Rétinaculum des fléchisseurs (ligament annulaire antérieur du carpe), tendu entre les deux bords.", ["rétinaculum|ligament annulaire"], { rc: "Rétinaculum des fléchisseurs." }),
  p("Contenu", "Canal carpien : contenu ?", 5, "Nerf médian, superficiel et latéral. Neuf tendons : quatre du fléchisseur superficiel des doigts, quatre du fléchisseur profond, et le long fléchisseur du pouce, dans leurs gaines synoviales.",
    ["médian", "superficiel", "profond", "long fléchisseur du pouce|pouce"], { rc: "Nerf médian et neuf tendons fléchisseurs." }),
  p("En dehors du canal", "Canal carpien : éléments qui passent à côté ?", 3, "Artère et nerf ulnaires, en avant du rétinaculum, contre le pisiforme. Long palmaire, en avant du rétinaculum. Fléchisseur radial du carpe, dans son propre tunnel, contre le trapèze.",
    ["ulnaire", "long palmaire|petit palmaire", "fléchisseur radial|frc|grand palmaire"], { rc: "Paquet ulnaire, long palmaire, fléchisseur radial du carpe." })] },

{ id: "m7", ch: "poignet", sc: "Articulation radio-carpienne.", en: "Décrire l'articulation radio-carpienne : surfaces et moyens d'union.", g: "art", li: 0, qs: [
  p("Type et surfaces", "Radio-carpienne : type et surfaces ?", 7, "Condylienne. Cavité glénoïdale antébrachiale : face inférieure du radius en dehors, ligament triangulaire en dedans ; concave, elle regarde en bas, en avant et en dedans. Condyle carpien : faces supérieures du scaphoïde, du lunatum et du triquetrum, avec leurs ligaments interosseux ; convexe, il regarde en haut, en dehors et en arrière.",
    ["condylienne", "radius", "triangulaire", "scaphoïde", "lunatum", "triquetrum"], { rc: "Condylienne ; radius et ligament triangulaire, face au scaphoïde, au lunatum et au triquetrum." }),
  p("Ligaments antérieurs", "Radio-carpienne : ligaments antérieurs ?", 5, "Ligament radio-carpien antérieur, le plus puissant : du rebord antérieur du radius, en éventail, en trois faisceaux vers le carpe (triquetrum, lunatum, scaphoïde). Ligament ulno-carpien : vers le lunatum et le triquetrum.",
    ["radio carpien", "éventail|trois|3", "ulno carpien|cubito carpien"], { rc: "Radio-carpien antérieur (le plus puissant) et ulno-carpien.",
    e: "Corrigé : le cours décrit le ligament ulno-carpien avec l'origine et la terminaison du ligament radio-carpien postérieur. Il part du bord antérieur du ligament triangulaire." }),
  p("Ligaments postérieurs", "Radio-carpienne : ligaments postérieurs ?", 3, "Ligament radio-carpien postérieur : du bord postérieur du radius au lunatum et au triquetrum. Ligament radio-scaphoïdien dorsal, en dehors.", ["postérieur|dorsal", "lunatum|triquetrum", "scaphoïd"], { rc: "Radio-carpien postérieur, radio-scaphoïdien dorsal." }),
  p("Ligaments latéraux", "Radio-carpienne : ligaments latéraux ?", 5, "Latéral externe : du sommet de la styloïde radiale au scaphoïde (tubercule en avant, face latérale en arrière). Latéral interne : du sommet de la styloïde ulnaire au pisiforme (en avant) et au triquetrum (en arrière).",
    ["styloïde radiale|styloïde du radius", "scaphoïde", "styloïde ulnaire|styloïde de l'ulna", "pisiforme", "triquetrum"], { rc: "Externe : styloïde radiale, scaphoïde. Interne : styloïde ulnaire, pisiforme et triquetrum." })] },

{ id: "m8", ch: "poignet", sc: "Mécanisme de Henké au poignet.", en: "Expliquer le mécanisme de Henké au poignet.", g: "meca", li: 0, qs: [
  p("Principe", "Henké au poignet : principe ?", 5, "Chaque articulation du poignet possède un axe unique, oblique, autour duquel deux mouvements se combinent toujours.", ["axe unique|un axe|unique", "oblique", "deux mouvements|combin|associ"], { rc: "Un axe oblique par articulation, deux mouvements combinés." }),
  p("Radio-carpienne", "Henké : axe et mouvements de la radio-carpienne ?", 6, "Axe oblique en avant et en dedans. Flexion combinée à l'abduction, extension combinée à l'adduction.", ["avant", "dedans", "flexion", "abduction", "extension", "adduction"], { rc: "Axe en avant et en dedans : flexion + abduction, extension + adduction.",
    e: "Le cours donne deux versions, l'une entre parenthèses ; celle-ci est celle de son exemple et des mesures." }),
  p("Médio-carpienne", "Henké : axe et mouvements de la médio-carpienne ?", 5, "Axe oblique en avant et en dehors. Flexion combinée à l'adduction, extension combinée à l'abduction.", ["avant", "dehors", "flexion", "adduction", "extension", "abduction"], { rc: "Axe en avant et en dehors : flexion + adduction, extension + abduction." }),
  p("Conséquence", "Henké : conséquence pour la flexion du poignet ?", 4, "Les fléchisseurs entraînent la radio-carpienne en flexion et abduction, la médio-carpienne en flexion et adduction : l'abduction de la première est annulée par l'adduction de la seconde. Il reste une flexion pure.", ["annul|compens", "flexion"], { rc: "Abduction et adduction s'annulent : flexion pure." })] },

{ id: "m9", ch: "main-art", sc: "Articulation trapézo-métacarpienne.", en: "Décrire l'articulation trapézo-métacarpienne du pouce et ses mouvements.", g: "meca", li: 0, qs: [
  p("Type, surfaces et moyens d'union", "Trapézo-métacarpienne : type, surfaces, moyens d'union ?", 7, "Toroïde (emboîtement réciproque, en selle). Face inférieure du trapèze : convexe d'avant en arrière, concave transversalement ; base du 1er métacarpien inversement conformée. Capsule lâche ; ligament postéro-interne, de la face postérieure du trapèze à la face antérieure de la base de M1.",
    ["toroïde|selle|emboîtement réciproque", "trapèze", "métacarpien|M1", "capsule", "postéro interne"], { rc: "Toroïde ; trapèze et base de M1 ; capsule lâche et ligament postéro-interne." }),
  p("Antépulsion et rétropulsion", "Antépulsion et rétropulsion du pouce : amplitude, muscles ?", 5, "Mouvement oblique en avant et en dedans, 50 à 70° au total : antépulsion 20°, rétropulsion 30 à 40°. La base de M1 glisse sur la convexité du trapèze. Antépulsion : long abducteur, court abducteur, opposant, court fléchisseur, adducteur du pouce. Rétropulsion : long extenseur du pouce.",
    ["50|70", "abducteur", "opposant", "long extenseur"], { rc: "50 à 70° ; thénariens et long abducteur, contre long extenseur." }),
  p("Abduction et adduction", "Abduction et adduction du pouce : amplitude, muscles ?", 4, "Abduction : M1 s'éloigne de l'axe de la main ; adduction : il s'en rapproche. 40 à 60° au total. Abduction : court extenseur et long abducteur du pouce. Adduction : adducteur et autres thénariens, long extenseur.",
    ["40|60", "court extenseur|long abducteur", "adducteur"], { rc: "40 à 60° ; long abducteur et court extenseur, contre adducteur et thénariens." }),
  p("Rotation", "Rotation automatique de M1 : combinaisons ?", 4, "Rotation par combinaison des deux axes, permise par la laxité de la capsule. Antépulsion + adduction : rotation interne, utile à l'opposition. Rétropulsion + abduction : rotation externe, utile à la contre-opposition.",
    ["rotation interne|rotation médiale", "opposition", "rotation externe|rotation latérale|contre opposition"], { rc: "Antépulsion + adduction = rotation interne (opposition)." })] },

muscle("m10", "add1"), muscle("m11", "lom"), muscle("m12", "iod", { o: { sc: "Interosseux dorsaux.", en: "Décrire les muscles interosseux dorsaux de la main." } }),

/* ================================================================ nerfs et vaisseaux du membre supérieur (hors des cours fournis) */
{ id: "n1", ch: "nerfs", sc: "Trajet du nerf médian du coude au poignet.", en: "Donner le trajet du nerf médian du coude au poignet.", g: "nerf", li: 2, x: 1, qs: [
  p("Au coude", "Nerf médian au pli du coude : situation ?", 5, "Dans la gouttière bicipitale médiale, en dedans de l'artère brachiale et du tendon du biceps, en avant du brachial, sous l'expansion aponévrotique du biceps.",
    ["bicipitale", "dedans|médial", "artère brachiale|artère humérale", "brachial"], { rc: "Gouttière bicipitale médiale, en dedans de l'artère brachiale." }),
  p("Entrée dans l'avant-bras", "Nerf médian : entrée dans l'avant-bras ?", 5, "Il passe entre les deux chefs du rond pronateur, croise en avant l'artère ulnaire, puis s'engage sous l'arcade tendineuse du fléchisseur superficiel des doigts.",
    ["rond pronateur", "deux chefs|entre", "arcade", "fléchisseur superficiel|fcs"], { rc: "Entre les deux chefs du rond pronateur, puis sous l'arcade du fléchisseur superficiel." }),
  p("À l'avant-bras", "Nerf médian à l'avant-bras : trajet ?", 4, "Il descend verticalement sur la ligne médiane, appliqué à la face profonde du fléchisseur superficiel des doigts, en avant du fléchisseur profond.",
    ["fléchisseur superficiel|fcs", "fléchisseur profond|fcp", "vertical|ligne médiane|médiane"], { rc: "Entre le fléchisseur superficiel et le fléchisseur profond des doigts." }),
  p("Au poignet", "Nerf médian au poignet : situation ?", 3, "Il devient superficiel, entre les tendons du fléchisseur radial du carpe, en dehors, et du long palmaire, en dedans. Il entre ensuite dans le canal carpien, sous le rétinaculum des fléchisseurs.",
    ["fléchisseur radial|frc|grand palmaire", "long palmaire|petit palmaire", "canal carpien|rétinaculum"], { rc: "Entre fléchisseur radial du carpe et long palmaire, puis canal carpien." }),
  p("Branches", "Nerf médian à l'avant-bras : branches ?", 3, "Muscles de la loge antérieure, sauf le fléchisseur ulnaire du carpe et la moitié médiale du fléchisseur profond. Nerf interosseux antérieur : long fléchisseur du pouce, moitié latérale du fléchisseur profond, carré pronateur. Rameau palmaire cutané.",
    ["interosseux antérieur", "carré pronateur|long fléchisseur du pouce|loge antérieure", "palmaire"], { rc: "Loge antérieure, nerf interosseux antérieur, rameau palmaire." })] },

{ id: "n2", ch: "nerfs", sc: "Trajet du nerf ulnaire au coude.", en: "Donner le trajet du nerf ulnaire au coude.", g: "nerf", li: 2, x: 1, qs: [
  p("Avant le coude", "Nerf ulnaire au bras, avant le coude ?", 5, "Né du faisceau médial du plexus brachial. Au tiers moyen du bras, il traverse la cloison intermusculaire médiale et passe dans la loge postérieure, contre le vaste médial du triceps, avec l'artère collatérale ulnaire supérieure.",
    ["cloison|septum", "postérieure", "triceps|vaste médial"], { rc: "Il traverse la cloison intermusculaire médiale vers la loge postérieure." }),
  p("Gouttière du coude", "Nerf ulnaire en arrière du coude : gouttière et limites ?", 8, "Il descend en arrière de l'épicondyle médial, dans la gouttière épitrochléo-olécranienne : épicondyle médial en dedans et en avant, olécrâne en dehors, ligament latéral interne au fond. Une bandelette fibreuse tendue entre les deux os ferme la gouttière. Le nerf y est sous la peau : palpable et exposé.",
    ["arrière|postérieur", "épicondyle médial|épitrochlée", "olécrâne|olécrane", "ligament latéral interne|collatéral ulnaire", "peau|superficiel|palpable"], { rc: "En arrière de l'épicondyle médial, en dedans de l'olécrâne, sous la peau." }),
  p("Sortie", "Nerf ulnaire : passage du coude à l'avant-bras ?", 4, "Il passe entre les deux chefs du fléchisseur ulnaire du carpe, sous leur arcade, et gagne la loge antérieure de l'avant-bras.",
    ["fléchisseur ulnaire|fuc|cubital antérieur", "deux chefs|entre", "antérieure"], { rc: "Entre les deux chefs du fléchisseur ulnaire du carpe." }),
  p("Branches", "Nerf ulnaire au coude : branches ?", 3, "Rameaux articulaires pour le coude, puis rameaux du fléchisseur ulnaire du carpe et de la moitié médiale du fléchisseur profond des doigts. Aucune branche au bras.",
    ["fléchisseur ulnaire|fuc|cubital antérieur", "fléchisseur profond|fcp", "articulaire"], { rc: "Rameaux articulaires, fléchisseur ulnaire du carpe, moitié du fléchisseur profond." })] },

{ id: "n3", ch: "nerfs", sc: "Trajet du nerf ulnaire à l'avant-bras, au poignet et à la main.", en: "Donner le trajet du nerf ulnaire à l'avant-bras, au poignet et à la main.", g: "nerf", li: 1, x: 1, qs: [
  p("À l'avant-bras", "Nerf ulnaire à l'avant-bras : trajet, rapports, branches ?", 6, "Il descend sur le fléchisseur profond des doigts, recouvert par le fléchisseur ulnaire du carpe. L'artère ulnaire le rejoint au tiers moyen et reste en dehors de lui. Il innerve ces deux muscles (moitié médiale du fléchisseur profond) et donne, au tiers inférieur, un rameau dorsal pour le dos de la main.",
    ["fléchisseur profond|fcp", "fléchisseur ulnaire|fuc|cubital antérieur", "artère ulnaire", "dehors|latéral", "dorsal"], { rc: "Entre fléchisseur profond et fléchisseur ulnaire du carpe, artère ulnaire en dehors." }),
  p("Au poignet", "Nerf ulnaire au poignet ?", 5, "Il passe en avant du rétinaculum des fléchisseurs, en dehors du pisiforme, avec l'artère ulnaire en dehors de lui : canal ulnaire (loge de Guyon). Il s'y divise en deux branches terminales.",
    ["avant|rétinaculum", "pisiforme", "artère ulnaire", "guyon|canal ulnaire|divise"], { rc: "En avant du rétinaculum, en dehors du pisiforme : canal ulnaire." }),
  p("Branche superficielle", "Nerf ulnaire : branche superficielle ?", 4, "Sensitive : face palmaire du 5e doigt et de la moitié médiale du 4e. Elle innerve aussi le muscle court palmaire.",
    ["sensitive|sensibilité", "cinquième|5e|petit doigt|5ème|auriculaire", "quatrième|4e|annulaire|4ème"], { rc: "Sensibilité du 5e doigt et de la moitié du 4e." }),
  p("Branche profonde", "Nerf ulnaire : branche profonde ?", 5, "Motrice : elle contourne l'hamulus de l'hamatum et suit l'arcade palmaire profonde, de dedans en dehors. Muscles hypothénariens, interosseux, lombricaux 3 et 4, adducteur du pouce, faisceau profond du court fléchisseur du pouce.",
    ["hamulus|hamatum", "arcade", "hypothénar", "interosseux", "adducteur|lombricaux"], { rc: "Hypothénariens, interosseux, lombricaux 3 et 4, adducteur du pouce." })] },

{ id: "n4", ch: "nerfs", sc: "Territoires sensitifs de la main.", en: "Décrire les territoires sensitifs de la main.", g: "nerf", li: 1, x: 1, qs: [
  p("Nerf médian", "Main : territoire sensitif du nerf médian ?", 7, "Face palmaire : partie latérale de la paume, pouce, index, médius et moitié latérale de l'annulaire. Face dorsale : phalanges moyenne et distale de l'index, du médius et de la moitié latérale de l'annulaire. Zone propre : pulpe de l'index.",
    ["pouce", "index", "médius|majeur|3e|troisième", "annulaire|quatrième|4e", "palmaire"], { rc: "Face palmaire des trois premiers doigts et demi, et leurs extrémités dorsales." }),
  p("Nerf ulnaire", "Main : territoire sensitif du nerf ulnaire ?", 7, "Partie médiale de la main, faces palmaire et dorsale : 5e doigt et moitié médiale du 4e. Zone propre : pulpe du 5e doigt.",
    ["cinquième|5e|petit doigt|auriculaire|5ème", "annulaire|quatrième|4e|4ème", "médial|interne", "dorsale|palmaire"], { rc: "Partie médiale de la main, 5e doigt et moitié du 4e.",
    e: "À la face dorsale, la limite entre nerf radial et nerf ulnaire varie : axe du 4e doigt ou axe du 3e, selon les livres et les personnes." }),
  p("Nerf radial", "Main : territoire sensitif du nerf radial ?", 6, "Face dorsale seulement : moitié latérale du dos de la main, dos du pouce, phalanges proximales de l'index et de la moitié latérale du médius. Zone propre : dos du premier espace interosseux.",
    ["dorsale|dos", "pouce", "premier espace|1er espace", "index"], { rc: "Dos de la main, partie latérale ; zone propre : premier espace interosseux." })] },

{ id: "n5", ch: "nerfs", sc: "Arcade palmaire superficielle.", en: "Décrire l'arcade palmaire superficielle.", g: "nerf", li: 1, x: 1, qs: [
  p("Constitution", "Arcade palmaire superficielle : quelles artères ?", 8, "Terminaison de l'artère ulnaire, qui en forme la plus grande part, anastomosée avec le rameau palmaire superficiel de l'artère radiale.",
    ["ulnaire|cubitale", "radiale", "rameau palmaire|radio palmaire|palmaire superficiel"], { rc: "Artère ulnaire, plus le rameau palmaire superficiel de l'artère radiale." }),
  p("Situation et rapports", "Arcade palmaire superficielle : situation et rapports ?", 7, "Convexe en bas, à la partie moyenne des métacarpiens. En avant : aponévrose palmaire moyenne. En arrière : tendons des fléchisseurs, lombricaux et branches du nerf médian.",
    ["aponévrose palmaire|aponévrose", "avant", "tendons|fléchisseur", "médian"], { rc: "Entre l'aponévrose palmaire, en avant, et les tendons fléchisseurs, en arrière." }),
  p("Branches", "Arcade palmaire superficielle : branches ?", 5, "De sa convexité : artères digitales palmaires communes, qui se divisent en artères digitales propres à la racine des doigts, et artère du bord médial du 5e doigt.",
    ["digitale", "commune|propre"], { rc: "Artères digitales palmaires communes, puis propres." })] },

{ id: "n6", ch: "nerfs", sc: "Arcade palmaire profonde.", en: "Décrire l'arcade palmaire profonde.", g: "nerf", li: 1, x: 1, qs: [
  p("Constitution", "Arcade palmaire profonde : quelles artères ?", 8, "Terminaison de l'artère radiale, qui en forme la plus grande part : sortie de la tabatière anatomique, elle traverse le premier espace interosseux, d'arrière en avant, entre les deux chefs du premier interosseux dorsal. Elle s'anastomose avec le rameau palmaire profond de l'artère ulnaire.",
    ["radiale", "premier espace|1er espace|interosseux", "ulnaire|cubitale"], { rc: "Artère radiale, plus le rameau palmaire profond de l'artère ulnaire." }),
  p("Situation et rapports", "Arcade palmaire profonde : situation et rapports ?", 7, "En regard de la base des métacarpiens, plus haut que l'arcade superficielle. En arrière : métacarpiens et muscles interosseux. En avant : tendons fléchisseurs. Accompagnée par la branche profonde du nerf ulnaire.",
    ["base|métacarpien", "interosseux", "tendons|fléchisseur", "nerf ulnaire|branche profonde"], { rc: "Contre la base des métacarpiens, en arrière des tendons, avec la branche profonde du nerf ulnaire." }),
  p("Branches", "Arcade palmaire profonde : branches ?", 5, "Artères métacarpiennes palmaires, qui rejoignent les artères digitales communes ; rameaux perforants vers le dos de la main ; rameaux ascendants vers le carpe.",
    ["métacarpienne", "perforant|digitale"], { rc: "Artères métacarpiennes palmaires et rameaux perforants." })] },

{ id: "n7", ch: "nerfs", sc: "Trajet du nerf radial.", en: "Donner le trajet du nerf radial, de l'aisselle à la main.", g: "nerf", li: 0, x: 1, qs: [
  p("Origine et bras", "Nerf radial : origine et trajet au bras ?", 8, "Né du faisceau postérieur du plexus brachial. Sous le grand rond, il passe entre le chef long du triceps et l'humérus avec l'artère profonde du bras, puis suit le sillon du nerf radial, à la face postérieure de l'humérus, de dedans en dehors. Il traverse la cloison intermusculaire latérale.",
    ["faisceau postérieur|tronc secondaire postérieur", "triceps", "sillon|gouttière", "artère profonde", "humérus"], { rc: "Faisceau postérieur, sillon du nerf radial avec l'artère profonde du bras." }),
  p("Au coude", "Nerf radial au coude ?", 6, "Gouttière bicipitale latérale : entre le brachial, en dedans, et le brachio-radial, en dehors. En avant de l'épicondyle latéral, il se divise en une branche superficielle et une branche profonde.",
    ["brachial", "brachio radial|long supinateur", "divise|deux branches", "superficielle", "profonde"], { rc: "Gouttière bicipitale latérale ; il se divise en avant de l'épicondyle latéral." }),
  p("À l'avant-bras et à la main", "Nerf radial : ses deux branches ?", 6, "Branche profonde, motrice : elle traverse le supinateur entre ses deux faisceaux et innerve la loge postérieure. Branche superficielle, sensitive : sous le brachio-radial, en dehors de l'artère radiale, puis dos de la main, partie latérale.",
    ["supinateur", "moteur|motrice|innerve", "sensitive|sensibilité", "brachio radial|long supinateur|artère radiale", "dos|dorsale"], { rc: "Profonde : supinateur puis loge postérieure. Superficielle : sensibilité du dos de la main." })] },

/* ================================================================ rachis, thorax et cou (hors des cours fournis) */
{ id: "t1", ch: "thorax", sc: "Surfaces articulaires de l'arc costal de K5 et leurs types.", en: "Citer les surfaces articulaires de l'arc costal de K5 et pour chacune donner son type articulaire.", g: "art", li: 0, j: 1, x: 1, qs: [
  p("Tête de la côte : articulation costo-corporéale", "K5, tête de la côte : surfaces et type ?", 6,
    "Tête de K5 : deux facettes séparées par une crête. Facette supérieure, face à la demi-facette inférieure du corps de T4 ; facette inférieure, face à la demi-facette supérieure du corps de T5 ; crête, face au disque T4-T5. Articulation costo-corporéale (costo-vertébrale) : double arthrodie.",
    ["tête", "T4", "T5", "disque", "arthrodie"], { rc: "Tête de K5 avec T4, T5 et le disque T4-T5 : double arthrodie." }),
  p("Tubercule : articulation costo-transversaire", "K5, tubercule costal : surfaces et type ?", 5,
    "Facette articulaire du tubercule costal, face à la facette de la face antérieure du processus transverse de T5. Articulation costo-transversaire : trochoïde, ou arthrodie selon les livres.",
    ["tubercule", "processus transverse|transverse", "T5", "trochoïde|arthrodie"], { rc: "Tubercule costal avec le processus transverse de T5 : trochoïde ou arthrodie selon les livres.",
    e: "Le type de cette articulation change d'un ouvrage à l'autre : donner le terme employé en cours." }),
  p("Extrémité antérieure : articulation chondro-costale", "K5, extrémité antérieure : surfaces et type ?", 4,
    "Extrémité antérieure de la côte, creusée en cupule, face à l'extrémité latérale du 5e cartilage costal. Articulation chondro-costale : synchondrose, sans mouvement.",
    ["antérieure", "cartilage costal|cartilage", "synchondrose|synarthrose"], { rc: "Extrémité antérieure de K5 avec le 5e cartilage costal : synchondrose." }),
  p("Cartilage : articulation chondro-sternale", "K5, cartilage costal : surfaces et type ?", 5,
    "Extrémité médiale du 5e cartilage costal, en coin, face à la 5e incisure costale du bord latéral du corps du sternum. Articulation chondro-sternale : arthrodie (seule la première est une synchondrose).",
    ["cartilage", "sternum", "incisure|échancrure|bord latéral", "arthrodie"], { rc: "5e cartilage costal avec le sternum : arthrodie." })] },

{ id: "t2", ch: "thorax", sc: "Insertions sur K1 et innervation des muscles.", en: "Décrire les insertions sur K1 et donner l'innervation des muscles.", g: "liste", li: 2, x: 1, qs: [
  p("Scalènes antérieur et moyen", "K1 : insertions des scalènes et innervation ?", 8,
    "Scalène antérieur : tubercule de Lisfranc, sur la face supérieure, entre le sillon de la veine subclavière (en avant) et celui de l'artère (en arrière). Rameaux ventraux C4 à C6. Scalène moyen : face supérieure, en arrière du sillon de l'artère subclavière. Rameaux ventraux C3 à C8.",
    ["scalène antérieur", "lisfranc|tubercule", "scalène moyen", "artère subclavière|sillon", "rameaux ventraux|rameaux antérieurs|plexus cervical|C4|C5"], { rc: "Scalène antérieur sur le tubercule de Lisfranc, moyen en arrière de l'artère ; rameaux ventraux cervicaux." }),
  p("Subclavier et dentelé antérieur", "K1 : insertions du subclavier et du dentelé antérieur, innervation ?", 7,
    "Subclavier : extrémité antérieure de la côte et cartilage costal ; nerf du subclavier. Dentelé antérieur, première digitation : bord latéral de la côte ; nerf thoracique long.",
    ["subclavier|sous clavier", "nerf du subclavier|nerf du sous clavier", "dentelé antérieur|grand dentelé", "thoracique long|long thoracique"], { rc: "Subclavier en avant (son nerf) ; dentelé antérieur au bord latéral (nerf thoracique long)." }),
  p("Intercostaux et ligaments", "K1 : autres insertions ?", 5,
    "Muscles intercostaux du premier espace : bord inférieur ; premier nerf intercostal. Ligament costo-claviculaire : premier cartilage et extrémité antérieure. Membrane suprapleurale (fascia endothoracique) : bord médial.",
    ["intercosta", "nerf intercostal|nerfs intercostaux|intercostal", "costo claviculaire|suprapleurale|sibson|fascia"], { rc: "Intercostaux (premier nerf intercostal), ligament costo-claviculaire, membrane suprapleurale." })] },

{ id: "t3", ch: "rachis", sc: "Surfaces articulaires de C2.", en: "Décrire les surfaces articulaires de C2.", g: "os", li: 1, x: 1, qs: [
  p("Dent de l'axis", "C2 : surfaces articulaires de la dent ?", 7,
    "Facette antérieure, convexe, face à la facette de la face postérieure de l'arc antérieur de l'atlas. Facette postérieure, face au ligament transverse de l'atlas, encroûté de cartilage. Articulation atlanto-axoïdienne médiane : trochoïde.",
    ["dent|odontoïde", "arc antérieur", "ligament transverse|transverse", "trochoïde"], { rc: "En avant, arc antérieur de l'atlas ; en arrière, ligament transverse : trochoïde." }),
  p("Processus articulaires supérieurs", "C2 : processus articulaires supérieurs ?", 5,
    "Deux larges surfaces, de part et d'autre de la dent, sur le corps. Elles regardent en haut et en dehors et répondent aux masses latérales de l'atlas. Articulations atlanto-axoïdiennes latérales : arthrodies.",
    ["haut", "dehors|latéral", "masses latérales|atlas|C1", "arthrodie"], { rc: "Vers le haut et le dehors, face à l'atlas : arthrodies." }),
  p("Processus articulaires inférieurs", "C2 : processus articulaires inférieurs ?", 4,
    "En arrière des supérieurs, à l'union du pédicule et de la lame. Ils regardent en bas et en avant et répondent aux processus articulaires supérieurs de C3 : arthrodies.",
    ["bas", "avant", "C3", "arthrodie"], { rc: "Vers le bas et l'avant, face à C3 : arthrodies." }),
  p("Face inférieure du corps", "C2 : face inférieure du corps ?", 4,
    "Plateau inférieur, uni à C3 par le disque C2-C3 : symphyse. Ses bords latéraux répondent aux uncus de C3 : articulations unco-vertébrales.",
    ["disque", "C3", "symphyse|amphiarthrose|unco"], { rc: "Disque C2-C3 (symphyse) et uncus de C3." })] },

{ id: "t4", ch: "rachis", sc: "Ligaments jaunes.", en: "Décrire les ligaments jaunes.", g: "art", li: 2, x: 1, qs: [
  p("Définition", "Ligaments jaunes : définition, nombre ?", 4, "Deux lames épaisses, droite et gauche, dans chaque espace entre deux lames vertébrales, de C2 à S1. Leur richesse en fibres élastiques leur donne leur couleur et leur nom.",
    ["lames", "deux|droit|paire", "élasti"], { rc: "Une paire par espace interlamaire, fibres élastiques." }),
  p("Insertions", "Ligaments jaunes : insertions ?", 6, "En haut : face antérieure de la lame de la vertèbre du dessus. En bas : bord supérieur de la lame de la vertèbre du dessous.",
    ["face antérieure", "bord supérieur", "lame"], { rc: "De la face antérieure d'une lame au bord supérieur de la lame du dessous." }),
  p("Rapports", "Ligaments jaunes : rapports ?", 5, "En avant : espace épidural et dure-mère spinale. En dehors : capsule des articulations zygapophysaires, qu'ils renforcent, jusqu'au foramen intervertébral. En dedans : les deux ligaments se rejoignent presque sur la ligne médiane. En arrière : ligament interépineux et muscles des gouttières.",
    ["dure mère|épidural|canal vertébral|moelle", "capsule|zygapophysaire|articulaire", "interépineux|muscle|médiane"], { rc: "En avant, canal vertébral ; en dehors, articulations zygapophysaires." }),
  p("Rôle", "Ligaments jaunes : rôle ?", 5, "Ils ferment le canal vertébral en arrière et protègent la moelle. Ils freinent la flexion et, par leur élasticité, aident au retour en extension.",
    ["flexion", "élasti|extension|retour|redress", "canal|moelle|protèg"], { rc: "Ferment le canal, freinent la flexion, aident au redressement." })] },

{ id: "t5", ch: "rachis", sc: "Ligaments longitudinaux du rachis.", en: "Décrire les ligaments longitudinaux du rachis.", g: "art", li: 1, x: 1, qs: [
  p("Ligament longitudinal antérieur", "Ligament longitudinal antérieur : étendue, insertions ?", 6, "Longue bande tendue de la partie basilaire de l'occipital à la face antérieure du sacrum. Il tapisse la face antérieure des corps vertébraux et des disques, et s'élargit de haut en bas.",
    ["occipital|occiput", "sacrum", "corps|disque", "antérieure"], { rc: "De l'occipital au sacrum, face antérieure des corps et des disques." }),
  p("Ligament longitudinal antérieur : rôle", "Ligament longitudinal antérieur : rôle ?", 4, "Très résistant, il limite l'extension du rachis et renforce les disques en avant.", ["extension"], { rc: "Il limite l'extension." }),
  p("Ligament longitudinal postérieur", "Ligament longitudinal postérieur : étendue, insertions ?", 6, "Dans le canal vertébral, en avant de la dure-mère. Il tapisse la face postérieure des corps et des disques, de l'axis au sacrum ; au-dessus de l'axis, il se continue par la membrane tectoria jusqu'à l'occipital. Bords festonnés : large et adhérent en regard des disques, étroit en regard des corps, dont il est séparé par des veines.",
    ["canal vertébral|canal rachidien", "postérieure", "disque", "large|festonné|étroit", "sacrum|tectoria"], { rc: "Dans le canal, face postérieure des corps et des disques ; large au niveau des disques." }),
  p("Ligament longitudinal postérieur : rôle", "Ligament longitudinal postérieur : rôle ?", 4, "Il limite la flexion du rachis et s'oppose à la saillie du disque vers l'arrière, surtout sur la ligne médiane.", ["flexion", "disque|hernie"], { rc: "Il limite la flexion et retient le disque en arrière." })] },

{ id: "t6", ch: "rachis", sc: "Disque intervertébral et cinésiologie.", en: "Décrire le disque intervertébral et sa cinésiologie.", g: "art", li: 2, x: 1, qs: [
  p("Structure", "Disque intervertébral : constitution ?", 7, "Fibro-cartilage entre deux corps vertébraux, de C2-C3 à L5-S1 : 23 disques, symphyses. Anneau fibreux : lamelles concentriques, dont les fibres obliques se croisent d'une lamelle à l'autre. Noyau pulpeux : gélatineux, très riche en eau, presque incompressible. Plaques cartilagineuses contre les plateaux vertébraux. Presque avasculaire chez l'adulte : nutrition par diffusion.",
    ["anneau fibreux|annulus|anneau", "noyau|nucleus", "lamelle|concentrique|croisé|crois", "eau", "avasculaire|diffusion|plateaux|plaques"], { rc: "Anneau fibreux en lamelles croisées, noyau riche en eau, plaques cartilagineuses." }),
  p("Rôle", "Disque intervertébral : rôle ?", 5, "Union des corps vertébraux et mobilité. Amortissement : le noyau reçoit la charge et la transmet à l'anneau, mis en tension dans toutes les directions. L'épaisseur varie : la plus grande à l'étage lombaire, la plus faible à l'étage thoracique supérieur.",
    ["amorti|charge|pression", "union|unit|mobilité", "répartit|transmet|tension"], { rc: "Unir, laisser bouger, amortir et répartir les pressions." }),
  p("Flexion, extension et inclinaison", "Disque : flexion, extension, inclinaison ?", 5, "Flexion : disque pincé en avant, noyau repoussé en arrière, fibres postérieures tendues. Extension : disque pincé en arrière, noyau repoussé en avant, fibres antérieures tendues. Inclinaison : disque pincé du côté de l'inclinaison, noyau repoussé du côté opposé.",
    ["avant", "arrière", "noyau", "côté opposé|convexité|opposé"], { rc: "Le noyau fuit du côté opposé au pincement ; les fibres de ce côté se tendent." }),
  p("Rotation et compression", "Disque : rotation, compression ?", 3, "Rotation : les fibres obliques d'un sens se tendent, les autres se relâchent, le noyau est comprimé. Compression : le noyau s'aplatit, l'anneau se tend ; en charge prolongée, le disque perd de l'eau.",
    ["rotation", "tendent|tension", "compression|aplatit|eau"], { rc: "Rotation : une fibre sur deux se tend. Compression : noyau aplati, anneau tendu." })] },

{ id: "t7", ch: "rachis", sc: "Rotation et inclinaison indissociables du rachis cervical.", en: "Expliquer le mouvement de rotation et d'inclinaison indissociable du rachis cervical.", g: "meca", li: 2, x: 1, qs: [
  p("Orientation des surfaces", "Rachis cervical inférieur : orientation des facettes ?", 6, "De C2-C3 à C7-T1, les facettes articulaires sont obliques en bas et en arrière, à environ 45°. Les supérieures regardent en haut et en arrière, les inférieures en bas et en avant. De chaque côté, un seul glissement est possible : en haut et en avant, ou en bas et en arrière.",
    ["oblique", "45|haut", "arrière", "glissement|glisse"], { rc: "Facettes obliques à 45°, en bas et en arrière : un seul glissement possible." }),
  p("Mécanisme", "Rachis cervical inférieur : pourquoi la rotation et l'inclinaison vont-elles ensemble ?", 9, "Rotation à droite : la facette gauche de la vertèbre du dessus glisse en avant et monte ; la facette droite glisse en arrière et descend. La vertèbre tourne donc à droite et, en même temps, s'incline à droite. L'inclinaison à droite entraîne, de la même façon, une rotation à droite. Rotation et inclinaison sont du même côté : homolatérales et indissociables.",
    ["avant|monte", "arrière|descend", "incline|inclinaison", "même côté|homolatéral"], { rc: "Un côté monte et avance, l'autre descend et recule : rotation et inclinaison du même côté." }),
  p("Compensation cervicale supérieure", "Rachis cervical supérieur : rôle dans la rotation pure de la tête ?", 5, "Le rachis cervical supérieur (C0-C1-C2) corrige le mouvement parasite par une inclinaison du côté opposé : la rotation ou l'inclinaison de la tête devient pure.",
    ["supérieur|C1|C2", "opposé|controlatéral|compens"], { rc: "C0-C1-C2 compensent par une inclinaison opposée." })] },

{ id: "t8", ch: "rachis", sc: "Rotation du rachis cervical supérieur.", en: "Décrire le mécanisme de rotation (à droite) du rachis cervical supérieur.", g: "meca", li: 2, x: 1, qs: [
  p("Articulations et amplitude", "Rotation cervicale supérieure : articulations, amplitude ?", 5, "Surtout entre l'atlas et l'axis : articulation atlanto-axoïdienne médiane (trochoïde) et articulations atlanto-axoïdiennes latérales (arthrodies). Environ 35 à 40° de chaque côté : près de la moitié de la rotation du rachis cervical. Entre l'occiput et l'atlas : quelques degrés seulement.",
    ["C1|atlas", "C2|axis", "trochoïde", "35|40|moitié"], { rc: "Surtout C1-C2 (trochoïde et arthrodies) : 35 à 40° de chaque côté." }),
  p("Mécanisme entre C1 et C2", "Rotation à droite entre C1 et C2 : mécanisme ?", 9, "La dent de l'axis sert de pivot. L'anneau formé par l'arc antérieur de l'atlas et le ligament transverse tourne autour d'elle. Rotation à droite : la masse latérale gauche de l'atlas avance sur l'axis, la droite recule. Les surfaces étant convexes, l'atlas descend un peu en fin de rotation.",
    ["dent|odontoïde", "pivot|autour", "ligament transverse|arc antérieur|anneau", "gauche", "avance", "recule"], { rc: "L'anneau de l'atlas tourne autour de la dent ; masse latérale gauche en avant, droite en arrière." }),
  p("Participation de l'occiput", "Rotation à droite : que fait l'occiput sur l'atlas ?", 3, "Le condyle gauche avance un peu, le droit recule. La tension du ligament alaire gauche ajoute une légère inclinaison à gauche, du côté opposé à la rotation.",
    ["condyle|occiput|occipital", "alaire|inclinaison"], { rc: "Quelques degrés, avec une légère inclinaison du côté opposé." }),
  p("Limites", "Rotation cervicale supérieure : limites ?", 3, "Tension des ligaments alaires (occipito-odontoïdiens latéraux) et des capsules articulaires.", ["alaire|occipito odontoïdien", "capsule|ligament"], { rc: "Ligaments alaires et capsules." })] },

{ id: "t9", ch: "rachis", sc: "Ligaments occipito-odontoïdiens.", en: "Décrire les ligaments occipito-odontoïdiens.", g: "art", li: 1, x: 1, qs: [
  p("Ligament médian", "Ligament occipito-odontoïdien médian : insertions ?", 5, "Ligament de l'apex de la dent : du sommet de la dent de l'axis au bord antérieur du foramen magnum. Mince, peu résistant.",
    ["sommet|apex", "dent|odontoïde", "foramen magnum|trou occipital"], { rc: "Du sommet de la dent au bord antérieur du foramen magnum." }),
  p("Ligaments latéraux", "Ligaments alaires : insertions ?", 7, "Ligaments alaires, droit et gauche : cordons courts, épais et résistants, tendus de la partie latérale du sommet de la dent à la face médiale des condyles de l'occipital.",
    ["alaire|latéraux", "dent|odontoïde", "condyle", "résistant|épais"], { rc: "De la partie latérale de la dent à la face médiale des condyles occipitaux." }),
  p("Rôle", "Ligaments occipito-odontoïdiens : rôle ?", 4, "Les ligaments alaires limitent la rotation de la tête et son inclinaison. Le ligament de l'apex n'a qu'un rôle accessoire.", ["rotation", "inclinaison|limite"], { rc: "Les alaires limitent la rotation et l'inclinaison." }),
  p("Rapports", "Ligaments occipito-odontoïdiens : rapports ?", 4, "En arrière, successivement : ligament cruciforme (dont le ligament transverse), membrane tectoria, dure-mère. En avant : membrane atlanto-occipitale antérieure.",
    ["cruciforme|transverse", "tectoria|dure mère"], { rc: "En avant du ligament cruciforme et de la membrane tectoria." })] },

{ id: "t10", ch: "cou", sc: "Muscles sous-occipitaux.", en: "Décrire les muscles sous-occipitaux.", g: "liste", li: 2, x: 1, qs: [
  p("Grand droit postérieur de la tête", "Grand droit postérieur de la tête : insertions, action ?", 4, "Du processus épineux de l'axis à la ligne nuchale inférieure, partie latérale. Extension, inclinaison et rotation de la tête de son côté.", ["axis|C2", "ligne nuchale inférieure|ligne courbe inférieure|occipi", "extension", "rotation"], { rc: "De l'épineuse de C2 à la ligne nuchale inférieure." }),
  p("Petit droit postérieur de la tête", "Petit droit postérieur de la tête : insertions, action ?", 4, "Du tubercule postérieur de l'atlas à la ligne nuchale inférieure, partie médiale. Extension de la tête.", ["atlas|C1", "tubercule", "occipi|ligne nuchale", "extension"], { rc: "Du tubercule postérieur de C1 à la ligne nuchale inférieure." }),
  p("Oblique inférieur de la tête", "Oblique inférieur de la tête : insertions, action ?", 4, "Du processus épineux de l'axis au processus transverse de l'atlas. Rotation de la tête de son côté.", ["axis|C2", "transverse", "atlas|C1", "rotation"], { rc: "De l'épineuse de C2 à la transverse de C1." }),
  p("Oblique supérieur de la tête", "Oblique supérieur de la tête : insertions, action ?", 4, "Du processus transverse de l'atlas à l'occiput, entre les lignes nuchales, en dehors. Extension et inclinaison de la tête de son côté.", ["transverse", "atlas|C1", "occipi|lignes nuchales", "extension|inclinaison"], { rc: "De la transverse de C1 à l'occiput." }),
  p("Innervation et triangle sous-occipital", "Muscles sous-occipitaux : innervation, triangle ?", 4, "Nerf sous-occipital, rameau dorsal de C1. Le grand droit et les deux obliques limitent le triangle sous-occipital, où passent l'artère vertébrale et ce nerf.", ["sous occipital|C1", "artère vertébrale|triangle"], { rc: "Nerf sous-occipital (C1) ; triangle de l'artère vertébrale." })] },

{ id: "t11", ch: "cou", sc: "Insertions musculaires de l'occiput (C0).", en: "Citer et situer les insertions musculaires de l'occiput.", g: "liste", li: 2, x: 1, qs: [
  p("Ligne nuchale supérieure", "Occiput : insertions sur la ligne nuchale supérieure ?", 7, "De dedans en dehors : trapèze (tiers médial), sterno-cléido-occipito-mastoïdien (partie latérale), splénius de la tête, au-dessous de lui. Ligament nuchal : protubérance et crête occipitales externes. Au-dessus : ventre occipital de l'occipito-frontal.",
    ["trapèze", "sterno cléido|scom", "splénius", "nuchal|occipito frontal"], { rc: "Trapèze en dedans, SCOM et splénius de la tête en dehors, ligament nuchal au milieu." }),
  p("Entre les deux lignes nuchales", "Occiput : insertions entre les lignes nuchales ?", 5, "Semi-épineux de la tête, en dedans. Oblique supérieur de la tête, en dehors.", ["semi épineux|grand complexus", "oblique supérieur"], { rc: "Semi-épineux de la tête, oblique supérieur de la tête." }),
  p("Ligne nuchale inférieure", "Occiput : insertions sur la ligne nuchale inférieure ?", 4, "Petit droit postérieur de la tête, en dedans. Grand droit postérieur de la tête, en dehors.", ["petit droit", "grand droit"], { rc: "Petit droit et grand droit postérieurs de la tête." }),
  p("En avant du foramen magnum", "Occiput : insertions en avant et sur les côtés ?", 4, "Partie basilaire : long de la tête et droit antérieur de la tête ; tubercule pharyngien : constricteur supérieur du pharynx. Processus jugulaire : droit latéral de la tête.", ["long de la tête", "droit antérieur", "droit latéral|pharynx"], { rc: "Long de la tête, droit antérieur et droit latéral de la tête, pharynx." })] },

muscle("t12", "set", { o: { li: 2, x: 1 } }),
muscle("t13", "lco", { o: { li: 1, x: 1 } }),

{ id: "t14", ch: "cou", sc: "Aponévrose cervicale moyenne.", en: "Décrire l'aponévrose cervicale moyenne.", g: "region", li: 1, x: 1, qs: [
  p("Situation et insertions", "Aponévrose cervicale moyenne : étendue et insertions ?", 8, "Lame prétrachéale du fascia cervical, entre la lame superficielle et la lame prévertébrale. En travers : d'un muscle omo-hyoïdien à l'autre. En haut : os hyoïde. En bas : face postérieure du manubrium sternal et de la clavicule, avec un prolongement vers le péricarde.",
    ["omo hyoïdien", "hyoïde", "sternum|manubrium", "clavicule"], { rc: "De l'os hyoïde au sternum et à la clavicule, d'un omo-hyoïdien à l'autre." }),
  p("Constitution", "Aponévrose cervicale moyenne : feuillets ?", 7, "Deux feuillets qui engainent les muscles infra-hyoïdiens. Superficiel : omo-hyoïdien et sterno-hyoïdien. Profond : sterno-thyroïdien et thyro-hyoïdien.",
    ["feuillet|engain|gaine", "sterno hyoïdien|infra hyoïdien|sous hyoïdien", "sterno thyroïdien|thyro hyoïdien"], { rc: "Deux feuillets autour des muscles infra-hyoïdiens." }),
  p("Rapports et rôle", "Aponévrose cervicale moyenne : rapports et rôle ?", 5, "En avant de la trachée et de la glande thyroïde. Elle adhère aux grosses veines de la base du cou : tendue par les muscles omo-hyoïdiens, elle les maintient ouvertes et aide le retour veineux.",
    ["veine|veineux", "trachée|thyroïde"], { rc: "En avant de la trachée ; elle maintient ouvertes les veines de la base du cou." })] },

{ id: "t15", ch: "cou", sc: "Défilé des scalènes.", en: "Décrire le défilé des scalènes.", g: "region", li: 1, x: 1, qs: [
  p("Limites", "Défilé des scalènes : limites ?", 8, "Espace triangulaire à base inférieure. En avant : scalène antérieur. En arrière : scalène moyen. En bas : face supérieure de la première côte, entre le tubercule de Lisfranc et l'insertion du scalène moyen.",
    ["scalène antérieur", "scalène moyen", "première côte|1re côte|K1|1ère côte"], { rc: "Scalène antérieur en avant, scalène moyen en arrière, K1 en bas." }),
  p("Contenu", "Défilé des scalènes : contenu ?", 6, "Artère subclavière, en bas, dans son sillon sur la première côte. Racines et troncs du plexus brachial (C5 à T1), au-dessus et en arrière de l'artère.",
    ["artère subclavière|artère sous clavière", "plexus brachial"], { rc: "Artère subclavière et plexus brachial." }),
  p("Rapports et compression", "Défilé des scalènes : rapports, compression ?", 6, "Hors du défilé : veine subclavière, en avant du scalène antérieur ; nerf phrénique, sur la face antérieure de ce muscle. En dedans et en bas : dôme pleural. Compression possible du plexus et de l'artère : syndrome du défilé thoraco-brachial.",
    ["veine subclavière|veine sous clavière", "phrénique", "compression|syndrome|pleural|dôme"], { rc: "Veine subclavière et nerf phrénique en avant du scalène antérieur." })] },

{ id: "t16", ch: "thorax", sc: "Piliers du diaphragme.", en: "Décrire les piliers du diaphragme.", g: "region", li: 2, x: 1, qs: [
  p("Pilier droit", "Diaphragme : pilier droit ?", 6, "Le plus long et le plus épais : face antérieure des corps de L1 à L3 et disques voisins.", ["L1|L2", "L3", "corps", "long|épais"], { rc: "Corps de L1 à L3, le plus long." }),
  p("Pilier gauche", "Diaphragme : pilier gauche ?", 5, "Plus court : face antérieure des corps de L1 et L2 et disque voisin.", ["L1", "L2", "court|corps"], { rc: "Corps de L1 et L2." }),
  p("Union des piliers", "Diaphragme : que forment les piliers en se rejoignant ?", 5, "Leurs fibres tendineuses se rejoignent en avant de l'aorte : ligament arqué médian, limite antérieure du hiatus aortique (T12). Plus haut, des fibres du pilier droit entourent l'œsophage : hiatus œsophagien (T10).",
    ["ligament arqué médian|arqué médian", "aorte|aortique", "œsophag|oesophag"], { rc: "Ligament arqué médian devant l'aorte ; fibres du pilier droit autour de l'œsophage." }),
  p("Piliers accessoires et arcades", "Diaphragme : piliers accessoires et arcades ?", 4, "En dehors des piliers principaux : faisceaux accessoires. Ligament arqué médial, au-dessus du psoas ; ligament arqué latéral, au-dessus du carré des lombes, jusqu'à la 12e côte. Entre les faisceaux passent les nerfs splanchniques et le tronc sympathique.",
    ["arqué médial|arcade du psoas|psoas", "arqué latéral|carré des lombes", "splanchnique|sympathique"], { rc: "Arcades du psoas et du carré des lombes ; passage des nerfs splanchniques." })] },

{ id: "t17", ch: "thorax", sc: "Orifices du diaphragme : limites et contenu.", en: "Décrire les orifices du diaphragme, leurs limites et leur contenu.", g: "region", li: 2, x: 1, qs: [
  p("Foramen de la veine cave", "Foramen de la veine cave : niveau, limites, contenu ?", 6, "T8. Dans le centre phrénique, à droite de la ligne médiane ; contour fibreux, inextensible. Contenu : veine cave inférieure et rameaux du nerf phrénique droit.",
    ["T8", "centre phrénique|centre tendineux", "veine cave", "phrénique"], { rc: "T8, dans le centre phrénique : veine cave inférieure, nerf phrénique droit." }),
  p("Hiatus œsophagien", "Hiatus œsophagien : niveau, limites, contenu ?", 6, "T10. Contour musculaire, formé par les fibres du pilier droit, un peu à gauche de la ligne médiane. Contenu : œsophage et nerfs vagues.",
    ["T10", "pilier droit|musculaire", "œsophage|oesophage", "vague"], { rc: "T10, dans les fibres du pilier droit : œsophage et nerfs vagues." }),
  p("Hiatus aortique", "Hiatus aortique : niveau, limites, contenu ?", 5, "T12. En avant : ligament arqué médian ; sur les côtés : piliers ; en arrière : corps de T12. Contour fibreux et osseux. Contenu : aorte et conduit thoracique.",
    ["T12", "arqué médian|pilier", "aorte", "conduit thoracique|canal thoracique"], { rc: "T12, en arrière du ligament arqué médian : aorte et conduit thoracique." }),
  p("Orifices accessoires", "Diaphragme : orifices accessoires ?", 3, "Fentes des piliers : nerfs splanchniques, veines azygos et hémi-azygos, tronc sympathique. Fente sterno-costale : vaisseaux épigastriques supérieurs.",
    ["splanchnique|azygos|sympathique", "sterno costal|épigastrique|thoracique interne"], { rc: "Fentes des piliers (splanchniques, azygos) et fente sterno-costale." })] },

{ id: "t18", ch: "thorax", sc: "Fascia endothoracique.", en: "Décrire le fascia endothoracique.", g: "region", li: 2, x: 1, qs: [
  p("Définition et situation", "Fascia endothoracique : définition, situation ?", 7, "Lame de tissu conjonctif qui tapisse toute la face profonde de la cage thoracique, entre la paroi (côtes, muscles intercostaux intimes, transverse du thorax) et la plèvre pariétale.",
    ["conjonctif|fascia|lame", "paroi|côtes|intercosta", "plèvre pariétale|plèvre"], { rc: "Tissu conjonctif entre la paroi thoracique et la plèvre pariétale." }),
  p("Prolongements", "Fascia endothoracique : prolongements ?", 8, "En haut : il s'épaissit sur le dôme pleural en membrane suprapleurale, fixée au bord médial de la première côte et à C7. En bas : fascia phrénico-pleural, sur le diaphragme. En arrière : fascia prévertébral, devant les corps vertébraux. En avant : face postérieure du sternum.",
    ["suprapleurale|sibson|dôme pleural|dôme", "première côte|K1|1re côte|1ère côte", "diaphragme|phrénico pleural", "vertébral|sternum"], { rc: "Membrane suprapleurale en haut, fascia phrénico-pleural en bas." }),
  p("Rôle", "Fascia endothoracique : rôle ?", 5, "Il unit la plèvre à la paroi : les mouvements du thorax se transmettent au poumon. Plan de clivage pour le chirurgien. Il renforce le sommet du thorax et suspend le dôme pleural.",
    ["plèvre|poumon", "transmet|mouvement|respirat", "clivage|renforce|suspend"], { rc: "Il solidarise plèvre et paroi, et suspend le dôme pleural." })] },

{ id: "t19", ch: "thorax", sc: "Origines et fonctions des muscles inspirateurs accessoires.", en: "Donner les origines et les fonctions des muscles inspirateurs accessoires.", g: "liste", li: 1, x: 1, qs: [
  p("Sterno-cléido-occipito-mastoïdien", "SCOM inspirateur : origine, fonction ?", 4, "Origine : manubrium sternal et tiers médial de la clavicule. Tête et cou fixés, il élève le sternum et la clavicule.", ["sternum|manubrium", "clavicule", "élève|élévation"], { rc: "Sternum et clavicule ; il les élève si la tête est fixe." }),
  p("Scalènes", "Scalènes inspirateurs : origines, fonction ?", 5, "Origine : processus transverses des vertèbres cervicales (C3 à C6 pour l'antérieur, C2 à C7 pour le moyen, C4 à C6 pour le postérieur). Cou fixé, ils élèvent les deux premières côtes.", ["transverse", "cervical|C3|C4", "première|K1|deux premières|élèvent"], { rc: "Processus transverses cervicaux ; ils élèvent K1 et K2." }),
  p("Pectoraux", "Pectoraux inspirateurs : origines, fonction ?", 5, "Petit pectoral : 3e à 5e côtes. Grand pectoral : clavicule, sternum, cartilages costaux. Ceinture scapulaire et bras fixés, ils élèvent les côtes et le sternum.", ["petit pectoral", "grand pectoral", "côtes", "élèvent|élévation"], { rc: "Côtes et sternum ; ils les élèvent si l'épaule est fixe." }),
  p("Dentelés et subclavier", "Dentelés inspirateurs : origines, fonction ?", 6, "Dentelé antérieur : neuf ou dix premières côtes ; scapula fixée, il élève les côtes. Dentelé postérieur supérieur : processus épineux de C7 à T3 ; il élève les 2e à 5e côtes. Subclavier : première côte.", ["dentelé antérieur", "dentelé postérieur", "côtes", "élève"], { rc: "Dentelé antérieur et dentelé postérieur supérieur : élévation des côtes." })] },

{ id: "t20", ch: "rachis", sc: "Flexion du rachis thoracique.", en: "Décrire le mécanisme de flexion du rachis thoracique.", g: "meca", li: 1, x: 1, qs: [
  p("Définition", "Flexion du rachis thoracique : définition, plan, axe ?", 3, "Mouvement dans le plan sagittal, autour d'un axe transversal ; il augmente la cyphose thoracique.", ["sagittal", "transversal|transverse", "cyphose|avant"], { rc: "Plan sagittal ; la cyphose augmente." }),
  p("Entre les vertèbres", "Flexion thoracique : corps, disques, facettes ?", 8, "Le corps du dessus bascule en avant : l'espace intervertébral se pince en avant et s'ouvre en arrière, le noyau recule. Les facettes inférieures de la vertèbre du dessus glissent vers le haut sur les facettes supérieures de celle du dessous. Les processus épineux s'écartent.",
    ["pince|avant", "noyau", "arrière", "facette|articulaire", "haut", "épineux"], { rc: "Disque pincé en avant, noyau en arrière, facettes vers le haut, épineuses écartées." }),
  p("Cage thoracique et muscles", "Flexion thoracique : cage thoracique, muscles ?", 4, "Les côtes s'abaissent et se rapprochent en avant ; le sternum s'abaisse. Muscles : droit de l'abdomen, obliques externe et interne, avec l'aide de la pesanteur.", ["côtes|sternum", "droit de l'abdomen|grand droit|oblique|abdomin"], { rc: "Côtes abaissées ; droit de l'abdomen et obliques." }),
  p("Limites", "Flexion thoracique : limites ?", 5, "Tension des éléments postérieurs : ligaments supra-épineux, interépineux et jaunes, capsules, ligament longitudinal postérieur, muscles spinaux. Résistance de la cage thoracique.", ["jaune", "épineux", "longitudinal postérieur|capsule", "muscle|cage"], { rc: "Ligaments postérieurs, capsules, muscles spinaux, cage thoracique." })] },

{ id: "t21", ch: "rachis", sc: "Extension du rachis thoracique.", en: "Décrire le mécanisme d'extension du rachis thoracique.", g: "meca", li: 1, x: 1, qs: [
  p("Définition", "Extension du rachis thoracique : définition, plan, axe ?", 3, "Mouvement dans le plan sagittal, autour d'un axe transversal ; il diminue la cyphose thoracique. Amplitude plus faible que celle de la flexion.", ["sagittal", "transversal|transverse", "cyphose|arrière"], { rc: "Plan sagittal ; la cyphose diminue." }),
  p("Entre les vertèbres", "Extension thoracique : corps, disques, facettes ?", 8, "Le corps du dessus bascule en arrière : l'espace intervertébral se pince en arrière et s'ouvre en avant, le noyau avance. Les facettes inférieures de la vertèbre du dessus glissent vers le bas et butent. Les processus épineux se rapprochent jusqu'au contact.",
    ["pince|arrière", "noyau", "avant", "facette|articulaire", "bas", "épineux"], { rc: "Disque pincé en arrière, noyau en avant, facettes vers le bas, épineuses au contact." }),
  p("Cage thoracique et muscles", "Extension thoracique : cage thoracique, muscles ?", 4, "Les côtes et le sternum s'élèvent, les espaces intercostaux s'ouvrent en avant. Muscles : érecteurs du rachis et transversaires-épineux des deux côtés.", ["côtes|sternum", "érecteur|transversaire épineux|spinaux|épineux"], { rc: "Côtes élevées ; érecteurs du rachis et transversaires-épineux." }),
  p("Limites", "Extension thoracique : limites ?", 5, "Contact des processus articulaires et des processus épineux, longs et imbriqués. Tension du ligament longitudinal antérieur et des fibres antérieures du disque. Résistance de la cage thoracique et des muscles abdominaux.", ["articulaire", "épineux", "longitudinal antérieur", "cage|abdomin"], { rc: "Contacts osseux postérieurs, ligament longitudinal antérieur, cage thoracique." })] },

muscle("t22", "scom", { o: { li: 1, x: 1 } }),

{ id: "t23", ch: "rachis", sc: "Ligament nuchal.", en: "Décrire le ligament nuchal.", g: "art", li: 1, x: 1, qs: [
  p("Forme et insertions", "Ligament nuchal : forme et insertions ?", 9, "Lame fibro-élastique, triangulaire, dans le plan sagittal médian. En haut : protubérance et crête occipitales externes. En bas : processus épineux de C7. En avant : tubercule postérieur de l'atlas et processus épineux des vertèbres cervicales. Bord postérieur libre, sous la peau.",
    ["protubérance|occipi", "C7", "processus épineux|épineux", "sagittal|médian", "atlas|C1|C2"], { rc: "De la protubérance occipitale externe à C7, fixé en avant sur les épineuses cervicales." }),
  p("Rapports", "Ligament nuchal : rapports ?", 6, "Cloison entre les muscles droits et gauches de la nuque. Il donne insertion au trapèze, au splénius de la tête, au petit rhomboïde et au dentelé postérieur supérieur. En bas, il se continue par le ligament supra-épineux.",
    ["cloison|sépare", "trapèze", "splénius|rhomboïde", "supra épineux|surépineux"], { rc: "Cloison médiane de la nuque ; insertion du trapèze et du splénius." }),
  p("Rôle", "Ligament nuchal : rôle ?", 5, "Il limite la flexion du rachis cervical et aide les muscles extenseurs à soutenir la tête.", ["flexion", "extenseur|soutien|soutenir|tête"], { rc: "Limite la flexion, soutient la tête." })] },

{ id: "t24", ch: "rachis", sc: "Ligaments cervicaux vertébraux.", en: "Citer et décrire les ligaments cervicaux vertébraux (4).", g: "art", li: 1, x: 1, qs: [
  p("Ligament longitudinal antérieur", "Ligament longitudinal antérieur au cou ?", 5, "Face antérieure des corps vertébraux et des disques, de l'occipital au sacrum. Il limite l'extension.", ["antérieure", "corps|disque", "extension"], { rc: "Face antérieure des corps et des disques ; limite l'extension.", e: "La liste attendue des quatre ligaments n'est pas connue : à vérifier dans le cours." }),
  p("Ligament longitudinal postérieur", "Ligament longitudinal postérieur au cou ?", 5, "Face postérieure des corps et des disques, dans le canal vertébral. Prolongé au-dessus de l'axis par la membrane tectoria. Il limite la flexion.", ["postérieure", "canal|corps|disque", "flexion"], { rc: "Face postérieure des corps et des disques ; limite la flexion." }),
  p("Ligaments jaunes", "Ligaments jaunes au cou ?", 5, "Entre les lames de deux vertèbres voisines, de chaque côté. Élastiques, ils freinent la flexion et aident au redressement.", ["lames", "élasti", "flexion|redress"], { rc: "D'une lame à l'autre ; élastiques." }),
  p("Ligament nuchal et ligaments interépineux", "Ligament nuchal et interépineux ?", 5, "Ligaments interépineux, entre deux processus épineux ; ils se confondent en arrière avec le ligament nuchal, tendu de la protubérance occipitale externe à C7. Ils limitent la flexion.", ["interépineux|épineux", "nuchal", "C7|occipi"], { rc: "Entre les épineuses, puis de l'occiput à C7." })] },

{ id: "t25", ch: "cou", sc: "Artère carotide interne.", en: "Décrire l'artère carotide interne.", g: "nerf", li: 2, x: 1, qs: [
  p("Origine", "Artère carotide interne : origine ?", 4, "Branche de division de la carotide commune, au bord supérieur du cartilage thyroïde, en regard de C4. Dilatation d'origine : sinus carotidien.", ["carotide commune|carotide primitive", "cartilage thyroïde|thyroïde", "C4|sinus"], { rc: "Division de la carotide commune, en regard de C4." }),
  p("Trajet au cou", "Artère carotide interne : trajet au cou ?", 5, "Elle monte presque verticalement devant les processus transverses des trois premières vertèbres cervicales, dans la gaine carotidienne, avec la veine jugulaire interne, en dehors, et le nerf vague, en arrière. Aucune branche collatérale au cou.", ["jugulaire", "vague|X", "aucune|sans", "transverse|gaine"], { rc: "Dans la gaine carotidienne, avec la veine jugulaire interne et le nerf vague ; aucune branche." }),
  p("Trajet dans le crâne", "Artère carotide interne : trajet dans le crâne ?", 5, "Elle entre dans le canal carotidien de l'os temporal, au-dessus du foramen déchiré, puis traverse le sinus caverneux en décrivant le siphon carotidien, contre le nerf abducens (VI). Elle perfore la dure-mère en dedans du processus clinoïde antérieur.", ["canal carotidien|temporal|rocher", "sinus caverneux|siphon", "dure mère|clinoïde"], { rc: "Canal carotidien, sinus caverneux (siphon), puis dure-mère." }),
  p("Branches", "Artère carotide interne : branches ?", 6, "Collatérale principale : artère ophtalmique. Terminales : cérébrale antérieure, cérébrale moyenne, communicante postérieure, choroïdienne antérieure. Territoire : œil et partie antérieure de l'encéphale.", ["ophtalmique", "cérébrale antérieure", "cérébrale moyenne|sylvienne", "communicante postérieure|choroïdienne"], { rc: "Ophtalmique ; cérébrales antérieure et moyenne, communicante postérieure, choroïdienne antérieure." })] },

{ id: "t26", ch: "rachis", sc: "Masse commune.", en: "Décrire la masse commune des muscles spinaux.", g: "muscle", li: 1, x: 1, qs: [
  p("Définition", "Masse commune : définition ?", 4, "Masse tendineuse et charnue de la région lombo-sacrée, origine commune des muscles érecteurs du rachis : ilio-costal, longissimus et épineux.", ["érecteur|spinaux", "ilio costal", "longissimus|long dorsal", "origine commune|commune"], { rc: "Origine commune des trois érecteurs du rachis." }),
  p("Origines", "Masse commune : origines ?", 7, "Face postérieure du sacrum (crête sacrale), processus épineux des vertèbres lombaires et des deux dernières thoraciques, partie postérieure de la crête iliaque, ligaments sacro-iliaques postérieurs.", ["sacrum|sacral", "crête iliaque|iliaque", "épineux|lombaire"], { rc: "Sacrum, épineuses lombaires, crête iliaque." }),
  p("Division et terminaisons", "Masse commune : division et terminaisons ?", 5, "Elle se divise vers la 12e côte, de dehors en dedans : ilio-costal (angles des côtes), longissimus (processus transverses et côtes), épineux (processus épineux).", ["ilio costal", "côtes", "longissimus|long dorsal", "transverse", "épineux"], { rc: "De dehors en dedans : ilio-costal, longissimus, épineux." }),
  p("Innervation et action", "Masse commune : innervation et action ?", 4, "Rameaux dorsaux des nerfs spinaux. Des deux côtés : extension du rachis. D'un seul côté : inclinaison du même côté.", ["rameaux dorsaux|rameaux postérieurs|branches postérieures", "extension", "inclinaison"], { rc: "Rameaux dorsaux ; extension, inclinaison homolatérale." })] },

muscle("t27", "trap", { o: { li: 1, x: 1 } }),
muscle("t28", "sca", { o: { x: 1 } }),
muscle("t29", "mul", { o: { x: 1 } }),

{ id: "t30", ch: "rachis", sc: "Vertèbre thoracique type.", en: "Décrire une vertèbre thoracique type.", g: "os", li: 0, x: 1, qs: [
  p("Corps", "Vertèbre thoracique type : corps ?", 6, "Aussi large qu'épais. Sur les côtés, près des pédicules : deux demi-facettes costales. La supérieure, la plus grande, répond à la côte de même numéro ; l'inférieure à la côte suivante.", ["facette", "supérieure", "même numéro|même côte|côte", "inférieure"], { rc: "Demi-facettes costales : supérieure pour la côte de même numéro, inférieure pour la suivante." }),
  p("Arc postérieur et processus transverses", "Vertèbre thoracique type : processus transverses, canal ?", 5, "Processus transverses obliques en arrière et en dehors, avec une facette à la face antérieure de leur sommet, pour le tubercule costal. Canal vertébral petit et presque rond.", ["transverse", "facette", "tubercule", "rond|circulaire"], { rc: "Transverses à facette costale ; canal petit et rond." }),
  p("Processus articulaires", "Vertèbre thoracique type : orientation des facettes ?", 5, "Supérieurs : facette regardant en arrière, un peu en haut et en dehors. Inférieurs : facette regardant en avant, un peu en bas et en dedans. Presque frontales, elles permettent la rotation et l'inclinaison.", ["arrière", "dehors", "avant", "frontal|rotation"], { rc: "Presque frontales : les supérieures en arrière et en dehors." }),
  p("Processus épineux", "Vertèbre thoracique type : processus épineux ?", 4, "Long, très oblique en bas et en arrière : son sommet se projette plus bas que le corps de sa vertèbre.", ["long", "oblique|bas"], { rc: "Long et très oblique en bas." })] },

{ id: "t31", ch: "thorax", sc: "Mouvements des côtes à l'inspiration.", en: "Décrire les mouvements des côtes à l'inspiration.", g: "meca", li: 0, x: 1, qs: [
  p("Axe des côtes", "Mouvement des côtes : axe ?", 6, "Axe passant par les articulations costo-corporéale et costo-transversaire, donc par le col de la côte. Proche du plan frontal pour les côtes supérieures, proche du plan sagittal pour les inférieures.", ["costo corporéale|costo vertébrale|tête", "costo transversaire|tubercule", "frontal|sagittal"], { rc: "Axe du col de la côte : presque frontal en haut, presque sagittal en bas." }),
  p("Côtes supérieures", "Inspiration : côtes supérieures ?", 5, "L'extrémité antérieure s'élève et avance avec le sternum : le diamètre antéro-postérieur augmente (mouvement en pompe à bras).", ["antéro postérieur", "sternum|avant", "élève|monte"], { rc: "Diamètre antéro-postérieur : pompe à bras." }),
  p("Côtes inférieures", "Inspiration : côtes inférieures ?", 5, "La partie moyenne de la côte s'élève et s'écarte : le diamètre transversal augmente (mouvement en anse de seau).", ["transversal", "écarte|dehors|anse"], { rc: "Diamètre transversal : anse de seau." }),
  p("Diaphragme", "Inspiration : rôle du diaphragme ?", 4, "Il s'abaisse et augmente le diamètre vertical ; appuyé sur les viscères, il soulève ensuite les côtes inférieures.", ["vertical", "abaisse|côtes"], { rc: "Diamètre vertical, puis élévation des côtes inférieures." })] },

/* ================================================================ épaule (hors des cours fournis) */
{ id: "e1", ch: "epaule", sc: "Surfaces articulaires de la gléno-humérale.", en: "Décrire les surfaces articulaires de l'articulation gléno-humérale.", g: "art", li: 2, x: 1, qs: [
  p("Tête humérale", "Tête humérale : forme et orientation ?", 8, "Un tiers de sphère, encroûté de cartilage. Elle regarde en dedans, en haut et en arrière. Son axe forme avec la diaphyse un angle d'inclinaison d'environ 130° et une rétroversion d'environ 30°. Limitée par le col anatomique.",
    ["tiers de sphère|sphère", "dedans|médial", "haut", "arrière", "130|135|30"], { rc: "Tiers de sphère, en dedans, en haut et en arrière." }),
  p("Cavité glénoïdale", "Cavité glénoïdale : forme et orientation ?", 6, "Angle latéral de la scapula. Ovale à grosse extrémité inférieure, peu profonde, beaucoup plus petite que la tête. Elle regarde en dehors, en avant et un peu en haut.",
    ["scapula|omoplate", "ovale|ovalaire", "peu profonde|peu concave|plus petite", "dehors|latéral", "avant"], { rc: "Ovale, peu profonde, en dehors et en avant." }),
  p("Labrum glénoïdal", "Labrum glénoïdal : description ?", 4, "Anneau de fibro-cartilage, triangulaire à la coupe, fixé au pourtour de la cavité glénoïdale. Il augmente sa surface et sa profondeur.", ["fibro cartilag|bourrelet", "augmente|profondeur|surface"], { rc: "Fibro-cartilage qui agrandit la cavité glénoïdale." }),
  p("Type articulaire", "Gléno-humérale : type articulaire ?", 2, "Énarthrose (sphéroïde), à trois degrés de liberté.", ["énarthrose|sphéroïde"], { rc: "Énarthrose." })] },

{ id: "e2", ch: "epaule", sc: "Ligament coraco-huméral.", en: "Décrire le ligament coraco-huméral.", g: "art", li: 2, x: 1, qs: [
  p("Origine", "Ligament coraco-huméral : origine ?", 5, "Bord latéral et base du processus coracoïde de la scapula, sous le ligament coraco-acromial.", ["coracoïde", "base|bord latéral|bord externe|latéral"], { rc: "Base et bord latéral du processus coracoïde." }),
  p("Trajet", "Ligament coraco-huméral : trajet ?", 3, "En dehors et en bas, au-dessus de la capsule qu'il renforce, entre le supra-épineux et le subscapulaire.", ["dehors|latéral", "capsule", "supra épineux|sus épineux|subscapulaire"], { rc: "En dehors, sur la partie supérieure de la capsule." }),
  p("Terminaison", "Ligament coraco-huméral : terminaison ?", 7, "Deux faisceaux. Postérieur : tubercule majeur. Antérieur : tubercule mineur. Entre les deux, à l'entrée du sillon intertuberculaire, passe le tendon du chef long du biceps.",
    ["deux faisceaux|faisceau", "tubercule majeur|trochiter", "tubercule mineur|trochin", "biceps"], { rc: "Tubercules majeur et mineur, de part et d'autre du tendon du long biceps." }),
  p("Rôle", "Ligament coraco-huméral : rôle ?", 5, "Il suspend la tête humérale, bras le long du corps, et s'oppose à sa descente. Il freine la rotation latérale. Le faisceau du tubercule mineur se tend en extension, celui du tubercule majeur en flexion.",
    ["suspend|descente|bas", "rotation latérale|rotation externe|extension|flexion"], { rc: "Il suspend la tête humérale et freine la rotation latérale." })] },

{ id: "e3", ch: "epaule", sc: "Ligaments coraco-claviculaires.", en: "Décrire les ligaments coraco-claviculaires.", g: "art", li: 1, x: 1, qs: [
  p("Ligament trapézoïde", "Ligament trapézoïde : situation et insertions ?", 7, "Latéral et antérieur, quadrilatère. De la face supérieure du processus coracoïde, partie horizontale, à la ligne trapézoïde, à la face inférieure de l'extrémité latérale de la clavicule. Oblique en haut et en dehors.",
    ["trapézoïde", "latéral|externe|antérieur", "coracoïde", "clavicule", "ligne trapézoïde|face inférieure"], { rc: "Latéral : du coracoïde à la ligne trapézoïde de la clavicule." }),
  p("Ligament conoïde", "Ligament conoïde : situation et insertions ?", 7, "Médial et postérieur, en éventail à sommet inférieur. De la base du processus coracoïde, au coude entre ses deux parties, au tubercule conoïde, au bord postérieur de la clavicule. Presque vertical.",
    ["conoïde", "médial|interne|postérieur", "coracoïde", "clavicule", "tubercule conoïde|bord postérieur"], { rc: "Médial : de la base du coracoïde au tubercule conoïde de la clavicule." }),
  p("Rôle", "Ligaments coraco-claviculaires : rôle ?", 6, "Ils suspendent la scapula à la clavicule et stabilisent l'articulation acromio-claviculaire dans le plan vertical. Ils limitent les mouvements de la scapula : le conoïde freine l'ouverture de l'angle entre clavicule et scapula, le trapézoïde sa fermeture.",
    ["stabilis|suspend|maintien", "acromio claviculaire", "scapula|omoplate|limite"], { rc: "Stabilité verticale de l'acromio-claviculaire ; ils suspendent la scapula." })] },

{ id: "e4", ch: "epaule", sc: "Origines et innervations des abducteurs de l'épaule.", en: "Donner les origines et les innervations des muscles abducteurs de l'épaule.", g: "liste", li: 2, x: 1, qs: [
  p("Deltoïde", "Deltoïde : origine et innervation ?", 8, "Origine : tiers latéral de la clavicule, acromion, épine de la scapula. Nerf axillaire (C5-C6). Le faisceau moyen, acromial, est l'abducteur.", ["clavicule", "acromion", "épine", "axillaire|circonflexe"], { rc: "Clavicule, acromion, épine de la scapula ; nerf axillaire." }),
  p("Supra-épineux", "Supra-épineux : origine et innervation ?", 7, "Origine : fosse supra-épineuse de la scapula. Nerf suprascapulaire (C5-C6).", ["fosse supra épineuse|fosse sus épineuse|supra épineuse", "suprascapulaire|sus scapulaire|supra scapulaire"], { rc: "Fosse supra-épineuse ; nerf suprascapulaire." }),
  p("Muscles de la sonnette de la scapula", "Abduction au-delà de 60-90° : quels muscles, quelle origine, quel nerf ?", 5, "Trapèze : occiput, ligament nuchal, processus épineux de C7 à T12 ; nerf accessoire (XI) et C3-C4. Dentelé antérieur : neuf ou dix premières côtes ; nerf thoracique long.", ["trapèze", "accessoire|XI|spinal", "dentelé antérieur|grand dentelé", "thoracique long|long thoracique"], { rc: "Trapèze (XI) et dentelé antérieur (nerf thoracique long)." })] },

{ id: "e5", ch: "epaule", sc: "Origines et innervations des adducteurs de l'épaule.", en: "Donner les origines et les innervations des muscles adducteurs de l'épaule.", g: "liste", li: 1, x: 1, qs: [
  p("Grand pectoral", "Grand pectoral : origine et innervation ?", 6, "Origine : moitié médiale de la clavicule, sternum et six premiers cartilages costaux, gaine du droit de l'abdomen. Nerfs pectoraux latéral et médial.", ["clavicule", "sternum", "cartilages|côtes|costaux", "pectora"], { rc: "Clavicule, sternum, cartilages costaux ; nerfs pectoraux." }),
  p("Grand dorsal", "Grand dorsal : origine et innervation ?", 6, "Origine : processus épineux de T7 à L5 et crête sacrale, par le fascia thoraco-lombaire ; crête iliaque ; trois ou quatre dernières côtes ; angle inférieur de la scapula. Nerf thoraco-dorsal.", ["épineux|T7", "crête iliaque|sacrum|sacrale", "côtes", "thoraco dorsal"], { rc: "Épineuses de T7 à L5, sacrum, crête iliaque, côtes ; nerf thoraco-dorsal." }),
  p("Grand rond", "Grand rond : origine et innervation ?", 5, "Origine : angle inférieur de la scapula, face postérieure. Nerf subscapulaire inférieur.", ["angle inférieur", "scapula|omoplate", "subscapulaire|sous scapulaire"], { rc: "Angle inférieur de la scapula ; nerf subscapulaire inférieur." }),
  p("Adducteurs accessoires", "Adduction de l'épaule : muscles accessoires ?", 3, "Coraco-brachial : processus coracoïde ; nerf musculo-cutané. Chef long du triceps : tubercule infraglénoïdal ; nerf radial.", ["coraco brachial|triceps", "musculo cutané|radial"], { rc: "Coraco-brachial, chef long du triceps." })] },

{ id: "e6", ch: "epaule", sc: "Ligaments actifs de la gléno-humérale.", en: "Donner les origines et les innervations des ligaments actifs de l'articulation gléno-humérale.", g: "liste", li: 1, x: 1, qs: [
  p("Supra-épineux", "Supra-épineux : origine, innervation ?", 4, "Fosse supra-épineuse de la scapula. Nerf suprascapulaire.", ["supra épineuse|sus épineuse", "suprascapulaire|sus scapulaire|supra scapulaire"], { rc: "Fosse supra-épineuse ; nerf suprascapulaire." }),
  p("Infra-épineux", "Infra-épineux : origine, innervation ?", 4, "Fosse infra-épineuse de la scapula. Nerf suprascapulaire.", ["infra épineuse|sous épineuse", "suprascapulaire|sus scapulaire|supra scapulaire"], { rc: "Fosse infra-épineuse ; nerf suprascapulaire." }),
  p("Petit rond", "Petit rond : origine, innervation ?", 4, "Bord latéral de la scapula, partie supérieure de la face postérieure. Nerf axillaire.", ["bord latéral|bord externe|bord axillaire", "axillaire|circonflexe"], { rc: "Bord latéral de la scapula ; nerf axillaire." }),
  p("Subscapulaire", "Subscapulaire : origine, innervation ?", 4, "Fosse subscapulaire, face antérieure de la scapula. Nerfs subscapulaires supérieur et inférieur.", ["fosse subscapulaire|fosse sous scapulaire|face antérieure", "nerfs subscapulaires|nerf subscapulaire|nerf sous scapulaire|nerfs sous scapulaires"], { rc: "Fosse subscapulaire ; nerfs subscapulaires." }),
  p("Chef long du biceps", "Chef long du biceps : origine, innervation, rôle à l'épaule ?", 4, "Tubercule supraglénoïdal et labrum glénoïdal. Nerf musculo-cutané. Son tendon passe au-dessus de la tête humérale et la plaque contre la cavité glénoïdale.", ["supraglénoïd|sus glénoïd|supra glénoïd", "musculo cutané"], { rc: "Tubercule supraglénoïdal ; nerf musculo-cutané." })] },

{ id: "e7", ch: "epaule", sc: "Mécanisme d'abduction de l'épaule.", en: "Décrire le mécanisme d'abduction de l'épaule.", g: "meca", li: 2, x: 1, qs: [
  p("Définition", "Abduction de l'épaule : définition, plan, axe, amplitude ?", 3, "Mouvement qui éloigne le bras du tronc, dans un plan frontal, autour d'un axe antéro-postérieur. Amplitude totale : 180°, bras vertical.", ["frontal", "éloigne", "antéro postérieur", "180"], { rc: "Plan frontal, axe antéro-postérieur, 180°." }),
  p("Premier temps", "Abduction de 0 à 60° : que se passe-t-il ?", 7, "De 0 à 60°, surtout dans l'articulation gléno-humérale. Moteurs : supra-épineux et deltoïde (couple). La tête humérale roule vers le haut et glisse vers le bas ; la coiffe des rotateurs la maintient centrée. Vers 90°, le tubercule majeur bute contre le bord supérieur de la cavité glénoïdale : la rotation latérale du bras le dégage.",
    ["gléno humérale|scapulo humérale", "deltoïde", "supra épineux|sus épineux", "bas|glisse|coiffe", "tubercule majeur|trochiter|rotation"], { rc: "Gléno-humérale : deltoïde et supra-épineux ; butée du tubercule majeur vers 90°." }),
  p("Deuxième temps", "Abduction de 60 à 120° : que se passe-t-il ?", 6, "De 60 à 120°, la scapula entre en jeu : sonnette latérale de 60°, qui oriente la cavité glénoïdale vers le haut. Articulations sterno-claviculaire et acromio-claviculaire : élévation et rotation axiale de la clavicule. Moteurs : trapèze et dentelé antérieur (couple).",
    ["scapula|omoplate|sonnette", "clavicul", "trapèze", "dentelé antérieur|grand dentelé"], { rc: "Sonnette latérale de la scapula : trapèze et dentelé antérieur." }),
  p("Troisième temps", "Abduction de 120 à 180° : que se passe-t-il ?", 4, "De 120 à 180°, participation du rachis : inclinaison du côté opposé si un seul bras s'élève, augmentation de la lordose lombaire si les deux s'élèvent. Moteurs : muscles spinaux du côté opposé.",
    ["rachis|colonne", "inclinaison|incline|lordose"], { rc: "Inclinaison du rachis du côté opposé, ou lordose si les deux bras s'élèvent." })] },

{ id: "e8", ch: "epaule", sc: "Espaces axillaires.", en: "Décrire les espaces axillaires : limites et contenu.", g: "region", li: 1, x: 1, qs: [
  p("Espace axillaire latéral", "Espace axillaire latéral (quadrangulaire) : limites, contenu ?", 8, "Quadrilatère huméro-tricipital. En haut : petit rond. En bas : grand rond. En dedans : chef long du triceps. En dehors : col chirurgical de l'humérus. Contenu : nerf axillaire, artère et veines circonflexes humérales postérieures.",
    ["petit rond", "grand rond", "triceps", "humérus", "nerf axillaire|nerf circonflexe", "circonflexe humérale|circonflexe postérieure|circonflexes humérales"], { rc: "Petit rond, grand rond, chef long du triceps, humérus : nerf axillaire et artère circonflexe postérieure." }),
  p("Espace axillaire médial", "Espace axillaire médial (triangulaire) : limites, contenu ?", 7, "Triangle omo-tricipital, à base latérale. En haut : petit rond. En bas : grand rond. En dehors : chef long du triceps. Contenu : artère et veines circonflexes de la scapula.",
    ["petit rond", "grand rond", "triceps", "circonflexe|scapulaire"], { rc: "Petit rond, grand rond, chef long du triceps : artère circonflexe de la scapula." }),
  p("Espace huméro-tricipital inférieur", "Espace sous le grand rond : limites, contenu ?", 5, "Fente huméro-tricipitale. En haut : grand rond. En dedans : chef long du triceps. En dehors : humérus et vaste latéral. Contenu : nerf radial et artère profonde du bras.",
    ["grand rond", "triceps", "nerf radial|radial", "artère profonde|profonde du bras|humérale profonde"], { rc: "Sous le grand rond : nerf radial et artère profonde du bras." })] },

{ id: "e9", ch: "epaule", sc: "Sommet de la fosse axillaire : limites et contenu.", en: "Décrire les limites et le contenu du sommet de la fosse axillaire.", g: "region", li: 1, x: 1, qs: [
  p("Limites", "Sommet de la fosse axillaire : limites ?", 8, "Orifice triangulaire, en haut et en dedans. En avant : clavicule et muscle subclavier. En dedans : bord latéral de la première côte. En arrière : bord supérieur de la scapula et processus coracoïde.",
    ["clavicule", "première côte|1re côte|K1|1ère côte", "scapula|omoplate|coracoïde"], { rc: "Clavicule en avant, première côte en dedans, bord supérieur de la scapula en arrière." }),
  p("Contenu", "Sommet de la fosse axillaire : contenu ?", 9, "Artère axillaire, qui prolonge l'artère subclavière. Veine axillaire, en avant et en dedans, qui devient veine subclavière. Plexus brachial, en arrière et en dehors de l'artère. Nerf thoracique long, vaisseaux et nœuds lymphatiques apicaux.",
    ["artère axillaire|artère subclavière", "veine axillaire|veine subclavière", "plexus brachial", "lymphatique|ganglion|thoracique long"], { rc: "Vaisseaux axillaires, plexus brachial, lymphatiques." }),
  p("Communication", "Sommet de la fosse axillaire : que relie-t-il ?", 3, "Il fait communiquer le cou (région supra-claviculaire) et le membre supérieur.", ["cou|cervic|supra claviculaire", "membre supérieur|bras|aisselle"], { rc: "Le cou et le membre supérieur." })] },

{ id: "e10", ch: "epaule", sc: "Nerf axillaire.", en: "Décrire le nerf axillaire.", g: "nerf", li: 1, x: 1, qs: [
  p("Origine", "Nerf axillaire : origine ?", 4, "Faisceau postérieur (tronc secondaire postérieur) du plexus brachial ; racines C5 et C6. Ancien nom : nerf circonflexe.", ["faisceau postérieur|tronc secondaire postérieur|postérieur", "C5|C6|plexus"], { rc: "Faisceau postérieur du plexus brachial (C5-C6)." }),
  p("Trajet", "Nerf axillaire : trajet ?", 7, "Il descend en arrière de l'artère axillaire, en avant du subscapulaire. Il traverse l'espace axillaire latéral avec l'artère circonflexe humérale postérieure, puis contourne en arrière le col chirurgical de l'humérus, à la face profonde du deltoïde.",
    ["subscapulaire|sous scapulaire", "espace axillaire|quadrilatère|espace quadrangulaire", "col chirurgical", "circonflexe", "deltoïde"], { rc: "Espace axillaire latéral, puis col chirurgical de l'humérus, sous le deltoïde." }),
  p("Branches", "Nerf axillaire : branches motrices et sensitives ?", 6, "Motrices : deltoïde et petit rond. Sensitive : nerf cutané latéral supérieur du bras, pour le moignon de l'épaule. Rameaux articulaires pour l'épaule.",
    ["deltoïde", "petit rond", "sensitif|cutané|moignon|sensibilité"], { rc: "Deltoïde, petit rond ; peau du moignon de l'épaule." }),
  p("Lésion", "Nerf axillaire : lésion ?", 3, "Exposé dans la luxation antéro-inférieure de l'épaule et la fracture du col chirurgical de l'humérus : abduction du bras déficitaire, anesthésie du moignon de l'épaule.", ["luxation|fracture", "abduction|deltoïde|anesthésie"], { rc: "Luxation de l'épaule, fracture du col chirurgical : déficit d'abduction." })] },

{ id: "e11", ch: "epaule", sc: "Terminaisons et fonctions des muscles de la scapula.", en: "Donner les terminaisons et les fonctions des muscles de la scapula.", g: "liste", li: 1, x: 1, qs: [
  p("Supra-épineux, infra-épineux, petit rond", "Supra-épineux, infra-épineux, petit rond : terminaisons et fonctions ?", 6, "Tous trois sur le tubercule majeur de l'humérus : facettes supérieure, moyenne, inférieure. Supra-épineux : abduction. Infra-épineux et petit rond : rotation latérale.", ["tubercule majeur|trochiter", "abduction", "rotation latérale|rotation externe"], { rc: "Tubercule majeur ; abduction pour le premier, rotation latérale pour les deux autres." }),
  p("Subscapulaire et grand rond", "Subscapulaire, grand rond : terminaisons et fonctions ?", 5, "Subscapulaire : tubercule mineur ; rotation médiale. Grand rond : lèvre médiale du sillon intertuberculaire ; adduction et rotation médiale.", ["tubercule mineur|trochin", "rotation médiale|rotation interne", "sillon|coulisse|crête", "adduction"], { rc: "Tubercule mineur ; lèvre médiale du sillon : rotation médiale." }),
  p("Deltoïde", "Deltoïde : terminaison et fonctions ?", 3, "Tubérosité deltoïdienne, face latérale de l'humérus. Abduction ; flexion par le faisceau claviculaire, extension par le faisceau spinal.", ["tubérosité deltoïdienne|v deltoïdien|deltoïdienne", "abduction"], { rc: "Tubérosité deltoïdienne ; abduction." }),
  p("Trapèze, élévateur de la scapula et rhomboïdes", "Trapèze, élévateur, rhomboïdes : terminaisons et fonctions ?", 3, "Trapèze : clavicule, acromion, épine de la scapula ; élévation, adduction ou abaissement selon le faisceau. Élévateur : angle supérieur ; élévation. Rhomboïdes : bord médial ; adduction de la scapula.", ["épine|acromion", "angle supérieur", "bord médial|bord spinal|bord interne", "élève|élévation|élever"], { rc: "Épine et acromion, angle supérieur, bord médial de la scapula." }),
  p("Dentelé antérieur et petit pectoral", "Dentelé antérieur, petit pectoral : terminaisons et fonctions ?", 3, "Dentelé antérieur : bord médial, face antérieure ; il applique la scapula contre le thorax et la fait tourner en sonnette latérale. Petit pectoral : processus coracoïde ; il abaisse l'épaule.", ["bord médial|bord spinal|bord interne", "applique|sonnette", "coracoïde", "abaisse"], { rc: "Bord médial de la scapula ; processus coracoïde." })] },

muscle("e12", "gdo", { o: { li: 1, x: 1 } })
];

const CAS = Object.fromEntries(H.cas.map((c) => [c.id, c]));
/* titre affiché ; étiquette courte d'un sujet : « Avant-bras 3 » */
H.ccCas = Object.keys(H.chapitres).filter((ch) => H.cas.some((c) => c.ch === ch));

/* ================================================================ sujets blancs
   Même disposition que le sujet blanc de janvier 2027 : I, trois questions rédactionnelles sur 20 (surfaces, muscle, mécanisme) ;
   II, un QCM de 15 propositions sur 20 ; III, un schéma de dix légendes sur 20, avec un point de bonus pour le titre et la vue.
   { id, t, red: trois sujets, qcm: 15 propositions (H.props), pl: planche de schemas.js }. s1 : le sujet de janvier 2027.
   Sujet inédit : tiré au sort par app.js sur le même modèle. */
H.sujets = [
  { id: "s1", t: "Sujet blanc de janvier 2027", off: 1, red: ["t1", "a1", "a2"], qcm: ["x1", "x2", "x3", "x4", "x5", "x6", "x7", "x8", "x9", "x10", "x11", "x12", "x13", "x14", "x15"], pl: "avb-post" },
  { id: "s2", t: "Sujet blanc 2", red: ["b1", "a4", "a3"], pl: "avb-ant",
    qcm: ["br3", "os6", "co5", "ab5", "ps6", "la3", "lp6", "po8", "ma4", "mm3", "ra3", "th6", "cu3", "ep5", "ne7"] },
  { id: "s3", t: "Sujet blanc 3", red: ["b2", "a5", "m1"], pl: "carpe-ant",
    qcm: ["br6", "os7", "co9", "ab2", "ps3", "la6", "lp4", "po7", "mo2", "mm10", "ra7", "th1", "cu7", "ep9", "ne11"] },
  { id: "s4", t: "Sujet blanc 4", red: ["t3", "a6", "t8"], pl: "epaule-post",
    qcm: ["br10", "os10", "co6", "ab7", "ps9", "la10", "lp13", "po6", "ma5", "mm7", "ra1", "th8", "cu2", "ep8", "ne14"] },
  { id: "s5", t: "Sujet blanc 5", red: ["e1", "a7", "e7"], pl: "avb-post-prof",
    qcm: ["br8", "os2", "co12", "ab11", "ps5", "la8", "lp2", "po12", "ma1", "mm2", "ra6", "th11", "cu1", "ep11", "ne9"] },
  { id: "s6", t: "Sujet blanc 6", red: ["b3", "a13", "b5"], pl: "coude-ant",
    qcm: ["br2", "os1", "co11", "ab8", "ps10", "la14", "lp3", "po14", "ma10", "mm9", "ra10", "th3", "cu5", "ep1", "ne2"] },
  { id: "s7", t: "Sujet blanc 7", red: ["t9", "m4", "t7"], pl: "cou-ant",
    qcm: ["br9", "os3", "co15", "ab15", "ps12", "la2", "lp8", "po10", "mo8", "mm4", "ra8", "th9", "cu8", "ep6", "ne5"] },
  { id: "s8", t: "Sujet blanc 8", red: ["t2", "e12", "t20"], pl: "main-pal",
    qcm: ["br1", "os9", "co10", "ab13", "ps11", "la9", "lp5", "po4", "ma8", "mm12", "ra4", "th7", "cu12", "ep12", "ne10"] },
  { id: "s9", t: "Sujet blanc 9", red: ["m7", "t22", "t21"], pl: "k5",
    qcm: ["br14", "os15", "co7", "ab1", "ps14", "la5", "lp7", "po16", "ma13", "mm8", "ra16", "th13", "cu9", "ep10", "ne12"] }
];

/* choix d'un QCM sur un muscle : trois réponses d'autres muscles, sans ambiguïté avec la bonne (aucun repère commun) */
const REPERES = {
  O: [/épicondyle médial/i, /épicondyle latéral/i, /ulna|olécrâne/i, /radius/i, /humérus|humérale/i, /coracoïde/i, /glénoïd/i, /trapèze|rétinaculum/i, /capitatum|trapézoïde/i, /hamulus|pisiforme/i, /métacarpien|M3/i, /tubercules/i, /C2\b/i, /C1\b|atlas/i, /côte/i, /épineux/i, /transverses?/i, /clavicule/i, /sternum|sternal/i, /occiput/i, /sacrum|lombaire/i],
  T: [/ulna|olécrâne|coronoïde/i, /radius|radiale/i, /M1\b/i, /M3\b/i, /M5\b/i, /P1 du 5e/i, /tendon extenseur du|P1, P2 et P3/i, /P2 des/i, /P3 des/i, /occiput|nuchale/i, /C1\b|atlas|C2/i, /côte/i, /tubercule majeur/i, /tubercule mineur/i, /bord médial/i, /humérus/i, /épine|acromion/i, /épineux/i, /rétinaculum|aponévrose/i, /pisiforme/i, /clavicule/i, /coracoïde/i, /angle/i],
  F: [/flexion du coude/i, /flexion du bras/i, /extension.* du coude/i, /pronation/i, /supination/i, /du poignet/i, /P3/, /P2/, /P1/, /[ée]carte/i, /index/i, /petit doigt/i, /M1/, /pouce/i, /côte|inspiration/i, /cou\b|cervical/i, /tête/i, /extension/i, /rotation médiale/i, /rotation latérale/i, /abduction du bras/i, /adduction.*bras/i, /scapula/i, /épaule|abaisse/i, /clavicule/i, /inclin/i],
  I: [/médian/i, /ulnaire/i, /radial/i, /musculo/i, /axillaire/i, /suprascapulaire/i, /subscapulaire/i, /thoraco/i, /pector/i, /thoracique long/i, /dorsal de la scapula/i, /subclavier/i, /ventraux/i, /dorsaux|sous-occipital/i, /accessoire/i, /phrénique/i, /intercosta/i]
};
/* fausses réponses écartées à la main : action secondaire réelle du muscle */
const EVITER = { scom: /inspir|côte|tête|cervical/i, trap: /tête|extension|rotation/i, gdo: /abaisse/i, gpe: /abaisse/i, dan: /abduction du bras/i, sca: /rotation/i, scm: /rotation/i, scp: /rotation/i };
const NERFS_MS = ["Nerf médian", "Nerf ulnaire", "Nerf radial", "Nerf musculo-cutané", "Nerf axillaire"];
const partieDe = (ch) => H.parties.findIndex((x) => x[2].includes(ch));
H.choixMuscle = function (m, c) {
  const bon = m.c[c], rep = REPERES[c].filter((r) => r.test(bon)), i0 = H.muscles.indexOf(m), l = [];
  const ajoute = (t) => { if (t && t !== bon && !l.includes(t) && !rep.some((r) => r.test(t)) && !(c === "F" && EVITER[m.id] && EVITER[m.id].test(t))) l.push(t); };
  if (c === "I" && ["b", "a", "m"].includes(H.parties[partieDe(m.ch)][3])) { NERFS_MS.slice(i0 % 5).concat(NERFS_MS).forEach(ajoute); return l.slice(0, 3); }
  const tri = H.muscles.slice(i0 + 1).concat(H.muscles.slice(0, i0)).filter((x) => x.c[c]);
  // deux voisins du même chapitre, un de la même partie, puis les suivants
  const ici = tri.filter((x) => x.ch === m.ch), pres = tri.filter((x) => x.ch !== m.ch && partieDe(x.ch) === partieDe(m.ch));
  for (const x of ici) { if (l.length >= 2) break; ajoute(x.c[c]); }
  [pres, ici, tri].forEach((g) => g.forEach((x) => ajoute(x.c[c])));
  return l.slice(0, 3);
};

/* toutes les questions sous une même forme : QCM du cours, propositions de l'examen (vrai ou faux), questions sur les muscles ;
   multi = plusieurs réponses exactes */
H.questions = function () {
  const multi = (o) => o.filter((x) => x[1]).length > 1;
  const l = H.qcm.map((q) => ({ id: q.id, ch: q.ch, q: q.q, o: q.o, e: q.e || "", m: "", r: "", multi: multi(q.o), src: "cours", cas: null }));
  for (const x of H.props) if (x.v !== null) l.push({ id: "v-" + x.id, ch: x.ch, q: x.t, o: [["Exacte", x.v, ""], ["Inexacte", x.v ? 0 : 1, ""]], e: x.e, m: "", r: "", multi: false, src: "props", cas: null });
  const Q = { O: ["origine", "Origine"], T: ["terminaison", "Terminaison"], F: ["fonction principale", "Fonction"], I: ["innervation", "Innervation"] };
  for (const m of H.muscles) for (const c of ["O", "T", "F", "I"]) {
    if (!m.c[c]) continue;
    const o = [[m.c[c], 1, ""]].concat(H.choixMuscle(m, c).map((t) => [t, 0, ""]));
    if (o.length < 3) continue;
    l.push({ id: "mu-" + m.id + "-" + c, ch: m.ch, q: `${m.n} : ${Q[c][0]} ?`, o, e: "", m: "", r: "", multi: false, src: "muscles", mu: m.id, cas: null });
  }
  return l;
};
})();
