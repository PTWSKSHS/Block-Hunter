// HUD：準心、快捷欄、生命／體力／飽食、提示訊息、手持物品
import { ITEMS } from '../game/items.js';
import { iconURL } from './icons.js';
import { isBroken } from '../game/repair.js';

export class HUD {
  constructor(game) {
    this.game = game;
    const el = this.el = document.getElementById('hud');
    el.innerHTML = `
      <div id="crosshair"></div>
      <div id="info"></div>
      <div id="bars">
        <div id="lvBox"><b id="lvNum">Lv 1</b><div id="xpBar"><i id="xpFill"></i></div><span id="xpGain"></span></div>
        <div class="bar hp"><span class="lbl">❤</span><div class="fill" id="hpFill"></div><span class="num" id="hpNum"></span></div>
        <div class="bar food"><span class="lbl">🍖</span><div class="fill" id="foodFill"></div><span class="num" id="foodNum"></span></div>
        <div class="bar sta"><span class="lbl">⚡</span><div class="fill" id="staFill"></div></div>
        <div class="bar mana"><span class="lbl">💧</span><div class="fill" id="manaFill"></div><span class="num" id="manaNum"></span></div>
      </div>
      <div id="ultWrap" style="display:none"><div class="ult-lbl">大絕量表</div><div id="ultBar"><div id="ultFill"></div></div><div id="combo"></div></div>
      <div id="bossBar"><div class="name"></div><div class="hpb"><i></i></div></div>
      <div id="hotbar"></div>
      <div id="heldName"></div>
      <div id="hand"><img id="handImg" alt=""></div>
      <div id="toasts"></div>
      <div id="dmgFlash"></div>`;
    this.hotbar = el.querySelector('#hotbar');
    for (let i = 0; i < 9; i++) {
      const s = document.createElement('div');
      s.className = 'hslot';
      s.innerHTML = `<img alt=""><span class="cnt"></span><div class="dur"><i></i></div><span class="key">${i + 1}</span>`;
      s.addEventListener('click', () => { game.inv.selected = i; this.refreshHotbar(); });
      s.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); game.inv.selected = i; this.refreshHotbar(); }, { passive: false });
      this.hotbar.appendChild(s);
    }
    this.info = el.querySelector('#info');
    this.toasts = el.querySelector('#toasts');
    this.handImg = el.querySelector('#handImg');
    this.heldName = el.querySelector('#heldName');
    this.lastSel = -1;
    this.heldNameTimer = 0;
  }

  refreshHotbar() {
    const inv = this.game.inv;
    [...this.hotbar.children].forEach((s, i) => {
      const st = inv.slots[i];
      s.classList.toggle('sel', i === inv.selected);
      s.classList.toggle('broke', isBroken(st));
      const img = s.querySelector('img'), cnt = s.querySelector('.cnt'), dur = s.querySelector('.dur');
      if (st) {
        img.src = iconURL(st.id); img.style.visibility = 'visible';
        cnt.textContent = st.count > 1 ? st.count : '';
        const it = ITEMS[st.id];
        if (st.dur !== undefined && it.durability) {
          dur.style.display = 'block';
          const f = st.dur / it.durability;
          dur.firstChild.style.width = (f * 100) + '%';
          dur.firstChild.style.background = f > 0.5 ? '#5f5' : f > 0.2 ? '#fd4' : '#f44';
        } else dur.style.display = 'none';
      } else { img.style.visibility = 'hidden'; cnt.textContent = ''; dur.style.display = 'none'; }
    });
    const held = inv.held;
    // 拿在手上的東西改由 3D 手持模型（weapons.js HeldView）顯示，平板也看得到
    this.handImg.style.display = 'none';
    if (inv.selected !== this.lastSel) {
      this.lastSel = inv.selected;
      this.heldName.textContent = held ? (held.cards && this.game && this.game.cards ? this.game.cards.gearName(held) : ITEMS[held.id].name) : '';
      this.heldName.style.opacity = 1;
      this.heldNameTimer = 1.5;
    }
  }

  swing() {
    const h = this.el.querySelector('#hand');
    h.classList.remove('swing');
    void h.offsetWidth;
    h.classList.add('swing');
  }

  toast(msg, cls = '') {
    const t = document.createElement('div');
    t.className = 'toast ' + cls;
    t.textContent = msg;
    this.toasts.appendChild(t);
    while (this.toasts.children.length > 4) this.toasts.firstChild.remove();
    setTimeout(() => t.classList.add('out'), 2200);
    setTimeout(() => t.remove(), 2800);
  }

  pickup(id, n) {
    const it = ITEMS[id];
    this.toast(`+${n} ${it ? it.name : id}`, 'pick');
  }

  flashDamage() {
    const f = this.el.querySelector('#dmgFlash');
    f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  }

  update(dt) {
    const p = this.game.player;
    const set = (id, v) => { this.el.querySelector(id).style.width = (v * 100) + '%'; };
    set('#hpFill', p.hp / p.maxHp);
    set('#foodFill', p.food / p.maxFood);
    set('#staFill', p.stamina / p.maxStamina);
    if (p.maxMana) { set('#manaFill', (p.mana || 0) / p.maxMana); this.el.querySelector('#manaNum').textContent = Math.floor(p.mana || 0); }
    this.el.querySelector('#hpNum').textContent = Math.ceil(p.hp);
    this.el.querySelector('#foodNum').textContent = Math.ceil(p.food);
    const gr = this.game.growth;
    if (gr) {
      this.el.querySelector('#lvNum').textContent = `Lv ${gr.d.level}${gr.canLevel ? ' ⬆' : ''}${gr.d.statPoints || gr.d.skillPoints ? ' ★' : ''}`;
      this.el.querySelector('#xpFill').style.width = Math.min(100, gr.d.xp / gr.need * 100) + '%';
      this.el.querySelector('#lvBox').classList.toggle('ready', gr.canLevel);
    }
    if (this.xpGainTimer > 0) { this.xpGainTimer -= dt; if (this.xpGainTimer <= 0) this.el.querySelector('#xpGain').style.opacity = 0; }
    if (this.heldNameTimer > 0) {
      this.heldNameTimer -= dt;
      if (this.heldNameTimer <= 0) this.heldName.style.opacity = 0;
    }
  }

  // 得到經驗值時在等級旁邊閃一下
  xpGain(n, why) {
    const el = this.el.querySelector('#xpGain');
    el.textContent = `+${n} 經驗${why ? `（${why}）` : ''}`;
    el.style.opacity = 1;
    this.xpGainTimer = 2.2;
  }

  setInfo(text) { this.info.textContent = text; }
}
