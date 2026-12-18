
// ================================================================ captions, transitions, HUD, timeline
const WRD = [__WRD__];
const words = WRD.map(([text, s], i) => ({ text, s, e: i + 1 < WRD.length ? WRD[i + 1][1] : END + 1 }));
const TRANS = [{ t: 3.0, type: 'zoom' }, { t: 7.6, type: 'whip' }, { t: 10.3, type: 'zoom' }, { t: 13.0, type: 'sweep' }, { t: 15.8, type: 'zoom' }, { t: 19.3, type: 'whip' }, { t: 22.1, type: 'zoom' },
  { t: 25.7, type: 'sweep' }, { t: 29.05, type: 'zoom' }, { t: 32.2, type: 'sweep' }, { t: 35.96, type: 'zoom' }, { t: 40.35, type: 'zoomout' }, { t: 44.25, type: 'whip' }, { t: 47.7, type: 'zoomout' }];
const SHOTS = [[0, 3.0, S1], [3.0, 7.6, S2], [7.6, 10.3, S3], [10.3, 13.0, S4], [13.0, 15.8, S5], [15.8, 19.3, S6], [19.3, 22.1, S7], [22.1, 25.7, S8], [25.7, 29.05, S9],
  [29.05, 32.2, S10], [32.2, 35.96, S11], [35.96, 40.35, S12], [40.35, 44.25, S13], [44.25, 47.7, S14], [47.7, END + 0.01, S15]].map(([s, e, make]) => ({ s, e, make, shot: null }));
const grain = []; for (let i = 0; i < 4; i++) { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); const im = g.createImageData(256, 256); for (let j = 0; j < im.data.length; j += 4) { const v = Math.random() * 255; im.data[j] = im.data[j + 1] = im.data[j + 2] = v; im.data[j + 3] = 255; } g.putImageData(im, 0, 0); grain.push(ctx.createPattern(c, 'repeat')); }

function drawGL(t) {
  const src = renderer.domElement, D = 0.17;
  let tr = null, p = 0, side = 0;
  for (const c of TRANS) { const d = t - c.t; if (d >= -D && d < D) { tr = c; side = d < 0 ? -1 : 1; p = d < 0 ? (d + D) / D : 1 - d / D; } }
  if (!tr || p < 0.02) { ctx.globalAlpha = 1; ctx.drawImage(src, 0, 0); return; }
  const taps = 12, cx = RW / 2, cy = RH * 0.45;
  if (tr.type === 'zoom' || tr.type === 'zoomout') {
    const s = tr.type === 'zoom' ? (side < 0 ? 1 + 1.3 * p * p : 1 + 0.9 * p * p) : (side < 0 ? 1 - 0.45 * p * p : 1 + 0.9 * p * p);
    const spread = tr.type === 'zoom' || side > 0 ? 0.35 : -0.25;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, RW, RH);
    for (let i = 0; i < taps; i++) { const sc = s * (1 + (i / (taps - 1)) * spread * p); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(src, cx - cx * sc, cy - cy * sc, RW * sc, RH * sc); }
    ctx.globalAlpha = (tr.type === 'zoom' ? 0.35 : 0.2) * p * p * p; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, RW, RH);
  } else if (tr.type === 'sweep') {
    const off = side < 0 ? -p * p * RH * 0.5 : p * p * RH * 0.5;
    for (let i = 0; i < taps; i++) { const o = off + (i / (taps - 1) - 0.5) * p * RH * 0.22; ctx.globalAlpha = 1 / (i + 1); for (const w of [-RH, 0, RH]) ctx.drawImage(src, 0, o + w); }
  } else {
    const off = side < 0 ? -p * p * RW * 0.45 : p * p * RW * 0.45;
    for (let i = 0; i < taps; i++) { const o = off + (i / (taps - 1) - 0.5) * p * RW * 0.3; ctx.globalAlpha = 1 / (i + 1); for (const w of [-RW, 0, RW]) ctx.drawImage(src, o + w, 0); }
  }
  ctx.globalAlpha = 1;
}
function panel(x, y, w, h, s, col) { ctx.fillStyle = 'rgba(8,10,14,0.74)'; ctx.strokeStyle = col; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 26 * s); ctx.fill(); ctx.stroke(); }
function popIn(t, t0, t1) { const a = clamp((t - t0) / 0.18) * clamp((t1 - t) / 0.15); const sc = t - t0 < 0.18 ? lerp(0.6, 1.08, easeOut((t - t0) / 0.18)) : 1 + 0.08 * Math.max(0, 1 - (t - t0 - 0.18) / 0.12); return [a, sc]; }
function drawHUD(t) { const s = SCALE;
  if (t >= 2.3 && t < 2.95) { const [a, sc] = popIn(t, 2.3, 2.95); ctx.save(); ctx.globalAlpha = a; ctx.translate(RW * 0.3, RH * 0.2); ctx.rotate(-0.15); ctx.scale(sc, sc);
    ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#111'; ctx.lineWidth = 9 * s; ctx.beginPath(); for (let i = 0; i < 24; i++) { const r = (i % 2 ? 120 : 175) * s, an = i / 24 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * 1.25, Math.sin(an) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.font = `700 ${84 * s}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CLICK!', 0, 4 * s); ctx.restore(); }
  if (t >= 3.1 && t < 7.55) { const [a, sc] = popIn(t, 3.1, 7.55); const left = Math.max(0, Math.round(500 * (1 - ease(clamp((t - 3.3) / 4.0)))));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(RW / 2, 270 * s); ctx.scale(sc, sc); panel(0, 0, 560 * s, 250 * s, s, 'rgba(255,200,60,0.95)');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffc83c'; ctx.font = `700 ${40 * s}px Fredoka`; ctx.fillText('SUNLIGHT LEFT', 0, -72 * s);
    ctx.fillStyle = left < 60 ? '#ff4a4a' : '#ffffff'; ctx.font = `700 ${120 * s}px Fredoka`; ctx.fillText(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, 0, 30 * s); ctx.restore(); }
  if (t >= 7.75 && t < 10.2) { const [a, sc] = popIn(t, 7.75, 10.2); ctx.save(); ctx.globalAlpha = a; ctx.translate(RW / 2, 260 * s); ctx.scale(sc, sc); panel(0, 0, 620 * s, 200 * s, s, 'rgba(255,200,60,0.95)');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffc83c'; ctx.font = `700 ${40 * s}px Fredoka`; ctx.fillText('SUN  →  EARTH', 0, -50 * s);
    ctx.fillStyle = '#ffffff'; ctx.font = `700 ${84 * s}px Fredoka`; ctx.fillText('8 MIN 20 SEC', 0, 32 * s); ctx.restore(); }
  if (t >= 25.85 && t < 29.0) { const [a, sc] = popIn(t, 25.85, 29.0); const k = ease(clamp((t - 26.1) / 2.2)); const F = Math.round(lerp(59, -2, k)); const day = 1 + Math.min(6, Math.floor(k * 7));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(RW * 0.2, RH * 0.3); ctx.scale(sc, sc);
    ctx.fillStyle = '#f4f7fb'; ctx.strokeStyle = '#111'; ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.roundRect(-42 * s, -330 * s, 84 * s, 360 * s, 42 * s); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 60 * s, 72 * s, 0, 7); ctx.fill(); ctx.stroke();
    const top = lerp(-290, -40, k) * s; ctx.fillStyle = F <= 0 ? '#3aa0ff' : '#e0142c'; ctx.fillRect(-20 * s, top, 40 * s, 60 * s - top); ctx.beginPath(); ctx.arc(0, 60 * s, 52 * s, 0, 7); ctx.fill();
    ctx.strokeStyle = '#111'; ctx.lineWidth = 4 * s; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(42 * s, (-290 + i * 31) * s); ctx.lineTo(70 * s, (-290 + i * 31) * s); ctx.stroke(); }
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14 * s; ctx.strokeStyle = '#000'; ctx.font = `700 ${96 * s}px Fredoka`; const lab = `${F}°F`; ctx.strokeText(lab, 92 * s, top + 10 * s); ctx.fillStyle = F <= 0 ? '#9fd8ff' : '#ffffff'; ctx.fillText(lab, 92 * s, top + 10 * s); ctx.restore();
    ctx.save(); ctx.globalAlpha = a; ctx.translate(RW * 0.74, RH * 0.14); ctx.scale(sc, sc); ctx.rotate(0.06); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.roundRect(-150 * s, -120 * s, 300 * s, 250 * s, 20 * s); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0142c'; ctx.beginPath(); ctx.roundRect(-150 * s, -120 * s, 300 * s, 78 * s, [20 * s, 20 * s, 0, 0]); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = `700 ${46 * s}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DAY', 0, -80 * s);
    ctx.fillStyle = '#111'; ctx.font = `700 ${120 * s}px Fredoka`; ctx.fillText(String(day), 0, 48 * s); ctx.restore(); }
}
function drawCaption(t) {
  const w = words.find(w => t >= w.s && t < w.e); if (!w || t > 49.85) return;
  const age = t - w.s, sc = 1 + 0.16 * Math.max(0, 1 - age / 0.1), s = SCALE;
  ctx.save(); ctx.translate(RW / 2, RH * 0.62); ctx.scale(sc, sc);
  ctx.font = `700 ${100 * s}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14 * s; ctx.shadowOffsetY = 7 * s;
  ctx.lineWidth = 20 * s; ctx.strokeStyle = '#000'; ctx.strokeText(w.text, 0, 0);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = /^(sun|ghost|black|zero|gravity|moon|star|noon|fog|liquid|mirror)/i.test(w.text) ? '#ffd23a' : '#fff'; ctx.fillText(w.text, 0, 0); ctx.restore();
}
function drawFX(t) {
  if (t >= 11.55 && t < 11.7) { ctx.fillStyle = `rgba(0,0,0,${0.9 * (1 - (t - 11.55) / 0.15)})`; ctx.fillRect(0, 0, RW, RH); }
  if (t > 49.85) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - 49.85) / 0.4)})`; ctx.fillRect(0, 0, RW, RH); }
}
function post(t, fi) {
  const vg = ctx.createRadialGradient(RW / 2, RH / 2, RH * 0.3, RW / 2, RH / 2, RH * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, RW, RH);
  ctx.save(); ctx.globalAlpha = 0.03; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = grain[fi % 4]; ctx.fillRect(0, 0, RW, RH); ctx.restore();
}
function freeShot(sh) { if (!sh || !sh.shot) return; sh.shot.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of ms) m.dispose(); if (o.isLight && o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } });
  sh.shot = null; renderer.renderLists.dispose(); }
let curShot = null;
function getShot(t) {
  const sh = SHOTS.find(x => t >= x.s && t < x.e) || SHOTS[SHOTS.length - 1];
  if (curShot && curShot !== sh) freeShot(curShot);
  if (!sh.shot) { sh.shot = sh.make(); sh.shot.update(Math.max(sh.s + 0.001, Math.min(t, sh.e - 0.001))); renderer.compile(sh.shot.scene, sh.shot.camera); }
  curShot = sh; return sh.shot;
}
window.renderAt = (t, fi = 0) => {
  const S = getShot(t); S.update(t);
  renderPass.scene = S.scene; renderPass.camera = S.camera;
  [bloom.strength, bloom.radius, bloom.threshold] = S.bloom;
  composer.render();
  drawGL(t); post(t, fi); drawFX(t); drawHUD(t); drawCaption(t);
  return out.toDataURL('image/jpeg', 0.93);
};
(async () => { await document.fonts.load('700 100px Fredoka'); window.ready = true; })().catch(e => { window.err = String(e && e.stack || e); });
