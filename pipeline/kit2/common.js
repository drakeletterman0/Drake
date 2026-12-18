
// ================================================================ shared shot helpers
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
function kv(t, keys) { return [0, 1, 2].map(i => kf(t, keys.map(k => [k[0], k[1][i]]))); }
function camGo(cam, t, pk, lk, roll = 0) { const p = kv(t, pk), l = kv(t, lk); cam.position.set(p[0], p[1], p[2]); cam.lookAt(l[0], l[1], l[2]); if (roll) cam.rotateZ(roll); }
function shake(cam, t, t0, t1, amt) { if (t < t0 || t > t1) return; const k = amt * (1 - (t - t0) / (t1 - t0)); cam.position.x += k * Math.sin(t * 91); cam.position.y += k * Math.sin(t * 77 + 1); cam.rotateZ(k * 0.05 * Math.sin(t * 63)); }
function newCam(fov = 50) { return new THREE.PerspectiveCamera(fov, RW / RH, 0.05, 4000); }
const easeIn = x => { x = clamp(x); return x * x; };
function sparkle(scene, n, col = new THREE.Color(2, 1.8, 0.8)) { const S = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); scene.add(s); S.push([s, Math.random() * 6.28, 0.5 + Math.random(), Math.random()]); } return S; }
function puffs(scene, n, color = 0x777777, blend = THREE.NormalBlending) { const P = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color, transparent: true, depthWrite: false, opacity: 0, blending: blend })); scene.add(s); P.push([s, Math.random(), Math.random(), Math.random()]); } return P; }
