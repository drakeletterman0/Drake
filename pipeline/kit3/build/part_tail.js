
// ================================================================ captions, transitions, overlays, timeline
const WRD = [['In', .11], ['1969,', .30], ['three', 1.64], ['astronauts', 1.95], ['flew', 2.61], ['to', 2.85], ['the', 2.98], ['Moon', 3.10], ['on', 3.61], ['Apollo', 3.75], ['10.', 4.0],
  ['Their', 4.83], ['job?', 5.05], ['A', 5.74], ['full', 5.99], ['dress', 6.25], ['rehearsal', 6.55], ['for', 7.15], ['the', 7.30], ['Moon', 7.40], ['landing.', 7.62],
  ['They', 8.44], ['dropped', 8.62], ['to', 8.95], ['within', 9.07], ['nine', 9.40], ['miles', 9.70], ['of', 10.05], ['the', 10.17], ['lunar', 10.28], ['surface.', 10.6],
  ["Everything", 11.68], ["was", 12.42], ["going", 12.68], ["perfectly.", 12.93], ["Until", 14.03], ["one", 14.33], ["of", 14.51], ["them", 14.7], ["looked", 14.88], ["up…", 15.18], ["and", 15.88], ["froze.", 16.3],
  ["Floating", 17.18], ["right", 17.56], ["in", 17.79], ["front", 18.02], ["of", 18.25], ["his", 18.49], ["face…", 18.72], ["was", 19.38], ["a", 19.59], ["poop.", 19.81], ["Not", 20.48], ["in", 20.69], ["a", 20.89], ["bag.", 21.09],
  ["Not", 21.55], ["in", 21.73], ["a", 21.91], ["toilet.", 22.09], ["Just…", 22.72], ["drifting.", 23.5], ["\"Quick,", 24.47], ["hand", 25.02], ["me", 25.18], ["a", 25.34], ["napkin,\"", 25.5], ["he", 26.04], ["said.", 26.23],
  ["Then", 26.83], ["the", 27.11], ["questions", 27.39], ["started.", 27.85], ["\"Who", 28.74], ["did", 29.03], ["this?\"", 29.32], ["Nobody", 30.02], ["answered.", 30.41], ["\"Wasn't", 31.15], ["me.\"", 31.46],
  ["\"Definitely", 32.09], ["wasn't", 32.82], ["me.\"", 33.02], ["And", 33.69], ["then…", 33.97], ["it", 34.61], ["happened", 34.79], ["again.", 35.2], ["A", 35.84], ["second", 36.07], ["one", 36.44], ["floated", 36.68], ["by.", 37.05],
  ["All", 37.72], ["three", 37.95], ["of", 38.18], ["them", 38.41], ["swore", 38.65], ["they", 38.88], ["were", 39.11], ["innocent.", 39.34], ["And", 40.23], ["Mission", 40.46], ["Control", 40.83], ["in", 41.2], ["Houston", 41.43],
  ["recorded", 41.8], ["every", 42.32], ["word.", 42.83], ["To", 43.46], ["this", 43.69], ["day,", 43.92], ["nobody", 44.43], ["has", 44.98], ["ever", 45.23], ["confessed.", 45.63], ["Three", 46.59], ["men.", 46.88],
  ["One", 47.55], ["tiny", 47.82], ["capsule.", 48.27], ["Zero", 49.17], ["suspects.", 49.76], ["It's", 50.64], ["the", 50.88], ["greatest", 51.12], ["unsolved", 51.51], ["mystery", 52.05], ["in", 52.6], ["space", 52.84], ["history.", 53.08]];
const words = WRD.map(([text, s], i) => ({ text, s, e: i + 1 < WRD.length ? WRD[i + 1][1] : END + 1 }));
const TRANS = [{ t: 1.64, type: 'zoom' }, { t: 4.55, type: 'sweep' }, { t: 8.2, type: 'zoom' }, { t: 11.7, type: 'zoom' }, { t: 14.0, type: 'whip' }, { t: 17.15, type: 'zoom' }, { t: 20.45, type: 'whip' },
  { t: 24.45, type: 'zoom' }, { t: 26.8, type: 'sweep' }, { t: 30.0, type: 'whip' }, { t: 33.65, type: 'zoom' }, { t: 37.7, type: 'sweep' }, { t: 40.2, type: 'zoom' }, { t: 43.45, type: 'whip' }, { t: 46.55, type: 'zoom' }, { t: 50.6, type: 'zoomout' }];
const SHOTS = [
  [0, 1.64, () => shot1()], [1.64, 4.55, () => getS2()], [4.55, 8.2, () => shot3()], [8.2, 11.7, () => shot4()],
  [11.7, 14.0, shotA], [14.0, 17.15, shotB], [17.15, 20.45, shotC], [20.45, 24.45, shotD], [24.45, 26.8, shotE], [26.8, 30.0, shotF], [30.0, 33.65, shotG], [33.65, 37.7, shotH],
  [37.7, 40.2, () => lineupShot()], [40.2, 43.45, () => shot3('tape')], [43.45, 46.55, corkShot('K')], [46.55, 50.6, corkShot('L')], [50.6, END + 0.01, () => finaleShot()]].map(([s, e, make]) => ({ s, e, make, shot: null }));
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
function drawHUD(t) {
  if (t < 8.45 || t >= 11.7) return; const lt = t - 8.45; const s = SCALE;
  const a = clamp(lt / 0.2); const pop = 1 + 0.25 * Math.max(0, 1 - Math.abs(t - 9.65) / 0.15);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(RW / 2, 250 * s); ctx.scale(pop, pop);
  const v = lerp(69, 9, easeOut(clamp(lt / 1.2)));
  ctx.fillStyle = 'rgba(8,10,14,0.72)'; ctx.strokeStyle = 'rgba(255,180,58,0.9)'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.roundRect(-270 * s, -120 * s, 540 * s, 225 * s, 24 * s); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffb43a'; ctx.font = `700 ${40 * s}px Fredoka`; ctx.fillText('ALTITUDE', 0, -62 * s);
  const landed = t >= 9.65; const flash = landed && Math.floor((t - 9.65) * 5) % 2 === 0;
  ctx.fillStyle = landed ? (flash ? '#ff4a4a' : '#ffffff') : '#ffffff'; ctx.font = `bold ${104 * s}px monospace`;
  ctx.fillText(landed ? '9 MI' : `${v.toFixed(1)} MI`, 0, 38 * s);
  ctx.fillStyle = '#ffb43a'; ctx.font = `bold ${30 * s}px monospace`; ctx.fillText(landed ? '≈ 47,000 FT' : 'DESCENDING ▼', 0, 86 * s);
  ctx.restore();
}
function drawCaption(t) {
  const w = words.find(w => t >= w.s && t < w.e); if (!w) return;
  const age = t - w.s, sc = 1 + 0.16 * Math.max(0, 1 - age / 0.1), s = SCALE;
  ctx.save(); ctx.translate(RW / 2, RH * 0.6); ctx.scale(sc, sc);
  ctx.font = `700 ${100 * s}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14 * s; ctx.shadowOffsetY = 7 * s;
  ctx.lineWidth = 20 * s; ctx.strokeStyle = '#000'; ctx.strokeText(w.text, 0, 0);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = '#fff'; ctx.fillText(w.text, 0, 0); ctx.restore();
}
function drawFX(t) {
  // freeze-frame tint on "froze"
  if (t >= 15.88 && t < 17.1) { const k = t - 15.88; ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = 0.75; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, RW, RH); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(150,190,255,1)'; ctx.globalAlpha = 0.5; ctx.fillRect(0, 0, RW, RH); ctx.restore();
    if (k < 0.1) { ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - k / 0.1)})`; ctx.fillRect(0, 0, RW, RH); } }
  // mugshot camera flashes
  for (const f of [38.15, 38.83, 39.51]) { const k = t - f; if (k >= 0 && k < 0.18) { ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - k / 0.18)})`; ctx.fillRect(0, 0, RW, RH); } }
  // UNSOLVED stamp
  const sk = t - 52.84; if (sk >= 0) { const s = SCALE, sc = sk < 0.1 ? lerp(2.6, 0.95, sk / 0.1) : sk < 0.18 ? lerp(0.95, 1, (sk - 0.1) / 0.08) : 1;
    ctx.save(); ctx.translate(RW / 2, RH * 0.3); ctx.rotate(-0.16); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sk / 0.05);
    ctx.strokeStyle = '#e0142c'; ctx.lineWidth = 16 * s; ctx.beginPath(); ctx.roundRect(-400 * s, -110 * s, 800 * s, 220 * s, 26 * s); ctx.stroke();
    ctx.fillStyle = '#e0142c'; ctx.font = `700 ${150 * s}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('UNSOLVED', 0, 4 * s); ctx.restore(); }
  // fade out
  if (t > 53.5) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - 53.5) / 0.38)})`; ctx.fillRect(0, 0, RW, RH); }
}
function post(t, fi) {
  const vg = ctx.createRadialGradient(RW / 2, RH / 2, RH * 0.3, RW / 2, RH / 2, RH * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, RW, RH);
  ctx.save(); ctx.globalAlpha = 0.03; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = grain[fi % 4]; ctx.fillRect(0, 0, RW, RH); ctx.restore();
}
function getShot(t) {
  const sh = SHOTS.find(x => t >= x.s && t < x.e) || SHOTS[SHOTS.length - 1];
  if (!sh.shot) { sh.shot = sh.make(); sh.shot.update(sh.s + 0.001); renderer.compile(sh.shot.scene, sh.shot.camera); }
  return sh.shot;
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
