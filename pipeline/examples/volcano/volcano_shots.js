
// ---------------------------------------------------------------- V1 0 - 2.56  the question, on the rim at dusk
function VC1() { const W = volcanoOutside(); const { scene, camera, you } = W;
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); you.kind = 'talk'; you.expr = 'raised';
    camGo(camera, t, [[0, [330, 170, 540]], [1.7, [110, 150, 190]], [2.56, [-30, 124.5, 16]]], [[0, [0, 85, 0]], [1.7, [-8, 115, 0]], [2.56, [-18.6, 120.8, 0]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- V2 2.56 - 6.0  slip at the edge... fall toward the lava
function VC2() { const W = volcanoOutside(); const { scene, camera, you } = W; const pebbles = [];
  for (let i = 0; i < 8; i++) { const p = M(new THREE.DodecahedronGeometry(0.15 + Math.random() * 0.12, 0), toon('#3a2a26')); ink(p); scene.add(p); pebbles.push(p); }
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); const s = 3.9; const f = clamp((t - s) / 2.1);
    you.kind = t < s ? 'walk' : 'reach'; you.expr = t < s ? 'smile' : t < 4.2 ? 'wow' : 'scream';
    const z = t < s ? 2.6 - (t - 2.56) * 1.6 : 0.46 - 0.5 * f; you.group.position.set(-18.6 + 9 * easeOut(clamp((t - s) / 0.7)), 120.05 - 13 * easeIn(f) + (t > s && t < 4.2 ? 0.4 * Math.sin((t - s) * 10) : 0), z); you.spin = t < s ? 0 : -2.4 * easeIn(f) - 0.4 * clamp((t - s) / 0.25);
    if (t > s) tintChar(you, 0.66); pebbles.forEach((p, i) => { const d = clamp((t - s - i * 0.04) / 1.6); p.visible = t > s; p.position.set(-18.4 + i * 0.12 + d * 3, 120.2 - 30 * d * d, 0.4 + (i - 4) * 0.15); p.rotation.set(t * 4 + i, t * 3, 0); });
    const yy = you.group.position.y; camGo(camera, t, [[2.56, [-26, 124.5, 7]], [s, [-24.5, 126, 5.5]], [4.6, [-18, 131, 8]], [6.0, [-14, 134, 6]]], [[2.56, [-17, 119.6, 1]], [s, [-16, 119, 0]], [4.6, [-12, 113, 0]], [6.0, [-10, 98, 0]]]);
    if (t > s) { const P = you.group.position; const k = ease(clamp((t - s) / 0.6)); const cp = new THREE.Vector3(P.x - 6, P.y + 5.5, P.z + 6); const lp = new THREE.Vector3(P.x + 1, P.y - 2, P.z); camera.position.lerp(cp, k); const L0 = new THREE.Vector3(-16, 119, 0); L0.lerp(lp, k); camera.lookAt(L0); }
    shake(camera, t, s, s + 0.5, 0.25); you.update(t, camera); } }; }
// ---------------------------------------------------------------- V3 6.0 - 8.56  the heat hits you before the lava does
function VC3() { const W = craterScene({ fov: 55 }); const { scene, camera, you } = W; you.floating = true;
  const waves = []; for (let i = 0; i < 14; i++) { const w = M(new THREE.PlaneGeometry(30, 2.2, 40, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.45, 0.12), transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); w.userData = { ph: i / 14, noInk: true }; scene.add(w); waves.push(w); }
  const sweat = []; for (let i = 0; i < 10; i++) { const d = M(new THREE.SphereGeometry(0.06, 8, 6), toon('#8fd3ff')); d.userData.a = i * 0.63; scene.add(d); sweat.push(d); }
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); const y = 40 - 26 * clamp((t - 6.0) / 2.56); you.group.position.set(0, y, 0); you.kind = 'float'; you.expr = t < 6.9 ? 'scream' : 'nervous'; you.spin = 0.2 * Math.sin(t * 3);
    tintChar(you, 0.8 + 0.12 * clamp((t - 6.5) / 1.5));
    waves.forEach(w => { const ph = (t * 0.45 + w.userData.ph) % 1; w.position.set(0, y - 8 + ph * 14, -3 + (w.userData.ph - 0.5) * 6); w.rotation.y = w.userData.ph * 2; const p = w.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, (i < 41 ? 1.1 : -1.1) + 0.5 * Math.sin(p.getX(i) * 0.5 + t * 6 + w.userData.ph * 9)); p.needsUpdate = true; w.material.opacity = 0.16 * Math.sin(ph * Math.PI); });
    sweat.forEach(d => { const ph = (t * 1.4 + d.userData.a) % 1; d.visible = t > 6.8; d.position.set(Math.cos(d.userData.a * 3) * (0.3 + ph * 1.2), y + 1.6 + ph * 0.8 - ph * ph * 1.4, Math.sin(d.userData.a * 3) * (0.3 + ph * 1.2)); });
    camera.position.set(3.6, y + 2.4, 7.2); camera.lookAt(0, y - 0.6, 0); you.update(t, camera); } }; }
// thermometer prop
function thermometer() { const g = new THREE.Group(); const glass = M(new THREE.CylinderGeometry(0.7, 0.7, 12, 32), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.1 }), 0, 6, 0); g.add(glass);
  const bulb = M(new THREE.SphereGeometry(1.3, 32, 24), toon('#e0142c', { emissive: new THREE.Color(0.5, 0.02, 0.02), emissiveIntensity: 1 }), 0, 0, 0); g.add(bulb);
  const col = M(new THREE.CylinderGeometry(0.38, 0.38, 1, 16), toon('#e0142c', { emissive: new THREE.Color(0.5, 0.02, 0.02), emissiveIntensity: 1 })); g.add(col);
  const plate = canvasTex(128, 1024, (c) => { c.fillStyle = '#fdf6e3'; c.fillRect(0, 0, 128, 1024); c.fillStyle = '#222'; for (let i = 0; i <= 20; i++) { const y = 1000 - i * 48; c.fillRect(20, y, i % 5 ? 40 : 80, 6); } c.font = '700 30px Fredoka'; c.fillText('°F', 40, 40); });
  const back = M(BOX(2.2, 12.6, 0.3), toon('#ffffff', { map: plate }), 0, 6.2, -0.8); g.add(back); ink(g); g.userData.col = col; return g; }
// ---------------------------------------------------------------- V4 8.56 - 11.92  about two thousand degrees
function VC4() { const W = craterScene({ fov: 50 }); const { scene, camera, you } = W; you.floating = true; const th = thermometer(); th.position.set(-2.5, 0.6, 2); th.rotation.y = 0.35; scene.add(th);
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); const k = ease(clamp((t - 9.0) / 2.4)); const h = 0.5 + 11 * k; th.userData.col.scale.y = h; th.userData.col.position.y = h / 2;
    you.group.position.set(3, 22 - 12 * clamp((t - 8.56) / 3.36), -6); you.kind = 'float'; you.expr = 'scream';
    camGo(camera, t, [[8.56, [4, 3, 14]], [11.92, [2.5, 6, 11]]], [[8.56, [-2.5, 4, 1]], [11.92, [-1, 9, 0]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- V5 11.92 - 14.48  you land... but you don't sink
function VC5() { const W = craterScene({ fov: 48 }); const { scene, camera, you } = W; const ring = splashRing(scene); const D = drops(scene, 22, 5); const ring2 = splashRing(scene);
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); const tl = 12.25; let y;
    if (t < tl) y = 6 * (1 - easeIn((t - 11.92) / (tl - 11.92))); else { const d = t - tl; y = Math.abs(Math.sin(d * 5.2)) * 1.3 * Math.exp(-d * 1.6); }
    you.group.position.set(0, y + 0.05, 0); you.kind = t < tl ? 'reach' : 'shrug'; you.expr = t < tl ? 'scream' : t < 13.0 ? 'wow' : 'raised';
    const s = t > tl ? 1 + 0.25 * Math.max(0, Math.sin((t - tl) * 5.2)) * Math.exp(-(t - tl) * 1.6) : 1; you.group.scale.set(1 + (s - 1) * 0.5, 2 - s, 1);
    [ring, ring2].forEach((r, i) => { const d = t - tl - i * 0.6; r.visible = d > 0; r.scale.setScalar(0.5 + d * 6); r.position.y = 0.05; r.material.opacity = clamp(1 - d / 1.2); });
    flyDrops(D, t, tl, [0, 0.1, 0]); camGo(camera, t, [[11.92, [2.4, 1.8, 7]], [14.48, [3.6, 1.4, 6.2]]], [[11.92, [0, 2.2, 0]], [14.48, [0, 1.0, 0]]]); shake(camera, t, tl, tl + 0.4, 0.15); you.update(t, camera); } }; }
// ---------------------------------------------------------------- V6 14.48 - 17.64  three times denser than water (balance)
function VC6() { const scene = new THREE.Scene(); const camera = newCam(42); scene.background = new THREE.Color(0x24131a); scene.fog = new THREE.Fog(0x24131a, 20, 70);
  scene.add(new THREE.HemisphereLight(0xffe0c0, 0x2a1a1a, 1.3)); const d = new THREE.DirectionalLight(0xffffff, 1.3); d.position.set(4, 10, 8); d.castShadow = true; scene.add(d);
  const floor = M(new THREE.CircleGeometry(30, 48), toon('#3a2228')); floor.rotation.x = -Math.PI / 2; floor.userData.noInk = true; scene.add(floor);
  const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.25, 0.5, 4, 16), toon('#ffd23a'), 0, 2, 0)); g.add(M(new THREE.ConeGeometry(0.6, 0.8, 3), toon('#ffd23a'), 0, 4.2, 0));
  const beam = new THREE.Group(); beam.position.y = 4.5; beam.add(M(BOX(9, 0.25, 0.4), toon('#c9a03a'))); const lp = M(BOX(2.6, 0.15, 2.0), toon('#c9a03a'), -4.2, 0.2, 0); const rp = M(BOX(2.6, 0.15, 2.0), toon('#c9a03a'), 4.2, 0.2, 0); beam.add(lp, rp);
  const lavaCube = M(BOX(1.4, 1.4, 1.4), lavaMat(1), -4.2, 0.98, 0); lavaCube.userData.noInk = true; beam.add(lavaCube);
  const wm = new THREE.MeshPhysicalMaterial({ color: 0x5ab8ff, transparent: true, opacity: 0.75, roughness: 0.1, emissive: new THREE.Color(0.05, 0.15, 0.3) }); const wc = [];
  [[3.5, 0.98, -0.4], [4.9, 0.98, -0.4], [4.2, 0.98, 0.6]].forEach(p => { const c = M(BOX(1.3, 1.3, 1.3), wm, ...p); wc.push(c); beam.add(c); }); g.add(beam); ink(g); scene.add(g);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { lavaCube.material.uniforms.t.value = t; const nW = t < 15.3 ? 0 : t < 15.9 ? 1 : t < 16.5 ? 2 : 3; wc.forEach((c, i) => { const ti = 15.3 + i * 0.6; const k = clamp((t - ti) / 0.35); c.visible = t > ti; c.position.y = 0.98 + 6 * (1 - easeOut(k)); });
    const target = [0.32, 0.22, 0.11, 0][nW]; beam.rotation.z = target + 0.03 * Math.sin(t * 7) * (nW > 0 && nW < 3 ? 1 : 0.3);
    camGo(camera, t, [[14.48, [0, 6.5, 27]], [17.64, [1.5, 6.5, 23]]], [[14.48, [0, 4.0, 0]], [17.64, [0, 4.4, 0]]]); } }; }
// ---------------------------------------------------------------- V7 17.64 - 19.76  thousands of times thicker (pour race)
function cup(col) { const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.9, 0.7, 1.8, 32, 1, true), toon(col, { side: THREE.DoubleSide }))); g.add(M(new THREE.CircleGeometry(0.7, 32), toon(col), 0, -0.9, 0)); g.children[1].rotation.x = Math.PI / 2; return g; }
function VC7() { const scene = new THREE.Scene(); const camera = newCam(44); scene.background = new THREE.Color(0x24131a); scene.add(new THREE.HemisphereLight(0xffe0c0, 0x2a1a1a, 1.3)); const d = new THREE.DirectionalLight(0xffffff, 1.2); d.position.set(4, 10, 8); scene.add(d);
  const floor = M(new THREE.CircleGeometry(30, 48), toon('#3a2228')); floor.rotation.x = -Math.PI / 2; floor.userData.noInk = true; scene.add(floor);
  const c1 = cup('#7fb8ff'); c1.position.set(-2.4, 6, 0); c1.rotation.z = -1.9; const c2 = cup('#c96a3a'); c2.position.set(2.4, 6, 0); c2.rotation.z = 1.9; ink(c1); ink(c2); scene.add(c1, c2);
  const water = M(new THREE.CylinderGeometry(0.18, 0.28, 1, 12), new THREE.MeshPhysicalMaterial({ color: 0x6ac0ff, transparent: true, opacity: 0.85, emissive: new THREE.Color(0.05, 0.2, 0.4) })); scene.add(water);
  const pool = M(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x6ac0ff, transparent: true, opacity: 0.8 })); pool.rotation.x = -Math.PI / 2; pool.position.set(-3.1, 0.02, 0); scene.add(pool);
  const blob = M(new THREE.SphereGeometry(0.5, 24, 16), lavaMat(1)); blob.userData.noInk = true; scene.add(blob);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { blob.material.uniforms.t.value = t; const k = clamp((t - 17.8) / 0.3); const L = 5.3 * k; water.scale.y = Math.max(0.01, L); water.position.set(-3.1, 5.4 - L / 2, 0); pool.scale.setScalar(0.1 + 1.6 * clamp((t - 18.1) / 1.6));
    const sl = clamp((t - 17.8) / 2.0); blob.scale.set(1, 1 + sl * 1.4, 1); blob.position.set(3.1, 5.3 - sl * 0.7, 0);
    camGo(camera, t, [[17.64, [0, 4.6, 22]], [19.76, [0, 4.6, 20]]], [[17.64, [0, 3.4, 0]], [19.76, [0, 3.4, 0]]]); } }; }
// ---------------------------------------------------------------- V8 19.76 - 23.04  bounce... and sit right on top
function VC8() { const W = craterScene({ fov: 46 }); const { scene, camera, you } = W;
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); const d = t - 19.9; const y = t < 21.4 ? Math.abs(Math.sin(Math.max(0, d) * 4.2)) * 1.4 * Math.exp(-Math.max(0, d) * 1.2) : 0;
    you.group.position.set(0, y + 0.05, 0); you.kind = t < 21.4 ? 'cheer' : 'relax'; you.expr = t < 21.4 ? 'laugh' : t < 22.7 ? 'smug' : 'nervous';
    const a = 0.6 + (t - 19.76) * 0.18; camGo(camera, t, [[19.76, [Math.sin(0.6) * 7, 2, Math.cos(0.6) * 7]], [23.04, [Math.sin(1.2) * 5.5, 1.6, Math.cos(1.2) * 5.5]]], [[19.76, [0, 1.2, 0]], [23.04, [0, 1.0, 0]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- V9 23.04 - 26.8  your shoes start smoking
function VC9() { const W = craterScene({ fov: 42 }); const { scene, camera, you } = W; const smk = puffs(scene, 40, 0x9a8f8a); const fl = sparkle(scene, 20, new THREE.Color(1.4, 0.55, 0.1));
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); you.group.position.set(0, 0.05 + (t > 25.1 ? Math.abs(Math.sin((t - 25.1) * 9)) * 0.35 : 0), 0);
    you.kind = t < 25.1 ? 'relax' : 'cheer'; you.expr = t < 24.1 ? 'nervous' : t < 25.1 ? 'wow' : 'scream';
    smk.forEach(([s, a, b, c]) => { const ph = (t * 0.6 + a) % 1; const on = clamp((t - 23.6) / 0.6); s.position.set((b - 0.5) * 0.8, 0.1 + ph * 3.2, (c - 0.5) * 0.6 + 0.2); s.scale.setScalar(0.3 + ph * 1.0); s.material.opacity = 0.45 * on * Math.min(1, ph * 6) * (1 - ph); });
    fl.forEach(([s, a, r, q]) => { const ph = (t * 1.5 + q) % 1; s.position.set(Math.cos(a) * 0.4, 0.05 + ph * 0.6, Math.sin(a) * 0.3 + 0.2); s.scale.setScalar(0.12); s.material.opacity = (t > 24.0 ? 1 : 0) * (1 - ph); });
    camGo(camera, t, [[23.04, [1.0, 0.7, 4.2]], [26.8, [0.8, 1.3, 5.2]]], [[23.04, [0, 0.4, 0]], [26.8, [0, 0.9, 0]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- V10 26.8 - 30.24  toxic gas stings your eyes
function VC10() { const W = craterScene({ fov: 46 }); const { scene, camera, you } = W; const gas = puffs(scene, 45, 0xc9d24a); const gas2 = puffs(scene, 20, 0x8ea83a);
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); you.group.position.set(0, 0.05, 0); you.kind = t < 27.9 ? 'relax' : 'napkin'; you.expr = t < 27.9 ? 'raised' : t < 28.9 ? 'disgust' : 'nervous';
    const on = clamp((t - 26.9) / 1.2); [...gas, ...gas2].forEach(([s, a, b, c], i) => { const ph = (t * 0.12 + a) % 1; s.position.set((b - 0.5) * 14 + ph * 4, 0.3 + c * 3.5 + ph * 2, (c - 0.5) * 10 - 1); s.scale.setScalar(2 + ph * 4); s.material.opacity = 0.2 * on * Math.sin(ph * Math.PI); });
    camGo(camera, t, [[26.8, [4.5, 2.2, 7]], [30.24, [2.6, 1.8, 4.6]]], [[26.8, [0, 1.2, 0]], [30.24, [0, 1.3, 0]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- V11 30.24 - 33.92  a giant gas bubble bursts right next to you
function VC11() { const W = craterScene({ fov: 48 }); const { scene, camera, you } = W; const B = [3.4, 0, -1.6];
  const bub = M(new THREE.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x5a1a0c, emissive: new THREE.Color(0.9, 0.3, 0.05), emissiveIntensity: 0.6, roughness: 0.25, clearcoat: 1 })); bub.position.set(...B); scene.add(bub); ink(bub);
  const D = drops(scene, 50, 9); const flash = glowSprite(0xffa040, 10, 1.2); flash.position.set(B[0], 1.5, B[2]); scene.add(flash); const ring = splashRing(scene); ring.position.set(B[0], 0.05, B[2]);
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); const tb = 32.2; const k = easeOut(clamp((t - 30.4) / 1.8)); bub.visible = t < tb; bub.scale.set(0.3 + 2.4 * k, 0.2 + 2.4 * k + 0.15 * Math.sin(t * 12), 0.3 + 2.4 * k);
    flash.material.opacity = t > tb ? clamp(1 - (t - tb) / 0.5) : 0; ring.visible = t > tb; ring.scale.setScalar(1 + (t - tb) * 8); ring.material.opacity = clamp(1 - (t - tb)); flyDrops(D, t, tb, [B[0], 1.5, B[2]]);
    you.group.position.set(-0.8, 0.05, 0.6); you.kind = t < tb ? 'point' : 'reach'; you.expr = t < 31.2 ? 'raised' : t < tb ? 'wow' : 'scream'; you.spin = t > tb ? 0.3 : 0;
    camGo(camera, t, [[30.24, [-2, 2.4, 10]], [33.92, [-1.4, 2.6, 11.5]]], [[30.24, [1.2, 1.4, 0]], [33.92, [1.2, 2.0, 0]]]); shake(camera, t, tb, tb + 0.7, 0.25); you.update(t, camera); } }; }
// ---------------------------------------------------------------- V12 33.92 - 36.88  splashes molten rock everywhere
function VC12() { const W = craterScene({ fov: 50 }); const { scene, camera, you } = W; const sets = [[34.0, [3, 0, -3], 11], [34.7, [-4, 0, -2], 12], [35.3, [2, 0, 3], 13], [35.9, [-3, 0, 2.5], 14]].map(([t0, o, s]) => ({ t0, o, D: drops(scene, 30, s) }));
  const rings = sets.map(s => { const r = splashRing(scene); r.position.set(s.o[0], 0.05, s.o[2]); return r; });
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); sets.forEach((s, i) => { flyDrops(s.D, t, s.t0, [s.o[0], 0.5, s.o[2]]); const d = t - s.t0; rings[i].visible = d > 0; rings[i].scale.setScalar(0.5 + d * 6); rings[i].material.opacity = clamp(1 - d); });
    you.group.position.set(0.6 * Math.sin(t * 3), 0.05, 0); you.spin = 0.35 * Math.sin(t * 6); you.kind = 'reach'; you.expr = 'scream';
    camGo(camera, t, [[33.92, [0, 3.2, 10]], [36.88, [1.5, 2.4, 8]]], [[33.92, [0, 1.6, 0]], [36.88, [0, 1.4, 0]]]); shake(camera, t, 34.0, 36.6, 0.1); you.update(t, camera); } }; }
// ---------------------------------------------------------------- V13 36.88 - 39.2  every movie got it wrong
function VC13() { const scene = new THREE.Scene(); const camera = newCam(46); scene.background = new THREE.Color(0x0c0a14); scene.add(new THREE.HemisphereLight(0x8090c0, 0x100810, 0.7));
  const film = canvasTex(1024, 576, (c) => { const g = c.createLinearGradient(0, 0, 0, 576); g.addColorStop(0, '#3a1a2a'); g.addColorStop(1, '#1a0a10'); c.fillStyle = g; c.fillRect(0, 0, 1024, 576);
    c.fillStyle = '#ff6a1c'; c.beginPath(); c.moveTo(0, 380); for (let x = 0; x <= 1024; x += 32) c.lineTo(x, 380 + 14 * Math.sin(x / 50)); c.lineTo(1024, 576); c.lineTo(0, 576); c.fill(); c.fillStyle = '#ffc040'; for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(Math.random() * 1024, 420 + Math.random() * 140, 6 + Math.random() * 16, 0, 7); c.fill(); }
    c.fillStyle = '#f1d3b5'; c.strokeStyle = '#111'; c.lineWidth = 8; c.beginPath(); c.ellipse(512, 330, 40, 70, 0, 0, 7); c.fill(); c.stroke(); for (let f = 0; f < 4; f++) { c.beginPath(); c.ellipse(482 + f * 20, 252, 9, 30, 0, 0, 7); c.fill(); c.stroke(); }
    c.fillStyle = '#ff6a1c'; c.fillRect(440, 372, 150, 30); });
  const screen = M(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: film, color: new THREE.Color(0.85, 0.85, 0.85) }), 0, 6.5, -6); screen.userData.noInk = true; scene.add(screen);
  const frame = M(BOX(17, 10, 0.3), toon('#1a1420'), 0, 6.5, -6.3); scene.add(frame); const curtL = M(BOX(3, 13, 0.6), toon('#8b1e2b'), -9.5, 6.5, -5.8), curtR = M(BOX(3, 13, 0.6), toon('#8b1e2b'), 9.5, 6.5, -5.8); scene.add(curtL, curtR);
  const seatM = toon('#6a1a28'); for (let r = 0; r < 4; r++) for (let i = -5; i <= 5; i++) { const s = new THREE.Group(); s.add(M(BOX(1.1, 1.3, 0.25), seatM, 0, 0.65, 0)); s.add(M(BOX(1.1, 0.25, 0.9), seatM, 0, 0.1, 0.4)); s.position.set(i * 1.3, r * 0.45, 3 + r * 1.6); scene.add(s); }
  const pop = new THREE.Group(); pop.add(M(new THREE.CylinderGeometry(0.55, 0.4, 1.1, 20), toon('#ffffff'))); for (let i = 0; i < 14; i++) pop.add(M(new THREE.SphereGeometry(0.18, 8, 6), toon('#fff3c0'), (Math.random() - 0.5) * 0.8, 0.6 + Math.random() * 0.25, (Math.random() - 0.5) * 0.8)); pop.position.set(1.4, 1.2, 4.7); scene.add(pop);
  ink(scene); const beam = M(new THREE.ConeGeometry(6, 26, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x9ab0ff, transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false })); beam.rotation.x = -Math.PI / 2 + 0.12; beam.position.set(0, 8, 8); scene.add(beam);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { screen.material.color.setScalar(0.8 + 0.06 * Math.sin(t * 30)); camGo(camera, t, [[36.88, [0, 4.0, 17]], [39.2, [0, 4.8, 13]]], [[36.88, [0, 4.6, -6]], [39.2, [0, 5.6, -6]]]); } }; }
// ---------------------------------------------------------------- V14 39.2 - END  float in the world's worst hot tub
function duck() { const g = new THREE.Group(); g.add(M(new THREE.SphereGeometry(0.5, 20, 14), toon('#ffd23a'), 0, 0.3, 0)); g.children[0].scale.set(1.2, 0.8, 1); g.add(M(new THREE.SphereGeometry(0.32, 18, 12), toon('#ffd23a'), 0.38, 0.8, 0)); g.add(M(new THREE.ConeGeometry(0.12, 0.3, 10), toon('#ff8a1c'), 0.72, 0.78, 0)); g.children[2].rotation.z = -Math.PI / 2;
  g.add(M(new THREE.SphereGeometry(0.05, 8, 6), toon('#111'), 0.6, 0.9, 0.2)); g.add(M(new THREE.SphereGeometry(0.05, 8, 6), toon('#111'), 0.6, 0.9, -0.2)); ink(g); return g; }
function VC14() { const W = craterScene({ fov: 46 }); const { scene, camera, you } = W; const dk = duck(); dk.position.set(1.4, 0, 0.9); scene.add(dk); const steam = puffs(scene, 30, 0xd8c8c0);
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); you.group.position.set(0, -0.25 + 0.06 * Math.sin(t * 2), 0); you.kind = 'relax'; you.expr = t < 41.3 ? 'smug' : 'laugh'; you.spin = 0.08 * Math.sin(t * 1.5);
    dk.position.y = 0.04 * Math.sin(t * 2.4); dk.rotation.y = -0.6 + 0.2 * Math.sin(t); steam.forEach(([s, a, b, c]) => { const ph = (t * 0.3 + a) % 1; s.position.set((b - 0.5) * 5, ph * 4, (c - 0.5) * 4); s.scale.setScalar(0.8 + ph * 2.4); s.material.opacity = 0.35 * Math.sin(ph * Math.PI); });
    camGo(camera, t, [[39.2, [1.4, 1.6, 5]], [42.0, [3, 4, 11]], [44.6, [5, 9, 20]]], [[39.2, [0, 1.0, 0]], [44.6, [0, 1.4, 0]]]); you.update(t, camera); } }; }
