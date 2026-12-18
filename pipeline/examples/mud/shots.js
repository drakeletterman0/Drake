// ================================================================ "I let the air out of my tires" — sets, trucks, shots
// ---------- textures (built once)
const mudTex = pixelTex(512, 512, (x, y, p) => { const n = fbm(x / 70, y / 70, 3, 5), m = fbm(x / 12, y / 12, 9, 3), wet = clamp((fbm(x / 40, y / 40, 17, 4) - 0.52) * 5);
  const v = 0.55 + 0.4 * n + 0.2 * (m - 0.5); p[0] = (104 * v) * (1 - 0.35 * wet); p[1] = (72 * v) * (1 - 0.35 * wet); p[2] = (44 * v) * (1 - 0.25 * wet); }, { repeat: [14, 14] });
const grassTex = pixelTex(512, 512, (x, y, p) => { const n = fbm(x / 50, y / 50, 5, 5), m = hash(x, y, 2); const v = 0.6 + 0.45 * n + 0.18 * (m - 0.5);
  p[0] = 70 * v; p[1] = 120 * v; p[2] = 48 * v; }, { repeat: [24, 24] });
const snowTex = pixelTex(512, 512, (x, y, p) => { const n = fbm(x / 60, y / 60, 8, 5), m = hash(x, y, 4) > 0.985 ? 1 : 0; const v = 0.86 + 0.12 * n + 0.1 * m;
  p[0] = 236 * v; p[1] = 242 * v; p[2] = 255 * Math.min(1, v + 0.04); }, { repeat: [10, 10] });
const treadTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#1e1f22'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a3c42';
  for (let x = -40; x < w + 40; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 18, 0); g.lineTo(x + 34, h / 2); g.lineTo(x + 18, h); g.lineTo(x, h); g.lineTo(x + 16, h / 2); g.closePath(); g.fill(); }
  g.fillStyle = 'rgba(110,78,44,0.55)'; const R = rng(3); for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(R() * w, R() * h, 3 + R() * 9, 0, 7); g.fill(); } });
const sideTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#232428'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#3d3f45'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
  g.fillStyle = '#bfc4cc'; g.beginPath(); g.arc(128, 128, 70, 0, 7); g.fill(); g.fillStyle = '#8a9099'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.arc(128 + Math.cos(a) * 42, 128 + Math.sin(a) * 42, 13, 0, 7); g.fill(); }
  g.fillStyle = '#e6e9ee'; g.beginPath(); g.arc(128, 128, 20, 0, 7); g.fill(); g.fillStyle = 'rgba(110,78,44,0.6)'; const R = rng(8); for (let i = 0; i < 26; i++) { const a = R() * 7, r = 80 + R() * 45; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 4 + R() * 9, 0, 7); g.fill(); } });
function paintTex(col, opts = {}) { return canvasTex(512, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.18)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.12)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (opts.stripe) { g.fillStyle = opts.stripe; g.fillRect(0, h * 0.42, w, h * 0.1); }
  if (opts.text) { g.fillStyle = '#1d1d22'; g.font = '700 92px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(opts.text, w / 2, h * 0.3); }
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.strokeRect(w * 0.3, 10, w * 0.36, h * 0.8); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(w * 0.6, h * 0.45, 26, 8);
  if (opts.mud) { const R = rng(opts.mud); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${90 + R() * 30},${60 + R() * 20},${34 + R() * 10},${0.5 + R() * 0.4})`; g.beginPath(); g.ellipse(R() * w, h - Math.pow(R(), 2) * h * 0.55, 3 + R() * 12, 2 + R() * 8, R() * 3, 0, 7); g.fill(); } } }); }
const skyTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4f8fd6'); gr.addColorStop(0.45, '#9cc8ee'); gr.addColorStop(0.52, '#e8f1f6'); gr.addColorStop(1, '#a9b98a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const glassM = new THREE.MeshStandardMaterial({ color: 0x223a52, metalness: 0.6, roughness: 0.08, envMap: envTex, envMapIntensity: 1.2, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
const chromeM = new THREE.MeshStandardMaterial({ color: 0xdfe3ea, metalness: 1, roughness: 0.18, envMap: envTex, envMapIntensity: 1.1 });
const darkM = new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.6 });
const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };

// ---------- wheel: tire that can go flat and spin
function makeWheel(r = 0.48, wdt = 0.42) {
  const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin);
  const tm = new THREE.MeshStandardMaterial({ map: treadTex, roughness: 0.85 }), sm = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.6, metalness: 0.2, envMap: envTex, envMapIntensity: 0.4 });
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, wdt, 36, 1, true), tm); tire.rotation.x = Math.PI / 2; tire.castShadow = true; spin.add(tire);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CircleGeometry(r, 36), sm); c.position.z = s * wdt / 2; if (s < 0) c.rotation.y = Math.PI; spin.add(c); }
  return { g, spin, r, setFlat(k) { const sy = 1 - 0.3 * k; g.scale.set(1 + 0.18 * k, sy, 1 + 0.14 * k); g.position.y = this.baseY - r * (1 - sy); }, baseY: r };
}
// ---------- pickup (hero) and tow truck (mocker)
function makeTruck(kind) {
  const tow = kind === 'tow', T = new THREE.Group(), L = tow ? 6.2 : 5.2, W = tow ? 2.2 : 2.0, r = tow ? 0.56 : 0.48;
  const col = tow ? '#f2b822' : '#2f7f86';
  const paint = new THREE.MeshStandardMaterial({ map: paintTex(col, tow ? { stripe: '#f4f4f6', text: 'TOW' } : { mud: 7 }), metalness: tow ? 0.35 : 0.15, roughness: tow ? 0.22 : 0.5, envMap: envTex, envMapIntensity: tow ? 0.9 : 0.4 });
  const plainPaint = new THREE.MeshStandardMaterial({ color: col, metalness: tow ? 0.35 : 0.15, roughness: tow ? 0.22 : 0.5, envMap: envTex, envMapIntensity: tow ? 0.9 : 0.4 });
  const cx = tow ? 0.9 : 0.3; // cab x
  T.add(box(L - 0.3, 0.55, W - 0.1, paint, 0, r + 0.42, 0));                                  // lower body
  T.add(box(1.5, 0.5, W - 0.1, plainPaint, cx + 1.6, r + 0.9, 0));                           // hood
  // cab greenhouse: door panels + pillars + roof so a driver can be seen through the glass
  const cab = new THREE.Group(); cab.position.set(cx, 0, 0); T.add(cab); const cy0 = r + 0.7, cy1 = cy0 + 0.82;
  for (const s of [-1, 1]) cab.add(box(1.7, 0.42, 0.06, paint, 0, cy0 + 0.0, s * (W / 2 - 0.08)));
  cab.add(box(0.06, 0.42, W - 0.1, plainPaint, -0.85, cy0, 0));
  for (const [x, z] of [[-0.82, 1], [-0.82, -1], [0.8, 1], [0.8, -1]]) cab.add(box(0.09, 0.82, 0.09, plainPaint, x, cy0 + 0.62, z * (W / 2 - 0.1)));
  cab.add(box(1.8, 0.09, W - 0.05, plainPaint, -0.02, cy1 + 0.22, 0));
  for (const s of [-1, 1]) { const gs = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.7), glassM); gs.position.set(0, cy0 + 0.6, s * (W / 2 - 0.08)); cab.add(gs); }
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.25, 0.78), glassM); ws.position.set(0.84, cy0 + 0.6, 0); ws.rotation.y = Math.PI / 2; ws.rotation.x = 0; cab.add(ws);
  const bw = ws.clone(); bw.position.x = -0.84; cab.add(bw);
  cab.add(box(0.5, 0.36, W - 0.4, darkM, 0.3, cy0 - 0.02, 0)); // dash / seat mass inside
  // bed
  const bx = tow ? -1.7 : -1.55, bl = tow ? 2.6 : 2.0;
  for (const s of [-1, 1]) T.add(box(bl, 0.5, 0.08, paint, bx, r + 0.92, s * (W / 2 - 0.06)));
  T.add(box(0.08, 0.5, W - 0.1, plainPaint, bx - bl / 2, r + 0.92, 0));
  // grille, lights, bumpers
  const front = L / 2 - 0.12;
  T.add(box(0.08, 0.36, W - 0.6, darkM, front + 0.02, r + 0.86, 0));
  for (let i = 0; i < 5; i++) T.add(box(0.1, 0.03, W - 0.62, chromeM, front + 0.05, r + 0.72 + i * 0.07, 0));
  const hl = new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff2c0, emissiveIntensity: 1.4 });
  for (const s of [-1, 1]) T.add(box(0.08, 0.18, 0.3, hl, front + 0.05, r + 0.9, s * (W / 2 - 0.28)));
  T.add(box(0.2, 0.2, W + 0.05, chromeM, L / 2 - 0.02, r + 0.25, 0)); T.add(box(0.2, 0.2, W + 0.05, chromeM, -L / 2 + 0.02, r + 0.25, 0));
  const tl = new THREE.MeshStandardMaterial({ color: 0xc8202a, emissive: 0x801010, emissiveIntensity: 0.8 });
  for (const s of [-1, 1]) T.add(box(0.06, 0.24, 0.16, tl, -L / 2 + 0.12, r + 0.86, s * (W / 2 - 0.15)));
  // fender flares over the wheels
  const wx = tow ? [L / 2 - 1.15, -L / 2 + 1.0] : [1.65, -1.65];
  for (const x of wx) for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.12, r + 0.12, 0.2, 20, 1, true, -Math.PI / 2, Math.PI), darkM); f.rotation.x = Math.PI / 2; f.position.set(x, r + 0.05, s * (W / 2 + 0.02)); f.castShadow = true; T.add(f); }
  // mirrors, antenna, extras
  for (const s of [-1, 1]) T.add(box(0.1, 0.18, 0.12, darkM, cx + 0.7, cy0 + 0.35, s * (W / 2 + 0.12)));
  if (tow) {
    const lb = new THREE.Group(); lb.position.set(cx, cy1 + 0.32, 0); T.add(lb);
    lb.add(box(0.3, 0.1, W - 0.4, darkM, 0, 0, 0));
    const red = new THREE.MeshStandardMaterial({ color: 0xff3030, emissive: 0xff2020, emissiveIntensity: 1.2 }), amb = new THREE.MeshStandardMaterial({ color: 0xffaa20, emissive: 0xff9a10, emissiveIntensity: 1.2 });
    for (let i = 0; i < 4; i++) lb.add(box(0.26, 0.14, 0.34, i % 2 ? amb : red, 0, 0.1, -0.6 + i * 0.4));
    T.userData.bar = lb;
    // boom + cable + hook
    const boom = box(2.4, 0.22, 0.26, chromeM, -1.6, r + 1.9, 0); boom.rotation.z = 0.42; T.add(boom);
    T.add(box(0.4, 0.9, 0.5, darkM, -0.7, r + 1.4, 0));
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1), darkM); cable.position.set(-2.66, r + 1.95, 0); T.add(cable);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 20, Math.PI * 1.4), chromeM); hook.position.set(-2.66, r + 1.32, 0); hook.rotation.z = 2.6; T.add(hook);
    T.add(box(1.0, 0.36, 0.5, chromeM, -1.3, r + 0.95, W / 2 + 0.02)); // toolbox
  } else {
    // spare tire + cooler + shovel in the bed
    const sp = makeWheel(0.36, 0.26); sp.g.rotation.x = Math.PI / 2; sp.g.position.set(-1.25, r + 0.86, 0.3); T.add(sp.g);
    T.add(box(0.6, 0.36, 0.42, new THREE.MeshStandardMaterial({ color: 0xd8443b, roughness: 0.5 }), -2.05, r + 0.85, -0.45));
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.0), darkM); ant.position.set(cx + 1.0, cy1 + 0.2, -W / 2 + 0.1); T.add(ant);
    T.add(box(1.4, 0.06, 1.1, chromeM, cx - 0.1, cy1 + 0.3, 0)); // roof rack
  }
  const wheels = [];
  for (const [x, s] of [[wx[0], 1], [wx[1], 1], [wx[1], -1], [wx[0], -1]]) { const wh = makeWheel(r, tow ? 0.46 : 0.42); wh.g.position.set(x, r, s * (W / 2 - 0.12)); T.add(wh.g); wheels.push(wh); }
  T.traverse(m => { if (m.isMesh && m.material !== glassM) m.castShadow = true; });
  return { g: T, wheels, r, L, W, cab, setFlat(ks) { wheels.forEach((w, i) => w.setFlat(ks[i] || 0)); }, roll(a) { wheels.forEach(w => { w.spin.rotation.z = -a; }); } };
}
// tire flatness through the story: [front-near, rear-near, rear-far, front-far]
function flats(t) { const k = (a, b) => ease((t - a) / (b - a)); return [k(20.9, 22.6), k(26.25, 26.9), k(27.55, 28.2), k(32.4, 33.6)]; }

// ---------- mud spray particles (from moving points)
function makeSpray(scene, n, color, size = 9) {
  const pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: size * SCALE, sizeAttenuation: false, map: dotTex, color, transparent: true, opacity: 0.95, depthWrite: false })); scene.add(pts); const R = rng(n + 3), seeds = Array.from({ length: n }, () => [R(), R(), R(), R()]);
  return { pts, update(t, emitters, on = 1, life = 0.9) { for (let i = 0; i < n; i++) { const [a, b, c, d] = seeds[i]; const e = emitters[i % emitters.length];
    const age = ((t * 1.3 + a) % 1) * life; const vx = e.dir[0] * (2 + 4 * b), vy = 2.5 + 4.5 * c, vz = e.dir[2] * (2 + 4 * b) + (d - 0.5) * 2.5;
    const ok = on > d; pos.set(ok ? [e.p[0] + vx * age, e.p[1] + vy * age - 4.9 * age * age, e.p[2] + vz * age] : [0, -50, 0], i * 3); } geo.attributes.position.needsUpdate = true; } };
}

// ---------- the muddy back road
function mudWorld(o = {}) {
  const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(o.fov || 46, RW / RH, 0.05, 600);
  scene.fog = new THREE.Fog(0xcfe0ea, 40, 190);
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })));
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; grass.receiveShadow = true; scene.add(grass);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 9), new THREE.MeshStandardMaterial({ map: mudTex, roughness: 0.75, metalness: 0.05, envMap: envTex, envMapIntensity: 0.25 })); road.rotation.x = -Math.PI / 2; road.receiveShadow = true; scene.add(road);
  // ruts and shiny puddles
  const pud = new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: 0.08, metalness: 0.3, envMap: envTex, envMapIntensity: 0.9 });
  const R = rng(12);
  for (let i = 0; i < 40; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.4 + R() * 1.4, 24), pud); p.rotation.x = -Math.PI / 2; p.scale.set(1.6 + R(), 1, 1); p.position.set((R() - 0.5) * 120, 0.012, (R() - 0.5) * 7); p.receiveShadow = true; scene.add(p); }
  for (const z of [-1.0, 1.0]) { const rut = new THREE.Mesh(new THREE.PlaneGeometry(400, 0.5), new THREE.MeshStandardMaterial({ color: 0x3e2b19, roughness: 0.4, metalness: 0.1, envMap: envTex, envMapIntensity: 0.5 })); rut.rotation.x = -Math.PI / 2; rut.position.set(0, 0.008, z); rut.receiveShadow = true; scene.add(rut); }
  // mud clods along the edges
  const clodM = new THREE.MeshStandardMaterial({ color: 0x5c4128, roughness: 0.9, flatShading: true });
  for (let i = 0; i < 160; i++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 + R() * 0.28, 0), clodM); c.position.set((R() - 0.5) * 90, 0, (R() < 0.5 ? -1 : 1) * (3.6 + R() * 1.6)); c.scale.y = 0.5; c.castShadow = c.receiveShadow = true; scene.add(c); }
  // pines, bushes, fence, hills
  const trunkM = new THREE.MeshStandardMaterial({ color: 0x5a3b22, roughness: 0.9 }); const pineM = [0x2f6b3a, 0x3a7d44, 0x285c33].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true }));
  for (let i = 0; i < 120; i++) { const side = R() < 0.5 ? -1 : 1, x = (R() - 0.5) * 160, z = side * (9 + Math.pow(R(), 1.3) * 70); const s = 0.8 + R() * 1.6; const tr = new THREE.Group();
    tr.add(box(0.3 * s, 1.4 * s, 0.3 * s, trunkM, 0, 0.7 * s, 0)); for (let k = 0; k < 3; k++) { const cone = new THREE.Mesh(new THREE.ConeGeometry((1.6 - k * 0.4) * s, (1.9 - k * 0.3) * s, 8), pineM[(i + k) % 3]); cone.position.y = (1.6 + k * 1.05) * s; cone.castShadow = true; tr.add(cone); }
    tr.position.set(x, 0, z); scene.add(tr); }
  const bushM = new THREE.MeshStandardMaterial({ color: 0x4f8a3a, roughness: 0.9, flatShading: true });
  for (let i = 0; i < 70; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4 + R() * 0.7, 0), bushM); b.position.set((R() - 0.5) * 120, 0.2, (R() < 0.5 ? -1 : 1) * (5.4 + R() * 3)); b.scale.y = 0.7; b.castShadow = true; scene.add(b); }
  const postM = new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 0.9 });
  for (let x = -60; x <= 60; x += 3.2) { scene.add(box(0.14, 1.2, 0.14, postM, x, 0.6, -6.2)); }
  for (const y of [0.55, 0.95]) { const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 120), darkM); wire.rotation.z = Math.PI / 2; wire.position.set(0, y, -6.2); scene.add(wire); }
  const hillM = new THREE.MeshStandardMaterial({ color: 0x6f9a5a, roughness: 1, flatShading: true });
  for (const [x, z, s] of [[-80, -150, 60], [40, -170, 80], [140, -130, 50], [-160, -120, 55], [90, 160, 70], [-70, 170, 60]]) { const h = new THREE.Mesh(new THREE.SphereGeometry(s, 12, 8), hillM); h.scale.y = 0.35; h.position.set(x, -2, z); scene.add(h); }
  const sign = new THREE.Group(); sign.add(box(0.12, 1.8, 0.12, postM, 0, 0.9, 0)); const st = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshStandardMaterial({ map: canvasTex(256, 160, g => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#1d1d22'; g.lineWidth = 10; g.strokeRect(6, 6, 244, 148); g.fillStyle = '#1d1d22'; g.font = '700 52px Fredoka'; g.textAlign = 'center'; g.fillText('MUD', 128, 70); g.font = '700 34px Fredoka'; g.fillText('NEXT 9 MI', 128, 122); }) })); st.position.set(0, 1.7, 0.07); sign.add(st); sign.position.set(-14, 0, -5); sign.rotation.y = 0.3; scene.add(sign);
  // light
  const sun = new THREE.DirectionalLight(0xfff0d6, 2.6); sun.position.set(-8, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.5, far: 60 }); sun.shadow.bias = -0.0005; sun.shadow.radius = 4; scene.add(sun); scene.add(sun.target);
  scene.add(new THREE.HemisphereLight(0xdfeeff, 0x6a5a3a, 1.15));
  const W = { scene, camera, sun };
  W.pickup = makeTruck('pickup'); W.pickup.g.position.set(0, -0.22, 0); scene.add(W.pickup.g);
  W.tow = makeTruck('tow'); W.tow.g.position.set(-9.5, 0, 0.2); scene.add(W.tow.g); W.tow.g.visible = o.tow !== false;
  W.hero = makeChar(TRUCKER, 1.6); W.hero.group.position.set(1.4, 0, 1.75); scene.add(W.hero.group);
  W.mock = makeChar(TOWGUY, 1.7); W.mock.group.position.set(-6.6, 0, 2.0); scene.add(W.mock.group); W.mock.group.visible = o.mock !== false;
  W.spray = makeSpray(scene, 520, new THREE.Color(0.34, 0.23, 0.13), 26);
  W.followSun = (x, z) => { sun.position.set(x - 8, 14, z + 9); sun.target.position.set(x, 0, z); };
  return W;
}
function camK(cam, t, P, L, roll = 0) { const c = (K, i) => kf(t, K.map(([a, v]) => [a, v[i]])); cam.position.set(c(P, 0), c(P, 1), c(P, 2)); cam.lookAt(c(L, 0), c(L, 1), c(L, 2)); if (roll) cam.rotateZ(roll); }
function shotOf(W, bloom, fn) { return { scene: W.scene, camera: W.camera, bloom: bloom || [0.22, 0.45, 1.3], update(t) { W.pickup.setFlat(flats(t)); fn(t); lipSync(t, W.hero, W.mock); W.hero.update(t, W.camera); W.mock.update(t, W.camera); } }; }

// ================================================================ SHOTS
// 1 HOOK 0-3.0: hero at the front tire, gauge on the valve, tire sagging
function M1() { const W = mudWorld({ mock: false }); W.hero.group.position.set(1.4, 0, 1.55);
  return shotOf(W, null, t => { W.pickup.setFlat([0.15 + 0.25 * ease(t / 3), 0, 0, 0]); W.hero.kind = 'reach'; W.hero.expr = 'focus';
    W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[0, [3.4, 0.9, 4.2]], [3, [2.7, 0.85, 3.6]]], [[0, [1.5, 0.75, 1.1]], [3, [1.5, 0.8, 1.2]]], 0.03); }); }
// 2 SETUP 3.0-5.0: wide — truck sunk on the muddy back road
function M2() { const W = mudWorld({ mock: false }); W.tow.g.visible = false; W.hero.group.position.set(2.6, 0, 2.2);
  return shotOf(W, null, t => { W.hero.kind = 'shrug'; W.hero.expr = 'sideeye'; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[3, [9, 4.2, 12]], [5, [7, 3.2, 10]]], [[3, [0, 0.9, 0]], [5, [0.5, 1.0, 0.5]]]); }); }
// 3 SETUP 5.0-7.6: hit the gas — wheels spin, mud flies, truck digs deeper
function M3() { const W = mudWorld({ mock: false }); W.tow.g.visible = false; W.hero.group.visible = false; const drv = makeChar(TRUCKER, 1.12); W.pickup.cab.add(drv.group); drv.group.position.set(-0.2, 0.85, 0);
  return { scene: W.scene, camera: W.camera, bloom: [0.22, 0.45, 1.3], update(t) { W.pickup.setFlat([0, 0, 0, 0]); W.pickup.roll(t * 22); W.pickup.g.position.y = -0.22 - 0.12 * ease((t - 5) / 2.6); W.pickup.g.position.x = 0.04 * S_(t * 31);
    const ws = W.pickup.wheels.map(w => { const p = new THREE.Vector3(); w.g.getWorldPosition(p); return { p: [p.x - 0.3, 0.1, p.z + 0.2 * Math.sign(p.z)], dir: [-1, 0, Math.sign(p.z) * 0.3] }; }); W.spray.update(t, ws, 1, 0.8);
    drv.kind = 'type'; drv.expr = 'nervous'; drv.talking = false; drv.update(t, W.camera);
    camK(W.camera, t, [[5, [3.6, 1.2, 6.2]], [7.6, [2.8, 1.0, 5.2]]], [[5, [-0.8, 0.8, 0.5]], [7.6, [-0.8, 0.7, 0.5]]], -0.03 + 0.01 * S_(t * 40)); } }; }
// 4 SETUP 7.6-10.1: shiny tow truck rolls up behind
function M4() { const W = mudWorld({}); W.hero.group.position.set(-1.6, 0, 1.9);
  return shotOf(W, [0.35, 0.5, 1.1], t => { const k = easeOut((t - 7.6) / 2.0); W.tow.g.position.x = lerp(-30, -9.5, k); W.tow.roll(W.tow.g.position.x / 0.56); W.mock.group.visible = false;
    W.hero.kind = 'idle'; W.hero.expr = t < 8.8 ? 'sideeye' : 'raised'; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[7.6, [-1.0, 1.2, 7.5]], [10.1, [-3.0, 1.4, 7.0]]], [[7.6, [-6.0, 1.2, 0]], [10.1, [-6.5, 1.3, 0.5]]]); }); }
// 5 SETUP 10.1-12.4: driver hops out — "three hundred bucks"
function M5() { const W = mudWorld({}); W.mock.group.position.set(-6.4, 0, 2.1); W.hero.group.visible = false;
  return shotOf(W, [0.3, 0.5, 1.1], t => { W.mock.kind = 'swear'; W.mock.expr = 'smug'; TOWGUY.signText = '$300'; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[10.1, [-4.9, 1.35, 5.4]], [12.4, [-5.3, 1.3, 4.8]]], [[10.1, [-6.4, 1.15, 2.1]], [12.4, [-6.4, 1.15, 2.1]]]); }); }
// 6 SETUP 12.4-15.0: "no thanks" — pulls out the tire gauge
function M6() { const W = mudWorld({}); W.hero.group.position.set(1.2, 0, 2.0);
  return shotOf(W, null, t => { W.hero.kind = t < 13.4 ? 'hips' : 'point'; W.hero.expr = t < 13.4 ? 'smug' : 'confident'; W.mock.kind = 'swear'; W.mock.expr = 'raised'; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[12.4, [2.6, 1.2, 5.4]], [15, [2.1, 1.15, 4.4]]], [[12.4, [1.0, 1.05, 1.8]], [15, [1.1, 1.05, 1.9]]]); }); }
// 7 MOCKER 15.0-18.4: "Brilliant. You're stuck, so you're giving yourself flat tires?"
function M7() { const W = mudWorld({}); W.mock.group.position.set(-4.6, 0, 2.2); W.hero.group.position.set(1.2, 0, 2.0);
  return shotOf(W, [0.3, 0.5, 1.1], t => { W.mock.kind = t < 16.6 ? 'shrug' : 'accuse'; W.mock.expr = t < 16.6 ? 'smug' : 'sideeye'; W.hero.kind = 'idle'; W.hero.expr = 'neutral'; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[15, [-2.8, 1.35, 5.2]], [18.4, [-3.4, 1.35, 4.2]]], [[15, [-4.6, 1.2, 2.2]], [18.4, [-4.6, 1.2, 2.2]]]); }); }
// 8 MOCKER 18.4-20.8: hero stays calm, presses the valve
function M8() { const W = mudWorld({}); W.hero.group.position.set(1.4, 0, 1.55); W.mock.group.position.set(-4.6, 0, 2.2);
  return shotOf(W, null, t => { W.hero.kind = 'reach'; W.hero.expr = t < 19.6 ? 'sideeye' : 'smug'; W.mock.kind = 'hips'; W.mock.expr = 'smug'; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[18.4, [3.0, 1.05, 4.6]], [20.8, [2.5, 0.95, 3.8]]], [[18.4, [1.4, 0.95, 1.4]], [20.8, [1.5, 0.85, 1.2]]]); }); }
// 9 ESCALATE 1 20.8-23.8: PSSSST — first tire sags and squishes wide (close on the tire)
function M9() { const W = mudWorld({}); W.hero.group.position.set(2.55, 0, 1.75); W.mock.group.visible = false; const puff = makeSpray(W.scene, 60, new THREE.Color(0.95, 0.97, 1.0), 6);
  return shotOf(W, null, t => { W.hero.kind = 'reach'; W.hero.expr = 'smug'; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    const p = new THREE.Vector3(); W.pickup.wheels[0].g.getWorldPosition(p); puff.update(t * 0.6, [{ p: [p.x + 0.15, p.y + 0.25, p.z + 0.3], dir: [0.4, 0, 1] }], t < 23 ? 1 : 0, 0.35);
    camK(W.camera, t, [[20.8, [2.5, 0.85, 5.4]], [23.8, [2.4, 0.75, 4.8]]], [[20.8, [2.05, 0.6, 1.2]], [23.8, [2.05, 0.55, 1.2]]]); }); }
// 10 ESCALATE 1 23.8-26.2: tow guy laughs so hard he snorts
function M10() { const W = mudWorld({}); W.mock.group.position.set(-4.6, 0, 2.2); W.hero.group.visible = false;
  return shotOf(W, [0.3, 0.5, 1.1], t => { W.mock.kind = 'belly'; W.mock.expr = 'laugh'; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[23.8, [-3.6, 1.25, 4.9]], [26.2, [-3.9, 1.2, 4.2]]], [[23.8, [-4.6, 1.1, 2.2]], [26.2, [-4.6, 1.1, 2.2]]], 0.04 * S_(t * 9)); }); }
// 11 ESCALATE 2 26.2-28.3: the second tire… the third (dolly along the truck)
function M11() { const W = mudWorld({}); W.hero.group.position.set(-0.6, 0, 2.2); W.mock.group.visible = false;
  return shotOf(W, null, t => { W.hero.kind = 'reach'; W.hero.expr = 'focus'; W.hero.group.position.x = kf(t, [[26.2, -0.7], [27.2, -0.6], [27.6, -0.2]]); W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[26.2, [-0.8, 0.9, 4.6]], [27.3, [-0.6, 1.2, 4.8]], [28.3, [-3.6, 2.2, -4.2]]], [[26.2, [-1.6, 0.4, 1]], [27.3, [-1.6, 0.4, 0.5]], [28.3, [-1.6, 0.4, -1]]]); }); }
// 12 MOCKER 28.3-30.4: "Need me to tow your brain out too?"
function M12() { const W = mudWorld({}); W.mock.group.position.set(-4.6, 0, 2.2); W.hero.group.visible = false;
  return shotOf(W, [0.3, 0.5, 1.1], t => { W.mock.kind = 'scratch'; W.mock.expr = 'smug'; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[28.3, [-5.6, 1.3, 4.4]], [30.4, [-5.2, 1.3, 3.9]]], [[28.3, [-4.6, 1.15, 2.2]], [30.4, [-4.6, 1.15, 2.2]]]); }); }
// lawn chair with a soda
function lawnChair() { const g = new THREE.Group(); const fr = new THREE.MeshStandardMaterial({ color: 0xc9ccd1, metalness: 0.8, roughness: 0.3, envMap: envTex }), web = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#2f8f6a' : '#f4f1e8'; c.fillRect(i * 16, 0, 16, h); } }), side: THREE.DoubleSide });
  const seat = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.6), web); seat.rotation.x = -Math.PI / 2 + 0.15; seat.position.set(0, 0.42, 0); g.add(seat);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), web); back.position.set(0, 0.8, -0.38); back.rotation.x = -0.35; g.add(back);
  for (const x of [-0.4, 0.4]) for (const z of [-0.3, 0.3]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6), fr); l.position.set(x, 0.3, z); l.rotation.x = z > 0 ? 0.3 : -0.3; g.add(l); }
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.17, 16), new THREE.MeshStandardMaterial({ color: 0xc8202a, metalness: 0.7, roughness: 0.3, envMap: envTex })); can.position.set(0.55, 0.09, 0.2); g.add(can);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
// 13 ESCALATE 2 30.4-32.2: he pulls up a lawn chair to watch
function M13() { const W = mudWorld({}); const ch = lawnChair(); ch.position.set(-4.7, 0, 2.2); ch.rotation.y = 0.5; ch.scale.setScalar(1.25); W.scene.add(ch); W.mock.group.position.set(-4.6, 0.0, 2.85); W.hero.group.visible = false;
  return shotOf(W, [0.3, 0.5, 1.1], t => { W.mock.kind = 'relax'; W.mock.expr = 'smug'; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[30.4, [-2.2, 1.6, 6.8]], [32.2, [-2.8, 1.5, 6.0]]], [[30.4, [-4.2, 0.9, 2.4]], [32.2, [-4.3, 0.9, 2.5]]]); }); }
// 14 ESCALATE 3 32.2-35.0: fourth tire — the truck looks like it's melting
function M14() { const W = mudWorld({}); const ch = lawnChair(); ch.position.set(-4.7, 0, 2.2); ch.rotation.y = 0.5; ch.scale.setScalar(1.25); W.scene.add(ch); W.mock.group.position.set(-4.6, 0.0, 2.85); W.hero.group.position.set(1.8, 0, 2.0);
  return shotOf(W, null, t => { W.mock.kind = 'relax'; W.mock.expr = 'grin'; W.hero.kind = 'hips'; W.hero.expr = 'smug'; W.pickup.g.position.y = -0.22 - 0.06 * ease((t - 32.4) / 1.2); W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[32.2, [5.5, 2.6, 8.5]], [35, [4.2, 1.6, 7.0]]], [[32.2, [-0.6, 0.6, 0.5]], [35, [-0.4, 0.6, 0.6]]]); }); }
// 15 ESCALATE 3 35.0-37.6: "Oh look, the price just doubled, mate!"
function M15() { const W = mudWorld({}); W.mock.group.position.set(-4.6, 0, 2.2); W.hero.group.visible = false;
  return shotOf(W, [0.3, 0.5, 1.1], t => { W.mock.kind = 'swear'; W.mock.expr = t < 36 ? 'grin' : 'smug'; TOWGUY.signText = t < 35.9 ? '$300' : '$600'; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[35, [-3.6, 1.2, 5.0]], [37.6, [-3.9, 1.3, 4.2]]], [[35, [-4.6, 1.2, 2.2]], [37.6, [-4.6, 1.2, 2.2]]]); }); }

// ---------- snowy field for the "YOU SEE" part
function snowWorld() {
  const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(44, RW / RH, 0.05, 600); scene.fog = new THREE.Fog(0xe2ecf6, 30, 160);
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6f9fd6'); gr.addColorStop(0.5, '#dfeaf6'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), side: THREE.BackSide, fog: false })));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ map: snowTex, roughness: 0.8 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const R = rng(22), trunkM = new THREE.MeshStandardMaterial({ color: 0x5a3b22 }), pine = new THREE.MeshStandardMaterial({ color: 0x2a5a3a, flatShading: true }), cap = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, flatShading: true });
  for (let i = 0; i < 90; i++) { const x = (R() - 0.5) * 120, z = -6 - Math.pow(R(), 1.2) * 80; if (Math.abs(x) < 3 && z > -9) continue; const s = 0.8 + R() * 1.5, tr = new THREE.Group(); tr.add(box(0.3 * s, 1.2 * s, 0.3 * s, trunkM, 0, 0.6 * s, 0));
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry((1.5 - k * 0.4) * s, (1.8 - k * 0.3) * s, 8), pine); c.position.y = (1.5 + k * 1.0) * s; c.castShadow = true; tr.add(c); const sc = new THREE.Mesh(new THREE.ConeGeometry((0.9 - k * 0.25) * s, 0.6 * s, 8), cap); sc.position.y = (2.0 + k * 1.0) * s; tr.add(sc); }
    tr.position.set(x, 0, z); scene.add(tr); }
  for (let i = 0; i < 60; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.3 + R() * 1.2, 10, 6), new THREE.MeshStandardMaterial({ map: snowTex, roughness: 0.9 })); d.scale.y = 0.35; d.position.set((R() - 0.5) * 60, 0, -3 - R() * 30); d.receiveShadow = true; scene.add(d); }
  const sun = new THREE.DirectionalLight(0xfff4e6, 2.2); sun.position.set(-6, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); sun.shadow.radius = 4; scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xeaf2ff, 0x9aa6c8, 1.25));
  const flakes = makeSpray(scene, 1, new THREE.Color(1, 1, 1), 1); flakes.pts.visible = false;
  const N = 400, pp = new Float32Array(N * 3), R2 = rng(4); for (let i = 0; i < N; i++) pp.set([(R2() - 0.5) * 16, R2() * 8, -R2() * 14 + 4], i * 3); const base = pp.slice();
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); scene.add(new THREE.Points(fg, new THREE.PointsMaterial({ size: 7 * SCALE, sizeAttenuation: false, map: dotTex, color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false })));
  const hero = makeChar(TRUCKER, 1.6); scene.add(hero.group);
  return { scene, camera, hero, snow(t) { for (let i = 0; i < N; i++) { pp[i * 3] = base[i * 3] + 0.3 * S_(t * 0.8 + i); pp[i * 3 + 1] = ((base[i * 3 + 1] - t * 0.9) % 8 + 8) % 8; } fg.attributes.position.needsUpdate = true; } };
}
const glowPatch = (w, d, col) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; };
// 16 YOU SEE 37.6-43.85: sneakers on snow — all the weight on one tiny spot, you sink
function M16() { const S = snowWorld(); const crater = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.5, 24), new THREE.MeshStandardMaterial({ color: 0xd8e2f0 })); crater.rotation.x = -Math.PI / 2; crater.position.y = 0.01; S.scene.add(crater);
  const spot = glowPatch(0.5, 0.25, new THREE.Color(2.2, 0.5, 0.3)); spot.position.y = 0.02; S.scene.add(spot);
  return { scene: S.scene, camera: S.camera, bloom: [0.35, 0.5, 1.0], update(t) { S.snow(t); const k = ease((t - 40.9) / 2.6); S.hero.group.position.y = -0.95 * k; S.hero.kind = t < 40.9 ? 'point' : 'reach'; S.hero.expr = t < 40.9 ? 'confident' : 'scream';
    spot.material.opacity = t > 40.8 ? 0.4 + 0.4 * S_(t * 10) ** 2 : 0; S.hero.talking = speakerAt(t) === 'N'; S.hero.update(t, S.camera);
    camK(S.camera, t, [[37.6, [0, 1.4, 4.4]], [40.9, [0.3, 1.2, 3.8]], [43.85, [0.5, 0.85, 3.1]]], [[37.6, [0, 1.0, 0]], [40.9, [0, 0.8, 0]], [43.85, [0, 0.4, 0]]]); } }; }
// 17 YOU SEE 43.85-46.9: let the air out — it squishes wide, like a snowshoe
function snowshoe() { const g = new THREE.Group(); const fr = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 32), new THREE.MeshStandardMaterial({ color: 0x8a5a2a })); fr.rotation.x = Math.PI / 2; fr.scale.set(0.6, 1.4, 1); g.add(fr);
  const web = new THREE.Mesh(new THREE.CircleGeometry(0.41, 32), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (c) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, 128, 128); c.strokeStyle = '#c8a06a'; c.lineWidth = 4; for (let i = 0; i < 128; i += 14) { c.beginPath(); c.moveTo(i, 0); c.lineTo(128, 128 - i); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(128 - i, 128); c.stroke(); } }), transparent: true, alphaTest: 0.3 }));
  web.rotation.x = -Math.PI / 2; web.scale.set(0.6, 1.4, 1); g.add(web); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function M17() { const S = snowWorld(); const shoes = [-0.22, 0.22].map(x => { const s = snowshoe(); s.position.set(x, 0.03, -0.3); S.scene.add(s); return s; });
  const spot = glowPatch(1.2, 1.4, new THREE.Color(0.4, 1.6, 0.8)); spot.position.set(0, 0.015, -0.3); S.scene.add(spot);
  return { scene: S.scene, camera: S.camera, bloom: [0.35, 0.5, 1.0], update(t) { S.snow(t); S.hero.group.position.y = 0.05; S.hero.kind = 'hips'; S.hero.expr = 'smug'; spot.material.opacity = 0.25 + 0.2 * S_(t * 6) ** 2;
    S.hero.talking = speakerAt(t) === 'N'; S.hero.update(t, S.camera); shoes.forEach(s => s.rotation.y = 0);
    camK(S.camera, t, [[43.85, [0.8, 1.9, 4.6]], [46.9, [-0.6, 1.6, 4.2]]], [[43.85, [0, 0.7, 0]], [46.9, [0, 0.75, 0]]]); } }; }
// 18 YOU SEE 46.9-49.7: more rubber touching the mud = way more grip (hard vs aired-down tire)
function M18() { const W = mudWorld({ mock: false }); W.tow.g.visible = false; W.pickup.g.visible = false; W.hero.group.position.set(0, 0, 0.6);
  const hard = makeWheel(0.6, 0.5), soft = makeWheel(0.6, 0.5); hard.g.position.set(-1.0, 0.6, -0.4); soft.g.position.set(1.0, 0.6, -0.4); W.scene.add(hard.g, soft.g); soft.baseY = 0.6; soft.setFlat(1); hard.g.rotation.y = soft.g.rotation.y = 0.25;
  const pa = glowPatch(0.25, 0.5, new THREE.Color(2.0, 0.5, 0.3)); pa.position.set(-1.0, 0.02, -0.4); const pb = glowPatch(0.9, 0.62, new THREE.Color(0.4, 1.8, 0.7)); pb.position.set(1.0, 0.02, -0.4); W.scene.add(pa, pb);
  return shotOf(W, [0.35, 0.5, 1.0], t => { W.hero.kind = 'shrug'; W.hero.expr = 'confident'; pa.material.opacity = pb.material.opacity = 0.5 + 0.35 * S_(t * 7) ** 2; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[46.9, [0, 2.6, 8.4]], [49.7, [0, 2.3, 7.8]]], [[46.9, [0, 0.6, 0]], [49.7, [0, 0.65, 0]]]); }); }
// 19 PAYOFF 49.7-51.8: he climbs in and gently presses the gas (through the windshield)
function M19() { const W = mudWorld({}); W.hero.group.visible = false; W.mock.group.position.set(-4.6, 0, 2.2); const drv = makeChar(TRUCKER, 1.12); W.pickup.cab.add(drv.group); drv.group.position.set(-0.25, 0.85, 0.25); setFov(W.camera, 30);
  return { scene: W.scene, camera: W.camera, bloom: [0.22, 0.45, 1.3], update(t) { W.pickup.setFlat([1, 1, 1, 1]); W.pickup.g.position.y = -0.28; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    drv.kind = 'type'; drv.expr = 'focus'; drv.talking = speakerAt(t) === 'N'; drv.update(t, W.camera); W.mock.update(t, W.camera);
    camK(W.camera, t, [[49.7, [7.4, 2.15, 0.9]], [51.8, [6.6, 2.05, 0.7]]], [[49.7, [0.6, 1.45, 0.15]], [51.8, [0.6, 1.45, 0.2]]]); } }; }
// 20 PAYOFF 51.8-53.8: the truck crawls right up out of the mud
function M20() { const W = mudWorld({}); W.hero.group.visible = false; W.mock.group.position.set(-4.6, 0, 2.2); const drv = makeChar(TRUCKER, 1.12); W.pickup.cab.add(drv.group); drv.group.position.set(-0.25, 0.85, 0.25);
  return { scene: W.scene, camera: W.camera, bloom: [0.22, 0.45, 1.3], update(t) { const k = ease((t - 52.0) / 1.8); W.pickup.setFlat([1, 1, 1, 1]); W.pickup.g.position.set(3.2 * k, -0.28 + 0.24 * k, 0); W.pickup.roll(3.2 * k / 0.48);
    W.mock.kind = 'relax'; W.mock.expr = 'wow'; drv.kind = 'cheer'; drv.expr = 'grin'; drv.talking = false; drv.update(t, W.camera); W.mock.update(t, W.camera); W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[51.8, [1.2, 0.9, 7.8]], [53.8, [3.0, 1.0, 8.2]]], [[51.8, [0.5, 0.7, 0]], [53.8, [2.6, 0.8, 0]]]); } }; }
// 21 PAYOFF 53.8-57.6: every tire flings a wave of mud all over the shiny tow truck (and him)
function M21() { const W = mudWorld({}); W.hero.group.visible = false; W.mock.group.position.set(-5.2, 0, 2.2); const drv = makeChar(TRUCKER, 1.12); W.pickup.cab.add(drv.group); drv.group.position.set(-0.25, 0.85, 0.25);
  const splat = new THREE.MeshStandardMaterial({ color: 0x5a3f24, roughness: 0.6 }); const blobs = []; const R = rng(30);
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06 + R() * 0.1, 8, 6), splat); b.scale.z = 0.25; b.position.set(-9.5 + 3.12, 0.65 + R() * 1.0, -1 + R() * 2.2); b.rotation.y = Math.PI / 2; b.userData.t = 54.4 + R() * 1.6; W.scene.add(b); blobs.push(b); }
  const big = makeSpray(W.scene, 220, new THREE.Color(0.3, 0.2, 0.11), 46);
  return { scene: W.scene, camera: W.camera, bloom: [0.3, 0.5, 1.1], update(t) { const k = (t - 53.8); W.pickup.setFlat([1, 1, 1, 1]); W.pickup.g.position.set(-0.6 + k * 0.7, -0.04, 0); W.pickup.roll(t * 18);
    const ws = W.pickup.wheels.map(w => { const p = new THREE.Vector3(); w.g.getWorldPosition(p); return { p: [p.x - 0.4, 0.3, p.z], dir: [-1.6, 0, Math.sign(p.z) * 0.15] }; }); W.spray.update(t, ws, t < 57 ? 1 : 0.4, 1.4); big.update(t + 0.37, ws, t < 56.6 ? 1 : 0, 1.3);
    blobs.forEach(b => { b.visible = t > b.userData.t; }); TOWGUY.muddy = t > 55.2; W.mock.kind = t < 55.2 ? 'relax' : 'frozen'; W.mock.expr = t < 55.2 ? 'wow' : 'disgust'; W.mock.group.position.y = 0;
    drv.kind = 'cheer'; drv.expr = 'laugh'; drv.talking = false; drv.update(t, W.camera); W.mock.update(t, W.camera);
    camK(W.camera, t, [[53.8, [-0.6, 1.3, 5.2]], [57.6, [-1.6, 1.3, 4.9]]], [[53.8, [-6.0, 1.2, 1.2]], [57.6, [-6.2, 1.2, 1.4]]]); } }; }
// 22 PAYOFF 57.6-59.7: he jumps in to chase… and floors it
function M22() { const W = mudWorld({}); W.hero.group.visible = false; W.mock.group.visible = false; TOWGUY.muddy = true; W.pickup.g.position.set(14, 0, 0); W.pickup.setFlat([1, 1, 1, 1]);
  const drv = makeChar(TOWGUY, 1.15); W.tow.cab.add(drv.group); drv.group.position.set(-0.25, 0.95, 0.3);
  return { scene: W.scene, camera: W.camera, bloom: [0.4, 0.5, 1.0], update(t) { W.tow.roll(t * 25); W.tow.g.position.x = -9.5 + 0.05 * S_(t * 33);
    const ws = W.tow.wheels.map(w => { const p = new THREE.Vector3(); w.g.getWorldPosition(p); return { p: [p.x - 0.4, 0.2, p.z], dir: [-1.2, 0, Math.sign(p.z) * 0.3] }; }); W.spray.update(t, ws, t > 58.6 ? 1 : 0, 0.9);
    drv.kind = 'type'; drv.expr = t < 58.6 ? 'angry' : 'scream'; drv.talking = false; drv.update(t, W.camera);
    camK(W.camera, t, [[57.6, [-4.2, 2.1, 1.2]], [59.7, [-4.8, 2.0, 1.0]]], [[57.6, [-8.6, 1.75, 0.6]], [59.7, [-8.6, 1.75, 0.5]]]); } }; }
// 23 PAYOFF 59.7-63.3: big hard tires spun… and spun… and sank
function M23() { const W = mudWorld({}); W.hero.group.visible = false; W.mock.group.visible = false; TOWGUY.muddy = true; W.pickup.g.position.set(16, 0, 0); W.pickup.setFlat([1, 1, 1, 1]);
  const drv = makeChar(TOWGUY, 1.15); W.tow.cab.add(drv.group); drv.group.position.set(-0.25, 0.95, 0.3);
  return { scene: W.scene, camera: W.camera, bloom: [0.4, 0.5, 1.0], update(t) { const k = ease((t - 60.2) / 2.8); W.tow.roll(t * 26); W.tow.g.position.set(-9.5 + 0.06 * S_(t * 31), -0.62 * k, 0.2); W.tow.g.rotation.z = -0.06 * k;
    const ws = W.tow.wheels.map(w => { const p = new THREE.Vector3(); w.g.getWorldPosition(p); return { p: [p.x - 0.4, 0.15, p.z], dir: [-1.2, 0, Math.sign(p.z) * 0.3] }; }); W.spray.update(t, ws, 1, 0.9);
    drv.kind = 'type'; drv.expr = t < 61.6 ? 'scream' : 'worried'; drv.talking = false; drv.update(t, W.camera);
    camK(W.camera, t, [[59.7, [-4.0, 0.7, 6.4]], [63.3, [-5.5, 0.9, 7.4]]], [[59.7, [-9.0, 0.6, 0.5]], [63.3, [-9.3, 0.5, 0.4]]]); } }; }
// 24 PAYOFF 63.3-END: now HIS truck is the one stuck in the mud
function M24() { const W = mudWorld({}); TOWGUY.muddy = true; W.tow.g.position.set(-9.5, -0.62, 0.2); W.tow.g.rotation.z = -0.06; W.pickup.g.position.set(3.4, 0, 0); W.pickup.setFlat([1, 1, 1, 1]);
  W.hero.group.position.set(-4.3, 0, 3.7); W.mock.group.position.set(-6.0, 0.0, 2.3); setFov(W.camera, 50);
  return shotOf(W, [0.3, 0.5, 1.1], t => { W.pickup.setFlat([1, 1, 1, 1]); W.hero.kind = t < 64.6 ? 'hips' : 'point'; W.hero.expr = 'grin'; W.mock.kind = 'frozen'; W.mock.expr = 'worried'; W.spray.update(t, [{ p: [0, -9, 0], dir: [0, 0, 0] }], 0);
    camK(W.camera, t, [[63.3, [-2.6, 2.0, 8.6]], [END, [-2.9, 2.3, 9.8]]], [[63.3, [-6.2, 0.8, 1.0]], [END, [-6.4, 0.8, 0.9]]]); }); }
