// Chunk Worker：負責產生地形與網格，避免主執行緒卡頓
import { WorldGen } from './worldgen.js';
import { applyTerrain } from './terrain.js';
import { buildMesh } from './mesher.js';
import { CHUNK_W } from './blocks.js';

let gen = null;
const chunks = new Map();   // key → Uint8Array
let diffs = {};             // key → { idx: id }
const queue = [];
let busy = false;
// 用 MessageChannel 讓出執行權（比 setTimeout 快，不會被節流）
const yieldCh = new MessageChannel();
let yieldFn = null;
yieldCh.port1.onmessage = () => { const f = yieldFn; yieldFn = null; if (f) f(); };
const later = (f) => { yieldFn = f; yieldCh.port2.postMessage(0); };

const key = (cx, cz) => cx + ',' + cz;

function getChunk(cx, cz) {
  const k = key(cx, cz);
  let d = chunks.get(k);
  if (!d) {
    d = gen.generate(cx, cz).data;
    const df = diffs[k];
    if (df) for (const i in df) d[i] = df[i];
    chunks.set(k, d);
  }
  return d;
}

function process() {
  if (busy) return;
  busy = true;
  const run = () => {
    const t0 = performance.now();
    while (queue.length && performance.now() - t0 < 12) {
      const job = queue.shift();
      if (job.type === 'mesh') {
        const { cx, cz } = job;
        const grid = [];
        for (let dz = -1; dz <= 1; dz++) {
          const row = [];
          for (let dx = -1; dx <= 1; dx++) row.push(getChunk(cx + dx, cz + dz));
          grid.push(row);
        }
        const mesh = buildMesh(grid);
        const msg = { type: 'mesh', cx, cz, ver: job.ver, mesh };
        const transfer = [mesh.solid.pos.buffer, mesh.solid.uv.buffer, mesh.solid.lt.buffer, mesh.solid.idx.buffer,
          mesh.water.pos.buffer, mesh.water.uv.buffer, mesh.water.lt.buffer, mesh.water.idx.buffer];
        if (job.withData) { msg.data = grid[1][1].slice(); transfer.push(msg.data.buffer); }
        postMessage(msg, transfer);
      }
    }
    if (queue.length) later(run); else busy = false;
  };
  run();
}

onmessage = (e) => {
  const m = e.data;
  switch (m.type) {
    case 'init':
      gen = new WorldGen(m.seed);
      diffs = m.diffs || {};
      chunks.clear();
      queue.length = 0;
      break;
    case 'terrain':
      applyTerrain(gen, m.terrain, m.keep);
      chunks.clear();
      break;
    case 'ruins':
      gen.ruins = m.ruins || [];
      chunks.clear();
      break;
    case 'caves':
      gen.caves = m.caves || [];
      chunks.clear();
      break;
    case 'towns':
      gen.towns = m.towns || [];
      chunks.clear();
      break;
    case 'mesh':
      if (m.priority) queue.unshift(m); else queue.push(m);
      process();
      break;
    case 'set': {
      const cx = Math.floor(m.x / CHUNK_W), cz = Math.floor(m.z / CHUNK_W);
      const lx = m.x - cx * CHUNK_W, lz = m.z - cz * CHUNK_W;
      const i = (m.y * CHUNK_W + lz) * CHUNK_W + lx;
      const k = key(cx, cz);
      getChunk(cx, cz)[i] = m.id;
      (diffs[k] || (diffs[k] = {}))[i] = m.id;
      break;
    }
    case 'cancel':
      // 移除已經不需要的工作
      for (let i = queue.length - 1; i >= 0; i--) {
        const j = queue[i];
        if (Math.max(Math.abs(j.cx - m.cx), Math.abs(j.cz - m.cz)) > m.r && !j.priority) queue.splice(i, 1);
      }
      break;
    case 'unload':
      for (const k of m.keys) chunks.delete(k);
      break;
  }
};
