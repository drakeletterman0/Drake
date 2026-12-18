
// ================================================================ CHARACTER v3 — "story cartoon" style
// White egg heads with cool under-shading, hair, small half-lidded attitude faces, bean bodies in a
// detailed costume, thin bendy noodle limbs. Every video gives the main character a NEW costume
// built from the parts below (see makeCostume docs in README).
const INK2 = '#17181c';
const SKIN = '#fbfbfd', SKIN_SH = '#c8cbda', LID = '#e6e8f0';
function shade(hex, a) { if (!hex || hex[0] !== '#') return hex; const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = n >> 8 & 255, b = n & 255;
  const f = c => Math.round(a < 0 ? c * (1 + a) : c + (255 - c) * a); return `rgb(${f(r)},${f(gg)},${f(b)})`; }
// head geometry on the 512x384 head canvas
const HX = 256, HY = 216, HRX = 166, HRY = 144;
const EYE_Y = 226, EYE_L = 200, EYE_R = 312, MOUTH_Y = 298;

// ---------------------------------------------------------------- face
function drawFace(g, e, o = {}, talk = 0) {
  const MO = fn => { if (!talk) fn(); };
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK2; g.fillStyle = INK2;
  const L = (a, b, c, d, w = 11) => { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  const Q = (a, b, cx, cy, c, d, w = 8) => { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(cx, cy, c, d); g.stroke(); };
  // eye: white almond with pupil, optional heavy upper lid (the "unimpressed" look)
  const eye = (x, y, { rx = 21, ry = 24, px = 0, py = 2, pr = 10, lid = 0.32, tilt = 0, hi = true } = {}) => {
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.clip();
    g.fillStyle = INK2; g.beginPath(); g.arc(x + px, y + py, pr, 0, 7); g.fill();
    if (hi && pr > 6) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + px + pr * 0.35, y + py - pr * 0.4, pr * 0.3, 0, 7); g.fill(); }
    if (lid > 0) { const ly = y - ry + 2 * ry * lid; g.fillStyle = LID; g.beginPath(); g.moveTo(x - rx - 2, y - ry - 4); g.lineTo(x + rx + 2, y - ry - 4); g.lineTo(x + rx + 2, ly - tilt); g.lineTo(x - rx - 2, ly + tilt); g.closePath(); g.fill();
      g.restore(); g.save(); g.lineWidth = 7; g.strokeStyle = INK2; g.beginPath(); g.moveTo(x - rx - 3, ly + tilt); g.lineTo(x + rx + 3, ly - tilt); g.stroke(); }
    g.restore(); g.lineWidth = 5.5; g.strokeStyle = INK2; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke(); };
  const closed = (x, y, up = true) => Q(x - 20, y + (up ? 4 : -4), x, y + (up ? -14 : 12), x + 20, y + (up ? 4 : -4), 8);
  const blush = (a = 0.55) => { g.fillStyle = `rgba(242,140,160,${a})`; g.beginPath(); g.ellipse(150, 272, 26, 13, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(362, 272, 26, 13, 0, 0, 7); g.fill(); };
  const teeth = (x0, x1, y0, y1) => { g.fillStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, 10); g.fill(); g.stroke();
    g.lineWidth = 3.5; const n = 4; for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n; g.beginPath(); g.moveTo(x, y0 + 2); g.lineTo(x, y1 - 2); g.stroke(); }
    g.beginPath(); g.moveTo(x0 + 3, (y0 + y1) / 2); g.lineTo(x1 - 3, (y0 + y1) / 2); g.stroke(); };
  const mouthO = (x, y, rx, ry, tongue = true) => { g.fillStyle = '#3a1418'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.stroke();
    if (tongue) { g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.clip(); g.fillStyle = '#e8687a'; g.beginPath(); g.ellipse(x, y + ry * 0.8, rx * 0.8, ry * 0.5, 0, 0, 7); g.fill(); g.restore(); } };
  const Y = EYE_Y, M = MOUTH_Y;
  switch (e) {
    case 'neutral': eye(EYE_L, Y, { lid: 0.28 }); eye(EYE_R, Y, { lid: 0.28 }); L(172, 180, 222, 182); L(290, 182, 340, 180); MO(() => L(240, M, 276, M, 8)); break;
    case 'blink': L(180, Y + 2, 220, Y + 2, 8); L(292, Y + 2, 332, Y + 2, 8); L(172, 182, 222, 184); L(290, 184, 340, 182); MO(() => L(240, M, 276, M, 8)); break;
    case 'smug': eye(EYE_L, Y, { lid: 0.42, px: 5, tilt: 2 }); eye(EYE_R, Y, { lid: 0.42, px: 5, tilt: -2 }); L(170, 186, 222, 188); L(290, 182, 342, 170);
      MO(() => Q(238, M + 2, 262, M + 12, 290, M - 10)); break;
    case 'grin': case 'laugh': closed(EYE_L, Y + 4); closed(EYE_R, Y + 4); L(172, 178, 220, 172, 10); L(292, 172, 340, 178, 10); blush(0.6);
      if (talk) {} else if (e === 'grin') teeth(224, 292, M - 18, M + 18);
      else { g.fillStyle = '#3a1418'; g.lineWidth = 6; g.beginPath(); g.moveTo(214, M - 16); g.lineTo(298, M - 16); g.quadraticCurveTo(296, M + 44, 256, M + 46); g.quadraticCurveTo(216, M + 44, 214, M - 16); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#fff'; g.fillRect(222, M - 12, 68, 12); g.fillStyle = '#e8687a'; g.beginPath(); g.ellipse(256, M + 30, 24, 11, 0, 0, 7); g.fill(); } break;
    case 'raised': eye(EYE_L, Y, { lid: 0.3 }); eye(EYE_R, Y + 2, { lid: 0.05, ry: 26 }); L(172, 186, 222, 186);
      Q(286, 176, 312, 150, 340, 166, 11); MO(() => L(244, M + 4, 276, M - 4, 8)); break;
    case 'confident': eye(EYE_L, Y, { lid: 0.38, tilt: 4 }); eye(EYE_R, Y, { lid: 0.38, tilt: -4 }); L(168, 176, 224, 192); L(288, 192, 344, 176);
      MO(() => Q(228, M - 6, 260, M + 18, 292, M - 10)); break;
    case 'smile': eye(EYE_L, Y, { lid: 0.18 }); eye(EYE_R, Y, { lid: 0.18 }); Q(174, 178, 198, 168, 222, 176, 10); Q(290, 176, 314, 168, 338, 178, 10);
      MO(() => Q(226, M - 8, 256, M + 22, 288, M - 8)); break;
    case 'wow': eye(EYE_L, Y - 4, { rx: 24, ry: 28, pr: 6, lid: 0, py: 0 }); eye(EYE_R, Y - 4, { rx: 24, ry: 28, pr: 6, lid: 0, py: 0 }); Q(172, 166, 196, 150, 222, 162, 10); Q(290, 162, 316, 150, 340, 166, 10);
      MO(() => mouthO(256, M + 6, 18, 24)); break;
    case 'nervous': eye(EYE_L, Y, { pr: 7, py: 8, lid: 0 }); eye(EYE_R, Y, { pr: 7, py: 8, lid: 0 }); L(170, 192, 222, 176); L(342, 192, 290, 176);
      MO(() => { g.lineWidth = 6; g.beginPath(); g.moveTo(222, M); for (let i = 1; i <= 6; i++) g.lineTo(222 + i * 12, M + (i % 2 ? -7 : 7)); g.stroke(); });
      g.fillStyle = '#8fd0ff'; g.beginPath(); g.moveTo(372, 128); g.quadraticCurveTo(392, 162, 372, 172); g.quadraticCurveTo(352, 162, 372, 128); g.fill(); g.lineWidth = 4; g.stroke(); break;
    case 'sideeye': eye(EYE_L, Y, { px: 11, lid: 0.36 }); eye(EYE_R, Y, { px: 11, lid: 0.36 }); L(172, 184, 222, 184); Q(290, 178, 314, 160, 340, 172, 11); MO(() => Q(236, M + 6, 258, M, 282, M - 2, 8)); break;
    case 'angry': eye(EYE_L, Y + 4, { lid: 0.3, tilt: -6, pr: 9 }); eye(EYE_R, Y + 4, { lid: 0.3, tilt: 6, pr: 9 }); L(166, 172, 226, 198, 13); L(286, 198, 346, 172, 13);
      MO(() => Q(226, M + 10, 256, M - 12, 288, M + 10, 8)); break;
    case 'scream': eye(EYE_L, Y - 6, { rx: 25, ry: 30, pr: 5, lid: 0 }); eye(EYE_R, Y - 6, { rx: 25, ry: 30, pr: 5, lid: 0 }); Q(170, 160, 194, 140, 222, 154, 10); Q(290, 154, 318, 140, 342, 160, 10);
      MO(() => mouthO(256, M + 12, 30, 40)); break;
    case 'innocent': case 'lookup': eye(EYE_L, Y, { py: -10, px: 2, lid: 0 }); eye(EYE_R, Y, { py: -10, px: 2, lid: 0 }); Q(174, 174, 198, 162, 222, 172, 10); Q(290, 172, 314, 162, 338, 174, 10);
      MO(() => { if (e === 'innocent') Q(238, M - 2, 256, M + 12, 274, M - 2); else L(242, M, 270, M, 8); }); break;
    case 'disgust': L(180, Y - 12, 222, Y + 2, 10); L(180, Y + 16, 222, Y + 2, 10); L(332, Y - 12, 290, Y + 2, 10); L(332, Y + 16, 290, Y + 2, 10); L(170, 184, 222, 192); L(290, 192, 342, 184);
      MO(() => { g.lineWidth = 6; g.beginPath(); g.moveTo(220, M); for (let i = 1; i <= 8; i++) g.lineTo(220 + i * 9, M + (i % 2 ? -7 : 7)); g.stroke(); }); break;
    case 'focus': eye(EYE_L, Y, { lid: 0.46, pr: 9 }); eye(EYE_R, Y, { lid: 0.46, pr: 9 }); L(170, 188, 224, 194, 12); L(288, 194, 342, 188, 12); MO(() => L(242, M, 272, M, 8)); break;
    case 'worried': eye(EYE_L, Y, { pr: 8, py: 6, lid: 0.1 }); eye(EYE_R, Y, { pr: 8, py: 6, lid: 0.1 }); L(170, 190, 222, 176); L(342, 190, 290, 176);
      MO(() => Q(232, M + 4, 256, M - 10, 280, M + 4, 7)); break;
    default: eye(EYE_L, Y, { lid: 0.28 }); eye(EYE_R, Y, { lid: 0.28 }); MO(() => L(240, M, 276, M, 8));
  }
  if (talk) drawTalkMouth(g, talk, e);
}
// talking mouth shapes: 1 small, 2 medium, 3 wide, 4 "oo". Happy expressions talk through a smile.
function drawTalkMouth(g, k, e) {
  const M = MOUTH_Y, x = 258, happy = ['grin', 'laugh', 'smile', 'confident'].includes(e);
  const sz = { 1: [17, 8], 2: [22, 15], 3: [26, 23], 4: [12, 15] }[k] || [17, 8];
  g.save(); g.lineWidth = 6; g.strokeStyle = INK2; g.fillStyle = '#3a1418'; g.beginPath();
  if (happy && k !== 4) { g.moveTo(x - sz[0] - 8, M - 6); g.lineTo(x + sz[0] + 8, M - 6); g.quadraticCurveTo(x + sz[0] + 4, M + sz[1] * 1.5, x, M + sz[1] * 1.6); g.quadraticCurveTo(x - sz[0] - 4, M + sz[1] * 1.5, x - sz[0] - 8, M - 6); g.closePath(); }
  else g.ellipse(x, M + 2, sz[0], sz[1], 0, 0, 7);
  g.fill(); g.stroke(); g.clip();
  if (k >= 2 && k !== 4) { g.fillStyle = '#fff'; g.fillRect(x - 40, M - 40 + (happy ? 34 : 40 - sz[1]), 80, 9); }
  if (k >= 2) { g.fillStyle = '#e8687a'; g.beginPath(); g.ellipse(x, M + 2 + sz[1] * (happy ? 1.4 : 0.9), sz[0] * 0.75, sz[1] * 0.55, 0, 0, 7); g.fill(); }
  g.restore();
}

// ---------------------------------------------------------------- hair & headwear (drawn on head canvas)
function drawHair(g, o) {
  if (!o.hair) return; const c = o.hair, st = o.hairStyle || 'short';
  g.fillStyle = c; g.strokeStyle = INK2; g.lineWidth = 8;
  g.beginPath();
  if (st === 'short') { g.moveTo(94, 236); g.bezierCurveTo(70, 120, 160, 62, 262, 66); g.bezierCurveTo(360, 64, 432, 122, 420, 226);
    g.quadraticCurveTo(398, 160, 340, 150); g.quadraticCurveTo(300, 132, 262, 146); g.quadraticCurveTo(206, 124, 168, 150); g.quadraticCurveTo(116, 160, 112, 238); g.closePath(); }
  else if (st === 'messy') { g.moveTo(92, 230); g.bezierCurveTo(64, 120, 150, 52, 250, 60); g.lineTo(270, 36); g.lineTo(292, 64); g.lineTo(322, 46); g.lineTo(334, 78);
    g.bezierCurveTo(410, 96, 440, 150, 422, 226); g.quadraticCurveTo(396, 158, 340, 152); g.lineTo(316, 130); g.lineTo(296, 154); g.lineTo(262, 132); g.lineTo(240, 156); g.quadraticCurveTo(170, 134, 112, 232); g.closePath(); }
  else if (st === 'long') { g.moveTo(96, 330); g.bezierCurveTo(56, 160, 150, 60, 262, 64); g.bezierCurveTo(372, 62, 458, 160, 416, 330); g.lineTo(392, 260);
    g.quadraticCurveTo(380, 160, 300, 140); g.quadraticCurveTo(256, 160, 210, 138); g.quadraticCurveTo(132, 160, 122, 262); g.closePath(); }
  else if (st === 'bald') { g.moveTo(92, 250); g.quadraticCurveTo(86, 200, 104, 178); g.lineTo(118, 250); g.closePath(); g.moveTo(420, 250); g.quadraticCurveTo(426, 200, 408, 178); g.lineTo(394, 250); g.closePath(); }
  g.fill(); g.stroke();
  if (st !== 'bald') { g.strokeStyle = shade(c, 0.28); g.lineWidth = 7; g.beginPath(); g.moveTo(170, 96); g.quadraticCurveTo(230, 74, 300, 84); g.stroke(); g.strokeStyle = INK2; }
  if (o.bun) { g.fillStyle = c; g.lineWidth = 8; g.beginPath(); g.arc(256, 40, 40, 0, 7); g.fill(); g.stroke(); }
}
// Every hat sits LOW on the head like the reference style; y=0..120 is the room above the head.
const HATS = {
  cap(g, c = '#2d3e7a', a = {}) { g.fillStyle = c; g.beginPath(); g.moveTo(92, 168); g.bezierCurveTo(90, 40, 422, 40, 420, 168); g.quadraticCurveTo(256, 136, 92, 168); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = shade(c, -0.25); g.beginPath(); g.moveTo(80, 166); g.quadraticCurveTo(256, 128, 432, 166); g.quadraticCurveTo(460, 186, 420, 190); g.quadraticCurveTo(256, 160, 92, 190); g.quadraticCurveTo(52, 186, 80, 166); g.closePath(); g.fill(); g.stroke();
    if (a.badge !== false) { g.fillStyle = a.badgeColor || '#f2c230'; g.beginPath(); g.arc(256, 104, 22, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); } },
  captain(g, c = '#25305e', a = {}) { HATS.cap(g, c, { badge: false }); g.strokeStyle = a.trim || '#e8b83a'; g.lineWidth = 7; g.beginPath(); g.moveTo(110, 146); g.quadraticCurveTo(256, 118, 402, 146); g.stroke(); g.strokeStyle = INK2;
    g.fillStyle = a.trim || '#e8b83a'; g.lineWidth = 5; g.beginPath(); g.ellipse(256, 98, 28, 22, 0, 0, 7); g.fill(); g.stroke(); },
  fedora(g, c = '#5b4030') { g.fillStyle = shade(c, -0.12); g.beginPath(); g.ellipse(256, 140, 222, 34, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = c; g.beginPath(); g.moveTo(130, 140); g.bezierCurveTo(118, 30, 220, 20, 256, 50); g.bezierCurveTo(292, 20, 394, 30, 382, 140); g.quadraticCurveTo(256, 156, 130, 140); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#231710'; g.beginPath(); g.moveTo(128, 112); g.quadraticCurveTo(256, 98, 384, 112); g.lineTo(383, 138); g.quadraticCurveTo(256, 124, 129, 138); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); },
  bowler(g, c = '#232326') { g.fillStyle = c; g.beginPath(); g.ellipse(256, 142, 200, 28, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(140, 140); g.bezierCurveTo(130, 20, 382, 20, 372, 140); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#5a5a60'; g.lineWidth = 9; g.beginPath(); g.moveTo(144, 122); g.quadraticCurveTo(256, 110, 368, 122); g.stroke(); g.strokeStyle = INK2; },
  tophat(g, c = '#1d1d22') { g.fillStyle = c; g.beginPath(); g.ellipse(256, 132, 196, 26, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(158, 4, 196, 130, 10); g.fill(); g.stroke();
    g.fillStyle = '#a3262c'; g.fillRect(160, 98, 192, 24); g.lineWidth = 5; g.strokeRect(160, 98, 192, 24); },
  pith(g, c = '#d8c08a') { g.fillStyle = shade(c, -0.12); g.beginPath(); g.ellipse(256, 142, 226, 36, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = c; g.beginPath(); g.moveTo(112, 142); g.bezierCurveTo(100, 10, 412, 10, 400, 142); g.quadraticCurveTo(256, 160, 112, 142); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#7a5a2a'; g.lineWidth = 14; g.beginPath(); g.moveTo(116, 122); g.quadraticCurveTo(256, 104, 396, 122); g.stroke(); g.strokeStyle = INK2; g.lineWidth = 4; g.beginPath(); g.moveTo(200, 44); g.quadraticCurveTo(256, 30, 312, 44); g.stroke(); },
  tricorn(g, c = '#1c1c1e', a = {}) { g.fillStyle = c; g.beginPath(); g.moveTo(52, 152); g.quadraticCurveTo(150, 100, 256, 116); g.quadraticCurveTo(362, 100, 460, 152); g.quadraticCurveTo(420, 50, 340, 44); g.quadraticCurveTo(256, -6, 172, 44); g.quadraticCurveTo(92, 50, 52, 152); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = a.trim || '#e8b83a'; g.lineWidth = 9; g.beginPath(); g.moveTo(70, 140); g.quadraticCurveTo(150, 96, 256, 108); g.quadraticCurveTo(362, 96, 442, 140); g.stroke(); g.strokeStyle = INK2;
    if (a.skull !== false) { g.fillStyle = '#f2f2f2'; g.lineWidth = 5; g.beginPath(); g.arc(256, 62, 24, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK2; g.beginPath(); g.arc(247, 60, 5, 0, 7); g.arc(265, 60, 5, 0, 7); g.fill(); } },
  hardhat(g, c = '#f2b822', a = {}) { g.fillStyle = shade(c, -0.15); g.beginPath(); g.ellipse(256, 150, 206, 24, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = c; g.beginPath(); g.moveTo(104, 150); g.bezierCurveTo(98, 20, 414, 20, 408, 150); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(256, 34); g.lineTo(256, 146); g.stroke();
    if (a.lamp) { g.fillStyle = '#d8d8dc'; g.lineWidth = 6; g.beginPath(); g.roundRect(222, 70, 68, 48, 12); g.fill(); g.stroke(); g.fillStyle = '#fff6b8'; g.beginPath(); g.arc(256, 94, 16, 0, 7); g.fill(); g.stroke(); } },
  beanie(g, c = '#c8402e') { g.fillStyle = c; g.beginPath(); g.moveTo(98, 176); g.bezierCurveTo(90, 26, 422, 26, 414, 176); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = shade(c, -0.2); g.beginPath(); g.roundRect(90, 140, 332, 48, 18); g.fill(); g.stroke(); g.lineWidth = 4; for (let x = 112; x < 410; x += 22) { g.beginPath(); g.moveTo(x, 146); g.lineTo(x, 182); g.stroke(); }
    g.fillStyle = '#f4f1ea'; g.lineWidth = 6; g.beginPath(); g.arc(256, 26, 24, 0, 7); g.fill(); g.stroke(); },
  chef(g, c = '#ffffff') { g.fillStyle = c; g.beginPath(); g.roundRect(146, 92, 220, 70, 10); g.fill(); g.stroke();
    for (const [x, y, r] of [[176, 72, 44], [256, 46, 54], [336, 72, 44]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
    g.beginPath(); g.roundRect(150, 92, 212, 56, 6); g.fill(); g.lineWidth = 4; for (const x of [200, 256, 312]) { g.beginPath(); g.moveTo(x, 100); g.lineTo(x, 150); g.stroke(); } },
  cowboy(g, c = '#a8743e') { g.fillStyle = shade(c, -0.1); g.beginPath(); g.moveTo(20, 116); g.quadraticCurveTo(256, 196, 492, 116); g.quadraticCurveTo(470, 170, 256, 170); g.quadraticCurveTo(42, 170, 20, 116); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = c; g.beginPath(); g.moveTo(136, 150); g.bezierCurveTo(126, 20, 220, 18, 256, 46); g.bezierCurveTo(292, 18, 386, 20, 376, 150); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#4a2c14'; g.fillRect(140, 122, 232, 20); g.lineWidth = 4; g.strokeRect(140, 122, 232, 20); },
  beret(g, c = '#20232a') { g.fillStyle = c; g.beginPath(); g.ellipse(232, 104, 172, 52, -0.12, 0, 7); g.fill(); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(232, 52); g.lineTo(228, 30); g.stroke(); },
  crown(g, c = '#f2c230') { g.fillStyle = c; g.beginPath(); g.moveTo(150, 140); g.lineTo(140, 40); g.lineTo(196, 88); g.lineTo(256, 24); g.lineTo(316, 88); g.lineTo(372, 40); g.lineTo(362, 140); g.closePath(); g.fill(); g.stroke();
    for (const [x, col] of [[200, '#d63a4a'], [256, '#3a7bd6'], [312, '#3ab86a']]) { g.fillStyle = col; g.lineWidth = 4; g.beginPath(); g.arc(x, 116, 11, 0, 7); g.fill(); g.stroke(); } },
  wizard(g, c = '#3b2b8a') { g.fillStyle = c; g.beginPath(); g.ellipse(256, 150, 210, 28, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(140, 146); g.quadraticCurveTo(230, 60, 300, -10); g.quadraticCurveTo(320, 80, 372, 146); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f2d040'; for (const [x, y] of [[230, 110], [300, 70], [280, 128]]) { g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); } },
  bandana(g, c = '#c8402e') { g.fillStyle = c; g.beginPath(); g.moveTo(92, 176); g.bezierCurveTo(88, 40, 424, 40, 420, 176); g.quadraticCurveTo(256, 140, 92, 176); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(414, 160); g.lineTo(478, 140); g.lineTo(468, 176); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; for (const [x, y] of [[200, 100], [256, 84], [312, 100], [160, 140], [352, 140]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } },
  santa(g, c = '#d42e2e') { g.fillStyle = c; g.beginPath(); g.moveTo(104, 156); g.bezierCurveTo(110, 20, 360, 0, 452, 120); g.lineTo(420, 156); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(88, 134, 336, 44, 22); g.fill(); g.stroke(); g.beginPath(); g.arc(456, 128, 26, 0, 7); g.fill(); g.stroke(); },
  hood(g, c = '#4a5b80') { g.fillStyle = c; g.beginPath(); g.moveTo(70, 384); g.bezierCurveTo(40, 120, 140, 40, 256, 42); g.bezierCurveTo(372, 40, 472, 120, 442, 384); g.lineTo(400, 384);
    g.bezierCurveTo(430, 200, 380, 92, 256, 92); g.bezierCurveTo(132, 92, 82, 200, 112, 384); g.closePath(); g.fill(); g.stroke(); },
  headset(g, c = '#2b2d33') { g.strokeStyle = c; g.lineWidth = 14; g.beginPath(); g.ellipse(HX, HY, HRX + 12, HRY + 12, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.fillStyle = c; g.beginPath(); g.roundRect(70, 184, 40, 84, 14); g.fill(); g.beginPath(); g.roundRect(402, 184, 40, 84, 14); g.fill(); g.strokeStyle = INK2;
    g.lineWidth = 6; g.beginPath(); g.moveTo(92, 260); g.quadraticCurveTo(120, 330, 210, 316); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(214, 316, 10, 0, 7); g.fill(); },
  goggles(g, c = '#7fc6e0') { g.strokeStyle = '#3a3a40'; g.lineWidth = 16; g.beginPath(); g.ellipse(HX, HY, HRX + 2, 60, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); g.strokeStyle = INK2;
    for (const x of [206, 306]) { g.fillStyle = '#8a8f9a'; g.lineWidth = 6; g.beginPath(); g.arc(x, 132, 40, 0, 7); g.fill(); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(x, 132, 28, 0, 7); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(x - 10, 122, 8, 0, 7); g.fill(); } },
  bubble(g, c = '#cfe6ff') { // space helmet glass: drawn as rim + glints (the material discards low alpha)
    g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.arc(HX, HY - 6, 214, Math.PI * 0.74, Math.PI * 2.26); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 12; g.beginPath(); g.arc(HX, HY - 6, 190, Math.PI * 1.15, Math.PI * 1.42); g.stroke();
    g.lineWidth = 7; g.beginPath(); g.arc(HX, HY - 6, 190, Math.PI * 1.5, Math.PI * 1.56); g.stroke();
    g.beginPath(); g.arc(HX, HY - 6, 196, Math.PI * 0.05, Math.PI * 0.16); g.stroke(); g.strokeStyle = INK2; },
};
function drawHeadwear(g, o) {
  const list = [].concat(o.headwear || []); if (o.cap) list.push({ type: 'cap', color: o.cap }); if (o.hat) list.push({ type: 'fedora', color: o.hat }); if (o.headset) list.push({ type: 'headset' });
  for (let h of list) { if (typeof h === 'string') h = { type: h }; const f = HATS[h.type]; if (!f) continue; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK2; g.lineWidth = 8; f(g, h.color, h); g.restore(); }
}
function drawFaceExtras(g, o) {
  g.strokeStyle = INK2; g.lineCap = 'round';
  if (o.glasses) { g.lineWidth = 6; for (const x of [EYE_L, EYE_R]) { g.beginPath(); g.arc(x, EYE_Y, 36, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(236, EYE_Y - 4); g.lineTo(276, EYE_Y - 4); g.stroke(); }
  if (o.mustache) { g.fillStyle = o.mustache === true ? (o.hair || '#4a3020') : o.mustache; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 268); g.bezierCurveTo(226, 252, 196, 262, 190, 284); g.bezierCurveTo(214, 276, 236, 286, 256, 280);
    g.bezierCurveTo(276, 286, 298, 276, 322, 284); g.bezierCurveTo(316, 262, 286, 252, 256, 268); g.fill(); g.stroke(); }
  if (o.beard) { g.fillStyle = o.beard === true ? (o.hair || '#4a3020') : o.beard; g.lineWidth = 7; g.beginPath(); g.moveTo(112, 262); g.bezierCurveTo(120, 380, 392, 380, 400, 262); g.bezierCurveTo(360, 330, 300, 320, 256, 330); g.bezierCurveTo(212, 320, 152, 330, 112, 262); g.fill(); g.stroke(); }
  if (o.eyepatch) { g.fillStyle = INK2; g.beginPath(); g.ellipse(EYE_R, EYE_Y, 30, 30, 0, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.moveTo(EYE_R - 22, EYE_Y - 18); g.quadraticCurveTo(220, 150, 108, 150); g.moveTo(EYE_R + 26, EYE_Y - 10); g.lineTo(416, 200); g.stroke(); }
  if (o.facePaint) { g.fillStyle = o.facePaint; g.fillRect(150, 258, 40, 10); g.fillRect(322, 258, 40, 10); }
}
function drawHead(g, o, expr, talk = 0) {
  if (expr === 'innocent') o = { ...o, headwear: [].concat(o.headwear || []), halo: true };
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK2;
  const hw = [].concat(o.headwear || []).map(h => typeof h === 'string' ? h : h.type);
  const fullHat = hw.some(h => ['cap', 'captain', 'fedora', 'bowler', 'tophat', 'pith', 'tricorn', 'hardhat', 'beanie', 'cowboy', 'bandana', 'santa', 'hood', 'wizard'].includes(h)) || o.cap || o.hat;
  if (hw.includes('hood')) { g.save(); g.lineWidth = 8; HATS.hood(g, ([].concat(o.headwear).find(h => h.type === 'hood') || {}).color); g.restore(); }
  if (o.bun && !fullHat) { g.fillStyle = o.hair; g.lineWidth = 8; g.beginPath(); g.arc(256, 42, 40, 0, 7); g.fill(); g.stroke(); }
  // head: egg shape, cool shade bottom-right, soft top-left glint
  g.save(); g.beginPath(); g.ellipse(HX, HY, HRX, HRY, 0, 0, 7); g.clip();
  g.fillStyle = SKIN_SH; g.fillRect(0, 0, 512, 384);
  g.fillStyle = SKIN; g.beginPath(); g.ellipse(HX - 16, HY - 18, HRX * 0.95, HRY * 0.92, 0, 0, 7); g.fill();
  const hg = g.createRadialGradient(190, 140, 4, 190, 140, 90); hg.addColorStop(0, 'rgba(255,255,255,0.95)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hg; g.fillRect(0, 0, 512, 384);
  if (o.blush) { g.fillStyle = 'rgba(242,140,160,0.35)'; g.beginPath(); g.ellipse(150, 272, 26, 13, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(362, 272, 26, 13, 0, 0, 7); g.fill(); }
  g.restore();
  g.lineWidth = 9; g.strokeStyle = INK2; g.beginPath(); g.ellipse(HX, HY, HRX, HRY, 0, 0, 7); g.stroke();
  if (!fullHat || o.hairUnderHat) drawHair(g, o);
  else if (o.hair) { g.fillStyle = o.hair; g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 158, 150); g.quadraticCurveTo(256 + s * 174, 200, 256 + s * 160, 236); g.lineTo(256 + s * 140, 170); g.closePath(); g.fill(); g.stroke(); } }
  drawFace(g, expr, o, talk);
  drawFaceExtras(g, o);
  drawHeadwear(g, o);
  if (o.halo) { g.strokeStyle = '#ffd23a'; g.lineWidth = 10; g.beginPath(); g.ellipse(256, 30, 96, 18, 0, 0, 7); g.stroke(); g.strokeStyle = INK2; }
  if (o.drawHeadExtra) { g.save(); o.drawHeadExtra(g, o, expr); g.restore(); }
}

// ---------------------------------------------------------------- body + costume
// body canvas 512x768. Bean torso: top 330, bottom 606.
const BEAN = g => { g.beginPath(); g.moveTo(170, 384); g.bezierCurveTo(168, 336, 200, 326, 256, 326); g.bezierCurveTo(312, 326, 344, 336, 342, 384);
  g.bezierCurveTo(362, 470, 366, 540, 354, 572); g.bezierCurveTo(340, 610, 172, 610, 158, 572); g.bezierCurveTo(146, 540, 150, 470, 170, 384); g.closePath(); };
function limb(g, x, y, a1, a2, side, l1, l2, w = 8) {
  const ex = x + side * Math.sin(a1) * l1, ey = y + Math.cos(a1) * l1, hx = ex + side * Math.sin(a2) * l2, hy = ey + Math.cos(a2) * l2;
  g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(ex + (ex - (x + hx) / 2) * 0.35, ey + (ey - (y + hy) / 2) * 0.35, hx, hy); g.stroke(); return [hx, hy];
}
// costume part library. Every part takes (g, P) where P has the part's own options.
const PARTS = {
  zipper(g, p) { g.lineWidth = 5; g.beginPath(); g.moveTo(256, 334); g.lineTo(256, 604); g.stroke(); g.fillStyle = p.color || '#c9ccd4'; g.beginPath(); g.roundRect(248, p.y || 360, 16, 26, 4); g.fill(); g.lineWidth = 4; g.stroke(); },
  buttons(g, p) { const ys = p.ys || [400, 450, 500, 550]; for (const x of [].concat(p.x ?? 256)) for (const y of ys) { g.fillStyle = p.color || '#e8b83a'; g.lineWidth = 3.5; g.beginPath(); g.arc(x, y, p.r || 8, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(x - 2.5, y - 2.5, (p.r || 8) * 0.35, 0, 7); g.fill(); } },
  collar(g, p) { const c = p.color || '#ffffff'; g.fillStyle = c; g.lineWidth = 5;
    if (p.style === 'ring') { g.beginPath(); g.ellipse(256, 340, 90, 22, 0, 0, 7); g.fill(); g.stroke(); return; }
    if (p.style === 'turtle') { g.beginPath(); g.roundRect(196, 324, 120, 34, 14); g.fill(); g.stroke(); return; }
    g.beginPath(); g.moveTo(210, 330); g.lineTo(254, 384); g.lineTo(226, 392); g.lineTo(196, 346); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(302, 330); g.lineTo(258, 384); g.lineTo(286, 392); g.lineTo(316, 346); g.closePath(); g.fill(); g.stroke(); },
  vneck(g, p) { g.fillStyle = p.color || '#ffffff'; g.lineWidth = 5; g.beginPath(); g.moveTo(214, 328); g.lineTo(256, p.depth || 396); g.lineTo(298, 328); g.closePath(); g.fill(); g.stroke(); },
  tie(g, p) { g.fillStyle = p.color || '#a3262c'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(246, 346); g.lineTo(266, 346); g.lineTo(262, 362); g.lineTo(272, 450); g.lineTo(256, 470); g.lineTo(240, 450); g.lineTo(250, 362); g.closePath(); g.fill(); g.stroke();
    if (p.stripes !== false) { g.strokeStyle = shade(p.color || '#a3262c', 0.35); g.lineWidth = 4; for (const y of [390, 415, 440]) { g.beginPath(); g.moveTo(248, y); g.lineTo(266, y - 10); g.stroke(); } g.strokeStyle = INK2; } },
  bowtie(g, p) { g.fillStyle = p.color || '#a3262c'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(256, 352); g.lineTo(222, 334); g.lineTo(222, 372); g.closePath(); g.moveTo(256, 352); g.lineTo(290, 334); g.lineTo(290, 372); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(246, 342, 20, 20, 5); g.fill(); g.stroke(); },
  lapels(g, p) { g.fillStyle = p.color || '#2a2a30'; g.lineWidth = 5; g.beginPath(); g.moveTo(206, 330); g.lineTo(250, p.depth || 440); g.lineTo(186, 400); g.lineTo(196, 352); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(306, 330); g.lineTo(262, p.depth || 440); g.lineTo(326, 400); g.lineTo(316, 352); g.closePath(); g.fill(); g.stroke(); },
  belt(g, p) { const y = p.y || 520, c = p.color || '#4a2c14'; g.fillStyle = c; g.lineWidth = 5; g.fillRect(140, y, 232, p.h || 24); g.beginPath(); g.moveTo(140, y); g.lineTo(372, y); g.moveTo(140, y + (p.h || 24)); g.lineTo(372, y + (p.h || 24)); g.stroke();
    g.fillStyle = p.buckle || '#e8b83a'; g.beginPath(); g.roundRect(236, y - 5, 40, (p.h || 24) + 10, 6); g.fill(); g.stroke(); g.fillStyle = c; g.beginPath(); g.roundRect(246, y + 2, 20, (p.h || 24) - 4, 3); g.fill(); },
  pocket(g, p) { const { x = 196, y = 420, w = 56, h = 50 } = p, c = p.color || 'rgba(0,0,0,0.12)'; g.fillStyle = c; g.lineWidth = 4.5; g.beginPath(); g.roundRect(x, y, w, h, 6); g.fill(); g.stroke();
    if (p.flap !== false) { g.fillStyle = p.flapColor || shade(p.base || '#888888', -0.15); g.beginPath(); g.moveTo(x - 2, y); g.lineTo(x + w + 2, y); g.lineTo(x + w - 4, y + 16); g.lineTo(x + 4, y + 16); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = p.button || '#6b4423'; g.beginPath(); g.arc(x + w / 2, y + 9, 4.5, 0, 7); g.fill(); }
    if (p.pens) { const cols = ['#3b6fb6', '#c8402e', '#222']; cols.forEach((c2, i) => { g.strokeStyle = c2; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 14 + i * 12, y - 18); g.lineTo(x + 14 + i * 12, y + 6); g.stroke(); }); g.strokeStyle = INK2; } },
  panel(g, p) { const { x = 218, y = 392, w = 76, h = 66 } = p; g.fillStyle = p.color || '#f08a3c'; g.lineWidth = 5; g.beginPath(); g.roundRect(x, y, w, h, 8); g.fill(); g.stroke();
    [['#e04a3a', 14], ['#3dba6b', 38], ['#f2c230', 62]].forEach(([c, dx]) => { g.fillStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(x + dx, y + 18, 8, 0, 7); g.fill(); g.stroke(); });
    g.fillStyle = '#20283a'; g.beginPath(); g.roundRect(x + 8, y + 34, w - 16, 22, 4); g.fill(); g.stroke(); g.strokeStyle = '#7fe0a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 14, y + 45); g.lineTo(x + 30, y + 45); g.lineTo(x + 36, y + 39); g.lineTo(x + 44, y + 50); g.lineTo(x + 50, y + 45); g.lineTo(x + w - 14, y + 45); g.stroke(); g.strokeStyle = INK2; },
  patch(g, p) { const { x = 196, y = 410, r = 22 } = p; g.fillStyle = p.color || '#2f5fb0'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = p.ring || '#e8b83a'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r - 5, 0, 7); g.stroke(); g.strokeStyle = INK2;
    g.fillStyle = p.iconColor || '#fff';
    if (p.icon === 'planet') { g.beginPath(); g.arc(x, y, r * 0.38, 0, 7); g.fill(); g.strokeStyle = p.iconColor || '#fff'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, r * 0.7, r * 0.2, -0.4, 0, 7); g.stroke(); g.strokeStyle = INK2; }
    else if (p.icon === 'text') { g.font = `700 ${r * 0.8}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.text || '', x, y + 1); }
    else { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.22 : r * 0.55; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); } },
  flag(g, p) { const { x = 290, y = 400, w = 44, h = 28 } = p; g.fillStyle = '#fff'; g.fillRect(x, y, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = '#c8302e'; g.fillRect(x, y + i * h / 3.5, w, h / 7); }
    g.fillStyle = '#2f4f9e'; g.fillRect(x, y, w * 0.42, h * 0.55); g.lineWidth = 3; g.strokeRect(x, y, w, h); },
  nameTag(g, p) { const { x = 278, y = 418, w = 66, h = 26 } = p; g.fillStyle = p.color || '#ffffff'; g.lineWidth = 4; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
    g.fillStyle = p.stripe || '#2f5fb0'; g.fillRect(x, y, w, 7); g.fillStyle = INK2; g.font = `700 ${p.size || 15}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.text || '', x + w / 2, y + h / 2 + 3); },
  stripes(g, p) { g.fillStyle = p.color || '#1d1d22'; const step = p.step || 44; for (let y = (p.from || 350); y < 610; y += step) g.fillRect(130, y, 252, p.w || 20); },
  vstripes(g, p) { g.fillStyle = p.color || '#1d1d22'; const step = p.step || 36; for (let x = 150; x < 370; x += step) g.fillRect(x, 320, p.w || 14, 300); },
  hazard(g, p) { for (const y of (p.ys || [450, 520])) { g.fillStyle = p.color || '#d8e04a'; g.fillRect(130, y, 252, 22); g.fillStyle = '#dfe3ea'; g.fillRect(130, y + 7, 252, 8); g.lineWidth = 3; g.strokeRect(128, y, 256, 22); } },
  scarf(g, p) { const c = p.color || '#c8402e'; g.fillStyle = c; g.lineWidth = 5; g.beginPath(); g.moveTo(186, 334); g.quadraticCurveTo(256, 372, 326, 334); g.lineTo(322, 362); g.quadraticCurveTo(256, 396, 190, 362); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(270, 372); g.lineTo(300, 452); g.lineTo(276, 446); g.lineTo(256, 456); g.lineTo(250, 378); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = shade(c, 0.35); g.lineWidth = 4; for (const y of [410, 430]) { g.beginPath(); g.moveTo(262, y); g.lineTo(286, y - 4); g.stroke(); } g.strokeStyle = INK2; },
  epaulettes(g, p) { const c = p.color || '#e8b83a'; for (const x of [180, 332]) { g.fillStyle = c; g.lineWidth = 4; g.beginPath(); g.ellipse(x, 350, 30, 13, 0, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = c; g.lineWidth = 4; for (let k = -22; k <= 22; k += 9) { g.beginPath(); g.moveTo(x + k, 360); g.lineTo(x + k, 378); g.stroke(); } g.strokeStyle = INK2; } },
  sash(g, p) { g.fillStyle = p.color || '#2f5fb0'; g.lineWidth = 5; g.beginPath(); g.moveTo(180, 336); g.lineTo(214, 336); g.lineTo(356, 560); g.lineTo(330, 580); g.closePath(); g.fill(); g.stroke(); },
  apron(g, p) { g.fillStyle = p.color || '#f4f1ea'; g.lineWidth = 5; g.beginPath(); g.moveTo(208, 390); g.lineTo(304, 390); g.lineTo(326, 612); g.lineTo(186, 612); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(208, 392); g.quadraticCurveTo(256, 300, 304, 392); g.stroke(); g.fillStyle = 'rgba(0,0,0,0.08)'; g.beginPath(); g.roundRect(222, 480, 68, 50, 6); g.fill(); g.lineWidth = 4; g.stroke(); },
  suspenders(g, p) { g.strokeStyle = p.color || '#a3262c'; g.lineWidth = 12; for (const [a, b] of [[206, 220], [306, 292]]) { g.beginPath(); g.moveTo(a, 330); g.lineTo(b, 560); g.stroke(); } g.strokeStyle = INK2;
    g.fillStyle = '#c9ccd4'; for (const [x, y] of [[214, 410], [298, 410]]) { g.beginPath(); g.roundRect(x - 9, y - 6, 18, 12, 3); g.fill(); g.lineWidth = 3; g.stroke(); } },
  vest(g, p) { g.fillStyle = p.color || '#4a3a2a'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 46, 330); g.lineTo(256 + s * 8, 450); g.lineTo(256 + s * 8, 612); g.lineTo(256 + s * 130, 612); g.lineTo(256 + s * 130, 330); g.closePath(); g.fill(); g.stroke(); } },
  hoodie(g, p) { const c = p.color || p.base || '#4a5b80'; g.fillStyle = shade(c, 0.08); g.lineWidth = 6; g.beginPath(); g.moveTo(176, 352); g.quadraticCurveTo(256, 312, 336, 352); g.quadraticCurveTo(344, 378, 312, 380); g.quadraticCurveTo(256, 356, 200, 380); g.quadraticCurveTo(168, 378, 176, 352); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = p.strings || '#ffffff'; g.lineWidth = 6; for (const [a, b] of [[236, 228], [276, 284]]) { g.beginPath(); g.moveTo(a, 372); g.quadraticCurveTo(a, 400, b, 430); g.stroke(); } g.strokeStyle = INK2;
    g.fillStyle = '#e9e9ee'; for (const x of [228, 284]) { g.lineWidth = 3; g.beginPath(); g.roundRect(x - 5, 428, 10, 16, 3); g.fill(); g.stroke(); }
    g.fillStyle = shade(c, -0.12); g.lineWidth = 5; g.beginPath(); g.moveTo(196, 500); g.quadraticCurveTo(256, 486, 316, 500); g.lineTo(330, 566); g.quadraticCurveTo(256, 578, 182, 566); g.closePath(); g.fill(); g.stroke(); },
  badge(g, p) { const { x = 300, y = 410 } = p; g.fillStyle = p.color || '#e8b83a'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + i * Math.PI / 6, r = i % 2 ? 12 : 22; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); },
  medals(g, p) { const cols = p.colors || ['#c8402e', '#2f5fb0', '#3dba6b']; cols.forEach((c, i) => { const x = (p.x || 200) + i * 20, y = p.y || 410; g.fillStyle = c; g.fillRect(x - 7, y - 20, 14, 18); g.lineWidth = 3; g.strokeRect(x - 7, y - 20, 14, 18); g.fillStyle = '#e8b83a'; g.beginPath(); g.arc(x, y + 6, 8, 0, 7); g.fill(); g.stroke(); }); },
  label(g, p) { g.fillStyle = p.color || '#fff'; g.font = `700 ${p.size || 30}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeText(p.text || '', p.x || 256, p.y || 470); g.fillText(p.text || '', p.x || 256, p.y || 470); },
  seams(g, p) { g.strokeStyle = p.color || 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.setLineDash([8, 8]); for (const y of (p.ys || [470])) { g.beginPath(); g.moveTo(150, y); g.lineTo(362, y); g.stroke(); } g.setLineDash([]); g.strokeStyle = INK2; },
  knee(g, p) { /* drawn on legs; see costume.kneePads */ },
};
// Legacy costume fields from the old kit (suit/coat/shirt/tag) mapped to parts so old shots still work.
function legacyCostume(o) {
  if (o.costume) return o.costume;
  if (o.coat) return { base: o.coatColor || '#f2f3f6', parts: [{ type: 'vneck', color: o.suit || '#cfd8e8', depth: 430 }, { type: 'tie', color: '#23305e' }, { type: 'lapels', color: shade(o.coatColor || '#f2f3f6', -0.08), depth: 450 }, { type: 'buttons', ys: [480, 530], color: '#ddd', x: 270 }, { type: 'pocket', x: 286, y: 430, w: 50, h: 40, flap: false, pens: true }] };
  if (o.shirt) return { base: o.suit, parts: [{ type: 'collar' }, { type: 'tie', color: o.tie || '#8b1e2b' }, { type: 'nameTag', text: o.tag || '' }, { type: 'pocket', x: 188, y: 420, w: 48, h: 40, base: o.suit }] };
  return { base: o.suit || '#d8443b', parts: [{ type: 'collar', style: 'ring', color: shade(o.suit || '#d8443b', -0.2) }, { type: 'zipper' }, { type: 'nameTag', text: o.tag || '' }, { type: 'patch', x: 204, y: 424 }, { type: 'belt', y: 528, color: shade(o.suit || '#d8443b', -0.4), buckle: '#c9ccd1' }] };
}
function drawBody(g, o, st) {
  g.clearRect(0, 0, 512, 768); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK2;
  const C = legacyCostume(o), base = C.base || '#888';
  // legs + shoes
  const pants = C.pants; // optional: draw trouser tubes instead of bare noodle legs
  g.strokeStyle = pants || INK2; const lw = pants ? 22 : 8;
  const fl = limb(g, 226, 590, st.l1, st.l2, -1, 74, 66, lw), fr = limb(g, 286, 590, st.r1, st.r2, 1, 74, 66, lw);
  if (pants) { g.strokeStyle = INK2; g.lineWidth = 4; for (const [x, f] of [[226, fl], [286, fr]]) { g.beginPath(); g.moveTo(f[0], f[1] - 6); g.lineTo(f[0], f[1]); g.stroke(); } }
  g.strokeStyle = INK2;
  const shoe = (x, y, sx) => { const sc = C.shoe || o.shoe || '#26272b'; g.fillStyle = sc; g.lineWidth = 5; g.beginPath(); g.moveTo(x - sx * 6, y - 8); g.quadraticCurveTo(x + sx * 4, y - 16, x + sx * 26, y - 4); g.quadraticCurveTo(x + sx * 34, y + 6, x + sx * 24, y + 10); g.lineTo(x - sx * 10, y + 10); g.quadraticCurveTo(x - sx * 16, y, x - sx * 6, y - 8); g.closePath(); g.fill(); g.stroke();
    if (C.boots) { g.fillStyle = sc; g.beginPath(); g.roundRect(x - 14, y - 40, 26, 36, 6); g.fill(); g.stroke(); }
    g.strokeStyle = C.sole || 'rgba(255,255,255,0.55)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x - sx * 10, y + 6); g.lineTo(x + sx * 26, y + 6); g.stroke(); g.strokeStyle = INK2; };
  shoe(fl[0], fl[1], -1); shoe(fr[0], fr[1], 1);
  // back layer (cape, backpack, tank) behind the torso
  if (C.back) { g.save(); C.back(g, st); g.restore(); }
  // torso
  g.save(); BEAN(g); g.clip();
  g.fillStyle = base; g.fillRect(120, 300, 280, 330);
  g.fillStyle = shade(base, -0.24); g.beginPath(); g.moveTo(312, 300); g.bezierCurveTo(352, 420, 350, 520, 322, 640); g.lineTo(420, 640); g.lineTo(420, 300); g.closePath(); g.fill();
  g.fillStyle = shade(base, -0.3); g.fillRect(120, 584, 280, 40);
  g.strokeStyle = shade(base, 0.4); g.lineWidth = 8; g.beginPath(); g.moveTo(186, 380); g.quadraticCurveTo(190, 352, 214, 342); g.stroke(); g.strokeStyle = INK2;
  for (let p of (C.parts || [])) { if (typeof p === 'string') p = { type: p }; const f = PARTS[p.type]; if (f) { g.save(); g.strokeStyle = INK2; g.lineCap = 'round'; g.lineJoin = 'round'; f(g, { base, ...p }); g.restore(); } }
  if (C.draw) { g.save(); C.draw(g, st, PARTS); g.restore(); }
  // re-shade over details so they sit in the same light
  g.fillStyle = 'rgba(20,24,60,0.16)'; g.beginPath(); g.moveTo(318, 300); g.bezierCurveTo(356, 420, 354, 520, 326, 640); g.lineTo(420, 640); g.lineTo(420, 300); g.closePath(); g.fill();
  g.restore();
  g.lineWidth = 9; g.strokeStyle = INK2; BEAN(g); g.stroke();
  if (C.overlay) { g.save(); C.overlay(g, st, PARTS); g.restore(); }
  // props held in front of the body
  const L = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  g.strokeStyle = INK2; g.lineWidth = 10;
  if (st.prop === 'clip') { g.save(); g.translate(256, 505); g.rotate(-0.08); g.fillStyle = '#9a6b3c'; g.lineWidth = 8; g.fillRect(-62, -78, 124, 156); g.strokeRect(-62, -78, 124, 156); g.fillStyle = '#fff'; g.fillRect(-50, -62, 100, 128);
    g.lineWidth = 3; for (let i = 0; i < 6; i++) L(-40, -45 + i * 19, 40 - (i % 3) * 14, -45 + i * 19); g.fillStyle = '#bbb'; g.fillRect(-20, -86, 40, 16); g.restore(); }
  if (st.prop === 'sign') { g.lineWidth = 4; L(200, 330, 186, 455); L(312, 330, 326, 455); g.fillStyle = '#f4f1e8'; g.lineWidth = 7; g.beginPath(); g.roundRect(166, 450, 180, 92, 8); g.fill(); g.stroke();
    g.fillStyle = INK2; g.font = '700 40px Fredoka'; g.textAlign = 'center'; g.fillText(o.signText || '', 256, 494); g.font = 'bold 18px monospace'; g.fillText(o.signNo || 'NO. 1969', 256, 526); }
  // noodle arms (no hands, round ends) — drawn last so they read over the costume
  g.strokeStyle = C.sleeve || INK2;
  const sw = C.sleeve ? 20 : 8;
  const hl = limb(g, 178, 398, st.la1, st.la2, -1, 86, 80, sw), hr = limb(g, 334, 398, st.ra1, st.ra2, 1, 86, 80, sw);
  if (C.sleeve) { g.strokeStyle = INK2; for (const hp of [hl, hr]) { g.fillStyle = C.glove || '#fbfbfd'; g.lineWidth = 4; g.beginPath(); g.arc(hp[0], hp[1], 11, 0, 7); g.fill(); g.stroke(); } }
  if (C.gloves && !C.sleeve) { for (const hp of [hl, hr]) { g.fillStyle = C.gloves; g.lineWidth = 4; g.beginPath(); g.arc(hp[0], hp[1], 12, 0, 7); g.fill(); g.stroke(); } }
  g.strokeStyle = INK2; g.lineWidth = 10;
  if (st.prop === 'pouch') { g.save(); g.translate(hr[0], hr[1] - 10); g.rotate(-0.3); g.fillStyle = '#d8d2c0'; g.lineWidth = 6; g.beginPath(); g.roundRect(-22, -34, 44, 60, 6); g.fill(); g.stroke(); g.fillStyle = '#c0392b'; g.fillRect(-22, -12, 44, 16); g.restore(); }
  if (st.prop === 'napkin') { g.save(); g.translate(hr[0] + 18, hr[1] - 20); g.rotate(0.25 + 0.15 * Math.sin(st.wv || 0)); g.fillStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(-34, -30); g.quadraticCurveTo(0, -42 + 8 * Math.sin(st.wv || 0), 34, -30); g.lineTo(30, 32); g.quadraticCurveTo(0, 24, -30, 34); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  if (st.prop === 'mug') { g.save(); g.translate(hr[0], hr[1]); g.fillStyle = o.mug || '#c0392b'; g.lineWidth = 7; g.beginPath(); g.roundRect(-20, -26, 40, 48, 6); g.fill(); g.stroke();
    g.beginPath(); g.arc(22, -2, 12, -1.4, 1.4); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-12, -12, 24, 6); g.restore(); }
  if (C.prop) { g.save(); C.prop(g, hl, hr, st); g.restore(); }
}

// ---------------------------------------------------------------- lip sync
// Set char.talking = true in any shot where he is telling the story. The mouth follows the voiceover:
// tools/vo_env.py writes build/vo_env.js (window.VO_ENV = {fps, v:[0..1 per frame]}); index.html loads it.
// Without it, the mouth flaps on the caption word timings. Shapes hold for 2 frames (15 fps), like hand animation.
function talkLevel(t, offset = 0) {
  const tq = Math.floor((t + offset) * 15) / 15; let a = 0; const E = window.VO_ENV;
  if (E && E.v && E.v.length) { const i = Math.round(tq * E.fps); a = E.v[Math.max(0, Math.min(E.v.length - 1, i))] || 0; }
  else { let W = null; try { W = words; } catch (e) { return 0; } const w = W.find(w => tq >= w.s && tq < Math.min(w.e, w.s + 0.6)); if (!w) return 0; a = 0.3 + 0.6 * Math.abs(Math.sin((tq - w.s) * 11)); }
  if (a < 0.1) return 0; const r = hash(Math.floor(tq * 15), 7, 3);
  if (a > 0.62) return r < 0.2 ? 4 : 3; if (a > 0.3) return r < 0.15 ? 4 : 2; return 1;
}
