
// ================================================================ v2: rigged characters, dynamic cameras
const INK = '#15161a';
const S_ = Math.sin;

// ---------- keyframe interpolation (cubic Hermite, continuous velocity => constant motion)
function kf(t, k) {
  const n = k.length; if (t <= k[0][0]) return k[0][1]; if (t >= k[n - 1][0]) return k[n - 1][1];
  let i = 0; while (t > k[i + 1][0]) i++;
  const m = j => j === 0 ? (k[1][1] - k[0][1]) / (k[1][0] - k[0][0]) : j === n - 1 ? (k[n - 1][1] - k[n - 2][1]) / (k[n - 1][0] - k[n - 2][0]) : (k[j + 1][1] - k[j - 1][1]) / (k[j + 1][0] - k[j - 1][0]);
  const [t0, v0] = k[i], [t1, v1] = k[i + 1], h = t1 - t0, f = (t - t0) / h, f2 = f * f, f3 = f2 * f;
  return (2 * f3 - 3 * f2 + 1) * v0 + (f3 - 2 * f2 + f) * m(i) * h + (-2 * f3 + 3 * f2) * v1 + (f3 - f2) * m(i + 1) * h;
}
function setFov(cam, f) { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } }

// ---------- character drawing
function drawFace(g, e) {
  g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round';
  const L = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  const dot = (x, y, rx = 13, ry = 17) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); if (ry >= 12) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - rx * 0.35, y - ry * 0.4, Math.max(3, rx * 0.32), 0, 7); g.fill(); g.fillStyle = INK; } };
  const big = (x, y) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, 26, 30, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = INK; dot(x + 3, y + 4, 10, 12); g.lineWidth = 9; };
  switch (e) {
    case 'neutral': dot(205, 195); dot(307, 195); L(236, 272, 276, 272); break;
    case 'blink': L(190, 198, 220, 198); L(292, 198, 322, 198); L(236, 272, 276, 272); break;
    case 'smug': dot(205, 202, 13, 11); dot(307, 202, 13, 11); L(184, 190, 226, 192); L(286, 192, 328, 190);
      g.beginPath(); g.moveTo(228, 274); g.quadraticCurveTo(262, 286, 292, 260); g.stroke(); break;
    case 'grin': case 'laugh':
      g.beginPath(); g.arc(205, 208, 18, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(307, 208, 18, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      g.beginPath(); g.moveTo(208, 250); g.lineTo(304, 250); g.quadraticCurveTo(302, e === 'laugh' ? 335 : 318, 256, e === 'laugh' ? 338 : 320); g.quadraticCurveTo(210, e === 'laugh' ? 335 : 318, 208, 250); g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.fillRect(220, 254, 72, 14); g.fillStyle = '#e8606a'; g.beginPath(); g.ellipse(256, e === 'laugh' ? 318 : 304, 24, 10, 0, 0, Math.PI * 2); g.fill(); break;
    case 'raised': dot(205, 198); dot(307, 196); L(184, 165, 226, 168);
      g.beginPath(); g.moveTo(286, 152); g.quadraticCurveTo(307, 132, 332, 147); g.stroke(); L(242, 278, 274, 270); break;
    case 'confident': dot(207, 198); dot(305, 198); L(182, 160, 228, 174); L(284, 174, 330, 160);
      g.beginPath(); g.moveTo(226, 268); g.quadraticCurveTo(262, 290, 296, 262); g.stroke(); break;
    case 'smile': dot(205, 195); dot(307, 195); g.beginPath(); g.moveTo(222, 262); g.quadraticCurveTo(256, 296, 290, 262); g.stroke(); break;
    case 'wow': big(205, 195); big(307, 195); g.beginPath(); g.ellipse(256, 285, 20, 26, 0, 0, 7); g.fill(); break;
    case 'nervous': big(205, 192); big(307, 192); g.lineWidth = 7; g.beginPath(); g.moveTo(222, 280); for (let i = 1; i <= 6; i++) g.lineTo(222 + i * 12, 280 + (i % 2 ? -8 : 8)); g.stroke();
      g.fillStyle = '#7fd3ff'; g.beginPath(); g.moveTo(362, 100); g.quadraticCurveTo(384, 140, 362, 150); g.quadraticCurveTo(340, 140, 362, 100); g.fill(); g.lineWidth = 4; g.stroke(); break;
    case 'sideeye': for (const x of [205, 307]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 198, 24, 18, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + 13, 200, 9, 0, 7); g.fill(); }
      g.lineWidth = 9; L(184, 172, 226, 176); L(286, 176, 328, 172); L(238, 276, 280, 272); break;
    case 'angry': dot(207, 204, 12, 13); dot(305, 204, 12, 13); g.lineWidth = 12; L(178, 160, 232, 186); L(280, 186, 334, 160); g.lineWidth = 9;
      g.beginPath(); g.moveTo(226, 290); g.quadraticCurveTo(256, 262, 288, 290); g.stroke(); break;
    case 'scream': big(205, 186); big(307, 186); g.beginPath(); g.ellipse(256, 290, 34, 46, 0, 0, 7); g.fill(); g.fillStyle = '#e8606a'; g.beginPath(); g.ellipse(256, 318, 20, 12, 0, 0, 7); g.fill(); break;
    case 'innocent': case 'lookup': for (const x of [205, 307]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 196, 22, 24, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + 2, 182, 10, 0, 7); g.fill(); }
      g.lineWidth = 9; if (e === 'innocent') { g.beginPath(); g.moveTo(236, 270); g.quadraticCurveTo(256, 284, 276, 270); g.stroke(); } else { L(240, 276, 272, 276); } break;
    case 'disgust': g.lineWidth = 9; L(186, 186, 222, 200); L(186, 214, 222, 200); L(326, 186, 290, 200); L(326, 214, 290, 200);
      g.beginPath(); g.moveTo(220, 284); for (let i = 1; i <= 8; i++) g.lineTo(220 + i * 9, 284 + (i % 2 ? -7 : 7)); g.stroke(); break;
    case 'focus': dot(207, 200, 12, 14); dot(305, 200, 12, 14); L(184, 172, 228, 178); L(284, 178, 328, 172); L(240, 276, 272, 276); break;
  }
}
function drawHead(g, o, expr) {
  if (expr === 'innocent') o = { ...o, halo: true };
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK;
  if (o.bun) { g.fillStyle = o.hair; g.lineWidth = 8; g.beginPath(); g.arc(256, 42, 46, 0, 7); g.fill(); g.stroke(); }
  g.save(); g.beginPath(); g.arc(256, 190, 150, 0, Math.PI * 2); g.clip();
  g.fillStyle = '#d9dee8'; g.fillRect(0, 0, 512, 384);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(240, 176, 146, 0, 7); g.fill();
  const hg = g.createRadialGradient(205, 110, 5, 205, 110, 70); hg.addColorStop(0, 'rgba(255,255,255,0.9)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hg; g.fillRect(0, 0, 512, 384);
  if (!o.noBlush) { g.fillStyle = 'rgba(255,120,140,0.28)'; g.beginPath(); g.ellipse(172, 250, 30, 17, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(340, 250, 30, 17, 0, 0, 7); g.fill(); }
  g.restore();
  g.lineWidth = 10; g.strokeStyle = INK; g.beginPath(); g.arc(256, 190, 150, 0, Math.PI * 2); g.stroke();
  if (o.hair) { g.fillStyle = o.hair; g.lineWidth = 8; g.beginPath(); g.moveTo(132, 120); g.quadraticCurveTo(170, 20, 270, 36); g.quadraticCurveTo(360, 40, 384, 128); g.quadraticCurveTo(330, 80, 270, 96); g.quadraticCurveTo(200, 70, 132, 120); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 7; g.beginPath(); g.moveTo(180, 70); g.quadraticCurveTo(230, 45, 290, 52); g.stroke(); g.strokeStyle = INK; }
  if (o.hat) { g.fillStyle = o.hat; g.lineWidth = 8; g.beginPath(); g.ellipse(256, 98, 190, 30, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(150, 98); g.quadraticCurveTo(150, -10, 256, 0); g.quadraticCurveTo(362, -10, 362, 98); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2a1a10'; g.fillRect(152, 70, 208, 22); }
  if (o.beanie) { g.fillStyle = o.beanie; g.lineWidth = 8; g.beginPath(); g.moveTo(112, 128); g.quadraticCurveTo(140, -6, 256, -4); g.quadraticCurveTo(372, -6, 400, 128); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = shade(o.beanie, -0.25); g.beginPath(); g.roundRect(100, 100, 312, 52, 22); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 6; for (let x = 130; x < 400; x += 26) { g.beginPath(); g.moveTo(x, 108); g.lineTo(x, 144); g.stroke(); } g.strokeStyle = INK;
    g.fillStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.arc(256, -6, 30, 0, 7); g.fill(); g.stroke(); }
  if (o.halo) { g.strokeStyle = '#ffd23a'; g.lineWidth = 10; g.beginPath(); g.ellipse(256, 22, 90, 18, 0, 0, 7); g.stroke(); g.strokeStyle = INK; }
  if (o.cap) { g.fillStyle = o.cap; g.lineWidth = 8; g.beginPath(); g.moveTo(120, 125); g.quadraticCurveTo(256, -10, 392, 125); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(256, 125, 150, 18, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = '#f2c94c'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('★', 256, 100); }
  drawFace(g, expr);
  if (o.glasses) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(205, 197, 34, 0, 7); g.stroke(); g.beginPath(); g.arc(307, 197, 34, 0, 7); g.stroke(); g.beginPath(); g.moveTo(239, 195); g.lineTo(273, 195); g.stroke(); }
  if (o.headset) { g.strokeStyle = '#2b2d33'; g.lineWidth = 13; g.beginPath(); g.arc(256, 190, 162, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    g.fillStyle = '#2b2d33'; g.beginPath(); g.roundRect(84, 150, 36, 80, 14); g.fill(); g.beginPath(); g.roundRect(392, 150, 36, 80, 14); g.fill();
    g.lineWidth = 6; g.beginPath(); g.moveTo(104, 225); g.quadraticCurveTo(130, 300, 205, 290); g.stroke(); g.fillStyle = '#2b2d33'; g.beginPath(); g.arc(208, 290, 9, 0, 7); g.fill(); }
}
function limb(g, x, y, a1, a2, side, l1, l2) {
  const ex = x + side * Math.sin(a1) * l1, ey = y + Math.cos(a1) * l1, hx = ex + side * Math.sin(a2) * l2, hy = ey + Math.cos(a2) * l2;
  g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke(); return [hx, hy];
}
function shade(hex, a) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = n >> 8 & 255, b = n & 255;
  const f = c => Math.round(a < 0 ? c * (1 + a) : c + (255 - c) * a); return `rgb(${f(r)},${f(gg)},${f(b)})`; }
function drawBody(g, o, st) {
  g.clearRect(0, 0, 512, 768); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 10;
  const fl = limb(g, 212, 600, st.l1, st.l2, -1, 70, 66), fr = limb(g, 300, 600, st.r1, st.r2, 1, 70, 66);
  const shoe = (x, y, sx) => { g.fillStyle = o.shoe || '#2b2d33'; g.lineWidth = 6; g.beginPath(); g.ellipse(x + sx * 14, y + 2, 25, 13, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(x + sx * 10, y - 3, 10, 4, 0, 0, 7); g.fill(); g.lineWidth = 10; };
  shoe(fl[0], fl[1], -1); shoe(fr[0], fr[1], 1);
  // body
  const base = o.coat ? (o.coatColor || '#f6f6f4') : o.suit; g.fillStyle = base; g.lineWidth = 10;
  g.save(); g.beginPath(); g.roundRect(150, 318, 212, 292, [96, 96, 72, 72]); g.clip();
  g.fillStyle = shade(base, -0.2); g.fillRect(140, 300, 240, 320);
  g.fillStyle = base; g.beginPath(); g.ellipse(232, 440, 150, 205, 0, 0, 7); g.fill();
  g.strokeStyle = shade(base, 0.35); g.lineWidth = 9; g.beginPath(); g.arc(250, 470, 120, Math.PI * 1.08, Math.PI * 1.32); g.stroke();
  if (!o.coat && !o.shirt) { g.fillStyle = shade(base, -0.35); g.fillRect(140, 520, 240, 22); g.fillStyle = '#c9ccd1'; g.fillRect(240, 518, 32, 26); }
  else { g.fillStyle = shade(base, -0.28); g.fillRect(140, 560, 240, 60); }
  g.restore(); g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.roundRect(150, 318, 212, 292, [96, 96, 72, 72]); g.stroke();
  const L = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  if (o.coat) {
    g.fillStyle = o.suit; g.beginPath(); g.moveTo(222, 322); g.lineTo(256, 400); g.lineTo(290, 322); g.closePath(); g.fill();
    g.fillStyle = '#23305e'; g.beginPath(); g.moveTo(250, 330); g.lineTo(262, 330); g.lineTo(266, 395); g.lineTo(256, 410); g.lineTo(246, 395); g.closePath(); g.fill();
    g.lineWidth = 6; L(222, 322, 256, 430); L(290, 322, 256, 430);
    g.fillStyle = INK; for (const y of [460, 505, 550]) { g.beginPath(); g.arc(256, y, 7, 0, 7); g.fill(); }
    g.fillStyle = '#c0392b'; g.fillRect(300, 400, 26, 16); g.fillStyle = '#fff'; g.fillRect(300, 405, 26, 3);
  } else if (o.shirt) {
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(220, 322); g.lineTo(256, 372); g.lineTo(292, 322); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke();
    g.fillStyle = o.tie || '#8b1e2b'; g.beginPath(); g.moveTo(250, 360); g.lineTo(262, 360); g.lineTo(268, 440); g.lineTo(256, 456); g.lineTo(244, 440); g.closePath(); g.fill();
    g.fillStyle = '#fff'; g.fillRect(286, 410, 62, 26); g.strokeRect(286, 410, 62, 26); g.fillStyle = INK; g.font = 'bold 17px sans-serif'; g.textAlign = 'center'; g.fillText(o.tag || '', 317, 429);
  } else if (o.hoodie) {
    g.fillStyle = shade(base, -0.25); g.beginPath(); g.moveTo(196, 322); g.quadraticCurveTo(256, 392, 316, 322); g.quadraticCurveTo(256, 352, 196, 322); g.fill(); g.lineWidth = 6; g.stroke();
    g.lineWidth = 5; g.strokeStyle = '#f4f4f4'; L(238, 352, 234, 420); L(274, 352, 278, 420); g.strokeStyle = INK;
    g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(234, 424, 6, 0, 7); g.fill(); g.beginPath(); g.arc(278, 424, 6, 0, 7); g.fill();
    g.fillStyle = shade(base, -0.18); g.lineWidth = 6; g.beginPath(); g.roundRect(186, 478, 140, 62, 18); g.fill(); g.stroke(); L(256, 478, 256, 540);
    g.fillStyle = '#ffd23a'; g.font = '700 46px Fredoka'; g.textAlign = 'center'; g.fillText('?', 256, 455);
  } else {
    g.lineWidth = 6; L(222, 326, 256, 372); L(290, 326, 256, 372); L(256, 372, 256, 600);
    g.fillStyle = '#fff'; g.fillRect(272, 405, 70, 30); g.strokeRect(272, 405, 70, 30);
    g.fillStyle = INK; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText(o.tag || '', 307, 428);
    g.fillStyle = '#1d2c6b'; g.beginPath(); g.arc(200, 420, 20, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#f2c94c'; g.stroke(); g.strokeStyle = INK;
    g.fillStyle = '#f2c94c'; g.font = 'bold 22px sans-serif'; g.fillText('★', 200, 428);
  }
  g.strokeStyle = INK; g.lineWidth = 10;
  if (o.scarf) { g.fillStyle = o.scarf; g.lineWidth = 6; g.beginPath(); g.roundRect(176, 304, 160, 40, 18); g.fill(); g.stroke(); g.beginPath(); g.roundRect(286, 330, 38, 110, 12); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 5; for (const x of [200, 230, 260, 290, 316]) L(x, 310, x, 338); g.strokeStyle = INK; g.lineWidth = 10; }
  if (st.prop === 'clip') { g.save(); g.translate(256, 505); g.rotate(-0.08); g.fillStyle = '#9a6b3c'; g.fillRect(-62, -78, 124, 156); g.strokeRect(-62, -78, 124, 156); g.fillStyle = '#fff'; g.fillRect(-50, -62, 100, 128);
    g.lineWidth = 3; for (let i = 0; i < 6; i++) L(-40, -45 + i * 19, 40 - (i % 3) * 14, -45 + i * 19); g.fillStyle = '#bbb'; g.fillRect(-20, -86, 40, 16); g.restore(); g.lineWidth = 10; }
  if (st.prop === 'sign') { g.lineWidth = 4; L(200, 330, 186, 455); L(312, 330, 326, 455); g.fillStyle = '#f4f1e8'; g.lineWidth = 7; g.beginPath(); g.roundRect(166, 450, 180, 92, 8); g.fill(); g.stroke();
    g.fillStyle = INK; g.font = '700 40px Fredoka'; g.textAlign = 'center'; g.fillText(o.signText || '', 256, 494); g.font = 'bold 18px monospace'; g.fillText(o.signNo || 'NO. 1969', 256, 526); g.lineWidth = 10; }
  const hl = limb(g, 156, 404, st.la1, st.la2, -1, 92, 86), hr = limb(g, 356, 404, st.ra1, st.ra2, 1, 92, 86);
  for (const hp of [hl, hr]) { g.fillStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.arc(hp[0], hp[1], 13, 0, 7); g.fill(); g.stroke(); } g.lineWidth = 10;
  if (st.prop === 'pouch') { g.save(); g.translate(hr[0], hr[1] - 10); g.rotate(-0.3); g.fillStyle = '#d8d2c0'; g.lineWidth = 6; g.beginPath(); g.roundRect(-22, -34, 44, 60, 6); g.fill(); g.stroke(); g.fillStyle = '#c0392b'; g.fillRect(-22, -12, 44, 16); g.restore(); }
  if (st.prop === 'napkin') { g.save(); g.translate(hr[0] + 18, hr[1] - 20); g.rotate(0.25 + 0.15 * Math.sin(st.wv || 0)); g.fillStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(-34, -30); g.quadraticCurveTo(0, -42 + 8 * Math.sin(st.wv || 0), 34, -30); g.lineTo(30, 32); g.quadraticCurveTo(0, 24, -30, 34); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  if (st.prop === 'mug') { g.save(); g.translate(hr[0], hr[1]); g.fillStyle = o.mug || '#c0392b'; g.lineWidth = 7; g.beginPath(); g.roundRect(-20, -26, 40, 48, 6); g.fill(); g.stroke();
    g.beginPath(); g.arc(22, -2, 12, -1.4, 1.4); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-12, -12, 24, 6); g.restore(); }
}
function poseState(kind, t, ph) {
  const w = t + ph;
  const st = { la1: 0.3 + 0.07 * S_(w * 2.1), la2: 0.12 + 0.1 * S_(w * 2.1 + 0.6), ra1: 0.3 + 0.07 * S_(w * 2.3 + 1), ra2: 0.12 + 0.1 * S_(w * 2.3 + 1.6),
    l1: 0.06, l2: 0.02, r1: 0.06, r2: 0.02, bob: 0.015 * S_(w * 3.2), lean: 0.03 * S_(w * 1.3), sq: 0.018 * S_(w * 3.2 + 1), headTilt: 0.07 * S_(w * 1.7 + 0.5), nod: 0 };
  switch (kind) {
    case 'talk': st.ra1 = 0.5 + 0.35 * (0.5 + 0.5 * S_(w * 4)); st.ra2 = 0.9 + 0.8 * (0.5 + 0.5 * S_(w * 4 + 0.8)); st.la1 = 0.45 + 0.12 * S_(w * 2.6); st.nod = 0.02 * S_(w * 7); break;
    case 'float': st.la1 = 1.9 + 0.45 * S_(w * 1.7); st.la2 = 2.5 + 0.45 * S_(w * 1.9 + 1); st.ra1 = 1.7 + 0.45 * S_(w * 1.5 + 2); st.ra2 = 2.3 + 0.45 * S_(w * 2.1);
      st.l1 = 0.5 + 0.3 * S_(w * 1.4); st.l2 = -0.3 + 0.35 * S_(w * 1.8); st.r1 = 0.6 + 0.3 * S_(w * 1.6 + 1); st.r2 = -0.2 + 0.35 * S_(w * 1.3 + 2); st.bob = 0; st.headTilt = 0.15 * S_(w * 1.2); break;
    case 'floatwave': st.la1 = 1.8 + 0.3 * S_(w * 1.7); st.la2 = 2.4 + 0.3 * S_(w * 1.9); st.ra1 = 2.4; st.ra2 = 2.9 + 0.5 * S_(w * 9);
      st.l1 = 0.5 + 0.3 * S_(w * 1.4); st.l2 = -0.3 + 0.35 * S_(w * 1.8); st.r1 = 0.6 + 0.3 * S_(w * 1.6 + 1); st.r2 = -0.2 + 0.35 * S_(w * 1.3 + 2); st.bob = 0; break;
    case 'floatclip': st.la1 = 0.35; st.la2 = -1.25 + 0.05 * S_(w * 3); st.ra1 = 0.35; st.ra2 = -1.3 + 0.12 * S_(w * 6); st.prop = 'clip';
      st.l1 = 0.5 + 0.3 * S_(w * 1.4); st.l2 = -0.3 + 0.35 * S_(w * 1.8); st.r1 = 0.6 + 0.3 * S_(w * 1.6 + 1); st.r2 = -0.2 + 0.35 * S_(w * 1.3 + 2); st.bob = 0; break;
    case 'cheer': st.la1 = 2.5 + 0.22 * S_(w * 10); st.la2 = 2.9 + 0.35 * S_(w * 10 + 1); st.ra1 = 2.5 + 0.22 * S_(w * 10 + 2); st.ra2 = 2.9 + 0.35 * S_(w * 10 + 3);
      st.bob = 0.07 * Math.abs(S_(w * 6.5)); st.sq = 0.05 * S_(w * 13); st.headTilt = 0.12 * S_(w * 6.5); break;
    case 'point': st.ra1 = 2.45 + 0.06 * S_(w * 8); st.ra2 = 2.75 + 0.08 * S_(w * 8); st.la1 = 0.75; st.la2 = -0.9; st.lean = -0.05 + 0.02 * S_(w * 2); break;
    case 'hips': st.la1 = 0.75; st.la2 = -0.9; st.ra1 = 0.75; st.ra2 = -0.9; st.nod = 0.015 * S_(w * 5); break;
    case 'shrug': { const k = 0.5 + 0.5 * S_(w * 5); st.la1 = 0.9 + 0.3 * k; st.la2 = 2.0 + 0.3 * k; st.ra1 = 0.9 + 0.3 * k; st.ra2 = 2.0 + 0.3 * k; st.bob = 0.02 * k; break; }
    case 'mug': { const c = (w % 2.6) / 2.6; const sip = c > 0.55 ? S_((c - 0.55) / 0.45 * Math.PI) : 0; st.ra1 = 0.35 + 0.35 * sip; st.ra2 = -1.5 - 1.1 * sip; st.prop = 'mug'; st.headTilt -= 0.12 * sip; break; }
    case 'clip': st.la1 = 0.25; st.la2 = -1.25 + 0.05 * S_(w * 3); st.ra1 = 0.25; st.ra2 = -1.3 + 0.18 * S_(w * 8); st.prop = 'clip'; st.nod = 0.02 * S_(w * 4); break;
    case 'type': st.la1 = 0.55; st.la2 = -0.7 + 0.15 * S_(w * 15); st.ra1 = 0.55; st.ra2 = -0.7 + 0.15 * S_(w * 13 + 1); st.nod = 0.012 * S_(w * 9); break;
    case 'shiver': st.la1 = 0.95; st.la2 = -2.35 + 0.08 * S_(w * 40); st.ra1 = 0.95; st.ra2 = -2.35 + 0.08 * S_(w * 43); st.lean = 0.02 * S_(w * 47); st.bob = 0.006 * S_(w * 50); st.headTilt = 0.03 * S_(w * 38); break;
    case 'lookup2': st.la1 = 0.35; st.la2 = 0.2; st.ra1 = 2.4; st.ra2 = 2.8 + 0.06 * S_(w * 6); st.headTilt = -0.1; break;
    case 'frozen': Object.assign(st, { la1: 1.0, la2: 1.9, ra1: 1.0, ra2: 1.9, bob: 0, lean: 0, sq: 0, headTilt: -0.05, nod: 0 }); break;
    case 'reach': st.la1 = 1.5 + 0.15 * S_(w * 12); st.la2 = 1.9 + 0.25 * S_(w * 14); st.ra1 = 1.5 + 0.15 * S_(w * 12 + 2); st.ra2 = 1.9 + 0.25 * S_(w * 14 + 1); st.lean = 0.06 * S_(w * 6); st.bob = 0.03 * S_(w * 9); break;
    case 'accuse': st.ra1 = 1.45 + 0.05 * S_(w * 3); st.ra2 = 1.5 + 0.08 * S_(w * 11); st.la1 = 0.75; st.la2 = -0.9; st.lean = 0.07; st.nod = 0.02 * S_(w * 8); break;
    case 'swear': st.ra1 = 2.2; st.ra2 = 3.05 + 0.04 * S_(w * 3); st.la1 = 0.45; st.la2 = -1.45; st.prop = 'sign'; st.bob = 0.01 * S_(w * 3); break;
    case 'eat': { const c = (w % 2.2) / 2.2; const bite = c > 0.5 ? S_((c - 0.5) / 0.5 * Math.PI) : 0; st.ra1 = 0.4 + 0.4 * bite; st.ra2 = -1.4 - 1.1 * bite; st.prop = 'pouch'; st.headTilt -= 0.1 * bite; break; }
    case 'relax': st.la1 = 2.6; st.la2 = -2.25 + 0.05 * S_(w * 2); st.ra1 = 2.6; st.ra2 = -2.25 + 0.05 * S_(w * 2 + 1); st.headTilt = 0.12 + 0.05 * S_(w * 1.5); break;
    case 'belly': st.la1 = 0.45; st.la2 = -1.3; st.ra1 = 0.45; st.ra2 = -1.3; st.bob = 0.05 * Math.abs(S_(w * 9)); st.headTilt = 0.15 * S_(w * 9); st.sq = 0.04 * S_(w * 18); break;
    case 'napkin': st.ra1 = 1.35 + 0.08 * S_(w * 5); st.ra2 = 1.55 + 0.1 * S_(w * 6); st.prop = 'napkin'; st.wv = w * 9; st.la1 = 0.5; break;
    case 'scratch': st.ra1 = 2.55; st.ra2 = -2.5 + 0.18 * S_(w * 16); st.la1 = 0.75; st.la2 = -0.9; st.headTilt = 0.12; break;
    case 'walk': { const p = w * 8; st.l1 = 0.3 * S_(p); st.l2 = 0.3 * S_(p) - 0.25 * Math.max(0, S_(p)); st.r1 = -0.3 * S_(p); st.r2 = -0.3 * S_(p) - 0.25 * Math.max(0, -S_(p));
      st.la1 = 0.3 + 0.3 * S_(p); st.la2 = st.la1 - 0.35; st.ra1 = 0.3 - 0.3 * S_(p); st.ra2 = st.ra1 - 0.35; st.bob = 0.035 * Math.abs(Math.cos(p)); st.lean = 0.04 * S_(p); break; }
  }
  return st;
}
const blinking = (t, offs) => ((t + offs) % 2.9) < 0.1;
function makeChar(o, h = 1.6) {
  const bc = document.createElement('canvas'); bc.width = 512; bc.height = 768; const bg = bc.getContext('2d');
  const bodyTex = new THREE.CanvasTexture(bc); bodyTex.colorSpace = THREE.SRGBColorSpace;
  const heads = {};
  const headTex = e => heads[e] || (heads[e] = canvasTex(512, 384, g => drawHead(g, o, e)));
  const mk = map => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(0.93, 0.93, 0.93), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
  const dm = map => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 });
  const w = h * 512 / 768;
  const body = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mk(bodyTex)); body.position.y = h / 2; body.castShadow = true; body.customDepthMaterial = dm(bodyTex);
  const h0 = headTex('neutral');
  const head = new THREE.Mesh(new THREE.PlaneGeometry(w, h / 2), mk(h0)); head.castShadow = true; head.customDepthMaterial = dm(h0);
  const neckY = h * (768 - 340) / 768;
  const headPivot = new THREE.Group(); headPivot.position.set(0, neckY, 0.006); head.position.y = h * (340 - 192) / 768; headPivot.add(head);
  const root = new THREE.Group(); root.add(body, headPivot);
  const group = new THREE.Group(); group.add(root);
  let curE = 'neutral';
  return { group, root, headPivot, head, h, o, kind: 'idle', expr: 'neutral', ph: Math.random() * 10, spin: 0,
    setExpr(e) { if (e === curE) return; curE = e; const tx = headTex(e); head.material.map = tx; head.customDepthMaterial.map = tx; },
    update(t, cam) {
      group.getWorldPosition(_v); group.rotation.y = Math.atan2(cam.position.x - _v.x, cam.position.z - _v.z);
      const st = poseState(this.kind, t, this.ph);
      if (this.floating && this.kind !== 'frozen') { const w = t + this.ph; st.l1 = 0.5 + 0.3 * S_(w * 1.4); st.l2 = -0.3 + 0.35 * S_(w * 1.8); st.r1 = 0.6 + 0.3 * S_(w * 1.6 + 1); st.r2 = -0.2 + 0.35 * S_(w * 1.3 + 2); st.bob = 0; }
      drawBody(bg, o, st); bodyTex.needsUpdate = true;
      root.position.y = st.bob * h; root.rotation.z = st.lean + this.spin; root.scale.set(1 - st.sq * 0.6, 1 + st.sq, 1);
      headPivot.rotation.z = st.headTilt; head.position.y = h * (340 - 192) / 768 + st.nod * h;
      this.setExpr(blinking(t, this.ph) && !['laugh', 'grin', 'wow', 'nervous', 'scream', 'disgust', 'sideeye'].includes(this.expr) && this.kind !== 'frozen' ? 'blink' : this.expr);
    } };
}
const _v = new THREE.Vector3();
