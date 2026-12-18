
// ---------------------------------------------------------------- T1 0 - 2.72  what if you got sucked into a tornado?
function T1() { const W = stormScene({ fz: -170 }); const { scene, camera, you } = W; you.group.position.set(0, 0, 30);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); you.kind = 'talk'; you.expr = 'raised'; you.spin = 0;
    camGo(camera, t, [[0, [-30, 60, 140]], [2.72, [3.5, 2.0, 38]]], [[0, [0, 40, -120]], [2.72, [0, 4, 0]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- T2 2.72 - 7.52  standing in a field... then your feet leave the ground
function T2() { const W = stormScene({ fz: -60, fx: -10 }); const { scene, camera, you } = W; you.group.position.set(0, 0, 30); const grass = sparkle(scene, 40, new THREE.Color(0.35, 0.6, 0.25));
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); W.fun.position.z = -60 + (t - 2.72) * 6; const lift = clamp((t - 5.3) / 2.2);
    you.group.position.set(-2 * easeIn(lift), 5 * easeIn(lift), 30 - 3 * easeIn(lift)); you.kind = t < 5.2 ? 'idle' : 'reach'; you.expr = t < 4.0 ? 'neutral' : t < 5.3 ? 'nervous' : 'scream'; you.spin = lift * lift * 3;
    grass.forEach(([s, a, r, q]) => { const ph = (t * 1.4 + q) % 1; s.position.set(Math.cos(a + t) * (1 + r * 4), ph * 3, 30 + Math.sin(a + t) * (1 + r * 4)); s.scale.setScalar(0.15); s.material.opacity = lift > 0 ? 1 - ph : 0; });
    camGo(camera, t, [[2.72, [5, 1.8, 40]], [5.2, [4, 1.6, 37]], [7.52, [5, 3.4, 40]]], [[2.72, [0, 1.8, 30]], [5.2, [0, 1.8, 29]], [7.52, [-1, 4, 26]]]); shake(camera, t, 5.2, 7.6, 0.12); you.update(t, camera); } }; }
// orbit helper: you riding around the funnel
function orbitYou(W, t, r, y, sp, ph = 0) { const F = W.fun.position; const a = ph + t * sp; W.you.group.position.set(F.x + Math.cos(a) * r, y, F.z + Math.sin(a) * r); W.you.spin = t * 5; return a; }
// ---------------------------------------------------------------- T3 7.52 - 11.2  winds spinning over 200 mph
function T3() { const W = stormScene({ fz: -20, fx: 0 }); const { scene, camera, you } = W; const lines = [];
  for (let i = 0; i < 30; i++) { const l = M(new THREE.TorusGeometry(10 + i * 0.6, 0.05, 4, 64, 0.8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })); l.rotation.x = Math.PI / 2; l.position.set(0, 3 + i * 0.7, -20); l.userData.noInk = true; scene.add(l); lines.push(l); }
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t, 0.2); const a = orbitYou(W, t, 11, 10, 1.3); you.kind = 'float'; you.expr = 'scream'; lines.forEach((l, i) => l.rotation.z = -t * (3 + i * 0.1) - i);
    const P = you.group.position; camera.position.set(P.x + Math.cos(a + 0.9) * 9, P.y + 2.5, P.z + Math.sin(a + 0.9) * 9); camera.lookAt(P.x, P.y + 0.6, P.z); you.update(t, camera); } }; }
// race car prop
function raceCar() { const g = new THREE.Group(); g.add(M(BOX(4.4, 0.7, 1.8), toon('#e0142c'), 0, 0.65, 0)); g.add(M(BOX(1.6, 0.6, 1.2), toon('#2b2d33'), -0.2, 1.2, 0)); g.add(M(BOX(0.4, 0.8, 2.2), toon('#e0142c'), -2.1, 1.2, 0)); g.add(M(BOX(0.8, 0.1, 2.4), toon('#ffd23a'), -2.1, 1.65, 0));
  [[-1.4, 1], [-1.4, -1], [1.4, 1], [1.4, -1]].forEach(([x, z]) => { const w = M(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 16), toon('#1d1f26'), x, 0.5, z); w.rotation.x = Math.PI / 2; g.add(w); });
  const num = canvasTex(128, 128, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 56, 0, 7); c.fill(); c.fillStyle = '#111'; c.font = '700 80px Fredoka'; c.textAlign = 'center'; c.fillText('7', 64, 92); }); const n = M(new THREE.PlaneGeometry(0.8, 0.8), toon('#ffffff', { map: num }), 0.4, 0.66, 0.91); g.add(n); ink(g); return g; }
// ---------------------------------------------------------------- T4 11.2 - 14.76  faster than a race car... and you're riding it
function T4() { const W = stormScene({ fz: -30, fx: 30 }); const { scene, camera, you } = W; const road = M(BOX(600, 0.06, 8), toon('#ffffff', { map: roadTex }), 0, 0.03, 2); road.userData.noInk = true; scene.add(road); const car = raceCar(); scene.add(car); W.farm.children.forEach(o => { if (o.position.z > -4) o.visible = false; });
  const streaks = []; for (let i = 0; i < 20; i++) { const s = M(BOX(3 + Math.random() * 3, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); s.userData = { y: 0.4 + Math.random() * 1.5, z: 8.6 + Math.random() * 3, ph: Math.random() }; s.userData.noInk = true; scene.add(s); streaks.push(s); }
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); const cx = -30 + (t - 11.2) * 18; car.position.set(cx, 0, 2); you.group.position.set(cx - 5 + (t - 11.2) * 3.8, 4.0 + Math.sin(t * 6) * 0.4, 2.5); you.spin = t * 6; you.kind = 'float'; you.expr = t < 13.2 ? 'scream' : 'laugh';
    streaks.forEach(s => { const u = s.userData; s.position.set(cx - 3 - ((t * 20 + u.ph * 10) % 10), u.y, u.z - 8); });
    const mx = cx - 2 + (t - 11.2) * 2.6; camera.position.set(mx, 2.8, 17); camera.lookAt(mx, 2.6, 2); you.update(t, camera); } }; }
// ---------------------------------------------------------------- T5 14.76 - 18.48  fences, boards, even a mailbox fly up with you
function T5() { const W = stormScene({ fz: -20, fx: 0 }); const { scene, camera, you } = W; const fence = fenceLine(3, 0, 0, 3, 0); scene.add(fence); const mb = mailbox(); scene.add(mb); const boards = []; for (let i = 0; i < 5; i++) { const b = M(BOX(2.4, 0.12, 0.5), toon('#c9a77a')); ink(b); scene.add(b); boards.push(b); }
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t, 0.2); const a = orbitYou(W, t, 12, 14 + (t - 14.76) * 1.5, 0.9); const F = W.fun.position; you.kind = 'float'; you.expr = t < 16.8 ? 'wow' : 'nervous'; you.spin = Math.sin(t * 2) * 0.5;
    const place = (o, da, dy, dr, show) => { o.visible = t > show; o.position.set(F.x + Math.cos(a + da) * (12 + dr), you.group.position.y + dy, F.z + Math.sin(a + da) * (12 + dr)); o.rotation.set(t * 2 + da, t * 1.5, da); };
    place(fence, 0.25, 1.2, 1.5, 14.8); boards.forEach((b, i) => place(b, -0.2 + i * 0.13, -1 + i * 0.6, -1.2 + (i % 2) * 2.4, 15.6)); place(mb, -0.12, 0.6, 0.8, 16.7); mb.rotation.set(Math.sin(t * 3) * 0.6, t, 0.3);
    const P = you.group.position; camera.position.set(P.x + Math.cos(a + 0.55) * 11, P.y + 1.5, P.z + Math.sin(a + 0.55) * 11); camera.lookAt(P.x, P.y + 0.6, P.z); you.update(t, camera); } }; }
// ---------------------------------------------------------------- T6 18.48 - 21.72  the real danger: flying stuff
function T6() { const W = stormScene({ fz: -20, fx: 0 }); const { scene, camera, you } = W; const board = M(BOX(3.2, 0.16, 0.6), toon('#8a6a4a')); ink(board); scene.add(board); const bk = M(new THREE.DodecahedronGeometry(0.5, 0), toon('#b3262d')); ink(bk); scene.add(bk);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t, 0.2); const a = orbitYou(W, t, 12, 20, 0.8); const P = you.group.position; you.spin = 0; you.kind = t < 19.3 ? 'float' : t < 20.6 ? 'shrug' : 'float'; you.expr = t < 19.3 ? 'nervous' : 'scream';
    const k = clamp((t - 19.2) / 0.5); board.position.set(P.x + lerp(-14, 14, k) * Math.cos(a + 1.57), P.y + 2.3, P.z + lerp(-14, 14, k) * Math.sin(a + 1.57)); board.rotation.set(0, t * 8, 0.1); board.visible = k > 0 && k < 1;
    const k2 = clamp((t - 20.4) / 0.45); bk.position.set(P.x + lerp(14, -14, k2) * Math.cos(a + 1.57), P.y + 0.8, P.z + lerp(14, -14, k2) * Math.sin(a + 1.57)); bk.rotation.set(t * 6, t * 5, 0); bk.visible = k2 > 0 && k2 < 1;
    if (t > 19.2 && t < 20.6) you.group.position.y -= 0.6 * Math.sin(clamp((t - 19.2) / 1.4) * Math.PI);
    camera.position.set(P.x + Math.cos(a) * 7, P.y + 1.4, P.z + Math.sin(a) * 7); camera.lookAt(P.x, P.y + 1.2, P.z); shake(camera, t, 19.35, 19.8, 0.12); you.update(t, camera); } }; }
// ---------------------------------------------------------------- T7 21.72 - 24.84  hundreds of feet in the air
function T7() { const W = stormScene({ fz: -40, fx: 0 }); const { scene, camera, you } = W;
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); const y = 24 + (t - 21.72) * 18; orbitYou(W, t, 6 + y * 0.12, y, 0.8); you.kind = 'float'; you.expr = 'scream'; you.group.scale.setScalar(2.2);
    camGo(camera, t, [[21.72, [70, 30, 60]], [24.84, [120, 60, 120]]], [[21.72, [0, 30, -40]], [24.84, [0, 70, -40]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- T8 24.84 - 28.68  thrown through the wall... into the middle
function T8() { const W = vortexScene(); const { scene, camera, you } = W; const cl = puffs(scene, 60, 0x6a7278); const lightOn = glowSprite(0xcfe0ff, 30, 0.0); scene.add(lightOn);
  return { scene, camera, bloom: [0.4, 0.45, 0.9], update(t) { W.upd(t); const k = ease(clamp((t - 25.4) / 2.4)); you.group.position.set(lerp(22, 0, k), 40 + Math.sin(t * 2) * 0.4, 0); you.spin = (1 - k) * t * 6; you.kind = 'float'; you.expr = k < 0.8 ? 'scream' : 'wow';
    cl.forEach(([s, a, b, c]) => { const ph = (t * 0.25 + a) % 1; const ang = b * 0.8 - 0.4 + t * 0.6; const r = 19 + c * 10; s.position.set(Math.cos(ang) * r, 34 + (ph - 0.5) * 16, Math.sin(ang) * r); s.scale.setScalar(10 + c * 10); s.material.opacity = 0.8 * (1 - clamp((t - 27.0) / 1.2)); });
    const P = you.group.position; camera.position.set(P.x + 7, P.y + 1.5, P.z + 5); camera.lookAt(P.x - 1, P.y + 0.5, P.z); you.update(t, camera); } }; }
// ---------------------------------------------------------------- T9 28.68 - 32.64  hollow. calm. glowing with lightning.
function T9() { const W = vortexScene(); const { scene, camera, you } = W;
  return { scene, camera, bloom: [0.5, 0.45, 0.85], update(t) { W.upd(t); you.group.position.set(0, 40 + Math.sin(t * 1.2) * 0.3, 0); you.spin = 0.2 * Math.sin(t * 0.8); you.kind = t < 30.0 ? 'float' : 'relax'; you.expr = t < 29.8 ? 'wow' : t < 31.0 ? 'smile' : 'wow';
    camGo(camera, t, [[28.68, [0, 46, 14]], [32.64, [6, 41, 9]]], [[28.68, [0, 40, 0]], [32.64, [0, 41, 0]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- T10 32.64 - 36.48  a giant spinning tube of cloud all around you
function T10() { const W = vortexScene(); const { scene, camera, you } = W;
  return { scene, camera, bloom: [0.5, 0.45, 0.85], update(t) { W.upd(t); you.group.position.set(0, 40, 0); you.spin = t * 0.6; you.kind = 'float'; you.expr = 'smile'; you.group.scale.setScalar(1.6);
    const a = t * 0.5; camera.position.set(Math.cos(a) * 3, 28 - (t - 32.64) * 1.5, Math.sin(a) * 3); camera.lookAt(0, 120, 0.01); you.update(t, camera); } }; }
// ---------------------------------------------------------------- T11 36.48 - 40.16  the tornado weakens... and lets go
function T11() { const W = stormScene({ fz: -40, fx: 0 }); const { scene, camera, you } = W;
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { const w = clamp((t - 37.0) / 2.6); W.upd(t, 1 - w * 0.8); const f = W.fun; f.scale.set(1 - w * 0.75, 1, 1 - w * 0.75); f.userData.f.material.uniforms.bend.value = 6 + w * 30;
    const go = clamp((t - 39.1) / 1.0); const F = f.position; const a = 1.0 + t * (0.8 - go * 0.6); you.group.position.set(F.x + Math.cos(a) * (8 + go * 20), 40 - 30 * go * go, F.z + Math.sin(a) * (8 + go * 20)); you.spin = t * 4; you.kind = go > 0 ? 'reach' : 'float'; you.expr = go > 0 ? 'scream' : 'nervous'; you.group.scale.setScalar(2);
    camGo(camera, t, [[36.48, [60, 30, 70]], [40.16, [55, 22, 60]]], [[36.48, [0, 40, -40]], [40.16, [8, 24, -30]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- T12 40.16 - 43.84  you drop... and land in a field a quarter mile away
function T12() { const W = stormScene({ fz: -500, fx: -200, fscale: 0.5 }); const { scene, camera, you } = W; W.farm.visible = false; const dust = puffs(scene, 24, 0x8a7a5a); const R = rng(9); const fl = new THREE.Group(); for (let i = 0; i < 6; i++) { const t2 = tree(1); t2.position.set((R() - 0.5) * 120, 0, -30 - R() * 80); fl.add(t2); } fl.add(fenceLine(14, -30, -12, 4.5, 0)); scene.add(fl);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t, 0.4); const tl = 41.45; const y = t < tl ? 22 * (1 - easeIn(clamp((t - 40.16) / (tl - 40.16)))) : Math.abs(Math.sin((t - tl) * 6)) * 0.6 * Math.exp(-(t - tl) * 3);
    you.group.position.set(0, y, 0); you.spin = t < tl ? (t - 40) * 7 : 0; you.kind = t < tl ? 'reach' : t < 42.4 ? 'shrug' : 'relax'; you.expr = t < tl ? 'scream' : t < 42.6 ? 'wow' : 'sideeye';
    dust.forEach(([s, a, b, c]) => { const d = t - tl; const ang = b * 6.28; s.visible = d > 0; s.position.set(Math.cos(ang) * (0.5 + d * 3 * c), 0.3 + d * 0.8 * a, Math.sin(ang) * (0.5 + d * 3 * c)); s.scale.setScalar(1 + d * 2); s.material.opacity = clamp(0.8 - d * 0.4); });
    camGo(camera, t, [[40.16, [5, 6, 13]], [41.45, [4.5, 2.0, 10]], [43.84, [4, 2.2, 9]]], [[40.16, [0, 10, 0]], [41.45, [0, 1.2, 0]], [43.84, [0, 1.0, 0]]]); shake(camera, t, tl, tl + 0.4, 0.2); you.update(t, camera); } }; }
// ---------------------------------------------------------------- T13 43.84 - END  you survived... and so did the cow
function T13() { const W = stormScene({ fz: -500, fx: -200, fscale: 0.5 }); const { scene, camera, you } = W; W.farm.visible = false; const c = cow(); scene.add(c); shadowAll(c); const dust = puffs(scene, 24, 0x8a7a5a); const R = rng(9); const fl = new THREE.Group(); for (let i = 0; i < 6; i++) { const t2 = tree(1); t2.position.set((R() - 0.5) * 120, 0, -30 - R() * 80); fl.add(t2); } fl.add(fenceLine(14, -30, -12, 4.5, 0)); scene.add(fl);
  const stars = []; for (let i = 0; i < 5; i++) { const s = M(new THREE.OctahedronGeometry(0.14, 0), toon('#ffd23a')); scene.add(s); stars.push(s); }
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t, 0.3); you.group.position.set(0, 0, 0); you.kind = t < 45.4 ? 'cheer' : 'relax'; you.expr = t < 45.2 ? 'laugh' : t < 46.3 ? 'raised' : 'sideeye';
    const tl = 46.2; const cy = t < tl ? 30 * (1 - easeIn(clamp((t - 44.9) / (tl - 44.9)))) : Math.abs(Math.sin((t - tl) * 7)) * 0.5 * Math.exp(-(t - tl) * 3); c.position.set(3.2, cy, -0.8); c.rotation.set(t < tl ? t * 2 : 0, -2.4, t < tl ? t * 1.3 : 0); c.visible = t > 44.9;
    stars.forEach((s, i) => { const a = t * 4 + i * 1.256; s.visible = t > tl; s.position.set(3.2 + Math.cos(a) * 0.8, 2.6, -0.8 + Math.sin(a) * 0.8); s.rotation.y = t * 5; });
    dust.forEach(([s, a, b, cc]) => { const d = t - tl; const ang = b * 6.28; s.visible = d > 0; s.position.set(3.2 + Math.cos(ang) * (0.8 + d * 3 * cc), 0.3 + d * 0.8 * a, -0.8 + Math.sin(ang) * (0.8 + d * 3 * cc)); s.scale.setScalar(1.4 + d * 2); s.material.opacity = clamp(0.8 - d * 0.4); });
    camGo(camera, t, [[43.84, [1.6, 2.2, 9]], [47.8, [2.4, 3.0, 12]]], [[43.84, [1.2, 1.3, 0]], [47.8, [1.6, 1.6, -0.5]]]); shake(camera, t, tl, tl + 0.4, 0.15); you.update(t, camera); } }; }
