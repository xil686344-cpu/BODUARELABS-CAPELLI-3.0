**🇬🇧 English** | [🇮🇹 Italiano](README.it.md) | [🇪🇸 Español](README.es.md) | [🇫🇷 Français](README.fr.md) | [🇩🇪 Deutsch](README.de.md)

# Capelli 3.0

![Capelli 3.0: same face, new hair — photorealistic AI try-on](docs/screenshot-capelli-en.png)

![Capelli 3.0 demo: photo, cut and color, before/after, client file — step by step](docs/demo-capelli-en.gif)

macOS desktop app for **photorealistic hairstyle try-on**: upload a photo, pick a cut and a color, and see yourself with the new look — same face, same photo — before the scissors. BoduareLabs ©. Runs on **Catalina (10.15)** and later — including **Monterey (12)** on Mac Pro 2013 (Trashcan). Built for **salons and hairdressers**: client mode with name + local history for the pre-cut decision test.

*Window: BEFORE/AFTER, cut + color pickers, client history (mockup faithful to the tkinter code).*

## Features

- 💇‍♀️ **12 cuts** (bob, pixie, long layers, curtain bangs, fade, afro, beach waves, shag, undercut, chignon, buzz, full bangs) + **9 colors** (keep yours or revolutionize it)
- 🪞 Same face guaranteed: the AI prompt changes ONLY hair, never identity
- 👩‍💼 Salon mode: client name on every result, local history (JSON in `lavoro/`)
- 🐍 Stdlib Python 3.8 + tkinter only: zero dependencies, runs on Catalina and Monterey (Mac Pro 2013 included)

![Capelli 3.0 live AR: poly mask over real video](docs/screenshot-capelli-ar-en.png)

**NEW — Live AR mode (web):** open `web/index.html` in a browser (internet needed once to download the face model): the poly hair mask follows your movement on **live video or a photo** — same 12 cuts × 9 colors, client name, one-click PNG save. Best on a tablet in the salon. No accounts, no video leaves the device.

## Requirements

- macOS **Catalina (10.15)** or later (**Monterey (12)** on Mac Pro 2013 included), Python 3.8+
- An image-edit API key (pick one):
  - **Gemini** (default: easy + cheap) — free key at https://aistudio.google.com/apikey
  - **OpenAI** (`gpt-image-1`, pay per call) — `config-esempio-openai.json`

## Quick start

```bash
git clone https://github.com/xil686344-cpu/BoduareLabs-Capelli-3.0.git
cd BoduareLabs-Capelli-3.0
cp config-esempio.json config.json
export CAPELLI_LLM_KEY="your-key"     # or macOS keychain, see below
python3 capelli.py
```

1. **Open photo…** (face in the foreground works best)
2. Type the **client** name (salon mode), pick **cut** + **color**
3. **Try the look** — about a minute — BEFORE/AFTER side by side
4. The result is saved in `lavoro/` and logged in history

Key in the keychain (one time, no env vars):

```bash
security add-generic-password -s capelli-chiave -a api-key -w THE-KEY
```

## Cuts & colors

| Cuts (12) | Colors (9) |
|---|---|
| bob, pixie, long layers, curtain bangs, fade, afro, beach waves, 70s shag, undercut, chignon, buzz, full bangs | keep yours, jet black, chestnut, platinum, copper, vivid red, silver, pastel pink, midnight blue |

Custom provider: any OpenAI-compatible image-edit endpoint (`provider: custom` + `base_url` in config).

## Privacy (read this in a salon)

The client's photo is sent to the provider chosen in config — explain where it goes and get consent first. Files stay in `lavoro/` on your Mac: delete them at end of day if needed. Internal docs are in Italian (see `docs/MODELLI.md`).

## Monterey on Mac Pro 2013 (Trashcan): TIPS and WORKAROUNDS

Written for this Mac: **Mac Pro 2013 (MacPro6,1, Trashcan) — 6-core Xeon, 64 GB RAM, dual AMD FirePro D500 — running macOS Monterey (12.x)**, the last official macOS for this machine. Catalina is still supported: below are extra notes for Monterey.

- **Right Python**: install 64-bit Intel Python 3.11/3.12 from python.org (NOT system Python, NOT ARM builds). Test: `python3 -c "import tkinter; print('ok')"`.
- **Launch**: `python3 capelli.py` from Terminal. If the window stays blank, relaunch from Terminal to read the error.
- **Local AI on CPU**: the D500s don't accelerate models — everything runs on the 6-core CPU. With 64 GB keep browser + model open: use 7B models (`ollama pull qwen2.5-vl:7b`); the first answer is slow, that's normal.
- **Permissions**: on first launch allow Microphone/Full Disk Access in System Settings → Privacy & Security if requested.
- **WORKAROUND for `.command` files**: files from GitHub lose the exec bit → `chmod +x *.command` before double-clicking.

## License

**MIT © 2026 BoduareLabs** — full text in [`LICENSE`](LICENSE).










<p align="center">BoduareLabs ©</p>
