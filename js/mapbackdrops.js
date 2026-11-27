import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Backdrops and set dressing for the rest of the maps (2026-11-27 map remake, part 2). Like mapdetail.js:
// nothing collides, everything is merged per material, nothing casts shadows (keeps frame time down), and it's
// only built when decorations are on. Most of it stands outside the play area so it can never get in the way.

const mats = {};
const std = (key, color, roughness = 0.9, extra = {}) => mats[key] || (mats[key] = Object.assign(new THREE.MeshStandardMaterial({ color, roughness, ...extra }), { userData: { shared: true } }));
const basic = (key, color, extra = {}) => mats[key] || (mats[key] = Object.assign(new THREE.MeshBasicMaterial({ color, ...extra }), { userData: { shared: true } }));

function add(g, geos, mat) {
  if (!geos.length) return;
  const idx = geos.filter((x) => x.index), raw = geos.filter((x) => !x.index);
  for (const list of [idx, raw]) if (list.length) { const m = new THREE.Mesh(mergeGeometries(list), mat); m.receiveShadow = true; g.add(m); }
}
const B = (sx, sy, sz, x, y, z) => new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z);
const C = (r0, r1, h, x, y, z, seg = 8) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);

// Same random numbers every time for a map, so everyone sees the same backdrop.
function rng(seed) {
  let a = 0;
  for (const ch of seed) a = (a * 31 + ch.charCodeAt(0)) | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// A spot outside the rectangle |x| < hx, |z| < hz: `margin` metres out, plus up to `spread` more.
function ringSpot(r, hx, hz, margin, spread) {
  const a = r() * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
  const t = Math.min(hx / Math.max(1e-3, Math.abs(c)), hz / Math.max(1e-3, Math.abs(s)));
  const d = t + margin + r() * spread;
  return [c * d, s * d];
}
const ground = (g, color, y = -0.45, size = 600) => add(g, [B(size, 0.4, size, 0, y, 0)], std('ground' + color, color, 1));

// ---------- Pieces ----------
function windowTex(night) {
  const key = night ? 'winN' : 'winD';
  if (mats[key + 'tex']) return mats[key + 'tex'];
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = night ? '#1a1d26' : '#8d96a3'; x.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const lit = night && Math.random() < 0.45;
    x.fillStyle = night ? (lit ? (Math.random() < 0.3 ? '#bfe6ff' : '#ffd890') : '#0b0d12') : '#3d5068';
    x.fillRect(i * 16 + 3, j * 16 + 3, 10, 10);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return (mats[key + 'tex'] = t);
}
// A building whose side faces repeat the window texture every 4 m.
function tower(w, h, d, x, z, y0 = 0) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    if (ay > 0.5) { uv.setXY(i, 0.05, 0.05); continue; }
    uv.setXY(i, uv.getX(i) * (ax > 0.5 ? d : w) / 4, uv.getY(i) * h / 4);
  }
  return g.translate(x, y0 + h / 2, z);
}
function city(g, id, hx, hz, { margin = 12, spread = 30, n = 60, hmin = 12, hmax = 45, night = false, neon = false, y0 = 0 } = {}) {
  const r = rng(id + 'city'), tones = [[], [], []], tops = [], signs = [[], []];
  for (let i = 0; i < n; i++) {
    const w = 6 + r() * 8, d = 6 + r() * 8, h = hmin + r() * (hmax - hmin), [x, z] = ringSpot(r, hx, hz, margin + Math.hypot(w, d) / 2, spread);
    tones[i % 3].push(tower(w, h, d, x, z, y0));
    if (r() < 0.4) tops.push(B(w * 0.4, 2, d * 0.4, x, y0 + h + 1, z));
    if (neon && r() < 0.35) signs[i % 2].push(B(w * 0.8, 1.2, d + 0.2, x, y0 + h * (0.4 + r() * 0.4), z));
  }
  const tex = windowTex(night), cols = night ? ['#6a7088', '#8a8096', '#70809a'] : ['#c9ced6', '#a9b4c2', '#d8cfc4'];
  tones.forEach((list, i) => add(g, list, std('city' + night + i, cols[i], 0.6, night ? { map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.9 } : { map: tex })));
  add(g, tops, std('cityTop', night ? '#2a2d36' : '#8a9099', 0.8));
  add(g, signs[0], basic('neonP', '#ff3ec8'));
  add(g, signs[1], basic('neonC', '#36e0ff'));
}
function pines(g, id, hx, hz, { margin = 6, spread = 25, n = 60, snow = false } = {}) {
  const r = rng(id + 'pine'), leaf = [], cap = [], trunk = [];
  for (let i = 0; i < n; i++) {
    const s = 0.8 + r() * 0.9, [x, z] = ringSpot(r, hx, hz, margin + 2.2 * s, spread);
    trunk.push(C(0.18 * s, 0.25 * s, 2 * s, x, s, z, 6));
    for (let k = 0; k < 3; k++) {
      leaf.push(new THREE.ConeGeometry((2.2 - k * 0.55) * s, 2.6 * s, 7).translate(x, (2.4 + k * 1.5) * s, z));
      if (snow) cap.push(new THREE.ConeGeometry((1.3 - k * 0.32) * s, 1.1 * s, 7).translate(x, (3.25 + k * 1.5) * s, z));
    }
  }
  add(g, trunk, std('bark', '#5a4030', 1));
  add(g, leaf, std('pine', '#2f5a3a'));
  add(g, cap, std('pineSnow', '#eef3f8'));
}
function roundTrees(g, id, hx, hz, { margin = 6, spread = 25, n = 60, jungle = false, color = '#4f7a2a' } = {}) {
  const r = rng(id + 'tree'), crown = [], trunk = [];
  for (let i = 0; i < n; i++) {
    const s = 0.8 + r() * 0.8, h = (jungle ? 7 : 3) * s, [x, z] = ringSpot(r, hx, hz, margin + (jungle ? 3.5 : 2.5) * s, spread);
    trunk.push(C(0.2 * s, 0.32 * s, h, x, h / 2, z, 6));
    const k = jungle ? 2 : 1 + (r() < 0.5 ? 1 : 0);
    for (let j = 0; j < k + 1; j++) crown.push(new THREE.IcosahedronGeometry((jungle ? 2.6 : 1.8) * s * (1 - j * 0.2), 0).scale(1, jungle ? 0.55 : 0.9, 1).translate(x + (r() - 0.5) * s, h + j * 1.1 * s, z + (r() - 0.5) * s));
  }
  add(g, trunk, std('bark', '#5a4030', 1));
  add(g, crown, std('crown' + color, color, 0.9, { flatShading: true }));
}
function deadTrees(g, id, hx, hz, { margin = 4, spread = 20, n = 40 } = {}) {
  const r = rng(id + 'dead'), wood = [];
  for (let i = 0; i < n; i++) {
    const s = 0.8 + r() * 0.8, h = 5 * s, [x, z] = ringSpot(r, hx, hz, margin + 3 * s, spread);
    wood.push(C(0.12 * s, 0.3 * s, h, x, h / 2, z, 5));
    for (let k = 0; k < 4; k++) {
      const a = r() * 6.3, l = 1.5 + r() * 1.8, y = h * (0.45 + k * 0.13);
      wood.push(C(0.03, 0.09, l, 0, l / 2, 0, 4).rotateZ(0.7 + r() * 0.5).rotateY(a).translate(x, y, z));
    }
  }
  add(g, wood, std('deadwood', '#3a3230', 1));
}
function mountains(g, id, hx, hz, { margin = 60, spread = 30, n = 14, color = '#7d8590', snow = '#f2f6fa', hmin = 25, hmax = 50 } = {}) {
  const r = rng(id + 'mtn'), rock = [], caps = [];
  for (let i = 0; i < n; i++) {
    const h = hmin + r() * (hmax - hmin), rad = h * (0.9 + r() * 0.5), [x, z] = ringSpot(r, hx, hz, margin + rad, spread);
    rock.push(new THREE.ConeGeometry(rad, h, 6 + (i % 3)).rotateY(r() * 3).translate(x, h / 2 - 2, z));
    if (snow) caps.push(new THREE.ConeGeometry(rad * 0.34, h * 0.34, 6 + (i % 3)).rotateY(r() * 3).translate(x, h * 0.83 - 2 + 0.1, z));
  }
  add(g, rock, std('mtn' + color, color, 1, { flatShading: true }));
  if (snow) add(g, caps, std('mtnSnow', snow, 1, { flatShading: true }));
}
function hills(g, id, hx, hz, { margin = 30, spread = 40, n = 16, color = '#5d7a3e' } = {}) {
  const r = rng(id + 'hill'), list = [];
  for (let i = 0; i < n; i++) {
    const rad = 14 + r() * 16, [x, z] = ringSpot(r, hx, hz, margin + rad * 1.4, spread);
    list.push(new THREE.SphereGeometry(rad, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.4, 0.35 + r() * 0.2, 1).translate(x, -0.6, z));
  }
  add(g, list, std('hill' + color, color, 1));
}
function skyBody(g, color, r, x, y, z, glow = 0.6) {
  const m = std('body' + color, color, 1, { emissive: color, emissiveIntensity: glow, fog: false });
  add(g, [new THREE.SphereGeometry(r, 24, 16).translate(x, y, z)], m);
}

// ---------- The maps ----------
export const BACKDROPS = {
  range(g) {
    ground(g, '#6f7a4a');
    roundTrees(g, 'range', 26, 46, { margin: 6, spread: 20, n: 50 });
    hills(g, 'range', 26, 46, { margin: 30, spread: 30 });
    add(g, [B(60, 6, 8, 0, 3, -68)], std('berm', '#7a6a4a', 1)); // the backstop berm behind the targets
  },
  pit(g) {
    ground(g, '#16181f');
    city(g, 'pit', 21, 21, { margin: 10, spread: 18, n: 40, hmin: 14, hmax: 40, night: true, neon: true });
  },
  outpost(g) {
    ground(g, '#e9eef4');
    pines(g, 'outpost', 33, 25, { margin: 5, spread: 22, n: 70, snow: true });
    mountains(g, 'outpost', 33, 25, { margin: 45, spread: 15, color: '#8a94a0', hmin: 22, hmax: 40 });
  },
  arena(g) {
    // The colosseum's stands: stepped tiers all the way round, and banner poles on top.
    const walls = [], tops = [], poles = [], flags = [];
    for (let k = 0; k < 5; k++) {
      const R = 38 + k * 3.2, h = 7 + k * 2.4;
      walls.push(new THREE.CylinderGeometry(R, R, h, 48, 1, true).translate(0, h / 2, 0));
      tops.push(new THREE.RingGeometry(R, R + 3.2, 48, 1).rotateX(-Math.PI / 2).translate(0, h, 0));
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, x = Math.cos(a) * 54, z = Math.sin(a) * 54;
      poles.push(C(0.12, 0.12, 8, x, 21, z, 5));
      flags.push(B(0.05, 2.2, 1.6, x, 23.6, z + 0.8).rotateY(0).translate(0, 0, 0));
    }
    add(g, walls, std('tier', '#d9bd8c', 0.95, { side: THREE.DoubleSide }));
    add(g, tops, std('tierTop', '#c9a774', 0.95, { side: THREE.DoubleSide }));
    add(g, poles, std('pole', '#5a4a3a', 0.8));
    add(g, flags, std('flag', '#a8261e', 1, { side: THREE.DoubleSide }));
  },
  compound(g) {
    ground(g, '#6d7356');
    const legs = [], cab = [], roof = [];
    for (const [x, z] of [[-33, -25], [33, -25], [-33, 25], [33, 25]]) {
      for (const [dx, dz] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) legs.push(B(0.25, 7, 0.25, x + dx, 3.5, z + dz));
      cab.push(B(3.2, 2.2, 3.2, x, 8.1, z));
      roof.push(new THREE.ConeGeometry(2.7, 1.2, 4).rotateY(Math.PI / 4).translate(x, 9.8, z));
    }
    legs.push(C(0.15, 0.35, 30, 45, 15, -10, 6)); // radio mast
    add(g, legs, std('wood2', '#6a5236', 0.95));
    add(g, cab, std('cab', '#7f8c5a', 0.8));
    add(g, roof, std('cabRoof', '#3a3f35', 0.8));
    hills(g, 'compound', 26, 18, { margin: 30, spread: 35, color: '#69704f' });
    roundTrees(g, 'compound', 26, 18, { margin: 10, spread: 20, n: 30, color: '#4a5e32' });
  },
  station(g) {
    skyBody(g, '#4f8fd8', 55, 160, 70, -190, 0.35);
    add(g, [new THREE.TorusGeometry(85, 5, 2, 60).rotateX(1.25).rotateY(0.3).translate(160, 70, -190)], std('pring', '#c9b48a', 1, { emissive: '#c9b48a', emissiveIntensity: 0.3, fog: false, side: THREE.DoubleSide }));
    skyBody(g, '#d8d4cc', 10, -120, 90, 140, 0.5);
    const panels = [], arms = [];
    for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) {
      panels.push(B(8, 0.15, 5, s * 40, 4, i * 9));
      arms.push(B(14, 0.3, 0.3, s * 33, 4, i * 9));
    }
    add(g, panels, std('solar', '#1d3a7a', 0.3, { metalness: 0.5, emissive: '#0a1a44', emissiveIntensity: 0.5 }));
    add(g, arms, std('truss', '#8d939a', 0.5, { metalness: 0.5 }));
  },
  canyon(g) {
    ground(g, '#c79a66');
    const r = rng('canyon'), rock = [], dark = [];
    for (let i = 0; i < 46; i++) {
      const h = 16 + r() * 22, s = 6 + r() * 7, [x, z] = ringSpot(r, 34, 24, 2 + s, 14);
      (i % 3 ? rock : dark).push(new THREE.DodecahedronGeometry(s, 0).scale(1, h / s / 2, 1).rotateY(r() * 3).translate(x, h / 2 - 3, z));
    }
    add(g, rock, std('cliff', '#c07a4a', 1, { flatShading: true }));
    add(g, dark, std('cliffD', '#a8653c', 1, { flatShading: true }));
  },
  construction(g) {
    ground(g, '#8a7a62');
    city(g, 'construction', 30, 22, { margin: 40, spread: 30, n: 30, hmin: 20, hmax: 55 });
    // A tower crane and the steel frame of the next building.
    const steel = [], yellow = [];
    const mx = -12, mz = -42;
    for (const [dx, dz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) yellow.push(B(0.18, 36, 0.18, mx + dx, 18, mz + dz));
    for (let y = 2; y < 36; y += 2.4) yellow.push(B(1.8, 0.1, 0.1, mx, y, mz - 0.8), B(1.8, 0.1, 0.1, mx, y, mz + 0.8), B(0.1, 0.1, 1.8, mx - 0.8, y + 1.2, mz), B(0.1, 0.1, 1.8, mx + 0.8, y + 1.2, mz));
    yellow.push(B(44, 1, 1.2, mx + 12, 36.5, mz), B(2.5, 2.2, 2.2, mx, 35, mz + 1.6), B(4, 3, 2.4, mx - 9, 35.5, mz));
    steel.push(C(0.03, 0.03, 14, mx + 20, 29, mz, 4));
    for (let fx = 0; fx < 3; fx++) for (let fz = 0; fz < 3; fz++) steel.push(B(0.4, 18, 0.4, 44 + fx * 6, 9, -6 + fz * 6));
    for (let y = 4.5; y <= 18; y += 4.5) steel.push(B(13, 0.4, 0.4, 50, y, -6), B(13, 0.4, 0.4, 50, y, 0), B(13, 0.4, 0.4, 50, y, 6), B(0.4, 0.4, 12.4, 44, y, 0), B(0.4, 0.4, 12.4, 50, y, 0), B(0.4, 0.4, 12.4, 56, y, 0));
    add(g, yellow, std('craneY', '#e0a21b', 0.6));
    add(g, steel, std('steelR', '#8a4a32', 0.7));
  },
  castle(g) {
    ground(g, '#5d7a3e');
    roundTrees(g, 'castle', 30, 30, { margin: 8, spread: 28, n: 80 });
    hills(g, 'castle', 30, 30, { margin: 40, spread: 40 });
    const r = rng('village'), walls = [], roofs = [];
    for (let i = 0; i < 18; i++) {
      const w = 4 + r() * 3, d = 4 + r() * 3, a = r() * 3, [x, z] = ringSpot(r, 30, 30, 45, 20);
      walls.push(B(w, 3, d, 0, 1.5, 0).rotateY(a).translate(x, 0, z));
      roofs.push(new THREE.ConeGeometry(Math.max(w, d) * 0.75, 2.6, 4).rotateY(Math.PI / 4 + a).translate(x, 4.3, z));
    }
    add(g, walls, std('cottage', '#e6dcc8', 0.95));
    add(g, roofs, std('cottageRoof', '#8a3a2a', 0.9));
  },
  manor(g) {
    ground(g, '#232b22');
    deadTrees(g, 'manor', 30, 22, { margin: 4, spread: 18, n: 40 });
    const r = rng('graves'), stones = [];
    for (let i = 0; i < 50; i++) {
      const [x, z] = ringSpot(r, 30, 22, 2.5, 8);
      stones.push(B(0.7, 0.9 + r() * 0.5, 0.18, 0, 0.45, 0).rotateY(Math.atan2(x, z) + (r() - 0.5) * 0.4).rotateZ((r() - 0.5) * 0.2).translate(x, 0, z));
    }
    add(g, stones, std('grave', '#6a6e72', 1));
    skyBody(g, '#f2ecd8', 9, -70, 60, -120, 0.9);
  },
  hangar(g) {
    ground(g, '#5d6166');
    const strip = [], lines = [], tower = [], glass = [];
    strip.push(B(30, 0.05, 600, 60, -0.2, 0));
    for (let z = -280; z < 280; z += 12) lines.push(B(0.6, 0.06, 6, 60, -0.17, z));
    tower.push(C(2.2, 2.6, 22, -50, 11, -34, 10), C(4.2, 3.6, 0.6, -50, 22.3, -34, 10), C(4.6, 4.6, 0.5, -50, 26.4, -34, 10));
    glass.push(C(4, 4, 3.6, -50, 24.4, -34, 10));
    add(g, strip, std('runway', '#3d4045', 0.95));
    add(g, lines, basic('runwayLine', '#e8e8e2'));
    add(g, tower, std('towerW', '#d8dce0', 0.7));
    add(g, glass, std('towerG', '#2a3a4a', 0.2, { metalness: 0.5, emissive: '#1a3040', emissiveIntensity: 0.5 }));
    hills(g, 'hangar', 32, 20, { margin: 70, spread: 40, color: '#7d8a62' });
  },
  mall(g) {
    // A glass roof over the atrium, and store banners hanging round it.
    const frame = [], glass = [], ban = [[], [], []];
    for (let x = -8; x <= 8; x += 2) frame.push(B(0.12, 0.15, 10, x, 9.2, 0));
    for (let z = -5; z <= 5; z += 2.5) frame.push(B(16, 0.15, 0.12, 0, 9.2, z));
    glass.push(B(16, 0.04, 10, 0, 9.18, 0));
    [-6, -2, 2, 6].forEach((x, i) => { ban[i % 3].push(B(1.4, 2.2, 0.04, x, 7.2, -4.9)); ban[(i + 1) % 3].push(B(1.4, 2.2, 0.04, x, 7.2, 4.9)); });
    add(g, frame, std('atriumF', '#e8e8e4', 0.5, { metalness: 0.3 }));
    add(g, glass, std('atriumG', '#cfe8ff', 0.1, { transparent: true, opacity: 0.35, emissive: '#bfe0ff', emissiveIntensity: 0.4, depthWrite: false }));
    ['#ff5b95', '#3fb6ff', '#ffd23f'].forEach((c, i) => add(g, ban[i], std('banner' + c, c, 0.9, { side: THREE.DoubleSide })));
  },
  temple(g) {
    ground(g, '#3e5a2e');
    roundTrees(g, 'temple', 30, 30, { margin: 4, spread: 26, n: 80, jungle: true, color: '#3f7a2a' });
    hills(g, 'temple', 30, 30, { margin: 40, spread: 40, color: '#3f6a2f' });
  },
  oilrig(g) {
    const legs = [], deck = [], red = [];
    for (const [x, z] of [[-120, 60], [110, -70], [30, 140]]) {
      for (const [dx, dz] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) legs.push(B(1.4, 20, 1.4, x + dx, 7, z + dz));
      deck.push(B(18, 2.5, 18, x, 17, z), B(8, 6, 8, x - 3, 21, z + 3));
      red.push(C(0.6, 2.2, 22, x + 4, 29, z - 4, 4));
    }
    add(g, legs, std('rigLeg', '#5d6a78', 0.6));
    add(g, deck, std('rigDeck', '#8a929a', 0.7));
    add(g, red, std('derrick', '#b8402e', 0.7));
    add(g, [B(36, 5, 8, -60, -1, -110), B(9, 6, 7, -48, 4.5, -110)], std('supply', '#e8742b', 0.7));
  },
  subway() {},
  skyislands(g) {
    // A sea of clouds far below, and more floating islands around.
    const r = rng('sky'), clouds = [], grass = [], rock = [], trees = [];
    for (let i = 0; i < 70; i++) {
      const a = r() * 6.3, d = r() * 160, s = 10 + r() * 16;
      clouds.push(new THREE.IcosahedronGeometry(s, 1).scale(1.6, 0.4, 1.2).translate(Math.cos(a) * d, -34 + r() * 6, Math.sin(a) * d));
    }
    for (let i = 0; i < 12; i++) {
      const s = 4 + r() * 6, [x, z] = ringSpot(r, 29, 29, 20 + s, 50), y = -12 + r() * 26;
      grass.push(C(s, s * 0.95, 1.2, x, y, z, 9));
      rock.push(new THREE.ConeGeometry(s * 0.95, s * 1.8, 9).rotateX(Math.PI).translate(x, y - 0.6 - s * 0.9, z));
      trees.push(new THREE.IcosahedronGeometry(1.5, 0).translate(x + 1, y + 2.6, z), C(0.2, 0.3, 1.8, x + 1, y + 1.4, z, 5));
    }
    add(g, clouds, std('cloud', '#ffffff', 1, { emissive: '#c8dcf0', emissiveIntensity: 0.35, flatShading: true }));
    add(g, grass, std('islandGrass', '#5d8a3e', 1));
    add(g, rock, std('islandRock', '#7a7068', 1, { flatShading: true }));
    add(g, trees, std('islandTree', '#3f7a2a', 0.9, { flatShading: true }));
  },
  arctic(g) {
    ground(g, '#e9eef4');
    pines(g, 'arctic', 38, 30, { margin: 6, spread: 22, n: 60, snow: true });
    mountains(g, 'arctic', 38, 30, { margin: 45, spread: 20, color: '#9aa6b4', hmin: 26, hmax: 48 });
  },
  neonstreets(g) {
    ground(g, '#1a1c24');
    city(g, 'neonstreets', 36, 28, { margin: 6, spread: 30, n: 55, hmin: 14, hmax: 48, night: true, neon: true });
  },
  skyline(g) {
    ground(g, '#5a5650');
    city(g, 'skyline', 38, 28, { margin: 10, spread: 40, n: 55, hmin: 18, hmax: 70 });
  },
  farm(g) {
    ground(g, '#6b8a3e');
    const r = rng('farm'), rowsA = [], rowsB = [];
    for (const [x0, z0, along] of [[-90, 34, true], [40, 34, true], [-90, -70, true], [40, -70, true], [44, -30, false], [-80, -30, false]]) {
      for (let i = 0; i < 18; i++) (i % 2 ? rowsA : rowsB).push(along ? B(50, 0.25, 1.1, x0 + 25, -0.2, z0 + i * 2) : B(1.1, 0.25, 50, x0 + i * 2, -0.2, z0 + 25));
    }
    add(g, rowsA, std('cropA', '#c9a94a', 1));
    add(g, rowsB, std('cropB', '#5a7a2e', 1));
    roundTrees(g, 'farm', 34, 24, { margin: 8, spread: 30, n: 30 });
    hills(g, 'farm', 34, 24, { margin: 60, spread: 40, color: '#6d8a46' });
    const mill = [C(0.6, 1.1, 14, -52, 7, -40, 8)], blades = [];
    for (let i = 0; i < 4; i++) blades.push(B(0.5, 7, 0.1, 0, 3.5, 0).rotateZ((i * Math.PI) / 2 + 0.3).translate(-52, 14, -39.3));
    const silo = [C(3, 3, 14, 50, 7, 34, 12), C(3, 3, 14, 57, 7, 34, 12)], dome = [new THREE.SphereGeometry(3, 12, 6, 0, 6.3, 0, Math.PI / 2).translate(50, 14, 34), new THREE.SphereGeometry(3, 12, 6, 0, 6.3, 0, Math.PI / 2).translate(57, 14, 34)];
    add(g, mill, std('millT', '#d8d4cc', 0.9));
    add(g, blades, std('millB', '#f2efe8', 0.9));
    add(g, silo, std('silo', '#b8bec4', 0.6, { metalness: 0.4 }));
    add(g, dome, std('siloTop', '#8a3a2a', 0.8));
    void r;
  },
  foundry(g) {
    ground(g, '#55524c');
    const stacks = [], bands = [], sheds = [], saw = [];
    for (const [x, z, h] of [[-44, -34, 36], [-30, -38, 30], [42, 34, 40], [50, -30, 32]]) {
      stacks.push(C(1.4, 2.2, h, x, h / 2, z, 10));
      bands.push(C(1.45, 1.45, 2, x, h - 3, z, 10), C(1.5, 1.5, 2, x, h - 7, z, 10));
    }
    const r = rng('foundry');
    for (let i = 0; i < 14; i++) {
      const w = 14 + r() * 10, d = 10 + r() * 8, h = 8 + r() * 6, [x, z] = ringSpot(r, 32, 22, 6 + Math.hypot(w, d) / 2, 25);
      sheds.push(B(w, h, d, x, h / 2, z));
      for (let k = -w / 2 + 2; k < w / 2; k += 4) saw.push(new THREE.CylinderGeometry(0.01, 2.2, 2, 3, 1).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, d / 2.4).translate(x + k, h + 0.9, z));
    }
    add(g, stacks, std('stack', '#7a6a60', 0.95));
    add(g, bands, std('stackBand', '#c0392b', 0.8));
    add(g, sheds, std('shed', '#6a737c', 0.8));
    add(g, saw, std('sawRoof', '#4a5058', 0.7));
  },
  rooftops(g) {
    ground(g, '#16181f');
    city(g, 'rooftops', 30, 22, { margin: 4, spread: 30, n: 55, hmin: 10, hmax: 40, night: true, neon: true });
  },
};
