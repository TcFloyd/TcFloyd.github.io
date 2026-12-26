/* Studio: one 3D renderer shared by every scene on the page, plus the lights, materials and helpers they use.
   A scene is a full-screen stage. Scroll position (s, in screens) drives it; "live" stages also move with time. */
window.Studio = (function () {
  const T = window.THREE, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer = null;
  try { if (!T) throw 0; renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { document.documentElement.classList.add('no-film'); return null; }

  const LIGHT = '#f4f4f5', DARK = '#0b0c0e';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const seg = (v, a, b) => clamp((v - a) / (b - a)), smooth = t => t * t * (3 - 2 * t);
  const win = (s, a, b, c, d) => smooth(seg(s, a, b)) * (1 - smooth(seg(s, c, d)));

  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NeutralToneMapping;

  /* ---------- softbox lighting, reflected by every material ---------- */
  const env = (() => {
    const s = new T.Scene(), panel = (w, h, x, y, z, v) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(v, v, v), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.SphereGeometry(60, 24, 16), new T.MeshBasicMaterial({ color: new T.Color(.62, .63, .65), side: T.BackSide })));
    panel(26, 26, 0, 30, 0, 5); panel(9, 34, -32, 10, 12, 6); panel(9, 34, 32, 12, -8, 4); panel(40, 6, 0, 8, -36, 3); panel(60, 60, 0, -34, 0, .45);
    return new T.PMREMGenerator(renderer).fromScene(s, .03).texture;
  })();

  /* ---------- helpers ---------- */
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { g, w, h }; return t; };
  const std = o => new T.MeshStandardMaterial(Object.assign({ roughness: .5, metalness: 0 }, o));
  const phys = o => new T.MeshPhysicalMaterial(Object.assign({ roughness: .4, metalness: 0, clearcoat: .6, clearcoatRoughness: .25 }, o));
  const M = {
    black: std({ color: '#17181b', roughness: .48 }), rubber: std({ color: '#1c1d20', roughness: .88 }), chip: std({ color: '#1f2023', roughness: .62 }),
    steel: std({ color: '#d3d6db', metalness: 1, roughness: .24 }), gold: std({ color: '#e2bd6b', metalness: 1, roughness: .28 }), copper: std({ color: '#d07f4f', metalness: 1, roughness: .3 }),
    white: phys({ color: '#fbfbfa', roughness: .42, clearcoat: .35 }), red: new T.MeshBasicMaterial({ color: '#ff3b1f' })
  };
  const add = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const box = (w, h, d, r = .12) => new T.RoundedBoxGeometry(w, h, d, 4, Math.min(r, h / 2.01, w / 2.01, d / 2.01));
  const plain = (w, h, d) => new T.BoxGeometry(w, h, d);
  const cyl = (r, h, n = 40) => new T.CylinderGeometry(r, r, h, n);
  const topped = (side, map, o) => { const s = std(Object.assign({ color: side }, o)), t = std(Object.assign({ map }, o)); return [s, s, t, s, s, s]; };
  const slab = (w, d, h, r) => { const s = new T.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3, curveSegments: 10 }); g.rotateX(-Math.PI / 2); return g; };
  const tube = (pts, r, n = 48) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))), n, r, 10);
  const wire = (g, pts, color, r = .09) => add(g, tube(pts, r), std({ color, roughness: .42 }));
  const many = (g, geo, mat, list) => { const m = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D(); list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[3] || 0, p[4] || 0, p[5] || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; };
  // an axial resistor lying along x, with its colour bands
  const bandsTex = {};
  const resistor = (g, x, y, z, len, ry = 0, bands = ['#c8781e', '#c8781e', '#6b3a1c', '#c9a24a']) => {
    const k = bands.join(); bandsTex[k] = bandsTex[k] || std({ roughness: .4, map: canvasTex(16, 128, (c, w, h) => { c.fillStyle = '#dcc39a'; c.fillRect(0, 0, w, h); bands.forEach((b, i) => { c.fillStyle = b; c.fillRect(0, [26, 46, 66, 94][i], w, 10); }); }) });
    const r = new T.Group(); r.position.set(x, y, z); r.rotation.y = ry; g.add(r);
    add(r, new T.CapsuleGeometry(.115, .36, 6, 18), bandsTex[k], 0, 0, 0, 0, 0, Math.PI / 2); add(r, cyl(.03, len, 8), M.steel, 0, 0, 0, 0, 0, Math.PI / 2);
    for (const e of [-1, 1]) add(r, cyl(.03, .3, 8), M.steel, e * len / 2, -.15, 0); return r;
  };
  const blobTex = canvasTex(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(20,22,28,.55)'); r.addColorStop(.45, 'rgba(20,22,28,.24)'); r.addColorStop(1, 'rgba(20,22,28,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const blob = (g, w, d, x = 0, z = 0, o = 1) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: o, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .02, z); m.renderOrder = -1; g.add(m); return m; };

  /* ---------- stages ---------- */
  let W = 1, H = 1, phone = false, ratio = Math.min(devicePixelRatio || 1, 2), sizeKey = '';
  const stages = [], v3 = new T.Vector3();
  const show = (el, o, dy = 0) => { const k = o.toFixed(3) + '|' + dy.toFixed(1); if (el._k === k) return; el._k = k; el.style.opacity = o.toFixed(3); el.style.visibility = o < .01 ? 'hidden' : 'visible'; el.style.transform = dy ? `translate3d(0,${dy.toFixed(1)}px,0)` : 'none'; };
  const pick = (K, s) => { let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++; const t = smooth(seg(s, K[i][0], K[i + 1][0])); return K[i].map((v, j) => lerp(v, K[i + 1][j], t)); };

  /* stage({ id, screens, dark, live, build }) : build(scene, api) returns frame(s, time, dt) -> { view, labels }
     view = [s, azimuth, elevation, distance, target height, width that must fit, shift x, shift y, target x, target z] */
  function stage(o) {
    const el = document.getElementById(o.id), pin = el.querySelector('.stage'), out = pin.querySelector('canvas');
    const S = Object.assign({ el, pin, out, ctx: out.getContext('2d', { alpha: false }), s: 0, time: 0, dirty: true, ready: false, screens: 0 }, o);
    S.caps = [...pin.querySelectorAll('[data-w]')].map(e => ({ e, w: e.dataset.w.split(',').map(Number) }));
    S.labs = [...pin.querySelectorAll('.lab')].map(e => ({ e, line: e.querySelector('i') }));
    stages.push(S); return S;
  }
  function make(S) {
    if (S.ready) return; S.ready = true;
    const scene = S.scene = new T.Scene(); scene.background = new T.Color(S.bg || (S.dark ? DARK : LIGHT)); scene.environment = env; scene.environmentIntensity = S.dark ? .5 : .82;
    S.camera = new T.PerspectiveCamera(S.fov || 30, 1, 1, 1200);
    const hemi = new T.HemisphereLight('#ffffff', S.dark ? '#1a1b20' : '#d5d6da', S.dark ? .25 : .55); scene.add(hemi);
    const sun = S.sun = new T.DirectionalLight('#ffffff', S.dark ? 2.2 : 2.1); sun.castShadow = true; sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .04; sun.shadow.radius = 5; scene.add(sun, sun.target);
    if (S.dark) { scene.fog = new T.Fog(DARK, 100, 400); const f = new T.Mesh(new T.PlaneGeometry(2000, 2000), std({ color: '#101114', roughness: .6 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f); S.floor = f; }
    else { const f = new T.Mesh(new T.PlaneGeometry(2000, 2000), new T.ShadowMaterial({ opacity: .17 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f); S.floor = f; }
    S.frame = S.build(scene, S);
  }
  function light(S, x, z, r, y = 0) { const c = S.sun.shadow.camera; S.sun.target.position.set(x, y, z); S.sun.position.set(x - r * .9, y + r * 2.2, z + r * .75); if (S._r !== r) { S._r = r; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = r * 6; c.updateProjectionMatrix(); } }

  function draw(S, dt) {
    const { camera } = S, r = S.frame(S.s, S.time, dt), V = r.view, az = V[1] * Math.PI / 180, el = V[2] * Math.PI / 180, aspect = W / H, tan = Math.tan(camera.fov * Math.PI / 360);
    const D = Math.max(V[3], V[5] / (2 * tan * aspect)), tx = V[8] || 0, tz = V[9] || 0;
    camera.aspect = aspect; camera.position.set(tx + Math.sin(az) * Math.cos(el) * D, V[4] + Math.sin(el) * D, tz + Math.cos(az) * Math.cos(el) * D); camera.lookAt(tx, V[4], tz);
    camera.setViewOffset(W, H, -V[6] * W, -V[7] * H, W, H); camera.updateMatrixWorld();
    if (S.scene.fog) { const k = S.haze || [1.1, 190]; S.scene.fog.near = D * k[0]; S.scene.fog.far = D * k[0] + k[1]; }
    renderer.render(S.scene, camera); S.ctx.drawImage(renderer.domElement, 0, 0);
    S.caps.forEach(c => { const [a, b, d, e] = c.w; const o = (a < 0 ? 1 : smooth(seg(S.s, a, b))) * (1 - smooth(seg(S.s, d, e))); show(c.e, o, a < 0 ? -seg(S.s, d - .2, e) * 60 : (1 - smooth(seg(S.s, a, b))) * 24); c.e.style.pointerEvents = o > .6 ? 'auto' : 'none'; });
    if (r.labels) {
      const col = phone ? W * .645 : W * .5 + Math.min(W * .2, 340), k = r.labels;
      const pts = S.labs.map((l, i) => { const [g, x, y, z] = k.at[i]; v3.set(x, y, z).applyMatrix4(g.matrixWorld).project(camera); return { X: (v3.x + 1) / 2 * W, Y: (1 - v3.y) / 2 * H }; });
      const gap = phone ? 34 : 56; let last = -1e9; const order = pts.map((p, i) => i).sort((a, b) => pts[a].Y - pts[b].Y); order.forEach(i => { pts[i].L = Math.max(pts[i].Y, last + gap); last = pts[i].L; });
      const over = order.length ? order.reduce((m, i) => m + pts[i].L - pts[i].Y, 0) / order.length : 0;
      S.labs.forEach((l, i) => { const o = k.o * smooth(seg(k.o * 2, i * .12, 1 + i * .12)); l.e.style.opacity = o.toFixed(3); l.e.style.visibility = o < .01 ? 'hidden' : 'visible'; if (o < .01) return; const p = pts[i], y = p.L - over, dx = col - 14 - p.X, dy = y - p.Y, len = Math.max(8, Math.hypot(dx, dy)); l.e.style.transform = `translate3d(${col}px,${y}px,0) translateY(-50%)`; l.line.style.width = len + 'px'; l.line.style.transform = `rotate(${Math.atan2(-dy, -dx)}rad) scaleX(${.15 + .85 * o})`; });
    }
  }

  // draw a scene's later moments once, out of sight, so nothing has to load mid-scroll
  function peek(S, v) { if (S.seen || !S.ready) return; const k = S.s; S.s = v; draw(S, 0); S.s = k; S.first = true; }
  // wait, without blocking the page, until the graphics card has finished what it was given
  async function idle() { const gl = renderer.getContext(), f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); for (let i = 0; i < 200; i++) { await new Promise(r => setTimeout(r, 16)); if (!f || gl.getSyncParameter(f, gl.SYNC_STATUS) === gl.SIGNALED) break; } if (f) gl.deleteSync(f); }
  // first load a scene's materials a few at a time, so the graphics card never holds up the page for long
  async function prime(S) {
    await idle(); try { await renderer.compileAsync(S.scene, S.camera); } catch (e) { } await idle();
    const all = [], one = new Map(); S.scene.traverse(m => { if (!m.isMesh) return; all.push([m, m.visible]); const k = [].concat(m.material).map(x => x.uuid) + !!m.isInstancedMesh + !!m.instanceColor + m.castShadow; if (!one.has(k)) one.set(k, m); });
    S.thaw = () => { all.forEach(([m, v]) => { m.visible = v; }); S.thaw = null; };
    const list = [...one.values()]; for (let i = 0; i < list.length && S.thaw; i += 2) { all.forEach(([m]) => { m.visible = false; }); list[i].visible = true; if (list[i + 1]) list[i + 1].visible = true; peek(S, 0); await idle(); }
    if (S.thaw) S.thaw();
  }
  async function warm(S) { for (const v of S.warm || []) { if (S.thaw) S.thaw(); peek(S, v); await idle(); } }

  function size() {
    const probe = stages[0].pin; W = probe.clientWidth; H = probe.clientHeight; phone = W <= 820; const k = W + 'x' + H + '@' + ratio; if (k === sizeKey) return; sizeKey = k;
    renderer.setPixelRatio(ratio); renderer.setSize(W, H, false);
    stages.forEach(S => { S.out.width = renderer.domElement.width; S.out.height = renderer.domElement.height; S.dirty = true; if (S.screens) S.el.style.height = (S.screens + 1) * H + 'px'; });
  }
  let last = 0, slow = 0, n = 0, started = false;
  function tick(now) {
    const raw = now - last, dt = Math.min(60, raw); last = now; let drew = false;
    for (const S of stages) {
      const r = S.el.getBoundingClientRect(), near = r.bottom > -H && r.top < H * 2; if (near && !S.ready) { make(S); S.first = true; }
      if (!S.ready || r.bottom <= 0 || r.top >= H) { S.seen = false; continue; }
      const g = clamp(-r.top / H, 0, S.screens || 0), before = S.s;
      if (S.first || !S.seen) { S.s = g; S.first = false; } else { S.s = reduced ? g : S.s + (g - S.s) * (1 - Math.exp(-dt / 120)); if (Math.abs(g - S.s) < .0004) S.s = g; }
      const enter = !S.seen; S.seen = true; if (S.thaw) S.thaw(); if (!reduced || S.always) S.time += dt / 1000;
      if (enter || S.dirty || S.live || S.s !== before) { S.dirty = false; draw(S, dt / 1000); drew = true; }
    }
    // step the resolution down if this computer cannot keep up
    if (drew && raw < 200) { slow += raw; if (++n === 50) { if (slow / n > 25 && ratio > 1) { ratio = Math.max(1, ratio * .8); size(); } slow = n = 0; } }
    requestAnimationFrame(tick);
  }
  function start() {
    if (started) return; started = true; size(); addEventListener('resize', size); document.documentElement.classList.add('film');
    document.fonts.ready.then(() => { make(stages[0]); requestAnimationFrame(t => { last = t; tick(t); });
      // build the rest quietly, one at a time, so nothing stutters later
const rest = ms => new Promise(r => setTimeout(r, ms));
      (async () => { await rest(900); for (const S of stages.slice(1)) { if (S.ready) continue; make(S); S.first = true; await S.wait; await rest(40); await prime(S); peek(S, 0); await rest(60); await warm(S); await rest(120); } })(); });
  }
  return { T, M, renderer, reduced, clamp, lerp, seg, smooth, win, pick, show, canvasTex, std, phys, add, box, plain, cyl, topped, slab, tube, wire, many, resistor, blob, stage, light, start, stages, get W() { return W; }, get H() { return H; }, get phone() { return phone; } };
})();
