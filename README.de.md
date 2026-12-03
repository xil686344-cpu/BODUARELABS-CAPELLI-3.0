[🇬🇧 English](README.md) | [🇮🇹 Italiano](README.it.md) | [🇪🇸 Español](README.es.md) | [🇫🇷 Français](README.fr.md) | **🇩🇪 Deutsch**

# Capelli 3.0

![Capelli 3.0: gleiches Gesicht, neue Haare — fotorealistischer KI-Test](docs/screenshot-capelli-de.png)

![Capelli 3.0-Demo: Foto, Schnitt und Farbe, vorher/nachher, Kartei — Schritt für Schritt](docs/demo-capelli-de.gif)

macOS-App für die **fotorealistische Anprobe von Schnitten und Farben**: Foto laden, Schnitt und Farbe wählen, und sich mit dem neuen Look sehen — gleiches Gesicht, gleiches Foto — vor der Schere. BoduareLabs ©. Läuft ab **Catalina (10.15)** — inkl. **Monterey (12)** auf Mac Pro 2013 (Trashcan). Für **Salons und Friseure** gebaut: Kundenmodus mit Name + lokalem Verlauf für den Entscheidungs-Test vor dem Schnitt.

*Fenster: VORHER/NACHHER, Schnitt- + Farbauswahl, Kundenverlauf (Mockup nah am tkinter-Code).*

## Funktionen

- 💇‍♀️ **12 Schnitte** (Bob, Pixie, lang gestuft, Curtain-Pony, Fade, Afro, Beach Waves, Shag, Undercut, Dutt, Buzz, gerader Pony) + **9 Farben** (eigene behalten oder revolutionieren)
- 🪞 Gleiches Gesicht garantiert: Der KI-Prompt ändert NUR die Haare, nie die Identität
- 👩‍💼 Salonmodus: Kundenname auf jedem Ergebnis, lokaler Verlauf (JSON in `lavoro/`)
- 🐍 Nur Stdlib-Python 3.8 + tkinter: null Abhängigkeiten, läuft auf Catalina und Monterey (Mac Pro 2013 inklusive)

![Capelli 3.0 Live-AR: Poly-Maske über Echtzeit-Video](docs/screenshot-capelli-ar-de.png)

**NEU — Live-AR-Modus (Web):** `web/index.html` im Browser öffnen (Netz einmal nötig für das Gesichtsmodell): Die Poly-Maske folgt deinen Bewegungen auf **Live-Video oder Foto** — gleiche 12 Schnitte × 9 Farben, Kundenname, PNG-Speichern per Klick. Ideal auf dem Tablet im Salon. Keine Konten, kein Video verlässt das Gerät.

## Voraussetzungen

- macOS **Catalina (10.15)** oder neuer (**Monterey (12)** auf Mac Pro 2013 inklusive), Python 3.8+
- Ein Image-Edit-Schlüssel (einen wählen):
  - **Gemini** (Standard: einfach + günstig) — Gratis-Schlüssel auf https://aistudio.google.com/apikey
  - **OpenAI** (`gpt-image-1`, kostenpflichtig) — `config-esempio-openai.json`

## Schnellstart

```bash
git clone https://github.com/xil686344-cpu/BoduareLabs-Capelli-3.0.git
cd BoduareLabs-Capelli-3.0
cp config-esempio.json config.json
export CAPELLI_LLM_KEY="der-schlüssel"     # oder Schlüsselbund, siehe unten
python3 capelli.py
```

1. **Foto öffnen…** (Gesicht im Vordergrund ist am besten)
2. **Kundin**-Name eintragen (Salonmodus), **Schnitt** + **Farbe** wählen
3. **Look testen** — ca. eine Minute — VORHER/NACHHER nebeneinander
4. Das Ergebnis landet in `lavoro/` und im Verlauf

Schlüssel im Schlüsselbund (einmalig, ohne env):

```bash
security add-generic-password -s capelli-chiave -a api-key -w DER-SCHLÜSSEL
```

## Schnitte & Farben

| Schnitte (12) | Farben (9) |
|---|---|
| Bob, Pixie, lang gestuft, Curtain-Pony, Fade, Afro, Beach Waves, 70s-Shag, Undercut, Dutt, Buzz, gerader Pony | eigene, rabenschwarz, kastanie, platinblond, kupfer, intensives rot, silber, pastellrosa, nachtblau |

Custom-Anbieter: beliebiger OpenAI-kompatibler Image-Edit-Endpoint (`provider: custom` + `base_url` in config).

## Datenschutz (im Salon lesen)

Das Kundenfoto geht an den in config gewählten Anbieter: erklärt, wohin es geht, und holt die Zustimmung vor dem Generieren. Dateien bleiben in `lavoro/` auf eurem Mac: bei Bedarf abends löschen. Interne Docs auf Italienisch (siehe `docs/MODELLI.md`).

## Monterey auf Mac Pro 2013 (Trashcan): TIPPS und WORKAROUNDS

Gedacht für diesen Mac: **Mac Pro 2013 (MacPro6,1, Trashcan) — 6-Kern-Xeon, 64 GB RAM, doppelte AMD FirePro D500 — mit macOS Monterey (12.x)**, dem letzten offiziellen macOS für dieses Gerät. Catalina wird weiterhin unterstützt: unten zusätzliche Hinweise für Monterey.

- **Richtiges Python**: 64-Bit-Intel-Python 3.11/3.12 von python.org installieren (WEDER System-Python NOCH ARM-Builds). Test: `python3 -c "import tkinter; print('ok')"`.
- **Start**: `python3 capelli.py` im Terminal. Bleibt das Fenster weiß, im Terminal neu starten, um den Fehler zu lesen.
- **Lokale KI auf CPU**: Die D500 beschleunigen keine Modelle — alles läuft auf der 6-Kern-CPU. Mit 64 GB bleiben Browser + Modell offen: 7B-Modelle (`ollama pull qwen2.5-vl:7b`); die erste Antwort ist langsam, das ist normal.
- **Rechte**: Beim ersten Start ggf. Mikrofon/Vollzugriff in Systemeinstellungen → Datenschutz & Sicherheit erlauben.
- **WORKAROUND für `.command`**: GitHub-Dateien verlieren das Ausführungsrecht → `chmod +x *.command` vor dem Doppelklick.

## Lizenz

**MIT © 2026 BoduareLabs** — Volltext in [`LICENSE`](LICENSE).










<p align="center">BoduareLabs ©</p>
