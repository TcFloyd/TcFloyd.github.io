/* The other builds, modelled from the real hardware: traffic lights and their circuit board,
   the ECG monitor, the FM transmitter and the three-phase motor drive. Units are centimetres. */
(function () {
  const X = window.Studio; if (!X) return;
  const { T, M, clamp, lerp, seg, smooth, win, pick, std, phys, box, plain, cyl, add, many } = X, tex = X.canvasTex, $ = q => document.querySelector(q), TAU = Math.PI * 2;
  const basic = (color, o) => new T.MeshBasicMaterial(Object.assign({ color, toneMapped: false }, o));
  const group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const label = (w, h, bg, draw) => tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); draw(g, w, h); });

  /* ================= traffic lights ================= */
  const GREEN = 9, AMBER = 3, HALF = GREEN + AMBER, CYCLE = HALF * 2;
  const SEGS = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  const digits = () => { let shown = null; const t = tex(256, 160, () => { }); return { t, set(n) { if (n === shown) return; shown = n; const { g, w, h } = t.userData; g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, w, h); const s = String(n).padStart(2, '0');
    [0, 1].forEach(k => { const x = 26 + k * 112, y = 18, W = 82, H = 124, b = 15, on = SEGS[s[k]]; const bar = (id, X, Y, L, v) => { g.fillStyle = on.includes(id) ? '#ff3a22' : '#221314'; g.beginPath(); const q = b / 2; if (v) { g.moveTo(X, Y + 2); g.lineTo(X + q, Y + 2 + q); g.lineTo(X + q, Y + L - 2 - q); g.lineTo(X, Y + L - 2); g.lineTo(X - q, Y + L - 2 - q); g.lineTo(X - q, Y + 2 + q); } else { g.moveTo(X + 2, Y); g.lineTo(X + 2 + q, Y - q); g.lineTo(X + L - 2 - q, Y - q); g.lineTo(X + L - 2, Y); g.lineTo(X + L - 2 - q, Y + q); g.lineTo(X + 2 + q, Y + q); } g.fill(); };
      bar('a', x, y, W); bar('g', x, y + H / 2, W); bar('d', x, y + H, W); bar('f', x, y, H / 2, 1); bar('b', x + W, y, H / 2, 1); bar('e', x, y + H / 2, H / 2, 1); bar('c', x + W, y + H / 2, H / 2, 1); }); t.needsUpdate = true; } }; };

  function junction(scene) {
    // SZ: size of the model. RW: half the road's width. PO..EDGE: the tunnels where cars come from and go to.
    const J = group(scene), SZ = 54, EDGE = SZ / 2, RW = 5, TOP = 3.2, PO = 19.4, rnd = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const road = tex(2048, 2048, (g, w) => {
      const k = w / SZ, at = v => (v + SZ / 2) * k, line = '#f1f1f2', R = (c, x, z, a, b) => { g.fillStyle = c; g.fillRect(at(x), at(z), a * k, b * k); };
      g.fillStyle = '#93a67c'; g.fillRect(0, 0, w, w);
      // four corners: paved squares on three, a park on the fourth
      const pave = (x, z, a, b) => { R('#dfdfe0', x, z, a, b); g.strokeStyle = '#cfd0d3'; g.lineWidth = 1.5; for (let i = 0; i <= a; i += 1.5) { g.beginPath(); g.moveTo(at(x + i), at(z)); g.lineTo(at(x + i), at(z + b)); g.stroke(); } for (let i = 0; i <= b; i += 1.5) { g.beginPath(); g.moveTo(at(x), at(z + i)); g.lineTo(at(x + a), at(z + i)); g.stroke(); } };
      pave(-EDGE, -EDGE, EDGE - RW, EDGE - RW); pave(RW, -EDGE, EDGE - RW, EDGE - RW); pave(-EDGE, RW, EDGE - RW, EDGE - RW);
      pave(RW, RW, 3.6, EDGE - RW); pave(RW, RW, EDGE - RW, 3.6);
      g.strokeStyle = '#e4e0d4'; g.lineWidth = 1.5 * k; g.beginPath(); g.moveTo(at(8), at(8)); g.quadraticCurveTo(at(18), at(12), at(26), at(26)); g.stroke();
      g.fillStyle = '#f0f0f1'; g.fillRect(at(-RW - .45), 0, (RW * 2 + .9) * k, w); g.fillRect(0, at(-RW - .45), w, (RW * 2 + .9) * k);
      g.fillStyle = '#33353a'; g.fillRect(at(-RW), 0, RW * 2 * k, w); g.fillRect(0, at(-RW), w, RW * 2 * k);
      for (let i = 0; i < 9000; i++) { const x = rnd(i) * w, y = rnd(i, 1) * w; if (Math.abs(x - w / 2) < RW * k || Math.abs(y - w / 2) < RW * k) { g.fillStyle = rnd(i, 2) > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.12)'; g.fillRect(x, y, 3, 3); } }
      for (let q = 0; q < 4; q++) { g.save(); g.translate(w / 2, w / 2); g.rotate(q * Math.PI / 2); g.fillStyle = line; const z0 = (RW + .9) * k;
        for (let i = 0; i < 9; i++) g.fillRect((-RW + .55 + i * 1.05) * k, z0, .52 * k, 1.8 * k);
        g.fillRect(.25 * k, (RW + 3.1) * k, (RW - .5) * k, .34 * k); g.fillStyle = '#e9b949'; g.fillRect(-.24 * k, (RW + 3.1) * k, .13 * k, w); g.fillRect(.11 * k, (RW + 3.1) * k, .13 * k, w);
        g.fillStyle = line; for (const e of [-1, 1]) g.fillRect((e * (RW - .35) - .06) * k, (RW + 3.1) * k, .12 * k, w);
        g.translate(2.5 * k, 16.2 * k); g.fillRect(-.16 * k, -.5 * k, .32 * k, 2.2 * k); g.beginPath(); g.moveTo(0, -1.9 * k); g.lineTo(.7 * k, -.4 * k); g.lineTo(-.7 * k, -.4 * k); g.fill(); g.restore(); }
    });
    add(J, X.slab(SZ + .8, SZ + .8, TOP - .16, 2), phys({ color: '#f7f7f8' }), 0, .06, 0);
    const deck = add(J, new T.PlaneGeometry(SZ - .6, SZ - .6), std({ map: road, roughness: .82 }), 0, TOP + .02, 0, -Math.PI / 2); deck.castShadow = false;
    road.repeat.setScalar((SZ - .6) / SZ); road.offset.setScalar(.3 / SZ);
    const C = group(J, 0, TOP + .02, 0), grey = std({ color: '#8c9097', metalness: .7, roughness: .38 }), dark = std({ color: '#2b2d33', roughness: .5 }), stone = std({ color: '#dcdcdd', roughness: .8 }), green = std({ color: '#5f7d4c', roughness: .95 }), green2 = std({ color: '#76925f', roughness: .95 }), bark = std({ color: '#7a6350', roughness: .95 }), glassy = phys({ color: '#bcd0db', roughness: .08, transparent: true, opacity: .38 });

    /* ---------- tunnels: the road runs under a planted bridge at every edge ---------- */
    const arch = (() => { const s = new T.Shape(); s.moveTo(-7.6, 0); s.lineTo(-7.6, 5.1); s.quadraticCurveTo(-7.6, 5.7, -7, 5.7); s.lineTo(7, 5.7); s.quadraticCurveTo(7.6, 5.7, 7.6, 5.1); s.lineTo(7.6, 0); s.lineTo(5.2, 0); s.lineTo(5.2, 2.5); s.quadraticCurveTo(5.2, 3.9, 3.8, 3.9); s.lineTo(-3.8, 3.9); s.quadraticCurveTo(-5.2, 3.9, -5.2, 2.5); s.lineTo(-5.2, 0); s.closePath(); return new T.ExtrudeGeometry(s, { depth: EDGE - PO, bevelEnabled: false, curveSegments: 10 }); })();
    const shade = new T.MeshBasicMaterial({ color: '#0c0d10', transparent: true, opacity: .42, depthWrite: false }), mouth = new T.PlaneGeometry(10.4, 3.9), chevron = tex(256, 32, (g, w, h) => { g.fillStyle = '#f5c22e'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1e21'; for (let i = -1; i < 9; i++) { g.beginPath(); g.moveTo(i * 32, h); g.lineTo(i * 32 + 16, h); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 16, 0); g.fill(); } });
    for (let q = 0; q < 4; q++) {
      const P = group(C); P.rotation.y = q * Math.PI / 2; add(P, arch, stone, 0, 0, PO); add(P, plain(15.2, 5.7, .3), stone, 0, 2.85, EDGE - .15); add(P, plain(10.6, 4, .1), basic('#0c0d10'), 0, 2, EDGE - .4);
      for (let i = 0; i < 7; i++) { const m = new T.Mesh(mouth, shade); m.position.set(0, 1.95, PO + .35 + i * .42); P.add(m); }
      add(P, plain(15.6, .35, .5), std({ color: '#efeff0', roughness: .7 }), 0, 5.8, PO + .1); add(P, new T.PlaneGeometry(4.4, .42), std({ map: chevron }), 0, 4.55, PO - .02, 0, Math.PI).castShadow = false;
      add(P, plain(14.4, .3, EDGE - PO - 1), green, 0, 5.75, (EDGE + PO) / 2 + .2); many(P, new T.SphereGeometry(.72, 14, 10), green2, Array.from({ length: 9 }, (_, i) => [-6 + i * 1.5, 6.1, PO + 1.7 + rnd(i, q) * 3.8]));
      many(P, cyl(.05, 1.1, 8), grey, Array.from({ length: 9 }, (_, i) => [-7.2 + i * 1.8, 6.4, PO + .15])); add(P, plain(14.5, .08, .08), grey, 0, 6.95, PO + .15);
    }

    /* ---------- buildings, tallest at the back so nothing hides the lights ---------- */
    const facade = (cols, rows, wall, lit) => tex(cols * 64, rows * 72, (g, w, h) => { g.fillStyle = wall; g.fillRect(0, 0, w, h); for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const s = g.createLinearGradient(0, y * 72 + 14, 0, y * 72 + 60); const on = rnd(x + y * 9, lit) > .82; s.addColorStop(0, on ? '#f4dfb4' : '#5a6b7a'); s.addColorStop(1, on ? '#ecd09a' : '#8fa1ae'); g.fillStyle = '#c9cacd'; g.fillRect(x * 64 + 11, y * 72 + 13, 42, 50); g.fillStyle = s; g.fillRect(x * 64 + 14, y * 72 + 16, 36, 42); g.fillStyle = '#ffffff66'; g.fillRect(x * 64 + 31, y * 72 + 16, 2, 42); } });
    const building = (x, z, w, h, d, wall, seed) => { const g = group(C, x, 0, z), a = std({ map: facade(Math.round(w / 1.5), Math.round(h / 1.7), wall, seed), roughness: .7 }), b = std({ map: facade(Math.round(d / 1.5), Math.round(h / 1.7), wall, seed + 3), roughness: .7 }), top = std({ color: '#d2d3d6', roughness: .9 }); add(g, plain(w, h, d), [b, b, top, top, a, a], 0, h / 2 + 1.9, 0); add(g, plain(w - .3, 1.95, d - .3), std({ color: '#2f3a44', roughness: .18 }), 0, .97, 0);
      add(g, plain(w + .3, .4, d + .3), M.white, 0, h + 2, 0); add(g, plain(w - .5, .1, d - .5), top, 0, h + 2.2, 0); add(g, box(1.5, .9, 1.2, .08), stone, -w * .2, h + 2.65, d * .1); add(g, cyl(.45, .7, 20), grey, w * .22, h + 2.6, -d * .18); return g; };
    building(-13.6, -13.2, 9.2, 13.6, 8.4, '#eceae6', 1); building(-22.2, -14.6, 6.4, 8.5, 8, '#f6f6f5', 5); building(-13.6, -22.4, 9.4, 17, 7.2, '#dfe0e2', 8);
    building(14.2, -13.4, 9.4, 9.4, 8.6, '#f4f3f1', 12); building(22.6, -14.2, 5.6, 6.6, 8.4, '#e3ddd3', 15); building(15.4, -22.6, 11.6, 11.9, 6.8, '#e9eaec', 19);
    const shop = building(-15.2, 14.2, 10.6, 3.5, 8.6, '#f1efec', 23); for (let i = 0; i < 3; i++) add(shop, plain(2.7, .12, 1.4), std({ color: i % 2 ? '#f6f6f6' : '#ff3b1f', roughness: .6 }), -3.2 + i * 3.2, 1.98, 4.85, .32); for (let i = 0; i < 2; i++) add(shop, plain(1.4, .12, 2.7), std({ color: i % 2 ? '#f6f6f6' : '#ff3b1f', roughness: .6 }), 5.85, 1.98, -2 + i * 3.4, 0, 0, -.32);

    /* ---------- street furniture ---------- */
    const trees = [[9, 13.6, 1.15], [12.4, 9.8, 1], [16.2, 9.2, 1.2], [12.6, 17.2, 1.3], [20.4, 11.8, 1.05], [22, 16.6, 1.35], [17.2, 21.6, 1.2], [10.4, 22.4, 1.1], [23.4, 22.8, 1.2], [24.6, 9.2, .95], [-9.4, 22.6, 1], [-14.4, 22.4, 1.1], [-20.6, 22.2, 1.15], [-23.4, 9.4, 1], [-23.6, 15, 1.05], [-7.6, -15.6, .8], [-16, -7.6, .8], [7.6, -16.2, .8], [17, -7.6, .8], [23, -7.7, .8]];
    many(C, cyl(.17, 2.6, 10), bark, trees.map(t => [t[0], 1.3, t[1]])); const puff = new T.SphereGeometry(1, 18, 14);
    [green, green2].forEach((m, k) => { const inst = new T.InstancedMesh(puff, m, trees.length * 2), o = new T.Object3D(); trees.forEach(([x, z, s], i) => [0, 1].forEach(j => { const a = rnd(i, k * 2 + j) * TAU, r = s * (k ? .55 : .3); o.position.set(x + Math.cos(a) * r, (k ? 3 : 3.6) * (.55 + s * .45) + j * .5, z + Math.sin(a) * r); o.scale.setScalar(s * (k ? .95 : 1.2) * (.85 + rnd(i, j + 7) * .3)); o.updateMatrix(); inst.setMatrixAt(i * 2 + j, o.matrix); })); inst.castShadow = inst.receiveShadow = true; inst.frustumCulled = false; C.add(inst); });
    const sign = draw => tex(128, 128, (g, w) => { g.clearRect(0, 0, w, w); draw(g, w / 2); }), limit = sign((g, c) => { g.fillStyle = '#e0301e'; g.beginPath(); g.arc(c, c, 62, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(c, c, 46, 0, 7); g.fill(); g.fillStyle = '#15161a'; g.font = '700 54px Geist,Arial'; g.textAlign = 'center'; g.fillText('50', c, c + 19); }), cross = sign((g, c) => { g.fillStyle = '#1f5fc4'; g.fillRect(4, 4, 120, 120); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(c, 18); g.lineTo(112, 108); g.lineTo(16, 108); g.fill(); g.fillStyle = '#15161a'; g.beginPath(); g.arc(c, 48, 8, 0, 7); g.fill(); g.fillRect(c - 5, 56, 10, 26); g.fillRect(c - 12, 80, 8, 20); g.fillRect(c + 4, 80, 8, 20); });
    const lampGlow = basic('#fff3d6');
    for (let q = 0; q < 4; q++) {
      const A = group(C); A.rotation.y = q * Math.PI / 2;
      for (const [x, z, d] of [[6.4, 14.6, -1], [-6.4, 18.2, 1]]) { add(A, cyl(.2, .5, 16), dark, x, .25, z); add(A, new T.CylinderGeometry(.07, .12, 8.2, 14), grey, x, 4.2, z); add(A, X.tube([[x, 8.2, z], [x + d * .3, 8.8, z], [x + d * 2.3, 9, z]], .07, 16), grey); add(A, box(1.3, .16, .5, .07), dark, x + d * 2.6, 8.98, z); add(A, plain(1, .03, .34), lampGlow, x + d * 2.6, 8.89, z).castShadow = false; }
      for (const [x, z, m] of [[6.1, 17.4, limit], [6.1, 11.4, cross]]) { add(A, cyl(.06, 3.4, 10), grey, x, 1.7, z); add(A, new T.PlaneGeometry(1.25, 1.25), std({ map: m, transparent: true, alphaTest: .4, side: T.DoubleSide }), x, 3.35, z + .08); }
      many(A, cyl(.14, .95, 14), dark, [5.9, 7, 8.1].flatMap(v => [[v, .48, 5.75], [5.75, .48, v]]).slice(1)); add(A, box(.75, 1.1, .75, .1), dark, 6.5, .55, 9.9); add(A, plain(.5, .12, .04), lampGlow, 6.5, .85, 10.29);
      // storm drains and a manhole
      many(A, plain(.7, .02, 1), dark, [[4.6, .01, 12.6], [-4.6, .01, 15.4]]); add(A, cyl(.55, .02, 28), dark, -2.6, .01, 13);
    }
    // bus stop and benches in the park, people waiting to cross
    const B = group(C, 17.2, 0, 6.9); add(B, box(5.4, .16, 1.7, .06), dark, 0, 2.75, 0); add(B, plain(5.2, 2.3, .06), glassy, 0, 1.45, .72); for (const e of [-1, 1]) { add(B, plain(.06, 2.3, 1.3), glassy, e * 2.58, 1.45, .1); many(B, cyl(.06, 2.7, 10), grey, [[e * 2.55, 1.35, .75], [e * 2.55, 1.35, -.7]]); } add(B, box(3.4, .12, .55, .04), std({ color: '#b58a5a', roughness: .7 }), -.4, .75, .35); add(B, box(.08, 1.7, 1.1, .03), M.red, 2.62, 1.45, .1);
    const bench = (x, z, r) => { const g = group(C, x, 0, z); g.rotation.y = r; const wood = std({ color: '#b58a5a', roughness: .7 }); many(g, plain(2.4, .07, .18), wood, [[0, .62, -.2], [0, .62, .02], [0, .62, .24], [0, 1, -.36], [0, 1.22, -.4]]); many(g, plain(.09, .62, .6), dark, [[-.95, .31, 0], [.95, .31, 0]]); }; bench(15.4, 13.6, 2.5); bench(19.6, 18.2, 2.6); bench(-9.2, 20.4, Math.PI / 2);
    const folk = [[8.6, 6.6, '#ff3b1f'], [6.8, 8.8, '#33353b'], [-7.1, 8.9, '#5d7fae'], [-8.8, 6.5, '#f4f4f5'], [7.3, -8.7, '#d8a23a'], [-6.7, -9, '#33353b'], [-8.4, -7, '#7a8f6a'], [16.4, 7.2, '#5d7fae'], [18.2, 6.7, '#c9ccd2'], [14.6, 15.4, '#d8a23a'], [-10.4, 10.2, '#ff3b1f'], [-7.4, 13.8, '#f4f4f5'], [9.2, -10.8, '#5d7fae']];
    const bodies = new T.InstancedMesh(new T.CapsuleGeometry(.24, .5, 6, 14), std({ color: '#ffffff', roughness: .7 }), folk.length), o3 = new T.Object3D(), col = new T.Color(); folk.forEach(([x, z, c], i) => { o3.position.set(x, 1.12, z); o3.updateMatrix(); bodies.setMatrixAt(i, o3.matrix); bodies.setColorAt(i, col.set(c)); }); bodies.castShadow = true; bodies.frustumCulled = false; C.add(bodies);
    many(C, new T.SphereGeometry(.2, 16, 12), std({ color: '#c79a78', roughness: .7 }), folk.map(f => [f[0], 1.82, f[1]])); many(C, new T.CapsuleGeometry(.09, .5, 4, 10), dark, folk.flatMap(f => [[f[0] - .11, .36, f[1]], [f[0] + .11, .36, f[1]]]));

    /* ---------- the lights ---------- */
    const lamp = c => new T.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: 0, roughness: .25, clearcoat: 1 });
    const sets = [0, 1].map(() => ({ r: lamp('#ff2a1a'), y: lamp('#ffb01c'), g: lamp('#12c65a'), d: digits() }));
    const dome = new T.SphereGeometry(.56, 28, 18), stem = cyl(.56, .5, 28), hood = new T.CylinderGeometry(.68, .68, .75, 28, 1, true, Math.PI * .5, Math.PI), hoodMat = std({ color: '#17181b', side: T.DoubleSide, roughness: .6 });
    for (let q = 0; q < 4; q++) {
      const A = group(J, 0, TOP, 0); A.rotation.y = q * Math.PI / 2; const s = sets[q % 2], px = 7.4, pz = 7.4;
      add(A, box(2.1, .5, 2.1, .12), stone, px, .25, pz); add(A, box(1.5, 10.4, 1.5, .22), M.white, px, 5.2, pz); add(A, box(6, 2.1, 1.5, .22), M.white, px - 2.25, 9.6, pz);
      add(A, box(2.9, 1.86, .3, .08), M.black, px - 1.5, 9.6, pz + .72); const f = add(A, new T.PlaneGeometry(2.7, 1.69), basic('#ffffff', { map: s.d.t }), px - 1.5, 9.6, pz + .885); f.castShadow = false;
      add(A, box(1.7, 5, .4, .2), M.black, px - 4.4, 12.9, pz); add(A, cyl(.16, 1, 12), M.steel, px - 4.4, 10.6, pz);
      ['r', 'y', 'g'].forEach((c, i) => { const y = 14.45 - i * 1.55; add(A, stem, s[c], px - 4.4, y, pz + .4, Math.PI / 2); add(A, dome, s[c], px - 4.4, y, pz + .65); add(A, hood, hoodMat, px - 4.4, y, pz + .75, Math.PI / 2); });
    }

    /* ---------- cars: they drive in from one tunnel, obey the lights and leave through the opposite one ---------- */
    const PAINT = ['#f7f7f8', '#2d3036', '#b9bdc5', '#ff3b1f', '#39598c', '#f7f7f8', '#8a8f98', '#2d3036'], N = 16, cars = Array.from({ length: N }, (_, n) => ({ q: n >> 2, i: n & 3, m: new T.Matrix4() }));
    const wheel = cyl(.42, .32, 24).rotateZ(Math.PI / 2), hub = cyl(.22, .34, 16).rotateZ(Math.PI / 2), part = (geo, mat, at, tint) => { const m = new T.InstancedMesh(geo, mat, N * at.length); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; C.add(m); if (tint) for (let i = 0; i < m.count; i++) m.setColorAt(i, col.set(PAINT[(i / at.length | 0) * 3 % PAINT.length])); return { m, at: at.map(p => new T.Matrix4().makeTranslation(...p)) }; };
    const shell = phys({ color: '#ffffff', roughness: .25, clearcoat: 1, clearcoatRoughness: .06 }), pane = phys({ color: '#1a2027', roughness: .08, clearcoat: 1 });
    const parts = [part(box(1.96, .62, 4.4, .24), shell, [[0, .74, 0]], 1), part(box(1.9, .3, 4.3, .1), dark, [[0, .42, 0]]), part(box(1.62, .66, 2.35, .28), pane, [[0, 1.26, .2]]), part(box(1.44, .1, 1.45, .05), shell, [[0, 1.6, .24]], 1), part(wheel, M.rubber, [[-.88, .42, -1.38], [.88, .42, -1.38], [-.88, .42, 1.38], [.88, .42, 1.38]]), part(hub, M.steel, [[-.88, .42, -1.38], [.88, .42, -1.38], [-.88, .42, 1.38], [.88, .42, 1.38]]), part(box(.42, .17, .1, .04), basic('#fff6dd'), [[-.66, .82, -2.19], [.66, .82, -2.19]]), part(box(.44, .15, .1, .04), basic('#ffffff'), [[-.66, .84, 2.18], [.66, .84, 2.18]], 1), part(box(.12, .12, .2, .04), dark, [[-1.04, 1.06, -.62], [1.04, 1.06, -.62]])], tail = parts[7].m, tmp = new T.Matrix4(), OUT = 23.2, V = 8.96;
    const going = t => t < 1.6 ? 2.8 * t * t : 7.17 + V * (t - 1.6);
    // returns [position, braking]; beyond OUT a car is deep inside a tunnel
    const place = (i, t) => { const q = [10.9, 16][i];
      if (i < 2) { const go = .35 + i * .75; if (t < go) return [q, 1]; const z = q - going(t - go); if (z > -OUT) return [z, 0]; const inn = 13.4 + i * 3, dist = OUT - q, u = clamp((t - inn) / (2 * dist / V)); return t < inn ? [99, 0] : [OUT - dist * (1 - (1 - u) * (1 - u)), 1]; }
      const t0 = 3.7 + (i - 2) * 2, z = OUT - V * (t - t0); return t < t0 || z < -OUT ? [99, 0] : [z, 0]; };
    return { g: J, tick(time) {
      sets.forEach((s, k) => { const t = (time + k * HALF) % CYCLE, g = t < GREEN, y = !g && t < HALF; [['g', g, '#0c5a30', '#12c65a'], ['y', y, '#7a5a1c', '#ffb01c'], ['r', !g && !y, '#6e1c16', '#ff2a1a']].forEach(([c, on, off, lit]) => { s[c].emissiveIntensity = on ? 1.1 : 0; s[c].color.set(on ? lit : off); }); s.d.set(Math.ceil(g ? GREEN - t : y ? HALF - t : CYCLE - t)); });
      cars.forEach((c, n) => { const [z, brake] = place(c.i, (time + (c.q % 2) * HALF) % CYCLE), a = c.q * Math.PI / 2; c.m.makeRotationY(a); if (z > 90) c.m.makeScale(0, 0, 0); else c.m.setPosition(2.5 * Math.cos(a) + z * Math.sin(a), 0, -2.5 * Math.sin(a) + z * Math.cos(a)); parts.forEach(p => p.at.forEach((m, j) => p.m.setMatrixAt(n * p.at.length + j, tmp.multiplyMatrices(c.m, m)))); for (const j of [0, 1]) tail.setColorAt(n * 2 + j, col.set(brake ? '#ff2a16' : '#7d1a12')); });
      parts.forEach(p => { p.m.instanceMatrix.needsUpdate = true; }); tail.instanceColor.needsUpdate = true;
    } };
  }

  // Every part sits at its real position, read off the layout file (pixels in the artwork, turned into centimetres).
  function board(scene, S) {
    const B = group(scene), K = 14.6 / 1536, px = v => (v - 768) * K, pz = v => (v - 699) * K, W = 14.6, D = 1398 * K, Y = .16, rows = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    const L = { copper: group(B), fr4: group(B), small: group(B), tall: group(B), chip: group(B) };

    const ghost = tex(1536, 1398, (g, w, h) => { g.fillStyle = '#bdb98d'; g.fillRect(0, 0, w, h); }), mask = tex(1536, 1398, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }); mask.colorSpace = '';
    let loaded; S.wait = new Promise(r => { loaded = r; });
    const im = new Image(); im.onerror = () => loaded(); im.onload = () => { const m = mask.userData.g; m.drawImage(im, 0, 0, 1536, 1398); mask.needsUpdate = true; const g = ghost.userData.g; g.globalAlpha = .3; g.globalCompositeOperation = 'multiply'; g.filter = 'invert(0) sepia(1)'; const c = document.createElement('canvas'); c.width = 1536; c.height = 1398; const q = c.getContext('2d'); q.drawImage(im, 0, 0, 1536, 1398); const d = q.getImageData(0, 0, 1536, 1398), a = d.data; for (let i = 0; i < a.length; i += 4) { const v = a[i]; a[i] = 132; a[i + 1] = 84; a[i + 2] = 44; a[i + 3] = v; } q.putImageData(d, 0, 0); g.filter = 'none'; g.globalAlpha = .62; g.drawImage(c, 0, 0); ghost.needsUpdate = true; S.dirty = true; loaded(); }; im.src = window.PCB_ART;

    const cu = add(L.copper, new T.PlaneGeometry(W, D), new T.MeshStandardMaterial({ color: '#ad5c33', metalness: .9, roughness: .34, envMapIntensity: .62, alphaMap: mask, alphaTest: .5, side: T.DoubleSide }), 0, 0, 0, -Math.PI / 2); cu.receiveShadow = false;
    const edge = std({ color: '#8f8d6c', roughness: .5, envMapIntensity: .6 }), face = phys({ map: ghost, roughness: .35, clearcoat: .5 });
    add(L.fr4, plain(W, Y, D), [edge, edge, face, edge, edge, edge], 0, Y / 2 + .015, 0);

    // small parts: 32 series resistors in four rows, five more by the buttons, the crystal and its two capacitors
    const res = []; const row = (x0, x1, ys) => ys.forEach(y => res.push([px((x0 + x1) / 2), pz(y)]));
    row(914, 1020, rows(8, i => 217 + i * 27.1)); row(917, 1025, rows(8, i => 486 + i * 26.8)); row(1246, 1352, rows(8, i => 204 + i * 29.1)); row(1250, 1355, rows(8, i => 478 + i * 28.2));
    row(158, 264, [207]); row(409, 516, [878]); row(323, 430, [927]); row(645, 752, [877]); row(650, 757, [941]);
    const bands = tex(16, 128, (c, w, h) => { c.fillStyle = '#dcc39a'; c.fillRect(0, 0, w, h); ['#d9691e', '#d9691e', '#6b3a1c', '#c9a24a'].forEach((b, i) => { c.fillStyle = b; c.fillRect(0, [26, 46, 66, 94][i], w, 10); }); });
    many(L.small, new T.CapsuleGeometry(.11, .36, 6, 14), std({ map: bands, roughness: .38 }), res.map(r => [r[0], Y + .16, r[1], 0, 0, Math.PI / 2]));
    many(L.small, cyl(.028, 1.01, 8), M.steel, res.map(r => [r[0], Y + .16, r[1], 0, 0, Math.PI / 2]));
    many(L.small, cyl(.028, .42, 8), M.steel, res.flatMap(r => [-.5, .5].map(e => [r[0] + e, Y - .04, r[1]])));
    add(L.small, box(.42, .36, 1.08, .17), M.steel, px(368), Y + .22, pz(528)); add(L.small, box(.5, .06, 1.16, .03), M.steel, px(368), Y + .05, pz(528));
    const cer = phys({ color: '#d8792a' }); for (const y of [502, 555]) { add(L.small, new T.SphereGeometry(.24, 20, 14), cer, px(221), Y + .42, pz(y)).scale.set(1, 1, .42); many(L.small, cyl(.025, .4, 6), M.steel, [[px(208), Y + .1, pz(y)], [px(235), Y + .1, pz(y)]]); }

    // headers, socket, buttons and regulator
    const heads = [[1486, 304, 8, 27], [1486, 571, 8, 27], [1129, 317, 8, 27], [1131, 566, 8, 27], [384, 240, 4, 27], [438, 240, 4, 27], [332, 369, 4, 27], [466, 369, 4, 27], [365, 645, 4, 27], [323, 760, 4, 27]], pins = [];
    heads.forEach(([x, y, n, p]) => { add(L.tall, box(.25, .25, n * p * K, .03), M.black, px(x), Y + .14, pz(y)); for (let i = 0; i < n; i++) pins.push([px(x), Y + .42, pz(y + (i - (n - 1) / 2) * p)]); });
    add(L.tall, box(2 * 27 * K, .25, .25, .03), M.black, px(138), Y + .14, pz(313)); pins.push([px(124), Y + .42, pz(313)], [px(151), Y + .42, pz(313)]);
    many(L.tall, plain(.064, 1.2, .064), M.gold, pins);
    for (const x of [646, 806]) add(L.tall, box(.25, .32, 20.4 * 26.7 * K, .03), M.black, px(x), Y + .17, pz(473.5));
    [[446, 115, 1], [395, 1077], [641, 1077], [892, 1077], [1156, 1077]].forEach(([x, y, reset]) => { const b = group(L.tall, px(x), Y, pz(y)); add(b, box(1.2, .36, 1.2, .06), M.black, 0, .2, 0); add(b, box(1.14, .05, 1.14, .02), M.steel, 0, .4, 0); add(b, cyl(.34, .4), reset ? phys({ color: '#f2b51d' }) : M.chip, 0, .6, 0); if (reset) add(b, box(.86, .22, .86, .08), phys({ color: '#f2b51d' }), 0, .56, 0); many(b, cyl(.05, .06, 10), M.steel, [[-.46, .44, -.46], [.46, .44, -.46], [-.46, .44, .46], [.46, .44, .46]]); });
    const reg = group(L.tall, px(124), Y, pz(150)); add(reg, box(1, .92, .42, .04), M.black, 0, .95, 0); add(reg, box(1, .62, .13, .03), M.steel, 0, 1.68, -.14); add(reg, cyl(.18, .15, 24), M.chip, 0, 1.72, -.14, Math.PI / 2); many(reg, plain(.07, .7, .05), M.steel, [[-.255, .25, 0], [0, .25, 0], [.255, .25, 0]]);

    // the microcontroller
    const name = label(200, 760, '#1d1e21', (g, w, h) => { g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 2); g.fillStyle = '#c9cbd0'; g.textAlign = 'center'; g.font = '600 62px Geist,Arial'; g.fillText('PIC16F877', 0, 12); g.font = '400 30px Geist,Arial'; g.fillText('TRAFFIC CONTROLLER', 0, 58); g.restore(); g.fillStyle = '#101113'; g.beginPath(); g.arc(w / 2, 18, 26, 0, 7); g.fill(); });
    add(L.chip, box(1.38, .4, 5.24, .05), M.chip, px(726), Y + .66, pz(473.5)); const nm = add(L.chip, new T.PlaneGeometry(1.3, 5.1), std({ map: name, roughness: .6 }), px(726), Y + .866, pz(473.5), -Math.PI / 2); nm.castShadow = false;
    const legs = rows(20, i => pz(220 + i * 26.7)); many(L.chip, plain(.18, .04, .13), M.steel, legs.flatMap(z => [[px(646) + .08, Y + .68, z], [px(806) - .08, Y + .68, z]])); many(L.chip, plain(.04, .5, .08), M.steel, legs.flatMap(z => [[px(646), Y + .44, z], [px(806), Y + .44, z]]));

    return { g: B, L, open(v) { const o = smooth(clamp(v)); L.copper.position.y = 0; L.fr4.position.y = o * 3.1; L.small.position.y = o * 6.1; L.tall.position.y = o * 9.1; L.chip.position.y = o * 12.6; },
      at: [[L.chip, px(806), Y + .6, pz(560)], [L.tall, px(1486), Y + .4, pz(571)], [L.small, px(1352), Y + .16, pz(600)], [L.fr4, W / 2, .1, pz(620)], [L.copper, px(1500), 0, pz(560)]] };
  }

  X.stage({ id: 'traffic', screens: 6, warm: [1.5, 3.5, 5.5], live: true, build(scene, S) {
    const J = junction(scene), B = board(scene, S);
    const wide = [[0, 36, 30, 132, 5, 130, .17, .03], [.95, 22, 33, 116, 5, 114, .17, .03], [1.95, -24, 40, 36, .6, 27, .17, .02], [2.4, -30, 42, 36, .6, 27, .17, .02], [3.1, 26, 15, 42, 6.8, 36, -.045, 0], [4.05, 34, 15, 42, 6.8, 36, -.045, 0], [4.9, 0, 66, 42, 3, 30, .17, 0], [6, 0, 66, 40, 3, 30, .17, 0]];
    const tall = [[0, 36, 36, 150, 5, 65, 0, .1], [.95, 24, 38, 140, 5, 58, 0, .1], [1.95, -24, 46, 44, .6, 20, 0, .08], [2.4, -30, 48, 44, .6, 20, 0, .08], [3.1, 26, 16, 58, 6.8, 31, -.18, .02], [4.05, 34, 16, 58, 6.8, 31, -.18, .02], [4.9, 0, 66, 46, 3, 17.5, 0, .1], [6, 0, 66, 46, 3, 17.5, 0, .1]];
    return (s, time) => {
      const lift = smooth(seg(s, 1.05, 1.9)); S.live = s < 1.95; J.g.visible = lift < .999; if (J.g.visible) J.tick(time + .01); J.g.position.y = lift * 62; S.floor.material.opacity = .17 * (1 - smooth(seg(lift, .02, .3)) * (1 - smooth(seg(lift, .8, .99))));
      B.g.visible = lift > .001; B.open(win(s, 2.45, 3.1, 4.05, 4.6)); const f = smooth(seg(s, 4.35, 5.05)); B.g.rotation.z = f * Math.PI; B.g.position.y = .35 + Math.sin(Math.min(1, f) * Math.PI) * 6 + f * 2.2;
      X.light(S, 0, 0, lerp(46, 15, lift)); S.sun.position.x += lift * 17;
      return { view: pick(X.phone ? tall : wide, s), labels: { o: win(s, 2.95, 3.2, 4.0, 4.2), at: B.at } };
    };
  } });

  /* ================= ECG heart rate monitor ================= */
  const BPM = 73, BEAT = 60 / BPM, bump = (t, m, w, a) => a * Math.exp(-(t - m) * (t - m) / (2 * w * w));
  const heart = t => { t = ((t % BEAT) + BEAT) % BEAT; return bump(t, .16, .022, .13) - bump(t, .262, .009, .14) + bump(t, .285, .0105, 1) - bump(t, .312, .011, .27) + bump(t, .5, .038, .24); };
  // a glowing trace on a sheet of glass behind the model
  const screenPlane = (scene, w, h, tw, th, y, z) => { const t = tex(tw, th, () => { }), m = new T.Mesh(new T.PlaneGeometry(w, h), basic('#ffffff', { map: t, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(0, y, z); scene.add(m); return { m, g: t.userData.g, w: tw, h: th, done() { t.needsUpdate = true; } }; };

  X.stage({ id: 'ecg', screens: 1.8, warm: [1.6], dark: true, live: true, build(scene, S) {
    const E = group(scene), P = { board: group(E), nano: group(E), front: group(E), buzz: group(E), oled: group(E), loom: group(E) };
    const holeTex = X.holes(30, 20, '#f4f4f2', null, '#8b8b88', { skip: (x, y) => [2, 9, 10, 17].includes(y), draw(g, w, h) { g.fillStyle = '#dadad6'; g.fillRect(0, h / 2 - 9, w, 18); g.fillStyle = '#e04a3a'; g.fillRect(8, 2, w - 16, 3); g.fillRect(8, h - 53, w - 16, 3); g.fillStyle = '#3a6fd8'; g.fillRect(8, 51, w - 16, 3); g.fillRect(8, h - 5, w - 16, 3); } });
    add(P.board, box(8.4, .95, 5.6, .1), M.white, 0, .5, 0); add(P.board, new T.PlaneGeometry(8.2, 5.4), std({ map: holeTex, roughness: .55 }), 0, .98, 0, -Math.PI / 2).castShadow = false;

    const nanoTex = label(720, 290, '#123e86', (g, w, h) => { for (let i = 0; i < 15; i++) for (const y of [24, h - 24]) { g.fillStyle = '#e2bd6b'; g.beginPath(); g.arc(44 + i * 45, y, 13, 0, 7); g.fill(); g.fillStyle = '#0a2450'; g.beginPath(); g.arc(44 + i * 45, y, 6, 0, 7); g.fill(); } g.fillStyle = '#dfe8f5'; g.font = '600 40px Geist,Arial'; g.fillText('NANO', 500, h / 2 + 14); });
    add(P.nano, plain(4.5, .16, 1.8), X.topped('#0f3472', nanoTex, { roughness: .4 }), -1.7, 1.62, -1); add(P.nano, box(.9, .12, .9, .03), M.black, -1.9, 1.76, -1, 0, Math.PI / 4); add(P.nano, box(.9, .42, .78, .06), M.steel, -3.75, 1.9, -1); many(P.nano, plain(.064, .75, .064), M.gold, Array.from({ length: 30 }, (_, i) => [-1.7 - 1.97 + (i % 15) * .28, 1.28, -1 + (i < 15 ? -.76 : .76)]));
    const led = basic('#ff3a22'); add(P.nano, box(.16, .08, .1, .02), led, -.75, 1.75, -.7);

    const frontTex = label(560, 450, '#c5271f', (g, w, h) => { g.strokeStyle = '#ffffff55'; g.lineWidth = 3; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#fff'; g.font = '600 46px Geist,Arial'; g.fillText('AD8232', 40, 92); g.font = '400 26px Geist,Arial'; g.fillText('Heart Rate Monitor', 40, 130); ['GND', '3.3V', 'OUT', 'LO−', 'LO+', 'SDN'].forEach((t, i) => { g.fillStyle = '#eadfca'; g.beginPath(); g.arc(70 + i * 84, h - 40, 15, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '500 20px Geist,Arial'; g.textAlign = 'center'; g.fillText(t, 70 + i * 84, h - 66); }); g.fillStyle = '#f0cfc9'; for (let i = 0; i < 9; i++) g.fillRect(300 + (i % 3) * 60, 180 + (i / 3 | 0) * 44, 30, 16); });
    const fr = group(P.front, 2.55, 1.6, -1.3); add(fr, plain(3.55, .16, 2.8), X.topped('#a51f18', frontTex, { roughness: .4 }), 0, 0, 0); add(fr, box(.42, .1, .42, .02), M.black, -.5, .13, .05); add(fr, box(1.4, .55, .7, .08), M.black, 1.25, .36, -.75); add(fr, cyl(.3, .3, 24), M.black, 2.05, .36, -.75, 0, 0, Math.PI / 2); many(fr, cyl(.035, .9, 8), M.gold, Array.from({ length: 6 }, (_, i) => [-1.33 + i * .533, -.35, 1.15]));

    const bz = group(P.buzz, .75, 1, .55); add(bz, box(1.55, 2.9, .16, .04), std({ color: '#1a4fa8', roughness: .4 }), 0, 1.75, 0); add(bz, cyl(.62, .95, 40), M.black, 0, 2.15, .55, Math.PI / 2); add(bz, cyl(.13, .02, 20), std({ color: '#000' }), 0, 2.15, 1.035, Math.PI / 2); add(bz, new T.TorusGeometry(.56, .03, 8, 40), M.chip, 0, 2.15, 1.02); many(bz, cyl(.035, .8, 8), M.gold, [[-.27, .05, 0], [0, .05, 0], [.27, .05, 0]]);
    const ringMat = [0, 1].map(() => basic('#ff5a40', { transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })), rings = ringMat.map(m => { const r = new T.Mesh(new T.RingGeometry(.97, 1, 72), m); r.position.set(0, 2.15, 1.1); bz.add(r); return r; });

    // the little screen, laid out the way the real one shows it
    const oledTex = tex(512, 256, () => { }); let shown = null;
    const face = big => { if (big === shown) return; shown = big; const { g, w, h } = oledTex.userData; g.fillStyle = '#05070a'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; if (big === 'off') { g.fillStyle = '#5fe3ff'; g.font = '600 78px Geist,Arial'; g.fillText('LEADS OFF', w / 2, h / 2 + 28); oledTex.needsUpdate = true; return; } g.fillStyle = '#ffd94a'; g.font = '600 40px Geist,Arial'; g.fillText('HEART RATE', w / 2, 50); g.fillStyle = '#5fe3ff'; g.font = '600 132px Geist,Arial'; g.fillText(String(BPM), w * .37, 192); g.font = '500 52px Geist,Arial'; g.fillText('BPM', w * .72, 190); const k = big ? 1.25 : 1, x = w * .72, y = 108; g.beginPath(); g.moveTo(x, y + 20 * k); g.bezierCurveTo(x - 34 * k, y - 4 * k, x - 16 * k, y - 26 * k, x, y - 9 * k); g.bezierCurveTo(x + 16 * k, y - 26 * k, x + 34 * k, y - 4 * k, x, y + 20 * k); g.fill(); oledTex.needsUpdate = true; };
    const ol = group(P.oled, 2.9, 1.75, 2.75); ol.rotation.x = -.62; add(ol, box(2.75, .16, 2.75, .05), std({ color: '#1b57b0', roughness: .4 }), 0, -.02, 0, Math.PI / 2 - Math.PI / 2); ol.rotation.x = .85; add(ol, box(2.7, .16, 1.95, .05), phys({ color: '#0a0b0d', roughness: .12 }), 0, .14, -.05); add(ol, new T.PlaneGeometry(2.36, 1.18), basic('#ffffff', { map: oledTex }), 0, .225, -.16, -Math.PI / 2).castShadow = false; many(ol, cyl(.16, .02, 20), M.gold, [[-1.17, .07, -1.17], [1.17, .07, -1.17], [-1.17, .07, 1.17], [1.17, .07, 1.17]]); add(ol, box(1.1, .08, .28, .02), M.steel, 0, .12, 1.16);

    // jumper wires and the electrode leads
    const w = (p, c, r) => X.wire(P.loom, p, c, r);
    ['#c9ccd1', '#8a6a3c', '#d43a2c', '#1f2126', '#d43a2c', '#7b5aa8'].forEach((c, i) => { const x0 = -3.3 + i * .5, x1 = 3.35 - i * .17 * (i % 2 ? 1 : .6), h = 5.6 + (i * 37 % 10) * .14; w([[x0, 1.1, .35 + (i % 2) * .3], [x0 + .05, h * .8, .3], [(x0 + x1) / 2, h, .4], [x1, h * .72, 1.3], [i < 4 ? 2.45 + i * .3 : 1.4 + (i - 4) * .4, i < 4 ? 2.75 : 1.8, i < 4 ? 1.95 : -.15]], c); });
    ['#e8792b', '#c9ccd1', '#8a6a3c'].forEach((c, i) => w([[-2.6 + i * .8, 1.1, -2.1], [-2 + i * .7, 4 + i * .25, -2.5], [.6 + i * .5, 4.4 + i * .3, -2.3], [1.75 + i * .53, 1.1, -.2]], c));
    w([[4.75, 1.96, -2.05], [6.2, 1.9, -2.2], [7.6, .6, -1.6], [8.9, .22, .2]], '#202126', .2);
    const leads = [['#e5352b', 2.4, 10.8], ['#19a35b', 4.6, 9.4], ['#f2c21d', 6.2, 7.2]].map(([c, z, x]) => { const h = group(P.loom, 8.9, .22, .2), dx = x - 8.9, dz = z - .2; X.wire(h, [[0, 0, 0], [.2, -.02, 1], [dx + .2, -.04, dz - 1.2], [dx, .08, dz]], c, .08); const pad = group(h, dx, -.22, dz); add(pad, cyl(1.05, .1, 48), M.white, 0, .07, 0); add(pad, cyl(.42, .24, 32), std({ color: c, roughness: .4 }), 0, .22, 0); add(pad, cyl(.16, .3, 20), M.steel, 0, .24, 0); return h; });

    const tr = screenPlane(scene, 46, 11, 1240, 296, 7.6, -9.5);
    const wide = [[0, -20, 15, 46, 3.4, 30, .17, .06], [1, -6, 18, 42, 3.4, 30, .17, .06], [1.4, 2, 21, 42, 3, 28, .15, .1, 1.4, .8], [1.8, 4, 21, 42, 3, 28, .15, .1, 1.4, .8]].map(r => r.length < 9 ? [...r, 0, 0] : r), tall = [[0, -20, 20, 62, 3.4, 15, -.02, .1], [1, -6, 24, 60, 3.4, 15, -.02, .1], [1.4, 2, 28, 60, 3, 18.5, 0, .1, 2.6, 1], [1.8, 4, 28, 60, 3, 18.5, 0, .1, 2.6, 1]].map(r => r.length < 9 ? [...r, 0, 0] : r);
    let offAt = Infinity, onAt = Infinity; const signal = t => t > offAt && t < onAt ? .015 * Math.sin(t * 31) : heart(t);
    return (s, time) => {
      // near the end one electrode comes away: the trace goes flat and the screen says so, as the firmware does
      const lift = smooth(seg(s, 1.02, 1.35)), off = lift > .35, t = time + .285, ph = time % BEAT, beat = !off && ph < .13; leads[2].rotation.x = -.34 * lift; leads[2].rotation.z = -.05 * lift;
      if (off && !(offAt < Infinity && onAt === Infinity)) { offAt = t; onAt = Infinity; } if (!off && offAt < Infinity && onAt === Infinity) onAt = t;
      face(off ? 'off' : beat); led.color.set(beat ? '#ff5a40' : '#4a120c');
      rings.forEach((r, i) => { const u = off ? 0 : clamp((ph - i * .12) / .5); r.scale.setScalar(.7 + u * 2.3); ringMat[i].opacity = u > 0 && u < 1 ? .7 * (1 - u) * (1 - u) : 0; });
      const { g, w: W, h: H } = tr, N = 312, span = 3.9, yOf = v => H * .74 - v * H * .56; g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round'; [[11, .1], [3.4, 1]].forEach(([lw, a]) => { g.lineWidth = lw; for (let k = 0; k < 13; k++) { g.strokeStyle = `rgba(255,72,48,${(a * Math.pow((k + 1) / 13, 1.3) * smooth(seg(k, 2, 6))).toFixed(3)})`; g.beginPath(); for (let i = k * 24; i <= (k + 1) * 24; i++) { const x = i / N, y = yOf(signal(t - (1 - x) * span)); i === k * 24 ? g.moveTo(x * (W - 20), y) : g.lineTo(x * (W - 20), y); } g.stroke(); } });
      g.fillStyle = '#ff6a50'; g.beginPath(); g.arc(W - 20, yOf(signal(t)), 6, 0, 7); g.fill(); tr.done();
      X.light(S, 1, 1, 15); return { view: pick(X.phone ? tall : wide, s) };
    };
  } });

  /* ================= FM transmitter ================= */
  const helix = (R, len, turns, r) => { const p = []; const n = turns * 14; for (let i = 0; i <= n; i++) { const a = i / 14 * TAU; p.push([Math.cos(a) * R, Math.sin(a) * R, (i / n - .5) * len]); } return X.tube(p, r, n * 2); };
  X.stage({ id: 'fm', screens: .9, live: true, build(scene, S) {
    const F = group(scene, 0, .5, 0), W = 14, D = 8;
    const top = tex(1400, 800, (g, w, h) => {
      g.fillStyle = '#135fb5'; g.fillRect(0, 0, w, h); const pads = (x, y, n, link) => { if (link) { g.strokeStyle = '#d9c79a'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (link === 'v' ? 0 : 0), y + (n - 1) * 31); g.stroke(); } for (let i = 0; i < n; i++) { g.fillStyle = '#ecdcb0'; g.beginPath(); g.arc(x, y + i * 31, 12, 0, 7); g.fill(); g.fillStyle = '#0a2f5e'; g.beginPath(); g.arc(x, y + i * 31, 6, 0, 7); g.fill(); } };
      for (let i = 0; i < 30; i++) { pads(155 + i * 37.5, 215, 5, 'v'); pads(155 + i * 37.5, 460, 5, 'v'); } g.strokeStyle = '#d9c79a'; g.lineWidth = 8; for (const y of [70, 118, 682, 730]) { g.beginPath(); g.moveTo(160, y); g.lineTo(1240, y); g.stroke(); for (let i = 0; i < 30; i++) { g.fillStyle = '#ecdcb0'; g.beginPath(); g.arc(155 + i * 37.5, y, 12, 0, 7); g.fill(); g.fillStyle = '#0a2f5e'; g.beginPath(); g.arc(155 + i * 37.5, y, 6, 0, 7); g.fill(); } }
      for (const [x, y] of [[60, 60], [w - 60, 60], [60, h - 60], [w - 60, h - 60]]) { g.fillStyle = '#e8d9ad'; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); g.fillStyle = '#e9e9eb'; g.beginPath(); g.arc(x, y, 19, 0, 7); g.fill(); }
    });
    add(F, X.slab(W, D, .12, .5), phys({ color: '#0f4f99' }), 0, .02, 0); const tp = add(F, new T.PlaneGeometry(W - .4, D - .4), std({ map: top, roughness: .38 }), 0, .216, 0, -Math.PI / 2); tp.castShadow = false; const y = .22;
    const wireCu = phys({ color: '#c8682c', metalness: .75, roughness: .22 }), enamel = phys({ color: '#7a2b14', metalness: .35, roughness: .16, clearcoat: 1 });
    // hand-wound coils: two open, three close-wound
    add(F, helix(.42, 1.5, 7, .085), wireCu, 4.3, y + .56, -2.1, 0, .9); add(F, helix(.4, 1.7, 8, .085), wireCu, 5.2, y + .54, 1.6, 0, .12);
    [[3.4, -.95, .1], [4.5, -.35, .2], [3.5, .45, .05]].forEach(([x, z, r]) => { add(F, helix(.3, 1.7, 14, .085), enamel, x, y + .42, z, 0, Math.PI / 2 + r); });
    const film = phys({ color: '#f0b41c', roughness: .35 }); [[5.35, -.1, .5], [-.1, 1.75, -.2]].forEach(([x, z, r]) => { add(F, box(1.05, 1, .5, .07), film, x, y + .72, z, 0, r); many(F, cyl(.03, .4, 6), M.steel, [[x - .3, y + .1, z], [x + .3, y + .1, z]]); });
    add(F, new T.SphereGeometry(.34, 24, 16), phys({ color: '#e07a22' }), 1.9, y + .6, 2.6).scale.set(1, 1, .4); many(F, cyl(.03, .5, 6), M.steel, [[1.72, y + .15, 2.6], [2.08, y + .15, 2.6]]);
    X.resistor(F, -2.7, y + .3, 2.3, 1.5, .9).scale.setScalar(1.35); X.resistor(F, -1.4, y + .3, 2.2, 1.5, 1.1).scale.setScalar(1.35);
    const to92 = (x, z, r) => { const g = group(F, x, y, z); g.rotation.y = r; add(g, new T.CylinderGeometry(.36, .36, .72, 32, 1, false, -Math.PI * .68, Math.PI * 1.36), M.black, 0, .95, 0); add(g, plain(.6, .72, .04), M.black, 0, .95, -.16); many(g, plain(.05, .62, .05), M.steel, [[-.2, .3, 0], [0, .3, 0], [.2, .3, 0]]); }; to92(-1, .1, Math.PI); to92(1.3, -.2, Math.PI);
    X.wire(F, [[-3.4, y + .1, 1.2], [-3.3, y + 1.4, .4], [-2, y + 1.5, -.6], [1, y + 1.2, -1.6], [3, y + .3, -2.3]], '#8a5bb5', .11); X.wire(F, [[1.3, y + .1, .9], [2, y + .9, .8], [2.7, y + .3, .5]], '#2f62d8', .09);
    X.wire(F, [[6.2, y + .1, 3], [7.4, y + .9, 3.2], [8.8, .1, 3.6], [12, -.3, 5]], '#d43a2c', .13); X.wire(F, [[5.6, y + .1, 3.1], [6.4, y + .8, 3.8], [7.4, .1, 5], [9.5, -.3, 7]], '#1f2126', .13);
    const ax = -5.2, az = -1; add(F, box(.36, 1.7, .36, .05), M.black, ax, y + .9, az); add(F, X.tube([[ax, y + 1.7, az], [ax - .06, y + 5, az + .05], [ax + .05, y + 9, az], [ax, y + 12.5, az]], .1), std({ color: '#25a35a', roughness: .4 })); add(F, cyl(.045, 1.2, 10), M.copper, ax, y + 13, az);
    // the signal leaving the antenna
    const waves = Array.from({ length: 6 }, () => { const m = basic('#ff3b1f', { transparent: true, opacity: 0, depthWrite: false }), r = new T.Mesh(new T.TorusGeometry(1, .012, 8, 140), m); r.rotation.x = Math.PI / 2; r.position.set(ax, y + 9.6, az); F.add(r); return r; });
    const wide = [[0, 24, 22, 46, 5.2, 40, .15, .03], [.9, 2, 26, 44, 5.2, 40, .15, .03]], tall = [[0, 24, 26, 64, 5, 21, 0, .09], [.9, 2, 30, 62, 5, 21, 0, .09]];
    return (s, time) => { waves.forEach((r, i) => { const u = ((time * .2 + i / 6) % 1), R = .4 + u * 13; r.scale.set(R, R, 1 + R * .2); r.material.opacity = .75 * smooth(seg(u, 0, .08)) * Math.pow(1 - u, 1.6); }); X.light(S, 0, 0, 18); return { view: pick(X.phone ? tall : wide, s) }; };
  } });

  /* ================= three-phase motor drive ================= */
  function drive(parent) {
    const D = group(parent), W = 13.4, H = 10.4, PX = 160, Y = .72, u = v => (v + W / 2) * PX, w = v => (v + H / 2) * PX;
    const green = '#0f4a34', pour = '#145a40', gap = '#0a3626', tin = '#d9d3bd', silk = '#eef1ec';
    const QX = Array.from({ length: 6 }, (_, i) => -2.35 + i * 1.5), DR = [-1.6, 1.4, 4.4], pads = [], vias = [];
    const smd = { r: [], c: [], ends: [] }, chip = (kind, x, z, turn) => { smd[kind].push([x, Y + .05, z, 0, turn ? Math.PI / 2 : 0, 0]); for (const e of [-1, 1]) smd.ends.push([x + (turn ? 0 : e * .15), Y + .05, z + (turn ? e * .15 : 0), 0, turn ? Math.PI / 2 : 0, 0]); };

    /* ---------- the printed board, drawn like a real layout ---------- */
    const art = tex(W * PX, H * PX, (g, cw, ch) => {
      const line = (pts, wd, c) => { g.strokeStyle = c; g.lineWidth = wd * PX; g.lineJoin = g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(u(p[0]), w(p[1])) : g.moveTo(u(p[0]), w(p[1]))); g.stroke(); };
      const trace = (pts, wd = .055) => { line(pts, wd + .07, gap); line(pts, wd, '#1f7453'); }, area = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(u(p[0]), w(p[1])) : g.moveTo(u(p[0]), w(p[1]))); g.closePath(); g.strokeStyle = gap; g.lineWidth = .1 * PX; g.stroke(); g.fillStyle = '#19664a'; g.fill(); };
      const pad = (x, z, a, b, round) => { g.fillStyle = gap; round ? (g.beginPath(), g.arc(u(x), w(z), (a / 2 + .04) * PX, 0, 7), g.fill()) : g.fillRect(u(x - a / 2 - .03), w(z - b / 2 - .03), (a + .06) * PX, (b + .06) * PX); g.fillStyle = tin; round ? (g.beginPath(), g.arc(u(x), w(z), a / 2 * PX, 0, 7), g.fill()) : g.fillRect(u(x - a / 2), w(z - b / 2), a * PX, b * PX); if (round) { g.fillStyle = '#2a2b2c'; g.beginPath(); g.arc(u(x), w(z), a * .24 * PX, 0, 7); g.fill(); } };
      const via = (x, z) => { g.fillStyle = '#b9b08c'; g.beginPath(); g.arc(u(x), w(z), .05 * PX, 0, 7); g.fill(); g.fillStyle = '#10261c'; g.beginPath(); g.arc(u(x), w(z), .025 * PX, 0, 7); g.fill(); };
      const rect = (x, z, a, b, t = .025) => { g.strokeStyle = silk; g.lineWidth = t * PX; g.strokeRect(u(x - a / 2), w(z - b / 2), a * PX, b * PX); }, text = (s, x, z, size = .24, turn, align = 'center') => { g.save(); g.translate(u(x), w(z)); if (turn) g.rotate(turn); g.fillStyle = silk; g.font = `600 ${size * PX}px Geist,Arial`; g.textAlign = align; g.fillText(s, 0, size * .36 * PX); g.restore(); };
      g.fillStyle = green; g.fillRect(0, 0, cw, ch); g.fillStyle = pour; g.fillRect(u(-6.5), w(-5), 13 * PX, 10 * PX);
      // power side: wide pours for the DC link and the three phases
      area([[-6.4, -4.9], [6.4, -4.9], [6.4, -4.1], [-2.8, -4.1], [-3.2, -3.7], [-3.2, -1.1], [-6.4, -1.1]]);
      DR.forEach((x, i) => { const z = [-.95, -.2, .55][i]; area([[x - 1.35, -2.7], [x + 1.35, -2.7], [x + 1.35, -2.1], [x + .9, -1.85], [x - .9, -1.85], [x - 1.35, -2.1]]); });
      [[-1.6, .98], [1.4, .8], [4.4, .62]].forEach(([x, z], i) => { const tz = [.98, .22, -.54][i]; line([[x + 1.05, -1.9], [x + 1.05, tz + (i === 2 ? 0 : .3)], [Math.min(x + 1.4, 5.6), tz], [5.9, tz]], .42, gap); line([[x + 1.05, -1.9], [x + 1.05, tz + (i === 2 ? 0 : .3)], [Math.min(x + 1.4, 5.6), tz], [5.9, tz]], .32, '#1f7453'); });
      // control side: gate signals fan out from the controller, sensing runs along the front
      for (let i = 0; i < 6; i++) { const x0 = -1.4 + i * .254, d = DR[i >> 1] - .35 + (i % 2) * .3, z = 1.35 + (i < 3 ? i : 5 - i) * .13; trace([[x0, 2.05], [x0, z + .1], [x0 + Math.sign(d - x0) * .1, z], [d - Math.sign(d - x0) * .1, z], [d, z - .1], [d, .1]]); }
      for (let i = 0; i < 7; i++) { const x0 = .4 + i * .254; trace([[x0, 4.55], [x0, 4.72 + i * .05], [4.4 - i * .12, 4.72 + i * .05], [4.7, 4.42 - i * .1], [5.3, 4.42 - i * .1]], .045); }
      for (let i = 0; i < 5; i++) trace([[-3.1, 2.5 + i * .3], [-3.5 - i * .06, 2.5 + i * .3], [-3.9, 2.1 + i * .22], [-5.6, 2.1 + i * .22]], .05);
      for (let i = 0; i < 46; i++) { const r = k => { const v = Math.sin(i * 91.7 + k * 47.3) * 9e3; return v - Math.floor(v); }; via(-6.2 + r(1) * 12.3, r(2) > .45 ? -1.7 + r(3) * 3 : 4.6 + r(3) * .4); }
      for (const x of QX) for (const e of [-.545, 0, .545]) pad(x + e, -2.42, .3, .3, 1);
      DR.forEach((x, i) => { for (let k = 0; k < 8; k++) for (const e of [-1, 1]) pad(x + (k - 3.5) * .127, -.4 + e * .5, .07, .2); rect(x, -.4, 1.15, .72); text('U' + (i + 2), x - .85, -.4, .2); text(['HU  LU', 'HV  LV', 'HW  LW'][i], x, -1.7, .17); });
      QX.forEach((x, i) => text('Q' + (i + 1), x - .52, -2, .2));
      for (let i = 0; i < 15; i++) for (const z of [2.05, 4.55]) pad(-2.95 + i * .4, z, .19, .19, 1);
      rect(-.15, 3.3, 6.2, 3); text('U1  ESP32', -2.25, 1.68, .2); rect(-5.3, -3.35, 2.3, 2.3); rect(5.95, .22, 1.3, 2.7); ['U', 'V', 'W'].forEach((t, i) => text(t, 5.05, .98 - i * .76, .34)); rect(5.95, 3.4, 1.2, 2.3); ['4–20 mA', 'GND', '0–10 V', 'GND'].forEach((t, i) => text(t, 5.18, 2.6 + i * .52, .17, 0, 'right'));
      rect(-6, 3.65, 1.25, 1.7); text('+', -5.1, 3.25, .38); text('–', -5.1, 4.02, .38); text('DC IN', -5.02, 4.52, .19); text('VFD MOTOR CONTROLLER', -4.1, 4.95, .24, 0, 'left'); text('F1', -4.35, 1.75, .18); text('L1', -3.45, .75, .2); text('C1', -4.02, -4.32, .2);
      // high voltage warning
      g.fillStyle = '#f0c12d'; g.beginPath(); g.moveTo(u(-5.85), w(-.95)); g.lineTo(u(-5.4), w(-.2)); g.lineTo(u(-6.3), w(-.2)); g.fill(); g.fillStyle = '#15161a'; g.beginPath(); [[-5.8, -.78], [-6, -.48], [-5.87, -.48], [-5.94, -.26], [-5.68, -.56], [-5.81, -.56]].forEach((p, i) => i ? g.lineTo(u(p[0]), w(p[1])) : g.moveTo(u(p[0]), w(p[1]))); g.fill();
      for (const [x, z] of [[-6.25, -4.75], [6.25, -4.75], [-6.25, 4.75], [6.25, 4.75]]) { g.fillStyle = tin; g.beginPath(); g.arc(u(x), w(z), .32 * PX, 0, 7); g.fill(); }
    });
    add(D, X.slab(W, H, .1, .3), std({ color: '#b9b487', roughness: .6 }), 0, Y - .22, 0); add(D, new T.PlaneGeometry(W - .06, H - .06), phys({ map: art, roughness: .42, clearcoat: .7, clearcoatRoughness: .22 }), 0, Y, 0, -Math.PI / 2).castShadow = false;
    const brass = std({ color: '#c9a24e', metalness: 1, roughness: .3 }), alu = std({ color: '#b9bdc4', metalness: .92, roughness: .36 }), anod = std({ color: '#26282d', metalness: .75, roughness: .42 });
    many(D, new T.CylinderGeometry(.2, .2, .5, 6), brass, [[-6.25, .25, -4.75], [6.25, .25, -4.75], [-6.25, .25, 4.75], [6.25, .25, 4.75]]); many(D, cyl(.27, .14, 24), M.steel, [[-6.25, Y + .07, -4.75], [6.25, Y + .07, -4.75], [-6.25, Y + .07, 4.75], [6.25, Y + .07, 4.75]]); many(D, plain(.34, .03, .06), M.black, [[-6.25, Y + .145, -4.75], [6.25, Y + .145, -4.75], [-6.25, Y + .145, 4.75], [6.25, Y + .145, 4.75]]);

    /* ---------- heatsink with six power transistors clamped to it ---------- */
    add(D, box(9.5, 3.4, .42, .05), anod, 1.4, Y + 1.72, -3.2); many(D, box(9.5, .1, 1.25, .03), anod, Array.from({ length: 12 }, (_, i) => [1.4, Y + .1 + i * .294, -4]));
    const mark = tex(200, 240, (g, a, b) => { g.fillStyle = '#1b1c1f'; g.fillRect(0, 0, a, b); g.fillStyle = '#b6b8bd'; g.textAlign = 'center'; g.font = '600 40px Geist,Arial'; g.fillText('IGBT', a / 2, 130); g.font = '400 26px Geist,Arial'; g.fillText('600 V', a / 2, 168); g.fillStyle = '#0d0e10'; g.beginPath(); g.arc(a / 2, 52, 27, 0, 7); g.fill(); });
    many(D, box(1.3, 1.75, .42, .05), M.chip, QX.map(x => [x, Y + 1.62, -2.76])); many(D, new T.PlaneGeometry(1.2, 1.6), std({ map: mark, roughness: .6 }), QX.map(x => [x, Y + 1.62, -2.545])); many(D, cyl(.19, .1, 24), M.steel, QX.map(x => [x, Y + 2.07, -2.51, Math.PI / 2])); many(D, plain(.2, .04, .03), M.black, QX.map(x => [x, Y + 2.07, -2.455, 0, 0, .6]));
    many(D, plain(.12, .85, .06), M.steel, QX.flatMap(x => [-.42, 0, .42].map(e => [x + e, Y + .4, -2.6]))); many(D, new T.SphereGeometry(.13, 12, 8), M.steel, QX.flatMap(x => [-.42, 0, .42].map(e => [x + e, Y, -2.6])));

    /* ---------- DC link capacitors, filter choke, fuse ---------- */
    const wrap = tex(1024, 512, (g, a, b) => { g.fillStyle = '#1b2440'; g.fillRect(0, 0, a, b); for (const x of [120, 632]) { g.fillStyle = '#c3c8d2'; g.fillRect(x, 0, 88, b); g.fillStyle = '#1b2440'; for (let y = 40; y < b; y += 110) g.fillRect(x + 24, y, 40, 12); g.fillStyle = '#e6e8ee'; g.font = '600 62px Geist,Arial'; g.fillText('470 µF', x + 150, 200); g.font = '500 46px Geist,Arial'; g.fillText('450 V', x + 150, 268); g.font = '400 30px Geist,Arial'; g.fillText('105 °C', x + 150, 318); } }), sleeve = phys({ map: wrap, roughness: .34, clearcoat: .5 });
    const vent = tex(256, 256, (g, a) => { g.fillStyle = '#c4c7cd'; g.fillRect(0, 0, a, a); g.strokeStyle = '#8b8f97'; g.lineWidth = 7; for (let i = 0; i < 3; i++) { const t = i * Math.PI / 3 + .4; g.beginPath(); g.moveTo(128 + Math.cos(t) * 88, 128 + Math.sin(t) * 88); g.lineTo(128 - Math.cos(t) * 88, 128 - Math.sin(t) * 88); g.stroke(); } }), lid = std({ map: vent, metalness: .75, roughness: .35 }), navy = phys({ color: '#1b2440', roughness: .34 });
    const bulk = (x, z, turn, size) => { const c = group(D, x, Y, z); c.rotation.y = turn; c.scale.setScalar(size); add(c, cyl(1.08, 3, 64), [sleeve, lid, navy], 0, 1.55, 0); add(c, new T.TorusGeometry(1, .09, 12, 64), navy, 0, 3.04, 0, Math.PI / 2); add(c, new T.TorusGeometry(1.06, .05, 10, 64), navy, 0, .34, 0, Math.PI / 2); };
    bulk(-5.3, -3.35, .5, 1); bulk(-4.55, .1, 1.9, .62);
    const choke = group(D, -2.95, Y + .82, .35); choke.scale.setScalar(.82); add(choke, new T.TorusGeometry(.62, .26, 20, 48), std({ color: '#3f6b4c', roughness: .6 })); { const p = []; const n = 26; for (let i = 0; i <= n * 12; i++) { const a = i / (n * 12) * TAU * .9 + .3, b = i / 12 * TAU, r = .62 + Math.cos(b) * .33; p.push([Math.cos(a) * r, Math.sin(a) * r, Math.sin(b) * .33]); } add(choke, X.tube(p, .048, n * 14), phys({ color: '#c26a32', metalness: .8, roughness: .22 })); } add(choke, box(1.3, .16, .9, .04), M.black, 0, -.94, 0);
    many(D, box(.3, .5, .5, .04), M.steel, [[-5.45, Y + .22, 1.9], [-3.85, Y + .22, 1.9]]); add(D, cyl(.17, 1.5, 24), phys({ color: '#f2f0e8', roughness: .3 }), -4.65, Y + .4, 1.9, 0, 0, Math.PI / 2); many(D, cyl(.185, .3, 24), M.steel, [[-5.3, Y + .4, 1.9, 0, 0, Math.PI / 2], [-4, Y + .4, 1.9, 0, 0, Math.PI / 2]]);

    /* ---------- gate drivers and small surface-mount parts ---------- */
    const legs = [], dots = [];
    DR.forEach(x => { add(D, box(1.02, .2, .62, .03), M.chip, x, Y + .14, -.4); for (let k = 0; k < 8; k++) for (const e of [-1, 1]) legs.push([x + (k - 3.5) * .127, Y + .05, -.4 + e * .43]); dots.push([x - .4, Y + .245, -.2]); for (const [a, b, c, d] of [['c', -.9, -1.15, 1], ['r', -.35, -1.3, 0], ['r', .2, -1.3, 0], ['c', .85, -.75, 1], ['c', -.95, .35, 0], ['r', .85, .1, 1], ['r', -.5, .42, 0], ['c', .1, .42, 0]]) chip(a, x + b, c, d); add(D, box(.46, .2, .28, .03), M.chip, x - .1, Y + .12, -1.62); add(D, box(.07, .205, .285, .01), M.steel, x - .26, Y + .12, -1.62); });
    [[3.55, 2.3], [3.95, 2.3], [3.55, 2.8], [3.95, 2.8], [3.55, 3.3], [3.95, 3.7], [3.55, 3.7], [3.95, 4.2]].forEach(([x, z], i) => chip(i % 3 ? 'r' : 'c', x, z, 0)); [[-4.2, 3], [-4.2, 3.4], [-4.2, 3.8], [-3.7, 4.3], [-4.6, 4.3]].forEach(([x, z], i) => chip(i % 2 ? 'r' : 'c', x, z, 0));
    many(D, plain(.24, .1, .16), M.black, smd.r); many(D, plain(.24, .14, .16), std({ color: '#b79a72', roughness: .6 }), smd.c); many(D, plain(.07, .115, .17), M.steel, smd.ends); many(D, plain(.06, .05, .2), M.steel, legs); many(D, cyl(.045, .01, 12), std({ color: '#5a5c62' }), dots);
    add(D, box(.62, .2, .5, .03), M.chip, 3.75, Y + .13, 1.75); many(D, plain(.06, .05, .14), M.steel, [0, 1, 2, 3].flatMap(k => [-1, 1].map(e => [3.54 + k * .14, Y + .04, 1.75 + e * .3])));
    const on = basic('#4dff9a'); add(D, box(.24, .1, .15, .02), on, -4.75, Y + .06, 3); add(D, box(.24, .1, .15, .02), std({ color: '#ffd9d4' }), -4.75, Y + .06, 3.4);

    /* ---------- ESP32 development board, plugged into its headers ---------- */
    const E = group(D, -.15, Y + .98, 3.3), esp = tex(1120, 560, (g, a, b) => { g.fillStyle = '#141518'; g.fillRect(0, 0, a, b); const names = ['3V3', 'EN', 'VP', 'VN', '34', '35', '32', '33', '25', '26', '27', '14', '12', 'GND', '13'], low = ['GND', '23', '22', 'TX', 'RX', '21', 'GND', '19', '18', '5', '17', '16', '4', '0', '2']; for (let i = 0; i < 15; i++) { const x = 28 + 32 + i * 72; [[24, names], [b - 24, low]].forEach(([y, n], k) => { g.fillStyle = '#d9bd74'; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.fillStyle = '#e8eaee'; g.font = '500 19px Geist,Arial'; g.textAlign = 'center'; g.fillText(n[i], x, k ? y - 24 : y + 40); }); } g.strokeStyle = '#26282d'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(300 + i * 22, 130 + i * 8); g.lineTo(300 + i * 22, 390); g.lineTo(560, 400 + i * 6); g.stroke(); } });
    add(E, plain(6.1, .16, 2.95), X.topped('#0d0e10', esp, { roughness: .38 }), 0, 0, 0); many(E, box(5.95, .85, .25, .03), M.black, [[-.0, -.55, -1.25], [0, -.55, 1.25]]);
    // the radio module: shield can, castellated edges and its printed antenna
    const ant = tex(400, 160, (g, a, b) => { g.fillStyle = '#16171a'; g.fillRect(0, 0, a, b); g.strokeStyle = '#c9a659'; g.lineWidth = 13; g.beginPath(); g.moveTo(30, b); g.lineTo(30, 30); for (let i = 0; i < 5; i++) { const x = 30 + i * 68; g.lineTo(x + 34, 30); g.lineTo(x + 34, 112); g.lineTo(x + 68, 112); g.lineTo(x + 68, 30); } g.stroke(); }), can = tex(420, 420, (g, a, b) => { g.fillStyle = '#c6c9cf'; g.fillRect(0, 0, a, b); g.fillStyle = '#5b5f67'; g.font = '600 50px Geist,Arial'; g.textAlign = 'center'; g.fillText('ESP32', a / 2, 150); g.font = '500 32px Geist,Arial'; g.fillText('WROOM-32', a / 2, 200); g.font = '400 24px Geist,Arial'; g.fillText('WiFi + Bluetooth', a / 2, 262); g.strokeStyle = '#a5a9b1'; g.lineWidth = 3; g.strokeRect(14, 14, a - 28, b - 28); });
    const R = group(E, 1.72, .12, 0); add(R, box(2.55, .1, 1.8, .02), M.black, 0, 0, 0); add(R, box(1.75, .28, 1.6, .05), alu, -.3, .18, 0); add(R, new T.PlaneGeometry(1.62, 1.5), std({ map: can, metalness: .75, roughness: .4 }), -.3, .325, 0, -Math.PI / 2).castShadow = false; add(R, new T.PlaneGeometry(1.66, .6), std({ map: ant, roughness: .5 }), .94, .056, 0, -Math.PI / 2, 0, -Math.PI / 2).castShadow = false; many(R, plain(.1, .06, .09), brass, Array.from({ length: 14 }, (_, i) => [-1.05 + i * .127, 0, .9]).concat(Array.from({ length: 14 }, (_, i) => [-1.05 + i * .127, 0, -.9])));
    add(E, box(.62, .28, .78, .05), M.steel, -2.85, .2, 0); add(E, box(.1, .16, .56, .03), M.black, -3.13, .2, 0); for (const z of [-.72, .72]) { add(E, box(.36, .16, .3, .03), M.steel, -2.5, .16, z); add(E, cyl(.08, .1, 16), M.black, -2.5, .27, z); } add(E, box(.5, .1, .5, .02), M.chip, -1.2, .13, .1, 0, .0); add(E, box(.64, .18, .36, .03), M.chip, -1.9, .16, -.55); const pwr = basic('#ff4a35'); add(E, box(.16, .07, .1, .02), pwr, -1.9, .12, .6);

    /* ---------- screw terminals ---------- */
    const block = (x, z, n, p, flip, h = 1.15) => { const g = group(D, x, Y, z), L = n * p; g.rotation.y = flip ? Math.PI : 0; const c = phys({ color: '#2a9d6c', roughness: .42, clearcoat: .3 }), at = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * p); add(g, box(1, h, L, .05), c, 0, h / 2, 0); add(g, box(.5, .16, L, .04), c, -.12, h + .04, 0); many(g, cyl(p * .3, .06, 24), M.steel, at.map(v => [-.12, h + .125, v])); many(g, plain(p * .46, .02, .05), M.black, at.map(v => [-.12, h + .16, v, 0, .5, 0])); many(g, box(.04, h * .5, p * .62, .015), M.black, at.map(v => [.49, h * .38, v])); many(g, plain(.03, h * .3, p * .4), M.steel, at.map(v => [.505, h * .34, v])); };
    block(5.95, .22, 3, .76); block(5.95, 3.4, 4, .52, 0, .9); block(-6, 3.65, 2, .8, 1);
    return { g: D, Y };
  }

  X.stage({ id: 'vfd', screens: 1.7, dark: true, live: true, build(scene, S) {
    const G = group(scene), alu = phys({ color: '#d5d8dd', metalness: .6, roughness: .36 }), Mo = group(G, 10.6, 4.5, -.6); Mo.scale.setScalar(1.25);
    add(Mo, cyl(2.75, 7, 72), alu, 0, 0, 0, 0, 0, Math.PI / 2); many(Mo, box(6.6, .62, .16, .05), alu, Array.from({ length: 36 }, (_, i) => { const a = i / 36 * TAU; return [0, Math.cos(a) * 2.95, Math.sin(a) * 2.95, a, 0, 0]; }));
    for (const e of [-1, 1]) { add(Mo, cyl(3.1, .7, 72), alu, e * 3.75, 0, 0, 0, 0, Math.PI / 2); add(Mo, cyl(1.4, .5, 48), alu, e * 4.25, 0, 0, 0, 0, Math.PI / 2); add(Mo, box(1.3, .5, 6.2, .12), alu, e * 2.5, -3.3, 0); add(Mo, box(1, 1.4, 4, .12), alu, e * 2.5, -2.7, 0); many(Mo, cyl(.22, .16, 6), M.steel, [.5, 2.07, 3.64, 5.21].map(a => [e * 4.14, Math.cos(a) * 2.6, Math.sin(a) * 2.6, 0, 0, Math.PI / 2])); many(Mo, cyl(.26, .2, 6), M.steel, [[e * 2.5, -2.98, 2.7], [e * 2.5, -2.98, -2.7]]); }
    add(Mo, box(2.6, 1.5, 2.6, .2), phys({ color: '#2a2c31' }), 0, 3.5, 0); add(Mo, box(2.7, .22, 2.7, .1), phys({ color: '#33363c' }), 0, 4.32, 0); many(Mo, cyl(.13, .08, 16), M.steel, [[-1.1, 4.45, -1.1], [1.1, 4.45, -1.1], [-1.1, 4.45, 1.1], [1.1, 4.45, 1.1]]); many(Mo, cyl(.3, .4, 24), M.black, [-.75, 0, .75].map(x => [x, 3.45, 1.45, Math.PI / 2]));
    const rotor = group(Mo); add(rotor, cyl(.42, 3.4, 32), M.steel, -5.3, 0, 0, 0, 0, Math.PI / 2); add(rotor, cyl(1.9, .5, 72), phys({ color: '#26282d' }), -6.1, 0, 0, 0, 0, Math.PI / 2); add(rotor, new T.TorusGeometry(1.9, .12, 12, 72), M.steel, -6.1, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; add(rotor, cyl(.36, .06, 32), i ? M.steel : M.red, -6.38, Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0, 0, Math.PI / 2); }
    const Dv = drive(G); Dv.g.position.set(-7.6, 0, 2.2);
    const PH = ['#f4f5f7', '#8f959f', '#ff3b1f']; PH.forEach((c, i) => { const z = 2.2 + .98 - i * .76; X.wire(G, [[-1.2, Dv.Y + .4, z], [-.4, Dv.Y + .42, z], [1.6, .3, z + 1.6], [6.6 + i * .3, .24, 5.4 - i * .4], [9.6 + i * .94, 2.6, 5.2 - i * .1], [9.66 + i * .94, 7.6, 3.9], [9.66 + i * .94, 8.82, 1.4]], c, .16); });
    // bench power supply behind the board: red is plus, white is minus
    const PS = group(G, -8.2, 0, -12.4), PW = 12, PT = 8.4, PF = 4.5, shell = phys({ color: '#e4e6ea', roughness: .42 }), panel = phys({ color: '#1d1f24', roughness: .45 });
    add(PS, box(PW, PT, 9, .35), shell, 0, PT / 2 + .5, 0); add(PS, box(PW - .5, PT - .5, .3, .2), panel, 0, PT / 2 + .5, PF); many(PS, cyl(.55, .5, 24), M.black, [[-4.9, .25, 3.4], [4.9, .25, 3.4], [-4.9, .25, -3.4], [4.9, .25, -3.4]]); many(PS, plain(6.4, .02, .22), M.black, Array.from({ length: 9 }, (_, i) => [0, PT + .51, -3 + i * .7]));
    const read = tex(640, 256, (g, a, b) => { g.fillStyle = '#04100b'; g.fillRect(0, 0, a, b); g.textAlign = 'center'; g.fillStyle = '#57f0a2'; g.font = '600 116px Geist,Arial'; g.fillText('DC ON', a / 2, 140); g.fillStyle = '#3aa873'; g.font = '500 44px Geist,Arial'; g.fillText('POWER SUPPLY', a / 2, 212); });
    add(PS, box(6, 2.6, .14, .08), M.black, -2.2, 6.9, PF + .15); add(PS, new T.PlaneGeometry(5.6, 2.24), basic('#ffffff', { map: read }), -2.2, 6.9, PF + .23).castShadow = false;
    for (const y of [7.6, 5.9]) { add(PS, cyl(.62, .6, 40), alu, 3.6, y, PF + .4, Math.PI / 2); add(PS, plain(.08, .42, .02), M.black, 3.6, y + .28, PF + .71); } add(PS, box(1.1, .7, .2, .06), M.red, 3.6, 3.4, PF + .22);
    const JY = 3.7, FEED = ['#f4f5f7', '#ff3b1f']; [-3.6, -.9].forEach((x, i) => { add(PS, cyl(.5, .36, 32), std({ color: i ? '#c22d1c' : '#cfd2d8', roughness: .4 }), x, JY, PF + .3, Math.PI / 2); add(PS, cyl(.27, 1.1, 24), std({ color: FEED[i], roughness: .4 }), x, JY, PF + .95, Math.PI / 2); });
    X.wire(G, [[-14, 1.2, 5.45], [-14.8, 1.15, 5.4], [-15.7, .4, 4], [-15.6, .22, 0], [-14.6, .6, -3.6], [-11.4, 2.9, -5], [-9.4, 3.68, -5.6], [-9.1, 3.7, -7]], FEED[1], .17); X.wire(G, [[-14, 1.2, 6.25], [-15, 1.15, 6.2], [-16.5, .4, 4.4], [-16.5, .22, -.2], [-15.8, .5, -4], [-13.2, 2.8, -5.2], [-12, 3.68, -5.8], [-11.8, 3.7, -7]], FEED[0], .17);

    const LO = 20, HI = 60, wv = screenPlane(scene, 62, 13, 1240, 278, 14, -13), hz = $('#hz'); let ph = 0, spin = 0, was = -1;
    const wide = [[0, -14, 32, 51, 2.4, 51, .16, .055, -3.4, 0], [.25, -14, 32, 51, 2.4, 51, .16, .055, -3.4, 0], [1.25, 8, 20, 74, 6.4, 56, .13, .05, 0, 0], [1.7, 14, 20, 74, 6.4, 56, .13, .05, 0, 0]], tall = [[0, -12, 34, 84, 3, 27, 0, .2, -7.2, 0], [.25, -12, 34, 84, 3, 27, 0, .2, -7.2, 0], [1.25, -8, 26, 100, 6, 36, 0, .17, -.4, 0], [1.7, -2, 26, 100, 6, 36, 0, .17, -.4, 0]];
    return (s, time, dt) => {
      const f = lerp(LO, HI, smooth(seg(s, .1, 1.4))), v = Math.round(f); if (v !== was) hz.textContent = was = v; ph += dt * f * .055 * TAU; spin += dt * f * .16; rotor.rotation.x = spin;
      const { g, w, h } = wv; g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; PH.forEach((c, k) => { g.strokeStyle = c; [[8, .08], [2.8, .95]].forEach(([lw, a]) => { g.lineWidth = lw; g.globalAlpha = a; g.beginPath(); for (let x = 0; x <= w; x += 6) { const y = h / 2 - Math.sin(x / w * TAU * f * .11 - ph - k * TAU / 3) * h * .38; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }); });
      g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; const e = g.createLinearGradient(0, 0, w, 0); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(.36, 'rgba(0,0,0,0)'); e.addColorStop(.56, '#000'); e.addColorStop(.8, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; wv.done(); wv.m.material.opacity = .75 * smooth(seg(s, .75, 1.15));
      X.light(S, 0, 0, 24); return { view: pick(X.phone ? tall : wide, s) };
    };
  } });

  X.start();
})();
