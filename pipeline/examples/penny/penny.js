
// ================================================================ NYC / EMPIRE STATE WORLD (1 unit = 1 m). ESB at origin, deck at y=320
const winTex = (base, lit) => canvasTex(128, 256, (c) => { c.fillStyle = base; c.fillRect(0, 0, 128, 256); for (let y = 6; y < 256; y += 16) for (let x = 6; x < 128; x += 14) { c.fillStyle = Math.random() < 0.25 ? lit : '#3a4a5a'; c.fillRect(x, y, 8, 10); } }, { repeat: [3, 8] });
const esbTex = canvasTex(256, 512, (c) => { c.fillStyle = '#d8cdb8'; c.fillRect(0, 0, 256, 512); for (let x = 8; x < 256; x += 20) { c.fillStyle = '#b8ab94'; c.fillRect(x - 3, 0, 4, 512); c.fillStyle = '#4a5a6a'; for (let y = 6; y < 512; y += 14) c.fillRect(x + 3, y, 9, 9); } }, { repeat: [4, 12] });
function makeESB() { const g = new THREE.Group(); const m = toon('#ffffff', { map: esbTex }); let y = 0; [[62, 40], [54, 200], [44, 60], [34, 20]].forEach(([w, h]) => { g.add(M(BOX(w, h, w * 0.75), m, 0, y + h / 2, 0)); y += h; });
  // observation deck at 320 with railing
  const deck = M(BOX(30, 1.2, 24), toon('#c9bfa8'), 0, 320.6, 0); g.add(deck); const rail = toon('#5a606c'); for (let i = 0; i < 40; i++) { const a = i / 40; const x = -15 + a * 30; g.add(M(BOX(0.12, 1.3, 0.12), rail, x, 321.8, 12)); } g.add(M(BOX(30, 0.12, 0.12), rail, 0, 322.4, 12)); g.add(M(BOX(30, 0.12, 0.12), rail, 0, 321.6, 12));
  g.add(M(BOX(22, 30, 18), m, 0, 336, -2)); g.add(M(BOX(14, 30, 11), m, 0, 366, -2)); g.add(M(new THREE.CylinderGeometry(4, 6, 40, 8), toon('#e8e0d0'), 0, 401, -2)); g.add(M(new THREE.CylinderGeometry(0.6, 1.6, 60, 8), toon('#c9ccd4'), 0, 451, -2));
  ink(g); return g; }
function cityScene(o = {}) { const scene = new THREE.Scene(); const camera = newCam(o.fov || 50); camera.far = 5000; camera.updateProjectionMatrix(); daySky(scene); scene.fog = new THREE.Fog(0xcfe6ff, 400, 2400);
  scene.add(new THREE.HemisphereLight(0xeaf4ff, 0x6a6a5a, 1.2)); const sun = new THREE.DirectionalLight(0xfff2dc, 1.6); sun.position.set(-300, 500, 300); scene.add(sun);
  const ground = M(new THREE.PlaneGeometry(6000, 6000), toon('#5a5e66')); ground.rotation.x = -Math.PI / 2; ground.userData.noInk = true; scene.add(ground);
  const esb = makeESB(); scene.add(esb); const city = new THREE.Group(); const R = rng(o.seed || 4); const texs = [winTex('#b8a890', '#ffe9a8'), winTex('#8a9aac', '#ffe9a8'), winTex('#c9b8a8', '#fff2c8'), winTex('#6a7a8a', '#ffe0a0')];
  for (let gx = -12; gx <= 12; gx++) for (let gz = -12; gz <= 12; gz++) { if (Math.abs(gx) <= 1 && Math.abs(gz) <= 1) continue; const h = 20 + Math.pow(R(), 2.2) * 180 * (1 - Math.hypot(gx, gz) / 20); const w = 34 + R() * 12; const b = M(BOX(w, Math.max(12, h), w), toon('#ffffff', { map: texs[(gx * 7 + gz * 3 + 99) % 4] }), gx * 60, Math.max(12, h) / 2, gz * 60); city.add(b); }
  ink(city); scene.add(city);
  // streets with tiny taxis
  const cars = []; for (let i = 0; i < 40; i++) { const c = M(BOX(4.5, 1.6, 2), toon(i % 3 ? '#ffd23a' : '#e8e8e8')); c.userData = { lane: (i % 12 - 6) * 60 + 30, ph: R(), dir: i % 2 ? 1 : -1, ax: i % 4 < 2 }; scene.add(c); cars.push(c); }
  const you = makeChar(YOU, 1.7); you.group.position.set(0, 321.2, 10.6); scene.add(you.group); tintChar(you, 0.9);
  return { scene, camera, esb, you, cars, upd(t) { cars.forEach(c => { const u = c.userData; const p = ((t * 0.02 * u.dir + u.ph + 10) % 1) * 1400 - 700; if (u.ax) { c.position.set(p, 0.8, u.lane); c.rotation.y = 0; } else { c.position.set(u.lane, 0.8, p); c.rotation.y = Math.PI / 2; } }); } }; }
function makePenny(r = 0.25) { const tex = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(110, 100, 10, 128, 128, 128); g.addColorStop(0, '#f0a070'); g.addColorStop(1, '#a8582e'); c.fillStyle = g; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.strokeStyle = '#7a3a1a'; c.lineWidth = 8; c.beginPath(); c.arc(128, 128, 110, 0, 7); c.stroke(); c.fillStyle = '#7a3a1a'; c.font = '700 90px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1¢', 128, 134); });
  const g = new THREE.Group(); const side = toon('#b8683a'); const face = toon('#ffffff', { map: tex }); const coin = M(new THREE.CylinderGeometry(r, r, r * 0.16, 40), [side, face, face]); g.add(coin); ink(g); return g; }
