/* Liens publics des posts du Padlet. Les identifiants de lecture et les durées
   sont dans Firestore (premium/tog), jamais dans les fichiers distribués. */
window.TOG_PADLET = {
  lecteur: "https://mediagci.padlet.com/1/widget?url=",
  compte: "cc33bc6b9fa2dcffb7db4d7877260139",
  tableaux: {
    P1: { url: "https://padlet.com/EOParis/p1-6da3iub9shz13flp", id: "board_rWbjAxJjoQGlvkpM", section: 376744895 },
    P2: { url: "https://padlet.com/EOParis/p2-npolc175r5iopod0", id: "board_m41pvaePPWmKvxVO", section: 376764959 }
  },
  posts: {
    "ep-gh-levier": ["P2", "do3MQJYzd3Rda15w"], // Gléno-humérale : mobilisation en abduction avec bras de levier (position assise)
    "ep-gh-locomotive": ["P2", "E1P8aXb5r4lyZwA9"], // Gléno-humérale : mobilisation en manivelle (décubitus dorsal)
    "ep-sc-clavicule": ["P2", "KxJvagrGRyoLWAg0"], // Sterno-claviculaire : mobilisation de la clavicule en décubitus dorsal
    "co-circum": ["P2", "do3MQJdOmvvXW15w"], // Coude : Articulation huméro-radiale et ulnaire : mobilisation du coude en circumduction
    "co-flex-ext": ["P2", "MbejW1KeM3JxQNkG"], // Coude : Articulations huméro-radiale et ulnaire : mobilisation en flexion/extension
    "co-tr-post": ["P2", "NvylWEx9n3PLZ0OX"], // Coude : Articulation radio-ulnaire supérieure : postériorisation de la tête radiale
    "co-tr-ant": ["P2", "zV61Q6ENM33GaO98"], // Coude : Articulation radio-ulnaire supérieure : antériorisation de la tête radiale
    "co-mio": ["P2", "MxrmZYwJ5nj8aGOq"], // Coude : technique de la membrane interosseuse
    "po-rui": ["P2", "lkROZP94B1VwWjMg"], // Poignet : Articulation radio-ulnaire inférieure : glissements antéro-postérieurs
    "po-rc-glis": ["P2", "E1P8aXrBV1mwZwA9"], // Poignet : Articulation radio-carpienne : mobilisation de la première rangée en glissements antéro/postérieurs
    "po-rc-circ": ["P2", "zV61Q6ENebBEaO98"], // Poignet : articulation radio-carpienne : mobilisations de la première rangée en circumduction
    "po-mc-glis": ["P2", "E851Q0K9mrp5aVAb"], // Poignet : Articulation médio-carpienne : mobilisation de la seconde rangée en glissements antéro-postérieurs
    "ba-circ-iliaque": ["P1", "yEPVZk7do7v2Zb0Y"], // Coxo-fémorale : Circumduction de hanche en DD avec contrôle sur l'iliaque
    "ba-circ-berceau": ["P1", "e9YpQNn3pnEAQxjM"], // Coxo-fémorale : Circumduction de hanche en DD avec prise en berceau
    "ba-cuillere-long": ["P1", "1xkVaqdvodj9Wl0e"], // Coxo-fémorale : Traction : pompage de hanche en cuillère (axe longitudinale)
    "ba-cuillere-col": ["P1", "zV61Q6n9xnj1QO98"], // Coxo-fémorale : Traction/pompage de hanche en cuillère ( axe transversal)
    "ba-triple-flex": ["P1", "wKmOZ52R72nVWzMA"], // Coxo - fémorale : Traction/pompage de hanche avec membre inférieur en triple flexion
    "ba-grand-levier": ["P1", "x5A7arD3oD00Zwr6"], // Coxo-fémorale : Traction de hanche à grand bras de levier
    "ba-circ-pv": ["P1", "Ae2Rav02o0w9Znz4"], // Coxo-fémorale : Circumduction de hanche en procubitus
    "ba-rot-pv": ["P1", "yEPVZk7do7p2Zb0Y"], // Coxo-fémorale : Rotations de hanche en procubitus
    "ba-si-pv": ["P1", "goElQyAwO5j0Q3yY"], // Sacro-iliaque : Mobilisation de l'articulation sacro-iliaque en procubitus
    "ba-si-dd": ["P1", "lDK1ZRzNLAPMZJ9z"], // Sacro-iliaque : Antériorisation/postériorisation de l'iliaque en décubitus dorsal
    "ba-si-pompage": ["P1", "j40PQD6OY71XWvXB"], // Sacro-iliaque : Pompage de l'articulation sacro-iliaque en décubitus dorsal
    "ba-si-volant": ["P1", "PR3NWxq8ox31ab0O"], // Sacro-iliaque : Antériorisation/postériorisation de l'iliaque en décubitus latéral (volant) (Technique articulaire)
    "ge-tire-fesse": ["P1", "NvylWEXzjykwZ0OX"], // Genou : Mobilisation du genou en tire-fesse (Technique articulaire)
    "ge-essorage": ["P1", "XGyBQbYO1bO3aL6K"], // Genou : Essorage du genou (technique de tissus mous)
    "ge-patella": ["P1", "1xkVaqdvorv1Wl0e"], // Genou : Mobilisation de la patella (technique articulaire)
    "ge-fibula": ["P1", "XGyBQbYO1b03aL6K"], // Genou : Mobilisation antéro-postérieure de la tête fibulaire (technique articulaire)
    "ge-ft-pv": ["P1", "lkDVaKjkVDwyWPp9"], // Genou : Mobilisation fémoro-tibiale en procubitus (Technique articulaire)
    "ch-tfi": ["P1", "94PGWn5XoMPeZLRV"], // Cheville : Articulation tibio-fibulaire inféreure
    "ch-tt-gliss": ["P1", "kxodWG9D2vJgQgP7"], // Cheville : Glissements du tibia par rapport au tarse postérieur (Articulation tibio-tarsienne)
    "ch-tt-decoapt": ["P1", "E851Q0qLODROZVAb"], // Cheville : Décoaptations et circumductions (Articulation tibio-tarsienne)
    "ch-tire-botte": ["P1", "wKmOZ52R79wmWzMA"], // Cheville : technique de décoaptation en "tire-botte"
    "ch-triangle": ["P1", "KxJvagrGpX3vWAg0"], // Cheville : Décoaptation dite "du triangle indéformable" (Tibio-tarsienne)
    "ch-tt-pv": ["P1", "4b3zaM2qpXLgQ2j7"], // Cheville : Décoaptation et mobilisations en décubitus ventral
    "ch-sous-tal": ["P1", "do3MQJYzwDbla15w"], // Pied : Mobilisation du calcanéus par rapport au talus (Articulation sous-talienne)
    "ch-talo-nav": ["P1", "e9YpQNn3p06DQxjM"], // Pied : Articulation talo-naviculaire
    "ch-chopart-global": ["P1", "MbejW1ANOPMqWNkG"], // Pied : articulation talo-naviculaire et calcanéo-cuboïdienne
    "ch-nav-pv": ["P1", "mlNDZ3eROXvqaznG"], // Pied : Mobilisation du naviculaire en procubitus
    "ch-cub-pv": ["P1", "AL83WzYl75KzZ0Pg"], // Pied : mobilisation du cuboïde en procubitus
    "ch-cuneo-1": ["P1", "YBl3Z2YNO6pRQv16"], // Pied : Mobilisation du 1er cunéiforme par rapport au naviculaire
    "ch-cuneo-3": ["P1", "9kmlZV5Npn8rQpgV"], // Pied : Mobilisation des 3 cunéiformes par rapport au naviculaire
    "ch-lisfranc-m1": ["P1", "zV61Q6n9xqMAQO98"], // Pied : mobilisation du 1er métatarse par rapport au 1er cunéiforme
    "ch-lisfranc-global": ["P1", "PVKBQOrwp9B6aj5x"], // Pied : Mobilisation globale de l'articulation tarso-métatarsienne
    "ch-inter-meta": ["P1", "L8KjW9VDvjOVaJbv"], // Pied : articulations inter-métatarsiennes
    "lo-rolling": ["P1", "zV61Q6n9xqd1QO98"], // Lombaires : rolling en décubitus ventral
    "lo-circ-hanche": ["P1", "E1P8aXb5pww8ZwA9"], // Lombaires : mobilisation en décubitus dorsal via des circumductions de hanches
    "lo-psoas": ["P1", "MxrmZYevBVVpZGOq"], // Lombaires : technique musculaire d'inhibition du psoas en décubitus dorsal
    "lo-etir-long": ["P1", "XGyBQbYO1bV3aL6K"], // Lombaires : Etirement longitudinal des muscles para-vertébraux en décubitus ventral (technique musculaire)
    "lo-etir-trans": ["P1", "dMA1W8wd5YwGZ4OV"], // Lombaires : Etirement transversal des muscles para-vertébraux en décubitus ventral (technique musculaire)
    "lo-flexion-dl": ["P1", "v3w8Zw9387rEaN52"], // Lombaires : mobilisation en flexion en décubitus latéral
    "lo-flex-ext-dl": ["P1", "MbejW1ANOPvoWNkG"], // Lombaires : mobilisation en flexion-extension en décubitus latéral
    "lo-incl-dl": ["P1", "pRxDZ4MBO0PqW183"], // Lombaires : mobilisations en inclinaison latéral en décubitus latéral
    "lo-assis": ["P1", "Xb8YaLMJp6gwQyn1"], // Lombaires : Mobilisations en position assise : inclinaisons et rotations
    "e1-denoyautage": ["P1", "x5m7aovXL21GWkAV"], // Gléno-humérale - Technique de décoaptation "en dénoyautage"
    "e1-gh-dd": ["P1", "MxrmZYevBVEGZGOq"], // Gléno-humérale : Mobilisation de décubitus dorsal
    "e1-gh-pv": ["P1", "AL83WzYl75xeZ0Pg"], // Gléno-huméral : mobilisation en décubitus ventral
    "e1-scap-pv": ["P1", "XGyBQbYO1bbwaL6K"], // Epaule : mobilisation de la scapula en décubitus ventral
    "e1-scap-dl": ["P1", "LNV1Q7r2yA1Jamq3"], // Epaule : mobilisation de la scapula en décubitus latéral
  }
};
