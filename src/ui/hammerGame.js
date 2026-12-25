// 鍛造敲打小遊戲：指針左右跑，停在中間的金色區敲下去最準。敲 5 下，回傳 0～10 分
import { openPanel, esc } from './panel.js';

const HITS = 5;
// 每一下的速度（來回一趟的秒數）與綠色區大小（佔整條的比例）：越後面越快、越窄
const ROUND = [[2.3, 0.34], [2.0, 0.3], [1.75, 0.27], [1.5, 0.24], [1.3, 0.22]];

export function hammerGame(game, itemName) {
  if (game.testMode && game.__testHammer !== 'play') return Promise.resolve(game.__testHammer ?? 10);   // 自動檢查用
  return new Promise((resolve) => {
    let i = 0, score = 0, start = performance.now(), raf = 0, wait = 0.25, done = false, center = 0.5;
    const p = openPanel(`<h2>🔨 敲打時間</h2><p>打造「${esc(itemName)}」：指針跑到<b style="color:#ffd84a">金色</b>的時候敲下去！</p>
      <div class="hm-bar" id="hmBar"><div class="hm-green" id="hmG"></div><div class="hm-gold" id="hmY"></div><div class="hm-pin" id="hmP"></div></div>
      <div class="hm-marks" id="hmM"></div><div class="hm-word" id="hmW">&nbsp;</div>
      <button class="btn green hm-btn" id="hmHit">🔨 敲！<small>（空白鍵也可以）</small></button>`, { cls: 'hm-panel', onClose: () => finish() });
    const $ = (s) => p.querySelector(s);
    const marks = [];
    const drawMarks = () => { $('#hmM').innerHTML = Array.from({ length: HITS }, (_, k) => `<span class="${marks[k] || ''}">${marks[k] === 'p' ? '★' : marks[k] === 'g' ? '○' : marks[k] === 'm' ? '✕' : '·'}</span>`).join(''); };
    const layout = () => {
      const w = ROUND[i][1];
      center = 0.5 + (i ? (Math.random() - 0.5) * 0.45 : 0);   // 第二下開始，目標會換位置
      $('#hmG').style.cssText = `left:${(center - w / 2) * 100}%;width:${w * 100}%`;
      $('#hmY').style.cssText = `left:${(center - w / 7) * 100}%;width:${w / 3.5 * 100}%`;
    };
    const at = () => { const T = ROUND[i][0], t = ((performance.now() - start) / 1000 % T) / T; return t < 0.5 ? t * 2 : 2 - t * 2; };
    function loop() { if (done) return; if (wait <= 0 || performance.now() - start > wait * 1000) $('#hmP').style.left = at() * 100 + '%'; raf = requestAnimationFrame(loop); }
    let lock = false;
    function hit() {
      if (done || lock) return;
      const d = Math.abs(at() - center), w = ROUND[i][1], r = d <= w / 7 + 0.008 ? 'p' : d <= w / 2 + 0.008 ? 'g' : 'm';
      score += r === 'p' ? 2 : r === 'g' ? 1 : 0;
      marks[i] = r; drawMarks();
      $('#hmW').textContent = { p: '✨ 完美一擊！', g: '👍 敲中了', m: '💨 敲偏了' }[r];
      $('#hmW').className = 'hm-word ' + r;
      if (r === 'm') game.audio.hit(); else { game.audio.bigHit(); if (r === 'p') game.audio.craft(); }
      p.classList.remove('hm-shake'); void p.offsetWidth; if (r !== 'm') p.classList.add('hm-shake');
      lock = true;
      setTimeout(() => {
        if (done) return;
        i++;
        if (i >= HITS) { p.close(); return; }
        lock = false; layout(); start = performance.now() - Math.random() * 300;
      }, i === HITS - 1 ? 700 : 380);
    }
    const onKey = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) hit(); } };
    addEventListener('keydown', onKey, true);
    $('#hmHit').addEventListener('pointerdown', (e) => { e.preventDefault(); hit(); });
    $('#hmBar').addEventListener('pointerdown', (e) => { e.preventDefault(); hit(); });
    function finish() { if (done) return; done = true; cancelAnimationFrame(raf); removeEventListener('keydown', onKey, true); resolve(score); }
    drawMarks(); layout(); wait = 0; loop();
  });
}
