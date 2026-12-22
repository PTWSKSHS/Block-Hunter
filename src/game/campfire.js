// 營火堆的火焰動畫：找玩家附近的營火堆，在上面放會跳動的火焰和往上飄的火星
import * as THREE from 'three';
import { B } from '../engine/blocks.js';

const SCAN_R = 18, SCAN_Y = 8;

// 用 Canvas 畫一團火焰（下寬上尖、中心偏白）
function flameTexture() {
  const c = document.createElement('canvas'); c.width = 32; c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(16, 50, 2, 16, 40, 30);
  g.addColorStop(0, 'rgba(255,250,210,1)');
  g.addColorStop(0.25, 'rgba(255,200,70,0.95)');
  g.addColorStop(0.55, 'rgba(255,110,25,0.75)');
  g.addColorStop(1, 'rgba(200,40,10,0)');
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(16, 2); x.bezierCurveTo(24, 22, 31, 36, 28, 50); x.quadraticCurveTo(16, 66, 4, 50); x.bezierCurveTo(1, 36, 8, 22, 16, 2);
  x.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function setupCampfire(game) {
  const tex = flameTexture();
  const fires = new Map();   // "x,y,z" → { group, flames, sparks }
  let scanT = 0, t = 0;

  function make(x, y, z) {
    const group = new THREE.Group();
    group.position.set(x + 0.5, y, z + 0.5);
    const flames = [];
    // 三片交叉的火焰＋一個小的內焰
    const sizes = [[0.62, 0.95, 0], [0.62, 0.95, Math.PI / 3], [0.62, 0.95, -Math.PI / 3], [0.36, 0.6, Math.PI / 6]];
    sizes.forEach(([w, h, ry], i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, color: i === 3 ? 0xffffff : 0xffd9a0 }));
      m.geometry.translate(0, h / 2, 0);
      m.position.y = 0.2; m.rotation.y = ry;
      m.userData.phase = i * 1.7; m.userData.h = h;
      group.add(m); flames.push(m);
    });
    // 火星：幾個小亮點往上飄
    const sparks = [];
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: 0xffb040, transparent: true }));
      s.userData.life = Math.random();
      group.add(s); sparks.push(s);
    }
    game.scene.add(group);
    return { group, flames, sparks };
  }

  function drop(key) {
    const f = fires.get(key);
    if (!f) return;
    game.scene.remove(f.group);
    f.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    fires.delete(key);
  }

  function scan() {
    const w = game.world, p = game.player.pos;
    const px = Math.floor(p.x), py = Math.floor(p.y), pz = Math.floor(p.z);
    const seen = new Set();
    for (let x = px - SCAN_R; x <= px + SCAN_R; x++) for (let z = pz - SCAN_R; z <= pz + SCAN_R; z++) {
      for (let y = py - SCAN_Y; y <= py + SCAN_Y; y++) {
        if (w.getBlock(x, y, z) !== B.CAMP) continue;
        const k = x + ',' + y + ',' + z;
        seen.add(k);
        if (!fires.has(k)) fires.set(k, make(x, y, z));
      }
    }
    for (const k of [...fires.keys()]) if (!seen.has(k)) drop(k);
  }

  game.addUpdater((dt) => {
    if (!game.world) return;
    t += dt;
    if ((scanT -= dt) <= 0) { scanT = 1.2; scan(); }
    for (const f of fires.values()) {
      for (const m of f.flames) {
        const ph = m.userData.phase;
        const k = 0.85 + Math.sin(t * 9 + ph) * 0.1 + Math.sin(t * 23 + ph * 2) * 0.06;
        m.scale.set(1 + Math.sin(t * 7 + ph) * 0.06, k, 1);
        m.rotation.z = Math.sin(t * 3 + ph) * 0.06;
      }
      for (const s of f.sparks) {
        s.userData.life += dt * 0.7;
        if (s.userData.life > 1) { s.userData.life = 0; s.userData.dx = (Math.random() - 0.5) * 0.4; s.userData.dz = (Math.random() - 0.5) * 0.4; }
        const l = s.userData.life;
        s.position.set((s.userData.dx || 0) * (0.4 + l), 0.4 + l * 1.4, (s.userData.dz || 0) * (0.4 + l));
        s.material.opacity = 1 - l;
      }
    }
  });

  const clearAll = () => { for (const k of [...fires.keys()]) drop(k); };
  game.newGameHandlers.push(clearAll);
  game.loadHandlers.push(clearAll);
}
