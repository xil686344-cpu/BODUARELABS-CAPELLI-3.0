[🇬🇧 English](README.md) | [🇮🇹 Italiano](README.it.md) | **🇪🇸 Español** | [🇫🇷 Français](README.fr.md) | [🇩🇪 Deutsch](README.de.md)

# Capelli 3.0

![Capelli 3.0: misma cara, pelo nuevo — prueba AI fotorrealista](docs/screenshot-capelli-es.png)

![Demo Capelli 3.0: foto, corte y color, antes/después, ficha — paso a paso](docs/demo-capelli-es.gif)

App macOS para la **prueba fotorrealista de cortes y colores**: subes una foto, eliges corte y color, y te ves con el nuevo look — misma cara, misma foto — antes de las tijeras. BoduareLabs ©. Funciona en **Catalina (10.15)** y posteriores — **Monterey (12)** en Mac Pro 2013 (Trashcan) incluido. Pensada para **salones y peluqueros**: modo cliente con nombre + historial local para el test de decisión pre-corte.

*Ventana: ANTES/DESPUÉS, selección de corte + color, historial de clientas (maqueta fiel al código tkinter).*

## Funciones

- 💇‍♀️ **12 cortes** (bob, pixie, largo escalado, flequillo cortina, fade, afro, beach waves, shag, undercut, moño, rapado, flequillo recto) + **9 colores** (mantén el tuyo o revolucionalo)
- 🪞 Misma cara garantizada: el prompt AI cambia SOLO el pelo, nunca la identidad
- 👩‍💼 Modo salón: nombre de cliente en cada resultado, historial local (JSON en `lavoro/`)
- 🐍 Solo stdlib Python 3.8 + tkinter: cero dependencias, funciona en Catalina y Monterey (Mac Pro 2013 incluido)

![Capelli 3.0 AR en vivo: máscara poly sobre video real](docs/screenshot-capelli-ar-es.png)

**NOVEDAD — Modo AR en vivo (web):** abre `web/index.html` en el navegador (necesita red una vez para descargar el modelo de rostro): la máscara poly sigue tus movimientos en **video en vivo o foto** — los mismos 12 cortes × 9 colores, nombre de clienta, guardado PNG en un clic. Ideal en tableta en el salón. Sin cuentas, ningún video sale del dispositivo.

## Requisitos

- macOS **Catalina (10.15)** o superior (**Monterey (12)** en Mac Pro 2013 incluido), Python 3.8+
- Una clave de image-edit (elige una):
  - **Gemini** (por defecto: fácil y económica) — clave gratis en https://aistudio.google.com/apikey
  - **OpenAI** (`gpt-image-1`, de pago) — `config-esempio-openai.json`

## Inicio rápido

```bash
git clone https://github.com/xil686344-cpu/BoduareLabs-Capelli-3.0.git
cd BoduareLabs-Capelli-3.0
cp config-esempio.json config.json
export CAPELLI_LLM_KEY="la-clave"     # o llavero, ver abajo
python3 capelli.py
```

1. **Abrir foto…** (rostro en primer plano va mejor)
2. Escribe el nombre de la **clienta** (modo salón), elige **corte** + **color**
3. **Probar el look** — un minuto aprox. — ANTES/DESPUÉS lado a lado
4. El resultado queda en `lavoro/` y en el historial

Clave en el llavero (una vez, sin env):

```bash
security add-generic-password -s capelli-chiave -a api-key -w LA-CLAVE
```

## Cortes & colores

| Cortes (12) | Colores (9) |
|---|---|
| bob, pixie, largo escalado, flequillo cortina, fade, afro, beach waves, shag años 70, undercut, moño, rapado, flequillo recto | el tuyo, negro azabache, castaño, rubio platino, cobre, rojo intenso, silver, rosa pastel, azul noche |

Proveedor custom: cualquier endpoint image-edit OpenAI-compatible (`provider: custom` + `base_url` en config).

## Privacidad (en el salón léelo)

La foto de la clienta se envía al proveedor elegido en config: explica dónde va y pide consentimiento antes de generar. Los archivos quedan en `lavoro/` en tu Mac: bórralos al final del día si hace falta. Documentos internos en italiano (ver `docs/MODELLI.md`).

## Monterey en Mac Pro 2013 (Trashcan): TIPS y SOLUCIONES

Pensado para este Mac: **Mac Pro 2013 (MacPro6,1, Trashcan) — Xeon de 6 núcleos, 64 GB de RAM, doble AMD FirePro D500 — con macOS Monterey (12.x)**, el último macOS oficial para esta máquina. Catalina sigue siendo compatible: abajo hay notas adicionales para Monterey.

- **Python correcto**: instala Python 3.11/3.12 Intel de 64 bits desde python.org (NO el Python del sistema, NO compilaciones ARM). Prueba: `python3 -c "import tkinter; print('ok')"`.
- **Inicio**: `python3 capelli.py` desde la Terminal. Si la ventana queda en blanco, relanza desde la Terminal para leer el error.
- **IA local en CPU**: las D500 no aceleran modelos — todo corre en la CPU de 6 núcleos. Con 64 GB mantén navegador + modelo abiertos: usa modelos 7B (`ollama pull qwen2.5-vl:7b`); la primera respuesta es lenta, es normal.
- **Permisos**: en el primer inicio permite Micrófono/Acceso total al disco en Ajustes del Sistema → Privacidad y Seguridad si se piden.
- **WORKAROUND para `.command`**: los archivos de GitHub pierden el permiso de ejecución → `chmod +x *.command` antes del doble clic.

## Licencia

**MIT © 2026 BoduareLabs** — texto completo en [`LICENSE`](LICENSE).










<p align="center">BoduareLabs ©</p>
