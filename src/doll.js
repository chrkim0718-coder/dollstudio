import * as THREE from 'three';

export const OUTFIT_PRESETS = [
  { id: 'original', name: '오리지널 기본', defaultColor: '#ffffff', topColor: '#ffffff', bottomColor: '#ffffff', shoeColor: '#ffffff', defaultFinish: 'knit', defaultHat: 'none', defaultProp: 'none', defaultTights: 'bare' },
  { id: 'santa', name: '산타 레드 코디', defaultColor: '#c92a3a', topColor: '#c92a3a', bottomColor: '#25222a', shoeColor: '#2b1e20', defaultFinish: 'velvet', defaultHat: 'santaHat', defaultProp: 'gift', defaultTights: '30d' },
  { id: 'noir', name: '파리지앵 누아르', defaultColor: '#2c2f3a', topColor: '#363946', bottomColor: '#1e2028', shoeColor: '#222026', defaultFinish: 'tweed', defaultHat: 'beret', defaultProp: 'bag', defaultTights: '60d' },
  { id: 'sakura', name: '사쿠라 파스텔', defaultColor: '#f2b8cb', topColor: '#f5c2d2', bottomColor: '#f2e8eb', shoeColor: '#d9a5b4', defaultFinish: 'silk', defaultHat: 'ribbon', defaultProp: 'none', defaultTights: 'bare' },
  { id: 'royal', name: '로열 미드나잇', defaultColor: '#394f78', topColor: '#3d5480', bottomColor: '#25314d', shoeColor: '#1f2536', defaultFinish: 'silk', defaultHat: 'tiara', defaultProp: 'wand', defaultTights: '15d' },
  { id: 'forest', name: '포레스트 트위드', defaultColor: '#35664f', topColor: '#3a6e56', bottomColor: '#2a332e', shoeColor: '#3a2b22', defaultFinish: 'tweed', defaultHat: 'beret', defaultProp: 'bag', defaultTights: '30d' },
  { id: 'champagne', name: '샴페인 골드', defaultColor: '#e2cba8', topColor: '#e8d2b2', bottomColor: '#5c4d3c', shoeColor: '#6b5340', defaultFinish: 'silk', defaultHat: 'ribbon', defaultProp: 'bag', defaultTights: '15d' },
  { id: 'lilac', name: '스모키 라일락', defaultColor: '#a692be', topColor: '#b39ecb', bottomColor: '#3b3347', shoeColor: '#3a3242', defaultFinish: 'knit', defaultHat: 'beret', defaultProp: 'none', defaultTights: '30d' },
];

export const FABRIC_COLORS = [
  { id: 'silverMist', name: '실버 미스트', hex: '#c8ccd4' },
  { id: 'santaRed', name: '산타 레드', hex: '#b51d2d' },
  { id: 'obsidian', name: '누아르 블랙', hex: '#20222a' },
  { id: 'ivory', name: '펄 아이보리', hex: '#ece6da' },
  { id: 'forest', name: '포레스트 그린', hex: '#214d3a' },
  { id: 'midnight', name: '미드나잇 블루', hex: '#223557' },
  { id: 'sakura', name: '사쿠라 핑크', hex: '#e5a4b8' },
  { id: 'champagne', name: '샴페인 골드', hex: '#cfb288' },
  { id: 'lilac', name: '스모키 라일락', hex: '#88729e' },
];

export const HAIR_COLORS = [
  { id: 'midnight', name: '잉크 블랙', hex: '#181920' },
  { id: 'espresso', name: '에스프레소', hex: '#2c1e1a' },
  { id: 'honey', name: '허니 블론드', hex: '#d4b078' },
  { id: 'rose', name: '로즈 핑크', hex: '#d98ca4' },
  { id: 'silver', name: '실버 애쉬', hex: '#cfd4dc' },
  { id: 'lavender', name: '라벤더', hex: '#a490c4' },
  { id: 'cherry', name: '체리 와인', hex: '#7a2232' },
  { id: 'cocoa', name: '밀크 코코아', hex: '#7c5642' },
];

export const SKIN_TONES = [
  { id: 'porcelain', name: '포슬린', hex: '#f1d4c4' },
  { id: 'warm', name: '웜 아이보리', hex: '#e4baa2' },
  { id: 'honey', name: '허니 탄', hex: '#c69374' },
  { id: 'bronze', name: '브론즈', hex: '#94664a' },
];

export const POSES = [
  { id: 'stand', name: '런웨이 A포즈' },
  { id: 'wave', name: '손 흔들기' },
  { id: 'model', name: '모델 힙' },
  { id: 'heart', name: '하트 포즈' },
  { id: 'ballet', name: '발레 턴' },
  { id: 'walk', name: '윈터 워킹' },
  { id: 'peace', name: '브이 인사' },
  { id: 'cheer', name: '만세 환호' },
  { id: 'shy', name: '수줍은 포즈' },
  { id: 'hero', name: '당당한 허리손' },
  { id: 'dance', name: '리듬 댄스' },
  { id: 'curtsy', name: '우아한 인사' },
  { id: 'jump', name: '점프 브이' },
  { id: 'flamingo', name: '한발 서기' },
  { id: 'sit', name: '살짝 앉기' },
  { id: 'kick', name: '하이 킥' },
];

function makeLathe(pts, segs = 36) {
  return new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(r, y)),
    segs
  );
}

/**
 * Anatomically contoured lofted geometry with separate front/back depth,
 * optional bust contour, and smooth normals.
 */
function makeLoftedGeometry(rings, segs = 44) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    const y = ring.y;
    const rx = ring.rx;
    const zF = ring.zFront;
    const zB = ring.zBack;
    const zOff = ring.zOffset || 0;
    const bust = ring.bust || 0;
    const glute = ring.glute || 0;
    const v = r / Math.max(1, rings.length - 1);

    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const theta = u * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      let x = sinT * rx;
      let z = (cosT >= 0 ? cosT * zF : cosT * zB) + zOff;

      // Subtle anatomical bust contour on front upper torso
      if (bust > 0 && cosT > 0) {
        const lobe = Math.pow(Math.sin(Math.min(Math.PI, Math.abs(sinT) * Math.PI * 1.15)), 1.6);
        z += bust * cosT * lobe;
      }
      // Subtle anatomical glute contour on back hip
      if (glute > 0 && cosT < 0) {
        const lobe = Math.pow(Math.sin(Math.min(Math.PI, Math.abs(sinT) * Math.PI * 1.1)), 1.5);
        z -= glute * (-cosT) * lobe;
      }

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = segs + 1;
  for (let r = 0; r < rings.length - 1; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = (r + 1) * stride + s;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function makeFabricTexture(kind) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 256);

  if (kind === 'tweed') {
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let i = 0; i < 256; i += 8) {
      ctx.fillRect(i, 0, 2, 256);
      ctx.fillRect(0, i, 256, 2);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 256; i += 32) {
      ctx.fillRect(i + 4, 0, 3, 256);
      ctx.fillRect(0, i + 4, 256, 3);
    }
  } else if (kind === 'knit') {
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.lineWidth = 2;
    for (let x = 8; x < 256; x += 16) {
      ctx.beginPath();
      for (let y = 0; y <= 256; y += 8) {
        const dx = Math.sin((y / 16) * Math.PI) * 3;
        if (y === 0) ctx.moveTo(x + dx, y);
        else ctx.lineTo(x + dx, y);
      }
      ctx.stroke();
    }
  } else if (kind === 'silk') {
    // Fine vertical chiffon/silk micro-pleats
    for (let x = 0; x < 256; x += 4) {
      const shade = x % 8 === 0 ? 'rgba(0,0,0,0.065)' : 'rgba(255,255,255,0.12)';
      ctx.fillStyle = shade;
      ctx.fillRect(x, 0, 2, 256);
    }
  } else if (kind === 'velvet') {
    for (let i = 0; i < 1800; i++) {
      const v = Math.random() > 0.5 ? 255 : 220;
      ctx.fillStyle = `rgba(${v},${v},${v},0.08)`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-resolution editorial fashion mannequin face texture
 * Mapped onto the sculpted oval head (u=0.5 is front center).
 */
function paintFaceCanvas(ctx, w, h, skinHex, exp) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const base = new THREE.Color(skinHex);
  const shadow = base.clone().multiplyScalar(0.84).getStyle();
  const deepShadow = base.clone().multiplyScalar(0.72).getStyle();
  const hi = base.clone().lerp(new THREE.Color('#ffffff'), 0.24).getStyle();

  // Soft studio forehead & cheek highlight
  const faceGlow = ctx.createRadialGradient(cx, h * 0.48, w * 0.02, cx, h * 0.50, w * 0.24);
  faceGlow.addColorStop(0, hi);
  faceGlow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = faceGlow;
  ctx.fillRect(0, 0, w, h);

  // Subtle jaw & temple contour
  for (const s of [-1, 1]) {
    const jaw = ctx.createRadialGradient(cx + s * w * 0.145, h * 0.62, 4, cx + s * w * 0.145, h * 0.62, w * 0.09);
    jaw.addColorStop(0, shadow);
    jaw.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = jaw;
    ctx.fillRect(0, 0, w, h);
  }

  // Soft editorial rose blush on cheekbones
  for (const s of [-1, 1]) {
    const blush = ctx.createRadialGradient(cx + s * w * 0.072, h * 0.565, 2, cx + s * w * 0.072, h * 0.565, w * 0.048);
    blush.addColorStop(0, 'rgba(222, 128, 134, 0.26)');
    blush.addColorStop(1, 'rgba(222, 128, 134, 0)');
    ctx.fillStyle = blush;
    ctx.fillRect(0, 0, w, h);
  }

  // Nose bridge highlight & subtle nostril shadow
  const noseHi = ctx.createLinearGradient(cx, h * 0.48, cx, h * 0.59);
  noseHi.addColorStop(0, 'rgba(255,255,255,0)');
  noseHi.addColorStop(0.5, 'rgba(255,248,244,0.34)');
  noseHi.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = noseHi;
  ctx.fillRect(cx - 3.5, h * 0.48, 7, h * 0.11);

  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.598, 9, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = deepShadow;
  ctx.beginPath();
  ctx.ellipse(cx - 5.5, h * 0.597, 2.4, 1.3, -0.2, 0, Math.PI * 2);
  ctx.ellipse(cx + 5.5, h * 0.597, 2.4, 1.3, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Refined natural eyebrows
  ctx.strokeStyle = 'rgba(42, 31, 28, 0.82)';
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    const bx = cx + s * w * 0.056;
    const by = h * 0.458;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(bx - s * 19, by + 2.5);
    ctx.quadraticCurveTo(bx + s * 2, by - 5.5, bx + s * 21, by + 1.5);
    ctx.stroke();
  }

  // Realistic almond eyes
  for (const s of [-1, 1]) {
    const ex = cx + s * w * 0.056;
    const ey = h * 0.502;
    const isWink = exp === 'wink' && s === 1;

    // Soft eyelid crease
    ctx.strokeStyle = shadow;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ex - 16, ey - 5);
    ctx.quadraticCurveTo(ex, ey - 12, ex + 16, ey - 5);
    ctx.stroke();

    if (isWink) {
      ctx.strokeStyle = '#231816';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(ex - 16, ey + 1);
      ctx.quadraticCurveTo(ex, ey - 4, ex + 16, ey + 2);
      ctx.stroke();
      continue;
    }

    const eyeH = exp === 'surprise' ? 9.5 : exp === 'chic' ? 6.2 : 7.8;

    // Sclera
    ctx.fillStyle = '#f8f5f2';
    ctx.beginPath();
    ctx.moveTo(ex - 16, ey + 0.5);
    ctx.quadraticCurveTo(ex, ey - eyeH, ex + 16, ey + 0.5);
    ctx.quadraticCurveTo(ex, ey + eyeH * 0.78, ex - 16, ey + 0.5);
    ctx.closePath();
    ctx.fill();

    // Clip to eye shape for iris & pupil
    ctx.save();
    ctx.clip();
    const irisGrad = ctx.createRadialGradient(ex, ey - 1, 1, ex, ey, 8.2);
    irisGrad.addColorStop(0, '#181110');
    irisGrad.addColorStop(0.45, '#35221c');
    irisGrad.addColorStop(0.85, '#4b3228');
    irisGrad.addColorStop(1, '#1d1210');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(ex, ey, 7.6, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = '#0e0a0a';
    ctx.beginPath();
    ctx.arc(ex, ey, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Studio catchlights
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(ex - 2.6, ey - 2.4, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(ex + 2.8, ey + 2.2, 1.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Upper lash line
    ctx.strokeStyle = '#1e1413';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(ex - 16.5, ey + 0.5);
    ctx.quadraticCurveTo(ex, ey - eyeH - 0.5, ex + 17.5, ey + 0.2);
    ctx.stroke();

    // Delicate lower lash shadow
    ctx.strokeStyle = 'rgba(70, 46, 40, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(ex - 12, ey + 2.5);
    ctx.quadraticCurveTo(ex, ey + eyeH * 0.8, ex + 12, ey + 2.5);
    ctx.stroke();
  }

  // Sculpted natural lips
  const ly = h * 0.656;
  const lipW = exp === 'surprise' ? 11 : exp === 'chic' ? 17 : 18.5;
  const lipH = exp === 'surprise' ? 9.5 : 6.4;

  // Upper lip with Cupid's bow
  ctx.fillStyle = '#be686c';
  ctx.beginPath();
  ctx.moveTo(cx - lipW, ly);
  ctx.quadraticCurveTo(cx - lipW * 0.42, ly - lipH * 0.92, cx, ly - lipH * 0.45);
  ctx.quadraticCurveTo(cx + lipW * 0.42, ly - lipH * 0.92, cx + lipW, ly);
  ctx.quadraticCurveTo(cx, ly + (exp === 'smile' ? 2.2 : 0.8), cx - lipW, ly);
  ctx.fill();

  // Lower lip
  ctx.fillStyle = '#cf7a7e';
  ctx.beginPath();
  ctx.moveTo(cx - lipW * 0.92, ly + 0.5);
  ctx.quadraticCurveTo(cx, ly + lipH * 1.45, cx + lipW * 0.92, ly + 0.5);
  ctx.quadraticCurveTo(cx, ly + 1.8, cx - lipW * 0.92, ly + 0.5);
  ctx.fill();

  // Soft lip parting line & gloss highlight
  ctx.strokeStyle = 'rgba(115, 45, 50, 0.55)';
  ctx.lineWidth = exp === 'surprise' ? 2.8 : 1.3;
  ctx.beginPath();
  ctx.moveTo(cx - lipW * 0.88, ly + 0.5);
  ctx.quadraticCurveTo(cx, ly + (exp === 'smile' ? 2.8 : 1.0), cx + lipW * 0.88, ly + 0.5);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 232, 232, 0.36)';
  ctx.beginPath();
  ctx.ellipse(cx, ly + lipH * 0.65, lipW * 0.36, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Reusable 3D head accessory builder (used by both built-in mannequin & custom GLB/VRM models).
 */
export function createHatMesh(hatId, { outfitMat, furMat, accentMat }) {
  const grp = new THREE.Group();
  grp.name = `hat_${hatId}`;
  if (hatId === 'santaHat') {
    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.024, 14, 32), furMat);
    brim.rotation.x = Math.PI / 2 - 0.16;
    brim.position.set(0, 0.088, -0.008);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.27, 28), outfitMat);
    cone.position.set(0.024, 0.21, -0.04);
    cone.rotation.z = -0.26;
    cone.rotation.x = -0.18;
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.032, 18, 16), furMat);
    pom.position.set(0.075, 0.32, -0.072);
    grp.add(brim, cone, pom);
  } else if (hatId === 'beret') {
    const beret = new THREE.Mesh(new THREE.SphereGeometry(0.125, 28, 18), outfitMat);
    beret.scale.set(1.14, 0.38, 1.08);
    beret.position.set(0.024, 0.108, -0.008);
    beret.rotation.z = -0.22;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.028, 10), outfitMat);
    stem.position.set(0.042, 0.155, -0.008);
    grp.add(beret, stem);
  } else if (hatId === 'ribbon') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.009, 10, 32, Math.PI), outfitMat);
    band.position.set(0, 0.015, 0.006);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 12), outfitMat);
    knot.position.set(0.062, 0.112, 0.028);
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), outfitMat);
      wing.scale.set(1.3, 0.65, 0.45);
      wing.position.set(0.062 + s * 0.036, 0.118, 0.028);
      wing.rotation.z = s * 0.2;
      grp.add(wing);
    }
    grp.add(band, knot);
  } else if (hatId === 'tiara') {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.006, 10, 32, Math.PI * 0.8), accentMat);
    arc.rotation.x = Math.PI / 2 - 0.35;
    arc.rotation.z = Math.PI * 0.1;
    arc.position.set(0, 0.102, 0.022);
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.018, 0),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, clearcoat: 1 })
    );
    gem.position.set(0, 0.136, 0.078);
    grp.add(arc, gem);
  }
  return grp;
}

/**
 * Reusable 3D hand prop builder (used by both built-in mannequin & custom GLB/VRM models).
 */
export function createPropMesh(propId, { accentMat }) {
  const grp = new THREE.Group();
  grp.name = `prop_${propId}`;
  if (propId === 'gift') {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.13, 0.15),
      new THREE.MeshStandardMaterial({ color: 0xc82838, roughness: 0.45 })
    );
    const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.156, 0.136, 0.026), accentMat);
    const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.136, 0.156), accentMat);
    box.position.set(0.02, -0.07, 0.04);
    rib1.position.copy(box.position);
    rib2.position.copy(box.position);
    grp.add(box, rib1, rib2);
  } else if (propId === 'bag') {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.12, 0.055),
      new THREE.MeshPhysicalMaterial({ color: 0x262228, roughness: 0.25, clearcoat: 0.6 })
    );
    body.position.set(0, -0.10, 0.02);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.007, 8, 20, Math.PI), accentMat);
    handle.position.set(0, -0.04, 0.02);
    grp.add(body, handle);
  } else if (propId === 'wand') {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.40, 10), accentMat);
    stick.position.set(0, 0.11, 0.04);
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.048, 0),
      new THREE.MeshPhysicalMaterial({ color: 0xfff5d6, emissive: 0xffd27a, emissiveIntensity: 0.45, roughness: 0.1 })
    );
    star.position.set(0, 0.32, 0.04);
    grp.add(stick, star);
  }
  return grp;
}

/**
 * Reusable 3D outfit builder (used by both built-in mannequin & uploaded GLB/VRM models).
 * Built in torso-local coordinates (waist ~ y=0.14, bust ~ y=0.33, shoulders ~ y=0.45, hip ~ y=0.0).
 */
export function createOutfitMesh(outfitId, { outfitMat, furMat, accentMat, shoeMat }) {
  const group = new THREE.Group();
  group.name = `outfit_${outfitId}`;
  let activeSkirtMesh = null;

  if (outfitId === 'bodysuit') {
    const suitGeo = makeLoftedGeometry([
      { y: -0.06, rx: 0.118, zFront: 0.075, zBack: 0.085, glute: 0.015 },
      { y: -0.01, rx: 0.149, zFront: 0.091, zBack: 0.107, glute: 0.023 },
      { y: 0.06,  rx: 0.139, zFront: 0.087, zBack: 0.097, glute: 0.011 },
      { y: 0.14,  rx: 0.107, zFront: 0.077, zBack: 0.075, zOffset: 0.004 },
      { y: 0.23,  rx: 0.121, zFront: 0.087, zBack: 0.081, zOffset: 0.004 },
      { y: 0.32,  rx: 0.137, zFront: 0.105, zBack: 0.091, bust: 0.033 },
      { y: 0.39,  rx: 0.146, zFront: 0.094, zBack: 0.088, bust: 0.014 },
      { y: 0.44,  rx: 0.132, zFront: 0.074, zBack: 0.076 },
    ], 48);
    const suit = new THREE.Mesh(suitGeo, outfitMat);
    suit.castShadow = true;
    group.add(suit);
    for (const s of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.0045, 8, 24, Math.PI), outfitMat);
      strap.rotation.y = Math.PI / 2;
      strap.position.set(s * 0.096, 0.435, 0.0);
      group.add(strap);
    }
    return { group, activeSkirtMesh };
  }

  if (outfitId === 'chiffon') {
    const blouseGeo = makeLoftedGeometry([
      { y: 0.06,  rx: 0.132, zFront: 0.095, zBack: 0.096 },
      { y: 0.13,  rx: 0.168, zFront: 0.118, zBack: 0.112 },
      { y: 0.24,  rx: 0.162, zFront: 0.116, zBack: 0.104 },
      { y: 0.36,  rx: 0.164, zFront: 0.114, zBack: 0.102 },
      { y: 0.45,  rx: 0.168, zFront: 0.088, zBack: 0.088 },
      { y: 0.485, rx: 0.098, zFront: 0.068, zBack: 0.068 },
    ], 56);
    const bp = blouseGeo.attributes.position;
    for (let i = 0; i < bp.count; i++) {
      const x = bp.getX(i);
      const y = bp.getY(i);
      const z = bp.getZ(i);
      const ang = Math.atan2(x, z);
      const r = Math.hypot(x, z);
      const dr = Math.sin(ang * 22) * 0.0055 * (1 - Math.abs(y - 0.26) / 0.28);
      bp.setX(i, Math.sin(ang) * (r + dr));
      bp.setZ(i, Math.cos(ang) * (r + dr));
    }
    blouseGeo.computeVertexNormals();
    const blouse = new THREE.Mesh(blouseGeo, outfitMat);
    blouse.castShadow = true;
    group.add(blouse);

    const tieCord = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.09, 8), outfitMat);
    tieCord.position.set(0, 0.43, 0.095);
    group.add(tieCord);

    const waistBand = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.018, 12, 36), outfitMat);
    waistBand.rotation.x = Math.PI / 2;
    waistBand.scale.set(1.06, 0.78, 1.0);
    waistBand.position.y = 0.07;
    group.add(waistBand);

    const skirtGeo = makeLathe([
      [0.245, -0.22],
      [0.215, -0.14],
      [0.168, -0.04],
      [0.128, 0.06],
    ], 64);
    const sp = skirtGeo.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      const x = sp.getX(i);
      let y = sp.getY(i);
      const z = sp.getZ(i);
      const ang = Math.atan2(x, z);
      const r = Math.hypot(x, z);
      const w = THREE.MathUtils.clamp((0.06 - y) / 0.28, 0, 1);
      const ruffle = Math.sin(ang * 16) * 0.020 * w + Math.cos(ang * 8) * 0.008 * w;
      if (ang > 0.35 && ang < 1.25 && w > 0.5) {
        y -= Math.sin(((ang - 0.35) / 0.9) * Math.PI) * 0.14 * w;
      }
      sp.setXYZ(i, Math.sin(ang) * (r + ruffle), y, Math.cos(ang) * (r + ruffle));
    }
    skirtGeo.computeVertexNormals();
    activeSkirtMesh = new THREE.Mesh(skirtGeo, outfitMat);
    activeSkirtMesh.scale.set(1.0, 1.0, 0.84);
    activeSkirtMesh.castShadow = true;
    group.add(activeSkirtMesh);
    return { group, activeSkirtMesh };
  }

  if (outfitId === 'floral') {
    const corsetGeo = makeLoftedGeometry([
      { y: 0.04,  rx: 0.124, zFront: 0.086, zBack: 0.088 },
      { y: 0.14,  rx: 0.108, zFront: 0.080, zBack: 0.078 },
      { y: 0.24,  rx: 0.122, zFront: 0.090, zBack: 0.084 },
      { y: 0.32,  rx: 0.138, zFront: 0.108, zBack: 0.090, bust: 0.034 },
      { y: 0.37,  rx: 0.134, zFront: 0.096, zBack: 0.084, bust: 0.018 },
    ], 48);
    const corset = new THREE.Mesh(corsetGeo, outfitMat);
    corset.castShadow = true;
    group.add(corset);

    for (const s of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.004, 8, 24, Math.PI), outfitMat);
      strap.rotation.y = Math.PI / 2;
      strap.position.set(s * 0.095, 0.41, 0.0);
      group.add(strap);
    }

    const fSkirtGeo = makeLathe([
      [0.31, -0.32],
      [0.24, -0.16],
      [0.165, -0.03],
      [0.120, 0.05],
    ], 56);
    const fp = fSkirtGeo.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      const x = fp.getX(i);
      const y = fp.getY(i);
      const z = fp.getZ(i);
      const ang = Math.atan2(x, z);
      const r = Math.hypot(x, z);
      const w = THREE.MathUtils.clamp((0.05 - y) / 0.36, 0, 1);
      const wave = Math.sin(ang * 12) * 0.018 * w;
      fp.setX(i, Math.sin(ang) * (r + wave));
      fp.setZ(i, Math.cos(ang) * (r + wave));
    }
    fSkirtGeo.computeVertexNormals();
    activeSkirtMesh = new THREE.Mesh(fSkirtGeo, outfitMat);
    activeSkirtMesh.scale.set(1.0, 1.0, 0.86);
    activeSkirtMesh.castShadow = true;
    group.add(activeSkirtMesh);
    return { group, activeSkirtMesh };
  }

  // Tailored bodice + skirt for santa / coat / party / tweed / knit / blossom
  const bodiceGeo = makeLoftedGeometry([
    { y: 0.04,  rx: 0.126, zFront: 0.088, zBack: 0.090 },
    { y: 0.14,  rx: 0.112, zFront: 0.082, zBack: 0.080 },
    { y: 0.24,  rx: 0.126, zFront: 0.092, zBack: 0.086 },
    { y: 0.33,  rx: 0.142, zFront: 0.110, zBack: 0.094, bust: 0.032 },
    { y: 0.42,  rx: 0.150, zFront: 0.094, zBack: 0.090 },
    { y: 0.465, rx: 0.132, zFront: 0.076, zBack: 0.078 },
  ], 44);
  const bodice = new THREE.Mesh(bodiceGeo, outfitMat);
  bodice.castShadow = true;
  group.add(bodice);

  let skirtPts;
  if (outfitId === 'party') {
    skirtPts = [
      [0.42, -0.78],
      [0.34, -0.46],
      [0.23, -0.18],
      [0.124, 0.05],
    ];
  } else if (outfitId === 'coat') {
    skirtPts = [
      [0.27, -0.44],
      [0.22, -0.22],
      [0.16, -0.05],
      [0.124, 0.05],
    ];
  } else if (outfitId === 'tweed') {
    skirtPts = [
      [0.20, -0.26],
      [0.188, -0.12],
      [0.155, -0.02],
      [0.122, 0.05],
    ];
  } else {
    skirtPts = [
      [0.32, -0.34],
      [0.25, -0.16],
      [0.17, -0.02],
      [0.122, 0.05],
    ];
  }
  const skirtGeo = makeLathe(skirtPts, 48);
  const pos = skirtGeo.attributes.position;
  const pleatDepth = outfitId === 'knit' || outfitId === 'blossom' ? 0.018 : outfitId === 'santa' ? 0.012 : 0.006;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ang = Math.atan2(x, z);
    const r = Math.hypot(x, z);
    const w = THREE.MathUtils.clamp((0.05 - y) / 0.40, 0, 1);
    const wave = Math.sin(ang * 14) * pleatDepth * w;
    const nr = r + wave;
    pos.setX(i, Math.sin(ang) * nr);
    pos.setZ(i, Math.cos(ang) * nr);
  }
  skirtGeo.computeVertexNormals();

  activeSkirtMesh = new THREE.Mesh(skirtGeo, outfitMat);
  activeSkirtMesh.scale.set(1.0, 1.0, 0.85);
  activeSkirtMesh.castShadow = true;
  group.add(activeSkirtMesh);

  if (outfitId === 'santa') {
    const hemFur = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.024, 12, 48), furMat);
    hemFur.rotation.x = Math.PI / 2;
    hemFur.scale.set(1.0, 0.85, 1.0);
    hemFur.position.y = -0.34;
    const collarFur = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 12, 32), furMat);
    collarFur.rotation.x = Math.PI / 2;
    collarFur.position.set(0, 0.46, 0.01);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.120, 0.040, 32), shoeMat);
    belt.scale.set(1.02, 1.0, 0.78);
    belt.position.y = 0.10;
    const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.005, 8, 4), accentMat);
    buckle.rotation.z = Math.PI / 4;
    buckle.position.set(0, 0.10, 0.098);
    group.add(hemFur, collarFur, belt, buckle);
  } else if (outfitId === 'coat' || outfitId === 'tweed') {
    for (let row = 0; row < 3; row++) {
      for (const s of [-1, 1]) {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.010, 12, 10), accentMat);
        btn.position.set(s * 0.032, 0.16 + row * 0.085, 0.104);
        group.add(btn);
      }
    }
  } else if (outfitId === 'party' || outfitId === 'blossom') {
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.014, 10, 32), accentMat);
    sash.rotation.x = Math.PI / 2;
    sash.scale.set(1.02, 0.78, 1.0);
    sash.position.y = 0.10;
    group.add(sash);
  }

  return { group, activeSkirtMesh };
}

export function createFashionDoll() {
  const root = new THREE.Group();
  root.name = 'dollRoot';

  // Turntable studio pedestal
  const standGroup = new THREE.Group();
  const baseMat = new THREE.MeshPhysicalMaterial({
    color: 0xebe6df,
    roughness: 0.25,
    metalness: 0.05,
    clearcoat: 0.5,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xd4b67c,
    roughness: 0.28,
    metalness: 0.82,
  });
  const standTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.09, 48), baseMat);
  standTop.position.y = -0.045;
  standTop.receiveShadow = true;
  const standRim = new THREE.Mesh(new THREE.TorusGeometry(0.565, 0.012, 12, 64), rimMat);
  standRim.rotation.x = Math.PI / 2;
  standRim.position.y = 0.0;
  standGroup.add(standTop, standRim);
  root.add(standGroup);

  // Shared materials
  let currentSkinHex = '#f1d4c4';
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(currentSkinHex),
    roughness: 0.44,
    metalness: 0.0,
    sheen: 0.22,
    sheenColor: new THREE.Color('#ffd8c8'),
  });

  // Dedicated face texture canvas + material
  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 512;
  faceCanvas.height = 512;
  const faceCtx = faceCanvas.getContext('2d');
  paintFaceCanvas(faceCtx, 512, 512, currentSkinHex, 'smile');
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  const headMat = new THREE.MeshPhysicalMaterial({
    map: faceTex,
    roughness: 0.40,
    metalness: 0.0,
    sheen: 0.24,
    sheenColor: new THREE.Color('#ffe0d2'),
  });

  const legwearMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2a2a32'),
    roughness: 0.36,
    metalness: 0.04,
    sheen: 0.55,
    sheenColor: new THREE.Color('#d8d4de'),
  });
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#181920'),
    roughness: 0.32,
    metalness: 0.06,
    clearcoat: 0.42,
    clearcoatRoughness: 0.28,
  });
  const fabricTextures = {
    velvet: makeFabricTexture('velvet'),
    silk: makeFabricTexture('silk'),
    tweed: makeFabricTexture('tweed'),
    knit: makeFabricTexture('knit'),
  };
  const outfitMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c8ccd4'),
    roughness: 0.36,
    metalness: 0.02,
    sheen: 0.72,
    sheenRoughness: 0.48,
    sheenColor: new THREE.Color('#eef1f6'),
    map: fabricTextures.silk,
    side: THREE.DoubleSide,
  });
  const furMat = new THREE.MeshStandardMaterial({
    color: 0xf8f6f2,
    roughness: 0.92,
    metalness: 0.0,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xd9b870,
    roughness: 0.24,
    metalness: 0.85,
  });
  const shoeMat = new THREE.MeshPhysicalMaterial({
    color: 0xc99c8e,
    roughness: 0.32,
    clearcoat: 0.55,
  });

  // ===== ARTICULATED 8-HEAD FASHION MANNEQUIN RIG =====
  const rig = new THREE.Group();
  root.add(rig);

  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.95, 0);
  rig.add(pelvis);

  const torso = new THREE.Group();
  torso.position.set(0, 0.02, 0);
  pelvis.add(torso);

  // Anatomically contoured realistic 8-head torso (hips -> hourglass waist -> ribcage -> bust -> shoulders)
  const torsoGeo = makeLoftedGeometry([
    { y: -0.07, rx: 0.115, zFront: 0.072, zBack: 0.082, glute: 0.014 },
    { y: -0.01, rx: 0.146, zFront: 0.088, zBack: 0.104, glute: 0.022 },
    { y: 0.06, rx: 0.136, zFront: 0.084, zBack: 0.094, glute: 0.010 },
    { y: 0.14, rx: 0.104, zFront: 0.074, zBack: 0.072, zOffset: 0.004 }, // slender waist
    { y: 0.23, rx: 0.118, zFront: 0.084, zBack: 0.078, zOffset: 0.004 }, // lower ribcage
    { y: 0.32, rx: 0.134, zFront: 0.102, zBack: 0.088, bust: 0.032 },   // sculpted bust
    { y: 0.39, rx: 0.144, zFront: 0.092, zBack: 0.086, bust: 0.014 },   // upper chest
    { y: 0.45, rx: 0.162, zFront: 0.072, zBack: 0.076 },                 // collarbone / shoulders
    { y: 0.495, rx: 0.088, zFront: 0.056, zBack: 0.060 },                 // trapezius taper
    { y: 0.525, rx: 0.044, zFront: 0.042, zBack: 0.044 },                 // neck base
  ], 48);
  const torsoMesh = new THREE.Mesh(torsoGeo, skinMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torso.add(torsoMesh);

  // Slender neck & sculpted 8-head oval head
  const neck = new THREE.Group();
  neck.position.set(0, 0.51, 0);
  torso.add(neck);

  const neckMesh = new THREE.Mesh(
    makeLathe([
      [0.045, 0.0],
      [0.038, 0.045],
      [0.037, 0.088],
      [0.041, 0.115],
    ], 24),
    skinMat
  );
  neckMesh.castShadow = true;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.175, 0.008);
  neck.add(head);

  // Sculpted realistic oval head with tapered jawline & chin (height ~0.21m = 8-head ratio)
  const skullGeo = new THREE.SphereGeometry(0.105, 48, 36);
  const sp = skullGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    let x = sp.getX(i);
    let y = sp.getY(i);
    let z = sp.getZ(i);
    // Elongate vertically into oval
    y *= 1.16;
    x *= 0.86;
    z *= 0.96;
    // Taper jawline and chin smoothly on lower half
    if (y < 0) {
      const t = Math.min(1, -y / 0.12);
      x *= 1.0 - t * 0.34;
      if (z > 0) z *= 1.0 - t * 0.14;
      else z *= 1.0 - t * 0.28;
    }
    // Subtle nose ridge protrusion on front center
    if (z > 0.06 && Math.abs(x) < 0.018 && y > -0.032 && y < 0.022) {
      const nx = 1 - Math.abs(x) / 0.018;
      const ny = 1 - Math.abs(y + 0.006) / 0.028;
      z += 0.011 * nx * ny;
    }
    sp.setXYZ(i, x, y, z);
  }
  skullGeo.computeVertexNormals();
  // Rotate sphere so UV u=0.5 faces +Z
  skullGeo.rotateY(-Math.PI / 2);

  const skull = new THREE.Mesh(skullGeo, headMat);
  skull.castShadow = true;
  skull.receiveShadow = true;
  head.add(skull);

  // Subtle sculpted ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), skinMat);
    ear.scale.set(0.42, 1.35, 0.72);
    ear.position.set(s * 0.084, -0.008, -0.008);
    head.add(ear);
  }

  // ===== 6 HAIRSTYLES (including sleek center-part low ponytail) =====
  const hairContainer = new THREE.Group();
  head.add(hairContainer);

  function buildHair(styleId) {
    while (hairContainer.children.length) hairContainer.remove(hairContainer.children[0]);

    // Sleek fitted hair cap
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.106, 36, 26, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    cap.scale.set(0.90, 1.18, 1.02);
    cap.position.set(0, 0.006, -0.004);
    cap.castShadow = true;
    hairContainer.add(cap);

    // Center-parted framing strands
    for (const s of [-1, 1]) {
      const sideSweep = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.09, 8, 16), hairMat);
      sideSweep.position.set(s * 0.068, 0.032, 0.056);
      sideSweep.rotation.z = s * 0.42;
      sideSweep.rotation.x = -0.22;
      hairContainer.add(sideSweep);
    }

    if (styleId === 'ponytail') {
      // Sleek editorial low ponytail tucked behind neck (like reference)
      const backWrap = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 18), hairMat);
      backWrap.scale.set(0.88, 1.05, 0.65);
      backWrap.position.set(0, -0.015, -0.048);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 18), hairMat);
      tie.rotation.x = Math.PI / 2;
      tie.position.set(0, -0.088, -0.072);
      const tail = new THREE.Mesh(
        makeLathe([
          [0.012, -0.34],
          [0.032, -0.22],
          [0.036, -0.10],
          [0.022, 0.0],
        ], 20),
        hairMat
      );
      tail.position.set(0, -0.088, -0.075);
      tail.rotation.x = 0.08;
      tail.castShadow = true;
      hairContainer.add(backWrap, tie, tail);
    } else if (styleId === 'long' || styleId === 'wave') {
      const backLen = styleId === 'wave' ? 0.48 : 0.56;
      const backHair = new THREE.Mesh(
        new THREE.CylinderGeometry(0.092, styleId === 'wave' ? 0.145 : 0.118, backLen, 28, 8, false),
        hairMat
      );
      backHair.scale.set(1.0, 1.0, 0.46);
      backHair.position.set(0, -backLen * 0.44, -0.058);
      backHair.castShadow = true;
      hairContainer.add(backHair);
    } else if (styleId === 'twin') {
      for (const s of [-1, 1]) {
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.46, 20), hairMat);
        tail.rotation.x = Math.PI;
        tail.rotation.z = s * 0.22;
        tail.position.set(s * 0.135, -0.16, -0.042);
        hairContainer.add(tail);
      }
    } else if (styleId === 'bob') {
      const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.108, 0.18, 28), hairMat);
      bob.scale.set(0.96, 1.0, 0.86);
      bob.position.set(0, -0.052, -0.016);
      hairContainer.add(bob);
    } else if (styleId === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.058, 22, 18), hairMat);
      bun.position.set(0, 0.125, -0.055);
      hairContainer.add(bun);
    }
  }

  // ===== 5 HEAD ACCESSORIES =====
  const hatContainer = new THREE.Group();
  head.add(hatContainer);

  function buildHat(hatId) {
    while (hatContainer.children.length) hatContainer.remove(hatContainer.children[0]);
    if (hatId && hatId !== 'none') {
      hatContainer.add(createHatMesh(hatId, { outfitMat, furMat, accentMat }));
    }
  }

  // ===== ARTICULATED REALISTIC ARMS & HANDS =====
  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.162, 0.445, -0.004);
    torso.add(shoulder);

    // Deltoid cap
    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.036, 18, 14), skinMat);
    deltoid.scale.set(0.95, 1.05, 0.92);
    shoulder.add(deltoid);

    // Tapered upper arm
    const upper = new THREE.Mesh(
      makeLathe([
        [0.026, -0.26],
        [0.029, -0.15],
        [0.034, -0.04],
        [0.035, 0.0],
      ], 20),
      skinMat
    );
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.26;
    shoulder.add(elbow);

    // Tapered forearm
    const lower = new THREE.Mesh(
      makeLathe([
        [0.018, -0.24],
        [0.022, -0.15],
        [0.027, -0.04],
        [0.026, 0.0],
      ], 20),
      skinMat
    );
    lower.castShadow = true;
    elbow.add(lower);

    const hand = new THREE.Group();
    hand.position.y = -0.245;
    elbow.add(hand);

    // Sculpted palm + slender fingers
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.056, 0.016), skinMat);
    palm.position.y = -0.028;
    hand.add(palm);

    for (let f = 0; f < 4; f++) {
      const fLen = f === 1 || f === 2 ? 0.048 : 0.040;
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.0042, fLen, 4, 8), skinMat);
      finger.position.set((f - 1.5) * 0.009, -0.056 - fLen * 0.45, 0.002);
      finger.rotation.z = side * (0.04 - f * 0.015);
      hand.add(finger);
    }
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0048, 0.028, 4, 8), skinMat);
    thumb.position.set(-side * 0.021, -0.032, 0.008);
    thumb.rotation.z = -side * 0.55;
    hand.add(thumb);

    // Standard sleeve + fur cuff
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.046, 0.24, 20), outfitMat);
    sleeve.position.y = -0.12;
    shoulder.add(sleeve);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.013, 10, 20), furMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.23;
    shoulder.add(cuff);

    // Billowing chiffon blouse sleeves (upper + lower gathered bell sleeve)
    const chiffonUpper = new THREE.Mesh(
      makeLathe([
        [0.056, -0.26],
        [0.062, -0.14],
        [0.052, -0.04],
        [0.038, 0.02],
      ], 24),
      outfitMat
    );
    chiffonUpper.castShadow = true;
    shoulder.add(chiffonUpper);

    const chiffonLower = new THREE.Mesh(
      makeLathe([
        [0.026, -0.24],
        [0.068, -0.19],
        [0.072, -0.10],
        [0.056, 0.0],
      ], 24),
      outfitMat
    );
    chiffonLower.castShadow = true;
    elbow.add(chiffonLower);

    return { shoulder, elbow, hand, sleeve, cuff, chiffonUpper, chiffonLower };
  }

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // ===== 4 HAND PROPS (attached to right hand) =====
  const propContainer = new THREE.Group();
  armR.hand.add(propContainer);

  function buildProp(propId) {
    while (propContainer.children.length) propContainer.remove(propContainer.children[0]);
    if (propId && propId !== 'none') {
      propContainer.add(createPropMesh(propId, { accentMat }));
    }
  }

  // ===== ARTICULATED SLENDER 8-HEAD LEGS + RIBBON FLATS =====
  const legMeshes = [];
  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.078, 0, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(
      makeLathe([
        [0.043, -0.45],
        [0.050, -0.34],
        [0.062, -0.18],
        [0.070, -0.04],
        [0.068, 0.01],
      ], 28),
      legwearMat
    );
    thigh.scale.set(0.95, 1.0, 1.04);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.45;
    hip.add(knee);

    const calf = new THREE.Mesh(
      makeLathe([
        [0.026, -0.44],
        [0.032, -0.32],
        [0.045, -0.18],
        [0.046, -0.08],
        [0.042, 0.0],
      ], 28),
      legwearMat
    );
    calf.scale.set(0.94, 1.0, 1.04);
    calf.castShadow = true;
    knee.add(calf);

    const foot = new THREE.Group();
    foot.position.y = -0.45;
    knee.add(foot);

    // Elegant pointed-toe ribbon ballet flat (like reference)
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.095, 8, 16), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(0.92, 1.0, 0.72);
    shoe.position.set(0, -0.028, 0.042);
    shoe.castShadow = true;

    const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.011, 0.032, 10), shoeMat);
    heel.position.set(0, -0.036, -0.018);

    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 6, 12), shoeMat);
    bow.position.set(0, -0.008, 0.068);
    bow.rotation.x = Math.PI / 3;

    foot.add(shoe, heel, bow);

    legMeshes.push(thigh, calf);
    return { hip, knee, foot };
  }

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // ===== OUTFIT SYSTEM (7 High-Fashion Silhouettes) =====
  const outfitGroup = new THREE.Group();
  torso.add(outfitGroup);

  let activeSkirtMesh = null;

  function buildOutfit(outfitId) {
    while (outfitGroup.children.length) outfitGroup.remove(outfitGroup.children[0]);
    activeSkirtMesh = null;

    const isChiffon = outfitId === 'chiffon';
    const isBodysuit = outfitId === 'bodysuit';
    const isFloral = outfitId === 'floral';
    const showFur = outfitId === 'santa' || outfitId === 'coat';
    armL.cuff.visible = showFur;
    armR.cuff.visible = showFur;
    armL.sleeve.visible = !isChiffon && !isBodysuit && !isFloral && outfitId !== 'party' && outfitId !== 'blossom';
    armR.sleeve.visible = !isChiffon && !isBodysuit && !isFloral && outfitId !== 'party' && outfitId !== 'blossom';
    armL.chiffonUpper.visible = isChiffon;
    armL.chiffonLower.visible = isChiffon;
    armR.chiffonUpper.visible = isChiffon;
    armR.chiffonLower.visible = isChiffon;

    shoeMat.color.set(isChiffon || isFloral || outfitId === 'blossom' ? 0xc99c8e : 0x221b20);

    const built = createOutfitMesh(outfitId, { outfitMat, furMat, accentMat, shoeMat });
    outfitGroup.add(built.group);
    activeSkirtMesh = built.activeSkirtMesh;
  }

  // ===== STYLING API =====
  let expression = 'smile';

  function refreshFace() {
    paintFaceCanvas(faceCtx, 512, 512, currentSkinHex, expression);
    faceTex.needsUpdate = true;
  }

  function setSkinTone(hex) {
    currentSkinHex = hex;
    skinMat.color.set(hex);
    refreshFace();
  }
  function setHairColor(hex) {
    hairMat.color.set(hex);
  }
  function setOutfitColor(hex) {
    outfitMat.color.set(hex);
    const col = new THREE.Color(hex);
    outfitMat.sheenColor.copy(col).lerp(new THREE.Color('#ffffff'), 0.45);
  }
  let customTex = null;
  function setCustomTexture(tex) {
    customTex = tex;
    outfitMat.map = tex;
    outfitMat.color.set('#ffffff');
    outfitMat.needsUpdate = true;
  }
  function clearCustomTexture(finish = 'silk', colorHex = '#c8ccd4') {
    customTex = null;
    outfitMat.map = fabricTextures[finish] || fabricTextures.silk;
    outfitMat.color.set(colorHex);
    outfitMat.needsUpdate = true;
  }

  function setFabricFinish(finish) {
    if (!customTex) {
      outfitMat.map = fabricTextures[finish] || fabricTextures.silk;
    }
    if (finish === 'velvet') {
      outfitMat.roughness = 0.78;
      outfitMat.sheen = 0.95;
      outfitMat.clearcoat = 0.0;
    } else if (finish === 'silk') {
      outfitMat.roughness = 0.30;
      outfitMat.sheen = 0.70;
      outfitMat.clearcoat = 0.48;
    } else if (finish === 'tweed') {
      outfitMat.roughness = 0.86;
      outfitMat.sheen = 0.25;
      outfitMat.clearcoat = 0.0;
    } else {
      outfitMat.roughness = 0.82;
      outfitMat.sheen = 0.35;
      outfitMat.clearcoat = 0.0;
    }
    outfitMat.needsUpdate = true;
  }
  function setTights(mode) {
    if (mode === 'bare') {
      legMeshes.forEach((m) => (m.material = skinMat));
    } else if (mode === 'nude') {
      legMeshes.forEach((m) => (m.material = legwearMat));
      const skinCol = skinMat.color.clone();
      legwearMat.color.copy(skinCol).lerp(new THREE.Color('#e8c7b8'), 0.25);
      legwearMat.roughness = 0.22;
      legwearMat.sheen = 0.82;
      legwearMat.sheenColor.set('#fff0e8');
      legwearMat.needsUpdate = true;
    } else {
      legMeshes.forEach((m) => (m.material = legwearMat));
      const skinCol = skinMat.color.clone();
      const tint = new THREE.Color('#191a22');
      const alpha = mode === '15d' ? 0.42 : mode === '30d' ? 0.68 : 0.92;
      legwearMat.color.copy(skinCol).lerp(tint, alpha);
      legwearMat.roughness = mode === '15d' ? 0.24 : mode === '30d' ? 0.36 : 0.62;
      legwearMat.sheen = 0.55;
      legwearMat.sheenColor.set('#d8d4de');
      legwearMat.needsUpdate = true;
    }
  }

  function setExpression(exp) {
    expression = exp;
    refreshFace();
  }

  let activePose = 'stand';
  function setPose(poseId) {
    activePose = poseId;
  }

  function update(dt, elapsed, windOn = true) {
    const breath = Math.sin(elapsed * 2.0) * 0.008;
    const sway = windOn ? Math.sin(elapsed * 1.4) * 0.022 : 0;

    // Natural runway A-pose default
    let headZ = Math.sin(elapsed * 0.85) * 0.025;
    let headY = 0;
    let torsoY = 0;
    let torsoZ = 0;
    let shLZ = -0.34, shLX = 0.03, elLX = -0.10;
    let shRZ = 0.34, shRX = 0.03, elRX = -0.10;
    let hipLX = 0, hipLZ = 0, kneeLX = 0, hipRX = 0, hipRZ = 0, kneeRX = 0;
    let pelvisOffsetY = 0;

    if (activePose === 'wave') {
      headZ = 0.10;
      shRZ = 2.25 + Math.sin(elapsed * 5.0) * 0.20;
      elRX = -0.45;
      shLZ = -0.26;
      hipRX = -0.14;
      kneeRX = 0.34;
    } else if (activePose === 'model') {
      torsoY = -0.16;
      torsoZ = 0.05;
      headY = 0.14;
      shLZ = -0.58;
      elLX = -1.10;
      hipRX = -0.28;
      hipRZ = -0.10;
      kneeRX = 0.48;
    } else if (activePose === 'heart') {
      shLZ = -1.85;
      elLX = -1.42;
      shRZ = 1.85;
      elRX = -1.42;
      headZ = -0.06;
      hipRX = -0.16;
      kneeRX = 0.42;
    } else if (activePose === 'ballet') {
      torsoY = Math.sin(elapsed * 1.2) * 0.22;
      shLZ = -2.15;
      elLX = -0.42;
      shRZ = 1.12;
      hipRX = -0.78;
      hipRZ = 0.26;
      kneeRX = 1.20;
    } else if (activePose === 'walk') {
      const w = Math.sin(elapsed * 3.4);
      hipLX = w * 0.28;
      kneeLX = Math.max(0, -w * 0.42);
      hipRX = -w * 0.28;
      kneeRX = Math.max(0, w * 0.42);
      shLX = -w * 0.20;
      shRX = w * 0.20;
    } else if (activePose === 'peace') {
      headZ = -0.10;
      shRZ = 1.95;
      elRX = -0.85;
      hipRX = -0.35;
      hipRZ = 0.10;
      kneeRX = 0.72;
    } else if (activePose === 'curtsy') {
      pelvisOffsetY = -0.09;
      hipLX = -0.42;
      kneeLX = 0.72;
      hipRX = 0.22;
      kneeRX = 0.50;
    } else if (activePose === 'jump') {
      pelvisOffsetY = 0.14 + Math.abs(Math.sin(elapsed * 3.2)) * 0.05;
      shLZ = -2.35;
      shRZ = 2.35;
      hipLX = -0.25;
      kneeLX = 1.05;
      hipRX = -0.38;
      kneeRX = 1.28;
      headZ = 0.08;
    } else if (activePose === 'flamingo') {
      shLZ = -1.15;
      shRZ = 1.15;
      elLX = -0.35;
      elRX = -0.35;
      hipRX = -0.92;
      hipRZ = 0.18;
      kneeRX = 1.42;
      headZ = -0.08;
    } else if (activePose === 'sit') {
      pelvisOffsetY = -0.26;
      torsoZ = 0.03;
      shLZ = -0.48;
      elLX = -0.78;
      shRZ = 0.48;
      elRX = -0.78;
      hipLX = -1.15;
      kneeLX = 1.25;
      hipRX = -1.05;
      hipRZ = 0.08;
      kneeRX = 1.15;
    } else if (activePose === 'kick') {
      torsoY = -0.18;
      shLZ = -1.25;
      shRZ = 1.45;
      hipLX = 0.08;
      kneeLX = 0.16;
      hipRX = -1.18;
      hipRZ = 0.10;
      kneeRX = 0.16;
    }

    const k = Math.min(1, dt * 8);
    pelvis.position.y = THREE.MathUtils.lerp(pelvis.position.y, 0.95 + pelvisOffsetY + breath, k);
    torso.rotation.y = THREE.MathUtils.lerp(torso.rotation.y, torsoY, k);
    torso.rotation.z = THREE.MathUtils.lerp(torso.rotation.z, torsoZ, k);
    head.rotation.z = THREE.MathUtils.lerp(head.rotation.z, headZ, k);
    head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, headY, k);

    armL.shoulder.rotation.z = THREE.MathUtils.lerp(armL.shoulder.rotation.z, shLZ, k);
    armL.shoulder.rotation.x = THREE.MathUtils.lerp(armL.shoulder.rotation.x, shLX, k);
    armL.elbow.rotation.x = THREE.MathUtils.lerp(armL.elbow.rotation.x, elLX, k);
    armR.shoulder.rotation.z = THREE.MathUtils.lerp(armR.shoulder.rotation.z, shRZ, k);
    armR.shoulder.rotation.x = THREE.MathUtils.lerp(armR.shoulder.rotation.x, shRX, k);
    armR.elbow.rotation.x = THREE.MathUtils.lerp(armR.elbow.rotation.x, elRX, k);

    legL.hip.rotation.x = THREE.MathUtils.lerp(legL.hip.rotation.x, hipLX, k);
    legL.hip.rotation.z = THREE.MathUtils.lerp(legL.hip.rotation.z, hipLZ, k);
    legL.knee.rotation.x = THREE.MathUtils.lerp(legL.knee.rotation.x, kneeLX, k);
    legR.hip.rotation.x = THREE.MathUtils.lerp(legR.hip.rotation.x, hipRX, k);
    legR.hip.rotation.z = THREE.MathUtils.lerp(legR.hip.rotation.z, hipRZ, k);
    legR.knee.rotation.x = THREE.MathUtils.lerp(legR.knee.rotation.x, kneeRX, k);

    if (activeSkirtMesh) {
      activeSkirtMesh.rotation.z = sway;
      activeSkirtMesh.rotation.x = Math.cos(elapsed * 1.1) * (windOn ? 0.015 : 0);
    }
    hairContainer.rotation.z = -sway * 0.5;
  }

  // Defaults: Realistic fashion mannequin in Silver Chiffon Ruffle Dress + Low Ponytail
  buildHair('ponytail');
  buildOutfit('chiffon');
  buildHat('none');
  buildProp('none');
  setTights('bare');

  return {
    root,
    rig,
    materials: { outfitMat, furMat, accentMat, shoeMat, fabricTextures },
    buildOutfit,
    buildHair,
    buildHat,
    buildProp,
    setSkinTone,
    setHairColor,
    setOutfitColor,
    setFabricFinish,
    setCustomTexture,
    clearCustomTexture,
    setTights,
    setExpression,
    setPose,
    update,
  };
}
