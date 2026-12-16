// 方塊碎片粒子（挖掘、魔物消失時）
import * as THREE from 'three';
import { ATLAS_COLS } from './blocks.js';

export class Particles {
  constructor(scene, atlasTex) {
    this.scene = scene;
    this.list = [];
    this.geo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
    this.atlas = atlasTex;
    this.mats = new Map();
  }

  matForTile(tile) {
    let m = this.mats.get(tile);
    if (!m) {
      const t = this.atlas.clone();
      const col = tile % ATLAS_COLS, row = Math.floor(tile / ATLAS_COLS);
      t.repeat.set(1 / ATLAS_COLS / 4, 1 / ATLAS_COLS / 4);
      t.offset.set(col / ATLAS_COLS + 0.01, 1 - (row + 1) / ATLAS_COLS + 0.01);
      t.needsUpdate = true;
      m = new THREE.MeshBasicMaterial({ map: t });
      this.mats.set(tile, m);
    }
    return m;
  }

  burst(x, y, z, def, n = 10) {
    const mat = def && def.tex ? this.matForTile(def.tex.side) : null;
    this.spawn(x, y, z, n, mat, 0xffffff, 3);
  }

  // 彩色碎片（魔物被打倒時）
  colorBurst(x, y, z, color, n = 20, power = 5, size = 1) {
    const mat = new THREE.MeshBasicMaterial({ color });
    this.spawn(x, y, z, n, mat, color, power, size);
  }

  spawn(x, y, z, n, mat, color, power, size = 1) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(this.geo, mat || new THREE.MeshBasicMaterial({ color }));
      m.position.set(x + (Math.random() - 0.5) * 0.6 * size, y + (Math.random() - 0.5) * 0.6 * size, z + (Math.random() - 0.5) * 0.6 * size);
      m.scale.setScalar(size * (0.6 + Math.random() * 0.8));
      m.userData.v = new THREE.Vector3((Math.random() - 0.5) * power, Math.random() * power, (Math.random() - 0.5) * power);
      m.userData.life = 0.6 + Math.random() * 0.5;
      this.scene.add(m);
      this.list.push(m);
    }
    while (this.list.length > 300) { const o = this.list.shift(); this.scene.remove(o); }
  }

  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const m = this.list[i];
      m.userData.life -= dt;
      if (m.userData.life <= 0) { this.scene.remove(m); this.list.splice(i, 1); continue; }
      m.userData.v.y -= 15 * dt;
      m.position.addScaledVector(m.userData.v, dt);
      m.rotation.x += dt * 5; m.rotation.y += dt * 4;
    }
  }
}
