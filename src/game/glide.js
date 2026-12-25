// 滑翔翼與攀爬：物理在 player.js，這裡決定用哪一副滑翔翼、畫出頭上的翼面、給提示
import * as THREE from 'three';
import { ITEMS } from './items.js';

// 從玩家頭上往前看得到的三角翼：兩片布面加骨架
function buildWing(color) {
  const g = new THREE.Group();
  const v = [0, 0.1, -1.5, -2.3, 0.35, 0.7, 0, 0.5, 0.5, 2.3, 0.35, 0.7];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, emissive: new THREE.Color(color).multiplyScalar(0.25) })));
  const wood = new THREE.MeshLambertMaterial({ color: 0x7a5228 });
  const bar = (a, b, r = 0.035) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = new THREE.Mesh(new THREE.BoxGeometry(r, r, A.distanceTo(B)), wood);
    m.position.copy(A).add(B).multiplyScalar(0.5); m.lookAt(B); g.add(m);
  };
  bar([0, 0.08, -1.5], [-2.3, 0.33, 0.7]); bar([0, 0.08, -1.5], [2.3, 0.33, 0.7]); bar([0, 0.08, -1.5], [0, 0.48, 0.5]);
  bar([-0.42, -1.2, -0.8], [0.42, -1.2, -0.8], 0.045);                       // 手握的橫桿
  bar([-0.42, -1.2, -0.8], [-0.75, 0.2, -0.75], 0.022); bar([0.42, -1.2, -0.8], [0.75, 0.2, -0.75], 0.022);
  return g;
}

export function setupGlide(game) {
  let wing = null, wingId = null, open = 0, t = 0, tip = {}, climbT = 0;
  const best = () => {
    let b = null;
    for (const s of game.inv.slots) { const it = s && ITEMS[s.id]; if (it && it.glide && (!b || it.glide.speed > b.glide.speed)) b = it; }
    return b;
  };
  const once = (k, msg) => { if (!tip[k]) { tip[k] = 1; game.hud.toast(msg); } };

  game.addUpdater((dt) => {
    const p = game.player;
    if (!p) return;
    const riding = !!(game.pets && game.pets.riding), it = riding ? null : best();
    p.gliderGear = it && it.glide;
    p.noClimb = riding;
    if (!p.onGlide) {
      p.onGlide = () => { game.audio.roll && game.audio.roll(); once('g', '🪂 滑翔翼張開了！轉動視角可以轉彎，低頭會加速；再按一次跳躍收起來'); };
      p.onGlideTired = () => game.hud.toast('體力用完了，滑翔翼收起來了！', 'warn');
      p.onClimb = (d) => {
        once('c', '🧗 按住「前進＋跳躍」往上爬，放開跳躍會慢慢滑下來。爬牆很累，注意體力！');
        climbT += d;
        if (climbT > 0.42) { climbT = 0; game.audio.step ? game.audio.step() : game.hud.swing(); }
      };
    }
    if (it && wingId !== it.id) { if (wing) { game.scene.remove(wing); wing.traverse((o) => { o.geometry && o.geometry.dispose(); }); } wing = buildWing(it.glide.color); wingId = it.id; game.scene.add(wing); }
    t += dt;
    open += ((p.gliding ? 1 : 0) - open) * Math.min(1, dt * 9);
    if (!wing) return;
    wing.visible = open > 0.03;
    wing.position.set(p.pos.x, p.pos.y + 2.35, p.pos.z);
    wing.rotation.set(Math.max(-0.35, Math.min(0.25, p.pitch * 0.4)), p.yaw, Math.sin(t * 2.2) * 0.04, 'YXZ');
    wing.scale.set(open, 1, 0.4 + open * 0.6);
  });
}
