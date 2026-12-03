# Capelli 3.0 — © 2026 BoduareLabs — Licenza MIT (vedi LICENSE)
"""Storico clienti locale (JSON nel workspace)."""
import datetime
import json
import os

FILENAME = "storico.json"


def _path(workspace):
    return os.path.join(workspace, FILENAME)


def load(workspace):
    p = _path(workspace)
    if not os.path.exists(p):
        return []
    try:
        with open(p, encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, list) else []
    except (OSError, ValueError):
        return []


def add(workspace, entry):
    items = load(workspace)
    entry = dict(entry)
    entry["quando"] = datetime.datetime.now().isoformat(timespec="seconds")
    items.insert(0, entry)
    items = items[:200]
    with open(_path(workspace), "w", encoding="utf-8") as f:
        json.dump(items, f, ensure_ascii=False, indent=1)
    return items
