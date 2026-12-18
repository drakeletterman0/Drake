
// mound at (0,0.5,-18.4), plate at origin. Ball path: from (0.3,2.0,-17.6) to (0,1.0,0.3)
const BALL_A = new THREE.Vector3(0.3, 2.0, -17.6), BALL_B = new THREE.Vector3(0, 1.0, 0.3);
// ---------------------------------------------------------------- P1 0 - 3.76  question: you on the mound
function P1() { const W = stadiumScene(); const { scene, camera, you, ball } = W;
  return { scene, camera, bloom: [0.3, 0.4, 0.96], update(t) { you.kind = t < 1.6 ? 'talk' : 'hips'; you.expr = t < 1.6 ? 'raised' : 'confident'; ball.position.set(0.8, 1.1, -18.0);
    camGo(camera, t, [[0, [30, 40, 50]], [1.8, [10, 8, -4]], [3.76, [2.2, 1.6, -14.2]]], [[0, [0, 0, -30]], [1.8, [0, 1.2, -18]], [3.76, [0, 1.3, -18.4]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- P2 3.76 - 6.4  wind up and let it rip
function P2() { const W = stadiumScene(); const { scene, camera, you, ball } = W; const G = glowBall(scene, 0.13, new THREE.Color(2.5, 2.5, 3)); G.core.visible = G.gl.visible = false;
  const S = sparkle(scene, 30, new THREE.Color(0.8, 1.0, 1.4));
  return { scene, camera, bloom: [0.35, 0.4, 0.95], update(t) { const rel = 5.6; you.kind = t < 4.4 ? 'idle' : t < rel ? 'cheer' : 'point'; you.expr = t < rel ? 'focus' : 'grin'; you.spin = t < rel ? -0.25 * ease(clamp((t - 4.2) / 1.0)) : 0.15;
    if (t < rel) { ball.visible = true; ball.position.set(0.8 - 1.4 * clamp((t - 4.2) / 1.3), 1.2 + 1.6 * clamp((t - 4.2) / 1.3), -18.6); G.core.visible = G.gl.visible = false; }
    else { ball.visible = false; const k = clamp((t - rel) / 0.08); G.core.visible = G.gl.visible = t < rel + 0.12; G.core.position.lerpVectors(BALL_A, BALL_B, k * 0.15); G.gl.position.copy(G.core.position); }
    S.forEach(([s, a, r]) => { const p = clamp((t - rel) / 0.7); s.material.opacity = p > 0 && p < 1 ? 1 - p : 0; s.position.set(0.3 + Math.cos(a) * r * p * 2, 2 + Math.sin(a) * r * p * 2, -17.0 + p * 6); s.scale.setScalar(0.08); s.material.opacity *= 0.6; });
    camGo(camera, t, [[3.76, [3.4, 1.6, -13.6]], [5.5, [2.2, 1.5, -15.0]], [6.4, [1.6, 1.8, -14.6]]], [[3.76, [0, 1.2, -18.4]], [6.4, [0, 1.6, -17.5]]]); shake(camera, t, rel, rel + 0.5, 0.15); you.update(t, camera); } }; }
// air molecule helper: a wall of little blue/white balls (N2 / O2 pairs)
function airWall(scene, n, seed) { const R = rng(seed); const g = new THREE.Group(); const ms = [toon('#6ec6ff'), toon('#e8f6ff'), toon('#ff8a8a')];
  for (let i = 0; i < n; i++) { const m = new THREE.Group(); const c = ms[i % 3]; m.add(M(new THREE.SphereGeometry(0.11, 12, 8), c, -0.07, 0, 0)); m.add(M(new THREE.SphereGeometry(0.11, 12, 8), c, 0.07, 0, 0)); m.userData = { p: [(R() - 0.5) * 3, (R() - 0.5) * 3, (R() - 0.5) * 6], r: R() * 6 }; g.add(m); }
  ink(g); scene.add(g); return g; }
// ---------------------------------------------------------------- P3 6.4 - 10.24  the air can't get out of the way (slow motion)
function P3() { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0e1a3a); const camera = newCam(50); scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x1a1d2e, 1.4)); const d = new THREE.DirectionalLight(0xffffff, 1.4); d.position.set(3, 5, 6); scene.add(d);
  const ball = M(new THREE.SphereGeometry(0.6, 40, 30), toon('#ffffff', { map: ballTex })); ink(ball); scene.add(ball); const glow = glowSprite(0xbfe0ff, 4, 0.8); scene.add(glow);
  const air = airWall(scene, 260, 7); const lines = []; for (let i = 0; i < 40; i++) { const l = M(new THREE.CylinderGeometry(0.01, 0.01, 2 + Math.random() * 3, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 })); l.rotation.x = Math.PI / 2; l.userData = { p: [(Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, Math.random() * 20] }; scene.add(l); lines.push(l); }
  return { scene, camera, bloom: [0.5, 0.45, 0.85], update(t) { const z = -(t - 6.4) * 0.8; ball.position.set(0, 0, z); ball.rotation.x = t * 3; glow.position.copy(ball.position); glow.material.opacity = 0.3 + 0.5 * clamp((t - 8.4) / 1.5);
    air.children.forEach(m => { const u = m.userData; const ahead = u.p[2] - 2 + z; const pile = clamp((t - 8.3) / 1.6); const zz = ahead < z - 0.6 ? ahead : z - 0.65 - Math.abs(u.p[2]) * 0.06 * (1 - pile * 0.8); const spread = Math.max(0.5, 1 - pile * 0.5);
      m.position.set(u.p[0] * spread, u.p[1] * spread, Math.min(zz, z - 0.62)); m.rotation.set(u.r + t, u.r * 2 + t, 0); });
    lines.forEach(l => { const u = l.userData.p; l.position.set(u[0], u[1], z + 8 - ((u[2] + t * 30) % 20)); });
    camGo(camera, t, [[6.4, [3.2, 1.2, 3.5]], [10.24, [2.4, 0.8, -1.2]]], [[6.4, [0, 0, -0.5]], [10.24, [0, 0, -3.6]]]); } }; }
// ---------------------------------------------------------------- P4 10.24 - 14.16  air atoms fuse with the ball
function P4() { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a1026); const camera = newCam(50); scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x1a1d2e, 1.2));
  const ball = M(new THREE.SphereGeometry(0.6, 40, 30), new THREE.MeshToonMaterial({ map: ballTex, gradientMap: toonGrad, emissive: new THREE.Color(1.0, 0.55, 0.2), emissiveIntensity: 0 })); ink(ball); scene.add(ball); scene.children.forEach(o => { if (o.isHemisphereLight) o.intensity = 0.9; });
  const air = airWall(scene, 160, 9); const flashes = sparkle(scene, 60, new THREE.Color(3, 2.6, 1.6)); const glow = glowSprite(0xffb050, 1.8, 0.35); scene.add(glow);
  return { scene, camera, bloom: [0.3, 0.4, 0.92], update(t) { ball.position.set(0, 0, 0); ball.rotation.x = t * 4; const h = clamp((t - 11.0) / 2.5); ball.material.emissiveIntensity = 0.5 * h; glow.material.opacity = 0.1 + 0.3 * h; glow.scale.setScalar(1.8 + 0.8 * h);
    air.children.forEach((m, i) => { const u = m.userData; const ph = ((t * 0.9 + u.r) % 1); m.position.set(u.p[0] * (1 - ph) * 0.8, u.p[1] * (1 - ph) * 0.8, -4 + ph * 3.4); m.visible = ph < 0.95; });
    flashes.forEach(([s, a, r, q]) => { const ph = ((t * 2.3 + q) % 1); s.position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.55, -0.45); s.scale.setScalar(0.12 + ph * 0.4); s.material.opacity = 0.8 * (1 - ph) * (t > 10.9 ? 1 : 0); });
    camGo(camera, t, [[10.24, [3.4, 1.2, 1.6]], [14.16, [2.4, 0.8, 1.2]]], [[10.24, [0, 0, -1.2]], [14.16, [0, 0, -0.8]]]); } }; }
// ---------------------------------------------------------------- P5 14.16 - 17.48  gamma rays
function P5() { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05060f); const camera = newCam(50); nightSky(scene, 3, false);
  const core = M(new THREE.SphereGeometry(0.7, 32, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.4, 1.1) })); scene.add(core); const glow = glowSprite(0xffe0a0, 4, 0.8); scene.add(glow);
  const rays = []; const R = rng(5); for (let i = 0; i < 70; i++) { const d = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(); const r = M(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.4, 0.8), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
    r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); r.userData = { d, ph: R(), sp: 6 + R() * 6 }; scene.add(r); rays.push(r); }
  return { scene, camera, bloom: [0.4, 0.4, 0.9], update(t) { const k = clamp((t - 15.8) / 0.4); core.scale.setScalar(1 + 0.2 * Math.sin(t * 30)); glow.scale.setScalar(4 + 3 * k);
    rays.forEach(r => { const u = r.userData; const L = ((t * 1.2 + u.ph) % 1) * u.sp * (0.4 + k); r.scale.y = Math.max(0.01, L); r.position.copy(u.d.clone().multiplyScalar(0.7 + L / 2)); r.material.opacity = 0.25 + 0.45 * k; });
    camGo(camera, t, [[14.16, [0, 1, 9]], [17.48, [4, 2, 6]]], [[14.16, [0, 0, 0]], [17.48, [0, 0, 0]]]); shake(camera, t, 15.85, 16.6, 0.2); } }; }
// ---------------------------------------------------------------- P6 17.48 - 21.2  plasma bubble explodes out from the mound
function P6() { const W = stadiumScene(); const { scene, camera, you, ball } = W; ball.visible = false;
  const bub = M(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.55, 1.3), transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); bub.position.set(0.3, 1.6, -17.0); scene.add(bub);
  const rim = M(new THREE.SphereGeometry(1.02, 48, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float f=pow(max(0.0,1.-abs(dot(vN,vV))),2.0); gl_FragColor=vec4(vec3(1.4,1.2,2.6)*f*k,1.); }` })); bub.add(rim);
  const core = glowBall(scene, 0.2, new THREE.Color(3, 3, 3));
  return { scene, camera, bloom: [0.5, 0.45, 0.85], update(t) { const k = easeOut(clamp((t - 17.6) / 3.0)); bub.scale.setScalar(0.5 + 11 * k); core.core.position.lerpVectors(BALL_A, BALL_B, clamp((t - 17.5) / 3.6)); core.gl.position.copy(core.core.position);
    you.kind = 'reach'; you.expr = t < 18.4 ? 'wow' : 'scream'; you.spin = -0.2 * k;
    camGo(camera, t, [[17.48, [8, 4, -4]], [21.2, [22, 12, 14]]], [[17.48, [0, 1.6, -17]], [21.2, [0, 2.5, -16]]]); shake(camera, t, 17.6, 19.0, 0.12); you.update(t, camera); } }; }
// ---------------------------------------------------------------- P7 21.2 - 24.83  home plate in ~70 nanoseconds
function P7() { const W = stadiumScene(); const { scene, camera, you, ball, st } = W; ball.visible = false; const core = glowBall(scene, 0.2, new THREE.Color(3, 3, 3));
  const streak = M(new THREE.CylinderGeometry(0.08, 0.08, 1, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.4, 3), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); streak.rotation.x = Math.PI / 2; scene.add(streak);
  return { scene, camera, bloom: [0.45, 0.45, 0.88], update(t) { const k = ease(clamp((t - 21.6) / 2.6)); const P = new THREE.Vector3().lerpVectors(BALL_A, BALL_B, k); core.core.position.copy(P); core.gl.position.copy(P);
    const L = Math.max(0.01, BALL_A.distanceTo(P)); streak.scale.y = L; streak.position.lerpVectors(BALL_A, P, 0.5); you.kind = 'point'; you.expr = 'wow';
    camGo(camera, t, [[21.2, [3, 1.4, -6]], [24.83, [2, 1.2, 3.4]]], [[21.2, [0, 1.4, -12]], [24.83, [0, 1.1, 0]]]); you.update(t, camera); } }; }
// ---------------------------------------------------------------- P8 24.83 - 26.88  the batter wouldn't even see you throw it
function P8() { const W = stadiumScene(); const { scene, camera, you, ball, st } = W; ball.visible = false; const core = glowBall(scene, 0.25, new THREE.Color(3, 3, 3)); core.core.position.set(-0.4, 1.4, -1.6); core.gl.position.copy(core.core.position); st.userData.cutout.parent.visible = false;
  return { scene, camera, bloom: [0.45, 0.45, 0.88], update(t) { you.kind = 'cheer'; you.expr = 'focus'; you.spin = -0.25;
    camGo(camera, t, [[24.83, [-1.6, 1.6, 2.8]], [26.88, [-1.3, 1.5, 1.6]]], [[24.83, [0, 1.4, -18]], [26.88, [0, 1.4, -18]]]); setFov(camera, kf(t, [[24.83, 40], [26.88, 30]])); you.update(t, camera); } }; }
// ---------------------------------------------------------------- P9 26.88 - 30.96  the light of your throw arrives with the ball (race)
function P9() { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b1430); const camera = newCam(50); nightSky(scene, 9, false); scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x1a1d2e, 1.2));
  const track = new THREE.Group(); for (let i = 0; i < 2; i++) { const lane = M(BOX(40, 0.1, 1.6), toon(i ? '#2f6fd8' : '#ffd23a'), 0, -0.6, i * 2.2 - 1.1); track.add(lane); } const fin = M(BOX(0.3, 3, 5), toon('#ffffff'), 14, 0.8, 0); track.add(fin); ink(track); scene.add(track);
  const ball = M(new THREE.SphereGeometry(0.45, 32, 24), toon('#ffffff', { map: ballTex })); ink(ball); scene.add(ball);
  const photon = M(new THREE.SphereGeometry(0.4, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.4, 0.7) })); scene.add(photon); const pg = glowSprite(0xffe080, 1.8, 0.8); scene.add(pg);
  const trailB = glowSprite(0xbfe0ff, 2, 0.8); scene.add(trailB);
  return { scene, camera, bloom: [0.8, 0.5, 0.7], update(t) { const k = ease(clamp((t - 27.3) / 2.8)); const xb = lerp(-16, 13.6, k), xp = lerp(-16, 13.65, Math.min(1, k * 1.002));
    ball.position.set(xb, 0.2, 1.1); ball.rotation.z = -t * 10; photon.position.set(xp, 0.2, -1.1); pg.position.copy(photon.position); trailB.position.set(xb - 0.6, 0.2, 1.1);
    const cx = Math.min(xb, 12); camera.position.set(cx + 3.5, 2.6, 8.5); camera.lookAt(cx + 1.2, 0, 0); } }; }
// ---------------------------------------------------------------- P10 30.96 - 34.32  everything within about a mile flattened
function P10() { const scene = new THREE.Scene(); const camera = newCam(50); daySky(scene); scene.fog = new THREE.Fog(0xbfe6ff, 1600, 3800);
  const st = makeStadium(); scene.add(st); const L = lightRig(scene, 'day'); L.sun.position.set(80, 120, 60);
  const R = rng(13); const city = new THREE.Group(); for (let i = 0; i < 140; i++) { const a = R() * 6.28, d = 140 + R() * 500, h = 10 + R() * 60; const b = M(BOX(12 + R() * 14, h, 12 + R() * 14), toon(['#8fa3c8', '#a7b6d6', '#7c8fb8', '#c9b8a0'][i % 4]), Math.sin(a) * d, h / 2, Math.cos(a) * d - 20); b.userData = { d, h, a }; city.add(b); } ink(city); scene.add(city);
  const fire = M(new THREE.SphereGeometry(1, 48, 32), toon('#ff6a1c', { emissive: new THREE.Color(0.9, 0.3, 0.02), emissiveIntensity: 0.8 })); fire.position.set(0, 0, -10); scene.add(fire); ink(fire);
  const fire2 = M(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 0.75, 0.25) })); fire2.position.copy(fire.position); scene.add(fire2);
  const ring = M(new THREE.TorusGeometry(1, 0.06, 8, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 2, 2), transparent: true })); ring.rotation.x = Math.PI / 2; ring.position.y = 2; scene.add(ring);
  const smoke = puffs(scene, 90, 0x3a3532);
  return { scene, camera, bloom: [0.4, 0.45, 0.9], update(t) { const k = easeOut(clamp((t - 31.2) / 2.6)); fire.scale.set(30 + 250 * k, (30 + 250 * k) * 0.55, 30 + 250 * k); fire2.scale.copy(fire.scale).multiplyScalar(0.92);
    ring.scale.setScalar(20 + 900 * k); ring.material.opacity = 1 - k; const R0 = 30 + 250 * k;
    city.children.forEach(b => { const u = b.userData; const hit = u.d < R0 * 1.15; b.scale.y = hit ? Math.max(0.05, 1 - clamp((R0 * 1.15 - u.d) / 40)) : 1; b.position.y = u.h * b.scale.y / 2; });
    st.visible = k < 0.05; smoke.forEach(([s, a, b2, c]) => { const ph = (t * 0.3 + a) % 1; const ang = b2 * 6.28; s.position.set(Math.cos(ang) * R0 * (0.6 + c * 0.6), 20 + ph * 200 * k, Math.sin(ang) * R0 * (0.6 + c * 0.6) - 10); s.scale.setScalar(60 + ph * 120); s.material.opacity = 0.6 * k * (1 - ph); });
    camGo(camera, t, [[30.96, [500, 300, 900]], [34.32, [700, 420, 1200]]], [[30.96, [0, 40, -10]], [34.32, [0, 90, -10]]]); shake(camera, t, 31.2, 33.0, 4); } }; }
// ---------------------------------------------------------------- P11 34.32 - 38.64  the rulebook: hit by pitch
function rulebook() { const g = new THREE.Group(); const cover = M(BOX(2.2, 0.15, 3), toon('#8b1e2b'), 0, 0, 0); g.add(cover);
  const pages = new THREE.Group(); const pt = canvasTex(512, 512, (c) => { c.fillStyle = '#fdf6e3'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#333'; for (let y = 60; y < 480; y += 26) c.fillRect(40, y, 300 + Math.random() * 130, 8); c.fillStyle = '#e0142c'; c.font = '700 54px Fredoka'; c.fillText('HIT BY PITCH', 50, 280); c.strokeStyle = '#e0142c'; c.lineWidth = 6; c.strokeRect(36, 228, 440, 72); });
  const pl = M(new THREE.PlaneGeometry(2.0, 2.8), toon('#ffffff', { map: pt })); pl.rotation.x = -Math.PI / 2; pl.position.set(0, 0.1, 0); pl.userData.noInk = true; pages.add(pl); g.add(pages);
  const title = canvasTex(512, 640, (c) => { c.fillStyle = '#8b1e2b'; c.fillRect(0, 0, 512, 640); c.fillStyle = '#ffd23a'; c.font = '700 72px Fredoka'; c.textAlign = 'center'; c.fillText('OFFICIAL', 256, 250); c.fillText('RULES', 256, 340); c.font = '700 40px Fredoka'; c.fillText('BASEBALL', 256, 420); });
  const lid = new THREE.Group(); lid.position.set(-1.1, 0.1, 0); const lc = M(BOX(2.2, 0.12, 3), toon('#ffffff', { map: title }), 1.1, 0, 0); lid.add(lc); g.add(lid); ink(g); g.userData.lid = lid; return g; }
function P11() { const scene = new THREE.Scene(); const camera = newCam(46); scene.background = new THREE.Color(0x5a4a44); scene.fog = new THREE.Fog(0x5a4a44, 20, 140);
  scene.add(new THREE.HemisphereLight(0xffd6b0, 0x3a2a24, 1.3)); const d = new THREE.DirectionalLight(0xffc890, 1.4); d.position.set(5, 10, 6); scene.add(d);
  const ground = M(new THREE.PlaneGeometry(300, 300, 60, 60), toon('#4a3e38')); const gp = ground.geometry.attributes.position; for (let i = 0; i < gp.count; i++) { const r = Math.hypot(gp.getX(i), gp.getY(i)); gp.setZ(i, -8 * Math.exp(-r * r / 3000) + fbm(gp.getX(i) / 9, gp.getY(i) / 9, 3, 3) * 1.4); } ground.geometry.computeVertexNormals(); ground.rotation.x = -Math.PI / 2; ground.userData.noInk = true; scene.add(ground);
  const book = rulebook(); book.position.set(0, -7.2, 0); book.rotation.y = 0.3; scene.add(book);
  const smoke = puffs(scene, 50, 0x2a2522); const embers = sparkle(scene, 40, new THREE.Color(2.4, 1.2, 0.4));
  return { scene, camera, bloom: [0.5, 0.45, 0.85], update(t) { book.userData.lid.rotation.z = -Math.PI * 0.98 * ease(clamp((t - 35.0) / 1.0));
    smoke.forEach(([s, a, b, c]) => { const ph = (t * 0.25 + a) % 1; s.position.set((b - 0.5) * 30, -7 + ph * 20, (c - 0.5) * 30 - 6); s.scale.setScalar(4 + ph * 10); s.material.opacity = 0.5 * (1 - ph); });
    embers.forEach(([s, a, r, q]) => { const ph = (t * 0.5 + q) % 1; s.position.set(Math.cos(a) * r * 6, -7 + ph * 8, Math.sin(a) * r * 6 - 2); s.scale.setScalar(0.15); s.material.opacity = 1 - ph; });
    camGo(camera, t, [[34.32, [3, -2.5, 7]], [38.64, [0.6, -4.2, 2.6]]], [[34.32, [0, -7.2, 0]], [38.64, [0, -7.1, 0]]]); } }; }
// ---------------------------------------------------------------- P12 38.64 - END  take your base
function P12() { const scene = new THREE.Scene(); const camera = newCam(48); scene.background = new THREE.Color(0x5a4a44); scene.fog = new THREE.Fog(0x5a4a44, 25, 160);
  scene.add(new THREE.HemisphereLight(0xffd6b0, 0x3a2a24, 1.3)); const d = new THREE.DirectionalLight(0xffc890, 1.4); d.position.set(5, 10, 6); scene.add(d);
  const ground = M(new THREE.PlaneGeometry(300, 300, 40, 40), toon('#4a3e38')); ground.rotation.x = -Math.PI / 2; ground.userData.noInk = true; scene.add(ground);
  const base = M(BOX(0.9, 0.2, 0.9), toon('#ffffff'), 1.5, 0.1, 2.6); base.rotation.y = Math.PI / 4; scene.add(base); ink(base);
  const sb = new THREE.Group(); sb.position.set(-2, 0, -14); sb.rotation.z = 0.12; sb.add(M(BOX(0.6, 9, 0.6), toon('#5b5f6a'), -4, 4.5, 0)); sb.add(M(BOX(0.6, 9, 0.6), toon('#5b5f6a'), 4, 4.5, 0)); sb.add(M(BOX(10, 5.2, 0.6), toon('#2b2d33'), 0, 9.5, 0));
  const scr = M(new THREE.PlaneGeometry(9.4, 4.6), new THREE.MeshBasicMaterial({ map: scoreboardTex('hbp') }), 0, 9.5, 0.32); scr.userData.noInk = true; sb.add(scr); ink(sb); scene.add(sb);
  const arrow = M(new THREE.ConeGeometry(0.4, 0.9, 3), toon('#ffd23a'), 1.5, 1.4, 2.6); arrow.rotation.x = Math.PI; scene.add(arrow); ink(arrow);
  const you = makeChar({ suit: '#4a3e38', hoodie: true, shoe: '#2b2d33', cap: '#1d2c6b' }, 1.7); you.group.position.set(-0.5, 0, 3.4); scene.add(you.group); tintChar(you, 0.72);
  const smoke = puffs(scene, 40, 0x2a2522);
  return { scene, camera, bloom: [0.45, 0.45, 0.85], update(t) { arrow.position.y = 1.4 + 0.2 * Math.sin(t * 6); scr.material.color.setScalar(Math.floor(t * 4) % 2 ? 1 : 0.75);
    you.kind = t < 40.4 ? 'shrug' : 'point'; you.expr = t < 40.4 ? 'sideeye' : 'grin';
    smoke.forEach(([s, a, b, c]) => { const ph = (t * 0.25 + a) % 1; s.position.set((b - 0.5) * 40, ph * 20, (c - 0.5) * 30 - 16); s.scale.setScalar(4 + ph * 10); s.material.opacity = 0.45 * (1 - ph); });
    camGo(camera, t, [[38.64, [0.8, 2.4, 12.5]], [42.4, [1.4, 2.8, 14.5]]], [[38.64, [-0.2, 4.4, -3]], [42.4, [-0.2, 4.8, -4]]]); you.update(t, camera); } }; }
