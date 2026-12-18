
// ================================================================ "What if you threw a baseball at nearly the speed of light?"
const mowTex = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#4fae55' : '#5cc463'; g.fillRect(0, i * 64, w, 64); } const R = rng(2); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,60,0,${R() * 0.08})`; g.fillRect(R() * w, R() * h, 2, 4); } }, { repeat: [6, 6] });
const dirtTex = pixelTex(256, 256, (x, y, p) => { const n = fbm(x / 14, y / 14, 3, 4); p[0] = 196 + 30 * n; p[1] = 138 + 24 * n; p[2] = 88 + 18 * n; }, { repeat: [8, 8] });
const ballTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d0202c'; g.lineWidth = 4;
  for (const off of [0, 128]) { g.beginPath(); for (let x = 0; x <= 128; x += 2) { const y = 64 + Math.sin((x / 128) * Math.PI * 2) * 34 * (off ? -1 : 1); x ? g.lineTo(off + x, y) : g.moveTo(off + x, y); } g.stroke();
    for (let x = 6; x < 128; x += 10) { const y = 64 + Math.sin((x / 128) * Math.PI * 2) * 34 * (off ? -1 : 1); g.beginPath(); g.moveTo(off + x - 4, y - 6); g.lineTo(off + x + 4, y + 6); g.stroke(); } } });
function scoreboardTex(mode) { return canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#10301c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd23a'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (mode === 'hbp') { g.fillStyle = '#ffd23a'; g.font = '700 120px Fredoka'; g.fillText('HIT BY PITCH', w / 2, 190); g.fillStyle = '#fff'; g.font = '700 84px Fredoka'; g.fillText('TAKE YOUR BASE ➜', w / 2, 350); }
  else { g.fillStyle = '#fff'; g.font = '700 70px Fredoka'; g.fillText('HOME   0  0  0', w / 2, 150); g.fillText('AWAY   0  0  0', w / 2, 260); g.fillStyle = '#ffd23a'; g.font = '700 64px Fredoka'; g.fillText('BALL 0  STRIKE 0  OUT 0', w / 2, 390); } }); }
function makeStadium(o = {}) { const g = new THREE.Group(); const R = rng(4);
  const field = M(new THREE.CircleGeometry(95, 64, -Math.PI * 0.75, Math.PI * 0.5), toon('#ffffff', { map: mowTex })); field.rotation.x = -Math.PI / 2; field.rotation.z = Math.PI; field.userData.noInk = true; field.receiveShadow = true; g.add(field);
  const grass2 = M(new THREE.PlaneGeometry(400, 400), toon('#3f9b4a')); grass2.rotation.x = -Math.PI / 2; grass2.position.y = -0.05; grass2.userData.noInk = true; g.add(grass2);
  const infield = M(new THREE.PlaneGeometry(30, 30), toon('#ffffff', { map: dirtTex })); infield.rotation.x = -Math.PI / 2; infield.rotation.z = Math.PI / 4; infield.position.set(0, 0.02, -15 * Math.SQRT2 * 0.62); infield.userData.noInk = true; infield.receiveShadow = true; g.add(infield);
  const ig = M(new THREE.PlaneGeometry(19, 19), toon('#ffffff', { map: mowTex })); ig.rotation.x = -Math.PI / 2; ig.rotation.z = Math.PI / 4; ig.position.set(0, 0.03, -13.4); ig.userData.noInk = true; g.add(ig);
  const mound = M(new THREE.CylinderGeometry(1.6, 2.8, 0.5, 32), toon('#ffffff', { map: dirtTex }), 0, 0.25, -18.4); g.add(mound); g.add(M(BOX(0.6, 0.06, 0.15), toon('#ffffff'), 0, 0.52, -18.4));
  const home = new THREE.Shape(); home.moveTo(-0.22, 0); home.lineTo(0.22, 0); home.lineTo(0.22, 0.22); home.lineTo(0, 0.44); home.lineTo(-0.22, 0.22); home.closePath(); const hp = M(new THREE.ExtrudeGeometry(home, { depth: 0.04, bevelEnabled: false }), toon('#ffffff')); hp.rotation.x = -Math.PI / 2; hp.position.set(0, 0.05, 0.2); g.add(hp);
  const box = M(new THREE.CircleGeometry(3.2, 32), toon('#ffffff', { map: dirtTex })); box.rotation.x = -Math.PI / 2; box.position.y = 0.025; box.userData.noInk = true; g.add(box);
  for (const [x, z] of [[19.4, -19.4], [0, -38.8], [-19.4, -19.4]]) { const b = M(BOX(0.6, 0.15, 0.6), toon('#ffffff'), x * 0.95, 0.1, z * 0.95); b.rotation.y = Math.PI / 4; g.add(b); }
  for (const s of [-1, 1]) { const l = M(BOX(0.15, 0.02, 130), toon('#ffffff')); l.position.set(s * 46, 0.04, -46); l.rotation.y = -s * Math.PI / 4; l.userData.noInk = true; g.add(l); }
  // outfield wall + stands
  const wall = M(new THREE.CylinderGeometry(95, 95, 3.5, 64, 1, true, Math.PI * 0.75, Math.PI * 0.5), toon('#1f6f50', { side: THREE.DoubleSide }), 0, 1.75, 0); wall.rotation.y = Math.PI; g.add(wall);
  const wtop = M(new THREE.TorusGeometry(95, 0.2, 6, 64, Math.PI * 0.5), toon('#ffd23a'), 0, 3.5, 0); wtop.rotation.x = -Math.PI / 2; wtop.rotation.z = Math.PI * 0.25 + Math.PI; g.add(wtop);
  const seatCols = ['#2f6fd8', '#e0142c', '#2f6fd8', '#ffffff'];
  for (let r = 0; r < 9; r++) { const rad = 100 + r * 3.2, y = 4 + r * 2.1; const tier = M(new THREE.CylinderGeometry(rad + 1.6, rad + 1.6, 2.1, 72, 1, true, Math.PI * 0.68, Math.PI * 0.64), toon(seatCols[r % 4], { side: THREE.DoubleSide }), 0, y, 0); tier.rotation.y = Math.PI; g.add(tier);
    for (let k = 0; k < 26; k++) { const a = Math.PI * 0.72 + k / 26 * Math.PI * 0.56 + Math.PI; const fan = M(new THREE.SphereGeometry(0.5, 8, 6), toon(['#ffd23a', '#ff8a5c', '#9be37a', '#c39bff', '#6ec6ff'][(k + r) % 5]), Math.sin(a) * (rad + 0.8), y + 1.4, Math.cos(a) * (rad + 0.8)); g.add(fan); } }
  // light towers
  for (const a of [-0.55, 0.55, -0.25, 0.25]) { const t = new THREE.Group(); t.position.set(Math.sin(a + Math.PI) * 125, 0, Math.cos(a + Math.PI) * 125); t.add(M(new THREE.CylinderGeometry(0.6, 0.9, 46, 10), toon('#5b5f6a'), 0, 23, 0));
    const panel = M(BOX(10, 5, 1), toon('#2b2d33'), 0, 47, 0); t.add(panel); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) t.add(M(BOX(1.8, 1.6, 0.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.6, 1.4) }), -3.6 + i * 2.4, 46 + j * 2, 0.6)); t.lookAt(0, 47, 0); g.add(t); }
  // scoreboard
  const sb = new THREE.Group(); sb.position.set(28, 0, -118); sb.add(M(BOX(2, 30, 2), toon('#5b5f6a'), -10, 15, 0)); sb.add(M(BOX(2, 30, 2), toon('#5b5f6a'), 10, 15, 0)); sb.add(M(BOX(26, 13, 1.5), toon('#2b2d33'), 0, 34, 0));
  const scr = M(new THREE.PlaneGeometry(24, 11.5), new THREE.MeshBasicMaterial({ map: scoreboardTex(o.board || 'score') }), 0, 34, 0.8); scr.userData.noInk = true; sb.add(scr); sb.lookAt(0, 34, 0); g.add(sb); g.userData.screen = scr;
  // city skyline beyond
  for (let i = 0; i < 40; i++) { const a = Math.PI * 0.6 + R() * Math.PI * 0.8 + Math.PI, d = 190 + R() * 120, hgt = 20 + R() * 70; g.add(M(BOX(10 + R() * 14, hgt, 10 + R() * 14), toon(['#8fa3c8', '#a7b6d6', '#7c8fb8'][i % 3]), Math.sin(a) * d, hgt / 2, Math.cos(a) * d)); }
  // batter cutout at the plate
  const cut = new THREE.Group(); const ctex = canvasTex(256, 512, (c) => { c.clearRect(0, 0, 256, 512); c.fillStyle = '#8a6440'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(128, 90, 58, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#1d2c6b'; c.beginPath(); c.arc(128, 82, 62, Math.PI, 0); c.fill(); c.stroke();
    c.fillStyle = '#8a6440'; c.beginPath(); c.roundRect(78, 150, 100, 200, 30); c.fill(); c.stroke(); c.fillRect(92, 350, 26, 140); c.strokeRect(92, 350, 26, 140); c.fillRect(138, 350, 26, 140); c.strokeRect(138, 350, 26, 140); c.fillStyle = '#c99a5b'; c.save(); c.translate(180, 170); c.rotate(-0.6); c.fillRect(-8, -150, 16, 170); c.strokeRect(-8, -150, 16, 170); c.restore();
    c.fillStyle = '#fff'; c.font = '700 40px Fredoka'; c.textAlign = 'center'; c.fillText('BATTER', 128, 270); });
  const cp = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.6), new THREE.MeshBasicMaterial({ map: ctex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); cp.position.set(-1.0, 1.3, 0.3); cut.add(cp); cut.add(M(BOX(0.08, 0.9, 0.08), toon('#5b3a2a'), -1.0, 0.2, 0.2)); g.add(cut); g.userData.cutout = cp;
  ink(g); shadowAll(g); field.castShadow = false; grass2.castShadow = false; return g; }
function stadiumScene(o = {}) { const scene = new THREE.Scene(); const camera = newCam(o.fov || 48); daySky(scene); clouds(scene, 10, 6, 60); scene.fog = new THREE.Fog(0xbfe6ff, 150, 600);
  const st = makeStadium(o); scene.add(st); const L = lightRig(scene, 'day'); L.sun.position.set(40, 80, 30); L.sun.shadow.camera.left = -60; L.sun.shadow.camera.right = 60; L.sun.shadow.camera.top = 60; L.sun.shadow.camera.bottom = -60;
  const you = makeChar({ suit: '#e8553f', hoodie: true, shoe: '#2b2d33', cap: '#1d2c6b' }, 1.7); you.group.position.set(0, 0.5, -18.4); scene.add(you.group);
  const ball = M(new THREE.SphereGeometry(0.12, 24, 16), toon('#ffffff', { map: ballTex })); ink(ball); scene.add(ball); return { scene, camera, st, L, you, ball }; }
function glowBall(scene, r, col) { const core = M(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshBasicMaterial({ color: col })); scene.add(core); const gl = glowSprite(0xbfe0ff, r * 5, 0.8); scene.add(gl); return { core, gl }; }
