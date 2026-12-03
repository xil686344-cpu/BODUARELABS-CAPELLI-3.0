# Capelli 3.0 — © 2026 BoduareLabs — Licenza MIT (vedi LICENSE)
"""Restyle capelli fotorealistico via API image-edit (urllib + sips).

Il volto resta identico: si cambia SOLO taglio e colore.
Provider: Gemini (JSON, semplice) oppure OpenAI/gpt-image-1 (multipart).
"""
import base64
import json
import os
import shutil
import subprocess
import tempfile
import urllib.request

# (id, etichetta IT, descrizione EN per il prompt)
STILI = [
    ("bob", "Caschetto (bob)", "classic chin-length bob haircut"),
    ("pixie", "Pixie corto", "short pixie cut"),
    ("long", "Lungo scalato", "long layered haircut past the shoulders"),
    ("curtain", "Frangia a tendina", "curtain bangs with medium-length hair"),
    ("fade", "Fade uomo", "men's skin fade with textured top"),
    ("riccio", "Riccio afro", "voluminous curly afro"),
    ("waves", "Mossi beach waves", "beachy waves, shoulder length"),
    ("shag", "Shag anni '70", "70s shag with feathered layers"),
    ("undercut", "Undercut", "undercut with long top swept back"),
    ("chignon", "Chignon elegante", "elegant low chignon updo"),
    ("buzz", "Rasato (buzz)", "very short buzz cut"),
    ("frangetta", "Frangetta piena", "full straight bangs with bob"),
]

# (id, etichetta IT, colore EN oppure None = mantieni originale)
COLORI = [
    ("mantieni", "Mantieni il mio colore", None),
    ("nero", "Nero corvino", "jet black"),
    ("castano", "Castano caldo", "warm chestnut brown"),
    ("biondo", "Biondo platino", "platinum blonde"),
    ("rame", "Rame", "copper red"),
    ("rosso", "Rosso intenso", "vivid red"),
    ("silver", "Grigio silver", "silver grey"),
    ("rosa", "Rosa pastello", "pastel pink"),
    ("blu", "Blu notte", "midnight blue"),
]

PROVIDERS = {
    "gemini": {"kind": "gemini",
               "url": "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
               "timeout": 300},
    "openai": {"kind": "openai",
               "url": "https://api.openai.com/v1/images/edits",
               "timeout": 300},
    "custom": {"kind": "openai", "url": None, "timeout": 300},
}


def style_en(style_id):
    for sid, _it, en in STILI:
        if sid == style_id:
            return en
    raise ValueError("stile sconosciuto: %s" % style_id)


def color_en(color_id):
    for cid, _it, en in COLORI:
        if cid == color_id:
            return en
    raise ValueError("colore sconosciuto: %s" % color_id)


def build_prompt(style_id, color_id):
    col = color_en(color_id)
    col_txt = ("keep the EXACT original hair color"
               if col is None else "dye the hair %s" % col)
    return ("Photorealistic hair restyle of this exact photo. "
            "Change ONLY the hair: hairstyle = %s. "
            "Hair color: %s. "
            "Keep the SAME face, facial features, expression, skin tone, "
            "age, clothing, background, lighting and camera angle. "
            "Do not beautify, slim or alter identity in any way. "
            "Output the same photo with the new hair, ultra realistic."
            % (style_en(style_id), col_txt))


def _post(url, body, headers, timeout=300, content_type="application/json"):
    req = urllib.request.Request(
        url, data=body,
        headers={"Content-Type": content_type, **headers},
        method="POST")
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read(), r.headers.get_content_type()


def _multipart(fields, files):
    boundary = "----Capelli30Boundary7MA4YWxkTrZu"
    body = bytearray()
    for k, v in fields.items():
        body += ("--%s\r\nContent-Disposition: form-data; name=\"%s\"\r\n\r\n%s\r\n"
                 % (boundary, k, v)).encode("utf-8")
    for k, (fname, mime, data) in files.items():
        body += ("--%s\r\nContent-Disposition: form-data; name=\"%s\"; filename=\"%s\"\r\nContent-Type: %s\r\n\r\n"
                 % (boundary, k, fname, mime)).encode("utf-8")
        body += data + b"\r\n"
    body += ("--%s--\r\n" % boundary).encode("ascii")
    return bytes(body), boundary


def prepare_image(path, max_px=1024):
    """Riduce con sips (macOS) e ritorna (bytes jpeg, mime)."""
    if not os.path.exists(path):
        raise RuntimeError("foto non trovata: %s" % path)
    data = None
    sips = shutil.which("sips")
    if sips:
        tmp = tempfile.NamedTemporaryFile(suffix=".jpg", delete=False)
        tmp.close()
        try:
            p = subprocess.run(
                [sips, "-Z", str(max_px), "-s", "format", "jpeg",
                 path, "--out", tmp.name],
                capture_output=True, text=True, timeout=60)
            if p.returncode == 0:
                with open(tmp.name, "rb") as f:
                    data = f.read()
        finally:
            try:
                os.unlink(tmp.name)
            except OSError:
                pass
    if data is None:
        with open(path, "rb") as f:
            data = f.read()
    return data, "image/jpeg"


def _gemini(cfg, img, prompt, timeout):
    key = cfg.get("_llm_key", "")
    if not key:
        raise RuntimeError("manca CAPELLI_LLM_KEY per il provider gemini")
    url = ("https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s"
           % (cfg["model"], key))
    payload = {"contents": [{"parts": [
        {"text": prompt},
        {"inlineData": {"mimeType": "image/jpeg",
                        "data": base64.b64encode(img).decode("ascii")}}]}]}
    raw, _ct = _post(url, json.dumps(payload).encode("utf-8"), {}, timeout)
    j = json.loads(raw.decode("utf-8"))
    if "error" in j:
        raise RuntimeError("Gemini: %s" % j["error"].get("message", "?"))
    for cand in j.get("candidates", []):
        for part in (cand.get("content") or {}).get("parts", []):
            inline = part.get("inlineData") or {}
            if inline.get("data"):
                return base64.b64decode(inline["data"])
    raise RuntimeError("Gemini non ha restituito un'immagine (quota? safety?)")


def _openai_compat(cfg, base, img, prompt, timeout):
    key = cfg.get("_llm_key", "")
    if not key:
        raise RuntimeError("manca CAPELLI_LLM_KEY per image-edit")
    fields = {"model": cfg["model"], "prompt": prompt, "size": "1024x1024"}
    body, boundary = _multipart(fields,
                                {"image": ("foto.jpg", "image/jpeg", img)})
    raw, _ct = _post(base, body, {"Authorization": "Bearer " + key},
                     timeout, "multipart/form-data; boundary=" + boundary)
    j = json.loads(raw.decode("utf-8"))
    if "error" in j:
        err = j["error"]
        msg = err.get("message", "?") if isinstance(err, dict) else str(err)
        raise RuntimeError("image-edit: %s" % msg)
    b64 = (j.get("data") or [{}])[0].get("b64_json", "")
    if not b64:
        raise RuntimeError("image-edit senza b64_json in risposta")
    return base64.b64decode(b64)


def restyle(cfg, image_path, style_id, color_id):
    """Ritorna (percorso_png_salvato, bytes). Solleva RuntimeError/ValueError."""
    provider = cfg.get("provider", "gemini")
    if provider not in PROVIDERS:
        raise ValueError("provider sconosciuto: %s (usa: %s)"
                         % (provider, ", ".join(PROVIDERS)))
    m = PROVIDERS[provider]
    base = (m["url"] or "").format(model=cfg["model"]) \
        if provider == "gemini" else (m["url"] or cfg.get("base_url", ""))
    if provider != "gemini" and not base:
        raise RuntimeError("provider custom senza base_url in config")
    img, _mime = prepare_image(image_path, cfg.get("foto_max_px", 1024))
    prompt = build_prompt(style_id, color_id)
    if m["kind"] == "gemini":
        out = _gemini(cfg, img, prompt, m["timeout"])
    else:
        out = _openai_compat(cfg, base, img, prompt, m["timeout"])
    import datetime
    nome = "capelli-%s-%s-%s.png" % (
        style_id, color_id,
        datetime.datetime.now().strftime("%Y%m%d-%H%M%S"))
    dest = os.path.join(cfg["workspace"], nome)
    with open(dest, "wb") as f:
        f.write(out)
    return dest, out
