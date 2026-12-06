#!/usr/bin/env python3
"""Hématologie, onglet Écoute : génère les fichiers MP3 de la « voix du site » (Piper, voix française Siwis, CC-BY 4.0).

Outil de développement (non publié : *.py est ignoré par firebase.json). À relancer quand une fiche, une question,
un chiffre ou une définition change : seuls les textes nouveaux sont générés, les fichiers devenus inutiles sont effacés.

  1. servir le site en local :  python3 -m http.server 8771   (depuis la racine du dépôt)
  2. pip install piper-tts playwright  ;  ffmpeg installé
  3. voix : vits-piper-fr_FR-siwis-medium (k2-fsa/sherpa-onnx, release « tts-models », contient fr_FR-siwis-medium.onnx + .json)
  4. python3 outils/hematologie/generer-audio.py --voix <dossier>/fr_FR-siwis-medium.onnx

Les textes viennent de la page elle-même (window.HEMATO.segmentsEcoute(), mêmes règles de lecture que l'appli) ;
nom d'un fichier = cleAudio(texte) de ecoute/moteur.js (FNV-1a 32 bits sur les unités UTF-16, puis la longueur en base 36).
"""
import argparse, json, os, subprocess, sys, tempfile, wave
from concurrent.futures import ProcessPoolExecutor

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, "audio")

EXPORT = """
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => localStorage.setItem('session', '1'));
  await p.goto(process.argv[2] + '/outils/hematologie.html#ecoute'); await p.waitForTimeout(1500);
  process.stdout.write(JSON.stringify(await p.evaluate(() => window.HEMATO.segmentsEcoute())));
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

VOIX = None
def init(chemin):
    global VOIX
    from piper import PiperVoice
    VOIX = PiperVoice.load(chemin)

def un(args):
    k, t = args
    from piper import SynthesisConfig
    cfg = SynthesisConfig(noise_scale=0.8, noise_w_scale=1.0, length_scale=0.95)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f: tmp = f.name
    try:
        with wave.open(tmp, "wb") as w: VOIX.synthesize_wav(t, w, syn_config=cfg)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp, "-af", "afade=t=in:d=0.02", "-ac", "1", "-ar", "22050",
                        "-c:a", "libmp3lame", "-b:a", "40k", os.path.join(SORTIE, k + ".mp3")], check=True)
    finally:
        os.unlink(tmp)
    return k

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voix", required=True)
    ap.add_argument("--site", default="http://localhost:8771")
    ap.add_argument("--segments", help="fichier JSON déjà exporté (sinon lu dans la page)")
    a = ap.parse_args()
    if a.segments: seg = json.load(open(a.segments, encoding="utf-8"))
    else:
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as f: f.write(EXPORT); js = f.name
        seg = json.loads(subprocess.run(["node", js, a.site], capture_output=True, text=True, check=True).stdout); os.unlink(js)
    for k, t in seg:
        if cle(t) != k: sys.exit("clé différente de ecoute/moteur.js pour : " + t)
    os.makedirs(SORTIE, exist_ok=True)
    voulus = {k: t for k, t in seg}
    for f in os.listdir(SORTIE):
        if f.endswith(".mp3") and f[:-4] not in voulus: os.unlink(os.path.join(SORTIE, f))
    a_faire = [(k, t) for k, t in voulus.items() if not os.path.exists(os.path.join(SORTIE, k + ".mp3"))]
    print(len(voulus), "textes,", len(a_faire), "à générer")
    with ProcessPoolExecutor(max(1, (os.cpu_count() or 2)), initializer=init, initargs=(a.voix,)) as ex:
        for n, _ in enumerate(ex.map(un, a_faire, chunksize=8), 1):
            if n % 100 == 0: print(n, "/", len(a_faire), flush=True)
    presents = sorted(f[:-4] for f in os.listdir(SORTIE) if f.endswith(".mp3"))
    with open(os.path.join(SORTIE, "index.js"), "w", encoding="utf-8") as f:
        f.write("/* Fichiers audio de l'onglet Écoute (générés par generer-audio.py, voix Piper Siwis). Ne pas modifier à la main. */\n")
        f.write("window.HEMATO_AUDIO = " + json.dumps(presents, separators=(",", ":")) + ";\n")
    print("index.js :", len(presents), "fichiers")

if __name__ == "__main__":
    main()
