import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M, box, rbox, cyl, cylY, grp, anchor, grip, trigger, modelQuality, shape } from './modelkit.js';
import { GUNS, finishGun } from './guns.js';
import { camoOf } from './camos.js';
import { skinItem, skinBase, applySkin } from './gunskins.js';

export { modelQuality };

const _inv = new THREE.Matrix4(), _rel = new THREE.Matrix4();
const KEEP_ATTRS = ['position', 'normal', 'uv'];

// Merges every mesh under each non-mesh node (the root and each named/animated group) into
// one mesh per material. A detailed model goes from dozens of draw calls to a handful, which
// matters a lot on phones; animated groups keep their own merged meshes so they still move.
export function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const containers = [];
  root.traverse((o) => { if (!o.isMesh && !o.isSprite) containers.push(o); });
  for (const c of containers) {
    const byMat = new Map();
    const collect = (o) => {
      for (const ch of o.children) {
        if (!ch.isMesh) continue; // other containers handle their own meshes
        if (!byMat.has(ch.material)) byMat.set(ch.material, []);
        byMat.get(ch.material).push(ch);
        collect(ch); // meshes parented to meshes (e.g. grip grooves)
      }
    };
    collect(c);
    _inv.copy(c.matrixWorld).invert();
    for (const [mat, meshes] of byMat) {
      if (meshes.length < 2) continue;
      const geos = meshes.map((m) => {
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        for (const k of Object.keys(g.attributes)) if (!KEEP_ATTRS.includes(k)) g.deleteAttribute(k);
        g.clearGroups();
        return g.applyMatrix4(_rel.multiplyMatrices(_inv, m.matrixWorld));
      });
      const merged = mergeGeometries(geos);
      geos.forEach((g) => g.dispose());
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = meshes.some((m) => m.castShadow);
      mesh.receiveShadow = meshes.some((m) => m.receiveShadow);
      for (const m of meshes) {
        if (m.parent) m.parent.remove(m);
        m.geometry.dispose();
      }
      c.add(mesh);
    }
  }
  return root;
}

// Other players' guns: nothing on them moves (only the `fore` anchor is read, for the left hand), so every
// mesh, animated groups included, is merged into the gun's own space: one draw per material instead of 9-14
// (each also drawn again for shadows). Empty groups and anchor points stay where they were.
export function flattenGun(g) {
  g.updateMatrixWorld(true);
  _inv.copy(g.matrixWorld).invert();
  const byMat = new Map();
  g.traverse((o) => { if (o.isMesh && o.geometry) { if (!byMat.has(o.material)) byMat.set(o.material, []); byMat.get(o.material).push(o); } });
  for (const [mat, meshes] of byMat) {
    if (meshes.length < 2 && meshes[0].parent === g) continue;
    const geos = meshes.map((m) => {
      const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const k of Object.keys(geo.attributes)) if (!KEEP_ATTRS.includes(k)) geo.deleteAttribute(k);
      geo.clearGroups();
      return geo.applyMatrix4(_rel.multiplyMatrices(_inv, m.matrixWorld));
    });
    const merged = mergeGeometries(geos);
    geos.forEach((x) => x.dispose());
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = meshes.some((m) => m.castShadow);
    mesh.receiveShadow = meshes.some((m) => m.receiveShadow);
    for (const m of meshes) { if (m.parent) m.parent.remove(m); m.geometry.dispose(); }
    g.add(mesh);
  }
  return g;
}

// Weapon models: guns are in guns.js, melee weapons and throwables below, shared parts in modelkit.js.
// Barrel / blade points down -Z; origin is the right-hand grip. Named children drive animation:
// mag, bolt, pump, slide, cyl, lid, pin, spin (groups) and fore, muzzle, port (anchor points).
// Melee / throwable shapes (2026-11-27 remodel). lathe: a turned shape from [radius, height] points, spun round Y
// (axis 'y'), or laid along -Z (axis 'z', height running toward the tip) or +X (axis 'x').
function lathe(p, mat, pts, x, y, z, axis = 'y', seg = 16) {
  const geo = new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg);
  if (axis === 'z') geo.rotateX(-Math.PI / 2);
  else if (axis === 'x') geo.rotateZ(-Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  p.add(m);
  return m;
}
// A grenade's spoon: a curved lever from the fuze at the top down the +X side of a body of radius r.
function spoon(p, r, top, mat = M.mid) {
  const out = [[0.008, top + 0.008], [r * 0.6, top + 0.008], [r + 0.004, top - 0.012], [r + 0.008, top - 0.05], [r + 0.009, -0.03]];
  const inn = out.map(([x, y]) => [x - 0.005, y - 0.005]).reverse();
  const sh = new THREE.Shape();
  [...out, ...inn].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.016, bevelEnabled: false }).translate(0, 0, -0.008), mat);
  p.add(m);
  return m;
}
// A blade's side profile from its spine and edge lines (each [z, y], hilt to tip).
const blade = (spine, edge) => [...spine, ...edge.slice().reverse()];

const builders = {
  ...GUNS,
  katana(g) {
    rbox(g, M.black, 0.035, 0.04, 0.22, 0, 0, 0.04);
    for (let i = 0; i < 6; i++) box(g, M.bone, 0.037, 0.03, 0.006, 0, 0, -0.04 + i * 0.03, 0, 0, i % 2 ? 0.5 : -0.5);
    cyl(g, M.brass, 0.022, 0.01, 0, 0, 0.155, 8);
    const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 16), M.brass);
    tsuba.rotation.x = Math.PI / 2;
    tsuba.scale.set(1, 1, 0.75);
    tsuba.position.z = -0.08;
    g.add(tsuba);
    box(g, M.brass, 0.014, 0.034, 0.03, 0, 0.004, -0.1);
    // Curved blade (a gentle upward sweep) ending in an angled kissaki tip.
    const spine = [], edge = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8, z = -0.1 - t * 0.64, c = 0.03 * t * t; spine.push([z, 0.024 + c]); edge.push([z, -0.014 + c]); }
    spine.push([-0.805, 0.046]);
    edge.push([-0.78, 0.0]);
    shape(g, M.steel, blade(spine, edge), 0.008, 0, 0, 0);
    shape(g, M.gunmetal, blade(spine.slice(0, 9), spine.slice(0, 9).map(([z, y]) => [z, y - 0.006])), 0.009, 0, 0, 0); // spine
    anchor(g, 'muzzle', 0, 0, -0.8);
  },
  pan(g) {
    cyl(g, M.woodDark, 0.018, 0.22, 0, 0, -0.03, 10); // handle
    cyl(g, M.steel, 0.012, 0.08, 0, 0, -0.17, 8);
    // Cast-iron pan: a flat bottom flaring out to a rolled rim (open side toward +X).
    lathe(g, M.black, [[0, -0.022], [0.13, -0.022], [0.15, 0.016], [0.154, 0.022], [0.147, 0.023], [0.126, -0.013], [0, -0.013]], 0, 0, -0.34, 'x', 28);
    anchor(g, 'fore', 0, 0, -0.1);
    anchor(g, 'muzzle', 0, 0, -0.48);
  },
  bat(g) {
    // Turned wooden bat: a knob, a thin handle that swells into the barrel, and a rounded end.
    lathe(g, M.wood, [[0, -0.13], [0.03, -0.128], [0.033, -0.115], [0.02, -0.1], [0.019, 0.1], [0.024, 0.2], [0.036, 0.32], [0.045, 0.45], [0.047, 0.62], [0.044, 0.66], [0.03, 0.685], [0, 0.692]], 0, 0, 0, 'z', 18);
    cyl(g, M.tape, 0.021, 0.16, 0, 0, 0.03, 10);
    for (let i = 0; i < 3; i++) box(g, M.red, 0.002, 0.04, 0.012, 0.044, 0, -0.48 - i * 0.04); // decal stripes
    anchor(g, 'fore', 0, 0, -0.1);
    anchor(g, 'muzzle', 0, 0, -0.65);
  },
  flash(g) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 14), M.steel);
    g.add(c);
    for (const y of [-0.04, 0.04]) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.015, 14), M.dark);
      band.position.y = y;
      g.add(band);
    }
    for (let i = 0; i < 4; i++) box(g, M.black, 0.012, 0.03, 0.012, Math.cos(i * 1.57) * 0.038, 0.0, Math.sin(i * 1.57) * 0.038);
    cyl(g, M.mid, 0.016, 0.02, 0, 0.078, 0, 10).rotation.x = 0; // fuze
    spoon(g, 0.04, 0.078);
    const pin = grp(g, 'pin', -0.03, 0.085, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 12), M.steel);
    ring.rotation.y = Math.PI / 2;
    pin.add(ring);
    anchor(g, 'muzzle', 0, 0, 0);
  },
  tknife(g) {
    // One-piece throwing knife: a diamond blade and a cord-wrapped handle.
    shape(g, M.steel, [[0.065, 0.011], [-0.02, 0.012], [-0.15, 0.016], [-0.185, 0.0], [-0.15, -0.016], [-0.02, -0.012], [0.065, -0.011]], 0.005, 0, 0, 0);
    rbox(g, M.black, 0.009, 0.028, 0.07, 0, 0, 0.02);
    cyl(g, M.steel, 0.008, 0.004, 0, 0, 0.062, 8);
    anchor(g, 'muzzle', 0, 0, -0.18);
  },
  knife(g) {
    // Handle with finger grooves, a crossguard, and a drop-point blade with a belly curving up to the tip.
    shape(g, M.poly, [[-0.045, 0.018], [0.085, 0.018], [0.091, 0.012], [0.091, -0.014], [0.085, -0.02], [0.06, -0.018], [0.045, -0.023],
      [0.03, -0.016], [0.015, -0.023], [0.0, -0.016], [-0.015, -0.023], [-0.045, -0.018]], 0.034, 0, 0, 0);
    box(g, M.gunmetal, 0.07, 0.016, 0.018, 0, 0, -0.05);
    cyl(g, M.gunmetal, 0.018, 0.012, 0, 0, 0.09, 8);
    shape(g, M.steel, blade([[-0.06, 0.018], [-0.19, 0.02], [-0.262, 0.0]], [[-0.06, -0.015], [-0.2, -0.014], [-0.245, -0.008], [-0.262, 0.0]]), 0.007, 0, 0, 0);
    box(g, M.gunmetal, 0.008, 0.008, 0.12, 0, 0.022, -0.12); // spine
    for (let i = 0; i < 4; i++) box(g, M.gunmetal, 0.008, 0.006, 0.006, 0, 0.027, -0.08 - i * 0.018, 0.7);
    anchor(g, 'muzzle', 0, 0, -0.26);
  },
  claws(g) {
    rbox(g, M.zombie, 0.08, 0.08, 0.1, 0, 0, 0);
    // Knuckly fingers ending in long curved claws.
    for (let i = -1; i <= 1; i++) {
      const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.04, 3, 8).rotateX(Math.PI / 2), M.zombie);
      f.position.set(i * 0.025, 0.02, -0.075); f.rotation.set(0.15, i * 0.12, 0); g.add(f);
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.15, 6).rotateX(-Math.PI / 2).translate(0, 0, -0.075), M.bone);
      c.position.set(i * 0.025 + i * 0.008, 0.025, -0.1); c.rotation.set(0.32, i * 0.12, 0); g.add(c);
    }
    anchor(g, 'muzzle', 0, 0, -0.24);
  },
  axe(g) {
    rbox(g, M.wood, 0.035, 0.042, 0.7, 0, 0, -0.24);
    cyl(g, M.tape, 0.024, 0.16, 0, 0, 0.02, 8);
    rbox(g, M.red, 0.046, 0.15, 0.08, 0, 0.065, -0.555);
    // Bearded head: a long edge that sweeps down below the eye.
    shape(g, M.steel, [[-0.585, 0.135], [-0.62, 0.15], [-0.662, 0.175], [-0.668, 0.08], [-0.66, -0.02], [-0.63, -0.035], [-0.6, 0.02], [-0.585, 0.02]], 0.014, 0, 0, 0);
    shape(g, M.gunmetal, [[-0.655, 0.172], [-0.668, 0.175], [-0.674, 0.08], [-0.666, -0.024], [-0.655, -0.02], [-0.662, 0.08]], 0.008, 0, 0, 0); // honed edge
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.1, 6), M.red);
    spike.position.set(0, -0.07, -0.56);
    spike.rotation.x = Math.PI;
    g.add(spike);
    anchor(g, 'fore', 0, 0, -0.22);
    anchor(g, 'muzzle', 0, 0.08, -0.6);
  },
  snowball(g) {
    // A packed snowball in the hand.
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), M.white || new THREE.MeshStandardMaterial({ color: '#f4f8ff', roughness: 0.9 }));
    s.position.set(0, 0.02, -0.06);
    g.add(s);
    anchor(g, 'muzzle', 0, 0.02, -0.14);
  },
  grapple(g) {
    // Grappling hook launcher: pistol grip, a short barrel and the three-pronged hook in it.
    rbox(g, M.dark, 0.05, 0.06, 0.2, 0, 0.03, -0.05);
    box(g, M.orange, 0.052, 0.012, 0.18, 0, 0.065, -0.05);
    cyl(g, M.gunmetal, 0.026, 0.12, 0, 0.03, -0.2, 10);
    grip(g, M.poly, 0, -0.02, 0.04, 0.09, -0.2);
    trigger(g, 0.015, -0.0);
    cyl(g, M.rope || M.tan, 0.012, 0.05, 0, 0.03, 0.08, 6); // rope spool
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const prong = box(g, M.steel, 0.008, 0.008, 0.07, Math.cos(a) * 0.022, 0.03 + Math.sin(a) * 0.022, -0.29);
      prong.rotation.set(Math.sin(a) * 0.5, -Math.cos(a) * 0.5, 0);
    }
    anchor(g, 'muzzle', 0, 0.03, -0.3);
  },
  frag(g) {
    // Egg-shaped body with grooved segments, a fuze on top and a curved spoon down the side.
    lathe(g, M.olive, [[0, -0.066], [0.03, -0.062], [0.05, -0.046], [0.056, -0.015], [0.055, 0.02], [0.046, 0.048], [0.03, 0.062], [0.016, 0.066], [0, 0.066]], 0, 0, 0, 'y', 16);
    for (let i = 0; i < 3; i++) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.054 - Math.abs(i - 1) * 0.008, 0.0035, 4, 16), M.olive);
      band.rotation.x = Math.PI / 2;
      band.position.y = (i - 1) * 0.033;
      g.add(band);
    }
    cyl(g, M.mid, 0.016, 0.03, 0, 0.075, 0, 10).rotation.x = 0;
    spoon(g, 0.052, 0.08);
    const pin = grp(g, 'pin', -0.02, 0.08, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 12), M.steel);
    ring.rotation.y = Math.PI / 2;
    pin.add(ring);
    anchor(g, 'muzzle', 0, 0, 0);
  },
  sticky(g) {
    cyl(g, M.dark, 0.045, 0.12, 0, 0, 0, 14).rotation.x = 0;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.02, 14), M.orange);
    band.position.y = 0.035;
    g.add(band);
    const blob = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 8), M.olive);
    blob.position.y = -0.06;
    blob.scale.y = 0.5;
    g.add(blob);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), M.led);
    led.position.y = 0.065;
    g.add(led);
    const pin = grp(g, 'pin', -0.03, 0.06, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 12), M.steel);
    ring.rotation.y = Math.PI / 2;
    pin.add(ring);
    anchor(g, 'muzzle', 0, 0, 0);
  },
  smoke(g) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.15, 14), M.gray);
    g.add(c);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.03, 14), M.dark);
    band.position.y = 0.03;
    g.add(band);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.015, 14), M.mid);
    top.position.y = 0.082;
    g.add(top);
    for (let i = 0; i < 4; i++) box(g, M.black, 0.01, 0.01, 0.01, Math.cos(i * 1.57) * 0.025, 0.09, Math.sin(i * 1.57) * 0.025);
    spoon(g, 0.045, 0.09);
    const pin = grp(g, 'pin', -0.03, 0.09, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 12), M.steel);
    ring.rotation.y = Math.PI / 2;
    pin.add(ring);
    anchor(g, 'muzzle', 0, 0, 0);
  },
  sledge(g) {
    rbox(g, M.wood, 0.034, 0.04, 0.75, 0, 0, -0.26);
    cyl(g, M.tape, 0.023, 0.18, 0, 0, 0.02, 8);
    rbox(g, M.gunmetal, 0.09, 0.09, 0.2, 0, 0.0, -0.64, 0, Math.PI / 2, 0);
    for (const s of [-1, 1]) box(g, M.steel, 0.095, 0.095, 0.012, s * 0.1, 0.0, -0.64, 0, Math.PI / 2, 0);
    anchor(g, 'fore', 0, 0, -0.25);
    anchor(g, 'muzzle', 0, 0, -0.64);
  },
  vortex(g) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 12), M.dark);
    g.add(s);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.008, 6, 20), M.purple);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), M.purple);
    core.position.y = 0.05;
    g.add(core);
    spoon(g, 0.05, 0.07);
    const pin = grp(g, 'pin', -0.025, 0.075, 0);
    const pr = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 12), M.steel);
    pr.rotation.y = Math.PI / 2;
    pin.add(pr);
    anchor(g, 'muzzle', 0, 0, 0);
  },
};

// mods: the gun's attachments (see mods.js); guns get their defaults if left out.
// skin: a gun skin id (gunskins.js) for this weapon, or null.
// Called after every gun build (game.js warms the new model's shaders: warmSoon).
export const buildHooks = { built: null };

export function buildGun(id, mods = null, skin = null) {
  const g = new THREE.Group();
  const key = builders[id] ? id : 'ar';
  const sk = skinItem(skin), use = sk && sk.gun === key ? sk : null, base = skinBase(use);
  let spec = builders[base && builders[base] ? base : key](g);
  spec = applySkin(g, use, spec);
  if (spec) finishGun(g, key, spec, mods);
  if (mods && mods.camo) applyCamo(g, mods.camo);
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.material !== M.glass; });
  mergeStatic(g);
  const parts = {};
  g.traverse((o) => { if (o.name) parts[o.name] = o; });
  for (const p of Object.values(parts)) p.userData.base = p.position.clone();
  if (buildHooks.built) buildHooks.built();
  g.userData.parts = parts;
  return g;
}

// Projectiles point down -Z (userData.aligned = should face its velocity).
export function buildProjectile(kind) {
  const g = new THREE.Group();
  g.userData.aligned = true;
  if (kind === 'gl') {
    cyl(g, M.tan, 0.05, 0.12, 0, 0, 0.02, 12);
    cyl(g, M.brass, 0.052, 0.04, 0, 0, 0.08, 12);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.olive);
    nose.rotation.x = -Math.PI / 2;
    nose.position.z = -0.04;
    g.add(nose);
  } else if (kind === 'snowball') {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), M.white || new THREE.MeshStandardMaterial({ color: '#f4f8ff', roughness: 0.9 }));
    g.add(s);
    g.userData.aligned = false;
  } else if (kind === 'disc') {
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 18), M.steel);
    g.add(blade);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; box(g, M.steel, 0.03, 0.01, 0.02, Math.cos(a) * 0.115, 0, Math.sin(a) * 0.115, 0, -a, 0); }
    cylY(g, M.red, 0.03, 0.02, 0, 0, 0, 10);
    g.userData.aligned = false; // lies flat and spins (game.js)
  } else if (kind === 'nailgun') {
    cyl(g, M.steel, 0.004, 0.07, 0, 0, 0, 6);
    cyl(g, M.steel, 0.009, 0.004, 0, 0, 0.035, 8);
  } else if (kind === 'rocket' || kind === 'p_hellfire') {
    cyl(g, M.olive, 0.05, 0.4, 0, 0, 0, 12);
    cyl(g, M.tape, 0.052, 0.03, 0, 0, -0.1, 12);
    const war = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 12), M.olive);
    war.rotation.x = -Math.PI / 2;
    war.position.z = -0.27;
    g.add(war);
    box(g, M.dark, 0.18, 0.01, 0.08, 0, 0, 0.17);
    box(g, M.dark, 0.01, 0.18, 0.08, 0, 0, 0.17);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.25, 8),
      new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending }));
    flame.rotation.x = -Math.PI / 2;
    flame.position.z = 0.33;
    g.add(flame);
  } else {
    const gun = buildGun(kind);
    gun.scale.setScalar(1.3);
    g.add(gun);
    g.userData.aligned = kind === 'tknife';
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ---------- Camos (looks only, see camos.js) ----------
// The gun's main body materials get the camo; black accents, metal, lenses and sights don't.
const CAMO_BODY = () => [M.dark, M.mid, M.poly, M.gunmetal, M.olive, M.tan, M.fde, M.wood, M.woodDark];
const camoTex = new Map(), camoMats = new Map();

function camoTexture(c) {
  if (camoTex.has(c.id)) return camoTex.get(c.id);
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  const col = c.colors;
  g.fillStyle = col[0];
  g.fillRect(0, 0, 64, 64);
  let seed = c.id.length * 97;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  if (c.pattern === 'digital') {
    for (let i = 0; i < 90; i++) {
      g.fillStyle = col[1 + ((rnd() * (col.length - 1)) | 0)];
      const x = (rnd() * 16 | 0) * 4, y = (rnd() * 16 | 0) * 4;
      g.fillRect(x, y, 4 * (1 + (rnd() * 3 | 0)), 4 * (1 + (rnd() * 2 | 0)));
    }
  } else if (c.pattern === 'carbon') {
    for (let y = 0; y < 64; y += 4) for (let x = 0; x < 64; x += 4) {
      g.fillStyle = ((x + y) / 4) % 2 ? col[1] : col[0];
      g.fillRect(x, y, 4, 2);
    }
  } else if (c.pattern === 'stars') {
    const grd = g.createLinearGradient(0, 0, 64, 64);
    grd.addColorStop(0, col[0]); grd.addColorStop(0.6, col[1]); grd.addColorStop(1, col[2]);
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    g.fillStyle = col[3];
    for (let i = 0; i < 40; i++) g.fillRect(rnd() * 64 | 0, rnd() * 64 | 0, rnd() < 0.2 ? 2 : 1, rnd() < 0.2 ? 2 : 1);
  } else if (c.pattern === 'cracks') {
    g.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      g.strokeStyle = rnd() < 0.5 ? col[1] : col[2];
      g.beginPath();
      let x = rnd() * 64, y = rnd() * 64;
      g.moveTo(x, y);
      for (let j = 0; j < 4; j++) { x += (rnd() - 0.5) * 22; y += (rnd() - 0.5) * 22; g.lineTo(x, y); }
      g.stroke();
    }
  } else if (c.pattern === 'shine' || c.pattern === 'crowns' || c.pattern === 'shields') { // a bright band (and little crowns / shields)
    const grd = g.createLinearGradient(0, 0, 64, 0);
    grd.addColorStop(0, col[0]); grd.addColorStop(0.42, col[0]); grd.addColorStop(0.5, col[2]); grd.addColorStop(0.58, col[0]); grd.addColorStop(1, col[1]);
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    if (c.pattern === 'shields') { // little shields with a glowing badge
      for (const [x, y] of [[8, 12], [40, 28], [20, 46], [52, 4]]) {
        g.fillStyle = col[1]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12, y); g.quadraticCurveTo(x + 12, y + 8, x + 6, y + 13); g.quadraticCurveTo(x, y + 8, x, y); g.fill();
        g.fillStyle = col[2]; g.fillRect(x + 4, y + 3, 4, 4);
      }
    }
    if (c.pattern === 'crowns') {
      g.fillStyle = col[2];
      for (const [x, y] of [[8, 14], [40, 30], [20, 48], [52, 6]]) { g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x, y); g.lineTo(x + 3, y + 4); g.lineTo(x + 6, y); g.lineTo(x + 9, y + 4); g.lineTo(x + 12, y); g.lineTo(x + 12, y + 8); g.fill(); g.fillStyle = '#d0122a'; g.fillRect(x + 5, y + 5, 2, 2); g.fillStyle = col[2]; }
    }
  } else if (c.pattern === 'rainbow') {
    ['#ff3b3b', '#ffb020', '#ffe94a', '#3bd16f', '#3b9cff', '#8a4bff', '#ff3bd0', '#ff3b3b'].forEach((h, i) => { g.fillStyle = h; g.fillRect(i * 8, 0, 8, 64); });
  } else if (c.pattern === 'code') { // falling green characters
    g.font = 'bold 7px monospace';
    for (let x = 0; x < 64; x += 6) for (let y = 0; y < 64; y += 7) {
      const r = rnd();
      if (r < 0.45) continue;
      g.fillStyle = r > 0.9 ? col[2] : col[1];
      g.fillText(String.fromCharCode(0x30 + ((rnd() * 42) | 0)), x, y + 6);
    }
  } else if (c.pattern === 'stripes') {
    g.fillStyle = col[1];
    for (let i = -64; i < 128; i += 14) {
      g.beginPath();
      g.moveTo(i, 0); g.lineTo(i + 6 + rnd() * 4, 0); g.lineTo(i + 30, 64); g.lineTo(i + 24, 64);
      g.fill();
    }
  } else {
    for (let i = 0; i < 26; i++) {
      g.fillStyle = col[1 + ((rnd() * (col.length - 1)) | 0)];
      g.beginPath();
      g.ellipse(rnd() * 64, rnd() * 64, 4 + rnd() * 9, 3 + rnd() * 6, rnd() * 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  camoTex.set(c.id, tex);
  return tex;
}

// Animated wraps (camos.js anim): one loop moves every animated texture / glow while any exist.
const animTex = new Map(), animMats = new Set();
let animOn = false;
function animLoop() {
  const t = performance.now() / 1000;
  for (const [tex, c] of animTex) {
    const v = c.speed || 0.2;
    if (c.anim === 'scroll') tex.offset.x = (t * v) % 1;
    else if (c.anim === 'fall') tex.offset.y = (t * v) % 1;
    else if (c.anim === 'pulse') tex.offset.x = (t * v) % 1;
  }
  for (const m of animMats) {
    const c = m.userData.camo;
    if (c.anim === 'pulse') m.emissiveIntensity = 0.6 + Math.sin(t * 2.4) * 0.5;
    else if (c.anim === 'twinkle') m.emissiveIntensity = 0.5 + Math.max(0, Math.sin(t * 7) * Math.sin(t * 3.1)) * 1.4;
  }
  requestAnimationFrame(animLoop);
}
function camoMaterial(c, base) {
  const key = c.id + ':' + base.uuid;
  if (!camoMats.has(key) && c.anim) {
    if (!animOn) { animOn = true; requestAnimationFrame(animLoop); }
    if (c.pattern) animTex.set(camoTexture(c), c);
  }
  if (!camoMats.has(key)) {
    camoMats.set(key, new THREE.MeshStandardMaterial({
      color: c.pattern ? '#ffffff' : c.color,
      map: c.pattern ? camoTexture(c) : null,
      roughness: c.rough ?? base.roughness,
      metalness: c.metal ?? base.metalness,
      emissive: c.glow || '#000000',
    }));
    if (c.anim) { const m = camoMats.get(key); m.userData.camo = c; animMats.add(m); }
  }
  return camoMats.get(key);
}

export function applyCamo(g, id) {
  const c = camoOf(id);
  if (c.id === 'default') return;
  const body = new Set(CAMO_BODY());
  g.traverse((o) => { if (o.isMesh && body.has(o.material)) o.material = camoMaterial(c, o.material); });
}
