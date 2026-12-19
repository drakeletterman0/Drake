// ================================================================ What if you got trapped inside the Great Pyramid?
const DIGGER = { ...HERO_HAIR, headwear: [{ type: 'pith', color: '#d8c49a' }], costume: { base: '#b89a62', shoe: '#5a3a22', sole: '#2b1d12', boots: true, pants: '#6d5a3a',
  parts: [{ type: 'collar', color: '#a3864f' }, { type: 'scarf', color: '#c8402e' }, { type: 'pocket', x: 172, y: 404, w: 54, h: 50, color: 'rgba(60,40,20,0.25)' }, { type: 'pocket', x: 286, y: 404, w: 54, h: 50, color: 'rgba(60,40,20,0.25)' },
    { type: 'buttons', ys: [470, 506], color: '#5a3a22', r: 6 }, { type: 'suspenders', color: '#5a3a22' }, { type: 'belt', y: 540, color: '#4a2f1a', buckle: '#d9b44a' }, { type: 'patch', x: 300, y: 520, r: 18, color: '#d9b44a', icon: 'text', text: '𓂀', iconColor: '#1d1d22', ring: '#1d1d22' }],
  overlay: g => { g.strokeStyle = INK2; g.lineWidth = 5; g.fillStyle = '#7a5532'; g.beginPath(); g.roundRect(300, 520, 70, 56, 10); g.fill(); g.stroke(); g.beginPath(); g.moveTo(200, 330); g.lineTo(335, 522); g.stroke(); },
  // flaming torch in the right hand
  prop: (g, hl, hr) => { g.save(); g.translate(hr[0], hr[1]); g.rotate(-0.25); g.strokeStyle = INK2; g.lineWidth = 6; g.fillStyle = '#6b4423'; g.beginPath(); g.roundRect(-8, -86, 16, 96, 6); g.fill(); g.stroke();
    g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(0, -150); g.quadraticCurveTo(30, -110, 18, -88); g.lineTo(-18, -88); g.quadraticCurveTo(-30, -110, 0, -150); g.fill(); g.stroke(); g.fillStyle = '#ffe27a'; g.beginPath(); g.moveTo(0, -128); g.quadraticCurveTo(14, -104, 8, -92); g.lineTo(-8, -92); g.quadraticCurveTo(-14, -104, 0, -128); g.fill(); g.restore(); } } };

const sandTex = pixelTex(512, 512, (x, y, p) => { const n = fbm(x / 60, y / 60, 2, 5), m = hash(x, y, 7); const v = 0.8 + 0.22 * n + 0.08 * (m - 0.5); p[0] = 226 * v; p[1] = 188 * v; p[2] = 128 * v; }, { repeat: [40, 40] });
const stoneTex = (base = [206, 182, 140], seed = 3) => pixelTex(512, 512, (x, y, p) => { const row = Math.floor(y / 64), off = (row % 2) * 48, col = Math.floor((x + off) / 96); const edge = (y % 64) < 4 || ((x + off) % 96) < 4;
  const n = fbm(x / 40, y / 40, seed, 4), j = hash(col, row, seed); const v = (0.78 + 0.25 * n + 0.12 * (j - 0.5)) * (edge ? 0.55 : 1); p[0] = base[0] * v; p[1] = base[1] * v; p[2] = base[2] * v; });
const limeTex = stoneTex(); const darkLime = stoneTex([150, 128, 96], 9);
const graniteTex = pixelTex(512, 512, (x, y, p) => { const n = fbm(x / 30, y / 30, 4, 4), s = hash(x, y, 2); const v = 0.7 + 0.3 * n; const fleck = s > 0.93 ? 0.5 : s < 0.06 ? 1.4 : 1; p[0] = 150 * v * fleck; p[1] = 62 * v * fleck; p[2] = 54 * v * fleck; }, { repeat: [3, 2] });
const stoneM = (tex, rep = [4, 4]) => { const t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }); };
// the Great Pyramid built in stepped courses (real scale: base 230 m, height 146 m)
function greatPyramid(scale = 1, mat) { const g = new THREE.Group(); const m = mat || stoneM(limeTex, [40, 1]); const N = 72, H = 146 / N;
  for (let k = 0; k < N; k++) { const s = 230 * (1 - k / N); const c = box(s, H, s, m, 0, H * (k + 0.5), 0); c.material = m; g.add(c); } g.scale.setScalar(scale); return g; }
function desert(o = {}) { const { scene, camera } = newScene(o.fov || 46); camera.far = 4000; camera.updateProjectionMatrix(); skyDome(scene, [[0, '#3f7fc8'], [0.42, '#9cc4e6'], [0.5, '#f3dcb0'], [1, '#c9a46a']], 2000); scene.fog = new THREE.Fog(0xf0d9b0, 200, 1800);
  const geo = new THREE.PlaneGeometry(4000, 4000, 160, 160); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const d = Math.hypot(x, y); p.setZ(i, d < 300 ? 0 : 6 * Math.sin(x / 60) * Math.cos(y / 80) * clamp((d - 300) / 300)); }
  geo.computeVertexNormals(); const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const pyr = greatPyramid(1); pyr.position.set(0, 0, -260); scene.add(pyr); for (const [x, z, s] of [[-330, -520, 0.93], [-560, -760, 0.45]]) { const q = greatPyramid(s); q.position.set(x, 0, z); scene.add(q); }
  const sun = sunLight(scene, [-60, 90, 50], 30, 0xfff0d0, 2.8); scene.add(new THREE.HemisphereLight(0xdfeaff, 0xc9a46a, 1.0));
  const R = rng(4); for (let i = 0; i < 40; i++) { const r = box(0.4 + R() * 1.6, 0.3 + R() * 0.8, 0.4 + R() * 1.4, stoneM(limeTex, [1, 1]), (R() - 0.5) * 80, 0.2, -10 - R() * 80); r.rotation.y = R() * 3; scene.add(r); }
  const hero = makeChar(DIGGER, 1.6); scene.add(hero.group); return { scene, camera, hero, pyr }; }
// interior kit: torch-lit stone spaces
function interior(o = {}) { const { scene, camera } = newScene(o.fov || 50); scene.background = new THREE.Color(0x0a0604); scene.fog = new THREE.FogExp2(0x120a05, o.fog || 0.06); scene.add(new THREE.AmbientLight(0x6a5040, 0.35));
  const hero = makeChar(DIGGER, 1.6); scene.add(hero.group); const torch = new THREE.PointLight(0xffa040, 18, 16, 1.6); torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); scene.add(torch);
  const flick = (t) => { torch.intensity = (o.torch || 18) * (0.85 + 0.1 * S_(t * 13) + 0.05 * S_(t * 31)); const p = hero.group.position; torch.position.set(p.x + 0.45, p.y + 1.55, p.z + 0.3); };
  const embers = makeSpray(scene, 40, new THREE.Color(2.0, 0.9, 0.3), 4, { g: -0.4, up: [0.2, 0.4], speed: [0.05, 0.1], add: true, spread: 0.3 });
  return { scene, camera, hero, torch, flick, embers }; }
function tunnel(W, len = 40, w = 1.1, h = 1.2) { const m = stoneM(limeTex, [len / 2, 1]); const g = new THREE.Group();
  g.add(box(w, 0.2, len, stoneM(darkLime, [1, len / 2]), 0, -0.1, -len / 2 + 2)); g.add(box(w + 0.4, 0.3, len, m, 0, h + 0.15, -len / 2 + 2));
  for (const s of [-1, 1]) g.add(box(0.3, h, len, m, s * (w / 2 + 0.15), h / 2, -len / 2 + 2)); W.scene.add(g); return g; }
function gallery(W) { const g = new THREE.Group(); const len = 46, m = stoneM(limeTex, [10, 1]); const slope = Math.atan(0.47);
  const floor = box(2.1, 0.3, len, stoneM(darkLime, [1, 12]), 0, 0, 0); g.add(floor);
  for (let k = 0; k < 7; k++) { const inset = k * 0.08; for (const s of [-1, 1]) g.add(box(0.5, 1.2, len, m, s * (1.3 + 0.25 - inset), 0.9 + k * 1.2, 0)); }
  g.add(box(1.4, 0.4, len, m, 0, 0.9 + 7 * 1.2, 0)); for (const s of [-1, 1]) g.add(box(0.5, 0.6, len, stoneM(darkLime, [1, 10]), s * 0.8, 0.3, 0));
  g.rotation.x = slope; W.scene.add(g); return { g, slope, len }; }
function chamber(W) { const g = new THREE.Group(); const L = 10.5, D = 5.2, H = 5.8, gm = new THREE.MeshStandardMaterial({ map: graniteTex, roughness: 0.55, metalness: 0.05, envMap: envTex, envMapIntensity: 0.2 });
  g.add(box(L, 0.3, D, gm, 0, -0.15, 0)); g.add(box(L, 0.3, D, gm, 0, H + 0.15, 0)); for (const s of [-1, 1]) { g.add(box(L, H, 0.3, gm, 0, H / 2, s * (D / 2 + 0.15))); g.add(box(0.3, H, D, gm, s * (L / 2 + 0.15), H / 2, 0)); }
  for (let i = 0; i < 9; i++) g.add(box(0.06, 0.06, D, darkM, -L / 2 + 1.1 * (i + 0.6), H - 0.02, 0));
  const sar = new THREE.Group(); const sm = gm; sar.add(box(2.3, 0.15, 1.0, sm, 0, 0.08, 0)); for (const s of [-1, 1]) { sar.add(box(2.3, 1.05, 0.15, sm, 0, 0.55, s * 0.42)); sar.add(box(0.15, 1.05, 1.0, sm, s * 1.08, 0.55, 0)); } sar.position.set(3.2, 0, 0.4); g.add(sar);
  // two small shafts in the north and south walls
  const shafts = []; for (const s of [-1, 1]) { const sh = box(0.24, 0.24, 0.1, new THREE.MeshBasicMaterial({ color: 0x050302 }), -1.5, 0.95, s * (D / 2 + 0.005)); g.add(sh); shafts.push(sh); }
  W.scene.add(g); return { g, sar, shafts, L, D, H }; }
function cutaway(o = {}) { const { scene, camera } = newScene(o.fov || 44); scene.background = new THREE.Color(0x0b1424); const shape = new THREE.Shape(); shape.moveTo(-115, 0); shape.lineTo(115, 0); shape.lineTo(0, 146); shape.lineTo(-115, 0);
  const tri = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 6, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: (() => { const t = limeTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.05, 0.05); return t; })(), roughness: 0.9, transparent: true, opacity: o.opacity || 0.95 }));
  tri.position.z = -3; scene.add(tri); const line = (pts, col, w = 2.2) => { const geo = new THREE.BufferGeometry().setFromPoints(pts.map(([x, y]) => new THREE.Vector3(x, y, 3.2))); const m = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: col })); scene.add(m); return m; };
  const rooms = []; const room = (x, y, w, h, col) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col })); r.position.set(x, y, 3.1); scene.add(r); rooms.push(r); return r; };
  room(0, -6, 14, 4, 0x2a1a10); room(0, 21, 5.8, 6, 0x2a1a10); room(10, 43, 10.5, 5.8, 0x8a2a24); // subterranean, queen's, king's
  const gal = new THREE.Mesh(new THREE.PlaneGeometry(47, 3.2), new THREE.MeshBasicMaterial({ color: 0x2a1a10 })); gal.position.set(-10, 33, 3.1); gal.rotation.z = Math.atan(0.47); scene.add(gal);
  const voidM = new THREE.Mesh(new THREE.PlaneGeometry(30, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 1.8, 2.2), transparent: true, opacity: 0 })); voidM.position.set(-10, 43, 3.15); voidM.rotation.z = Math.atan(0.47); scene.add(voidM);
  const shaft1 = line([[13, 45], [70, 95]], 0xffd27a), shaft2 = line([[7, 45], [-60, 100]], 0xffd27a);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-50, 120, 200); scene.add(sun); scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(260, 2.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.6, 2.0), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); scan.position.z = 3.4; scene.add(scan);
  const star = makeSpray(scene, 1, new THREE.Color(1, 1, 1), 1); star.pts.visible = false;
  return { scene, camera, voidM, scan, gal, shafts: [shaft1, shaft2] }; }

// 1 0-3.02 the Great Pyramid towers over you
function PY1() { const W = desert({ fov: 50 }); W.hero.group.position.set(0.4, 0, -36);
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = t < 1.6 ? 'walk' : 'point'; W.hero.expr = t < 1.6 ? 'wow' : 'raised'; W.hero.group.position.z = -36 - (t < 1.6 ? t * 0.8 : 1.3);
    camK(W.camera, t, [[0, [2.0, 0.9, -28]], [3.02, [1.6, 1.0, -30.5]]], [[0, [0, 40, -260]], [3.02, [0, 22, -260]]]); }, [0.25, 0.5, 1.3]); }
// 2 3.02-4.74 you crawl through a tunnel
function PY2() { const W = interior(); tunnel(W, 40, 1.1, 1.2); W.hero.group.scale.set(1, 0.72, 1);
  return shotW(W.scene, W.camera, [W.hero], t => { const z = -(t - 3.02) * 1.2; W.hero.group.position.set(0, 0, z); W.hero.kind = 'walk'; W.hero.expr = 'focus'; W.flick(t); W.embers.update(t, [{ p: [0.45, 1.2, z], dir: [0, 0, 0] }], 1, 1.5);
    camK(W.camera, t, [[3.02, [0.25, 0.9, z + 2.6]], [4.74, [0.25, 0.85, z + 2.3]]], [[3.02, [0, 0.7, z]], [4.74, [0, 0.7, z]]]); }); }
// 3 4.74-8.10 a giant stone block slams down behind you
function PY3() { const W = interior(); tunnel(W, 40, 1.1, 1.2); W.hero.group.scale.set(1, 0.72, 1); W.hero.group.position.set(0, 0, -2.2);
  const blk = box(1.3, 1.3, 1.0, stoneM(darkLime, [1, 1]), 0, 3, 0.2); W.scene.add(blk); const dust = makeSpray(W.scene, 260, new THREE.Color(0.75, 0.62, 0.45), 14, { g: 0.6, up: [0.3, 0.8], speed: [0.6, 1.8], spread: 1.5, opacity: 0.5 });
  return shotW(W.scene, W.camera, [W.hero], t => { const k = clamp((t - 6.2) / 0.22); blk.position.y = lerp(2.0, 0.65, k * k); W.hero.kind = t < 6.4 ? 'walk' : 'frozen'; W.hero.expr = t < 6.4 ? 'focus' : 'scream'; W.hero.talkOK = t < 6.3; W.flick(t);
    dust.update(t * 0.6, [{ p: [0, 0.1, 0.0], dir: [0, 0, -1] }], t > 6.42 && t < 7.4 ? 1 : 0, 1.3); const sh = t > 6.42 ? 0.06 * Math.exp(-(t - 6.42) * 4) * S_(t * 70) : 0;
    camK(W.camera, t, [[4.74, [0.3, 0.75, -4.4]], [8.10, [0.25, 0.8, -4.9]]], [[4.74, [0, 0.6, 0]], [8.10, [0, 0.6, 0]]], sh); }); }
// 4 8.10-9.46 you're sealed in
function PY4() { const W = interior({ torch: 14 }); tunnel(W, 40, 1.1, 1.2); W.hero.group.scale.set(1, 0.72, 1); W.hero.group.position.set(0, 0, -2.2); W.scene.add(box(1.3, 1.3, 1.0, stoneM(darkLime, [1, 1]), 0, 0.65, 0.2));
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = 'idle'; W.hero.expr = 'nervous'; W.flick(t); camK(W.camera, t, [[8.10, [0.2, 0.95, -3.5]], [9.46, [0.15, 0.9, -3.2]]], [[8.10, [0, 0.85, -2.2]], [9.46, [0, 0.85, -2.2]]]); }); }
// 5 9.46-12.86 over two million stone blocks around you (fly along the steps)
function PY5() { const W = desert({ fov: 44 }); W.hero.group.visible = false;
  return shotW(W.scene, W.camera, [W.hero], t => { const k = ease((t - 9.46) / 3.4); camK(W.camera, t, [[9.46, [60, 8, -140]], [12.86, [140, 120, 20]]], [[9.46, [0, 30, -260]], [12.86, [0, 60, -260]]]); }, [0.25, 0.5, 1.3]); }
// 6 12.86-14.98 most of them weigh more than a car
function miniCar() { const g = new THREE.Group(); const red = toonish(0xd8312e, { metalness: 0.3, roughness: 0.4, envMap: envTex }); g.add(box(1.8, 0.5, 0.9, red, 0, 0.45, 0)); g.add(box(0.9, 0.4, 0.82, glassM, -0.1, 0.9, 0)); g.add(box(0.95, 0.06, 0.85, red, -0.1, 1.12, 0));
  for (const [x, z] of [[0.6, 0.45], [-0.6, 0.45], [0.6, -0.45], [-0.6, -0.45]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 16), darkM); w.rotation.x = Math.PI / 2; w.position.set(x, 0.22, z); g.add(w); } g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function PY6() { const W = desert({ fov: 44 }); W.hero.group.position.set(0.2, 0, -100); const b = box(1.6, 1.2, 1.4, stoneM(limeTex, [1, 1]), -1.6, 0.6, -101); W.scene.add(b); const c = miniCar(); c.position.set(1.5, 0, -101.4); c.rotation.y = -0.4; W.scene.add(c);
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = 'shrug'; W.hero.expr = 'wow'; camK(W.camera, t, [[12.86, [0.6, 1.6, -94.5]], [14.98, [0.2, 1.4, -95.5]]], [[12.86, [0, 0.8, -101]], [14.98, [0, 0.8, -101]]]); }); }
// 7 14.98-18.91 climbing the Grand Gallery, twenty-eight feet tall
function PY7() { const W = interior({ fog: 0.035, torch: 26 }); const G = gallery(W); const dir = new THREE.Vector3(0, Math.sin(G.slope), -Math.cos(G.slope));

  return shotW(W.scene, W.camera, [W.hero], t => { const s = -14 + (t - 14.98) * 1.4; const base = new THREE.Vector3(0, 0.15, 0).addScaledVector(dir, s); W.hero.group.position.copy(base); W.hero.kind = 'walk'; W.hero.expr = t < 16.6 ? 'wow' : 'focus'; W.flick(t);
    const cp = base.clone().addScaledVector(dir, -4.2).add(new THREE.Vector3(0.5, 0.6, 0)); const lk = base.clone().addScaledVector(dir, 6).add(new THREE.Vector3(0, 3.2, 0)); camK(W.camera, t, [[14.98, [cp.x, cp.y, cp.z]], [18.91, [cp.x, cp.y, cp.z]]], [[14.98, [lk.x, lk.y, lk.z]], [18.91, [lk.x, lk.y, lk.z]]]); }, [0.3, 0.5, 1.2]); }
// 8 18.91-21.39 at the top… the King's Chamber
function PY8() { const W = interior({ fog: 0.04, torch: 24 }); const C = chamber(W); W.hero.group.position.set(-3.8, 0, 1.0);
  return shotW(W.scene, W.camera, [W.hero], t => { const k = ease((t - 18.91) / 2.2); W.hero.group.position.x = lerp(-3.8, -1.4, k); W.hero.kind = k < 1 ? 'walk' : 'hips'; W.hero.expr = 'wow'; W.flick(t);
    camK(W.camera, t, [[18.91, [-5.0, 1.5, 2.3]], [21.39, [-4.9, 1.9, 2.3]]], [[18.91, [-1.5, 1.1, 0.4]], [21.39, [1.5, 1.6, 0]]]); }); }
// 9 21.39-24.16 a room made of solid red granite
function PY9() { const W = interior({ fog: 0.03, torch: 26 }); const C = chamber(W); W.hero.group.position.set(-1.0, 0, -1.0);
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = 'point'; W.hero.expr = 'raised'; W.flick(t); const a = (t - 21.39) * 0.25;
    camK(W.camera, t, [[21.39, [-3.6, 1.3, 2.2]], [24.16, [-3.9, 1.6, 2.0]]], [[21.39, [-1, 2.2, -2.6]], [24.16, [3, 3.4, -2.6]]]); }); }
// 10 24.16-28.29 but it's empty — robbers took everything
function PY10() { const W = interior({ fog: 0.03, torch: 24 }); const C = chamber(W); W.hero.group.position.set(3.0, 0, -0.7); const dust = makeSpray(W.scene, 120, new THREE.Color(1.2, 1.0, 0.7), 4, { g: -0.05, up: [0.05, 0.1], speed: [0.02, 0.06], add: true, spread: 0.6, opacity: 0.6 });
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = t < 25.4 ? 'reach' : 'shrug'; W.hero.expr = t < 25.4 ? 'focus' : 'sideeye'; W.flick(t); dust.update(t * 0.2, [{ p: [3.2, 0.6, 0.4], dir: [0, 0, 0] }], 1, 6);
    camK(W.camera, t, [[24.16, [4.4, 2.5, 2.8]], [28.29, [4.2, 2.3, 2.6]]], [[24.16, [3.0, 0.9, -0.2]], [28.29, [3.0, 1.0, -0.2]]]); }); }
// 11 28.29-31.61 two tiny shafts in the walls
function PY11() { const W = interior({ fog: 0.03, torch: 24 }); const C = chamber(W); W.hero.group.position.set(-0.6, 0, 1.0);
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = 'point'; W.hero.expr = t < 30 ? 'raised' : 'wow'; W.flick(t);
    camK(W.camera, t, [[28.29, [0.6, 1.4, 0.6]], [31.61, [-0.6, 1.1, 0.3]]], [[28.29, [-1.5, 0.95, -2.6]], [31.61, [-1.5, 0.95, -2.6]]]); }); }
// 12 31.61-33.91 one leads all the way outside (fly up the shaft to daylight)
function PY12() { const { scene, camera } = newScene(60); scene.background = new THREE.Color(0x0a0604); const m = stoneM(limeTex, [1, 30]); const L = 80, g = new THREE.Group();
  for (const [x, y] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) g.add(box(x ? 0.25 : 1.2, y ? 0.25 : 1.2, L, m, x, y, -L / 2)); const sky = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.3, 2.0) })); sky.position.z = -L; g.add(sky);
  g.rotation.x = 0.5; scene.add(g); const light = new THREE.PointLight(0xfff2d0, 30, 60, 1.2); light.position.set(0, 0, -L + 2).applyEuler(g.rotation); scene.add(light); scene.add(new THREE.AmbientLight(0x8a6a50, 1.4));
  return { scene, camera, bloom: [0.6, 0.6, 0.9], update(t) { const k = Math.pow(clamp((t - 31.61) / 2.3), 1.7); const p = new THREE.Vector3(0, 0, -2 - k * (L - 6)).applyEuler(g.rotation); camera.position.copy(p); const f = new THREE.Vector3(0, 0, -L).applyEuler(g.rotation); camera.lookAt(f); } }; }
// 13 33.91-34.99 fresh air!
function PY13() { const W = interior({ fog: 0.03, torch: 22 }); const C = chamber(W); W.hero.group.position.set(-1.5, 0, -1.4); const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.4, 3, 12, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.5, 1.2), transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })); beam.position.set(-1.5, 1.4, -2.0); beam.rotation.x = -0.8; W.scene.add(beam);
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = 'relax'; W.hero.expr = 'grin'; W.flick(t); camK(W.camera, t, [[33.91, [-0.6, 1.3, 1.4]], [34.99, [-0.8, 1.3, 1.1]]], [[33.91, [-1.5, 1.0, -1.4]], [34.99, [-1.5, 1.0, -1.4]]]); }, [0.4, 0.5, 1.0]); }
// 14 34.99-37.72 but scientists found something else in here (cosmic-ray scan)
function PY14() { const W = cutaway({ fov: 44 });
  return { scene: W.scene, camera: W.camera, bloom: [0.6, 0.5, 0.9], update(t) { const k = ((t - 35.2) / 2.2); W.scan.material.opacity = t > 35.2 ? 0.7 : 0; W.scan.position.y = lerp(0, 146, clamp(k)); W.voidM.material.opacity = t > 36.6 ? 0.35 * (0.6 + 0.4 * S_(t * 8)) : 0;
    camK(W.camera, t, [[34.99, [0, 70, 300]], [37.72, [0, 62, 260]]], [[34.99, [0, 62, 0]], [37.72, [0, 58, 0]]]); } }; }
// 15 37.72-41.52 a hidden empty space… over a hundred feet long
function PY15() { const W = cutaway({ fov: 40 });
  return { scene: W.scene, camera: W.camera, bloom: [0.7, 0.5, 0.9], update(t) { W.voidM.material.opacity = 0.55 + 0.35 * S_(t * 4); camK(W.camera, t, [[37.72, [-6, 50, 150]], [41.52, [-10, 44, 90]]], [[37.72, [-6, 40, 0]], [41.52, [-10, 42, 0]]]); } }; }
// 16 41.52-END nobody has ever been inside it… and you're the closest anyone's ever been
function PY16() { const W = interior({ fog: 0.03, torch: 26 }); const G = gallery(W); const dir = new THREE.Vector3(0, Math.sin(G.slope), -Math.cos(G.slope)); const base = new THREE.Vector3(0, 0.15, 0).addScaledVector(dir, 4); W.hero.group.position.copy(base);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.4, 1.8), transparent: true, opacity: 0.0, depthWrite: false })); glow.position.copy(base).add(new THREE.Vector3(0, 9.6, 0)); glow.rotation.x = -Math.PI / 2 + G.slope; W.scene.add(glow);
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = t < 43.6 ? 'point' : 'hips'; W.hero.expr = t < 43.6 ? 'wow' : 'grin'; W.flick(t); glow.material.opacity = clamp((t - 42) / 1.5) * (0.35 + 0.15 * S_(t * 5));
    camK(W.camera, t, [[41.52, [base.x + 0.6, base.y + 1.3, base.z + 3.6]], [END, [base.x + 0.3, base.y + 2.2, base.z + 4.6]]], [[41.52, [base.x, base.y + 1.6, base.z - 2]], [END, [base.x, base.y + 2.6, base.z - 2.5]]]); }, [0.4, 0.5, 1.0]); }
