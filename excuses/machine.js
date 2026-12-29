// The 3D machine and cactus. Same toy look as the videos: materials, light and cactus come from brand/kit.js and brand/characters.html.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
import { RoomEnvironment } from './lib/RoomEnvironment.js';

const INK = '#1E2430', BLUE = '#2456E6', BLUE_D = '#143A9E', YELLOW = '#FFC531', RED = '#E8433A', CREAM = '#FBF4E4', TAU = Math.PI * 2;
const clamp = x => Math.min(1, Math.max(0, x)), prog = (t, a, d) => clamp((t - a) / d), io = k => k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2;
const V = p => new THREE.Vector3(...p);
const mat = (color, o) => new THREE.MeshPhysicalMaterial({ color, roughness: .48, clearcoat: .35, clearcoatRoughness: .4, ...o });
const soft = (c, o) => mat(c, { roughness: .65, clearcoat: .1, ...o });
const sh = m => { m.castShadow = m.receiveShadow = true; return m; };
const add = (p, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); p.add(m); return m; };
const box = (w, h, d, r, c) => sh(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), mat(c)));
const ell = (x, y, z, m) => { const b = sh(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), m)); b.scale.set(x, y, z); return b; };
const tube = (pts, r, m) => {
  const g = new THREE.Group(); g.add(sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), 48, r, 20), m)));
  [pts[0], pts.at(-1)].forEach(p => add(g, ell(r, r, r, m), ...p)); return g;
};

function makeCactus() {
  const g = new THREE.Group(), m = soft('#3DA35D'), lid = soft('#2F8A4C'), ink = mat(INK);
  const geo = new THREE.CapsuleGeometry(1.08, 2, 20, 96), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const f = 1 + .028 * Math.cos(Math.atan2(p.getX(i), p.getZ(i)) * 12); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); }
  geo.computeVertexNormals(); add(g, sh(new THREE.Mesh(geo, m)), 0, -.75, 0);
  const flower = () => { const f = new THREE.Group(); for (let i = 0; i < 6; i++) add(f, ell(.15, .15, .09, mat('#FF4F8B')), Math.cos(i * TAU / 6) * .17, Math.sin(i * TAU / 6) * .17, 0); add(f, ell(.11, .11, .1, mat(YELLOW)), 0, 0, .08); return f; };
  const rest = new THREE.Group(), hang = new THREE.Group(); g.add(rest, hang);
  rest.add(tube([[-.8, -1.15, 0], [-1.4, -1.12, .1], [-1.62, -.75, .15], [-1.62, -.1, .15]], .32, m), tube([[.8, -1.35, 0], [1.4, -1.32, .1], [1.62, -.95, .15], [1.62, .15, .15]], .32, m));
  add(rest, flower(), 1.62, .5, .2);
  [-1, 1].forEach(s => hang.add(tube([[s * .8, -1.2, 0], [s * 1.45, -.9, .2], [s * 1.72, .3, .3], [s * 1.2, 1.6, .45], [s * .3, 2.3, .5]], .3, m)));
  add(hang, flower(), .75, 2.35, .65);
  [[-.75, -1], [.72, -1.25], [-.35, -1.6], [.3, -1.75]].forEach(([x, y]) => [-.35, .35].forEach(a => { const c = add(g, sh(new THREE.Mesh(new THREE.ConeGeometry(.025, .2, 8), mat('#F6F1D8'))), x, y, Math.sqrt(1.08 ** 2 - x * x) + .03); c.rotation.set(.9, 0, a); }));
  const r = .36, lids = [-1, 1].map(s => {
    const e = add(g, new THREE.Group(), s * .42, -.12, .95); e.add(ell(r, r * 1.08, r * .45, mat('#fff', { roughness: .2 })));
    add(e, ell(r * .5, r * .55, r * .2, mat(INK, { roughness: .1 })), .05, -.02, r * .36); add(e, ell(r * .16, r * .16, r * .1, mat('#fff')), .13, .1, r * .54);
    const l = sh(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, TAU, 0, Math.PI * .5), lid)); l.scale.set(r * 1.08, r * 1.14, r * .68); l.rotation.x = .12; return add(e, l, 0, .05, 0);
  });
  const brow = tube([[.12, .36, 1.07], [.42, .54, 1.09], [.74, .44, 1]], .065, ink); g.add(brow);
  const smile = tube([[-.3, -.6, 1.07], [-.05, -.7, 1.11], [.2, -.64, 1.09], [.38, -.49, 1.01]], .055, ink), flat = tube([[-.28, -.66, 1.07], [0, -.66, 1.11], [.28, -.66, 1.07]], .055, ink);
  const yell = add(g, ell(.24, .27, .08, ink), 0, -.72, 1.06); g.add(smile, flat);
  const hat = add(g, sh(new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve([[0, .95], [.45, .92], [.8, .72], [.98, .35], [1.06, 0], [1.3, -.2], [1.42, -.36], [1.37, -.4], [1.2, -.27], [1, -.06]].map(q => new THREE.Vector2(...q))).getPoints(60), 72), soft('#2B5FD9', { side: THREE.DoubleSide }))), .02, .78, .02);
  hat.rotation.set(-.12, 0, -.1); add(hat, ell(.1, .06, .1, soft('#1E46A8')), 0, .96, 0);
  g.userData = { hat, pose: up => { hang.visible = up; rest.visible = !up; }, mood: n => { lids[0].visible = n !== 'scared'; lids[1].visible = n === 'bored'; brow.visible = smile.visible = n === 'smug'; flat.visible = n === 'bored'; yell.visible = n === 'scared'; } };
  return g;
}

// Seconds from the pull. index.html uses the same numbers for its text and sounds.
export const T = { jump: .06, grab: .44, pull: .5, stops: [1.25, 1.75, 2.3], land: 2.9 };

export function createMachine(canvas, all = []) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping;
  const S = new THREE.Scene(); S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .42;
  S.add(new THREE.HemisphereLight('#f3fdff', '#7FD6DC', .65));
  const sun = new THREE.DirectionalLight('#fff3df', 2.3); sun.position.set(-3, 10, 11); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 }); S.add(sun);
  const rim = new THREE.DirectionalLight('#fff', 2.2); rim.position.set(-6, 6, -6); S.add(rim);
  const cam = new THREE.PerspectiveCamera(24.6, 1, .1, 60); cam.position.set(1.6, 2.1, 17.6); cam.lookAt(-.1, -.05, 0);

  // body, bezel, bulbs
  const MX = .8, MY = -1.65, FY = -1.6;
  add(S, box(5.2, 3.3, 1.8, .5, BLUE), MX, MY, 0); add(S, box(5.4, .5, 2, .22, BLUE_D), MX, -3.2, 0); add(S, box(4.75, 2.5, .3, .15, YELLOW), MX, FY, .92);
  const floor = add(S, new THREE.Mesh(new THREE.PlaneGeometry(30, 3.4), new THREE.ShadowMaterial({ color: '#0b4a52', opacity: .28 })), 0, -3.45, 0); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  const bulbs = [0, 1].map(() => mat('#FFF6D0', { emissive: '#FFE27A', emissiveIntensity: .25 }));
  for (let i = 0; i < 10; i++) [-1.08, 1.08].forEach(y => add(S, ell(.075, .075, .06, bulbs[i % 2]), MX - 2.12 + i * .471, FY + y, 1.09));
  // the circle the cactus lives in
  const ring = add(S, sh(new THREE.Mesh(new THREE.TorusGeometry(1.24, .12, 20, 72), mat('#fff'))), MX, .86, -.62);
  add(S, new THREE.Mesh(new THREE.CircleGeometry(1.24, 64), soft('#FF8FB1')), MX, .86, -.66).receiveShadow = true;
  add(S, sh(new THREE.Mesh(new THREE.TorusGeometry(.68, .1, 16, 48), mat(BLUE_D))), MX, 0, 0).rotation.x = Math.PI / 2;

  // drums: six faces each. Only the hidden faces are redrawn, so a new result rolls in from behind.
  const CELL = 256;
  // Phones misplace some emojis (iPhone pushes the scales sideways), so each one is drawn aside once and centred by its real pixels.
  const FONT = '165px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif', shifts = new Map();
  const pad = document.createElement('canvas'); pad.width = CELL * 2; pad.height = CELL; const px = pad.getContext('2d', { willReadFrequently: true });
  px.textAlign = 'center'; px.textBaseline = 'middle'; px.font = FONT;
  function shift(emoji) {
    if (shifts.has(emoji)) return shifts.get(emoji);
    const N = pad.width; px.clearRect(0, 0, N, CELL); px.fillText(emoji, CELL, CELL / 2);
    const a = new Uint32Array(px.getImageData(0, 0, N, CELL).data.buffer); let l = N, r = -1, t = CELL, b = -1;
    for (let k = 0; k < a.length; k++) if (a[k] >>> 24 > 40) { const c = k % N, w = k / N | 0; if (c < l) l = c; if (c > r) r = c; if (w < t) t = w; if (w > b) b = w; }
    const s = r < 0 ? [0, 10] : [CELL - (l + r + 1) / 2, CELL / 2 - (t + b + 1) / 2]; shifts.set(emoji, s); return s;
  }
  // Measures a few at a time while nobody is spinning, so a pull never waits for it.
  (function warm(i) { if (i < all.length) setTimeout(() => { if (!running) shift(all[i]); warm(running ? i : i + 1); }, 20); })(0);
  const drums = [0, 1, 2].map(i => {
    const c = document.createElement('canvas'); c.width = CELL * 6; c.height = CELL; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const geo = new THREE.CylinderGeometry(1.5, 1.5, 1.38, 72, 1), side = mat('#fff', { map: tex, roughness: .9, clearcoat: 0, envMapIntensity: .5 }), cap = mat('#E9DDBF');
    const d = new THREE.Group(), m = sh(new THREE.Mesh(geo, [side, cap, cap])); m.rotation.z = Math.PI / 2; d.add(m);
    add(S, d, MX + (1 - i) * 1.48, FY, -.15); // right to left, like the sentence
    const draw = (cell, emoji) => {
      cell = (cell % 6 + 6) % 6; x.fillStyle = CREAM; x.fillRect(cell * CELL, 0, CELL, CELL); x.fillStyle = '#E3D5B0'; x.fillRect(cell * CELL, 0, 5, CELL);
      x.save(); x.translate((cell + .5) * CELL, CELL / 2); x.rotate(Math.PI / 2); x.font = FONT; x.fillStyle = INK; x.fillText(emoji, ...shift(emoji)); x.restore(); tex.needsUpdate = true;
    };
    return { d, draw, at: 0, from: 0, to: 0 };
  });
  const face = n => (n + .5) * TAU / 6; // rotation that brings face n to the front

  // lever
  const lever = add(S, new THREE.Group(), -2.62, -1.5, .1), LEN = 1.9;
  const axle = add(S, sh(new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .95, 32), mat('#9AA6B5', { metalness: .5, roughness: .3 }))), -2.2, -1.5, .1); axle.rotation.z = Math.PI / 2;
  add(lever, sh(new THREE.Mesh(new THREE.CylinderGeometry(.1, .13, LEN, 24), mat('#C3CCD8', { metalness: .6, roughness: .25 }))), 0, LEN / 2, 0); add(lever, ell(.27, .27, .27, mat('#9AA6B5', { metalness: .5 }))); 
  // red knob with the pull number painted on it. It is not inside the lever, so the number always faces the viewer.
  const BALL = .52, knob = add(S, new THREE.Group()), nc = document.createElement('canvas'); nc.width = nc.height = 256;
  const nx = nc.getContext('2d'), ntex = new THREE.CanvasTexture(nc); nx.textAlign = 'center'; nx.textBaseline = 'middle'; ntex.colorSpace = THREE.SRGBColorSpace; ntex.anisotropy = 8;
  knob.add(ell(BALL, BALL, BALL, mat(RED)), new THREE.Mesh(new THREE.SphereGeometry(BALL * 1.01, 32, 32, Math.PI * .15, Math.PI * .7, Math.PI * .15, Math.PI * .7), mat('#fff', { map: ntex, transparent: true })));
  let shown, was = 0, now = 0;
  const paint = n => { if (n === shown) return; shown = n; const s = String(n); nx.clearRect(0, 0, 256, 256); nx.font = `900 ${[190, 165, 120, 92][Math.min(s.length, 4) - 1]}px system-ui,Arial,sans-serif`; nx.fillStyle = '#fff'; nx.fillText(s, 128, 138); ntex.needsUpdate = true; };
  const UP = -.12, DOWN = 1.28;

  const cactus = makeCactus(), u = cactus.userData, HANG = .42, SIT = .56, perch = V([MX, .92, 0]), grip = V([0, 2.35, .5]).multiplyScalar(HANG), Z = V([0, 0, 1]); S.add(cactus);
  const confetti = Array.from({ length: 70 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.13, .2, .02), mat([RED, YELLOW, '#25B86B', BLUE, '#fff'][i % 5])); m.visible = false; m.userData = { x: Math.random() * 7 - 3.5, z: 1.5 + Math.random() * 1.5, d: Math.random() * .9, v: 2.6 + Math.random() * 1.6, s: Math.random() * 6 }; S.add(m); return m; });

  let start = 0, win = false, running = false;
  function pose(t) { // everything on screen is a function of t, so the video can film it frame by frame
    const back = T.stops[2], swing = t > T.grab ? .22 * Math.sin((t - T.grab) * 7) * Math.exp(-(t - T.grab) * .5) : 0;
    const pull = prog(t, T.grab, .2), weight = t > T.grab + .2 ? .1 * Math.sin((t - T.grab - .2) * 16) * Math.exp(-(t - T.grab - .2) * 5) : 0;
    const up = prog(t, back, .16), spring = t > back + .16 ? .3 * Math.sin((t - back - .16) * 24) * Math.exp(-(t - back - .16) * 7) : 0;
    const a = t < back ? UP + (DOWN - UP) * pull * pull + weight : DOWN + (UP - DOWN) * up + spring; lever.rotation.x = a;
    const ball = V([-2.62, -1.5 + LEN * Math.cos(a), .1 + LEN * Math.sin(a)]);
    const pop = t > back + .16 ? .4 * Math.exp(-(t - back - .16) * 5) * Math.abs(Math.cos((t - back - .16) * 11)) : 0; paint(t < back ? was : now); knob.position.copy(ball); knob.lookAt(cam.position); knob.scale.setScalar(1 + pop);
    const hung = ball.clone().sub(grip.clone().applyAxisAngle(Z, swing));
    const go = prog(t, T.jump, T.grab - T.jump), ret = prog(t, back + .1, T.land - back - .1);
    const k = t < back + .1 ? go : 1 - ret, air = 4 * k * (1 - k);
    cactus.position.lerpVectors(perch, hung, k); cactus.position.y += air * (t < back ? 1.35 : 1.75); cactus.position.z += air * 1.3;
    cactus.rotation.set(0, -.05, .05 * (1 - k) + (t < back ? io(go) * TAU : io(ret) * TAU) + (k === 1 ? swing : 0));
    const crouch = Math.sin(prog(t, 0, T.jump) * Math.PI) * .22, thud = t > T.land ? .25 * Math.exp(-(t - T.land) * 8) * Math.cos((t - T.land) * 24) : 0, q = 1 - crouch - thud + (k === 1 ? .06 : 0);
    const SC = SIT + (HANG - SIT) * k; cactus.scale.set(SC / Math.sqrt(q), SC * q, SC / Math.sqrt(q)); u.hat.position.y = .78 + (t < back ? go < 1 ? air * .35 : 0 : air * .7);
    const flying = t > T.jump + .08 && t < T.land - .12; u.pose(flying); u.mood(flying ? 'scared' : win && t >= T.land - .12 ? 'bored' : 'smug');
    drums.forEach((d, i) => { const p = prog(t, T.pull, T.stops[i] - T.pull), e = 1 - (1 - p) ** 2.4, over = t > T.stops[i] ? .07 * Math.sin((t - T.stops[i]) * 22) * Math.exp(-(t - T.stops[i]) * 9) : 0; d.d.rotation.x = d.from + (d.to - d.from) * e + over; });
    const lit = win && t > back, spin = t > T.pull && t < back; bulbs.forEach((b, i) => { b.emissiveIntensity = lit || spin ? (Math.floor(t * 9) % 2 === i ? 1.6 : .1) : .25; });
    confetti.forEach(m => { const c = m.userData, q = t - back - c.d; m.visible = win && q > 0 && q * c.v < 8; m.position.set(c.x + Math.sin(q * 3 + c.s) * .3, 4 - q * c.v, c.z); m.rotation.set(q * 5 + c.s, q * 4, q * 3); });
  }
  const render = t => { pose(t); R.render(S, cam); };
  const END = () => win ? T.stops[2] + 4 : T.land + .8;
  let last = 0;
  function tick(now) { last = (now - start) / 1000; render(last); if (last < END()) requestAnimationFrame(tick); else running = false; }
  const size = () => { const w = canvas.clientWidth; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, w, false); if (!running) render(last); };
  // Lines up a result to spin to. The video calls this, then render(t).
  function load(emojis, pick, isWin, pulls) {
    win = isWin; was = now; now = pulls;
    drums.forEach((d, i) => { d.from = face(d.at); for (const n of [2, 4]) d.draw(d.at + n, pick(i)); d.draw(d.at + 3, emojis[i]); d.at = (d.at + 3) % 6; d.to = face(d.at) + TAU * (4 + i * 2); while (d.to < d.from) d.to += TAU; });
  }
  drums.forEach((d, i) => { [-1, 0, 1].forEach(n => d.draw(n, (n + i) % 2 ? '🎰' : '🌵')); d.from = d.to = face(0); });
  last = 99; new ResizeObserver(size).observe(canvas); size();
  return {
    load, render,
    play(emojis, pick, isWin, pulls, calm) { load(emojis, pick, isWin, pulls); if (calm) { render(last = 99); return; } start = performance.now(); if (!running) { running = true; requestAnimationFrame(tick); } },
  };
}
