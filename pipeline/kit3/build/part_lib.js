// ================================================================ shared set-building helpers (pipeline addition, used by every video)
const LIB = {};
const glassM = new THREE.MeshStandardMaterial({ color: 0x223a52, metalness: 0.6, roughness: 0.08, envMap: envTex, envMapIntensity: 1.2, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
const chromeM = new THREE.MeshStandardMaterial({ color: 0xdfe3ea, metalness: 1, roughness: 0.18, envMap: envTex, envMapIntensity: 1.1 });
const darkM = new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.6 });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };
const toonish = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o));
// camera keyframes: P/L = [[t,[x,y,z]],...]
function camK(cam, t, P, L, roll = 0) { const c = (K, i) => kf(t, K.map(([a, v]) => [a, v[i]])); cam.position.set(c(P, 0), c(P, 1), c(P, 2)); cam.lookAt(c(L, 0), c(L, 1), c(L, 2)); if (roll) cam.rotateZ(roll); }
// particle spray from moving emitters: emitters [{p:[x,y,z], dir:[x,y,z]}]
function makeSpray(scene, n, color, size = 9, opt = {}) {
  const pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: size * SCALE, sizeAttenuation: false, map: dotTex, color, transparent: true, opacity: opt.opacity ?? 0.95, depthWrite: false, blending: opt.add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  scene.add(pts); const R = rng(n + 3), seeds = Array.from({ length: n }, () => [R(), R(), R(), R()]); const g = opt.g ?? 4.9, up = opt.up ?? [2.5, 4.5], sp = opt.speed ?? [2, 4];
  return { pts, update(t, emitters, on = 1, life = 0.9) { for (let i = 0; i < n; i++) { const [a, b, c, d] = seeds[i]; const e = emitters[i % emitters.length];
    const age = ((t * 1.3 + a) % 1) * life; const vx = e.dir[0] * (sp[0] + sp[1] * b) + (c - 0.5) * (opt.spread || 0), vy = (e.dir[1] || 0) * (sp[0] + sp[1] * b) + up[0] + up[1] * c, vz = e.dir[2] * (sp[0] + sp[1] * b) + (d - 0.5) * (opt.spread ?? 2.5);
    const ok = on > d; pos.set(ok ? [e.p[0] + vx * age, e.p[1] + vy * age - g * age * age, e.p[2] + vz * age] : [0, -500, 0], i * 3); } geo.attributes.position.needsUpdate = true; } };
}
const glowPatch = (w, d, col, op = 0.85) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; };
// gradient sky dome: stops [[0,'#top'],[0.5,'#mid'],[1,'#bottom']]
function skyDome(scene, stops, r = 400) { const tex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })); scene.add(m); return m; }
// star field + soft nebula for space shots
function spaceSky(scene, seed = 1) {
  const neb = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#04050c'; g.fillRect(0, 0, w, h); const R = rng(seed);
    for (let i = 0; i < 14; i++) { const x = R() * w, y = h * (0.3 + R() * 0.4), r = 80 + R() * 220; const gr = g.createRadialGradient(x, y, 0, x, y, r); const c = [[80, 60, 160], [40, 90, 170], [150, 60, 120], [40, 120, 140]][i % 4];
      gr.addColorStop(0, `rgba(${c},0.22)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    for (let i = 0; i < 2600; i++) { const b = R(); g.fillStyle = `rgba(255,255,255,${0.25 + 0.75 * b * b})`; const s = b > 0.97 ? 2.2 : 1.1; g.fillRect(R() * w, R() * h, s, s); } });
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.MeshBasicMaterial({ map: neb, side: THREE.BackSide, fog: false })); scene.add(m); return m;
}
function sunLight(scene, pos, area = 12, color = 0xfff0d6, int = 2.6) { const s = new THREE.DirectionalLight(color, int); s.position.set(...pos); s.castShadow = true; s.shadow.mapSize.set(2048, 2048);
  Object.assign(s.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 0.5, far: 200 }); s.shadow.bias = -0.0005; s.shadow.radius = 4; scene.add(s); scene.add(s.target); return s; }
function newScene(fov = 46) { const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(fov, RW / RH, 0.05, 3000); return { scene, camera }; }
// standard shot wrapper: chars = [char,...]; fn(t) sets poses/camera
function shotW(scene, camera, chars, fn, bloom) { return { scene, camera, bloom: bloom || [0.22, 0.45, 1.5], update(t) { fn(t); chars.forEach(c => { if (c.autoTalk !== false) c.talking = c.talkOK !== false && speakerAt(t) === 'N'; c.update(t, camera); }); } }; }
// HUD helpers for tail.json "hud" (ctx, RW, RH, SCALE come from part_tail at call time)
function hudPop(t, t0, t1) { if (t < t0 || t >= t1) return null; const a = clamp((t - t0) / 0.12) * clamp((t1 - t) / 0.15); return [a, 1 + 0.25 * Math.max(0, 1 - (t - t0) / 0.18)]; }
function hudTag(t, t0, t1, top, big, col, x = 0.5, y = 0.15) { const p = hudPop(t, t0, t1); if (!p) return; const s = SCALE; ctx.save(); ctx.globalAlpha = p[0]; ctx.translate(RW * x, RH * y); ctx.scale(p[1], p[1]);
  ctx.font = `700 ${78 * s}px Fredoka`; const w = Math.max(440 * s, ctx.measureText(big).width + 100 * s); ctx.fillStyle = 'rgba(12,14,18,0.78)'; ctx.strokeStyle = col; ctx.lineWidth = 6 * s;
  ctx.beginPath(); ctx.roundRect(-w / 2, -95 * s, w, 190 * s, 26 * s); ctx.fill(); ctx.stroke(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.font = `700 ${38 * s}px Fredoka`; ctx.fillText(top, 0, -45 * s);
  ctx.fillStyle = '#fff'; ctx.font = `700 ${78 * s}px Fredoka`; ctx.fillText(big, 0, 30 * s); ctx.restore(); }
function hudBurst(t, t0, t1, txt, col, x = 0.5, y = 0.2) { const p = hudPop(t, t0, t1); if (!p) return; const s = SCALE; ctx.save(); ctx.globalAlpha = p[0]; ctx.translate(RW * x, RH * y); ctx.rotate(-0.1); ctx.scale(p[1], p[1]);
  ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#111'; ctx.lineWidth = 9 * s; ctx.beginPath(); for (let i = 0; i < 24; i++) { const r = (i % 2 ? 120 : 175) * s, an = i / 24 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * 1.35, Math.sin(an) * r * 0.8); }
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.font = `700 ${82 * s}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 6 * s); ctx.restore(); }
