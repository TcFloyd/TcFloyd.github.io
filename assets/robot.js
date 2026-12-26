/* The micromouse: its 3D model, a maze it can really solve, the opening scroll film and the 10-second demo.
   Units are centimetres. The robot's front faces -z. */
(function () {
  const X = window.Studio; if (!X) return;
  const { T, M, clamp, lerp, seg, smooth, win, pick, show, std, box, plain, cyl } = X, tex = X.canvasTex, $ = q => document.querySelector(q);
  const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295; };
  const holes = (cols, rows, base, ring, hole, extra) => X.canvasTex(cols * 24, rows * 24, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { if (extra && extra.skip && extra.skip(x, y)) continue; const X = x * 24 + 12, Y = y * 24 + 12;
      if (ring) { g.fillStyle = ring; g.beginPath(); g.arc(X, Y, 8, 0, 7); g.fill(); g.fillStyle = hole; g.beginPath(); g.arc(X, Y, 4, 0, 7); g.fill(); }
      else { g.fillStyle = hole; g.fillRect(X - 5, Y - 5, 10, 10); } }
    if (extra && extra.draw) extra.draw(g, w, h);
  });

  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
  const plywood = (size, sx, sy) => tex(size, size, (g, w, h) => {
    const d = g.createImageData(w, h), a = d.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / w * sx, v = y / h * sy, big = noise(u * .55, v * 1.5) * 1.0 + noise(u * 1.3 + 9, v * 3.1) * .35;
      const ring = Math.pow(.5 + .5 * Math.sin(big * 46), 3), fine = noise(u * 5, v * 90), t = ring * .5 + fine * .22, i = (y * w + x) * 4;
      a[i] = 236 - t * 34; a[i + 1] = 201 - t * 46; a[i + 2] = 150 - t * 54; a[i + 3] = 255;
    }
    g.putImageData(d, 0, 0); g.fillStyle = 'rgba(92,56,22,.55)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h);
  });
  X.holes = holes;
  const topped = (side, map, o) => { const s = std(Object.assign({ color: side }, o)), t = std(Object.assign({ map }, o)); return [s, s, t, t, s, s]; };

  /* ---------- robot ---------- */
  function makeRobot(scene) {
  const robot = new T.Group(); scene.add(robot);
  const part = () => { const g = new T.Group(); robot.add(g); return g; }, add = X.add;
  const base = part(), wheelL = part(), wheelR = part(), deck = part(), sense = part(), power = part(), loom = part();
  const BLUE = '#1b5cc0', perf = holes(26, 34, BLUE, '#5f86c4', '#0d2f66', { draw(g, w, h) { g.strokeStyle = '#e9e2d0'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12); } });
  const { black, rubber, steel, white, gold } = M;

  // caster base
  add(base, plain(7.5, .18, 10), topped('#174c9f', perf, { roughness: .45 }), 0, 2, 0);
  add(base, box(1.5, .9, 1.5), white, 0, 1.45, -3.3); add(base, new T.SphereGeometry(.62, 24, 16), steel, 0, .62, -3.3);
  for (const [x, z] of [[-3.2, -4.4], [3.2, -4.4], [-3.2, 4.4], [3.2, 4.4]]) add(base, cyl(.18, 2.1, 12), steel, x, 3.05, z);

  // servo wheels
  const tyre = new T.LatheGeometry([[2.45, -.42], [2.92, -.42], [3, -.3], [3, .3], [2.92, .42], [2.45, .42], [2.45, -.42]].map(p => new T.Vector2(p[0], p[1])), 72);
  const servoMat = new T.MeshPhysicalMaterial({ color: '#1f3fd0', roughness: .18, clearcoat: .8, transparent: true, opacity: .92 });
  const spin = [];
  [[wheelL, -1], [wheelR, 1]].forEach(([g, d]) => {
    const w = new T.Group(); w.position.set(d * 4.75, 3, .8); g.add(w); spin.push(w);
    add(w, tyre, rubber, 0, 0, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; add(w, plain(.8, .06, .12), rubber, 0, Math.cos(a) * 3.01, Math.sin(a) * 3.01, a); }
    add(w, new T.TorusGeometry(2.42, .1, 10, 64), black, 0, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(w, box(.32, 2, .42, .08), black, 0, Math.cos(a) * 1.45, Math.sin(a) * 1.45, a); }
    add(w, cyl(.62, .7), black, 0, 0, 0, 0, 0, Math.PI / 2); add(w, cyl(.2, .8, 16), steel, 0, 0, 0, 0, 0, Math.PI / 2);
    add(g, box(2.5, 1.25, 2.3), servoMat, d * 2.6, 3.05, 1.2); add(g, box(.3, 1.2, 3.3, .05), servoMat, d * 3.1, 3.05, 1.2); add(g, cyl(.45, .5), white, d * 4.05, 3, .8, 0, 0, Math.PI / 2);
  });

  // deck: controller and mux
  add(deck, plain(7.5, .18, 10), topped('#174c9f', perf, { roughness: .45 }), 0, 4.15, 0);
  const micro = tex(256, 680, (g, w, h) => { g.fillStyle = '#0b6f86'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d9a5'; for (let i = 0; i < 17; i++) for (const x of [16, w - 16]) { g.beginPath(); g.arc(x, 30 + i * 38, 9, 0, 7); g.fill(); } g.fillStyle = '#eef6f6'; g.save(); g.translate(w / 2, h * .74); g.rotate(-Math.PI / 2); g.font = '700 46px Geist,Arial'; g.textAlign = 'center'; g.fillText('MICRO', 0, 16); g.restore(); });
  add(deck, plain(1.8, .16, 4.8), topped('#0a5a6e', micro), -1.5, 4.75, 2.3); add(deck, box(.8, .14, .8, .03), black, -1.5, 4.9, 1.9, 0, .78); add(deck, box(.8, .28, .6, .06), steel, -1.5, 4.95, 4.6);
  for (const x of [-2.25, -.75]) add(deck, plain(.2, .45, 4.6), black, x, 4.45, 2.3);
  const mux = tex(420, 280, (g, w, h) => { g.fillStyle = '#7b2a86'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9d4dc'; for (let i = 0; i < 12; i++) for (const y of [20, h - 20]) { g.beginPath(); g.arc(24 + i * 34, y, 10, 0, 7); g.fill(); } g.font = '700 34px Geist,Arial'; g.textAlign = 'center'; g.fillText('I²C MUX', w / 2, h - 52); });
  add(deck, plain(3, .14, 2), topped('#5d1f66', mux), 1.7, 4.7, 3); add(deck, box(1, .14, .55, .03), black, 1.7, 4.82, 2.8); add(deck, plain(2.8, .4, .2), black, 1.7, 4.43, 3.85); add(deck, plain(2.8, .4, .2), black, 1.7, 4.43, 2.15);

  // breadboard and three laser sensors
  const bread = holes(28, 18, '#f3f1ea', null, '#8d8a80', { skip: (x, y) => y === 2 || y === 15 || y === 8 || y === 9, draw(g, w, h) { g.fillStyle = '#d43a2c'; g.fillRect(8, 2, w - 16, 3); g.fillRect(8, h - 52, w - 16, 3); g.fillStyle = '#2b57c8'; g.fillRect(8, 50, w - 16, 3); g.fillRect(8, h - 5, w - 16, 3); g.fillStyle = '#d5d2c8'; g.fillRect(0, h / 2 - 12, w, 24); } });
  add(sense, plain(7.4, .95, 4.7), topped('#efede5', bread), 0, 4.75, -2.6);
  const lidar = tex(200, 300, (g, w, h) => { g.fillStyle = '#4a2468'; g.fillRect(0, 0, w, h); g.fillStyle = '#e6c878'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(26, 36 + i * 45, 13, 0, 7); g.fill(); } g.fillStyle = '#e9e3f0'; g.font = '700 24px Geist,Arial'; ['VCC', 'GND', 'SCL', 'SDA', 'GPIO', 'XSH'].forEach((t, i) => g.fillText(t, 48, 45 + i * 45)); });
  const eye = std({ color: '#2a0705', emissive: '#ff2a12', emissiveIntensity: 1.2 });
  const sensor = (x, y, z, ry) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; sense.add(g); const s = std({ color: '#3a1b52' }), f = std({ map: lidar }); add(g, plain(1.35, 1.95, .14), [s, s, s, s, f, f], 0, 0, 0, 0, 0, Math.PI / 2); add(g, box(.5, .34, .14, .03), black, .1, .15, .12); add(g, new T.SphereGeometry(.09, 12, 8), eye, .1, .15, .2); for (const e of [-1.15, 1.15]) add(g, new T.TorusGeometry(.24, .09, 8, 20), s, e, 0, 0); };
  sensor(0, 4.75, -5.12, Math.PI); sensor(-3.88, 4.75, -3, -Math.PI / 2); sensor(3.88, 4.75, -3, Math.PI / 2);

  // battery
  const lipo = tex(640, 280, (g, w, h) => { g.fillStyle = '#15151b'; g.fillRect(0, 0, w, h); const l = g.createLinearGradient(110, 0, 530, 0); l.addColorStop(0, '#2433b8'); l.addColorStop(1, '#5a2aa0'); g.fillStyle = l; g.fillRect(110, 26, 430, 228); g.fillStyle = '#fff'; g.font = '800 92px Geist,Arial'; g.textAlign = 'center'; g.fillText('2S LiPo', 325, 150); g.font = '600 38px Geist,Arial'; g.fillText('7.4 V', 325, 208); });
  const pack = std({ color: '#18181e', roughness: .32 }); add(power, box(7.7, 1.9, 3.4, .4), pack, 0, 6.25, -2.5);
  add(power, new T.PlaneGeometry(7, 2.9), std({ map: lipo, roughness: .3 }), 0, 7.215, -2.5, -Math.PI / 2, 0, Math.PI);
  add(power, box(.9, .7, .9, .08), white, 4.3, 7.4, -1.2); add(power, box(1.2, .5, .7, .08), std({ color: '#cf2f1f' }), -2.6, 7.5, -.6);

  // the wiring loom
  const wire = (pts, color, r = .1) => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 40, r, 8), std({ color, roughness: .45 })); m.castShadow = true; loom.add(m); };
  const cols = ['#d43a2c', '#f0ede6', '#e9b52c', '#8b6cb8', '#1e8fb4', '#8a6a3c', '#d43a2c', '#2f9c5a', '#e8792b', '#f0ede6', '#1f2126', '#2b57c8'];
  cols.forEach((c, i) => { const a = i / (cols.length - 1), x = lerp(-3.1, 3.1, a), h = 8.1 + hash(i, 3) * 1.9, k = lerp(-2.4, 2.6, hash(i, 8)); wire([[k, 4.9, 1.2 + hash(i, 5) * 3], [k * .9, h * .84, 2.6 + hash(i, 6)], [lerp(k, x, .5), h, .5 + hash(i, 7)], [x, h * .86, -.1], [x * 1.04, 5.25, -.45]], c); });
  wire([[4.3, 7.6, -1.2], [5.2, 8.6, .2], [3.6, 8.8, 2.2], [2.4, 5, 3.6]], '#d43a2c', .15); wire([[4.3, 7.5, -1], [5.6, 8, .5], [4, 8.2, 2.5], [2.8, 5, 3.8]], '#1f2126', .15);


    const p = { base, wheelL, wheelR, deck, sense, power, loom };
    return { group: robot, p,
      open(v) { const o = smooth(clamp(v)); base.position.y = o * 1.5; wheelL.position.set(-o * 3.2, o * 5.2, 0); wheelR.position.set(o * 3.2, o * 5.2, 0); deck.position.y = o * 9.6; sense.position.y = o * 13.6; power.position.y = o * 17.2; loom.visible = o < .35; loom.scale.setScalar(1 - .25 * seg(o, 0, .35)); loom.position.y = o * 10; },
      place(q) { robot.position.set(q.x, 0, q.z); robot.rotation.y = q.th; spin[0].rotation.x = -q.d / 3 - q.th * 1.55; spin[1].rotation.x = -q.d / 3 + q.th * 1.55; } };
  }
  X.makeRobot = makeRobot;

  /* ---------- maze: the opening bits of every cell (N1 E2 S4 W8) ----------
     The run uses the same rule as the robot's final build: straight while the way ahead is clear;
     at a wall, take the wider side, a tie goes right; both sides shut, turn around. */
  const C = 20, TH = 1.2, WH = 5, DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  function makeMaze(scene, o) {
    const { OPEN, START, GOAL } = o, CW = OPEN[0].length, CH = OPEN.length, walls = [];
    for (let y = 0; y <= CH; y++) for (let x = 0; x < CW; x++) if (!(y < CH ? OPEN[y][x] & 1 : OPEN[y - 1][x] & 4) || y === 0) walls.push([x * C - 10, y * C - 10, x * C + 10, y * C - 10]);
    for (let x = 0; x <= CW; x++) for (let y = 0; y < CH; y++) if (!(x < CW ? OPEN[y][x] & 8 : OPEN[y][x - 1] & 2) || x === 0) walls.push([x * C - 10, y * C - 10, x * C - 10, y * C + 10]);
    const group = new T.Group(); scene.add(group);
    const side = std(o.side), top = o.top.glow ? new T.MeshBasicMaterial({ color: o.top.color }) : std(o.top);
    const wm = new T.InstancedMesh(plain(1, 1, 1), [side, side, top, side, side, side], walls.length), o3 = new T.Object3D();
    walls.forEach((w, i) => { const h = w[1] === w[3]; o3.position.set((w[0] + w[2]) / 2, WH / 2, (w[1] + w[3]) / 2); o3.rotation.y = h ? 0 : Math.PI / 2; o3.scale.set(C + TH, WH + (h ? .01 : 0), TH); o3.updateMatrix(); wm.setMatrixAt(i, o3.matrix); });
    wm.castShadow = wm.receiveShadow = true; wm.frustumCulled = false; group.add(wm);
    const goalMat = new T.MeshBasicMaterial({ color: '#ff3b1f', transparent: true, opacity: 0 }), goal = new T.Mesh(new T.PlaneGeometry(C - TH, C - TH), goalMat); goal.rotation.x = -Math.PI / 2; goal.position.set(GOAL[0] * C, .06, GOAL[1] * C); scene.add(goal);

    const free = (x, y, d) => { let n = 0; while (OPEN[y][x] & 1 << d) { x += DIR[d][0]; y += DIR[d][1]; n++; } return n; };
    const run = [], marks = {}, wf = o.wait || 1; let t = 0, dist = 0;
    (function plan() {
      let [x, y] = START, d = 0, th = 0, n = 0; const push = r => { r.t0 = t; t += r.dur; r.t1 = t; run.push(r); }, home = () => x === GOAL[0] && y === GOAL[1];
      while (!home() && n++ < 60) {
        let k = 0; const sx = x, sy = y;
        while (OPEN[y][x] & 1 << d) { x += DIR[d][0]; y += DIR[d][1]; k++; if (home()) break; }
        if (k) push({ k: 'go', say: 'Forward', dur: .5 + k * .62, a: [sx * C, sy * C], b: [x * C, y * C], th, d0: dist, d1: dist += k * C });
        if (home()) break;
        const L = free(x, y, (d + 3) % 4), R = free(x, y, (d + 1) % 4), turn = !L && !R ? -2 : L > R ? 1 : -1, why = !L && !R ? 'dead' : L === R ? 'tie' : 'wall', p = [x * C, y * C];
        (marks[why] = marks[why] || []).push(t);
        push({ k: 'wait', say: 'Reading walls', dur: (why === 'wall' && marks.wall.length > 1 ? .35 : .9) * wf, a: p, b: p, th, d0: dist, d1: dist });
        const to = th + turn * Math.PI / 2; push({ k: 'turn', say: turn === 1 ? 'Turning left' : turn === -1 ? 'Turning right' : 'Dead end', dur: .45 * Math.abs(turn) + .15, a: p, b: p, th, to, d0: dist, d1: dist }); th = to; d = (d + (turn === 1 ? 3 : turn === -1 ? 1 : 2)) % 4;
      }
    })();
    const T_END = t, step = t => run.find(r => t < r.t1) || run[run.length - 1];
    const at = t => { t = clamp(t, 0, T_END - 1e-6); const r = step(t), u = smooth(clamp((t - r.t0) / r.dur)); return { x: lerp(r.a[0], r.b[0], u), z: lerp(r.a[1], r.b[1], u), th: r.k === 'turn' ? lerp(r.th, r.to, u) : r.th, d: lerp(r.d0, r.d1, u), say: r.say }; };
    // follow a smoothed position so turns do not jerk the picture
    const follow = t => { let x = 0, z = 0; for (let i = -4; i <= 4; i++) { const q = at(t + i * .22); x += q.x / 9; z += q.z / 9; } return [x, z]; };

    // trail on the floor, revealed by distance travelled
    const pos = [], idx = []; let n = 0; const w = .45;
    run.filter(r => r.k === 'go').forEach(r => { const dx = Math.sign(r.b[0] - r.a[0]), dz = Math.sign(r.b[1] - r.a[1]), steps = Math.round((r.d1 - r.d0) / .5); for (let i = 0; i < steps; i++) { const a = [r.a[0] + dx * (i * .5 - (i ? 0 : w)), r.a[1] + dz * (i * .5 - (i ? 0 : w))], q = [r.a[0] + dx * (i + 1) * .5, r.a[1] + dz * (i + 1) * .5]; for (const e of [a, q]) for (const s of [-w, w]) pos.push(e[0] - dz * s, .1, e[1] + dx * s); idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); n += 4; } });
    const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); tg.setIndex(idx); const tm = new T.Mesh(tg, new T.MeshBasicMaterial({ color: '#ff3b1f', side: T.DoubleSide })); tm.frustumCulled = false; scene.add(tm);

    // sensor beams, measured against the walls of this maze
    const beamMat = new T.MeshBasicMaterial({ color: '#ff2a12', transparent: true, opacity: .8 });
    const beams = [['F', 0, -5.3, 0], ['L', -4, -3, Math.PI / 2], ['R', 4, -3, -Math.PI / 2]].map(([n, x, z, a]) => { const m = new T.Mesh(plain(.14, .14, 1), beamMat), dot = new T.Mesh(new T.SphereGeometry(.38, 14, 10), beamMat); scene.add(m, dot); return { n, x, z, a, m, dot }; });
    const measure = (px, pz, a) => { const dx = -Math.sin(a), dz = -Math.cos(a); let best = 200; for (const w of walls) { const h = w[1] === w[3]; if (h) { if (Math.abs(dz) < 1e-6) continue; const t = (w[1] - pz) / dz, x = px + dx * t; if (t > 0 && t < best && x >= w[0] - .6 && x <= w[2] + .6) best = t; } else { if (Math.abs(dx) < 1e-6) continue; const t = (w[0] - px) / dx, z = pz + dz * t; if (t > 0 && t < best && z >= w[1] - .6 && z <= w[3] + .6) best = t; } } return Math.max(0, best - TH / 2); };
    return { group, walls, run, marks, T_END, at, follow, goalMat, mid: [(CW - 1) * C / 2, (CH - 1) * C / 2], trail: d => tg.setDrawRange(0, Math.round(d / .5) * 6),
      sense(p, lit, reach, out) { beamMat.opacity = .85 * lit; beams.forEach(b => { const c = Math.cos(p.th), n = Math.sin(p.th), x = p.x + b.x * c + b.z * n, z = p.z - b.x * n + b.z * c, a = p.th + b.a, d = measure(x, z, a), len = Math.max(.01, d * reach); b.m.visible = b.dot.visible = lit > .01; b.m.position.set(x - Math.sin(a) * len / 2, 4.2, z - Math.cos(a) * len / 2); b.m.rotation.y = a; b.m.scale.z = len; b.dot.position.set(x - Math.sin(a) * len, 4.2, z - Math.cos(a) * len); const v = Math.round(d * 10); if (out[b.n]._v !== v) { out[b.n]._v = v; out[b.n].textContent = v; } }); } };
  }

  /* ---------- the opening film: one scroll-driven shot ---------- */
  const K = { open: .75, apart: 1.5, close: 2.5, walls: 3.05, look: 3.95, home: 8.9, top: 9.6, end: 10.2 };
  const PLY = '#f0cb95';
  X.stage({ id: 'story', screens: K.end, fov: 32, bg: PLY, haze: [1.6, 330], live: !X.reduced, build(scene, S) {
    // the plywood floor and walls of the real maze
    scene.fog = new T.Fog(PLY, 150, 420); scene.environmentIntensity = .34; S.floor.visible = false; S.sun.color.set('#fff3dd'); S.sun.intensity = 2.9;
    const wood = plywood(1024, 7, 5); wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(6, 6); const floor = new T.Mesh(new T.PlaneGeometry(960, 960), std({ map: wood, roughness: .8 })); floor.rotation.x = -Math.PI / 2; floor.position.set(50, 0, 40); floor.receiveShadow = true; scene.add(floor);
    const R = makeRobot(scene), z = makeMaze(scene, { OPEN: [[2, 10, 10, 10, 10, 12], [6, 14, 14, 10, 12, 5], [5, 5, 5, 2, 11, 13], [5, 5, 3, 12, 6, 9], [1, 3, 10, 9, 3, 8]], START: [0, 4], GOAL: [0, 0], side: { map: plywood(256, 3, 1.4), color: '#f6e4c8', roughness: .75 }, top: { color: '#dcb988', roughness: .75 } });
    const wide = [ // s, azimuth, elevation, distance, target height, needed width, shift x, shift y
      [0, 146, 20, 38, 4.4, 36, .22, .02], [.45, 146, 20, 38, 4.4, 36, .22, .02], [K.apart, 132, 11, 62, 13.4, 58, .01, .02], [K.close, 124, 11, 62, 13.4, 58, .01, .02],
      [K.walls + .15, 38, 36, 60, 2, 30, .17, .02], [K.look, 30, 40, 62, 1, 30, .17, .02], [K.look + .9, 14, 54, 96, 0, 46, .14, 0], [K.home - .4, 6, 60, 112, 0, 56, .14, 0], [K.top, 0, 88, 232, 0, 126, .17, 0], [K.end, 0, 88, 232, 0, 126, .17, 0]];
    const tall = [
      [0, 146, 20, 54, 4.4, 19, .03, .2], [.45, 146, 20, 54, 4.4, 19, .03, .2], [K.apart, 132, 11, 84, 13.4, 33, -.11, .04], [K.close, 124, 11, 84, 13.4, 33, -.11, .04],
      [K.walls + .15, 38, 40, 62, 2, 27, 0, -.12], [K.look, 30, 44, 64, 1, 27, 0, -.12], [K.look + .9, 14, 56, 96, 0, 44, 0, -.14], [K.home - .4, 6, 62, 112, 0, 50, 0, -.14], [K.top, 0, 88, 232, 0, 126, 0, -.14], [K.end, 0, 88, 232, 0, 126, 0, -.14]];
    const m = z.marks, sOf = t => K.look + (K.home - K.look) * t / z.T_END, cut = [K.look, sOf(m.wall[0]), sOf(m.tie[0]), sOf(m.dead[0]), sOf(m.wall[2]), sOf(z.T_END) + .04, 99];
    const caps = ['go', 'wall', 'tie', 'dead', 'again', 'goal'].map((n, i) => ({ el: $('#cap-' + n), a: cut[i] - .02, b: cut[i + 1] - .02 })), monitor = $('#monitor'), read = { L: $('#rL'), F: $('#rF'), R: $('#rR') };
    S.marks = cut; const { power, sense, deck, wheelL, base } = R.p;
    let intro = 1;
    return (s, time) => {
      if (S.live) { const u = clamp((time - .25) / 1.9); intro = Math.pow(1 - u, 3); if (u >= 1 || s > .2) { intro = 0; S.live = false; } } else intro = 0;
      R.open(Math.max(intro, win(s, K.open, K.apart - .1, K.close, K.walls - .05)));
      const t = z.T_END * seg(s, K.look, K.home), p = z.at(t); R.place(p); z.trail(p.d);
      const up = smooth(seg(s, K.close + .25, K.walls + .1)); z.group.visible = up > .001; z.group.scale.y = Math.max(.001, up); z.goalMat.opacity = smooth(seg(s, K.look, K.look + .5));
      z.sense(p, win(s, K.walls + .05, K.walls + .4, K.home + .1, K.home + .4), smooth(seg(s, K.walls + .05, K.walls + .6)), read);
      show(monitor, smooth(seg(s, K.look - .08, K.look + .12))); caps.forEach(c => { const on = s >= c.a && s < c.b; if (c.on !== on) { c.on = on; c.el.classList.toggle('on', on); } });
      const [fx, fz] = z.follow(t), V = pick(X.phone ? tall : wide, s), far = smooth(seg(s, K.home - .4, K.top)); V[8] = lerp(fx, z.mid[0], far); V[9] = lerp(fz, z.mid[1], far);
      X.light(S, V[8], V[9], lerp(34, 95, smooth(seg(s, K.look, K.top))));
      return { view: V, labels: { o: win(s, K.apart - .2, K.apart + .1, K.close - .08, K.close + .12), at: [[power, 3.7, 6.3, -2.5], [sense, 3.7, 4.8, -2.6], [deck, 3.2, 4.7, 3], [wheelL, -4.75, 3, .8], [base, 0, 1.6, -3.3]] } };
    };
  } });

  /* ---------- the 10-second demo ---------- */
  const LEN = 10, RUN = 8.7;
  X.stage({ id: 'demo', dark: true, build(scene, S) {
    const R = makeRobot(scene), z = makeMaze(scene, { OPEN: [[6, 12, 6, 10, 10, 12], [1, 3, 11, 12, 4, 5], [6, 12, 2, 11, 9, 5], [5, 3, 12, 6, 12, 5], [1, 2, 11, 9, 3, 9]], START: [0, 4], GOAL: [3, 0], wait: .3, side: { color: '#3a3c42', roughness: .55 }, top: { color: '#c9cbd1', glow: true } });
    const wide = [[0, 28, 23, 50, 3, 30, 0, .06], [1.6, 8, 32, 62, 1, 36, 0, .04], [4.4, -26, 40, 84, 0, 46, 0, .02], [7.4, -8, 52, 104, 0, 60, 0, 0], [9.4, 0, 86, 268, 0, 132, 0, -.05], [10, 0, 86, 268, 0, 132, 0, -.05]];
    const tall = [[0, 28, 20, 56, 3, 24, 0, .02], [1.6, 8, 36, 70, 1, 32, 0, -.02], [4.4, -20, 46, 90, 0, 42, 0, -.03], [7.4, -8, 56, 110, 0, 52, 0, -.04], [9.4, 0, 84, 236, 0, 130, 0, -.05], [10, 0, 84, 236, 0, 130, 0, -.05]];
    const ui = { L: $('#dL'), F: $('#dF'), R: $('#dR') }, head = $('#demo .head'), say = $('#dSay'), clock = $('#dTime'), bar = $('#dBar'), btn = $('#dPlay'); let t = 0, on = false, held = X.reduced, was = 0, word = '';
    const label = () => { btn.textContent = on ? 'Pause' : t >= LEN ? 'Replay' : 'Play'; };
    const play = v => { on = v; S.live = v; S.dirty = true; was = performance.now(); label(); };
    btn.addEventListener('click', () => { if (on) { held = true; play(false); } else { if (t >= LEN) t = 0; held = false; play(true); } });
    new IntersectionObserver(e => { const r = e[0].intersectionRatio; if (r > .55 && !held && !on && t < LEN) play(true); else if (r < .2 && on) play(false); }, { threshold: [0, .2, .55, .8] }).observe(S.el);
    S.seek = v => { t = v; held = true; play(false); }; S.now = () => t; label();
    return () => {
      if (on) { const n = performance.now(); t = Math.min(LEN, t + Math.min(.25, (n - was) / 1000)); was = n; if (t >= LEN) play(false); }
      const rt = z.T_END * seg(t, .35, RUN), p = z.at(rt); R.open(0); R.place(p); z.trail(p.d); z.sense(p, win(t, 0, .5, RUN, RUN + .4), smooth(seg(t, 0, .6)), ui); z.goalMat.opacity = .35 + .65 * smooth(seg(t, RUN - .2, RUN + .2));
      const w = t >= RUN ? 'Goal reached' : t < .35 ? 'Ready' : p.say; if (w !== word) say.textContent = word = w; clock.textContent = t.toFixed(1) + ' s'; bar.style.transform = `scaleX(${t / LEN})`;
      show(head, 1 - smooth(seg(t, .7, 1.4)));
      const [fx, fz] = z.follow(rt), V = pick(X.phone ? tall : wide, t), far = smooth(seg(t, 7.4, 9.4)); V[8] = lerp(fx, z.mid[0], far); V[9] = lerp(fz, z.mid[1], far); X.light(S, V[8], V[9], lerp(48, 95, smooth(seg(t, 3, 9))));
      return { view: V };
    };
  } });
})();
