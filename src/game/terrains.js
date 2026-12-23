// 新地形（森林、沙漠、海岸、沼澤）：第一次走進去的提示、成就，以及村民告訴孩子往哪裡找
import { BIOME, BIOME_NAMES, BIOME_KEYS } from '../engine/worldgen.js';

const NEW = [BIOME.FOREST, BIOME.DESERT, BIOME.COAST, BIOME.SWAMP];
const INTRO = {
  forest: '🌲 發現茂密森林！大樹把陽光遮住了，森林能涵養水源、吸收二氧化碳。',
  desert: '🏜️ 發現黃沙大漠！沙漠很少下雨，仙人掌把水存在莖裡，葉子變成刺來減少水分流失。',
  coast: '🏖️ 發現蔚藍海岸！海底有珊瑚，珊瑚是動物，許多小魚靠珊瑚礁躲藏和找食物。',
  swamp: '🦆 發現沼澤濕地！濕地能淨化水質、減少水災，紅樹林的根抓得住爛泥。',
};
const DIR = ['東邊', '東南邊', '南邊', '西南邊', '西邊', '西北邊', '北邊', '東北邊'];

export function setupTerrains(game) {
  const T = game.terrains = { seen: {} };
  const found = {};          // 每種地形離青苔村最近的位置（算一次就好）
  let foundSeed = null;

  game.on('biome', ({ biome }) => {
    if (!INTRO[biome] || T.seen[biome]) return;
    T.seen[biome] = true;
    game.hud.toast(INTRO[biome], 'big');
    game.stats.unlock('terrain1');
    if (NEW.every((b) => T.seen[BIOME_KEYS[b]])) game.stats.unlock('terrain4');
  });

  // 由近到遠一圈一圈找
  T.nearest = (b) => {
    const w = game.world;
    if (!w || !w.terrain) return null;
    if (foundSeed !== w) { foundSeed = w; for (const k in found) delete found[k]; }
    if (found[b] !== undefined) return found[b];
    const o = (game.towns || []).find((t) => t.id === 'spawn') || game.spawn;
    for (let r = 60; r <= 1800; r += 30) {
      const n = Math.min(48, Math.ceil(r / 12));
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, x = Math.round(o.x + Math.cos(a) * r), z = Math.round(o.z + Math.sin(a) * r);
        if (w.gen.biomeAt(x, z) === b) return (found[b] = { x, z, d: r, dir: DIR[Math.round(a / (Math.PI / 4)) % 8] });
      }
    }
    return (found[b] = null);
  };
  // 村民閒聊：還沒去過的地形在哪個方向
  T.hint = () => {
    const left = NEW.filter((b) => !T.seen[BIOME_KEYS[b]]).map((b) => [b, T.nearest(b)]).filter((x) => x[1]);
    if (!left.length) return '';
    const [b, p] = left[Math.floor(Math.random() * left.length)];
    return `聽旅行的人說，從青苔村往${p.dir}走大約 ${Math.round(p.d / 50) * 50} 步，有一片${BIOME_NAMES[b]}喔！`;
  };

  game.saveHandlers.push((d) => { d.terrainSeen = T.seen; });
  game.loadHandlers.push((d) => { T.seen = d.terrainSeen || {}; });
  game.newGameHandlers.push(() => { T.seen = {}; });
}
