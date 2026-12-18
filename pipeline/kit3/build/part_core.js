
// ================================================================ v2: rigged characters, dynamic cameras
const INK = '#15161a';
const S_ = Math.sin;

// ---------- keyframe interpolation (cubic Hermite, continuous velocity => constant motion)
function kf(t, k) {
  const n = k.length; if (t <= k[0][0]) return k[0][1]; if (t >= k[n - 1][0]) return k[n - 1][1];
  let i = 0; while (t > k[i + 1][0]) i++;
  const m = j => j === 0 ? (k[1][1] - k[0][1]) / (k[1][0] - k[0][0]) : j === n - 1 ? (k[n - 1][1] - k[n - 2][1]) / (k[n - 1][0] - k[n - 2][0]) : (k[j + 1][1] - k[j - 1][1]) / (k[j + 1][0] - k[j - 1][0]);
  const [t0, v0] = k[i], [t1, v1] = k[i + 1], h = t1 - t0, f = (t - t0) / h, f2 = f * f, f3 = f2 * f;
  return (2 * f3 - 3 * f2 + 1) * v0 + (f3 - 2 * f2 + f) * m(i) * h + (-2 * f3 + 3 * f2) * v1 + (f3 - f2) * m(i + 1) * h;
}
function setFov(cam, f) { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } }

function poseState(kind, t, ph) {
  const w = t + ph;
  const st = { la1: 0.3 + 0.07 * S_(w * 2.1), la2: 0.12 + 0.1 * S_(w * 2.1 + 0.6), ra1: 0.3 + 0.07 * S_(w * 2.3 + 1), ra2: 0.12 + 0.1 * S_(w * 2.3 + 1.6),
    l1: 0.06, l2: 0.02, r1: 0.06, r2: 0.02, bob: 0.015 * S_(w * 3.2), lean: 0.03 * S_(w * 1.3), sq: 0.018 * S_(w * 3.2 + 1), headTilt: 0.07 * S_(w * 1.7 + 0.5), nod: 0 };
  switch (kind) {
    case 'talk': st.ra1 = 0.5 + 0.35 * (0.5 + 0.5 * S_(w * 4)); st.ra2 = 0.9 + 0.8 * (0.5 + 0.5 * S_(w * 4 + 0.8)); st.la1 = 0.45 + 0.12 * S_(w * 2.6); st.nod = 0.02 * S_(w * 7); break;
    case 'float': st.la1 = 1.9 + 0.45 * S_(w * 1.7); st.la2 = 2.5 + 0.45 * S_(w * 1.9 + 1); st.ra1 = 1.7 + 0.45 * S_(w * 1.5 + 2); st.ra2 = 2.3 + 0.45 * S_(w * 2.1);
      st.l1 = 0.5 + 0.3 * S_(w * 1.4); st.l2 = -0.3 + 0.35 * S_(w * 1.8); st.r1 = 0.6 + 0.3 * S_(w * 1.6 + 1); st.r2 = -0.2 + 0.35 * S_(w * 1.3 + 2); st.bob = 0; st.headTilt = 0.15 * S_(w * 1.2); break;
    case 'floatwave': st.la1 = 1.8 + 0.3 * S_(w * 1.7); st.la2 = 2.4 + 0.3 * S_(w * 1.9); st.ra1 = 2.4; st.ra2 = 2.9 + 0.5 * S_(w * 9);
      st.l1 = 0.5 + 0.3 * S_(w * 1.4); st.l2 = -0.3 + 0.35 * S_(w * 1.8); st.r1 = 0.6 + 0.3 * S_(w * 1.6 + 1); st.r2 = -0.2 + 0.35 * S_(w * 1.3 + 2); st.bob = 0; break;
    case 'floatclip': st.la1 = 0.35; st.la2 = -1.25 + 0.05 * S_(w * 3); st.ra1 = 0.35; st.ra2 = -1.3 + 0.12 * S_(w * 6); st.prop = 'clip';
      st.l1 = 0.5 + 0.3 * S_(w * 1.4); st.l2 = -0.3 + 0.35 * S_(w * 1.8); st.r1 = 0.6 + 0.3 * S_(w * 1.6 + 1); st.r2 = -0.2 + 0.35 * S_(w * 1.3 + 2); st.bob = 0; break;
    case 'cheer': st.la1 = 2.5 + 0.22 * S_(w * 10); st.la2 = 2.9 + 0.35 * S_(w * 10 + 1); st.ra1 = 2.5 + 0.22 * S_(w * 10 + 2); st.ra2 = 2.9 + 0.35 * S_(w * 10 + 3);
      st.bob = 0.07 * Math.abs(S_(w * 6.5)); st.sq = 0.05 * S_(w * 13); st.headTilt = 0.12 * S_(w * 6.5); break;
    case 'point': st.ra1 = 2.45 + 0.06 * S_(w * 8); st.ra2 = 2.75 + 0.08 * S_(w * 8); st.la1 = 0.75; st.la2 = -0.9; st.lean = -0.05 + 0.02 * S_(w * 2); break;
    case 'hips': st.la1 = 0.75; st.la2 = -0.9; st.ra1 = 0.75; st.ra2 = -0.9; st.nod = 0.015 * S_(w * 5); break;
    case 'shrug': { const k = 0.5 + 0.5 * S_(w * 5); st.la1 = 0.9 + 0.3 * k; st.la2 = 2.0 + 0.3 * k; st.ra1 = 0.9 + 0.3 * k; st.ra2 = 2.0 + 0.3 * k; st.bob = 0.02 * k; break; }
    case 'mug': { const c = (w % 2.6) / 2.6; const sip = c > 0.55 ? S_((c - 0.55) / 0.45 * Math.PI) : 0; st.ra1 = 0.35 + 0.35 * sip; st.ra2 = -1.5 - 1.1 * sip; st.prop = 'mug'; st.headTilt -= 0.12 * sip; break; }
    case 'clip': st.la1 = 0.25; st.la2 = -1.25 + 0.05 * S_(w * 3); st.ra1 = 0.25; st.ra2 = -1.3 + 0.18 * S_(w * 8); st.prop = 'clip'; st.nod = 0.02 * S_(w * 4); break;
    case 'type': st.la1 = 0.55; st.la2 = -0.7 + 0.15 * S_(w * 15); st.ra1 = 0.55; st.ra2 = -0.7 + 0.15 * S_(w * 13 + 1); st.nod = 0.012 * S_(w * 9); break;
    case 'frozen': Object.assign(st, { la1: 1.0, la2: 1.9, ra1: 1.0, ra2: 1.9, bob: 0, lean: 0, sq: 0, headTilt: -0.05, nod: 0 }); break;
    case 'reach': st.la1 = 1.5 + 0.15 * S_(w * 12); st.la2 = 1.9 + 0.25 * S_(w * 14); st.ra1 = 1.5 + 0.15 * S_(w * 12 + 2); st.ra2 = 1.9 + 0.25 * S_(w * 14 + 1); st.lean = 0.06 * S_(w * 6); st.bob = 0.03 * S_(w * 9); break;
    case 'accuse': st.ra1 = 1.45 + 0.05 * S_(w * 3); st.ra2 = 1.5 + 0.08 * S_(w * 11); st.la1 = 0.75; st.la2 = -0.9; st.lean = 0.07; st.nod = 0.02 * S_(w * 8); break;
    case 'swear': st.ra1 = 2.2; st.ra2 = 3.05 + 0.04 * S_(w * 3); st.la1 = 0.45; st.la2 = -1.45; st.prop = 'sign'; st.bob = 0.01 * S_(w * 3); break;
    case 'eat': { const c = (w % 2.2) / 2.2; const bite = c > 0.5 ? S_((c - 0.5) / 0.5 * Math.PI) : 0; st.ra1 = 0.4 + 0.4 * bite; st.ra2 = -1.4 - 1.1 * bite; st.prop = 'pouch'; st.headTilt -= 0.1 * bite; break; }
    case 'relax': st.la1 = 2.6; st.la2 = -2.25 + 0.05 * S_(w * 2); st.ra1 = 2.6; st.ra2 = -2.25 + 0.05 * S_(w * 2 + 1); st.headTilt = 0.12 + 0.05 * S_(w * 1.5); break;
    case 'belly': st.la1 = 0.45; st.la2 = -1.3; st.ra1 = 0.45; st.ra2 = -1.3; st.bob = 0.05 * Math.abs(S_(w * 9)); st.headTilt = 0.15 * S_(w * 9); st.sq = 0.04 * S_(w * 18); break;
    case 'napkin': st.ra1 = 1.35 + 0.08 * S_(w * 5); st.ra2 = 1.55 + 0.1 * S_(w * 6); st.prop = 'napkin'; st.wv = w * 9; st.la1 = 0.5; break;
    case 'scratch': st.ra1 = 2.55; st.ra2 = -2.5 + 0.18 * S_(w * 16); st.la1 = 0.75; st.la2 = -0.9; st.headTilt = 0.12; break;
    case 'walk': { const p = w * 8; st.l1 = 0.3 * S_(p); st.l2 = 0.3 * S_(p) - 0.25 * Math.max(0, S_(p)); st.r1 = -0.3 * S_(p); st.r2 = -0.3 * S_(p) - 0.25 * Math.max(0, -S_(p));
      st.la1 = 0.3 + 0.3 * S_(p); st.la2 = st.la1 - 0.35; st.ra1 = 0.3 - 0.3 * S_(p); st.ra2 = st.ra1 - 0.35; st.bob = 0.035 * Math.abs(Math.cos(p)); st.lean = 0.04 * S_(p); break; }
  }
  return st;
}
const blinking = (t, offs) => ((t + offs) % 2.9) < 0.1;
function makeChar(o, h = 1.6) {
  const bc = document.createElement('canvas'); bc.width = 512; bc.height = 768; const bg = bc.getContext('2d');
  const bodyTex = new THREE.CanvasTexture(bc); bodyTex.colorSpace = THREE.SRGBColorSpace;
  const heads = {};
  const headTex = (e, k = 0) => heads[e + '|' + k] || (heads[e + '|' + k] = canvasTex(512, 384, g => drawHead(g, o, e, k)));
  const mk = map => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(0.93, 0.93, 0.93), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
  const dm = map => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 });
  const w = h * 512 / 768;
  const body = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mk(bodyTex)); body.position.y = h / 2; body.castShadow = true; body.customDepthMaterial = dm(bodyTex);
  const h0 = headTex('neutral');
  const head = new THREE.Mesh(new THREE.PlaneGeometry(w, h / 2), mk(h0)); head.castShadow = true; head.customDepthMaterial = dm(h0);
  const neckY = h * (768 - 340) / 768;
  const headPivot = new THREE.Group(); headPivot.position.set(0, neckY, 0.006); head.position.y = h * (340 - 192) / 768; headPivot.add(head);
  const root = new THREE.Group(); root.add(body, headPivot);
  const group = new THREE.Group(); group.add(root);
  let curE = 'neutral|0';
  return { group, root, h, o, kind: 'idle', expr: 'neutral', ph: Math.random() * 10, spin: 0,
    setExpr(e, k = 0) { const key = e + '|' + k; if (key === curE) return; curE = key; const tx = headTex(e, k); head.material.map = tx; head.customDepthMaterial.map = tx; },
    update(t, cam) {
      group.getWorldPosition(_v); group.rotation.y = Math.atan2(cam.position.x - _v.x, cam.position.z - _v.z);
      const st = poseState(this.kind, t, this.ph);
      if (this.floating && this.kind !== 'frozen') { const w = t + this.ph; st.l1 = 0.5 + 0.3 * S_(w * 1.4); st.l2 = -0.3 + 0.35 * S_(w * 1.8); st.r1 = 0.6 + 0.3 * S_(w * 1.6 + 1); st.r2 = -0.2 + 0.35 * S_(w * 1.3 + 2); st.bob = 0; }
      drawBody(bg, o, st); bodyTex.needsUpdate = true;
      root.position.y = st.bob * h; root.rotation.z = st.lean + this.spin; root.scale.set(1 - st.sq * 0.6, 1 + st.sq, 1);
      headPivot.rotation.z = st.headTilt; head.position.y = h * (340 - 192) / 768 + st.nod * h;
      const talk = this.talking ? talkLevel(t, this.talkOffset || 0) : 0;
      this.setExpr(blinking(t, this.ph) && !['laugh', 'grin', 'wow', 'nervous', 'scream', 'disgust', 'sideeye'].includes(this.expr) && this.kind !== 'frozen' ? 'blink' : this.expr, talk);
    } };
}
const _v = new THREE.Vector3();

// ---------- improved LM with crew in the windows
function lmTextures() {
  const desc = canvasTex(512, 256, (g, w, h) => { const R = rng(41);
    for (let i = 0; i < 8; i++) { const x = i * w / 8; const k = R(); g.fillStyle = k < 0.55 ? '#d9a43a' : k < 0.8 ? '#1c1c1e' : '#c9ccd1'; g.fillRect(x, 0, w / 8, h);
      for (let j = 0; j < 40; j++) { g.fillStyle = `rgba(${k < 0.55 ? '255,220,140' : '255,255,255'},${R() * 0.18})`; g.fillRect(x + R() * w / 8, R() * h, 6 + R() * 30, 2 + R() * 10); } }
    g.strokeStyle = '#6b4a12'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, h); g.stroke(); } });
  const asc = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#b9bdc3'; g.fillRect(0, 0, w, h); const R = rng(8);
    for (let i = 0; i < 14; i++) { g.fillStyle = R() < 0.5 ? '#2a2b2f' : '#9ea3aa'; g.fillRect(R() * w, R() * h, 40 + R() * 120, 20 + R() * 70); }
    g.strokeStyle = '#6e737a'; g.lineWidth = 2; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } });
  return { desc, asc };
}
const LMT = lmTextures();
function makeLM2(crew) {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ map: LMT.desc, metalness: 1, roughness: 0.33, bumpMap: foilBump, bumpScale: 2.5, envMap: envTex, envMapIntensity: 0.7 });
  const grey = new THREE.MeshStandardMaterial({ map: LMT.asc, metalness: 0.4, roughness: 0.5, envMap: envTex, envMapIntensity: 0.45 });
  const plain = new THREE.MeshStandardMaterial({ color: 0xb8bcc2, metalness: 0.5, roughness: 0.45, envMap: envTex, envMapIntensity: 0.45 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1a1b1e, metalness: 0.5, roughness: 0.3, envMap: envTex });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.95, 8), gold));
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 8; const top = new THREE.Vector3(Math.cos(a) * 1.15, 0.2, Math.sin(a) * 1.15), foot = new THREE.Vector3(Math.cos(a) * 2.1, -1.55, Math.sin(a) * 2.1);
    const len = top.distanceTo(foot); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, len), plain); leg.position.copy(top).add(foot).multiplyScalar(0.5); leg.lookAt(foot); leg.rotateX(Math.PI / 2); g.add(leg);
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0), plain); brace.position.set(Math.cos(a) * 1.55, -0.6, Math.sin(a) * 1.55); brace.rotation.set(0, -a, 0.9); g.add(brace);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.08, 20), plain); pad.position.copy(foot); g.add(pad); }
  const as = new THREE.Group(); as.position.y = 1.05; g.add(as);
  as.add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.15, 1.45), grey));
  const front = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.15, 6, 1, false, -Math.PI / 2, Math.PI), grey); front.position.z = 0.72; front.scale.z = 0.5; as.add(front);
  // RCS quads
  for (const [x, z] of [[-0.95, 0.85], [0.95, 0.85], [-0.95, -0.8], [0.95, -0.8]]) { const q = new THREE.Group(); q.position.set(x, 0.35, z);
    q.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), plain)); for (const d of [[0.18, 0, 0], [0, 0.18, 0], [0, -0.18, 0], [0, 0, 0.18 * Math.sign(z)]]) { const n = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 10), dark); n.position.set(...d); n.lookAt(d[0] * 9, d[1] * 9, d[2] * 9); n.rotateX(Math.PI / 2); q.add(n); } as.add(q); }
  const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.3, 24), plain); hatch.position.y = 0.72; as.add(hatch);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0), plain); boom.position.set(0.6, 0.9, -0.4); boom.rotation.z = -0.6; as.add(boom);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 10, 0, Math.PI * 2, 0, 1.0), new THREE.MeshStandardMaterial({ color: 0xeeeeee, metalness: 0.3, roughness: 0.4, side: THREE.DoubleSide })); dish.position.set(0.95, 1.35, -0.4); dish.rotation.z = -1.0; as.add(dish);
  const radar = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.12), dark); radar.position.set(0, 0.62, 0.95); radar.rotation.x = -0.6; as.add(radar);
  // ladder on front leg
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.03), plain); r.position.set(0.82, -0.3 - i * 0.2, 1.75 + i * 0.07); r.rotation.y = -Math.PI / 8; g.add(r); }
  // windows with crew faces
  const wins = [];
  crew.forEach((c, i) => { const sx = i ? 1 : -1;
    const tx = canvasTex(256, 256, () => {}); const mesh = new THREE.Mesh(new THREE.CircleGeometry(0.27, 3), new THREE.MeshBasicMaterial({ map: tx, color: new THREE.Color(0.95, 0.95, 0.95) }));
    mesh.position.set(sx * 0.36, 0.24, 1.095); mesh.rotation.z = sx > 0 ? Math.PI / 2 : -Math.PI / 6; as.add(mesh);
    const rimG = new THREE.Mesh(new THREE.RingGeometry(0.27, 0.32, 3), dark); rimG.position.copy(mesh.position); rimG.position.z += 0.003; rimG.rotation.z = mesh.rotation.z; as.add(rimG);
    wins.push({ tx, c, rot: mesh.rotation.z }); });
  const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(0.2 + 0.25 * t * t, -t * 0.55)); }
  const bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8, roughness: 0.4, side: THREE.DoubleSide })); bell.position.y = -0.47; g.add(bell);
  g.userData.drawWindows = (t) => { for (const w of wins) { const g2 = w.tx.userData.g; g2.setTransform(1, 0, 0, 1, 0, 0);
      const gr = g2.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#26324a'); gr.addColorStop(1, '#0b0f18'); g2.fillStyle = gr; g2.fillRect(0, 0, 256, 256);
      g2.save(); g2.translate(128, 128); g2.rotate(w.rot); // counter-rotate so faces stay upright
      g2.translate(6 * S_(t * 3 + w.c.ph), 14 + 5 * S_(t * 4.3 + w.c.ph)); g2.rotate(0.08 * S_(t * 2.5 + w.c.ph)); g2.scale(0.5, 0.5); g2.translate(-256, -190);
      drawHead(g2, w.c, blinking(t, w.c.ph) ? 'blink' : w.c.expr); g2.restore();
      g2.fillStyle = 'rgba(255,255,255,0.12)'; g2.beginPath(); g2.moveTo(0, 60); g2.lineTo(80, 0); g2.lineTo(120, 0); g2.lineTo(0, 110); g2.fill(); w.tx.needsUpdate = true; } };
  return g;
}

// ================================================================ SHOT 1 — Earth orbit, ship heads for the Moon (orbiting camera, rush into CM)
function makeSIVB() {
  const g = new THREE.Group();
  const tex = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#eceef0'; c.fillRect(0, 0, w, h); c.fillStyle = '#18191c'; for (let i = 0; i < 4; i++) { c.fillRect(i * w / 4, h * 0.6, w / 8, h * 0.4); c.fillRect(i * w / 4 + w / 8, 0, w / 8, h * 0.15); }
    c.fillStyle = '#c8202e'; c.font = 'bold 40px sans-serif'; c.fillText('U S A', w * 0.3, h * 0.42); });
  const m = new THREE.MeshStandardMaterial({ map: tex, metalness: 0.3, roughness: 0.45, envMap: envTex });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 5.5, 48, 1, true), m); body.rotation.x = Math.PI / 2; g.add(body);
  const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(0.4 + 0.5 * t * t, -t * 1.3)); }
  const bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshStandardMaterial({ color: 0x333336, metalness: 0.8, roughness: 0.4, side: THREE.DoubleSide })); bell.rotation.x = Math.PI / 2; bell.position.z = -2.75; g.add(bell);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.4, roughness: 0.5, side: THREE.DoubleSide }));
    const a = i * Math.PI / 2; p.position.set(Math.cos(a) * 1.7, Math.sin(a) * 1.7, 3.5); p.rotation.set(0, 0, a); p.rotateY(Math.PI / 2); p.rotateX(0.6); g.add(p); }
  return g;
}
function shot1() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0);
  const camera = new THREE.PerspectiveCamera(46, RW / RH, 0.1, 3000);
  sky(scene, 3);
  const sun = new THREE.DirectionalLight(0xfff4e6, 2.4); sun.position.set(10, 6, -3); scene.add(sun);
  scene.add(new THREE.AmbientLight(0x223355, 0.15));
  const earth = makeEarth(42); earth.position.set(0, -52, -10); earth.rotation.z = 0.3; scene.add(earth);
  earth.children[2].material.uniforms.sunDir.value.set(10, 6, -3).normalize();
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 64, 32), new THREE.MeshStandardMaterial({ map: moonTex, bumpMap: moonTex, bumpScale: 1.5, roughness: 1 })); moon.position.set(-14, 16, 230); scene.add(moon);
  const ship = new THREE.Group(); ship.add(makeCSM());
  const lm = makeLM2([]); lm.scale.setScalar(0.62); lm.rotation.x = -Math.PI / 2; lm.position.z = 3.45; ship.add(lm);
  const glow = glowSprite(0x9fd0ff, 1.0, 1.8); glow.position.z = -2.8; ship.add(glow);
  scene.add(ship);
  const s4b = makeSIVB(); scene.add(s4b);
  // ice particles venting
  const N = 140, R = rng(12), pp = new Float32Array(N * 3), vel = []; for (let i = 0; i < N; i++) { pp.set([(R() - 0.5) * 2, (R() - 0.5) * 2, -2 - R() * 6], i * 3); vel.push([(R() - 0.5) * 1.5, (R() - 0.5) * 1.5, -0.5 - R() * 2]); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const ice = new THREE.Points(pg, new THREE.PointsMaterial({ size: 5 * SCALE, sizeAttenuation: false, map: dotTex, color: new THREE.Color(1.6, 1.8, 2.2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(ice);
  const base = pp.slice();
  return { scene, camera, bloom: [0.6, 0.5, 1.6], update(t) {
    earth.userData.e.rotation.y = 0.8 + t * 0.03; earth.userData.c.rotation.y = 0.8 + t * 0.045;
    ship.position.set(0, 0, t * 1.6); ship.rotation.z = 0.15 * t;
    s4b.position.set(-2.5 - t * 0.6, -1.4 - t * 0.3, -11 + t * 0.4); s4b.rotation.set(0.25 + t * 0.35, 0.3 + t * 0.2, t * 0.3);
    for (let i = 0; i < N; i++) { pos3(pp, i, base, vel[i], t, ship.position.z); } pg.attributes.position.needsUpdate = true;
    glow.material.opacity = 0.8 + 0.2 * S_(t * 40);
    const c = new THREE.Vector3(0, 0, ship.position.z + 1.4);
    const th = kf(t, [[0, 2.7], [0.8, 2.0], [1.64, 1.15]]), R2 = kf(t, [[0, 24], [0.7, 17], [1.25, 11], [1.64, 3.0]]), hh = kf(t, [[0, 6], [0.8, 3.5], [1.64, 0.6]]);
    camera.position.set(c.x + S_(th) * R2, c.y + hh, c.z + Math.cos(th) * R2);
    camera.lookAt(c.x, c.y - kf(t, [[0, 1.5], [1.64, 0]]), c.z + kf(t, [[0, 0], [1.64, 0.8]]));
    camera.rotateZ(kf(t, [[0, 0.08], [1.64, -0.1]]));
    setFov(camera, kf(t, [[0, 48], [1.64, 40]]));
  } };
}
function pos3(pp, i, base, v, t, z0) { pp[i * 3] = base[i * 3] + v[0] * t; pp[i * 3 + 1] = base[i * 3 + 1] + v[1] * t; pp[i * 3 + 2] = base[i * 3 + 2] + v[2] * t + z0; }

// ================================================================ SHOT 2 — capsule interior, crew floating, props drifting
function cabinMaterial() {
  const panelMap = canvasTex(1024, 768, (g, w, h) => { g.fillStyle = '#2a2f37'; g.fillRect(0, 0, w, h); const R = rng(9);
    for (let py = 0; py < 4; py++) for (let px = 0; px < 5; px++) { const x = px * w / 5 + 6, y = py * h / 4 + 6, pw = w / 5 - 12, ph = h / 4 - 12;
      g.fillStyle = (px + py) % 2 ? '#323843' : '#2d323b'; g.fillRect(x, y, pw, ph); g.strokeStyle = '#15181d'; g.lineWidth = 4; g.strokeRect(x, y, pw, ph);
      g.strokeStyle = '#47505d'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + pw, y + 2); g.stroke();
      const kind = R();
      if (kind < 0.45) { for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const sx = x + 18 + i * (pw - 30) / 6, sy = y + 40 + r * 70; g.fillStyle = '#16181c'; g.beginPath(); g.arc(sx + 6, sy + 20, 9, 0, 7); g.fill(); g.fillStyle = '#e8e8e8'; g.fillRect(sx + 3, sy, 6, 20); } }
      else if (kind < 0.8) { for (let i = 0; i < 2; i++) { const cx = x + pw * (0.3 + 0.4 * i), cy = y + ph * 0.5; g.fillStyle = '#0f1013'; g.beginPath(); g.arc(cx, cy, 34, 0, 7); g.fill(); g.strokeStyle = '#ddd'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 28, Math.PI * 0.8, Math.PI * 2.2); g.stroke(); g.strokeStyle = '#ff9a3c'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 22 * Math.cos(R() * 6), cy + 22 * Math.sin(R() * 6)); g.stroke(); } }
      else { g.fillStyle = '#121418'; g.fillRect(x + 20, y + 25, pw - 40, ph - 50); }
      g.fillStyle = '#9aa3ae'; g.font = 'bold 14px sans-serif'; g.fillText(['RCS', 'SPS', 'EPS', 'ECS', 'G&N', 'COMM'][Math.floor(R() * 6)], x + 10, y + ph - 10); } });
  const emis = canvasTex(1024, 768, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const R = rng(9);
    for (let i = 0; i < 70; i++) { g.fillStyle = ['#ff3b3b', '#3bff7a', '#ffc23b', '#6ab8ff'][Math.floor(R() * 4)]; g.beginPath(); g.arc(R() * w, R() * h, 5, 0, 7); g.fill(); } });
  return new THREE.MeshStandardMaterial({ map: panelMap, emissiveMap: emis, emissive: 0xffffff, emissiveIntensity: 2.2, roughness: 0.65, metalness: 0.25 });
}
function shot2() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x07080b);
  scene.environment = envTex; scene.environmentIntensity = 0.25;
  const camera = new THREE.PerspectiveCamera(70, RW / RH, 0.05, 100);
  const wallMat = cabinMaterial(); const RAD = 3.1, WH = 4.8, side = 2 * RAD * Math.tan(Math.PI / 8);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; const p = new THREE.Mesh(new THREE.PlaneGeometry(side + 0.02, WH), wallMat); p.position.set(S_(a) * RAD, 1.4, Math.cos(a) * RAD); p.lookAt(0, 1.4, 0); p.receiveShadow = true; scene.add(p); }
  const oct = new THREE.CircleGeometry(RAD / Math.cos(Math.PI / 8), 8);
  const ceil = new THREE.Mesh(oct, new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.8 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.8; scene.add(ceil);
  const floor = new THREE.Mesh(oct, new THREE.MeshStandardMaterial({ color: 0x23262c, roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.0; floor.receiveShadow = true; scene.add(floor);
  // ceiling light panels
  for (const [x, z] of [[-0.9, -0.6], [0.9, -0.6], [0, 0.9]]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.25), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.1, 1.9) })); l.rotation.x = Math.PI / 2; l.position.set(x, 3.78, z); scene.add(l); }
  // cables & handrails
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1d, roughness: 0.6 });
  for (let i = 0; i < 5; i++) { const a0 = i * 1.3; const pts = [new THREE.Vector3(S_(a0) * 2.9, 3.7, Math.cos(a0) * 2.9), new THREE.Vector3(S_(a0 + 0.3) * 2.2, 3.1 - 0.2 * i % 0.5, Math.cos(a0 + 0.3) * 2.2), new THREE.Vector3(S_(a0 + 0.7) * 2.9, 3.6, Math.cos(a0 + 0.7) * 2.9)];
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.025, 6), cableMat)); }
  const railMat = new THREE.MeshStandardMaterial({ color: 0xb0b4ba, metalness: 0.9, roughness: 0.3 });
  for (let i = 0; i < 8; i += 2) { const a = i * Math.PI / 4 + Math.PI / 8; const r = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.2), railMat); r.position.set(S_(a) * 2.75, 0.4, Math.cos(a) * 2.75); r.rotation.set(0, a, Math.PI / 2); scene.add(r); }
  // window with Earth
  const winTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.7})`; g.fillRect(R() * w, R() * h, 2, 2); }
    const gr = g.createRadialGradient(330, 380, 40, 300, 420, 260); gr.addColorStop(0, '#9fd3ff'); gr.addColorStop(0.5, '#2f6fc2'); gr.addColorStop(1, '#0a1f45'); g.fillStyle = gr; g.beginPath(); g.arc(300, 470, 250, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(160 + R() * 280, 290 + R() * 150, 30 + R() * 50, 8 + R() * 10, R() - 0.5, 0, 7); g.fill(); } });
  const wa = Math.PI + Math.PI / 4, wpos = new THREE.Vector3(S_(wa) * (RAD - 0.06), 2.3, Math.cos(wa) * (RAD - 0.06));
  const win = new THREE.Mesh(new THREE.CircleGeometry(0.5, 48), new THREE.MeshBasicMaterial({ map: winTex, color: new THREE.Color(1.3, 1.3, 1.3) })); win.position.copy(wpos); win.lookAt(0, 2.3, 0); scene.add(win);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.07, 16, 48), railMat); frame.position.copy(wpos); frame.lookAt(0, 2.3, 0); scene.add(frame);
  // monitor
  const scr = canvasTex(512, 300, () => {}); const sg = scr.userData.g;
  function drawScreen(t) { sg.fillStyle = '#04140f'; sg.fillRect(0, 0, 512, 300); sg.strokeStyle = '#1f8f5f'; sg.lineWidth = 2; sg.strokeRect(8, 8, 496, 284);
    const pulse = t > 3.75 ? 1 + 0.12 * Math.max(0, 1 - (t - 3.75) / 0.2) : 1;
    sg.save(); sg.translate(256, 92); sg.scale(pulse, pulse); sg.fillStyle = '#4dffa6'; sg.font = '700 74px Fredoka'; sg.textAlign = 'center'; sg.fillText('APOLLO 10', 0, 18); sg.restore();
    sg.textAlign = 'center'; sg.fillStyle = '#4dffa6'; sg.font = 'bold 30px monospace'; const s = Math.floor(4 + t * 2) % 60; sg.fillText(`MET 076:15:${String(s).padStart(2, '0')}`, 256, 165);
    sg.strokeStyle = '#4dffa6'; sg.lineWidth = 3; sg.beginPath(); for (let x = 30; x < 482; x += 4) { const y = 235 + 22 * S_(x / 30 + t * 4) * S_(x / 90); x === 30 ? sg.moveTo(x, y) : sg.lineTo(x, y); } sg.stroke();
    sg.font = 'bold 18px monospace'; sg.fillText('TRANSLUNAR COAST  ●  ALL SYSTEMS GO', 256, 285); scr.needsUpdate = true; }
  const mon = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.92, 0.12), new THREE.MeshStandardMaterial({ color: 0x16181c, metalness: 0.5, roughness: 0.4 })); mon.position.set(0.3, 2.65, -2.95); scene.add(mon);
  const monS = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.8), new THREE.MeshBasicMaterial({ map: scr, color: new THREE.Color(1.5, 1.5, 1.5) })); monS.position.set(0.3, 2.65, -2.885); scene.add(monS);
  // couches
  const couchMat = new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.9 });
  for (const x of [-0.85, 0, 0.85]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.35, 1.0), couchMat); c.position.set(x, -0.82, -1.6); c.castShadow = c.receiveShadow = true; scene.add(c);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.8, 0.15), couchMat); bk.position.set(x, -0.45, -2.1); bk.rotation.x = -0.3; scene.add(bk); }
  // floating props
  const props = [];
  const addProp = (mesh, p, v, w) => { mesh.castShadow = true; scene.add(mesh); props.push({ mesh, p: new THREE.Vector3(...p), v: new THREE.Vector3(...v), w: new THREE.Vector3(...w) }); };
  addProp(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 8), new THREE.MeshStandardMaterial({ color: 0x2255cc, roughness: 0.4 })), [0.55, 2.0, 0.2], [-0.05, 0.03, 0.02], [1.2, 0.4, 2.0]);
  const clipT = canvasTex(128, 160, g => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, 128, 160); g.fillStyle = '#333'; g.font = 'bold 12px sans-serif'; g.fillText('CHECKLIST', 18, 20); for (let i = 0; i < 9; i++) g.fillRect(14, 34 + i * 13, 60 + (i * 37) % 40, 3); });
  addProp(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.38), new THREE.MeshStandardMaterial({ map: clipT, side: THREE.DoubleSide, roughness: 0.8 })), [-1.35, 1.9, 0.0], [0.04, -0.02, 0], [0.3, 0.8, 0.5]);
  const foodT = canvasTex(128, 160, g => { g.fillStyle = '#d8d2c0'; g.fillRect(0, 0, 128, 160); g.fillStyle = '#c0392b'; g.fillRect(0, 50, 128, 40); g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.fillText('FOOD', 34, 78); });
  addProp(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.05), new THREE.MeshStandardMaterial({ map: foodT, roughness: 0.6 })), [-0.45, 2.35, 0.35], [0.03, -0.04, 0], [0.5, 1.3, 0.2]);
  const fl = new THREE.Group(); fl.add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.3, 12), new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.4 }))); const fg = glowSprite(0xfff2c0, 0.35, 2.2); fg.position.y = 0.17; fl.add(fg);
  addProp(fl, [1.4, 1.6, 0.1], [-0.06, 0.02, 0], [0.2, 0.2, 1.5]);
  const cam2 = new THREE.Group(); cam2.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.16), new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.8, roughness: 0.3 }))); const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 16), new THREE.MeshStandardMaterial({ color: 0x111111 })); lens.rotation.x = Math.PI / 2; lens.position.z = 0.12; cam2.add(lens);
  addProp(cam2, [0.95, 2.5, -0.2], [-0.03, -0.03, 0.02], [0.7, 0.9, 0.3]);
  const waterM = new THREE.MeshStandardMaterial({ color: 0xa8dcff, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.75, envMap: envTex, envMapIntensity: 2 });
  for (let i = 0; i < 7; i++) { const r = 0.03 + 0.03 * ((i * 7) % 3); addProp(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), waterM), [-0.2 + i * 0.12, 1.85 + 0.1 * S_(i * 2), 0.45 - i * 0.05], [0.02 * S_(i), 0.03 * Math.cos(i * 3), 0], [0, 0, 0]); }
  // crew
  const crew = [
    makeChar({ suit: '#d8443b', tag: 'CDR', cap: '#24346e' }),
    makeChar({ suit: '#f2c230', tag: 'LMP', hair: '#8a5a2b' }),
    makeChar({ suit: '#7b4fc4', tag: 'CMP', hair: '#5a3a1e' })];
  crew[0].kind = 'float'; crew[0].expr = 'smug'; crew[1].kind = 'floatwave'; crew[1].expr = 'grin'; crew[2].kind = 'floatclip'; crew[2].expr = 'focus';
  const base = [[-0.85, 0.1, -0.75], [0.02, 0.35, -0.4], [0.88, 0.0, -0.8]];
  crew.forEach(c => scene.add(c.group));
  // lights
  const key = new THREE.SpotLight(0xfff0dc, 45, 20, 0.8, 0.6, 1.4); key.position.set(0.4, 3.4, 2.0); key.target.position.set(0, 0.9, -1.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; scene.add(key, key.target);
  const rim = new THREE.PointLight(0x4f8cff, 7, 8); rim.position.set(-1.8, 2.6, -1.2); scene.add(rim);
  const warm = new THREE.PointLight(0xff9a50, 4, 6); warm.position.set(1.9, 0.3, 0.4); scene.add(warm);
  scene.add(new THREE.AmbientLight(0x404858, 0.55));
  const T0 = 1.64;
  const parts = { crew, props, base, key, rim, warm, monS, wpos, RAD, wallMat };
  return { scene, camera, parts, bloom: [0.55, 0.45, 1.1], update(t) {
    const lt = t - T0;
    drawScreen(t);
    for (const p of props) { p.mesh.position.copy(p.p).addScaledVector(p.v, lt * 4); p.mesh.rotation.set(p.w.x * lt + 0.5, p.w.y * lt + 1, p.w.z * lt); }
    crew.forEach((c, i) => { const [x, y, z] = base[i]; c.group.position.set(x + 0.05 * S_(t * 0.9 + i * 2), y + 0.09 * S_(t * 1.5 + i * 1.7), z); });
    crew[0].spin = -0.15 + lt * 1.4; // slow zero-g somersault
    if (t > 3.6) { crew[1].expr = 'laugh'; crew[2].expr = 'smile'; crew[2].kind = 'floatwave'; crew[0].expr = 'confident'; }
    // camera: starts tight on LMP's face, orbits & pulls back, punches up to the monitor, then whips down
    const c = new THREE.Vector3(0, 1.3, -0.6);
    const th = kf(t, [[1.64, 0.55], [2.6, 0.1], [3.5, -0.45], [4.55, -0.2]]);
    const R = kf(t, [[1.64, 0.9], [2.4, 1.8], [3.3, 2.45], [3.9, 2.0], [4.55, 1.7]]);
    const hh = kf(t, [[1.64, 0.15], [3.3, 0.35], [3.9, 0.7], [4.55, 0.4]]);
    camera.position.set(c.x + S_(th) * R, c.y + hh, c.z + Math.cos(th) * R);
    const look = new THREE.Vector3(kf(t, [[1.64, 0.02], [3.3, 0], [3.95, 0.3], [4.25, 0.3], [4.55, 0]]), kf(t, [[1.64, 1.6], [3.0, 1.35], [3.95, 2.6], [4.25, 2.5], [4.55, 0.2]]), kf(t, [[1.64, -0.4], [3.3, -0.7], [3.95, -2.9], [4.25, -2.9], [4.55, -1.0]]));
    camera.lookAt(look); camera.rotateZ(0.05 * S_(t * 1.3));
    setFov(camera, kf(t, [[1.64, 72], [3.3, 74], [3.95, 58], [4.3, 60], [4.55, 72]]));
    crew.forEach(ch => ch.update(t, camera));
  } };
}

// ================================================================ SHOT 3 — mission control, crowd, crane down, orbit, push into the screen
function shot3(mode = 'main') {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0c14);
  scene.environment = envTex; scene.environmentIntensity = 0.3;
  const camera = new THREE.PerspectiveCamera(62, RW / RH, 0.05, 100);
  const carpet = pixelTex(256, 256, (x, y, p) => { const n = hash(x, y, 3), m = fbm(x / 20, y / 20, 2, 3); p[0] = 38 + 25 * n + 10 * m; p[1] = 46 + 25 * n + 10 * m; p[2] = 105 + 40 * n + 20 * m; }, { repeat: [10, 10] });
  const carpetM = new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.95 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), carpetM); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const plat = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 3), carpetM); plat.position.set(0, 0.2, -4.6); plat.receiveShadow = true; scene.add(plat);
  const wallT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#1c2130'; g.fillRect(0, 0, w, h); g.strokeStyle = '#141824'; g.lineWidth = 3; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, { repeat: [6, 2] });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 10), new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.8 })); wall.position.set(0, 5, -6.5); wall.receiveShadow = true; scene.add(wall);
  for (const sx of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.8 })); sw.position.set(sx * 7, 5, 0); sw.rotation.y = -sx * Math.PI / 2; scene.add(sw); }
  const ceilM = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshStandardMaterial({ color: 0x151822, roughness: 0.9 })); ceilM.rotation.x = Math.PI / 2; ceilM.position.y = 7; scene.add(ceilM);
  // big wall screen
  const big = canvasTex(1024, 640, () => {}); const bg = big.userData.g;
  function drawBig(t) {
    if (mode === 'tape') { // transcript typing out
      bg.fillStyle = '#0b1120'; bg.fillRect(0, 0, 1024, 640);
      bg.fillStyle = (Math.floor(t * 2) % 2) ? '#ff3b30' : '#7a1d18'; bg.beginPath(); bg.arc(50, 52, 16, 0, 7); bg.fill();
      bg.fillStyle = '#ffb43a'; bg.font = 'bold 32px monospace'; bg.textAlign = 'left'; bg.fillText('REC   APOLLO 10  ◆  VOICE TRANSCRIPT', 80, 63);
      const lines = [['CDR', 'WHO DID THIS?'], ['LMP', "WASN'T ME."], ['CMP', "DEFINITELY WASN'T ME."], ['CDR', 'GIVE ME A NAPKIN. QUICK!']];
      let budget = Math.max(0, (t - 40.45) * 26);
      lines.forEach(([who, txt], i) => { const full = who + ':  ' + txt; const n = Math.min(full.length, Math.floor(budget)); budget -= full.length + 4; if (n <= 0) return;
        bg.fillStyle = i % 2 ? '#6ad8ff' : '#ffffff'; bg.font = 'bold 44px monospace'; bg.fillText(full.slice(0, n) + (n < full.length && Math.floor(t * 6) % 2 ? '█' : ''), 60, 170 + i * 110); });
      big.needsUpdate = true; return; }
    bg.fillStyle = '#0b1120'; bg.fillRect(0, 0, 1024, 640);
    bg.strokeStyle = '#1d2a48'; bg.lineWidth = 1; for (let x = 0; x < 1024; x += 48) { bg.beginPath(); bg.moveTo(x, 0); bg.lineTo(x, 640); bg.stroke(); } for (let y = 0; y < 640; y += 48) { bg.beginPath(); bg.moveTo(0, y); bg.lineTo(1024, y); bg.stroke(); }
    bg.fillStyle = '#ffb43a'; bg.font = 'bold 30px monospace'; bg.textAlign = 'left'; bg.fillText('APOLLO 10  ◆  FLIGHT DIRECTOR', 30, 50); bg.textAlign = 'right'; bg.fillText('MSG 0518', 994, 50);
    bg.textAlign = 'center';
    if (t < 6.2) { bg.fillStyle = '#6ad8ff'; bg.font = '700 70px Fredoka'; bg.fillText('MISSION OBJECTIVE:', 512, 260);
      if (Math.floor(t * 4) % 2 === 0) { bg.fillStyle = '#ffffff'; bg.font = '700 150px Fredoka'; bg.fillText('? ? ?', 512, 450); } }
    else if (t < 7.35) { const age = t - 6.2, s = 1 + 0.5 * Math.max(0, 1 - age / 0.15);
      bg.fillStyle = '#c8202e'; bg.fillRect(40, 170, 944, 300);
      bg.fillStyle = '#ffd23a'; const sh = (t * 200) % 60; for (let x = -60 + sh; x < 1084; x += 60) { for (const yy of [170, 445]) { bg.beginPath(); bg.moveTo(x, yy); bg.lineTo(x + 30, yy); bg.lineTo(x + 10, yy + 25); bg.lineTo(x - 20, yy + 25); bg.closePath(); bg.fill(); } }
      bg.save(); bg.translate(512, 330); bg.scale(s, s); bg.fillStyle = '#ffffff'; bg.font = '700 118px Fredoka'; bg.fillText('DRESS', 0, -10); bg.fillText('REHEARSAL', 0, 100); bg.restore();
      bg.fillStyle = '#ffb43a'; bg.font = 'bold 34px monospace'; bg.fillText('LUNAR LANDING  —  PRACTICE RUN', 512, 560); }
    else { // trajectory graphic the camera pushes into
      const k = clamp((t - 7.35) / 0.85);
      bg.fillStyle = '#ffb43a'; bg.font = '700 54px Fredoka'; bg.fillText('PRACTICE DESCENT', 512, 120);
      const gr = bg.createRadialGradient(512, 1250, 500, 512, 1250, 760); gr.addColorStop(0, '#9a9a98'); gr.addColorStop(1, '#3a3a3c'); bg.fillStyle = gr; bg.beginPath(); bg.arc(512, 1250, 760, 0, 7); bg.fill();
      bg.setLineDash([16, 14]); bg.strokeStyle = '#6ad8ff'; bg.lineWidth = 5; bg.beginPath(); bg.moveTo(80, 200); bg.quadraticCurveTo(512, 300, 940, 470); bg.stroke(); bg.setLineDash([]);
      const px = lerp(80, 760, k), py = lerp(200, 400, k) - 40 * S_(k * Math.PI) * 0.3;
      bg.fillStyle = '#ffd23a'; bg.beginPath(); bg.moveTo(px, py - 26); bg.lineTo(px + 22, py + 16); bg.lineTo(px - 22, py + 16); bg.closePath(); bg.fill();
      bg.fillStyle = '#ffffff'; bg.font = 'bold 40px monospace'; bg.fillText(`ALT ${Math.round(lerp(69, 30, k))} MI`, 512, 600); }
    big.needsUpdate = true; }
  const bigFrame = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.1, 0.2), new THREE.MeshStandardMaterial({ color: 0x111318, metalness: 0.6, roughness: 0.4 })); bigFrame.position.set(0, 3.9, -6.35); scene.add(bigFrame);
  const bigS = new THREE.Mesh(new THREE.PlaneGeometry(6.1, 3.81), new THREE.MeshBasicMaterial({ map: big, color: new THREE.Color(1.45, 1.45, 1.45) })); bigS.position.set(0, 3.9, -6.24); scene.add(bigS);
  // side screens + wall clock + world map
  const sideTex = sx => canvasTex(400, 300, (g) => { g.fillStyle = '#04120c'; g.fillRect(0, 0, 400, 300); g.strokeStyle = '#3cff9a'; g.lineWidth = 3; g.beginPath(); for (let x = 10; x < 390; x += 6) { const y = 150 - 90 * Math.exp(-Math.pow((x - 200) / 90, 2)) * (sx > 0 ? 1 : -0.6) + 10 * S_(x / 9); x === 10 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.fillStyle = '#3cff9a'; g.font = 'bold 22px monospace'; g.fillText(sx > 0 ? 'TRAJ  NOMINAL' : 'LM  SYS  OK', 20, 285); });
  for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ map: sideTex(sx), color: new THREE.Color(1.3, 1.3, 1.3) })); m.position.set(sx * 4.8, 3.6, -6.2); scene.add(m); }
  const clk = canvasTex(512, 128, () => {}); const cg = clk.userData.g;
  const clock = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: clk, color: new THREE.Color(1.6, 1.6, 1.6) })); clock.position.set(-4.8, 5.4, -6.2); scene.add(clock);
  const mapT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#071226'; g.fillRect(0, 0, w, h); const R = rng(77); g.fillStyle = '#1f5a8a'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(R() * w, h * 0.2 + R() * h * 0.6, 10 + R() * 40, 6 + R() * 25, R(), 0, 7); g.fill(); }
    g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < w; x += 4) { const y = h / 2 + 70 * S_(x / w * 6.283 * 1.5); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
  const wmap = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: mapT, color: new THREE.Color(1.3, 1.3, 1.3) })); wmap.position.set(4.8, 5.45, -6.2); scene.add(wmap);
  // ceiling light strips
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(8, 0.08, 0.25), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.7, 2) })); l.position.set(0, 6.9, -5.5 + i * 2.4); scene.add(l); }
  // consoles with desk clutter
  const conMat = new THREE.MeshStandardMaterial({ color: 0x8d939c, metalness: 0.4, roughness: 0.5 });
  const conTop = new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.6 });
  const cscr = canvasTex(256, 160, (g) => { g.fillStyle = '#06140e'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#3cff9a'; g.font = 'bold 14px monospace'; const R = rng(2); for (let r = 0; r < 8; r++) g.fillText(Array.from({ length: 4 }, () => (R() * 9999 | 0).toString().padStart(4, '0')).join(' '), 12, 22 + r * 17); });
  const paperM = new THREE.MeshStandardMaterial({ color: 0xf1eee4, roughness: 0.9, side: THREE.DoubleSide });
  const mugM = [0xc0392b, 0xf4f4f4, 0x2e86de].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }));
  const blinkBtns = [];
  function console_(x, y, z, seed) { const c = new THREE.Group(); const R = rng(seed);
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.95, 0.8), conMat); b.position.y = 0.475; b.castShadow = b.receiveShadow = true; c.add(b);
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.62, 0.12), conTop); top.position.set(0, 1.15, -0.2); top.rotation.x = -0.35; c.add(top);
    for (const sx of [-0.42, 0.42]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.4), new THREE.MeshBasicMaterial({ map: cscr, color: new THREE.Color(1.4, 1.4, 1.4) })); s.position.set(sx, 1.17, -0.13); s.rotation.x = -0.35; c.add(s); }
    for (let i = 0; i < 4; i++) { const btn = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.09), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 1.6, 0.2) })); btn.position.set(0.35 + i * 0.13, 0.97, 0.28); c.add(btn); blinkBtns.push({ m: btn, ph: R() * 5 }); }
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), paperM); paper.rotation.set(-Math.PI / 2, 0, R() - 0.5); paper.position.set(-0.55, 0.955, 0.15); c.add(paper);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 16), mugM[seed % 3]); mug.position.set(-0.2, 1.02, 0.2); c.add(mug);
    const phone = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.16), new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.4 })); phone.position.set(0.1, 0.99, 0.12); c.add(phone);
    c.position.set(x, y, z); scene.add(c); }
  [-2.2, 0, 2.2].forEach((x, i) => console_(x, 0, -1.7, i + 1)); [-2.2, 0, 2.2].forEach((x, i) => console_(x, 0.4, -4.0, i + 4));
  // people
  const director = makeChar({ coat: true, suit: '#cfd8e8', headset: true, hair: '#2b2118' }); director.group.position.set(0.2, 0, 0.6); director.kind = 'hips'; director.expr = 'raised';
  const crowd = [
    [{ shirt: true, suit: '#3b6fd8', tag: 'FIDO', headset: true, hair: '#5a3a1e' }, -2.2, 0, -2.2, 'type', 1.5],
    [{ shirt: true, suit: '#2a9d8f', tag: 'CAPCOM', headset: true, tie: '#1d2c6b' }, 0, 0, -2.2, 'mug', 1.5],
    [{ shirt: true, suit: '#d4a017', tag: 'GUIDO', hair: '#1e1e1e', glasses: true }, 2.2, 0, -2.2, 'talk', 1.5],
    [{ shirt: true, suit: '#8e5ac8', tag: 'EECOM', hair: '#7a3b12', bun: true, glasses: true }, -2.2, 0.4, -4.5, 'clip', 1.5],
    [{ shirt: true, suit: '#5c6773', tag: 'RETRO', headset: true }, 0, 0.4, -4.5, 'type', 1.5],
    [{ shirt: true, suit: '#c44536', tag: 'FAO', hair: '#3d2817' }, 2.2, 0.4, -4.5, 'mug', 1.5]].map(([o, x, y, z, k, h]) => { const c = makeChar(o, h); c.group.position.set(x, y, z); c.kind = k; c.base = k; c.expr = 'neutral'; scene.add(c.group); return c; });
  const walker = makeChar({ shirt: true, suit: '#e07a1f', tag: 'FLIGHT', hair: '#2b2118' }); walker.kind = 'walk'; walker.expr = 'smile';
  scene.add(director.group, walker.group);
  const people = [director, walker, ...crowd];
  // lights
  const key = new THREE.SpotLight(0xfff2e0, 80, 30, 0.7, 0.5, 1.2); key.position.set(2.5, 6.6, 5); key.target.position.set(0, 0.6, -1.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; scene.add(key, key.target);
  const fill = new THREE.PointLight(0x5a7dff, 20, 14); fill.position.set(0, 3.8, -5.4); scene.add(fill);
  scene.add(new THREE.HemisphereLight(0x8090c0, 0x202030, 0.65));
  if (mode === 'tape') {
    const mach = new THREE.Group(); mach.position.set(-1.5, 0, 1.3); scene.add(mach);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.95, 0.55), new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.5, roughness: 0.45 })); cab.position.y = 0.975; cab.castShadow = cab.receiveShadow = true; mach.add(cab);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.1), new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.6 })); face.position.set(0, 1.35, 0.276); mach.add(face);
    const reelT = canvasTex(256, 256, (g) => { g.fillStyle = '#c9ccd1'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.fill();
      g.fillStyle = '#c9ccd1'; g.beginPath(); g.arc(128, 128, 40, 0, 7); g.fill(); g.fillStyle = '#2b2f36'; for (let i = 0; i < 3; i++) { g.save(); g.translate(128, 128); g.rotate(i * 2.094); g.beginPath(); g.ellipse(0, -70, 22, 26, 0, 0, 7); g.fill(); g.restore(); } g.beginPath(); g.arc(128, 128, 12, 0, 7); g.fill(); });
    const reels = [-0.26, 0.26].map(x => { const r = new THREE.Mesh(new THREE.CircleGeometry(0.24, 48), new THREE.MeshStandardMaterial({ map: reelT, metalness: 0.4, roughness: 0.4, transparent: true, alphaTest: 0.5 })); r.position.set(x, 1.6, 0.285); mach.add(r); return r; });
    const tape = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.01), new THREE.MeshStandardMaterial({ color: 0x3a2414 })); tape.position.set(0, 1.4, 0.29); mach.add(tape);
    const vu = canvasTex(256, 96, () => {}); const vg = vu.userData.g;
    const vuM = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.26), new THREE.MeshBasicMaterial({ map: vu, color: new THREE.Color(1.4, 1.4, 1.4) })); vuM.position.set(0, 1.05, 0.285); mach.add(vuM);
    for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 16), new THREE.MeshStandardMaterial({ color: 0x111111 })); k.rotation.x = Math.PI / 2; k.position.set(-0.3 + i * 0.2, 0.86, 0.29); mach.add(k); }
    const lbl = canvasTex(256, 48, g => { g.fillStyle = '#d9d4c5'; g.fillRect(0, 0, 256, 48); g.fillStyle = '#111'; g.font = 'bold 26px monospace'; g.fillText('VOICE RECORDER', 18, 33); });
    const lm2 = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.11), new THREE.MeshStandardMaterial({ map: lbl })); lm2.position.set(0, 0.62, 0.278); mach.add(lm2);
    walker.group.visible = false;
    return { scene, camera, bloom: [0.5, 0.5, 1.15], update(t) {
      drawBig(t);
      cg.fillStyle = '#100304'; cg.fillRect(0, 0, 512, 128); cg.fillStyle = '#ff3b30'; cg.font = 'bold 74px monospace'; cg.textAlign = 'center'; const sec = Math.floor(t * 3) % 60; cg.fillText(`098:42:${String(sec).padStart(2, '0')}`, 256, 92); clk.needsUpdate = true;
      for (const b of blinkBtns) b.m.visible = ((t * 2 + b.ph) % 1) < 0.6;
      reels.forEach((r, i) => r.rotation.z = -t * (i ? 5.5 : 4.2));
      vg.fillStyle = '#e8e0c8'; vg.fillRect(0, 0, 256, 96); for (let i = 0; i < 2; i++) { const a = -2.2 + 0.9 * (0.5 + 0.5 * S_(t * 13 + i * 2)) * (0.6 + 0.4 * S_(t * 3.1 + i)); const cx = 64 + i * 128;
        vg.strokeStyle = '#333'; vg.lineWidth = 2; vg.beginPath(); vg.arc(cx, 90, 52, Math.PI * 1.15, Math.PI * 1.85); vg.stroke(); vg.strokeStyle = '#c0392b'; vg.lineWidth = 3; vg.beginPath(); vg.moveTo(cx, 90); vg.lineTo(cx + 60 * Math.cos(a), 90 + 60 * Math.sin(a)); vg.stroke(); } vu.needsUpdate = true;
      director.kind = t < 41.3 ? 'hips' : 'belly'; director.expr = t < 41.3 ? 'smug' : 'laugh';
      crowd.forEach((c, i) => { const go = t > 40.9 + i * 0.25; c.kind = go ? 'belly' : c.base; c.expr = go ? 'laugh' : 'smile'; });
      const P = (k) => kf(t, k);
      camera.position.set(P([[40.2, -1.5], [41.0, -1.0], [41.9, 0.2], [42.7, 0.9], [43.45, 0.6]]), P([[40.2, 1.6], [41.0, 1.7], [41.9, 1.75], [43.45, 2.1]]), P([[40.2, 2.35], [41.0, 3.1], [41.9, 3.9], [42.7, 3.8], [43.45, 3.0]]));
      camera.lookAt(P([[40.2, -1.5], [41.0, -1.2], [41.9, -0.3], [42.7, 0.1], [43.45, 0.05]]), P([[40.2, 1.55], [41.0, 1.6], [41.9, 1.9], [42.7, 2.6], [43.45, 3.4]]), P([[40.2, 1.58], [41.0, 1.2], [41.9, -0.8], [42.7, -3.5], [43.45, -5.5]]));
      camera.rotateZ(0.04 * S_(t * 1.5)); setFov(camera, P([[40.2, 50], [41.0, 58], [42.5, 62], [43.45, 52]]));
      people.forEach(p => p.update(t, camera));
    } };
  }
  const T0 = 4.55;
  return { scene, camera, bloom: [0.5, 0.5, 1.15], update(t) {
    drawBig(t);
    cg.fillStyle = '#100304'; cg.fillRect(0, 0, 512, 128); cg.fillStyle = '#ff3b30'; cg.font = 'bold 74px monospace'; cg.textAlign = 'center'; const sec = Math.floor(22 + t * 3); cg.fillText(`076:${15 + Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, 256, 92); clk.needsUpdate = true;
    for (const b of blinkBtns) b.m.visible = ((t * 2 + b.ph) % 1) < 0.6;
    // acting
    director.kind = t < 5.6 ? 'hips' : t < 6.2 ? 'talk' : 'point'; director.expr = t < 5.6 ? 'raised' : t < 7.2 ? 'confident' : 'smug';
    for (const c of crowd) { if (t > 6.25 && t < 7.6) { c.kind = 'cheer'; c.expr = 'laugh'; } else { c.kind = c.base; c.expr = t > 7.6 ? 'smile' : (t > 5.0 && t < 6.2 ? 'focus' : 'neutral'); } }
    walker.group.position.set(-3.6 + (t - T0) * 1.9, 0, -0.5);
    // camera: crane down from high → close on director → orbit to reveal screen + crowd → push into the screen
    const c = new THREE.Vector3(0.2, 1.25, 0.6);
    const th = kf(t, [[4.55, -0.85], [5.1, -0.35], [5.8, 0.15], [6.4, 0.55], [7.3, 0.2]]);
    const R = kf(t, [[4.55, 4.6], [5.1, 1.9], [5.7, 2.4], [6.4, 3.5], [7.3, 3.9]]);
    const hh = kf(t, [[4.55, 4.2], [5.1, 0.25], [5.8, 0.4], [6.4, 0.8], [7.3, 0.9]]);
    const orb = new THREE.Vector3(c.x + S_(th) * R, c.y + hh, c.z + Math.cos(th) * R);
    const lookOrb = new THREE.Vector3(kf(t, [[4.55, 0.2], [6.0, 0.2], [6.5, 0.1]]), kf(t, [[4.55, 0.4], [5.1, 1.35], [5.8, 1.5], [6.4, 2.3], [7.3, 2.6]]), kf(t, [[4.55, 0.0], [5.1, 0.6], [5.8, 0.2], [6.4, -2.5], [7.3, -3.5]]));
    const push = ease((t - 7.3) / 0.9) ** 1.4;
    const scrPos = new THREE.Vector3(0.05, 3.85, -4.3), scrLook = new THREE.Vector3(0.05, 3.75, -6.24);
    camera.position.lerpVectors(orb, scrPos, push); camera.lookAt(new THREE.Vector3().lerpVectors(lookOrb, scrLook, push));
    camera.rotateZ(0.04 * S_(t * 1.7) * (1 - push));
    setFov(camera, kf(t, [[4.55, 66], [5.1, 56], [5.7, 60], [6.3, 64], [7.3, 62], [8.2, 46]]));
    people.forEach(p => p.update(t, camera));
  } };
}

// ================================================================ SHOT 4 — LM: start on the crew in the window, pull back & orbit to reveal the descent
function shot4() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0);
  const camera = new THREE.PerspectiveCamera(55, RW / RH, 0.1, 3000);
  const sk = sky(scene, 7); sk.children[3].material.color.setScalar(0.35);
  // ---- detailed lunar terrain: warped grid (dense near the action), 3 crater size classes, rays, boulders
  const CX = -8, CZ = -72, HALF = 520, SEG = 480;
  const R = rng(17), craters = [], CELL = 25, buckets = new Map();
  const addC = (x, z, r, young) => { const c = [x, z, r, young, R() * 6.28]; craters.push(c);
    const ext = r * 2.6; for (let gx = Math.floor((x - ext) / CELL); gx <= Math.floor((x + ext) / CELL); gx++) for (let gz = Math.floor((z - ext) / CELL); gz <= Math.floor((z + ext) / CELL); gz++) { const k = gx + ',' + gz; (buckets.get(k) || buckets.set(k, []).get(k)).push(c); } };
  for (let i = 0; i < 70; i++) addC(CX + (R() - 0.5) * 900, CZ + (R() - 0.5) * 900, 18 + Math.pow(R(), 2) * 55, R() < 0.2);
  for (let i = 0; i < 800; i++) addC(CX + (R() - 0.5) * 600, CZ + (R() - 0.5) * 600, 4 + Math.pow(R(), 2.2) * 14, R() < 0.3);
  for (let i = 0; i < 6000; i++) { const a = R() * 6.28, d = Math.pow(R(), 0.8) * 170; addC(CX + Math.cos(a) * d, CZ + Math.sin(a) * d, 0.5 + Math.pow(R(), 2.5) * 3.5, R() < 0.35); }
  function surf(x, z) { // returns [height, albedo]
    let h = (fbm(x / 140, z / 140, 4, 5) - 0.5) * 22 + (fbm(x / 22, z / 22, 9, 3) - 0.5) * 2.6 + (fbm(x / 4, z / 4, 13, 2) - 0.5) * 0.35;
    const mare = fbm(x / 260, z / 260, 31, 4);
    let alb = 0.56 + 0.14 * (fbm(x / 50, z / 50, 6, 4) - 0.5) - 0.13 * clamp((mare - 0.52) * 6) + 0.05 * (fbm(x / 6, z / 6, 3, 2) - 0.5);
    const list = buckets.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)) || [];
    for (const [cx, cz, r, young, ph] of list) { const dx = x - cx, dz = z - cz, d2 = (dx * dx + dz * dz) / (r * r); if (d2 > 6.8) continue; const d = Math.sqrt(d2);
      if (d < 1) { h -= (1 - d2) * r * 0.24; alb -= 0.04; if (r > 25) h += r * 0.09 * Math.exp(-Math.pow(d / 0.18, 2)); }
      h += r * 0.075 * Math.exp(-Math.pow((d - 1) / 0.15, 2)) + (d > 1 ? r * 0.02 * Math.exp(-(d - 1) * 2.2) : 0);
      if (young) { alb += 0.16 * Math.exp(-Math.pow((d - 1) / 0.25, 2)) + (d > 1 ? 0.1 * Math.exp(-(d - 1) * 1.6) : 0.06);
        if (r > 8 && d > 1) { const ang = Math.atan2(dz, dx); alb += 0.14 * Math.pow(Math.max(0, vnoise(ang * 7 + ph, 0, 5) - 0.45) * 1.8, 3) * Math.exp(-(d - 1) * 0.6); } } }
    return [h, clamp(alb, 0.2, 0.95)];
  }
  const geo = new THREE.PlaneGeometry(2, 2, SEG, SEG); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, colA = new Float32Array(pos.count * 3);
  const warp = u => Math.sign(u) * Math.pow(Math.abs(u), 1.7) * HALF;
  for (let i = 0; i < pos.count; i++) { const x = CX + warp(pos.getX(i)), z = CZ + warp(pos.getZ(i)); const [h, a] = surf(x, z);
    pos.setXYZ(i, x, h, z); colA[i * 3] = a; colA[i * 3 + 1] = a * 0.985; colA[i * 3 + 2] = a * 0.96; }
  geo.setAttribute('color', new THREE.BufferAttribute(colA, 3));
  geo.computeVertexNormals();
  const detail = pixelTex(256, 256, (x, y, p) => { const v = 200 + 55 * fbm(x / 7, y / 7, 2, 4) - 30 * hash(x, y, 9); p[0] = p[1] = p[2] = clamp(v, 0, 255); }, { srgb: true, repeat: [1, 1] });
  detail.wrapS = detail.wrapT = THREE.RepeatWrapping;
  const dbump = pixelTex(256, 256, (x, y, p) => { const v = 255 * (0.6 * fbm(x / 5, y / 5, 7, 4) + 0.4 * hash(x, y, 4)); p[0] = p[1] = p[2] = v; }, { srgb: false });
  dbump.wrapS = dbump.wrapT = THREE.RepeatWrapping;
  // world-space UVs so the micro detail tiles at a fixed size regardless of the warp
  const uv = geo.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 9, pos.getZ(i) / 9);
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map: detail, roughness: 0.97, metalness: 0, bumpMap: dbump, bumpScale: 1.4 }));
  ground.castShadow = ground.receiveShadow = true; scene.add(ground);
  // boulders
  const rockGeo = new THREE.IcosahedronGeometry(1, 1); { const p = rockGeo.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.75 + 0.5 * hash(Math.round(v.x * 9), Math.round(v.y * 9), Math.round(v.z * 9))); v.y *= 0.65; p.setXYZ(i, v.x, v.y, v.z); } rockGeo.computeVertexNormals(); }
  const NB = 1400, rocks = new THREE.InstancedMesh(rockGeo, new THREE.MeshStandardMaterial({ color: 0x8e8c88, roughness: 0.95, flatShading: true }), NB);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler();
  for (let i = 0; i < NB; i++) { let x, z; if (i < 900) { const c = craters[70 + Math.floor(R() * 800)]; const a = R() * 6.28, d = c[2] * (0.9 + R() * 0.9); x = c[0] + Math.cos(a) * d; z = c[1] + Math.sin(a) * d; } else { const a = R() * 6.28, d = R() * 150; x = CX + Math.cos(a) * d; z = CZ + Math.sin(a) * d; }
    const s = 0.15 + Math.pow(R(), 3) * 1.6; const [h] = surf(x, z); e3.set(R() * 3, R() * 6, R() * 3); q.setFromEuler(e3);
    m4.compose(new THREE.Vector3(x, h - 0.15 * s, z), q, new THREE.Vector3(s * (0.8 + R() * 0.6), s, s * (0.8 + R() * 0.6))); rocks.setMatrixAt(i, m4); }
  rocks.castShadow = rocks.receiveShadow = true; scene.add(rocks);
  const sun = new THREE.DirectionalLight(0xfff6ea, 5.5); sun.position.set(-165, 60, -20); sun.target.position.set(-5, 0, -60);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -140, right: 140, top: 140, bottom: -140, near: 1, far: 600 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.6; scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0x5577aa, 0x111111, 0.15));
  const earth = makeEarth(26); earth.position.set(-230, 58, 290); scene.add(earth);
  const crew = [{ cap: '#24346e', expr: 'nervous', ph: 0.3 }, { hair: '#8a5a2b', expr: 'wow', ph: 1.7 }];
  const lm = makeLM2(crew); scene.add(lm);
  const fillLM = new THREE.PointLight(0xaabbee, 3, 10); scene.add(fillLM);
  const plume = glowSprite(0xffc78a, 1.4, 1.4); plume.position.y = -1.3; lm.add(plume);
  const core = glowSprite(0xffffff, 0.6, 2.2); core.position.y = -1.1; lm.add(core);
  const lmLight = new THREE.PointLight(0xffb070, 1.5, 5); lmLight.position.y = -1.5; lm.add(lmLight);
  const csm = makeCSM(); csm.scale.setScalar(0.5); scene.add(csm); const cg = glowSprite(0xffffff, 1.2, 1.5); csm.add(cg);
  const T0 = 8.2;
  const yaw = 0.6, fwd = new THREE.Vector3(S_(yaw), 0, Math.cos(yaw));
  return { scene, camera, bloom: [0.6, 0.5, 1.3], update(t) {
    const lt = t - T0;
    const y = lerp(46, 22, easeOut(lt / 1.6)) - 3 * clamp((lt - 1.6) / 1.9);
    lm.position.set(-24 + lt * 8, y, -64 - lt * 3); lm.rotation.set(0.05 * S_(t * 1.3), yaw + 0.03 * S_(t), 0.04 * S_(t * 1.1));
    lm.userData.drawWindows(t);
    csm.position.set(lm.position.x - 30 + lt * 14, lm.position.y + 26, lm.position.z - 40); csm.rotation.set(0, 1.4, 0.2);
    plume.material.opacity = 0.75 + 0.25 * S_(t * 50); core.material.opacity = 0.85 + 0.15 * S_(t * 37 + 1);
    // window close-up → fast orbit pull-back → slow drift with the descent
    const win = lm.position.clone().add(new THREE.Vector3(0, 1.3, 0)).addScaledVector(fwd, 1.1);
    const th = yaw + kf(t, [[8.2, 0.0], [8.9, 0.9], [9.6, 1.9], [11.7, 2.45]]);
    const Rr = kf(t, [[8.2, 2.4], [8.7, 3.6], [9.4, 13], [10.3, 19], [11.7, 23]]);
    const hh = kf(t, [[8.2, 1.3], [8.9, 2.5], [9.6, 4.5], [11.7, 5.5]]);
    const ctr = lm.position.clone().add(new THREE.Vector3(0, 1.3, 0));
    camera.position.set(ctr.x + S_(th) * Rr, lm.position.y + hh, ctr.z + Math.cos(th) * Rr);
    const w = ease((t - 8.55) / 0.9);
    const tgt = win.clone().lerp(lm.position.clone().add(new THREE.Vector3(0, -kf(t, [[8.5, 0], [9.6, 3.5], [11.7, 4.5]]), 0)), w);
    camera.lookAt(tgt); camera.rotateZ(kf(t, [[8.2, 0.12], [9.6, -0.06], [11.7, 0.03]]));
    setFov(camera, kf(t, [[8.2, 50], [9.0, 56], [11.7, 52]]));
    fillLM.position.copy(camera.position).lerp(lm.position, 0.5);
  } };
}

