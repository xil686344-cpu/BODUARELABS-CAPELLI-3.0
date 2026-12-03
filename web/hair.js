/* Capelli 3.0 AR — maschera poly capelli sopra video/foto reali.
 * Puro (niente DOM): drawHair(ctx, landmarks, W, H, styleId, colorId).
 * landmarks = array MediaPipe [{x,y}, ...] in coordinate normalizzate.
 * Testabile ovunque (anche in worker con OffscreenCanvas).
 */

const STILI_AR = [
  { id: "bob",      label: "Caschetto",        len: 0.05,  vol: 1.12, top: 0.18, fringe: "straight" },
  { id: "pixie",    label: "Pixie corto",      len: -0.28, vol: 1.00, top: 0.15, fringe: "none" },
  { id: "long",     label: "Lungo scalato",    len: 1.00,  vol: 1.10, top: 0.20, fringe: "curtain" },
  { id: "curtain",  label: "Frangia a tendina", len: 0.55, vol: 1.12, top: 0.18, fringe: "curtain" },
  { id: "fade",     label: "Fade uomo",        len: -0.30, vol: 0.95, top: 0.16, fringe: "none" },
  { id: "riccio",   label: "Riccio afro",      len: 0.30,  vol: 1.00, top: 0.45, fringe: "round", afro: true },
  { id: "waves",    label: "Mossi beach waves", len: 0.80, vol: 1.25, top: 0.20, fringe: "side", wiggle: 3 },
  { id: "shag",     label: "Shag anni '70",    len: 0.60,  vol: 1.30, top: 0.22, fringe: "feather", wiggle: 2 },
  { id: "undercut", label: "Undercut",         len: 0.40,  vol: 1.05, top: 0.20, fringe: "side" },
  { id: "chignon",  label: "Chignon elegante", len: -0.10, vol: 1.00, top: 0.18, fringe: "none", bun: true },
  { id: "buzz",     label: "Rasato (buzz)",    len: -0.45, vol: 0.98, top: 0.14, fringe: "none" },
  { id: "frangetta", label: "Frangetta piena", len: 0.10,  vol: 1.10, top: 0.18, fringe: "straight" },
];

const COLORI_AR = {
  naturale: { label: "Naturale",       base: "#4a3226", dark: "#2b1d14", light: "#7a5a40" },
  nero:     { label: "Nero corvino",   base: "#1c1c22", dark: "#000000", light: "#3d3d48" },
  castano:   { label: "Castano caldo",  base: "#6b4423", dark: "#422712", light: "#96703f" },
  biondo:    { label: "Biondo platino", base: "#e8d8a8", dark: "#b09a62", light: "#fff4d6" },
  rame:      { label: "Rame",           base: "#b45a28", dark: "#7a3a16", light: "#dd8a4e" },
  rosso:     { label: "Rosso intenso",  base: "#c02020", dark: "#7e1010", light: "#ee5a5a" },
  silver:    { label: "Grigio silver",  base: "#c0c0c8", dark: "#82828c", light: "#f0f0f6" },
  rosa:      { label: "Rosa pastello",  base: "#f0a8c0", dark: "#c06e88", light: "#ffd4e2" },
  blu:       { label: "Blu notte",      base: "#1a2a5a", dark: "#0c1430", light: "#3a52a0" },
};

function _pt(lm, i, W, H) {
  const p = lm[i];
  if (p && isFinite(p.x) && isFinite(p.y)) return { x: p.x * W, y: p.y * H };
  return null;
}

function faceMetrics(lm, W, H) {
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9, n = 0;
  for (const p of lm) {
    if (!p || !isFinite(p.x) || !isFinite(p.y)) continue;
    const x = p.x * W, y = p.y * H;
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y; n++;
  }
  if (!n) return null;
  const bw = Math.max(1, maxX - minX), bh = Math.max(1, maxY - minY);
  const cx = (minX + maxX) / 2;
  const left = _pt(lm, 127, W, H) || { x: minX, y: minY + bh * 0.45 };
  const right = _pt(lm, 356, W, H) || { x: maxX, y: minY + bh * 0.45 };
  const forehead = _pt(lm, 10, W, H) || { x: cx, y: minY + bh * 0.06 };
  const chin = _pt(lm, 152, W, H) || { x: cx, y: maxY };
  let fw = Math.hypot(right.x - left.x, right.y - left.y);
  let fh = Math.hypot(chin.x - forehead.x, chin.y - forehead.y);
  if (!isFinite(fw) || fw < 4) fw = bw;
  if (!isFinite(fh) || fh < 4) fh = bh;
  return { cx, cy: (minY + maxY) / 2, left, right, forehead, chin,
           fw, fh, minX, minY, maxX, maxY };
}

function _faceOpening(ctx, m, st) {
  // foro ovale per il volto (riempimento evenodd): i capelli incorniciano,
  // la frangia disegnata dopo copre la fronte.
  // Il foro resta DENTRO la sagoma: se sporge, la parte sporgente
  // verrebbe riempita (evenodd) -> "barba" sotto il mento.
  const botY = m.chin.y + m.fh * Math.max(-0.45, st.len);
  const top = st.fringe === "none"
    ? m.forehead.y - m.fh * 0.06
    : m.forehead.y + m.fh * 0.10;
  const bot = Math.min(m.chin.y + m.fh * Math.max(-0.1, Math.min(0.5, st.len)) * 0.5,
                       botY + m.fh * 0.02);
  // buco proporzionato alla chioma: stretto sui tagli corti (buzz/fade),
  // largo a incorniciare sugli altri
  const halfW = m.fw * 0.5 * st.vol;
  const rx = halfW * (st.len <= -0.3 ? 0.62 : 0.72);
  ctx.ellipse(m.cx, (top + bot) / 2, Math.max(4, rx),
              Math.max(4, (bot - top) / 2), 0, 0, 7);
}

function _hairPath(ctx, m, st) {
  const halfW = (m.fw * 0.5) * st.vol;
  const topY = m.forehead.y - m.fh * st.top;
  const botY = m.chin.y + m.fh * Math.max(-0.45, st.len);
  const templeY = (m.left.y + m.right.y) / 2;
  const xL = m.cx - halfW, xR = m.cx + halfW;
  const wig = st.wiggle || 0;
  ctx.beginPath();
  ctx.moveTo(xL, templeY);
  if (wig > 0) {
    const seg = (botY - templeY) / (wig * 2);
    let x = xL, y = templeY, dir = 1;
    for (let i = 0; i < wig * 2; i++) {
      const ny = y + seg;
      ctx.quadraticCurveTo(x + dir * m.fw * 0.03, (y + ny) / 2, x, ny);
      dir = -dir; y = ny;
    }
  } else {
    ctx.lineTo(xL * 0.995, botY);
  }
  ctx.quadraticCurveTo(m.cx, botY + m.fh * (st.len < 0 ? -0.25 : 0.10), xR, botY);
  if (wig > 0) {
    const seg = (botY - templeY) / (wig * 2);
    let x = xR, y = botY, dir = -1;
    for (let i = 0; i < wig * 2; i++) {
      const ny = y - seg;
      ctx.quadraticCurveTo(x + dir * m.fw * 0.03, (y + ny) / 2, x, ny);
      dir = -dir; y = ny;
    }
  } else {
    ctx.lineTo(xR, templeY);
  }
  if (st.fringe === "curtain") {
    // riga centrale: la chioma si apre in un V sulla fronte
    ctx.moveTo(xL, templeY);
    ctx.quadraticCurveTo(m.cx - m.fw * 0.18, topY, m.cx - m.fw * 0.06, m.forehead.y - m.fh * 0.03);
    ctx.lineTo(m.cx + m.fw * 0.06, m.forehead.y - m.fh * 0.03);
    ctx.quadraticCurveTo(m.cx + m.fw * 0.18, topY, xR, templeY);
  } else {
    ctx.quadraticCurveTo(m.cx, topY - m.fh * 0.06, xL, templeY);
  }
  ctx.closePath();
  _faceOpening(ctx, m, st);
}

function _fringe(ctx, m, st, col) {
  const halfW = (m.fw * 0.5) * st.vol;
  const fy = m.forehead.y;
  ctx.fillStyle = col.base;
  ctx.beginPath();
  if (st.fringe === "straight") {
    const y0 = fy - m.fh * 0.10, y1 = fy + m.fh * 0.14;
    ctx.moveTo(m.cx - halfW * 0.9, y0);
    ctx.quadraticCurveTo(m.cx, y0 - m.fh * 0.04, m.cx + halfW * 0.9, y0);
    ctx.lineTo(m.cx + halfW * 0.86, y1);
    ctx.quadraticCurveTo(m.cx, y1 + m.fh * 0.05, m.cx - halfW * 0.86, y1);
    ctx.closePath(); ctx.fill();
  } else if (st.fringe === "curtain") {
    // ciocche che si aprono al centro e scendono ai lati della fronte
    const yP = fy - m.fh * 0.02, yB = fy + m.fh * 0.20;
    ctx.moveTo(m.cx - halfW * 0.55, yP);
    ctx.quadraticCurveTo(m.cx - halfW * 0.95, yP, m.cx - halfW * 0.95, fy + m.fh * 0.06);
    ctx.lineTo(m.cx - halfW * 0.72, yB);
    ctx.quadraticCurveTo(m.cx - halfW * 0.35, fy + m.fh * 0.12, m.cx - m.fw * 0.04, fy + m.fh * 0.08);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(m.cx + halfW * 0.55, yP);
    ctx.quadraticCurveTo(m.cx + halfW * 0.95, yP, m.cx + halfW * 0.95, fy + m.fh * 0.06);
    ctx.lineTo(m.cx + halfW * 0.72, yB);
    ctx.quadraticCurveTo(m.cx + halfW * 0.35, fy + m.fh * 0.12, m.cx + m.fw * 0.04, fy + m.fh * 0.08);
    ctx.closePath(); ctx.fill();
  } else if (st.fringe === "side") {
    // diagonale; sottile sui tagli corti (niente effetto cerchietto)
    const slim = st.len < 0;
    const yT0 = fy - m.fh * (slim ? 0.03 : 0.06);
    const yT1 = fy - m.fh * (slim ? 0.06 : 0.12);
    const yB0 = fy + m.fh * (slim ? 0.08 : 0.12);
    const yB1 = fy + m.fh * (slim ? 0.10 : 0.16);
    ctx.moveTo(m.cx - halfW * 0.9, yT0);
    ctx.lineTo(m.cx + halfW * 0.9, yT1);
    ctx.lineTo(m.cx + halfW * 0.7, yB0);
    ctx.lineTo(m.cx - halfW * 0.9, yB1);
    ctx.closePath(); ctx.fill();
  } else if (st.fringe === "feather") {
    const y0 = fy - m.fh * 0.08, y1 = fy + m.fh * 0.16;
    ctx.moveTo(m.cx - halfW * 0.9, y0);
    const teeth = 7;
    for (let i = 0; i <= teeth; i++) {
      const x = m.cx - halfW * 0.9 + (halfW * 1.8 * i) / teeth;
      ctx.lineTo(x, i % 2 ? y1 - m.fh * 0.05 : y1);
    }
    ctx.lineTo(m.cx + halfW * 0.9, y0);
    ctx.quadraticCurveTo(m.cx, y0 - m.fh * 0.05, m.cx - halfW * 0.9, y0);
    ctx.closePath(); ctx.fill();
  } else if (st.fringe === "round") {
    ctx.arc(m.cx, fy - m.fh * 0.02, halfW * 0.95, Math.PI, 0);
    ctx.closePath(); ctx.fill();
  } else { // none: sottile banda all'attaccatura
    ctx.strokeStyle = col.base;
    ctx.lineWidth = Math.max(2, m.fh * 0.05);
    ctx.beginPath();
    ctx.moveTo(m.cx - halfW * 0.9, fy - m.fh * 0.02);
    ctx.quadraticCurveTo(m.cx, fy - m.fh * 0.09, m.cx + halfW * 0.9, fy - m.fh * 0.02);
    ctx.stroke();
  }
}

function drawHair(ctx, lm, W, H, styleId, colorId) {
  const st = STILI_AR.find((s) => s.id === styleId) || STILI_AR[0];
  const col = COLORI_AR[colorId] || COLORI_AR.naturale;
  const m = faceMetrics(lm, W, H);
  if (!m) return false;
  ctx.save();
  if (st.afro) {
    const R = m.fw * 0.88;
    ctx.beginPath();
    ctx.arc(m.cx, m.cy, R, 0, 7);
    ctx.ellipse(m.cx, m.cy + m.fh * 0.04, m.fw * 0.50, m.fh * 0.56, 0, 0, 7);
    ctx.fillStyle = col.base;
    ctx.fill("evenodd");
    ctx.save();
    ctx.beginPath();
    ctx.arc(m.cx, m.cy, R, 0, 7);
    ctx.ellipse(m.cx, m.cy + m.fh * 0.04, m.fw * 0.50, m.fh * 0.56, 0, 0, 7);
    ctx.clip("evenodd");
    // ricci deterministici (niente random: stabile frame per frame)
    const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    ctx.strokeStyle = col.dark; ctx.globalAlpha = 0.6; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(m.cx, m.cy, R, 0, 7); ctx.stroke();
    for (let i = 0; i < 150; i++) {
      const a = rnd(i) * Math.PI * 2;
      const rr2 = m.fw * (0.55 + rnd(i + 1000) * 0.31);
      const t = rnd(i + 2000);
      ctx.fillStyle = t < 0.62 ? col.dark : (t < 0.90 ? col.base : col.light);
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(m.cx + Math.cos(a) * rr2, m.cy + Math.sin(a) * rr2,
              4 + rnd(i + 3000) * 7, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  } else {
    _hairPath(ctx, m, st);
    ctx.fillStyle = col.base;
    ctx.fill("evenodd");
    if (st.bun) {
      ctx.beginPath();
      ctx.arc(m.cx, m.forehead.y - m.fh * (st.top + 0.10), m.fw * 0.20, 0, 7);
      ctx.fill();
    }
    ctx.save();
    _hairPath(ctx, m, st);
    ctx.clip("evenodd");
    const halfW = (m.fw * 0.5) * st.vol;
    const topY = m.forehead.y - m.fh * st.top;
    const botY = m.chin.y + m.fh * Math.max(-0.45, st.len);
    ctx.strokeStyle = col.dark; ctx.globalAlpha = 0.22; ctx.lineWidth = 2;
    for (let i = 0; i <= 22; i++) {
      const x = m.cx - halfW * 0.85 + (halfW * 1.7 * i) / 22;
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.quadraticCurveTo(x + (i % 2 ? 6 : -6), (topY + botY) / 2, x, botY);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.30; ctx.strokeStyle = col.light; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const x = m.cx - halfW * 0.5 + (halfW * i) / 4;
      ctx.beginPath();
      ctx.moveTo(x, topY + m.fh * 0.05);
      ctx.quadraticCurveTo(x + 8, (topY + botY) / 2, x, botY - m.fh * 0.05);
      ctx.stroke();
    }
    ctx.restore();
    _fringe(ctx, m, st, col);
  }
  ctx.restore();
  return true;
}
