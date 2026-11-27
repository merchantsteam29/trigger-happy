import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Visual detail for maps (2026-11-27 map remake). Nothing here collides: it dresses up the collision boxes
// (maps.js) and adds backdrops outside the play space. Built only when decorations are on (not Low-end).
//   detailBoxes(group, boxes): per-material dressing that works on any map (container frames, jersey barriers,
//     pillar caps, roof trims, round palm trunks). Returns the material names whose plain boxes should not be drawn.
//   MAP_EXTRA[id](group): extra set dressing for one map.

const std = (color, roughness = 0.8, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const MAT = {
  frame: std('#2b3036', 0.55, 0.45),
  frameLight: std('#5a626b', 0.5, 0.45),
  jersey: std('#c9c5bb', 0.9),
  jerseyStripe: std('#e0a21b', 0.6),
  pillarCap: std('#3a3f45', 0.5, 0.5),
  trim: std('#5a4a3c', 0.85),
  trunk: std('#7a5a3a', 0.95),
  trunkRing: std('#5e4329', 1),
  frond: std('#4f8a2e', 0.85, 0, { side: THREE.DoubleSide }),
  frondDark: std('#3c6e24', 0.85, 0, { side: THREE.DoubleSide }),
  concrete: std('#8f8c86', 0.95),
  kick: std('#6d6a66', 0.95),
  window: std('#cfe4f5', 0.15, 0.2, { emissive: '#9fc4e0', emissiveIntensity: 0.55 }),
  mullion: std('#2f353c', 0.5, 0.4),
  roof: std('#59616a', 0.6, 0.35),
  skylight: std('#e9f4ff', 0.2, 0, { emissive: '#d9ecff', emissiveIntensity: 0.9 }),
  paintYellow: std('#e3b51c', 0.7, 0, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  paintWhite: std('#e8e8e2', 0.7, 0, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  hazard: std('#1d1d1d', 0.7, 0, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
  wire: std('#40454b', 0.5, 0.6),
  canopy: std('#1d2a3a', 0.08, 0.6, { emissive: '#0a1420', emissiveIntensity: 0.4 }),
  jetGray: std('#9aa4ae', 0.45, 0.35),
  jetDark: std('#3a4048', 0.4, 0.6),
  exhaust: std('#2a2c30', 0.35, 0.8),
  ship: std('#6c7682', 0.7, 0.2),
  shipDark: std('#454d57', 0.75, 0.2),
  shipRed: std('#8a2f28', 0.8),
  mesa: std('#c9935f', 1),
  mesaDark: std('#a8744a', 1),
  dune: std('#e0c08a', 1),
  crane: std('#e0a21b', 0.6, 0.2),
  hull: std('#2f3a46', 0.7, 0.2),
  lampGlow: new THREE.MeshBasicMaterial({ color: '#fff2c8' }),
};
for (const m of Object.values(MAT)) m.userData.shared = true; // game.js setGfx keeps shared materials alive

const CONTAINER_COLS = ['#7a2a22', '#2a3f66', '#2f5a3a', '#b8561f', '#6b6f75', '#8a6a1e'];

function addMerged(g, geos, mat, shadow = false) {
  if (!geos.length) return null;
  const idx = geos.filter((x) => x.index), raw = geos.filter((x) => !x.index);
  for (const list of [idx, raw]) {
    if (!list.length) continue;
    const m = new THREE.Mesh(mergeGeometries(list), mat);
    m.castShadow = shadow;
    m.receiveShadow = true;
    g.add(m);
  }
  return true;
}
const B = (sx, sy, sz, x, y, z) => new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z);

// ---------- Generic dressing ----------
export function detailBoxes(group, boxes) {
  const skip = new Set();
  const frames = [], frameLight = [], jersey = [], stripes = [], caps = [], trims = [], trunks = [], rings = [];
  for (const b of boxes) {
    if (b.mover) continue;
    const sx = b.x1 - b.x0, sy = b.y1 - b.y0, sz = b.z1 - b.z0, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, cz = (b.z0 + b.z1) / 2;
    const m = b.mat;
    if (m && m.startsWith('container') && sy > 1.5) {
      // Corner posts, top and bottom rails, and locking bars on the doors at the short ends.
      const t = 0.13, o = 0.02;
      for (const x of [b.x0 + t / 2 - o, b.x1 - t / 2 + o]) for (const z of [b.z0 + t / 2 - o, b.z1 - t / 2 + o]) frames.push(B(t, sy, t, x, cy, z));
      for (const y of [b.y0 + 0.07, b.y1 - 0.06]) {
        for (const z of [b.z0 - o + 0.05, b.z1 + o - 0.05]) frames.push(B(sx, 0.12, 0.1, cx, y, z));
        for (const x of [b.x0 - o + 0.05, b.x1 + o - 0.05]) frames.push(B(0.1, 0.12, sz, x, y, cz));
      }
      const alongX = sx >= sz, len = alongX ? sx : sz, w = alongX ? sz : sx;
      if (len > 3) {
        const endA = alongX ? b.x0 : b.z0, endB = alongX ? b.x1 : b.z1;
        for (const [e, s] of [[endA, -1], [endB, 1]]) {
          for (const k of [-0.32, -0.12, 0.12, 0.32]) {
            const off = k * w, p = e + s * 0.035;
            frameLight.push(alongX ? B(0.04, sy - 0.3, 0.04, p, cy, cz + off) : B(0.04, sy - 0.3, 0.04, cx + off, cy, p));
          }
          frames.push(alongX ? B(0.03, sy - 0.2, 0.03, e + s * 0.03, cy, cz) : B(0.03, sy - 0.2, 0.03, cx, cy, e + s * 0.03)); // door seam
        }
      }
    } else if (m === 'barrier' && sy >= 0.6) {
      // Jersey barrier profile instead of a plain block.
      skip.add('barrier');
      const alongX = sx >= sz, len = alongX ? sx : sz, w = alongX ? sz : sx, h = sy;
      const sh = new THREE.Shape();
      sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h * 0.12); sh.lineTo(w * 0.22, h * 0.32); sh.lineTo(w * 0.17, h);
      sh.lineTo(-w * 0.17, h); sh.lineTo(-w * 0.22, h * 0.32); sh.lineTo(-w / 2, h * 0.12); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false }).translate(0, 0, -len / 2);
      if (alongX) geo.rotateY(Math.PI / 2);
      jersey.push(geo.translate(cx, b.y0, cz));
      stripes.push(alongX ? B(len * 0.98, 0.08, w * 0.36, cx, b.y1 - 0.12, cz) : B(w * 0.36, 0.08, len * 0.98, cx, b.y1 - 0.12, cz));
    } else if (m === 'platform' && sy > 0.5) {
      // Yellow safety line along the long edges of a station platform.
      const alongX = sx >= sz;
      for (const s of [-1, 1]) stripes.push(alongX ? B(sx, 0.012, 0.3, cx, b.y1 + 0.006, cz + s * (sz / 2 - 0.35)) : B(0.3, 0.012, sz, cx + s * (sx / 2 - 0.35), b.y1 + 0.006, cz));
    } else if (m === 'pillar' && sy > 2.5) {
      for (const y of [b.y0 + 0.15, b.y1 - 0.12]) caps.push(B(sx + 0.16, 0.24, sz + 0.16, cx, y, cz));
    } else if (m === 'roof' && sy < 0.6) {
      const o = 0.07;
      for (const z of [b.z0 - o / 2, b.z1 + o / 2]) trims.push(B(sx + o * 2, sy + 0.12, o, cx, cy + 0.02, z));
      for (const x of [b.x0 - o / 2, b.x1 + o / 2]) trims.push(B(o, sy + 0.12, sz, x, cy + 0.02, cz));
    } else if (m === 'palm') {
      skip.add('palm');
      const n = Math.max(3, Math.round(sy / 0.6)), r = Math.min(sx, sz) * 0.5;
      for (let i = 0; i < n; i++) {
        const y0 = b.y0 + (i * sy) / n, h = sy / n, lean = Math.sin(i * 0.9) * 0.05;
        trunks.push(new THREE.CylinderGeometry(r * (0.82 - i * 0.03), r * (0.95 - i * 0.03), h * 1.02, 9).translate(cx + lean, y0 + h / 2, cz));
        rings.push(new THREE.CylinderGeometry(r * (0.98 - i * 0.03), r * (0.98 - i * 0.03), 0.06, 9).translate(cx + lean, y0 + 0.03, cz));
      }
    }
  }
  addMerged(group, frames, MAT.frame);
  addMerged(group, frameLight, MAT.frameLight);
  addMerged(group, jersey, MAT.jersey);
  addMerged(group, stripes, MAT.jerseyStripe);
  addMerged(group, caps, MAT.pillarCap);
  addMerged(group, trims, MAT.trim);
  addMerged(group, trunks, MAT.trunk);
  addMerged(group, rings, MAT.trunkRing);
  return skip;
}

// Palm fronds: each one rises out of the crown and droops, in a few flat segments. Returns two lists (two greens).
export function palmCrown(x, y, z, n = 7, len = 2.6) {
  const a = [], b = [];
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2 + ((x * 0.37) % 1);
    let py = 0, pz = 0, pitch = 0.55 - (i % 3) * 0.12;
    for (let s = 0; s < 4; s++) {
      const l = len / 4, w = 0.6 - s * 0.11;
      const seg = new THREE.BoxGeometry(w, 0.03, l).translate(0, 0, l / 2).rotateX(-pitch).translate(0, py, pz);
      (i % 2 ? a : b).push(seg.rotateY(ang).translate(x, y, z));
      py += Math.sin(pitch) * l; pz += Math.cos(pitch) * l;
      pitch -= 0.42;
    }
  }
  return [a, b];
}
export const FROND = () => [MAT.frond, MAT.frondDark];

// Stacks of containers as a backdrop, inside the rectangle [x0..x1] x [z0..z1].
function containerStacks(g, spots) {
  const byCol = CONTAINER_COLS.map(() => []), frames = [];
  let k = 0;
  for (const [x, z, levels, alongX] of spots) {
    for (let l = 0; l < levels; l++) {
      const [sx, sz] = alongX ? [6, 2.5] : [2.5, 6];
      byCol[(k++ * 7 + l * 3) % CONTAINER_COLS.length].push(B(sx, 2.55, sz, x, l * 2.6 + 1.3, z));
      frames.push(B(sx + 0.06, 0.12, sz + 0.06, x, l * 2.6 + 2.55, z));
    }
  }
  byCol.forEach((list, i) => addMerged(g, list, std(CONTAINER_COLS[i], 0.7, 0.2)));
  addMerged(g, frames, MAT.frame);
}

// ---------- Per-map extras ----------
export const MAP_EXTRA = {
  warehouse(g) {
    const kick = [], pil = [], win = [], mul = [], roof = [], sky = [], yellow = [], white = [];
    // Concrete kick wall along the bottom of every outside wall.
    kick.push(B(60, 1.3, 0.1, 0, 0.65, 19.95), B(60, 1.3, 0.1, 0, 0.65, -19.95), B(0.1, 1.3, 40, 29.95, 0.65, 0), B(0.1, 1.3, 40, -29.95, 0.65, 0));
    // Steel columns under every roof truss, and a band of high windows between them.
    for (let x = -24; x <= 24; x += 8) for (const z of [19.8, -19.8]) pil.push(B(0.45, 10, 0.4, x, 5, z));
    for (let x = -28; x < 28; x += 8) {
      for (const z of [19.93, -19.93]) {
        win.push(B(7, 1.6, 0.06, x + 4, 7.9, z));
        for (let i = 0; i <= 4; i++) mul.push(B(0.09, 1.7, 0.1, x + 0.5 + i * 1.75, 7.9, z));
        mul.push(B(7, 0.1, 0.1, x + 4, 7.1, z), B(7, 0.1, 0.1, x + 4, 8.7, z));
      }
    }
    for (const x of [29.93, -29.93]) for (let z = -16; z <= 16; z += 8) { win.push(B(0.06, 1.6, 6, x, 7.9, z)); mul.push(B(0.1, 1.7, 0.09, x, 7.9, z - 3), B(0.1, 1.7, 0.09, x, 7.9, z + 3)); }
    // Roof: steel panels with a skylight strip down the middle of every bay.
    for (let x = -28; x < 28; x += 8) {
      roof.push(B(8, 0.15, 17, x + 4, 10.15, 11.5), B(8, 0.15, 17, x + 4, 10.15, -11.5));
      sky.push(B(7.2, 0.08, 5.8, x + 4, 10.12, 0));
    }
    roof.push(B(2, 0.15, 41, 29, 10.15, 0), B(2, 0.15, 41, -29, 10.15, 0));
    // Floor paint: walkway lines in front of the mezzanines and hatched loading bays.
    for (const z of [11.6, -11.6]) yellow.push(B(58, 0.012, 0.18, 0, 0.006, z));
    for (const x of [22, -22]) {
      for (const dz of [-6, 6]) white.push(B(0.12, 0.012, 7, x + dz * 0.5, 0.006, 0));
      for (let i = -3; i <= 3; i++) white.push(B(3, 0.012, 0.12, x, 0.006, i).rotateY(0.7).translate(0, 0, 0));
    }
    addMerged(g, kick, MAT.kick, false);
    addMerged(g, pil, MAT.frame);
    addMerged(g, win, MAT.window);
    addMerged(g, mul, MAT.mullion);
    addMerged(g, roof, MAT.roof, false);
    addMerged(g, sky, MAT.skylight);
    addMerged(g, yellow, MAT.paintYellow);
    addMerged(g, white, MAT.paintWhite);
  },
  yard(g) {
    // The rest of the port beyond the walls: stacks of containers, a second crane, and razor wire on the walls.
    const spots = [];
    for (let x = -60; x <= 60; x += 6.6) for (const z of [33, 36.2, -33, -36.2]) spots.push([x, z + (Math.abs(x) % 3), 1 + ((Math.abs(x * 7 + z * 3) | 0) % 4), true]);
    for (let z = -24; z <= 24; z += 6.6) for (const x of [43, 46.2, -43, -46.2]) spots.push([x, z, 1 + ((Math.abs(z * 5 + x) | 0) % 3), false]);
    containerStacks(g, spots);
    addMerged(g, [B(400, 0.4, 400, 0, -0.45, 0)], std('#4a4c50', 1));
    const posts = [], wire = [];
    for (let x = -36; x <= 36; x += 3) for (const z of [26, -26]) { posts.push(B(0.06, 0.8, 0.06, x, 4.4, z)); }
    for (let z = -24; z <= 24; z += 3) for (const x of [36, -36]) posts.push(B(0.06, 0.8, 0.06, x, 4.4, z));
    for (const z of [26, -26]) for (const y of [4.3, 4.55, 4.8]) wire.push(B(74, 0.025, 0.025, 0, y, z));
    for (const x of [36, -36]) for (const y of [4.3, 4.55, 4.8]) wire.push(B(0.025, 0.025, 52, x, y, 0));
    addMerged(g, posts, MAT.wire);
    addMerged(g, wire, MAT.wire);
    const crane = [B(0.9, 18, 0.9, -20, 9, -40), B(0.9, 18, 0.9, 20, 9, -40), B(42, 1.4, 1.4, 0, 18, -40), B(3.5, 2.4, 2.4, -6, 16.4, -40), B(0.9, 18, 0.9, -20, 9, -46), B(0.9, 18, 0.9, 20, 9, -46), B(42, 1.4, 1.4, 0, 18, -46)];
    addMerged(g, crane, MAT.crane);
  },
  town(g) {
    // Mesas and dunes on the horizon.
    const mesa = [], mesaD = [], dune = [];
    const ring = [[-110, -60, 26, 18], [-90, 70, 34, 14], [100, -80, 30, 20], [120, 40, 40, 16], [10, -130, 50, 22], [-20, 125, 44, 18], [70, 110, 28, 12], [-130, 5, 30, 24]];
    for (const [x0, z0, r, h] of ring) {
      const x = x0 * 0.68, z = z0 * 0.68;
      mesa.push(new THREE.CylinderGeometry(r * 0.72, r, h, 9).translate(x, h / 2 - 1, z));
      mesaD.push(new THREE.CylinderGeometry(r * 0.75, r * 0.8, 1.6, 9).translate(x, h - 0.2, z));
    }
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, d = 60 + (i % 3) * 12;
      dune.push(new THREE.SphereGeometry(14 + (i % 4) * 3, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.6, 0.28, 1).rotateY(a).translate(Math.cos(a) * d, -0.5, Math.sin(a) * d));
    }
    addMerged(g, [B(500, 0.4, 500, 0, -0.45, 0)], MAT.dune);
    addMerged(g, mesa, MAT.mesa);
    addMerged(g, mesaD, MAT.mesaDark);
    addMerged(g, dune, MAT.dune);
  },
  docks(g) {
    // A cargo ship moored across the water and harbor cranes along the far quay.
    const hull = [], dark = [], red = [], white = [], cont = [];
    addMerged(g, [B(600, 0.2, 600, 0, -0.75, 0)], std('#24506a', 0.12, 0.4));
    addMerged(g, [B(200, 0.6, 60, 0, -0.3, 56)], MAT.concrete);
    hull.push(B(70, 9, 14, 0, 1, -52));
    red.push(B(70.2, 1.4, 14.2, 0, -0.1, -52));
    white.push(B(10, 9, 12, 28, 10, -52));
    dark.push(B(2.5, 6, 2.5, 30, 17, -52), B(10.5, 0.5, 12.5, 28, 14.7, -52));
    for (let x = -28; x <= 18; x += 6.5) for (let l = 0; l < 3; l++) for (const z of [-56, -52, -48]) cont.push([x, z, l]);
    addMerged(g, hull, MAT.hull);
    addMerged(g, red, MAT.shipRed);
    addMerged(g, white, std('#e8ecef', 0.6));
    addMerged(g, dark, MAT.shipDark);
    const byCol = CONTAINER_COLS.map(() => []);
    cont.forEach(([x, z, l], i) => byCol[(i * 5 + l) % byCol.length].push(B(6, 2.5, 3.6, x, 6.8 + l * 2.6, z)));
    byCol.forEach((list, i) => addMerged(g, list, std(CONTAINER_COLS[i], 0.7, 0.2)));
    const crane = [];
    for (const x of [-30, 30]) {
      crane.push(B(1, 26, 1, x - 5, 13, 40), B(1, 26, 1, x + 5, 13, 40), B(1, 26, 1, x - 5, 13, 48), B(1, 26, 1, x + 5, 13, 48));
      crane.push(B(12, 2, 10, x, 26, 44), B(2, 1.6, 44, x, 27, 30));
    }
    addMerged(g, crane, MAT.crane);
  },
  carrier(g, boxes) {
    // Jets: a canopy, a pointed nose, intakes and an exhaust on each parked jet (found from its nose box).
    const canopy = [], gray = [], dark = [], ex = [];
    const bodies = boxes.filter((b) => b.mat === 'planeBody' && b.y1 - b.y0 > 1);
    for (const n of boxes.filter((b) => b.mat === 'planeNose')) {
      const ncx = (n.x0 + n.x1) / 2, ncz = (n.z0 + n.z1) / 2;
      const body = bodies.find((b) => Math.abs((b.z0 + b.z1) / 2 - ncz) < 0.3 && (Math.abs(b.x0 - n.x1) < 0.05 || Math.abs(b.x1 - n.x0) < 0.05));
      if (!body) continue;
      const dir = ncx < (body.x0 + body.x1) / 2 ? -1 : 1, tipX = dir < 0 ? n.x0 : n.x1, y = (n.y0 + n.y1) / 2, top = body.y1;
      gray.push(new THREE.ConeGeometry(0.4, 1.8, 10).rotateZ(dir < 0 ? Math.PI / 2 : -Math.PI / 2).translate(tipX + dir * 0.9, y, ncz));
      const front = dir < 0 ? body.x0 : body.x1;
      canopy.push(new THREE.SphereGeometry(0.55, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(2.6, 0.9, 0.95).translate(front - dir * 1.7, top - 0.02, ncz));
      for (const s of [-1, 1]) dark.push(B(1.8, 0.7, 0.35, front - dir * 3.4, (body.y0 + body.y1) / 2 - 0.05, ncz + s * 0.85));
      const back = dir < 0 ? body.x1 : body.x0;
      ex.push(new THREE.CylinderGeometry(0.5, 0.42, 0.7, 14).rotateZ(Math.PI / 2).translate(back - dir * 0.3, (body.y0 + body.y1) / 2, ncz));
    }
    addMerged(g, canopy, MAT.canopy);
    addMerged(g, gray, MAT.jetGray);
    addMerged(g, dark, MAT.jetDark);
    addMerged(g, ex, MAT.exhaust);
    // Escort ships on the horizon.
    const ship = [], shipD = [];
    for (const [x, z, s] of [[-140, -70, 1], [150, 60, 0.8], [40, -150, 0.9]]) {
      ship.push(B(46 * s, 5 * s, 8 * s, x, -8 + 2.5 * s, z), B(12 * s, 7 * s, 6 * s, x + 4 * s, -8 + 8.5 * s, z));
      shipD.push(B(1.5 * s, 9 * s, 1.5 * s, x + 4 * s, -8 + 16 * s, z), B(6 * s, 3 * s, 5 * s, x - 14 * s, -8 + 6.5 * s, z));
    }
    addMerged(g, ship, MAT.ship);
    addMerged(g, shipD, MAT.shipDark);
  },
};
