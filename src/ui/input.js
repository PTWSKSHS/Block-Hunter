// 輸入整合：鍵盤滑鼠（Pointer Lock）＋觸控，輸出同一份狀態
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.lookDX = 0; this.lookDY = 0;
    this.mouseLeft = false;
    this.mouseRight = false;
    this.touch = { mx: 0, mz: 0, sprint: false, attack: false, jump: false };
    this.pressed = new Set();   // 單次觸發動作（place、roll、ult、bag、hotbar 等）
    this.wheel = 0;
    this.locked = false;
    this.sensitivity = 1;
    this.enabled = true;        // 開介面時暫停遊戲操作
    this.isTouch = matchMedia('(pointer: coarse)').matches;

    addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (!e.repeat) {
        // 連按兩下 W 衝刺
        if (e.code === 'KeyW') { const now = performance.now(); if (now - (this.lastW || 0) < 300) this.sprintLatch = true; this.lastW = now; }
        const map = { ShiftLeft: 'roll', ShiftRight: 'roll', KeyQ: 'ult', KeyE: 'bag', KeyF: 'use', Escape: 'escape', KeyM: 'map', KeyT: 'eat', KeyG: 'fly', KeyC: 'char', KeyK: 'skill', Enter: 'chat', KeyY: 'chat' };
        if (map[e.code]) this.pressed.add(map[e.code]);
        if (/^Digit[1-9]$/.test(e.code)) this.pressed.add('slot' + (Number(e.code.slice(5)) - 1));
      }
      this.keys.add(e.code);
      if (['Space', 'Tab'].includes(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => { this.keys.delete(e.code); if (e.code === 'KeyW') this.sprintLatch = false; });
    addEventListener('blur', () => { this.keys.clear(); this.mouseLeft = false; this.mouseRight = false; });

    canvas.addEventListener('mousedown', (e) => {
      if (this.isTouchEvent) return;
      if (!this.locked) { if (this.enabled) this.requestLock(); return; }
      if (e.button === 0) this.mouseLeft = true;
      if (e.button === 2) { this.pressed.add('place'); this.mouseRight = true; }
    });
    addEventListener('mouseup', (e) => { if (e.button === 0) this.mouseLeft = false; if (e.button === 2) this.mouseRight = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('mousemove', (e) => {
      if (!this.locked) return;
      this.lookDX += e.movementX * 0.0022 * this.sensitivity;
      this.lookDY += e.movementY * 0.0022 * this.sensitivity;
    });
    addEventListener('wheel', (e) => { if (this.locked) this.wheel += Math.sign(e.deltaY); }, { passive: true });
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === canvas;
      if (!this.locked) { this.mouseLeft = false; if (this.onUnlock) this.onUnlock(); }
    });
  }

  requestLock() {
    if (this.isTouch) return;
    try { const p = this.canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* 忽略 */ }
  }
  exitLock() { if (document.pointerLockElement) document.exitPointerLock(); }

  // 取得本幀狀態
  state() {
    const k = this.keys;
    let mx = 0, mz = 0;
    if (this.enabled) {
      if (k.has('KeyW') || k.has('ArrowUp')) mz += 1;
      if (k.has('KeyS') || k.has('ArrowDown')) mz -= 1;
      if (k.has('KeyD') || k.has('ArrowRight')) mx += 1;
      if (k.has('KeyA') || k.has('ArrowLeft')) mx -= 1;
      mx += this.touch.mx; mz += this.touch.mz;
    }
    const s = {
      mx, mz,
      jump: this.enabled && (k.has('Space') || this.touch.jump),
      descend: this.enabled && k.has('KeyC'),
      sprint: this.enabled && (this.sprintLatch || k.has('KeyR') || this.touch.sprint),
      attack: this.enabled && (this.mouseLeft || this.touch.attack || this.touch.press),
      guard: this.enabled && (this.mouseRight || this.touch.guard),   // 按住右鍵／放置鍵：舉盾
      lookDX: this.lookDX, lookDY: this.lookDY,
      pressed: this.pressed, wheel: this.wheel,
      // 觸控時以手指位置瞄準（長按挖掘、輕點放置）；沒有就用準心
      aim: this.touch.press ? this.touch.aim : (this.pressed.has('tap') ? this.tapAim : null),
    };
    this.lookDX = 0; this.lookDY = 0; this.wheel = 0;
    return s;
  }

  endFrame() { this.pressed = new Set(); }
}
