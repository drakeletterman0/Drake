// ================================================================ What if you jumped into a pool of liquid mercury?
const GUARD = { ...HERO_HAIR, headwear: [{ type: 'cap', color: '#d8312e' }], costume: { base: '#d8312e', shoe: '#f4f1e8', sole: '#d8312e', pants: '#f4f1e8',
  parts: [{ type: 'collar', color: '#b32724' }, { type: 'stripes', color: '#ffffff', from: 500, step: 400, w: 10 }, { type: 'nameTag', x: 286, y: 420, w: 62, h: 24, text: 'YOU', size: 14, stripe: '#ffd23a' },
    { type: 'belt', y: 540, color: '#1d1d22', buckle: '#ffd23a' }, { type: 'pocket', x: 172, y: 560, w: 44, h: 32, color: 'rgba(0,0,0,0.12)' }, { type: 'pocket', x: 296, y: 560, w: 44, h: 32, color: 'rgba(0,0,0,0.12)' }],
  draw: g => { g.fillStyle = '#ffffff'; g.font = '700 54px Fredoka'; g.textAlign = 'center'; g.fillText('GUARD', 256, 470); g.fillStyle = '#ffffff'; g.fillRect(186, 398, 30, 10); g.fillRect(196, 388, 10, 30); },
  overlay: g => { g.strokeStyle = '#1d1d22'; g.lineWidth = 3; g.beginPath(); g.moveTo(206, 330); g.quadraticCurveTo(256, 420, 306, 330); g.stroke(); g.fillStyle = '#c9ccd1'; g.strokeStyle = INK2; g.lineWidth = 4; g.beginPath(); g.roundRect(244, 410, 30, 16, 6); g.fill(); g.stroke(); },
  prop: (g, hl) => { g.save(); g.translate(hl[0], hl[1]); g.rotate(0.3); g.strokeStyle = INK2; g.lineWidth = 6; g.fillStyle = '#ff5a3a'; g.beginPath(); g.roundRect(-20, -70, 40, 120, 16); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-16, -30, 32, 10); g.fillRect(-16, 10, 32, 10); g.restore(); } } };

const lawnTex = pixelTex(512, 512, (x, y, p) => { const n = fbm(x / 40, y / 40, 3, 5), m = hash(x, y, 5); const v = 0.62 + 0.4 * n + 0.15 * (m - 0.5); p[0] = 72 * v; p[1] = 138 * v; p[2] = 56 * v; }, { repeat: [30, 30] });
const tileTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e9e4d8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b9b2a2'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
const blueTile = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2d7fb8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1f5f8c'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } });
const sidingTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e9edf2'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 20) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, y + 16, w, 4); } });
const fenceTex = canvasTex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = x % 64 ? '#b58a5a' : '#a97f50'; g.fillRect(x, 0, 30, h); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(x + 30, 0, 2, h); } g.fillStyle = 'rgba(60,40,20,0.2)'; for (let i = 0; i < 60; i++) g.fillRect(Math.random() * w, Math.random() * h, 1, 20); });
const mercTex = canvasTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); [[0, '#5b616c'], [0.18, '#f4f6fa'], [0.32, '#8a919c'], [0.5, '#e9edf3'], [0.62, '#4c525c'], [0.8, '#dfe4ec'], [1, '#6c727d']].forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const mercM = new THREE.MeshStandardMaterial({ map: mercTex, color: 0xffffff, metalness: 0.85, roughness: 0.08, envMap: envTex, envMapIntensity: 0.9 });
const PW = 9, PD = 5; // pool size
function backyard(o = {}) { const { scene, camera } = newScene(o.fov || 46); skyDome(scene, [[0, '#4f93db'], [0.45, '#a9d3f2'], [0.5, '#e9f4fb'], [1, '#8fb070']]); scene.fog = new THREE.Fog(0xcfe4f2, 40, 160);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 1 })); lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; scene.add(lawn);
  // deck tiles around the pool
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(PW + 5, PD + 5), new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.8 })); deck.material.map.repeat.set(4, 3); deck.rotation.x = -Math.PI / 2; deck.position.y = 0.01; deck.receiveShadow = true; scene.add(deck);
  // pool basin (walls), coping, liquid
  const wallM = new THREE.MeshStandardMaterial({ map: blueTile, roughness: 0.5 });
  for (const [w, d, x, z] of [[PW, 0.1, 0, -PD / 2], [PW, 0.1, 0, PD / 2], [0.1, PD, -PW / 2, 0], [0.1, PD, PW / 2, 0]]) scene.add(box(w, 1.6, d, wallM, x, -0.8, z));
  const copeM = new THREE.MeshStandardMaterial({ color: 0xd9d2c2, roughness: 0.7 });
  for (const [w, d, x, z] of [[PW + 0.8, 0.4, 0, -PD / 2 - 0.2], [PW + 0.8, 0.4, 0, PD / 2 + 0.2], [0.4, PD, -PW / 2 - 0.2, 0], [0.4, PD, PW / 2 + 0.2, 0]]) scene.add(box(w, 0.08, d, copeM, x, 0.05, z));
  // ground hole cover: mask lawn+deck over the pool with the liquid slightly below the deck
  const liqGeo = new THREE.PlaneGeometry(PW, PD, 90, 50); const liq = new THREE.Mesh(liqGeo, mercM); liq.rotation.x = -Math.PI / 2; liq.position.y = -0.12; liq.receiveShadow = true; scene.add(liq);
  deck.visible = true; const holeMask = []; // deck plane covers the pool: cut it with 4 strips instead
  deck.visible = false; const dm = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.8 });
  for (const [w, d, x, z] of [[PW + 5, 4.6, 0, -PD / 2 - 2.3], [PW + 5, 4.6, 0, PD / 2 + 2.3], [2.5, PD, -PW / 2 - 1.25, 0], [2.5, PD, PW / 2 + 1.25, 0]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), dm); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.012, z); p.receiveShadow = true; scene.add(p); }
  lawn.position.y = -0.002; const lawnHole = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD), new THREE.MeshBasicMaterial({ colorWrite: false })); // depth-only blocker not needed: lawn below liquid
  lawn.position.y = -1.7;  // lawn sits under the basin; deck strips + a ring of grass cover the rest
  for (const [w, d, x, z] of [[300, 140, 0, -77], [300, 140, 0, 77], [140, 20, -77, 0], [140, 20, 77, 0]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 1 })); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.0, z); p.receiveShadow = true; scene.add(p); }
  // house wall behind, fence on the sides
  const house = box(30, 7, 0.4, new THREE.MeshStandardMaterial({ map: sidingTex, roughness: 0.8 }), 0, 3.5, -10); house.material.map.repeat.set(6, 3); scene.add(house);
  scene.add(box(30, 0.5, 2.0, toonish(0x5a5f6a), 0, 7.2, -9.4));
  for (const x of [-6, 4.5]) { scene.add(box(2.4, 1.8, 0.1, glassM, x, 3.4, -9.75)); scene.add(box(2.6, 2.0, 0.08, toonish(0xffffff), x, 3.4, -9.8)); }
  scene.add(box(1.6, 2.6, 0.12, toonish(0x7a4a2a), -1.2, 1.3, -9.75));
  const fm = new THREE.MeshStandardMaterial({ map: fenceTex, roughness: 0.9 }); fm.map.repeat.set(8, 1);
  for (const s of [-1, 1]) { const f = box(0.12, 2.0, 22, fm, s * 12, 1.0, 1); scene.add(f); }
  const back = box(24, 2.0, 0.12, fm, 0, 1.0, 12); scene.add(back);
  // ladder, diving board, loungers, umbrella, plants, warning sign
  for (const z of [-0.35, 0.35]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 8, 20, Math.PI), chromeM); r.rotation.y = Math.PI / 2; r.position.set(PW / 2 - 0.35, 0.2, PD / 2 - 1.0 + z); scene.add(r); }
  const board = box(3.2, 0.12, 0.7, toonish(0x2f8fb8), -PW / 2 - 0.2, 0.75, 0); scene.add(board); scene.add(box(0.6, 0.7, 0.6, toonish(0xdcd8cc), -PW / 2 - 1.6, 0.35, 0));
  const lounger = (x, z, c) => { const g = new THREE.Group(); g.add(box(0.8, 0.1, 2.0, toonish(c), 0, 0.4, 0)); const b = box(0.8, 0.1, 0.8, toonish(c), 0, 0.7, -1.0); b.rotation.x = 0.7; g.add(b);
    for (const [xx, zz] of [[-0.35, -0.9], [0.35, -0.9], [-0.35, 0.9], [0.35, 0.9]]) g.add(box(0.06, 0.4, 0.06, chromeM, xx, 0.2, zz)); g.position.set(x, 0, z); g.rotation.y = 0.2; scene.add(g); };
  lounger(-3, -5.2, 0xf2f2f2); lounger(-1.6, -5.3, 0x38b2a8); lounger(3.6, 4.6, 0xf2c230);
  const um = new THREE.Group(); um.add(box(0.06, 2.4, 0.06, chromeM, 0, 1.2, 0)); const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.6, 8), toonish(0xe8503a, { flatShading: true })); canopy.position.y = 2.5; um.add(canopy); um.position.set(5.5, 0, -5.4); scene.add(um);
  const pot = (x, z) => { scene.add(box(0.6, 0.6, 0.6, toonish(0xb8673a), x, 0.3, z)); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), toonish(0x3f8f3a, { flatShading: true })); b.position.set(x, 1.0, z); scene.add(b); };
  pot(-7.5, -6); pot(7.6, -6.2); pot(8.2, 5); pot(-8.4, 5.5);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshStandardMaterial({ map: canvasTex(320, 180, g => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 320, 180); g.strokeStyle = '#111'; g.lineWidth = 10; g.strokeRect(5, 5, 310, 170); g.fillStyle = '#111'; g.font = '700 46px Fredoka'; g.textAlign = 'center'; g.fillText('⚠ MERCURY', 160, 80); g.font = '700 30px Fredoka'; g.fillText('NO SWIMMING', 160, 135); }) }));
  sign.position.set(-11.9, 1.4, -3); sign.rotation.y = Math.PI / 2; scene.add(sign);
  const sun = sunLight(scene, [-10, 18, 10], 16); scene.add(new THREE.HemisphereLight(0xe8f4ff, 0x6a8a5a, 1.1));
  const hero = makeChar(GUARD, 1.6); scene.add(hero.group);
  // ripples: rings spreading from a point
  const rip = []; const base = liqGeo.attributes.position.array.slice();
  const ripple = (t) => { const p = liqGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; let z = 0; for (const r of rip) { const age = t - r.t0; if (age < 0 || age > 3) continue; const d = Math.hypot(x - r.x, y + r.z); z += r.a * Math.exp(-age * 1.2) * Math.sin(d * 6 - age * 9) * Math.exp(-Math.abs(d - age * 1.5) * 1.5); } p.setZ(i, z); } p.needsUpdate = true; liqGeo.computeVertexNormals(); };
  return { scene, camera, hero, liq, rip, ripple, board }; }
const fakeMercSurface = -0.12;
function brick() { return box(0.5, 0.16, 0.24, new THREE.MeshStandardMaterial({ color: 0xb4482e, roughness: 0.9 })); }
function dumbbell() { const g = new THREE.Group(); const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6), chromeM); bar.rotation.z = Math.PI / 2; g.add(bar); for (const x of [-0.26, 0.26]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 16), darkM); w.rotation.z = Math.PI / 2; w.position.x = x; g.add(w); } return g; }
function cannonball() { return new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 14), new THREE.MeshStandardMaterial({ color: 0x1d1e22, metalness: 0.6, roughness: 0.35, envMap: envTex })); }

// 1 0-3.42 on the diving board over a silver pool
function MQ1() { const W = backyard(); W.hero.group.position.set(-PW / 2 + 0.6, 0.81, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { W.ripple(t); W.hero.kind = t < 1.8 ? 'point' : 'hips'; W.hero.expr = t < 1.8 ? 'raised' : 'grin';
    camK(W.camera, t, [[0, [1.5, 2.6, 6.5]], [3.42, [-1.6, 1.9, 4.2]]], [[0, [-2.5, 0.5, 0]], [3.42, [-3.6, 1.4, 0]]]); }); }
// 2 3.42-6.74 cannonball… and bounce right back up
function MQ2() { const W = backyard(); const drops = makeSpray(W.scene, 260, new THREE.Color(0.92, 0.94, 0.98), 12, { up: [3, 4], speed: [1, 2.5], spread: 3 });
  return shotW(W.scene, W.camera, [W.hero], t => { const x = lerp(-PW / 2 + 0.6, -1.5, clamp((t - 3.6) / 0.9)); let y;
    if (t < 3.6) y = 0.81; else if (t < 4.5) { const k = (t - 3.6) / 0.9; y = 0.81 + 1.6 * Math.sin(k * Math.PI) - 0.9 * k; } else { const k = (t - 4.5); y = fakeMercSurface - 0.25 + Math.abs(Math.sin(k * 3.2)) * 1.4 * Math.exp(-k * 0.9); }
    W.hero.group.position.set(x, y, 0); W.hero.spin = t > 3.6 && t < 4.5 ? (t - 3.6) * 7 : 0; W.hero.kind = t < 3.6 ? 'cheer' : t < 4.5 ? 'frozen' : 'cheer'; W.hero.expr = t < 4.5 ? 'scream' : 'wow'; W.hero.talkOK = false;
    if (t > 4.5 && !W.rip.length) W.rip.push({ x: -1.5, z: 0, t0: 4.5, a: 0.12 }); W.ripple(t); drops.update(t * 0.8, [{ p: [-1.5, -0.1, 0], dir: [0, 0, 0] }], t > 4.5 && t < 5.4 ? 1 : 0, 0.8);
    camK(W.camera, t, [[3.42, [1.8, 1.6, 6.2]], [6.74, [1.0, 1.3, 5.2]]], [[3.42, [-3, 1.0, 0]], [6.74, [-1.5, 0.6, 0]]]); }); }
// 3 6.74-10.39 thirteen times heavier than water (two buckets)
function bucket(col, liquid) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.45, 20, 1, true), toonish(col, { side: THREE.DoubleSide })); b.position.y = 0.225; g.add(b);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), toonish(col)); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.01; g.add(bot);
  const s = new THREE.Mesh(new THREE.CircleGeometry(0.25, 24), liquid); s.rotation.x = -Math.PI / 2; s.position.y = 0.4; g.add(s);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.012, 6, 20, Math.PI), chromeM); h.position.y = 0.45; g.add(h); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function MQ3() { const W = backyard(); W.hero.group.position.set(1.0, 0, PD / 2 + 1.2); const water = bucket(0x3a7fd0, new THREE.MeshStandardMaterial({ color: 0x5ab0ff, roughness: 0.1, metalness: 0.2, envMap: envTex })); water.position.set(1.7, 0, PD / 2 + 1.5);
  const merc = bucket(0x8a8f99, mercM); W.scene.add(water, merc);
  return shotW(W.scene, W.camera, [W.hero], t => { W.ripple(t); const lift = clamp((t - 7.6) / 1.0); merc.position.set(0.55, 0.55 + 0.05 * lift + 0.02 * S_(t * 30) * lift, PD / 2 + 1.45); W.hero.kind = 'reach'; W.hero.expr = t < 7.6 ? 'focus' : 'scream';
    W.hero.group.position.y = -0.04 * lift; camK(W.camera, t, [[6.74, [1.4, 1.3, PD / 2 + 4.6]], [10.39, [1.2, 1.1, PD / 2 + 3.8]]], [[6.74, [1.0, 0.8, PD / 2 + 1.3]], [10.39, [1.0, 0.75, PD / 2 + 1.3]]]); }); }
// 4 10.39-13.64 you can't sink — you float like a cork
function MQ4() { const W = backyard(); W.hero.group.position.set(0, fakeMercSurface - 0.28, 0); const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.2, 16), toonish(0xc9955a)); cork.rotation.z = 1.4; W.scene.add(cork); W.rip.push({ x: 0, z: 0, t0: 10.3, a: 0.05 });
  return shotW(W.scene, W.camera, [W.hero], t => { W.ripple(t); W.hero.group.position.y = fakeMercSurface - 0.28 + 0.04 * S_(t * 2); cork.position.set(0.9, fakeMercSurface + 0.06 + 0.02 * S_(t * 2.2), 0.6); W.hero.kind = t < 12 ? 'shrug' : 'hips'; W.hero.expr = t < 12 ? 'wow' : 'grin';
    camK(W.camera, t, [[10.39, [2.4, 1.6, 5.4]], [13.64, [1.6, 1.2, 4.2]]], [[10.39, [0, 0.6, 0]], [13.64, [0.2, 0.6, 0]]]); }); }
// 5 13.64-16.68 your body barely dips under the shiny metal (surface-level)
function MQ5() { const W = backyard({ fov: 40 }); W.hero.group.position.set(0, fakeMercSurface - 0.28, 0); W.rip.push({ x: 0, z: 0, t0: 13.2, a: 0.05 }, { x: 0, z: 0, t0: 14.6, a: 0.04 });
  return shotW(W.scene, W.camera, [W.hero], t => { W.ripple(t); W.hero.group.position.y = fakeMercSurface - 0.28 + 0.03 * S_(t * 2); W.hero.kind = 'idle'; W.hero.expr = 'raised';
    camK(W.camera, t, [[13.64, [0.5, 0.0, 1.9]], [16.68, [0.7, 0.05, 1.7]]], [[13.64, [0, 0.3, 0]], [16.68, [0, 0.45, 0]]]); }); }
// 6 16.68-20.98 push your arm down… feels like twenty feet underwater
function MQ6() { const W = backyard(); W.hero.group.position.set(0, fakeMercSurface - 0.28, 0); W.rip.push({ x: 0.35, z: 0.1, t0: 17.4, a: 0.06 });
  return shotW(W.scene, W.camera, [W.hero], t => { W.ripple(t); const k = clamp((t - 17.4) / 1.2); W.hero.group.position.y = fakeMercSurface - 0.28 - 0.06 * k + 0.02 * S_(t * 20) * k; W.hero.kind = 'reach'; W.hero.expr = t < 17.6 ? 'focus' : 'nervous';
    camK(W.camera, t, [[16.68, [1.6, 1.0, 2.8]], [20.98, [1.2, 0.85, 2.3]]], [[16.68, [0.2, 0.55, 0]], [20.98, [0.2, 0.5, 0]]]); }); }
// 7 20.98-24.98 bricks, dumbbells, even cannonballs float next to you
function MQ7() { const W = backyard(); W.hero.group.position.set(0, fakeMercSurface - 0.28, 0);
  const objs = [[brick(), 21.0, -1.0, 0.6], [brick(), 21.3, 1.1, -0.4], [dumbbell(), 21.68, -0.8, -0.7], [dumbbell(), 22.0, 1.4, 0.5], [cannonball(), 22.52, -1.5, 0.1], [cannonball(), 22.8, 0.9, 1.0], [cannonball(), 23.1, 1.8, -0.9]];
  objs.forEach(([m]) => W.scene.add(m));
  return shotW(W.scene, W.camera, [W.hero], t => { W.ripple(t); W.hero.group.position.y = fakeMercSurface - 0.28 + 0.03 * S_(t * 2); W.hero.kind = t < 23 ? 'point' : 'shrug'; W.hero.expr = 'wow';
    objs.forEach(([m, t0, x, z], i) => { const k = clamp((t - t0) / 0.5); const bounce = k < 1 ? Math.sin(k * Math.PI) * 0.5 : 0; m.position.set(x, fakeMercSurface + 0.04 + bounce + 0.015 * S_(t * 2 + i), z); m.rotation.y = i + t * 0.2; m.visible = t > t0 - 0.05; if (t > t0 && t < t0 + 0.05 && !m.userData.r) { m.userData.r = 1; W.rip.push({ x, z, t0, a: 0.04 }); } });
    camK(W.camera, t, [[20.98, [0.6, 2.2, 5.2]], [24.98, [-0.6, 1.8, 4.4]]], [[20.98, [0, 0.3, 0]], [24.98, [0, 0.4, 0]]]); }); }
// 8 24.98-26.72 but there's a catch
function MQ8() { const W = backyard(); W.hero.group.position.set(0, fakeMercSurface - 0.28, 0);
  return shotW(W.scene, W.camera, [W.hero], t => { W.ripple(t); W.hero.kind = 'idle'; W.hero.expr = 'sideeye'; camK(W.camera, t, [[24.98, [0, 1.3, 3.8]], [26.72, [0, 1.2, 1.9]]], [[24.98, [0, 1.0, 0]], [26.72, [0, 1.1, 0]]]); }); }
// 9 26.72-30.56 the air above the pool is full of invisible mercury vapor
function MQ9() { const W = backyard(); W.hero.group.position.set(0.4, fakeMercSurface - 0.28, 0); const vap = makeSpray(W.scene, 500, new THREE.Color(0.55, 0.9, 0.6), 34, { g: -0.15, up: [0.1, 0.3], speed: [0.05, 0.15], spread: 0.4, opacity: 0.14 });
  const em = []; for (let i = 0; i < 40; i++) em.push({ p: [-PW / 2 + 0.5 + (i % 10) * 0.9, -0.1, -PD / 2 + 0.6 + Math.floor(i / 10) * 1.2], dir: [0.1, 0, 0.1] });
  return shotW(W.scene, W.camera, [W.hero], t => { W.ripple(t); vap.update(t * 0.25, em, clamp((t - 26.8) / 1.2), 6); W.hero.kind = t < 28.5 ? 'idle' : 'scratch'; W.hero.expr = t < 28.5 ? 'raised' : 'nervous';
    camK(W.camera, t, [[26.72, [3.6, 1.4, 5.6]], [30.56, [2.6, 1.2, 4.4]]], [[26.72, [0, 0.9, 0]], [30.56, [0.3, 1.0, 0]]]); }); }
// 10 30.56-32.92 breathing it can poison your brain
function MQ10() { const W = backyard(); W.hero.group.position.set(0.4, fakeMercSurface - 0.28, 0); const vap = makeSpray(W.scene, 400, new THREE.Color(0.55, 0.9, 0.6), 34, { g: -0.15, up: [0.1, 0.3], speed: [0.05, 0.15], spread: 0.4, opacity: 0.16 });
  const em = []; for (let i = 0; i < 20; i++) em.push({ p: [-2 + (i % 5) * 1.0, -0.1, -1 + Math.floor(i / 5) * 0.7], dir: [0.1, 0, 0.1] });
  return shotW(W.scene, W.camera, [W.hero], t => { W.ripple(t); vap.update(t * 0.25, em, 1, 6); W.hero.kind = 'frozen'; W.hero.expr = 'scream'; W.hero.talkOK = false;
    camK(W.camera, t, [[30.56, [0.9, 1.4, 3.0]], [32.92, [0.7, 1.35, 2.6]]], [[30.56, [0.4, 1.3, 0]], [32.92, [0.4, 1.3, 0]]], 0.02 * S_(t * 3)); }, [0.3, 0.5, 1.2]); }
// 11 32.92-36.26 you need to get out fast… but you can't swim in it
function MQ11() { const W = backyard(); W.hero.group.position.set(0.4, fakeMercSurface - 0.28, 0); const drops = makeSpray(W.scene, 160, new THREE.Color(0.92, 0.94, 0.98), 9, { up: [1.5, 2], speed: [0.5, 1.5], spread: 1.5 });
  return shotW(W.scene, W.camera, [W.hero], t => { W.ripple(t); if (!W.rip.length) for (let i = 0; i < 4; i++) W.rip.push({ x: 0.4 + (i - 1.5) * 0.3, z: 0, t0: 33 + i * 0.6, a: 0.05 });
    W.hero.kind = t < 34.6 ? 'cheer' : 'shrug'; W.hero.expr = t < 34.6 ? 'nervous' : 'worried'; W.hero.spin = t < 34.6 ? 0.25 * S_(t * 9) : 0; drops.update(t, [{ p: [0.0, -0.1, 0.1], dir: [-0.5, 0, 0.2] }, { p: [0.8, -0.1, 0.1], dir: [0.5, 0, 0.2] }], t < 34.6 ? 1 : 0, 0.6);
    camK(W.camera, t, [[32.92, [1.6, 1.4, 4.0]], [36.26, [1.1, 1.2, 3.3]]], [[32.92, [0.4, 0.7, 0]], [36.26, [0.4, 0.7, 0]]]); }); }
// 12 36.26-40.54 lie flat… and paddle to the edge like an air mattress
function MQ12() { const W = backyard(); const mat = box(0.9, 0.08, 1.8, toonish(0xff7a5a), 0, fakeMercSurface + 0.02, 0); mat.rotation.y = Math.PI / 2; W.scene.add(mat);
  return shotW(W.scene, W.camera, [W.hero], t => { const k = ease((t - 36.3) / 4.2); const x = lerp(0.4, PW / 2 - 0.9, k); W.hero.group.position.set(x, fakeMercSurface - 0.22, 0); W.hero.kind = 'floatwave'; W.hero.floating = true; W.hero.expr = t < 38 ? 'focus' : 'grin';
    mat.position.set(x, fakeMercSurface + 0.0, 0.05); if (W.rip.length < 8 && Math.floor(t * 2) !== W._r) { W._r = Math.floor(t * 2); W.rip.push({ x, z: 0, t0: t, a: 0.03 }); } W.ripple(t);
    camK(W.camera, t, [[36.26, [x + 2.6, 1.7, 4.2]], [40.54, [x + 1.6, 1.4, 3.6]]], [[36.26, [x, 0.5, 0]], [40.54, [x, 0.5, 0]]]); }); }
// 13 40.54-END that tiny backyard pool weighs as much as hundreds of cars (crane up)
function MQ13() { const W = backyard({ fov: 52 }); W.hero.group.position.set(PW / 2 + 0.9, 0, 0.8);
  return shotW(W.scene, W.camera, [W.hero], t => { W.ripple(t); W.hero.kind = t < 42.2 ? 'point' : 'shrug'; W.hero.expr = t < 42.2 ? 'raised' : 'wow';
    camK(W.camera, t, [[40.54, [PW / 2 + 2.6, 1.6, 4.0]], [END, [3, 11, 13]]], [[40.54, [PW / 2 + 0.6, 1.0, 0.6]], [END, [0, 0, 0]]]); }); }
