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

// 每個單元可用的產生器
export const UNIT_GENERATORS = {
  'math|通用|6上|第3單元 分數的除法': ['fractionDivide', 'fractionWord'],
  'math|通用|6上|第6單元 比與比值': ['ratioSimplify', 'ratioShare'],
};
