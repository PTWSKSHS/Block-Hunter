// 世界管理（主執行緒）：chunk 載入／卸載、方塊查詢與修改、渲染材質
import * as THREE from 'three';
import { B, BLOCKS, SOLID, LIGHT, CHUNK_W, CHUNK_H } from './blocks.js';
import { buildAtlasTexture } from './textures.js';
import { WorldGen } from './worldgen.js';
import { applyTerrain } from './terrain.js';

const VERT = `
attribute vec3 lt;
varying vec2 vUv;
varying vec3 vLt;
varying float vDist;
void main() {
  vUv = uv;
  vLt = lt;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDist = length(mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = `
uniform sampler2D map;
uniform float daylight;
uniform vec3 fogColor;
uniform float fogNear;
uniform float fogFar;
uniform float opacity;
uniform float alphaTest;
varying vec2 vUv;
varying vec3 vLt;
varying float vDist;
void main() {
  vec4 t = texture2D(map, vUv);
  if (t.a < alphaTest) discard;
  float sl = vLt.x * 15.0;
  float bl = vLt.y * 15.0;
  float s = sl > 0.0 ? pow(0.8, 15.0 - sl) * daylight : 0.0;
  float b = bl > 0.0 ? pow(0.8, 15.0 - bl) : 0.0;
  vec3 light = max(vec3(s), vec3(b) * vec3(1.0, 0.86, 0.62));
  light = max(light, vec3(0.035));
  vec3 col = t.rgb * light * vLt.z;
  float f = smoothstep(fogNear, fogFar, vDist);
  gl_FragColor = vec4(mix(col, fogColor, f), t.a * opacity);
}`;

export const ckey = (cx, cz) => cx + ',' + cz;

export class World {
  constructor(scene, seed, diffs, terrain = null) {
    this.terrain = terrain; this.sites = [];
    this.scene = scene;
    this.seed = seed;
    this.diffs = diffs || {};
    this.gen = new WorldGen(seed);   // 主執行緒也留一份（查詢生態區、高度用）
    this.chunks = new Map();
    this.temp = new Map();   // 暫時的方塊（結冰的水面、燒掉的草）：'x,y,z' → { orig, id }，不寫進存檔也不送到線上
    this.inflight = 0;
    this.maxInflight = 3;
    this.viewDist = 4;
    this.onChunkLoaded = null;
    this.ver = 0;

    const tex = buildAtlasTexture();
    this.uniforms = {
      map: { value: tex },
      daylight: { value: 1 },
      fogColor: { value: new THREE.Color(0x9fd4ff) },
      fogNear: { value: 40 },
      fogFar: { value: 60 },
    };
    this.solidMat = new THREE.ShaderMaterial({
      uniforms: { ...this.uniforms, opacity: { value: 1 }, alphaTest: { value: 0.5 } },
      vertexShader: VERT, fragmentShader: FRAG,
    });
    this.waterMat = new THREE.ShaderMaterial({
      uniforms: { ...this.uniforms, opacity: { value: 0.72 }, alphaTest: { value: 0.0 } },
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false,
      side: THREE.DoubleSide,
    });

    this.worker = new Worker(new URL('./chunkWorker.js', import.meta.url), { type: 'module' });
    this.worker.onmessage = (e) => this.onWorker(e.data);
    this.worker.onerror = (e) => console.error('Chunk Worker 錯誤', e.message || e);
    this.worker.postMessage({ type: 'init', seed, diffs: this.diffs });
    this.towns = [];
    this.syncTerrain();   // 一開始就套用地形設定，後面排地點、找岸邊才會對
  }
  // 新地形要避開的地方（出生地、巢穴由 setSites 給；村鎮、遺跡、神殿自動加上）
  setSites(sites) { this.sites = sites || []; this.syncTerrain(); }
  syncTerrain() {
    if (!this.terrain) return;
    const keep = [...this.sites, ...(this.towns || []).map((t) => ({ x: t.x, z: t.z, r: t.r * 1.45 + 8 })), ...(this.ruins || []).map((r) => ({ x: r.x, z: r.z, r: (r.R || 7) * 1.45 + 8 }))];
    applyTerrain(this.gen, this.terrain, keep);
    this.worker.postMessage({ type: 'terrain', terrain: this.terrain, keep });
  }
  // 村莊與城市：交給 Worker 蓋進地形（要在第一次載入地形前呼叫）
  setRuins(ruins) {
    this.ruins = ruins || [];
    this.gen.ruins = this.ruins;
    this.worker.postMessage({ type: 'ruins', ruins: this.ruins });
    this.syncTerrain();
  }

  setCaves(caves) {
    this.gen.caves = caves;
    this.worker.postMessage({ type: 'caves', caves });
  }

  setTowns(towns) {
    this.towns = towns || [];
    this.gen.towns = this.towns;
    this.worker.postMessage({ type: 'towns', towns: this.towns });
    this.syncTerrain();
  }


  setViewDist(d) {
    this.viewDist = d;
    const far = d * CHUNK_W;
    this.uniforms.fogNear.value = far * 0.6;
    this.uniforms.fogFar.value = far * 0.95;
  }

  onWorker(m) {
    if (m.type !== 'mesh') return;
    const k = ckey(m.cx, m.cz);
    const c = this.chunks.get(k);
    if (m.data) this.inflight--;
    if (!c) return;
    if (m.data) c.data = m.data;
    if (m.ver < c.meshVer) return; // 舊的網格，丟掉
    c.meshVer = m.ver;
    this.replaceMesh(c, 'solid', m.mesh.solid, this.solidMat);
    this.replaceMesh(c, 'water', m.mesh.water, this.waterMat);
    if (m.data) { c.state = 'ready'; if (this.onChunkLoaded) this.onChunkLoaded(c); }
  }

  replaceMesh(c, name, d, mat) {
    const old = c[name];
    if (old) { this.scene.remove(old); old.geometry.dispose(); c[name] = null; }
    if (!d.idx.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(d.pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(d.uv, 2));
    g.setAttribute('lt', new THREE.BufferAttribute(d.lt, 3));
    g.setIndex(new THREE.BufferAttribute(d.idx, 1));
    g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, mat);
    mesh.position.set(c.cx * CHUNK_W, 0, c.cz * CHUNK_W);
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    if (name === 'water') mesh.renderOrder = 1;
    this.scene.add(mesh);
    c[name] = mesh;
  }

  // 每幀呼叫：依玩家位置載入／卸載 chunk
  update(px, pz) {
    const pcx = Math.floor(px / CHUNK_W), pcz = Math.floor(pz / CHUNK_W);
    const r = this.viewDist;
    // 找最近的未載入 chunk
    while (this.inflight < this.maxInflight) {
      let best = null, bestD = Infinity;
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        const d = dx * dx + dz * dz;
        if (d > r * r + 1 || d >= bestD) continue;
        const k = ckey(pcx + dx, pcz + dz);
        if (this.chunks.has(k)) continue;
        best = [pcx + dx, pcz + dz]; bestD = d;
      }
      if (best) {
        const [cx, cz] = best;
        const c = { cx, cz, key: ckey(cx, cz), data: null, solid: null, water: null, meshVer: 0, state: 'loading' };
        this.chunks.set(c.key, c);
        this.inflight++;
        this.worker.postMessage({ type: 'mesh', cx, cz, ver: ++this.ver, withData: true });
        c.meshVer = this.ver;
      } else break;
    }
    // 卸載遠方 chunk
    if ((this._unloadTick = (this._unloadTick || 0) + 1) % 30 === 0) {
      const lim = r + 2, gone = [];
      for (const [k, c] of this.chunks) {
        if (Math.max(Math.abs(c.cx - pcx), Math.abs(c.cz - pcz)) > lim && c.state === 'ready') {
          if (c.solid) { this.scene.remove(c.solid); c.solid.geometry.dispose(); }
          if (c.water) { this.scene.remove(c.water); c.water.geometry.dispose(); }
          this.chunks.delete(k);
          gone.push(k);
        }
      }
      if (gone.length) this.worker.postMessage({ type: 'unload', keys: gone });
    }
  }

  isReady(x, z) {
    const c = this.chunks.get(ckey(Math.floor(x / CHUNK_W), Math.floor(z / CHUNK_W)));
    return !!(c && c.data);
  }

  // 回傳方塊 id；chunk 尚未載入回傳 -1
  getBlock(x, y, z) {
    if (y < 0) return B.BEDROCK;
    if (y >= CHUNK_H) return B.AIR;
    const cx = Math.floor(x / CHUNK_W), cz = Math.floor(z / CHUNK_W);
    const c = this.chunks.get(ckey(cx, cz));
    if (!c || !c.data) return -1;
    return c.data[(y * CHUNK_W + (z - cz * CHUNK_W)) * CHUNK_W + (x - cx * CHUNK_W)];
  }

  isSolid(x, y, z) {
    const id = this.getBlock(x, y, z);
    return id < 0 ? true : SOLID[id] === 1;
  }

  setBlock(x, y, z, id, remote = false) {
    if (y < 0 || y >= CHUNK_H) return false;
    const cx = Math.floor(x / CHUNK_W), cz = Math.floor(z / CHUNK_W);
    const k = ckey(cx, cz);
    const c = this.chunks.get(k);
    if (!c || !c.data) return false;
    const lx = x - cx * CHUNK_W, lz = z - cz * CHUNK_W;
    const i = (y * CHUNK_W + lz) * CHUNK_W + lx;
    const old = c.data[i];
    if (this.temp.size) {
      const t = this.temp.get(x + ',' + y + ',' + z);
      // 敲掉暫時的冰：變回原本的水；其他改動就以新的方塊為準
      if (t && !remote && id === B.AIR && t.orig !== B.AIR && BLOCKS[t.orig].liquid) return this.clearTemp(x, y, z);
      if (t) { this.temp.delete(x + ',' + y + ',' + z); if (old === id) (this.diffs[k] || (this.diffs[k] = {}))[i] = id; }
    }
    if (old === id) return true;
    c.data[i] = id;
    (this.diffs[k] || (this.diffs[k] = {}))[i] = id;
    this.worker.postMessage({ type: 'set', x, y, z, id });
    if (!remote && this.onLocalSet) this.onLocalSet(k, i, id);   // 線上世界：把自己的改動送出去
    this.remeshAround(c, lx, lz, old, id);
    return true;
  }

  // 重新產生網格：本身優先，再看鄰居
  remeshAround(c, lx, lz, old, id) {
    const { cx, cz } = c;
    this.remesh(c);
    const lightChange = LIGHT[old] || LIGHT[id];
    const reach = lightChange ? 14 : 1;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const nearX = dx === 0 || (dx < 0 ? lx < reach : lx >= CHUNK_W - reach);
      const nearZ = dz === 0 || (dz < 0 ? lz < reach : lz >= CHUNK_W - reach);
      if (nearX && nearZ) {
        const n = this.chunks.get(ckey(cx + dx, cz + dz));
        if (n && n.data) this.remesh(n);
      }
    }
  }

  // 暫時換掉一格（只在這台裝置、不進存檔）；clearTemp 換回原本的
  setTemp(x, y, z, id) {
    const orig = this.getBlock(x, y, z), k = x + ',' + y + ',' + z;
    if (orig < 0 || y < 0 || y >= CHUNK_H || orig === id) return false;
    if (!this.temp.has(k)) this.temp.set(k, { orig, id }); else this.temp.get(k).id = id;
    this.putRaw(x, y, z, id);
    return true;
  }
  clearTemp(x, y, z) {
    const k = x + ',' + y + ',' + z, t = this.temp.get(k);
    if (!t) return false;
    this.temp.delete(k);
    this.putRaw(x, y, z, t.orig);
    return true;
  }
  putRaw(x, y, z, id) {
    this.worker.postMessage({ type: 'set', x, y, z, id });
    const cx = Math.floor(x / CHUNK_W), cz = Math.floor(z / CHUNK_W), c = this.chunks.get(ckey(cx, cz));
    if (!c || !c.data) return;
    const lx = x - cx * CHUNK_W, lz = z - cz * CHUNK_W, i = (y * CHUNK_W + lz) * CHUNK_W + lx, old = c.data[i];
    if (old === id) return;
    c.data[i] = id;
    this.remeshAround(c, lx, lz, old, id);
  }

  // 線上世界：別人改的方塊。chunk 已載入就照常更新網格，沒載入就只記下差異
  applyRemote(x, y, z, id) {
    if (this.setBlock(x, y, z, id, true)) return;
    if (y < 0 || y >= CHUNK_H) return;
    const cx = Math.floor(x / CHUNK_W), cz = Math.floor(z / CHUNK_W);
    const i = (y * CHUNK_W + (z - cz * CHUNK_W)) * CHUNK_W + (x - cx * CHUNK_W);
    (this.diffs[ckey(cx, cz)] || (this.diffs[ckey(cx, cz)] = {}))[i] = id;
    this.worker.postMessage({ type: 'set', x, y, z, id });
  }

  // 一次改很多方塊時，同一個 chunk 的網格只重做一次
  batch(fn) {
    if (this.batching) return fn();
    this.batching = new Set();
    try { fn(); } finally { const s = this.batching; this.batching = null; for (const c of s) this.remesh(c); }
  }

  remesh(c) {
    if (this.batching) { this.batching.add(c); return; }
    c.meshVer = ++this.ver;
    this.worker.postMessage({ type: 'mesh', cx: c.cx, cz: c.cz, ver: c.meshVer, priority: true });
  }

  // 找某位置往下第一個實心方塊的上方高度
  surfaceY(x, z) {
    for (let y = CHUNK_H - 1; y > 0; y--) {
      const id = this.getBlock(x, y, z);
      if (id > 0 && SOLID[id]) return y + 1;
    }
    return -1;
  }

  // DDA 射線：回傳第一個可選取的方塊
  raycast(origin, dir, maxDist) {
    let x = Math.floor(origin.x), y = Math.floor(origin.y), z = Math.floor(origin.z);
    const sx = Math.sign(dir.x), sy = Math.sign(dir.y), sz = Math.sign(dir.z);
    const tdx = sx ? Math.abs(1 / dir.x) : Infinity, tdy = sy ? Math.abs(1 / dir.y) : Infinity, tdz = sz ? Math.abs(1 / dir.z) : Infinity;
    let tmx = sx ? ((sx > 0 ? x + 1 - origin.x : origin.x - x) * tdx) : Infinity;
    let tmy = sy ? ((sy > 0 ? y + 1 - origin.y : origin.y - y) * tdy) : Infinity;
    let tmz = sz ? ((sz > 0 ? z + 1 - origin.z : origin.z - z) * tdz) : Infinity;
    let nx = 0, ny = 0, nz = 0, t = 0;
    while (t <= maxDist) {
      const id = this.getBlock(x, y, z);
      if (id > 0 && !BLOCKS[id].liquid) return { x, y, z, nx, ny, nz, id, dist: t };
      if (tmx < tmy && tmx < tmz) { x += sx; t = tmx; tmx += tdx; nx = -sx; ny = 0; nz = 0; }
      else if (tmy < tmz) { y += sy; t = tmy; tmy += tdy; nx = 0; ny = -sy; nz = 0; }
      else { z += sz; t = tmz; tmz += tdz; nx = 0; ny = 0; nz = -sz; }
    }
    return null;
  }

  loadedCount() {
    let n = 0;
    for (const c of this.chunks.values()) if (c.state === 'ready') n++;
    return n;
  }
}
