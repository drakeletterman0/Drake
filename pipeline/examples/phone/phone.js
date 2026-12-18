
// ================================================================ PHONE WORLD
const pcbTex = canvasTex(1024, 1024, (c) => { c.fillStyle = '#0f5a3a'; c.fillRect(0, 0, 1024, 1024); const R = rng(7);
  c.globalAlpha = 0.25; for (let i = 0; i < 2000; i++) { c.fillStyle = R() > 0.5 ? '#0b4a30' : '#137048'; c.fillRect(R() * 1024, R() * 1024, 3, 3); } c.globalAlpha = 1;
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < 70; i++) { c.strokeStyle = R() > 0.3 ? '#c98a3a' : '#d9a050'; c.lineWidth = 4 + Math.floor(R() * 3) * 3; c.beginPath(); let x = Math.floor(R() * 32) * 32, y = Math.floor(R() * 32) * 32; c.moveTo(x, y);
    for (let k = 0; k < 5; k++) { const d = Math.floor(R() * 4); const L = 32 * (2 + Math.floor(R() * 8)); if (d === 0) x += L; else if (d === 1) x -= L; else if (d === 2) y += L; else y -= L; if (R() > 0.6) { x += 32 * (R() > 0.5 ? 1 : -1); y += 32; } c.lineTo(x, y); } c.stroke();
    c.fillStyle = '#e8c070'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.fillStyle = '#0f5a3a'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.7)'; c.font = '700 22px Fredoka'; for (let i = 0; i < 26; i++) c.fillText(['C', 'R', 'U', 'L', 'Q'][i % 5] + Math.floor(R() * 400), R() * 1000, R() * 1000); }, { repeat: [5, 5] });
function labelTex(txt, sub, bg = '#1d1f26') { return canvasTex(512, 512, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#3a3d48'; c.lineWidth = 10; c.strokeRect(20, 20, 472, 472);
  c.fillStyle = '#cfd6e0'; c.textAlign = 'center'; c.font = '700 120px Fredoka'; c.fillText(txt, 256, 270); c.font = '500 48px Fredoka'; c.fillStyle = '#8a93a3'; c.fillText(sub || '', 256, 350); c.beginPath(); c.arc(70, 70, 16, 0, 7); c.fillStyle = '#4a4d58'; c.fill(); }); }
function chip(w, d, h, txt, sub) { const g = new THREE.Group(); const tex = labelTex(txt, sub);
  const mats = [toon('#1d1f26'), toon('#1d1f26'), toon('#ffffff', { map: tex }), toon('#1d1f26'), toon('#1d1f26'), toon('#1d1f26')]; const b = M(BOX(w, h, d), mats, 0, h / 2 + 0.2, 0); g.add(b);
  const legM = toon('#c9ccd4'); const n = Math.max(3, Math.round(w / 1.2)); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; g.add(M(BOX(0.35, 0.25, 0.9), legM, x, 0.25, d / 2 + 0.35)); g.add(M(BOX(0.35, 0.25, 0.9), legM, x, 0.25, -d / 2 - 0.35)); }
  const m = Math.max(3, Math.round(d / 1.2)); for (let i = 0; i < m; i++) { const z = -d / 2 + (i + 0.5) * d / m; g.add(M(BOX(0.9, 0.25, 0.35), legM, w / 2 + 0.35, 0.25, z)); g.add(M(BOX(0.9, 0.25, 0.35), legM, -w / 2 - 0.35, 0.25, z)); } return g; }
function capacitor(r, h, col) { const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(r, r, h, 28), toon(col), 0, h / 2, 0)); g.add(M(new THREE.CylinderGeometry(r * 0.98, r * 0.98, 0.12, 28), toon('#c9ccd4'), 0, h + 0.05, 0));
  g.add(M(new THREE.BoxGeometry(r * 0.15, 0.02, r * 1.6), toon('#8a8f9a'), 0, h + 0.12, 0)); g.add(M(new THREE.BoxGeometry(r * 1.6, 0.02, r * 0.15), toon('#8a8f9a'), 0, h + 0.12, 0)); return g; }
function smd(w, col) { const g = new THREE.Group(); g.add(M(BOX(w, 0.5, w * 0.5), toon(col), 0, 0.25, 0)); g.add(M(BOX(w * 0.2, 0.52, w * 0.52), toon('#d6d9e0'), -w * 0.42, 0.26, 0)); g.add(M(BOX(w * 0.2, 0.52, w * 0.52), toon('#d6d9e0'), w * 0.42, 0.26, 0)); return g; }
// the circuit city. cpu at (0,0,-60)
function circuitCity(o = {}) { const scene = new THREE.Scene(); const camera = newCam(o.fov || 50); const bg = new THREE.Color(0x0a1630); scene.background = bg; scene.fog = new THREE.Fog(0x0a1630, 40, 220);
  const hemi = new THREE.HemisphereLight(0x8fb8ff, 0x0a2a1a, 1.2); scene.add(hemi); const key = new THREE.DirectionalLight(0xcfe0ff, 1.1); key.position.set(20, 60, 30); scene.add(key);
  const board = M(new THREE.PlaneGeometry(600, 600), toon('#ffffff', { map: pcbTex })); board.rotation.x = -Math.PI / 2; board.userData.noInk = true; scene.add(board);
  const city = new THREE.Group(); const R = rng(o.seed || 21); const names = [['RAM', '8 GB'], ['5G', 'MODEM'], ['WIFI', 'BT'], ['PWR', 'PMIC'], ['GPU', 'GFX'], ['NAND', '256 GB'], ['AUDIO', 'AMP'], ['CAM', 'ISP']];
  const spots = []; for (let i = 0; i < 46; i++) { let x, z; do { x = (R() - 0.5) * 180; z = -R() * 170 + 30; } while (Math.hypot(x, z + 60) < 22 || (Math.abs(x) < 12 && z > -40)); spots.push([x, z]); }
  spots.forEach(([x, z], i) => { let m; const r = R(); if (r < 0.42) { const nm = names[i % names.length]; const w = 6 + R() * 8, d = 6 + R() * 8; m = chip(w, d, 1.2 + R() * 2.8, nm[0], nm[1]); }
    else if (r < 0.75) m = capacitor(1.2 + R() * 1.6, 3 + R() * 7, ['#2f4f9a', '#c9a24a', '#3a3d48', '#5a2a6a'][i % 4]); else m = smd(1.6 + R() * 2.4, ['#3a3d48', '#c98a3a', '#e8e0d0'][i % 3]);
    m.position.set(x, 0, z); m.rotation.y = Math.floor(R() * 4) * Math.PI / 2; city.add(m); });
  const cpu = chip(26, 26, 3.2, 'CPU', '3.8 GHz'); cpu.position.set(0, 0, -60); city.add(cpu); const shield = M(BOX(22, 0.4, 22), toon('#c9ccd4'), 0, 3.6, -60); city.add(shield);
  const st = canvasTex(512, 512, (c) => { c.fillStyle = '#c9ccd4'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#5a606c'; c.textAlign = 'center'; c.font = '700 150px Fredoka'; c.fillText('CPU', 256, 300); c.font = '500 50px Fredoka'; c.fillText('PROCESSOR', 256, 380); });
  const sl = M(new THREE.PlaneGeometry(21, 21), toon('#ffffff', { map: st }), 0, 3.81, -60); sl.rotation.x = -Math.PI / 2; city.add(sl); ink(city); scene.add(city);
  // glowing data pulses along trace lines
  const pulses = []; for (let i = 0; i < 70; i++) { const s = glowSprite(i % 3 ? 0x6ee7ff : 0xffd36e, 1.4, 0.9); const ax = R() > 0.5; const line = Math.round((R() - 0.5) * 40) * 4; s.userData = { ax, line, ph: R(), sp: 0.15 + R() * 0.3 }; scene.add(s); pulses.push(s); }
  // trace highways converging to the CPU
  const traceM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.55, 0.22) }); for (let i = -3; i <= 3; i++) { const t = M(BOX(0.3, 0.06, 90), traceM, i * 2.2, 0.04, -12); t.userData.noInk = true; scene.add(t); }
  // the glass screen ceiling far above
  const glass = M(new THREE.PlaneGeometry(600, 600), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.04, 0.07, 0.16), transparent: true, opacity: 0.95, side: THREE.DoubleSide, fog: false })); glass.rotation.x = Math.PI / 2; glass.position.y = 70; glass.userData.noInk = true; scene.add(glass);
  const grid = new THREE.GridHelper(600, 60, 0x2a4a8a, 0x1a3060); grid.position.y = 69.5; grid.material.transparent = true; grid.material.opacity = 0.35; scene.add(grid);
  const you = makeChar(YOU, 1.7); scene.add(you.group); tintChar(you, 0.86);
  return { scene, camera, city, cpu, glass, grid, you, hemi, key, pulses, upd(t) { pulses.forEach(s => { const u = s.userData; const p = ((t * u.sp + u.ph) % 1) * 200 - 100; if (u.ax) s.position.set(p, 0.3, u.line - 40); else s.position.set(u.line, 0.3, p - 40); }); } }; }
// switch field: a grid of tiny transistor switches with lights
function switchField(n, seed) { const g = new THREE.Group(); const R = rng(seed); const baseG = BOX(0.9, 0.3, 0.9), leverG = BOX(0.18, 0.7, 0.18), ledG = new THREE.SphereGeometry(0.16, 10, 8);
  const base = new THREE.InstancedMesh(baseG, toon('#2b2f3a'), n * n), lever = new THREE.InstancedMesh(leverG, toon('#c9ccd4'), n * n), led = new THREE.InstancedMesh(ledG, new THREE.MeshBasicMaterial({ color: 0xffffff }), n * n);
  const st = []; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = i * n + j; const x = (i - n / 2) * 1.3, z = (j - n / 2) * 1.3; m4.compose(v.set(x, 0.15, z), q, sc); base.setMatrixAt(k, m4); st.push({ x, z, ph: R(), f: 0.5 + R() * 3 }); }
  g.add(base, lever, led); g.userData = { st, lever, led, n, set(fn) { const c = new THREE.Color(); st.forEach((s, k) => { const on = fn(s, k); q.setFromAxisAngle(v.set(1, 0, 0), on ? 0.6 : -0.6); m4.compose(new THREE.Vector3(s.x, 0.5, s.z), q, sc); lever.setMatrixAt(k, m4);
      m4.compose(new THREE.Vector3(s.x + 0.32, 0.36, s.z + 0.32), new THREE.Quaternion(), sc); led.setMatrixAt(k, m4); led.setColorAt(k, on ? c.setRGB(0.4, 1.0, 0.6) : c.setRGB(0.25, 0.05, 0.06)); });
    lever.instanceMatrix.needsUpdate = true; led.instanceMatrix.needsUpdate = true; if (led.instanceColor) led.instanceColor.needsUpdate = true; } }; return g; }
// the phone object (outside), length along z. screen on +y
function phoneScreenTex(mode) { return canvasTex(512, 1024, (c) => { const g = c.createLinearGradient(0, 0, 0, 1024); if (mode === 'call') { g.addColorStop(0, '#1c3a6e'); g.addColorStop(1, '#0b1630'); } else { g.addColorStop(0, '#26304a'); g.addColorStop(1, '#0c1222'); } c.fillStyle = g; c.fillRect(0, 0, 512, 1024);
  c.fillStyle = '#fff'; c.textAlign = 'center'; if (mode === 'call') { c.font = '500 40px Fredoka'; c.fillText('INCOMING CALL', 256, 200); c.font = '700 70px Fredoka'; c.fillText('MOM', 256, 290); c.beginPath(); c.arc(256, 480, 90, 0, 7); c.fillStyle = '#4a5a7a'; c.fill(); c.fillStyle = '#fff'; c.font = '700 90px Fredoka'; c.fillText('M', 256, 512);
    c.fillStyle = '#e0142c'; c.beginPath(); c.arc(140, 850, 60, 0, 7); c.fill(); c.fillStyle = '#2ecc71'; c.beginPath(); c.arc(372, 850, 60, 0, 7); c.fill(); }
  else { c.font = '300 150px Fredoka'; c.fillText('9:41', 256, 260); c.font = '500 36px Fredoka'; c.fillText('Thursday, December 18', 256, 320); } }); }
function makePhone(mode) { const g = new THREE.Group(); const L = 16, W = 7.6, H = 0.8; const body = M(new THREE.BoxGeometry(W, H, L), toon('#2b2d33'), 0, H / 2, 0); g.add(body);
  const scr = M(new THREE.PlaneGeometry(W - 0.5, L - 0.5), new THREE.MeshBasicMaterial({ map: phoneScreenTex(mode) }), 0, H + 0.01, 0); scr.rotation.x = -Math.PI / 2; scr.userData.noInk = true; g.add(scr);
  const port = M(BOX(1.3, 0.36, 0.1), new THREE.MeshBasicMaterial({ color: 0x050505 }), 0, H / 2, L / 2 + 0.03); port.userData.noInk = true; g.add(port);
  for (let i = 0; i < 6; i++) { const h = M(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 10), new THREE.MeshBasicMaterial({ color: 0x050505 }), -2.4 + i * 0.25, H / 2, L / 2 + 0.03); h.rotation.x = Math.PI / 2; g.add(h); }
  ink(g); g.userData.screen = scr; return g; }
function bedroom() { const scene = new THREE.Scene(); const camera = newCam(46); scene.background = new THREE.Color(0xf6e6cf);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8a6a50, 1.4)); const d = new THREE.DirectionalLight(0xfff0d0, 1.4); d.position.set(-30, 60, 40); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.camera.left = d.shadow.camera.bottom = -40; d.shadow.camera.right = d.shadow.camera.top = 40; scene.add(d);
  const woodTex = pixelTex(256, 256, (x, y, px) => { const n = fbm(x / 60, y / 4, 91, 4); const v = 150 + n * 70; px[0] = v; px[1] = v * 0.68; px[2] = v * 0.45; }, { repeat: [3, 3] });
  const desk = M(BOX(160, 4, 90), toon('#ffffff', { map: woodTex }), 0, -2, 0); desk.receiveShadow = true; scene.add(desk);
  const wall = M(new THREE.PlaneGeometry(400, 200), toon('#a9c7e8'), 0, 60, -45); wall.userData.noInk = true; scene.add(wall);
  const lamp = new THREE.Group(); lamp.add(M(new THREE.CylinderGeometry(6, 7, 1.5, 32), toon('#2b2d33'), 0, 0.75, 0)); lamp.add(M(new THREE.CylinderGeometry(0.8, 0.8, 30, 12), toon('#2b2d33'), 0, 15, 0)); lamp.add(M(new THREE.ConeGeometry(8, 9, 32, 1, true), toon('#ffd23a', { side: THREE.DoubleSide }), 4, 30, 0)); lamp.position.set(-30, 0, -25); scene.add(lamp);
  const mug = new THREE.Group(); mug.add(M(new THREE.CylinderGeometry(4, 3.6, 9, 32), toon('#e8553f'), 0, 4.5, 0)); const hdl = M(new THREE.TorusGeometry(2.4, 0.6, 10, 24), toon('#e8553f'), 4.2, 4.6, 0); mug.add(hdl); mug.position.set(26, 0, -18); scene.add(mug);
  const books = new THREE.Group(); [['#3a7bd5', 4], ['#ffd23a', 3.4], ['#2ecc71', 3]].forEach(([c, h], i) => books.add(M(BOX(20 - i * 2, h, 14 - i), toon(c), 0, h / 2 + [0, 4, 7.4][i], 0))); books.position.set(-34, 0, 6); books.rotation.y = 0.3; scene.add(books);
  ink(lamp); ink(mug); ink(books); shadowAll(scene); return { scene, camera }; }
