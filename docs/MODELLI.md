# Modelli e chiavi (salone: leggi anche Privacy)

Capelli 3.0 invia la foto a un modello image-edit: stesso volto, nuovi capelli.

## Gemini (default: semplice ed economico)

1. Chiave gratis su https://aistudio.google.com/apikey (piano gratuito incluso)
2. `cp config-esempio.json config.json`
3. Chiave via env o portachiavi:

```bash
export CAPELLI_LLM_KEY="la-chiave"
# oppure una volta:
security add-generic-password -s capelli-chiave -a api-key -w LA-CHIAVE
```

Modello: `gemini-2.5-flash-image` (se il nome cambia, aggiorna `"model"` in config).

## OpenAI (alternativa)

1. `cp config-esempio-openai.json config.json`
2. `export CAPELLI_LLM_KEY="sk-..."` (gpt-image-1, a pagamento per chiamata)

## Custom

Qualsiasi endpoint OpenAI-compatibile con image-edit: `provider: custom`,
`model` e `base_url` in config.

## Privacy (importante in salone)

La foto del cliente viene inviata al provider scelto in config. Spiega al
cliente dove va la sua foto e chiedi il consenso prima di generare.
I file restano in `lavoro/` sul tuo Mac: cancellali a fine giornata se serve.
