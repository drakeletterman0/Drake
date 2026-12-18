
// ================================================================ TORNADO WORLD
const FUNNEL_V = `uniform float t; uniform float bend; varying vec3 vP; varying vec3 vN; varying vec3 vV;
void main(){ vec3 p = position; float h = clamp(p.y / 130.0, 0.0, 1.0); p.x += sin(p.y * 0.03 + t * 0.7) * bend * (1.0 - h) ; p.z += cos(p.y * 0.025 + t * 0.5) * bend * 0.6 * (1.0 - h);
  vP = position; vec4 mv = modelViewMatrix * vec4(p, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const FUNNEL_F = `uniform float t; uniform float inside; uniform vec3 c1; uniform vec3 c2; varying vec3 vP; varying vec3 vN; varying vec3 vV;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n1(p);p*=2.1;a*=.5;}return s;}
void main(){ float a = atan(vP.z, vP.x); vec2 q = vec2(a * 3.0 - t * 2.2 + vP.y * 0.05, vP.y * 0.06 - t * 0.6);
  float band = sin(a * 7.0 - vP.y * 0.16 + t * 7.0) * 0.5 + 0.5; float n = fb(q * 1.3);
  vec3 col = mix(c1, c2, clamp(band * 0.45 + n * 0.8 - 0.15, 0.0, 1.0));
  float rim = 1.0 - abs(dot(normalize(vN), normalize(vV))); col *= 1.0 - inside * 0.0 - (1.0 - inside) * rim * 0.35;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function funnelMat(c1 = '#4a4f55', c2 = '#9aa2a8', inside = 0) { return new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, bend: { value: 6 }, inside: { value: inside }, c1: { value: new THREE.Color(c1) }, c2: { value: new THREE.Color(c2) } }, vertexShader: FUNNEL_V, fragmentShader: FUNNEL_F, side: inside ? THREE.BackSide : THREE.FrontSide }); }
function makeFunnel(scale = 1) { const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40; const y = k * 130; const r = 3.2 + 26 * Math.pow(k, 2.4) + 1.5 * Math.sin(k * 20) * k; pts.push(new THREE.Vector2(r, y)); }
  const g = new THREE.Group(); const f = M(new THREE.LatheGeometry(pts, 96), funnelMat()); f.userData.noInk = true; g.add(f); g.scale.setScalar(scale); g.userData.f = f; return g; }
const stormSkyTex = canvasTex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1e2328'); gr.addColorStop(0.45, '#3b4446'); gr.addColorStop(0.68, '#6f7f6c'); gr.addColorStop(0.82, '#a7b59a'); gr.addColorStop(1, '#8e9c84'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const deckTex = pixelTex(256, 256, (x, y, px) => { const n = fbm(x / 26, y / 26, 61, 5); const v = 40 + n * 70; px[0] = v * 0.92; px[1] = v; px[2] = v * 1.02; }, { repeat: [6, 6] });
function bolt(seed, len = 60, w = 0.35) { const R = rng(seed); const g = new THREE.Group(); const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.8, 2.6), fog: false }); let p = new THREE.Vector3(0, 0, 0);
  const seg = (a, b, ww) => { const d = b.clone().sub(a); const c = M(new THREE.CylinderGeometry(ww, ww, d.length(), 5), mat); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.userData.noInk = true; g.add(c); };
  for (let i = 0; i < 12; i++) { const q = p.clone().add(new THREE.Vector3((R() - 0.5) * len * 0.18, -len / 12, (R() - 0.5) * len * 0.18)); seg(p, q, w); if (R() < 0.35) { const br = q.clone().add(new THREE.Vector3((R() - 0.5) * len * 0.3, -len * 0.12, (R() - 0.5) * len * 0.3)); seg(q, br, w * 0.5); } p = q; } return g; }
function cow() { const g = new THREE.Group(); const spot = canvasTex(256, 256, (c) => { c.fillStyle = '#f6f3ee'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#1d1d22'; const R = rng(5); for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(R() * 256, R() * 256, 20 + R() * 30, 14 + R() * 24, R() * 3, 0, 7); c.fill(); } });
  const body = M(new THREE.CapsuleGeometry(0.75, 1.5, 8, 16), toon('#ffffff', { map: spot }), 0, 1.3, 0); body.rotation.z = Math.PI / 2; g.add(body);
  const head = M(BOX(0.7, 0.7, 0.75), toon('#ffffff', { map: spot }), 1.45, 1.7, 0); g.add(head); g.add(M(BOX(0.42, 0.36, 0.66), toon('#f2a6b0'), 1.86, 1.52, 0));
  [-0.22, 0.22].forEach(z => { g.add(M(new THREE.SphereGeometry(0.07, 8, 6), toon('#111'), 1.76, 1.84, z)); const h = M(new THREE.ConeGeometry(0.07, 0.3, 8), toon('#e8dcc0'), 1.4, 2.12, z * 1.4); h.rotation.x = z > 0 ? 0.5 : -0.5; g.add(h); const e = M(BOX(0.12, 0.08, 0.28), toon('#1d1d22'), 1.3, 1.95, z * 2.0); g.add(e); });
  [[-0.7, -0.4], [-0.7, 0.4], [0.7, -0.4], [0.7, 0.4]].forEach(([x, z]) => { g.add(M(new THREE.CylinderGeometry(0.13, 0.11, 0.9, 10), toon('#f6f3ee'), x, 0.45, z)); g.add(M(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 10), toon('#2b2d33'), x, 0.05, z)); });
  g.add(M(new THREE.SphereGeometry(0.22, 12, 8), toon('#f2a6b0'), 0.2, 0.62, 0)); const tail = M(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), toon('#1d1d22'), -1.55, 1.2, 0); tail.rotation.z = -0.3; g.add(tail); ink(g); return g; }
function barn() { const g = new THREE.Group(); g.add(M(BOX(14, 9, 20), toon('#b3262d'), 0, 4.5, 0)); const sh = new THREE.Shape(); sh.moveTo(-7.6, 0); sh.lineTo(0, 5.5); sh.lineTo(7.6, 0); sh.lineTo(-7.6, 0);
  const roof = M(new THREE.ExtrudeGeometry(sh, { depth: 21, bevelEnabled: false }), toon('#3a3d48'), 0, 9, -10.5); g.add(roof); g.add(M(BOX(5, 6, 0.3), toon('#f6f3ee'), 0, 3, 10.1)); g.add(M(BOX(4.4, 5.4, 0.35), toon('#8a1e24'), 0, 3, 10.15));
  const x1 = M(BOX(0.3, 7, 0.4), toon('#f6f3ee'), 0, 3, 10.3); x1.rotation.z = 0.7; g.add(x1); const x2 = x1.clone(); x2.rotation.z = -0.7; g.add(x2); ink(g); return g; }
function farmhouse() { const g = new THREE.Group(); g.add(M(BOX(10, 6, 8), toon('#ffffff', { map: sidingTex }), 0, 3, 0)); const sh = new THREE.Shape(); sh.moveTo(-5.6, 0); sh.lineTo(0, 3.6); sh.lineTo(5.6, 0); sh.lineTo(-5.6, 0);
  g.add(M(new THREE.ExtrudeGeometry(sh, { depth: 8.8, bevelEnabled: false }), toon('#ffffff', { map: shingleTex }), 0, 6, -4.4)); g.add(M(BOX(1.6, 3, 0.2), toon('#3a7bd5'), 0, 1.5, 4.05));
  [-3, 3].forEach(x => g.add(M(BOX(1.6, 1.4, 0.2), toon('#ffe9a8', { emissive: new THREE.Color(0.4, 0.3, 0.1) }), x, 3.6, 4.05))); g.add(M(BOX(1, 3, 1), toon('#8a4a3a'), 3, 9, 0)); ink(g); return g; }
function tree(s = 1) { const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.4 * s, 0.6 * s, 4 * s, 8), toon('#6a4a2a'), 0, 2 * s, 0)); g.add(M(new THREE.IcosahedronGeometry(2.8 * s, 1), toon('#3f7a3a'), 0, 5.6 * s, 0)); g.add(M(new THREE.IcosahedronGeometry(2 * s, 1), toon('#4f8f45'), 1.2 * s, 6.6 * s, 0.6 * s)); ink(g); return g; }
function fenceLine(n, x0, z0, dx, dz) { const g = new THREE.Group(); const m = toon('#c9a77a'); for (let i = 0; i < n; i++) { g.add(M(BOX(0.25, 1.6, 0.25), m, x0 + dx * i, 0.8, z0 + dz * i)); if (i < n - 1) { const r = M(BOX(Math.hypot(dx, dz), 0.18, 0.12), m, x0 + dx * (i + 0.5), 1.2, z0 + dz * (i + 0.5)); r.rotation.y = -Math.atan2(dz, dx); g.add(r); const r2 = r.clone(); r2.position.y = 0.6; g.add(r2); } } ink(g); return g; }
function mailbox() { const g = new THREE.Group(); g.add(M(BOX(0.18, 1.3, 0.18), toon('#6a4a2a'), 0, 0.65, 0)); g.add(M(new THREE.CapsuleGeometry(0.3, 0.6, 6, 12), toon('#3a7bd5'), 0, 1.5, 0)); g.children[1].rotation.z = Math.PI / 2; g.add(M(BOX(0.06, 0.4, 0.2), toon('#e0142c'), 0.1, 1.85, 0.32)); ink(g); return g; }
function windmill() { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const l = M(new THREE.CylinderGeometry(0.12, 0.2, 18, 6), toon('#8a8f9a'), Math.cos(i * 1.57) * 1.4, 9, Math.sin(i * 1.57) * 1.4); l.rotation.set(Math.sin(i * 1.57) * 0.08, 0, -Math.cos(i * 1.57) * 0.08); g.add(l); }
  const hub = new THREE.Group(); hub.position.set(0, 18.4, 0.8); for (let i = 0; i < 12; i++) { const b = M(BOX(0.6, 3.2, 0.08), toon('#c9ccd4'), 0, 1.8, 0); const p = new THREE.Group(); p.rotation.z = i / 12 * Math.PI * 2; p.add(b); hub.add(p); } g.add(hub); g.add(M(BOX(0.2, 0.8, 3), toon('#c9ccd4'), 0, 18.4, -1.5)); ink(g); g.userData.hub = hub; return g; }
function hay(x, z) { const h = M(new THREE.CylinderGeometry(1.3, 1.3, 1.8, 20), toon('#e8c060'), x, 1.3, z); h.rotation.x = Math.PI / 2; ink(h); return h; }
// the storm world. funnel at fx,fz
function stormScene(o = {}) { const scene = new THREE.Scene(); const camera = newCam(o.fov || 48); scene.fog = new THREE.Fog(0x7a8676, 120, 900);
  const sky = M(new THREE.SphereGeometry(1500, 32, 16), new THREE.MeshBasicMaterial({ map: stormSkyTex, side: THREE.BackSide, fog: false, depthWrite: false })); sky.userData.noInk = true; scene.add(sky);
  const hemi = new THREE.HemisphereLight(0xb8c4c0, 0x3a4a2a, 1.15); scene.add(hemi); const sun = new THREE.DirectionalLight(0xe8f0e0, 1.3); sun.position.set(-60, 90, 50); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); const sc = sun.shadow.camera; sc.left = sc.bottom = -60; sc.right = sc.top = 60; sc.far = 300; scene.add(sun);
  const ground = M(new THREE.PlaneGeometry(3000, 3000), toon('#ffffff', { map: grassTex })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.userData.noInk = true; scene.add(ground);
  const deck = M(new THREE.CircleGeometry(1400, 64), toon('#ffffff', { map: deckTex, side: THREE.DoubleSide })); deck.rotation.x = Math.PI / 2; deck.position.y = 128; deck.userData.noInk = true; scene.add(deck);
  const farm = new THREE.Group(); const b = barn(); b.position.set(-38, 0, -30); b.rotation.y = 0.4; farm.add(b); const h = farmhouse(); h.position.set(30, 0, -40); h.rotation.y = -0.3; farm.add(h);
  const wm = windmill(); wm.position.set(-14, 0, -70); farm.add(wm); [[-60, -10, 1.2], [50, -10, 1], [70, -60, 1.3], [-80, -60, 1.4], [12, -90, 1.1], [-26, 10, 0.9], [44, 12, 1]].forEach(([x, z, s]) => { const t = tree(s); t.position.set(x, 0, z); farm.add(t); });
  farm.add(fenceLine(16, -30, 18, 4, 0)); farm.add(fenceLine(12, -30, 18, 0, -4)); [[-12, -8], [-8, -14], [16, -16]].forEach(([x, z]) => farm.add(hay(x, z)));
  const mb = mailbox(); mb.position.set(6, 0, 16); farm.add(mb); const cows = [[-48, 0], [-56, 8], [56, 0]].map(([x, z], i) => { const c = cow(); c.position.set(x, 0, z); c.rotation.y = i * 1.3; farm.add(c); return c; });
  scene.add(farm); shadowAll(farm);
  const fun = makeFunnel(o.fscale || 1); fun.position.set(o.fx ?? 0, 0, o.fz ?? -160); scene.add(fun);
  const dust = puffs(scene, 70, 0x6a5a48); const wall = puffs(scene, 40, 0x3a4042);
  const debris = []; const R = rng(17); const dm = [toon('#c9a77a'), toon('#8a6a4a'), toon('#b3262d'), toon('#c9ccd4'), toon('#3f7a3a')];
  for (let i = 0; i < 60; i++) { const d = M(i % 4 === 0 ? BOX(0.2, 0.2, 2.4) : i % 4 === 1 ? BOX(0.8, 0.1, 0.8) : i % 4 === 2 ? BOX(1.6, 0.15, 0.4) : new THREE.DodecahedronGeometry(0.3, 0), dm[i % 5]); d.userData = { r: 0.8 + R() * 1.0, y: R(), sp: 0.5 + R() * 0.8, a: R() * 6.28 }; ink(d); scene.add(d); debris.push(d); }
  const flashes = []; for (let i = 0; i < 3; i++) { const b2 = bolt(100 + i, 110, 0.5); b2.position.set((i - 1) * 160 + 40, 126, -300 - i * 60); b2.visible = false; scene.add(b2); flashes.push(b2); }
  const you = makeChar(YOU, 1.7); scene.add(you.group); tintChar(you, 0.86);
  return { scene, camera, fun, farm, cows, mb, wm, you, hemi, sun, deck, debris, upd(t, ff = 1) { fun.userData.f.material.uniforms.t.value = t; wm.userData.hub.rotation.z = t * 4; const F = fun.position, S = fun.scale.x;
    dust.forEach(([s, a, b2, c]) => { const ph = (t * 0.18 + a) % 1; const ang = b2 * 6.28 + t * 2.4; const r = (8 + c * 14) * S * (0.6 + ph * 0.7); s.position.set(F.x + Math.cos(ang) * r, ph * 14 * S, F.z + Math.sin(ang) * r); s.scale.setScalar((8 + ph * 14) * S); s.material.opacity = 0.75 * ff * Math.sin(ph * Math.PI); });
    wall.forEach(([s, a, b2, c]) => { const ang = b2 * 6.28 + t * 0.4; const r = (30 + c * 40) * S; s.position.set(F.x + Math.cos(ang) * r, 118 + a * 10, F.z + Math.sin(ang) * r); s.scale.setScalar(50 * S + c * 30); s.material.opacity = 0.85; });
    debris.forEach(d => { const u = d.userData; const ang = u.a + t * u.sp * 3; const y = (2 + u.y * 40) * S; const r = (4 + y * 0.12 + u.r * 5) * S; d.position.set(F.x + Math.cos(ang) * r, y, F.z + Math.sin(ang) * r); d.rotation.set(t * 3 * u.sp, t * 2, u.a); d.visible = ff > 0.05; });
    flashes.forEach((b2, i) => { const ph = (t * 0.37 + i * 0.31) % 1; b2.visible = ph < 0.03 || (ph > 0.05 && ph < 0.065); }); } }; }
// inside the vortex
function vortexScene() { const scene = new THREE.Scene(); const camera = newCam(55); scene.background = new THREE.Color(0x2a3036); scene.fog = new THREE.Fog(0x2a3036, 40, 260);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x30363c, 1.2)); const d = new THREE.DirectionalLight(0xe0ecff, 0.9); d.position.set(5, 30, 10); scene.add(d);
  const tube = M(new THREE.CylinderGeometry(24, 18, 420, 96, 30, true), funnelMat('#3e454c', '#8e98a2', 1), 0, 60, 0); tube.userData.noInk = true; scene.add(tube);
  const top = M(new THREE.CircleGeometry(26, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.82, 0.9), fog: false })); top.rotation.x = Math.PI / 2; top.position.y = 268; top.userData.noInk = true; scene.add(top);
  const rings = []; for (let i = 0; i < 9; i++) { const r = M(new THREE.TorusGeometry(21, 0.6, 6, 96), new THREE.MeshBasicMaterial({ color: 0xbfc8d0, transparent: true, opacity: 0.25 })); r.rotation.x = Math.PI / 2; r.position.y = -60 + i * 40; r.userData.noInk = true; scene.add(r); rings.push(r); }
  const bolts = []; for (let i = 0; i < 6; i++) { const b = bolt(200 + i, 50, 0.3); const a = i / 6 * 6.28; b.position.set(Math.cos(a) * 19, 30 + (i % 3) * 30, Math.sin(a) * 19); b.rotation.z = Math.cos(a) * 0.6; b.rotation.x = Math.sin(a) * 0.6; b.visible = false; scene.add(b); bolts.push(b); }
  const glows = bolts.map(b => { const g = glowSprite(0x9ab8ff, 40, 0.9); g.position.copy(b.position); g.position.y -= 20; scene.add(g); return g; });
  const bits = []; const R = rng(3); for (let i = 0; i < 40; i++) { const m = M(i % 2 ? BOX(0.2, 0.2, 2) : BOX(0.8, 0.1, 0.8), toon(['#c9a77a', '#8a6a4a', '#b3262d'][i % 3])); m.userData = { a: R() * 6.28, y: R() * 160 - 20, sp: 0.4 + R() * 0.5 }; ink(m); scene.add(m); bits.push(m); }
  const you = makeChar(YOU, 1.7); scene.add(you.group); tintChar(you, 0.86); you.floating = true;
  return { scene, camera, you, tube, upd(t) { tube.material.uniforms.t.value = t; rings.forEach((r, i) => { r.position.y = -60 + ((i * 40 + t * 18) % 360); r.rotation.z = t; });
    bolts.forEach((b, i) => { const ph = (t * 0.22 + i * 0.167) % 1; const e = ph < 0.1 ? Math.sin(ph / 0.1 * Math.PI) : 0; b.visible = e > 0.25; glows[i].material.opacity = 0.3 * e; });
    bits.forEach(m => { const u = m.userData; const a = u.a + t * u.sp; m.position.set(Math.cos(a) * 17, u.y, Math.sin(a) * 17); m.rotation.set(t * 2, t, u.a); }); } }; }
