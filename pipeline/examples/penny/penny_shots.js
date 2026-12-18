
const DECK = new THREE.Vector3(0, 321.2, 10.6);
// ---------------------------------------------------------------- P1 0 - 3.44  what if you dropped a penny off the empire state building?
function P1() { const W = cityScene(); const { scene, camera, you } = W; const pn = makePenny(0.22); scene.add(pn);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); you.kind = 'talk'; you.expr = 'raised'; pn.position.set(DECK.x + 0.45, DECK.y + 1.35 + 0.05 * Math.sin(t * 4), DECK.z + 0.2); pn.rotation.set(Math.PI / 2, 0, t * 2);
    camGo(camera, t, [[0, [260, 60, 520]], [1.8, [60, 300, 120]], [3.44, [2.2, 322.8, 16]]], [[0, [0, 200, 0]], [1.8, [0, 320, 0]], [3.44, [0.2, 322.4, 10.6]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- P2 3.44 - 7.28  you lean over the edge... more than a thousand feet up
function P2() { const W = cityScene({ fov: 55 }); const { scene, camera, you } = W;
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); you.group.position.set(DECK.x, DECK.y, 11.6); you.kind = t < 4.8 ? 'idle' : 'point'; you.expr = t < 5.2 ? 'raised' : 'wow'; you.root.rotation.x = 0;
    if (t < 5.0) camGo(camera, t, [[3.44, [2.5, 322.6, 16.5]], [5.0, [1.2, 322.8, 15]]], [[3.44, [0, 322.4, 11.6]], [5.0, [0, 322.6, 11.6]]]); else camGo(camera, t, [[5.0, [0.4, 323.6, 13.2]], [7.28, [0.4, 323.8, 13.6]]], [[5.0, [0.4, 200, 40]], [7.28, [0.4, 0, 50]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- P3 7.28 - 10.64  everyone says a penny from up here could kill someone
function P3() { const W = cityScene({ fov: 44 }); const { scene, camera, you } = W; const pn = makePenny(0.22); scene.add(pn); const glint = glowSprite(0xffe0a0, 1.2, 0.0); scene.add(glint);
  return { scene, camera, bloom: [0.35, 0.45, 0.9], update(t) { W.upd(t); you.group.position.set(DECK.x, DECK.y, 11.4); you.kind = 'point'; you.expr = t < 8.6 ? 'nervous' : 'raised'; pn.position.set(1.0, DECK.y + 0.95, 12.0); pn.rotation.set(Math.PI / 2 - 0.4, 0, Math.sin(t * 2) * 0.4); glint.position.copy(pn.position); glint.material.opacity = 0.8 * Math.max(0, Math.sin(t * 3));
    camGo(camera, t, [[7.28, [2.4, 322.8, 15]], [10.64, [1.4, 322.6, 13.6]]], [[7.28, [0.3, 322.4, 11.4]], [10.64, [0.4, 322.4, 11.6]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- P4 10.64 - 14.4  you let go. the penny starts to flip and tumble
function P4() { const W = cityScene({ fov: 50 }); const { scene, camera, you } = W; const pn = makePenny(0.32); scene.add(pn);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); you.group.position.set(DECK.x, DECK.y, 11.4); you.kind = t < 11.1 ? 'point' : 'reach'; you.expr = 'wow'; const d = Math.max(0, t - 11.1); const y = DECK.y + 1.25 - 4.9 * d * d; const pz = 12.4 + 13.6 * clamp((DECK.y + 1.25 - y) / 20); pn.position.set(0.5, y, pz); pn.rotation.set(t * 9, t * 4, t * 6);
    camera.position.set(4.2, Math.max(y + 2.4, 5), pz + 4.8); camera.lookAt(0.5, y - 0.6, pz); you.update(t, camera); } }; }
// falling penny shot helper (alongside the building facade)
function fallShot(W, t, t0, y0, v0, vmax) { const d = t - t0; const k = 1 / 1.2; const v = Math.min(vmax, v0 + 9.8 * d); return { v }; }
// ---------------------------------------------------------------- P5 14.4 - 17.88  it speeds up... faster... faster...
function P5() { const W = cityScene({ fov: 55 }); const { scene, camera } = W; const pn = makePenny(0.32); scene.add(pn); const streaks = []; for (let i = 0; i < 24; i++) { const s = M(BOX(0.04, 2 + Math.random() * 3, 0.04), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); s.userData = { x: (Math.random() - 0.5) * 6, z: 10 + Math.random() * 6, ph: Math.random() }; scene.add(s); streaks.push(s); }
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); const d = t - 14.4; const y = 290 - 6 * d - 3 * d * d; pn.position.set(0.5, y, 26); pn.rotation.set(t * 12, t * 5, t * 8);
    streaks.forEach(s => { const u = s.userData; const ph = (t * (1 + d) + u.ph) % 1; s.position.set(u.x, y + 6 - ph * 14, u.z + 13); s.material.opacity = 0.2 + 0.1 * d; });
    camera.position.set(2.5, y + 1.5, 30); camera.lookAt(0.5, y - 0.5, 26); } }; }
// ---------------------------------------------------------------- P6 17.88 - 20.12  then... it stops speeding up
function P6() { const W = cityScene({ fov: 50 }); const { scene, camera } = W; const pn = makePenny(0.32); scene.add(pn);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); const y = 200 - (t - 17.88) * 11; pn.position.set(0.5 + 0.4 * Math.sin(t * 3), y, 26 + 0.3 * Math.cos(t * 2)); pn.rotation.set(t * 5, t * 2, Math.sin(t * 4));
    camera.position.set(3.5, y + 0.4, 31); camera.lookAt(0.5, y, 26); } }; }
// ---------------------------------------------------------------- P7 20.12 - 23.84  the air pushes back just as hard as gravity pulls
function arrow3(col, len) { const a = new THREE.Group(); a.add(M(new THREE.CylinderGeometry(0.06, 0.06, len, 10), toon(col), 0, len / 2, 0)); a.add(M(new THREE.ConeGeometry(0.16, 0.34, 12), toon(col), 0, len + 0.15, 0)); ink(a); return a; }
function P7() { const W = cityScene({ fov: 40 }); const { scene, camera } = W; const pn = makePenny(0.32); scene.add(pn); const up = arrow3('#3a9bf0', 1.0), dn = arrow3('#e0142c', 1.0); dn.rotation.z = Math.PI; scene.add(up, dn); const air = []; for (let i = 0; i < 30; i++) { const s = M(new THREE.SphereGeometry(0.035, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })); s.userData = { x: (Math.random() - 0.5) * 1.4, ph: Math.random() }; scene.add(s); air.push(s); }
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); const y = 150 - (t - 20.12) * 11; pn.position.set(0.5, y, 26); pn.rotation.set(0.2 * Math.sin(t * 3), t * 1.5, 0.2); const k = clamp((t - 20.6) / 1.2);
    dn.position.set(0.5, y - 0.15, 26); dn.scale.set(1, 1, 1); up.position.set(0.5, y + 0.15, 26); up.scale.set(1, 0.2 + 0.8 * k, 1); air.forEach(s => { const ph = (t * 1.5 + s.userData.ph) % 1; s.position.set(0.5 + s.userData.x, y - 1.4 + ph * 2.6, 26.2); });
    camera.position.set(0.8, y + 0.1, 30); camera.lookAt(0.5, y, 26); } }; }
// ---------------------------------------------------------------- P8 23.84 - 26.1  that's called terminal velocity
function P8() { const W = cityScene({ fov: 52 }); const { scene, camera } = W; const pn = makePenny(0.32); scene.add(pn);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); const y = 110 - (t - 23.84) * 11; pn.position.set(0.5, y, 26); pn.rotation.set(t * 4, t * 2, 0.3); camera.position.set(-4, y - 2, 33); camera.lookAt(0.5, y + 1, 26); } }; }
// ---------------------------------------------------------------- P9 26.1 - 29.44  a penny maxes out at about twenty-five miles per hour
function P9() { const W = cityScene({ fov: 50 }); const { scene, camera } = W; const pn = makePenny(0.32); scene.add(pn);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); const y = 85 - (t - 26.1) * 11; pn.position.set(0.5 + 0.6 * Math.sin(t * 2), y, 26); pn.rotation.set(t * 6, t * 3, Math.sin(t * 5)); camera.position.set(3, y + 1.2, 31); camera.lookAt(0.5, y, 26); } }; }
// ---------------------------------------------------------------- P10 29.44 - 32.32  the wind near the building can even blow it back up
function P10() { const W = cityScene({ fov: 52 }); const { scene, camera } = W; const pn = makePenny(0.32); scene.add(pn); const swirl = []; for (let i = 0; i < 6; i++) { const pts = []; for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI * 2.4; pts.push(new THREE.Vector3(Math.cos(a) * (0.6 + k * 0.03), k * 0.08, Math.sin(a) * (0.6 + k * 0.03))); } const l = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.03, 5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); l.userData.ph = i / 6; scene.add(l); swirl.push(l); }
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); const d = t - 29.44; const y = 50 + 6 * Math.sin(Math.min(d, 2.4) * 0.9) + d * 2; pn.position.set(0.5 + Math.cos(t * 3) * 0.8, y, 26 + Math.sin(t * 3) * 0.8); pn.rotation.set(t * 7, t * 3, 0);
    swirl.forEach(l => { const ph = (t * 0.5 + l.userData.ph) % 1; l.position.set(0.5, y - 2 + ph * 2, 26); l.rotation.y = t * 2; l.material.opacity = 0.6 * Math.sin(ph * Math.PI); }); camera.position.set(3, y + 0.5, 32); camera.lookAt(0.5, y + 0.6, 26); } }; }
// elevator interior
function elevator() { const scene = new THREE.Scene(); const camera = newCam(55); scene.background = new THREE.Color(0x1a1612); scene.add(new THREE.HemisphereLight(0xfff2d0, 0x2a2010, 1.2));
  const brass = canvasTex(256, 256, (c) => { const g = c.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, '#8a6a30'); g.addColorStop(0.5, '#d8b060'); g.addColorStop(1, '#8a6a30'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#5a4018'; c.lineWidth = 6; for (let i = 0; i < 4; i++) { c.strokeRect(20 + i * 6, 20 + i * 6, 216 - i * 12, 216 - i * 12); } });
  const box = M(new THREE.BoxGeometry(3, 3.2, 3), toon('#ffffff', { map: brass, side: THREE.BackSide })); box.position.y = 1.6; box.userData.noInk = true; scene.add(box);
  const disp = { c: document.createElement('canvas') }; disp.c.width = 256; disp.c.height = 128; const dt = new THREE.CanvasTexture(disp.c); const pnl = M(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: dt }), 0, 2.75, -1.48); scene.add(pnl);
  const you = makeChar(YOU, 1.7); you.group.position.set(0.2, 0, 0); scene.add(you.group); tintChar(you, 0.9); return { scene, camera, you, setFloor(n) { const g = disp.c.getContext('2d'); g.fillStyle = '#100a04'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ffb020'; g.font = '700 96px Fredoka'; g.textAlign = 'center'; g.fillText(String(n), 128, 100); dt.needsUpdate = true; } }; }
// ---------------------------------------------------------------- P11 32.32 - 36.32  ride the elevator all the way down... and wait
function P11() { const E = elevator(); const W2 = cityScene({ fov: 50 }); let mode = 0;
  return { get scene() { return mode ? W2.scene : E.scene; }, get camera() { return mode ? W2.camera : E.camera; }, bloom: [0.3, 0.45, 0.92], update(t) { mode = t > 34.4 ? 1 : 0;
    if (!mode) { E.setFloor(Math.max(1, Math.round(86 - 85 * clamp((t - 32.4) / 1.9)))); E.you.kind = 'idle'; E.you.expr = 'sideeye'; E.camera.position.set(0.8, 1.6, 1.3); E.camera.lookAt(0, 1.5, -1); E.camera.position.x += 0.02 * Math.sin(t * 30); E.you.update(t, E.camera); }
    else { W2.upd(t); W2.you.group.position.set(0.5, 0, 34); W2.you.kind = 'idle'; W2.you.expr = 'raised'; W2.you.group.rotation.y = 0; camGo(W2.camera, t, [[34.4, [3, 1.8, 39]], [36.32, [2.4, 1.6, 38]]], [[34.4, [0.5, 1.4, 34]], [36.32, [0.5, 2.4, 34]]]); W2.you.update(t, W2.camera); } } }; }
// ---------------------------------------------------------------- P12 36.32 - 39.08  it finally lands... right on your head
function P12() { const W = cityScene({ fov: 46 }); const { scene, camera, you } = W; const pn = makePenny(0.22); scene.add(pn); const stars = []; for (let i = 0; i < 5; i++) { const s = M(new THREE.OctahedronGeometry(0.08, 0), toon('#ffd23a')); scene.add(s); stars.push(s); }
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); you.group.position.set(0.5, 0, 34); you.kind = t < 37.9 ? 'lookup2' : 'shrug'; you.expr = t < 37.9 ? 'raised' : 'wow'; const th = 37.85; const head = 1.95;
    if (t < th) { pn.position.set(0.5 + 0.3 * Math.sin(t * 3), head + (th - t) * 11, 34); pn.rotation.set(t * 6, t * 3, 0); } else { const d = t - th; pn.position.set(0.5 + d * 1.2, Math.max(0.03, head + 2.2 * d - 9.8 * d * d), 34 + d * 0.5); pn.rotation.set(t * 10, 0, 0); }
    stars.forEach((s, i) => { const a = t * 5 + i * 1.256; s.visible = t > th; s.position.set(0.5 + Math.cos(a) * 0.45, 2.15, 34 + Math.sin(a) * 0.45); });
    camGo(camera, t, [[36.32, [2, 1.6, 38.5]], [39.08, [1.4, 1.8, 37.4]]], [[36.32, [0.5, 2.6, 34]], [39.08, [0.5, 1.6, 34]]]); shake(camera, t, th, th + 0.25, 0.05); you.update(t, camera); } }; }
// ---------------------------------------------------------------- P13 39.08 - END  and it barely even stings
function P13() { const W = cityScene({ fov: 46 }); const { scene, camera, you } = W; const pn = makePenny(0.22); pn.position.set(1.8, 0.03, 34.6); pn.rotation.set(0, 0, 0); scene.add(pn);
  return { scene, camera, bloom: [0.3, 0.45, 0.92], update(t) { W.upd(t); you.group.position.set(0.5, 0, 34); you.kind = t < 40.0 ? 'shrug' : 'point'; you.expr = t < 40.0 ? 'sideeye' : 'smug';
    camGo(camera, t, [[39.08, [1.6, 1.7, 37.6]], [41.4, [3, 3, 41]]], [[39.08, [0.6, 1.4, 34]], [41.4, [0.8, 1.6, 33]]]); you.update(t, camera); } }; }
