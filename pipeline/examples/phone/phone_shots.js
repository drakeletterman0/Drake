
// ---------------------------------------------------------------- Q1 0 - 2.81  what if you shrank down inside your phone?
function Q1() { const W = bedroom(); const { scene, camera } = W; const ph = makePhone('lock'); ph.scale.setScalar(3); ph.position.set(4, 0, 0); scene.add(ph); shadowAll(ph);
  const you = makeChar(YOU, 1.7); you.group.position.set(0.5, 0, 31); scene.add(you.group); tintChar(you, 0.8); const sp = sparkle(scene, 40, new THREE.Color(1.6, 1.4, 0.6));
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { const k = ease(clamp((t - 1.4) / 0.9)); const sc = lerp(7, 0.6, k); you.group.scale.setScalar(sc); you.kind = t < 1.4 ? 'talk' : 'cheer'; you.expr = t < 1.4 ? 'raised' : t < 2.3 ? 'wow' : 'grin';
    sp.forEach(([s, a, r, q]) => { const p = clamp((t - 1.4 - q * 0.6) / 0.7); s.position.set(0.5 + Math.cos(a + t * 3) * (1 + r * 4) * (1 - p * 0.5), 1 + q * 10 * (1 - k), 31 + Math.sin(a + t * 3) * (1 + r * 4)); s.scale.setScalar(0.6 * (1 - p) + 0.1); s.material.opacity = p > 0 && p < 1 ? 1 - p : 0; });
    camGo(camera, t, [[0, [-34, 34, 84]], [1.4, [-20, 18, 62]], [2.81, [5, 2.0, 37]]], [[0, [2, 4, 8]], [1.4, [1, 6, 22]], [2.81, [2.4, 1.0, 25]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- Q2 2.81 - 4.6  slip through the charging port
function Q2() { const scene = new THREE.Scene(); const camera = newCam(55); scene.background = new THREE.Color(0x050608); scene.fog = new THREE.Fog(0x050608, 6, 40);
  scene.add(new THREE.HemisphereLight(0x9ab0d0, 0x202020, 0.9)); const pl = new THREE.PointLight(0x6ee7ff, 6, 30, 1.2); pl.position.set(0, 1.2, -22); scene.add(pl);
  const sh = new THREE.Shape(); const w = 4.2, h = 1.6, r = 0.8; sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r); sh.lineTo(w, h - r); sh.quadraticCurveTo(w, h, w - r, h); sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r); sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
  const tube = M(new THREE.ExtrudeGeometry(sh, { depth: 24, bevelEnabled: false, curveSegments: 12 }), toon('#8a8f9a', { side: THREE.BackSide }), 0, 1.6, -24); tube.userData.noInk = true; scene.add(tube);
  const tongue = M(BOX(5.2, 0.35, 22), toon('#2b2d33'), 0, 1.6, -12); scene.add(tongue); for (let i = 0; i < 12; i++) { const p = M(BOX(0.22, 0.04, 3), toon('#e8b84a', { emissive: new THREE.Color(0.25, 0.15, 0.02) }), -2.2 + i * 0.4, 1.8, -2.5); scene.add(p); const p2 = p.clone(); p2.position.y = 1.4; scene.add(p2); }
  const end = glowSprite(0x6ee7ff, 14, 1.0); end.position.set(0, 1.6, -24); scene.add(end); ink(tongue);
  const you = makeChar(YOU, 1.0); scene.add(you.group); tintChar(you, 0.8);
  return { scene, camera, bloom: [0.4, 0.45, 0.88], update(t) { const z = 2 - (t - 2.81) * 4.5; you.group.position.set(-0.6, 1.8 + (t < 3.15 ? (3.15 - t) * 2 : 0), z); you.kind = t < 3.15 ? 'reach' : 'walk'; you.expr = t < 3.5 ? 'wow' : 'smile';
    camGo(camera, t, [[2.81, [1.2, 2.6, 6.5]], [4.6, [0.8, 2.4, z + 3.6]]], [[2.81, [-0.4, 2.2, 0]], [4.6, [-0.4, 2.0, -6]]]); camera.position.z = Math.min(camera.position.z, z + 4.2); you.update(t, camera); } }; }
// ---------------------------------------------------------------- Q2b 4.6 - 6.81  ...into a glowing city
function Q2b() { const W = circuitCity(); const { scene, camera, you } = W; you.group.position.set(0, 0, 26);
  return { scene, camera, bloom: [0.55, 0.45, 0.82], update(t) { W.upd(t); you.kind = 'cheer'; you.expr = 'wow';
    camGo(camera, t, [[4.6, [1.5, 2.0, 30.5]], [6.81, [6, 22, 52]]], [[4.6, [0, 2.2, 22]], [6.81, [0, 2, -30]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- Q3 6.81 - 11.08  buildings are chips, streets are copper
function Q3() { const W = circuitCity({ fov: 48 }); const { scene, camera, you } = W; you.group.position.set(-1.6, 0, 14);
  return { scene, camera, bloom: [0.5, 0.45, 0.85], update(t) { W.upd(t); you.group.position.z = 14 - (t - 6.81) * 1.2; you.kind = t < 9.5 ? 'walk' : 'point'; you.expr = t < 8.5 ? 'raised' : 'grin';
    const z = you.group.position.z; camGo(camera, t, [[6.81, [-6, 4, z + 8]], [8.7, [-3, 3.4, z + 6]], [11.08, [3, 1.2, z + 5]]], [[6.81, [6, 3, z - 8]], [8.7, [-1, 2, z - 4]], [11.08, [-1.2, 0.2, z - 4]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- Q4 11.08 - 14.85  every road leads to the processor
function Q4() { const W = circuitCity({ fov: 50 }); const { scene, camera, you } = W; you.group.position.set(-1.2, 0, -26); const halo = glowSprite(0x6ee7ff, 50, 0.35); halo.position.set(0, 4, -60); scene.add(halo);
  return { scene, camera, bloom: [0.5, 0.45, 0.85], update(t) { W.upd(t); you.kind = 'point'; you.expr = t < 13.2 ? 'focus' : 'wow'; halo.material.opacity = 0.5 + 0.3 * Math.sin(t * 4);
    camGo(camera, t, [[11.08, [0, 40, 30]], [13.2, [8, 18, -8]], [14.85, [3, 4, -20]]], [[11.08, [0, 0, -40]], [13.2, [0, 2, -55]], [14.85, [-1, 2.6, -40]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- Q5 14.85 - 18.77  billions of tiny switches: transistors
function chipInterior(o = {}) { const scene = new THREE.Scene(); const camera = newCam(o.fov || 50); scene.background = new THREE.Color(0x0b0f22); scene.fog = new THREE.Fog(0x0b0f22, 18, 75);
  scene.add(new THREE.HemisphereLight(0x9ab0ff, 0x101830, 1.1)); const d = new THREE.DirectionalLight(0xffffff, 1.1); d.position.set(10, 20, 10); scene.add(d);
  const floor = M(new THREE.PlaneGeometry(400, 400), toon('#5a4a7a')); floor.rotation.x = -Math.PI / 2; floor.userData.noInk = true; scene.add(floor);
  const lines = new THREE.GridHelper(400, 300, 0x8a7ac8, 0x6a5aa0); lines.position.y = 0.01; scene.add(lines);
  const F = switchField(o.n || 56, 3); scene.add(F); const you = makeChar(YOU, 1.7); scene.add(you.group); tintChar(you, 0.85); return { scene, camera, F, you }; }
function Q5() { const W = chipInterior(); const { scene, camera, F, you } = W; you.group.position.set(0.65, 0, 6.5);
  return { scene, camera, bloom: [0.5, 0.45, 0.85], update(t) { F.userData.set(s => (s.ph > 0.5)); you.kind = t < 16.5 ? 'lookup2' : 'point'; you.expr = 'wow';
    camGo(camera, t, [[14.85, [2, 1.8, 12]], [18.77, [8, 9, 22]]], [[14.85, [0.6, 1.2, 4]], [18.77, [0, 0, -2]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- Q6 18.77 - 22.23  on and off, billions of times a second
function Q6() { const W = chipInterior(); const { scene, camera, F, you } = W; you.group.position.set(0.65, 0, 6.5);
  return { scene, camera, bloom: [0.5, 0.45, 0.85], update(t) { const sp = 2 + 30 * clamp((t - 19.2) / 2); F.userData.set(s => Math.sin(t * s.f * sp + s.ph * 40) > 0); you.kind = 'shiver'; you.expr = t < 20.4 ? 'wow' : 'nervous';
    camGo(camera, t, [[18.77, [-3, 2.6, 11]], [22.23, [-1.5, 1.6, 9.5]]], [[18.77, [0, 0.4, 2]], [22.23, [0.4, 1.0, 5]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- Q7 22.23 - 26.5  every photo, every video... is just switches flipping
const picPx = (() => { const c = document.createElement('canvas'); c.width = c.height = 56; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 56); gr.addColorStop(0, '#3a9df0'); gr.addColorStop(1, '#bfe6ff'); g.fillStyle = gr; g.fillRect(0, 0, 56, 56);
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(40, 14, 7, 0, 7); g.fill(); g.fillStyle = '#2e8a4a'; g.beginPath(); g.moveTo(0, 46); g.lineTo(16, 24); g.lineTo(30, 44); g.lineTo(42, 30); g.lineTo(56, 46); g.lineTo(56, 56); g.lineTo(0, 56); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(16, 24); g.lineTo(20, 29.5); g.lineTo(12, 29.5); g.fill();
  return g.getImageData(0, 0, 56, 56).data; })();
function Q7() { const W = chipInterior({ n: 56 }); const { scene, camera, F, you } = W; scene.fog.far = 400; you.group.position.set(0.65, 0, 40); const st = F.userData.st;
  F.userData.led.scale.set(1, 1, 1); const ledM = F.userData.led; ledM.geometry = new THREE.BoxGeometry(1.25, 0.2, 1.25); const col = new THREE.Color();
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { const k = clamp((t - 22.6) / 1.6); F.userData.set((s, i) => { const gi = i % 56, gj = Math.floor(i / 56); return Math.sin(t * 6 * s.f + s.ph * 30) > 0; });
    st.forEach((s, i) => { const gi = Math.floor(i / 56), gj = i % 56; const pi = ((55 - gj) * 56 + gi) * 4; const pix = col.setRGB(picPx[pi] / 255, picPx[pi + 1] / 255, picPx[pi + 2] / 255).convertSRGBToLinear(); const r = ((i * 7919) % 997) / 997; ledM.setColorAt(i, r < k ? pix : (Math.sin(t * 6 * s.f + s.ph * 30) > 0 ? col.setRGB(0.3, 0.9, 0.5) : col.setRGB(0.2, 0.05, 0.05))); });
    ledM.instanceColor.needsUpdate = true; const rot = new THREE.Quaternion(), m4 = new THREE.Matrix4(); st.forEach((s, i) => { m4.compose(new THREE.Vector3(s.x, 0.82, s.z), rot, new THREE.Vector3(1, 1, 1)); ledM.setMatrixAt(i, m4); }); ledM.instanceMatrix.needsUpdate = true;
    you.kind = 'point'; you.expr = 'wow'; const h = ease(clamp((t - 23.0) / 2.6)); camGo(camera, t, [[22.23, [2, 3, 46]], [26.5, [0, 85, 18]]], [[22.23, [0, 0.8, 30]], [26.5, [0, 0, 0.5]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- Q8 26.5 - 30.23  thousands of times thinner than a hair
const hairTex = canvasTex(512, 256, (c) => { c.fillStyle = '#8a5530'; c.fillRect(0, 0, 512, 256); c.strokeStyle = '#5e3a20'; c.lineWidth = 6; for (let x = -40; x < 560; x += 46) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 30, 128, x + 4, 256); c.stroke(); } c.globalAlpha = 0.45; c.fillStyle = '#e0b080'; c.fillRect(0, 50, 512, 22); }, { repeat: [12, 1] });
function Q8() { const W = chipInterior({ n: 44 }); const { scene, camera, F, you } = W; you.group.position.set(1.2, 0, 8); const hair = M(new THREE.CylinderGeometry(22, 22, 600, 64, 1, true), toon('#ffffff', { map: hairTex })); hair.rotation.set(0, 0.5, Math.PI / 2 - 0.25); hair.position.set(0, 24, -60); scene.fog.far = 220; scene.add(hair); ink(hair);
  return { scene, camera, bloom: [0.4, 0.45, 0.9], update(t) { F.userData.set(s => Math.sin(t * 8 * s.f + s.ph * 30) > 0); you.kind = t < 28.0 ? 'lookup2' : 'point'; you.expr = t < 28.0 ? 'wow' : 'grin';
    camGo(camera, t, [[26.5, [3, 1.4, 14]], [30.23, [12, 5, 34]]], [[26.5, [0.6, 3, 0]], [30.23, [0, 16, -40]]]); you.update(t, camera); } }; }
// fingertip
const printTex = canvasTex(512, 512, (c) => { c.fillStyle = '#f0b892'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#d4906a'; c.lineWidth = 7; for (let r = 18; r < 300; r += 20) { c.beginPath(); c.ellipse(256, 290, r * 0.75, r, 0, 0, 7); c.stroke(); } });
function finger() { const g = new THREE.Group(); const tip = M(new THREE.SphereGeometry(30, 48, 32), toon('#ffffff', { map: printTex })); tip.scale.set(1, 0.6, 1.25); g.add(tip); const shaft = M(new THREE.CylinderGeometry(30, 30, 140, 48), toon('#f0b892'), 0, 70, 0); g.add(shaft);
  const nail = M(new THREE.SphereGeometry(22, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), toon('#ffd8d0'), 0, 70, 0); nail.rotation.x = -Math.PI / 2; nail.position.set(0, 40, -28); g.add(nail); ink(g); return g; }
// ---------------------------------------------------------------- Q9 30.23 - 34.38  the sky lights up... someone touched the screen
function Q9() { const W = circuitCity({ fov: 56 }); const { scene, camera, you, glass, grid } = W; you.group.position.set(0, 0, 10); const f = finger(); scene.add(f); const flash = glowSprite(0xbfe8ff, 120, 0.9); flash.position.set(0, 72, -30); scene.add(flash);
  return { scene, camera, bloom: [0.5, 0.45, 0.85], update(t) { W.upd(t); const L = clamp((t - 30.8) / 0.4); glass.material.color.setRGB(0.04 + 0.5 * L, 0.07 + 0.6 * L, 0.16 + 0.75 * L); glass.material.opacity = 0.95 - 0.35 * L; grid.material.opacity = 0.35 + 0.4 * L;
    W.hemi.intensity = 1.2 + 0.8 * L; const fy = 105 - 30 * easeOut(clamp((t - 32.3) / 1.0)); f.position.set(0, fy, -30); f.visible = t > 32.0; flash.material.opacity = t > 33.2 ? 0.6 * clamp(1 - (t - 33.2) / 1.0) : 0;
    you.kind = 'lookup2'; you.expr = t < 31.0 ? 'neutral' : t < 33.0 ? 'wow' : 'scream'; camGo(camera, t, [[30.23, [3, 1.2, 17]], [34.38, [5, 0.8, 22]]], [[30.23, [0, 8, 0]], [34.38, [0, 30, -25]]]); shake(camera, t, 33.2, 33.8, 0.3); you.update(t, camera); } }; }
// ---------------------------------------------------------------- Q10 34.38 - 37.85  the glass feels the tiny electric charge
function Q10() { const scene = new THREE.Scene(); const camera = newCam(50); scene.background = new THREE.Color(0x07101f);
  const gridTex = canvasTex(1024, 1024, (c) => { c.fillStyle = '#0c1a33'; c.fillRect(0, 0, 1024, 1024); c.strokeStyle = '#2e6ac8'; c.lineWidth = 5; for (let i = 0; i <= 1024; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1024); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(1024, i); c.stroke(); } c.fillStyle = '#4a8aff'; for (let i = 0; i <= 1024; i += 64) for (let j = 0; j <= 1024; j += 64) { c.save(); c.translate(i, j); c.rotate(Math.PI / 4); c.fillRect(-10, -10, 20, 20); c.restore(); } });
  const gl = M(new THREE.PlaneGeometry(120, 120), new THREE.MeshBasicMaterial({ map: gridTex })); gl.rotation.x = Math.PI / 2; gl.position.y = 10; gl.userData.noInk = true; scene.add(gl);
  const f = finger(); f.position.set(0, 10 + 18, 0); f.scale.setScalar(1); scene.add(f); const fs = M(new THREE.CircleGeometry(24, 48), new THREE.MeshBasicMaterial({ color: 0xf0b892, transparent: true, opacity: 0.85 })); fs.rotation.x = Math.PI / 2; fs.position.y = 9.95; fs.scale.set(1, 1.25, 1); scene.add(fs);
  const rings = []; for (let i = 0; i < 5; i++) { const r = M(new THREE.TorusGeometry(1, 0.35, 8, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.9, 1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); r.rotation.x = Math.PI / 2; r.position.y = 9.8; r.userData.noInk = true; scene.add(r); rings.push(r); }
  const bolts = sparkle(scene, 50, new THREE.Color(0.8, 1.4, 2.0)); const glow = glowSprite(0x7ad0ff, 30, 0.15); glow.position.y = 9.6; scene.add(glow);
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { rings.forEach((r, i) => { const ph = ((t - 34.6) * 0.7 + i / 5) % 1; r.visible = t > 34.6; r.scale.setScalar(20 + ph * 45); r.material.opacity = (1 - ph) * 0.5; });
    bolts.forEach(([s, a, r, q]) => { const ph = (t * 2 + q) % 1; s.position.set(Math.cos(a) * (20 + r * 30), 9.7, Math.sin(a) * (20 + r * 30)); s.scale.setScalar(1 + ph * 2); s.material.opacity = t > 35 ? 1 - ph : 0; }); glow.material.opacity = 0.5 + 0.3 * Math.sin(t * 9);
    camGo(camera, t, [[34.38, [30, -30, 50]], [37.85, [18, -22, 34]]], [[34.38, [0, 10, 0]], [37.85, [0, 10, 0]]]); } }; }
// ---------------------------------------------------------------- Q11 37.85 - 41.46  a signal races to the processor
function Q11() { const W = circuitCity({ fov: 52 }); const { scene, camera, you } = W; you.group.position.set(-3.2, 0, -10); const sig = glowSprite(0x9af0ff, 8, 1.4); scene.add(sig); const core = M(new THREE.SphereGeometry(0.8, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.2, 2.4) })); scene.add(core);
  const trail = []; for (let i = 0; i < 24; i++) { const s = glowSprite(0x6ee7ff, 4 - i * 0.12, 0.7 - i * 0.025); scene.add(s); trail.push(s); }
  return { scene, camera, bloom: [0.6, 0.45, 0.82], update(t) { W.upd(t); const zz = (tt) => 60 - 120 * ease(clamp((tt - 38.2) / 2.6)); const z = zz(t); core.position.set(0, 0.8, z); sig.position.copy(core.position); trail.forEach((s, i) => s.position.set(0, 0.8, zz(t - (i + 1) * 0.02)));
    you.kind = t < 39.2 ? 'point' : 'shiver'; you.expr = t < 39.0 ? 'focus' : 'wow'; you.spin = Math.abs(z - (-10)) < 8 ? 0.4 : 0;
    camGo(camera, t, [[37.85, [-9, 3, 2]], [41.46, [-7, 6, -14]]], [[37.85, [0, 0.8, 30]], [39.3, [0, 0.8, -10]], [41.46, [0, 2, -60]]]); shake(camera, t, 39.3, 40.0, 0.2); you.update(t, camera); } }; }
// ---------------------------------------------------------------- Q12 41.46 - 44.15  the whole city starts to shake
function Q12() { const W = circuitCity({ fov: 50 }); const { scene, camera, you, city } = W; you.group.position.set(0, 0, 8); const dust = puffs(scene, 40, 0x8aa0c0); const base = city.children.map(c => c.position.clone());
  return { scene, camera, bloom: [0.5, 0.45, 0.85], update(t) { W.upd(t); const a = clamp((t - 41.8) / 0.6) * 0.5; city.children.forEach((c, i) => { c.position.y = base[i].y + Math.abs(Math.sin(t * 27 + i)) * a; c.rotation.z = Math.sin(t * 31 + i * 2) * a * 0.06; });
    dust.forEach(([s, aa, b, c]) => { const ph = (t * 0.4 + aa) % 1; s.position.set((b - 0.5) * 40, ph * 6, (c - 0.5) * 30); s.scale.setScalar(3 + ph * 5); s.material.opacity = 0.25 * clamp((t - 41.8) / 0.5) * Math.sin(ph * Math.PI); });
    you.group.position.y = Math.abs(Math.sin(t * 22)) * 0.25 * a * 2; you.kind = 'shiver'; you.expr = 'nervous'; camGo(camera, t, [[41.46, [4, 3, 18]], [44.15, [2, 2.2, 13]]], [[41.46, [0, 2, 0]], [44.15, [0, 1.4, 4]]]); shake(camera, t, 41.8, 44.4, 0.35); you.update(t, camera); } }; }
// speaker grille scene
const meshTex = canvasTex(512, 512, (c) => { c.fillStyle = '#9aa0ac'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#2b2d33'; for (let y = 0; y < 512; y += 32) for (let x = (y / 32) % 2 ? 16 : 0; x < 512; x += 32) { c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); } }, { repeat: [6, 6] });
const noteTex = canvasTex(128, 128, (c) => { c.fillStyle = '#ffd23a'; c.strokeStyle = '#111'; c.lineWidth = 8; c.font = '700 110px Fredoka'; c.textAlign = 'center'; c.strokeText('♪', 64, 104); c.fillText('♪', 64, 104); });
function speakerScene() { const scene = new THREE.Scene(); const camera = newCam(52); scene.background = new THREE.Color(0x0a1630); scene.fog = new THREE.Fog(0x0a1630, 30, 160);
  scene.add(new THREE.HemisphereLight(0x8fb8ff, 0x0a2a1a, 1.3)); const d = new THREE.DirectionalLight(0xffffff, 1.2); d.position.set(10, 30, 20); scene.add(d);
  const board = M(new THREE.PlaneGeometry(600, 600), toon('#ffffff', { map: pcbTex })); board.rotation.x = -Math.PI / 2; board.userData.noInk = true; scene.add(board);
  const housing = M(new THREE.CylinderGeometry(16, 17, 3, 64), toon('#2b2d33'), 0, 1.5, 0); scene.add(housing); const grille = M(new THREE.CylinderGeometry(14.5, 14.5, 0.4, 64), [toon('#6a707c'), toon('#ffffff', { map: meshTex }), toon('#6a707c')], 0, 3.1, 0); scene.add(grille);
  const ring = M(new THREE.TorusGeometry(15, 0.6, 10, 64), toon('#c9ccd4'), 0, 3.2, 0); ring.rotation.x = Math.PI / 2; scene.add(ring); ink(housing); ink(ring);
  const notes = []; for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex, transparent: true })); s.userData = { a: i / 16 * 6.28, ph: i / 16 }; scene.add(s); notes.push(s); }
  const waves = []; for (let i = 0; i < 4; i++) { const w = M(new THREE.TorusGeometry(1, 0.15, 8, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 0.9, 1.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); w.rotation.x = Math.PI / 2; w.userData.noInk = true; scene.add(w); waves.push(w); }
  const you = makeChar(YOU, 1.7); you.group.position.set(0, 3.3, 0); scene.add(you.group); tintChar(you, 0.86);
  return { scene, camera, grille, you, upd(t, amp) { grille.position.y = 3.1 + amp * 0.35 * Math.sin(t * 60); waves.forEach((w, i) => { const ph = (t * 1.5 + i / 4) % 1; w.position.y = 3.4; w.scale.setScalar(2 + ph * 30); w.material.opacity = amp * (1 - ph) * 0.8; });
    notes.forEach(s => { const u = s.userData; const ph = (t * 0.35 + u.ph) % 1; s.position.set(Math.cos(u.a + t * 0.3) * (6 + ph * 14), 4 + ph * 14, Math.sin(u.a + t * 0.3) * (6 + ph * 14)); s.scale.setScalar(2.2); s.material.opacity = amp > 0.05 ? Math.sin(ph * Math.PI) : 0; }); } }; }
// ---------------------------------------------------------------- Q13 44.15 - 47.62  the phone is ringing... you're standing on the speaker
function Q13() { const W = speakerScene(); const { scene, camera, you } = W;
  return { scene, camera, bloom: [0.5, 0.45, 0.85], update(t) { const amp = clamp((t - 44.4) / 0.5) * (0.6 + 0.4 * (Math.floor(t * 2) % 2)); W.upd(t, amp); you.group.position.y = 3.3 + Math.abs(Math.sin(t * 30)) * 0.25 * amp; you.kind = t < 46.3 ? 'shiver' : 'reach'; you.expr = t < 45.6 ? 'nervous' : t < 46.6 ? 'raised' : 'wow';
    camGo(camera, t, [[44.15, [0, 36, 30]], [46.0, [8, 14, 22]], [47.62, [3, 5.5, 9]]], [[44.15, [0, 0, 0]], [46.0, [0, 3, 0]], [47.62, [0, 4.4, 0]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- Q14 47.62 - 51.0  BOOM. the ringtone launches you out of the phone
function Q14() { const W = speakerScene(); const { scene, camera, you } = W; const shock = M(new THREE.TorusGeometry(1, 0.6, 8, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.6, 2.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); shock.rotation.x = Math.PI / 2; shock.position.y = 3.5; scene.add(shock);
  const flash = glowSprite(0xffffff, 40, 1.2); flash.position.set(0, 4, 0); scene.add(flash); const tunnel = glowSprite(0xfff0c0, 60, 0.0); scene.add(tunnel);
  return { scene, camera, bloom: [0.55, 0.45, 0.82], update(t) { const tb = 47.75; W.upd(t, t < tb ? 1 : 1.4); const d = Math.max(0, t - tb); shock.scale.setScalar(1 + d * 50); shock.material.opacity = clamp(1 - d / 0.8); flash.material.opacity = clamp(1 - d / 0.4) * (t > tb ? 1 : 0);
    const y = 3.3 + (t > tb ? 60 * easeOut(clamp(d / 3.0)) + d * 8 : 0); you.group.position.set(0, y, 0); you.spin = t > tb ? d * 9 : 0; you.kind = t > tb ? 'float' : 'reach'; you.expr = t > tb ? 'scream' : 'wow';
    tunnel.position.set(0, y + 30, 0); tunnel.material.opacity = clamp((t - 49.6) / 1.2) * 0.9;
    if (t < tb) camGo(camera, t, [[47.62, [3, 5.5, 9]], [tb, [3, 5.5, 9]]], [[47.62, [0, 4.4, 0]], [tb, [0, 4.4, 0]]]); else { camera.position.set(4, y + 7 + d * 2, 9 + d * 2); camera.lookAt(0, y - 2, 0); } shake(camera, t, tb, tb + 1.0, 0.6); you.update(t, camera); } }; }
// ---------------------------------------------------------------- Q15 51.0 - END  kicked out... by a ringtone
function Q15() { const W = bedroom(); const { scene, camera } = W; const ph = makePhone('call'); ph.scale.setScalar(3); ph.position.set(4, 0, 0); scene.add(ph); shadowAll(ph);
  const you = makeChar(YOU, 1.7); you.group.scale.setScalar(0.6); you.group.position.set(-0.5, 0, 29); scene.add(you.group); tintChar(you, 0.8); const stars = []; for (let i = 0; i < 5; i++) { const s = M(new THREE.OctahedronGeometry(0.12, 0), toon('#ffd23a')); scene.add(s); stars.push(s); }
  const notes = []; for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex, transparent: true })); s.userData = { ph: i / 8 }; scene.add(s); notes.push(s); }
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { const vib = Math.floor(t * 2.5) % 2 ? 0.25 : 0; ph.position.x = 4 + Math.sin(t * 70) * vib; ph.rotation.y = Math.sin(t * 55) * vib * 0.02;
    const land = 51.35; const dy = t < land ? 12 * (1 - easeIn((t - 51.0) / (land - 51.0))) : Math.abs(Math.sin((t - land) * 8)) * 0.4 * Math.exp(-(t - land) * 4); you.group.position.y = dy; you.kind = t < land ? 'float' : t < 52.6 ? 'relax' : 'shrug'; you.expr = t < land ? 'scream' : t < 52.6 ? 'sideeye' : 'smug'; you.spin = t < land ? (t - 51) * 6 : 0;
    stars.forEach((s, i) => { const a = t * 4 + i * 1.256; s.visible = t > land && t < 52.6; s.position.set(-0.5 + Math.cos(a) * 0.45, 1.25, 29 + Math.sin(a) * 0.45); s.rotation.y = t * 5; });
    notes.forEach(s => { const p = (t * 0.4 + s.userData.ph) % 1; s.position.set(4 + (s.userData.ph - 0.5) * 30, 3 + p * 12, 2 + Math.sin(p * 6 + s.userData.ph * 9) * 4); s.scale.setScalar(2.5); s.material.opacity = Math.sin(p * Math.PI); });
    camGo(camera, t, [[51.0, [0.2, 3.0, 35]], [54.3, [1.2, 6.5, 40]]], [[51.0, [-0.4, 1.8, 24]], [54.3, [0.2, 1.4, 18]]]); you.update(t, camera); } }; }
