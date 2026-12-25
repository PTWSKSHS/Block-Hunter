// 玩家：第一人稱移動、碰撞、跳躍、游泳、衝刺、翻滾、體力
import * as THREE from 'three';
import { B, BLOCKS } from '../engine/blocks.js';

const HALF_W = 0.3, HEIGHT = 1.8, EYE = 1.62;
const GRAVITY = 28, JUMP_V = 8.7;
const SMOOTH = new Set([B.BEDROCK, B.RUIN, B.RUIN_GLYPH, B.RUIN_GATE, B.RUIN_CHEST]);   // 爬不上去的方塊

export class Player {
  constructor(world) {
    this.world = world;
    this.pos = new THREE.Vector3(0.5, 40, 0.5);
    this.vel = new THREE.Vector3();
    this.yaw = 0; this.pitch = 0;
    this.onGround = false;
    this.inWater = false; this.inLava = false; this.headInWater = false;
    this.maxHp = 20; this.hp = 20;
    this.maxStamina = 100; this.stamina = 100; this.staminaWait = 0;
    // 可由成長系統調整：翻滾時間（無敵）、翻滾體力、翻滾速度、體力回復速度
    this.rollDur = 0.35; this.rollCost = 25; this.rollSpeed = 10; this.staminaRegen = 22;
    this.maxFood = 20; this.food = 20; this.foodTimer = 0;
    this.rollTime = 0; this.rollDir = new THREE.Vector3();
    this.invuln = 0;
    this.fallStart = null;
    this.sprinting = false;
    this.autoJump = false;
    this.flying = false;
    this.walkPhase = 0;
    this.onDamage = null;
    this.onDeath = null;
  }

  get eye() { return new THREE.Vector3(this.pos.x, this.pos.y + EYE, this.pos.z); }

  lookDir(out = new THREE.Vector3()) {
    const cp = Math.cos(this.pitch);
    return out.set(-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp);
  }

  collides(px, py, pz) {
    const w = this.world;
    const x0 = Math.floor(px - HALF_W), x1 = Math.floor(px + HALF_W - 1e-6);
    const y0 = Math.floor(py), y1 = Math.floor(py + HEIGHT - 1e-6);
    const z0 = Math.floor(pz - HALF_W), z1 = Math.floor(pz + HALF_W - 1e-6);
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      if (w.isSolid(x, y, z)) {
        const id = w.getBlock(x, y, z);
        // 床（半格）
        if (id >= 0 && BLOCKS[id].shape === 'slab' && py >= y + 0.5 - 1e-6) continue;
        return true;
      }
    }
    return false;
  }

  // 某個方塊格是否與玩家重疊（放置方塊時檢查）
  overlapsBlock(bx, by, bz) {
    return bx + 1 > this.pos.x - HALF_W && bx < this.pos.x + HALF_W &&
      by + 1 > this.pos.y && by < this.pos.y + HEIGHT &&
      bz + 1 > this.pos.z - HALF_W && bz < this.pos.z + HALF_W;
  }

  moveAxis(axis, d) {
    if (d === 0) return false;
    const steps = Math.ceil(Math.abs(d) / 0.3);
    const sd = d / steps;
    for (let i = 0; i < steps; i++) {
      const np = this.pos.clone();
      np.setComponent(axis, np.getComponent(axis) + sd);
      if (this.collides(np.x, np.y, np.z)) {
        // 貼齊方塊邊緣
        if (axis === 1) {
          if (sd < 0) this.pos.y = Math.floor(this.pos.y + sd) + 1;
          else this.pos.y = Math.ceil(this.pos.y + HEIGHT + sd) - 1 - HEIGHT - 1e-4;
        } else {
          const p = this.pos.getComponent(axis);
          const edge = sd > 0 ? Math.floor(p + HALF_W + sd) - HALF_W - 1e-4 : Math.floor(p - HALF_W + sd) + 1 + HALF_W + 1e-4;
          if (!this.collides(...(axis === 0 ? [edge, this.pos.y, this.pos.z] : [this.pos.x, this.pos.y, edge]))) this.pos.setComponent(axis, edge);
        }
        return true;
      }
      this.pos.copy(np);
    }
    return false;
  }

  blockAtBody(dy) {
    const id = this.world.getBlock(Math.floor(this.pos.x), Math.floor(this.pos.y + dy), Math.floor(this.pos.z));
    return id;
  }

  damage(amount, source) {
    if (this.invuln > 0 || this.hp <= 0) return false;
    if (this.rollTime > 0) return false; // 翻滾無敵
    // 舉盾：擋下大部分傷害，消耗體力
    if (this.guarding && this.stamina > 0) {
      amount *= 1 - this.guardBlock;
      this.stamina = Math.max(0, this.stamina - this.guardCost);
      this.staminaWait = 0.8;
      if (this.onGuard) this.onGuard();
    }
    if (this.armorReduce) amount *= (1 - this.armorReduce);
    if (this.damageMul !== undefined) amount *= this.damageMul;   // 守護劍陣
    this.hp = Math.max(0, this.hp - amount);
    this.invuln = 0.5;
    if (this.onDamage) this.onDamage(amount, source);
    if (this.hp <= 0 && this.onDeath) this.onDeath(source);
    return true;
  }

  // ---------- 攀爬與滑翔 ----------
  // 前方這個高度有沒有可以抓的方塊；遺跡和神殿的牆太光滑，抓不住
  wallAt(wx, wz, dy) {
    const x = Math.floor(this.pos.x + wx * (HALF_W + 0.25)), y = Math.floor(this.pos.y + dy), z = Math.floor(this.pos.z + wz * (HALF_W + 0.25));
    if (!this.world.isSolid(x, y, z)) return 0;
    const id = this.world.getBlock(x, y, z);
    return id > 0 && SMOOTH.has(id) ? 0 : 1;
  }
  // 面對兩格以上的岩壁，按住「前進＋跳躍」往上爬；放開跳躍就慢慢滑下來
  climbStep(dt, input, len, wx, wz) {
    const was = this.climbing; this.climbing = false;
    if (this.onGround || this.noClimb || this.rollTime > 0 || len < 0.3 || this.stamina <= 0.5) return false;
    // 只看主要的那個方向，貼著牆角也抓得住
    const ax = Math.abs(wx) > Math.abs(wz) ? Math.sign(wx) : 0, az = ax ? 0 : Math.sign(wz);
    const low = this.wallAt(ax, az, 0.1), high = this.wallAt(ax, az, 1.2);
    if (!(high || (was && low)) || this.vel.y > 5.5) return false;
    if (!input.jump && !was) return false;
    this.climbing = true; this.gliding = false;
    this.stamina -= (input.jump ? 15 : 6) * dt; this.staminaWait = 0.8;
    this.vel.y = input.jump ? (high ? 2.7 : 4.6) : -1.4;
    if (this.onClimb) this.onClimb(dt);
    return true;
  }
  // 滑翔翼：gear 由背包裡的滑翔翼決定，在空中按一下跳躍張開／收起
  gliderStep(dt, input) {
    const G = this.gliderGear, press = input.jump && !this.jumpHeld;
    if (!G || this.glide) { this.gliding = false; return; }
    if (press && !this.onGround && this.jumpFree > 0.12) {
      if (this.gliding) this.gliding = false;
      else if (this.stamina > 5 && !this.collides(this.pos.x, this.pos.y - 1.6, this.pos.z)) { this.gliding = true; if (this.onGlide) this.onGlide(); }
    }
    if (!this.gliding) return;
    if (this.stamina <= 0) { this.gliding = false; if (this.onGlideTired) this.onGlideTired(); return; }
    this.stamina -= G.cost * dt; this.staminaWait = 0.8;
    // 低頭俯衝比較快、掉得也快；抬頭慢慢飄
    const dive = Math.max(0, -this.pitch - 0.25), fall = G.fall * (1 + dive * 2.4), sp = G.speed * (1 + dive * 0.5);
    if (this.vel.y < -fall) this.vel.y = Math.min(-fall, this.vel.y + 65 * dt);
    const back = input.mz < -0.3 ? 0.35 : 1, k = Math.min(1, dt * 2.6);
    this.vel.x += (-Math.sin(this.yaw) * sp * back - this.vel.x) * k;
    this.vel.z += (-Math.cos(this.yaw) * sp * back - this.vel.z) * k;
    this.fallStart = null;
  }

  // input: { mx, mz, jump, sprint, roll }
  update(dt, input) {
    if (this.invuln > 0) this.invuln -= dt;
    const w = this.world;
    // 還沒載入的區域先不要動
    if (!w.isReady(this.pos.x, this.pos.z)) return;

    if (this.cartStep) { this.cartStep(dt, input); return; }   // 坐在礦車上

    const feet = this.blockAtBody(0.1), body = this.blockAtBody(0.9), head = this.blockAtBody(EYE);
    this.inWater = feet === B.WATER || body === B.WATER;
    this.inLava = feet === B.LAVA || body === B.LAVA;
    this.headInWater = head === B.WATER;

    // 移動方向（相機座標）
    let mx = input.mx, mz = input.mz;
    const len = Math.hypot(mx, mz);
    if (len > 1) { mx /= len; mz /= len; }
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    const wx = mx * cos - mz * sin;    // mz 為前進量
    const wz = -mx * sin - mz * cos;

    // 體力
    const wantSprint = input.sprint && len > 0.1 && this.stamina > 1 && this.food > 3;
    this.sprinting = wantSprint;
    if (wantSprint) { this.stamina -= 14 * dt; this.staminaWait = 0.8; }

    // 翻滾
    if (input.roll && this.rollTime <= 0 && this.stamina >= this.rollCost && this.onGround) {
      this.stamina -= this.rollCost; this.staminaWait = 0.8;
      this.rollTime = this.rollDur;
      if (len > 0.1) this.rollDir.set(wx, 0, wz).normalize();
      else this.rollDir.set(-sin, 0, -cos).multiplyScalar(-1); // 原地翻滾 = 後退
      if (this.onRoll) this.onRoll();
    }
    if (this.staminaWait > 0) this.staminaWait -= dt;
    else this.stamina = Math.min(this.maxStamina, this.stamina + this.staminaRegen * dt);
    this.stamina = Math.max(0, this.stamina);

    let speed = (this.sprinting ? 6.4 : 4.3) * (this.speedMul || 1) * (this.cardSpeed || 1);   // speedMul：騎乘夥伴、抱著蛋
    if (this.inWater || this.inLava) speed *= 0.55;
    let tx = wx * speed, tz = wz * speed;
    if (this.rollTime > 0) {
      this.rollTime -= dt;
      tx = this.rollDir.x * this.rollSpeed; tz = this.rollDir.z * this.rollSpeed;
    }
    // 加速度（地面靈敏、空中較慢）
    const acc = this.onGround || this.rollTime > 0 ? 18 : 6;
    const k = Math.min(1, acc * dt);
    if (!this.gliding) {
      this.vel.x += (tx - this.vel.x) * k;
      this.vel.z += (tz - this.vel.z) * k;
    }

    if (this.flying) {
      this.vel.y = (input.jump ? 8 : 0) - (input.descend ? 8 : 0);
    } else if (this.inWater || this.inLava) {
      this.vel.y -= GRAVITY * 0.25 * dt;
      if (input.jump) this.vel.y = Math.min(this.vel.y + 30 * dt, 3.5);
      this.vel.y = Math.max(this.vel.y, -3);
      this.fallStart = null;
    } else if (this.climbStep(dt, input, len, wx, wz)) {
      this.fallStart = null;
    } else {
      this.vel.y -= GRAVITY * dt;
      if (this.vel.y < -40) this.vel.y = -40;
      if (input.jump && this.onGround) { this.vel.y = JUMP_V; this.onGround = false; }
      // 騎乘會飛的夥伴：在空中按住跳躍可以滑翔
      if (this.glide && input.jump && !this.onGround && this.vel.y < -2) { this.vel.y = -2; this.fallStart = null; }
      this.gliderStep(dt, input);
    }

    // 自動跳躍（平板）
    if (this.autoJump && this.onGround && len > 0.3) {
      const ax = this.pos.x + wx * 0.55, az = this.pos.z + wz * 0.55;
      if (this.collides(ax, this.pos.y + 0.05, az) && !this.collides(ax, this.pos.y + 1.05, az) && !this.collides(this.pos.x, this.pos.y + 1.05, this.pos.z)) {
        this.vel.y = JUMP_V;
      }
    }

    this.jumpHeld = !!input.jump;
    this.jumpFree = this.onGround ? 0 : (this.jumpFree || 0) + dt;   // 離地多久
    const wasOnGround = this.onGround;
    const vy = this.vel.y * dt;
    const hitY = this.moveAxis(1, vy);
    if (hitY) {
      if (vy < 0) this.onGround = true;
      this.vel.y = 0;
    } else {
      this.onGround = false;
    }
    if (this.moveAxis(0, this.vel.x * dt)) this.vel.x = 0;
    if (this.moveAxis(2, this.vel.z * dt)) this.vel.z = 0;

    // 摔落傷害
    if (!this.onGround && !this.inWater && !this.flying) {
      if (this.fallStart === null || this.pos.y > this.fallStart) this.fallStart = this.pos.y;
    }
    if (this.onGround && !wasOnGround && this.fallStart !== null) {
      const h = this.fallStart - this.pos.y;
      if (h > 4) this.damage(Math.floor(h - 3), 'fall');
      this.fallStart = null;
    }
    if (this.onGround || this.inWater || this.inLava) { this.fallStart = null; this.gliding = false; }

    // 岩漿灼傷
    if (this.inLava) this.damage(this.lavaDamage || 3, 'lava');

    // 掉出世界
    if (this.pos.y < -10) { this.damage(100, 'void'); }

    // 飽食度：慢慢下降；飽食度高時回血
    this.foodTimer += dt * (this.sprinting ? 2.5 : 1);
    if (this.foodTimer > 40) { this.foodTimer = 0; this.food = Math.max(0, this.food - 1); }
    this.regenTimer = (this.regenTimer || 0) + dt;
    if (this.regenTimer > 4) {
      this.regenTimer = 0;
      if (this.food >= 14 && this.hp < this.maxHp && this.hp > 0) this.hp = Math.min(this.maxHp, this.hp + 1);
      if (this.food <= 0) this.damage(1, 'hunger');
    }

    if (this.onGround && Math.hypot(this.vel.x, this.vel.z) > 0.5) this.walkPhase += dt * Math.hypot(this.vel.x, this.vel.z) * 1.6;
  }

  applyToCamera(camera, shake = 0) {
    const bob = this.onGround ? Math.sin(this.walkPhase * 2) * 0.04 : 0;
    camera.position.set(this.pos.x, this.pos.y + EYE + bob - (this.rollTime > 0 ? 0.6 : 0), this.pos.z);
    if (shake > 0) {
      camera.position.x += (Math.random() - 0.5) * shake;
      camera.position.y += (Math.random() - 0.5) * shake;
    }
    camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }
}
