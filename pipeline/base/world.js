
// ================================================================ shared toon world: ink outlines, toon materials, town, suns
const toonGrad = (() => { const d = new Uint8Array([80, 165, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: toonGrad, ...o });
const inkMat = new THREE.ShaderMaterial({ uniforms: { uW: { value: 0.0042 } },
  vertexShader: `uniform float uW; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vec3 n = normalize(normalMatrix*normal); mv.xyz += n*uW*clamp(-mv.z,0.3,400.0); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `void main(){ gl_FragColor = vec4(0.07,0.07,0.085,1.0); }`, side: THREE.BackSide });
const hullCache = new Map();
function hullGeo(g) { let h = hullCache.get(g.uuid); if (!h) { const c = new THREE.BufferGeometry(); c.setAttribute('position', g.attributes.position.clone()); if (g.index) c.setIndex(g.index.clone());
  h = mergeVertices(c, 1e-3); h.computeVertexNormals(); hullCache.set(g.uuid, h); } return h; }
function ink(root) { const list = []; root.traverse(o => { if (o.isMesh && !o.userData.noInk && !o.userData.isHull && o.material && !o.material.transparent && !(o.material.isMeshBasicMaterial && o.material.alphaTest > 0)) list.push(o); });
  for (const m of list) { const h = new THREE.Mesh(hullGeo(m.geometry), inkMat); h.userData.isHull = true; m.add(h); } return root; }
function shadowAll(root) { root.traverse(o => { if (o.isMesh && !o.userData.isHull && !o.userData.noShadow) { o.castShadow = true; o.receiveShadow = true; } }); }
function M(geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; }
const BOX = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// ---------- textures
const grassTex = pixelTex(256, 256, (x, y, p) => { const n = fbm(x / 22, y / 22, 4, 4), m = hash(x, y, 9); p[0] = 96 + 40 * n + 18 * m; p[1] = 178 + 40 * n + 14 * m; p[2] = 70 + 20 * n; }, { repeat: [40, 40] });
const snowTex = pixelTex(256, 256, (x, y, p) => { const n = fbm(x / 26, y / 26, 6, 4), m = hash(x, y, 3); p[0] = 222 + 20 * n + 10 * m; p[1] = 232 + 18 * n + 8 * m; p[2] = 246 + 9 * n; }, { repeat: [40, 40] });
const roadTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#4a4d57'; g.fillRect(0, 0, w, h); const R = rng(3);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '0,0,0'},${R() * 0.09})`; g.fillRect(R() * w, R() * h, 2 + R() * 4, 2 + R() * 4); }
  g.fillStyle = '#ffd23a'; g.fillRect(30, h / 2 - 6, 180, 12); g.fillRect(286, h / 2 - 6, 180, 12); g.fillStyle = '#eceff3'; g.fillRect(0, 10, w, 8); g.fillRect(0, h - 18, w, 8); }, { repeat: [26, 1] });
const walkTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c9ccd4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9da1ab'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); } g.beginPath(); g.moveTo(0, 128); g.lineTo(w, 128); g.stroke(); }, { repeat: [30, 1] });
const brickTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b54a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7b2e24'; g.lineWidth = 4;
  for (let r = 0; r < 8; r++) { g.beginPath(); g.moveTo(0, r * 32); g.lineTo(w, r * 32); g.stroke(); for (let c = 0; c < 5; c++) { const x = c * 64 + (r % 2) * 32; g.beginPath(); g.moveTo(x, r * 32); g.lineTo(x, r * 32 + 32); g.stroke(); } } });
const sidingTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(0, i * 16 + 13, w, 3); } }, { repeat: [3, 3] });
const shingleTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 3;
  for (let r = 0; r < 10; r++) { g.beginPath(); g.moveTo(0, r * 26); g.lineTo(w, r * 26); g.stroke(); for (let c = 0; c < 9; c++) { const x = c * 32 + (r % 2) * 16; g.beginPath(); g.moveTo(x, r * 26); g.lineTo(x, r * 26 + 26); g.stroke(); } } }, { repeat: [2, 2] });
function clockTex(label) { return canvasTex(512, 512, (g, w) => { g.fillStyle = '#fdf6e3'; g.beginPath(); g.arc(256, 256, 240, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = i % 3 ? 8 : 16; g.beginPath(); g.moveTo(256 + Math.sin(a) * 200, 256 - Math.cos(a) * 200); g.lineTo(256 + Math.sin(a) * 225, 256 - Math.cos(a) * 225); g.stroke(); }
  g.lineCap = 'round'; g.lineWidth = 22; g.beginPath(); g.moveTo(256, 256); g.lineTo(256, 112); g.stroke(); g.lineWidth = 14; g.beginPath(); g.moveTo(256, 256); g.lineTo(256, 64); g.stroke();
  g.fillStyle = '#e0142c'; g.beginPath(); g.arc(256, 256, 20, 0, 7); g.fill(); if (label) { g.fillStyle = INK; g.font = '700 64px Fredoka'; g.textAlign = 'center'; g.fillText(label, 256, 380); } }); }
const frostTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = 'rgba(200,230,255,0.0)'; g.fillRect(0, 0, w, h); const R = rng(77); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineCap = 'round';
  const br = (x, y, a, l, d) => { if (d > 5 || l < 4) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.lineWidth = 6 - d; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); br(x2, y2, a + 0.6, l * 0.62, d + 1); br(x2, y2, a - 0.6, l * 0.62, d + 1); br(x2, y2, a, l * 0.7, d + 1); };
  for (let i = 0; i < 14; i++) { const e = i % 4; const x = e === 0 ? 0 : e === 1 ? w : R() * w, y = e === 2 ? 0 : e === 3 ? h : R() * h; br(x, y, Math.atan2(h / 2 - y, w / 2 - x) + (R() - 0.5), 30 + R() * 30, 0); } });

// ---------- skies
function daySky(scene) { const t = canvasTex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f8fff'); gr.addColorStop(0.45, '#7cc4ff'); gr.addColorStop(0.62, '#c9ecff'); gr.addColorStop(1, '#bfe6ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const s = M(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, depthWrite: false, fog: false })); s.userData.noInk = true; scene.add(s); return s; }
function nightSky(scene, seed = 4, milky = true) { const g = sky(scene, seed); if (!milky) g.children[3].visible = false; return g; }
function clouds(scene, n, seed, y = 26) { const R = rng(seed); const g = new THREE.Group(); const m = toon('#ffffff');
  for (let i = 0; i < n; i++) { const c = new THREE.Group(); const k = 3 + Math.floor(R() * 3); for (let j = 0; j < k; j++) { const s = M(new THREE.IcosahedronGeometry(2.2 + R() * 1.6, 1), m, j * 2.6 - k * 1.3, R() * 1.2, R() * 1.5); s.scale.y = 0.75; c.add(s); }
    c.position.set((R() - 0.5) * 140, y + R() * 14, -50 - R() * 70); c.scale.setScalar(1 + R() * 0.8); g.add(c); }
  ink(g); scene.add(g); return g; }

// ---------- cartoon sun (on) and dead sun (off)
const sunFaceTex = canvasTex(512, 512, (g) => { g.clearRect(0, 0, 512, 512); g.fillStyle = INK; g.strokeStyle = INK; g.lineCap = 'round';
  g.beginPath(); g.ellipse(196, 220, 22, 34, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(316, 220, 22, 34, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(188, 206, 9, 0, 7); g.fill(); g.beginPath(); g.arc(308, 206, 9, 0, 7); g.fill();
  g.lineWidth = 18; g.beginPath(); g.arc(256, 280, 70, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); g.fillStyle = 'rgba(255,110,90,0.55)'; g.beginPath(); g.ellipse(150, 300, 34, 20, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(362, 300, 34, 20, 0, 0, 7); g.fill(); });
function makeSun(r, face = true) { const g = new THREE.Group();
  const core = M(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.82, 0.25).multiplyScalar(1.1) })); g.add(core);
  const rays = new THREE.Group(); const rm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.62, 0.12).multiplyScalar(1.1) });
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const c = M(new THREE.ConeGeometry(r * 0.22, r * (i % 2 ? 0.55 : 0.8), 4), rm, Math.cos(a) * r * 1.32, Math.sin(a) * r * 1.32, 0); c.rotation.z = a - Math.PI / 2; rays.add(c); }
  g.add(rays); const glow = glowSprite(0xffb030, r * 5, 1.0); g.add(glow);
  let faceS = null; if (face) { faceS = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunFaceTex, transparent: true, depthWrite: false })); faceS.scale.setScalar(r * 1.75); faceS.position.z = r * 1.05; g.add(faceS); }
  ink(g); g.userData = { core, rays, glow, face: faceS }; return g; }
const deadSunTex = pixelTex(512, 256, (x, y, p) => { const n = fbm(x / 40, y / 30, 51, 5), c = fbm(x / 12, y / 12, 3, 3); const crack = clamp(1 - Math.abs(c - 0.5) * 14);
  p[0] = 38 + 30 * n + 120 * crack * n; p[1] = 26 + 18 * n + 40 * crack * n; p[2] = 34 + 22 * n; });
function makeDeadSun(r) { const g = new THREE.Group();
  const core = M(new THREE.SphereGeometry(r, 64, 40), new THREE.MeshStandardMaterial({ map: deadSunTex, emissiveMap: deadSunTex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 1 })); g.add(core);
  const rim = M(new THREE.SphereGeometry(r * 1.06, 64, 40), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { col: { value: new THREE.Color(0.55, 0.25, 0.9) }, k: { value: 1.0 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 col; uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float f=pow(max(0.0,1.-abs(dot(vN,vV))),2.5); gl_FragColor=vec4(col*f*1.6*k,1.); }` })); g.add(rim);
  ink(g); g.userData = { core, rim }; return g; }

// ---------- town
const HOUSE_COLS = ['#ff8a5c', '#6ec6ff', '#ffd166', '#9be37a', '#c39bff', '#ff6f91', '#7be0d6', '#ffb36b'];
const ROOF_COLS = ['#c0392b', '#3b4f8c', '#6b3e26', '#2e6e5e', '#8e3b6e', '#444a5a'];
function makeTown(o = {}) {
  const snow = !!o.snow, R = rng(o.seed || 7);
  const g = new THREE.Group(); const glass = [], lamps = [], extra = { glass, lamps };
  const ground = M(new THREE.PlaneGeometry(320, 320), toon('#ffffff', { map: snow ? snowTex : grassTex })); ground.rotation.x = -Math.PI / 2; ground.userData.noInk = true; ground.receiveShadow = true; g.add(ground);
  const road = M(new THREE.PlaneGeometry(320, 7.2), toon('#ffffff', { map: snow ? null : roadTex, color: snow ? '#dfe7f3' : '#ffffff' })); road.rotation.x = -Math.PI / 2; road.position.y = 0.02; road.userData.noInk = true; road.receiveShadow = true;
  g.add(road);
  for (const s of [-1, 1]) { const w = M(BOX(320, 0.25, 2.4), toon('#ffffff', { map: snow ? null : walkTex, color: snow ? '#eef3fa' : '#ffffff' }), 0, 0.12, s * 4.8); w.userData.noInk = true; w.receiveShadow = true; g.add(w);
    const curb = M(BOX(320, 0.3, 0.25), toon(snow ? '#f4f8ff' : '#9a9ea8'), 0, 0.15, s * 3.62); g.add(curb); }
  // houses both sides
  const mk = (x, z, face, i) => { const hg = new THREE.Group(); hg.position.set(x, 0, z); hg.rotation.y = face; const two = R() < 0.45; const W = 6 + R() * 1.5, D = 6, H = two ? 5.8 : 3.8;
    const wallC = HOUSE_COLS[i % HOUSE_COLS.length]; const brick = R() < 0.2;
    const body = M(BOX(W, H, D), toon(brick ? '#ffffff' : wallC, { map: brick ? brickTex : sidingTex }), 0, H / 2 + 0.3, 0); hg.add(body);
    hg.add(M(BOX(W + 0.4, 0.3, D + 0.4), toon('#8d8f99'), 0, 0.15, 0));
    // gable roof
    const sh = new THREE.Shape(); sh.moveTo(-W / 2 - 0.5, 0); sh.lineTo(0, 2.6); sh.lineTo(W / 2 + 0.5, 0); sh.lineTo(-W / 2 - 0.5, 0);
    const rg = new THREE.ExtrudeGeometry(sh, { depth: D + 1.0, bevelEnabled: false }); rg.translate(0, 0, -(D + 1.0) / 2);
    const roof = M(rg, toon(snow ? '#f6f9ff' : ROOF_COLS[i % ROOF_COLS.length], { map: shingleTex }), 0, H + 0.3, 0); hg.add(roof);
    if (snow) { const cap = M(rg, toon('#ffffff'), 0, H + 0.42, 0); cap.scale.set(1.02, 1.0, 1.0); hg.add(cap);
      for (let k = 0; k < 9; k++) { const ic = M(new THREE.ConeGeometry(0.09, 0.5 + R() * 0.6, 6), toon('#d8f1ff'), -W / 2 + 0.3 + k * (W - 0.6) / 8, H + 0.05, D / 2 + 0.45); ic.rotation.x = Math.PI; hg.add(ic); } }
    const chim = M(BOX(0.8, 2.2, 0.8), toon('#ffffff', { map: brickTex }), W * 0.25, H + 1.9, -0.8); hg.add(chim); hg.add(M(BOX(1.0, 0.25, 1.0), toon('#5b3a2e'), W * 0.25, H + 3.05, -0.8));
    if (snow) hg.add(M(BOX(1.0, 0.2, 1.0), toon('#ffffff'), W * 0.25, H + 3.2, -0.8));
    // door + porch
    const dc = ['#2e4057', '#8b1e2b', '#1f6f50', '#5c3d99'][i % 4];
    const door = M(BOX(1.3, 2.3, 0.15), toon(dc), -W * 0.18, 1.45, D / 2 + 0.05); hg.add(door); hg.add(M(new THREE.SphereGeometry(0.08, 10, 8), toon('#ffd23a'), -W * 0.18 + 0.45, 1.4, D / 2 + 0.16));
    hg.add(M(BOX(1.9, 0.25, 0.25), toon('#ffffff'), -W * 0.18, 2.72, D / 2 + 0.08));
    for (let s = 0; s < 2; s++) hg.add(M(BOX(2.2, 0.18, 0.6), toon('#b8bcc6'), -W * 0.18, 0.09 + s * 0.18, D / 2 + 0.9 - s * 0.3));
    const pl = M(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshToonMaterial({ color: '#fff4c2', gradientMap: toonGrad, emissive: new THREE.Color('#ffcf66'), emissiveIntensity: 0 }), -W * 0.18 + 1.05, 2.4, D / 2 + 0.2); hg.add(pl); lamps.push(pl);
    // windows
    const winAt = (wx, wy) => { const fr = M(BOX(1.5, 1.5, 0.12), toon('#ffffff'), wx, wy, D / 2 + 0.06); hg.add(fr);
      const gm = new THREE.MeshToonMaterial({ color: '#9fd8ff', gradientMap: toonGrad, emissive: new THREE.Color('#ffc864'), emissiveIntensity: 0 }); glass.push(gm);
      const gl = M(BOX(1.2, 1.2, 0.1), gm, wx, wy, D / 2 + 0.1); gl.userData.noInk = true; hg.add(gl);
      hg.add(M(BOX(0.08, 1.2, 0.12), toon('#ffffff'), wx, wy, D / 2 + 0.16)); hg.add(M(BOX(1.2, 0.08, 0.12), toon('#ffffff'), wx, wy, D / 2 + 0.16));
      for (const s of [-1, 1]) hg.add(M(BOX(0.42, 1.5, 0.08), toon(dc), wx + s * 0.98, wy, D / 2 + 0.06));
      hg.add(M(BOX(1.7, 0.16, 0.4), toon('#ffffff'), wx, wy - 0.82, D / 2 + 0.18));
      if (!snow) for (let k = 0; k < 4; k++) hg.add(M(new THREE.IcosahedronGeometry(0.16, 0), toon(['#ff5d8f', '#ffd23a', '#ff8a3c', '#b67cff'][k]), wx - 0.5 + k * 0.33, wy - 0.62, D / 2 + 0.3));
      if (o.frost) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: frostTex, transparent: true, depthWrite: false })); f.position.set(wx, wy, D / 2 + 0.17); hg.add(f); } };
    winAt(W * 0.22, 1.9); if (W > 6.6) winAt(W * 0.22 - 0.01, 1.9);
    if (two) { winAt(-W * 0.22, 4.4); winAt(W * 0.22, 4.4); }
    // yard: fence, mailbox, bushes, flowers
    for (let k = 0; k < 9; k++) { const px = -W / 2 - 0.4 + k * 0.42; if (Math.abs(px + W * 0.18) < 0.9) continue; hg.add(M(BOX(0.16, 1.0, 0.1), toon('#ffffff'), px, 0.5, D / 2 + 2.6)); }
    hg.add(M(BOX(W * 0.4, 0.12, 0.08), toon('#ffffff'), -W * 0.38, 0.75, D / 2 + 2.6));
    const mb = new THREE.Group(); mb.position.set(W * 0.4, 0, D / 2 + 2.9); mb.add(M(BOX(0.14, 1.1, 0.14), toon('#6b4a2e'), 0, 0.55, 0)); mb.add(M(BOX(0.45, 0.4, 0.7), toon(['#3b6fd8', '#e0142c', '#2e8b57'][i % 3]), 0, 1.25, 0)); const flag = M(BOX(0.05, 0.3, 0.12), toon('#ff3b3b'), 0.26, 1.4, -0.15); mb.add(flag); hg.add(mb);
    for (let k = 0; k < 3; k++) { const b = M(new THREE.IcosahedronGeometry(0.55 + R() * 0.25, 1), toon(snow ? '#f4f8ff' : ['#3f9b4a', '#2f8a46', '#4fae55'][k]), W * 0.4 - k * 0.9, 0.45, D / 2 + 0.7); b.scale.y = 0.8; hg.add(b); }
    g.add(hg); };
  let i = 0; for (let x = -42; x <= 42; x += 9.5, i++) { mk(x + (R() - 0.5), -11.5, 0, i); mk(x + 4 + (R() - 0.5), 11.5, Math.PI, i + 3); }
  // trees
  const tree = (x, z, s) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); t.add(M(new THREE.CylinderGeometry(0.22, 0.32, 2.4, 10), toon('#7a4a2a'), 0, 1.2, 0));
    const cols = snow ? ['#ffffff', '#eef5ff', '#ffffff'] : ['#3fa34d', '#57b85a', '#2f8a46'];
    for (let k = 0; k < 3; k++) t.add(M(new THREE.IcosahedronGeometry(1.25 - k * 0.22, 1), toon(cols[k]), (R() - 0.5) * 0.6, 2.6 + k * 0.85, (R() - 0.5) * 0.6));
    g.add(t); };
  for (let x = -46; x <= 46; x += 9.5) { tree(x + 4.6, -7.2, 0.9 + R() * 0.3); tree(x + 0.2, 7.4, 0.9 + R() * 0.3); }
  for (let k = 0; k < 26; k++) tree((R() - 0.5) * 140, -24 - R() * 40, 1.2 + R() * 0.8);
  // street lamps
  for (let x = -46; x <= 46; x += 13) for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(x + (s > 0 ? 6 : 0), 0, s * 4.3);
    l.add(M(new THREE.CylinderGeometry(0.1, 0.14, 4.6, 10), toon('#2b2d33'), 0, 2.3, 0)); const arm = M(BOX(0.9, 0.1, 0.1), toon('#2b2d33'), 0, 4.55, -s * 0.4); arm.rotation.y = Math.PI / 2; l.add(arm);
    l.add(M(new THREE.ConeGeometry(0.35, 0.4, 12), toon('#2b2d33'), 0, 4.45, -s * 0.85));
    const bulb = M(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshToonMaterial({ color: '#fff4c2', gradientMap: toonGrad, emissive: new THREE.Color('#ffd27a'), emissiveIntensity: 0 }), 0, 4.2, -s * 0.85); l.add(bulb); lamps.push(bulb); g.add(l); }
  // parked cars
  const car = (x, z, c, rot) => { const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.y = rot; k.add(M(BOX(4.2, 1.0, 1.9), toon(c), 0, 0.85, 0)); k.add(M(BOX(2.3, 0.85, 1.7), toon(c), -0.2, 1.75, 0));
    const gl = new THREE.MeshToonMaterial({ color: '#bfe6ff', gradientMap: toonGrad }); k.add(M(BOX(2.1, 0.65, 1.75), gl, -0.2, 1.78, 0));
    for (const [wx, wz] of [[-1.35, 0.95], [1.35, 0.95], [-1.35, -0.95], [1.35, -0.95]]) { const w = M(new THREE.CylinderGeometry(0.45, 0.45, 0.35, 16), toon('#1d1e22'), wx, 0.45, wz); w.rotation.x = Math.PI / 2; k.add(w); const hub = M(new THREE.CylinderGeometry(0.2, 0.2, 0.37, 10), toon('#c9ccd4'), wx, 0.45, wz); hub.rotation.x = Math.PI / 2; k.add(hub); }
    for (const s of [-0.6, 0.6]) k.add(M(BOX(0.1, 0.25, 0.4), toon('#fff6c9'), 2.12, 0.95, s));
    if (snow) k.add(M(BOX(2.3, 0.25, 1.7), toon('#ffffff'), -0.2, 2.3, 0));
    g.add(k); };
  car(-14, 2.2, '#e0142c', 0); car(9, -2.2, '#3b6fd8', Math.PI); car(26, 2.2, '#ffd23a', 0);
  // clock tower in the town square behind
  const ct = new THREE.Group(); ct.position.set(o.towerX ?? 6, 0, -30); ct.add(M(BOX(5, 18, 5), toon('#ffffff', { map: brickTex }), 0, 9, 0)); ct.add(M(BOX(5.6, 0.6, 5.6), toon('#d8d2c0'), 0, 18.3, 0));
  ct.add(M(BOX(4.4, 4.4, 4.4), toon('#f1e7cf'), 0, 20.8, 0)); const ctex = clockTex(o.clockLabel || '');
  for (let k = 0; k < 4; k++) { const f = M(new THREE.CircleGeometry(1.8, 48), new THREE.MeshToonMaterial({ map: ctex, gradientMap: toonGrad, emissive: new THREE.Color('#ffffff'), emissiveMap: ctex, emissiveIntensity: (o.clockGlow || 0) * 0.45 })); const a = k * Math.PI / 2; f.position.set(Math.sin(a) * 2.22, 20.8, Math.cos(a) * 2.22); f.rotation.y = a; f.userData.noInk = true; ct.add(f); }
  const spire = M(new THREE.ConeGeometry(3.6, 6, 4), toon(snow ? '#ffffff' : '#2e4057'), 0, 26, 0); spire.rotation.y = Math.PI / 4; ct.add(spire); ct.add(M(new THREE.SphereGeometry(0.3, 10, 8), toon('#ffd23a'), 0, 29.2, 0)); g.add(ct); extra.tower = ct;
  // distant hills
  for (let k = 0; k < 7; k++) { const h = M(new THREE.SphereGeometry(30 + R() * 20, 24, 12), toon(snow ? '#e9f1fb' : ['#5fbf63', '#4aa85a', '#6cc96a'][k % 3]), -150 + k * 50, -14, -120 - R() * 40); h.scale.y = 0.55; g.add(h); }
  // grass tufts + flowers along sidewalks
  if (!snow) for (let k = 0; k < 160; k++) { const x = (R() - 0.5) * 100, z = (R() < 0.5 ? -1 : 1) * (6.4 + R() * 1.3); const f = M(new THREE.ConeGeometry(0.08, 0.35, 4), toon('#3f9b4a'), x, 0.17, z); f.userData.noInk = true; g.add(f);
    if (k % 3 === 0) { const fl = M(new THREE.IcosahedronGeometry(0.1, 0), toon(['#ff5d8f', '#ffd23a', '#ffffff', '#b67cff'][k % 4]), x + 0.1, 0.36, z); fl.userData.noInk = true; g.add(fl); } }
  ink(g); shadowAll(g); ground.castShadow = false; road.castShadow = false;
  g.userData = extra; return g;
}
function setTownLights(town, mode) { const on = mode === 'dark' || mode === 'night' || mode === 'frozen';
  for (const m of town.userData.glass) { m.emissiveIntensity = on ? 1.1 : 0; m.color.set(on ? '#3a3420' : '#9fd8ff'); }
  for (const m of town.userData.lamps) m.material.emissiveIntensity = on ? 1.1 : 0; }
function lightRig(scene, mode) { const L = {};
  if (mode === 'day') { L.sun = new THREE.DirectionalLight(0xfff1d6, 2.6); L.sun.position.set(30, 50, 25); L.hemi = new THREE.HemisphereLight(0xcfe8ff, 0x6a8a4a, 1.25); }
  else { L.sun = new THREE.DirectionalLight(0x8fa8ff, 0.75); L.sun.position.set(-25, 40, 30); L.hemi = new THREE.HemisphereLight(0x5a6aa8, 0x1a1d2e, 1.15); }
  L.sun.castShadow = true; L.sun.shadow.mapSize.set(1536, 1536); const c = L.sun.shadow.camera; c.left = -40; c.right = 40; c.top = 40; c.bottom = -40; c.near = 1; c.far = 160; L.sun.shadow.bias = -0.0006;
  scene.add(L.sun, L.sun.target, L.hemi); return L; }
function setRig(L, mode) { if (mode === 'day') { L.sun.color.set(0xfff1d6); L.sun.intensity = 2.6; L.hemi.color.set(0xcfe8ff); L.hemi.groundColor.set(0x6a8a4a); L.hemi.intensity = 1.25; }
  else { L.sun.color.set(0x8fa8ff); L.sun.intensity = 0.75; L.sun.position.set(-25, 40, 30); L.hemi.color.set(0x5a6aa8); L.hemi.groundColor.set(0x1a1d2e); L.hemi.intensity = 1.15; } }
function tintChar(c, k) { c.root.traverse(o => { if (o.material && o.material.color && !o.userData.keep) o.material.color.setScalar(0.93 * k); }); }
const YOU = { suit: '#e8553f', hoodie: true, shoe: '#2b2d33' };
const YOU_COLD = { suit: '#e8553f', hoodie: true, shoe: '#2b2d33', beanie: '#3a7bd5', scarf: '#ffd23a' };
function helmet(c) { const s = M(new THREE.SphereGeometry(c.h * 0.36, 32, 24), new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.22, roughness: 0.25, metalness: 0, envMap: envTex, envMapIntensity: 1.2, depthWrite: false }));
  s.position.y = c.h * 0.12; s.userData.keep = true; c.headPivot.add(s); const ring = M(new THREE.TorusGeometry(c.h * 0.24, c.h * 0.03, 10, 32), toon('#c9ccd4'), 0, -c.h * 0.12, 0); ring.rotation.x = Math.PI / 2; ring.userData.keep = true; c.headPivot.add(ring); ink(ring); return s; }
