
// ================================================================ VOLCANO WORLD
const LAVA_FRAG = `uniform float t; uniform float hot; varying vec3 vW;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n1(p);p*=2.03;a*=.5;}return s;}
vec2 cell(vec2 p){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=vec2(h1(i+g),h1(i+g+17.));o=.5+.4*sin(t*.3+6.28*o);float d=length(g+o-f);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}return vec2(d1,d2);}
void main(){vec2 q=vW.xz*.16; vec2 p=q+vec2(fb(q*.4+t*.05),fb(q*.4-t*.04))*1.4; vec2 c=cell(p);
float crack=1.-smoothstep(0.,.10+.10*fb(p*3.),c.y-c.x); float glow=fb(p*1.3+t*.12);
vec3 crust=mix(vec3(.09,.045,.04),vec3(.24,.12,.08),fb(p*5.));
vec3 hotc=mix(vec3(.95,.28,.04),vec3(1.,.72,.22),glow);
float k=clamp(crack+.35*smoothstep(.5,.85,glow),0.,1.);
gl_FragColor=vec4(mix(crust,hotc*hot,k),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
function lavaMat(hot = 1) { return new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, hot: { value: hot } },
  vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, fragmentShader: LAVA_FRAG }); }
const volRockTex = pixelTex(256, 256, (x, y, px) => { const n = fbm(x / 22, y / 22, 31, 5), m = fbm(x / 6, y / 6, 32, 3); const v = 40 + n * 70 + m * 30; const red = m > 0.62 ? 18 : 0; px[0] = v + 8 + red; px[1] = v * 0.86; px[2] = v * 0.8; }, { repeat: [6, 3] });
const volRockTex2 = pixelTex(256, 256, (x, y, px) => { const n = fbm(x / 22, y / 22, 33, 5), m = fbm(x / 6, y / 6, 34, 3); const v = 46 + n * 70 + m * 30; px[0] = v + 6; px[1] = v * 0.88; px[2] = v * 0.84; }, { repeat: [10, 2] });
function duskSky(scene) { const t = canvasTex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c1640'); gr.addColorStop(0.42, '#5a2d6e'); gr.addColorStop(0.7, '#d4573a'); gr.addColorStop(0.86, '#ffb15a'); gr.addColorStop(1, '#ffd890'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const s = M(new THREE.SphereGeometry(1800, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false })); s.userData.noInk = true; scene.add(s);
  const st = starField(400, 1600, 7, 3, 0.6); st.position.y = 400; scene.add(st); return s; }
// the volcano cone (outside)
function makeCone() { const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40; const r = 18 + 300 * Math.pow(k, 1.6); const y = 120 - 120 * Math.pow(k, 0.85); pts.push(new THREE.Vector2(r, y)); }
  const geo = new THREE.LatheGeometry(pts, 160); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); const a = Math.atan2(z, x); const d = 1 + 0.08 * (fbm(a * 4 + 9, y / 30, 41, 4) - 0.5) + 0.05 * Math.sin(a * 9 + y / 9); p.setX(i, x * d); p.setZ(i, z * d); p.setY(i, y + 4 * (fbm(x / 30, z / 30, 42, 3) - 0.5)); }
  geo.computeVertexNormals(); const cone = M(geo, toon('#ffffff', { map: volRockTex })); cone.userData.noInk = true; g.add(cone);
  // rim lip and inner glow
  const lip = M(new THREE.TorusGeometry(18.5, 1.0, 10, 80), toon('#7a5a4c', { map: volRockTex2 }), 0, 119, 0); lip.rotation.x = Math.PI / 2; g.add(lip);
  const inner = M(new THREE.CylinderGeometry(17, 10, 30, 48, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.16, 0.05), side: THREE.BackSide }), 0, 105, 0); inner.userData.noInk = true; g.add(inner); const pool = M(new THREE.CircleGeometry(16.5, 48), lavaMat(1)); pool.rotation.x = -Math.PI / 2; pool.position.y = 104; pool.userData.noInk = true; pool.userData.lava = true; g.add(pool);
  // lava rivers down the flank
  const R = rng(51); for (let j = 0; j < 5; j++) { const a0 = 0.5 + j * 0.35 + R() * 0.2; const curve = []; for (let i = 0; i <= 24; i++) { const k = i / 24; const r = 19 + 280 * Math.pow(k, 1.6); const y = 120 - 120 * Math.pow(k, 0.85) + 0.6; const a = a0 + 0.12 * Math.sin(k * 7 + j); curve.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
    const tube = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve), 80, 1.6 + j * 0.3, 6, false), lavaMat(1.0)); tube.userData.noInk = true; tube.userData.lava = true; g.add(tube); }
  return g; }
function volcanoOutside() { const scene = new THREE.Scene(); const camera = newCam(46); duskSky(scene); scene.fog = new THREE.Fog(0x7a3d55, 300, 1500);
  scene.add(new THREE.HemisphereLight(0xffc49a, 0x2a1c2a, 1.1)); const sun = new THREE.DirectionalLight(0xffa868, 1.8); sun.position.set(-200, 120, -300); scene.add(sun);
  const cone = makeCone(); scene.add(cone); const ground = M(new THREE.CircleGeometry(2500, 64), toon('#2c2028', { map: volRockTex2 })); ground.rotation.x = -Math.PI / 2; ground.userData.noInk = true; scene.add(ground);
  const R = rng(61); for (let i = 0; i < 9; i++) { const a = -1.2 - i * 0.28, d = 900 + R() * 300, h = 80 + R() * 140; const m = M(new THREE.ConeGeometry(160 + R() * 120, h, 7), toon('#3b2440'), Math.cos(a) * d, h / 2 - 2, Math.sin(a) * d); m.userData.noInk = true; scene.add(m); }
  const plume = puffs(scene, 70, 0x2a2228); const glow = glowSprite(0xff7a30, 70, 0.9); glow.position.set(0, 128, 0); scene.add(glow);
  const pl = new THREE.PointLight(0xff6a20, 3, 120, 1.2); pl.position.set(0, 125, 0); scene.add(pl);
  const you = makeChar(YOU, 1.7); you.group.position.set(-18.6, 120.05, 0); scene.add(you.group); tintChar(you, 0.82);
  const lavas = []; cone.traverse(o => o.userData.lava && lavas.push(o.material));
  return { scene, camera, cone, you, lavas, upd(t) { lavas.forEach(m => m.uniforms.t.value = t); plume.forEach(([s, a, b, c]) => { const ph = (t * 0.06 + a) % 1; s.position.set((b - 0.5) * 30 + ph * 90, 128 + ph * 260, (c - 0.5) * 30 - ph * 40); s.scale.setScalar(25 + ph * 110); s.material.opacity = 0.85 * Math.min(1, ph * 6) * (1 - ph); }); } }; }
// inside the crater: lava lake at y = 0, walls radius 46
function craterScene(o = {}) { const scene = new THREE.Scene(); const camera = newCam(o.fov || 50); scene.background = new THREE.Color(0x1a0c10); scene.fog = new THREE.Fog(0x3a1a18, 30, 160);
  scene.add(new THREE.HemisphereLight(0xffb070, 0x2a1010, 0.9)); const up = new THREE.DirectionalLight(0xff8040, 1.6); up.position.set(0, -5, 10); scene.add(up);
  const key = new THREE.DirectionalLight(0xffd0a0, 0.9); key.position.set(10, 30, 20); scene.add(key);
  const lava = M(new THREE.PlaneGeometry(220, 220, 1, 1), lavaMat(o.hot || 1)); lava.rotation.x = -Math.PI / 2; lava.userData.noInk = true; scene.add(lava);
  const wg = new THREE.CylinderGeometry(46, 52, 90, 96, 12, true); const wp = wg.attributes.position; for (let i = 0; i < wp.count; i++) { const x = wp.getX(i), z = wp.getZ(i), y = wp.getY(i); const a = Math.atan2(z, x); const d = 1 + 0.12 * (fbm(a * 5, y / 12, 71, 4) - 0.5); wp.setX(i, x * d); wp.setZ(i, z * d); }
  wg.computeVertexNormals(); const wall = M(wg, toon('#ffffff', { map: volRockTex, side: THREE.BackSide }), 0, 42, 0); wall.userData.noInk = true; scene.add(wall);
  const sky = M(new THREE.CircleGeometry(60, 48), new THREE.MeshBasicMaterial({ color: 0x4a2a5a, fog: false })); sky.rotation.x = Math.PI / 2; sky.position.y = 86; sky.userData.noInk = true; scene.add(sky);
  // rocky islands / crust slabs
  const R = rng(o.seed || 81); for (let i = 0; i < 14; i++) { const a = R() * 6.28, d = 14 + R() * 26; const r = M(new THREE.DodecahedronGeometry(1 + R() * 2.4, 0), toon('#2b1d1c', { map: volRockTex2 }), Math.cos(a) * d, -0.4, Math.sin(a) * d); r.scale.y = 0.45; r.rotation.y = R() * 6; ink(r); scene.add(r); }
  const pl = new THREE.PointLight(0xff6a20, 2.4, 40, 1.5); pl.position.set(0, 2.5, 0); scene.add(pl);
  const embers = sparkle(scene, 60, new THREE.Color(1.4, 0.6, 0.15)); const smoke = puffs(scene, 30, 0x2a1a1a);
  const you = makeChar(YOU, 1.7); scene.add(you.group); tintChar(you, 0.8);
  return { scene, camera, lava, you, pl, upd(t, cx = 0, cz = 0) { lava.material.uniforms.t.value = t;
    embers.forEach(([s, a, r, q]) => { const ph = (t * 0.25 + q) % 1; s.position.set(cx + Math.cos(a) * r * 18, 0.3 + ph * 12, cz + Math.sin(a) * r * 18); s.scale.setScalar(0.12 + 0.1 * r); s.material.opacity = (1 - ph) * 0.9; });
    smoke.forEach(([s, a, b, c]) => { const ph = (t * 0.07 + a) % 1; s.position.set(cx + (b - 0.5) * 60, 4 + ph * 50, cz + (c - 0.5) * 60 - 10); s.scale.setScalar(10 + ph * 25); s.material.opacity = 0.5 * Math.min(1, ph * 5) * (1 - ph); }); } }; }
// lava pool interactions
function splashRing(scene) { const r = M(new THREE.TorusGeometry(1, 0.12, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.55, 0.15), transparent: true })); r.rotation.x = Math.PI / 2; r.userData.noInk = true; scene.add(r); return r; }
function drops(scene, n, seed) { const R = rng(seed); const D = []; const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.5, 0.1) }); for (let i = 0; i < n; i++) { const m = M(new THREE.SphereGeometry(0.12 + R() * 0.25, 10, 8), mat); m.userData.v = [(R() - 0.5) * 14, 6 + R() * 10, (R() - 0.5) * 14]; m.userData.noInk = true; scene.add(m); D.push(m); } return D; }
function flyDrops(D, t, t0, o) { const dt = t - t0; D.forEach(m => { const v = m.userData.v; m.visible = dt > 0 && dt < 3; m.position.set(o[0] + v[0] * dt, Math.max(-0.2, o[1] + v[1] * dt - 9.8 * dt * dt), o[2] + v[2] * dt); m.scale.set(1, 1 + 0.6 * Math.abs(v[1] - 19.6 * dt) / 16, 1); }); }
