/* Histoire et concept de l'ostéopathie (P2) : frise des dates, personnes, citations, filiation.
   H.frise : { id, a: année (tri), d: date affichée, t: événement, x: précision, ch, k: 1 = à savoir par cœur (annales), an: annale liée, img: image de fiches.js }.
   H.personnes : { id, n: nom, v: dates, r: à retenir, l: [faits], ch, g: groupe, p: portrait (img/p-….webp), k: 1 = cité dans les annales }.
   H.citations : { id, qui, t: citation, i: ce qu'elle illustre, ch, k: 1 = présente dans les annales }.
   H.filiation : arbre « qui a formé qui » ({ n, s, e: élèves }). Les id ne changent jamais (cartes : progression). */
(function () {
"use strict";
const H = window.HISTOIRE;
if (!H) return;

H.frise = [
{ id: "d1729", a: 1729, d: "1729", t: "Naissance du méthodisme à Oxford", x: "Cercle d'étudiants animé par John Wesley.", ch: "siecle", k: 1, an: "a8", img: "wesley" },
{ id: "d1776", a: 1776.5, d: "4 juillet 1776", t: "Naissance des États-Unis", x: "Déclaration d'indépendance.", ch: "siecle", k: 1, an: "a7" },
{ id: "d1803", a: 1803, d: "1803", t: "Découverte de la morphine", x: "Friedrich Sertürner. Médecine héroïque.", ch: "siecle", k: 1, an: "a9" },
{ id: "d1820", a: 1820, d: "1820", t: "Découverte de la quinine", x: "Médecine héroïque : traitement de la fièvre.", ch: "siecle", k: 1, an: "a9" },
{ id: "d1828", a: 1828.6, d: "6 août 1828", t: "Naissance de A. T. Still", x: "À Jonesville, en Virginie.", ch: "still", k: 1, an: "a6", img: "still" },
{ id: "d1829", a: 1829, d: "1829", t: "Loi Jackson sur l'exercice des professions", x: "Exercer si l'on en a les compétences, même sans formation.", ch: "siecle", k: 1, an: "a7", img: "jackson" },
{ id: "d1830", a: 1830.4, d: "1830", t: "Indian Removal Act", x: "Loi du président Jackson : départ forcé des peuples indiens vers l'Ouest.", ch: "siecle", k: 1, an: "a15" },
{ id: "d1838", a: 1838, d: "1838", t: "Piste des larmes", x: "Déportation des Cherokees : camps et marches forcées.", ch: "siecle", k: 1, an: "a15" },
{ id: "d1848", a: 1848, d: "1848", t: "Ruée vers l'or en Californie", x: "La frontière atteint la côte Ouest : naissance du Far West.", ch: "siecle", k: 1, an: "a7", img: "or" },
{ id: "d1860", a: 1860, d: "1860", t: "Mariage de Still avec Mary Elvira Turner", x: "Elle participe à la fondation de l'ASO.", ch: "still", k: 1, an: "a13" },
{ id: "d1861", a: 1861.3, d: "12 avril 1861", t: "Début de la guerre de Sécession", x: "Nord abolitionniste contre Sud esclavagiste.", ch: "siecle", k: 1, an: "a21", img: "secession" },
{ id: "d1864", a: 1864, d: "1864", t: "Une épidémie frappe la famille de Still", x: "Il perd plusieurs enfants et approfondit l'anatomie.", ch: "still" },
{ id: "d1865b", a: 1865.1, d: "15 février 1865", t: "Naissance de J. M. Littlejohn", x: "En Écosse.", ch: "littlejohn", img: "littlejohn" },
{ id: "d1865", a: 1865.3, d: "1865", t: "Fin de la guerre de Sécession", x: "Fin de l'esclavage aux États-Unis.", ch: "siecle", k: 1, an: "a21" },
{ id: "d1870", a: 1870, d: "1870", t: "Premières réglementations médicales", x: "Environ quarante ans après la loi Jackson.", ch: "siecle", k: 1, an: "a7" },
{ id: "d1873", a: 1873, d: "1873", t: "Naissance de W. G. Sutherland", x: "Journaliste, puis ostéopathe.", ch: "sutherland" },
{ id: "d1874", a: 1874.5, d: "22 juin 1874", t: "Naissance de l'ostéopathie", x: "10 heures, Macon (Missouri) : la bannière de l'ostéopathie.", ch: "still", k: 1, an: "a4", img: "still-cours" },
{ id: "d1892", a: 1892.4, d: "10 mai 1892", t: "Fondation de l'ASO à Kirksville", x: "Première école d'ostéopathie, avec William Smith.", ch: "still", k: 1, an: "a10", img: "aso" },
{ id: "d1899", a: 1899, d: "Vers 1899", t: "Intuition de Sutherland", x: "Les sutures biseautées du temporal, « comme les ouïes d'un poisson ».", ch: "sutherland", an: "a11", img: "temporal" },
{ id: "d1900", a: 1900.5, d: "28 juin 1900", t: "Sutherland est diplômé de l'ASO", x: "", ch: "sutherland" },
{ id: "d1900b", a: 1900.6, d: "1900", t: "Les frères Littlejohn partent pour Chicago", x: "Ils quittent l'ASO et fondent un collège.", ch: "littlejohn" },
{ id: "d1907", a: 1907, d: "2 mai 1907", t: "Naissance de John Wernham", x: "À Londres.", ch: "littlejohn" },
{ id: "d1917", a: 1917.2, d: "1917", t: "Fondation de la BSO à Londres", x: "British School of Osteopathy, par Littlejohn.", ch: "littlejohn" },
{ id: "d1917b", a: 1917.95, d: "12 décembre 1917", t: "Mort de A. T. Still", x: "À Kirksville, dans le Missouri.", ch: "still", k: 1, an: "a6", img: "still-1914" },
{ id: "d1939", a: 1939, d: "1939", t: "« The Cranial Bowl » de Sutherland", x: "", ch: "sutherland" },
{ id: "d1947", a: 1947.9, d: "8 décembre 1947", t: "Mort de J. M. Littlejohn", x: "À 82 ans.", ch: "littlejohn" },
{ id: "d1951", a: 1951, d: "1951", t: "« Osteopathy in the Cranial Field » de Magoun", x: "", ch: "sutherland" },
{ id: "d1951b", a: 1951.9, d: "Novembre 1951", t: "Premiers cours d'ostéopathie en France", x: "Paul Geny, École française d'ostéopathie (EFO).", ch: "europe" },
{ id: "d1952", a: 1952, d: "1952", t: "Lavezzari fonde la SFO à Paris", x: "Société française d'ostéopathie.", ch: "europe" },
{ id: "d1954", a: 1954, d: "1954", t: "Mort de W. G. Sutherland", x: "", ch: "sutherland" },
{ id: "d1962", a: 1962, d: "6 janvier 1962", t: "Manipulation vertébrale réservée aux médecins", x: "Arrêté ministériel.", ch: "europe" },
{ id: "d1964", a: 1964, d: "1964", t: "Arrivée du crânien en France", x: "Denis Brookes, puis Magoun, Frymann et Schooley.", ch: "europe" },
{ id: "d1965", a: 1965.9, d: "Décembre 1965", t: "L'école de Geny part à Londres", x: "Après cinq procès ; elle s'installe ensuite à Maidstone.", ch: "europe" },
{ id: "d1966", a: 1966, d: "1966", t: "Collège ostéopathique européen, à Genève", x: "Christian Trédaniel crée le terme « étiopathie ».", ch: "europe" },
{ id: "d1973", a: 1973, d: "1973", t: "AFDO, association de défense de l'ostéopathie", x: "Paul Chauffour.", ch: "europe" },
{ id: "d1981", a: 1981.3, d: "23 avril 1981", t: "Registre des ostéopathes de France (ROF)", x: "Président : R. Perronneaud-Ferré.", ch: "europe" },
{ id: "d1982", a: 1982, d: "1982", t: "L'ostéopathie entre à l'université de Bobigny", x: "Doyen Pierre Cornillot.", ch: "europe" },
{ id: "d1985", a: 1985, d: "1985", t: "« Période des charrettes »", x: "Plaintes en série pour exercice illégal de la médecine.", ch: "europe" },
{ id: "d1993", a: 1993, d: "1993", t: "Reconnaissance en Grande-Bretagne", x: "Acte signé par Elisabeth II.", ch: "europe" },
{ id: "d1997", a: 1997, d: "1997", t: "Rapport Lannoye au Parlement européen", x: "Médecines non conventionnelles.", ch: "europe" },
{ id: "d2002", a: 2002, d: "4 mars 2002", t: "Loi Kouchner, article 75", x: "Reconnaissance du titre d'ostéopathe en France.", ch: "loi" },
{ id: "d2007w", a: 2007.1, d: "9 février 2007", t: "Mort de John Wernham", x: "À 99 ans.", ch: "littlejohn" },
{ id: "d2007", a: 2007.2, d: "25 mars 2007", t: "Décret sur les actes de l'ostéopathe", x: "Actes et conditions d'exercice, en trois articles.", ch: "loi" },
{ id: "d2015", a: 2015.7, d: "1er septembre 2015", t: "23 écoles agréées en France", x: "76 écoles recensées en 2014.", ch: "loi" }
];

H.groupes = { fondateurs: "Les grands noms", siecle: "Le siècle stillien", eleves: "Le crânien", europe: "Europe et France", autres: "Autres noms à reconnaître" };
H.personnes = [
{ id: "still", n: "Andrew Taylor Still", v: "1828-1917", r: "Fondateur de l'ostéopathie", ch: "still", g: "fondateurs", p: "still", k: 1,
  l: ["Naissance de l'ostéopathie : 22 juin 1874.", "Fonde l'ASO le 10 mai 1892.", "La structure gouverne la fonction.", "Surnom : « The Old Doctor »."] },
{ id: "sutherland", n: "William Garner Sutherland", v: "1873-1954", r: "Père de l'ostéopathie crânienne", ch: "sutherland", g: "fondateurs", k: 1,
  l: ["Ancien journaliste, diplômé en 1900.", "Sutures biseautées du temporal, mécanisme respiratoire primaire.", "« The Cranial Bowl », 1939."] },
{ id: "littlejohn", n: "John Martin Littlejohn", v: "1865-1947", r: "Physiologie, fondateur de la BSO", ch: "littlejohn", g: "fondateurs", p: "littlejohn", k: 1,
  l: ["Écossais, guéri par Still, professeur à l'ASO.", "La fonction gouverne la structure.", "Fonde la BSO à Londres en 1917."] },
{ id: "wernham", n: "John Wernham", v: "1907-2007", r: "Biomécanique, père du TOG", ch: "littlejohn", g: "fondateurs", k: 1,
  l: ["Photographe, « fils spirituel » de Littlejohn.", "Structure et fonction interdépendantes.", "Ajustement, et non correction."] },
{ id: "smith", n: "William Smith", v: "", r: "Premier diplômé de l'ASO", ch: "still", g: "fondateurs", k: 1,
  l: ["Aide Still à fonder l'école en 1892.", "Enseigne à l'ASO."] },
{ id: "elvira", n: "Mary Elvira Turner", v: "", r: "Épouse de Still", ch: "still", g: "fondateurs", k: 1,
  l: ["Mariage en 1860.", "Participe à la fondation de l'ASO avec trois de ses fils."] },
{ id: "abram", n: "Abram Still", v: "", r: "Père de Still : médecin, fermier, pasteur", ch: "still", g: "siecle", p: "pere", k: 1,
  l: ["Pasteur méthodiste.", "Il transmet à son fils un grand sens moral."] },
{ id: "wesley", n: "John Wesley", v: "1703-1791", r: "Fondateur du méthodisme", ch: "siecle", g: "siecle", p: "wesley", k: 1,
  l: ["Cercle d'étudiants d'Oxford, 1729.", "Prier, soigner les pauvres, catéchiser les détenus."] },
{ id: "rush", n: "Benjamin Rush", v: "1746-1813", r: "Médecine héroïque", ch: "siecle", g: "siecle", p: "rush", k: 1,
  l: ["Saignées, calomel, opium.", "Médecine subie par des patients « héroïques »."] },
{ id: "jackson", n: "Andrew Jackson", v: "1767-1845", r: "Président, Indian Removal Act", ch: "siecle", g: "siecle", p: "jackson", k: 1,
  l: ["1829 : exercer une profession sans formation.", "1830 : Indian Removal Act, puis piste des larmes."] },
{ id: "lincoln", n: "Abraham Lincoln", v: "1809-1865", r: "Président abolitionniste", ch: "siecle", g: "siecle", p: "lincoln", k: 1,
  l: ["Point commun avec Still : contre l'esclavage.", "Président pendant la guerre de Sécession."] },
{ id: "magoun", n: "Harold Magoun", v: "1898-1981", r: "« Osteopathy in the Cranial Field »", ch: "sutherland", g: "eleves",
  l: ["Élève de Sutherland, livre en 1951.", "Croix de guerre, « médecin de la Maison-Blanche ».", "Modèle plus mécaniste."] },
{ id: "becker", n: "Rollin Becker", v: "1910-1996", r: "Gardien de l'enseignement de Sutherland", ch: "sutherland", g: "eleves",
  l: ["Diplômé en 1934, rencontre Sutherland en 1944.", "Préside la fondation de 1962 à 1979.", "Mobilité involontaire, puissance dans l'immobilité."] },
{ id: "frymann", n: "Viola Frymann", v: "1921-2016", r: "Crânien pédiatrique", ch: "sutherland", g: "eleves",
  l: ["Élève de Sutherland.", "Enseigne le crânien en France avec Magoun et Schooley."] },
{ id: "weaver", n: "Charlotte Weaver", v: "", r: "« Vertèbres crâniennes »", ch: "sutherland", g: "eleves",
  l: ["Psychiatre et ostéopathe, à Paris en 1931."] },
{ id: "jealous", n: "James Jealous", v: "", r: "Ostéopathie biodynamique", ch: "sutherland", g: "eleves",
  l: ["Reprend les derniers travaux de Sutherland, non publiés."] },
{ id: "upledger", n: "John Upledger", v: "", r: "Somato-émotionnel, kyste d'énergie", ch: "sutherland", g: "eleves", l: ["Lien entre émotion et tissus."] },
{ id: "lavezzari", n: "Robert Lavezzari", v: "", r: "Médecin de Nice, fondateur de la SFO", ch: "europe", g: "europe",
  l: ["Découvre l'ostéopathie en 1917.", "Lettres de Florence Gair, élève de Still.", "SFO, Paris, 1952."] },
{ id: "geny", n: "Paul Geny", v: "1912-1996", r: "Précurseur de l'enseignement en France", ch: "europe", g: "europe",
  l: ["Kinésithérapeute, premiers cours en 1951 (EFO).", "Cinq procès, départ à Londres en 1965."] },
{ id: "dummer", n: "Tom Dummer", v: "", r: "Dirige l'école européenne", ch: "europe", g: "europe", l: ["Forme Geny, puis dirige l'EEO à partir de 1969."] },
{ id: "brookes", n: "Denis Brookes", v: "", r: "Introduit le crânien en France", ch: "europe", g: "europe", l: ["1964, avec trois élèves américains de Sutherland."] },
{ id: "dolto", n: "Boris Dolto", v: "1899-1981", r: "Pionnier de la kinésithérapie", ch: "europe", g: "europe",
  l: ["Né en Crimée, naturalisé en 1929.", "Dirige dès 1931 l'École française d'orthopédie et de massokinésithérapie."] },
{ id: "tredaniel", n: "Christian Trédaniel", v: "", r: "Étiopathie", ch: "europe", g: "europe", l: ["Collège ostéopathique européen, Genève, 1966."] },
{ id: "perronneaud", n: "R. Perronneaud-Ferré", v: "", r: "Fondateur et président du ROF", ch: "europe", g: "europe", l: ["23 avril 1981.", "Bureau : Godefroy, Peyrière, Josse."] },
{ id: "cornillot", n: "Pierre Cornillot", v: "", r: "Doyen de Bobigny", ch: "europe", g: "europe", l: ["1982 : l'ostéopathie entre à l'université."] },
{ id: "korr", n: "Irvin Korr", v: "", r: "Physiologiste de la dysfonction", ch: "sutherland", g: "autres", l: ["Explique la dysfonction ostéopathique."] },
{ id: "fryette", n: "Harrison Fryette", v: "", r: "Lois de la dysfonction", ch: "sutherland", g: "autres", l: ["Classe l'ostéopathie structurelle."] },
{ id: "mitchell", n: "Fred Mitchell", v: "", r: "Énergie musculaire", ch: "sutherland", g: "autres", l: ["Utilise la force musculaire du patient."] },
{ id: "burns", n: "Louisa Burns", v: "", r: "Cœur et dysfonctions", ch: "sutherland", g: "autres", l: ["Relations entre le cœur et les dysfonctions."] },
{ id: "downing", n: "C. H. Downing", v: "", r: "Mécanique articulaire", ch: "sutherland", g: "autres", l: ["Un des premiers élèves de Still."] }
];

H.citations = [
{ id: "q1", qui: "still", t: "Je lance au vent la bannière de l'ostéopathie.", i: "22 juin 1874 : naissance de l'ostéopathie", ch: "still", k: 1 },
{ id: "q2", qui: "still", t: "J'ai vu une petite lumière dans l'horizon de la vérité.", i: "22 juin 1874, 10 heures", ch: "still", k: 1 },
{ id: "q3", qui: "still", t: "Non pas au cœur, mais au pôle de la raison.", i: "22 juin 1874 : l'endroit où Still se dit atteint", ch: "still", k: 1 },
{ id: "q4", qui: "still", t: "L'ostéopathie est une philosophie, une science, un art.", i: "Définition de l'ostéopathie", ch: "principes", k: 1 },
{ id: "q5", qui: "still", t: "La règle de l'artère est absolue et universelle.", i: "4e principe : la règle de l'artère", ch: "principes", k: 1 },
{ id: "q6", qui: "sutherland", t: "On dirait que ces os respirent… Biseautés comme les ouïes d'un poisson.", i: "L'intuition de la mobilité des os du crâne", ch: "sutherland", k: 1 },
{ id: "q7", qui: "cours", t: "Cette main qui pense et ce cerveau qui touche.", i: "Le toucher ostéopathique, la main éduquée", ch: "principes", k: 1 },
{ id: "q8", qui: "still", t: "L'organisme est la pharmacie de Dieu.", i: "5e principe : l'auto-guérison", ch: "principes" },
{ id: "q9", qui: "still", t: "Trouve la lésion, traite-la et laisse le remède faire son travail.", i: "Auto-guérison, humilité du praticien", ch: "principes" },
{ id: "q10", qui: "still", t: "Là où la mobilité est normale et harmonieuse, la maladie ne peut se développer.", i: "3e principe : la structure gouverne la fonction", ch: "principes" },
{ id: "q11", qui: "still", t: "Dig on.", i: "Creuser encore : devise transmise à Sutherland", ch: "sutherland" },
{ id: "q12", qui: "still", t: "Pas de physiologie, assez de foutaise et de balivernes.", i: "Le conflit avec Littlejohn", ch: "littlejohn" },
{ id: "q13", qui: "cours", t: "Le tout est un et le un est tout.", i: "2e principe : l'unité fonctionnelle", ch: "principes" },
{ id: "q14", qui: "wernham", t: "C'est la plus puissante des thérapies que l'homme ait connues.", i: "L'ostéopathie, à 92 ans", ch: "littlejohn" }
];

H.filiation = { n: "still", s: "anatomie", e: [
  { n: "littlejohn", s: "physiologie", e: [{ n: "wernham", s: "biomécanique, TOG" }] },
  { n: "sutherland", s: "crânien, MRP", e: [{ n: "magoun", s: "plus mécaniste" }, { n: "becker", s: "enseignement" }, { n: "frymann", s: "pédiatrie" }] }
] };
})();
