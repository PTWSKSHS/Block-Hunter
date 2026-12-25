// 節日表：日期、布置顏色、晚上的表演。內容（問答、村民台詞、限定裝備）在 data/festivals.json
// 農曆日期用天文新月算過並存成表（瀏覽器內建的農曆在 2027、2030 年會差一天，不能直接用）；表用到 2036 年
//            春節  元宵  端午  中秋  冬至
const LUNAR = {
  2026: [217, 303, 619, 925, 1222], 2027: [206, 220, 609, 915, 1222], 2028: [126, 209, 528, 1003, 1221],
  2029: [213, 227, 616, 922, 1221], 2030: [203, 217, 605, 912, 1222], 2031: [123, 206, 624, 1001, 1222],
  2032: [211, 225, 612, 919, 1221], 2033: [131, 214, 601, 908, 1221], 2034: [219, 305, 620, 927, 1222],
  2035: [208, 222, 610, 916, 1222], 2036: [128, 211, 530, 1004, 1221],
};
const fixed = (md) => () => md;
const lunar = (i) => (y) => (LUNAR[y] ? LUNAR[y][i] : 0);
// 復活節：春分後第一個滿月之後的星期日（格里曆演算法）
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return Math.floor(n / 31) * 100 + (n % 31) + 1;
}
// 感恩節：11 月第四個星期四
const thanks = (y) => { const w = new Date(Date.UTC(y, 10, 1)).getUTCDay(); return 1100 + 1 + ((4 - w + 7) % 7) + 21; };

// show：flyer 飛行隊伍、fireworks 煙火、lanterns 天燈；hang：串在繩子上的東西 [寬, 高, 深]；center：廣場大擺飾；drop：掉下來的禮物外型
export const FESTIVALS = [
  { id: 'newyear', name: '新年', icon: '🎆', west: 1, date: fixed(101), greet: '新年快樂', colors: [0xffd84a, 0x5ab8ff, 0xff6ab0, 0x8af07a], hang: [0.2, 0.2, 0.2], center: 'deco_firework', show: 'fireworks', drop: 'deco_gift' },
  { id: 'spring', name: '春節', icon: '🧧', date: lunar(0), greet: '恭喜發財', colors: [0xe0302c, 0xe0302c, 0xffc83a], hang: [0.34, 0.4, 0.34], center: 'deco_lantern', show: 'fireworks', drop: 'envelope' },
  { id: 'lantern', name: '元宵節', icon: '🏮', date: lunar(1), greet: '元宵節快樂', colors: [0xff8a3a, 0xffd050, 0xff6a8a, 0x7ad0ff], hang: [0.32, 0.36, 0.32], center: 'deco_rabbit', show: 'lanterns', drop: 'deco_rabbit' },
  { id: 'children', name: '兒童節', icon: '🎈', date: fixed(404), greet: '兒童節快樂', colors: [0xff5a5a, 0xffc83a, 0x5ac86a, 0x4aa0f0, 0xb070e8], hang: [0.3, 0.36, 0.3], center: 'deco_horse', show: 'flyer', drop: 'deco_gift' },
  { id: 'easter', name: '復活節', icon: '🥚', west: 1, date: easter, greet: '復活節快樂', colors: [0xffa8c8, 0xa8d8ff, 0xfff0a0, 0xb8f0b0], hang: [0.22, 0.3, 0.22], center: 'deco_eggs', show: 'flyer', drop: 'deco_eggs' },
  { id: 'dragon', name: '端午節', icon: '🐉', date: lunar(2), greet: '端午安康', colors: [0x3a9a4a, 0xd8343a, 0xffcf40], hang: [0.26, 0.3, 0.26], center: 'deco_boat', show: 'flyer', drop: 'deco_gift' },
  { id: 'moon', name: '中秋節', icon: '🥮', date: lunar(3), greet: '中秋節快樂', colors: [0xffe07a, 0xfff4d0, 0xffb84a], hang: [0.3, 0.3, 0.3], center: 'deco_moon', show: 'flyer', drop: 'deco_moon' },
  { id: 'halloween', name: '萬聖節', icon: '🎃', west: 1, date: fixed(1031), greet: '不給糖就搗蛋', colors: [0xf08a24, 0x9a62d8, 0xf08a24], hang: [0.32, 0.28, 0.32], center: 'deco_pumpkin', show: 'flyer', drop: 'deco_pumpkin', hat: [0x2a2630, 0xf08a24, 0x2a2630] },
  { id: 'thanks', name: '感恩節', icon: '🦃', west: 1, date: thanks, greet: '謝謝你', colors: [0xe08a30, 0xc05a2a, 0xe8c050, 0x8a9a3a], hang: [0.24, 0.24, 0.24], center: 'deco_corn', show: 'flyer', drop: 'deco_corn' },
  { id: 'dongzhi', name: '冬至', icon: '🍡', date: lunar(4), greet: '冬至快樂', colors: [0xf58ab4, 0xf6f2ea], hang: [0.26, 0.26, 0.26], center: 'deco_tangyuan', show: 'lanterns', drop: 'deco_tangyuan' },
  { id: 'xmas', name: '聖誕節', icon: '🎄', west: 1, date: fixed(1225), greet: '聖誕快樂', colors: [0xff4a4a, 0x5ae06a, 0xffd84a, 0x5ab8ff], hang: [0.18, 0.18, 0.18], center: 'deco_tree', show: 'flyer', drop: 'deco_gift', hat: [0xd8343a, 0xf6f2ea, 0xf6f2ea] },
];
export const festOf = (id) => FESTIVALS.find((f) => f.id === id);

const DAY = 864e5, TW = 8 * 36e5;
const BEFORE = 2, AFTER = 1;                       // 節日前兩天開始、後一天結束（台灣時間）
const dayNo = (y, md) => Math.floor(Date.UTC(y, Math.floor(md / 100) - 1, md % 100) / DAY);
const today = (ms) => Math.floor((ms + TW) / DAY);
const md = (n) => { const d = new Date(n * DAY); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`; };
const occurs = (ms) => {
  const y0 = new Date(ms + TW).getUTCFullYear(), out = [];
  for (const y of [y0 - 1, y0, y0 + 1]) for (const f of FESTIVALS) { const v = f.date(y); if (v) out.push({ f, key: `${f.id}${y}`, n: dayNo(y, v) }); }
  return out.sort((a, b) => a.n - b.n);
};
// 現在進行中的節日（可能同時有兩個，節日當天比較近的排前面）
export function activeAt(ms) {
  const t = today(ms);
  return occurs(ms).filter((o) => t >= o.n - BEFORE && t <= o.n + AFTER).sort((a, b) => Math.abs(a.n - t) - Math.abs(b.n - t)).map((o) => ({ ...o, left: o.n + AFTER - t }));
}
// 節日曆：從現在起每個節日下一次的日期
export function calendar(ms) {
  const t = today(ms), seen = new Set();
  return occurs(ms).filter((o) => o.n + AFTER >= t && !seen.has(o.f.id) && seen.add(o.f.id))
    .map((o) => ({ f: o.f, on: t >= o.n - BEFORE, main: md(o.n), from: md(o.n - BEFORE), to: md(o.n + AFTER), wait: Math.max(0, o.n - BEFORE - t) }));
}
