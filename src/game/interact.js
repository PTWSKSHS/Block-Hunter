// 挖掘與放置：射線選取、挖掘進度（裂痕貼圖）、放置方塊、使用家具
import * as THREE from 'three';
import { BLOCKS, B, TILE, ATLAS_COLS } from '../engine/blocks.js';
import { ITEMS } from './items.js';
import { wearHeld } from './repair.js';

const REACH = 5;

export class Interact {
  constructor(game) {
    this.game = game;
    this.target = null;
    this.progress = 0;
    this.breakKey = null;
    this.swing = 0;
    this.placeCooldown = 0;

    const scene = game.scene;
    // 選取框
    const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004));
    this.outline = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.55 }));
    this.outline.visible = false;
    scene.add(this.outline);
    // 裂痕
    this.crackGeo = new THREE.BoxGeometry(1.006, 1.006, 1.006);
    this.crackUV0 = this.crackGeo.attributes.uv.array.slice();
    this.crack = new THREE.Mesh(this.crackGeo, new THREE.MeshBasicMaterial({
      map: game.world.uniforms.map.value, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    }));
    this.crack.visible = false;
    this.crackStage = -1;
    scene.add(this.crack);
  }

  setCrackStage(stage) {
    if (stage === this.crackStage) return;
    this.crackStage = stage;
    const tile = TILE['crack' + stage];
    const col = tile % ATLAS_COLS, row = Math.floor(tile / ATLAS_COLS);
    const u0 = col / ATLAS_COLS, v0 = 1 - (row + 1) / ATLAS_COLS, s = 1 / ATLAS_COLS;
    const uv = this.crackGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.array[i * 2] = u0 + this.crackUV0[i * 2] * s;
      uv.array[i * 2 + 1] = v0 + this.crackUV0[i * 2 + 1] * s;
    }
    uv.needsUpdate = true;
  }

  // 計算挖掘時間（秒）與是否能取得掉落物
  breakInfo(id) {
    const def = BLOCKS[id];
    const it = this.game.inv.heldItem;
    const tool = it && it.tool;
    if (def.hardness < 0) return { time: Infinity, harvest: false };
    const right = tool && def.tool && tool.kind === def.tool;
    const harvest = def.minTier === 0 || (right && tool.tier >= def.minTier);
    let time = def.hardness * 1.5 / (right ? tool.speed : 1);
    if (!harvest) time *= 3.3;
    if (this.game.cards) time /= 1 + this.game.cards.sum('dig');
    if (this.game.digSpeedMul) time /= this.game.digSpeedMul;   // 礦工護符等加成
    if (this.game.buff && this.game.buff.dig) time /= 1 + this.game.buff.dig;   // 料理加成
    return { time: Math.max(0.05, time), harvest };
  }

  update(dt, st) {
    const g = this.game;
    // 釣魚中：左右鍵都用來收線
    if (g.fishing && g.fishing.handle(dt, st)) { this.resetBreak(); this.outline.visible = false; this.placeCooldown = 0.3; return; }
    const cam = g.camera;
    const dir = new THREE.Vector3();
    if (st.aim) {
      // 從手指位置往畫面裡射出
      const r = g.renderer.domElement.getBoundingClientRect();
      dir.set(((st.aim.x - r.left) / r.width) * 2 - 1, -((st.aim.y - r.top) / r.height) * 2 + 1, 0.5)
        .unproject(cam).sub(cam.position).normalize();
    } else cam.getWorldDirection(dir);
    const hit = g.world.raycast(cam.position, dir, REACH);
    this.target = hit;
    this.ray = [cam.position, dir];
    if (this.swing > 0) this.swing -= dt;
    if (this.placeCooldown > 0) this.placeCooldown -= dt;

    if (hit) {
      this.outline.visible = true;
      this.outline.position.set(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5);
    } else this.outline.visible = false;

    // 攻擊優先打魔物
    if (st.attack && g.combat && g.combat.tryAttack(cam.position, dir, hit ? hit.dist : Infinity)) {
      this.resetBreak();
    } else if (st.attack && !hit && g.combat) {
      g.combat.swingAir(cam.position, dir);
      this.resetBreak();
    } else if (st.attack && hit) {
      const k = hit.x + ',' + hit.y + ',' + hit.z;
      if (k !== this.breakKey) { this.breakKey = k; this.progress = 0; }
      const info = this.breakInfo(hit.id);
      if (info.time === Infinity) {
        if (!this.warned) { g.hud.toast('這個方塊太堅硬了，挖不動！'); this.warned = true; }
      } else {
        this.progress += dt / info.time;
        if (this.swing <= 0) { this.swing = 0.25; g.hud.swing(); g.heldView && g.heldView.swing(); g.audio && g.audio.dig(BLOCKS[hit.id]); }
        if (this.progress >= 1) this.breakBlock(hit, info.harvest);
      }
      const stage = Math.min(9, Math.floor(this.progress * 10));
      this.crack.visible = info.time !== Infinity;
      this.crack.position.set(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5);
      this.setCrackStage(stage);
    } else {
      this.resetBreak();
    }
    if (!st.attack) this.warned = false;

    const wantUse = st.pressed.has('place') || st.pressed.has('tap') || st.pressed.has('use');
    if (wantUse && this.placeCooldown <= 0) { this.use(hit, st.pressed.has('tap')); this.placeCooldown = 0.15; }
    // 拿著藍圖按住右鍵（平板按住「放置」）：照著影子連續放
    else if (st.guard && this.placeCooldown <= 0 && g.blueprint && g.blueprint.use(cam.position, dir, hit, true)) this.placeCooldown = 0.18;
  }

  resetBreak() {
    this.progress = 0; this.breakKey = null;
    this.crack.visible = false;
  }

  breakBlock(hit, harvest) {
    const g = this.game;
    const def = BLOCKS[hit.id];
    g.world.setBlock(hit.x, hit.y, hit.z, B.AIR);
    // 門有上下兩半：拆一半，另一半也一起拆掉
    if (def.door) { const oy = hit.y + (def.door.top ? -1 : 1), o = g.world.getBlock(hit.x, oy, hit.z); if (o > 0 && BLOCKS[o].door) g.world.setBlock(hit.x, oy, hit.z, B.AIR); }
    this.resetBreak();
    if (g.circuit) g.circuit.changed(hit.x, hit.y, hit.z, def);
    g.audio && g.audio.breakBlock(def);
    g.particles && g.particles.burst(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5, def);
    // 用工具挖掘會消耗耐久度
    const it = g.inv.heldItem;
    if (it && (it.tool || it.weapon)) wearHeld(g);
    g.stats && g.stats.blockBroken(def);
    g.onBlockBroken && g.onBlockBroken(hit, def);
    // 底下的方塊被挖掉，上面的植物也一起掉下來
    const up = g.world.getBlock(hit.x, hit.y + 1, hit.z);
    if (up > 0 && BLOCKS[up].crop) { g.world.setBlock(hit.x, hit.y + 1, hit.z, B.AIR); g.farming && g.farming.broken(hit.x, hit.y + 1, hit.z, BLOCKS[up].crop); }
    if (up > 0 && BLOCKS[up].plant) { g.world.setBlock(hit.x, hit.y + 1, hit.z, B.AIR); this.dropPlant(BLOCKS[up]); }
    if (def.crop) { g.farming && g.farming.broken(hit.x, hit.y, hit.z, def.crop); return; }
    if (def.plant) { this.dropPlant(def); return; }
    if (def.special === 'puzzle') { g.onPuzzleOre && g.onPuzzleOre(hit); return; }
    if (!harvest) { if (def.minTier > 0) g.hud.toast(`需要更好的工具才能取得「${def.name}」`); return; }
    let drop = def.drop;
    if (drop === 'apple_or_none') drop = Math.random() < 0.08 ? 'apple' : null;
    if (drop) {
      const left = g.inv.add(drop, def.dropCount);
      if (left < def.dropCount) g.hud.pickup(drop, def.dropCount - left);
      if (left > 0) g.hud.toast('背包滿了！');
    }
  }

  // 植物掉落：照 data/plants.js 的 drops；沒寫就掉植物本身
  dropPlant(def) {
    const g = this.game, p = def.plant;
    const give = (id, n) => {
      if (!ITEMS[id] || n <= 0) return;
      const left = g.inv.add(id, n);
      if (left < n) g.hud.pickup(id, n - left);
      if (left > 0) g.hud.toast('背包滿了！');
    };
    g.farming && g.farming.wildDrop(p);
    if (!p.drops || p.self) give(def.key, 1);
    for (const d of p.drops || []) {
      if (Math.random() > (d.chance ?? 1)) continue;
      const lo = d.min ?? 1, hi = d.max ?? lo;
      give(d.id, lo + Math.floor(Math.random() * (hi - lo + 1)));
    }
  }

  // 開關門（上下兩半一起換）
  toggleDoor(x, y, z, def) {
    const g = this.game, d = def.door;
    const by = d.top ? y - 1 : y;
    const map = { x: [B.DOOR_X, B.DOOR_X_TOP, B.DOOR_XO, B.DOOR_XO_TOP], z: [B.DOOR_Z, B.DOOR_Z_TOP, B.DOOR_ZO, B.DOOR_ZO_TOP] }[d.axis];
    const open = !d.open;
    // 關門時不能把自己夾在裡面
    if (!open && (g.player.overlapsBlock(x, by, z) || g.player.overlapsBlock(x, by + 1, z))) { g.hud.toast('先走出門口再關門'); return; }
    g.world.setBlock(x, by, z, open ? map[2] : map[0]);
    if (BLOCKS[g.world.getBlock(x, by + 1, z)] && BLOCKS[g.world.getBlock(x, by + 1, z)].door) g.world.setBlock(x, by + 1, z, open ? map[3] : map[1]);
    g.audio && g.audio.place && g.audio.place();
  }

  // fromTap：觸控輕點畫面，只放方塊／開家具，不會吃東西
  use(hit, fromTap = false) {
    const g = this.game;
    if (g.tryUseEntity && g.tryUseEntity()) return;
    if (g.blueprint && g.blueprint.use(this.ray[0], this.ray[1], hit)) return;
    // 先處理家具
    if (hit) {
      const def = BLOCKS[hit.id];
      if (def.circuit && def.circuit.kind === 'lever') { g.circuit.lever(hit.x, hit.y, hit.z); return; }
      if (hit.id === B.RAIL && g.cart && g.cart.use(hit)) return;
      if (def.door) { this.toggleDoor(hit.x, hit.y, hit.z, def); return; }
      if (def.special && def.special !== 'puzzle') { g.onUseBlock && g.onUseBlock(def.special, hit); return; }
    }
    if (g.fishing && g.fishing.use()) return;
    if (g.treasure && g.treasure.use()) return;
    if (g.farming && g.farming.use(hit)) return;
    const s = g.inv.held;
    const it = s && ITEMS[s.id];
    if (!it) return;
    if (it.bottle) { g.react && g.react.use(); return; }
    if (it.potion) {
      // 魔力藥水
      if (g.player.mana >= g.player.maxMana) { g.hud.toast('魔力已經是滿的'); return; }
      g.inv.consumeHeld(1);
      g.magic && g.magic.gain(it.potion.mana || 40, `喝了${it.name}`);
      g.audio && g.audio.eat && g.audio.eat();
      return;
    }
    if (it.type === 'food') { if (!fromTap) g.eat && g.eat(); return; }
    if (it.type !== 'block' || !hit) return;
    // 對著花草放方塊：直接取代那株花草
    const onPlant = BLOCKS[hit.id].plant && !BLOCKS[it.block].plant;
    const x = onPlant ? hit.x : hit.x + hit.nx, y = onPlant ? hit.y : hit.y + hit.ny, z = onPlant ? hit.z : hit.z + hit.nz;
    const cur = g.world.getBlock(x, y, z);
    if (cur < 0 || (cur !== B.AIR && !BLOCKS[cur].liquid && !BLOCKS[cur].plant)) return;
    const bdef = BLOCKS[it.block];
    // 植物要種在實心方塊上
    if (bdef.plant && (!g.world.isSolid(x, y - 1, z) || BLOCKS[cur].liquid)) { g.hud.toast(`${bdef.name}要種在地面上`); return; }
    if (bdef.solid && g.player.overlapsBlock(x, y, z)) return;
    if (g.mobs && bdef.solid && g.mobs.blockOverlapsMob(x, y, z)) return;
    if ((bdef.circuit && !bdef.solid || it.block === B.RAIL) && !g.world.isSolid(x, y - 1, z)) { g.hud.toast(`${bdef.name}要放在地面上`); return; }
    // 火把要放在實心方塊上
    if (it.block === B.TORCH && !g.world.isSolid(x, y - 1, z)) { g.hud.toast('火把要放在方塊上面'); return; }
    // 門：要兩格高，依面向決定方向
    if (it.block === B.DOOR_X) {
      if (g.world.getBlock(x, y + 1, z) !== B.AIR) { g.hud.toast('門需要兩格高的空間'); return; }
      const yaw = g.player.yaw;
      const alongX = Math.abs(Math.cos(yaw)) > Math.abs(Math.sin(yaw));   // 面向南北 → 門沿 x 方向擋住
      const lo = alongX ? B.DOOR_X : B.DOOR_Z, hi = alongX ? B.DOOR_X_TOP : B.DOOR_Z_TOP;
      if (g.world.setBlock(x, y, z, lo)) {
        g.world.setBlock(x, y + 1, z, hi);
        g.inv.consumeHeld(1); g.stats && g.stats.placed(); g.hud.swing(); g.audio && g.audio.place();
      }
      return;
    }
    if (g.world.setBlock(x, y, z, it.block)) {
      g.inv.consumeHeld(1);
      g.stats && g.stats.placed();
      if (g.circuit) g.circuit.changed(x, y, z, bdef);
      if (it.block === B.CAMP && g.onCampPlaced) g.onCampPlaced(x, y, z);
      g.hud.swing();
      g.audio && g.audio.place();
    }
  }
}
