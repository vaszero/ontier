import * as T from './three.module.min.js';
// 온티어 = 가운데 민트 유리 구슬 + 세 갈래 색 캡슐 9개. 장마다 window.SCENE에 맞춰 모양을 바꾼다.
const cv = document.querySelector('#gl'), still = matchMedia('(prefers-reduced-motion:reduce)').matches || /pdf/.test(location.search);
let r; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { cv.remove(); }
if (r) start();

function start() {
  const S = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .5, 200);
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = T.SRGBColorSpace;
  { const R = new T.Scene(), q = new T.BoxGeometry(1, 1, 1), add = (c, k, w, h, d, x, y, z, side) => { const o = new T.Mesh(q, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side })); o.scale.set(w, h, d); o.position.set(x, y, z); R.add(o); };
    add('#eef1ec', .55, 24, 14, 24, 0, 0, 0, T.BackSide); add('#fffaf2', 9, 8, .1, 3, -3, 6.5, 2); add('#d9f3ee', 4, .1, 4, 6, -11.5, 2, 1); add('#ffe6d8', 4, .1, 6, 4, 11.5, 2, 3); add('#ffffff', 3, 6, 2, .1, 1, 2, 11.5);
    S.environment = new T.PMREMGenerator(r).fromScene(R, .03).texture; }
  S.add(new T.HemisphereLight('#fffaf2', '#cfdcd6', .6));
  const sun = new T.DirectionalLight('#fff6ea', 2.0); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -.0004;
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 }); S.add(sun);
  const W = new T.Group(); S.add(W); sun.target = W;
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .13 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; W.add(floor);

  // 가운데 구슬 (홈페이지 첫 화면과 같은 민트)
  const orb = new T.Mesh(new T.SphereGeometry(1.15, 64, 48), new T.MeshPhysicalMaterial({ color: '#5fcfbf', roughness: .12, clearcoat: 1, clearcoatRoughness: .08, sheen: .4, emissive: '#1a8f80', emissiveIntensity: .12 }));
  orb.castShadow = true; W.add(orb);
  // 세 갈래 캡슐: 조직(진한 청록) · 일(남색) · 워크숍(산호)
  const COL = ['#0f6b61', '#1f8f80', '#3fb3a1', '#2c5d86', '#4a7fae', '#7aa6cf', '#e0744f', '#ee9a72', '#f3bd8c'];
  const geo = new T.CapsuleGeometry(.36, .7, 8, 24);
  const B = COL.map((c, k) => { const m = new T.Mesh(geo, new T.MeshPhysicalMaterial({ color: c, roughness: .28, clearcoat: .9, clearcoatRoughness: .18, emissive: c, emissiveIntensity: 0 })); m.castShadow = m.receiveShadow = true; m.position.set((k - 4) * 1.2, 7, 0); m.userData.ph = k * .9; W.add(m); return m; });

  const E = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
  const P = (x, y, z, q = E(0, 0, 0), s = 1) => ({ x, y, z, q, s });
  const ring = (k, rad, y, tilt) => { const g = Math.floor(k / 3), n = k % 3, a = n / 3 * Math.PI * 2 + g * .9; return P(Math.cos(a) * rad, y + g * .05 + Math.sin(a) * tilt * (g - 1), Math.sin(a) * rad, E(Math.PI / 2, -a, 0)); };
  const F = {
    cover: { b: COL.map((_, k) => { const g = Math.floor(k / 3), n = k % 3, a = n / 3 * Math.PI * 2 + g * 2.1, rad = 2.3 + g * .25; return P(Math.cos(a) * rad, 2.2 + (g - 1) * .95, Math.sin(a) * rad, E(Math.PI / 2, -a, 0)); }), orb: [0, 2.2, 0], spin: 1 },
    about: { b: COL.map((_, k) => { const a = k / 9 * Math.PI * 2; return P(Math.cos(a) * 2.5, .75, Math.sin(a) * 2.5, E(0, -a, 0)); }), orb: [0, 1.4, 0] },
    three: { b: COL.map((_, k) => { const g = Math.floor(k / 3), n = k % 3; return P((g - 1) * 2.2, .5 + n * 1.0, 0, E(0, 0, Math.PI / 2)); }), orb: [0, 4.2, -1.5], low: 1 },
    day: { b: COL.map((_, k) => P((k - 4) * 1.02, .5, 0, E(0, 0, 0))), orb: 'arc' },
    report: { b: COL.map((_, k) => { const h = [.9, 1.4, 2.0, 1.1, 1.7, 2.3, 1.3, 1.9, 2.6][k]; return P((k - 4) * .9, .36, 0, E(0, 0, Math.PI / 2), 1); }), bars: 1, orb: [3.4, 3.2, -.5] },
    team: { b: COL.map((_, k) => P((k - 4) * .95, .36, 0, E(0, 0, Math.PI / 2), .7)), orb: [4.9, .8, 0], low: 1 },
  };
  const BAR = [1.2, 1.8, 2.6, 1.5, 2.2, 3.0, 1.7, 2.5, 3.4];

  const D = 34; cam.position.set(0, 7.5, D); cam.lookAt(new T.Vector3(0, 2.6, 0));
  function size() { const w = innerWidth, h2 = innerHeight; r.setSize(w, h2, false); cam.aspect = w / h2; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
  addEventListener('resize', size); size();
  function anchor(px, py) { const sc = Math.min(innerWidth / 1920, innerHeight / 1080), sx = innerWidth / 2 + (px - 960) * sc, sy = innerHeight / 2 + (py - 540) * sc;
    const v = new T.Vector3(sx / innerWidth * 2 - 1, -(sy / innerHeight) * 2 + 1, .5).unproject(cam).sub(cam.position).normalize(); const t = -cam.position.z / v.z; return cam.position.clone().add(v.multiplyScalar(t)); }

  let cur = '', t0 = 0; const clk = new T.Clock(), tmp = new T.Vector3();
  function frame() {
    const dt = still ? 1 : Math.min(clk.getDelta(), .05), now = still ? 0 : clk.elapsedTime, sc = window.SCENE || 'cover';
    if (sc !== cur) { cur = sc; t0 = now; }
    const L = F[sc] || F.cover, ease = k => 1 - Math.exp(-dt * k);
    const A = L.low ? anchor(1790, 1030) : sc === 'report' ? anchor(1450, 640) : anchor(1440, 600);
    const s2 = L.low ? .38 : sc === 'day' ? .85 : 1; W.scale.lerp(tmp.set(s2, s2, s2), ease(4));
    W.position.lerp(tmp.set(A.x, A.y - (L.low ? 0 : 2.6 * s2), 0), ease(4));
    W.rotation.y = T.MathUtils.lerp(W.rotation.y, L.spin ? now * .25 : sc === 'about' ? now * .15 : 0, ease(3));
    B.forEach((m, k) => {
      const o = L.b[k], e = now - t0 > k * .04 || still ? ease(6) : 0;
      const bob = still ? 0 : Math.sin(now * 1.3 + m.userData.ph) * (sc === 'cover' ? .1 : .03);
      let y = o.y, sy = o.s; if (L.bars) { const h = BAR[k]; y = .4; m.scale.lerp(tmp.set(1, 1, 1), e); }
      m.position.lerp(tmp.set(o.x, y + bob, o.z), e); m.quaternion.slerp(L.bars ? E(0, 0, 0) : o.q, e);
      if (L.bars) { const h = BAR[k]; m.scale.y = T.MathUtils.lerp(m.scale.y, h, e); m.position.y = T.MathUtils.lerp(m.position.y, .36 + (h * 1.42) / 2, e); m.scale.x = m.scale.z = T.MathUtils.lerp(m.scale.x, .8, e); }
      else m.scale.lerp(tmp.set(sy, sy, sy), e);
      let g = 0; if (L.orb === 'arc') { const p = still ? .5 : ((now - t0) * .1) % 1; g = Math.max(0, 1 - Math.abs(p * 8.999 - k) * 1.3) * .5; }
      m.material.emissiveIntensity = T.MathUtils.lerp(m.material.emissiveIntensity, g, ease(8));
    });
    let o3; if (L.orb === 'arc') { const p = still ? .5 : ((now - t0) * .1) % 1, ang = Math.PI * (1 - p); o3 = new T.Vector3(Math.cos(ang) * 4.4, 1.4 + Math.sin(ang) * 3.0, 0); } else o3 = new T.Vector3(...L.orb);
    orb.position.lerp(o3, ease(L.orb === 'arc' ? 12 : 4));
    orb.scale.setScalar(T.MathUtils.lerp(orb.scale.x, L.orb === 'arc' ? .55 : L.bars ? .6 : 1, ease(4)));
    r.render(S, cam); if (!still) requestAnimationFrame(frame); else if (++frame.n < 60) requestAnimationFrame(frame);
  }
  frame.n = 0; frame();
  addEventListener('hashchange', () => { if (still) { frame.n = 0; frame(); } });
}
