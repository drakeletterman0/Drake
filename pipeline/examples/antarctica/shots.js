// ================================================================ What if you got stranded alone in Antarctica?  (cold blue/white, slow drone sweeps, field-log HUD)
const POLAR = { ...HERO_HAIR, headwear: [{ type: 'hood', color: '#d8312e' }, { type: 'goggles', color: '#7fd0ff' }], costume: { base: '#d8312e', shoe: '#3a2a22', sole: '#1d1d22', boots: true, gloves: '#2a2a30', pants: '#2b3346',
  parts: [{ type: 'collar', color: '#f2efe8' }, { type: 'zipper', color: '#1d1d22' }, { type: 'stripes', color: '#e8eef6', from: 450, step: 90, w: 12 },
    { type: 'nameTag', x: 290, y: 410, w: 66, h: 24, text: 'SOLO', size: 14, stripe: '#7fd0ff' }, { type: 'patch', x: 194, y: 418, r: 20, color: '#1d2b55', icon: 'text', text: '❄', iconColor: '#ffffff', ring: '#e8eef6' },
    { type: 'pocket', x: 168, y: 510, w: 54, h: 50, color: 'rgba(0,0,0,0.16)' }, { type: 'pocket', x: 290, y: 510, w: 54, h: 50, color: 'rgba(0,0,0,0.16)' }, { type: 'belt', y: 566, color: '#1d1d22', buckle: '#c9ccd1' }],
  // puffy quilting + fur trim
  draw: g => { g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 4; for (let y = 360; y < 620; y += 44) { g.beginPath(); g.moveTo(130, y); g.quadraticCurveTo(256, y + 14, 382, y); g.stroke(); } },
  overlay: g => { g.fillStyle = '#f2efe8'; for (let x = 140; x < 380; x += 16) { g.beginPath(); g.arc(x, 612, 10, 0, 7); g.fill(); } },
  prop: (g, hl, hr) => { g.save(); g.translate(hr[0], hr[1]); g.rotate(-0.3); g.strokeStyle = INK2; g.lineWidth = 5; g.fillStyle = '#5a5f6a'; g.beginPath(); g.roundRect(-6, -90, 12, 100, 4); g.fill(); g.stroke(); g.fillStyle = '#c9ccd1'; g.beginPath(); g.moveTo(-6, -90); g.lineTo(-40, -96); g.lineTo(-40, -80); g.lineTo(-6, -78); g.closePath(); g.fill(); g.stroke(); g.restore(); } } };

const iceSheetTex = pixelTex(512, 512, (x, y, p) => { const n = fbm(x / 70, y / 70, 3, 5), r = Math.sin((x * 0.9 + y * 0.35) / 9 + fbm(x / 30, y / 30, 8, 3) * 4) * 0.5 + 0.5; const v = 0.86 + 0.1 * n + 0.05 * r;
  p[0] = 230 * v; p[1] = 240 * v; p[2] = 255 * Math.min(1.05, v + 0.03); }, { repeat: [30, 30] });
const rockTex = pixelTex(256, 256, (x, y, p) => { const n = fbm(x / 20, y / 20, 2, 4); const v = 0.45 + 0.3 * n; p[0] = 70 * v + 20; p[1] = 66 * v + 20; p[2] = 72 * v + 24; });
const breath = (scene) => makeSpray(scene, 60, new THREE.Color(1.3, 1.35, 1.45), 26, { g: -0.05, up: [0.05, 0.1], speed: [0.2, 0.3], spread: 0.2, opacity: 0.22 });
function sunAt(t, base = 0) { const a = base + t * 0; return a; }
function iceWorld(o = {}) { const { scene, camera } = newScene(o.fov || 46); camera.far = 6000; camera.updateProjectionMatrix();
  skyDome(scene, [[0, '#5d8fcf'], [0.4, '#b9d6ef'], [0.5, '#f4f8fc'], [1, '#e8f0f8']], 3000); scene.fog = new THREE.Fog(0xe4eef8, 80, 1600);
  const geo = new THREE.PlaneGeometry(6000, 6000, 200, 200); const pp = geo.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i); const d = Math.hypot(x, y); pp.setZ(i, d < 60 ? 0 : (fbm(x / 400, y / 400, 2, 3) - 0.4) * 60 * clamp((d - 60) / 400)); }
  geo.computeVertexNormals(); const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: iceSheetTex, roughness: 0.65, metalness: 0.05, envMap: envTex, envMapIntensity: 0.35 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // mountain range (nunataks) with snow caps
  const rockM = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.9, flatShading: true }), capM = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.7, flatShading: true }); const R = rng(17);
  for (let i = 0; i < 26; i++) { const a = -2.4 + i * 0.12 + R() * 0.05, dist = 700 + R() * 600, h = 120 + R() * 260, r = 90 + R() * 120; const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), rockM); m.position.set(Math.cos(a) * dist, h / 2 - 20, Math.sin(a) * dist); m.rotation.y = R() * 3; scene.add(m);
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * 0.48, h * 0.48, 7), capM); c.position.set(m.position.x, h - 20 - h * 0.24 + 1, m.position.z); c.rotation.y = m.rotation.y; scene.add(c); }
  // sastrugi (wind-carved ridges) and ice blocks near the camp
  const snowM = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6a7a8e, emissiveIntensity: 0.35 });
  for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4 + R() * 1.2, 0), snowM); s.scale.set(2.2, 0.22, 0.8); s.position.set((R() - 0.5) * 120, 0.05, (R() - 0.5) * 120); if (Math.hypot(s.position.x, s.position.z) < 4) continue; s.rotation.y = 0.6; s.castShadow = s.receiveShadow = true; scene.add(s); }
  const blueIce = new THREE.MeshStandardMaterial({ color: 0x9fd3f2, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85, envMap: envTex, envMapIntensity: 0.8, flatShading: true });
  for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8 + R() * 2.2, 0), blueIce); b.position.set((R() - 0.5) * 90, 0.4, -12 - R() * 60); b.scale.y = 0.7; b.castShadow = true; scene.add(b); }
  const sun = sunLight(scene, [60, 26, -30], 30, 0xffe9c8, 2.4); scene.add(new THREE.HemisphereLight(0xdfeaff, 0xbfd2e8, 1.05));
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.3, 1.8), fog: false })); scene.add(sunDisc);
  const setSun = (az, el = 0.12) => { const d = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)); sun.position.copy(d.clone().multiplyScalar(80)); sun.target.position.set(0, 0, 0); sunDisc.position.copy(d.multiplyScalar(2500)); sunDisc.lookAt(0, 0, 0); };
  setSun(-0.4, 0.14);
  const drift = makeSpray(scene, 500, new THREE.Color(1.15, 1.2, 1.3), 5, { g: 0.2, up: [0, 0.2], speed: [2, 3], spread: 6, opacity: 0.6 });
  const hero = makeChar(POLAR, 1.6); scene.add(hero.group); const puffs = breath(scene);
  const blow = (t, strength = 0.3, dir = [-1, 0, 0.2]) => { const em = []; for (let i = 0; i < 10; i++) em.push({ p: [12 - i * 0.5, 0.1, -6 + i * 1.6], dir }); drift.update(t * 0.6, em, strength, 6); };
  const breathe = (t) => { const p = hero.group.position; puffs.update(t * 0.4, [{ p: [p.x + 0.15, p.y + 1.25, p.z + 0.35], dir: [0.3, 0, 0.4] }], (t * 0.8) % 1 < 0.5 ? 1 : 0, 1.4); };
  return { scene, camera, hero, sun, setSun, blow, breathe }; }
function skiPlane() { const g = new THREE.Group(); const red = toonish(0xd8312e, { metalness: 0.3, roughness: 0.35, envMap: envTex }), white = toonish(0xf4f4f6);
  g.add(box(7, 1.4, 1.5, red, 0, 2.4, 0)); const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 1.2, 16), white); nose.rotation.z = Math.PI / 2; nose.position.set(4.0, 2.4, 0); g.add(nose);
  g.add(box(2.2, 0.15, 11, white, 0.8, 3.2, 0)); g.add(box(1.2, 1.4, 0.12, red, -3.6, 3.3, 0)); g.add(box(1.0, 0.12, 3.2, white, -3.6, 2.6, 0));
  const prop = new THREE.Group(); prop.add(box(0.1, 3.0, 0.2, darkM, 0, 0, 0)); prop.position.set(4.7, 2.4, 0); g.add(prop); g.userData.prop = prop;
  for (const z of [-1.1, 1.1]) { g.add(box(4.0, 0.12, 0.35, chromeM, 0.8, 0.2, z)); g.add(box(0.12, 1.6, 0.12, darkM, 0.8, 1.0, z)); }
  for (let i = 0; i < 4; i++) g.add(box(0.7, 0.5, 0.06, glassM, 1.6 - i * 1.1, 2.6, 0.77)); g.add(box(0.9, 1.1, 0.06, toonish(0x9a2420), -1.8, 2.3, 0.77));
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function makePenguin() { const g = new THREE.Group(); const blk = toonish(0x1d1f26), wht = toonish(0xf8f8f8), org = toonish(0xff9a1a);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.42, 8, 16), blk); body.position.y = 0.5; g.add(body); const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.34, 8, 16), wht); belly.position.set(0, 0.47, 0.1); g.add(belly);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), blk); head.position.y = 0.98; g.add(head); const face = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), wht); face.position.set(0, 0.96, 0.1); g.add(face);
  for (const x of [-0.07, 0.07]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), toonish(0x111111)); e.position.set(x, 1.0, 0.24); g.add(e); const hl = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), toonish(0xffffff)); hl.position.set(x + 0.012, 1.015, 0.275); g.add(hl); }
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 10), org); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.93, 0.3); g.add(beak);
  const fl = []; for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.3, 4, 8), blk); f.position.set(s * 0.3, 0.55, 0); f.rotation.z = s * 0.3; g.add(f); fl.push(f); const ft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.18), org); ft.position.set(s * 0.1, 0.02, 0.08); g.add(ft); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return { g, waddle(t, amt = 1) { g.rotation.z = 0.14 * amt * Math.sin(t * 9); fl[0].rotation.z = -0.3 - 0.3 * amt * Math.abs(Math.sin(t * 9)); fl[1].rotation.z = 0.3 + 0.3 * amt * Math.abs(Math.sin(t * 9)); } }; }

// 1 0-2.98 drone over an endless ice sheet… a tiny red plane, a tiny you
function AN1() { const W = iceWorld({ fov: 44 }); const pl = skiPlane(); pl.position.set(-6, 0, -2); pl.rotation.y = 0.4; W.scene.add(pl); W.hero.group.position.set(-1.5, 0, 1.5);
  return shotW(W.scene, W.camera, [W.hero], t => { W.blow(t, 0.4); W.hero.kind = 'idle'; W.hero.expr = 'wow'; camK(W.camera, t, [[0, [40, 60, 70]], [2.98, [18, 18, 32]]], [[0, [-2, 0, 0]], [2.98, [-2, 1, 0]]]); }, [0.25, 0.5, 1.4]); }
// 2 2.98-4.63 you step off the plane
function AN2() { const W = iceWorld(); const pl = skiPlane(); pl.position.set(-6, 0, -2); pl.rotation.y = 0.4; W.scene.add(pl);
  return shotW(W.scene, W.camera, [W.hero], t => { const k = ease(clamp((t - 3.0) / 1.2)); W.hero.group.position.set(lerp(-5.2, -3.8, k), lerp(1.2, 0, k) + (k < 1 ? 0.25 * Math.sin(k * Math.PI) : 0), 0.4); pl.userData.prop.rotation.x = t * 3; W.hero.kind = 'walk'; W.hero.expr = 'raised'; W.blow(t, 0.4); W.breathe(t);
    camK(W.camera, t, [[2.98, [-1.2, 1.6, 6.2]], [4.63, [-1.6, 1.5, 5.4]]], [[2.98, [-4.6, 1.3, 0.2]], [4.63, [-3.9, 1.1, 0.3]]]); }); }
// 3 4.63-6.85 …and the air stings your face (breath clouds, frost)
function AN3() { const W = iceWorld({ fov: 40 }); W.hero.group.position.set(0, 0, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = 'scratch'; W.hero.expr = t < 5.6 ? 'nervous' : 'worried'; W.breathe(t); W.blow(t, 0.5, [-1, 0, 0.6]);
    camK(W.camera, t, [[4.63, [0.5, 1.45, 2.0]], [6.85, [0.35, 1.4, 1.6]]], [[4.63, [0, 1.25, 0]], [6.85, [0, 1.25, 0]]]); }); }
// 4 6.85-9.49 this is the coldest place on Earth (alone in the vastness, slow crane up)
function AN4() { const W = iceWorld({ fov: 50 }); W.hero.group.position.set(0, 0, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = 'idle'; W.hero.expr = 'raised'; W.blow(t, 0.5); W.breathe(t);
    camK(W.camera, t, [[6.85, [-2.6, 0.8, 5.2]], [9.49, [-6, 7, 16]]], [[6.85, [0, 1.2, 0]], [9.49, [0, 3, -20]]]); }, [0.25, 0.5, 1.4]); }
// 5 9.49-12.91 it once hit minus one hundred twenty-eight (icicles grow on your hood)
function AN5() { const W = iceWorld({ fov: 42 }); W.hero.group.position.set(0, 0, 0); const ics = []; const icM = new THREE.MeshStandardMaterial({ color: 0xcfeaff, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.85, envMap: envTex, envMapIntensity: 1.2 });
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.22, 6), icM); c.rotation.x = Math.PI; c.position.set(-0.36 + i * 0.09, 1.82, 0.12); c.scale.setScalar(0.001); W.hero.group.add(c); ics.push(c); }
  return shotW(W.scene, W.camera, [W.hero], t => { ics.forEach((c, i) => { const k = clamp((t - 10.2 - i * 0.15) / 1.0); c.scale.set(1, Math.max(0.001, k), 1); c.position.y = 1.86 - 0.11 * k; }); W.hero.kind = 'idle'; W.hero.expr = t < 11 ? 'worried' : 'scream'; W.hero.spin = 0.05 * S_(t * 30) * clamp(t - 10.5);
    W.breathe(t); W.blow(t, 0.4); camK(W.camera, t, [[9.49, [0.9, 1.5, 2.8]], [12.91, [0.6, 1.5, 2.2]]], [[9.49, [0, 1.3, 0]], [12.91, [0, 1.35, 0]]]); }); }
// 6 12.91-15.83 a roar rushing down the ice (white wall of snow sweeping in)
function AN6() { const W = iceWorld({ fov: 52 }); W.hero.group.position.set(0, 0, 0); const wall = makeSpray(W.scene, 1400, new THREE.Color(1.1, 1.15, 1.25), 34, { g: 0, up: [0, 2.5], speed: [6, 4], spread: 30, opacity: 0.55 });
  return shotW(W.scene, W.camera, [W.hero], t => { const k = clamp((t - 12.91) / 2.9); const front = lerp(-160, -22, k); const em = []; for (let i = 0; i < 30; i++) em.push({ p: [-60 + i * 4, 0.5, front], dir: [0, 0, 1] }); wall.update(t * 0.5, em, 1, 1.6);
    W.hero.kind = t < 14 ? 'idle' : 'frozen'; W.hero.expr = t < 14 ? 'raised' : 'scream'; W.hero.talkOK = t < 14.2; W.blow(t, 0.6);
    camK(W.camera, t, [[12.91, [1.0, 1.0, 4.6]], [15.83, [1.2, 1.1, 5.2]]], [[12.91, [-0.4, 1.6, -10]], [15.83, [-0.4, 1.9, -10]]]); }, [0.25, 0.5, 1.4]); }
// 7 15.83-17.35 katabatic winds (horizontal blast, you lean into it)
function AN7() { const W = iceWorld({ fov: 46 }); W.hero.group.position.set(0, 0, 0); const gust = makeSpray(W.scene, 900, new THREE.Color(1.1, 1.15, 1.25), 9, { g: 0, up: [0, 0.4], speed: [18, 8], spread: 3, opacity: 0.7 });
  return shotW(W.scene, W.camera, [W.hero], t => { const em = []; for (let i = 0; i < 20; i++) em.push({ p: [-14, 0.2 + (i % 5) * 0.6, -8 + i * 0.9], dir: [1, 0, 0.05] }); gust.update(t * 0.8, em, 1, 1.4);
    W.hero.kind = 'reach'; W.hero.expr = 'worried'; W.hero.group.rotation.z = -0.18; W.hero.group.position.x = 0.15 * S_(t * 8); W.hero.talkOK = false;
    camK(W.camera, t, [[15.83, [2.6, 1.2, 4.4]], [17.35, [2.2, 1.1, 3.8]]], [[15.83, [0, 1.1, 0]], [17.35, [0, 1.1, 0]]], 0.012 * S_(t * 31)); }); }
// 8 17.35-20.04 they can blow two hundred miles per hour (your hood ripped, flag snapping)
function AN8() { const W = iceWorld({ fov: 46 }); W.hero.group.position.set(0, 0, 0); const pole = box(0.08, 3.2, 0.08, chromeM, 0.9, 1.6, -0.2); W.scene.add(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7, 12, 4), toonish(0xffa21a, { side: THREE.DoubleSide })); W.scene.add(flag); const fbase = flag.geometry.attributes.position.array.slice();
  const gust = makeSpray(W.scene, 900, new THREE.Color(1.1, 1.15, 1.25), 9, { g: 0, up: [0, 0.4], speed: [22, 10], spread: 3, opacity: 0.7 });
  return shotW(W.scene, W.camera, [W.hero], t => { const p = flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = fbase[i * 3]; p.setZ(i, 0.12 * Math.sin(x * 9 - t * 30) * (x + 0.6)); } p.needsUpdate = true; flag.position.set(1.5, 2.85, -0.2);
    const em = []; for (let i = 0; i < 20; i++) em.push({ p: [-14, 0.2 + (i % 5) * 0.6, -8 + i * 0.9], dir: [1, 0, 0.05] }); gust.update(t * 0.9, em, 1, 1.2);
    W.hero.kind = 'reach'; W.hero.expr = 'scream'; W.hero.talkOK = false; W.hero.group.rotation.z = -0.25; W.hero.group.position.x = 0.4 + 0.1 * S_(t * 11);
    camK(W.camera, t, [[17.35, [-0.6, 1.6, 5.2]], [20.04, [-0.2, 1.5, 4.6]]], [[17.35, [0.7, 1.6, 0]], [20.04, [0.7, 1.6, 0]]], 0.015 * S_(t * 37)); }); }
// 9 20.04-22.50 so you dig a snow cave to hide (chunks flying, the hole deepening)
function AN9() { const W = iceWorld({ fov: 44 }); W.hero.group.position.set(0.6, 0, 0.6); const mound = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: iceSheetTex, roughness: 0.7 })); mound.scale.y = 0.8; mound.position.set(-1.2, 0, -1.2); W.scene.add(mound);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x223a5a })); hole.position.set(-0.6, 0, 0.42); hole.rotation.y = 0.5; W.scene.add(hole); const chunks = makeSpray(W.scene, 120, new THREE.Color(0.95, 0.97, 1.0), 12, { up: [2, 2], speed: [1, 1.5], spread: 2 });
  return shotW(W.scene, W.camera, [W.hero], t => { const k = clamp((t - 20.2) / 2.2); hole.scale.set(0.3 + 0.7 * k, 0.3 + 0.7 * k, 1); chunks.update(t, [{ p: [-0.4, 0.4, 0.6], dir: [1, 0, 0.6] }], 1, 0.7); W.hero.kind = 'reach'; W.hero.expr = 'focus'; W.hero.spin = 0.15 * S_(t * 12); W.blow(t, 0.4);
    camK(W.camera, t, [[20.04, [2.8, 1.6, 4.4]], [22.5, [2.2, 1.4, 3.6]]], [[20.04, [-0.4, 0.8, 0]], [22.5, [-0.4, 0.7, 0]]]); }); }
// 10 22.50-25.70 under you, the ice is over a mile thick (camera dives through a cross-section)
function AN10() { const { scene, camera } = newScene(46); camera.far = 9000; camera.updateProjectionMatrix(); scene.background = new THREE.Color(0xe8f0f8);
  const strata = canvasTex(64, 1024, (g, w, h) => { for (let y = 0; y < h; y++) { const k = y / h; const c = [Math.round(lerp(220, 30, k)), Math.round(lerp(238, 90, k)), Math.round(lerp(252, 150, k))]; g.fillStyle = `rgb(${c})`; g.fillRect(0, y, w, 1); } g.fillStyle = 'rgba(255,255,255,0.25)'; for (let y = 8; y < h; y += 18 + (y % 7)) g.fillRect(0, y, w, 2); g.fillStyle = '#4a3c34'; g.fillRect(0, h - 30, w, 30); });
  const block = new THREE.Mesh(new THREE.BoxGeometry(1200, 1700, 600), new THREE.MeshBasicMaterial({ map: strata })); block.position.set(0, -850, -300); scene.add(block);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(1200, 600), new THREE.MeshStandardMaterial({ map: iceSheetTex })); top.rotation.x = -Math.PI / 2; top.position.set(0, 0.01, -300); scene.add(top); scene.add(new THREE.HemisphereLight(0xffffff, 0xbfd2e8, 1.6));
  const hero = makeChar(POLAR, 1.6); hero.group.position.set(0, 0, -1); scene.add(hero.group); const rulerM = new THREE.MeshBasicMaterial({ color: 0xffd23a }); const ruler = box(1.5, 1609, 1.5, rulerM, 40, -804.5, 1); scene.add(ruler);
  for (let y = 0; y <= 1609; y += 160.9) scene.add(box(16, 2, 1.5, rulerM, 40, -y, 1));
  return shotW(scene, camera, [hero], t => { hero.kind = 'point'; hero.expr = 'wow'; const k = Math.pow(clamp((t - 22.9) / 2.8), 2); camK(camera, t, [[22.5, [3, 1.2, 6]], [25.7, [3, 1.2, 6]]], [[22.5, [0, 1, -1]], [25.7, [0, 1, -1]]]);
    camera.position.set(3 + k * 500, 1.2 - k * 300, 6 + k * 2200); camera.lookAt(k * 40, 1 - k * 500, -1); }, [0.2, 0.5, 1.6]); }
// 11 25.70-30.14 seventy percent of all the fresh water on Earth (pull back to the whole continent)
function AN11() { const { scene, camera } = newScene(46); camera.far = 40000; camera.updateProjectionMatrix(); scene.background = new THREE.Color(0x0e2e57);
  const oceanTex = pixelTex(512, 512, (x, y, p) => { const n = fbm(x / 40, y / 40, 5, 4); const v = 0.8 + 0.3 * n; p[0] = 22 * v; p[1] = 78 * v; p[2] = 150 * v; }, { repeat: [12, 12] });
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), new THREE.MeshStandardMaterial({ map: oceanTex, roughness: 0.4, metalness: 0.2, envMap: envTex, envMapIntensity: 0.4 })); ocean.rotation.x = -Math.PI / 2; scene.add(ocean);
  const shp = new THREE.Shape(); const R = rng(8); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; const r = 2400 * (1 + 0.18 * Math.sin(a * 3 + 1) + 0.12 * Math.sin(a * 7) + 0.06 * (R() - 0.5)) * (a > 2.4 && a < 3.4 ? 0.7 : 1); const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.9; if (i === 0) shp.moveTo(x, y); else shp.lineTo(x, y); }
  const ant = new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: 60, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: iceSheetTex, color: 0xf4f9ff, roughness: 0.6 })); ant.rotation.x = -Math.PI / 2; scene.add(ant);
  const pen = new THREE.Mesh(new THREE.ConeGeometry(500, 1, 3), toonish(0xf4f9ff)); scene.add(pen);
  const sea = []; for (let i = 0; i < 80; i++) { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(40 + R() * 120, 0), toonish(0xe8f4ff, { flatShading: true })); const a = R() * 6.28, r = 2900 + R() * 1200; b.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * 0.9); b.scale.y = 0.3; scene.add(b); }
  const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.position.set(4000, 8000, 3000); scene.add(sun); scene.add(new THREE.HemisphereLight(0xdfeaff, 0x1d3a5a, 1.0));
  const hero = makeChar(POLAR, 1.6); hero.group.position.set(300, 60, -200); scene.add(hero.group);
  return { scene, camera, bloom: [0.25, 0.5, 1.4], update(t) { const k = Math.pow(ease((t - 25.7) / 3.8), 1.4); const h = lerp(2600, 9500, k); camera.position.set(300 + 2 * h * 0.0, 60 + h, -200 + h * 0.45); camera.lookAt(lerp(300, 0, k), 60, lerp(-200, 0, k)); hero.kind = 'floatwave'; hero.expr = 'wow'; hero.update(t, camera); } }; }
// 12 30.14-34.23 surrounded by water… and you can't drink a drop (inside the cave, frozen cup)
function caveWorld(o = {}) { const { scene, camera } = newScene(o.fov || 50); scene.background = new THREE.Color(0x2a4a6e); const shell = new THREE.Mesh(new THREE.SphereGeometry(3.2, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: iceSheetTex, side: THREE.BackSide, roughness: 0.7, color: 0xb9d8f2 })); shell.scale.y = 0.75; scene.add(shell);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshStandardMaterial({ map: iceSheetTex, color: 0xd8e8f8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const glow = new THREE.PointLight(0x9fd3ff, 14, 10, 1.4); glow.position.set(2.4, 1.0, 1.6); scene.add(glow); scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x4a6a8e, 1.0)); const lamp = new THREE.PointLight(0xffc070, 8, 6, 1.6); lamp.position.set(-1.2, 0.8, 0.6); scene.add(lamp);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.3, 12), toonish(0xffd27a, { emissive: 0xffa030, emissiveIntensity: 1.2 })); lan.position.set(-1.2, 0.15, 0.6); scene.add(lan);
  const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.4, 8, 12), toonish(0x2f6b9a)); bag.rotation.z = Math.PI / 2; bag.position.set(-0.4, 0.3, -1.4); scene.add(bag);
  const hero = makeChar(POLAR, 1.6); scene.add(hero.group); return { scene, camera, hero }; }
function AN12() { const W = caveWorld(); W.hero.group.position.set(0.2, 0, 0); const cup = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.18, 16, 1, true), toonish(0xd8312e, { side: THREE.DoubleSide })); cup.add(c); const ice = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 16), toonish(0xcfeaff)); ice.position.y = 0.07; cup.add(ice); W.scene.add(cup);
  return shotW(W.scene, W.camera, [W.hero], t => { const tilt = clamp((t - 32.0) / 0.8) * 1.6; cup.position.set(0.55, 1.05 + 0.25 * clamp((t - 31.6) / 0.4), 0.25); cup.rotation.z = tilt; W.hero.kind = t < 31.6 ? 'shrug' : 'reach'; W.hero.expr = t < 32.6 ? 'raised' : 'sideeye';
    camK(W.camera, t, [[30.14, [1.3, 1.3, 2.4]], [34.23, [0.9, 1.25, 1.9]]], [[30.14, [0.3, 1.0, 0]], [34.23, [0.35, 1.05, 0]]]); }); }
// 13 34.23-36.91 this whole continent is actually a desert (a cactus pops up — wrong desert!)
function AN13() { const W = iceWorld({ fov: 46 }); W.hero.group.position.set(0, 0, 0); const cac = new THREE.Group(); const gM = toonish(0x3f9a4a); cac.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.9, 6, 12), gM)); for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.35, 6, 10), gM); a.position.set(s * 0.25, 0.15 + (s > 0 ? 0.15 : 0), 0); cac.add(a); }
  cac.position.set(1.3, 0, 0.2); W.scene.add(cac);
  return shotW(W.scene, W.camera, [W.hero], t => { const k = easeOut(clamp((t - 35.0) / 0.35)); cac.scale.set(1, Math.max(0.01, k), 1); cac.position.y = 0.6 * k; cac.rotation.z = 0.1 * S_(t * 6) * k; W.hero.kind = t < 35.2 ? 'shrug' : 'point'; W.hero.expr = t < 35.2 ? 'raised' : 'sideeye'; W.blow(t, 0.3);
    camK(W.camera, t, [[34.23, [0.8, 1.4, 4.6]], [36.91, [0.6, 1.3, 4.0]]], [[34.23, [0.6, 1.0, 0]], [36.91, [0.6, 1.0, 0]]]); }); }
// 14 36.91-38.67 it almost never snows (one lonely snowflake)
function AN14() { const W = iceWorld({ fov: 40 }); W.hero.group.position.set(0, 0, 0); const flake = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.12), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, g => { g.strokeStyle = '#fff'; g.lineWidth = 4; for (let i = 0; i < 3; i++) { g.save(); g.translate(32, 32); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(-26, 0); g.lineTo(26, 0); g.stroke(); g.restore(); } }), transparent: true })); W.scene.add(flake);
  return shotW(W.scene, W.camera, [W.hero], t => { const k = clamp((t - 36.91) / 1.6); flake.position.set(0.35 + 0.1 * S_(t * 3), lerp(2.6, 1.22, k), 0.3); flake.lookAt(W.camera.position); flake.rotation.z = t; W.hero.kind = k < 0.8 ? 'idle' : 'reach'; W.hero.expr = 'wow';
    camK(W.camera, t, [[36.91, [0.6, 1.0, 2.4]], [38.67, [0.5, 1.05, 2.1]]], [[36.91, [0.2, 1.7, 0]], [38.67, [0.2, 1.4, 0]]]); }); }
// 15 38.67-39.99 you wait for night… (yawning at the cave door)
function AN15() { const W = iceWorld({ fov: 44 }); const mound = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: iceSheetTex, roughness: 0.7 })); mound.scale.y = 0.8; mound.position.set(-1.2, 0, -1.2); W.scene.add(mound);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x223a5a })); hole.position.set(-0.6, 0, 0.42); hole.rotation.y = 0.5; W.scene.add(hole); W.hero.group.position.set(0.3, 0, 0.9); W.setSun(-0.3, 0.06);
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = 'relax'; W.hero.expr = 'smug'; camK(W.camera, t, [[38.67, [2.4, 1.2, 4.0]], [39.99, [2.1, 1.2, 3.6]]], [[38.67, [-0.2, 0.9, 0]], [39.99, [-0.2, 0.9, 0]]]); }); }
// 16 39.99-42.64 but in summer, the sun never sets (time-lapse: sun circles the horizon)
function AN16() { const W = iceWorld({ fov: 62 }); W.hero.group.position.set(0, 0, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { const k = (t - 39.99) / 2.65; W.setSun(-0.3 + k * Math.PI * 2, 0.1 + 0.05 * Math.sin(k * Math.PI * 2)); W.hero.kind = 'point'; W.hero.expr = t < 41.2 ? 'raised' : 'wow';
    const az = -0.3 + k * Math.PI * 2; W.camera.position.set(-Math.cos(az) * 5.5, 1.4, -Math.sin(az) * 5.5); W.camera.lookAt(Math.cos(az) * 30, 3.5, Math.sin(az) * 30); }, [0.3, 0.5, 1.3]); }
// 17 42.64-45.20 then something waddles up to your cave
function AN17() { const W = caveWorld({ fov: 48 }); W.hero.group.position.set(-0.6, 0, -0.6); const pg = makePenguin(); W.scene.add(pg.g); const ent = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.7, 1.8) })); ent.position.set(0, 0, 2.38); ent.rotation.y = Math.PI; W.scene.add(ent);
  return shotW(W.scene, W.camera, [W.hero], t => { const k = clamp((t - 42.8) / 2.3); pg.g.position.set(0.1 * S_(t * 2), 0, lerp(3.2, 1.3, k)); pg.g.rotation.y = Math.PI; pg.waddle(t, k < 1 ? 1 : 0.2); W.hero.kind = t < 43.8 ? 'idle' : 'frozen'; W.hero.expr = t < 43.8 ? 'raised' : 'wow';
    camK(W.camera, t, [[42.64, [-2.2, 1.6, -2.6]], [45.2, [-2.0, 1.5, -2.4]]], [[42.64, [0.3, 0.7, 1.6]], [45.2, [0.3, 0.7, 1.2]]]); }); }
// 18 45.20-END a penguin, staring at you like you're the weird one
function AN18() { const W = caveWorld({ fov: 42 }); W.hero.group.position.set(-0.5, 0, -0.3); const pg = makePenguin(); pg.g.position.set(0.5, 0, 0.2); pg.g.rotation.y = -1.9; W.scene.add(pg.g);
  return shotW(W.scene, W.camera, [W.hero], t => { pg.waddle(t, 0.05); pg.g.rotation.y = -1.9 + 0.15 * Math.sin(t * 1.3); W.hero.kind = 'idle'; W.hero.expr = t < 46.6 ? 'sideeye' : 'raised';
    camK(W.camera, t, [[45.2, [0.1, 1.05, 3.9]], [END, [0.0, 1.05, 3.3]]], [[45.2, [0.0, 0.8, 0]], [END, [0.0, 0.82, 0]]]); }); }
