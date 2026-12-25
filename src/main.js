// 方塊獵人：遊戲主程式
import * as THREE from 'three';
import { World } from './engine/world.js';
import { Particles } from './engine/particles.js';
import { Effects } from './engine/effects.js';
import { BIOME_NAMES } from './engine/worldgen.js';
import { freshPlan, planForSave, packLayout } from './game/worldPlan.js';
import { SEA_LEVEL, B } from './engine/blocks.js';
import { Player } from './game/player.js';
import { Inventory } from './game/inventory.js';
import { Interact } from './game/interact.js';
import { Audio } from './game/audio.js';
import { loadItems, ITEMS } from './game/items.js';
import { writeSave, loadSettings, storeSettings } from './game/save.js';
import { currentBinds } from './ui/keybinds.js';
import { Input } from './ui/input.js';
import { TouchControls } from './ui/touch.js';
import { HUD } from './ui/hud.js';
import { setPanelListener, panelOpen, closeTop } from './ui/panel.js';
import { showTitle, showPause } from './ui/menu.js';
import { initCloud } from './net/cloud.js';
import { setupSync } from './net/sync.js';
import { Sky } from './engine/sky.js';
import { setupModules } from './game/modules.js';
import { updateOnStart, watchUpdate } from './game/update.js';
import { wearOnHit } from './game/repair.js';

const DAY_LENGTH = 600; // 一天 10 分鐘（白天約 7 分鐘）

class Game {
  constructor() {
    this.canvas = document.getElementById('game');
    this.running = false;
    this.paused = false;
    this.time = 0.02;     // 0~1：0 = 早晨
    this.day = 1;
    this.shake = 0;
    this.hitStop = 0;
  }

  async init() {
    const msg = document.getElementById('loadMsg');
    try {
      await loadItems();
    } catch (e) {
      msg.textContent = '資料載入失敗，請用網頁伺服器開啟（見 README）。';
      throw e;
    }
    this.input = new Input(this.canvas);
    const touchDefault = this.input.isTouch;
    this.settings = loadSettings({
      viewDist: touchDefault ? 3 : 6,
      pixelRatio: touchDefault ? 1 : Math.min(devicePixelRatio || 1, 1.5),
      sensitivity: 1, volume: 0.5, musicVolume: 0.4,
      touchSize: 64, touchOpacity: 0.55, showTouch: touchDefault,
      autoJump: touchDefault, showInfo: false,
    });

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: !touchDefault, powerPreference: 'high-performance' });
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.08, 400);
    this.scene.add(this.camera);
    addEventListener('resize', () => this.resize());

    this.audio = new Audio();
    this.touch = new TouchControls(this.input, document.body);
    this.inv = new Inventory();
    this.hud = new HUD(this);
    this.inv.onChange = () => this.hud.refreshHotbar();

    setPanelListener((open) => {
      this.paused = open;
      this.input.enabled = !open;
      if (open) this.input.exitLock();
      document.getElementById('hud').style.visibility = open && !this.running ? 'hidden' : 'visible';
    });
    this.input.onUnlock = () => {
      // 電腦版：按 Esc 解除滑鼠鎖定時打開暫停選單
      if (this.running && !panelOpen() && !this.input.isTouch && !this.suppressPause) showPause(this);
      this.suppressPause = false;
    };

    this.saveHandlers = []; this.loadHandlers = []; this.newGameHandlers = [];
    await setupModules(this);
    // 雲端帳號：曾經登入過就在背景恢復；存檔寫入時自動上傳
    // 測試模式（網址加 ?test）：不存檔、不連雲端，避免動到孩子的進度
    if (!this.testMode) { setupSync(this); initCloud(); }
    else { const { setupTestApi } = await import('./game/testApi.js'); setupTestApi(this); }
    this.applySettings();
    this.resize();
    if (!this.testMode) {
      if (await updateOnStart((t) => { msg.textContent = t; })) return;   // 有新版本：重新載入中
      watchUpdate(this);
    }
    document.getElementById('loading').classList.add('hide');
    document.getElementById('hud').style.visibility = 'hidden';
    this.touch.show(false);
    showTitle(this);
    // 標題畫面背景先跑一個世界
    this.renderer.setAnimationLoop(() => this.frame());
  }

  applySettings() {
    const s = this.settings;
    if (!this.testMode) storeSettings(s);
    this.renderer.setPixelRatio(s.pixelRatio);
    this.input.sensitivity = s.sensitivity;
    this.input.setBinds(currentBinds(s));
    this.audio.volume = s.volume;
    if (this.applyMusicVolume) this.applyMusicVolume();
    this.touch.size = s.touchSize; this.touch.opacity = s.touchOpacity; this.touch.applyStyle();
    this.touch.show(s.showTouch && this.running);
    document.body.classList.toggle('touch', !!s.showTouch);
    if (this.world) this.world.setViewDist(s.viewDist);
    if (this.player) this.player.autoJump = s.autoJump;
    this.resize();
  }

  resize() {
    if (!this.renderer) return;
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
  }

  // 建立世界
  createWorld(seed, diffs, plan) {
    this.seed = seed;
    // 線上世界用大家共用的規劃；自己的冒險用存檔裡的
    const shared = this.online ? this.sharedPlan : null;
    this.layout = this.online ? shared : plan.layout;
    const terrain = this.online ? (shared ? shared.terrain || { v: 2, old: shared.old } : null) : plan.terrain;
    this.world = new World(this.scene, seed, diffs, terrain);
    this.world.setViewDist(this.settings.viewDist);
    this.player = new Player(this.world);
    this.player.autoJump = this.settings.autoJump;
    this.player.onDamage = (amt, src) => {
      this.hud.flashDamage(); this.audio.hurt();
      wearOnHit(this, src, this.player.guarding && !!this.inv.armor.offhand);
      this.shake = Math.max(this.shake, 0.15);
    };
    this.player.onDeath = (src) => this.onDeath(src);
    this.player.onRoll = () => this.audio.roll();
    this.interact = new Interact(this);
    this.particles = new Particles(this.scene, this.world.uniforms.map.value);
    if (!this.effects) this.effects = new Effects(this);
    this.sky = new Sky(this.scene, this.camera);
    if (this.onWorldCreated) this.onWorldCreated();
  }

  findSpawn(g = this.world.gen.big ? this.world.gen : this.world.gen.base) {
    for (let r = 0; r < 200; r += 4) {
      for (let a = 0; a < 8; a++) {
        const x = Math.round(Math.cos(a * Math.PI / 4) * r) + 8, z = Math.round(Math.sin(a * Math.PI / 4) * r) + 8;
        const h = g.heightAt(x, z);
        if (h > SEA_LEVEL + 1 && g.biomeAt(x, z) === 0) return { x: x + 0.5, y: h + 1, z: z + 0.5 };
      }
    }
    return { x: 8.5, y: 50, z: 8.5 };
  }

  startNew(seed, options = {}) {
    const { diffs: startDiffs, ...opts } = options;
    this.options = { name: '冒險者', deathMode: 'easy', crystalOrder: 'fixed', ...opts };
    this.createWorld(seed, startDiffs || {}, this.online ? null : freshPlan(this, seed));
    this.spawn = this.findSpawn();
    this.player.pos.set(this.spawn.x, this.spawn.y + 0.5, this.spawn.z);
    this.needSurfaceFix = true;
    this.inv.add('bread', 3);
    this.inv.add('torch', 8);
    this.begin();
    setTimeout(() => this.hud.toast(`歡迎來到方塊世界，${this.options.name}！先去砍樹拿原木吧`, 'good'), 1500);
    for (const h of this.newGameHandlers) h();
  }

  startFromSave(d) {
    if (!d) return this.startNew(Math.floor(Math.random() * 999999));
    this.options = { name: '冒險者', deathMode: 'easy', crystalOrder: 'fixed', ...(d.options || {}) };
    const plan = this.online ? null : planForSave(this, d);
    this.createWorld(d.seed, d.diffs || {}, plan);
    const p = d.player || {};
    this.spawn = d.spawn || this.findSpawn();
    if (p.pos) this.player.pos.set(p.pos[0], p.pos[1], p.pos[2]); else this.player.pos.set(this.spawn.x, this.spawn.y, this.spawn.z);
    this.player.yaw = p.yaw || 0; this.player.pitch = p.pitch || 0;
    this.player.hp = p.hp ?? 20; this.player.food = p.food ?? 20;
    this.time = d.time ?? 0.02; this.day = d.day || 1;
    this.inv.fromJSON(d.inv);
    for (const h of this.loadHandlers) h(d);
    this.begin();
    // 地點搬動過（世界放大）：人可能卡在地形裡，先找回地面
    const sig = this.layoutSig();
    if ((plan && plan.moved) || (this.online && d.layoutSig !== sig)) {
      this.needSurfaceFix = true;
      setTimeout(() => this.hud.toast('🗺️ 世界變大了！村鎮和大型魔物搬到更遠的地方，還有大海、大湖和地底大洞窟。你走過、蓋過的地方都沒有變', 'big'), 4000);
    }
    this.hud.toast(`${this.options.name}，第 ${this.day} 天，冒險繼續！`, 'good');
  }

  begin() {
    this.running = true;
    document.getElementById('hud').style.visibility = 'visible';
    this.touch.show(this.settings.showTouch);
    this.hud.refreshHotbar();
    this.autoSaveTimer = 0;
    addEventListener('visibilitychange', () => { if (document.hidden) this.autoSave(); });
    addEventListener('beforeunload', () => this.autoSave());
  }

  layoutSig() { return this.layout ? this.layout.towns.map((t) => t.x + ',' + t.z).join(';') : ''; }

  serialize() {
    const p = this.player;
    const d = {
      version: 1, seed: this.seed, time: this.time, day: this.day, spawn: this.spawn, options: this.options,
      player: { pos: [p.pos.x, p.pos.y, p.pos.z], yaw: p.yaw, pitch: p.pitch, hp: p.hp, food: p.food },
      inv: this.inv.toJSON(),
      diffs: this.world.diffs, terrain: this.world.terrain, layout: this.layout && this.layout.nests ? packLayout(this.layout) : null, layoutSig: this.layoutSig(),
    };
    for (const h of this.saveHandlers) h(d);
    return d;
  }

  autoSave() {
    if (!this.running || this.dead || this.testMode) return;
    const d = this.serialize();
    if (this.online) d.diffs = {};   // 線上世界的方塊存在雲端，個人存檔只存角色
    writeSave(this.saveSlot || 'auto', d);
  }

  onDeath() {
    this.dead = true;
    if (this.showDeath) this.showDeath();
  }

  respawn() {
    this.dead = false;
    const sp = this.bedSpawn || this.spawn;
    this.player.pos.set(sp.x, sp.y + 0.5, sp.z);
    this.player.vel.set(0, 0, 0);
    this.player.hp = this.player.maxHp;
    this.player.food = Math.max(this.player.food, 12);
    this.player.fallStart = null;
    this.needSurfaceFix = !this.bedSpawn;
  }

  daylight() {
    const t = this.time;
    // 0~0.62 白天、0.62~0.72 黃昏、0.72~0.95 夜晚、0.95~1 清晨
    if (t < 0.62) return 1;
    if (t < 0.72) return 1 - (t - 0.62) / 0.1 * 0.8;
    if (t < 0.95) return 0.2;
    return 0.2 + (t - 0.95) / 0.05 * 0.8;
  }
  isNight() { return this.time > 0.7 && this.time < 0.97; }

  frame() {
    const now = performance.now();
    let dt = Math.min(0.05, (now - (this.lastT || now)) / 1000);
    this.lastT = now;
    this.fps = this.fps ? this.fps * 0.95 + (1 / Math.max(dt, 0.001)) * 0.05 : 60;

    if (!this.world) {
      // 標題畫面：只渲染背景色
      this.renderer.setClearColor(0x1b2a3a);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    const st = this.input.state();
    const p = this.player;
    this.world.update(p.pos.x, p.pos.z);

    // 出生時把玩家放到地表
    if (this.needSurfaceFix && this.world.isReady(p.pos.x, p.pos.z)) {
      // 找附近地表是草地／沙地／雪地的位置（避免出生在樹上）
      const bx = Math.floor(p.pos.x), bz = Math.floor(p.pos.z);
      let best = null;
      for (let r = 0; r <= 8 && !best; r++) {
        for (let dz = -r; dz <= r && !best; dz++) for (let dx = -r; dx <= r && !best; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
          const y = this.world.surfaceY(bx + dx, bz + dz);
          const top = this.world.getBlock(bx + dx, y - 1, bz + dz);
          if (y > 0 && [B.GRASS, B.SAND, B.SNOW, B.DIRT, B.ASH].includes(top)) best = [bx + dx + 0.5, y, bz + dz + 0.5];
        }
      }
      if (!best) { const y = this.world.surfaceY(bx, bz); best = [p.pos.x, y, p.pos.z]; }
      if (best[1] > 0) { p.pos.set(best[0], best[1] + 0.01, best[2]); p.vel.set(0, 0, 0); }
      this.needSurfaceFix = false;
    }

    if (this.hitStop > 0) { this.hitStop -= dt; dt *= 0.05; }

    if (!this.paused && this.running && !this.dead) {
      // 視角
      p.yaw -= st.lookDX;
      p.pitch -= st.lookDY;
      p.pitch = Math.max(-1.55, Math.min(1.55, p.pitch));
      // 快捷欄
      for (let i = 0; i < 9; i++) if (st.pressed.has('slot' + i)) { this.inv.selected = i; this.hud.refreshHotbar(); }
      if (st.wheel) { this.inv.selected = (this.inv.selected + st.wheel + 9) % 9; this.hud.refreshHotbar(); }
      if (st.pressed.has('eat')) this.eat();
      if (st.pressed.has('fly') && this.debug) p.flying = !p.flying;

      p.update(dt, { ...st, roll: st.pressed.has('roll') });
      this.interact.update(dt, st);
      if (this.updateModules) this.updateModules(dt, st);

      if (!this.online) this.time += dt / DAY_LENGTH;   // 線上世界的時間由伺服器時鐘決定
      if (this.time >= 1) { this.time -= 1; this.day++; this.hud.toast(`第 ${this.day} 天的早晨`, 'good'); }

      this.autoSaveTimer += dt;
      if (this.autoSaveTimer > 60) { this.autoSaveTimer = 0; this.autoSave(); }
    }

    if (st.pressed.has('escape')) {
      if (!closeTop() && this.running) { if (this.input.isTouch || !this.input.locked) showPause(this); }
    }
    if (st.pressed.has('bag') && this.running && !this.dead) {
      if (!closeTop() && this.openInventory) this.openInventory();
    }
    this.input.endFrame();

    // 畫面
    const dl = this.weatherLight ? this.weatherLight(this.daylight()) : this.daylight();   // 天氣會讓天色變暗
    // 明光護符：夜晚像有月光，看得比較清楚
    this.world.uniforms.daylight.value = (this.growth && this.growth.charm('charm_light')) || this.petLight ? Math.max(dl, 0.45) : dl;
    this.sky.update(this.time, dl, p.headInWater);
    this.world.uniforms.fogColor.value.copy(this.sky.fogColor);
    if (p.headInWater) { this.world.uniforms.fogNear.value = 2; this.world.uniforms.fogFar.value = 14; }
    else this.world.setViewDist(this.world.viewDist);
    if (this.weatherFog && !p.headInWater) this.weatherFog(this.world.uniforms);

    this.shake = Math.max(0, this.shake - dt * 0.8);
    p.applyToCamera(this.camera, this.shake);
    this.particles.update(dt);
    this.effects && this.effects.update(dt);
    this.hud.update(dt);

    if (this.settings.showInfo) {
      const bx = Math.floor(p.pos.x), by = Math.floor(p.pos.y), bz = Math.floor(p.pos.z);
      this.hud.setInfo(`FPS ${this.fps.toFixed(0)}  座標 ${bx}, ${by}, ${bz}\n${BIOME_NAMES[this.world.gen.biomeAt(bx, bz)]}  第 ${this.day} 天 ${this.clockText()}  chunk ${this.world.loadedCount()}`);
    } else this.hud.setInfo(`第 ${this.day} 天 ${this.clockText()}${this.weatherText ? '　' + this.weatherText() : ''}`);
    if (this.extraInfo) this.hud.info.textContent += this.extraInfo();

    const selfCam = this.looks && this.looks.camera();   // 「看看自己」
    this.renderer.render(this.scene, selfCam || this.camera);
    if (this.heldView && !selfCam) { this.heldView.update(dt); this.heldView.render(this.renderer, this.camera); }
  }

  clockText() {
    const h = (6 + this.time * 24) % 24;
    const hh = Math.floor(h), mm = Math.floor((h - hh) * 60 / 10) * 10;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  eat() {
    const s = this.inv.held;
    let it = s && ITEMS[s.id];
    let fromSlot = this.inv.selected;
    if (!it || it.type !== 'food') {
      // 自動找背包裡的食物
      fromSlot = this.inv.slots.findIndex((x) => x && ITEMS[x.id].type === 'food');
      if (fromSlot < 0) { this.hud.toast('背包裡沒有食物'); return; }
      it = ITEMS[this.inv.slots[fromSlot].id];
    }
    if (this.player.food >= this.player.maxFood) { this.hud.toast('現在還很飽'); return; }
    this.player.food = Math.min(this.player.maxFood, this.player.food + it.food);
    const slot = this.inv.slots[fromSlot];
    slot.count--; if (slot.count <= 0) this.inv.slots[fromSlot] = null;
    this.inv.changed();
    this.audio.eat();
    this.hud.toast(`吃了${it.name}，飽食度 +${it.food}`);
  }
}

const game = new Game();
window.__game = game;
game.debug = new URLSearchParams(location.search).has('debug');
game.testMode = new URLSearchParams(location.search).has('test');
game.init().catch((e) => {
  console.error(e);
  const m = document.getElementById('loadMsg');
  if (m) m.textContent = '發生錯誤：' + e.message;
});
