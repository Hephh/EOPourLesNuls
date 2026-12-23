/* Physiologie endocrinienne, urinaire et reproduction (P2) : onglet « Jeux ». Script classique chargé avant app.js :
   window.creerJeux(o) → { vueJeux, correspond, caseProche, enCours }. Moteur repris d'anat-snc-p2/jeux.js. Onze jeux :
   Schémas : 1. Légender une planche (Facile : étiquettes à placer ; Moyen : Su ou Pas su ; Difficile : écrire le nom, accents et petites
   fautes tolérés), 2. Repérer. Annales : 3. Réponse à trous (réponse d'annale dont les mots-clés sont à replacer). Parcours :
   4. Trajets (sang, filtrat, spermatozoïde, ovocyte) et 5. Chaînes de commande (hormones, miction, cycle) : choisir la station suivante,
   le trajet se dessine. Raisonnement : 6. Régulation express (une valeur sort de la normale, 15 s pour prévoir la réponse du corps, la
   chaîne s'affiche ensuite), 7. Qui suis-je ? (indices un à un). Défis rapides : 8. Tri express, 9. Memory, 10. Vrai ou faux chrono,
   11. Mot mystère (terme du lexique lettre par lettre).
   Vies, points, chrono, étoiles et record par jeu ; erreurs reprises en fin de partie. Données reprises des fiches (fiches.js) et des
   annales : toute retouche se vérifie contre elles. Résultats dans l'état du module (S.j = { clé: { b: meilleur %, p: record, n: parties,
   d: date } }), synchronisé avec le compte ; une reprise ne compte pas. Rien ne dépend du survol ; animations coupées si mouvement réduit
   ou data-anim="off" ; quitter l'onglet arrête une partie minutée. */
(function () {
"use strict";
const H = window.PHYSIOENDOC;
if (!H) return;

/* ---------- données ---------- */
/* Trajets et chaînes : { id, fam: "tra" | "cha", ch, t, cl: couleur (art, sen, mot, inf, uri, hor), sens, qui: ce qui avance,
   niv: étages [[nom, ordonnée]], e: rappel de fin, n: [[station, abscisse, ordonnée, pièges]] } ; cadre 340 × 330.
   La première station est donnée ; les pièges sont plausibles mais faux à cette étape. Schémas de principe, pas des dessins anatomiques. */
const TRAJETS = [
  { id: "rein", fam: "tra", ch: "rein", t: "Le sang dans le rein", cl: "art", sens: "De l'artère rénale à la veine interlobulaire", qui: "Sang", niv: [["Cortex", 70], ["Médulla", 200], ["Hile", 300]],
    e: "Le glomérule est placé entre deux artérioles. Interlobaire (entre les lobes) vient avant interlobulaire (dans le cortex).",
    n: [["Artère rénale", 150, 312],
      ["Artères segmentaires", 172, 270, ["Artères arquées", "Artériole glomérulaire efférente"]],
      ["Artères interlobaires", 184, 202, ["Artères interlobulaires", "Artériole glomérulaire afférente"]],
      ["Artères arquées", 200, 142, ["Artères segmentaires", "Capillaire glomérulaire"]],
      ["Artères interlobulaires", 200, 98, ["Artères interlobaires", "Veine interlobulaire"]],
      ["Artériole glomérulaire afférente", 212, 58, ["Artériole glomérulaire efférente", "Capillaire péritubulaire"]],
      ["Capillaire glomérulaire", 240, 32, ["Capillaire péritubulaire", "Veine interlobulaire"]],
      ["Artériole glomérulaire efférente", 268, 58, ["Veine interlobulaire", "Artère arquée"]],
      ["Capillaire péritubulaire", 284, 98, ["Tubule collecteur", "Artère interlobulaire"]],
      ["Veine interlobulaire", 308, 122, ["Veine cave inférieure", "Artère interlobaire"]]] },
  { id: "filtrat", fam: "tra", ch: "nephron", t: "Le filtrat dans le néphron", cl: "uri", sens: "De la capsule au calice mineur", qui: "Filtrat", niv: [["Cortex", 70], ["Médulla", 210], ["Voies urinaires", 316]],
    e: "Tubules contournés dans le cortex, anse et tubule collecteur dans la médulla.",
    n: [["Capsule glomérulaire", 140, 54],
      ["Tubule contourné proximal", 172, 86, ["Tubule contourné distal", "Tubule collecteur"]],
      ["Anse du néphron, branche descendante", 188, 206, ["Anse du néphron, branche ascendante", "Papille rénale"]],
      ["Anse du néphron, branche ascendante", 222, 206, ["Tubule contourné proximal", "Calice mineur"]],
      ["Tubule contourné distal", 238, 70, ["Tubule collecteur", "Artériole efférente"]],
      ["Tubule collecteur", 286, 130, ["Uretère", "Anse du néphron, branche descendante"]],
      ["Papille rénale", 286, 246, ["Bassinet", "Capsule glomérulaire"]],
      ["Calice mineur", 286, 312, ["Calice majeur", "Uretère"]]] },
  { id: "urine", fam: "tra", ch: "rein", t: "L'urine jusqu'à l'extérieur", cl: "uri", sens: "De la papille à l'urètre", qui: "Urine", niv: [["Rein", 82], ["Voies urinaires", 210], ["Sortie", 306]],
    e: "Uretère : deux, du bassinet à la vessie. Urètre : un, de la vessie à l'extérieur.",
    n: [["Papille rénale", 212, 24],
      ["Calice mineur", 240, 62, ["Calice majeur", "Bassinet"]],
      ["Calice majeur", 212, 100, ["Uretère", "Pyramide rénale"]],
      ["Bassinet", 240, 136, ["Vessie", "Cortex rénal"]],
      ["Uretère", 212, 192, ["Urètre", "Conduit déférent"]],
      ["Vessie", 240, 246, ["Prostate", "Calice majeur"]],
      ["Urètre", 212, 306, ["Bassinet", "Tubule collecteur"]]] },
  { id: "sperme", fam: "tra", ch: "masculin", t: "Le spermatozoïde", cl: "sen", sens: "Du tubule séminifère au méat", qui: "Spermatozoïde", niv: [["Testicule", 58], ["Épididyme", 130], ["Bassin et périnée", 214], ["Pénis", 306]],
    e: "La vésicule séminale rejoint le conduit déférent : à eux deux, ils forment le conduit éjaculateur. Les glandes bulbo-urétrales s'ouvrent après la prostate.",
    n: [["Tubules séminifères contournés", 212, 20],
      ["Rete testis", 242, 50, ["Conduit de l'épididyme", "Cellules de Leydig"]],
      ["Canalicules efférents", 212, 80, ["Conduit déférent", "Conduit éjaculateur"]],
      ["Conduit de l'épididyme", 242, 128, ["Urètre prostatique", "Tubules séminifères contournés"]],
      ["Conduit déférent", 212, 182, ["Conduit éjaculateur", "Uretère"]],
      ["Conduit éjaculateur", 242, 206, ["Rete testis", "Urètre spongieux"]],
      ["Urètre prostatique", 212, 230, ["Urètre spongieux", "Méat urétral"]],
      ["Urètre membranacé", 242, 253, ["Canalicules efférents", "Méat urétral"]],
      ["Urètre spongieux", 212, 284, ["Urètre prostatique", "Vessie"]],
      ["Méat urétral", 242, 314, ["Prostate", "Conduit déférent"]]] },
  { id: "ovocyte", fam: "tra", ch: "ovogenese", t: "L'ovocyte, puis l'embryon", cl: "mot", sens: "De l'ovaire à l'endomètre", qui: "Étape", niv: [["Ovaire et bassin", 40], ["Trompe utérine", 150], ["Utérus", 285]],
    e: "Fécondation dans les 24 heures qui suivent l'ovulation ; arrivée dans l'utérus au bout de 6 à 7 jours.",
    n: [["Follicule mûr de l'ovaire", 212, 24],
      ["Cavité pelvienne : ovulation", 242, 70, ["Ampoule : ovulation", "Cavité utérine : ovulation"]],
      ["Infundibulum et ses franges", 212, 114, ["Isthme de la trompe", "Col de l'utérus"]],
      ["Ampoule : fécondation", 242, 152, ["Isthme : fécondation", "Cavité utérine : fécondation"]],
      ["Isthme : segmentation, morula", 212, 194, ["Vagin : segmentation, morula", "Ovaire : segmentation, morula"]],
      ["Cavité utérine : blastocyste", 242, 246, ["Cavité utérine : ovogonie", "Ampoule : blastocyste"]],
      ["Endomètre : nidation", 212, 306, ["Myomètre : nidation", "Trompe : nidation"]]] },
  { id: "uterus", fam: "tra", ch: "feminin", t: "Le sang dans l'utérus", cl: "art", sens: "De l'artère iliaque à la couche fonctionnelle", qui: "Sang", niv: [["Endomètre", 52], ["Myomètre", 178], ["Bassin", 292]],
    e: "Les artères radiales donnent aussi les artérioles droites, pour la couche basale, qui reste en place pendant les règles.",
    n: [["Artère iliaque interne", 196, 312],
      ["Artère utérine", 222, 262, ["Artère iliaque externe", "Artère rénale"]],
      ["Artères arquées", 248, 196, ["Artérioles spiralées", "Artères interlobaires"]],
      ["Artères radiales", 224, 140, ["Artérioles droites", "Artère iliaque externe"]],
      ["Artérioles spiralées, dans la couche fonctionnelle", 248, 52, ["Artérioles droites, dans la couche fonctionnelle", "Artérioles spiralées, dans la couche basale"]]] },
  { id: "lipo", fam: "cha", ch: "action", t: "Hormone liposoluble", cl: "hor", sens: "Du sang à la réponse", qui: "Étape", niv: [["Sang", 24], ["Liquide interstitiel", 66], ["Membrane", 108], ["Cellule cible", 230]],
    e: "Diffusion, récepteur, ARNm, protéines : les quatre étapes demandées au partiel.",
    n: [["Protéine de transport, dans le sang", 212, 22],
      ["Hormone libre, dans le liquide interstitiel", 242, 66, ["Second messager, dans le liquide interstitiel", "Hormone libre, dans un globule rouge"]],
      ["Bicouche lipidique traversée", 212, 108, ["Récepteur de la membrane plasmique", "Canal à eau traversé"]],
      ["Récepteur du cytoplasme ou du noyau", 242, 152, ["Récepteur de la membrane plasmique", "Ribosome"]],
      ["ADN : expression des gènes modifiée", 212, 192, ["AMP cyclique", "Cascade d'enzymes"]],
      ["ARN messager, vers le cytoplasme", 242, 232, ["Second messager, vers le noyau", "Hormone, vers le sang"]],
      ["Ribosomes : nouvelles protéines", 212, 272, ["Mitochondries : nouvelles protéines", "Noyau : nouvelles protéines"]],
      ["Activité de la cellule modifiée", 242, 312, ["Protéine de transport libérée", "Division de la cellule"]]] },
  { id: "hydro", fam: "cha", ch: "action", t: "Hormone hydrosoluble", cl: "sen", sens: "Du sang à la réponse", qui: "Étape", niv: [["Sang", 30], ["Membrane", 92], ["Cellule cible", 220]],
    e: "L'hormone reste dehors ; le second messager agit dedans et la cascade amplifie le signal.",
    n: [["Hormone libre dans le plasma", 212, 28],
      ["Récepteur de la membrane plasmique", 242, 92, ["Récepteur du noyau", "Bicouche lipidique traversée"]],
      ["Second messager : AMP cyclique", 212, 152, ["ARN messager", "Hormone, dans le cytoplasme"]],
      ["Cascade d'enzymes : amplification", 242, 206, ["Protéine de transport", "ADN : hormone fixée sur le gène"]],
      ["Protéines de la cellule modifiées", 212, 260, ["Récepteurs détruits", "Hormone recopiée"]],
      ["Réponse de la cellule", 242, 312, ["Second messager : AMP cyclique", "Hormone libre dans le plasma"]]] },
  { id: "adh", fam: "cha", ch: "glandes", t: "ADH", cl: "hor", sens: "De la soif à l'urine concentrée", qui: "Étape", niv: [["Plasma", 24], ["Hypothalamus", 66], ["Infundibulum", 108], ["Neurohypophyse", 150], ["Sang", 190], ["Rein", 250], ["Urine", 314]],
    e: "L'hypothalamus fabrique, la neurohypophyse garde et libère. Stimulus : hausse de l'osmolarité ; conséquence : baisse de la diurèse.",
    n: [["Osmolarité du plasma en hausse", 212, 22],
      ["Hypothalamus : ADH produite", 242, 66, ["Adénohypophyse : ADH produite", "Corticosurrénale : ADH produite"]],
      ["Axones de l'infundibulum", 212, 108, ["Système porte hypothalamo-hypophysaire", "Nerf rénal"]],
      ["Neurohypophyse : ADH libérée", 242, 150, ["Adénohypophyse : ADH libérée", "Hypothalamus : ADH détruite"]],
      ["Circulation sanguine", 212, 190, ["Uretère", "Conduit excréteur"]],
      ["Tubule collecteur : canaux à eau", 242, 230, ["Tubule distal : sodium contre potassium", "Tubule proximal : glucose"]],
      ["Eau réabsorbée", 212, 270, ["Eau éliminée", "Glucose éliminé"]],
      ["Diurèse diminuée, urine concentrée", 242, 314, ["Diurèse augmentée, urine diluée", "Diurèse diminuée, urine diluée"]]] },
  { id: "sraa", fam: "cha", ch: "fonctions", t: "Rénine, angiotensine, aldostérone", cl: "inf", sens: "De la baisse de pression à sa correction", qui: "Étape", niv: [["Rein", 42], ["Sang et foie", 106], ["Poumons", 148], ["Vaisseaux", 190], ["Surrénale", 232], ["Rein", 274], ["Résultat", 316]],
    e: "L'angiotensine II freine aussi la libération de rénine : rétro-inhibition.",
    n: [["Baisse de pression dans l'artère rénale", 212, 20],
      ["Rein : rénine libérée", 242, 62, ["Rein : aldostérone libérée", "Foie : rénine libérée"]],
      ["Angiotensinogène du foie, transformé en angiotensine I", 212, 106, ["Angiotensinogène du foie, transformé en aldostérone", "Angiotensine II, transformée en angiotensine I"]],
      ["Enzyme de conversion, surtout dans les poumons", 242, 148, ["Enzyme de conversion, surtout dans l'estomac", "Rénine, surtout dans les poumons"]],
      ["Angiotensine II : vasoconstriction", 212, 190, ["Angiotensine II : vasodilatation", "Angiotensinogène : vasoconstriction"]],
      ["Corticosurrénale : aldostérone", 242, 232, ["Médullosurrénale : aldostérone", "Corticosurrénale : ADH"]],
      ["Tubule distal : sodium réabsorbé, l'eau suit", 212, 274, ["Tubule distal : sodium éliminé, l'eau suit", "Tubule proximal : glucose éliminé"]],
      ["Volume sanguin et pression artérielle en hausse", 242, 316, ["Volume sanguin et pression artérielle en baisse", "Diurèse en hausse"]]] },
  { id: "testo", fam: "cha", ch: "spermato", t: "Testostérone", cl: "sen", sens: "De l'hypothalamus au tubule séminifère", qui: "Étape", niv: [["Hypothalamus", 30], ["Hypophyse", 98], ["Testicule", 236]],
    e: "La FSH agit sur les cellules de Sertoli. La testostérone freine à son tour l'hypothalamus et l'hypophyse : rétro-inhibition.",
    n: [["Hypothalamus : GnRH", 212, 28],
      ["Adénohypophyse : LH", 242, 98, ["Neurohypophyse : LH", "Adénohypophyse : TSH"]],
      ["Cellules de Leydig", 212, 172, ["Cellules de Sertoli", "Spermatogonies"]],
      ["Testostérone", 242, 238, ["Œstrogènes", "Inhibine"]],
      ["Tubules séminifères : fin de la spermatogenèse", 212, 306, ["Épididyme : fin de la spermatogenèse", "Prostate : fin de la spermatogenèse"]]] },
  { id: "miction", fam: "cha", ch: "miction", t: "Miction", cl: "uri", sens: "De la vessie pleine à la miction", qui: "Étape", niv: [["Vessie", 50], ["Moelle sacrée", 134], ["Vessie", 188], ["Urètre", 256], ["Résultat", 316]],
    e: "Pendant le remplissage, c'est l'inverse : le sympathique relâche le détrusor et contracte le sphincter lisse.",
    n: [["Vessie remplie : 200 à 400 mL", 212, 22],
      ["Mécanorécepteurs de la paroi", 242, 78, ["Fuseaux neuromusculaires", "Récepteurs de la rétine"]],
      ["Centre parasympathique S2-S3", 212, 134, ["Centre sympathique T11 à L3", "Cervelet"]],
      ["Détrusor contracté", 242, 188, ["Détrusor relâché", "Uretères contractés"]],
      ["Sphincter lisse relâché", 212, 234, ["Sphincter lisse contracté", "Sphincter lisse sous contrôle volontaire"]],
      ["Sphincter externe relâché : accord volontaire", 242, 276, ["Sphincter externe relâché : réflexe sympathique", "Sphincter externe contracté"]],
      ["Miction", 212, 316, ["Reflux dans les uretères", "Remplissage"]]] },
  { id: "cycle", fam: "cha", ch: "cycle", t: "Cycle de 28 jours", cl: "mot", sens: "Du premier follicule aux règles suivantes", qui: "Étape", niv: [["Phase menstruelle", 24], ["Phase préovulatoire", 100], ["Ovulation", 188], ["Phase postovulatoire", 260], ["Cycle suivant", 316]],
    e: "Les œstrogènes freinent la FSH et la LH, sauf à leur pic : ils provoquent alors le pic de LH.",
    n: [["FSH : plusieurs follicules grossissent", 212, 22],
      ["Un follicule devient dominant", 242, 66, ["Un corps jaune se forme", "Tous les follicules mûrissent"]],
      ["Œstrogènes : endomètre reconstruit", 212, 102, ["Progestérone : endomètre éliminé", "Relaxine : endomètre reconstruit"]],
      ["Pic d'œstrogènes", 242, 136, ["Pic de progestérone", "Chute des œstrogènes"]],
      ["Pic de LH", 212, 170, ["Pic d'hCG", "Chute de la LH"]],
      ["Ovulation : ovocyte II libéré", 242, 204, ["Ovulation : ovocyte I libéré", "Nidation"]],
      ["Corps jaune : progestérone", 212, 242, ["Corps blanc : progestérone", "Corps jaune : FSH"]],
      ["Endomètre épaissi : 12 à 18 mm", 242, 276, ["Endomètre aminci : 2 à 5 mm", "Myomètre épaissi : 12 à 18 mm"]],
      ["Sans fécondation : chute des hormones, règles", 212, 316, ["Sans fécondation : sécrétion d'hCG", "Avec fécondation : règles"]]] }
];

/* Régulation express : { ch, q, j: [valeur mesurée, sens de l'écart (1 ou −1), suite (« c » : corrigée, « a » : amplifiée)],
   o: [bonne réponse en premier, …], c: chaîne de causes et d'effets affichée après la réponse, e } */
const REGUL = [
  { ch: "action", q: "Repas riche en glucides : la glycémie monte.", j: ["Glycémie", 1, "c"], o: ["Le pancréas libère de l'insuline", "Le pancréas libère du glucagon", "L'hypophyse libère de l'ADH"], c: ["Glycémie haute", "Cellules bêta", "Insuline", "Glucose mis en réserve"], e: "Stimulus chimique, puis rétro-inhibition : la glycémie redescend." },
  { ch: "action", q: "Plusieurs heures sans manger : la glycémie baisse.", j: ["Glycémie", -1, "c"], o: ["Le pancréas libère du glucagon", "Le pancréas libère de l'insuline", "La thyroïde libère de la calcitonine"], c: ["Glycémie basse", "Cellules alpha", "Glucagon", "Foie : glucose libéré"], e: "Insuline et glucagon sont antagonistes." },
  { ch: "glandes", q: "La calcémie baisse.", j: ["Calcémie", -1, "c"], o: ["Les parathyroïdes libèrent de la parathormone", "La thyroïde libère de la calcitonine", "La surrénale libère de l'aldostérone"], c: ["Calcémie basse", "Parathyroïdes", "Parathormone", "Calcium repris à l'os"], e: "Exemple de stimulus par la chimie du sang." },
  { ch: "glandes", q: "La calcémie monte.", j: ["Calcémie", 1, "c"], o: ["La thyroïde libère de la calcitonine", "Les parathyroïdes libèrent de la parathormone", "Le rein libère de la rénine"], c: ["Calcémie haute", "Cellules parafolliculaires", "Calcitonine", "Calcium fixé dans l'os"], e: "Calcitonine et parathormone ont des effets opposés." },
  { ch: "glandes", q: "Déshydratation : l'osmolarité du plasma monte.", j: ["Osmolarité", 1, "c"], o: ["La neurohypophyse libère davantage d'ADH", "La neurohypophyse libère moins d'ADH", "La corticosurrénale fabrique de l'ADH"], c: ["Osmolarité haute", "Hypothalamus", "ADH", "Eau réabsorbée, diurèse diminuée"], e: "L'eau retenue dilue le plasma et ramène l'osmolarité à la normale." },
  { ch: "nephron", q: "Deux litres d'eau bus d'un trait : l'osmolarité du plasma baisse.", j: ["Osmolarité", -1, "c"], o: ["Moins d'ADH : urine abondante et claire", "Plus d'ADH : urine rare et foncée", "Plus d'aldostérone : urine rare"], c: ["Osmolarité basse", "Moins d'ADH", "Tubule collecteur peu perméable", "Eau éliminée"], e: "Sans ADH, l'eau reste dans le tubule collecteur." },
  { ch: "glandes", q: "Le taux de cortisol monte dans le sang.", j: ["Cortisol", 1, "c"], o: ["L'adénohypophyse libère moins d'ACTH", "L'adénohypophyse libère plus d'ACTH", "La neurohypophyse libère plus d'ACTH"], c: ["Cortisol haut", "Hypothalamus et hypophyse freinés", "Moins d'ACTH", "Moins de cortisol"], e: "Rétro-inhibition, le mécanisme le plus fréquent." },
  { ch: "glandes", q: "Le taux d'hormones thyroïdiennes baisse.", j: ["T3 et T4", -1, "c"], o: ["L'adénohypophyse libère plus de TSH", "L'adénohypophyse libère moins de TSH", "La thyroïde libère de la TSH"], c: ["T3 et T4 basses", "Frein levé", "TSH en hausse", "Thyroïde stimulée"], e: "Stimulus par une autre hormone : la TSH commande la thyroïde." },
  { ch: "hormones", q: "Une hormone est présente en excès pendant longtemps.", j: ["Taux de l'hormone", 1, ""], o: ["Le nombre de récepteurs diminue", "Le nombre de récepteurs augmente", "Les récepteurs changent d'hormone"], c: ["Excès d'hormone", "Récepteurs retirés", "Cellule moins sensible"], e: "La cellule cible se protège : elle répond moins." },
  { ch: "hormones", q: "Une hormone manque.", j: ["Taux de l'hormone", -1, ""], o: ["Le nombre de récepteurs peut augmenter", "Le nombre de récepteurs diminue toujours", "La cellule fabrique l'hormone"], c: ["Manque d'hormone", "Récepteurs ajoutés", "Cellule plus sensible"], e: "La cellule cible répond mieux au peu d'hormone présent." },
  { ch: "action", q: "Danger soudain : le système sympathique s'active.", j: ["Activité sympathique", 1, ""], o: ["La médullosurrénale libère de l'adrénaline", "La corticosurrénale libère de l'adrénaline", "La médullosurrénale libère de l'aldostérone"], c: ["Danger", "Sympathique", "Médullosurrénale", "Adrénaline et noradrénaline"], e: "Stimulus par le système nerveux." },
  { ch: "action", q: "Accouchement : la tête du fœtus étire le col de l'utérus.", j: ["Contractions", 1, "a"], o: ["Davantage d'ocytocine : contractions plus fortes", "Moins d'ocytocine : contractions plus faibles", "Davantage de relaxine : utérus relâché"], c: ["Col étiré", "Ocytocine", "Contractions", "Col plus étiré"], e: "Rétroactivation : la boucle s'arrête à la naissance." },
  { ch: "fonctions", q: "La pression baisse dans l'artère rénale.", j: ["Pression artérielle", -1, "c"], o: ["Le rein libère de la rénine", "Le rein cesse de libérer de la rénine", "Le foie libère de l'aldostérone"], c: ["Pression basse", "Rénine", "Angiotensine II", "Aldostérone", "Pression relevée"], e: "But final : relever le volume sanguin et la pression artérielle." },
  { ch: "fonctions", q: "L'angiotensine II monte dans le sang.", j: ["Angiotensine II", 1, "c"], o: ["Aldostérone stimulée, rénine freinée", "Aldostérone freinée, rénine stimulée", "Aldostérone et rénine freinées"], c: ["Angiotensine II", "Vasoconstriction", "Corticosurrénale stimulée", "Rénine freinée"], e: "Trois effets, dont une rétro-inhibition." },
  { ch: "fonctions", q: "L'aldostérone monte.", j: ["Aldostérone", 1, ""], o: ["Le sodium est réabsorbé, l'eau suit : pression en hausse", "Le sodium est éliminé, l'eau suit : pression en baisse", "Le glucose est éliminé : diurèse en hausse"], c: ["Aldostérone", "Tubule distal", "Na⁺ réabsorbé contre K⁺ ou H⁺", "Pression en hausse"], e: "Elle vient de la corticosurrénale." },
  { ch: "fonctions", q: "Le sang devient trop acide.", j: ["pH du sang", -1, "c"], o: ["Le rein élimine des H⁺ et garde les HCO₃⁻", "Le rein garde les H⁺ et élimine des HCO₃⁻", "Le rein garde les H⁺ et les HCO₃⁻"], c: ["pH bas", "H⁺ dans l'urine", "HCO₃⁻ gardé", "pH corrigé"], e: "D'où une urine en général acide." },
  { ch: "fonctions", q: "Insuffisance rénale : le rein sécrète moins d'EPO.", j: ["EPO", -1, ""], o: ["Moins de globules rouges : anémie", "Plus de globules rouges", "Moins de globules blancs"], c: ["Moins d'EPO", "Moelle osseuse moins stimulée", "Moins de globules rouges"], e: "L'EPO est sécrétée par le cortex rénal." },
  { ch: "nephron", q: "Glycémie de 3 g par litre de sang.", j: ["Glycémie", 1, ""], o: ["Du glucose passe dans l'urine", "Le glomérule cesse de filtrer le glucose", "Le tubule distal réabsorbe tout le glucose"], c: ["Glucose filtré en excès", "Tubule proximal dépassé", "Glucose dans l'urine"], e: "Au-delà d'environ 1,8 g/L, la réabsorption est dépassée." },
  { ch: "miction", q: "La vessie commence à se remplir.", j: ["Volume de la vessie", -1, ""], o: ["Sympathique : détrusor relâché, sphincter lisse contracté", "Parasympathique : détrusor contracté, sphincter lisse relâché", "Sympathique : détrusor contracté, sphincter lisse relâché"], c: ["Peu d'urine", "Centre T11 à L3", "Détrusor relâché", "Sphincter lisse contracté"], e: "Phase statique : l'urine est retenue." },
  { ch: "miction", q: "La vessie contient 350 mL, la miction est acceptée.", j: ["Volume de la vessie", 1, "c"], o: ["Parasympathique : détrusor contracté, sphincter lisse relâché", "Sympathique : détrusor relâché, sphincter lisse contracté", "Somatique : détrusor contracté"], c: ["Paroi étirée", "Mécanorécepteurs", "Centre S2-S3", "Vessie vidée"], e: "Phase dynamique : la miction." },
  { ch: "miction", q: "Les uretères ne se ferment plus quand la vessie se remplit.", j: ["Pression dans la vessie", 1, ""], o: ["Reflux vers le rein, risque de pyélonéphrite", "Aucun risque : l'urine descend toujours", "Arrêt de la filtration glomérulaire"], c: ["Trajet oblique absent", "Reflux", "Bactéries vers le rein", "Pyélonéphrite"], e: "Le mécanisme anti-reflux tient à l'abouchement oblique des uretères dans le détrusor." },
  { ch: "masculin", q: "Il fait froid.", j: ["Température des testicules", -1, "c"], o: ["Dartos et crémaster se contractent", "Dartos et crémaster se relâchent", "La spermatogenèse accélère"], c: ["Froid", "Muscles contractés", "Testicules rapprochés du corps", "Température corrigée"], e: "La spermatogenèse exige 2 à 3 °C de moins que le corps." },
  { ch: "masculin", q: "La température du scrotum monte.", j: ["Température des testicules", 1, "c"], o: ["Dartos et crémaster se relâchent", "Dartos et crémaster se contractent", "Les testicules remontent"], c: ["Chaleur", "Muscles relâchés", "Testicules éloignés du corps", "Température corrigée"], e: "La spermatogenèse est sensible à la chaleur." },
  { ch: "spermato", q: "L'adénohypophyse libère davantage de LH.", j: ["LH", 1, ""], o: ["Les cellules de Leydig sécrètent plus de testostérone", "Les cellules de Sertoli sécrètent plus de testostérone", "Les cellules de Leydig sécrètent plus d'ABP"], c: ["LH", "Cellules de Leydig", "Testostérone"], e: "L comme LH, L comme Leydig." },
  { ch: "spermato", q: "Le taux de testostérone monte.", j: ["Testostérone", 1, "c"], o: ["La LH diminue", "La LH augmente", "L'ocytocine augmente"], c: ["Testostérone haute", "Hypothalamus et hypophyse freinés", "Moins de LH", "Moins de testostérone"], e: "Rétro-inhibition." },
  { ch: "spermato", q: "Le testicule reste à la température du corps (cryptorchidie).", j: ["Température du testicule", 1, ""], o: ["Production de spermatozoïdes compromise", "Production de spermatozoïdes accélérée", "Aucune conséquence"], c: ["Testicule non descendu", "Température trop haute", "Spermatogenèse perturbée", "Risque de stérilité"], e: "Le risque de cancer du testicule est aussi augmenté." },
  { ch: "cycle", q: "Jours 6 à 13 : le follicule dominant sécrète de plus en plus d'œstrogènes.", j: ["Œstrogènes", 1, ""], o: ["La FSH et la LH sont freinées, les autres follicules dégénèrent", "La FSH monte, tous les follicules mûrissent", "La progestérone monte, l'endomètre se détache"], c: ["Œstrogènes en hausse", "FSH et LH freinées", "Autres follicules en atrésie"], e: "En général, un seul follicule arrive à maturité." },
  { ch: "cycle", q: "Vers le jour 14, les œstrogènes atteignent leur pic.", j: ["Œstrogènes", 1, "a"], o: ["Pic de LH, puis ovulation", "Chute de LH, puis règles", "Pic d'hCG, puis nidation"], c: ["Pic d'œstrogènes", "Pic de LH", "Rupture du follicule", "Ovocyte II libéré"], e: "Rétroactivation : à forte concentration, les œstrogènes stimulent la LH." },
  { ch: "cycle", q: "Pas de fécondation : le corps jaune dégénère.", j: ["Progestérone", -1, ""], o: ["La couche fonctionnelle se détache : règles", "L'endomètre atteint 18 mm", "L'ovulation a lieu"], c: ["Progestérone basse", "Prostaglandines", "Artérioles spiralées contractées", "Règles"], e: "La FSH et la LH remontent : un nouveau cycle commence." },
  { ch: "cycle", q: "Fécondation et nidation réussies.", j: ["hCG", 1, ""], o: ["Le corps jaune est maintenu, sans règles", "Le corps jaune dégénère, puis règles", "La FSH monte, nouveau follicule"], c: ["Embryon", "hCG", "Corps jaune maintenu", "Endomètre conservé"], e: "L'hCG n'existe qu'en cas de grossesse." },
  { ch: "cycle", q: "Le corps jaune sécrète de l'inhibine.", j: ["Inhibine", 1, ""], o: ["La FSH est freinée", "La FSH est stimulée", "Le myomètre se contracte"], c: ["Inhibine", "Adénohypophyse freinée", "Moins de FSH, un peu moins de LH"], e: "L'inhibine inhibe ; la relaxine relâche le myomètre." },
  { ch: "ovogenese", q: "Un spermatozoïde pénètre l'ovocyte II.", j: ["Méiose", 1, ""], o: ["La méiose II se termine", "La méiose I commence", "Quatre ovules se forment"], c: ["Ovocyte II en métaphase II", "Entrée du spermatozoïde", "Fin de la méiose II", "Ovule et 2e globule polaire"], e: "Les deux noyaux haploïdes s'unissent ensuite : zygote." }
];

/* Qui suis-je ? : paquets d'éléments mystère { n: nom, ch, c: [[indice, texte]] } ; les indices vont du plus vague au plus révélateur. */
const HORMONES = [
  { n: "ADH", ch: "glandes", c: [["Nature", "Hydrosoluble, peptidique"], ["Production", "Hypothalamus"], ["Cible", "Tubule collecteur du rein"], ["Effet", "Diminue la diurèse"]] },
  { n: "Ocytocine", ch: "glandes", c: [["Nature", "Hydrosoluble, peptidique"], ["Libération", "Neurohypophyse"], ["Cible", "Myomètre"], ["Effet", "Contractions de l'accouchement"]] },
  { n: "Aldostérone", ch: "fonctions", c: [["Nature", "Stéroïde, liposoluble"], ["Production", "Corticosurrénale"], ["Stimulus", "Angiotensine II"], ["Effet", "Réabsorption du sodium dans le tubule distal"]] },
  { n: "Cortisol", ch: "glandes", c: [["Nature", "Stéroïde, liposoluble"], ["Production", "Corticosurrénale"], ["Commande", "ACTH"], ["Effet", "Élève la glycémie, réponse au stress"]] },
  { n: "Adrénaline", ch: "glandes", c: [["Nature", "Aminée, hydrosoluble"], ["Production", "Médullosurrénale"], ["Commande", "Système nerveux sympathique"], ["Effet", "Réaction d'urgence"]] },
  { n: "Insuline", ch: "glandes", c: [["Nature", "Protéique, hydrosoluble"], ["Production", "Cellules bêta de l'îlot pancréatique"], ["Stimulus", "Glycémie haute"], ["Effet", "Met le glucose en réserve"]] },
  { n: "Glucagon", ch: "glandes", c: [["Production", "Cellules alpha de l'îlot pancréatique"], ["Stimulus", "Glycémie basse"], ["Effet", "Élève la glycémie"], ["Antagoniste", "Insuline"]] },
  { n: "Hormones thyroïdiennes", ch: "glandes", c: [["Solubilité", "Liposolubles, mais pas stéroïdes"], ["Composition", "Tyrosine et iode"], ["Commande", "TSH"], ["Effet", "Augmentent le métabolisme de base"]] },
  { n: "Parathormone", ch: "glandes", c: [["Production", "Quatre petites glandes"], ["Situation", "Derrière la thyroïde"], ["Stimulus", "Calcémie basse"], ["Effet", "Élève la calcémie"]] },
  { n: "GH", ch: "glandes", c: [["Production", "Adénohypophyse"], ["Cellules", "Somatotropes"], ["Relais", "Somatomédines"], ["Effet", "Croissance"]] },
  { n: "Prolactine", ch: "glandes", c: [["Production", "Adénohypophyse"], ["Cellules", "Lactotropes"], ["Cible", "Glande mammaire"], ["Effet", "Production du lait"]] },
  { n: "ACTH", ch: "glandes", c: [["Production", "Adénohypophyse"], ["Cellules", "Corticotropes"], ["Cible", "Corticosurrénale"], ["Effet", "Sécrétion de cortisol"]] },
  { n: "TSH", ch: "glandes", c: [["Production", "Adénohypophyse"], ["Cellules", "Thyréotropes"], ["Cible", "Follicules de la thyroïde"], ["Effet", "Sécrétion de T3 et T4"]] },
  { n: "EPO", ch: "fonctions", c: [["Production", "Un organe qui n'est pas une glande endocrine"], ["Lieu", "Cortex rénal"], ["Cible", "Moelle osseuse rouge"], ["Effet", "Production des globules rouges"]] },
  { n: "Mélatonine", ch: "glandes", c: [["Nature", "Aminée"], ["Production", "Glande pinéale"], ["Moment", "La nuit"], ["Effet", "Rythme veille-sommeil"]] }
];
const REIN = [
  { n: "Glomérule", ch: "nephron", c: [["Région", "Cortex"], ["Nature", "Réseau de capillaires"], ["Particularité", "Placé entre deux artérioles"], ["Rôle", "Filtre le plasma"]] },
  { n: "Capsule glomérulaire", ch: "nephron", c: [["Région", "Cortex"], ["Forme", "Coupe à double paroi"], ["Rôle", "Recueille le filtrat"], ["Autre nom", "Capsule de Bowman"]] },
  { n: "Tubule contourné proximal", ch: "nephron", c: [["Région", "Cortex"], ["Volume restant à la sortie", "30 % du filtrat"], ["Rôle", "Réabsorption massive"], ["Particularité", "Récupère tout le glucose"]] },
  { n: "Anse, branche descendante", ch: "nephron", c: [["Région", "Médulla"], ["Position", "Après le tubule proximal"], ["Ce qui sort", "L'eau"]] },
  { n: "Anse, branche ascendante", ch: "nephron", c: [["Région", "Médulla"], ["Paroi", "Imperméable à l'eau"], ["Ce qui sort", "Le sodium et le chlore"]] },
  { n: "Tubule contourné distal", ch: "nephron", c: [["Région", "Cortex"], ["Voisin", "L'artériole afférente, à la macula densa"], ["Échange", "Na⁺ contre K⁺ ou H⁺"], ["Hormone", "Aldostérone"]] },
  { n: "Tubule collecteur", ch: "nephron", c: [["Trajet", "Descend dans la médulla"], ["Particularité", "Commun à plusieurs néphrons"], ["Canaux", "Aquaporines"], ["Hormone", "ADH"]] },
  { n: "Pyramide rénale", ch: "rein", c: [["Nombre", "8 à 18 par rein"], ["Région", "Médulla"], ["Forme", "Cône, base vers le cortex"], ["Sommet", "Papille"]] },
  { n: "Colonne rénale", ch: "rein", c: [["Région", "Cortex"], ["Situation", "Entre deux pyramides"], ["Vaisseaux", "Artères interlobaires"], ["Autre nom", "Colonne de Bertin"]] },
  { n: "Bassinet", ch: "rein", c: [["Forme", "Entonnoir"], ["Reçoit", "Les calices majeurs"], ["Se prolonge par", "L'uretère"], ["Autre nom", "Pelvis rénal"]] },
  { n: "Capsule adipeuse", ch: "rein", c: [["Type", "Enveloppe du rein"], ["Position", "Entre deux autres enveloppes"], ["Tissu", "Graisse"], ["Rôle", "Protège et maintient en place"]] },
  { n: "Détrusor", ch: "miction", c: [["Tissu", "Muscle lisse"], ["Organe", "Vessie"], ["Pendant le remplissage", "Relâché"], ["Pendant la miction", "Contracté"]] },
  { n: "Sphincter externe de l'urètre", ch: "miction", c: [["Tissu", "Muscle strié"], ["Commande", "Volontaire"], ["Centre", "Moelle sacrée, S3"], ["Rôle", "Autoriser ou refuser la miction"]] },
  { n: "Rénine", ch: "fonctions", c: [["Nature", "Enzyme"], ["Production", "Rein"], ["Stimulus", "Baisse de pression dans l'artère rénale"], ["Action", "Angiotensinogène en angiotensine I"]] }
];
const REPRO = [
  { n: "Cellule de Sertoli", ch: "spermato", c: [["Lieu", "Tubule séminifère"], ["Commande", "FSH"], ["Rôle", "Soutien des cellules germinales"], ["Particularité", "Forme la barrière hémato-testiculaire"]] },
  { n: "Cellule de Leydig", ch: "spermato", c: [["Organe", "Testicule"], ["Lieu", "Entre les tubules séminifères"], ["Commande", "LH"], ["Rôle", "Sécrète la testostérone"]] },
  { n: "Spermatogonie", ch: "spermato", c: [["Lieu", "Tubule séminifère"], ["Chromosomes", "2n"], ["Types", "A et B"], ["Rôle", "Cellule souche"]] },
  { n: "Spermatide", ch: "spermato", c: [["Lieu", "Tubule séminifère"], ["Chromosomes", "n, à une chromatide"], ["Origine", "Méiose II"], ["Devenir", "Spermatozoïde, sans division"]] },
  { n: "Épididyme", ch: "masculin", c: [["Longueur du conduit", "6 m"], ["Forme", "Virgule : tête, corps, queue"], ["Durée du passage", "10 à 14 jours"], ["Rôle", "Fin de la maturation des spermatozoïdes"]] },
  { n: "Vésicule séminale", ch: "masculin", c: [["Longueur", "5 cm"], ["Part du sperme", "60 %"], ["pH du liquide", "Alcalin"], ["Contenu", "Fructose"]] },
  { n: "Prostate", ch: "masculin", c: [["Taille", "4 × 3 × 2 cm"], ["Part du sperme", "25 %"], ["Liquide", "Laiteux, légèrement acide"], ["Situation", "Sous la vessie, autour de l'urètre"]] },
  { n: "Glandes bulbo-urétrales", ch: "masculin", c: [["Nombre", "Deux"], ["Situation", "Sous la prostate"], ["Liquide", "Alcalin et muqueux"], ["Autre nom", "Glandes de Cowper"]] },
  { n: "Conduit déférent", ch: "masculin", c: [["Longueur", "45 cm"], ["Rôle", "Stocke et transporte"], ["Trajet", "Dans le cordon spermatique"], ["Fin", "Ampoule, près de la prostate"]] },
  { n: "Ovocyte II", ch: "ovogenese", c: [["Chromosomes", "n"], ["Origine", "Méiose I inégale"], ["Moment", "Libéré à l'ovulation"], ["Arrêt", "Métaphase II"]] },
  { n: "Ovocyte I", ch: "ovogenese", c: [["Chromosomes", "2n"], ["Nombre à la puberté", "40 000"], ["Arrêt", "Prophase I"], ["Lieu", "Follicule primordial"]] },
  { n: "Corps jaune", ch: "feminin", c: [["Organe", "Ovaire"], ["Durée", "Deux semaines environ"], ["Origine", "Follicule rompu"], ["Sécrète", "Progestérone et œstrogènes"]] },
  { n: "Endomètre", ch: "feminin", c: [["Organe", "Utérus"], ["Couches", "Basale et fonctionnelle"], ["Épaisseur", "De 2 à 18 mm selon le jour"], ["Rôle", "Accueille le blastocyste"]] },
  { n: "Myomètre", ch: "feminin", c: [["Organe", "Utérus"], ["Tissu", "Trois feuillets de muscle lisse"], ["Hormone", "Ocytocine"], ["Rôle", "Contractions de l'accouchement"]] },
  { n: "Ampoule de la trompe", ch: "feminin", c: [["Organe", "Trompe utérine"], ["Position", "Entre l'infundibulum et l'isthme"], ["Particularité", "Partie la plus longue et la plus large"], ["Rôle", "Siège normal de la fécondation"]] },
  { n: "Glaire cervicale", ch: "feminin", c: [["Lieu", "Col de l'utérus"], ["Quantité", "20 à 60 mL par jour"], ["Variation", "Plus fluide à l'ovulation"], ["Rôles", "Protection, énergie, capacitation"]] }
];
const PAQUETS = [["hormones", "Hormones", HORMONES], ["rein", "Rein et vessie", REIN], ["repro", "Reproduction", REPRO]];

/* Tri express : classements [élément, catégorie, précision] */
const CLASSES = [
  { id: "solub", ch: "hormones", t: "Lipo ou hydrosoluble", cats: ["Liposoluble", "Hydrosoluble"], l: [
      ["Cortisol", 0], ["Aldostérone", 0], ["Testostérone", 0], ["Œstrogènes", 0], ["Progestérone", 0], ["T3 et T4", 0, "Tyrosine et iode, mais liposolubles."], ["Monoxyde d'azote", 0],
      ["ADH", 1], ["Ocytocine", 1], ["Insuline", 1], ["Adrénaline", 1, "Aminée."], ["Mélatonine", 1, "Aminée, classée hydrosoluble dans le cours."], ["Prostaglandines", 1, "Eicosanoïdes."], ["Histamine", 1]] },
  { id: "endoexo", ch: "hormones", t: "Endocrine ou exocrine", cats: ["Endocrine", "Exocrine"], l: [
      ["Thyroïde", 0], ["Surrénales", 0], ["Parathyroïdes", 0], ["Hypophyse", 0], ["Îlot pancréatique", 0], ["Glande pinéale", 0],
      ["Glande salivaire", 1], ["Glande sudoripare", 1], ["Glande sébacée", 1], ["Acinus du pancréas", 1], ["Prostate", 1, "Sécrétion versée dans l'urètre."], ["Vésicule séminale", 1]] },
  { id: "origine", ch: "glandes", t: "Quelle partie libère l'hormone", cats: ["Adénohypophyse", "Neurohypophyse", "Surrénale"], l: [
      ["GH", 0], ["TSH", 0], ["FSH", 0], ["LH", 0], ["Prolactine", 0], ["ACTH", 0], ["ADH", 1, "Produite par l'hypothalamus."], ["Ocytocine", 1, "Produite par l'hypothalamus."],
      ["Aldostérone", 2, "Cortex."], ["Cortisol", 2, "Cortex."], ["Adrénaline", 2, "Médulla."], ["Noradrénaline", 2, "Médulla."]] },
  { id: "stimulus", ch: "action", t: "Quel type de stimulus", cats: ["Chimie du sang", "Autre hormone", "Système nerveux"], l: [
      ["Glycémie haute, insuline", 0], ["Calcémie basse, parathormone", 0], ["Glycémie basse, glucagon", 0], ["Calcémie haute, calcitonine", 0],
      ["ACTH, cortisol", 1], ["TSH, hormones thyroïdiennes", 1], ["LH, testostérone", 1], ["Angiotensine II, aldostérone", 1], ["FSH, œstrogènes", 1],
      ["Sympathique, adrénaline", 2], ["Étirement du col, ocytocine", 2, "Influx nerveux vers l'hypothalamus."]] },
  { id: "region", ch: "nephron", t: "Cortex ou médulla", cats: ["Cortex", "Médulla"], l: [
      ["Glomérule", 0], ["Capsule glomérulaire", 0], ["Tubule contourné proximal", 0], ["Tubule contourné distal", 0], ["Artères interlobulaires", 0], ["Colonnes rénales", 0, "Prolongements du cortex."],
      ["Pyramides", 1], ["Papille", 1], ["Pointe de l'anse du néphron", 1]] },
  { id: "segment", ch: "nephron", t: "Dans quel segment", cats: ["Proximal", "Anse", "Distal", "Collecteur"], l: [
      ["Tout le glucose réabsorbé", 0], ["Acides aminés réabsorbés", 0], ["Réabsorption massive", 0], ["Médicaments sécrétés", 0],
      ["Branche imperméable à l'eau", 1, "Branche ascendante."], ["Eau, puis sodium", 1, "Descendante, puis ascendante."],
      ["Aldostérone", 2], ["Na⁺ contre K⁺ ou H⁺", 2], ["Macula densa", 2], ["ADH", 3], ["Aquaporines", 3], ["Commun à plusieurs néphrons", 3]] },
  { id: "urine", ch: "miction", t: "Normal ou anormal dans l'urine", cats: ["Normal", "Anormal"], l: [
      ["Urée", 0], ["Acide urique", 0], ["Créatinine", 0], ["Ions Na⁺ et K⁺", 0], ["Ammoniac", 0], ["Eau, 95 %", 0],
      ["Glucose", 1], ["Protéines", 1], ["Lipides", 1, "Lipurie, toujours pathologique."], ["Globules rouges", 1], ["Globules blancs", 1], ["Bilirubine", 1], ["Hémoglobine", 1]] },
  { id: "phase", ch: "miction", t: "Remplissage ou miction", cats: ["Remplissage", "Miction"], l: [
      ["Sympathique", 0], ["Détrusor relâché", 0], ["Sphincter lisse contracté", 0], ["Sphincter externe contracté", 0], ["Phase statique", 0], ["Centre T11 à L3", 0],
      ["Parasympathique", 1], ["Détrusor contracté", 1], ["Sphincter lisse relâché", 1], ["Phase dynamique", 1], ["Centre S2-S3", 1]] },
  { id: "ploidie", ch: "spermato", t: "Diploïde ou haploïde", cats: ["Diploïde, 2n", "Haploïde, n"], l: [
      ["Spermatogonie", 0], ["Spermatocyte I", 0], ["Ovogonie", 0], ["Ovocyte I", 0], ["Zygote", 0], ["Cellule de Leydig", 0],
      ["Spermatocyte II", 1], ["Spermatide", 1], ["Spermatozoïde", 1], ["Ovocyte II", 1], ["Globule polaire", 1]] },
  { id: "annexes", ch: "masculin", t: "Quelle glande annexe", cats: ["Vésicules", "Prostate", "Bulbo-urétrales"], l: [
      ["Fructose", 0], ["60 % du sperme", 0], ["Conduit rejoint le déférent", 0], ["Liquide laiteux", 1], ["Légèrement acide", 1], ["25 % du sperme", 1], ["Traversée par l'urètre", 1],
      ["Mucus lubrifiant", 2], ["Glandes de Cowper", 2], ["Pendant l'excitation", 2]] },
  { id: "uterus", ch: "feminin", t: "Quelle tunique de l'utérus", cats: ["Périmétrium", "Myomètre", "Endomètre"], l: [
      ["Prolongement du péritoine", 0], ["Tunique externe", 0], ["Trois feuillets de muscle lisse", 1], ["Ocytocine", 1], ["Contractions", 1], ["Artères arquées", 1],
      ["Couche basale", 2], ["Couche fonctionnelle", 2], ["Artérioles spiralées", 2], ["Nidation", 2], ["Règles", 2]] },
  { id: "jours", ch: "cycle", t: "Quelle phase du cycle", cats: ["Menstruelle", "Préovulatoire", "Postovulatoire"], l: [
      ["J1 à J5", 0], ["Endomètre de 2 à 5 mm", 0], ["Artérioles spiralées contractées", 0], ["Flux de 50 à 150 mL", 0],
      ["J6 à J13", 1], ["Follicule dominant", 1], ["Endomètre reconstruit", 1], ["Durée variable", 1],
      ["J15 à J28", 2], ["Corps jaune", 2], ["Progestérone haute", 2], ["Endomètre de 12 à 18 mm", 2], ["Phase sécrétoire", 2]] },
  { id: "gamete", ch: "ovogenese", t: "Spermatogenèse ou ovogenèse", cats: ["Spermatogenèse", "Ovogenèse"], l: [
      ["Quatre gamètes par cellule", 0], ["Commence à la puberté", 0], ["Se poursuit jusqu'au décès", 0], ["Durée de 65 à 75 jours", 0], ["Cellules de Sertoli", 0],
      ["Un seul gamète par cellule", 1], ["Commence avant la naissance", 1], ["Arrêt en prophase I", 1], ["Globules polaires", 1], ["Se termine à la fécondation", 1], ["Zone pellucide", 1]] }
];
const PAIRES = [
  { id: "effet", cols: ["Hormone", "Effet"], ch: "glandes", t: "Hormone et effet", l: [["ADH", "Garde l'eau"], ["Aldostérone", "Garde le sodium"], ["Insuline", "Abaisse la glycémie"], ["Glucagon", "Élève la glycémie"], ["Parathormone", "Élève la calcémie"], ["Calcitonine", "Abaisse la calcémie"], ["Ocytocine", "Contracte l'utérus"], ["Prolactine", "Production du lait"], ["EPO", "Globules rouges"], ["Mélatonine", "Rythme veille-sommeil"]] },
  { id: "glande", cols: ["Hormone", "Source"], ch: "glandes", t: "Hormone et source", l: [["ADH", "Hypothalamus"], ["GH", "Adénohypophyse"], ["Aldostérone", "Corticosurrénale"], ["Adrénaline", "Médullosurrénale"], ["T3 et T4", "Follicules de la thyroïde"], ["Insuline", "Cellules bêta"], ["EPO", "Cortex rénal"], ["Testostérone", "Cellules de Leydig"], ["Progestérone", "Corps jaune"], ["hCG", "Embryon, puis placenta"]] },
  { id: "tropes", cols: ["Cellule", "Hormone"], ch: "glandes", t: "Cellules de l'adénohypophyse", l: [["Somatotropes", "GH"], ["Lactotropes", "Prolactine"], ["Thyréotropes", "TSH"], ["Gonadotropes", "FSH et LH"], ["Corticotropes", "ACTH"], ["Neurones de l'hypothalamus", "ADH et ocytocine"]] },
  { id: "segments", cols: ["Segment", "Fonction"], ch: "nephron", t: "Segment et fonction", l: [["Corpuscule rénal", "Filtration"], ["Tubule proximal", "Réabsorption massive"], ["Branche descendante", "Sortie d'eau"], ["Branche ascendante", "Sortie de sodium"], ["Tubule distal", "Aldostérone"], ["Tubule collecteur", "ADH"]] },
  { id: "chiffrein", cols: ["Repère", "Valeur"], ch: "rein", t: "Le rein en chiffres", l: [["Débit sanguin rénal", "1 200 mL/min"], ["Part du débit cardiaque", "20 à 25 %"], ["Masse des deux reins", "0,5 % du corps"], ["Situation", "T12 à L3"], ["Pyramides", "8 à 18"], ["Fraction de filtration", "20 %"], ["Urine par jour", "1 à 2 L"], ["Miction", "200 à 400 mL"]] },
  { id: "dechets", cols: ["Déchet", "Origine"], ch: "fonctions", t: "Déchet et origine", l: [["Urée", "Acides aminés"], ["Acide urique", "Acides nucléiques"], ["Créatinine", "Créatine des muscles"], ["Bilirubine", "Hémoglobine"], ["Urobiline", "Bilirubine transformée"], ["Médicaments", "Substances étrangères"]] },
  { id: "chiffhomme", cols: ["Repère", "Valeur"], ch: "spermato", t: "L'homme en chiffres", l: [["Spermatogenèse", "65 à 75 jours"], ["Production par jour", "300 millions"], ["Volume d'un éjaculat", "2,5 à 5 mL"], ["Concentration", "50 à 150 millions/mL"], ["pH du sperme", "7,2 à 7,7"], ["Survie chez la femme", "48 à 72 h"], ["Conduit de l'épididyme", "6 m"], ["Conduit déférent", "45 cm"]] },
  { id: "chifffemme", cols: ["Repère", "Valeur"], ch: "cycle", t: "La femme en chiffres", l: [["Durée du cycle", "28 jours"], ["Ovulation", "J14"], ["Phase postovulatoire", "14 jours"], ["Ovocytes I à la puberté", "40 000"], ["Ovulations dans la vie", "400"], ["Fenêtre de fécondation", "24 h"], ["Arrivée dans l'utérus", "6 à 7 jours"], ["Follicule mûr", "Plus de 20 mm"], ["Flux menstruel", "50 à 150 mL"]] },
  { id: "cyclehor", cols: ["Hormone", "Rôle"], ch: "cycle", t: "Hormones du cycle", l: [["FSH", "Croissance des follicules"], ["LH", "Ovulation"], ["Œstrogènes", "Développement des seins"], ["Progestérone", "Maintien de l'endomètre"], ["Relaxine", "Myomètre relâché"], ["Inhibine", "FSH freinée"], ["hCG", "Corps jaune maintenu"]] }
];
/* Vrai ou faux : { ch, s: phrase, v: vraie ou non, c: correction si fausse, e } */
const CHASSE = [
  { ch: "hormones", s: "Une hormone agit sur toutes les cellules que le sang atteint.", v: 0, c: "Seulement sur les cellules cibles, qui possèdent ses récepteurs." },
  { ch: "hormones", s: "Les hormones thyroïdiennes sont liposolubles sans être des stéroïdes.", v: 1, c: "Elles viennent de la tyrosine et de l'iode." },
  { ch: "hormones", s: "Une glande endocrine verse son produit par un conduit.", v: 0, c: "Sans conduit : liquide interstitiel, puis sang." },
  { ch: "hormones", s: "Une hormone liposoluble circule surtout liée à une protéine de transport.", v: 1, c: "Fraction libre : 0,1 à 10 %." },
  { ch: "action", s: "Une hormone hydrosoluble entre dans le noyau de la cellule cible.", v: 0, c: "Elle se lie à un récepteur de la membrane, puis un second messager agit." },
  { ch: "action", s: "Insuline et glucagon ont un effet antagoniste.", v: 1, c: "L'une abaisse la glycémie, l'autre l'élève." },
  { ch: "action", s: "La plupart des hormones sont réglées par rétroactivation.", v: 0, c: "Par rétro-inhibition." },
  { ch: "glandes", s: "La neurohypophyse fabrique l'ADH.", v: 0, c: "L'hypothalamus la fabrique, la neurohypophyse la libère." },
  { ch: "glandes", s: "Les cellules gonadotropes sécrètent la FSH et la LH.", v: 1, c: "" },
  { ch: "glandes", s: "La médullosurrénale sécrète l'aldostérone.", v: 0, c: "C'est la corticosurrénale." },
  { ch: "rein", s: "Le rein droit est un peu plus bas que le gauche.", v: 1, c: "À cause du foie." },
  { ch: "rein", s: "Les artères interlobulaires passent entre les pyramides.", v: 0, c: "Ce sont les interlobaires ; les interlobulaires sont dans le cortex." },
  { ch: "rein", s: "Les reins reçoivent 20 à 25 % du débit cardiaque de repos.", v: 1, c: "Pour 0,5 % de la masse du corps." },
  { ch: "nephron", s: "Tout le glucose filtré est normalement réabsorbé dans le tubule proximal.", v: 1, c: "" },
  { ch: "nephron", s: "La branche ascendante de l'anse laisse sortir l'eau.", v: 0, c: "Elle est imperméable à l'eau : seul le sel sort." },
  { ch: "nephron", s: "L'ADH agit sur le tubule collecteur.", v: 1, c: "Elle le rend perméable à l'eau." },
  { ch: "fonctions", s: "La rénine est produite par le foie.", v: 0, c: "Par le rein ; le foie produit l'angiotensinogène." },
  { ch: "fonctions", s: "L'angiotensine II stimule la sécrétion d'aldostérone.", v: 1, c: "Elle provoque aussi une vasoconstriction." },
  { ch: "miction", s: "Le système sympathique contracte le détrusor.", v: 0, c: "Il le relâche ; le parasympathique le contracte." },
  { ch: "miction", s: "Des lipides dans l'urine sont toujours pathologiques.", v: 1, c: "" },
  { ch: "masculin", s: "La maturation des spermatozoïdes se termine dans la prostate.", v: 0, c: "Dans l'épididyme." },
  { ch: "masculin", s: "Le liquide des vésicules séminales est alcalin et riche en fructose.", v: 1, c: "" },
  { ch: "spermato", s: "Les cellules de Leydig sont dans la paroi du tubule séminifère.", v: 0, c: "Entre les tubules : cellules interstitielles." },
  { ch: "spermato", s: "Un spermatocyte I donne quatre spermatozoïdes.", v: 1, c: "" },
  { ch: "feminin", s: "La couche basale de l'endomètre est éliminée pendant les règles.", v: 0, c: "C'est la couche fonctionnelle ; la couche basale est permanente." },
  { ch: "feminin", s: "La fécondation a normalement lieu dans l'ampoule de la trompe.", v: 1, c: "" },
  { ch: "ovogenese", s: "L'ovogenèse commence à la puberté.", v: 0, c: "Avant la naissance ; elle reprend à la puberté." },
  { ch: "ovogenese", s: "L'ovocyte II termine sa méiose à la fécondation.", v: 1, c: "Il attend en métaphase II." },
  { ch: "cycle", s: "L'hCG est sécrétée à chaque cycle.", v: 0, c: "Seulement en cas de grossesse." },
  { ch: "cycle", s: "Le premier jour des règles est le premier jour du cycle.", v: 1, c: "" },
  { ch: "cycle", s: "La phase postovulatoire est la plus variable.", v: 0, c: "C'est la phase préovulatoire ; la postovulatoire dure environ 14 jours." }
];

/* Réponse à trous : { r: réponse d'annale, k: mots-clés } → morceaux de texte et trous [{ t }] ou [{ i, m }] ; un trou = un mot-clé
   présent dans la réponse, étendu au mot entier. Au plus « max » trous. */
const plat = (s) => [...s].map((c) => c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()).join("");
function trouer(r, k, max) {
  const p = plat(r), pris = [];
  const essai = (v) => {
    const x = plat(v);
    let i = p.indexOf(x);
    while (i >= 0) {
      let a = i, b = i + x.length;
      const court = x.length <= 4;
      while (a > 0 && /[\p{L}\p{N}-]/u.test(p[a - 1])) a--;
      while (b < p.length && /[\p{L}\p{N}⁺⁻]/u.test(p[b])) b++;
      if (!(court && (a < i || b > i + x.length + 1)) && !pris.some(([c, d]) => a < d && b > c)) { pris.push([a, b]); return true; }
      i = p.indexOf(x, i + 1);
    }
    return false;
  };
  for (const m of k) {
    const n = /^(\d):(.*)$/.exec(m);
    if (n) for (const it of n[2].split("|")) it.split("/").some(essai);
    else m.split("|").some(essai);
  }
  let l = pris.filter(([a, b]) => b - a > 1).sort((x, y) => x[0] - y[0]);
  while (l.length > max) l.splice(Math.floor(Math.random() * l.length), 1);
  const out = [];
  let q = 0;
  l.forEach(([a, b]) => { if (a > q) out.push({ t: r.slice(q, a) }); out.push({ m: r.slice(a, b) }); q = b; });
  if (q < r.length) out.push({ t: r.slice(q) });
  return out;
}

/* Schémas des fiches tirés des mêmes données : chaque trajet sur la carte des étages, stations numérotées et légende en liste ;
   schéma de principe, pas un dessin anatomique. Enregistrés dans H.schemas avant l'affichage. */
(function () {
  if (!H.schemas) return;
  const e = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const W = 340, DY = 8;
  for (const v of TRAJETS) {
    /* échelle verticale plus grande quand les stations sont nombreuses : les numéros restent séparés */
    const KY = v.n.length > 8 ? 0.98 : 0.8, HT = Math.round(330 * KY + DY + 6), Y = (y) => Math.round((y * KY + DY) * 10) / 10;
    const bandes = v.niv.map(([t, y], i) => {
      const y0 = i ? (v.niv[i - 1][1] + y) / 2 : 0, y1 = i < v.niv.length - 1 ? (y + v.niv[i + 1][1]) / 2 : 334;
      return `<rect class="cb${i % 2 ? " imp" : ""}" x="0" y="${Y(y0)}" width="${W}" height="${Math.round((y1 - y0) * KY * 10) / 10}"/><text class="cn" x="8" y="${Y(y) + 4}">${e(t)}</text>`;
    }).join("");
    const p = v.n.map((x) => [x[1], Y(x[2])]);
    const trace = `<polyline class="tr tr-${v.cl}" points="${p.map((q) => q.join(",")).join(" ")}"/>` + p.map((q, i) => `<g class="nn nn-${v.cl}"><circle cx="${q[0]}" cy="${q[1]}" r="8"/><text x="${q[0]}" y="${q[1] + 3.6}">${i + 1}</text></g>`).join("");
    H.schemas["traj-" + v.id] = { l: v.t + " : " + v.sens.charAt(0).toLowerCase() + v.sens.slice(1) + ". Schéma de principe.",
      svg: `<div class="jx-carte fc"><svg class="jx-carte-svg" viewBox="0 0 ${W} ${HT}" role="img" aria-label="${e(v.t)}">${bandes}${trace}</svg></div><ol class="fc-leg fc-${v.cl}">${v.n.map((x) => `<li>${e(x[0])}</li>`).join("")}</ol>` };
  }
})();

/* ---------- moteur ---------- */
window.creerJeux = function (o) {
const { $, esc, pl, shuf, toast, vibrer, sansAccent, S, save, vu, lier } = o;
const P = H.planches;
const animOk = () => document.documentElement.dataset.anim !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
let G = null; // partie en cours
/* clavier du téléphone : la planche collée en haut rétrécit à la hauteur visible (--vvh) et le champ reste à l'écran */
if (window.visualViewport && !window.__vvJeux) {
  window.__vvJeux = 1;
  const vv = window.visualViewport;
  vv.addEventListener("resize", () => {
    document.documentElement.style.setProperty("--vvh", vv.height + "px");
    const a = document.activeElement;
    if (a && a.closest && a.closest(".jx-saisie")) requestAnimationFrame(() => {
      const bas = vv.offsetTop + vv.height - 12, f = a.closest(".jx-saisie").getBoundingClientRect();
      if (f.bottom > bas) scrollBy(0, Math.min(f.bottom - bas, f.top - vv.offsetTop - 60));
    });
  });
}
let niveau = "f";
try { const n = localStorage.getItem("physio-endoc-niveau"); if (/^[fmd]$/.test(n || "")) niveau = n; } catch (e) {}
const NIV = { f: "Facile", m: "Moyen", d: "Difficile" };
const AIDE_NIV = { f: "Étiquettes à placer : toucher une étiquette, puis sa case (ou l'inverse).", m: "Sans étiquettes : toucher une case affiche son nom, puis indiquer Su ou Pas su.", d: "Écrire le nom de chaque case ; accents, articles et petites fautes de frappe tolérés." };

/* réponse écrite : la cible dont un nom correspond le mieux (nom exact, faute de frappe, nom contenu dans la réponse) ; ex aequo = ambigu */
const VIDES = /\b(le|la|les|l|du|de|des|d|un|une|et|au|aux|en)\b/g;
/* abréviations courantes des copies : « bras ant », « corne post », « lat. »… */
const ABREV = { ant: "anterieur", post: "posterieur", sup: "superieur", inf: "inferieur", lat: "lateral", med: "medial", ext: "externe", int: "interne" };
const norm = (s) => sansAccent(s).replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, " ").replace(VIDES, " ").replace(/\b(ant|post|sup|inf|lat|med|ext|int)\b/g, (a) => ABREV[a]).replace(/\s+/g, " ").trim();
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[b.length];
}
const FORMES = new WeakMap();
function formesDe(c) {
  if (!FORMES.has(c)) {
    const n = c.n, l = [n, n.replace(/\s*\([^)]*\)/g, ""), ...(n.match(/\(([^)]*)\)/g) || []).map((x) => x.slice(1, -1)), ...(c.a || [])];
    FORMES.set(c, [...new Set(l.map(norm).filter(Boolean))]);
  }
  return FORMES.get(c);
}
function score(x, f) {
  if (x === f) return 3000 + f.length;
  const tol = f.length >= 10 ? 2 : f.length >= 5 ? 1 : 0;
  if (tol) { const d = lev(x, f); if (d <= tol) return 2000 + f.length - d; }
  if (f.length >= 4 && (" " + x + " ").includes(" " + f + " ")) return 1000 + f.length;
  return 0;
}
function meilleure(t, cibles, seul) {
  const x = norm(t);
  if (!x) return -1;
  let b = 0, ids = [];
  cibles.forEach((c, i) => {
    if (seul && !seul.includes(i)) return;
    const s = Math.max(0, ...formesDe(c).map((f) => score(x, f)));
    if (s > b) { b = s; ids = [i]; } else if (s && s === b) ids.push(i);
  });
  return ids.length === 1 ? ids[0] : -1;
}
const correspond = (t, cibles, i, seul) => meilleure(t, cibles, seul) === i;

/* case d'une planche la plus proche du point touché (case ou point visé), dans un rayon d'environ 26 unités du schéma */
function caseProche(svg, e, p, ok) {
  const m = svg.getScreenCTM && svg.getScreenCTM();
  if (!m || !e.clientX && !e.clientY) return -1;
  const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  let best = -1, dmin = Infinity;
  p.cibles.forEach((c, i) => {
    if (ok && !ok(i)) return;
    const d = Math.min(Math.hypot(pt.x - c.c[0], pt.y - c.c[1]), 1.4 * Math.hypot(pt.x - c.p[0], pt.y - c.p[1]));
    if (d < dmin) { dmin = d; best = i; }
  });
  return dmin <= 26 ? best : -1;
}


/* résultats : b = meilleur pourcentage, p = record de points (jeux à points) */
function noter(k, pct, pts) {
  const e = S.j[k] || { b: 0, n: 0, d: "" };
  e.b = Math.max(e.b, Math.round(pct)); e.n++; e.d = new Date().toLocaleDateString("sv-SE");
  if (pts != null) e.p = Math.max(e.p || 0, Math.round(pts));
  S.j[k] = e;
  save();
  try { if (window.Compte) window.Compte.noterActivite(); } catch (x) {}
  return e;
}
const meilleur = (k) => (S.j[k] ? S.j[k].b : null);
const recordDe = (k) => (S.j[k] && S.j[k].p ? S.j[k].p : null);
const resultat = (k) => (recordDe(k) != null ? recordDe(k) + " pts" : meilleur(k) != null ? meilleur(k) + " %" : "");
const badge = (k) => (resultat(k) ? `<span class="jx-best" title="Meilleur résultat">${resultat(k)}</span>` : "");

/* icônes au trait des jeux */
const ICO = {
  route: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M8 5h6.5a3 3 0 0 1 0 6h-5a3 3 0 0 0 0 6H16"/>',
  goutte: '<path d="M12 3.2s6 6.3 6 10.8a6 6 0 0 1-12 0c0-4.5 6-10.8 6-10.8z"/>',
  cible: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.6"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
  question: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1.1.9-1.1 1.6v.6"/><path d="M12 17.2v.1"/>',
  tri: '<path d="M4 13l2.4-8h11.2L20 13"/><path d="M4 13v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5h-5l-1 2h-4l-1-2z"/>',
  cartes: '<rect x="3" y="7" width="11" height="14" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/>',
  chrono: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 2.4M9.5 2.5h5M18.5 6.5l1.5-1.5"/>',
  lettres: '<rect x="2.5" y="6" width="5.6" height="8" rx="1.2"/><rect x="9.2" y="6" width="5.6" height="8" rx="1.2"/><path d="M16.4 16.5h5.1M2.5 18.5h12.3"/>',
  coeur: '<path d="M12 20.3s-7.6-4.5-7.6-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.7c0 5.7-7.6 10.2-7.6 10.2z"/>',
  trous: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11"/><rect x="7.6" y="10.1" width="3" height="3.8" rx="1"/><path d="M18 18h2"/>',
  jauge: '<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l3.6-5"/><circle cx="12" cy="16" r="1.4"/><path d="M4 20h16"/>',
  etoile: '<path d="M12 3.3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.7l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>'
};
const icone = (k, cl) => `<svg class="${cl || "jx-ico"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;

/* ---------- menu ---------- */
function vueJeux(arg) {
  const h = $("v-jeux");
  if (arg && arg[0] === "pl" && P[arg[1]] && vu(P[arg[1]].ch)) {
    history.replaceState(null, "", "#jeux");
    legender(arg[1], niveau);
    return;
  }
  if (G) { rendre(); return; }
  h.innerHTML = menu();
}
const puce = (act, v, t, k) => `<button type="button" class="jx-chip" data-act="${act}" data-v="${v}">${esc(t)}${resultat(k) ? `<small>${resultat(k)}</small>` : ""}</button>`;
/* carte d'un jeu : icône, titre, règle en une ligne ; un seul paquet = toute la carte se touche, plusieurs = une puce par paquet */
function carteJeu(ic, titre, regle, o) {
  const tete = `<span class="jx-g-ic" aria-hidden="true">${icone(ic)}</span><span class="jx-g-t"><b>${titre}</b><small>${regle}</small></span>`;
  if (o.paquets) return o.paquets.length ? `<div class="jx-g jx-g-p"><div class="jx-g-h">${tete}</div><div class="jx-chips">${o.paquets.map(([v, t, k]) => puce(o.act, v, t, k)).join("")}</div></div>` : "";
  return `<button type="button" class="jx-g" data-act="${o.act}"${o.v ? ` data-v="${o.v}"` : ""}><span class="jx-g-h">${tete}</span>${badge(o.k)}</button>`;
}
const section = (id, titre, sous, corps) => (corps ? `<section class="jx-sec" aria-labelledby="${id}"><h3 id="${id}">${titre}</h3>${sous ? `<p class="sub">${sous}</p>` : ""}<div class="jx-gs">${corps}</div></section>` : "");
function menu() {
  const pls = Object.values(P).filter((p) => vu(p.ch));
  const n = Object.values(S.j).reduce((s, e) => s + (e.n || 0), 0);
  const traj = (f) => TRAJETS.filter((x) => x.fam === f && vu(x.ch)).map((x) => [x.id, x.t, "traj:" + x.id]);
  const tris = CLASSES.filter((c) => vu(c.ch)), mems = PAIRES.filter((c) => vu(c.ch));
  const quis = PAQUETS.filter(([, , l]) => l.filter((x) => vu(x.ch)).length >= 6);
  const themes = Object.entries(H.themes).filter(([k]) => casTrous(k).length >= 3);
  return `<div class="fhead"><h2>Jeux</h2><p>${n ? pl(n, "partie jouée", "parties jouées") + " · record gardé pour chaque jeu" : "Onze jeux · record gardé pour chacun"}</p></div>
  ${pls.length ? `<section class="jx-sec" id="jx-schemas" aria-labelledby="jx-t1"><div class="jx-sec-t"><h3 id="jx-t1">Schémas à légender</h3>
    <div class="seg" role="group" aria-label="Niveau">${Object.entries(NIV).map(([k, t]) => `<button type="button" data-act="j-niv" data-v="${k}" aria-pressed="${niveau === k}">${t}</button>`).join("")}</div></div>
    <p class="aide">${AIDE_NIV[niveau]}</p>
    <ul class="jx-pls">${pls.map((p) => `<li id="jx-pl-${p.id}"><button type="button" class="jx-pl" data-act="j-leg" data-id="${p.id}"><span class="jx-mini" aria-hidden="true"><img src="${p.img[0]}" alt="" loading="lazy" decoding="async"></span><span class="jx-pl-t"><b>${esc(p.t)}</b><small>${pl(p.cibles.length, "repère")}</small></span>${badge("leg-" + niveau + ":" + p.id)}</button><button type="button" class="jx-rep" data-act="j-rep" data-id="${p.id}" aria-label="Repérer : ${esc(p.t)}">${icone("cible")}<span>Repérer</span>${meilleur("rep:" + p.id) != null ? `<small>${meilleur("rep:" + p.id)} %</small>` : ""}</button></li>`).join("")}</ul>
    <button class="jx-tout" type="button" data-act="j-rep-tout"><span class="jx-g-ic" aria-hidden="true">${icone("cible")}</span><span class="jx-g-t"><b>Repérer sur tous les schémas</b><small>12 questions tirées de toutes les planches${meilleur("rep:tout") != null ? " · meilleur résultat " + meilleur("rep:tout") + " %" : ""}</small></span></button>
    </section>` : ""}
  ${section("jx-t2", "Annales et raisonnement", "", carteJeu("trous", "Réponse à trous", "Replacer les mots-clés dans les réponses d'annales", { act: "j-trous", paquets: themes.map(([k, t]) => [k, t, "trous:" + k]) })
    + carteJeu("question", "Qui suis-je ?", "Des indices un à un : trouver le plus tôt possible", { act: "j-qui", paquets: quis.map(([v, t]) => [v, t, "qui:" + v]) })
    + (REGUL.filter((x) => vu(x.ch)).length >= 6 ? carteJeu("jauge", "Régulation express", "Une valeur sort de la normale : 15 secondes pour prévoir la réponse du corps", { act: "j-reg", k: "reg" }) : ""))}
  ${section("jx-t3", "Parcours", "", carteJeu("goutte", "Trajets", "Du sang, du filtrat, des gamètes : choisir la station suivante", { act: "j-traj", paquets: traj("tra") })
    + carteJeu("route", "Chaînes de commande", "Hormones, miction, cycle : remettre les étapes dans l'ordre", { act: "j-traj", paquets: traj("cha") }))}
  ${section("jx-t4", "Défis rapides", "", carteJeu("tri", "Tri express", "Ranger chaque carte avant qu'elle ne tombe", { act: "j-tri", paquets: tris.map((x) => [x.id, x.t, "tri:" + x.id]) })
    + carteJeu("cartes", "Memory", "Retourner les cartes deux par deux et retrouver les paires", { act: "j-mem", paquets: mems.map((x) => [x.id, x.t, "mem:" + x.id]) })
    + carteJeu("chrono", "Vrai ou faux chrono", "Soixante secondes pour un maximum de bonnes réponses", { act: "j-vf", k: "vf" })
    + carteJeu("lettres", "Mot mystère", "Retrouver le terme du lexique, lettre par lettre", { act: "j-mot", k: "mot" }))}`;
}

/* ---------- partie : en-tête, vies, points, chrono, fin ---------- */
function tete(titre, sous, prog) {
  return `<div class="jx-tete"><button class="ib" type="button" data-act="j-quitter" aria-label="Retour aux jeux"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="jx-tt"><b>${titre}</b>${sous ? `<small>${sous}</small>` : ""}</div><span class="jx-prog" id="jx-prog">${prog || ""}</span></div>`;
}
const consigne = (t) => `<p class="sub jx-consigne">${t}</p>`;
/* bandeau de jeu : vies (cœurs), points ; chrono en barre si la partie est minutée */
function hud() {
  const vies = G.max ? `<span class="jx-vies" role="img" aria-label="${pl(G.vies, "vie")} sur ${G.max}">${Array.from({ length: G.max }, (_, i) => icone("coeur", i < G.vies ? "on" : "")).join("")}</span>` : "<span></span>";
  return `<div class="jx-hud" id="jx-hud">${vies}<span class="jx-hud-d">${G.minute ? `<span class="jx-chr" id="jx-sec" aria-hidden="true"></span>` : ""}<span class="jx-pts" id="jx-pts"><b>${G.pts}</b> pts</span></span></div>${G.minute ? `<div class="jx-temps" id="jx-temps" role="timer" aria-label="Temps restant"><i></i></div>` : ""}`;
}
/* état seulement : l'affichage suit (rendre ou majHud), puis l'effet (plus, choc) */
function gagner(n) { G.pts += n; }
function perdre() { if (G.max) G.vies = Math.max(0, G.vies - 1); }
function majHud() { const h = $("jx-hud"); if (h) h.outerHTML = hud().replace(/<div class="jx-temps"[\s\S]*$/, ""); }
function plus(n) { if (!n || !animOk()) return; const p = $("jx-pts"); if (p) p.insertAdjacentHTML("beforeend", `<span class="jx-plus" aria-hidden="true">+${n}</span>`); }
function choc() { const v = document.querySelector("#v-jeux .jx-vies"); if (v && animOk()) { v.classList.remove("choc"); void v.offsetWidth; v.classList.add("choc"); } }
/* chrono d'une partie : barre qui se vide (et secondes) ; arrêté à chaque réponse, au départ du jeu ou à la fin */
let tFin = 0, tTic = 0;
const reste = () => (G && G.tFin ? Math.max(0, G.tFin - Date.now()) : 0);
function lancerChrono(ms, fini) {
  arreterChrono();
  G.tTotal = ms; G.tFin = Date.now() + ms;
  const g = G;
  tFin = setTimeout(() => { if (G === g && G.tFin) { G.tFin = 0; clearInterval(tTic); fini(); } }, ms);
  tTic = setInterval(() => majChrono(false), 250);
  majChrono(true);
}
function arreterChrono() {
  clearTimeout(tFin); clearInterval(tTic);
  if (!G) return;
  const b = document.querySelector("#jx-temps i");
  if (b && G.tTotal) { b.style.transition = "none"; b.style.transform = `scaleX(${reste() / G.tTotal})`; }
  G.tFin = 0;
}
function majChrono(depart) {
  if (!G || !G.tFin) return;
  const r = reste(), s = $("jx-sec"), b = document.querySelector("#jx-temps i");
  if (s) s.textContent = Math.ceil(r / 1000) + " s";
  if (b && (depart || !b.dataset.on)) {
    b.style.transition = "none"; b.style.transform = `scaleX(${r / G.tTotal})`; void b.offsetWidth;
    b.style.transition = `transform ${r}ms linear`; b.style.transform = "scaleX(0)"; b.dataset.on = "1";
  }
  if (b) b.parentElement.classList.toggle("fin", r < G.tTotal * 0.25);
}
/* écran d'accueil d'un jeu minuté : la règle d'abord, le chrono ne part qu'au bouton */
const intro = (regles) => `<div class="jx-intro"><ul>${regles.map(([ic, t]) => `<li>${icone(ic)}<span>${t}</span></li>`).join("")}</ul><button class="btn btn-primary jx-go" type="button" data-act="j-go">Commencer</button></div>`;
const etoiles = (pct) => { const n = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0; return `<p class="jx-etoiles" role="img" aria-label="${n} étoile${n > 1 ? "s" : ""} sur 3">${[0, 1, 2].map((i) => icone("etoile", i < n ? "on" : "")).join("")}</p>`; };
/* fin de partie : résultat noté une seule fois (la fin peut être redessinée), sauf pour une reprise des erreurs ;
   o = { titre, big, note, autres, pts (jeux à points), pct } ; G.faux = erreurs [{ q, r }] listées à reprendre */
function fin(bons, total, k, o) {
  if (G.finHtml) return G.finHtml;
  o = o || {};
  arreterChrono();
  const pct = o.pct != null ? o.pct : total ? (100 * bons) / total : 0;
  const avant = recordDe(k), e = G.reprise ? null : noter(k, pct, o.pts);
  if (G.reprise) try { if (window.Compte) window.Compte.noterActivite(); } catch (x) {}
  G.fini = true;
  const faux = G.faux || [], record = e && o.pts != null && o.pts > 0 && (avant == null || o.pts > avant);
  const liste = faux.length ? `<div class="jx-arep"><h4>À reprendre</h4><ul>${faux.map((x) => `<li><span>${esc(x.q)}</span><b>${esc(x.r)}</b></li>`).join("")}</ul></div>` : "";
  const repr = faux.length && G.reprenable ? `<button class="btn btn-primary" type="button" data-act="j-reprendre">Reprendre les erreurs</button>` : "";
  G.finHtml = `<div class="jx-fin" role="status"><h3>${o.titre || (G.reprise ? "Reprise terminée" : "Partie terminée")}</h3>${o.pts != null || o.etoiles ? etoiles(pct) : ""}<p class="big">${o.big || (o.pts != null ? `${o.pts}<small> pts</small>` : `${bons}<small> / ${total}</small>`)}</p>${record ? `<p class="jx-record">Nouveau record</p>` : ""}<p class="sub">${o.note ? o.note + " " : ""}${Math.round(pct)} %${e ? (o.pts != null ? ` · record : ${e.p} pts` : ` · meilleur résultat : ${e.b} %`) : " · reprise non comptée"}</p>${liste}<div class="btns">${repr}<button class="btn${repr ? "" : " btn-primary"}" type="button" data-act="j-rejouer">${G.reprise ? "Partie complète" : "Rejouer"}</button>${o.autres || ""}<button class="btn" type="button" data-act="j-quitter">Autres jeux</button></div></div>`;
  return G.finHtml;
}
function rendre() {
  const h = $("v-jeux");
  if (!G) { h.innerHTML = menu(); return; }
  h.innerHTML = `<div class="jx-jeu jeu-${G.k}">${({ leg: corpsLeg, rep: corpsRep, trous: corpsTrous, traj: corpsTraj, reg: corpsReg, qui: corpsQui, tri: corpsTri, mem: corpsMem, vf: corpsVf, mot: corpsMot })[G.k]()}</div>`;
  apresRendu();
  if (G && G.tFin) majChrono(true);
  if (lier) lier(h);
}
function apresRendu() {
  const sv = document.querySelector("#v-jeux .pl-svg");
  if (sv) sv.querySelectorAll(".pl-c").forEach((g, k) => { if (g.classList.contains("pl-off")) return; g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", "Case " + (g.textContent.trim() || k + 1)); });
}
const svgJeu = () => document.querySelector("#v-jeux .pl-svg");
function msg(t) { const m = $("jx-msg"); if (m) m.innerHTML = t; }
function flash(i, cl) {
  const sv = svgJeu(); if (!sv) return;
  sv.querySelectorAll(`[data-i="${i}"]`).forEach((g) => { g.classList.remove(cl); g.getBoundingClientRect(); g.classList.add(cl); setTimeout(() => g.classList.remove(cl), cl === "indice" ? 2400 : 700); });
}
const credit = () => ""; // crédits : À propos ▸ Contenus seulement
const montrerFb = () => { const fb = document.querySelector("#v-jeux .fb"); if (fb) fb.scrollIntoView({ block: "nearest", behavior: animOk() ? "smooth" : "auto" }); };

/* ---------- 1. schémas à légender ---------- */
function legender(id, niv) {
  const p = P[id], rang = H.ordrePlanche(id);
  G = { k: "leg", niv, id, p, rang, etat: {}, sel: null, cas: null, essais: {}, premier: 0, err: 0, pool: shuf(p.cibles.map((_, i) => i)), pos: 0, cour: null, dernier: null, saisies: {} };
  rendre();
  if (niv === "d") { const s = $("jx-saisie"); if (s && matchMedia("(pointer: fine)").matches) s.focus({ preventScroll: true }); }
}
const numDe = (p, rang) => (i) => (p.sym ? p.sym[i] : String(rang.indexOf(i) + 1));
const nom = (i) => esc(G.p.cibles[i].n);
function classeLeg(i) {
  const e = G.etat[i];
  if (G.niv === "f") return e === "ok" ? "ok" : G.cas === i ? "sel" : "";
  if (G.niv === "m") return (e === "s" ? "ok" : e === "p" ? "ko" : e === "r" ? "rev" : "") + (G.cour === i ? " on" : "");
  return (e === "ok" ? "ok" : e === "ko" ? "ko" : "") + (!G.fini && G.rang[G.pos] === i ? " cour on" : "");
}
function corpsLeg() {
  const p = G.p, num = numDe(p, G.rang), n = p.cibles.length;
  const fig = `<div class="jx-fig">${H.svgPlanche(p.id, { classe: classeLeg, num })}</div>`;
  return tete(esc(p.t), NIV[G.niv], progLeg()) + `<div class="jx-zone">${fig}<div class="jx-panneau"><p class="jx-msg" id="jx-msg" aria-live="polite">${msgLeg()}</p>${G.niv === "f" ? poolHtml() : G.niv === "m" ? revHtml() : formHtml() + retourHtml()}<div id="jx-fin">${G.fini ? finLeg() : ""}</div></div></div>${listeLeg(num, n)}${credit(p)}`;
}
function progLeg() {
  const n = G.p.cibles.length, e = Object.values(G.etat);
  if (G.niv === "f") return e.filter((x) => x === "ok").length + " / " + n;
  if (G.niv === "m") return e.filter((x) => x === "s" || x === "p").length + " / " + n;
  return Math.min(G.pos, n) + " / " + n;
}
function msgLeg() {
  if (G.fini) return "Schéma complet.";
  if (G.niv === "f") return G.sel != null ? `« ${nom(G.sel)} » : toucher sa case.` : G.cas != null ? `Case ${numDe(G.p, G.rang)(G.cas)} : choisir son étiquette.` : "Toucher une étiquette, puis sa case.";
  if (G.niv === "m") return G.cour == null ? "Toucher une case pour afficher son nom." : "";
  return "";
}
const poolHtml = () => `<div class="jx-pool" id="jx-pool" role="group" aria-label="Étiquettes">${G.pool.filter((i) => G.etat[i] !== "ok").map((i) => `<button type="button" class="jx-et" data-act="j-et" data-i="${i}" aria-pressed="${G.sel === i}">${nom(i)}</button>`).join("")}</div>`;
function revHtml() {
  const i = G.cour, num = numDe(G.p, G.rang);
  const e = i == null ? "" : G.etat[i];
  return `<div class="jx-rev" id="jx-rev">${i == null ? "" : `<p class="jx-rev-n"><span class="pl-n">${esc(num(i))}</span><b>${nom(i)}</b></p><div class="juge2"><button class="btn" type="button" data-act="j-juge" data-v="p" aria-pressed="${e === "p"}">Pas su</button><button class="btn" type="button" data-act="j-juge" data-v="s" aria-pressed="${e === "s"}">Su</button></div>`}</div>
    <div class="btns jx-petits"><button class="lienbtn" type="button" data-act="j-tout-voir">Tout révéler</button><button class="lienbtn" type="button" data-act="j-rejouer">Tout masquer</button></div>`;
}
/* niveau difficile : un seul champ, gardé d'une case à l'autre (le clavier du téléphone reste ouvert) */
function formHtml() {
  if (G.fini) return "";
  return `<form class="jx-saisie" id="jx-form" autocomplete="off"><label for="jx-saisie">Case ${esc(numDe(G.p, G.rang)(G.rang[G.pos]))}</label><div class="jx-saisie-l"><input id="jx-saisie" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" placeholder="Nom de la structure"><button class="btn btn-primary" type="submit">Valider</button></div><button class="lienbtn" type="button" data-act="j-passer">Passer cette case</button></form>`;
}
function retourHtml() {
  const d = G.dernier, num = numDe(G.p, G.rang);
  if (!d) return `<p class="jx-ret" id="jx-ret" aria-live="polite"></p>`;
  const ok = G.etat[d.i] === "ok", t = d.t.trim();
  return `<p class="jx-ret ${ok ? "oui" : "non"}" id="jx-ret" aria-live="polite">Case ${esc(num(d.i))} : ${ok ? `juste, <b>${nom(d.i)}</b>.` : `${t ? `« ${esc(t)} », ` : ""}réponse : <b>${nom(d.i)}</b>.${t ? ` <button class="lienbtn" type="button" data-act="j-accepter">Compter juste</button>` : ""}`}</p>`;
}
function listeLeg(num, n) {
  const visible = (i) => (G.niv === "f" ? G.etat[i] === "ok" : !!G.etat[i]);
  return `<ol class="pl-leg jx-leg" id="jx-liste" aria-label="Légende">${G.rang.map((i) => `<li class="${G.etat[i] === "ok" || G.etat[i] === "s" ? "oui" : G.etat[i] === "ko" || G.etat[i] === "p" ? "non" : ""}"><button type="button" class="pl-li" data-act="j-li" data-i="${i}"${G.niv === "d" ? " disabled" : ""}><span class="pl-n">${esc(num(i))}</span><span class="pl-nom">${visible(i) ? nom(i) + (G.niv === "d" && G.saisies && G.saisies[i] && G.etat[i] === "ko" ? ` <small>(« ${esc(G.saisies[i])} »)</small>` : "") : `<span class="jx-voile" aria-label="Masqué"></span>`}</span></button></li>`).join("")}</ol>`;
}
/* mise à jour sans redessiner l'image */
function majLeg() {
  const sv = svgJeu();
  if (sv) sv.querySelectorAll(".pl-c, .pl-l").forEach((g) => { const i = +g.dataset.i; const base = g.classList.contains("pl-c") ? "pl-c" : "pl-l"; g.setAttribute("class", base + " " + classeLeg(i)); });
  const num = numDe(G.p, G.rang);
  $("jx-prog").textContent = progLeg();
  msg(msgLeg());
  const l = $("jx-liste"); if (l) l.outerHTML = listeLeg(num, G.p.cibles.length);
  if (G.niv === "f") { const z = $("jx-pool"); if (z) z.outerHTML = poolHtml(); }
  else if (G.niv === "m") { const z = $("jx-rev"); if (z) z.parentElement.querySelector(".jx-petits").remove(); if (z) z.outerHTML = revHtml(); }
  const z = $("jx-fin");
  if (G.fini && z && !z.firstChild) { z.innerHTML = finLeg(); z.scrollIntoView({ block: "nearest", behavior: animOk() ? "smooth" : "auto" }); }
}
function finLeg() {
  const n = G.p.cibles.length, k = "leg-" + G.niv + ":" + G.id;
  const bons = G.niv === "f" ? G.premier : Object.values(G.etat).filter((x) => x === (G.niv === "m" ? "s" : "ok")).length;
  const autres = G.niv === "f" ? `<button class="btn" type="button" data-act="j-niveau" data-v="m">Niveau moyen</button>` : G.niv === "m" ? `<button class="btn" type="button" data-act="j-niveau" data-v="d">Niveau difficile</button>` : "";
  return fin(bons, n, k, { titre: G.niv === "m" ? "Schéma revu" : "Schéma complet", note: G.niv === "f" ? "Placées du premier coup." : G.niv === "m" ? "Sues." : "Justes.", autres });
}
function toucherLeg(i) {
  if (G.fini && G.niv !== "m") return;
  if (G.niv === "f") {
    if (G.etat[i] === "ok") { msg(`Case ${esc(numDe(G.p, G.rang)(i))} : ${nom(i)}.`); return; }
    if (G.sel != null) { poser(G.sel, i); return; }
    G.cas = G.cas === i ? null : i;
    majLeg();
  } else if (G.niv === "m") {
    if (!G.etat[i]) G.etat[i] = "r";
    G.cour = i;
    majLeg();
  }
}
function etiquette(e) {
  if (G.cas != null) { poser(e, G.cas); return; }
  G.sel = G.sel === e ? null : e;
  majLeg();
}
function poser(e, i) {
  G.essais[e] = (G.essais[e] || 0) + 1;
  const num = numDe(G.p, G.rang);
  if (e === i) {
    G.etat[i] = "ok"; if (G.essais[e] === 1) G.premier++;
    G.sel = G.cas = null;
    vibrer(true);
    if (Object.keys(G.etat).length === G.p.cibles.length) G.fini = true;
    majLeg();
    if (!G.fini) msg(`Juste : case ${esc(num(i))}, ${nom(i)}.`);
    flash(i, "pulse");
  } else {
    G.err++;
    vibrer(false);
    G.cas = null; G.sel = e;
    majLeg();
    flash(i, "faux");
    msg(`Pas la case ${esc(num(i))}.${G.essais[e] >= 2 ? " Indice : la case qui clignote." : ""}`);
    if (G.essais[e] >= 2) flash(e, "indice");
  }
}
function juger(v) {
  if (G.cour == null) return;
  G.etat[G.cour] = v;
  const reste = G.rang.filter((i) => G.etat[i] !== "s" && G.etat[i] !== "p");
  G.cour = null;
  if (!reste.length) G.fini = true;
  majLeg();
  if (!G.fini) msg(`Encore ${pl(reste.length, "case")}. Toucher une case pour afficher son nom.`);
}
function valider(passer) {
  const inp = $("jx-saisie");
  if (!inp || G.fini) return;
  const t = passer ? "" : inp.value;
  if (!passer && !t.trim()) { inp.focus(); return; }
  const i = G.rang[G.pos], ok = !passer && correspond(t, G.p.cibles, i);
  G.etat[i] = ok ? "ok" : "ko";
  G.saisies[i] = t;
  G.dernier = { i, t };
  G.pos++;
  vibrer(ok);
  if (G.pos >= G.rang.length) { G.fini = true; $("jx-form").remove(); }
  else { $("jx-form").querySelector("label").textContent = "Case " + numDe(G.p, G.rang)(G.rang[G.pos]); inp.value = ""; }
  $("jx-ret").outerHTML = retourHtml();
  majLeg();
}
function accepter() {
  const d = G.dernier;
  if (!d || G.etat[d.i] === "ok") return;
  G.etat[d.i] = "ok";
  $("jx-ret").outerHTML = retourHtml();
  if (G.finHtml) { G.finHtml = ""; const z = $("jx-fin"); if (z) z.innerHTML = ""; }
  majLeg();
}

/* ---------- 2. repérer ---------- */
function reperer(id) {
  const items = id ? shuf(P[id].cibles.map((_, i) => [id, i])) : shuf(Object.values(P).filter((p) => vu(p.ch)).flatMap((p) => p.cibles.map((_, i) => [p.id, i]))).slice(0, 12);
  G = { k: "rep", tout: !id, items, n: 0, ok: 0, essai: 0, res: null, jeton: 0 };
  rendre();
}
function classeRep(i) {
  const [, c] = G.items[G.n], r = G.res;
  return r && i === c ? (G.essai ? "rev on" : "ok on") : "";
}
function corpsRep() {
  if (G.n >= G.items.length) return tete(G.tout ? "Repérer : tous les schémas" : "Repérer : " + esc(P[G.items[0][0]].t), "", G.items.length + " / " + G.items.length) + fin(G.ok, G.items.length, "rep:" + (G.tout ? "tout" : G.items[0][0]));
  const [pid, c] = G.items[G.n], p = P[pid];
  return tete(G.tout ? "Repérer : tous les schémas" : "Repérer", esc(p.t), (G.n + 1) + " / " + G.items.length)
    + `<p class="jx-cible" id="jx-cible">Toucher : <b>${esc(p.cibles[c].n)}</b></p><div class="jx-zone"><div class="jx-fig">${H.svgPlanche(pid, { classe: classeRep, num: () => "" })}</div><div class="jx-panneau"><p class="jx-msg" id="jx-msg" aria-live="polite">${G.res === "ok" ? "Juste." : G.res === "vu" ? "Réponse : la case en couleur." : G.essai ? "Pas celle-ci : un autre essai." : ""}</p><div class="btns" id="jx-suite">${G.res ? `<button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < G.items.length ? "Suivante" : "Voir le résultat"}</button>` : ""}</div></div></div><div id="jx-cr">${credit(p)}</div>`;
}
function toucherRep(i) {
  if (G.res || G.n >= G.items.length) return;
  const [, c] = G.items[G.n];
  if (i === c) {
    if (!G.essai) G.ok++;
    G.res = "ok"; vibrer(true);
    rendreRep();
    const j = ++G.jeton;
    setTimeout(() => { if (G && G.k === "rep" && G.jeton === j && G.res === "ok") suivantRep(); }, 900);
  } else {
    G.essai++; vibrer(false);
    if (G.essai >= 2) G.res = "vu";
    rendreRep();
    flash(i, "faux");
  }
}
function rendreRep() {
  const sv = svgJeu();
  if (sv) sv.querySelectorAll(".pl-c, .pl-l").forEach((g) => { const base = g.classList.contains("pl-c") ? "pl-c" : "pl-l"; g.setAttribute("class", base + " " + classeRep(+g.dataset.i)); });
  const [pid, c] = G.items[G.n];
  msg(G.res === "ok" ? `Juste : ${esc(P[pid].cibles[c].n)}.` : G.res === "vu" ? `Réponse : la case en couleur.` : "Pas celle-ci : un autre essai.");
  $("jx-suite").innerHTML = G.res ? `<button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < G.items.length ? "Suivante" : "Voir le résultat"}</button>` : "";
}
function suivantRep() {
  const avant = G.items[G.n][0];
  G.n++; G.essai = 0; G.res = null; G.jeton++;
  if (G.n < G.items.length && G.items[G.n][0] === avant) {
    const [pid, c] = G.items[G.n];
    $("jx-cible").innerHTML = `Toucher : <b>${esc(P[pid].cibles[c].n)}</b>`;
    $("jx-cr").innerHTML = credit(P[pid]);
    $("jx-prog").textContent = (G.n + 1) + " / " + G.items.length;
    rendreRep(); msg(""); $("jx-suite").innerHTML = "";
  } else { rendre(); if (G.n >= G.items.length) scrollTo({ top: 0 }); }
}


/* ---------- carte des étages (trajets et chaînes) ----------
   Schéma de principe, pas un dessin anatomique : bandes des étages ; le trajet se trace de station en station. */
const W = 340, KY = 0.78, DY = 6, HT = Math.round(330 * KY + DY + 6);
const Y = (y) => Math.round((y * KY + DY) * 10) / 10;
function bandes(niv) {
  return niv.map(([t, y], i) => {
    const y0 = i ? (niv[i - 1][1] + y) / 2 : 0, y1 = i < niv.length - 1 ? (y + niv[i + 1][1]) / 2 : 334;
    return `<rect class="cb${i % 2 ? " imp" : ""}" x="0" y="${Y(y0)}" width="${W}" height="${Math.round((y1 - y0) * KY * 10) / 10}"/><text class="cn" x="8" y="${Y(y) + 4}">${esc(t)}</text>`;
  }).join("");
}
const jeton = ([x, y], cl, goutte) => (goutte
  ? `<path class="jt jt-${cl}" d="M${x} ${y - 11}c4.2 5.2 6.8 8.4 6.8 11.6a6.8 6.8 0 0 1-13.6 0c0-3.2 2.6-6.4 6.8-11.6z"/>`
  : `<circle class="jt-h jt-${cl}" cx="${x}" cy="${y}" r="12.5"/><circle class="jt jt-${cl}" cx="${x}" cy="${y}" r="7"/>`);
/* c = { niv, goutte, label, traces: [{ pts: [[x, y]], cl, anim: dernier segment tracé, jeton }] } */
function carte(c) {
  const traces = c.traces.map((t) => {
    const p = t.pts.map(([x, y]) => [x, Y(y)]), pts = (l) => l.map((q) => q.join(",")).join(" ");
    const fixe = t.anim ? p.slice(0, -1) : p;
    const ligne = (fixe.length > 1 ? `<polyline class="tr tr-${t.cl}" points="${pts(fixe)}"/>` : "")
      + (t.anim && p.length > 1 ? `<line class="tr tr-${t.cl} neuf" x1="${p[p.length - 2][0]}" y1="${p[p.length - 2][1]}" x2="${p[p.length - 1][0]}" y2="${p[p.length - 1][1]}" pathLength="1"/>` : "");
    return ligne + p.map((q) => `<circle class="nd nd-${t.cl}" cx="${q[0]}" cy="${q[1]}" r="4"/>`).join("") + (t.jeton && p.length ? jeton(p[p.length - 1], t.cl, c.goutte) : "");
  }).join("");
  return `<svg class="jx-carte-svg" viewBox="0 0 ${W} ${HT}" role="img" aria-label="${esc(c.label || "Carte des étages")}">${bandes(c.niv)}${traces}</svg>`;
}

/* ---------- 3. réponse à trous ----------
   Réponse d'une annale dont les mots-clés sont cachés ; banque de mots = mots cachés et trois intrus du même thème. */
const MAX_TROUS = 7, NB_TROUS = 6;
function casTrous(th) { return H.cas.filter((c) => c.id[0] === th && vu(c.ch) && c.qs.reduce((s, q) => s + trouer(q.r, q.k, 9).filter((x) => x.m).length, 0) >= 2); }
function preparerTrous(c) {
  let reste = MAX_TROUS;
  const parts = c.qs.map((q, i) => { const l = trouer(q.r, q.k, Math.max(1, Math.min(4, reste - (c.qs.length - 1 - i)))); reste -= l.filter((x) => x.m).length; return { q: c.qs.length > 1 ? q.q : "", l }; });
  const trous = [];
  for (const p of parts) for (const x of p.l) if (x.m) { x.i = trous.length; trous.push(x.m); }
  /* un mot caché encore lisible ailleurs dans la réponse est remplacé par des points */
  const caches = trous.filter((t) => t.length > 4).map(plat);
  for (const p of parts) for (const x of p.l) if (x.t) x.t = x.t.split(/([\p{L}\p{N}-]+)/u).map((w) => (caches.includes(plat(w)) ? "…" : w)).join("");
  const texte = plat(c.qs.map((q) => q.r + " " + q.k.join(" ")).join(" "));
  const intrus = shuf(H.cas.filter((x) => x.id[0] === c.id[0] && x.id !== c.id).flatMap((x) => x.qs.flatMap((q) => trouer(q.r, q.k, 9).filter((y) => y.m && y.m.length > 3).map((y) => y.m)))).filter((t, i, l) => !texte.includes(plat(t)) && l.findIndex((z) => plat(z) === plat(t)) === i).slice(0, 3);
  return { c, parts, trous, banque: shuf([...trous, ...intrus].map((t, i) => ({ t, i }))) };
}
function reponseTrous(th, items) {
  if (!H.themes[th]) return;
  const l = items || shuf(casTrous(th)).slice(0, NB_TROUS);
  if (!l.length) return;
  G = { k: "trous", th, items: l.map(preparerTrous), n: 0, pts: 0, ok: 0, total: 0, faux: [], reprise: !!items, reprenable: true };
  nouveauTrous();
  rendre();
}
function nouveauTrous() { G.mis = {}; G.cour = 0; G.valide = false; }
const memeMot = (a, b) => plat(a) === plat(b);
function corpsTrous() {
  const N = G.items.length, t = "Réponse à trous", sous = esc(H.themes[G.th]) + (G.reprise ? " · reprise des erreurs" : "");
  if (G.n >= N) return tete(t, sous, N + " / " + N) + fin(G.ok, G.total, "trous:" + G.th, { titre: "Réponses complétées", pts: G.pts, note: `${G.ok} ${G.ok > 1 ? "mots-clés bien placés" : "mot-clé bien placé"} sur ${G.total}.` });
  const it = G.items[G.n], v = G.valide, plein = Object.keys(G.mis).length === it.trous.length;
  const mot = (x) => { const w = G.mis[x.i], b = w == null ? null : it.banque.find((y) => y.i === w), juste = b && memeMot(b.t, x.m);
    return `<button type="button" class="tr-b${b ? " mis" : ""}${v ? (juste ? " bon" : " faux") : G.cour === x.i ? " cour" : ""}" data-act="j-trou" data-k="${x.i}"${v ? " disabled" : ""} aria-label="${b ? "Trou " + (x.i + 1) + " : " + esc(b.t) : "Trou " + (x.i + 1) + ", vide"}">${b ? esc(b.t) : x.i + 1}</button>${v && !juste ? `<b class="tr-c">${esc(x.m)}</b>` : ""}`; };
  const texte = it.parts.map((p) => `${p.q ? `<p class="tr-q">${esc(p.q)}</p>` : ""}<p class="tr-t">${p.l.map((x) => (x.m ? mot(x) : esc(x.t))).join("")}</p>`).join("");
  const bons = it.trous.filter((m, i) => { const b = it.banque.find((y) => y.i === G.mis[i]); return b && memeMot(b.t, m); }).length;
  return tete(t, sous, (G.n + 1) + " / " + N) + hud()
    + (G.n === 0 && !v && !Object.keys(G.mis).length ? consigne("Toucher un mot : il se place dans le trou en couleur. Toucher un trou rempli pour le vider.") : "")
    + `<div class="tr-z"><p class="tr-an">${esc(H.etiquette(it.c))}</p><p class="jx-q">${esc(it.c.en || it.c.qs[0].q)}</p><div class="tr-r">${texte}</div></div>
    ${v ? `<div class="fb ${bons === it.trous.length ? "bien" : "mal"}" aria-live="polite"><b>${bons} mot${bons > 1 ? "s" : ""}-clé${bons > 1 ? "s" : ""} sur ${it.trous.length}${G.gain ? " · +" + G.gain + " pts" : ""}</b></div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N ? "Réponse suivante" : "Voir le résultat"}</button></div>`
      : `<div class="tr-pied">${plein ? `<p>Toucher un trou pour changer un mot.</p><button class="btn btn-primary" type="button" data-act="j-trous-v">Valider</button>` : `<div class="jx-pool" role="group" aria-label="Mots à placer">${it.banque.filter((b) => !Object.values(G.mis).includes(b.i)).map((b) => `<button type="button" class="jx-et" data-act="j-mot-b" data-k="${b.i}">${esc(b.t)}</button>`).join("")}</div>`}</div>`}`;
}
function placerMot(k) {
  const it = G.items[G.n];
  if (!it || G.valide || Object.values(G.mis).includes(k)) return;
  if (G.cour == null || G.mis[G.cour] != null) G.cour = it.trous.findIndex((_, i) => G.mis[i] == null);
  if (G.cour < 0) return;
  G.mis[G.cour] = k;
  const s = it.trous.findIndex((_, i) => i > G.cour && G.mis[i] == null);
  G.cour = s >= 0 ? s : it.trous.findIndex((_, i) => G.mis[i] == null);
  rendre();
}
function toucherTrou(k) { if (G.valide) return; if (G.mis[k] != null) delete G.mis[k]; G.cour = k; rendre(); }
function validerTrous() {
  const it = G.items[G.n];
  if (!it || G.valide || Object.keys(G.mis).length < it.trous.length) return;
  G.valide = true; G.gain = 0;
  it.trous.forEach((m, i) => { const b = it.banque.find((y) => y.i === G.mis[i]); G.total++; if (memeMot(b.t, m)) { G.ok++; G.gain += 10; } });
  const tout = G.gain === 10 * it.trous.length;
  if (tout) G.gain += 5; else G.faux.push({ it: it.c, q: H.etiquette(it.c) + " · " + (it.c.sc || ""), r: it.trous.join(", ") });
  G.pts += G.gain;
  vibrer(tout);
  rendre(); plus(G.gain);
  montrerFb();
}

/* ---------- 4 et 5. trajets, chaînes de commande ---------- */
function trajet(id) {
  const set = TRAJETS.find((x) => x.id === id);
  if (!set) return;
  G = { k: "traj", set, fait: 1, vies: 3, max: 3, pts: 0, ok1: 0, faux: [], perdu: false, neuf: false };
  optsTraj();
  rendre();
}
function optsTraj() {
  const n = G.set.n[G.fait];
  G.rate = [];
  G.opts = n ? shuf([n[0], ...(n[3] || []).slice(0, 2)]) : [];
}
function corpsTraj() {
  const s = G.set, N = s.n.length - 1, fait = Math.min(G.fait, s.n.length), fini = G.fait >= s.n.length || G.perdu, tra = s.fam === "tra";
  const pts = s.n.slice(0, fait).map((x) => [x[1], x[2]]);
  const manque = G.perdu ? s.n.slice(fait - 1).map((x) => [x[1], x[2]]) : [];
  const svg = carte({ niv: s.niv, goutte: tra && s.cl !== "mot" && s.cl !== "sen", label: s.t + " : " + pl(fait, "station atteinte", "stations atteintes"),
    traces: [...(manque.length > 1 ? [{ pts: manque, cl: "manque" }] : []), { pts, cl: s.cl, anim: G.neuf, jeton: !G.perdu }] });
  const choix = fini ? "" : `${G.fait === 1 ? consigne("Choisir l'étape suivante ; une erreur coûte une vie.") : ""}<p class="jx-station"><span>${esc(s.qui)}</span><b>${esc(s.n[fait - 1][0])}</b></p><p class="jx-q">${tra ? "Station suivante ?" : "Étape suivante ?"}</p>
    <div class="opts jx-choix">${G.opts.map((t, k) => `<button class="opt${G.rate.includes(t) ? " fausse" : ""}" type="button" data-act="j-tr" data-k="${k}"${G.rate.includes(t) ? " disabled" : ""}><span class="k">${"ABC"[k]}</span><span>${esc(t)}</span></button>`).join("")}</div>`;
  const bilan = fini ? `<p class="jx-rappel" data-lex>${esc(s.e)}</p>` + fin(G.ok1, N, "traj:" + s.id, { titre: G.perdu ? "Plus de vies" : tra ? "Trajet complet" : "Chaîne complète", pts: G.pts, note: "Étapes trouvées du premier coup." }) : "";
  return tete(tra ? "Trajets" : "Chaînes de commande", esc(s.t) + " · " + esc(s.sens), Math.min(G.fait - 1, N) + " / " + N) + hud()
    + `<div class="jx-traj"><figure class="jx-carte">${svg}</figure><div class="jx-traj-p">${choix}${bilan}
    <ol class="jx-etapes" aria-label="Étapes">${s.n.map((x, i) => (i < fait ? `<li class="${i === fait - 1 && !fini ? "cour" : "oui"}">${esc(x[0])}</li>` : G.perdu ? `<li class="manque">${esc(x[0])}</li>` : "")).join("")}</ol></div></div>`;
}
function choisirTraj(k) {
  if (G.perdu || G.fait >= G.set.n.length) return;
  const t = G.opts[k], n = G.set.n[G.fait];
  if (t == null || G.rate.includes(t)) return;
  if (t === n[0]) {
    const premier = !G.rate.length, gain = premier ? 10 : 3;
    if (premier) { G.ok1++; gagner(gain); } else G.pts += gain;
    G.fait++; G.neuf = true;
    vibrer(true);
    optsTraj();
    rendre(); plus(gain);
  } else {
    G.rate.push(t);
    vibrer(false);
    const q = "Après « " + G.set.n[G.fait - 1][0] + " »";
    if (!G.faux.some((x) => x.q === q)) G.faux.push({ q, r: n[0] });
    perdre();
    if (G.vies <= 0) G.perdu = true;
    G.neuf = false;
    rendre(); choc();
  }
}

/* ---------- 6. régulation express ----------
   Jauge : la valeur mesurée sort de la zone normale ; après la réponse, elle y revient (corrigée), s'éloigne (amplifiée) ou reste. */
const DUREE_REG = 15000;
function regulation(items) {
  const l = items || shuf(REGUL.filter((x) => vu(x.ch))).slice(0, 10).map((s) => { const m = shuf(s.o.map((x, i) => [x, i])); return { s, o: m.map((x) => x[0]), b: m.findIndex((x) => x[1] === 0) }; });
  G = { k: "reg", items: l, n: 0, vies: 3, max: 3, pts: 0, ok: 0, rep: null, faux: [], reprise: !!items, reprenable: true, intro: true, minute: true };
  rendre();
}
function jauge([nom, sens, suite], apres) {
  const x0 = 50 + sens * 33, x1 = !apres ? x0 : suite === "c" ? 50 : suite === "a" ? 50 + sens * 46 : x0;
  const etat = apres && suite === "c" ? "corrigée" : apres && suite === "a" ? "amplifiée" : sens > 0 ? "haute" : "basse";
  return `<div class="jg${apres ? " apres" : ""}" role="img" aria-label="${esc(nom)} : ${etat}"><div class="jg-t"><b>${esc(nom)}</b><span class="jg-e e-${apres && suite === "c" ? "ok" : "ko"}">${etat}</span></div><div class="jg-b"><i class="jg-n"></i><span class="jg-c" style="--de:${x0}%;--a:${x1}%"></span></div><div class="jg-l" aria-hidden="true"><span>bas</span><span>normal</span><span>haut</span></div></div>`;
}
function corpsReg() {
  const N = G.items.length, t = "Régulation express";
  if (G.intro) return tete(t, G.reprise ? "Reprise des erreurs" : "", "") + intro([["jauge", "Une valeur sort de la normale : prévoir la réponse du corps."], ["chrono", "15 secondes par situation, points en plus pour la rapidité."], ["coeur", "Trois vies : une erreur ou un temps écoulé en coûte une."]]);
  if (G.n >= N) return tete(t, "", N + " / " + N) + fin(G.ok, N, "reg", { titre: G.vies <= 0 ? "Plus de vies" : "Situations terminées", pts: G.pts, note: "Justes." });
  const it = G.items[G.n], s = it.s, r = G.rep, ok = r === it.b;
  return tete(t, G.reprise ? "Reprise des erreurs" : "", (G.n + 1) + " / " + N) + hud()
    + `<div class="jx-reg">${jauge(s.j, r != null)}<p class="jx-q">${esc(s.q)}</p><div class="opts">${it.o.map((x, k) => `<button class="opt${r == null ? "" : k === it.b ? " juste" : k === r ? " fausse" : " terne"}" type="button" data-act="j-rg" data-k="${k}"${r == null ? "" : " disabled"}><span class="k">${"ABC"[k]}</span><span>${esc(x)}</span></button>`).join("")}</div>
    ${r == null ? "" : `<div class="fb ${ok ? "bien" : "mal"}" aria-live="polite"><b>${ok ? "Juste" + (G.gain ? " · +" + G.gain + " pts" : "") : r < 0 ? "Temps écoulé" : "Faux"}</b><ol class="jx-ch">${s.c.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><p data-lex>${esc(s.e)}</p></div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N && G.vies > 0 ? "Situation suivante" : "Voir le résultat"}</button></div>`}</div>`;
}
function repondreReg(k) {
  if (!G || G.k !== "reg" || G.rep != null || G.intro || G.n >= G.items.length) return;
  const it = G.items[G.n], ms = reste();
  arreterChrono();
  G.rep = k; G.gain = 0;
  const ok = k === it.b;
  if (ok) { G.gain = 10 + Math.round(ms / 1000); gagner(G.gain); G.ok++; }
  else { perdre(); G.faux.push({ it, q: it.s.q, r: it.s.o[0] }); }
  vibrer(ok);
  rendre(); if (ok) plus(G.gain); else choc();
  montrerFb();
}

/* ---------- 7. qui suis-je ? ---------- */
const QUI = Object.fromEntries(PAQUETS.map(([id, t, l]) => [id, { t, l }]));
function quiSuisJe(p, items) {
  if (!QUI[p]) return;
  const tous = QUI[p].l.filter((x) => vu(x.ch));
  G = { k: "qui", p, tous, items: items || shuf(tous).slice(0, 8), n: 0, pts: 0, ok: 0, faux: [], reprise: !!items, reprenable: true };
  manche();
  rendre();
}
function manche() {
  const it = G.items[G.n];
  if (!it) return;
  G.vus = 1; G.rate = []; G.etat = ""; G.pot = 5; G.gain = 0;
  G.opts = shuf([it, ...shuf(G.tous.filter((x) => x.n !== it.n)).slice(0, 3)]);
}
function corpsQui() {
  const N = G.items.length, t = "Qui suis-je ?", sous = esc(QUI[G.p].t) + (G.reprise ? " · reprise des erreurs" : "");
  if (G.n >= N) return tete(t, sous, N + " / " + N) + fin(G.ok, N, "qui:" + G.p, { pts: G.pts, pct: (100 * G.pts) / (5 * N), note: pl(G.ok, "élément trouvé", "éléments trouvés") + "." });
  const it = G.items[G.n], fini = !!G.etat, vus = fini ? it.c.length : G.vus;
  const pot = fini ? (G.etat === "trouve" ? "+" + G.gain + " pts" : "0 pt") : pl(G.pot, "point") + " en jeu";
  return tete(t, sous, (G.n + 1) + " / " + N) + hud()
    + (G.n === 0 && !fini && G.vus === 1 && !G.rate.length ? consigne("Deviner dès que possible : chaque indice en plus coûte un point, chaque erreur deux.") : "")
    + `<div class="jx-myst${fini ? " ouverte " + G.etat : ""}"><div class="jx-myst-t">${fini ? `<b>${esc(it.n)}</b>` : `${icone("question", "jx-myst-ic")}<b>Élément mystère</b>`}<span class="jx-pot">${pot}</span></div>
    <ol class="jx-indices">${it.c.slice(0, vus).map(([l, x], i) => `<li class="${i === vus - 1 && !fini && i ? "neuf" : ""}"><span>${esc(l)}</span><b>${esc(x)}</b></li>`).join("")}</ol></div>
    <div class="opts jx-qui-o">${G.opts.map((x, k) => `<button class="opt${fini ? (x.n === it.n ? " juste" : G.rate.includes(k) ? " fausse" : " terne") : G.rate.includes(k) ? " fausse" : ""}" type="button" data-act="j-qui-r" data-k="${k}"${fini || G.rate.includes(k) ? " disabled" : ""}><span class="k">${"ABCD"[k]}</span><span>${esc(x.n)}</span></button>`).join("")}</div>
    <div class="pied-s">${fini ? `<button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N ? "Élément suivant" : "Voir le résultat"}</button>` : G.vus < it.c.length ? `<button class="btn" type="button" data-act="j-indice">Indice suivant : −1 point</button>` : ""}</div>`;
}
function devinerQui(k) {
  if (G.etat) return;
  const it = G.items[G.n], x = G.opts[k];
  if (!x || G.rate.includes(k)) return;
  if (x.n === it.n) { G.etat = "trouve"; G.gain = G.pot; gagner(G.pot); G.ok++; vibrer(true); rendre(); plus(G.gain); return; }
  G.rate.push(k); G.pot -= 2; vibrer(false);
  if (G.pot <= 0) { G.pot = 0; G.etat = "perdu"; G.faux.push({ it, q: it.c.slice(0, 2).map((c) => c[1]).join(" · "), r: it.n }); }
  else if (G.vus < it.c.length) G.vus++;
  rendre();
}
function indiceQui() { const it = G.items[G.n]; if (G.etat || G.vus >= it.c.length) return; G.vus++; G.pot = Math.max(1, G.pot - 1); rendre(); }

/* ---------- 8. tri express ---------- */
function triExpress(id, items) {
  const set = CLASSES.find((x) => x.id === id);
  if (!set) return;
  G = { k: "tri", set, items: items || shuf(set.l).slice(0, set.n || 12), n: 0, vies: 3, max: 3, pts: 0, ok: 0, faux: [], bacs: set.cats.map(() => []), reprise: !!items, reprenable: true, intro: true, minute: true, duree: 8000, rep: null };
  rendre();
}
const bacsTri = (fini) => `<div class="jx-bins n${G.set.cats.length}" role="group" aria-label="Catégories">${G.set.cats.map((c, k) => `<button type="button" class="jx-bin${G.rep && G.rep.bon === k ? " bon" : ""}${G.rep && G.rep.choisi === k && G.rep.choisi !== G.rep.bon ? " mauvais" : ""}" data-act="j-bac" data-k="${k}"${fini || G.rep ? " disabled" : ""}><b>${esc(c)}</b><small>${G.bacs[k].length}</small></button>`).join("")}</div>`
  + (fini && G.bacs.some((b) => b.length) ? `<div class="jx-bacs">${G.set.cats.map((x, k) => `<div class="jx-bac-l"><b>${esc(x)}</b><p>${G.bacs[k].map(esc).join(", ") || "…"}</p></div>`).join("")}</div>` : "");
function corpsTri() {
  const s = G.set, N = G.items.length, t = "Tri express", sous = esc(s.t) + (G.reprise ? " · reprise des erreurs" : "");
  if (G.intro) return tete(t, sous, "") + intro([["tri", "Une carte descend : toucher sa catégorie avant qu'elle n'arrive en bas."], ["chrono", "Les cartes accélèrent à chaque bonne réponse ; points en plus pour la rapidité."], ["coeur", "Trois vies : une erreur ou une carte tombée en coûte une."]]);
  if ((G.n >= N || G.vies <= 0) && !G.rep) return tete(t, sous, Math.min(G.n, N) + " / " + N) + fin(G.ok, N, "tri:" + s.id, { titre: G.vies <= 0 ? "Plus de vies" : "Tout est rangé", pts: G.pts, note: "Bien rangées." }) + bacsTri(true);
  const r = G.rep;
  return tete(t, sous, (G.n + 1) + " / " + N) + hud()
    + `<div class="jx-chute${r ? " " + r.cl : ""}" id="jx-chute"><p class="jx-tombe" style="--duree:${G.duree}ms">${esc(G.items[G.n][0])}</p>${r ? `<p class="jx-tri-fb ${r.cl}" role="status">${r.txt}</p>` : ""}</div>` + bacsTri(false);
}
function trier(k) {
  if (!G || G.k !== "tri" || G.rep || G.intro || G.n >= G.items.length) return;
  const it = G.items[G.n], [t, c, pr] = it, ms = reste(), ok = k === c;
  arreterChrono();
  const quoi = esc(G.set.cats[c]) + (pr ? ". " + esc(pr) : "");
  G.bacs[c].push(t);
  if (ok) { G.gain = 10 + Math.ceil((5 * ms) / G.duree); gagner(G.gain); G.ok++; G.duree = Math.max(3500, G.duree - 350); G.rep = { cl: "ok", bon: c, choisi: k, txt: "Juste : " + quoi }; }
  else { perdre(); G.faux.push({ it, q: t, r: G.set.cats[c] + (pr ? " · " + pr : "") }); G.rep = { cl: "ko", bon: c, choisi: k, txt: (k < 0 ? "Carte tombée" : "Faux") + " : " + quoi }; }
  vibrer(ok);
  rendre(); if (ok) plus(G.gain); else choc();
  const g = G;
  setTimeout(() => {
    if (G !== g) return;
    G.n++; G.rep = null;
    rendre();
    if (G.n < G.items.length && G.vies > 0) lancerChrono(G.duree, () => trier(-1));
  }, ok ? 700 : 1600);
}

/* ---------- 9. memory ---------- */
function memory(id) {
  const set = PAIRES.find((x) => x.id === id);
  if (!set) return;
  const l = shuf(set.l).slice(0, 6);
  G = { k: "mem", set, l, cartes: shuf(l.flatMap((p, i) => [{ i, c: 0, t: p[0] }, { i, c: 1, t: p[1] }])), ouv: [], trouve: [], coups: 0, debut: 0, fin: 0, verrou: false, pts: 0 };
  rendre();
}
const tempsMem = () => (G.debut ? Math.round(((G.fin || Date.now()) - G.debut) / 1000) : 0);
function corpsMem() {
  const s = G.set, n = G.l.length, fini = G.trouve.length >= n;
  let bilan = "";
  if (fini) {
    const sec = tempsMem(), pts = Math.max(10, 100 - (G.coups - n) * 6 - Math.floor(sec / 10));
    bilan = fin(n, G.coups, "mem:" + s.id, { titre: "Toutes les paires", pts, pct: (100 * n) / G.coups, note: pl(G.coups, "coup") + " en " + sec + " s." });
  }
  return tete("Memory", esc(s.t), G.trouve.length + " / " + n)
    + `<div class="jx-hud"><span class="jx-mem-c" id="jx-coups">${pl(G.coups, "coup")}</span><span class="jx-hud-d"><span class="jx-chr" id="jx-mem-t">${tempsMem()} s</span></span></div>`
    + (fini ? bilan : consigne(`Retourner deux cartes : ${esc(s.cols[0].toLowerCase())} et ${esc(s.cols[1].toLowerCase())} qui vont ensemble.`))
    + `<div class="jx-mem" role="group" aria-label="Cartes">${G.cartes.map((x, k) => { const tr = G.trouve.includes(x.i), ou = tr || G.ouv.includes(k); return `<button type="button" class="jx-mc c${x.c}${ou ? " ouverte" : ""}${tr ? " trouvee" : ""}" data-act="j-mc" data-k="${k}" aria-label="${ou ? esc(s.cols[x.c] + " : " + x.t) : "Carte " + (k + 1) + ", face cachée"}"${tr ? " disabled" : ""}><span class="dos" aria-hidden="true">${icone("cartes")}</span><span class="face"><small>${esc(s.cols[x.c])}</small><span>${esc(x.t)}</span></span></button>`; }).join("")}</div>`;
}
function retourner(k) {
  const x = G.cartes[k];
  if (!x || G.verrou || G.ouv.includes(k) || G.trouve.includes(x.i)) return;
  const el = (j) => document.querySelector(`#v-jeux .jx-mc[data-k="${j}"]`);
  const ouvrir = (j) => { const e = el(j); if (e) { e.classList.add("ouverte"); e.setAttribute("aria-label", G.set.cols[G.cartes[j].c] + " : " + G.cartes[j].t); } };
  if (!G.debut) { G.debut = Date.now(); const g = G; G.tMem = setInterval(() => { if (G !== g) return; const t = $("jx-mem-t"); if (t) t.textContent = tempsMem() + " s"; }, 1000); }
  G.ouv.push(k); ouvrir(k);
  if (G.ouv.length < 2) return;
  G.coups++;
  const c = $("jx-coups"); if (c) c.textContent = pl(G.coups, "coup");
  const [a, b] = G.ouv;
  if (G.cartes[a].i === G.cartes[b].i) {
    G.trouve.push(x.i); G.ouv = [];
    [a, b].forEach((j) => { const e = el(j); if (e) { e.classList.add("trouvee"); e.disabled = true; } });
    vibrer(true);
    if (G.trouve.length >= G.l.length) { G.fin = Date.now(); clearInterval(G.tMem); rendre(); }
    return;
  }
  G.verrou = true; vibrer(false);
  [a, b].forEach((j) => { const e = el(j); if (e) e.classList.add("rate"); });
  const g = G;
  setTimeout(() => {
    if (G !== g) return;
    [a, b].forEach((j) => { const e = el(j); if (e) { e.classList.remove("ouverte", "rate"); e.setAttribute("aria-label", "Carte " + (j + 1) + ", face cachée"); } });
    G.ouv = []; G.verrou = false;
  }, 950);
}

/* ---------- 10. vrai ou faux chrono ---------- */
function cartesVF() {
  const l = [];
  for (const q of H.qcm) if (vu(q.ch) && /:\s*$/.test(q.q)) for (const o of q.o) if (!/^(aucune|toutes|tous|les deux)\b/i.test(o[0]) && o[0].length < 120) l.push({ ctx: q.q, q: o[0], v: !!o[1], e: o[2] || "" });
  for (const c of CHASSE) if (vu(c.ch)) l.push({ ctx: "", q: c.s, v: !!c.v, e: c.c });
  const v = shuf(l.filter((x) => x.v)), f = shuf(l.filter((x) => !x.v)), out = [];
  for (let i = 0; i < 48 && (v.length || f.length); i++) out.push((i % 2 ? f : v).pop() || (i % 2 ? v : f).pop());
  return shuf(out.filter(Boolean));
}
function vraiFaux() {
  G = { k: "vf", items: cartesVF(), n: 0, nb: 0, pts: 0, ok: 0, faux: [], intro: true, minute: true, rep: null, termine: false };
  rendre();
}
function corpsVf() {
  const t = "Vrai ou faux chrono";
  if (G.intro) return tete(t, "", "") + intro([["chrono", "Soixante secondes pour juger un maximum d'affirmations."], ["cartes", "Glisser la carte à droite pour vrai, à gauche pour faux, ou toucher les boutons."], ["etoile", "10 points par bonne réponse ; les erreurs sont reprises à la fin."]]);
  if (G.termine || G.n >= G.items.length) return tete(t, "", pl(G.nb, "réponse")) + fin(G.ok, G.nb, "vf", { titre: G.n >= G.items.length ? "Paquet terminé" : "Temps écoulé", pts: G.pts, note: G.ok + " justes sur " + G.nb + "." });
  const it = G.items[G.n];
  return tete(t, "", pl(G.nb, "réponse")) + hud()
    + `<div class="jx-vfz"><div class="jx-vf-c" id="jx-vfc">${it.ctx ? `<p class="jx-vf-ctx">${esc(it.ctx)}</p>` : ""}<p class="jx-vf-t">${esc(it.q)}</p><span class="jx-vf-s g" aria-hidden="true">Faux</span><span class="jx-vf-s d" aria-hidden="true">Vrai</span></div>
    <div class="jx-vf-b"><button class="btn jx-faux" type="button" data-act="j-vf-r" data-v="0">Faux</button><button class="btn jx-vrai" type="button" data-act="j-vf-r" data-v="1">Vrai</button></div></div>`;
}
function jugerVf(v) {
  if (!G || G.k !== "vf" || G.rep || G.intro || G.termine || G.n >= G.items.length) return;
  const it = G.items[G.n], ok = (v === 1) === it.v;
  G.nb++; G.rep = ok ? "ok" : "ko";
  if (ok) { gagner(10); G.ok++; } else { perdre(); G.faux.push({ q: (it.ctx ? it.ctx + " " : "") + it.q, r: (it.v ? "Vrai" : "Faux") + (it.e ? " : " + it.e : "") }); }
  vibrer(ok);
  const c = $("jx-vfc");
  if (c) { c.classList.add(G.rep); if (animOk()) { c.style.transition = "transform .24s ease-in, opacity .24s ease-in"; c.style.transform = `translateX(${v ? 120 : -120}%) rotate(${v ? 10 : -10}deg)`; c.style.opacity = "0"; } }
  majHud(); if (ok) plus(10);
  const p = $("jx-prog"); if (p) p.textContent = pl(G.nb, "réponse");
  const g = G;
  setTimeout(() => { if (G !== g || G.termine) return; G.n++; G.rep = null; if (G.n >= G.items.length) arreterChrono(); rendre(); }, animOk() ? 250 : 120);
}

/* ---------- 11. mot mystère ---------- */
const MAX_RATES = 6;
const lettreDe = (ch) => ch.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
function motsMystere() {
  return H.lexique.filter((x) => vu(x.ch)).map((x) => {
    const nom = x.t.replace(/\s*\([^)]*\)/g, "").trim(), lettres = new Set([...lettreDe(nom)].filter((c) => /[A-Z]/.test(c)));
    let def = x.d;
    for (const w of nom.split(/[\s'’-]+/).filter((m) => m.length >= 4)) def = def.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "…");
    return { nom, ch: x.ch, def, lettres, n: [...lettreDe(nom)].filter((c) => /[A-Z]/.test(c)).length };
  }).filter((x) => /^[\p{L}' -]+$/u.test(x.nom) && x.n >= 5 && x.n <= 24 && x.nom.split(" ").length <= 3 && !/[A-Z].*[A-Z]/.test(x.nom.replace(/^./, "")));
}
function motMystere() {
  G = { k: "mot", items: shuf(motsMystere()).slice(0, 8), n: 0, pts: 0, ok: 0, faux: [] };
  nouveauMot();
  rendre();
}
function nouveauMot() { G.lettres = new Set(); G.rates = 0; G.etat = ""; G.gain = 0; }
function corpsMot() {
  const N = G.items.length, t = "Mot mystère";
  if (G.n >= N) return tete(t, "", N + " / " + N) + fin(G.ok, N, "mot", { pts: G.pts, pct: (100 * G.ok) / N, note: pl(G.ok, "mot trouvé", "mots trouvés") + "." });
  const it = G.items[G.n], fini = G.etat;
  const cases = it.nom.split(" ").map((m) => `<span class="jx-m">${[...m].map((ch) => { const l = lettreDe(ch); if (!/[A-Z]/.test(l)) return `<span class="sep">${esc(ch)}</span>`; const ok = G.lettres.has(l); return `<span class="lt${ok ? " vu" + (l === G.der && !fini ? " neuf" : "") : fini ? " manque" : ""}">${ok || fini ? esc(ch.toUpperCase()) : ""}</span>`; }).join("")}</span>`).join("");
  const essais = `<p class="jx-essais"><span class="jx-fus" role="img" aria-label="${pl(MAX_RATES - G.rates, "erreur permise", "erreurs permises")}">${Array.from({ length: MAX_RATES }, (_, i) => `<i class="${i < MAX_RATES - G.rates ? "on" : ""}"></i>`).join("")}</span><span>${pl(MAX_RATES - G.rates, "erreur permise", "erreurs permises")}</span></p>`;
  const clavier = `<div class="jx-clavier" role="group" aria-label="Lettres">${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l) => { const u = G.lettres.has(l); return `<button type="button" class="${u ? (it.lettres.has(l) ? "bon" : "mauvais") : ""}" data-act="j-lettre" data-v="${l}"${u ? " disabled" : ""}>${l}</button>`; }).join("")}</div>`;
  const suite = fini ? `<div class="fb ${fini === "trouve" ? "bien" : "mal"}" aria-live="polite"><b>${fini === "trouve" ? "Trouvé · +" + G.gain + " pts" : "Mot manqué"}</b><p>${esc(it.nom)}.</p></div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N ? "Mot suivant" : "Voir le résultat"}</button></div>` : clavier;
  return tete(t, esc(H.courts[it.ch] || ""), (G.n + 1) + " / " + N) + hud()
    + `<div class="jx-mot">${G.n === 0 && !fini && !G.lettres.size ? consigne("Retrouver le terme défini, lettre par lettre ; six erreurs permises.") : ""}<p class="jx-def">${esc(it.def)}</p><div class="jx-cases" aria-live="polite">${cases}</div>${essais}${suite}</div>`;
}
function lettre(l) {
  if (!G || G.k !== "mot" || G.etat || G.n >= G.items.length || !/^[A-Z]$/.test(l) || G.lettres.has(l)) return;
  const it = G.items[G.n];
  G.lettres.add(l); G.der = l;
  if (it.lettres.has(l)) {
    vibrer(true);
    if ([...it.lettres].every((x) => G.lettres.has(x))) { G.etat = "trouve"; G.gain = 10 + (MAX_RATES - G.rates); gagner(G.gain); G.ok++; rendre(); plus(G.gain); return; }
  } else {
    G.rates++; vibrer(false);
    if (G.rates >= MAX_RATES) { G.etat = "perdu"; G.faux.push({ q: it.def.length > 110 ? it.def.slice(0, 108) + "…" : it.def, r: it.nom }); }
  }
  rendre();
}

/* ---------- actions ---------- */
function stopTout() { arreterChrono(); if (G && G.tMem) clearInterval(G.tMem); }
function relancer() {
  if (!G) return;
  const g = G;
  stopTout();
  if (g.k === "leg") legender(g.id, g.niv);
  else if (g.k === "rep") reperer(g.tout ? null : g.items[0][0]);
  else if (g.k === "trous") reponseTrous(g.th);
  else if (g.k === "traj") trajet(g.set.id);
  else if (g.k === "reg") regulation();
  else if (g.k === "qui") quiSuisJe(g.p);
  else if (g.k === "tri") triExpress(g.set.id);
  else if (g.k === "mem") memory(g.set.id);
  else if (g.k === "vf") vraiFaux();
  else if (g.k === "mot") motMystere();
  scrollTo({ top: 0 });
}
function reprendre() {
  if (!G || !G.faux) return;
  const g = G, l = shuf(g.faux.map((x) => x.it).filter(Boolean));
  if (!l.length) return;
  stopTout();
  if (g.k === "reg") regulation(l);
  else if (g.k === "trous") reponseTrous(g.th, l);
  else if (g.k === "qui") quiSuisJe(g.p, l);
  else if (g.k === "tri") triExpress(g.set.id, l);
  scrollTo({ top: 0 });
}
/* départ d'un jeu minuté, après l'écran de règle */
function demarrer() {
  if (!G || !G.intro) return;
  G.intro = false;
  rendre();
  if (G.k === "reg") lancerChrono(DUREE_REG, () => repondreReg(-1));
  else if (G.k === "tri") lancerChrono(G.duree, () => trier(-1));
  else if (G.k === "vf") lancerChrono(60000, () => { if (G && G.k === "vf") { G.termine = true; rendre(); } });
  scrollTo({ top: 0 });
}
function suivant() {
  if (G.k === "rep") { suivantRep(); return; }
  if (G.k === "trous") {
    if (!G.valide) return;
    G.n++; nouveauTrous(); rendre(); scrollTo({ top: 0 });
  } else if (G.k === "reg") {
    if (G.rep == null) return;
    G.n = G.vies > 0 ? G.n + 1 : G.items.length; G.rep = null;
    rendre(); scrollTo({ top: 0 });
    if (G.n < G.items.length) lancerChrono(DUREE_REG, () => repondreReg(-1));
  } else if (G.k === "qui") {
    if (!G.etat) return;
    G.n++; manche(); rendre(); scrollTo({ top: 0 });
  } else if (G.k === "mot") {
    if (!G.etat) return;
    G.n++; nouveauMot(); rendre(); scrollTo({ top: 0 });
  }
}
const OUVRIR = { "j-traj": (v) => trajet(v), "j-trous": (v) => reponseTrous(v), "j-reg": () => regulation(), "j-qui": (v) => quiSuisJe(v), "j-tri": (v) => triExpress(v), "j-mem": (v) => memory(v), "j-vf": () => vraiFaux(), "j-mot": () => motMystere() };
document.addEventListener("click", (e) => {
  if (!e.target.closest || !e.target.closest("#v-jeux")) return;
  const b = e.target.closest("[data-act]");
  if (!b) {
    /* toucher sur un schéma : case la plus proche */
    const sv = e.target.closest(".pl-svg");
    if (!sv || !G) return;
    if (G.k === "leg") { const i = caseProche(sv, e, G.p); if (i >= 0) toucherLeg(i); }
    else if (G.k === "rep" && G.n < G.items.length) { const i = caseProche(sv, e, P[G.items[G.n][0]]); if (i >= 0) toucherRep(i); }
    return;
  }
  const act = b.dataset.act;
  if (!/^j-/.test(act)) return;
  if (act === "j-niv") { niveau = b.dataset.v; try { localStorage.setItem("physio-endoc-niveau", niveau); } catch (x) {} const y = scrollY; rendre(); scrollTo({ top: y }); return; }
  if (act === "j-leg") { legender(b.dataset.id, niveau); scrollTo({ top: 0 }); return; }
  if (act === "j-rep") { reperer(b.dataset.id); scrollTo({ top: 0 }); return; }
  if (act === "j-rep-tout") { reperer(null); scrollTo({ top: 0 }); return; }
  if (OUVRIR[act]) { stopTout(); OUVRIR[act](b.dataset.v); scrollTo({ top: 0 }); return; }
  if (!G) return;
  if (act === "j-quitter") { stopTout(); G = null; rendre(); scrollTo({ top: 0 }); }
  else if (act === "j-rejouer") relancer();
  else if (act === "j-reprendre") reprendre();
  else if (act === "j-go") demarrer();
  else if (act === "j-niveau") { niveau = b.dataset.v; try { localStorage.setItem("physio-endoc-niveau", niveau); } catch (x) {} legender(G.id, niveau); scrollTo({ top: 0 }); }
  else if (act === "j-et") etiquette(+b.dataset.i);
  else if (act === "j-li") toucherLeg(+b.dataset.i);
  else if (act === "j-juge") juger(b.dataset.v);
  else if (act === "j-tout-voir") { G.rang.forEach((i) => { if (!G.etat[i]) G.etat[i] = "r"; }); G.cour = null; majLeg(); msg("Toutes les légendes sont affichées. « Tout masquer » pour recommencer."); }
  else if (act === "j-passer") valider(true);
  else if (act === "j-accepter") accepter();
  else if (act === "j-suivant") suivant();
  else if (act === "j-tr" && G.k === "traj") choisirTraj(+b.dataset.k);
  else if (act === "j-rg" && G.k === "reg") repondreReg(+b.dataset.k);
  else if (act === "j-trou" && G.k === "trous") toucherTrou(+b.dataset.k);
  else if (act === "j-mot-b" && G.k === "trous") placerMot(+b.dataset.k);
  else if (act === "j-trous-v" && G.k === "trous") validerTrous();
  else if (act === "j-qui-r" && G.k === "qui") devinerQui(+b.dataset.k);
  else if (act === "j-indice" && G.k === "qui") indiceQui();
  else if (act === "j-bac" && G.k === "tri") trier(+b.dataset.k);
  else if (act === "j-mc" && G.k === "mem") retourner(+b.dataset.k);
  else if (act === "j-vf-r" && G.k === "vf") jugerVf(+b.dataset.v);
  else if (act === "j-lettre" && G.k === "mot") lettre(b.dataset.v);
});
document.addEventListener("submit", (e) => { if (e.target.id === "jx-form") { e.preventDefault(); valider(false); } });
document.addEventListener("keydown", (e) => {
  if (!G || $("v-jeux").hidden) return;
  const g = e.target.closest && e.target.closest("#v-jeux .pl-c");
  if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); if (G.k === "leg") toucherLeg(+g.dataset.i); else if (G.k === "rep") toucherRep(+g.dataset.i); return; }
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (G.k === "vf" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); jugerVf(e.key === "ArrowRight" ? 1 : 0); }
  else if (G.k === "mot" && /^[a-zA-Z]$/.test(e.key)) { e.preventDefault(); lettre(e.key.toUpperCase()); }
});
/* vrai ou faux : glisser la carte (droite = vrai, gauche = faux) */
let glisse = null;
document.addEventListener("pointerdown", (e) => {
  const c = e.target.closest && e.target.closest("#jx-vfc");
  if (!c || !G || G.k !== "vf" || G.rep) return;
  glisse = { x: e.clientX, id: e.pointerId, c, dx: 0 };
  try { c.setPointerCapture(e.pointerId); } catch (x) {}
});
document.addEventListener("pointermove", (e) => {
  if (!glisse || e.pointerId !== glisse.id) return;
  const dx = e.clientX - glisse.x;
  glisse.dx = dx;
  glisse.c.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`;
  glisse.c.classList.toggle("vers-d", dx > 40); glisse.c.classList.toggle("vers-g", dx < -40);
});
const lacher = (e) => {
  if (!glisse || e.pointerId !== glisse.id) return;
  const { dx, c } = glisse;
  glisse = null;
  if (e.type === "pointerup" && Math.abs(dx) > 70) jugerVf(dx > 0 ? 1 : 0);
  else { c.style.transform = ""; c.classList.remove("vers-d", "vers-g"); }
};
document.addEventListener("pointerup", lacher);
document.addEventListener("pointercancel", lacher);
/* quitter l'onglet Jeux arrête une partie minutée (pas de chrono qui tourne en arrière-plan) */
addEventListener("hashchange", () => { if (G && (G.tFin || G.tMem || G.minute) && !/^#jeux/.test(location.hash)) { stopTout(); G = null; } });

return { vueJeux, correspond, caseProche, enCours: () => !!G };
};
/* données exposées pour le contrôle des données (tests) */
H.jeux = { TRAJETS, REGUL, PAQUETS, CLASSES, PAIRES, CHASSE, trouer };
})();
