/* Hématologie : fiches. Un chapitre = des blocs { id, t: titre, h: texte (HTML), s: schéma(s) de schemas.js, n: notes }.
   Notes : [type, texte], type = memo (mnémotechnique), piege, verif (à vérifier), hors (hors cours).
   Les mots du lexique sont soulignés automatiquement (une fois par bloc). Les id ne changent jamais (progression).
   H.chiffres : valeurs à connaître { ch, q, r, m? }, affichées en tableau et jouées en cartes. */
(function () {
"use strict";
const H = window.HEMATO;
if (!H) return;
const tab = (tetes, lignes, c) => `<div class="tdefil"><table class="stack${c ? " " + c : ""}"><thead><tr>${tetes.map((t) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${lignes.map((l) => `<tr>${l.map((x, i) => `<td data-l="${tetes[i]}"><span>${x}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const ul = (l) => `<ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const flux = (l) => `<ol class="fluxh">${l.map(([a, b]) => `<li><b>${a}</b>${b ? `<span>${b}</span>` : ""}</li>`).join("")}</ol>`;
const vf = (l) => `<div class="vf">${l.map(([q, r]) => `<details><summary>${q}</summary><p>${r}</p></details>`).join("")}</div>`;

H.fiches = {
/* ======================================================================= plasma */
plasma: { resume: "Deux parties dans le sang, deux liquides à ne pas confondre, et des protéines qui ont chacune un métier.", blocs: [
  { id: "pl-sang", t: "Plasma ou sérum", s: ["tubes"],
    h: `<p>Le sang est un tissu conjonctif liquide : <b>éléments figurés</b> (45 % : globules rouges, globules blancs, plaquettes) et <b>plasma</b> (55 %).</p>`
      + tab(["", "Plasma", "Sérum"], [["Sang", "non coagulé, centrifugé", "coagulé"], ["Tube", "avec anticoagulant : EDTA, héparine, citrate", "sec, sans anticoagulant"], ["Fibrinogène", "présent, avec tous les facteurs de coagulation", "absent : transformé en fibrine"], ["Analyses", "hémostase : TP, TCA", "biochimie : ionogramme, glycémie, créatinine"]]),
    n: [["memo", "<b>S</b>érum = <b>S</b>ans fibrinogène. <b>P</b>lasma = <b>P</b>as coagulé. <b>C</b> comme Citrate, <b>C</b> comme Coagulation."],
      ["piege", "Un bilan de coagulation prélevé sur tube sec est refusé : le sang a coagulé, les facteurs ont été consommés et ne peuvent plus être dosés."]] },
  { id: "pl-compo", t: "Composition", s: ["composition"],
    h: ul(["<b>Eau, 90 à 92 %</b> : solvant, transport, thermorégulation, maintien de la volémie et de la pression artérielle.", "<b>Protéines, 6 à 8 %</b> (60 à 80 g/L) : albumine, globulines, fibrinogène.", "<b>Autres solutés, 1 à 2 %</b> : électrolytes, nutriments (glucose, acides aminés, lipides, vitamines), déchets."]),
    n: [["memo", "De la plus abondante à la plus rare : <b>A</b>lbumine, <b>G</b>lobulines, <b>F</b>ibrinogène (35–50, 20–35, 2–4 g/L)."]] },
  { id: "pl-albumine", t: "Albumine et pression oncotique", s: ["oncotique"],
    h: ul(["Synthétisée par le <b>foie</b>, 35 à 50 g/L.", "Assure la <b>pression oncotique</b> : elle retient l'eau dans les vaisseaux.", "Transporte hormones, bilirubine non conjuguée, calcium, médicaments."])
      + `<p><b>Hypoalbuminémie</b> (&lt; 35 g/L) : la pression oncotique baisse, l'eau fuit vers le secteur interstitiel, des <b>œdèmes</b> apparaissent.</p>`,
    n: [["memo", "<b>A</b>lbumine = <b>A</b>imant à eau. Moins d'aimant, l'eau s'échappe."],
      ["piege", "Maladie chronique du foie + œdèmes des deux jambes + protéines effondrées : penser à l'albumine, pas au fibrinogène."]] },
  { id: "pl-globulines", t: "Globulines, fibrinogène et électrophorèse", s: ["electrophorese"],
    h: tab(["Famille", "Protéines à connaître"], [["Alpha-1 et alpha-2", "haptoglobine, céruloplasmine, alpha-1-antitrypsine (inflammation) ; transcobalamine (transport de la B12)"], ["Bêta", "transferrine (fer), lipoprotéines (LDL), complément"], ["Gamma", "immunoglobulines (anticorps), synthétisées par les plasmocytes"], ["Fibrinogène", "2 à 4 g/L, foie, facteur I, protéine de l'inflammation"]])
      + ul(["Augmentation <b>polyclonale</b> des gamma : infection ou maladie auto-immune.", "Augmentation <b>monoclonale</b> (« pic ») : prolifération tumorale, d'abord un <b>myélome multiple</b>.", "Déficit en fibrinogène : risque hémorragique majeur."]),
    n: [["memo", "<b>Alpha = Alerte</b> (inflammation), <b>Bêta = Bus</b> (transport du fer, du LDL), <b>Gamma = Garde</b> (anticorps)."],
      ["piege", "La transferrine est une <b>bêta</b>-globuline, la transcobalamine une <b>alpha</b>. Dans l'inflammation, le TD attend : fibrinogène et CRP."]] },
  { id: "pl-dechets", t: "Déchets et électrolytes",
    h: tab(["Déchet", "Vient de", "À retenir"], [["Urée", "métabolisme des protéines", ""], ["Créatinine", "métabolisme musculaire", "excellent marqueur rénal"], ["Bilirubine", "dégradation de l'hème", "couleur du plasma"], ["Acide urique", "", "déchet cité par le cours"]])
      + `<p>Électrolytes : cations Na<sup>+</sup>, K<sup>+</sup>, Ca<sup>2+</sup>, Mg<sup>2+</sup> ; anions Cl<sup>−</sup>, HCO<sub>3</sub><sup>−</sup>, PO<sub>4</sub><sup>3−</sup>, SO<sub>4</sub><sup>2−</sup>. Rôles : pH, osmolarité, équilibre hydro-électrolytique.</p>`,
    n: [["memo", "<b>Cr</b>éatinine : <b>cr</b>ampe, donc muscle. <b>Bili</b>rubine : <b>bi</b>le, donc hème."]] }
] },
/* ======================================================================= propriétés */
proprietes: { resume: "Ce que l'aspect du plasma révèle, les valeurs à connaître, et l'usage du plasma pour diagnostiquer et traiter.", blocs: [
  { id: "pr-aspect", t: "Volume et couleur", s: ["aspects"],
    h: `<p>3 à 3,5 L chez un adulte de 70 kg. Couleur normale : <b>jaune paille</b> (citrin), due à la bilirubine.</p>` + ul(["<b>Ictérique</b> (très jaune) : excès de bilirubine.", "<b>Lactescent</b> (laiteux) : hypertriglycéridémie majeure.", "<b>Rosé</b> (hémolysé) : destruction des globules rouges."]),
    n: [["memo", "Lait = graisses ; jaune = bilirubine ; rose = globules rouges détruits."], ["piege", "Douleur abdominale violente + plasma laiteux : hypertriglycéridémie, pancréatite suspectée ; doser <b>lipase et amylase</b>."]] },
  { id: "pr-valeurs", t: "Viscosité, pH, osmolarité, pression oncotique", s: ["constantes"],
    h: tab(["Propriété", "Valeur", "Due à"], [["Viscosité", "1,5 à 2 fois celle de l'eau", "fibrinogène et globulines"], ["pH", "7,35 à 7,45", "systèmes tampons"], ["Osmolarité", "280 à 295 mOsm/L", "sodium et ses anions (Cl⁻, HCO₃⁻), glucose, urée"], ["Pression oncotique", "environ 25 mmHg", "uniquement les protéines, albumine à 80 %"]], "chif")
      + `<p>Hyperviscosité (myélome, maladie de Waldenström) : troubles circulatoires visuels et neurologiques.</p>`,
    n: [["memo", "o<b>S</b>molarité = <b>S</b>odium ; o<b>N</b>cotique = protéi<b>N</b>es."], ["piege", "« La pression oncotique dépend du sodium » : faux. « L'osmolarité dépend de l'albumine » : faux."]] },
  { id: "pr-fonctions", t: "Les cinq fonctions", s: ["fonctions"],
    h: ul(["<b>Transport</b> : gaz, nutriments, déchets, hormones, chaleur.", "<b>Hémostase</b> et coagulation : facteurs, exploration par TP et TCA (crase sanguine).", "<b>Équilibre</b> hydro-électrolytique et pH.", "<b>Défense</b> : immunoglobulines, complément.", "<b>Thermorégulation</b> : chaleur des organes vers la peau."]),
    n: [["memo", "« <b>THÉ D</b>é<b>T</b>endu » : <b>T</b>ransport, <b>H</b>émostase, <b>É</b>quilibre, <b>D</b>éfense, <b>T</b>hermorégulation."]] },
  { id: "pr-marqueurs", t: "Marqueurs par organe",
    h: tab(["Organe", "Marqueurs"], [["Rein", "urée, créatinine, ionogramme"], ["Foie", "transaminases (ASAT, ALAT), bilirubine, albumine, TP/INR"], ["Pancréas", "lipase, amylase"], ["Cœur", "troponine, BNP"], ["Inflammation, infection", "CRP, vitesse de sédimentation, procalcitonine"], ["Nutrition", "albumine, pré-albumine"]]),
    n: [["memo", "Le foie fabrique l'albumine et les facteurs de coagulation : un foie malade fait baisser <b>albumine et TP</b>."]] },
  { id: "pr-therapie", t: "Le plasma comme traitement",
    h: tab(["Produit", "Pourquoi", "Quand"], [["PFC", "tous les facteurs ; congelé vite pour garder V et VIII, labiles", "hémorragie massive, CIVD, insuffisance hépatique sévère, surdosage en AVK"], ["Albumine", "retient l'eau", "ponction d'ascite volumineuse, syndrome hépato-rénal"], ["IgIV", "anticorps de donneurs", "Guillain-Barré, PTI, déficits immunitaires"], ["Facteurs VIII ou IX", "facteur manquant", "hémophilie"]]),
    n: [["memo", "<b>V</b> et <b>VIII</b> : <b>V</b>ite congelés, sinon perdus."], ["verif", "Hémorragie sous AVK : le cours donne le PFC. En pratique française, une hémorragie grave sous AVK se traite d'abord par <b>PPSB et vitamine K</b> (recommandations HAS). Pour le contrôle, la réponse attendue est le PFC."]] }
] },
/* ======================================================================= plasmaphérèse */
plasmapherese: { resume: "L'idée à garder : le coupable circule dans le plasma, donc on change le plasma et on garde les cellules.", blocs: [
  { id: "ph-idee", t: "Le principe",
    h: `<p><b>Plasmaphérèse thérapeutique</b> : technique d'<b>épuration extracorporelle</b>. Le sang est prélevé, le plasma retiré, les cellules (globules rouges, globules blancs, plaquettes) <b>conservées</b> puis réinjectées avec un <b>liquide de substitution</b>.</p>`
      + `<p>But : éliminer rapidement des <b>anticorps nocifs</b> ou des <b>protéines anormales</b>.</p>`
      + flux([["Le coupable", "dissous dans le plasma"], ["Retiré", "le plasma, et lui seul"], ["Conservé", "toutes les cellules"], ["Remplacé par", "plasma de donneurs ou substitut artificiel"]]),
    n: [["memo", "<b>Aphérèse</b> (grec) = enlever. Plasma-phérèse : on enlève le plasma."], ["piege", "« Les globules rouges sont éliminés » : faux. Seul le plasma part, avec les protéines indésirables."]] },
  { id: "ph-circuit", t: "Le circuit, étape par étape", s: ["plasmapherese"], large: true,
    h: "",
    n: [["hors", "Les anticorps continuent d'être fabriqués par les plasmocytes : l'effet est rapide mais temporaire. D'où plusieurs séances, associées à un traitement de fond."], ["verif", "L'albumine, liquide de substitution le plus utilisé en pratique, n'est pas citée par le cours. Réponse attendue : plasma de donneurs humains ou substituts artificiels."]] },
  { id: "ph-indications", t: "Quatre indications, un même raisonnement", s: ["indications"],
    h: tab(["Maladie", "Coupable dans le plasma", "Cible", "Quand"], [["Guillain-Barré", "auto-anticorps", "gaine de myéline des nerfs périphériques", "réduire la gravité et la durée des symptômes"], ["Myasthénie grave", "anticorps bloquants", "récepteurs de l'acétylcholine (jonction neuromusculaire)", "en urgence, crise aiguë"], ["Sclérose en plaques", "éléments pathogènes de la poussée (non détaillés par le cours)", "système nerveux central", "seconde intention : poussée sévère résistante aux corticoïdes"], ["Hypercholestérolémie familiale réfractaire", "LDL", "artères", "hypolipémiants insuffisants"]]),
    n: [["memo", "« <b>G</b>uillain <b>M</b>ange <b>S</b>ans <b>H</b>uile » : <b>G</b>uillain-Barré, <b>M</b>yasthénie, <b>S</b>clérose en plaques, <b>H</b>ypercholestérolémie. Sans huile rappelle le LDL."], ["piege", "L'anémie par carence en fer n'est pas une indication : le fer manque, il n'y a rien à retirer."]] },
  { id: "ph-cibles", t: "Guillain-Barré et myasthénie : deux cibles", s: ["myeline", "jonction"],
    h: ul(["<b>Guillain-Barré</b> : le fil est abîmé. Les auto-anticorps attaquent la <b>gaine de myéline</b> du nerf périphérique, le message circule mal.", "<b>Myasthénie</b> : la prise est bouchée. Les anticorps occupent les <b>récepteurs de l'acétylcholine</b>, le muscle ne reçoit pas l'ordre."])
      + `<p>Dans les deux cas, retirer les anticorps du plasma laisse la cible récupérer.</p>`,
    n: [["memo", "« <b>Barré</b> » : le message est barré sur le <b>nerf</b>. <b>My</b>asthénie : <b>myo</b>, le muscle. La myéline appartient au nerf, pas au muscle."]] },
  { id: "ph-quand", t: "Première ou seconde intention",
    h: tab(["Situation", "Traitement de référence", "Place de la plasmaphérèse"], [["Poussée de sclérose en plaques", "corticoïdes (méthylprednisolone)", "seconde intention, si échec et poussée sévère"], ["Crise myasthénique", "traitements habituels insuffisants", "en urgence"], ["Hypercholestérolémie familiale", "hypolipémiants", "si insuffisants (forme réfractaire)"], ["Guillain-Barré", "", "réduit gravité et durée"]]),
    n: [["memo", "<b>SEP</b> : <b>S</b>econde intention, <b>É</b>chec des stéroïdes, <b>P</b>oussée sévère."]] },
  { id: "ph-confusions", t: "À ne pas confondre",
    h: tab(["Technique", "On retire", "On apporte"], [["Plasmaphérèse", "le plasma (anticorps, protéines, LDL)", "liquide de substitution"], ["Transfusion de PFC", "rien", "facteurs de coagulation"], ["IgIV", "rien", "anticorps de donneurs"], ["Dialyse (hors cours)", "eau et petites molécules (urée, créatinine)", ""], ["Transfusion de CGR", "rien", "globules rouges"]]) },
  { id: "ph-vf", t: "Vrai ou faux",
    h: vf([["La plasmaphérèse élimine les globules blancs responsables de la maladie.", "Faux. Toutes les cellules sont conservées et réinjectées."], ["Le plasma retiré est remplacé.", "Vrai : plasma de donneurs humains ou substitut artificiel."], ["Dans la sclérose en plaques, elle est proposée d'emblée.", "Faux : seconde intention, après échec des corticoïdes, dans une poussée sévère."], ["Dans la myasthénie, elle retire les anticorps qui bloquent les récepteurs de l'acétylcholine.", "Vrai, en urgence lors d'une crise."], ["Dans l'hypercholestérolémie familiale, la cible est un anticorps.", "Faux : c'est le LDL."], ["Dans Guillain-Barré, la myéline attaquée est celle du système nerveux central.", "Faux : celle des nerfs périphériques."]]) }
] },
/* ======================================================================= hématopoïèse */
hematopoiese: { resume: "D'où viennent les cellules du sang, qui les commande, et comment on greffe.", blocs: [
  { id: "he-sites", t: "Définition et sites", s: ["sites"],
    h: `<p><b>Hématopoïèse</b> : formation des cellules sanguines.</p>` + ul(["Fœtus : <b>foie et rate</b>.", "Naissance : <b>moelle osseuse</b>, site exclusif.", "Adulte : <b>bassin, sternum, vertèbres</b> ; le reste devient graisse (moelle jaune)."]),
    n: [["memo", "Adulte : « <b>BSV</b> », Bassin, Sternum, Vertèbres."], ["verif", "Deux synthèses, deux listes : ici bassin, sternum, vertèbres ; dans « Organes » s'ajoutent les côtes et les extrémités des os longs. Au cas clinique (prélèvement), la réponse attendue est bassin et sternum."]] },
  { id: "he-csh", t: "Cellules souches et lignées", s: ["lignees"],
    h: `<p>Deux propriétés des <b>CSH</b> : <b>auto-renouvellement</b> (se multiplier sans vieillir) et <b>multipotence</b> (donner toutes les cellules du sang).</p>` + ul(["<b>Myéloïde</b> : globules rouges, plaquettes, la plupart des globules blancs.", "<b>Lymphoïde</b> : uniquement les lymphocytes."]),
    n: [["memo", "<b>Lympho</b>ïde = <b>Lympho</b>cytes. Tout le reste est myéloïde."], ["piege", "Lymphocytes normaux, tout le reste baisse : le progéniteur touché est <b>myéloïde</b>."]] },
  { id: "he-regul", t: "Régulation", s: ["regulation"],
    h: ul(["<b>Niches hématopoïétiques</b> : microenvironnement de la moelle, survie des CSH.", "<b>Facteurs de croissance</b> : EPO (globules rouges), TPO (plaquettes)."]),
    n: [["memo", "<b>E</b>PO = <b>É</b>rythrocytes (rein). <b>T</b>PO = <b>T</b>hrombocytes (foie)."]] },
  { id: "he-greffes", t: "Autogreffe et allogreffe", s: ["greffes"],
    h: tab(["", "Autogreffe", "Allogreffe"], [["Donneur", "le patient", "personne saine, compatible HLA"], ["But", "reconstituer la moelle après une chimiothérapie massive (« sauvetage »)", "remplacer la moelle malade et attaquer la tumeur (effet GvL)"], ["Effet GvL", "non", "oui"]]),
    n: [["memo", "<b>Auto</b> = soi-même. <b>Allo</b> = un autre. <b>GvL</b> = Greffon versus Leucémie."], ["piege", "Le double avantage de l'allogreffe : remplacer la moelle <b>et</b> l'effet GvL. L'autogreffe n'a que le premier."]] },
  { id: "he-sources", t: "Sources de cellules souches", s: ["sources"],
    h: flux([["Moelle osseuse", "directement dans l'os"], ["Sang périphérique", "après stimulation médicamenteuse"], ["Sang de cordon", "très riche en CSH"]]),
    n: [["memo", "« <b>MSC</b> » : <b>M</b>oelle, <b>S</b>ang périphérique, <b>C</b>ordon."]] }
] },
/* ======================================================================= globule rouge */
"globule-rouge": { resume: "Une cellule vidée de tout ce qui n'est pas utile au transport de l'oxygène, et les carences qui l'empêchent de se former.", blocs: [
  { id: "gr-forme", t: "Forme et sacrifices", s: ["gr"],
    h: ul(["<b>Disque biconcave</b> : flexible dans les capillaires, surface d'échange maximale.", "Ni noyau ni organites : il ne se divise pas et ne répare pas ses protéines, d'où <b>120 jours</b> de vie.", "Pas de mitochondries : énergie par <b>glycolyse anaérobie</b>. Il ne consomme pas l'oxygène qu'il livre."]),
    n: [["memo", "Le livreur n'entame pas sa cargaison : pas de mitochondries, pas d'oxygène consommé."]] },
  { id: "gr-hb", t: "Hémoglobine", s: ["hb"],
    h: ul(["33 % du globule rouge.", "<b>Globines</b> : quatre chaînes. HbA (α2β2) chez l'adulte, HbF (α2γ2) chez le fœtus, d'affinité plus forte pour l'oxygène.", "<b>Hème</b> : un par chaîne, avec un atome de <b>fer ferreux (Fe²⁺)</b> qui fixe l'oxygène."]),
    n: [["memo", "Hb<b>A</b> = <b>A</b>dulte. Hb<b>F</b> = <b>F</b>œtus, <b>F</b>ixe plus <b>F</b>ort. Ferr<b>eux</b> = d<b>eux</b> (Fe²⁺)."]] },
  { id: "gr-patho", t: "Dyshémoglobines et hémoglobinopathies", s: ["faucille"],
    h: tab(["Anomalie", "Mécanisme", "Type"], [["Méthémoglobine", "fer oxydé (Fe³⁺), ne fixe plus l'oxygène", "dyshémoglobine (chimique)"], ["Carboxyhémoglobine", "CO, affinité 200 fois celle de l'oxygène", "dyshémoglobine (chimique)"], ["Drépanocytose", "HbS : fibres en hypoxie, faucille, caillots douloureux", "génétique, qualitative"], ["Thalassémies", "une chaîne trop peu fabriquée, anémie sévère", "génétique, quantitative"]]),
    n: [["memo", "<b>Th</b>alassémie = quan<b>T</b>ité ; <b>D</b>répanocytose = <b>D</b>éfaut de qualité. Hb<b>S</b> = <b>S</b>erpe."], ["piege", "Famille inconsciente près d'un poêle : <b>carboxy</b>hémoglobine (CO), pas méthémoglobine."]] },
  { id: "gr-crispr", t: "Thérapie génique (CRISPR-Cas9)", s: ["crispr"],
    h: flux([["Cellules", "souches hématopoïétiques du patient"], ["Geste", "désactiver le gène répresseur BCL11A"], ["Résultat", "l'HbF est de nouveau produite"], ["Effet", "elle compense le manque d'HbA"]]) + `<p>Approuvée en 2023.</p>`,
    n: [["memo", "<b>BCL11A</b> = le frein de l'HbF. On retire le frein."]] },
  { id: "gr-epo", t: "Érythropoïèse : la boucle de l'EPO", s: ["epo"],
    h: ul(["Lieu : <b>moelle osseuse</b>. Commande : <b>reins</b>.", "Hypoxie → les reins sécrètent l'<b>EPO</b> → la moelle fabrique des globules rouges.", "EPO de synthèse : néphrologie, cancérologie, néonatalogie."]),
    n: [["piege", "Insuffisance rénale + anémie sans carence : manque d'<b>EPO</b>. Traitement : EPO de synthèse."]] },
  { id: "gr-cofacteurs", t: "Les trois cofacteurs", s: ["cofacteurs"],
    h: tab(["", "Rôle", "Source", "Absorption, besoins"], [["Fer", "former l'hème", "héminique (animal) mieux absorbé que végétal", "vitamine C aide, thé (tanins) bloque ; stock = ferritine"], ["Vitamine B12", "division de l'ADN, système nerveux (myéline)", "exclusivement produits animaux", "estomac sain ; vegan : supplémentation"], ["Vitamine B9 (folates)", "ADN, avec la B12", "surtout légumes verts", "besoins accrus : grossesse"]])
      + `<p>Sans B12 : énormes globules rouges immatures. Grossesse : supplémentation en fer seulement si anémie ou carence prouvée.</p>`,
    n: [["memo", "<b>F</b>olates = <b>F</b>euilles ; <b>B</b>12 = <b>B</b>êtes et câ<b>B</b>les (nerfs). <b>F</b>e<b>R</b>ritine = <b>R</b>éserve ; trans<b>F</b>errine = trans<b>F</b>ert."],
      ["piege", "Végétalien + anémie + fourmillements : <b>B12</b> (la myéline). La B9 ne donne pas ces signes nerveux."],
      ["verif", "Le cas écrit « ferritine à 5 µg/dL » ; l'unité habituelle est le <b>µg/L</b> (ou ng/mL). Le sens ne change pas : réserves effondrées."]] }
] },
/* ======================================================================= anémies, transfusion */
anemies: { resume: "Ce que devient un globule rouge usé, pourquoi on en manque, et à qui on peut transfuser quoi.", blocs: [
  { id: "an-recyclage", t: "Fin de vie et recyclage", s: ["recyclage"],
    h: `<p>À <b>120 jours</b>, le globule rouge rigide est phagocyté par les macrophages : <b>rate</b> surtout, foie, moelle.</p>` + ul(["<b>Globine</b> : acides aminés réutilisés.", "<b>Fer</b> : stocké (ferritine) ou renvoyé à la moelle (transferrine).", "<b>Hème</b> : bilirubine non conjuguée (toxique, liposoluble) → albumine → foie → bilirubine conjuguée (soluble) → bile → intestin."]),
    n: [["memo", "Non conjuguée = pas e<b>n</b>core passée par le foie. <b>Sterco</b>biline = selles ; <b>uro</b>bilinogène = urines."], ["verif", "Couleur des urines : le cours cite l'urobilinogène. Le pigment jaune est plus précisément l'<b>urobiline</b>, forme oxydée de l'urobilinogène."]] },
  { id: "an-anemies", t: "Anémies centrales et périphériques", s: ["anemies"],
    h: `<p><b>Anémie</b> : baisse du taux d'hémoglobine. Signes de l'hypoxie : fatigue, pâleur, essoufflement, tachycardie, vertiges, maux de tête. Installation lente : souvent bien tolérée.</p>`
      + tab(["", "Centrale", "Périphérique"], [["Problème", "production", "perte ou destruction"], ["Causes", "fer (la plus fréquente), B12, B9", "hémorragie, hémolyse (drépanocytose, auto-immune)"], ["Indice", "carence, gros globules rouges fragiles (B12, B9)", "ictère si hémolyse"]]),
    n: [["memo", "Usine sans matière première = <b>centrale</b>. Camions perdus ou détruits = <b>périphérique</b>."], ["piege", "Carence en fer par saignement digestif chronique : l'anémie est <b>centrale</b> (la moelle manque de fer), même si le sang se perd. Drapeau rouge chez l'homme ou la femme ménopausée."]] },
  { id: "an-groupes", t: "Groupes sanguins", s: ["groupes"],
    h: tab(["", "ABO", "Rhésus (D)"], [["Antigène", "A, B, les deux ou aucun (O)", "D présent (Rh+) ou absent (Rh−)"], ["Anticorps", "<b>naturels</b>, systématiques", "<b>non naturels</b>, après sensibilisation"], ["Type", "IgM, grosses", "IgG, petites"], ["Erreur", "destruction immédiate, mortelle", "sensibilisation, anti-D"]]),
    n: [["memo", "Ig<b>M</b> = <b>M</b>assive (ne passe pas le placenta). Ig<b>G</b> = <b>G</b>rossesse (passe). <b>O</b> = zér<b>o</b> antigène."]] },
  { id: "an-compat", t: "Qui donne à qui", s: ["compat"], w: "compat",
    h: ul(["<b>Globules rouges</b> : les anticorps du <b>receveur</b> ne doivent pas attaquer les globules du donneur. Donneur universel O, receveur universel AB. Rh− reçoit du Rh−.", "<b>Plasma</b> : les anticorps du <b>donneur</b> ne doivent pas attaquer les globules du receveur. Donneur universel AB, receveur universel O."]),
    n: [["memo", "Globules rouges : <b>O</b>ffre à tous. Plasma : c'est l'<b>inverse</b>, AB offre à tous."], ["piege", "B− sans stock : O−. Du B+ chez un Rh− : sensibilisation et fabrication d'anti-D."]] },
  { id: "an-securite", t: "Sécurité transfusionnelle", s: ["securite"],
    h: flux([["2 groupes", "deux déterminations"], ["RAI", "moins de 3 jours"], ["Ordonnance", ""], ["Cross-match", "compatibilité au laboratoire"]]),
    n: [["memo", "« <b>2-3-O-C</b> » : <b>2</b> groupes, RAI de moins de <b>3</b> jours, <b>O</b>rdonnance, <b>C</b>ross-match."], ["verif", "Le cours place le test « ultime » au laboratoire. Texte officiel : le <b>contrôle ultime</b> (identité, puis compatibilité ABO) se fait <b>en présence du patient</b>, avant chaque poche ; le cross-match au laboratoire est obligatoire quand la RAI est positive (<a href=\"https://bulletins-officiels.social.gouv.fr/instruction-ndeg-dgspp4202697-du-19-juin-2026-relative-la-realisation-de-lacte-transfusionnel\" target=\"_blank\" rel=\"noopener\">instruction du 19 juin 2026</a>)."]] },
  { id: "an-rhesus", t: "Allo-immunisation fœto-maternelle", s: ["rhesus"], large: true,
    h: `<p>Cas classique : <b>mère Rh−, fœtus Rh+</b>.</p>`,
    n: [["memo", "1<sup>re</sup> grossesse : Ig<b>M</b>, <b>M</b>ur du placenta. Suivantes : Ig<b>G</b>, passent. Anti-D : <b>28</b> semaines et <b>72</b> heures."]] },
  { id: "an-mhf", t: "Conséquences et prévention",
    h: ul(["<b>Anémie sévère</b> : hépatosplénomégalie (foie et rate refabriquent des globules rouges).", "<b>Ictère nucléaire</b> : bilirubine toxique pour le cerveau du nouveau-né.", "<b>Anasarque fœto-placentaire</b> : insuffisance cardiaque et œdème généralisé, forme mortelle."])
      + `<p>Prévention : groupe, Rhésus et RAI de toute femme enceinte ; <b>anti-D</b> (Rhophylac, Rhogam) vers 28 semaines, après l'accouchement, après tout saignement.</p>`,
    n: [["piege", "Anasarque : les deux atteintes attendues sont l'<b>hépatosplénomégalie</b> et l'<b>insuffisance cardiaque</b> avec œdème généralisé."]] }
] },
/* ======================================================================= dons */
dons: { resume: "On transfuse seulement le composant manquant ; le don obéit à des règles chiffrées à savoir par cœur.", blocs: [
  { id: "dn-psl", t: "Trois produits sanguins labiles", s: ["psl"],
    h: tab(["", "CGR", "Concentré plaquettaire", "PFC"], [["Contenu", "globules rouges, hématocrite 60–70 %", "plaquettes, un peu de plasma", "tous les facteurs de coagulation"], ["Rôle", "transport d'oxygène", "traiter ou prévenir un saignement", "apporter les facteurs"], ["Indications", "hémorragie aiguë, anémie symptomatique", "thrombopénie, thrombopathie", "hémorragie massive, CIVD, insuffisance hépatique sévère"], ["Seuil", "Hb &lt; 7 g/dL (patient stable)", "&lt; 10 G/L (prophylaxie)", ""]]),
    n: [["memo", "<b>7</b> pour le rouge (g/dL), <b>10</b> pour les plaquettes (G/L). <b>PFC</b> : <b>F</b>acteurs de <b>C</b>oagulation."], ["piege", "Le PFC n'est <b>pas</b> un produit de remplissage volémique."]] },
  { id: "dn-artificiel", t: "Sang artificiel (HBOC)",
    h: ul(["Principe : hémoglobine purifiée, universelle, stérile, disponible en masse.", "Problème : l'hémoglobine libre est toxique pour les reins et piège le <b>NO</b> : vasoconstriction, hypertension.", "Bilan : échec pour le moment, aucun produit approuvé pour un usage courant."]),
    n: [["memo", "NO piégé = vaisseaux serrés (le NO dilate)."]] },
  { id: "dn-don", t: "Le don : principes et critères", s: ["don"],
    h: `<div class="g4"><div><p>4 piliers</p><p>bénévolat, anonymat, volontariat, non-profit</p></div><div><p>18 à 70 ans</p><p>65 ans pour plaquettes et plasma</p></div><div><p>50 kg au moins</p><p>éviter le malaise</p></div><div><p>6 par an (H), 4 (F)</p><p>8 semaines entre deux dons de sang total</p></div></div><p>En France, le don est géré par l'EFS. L'entretien préalable protège le donneur <b>et</b> le receveur.</p>`,
    n: [["memo", "« <b>BAVoN</b> » : <b>B</b>énévolat, <b>A</b>nonymat, <b>Vo</b>lontariat, <b>N</b>on-profit. « <b>6-4-8</b> » : 6 hommes, 4 femmes, 8 semaines."]] },
  { id: "dn-ci", t: "Contre-indications",
    h: tab(["Protège", "Motif", "Durée"], [["le donneur", "grossesse et &lt; 6 mois post-partum, anémie, cœur ou épilepsie non stabilisés", "selon la situation"], ["le receveur", "Creutzfeldt-Jakob (hormone de croissance avant 1989, Royaume-Uni 1980–1996)", "définitive"], ["le receveur", "antécédent de transfusion ou de greffe", "définitive"], ["le receveur", "tatouage, piercing, endoscopie, comportement sexuel à risque", "4 mois"], ["le receveur", "infection, antibiotiques", "2 semaines"], ["le receveur", "soins dentaires invasifs", "7 jours"], ["le receveur", "voyage en zone d'endémie (paludisme, dengue, Zika)", "variable"]]),
    n: [["memo", "« <b>T4-I2-D7</b> » : <b>T</b>atouage 4 mois, <b>I</b>nfection 2 semaines, <b>D</b>ents 7 jours. Greffe reçue : définitif."], ["piege", "48 kg, greffe de cornée et 5e don de l'année : trois motifs. Le poids et la fréquence (4 par an) écartent aussi la candidate, pas seulement la greffe."], ["verif", "Tatouage, piercing, endoscopie : <b>4 mois</b> dans le cours. Depuis le 1<sup>er</sup> septembre 2025, le délai en vigueur est de <b>2 mois</b> (<a href=\"https://ansm.sante.fr/actualites/lansm-fait-evoluer-le-questionnaire-prealable-au-don-de-sang\" target=\"_blank\" rel=\"noopener\">ANSM, arrêté du 10 avril 2025</a>)."]] },
  { id: "dn-qualif", t: "Qualification biologique et DGV", s: ["fenetre"],
    h: ul(["<b>Immuno-hématologie</b> : groupe ABO, phénotype Rhésus complet, RAI.", "<b>Agents infectieux</b> : sérologie + <b>DGV</b> (PCR) pour VIH, hépatites B, C, E, syphilis, paludisme, Chagas.", "Le DGV réduit la <b>fenêtre sérologique</b>."]),
    n: [["memo", "<b>DGV</b> cherche le <b>V</b>irus ; la sérologie cherche l'<b>a</b>nticorps, qui vient <b>a</b>près."], ["verif", "Paludisme et maladie de Chagas : le cours les cite parmi les maladies recherchées. En pratique, ces tests concernent surtout les donneurs exposés (séjour, origine)."]] }
] },
/* ======================================================================= leucocytes */
leucocytes: { resume: "Reconnaître chaque globule blanc à un indice, puis savoir qui parle à qui par le CMH.", blocs: [
  { id: "le-vue", t: "Vue d'ensemble", s: ["leucocytes"],
    h: tab(["Cellule", "Part", "Aspect", "Rôle", "Augmenté si"], [["Neutrophile", "40–75 %", "noyau à plusieurs lobes", "phagocytose des bactéries (explosion respiratoire, fer)", "infection bactérienne aiguë"], ["Éosinophile", "1–6 %", "noyau en lunettes, granules roses", "parasites, régulation de l'allergie", "allergie, parasitose"], ["Basophile", "&lt; 1 %", "histamine, héparine", "hypersensibilité immédiate (type I), IgE", "rare, LMC"], ["Monocyte", "2–10 %", "la plus grande cellule", "macrophage : nettoyage, cytokines, CPA", ""]]),
    n: [["memo", "<b>N</b>eutrophile = <b>N</b>ombreux ; <b>É</b>osinophile = v<b>E</b>rs ; <b>B</b>asophile = <b>B</b>ronches (allergie), en <b>B</b>as de la formule."], ["piege", "Noyau bilobé + retour de voyage = éosinophile. Pus + fièvre = neutrophile. IgE + asthme = basophile."]] },
  { id: "le-lymphos", t: "Lymphocytes et CMH", s: ["cmh"],
    h: tab(["Cellule", "Reconnaît par", "Fait", "Immunité"], [["B", "BCR (directement)", "plasmocyte (anticorps) ou B mémoire", "humorale"], ["T CD4+", "CMH II (CPA)", "chef d'orchestre : active B, CD8+, macrophages", "cellulaire, aide"], ["T CD8+", "CMH I", "tue : perforines, granzymes, apoptose", "cellulaire"], ["NK", "absence de CMH I", "tue les cellules sans CMH I", "innée"]])
      + `<p>CD4+ : cible du <b>VIH</b> ; leur destruction cause le SIDA. B mémoire : base de la <b>vaccination</b>.</p>`,
    n: [["memo", "Le produit fait 8 : CD<b>4</b> × CMH <b>II</b>, CD<b>8</b> × CMH <b>I</b>. NK : <b>N</b>o CMH I, <b>K</b>ill."], ["piege", "Le CD4+ ne tue pas. Une tumeur qui cache son CMH I échappe aux CD8+ mais pas aux NK."]] },
  { id: "le-nutrition", t: "Micronutriments et immunonutrition",
    h: tab(["Nutriment", "Effet"], [["Vitamine D", "freine l'auto-immunité, stimule les peptides antimicrobiens"], ["Vitamine C", "protège les leucocytes du stress oxydatif de la phagocytose"], ["Oméga-6 (acide arachidonique)", "précurseurs de l'inflammation (prostaglandines)"], ["Oméga-3 (EPA/DHA)", "molécules peu inflammatoires ou résolutives (résolvines) : MICI"]]),
    n: [["memo", "Oméga-<b>6</b> attise, oméga-<b>3</b> éteint."], ["piege", "Huile de poisson dans la maladie de Crohn : oméga-3 (résolvines), anti-inflammatoire."]] }
] },
/* ======================================================================= hémostase */
hemostase: { resume: "Trois étapes, un mot-clé par étape : clou plaquettaire, filet de fibrine, débris.", blocs: [
  { id: "hm-plaq", t: "Plaquettes", s: ["plaquettes"],
    h: ul(["Petites cellules discoïdes (2 à 4 µm) <b>sans noyau</b>, fragments de <b>mégacaryocytes</b>.", "150 à 400 G/L (150 000 à 400 000/mm³), vie de <b>8 à 10 jours</b>.", "Stimulées par la <b>TPO</b>, surtout fabriquée par le <b>foie</b>.", "Éliminées par les macrophages ; la rate en séquestre <b>un tiers</b>."]),
    n: [["memo", "TPO : <b>T</b> comme Thrombocytes. Durée : 8 à 10 jours, contre 120 pour le globule rouge."], ["verif", "Le cours écrit « 150 000 à 400 000/mm³ (ou G/L) ». En G/L, la norme est <b>150 à 400</b>."]] },
  { id: "hm-acteurs", t: "Trois acteurs",
    h: ul(["<b>Endothélium</b> : anti-thrombotique au repos ; lésé, il expose collagène et vWF et libère le facteur tissulaire.", "<b>Plaquettes</b> : premiers secours.", "<b>Facteurs de coagulation</b> : protéines du foie, notées en chiffres romains."]),
    n: [["memo", "« <b>1972</b> » : facteurs dépendants de la vitamine K, <b>10, 9, 7, 2</b>."]] },
  { id: "hm-etapes", t: "Les étapes, en images", s: ["hemostase"], large: true,
    h: "",
    n: [["memo", "Trois <b>A</b> dans l'ordre : <b>A</b>dhésion (GP Ib, vWF), <b>A</b>ctivation (TXA2, ADP), <b>A</b>grégation (GP IIb/IIIa, fibrinogène)."]] },
  { id: "hm-panne", t: "La panne et son étape",
    h: tab(["Situation", "Étape en cause", "Réponse attendue"], [["Plaquettes normales, ne collent pas au collagène, GP Ib normal", "adhésion", "facteur de von Willebrand"], ["Clou formé mais fragile, pas de filet", "hémostase secondaire", "thrombine, qui fait la fibrine"], ["Facteurs II, VII, IX, X non fonctionnels", "facteurs dépendants de la vitamine K", "carence en vitamine K"], ["Plaquettes 90 000/mm³", "production", "thrombopénie, TPO, foie"], ["Jambe gonflée, caillot suspecté", "fibrinolyse", "D-dimères"]]),
    n: [["verif", "« t-PA (comme l'urokinase) » : l'urokinase est un autre activateur du plasminogène, le <b>u-PA</b>. Réponse du cours : t-PA."]] }
] },
/* ======================================================================= organes */
organes: { resume: "La moelle fabrique, la rate filtre ; en cabinet, repérer les situations où l'on s'arrête.", blocs: [
  { id: "or-moelle", t: "Moelle osseuse", s: ["moelle"],
    h: ul(["Site principal de l'hématopoïèse. Enfant : tous les os.", "Adulte : <b>moelle rouge</b> dans les os plats et courts (bassin, sternum, vertèbres, côtes) et les extrémités des os longs ; le reste est jaune.", "Lieu de naissance des lymphocytes B et T, et de <b>maturation des lymphocytes B</b> (apprennent à tolérer le soi)."]),
    n: [["memo", "<b>B</b> mûrit dans l'os (<b>B</b>one)."]] },
  { id: "or-rate", t: "La rate", s: ["rate"],
    h: ul(["Hypocondre gauche, 9e à 11e côtes, <b>impalpable</b> à l'état sain, descend à l'inspiration avec le diaphragme.", "<b>Pulpe rouge</b> : filtration, hémocathérèse, recyclage du fer, réservoir (jusqu'à un tiers des plaquettes).", "<b>Pulpe blanche</b> : immunité contre les pathogènes du sang, surtout les <b>bactéries encapsulées</b> (pneumocoque)."]),
    n: [["memo", "Ligaments : « <b>P</b>apa <b>G</b>ère <b>S</b>on <b>C</b>olis » : <b>P</b>hréno-splénique, <b>G</b>astro-splénique, <b>S</b>pléno-rénal, phrénico-<b>C</b>olique gauche (l'étagère). Pulpe <b>rouge</b> : globules rouges ; <b>blanche</b> : globules blancs."], ["verif", "Le cours donne pulpe rouge 80 % et pulpe blanche 25 % : le total dépasse 100 %. À confirmer auprès de l'enseignant."]] },
  { id: "or-drapeaux", t: "Drapeaux rouges en cabinet",
    h: tab(["Signe", "Évoque", "Conduite"], [["Pôle inférieur de la rate palpable à l'inspiration", "splénomégalie (infection, hypertension portale…)", "contre-indication absolue à toute manipulation locale (rupture, choc hémorragique)"], ["Hématomes disproportionnés, épistaxis, gencives, ménorragies, coupures qui saignent", "défaut de coagulation", "alerte médicale"], ["Mollet douloureux, chaud, rouge, gonflé", "thrombose veineuse profonde (excès de coagulation)", "urgence (embolie pulmonaire)"]]),
    n: [["memo", "Saigner trop = <b>défaut</b> ; caillot = <b>excès</b>. Rate palpable : arrêt."]] },
  { id: "or-medocs", t: "Médicaments et hématome", s: ["sites_action"],
    h: tab(["", "Antiplaquettaires", "Anticoagulants"], [["Exemples", "aspirine/Kardegic, Plavix", "AVK (Coumadine), AOD (Xarelto)"], ["Action", "moins d'agrégation", "pas de filet de fibrine"], ["Risque", "modéré", "significatif"], ["Conduite", "prudence sur le structurel", "thrust et tissulaire profond déconseillés ; fonctionnel, tissulaire doux"]]),
    n: [["piege", "Coumadine : <b>anticoagulant</b> (AVK), pas antiplaquettaire."]] },
  { id: "or-hematome", t: "Hématome et fibrose",
    h: flux([["Sang extravasé", "restriction liquidienne"], ["Inflammation locale", "microcirculation perturbée"], ["Fibrose", "adhérences fasciales"], ["Raideur", "si résorption lente"]]),
    n: [["memo", "Sang qui sort → inflammation → fibrose → frein au mouvement."]] },
  { id: "or-osteo", t: "Intérêt ostéopathique",
    h: `<p>Libérer la <b>loge splénique</b> : confort digestif, dynamique ventilatoire (diaphragme gauche), vitalité post-infectieuse.</p>`,
    n: [["piege", "Toujours vérifier d'abord que la rate n'est pas palpable."]] }
] }
};

/* Valeurs à connaître */
H.chiffres = [
  { ch: "plasma", q: "Part du plasma dans le sang", r: "55 %" }, { ch: "plasma", q: "Part des éléments figurés", r: "45 %" }, { ch: "plasma", q: "Eau du plasma", r: "90 à 92 %" },
  { ch: "plasma", q: "Protéines plasmatiques", r: "60 à 80 g/L (6 à 8 %)" }, { ch: "plasma", q: "Albumine", r: "35 à 50 g/L", m: "Sous 35 : œdèmes." }, { ch: "plasma", q: "Globulines", r: "20 à 35 g/L" }, { ch: "plasma", q: "Fibrinogène", r: "2 à 4 g/L" },
  { ch: "proprietes", q: "Volume plasmatique (adulte 70 kg)", r: "3 à 3,5 L" }, { ch: "proprietes", q: "Viscosité du plasma", r: "1,5 à 2 fois celle de l'eau" }, { ch: "proprietes", q: "pH du plasma", r: "7,35 à 7,45" }, { ch: "proprietes", q: "Osmolarité plasmatique", r: "280 à 295 mOsm/L" }, { ch: "proprietes", q: "Pression oncotique", r: "environ 25 mmHg, albumine à 80 %" },
  { ch: "globule-rouge", q: "Durée de vie du globule rouge", r: "120 jours" }, { ch: "globule-rouge", q: "Part de l'hémoglobine dans le globule rouge", r: "33 %" }, { ch: "globule-rouge", q: "Affinité du CO pour l'hémoglobine, par rapport à l'oxygène", r: "200 fois supérieure" },
  { ch: "anemies", q: "Âge maximal de la RAI avant transfusion", r: "moins de 3 jours" }, { ch: "anemies", q: "Nombre de déterminations du groupe avant transfusion", r: "2" }, { ch: "anemies", q: "Anti-D pendant la grossesse", r: "vers 28 semaines" }, { ch: "anemies", q: "Délai de l'anti-D après l'accouchement", r: "72 heures" },
  { ch: "dons", q: "Hématocrite d'un CGR", r: "60 à 70 %" }, { ch: "dons", q: "Seuil habituel de transfusion de CGR (patient stable)", r: "Hb < 7 g/dL" }, { ch: "dons", q: "Seuil prophylactique pour les plaquettes", r: "< 10 G/L" }, { ch: "dons", q: "Âge pour donner son sang", r: "18 à 70 ans (65 pour plaquettes et plasma)" }, { ch: "dons", q: "Poids minimal", r: "50 kg" }, { ch: "dons", q: "Nombre de dons par an (hommes, femmes)", r: "6 et 4", m: "6-4-8." }, { ch: "dons", q: "Délai entre deux dons de sang total", r: "8 semaines" }, { ch: "dons", q: "Post-partum : délai avant de donner", r: "6 mois" }, { ch: "dons", q: "Tatouage, piercing, endoscopie : inaptitude", r: "4 mois", m: "Valeur du cours ; 2 mois depuis septembre 2025." }, { ch: "dons", q: "Infection ou antibiotiques : inaptitude", r: "2 semaines" }, { ch: "dons", q: "Soins dentaires invasifs : inaptitude", r: "7 jours", m: "T4-I2-D7." }, { ch: "dons", q: "Royaume-Uni : période à risque", r: "1980 à 1996" }, { ch: "dons", q: "Hormones de croissance à risque", r: "avant 1989" },
  { ch: "leucocytes", q: "Neutrophiles", r: "40 à 75 %" }, { ch: "leucocytes", q: "Éosinophiles", r: "1 à 6 %" }, { ch: "leucocytes", q: "Basophiles", r: "< 1 %" }, { ch: "leucocytes", q: "Monocytes", r: "2 à 10 %" },
  { ch: "hemostase", q: "Plaquettes normales", r: "150 à 400 G/L" }, { ch: "hemostase", q: "Taille des plaquettes", r: "2 à 4 µm" }, { ch: "hemostase", q: "Durée de vie des plaquettes", r: "8 à 10 jours" }, { ch: "hemostase", q: "Part des plaquettes dans la rate", r: "un tiers" }, { ch: "hemostase", q: "Facteurs dépendants de la vitamine K", r: "II, VII, IX, X", m: "1972." },
  { ch: "organes", q: "Côtes en regard de la rate", r: "9e à 11e" }
];
/* résumé du cours (onglet Résumé) : l'essentiel de chaque chapitre, repris des fiches (toute retouche se vérifie contre elles) */
H.essentiel = {
  plasma: ["<b>Plasma</b> : partie liquide du sang non coagulé (contient le fibrinogène) ; <b>sérum</b> : liquide après coagulation, sans fibrinogène.",
    "Protéines : albumine (35–50 g/L), globulines (20–35 g/L), fibrinogène (2–4 g/L).",
    "Albumine : principale source de la <b>pression oncotique</b> ; sa baisse fait fuir l'eau vers les tissus (œdèmes).",
    "Électrophorèse : alpha (inflammation), bêta (transport : fer, LDL), gamma (anticorps).",
    "Déchets : créatinine (muscle), urée, bilirubine (hème)."],
  proprietes: ["Aspect : lactescent (graisses), jaune foncé (bilirubine), rosé (hémolyse).",
    "Osmolarité surtout due au sodium ; pression oncotique due aux protéines.",
    "Cinq fonctions : transport, hémostase, équilibre (pH, eau), défense, thermorégulation.",
    "Le foie fabrique albumine et facteurs de coagulation : foie malade = albumine et TP bas.",
    "Plasma thérapeutique : plasma frais congelé (facteurs V et VIII fragiles)."],
  plasmapherese: ["Principe : le coupable circule dans le plasma ; on retire le plasma et on rend les cellules.",
    "Indications : Guillain-Barré, myasthénie, sclérose en plaques (poussée sévère, échec des corticoïdes), hypercholestérolémie familiale (LDL).",
    "Guillain-Barré : anticorps contre la myéline du nerf ; myasthénie : anticorps contre les récepteurs de l'acétylcholine du muscle.",
    "SEP : plasmaphérèse en seconde intention."],
  hematopoiese: ["Hématopoïèse adulte : moelle rouge des os plats (bassin, sternum, vertèbres).",
    "Cellule souche → lignée <b>lymphoïde</b> (lymphocytes) ou <b>myéloïde</b> (tout le reste).",
    "Régulation : <b>EPO</b> (rein) pour les globules rouges, <b>TPO</b> (foie) pour les plaquettes.",
    "Greffe : autogreffe (soi-même) ou allogreffe (donneur, effet greffon contre leucémie) ; sources : moelle, sang périphérique, cordon."],
  "globule-rouge": ["Globule rouge sans noyau ni mitochondries : transport de l'oxygène sans en consommer ; vie de 120 jours.",
    "Hémoglobine : fer ferreux (Fe²⁺) ; HbA chez l'adulte, HbF chez le fœtus (affinité plus forte).",
    "Thalassémie = défaut de quantité ; drépanocytose = défaut de qualité (HbS).",
    "Cofacteurs de l'érythropoïèse : fer (réserve = ferritine, transport = transferrine), vitamine B12, folates."],
  anemies: ["Fin de vie : hémoglobine → bilirubine non conjuguée → conjuguée par le foie → stercobiline (selles), urobilinogène (urines).",
    "Anémies <b>centrales</b> (production insuffisante) ou <b>périphériques</b> (pertes, destruction).",
    "Groupes ABO : anticorps naturels IgM ; O = aucun antigène. Globules rouges : O donneur universel ; plasma : AB donneur universel.",
    "Sécurité transfusionnelle : deux déterminations du groupe, RAI de moins de 3 jours, ordonnance, épreuve de compatibilité (cross-match).",
    "Allo-immunisation Rhésus : IgG qui passent le placenta à partir de la 2e grossesse ; prévention par anti-D (28 semaines, dans les 72 h)."],
  dons: ["Produits sanguins labiles : concentrés de globules rouges (seuil 7 g/dL), plaquettes (seuil 10 G/L), plasma frais congelé (facteurs de coagulation).",
    "Don : bénévolat, anonymat, volontariat, non-profit ; sang total 6 fois par an pour un homme, 4 pour une femme, 8 semaines d'intervalle.",
    "Contre-indications temporaires : tatouage 4 mois, infection 2 semaines, soins dentaires 7 jours ; greffe reçue : définitive.",
    "Qualification : sérologies (anticorps) et dépistage génomique viral (virus)."],
  leucocytes: ["Polynucléaires neutrophiles (les plus nombreux, bactéries), éosinophiles (parasites, allergie), basophiles (allergie) ; monocytes ; lymphocytes.",
    "Lymphocytes T CD4 ↔ CMH II, T CD8 ↔ CMH I ; NK : tuent les cellules sans CMH I.",
    "Immunonutrition : oméga-6 pro-inflammatoires, oméga-3 anti-inflammatoires."],
  hemostase: ["Plaquettes : produites sous l'effet de la TPO, vie de 8 à 10 jours.",
    "Hémostase primaire : <b>adhésion</b> (GP Ib, facteur de Willebrand), <b>activation</b> (TXA2, ADP), <b>agrégation</b> (GP IIb/IIIa, fibrinogène) : clou plaquettaire.",
    "Coagulation : filet de fibrine ; facteurs dépendants de la vitamine K : II, VII, IX, X.",
    "Fibrinolyse : dissolution du caillot."],
  organes: ["Moelle osseuse : production des cellules ; maturation des lymphocytes B.",
    "Rate : filtre du sang ; pulpe rouge (globules rouges), pulpe blanche (lymphocytes) ; en regard des 9e à 11e côtes.",
    "Drapeaux rouges en cabinet : saignements anormaux, signes de caillot, rate palpable : arrêt et orientation.",
    "Anticoagulants et antiplaquettaires : risque d'hématome ; hématome → inflammation → fibrose → frein au mouvement."]
};
})();
