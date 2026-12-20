// ================================================================ What if you rode a 149 mph roller coaster?  (sunny desert theme park, fast handheld + POV, speedometer HUD)
const RIDER_BASE = { costume: { base: '#19c2b2', shoe: '#ff3d8b', sole: '#ffffff', pants: '#2b2f6e',
  parts: [{ type: 'collar', color: '#11968a' }, { type: 'zipper', color: '#ffffff' }, { type: 'stripes', color: '#ff3d8b', from: 430, step: 60, w: 12 },
    { type: 'nameTag', x: 290, y: 414, w: 64, h: 24, text: 'VIP', size: 15, stripe: '#ffd23a' }, { type: 'patch', x: 196, y: 420, r: 20, color: '#ffd23a', icon: 'text', text: '⚡', iconColor: '#1d1d22', ring: '#1d1d22' },
    { type: 'pocket', x: 172, y: 520, w: 46, h: 40, color: 'rgba(0,0,0,0.12)' }, { type: 'pocket', x: 294, y: 520, w: 46, h: 40, color: 'rgba(0,0,0,0.12)' }],
  overlay: g => { g.strokeStyle = INK2; g.lineWidth = 5; g.fillStyle = '#ffd23a'; g.beginPath(); g.roundRect(180, 548, 150, 40, 14); g.fill(); g.stroke(); g.fillStyle = '#1d1d22'; g.beginPath(); g.roundRect(236, 556, 38, 22, 6); g.fill(); } } };
const RIDER = { ...HERO_HAIR, headwear: [{ type: 'cap', color: '#ff3d8b' }], ...RIDER_BASE };
const RIDER_G = { ...HERO_HAIR, headwear: [{ type: 'cap', color: '#ff3d8b' }, { type: 'goggles', color: '#ffb347' }], ...RIDER_BASE };
const RIDER_WIND = { ...HERO_HAIR, hairStyle: 'messy', headwear: [{ type: 'goggles', color: '#ffb347' }], ...RIDER_BASE };

const paveTex = pixelTex(512, 512, (x, y, p) => { const n = fbm(x / 50, y / 50, 3, 4), j = (x % 128 < 3 || y % 128 < 3) ? 0.82 : 1; const v = (0.82 + 0.2 * n) * j; p[0] = 214 * v; p[1] = 190 * v; p[2] = 150 * v; }, { repeat: [60, 60] });
const duneTex = pixelTex(512, 512, (x, y, p) => { const n = fbm(x / 80, y / 80, 6, 5); const v = 0.85 + 0.2 * n; p[0] = 232 * v; p[1] = 196 * v; p[2] = 138 * v; }, { repeat: [20, 20] });
const railM = new THREE.MeshStandardMaterial({ color: 0xe0202c, metalness: 0.5, roughness: 0.3, envMap: envTex, envMapIntensity: 0.7 });
const spineM = new THREE.MeshStandardMaterial({ color: 0xf2f2f4, metalness: 0.4, roughness: 0.35, envMap: envTex, envMapIntensity: 0.6 });
const legM = new THREE.MeshStandardMaterial({ color: 0xffc21a, metalness: 0.3, roughness: 0.45 });
const PTS = [[-60, 2, 0], [-20, 2, 0], [40, 2, 0], [120, 2, 0], [200, 2, 0], [240, 6, 0], [268, 30, 0], [290, 52, 0], [312, 52, 0], [336, 26, 0], [362, 5, 0], [400, 4, -6], [432, 7, -40], [436, 10, -88], [404, 9, -124], [346, 6, -138], [270, 4, -128], [190, 3, -112], [120, 3, -96], [50, 2, -82], [-10, 2, -60], [-46, 2, -30], [-60, 2, -6]];
const TRACK = new THREE.CatmullRomCurve3(PTS.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.35); const TL = TRACK.getLength();
const STATION_D = 40; // distance of the loading station along the track
function trackFrame(d) { const u = clamp(d / TL, 0, 0.9999); const p = TRACK.getPointAt(u), f = TRACK.getTangentAt(u).normalize(); const f2 = TRACK.getTangentAt(Math.min(0.9999, u + 0.004)).normalize();
  const right = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(); const turn = new THREE.Vector3().subVectors(f2, f).dot(right); const bank = clamp(-turn * 22, -0.75, 0.75);
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(f, bank); const r2 = new THREE.Vector3().crossVectors(f, up).normalize(); const u2 = new THREE.Vector3().crossVectors(r2, f).normalize();
  const m = new THREE.Matrix4().makeBasis(r2, u2, f.clone().negate()); const q = new THREE.Quaternion().setFromRotationMatrix(m); return { p, f, up: u2, right: r2, q, bank }; }
function buildTrack(scene) { const g = new THREE.Group(); const N = 900; const off = (d, side) => { const fr = trackFrame(d); return fr.p.clone().addScaledVector(fr.right, side * 0.55).addScaledVector(fr.up, 0.5); };
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= N; i++) pts.push(off(i / N * TL, s)); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N, 0.09, 8), railM)); }
  { const pts = []; for (let i = 0; i <= N; i++) { const fr = trackFrame(i / N * TL); pts.push(fr.p.clone().addScaledVector(fr.up, 0.05)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N, 0.22, 10), spineM)); }
  const tieG = new THREE.BoxGeometry(1.3, 0.08, 0.14); const ties = new THREE.InstancedMesh(tieG, railM, Math.floor(TL / 1.6)); const m4 = new THREE.Matrix4();
  for (let i = 0; i < ties.count; i++) { const fr = trackFrame(i * 1.6); m4.compose(fr.p.clone().addScaledVector(fr.up, 0.36), fr.q, new THREE.Vector3(1, 1, 1)); ties.setMatrixAt(i, m4); } g.add(ties);
  for (let d = 0; d < TL; d += 7) { const fr = trackFrame(d); if (fr.p.y < 3.2) continue; const h = fr.p.y; const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, h, 10), legM); leg.position.set(fr.p.x, h / 2, fr.p.z); leg.castShadow = true; g.add(leg);
    if (h > 14) for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, h * 0.9, 6), legM); b.position.set(fr.p.x + s * 2, h * 0.45, fr.p.z); b.rotation.z = s * 0.12; g.add(b); } }
  for (let d = 0; d < TL; d += 2.5) { const fr = trackFrame(d); if (fr.p.y > 3.2) continue; const plinth = box(1.6, 1.6, 0.5, new THREE.MeshStandardMaterial({ color: 0x9a9aa2 }), fr.p.x, 0.8, fr.p.z); plinth.quaternion.copy(fr.q); g.add(plinth); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(g); return g; }
// sleek ride car (no branding): nose cone, 2 rows, lap bars, headrests, glossy paint with racing stripe
function makeCar() { const g = new THREE.Group(); const paint = new THREE.MeshStandardMaterial({ color: 0xd8141f, metalness: 0.45, roughness: 0.18, envMap: envTex, envMapIntensity: 1.0 });
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.3, roughness: 0.25, envMap: envTex });
  g.add(box(1.5, 0.5, 4.2, paint, 0, 0.85, 0)); const nose = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.8, 16), paint); nose.rotation.x = -Math.PI / 2; nose.scale.set(1, 1, 0.45); nose.position.set(0, 0.85, -2.9); g.add(nose);
  g.add(box(0.26, 0.52, 4.25, white, 0, 0.86, 0)); for (const z of [-0.6, 1.0]) { g.add(box(1.3, 0.12, 0.8, darkM, 0, 1.12, z)); const hr = box(1.2, 0.7, 0.14, paint, 0, 1.45, z + 0.42); g.add(hr); }
  const bars = []; for (const z of [-0.6, 1.0]) { const b = new THREE.Group(); const bar = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 8, 16, Math.PI), new THREE.MeshStandardMaterial({ color: 0x3a3c44, metalness: 0.6, roughness: 0.3, envMap: envTex })); bar.rotation.x = Math.PI / 2; bar.position.set(0, 0, -0.3); b.add(bar); b.position.set(0, 1.28, z - 0.05); g.add(b); bars.push(b); }
  const wings = box(2.2, 0.08, 0.5, white, 0, 1.2, 2.0); g.add(wings); for (const s of [-1, 1]) g.add(box(0.08, 0.42, 0.5, paint, s * 1.1, 1.0, 2.0));
  for (const z of [-1.5, 1.5]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 14), darkM); w.rotation.z = Math.PI / 2; w.position.set(s * 0.55, 0.45, z); g.add(w); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return { g, bars }; }
function park(o = {}) { const { scene, camera } = newScene(o.fov || 50); camera.far = 2500; camera.updateProjectionMatrix(); skyDome(scene, [[0, '#2a7ee0'], [0.45, '#8cc8f2'], [0.5, '#fbe7c4'], [1, '#e2b06e']], 1500); scene.fog = new THREE.Fog(0xf4dcae, 120, 900);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: duneTex, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(700, 260), new THREE.MeshStandardMaterial({ map: paveTex, roughness: 0.9 })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(180, 0.02, -70); plaza.receiveShadow = true; scene.add(plaza);
  buildTrack(scene);
  // station: canopy, pillars, platform, gates, flags
  const st = new THREE.Group(); st.add(box(46, 1.2, 7, toonish(0xdcd6cc), -30, 0.6, 4.6)); st.add(box(46, 0.4, 14, toonish(0xe0202c), -30, 9, 0)); st.add(box(46, 0.2, 14.4, toonish(0xffffff), -30, 8.7, 0));
  for (let x = -52; x <= -8; x += 6) for (const z of [-6.5, 7.6]) st.add(box(0.5, 8.6, 0.5, chromeM, x, 4.3, z)); for (let x = -50; x <= -10; x += 3) st.add(box(0.12, 1.1, 0.12, chromeM, x, 1.75, 1.6)); st.add(box(40, 0.1, 0.1, chromeM, -30, 2.3, 1.6));
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), toonish([0xffd23a, 0x19c2b2, 0xff3d8b][i % 3], { side: THREE.DoubleSide })); f.position.set(-50 + i * 8, 10.6, -6.5); st.add(f); st.add(box(0.06, 2.2, 0.06, chromeM, -50.8 + i * 8, 10.2, -6.5)); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(16, 3.2), new THREE.MeshStandardMaterial({ map: canvasTex(640, 128, g => { g.fillStyle = '#1d1d22'; g.fillRect(0, 0, 640, 128); g.fillStyle = '#ffd23a'; g.font = '700 84px Fredoka'; g.textAlign = 'center'; g.fillText('⚡ ROCKET RACER ⚡', 320, 96); }), emissive: 0x222222 })); sign.position.set(-30, 11.2, 7.3); st.add(sign);
  st.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(st);
  // palms, buildings with colored roofs, tents, light posts, crowd barriers
  const R = rng(5); const trunk = toonish(0x9a6a3a); const leaf = toonish(0x2f9a4a, { flatShading: true, side: THREE.DoubleSide });
  const palm = (x, z, s) => { const p = new THREE.Group(); for (let i = 0; i < 6; i++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.28 * s, 1.4 * s, 8), trunk); seg.position.set(i * 0.08 * s, (0.7 + i * 1.35) * s, 0); seg.rotation.z = -0.05; p.add(seg); }
    for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.5 * s, 3.4 * s, 4), leaf); l.position.set(0.5 * s, 8.4 * s, 0); l.rotation.set(0, k * 0.9, 1.9); l.scale.set(1, 1, 0.25); const lg = new THREE.Group(); lg.add(l); lg.rotation.y = k * 0.9; lg.position.set(0, 0, 0); p.add(lg); }
    p.position.set(x, 0, z); p.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(p); };
  for (let i = 0; i < 70; i++) { const x = -80 + R() * 560, z = R() < 0.5 ? 10 + R() * 40 : -150 - R() * 50; palm(x, z, 0.9 + R() * 0.5); }
  for (let i = 0; i < 16; i++) { const w = 12 + R() * 14, h = 6 + R() * 10, x = 20 + i * 30, z = -40 - R() * 20; if (x > 350) continue; const b = box(w, h, 12, toonish([0xf4ecdc, 0xffe3b8, 0xd8f0ee][i % 3]), x, h / 2, z); scene.add(b); scene.add(box(w + 1, 0.8, 13, toonish([0xff3d8b, 0x19c2b2, 0xffd23a, 0xe0202c][i % 4]), x, h + 0.4, z));
    for (let k = 0; k < 3; k++) scene.add(box(2, 2.2, 0.1, glassM, x - w / 3 + k * w / 3, h * 0.5, z + 6.05)); }
  for (let i = 0; i < 26; i++) { const x = -40 + i * 20; scene.add(box(0.2, 6, 0.2, darkM, x, 3, 9)); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), toonish(0xfff4cc, { emissive: 0xffe08a, emissiveIntensity: 0.6 })); lamp.position.set(x, 6.2, 9); scene.add(lamp); }
  // distant city skyline + dunes for depth
  for (let i = 0; i < 40; i++) { const h = 20 + R() * 90; scene.add(box(14 + R() * 14, h, 14, toonish(0xb9c4d4), -400 + i * 32, h / 2, -620 - R() * 80)); }
  const sun = sunLight(scene, [-90, 140, 70], 60, 0xfff1d6, 2.8); scene.add(new THREE.HemisphereLight(0xdcebff, 0xd9b27a, 1.0));
  const car = makeCar(); scene.add(car.g); const hero = makeChar(o.costume || RIDER_G, 1.25); scene.add(hero.group);
  const placeCar = (d, seat = -0.6) => { const fr = trackFrame(d); car.g.position.copy(fr.p).addScaledVector(fr.up, 0.45); car.g.quaternion.copy(fr.q); const s = car.g.localToWorld(new THREE.Vector3(0, 0.95, seat)); car.g.updateMatrixWorld(true);
    const sp = new THREE.Vector3(0, 0.95, seat).applyMatrix4(car.g.matrixWorld); hero.group.position.copy(sp); return fr; };
  const streaks = makeSpray(scene, 160, new THREE.Color(0.95, 0.95, 1.0), 4, { g: 0, up: [0, 0.1], speed: [8, 10], spread: 1.5, opacity: 0.55 }); streaks.update(0, [{ p: [0, -500, 0], dir: [0, 0, 0] }], 0);
  return { scene, camera, hero, car, placeCar, streaks, sun }; }
const cdist = (t) => t < 20.2 ? STATION_D : t < 25.1 ? STATION_D + 0.5 * 13.6 * (t - 20.2) ** 2 : STATION_D + 163 + 66.6 * (t - 25.1);
const camFromCar = (W, fr, off, look) => { const o = new THREE.Vector3(...off).applyQuaternion(W.car.g.quaternion).add(W.car.g.position); const l = new THREE.Vector3(...look).applyQuaternion(W.car.g.quaternion).add(W.car.g.position); W.camera.position.copy(o); W.camera.up.copy(fr.up); W.camera.lookAt(l); };
const shake = (cam, amt, t) => { cam.rotateZ(amt * S_(t * 37)); cam.rotateX(amt * 0.6 * S_(t * 29 + 1)); };

// 1 0-4.76 the giant coaster towers over you; a car screams past
function RC1() { const W = park({ costume: RIDER, fov: 64 }); W.hero.group.position.set(262, 0, 12.5); W.hero.group.scale.setScalar(1.28);
  return shotW(W.scene, W.camera, [W.hero], t => { const fr = W.placeCar(150 + t * 50); W.hero.kind = t < 2.4 ? 'point' : 'cheer'; W.hero.expr = t < 2.4 ? 'wow' : 'grin';
    W.hero.group.position.set(262, 0, 12.5);
    camK(W.camera, t, [[0, [260, 1.8, 19]], [4.76, [258, 1.6, 17.5]]], [[0, [267, 7.5, 0]], [4.76, [265, 6, 0]]]); }, [0.25, 0.5, 1.3]); }
// 2 4.76-6.45 at the station… something drops down to you
function RC2() { const W = park({ costume: RIDER }); W.hero.group.scale.setScalar(1.28); W.placeCar(STATION_D - 30); W.hero.group.position.set(-30, 1.2, 3.6); const gog = new THREE.Group();
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 20), darkM); gog.add(strap); for (const x of [-0.11, 0.11]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), new THREE.MeshStandardMaterial({ color: 0xffb347, metalness: 0.6, roughness: 0.1, envMap: envTex })); l.position.set(x, 0, 0.03); gog.add(l); } W.scene.add(gog);
  return shotW(W.scene, W.camera, [W.hero], t => { const k = easeOut(clamp((t - 4.9) / 1.2)); gog.position.set(-29.5, lerp(5, 2.6, k) + 0.05 * S_(t * 6), 3.9); gog.rotation.set(0, t * 2, 0); W.hero.kind = 'reach'; W.hero.expr = 'raised';
    camK(W.camera, t, [[4.76, [-27.6, 2.2, 7.6]], [6.45, [-28.1, 2.4, 6.8]]], [[4.76, [-29.6, 2.2, 3.6]], [6.45, [-29.6, 2.4, 3.6]]]); }); }
// 3 6.45-8.51 …safety goggles?! (snap on)
function RC3() { const W = park({ costume: RIDER_G }); W.hero.group.scale.setScalar(1.28); W.placeCar(STATION_D - 30); W.hero.group.position.set(-30, 1.2, 3.6);
  return shotW(W.scene, W.camera, [W.hero], t => { W.hero.kind = t < 7.4 ? 'hips' : 'shrug'; W.hero.expr = t < 7.4 ? 'sideeye' : 'raised';
    camK(W.camera, t, [[6.45, [-29.2, 2.7, 5.4]], [8.51, [-29.4, 2.75, 5.0]]], [[6.45, [-30, 2.65, 3.6]], [8.51, [-30, 2.7, 3.6]]], 0.03 * S_(t * 2)); }); }
// 4 8.51-13.48 one grain of sand could hurt like a tiny bullet (slow-mo grain)
function RC4() { const W = park({ costume: RIDER_G }); W.hero.group.scale.setScalar(1.28); W.placeCar(STATION_D - 30); W.hero.group.position.set(-30, 1.2, 3.6);
  const grain = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), new THREE.MeshStandardMaterial({ color: 0xe6c07a, roughness: 0.6, flatShading: true })); W.scene.add(grain);
  const trail = makeSpray(W.scene, 80, new THREE.Color(1.8, 1.4, 0.8), 4, { g: 0, up: [0, 0], speed: [0.2, 0.4], add: true, spread: 0.05 });
  return shotW(W.scene, W.camera, [W.hero], t => { const k = clamp((t - 9.4) / 3.6); const gp = new THREE.Vector3(lerp(-24, -29.7, k), 2.75 + 0.05 * S_(t * 3), lerp(9, 3.9, k)); grain.position.copy(gp); grain.rotation.set(t * 3, t * 2, 0);
    trail.update(t * 0.3, [{ p: [gp.x, gp.y, gp.z], dir: [1, 0, 0.8] }], 1, 1.5); W.hero.kind = k < 0.85 ? 'idle' : 'frozen'; W.hero.expr = k < 0.85 ? 'raised' : 'scream'; W.hero.talkOK = k < 0.85;
    camK(W.camera, t, [[8.51, [-22.6, 2.95, 10.6]], [13.48, [-27.4, 2.85, 6.4]]], [[8.51, [-29.5, 2.6, 3.8]], [13.48, [-29.8, 2.65, 3.7]]]); }); }
// 5 13.48-14.72 you buckle in (lap bar slams down)
function RC5() { const W = park(); return shotW(W.scene, W.camera, [W.hero], t => { const fr = W.placeCar(STATION_D); const a = lerp(-1.4, 0, easeOut(clamp((t - 13.8) / 0.4))); W.car.bars[0].rotation.x = a; W.hero.kind = 'idle'; W.hero.expr = t < 14 ? 'nervous' : 'focus';
  camFromCar(W, fr, [1.6, 2.0, -2.6], [0, 1.4, -0.4]); }); }
// 6 14.72-18.08 a giant hydraulic launcher locks onto your car (under-car close-up, steam)
function RC6() { const W = park(); const catchCar = box(0.9, 0.35, 1.6, chromeM, 0, 0, 0); W.scene.add(catchCar); const steam = makeSpray(W.scene, 220, new THREE.Color(1.2, 1.2, 1.25), 22, { g: -0.5, up: [0.4, 0.6], speed: [0.4, 1.0], spread: 2, opacity: 0.35 });
  const sparks = makeSpray(W.scene, 90, new THREE.Color(2.4, 1.6, 0.6), 5, { up: [1.5, 2], speed: [1, 2], add: true, spread: 2 });
  return shotW(W.scene, W.camera, [W.hero], t => { const fr = W.placeCar(STATION_D); const k = easeOut(clamp((t - 15.2) / 1.1)); const cp = fr.p.clone().addScaledVector(fr.f, lerp(8, 0.4, k)).addScaledVector(fr.up, 0.15); catchCar.position.copy(cp); catchCar.quaternion.copy(fr.q);
    W.car.bars[0].rotation.x = 0; steam.update(t * 0.4, [{ p: [fr.p.x - 2, fr.p.y + 0.1, fr.p.z + 0.8], dir: [0, 0, 1] }, { p: [fr.p.x + 2, fr.p.y + 0.1, fr.p.z - 0.8], dir: [0, 0, -1] }], 1, 2.5); sparks.update(t, [{ p: [cp.x, cp.y + 0.3, cp.z], dir: [0, 1, 0] }], t > 16.2 && t < 16.8 ? 1 : 0, 0.5);
    W.hero.kind = 'idle'; W.hero.expr = 'raised'; W.hero.talkOK = false; camK(W.camera, t, [[14.72, [fr.p.x + 4.8, fr.p.y + 3.6, fr.p.z - 5.2]], [18.08, [fr.p.x + 2.6, fr.p.y + 3.4, fr.p.z - 4.4]]], [[14.72, [fr.p.x + 1.4, fr.p.y + 1.7, fr.p.z]], [18.08, [fr.p.x + 0.4, fr.p.y + 1.8, fr.p.z]]]); }); }
// 7 18.08-20.2 three… two… one… (POV over the nose, empty track to the horizon)
function RC7() { const W = park(); return shotW(W.scene, W.camera, [W.hero], t => { const fr = W.placeCar(STATION_D); W.hero.kind = 'idle'; W.hero.expr = t < 19.4 ? 'nervous' : 'focus';
  const k = (t - 18.08) / 2.1; camFromCar(W, fr, [0.0 + 0.4 * k, 1.9 - 0.2 * k, 1.6 - 0.5 * k], [0, 1.5, -40]); }); }
// 8 20.2-22.8 LAUNCH — zero to sixty in two seconds (side tracking, motion streaks)
function RC8() { const W = park(); return shotW(W.scene, W.camera, [W.hero], t => { const d = cdist(t); const fr = W.placeCar(d); W.hero.kind = 'idle'; W.hero.expr = 'scream'; W.hero.talkOK = false;
  W.streaks.update(t, [{ p: [fr.p.x - 6, fr.p.y + 1.2, fr.p.z + 1.4], dir: [-1, 0, 0] }, { p: [fr.p.x - 6, fr.p.y + 0.4, fr.p.z - 1.4], dir: [-1, 0, 0] }], t > 20.4 ? 1 : 0, 0.4);
  const lag = Math.min(3.5, (t - 20.2) * 2.2); camK(W.camera, t, [[20.2, [fr.p.x - 3 + lag, 3.2, -9]], [22.8, [fr.p.x - 3 + lag, 3.2, -9]]], [[20.2, [fr.p.x, 2.6, 0]], [22.8, [fr.p.x, 2.6, 0]]]); shake(W.camera, 0.012 * clamp(t - 20.2), t); }, [0.3, 0.5, 1.2]); }
// 9 22.8-24.04 your cheeks flap (face close-up, ferocious wind)
function RC9() { const W = park(); const wind = makeSpray(W.scene, 120, new THREE.Color(1.6, 1.6, 1.6), 4, { g: 0, up: [0, 0.1], speed: [14, 6], add: true, spread: 1.0 });
  return shotW(W.scene, W.camera, [W.hero], t => { const fr = W.placeCar(cdist(t)); W.hero.kind = 'idle'; W.hero.expr = Math.floor(t * 9) % 2 ? 'scream' : 'wow'; W.hero.talkOK = false; W.hero.spin = 0.06 * S_(t * 40);
    wind.update(t, [{ p: [fr.p.x + 3, fr.p.y + 2, fr.p.z], dir: [-1, 0, 0] }], 1, 0.3); camFromCar(W, fr, [0.2, 2.15, -2.0], [0, 2.1, -0.6]); shake(W.camera, 0.015, t); }); }
// 10 24.04-25.8 your stomach stays behind (left floating at the station)
function RC10() { const W = park(); const st = new THREE.Group(); const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.5, 8, 16), toonish(0xff8fa6)); body.rotation.z = 1.1; st.add(body);
  const eyes = []; for (const x of [-0.12, 0.12]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), toonish(0x1d1d22)); e.position.set(x, 0.12, -0.36); st.add(e); eyes.push(e); } st.position.set(STATION_D - 60 + 0, 3.0, 0.2); W.scene.add(st);
  return shotW(W.scene, W.camera, [W.hero], t => { const d = cdist(t); W.placeCar(d); st.position.set(2, 3.6 + 0.15 * S_(t * 3), 0.0); st.rotation.z = 0.2 * S_(t * 2);
    W.hero.kind = 'idle'; W.hero.expr = 'scream'; W.hero.talkOK = false; camK(W.camera, t, [[24.04, [5.0, 3.9, -3.2]], [25.8, [4.4, 3.9, -2.6]]], [[24.04, [2, 3.5, 0]], [25.8, [2, 3.5, 0]]]); }); }
// 11 25.8-29.52 under five seconds: 149 (car-mounted cam facing you, world blurring past)
function RC11() { const W = park(); return shotW(W.scene, W.camera, [W.hero], t => { const d = 150 + (t - 25.8) * 22; const fr = W.placeCar(Math.min(d, 230)); W.hero.kind = 'cheer'; W.hero.expr = t < 27.4 ? 'scream' : 'laugh'; W.hero.talkOK = t > 27.4;
  W.streaks.update(t, [{ p: [fr.p.x + 6, fr.p.y + 2.2, fr.p.z + 2], dir: [-1, 0, 0] }, { p: [fr.p.x + 6, fr.p.y + 1, fr.p.z - 2], dir: [-1, 0, 0] }, { p: [fr.p.x + 6, fr.p.y + 3, fr.p.z], dir: [-1, 0, 0] }], 1, 0.35);
  camFromCar(W, fr, [0.15, 2.0, -3.4], [0, 1.6, 0.2]); shake(W.camera, 0.01, t); }, [0.3, 0.5, 1.2]); }
// 12 29.52-32.64 as fast as a race car on a straightaway (side-by-side race)
function raceCar() { const g = new THREE.Group(); const p = new THREE.MeshStandardMaterial({ color: 0x1f6fe0, metalness: 0.5, roughness: 0.2, envMap: envTex }); const w = toonish(0xffffff);
  g.add(box(4.6, 0.35, 0.9, p, 0, 0.45, 0)); g.add(box(1.0, 0.5, 0.7, p, -0.3, 0.75, 0)); g.add(box(0.5, 0.1, 2.0, w, 2.3, 0.4, 0)); g.add(box(0.4, 0.5, 1.8, p, -2.2, 0.9, 0)); g.add(box(0.6, 0.06, 1.9, w, -2.2, 1.2, 0));
  for (const x of [1.5, -1.6]) for (const s of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.4, 16), darkM); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.4, s * 0.85); g.add(wh); } g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function RC12() { const W = park(); const rc = raceCar(); W.scene.add(rc); const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 6), toonish(0x3a3c42)); road.rotation.x = -Math.PI / 2; road.position.set(140, 0.03, 7); W.scene.add(road);
  for (let x = -60; x < 340; x += 8) { const l = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.25), toonish(0xffffff)); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.04, 7); W.scene.add(l); }
  return shotW(W.scene, W.camera, [W.hero], t => { const d = 120 + (t - 29.52) * 30; const fr = W.placeCar(d); rc.position.set(fr.p.x - 0.6 + 0.6 * S_(t * 1.3), 0, 7); W.hero.kind = 'point'; W.hero.expr = 'grin';
    W.streaks.update(t, [{ p: [fr.p.x + 8, 1.5, 3.5], dir: [-1, 0, 0] }], 1, 0.4); camK(W.camera, t, [[29.52, [fr.p.x + 9, 5.5, 18]], [32.64, [fr.p.x + 6, 4.5, 16]]], [[29.52, [fr.p.x, 1.4, 3.5]], [32.64, [fr.p.x, 1.4, 3.5]]]); shake(W.camera, 0.006, t); }); }
// 13 32.64-35.84 the track shoots seventeen stories into the sky (next to a 17-floor tower)
function RC13() { const W = park({ fov: 56 }); const tw = box(14, 52, 14, new THREE.MeshStandardMaterial({ map: canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#d8e2ea'; g.fillRect(0, 0, w, h); for (let f = 0; f < 17; f++) { const y = h - (f + 1) * (h / 17); g.fillStyle = '#5a7da0'; for (let i = 0; i < 4; i++) g.fillRect(8 + i * 30, y + 5, 22, h / 17 - 12); g.fillStyle = '#1d1d22'; g.font = '700 14px Fredoka'; } }) }), 300, 26, -24); W.scene.add(tw);
  return shotW(W.scene, W.camera, [W.hero], t => { const d = 262 + (t - 32.64) * 14; const fr = W.placeCar(d); W.hero.kind = 'cheer'; W.hero.expr = 'wow';
    camK(W.camera, t, [[32.64, [262, 2, 30]], [35.84, [272, 6, 34]]], [[32.64, [285, 26, 0]], [35.84, [292, 46, 0]]]); }, [0.25, 0.5, 1.3]); }
// 14 35.84-38.84 the turns hit — 4.8 G's (banked turn, chase cam)
function RC14() { const W = park(); const mid = trackFrame(562); const cp = mid.p.clone().addScaledVector(mid.right, -9).add(new THREE.Vector3(0, 3.5, 0)).addScaledVector(mid.f, 6);
  return shotW(W.scene, W.camera, [W.hero], t => { const d = 535 + (t - 35.84) * 18; const fr = W.placeCar(d); W.hero.kind = 'idle'; W.hero.expr = 'scream'; W.hero.talkOK = false; W.hero.group.scale.set(1.1, 0.86, 1);
    W.streaks.update(t, [{ p: [fr.p.x, fr.p.y + 1.5, fr.p.z], dir: [-fr.f.x, 0, -fr.f.z] }], 1, 0.4); W.camera.up.set(0, 1, 0); W.camera.position.copy(cp); W.camera.lookAt(W.car.g.position.clone().add(new THREE.Vector3(0, 1.4, 0))); shake(W.camera, 0.006, t); }, [0.3, 0.5, 1.3]); }
// 15 38.84-41.32 you feel almost five times heavier (squashed into the seat)
function RC15() { const W = park(); const weights = []; for (let i = 0; i < 5; i++) { const w = new THREE.Group(); const b = box(0.34, 0.2, 0.26, darkM, 0, 0, 0); w.add(b); const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.14), new THREE.MeshBasicMaterial({ map: canvasTex(128, 64, g => { g.fillStyle = '#1d1d22'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#ffd23a'; g.font = '700 40px Fredoka'; g.textAlign = 'center'; g.fillText('1G', 64, 48); }) })); lab.position.z = 0.135; w.add(lab); W.scene.add(w); weights.push(w); }
  return shotW(W.scene, W.camera, [W.hero], t => { const d = 610 + (t - 38.84) * 24; W.placeCar(d); const q = W.car.g.quaternion; const sq = 0.84 + 0.05 * S_(t * 8) - 0.02 * Math.min(4, Math.floor((t - 39.2) / 0.3)); W.hero.group.scale.set(1.1, Math.max(0.74, sq), 1); W.hero.kind = 'idle'; W.hero.expr = 'worried';
    const hp = W.hero.group.getWorldPosition(new THREE.Vector3()); const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
    weights.forEach((w, i) => { const k = easeOut(clamp((t - 39.2 - i * 0.32) / 0.25)); const local = new THREE.Vector3((i % 2 ? 0.17 : -0.17) + (i - 2) * 0.03, 0.98 + i * 0.21 + (1 - k) * 2.5, 0.05); w.position.copy(local.add(hp)); w.quaternion.identity(); w.rotateY(0.3 * S_(i * 2.1)); w.visible = t > 39.2 + i * 0.32 - 0.05; });
    const cp = hp.clone().add(new THREE.Vector3(0.25, 1.35, 2.0)); W.camera.position.copy(cp); W.camera.up.set(0, 1, 0); W.camera.lookAt(hp.clone().add(new THREE.Vector3(0, 0.35, 0))); shake(W.camera, 0.008, t); }); }
// 16 41.32-43.25 and then… it's over (gliding into the station, brakes hiss)
function RC16() { const W = park(); const steam = makeSpray(W.scene, 160, new THREE.Color(1.2, 1.2, 1.25), 20, { g: -0.4, up: [0.3, 0.5], speed: [0.5, 1], spread: 2, opacity: 0.35 });
  return shotW(W.scene, W.camera, [W.hero], t => { const k = easeOut(clamp((t - 41.32) / 1.7)); const d = TL - 70 + k * 40; const fr = W.placeCar(d); W.hero.kind = 'idle'; W.hero.expr = 'wow'; W.hero.group.scale.setScalar(1);
    steam.update(t * 0.5, [{ p: [fr.p.x, fr.p.y + 0.2, fr.p.z], dir: [0, 0, 1] }], t > 42.2 ? 1 : 0, 2); camK(W.camera, t, [[41.32, [-58, 3.5, -12]], [43.25, [-57, 3.2, -14]]], [[41.32, [-50, 1.6, -26]], [43.25, [-53, 1.6, -18]]]); }); }
// 17 43.25-END you stumble off… but your hair is still doing 149
function RC17() { const W = park({ costume: RIDER_WIND }); W.hero.group.scale.setScalar(1.28); W.placeCar(TL - 30); const wind = makeSpray(W.scene, 140, new THREE.Color(1.6, 1.6, 1.7), 5, { g: 0, up: [0, 0.2], speed: [2, 2], add: true, spread: 0.4 });
  return shotW(W.scene, W.camera, [W.hero], t => { const x = -36 + (t - 43.25) * 0.5; W.hero.group.position.set(x, 1.2, 3.8); W.hero.kind = 'walk'; W.hero.expr = t < 45 ? 'worried' : 'laugh'; W.hero.spin = 0.12 * S_(t * 5); W.hero.group.rotation.z = 0.08 * S_(t * 3);
    wind.update(t, [{ p: [x - 0.2, 3.0, 3.8], dir: [-1, 0, 0] }], 1, 0.6); camK(W.camera, t, [[43.25, [x + 2.2, 2.6, 6.9]], [END, [x + 1.5, 2.7, 6.6]]], [[43.25, [x, 2.3, 3.8]], [END, [x, 2.45, 3.8]]]); }); }
