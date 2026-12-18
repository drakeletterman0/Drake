
// ================================================================ STYLE TEST: Venus set + costume lineup
function venusShot() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, RW / RH, 0.05, 400);
  scene.fog = new THREE.Fog(0xd88a3e, 16, 95);
  // hazy sky dome
  const skyT = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#b8662a'); gr.addColorStop(0.42, '#e39a48'); gr.addColorStop(0.5, '#f2b864'); gr.addColorStop(1, '#a35a2a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false })));
  // ground: cracked basalt plates
  const gT = pixelTex(512, 512, (x, y, p) => { const n = fbm(x / 60, y / 60, 3, 5), m = fbm(x / 14, y / 14, 9, 3);
    const cx = Math.abs(fbm(x / 45, y / 45, 21, 3) - 0.5), crack = clamp(1 - cx * 40);
    const v = 0.55 + 0.45 * n + 0.15 * (m - 0.5); p[0] = (128 * v) * (1 - 0.55 * crack); p[1] = (66 * v) * (1 - 0.6 * crack); p[2] = (38 * v) * (1 - 0.6 * crack); }, { repeat: [10, 10] });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160, 1, 1), new THREE.MeshStandardMaterial({ map: gT, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // rocks, near and far
  const rockM = new THREE.MeshStandardMaterial({ color: 0x5c2f1c, roughness: 0.9, flatShading: true });
  const R = rng(31);
  for (let i = 0; i < 140; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2 + R() * 0.9, 0), rockM);
    const a = R() * Math.PI * 2, d = 3.2 + Math.pow(R(), 1.6) * 40; r.position.set(Math.cos(a) * d, 0, Math.sin(a) * d - 6); r.scale.set(1, 0.35 + R() * 0.4, 1 + R() * 0.6); r.rotation.y = R() * 6; r.castShadow = r.receiveShadow = true; scene.add(r); }
  // distant volcanoes / mesas in the haze
  const farM = new THREE.MeshStandardMaterial({ color: 0x7a3e22, roughness: 1, flatShading: true });
  for (const [x, z, s, h] of [[-26, -60, 18, 14], [18, -70, 26, 20], [44, -48, 12, 8], [-52, -40, 14, 7]]) { const v = new THREE.Mesh(new THREE.ConeGeometry(s, h, 9, 1), farM); v.position.set(x, h / 2 - 0.5, z); scene.add(v); }
  // lander behind him
  const lander = new THREE.Group(); const lm = new THREE.MeshStandardMaterial({ color: 0xd6d9df, metalness: 0.2, roughness: 0.6, envMap: envTex, envMapIntensity: 0.25 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 1.3, 10), lm); body.position.y = 1.5; lander.add(body);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), lm); dome.position.y = 2.15; lander.add(dome);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.9), lm); leg.position.set(Math.cos(a) * 1.5, 0.75, Math.sin(a) * 1.5); leg.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); lander.add(leg);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.1, 14), lm); pad.position.set(Math.cos(a) * 1.95, 0.05, Math.sin(a) * 1.95); lander.add(pad); }
  const win = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.2, 0.6) })); win.position.set(0, 1.6, 1.32); lander.add(win);
  lander.traverse(m => { if (m.isMesh) m.castShadow = true; }); lander.position.set(3.2, 0, -8.5); lander.rotation.y = -0.6; scene.add(lander);
  // light: warm low sun, cool purple fill (shadows are never black)
  const sun = new THREE.DirectionalLight(0xffb36b, 3.0); sun.position.set(-7, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 40 }); sun.shadow.bias = -0.0005; sun.shadow.radius = 4; scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xffc68a, 0x5a4e9a, 1.15));
  const sunG = glowSprite(0xffd8a0, 26, 1.1); sunG.material.fog = false; sunG.position.set(-60, 26, -120); scene.add(sunG);
  // drifting haze particles
  const N = 300, pp = new Float32Array(N * 3), R2 = rng(5); for (let i = 0; i < N; i++) pp.set([(R2() - 0.5) * 14, R2() * 5, -R2() * 12 + 3], i * 3);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); const base = pp.slice();
  scene.add(new THREE.Points(pg, new THREE.PointsMaterial({ size: 6 * SCALE, sizeAttenuation: false, map: dotTex, color: new THREE.Color(1.0, 0.8, 0.55), transparent: true, opacity: 0.55, depthWrite: false })));
  // hero
  const hero = makeChar(COSTUMES.astronaut, 1.6); hero.kind = 'hips'; hero.expr = 'smug'; hero.talking = true; scene.add(hero.group);
  return { scene, camera, bloom: [0.25, 0.45, 1.6], update(t) {
    for (let i = 0; i < N; i++) { pp[i * 3] = base[i * 3] + 0.25 * t + 0.1 * S_(t + i); pp[i * 3 + 1] = base[i * 3 + 1] + 0.08 * S_(t * 0.7 + i); } pg.attributes.position.needsUpdate = true;
    const th = kf(t, [[0, -0.35], [4, 0.25]]), r = kf(t, [[0, 3.6], [4, 2.9]]);
    camera.position.set(S_(th) * r, kf(t, [[0, 0.75], [4, 0.95]]), Math.cos(th) * r); camera.lookAt(0, 1.05, 0); camera.rotateZ(0.02);
    hero.update(t, camera);
  } };
}
function lineupStudio() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xe8d6bc);
  const camera = new THREE.PerspectiveCamera(42, RW / RH, 0.05, 200);
  const planks = canvasTex(1024, 1024, (g, w, h) => { const R = rng(3); for (let i = 0; i < 16; i++) { const y = i * h / 16; g.fillStyle = `hsl(28,${38 + R() * 10}%,${46 + R() * 8}%)`; g.fillRect(0, y, w, h / 16);
    g.strokeStyle = 'rgba(60,30,10,0.5)'; g.lineWidth = 3; g.strokeRect(-2, y, w + 4, h / 16); for (let k = 0; k < 30; k++) { g.strokeStyle = `rgba(90,50,20,${R() * 0.25})`; g.lineWidth = 1 + R() * 2; g.beginPath(); g.moveTo(R() * w, y + R() * h / 16); g.lineTo(R() * w, y + R() * h / 16); g.stroke(); } } }, { repeat: [3, 3] });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.7 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wallT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#e9d9c2'; g.fillRect(0, 0, w, h); g.fillStyle = '#6b8a7a'; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = '#4f6b5d'; g.fillRect(0, h * 0.6, w, 14);
    for (let x = 0; x < w; x += 128) { g.strokeStyle = '#4f6b5d'; g.lineWidth = 6; g.strokeRect(x + 16, h * 0.68, 96, h * 0.25); } });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 15), new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9 })); wall.position.set(0, 7.5, -3); wall.receiveShadow = true; scene.add(wall);
  const frameM = new THREE.MeshStandardMaterial({ color: 0x5a3a1e, roughness: 0.6 });
  for (const x of [-2.2, 2.2]) { const f = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 0.06), frameM); f.position.set(x, 2.6, -2.95); scene.add(f);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshStandardMaterial({ color: x < 0 ? 0x7aa7c7 : 0xd39b5a })); art.position.set(x, 2.6, -2.91); scene.add(art); }
  const lamp = new THREE.PointLight(0xffd9a0, 12, 12, 1.6); lamp.position.set(0, 3.4, 1); scene.add(lamp);
  const key = new THREE.DirectionalLight(0xffe2b8, 2.4); key.position.set(-4, 6, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); key.shadow.radius = 4; scene.add(key);
  scene.add(new THREE.HemisphereLight(0xfff0dc, 0x6a6aa8, 1.0));
  const looks = [['explorer', 'grin', 'point'], ['scientist', 'sideeye', 'shrug'], ['pirate', 'confident', 'hips'], ['detective', 'nervous', 'idle']];
  const cs = looks.map(([n, e, k], i) => { const c = makeChar(COSTUMES[n], 1.6); c.expr = e; c.kind = k; c.group.position.set(-1.35 + i * 0.9, 0, (i % 2) * -0.35); scene.add(c.group); return c; });
  return { scene, camera, bloom: [0.2, 0.4, 1.4], update(t) { const k = t - 5; camera.position.set(kf(k, [[0, -0.3], [4, 0.3]]), 1.5, 9.2); camera.lookAt(0, 1.05, 0); for (const c of cs) c.update(t, camera); } };
}
const WRD = [['Venus?', 0.2], ['you', 1.0], ['landed', 1.3], ['what', 5.2], ['now?', 5.6]];
const words = WRD.map(([text, s], i) => ({ text, s, e: i + 1 < WRD.length ? WRD[i + 1][1] : 10 }));
const SHOTS = [[0, 5, venusShot], [5, 10, lineupStudio]].map(([s, e, make]) => ({ s, e, make, shot: null }));
function drawCaption(t) {
  const w = words.find(w => t >= w.s && t < w.e); if (!w) return;
  const age = t - w.s, sc = 1 + 0.16 * Math.max(0, 1 - age / 0.1), s = SCALE;
  ctx.save(); ctx.translate(RW / 2, RH * 0.6); ctx.scale(sc, sc);
  ctx.font = `700 ${100 * s}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14 * s; ctx.shadowOffsetY = 7 * s;
  ctx.lineWidth = 20 * s; ctx.strokeStyle = '#000'; ctx.strokeText(w.text, 0, 0);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = '#fff'; ctx.fillText(w.text, 0, 0); ctx.restore();
}
function getShot(t) { const sh = SHOTS.find(x => t >= x.s && t < x.e) || SHOTS[SHOTS.length - 1];
  if (!sh.shot) { sh.shot = sh.make(); sh.shot.update(sh.s + 0.001); renderer.compile(sh.shot.scene, sh.shot.camera); } return sh.shot; }
window.renderAt = (t, fi = 0) => { const S = getShot(t); S.update(t); renderPass.scene = S.scene; renderPass.camera = S.camera; [bloom.strength, bloom.radius, bloom.threshold] = S.bloom;
  composer.render(); ctx.globalAlpha = 1; ctx.drawImage(renderer.domElement, 0, 0);
  const vg = ctx.createRadialGradient(RW / 2, RH / 2, RH * 0.3, RW / 2, RH / 2, RH * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.35)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, RW, RH);
  drawCaption(t); return out.toDataURL('image/jpeg', 0.93); };
(async () => { await document.fonts.load('700 100px Fredoka'); window.ready = true; })().catch(e => { window.err = String(e && e.stack || e); });
