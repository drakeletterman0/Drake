// ================================================================ What if you jumped into Saturn's rings?
const RINGER = { ...HERO_HAIR, headwear: [{ type: 'bubble' }], costume: { base: '#f08a3c', shoe: '#e9ecf2', sole: '#5a6070', boots: true, gloves: '#2fb3a4', pants: '#f08a3c',
  parts: [{ type: 'collar', style: 'ring', color: '#cfd4de' }, { type: 'zipper', color: '#ffffff' }, { type: 'patch', x: 190, y: 420, r: 22, color: '#1d2b55', icon: 'planet' },
    { type: 'nameTag', x: 290, y: 414, w: 64, h: 24, text: 'RINGS', size: 14, stripe: '#2fb3a4' }, { type: 'stripes', color: '#ffffff', from: 470, step: 400, w: 12 },
    { type: 'belt', y: 528, color: '#3a3f4c', buckle: '#d9dde6' }, { type: 'pocket', x: 172, y: 552, w: 46, h: 36, color: 'rgba(0,0,0,0.15)' }, { type: 'pocket', x: 294, y: 552, w: 46, h: 36, color: 'rgba(0,0,0,0.15)' }],
  back: g => { g.fillStyle = '#d9dde6'; g.strokeStyle = INK2; g.lineWidth = 7; g.beginPath(); g.roundRect(130, 356, 252, 196, 26); g.fill(); g.stroke(); g.fillStyle = '#2fb3a4'; for (const x of [150, 340]) { g.beginPath(); g.roundRect(x - 12, 372, 24, 150, 10); g.fill(); g.stroke(); } },
  prop: (g, hl, hr) => { g.save(); g.translate(hr[0], hr[1]); g.strokeStyle = INK2; g.lineWidth = 5; g.fillStyle = '#3a3f4c'; g.beginPath(); g.roundRect(-14, -30, 28, 40, 6); g.fill(); g.stroke(); g.fillStyle = '#7dffb0'; g.fillRect(-9, -25, 18, 10); g.restore(); } } };

const saturnTex = canvasTex(1024, 512, (g, w, h) => { const R = rng(31); const cols = ['#e8d3a6', '#d9bb83', '#cfae74', '#e6cf9c', '#c49a5e', '#efe0bb', '#d6b37b'];
  for (let y = 0; y < h; y += 2) { const b = Math.floor((Math.sin(y * 0.045) + Math.sin(y * 0.11 + 2) * 0.6 + 2) * 1.7) % cols.length; g.fillStyle = cols[b]; g.fillRect(0, y, w, 2); }
  g.globalAlpha = 0.12; for (let i = 0; i < 900; i++) { g.fillStyle = R() < 0.5 ? '#fff6dc' : '#9b7448'; g.fillRect(R() * w, R() * h, 20 + R() * 120, 1 + R() * 2); } g.globalAlpha = 1;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(120,150,170,0.45)'); gr.addColorStop(0.18, 'rgba(0,0,0,0)'); gr.addColorStop(0.82, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(120,150,170,0.45)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
// radial ring texture: x = 0 inner edge -> 1 outer edge
const ringTex = canvasTex(1024, 8, (g, w, h) => { const R = rng(5); for (let x = 0; x < w; x++) { const u = x / w; let a = 0, c = 225;
  if (u < 0.22) { a = 0.18 + 0.1 * R(); c = 170; } else if (u < 0.58) { a = 0.75 + 0.2 * R(); c = 235; } else if (u < 0.63) { a = 0.05; } else if (u < 0.93) { a = 0.55 + 0.2 * R(); c = 215; } else if (u < 0.945) a = 0.05; else a = 0.4;
  g.fillStyle = `rgba(${c},${c - 12},${c - 35},${a})`; g.fillRect(x, 0, 1, h); } });
function ringMesh(rIn, rOut) { const geo = new THREE.RingGeometry(rIn, rOut, 256, 1); const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); uv.setXY(i, (r - rIn) / (rOut - rIn), 0.5); }
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: ringTex, transparent: true, side: THREE.DoubleSide, roughness: 0.9, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; }

// big-scale system: Saturn radius 600 at the origin, rings 720..1500 in the y=0 plane
function ringSystem(o = {}) { const { scene, camera } = newScene(o.fov || 46); camera.far = 30000; camera.updateProjectionMatrix(); const sky = spaceSky(scene, 4); sky.scale.setScalar(16);
  const sat = new THREE.Mesh(new THREE.SphereGeometry(600, 96, 64), new THREE.MeshStandardMaterial({ map: saturnTex, roughness: 0.9 })); sat.rotation.z = 0.0; scene.add(sat);
  const rings = ringMesh(720, 1500); scene.add(rings);
  const sun = new THREE.DirectionalLight(0xfff3e0, 2.8); sun.position.set(3000, 900, 1400); scene.add(sun); scene.add(new THREE.AmbientLight(0x4a5070, 0.55));
  const gl = new Float32Array(3000 * 3), R = rng(2); for (let i = 0; i < 3000; i++) gl.set([1150 + (R() - 0.5) * 60, 0.03, (R() - 0.5) * 60], i * 3);
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gl, 3)); scene.add(new THREE.Points(gg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2 * SCALE, sizeAttenuation: false, map: dotTex, transparent: true, opacity: 0.85, depthWrite: false })));
  const hero = makeChar(RINGER, 1.6); scene.add(hero.group); return { scene, camera, hero, sat, rings }; }
// close-up ring field: ice chunks in a thin slab around the origin, Saturn far on the horizon
const iceM = new THREE.MeshStandardMaterial({ color: 0xb4c2d6, roughness: 0.45, metalness: 0.05, flatShading: true, envMap: envTex, envMapIntensity: 0.25 });
const iceDirty = new THREE.MeshStandardMaterial({ color: 0xb9b3a8, roughness: 0.6, flatShading: true });
function ringField(o = {}) { const { scene, camera } = newScene(o.fov || 48); camera.far = 9000; camera.updateProjectionMatrix(); spaceSky(scene, 7).scale.setScalar(6);
  const sat = new THREE.Mesh(new THREE.SphereGeometry(900, 96, 64), new THREE.MeshStandardMaterial({ map: saturnTex, roughness: 0.9 })); sat.position.set(-1200, -40, -3400); scene.add(sat);
  const sun = new THREE.DirectionalLight(0xfff3e0, 1.7); sun.position.set(400, 260, 300); scene.add(sun); scene.add(new THREE.AmbientLight(0x50587a, 0.55));
  const R = rng(o.seed || 11), N = o.n || 2200, geo = new THREE.IcosahedronGeometry(1, 0); const inst = new THREE.InstancedMesh(geo, iceM, N), inst2 = new THREE.InstancedMesh(geo, iceDirty, Math.floor(N / 4));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); const items = [];
  for (let i = 0; i < N + Math.floor(N / 4); i++) { const near = R() < 0.18; const r = near ? 1.6 + R() * 5 : 7 + Math.pow(R(), 0.7) * (o.radius || 120), a = R() * 6.283; const s = near ? 0.03 + R() * 0.09 : 0.06 + Math.pow(R(), 5) * 2.2;
    const p = new THREE.Vector3(Math.cos(a) * r, (R() - 0.5) * (o.thick || 6), Math.sin(a) * r); e.set(R() * 6, R() * 6, R() * 6); q.setFromEuler(e); items.push({ p, s, q: q.clone(), sx: 0.7 + R() * 0.6, sy: 0.6 + R() * 0.5, spin: (R() - 0.5) * 0.3 }); }
  const place = (t) => { items.forEach((it, i) => { const k = i < N ? i : i - N, target = i < N ? inst : inst2; e.set(t * it.spin, t * it.spin * 0.7, 0); q.setFromEuler(e).multiply(it.q);
    m4.compose(it.p, q, new THREE.Vector3(it.s * it.sx, it.s * it.sy, it.s)); target.setMatrixAt(k, m4); }); inst.instanceMatrix.needsUpdate = inst2.instanceMatrix.needsUpdate = true; };
  place(0); scene.add(inst, inst2);
  // fine glitter far away
  const gN = 9000, gp = new Float32Array(gN * 3); for (let i = 0; i < gN; i++) { const r = 10 + Math.pow(R(), 0.6) * 1200, a = R() * 6.283; gp.set([Math.cos(a) * r, (R() - 0.5) * (o.thick || 6) * 1.2, Math.sin(a) * r], i * 3); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3)); scene.add(new THREE.Points(gg, new THREE.PointsMaterial({ color: 0xdfe8f5, size: 2.4 * SCALE, sizeAttenuation: false, transparent: true, opacity: 0.8, map: dotTex, depthWrite: false })));
  const hero = makeChar(RINGER, 1.6); scene.add(hero.group); hero.floating = true;
  return { scene, camera, hero, place, sat, items }; }
function bigChunk(r, seed = 2) { const geo = new THREE.IcosahedronGeometry(r, 2); const p = geo.attributes.position, R = rng(seed);
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)); const n = 0.75 + 0.35 * fbm(v.x / r * 2 + 5, v.y / r * 2 + seed, v.z / r * 2, 3); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y * 0.8, v.z); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, iceM); return m; }
const floatPose = (h, t, base = [0, 0, 0]) => { h.group.position.set(base[0] + 0.08 * S_(t * 0.9), base[1] + 0.12 * S_(t * 1.3), base[2]); };

// 1 0-2.65 jump toward the rings
function SA1() { const W = ringSystem(); W.hero.floating = true;
  return shotW(W.scene, W.camera, [W.hero], t => { const k = ease(t / 2.65); W.hero.group.position.set(1150, lerp(60, 6, k), 0); W.hero.kind = 'floatwave'; W.hero.expr = 'grin'; W.hero.talkOK = true;
    camK(W.camera, t, [[0, [1162, 64, 9]], [2.65, [1160, 12, 8]]], [[0, [1100, 0, -60]], [2.65, [1080, -6, -90]]]); }, [0.35, 0.5, 1.0]); }
// 2 2.65-6.64 from far away the rings look like a solid racetrack
function SA2() { const W = ringSystem({ fov: 50 }); W.hero.group.position.set(1150, 0, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = t < 4.6 ? 'hips' : 'point'; W.hero.expr = 'confident';
    camK(W.camera, t, [[2.65, [1153.5, 1.4, 4.2]], [6.64, [1156, 2.6, 6.2]]], [[2.65, [1149, 1.1, -1]], [6.64, [1146, 0.8, -3]]]); }, [0.3, 0.5, 1.1]); }
// 3 6.64-9.66 you land… and your feet go straight through
function SA3() { const W = ringField({ n: 2400 });
  return shotW(W.scene, W.camera, [W.hero], t => { const k = ease((t - 6.64) / 2.6); W.hero.group.position.set(0, lerp(4.5, -1.6, k), 0); W.hero.kind = t < 7.8 ? 'cheer' : 'float'; W.hero.expr = t < 7.8 ? 'grin' : 'scream'; W.hero.talkOK = false; W.place(t);
    camK(W.camera, t, [[6.64, [0.6, 5.4, 4.6]], [9.66, [0.5, 0.6, 4.0]]], [[6.64, [0, 3.8, 0]], [9.66, [0, -0.6, 0]]]); }); }
// 4 9.66-13.74 billions of chunks of ice (pull back)
function SA4() { const W = ringField({ n: 2600 }); floatPose(W.hero, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { floatPose(W.hero, t); W.hero.kind = 'float'; W.hero.expr = 'wow'; W.place(t);
    camK(W.camera, t, [[9.66, [0.4, 1.3, 3.6]], [13.74, [8, 6, 22]]], [[9.66, [0, 0.8, 0]], [13.74, [-2, 0, -6]]]); }); }
// 5 13.74-16.10 smaller than a grain of sand (glitter around his glove)
function SA5() { const W = ringField({ n: 1800 }); floatPose(W.hero, 0); const dust = makeSpray(W.scene, 220, new THREE.Color(1.6, 1.7, 1.9), 4, { g: 0, up: [0, 0.1], speed: [0.05, 0.2], add: true });
  return shotW(W.scene, W.camera, [W.hero], t => { floatPose(W.hero, t); W.hero.kind = 'reach'; W.hero.expr = 'focus'; W.place(t); dust.update(t * 0.3, [{ p: [0.45, 1.05, 0.2], dir: [0.3, 0.1, 0.3] }], 1, 3);
    camK(W.camera, t, [[13.74, [0.9, 1.25, 1.9]], [16.1, [0.75, 1.2, 1.6]]], [[13.74, [0.25, 1.0, 0]], [16.1, [0.3, 1.0, 0]]]); }); }
// 6 16.10-18.34 some are as big as mountains
function SA6() { const W = ringField({ n: 1600 }); const m = bigChunk(36, 4); m.position.set(-10, 14, -120); W.scene.add(m); floatPose(W.hero, 0, [1.3, 0, 0]);
  return shotW(W.scene, W.camera, [W.hero], t => { floatPose(W.hero, t, [1.3, 0, 0]); W.hero.kind = 'frozen'; W.hero.expr = 'wow'; W.place(t); m.rotation.y = t * 0.03;
    camK(W.camera, t, [[16.1, [1.6, 0.2, 5.5]], [18.34, [2.2, -0.2, 7.5]]], [[16.1, [-1, 4, -20]], [18.34, [-2, 7, -30]]]); }); }
// 7 18.34-20.64 you'd think they'd smash you to pieces
function SA7() { const W = ringField({ n: 1600 }); const m = bigChunk(3.2, 9); W.scene.add(m); floatPose(W.hero, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { floatPose(W.hero, t); const k = easeOut(clamp((t - 18.34) / 1.9)); m.position.set(lerp(-26, -4.6, k), lerp(3, 1.3, k), lerp(-30, -2.5, k)); m.rotation.set(t * 0.8, t * 0.5, 0);
    W.hero.kind = 'frozen'; W.hero.expr = 'scream'; W.hero.talkOK = false; W.place(t);
    camK(W.camera, t, [[18.34, [1.8, 1.5, 5.2]], [20.64, [1.5, 1.4, 4.6]]], [[18.34, [-1.5, 1.2, -1]], [20.64, [-1.6, 1.2, -1]]], 0.02 * S_(t * 18) * clamp((t - 19.6) * 2)); }); }
// 8 20.64-23.53 they all orbit at the same speed as you
function SA8() { const W = ringField({ n: 2200 }); floatPose(W.hero, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { floatPose(W.hero, t); W.hero.kind = 'shrug'; W.hero.expr = 'smug'; W.place(t); W.sat.position.x = -1200 + (t - 20.64) * 60;
    const a = (t - 20.64) * 0.35; camK(W.camera, t, [[20.64, [Math.sin(a) * 5.5, 1.6, Math.cos(a) * 5.5]], [23.53, [Math.sin(a) * 5.5, 1.6, Math.cos(a) * 5.5]]], [[20.64, [0, 0.8, 0]], [23.53, [0, 0.8, 0]]]); }); }
// 9 23.53-27.95 the ice drifts past you… slower than an ant crawls
function SA9() { const W = ringField({ n: 1800 }); floatPose(W.hero, 0); const m = bigChunk(0.55, 3); W.scene.add(m);
  return shotW(W.scene, W.camera, [W.hero], t => { floatPose(W.hero, t); m.position.set(lerp(2.4, 0.9, (t - 23.53) / 4.4), 1.05, 0.5); m.rotation.y = t * 0.1; W.hero.kind = t < 25.6 ? 'idle' : 'point'; W.hero.expr = t < 25.6 ? 'raised' : 'smug'; W.place(t);
    camK(W.camera, t, [[23.53, [1.7, 1.4, 3.6]], [27.95, [1.4, 1.3, 3.1]]], [[23.53, [0.6, 1.0, 0]], [27.95, [0.6, 1.0, 0]]]); }); }
// 10 27.95-31.44 look down… stars right through the ring
function SA10() { const W = ringField({ n: 700, thick: 3 }); floatPose(W.hero, 0, [0, 0.6, 0]);
  return shotW(W.scene, W.camera, [W.hero], t => { floatPose(W.hero, t, [0, 0.6, 0]); W.hero.kind = 'float'; W.hero.expr = 'wow'; W.place(t);
    camK(W.camera, t, [[27.95, [1.1, 3.0, 1.9]], [31.44, [0.9, 3.3, 1.6]]], [[27.95, [-0.6, -5, -2.5]], [31.44, [-0.7, -6, -2.6]]]); }); }
// 11 31.44-34.40 only about thirty feet thick (edge-on)
function SA11() { const W = ringField({ n: 2600, thick: 9 }); floatPose(W.hero, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { floatPose(W.hero, t); W.hero.kind = 'hips'; W.hero.expr = 'raised'; W.place(t);
    camK(W.camera, t, [[31.44, [0, 0.4, 16]], [34.4, [0, 0.3, 24]]], [[31.44, [0, 0.4, 0]], [34.4, [0, 0.3, 0]]]); }); }
// 12 34.40-38.29 a hundred and seventy thousand miles across (huge pull-back)
function SA12() { const W = ringSystem({ fov: 50 }); W.hero.group.position.set(1150, 0, 0); W.hero.floating = true;
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = 'floatwave'; W.hero.expr = 'wow'; const k = Math.pow(ease((t - 34.4) / 3.6), 1.6);
    const d = lerp(5, 5200, k); camK(W.camera, t, [[34.4, [1150 + 0.02 * d, 0.6 + d * 0.34, d]], [38.29, [1150 + 0.02 * d, 0.6 + d * 0.34, d]]], [[34.4, [lerp(1150, 0, k), 0.6, 0]], [38.29, [lerp(1150, 0, k), 0.6, 0]]]); }, [0.3, 0.5, 1.1]); }
// 13 38.29-41.98 to scale, a sheet of paper is a hundred times thicker
function SA13() { const W = ringSystem({ fov: 40 }); W.hero.group.visible = false;
  const paperTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9cc3e6'; g.lineWidth = 3; for (let y = 60; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeStyle = '#e8a0a0'; g.beginPath(); g.moveTo(70, 0); g.lineTo(70, h); g.stroke(); });
  const paper = new THREE.Mesh(new THREE.BoxGeometry(3000, 22, 3000), [toonish(0xe9e6dc), toonish(0xe9e6dc), new THREE.MeshStandardMaterial({ map: paperTex }), toonish(0xdcd8cc), toonish(0xe9e6dc), toonish(0xe9e6dc)]); paper.visible = false;
  return shotW(W.scene, W.camera, [W.hero], t => { const k = ease((t - 38.29) / 2.2); paper.position.y = lerp(-2600, -320, k); paper.rotation.z = 0.04; paper.rotation.x = 0.22;
    camK(W.camera, t, [[38.29, [-400, 260, 5600]], [41.98, [200, 30, 4800]]], [[38.29, [0, 0, 0]], [41.98, [0, 0, 0]]]); }, [0.3, 0.5, 1.1]); }
// 14 41.98-END grab a house-sized chunk… and surf it around Saturn
function SA14() { const W = ringField({ n: 2200 }); const board = bigChunk(2.6, 6); board.scale.set(1.6, 0.55, 1.0); W.scene.add(board); W.hero.floating = false; const trail = makeSpray(W.scene, 160, new THREE.Color(1.5, 1.6, 1.8), 5, { g: 0, up: [0, 0.2], speed: [0.5, 1], add: true });
  return shotW(W.scene, W.camera, [W.hero], t => { const d = (t - 41.98); const x = d * 6; board.position.set(x, -0.6 + 0.4 * S_(t * 1.4), 0); board.rotation.set(0.06 * S_(t * 2), 0, 0.08 * S_(t * 1.6));
    W.hero.group.position.set(x, board.position.y + 1.25, 0); W.hero.kind = t < 44.2 ? 'reach' : 'cheer'; W.hero.expr = 'laugh'; W.place(t); trail.update(t, [{ p: [x - 3.5, board.position.y, 0], dir: [-1, 0, 0] }], 1, 1.2);
    camK(W.camera, t, [[41.98, [x + 4.5, 2.6, 6.5]], [END, [x + 2.5, 3.4, 8.5]]], [[41.98, [x, 0.8, 0]], [END, [x, 0.9, 0]]]); }); }
