// 戰鬥特效：刀光、命中火花、衝擊波、旋風、流星箭雨（全部用程式產生，不需要圖檔）
import * as THREE from 'three';

// 弧形刀光的著色器：依角度做出「刀頭亮、刀尾漸淡」的效果
const ARC_VERT = `
varying vec2 vP;
void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const ARC_FRAG = `
uniform vec3 uColor; uniform float uHead; uniform float uLen; uniform float uFade;
uniform float uR0; uniform float uR1;
varying vec2 vP;
void main() {
  float a = atan(vP.y, vP.x); if (a < 0.0) a += 6.2831853;
  float r = length(vP);
  float t = (uHead - a) / uLen;            // 0 = 刀頭, 1 = 刀尾
  if (t < 0.0 || t > 1.0) discard;
  float rr = (r - uR0) / (uR1 - uR0);      // 0 內緣, 1 外緣
  float edge = smoothstep(0.0, 0.35, rr) * smoothstep(1.0, 0.75, rr);
  float core = smoothstep(0.55, 0.95, rr) * (1.0 - t);
  float alpha = (1.0 - t) * edge * uFade;
  vec3 col = mix(uColor, vec3(1.0), core * 0.8);
  gl_FragColor = vec4(col, alpha);
}`;

let glowTex = null;
function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  // 十字光芒
  x.globalCompositeOperation = 'lighter';
  x.fillStyle = 'rgba(255,255,255,0.9)';
  x.fillRect(30, 2, 4, 60); x.fillRect(2, 30, 60, 4);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}

export class Effects {
  constructor(game) {
    this.game = game;
    this.scene = game.scene;
    this.camera = game.camera;
    this.list = [];       // { obj, t, life, update(e, k) }
    this.timers = [];     // 延遲執行（讓傷害與特效同步）
    this.slashSide = 1;
    // 全螢幕閃光
    this.flashEl = document.createElement('div');
    this.flashEl.id = 'fxFlash';
    document.body.appendChild(this.flashEl);
    this.banner = document.createElement('div');
    this.banner.id = 'ultBanner';
    document.body.appendChild(this.banner);
  }

  add(obj, life, update, parent = this.scene) {
    parent.add(obj);
    const e = { obj, t: 0, life, update, parent };
    this.list.push(e);
    update(e, 0);
    return e;
  }

  after(sec, fn) { this.timers.push({ t: sec, fn }); }

  update(dt) {
    for (let i = this.timers.length - 1; i >= 0; i--) {
      const tm = this.timers[i];
      if ((tm.t -= dt) <= 0) { this.timers.splice(i, 1); tm.fn(); }
    }
    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i];
      e.t += dt;
      const k = Math.min(1, e.t / e.life);
      e.update(e, k, dt);
      if (k >= 1) {
        e.parent.remove(e.obj);
        e.obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== this._shared) o.material.dispose(); });
        this.list.splice(i, 1);
      }
    }
  }

  arcMesh(r0, r1, color) {
    const geo = new THREE.RingGeometry(r0, r1, 40, 1, 0, Math.PI * 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: ARC_VERT, fragmentShader: ARC_FRAG,
      uniforms: { uColor: { value: new THREE.Color(color) }, uHead: { value: 0 }, uLen: { value: 1.6 }, uFade: { value: 1 }, uR0: { value: r0 }, uR1: { value: r1 } },
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = 999;
    return m;
  }

  // ---------- 一般攻擊刀光（跟著鏡頭） ----------
  slash(kind = 'sword', color) {
    const heavy = kind === 'hammer';
    const col = color ?? (heavy ? 0xffb347 : kind === 'none' ? 0xdfe8ff : 0x9fe8ff);
    const m = this.arcMesh(heavy ? 0.4 : 0.45, heavy ? 1.15 : 1.0, col);
    const side = (this.slashSide = -this.slashSide);
    // 刀光放在鏡頭前方：單手劍左右交替橫斬，重戰錘斜劈而下
    const grp = new THREE.Group();
    grp.position.set(0, -0.25, -0.95);
    grp.rotation.z = heavy ? 1.25 : (side > 0 ? 0.35 : -0.35);
    m.rotation.x = -0.85;
    if (side < 0 && !heavy) m.scale.x = -1;
    grp.add(m);
    const sweep = 2.8, start = -0.3;
    const life = heavy ? 0.28 : 0.2;
    this.add(grp, life, (e, k) => {
      const u = m.material.uniforms;
      u.uHead.value = ((start + sweep * Math.min(1, k * 1.6)) % 6.2831853 + 6.2831853) % 6.2831853;
      u.uLen.value = 1.2 + k * 0.8;
      u.uFade.value = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
    }, this.camera);
  }

  // ---------- 各類武器的出手特效 ----------
  weaponFx(fx, color, big = false) {
    const col = color ? new THREE.Color(color).getHex() : 0x9fe8ff;
    const cam = this.camera;
    const arc = (r0, r1, rotZ, life, sweep = 2.8, flip = false, y = -0.25, z = -0.95, rx = -0.85, c = col) => {
      const m = this.arcMesh(r0, r1, c);
      const grp = new THREE.Group();
      grp.position.set(0, y, z); grp.rotation.z = rotZ; m.rotation.x = rx;
      if (flip) m.scale.x = -1;
      grp.add(m);
      this.add(grp, life, (e, k) => {
        const u = m.material.uniforms;
        u.uHead.value = ((-0.3 + sweep * Math.min(1, k * 1.6)) % 6.2831853 + 6.2831853) % 6.2831853;
        u.uLen.value = 1.2 + k * 0.8;
        u.uFade.value = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
      }, cam);
    };
    const side = (this.slashSide = -(this.slashSide || 1));
    const streak = (len, w, x, y, c = col, life = 0.16) => {
      // 往前刺的直線光
      const mat = new THREE.MeshBasicMaterial({ color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false });
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, w, len), mat);
      m.position.set(x, y, -0.6 - len / 2); m.renderOrder = 999;
      this.add(m, life, (e, k) => { m.scale.set(1 - k * 0.6, 1 - k * 0.6, 0.4 + k * 1.2); mat.opacity = 1 - k; }, cam);
    };
    const ring = (r, c, life = 0.22, z = -1.1) => {
      const m = this.arcMesh(r * 0.6, r, c);
      m.position.set(0, -0.1, z);
      this.add(m, life, (e, k) => { const u = m.material.uniforms; u.uHead.value = 6.28; u.uLen.value = 6.28; u.uFade.value = 1 - k; m.scale.setScalar(0.5 + k); }, cam);
    };
    switch (fx) {
      case 'twin': arc(0.4, 0.85, 0.5, 0.16); arc(0.4, 0.85, -0.5, 0.16, 2.8, true); break;
      case 'thrust': streak(1.6, 0.05, 0.05, -0.18); streak(1.2, 0.02, 0.05, -0.18, 0xffffff); break;
      case 'lance': streak(2.6, 0.09, 0.08, -0.22); streak(2.2, 0.03, 0.08, -0.22, 0xffffff); ring(0.25, col, 0.18, -1.4); break;
      case 'wide': arc(0.6, 1.35, side > 0 ? 0.15 : -0.15, 0.24, 3.4, side < 0, -0.3, -1.1); break;
      case 'heavy': arc(0.5, 1.4, side > 0 ? 0.6 : -0.6, 0.32, 3.2, side < 0, -0.3, -1.1); if (big) { this.screenFlash('rgba(255,220,140,0.5)', 200); } break;
      case 'chop': arc(0.4, 1.1, 1.45, 0.24, 2.6); break;
      case 'quake': arc(0.45, 1.2, 1.3, 0.28); this.after(0.12, () => { const p = this.game && this.game.player; if (p) this.shockwave(p.pos.clone().add(new THREE.Vector3(0, 0, 0)), big ? 5 : 3, col, 0.4); }); break;
      case 'orbit': arc(0.7, 1.05, 0.2, 0.34, 6.2, side < 0, -0.2, -1.0, -1.2); break;
      case 'burst': ring(0.22, col, 0.15, -0.9 - Math.random() * 0.1); break;
      case 'arc': this.slash('sword', col); break;
      default: this.slash(fx === 'none' ? 'none' : 'sword', fx === 'none' ? undefined : col);
    }
  }

  // 飛行中的箭、弩箭、彈丸
  projectile(fx, color, ammoColor) {
    const grp = new THREE.Group();
    if (fx === 'magic') {
      // 魔力彈：會發光的球
      const c = color ? new THREE.Color(color) : new THREE.Color(0x9ad8ff);
      grp.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })));
      grp.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })));
    } else if (fx === 'pellet') {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshLambertMaterial({ color: ammoColor || 0x888888 }));
      grp.add(m);
    } else {
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, fx === 'bolt' ? 0.55 : 0.75), new THREE.MeshLambertMaterial({ color: 0x9a6b3a }));
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), new THREE.MeshLambertMaterial({ color: 0xd8dde6 }));
      tip.rotation.x = Math.PI / 2; tip.position.z = fx === 'bolt' ? 0.33 : 0.43;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.01, 0.14), new THREE.MeshBasicMaterial({ color: color ? new THREE.Color(color) : 0xffffff }));
      fin.position.z = fx === 'bolt' ? -0.24 : -0.33;
      grp.add(shaft, tip, fin);
    }
    // 光尾巴：讓孩子看得清楚飛到哪
    const trail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.2), new THREE.MeshBasicMaterial({ color: color ? new THREE.Color(color) : 0xffffff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }));
    trail.position.z = -0.7;
    grp.add(trail);
    this.scene.add(grp);
    return grp;
  }

  removeProjectile(grp) {
    this.scene.remove(grp);
    grp.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  }

  // 命中火花：閃光＋放射光條
  hitSpark(pt, color = 0xffffff, big = false) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    s.position.copy(pt); s.renderOrder = 998;
    s.material.rotation = Math.random() * Math.PI;
    const size = big ? 2.2 : 1.3;
    this.add(s, 0.18, (e, k) => { s.scale.setScalar(size * (0.5 + k)); s.material.opacity = 1 - k; });
    // 光條
    const n = big ? 8 : 5;
    for (let i = 0; i < n; i++) {
      const geo = new THREE.BoxGeometry(0.04, 0.04, 0.6);
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
      const ray = new THREE.Mesh(geo, mat);
      const d = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.5).normalize();
      ray.position.copy(pt);
      ray.lookAt(pt.clone().add(d));
      const sp = 6 + Math.random() * 4;
      this.add(ray, 0.16, (e, k, dt) => { if (dt) ray.position.addScaledVector(d, sp * dt); ray.scale.z = 1 - k; mat.opacity = 1 - k; });
    }
  }

  screenFlash(color = '#fff', ms = 250) {
    const el = this.flashEl;
    el.style.background = `radial-gradient(circle, transparent 30%, ${color} 100%)`;
    el.classList.remove('on'); void el.offsetWidth; el.style.animationDuration = ms + 'ms'; el.classList.add('on');
  }

  showBanner(text, color) {
    const el = this.banner;
    el.textContent = text;
    el.style.setProperty('--c', color);
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  }

  // 地面衝擊波（平面圓環向外擴散）
  shockwave(center, radius, color, life = 0.5, y = 0.08) {
    const m = this.arcMesh(0.75, 1.0, color);
    m.rotation.x = -Math.PI / 2;
    m.position.set(center.x, center.y + y, center.z);
    this.add(m, life, (e, k) => {
      const u = m.material.uniforms;
      u.uHead.value = 6.2831; u.uLen.value = 6.2831;
      const s = 0.3 + radius * (1 - Math.pow(1 - k, 3));
      m.scale.set(s, s, s);
      u.uFade.value = 1 - k;
    });
  }

  // 光柱
  pillar(pos, color, height = 8, life = 0.6, width = 0.8) {
    const geo = new THREE.CylinderGeometry(width, width * 1.4, height, 16, 1, true);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(pos.x, pos.y + height / 2, pos.z);
    this.add(m, life, (e, k) => { m.scale.set(1 - k * 0.7, 1, 1 - k * 0.7); mat.opacity = (1 - k) * 0.7; });
  }

  // ---------- 大絕招 ----------
  // 旋風迴斬：身邊三層旋轉刀光＋向外擴散的斬擊環
  whirlwind(p, color = 0xff5ce1) {
    const g = this.game;
    this.showBanner('旋風迴斬', '#ff7ae6');
    this.screenFlash('rgba(255,92,225,.55)', 400);
    for (let layer = 0; layer < 3; layer++) {
      const m = this.arcMesh(1.6 + layer * 0.5, 2.3 + layer * 0.5, layer === 1 ? 0xffffff : color);
      m.rotation.x = -Math.PI / 2;
      const base = p.clone(); base.y += 0.5 + layer * 0.55;
      m.position.copy(base);
      const spin = 14 + layer * 3, dirSign = layer % 2 ? -1 : 1;
      this.add(m, 0.9, (e, k) => {
        const u = m.material.uniforms;
        u.uHead.value = ((e.t * spin * dirSign) % 6.2831853 + 6.2831853) % 6.2831853;
        u.uLen.value = 3.2;
        u.uFade.value = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
        m.position.copy(g.player.pos); m.position.y += 0.5 + layer * 0.55 + k * 0.6;
        const s = 1 + k * 0.8; m.scale.set(s, s, s);
      });
    }
    // 第二段：斬擊環向外擴散
    this.after(0.35, () => {
      this.shockwave(g.player.pos.clone().setY(g.player.pos.y + 1.0), 7, color, 0.45, 0);
      this.shockwave(g.player.pos.clone().setY(g.player.pos.y + 0.2), 6, 0xffffff, 0.4, 0);
    });
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      g.particles.colorBurst(p.x + Math.cos(a) * 2.5, p.y + 1, p.z + Math.sin(a) * 2.5, i % 2 ? color : 0xffffff, 2, 5, 0.6);
    }
  }

  // 震地衝擊：跳起、落地重擊、地面裂開衝擊波、岩塊噴發
  groundSlam(p, onImpact) {
    const g = this.game;
    this.showBanner('震地衝擊', '#ffb347');
    g.player.vel.y = 9;
    this.after(0.45, () => {
      const c = g.player.pos.clone();
      g.player.vel.y = -20;
      g.shake = 0.7; g.hitStop = 0.12;
      this.screenFlash('rgba(255,150,40,.6)', 450);
      this.shockwave(c, 8, 0xffb347, 0.6);
      this.shockwave(c, 5, 0xffffff, 0.4);
      this.after(0.12, () => this.shockwave(c, 10, 0xff6a20, 0.6));
      // 岩塊噴發：周圍一圈
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * Math.PI * 2, r = 2 + Math.random() * 4;
        g.particles.colorBurst(c.x + Math.cos(a) * r, c.y + 0.2, c.z + Math.sin(a) * r, [0x8a6a4a, 0x6b6b6b, 0xffb347][i % 3], 3, 8, 1.6);
      }
      g.audio.bigHit();
      onImpact && onImpact();
    });
  }

  // 流星箭雨：天空落下發光箭矢，落點爆光
  arrowRain(center, radius, color = 0x80d0ff, onImpact) {
    const g = this.game;
    this.showBanner('流星箭雨', '#8fd8ff');
    this.screenFlash('rgba(128,208,255,.45)', 500);
    this.pillar(center, color, 14, 0.7, 0.5);
    const count = 26;
    for (let i = 0; i < count; i++) {
      const delay = 0.25 + Math.random() * 0.7;
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * radius;
      const target = new THREE.Vector3(center.x + Math.cos(a) * r, center.y, center.z + Math.sin(a) * r);
      const gy = g.world.surfaceY(Math.floor(target.x), Math.floor(target.z));
      if (gy > 0) target.y = Math.min(target.y + 3, gy + 1);
      const from = target.clone().add(new THREE.Vector3(-3, 16, -2));
      this.after(delay, () => {
        const geo = new THREE.BoxGeometry(0.12, 0.12, 2.2);
        const mat = new THREE.MeshBasicMaterial({ color: i % 4 ? color : 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
        const arrow = new THREE.Mesh(geo, mat);
        arrow.position.copy(from); arrow.lookAt(target);
        this.add(arrow, 0.22, (e, k) => {
          arrow.position.lerpVectors(from, target, k);
          if (k >= 1) {
            this.hitSpark(target, color, i % 3 === 0);
            if (i % 3 === 0) this.shockwave(target.clone().setY(target.y - 0.4), 1.6, color, 0.35);
            g.particles.colorBurst(target.x, target.y, target.z, color, 3, 4, 0.6);
          }
        });
      });
    }
    this.after(0.6, () => { g.shake = 0.5; onImpact && onImpact(); });
  }
}
