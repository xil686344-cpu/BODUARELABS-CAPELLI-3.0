#!/usr/bin/env python3
# Capelli 3.0 — © 2026 BoduareLabs — Licenza MIT (vedi LICENSE)
"""Prova tagli e colori fotorealistici sulla tua foto (o dei clienti).

Solo stdlib Python 3.8 + tkinter: gira su Catalina (10.15).
Il restyle avviene via API image-edit (Gemini di default, OpenAI/custom).

Uso:
  cp config-esempio.json config.json       # Gemini (serve CAPELLI_LLM_KEY)
  python3 capelli.py
"""
import os
import queue
import shutil
import subprocess
import tempfile
import threading
import tkinter as tk
from tkinter import filedialog, messagebox

from core import config, history, restyle

TITOLO = "Capelli 3.0 — prova tagli e colori"


def thumb(path, lato=300):
    """Tk PhotoImage dell'immagine (via sips se serve). Ritorna (img, tmp)."""
    tmp = None
    src = path
    if shutil.which("sips") and not path.lower().endswith(".png"):
        tmp = tempfile.NamedTemporaryFile(suffix=".png", delete=False)
        tmp.close()
        try:
            p = subprocess.run(
                ["sips", "-Z", str(lato), "-s", "format", "png",
                 path, "--out", tmp.name],
                capture_output=True, timeout=60)
            if p.returncode == 0:
                src = tmp.name
            else:
                tmp = None
        except OSError:
            tmp = None
    try:
        return tk.PhotoImage(file=src), tmp
    except tk.TclError:
        return None, tmp


class App:
    def __init__(self, root, cfg):
        self.root = root
        self.cfg = cfg
        self.foto = None
        self.risultato = None
        self.coda = queue.Queue()
        self._img1 = self._img2 = None
        self._tmp1 = self._tmp2 = None
        root.title(TITOLO)
        root.geometry("820x660")

        alto = tk.Frame(root)
        alto.pack(fill="x", padx=10, pady=8)
        tk.Button(alto, text="Apri foto…", command=self.scegli,
                  width=12).pack(side="left")
        self.percorso_var = tk.StringVar(value="(nessuna foto)")
        tk.Label(alto, textvariable=self.percorso_var,
                 anchor="w").pack(side="left", fill="x", expand=True,
                                   padx=8)
        tk.Label(alto, text="Cliente:").pack(side="left")
        self.cliente_var = tk.StringVar()
        tk.Entry(alto, textvariable=self.cliente_var,
                 width=18).pack(side="left", padx=4)

        corpo = tk.Frame(root)
        corpo.pack(fill="both", expand=True, padx=10)
        sx = tk.Frame(corpo)
        sx.pack(side="left", fill="both", expand=True, padx=(0, 5))
        tk.Label(sx, text="PRIMA",
                 font=("TkDefaultFont", 11, "bold")).pack()
        self.prima = tk.Label(sx, text="(foto)", relief="sunken")
        self.prima.pack(fill="both", expand=True)
        dx = tk.Frame(corpo)
        dx.pack(side="left", fill="both", expand=True, padx=(5, 0))
        tk.Label(dx, text="DOPO",
                 font=("TkDefaultFont", 11, "bold")).pack()
        self.dopo = tk.Label(dx, text="(risultato)", relief="sunken")
        self.dopo.pack(fill="both", expand=True)

        ctrl = tk.Frame(root)
        ctrl.pack(fill="x", padx=10, pady=8)
        tk.Label(ctrl, text="Taglio:").grid(row=0, column=0, sticky="e")
        self.stile_var = tk.StringVar(value=cfg.get("stile", "bob"))
        stili = [s for s, _it, _en in restyle.STILI]
        tk.OptionMenu(ctrl, self.stile_var, *stili).grid(row=0, column=1,
                                                         sticky="w")
        tk.Label(ctrl, text="Colore:").grid(row=0, column=2, sticky="e",
                                            padx=(12, 0))
        self.colore_var = tk.StringVar(value=cfg.get("colore", "mantieni"))
        colori = [c for c, _it, _en in restyle.COLORI]
        tk.OptionMenu(ctrl, self.colore_var, *colori).grid(row=0, column=3,
                                                           sticky="w")
        self.btn_via = tk.Button(ctrl, text="Prova il look", command=self.via,
                                 state="disabled")
        self.btn_via.grid(row=0, column=4, padx=12)

        tk.Label(root, text="Storico clienti:",
                 font=("TkDefaultFont", 11, "bold")).pack(anchor="w",
                                                           padx=10)
        self.storico = tk.Listbox(root, height=5)
        self.storico.pack(fill="x", padx=10, pady=(0, 4))
        self.ricarica_storico()

        self.stato_var = tk.StringVar(
            value="provider: %s · modello: %s"
            % (cfg.get("provider"), cfg.get("model")))
        tk.Label(root, textvariable=self.stato_var, relief="sunken",
                 anchor="w").pack(fill="x", side="bottom")
        root.after(200, self.poll)

    # -- foto -------------------------------------------------------------
    def scegli(self):
        p = filedialog.askopenfilename(
            title="Scegli la foto (volto in primo piano)",
            filetypes=[("Immagini", "*.png *.jpg *.jpeg *.gif *.webp"),
                       ("Tutti", "*.*")])
        if not p:
            return
        self.foto = p
        self.risultato = None
        self.percorso_var.set(os.path.basename(p))
        img, tmp = thumb(p)
        self._img1, self._tmp1 = img, tmp
        if img:
            self.prima.config(image=img, text="")
        else:
            self.prima.config(text="(anteprima non disponibile)", image="")
        self.dopo.config(text="(risultato)", image="")
        self._img2 = None
        self.btn_via.config(state="normal")

    # -- generazione (thread) ----------------------------------------------
    def via(self):
        if not self.foto:
            return
        self.btn_via.config(state="disabled")
        self.stato_var.set("genero il nuovo look… (può volerci un minuto)")
        t = threading.Thread(target=self.lavora, daemon=True)
        t.start()

    def lavora(self):
        try:
            dest, _out = restyle.restyle(
                self.cfg, self.foto,
                self.stile_var.get(), self.colore_var.get())
            self.coda.put(("ok", dest))
        except Exception as e:  # noqa: BLE001 - mostrato in UI
            self.coda.put(("err", str(e)))

    def poll(self):
        try:
            while True:
                kind, payload = self.coda.get_nowait()
                if kind == "ok":
                    self.mostra(payload)
                else:
                    messagebox.showerror("Errore", payload)
                    self.stato_var.set("errore: %s" % payload)
                    self.btn_via.config(state="normal")
        except queue.Empty:
            pass
        self.root.after(200, self.poll)

    def mostra(self, dest):
        self.risultato = dest
        img, tmp = thumb(dest)
        self._img2, self._tmp2 = img, tmp
        if img:
            self.dopo.config(image=img, text="")
        else:
            self.dopo.config(text="(apri: %s)" % dest, image="")
        self.btn_via.config(state="normal")
        self.stato_var.set("pronto: %s" % os.path.basename(dest))
        history.add(self.cfg["workspace"],
                    {"foto": os.path.basename(self.foto or ""),
                     "file": os.path.basename(dest),
                     "cliente": self.cliente_var.get().strip(),
                     "stile": self.stile_var.get(),
                     "colore": self.colore_var.get()})
        self.ricarica_storico()

    def ricarica_storico(self):
        self.storico.delete(0, "end")
        for h in history.load(self.cfg["workspace"]):
            chi = h.get("cliente") or "—"
            self.storico.insert(
                0, "%s · %s · %s/%s · %s" % (h.get("quando", "?"), chi,
                                             h.get("stile", "?"),
                                             h.get("colore", "?"),
                                             h.get("file", "?")))


def main():
    qui = os.path.dirname(os.path.abspath(__file__))
    os.chdir(qui)
    cfg = config.load("config.json" if os.path.exists("config.json")
                      else "config-esempio.json")
    cfg["_llm_key"] = config.llm_key(cfg)
    root = tk.Tk()
    App(root, cfg)
    root.mainloop()


if __name__ == "__main__":
    main()
