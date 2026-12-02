/* Vidéos de démonstration de l'école : celles des Padlet de la promo (section TOG), une par technique.
   Elles restent hébergées par Padlet : la page affiche le lecteur de Padlet, sans recopier les fichiers.
   videos : { technique: [année, post du Padlet, vidéo (identifiant du lecteur), durée en secondes] }
   Nouvelle vidéo sur un Padlet : page T.O.G. ▸ Admin · chapitres ▸ « Vidéos du Padlet » (ou ce fichier). */
window.TOG_PADLET = {
  lecteur: "https://mediagci.padlet.com/1/widget?url=",
  compte: "cc33bc6b9fa2dcffb7db4d7877260139",
  tableaux: {
    P1: { url: "https://padlet.com/EOParis/p1-6da3iub9shz13flp", id: "board_rWbjAxJjoQGlvkpM", section: 376744895 },
    P2: { url: "https://padlet.com/EOParis/p2-npolc175r5iopod0", id: "board_m41pvaePPWmKvxVO", section: 376764959 }
  },
  videos: {
    "ep-gh-levier": ["P2", "do3MQJYzd3Rda15w", "85fdb48467f0c5689b55f0190468de1d", 140], // Gléno-humérale : mobilisation en abduction avec bras de levier (position assise)
    "ep-gh-locomotive": ["P2", "E1P8aXb5r4lyZwA9", "3e502cfc7ec94a31c22660a91eb4ec7b", 145], // Gléno-humérale : mobilisation en manivelle (décubitus dorsal)
    "ep-sc-clavicule": ["P2", "KxJvagrGRyoLWAg0", "da9891538e4e6f94b218c4d1f1255970", 144], // Sterno-claviculaire : mobilisation de la clavicule en décubitus dorsal
    "co-circum": ["P2", "do3MQJdOmvvXW15w", "2e67b3f0a22e4f5e2969d8c4135747d3", 107], // Coude : Articulation huméro-radiale et ulnaire : mobilisation du coude en circumduction
    "co-flex-ext": ["P2", "MbejW1KeM3JxQNkG", "c34062aafddeadadece61423d0b7f6fb", 84], // Coude : Articulations huméro-radiale et ulnaire : mobilisation en flexion/extension
    "co-tr-post": ["P2", "NvylWEx9n3PLZ0OX", "17fc65e50d2b50dc46cf82215d97416e", 104], // Coude : Articulation radio-ulnaire supérieure : postériorisation de la tête radiale
    "co-tr-ant": ["P2", "zV61Q6ENM33GaO98", "a1a288bdd07a5f1d34e098c610c3e440", 104], // Coude : Articulation radio-ulnaire supérieure : antériorisation de la tête radiale
    "co-mio": ["P2", "MxrmZYwJ5nj8aGOq", "0a432b8f26d345446a6e81c9b7d17faa", 121], // Coude : technique de la membrane interosseuse
    "po-rui": ["P2", "lkROZP94B1VwWjMg", "e3568837408a29ae00588b49ed446752", 74], // Poignet : Articulation radio-ulnaire inférieure : glissements antéro-postérieurs
    "po-rc-glis": ["P2", "E1P8aXrBV1mwZwA9", "c9a7c90965c57799e33f7a37368153b6", 79], // Poignet : Articulation radio-carpienne : mobilisation de la première rangée en glissements antéro/postérieurs
    "po-rc-circ": ["P2", "zV61Q6ENebBEaO98", "fb7c0080ebd090573cfeac49607eb0ce", 68], // Poignet : articulation radio-carpienne : mobilisations de la première rangée en circumduction
    "po-mc-glis": ["P2", "E851Q0K9mrp5aVAb", "99c0907e9c78953577d488405cffed4a", 56], // Poignet : Articulation médio-carpienne : mobilisation de la seconde rangée en glissements antéro-postérieurs
    "ba-circ-iliaque": ["P1", "yEPVZk7do7v2Zb0Y", "4321401240291e4359e95a984edd3d82", 82], // Coxo-fémorale : Circumduction de hanche en DD avec contrôle sur l'iliaque
    "ba-circ-berceau": ["P1", "e9YpQNn3pnEAQxjM", "4f777413d5d02993678b6428498ed8f1", 91], // Coxo-fémorale : Circumduction de hanche en DD avec prise en berceau
    "ba-cuillere-long": ["P1", "1xkVaqdvodj9Wl0e", "d19f08f06133622b9f780d2ac04eb365", 100], // Coxo-fémorale : Traction : pompage de hanche en cuillère (axe longitudinale)
    "ba-cuillere-col": ["P1", "zV61Q6n9xnj1QO98", "babaf69e94e9429606bb0cea5f250cd8", 94], // Coxo-fémorale : Traction/pompage de hanche en cuillère ( axe transversal)
    "ba-triple-flex": ["P1", "wKmOZ52R72nVWzMA", "a3371916d8a7fdecc166f62c88e579ce", 80], // Coxo - fémorale : Traction/pompage de hanche avec membre inférieur en triple flexion
    "ba-grand-levier": ["P1", "x5A7arD3oD00Zwr6", "3a19032217e5bff96f5e7885b4635bb4", 89], // Coxo-fémorale : Traction de hanche à grand bras de levier
    "ba-circ-pv": ["P1", "Ae2Rav02o0w9Znz4", "4bdc9d74fe55d126448386082e2136cb", 140], // Coxo-fémorale : Circumduction de hanche en procubitus
    "ba-rot-pv": ["P1", "yEPVZk7do7p2Zb0Y", "6efd6cc91bc40019fe317ff07fb5899c", 97], // Coxo-fémorale : Rotations de hanche en procubitus
    "ba-si-pv": ["P1", "goElQyAwO5j0Q3yY", "c5f7a25eabb9f28b8fad7ed0894c7a6a", 113], // Sacro-iliaque : Mobilisation de l'articulation sacro-iliaque en procubitus
    "ba-si-dd": ["P1", "lDK1ZRzNLAPMZJ9z", "aa7dd6c43bd199040f91caad10c87bed", 100], // Sacro-iliaque : Antériorisation/postériorisation de l'iliaque en décubitus dorsal
    "ba-si-pompage": ["P1", "j40PQD6OY71XWvXB", "e7edefc5331b9bcb123301146eca7eb6", 79], // Sacro-iliaque : Pompage de l'articulation sacro-iliaque en décubitus dorsal
    "ba-si-volant": ["P1", "PR3NWxq8ox31ab0O", "099e50ac136007b6226371c67cc38a29", 248], // Sacro-iliaque : Antériorisation/postériorisation de l'iliaque en décubitus latéral (volant) (Technique articulaire)
    "ge-tire-fesse": ["P1", "NvylWEXzjykwZ0OX", "169fbcf3be49fed000d67586b152dc66", 164], // Genou : Mobilisation du genou en tire-fesse (Technique articulaire)
    "ge-essorage": ["P1", "XGyBQbYO1bO3aL6K", "0d74c06567d8a770d1a31612a5e6dc9d", 132], // Genou : Essorage du genou (technique de tissus mous)
    "ge-patella": ["P1", "1xkVaqdvorv1Wl0e", "5f865be860eff26703610aa408a228d9", 140], // Genou : Mobilisation de la patella (technique articulaire)
    "ge-fibula": ["P1", "XGyBQbYO1b03aL6K", "cedfd0a61085ef20dd4106c026706401", 130], // Genou : Mobilisation antéro-postérieure de la tête fibulaire (technique articulaire)
    "ge-ft-pv": ["P1", "lkDVaKjkVDwyWPp9", "f5dbedcc85cd3fb48fabeccb33f95cb9", 113], // Genou : Mobilisation fémoro-tibiale en procubitus (Technique articulaire)
    "ch-tfi": ["P1", "94PGWn5XoMPeZLRV", "c8d9ddd12deaa73fde39c799e4f1acc2", 146], // Cheville : Articulation tibio-fibulaire inféreure
    "ch-tt-gliss": ["P1", "kxodWG9D2vJgQgP7", "f0603c0d2759104a8861c57fb947de1f", 123], // Cheville : Glissements du tibia par rapport au tarse postérieur (Articulation tibio-tarsienne)
    "ch-tt-decoapt": ["P1", "E851Q0qLODROZVAb", "19557c89984bf3bbe1a5c5ef3f2a94e2", 138], // Cheville : Décoaptations et circumductions (Articulation tibio-tarsienne)
    "ch-tire-botte": ["P1", "wKmOZ52R79wmWzMA", "708b440d2d6f5541e3b40b2312e3033c", 136], // Cheville : technique de décoaptation en "tire-botte"
    "ch-triangle": ["P1", "KxJvagrGpX3vWAg0", "eba1b674b3e6a24def3930c44cd6c964", 109], // Cheville : Décoaptation dite "du triangle indéformable" (Tibio-tarsienne)
    "ch-tt-pv": ["P1", "4b3zaM2qpXLgQ2j7", "7161dcb6eaf915f05e1df0e9ac827e8c", 162], // Cheville : Décoaptation et mobilisations en décubitus ventral
    "ch-sous-tal": ["P1", "do3MQJYzwDbla15w", "637308c537248b06986bc5f5d4572bcf", 129], // Pied : Mobilisation du calcanéus par rapport au talus (Articulation sous-talienne)
    "ch-talo-nav": ["P1", "e9YpQNn3p06DQxjM", "f387f9c918f570f716244cc74ce8ee5c", 132], // Pied : Articulation talo-naviculaire
    "ch-chopart-global": ["P1", "MbejW1ANOPMqWNkG", "76c03c50be24c72f9ff056c330d24532", 84], // Pied : articulation talo-naviculaire et calcanéo-cuboïdienne
    "ch-nav-pv": ["P1", "mlNDZ3eROXvqaznG", "c889d8e0c9eb98d7f9e87e6214ee5ab8", 144], // Pied : Mobilisation du naviculaire en procubitus
    "ch-cub-pv": ["P1", "AL83WzYl75KzZ0Pg", "d04195cf74e439217d18b467aae9651a", 130], // Pied : mobilisation du cuboïde en procubitus
    "ch-cuneo-1": ["P1", "YBl3Z2YNO6pRQv16", "802b73acf2ae54eb8af69cd18862d78f", 80], // Pied : Mobilisation du 1er cunéiforme par rapport au naviculaire
    "ch-cuneo-3": ["P1", "9kmlZV5Npn8rQpgV", "7ba831c62b0ee46da1dd224e4fff5670", 63], // Pied : Mobilisation des 3 cunéiformes par rapport au naviculaire
    "ch-lisfranc-m1": ["P1", "zV61Q6n9xqMAQO98", "c3d9ac0d7fe85dc5a1106b2999d9902e", 95], // Pied : mobilisation du 1er métatarse par rapport au 1er cunéiforme
    "ch-lisfranc-global": ["P1", "PVKBQOrwp9B6aj5x", "9e05e99b1eb7244a6006c0f604d097be", 143], // Pied : Mobilisation globale de l'articulation tarso-métatarsienne
    "ch-inter-meta": ["P1", "L8KjW9VDvjOVaJbv", "1fd221769abc42073d8b8563a94485e4", 78], // Pied : articulations inter-métatarsiennes
    "lo-rolling": ["P1", "zV61Q6n9xqd1QO98", "27a06dbe4b2fa7298c189083b8d2f6e7", 180], // Lombaires : rolling en décubitus ventral
    "lo-circ-hanche": ["P1", "E1P8aXb5pww8ZwA9", "3a0d110124e368d0478c11248011b302", 161], // Lombaires : mobilisation en décubitus dorsal via des circumductions de hanches
    "lo-psoas": ["P1", "MxrmZYevBVVpZGOq", "34cf4278081524fd28bafe7bda87b8a7", 164], // Lombaires : technique musculaire d'inhibition du psoas en décubitus dorsal
    "lo-etir-long": ["P1", "XGyBQbYO1bV3aL6K", "3896e7336b61b0049a83f3545dd01f5e", 179], // Lombaires : Etirement longitudinal des muscles para-vertébraux en décubitus ventral (technique musculaire)
    "lo-etir-trans": ["P1", "dMA1W8wd5YwGZ4OV", "90f74a43eed0b243a97017db4aec5398", 138], // Lombaires : Etirement transversal des muscles para-vertébraux en décubitus ventral (technique musculaire)
    "lo-flexion-dl": ["P1", "v3w8Zw9387rEaN52", "060e2d1a3e58189ff3d1985548a8d732", 177], // Lombaires : mobilisation en flexion en décubitus latéral
    "lo-flex-ext-dl": ["P1", "MbejW1ANOPvoWNkG", "6075d462d7103eeca0163f2d16899d0b", 169], // Lombaires : mobilisation en flexion-extension en décubitus latéral
    "lo-incl-dl": ["P1", "pRxDZ4MBO0PqW183", "271f9852481a14254ef5a5c662fb6314", 129], // Lombaires : mobilisations en inclinaison latéral en décubitus latéral
    "lo-assis": ["P1", "Xb8YaLMJp6gwQyn1", "b75fb76d34d3d71439697cfcccae6bec", 221], // Lombaires : Mobilisations en position assise : inclinaisons et rotations
    "e1-denoyautage": ["P1", "x5m7aovXL21GWkAV", "663fb6db85279786871d95ee4e052de8", 160], // Gléno-humérale - Technique de décoaptation "en dénoyautage"
    "e1-gh-dd": ["P1", "MxrmZYevBVEGZGOq", "3847b3f778c12a59901cc9c49f5e1b05", 167], // Gléno-humérale : Mobilisation de décubitus dorsal
    "e1-gh-pv": ["P1", "AL83WzYl75xeZ0Pg", "4d8e2447dc644bc2791dca1244989eff", 136], // Gléno-huméral : mobilisation en décubitus ventral
    "e1-scap-pv": ["P1", "XGyBQbYO1bbwaL6K", "436e0c6d94019b44aed7b31b12e61362", 103], // Epaule : mobilisation de la scapula en décubitus ventral
    "e1-scap-dl": ["P1", "LNV1Q7r2yA1Jamq3", "d74bc80225481018223174f43f99bad1", 148], // Epaule : mobilisation de la scapula en décubitus latéral
  }
};
