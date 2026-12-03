[🇬🇧 English](README.md) | [🇮🇹 Italiano](README.it.md) | [🇪🇸 Español](README.es.md) | **🇫🇷 Français** | [🇩🇪 Deutsch](README.de.md)

# Capelli 3.0

![Capelli 3.0 : même visage, nouveaux cheveux — essai IA photoréaliste](docs/screenshot-capelli-fr.png)

![Démo Capelli 3.0 : photo, coupe et couleur, avant/après, dossier — pas à pas](docs/demo-capelli-fr.gif)

App macOS pour l'**essai photoréaliste de coupes et couleurs** : chargez une photo, choisissez coupe et couleur, et voyez-vous avec le nouveau look — même visage, même photo — avant les ciseaux. BoduareLabs ©. Fonctionne sur **Catalina (10.15)** et versions suivantes — **Monterey (12)** sur Mac Pro 2013 (Trashcan) inclus. Pensée pour les **salons et coiffeurs** : mode cliente avec nom + historique local pour le test de décision pré-coupe.

*Fenêtre : AVANT/APRÈS, choix coupe + couleur, historique clientes (maquette fidèle au code tkinter).*

## Fonctionnalités

- 💇‍♀️ **12 coupes** (carré, pixie, long dégradé, frange rideau, fade, afro, beach waves, shag, undercut, chignon, rasé, frange droite) + **9 couleurs** (gardez la vôtre ou révolutionnez)
- 🪞 Même visage garanti : le prompt IA ne change QUE les cheveux, jamais l'identité
- 👩‍💼 Mode salon : nom de cliente sur chaque résultat, historique local (JSON dans `lavoro/`)
- 🐍 Stdlib Python 3.8 + tkinter uniquement : zéro dépendance, tourne sur Catalina

![Capelli 3.0 AR en direct : masque poly sur vidéo réelle](docs/screenshot-capelli-ar-fr.png)

**NOUVEAU — Mode AR en direct (web) :** ouvrez `web/index.html` dans le navigateur (réseau nécessaire une fois pour télécharger le modèle visage) : le masque poly suit vos mouvements en **vidéo directe ou sur photo** — mêmes 12 coupes × 9 couleurs, nom de cliente, sauvegarde PNG en un clic. Idéal sur tablette au salon. Pas de comptes, aucune vidéo ne quitte l'appareil.

## Prérequis

- macOS **Catalina (10.15)** ou supérieur (**Monterey (12)** sur Mac Pro 2013 inclus), Python 3.8+
- Une clé image-edit (choisissez-en une) :
  - **Gemini** (par défaut : simple et économique) — clé gratuite sur https://aistudio.google.com/apikey
  - **OpenAI** (`gpt-image-1`, payant) — `config-esempio-openai.json`

## Démarrage rapide

```bash
git clone https://github.com/xil686344-cpu/BoduareLabs-Capelli-3.0.git
cd BoduareLabs-Capelli-3.0
cp config-esempio.json config.json
export CAPELLI_LLM_KEY="la-clé"     # ou trousseau, voir ci-dessous
python3 capelli.py
```

1. **Ouvrir photo…** (visage au premier plan, c'est mieux)
2. Écrivez le nom de la **cliente** (mode salon), choisissez **coupe** + **couleur**
3. **Essayer le look** — une minute environ — AVANT/APRÈS côte à côte
4. Le résultat va dans `lavoro/` et dans l'historique

Clé dans le trousseau (une fois, sans env) :

```bash
security add-generic-password -s capelli-chiave -a api-key -w LA-CLÉ
```

## Coupes & couleurs

| Coupes (12) | Couleurs (9) |
|---|---|
| carré, pixie, long dégradé, frange rideau, fade, afro, beach waves, shag années 70, undercut, chignon, rasé, frange droite | la vôtre, noir corbeau, châtain, blond platine, cuivré, rouge intense, silver, rose pastel, bleu nuit |

Fournisseur custom : tout endpoint image-edit OpenAI-compatible (`provider: custom` + `base_url` en config).

## Confidentialité (au salon, lisez ceci)

La photo de la cliente est envoyée au fournisseur choisi en config : expliquez où elle va et demandez le consentement avant de générer. Les fichiers restent dans `lavoro/` sur votre Mac : supprimez-les en fin de journée si besoin. Docs internes en italien (voir `docs/MODELLI.md`).

## Monterey sur Mac Pro 2013 (Trashcan) : TIPS et SOLUTIONS

Pensé pour ce Mac : **Mac Pro 2013 (MacPro6,1, Trashcan) — Xeon 6 cœurs, 64 Go de RAM, double AMD FirePro D500 — sous macOS Monterey (12.x)**, le dernier macOS officiel pour cette machine. Catalina reste pris en charge : ci-dessous des notes pour Monterey.

- **Bon Python** : installe Python 3.11/3.12 Intel 64 bits depuis python.org (NI le Python système NI les builds ARM). Test : `python3 -c "import tkinter; print('ok')"`.
- **Lancement** : `python3 capelli.py` depuis le Terminal. Si la fenêtre reste blanche, relance depuis le Terminal pour lire l'erreur.
- **IA locale sur CPU** : les D500 n'accélèrent pas les modèles — tout tourne sur le CPU 6 cœurs. Avec 64 Go garde navigateur + modèle ouverts : modèles 7B (`ollama pull qwen2.5-vl:7b`) ; la première réponse est lente, c'est normal.
- **Autorisations** : au premier lancement, autorise Micro/Accès complet au disque dans Réglages Système → Confidentialité et Sécurité si demandé.
- **WORKAROUND pour `.command`** : GitHub retire le bit exécutable → `chmod +x *.command` avant le double-clic.

## Licence

**MIT © 2026 BoduareLabs** — texte complet dans [`LICENSE`](LICENSE).










<p align="center">BoduareLabs ©</p>
