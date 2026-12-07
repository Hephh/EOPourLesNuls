#!/usr/bin/env python3
"""Onglet Écoute (hématologie, physiologie du SN, anatomie du SNC) : génère les fichiers MP3 de la « voix du site » avec Google Cloud Text-to-Speech,
voix françaises Chirp 3 HD (1 million de caractères gratuits par mois ; les deux modules en font environ 175 000).

Outil de développement (non publié : *.py est ignoré par firebase.json). À relancer quand une fiche, une question, un chiffre ou une
définition change : seuls les textes nouveaux sont générés, les fichiers devenus inutiles sont effacés.

  1. servir le site en local :  python3 -m http.server 8771   (depuis la racine du dépôt)
  2. Playwright (node) installé ; clé d'API Google Cloud restreinte à « Cloud Text-to-Speech API » :
     - soit enregistrée comme secret réseau de l'environnement (hôte texttospeech.googleapis.com, en-tête X-Goog-Api-Key) ;
     - soit dans la variable d'environnement GOOGLE_TTS_API_KEY (jamais dans le dépôt).
  3. python3 outils/generer-audio.py --module physio-sn      (ou --module hematologie, --module anat-snc ; --voix pour changer de voix ;
     --liste pour voir les voix françaises ; --essai "texte" pour écouter une voix dans essai.mp3)

Les textes viennent de la page elle-même (window.<MODULE>.segmentsEcoute(), mêmes règles de lecture que l'appli) ;
nom d'un fichier = cleAudio(texte) de ecoute/moteur.js (FNV-1a 32 bits sur les unités UTF-16, puis la longueur en base 36).
"""
import argparse, base64, json, os, ssl, subprocess, sys, tempfile, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor

ICI = os.path.dirname(os.path.abspath(__file__))
MODULES = {"hematologie": ("HEMATO", "HEMATO_AUDIO"), "physio-sn": ("PHYSIOSN", "PHYSIOSN_AUDIO"), "anat-snc": ("ANATSNC", "ANATSNC_AUDIO")}
VOIX = "fr-FR-Chirp3-HD-Charon"
API = "https://texttospeech.googleapis.com/v1/"

# Export des segments : la page est ouverte sans Firebase (compte.js remplacé par un bouchon), seul le JavaScript du module compte.
EXPORT = """
const { chromium } = require('playwright');
const BOUCHON = 'document.documentElement.removeAttribute("data-acces"); export const pret = Promise.resolve();'
  + ' export const chargerCatalogue = async () => null; export const enregistrerModule = () => {}; export const noterReponse = () => {};'
  + ' export const noterActivite = () => {}; export const enregistrerScore = () => {};';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext();
  await ctx.addInitScript(() => localStorage.setItem('session', '1'));
  await ctx.route(/compte\\.js/, (r) => r.fulfill({ contentType: 'application/javascript', body: BOUCHON }));
  await ctx.route(/firebase|gstatic|googleapis/, (r) => r.abort());
  const p = await ctx.newPage();
  await p.goto(process.argv[2] + '/outils/' + process.argv[3] + '.html#ecoute'); await p.waitForTimeout(1500);
  process.stdout.write(JSON.stringify(await p.evaluate((g) => window[g].segmentsEcoute(), process.argv[4])));
  await b.close();
})();
"""

def b36(n):
    c = "0123456789abcdefghijklmnopqrstuvwxyz"; s = ""
    while True:
        n, r = divmod(n, 36); s = c[r] + s
        if not n: return s

def cle(t):
    u = t.encode("utf-16-le"); h = 0x811C9DC5
    for i in range(0, len(u), 2):
        h ^= u[i] | (u[i + 1] << 8); h = (h * 0x01000193) & 0xFFFFFFFF
    return "%08x" % h + b36(len(u) // 2)

CTX = ssl.create_default_context(cafile=os.environ.get("SSL_CERT_FILE") or os.environ.get("REQUESTS_CA_BUNDLE") or None)

def appel(chemin, corps=None):
    """Requête à l'API ; la clé vient de GOOGLE_TTS_API_KEY, sinon du secret réseau ajouté par le proxy. Reprise sur 429 et 5xx."""
    entetes = {"Content-Type": "application/json; charset=utf-8"}
    if os.environ.get("GOOGLE_TTS_API_KEY"): entetes["X-Goog-Api-Key"] = os.environ["GOOGLE_TTS_API_KEY"]
    donnees = json.dumps(corps).encode("utf-8") if corps is not None else None
    for essai in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(API + chemin, data=donnees, headers=entetes), context=CTX, timeout=60) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504) and essai < 5: time.sleep(2 ** essai); continue
            sys.exit(f"API Text-to-Speech : {e.code} {e.read().decode('utf-8', 'replace')[:400]}")
        except (urllib.error.URLError, ConnectionError, TimeoutError):
            if essai < 5: time.sleep(2 ** essai); continue
            raise

def synthese(texte, voix):
    r = appel("text:synthesize", {"input": {"text": texte}, "voice": {"languageCode": "fr-FR", "name": voix},
                                  "audioConfig": {"audioEncoding": "MP3", "sampleRateHertz": 24000}})
    return base64.b64decode(r["audioContent"])

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--module", choices=sorted(MODULES))
    ap.add_argument("--voix", default=VOIX)
    ap.add_argument("--site", default="http://localhost:8771")
    ap.add_argument("--liste", action="store_true", help="voix françaises disponibles")
    ap.add_argument("--essai", help="texte d'essai, écrit dans essai.mp3")
    ap.add_argument("--tout", action="store_true", help="tout regénérer (changement de voix)")
    a = ap.parse_args()
    if a.liste:
        for v in appel("voices?languageCode=fr-FR")["voices"]: print(v["name"], v["ssmlGender"])
        return
    if a.essai:
        open("essai.mp3", "wb").write(synthese(a.essai, a.voix)); print("essai.mp3"); return
    if not a.module: ap.error("--module requis")
    globale, liste = MODULES[a.module]
    sortie = os.path.join(ICI, a.module, "audio")
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as f: f.write(EXPORT); js = f.name
    seg = json.loads(subprocess.run(["node", js, a.site, a.module, globale], capture_output=True, text=True, check=True).stdout); os.unlink(js)
    for k, t in seg:
        if cle(t) != k: sys.exit("clé différente de ecoute/moteur.js pour : " + t)
    os.makedirs(sortie, exist_ok=True)
    voulus = dict(seg)
    for f in os.listdir(sortie):
        if f.endswith(".mp3") and (a.tout or f[:-4] not in voulus): os.unlink(os.path.join(sortie, f))
    a_faire = [(k, t) for k, t in voulus.items() 
              if not os.path.exists(f := os.path.join(sortie, k + ".mp3")) or not os.path.getsize(f)]  # fichier vide = à refaire
    print(len(voulus), "textes,", len(a_faire), "à générer,", sum(len(t) for _, t in a_faire), "caractères")
    def un(kt):
        k, t = kt
        son = synthese(t, a.voix)  # avant open() : jamais de fichier vide si l'appel échoue
        open(os.path.join(sortie, k + ".mp3"), "wb").write(son)
    with ThreadPoolExecutor(6) as ex:
        for n, _ in enumerate(ex.map(un, a_faire), 1):
            if n % 100 == 0: print(n, "/", len(a_faire), flush=True)
    presents = sorted(f[:-4] for f in os.listdir(sortie) if f.endswith(".mp3"))
    with open(os.path.join(sortie, "index.js"), "w", encoding="utf-8") as f:
        f.write(f"/* Fichiers audio de l'onglet Écoute (générés par outils/generer-audio.py, Google Cloud Text-to-Speech, voix {a.voix}). Ne pas modifier à la main. */\n")
        f.write(f"window.{liste} = " + json.dumps(presents, separators=(",", ":")) + ";\n")
    print("index.js :", len(presents), "fichiers")

if __name__ == "__main__":
    main()
