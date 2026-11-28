import { cardHtml, paintCard, myCard, setMyCard, CARD_STATS } from './playercard.js';
import { ACHIEVEMENTS, achievements } from './achievements.js';
import { opts, setOpt, resetOpts, onOpts } from './settings.js';
import { styleCrosshair } from './hud.js';
import { HIT_SOUNDS, KILL_SOUNDS, hitSound, killSound, setFeedbackSounds, initAudio } from './audio.js';
import { openUpdates, closeUpdates } from './changelog.js';
import { ACTIONS, binds, setBind, resetBinds, keyName, mouseCode } from './binds.js';
import { store, esc } from './util.js';
import { openMic, listMics } from './voice.js';
import { bannerOf, bannerHtml } from './banners.js';
import { COVERING } from './cosmetics.js';
import * as THREE from 'three';
import { CAMOS, camoOf, camoSwatch } from './camos.js';
import { buildGun } from './models.js';
import { WEAPONS } from './weapons.js';
import { CB_MODES } from './access.js';
import { PAD_ACTIONS, padButton, setPadButton, resetPadButtons, buttonName, padStyle, padInput } from './gamepad.js';
import { hasMods, cleanMods } from './mods.js';
import { COSMETICS, SLOT_LABELS, ICON_SLOTS, HAIR_COLORS, isOwned, priceOf, buy, getTokens, getCos, setCos, ownsWrap, buyWrap, wearSkin } from './missions.js';
import { SKIN_ITEMS, skinFor } from './gunskins.js';

const $ = (id) => document.getElementById(id);
const pct = (v) => Math.round(v * 100) + '%';
const mul = (v) => Number(v).toFixed(2) + '×';
const deg = (v) => v + '°';

const CROSS_COLORS = ['#ffffff', '#4dff9a', '#36e0ff', '#ffe14d', '#ff4d4d', '#ff4dff'];
const CROSS_STYLES = [{ id: 'cross', name: 'Cross' }, { id: 'tee', name: 'T' }, { id: 'circle', name: 'Circle' }, { id: 'dot', name: 'Dot only' }];
const px = (v) => `${v} px`;

// Tabs of controls. `only` hides a row on the other kind of device.
const TABS = [
  { name: 'Controls', rows: [
    { key: 'sens', label: 'Mouse sensitivity', type: 'range', min: 0.1, max: 4, step: 0.05, fmt: mul, only: 'desktop' },
    { key: 'touchSens', label: 'Look sensitivity', type: 'range', min: 0.3, max: 3, step: 0.05, fmt: mul, only: 'mobile' },
    { key: 'adsSens', label: 'Aiming sensitivity', hint: 'Multiplier while aiming down sights', type: 'range', min: 0.2, max: 1.5, step: 0.05, fmt: mul },
    { key: 'aimAssist', label: 'Aim assist', hint: 'Slows your aim on enemies, tracks them while you shoot or aim, and snaps a little when you aim', type: 'check', only: 'mobile' },
    { key: 'aimAssistStrength', label: 'Aim assist strength', type: 'range', min: 0.1, max: 1, step: 0.05, fmt: pct, only: 'mobile' },
    { key: 'invertY', label: 'Invert look up / down', type: 'check' },
    { key: 'aimToggle', label: 'Toggle aim with right mouse', hint: 'Click once to aim, again to stop (instead of holding)', type: 'check', only: 'desktop' },
    { special: 'keybinds', only: 'desktop' },
    { special: 'tutorial' },
  ] },
  { name: 'Controller', rows: [
    { special: 'padinfo' },
    { key: 'padSens', label: 'Look sensitivity', type: 'range', min: 0.2, max: 3, step: 0.05, fmt: mul },
    { key: 'adsSens', label: 'Aiming sensitivity', hint: 'Multiplier while aiming down sights (shared with mouse / touch)', type: 'range', min: 0.2, max: 1.5, step: 0.05, fmt: mul },
    { key: 'padInvertY', label: 'Invert look up / down', type: 'check' },
    { key: 'padDeadzone', label: 'Stick dead zone', hint: 'Raise it if your view drifts on its own', type: 'range', min: 0.04, max: 0.35, step: 0.01, fmt: pct },
    { key: 'aimAssist', label: 'Aim assist', hint: 'Slows your aim on enemies and helps track them while you shoot or aim (controller and touch)', type: 'check' },
    { key: 'aimAssistStrength', label: 'Aim assist strength', type: 'range', min: 0.1, max: 1, step: 0.05, fmt: pct },
    { key: 'padCrouchToggle', label: 'Crouch toggles', hint: 'Off: hold the crouch button to stay crouched', type: 'check' },
    { key: 'padAutoSprint', label: 'Auto-sprint', hint: 'Sprint whenever the left stick is pushed all the way forward', type: 'check' },
    { key: 'padVibration', label: 'Vibration', hint: 'When you get hit and when you fire (if your controller and browser support it)', type: 'check' },
    { special: 'padmap' },
  ] },
  { name: 'Video', rows: [
    { key: 'fov', label: 'Field of view', type: 'range', min: 60, max: 110, step: 1, fmt: deg },
    { key: 'vmFov', label: 'Weapon field of view', hint: 'How large your gun and arms look', type: 'range', min: 50, max: 90, step: 1, fmt: deg },
    { key: 'bobbing', label: 'View bobbing', type: 'range', min: 0, max: 1.5, step: 0.05, fmt: pct },
    { special: 'graphics' },
    { key: 'autoRes', label: 'Auto resolution', hint: 'Lowers the resolution a little when the game slows down, so it stays smooth', type: 'check' },
    { key: 'blood', label: 'Blood effects', hint: 'Off: hits and kills show grey sparks instead of red blood', type: 'check' },
    { key: 'costumes', label: 'Show other players\' costumes', hint: 'Off: everyone looks like a normal soldier to you', type: 'check' },
    { key: 'showFps', label: 'Show FPS counter', type: 'check' },
    { key: 'partyInvites', label: 'Party invites from', hint: 'Who can invite you to their party', type: 'choice', options: [{ id: 'all', name: 'Everyone' }, { id: 'friends', name: 'Friends only' }] },
    { key: 'partyFollow', label: 'Follow my party leader', hint: 'In a party, join the leader\'s match automatically when they start or join one', type: 'check' },
    { key: 'weatherFx', label: 'Weather effects', hint: 'Rain and lightning flashes. Off keeps only the fog and darker light', type: 'check' },
  ] },
  { name: 'HUD & Audio', rows: [
    { special: 'timezone' },
    { key: 'volume', label: 'Volume', type: 'range', min: 0, max: 1, step: 0.05, fmt: pct },
    { key: 'hitSound', label: 'Hit sound', hint: 'Plays when your shot lands (a brighter version for headshots)', type: 'choice', options: HIT_SOUNDS, preview: 'hit' },
    { key: 'killSound', label: 'Kill sound', type: 'choice', options: KILL_SOUNDS, preview: 'kill' },
    { key: 'showChat', label: 'Show party chat', hint: 'Turn off to hide all chat messages', type: 'check' },
    { special: 'mic' },
    { key: 'voiceVolume', label: 'Voice chat volume', type: 'range', min: 0, max: 1, step: 0.05, fmt: pct },
    { key: 'voicePtt', label: 'Push to talk', hint: 'Only send your voice while holding V (otherwise your mic is open while you\'re in voice)', type: 'check' },
    { key: 'streamer', label: 'Streamer mode', hint: 'For streaming or recording: hides server codes (also in the address bar) and shows other players as Player 1, Player 2… Bots keep their names. Names change from your next match', type: 'check' },
    { key: 'minimap', label: 'Minimap', hint: 'Shows the map, teammates, objectives and enemies who fire unsuppressed', type: 'check' },
    { key: 'hudScale', label: 'HUD size', type: 'range', min: 0.75, max: 1.3, step: 0.05, fmt: mul },
    { special: 'crosshair' },
    { key: 'crossStyle', label: 'Crosshair shape', type: 'choice', options: CROSS_STYLES },
    { key: 'crossColor', label: 'Crosshair color', type: 'swatch', options: CROSS_COLORS },
    { key: 'crossSize', label: 'Crosshair size', type: 'range', min: 0.6, max: 2, step: 0.05, fmt: mul },
    { key: 'crossLen', label: 'Line length', type: 'range', min: 2, max: 16, step: 1, fmt: px },
    { key: 'crossThick', label: 'Line thickness', type: 'range', min: 1, max: 5, step: 1, fmt: px },
    { key: 'crossGap', label: 'Gap', hint: 'Space between the center and the lines', type: 'range', min: 0, max: 14, step: 1, fmt: px },
    { key: 'crossDot', label: 'Crosshair center dot', type: 'check' },
    { key: 'crossOutline', label: 'Crosshair outline', hint: 'A thin dark edge so it shows on bright walls', type: 'check' },
    { key: 'crossDynamic', label: 'Crosshair spreads', hint: 'Opens up while moving and jumping to show your real accuracy', type: 'check' },
  ] },
  { name: 'Accessibility', rows: [
    { key: 'colorblind', label: 'Colorblind mode', hint: 'Changes team, zombie and health bar colors so they are easier to tell apart', type: 'choice', options: CB_MODES },
    { key: 'captions', label: 'Sound captions', hint: 'Shows footsteps, gunfire, reloads and explosions on screen, with an arrow pointing where they came from', type: 'check' },
    { key: 'captionSize', label: 'Caption size', type: 'range', min: 0.8, max: 1.6, step: 0.05, fmt: mul },
    { key: 'blood', label: 'Blood effects', type: 'check' },
  ] },
  { name: 'Mobile', rows: [
    { special: 'uimode' },
    { special: 'layout' },
    { key: 'btnScale', label: 'Button size', type: 'range', min: 0.7, max: 1.5, step: 0.05, fmt: mul },
    { key: 'btnOpacity', label: 'Button opacity', type: 'range', min: 0.25, max: 1, step: 0.05, fmt: pct },
  ] },
];

export class SettingsUI {
  // game: for graphics changes; editLayout(done): opens the touch layout editor.
  // onCos(cos): called when the player equips a cosmetic (to tell the lobby).
  constructor({ game, mobile, uiMode, uiFromUrl, editLayout, getColor, getName, onCos, getMods, onMods }) {
    this.game = game;
    this.mobile = mobile;
    this.uiMode = uiMode; // the mode actually in use right now
    this.uiFromUrl = uiFromUrl;
    this.editLayout = editLayout;
    this.getColor = getColor;
    this.getName = getName || (() => 'Player');
    this.onCos = onCos;
    this.getMods = getMods || (() => ({}));
    this.onMods = onMods || (() => {});
    this.tab = 0;
    this.onClose = null;
    $('set-close').onclick = () => this.close();
    onOpts((o) => { // keep the crosshair preview live while sliders move
      const xh = document.querySelector('#set-body .cross-prev .xh');
      if (xh) { styleCrosshair(xh, o); xh.style.setProperty('--gap', (o.crossGap ?? 4) + 'px'); }
    });
    $('set-updates').onclick = () => openUpdates();
    $('chl-close').onclick = () => closeUpdates();
    $('set-reset').onclick = () => {
      if (!confirm('Reset every setting (including your button layout) to the defaults?')) return;
      resetOpts();
      this.render();
    };
  }

  open(tab = null) {
    if (tab != null) this.tab = TABS.findIndex((t) => t.name === tab);
    this.tryOn = null;
    $('settings').classList.remove('hidden');
    this.render();
  }

  close() {
    $('settings').classList.add('hidden');
    if (this.onClose) this.onClose();
  }

  render() {
    $('set-tabs').innerHTML = TABS.map((t, i) => `<button class="${i === this.tab ? 'sel' : ''}" data-i="${i}">${t.name}</button>`).join('');
    $('set-tabs').querySelectorAll('button').forEach((b) => { b.onclick = () => { this.tab = Number(b.dataset.i); this.render(); }; });
    const body = $('set-body');
    body.innerHTML = '';
    for (const r of TABS[this.tab].rows) {
      if (r.only && (r.only === 'mobile') !== this.mobile) continue;
      body.appendChild(r.special ? this.special(r.special) : this.row(r));
    }
  }

  row(r) {
    const el = document.createElement('div');
    el.className = 'set-row';
    const hint = r.hint ? `<small>${r.hint}</small>` : '';
    if (r.type === 'check') {
      el.innerHTML = `<label class="check"><input type="checkbox" ${opts[r.key] ? 'checked' : ''}> <span>${r.label}${hint}</span></label>`;
      el.querySelector('input').onchange = (e) => setOpt(r.key, e.target.checked);
    } else if (r.type === 'range') {
      el.innerHTML = `<div class="set-label">${r.label}${hint}</div><input type="range" min="${r.min}" max="${r.max}" step="${r.step}" value="${opts[r.key]}"><output>${r.fmt(opts[r.key])}</output>`;
      const input = el.querySelector('input'), out = el.querySelector('output');
      input.oninput = () => { const v = Number(input.value); out.textContent = r.fmt(v); setOpt(r.key, v); };
    } else if (r.type === 'choice') {
      el.innerHTML = `<div class="set-label">${r.label}${hint}</div><div class="seg set-choice">${r.options.map((o) => `<button data-v="${o.id}" class="${opts[r.key] === o.id ? 'sel' : ''}" ${o.hint ? `title="${o.hint}"` : ''}>${o.name}</button>`).join('')}</div>`;
      el.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => {
        setOpt(r.key, b.dataset.v);
        if (r.preview) { initAudio(); setFeedbackSounds(opts.hitSound, opts.killSound); (r.preview === 'hit' ? hitSound : killSound)(false, 0.9); } // hear it
        this.render();
      }; });
    } else if (r.type === 'swatch') {
      el.innerHTML = `<div class="set-label">${r.label}</div><div class="swatches">${r.options.map((c) => `<button style="background:${c}" class="${opts[r.key] === c ? 'sel' : ''}" data-c="${c}" title="${c}"></button>`).join('')}</div>`;
      el.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { setOpt(r.key, b.dataset.c); this.render(); }; });
    }
    return el;
  }

  // ---------- Weapon wraps (Customize) ----------
  // Pick a gun, preview any wrap on it in 3D, buy premium ones with tokens, and apply it to that
  // gun or to every gun. Wraps are looks only and are saved with the gun's attachments.
  wrapsView(rerender) {
    const guns = Object.keys(WEAPONS).filter(hasMods).sort((a, b) => WEAPONS[a].name.localeCompare(WEAPONS[b].name));
    if (!guns.includes(this.wrapGun)) this.wrapGun = guns.includes('ar') ? 'ar' : guns[0];
    const mods = this.getMods();
    const cur = (mods[this.wrapGun] && mods[this.wrapGun].camo) || 'default';
    if (!this.wrapTry || !CAMOS.some((c) => c.id === this.wrapTry)) this.wrapTry = cur;
    const pick = camoOf(this.wrapTry), have = ownsWrap(pick.id), tokens = getTokens();
    const box = document.createElement('div');
    box.className = 'cz-wraps';
    const gunOpts = guns.map((id) => {
      const w = mods[id] && mods[id].camo;
      return `<option value="${id}" ${id === this.wrapGun ? 'selected' : ''}>${esc(WEAPONS[id].name)}${w ? ' · ' + esc(camoOf(w).name) : ''}</option>`;
    }).join('');
    const grid = CAMOS.map((c) => {
      const own = ownsWrap(c.id);
      return `<button class="${c.id === this.wrapTry ? 'trying' : ''} ${c.id === cur ? 'sel' : ''} ${own ? '' : 'locked'}" data-wrap="${c.id}" title="${esc(c.name)}"><i style="background:${camoSwatch(c)}"></i><span>${esc(c.name)}</span>${own ? '' : c.reward ? '<small>🔒 Earn</small>' : `<small>🪙 ${c.price}</small>`}</button>`;
    }).join('');
    let actions;
    if (have) actions = `<button class="primary" data-act="one" ${pick.id === cur ? 'disabled' : ''}>Apply to ${esc(WEAPONS[this.wrapGun].name)}</button><button data-act="all">Apply to all guns</button>`;
    else if (pick.reward) actions = `<span class="wr-need">🔒 ${esc(pick.name)} can't be bought. Earn it: ${esc(pick.how)}.</span>`;
    else if (tokens >= pick.price) actions = `<button class="primary" data-act="buy">Buy ${esc(pick.name)} · 🪙 ${pick.price}</button>`;
    else actions = `<span class="wr-need">${esc(pick.name)} costs 🪙 ${pick.price}. You need ${pick.price - tokens} more: play matches to earn tokens.</span>`;
    box.innerHTML = `<div class="set-label">Weapon wraps<small>Looks only: wraps never change stats. Other players see them.</small></div>
      <div class="wr-body">
        <div class="wr-preview"><div class="wr-canvas"></div><select class="wr-gun">${gunOpts}</select></div>
        <div class="wr-side"><div class="wr-grid">${grid}</div><div class="wr-actions">${actions}</div></div>
      </div>`;
    box.querySelector('.wr-canvas').appendChild(this.wrapCanvas());
    this.showWrap(this.wrapGun, this.wrapTry);
    box.querySelector('.wr-gun').onchange = (e) => { this.wrapGun = e.target.value; this.wrapTry = null; rerender(); };
    box.querySelectorAll('[data-wrap]').forEach((b) => { b.onclick = () => { this.wrapTry = b.dataset.wrap; rerender(); }; });
    const save = (ids) => {
      const m = { ...this.getMods() };
      for (const id of ids) {
        const g = cleanMods(id, m[id]);
        if (pick.id === 'default') delete g.camo; else g.camo = pick.id;
        m[id] = g;
      }
      this.onMods(m);
      rerender();
    };
    box.querySelectorAll('[data-act]').forEach((b) => {
      b.onclick = () => {
        if (b.dataset.act === 'buy') { if (buyWrap(pick.id)) save([this.wrapGun]); }
        else if (b.dataset.act === 'one') save([this.wrapGun]);
        else if (confirm(`Put ${pick.name} on every gun?`)) save(guns);
      };
    });
    return box;
  }

  // ---------- Gun skins (Character) ----------
  // A weapon's whole model (gunskins.js): pick one, see it turning in 3D (with that gun's wrap),
  // buy it or put it on. One skin per weapon; "Normal" takes it off.
  skinsView(rerender) {
    const cos = getCos(), skins = SKIN_ITEMS.filter((s) => s.gun);
    if (!skins.some((s) => s.id === this.skinTry)) this.skinTry = (skins.find((s) => cos.skins.includes(s.id)) || skins[0]).id;
    const pick = skins.find((s) => s.id === this.skinTry), have = isOwned('skin', pick.id), on = cos.skins.includes(pick.id), tokens = getTokens();
    const guns = [...new Set(skins.map((s) => s.gun))];
    const box = document.createElement('div');
    box.className = 'cz-wraps cz-skins';
    let actions;
    if (on) actions = `<span class="cz-tag on">On your ${esc(WEAPONS[pick.gun].name)}</span><button data-skin-off>Back to the normal ${esc(WEAPONS[pick.gun].name)}</button>`;
    else if (have) actions = `<button class="primary" data-skin-on>Use on ${esc(WEAPONS[pick.gun].name)}</button>`;
    else if (pick.reward) actions = `<span class="wr-need">🔒 ${esc(pick.name)} can't be bought. ${esc(pick.how)}.</span>`;
    else if (tokens >= pick.price) actions = `<button class="primary" data-skin-buy>Buy & use · 🪙 ${pick.price}</button>`;
    else actions = `<span class="wr-need">${esc(pick.name)} costs 🪙 ${pick.price}. You need ${pick.price - tokens} more: play matches to earn tokens.</span>`;
    box.innerHTML = `<div class="set-label">Gun skins<small>A whole new look for one weapon. Looks only: damage, speed and accuracy never change. Other players see it. Skins keep their own colors (wraps don't change them).</small></div>
      <div class="wr-body">
        <div class="wr-preview"><div class="wr-canvas"></div><p class="note">${esc(pick.desc || '')}</p></div>
        <div class="wr-side">${guns.map((g) => `<div class="sk-gun"><b>${esc(WEAPONS[g].name)}</b><div class="cz-grid cz-icon-grid">${skins.filter((s) => s.gun === g).map((s) => {
          const own = isOwned('skin', s.id), worn = cos.skins.includes(s.id);
          const tag = worn ? '<em class="cz-tag on">Using</em>' : own ? '<em class="cz-tag">Owned</em>' : s.owner ? '<em class="cz-tag lock">👑 Owner only</em>' : s.staff ? '<em class="cz-tag lock">🛡 Mods only</em>' : s.reward ? '<em class="cz-tag lock">🔒 Giveaway</em>' : `<em class="cz-tag price">🪙 ${s.price}</em>`;
          return `<button class="cz-card cz-icon-card ${s.id === this.skinTry ? 'trying' : ''} ${worn ? 'sel' : ''} ${own ? '' : 'locked'}" data-skin="${s.id}"><span class="cz-icon">${s.icon}</span><b>${esc(s.name)}</b>${tag}</button>`;
        }).join('')}</div></div>`).join('')}
        <div class="wr-actions">${actions}</div></div>
      </div>`;
    box.querySelector('.wr-canvas').appendChild(this.wrapCanvas());
    const camo = (this.getMods()[pick.gun] || {}).camo || 'default';
    this.showWrap(pick.gun, camo, pick.id);
    box.querySelectorAll('[data-skin]').forEach((b) => { b.onclick = () => { this.skinTry = b.dataset.skin; rerender(); }; });
    const use = (next) => { setCos(next); if (this.onCos) this.onCos(next); rerender(); };
    const onB = box.querySelector('[data-skin-on]'); if (onB) onB.onclick = () => use(wearSkin(getCos(), pick.id));
    const offB = box.querySelector('[data-skin-off]'); if (offB) offB.onclick = () => use(wearSkin(getCos(), null, pick.gun));
    const buyB = box.querySelector('[data-skin-buy]'); if (buyB) buyB.onclick = () => { if (buy('skin', pick.id)) use(wearSkin(getCos(), pick.id)); };
    return box;
  }

  // One small 3D view, reused: a slowly turning gun.
  wrapCanvas() {
    if (!this.wr) {
      const canvas = document.createElement('canvas');
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(2, devicePixelRatio));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight('#ffffff', '#40434a', 2.2));
      const key = new THREE.DirectionalLight('#fff4e0', 2.2);
      key.position.set(2, 3, 2);
      const rim = new THREE.DirectionalLight('#9fd0ff', 1.4);
      rim.position.set(-3, 1, -2);
      scene.add(key, rim);
      const camera = new THREE.PerspectiveCamera(30, 2, 0.05, 20);
      camera.position.set(0, 0.25, 2.1);
      camera.lookAt(0, 0, 0);
      const pivot = new THREE.Group();
      scene.add(pivot);
      this.wr = { canvas, renderer, scene, camera, pivot, gun: null, key: '', raf: 0 };
      const loop = () => {
        if (!canvas.isConnected) { this.wr.raf = 0; return; }
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (w && canvas.width !== Math.round(w * renderer.getPixelRatio())) {
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        }
        pivot.rotation.y += 0.008;
        renderer.render(scene, camera);
        this.wr.raf = requestAnimationFrame(loop);
      };
      this.wr.start = () => { if (!this.wr.raf) this.wr.raf = requestAnimationFrame(loop); };
    }
    setTimeout(() => this.wr.start(), 0);
    return this.wr.canvas;
  }

  showWrap(gunId, camo, skin = null) {
    const wr = this.wr, key = gunId + ':' + camo + ':' + (skin || skinFor(getCos().skins, gunId)?.id || '');
    if (!wr || wr.key === key) return;
    wr.key = key;
    if (wr.gun) { wr.pivot.remove(wr.gun); wr.gun.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    const worn = skinFor(getCos().skins, gunId);
    const g = buildGun(gunId, { ...(this.getMods()[gunId] || {}), camo }, skin || (worn ? worn.id : null)); // wraps preview on your skin too
    // Center it and scale it to fit the view.
    const bb = new THREE.Box3().setFromObject(g), size = bb.getSize(new THREE.Vector3()), mid = bb.getCenter(new THREE.Vector3());
    g.position.sub(mid);
    const holder = new THREE.Group();
    holder.add(g);
    holder.scale.setScalar(1.3 / Math.max(size.x, size.y, size.z, 0.01));
    holder.rotation.y = Math.PI / 2;
    wr.pivot.add(holder);
    wr.gun = holder;
  }

  // ctx lets the main menu host these views: rerender() after a change.
  special(kind, ctx = {}) {
    const rerender = ctx.rerender || (() => this.render());
    const el = document.createElement('div');
    el.className = 'set-row';
    if (kind === 'tutorial') {
      el.innerHTML = '<div class="set-label">Tutorial<small>A 1-minute walk through the controls in the Practice Range</small></div><button>Play the tutorial</button>';
      el.querySelector('button').onclick = () => { this.close(); if (this.onTutorial) this.onTutorial(); };
    } else if (kind === 'graphics') {
      const g = this.game.gfx;
      const names = { potato: 'Low-end', low: 'Low', normal: 'Normal', high: 'High' };
      el.innerHTML = `<div class="set-label">Graphics<small>Low-end: for school laptops and old phones (low resolution, no shadows or decorations, shorter view). Low: no shadows. High: sharpest.</small></div>
        <div class="pick">${Object.entries(names).map(([k, n]) => `<button data-g="${k}" class="${g === k ? 'sel' : ''}">${n}</button>`).join('')}</div>`;
      el.querySelectorAll('[data-g]').forEach((b) => {
        b.onclick = () => {
          this.game.setGfx(b.dataset.g);
          this.render();
        };
      });
    } else if (kind === 'uimode') {
      const names = { auto: 'Auto', phone: 'Phone', tablet: 'Tablet', desktop: 'Desktop' };
      el.innerHTML = `<div class="set-label">Interface mode<small>Now using: ${names[this.uiMode]}${this.uiFromUrl ? ' (set by the link)' : opts.uiMode === 'auto' ? ' (auto-detected)' : ''}. Tablet = bigger HUD, weapon slot bar, portrait allowed. Desktop = keyboard & mouse.</small></div>
        <div class="pick">${Object.keys(names).map((m) => `<button data-m="${m}" class="${opts.uiMode === m ? 'sel' : ''}">${names[m]}</button>`).join('')}</div>`;
      el.querySelectorAll('[data-m]').forEach((b) => {
        b.onclick = () => {
          if (opts.uiMode === b.dataset.m) return;
          setOpt('uiMode', b.dataset.m);
          this.render();
          if (confirm('Reload now to switch the interface? (You will leave any lobby you are in.)')) {
            const url = new URL(location.href);
            for (const k of ['mobile', 'tablet', 'desktop', 'lobby']) url.searchParams.delete(k);
            location.href = url.toString();
          }
        };
      });
    } else if (kind === 'customize') {
      // Character: a preview column, then a tab per slot with item cards that each show you
      // wearing that item. Tapping one you don't own tries it on until you buy it or pick another.
      el.className = 'customize cz2';
      const cos = getCos();
      const t = this.tryOn;
      const shown = t ? { ...cos, [t.slot]: t.id } : cos;
      const TABS = [['costume', 'Costumes'], ['hat', 'Hats'], ['hair', 'Hair'], ['face', 'Face'], ['back', 'Back'], ['skins', 'Gun skins'], ['wraps', 'Wraps'], ['charm', 'Charms'], ['banner', 'Banners'], ['nametag', 'Name tags'], ['killfx', 'Kill effects'], ['pose', 'Victory poses'], ['spray', 'Spray'], ['card', 'Player card'], ['ach', 'Achievements']];
      // The tabs come in four groups: a row of groups, then the open group's tabs.
      const GROUPS = [['Character', ['costume', 'hat', 'hair', 'face', 'back']], ['Weapons', ['skins', 'wraps', 'charm']], ['Flair', ['banner', 'nametag', 'killfx', 'pose', 'spray']], ['Profile', ['card', 'ach']]];
      if (!TABS.some(([k]) => k === this.czTab) || (this.czTab === 'ach' && !ctx.achievements)) this.czTab = t ? t.slot : 'hat';
      const tab = this.czTab, group = GROUPS.find(([, ks]) => ks.includes(tab)) || GROUPS[0], tabName = (k) => TABS.find(([x]) => x === k)[1];
      el.innerHTML = `<aside class="cz-side">
          <div class="cz-stage"><canvas width="200" height="262"></canvas></div>
          <div class="cz-emotes"></div>
          <div class="cz-wallet"><span>🪙 ${getTokens()}</span><small>Earn tokens by playing matches</small></div>
          <div class="cz-side-slot"></div>
        </aside>
        <div class="cz-main">
          <div class="cz-groups">${GROUPS.map(([g, ks]) => `<button data-tab="${g === group[0] ? tab : ks[0]}" class="${g === group[0] ? 'sel' : ''}">${g}</button>`).join('')}</div>
          <div class="cz-tabs">${group[1].filter((k) => k !== 'ach' || ctx.achievements).map((k) => `<button data-tab="${k}" class="${k === tab ? 'sel' : ''}">${tabName(k)}</button>`).join('')}</div>
          <div class="cz-buy hidden"></div>
          <div class="cz-panel"></div>
        </div>`;
      drawAvatar(el.querySelector('.cz-stage canvas'), shown, this.getColor());
      if (ctx.lobby) ctx.lobby.mount(el.querySelector('.cz-stage'), shown, this.getColor(), ctx.lobbyGun && ctx.lobbyGun(), el.querySelector('.cz-emotes')); // 3D preview (lobby.js)
      el.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { this.czTab = b.dataset.tab; rerender(); }; });
      if (ctx.side) el.querySelector('.cz-side-slot').appendChild(ctx.side); // callsign + color (main.js)
      const equip = (next) => { this.tryOn = null; setCos(next); if (this.onCos) this.onCos(next); rerender(); };
      if (t) {
        const item = COSMETICS[t.slot].find((c) => c.id === t.id), price = priceOf(t.slot, t.id), have = getTokens();
        const bar = el.querySelector('.cz-buy');
        bar.classList.remove('hidden');
        bar.innerHTML = item.reward ? `<span>Trying on <b>${esc(item.name)}</b> · 🔒 can't be bought. Earn it: ${esc(item.how)}.</span><button data-cancel>OK</button>`
          : have >= price
          ? `<span>Trying on <b>${esc(item.name)}</b></span><button class="primary" data-buy>Buy & wear · 🪙 ${price}</button><button data-cancel>Cancel</button>`
          : `<span>Trying on <b>${esc(item.name)}</b> · 🪙 ${price}. You need <b>${price - have}</b> more tokens.</span><button data-cancel>OK</button>`;
        const b = bar.querySelector('[data-buy]');
        if (b) b.onclick = () => { if (buy(t.slot, t.id)) equip({ ...cos, [t.slot]: t.id }); };
        bar.querySelector('[data-cancel]').onclick = () => { this.tryOn = null; rerender(); };
      }
      const panel = el.querySelector('.cz-panel');
      const pick = (slot, id) => { if (isOwned(slot, id)) equip({ ...cos, [slot]: id }); else { this.tryOn = { slot, id }; rerender(); } };
      const state = (slot, c) => {
        const have = isOwned(slot, c.id), on = cos[slot] === c.id && !t, trying = t && t.slot === slot && t.id === c.id;
        return { have, on, trying, tag: on ? '<em class="cz-tag on">Equipped</em>' : have ? '<em class="cz-tag">Owned</em>' : c.reward ? '<em class="cz-tag lock">🔒 Earn</em>' : `<em class="cz-tag price">🪙 ${c.price}</em>` };
      };
      if (tab === 'ach') {
        panel.appendChild(ctx.achievements());
      } else if (tab === 'skins') {
        panel.appendChild(this.skinsView(rerender));
      } else if (tab === 'wraps') {
        panel.appendChild(this.wrapsView(rerender));
      } else if (tab === 'spray') {
        // Your own 16×16 spray (main.js spray editor), and which one X sprays if you're in a clan with one.
        const sp = ctx.spray();
        panel.innerHTML = `<div class="cz-hint">Press X in a match to spray it on the wall you're looking at. Everyone in the match sees it.</div>
          <div class="sp-row"><div class="sp-card"><canvas class="sp-img" width="160" height="160" data-mine></canvas><b>Your spray</b>
            <button class="primary" data-draw>🎨 ${sp.mine ? 'Edit' : 'Draw'} your spray</button></div>
          ${sp.clan ? `<div class="sp-card"><canvas class="sp-img" width="160" height="160" data-clan></canvas><b>Your clan's spray</b><small>Your clan leader draws this one</small></div>` : ''}</div>
          ${sp.clan && sp.mine ? `<div class="cz-hint">X sprays: <span class="seg sp-pick"><button data-pick="mine" class="${sp.pick !== 'clan' ? 'sel' : ''}">Mine</button><button data-pick="clan" class="${sp.pick === 'clan' ? 'sel' : ''}">My clan's</button></span></div>` : ''}`;
        const mineCv = panel.querySelector('[data-mine]'), clanCv = panel.querySelector('[data-clan]');
        if (sp.mine) ctx.drawSpray(mineCv, sp.mine); else { const g = mineCv.getContext('2d'); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(0, 0, 160, 160); g.fillStyle = '#888'; g.font = '14px sans-serif'; g.textAlign = 'center'; g.fillText('Nothing yet', 80, 84); }
        if (clanCv) ctx.drawSpray(clanCv, sp.clan);
        panel.querySelector('[data-draw]').onclick = () => ctx.openSpray();
        panel.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => { ctx.setSprayPick(b.dataset.pick); rerender(); }; });
      } else if (tab === 'card') {
        // Player card: the title (one of your achievements) and the 4 stats on it.
        const mc = myCard(), p = { ...ctx.card(), title: mc.title, stats: mc.stats }, extra = ctx.cardExtra();
        const titles = ACHIEVEMENTS.filter((a) => achievements.unlocked[a.id]);
        panel.innerHTML = `<div class="cz-hint">What everyone sees when they click your gamertag. Save it as a picture to share.</div>
          <div class="pc-edit"><div class="pc-preview">${cardHtml(p, extra)}</div>
          <div class="pc-form">
            <label class="ed-l">Title<select data-title><option value="">No title</option>${titles.map((a) => `<option value="${a.id}" ${a.id === mc.title ? 'selected' : ''}>${a.icon} ${esc(a.name)}</option>`).join('')}</select>
              <small class="muted">${titles.length ? 'Pick from your achievements.' : 'Unlock achievements to get titles.'}</small></label>
            ${[0, 1, 2, 3].map((i) => `<label class="ed-l">Stat ${i + 1}<select data-stat="${i}">${Object.entries(CARD_STATS).map(([k, s]) => `<option value="${k}" ${mc.stats[i] === k ? 'selected' : ''}>${s.name}</option>`).join('')}</select></label>`).join('')}
            <button class="primary" data-save>⬇ Save image</button>
          </div></div>`;
        paintCard(panel, p, drawAvatar);
        const upd = () => {
          const stats = [...panel.querySelectorAll('[data-stat]')].map((s) => s.value);
          setMyCard({ title: panel.querySelector('[data-title]').value, stats: new Set(stats).size === 4 ? stats : mc.stats });
          if (ctx.onCard) ctx.onCard();
          rerender();
        };
        panel.querySelectorAll('select').forEach((s) => { s.onchange = upd; });
        panel.querySelector('[data-save]').onclick = () => ctx.saveCard && ctx.saveCard(p, extra);
      } else if (ICON_SLOTS.includes(tab)) {
        const hint = { costume: 'Your whole look changes (same size, so it\'s fair). It replaces your hat, hair, face and back items; your color still shows on it. Some are giveaways from the owner, and the armor comes from ranked.', killfx: 'Plays where your victim stood when you get a kill. Everyone in the match sees it.', pose: 'When you\'re the match MVP, everyone sees you do this on the end screen.', nametag: 'The name above your head. In team modes names show your team color instead.', charm: 'Hangs off every gun you hold, for you and everyone else to see. It swings when you move and shoot.' }[tab] || '';
        panel.innerHTML = `<div class="cz-hint">${hint}</div>
          <div class="cz-grid cz-icon-grid">${COSMETICS[tab].map((c) => {
            const st = state(tab, c);
            return `<button class="cz-card cz-icon-card ${st.on ? 'sel' : ''} ${st.trying ? 'trying' : ''} ${st.have ? '' : 'locked'}" data-id="${c.id}" title="${esc(c.desc || c.name)}">
              <span class="cz-icon">${c.icon}</span><b>${esc(c.name)}</b><small>${esc(c.desc || '')}</small>${st.tag}</button>`;
          }).join('')}</div>`;
        panel.querySelectorAll('[data-id]').forEach((b) => { b.onclick = () => pick(tab, b.dataset.id); });
      } else if (tab === 'banner') {
        panel.innerHTML = `<div class="cz-hint">Shown behind your name on the death screen of everyone you kill.</div>
          <div class="cz-bnr-preview">${bannerHtml(shown.banner, this.getName(), this.getColor(), 'KILLED YOU', '<span class="chip">Assault Rifle</span>')}</div>
          <div class="cz-grid cz-bnr-grid">${COSMETICS.banner.map((c) => {
            const st = state('banner', c), b = bannerOf(c.id);
            return `<button class="cz-card cz-bnr-card ${st.on ? 'sel' : ''} ${st.trying ? 'trying' : ''} ${st.have ? '' : 'locked'}" data-id="${c.id}" title="${esc(c.name)}">
              <span class="cz-bnr-swatch" style="--bg:${b.bg}"><em>${b.emblem}</em></span><b>${esc(c.name)}</b>${st.tag}</button>`;
          }).join('')}</div>`;
        panel.querySelectorAll('[data-id]').forEach((b) => { b.onclick = () => pick('banner', b.dataset.id); });
      } else {
        panel.innerHTML = `${tab === 'hair' ? `<div class="cz-colors"><span>Hair color</span><div class="swatches">${HAIR_COLORS.map((c) => `<button style="background:${c}" class="${cos.hairColor === c ? 'sel' : ''}" data-c="${c}"></button>`).join('')}</div></div>` : ''}
          <div class="cz-grid">${COSMETICS[tab].map((c) => {
            const st = state(tab, c);
            return `<button class="cz-card ${st.on ? 'sel' : ''} ${st.trying ? 'trying' : ''} ${st.have ? '' : 'locked'}" data-id="${c.id}" title="${esc(c.name)}">
              <canvas width="76" height="100"></canvas><b>${esc(c.name)}</b>${st.tag}</button>`;
          }).join('')}</div>`;
        // Each card: your character wearing that item.
        panel.querySelectorAll('.cz-card').forEach((b) => {
          drawAvatar(b.querySelector('canvas'), { ...cos, [tab]: b.dataset.id }, this.getColor());
          b.onclick = () => pick(tab, b.dataset.id);
        });
        panel.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => equip({ ...cos, hairColor: b.dataset.c }); });
      }
    } else if (kind === 'keybinds') {
      // Two keys per action. Click one, then press a key or a mouse button (middle / side
      // buttons); Esc cancels, Backspace clears. A key used elsewhere moves to this action.
      const b = binds();
      el.className = 'set-row keybinds';
      el.innerHTML = `<div class="set-label">Key bindings<small>Click a box, then press a key or mouse button (middle / side). Esc cancels, Backspace clears. Left / right mouse stay fire / aim.</small></div>
        <div class="kb-table">${ACTIONS.map(([id, name]) => `<div class="kb-row"><span>${name}</span>${[0, 1].map((i) =>
          `<button class="kb-key ${b[id][i] ? '' : 'empty'}" data-a="${id}" data-i="${i}">${esc(keyName(b[id][i]))}</button>`).join('')}</div>`).join('')}</div>
        <button class="kb-reset">Reset keys to default</button>`;
      el.querySelectorAll('.kb-key').forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation();
          el.querySelectorAll('.kb-key.listen').forEach((x) => x.classList.remove('listen'));
          btn.classList.add('listen');
          btn.textContent = 'Press a key…';
          this.capture = { action: btn.dataset.a, slot: Number(btn.dataset.i) };
        };
      });
      el.querySelector('.kb-reset').onclick = () => { resetBinds(); this.capture = null; rerender(); };
      if (!this.captureBound) {
        this.captureBound = true;
        const finish = (code) => {
          const c = this.capture;
          this.capture = null;
          if (code !== undefined) setBind(c.action, c.slot, code);
          rerender();
        };
        // Capture phase: runs before the game's and menus' own key handlers.
        window.addEventListener('keydown', (e) => {
          if (!this.capture) return;
          e.preventDefault();
          e.stopImmediatePropagation();
          if (e.code === 'Escape') finish();
          else if (e.code === 'Backspace' || e.code === 'Delete') finish(null);
          else finish(e.code);
        }, true);
        window.addEventListener('mousedown', (e) => {
          if (!this.capture) return;
          const mc = mouseCode(e.button);
          if (!mc) { if (!e.target.classList || !e.target.classList.contains('kb-key')) finish(); return; }
          e.preventDefault();
          e.stopImmediatePropagation();
          finish(mc);
        }, true);
      }
    } else if (kind === 'crosshair') {
      // Live preview: updates as the crosshair settings below change.
      el.innerHTML = `<div class="set-label">Crosshair<small>Preview of how it looks in a match</small></div>
        <div class="cross-prev"><div class="xh"><i class="t"></i><i class="b"></i><i class="l"></i><i class="r"></i><s></s><b></b></div></div>`;
      const xh = el.querySelector('.xh');
      styleCrosshair(xh, opts);
      xh.style.setProperty('--gap', (opts.crossGap ?? 4) + 'px');
    } else if (kind === 'mic') {
      // Microphone for voice chat: pick one, and test it with a live level bar. (2026-11-27)
      el.innerHTML = `<div class="set-label">Microphone<small>Used for party and Game Night voice chat. Switching it mid-call keeps you in the call.</small></div>
        <div class="mic-pick"><select class="mic-sel"><option value="">System default</option></select><button class="mic-test">Test</button><div class="mic-meter"><i></i></div></div>`;
      const sel = el.querySelector('.mic-sel'), btn = el.querySelector('.mic-test'), bar = el.querySelector('.mic-meter i');
      const fill = async () => {
        const mics = await listMics().catch(() => []);
        sel.innerHTML = '<option value="">System default</option>' + mics.map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('');
        sel.value = mics.some((m) => m.id === opts.micId) ? opts.micId : '';
      };
      fill();
      sel.onchange = () => setOpt('micId', sel.value);
      let test = null;
      const stop = () => {
        if (!test) return;
        cancelAnimationFrame(test.raf); clearTimeout(test.end);
        for (const t of test.stream.getTracks()) t.stop();
        test.ctx.close().catch(() => {});
        test = null; bar.style.width = '0%'; btn.textContent = 'Test';
      };
      btn.onclick = async () => {
        if (test) { stop(); return; }
        btn.textContent = '…';
        let stream;
        try { stream = await openMic(sel.value); } catch (e) { btn.textContent = 'Test'; el.querySelector('small').textContent = e.message; return; }
        fill(); // names appear once the mic is allowed
        const ctx = new (window.AudioContext || window.webkitAudioContext)(), an = ctx.createAnalyser();
        an.fftSize = 512;
        ctx.createMediaStreamSource(stream).connect(an);
        const buf = new Uint8Array(an.fftSize);
        test = { stream, ctx, raf: 0, end: setTimeout(stop, 10000) };
        btn.textContent = 'Stop';
        const tick = () => {
          if (!test || !el.isConnected) { stop(); return; }
          an.getByteTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
          bar.style.width = Math.min(100, Math.sqrt(sum / buf.length) * 400) + '%';
          test.raf = requestAnimationFrame(tick);
        };
        tick();
      };
    } else if (kind === 'timezone') {
      // Times in the game (Game Night, resets, events, holidays) follow the device's own time zone.
      let tz = 'your device', off = '';
      try {
        tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz;
        const p = new Intl.DateTimeFormat('en-US', { timeZoneName: 'shortOffset' }).formatToParts(new Date()).find((x) => x.type === 'timeZoneName');
        if (p) off = p.value.replace('GMT', 'UTC').replace('-', '−') || 'UTC';
      } catch { /* older browsers: it's still the device's zone */ }
      const now = new Date().toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' });
      el.innerHTML = `<div class="set-label">Time zone<small>Game Night, leaderboard resets, events and holidays use your device's time zone. To change it, change the time zone in your system settings.</small></div>
        <div class="tz-now"><b>${esc(String(tz).replace(/_/g, ' '))}</b>${off ? ` · ${esc(off)}` : ''} · now ${esc(now)}</div>`;
    } else if (kind === 'padinfo') {
      const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
      el.innerHTML = `<div class="set-label">Controller<small>${pads.length
        ? `Connected: ${esc(pads[0].id.replace(/\(.*?\)/g, '').trim().slice(0, 60))}`
        : 'No controller detected. Plug one in or pair it over Bluetooth, then press any button.'}</small></div>`;
    } else if (kind === 'padmap') {
      // Every action can go on any button (Menu always pauses). Picking a button that's taken swaps them.
      const style = padStyle();
      const listening = this.padListen;
      el.innerHTML = `<div class="set-label">Button layout<small>Pick an action, then press the controller button you want for it. Taken buttons swap. Sticks: left moves, right looks. ${buttonName(9, style)} always pauses; when you're out, ${buttonName(4, style)} / ${buttonName(5, style)} switch who you watch, and any button skips the kill cam. In menus: D-pad or left stick to move, ${buttonName(0, style)} select, ${buttonName(1, style)} back.</small></div>
        <div class="pad-binds">${PAD_ACTIONS.map(([id, label]) => `<button class="pad-bind ${listening === id ? 'listening' : ''}" data-pb="${id}"><span>${label}</span><kbd>${listening === id ? 'Press a button…' : buttonName(padButton(id), style)}</kbd></button>`).join('')}</div>
        <button class="ghost sm" data-pbreset>Reset controller buttons</button>`;
      el.querySelectorAll('[data-pb]').forEach((btn) => {
        btn.onclick = () => {
          if (!padInput) return;
          this.padListen = btn.dataset.pb;
          this.render();
          padInput.capture = (i) => {
            const id = this.padListen;
            this.padListen = null;
            if (i !== null && id) setPadButton(id, i);
            this.render();
          };
        };
      });
      el.querySelector('[data-pbreset]').onclick = () => { resetPadButtons(); this.render(); };
    } else if (kind === 'layout') {
      if (this.mobile) {
        el.innerHTML = `<div class="set-label">Button layout<small>Drag your touch buttons wherever you like and resize them one by one</small></div>
          <div class="pick"><button class="primary" data-l="edit">Edit layout</button><button data-l="reset">Reset</button></div>`;
        el.querySelector('[data-l=edit]').onclick = () => {
          $('settings').classList.add('hidden');
          this.editLayout(() => $('settings').classList.remove('hidden'));
        };
        el.querySelector('[data-l=reset]').onclick = () => setOpt('layout', {});
      } else {
        el.innerHTML = `<div class="set-label">Button layout<small>Touch controls appear on phones and tablets. Open the game there (or add ?mobile to the link) to customize them.</small></div>`;
      }
    }
    return el;
  }

}

// Front-view sketch of the character with its cosmetics, for the Customize tab.
export function drawAvatar(canvas, cos, body) {
  const g = canvas.getContext('2d');
  const W = canvas.width;
  g.clearRect(0, 0, W, canvas.height);
  const cx = W / 2, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(cx + x, y, w, h); };
  const hair = cos.hairColor, skin = '#d6a682', dark = '#2c3036';
  // Back items peeking out behind the body
  if (cos.back === 'cape') R(-40, 112, 80, 88, body);
  if (cos.back === 'jetpack') { R(-46, 108, 14, 52, '#9aa1a8'); R(32, 108, 14, 52, '#9aa1a8'); R(-44, 160, 10, 14, '#ffb347'); R(34, 160, 10, 14, '#ffb347'); }
  if (cos.back === 'backpack') { R(-44, 112, 10, 44, dark); R(34, 112, 10, 44, dark); }
  if (cos.back === 'wings') {
    g.fillStyle = '#f4f4f4';
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 30, 116); g.quadraticCurveTo(cx + s * 78, 92, cx + s * 74, 150); g.quadraticCurveTo(cx + s * 52, 136, cx + s * 30, 150); g.fill(); }
  }
  if (cos.back === 'sword') { R(30, 84, 6, 60, '#cfd5da'); R(24, 140, 18, 5, '#e8b923'); R(30, 145, 6, 18, '#141518'); }
  if (cos.back === 'staff') { R(38, 60, 5, 120, '#7a4f2a'); g.fillStyle = '#7dd3ff'; g.beginPath(); g.arc(cx + 40, 58, 8, 0, 7); g.fill(); }
  if (cos.back === 'guitar') { g.fillStyle = '#b5462a'; g.beginPath(); g.ellipse(cx - 38, 150, 16, 20, 0.2, 0, 7); g.fill(); R(-42, 96, 6, 46, '#53321a'); }
  if (cos.back === 'quiver') { R(30, 70, 12, 70, '#7a4f2a'); for (let i = 0; i < 3; i++) { R(31 + i * 4, 58, 2, 14, '#53321a'); R(30 + i * 4, 52, 4, 7, i % 2 ? '#c0262d' : '#f4f4f4'); } }
  if (cos.back === 'surfboard') { g.fillStyle = '#29c4b8'; g.beginPath(); g.ellipse(cx + 40, 118, 18, 76, 0.35, 0, 7); g.fill(); }
  if (cos.back === 'shield') { g.fillStyle = '#53321a'; g.beginPath(); g.arc(cx - 40, 140, 30, 0, 7); g.fill(); g.strokeStyle = '#9aa1a8'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#e8b923'; g.beginPath(); g.arc(cx - 40, 140, 7, 0, 7); g.fill(); }
  if (cos.back === 'demon') {
    g.fillStyle = '#3a0a12';
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 30, 112); g.lineTo(cx + s * 80, 84); g.lineTo(cx + s * 72, 118); g.lineTo(cx + s * 62, 108); g.lineTo(cx + s * 58, 138); g.lineTo(cx + s * 46, 124); g.lineTo(cx + s * 30, 150); g.fill(); }
  }
  if (cos.back === 'teddy') {
    g.fillStyle = '#a8743e'; g.beginPath(); g.ellipse(cx - 44, 132, 16, 22, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(cx - 42, 96, 14, 0, 7); g.arc(cx - 52, 83, 5, 0, 7); g.arc(cx - 32, 83, 5, 0, 7); g.fill();
    g.fillStyle = '#efe6cf'; g.beginPath(); g.arc(cx - 42, 101, 5, 0, 7); g.fill();
    R(-48, 91, 3, 3, '#141518'); R(-39, 91, 3, 3, '#141518');
  }
  if (cos.back === 'rocket') {
    R(34, 70, 14, 70, '#f4f4f4'); g.fillStyle = '#ff2d75'; g.beginPath(); g.moveTo(cx + 34, 70); g.lineTo(cx + 41, 50); g.lineTo(cx + 48, 70); g.fill();
    R(28, 126, 6, 14, '#ff2d75'); R(48, 126, 6, 14, '#ff2d75'); R(36, 140, 10, 14, '#ffb347');
    g.fillStyle = '#1a3a5a'; g.beginPath(); g.arc(cx + 41, 88, 4, 0, 7); g.fill();
  }
  // Legs, body, vest, arms
  R(-26, 168, 22, 40, '#2b2f36'); R(4, 168, 22, 40, '#2b2f36');
  R(-36, 106, 72, 66, body);
  R(-30, 116, 60, 40, '#3b4030');
  for (let i = -1; i <= 1; i++) R(i * 18 - 7, 132, 14, 16, '#4a5038');
  R(-50, 108, 14, 54, body); R(36, 108, 14, 54, body);
  R(-50, 160, 14, 12, '#1e1f22'); R(36, 160, 14, 12, '#1e1f22');
  // Head
  const hx = -28, hy = 48, hs = 56;
  const covered = COVERING.includes(cos.hat);
  if (cos.hair === 'long') R(hx - 4, hy + 6, hs + 8, 58, hair);
  if (cos.hair === 'ponytail') R(hx + hs - 4, hy + 18, 10, 40, hair);
  if (cos.hair === 'mullet') R(hx - 2, hy + 30, hs + 4, 34, hair);
  if (cos.hair === 'afro' && !covered) { g.fillStyle = hair; g.beginPath(); g.arc(cx, hy + 10, 42, 0, 7); g.fill(); }
  R(hx, hy, hs, hs, skin);
  R(hx + 14, hy + 22, 8, 8, '#222'); R(hx + 34, hy + 22, 8, 8, '#222');
  if (cos.hair === 'bun' && !covered) { g.fillStyle = hair; g.beginPath(); g.arc(cx, hy - 14, 13, 0, 7); g.fill(); }
  if (['short', 'ponytail', 'bun', 'mullet', 'braids'].includes(cos.hair) || (covered && ['mohawk', 'spiky', 'afro', 'curly'].includes(cos.hair))) R(hx, hy - 6, hs, 12, hair);
  if (cos.hair === 'curly' && !covered) { g.fillStyle = hair; g.beginPath(); for (let i = 0; i < 5; i++) g.arc(cx - 24 + i * 12, hy - 2, 9, 0, 7); g.fill(); g.beginPath(); g.arc(cx - 30, hy + 10, 8, 0, 7); g.arc(cx + 30, hy + 10, 8, 0, 7); g.fill(); }
  if (cos.hair === 'braids') for (const s of [-1, 1]) { g.fillStyle = hair; g.beginPath(); for (let i = 0; i < 4; i++) g.arc(cx + s * 32, hy + 22 + i * 12, 6 - i * 0.5, 0, 7); g.fill(); R(s * 32 - 4, hy + 66, 8, 5, '#ff2d75'); }
  if (cos.hair === 'long' && !covered) R(hx - 2, hy - 6, hs + 4, 12, hair);
  if (cos.hair === 'mohawk' && !covered) R(-6, hy - 24, 12, 26, hair);
  if (cos.hair === 'spiky' && !covered) {
    g.fillStyle = hair;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(cx + hx + i * 11 + 1, hy + 2); g.lineTo(cx + hx + i * 11 + 6, hy - 18); g.lineTo(cx + hx + i * 11 + 12, hy + 2); g.fill(); }
  }
  // Face
  if (cos.face === 'goggles') { R(hx - 2, hy + 18, hs + 4, 14, '#141518'); R(hx + 8, hy + 20, 16, 10, '#1a3a5a'); R(hx + 32, hy + 20, 16, 10, '#1a3a5a'); }
  if (cos.face === 'shades') { R(hx + 6, hy + 20, 44, 3, '#141518'); R(hx + 8, hy + 20, 18, 10, '#141518'); R(hx + 30, hy + 20, 18, 10, '#141518'); }
  if (cos.face === 'bandana') R(hx - 2, hy + 34, hs + 4, 22, '#c0262d');
  if (cos.face === 'mustache') { R(hx + 16, hy + 38, 24, 5, '#3b2a1e'); R(hx + 12, hy + 41, 6, 4, '#3b2a1e'); R(hx + 38, hy + 41, 6, 4, '#3b2a1e'); }
  if (cos.face === 'eyepatch') { R(hx + 30, hy + 19, 16, 13, '#141518'); R(hx, hy + 14, hs, 3, '#141518'); }
  if (cos.face === 'clown') { g.fillStyle = '#e8262d'; g.beginPath(); g.arc(cx, hy + 33, 7, 0, 7); g.fill(); }
  if (cos.face === 'gasmask') { R(hx + 4, hy + 16, hs - 8, 36, '#3b4030'); R(hx + 9, hy + 20, 14, 10, '#1a3a5a'); R(hx + 33, hy + 20, 14, 10, '#1a3a5a'); g.fillStyle = '#2c3036'; g.beginPath(); g.arc(cx, hy + 44, 9, 0, 7); g.fill(); }
  if (cos.face === 'beard') { R(hx - 2, hy + 34, hs + 4, 26, '#4a3220'); R(hx - 2, hy + 18, 6, 18, '#4a3220'); R(hx + hs - 4, hy + 18, 6, 18, '#4a3220'); R(hx + 18, hy + 38, 20, 4, skin); }
  if (cos.face === 'monocle') { g.strokeStyle = '#e8b923'; g.lineWidth = 3; g.beginPath(); g.arc(cx + 10, hy + 26, 9, 0, 7); g.stroke(); R(18, hy + 34, 2, 22, '#e8b923'); }
  if (cos.face === 'visor') { R(hx - 2, hy + 18, hs + 4, 12, '#19d6ff'); R(hx - 2, hy + 22, hs + 4, 3, '#bff8ff'); }
  if (cos.face === 'skull') {
    R(hx + 2, hy + 4, hs - 4, hs - 4, '#ece6d6'); R(hx + 10, hy + 18, 14, 12, '#141518'); R(hx + 32, hy + 18, 14, 12, '#141518'); R(-3, hy + 33, 6, 7, '#141518');
    for (let i = 0; i < 5; i++) R(hx + 12 + i * 7, hy + 44, 4, 6, '#141518');
  }
  if (cos.face === 'smiley') {
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(cx, hy + 30, 22, 0, 7); g.fill();
    R(-10, hy + 20, 5, 10, '#141518'); R(5, hy + 20, 5, 10, '#141518');
    g.strokeStyle = '#141518'; g.lineWidth = 3; g.beginPath(); g.arc(cx, hy + 31, 11, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  }
  if (cos.face === 'vr') { R(hx - 4, hy + 14, hs + 8, 22, '#f4f4f4'); R(hx + 2, hy + 18, hs - 4, 13, '#141518'); R(hx + 6, hy + 32, hs - 12, 2, '#19d6ff'); }
  // Hat
  const hat = {
    helmet: () => { R(hx - 4, hy - 16, hs + 8, 24, body); R(hx - 6, hy + 4, hs + 12, 6, dark); },
    cap: () => { R(hx, hy - 12, hs, 16, body); R(hx - 10, hy + 2, hs / 2 + 10, 6, body); },
    beanie: () => { R(hx - 2, hy - 18, hs + 4, 24, body); R(hx - 2, hy + 2, hs + 4, 8, dark); g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(cx, hy - 22, 7, 0, 7); g.fill(); },
    cowboy: () => { R(hx - 22, hy + 2, hs + 44, 6, '#7a4f2a'); R(hx + 6, hy - 22, hs - 12, 26, '#7a4f2a'); R(hx + 6, hy - 4, hs - 12, 5, dark); },
    tophat: () => { R(hx - 10, hy + 2, hs + 20, 5, '#141518'); R(hx + 8, hy - 40, hs - 16, 44, '#141518'); R(hx + 8, hy - 8, hs - 16, 7, '#c0262d'); },
    crown: () => {
      R(hx + 4, hy - 12, hs - 8, 14, '#e8b923'); g.fillStyle = '#e8b923';
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(cx + hx + 4 + i * 12, hy - 12); g.lineTo(cx + hx + 10 + i * 12, hy - 26); g.lineTo(cx + hx + 16 + i * 12, hy - 12); g.fill(); }
      R(-4, hy - 8, 8, 6, '#d0213a');
    },
    viking: () => {
      R(hx - 4, hy - 16, hs + 8, 24, '#9aa1a8'); R(hx - 6, hy + 4, hs + 12, 6, '#7a4f2a');
      g.fillStyle = '#efe6cf';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 30, hy - 4); g.lineTo(cx + s * 52, hy - 34); g.lineTo(cx + s * 34, hy - 12); g.fill(); }
    },
    party: () => { g.fillStyle = '#ff5fb4'; g.beginPath(); g.moveTo(cx - 16, hy + 2); g.lineTo(cx + 4, hy - 44); g.lineTo(cx + 18, hy + 2); g.fill(); g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(cx + 4, hy - 46, 6, 0, 7); g.fill(); },
    halo: () => { g.strokeStyle = '#ffd84a'; g.lineWidth = 5; g.beginPath(); g.ellipse(cx, hy - 20, 26, 7, 0, 0, 7); g.stroke(); },
    headband: () => { R(hx - 2, hy + 8, hs + 4, 9, '#c0262d'); R(hx + hs, hy + 10, 12, 5, '#c0262d'); },
    pirate: () => {
      g.fillStyle = '#141518'; g.beginPath(); g.moveTo(cx - 40, hy + 4); g.quadraticCurveTo(cx, hy - 40, cx + 40, hy + 4); g.fill();
      g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(cx, hy - 12, 5, 0, 7); g.fill();
    },
    chef: () => { R(hx + 2, hy - 8, hs - 4, 12, '#f4f4f4'); g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(cx - 12, hy - 18, 14, 0, 7); g.arc(cx + 12, hy - 18, 14, 0, 7); g.arc(cx, hy - 26, 15, 0, 7); g.fill(); },
    wizard: () => {
      g.fillStyle = '#3a2a8a'; g.beginPath(); g.moveTo(cx - 36, hy + 4); g.lineTo(cx + 6, hy - 58); g.lineTo(cx + 36, hy + 4); g.fill();
      R(hx - 10, hy, hs + 20, 6, '#3a2a8a'); g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(cx - 4, hy - 20, 4, 0, 7); g.fill();
    },
    bunny: () => { for (const s of [-1, 1]) { R(s * 14 - 6, hy - 40, 12, 42, '#f4f4f4'); R(s * 14 - 3, hy - 34, 6, 30, '#ffb6c8'); } },
    catears: () => {
      for (const s of [-1, 1]) {
        g.fillStyle = body; g.beginPath(); g.moveTo(cx + s * 26, hy + 2); g.lineTo(cx + s * 22, hy - 20); g.lineTo(cx + s * 8, hy + 2); g.fill();
      }
    },
    sombrero: () => {
      g.fillStyle = '#d9a441'; g.beginPath(); g.ellipse(cx, hy + 2, 62, 10, 0, 0, 7); g.fill();
      R(hx + 8, hy - 26, hs - 16, 28, '#d9a441'); R(hx + 8, hy - 8, hs - 16, 6, '#c0262d');
    },
    beret: () => { g.fillStyle = '#8a1c24'; g.beginPath(); g.ellipse(cx + 6, hy - 2, 36, 12, -0.15, 0, 7); g.fill(); R(4, hy - 16, 5, 6, '#8a1c24'); },
    propeller: () => {
      R(hx, hy - 12, hs, 16, body); R(-2, hy - 26, 4, 14, '#2c3036');
      R(-28, hy - 30, 26, 5, '#c0262d'); R(2, hy - 30, 26, 5, '#2f6fd8'); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(cx, hy - 28, 4, 0, 7); g.fill();
    },
    santa: () => {
      g.fillStyle = '#c0262d'; g.beginPath(); g.moveTo(cx - 30, hy); g.lineTo(cx + 34, hy - 40); g.lineTo(cx + 30, hy); g.fill();
      R(hx - 4, hy - 4, hs + 8, 12, '#f4f4f4'); g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(cx + 36, hy - 40, 8, 0, 7); g.fill();
    },
    antlers: () => {
      for (const s of [-1, 1]) {
        R(s * 18 - 2, hy - 30, 5, 32, '#8a6a44'); R(s > 0 ? 16 : -32, hy - 30, 16, 5, '#8a6a44'); R(s * 30 - 2, hy - 44, 5, 16, '#8a6a44'); R(s * 10 - 2, hy - 42, 5, 14, '#8a6a44');
      }
    },
    samurai: () => {
      g.fillStyle = '#1c1416'; g.beginPath(); g.moveTo(cx - 46, hy + 22); g.lineTo(cx - 32, hy - 4); g.lineTo(cx + 32, hy - 4); g.lineTo(cx + 46, hy + 22); g.fill();
      R(hx - 4, hy - 18, hs + 8, 22, '#1c1416');
      g.strokeStyle = '#e8b923'; g.lineWidth = 4; g.beginPath(); g.arc(cx, hy - 14, 24, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    },
    astro: () => {
      g.fillStyle = 'rgba(191,230,255,0.28)'; g.strokeStyle = '#e8eef4'; g.lineWidth = 3; g.beginPath(); g.arc(cx, hy + 28, 46, 0, 7); g.fill(); g.stroke();
      R(-40, hy + 66, 80, 10, '#f4f4f4');
    },
    hardhat: () => { R(hx - 4, hy - 16, hs + 8, 22, '#ffd23f'); R(hx - 10, hy + 2, hs + 20, 6, '#ffd23f'); R(-4, hy - 20, 8, 6, '#e6b800'); },
    grad: () => {
      R(hx + 6, hy - 10, hs - 12, 14, '#141518');
      g.fillStyle = '#141518'; g.beginPath(); g.moveTo(cx - 44, hy - 12); g.lineTo(cx, hy - 24); g.lineTo(cx + 44, hy - 12); g.lineTo(cx, hy - 2); g.fill();
      R(0, hy - 14, 30, 2, '#e8b923'); R(30, hy - 14, 3, 22, '#e8b923');
    },
    unicorn: () => {
      g.fillStyle = '#fff4fb'; g.beginPath(); g.moveTo(cx - 8, hy + 2); g.lineTo(cx, hy - 36); g.lineTo(cx + 8, hy + 2); g.fill();
      g.strokeStyle = '#e8b923'; g.lineWidth = 2; g.beginPath(); for (const y of [-6, -16, -26]) { g.moveTo(cx - 7 + (y + 36) * -0.03, hy + y + 3); g.lineTo(cx + 6, hy + y - 2); } g.stroke();
    },
    pumpkin: () => {
      g.fillStyle = '#f07a12'; g.beginPath(); g.ellipse(cx, hy + 28, 42, 38, 0, 0, 7); g.fill();
      g.strokeStyle = '#c45a08'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, hy + 28, 16, 38, 0, 0, 7); g.stroke();
      g.fillStyle = '#141518';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 8, hy + 26); g.lineTo(cx + s * 16, hy + 12); g.lineTo(cx + s * 24, hy + 26); g.fill(); }
      R(-16, hy + 40, 32, 7, '#141518'); R(-8, hy + 40, 5, 4, '#f07a12'); R(4, hy + 43, 5, 4, '#f07a12');
      R(-3, hy - 16, 7, 10, '#4f7a2a');
    },
  }[cos.hat];
  if (hat) hat();
}
