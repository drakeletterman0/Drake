
// ---------------------------------------------------------------- M1 0 - 3.36  what if the moon started falling toward earth?
function M1() { const W = coastScene(); const { scene, camera, you } = W;
  return { scene, camera, bloom: [0.45, 0.45, 0.86], update(t) { W.upd(t); you.kind = 'talk'; you.expr = 'raised';
    camGo(camera, t, [[0, [40, 40, 160]], [2.0, [-10, 30, 60]], [3.36, [-31, 24.8, 9]]], [[0, [0, 60, -400]], [2.0, [-30, 30, -100]], [3.36, [-34, 24.2, 2]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- M2 3.36 - 6.72  it looks a little bigger every night
function M2() { const W = coastScene(); const { scene, camera, you, moon } = W; W.lh.userData.piv.visible = false;
  return { scene, camera, bloom: [0.45, 0.45, 0.86], update(t) { W.upd(t); const n = Math.min(4, Math.floor((t - 3.36) / 0.8)); const s = 1 + n * 0.45 + 0.45 * ease(clamp(((t - 3.36) % 0.8) / 0.25)); moon.scale.setScalar(s); W.halo.scale.setScalar(120 * s);
    you.kind = 'lookup2'; you.expr = n < 2 ? 'raised' : 'wow'; camGo(camera, t, [[3.36, [-33, 24.4, 8.5]], [6.72, [-33.2, 24.3, 8]]], [[3.36, [-26, 70, -400]], [6.72, [-26, 80, -400]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- M3 6.72 - 9.36  then the tides go crazy
function M3() { const W = coastScene({ fov: 52 }); const { scene, camera, you, moon } = W; moon.scale.setScalar(3.2); you.group.position.set(-34, 23, 2);
  return { scene, camera, bloom: [0.45, 0.45, 0.86], update(t) { const lv = 3.5 * Math.sin((t - 6.72) * 2.4); W.upd(t, 1.6, lv); W.halo.scale.setScalar(380);
    camGo(camera, t, [[6.72, [110, 34, 130]], [9.36, [95, 28, 115]]], [[6.72, [40, 2, -20]], [9.36, [40, 2, -30]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- M4 9.36 - 12.96  waves hundreds of feet tall crash over the coast
function M4() { const W = coastScene({ fov: 55 }); const { scene, camera, you, moon } = W; moon.scale.setScalar(3.5); const wv = bigWave(); scene.add(wv);
  return { scene, camera, bloom: [0.45, 0.45, 0.86], update(t) { W.upd(t, 1.8, 2); W.halo.scale.setScalar(420); const k = clamp((t - 9.36) / 3.6); wv.position.set(40, -2, -260 + 230 * ease(k)); wv.scale.y = 0.6 + 0.5 * k;
    wv.userData.foam.forEach(([s, a, b, c]) => { const ph = (t * 0.8 + a) % 1; s.position.set((b - 0.5) * 680, 60 + ph * 12, 14 + c * 4); s.scale.setScalar(8 + ph * 14); s.material.opacity = 0.85 * (1 - ph); });
    you.kind = t < 11.6 ? 'lookup2' : 'reach'; you.expr = t < 11.6 ? 'wow' : 'scream'; you.group.position.set(-34, 23, 2);
    if (t < 11.6) camGo(camera, t, [[9.36, [170, 30, 140]], [11.6, [150, 34, 125]]], [[9.36, [-10, 30, -90]], [11.6, [-10, 34, -80]]]); else { if (camera.fov !== 72) { camera.fov = 72; camera.updateProjectionMatrix(); } camGo(camera, t, [[11.6, [-32.5, 24.6, 9]], [12.96, [-32, 24.8, 10.5]]], [[11.6, [-34, 44, -60]], [12.96, [-34, 50, -60]]]); }
    shake(camera, t, 11.6, 13.0, 0.3); you.update(t, camera); } }; }
// ---------------------------------------------------------------- M5 12.96 - 16.88  but... the moon never hits us
function M5() { const W = spaceScene(); const { scene, camera, earth, moon } = W;
  return { scene, camera, bloom: [0.45, 0.45, 0.86], update(t) { W.upd(t); const k = ease(clamp((t - 12.96) / 3.9)); moon.position.set(0, lerp(250, 110, k), -30);
    const my = moon.position.y * 0.5; camera.position.set(30, my, 330 + (16.88 - t) * 12); camera.lookAt(0, my, -10); } }; }
// ---------------------------------------------------------------- M6 16.88 - 21.2  earth's gravity pulls harder on its near side
function M6() { const W = spaceScene(); const { scene, camera, earth, moon } = W; const arrows = []; const am = toon('#ffd23a');
  for (let i = 0; i < 3; i++) { const a = new THREE.Group(); a.add(M(new THREE.CylinderGeometry(0.6, 0.6, 8, 10), am)); const h = M(new THREE.ConeGeometry(1.5, 3, 12), am, 0, -5.5, 0); h.rotation.x = Math.PI; a.add(h); a.rotation.z = -Math.PI / 2; ink(a); scene.add(a); arrows.push(a); }
  const roche = M(new THREE.TorusGeometry(95, 0.4, 6, 160), new THREE.MeshBasicMaterial({ color: 0xff6a6a, transparent: true, opacity: 0.7 })); roche.rotation.x = Math.PI / 2; scene.add(roche);
  return { scene, camera, bloom: [0.45, 0.45, 0.86], update(t) { W.upd(t); const k = ease(clamp((t - 16.88) / 4.3)); moon.position.set(lerp(115, 100, k), 4, -20); const st = 1 + 0.35 * clamp((t - 18.6) / 2.4); moon.scale.set(st, 1 / Math.sqrt(st), 1 / Math.sqrt(st));
    arrows.forEach((a, i) => { const L = [1.4, 1.0, 0.6][i]; a.position.set(moon.position.x - 16 + i * 14, 4 + (i - 1) * 0.0, -20 + (i - 1) * 9); a.scale.set(1, L * (1 + 0.15 * Math.sin(t * 6)), 1); a.visible = t > 18.2; });
    roche.material.opacity = 0.7 * clamp((t - 17.2) / 0.6);
    camera.position.set(moon.position.x - 10, 26 - (t - 16.88) * 1.5, 52); camera.lookAt(moon.position.x - 10, 3, -20); } }; }
// ---------------------------------------------------------------- M7 21.2 - 23.76  cracks spread across the whole moon
function M7() { const W = spaceScene({ fov: 40 }); const { scene, camera, moon } = W; moon.position.set(100, 4, -20); moon.scale.set(1.35, 0.86, 0.86); const glow = glowSprite(0xffa040, 60, 0.0); glow.position.copy(moon.position); scene.add(glow);
  return { scene, camera, bloom: [0.5, 0.45, 0.82], update(t) { W.upd(t); const k = clamp((t - 21.4) / 2.0); moon.userData.cr.material.opacity = k; glow.material.opacity = 0.35 * k; moon.rotation.y = t * 0.15;
    camGo(camera, t, [[21.2, [100, 14, 40]], [23.76, [104, 10, 30]]], [[21.2, [100, 4, -20]], [23.76, [100, 4, -20]]]); shake(camera, t, 22.6, 23.76, 0.25); } }; }
// ---------------------------------------------------------------- M8 23.76 - 27.36  it rips apart into billions of pieces
function M8() { const W = spaceScene({ fov: 45 }); const { scene, camera, moon } = W; moon.visible = false; const C = chunks(90, 11, 7); C.position.set(100, 4, -20); scene.add(C); const flash = glowSprite(0xffd090, 120, 1.0); flash.position.copy(C.position); scene.add(flash);
  const dust = ringRocks(1500, 0, 1, 5, 0.25); scene.add(dust); const dst = dust.userData.st;
  return { scene, camera, bloom: [0.5, 0.45, 0.82], update(t) { W.upd(t); const d = Math.max(0, t - 24.4); C.children.forEach(c => { const u = c.userData; c.position.copy(u.d).multiplyScalar(11 * 0.6 + d * 9 * u.sp); c.rotation.set(t * u.sp, t * 0.7, u.a); });
    flash.material.opacity = t > 24.4 ? 0.9 * clamp(1 - d / 0.8) : 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); dst.forEach((s, i) => { const dir = new THREE.Vector3(Math.cos(s.a), s.y * 2, Math.sin(s.a)).normalize(); const r = 4 + d * 14 * (0.3 + s.r * 0.7); m4.compose(new THREE.Vector3(100 + dir.x * r, 4 + dir.y * r, -20 + dir.z * r), q, new THREE.Vector3(s.s, s.s, s.s)); dust.setMatrixAt(i, m4); }); dust.instanceMatrix.needsUpdate = true; dust.visible = t > 24.4;
    camGo(camera, t, [[23.76, [100, 14, 40]], [27.36, [130, 40, 110]]], [[23.76, [100, 4, -20]], [27.36, [90, 4, -20]]]); shake(camera, t, 24.4, 25.4, 0.6); } }; }
// ---------------------------------------------------------------- M9 27.36 - 29.76  the pieces spread out around the planet
function M9() { const W = spaceScene(); const { scene, camera, moon } = W; moon.visible = false; const rg = ringRocks(4000, 70, 120, 11, 0.5); scene.add(rg);
  return { scene, camera, bloom: [0.45, 0.45, 0.86], update(t) { W.upd(t); const sp = 0.12 + 0.88 * ease(clamp((t - 27.36) / 2.4)); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); rg.userData.st.forEach((s, i) => { const a = 0.1 + (s.a - 3.14) * sp * 0.5 + t * 0.05; m4.compose(new THREE.Vector3(Math.cos(a) * s.r, s.y * (6 - 5 * sp), Math.sin(a) * s.r), q, new THREE.Vector3(s.s, s.s, s.s)); rg.setMatrixAt(i, m4); }); rg.instanceMatrix.needsUpdate = true;
    camGo(camera, t, [[27.36, [150, 90, 200]], [29.76, [160, 110, 230]]], [[27.36, [40, 0, 0]], [29.76, [10, 0, 0]]]); } }; }
// ---------------------------------------------------------------- M10 29.76 - 32.56  they form rings... like saturn's
function M10() { const W = spaceScene(); const { scene, camera, moon } = W; moon.visible = false; const rg = ringRocks(6000, 62, 125, 13, 0.45); scene.add(rg);
  const disc = M(new THREE.RingGeometry(62, 125, 160, 4), new THREE.MeshBasicMaterial({ map: bandTex, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); disc.rotation.x = -Math.PI / 2; scene.add(disc);
  const uv = disc.geometry.attributes.uv, pos = disc.geometry.attributes.position; for (let i = 0; i < uv.count; i++) { const r = Math.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, 0.5, (r - 62) / 63); } uv.needsUpdate = true;
  return { scene, camera, bloom: [0.45, 0.45, 0.86], update(t) { W.upd(t); updRing(rg, t); camGo(camera, t, [[29.76, [180, 50, 220]], [32.56, [200, 26, 180]]], [[29.76, [0, 0, 0]], [32.56, [0, 0, 0]]]); } }; }
// ring arc across the night sky (seen from the ground)
function skyRing(scene) { const g = new THREE.Group(); const arc = M(new THREE.TorusGeometry(1400, 16, 6, 240, Math.PI), new THREE.MeshBasicMaterial({ map: bandTex, transparent: true, opacity: 0.8, depthWrite: false, fog: false, side: THREE.DoubleSide })); arc.rotation.set(-0.05, 0, 0.08); arc.position.set(-30, -1150, -700);
  const uv = arc.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 8, uv.getY(i)); uv.needsUpdate = true; bandTex.wrapS = THREE.RepeatWrapping; arc.userData.noInk = true; g.add(arc); scene.add(g); return g; }
// ---------------------------------------------------------------- M11 32.56 - 36.8  a glowing band stretches across the whole sky
function M11() { const W = coastScene(); const { scene, camera, you, moon } = W; W.lh.userData.piv.visible = false; moon.visible = false; W.halo.visible = false; const R = skyRing(scene);
  return { scene, camera, bloom: [0.45, 0.45, 0.86], update(t) { W.upd(t, 0.7); you.kind = 'lookup2'; you.expr = t < 34.2 ? 'wow' : 'smile';
    camGo(camera, t, [[32.56, [-33, 24.4, 8.5]], [36.8, [-32.5, 24.2, 9.5]]], [[32.56, [-36, 40, -200]], [36.8, [-30, 160, -500]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- M12 36.8 - 39.92  some rocks rain down as shooting stars
function M12() { const W = coastScene(); const { scene, camera, you, moon } = W; W.lh.userData.piv.visible = false; moon.visible = false; W.halo.visible = false; skyRing(scene); const stars = [];
  for (let i = 0; i < 14; i++) { const s = M(new THREE.CylinderGeometry(0.0, 1.4, 60, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.4, 1.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.userData = { x: -300 + i * 50, z: -400 - (i % 3) * 120, ph: i * 0.137, noInk: true }; scene.add(s); stars.push(s); }
  return { scene, camera, bloom: [0.5, 0.45, 0.84], update(t) { W.upd(t, 0.7); stars.forEach(s => { const u = s.userData; const ph = ((t - 36.8) * 0.9 + u.ph) % 1; s.position.set(u.x + ph * 160, 260 - ph * 220, u.z); s.rotation.z = 0.62; s.material.opacity = Math.sin(ph * Math.PI); });
    you.kind = 'point'; you.expr = 'grin'; camGo(camera, t, [[36.8, [-33, 24.4, 8.5]], [39.92, [-33.5, 24.3, 9]]], [[36.8, [-30, 100, -400]], [39.92, [-28, 110, -400]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- M13 39.92 - END  you lost the moon... but earth got rings
function M13() { const W = coastScene(); const { scene, camera, you, moon } = W; W.lh.userData.piv.visible = false; moon.visible = false; W.halo.visible = false; skyRing(scene);
  return { scene, camera, bloom: [0.45, 0.45, 0.86], update(t) { W.upd(t, 0.6); you.kind = t < 41.3 ? 'shrug' : 'relax'; you.expr = t < 41.3 ? 'sideeye' : 'smug';
    camGo(camera, t, [[39.92, [-32, 24.6, 8]], [43.8, [-31, 26, 16]]], [[39.92, [-34, 24.6, 2]], [43.8, [-37, 36, -80]]]); you.update(t, camera); } }; }
