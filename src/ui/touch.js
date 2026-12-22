// 觸控操作：左下虛擬搖桿、右半螢幕拖曳轉視角、動作按鈕
export class TouchControls {
  constructor(input, root) {
    this.input = input;
    this.root = root;
    this.size = 64;
    this.opacity = 0.55;
    this.el = document.createElement('div');
    this.el.id = 'touch';
    this.el.innerHTML = `
      <div class="joy" id="joy"><div class="joy-knob" id="joyKnob"></div></div>
      <div class="tbtns">
        <button data-act="ult" id="tbUlt" class="tb tb-ult">大絕</button>
        <button data-act="roll" class="tb">翻滾</button>
        <button data-hold="jump" class="tb tb-big">跳躍</button>
        <button data-hold="attack" class="tb tb-big tb-atk">攻擊</button>
        <button data-act="place" data-hold="guard" class="tb">放置</button>
        <button data-act="use" class="tb">使用</button>
      </div>
      <div class="ttop">
        <button data-act="bag" class="tb tb-s">背包</button>
        <button data-act="eat" class="tb tb-s">吃東西</button>
        <button data-act="escape" class="tb tb-s">選單</button>
        <button data-act="chat" class="tb tb-s tb-chat">訊息</button>
        <button data-act="pet" class="tb tb-s">夥伴</button>
        <button data-act="ride" class="tb tb-s">騎乘</button>
      </div>`;
    root.appendChild(this.el);
    this.joy = this.el.querySelector('#joy');
    this.knob = this.el.querySelector('#joyKnob');
    this.joyId = null; this.lookId = null;
    this.lookLast = null;
    this.bind();
    this.applyStyle();
  }

  applyStyle() {
    this.el.style.setProperty('--tb', this.size + 'px');
    this.el.style.opacity = this.opacity;
  }

  show(v) { this.el.style.display = v ? '' : 'none'; }

  bind() {
    const inp = this.input;
    // 按鈕
    this.el.querySelectorAll('button').forEach((b) => {
      const hold = b.dataset.hold, act = b.dataset.act;
      b.addEventListener('touchstart', (e) => {
        e.preventDefault(); e.stopPropagation();
        b.classList.add('down');
        if (hold) inp.touch[hold] = true;
        if (act) inp.pressed.add(act);
      }, { passive: false });
      const up = (e) => { e.preventDefault(); b.classList.remove('down'); if (hold) inp.touch[hold] = false; };
      b.addEventListener('touchend', up, { passive: false });
      b.addEventListener('touchcancel', up, { passive: false });
    });

    // 搖桿與視角：在畫布上處理
    const canvas = inp.canvas;
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (!inp.enabled) return;
      for (const t of e.changedTouches) {
        if (t.clientX < innerWidth * 0.4 && this.joyId === null) {
          this.joyId = t.identifier;
          this.joyCenter = { x: t.clientX, y: t.clientY };
          this.joy.style.left = (t.clientX - 60) + 'px';
          this.joy.style.top = (t.clientY - 60) + 'px';
          this.joy.classList.add('active');
          this.updateJoy(t);
        } else if (this.lookId === null) {
          this.lookId = t.identifier;
          this.lookLast = { x: t.clientX, y: t.clientY, t: performance.now(), sx: t.clientX, sy: t.clientY };
          // 長按不動 0.35 秒 = 挖掘／攻擊（按住期間可以小幅拖曳瞄準）
          clearTimeout(this.pressTimer);
          this.pressTimer = setTimeout(() => {
            const L = this.lookLast;
            if (L && Math.hypot(L.x - L.sx, L.y - L.sy) < 14) { inp.touch.press = true; inp.touch.aim = { x: L.x, y: L.y }; }
          }, 350);
        }
      }
    }, { passive: false });
    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === this.joyId) this.updateJoy(t);
        else if (t.identifier === this.lookId && this.lookLast && inp.touch.press) {
          // 長按中：手指指到哪就挖到哪
          inp.touch.aim = { x: t.clientX, y: t.clientY };
          this.lookLast.x = t.clientX; this.lookLast.y = t.clientY;
        } else if (t.identifier === this.lookId && this.lookLast) {
          const dx = t.clientX - this.lookLast.x, dy = t.clientY - this.lookLast.y;
          inp.lookDX += dx * 0.006 * inp.sensitivity;
          inp.lookDY += dy * 0.006 * inp.sensitivity;
          this.lookLast.x = t.clientX; this.lookLast.y = t.clientY;
        }
      }
    }, { passive: false });
    const end = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.joyId) {
          this.joyId = null; inp.touch.mx = 0; inp.touch.mz = 0; inp.touch.sprint = false;
          this.joy.classList.remove('active');
          this.knob.style.transform = 'translate(0px,0px)';
          this.joy.style.left = ''; this.joy.style.top = '';
        } else if (t.identifier === this.lookId) {
          // 輕點畫面 = 放置／使用（短時間、幾乎沒移動）
          const L = this.lookLast;
          if (L && !inp.touch.press && performance.now() - L.t < 250 && Math.hypot(t.clientX - L.sx, t.clientY - L.sy) < 12) { inp.tapAim = { x: t.clientX, y: t.clientY }; inp.pressed.add('tap'); }
          clearTimeout(this.pressTimer); inp.touch.press = false;
          this.lookId = null; this.lookLast = null;
        }
      }
    };
    canvas.addEventListener('touchend', end, { passive: false });
    canvas.addEventListener('touchcancel', end, { passive: false });
  }

  updateJoy(t) {
    const R = 50;
    let dx = t.clientX - this.joyCenter.x, dy = t.clientY - this.joyCenter.y;
    const d = Math.hypot(dx, dy);
    if (d > R) { dx = dx / d * R; dy = dy / d * R; }
    this.knob.style.transform = `translate(${dx}px,${dy}px)`;
    this.input.touch.mx = dx / R;
    this.input.touch.mz = -dy / R;
    // 推到底 = 衝刺
    this.input.touch.sprint = d > R * 1.25;
  }

  setUltReady(v) { this.el.querySelector('#tbUlt').classList.toggle('ready', v); }
}
