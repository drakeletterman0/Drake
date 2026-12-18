import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------- setup
const params = new URLSearchParams(location.search);
const SCALE = parseFloat(params.get('scale') || '1');
const RW = Math.round(1080 * SCALE), RH = Math.round(1920 * SCALE);
const END = 50.3;

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(RW, RH);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const out = document.createElement('canvas'); out.width = RW; out.height = RH;
document.body.appendChild(out);
const ctx = out.getContext('2d');

const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const rt = new THREE.WebGLRenderTarget(RW, RH, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
const renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
composer.addPass(renderPass);
const bloom = new UnrealBloomPass(new THREE.Vector2(RW, RH), 0.6, 0.55, 1.1);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------------------------------------------------------------- utils
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(x, y, s) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y, s, o = 5) { let f = 0, a = 0.5, fr = 1; for (let i = 0; i < o; i++) { f += a * vnoise(x * fr, y * fr, s + i * 17); fr *= 2; a *= 0.5; } return f; }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const lerp = (a, b, t) => a + (b - a) * t;

function canvasTex(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.userData.canvas = c; t.userData.g = g; return t;
}
function pixelTex(w, h, fn, opts) {
  return canvasTex(w, h, g => { const im = g.createImageData(w, h); const d = im.data; const px = [0, 0, 0, 255];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { px[3] = 255; fn(x, y, px); const i = (y * w + x) * 4; d[i] = px[0]; d[i + 1] = px[1]; d[i + 2] = px[2]; d[i + 3] = px[3]; }
    g.putImageData(im, 0, 0); }, opts);
}
const dotTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });

function starField(n, r, seed, size, bright = 1) {
  const R = rng(seed); const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = R() * 2 - 1, th = R() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos.set([r * s * Math.cos(th), r * u, r * s * Math.sin(th)], i * 3);
    const w = (0.45 + R() * 0.55) * bright, k = R(); col.set(k < 0.15 ? [w, w * 0.85, w * 0.7] : k < 0.3 ? [w * 0.8, w * 0.9, w] : [w, w, w], i * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ size: size * SCALE, sizeAttenuation: false, vertexColors: true, map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
}
function sky(scene, seed = 1) {
  const g = new THREE.Group();
  g.add(starField(6000, 900, seed, 2.6, 1.0), starField(500, 900, seed + 1, 5, 1.4), starField(40, 900, seed + 2, 12, 3.0));
  const neb = pixelTex(512, 256, (x, y, p) => { const n = fbm(x / 70, y / 50, seed * 9, 5), m = fbm(x / 40 + 9, y / 30, seed * 5, 4);
    const band = Math.exp(-Math.pow((y / 256 - 0.5 - 0.15 * Math.sin(x / 512 * 6.28)) / 0.18, 2));
    const a = clamp((n - 0.42) * 2.2) * band; p[0] = 40 * a + 30 * m * a; p[1] = 20 * a; p[2] = 70 * a + 20 * m * a; });
  const s = new THREE.Mesh(new THREE.SphereGeometry(950, 48, 24), new THREE.MeshBasicMaterial({ map: neb, side: THREE.BackSide, depthWrite: false }));
  g.add(s); scene.add(g); return g;
}

// ---------------------------------------------------------------- planets
const earthTex = pixelTex(1024, 512, (x, y, p) => { const u = x / 1024, v = y / 512;
  if (Math.abs(v - 0.5) > 0.44 + 0.02 * vnoise(u * 30, 0, 4)) { p[0] = 236; p[1] = 242; p[2] = 248; return; }
  const n = fbm(u * 6, v * 4, 11, 6);
  if (n > 0.54) { const m = fbm(u * 22, v * 14, 5, 4); const dry = fbm(u * 5, v * 3, 8, 3) > 0.55;
    if (dry) { p[0] = 170 + 50 * m; p[1] = 145 + 30 * m; p[2] = 95; } else { p[0] = 60 + 50 * m; p[1] = 125 + 50 * m; p[2] = 55 + 20 * m; } return; }
  const d = fbm(u * 10, v * 8, 3, 3), shelf = clamp((n - 0.48) * 14);
  p[0] = 14 + 20 * d + 30 * shelf; p[1] = 60 + 40 * d + 60 * shelf; p[2] = 140 + 50 * d + 40 * shelf; });
const cloudTex = pixelTex(1024, 512, (x, y, p) => { const c = fbm(x / 1024 * 12, y / 512 * 8, 77, 6); p[0] = p[1] = p[2] = 255; p[3] = 255 * clamp((c - 0.5) * 3.5); });
function makeEarth(r) {
  const g = new THREE.Group();
  const e = new THREE.Mesh(new THREE.SphereGeometry(r, 96, 64), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.6, metalness: 0 }));
  const c = new THREE.Mesh(new THREE.SphereGeometry(r * 1.012, 96, 64), new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, depthWrite: false, roughness: 0.9 }));
  const atm = new THREE.Mesh(new THREE.SphereGeometry(r * 1.04, 96, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { sunDir: { value: new THREE.Vector3(1, 0.5, 0.6).normalize() } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); vW=normalize((modelMatrix*vec4(normal,0.)).xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 sunDir; varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ float f=pow(max(0.0,1.-abs(dot(vN,vV))),3.0); float lit=smoothstep(-0.3,0.4,dot(vW,sunDir)); gl_FragColor=vec4(vec3(0.35,0.65,1.0)*f*2.2*lit,1.0); }`
  }));
  g.add(e, c, atm); g.userData = { e, c }; return g;
}
const moonTex = canvasTex(1024, 512, (g, w, h) => {
  const im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h; const n = fbm(u * 16, v * 8, 21, 6), m = fbm(u * 3, v * 2, 31, 4);
    let c = 150 + 70 * (n - 0.5); if (m > 0.55) c -= 55 * clamp((m - 0.55) * 6); const i = (y * w + x) * 4; d[i] = c; d[i + 1] = c; d[i + 2] = c * 0.98; d[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  const R = rng(5);
  for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, r = Math.pow(R(), 3) * 40 + 3;
    const gr = g.createRadialGradient(x - r * 0.2, y - r * 0.2, r * 0.1, x, y, r);
    gr.addColorStop(0, 'rgba(70,70,70,0.35)'); gr.addColorStop(0.75, 'rgba(90,90,90,0.25)'); gr.addColorStop(0.9, 'rgba(225,225,225,0.45)'); gr.addColorStop(1, 'rgba(225,225,225,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
});

// ---------------------------------------------------------------- spacecraft
const foilBump = pixelTex(256, 256, (x, y, p) => { const n = fbm(x / 9, y / 9, 3, 4) * 0.6 + fbm(x / 3, y / 3, 8, 2) * 0.4; p[0] = p[1] = p[2] = 255 * n; }, { srgb: false, repeat: [2, 2] });
const smPanel = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#d6d9dd'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#c9ccd1' : '#dfe2e6'; g.fillRect(i * w / 6, 0, w / 6, h); }
  g.strokeStyle = '#8a8f96'; g.lineWidth = 2; for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(i * w / 6, 0); g.lineTo(i * w / 6, h); g.stroke(); }
  g.fillStyle = '#25272b'; g.fillRect(0, h * 0.08, w, h * 0.05); g.fillRect(0, h * 0.87, w, h * 0.05);
  g.fillStyle = '#1b1d21'; g.font = 'bold 30px sans-serif'; g.fillText('UNITED STATES', w * 0.05, h * 0.55); });
function makeCSM() {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xe4e6ea, metalness: 0.9, roughness: 0.38, envMap: envTex, envMapIntensity: 0.45 });
  const sm = new THREE.MeshStandardMaterial({ map: smPanel, metalness: 0.4, roughness: 0.5, envMap: envTex, envMapIntensity: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2c30, metalness: 0.7, roughness: 0.45, envMap: envTex });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2.6, 64), sm); s.rotation.x = Math.PI / 2; g.add(s);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.12, 64), dark); cap.rotation.x = Math.PI / 2; cap.position.z = 1.3; g.add(cap);
  const cm = new THREE.Mesh(new THREE.ConeGeometry(1, 1.35, 64), metal); cm.rotation.x = Math.PI / 2; cm.position.z = 1.36 + 0.675; g.add(cm);
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(0.32 + 0.48 * t * t, -t * 1.25)); }
  const bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), new THREE.MeshStandardMaterial({ color: 0x3a3c40, metalness: 0.8, roughness: 0.4, side: THREE.DoubleSide, envMap: envTex }));
  bell.rotation.x = Math.PI / 2; bell.position.z = -1.3; g.add(bell);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; const q = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.32), dark); q.position.set(Math.cos(a) * 1.06, Math.sin(a) * 1.06, 0.6); q.lookAt(0, 0, 0.6); g.add(q); }
  const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1), metal); strut.position.set(0, -1.4, -1.0); g.add(strut);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 12, 0, Math.PI * 2, 0, 0.9), new THREE.MeshStandardMaterial({ color: 0xeeeeee, metalness: 0.3, roughness: 0.5, side: THREE.DoubleSide }));
  dish.position.set(0, -1.95, -1.0); dish.rotation.x = Math.PI; g.add(dish);
  return g;
}
function makeLM() {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xe0a83c, metalness: 1, roughness: 0.32, bumpMap: foilBump, bumpScale: 2.5, envMap: envTex, envMapIntensity: 1.3 });
  const grey = new THREE.MeshStandardMaterial({ color: 0xb8bcc2, metalness: 0.6, roughness: 0.4, envMap: envTex });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1a1b1e, metalness: 0.5, roughness: 0.3, envMap: envTex });
  const ds = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.95, 8), gold); g.add(ds);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 8; const top = new THREE.Vector3(Math.cos(a) * 1.15, 0.2, Math.sin(a) * 1.15), foot = new THREE.Vector3(Math.cos(a) * 2.1, -1.55, Math.sin(a) * 2.1);
    const len = top.distanceTo(foot); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, len), grey); leg.position.copy(top).add(foot).multiplyScalar(0.5); leg.lookAt(foot); leg.rotateX(Math.PI / 2); g.add(leg);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.08, 20), grey); pad.position.copy(foot); g.add(pad); }
  const as = new THREE.Group(); as.position.y = 1.05; g.add(as);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.15, 1.45), grey); as.add(body);
  const front = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.15, 6, 1, false, -Math.PI / 2, Math.PI), grey); front.position.z = 0.72; front.scale.z = 0.5; as.add(front);
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.2, 3), dark); w.position.set(sx * 0.33, 0.25, 1.09); w.rotation.z = sx > 0 ? Math.PI / 2 : -Math.PI / 6; as.add(w); }
  const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.3, 24), grey); hatch.position.y = 0.72; as.add(hatch);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9), grey); ant.position.set(-0.6, 0.9, -0.3); ant.rotation.z = 0.5; as.add(ant);
  const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(0.2 + 0.25 * t * t, -t * 0.55)); }
  const bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8, roughness: 0.4, side: THREE.DoubleSide })); bell.position.y = -0.47; g.add(bell);
  return g;
}
function glowSprite(color, size, strength = 3) {
  const m = new THREE.SpriteMaterial({ map: dotTex, color: new THREE.Color(color).multiplyScalar(strength), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const s = new THREE.Sprite(m); s.scale.setScalar(size); return s;
}

