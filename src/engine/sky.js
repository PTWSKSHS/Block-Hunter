// 天空：日夜顏色、太陽、月亮、星星
import * as THREE from 'three';

const DAY = new THREE.Color(0x8ecbff), DUSK = new THREE.Color(0xf09a5a), NIGHT = new THREE.Color(0x0a1028), WATER = new THREE.Color(0x1a4a8a);

export class Sky {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.color = new THREE.Color();
    this.fogColor = new THREE.Color();
    scene.background = this.color;
    this.group = new THREE.Group();
    scene.add(this.group);
    const mk = (color, size) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ color, fog: false, depthWrite: false }));
      m.renderOrder = -1;
      return m;
    };
    this.sun = mk(0xfff2a0, 30);
    this.moon = mk(0xe8eeff, 20);
    this.group.add(this.sun, this.moon);
    // 星星
    const pts = [];
    for (let i = 0; i < 400; i++) {
      const v = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 0.9 + 0.1, Math.random() * 2 - 1).normalize().multiplyScalar(300);
      pts.push(v.x, v.y, v.z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false });
    this.stars = new THREE.Points(g, this.starMat);
    this.group.add(this.stars);
  }

  update(time, daylight, underwater) {
    // 太陽角度：time 0 = 日出，0.33 = 正午，0.66 = 日落
    const ang = (time / 0.66) * Math.PI;
    this.group.position.copy(this.camera.position);
    const sunPos = new THREE.Vector3(Math.cos(ang) * 250, Math.sin(ang) * 250, -60);
    this.sun.position.copy(sunPos); this.sun.lookAt(this.camera.position);
    this.moon.position.copy(sunPos).multiplyScalar(-1); this.moon.lookAt(this.camera.position);
    this.sun.visible = sunPos.y > -30;
    this.moon.visible = sunPos.y < 30;
    this.starMat.opacity = Math.max(0, 1 - daylight * 1.5);
    this.stars.visible = this.starMat.opacity > 0.01;

    const dusk = Math.max(0, 1 - Math.abs(time - 0.67) / 0.06) + Math.max(0, 1 - Math.abs(time - 0.97) / 0.04) * 0.6;
    this.color.copy(NIGHT).lerp(DAY, (daylight - 0.2) / 0.8);
    if (dusk > 0) this.color.lerp(DUSK, Math.min(0.6, dusk * 0.6));
    if (underwater) this.color.copy(WATER).multiplyScalar(Math.max(0.3, daylight));
    this.fogColor.copy(this.color);
  }
}
