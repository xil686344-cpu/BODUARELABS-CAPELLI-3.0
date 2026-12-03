/* Capelli 3.0 AR — webcam + foto, tracking MediaPipe, maschera hair.js */
const $ = (id) => document.getElementById(id);
const video = $("cam"), tela = $("tela"), fotoInput = $("fotoInput");
const ctx = tela.getContext("2d");
let landmarker = null, modo = "live", fotoLM = null, fotoImg = null;
let stile = "long", colore = "rame", inCarico = false;

function stato(t) { $("stato").textContent = t; }

function chips() {
  const sc = $("stili"); sc.innerHTML = "";
  for (const s of STILI_AR) {
    const b = document.createElement("button");
    b.textContent = s.label;
    b.className = "chip" + (s.id === stile ? " on" : "");
    b.onclick = () => { stile = s.id; chips(); ridisegna(); };
    sc.appendChild(b);
  }
  const cc = $("colori"); cc.innerHTML = "";
  for (const [id, c] of Object.entries(COLORI_AR)) {
    const b = document.createElement("button");
    b.className = "sw" + (id === colore ? " on" : "");
    b.title = c.label;
    b.style.background = "linear-gradient(135deg," + c.light + "," + c.base + ")";
    b.onclick = () => { colore = id; chips(); ridisegna(); };
    cc.appendChild(b);
  }
}

async function avvia() {
  chips();
  stato("carico modello volto… (serve rete al primo avvio)");
  try {
    const vision = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs");
    const fileset = await vision.FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
    landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
        delegate: "GPU",
      },
      outputFaceBlendshapes: false,
      runningMode: "VIDEO",
      numFaces: 1,
    });
  } catch (e) {
    stato("errore caricamento modello: " + e.message);
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, facingMode: "user" },
    });
    video.srcObject = stream;
    await video.play();
  } catch (e) {
    stato("webcam non disponibile — usa la modalità foto. (" + e.message + ")");
    modoFoto();
    return;
  }
  stato("live — muoviti, la maschera ti segue");
  requestAnimationFrame(giro);
}

function adatta() {
  const w = video.videoWidth || 640, h = video.videoHeight || 480;
  if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
}

function giro() {
  requestAnimationFrame(giro);
  if (modo !== "live" || !video.videoWidth || inCarico) return;
  inCarico = true;
  try {
    adatta();
    ctx.drawImage(video, 0, 0, tela.width, tela.height);
    const res = landmarker.detectForVideo(video, performance.now());
    const lm = res.faceLandmarks && res.faceLandmarks[0];
    if (lm) drawHair(ctx, lm, tela.width, tela.height, stile, colore);
  } catch (e) { /* un frame perso non ferma il live */ }
  inCarico = false;
}

function ridisegna() {
  if (modo === "foto" && fotoImg && fotoLM) {
    ctx.drawImage(fotoImg, 0, 0, tela.width, tela.height);
    drawHair(ctx, fotoLM, tela.width, tela.height, stile, colore);
  }
}

async function modoFoto(file) {
  if (!landmarker) { stato("modello non ancora pronto"); return; }
  if (!file) { $("fotoInput").click(); return; }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    fotoImg = img;
    modo = "foto";
    const scala = Math.min(1, 1280 / img.naturalWidth);
    tela.width = Math.round(img.naturalWidth * scala);
    tela.height = Math.round(img.naturalHeight * scala);
    try {
      landmarker.setOptions({ runningMode: "IMAGE" });
      const res = landmarker.detect(img);
      fotoLM = res.faceLandmarks && res.faceLandmarks[0];
      if (!fotoLM) { stato("nessun volto trovato in questa foto"); return; }
      ridisegna();
      stato("foto — cambia taglio/colore e confronta");
    } catch (e) { stato("errore foto: " + e.message); }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

async function tornaLive() {
  if (!video.srcObject) { stato("webcam non disponibile"); return; }
  try {
    landmarker.setOptions({ runningMode: "VIDEO" });
  } catch (e) { /* già in VIDEO */ }
  modo = "live";
  fotoLM = null; fotoImg = null;
  stato("live — muoviti, la maschera ti segue");
}

function salva() {
  const cliente = ($("cliente").value || "cliente").replace(/[^\w\-àèéìòù]+/gi, "-");
  tela.toBlob((blob) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "capelli-" + stile + "-" + colore + "-" + cliente + ".png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }, "image/png");
}

$("btnFoto").onclick = () => modoFoto();
fotoInput.onchange = (e) => e.target.files[0] && modoFoto(e.target.files[0]);
$("btnLive").onclick = tornaLive;
$("btnSalva").onclick = salva;
avvia();
