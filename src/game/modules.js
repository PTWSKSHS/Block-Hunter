// 把各功能模組接到 Game 上（背包、合成、答題、魔物……）
export function setupModules(game) {
  const updaters = [];
  game.updateModules = (dt, st) => { for (const u of updaters) u(dt, st); };
  game.addUpdater = (fn) => updaters.push(fn);
}
