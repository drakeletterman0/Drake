
// ================================================================ v4: the rest of the story
function makePoop() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.38, metalness: 0.05, envMap: envTex, envMapIntensity: 0.6 });
  const add = (geo, y, rx = Math.PI / 2) => { const me = new THREE.Mesh(geo, m); me.position.y = y; me.rotation.x = rx; me.castShadow = true; g.add(me); return me; };
  add(new THREE.SphereGeometry(0.12, 20, 12), 0.02, 0).scale.set(1, 0.6, 1);
  add(new THREE.TorusGeometry(0.11, 0.065, 16, 32), 0);
  add(new THREE.TorusGeometry(0.078, 0.055, 16, 32), 0.085);
  add(new THREE.TorusGeometry(0.045, 0.045, 16, 32), 0.16);
  const tip = add(new THREE.ConeGeometry(0.045, 0.11, 16), 0.235, 0); tip.rotation.z = 0.5; tip.position.x = 0.02;
  const sTex = canvasTex(64, 128, (c) => { c.strokeStyle = '#9be35a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); for (let y = 120; y > 8; y -= 4) { const x = 32 + 12 * Math.sin(y / 14); y === 120 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); });
  const stinks = []; for (let i = 0; i < 3; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sTex, transparent: true, depthWrite: false, color: new THREE.Color(1.15, 1.15, 1.15) })); sp.scale.set(0.11, 0.22, 1); g.add(sp); stinks.push(sp); }
  g.userData.anim = (t) => { stinks.forEach((sp, i) => { const k = ((t * 0.8 + i / 3) % 1); sp.position.set(-0.12 + 0.12 * i + 0.03 * S_(t * 5 + i), 0.3 + k * 0.28, 0); sp.material.opacity = S_(k * Math.PI) * 0.95; }); };
  return g;
}
const headAt = (c) => new THREE.Vector3(c.group.position.x, c.group.position.y + c.h * 0.86, c.group.position.z);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const kv = (t, kx, ky, kz) => V(kf(t, kx), kf(t, ky), kf(t, kz));

// ---------------------------------------------------------------- capsule mystery shots (share the shot-2 set)
let _s2 = null; const getS2 = () => _s2 || (_s2 = shot2());
let _cap = null;
function capsuleKit() {
  if (_cap) return _cap;
  const s2 = getS2(), P = s2.parts, scene = s2.scene, camera = s2.camera;
  P.crew.forEach(c => c.floating = true);
  const poop = makePoop(); scene.add(poop);
  const poop2 = makePoop(); poop2.scale.setScalar(0.85); scene.add(poop2);
  // waste bag
  const bagT = canvasTex(160, 200, g => { g.fillStyle = '#eef2f4'; g.fillRect(0, 0, 160, 200); g.fillStyle = '#2b2d33'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('WASTE', 80, 60); g.fillText('BAG', 80, 86);
    g.strokeStyle = '#c0392b'; g.lineWidth = 6; g.strokeRect(22, 112, 116, 44); g.fillStyle = '#c0392b'; g.font = 'bold 30px sans-serif'; g.fillText('EMPTY', 80, 146); });
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.06), new THREE.MeshStandardMaterial({ map: bagT, color: 0xbfc3c8, roughness: 0.7, transparent: true, opacity: 0.92 })); bag.position.set(1.3, 1.65, -1.45); bag.castShadow = true; scene.add(bag);
  // no-toilet sign
  const sgT = canvasTex(400, 300, g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 400, 300); g.strokeStyle = '#c0392b'; g.lineWidth = 14; g.strokeRect(10, 10, 380, 280);
    g.fillStyle = '#2b2d33'; g.beginPath(); g.roundRect(160, 60, 80, 40, 8); g.fill(); g.beginPath(); g.ellipse(200, 125, 52, 30, 0, 0, 7); g.fill(); g.fillRect(180, 140, 40, 40);
    g.strokeStyle = '#c0392b'; g.lineWidth = 12; g.beginPath(); g.arc(200, 118, 78, 0, 7); g.stroke(); g.beginPath(); g.moveTo(145, 63); g.lineTo(255, 173); g.stroke();
    g.fillStyle = '#c0392b'; g.font = '700 34px Fredoka'; g.textAlign = 'center'; g.fillText('NO TOILET ON BOARD', 200, 255); });
  const sa = Math.PI * 0.75, sign = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.6), new THREE.MeshBasicMaterial({ map: sgT, color: new THREE.Color(1.05, 1.05, 1.05) }));
  sign.position.set(S_(sa) * (P.RAD - 0.05), 2.05, Math.cos(sa) * (P.RAD - 0.05)); sign.lookAt(0, 2.05, 0); scene.add(sign);
  // monitor content for the mystery
  const scr = canvasTex(512, 300, () => {}); const sg = scr.userData.g;
  const drawMon = (t, mode) => { sg.fillStyle = mode === 'alert' ? '#1a0505' : '#04140f'; sg.fillRect(0, 0, 512, 300); sg.textAlign = 'center';
    if (mode === 'go') { sg.fillStyle = '#4dffa6'; sg.font = '700 64px Fredoka'; sg.fillText('ALL SYSTEMS', 256, 120); sg.fillText('GO  ✓', 256, 200); sg.font = 'bold 22px monospace'; sg.fillText('CABIN  ★  PERFECT', 256, 270); }
    else if (mode === 'who') { sg.fillStyle = '#ff4a4a'; sg.font = '700 150px Fredoka'; if (Math.floor(t * 3) % 2) sg.fillText('WHO?', 256, 200); }
    else { sg.fillStyle = (Math.floor(t * 4) % 2) ? '#ff4a4a' : '#ffb43a'; sg.font = '700 52px Fredoka'; sg.fillText('⚠ ANOMALY', 256, 130); sg.font = 'bold 26px monospace'; sg.fillText('UNIDENTIFIED FLOATING OBJECT', 256, 200); }
    scr.needsUpdate = true; P.monS.material.map = scr; };
  // interrogation spotlight
  const spot = new THREE.SpotLight(0xfff0c0, 0, 12, 0.38, 0.35, 1); spot.position.set(0, 3.7, -0.3); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); scene.add(spot, spot.target);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.25, 3.6, 40, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.45, 0.3), transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  scene.add(cone);
  const amb = scene.children.find(o => o.isAmbientLight);
  const lights = (dim, spotOn, t) => { P.key.intensity = 45 * (1 - 0.8 * dim); P.rim.intensity = 7 * (1 - 0.6 * dim); P.warm.intensity = 4 * (1 - 0.7 * dim); amb.intensity = 0.55 * (1 - 0.75 * dim); P.wallMat.emissiveIntensity = 2.2 * (1 - 0.5 * dim);
    spot.intensity = 60 * spotOn; cone.material.opacity = 0.16 * spotOn;
    const sw = 0.7 * S_(t * 1.6); spot.target.position.set(sw, 0.3, -0.6); cone.position.set(sw * 0.5, 1.85, -0.45); cone.rotation.set(0, 0, sw * 0.28); };
  const props = P.props.map((p, i) => { const a = 0.6 + i * 0.83; return { ...p, home: V(S_(a) * 2.05, 0.9 + (i % 3) * 0.75, Math.cos(a) * 2.05 - 0.3) }; });
  const propsIdle = (t) => props.forEach((p, i) => { p.mesh.position.copy(p.home).add(V(0.15 * S_(t * 0.4 + i), 0.12 * S_(t * 0.5 + i * 2), 0.1 * S_(t * 0.3 + i))); p.mesh.rotation.set(p.w.x * t * 0.5, p.w.y * t * 0.5, p.w.z * t * 0.5); });
  const crewAt = (spec, t, cam) => { P.crew.forEach((c, i) => { const [x, y, z, kind, expr] = spec[i]; c.group.position.set(x + 0.04 * S_(t * 0.9 + i * 2), y + 0.07 * S_(t * 1.5 + i * 1.7), z); c.kind = kind; c.expr = expr; c.spin = 0; c.update(t, cam); }); };
  const orbitCam = (c, th, R, h, look, fov) => { camera.position.set(c.x + S_(th) * R, c.y + h, c.z + Math.cos(th) * R); camera.lookAt(look || c); setFov(camera, fov); };
  _cap = { s2, P, scene, camera, poop, poop2, bag, sign, drawMon, lights, propsIdle, crewAt, orbitCam };
  return _cap;
}
function capShot(fn, bloomV = [0.55, 0.45, 1.1]) { return () => { const K = capsuleKit(); return { scene: K.scene, camera: K.camera, bloom: bloomV, update: t => fn(K, t) }; }; }
const C0 = V(0, 1.35, -0.6);
const hide = (o) => { o.visible = false; }, showAt = (o, p) => { o.visible = true; o.position.copy(p); };

// A — everything was going perfectly
const shotA = capShot((K, t) => {
  K.lights(0, 0, t); K.drawMon(t, 'go'); K.propsIdle(t); hide(K.poop); hide(K.poop2);
  K.crewAt([[-0.85, 0.1, -0.75, 'eat', 'smile'], [0.02, 0.35, -0.4, 'relax', 'smile'], [0.88, 0.0, -0.8, 'floatclip', t > 12.9 ? 'smile' : 'focus']], t, K.camera);
  K.orbitCam(C0, kf(t, [[11.7, -0.65], [14.0, 0.4]]), kf(t, [[11.7, 1.2], [12.6, 2.3], [14.0, 2.1]]), kf(t, [[11.7, 0.6], [14, 0.25]]), C0, kf(t, [[11.7, 64], [14, 70]]));
  K.camera.rotateZ(0.04 * S_(t * 1.2));
  K.P.crew.forEach(c => c.update(t, K.camera));
});
// B — looked up… and froze
const FRZ = 15.88;
const shotB = capShot((K, t) => {
  const ta = Math.min(t, FRZ);
  K.lights(0, 0, ta); K.drawMon(ta, 'go'); K.propsIdle(ta); hide(K.poop); hide(K.poop2);
  const cdrK = t < 14.88 ? 'eat' : t < FRZ ? 'float' : 'frozen', cdrE = t < 14.88 ? 'smile' : t < FRZ ? 'lookup' : 'wow';
  K.crewAt([[-0.25, 0.05, -0.45, cdrK, cdrE], [0.8, 0.3, -1.0, 'relax', 'smile'], [-1.1, 0.0, -1.05, 'floatclip', 'focus']], ta, K.camera);
  const head = V(-0.25, 1.48, -0.45);
  const punch = 1 - 0.14 * ease((t - FRZ) / 0.12);
  K.orbitCam(head, kf(ta, [[14, 0.55], [FRZ, -0.05]]), kf(ta, [[14, 1.8], [FRZ, 1.0]]) * punch, kf(ta, [[14, 0.3], [FRZ, 0.05]]), head, kf(ta, [[14, 66], [FRZ, 58]]));
  K.P.crew.forEach(c => c.update(ta, K.camera));
});
// C — floating right in front of his face… was a poop
const shotC = capShot((K, t) => {
  K.lights(0, 0, t); K.drawMon(t, 'alert'); K.propsIdle(t); hide(K.poop2);
  const pp = V(0.18 + 0.03 * S_(t * 1.3), 1.52 + 0.04 * S_(t * 1.7), -0.2); showAt(K.poop, pp); K.poop.rotation.set(0.3 * S_(t * 0.7), t * 0.6, 0.25 * S_(t * 0.9)); K.poop.userData.anim(t);
  K.crewAt([[-0.25, 0.05, -0.45, t < 19.38 ? 'frozen' : 'reach', t < 19.38 ? 'wow' : 'disgust'], [0.85, 0.3, -1.1, 'relax', 'smile'], [-1.15, 0.0, -1.1, 'floatclip', 'focus']], t, K.camera);
  const head = V(-0.25, 1.48, -0.45), mid = head.clone().lerp(pp, 0.5);
  const w = ease((t - 19.15) / 0.45);
  K.orbitCam(mid.clone().lerp(pp, w), kf(t, [[17.15, -1.0], [19.2, -0.25], [20.45, 0.25]]), kf(t, [[17.15, 1.5], [19.2, 1.15], [19.65, 0.62], [20.45, 0.55]]), kf(t, [[17.15, 0.1], [20.45, 0.12]]), mid.clone().lerp(pp, w), kf(t, [[17.15, 62], [19.2, 58], [19.7, 46], [20.45, 44]]));
  K.camera.rotateZ(0.05 * S_(t * 1.4));
  K.P.crew.forEach(c => c.update(t, K.camera));
});
// D — not in a bag, not in a toilet… just drifting
const shotD = capShot((K, t) => {
  K.lights(0, 0, t); K.drawMon(t, 'alert'); K.propsIdle(t); hide(K.poop2);
  const T = [20.45, 21.4, 22.4, 23.4, 24.45];
  const pp = kv(t, T.map((x, i) => [x, [0.25, 1.0, 1.55, 0.3, -1.1][i]]), T.map((x, i) => [x, [1.5, 1.72, 1.95, 2.2, 2.3][i]]), T.map((x, i) => [x, [-0.25, -1.15, -1.6, -1.85, -1.75][i]]));
  showAt(K.poop, pp); K.poop.rotation.set(0.4 * S_(t * 0.6), t * 0.5, 0.3 * S_(t * 0.8)); K.poop.userData.anim(t);
  K.bag.position.set(1.3 + 0.04 * S_(t), 1.65 + 0.05 * S_(t * 1.3), -1.45); K.bag.rotation.set(0.1 * S_(t), -0.6 + 0.2 * S_(t * 0.7), 0.15 * S_(t * 0.9));
  K.crewAt([[-0.9, 0.1, 1.5, 'float', 'disgust'], [0.0, 0.3, 1.7, 'float', 'disgust'], [0.9, 0.0, 1.5, 'float', 'disgust']], t, K.camera);
  const anchor = V(0.1, 1.55, 0.55);
  const dir = anchor.clone().sub(pp).normalize();
  const side = V(-dir.z, 0, dir.x).multiplyScalar(0.35 * S_(t * 0.9));
  K.camera.position.copy(pp).addScaledVector(dir, kf(t, [[20.45, 0.85], [21.3, 1.1], [22.4, 1.05], [23.4, 1.35], [24.45, 1.55]])).add(side).add(V(0, 0.12, 0));
  K.camera.lookAt(pp.clone().addScaledVector(dir, -0.25)); setFov(K.camera, kf(t, [[20.45, 58], [22.4, 62], [24.45, 66]]));
  K.camera.rotateZ(0.06 * S_(t * 1.1));
  K.P.crew.forEach(c => c.update(t, K.camera));
});
// E — "Quick, hand me a napkin," he said
const shotE = capShot((K, t) => {
  K.lights(0, 0, t); K.drawMon(t, 'alert'); K.propsIdle(t); hide(K.poop2);
  const pp = V(-0.1 + 0.05 * S_(t * 1.2), 1.62 + 0.05 * S_(t * 1.6), -0.3); showAt(K.poop, pp); K.poop.rotation.set(0.3 * S_(t), t * 0.7, 0.2); K.poop.userData.anim(t);
  K.crewAt([[-0.75, 0.1, -0.6, 'reach', t < 25.0 ? 'scream' : 'disgust'], [0.45, 0.3, -0.5, 'napkin', 'disgust'], [1.15, 0.0, -1.05, 'float', 'disgust']], t, K.camera);
  const c = V(-0.1, 1.45, -0.45);
  K.orbitCam(c, kf(t, [[24.45, 0.75], [25.6, 0.0], [26.8, -0.6]]), kf(t, [[24.45, 1.0], [25.3, 1.9], [26.8, 1.65]]), kf(t, [[24.45, 0.15], [26.8, 0.3]]), c, kf(t, [[24.45, 60], [25.5, 68], [26.8, 66]]));
  K.camera.rotateZ(0.07 * S_(t * 2.2));
  K.P.crew.forEach(c2 => c2.update(t, K.camera));
});
// F — then the questions started. "Who did this?"
const shotF = capShot((K, t) => {
  const dim = ease((t - 26.8) / 0.35); K.lights(dim, dim, t); K.drawMon(t, 'who'); K.propsIdle(t); hide(K.poop2);
  const pp = V(0.05, 2.2 + 0.05 * S_(t * 1.4), -0.45); showAt(K.poop, pp); K.poop.rotation.set(0.2, t * 0.4, 0.1); K.poop.userData.anim(t);
  K.crewAt([[-0.85, 0.15, -0.5, t < 27.4 ? 'hips' : 'accuse', t < 27.4 ? 'focus' : 'angry'], [0.05, 0.2, -0.65, 'float', 'nervous'], [0.9, 0.05, -0.75, 'float', 'sideeye']], t, K.camera);
  const cdr = V(-0.85, 1.52, -0.5), w = ease((t - 28.55) / 0.3);
  const c = C0.clone().lerp(cdr, w);
  K.orbitCam(c, kf(t, [[26.8, -0.95], [28.55, -0.2], [30, 0.12]]), kf(t, [[26.8, 2.6], [28.55, 1.9], [28.9, 1.3], [30, 1.2]]), kf(t, [[26.8, -0.45], [28.55, 0.05], [30, 0.12]]), c, kf(t, [[26.8, 70], [28.55, 64], [28.95, 54], [30, 54]]));
  K.camera.rotateZ(kf(t, [[26.8, 0.1], [28.5, -0.04], [30, 0.03]]));
  K.P.crew.forEach(c2 => c2.update(t, K.camera));
}, [0.55, 0.45, 1.05]);
// G — nobody answered. "Wasn't me." "Definitely wasn't me."
const shotG = capShot((K, t) => {
  K.lights(1, 1, t); K.drawMon(t, 'who'); K.propsIdle(t); hide(K.poop2);
  const pp = V(0.05, 2.2 + 0.05 * S_(t * 1.4), -0.45); showAt(K.poop, pp); K.poop.rotation.set(0.2, t * 0.4, 0.1); K.poop.userData.anim(t);
  const lmp = t < 31.1 ? ['float', 'sideeye'] : ['shrug', 'innocent'], cmp = t < 32.05 ? ['float', 'sideeye'] : ['shrug', 'nervous'];
  K.crewAt([[-0.85, 0.15, -0.5, 'hips', t < 31.1 ? 'sideeye' : 'angry'], [0.05, 0.2, -0.65, ...lmp], [0.9, 0.05, -0.75, ...cmp]], t, K.camera);
  const P2 = k => kf(t, k);
  K.camera.position.set(P2([[30, -1.0], [30.9, -0.1], [31.3, 0.2], [32.0, 0.35], [32.3, 1.0], [33.65, 1.3]]), P2([[30, 1.6], [31.3, 1.55], [33.65, 1.5]]), P2([[30, 1.15], [30.9, 1.05], [31.3, 0.45], [32.0, 0.5], [32.3, 0.38], [33.65, 0.3]]));
  K.camera.lookAt(P2([[30, -0.6], [30.9, 0.3], [31.3, 0.05], [32.0, 0.1], [32.3, 0.9], [33.65, 0.92]]), P2([[30, 1.45], [31.3, 1.55], [32.3, 1.42], [33.65, 1.4]]), -0.65);
  setFov(K.camera, P2([[30, 66], [31.0, 64], [31.3, 54], [32.0, 56], [32.3, 52], [33.65, 50]])); K.camera.rotateZ(0.05 * S_(t * 1.3));
  K.P.crew.forEach(c2 => c2.update(t, K.camera));
}, [0.55, 0.45, 1.05]);
// H — and then… it happened again. A second one floated by.
const shotH = capShot((K, t) => {
  const dim = 1 - ease((t - 33.65) / 0.4); K.lights(dim, dim, t); K.drawMon(t, 'alert'); K.propsIdle(t);
  const pp = V(-0.9, 2.3 + 0.05 * S_(t * 1.4), -0.9); showAt(K.poop, pp); K.poop.rotation.set(0.2, t * 0.4, 0.1); K.poop.userData.anim(t);
  const p2 = kv(t, [[33.65, 0.3], [34.6, 0.3], [35.4, 0.1], [36.4, 0.05], [37.1, 0.3], [37.7, 0.6]], [[33.65, 3.9], [34.6, 3.6], [35.4, 2.05], [36.4, 1.75], [37.1, 1.6], [37.7, 1.55]], [[33.65, -0.5], [35.4, -0.4], [36.4, 0.4], [37.1, 1.2], [37.7, 1.9]]);
  showAt(K.poop2, p2); K.poop2.rotation.set(t * 0.8, t * 1.1, 0.3); K.poop2.userData.anim(t);
  const panic = t > 34.75;
  K.crewAt([[-0.85, 0.1, -0.65, panic ? 'reach' : 'float', panic ? 'scream' : 'sideeye'], [0.05, 0.3, -0.75, panic ? 'frozen' : 'float', panic ? 'scream' : 'sideeye'], [0.9, 0.0, -0.8, panic ? 'reach' : 'float', panic ? 'scream' : 'sideeye']], t, K.camera);
  const shake = panic ? 0.03 * Math.max(0, 1 - (t - 34.75) / 0.6) : 0;
  K.orbitCam(C0, kf(t, [[33.65, -0.25], [37.7, 0.3]]) + shake * S_(t * 60), kf(t, [[33.65, 2.7], [34.6, 2.0], [37.7, 1.85]]), kf(t, [[33.65, 0.35], [37.7, 0.2]]), C0.clone().add(V(0, kf(t, [[33.65, 0], [34.6, 0.5], [35.3, 0.15], [37.7, 0.1]]), 0)), kf(t, [[33.65, 62], [34.6, 70], [37.7, 72]]));
  K.P.crew.forEach(c2 => c2.update(t, K.camera));
});

// ---------------------------------------------------------------- I — police lineup
function lineupShot() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x101218);
  const camera = new THREE.PerspectiveCamera(56, RW / RH, 0.05, 100);
  const chart = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#c9ccd3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2b2d33'; g.fillStyle = '#2b2d33'; g.font = 'bold 30px sans-serif';
    for (let i = 0; i <= 16; i++) { const y = h - 20 - i * 28; g.lineWidth = i % 4 === 0 ? 5 : 2; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); if (i % 4 === 0) { g.fillText(`${3 + i / 4}'`, 14, y - 6); g.fillText(`${3 + i / 4}'`, w - 60, y - 6); } } }, { repeat: [1, 1] });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), new THREE.MeshStandardMaterial({ map: chart, roughness: 0.8 })); wall.position.set(0, 1.45, -0.7); wall.receiveShadow = true; scene.add(wall);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshStandardMaterial({ color: 0x1a1c22 })); dark.position.set(0, 3, -0.75); scene.add(dark);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshStandardMaterial({ color: 0x2a2c32, roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const nums = canvasTex(512, 64, g => { g.fillStyle = '#ffd23a'; g.font = '700 50px Fredoka'; g.textAlign = 'center'; [1, 2, 3].forEach((n, i) => g.fillText(n, 85 + i * 171, 50)); });
  const numM = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.38), new THREE.MeshBasicMaterial({ map: nums, transparent: true })); numM.position.set(0, 0.12, -0.68); scene.add(numM);
  const crew = [makeChar({ suit: '#d8443b', tag: 'CDR', cap: '#24346e', signText: 'CDR', signNo: 'NO. 101' }), makeChar({ suit: '#f2c230', tag: 'LMP', hair: '#8a5a2b', signText: 'LMP', signNo: 'NO. 102' }), makeChar({ suit: '#7b4fc4', tag: 'CMP', hair: '#5a3a1e', signText: 'CMP', signNo: 'NO. 103' })];
  crew.forEach((c, i) => { c.group.position.set(-1.0 + i * 1.0, 0, -0.2); c.kind = 'swear'; c.expr = 'innocent'; scene.add(c.group); });
  const key = new THREE.SpotLight(0xffffff, 20, 20, 0.7, 0.5, 1.2); key.position.set(0.5, 4.5, 3.5); key.target.position.set(0, 1, -0.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; scene.add(key, key.target);
  for (const x of [-2, 0, 2]) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.3, 1.3) })); l.position.set(x, 3.2, 0.3); scene.add(l); }
  scene.add(new THREE.HemisphereLight(0x9aa6c8, 0x202028, 0.35));
  return { scene, camera, bloom: [0.4, 0.5, 1.4], update(t) {
    camera.position.set(kf(t, [[37.7, -1.7], [40.2, 1.5]]), kf(t, [[37.7, 1.15], [40.2, 1.35]]), kf(t, [[37.7, 2.0], [38.9, 2.7], [40.2, 2.3]]));
    camera.lookAt(kf(t, [[37.7, -1.0], [40.2, 0.8]]), 1.15, -0.2); setFov(camera, kf(t, [[37.7, 52], [38.9, 60], [40.2, 54]])); camera.rotateZ(0.03 * S_(t * 1.5));
    crew.forEach((c, i) => { c.expr = ((t - 38.15 - i * 0.68) > 0 && (t - 38.15 - i * 0.68) < 0.12) ? 'blink' : 'innocent'; c.update(t, camera); });
  } };
}

// ---------------------------------------------------------------- K/L — the detective's case board
let _cork = null;
function corkKit() {
  if (_cork) return _cork;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0d0f14);
  const camera = new THREE.PerspectiveCamera(58, RW / RH, 0.05, 100);
  const wallT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3b3f4a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#30333d'; g.lineWidth = 4; for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, { repeat: [3, 2] });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 7), new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9 })); wall.position.set(0, 3, -1.2); wall.receiveShadow = true; scene.add(wall);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), new THREE.MeshStandardMaterial({ color: 0x4a3626, roughness: 0.7 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const corkT = pixelTex(512, 384, (x, y, p) => { const n = hash(x, y, 5), m = fbm(x / 12, y / 12, 3, 3); p[0] = 150 + 50 * n * m + 20 * m; p[1] = 105 + 35 * n * m + 14 * m; p[2] = 60 + 20 * n * m; });
  const board = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.3, 0.06), [0, 0, 0, 0, new THREE.MeshStandardMaterial({ map: corkT, roughness: 0.95 }), 0].map(m => m || new THREE.MeshStandardMaterial({ color: 0x6b4a2b })));
  board.position.set(0, 2.15, -1.15); board.receiveShadow = true; scene.add(board);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.55, 2.45, 0.04), new THREE.MeshStandardMaterial({ color: 0x5a3d22, roughness: 0.6 })); frame.position.set(0, 2.15, -1.19); scene.add(frame);
  const Z = -1.11;
  const card = (w, h, draw, x, y, rot = 0) => { const tx = canvasTex(Math.round(w * 400), Math.round(h * 400), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 })); m.position.set(x, y, Z); m.rotation.z = rot; m.castShadow = true; scene.add(m);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.3 })); pin.position.set(0, h / 2 - 0.05, 0.02); m.add(pin); return m; };
  const title = card(1.3, 0.34, (g, w, h) => { g.fillStyle = '#f4efe1'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1b'; g.font = `700 ${h * 0.34}px Fredoka`; g.textAlign = 'center'; g.fillText('CASE FILE: APOLLO 10', w / 2, h * 0.45); g.font = `bold ${h * 0.2}px monospace`; g.fillText('MAY 1969  ◆  STATUS: OPEN', w / 2, h * 0.8); }, 0, 3.05, 0.02);
  const conf = card(0.7, 0.42, (g, w, h) => { g.fillStyle = '#fff59d'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1b'; g.font = `700 ${h * 0.22}px Fredoka`; g.textAlign = 'center'; g.fillText('CONFESSIONS:', w / 2, h * 0.36); g.font = `700 ${h * 0.46}px Fredoka`; g.fillStyle = '#c0392b'; g.fillText('0', w / 2, h * 0.86); }, 1.18, 2.85, -0.06);
  card(0.42, 0.42, (g, w, h) => { g.fillStyle = '#ffd6e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1b'; g.font = `700 ${h * 0.5}px Fredoka`; g.textAlign = 'center'; g.fillText('?', w / 2, h * 0.72); }, -1.35, 2.9, 0.1);
  card(0.42, 0.42, (g, w, h) => { g.fillStyle = '#c8f7c5'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1b'; g.font = `700 ${h * 0.17}px Fredoka`; g.textAlign = 'center'; g.fillText('WHO', w / 2, h * 0.4); g.fillText('DID IT??', w / 2, h * 0.68); }, -1.4, 1.35, -0.08);
  const crewO = [{ cap: '#24346e', suit: '#d8443b', n: 'CDR' }, { hair: '#8a5a2b', suit: '#f2c230', n: 'LMP' }, { hair: '#5a3a1e', suit: '#7b4fc4', n: 'CMP' }];
  const photos = crewO.map((o, i) => card(0.62, 0.74, (g, w, h) => { g.fillStyle = '#fafafa'; g.fillRect(0, 0, w, h); g.fillStyle = o.suit; g.fillRect(w * 0.08, w * 0.08, w * 0.84, h * 0.66);
    g.save(); g.translate(w / 2, h * 0.42); g.scale(w / 420, w / 420); g.translate(-256, -190); drawHead(g, o, 'sideeye'); g.restore();
    g.fillStyle = '#1b1b1b'; g.font = `700 ${h * 0.11}px Fredoka`; g.textAlign = 'center'; g.fillText(o.n, w / 2, h * 0.9); }, -0.85 + i * 0.85, 2.3, [-0.08, 0.04, 0.09][i]));
  const capPhoto = card(0.8, 0.6, (g, w, h) => { g.fillStyle = '#fafafa'; g.fillRect(0, 0, w, h); g.fillStyle = '#0b1020'; g.fillRect(w * 0.06, w * 0.06, w * 0.88, h * 0.72);
    g.fillStyle = '#cfd3d9'; g.beginPath(); g.moveTo(w * 0.5, h * 0.14); g.lineTo(w * 0.72, h * 0.66); g.lineTo(w * 0.28, h * 0.66); g.closePath(); g.fill(); g.fillStyle = '#6b4423'; g.beginPath(); g.arc(w * 0.78, h * 0.3, w * 0.05, 0, 7); g.fill();
    g.fillStyle = '#1b1b1b'; g.font = `700 ${h * 0.12}px Fredoka`; g.textAlign = 'center'; g.fillText('THE CAPSULE', w / 2, h * 0.93); }, 0.05, 1.3, -0.04);
  const stamp = card(1.45, 0.4, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#d0021b'; g.lineWidth = h * 0.08; g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); g.fillStyle = '#d0021b'; g.font = `700 ${h * 0.55}px Fredoka`; g.textAlign = 'center'; g.fillText('ZERO SUSPECTS', w / 2, h * 0.7); }, 0, 2.3, -0.18);
  stamp.material.transparent = true; stamp.material.alphaTest = 0.1; stamp.children[0].visible = false; stamp.position.z = Z + 0.03;
  // red string
  const strM = new THREE.MeshStandardMaterial({ color: 0xd0021b, roughness: 0.6 });
  const strings = photos.map(p => { const a = p.position.clone().add(V(0, 0.32, 0.02)), b = capPhoto.position.clone().add(V(0, 0.25, 0.02)); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, 0.008, 6), strM); scene.add(m); return m; });
  // detective + assistant
  const det = makeChar({ coat: true, coatColor: '#a0784a', suit: '#6b4a2b', hat: '#4a3a2a', hair: null }); det.group.position.set(1.15, 0, -0.35); scene.add(det.group);
  const asst = makeChar({ shirt: true, suit: '#4a7bd0', tag: 'CLERK', hair: '#2b2118', glasses: true }, 1.5); asst.group.position.set(-1.25, 0, -0.45); scene.add(asst.group);
  // desk + lamp
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.9), new THREE.MeshStandardMaterial({ color: 0x5a3d22, roughness: 0.5 })); desk.position.set(0.2, 0.85, 0.9); desk.castShadow = desk.receiveShadow = true; scene.add(desk);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x2e7d32, side: THREE.DoubleSide, roughness: 0.4 })); lampShade.position.set(-0.6, 1.25, 0.8); lampShade.rotation.z = 0.6; scene.add(lampShade);
  const bulb = glowSprite(0xffe2a8, 0.3, 1.6); bulb.position.set(-0.56, 1.18, 0.8); scene.add(bulb);
  const lamp = new THREE.SpotLight(0xffd59a, 26, 12, 0.75, 0.6, 1.2); lamp.position.set(-0.4, 3.6, 2.6); lamp.target.position.set(0, 2.0, -1.1); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -0.0004; scene.add(lamp, lamp.target);
  scene.add(new THREE.HemisphereLight(0x7080a0, 0x201810, 0.35));
  const pop = (m, t0, t, base = 1) => { const k = t - t0; m.visible = k >= 0; const s = k < 0 ? 0.01 : k < 0.12 ? lerp(0.2, 1.25, k / 0.12) : k < 0.24 ? lerp(1.25, 1, (k - 0.12) / 0.12) : 1; m.scale.setScalar(s * base); };
  _cork = { scene, camera, title, conf, photos, capPhoto, stamp, strings, det, asst, pop };
  return _cork;
}
function corkShot(which) {
  return () => { const K = corkKit(); const camera = K.camera; return { scene: K.scene, camera, bloom: [0.4, 0.5, 1.4], update(t) {
    K.pop(K.conf, 44.43, t); K.photos.forEach((p, i) => K.pop(p, 46.59 + i * 0.09, t)); K.pop(K.capPhoto, 47.55, t);
    K.strings.forEach((s, i) => s.visible = t > 48.0 + i * 0.12);
    const sk = t - 49.17; K.stamp.visible = sk >= 0; const ss = sk < 0 ? 0 : sk < 0.1 ? lerp(2.4, 0.95, sk / 0.1) : sk < 0.18 ? lerp(0.95, 1, (sk - 0.1) / 0.08) : 1; K.stamp.scale.setScalar(Math.max(ss, 0.01));
    K.det.kind = t < 44.4 ? 'point' : t < 46.5 ? 'scratch' : t < 49.1 ? 'point' : 'shrug'; K.det.expr = t < 46.5 ? 'focus' : t < 49.1 ? 'confident' : 'sideeye';
    K.asst.kind = t < 49.1 ? 'mug' : 'shrug'; K.asst.expr = t < 49.1 ? 'neutral' : 'wow';
    const c = V(0, 2.05, -1.1);
    if (which === 'K') { camera.position.set(kf(t, [[43.45, -1.0], [44.6, -0.6], [46.55, 0.4]]), kf(t, [[43.45, 4.6], [44.4, 2.6], [46.55, 2.3]]), kf(t, [[43.45, 3.6], [44.4, 4.4], [46.55, 4.2]]));
      camera.lookAt(kf(t, [[43.45, 0], [46.55, 0.3]]), kf(t, [[43.45, 1.2], [44.4, 1.9], [46.55, 2.0]]), -1.1); setFov(camera, kf(t, [[43.45, 62], [44.5, 58], [46.55, 60]])); }
    else { const th = kf(t, [[46.55, 0.35], [48.5, 0.0], [50.6, -0.3]]), R = kf(t, [[46.55, 4.0], [48.8, 3.6], [49.2, 3.3], [50.6, 3.15]]);
      camera.position.set(c.x + S_(th) * R, c.y + kf(t, [[46.55, 0.2], [50.6, 0.05]]), c.z + Math.cos(th) * R); camera.lookAt(kf(t, [[46.55, 0.1], [50.6, 0]]), kf(t, [[46.55, 2.2], [49.2, 2.25], [50.6, 2.25]]), -1.1);
      setFov(camera, kf(t, [[46.55, 60], [49.1, 62], [49.3, 57], [50.6, 56]])); }
    camera.rotateZ(0.03 * S_(t * 1.3));
    K.det.update(t, camera); K.asst.update(t, camera);
  } }; };
}

// ---------------------------------------------------------------- M — finale: ship heads home with two poops in orbit
function finaleShot() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0);
  const camera = new THREE.PerspectiveCamera(50, RW / RH, 0.05, 3000);
  sky(scene, 11);
  const sun = new THREE.DirectionalLight(0xfff4e6, 2.4); sun.position.set(8, 5, -6); scene.add(sun);
  scene.add(new THREE.AmbientLight(0x223355, 0.2));
  const earth = makeEarth(30); earth.position.set(26, -22, 140); scene.add(earth); earth.children[2].material.uniforms.sunDir.value.set(8, 5, -6).normalize();
  const moon = new THREE.Mesh(new THREE.SphereGeometry(14, 64, 32), new THREE.MeshStandardMaterial({ map: moonTex, bumpMap: moonTex, bumpScale: 1.5, roughness: 1 })); moon.position.set(-30, 20, -120); scene.add(moon);
  const ship = new THREE.Group(); scene.add(ship);
  const csm = makeCSM(); ship.add(csm);
  const glow = glowSprite(0x9fd0ff, 1.0, 1.8); glow.position.z = -2.8; ship.add(glow);
  const winT = canvasTex(320, 240, () => {}); const wg = winT.userData.g;
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.32), new THREE.MeshBasicMaterial({ map: winT, color: new THREE.Color(0.95, 0.95, 0.95) })); win.position.set(0, 0.545, 2.0); win.rotation.x = -0.936; ship.add(win);
  const crewO = [{ cap: '#24346e', ph: 0.2 }, { hair: '#8a5a2b', ph: 1.1 }, { hair: '#5a3a1e', ph: 2.3 }];
  const poops = [makePoop(), makePoop()]; poops.forEach(p => { p.scale.setScalar(1.4); scene.add(p); });
  return { scene, camera, bloom: [0.6, 0.5, 1.5], update(t) {
    const lt = t - 50.6;
    ship.position.set(0, 0, lt * 1.4); ship.rotation.set(0, 0, 0.1 * lt);
    earth.userData.e.rotation.y = 1.2 + t * 0.03; earth.userData.c.rotation.y = 1.2 + t * 0.045;
    wg.fillStyle = '#1b2438'; wg.fillRect(0, 0, 320, 240);
    crewO.forEach((o, i) => { wg.save(); wg.translate(60 + i * 100, 140 + 6 * S_(t * 3 + o.ph)); wg.scale(0.3, 0.3); wg.translate(-256, -190); drawHead(wg, o, blinking(t, o.ph) ? 'blink' : 'sideeye'); wg.restore(); });
    wg.fillStyle = 'rgba(255,255,255,0.12)'; wg.fillRect(0, 0, 320, 40); winT.needsUpdate = true;
    poops.forEach((p, i) => { const a = t * 1.1 + i * Math.PI; p.position.set(ship.position.x + Math.cos(a) * 2.3, ship.position.y + 0.6 * S_(a * 0.7 + i), ship.position.z + 1.4 + S_(a) * 2.3); p.rotation.set(t * 0.9 + i, t * 1.3, 0.3); p.userData.anim(t); });
    const wpos = ship.position.clone().add(V(0, 0.6, 2.0));
    const th = kf(t, [[50.6, 0.15], [51.6, 0.8], [53.9, 1.6]]), R = kf(t, [[50.6, 1.2], [51.2, 3.0], [52.3, 10], [53.9, 15]]), hh = kf(t, [[50.6, 0.7], [51.6, 1.8], [53.9, 4.5]]);
    const ctr = wpos.clone().lerp(ship.position.clone().add(V(0, 0, 0.8)), ease((t - 50.9) / 1.2));
    camera.position.set(ctr.x + S_(th) * R, ctr.y + hh, ctr.z + Math.cos(th) * R); camera.lookAt(ctr.clone().add(V(0, -kf(t, [[50.6, 0], [53.9, 1.5]]), 0)));
    camera.rotateZ(kf(t, [[50.6, 0.06], [53.9, -0.08]])); setFov(camera, kf(t, [[50.6, 48], [53.9, 54]]));
  } };
}
