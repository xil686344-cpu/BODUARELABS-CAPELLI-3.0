[🇬🇧 English](README.md) | **🇮🇹 Italiano** | [🇪🇸 Español](README.es.md) | [🇫🇷 Français](README.fr.md) | [🇩🇪 Deutsch](README.de.md)

# Capelli 3.0

![Capelli 3.0: stessa faccia, nuovi capelli — prova AI fotorealistica](docs/screenshot-capelli-it.png)

![Demo Capelli 3.0: foto, taglio e colore, prima/dopo, dossier — passo passo](docs/demo-capelli-it.gif)

App macOS per la **prova fotorealistica di tagli e colori**: carichi una foto, scegli taglio e colore, e ti vedi col nuovo look — stessa faccia, stessa foto — prima delle forbici. BoduareLabs ©. Gira su **Catalina (10.15)** in poi. Pensata per **saloni e acconciatori**: modalità cliente con nome + storico locale per il test decisionale pre-taglio.

*Finestra: PRIMA/DOPO, scelta taglio + colore, storico clienti (mockup fedele al codice tkinter).*

## Funzioni

- 💇‍♀️ **12 tagli** (caschetto, pixie, lungo scalato, frangia a tendina, fade, afro, beach waves, shag, undercut, chignon, rasato, frangetta) + **9 colori** (tieni il tuo o rivoluzionalo)
- 🪞 Stessa faccia garantita: il prompt AI cambia SOLO i capelli, mai l'identità
- 👩‍💼 Modalità salone: nome cliente su ogni risultato, storico locale (JSON in `lavoro/`)
- 🐍 Solo stdlib Python 3.8 + tkinter: zero dipendenze, gira su Catalina

![Capelli 3.0 AR live: maschera poly sopra video reale](docs/screenshot-capelli-ar-it.png)

**NOVITÀ — Modalità AR live (web):** apri `web/index.html` nel browser (serve rete una volta per scaricare il modello volto): la maschera poly di capelli segue i tuoi movimenti su **video live o foto** — stessi 12 tagli × 9 colori, nome cliente, salvataggio PNG one-click. Ideale su tablet in salone. Niente account, nessun video lascia il dispositivo.

## Requisiti

- macOS **Catalina (10.15)** o superiore, Python 3.8+
- Una chiave per image-edit (scegline una):
  - **Gemini** (default: semplice ed economica) — chiave gratis su https://aistudio.google.com/apikey
  - **OpenAI** (`gpt-image-1`, a pagamento) — `config-esempio-openai.json`

## Avvio rapido

```bash
git clone https://github.com/xil686344-cpu/BoduareLabs-Capelli-3.0.git
cd BoduareLabs-Capelli-3.0
cp config-esempio.json config.json
export CAPELLI_LLM_KEY="la-chiave"     # o portachiavi, vedi sotto
python3 capelli.py
```

1. **Apri foto…** (volto in primo piano rende meglio)
2. Scrivi il nome del **cliente** (modalità salone), scegli **taglio** + **colore**
3. **Prova il look** — circa un minuto — PRIMA/DOPO fianco a fianco
4. Il risultato finisce in `lavoro/` e nello storico

Chiave nel portachiavi (una volta, niente env):

```bash
security add-generic-password -s capelli-chiave -a api-key -w LA-CHIAVE
```

## Tagli & colori

| Tagli (12) | Colori (9) |
|---|---|
| caschetto, pixie, lungo scalato, frangia a tendina, fade, afro, beach waves, shag anni '70, undercut, chignon, rasato, frangetta | il tuo, nero corvino, castano, biondo platino, rame, rosso intenso, silver, rosa pastello, blu notte |

Gestore custom: qualsiasi endpoint image-edit OpenAI-compatibile (`provider: custom` + `base_url` in config).

## Privacy (in salone leggilo)

La foto del cliente viene inviata al gestore scelto in config: spiega dove va e chiedi il consenso prima di generare. I file restano in `lavoro/` sul tuo Mac: cancellali a fine giornata se serve.

## Licenza

**MIT © 2026 BoduareLabs** — testo completo in [`LICENSE`](LICENSE).










<p align="center">BoduareLabs ©</p>
