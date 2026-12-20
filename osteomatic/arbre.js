/* =====================================================================
   OsteoMatic : arbre de l'anamnèse (questions → techniques du cours).
   Rédigé d'après les fiches du site : T.O.G. P1 et P2 (action, pièges, installation de chaque technique), M.E. (motifs de
   consultation, dysfonctions primaires et secondaires), Ostéopathie crânienne (théorie, remarques des techniques), Estomac
   (indications, contre-indications, tests, diagnostic de mobilité, moyens d'union). Rien n'est ajouté au cours : un lien
   qui n'y est pas écrit est signalé « À vérifier » (v), jamais présenté comme acquis.

   Nœuds (NOEUDS) :
   - question Oui / Non : { q, s?, l? (liste affichée), src: [clés de COURS], oui, non, nsp?: false (pas de « Je ne sais pas ») }
   - question à choix   : { c, s?, o: [{ t, s?, pic? (zone illustrée), va? (nœud suivant) | r? (résultat) }], nsp? (cible de « Je ne sais pas ») }
   - cible = identifiant d'un nœud (texte) ou résultat (objet).
   Résultat : { titre?, x (raisonnement), t: [techniques], al? (alerte), n? (note), v? (à vérifier), aussi?: [techniques], vide? (sans technique), src? }
   Technique : "tog:<id>" (tog/techniques.js, techniques-p1.js), "cr:<numéro>" (cranien/donnees.js), "es:<id>" (ESTOMAC ci-dessous).
   Identifiants des nœuds : clés de l'historique gardé dans l'onglet ; ne pas les réutiliser pour une autre question.
   Contrôle : node --test tests/osteomatic.test.mjs (chaque technique atteinte, chaque référence connue).
   ===================================================================== */

/* Fiches du cours citées (lien ouvert depuis le résultat) */
export const COURS = {
  "me-coude": ["M.E. · Coude", "outils/me-revision.html#cat-coude"],
  "me-epaule": ["M.E. · Épaule", "outils/me-revision.html#cat-epaule"],
  "me-poignet": ["M.E. · Poignet et main", "outils/me-revision.html#cat-poignet"],
  "me-thorax": ["M.E. · Rachis thoracique", "outils/me-revision.html#cat-thorax"],
  "cr-bases": ["Crânien · Repères essentiels", "outils/cranien.html#theorie/bases"],
  "cr-occiput": ["Crânien · Occiput", "outils/cranien.html#theorie/occiput"],
  "cr-temporal": ["Crânien · Temporal", "outils/cranien.html#theorie/temporal"],
  "cr-sphenoide": ["Crânien · Sphénoïde", "outils/cranien.html#theorie/sphenoide"],
  "cr-nerfs": ["Crânien · Nerfs crâniens", "outils/cranien.html#theorie/nerfs"],
  "cr-mtr": ["Crânien · Membranes, sinus et sacrum", "outils/cranien.html#theorie/mtr"],
  "es-indic": ["Estomac · Indications", "outils/estomac.html#indications"],
  "es-reperage": ["Estomac · Repérage", "outils/estomac.html#reperage"],
  "es-diag": ["Estomac · Diagnostic de mobilité", "outils/estomac.html#diagnostic"],
  "es-tests": ["Estomac · Tests", "outils/estomac.html#tests"],
  "es-lig": ["Estomac · Moyens d'union", "outils/estomac.html#ligaments"],
  "es-tech": ["Estomac · Techniques", "outils/estomac.html#techniques"],
  "tog-bassin": ["T.O.G. · Bassin et hanche", "outils/tog.html?annee=p1&ch=bassin"],
  "tog-genou": ["T.O.G. · Genou", "outils/tog.html?annee=p1&ch=genou"],
  "tog-cheville": ["T.O.G. · Cheville et pied", "outils/tog.html?annee=p1&ch=cheville"],
  "tog-lombaire": ["T.O.G. · Rachis lombaire", "outils/tog.html?annee=p1&ch=lombaire"],
  "tog-epaule-p1": ["T.O.G. · Épaule, 1re partie", "outils/tog.html?annee=p1&ch=epaule-p1"],
  "tog-epaule": ["T.O.G. · Épaule, 2e partie", "outils/tog.html?annee=p2&ch=epaule"],
  "tog-coude": ["T.O.G. · Coude", "outils/tog.html?annee=p2&ch=coude"],
  "tog-poignet": ["T.O.G. · Poignet et main", "outils/tog.html?annee=p2&ch=poignet"],
  "tog-thorax": ["T.O.G. · Thorax et rachis dorsal", "outils/tog.html?annee=p2&ch=thorax"],
};

/* Les 7 techniques de l'estomac (P2, Viscéral) : texte repris de outils/estomac.html (onglet Techniques), à tenir à jour avec lui. */
export const ESTOMAC = [
  { id: "t-phrenique", titre: "Ligament gastro-phrénique", pos: "dd", inst: "Décubitus, tête relevée, jambes fléchies ; praticien debout à droite.",
    but: "Abaisser l'insertion gastrique pendant que le diaphragme remonte la sienne à l'expiration. Ligament raccourci : estomac en élévation (dysfonction d'expiration)." },
  { id: "t-epiploon", titre: "Petit épiploon", pos: "dd", inst: "Décubitus, tête relevée, jambes fléchies ; praticien debout à gauche.",
    but: "Éloigner la petite courbure du foie : estomac en abaissement et rotation horaire à l'inspiration, foie refoulé sous les côtes à l'expiration." },
  { id: "t-colique", titre: "Ligament gastro-colique", pos: "dd", inst: "Décubitus, tête relevée, jambes fléchies ; praticien debout à droite.",
    but: "Éloigner la grande courbure du côlon transverse. Ligament raccourci : estomac en abaissement (dysfonction d'inspiration)." },
  { id: "t-splenique", titre: "Épiploon gastro-splénique", pos: "dd", inst: "Décubitus, tête relevée, jambes fléchies ; praticien debout à droite.",
    but: "Éloigner la partie moyenne de la grande courbure de la rate, repérée au préalable par percussion. Raccourci : estomac en rotation antihoraire (dysfonction d'expiration)." },
  { id: "t-elevation", titre: "Élévation de l'estomac", pos: "dl", inst: "Décubitus latéral droit, jambes fléchies, bras gauche en abduction ; praticien debout derrière.",
    but: "Libérer les fixations inférieures et replacer l'estomac sous l'hypochondre gauche." },
  { id: "t-hiatale", titre: "Hernie hiatale (en décubitus)", pos: "dd", inst: "Décubitus, jambes fléchies ; praticien debout à la tête.",
    but: "Libérer les fixations supérieures pour majorer l'abaissement de l'estomac, puis levier cervical (extension puis rotation droite) et déglutition." },
  { id: "t-pylore", titre: "Normalisation pyloro-sous-hépatique", pos: "dd", inst: "Décubitus, jambes fléchies ; praticien debout à gauche.",
    but: "Libérer les contraintes du pylore sur le bord libre du petit épiploon et le pédicule hépatique ; normaliser un pylore hypertonique." },
];

/* Zones de la première question et de la liste des techniques */
export const ZONES = [
  { id: "tete", nom: "Tête", sous: "Crâne, nerfs crâniens" },
  { id: "ms", nom: "Membre supérieur", sous: "Épaule, coude, poignet, main" },
  { id: "tr", nom: "Tronc", sous: "Dos, thorax, ventre, bassin" },
  { id: "mi", nom: "Membre inférieur", sous: "Hanche, genou, cheville, pied" },
];
/* Rangement de la liste « Techniques » (ordre d'affichage) ; place de chaque technique : groupeDe() dans app.js */
export const GROUPES = [
  { id: "cr-occiput", zone: "tete", nom: "Occiput" },
  { id: "cr-temporal", zone: "tete", nom: "Temporal" },
  { id: "cr-sphenoide", zone: "tete", nom: "Sphénoïde" },
  { id: "epaule", zone: "ms", nom: "Épaule" },
  { id: "coude", zone: "ms", nom: "Coude et avant-bras" },
  { id: "poignet", zone: "ms", nom: "Poignet et main" },
  { id: "thorax", zone: "tr", nom: "Rachis dorsal et thorax" },
  { id: "lombaire", zone: "tr", nom: "Rachis lombaire" },
  { id: "estomac", zone: "tr", nom: "Ventre : estomac" },
  { id: "sacro-iliaque", zone: "tr", nom: "Bassin : sacro-iliaque" },
  { id: "hanche", zone: "mi", nom: "Hanche" },
  { id: "genou", zone: "mi", nom: "Genou" },
  { id: "cheville", zone: "mi", nom: "Cheville et pied" },
];

const ARRET = "Arrêt immédiat en cas de signes neurovégétatifs : sudation, douleur vive, défense, forte nausée ou vomissements, vertiges, troubles du rythme cardiaque (cours Estomac).";
const EPAULE = "Anamnèse de l'épaule, questions obligatoires (M.E.) : latéralité, activité sportive, profession et ergonomie du poste de travail, utilisation de la ceinture scapulaire.";
const THORAX = "M.E. : FRS et ERS primaires traumatiques (une vertèbre, entorse possible) ; NSR adaptative (scoliose) ; flexion bilatérale secondaire (hyperlordose lombaire, grossesse), extension bilatérale secondaire (whiplash).";
const DEDUIT = "Techniques choisies d'après les dysfonctions associées : lien déduit, non écrit dans les fiches.";

export const DEPART = "zone";

export const NOEUDS = {
  zone: {
    c: "Où se situe la douleur ?", s: "Zone de la plainte principale.",
    o: [
      { t: "Tête", s: "Crâne, nerfs crâniens", pic: "tete", va: "tete" },
      { t: "Membre supérieur", s: "Épaule, coude, poignet, main", pic: "ms", va: "ms" },
      { t: "Tronc", s: "Dos, thorax, ventre, bassin", pic: "tr", va: "tr" },
      { t: "Membre inférieur", s: "Hanche, genou, cheville, pied", pic: "mi", va: "mi" },
    ],
  },

  /* ---------------- Tête : ostéopathie crânienne (P2) ---------------- */
  tete: {
    q: "Traumatisme de type coup du lapin ?", s: "Whiplash : projection vers le point d'impact puis rebond, en hyperflexion et en hyperextension du cou.", src: ["cr-mtr"],
    oui: { titre: "Suites de whiplash", t: ["cr:26", "cr:27"], aussi: ["cr:23", "cr:18"], src: ["cr-mtr"],
      x: "Le cours décrit des dysfonctions crânio-sacrées après un whiplash : occipito-mastoïdienne et trou déchiré postérieur (foramen jugulaire), temporaux, occiput et 4e ventricule ; aussi des dysfonctions sacrées et des charnières OAA, C7/D1, D12/L1, L5/S1." },
    non: "tete-yeux",
  },
  "tete-yeux": {
    q: "Troubles visuels ou oculomoteurs ?", s: "Vision double, strabisme, paupière tombante (nerfs III, IV, VI) ; nerf optique (II).", src: ["cr-nerfs"],
    oui: { titre: "Nerfs de l'œil", t: ["cr:33", "cr:32"], src: ["cr-nerfs", "cr-sphenoide"],
      x: "Traitement ostéopathique des nerfs III, IV et VI selon le cours : dure-mère (manchon intra-orbitaire, tente), fente sphénoïdale, fronto-sphénoïdale, pétro-sphénoïdale, paroi du sinus caverneux. Le VI passe sur l'apex du rocher, sous le ligament de Grüber, mis en tension par la libération sphéno-pétro-basilaire. Nerf optique (II) : tente du cervelet, petite aile du sphénoïde, orbite." },
    non: "tete-oreille",
  },
  "tete-oreille": {
    q: "Troubles de l'audition ou de l'équilibre ?", s: "Nerf vestibulo-cochléaire (VIII) : audition et équilibre.", src: ["cr-nerfs"],
    oui: { titre: "Nerf vestibulo-cochléaire (VIII)", t: ["cr:23"], src: ["cr-nerfs", "cr-temporal"],
      x: "Traitement ostéopathique du VIII selon le cours : temporal (V-spread), dure-mère (fosse postérieure, tente), trompes d'Eustache. Parmi les techniques 18 à 34 : diagnostic et traitement du temporal ; le V-spread n'a pas de fiche." },
    non: "tete-enfant",
  },
  "tete-enfant": {
    q: "Nourrisson ou jeune enfant ?", s: "Crâne en cours d'ossification : lésions intra-osseuses possibles à la naissance.", src: ["cr-occiput"],
    oui: { titre: "Crâne de l'enfant", t: ["cr:21"], src: ["cr-occiput"],
      x: "L'occiput a de nombreux points d'ossification, vulnérables aux lésions intra-osseuses de la naissance (techniques pédiatriques : platy-basia, parties condylaires, écaille). L'étalement de la base est présenté comme une technique pédiatrique dans le Prezi." },
    non: "tete-drainage",
  },
  "tete-drainage": {
    q: "Drainage veineux du crâne recherché ?", s: "Sinus veineux : sillon du sinus sigmoïde sous Astérion, veine jugulaire interne au foramen jugulaire.", src: ["cr-bases", "cr-occiput"],
    oui: { titre: "Drainage des sinus veineux", t: ["cr:20", "cr:25", "cr:27"], src: ["cr-bases", "cr-occiput", "cr-temporal"],
      x: "Astérion recouvre le sillon du sinus sigmoïde : zone fondamentale du drainage des sinus veineux du crâne. La veine jugulaire interne, qui assure environ 95 % du retour veineux, passe dans la partie postérieure du foramen jugulaire." },
    non: "tete-but",
  },
  "tete-but": {
    c: "Étape de la séance ?",
    o: [
      { t: "Diagnostic du MRP", s: "Flexion/extension de la SSB, RE/RI des os pairs",
        r: { titre: "Diagnostic du mécanisme respiratoire primaire", t: ["cr:18", "cr:30", "cr:23"], src: ["cr-bases"],
          x: "Test de la dynamique de flexion/extension de la SSB par l'occiput ou par le sphénoïde, et de la RE/RI et de la RA/RP du temporal. Dysfonction : asymétrie d'amplitude d'un paramètre par rapport à l'autre ; technique directe (dans la restriction) ou indirecte (dans la dysfonction)." } },
      { t: "Libération d'une suture", s: "Restriction repérée sur une suture", va: "tete-os" },
    ],
  },
  "tete-os": {
    c: "Autour de quel os ?",
    o: [
      { t: "Occiput", s: "Lambdoïde, Astérion, base", va: "tete-occ" },
      { t: "Temporal", s: "Écaille, mastoïde, rocher", va: "tete-tmp" },
      { t: "Sphénoïde", s: "Grande aile, fente sphénoïdale, Ptérion", va: "tete-sph" },
    ],
  },
  "tete-occ": {
    c: "Quelle zone de l'occiput ?",
    o: [
      { t: "Suture lambdoïde", r: { t: ["cr:19"], src: ["cr-occiput"] } },
      { t: "Astérion", r: { t: ["cr:20"], src: ["cr-bases"] } },
      { t: "Base du crâne", s: "Étalement de la base", r: { t: ["cr:21"], src: ["cr-occiput"] } },
    ],
  },
  "tete-tmp": {
    c: "Quelle suture du temporal ?",
    o: [
      { t: "Pariéto-squameuse", r: { t: ["cr:24"], src: ["cr-temporal"] } },
      { t: "Mastoïde et pariétal", r: { t: ["cr:25"], src: ["cr-temporal"] } },
      { t: "Occipito-mastoïdienne", r: { t: ["cr:26"], src: ["cr-temporal"] } },
      { t: "Foramen jugulaire (TDP)", r: { t: ["cr:27"], src: ["cr-occiput"] } },
      { t: "Pétro-jugulaire", r: { t: ["cr:28"], src: ["cr-temporal"] } },
      { t: "Pétro-basilaire", r: { t: ["cr:29"], src: ["cr-temporal"] } },
    ],
  },
  "tete-sph": {
    c: "Quelle zone du sphénoïde ?",
    o: [
      { t: "Sphéno-squameuse", r: { t: ["cr:31"], src: ["cr-sphenoide"] } },
      { t: "Sphéno-pétro-basilaire", r: { t: ["cr:32"], src: ["cr-sphenoide"] } },
      { t: "Fente sphénoïdale", s: "Petite aile et grande aile", r: { t: ["cr:33"], src: ["cr-sphenoide"] } },
      { t: "Ptérion", r: { t: ["cr:34"], src: ["cr-bases"] } },
    ],
  },

  /* ---------------- Membre supérieur ---------------- */
  ms: {
    c: "Quelle région ?",
    o: [
      { t: "Épaule", s: "Gléno-humérale, clavicule, scapula", va: "ep" },
      { t: "Coude et avant-bras", va: "co" },
      { t: "Poignet et main", va: "po" },
    ],
  },
  ep: {
    q: "Choc sur l'avant ou le dessus de l'épaule, ou traction dans l'axe du bras ?", s: "Mécanismes des dysfonctions de la clavicule.", src: ["me-epaule"],
    oui: { titre: "Clavicule", t: ["tog:ep-sc-clavicule"], n: EPAULE, src: ["me-epaule", "tog-epaule"],
      x: "M.E. : clavicule présternale après un choc d'avant en arrière sur la face antérieure de l'épaule ; suprasternale après un choc sur le dessus de l'épaule ou une traction dans l'axe du membre. T.O.G. : mobilisation de la clavicule et de la sterno-claviculaire, et dans une moindre mesure de l'acromio-claviculaire." },
    non: "ep-trapeze",
  },
  "ep-trapeze": {
    q: "Douleur du haut de l'épaule, trapèze tendu ?", s: "Trapézalgie, motif de consultation de l'épaule.", src: ["me-epaule"],
    oui: { titre: "Trapézalgie", t: ["tog:th-trapeze"], n: EPAULE, src: ["me-epaule", "tog-thorax"],
      x: "M.E. : la trapézalgie fait partie des motifs de consultation de l'épaule ; le rachis cervical est relié à l'épaule par l'élévateur de la scapula, le trapèze et les rhomboïdes. T.O.G. : étirement du faisceau supérieur du trapèze, en procubitus." },
    non: "ep-scap",
  },
  "ep-scap": {
    q: "Scapula peu mobile ou mal placée ?", s: "Hypertonie de ses muscles ou scoliose : dysfonctions scapulo-serrato-thoraciques.", src: ["me-epaule"],
    oui: { titre: "Scapulo-thoracique", t: ["tog:e1-scap-pv", "tog:e1-scap-dl"], n: EPAULE, src: ["me-epaule", "tog-epaule-p1"],
      x: "M.E. : six dysfonctions scapulo-serrato-thoraciques, une par mouvement de la scapula, dues à des hypertonies ou à une scoliose. T.O.G. : mobilisation de la scapula et travail sur ses muscles fixateurs." },
    non: "ep-chute",
  },
  "ep-chute": {
    q: "Chute sur le bras tendu ?", s: "Mécanisme de la scapulo-humérale en supériorité.", src: ["me-epaule"],
    oui: { titre: "Tête humérale en supériorité", t: ["tog:e1-denoyautage"], n: EPAULE, src: ["me-epaule", "tog-epaule-p1"],
      v: "Lien entre la supériorité et la décoaptation : déduit, non écrit dans les fiches.",
      x: "M.E. : scapulo-humérale en supériorité après une chute sur le membre supérieur tendu ; secondaire à une hypertonie des abducteurs, au supra-épineux (pincement, tendinopathie) ou à une bursite. T.O.G. : décoaptation gléno-humérale en « dénoyautage »." },
    non: "ep-digestif",
  },
  "ep-digestif": {
    q: "Troubles digestifs associés ?", s: "Douleurs épigastriques, reflux, dyspepsie : scapulalgie et périarthrite scapulo-humérale font partie des indications à distance du traitement de l'estomac.", src: ["es-indic"],
    oui: "es-ci",
    non: { titre: "Gléno-humérale", t: ["tog:e1-gh-dd", "tog:ep-gh-locomotive", "tog:e1-gh-pv", "tog:ep-gh-levier", "tog:e1-denoyautage"], n: EPAULE, src: ["me-epaule", "tog-epaule-p1", "tog-epaule"],
      x: "M.E. : tendinites de la coiffe des rotateurs, bursite, capsulite rétractile et PSH parmi les motifs de consultation de l'épaule. T.O.G. : mobilisations et décoaptation de la gléno-humérale." },
  },

  co: {
    q: "Chute, ou extension rapide et forcée du coude ?", s: "Mécanisme de la tête radiale postérieure primaire.", src: ["me-coude"],
    oui: { titre: "Tête radiale postérieure", t: ["tog:co-tr-ant"], src: ["me-coude", "tog-coude"],
      al: "Chute sur le membre tendu : fracture de la tête radiale à écarter (M.E.).",
      x: "M.E. : tête radiale postérieure primaire après une extension rapide et forcée ou une chute, parfois avec un coude en abduction ; secondaire à une supination. T.O.G. : l'antériorisation de la tête radiale corrige une dysfonction de tête radiale postérieure." },
    non: "co-biceps",
  },
  "co-biceps": {
    q: "Contraction forte et répétée du biceps ?", s: "Métier ou effort qui sollicite le biceps : tête radiale antérieure primaire.", src: ["me-coude"],
    oui: { titre: "Tête radiale antérieure", t: ["tog:co-tr-post"], src: ["me-coude", "tog-coude"],
      x: "M.E. : tête radiale antérieure primaire après une contraction forte du biceps (métiers qui l'utilisent) ; secondaire à une RI ; fixateurs : biceps et pronateurs. T.O.G. : la postériorisation de la tête radiale corrige une dysfonction de tête radiale antérieure." },
    non: "co-enfant",
  },
  "co-enfant": {
    q: "Enfant de 2 à 6 ans, après une traction sur le bras ?", s: "Pronation douloureuse : extension, pronation forcée, traction dans l'axe du membre.", src: ["me-coude"],
    oui: { titre: "Pronation douloureuse de l'enfant", t: [], vide: "Aucune technique T.O.G. dédiée dans les fiches.", src: ["me-coude"],
      x: "M.E. : primaire traumatique uniquement. Extension du coude, pronation forcée et traction dans l'axe : la tête radiale se décoapte du capitulum et le ligament annulaire s'insinue entre les deux ; coude bloqué en extension et en pronation." },
    non: "co-epi",
  },
  "co-epi": {
    q: "Douleur à l'épicondyle ou à l'épitrochlée ?", s: "Épicondylite (face externe) ou épitrochléite (face interne du coude).", src: ["me-coude"],
    oui: "co-epi-cote",
    non: "co-mio",
  },
  "co-epi-cote": {
    c: "Quelle face du coude ?",
    o: [
      { t: "Externe", s: "Épicondylite",
        r: { titre: "Épicondylite", t: ["tog:co-circum", "tog:po-rc-glis"], v: DEDUIT, src: ["me-coude", "me-poignet", "tog-coude", "tog-poignet"],
          x: "M.E. : épicondylite (tennis elbow), la plus fréquente, souvent liée au poignet ; dysfonctions associées : huméro-ulnaire en abduction (compartiment externe pincé) et radio-carpienne en extension. T.O.G. : circumductions du coude (ouverture des compartiments interne et externe) et glissements de la radio-carpienne." } },
      { t: "Interne", s: "Épitrochléite",
        r: { titre: "Épitrochléite", t: ["tog:co-circum", "tog:po-rc-glis", "tog:po-carpe-ouv"], v: DEDUIT, src: ["me-coude", "me-poignet", "tog-coude", "tog-poignet"],
          x: "M.E. : épitrochléite, liée à une tendinite du poignet et au canal carpien ; dysfonctions associées : huméro-ulnaire en adduction (compartiment interne pincé) et radio-carpienne en flexion. T.O.G. : circumductions du coude, glissements de la radio-carpienne, ouverture du canal carpien." } },
    ],
  },
  "co-mio": {
    q: "Tension de l'avant-bras, entre radius et ulna ?", s: "Membrane interosseuse, tendue dans les dysfonctions du coude en abduction ou en adduction.", src: ["me-coude"],
    oui: { titre: "Membrane interosseuse", t: ["tog:co-mio"], src: ["me-coude", "tog-coude"],
      x: "M.E. : membrane interosseuse tendue dans les dysfonctions huméro-ulnaires en abduction comme en adduction. T.O.G. : étirement de la membrane interosseuse de l'avant-bras." },
    non: { titre: "Coude : mobilisation globale", t: ["tog:co-flex-ext", "tog:co-circum"], src: ["tog-coude", "me-coude"],
      x: "T.O.G. : flexions-extensions et circumductions mobilisent les articulations huméro-ulnaire et huméro-radiale ; les circumductions ouvrent les compartiments interne et externe du coude." },
  },

  po: {
    q: "Signes de syndrome du canal carpien ?", s: "Compression du nerf médian : fourmillements du pouce, de l'index et du majeur.", src: ["me-poignet"],
    oui: { titre: "Canal carpien", t: ["tog:po-carpe-ouv"], src: ["me-poignet", "tog-poignet"],
      x: "M.E. : syndrome du canal carpien = compression du nerf médian. T.O.G. : ouverture du canal carpien ; si la position est douloureuse, même technique sans glisser ses commissures dans celles du patient." },
    non: "po-pouce",
  },
  "po-pouce": {
    q: "Douleur à la base du pouce ?", s: "Trapézo-métacarpienne : rhizarthrose fréquente.", src: ["me-poignet"],
    oui: { titre: "Trapézo-métacarpienne", t: ["tog:po-tm"], src: ["me-poignet", "tog-poignet"],
      x: "M.E. : rhizarthrose fréquente ; TMC en adduction surtout par arthrose ou hypertonie des thénariens (court adducteur). T.O.G. : mobilisation et décompression de la trapézo-métacarpienne." },
    non: "po-doigts",
  },
  "po-doigts": {
    q: "Douleur des doigts ?", s: "Métacarpo-phalangiennes et inter-phalangiennes.", src: ["me-poignet"],
    oui: { titre: "Doigts", t: ["tog:po-doigts"], src: ["me-poignet", "tog-poignet"],
      x: "M.E. : MCP en dysfonction après une hyperflexion ou une hyperextension, ou par hypertonie de l'extenseur commun ou des fléchisseurs ; inter-phalangiennes tirées d'un côté par les tendons. T.O.G. : mobilisation des MCP, IPP et IPD." },
    non: "po-paume",
  },
  "po-paume": {
    q: "Douleur de la paume, entre les métacarpiens ?", s: "Carpo-métacarpiennes et inter-métacarpiennes.", src: ["me-poignet"],
    oui: { titre: "Métacarpiens", t: ["tog:po-meta"], src: ["me-poignet", "tog-poignet"],
      x: "M.E. : carpo-métacarpiennes en dysfonction antérieure ou postérieure après un coup, un choc ou une chute, ou par des tendons fléchisseurs ou extenseurs qui tirent trop. T.O.G. : métacarpes en « touches de piano »." },
    non: "po-prono",
  },
  "po-prono": {
    q: "Gêne à la prono-supination, au poignet ?", s: "Radio-ulnaire inférieure.", src: ["tog-poignet"],
    oui: { titre: "Radio-ulnaire inférieure", t: ["tog:po-rui"], src: ["tog-poignet", "me-coude"],
      x: "T.O.G. : glissements antéropostérieurs de la radio-ulnaire inférieure. Au coude, la radio-ulnaire supérieure assure aussi la prono-supination (M.E.)." },
    non: "po-chute",
  },
  "po-chute": {
    q: "Chute sur la main ?", s: "Médio-carpienne et os du carpe.", src: ["me-poignet"],
    oui: { titre: "Médio-carpienne", t: ["tog:po-mc-glis", "tog:po-mc-circ"], src: ["me-poignet", "tog-poignet"],
      al: "Fractures de Pouteau-Colles et de Goyrand-Smith parmi les motifs de consultation du poignet (M.E.).",
      x: "M.E. : médio-carpienne en dysfonction après une chute sur la main, ou secondaire à la radio-carpienne ; os du carpe antérieurs ou postérieurs après une chute ou un effort. T.O.G. : glissements et circumductions de la deuxième rangée." },
    non: { titre: "Radio-carpienne et carpe", t: ["tog:po-rc-glis", "tog:po-rc-circ", "tog:po-carpe-compr"], src: ["me-poignet", "tog-poignet"],
      x: "M.E. : radio-carpienne en abduction, adduction, flexion ou extension, primaires (chute, choc) ou secondaires au coude. T.O.G. : glissements et circumductions de la première rangée, mobilisation globale du carpe." },
  },

  /* ---------------- Tronc ---------------- */
  tr: {
    c: "Quelle région ?",
    o: [
      { t: "Haut du dos et thorax", s: "Rachis dorsal", va: "th" },
      { t: "Bas du dos", s: "Rachis lombaire", va: "lo" },
      { t: "Ventre", s: "Épigastre, hypochondres", va: "es-ci" },
      { t: "Bassin", s: "Sacro-iliaque", va: "si" },
    ],
  },
  th: {
    q: "Troubles digestifs associés ?", s: "Les dorsalgies font partie des indications à distance du traitement de l'estomac ; T5 : estomac (M.E.).", src: ["es-indic", "me-thorax"],
    oui: "es-ci",
    non: "th-cyphose",
  },
  "th-cyphose": {
    q: "Dos rond, hypercyphose ?", s: "Rachis dorsal en flexion excessive.", src: ["tog-thorax"],
    oui: { titre: "Hypercyphose", t: ["tog:th-ext"], n: THORAX, src: ["tog-thorax", "me-thorax"],
      x: "T.O.G. : mobilisation du rachis dorsal en extension, idéale contre les hypercyphoses, de T1 à T9." },
    non: "th-muscle",
  },
  "th-muscle": {
    q: "Contracture musculaire au premier plan ?", s: "Paravertébraux ou trapèze supérieur.", src: ["tog-thorax"],
    oui: "th-quel",
    non: "th-pv",
  },
  "th-quel": {
    c: "Quel muscle ?",
    o: [
      { t: "Paravertébraux", s: "Le long du rachis dorsal",
        r: { titre: "Paravertébraux thoraciques", t: ["tog:th-paravert"], src: ["tog-thorax"], x: "T.O.G. : étirement des paravertébraux controlatéraux via le membre supérieur, en procubitus." } },
      { t: "Trapèze supérieur", s: "Entre le cou et l'épaule",
        r: { titre: "Trapèze supérieur", t: ["tog:th-trapeze"], src: ["tog-thorax"], x: "T.O.G. : étirement du faisceau supérieur du trapèze, en procubitus." } },
    ],
  },
  "th-pv": {
    q: "Procubitus possible ?", s: "Sinon, technique en position assise.", src: ["tog-thorax"],
    oui: { titre: "Rachis dorsal en procubitus", t: ["tog:th-rolling", "tog:th-ms-mob"], n: THORAX, src: ["tog-thorax", "me-thorax"],
      x: "T.O.G. : rolling dorsal (mobilisation vertébrale spécifique, relâchement global, diagnostic de la mobilité vertébrale) et mobilisation des vertèbres thoraciques via le membre supérieur." },
    non: { titre: "Rachis dorsal assis", t: ["tog:th-assis"], n: THORAX, src: ["tog-thorax", "me-thorax"],
      x: "T.O.G. : mobilisations globales du rachis dorsal en inclinaisons et rotations, patient assis." },
  },

  lo: {
    q: "Psoas tendu ?", s: "Fléchisseur de hanche, abordé en décubitus dorsal.", src: ["tog-lombaire"],
    oui: { titre: "Psoas", t: ["tog:lo-psoas"], src: ["tog-lombaire"],
      x: "T.O.G. : inhibition du psoas : pression constante au tiers externe de la ligne EIAS-ombilic, membre en flexion-adduction (psoas raccourci), jusqu'au relâchement." },
    non: "lo-paravert",
  },
  "lo-paravert": {
    q: "Contracture des paravertébraux lombaires ?", s: "Muscles érecteurs le long du rachis lombaire.", src: ["tog-lombaire"],
    oui: { titre: "Paravertébraux lombaires", t: ["tog:lo-etir-long", "tog:lo-etir-trans"], src: ["tog-lombaire"],
      x: "T.O.G. : étirements longitudinal et transversal des paravertébraux lombaires, en procubitus." },
    non: "lo-mvt",
  },
  "lo-mvt": {
    c: "Mouvement le plus limité ?",
    o: [
      { t: "Flexion", r: { titre: "Rachis lombaire en flexion", t: ["tog:lo-flexion-dl", "tog:lo-flex-ext-dl"], src: ["tog-lombaire"],
        x: "T.O.G. : flexion lombaire en décubitus latéral (ouverture des espaces inter-épineux, étirement global de la région lombaire) et flexion-extension en manivelle." } },
      { t: "Extension", r: { titre: "Rachis lombaire en extension", t: ["tog:lo-flex-ext-dl"], src: ["tog-lombaire"],
        x: "T.O.G. : flexion-extension lombaire en manivelle, en décubitus latéral." } },
      { t: "Inclinaison", r: { titre: "Rachis lombaire en inclinaison", t: ["tog:lo-incl-dl", "tog:lo-assis"], src: ["tog-lombaire"],
        x: "T.O.G. : inclinaison lombaire en décubitus latéral ; inclinaisons et rotations en position assise." } },
      { t: "Rotation", r: { titre: "Rachis lombaire en rotation", t: ["tog:lo-assis", "tog:lo-rolling"], src: ["tog-lombaire"],
        x: "T.O.G. : inclinaisons et rotations en position assise ; rolling lombaire en procubitus (mobilisation spécifique, diagnostic de la mobilité vertébrale)." } },
    ],
    nsp: { titre: "Rachis lombaire", t: ["tog:lo-rolling", "tog:lo-circ-hanche", "tog:lo-flexion-dl", "tog:lo-flex-ext-dl", "tog:lo-incl-dl", "tog:lo-assis"], src: ["tog-lombaire"],
      x: "T.O.G. : mobilisations lombaires dans toutes les positions ; le rolling sert aussi au diagnostic de la mobilité vertébrale." },
  },

  /* Ventre : estomac (P2, Viscéral). Les contre-indications passent avant tout le reste. */
  "es-ci": {
    q: "Un signe de contre-indication ?", l: ["Fièvre", "Cicatrice abdominale de moins de 6 semaines", "Ganglion de Troisier palpable", "Défense ou contracture abdominale"],
    s: "À vérifier avant toute technique viscérale.", src: ["es-indic"], nsp: false,
    oui: { titre: "Contre-indication au traitement viscéral", t: [], vide: "Pas de technique viscérale.", src: ["es-indic"],
      x: "Cours Estomac : fièvre, cicatrice abdominale de moins de 6 semaines, ganglion de Troisier palpable, défense ou contracture abdominale contre-indiquent le traitement de l'estomac." },
    non: "es-manson",
  },
  "es-manson": {
    q: "Test de Manson positif ?", s: "Assis en légère flexion, pression vers le haut sous le xiphoïde en début d'inspiration : brûlure, reflux ou nausée reproduits.", src: ["es-tests"],
    oui: { titre: "Hernie hiatale, RGO", t: ["es:t-hiatale"], al: ARRET, src: ["es-tests", "es-tech"],
      x: "Le test de Manson recherche une hernie hiatale ou un RGO. Technique de la hernie hiatale : libérer les fixations supérieures pour majorer l'abaissement de l'estomac, puis levier cervical (extension puis rotation droite) et déglutition." },
    non: "es-battement",
  },
  "es-battement": {
    q: "Battement épigastrique perçu ?", s: "Pulsations aortiques en superficie sous la main : ptose ou hypertonie gastrique.", src: ["es-tests"],
    oui: "es-ptose",
    non: "es-pylore",
  },
  "es-ptose": {
    q: "Limite supérieure de l'estomac abaissée ?", s: "Percussion de haut en bas jusqu'au son tympanique ; normalement dans l'espace de Traube, au 5e espace intercostal gauche.", src: ["es-reperage"],
    oui: { titre: "Ptose gastrique", t: ["es:t-elevation"], al: ARRET, src: ["es-reperage", "es-tests", "es-tech"],
      x: "Battement épigastrique et limite supérieure abaissée à la percussion : ptose (côlon transverse et estomac). Élévation de l'estomac : libérer les fixations inférieures et replacer l'estomac sous l'hypochondre gauche." },
    non: "es-pylore",
  },
  "es-pylore": {
    q: "Pylore spasmé ou douloureux à la palpation ?", s: "En suivant la petite courbure, environ 4 cm au-dessus de l'ombilic : sensation de boule musculaire.", src: ["es-reperage"],
    oui: { titre: "Pylore hypertonique", t: ["es:t-pylore"], al: ARRET, src: ["es-reperage", "es-tech"],
      x: "Palpation du pylore : rechercher spasme et douleur. Normalisation pyloro-sous-hépatique : libérer les contraintes du pylore sur le bord libre du petit épiploon et le pédicule hépatique, normaliser un pylore hypertonique." },
    non: "es-mob",
  },
  "es-mob": {
    c: "Diagnostic de mobilité : où l'estomac reste-t-il bloqué ?", s: "Le patient respire, main sur la face antérieure de l'estomac.",
    o: [
      { t: "En haut", s: "Dysfonction d'expiration : élévation, rotation antihoraire", va: "es-exp" },
      { t: "En bas", s: "Dysfonction d'inspiration : abaissement, rotation horaire",
        r: { titre: "Dysfonction d'inspiration", t: ["es:t-colique"], al: ARRET, src: ["es-diag", "es-lig"],
          x: "Estomac bloqué en abaissement : ligament gastro-colique raccourci (il tire l'estomac vers le bas). Technique : éloigner la grande courbure du côlon transverse." } },
      { t: "Petit épiploon rétracté", s: "À tester : rétracté ou étiré",
        r: { titre: "Petit épiploon", t: ["es:t-epiploon"], al: ARRET, src: ["es-lig", "es-tech"],
          x: "Le petit épiploon relie la petite courbure au foie et tire l'estomac vers la droite ; à tester : rétracté ou étiré. Technique : éloigner la petite courbure du foie." } },
    ],
    nsp: { titre: "Estomac", t: ["es:t-phrenique", "es:t-epiploon", "es:t-colique", "es:t-splenique", "es:t-elevation", "es:t-hiatale", "es:t-pylore"], al: ARRET, src: ["es-diag", "es-tech"],
      x: "Les sept techniques du cours. Repère commun aux techniques ligamentaires : à l'inspiration on suit les organes, à l'expiration on maintient l'estomac et on éloigne l'autre insertion ; plusieurs cycles, puis apnée expiratoire." },
  },
  "es-exp": {
    q: "Rotation antihoraire au premier plan ?", s: "Épiploon gastro-splénique raccourci ; sinon ligament gastro-phrénique (élévation).", src: ["es-lig"],
    oui: { titre: "Gastro-splénique raccourci", t: ["es:t-splenique"], al: ARRET, src: ["es-lig", "es-tech"],
      x: "Dysfonction d'expiration avec rotation antihoraire : épiploon gastro-splénique raccourci. Technique : éloigner la partie moyenne de la grande courbure de la rate, repérée au préalable par percussion (décubitus latéral droit, entre K9 et K11)." },
    non: { titre: "Gastro-phrénique raccourci", t: ["es:t-phrenique"], al: ARRET, src: ["es-lig", "es-tech"],
      x: "Dysfonction d'expiration avec estomac en élévation : ligament gastro-phrénique raccourci. Technique : abaisser l'insertion gastrique pendant que le diaphragme remonte la sienne à l'expiration." },
  },

  si: {
    q: "Iliaque antérieur ou postérieur au test ?", s: "Dysfonction de l'iliaque par rapport au sacrum.", src: ["tog-bassin"],
    oui: { titre: "Iliaque antérieur ou postérieur", t: ["tog:ba-si-dd", "tog:ba-si-volant"], src: ["tog-bassin"],
      x: "T.O.G. : correction des dysfonctions d'iliaque antérieur ou postérieur en décubitus dorsal (circumduction externe = iliaque postériorisé, interne = antériorisé) ; le volant, en décubitus latéral, antériorise et postériorise l'iliaque." },
    non: "si-lig",
  },
  "si-lig": {
    q: "Ligaments du bassin tendus ?", s: "Ligaments sacrés, ligaments ilio-lombaires.", src: ["tog-bassin"],
    oui: { titre: "Tissus mous du bassin", t: ["tog:ba-si-pompage"], src: ["tog-bassin"],
      x: "T.O.G. : pompage de la sacro-iliaque, qui détend les tissus mous voisins (ligaments sacrés, ligaments ilio-lombaires)." },
    non: { titre: "Sacro-iliaque", t: ["tog:ba-si-pv", "tog:ba-si-pompage", "tog:ba-si-dd", "tog:ba-si-volant"], src: ["tog-bassin"],
      x: "T.O.G. : mobilisation de la sacro-iliaque en ouverture et fermeture (procubitus), pompage, et correction de l'iliaque." },
  },

  /* ---------------- Membre inférieur ---------------- */
  mi: {
    c: "Quelle région ?",
    o: [
      { t: "Hanche", s: "Coxo-fémorale", va: "ha" },
      { t: "Bassin", s: "Sacro-iliaque", va: "si" },
      { t: "Genou", va: "ge" },
      { t: "Cheville", va: "ch" },
      { t: "Pied", s: "Arrière-pied, médio-pied, avant-pied", va: "pi" },
    ],
  },
  ha: {
    q: "Flexion du genou douloureuse ?", s: "Hyperflexion du genou mal tolérée.", src: ["tog-bassin"],
    oui: { titre: "Hanche, genou sensible", t: ["tog:ba-circ-berceau"], src: ["tog-bassin"],
      x: "T.O.G. : la prise en berceau évite l'hyperflexion du genou, parfois douloureuse, au prix d'une moindre précision que la technique avec contrôle sur l'iliaque." },
    non: "ha-rot",
  },
  "ha-rot": {
    q: "Rotation de hanche limitée ?", s: "Rotation interne ou externe.", src: ["tog-bassin"],
    oui: { titre: "Hanche en rotation", t: ["tog:ba-rot-pv"], src: ["tog-bassin"],
      x: "T.O.G. : rotations de hanche en procubitus, qui permettent notamment de corriger des dysfonctions en rotation interne ou externe." },
    non: "ha-raideur",
  },
  "ha-raideur": {
    q: "Raideur, tissus périarticulaires à détendre ?", s: "Pompages et tractions de hanche.", src: ["tog-bassin"],
    oui: { titre: "Détente périarticulaire", t: ["tog:ba-cuillere-long", "tog:ba-cuillere-col", "tog:ba-triple-flex", "tog:ba-grand-levier"], src: ["tog-bassin"],
      x: "T.O.G. : pompages en cuillère (axe du fémur, axe du col), pompage en triple flexion et traction à grand bras de levier : mobilisation coxo-fémorale et détente des éléments périarticulaires." },
    non: { titre: "Hanche : circumductions", t: ["tog:ba-circ-iliaque", "tog:ba-circ-berceau", "tog:ba-circ-pv"], src: ["tog-bassin"],
      x: "T.O.G. : circumductions de la coxo-fémorale avec contrôle sur l'iliaque (la plus précise), en berceau ou en procubitus." },
  },

  ge: {
    q: "Douleur à l'avant du genou ?", s: "Patella, ligament patellaire ou tendon quadricipital.", src: ["tog-genou"],
    oui: { titre: "Appareil extenseur", t: ["tog:ge-patella", "tog:ge-essorage"], src: ["tog-genou"],
      al: "Essorage : peut être contre-indiqué en cas de recurvatum ; dans ce cas, petit coussin sous le creux poplité (T.O.G.).",
      x: "T.O.G. : mobilisation de la patella (détente du ligament patellaire, du tendon quadricipital, des rétinaculums et de la capsule) ; essorage du genou (détente de l'appareil extenseur)." },
    non: "ge-oedeme",
  },
  "ge-oedeme": {
    q: "Genou gonflé, à drainer ?", s: "Essorage du genou : pompage et drainage.", src: ["tog-genou"],
    oui: "ge-recurvatum",
    non: "ge-fibula",
  },
  "ge-recurvatum": {
    q: "Recurvatum du genou ?", s: "Genou en hyperextension.", src: ["tog-genou"],
    oui: { titre: "Essorage et recurvatum", t: ["tog:ge-essorage"], src: ["tog-genou"],
      al: "Recurvatum : essorage possiblement contre-indiqué (T.O.G.).",
      x: "T.O.G. : l'essorage peut être contre-indiqué en cas de recurvatum ; dans ce cas, ou en cas d'inconfort, glisser un petit coussin sous le creux poplité." },
    non: { titre: "Drainage du genou", t: ["tog:ge-essorage"], src: ["tog-genou"],
      x: "T.O.G. : essorage du genou : mobilisation globale, détente de l'appareil extenseur, pompage et drainage ; sans contact avec la patella." },
  },
  "ge-fibula": {
    q: "Douleur à la face externe, tête de la fibula ?", s: "Tibio-fibulaire supérieure.", src: ["tog-genou"],
    oui: { titre: "Tibio-fibulaire supérieure", t: ["tog:ge-fibula"], src: ["tog-genou"], x: "T.O.G. : glissements antéropostérieurs de la tête fibulaire." },
    non: { titre: "Fémoro-tibiale", t: ["tog:ge-tire-fesse", "tog:ge-ft-pv"], src: ["tog-genou"],
      x: "T.O.G. : mobilisation fémoro-tibiale en tire-fesse (décubitus dorsal) ou en procubitus." },
  },

  ch: {
    q: "Entorse externe de cheville ?", s: "Pied tordu vers l'intérieur.", src: ["tog-cheville"],
    oui: { titre: "Entorse externe", t: ["tog:ch-tt-decoapt"], src: ["tog-cheville"],
      x: "T.O.G. : décoaptation tibio-tarsienne et lemniscates (inversions-éversions en 8), utile notamment dans le traitement d'une entorse externe de cheville." },
    non: "ch-tfi",
  },
  "ch-tfi": {
    q: "Douleur entre tibia et fibula, au-dessus de la cheville ?", s: "Tibio-fibulaire inférieure.", src: ["tog-cheville"],
    oui: { titre: "Tibio-fibulaire inférieure", t: ["tog:ch-tfi"], src: ["tog-cheville"],
      x: "T.O.G. : les malléoles s'écartent en flexion dorsale et se rapprochent en flexion plantaire ; la malléole externe glisse d'avant en arrière." },
    non: { titre: "Tibio-tarsienne", t: ["tog:ch-tt-gliss", "tog:ch-tire-botte", "tog:ch-triangle", "tog:ch-tt-pv"], src: ["tog-cheville"],
      x: "T.O.G. : glissements du tibia sur le tarse et décoaptations de la tibio-tarsienne (tire-botte, triangle indéformable, procubitus)." },
  },
  pi: {
    c: "Quelle partie du pied ?",
    o: [
      { t: "Arrière-pied", s: "Talon, sous-talienne", r: { titre: "Sous-talienne", t: ["tog:ch-sous-tal"], src: ["tog-cheville"], x: "T.O.G. : mobilisation du calcanéus sur le talus." } },
      { t: "Médio-pied", s: "Naviculaire, cuboïde, cunéiformes", va: "pi-mid" },
      { t: "Avant-pied", s: "Métatarsiens", va: "pi-av" },
    ],
  },
  "pi-mid": {
    c: "Quel os du médio-pied ?",
    o: [
      { t: "Naviculaire", r: { titre: "Naviculaire", t: ["tog:ch-talo-nav", "tog:ch-nav-pv"], src: ["tog-cheville"],
        x: "T.O.G. : talo-naviculaire (traitement des dysfonctions du naviculaire) et naviculaire en procubitus." } },
      { t: "Cuboïde", r: { titre: "Cuboïde", t: ["tog:ch-cub-pv"], src: ["tog-cheville"],
        x: "T.O.G. : mobilisation du cuboïde en procubitus (calcanéo-cuboïdienne et naviculo-cuboïdienne)." } },
      { t: "Cunéiformes", r: { titre: "Cunéiformes", t: ["tog:ch-cuneo-1", "tog:ch-cuneo-3"], src: ["tog-cheville"],
        x: "T.O.G. : premier cunéiforme sur le naviculaire, ou les trois cunéiformes ensemble (moins spécifique)." } },
      { t: "Médio-tarsienne en entier", s: "Chopart", r: { titre: "Médio-tarsienne (Chopart)", t: ["tog:ch-chopart-global"], src: ["tog-cheville"],
        x: "T.O.G. : mobilisation globale de la talo-naviculaire et de la calcanéo-cuboïdienne." } },
    ],
  },
  "pi-av": {
    c: "Où, à l'avant-pied ?",
    o: [
      { t: "1er métatarsien", r: { titre: "Lisfranc : 1er métatarsien", t: ["tog:ch-lisfranc-m1"], src: ["tog-cheville"],
        x: "T.O.G. : mobilisation du premier métatarsien par rapport au tarse (premier cunéiforme)." } },
      { t: "Tous les métatarsiens", s: "Lisfranc", r: { titre: "Lisfranc", t: ["tog:ch-lisfranc-global"], src: ["tog-cheville"],
        x: "T.O.G. : mobilisation des cinq métatarsiens par rapport au tarse." } },
      { t: "Entre deux métatarsiens", r: { titre: "Inter-métatarsiennes", t: ["tog:ch-inter-meta"], src: ["tog-cheville"],
        x: "T.O.G. : deux métatarsiens voisins mobilisés l'un par rapport à l'autre." } },
    ],
  },
};
