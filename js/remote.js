import { poseHand, poseBody, poseProp } from './poses.js';
import * as THREE from 'three';
import { overlap, raycast } from './physics.js';
import { RoundedBoxGeometry as RoundedBox } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildGun, modelQuality, mergeStatic, flattenGun } from './models.js';
import { buildCosmetics } from './cosmetics.js';
import { buildCostume } from './costumes.js';
import { skinFor } from './gunskins.js';
import { camoOf } from './camos.js';
import { DEFAULT_COS, lookOk } from './missions.js';

// Plain boxes on phones (see modelQuality).
const RoundedBoxGeometry = function (sx, sy, sz, seg, r) {
  return modelQuality.rounded ? new RoundedBox(sx, sy, sz, seg, r) : new THREE.BoxGeometry(sx, sy, sz);
};
import { WEAPONS } from './weapons.js';
import { buildDisguise, disguiseBox } from './prophunt.js';
import { EMOTES, EMOTE_TIME, emoteHand, emoteBubble } from './emotes.js';
import { angLerp } from './util.js';
import { Limb, solveIK } from './rig.js';
import { drawName, animateTag, tagAnim } from './nametags.js';
import { attachCharm, swingCharm } from './charms.js';

const legMat = new THREE.MeshStandardMaterial({ color: '#2b2f36', roughness: 0.9 });
const skinMat = new THREE.MeshStandardMaterial({ color: '#d6a682', roughness: 0.8 });
const bootMat = new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.9 });
const gloveMat = new THREE.MeshStandardMaterial({ color: '#1e1f22', roughness: 0.9 });
const vestMat = new THREE.MeshStandardMaterial({ color: '#3b4030', roughness: 0.85 });
const pouchMat = new THREE.MeshStandardMaterial({ color: '#4a5038', roughness: 0.9 });
const beltMat = new THREE.MeshStandardMaterial({ color: '#23262b', roughness: 0.8 });
const metalMat = new THREE.MeshStandardMaterial({ color: '#8d939a', roughness: 0.35, metalness: 0.6 });
const eyeMat = new THREE.MeshStandardMaterial({ color: '#1b1612', roughness: 0.3 });
const browMat = new THREE.MeshStandardMaterial({ color: '#3b2a1e', roughness: 0.9 });
// Boots: toe forward (-Z) of the ankle. Hands: a mitten with a thumb. (2026-11-27 model remake)
const bootGeo = () => (modelQuality.rounded ? new RoundedBox(0.17, 0.11, 0.3, 2, 0.045) : new THREE.BoxGeometry(0.17, 0.1, 0.3)).translate(0, 0, -0.05);
const handGeo = () => (modelQuality.rounded ? new RoundedBox(0.095, 0.1, 0.11, 2, 0.035) : new THREE.BoxGeometry(0.09, 0.09, 0.1));

const THIGH = 0.46, SHIN = 0.46, UPPER = 0.3, FORE = 0.3;
const HIP_Y = 0.94;

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Vector3(), _e = new THREE.Vector3();
const _pole = new THREE.Vector3(), _q = new THREE.Quaternion(), _axis = new THREE.Vector3(), _hb = new THREE.Vector3();

// Other players are drawn slightly in the past so there are always two snapshots to blend between.
const INTERP_MS = 110, EXTRAP_MS = 120;
// Estimated (local clock − host clock), kept up to date by Game from snapshot timestamps.
export const netClock = { off: 0 };
const YAXIS = new THREE.Vector3(0, 1, 0);
const XAXIS = new THREE.Vector3(1, 0, 0);

function mesh(geo, mat, x, y, z, parent) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  parent.add(m);
  return m;
}

// Staff get a colored role line above their name (see roles.js).
const TAG_ROLES = { owner: ['♛ OWNER', '#ffd23f'], mod: ['🛡 MOD', '#4fc3ff'] };
// style: a name tag style (nametags.js), or null for plain.
function nameTag(name, color, role = null, style = null) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 96;
  const g = c.getContext('2d');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 6;
  g.strokeStyle = 'rgba(0,0,0,0.8)';
  const r = style === 'owner' || (style === 'mod' && role === 'mod') ? null : TAG_ROLES[role]; // the owner's / mods' styles have their own crown / shield
  if (r) {
    g.font = '800 22px Rubik, sans-serif';
    g.strokeText(r[0], 128, 30);
    g.fillStyle = r[1];
    g.fillText(r[0], 128, 30);
  }
  if (style) drawName(g, name, 128, 64, style, color);
  else {
    g.font = '600 30px Rubik, sans-serif';
    g.strokeText(name, 128, 64);
    g.fillStyle = r ? r[1] : color;
    g.fillText(name, 128, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(1.4, 0.525, 1);
  return s;
}

// Another player's avatar, interpolated from host snapshots. Limbs are solved with IK
// every frame from foot targets (walk cycle) and gun hand anchors.
export class RemotePlayer {
  constructor(scene, id, name, color, cos, mods = null) {
    this.id = id;
    this.mods = mods || {}; // their attachments, so their guns look like what they picked
    this.name = name;
    this.color = color;
    this.scene = scene;
    this.pos = new THREE.Vector3(0, -100, 0);
    this.tpos = new THREE.Vector3(0, -100, 0);
    this.prev = new THREE.Vector3();
    this.vel = new THREE.Vector3();
    this.buf = []; // recent snapshots { t (host ms), p, yaw, pitch }
    this.yaw = 0; this.tyaw = 0;
    this.pitch = 0; this.tpitch = 0;
    this.crouch = 0; this.tcrouch = 0;
    this.flags = 0;
    this.alive = false;
    this.hasState = false;
    this.weapon = null;
    this.phase = 0;
    this.stepped = false;
    this.air = 0;
    this.sprint = 0;
    this.reload = 0;
    this.recoil = 0;
    this.swingT = 0; this.swingStyle = 'slash';
    this.throwT = 0;
    this.swapT = 0;
    this.deathT = 0;
    this.fallDir = new THREE.Vector3(0, 0, 1);
    this.deathVel = new THREE.Vector3();
    this.deathTwist = 0;
    this.deathFloor = 0;

    const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
    this.bodyMat = bodyMat;
    this.root = new THREE.Group();
    this.hips = new THREE.Group();
    this.hips.position.y = HIP_Y;
    this.root.add(this.hips);
    mesh(new RoundedBoxGeometry(0.44, 0.22, 0.26, 3, 0.07), legMat, 0, 0, 0, this.hips);
    mesh(new THREE.BoxGeometry(0.46, 0.05, 0.28), beltMat, 0, 0.07, 0, this.hips); // belt
    mesh(new THREE.BoxGeometry(0.08, 0.06, 0.03), metalMat, 0, 0.07, -0.145, this.hips);

    this.spine = new THREE.Group();
    this.spine.position.y = 0.08;
    this.hips.add(this.spine);
    // Shirt in the player's color with a plate carrier over it
    // Chest wider than the waist, shoulders rounded off, a plate carrier with straps over it.
    mesh(new RoundedBoxGeometry(0.42, 0.3, 0.25, 3, 0.08), bodyMat, 0, 0.16, 0, this.spine);
    mesh(new RoundedBoxGeometry(0.52, 0.34, 0.29, 3, 0.1), bodyMat, 0, 0.42, 0, this.spine);
    mesh(new RoundedBoxGeometry(0.46, 0.36, 0.33, 2, 0.05), vestMat, 0, 0.31, 0, this.spine);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.08, 0.06, 0.3), vestMat, s * 0.15, 0.51, 0, this.spine); // straps
    for (let i = -1; i <= 1; i++) {
      mesh(new RoundedBoxGeometry(0.115, 0.13, 0.06, 2, 0.02), pouchMat, i * 0.135, 0.21, -0.18, this.spine);
      mesh(new THREE.BoxGeometry(0.115, 0.03, 0.065), vestMat, i * 0.135, 0.27, -0.182, this.spine); // pouch flaps
    }
    mesh(new RoundedBoxGeometry(0.3, 0.07, 0.04, 2, 0.015), pouchMat, 0, 0.42, -0.178, this.spine);
    mesh(new THREE.BoxGeometry(0.06, 0.035, 0.02), metalMat, 0.12, 0.42, -0.2, this.spine); // radio clip
    mesh(new RoundedBoxGeometry(0.3, 0.3, 0.07, 2, 0.025), pouchMat, 0, 0.3, 0.18, this.spine); // back panel
    for (const s of [-1, 1]) mesh(new RoundedBoxGeometry(0.18, 0.13, 0.25, 3, 0.055), bodyMat, s * 0.27, 0.52, 0, this.spine); // shoulders

    this.neck = new THREE.Group();
    this.neck.position.y = 0.56;
    this.spine.add(this.neck);
    mesh(new RoundedBoxGeometry(0.28, 0.3, 0.28, 3, 0.085), skinMat, 0, 0.15, 0, this.neck);
    // A face (under any face item): eyes, brows, a nose and ears. Face items sit at z -0.14..-0.17 and cover it.
    for (const s of [-1, 1]) {
      mesh(new THREE.SphereGeometry(0.022, 10, 8), eyeMat, s * 0.062, 0.185, -0.132, this.neck).scale.set(1, 1.3, 0.6);
      mesh(new THREE.BoxGeometry(0.06, 0.014, 0.014), browMat, s * 0.062, 0.228, -0.141, this.neck).rotation.z = s * -0.12;
      mesh(new RoundedBoxGeometry(0.035, 0.07, 0.06, 2, 0.015), skinMat, s * 0.145, 0.165, 0.005, this.neck); // ears
    }
    mesh(new RoundedBoxGeometry(0.04, 0.055, 0.04, 2, 0.015), skinMat, 0, 0.14, -0.148, this.neck); // nose
    mesh(new THREE.BoxGeometry(0.06, 0.012, 0.01), browMat, 0, 0.085, -0.139, this.neck); // mouth
    // Hat, hair, face and back items come from cosmetics (see setCosmetics).

    // Aim pivot at shoulder height carries the gun; arms are solved to its anchors.
    this.aim = new THREE.Group();
    this.aim.position.y = 0.5;
    this.spine.add(this.aim);
    this.gunHolder = new THREE.Group();
    this.aim.add(this.gunHolder);
    this.guns = {};

    this.shoulderL = new THREE.Object3D(); this.shoulderL.position.set(-0.29, 0.52, 0); this.spine.add(this.shoulderL);
    this.shoulderR = new THREE.Object3D(); this.shoulderR.position.set(0.29, 0.52, 0); this.spine.add(this.shoulderR);
    this.hipL = new THREE.Object3D(); this.hipL.position.set(-0.13, -0.05, 0); this.hips.add(this.hipL);
    this.hipR = new THREE.Object3D(); this.hipR.position.set(0.13, -0.05, 0); this.hips.add(this.hipR);

    // World-space limbs (parent has identity transform).
    this.limbs = new THREE.Group();
    this.legs = [
      { hip: this.hipL, thigh: new Limb(this.limbs, legMat, 0.2, 0.22), shin: new Limb(this.limbs, legMat, 0.165, 0.18), foot: mesh(bootGeo(), bootMat, 0, 0, 0, this.limbs), side: -1 },
      { hip: this.hipR, thigh: new Limb(this.limbs, legMat, 0.2, 0.22), shin: new Limb(this.limbs, legMat, 0.165, 0.18), foot: mesh(bootGeo(), bootMat, 0, 0, 0, this.limbs), side: 1 },
    ];
    this.armsL = { sh: this.shoulderL, up: new Limb(this.limbs, bodyMat, 0.15), fo: new Limb(this.limbs, bodyMat, 0.13), hand: mesh(handGeo(), gloveMat, 0, 0, 0, this.limbs) };
    this.armsR = { sh: this.shoulderR, up: new Limb(this.limbs, bodyMat, 0.15), fo: new Limb(this.limbs, bodyMat, 0.13), hand: mesh(handGeo(), gloveMat, 0, 0, 0, this.limbs) };

    mergeStatic(this.root); // body parts per bone -> one mesh per material
    // The normal body, hidden while a costume (costumes.js) is on, and the limbs' own materials.
    this.baseParts = [];
    this.root.traverse((o) => { if (o.isMesh) this.baseParts.push(o); });
    this.limbParts = [
      ...this.legs.flatMap((l) => [[l.thigh.mesh, 'leg'], [l.shin.mesh, 'leg'], [l.foot, 'foot']]),
      ...[this.armsL, this.armsR].flatMap((a) => [[a.up.mesh, 'arm'], [a.fo.mesh, 'arm'], [a.hand, 'hand']]),
    ].map(([m, k]) => ({ m, k, base: m.material }));
    this.costumeOff = false;
    this.cos = null;
    this.setCosmetics(cos);

    this.tag = nameTag(name, color, null, this.tagStyle());
    this.tagAnimId = tagAnim(this.tagStyle()) ? this.tagStyle() : null;
    this.tag.position.set(0, 2.15, 0);
    this.root.add(this.tag);

    this.root.visible = this.limbs.visible = false;
    if (!modelQuality.remoteShadows) for (const g of [this.root, this.limbs]) g.traverse((o) => { o.castShadow = false; });
    scene.add(this.root, this.limbs);
  }

  // Their name tag style (nametags.js): plain in team modes, and the owner's only on the verified owner.
  tagStyle() {
    const s = this.cos && this.cos.nametag;
    if (!s || s === 'none' || this.teamLook || !lookOk('nametag', s, this.role)) return null;
    return s;
  }

  // Team/zombie color; ally name tags show through walls. teams: a team mode (tags keep team colors).
  setLook(color, ally, teams = false) {
    if (color === this.lookColor && ally === this.ally && teams === this.teamLook) return;
    this.lookColor = color;
    this.ally = ally;
    this.teamLook = teams;
    this.bodyMat.color.set(color);
    this.rebuildTag();
  }

  // New name and/or staff role (proved to the host mid-lobby, or an impostor renamed).
  setIdentity(name, role) {
    if (name === this.name && role === this.role) return;
    const wasRole = this.role;
    this.name = name;
    this.role = role;
    this.rebuildTag();
    if (wasRole !== role && this.cos && this.cos.costume && !lookOk('costume', this.cos.costume, null)) this.applyCosmetics(); // the owner's / mods' costume shows once verified
    if (wasRole !== role && this.guns && Object.keys(this.guns).length) this.setMods(this.mods); // and their gun skin / wrap / charm
  }

  // Their weapon charm (the owner's crown / the mods' shield only on a verified owner / mod).
  charmId() { const c = (this.cos && this.cos.charm) || 'none'; return lookOk('charm', c, this.role) ? c : 'none'; }

  // Costume to show: none in modes with a forced look (setCostumeOff), and the owner's only on the verified owner.
  costumeId() {
    const c = this.cos && this.cos.costume;
    if (!c || c === 'none' || this.costumeOff || !lookOk('costume', c, this.role)) return null;
    return c;
  }
  setCostumeOff(v) {
    if (!!v === this.costumeOff) return;
    this.costumeOff = !!v;
    if (this.cos) this.applyCosmetics();
  }

  rebuildTag() {
    const ally = this.ally, color = this.lookColor || this.color;
    const old = this.tag;
    const style = this.tagStyle();
    this.tag = nameTag(this.name, color, this.role, style);
    this.tagAnimId = tagAnim(style) ? style : null;
    this.tag.position.copy(old.position); // keeps Big Heads height
    this.tag.material.depthTest = !ally;
    this.tag.renderOrder = ally ? 10 : 0;
    this.root.remove(old);
    old.material.map.dispose();
    old.material.dispose();
    this.root.add(this.tag);
  }

  setCosmetics(c) {
    const cos = c || DEFAULT_COS;
    if (this.cos && JSON.stringify(this.cos) === JSON.stringify(cos)) return;
    const tagWas = this.cos && this.cos.nametag, skinsWas = this.cos && JSON.stringify(this.cos.skins || []);
    this.cos = cos;
    if (skinsWas !== undefined && skinsWas !== JSON.stringify(cos.skins || []) && this.guns) this.setMods(this.mods); // gun skins changed: rebuild the guns
    if (this.tag && tagWas !== cos.nametag) this.rebuildTag();
    this.applyCosmetics();
  }

  // Builds what they wear: hat / hair / face / back items, or a costume instead of the whole body.
  applyCosmetics() {
    const cos = this.cos;
    if (this.guns) for (const g of Object.values(this.guns)) if ((g.userData.charm ? g.userData.charmId : 'none') !== this.charmId()) { attachCharm(g, this.charmId()); g.userData.charmId = this.charmId(); }
    for (const g of [this.cosHead, this.cosBack, this.hatFly && this.hat, ...(this.costumeParts || [])]) {
      if (!g) continue;
      if (g.parent) g.parent.remove(g);
      g.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    }
    this.hatFly = null;
    this.costumeParts = null;
    const cid = this.costumeId(), costume = cid && buildCostume(cid, this.bodyMat);
    for (const m of this.baseParts) m.visible = !costume;
    for (const l of this.limbParts) l.m.material = costume && costume.mats[l.k] ? costume.mats[l.k] : l.base;
    if (costume) {
      for (const [g, bone] of [[costume.hips, this.hips], [costume.spine, this.spine], [costume.head, this.neck]]) {
        mergeStatic(g);
        if (!modelQuality.remoteShadows) g.traverse((o) => { o.castShadow = false; });
        bone.add(g);
      }
      this.costumeParts = [costume.hips, costume.spine, costume.head];
    }
    this.costumeAnim = costume && costume.mats.anim ? costume.mats.anim : null;
    // A costume replaces the hat, hair, face and back items (banner, kill effect, charm and the rest stay).
    const { head, back, hat } = buildCosmetics(costume ? { ...cos, hat: 'none', hair: 'none', face: 'none', back: 'none' } : cos, this.bodyMat);
    this.hat = hat;
    mergeStatic(head);
    mergeStatic(back);
    if (!modelQuality.remoteShadows) for (const g of [head, back]) g.traverse((o) => { o.castShadow = false; });
    this.neck.add(head);
    this.spine.add(back);
    this.cosHead = head;
    this.cosBack = back;
  }

  setWeapon(id) {
    if (id === this.weapon || !WEAPONS[id]) return;
    if (this.weapon && this.guns[this.weapon]) this.guns[this.weapon].visible = false;
    if (!this.guns[id]) {
      // Their skin for this weapon, and their wrap (the owner's own only on the verified owner).
      const sk = skinFor(this.cos && this.cos.skins, id);
      const m = this.mods[id] && !lookOk('wrap', this.mods[id].camo, this.role) ? { ...this.mods[id], camo: 'default' } : this.mods[id];
      const g = flattenGun(buildGun(id, m, sk && lookOk('skin', sk.id, this.role) ? sk.id : null)); // one draw per material (nothing on it moves)
      attachCharm(g, this.charmId());
      g.userData.charmId = this.cos && this.cos.charm;
      g.scale.setScalar(1.25);
      g.traverse((o) => { o.castShadow = false; }); // a gun's shadow is a few pixels, but it cost ~11 shadow draws per player
      this.gunHolder.add(g);
      this.guns[id] = g;
    }
    this.guns[id].visible = true;
    if (this.weapon && this.alive) this.swapT = 1;
    this.weapon = id;
  }

  // They changed attachments: rebuild their guns (the one in hand straight away).
  setMods(mods) {
    this.mods = mods || {};
    for (const g of Object.values(this.guns)) {
      this.gunHolder.remove(g);
      g.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    }
    this.guns = {};
    const cur = this.weapon;
    this.weapon = null;
    if (cur) { this.setWeapon(cur); this.swapT = 0; }
  }

  // a = [x, y, z, yaw, pitch, weapon, crouch, alive, hp, kills, deaths, flags]
  // tm = the host's clock when it sent this snapshot (for smooth interpolation).
  setState(a, tm = 0) {
    const alive = !!a[7];
    this.tpos.set(a[0], a[1], a[2]);
    this.tyaw = a[3];
    this.tpitch = a[4];
    this.tcrouch = a[6] ? 1 : 0;
    this.flags = a[11] || 0;
    this.setWeapon(a[5]);
    // (still "alive" a second after a kill message: they weren't really killed, e.g. infected; stand them back up)
    const jump = !this.alive || !this.hasState || this.deathT > 1 || this.tpos.distanceTo(this.buf.length ? this.buf[this.buf.length - 1].p : this.pos) > 6;
    if (alive && jump) { // spawned / respawned / teleported: no sliding across the map
      this.pos.copy(this.tpos);
      this.prev.copy(this.tpos);
      this.yaw = this.tyaw;
      this.deathT = 0;
      this.root.quaternion.identity();
      this.restoreHat();
      this.buf.length = 0;
    }
    if (tm) {
      const last = this.buf[this.buf.length - 1];
      if (!last || tm > last.t) {
        this.buf.push({ t: tm, p: this.tpos.clone(), yaw: this.tyaw, pitch: this.tpitch });
        if (this.buf.length > 40) this.buf.shift();
      }
    }
    if (!alive && this.alive && this.deathT === 0) this.die(null);
    this.alive = alive;
    this.hasState = true;
  }

  // Shows where the player was INTERP_MS ago (in host time), blending between the two snapshots
  // around that moment. Late, bunched-up or missing packets then don't make anyone jump around.
  interpolate() {
    const b = this.buf;
    const rt = Date.now() - netClock.off - INTERP_MS;
    while (b.length > 2 && b[1].t <= rt) b.shift(); // keep one snapshot before the render time
    const a = b[0], c = b[1];
    if (!c || rt <= a.t) { // only one snapshot, or not caught up to the oldest: hold it
      this.pos.copy(a.p); this.yaw = a.yaw; this.pitch = a.pitch;
      return;
    }
    if (rt <= c.t) {
      const k = (rt - a.t) / (c.t - a.t);
      this.pos.lerpVectors(a.p, c.p, k);
      this.yaw = angLerp(a.yaw, c.yaw, k);
      this.pitch = a.pitch + (c.pitch - a.pitch) * k;
      return;
    }
    // Ran past the newest snapshot (packets late): keep moving a little, then hold.
    const over = Math.min(rt - c.t, EXTRAP_MS) / Math.max(1, c.t - a.t);
    this.pos.lerpVectors(a.p, c.p, 1 + over);
    if (overlap(this.pos.x, this.pos.y + 0.3, this.pos.z, 0.3, 1.3)) this.pos.copy(c.p); // guessing ahead ran into a wall: wait at the last known spot
    this.yaw = c.yaw;
    this.pitch = c.pitch;
  }

  fire() { this.recoil = 1; this.charmKick = 1.4; }
  melee(style) { this.swingT = 1; this.swingStyle = style || 'slash'; }
  throwAnim() { this.throwT = 1; }

  // Fall away from `from` (a world position) if known, thrown harder by big hits (force: ~2 normal,
  // 4–5 shotguns / snipers, 7+ explosives). A headshot also knocks the hat off.
  die(from, head = false, force = 2) {
    if (this.deathT > 0) return;
    this.deathT = 0.001;
    if (from) this.fallDir.set(this.pos.x - from.x, 0, this.pos.z - from.z);
    else this.fallDir.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    if (this.fallDir.lengthSq() < 1e-4) this.fallDir.set(0, 0, 1);
    this.fallDir.normalize();
    // Lying down it reaches ~1.8 m that way: if a wall is in the way, fall the way with the most room instead.
    const room = (x, z) => { const h = raycast(this.pos.x, this.pos.y + 0.5, this.pos.z, x, 0, z, 2); return h ? h.t : 2; };
    if (room(this.fallDir.x, this.fallDir.z) < 1.9) {
      const fx = this.fallDir.x, fz = this.fallDir.z;
      let best = [fx, fz, room(fx, fz)];
      for (const [x, z] of [[fz, -fx], [-fz, fx], [-fx, -fz], [fx * 0.7 + fz * 0.7, fz * 0.7 - fx * 0.7], [fx * 0.7 - fz * 0.7, fz * 0.7 + fx * 0.7]]) {
        const l = Math.hypot(x, z), d = room(x / l, z / l);
        if (d > best[2] + 0.2) best = [x / l, z / l, d];
      }
      this.fallDir.set(best[0], 0, best[1]);
    }
    // Knocked back (and up, for explosions), with a random twist so no two deaths look the same.
    this.deathVel.set(this.fallDir.x * force, force >= 6 ? force * 0.75 : force * 0.25, this.fallDir.z * force);
    this.deathTwist = (Math.random() - 0.5) * (force >= 6 ? 3 : 1.2);
    this.deathFloor = Math.min(this.pos.y, this.groundBelow());
    this.deathSplay = 0.6 + Math.random() * 0.4;
    if (head) this.popHat();
  }

  // The floor under the body (killed in mid-air: jumping, grappling, on a zipline), at most a step above `from`.
  groundBelow(from = this.pos.y) {
    const h = raycast(this.pos.x, from + 0.3, this.pos.z, 0, -1, 0, 60);
    return h ? Math.min(from + 0.3, h.y) : from;
  }

  popHat() {
    const hat = this.hat;
    if (!hat || this.hatFly || !hat.children.length || !hat.parent) return;
    this.scene.attach(hat); // keeps its world transform
    this.hatFly = {
      vel: new THREE.Vector3(this.fallDir.x * 3.2 + (Math.random() - 0.5), 4.2 + Math.random() * 1.5, this.fallDir.z * 3.2 + (Math.random() - 0.5)),
      spin: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 14),
      floor: this.pos.y - 0.2, // the hat's origin sits at the base of the head
      t: 0,
    };
  }

  restoreHat() {
    if (!this.hatFly || !this.hat || !this.cosHead) return;
    this.hatFly = null;
    this.cosHead.add(this.hat);
    this.hat.position.set(0, 0, 0);
    this.hat.rotation.set(0, 0, 0);
    this.hat.scale.set(1, 1, 1);
    this.hat.visible = true;
  }

  updateHat(dt) {
    const f = this.hatFly;
    if (!f || f.t < 0) return;
    f.t += dt;
    const h = this.hat;
    if (h.position.y > f.floor || f.vel.y > 0) {
      f.vel.y -= 16 * dt;
      h.position.addScaledVector(f.vel, dt);
      h.rotation.x += f.spin.x * dt; h.rotation.y += f.spin.y * dt; h.rotation.z += f.spin.z * dt;
      if (h.position.y < f.floor) { h.position.y = f.floor; f.vel.set(0, 0, 0); }
    }
    if (f.t > 4) h.visible = false; // gone with the body
    else h.visible = true;
  }

  update(dt) {
    if (!this.hasState) return;
    if (this.costumeAnim && this.alive) this.costumeAnim(dt, this); // costumes.js (wings, pop-up toast…)
    this.stepped = false;
    this.prev.copy(this.pos);
    if (this.alive && !this.replay && !(this.deathT > 0)) {
      if (this.buf.length) this.interpolate();
      else {
        this.pos.lerp(this.tpos, 1 - Math.exp(-dt * 16));
        this.yaw = angLerp(this.yaw, this.tyaw, 1 - Math.exp(-dt * 20));
        this.pitch += (this.tpitch - this.pitch) * (1 - Math.exp(-dt * 20));
      }
    }
    const k = Math.min(1, dt * 10);
    this.crouch += (this.tcrouch - this.crouch) * Math.min(1, dt * 12);
    this.air += ((this.flags & 4 ? 1 : 0) - this.air) * k;
    this.sprint += ((this.flags & 2 ? 1 : 0) - this.sprint) * k;
    this.reload += ((this.flags & 1 ? 1 : 0) - this.reload) * k;
    this.recoil *= Math.exp(-dt * 14);
    this.swingT = Math.max(0, this.swingT - dt * (this.swingStyle === 'chop' ? 1.4 : 2.6));
    this.throwT = Math.max(0, this.throwT - dt * 1.8);
    this.swapT = Math.max(0, this.swapT - dt * 3);

    this.vel.subVectors(this.pos, this.prev).divideScalar(Math.max(dt, 1e-4));
    const speed = this.deathT > 0 ? 0 : Math.min(9, Math.hypot(this.vel.x, this.vel.z)); // a falling body doesn't run
    if (this.deathT > 0) this.air = 0;
    const moving = Math.min(1, speed / 1.5) * (1 - this.air);
    const lastPhase = this.phase;
    this.phase += dt * (speed * 2.1 + 0.001);
    if (Math.floor(lastPhase / Math.PI) !== Math.floor(this.phase / Math.PI) && moving > 0.5 && this.alive) this.stepped = true;

    // Root (dead bodies fly back, bounce and slide to a stop)
    if (this.deathT > 0 && this.deathT < 3) {
      const v = this.deathVel;
      v.y -= 18 * dt;
      const ox = this.pos.x, oz = this.pos.z;
      this.pos.addScaledVector(v, dt);
      if (overlap(this.pos.x, this.pos.y + 0.6, this.pos.z, 0.25, 0.5)) { this.pos.x = ox; this.pos.z = oz; v.x = 0; v.z = 0; } // hit a wall
      else if (ox !== this.pos.x || oz !== this.pos.z) this.deathFloor = this.groundBelow(Math.max(this.pos.y, this.deathFloor)); // slid off a ledge: fall to the floor below
      if (this.pos.y < this.deathFloor) {
        this.pos.y = this.deathFloor;
        v.y = v.y < -2 ? -v.y * 0.3 : 0;
        v.x *= 0.55; v.z *= 0.55;
      }
      v.x *= Math.exp(-dt * 1.5); v.z *= Math.exp(-dt * 1.5);
    }
    this.root.position.copy(this.pos);
    if (this.deathT > 0) {
      this.deathT += dt;
      const f = Math.min(1, this.deathT / 0.5);
      _axis.crossVectors(YAXIS, this.fallDir).normalize();
      this.root.quaternion.setFromAxisAngle(YAXIS, this.yaw + this.deathTwist * f);
      _q.setFromAxisAngle(_axis, (f * f * (3 - 2 * f)) * Math.PI / 2 * (1 + Math.max(0, Math.sin(Math.min(1, this.deathT / 0.7) * Math.PI)) * 0.08));
      this.root.quaternion.premultiply(_q);
      if (this.deathT > 3) this.root.position.y -= (this.deathT - 3) * 0.6;
    } else {
      this.root.quaternion.setFromAxisAngle(YAXIS, this.yaw);
      if (this.emoteT > 0 && this.emoteId === 'dance') { // dance: twist and bounce
        const t = EMOTE_TIME - this.emoteT;
        this.root.quaternion.multiply(_q.setFromAxisAngle(YAXIS, Math.sin(t * 6) * 0.5));
        this.root.position.y += Math.abs(Math.sin(t * 8)) * 0.08;
      }
      if (this.poseId) { // victory pose (poses.js)
        this.poseT = (this.poseT || 0) + dt;
        const b = this.poseB = poseBody(this.poseId, this.poseT);
        this.root.quaternion.multiply(_q.setFromAxisAngle(YAXIS, b.yaw));
        if (b.pitch) this.root.quaternion.multiply(_q.setFromAxisAngle(XAXIS, b.pitch)); // lying down (push-ups)
        this.root.position.y += b.y;
      }
    }

    // Body: the hips dip on every footstep and sway side to side, the torso counter-rotates
    // against the hips, leans into the run and into strafes, breathes when idle, leans back in
    // the air and squashes on landing; firing kicks the shoulders back a little.
    const wasAir = this.airLast || 0;
    this.airLast = this.air;
    if (wasAir > 0.6 && this.air < 0.4 && this.alive) this.landT = Math.min(1, wasAir);
    this.landT = Math.max(0, (this.landT || 0) - dt * 4);
    this.tBreath = (this.tBreath || 0) + dt;
    const runK = Math.min(1, speed / 7);
    const stepBob = (1 - Math.cos(this.phase * 2)) * 0.022 * moving * (1 + this.sprint * 0.6);
    const dying = this.deathT > 0 ? Math.min(1, this.deathT / 0.4) : 0;
    const land = Math.sin(this.landT * Math.PI) * 0.09;
    // Sideways speed in the body's frame (for leaning into strafes).
    const cyb = Math.cos(this.yaw), syb = Math.sin(this.yaw);
    const side = (this.vel.x * cyb - this.vel.z * syb) / Math.max(1, speed);
    this.lean = (this.lean || 0) + (side * moving - (this.lean || 0)) * Math.min(1, dt * 8);
    this.hips.position.y = HIP_Y - this.crouch * 0.32 - stepBob + this.air * 0.05 - dying * 0.25 - land;
    this.hips.position.x = Math.sin(this.phase) * 0.025 * moving;
    this.hips.rotation.y = Math.sin(this.phase) * 0.12 * moving;
    this.hips.rotation.z = Math.sin(this.phase) * 0.035 * moving;
    this.spine.rotation.x = -this.sprint * 0.25 + this.pitch * 0.2 - this.crouch * 0.15 - runK * 0.08 * moving
      + Math.sin(this.tBreath * 1.7) * 0.015 * (1 - moving) + this.air * 0.1 - land * 0.6 + this.recoil * 0.07;
    this.spine.rotation.y = -Math.sin(this.phase) * 0.1 * moving;
    this.spine.rotation.z = -this.lean * 0.12;
    this.neck.rotation.x = this.pitch * 0.5 + this.sprint * 0.2 + runK * 0.06 * moving;
    this.neck.rotation.y = Math.sin(this.phase) * 0.04 * moving;
    if (this.poseId && this.poseB) { this.spine.rotation.x += this.poseB.bend; this.hips.position.x += this.poseB.hipX; }

    // Gun pose
    const w = WEAPONS[this.weapon] || WEAPONS.ar;
    const melee = w.type === 'melee', thrown = w.type === 'throw';
    const pistol = ['pistol', 'bpistol', 'revolver', 'autorev', 'mpistol', 'microsmg', 'handcannon', 'sawedoff', 'flare'].includes(this.weapon);
    const gh = this.gunHolder;
    if (melee) gh.position.set(0.24, -0.32, -0.32);
    else if (thrown) gh.position.set(0.24, -0.2, -0.3);
    else if (pistol) gh.position.set(0.06, -0.05, -0.48);
    else gh.position.set(0.14, -0.06, -0.36);
    gh.rotation.set(melee ? 0.9 : 0, 0, 0);
    this.aim.rotation.set(this.pitch * (1 - this.sprint * 0.6) - this.sprint * 0.5, this.sprint * 0.5, 0);
    gh.position.z += this.recoil * 0.08;
    gh.rotation.x += this.recoil * 0.25 + this.air * 0.12 - land * 0.8;
    gh.position.y += Math.sin(this.phase * 2) * 0.012 * moving;
    if (this.swapT > 0) { // newly drawn weapon comes up from the hip
      const e = this.swapT * this.swapT;
      gh.position.y -= 0.3 * e; gh.rotation.x -= 0.9 * e;
    }
    if (this.reload > 0.01) { gh.rotation.z += 0.5 * this.reload; gh.rotation.x -= 0.3 * this.reload; gh.position.y -= 0.06 * this.reload; }
    if (this.swingT > 0) {
      const p = 1 - this.swingT;
      if (this.swingStyle === 'chop') {
        const r = Math.sin(Math.min(1, p / 0.45) * Math.PI / 2) * (p < 0.45 ? 1 : 0);
        const c = p >= 0.45 ? Math.sin(Math.min(1, (p - 0.45) / 0.55) * Math.PI) : 0;
        gh.rotation.x += 1.6 * r - 1.2 * c;
        gh.position.y += 0.35 * r;
      } else {
        const s = Math.sin(p * Math.PI);
        gh.rotation.y += 1.4 * s - 0.7;
        gh.position.x -= 0.3 * s;
        gh.position.z -= 0.25 * s;
      }
    }
    if (this.throwT > 0) {
      const p = 1 - this.throwT;
      const wind = p < 0.4 ? Math.sin((p / 0.4) * Math.PI / 2) : Math.max(0, 1 - (p - 0.4) / 0.15);
      const th = p > 0.4 ? Math.sin(Math.min(1, (p - 0.4) / 0.6) * Math.PI) : 0;
      gh.position.y += 0.35 * wind;
      gh.position.z += 0.25 * wind - 0.4 * th;
      gh.rotation.x += 1.2 * wind - 0.8 * th;
    }

    this.root.updateMatrixWorld(true);

    // Legs: foot targets in root space -> world, knees solved with IK.
    const dirX = this.vel.x, dirZ = this.vel.z;
    // Movement direction in root-local space (root faces -Z).
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    let lx = dirX * cy - dirZ * sy, lz = dirX * sy + dirZ * cy;
    const ll = Math.hypot(lx, lz) || 1;
    lx /= ll; lz /= ll;
    const stride = Math.min(0.46, speed * 0.075) * moving * (1 - this.crouch * 0.35);
    const lift = Math.min(0.26, speed * 0.045) * moving * (1 + this.sprint * 0.3);
    for (const leg of this.legs) {
      const ph = this.phase + (leg.side > 0 ? Math.PI : 0);
      const fx = leg.side * (0.13 + this.crouch * 0.08), fz = -this.crouch * 0.12;
      const sw = Math.sin(ph) * stride;
      let ty = Math.max(0, Math.cos(ph)) * lift + 0.06;
      let tx = fx + lx * sw, tz = fz + lz * sw;
      if (this.air > 0.01) { ty += this.air * (leg.side > 0 ? 0.35 : 0.2); tz += this.air * (leg.side > 0 ? -0.15 : 0.12); }
      if (this.poseId && this.poseB && this.poseB.foot) { tx += this.poseB.foot[0]; ty += this.poseB.foot[1]; tz += this.poseB.foot[2]; } // e.g. sitting (poses.js)
      if (this.deathT > 0) { ty += dying * 0.2; tx += leg.side * dying * 0.22 * (this.deathSplay || 1); tz += dying * (leg.side > 0 ? 0.15 : -0.1); }
      this.root.localToWorld(_b.set(tx, ty, tz));
      leg.hip.getWorldPosition(_a);
      // Knee points forward (root -Z).
      _pole.set(0, 0, -1).applyQuaternion(this.root.quaternion);
      solveIK(_a, _b, THIGH, SHIN, _pole, _m, _e);
      leg.thigh.set(_a, _m);
      leg.shin.set(_m, _e);
      leg.foot.position.copy(_e);
      leg.foot.position.y -= 0.02;
      leg.foot.quaternion.copy(this.root.quaternion);
      if (moving > 0.05 && this.alive) leg.foot.quaternion.multiply(_q.setFromAxisAngle(XAXIS, -Math.sin(ph) * 0.35 * moving)); // toe up as the foot swings forward
    }

    // Arms: right hand on the grip, left hand on the fore anchor (or relaxed at the side).
    const gun = this.guns[this.weapon];
    const parts = gun ? gun.userData.parts : {};
    const flop = this.deathT > 0 ? Math.min(1, this.deathT / 0.45) : 0;
    if (flop) this.root.localToWorld(_b.set(0.62 * (this.deathSplay || 1), 1.05 - flop * 0.15, 0.1));
    else if (gun) gun.localToWorld(_b.set(0, -0.02, 0.03)); else this.root.localToWorld(_b.set(0.3, 0.9, -0.2));
    this.emoteArm(1);
    this.placeArm(this.armsR, _b, 1);
    if (flop) this.root.localToWorld(_b.set(-0.6 * (this.deathSplay || 1), 1.15 - flop * 0.2, -0.05));
    else if (parts.fore && !this.reload) parts.fore.getWorldPosition(_b);
    else if (gun && this.reload > 0.01) gun.localToWorld(_b.set(0, -0.15 - Math.abs(Math.sin(this.phase * 2 + performance.now() / 300)) * 0.05, -0.1));
    else this.root.localToWorld(_b.set(-0.33, 0.78 - this.crouch * 0.3, -0.05 + Math.sin(this.phase) * 0.12 * moving));
    this.emoteArm(-1);
    this.placeArm(this.armsL, _b, -1);
    this.updateEmote(dt);

    const vis = this.deathT > 0 ? this.deathT < 4 : this.alive;
    this.root.visible = this.limbs.visible = vis;
    this.tag.visible = this.alive && this.deathT === 0;
    this.posed = this.alive && this.deathT === 0;
    if (this.disguise) {
      this.root.visible = this.limbs.visible = false;
      if (this.propMesh) { this.propMesh.visible = this.alive; this.propMesh.position.copy(this.pos); this.propMesh.rotation.y = this.root.rotation.y; }
    }
    this.updateHat(dt);
    if (this.tagAnimId && this.tag.visible) animateTag(this.tag, this.tagAnimId, performance.now() / 1000);
    const cg = this.weapon && this.guns[this.weapon];
    if (cg && cg.userData.charm && this.root.visible) { swingCharm(cg.userData.charm, dt, Math.sin(this.phase * 2) * 0.05, this.charmKick || 0); this.charmKick = 0; }
  }

  // Emotes (emotes.js): wave, dance, salute or laugh, with an emoji over the head.
  emote(id) {
    const e = EMOTES.find((x) => x.id === id);
    if (!e || !this.alive) return;
    this.emoteId = id;
    this.emoteT = EMOTE_TIME;
    if (this.bubble) this.scene.remove(this.bubble);
    this.bubble = emoteBubble(e.icon);
    this.scene.add(this.bubble);
  }

  emoteArm(side) {
    if (this.poseId && this.alive) { const h = poseHand(this.poseId, side, this.poseT || 0); if (h) this.root.localToWorld(_b.set(h[0], h[1], h[2])); return; }
    if (!(this.emoteT > 0) || !this.alive || this.disguise) return;
    const h = emoteHand(this.emoteId, side, EMOTE_TIME - this.emoteT);
    if (h) this.root.localToWorld(_b.set(h[0], h[1] - this.crouch * 0.3, h[2]));
  }

  updateEmote(dt) {
    if (!(this.emoteT > 0)) return;
    this.emoteT -= dt;
    if (this.emoteT <= 0 || !this.alive) { this.emoteT = 0; if (this.bubble) { this.scene.remove(this.bubble); this.bubble = null; } return; }
    if (this.bubble) {
      this.bubble.position.set(this.pos.x, this.pos.y + 2.45 - this.crouch * 0.3 + Math.sin((EMOTE_TIME - this.emoteT) * 4) * 0.04, this.pos.z);
      this.bubble.material.opacity = Math.min(1, this.emoteT * 3);
    }
  }

  placeArm(arm, hand, side) {
    arm.sh.getWorldPosition(_a);
    _pole.set(side * 0.6, -1, 0.4).applyQuaternion(this.root.quaternion);
    solveIK(_a, hand, UPPER, FORE, _pole, _m, _e);
    arm.up.set(_a, _m);
    arm.fo.set(_m, _e);
    arm.hand.position.copy(_e);
    arm.hand.quaternion.copy(this.root.quaternion);
  }

  // Victory pose (poses.js) on the end-of-match stage: hands free, no gun.
  setPose(id) {
    this.poseId = id || null;
    this.poseT = 0;
    this.gunHolder.visible = !id;
    if (this.poseProp) { this.poseProp.parent.remove(this.poseProp); this.poseProp = null; }
    const p = id && poseProp(id); // a guitar, a throne… (poses.js)
    if (p) { (p.bone === 'spine' ? this.spine : this.root).add(p.g); this.poseProp = p.g; }
  }

  // Big Heads mode: a giant head (and matching hitbox), name tag lifted above it.
  setBigHead(v) {
    if (this.bigHead === v) return;
    this.bigHead = v;
    this.neck.scale.setScalar(v ? 2.2 : 1);
    this.tag.position.y = v ? 2.75 : 2.15;
  }

  // Head box follows the model's actual head (crouching, leaning while sprinting, looking up or
  // down), so what you see is what you hit. It's checked first so headshots win on overlap.
  // Prop Hunt: drawn (and hit) as a prop instead of a person.
  setDisguise(kind) {
    if (kind === (this.disguise || null)) return;
    if (this.propMesh) { this.scene.remove(this.propMesh); this.propMesh = null; }
    this.disguise = kind || null;
    if (kind) { this.propMesh = buildDisguise(kind); this.scene.add(this.propMesh); }
  }

  hitboxes() {
    if (this.disguise) return [disguiseBox(this.disguise, this.pos)];
    const p = this.pos, c = this.headPos(_hb);
    const big = this.bigHead;
    const hw = big ? 0.42 : 0.19, lo = big ? 0.36 : 0.17, hi = big ? 0.44 : 0.21;
    return [
      { head: true, x0: c.x - hw, y0: c.y - lo, z0: c.z - hw, x1: c.x + hw, y1: c.y + hi, z1: c.z + hw },
      { head: false, x0: p.x - 0.36, y0: p.y, z0: p.z - 0.36, x1: p.x + 0.36, y1: Math.max(p.y + 0.6, c.y - lo), z1: p.z + 0.36 },
    ];
  }

  center(out) { return out.set(this.pos.x, this.pos.y + 0.9 * (1 - this.crouch * 0.2), this.pos.z); }
  // Center of the head: from the posed skeleton when we have one (head mesh sits 0.15 above the neck joint).
  headPos(out) {
    if (this.posed) return this.neck.localToWorld(out.set(0, 0.15, 0));
    return out.set(this.pos.x, this.pos.y + (this.bigHead ? 1.91 : 1.73) - this.crouch * 0.32, this.pos.z);
  }

  dispose() {
    this.scene.remove(this.root, this.limbs);
    if (this.propMesh) this.scene.remove(this.propMesh);
    if (this.bubble) this.scene.remove(this.bubble);
    if (this.hatFly && this.hat) this.scene.remove(this.hat);
    // Free their GPU buffers (merged body, guns, cosmetics, name tag): they used to stay in video memory
    // for the rest of the session, a few hundred per match. A geometry or texture that turns out to be
    // shared is simply uploaded again the next time it's drawn. Materials stay (their shaders are shared).
    const seen = new Set();
    for (const g of [this.root, this.limbs, this.propMesh, this.bubble, this.hat]) {
      if (g) g.traverse((o) => { if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); } });
    }
    if (this.tag && this.tag.material && this.tag.material.map) this.tag.material.map.dispose();
  }
}
