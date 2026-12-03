# Capelli 3.0 — © 2026 BoduareLabs — Licenza MIT (vedi LICENSE)
"""Configurazione: file JSON + variabili d'ambiente + portachiavi macOS."""
import json
import os
import subprocess

DEFAULTS = {
    "provider": "gemini",  # gemini | openai | custom
    "model": "gemini-2.5-flash-image",  # modello image-edit del provider
    "max_tokens_risposta": 4096,  # usato solo dai provider JSON
    "foto_max_px": 1024,  # ridimensiona con sips prima dell'invio
    "stile": "bob",
    "colore": "mantieni",
    "workspace": "./lavoro",
}


def load(path):
    cfg = dict(DEFAULTS)
    if path and os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            cfg.update(json.load(f))
    ws = os.path.abspath(cfg["workspace"])
    os.makedirs(ws, exist_ok=True)
    os.makedirs("logs", exist_ok=True)
    cfg["workspace"] = ws
    return cfg


def _keychain(service, account):
    try:
        out = subprocess.run(
            ["security", "find-generic-password", "-s", service,
             "-a", account, "-w"],
            capture_output=True, text=True, timeout=10)
        if out.returncode == 0:
            return out.stdout.strip()
    except Exception:
        pass
    return None


def llm_key(cfg):
    return (os.environ.get("CAPELLI_LLM_KEY")
            or _keychain("capelli-chiave", "api-key"))
