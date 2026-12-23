// 數學動態題目產生器：每次數字都不一樣，避免背答案
function gcd(a, b) { while (b) [a, b] = [b, a % b]; return Math.abs(a); }
function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

class Frac {
  constructor(n, d = 1) { const g = gcd(n, d) || 1; this.n = n / g; this.d = d / g; if (this.d < 0) { this.n = -this.n; this.d = -this.d; } }
  mul(o) { return new Frac(this.n * o.n, this.d * o.d); }
  div(o) { return new Frac(this.n * o.d, this.d * o.n); }
  eq(o) { return this.n === o.n && this.d === o.d; }
  // 顯示：整數、真分數、帶分數（用「又」）
  toString() {
    if (this.d === 1) return String(this.n);
    if (this.n > this.d) { const w = Math.floor(this.n / this.d); return `${w}又${this.n - w * this.d}/${this.d}`; }
    return `${this.n}/${this.d}`;
  }
  raw() { return this.d === 1 ? String(this.n) : `${this.n}/${this.d}`; }
}

// 選項去重並補足四個
function buildOptions(correct, wrongs, fallback) {
  const opts = [correct];
  for (const w of wrongs) if (w && !opts.includes(w) && opts.length < 4) opts.push(w);
  let k = 2;
  while (opts.length < 4) { const f = fallback(k++); if (!opts.includes(f)) opts.push(f); }
  return opts;
}

export const GENERATORS = {
  // 分數除以分數
  fractionDivide() {
    let a, b, c, d;
    do {
      b = rint(2, 9); a = rint(1, b * 2); c = rint(1, 8); d = rint(c + 1, 9);
    } while (gcd(a, b) !== 1 || gcd(c, d) !== 1 || a === b);
    const x = new Frac(a, b), y = new Frac(c, d);
    const ans = x.div(y);
    const wrongs = [x.mul(y).toString(), y.div(x).toString(), new Frac(a * c, b * d === 0 ? 1 : b * d).toString(), new Frac(a + d, b + c).toString()];
    const options = buildOptions(ans.toString(), wrongs, (k) => new Frac(ans.n + k, ans.d).toString());
    return {
      type: 'choice', difficulty: 2,
      question: `${x.raw()} ÷ ${y.raw()} = ？`,
      options, answer: 0,
      explain: `除以一個分數，等於乘以它的倒數：${x.raw()} × ${d}/${c} = ${a * d}/${b * c}${ans.toString() !== `${a * d}/${b * c}` ? `，化簡後是 ${ans.toString()}` : ''}。`,
    };
  },
  // 整數除以分數的應用題
  fractionWord() {
    const d = rint(3, 8), c = rint(1, d - 1);
    if (gcd(c, d) !== 1) return GENERATORS.fractionWord();
    const total = c * rint(2, 6);
    const ans = new Frac(total * d, c);
    const items = [['公升的水', '公升', '瓶', '裝滿一瓶'], ['公尺的繩子', '公尺', '段', '剪成一段'], ['公斤的米', '公斤', '袋', '裝成一袋']];
    const [what, unit, cnt, act] = items[rint(0, 2)];
    return {
      type: 'choice', difficulty: 2,
      question: `有 ${total} ${what}，每 ${c}/${d} ${unit}${act}，可以分成幾${cnt}？`,
      options: buildOptions(`${ans.toString()} ${cnt}`, [`${new Frac(total * c, d).toString()} ${cnt}`, `${total + d} ${cnt}`, `${total * c} ${cnt}`], (k) => `${ans.n + k} ${cnt}`),
      answer: 0,
      explain: `${total} ÷ ${c}/${d} = ${total} × ${d}/${c} = ${ans.toString()}，所以可以分成 ${ans.toString()} ${cnt}。`,
    };
  },
  // 化成最簡整數比
  ratioSimplify() {
    let a, b;
    do { a = rint(1, 9); b = rint(1, 9); } while (a === b || gcd(a, b) !== 1);
    const k = rint(2, 9);
    const A = a * k, B = b * k;
    return {
      type: 'choice', difficulty: 1,
      question: `把 ${A}：${B} 化成最簡單的整數比。`,
      options: buildOptions(`${a}：${b}`, [`${b}：${a}`, `${a + 1}：${b + 1}`, `${a * 2}：${b * 2}`], (q) => `${a}：${b + q}`),
      answer: 0,
      explain: `${A} 和 ${B} 的最大公因數是 ${k}，同時除以 ${k}，得到 ${a}：${b}。`,
    };
  },
  // 比的應用：依比例分配
  ratioShare() {
    let a, b;
    do { a = rint(1, 6); b = rint(1, 6); } while (a === b);
    const per = rint(2, 9), total = (a + b) * per;
    const names = [['哥哥', '弟弟', '顆彈珠'], ['姐姐', '妹妹', '張貼紙'], ['甲班', '乙班', '本書']][rint(0, 2)];
    return {
      type: 'choice', difficulty: 3,
      question: `把 ${total} ${names[2]}依照 ${a}：${b} 分給${names[0]}和${names[1]}，${names[1]}可以分到多少${names[2][0]}？`,
      options: buildOptions(`${b * per} ${names[2][0]}`, [`${a * per} ${names[2][0]}`, `${Math.round(total / 2)} ${names[2][0]}`, `${b * per + per} ${names[2][0]}`], (q) => `${b * per + q} ${names[2][0]}`),
      answer: 0,
      explain: `總共 ${a} + ${b} = ${a + b} 份，每份 ${total} ÷ ${a + b} = ${per}，${names[1]}有 ${b} 份：${b} × ${per} = ${b * per}。`,
    };
  },
};


// 顯示數字：去掉浮點誤差與多餘的 0
function num(x) { return String(parseFloat(x.toFixed(4))); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ---------- 翰林 6上 第5～8單元 ----------
Object.assign(GENERATORS, {
  // 兩量關係：求比較量、求基準量、打折求原價
  baseCompare() {
    const kind = rint(0, 2);
    if (kind === 0) {
      const base = rint(4, 30) * 10, rate = pick([0.6, 0.75, 0.8, 1.2, 1.25, 1.5]);
      const ans = base * rate;
      return {
        type: 'choice', difficulty: 2,
        question: `一條繩子長 ${base} 公分，另一條是它的 ${rate} 倍。另一條長多少公分？`,
        options: buildOptions(`${num(ans)} 公分`, [`${num(base / rate)} 公分`, `${num(base + rate)} 公分`, `${num(ans + 10)} 公分`], (k) => `${num(ans + k * 5)} 公分`),
        answer: 0,
        explain: `已知基準量求比較量，用乘法：${base} × ${rate} = ${num(ans)}（公分）。`,
      };
    }
    if (kind === 1) {
      const base = rint(3, 40) * 20, rate = pick([0.4, 0.6, 0.8, 1.25, 1.5, 2.5]);
      const cmp = base * rate;
      return {
        type: 'choice', difficulty: 2,
        question: `妹妹存了 ${num(cmp)} 元，是姐姐存款的 ${rate} 倍。姐姐存了多少元？`,
        options: buildOptions(`${base} 元`, [`${num(cmp * rate)} 元`, `${num(cmp - rate)} 元`, `${base + 20} 元`], (k) => `${base + k * 10} 元`),
        answer: 0,
        explain: `姐姐的存款是基準量：（　）× ${rate} = ${num(cmp)}，所以姐姐 = ${num(cmp)} ÷ ${rate} = ${base}（元）。`,
      };
    }
    const orig = rint(4, 40) * 50, off = pick([6, 7, 75, 8, 85, 9]);
    const r = off >= 10 ? off / 100 : off / 10;
    const zh = { 6: '六', 7: '七', 75: '七五', 8: '八', 85: '八五', 9: '九' }[off];
    const sale = orig * r;
    return {
      type: 'choice', difficulty: 3,
      question: `一件外套打${zh}折後賣 ${num(sale)} 元，原價是多少元？`,
      options: buildOptions(`${orig} 元`, [`${num(sale * r)} 元`, `${num(sale + sale * (1 - r))} 元`, `${orig + 50} 元`], (k) => `${orig + k * 100} 元`),
      answer: 0,
      explain: `打${zh}折是原價的 ${r} 倍：原價 × ${r} = ${num(sale)}，原價 = ${num(sale)} ÷ ${r} = ${orig}（元）。`,
    };
  },

  // 圓周長、扇形周長（圓周率 3.14）
  circleGen() {
    const r = rint(2, 15);
    if (Math.random() < 0.4) {
      const useD = Math.random() < 0.5;
      const c = 2 * r * 3.14;
      return {
        type: 'choice', difficulty: 2,
        question: `${useD ? `直徑 ${2 * r}` : `半徑 ${r}`} 公分的圓，圓周長大約是多少公分？（圓周率用 3.14）`,
        options: buildOptions(`${num(c)} 公分`, [`${num(r * 3.14)} 公分`, `${num(c * 2)} 公分`, `${num(r * r * 3.14)} 公分`], (k) => `${num(c + k)} 公分`),
        answer: 0,
        explain: `圓周長 = 直徑 × 3.14 = ${2 * r} × 3.14 = ${num(c)}（公分）。${useD ? '' : '半徑要先乘 2 變成直徑。'}`,
      };
    }
    const ang = pick([30, 45, 60, 90, 120, 180, 270]);
    const arc = 2 * r * 3.14 * ang / 360;
    const per = arc + 2 * r;
    return {
      type: 'choice', difficulty: 3,
      question: `半徑 ${r} 公分、圓心角 ${ang} 度的扇形，周長大約是多少公分？（圓周率用 3.14）`,
      options: buildOptions(`${num(per)} 公分`, [`${num(arc)} 公分`, `${num(arc + r)} 公分`, `${num(2 * r * 3.14 + 2 * r)} 公分`], (k) => `${num(per + k)} 公分`),
      answer: 0,
      explain: `弧長 = ${r} × 2 × 3.14 × ${ang}/360 = ${num(arc)}，扇形周長還要加兩條半徑：${num(arc)} + ${r} + ${r} = ${num(per)}（公分）。`,
    };
  },

  // 比例尺換算
  scaleGen() {
    const scale = pick([500, 1000, 2000, 5000, 10000, 20000, 50000]);
    const cm = rint(2, 12);
    const realCm = cm * scale;
    const toM = realCm / 100;
    if (Math.random() < 0.5) {
      return {
        type: 'choice', difficulty: 2,
        question: `在比例尺 1：${scale} 的地圖上量到 ${cm} 公分，實際距離是多少公尺？`,
        options: buildOptions(`${num(toM)} 公尺`, [`${num(toM * 10)} 公尺`, `${num(toM / 10)} 公尺`, `${num(realCm)} 公尺`], (k) => `${num(toM + k * 5)} 公尺`),
        answer: 0,
        explain: `實際距離 = ${cm} × ${scale} = ${realCm}（公分）。1 公尺 = 100 公分，${realCm} ÷ 100 = ${num(toM)}（公尺）。`,
      };
    }
    return {
      type: 'choice', difficulty: 3,
      question: `實際距離 ${num(toM)} 公尺，畫在比例尺 1：${scale} 的地圖上是多少公分？`,
      options: buildOptions(`${cm} 公分`, [`${cm * 10} 公分`, `${num(cm / 10)} 公分`, `${cm * 100} 公分`], (k) => `${cm + k} 公分`),
      answer: 0,
      explain: `${num(toM)} 公尺 = ${realCm} 公分。地圖上長度 = ${realCm} ÷ ${scale} = ${cm}（公分）。`,
    };
  },

  // 間隔問題（種樹）
  intervalGen() {
    const gap = pick([2, 4, 5, 6, 8, 10]), cnt = rint(5, 20), len = gap * cnt;
    const kind = rint(0, 3);
    const names = ['兩端都種', '兩端都不種', '只有一端種', '圍成一圈的花圃'];
    const ans = [cnt + 1, cnt - 1, cnt, cnt][kind];
    const q = kind === 3
      ? `周長 ${len} 公尺的圓形花圃邊，每隔 ${gap} 公尺放一盆花，共要放幾盆？`
      : `長 ${len} 公尺的直線步道，一側每隔 ${gap} 公尺種一棵樹，${names[kind]}，共要種幾棵？`;
    const unit = kind === 3 ? '盆' : '棵';
    return {
      type: 'choice', difficulty: 2,
      question: q,
      options: buildOptions(`${ans} ${unit}`, [`${cnt + 1} ${unit}`, `${cnt - 1} ${unit}`, `${cnt} ${unit}`, `${cnt + 2} ${unit}`], (k) => `${ans + k} ${unit}`),
      answer: 0,
      explain: `${len} ÷ ${gap} = ${cnt} 個間隔。${['兩端都種，比間隔多 1', '兩端都不種，比間隔少 1', '只種一端，和間隔數一樣', '圍成一圈頭尾相接，和間隔數一樣'][kind]}：${ans} ${unit}。`,
    };
  },
});

// ---------- 翰林 6上 第1～4單元 ----------
Object.assign(GENERATORS, {
  // 最大公因數與最小公倍數
  gcdLcmGen() {
    let x, y;
    do { x = rint(2, 7); y = rint(2, 7); } while (x === y || gcd(x, y) !== 1);
    const g = pick([2, 3, 4, 5, 6]);
    const a = x * g, b = y * g, l = x * y * g;
    const kind = rint(0, 2);
    if (kind === 0) {
      return {
        type: 'choice', difficulty: 1,
        question: `${a} 和 ${b} 的最大公因數是多少？`,
        options: buildOptions(String(g), [String(l), String(g * 2), String(Math.max(1, g - 1))], (k) => String(g + k)),
        answer: 0,
        explain: `${a} = ${g} × ${x}，${b} = ${g} × ${y}，且 ${x} 與 ${y} 互質，所以最大公因數是 ${g}。`,
      };
    }
    if (kind === 1) {
      return {
        type: 'choice', difficulty: 2,
        question: `${a} 和 ${b} 的最小公倍數是多少？`,
        options: buildOptions(String(l), [String(g), String(a * b), String(l + g)], (k) => String(l + k * g)),
        answer: 0,
        explain: `${a} 和 ${b} 的最大公因數是 ${g}，最小公倍數 = ${g} × ${x} × ${y} = ${l}。`,
      };
    }
    return {
      type: 'choice', difficulty: 2,
      question: `把 ${a} 顆糖果和 ${b} 塊餅乾平分給小朋友，每人分到的糖果和餅乾都一樣多，最多可以分給幾位小朋友？`,
      options: buildOptions(`${g} 位`, [`${l} 位`, `${g * 2} 位`, `${Math.max(1, g - 1)} 位`], (k) => `${g + k} 位`),
      answer: 0,
      explain: `求最多分給幾位，就是求 ${a} 和 ${b} 的最大公因數：${g} 位。`,
    };
  },

  // 小數除法（整除與小數除以小數）
  decimalDivide() {
    const div10 = pick([2, 3, 4, 5, 6, 8, 9, 12, 15]);
    const q10 = rint(4, 35);
    const dividend100 = div10 * q10; // (dividend100 / 100) / (div10 / 10) = q10 / 10
    const dividend = dividend100 / 100;
    const divisor = div10 / 10;
    const ans = q10 / 10;
    const kind = rint(0, 1);
    if (kind === 0) {
      return {
        type: 'choice', difficulty: 1,
        question: `${num(dividend)} ÷ ${num(divisor)} = ？`,
        options: buildOptions(num(ans), [num(ans * 10), num(ans / 10), num(ans + 1)], (k) => num(ans + k * 0.5)),
        answer: 0,
        explain: `把除數 ${num(divisor)} 和被除數 ${num(dividend)} 同時乘以 10，變成 ${num(dividend * 10)} ÷ ${div10} = ${num(ans)}。`,
      };
    }
    const items = [['公升的果汁', '公升', '瓶', '裝成一瓶'], ['公尺的緞帶', '公尺', '段', '剪成一段'], ['公斤的紅豆', '公斤', '袋', '裝成一袋']];
    const [what, unit, cnt, act] = pick(items);
    const intQ = rint(3, 15);
    const d10 = pick([4, 5, 6, 8, 12, 15]);
    const total10 = d10 * intQ;
    return {
      type: 'choice', difficulty: 2,
      question: `有 ${num(total10 / 10)} ${what}，每 ${num(d10 / 10)} ${unit}${act}，一共可以分成幾${cnt}？`,
      options: buildOptions(`${intQ} ${cnt}`, [`${intQ * 10} ${cnt}`, `${intQ + 2} ${cnt}`, `${Math.max(1, intQ - 1)} ${cnt}`], (k) => `${intQ + k} ${cnt}`),
      answer: 0,
      explain: `${num(total10 / 10)} ÷ ${num(d10 / 10)} = ${total10} ÷ ${d10} = ${intQ}（${cnt}）。`,
    };
  },
});

// ---------- 翰林 6下 第1～6單元（A30） ----------
Object.assign(GENERATORS, {
  // 1. 小數與分數四則（確保整除與有限小數）
  mixedOp6b() {
    const [fn, fd, fv] = pick([[1, 2, 0.5], [1, 4, 0.25], [3, 4, 0.75], [1, 5, 0.2], [2, 5, 0.4], [3, 5, 0.6], [4, 5, 0.8]]);
    const a = rint(1, 5) + pick([0.2, 0.4, 0.5, 0.6, 0.8]);
    const mul = pick([2, 4, 5]);
    const ans = +(a + fv * mul).toFixed(2);
    return {
      type: 'choice', difficulty: 2,
      question: `${num(a)} ＋ ${fn}/${fd} × ${mul} = ？`,
      options: buildOptions(num(ans), [num(+(ans + 1).toFixed(2)), num(+(Math.max(0.2, ans - 0.5)).toFixed(2)), num(+((a + fv) * mul).toFixed(2))], (k) => num(+(ans + k * 0.4).toFixed(2))),
      answer: 0,
      explain: `先乘除後加減：${fn}/${fd} = ${fv}，${fv} × ${mul} = ${num(fv * mul)}，再加上 ${num(a)} = ${num(ans)}。`,
    };
  },

  // 2. 圓面積與扇形面積（圓周率用 3.14）
  circleArea6b() {
    const r = pick([2, 4, 5, 6, 8, 10, 12]);
    const [ang, frac, label] = pick([[360, 1, '整圓'], [180, 0.5, '1/2 圓'], [90, 0.25, '1/4 圓'], [60, 1 / 6, '1/6 圓']]);
    if (ang === 60 && r % 6 !== 0) {
      const r6 = pick([6, 12]);
      const ans6 = +(r6 * r6 * 3.14 / 6).toFixed(2);
      return {
        type: 'choice', difficulty: 2,
        question: `半徑 ${r6} 公分、圓心角 60 度的扇形，面積是多少平方公分？（圓周率用 3.14）`,
        options: buildOptions(`${num(ans6)} 平方公分`, [`${num(+(r6 * r6 * 3.14).toFixed(2))} 平方公分`, `${num(+(r6 * 2 * 3.14 / 6).toFixed(2))} 平方公分`, `${num(+(ans6 * 2).toFixed(2))} 平方公分`], (k) => `${num(+(ans6 + k * 3.14).toFixed(2))} 平方公分`),
        answer: 0,
        explain: `60° ÷ 360° = 1/6，面積 = ${r6} × ${r6} × 3.14 ÷ 6 = ${num(ans6)}（平方公分）。`,
      };
    }
    const ans = +(r * r * 3.14 * frac).toFixed(2);
    const title = ang === 360 ? `半徑 ${r} 公分的圓，面積是多少平方公分？（圓周率用 3.14）` : `半徑 ${r} 公分、圓心角 ${ang} 度的扇形，面積是多少平方公分？（圓周率用 3.14）`;
    return {
      type: 'choice', difficulty: ang === 360 ? 1 : 2,
      question: title,
      options: buildOptions(`${num(ans)} 平方公分`, [`${num(+(r * 2 * 3.14 * frac).toFixed(2))} 平方公分`, `${num(+(ans * 2).toFixed(2))} 平方公分`, `${num(+(ans / 2).toFixed(2))} 平方公分`], (k) => `${num(+(ans + k * 3.14).toFixed(2))} 平方公分`),
      answer: 0,
      explain: `面積 = ${r} × ${r} × 3.14${ang === 360 ? '' : ` × (${label})`} = ${num(ans)}（平方公分）。`,
    };
  },

  // 3. 速率（距離 = 速率 × 時間，秒速/分速/時速）
  speedGen6b() {
    const mode = rint(0, 1);
    if (mode === 0) {
      const spd = pick([40, 50, 60, 75, 80, 90, 100]);
      const hr = rint(2, 6);
      const dist = spd * hr;
      return {
        type: 'choice', difficulty: 1,
        question: `火車以時速 ${spd} 公里/時行駛了 ${hr} 小時，一共行駛了多少公里？`,
        options: buildOptions(`${dist} 公里`, [`${spd + hr} 公里`, `${dist + spd} 公里`, `${Math.max(10, dist - spd)} 公里`], (k) => `${dist + k * 10} 公里`),
        answer: 0,
        explain: `距離 = 速率 × 時間 = ${spd} × ${hr} = ${dist}（公里）。`,
      };
    }
    const mps = pick([5, 10, 15, 20, 25, 30]);
    const kmh = mps * 3.6;
    return {
      type: 'choice', difficulty: 2,
      question: `秒速 ${mps} 公尺/秒，換算成時速是多少公里/時？`,
      options: buildOptions(`${num(kmh)} 公里/時`, [`${mps * 60} 公里/時`, `${num(kmh / 10)} 公里/時`, `${mps * 2} 公里/時`], (k) => `${num(kmh + k * 6)} 公里/時`),
      answer: 0,
      explain: `1 小時 = 3600 秒，${mps} × 3600 = ${mps * 3600} 公尺 = ${num(kmh)} 公里/時。`,
    };
  },

  // 4. 統計圖表（圓形圖百分率與圓心角）
  pieChart6b() {
    const pct = pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
    const deg = +(360 * pct / 100).toFixed(1);
    return {
      type: 'choice', difficulty: 1,
      question: `在圓形圖中，某一項目佔全部的 ${pct}%，這一部分的圓心角是多少度？`,
      options: buildOptions(`${num(deg)} 度`, [`${pct} 度`, `${num(deg * 2)} 度`, `${num(180 - deg)} 度`], (k) => `${num(deg + k * 9)} 度`),
      answer: 0,
      explain: `圓周角是 360 度，360 × ${pct}% = ${num(deg)}（度）。`,
    };
  },

  // 5. 怎樣解題（追趕與平均問題）
  solveProblem6b() {
    if (rint(0, 1) === 0) {
      const vSlow = pick([40, 50, 60, 70]);
      const diff = pick([10, 20, 25, 30]);
      const vFast = vSlow + diff;
      const t = rint(3, 9);
      const gap = diff * t;
      return {
        type: 'choice', difficulty: 2,
        question: `甲分速 ${vFast} 公尺、乙分速 ${vSlow} 公尺，乙先走 ${gap} 公尺後甲同向追趕，幾分鐘後甲追上乙？`,
        options: buildOptions(`${t} 分鐘`, [`${t + 2} 分鐘`, `${Math.max(1, t - 1)} 分鐘`, `${t * 2} 分鐘`], (k) => `${t + k} 分鐘`),
        answer: 0,
        explain: `速率差 = ${vFast} − ${vSlow} = ${diff}（公尺/分），追上時間 = ${gap} ÷ ${diff} = ${t}（分鐘）。`,
      };
    }
    const base = rint(75, 92);
    const d1 = rint(2, 6);
    const s1 = base - d1, s2 = base, s3 = base + d1;
    return {
      type: 'choice', difficulty: 1,
      question: `三次測驗分數分別是 ${s1} 分、${s2} 分、${s3} 分，這三次的平均分數是多少分？`,
      options: buildOptions(`${base} 分`, [`${base + 2} 分`, `${base - 2} 分`, `${base + 4} 分`], (k) => `${base + k} 分`),
      answer: 0,
      explain: `(${s1} ＋ ${s2} ＋ ${s3}) ÷ 3 = ${base * 3} ÷ 3 = ${base}（分）。`,
    };
  },

  // 6. 角柱與圓柱（體積 = 底面積 × 高）
  prismCyl6b() {
    if (rint(0, 1) === 0) {
      const baseArea = rint(12, 35);
      const h = rint(4, 15);
      const vol = baseArea * h;
      return {
        type: 'choice', difficulty: 1,
        question: `一個底面積 ${baseArea} 平方公分、高 ${h} 公分的角柱，體積是多少立方公分？`,
        options: buildOptions(`${vol} 立方公分`, [`${baseArea + h} 立方公分`, `${vol * 2} 立方公分`, `${Math.round(vol / 2)} 立方公分`], (k) => `${vol + k * 5} 立方公分`),
        answer: 0,
        explain: `柱體體積 = 底面積 × 高 = ${baseArea} × ${h} = ${vol}（立方公分）。`,
      };
    }
    const r = pick([2, 3, 4, 5, 10]);
    const h = pick([4, 5, 6, 8, 10]);
    const vol = +(r * r * 3.14 * h).toFixed(2);
    return {
      type: 'choice', difficulty: 2,
      question: `底面半徑 ${r} 公分、高 ${h} 公分的圓柱，體積是多少立方公分？（圓周率用 3.14）`,
      options: buildOptions(`${num(vol)} 立方公分`, [`${num(+(r * 2 * 3.14 * h).toFixed(2))} 立方公分`, `${num(+(vol * 2).toFixed(2))} 立方公分`, `${num(+(vol / 2).toFixed(2))} 立方公分`], (k) => `${num(+(vol + k * 3.14).toFixed(2))} 立方公分`),
      answer: 0,
      explain: `底面積 = ${r} × ${r} × 3.14，體積 = ${r} × ${r} × 3.14 × ${h} = ${num(vol)}（立方公分）。`,
    };
  },
});

// 每個單元可用的產生器
export const UNIT_GENERATORS = {
  'math|翰林|6上|第1單元 最大公因數與最小公倍數': ['gcdLcmGen'],
  'math|翰林|6上|第2單元 分數除法': ['fractionDivide', 'fractionWord'],
  'math|翰林|6上|第3單元 小數除法': ['decimalDivide'],
  'math|翰林|6上|第4單元 比與比值': ['ratioSimplify', 'ratioShare'],
  'math|翰林|6上|第5單元 兩量關係': ['baseCompare'],
  'math|翰林|6上|第6單元 圓周長與扇形周長': ['circleGen'],
  'math|翰林|6上|第7單元 放大、縮小與比例尺': ['scaleGen'],
  'math|翰林|6上|第8單元 怎樣解題': ['intervalGen'],
  'math|翰林|6下|第1單元 小數與分數的四則運算': ['mixedOp6b'],
  'math|翰林|6下|第2單元 圓面積與扇形面積': ['circleArea6b'],
  'math|翰林|6下|第3單元 速率': ['speedGen6b'],
  'math|翰林|6下|第4單元 統計圖表': ['pieChart6b'],
  'math|翰林|6下|第5單元 怎樣解題': ['solveProblem6b'],
  'math|翰林|6下|第6單元 角柱與圓柱': ['prismCyl6b'],
};
