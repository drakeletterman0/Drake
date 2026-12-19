// ================================================================ What if you shrank down and fell into a glass of soda?
const KNIT = { ...HERO_HAIR, headwear: [{ type: 'beanie', color: '#2f8f6a' }], costume: { base: '#d9a441', shoe: '#7a4a2a', sole: '#3a2416', pants: '#4a5a8a',
  parts: [{ type: 'collar', color: '#c48f33' }, { type: 'scarf', color: '#c8402e' }, { type: 'patch', x: 300, y: 500, r: 18, color: '#2f8f6a', icon: 'text', text: '♥', iconColor: '#fff', ring: '#1d1d22' }, { type: 'belt', y: 560, color: '#5a3a22', buckle: '#d9b44a' }],
  // chunky cable knit + wrinkles (the rough spots bubbles love)
  draw: g => { g.strokeStyle = 'rgba(120,80,20,0.45)'; g.lineWidth = 6; for (let x = 160; x < 380; x += 44) { g.beginPath(); for (let y = 320; y < 620; y += 18) { g.lineTo(x + ((y / 18) % 2 ? 9 : -9), y); } g.stroke(); }
    g.strokeStyle = 'rgba(255,230,170,0.35)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = 150 + (i * 37) % 230, y = 330 + (i * 53) % 270; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y + 6, x + 22, y + 2); g.stroke(); } },
  prop: (g, hl) => { g.save(); g.translate(hl[0], hl[1]); g.strokeStyle = INK2; g.lineWidth = 5; g.fillStyle = '#c8402e'; g.beginPath(); g.roundRect(-10, -60, 20, 70, 6); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-10, -40, 20, 6); g.fillRect(-10, -22, 20, 6); g.restore(); } } };

const GR = 7, GH = 22, SURF = 19; // glass radius / height / liquid surface (hero is 1.6 tall)
const colaM = new THREE.MeshStandardMaterial({ color: 0x5a2a0e, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.86, envMap: envTex, envMapIntensity: 0.6 });
const bubM = new THREE.MeshStandardMaterial({ color: 0xffe9c8, roughness: 0.03, metalness: 0.3, transparent: true, opacity: 0.32, envMap: envTex, envMapIntensity: 0.9, depthWrite: false });
const iceCubeM = new THREE.MeshStandardMaterial({ color: 0xd8ecff, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.55, envMap: envTex, envMapIntensity: 1.2 });
const glassWallTex = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; const R = rng(7); for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 60, y + (R() - 0.5) * 20); g.stroke(); } });
function bubbleField(scene, n, area, sizes = [0.04, 0.16]) { const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), bubM, n); scene.add(inst); const R = rng(n);
  const sd = Array.from({ length: n }, () => [(R() - 0.5) * area[0], R() * area[1], (R() - 0.5) * area[2], sizes[0] + R() * (sizes[1] - sizes[0]), 0.6 + R() * 1.6, R()]); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  return { inst, update(t, ox = 0, oy = 0, oz = 0) { sd.forEach((s, i) => { const y = (s[1] + t * s[4]) % area[1]; m4.compose(new THREE.Vector3(ox + s[0] + 0.05 * S_(t * 3 + i), oy + y, oz + s[2]), q, new THREE.Vector3(s[3], s[3], s[3])); inst.setMatrixAt(i, m4); }); inst.instanceMatrix.needsUpdate = true; } }; }
// inside the glass: amber murk, glass wall, ice, straw, rising bubble streams, foamy surface above
function insideSoda(o = {}) { const { scene, camera } = newScene(o.fov || 50); scene.background = new THREE.Color(0x2a1206); scene.fog = new THREE.FogExp2(0x3a1a08, 0.055);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(GR, GR * 0.92, GH, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a5a30, map: glassWallTex, transparent: true, opacity: 0.35, side: THREE.BackSide, roughness: 0.1, metalness: 0.2, envMap: envTex })); wall.position.y = GH / 2; scene.add(wall);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(GR * 0.92, 64), new THREE.MeshStandardMaterial({ color: 0x7a4a22, roughness: 0.2, metalness: 0.2, envMap: envTex, envMapIntensity: 0.5 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const surf = new THREE.Mesh(new THREE.CircleGeometry(GR, 64), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.9, side: THREE.DoubleSide, fog: false })); surf.rotation.x = Math.PI / 2; surf.position.y = SURF; scene.add(surf);
  const glow = new THREE.PointLight(0xffb060, 16, 40, 1.4); glow.position.set(-3, SURF + 1, -3); scene.add(glow); scene.add(new THREE.HemisphereLight(0xffc890, 0x2a1206, 1.0));
  const key = new THREE.DirectionalLight(0xffd9a8, 1.6); key.position.set(3, 20, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); scene.add(key);
  for (const [x, y, z, s, r] of [[-3.5, 17.2, -2.5, 3.2, 0.3], [2.8, 16.8, -3.2, 2.8, 0.9], [0.6, 17.5, 3.4, 2.6, 1.6]]) { const c = box(s, s, s, iceCubeM, x, y, z); c.rotation.set(r, r * 1.3, 0.2); scene.add(c); }
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 30, 24), new THREE.MeshStandardMaterial({ map: canvasTex(64, 256, (g, w, h) => { for (let y = 0; y < h; y += 32) { g.fillStyle = (y / 32) % 2 ? '#ffffff' : '#d8312e'; g.fillRect(0, y, w, 32); } }), roughness: 0.4 }));
  straw.material.map.repeat.set(1, 6); straw.position.set(4.2, 14, -2.6); straw.rotation.z = 0.25; scene.add(straw);
  const streams = bubbleField(scene, o.bubbles || 260, [GR * 1.6, SURF, GR * 1.6], [0.03, 0.12]);
  const hero = makeChar(KNIT, 1.6); scene.add(hero.group);
  // bubbles stuck on the hero (children of his group so they face the camera with him)
  const stuck = []; const R = rng(3); for (let i = 0; i < 70; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), bubM); b.position.set((R() - 0.5) * 0.6, 0.1 + R() * 0.72, 0.08 + R() * 0.05); b.userData.s = 0.025 + R() * 0.05; b.userData.o = R(); b.scale.setScalar(0.0001); hero.group.add(b); stuck.push(b); }
  const setBubbles = (k, t) => stuck.forEach(b => { const on = clamp((k - b.userData.o * 0.85) / 0.15); b.scale.setScalar(Math.max(0.0001, b.userData.s * on * (1 + 0.06 * S_(t * 6 + b.userData.o * 9)))); });
  return { scene, camera, hero, streams, setBubbles, surf }; }
function raisin(r = 0.35) { const geo = new THREE.IcosahedronGeometry(r, 3); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)); const n = 1 + 0.18 * Math.sin(v.x * 30) * Math.sin(v.y * 27 + v.z * 20); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y * 0.8, v.z); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x3a1828, roughness: 0.6, metalness: 0.1 })); return m; }
// outside: giant glass on a kitchen counter
function kitchen() { const { scene, camera } = newScene(44); scene.background = new THREE.Color(0xf2e6d6);
  const counter = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), new THREE.MeshStandardMaterial({ map: pixelTex(512, 512, (x, y, p) => { const n = fbm(x / 30, y / 30, 4, 5), v = 0.8 + 0.25 * n; p[0] = 225 * v; p[1] = 220 * v; p[2] = 210 * v; }, { repeat: [3, 3] }), roughness: 0.35, envMap: envTex, envMapIntensity: 0.4 }));
  counter.rotation.x = -Math.PI / 2; counter.receiveShadow = true; scene.add(counter);
  const tile = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#eef3f2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9d4d2'; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); g.beginPath(); g.moveTo(i * 64 + (i % 2) * 32, 0); g.lineTo(i * 64 + (i % 2) * 32, h); g.stroke(); } });
  tile.repeat.set(10, 5); const back = box(160, 60, 1, new THREE.MeshStandardMaterial({ map: tile }), 0, 30, -30); scene.add(back);
  scene.add(box(40, 22, 2, toonish(0x9fd3f0, { emissive: 0x6aa8d8, emissiveIntensity: 0.6 }), 26, 34, -29)); scene.add(box(42, 2, 3, toonish(0xffffff), 26, 22.5, -28.5));
  for (const x of [-40, -18]) { scene.add(box(20, 18, 8, toonish(0x6d8fa8), x, 48, -26)); scene.add(box(1.5, 5, 1, chromeM, x + 7, 42, -21.8)); }
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(GR, GR * 0.9, GH, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, envMap: envTex, envMapIntensity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.set(0, GH / 2, -2); scene.add(glass);
  const cola = new THREE.Mesh(new THREE.CylinderGeometry(GR * 0.97, GR * 0.88, SURF, 64), colaM); cola.position.set(0, SURF / 2, -2); scene.add(cola);
  const foam = new THREE.Mesh(new THREE.CylinderGeometry(GR * 0.97, GR * 0.97, 0.5, 64), new THREE.MeshStandardMaterial({ color: 0xf2dcc0, roughness: 0.8 })); foam.position.set(0, SURF + 0.25, -2); scene.add(foam);
  for (const [x, y, z, s] of [[-2.5, SURF + 0.6, -3, 3], [2.2, SURF + 0.8, -1.2, 2.6]]) { const c = box(s, s, s, iceCubeM, x, y, z); c.rotation.set(0.4, 0.7, 0.1); scene.add(c); }
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 30, 24), new THREE.MeshStandardMaterial({ color: 0xd8312e })); straw.position.set(3.6, 22, -3); straw.rotation.z = -0.25; scene.add(straw);
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, roughness: 0.02, envMap: envTex, envMapIntensity: 0.8 }), 140); const R = rng(9), m4 = new THREE.Matrix4();
  for (let i = 0; i < 140; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.4, y = 1 + R() * 18, rr = GR * (0.9 + 0.1 * y / GH) + 0.02, s = 0.05 + R() * 0.1; m4.compose(new THREE.Vector3(Math.cos(a) * rr, y, -2 - Math.sin(a) * rr), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a + Math.PI / 2, 0)), new THREE.Vector3(s, s * 1.3, s * 0.25)); drops.setMatrixAt(i, m4); } scene.add(drops);
  const sun = sunLight(scene, [-14, 30, 18], 18, 0xfff2dc, 2.2); scene.add(new THREE.HemisphereLight(0xffffff, 0xd9cbb8, 1.0));
  const hero = makeChar(KNIT, 1.6); scene.add(hero.group); return { scene, camera, hero }; }

// 1 0-3.48 tiny you, next to a giant glass of soda
function SO1() { const W = kitchen(); W.hero.group.position.set(-0.5, 0, 7.6);
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = t < 1.6 ? 'point' : 'shrug'; W.hero.expr = t < 1.6 ? 'wow' : 'nervous';
    camK(W.camera, t, [[0, [0.4, 0.6, 13.5]], [3.48, [-0.6, 0.8, 11.2]]], [[0, [-1.2, 3.8, 0]], [3.48, [-1.4, 2.2, 3]]]); }); }
// 2 3.48-7.0 splash in… and start sinking
function SO2() { const W = insideSoda(); const splash = makeSpray(W.scene, 200, new THREE.Color(1.4, 1.2, 0.9), 8, { g: -1, up: [0.5, 1], speed: [0.3, 1], add: true, spread: 3 });
  return shotW(W.scene, W.camera, [W.hero], t => { const k = clamp((t - 3.6) / 3.3); W.hero.group.position.set(0, lerp(SURF + 0.5, 2.0, easeOut(k)), 0); W.hero.floating = true; W.hero.kind = 'float'; W.hero.expr = k < 0.3 ? 'scream' : 'wow'; W.hero.talkOK = false; W.hero.spin = 0.3 * S_(t * 2);
    W.streams.update(t); splash.update(t * 0.6, [{ p: [0, SURF - 0.3, 0], dir: [0, -1, 0] }], t < 5 ? 1 : 0, 1.5);
    const y = W.hero.group.position.y; camK(W.camera, t, [[3.48, [2.4, y + 1.6, 4.4]], [7.0, [2.0, y + 1.2, 3.8]]], [[3.48, [0, y + 0.6, 0]], [7.0, [0, y + 0.6, 0]]]); }); }
// 3 7.0-10.82 tiny bubbles grow all over your clothes
function SO3() { const W = insideSoda(); W.hero.group.position.set(0, 0, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { W.setBubbles(clamp((t - 7.2) / 3.4) * 0.35, t); W.streams.update(t); W.hero.kind = t < 8.6 ? 'idle' : 'shrug'; W.hero.expr = t < 8.6 ? 'raised' : 'wow';
    camK(W.camera, t, [[7.0, [1.4, 1.2, 3.4]], [10.82, [0.9, 1.0, 2.6]]], [[7.0, [0, 0.8, 0]], [10.82, [0, 0.8, 0]]]); }); }
// 4 10.82-15.11 the soda is packed with invisible carbon dioxide
function co2() { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), toonish(0x2a2a2e))); for (const x of [-0.26, 0.26]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), toonish(0xe8403a)); o.position.x = x; g.add(o); } return g; }
function SO4() { const W = insideSoda(); W.hero.group.position.set(0, 0, 0); W.setBubbles(0.35, 0); const mols = []; const R = rng(4);
  for (let i = 0; i < 26; i++) { const m = co2(); m.userData.p = [(R() - 0.5) * 5, 0.3 + R() * 3.2, -1 - R() * 3]; m.userData.r = R(); W.scene.add(m); mols.push(m); }
  return shotW(W.scene, W.camera, [W.hero], t => { W.setBubbles(0.35, t); W.streams.update(t); const a = clamp((t - 11.4) / 0.6); mols.forEach(m => { const [x, y, z] = m.userData.p; m.position.set(x + 0.2 * S_(t + m.userData.r * 6), y + 0.2 * S_(t * 0.7 + m.userData.r * 5), z); m.rotation.set(t * 0.6 + m.userData.r * 6, t * 0.4, 0); m.scale.setScalar(a); });
    W.hero.kind = t < 12.4 ? 'shrug' : 'point'; W.hero.expr = t < 12.4 ? 'raised' : 'confident'; camK(W.camera, t, [[10.82, [0.6, 1.6, 4.8]], [15.11, [-0.4, 1.4, 4.2]]], [[10.82, [0, 1.0, -1]], [15.11, [0, 1.0, -1]]]); }); }
// 5 15.11-17.77 it needs a rough spot to turn into a bubble (scratches on the glass wall)
function SO5() { const W = insideSoda({ bubbles: 260 }); W.hero.group.visible = false; const spots = []; const R = rng(12);
  for (let i = 0; i < 30; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 0.4, y = 1.2 + R() * 1.8; const s = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.025), new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: 0.8 })); s.position.set(Math.cos(a) * (GR * 0.93), y, Math.sin(a) * (GR * 0.93)); s.lookAt(0, y, 0); s.rotation.z = R() * 3; W.scene.add(s);
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), bubM); b.position.copy(s.position).multiplyScalar(0.985); b.userData.t0 = 15.2 + R() * 1.6; W.scene.add(b); spots.push(b); }
  return shotW(W.scene, W.camera, [W.hero], t => { W.streams.update(t); spots.forEach(b => { const k = clamp((t - b.userData.t0) / 0.8); b.scale.setScalar(Math.max(0.0001, 0.06 * k)); });
    camK(W.camera, t, [[15.11, [0.4, 2.2, -GR * 0.93 + 2.2]], [17.77, [0.1, 2.1, -GR * 0.93 + 1.5]]], [[15.11, [0, 2.0, -GR]], [17.77, [0, 2.0, -GR]]]); }); }
// 6 17.77-20.17 your wrinkly clothes are perfect
function SO6() { const W = insideSoda(); W.hero.group.position.set(0, 0, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { W.setBubbles(0.35 + 0.15 * clamp((t - 17.8) / 2.3), t); W.streams.update(t); W.hero.kind = 'hips'; W.hero.expr = 'smug';
    camK(W.camera, t, [[17.77, [0.5, 0.9, 1.9]], [20.17, [0.35, 0.85, 1.6]]], [[17.77, [0, 0.75, 0]], [20.17, [0, 0.75, 0]]]); }); }
// 7 20.17-24.2 more bubbles… until you're wearing a bubble suit
function SO7() { const W = insideSoda(); W.hero.group.position.set(0, 0, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { W.setBubbles(0.5 + 0.5 * clamp((t - 20.2) / 3.2), t); W.streams.update(t); W.hero.kind = t < 22 ? 'shrug' : 'cheer'; W.hero.expr = t < 22 ? 'wow' : 'grin';
    camK(W.camera, t, [[20.17, [1.0, 1.2, 2.6]], [24.2, [-0.6, 1.0, 3.0]]], [[20.17, [0, 0.8, 0]], [24.2, [0, 0.8, 0]]]); }); }
// 8 24.2-26.62 and then… you start rising
function SO8() { const W = insideSoda(); W.setBubbles(1, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { W.setBubbles(1, t); const k = clamp((t - 25.1) / 1.6); W.hero.group.position.set(0, 1.2 * k * k, 0); W.hero.floating = k > 0; W.hero.kind = k > 0 ? 'float' : 'idle'; W.hero.expr = k > 0 ? 'wow' : 'raised'; W.streams.update(t);
    camK(W.camera, t, [[24.2, [0.4, 0.15, 2.8]], [26.62, [0.5, 0.4, 3.2]]], [[24.2, [0, 0.9, 0]], [26.62, [0, 1.6, 0]]]); }); }
// 9 26.62-29.3 the bubbles carry you all the way to the top
function SO9() { const W = insideSoda(); W.setBubbles(1, 0); W.hero.floating = true;
  return shotW(W.scene, W.camera, [W.hero], t => { W.setBubbles(1, t); const k = ease((t - 26.62) / 2.6); const y = lerp(1.2, SURF - 1.7, k); W.hero.group.position.set(0, y, 0); W.hero.kind = 'floatwave'; W.hero.expr = 'laugh'; W.streams.update(t);
    camK(W.camera, t, [[26.62, [1.6, y - 1.6, 3.6]], [29.3, [1.6, y - 1.2, 3.6]]], [[26.62, [0, y + 0.9, 0]], [29.3, [0, y + 0.9, 0]]]); }); }
// 10 29.3-32.87 POP! they burst… and you sink right back down
function SO10() { const W = insideSoda(); W.hero.floating = true; const pops = makeSpray(W.scene, 120, new THREE.Color(1.6, 1.4, 1.0), 6, { g: 0, up: [0.3, 0.6], speed: [0.6, 1.2], add: true, spread: 2 });
  return shotW(W.scene, W.camera, [W.hero], t => { const popped = t > 29.6; W.setBubbles(popped ? 1 - clamp((t - 29.6) / 0.3) : 1, t); const k = clamp((t - 30.4) / 2.4); const y = lerp(SURF - 1.7, 2.0, (k * k)); W.hero.group.position.set(0, y, 0);
    W.hero.kind = popped ? 'float' : 'cheer'; W.hero.expr = popped ? (t < 31 ? 'raised' : 'scream') : 'grin'; W.hero.talkOK = !popped || t > 31.8; W.streams.update(t); pops.update(t * 0.8, [{ p: [0, SURF - 1.1, 0.1], dir: [0, 0.5, 0] }], t > 29.6 && t < 30.3 ? 1 : 0, 0.5);
    camK(W.camera, t, [[29.3, [1.4, SURF - 1.6, 3.4]], [30.4, [1.4, SURF - 1.4, 3.6]], [32.87, [2.2, 5.0, 5.2]]], [[29.3, [0, SURF - 0.9, 0]], [30.4, [0, SURF - 0.9, 0]], [32.87, [0, 2.6, 0]]]); }); }
// 11 32.87-36.11 then the bubbles grow again… and up you go
function SO11() { const W = insideSoda(); W.hero.floating = true;
  return shotW(W.scene, W.camera, [W.hero], t => { W.setBubbles(clamp((t - 32.9) / 1.6), t); const k = clamp((t - 34.6) / 1.5); W.hero.group.position.set(0, 1.6 * k * k, 0); W.hero.kind = k > 0 ? 'cheer' : 'idle'; W.hero.expr = k > 0 ? 'grin' : 'smug'; W.streams.update(t);
    camK(W.camera, t, [[32.87, [-1.2, 1.0, 3.0]], [36.11, [-1.4, 1.6, 3.6]]], [[32.87, [0, 0.8, 0]], [36.11, [0, 1.8, 0]]]); }); }
// 12 36.11-39.0 up… down… up… down… (wide)
function SO12() { const W = insideSoda({ fov: 56 }); W.hero.floating = true;
  return shotW(W.scene, W.camera, [W.hero], t => { const ph = (t - 36.11) / 0.68; const up = Math.floor(ph) % 2 === 0; const f = ph % 1; const y = up ? lerp(1, SURF - 2.0, ease(f)) : lerp(SURF - 2.0, 1, ease(f));
    W.hero.group.position.set(0, y, 0); W.setBubbles(up ? 1 : 0.15, t); W.hero.kind = up ? 'cheer' : 'float'; W.hero.expr = up ? 'laugh' : 'wow'; W.streams.update(t);
    camK(W.camera, t, [[36.11, [0, 10, 14.5]], [39.0, [1.5, 10, 13.5]]], [[36.11, [0, 9.5, 0]], [39.0, [0, 9.5, 0]]]); }); }
// 13 39.0-42.14 scientists call this the dancing raisin trick
function SO13() { const W = insideSoda({ fov: 52 }); W.hero.floating = true; const rs = []; for (let i = 0; i < 6; i++) { const r = raisin(0.4 + (i % 3) * 0.08); r.userData.x = -3 + i * 1.2; r.userData.ph = i * 0.37; W.scene.add(r); rs.push(r); }
  return shotW(W.scene, W.camera, [W.hero], t => { const bob = (ph) => { const f = ((t * 0.55 + ph) % 1); return f < 0.5 ? ease(f * 2) : 1 - ease((f - 0.5) * 2); };
    rs.forEach(r => { r.position.set(r.userData.x, 1 + 5 * bob(r.userData.ph), -1.2); r.rotation.y = t + r.userData.ph; }); W.hero.group.position.set(0.3, 1 + 5 * bob(0.15), 0.6); W.setBubbles(bob(0.15) > 0.05 ? 1 : 0.2, t); W.hero.kind = 'cheer'; W.hero.expr = 'laugh'; W.streams.update(t);
    camK(W.camera, t, [[39.0, [0, 4.4, 10.5]], [42.14, [-1, 4.0, 9.5]]], [[39.0, [0, 3.4, 0]], [42.14, [0, 3.4, 0]]]); }); }
// 14 42.14-END congratulations… you're officially a human raisin
function SO14() { const W = insideSoda({ fov: 46 }); W.hero.floating = true; const rs = []; for (let i = 0; i < 4; i++) { const r = raisin(0.42); r.position.set([-1.3, 1.4, -0.8, 1.0][i], SURF - 2.2 + [0.2, -0.3, 0.6, 0.8][i], [-0.4, -0.2, -1.2, -1.0][i]); W.scene.add(r); rs.push(r); }
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.group.position.set(0, SURF - 2.6 + 0.08 * S_(t * 2), 0); W.setBubbles(0.8, t); rs.forEach((r, i) => { r.position.y += 0.002 * S_(t * 2 + i); r.rotation.y = t * 0.5 + i; });
    W.hero.kind = t < 43.4 ? 'hips' : 'cheer'; W.hero.expr = 'grin'; W.streams.update(t);
    camK(W.camera, t, [[42.14, [0.6, SURF - 2.0, 3.6]], [END, [0.2, SURF - 1.9, 3.0]]], [[42.14, [0, SURF - 1.9, 0]], [END, [0, SURF - 1.9, 0]]]); }); }
