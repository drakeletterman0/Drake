
// helpers
function youOnLobe(W, u, v, dy = 0) { const p = onLobe(W.trap, u, v); W.you.group.position.set(p.x, p.y + dy, p.z); return p; }
function hairPos(W, i) { const p = new THREE.Vector3(); W.trap.userData.hairs[i].getWorldPosition(p); return p; }
function pulseHair(W, i, t, t0) { const h = W.trap.userData.hairs[i]; const d = t - t0; h.userData.ring.material.opacity = d > 0 ? clamp(1 - d / 0.8) : 0; h.userData.ring.scale.setScalar(1 + Math.max(0, d) * 2); h.rotation.z = d > 0 && d < 0.5 ? 0.35 * Math.sin(d * 25) * (1 - d / 0.5) : 0; }
// ---------------------------------------------------------------- F1 0 - 4.32  what if you shrank down and landed inside a venus flytrap?
function F1() { const W = bogScene(); const { scene, camera, you, trap } = W; const sp = sparkle(scene, 30, new THREE.Color(1.6, 1.4, 0.6));
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); trap.userData.set(1); const tl = 3.2; const p = onLobe(trap, 0.5, 0.35); const k = clamp((t - 1.4) / (tl - 1.4)); you.group.position.set(p.x, p.y + 12 * (1 - easeIn(k)) + (t > tl ? Math.abs(Math.sin((t - tl) * 8)) * 0.4 * Math.exp(-(t - tl) * 4) : 0), p.z); you.group.scale.setScalar(t < 1.4 ? 1 : 1);
    you.kind = t < tl ? 'reach' : 'shrug'; you.expr = t < tl ? 'scream' : 'wow'; you.spin = t < tl ? (t - 1.4) * 4 : 0; you.group.visible = t > 1.4;
    sp.forEach(([s, a, r, q]) => { const ph = (t * 0.6 + q) % 1; s.position.set(p.x + Math.cos(a) * (2 + r * 3), you.group.position.y + 1 + ph * 3, p.z + Math.sin(a) * (2 + r * 3)); s.scale.setScalar(0.25); s.material.opacity = t > 1.4 && t < tl ? 1 - ph : 0; });
    camGo(camera, t, [[0, [14, 26, 60]], [1.6, [10, 14, 32]], [4.32, [p.x + 3, p.y + 4.2, p.z - 6]]], [[0, [0, 2, 0]], [1.6, [0, 6, 2]], [4.32, [p.x, p.y + 1, p.z]]]); shake(camera, t, tl, tl + 0.3, 0.12); you.update(t, camera); } }; }
// ---------------------------------------------------------------- F2 4.32 - 7.44  it smells sweet in here... like nectar
function F2() { const W = bogScene({ fov: 48 }); const { scene, camera, you, trap } = W; const scent = sparkle(scene, 30, new THREE.Color(1.4, 1.1, 1.3));
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); trap.userData.set(1); const p = youOnLobe(W, 0.5, 0.35); you.kind = t < 5.8 ? 'idle' : 'relax'; you.expr = t < 5.6 ? 'smile' : 'laugh';
    trap.userData.A.userData.drops.forEach((d, i) => d.scale.setScalar(1 + 0.08 * Math.sin(t * 3 + i)));
    scent.forEach(([s, a, r, q]) => { const ph = (t * 0.4 + q) % 1; s.position.set(p.x + Math.sin(a + t) * 1.5, p.y + 0.5 + ph * 4, p.z + 3 - ph * 3); s.scale.setScalar(0.2); s.material.opacity = 0.8 * Math.sin(ph * Math.PI); });
    camGo(camera, t, [[4.32, [p.x + 3, p.y + 4.2, p.z - 6]], [7.44, [p.x + 1.8, p.y + 3.0, p.z - 4.4]]], [[4.32, [p.x, p.y + 1.2, p.z]], [7.44, [p.x, p.y + 1.1, p.z]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- F3 7.44 - 11.44  careful... see those tiny hairs? they're triggers
function F3() { const W = bogScene({ fov: 46 }); const { scene, camera, you, trap } = W;
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); trap.userData.set(1); const p = youOnLobe(W, 0.42, 0.3); you.kind = t < 8.5 ? 'shiver' : 'point'; you.expr = t < 9.0 ? 'nervous' : 'raised';
    [0, 1, 2].forEach(i => { const r = trap.userData.hairs[i].userData.ring; r.material.opacity = t > 8.6 ? 0.6 + 0.4 * Math.sin(t * 6 + i) : 0; r.scale.setScalar(1.2); });
    const h = hairPos(W, 1); camGo(camera, t, [[7.44, [p.x + 2.5, p.y + 3.6, p.z - 5]], [9.0, [h.x + 2, h.y + 3.0, h.z - 4]], [11.44, [h.x + 1.4, h.y + 2.6, h.z - 3.4]]], [[7.44, [p.x, p.y + 1, p.z]], [9.0, [h.x, h.y + 1, h.z]], [11.44, [h.x - 0.5, h.y + 1, h.z]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- F4 11.44 - 13.76  touch one... nothing happens
function F4() { const W = bogScene({ fov: 46 }); const { scene, camera, you, trap } = W;
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); trap.userData.set(1); const h = hairPos(W, 0); you.group.position.set(h.x - 0.8, h.y, h.z - 0.3); you.kind = t < 12.0 ? 'point' : 'shrug'; you.expr = t < 12.6 ? 'nervous' : 'raised'; pulseHair(W, 0, t, 11.9);
    camGo(camera, t, [[11.44, [h.x + 1.5, h.y + 2.8, h.z - 4.6]], [13.76, [h.x + 1, h.y + 2.5, h.z - 3.8]]], [[11.44, [h.x - 0.4, h.y + 1.1, h.z]], [13.76, [h.x - 0.4, h.y + 1.0, h.z]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- F5 13.76 - 16.32  touch another within twenty seconds...
function F5() { const W = bogScene({ fov: 48 }); const { scene, camera, you, trap } = W;
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); trap.userData.set(1); const h = hairPos(W, 1); const k = clamp((t - 13.76) / 1.4); const h0 = hairPos(W, 0); you.group.position.lerpVectors(new THREE.Vector3(h0.x - 0.8, h0.y, h0.z - 0.3), new THREE.Vector3(h.x - 0.8, h.y, h.z - 0.3), ease(k)); you.kind = k < 1 ? 'walk' : 'point'; you.expr = t < 15.6 ? 'nervous' : 'wow';
    pulseHair(W, 1, t, 15.9); camGo(camera, t, [[13.76, [h.x + 3, h.y + 3.4, h.z - 5.5]], [16.32, [h.x + 1.4, h.y + 2.6, h.z - 4]]], [[13.76, [h.x - 2, h.y + 1, h.z]], [16.32, [h.x - 0.4, h.y + 1, h.z]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- F6 16.32 - 20.68  SNAP. the trap slams shut in a tenth of a second
function F6() { const W = bogScene({ fov: 50 }); const { scene, camera, you, trap } = W; const p0 = onLobe(trap, 0.5, 0.35);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); const ts = 16.45; const k = clamp((t - ts) / 0.12); trap.userData.set(1 - k + (k >= 1 ? 0.03 * Math.exp(-(t - ts - 0.12) * 6) * Math.sin((t - ts) * 40) : 0)); you.group.visible = t < ts + 0.08; you.group.position.copy(p0); you.kind = 'reach'; you.expr = 'scream';
    camGo(camera, t, [[16.32, [14, 10, 26]], [20.68, [20, 8, 30]]], [[16.32, [0, 3, 0]], [20.68, [0, 3, 0]]]); shake(camera, t, ts, ts + 0.6, 0.5); you.update(t, camera); } }; }
// ---------------------------------------------------------------- F7 20.68 - 24.2  spiky teeth lock together like prison bars
function F7() { const W = trapInterior(); const { scene, camera, you } = W;
  return { scene, camera, bloom: [0.4, 0.45, 0.88], update(t) { W.upd(t); you.kind = t < 22.0 ? 'reach' : 'shiver'; you.expr = t < 22.0 ? 'scream' : 'nervous';
    camGo(camera, t, [[20.68, [2.5, -5.5, 3.8]], [24.2, [1.6, -5.8, 3.2]]], [[20.68, [0, 4, 0]], [24.2, [0, -5.6, 0]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- F8 24.2 - 27.4  every time you push, you hit more hairs
function F8() { const W = trapInterior(); const { scene, camera, you } = W;
  return { scene, camera, bloom: [0.4, 0.45, 0.88], update(t) { W.upd(t); const x = -1.5 + 3 * Math.sin((t - 24.2) * 1.4); you.group.position.set(x, -6.85, 0); you.kind = 'reach'; you.spin = 0.3 * Math.sin(t * 9); you.expr = 'scream'; [1, 2, 0].forEach((i, k) => pulseHair(W, i, t, 24.6 + k * 0.8));
    camGo(camera, t, [[24.2, [3, -4.6, 3.6]], [27.4, [2, -5.0, 3.4]]], [[24.2, [0, -5.6, 0]], [27.4, [0, -5.6, 0]]]); shake(camera, t, 24.4, 27.2, 0.05); you.update(t, camera); } }; }
// ---------------------------------------------------------------- F9 27.4 - 29.64  ...and that's a big mistake
function F9() { const W = trapInterior({ fov: 46 }); const { scene, camera, you } = W;
  return { scene, camera, bloom: [0.4, 0.45, 0.88], update(t) { W.upd(t); W.glow.intensity = 2 + 1.5 * Math.sin(t * 8); you.kind = 'shiver'; you.expr = t < 28.4 ? 'wow' : 'nervous';
    camGo(camera, t, [[27.4, [0.6, -4.8, 3.0]], [29.64, [0.3, -4.9, 2.2]]], [[27.4, [0, -4.9, 0]], [29.64, [0, -4.9, 0]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- F10 29.64 - 33.28  after about five touches, the plant knows you're food
function F10() { const W = trapInterior(); const { scene, camera, you } = W;
  return { scene, camera, bloom: [0.45, 0.45, 0.85], update(t) { W.upd(t); W.glow.intensity = 3 + 2 * Math.sin(t * 5); W.trap.userData.hairs.forEach((h, i) => pulseHair(W, i, t, 29.9 + i * 0.4)); you.kind = 'shiver'; you.expr = 'nervous';
    camGo(camera, t, [[29.64, [-3, -4.4, 3.4]], [33.28, [3, -4.2, 3.4]]], [[29.64, [0, -5.6, 0]], [33.28, [0, -5.6, 0]]]); you.update(t, camera); } }; }
// digestive juice
function juice(scene) { const j = M(new THREE.PlaneGeometry(30, 14, 30, 14), new THREE.MeshToonMaterial({ color: 0xb8d63a, gradientMap: toonGrad, transparent: true, opacity: 0.8, emissive: new THREE.Color(0.15, 0.2, 0.02) })); j.rotation.x = -Math.PI / 2; j.userData.noInk = true; scene.add(j);
  const bub = []; for (let i = 0; i < 24; i++) { const b = M(new THREE.SphereGeometry(0.1 + Math.random() * 0.15, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe8ff9a, transparent: true, opacity: 0.8 })); b.userData = { x: (Math.random() - 0.5) * 10, z: (Math.random() - 0.5) * 3, ph: Math.random(), noInk: true }; scene.add(b); bub.push(b); } return { j, bub }; }
// ---------------------------------------------------------------- F11 33.28 - 36.36  it starts flooding the trap with digestive juices
function F11() { const W = trapInterior(); const { scene, camera, you } = W; const J = juice(scene);
  return { scene, camera, bloom: [0.4, 0.45, 0.88], update(t) { W.upd(t); const lv = -7.2 + 1.3 * ease(clamp((t - 33.5) / 2.6)); J.j.position.y = lv; J.bub.forEach(b => { const u = b.userData; const ph = (t * 0.7 + u.ph) % 1; b.position.set(u.x, lv - 0.3 + ph * 0.3, u.z); b.material.opacity = 0.8 * (1 - ph); });
    you.kind = 'cheer'; you.expr = 'scream'; you.group.position.y = -6.85 + Math.max(0, lv + 6.5) * 0.4; camGo(camera, t, [[33.28, [2, -4.4, 3.6]], [36.36, [1.2, -4.6, 3.0]]], [[33.28, [0, -5.8, 0]], [36.36, [0, -5.4, 0]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- F12 36.36 - 38.8  it would take days to dissolve you
function F12() { const W = trapInterior(); const { scene, camera, you } = W; const J = juice(scene); J.j.position.y = -5.9; you.group.position.y = -6.6;
  return { scene, camera, bloom: [0.4, 0.45, 0.88], update(t) { W.upd(t); J.bub.forEach(b => { const u = b.userData; const ph = (t * 0.7 + u.ph) % 1; b.position.set(u.x, -6.1 + ph * 0.3, u.z); b.material.opacity = 0.8 * (1 - ph); });
    you.kind = 'shiver'; you.expr = 'nervous'; camGo(camera, t, [[36.36, [0, -3.6, 4.2]], [38.8, [0.4, -4.0, 3.6]]], [[36.36, [0, -5.4, 0]], [38.8, [0, -5.3, 0]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- F13 38.8 - 42.24  so you freeze... and stay perfectly still
function F13() { const W = trapInterior(); const { scene, camera, you } = W; const J = juice(scene); you.group.position.y = -6.6;
  return { scene, camera, bloom: [0.4, 0.45, 0.88], update(t) { W.upd(t); const lv = -5.9 - 1.6 * ease(clamp((t - 40.2) / 2.0)); J.j.position.y = lv; J.bub.forEach(b => b.visible = false); W.glow.intensity = 1.4;
    you.kind = 'idle'; you.expr = t < 40.0 ? 'nervous' : 'neutral'; you.group.position.y = Math.max(-6.85, lv - 0.7); camGo(camera, t, [[38.8, [1.0, -4.8, 3.2]], [42.24, [0.6, -4.9, 2.6]]], [[38.8, [0, -5.2, 0]], [42.24, [0, -5.2, 0]]]); you.update(38.8, camera); } }; }
// ---------------------------------------------------------------- F14 42.24 - END  the plant decides you're not food... and opens back up
function F14() { const W = bogScene({ fov: 50 }); const { scene, camera, you, trap } = W;
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); const k = ease(clamp((t - 42.4) / 2.4)); trap.userData.set(0.05 + 0.95 * k); const p = onLobe(trap, 0.5, 0.35); you.group.position.copy(p); you.kind = k < 0.9 ? 'idle' : 'cheer'; you.expr = k < 0.5 ? 'neutral' : t < 45.2 ? 'grin' : 'sideeye';
    camGo(camera, t, [[42.24, [4, 9, 16]], [46.0, [6, 14, 26]]], [[42.24, [0, 3, 0]], [46.0, [p.x, p.y + 1, p.z]]]); you.update(t, camera); } }; }
