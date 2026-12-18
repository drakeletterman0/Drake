
// river surface point upstream; barrel floats at y≈0.3
function bob(t, k = 1) { return 0.25 * k * Math.sin(t * 3.1) + 0.12 * k * Math.sin(t * 5.3); }
// ---------------------------------------------------------------- N1 0 - 3.28  what if you went over niagara falls in a barrel?
function N1() { const W = niagaraScene(); const { scene, camera, you, barrel } = W; barrel.position.set(-110, 10.4, -40); you.group.position.set(-107.6, 9.6, -40);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.F.upd(t); you.kind = 'talk'; you.expr = 'raised';
    camGo(camera, t, [[0, [0, 60, 320]], [1.8, [-60, 40, 60]], [3.28, [-103, 11.8, -33]]], [[0, [0, -20, 0]], [1.8, [-96, 5, -30]], [3.28, [-108.5, 10.6, -40]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- N2 3.28 - 6.96  climb inside... the lid slams shut
function N2() { const W = niagaraScene({ fov: 46 }); const { scene, camera, you, barrel } = W; barrel.position.set(-110, 10.4, -40);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.F.upd(t); const k = clamp((t - 3.6) / 1.2); you.group.position.set(lerp(-107.6, -110, ease(k)), 9.6 + 1.6 * Math.sin(k * Math.PI) - (k >= 1 ? 1.2 * clamp((t - 4.8) / 0.3) : 0), -40); you.kind = k < 1 ? 'reach' : 'shrug'; you.expr = t < 4.6 ? 'grin' : 'nervous'; you.group.visible = t < 5.3;
    const lk = clamp((t - 5.6) / 0.25); barrel.userData.lid.position.set(0, 0.82 + 1.8 * (1 - lk), 0.6 * (1 - lk)); barrel.userData.lid.rotation.x = 1.2 * (1 - lk);
    camGo(camera, t, [[3.28, [-104.5, 11.9, -34]], [6.96, [-106.5, 12.6, -36]]], [[3.28, [-108.6, 10.6, -40]], [6.96, [-110, 10.6, -40]]]); shake(camera, t, 5.85, 6.2, 0.12); you.update(t, camera); } }; }
// ---------------------------------------------------------------- N3 6.96 - 10.56  the river drags you toward the edge
function N3() { const W = niagaraScene(); const { scene, camera, barrel } = W;
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.F.upd(t); const z = -60 + (t - 6.96) * 12; barrel.position.set(-20 + Math.sin(t) * 2, 0.35 + bob(t), z); barrel.rotation.set(1.45 + 0.15 * Math.sin(t * 2), t * 0.6, 0.2 * Math.sin(t * 1.7));
    camera.position.set(-17, 3.2, z - 7); camera.lookAt(-20, 0.2, z + 14); } }; }
// ---------------------------------------------------------------- N4 10.56 - 14.56  six million cubic feet of water every minute
function N4() { const W = niagaraScene({ fov: 55 }); const { scene, camera, barrel } = W; barrel.position.set(-14, 0.35, -16);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.F.upd(t); barrel.position.z = -16 + (t - 10.56) * 2.5; barrel.position.y = 0.35 + bob(t); barrel.rotation.set(1.5, t * 0.7, 0);
    camGo(camera, t, [[10.56, [80, 30, 170]], [14.56, [40, 8, 150]]], [[10.56, [0, -20, 10]], [14.56, [-10, -22, 0]]]); } }; }
// ---------------------------------------------------------------- N5 14.56 - 16.56  then... the edge
function N5() { const W = niagaraScene({ fov: 48 }); const { scene, camera, barrel } = W;
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.F.upd(t); const k = clamp((t - 14.56) / 2.0); barrel.position.set(-6, 0.3 - 1.8 * easeIn(clamp((t - 15.7) / 0.86)), -4 + 4.6 * ease(k)); barrel.rotation.set(1.5 + 0.9 * easeIn(clamp((t - 15.4) / 1.1)), 0.3, 0);
    camGo(camera, t, [[14.56, [-3, 5, -12]], [16.56, [-4, 7, -10]]], [[14.56, [-6, -6, 6]], [16.56, [-6, -14, 10]]]); } }; }
// ---------------------------------------------------------------- N6 16.56 - 19.28  you drop about one hundred seventy feet
function N6() { const W = niagaraScene({ fov: 55 }); const { scene, camera, barrel } = W;
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.F.upd(t); const k = clamp((t - 16.6) / 2.7); const y = -52 * easeIn(k) + 0.2; barrel.position.set(-6, y, 2 + 5 * k); barrel.rotation.set(1.5 + k * 4, 0.3, k * 2);
    camera.position.set(40, y * 0.6 - 4, 34); camera.lookAt(-6, y * 0.85 - 2, 2); } }; }
// barrel interior
function barrelInside() { const scene = new THREE.Scene(); const camera = newCam(70); scene.background = new THREE.Color(0x2a1a0e); scene.add(new THREE.HemisphereLight(0xffd8a0, 0x2a1a0e, 1.1)); const l = new THREE.PointLight(0xffc070, 1.5, 6); l.position.set(0, 0.8, 0.3); scene.add(l);
  const stave = canvasTex(512, 256, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#8a5a30' : '#7a4e28'; c.fillRect(i * 32, 0, 32, 256); c.fillStyle = 'rgba(40,22,8,0.7)'; c.fillRect(i * 32, 0, 3, 256); } c.fillStyle = 'rgba(255,220,160,0.9)'; for (let i = 0; i < 5; i++) c.fillRect(40 + i * 97, 120, 30, 3); });
  const tube = M(new THREE.CylinderGeometry(0.9, 0.9, 2.4, 32, 1, true), toon('#ffffff', { map: stave, side: THREE.BackSide })); tube.userData.noInk = true; scene.add(tube); [-1.1, 1.1].forEach(y => { const cap = M(new THREE.CircleGeometry(0.9, 32), toon('#6a4220', { side: THREE.DoubleSide }), 0, y, 0); cap.rotation.x = Math.PI / 2; scene.add(cap); });
  const you = makeChar(YOU, 1.4); you.group.position.set(0, -0.95, 0); scene.add(you.group); tintChar(you, 0.86); return { scene, camera, tube, you }; }
// ---------------------------------------------------------------- N7 19.28 - 22.88  in three seconds you're going sixty miles per hour
function N7() { const W = barrelInside(); const { scene, camera, you, tube } = W; camera.fov = 95; camera.updateProjectionMatrix(); you.group.scale.setScalar(0.8);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { const r = (t - 19.28) * 3.2; scene.rotation.z = r; you.kind = 'reach'; you.expr = 'scream'; you.spin = 0;
    camera.position.set(0.1, 0.5, 0.8); camera.lookAt(0, -0.4, 0); camera.rotation.z += -r; shake(camera, t, 19.3, 22.9, 0.03); you.update(t, camera); you.group.rotation.y = 0; } }; }
// ---------------------------------------------------------------- N8 22.88 - 26.64  SPLASH. the barrel slams into the water below
function N8() { const W = niagaraScene({ fov: 55 }); const { scene, camera, barrel } = W; const D = []; for (let i = 0; i < 60; i++) { const d = M(new THREE.SphereGeometry(0.3 + Math.random() * 0.5, 8, 6), toon('#eaf8ff')); d.userData.v = [(Math.random() - 0.5) * 18, 10 + Math.random() * 16, (Math.random() - 0.5) * 18]; scene.add(d); D.push(d); } const col = puffs(scene, 30, 0xffffff);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.F.upd(t); const ts = 23.0; const y = t < ts ? -46 - 6 * (t - 22.88) / 0.12 : -52 - 2 * Math.sin(clamp((t - ts) / 1.5) * Math.PI); barrel.position.set(-6, y, 8); barrel.rotation.set(2.4, 0.3, 0.6); barrel.visible = t < ts + 0.15 || t > ts + 2.4;
    const d = t - ts; D.forEach(m => { const v = m.userData.v; m.visible = d > 0 && d < 3; m.position.set(-6 + v[0] * d, -52 + v[1] * d - 9.8 * d * d, 8 + v[2] * d); }); col.forEach(([s, a, b, c]) => { s.visible = d > 0; s.position.set(-6 + (b - 0.5) * 8, -52 + a * 14 * Math.min(1, d * 2), 8 + (c - 0.5) * 8); s.scale.setScalar(4 + d * 6); s.material.opacity = clamp(0.9 - d * 0.35); });
    camGo(camera, t, [[22.88, [20, -44, 40]], [26.64, [26, -40, 48]]], [[22.88, [-6, -48, 8]], [26.64, [-6, -48, 8]]]); shake(camera, t, ts, ts + 0.8, 0.5); } }; }
// ---------------------------------------------------------------- N9 26.64 - 29.28  but the real danger is what comes next
function N9() { const W = underwater(); const { scene, camera, barrel } = W;
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); barrel.position.set(0, 2 - (t - 26.64) * 1.2, 0); barrel.rotation.set(1.3 + t * 0.3, t * 0.5, 0.4);
    camGo(camera, t, [[26.64, [4, 2, 8]], [29.28, [3, -1, 6]]], [[26.64, [0, 1, 0]], [29.28, [0, -1, 0]]]); } }; }
// ---------------------------------------------------------------- N10 29.28 - 33.12  the falling water pushes you down and holds you under
function N10() { const W = underwater(); const { scene, camera, barrel } = W; const arrows = []; for (let i = 0; i < 5; i++) { const a = new THREE.Group(); a.add(M(new THREE.CylinderGeometry(0.2, 0.2, 2.4, 8), toon('#ffd23a'))); const h = M(new THREE.ConeGeometry(0.5, 0.9, 12), toon('#ffd23a'), 0, -1.6, 0); h.rotation.x = Math.PI; a.add(h); ink(a); scene.add(a); arrows.push(a); }
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t, 1); barrel.position.set(0, -6 + 0.3 * Math.sin(t * 6), 0); barrel.rotation.set(1.3 + 0.2 * Math.sin(t * 3), t * 0.8, 0.4);
    arrows.forEach((a, i) => { const ph = (t * 0.8 + i / 5) % 1; a.position.set(-3 + i * 1.5, 4 - ph * 6, 1); a.visible = t > 29.6; a.scale.setScalar(0.8 + 0.2 * Math.sin(t * 6 + i)); });
    camGo(camera, t, [[29.28, [5, -4, 9]], [33.12, [3, -5, 7]]], [[29.28, [0, -3, 0]], [33.12, [0, -4.5, 0]]]); shake(camera, t, 29.4, 33.1, 0.05); } }; }
// ---------------------------------------------------------------- N11 33.12 - 36.6  some barrels got stuck behind the falls for hours
function N11() { const scene = new THREE.Scene(); const camera = newCam(55); scene.background = new THREE.Color(0x203038); scene.fog = new THREE.Fog(0x203038, 10, 60); scene.add(new THREE.HemisphereLight(0xbfe0ff, 0x202020, 1.0));
  const wall = M(new THREE.PlaneGeometry(80, 60), toon('#ffffff', { map: gorgeTex }), 0, 10, -6); wall.userData.noInk = true; scene.add(wall);
  const curtain = M(new THREE.PlaneGeometry(80, 60), new THREE.MeshToonMaterial({ map: streakTex, gradientMap: toonGrad, transparent: true, opacity: 0.85, side: THREE.DoubleSide, emissive: new THREE.Color(0.2, 0.3, 0.38) }), 0, 10, 8); curtain.userData.noInk = true; scene.add(curtain);
  const water = M(new THREE.PlaneGeometry(80, 30), new THREE.MeshToonMaterial({ map: foamTex, gradientMap: toonGrad, emissive: new THREE.Color(0.05, 0.1, 0.14) }), 0, 0, 0); water.rotation.x = -Math.PI / 2; water.userData.noInk = true; scene.add(water);
  const barrel = makeBarrel(); scene.add(barrel); const mist = puffs(scene, 30, 0xeaf6ff);
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { streakTex.offset.y = (t * 1.6) % 1; foamTex.offset.set((t * 0.1) % 1, 0); const a = t * 1.6; barrel.position.set(Math.cos(a) * 1.2, 0.35 + bob(t), 1.8 + Math.sin(a) * 0.8); barrel.rotation.set(1.5, -a, 0);
    mist.forEach(([s, aa, b, c]) => { const ph = (t * 0.2 + aa) % 1; s.position.set((b - 0.5) * 20, ph * 6, 6 + c * 2); s.scale.setScalar(3 + ph * 4); s.material.opacity = 0.4 * Math.sin(ph * Math.PI); });
    camGo(camera, t, [[33.12, [2, 5, -3.5]], [36.6, [-2, 4, -3]]], [[33.12, [0, 0, 2]], [36.6, [0, 0, 2]]]); } }; }
// ---------------------------------------------------------------- N12 36.6 - 39.52  finally the river spits you out downstream
function N12() { const W = niagaraScene({ fov: 52 }); const { scene, camera, barrel } = W;
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.F.upd(t); const k = clamp((t - 36.8) / 0.8); const y = t < 36.8 ? -56 : -52 + 0.3 + 3 * Math.sin(k * Math.PI) * (k < 1 ? 1 : 0) + bob(t, 0.6); barrel.position.set(10, y, 60 + (t - 36.6) * 4); barrel.rotation.set(1.5, t * 0.4, 0.2 * Math.sin(t));
    camera.position.set(barrel.position.x + 4, -49.6, barrel.position.z + 7); camera.lookAt(barrel.position.x, -51.6, barrel.position.z); } }; }
// ---------------------------------------------------------------- N13 39.52 - 42.08  you pop the lid open... you made it
function N13() { const W = niagaraScene({ fov: 48 }); const { scene, camera, barrel, you } = W; barrel.rotation.set(0, 0, 0);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.F.upd(t); barrel.position.set(10, -52.2 + bob(t, 0.4), 72); const lk = clamp((t - 39.9) / 0.4); const L = barrel.userData.lid; L.position.set(0.9 * lk, 0.82 + 1.6 * Math.sin(lk * Math.PI) - 0.9 * lk, 0); L.rotation.z = -1.4 * lk;
    you.group.position.set(10, -52.2 + 0.4 + 1.0 * ease(clamp((t - 40.1) / 0.5)), 72); you.group.visible = t > 40.05; you.kind = 'cheer'; you.expr = t < 41.0 ? 'wow' : 'laugh';
    camGo(camera, t, [[39.52, [13, -50.5, 78]], [42.08, [12.5, -50.6, 77]]], [[39.52, [10, -51.4, 72]], [42.08, [10, -50.8, 72]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- N14 42.08 - END  but it's illegal... so here comes a very big fine
const ticketTex = canvasTex(512, 720, (c) => { c.fillStyle = '#fff8e0'; c.fillRect(0, 0, 512, 720); c.strokeStyle = '#c0141c'; c.lineWidth = 14; c.strokeRect(14, 14, 484, 692); c.fillStyle = '#c0141c'; c.textAlign = 'center'; c.font = '700 70px Fredoka'; c.fillText('CITATION', 256, 120);
  c.fillStyle = '#333'; c.font = '500 34px Fredoka'; c.fillText('OFFENSE:', 256, 220); c.font = '700 40px Fredoka'; c.fillText('BARREL STUNT', 256, 275); c.fillText('OVER THE FALLS', 256, 325); c.fillStyle = '#c0141c'; c.font = '700 120px Fredoka'; c.fillText('$$$$', 256, 500);
  c.fillStyle = '#555'; for (let i = 0; i < 4; i++) c.fillRect(70, 560 + i * 30, 372, 8); });
function N14() { const W = niagaraScene({ fov: 48 }); const { scene, camera, barrel, you } = W; barrel.userData.lid.visible = false; const tk = M(new THREE.PlaneGeometry(1.6, 2.25), new THREE.MeshToonMaterial({ map: ticketTex, gradientMap: toonGrad, side: THREE.DoubleSide })); ink(tk); scene.add(tk);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.F.upd(t); const by = -52.2 + bob(t, 0.4); barrel.position.set(10, by, 72); you.group.position.set(10, by + 1.4, 72); you.kind = t < 43.6 ? 'cheer' : 'shrug'; you.expr = t < 43.3 ? 'laugh' : t < 44.6 ? 'wow' : 'sideeye';
    const k = clamp((t - 43.0) / 1.8); tk.position.set(10 + 0.8 * Math.sin(t * 2.5) * (1 - k) + 0.9 * k, by + 8 - 5.6 * ease(k), 72.3 + 0.2 * k); tk.rotation.set(-0.2 + 0.4 * Math.sin(t * 3) * (1 - k), 0.3 * Math.sin(t * 2), 0.5 * Math.sin(t * 2.2) * (1 - k) - 0.1 * k); tk.scale.setScalar(1 + 0.4 * k);
    camGo(camera, t, [[42.08, [13, -50.2, 78.5]], [46.7, [13.5, -49.8, 79.5]]], [[42.08, [10, -50.4, 72]], [46.7, [10.4, -49.8, 72]]]); you.update(t, camera); } }; }
