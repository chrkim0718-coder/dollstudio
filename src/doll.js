import * as THREE from 'three';

export const OUTFIT_PRESETS = [
  { id: 'santa', name: '산타 벨벳 드레스', defaultColor: '#b51d2d', defaultFinish: 'velvet', defaultHat: 'santaHat', defaultProp: 'gift', defaultTights: '30d' },
  { id: 'coat', name: '윈터 체크 코트', defaultColor: '#2d4558', defaultFinish: 'tweed', defaultHat: 'beret', defaultProp: 'bag', defaultTights: '60d' },
  { id: 'party', name: '로열 파티 드레스', defaultColor: '#262038', defaultFinish: 'silk', defaultHat: 'tiara', defaultProp: 'wand', defaultTights: '15d' },
  { id: 'tweed', name: '파리지앵 트위드', defaultColor: '#d9c5c9', defaultFinish: 'tweed', defaultHat: 'ribbon', defaultProp: 'bag', defaultTights: '15d' },
  { id: 'knit', name: '코지 니트 & 플리츠', defaultColor: '#c9a27e', defaultFinish: 'knit', defaultHat: 'beret', defaultProp: 'none', defaultTights: '60d' },
  { id: 'blossom', name: '블라썸 프릴 원피스', defaultColor: '#e8a9bc', defaultFinish: 'silk', defaultHat: 'ribbon', defaultProp: 'none', defaultTights: 'bare' },
];

export const FABRIC_COLORS = [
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
  { id: 'espresso', name: '에스프레소', hex: '#2c1e1a' },
  { id: 'midnight', name: '잉크 블랙', hex: '#181a22' },
  { id: 'honey', name: '허니 블론드', hex: '#d4b078' },
  { id: 'rose', name: '로즈 핑크', hex: '#d98ca4' },
  { id: 'silver', name: '실버 애쉬', hex: '#cfd4dc' },
  { id: 'lavender', name: '라벤더', hex: '#a490c4' },
  { id: 'cherry', name: '체리 와인', hex: '#7a2232' },
  { id: 'cocoa', name: '밀크 코코아', hex: '#7c5642' },
];

export const SKIN_TONES = [
  { id: 'porcelain', name: '포슬린', hex: '#f4dcd0' },
  { id: 'warm', name: '웜 아이보리', hex: '#e7bfa8' },
  { id: 'honey', name: '허니 탄', hex: '#c89574' },
  { id: 'bronze', name: '브론즈', hex: '#96684c' },
];

export const POSES = [
  { id: 'stand', name: '기본 스탠딩' },
  { id: 'wave', name: '손 흔들기' },
  { id: 'model', name: '모델 힙' },
  { id: 'heart', name: '하트 포즈' },
  { id: 'ballet', name: '발레 턴' },
  { id: 'walk', name: '윈터 워킹' },
];

function makeLathe(pts, segs = 36) {
  return new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(r, y)),
    segs
  );
}

function makeFabricTexture(kind) {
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
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f4dcd0'),
    roughness: 0.46,
    metalness: 0.0,
    sheen: 0.25,
    sheenColor: new THREE.Color('#ffd6c4'),
  });
  const legwearMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2a2a32'),
    roughness: 0.36,
    metalness: 0.04,
    sheen: 0.55,
    sheenColor: new THREE.Color('#d8d4de'),
  });
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2c1e1a'),
    roughness: 0.34,
    metalness: 0.06,
    clearcoat: 0.35,
    clearcoatRoughness: 0.3,
  });
  const fabricTextures = {
    velvet: makeFabricTexture('velvet'),
    silk: makeFabricTexture('silk'),
    tweed: makeFabricTexture('tweed'),
    knit: makeFabricTexture('knit'),
  };
  const outfitMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#b51d2d'),
    roughness: 0.72,
    metalness: 0.02,
    sheen: 0.9,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color('#ffcbd2'),
    map: fabricTextures.velvet,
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
    color: 0x221b20,
    roughness: 0.22,
    clearcoat: 0.8,
  });

  // Articulated rig
  const rig = new THREE.Group();
  root.add(rig);

  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.94, 0);
  rig.add(pelvis);

  const torso = new THREE.Group();
  torso.position.set(0, 0.04, 0);
  pelvis.add(torso);

  // Sculpted torso (waist -> chest -> shoulders)
  const torsoMesh = new THREE.Mesh(
    makeLathe([
      [0.01, -0.02],
      [0.145, 0.02],
      [0.12, 0.14],
      [0.105, 0.24],
      [0.135, 0.36],
      [0.142, 0.44],
      [0.125, 0.50],
      [0.055, 0.54],
      [0.048, 0.58],
    ]),
    skinMat
  );
  torsoMesh.scale.set(1.0, 1.0, 0.72);
  torsoMesh.castShadow = true;
  torso.add(torsoMesh);

  // Neck & Head
  const neck = new THREE.Group();
  neck.position.set(0, 0.56, 0);
  torso.add(neck);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.10, 20), skinMat);
  neckMesh.position.y = 0.04;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.17, 0.01);
  neck.add(head);

  // Stylized BJD porcelain doll head
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.145, 36, 32), skinMat);
  skull.scale.set(0.95, 1.06, 0.96);
  skull.castShadow = true;
  head.add(skull);

  // Soft cheeks blush
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xf08c98, transparent: true, opacity: 0.28 });
  for (const s of [-1, 1]) {
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.026, 20), blushMat);
    blush.position.set(s * 0.068, -0.026, 0.124);
    blush.rotation.y = s * 0.42;
    head.add(blush);
  }

  // Expressive BJD eyes with specular catchlights
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfcfbfa, roughness: 0.15 });
  const irisMat = new THREE.MeshPhysicalMaterial({ color: 0x3b2838, roughness: 0.12, clearcoat: 1.0 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x110c14 });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lashMat = new THREE.MeshBasicMaterial({ color: 0x201518 });

  const eyes = [];
  for (const s of [-1, 1]) {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(s * 0.052, 0.008, 0.126);
    eyeGrp.rotation.y = s * 0.24;

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.024, 20, 16), eyeWhiteMat);
    sclera.scale.set(1.05, 0.92, 0.45);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.017, 20, 16), irisMat);
    iris.scale.set(1.0, 1.05, 0.4);
    iris.position.z = 0.008;
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12), pupilMat);
    pupil.scale.set(1, 1, 0.4);
    pupil.position.z = 0.013;
    const glint1 = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 10, 10), catchMat);
    glint1.position.set(0.006, 0.006, 0.016);
    const glint2 = new THREE.Mesh(new THREE.SphereGeometry(0.0025, 8, 8), catchMat);
    glint2.position.set(-0.005, -0.004, 0.016);
    const lash = new THREE.Mesh(new THREE.TorusGeometry(0.023, 0.0032, 8, 20, Math.PI), lashMat);
    lash.position.set(0, 0.005, 0.008);

    eyeGrp.add(sclera, iris, pupil, glint1, glint2, lash);
    head.add(eyeGrp);
    eyes.push(eyeGrp);
  }

  // Delicate lips
  const lipMat = new THREE.MeshPhysicalMaterial({ color: 0xd86b7a, roughness: 0.28, clearcoat: 0.6 });
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0035, 8, 18, Math.PI), lipMat);
  mouth.position.set(0, -0.052, 0.132);
  mouth.rotation.z = Math.PI;
  head.add(mouth);

  // ===== 5 HAIRSTYLES =====
  const hairContainer = new THREE.Group();
  head.add(hairContainer);

  function buildHair(styleId) {
    while (hairContainer.children.length) hairContainer.remove(hairContainer.children[0]);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.156, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
    cap.scale.set(0.98, 1.07, 1.0);
    cap.position.y = 0.008;
    hairContainer.add(cap);

    // Soft side bangs
    for (const s of [-1, 1]) {
      const bang = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.11, 8, 16), hairMat);
      bang.position.set(s * 0.105, -0.01, 0.088);
      bang.rotation.z = s * 0.16;
      bang.rotation.x = -0.1;
      hairContainer.add(bang);
    }

    if (styleId === 'long' || styleId === 'wave') {
      const backLen = styleId === 'wave' ? 0.56 : 0.64;
      const backHair = new THREE.Mesh(
        new THREE.CylinderGeometry(0.142, styleId === 'wave' ? 0.21 : 0.175, backLen, 28, 8, false),
        hairMat
      );
      backHair.scale.set(1.0, 1.0, 0.52);
      backHair.position.set(0, -backLen * 0.45, -0.068);
      hairContainer.add(backHair);
    } else if (styleId === 'twin') {
      for (const s of [-1, 1]) {
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.56, 20), hairMat);
        tail.rotation.x = Math.PI;
        tail.rotation.z = s * 0.26;
        tail.position.set(s * 0.21, -0.18, -0.05);
        hairContainer.add(tail);
      }
    } else if (styleId === 'bob') {
      const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.165, 0.22, 28), hairMat);
      bob.scale.set(1.0, 1.0, 0.85);
      bob.position.set(0, -0.06, -0.025);
      hairContainer.add(bob);
    } else if (styleId === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.078, 22, 18), hairMat);
      bun.position.set(0, 0.155, -0.065);
      hairContainer.add(bun);
    }
  }

  // ===== 5 HEAD ACCESSORIES =====
  const hatContainer = new THREE.Group();
  head.add(hatContainer);

  function buildHat(hatId) {
    while (hatContainer.children.length) hatContainer.remove(hatContainer.children[0]);
    if (hatId === 'santaHat') {
      const brim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.032, 14, 32), furMat);
      brim.rotation.x = Math.PI / 2 - 0.18;
      brim.position.set(0, 0.115, -0.01);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.34, 28), outfitMat);
      cone.position.set(0.03, 0.27, -0.05);
      cone.rotation.z = -0.26;
      cone.rotation.x = -0.18;
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.042, 18, 16), furMat);
      pom.position.set(0.095, 0.41, -0.09);
      hatContainer.add(brim, cone, pom);
    } else if (hatId === 'beret') {
      const beret = new THREE.Mesh(new THREE.SphereGeometry(0.165, 28, 18), outfitMat);
      beret.scale.set(1.12, 0.42, 1.08);
      beret.position.set(0.03, 0.145, -0.01);
      beret.rotation.z = -0.22;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.035, 10), outfitMat);
      stem.position.set(0.05, 0.21, -0.01);
      hatContainer.add(beret, stem);
    } else if (hatId === 'ribbon') {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.012, 10, 32, Math.PI), outfitMat);
      band.position.set(0, 0.03, 0.01);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 12), outfitMat);
      knot.position.set(0.08, 0.155, 0.04);
      for (const s of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), outfitMat);
        wing.scale.set(1.3, 0.65, 0.45);
        wing.position.set(0.08 + s * 0.048, 0.162, 0.04);
        wing.rotation.z = s * 0.2;
        hatContainer.add(wing);
      }
      hatContainer.add(band, knot);
    } else if (hatId === 'tiara') {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.008, 10, 32, Math.PI * 0.8), accentMat);
      arc.rotation.x = Math.PI / 2 - 0.35;
      arc.rotation.z = Math.PI * 0.1;
      arc.position.set(0, 0.14, 0.03);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.024, 0), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, clearcoat: 1 }));
      gem.position.set(0, 0.185, 0.10);
      hatContainer.add(arc, gem);
    }
  }

  // ===== ARTICULATED ARMS =====
  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.165, 0.47, 0);
    torso.add(shoulder);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.21, 10, 16), skinMat);
    upper.position.y = -0.125;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.25;
    shoulder.add(elbow);

    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.030, 0.20, 10, 16), skinMat);
    lower.position.y = -0.115;
    lower.castShadow = true;
    elbow.add(lower);

    const hand = new THREE.Group();
    hand.position.y = -0.24;
    elbow.add(hand);

    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 14), skinMat);
    palm.scale.set(0.85, 1.15, 0.65);
    hand.add(palm);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.22, 18), outfitMat);
    sleeve.position.y = -0.11;
    shoulder.add(sleeve);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.015, 10, 20), furMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.21;
    shoulder.add(cuff);

    return { shoulder, elbow, hand, sleeve, cuff };
  }

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // ===== 4 HAND PROPS (attached to right hand) =====
  const propContainer = new THREE.Group();
  armR.hand.add(propContainer);

  function buildProp(propId) {
    while (propContainer.children.length) propContainer.remove(propContainer.children[0]);
    if (propId === 'gift') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.16), new THREE.MeshStandardMaterial({ color: 0xc82838, roughness: 0.45 }));
      const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.166, 0.146, 0.028), accentMat);
      const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.146, 0.166), accentMat);
      box.position.set(0.02, -0.07, 0.04);
      rib1.position.copy(box.position);
      rib2.position.copy(box.position);
      propContainer.add(box, rib1, rib2);
    } else if (propId === 'bag') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.06), new THREE.MeshPhysicalMaterial({ color: 0x262228, roughness: 0.25, clearcoat: 0.6 }));
      body.position.set(0, -0.10, 0.02);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.008, 8, 20, Math.PI), accentMat);
      handle.position.set(0, -0.04, 0.02);
      propContainer.add(body, handle);
    } else if (propId === 'wand') {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.009, 0.42, 10), accentMat);
      stick.position.set(0, 0.12, 0.04);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), new THREE.MeshPhysicalMaterial({ color: 0xfff5d6, emissive: 0xffd27a, emissiveIntensity: 0.45, roughness: 0.1 }));
      star.position.set(0, 0.34, 0.04);
      propContainer.add(stick, star);
    }
  }

  // ===== ARTICULATED LEGS + SHOES =====
  const legMeshes = [];
  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.088, 0, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(
      makeLathe([
        [0.050, -0.44],
        [0.058, -0.32],
        [0.074, -0.15],
        [0.082, 0.0],
      ]),
      legwearMat
    );
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.44;
    hip.add(knee);

    const calf = new THREE.Mesh(
      makeLathe([
        [0.032, -0.42],
        [0.044, -0.26],
        [0.054, -0.12],
        [0.048, 0.0],
      ]),
      legwearMat
    );
    calf.castShadow = true;
    knee.add(calf);

    const foot = new THREE.Group();
    foot.position.y = -0.44;
    knee.add(foot);

    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.09, 8, 16), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, -0.02, 0.035);
    const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.010, 0.055, 10), shoeMat);
    heel.position.set(0, -0.035, -0.02);
    foot.add(shoe, heel);

    legMeshes.push(thigh, calf);
    return { hip, knee, foot };
  }

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // ===== OUTFIT SYSTEM (Bodice + Skirt/Dress + Trim + Belt) =====
  const outfitGroup = new THREE.Group();
  torso.add(outfitGroup);

  let activeSkirtMesh = null;

  function buildOutfit(outfitId) {
    while (outfitGroup.children.length) outfitGroup.remove(outfitGroup.children[0]);
    activeSkirtMesh = null;

    const showFur = outfitId === 'santa' || outfitId === 'coat';
    armL.cuff.visible = showFur;
    armR.cuff.visible = showFur;
    armL.sleeve.visible = outfitId !== 'party' && outfitId !== 'blossom';
    armR.sleeve.visible = outfitId !== 'party' && outfitId !== 'blossom';

    // Bodice / Top
    const bodice = new THREE.Mesh(
      makeLathe([
        [0.115, 0.02],
        [0.112, 0.14],
        [0.145, 0.34],
        [0.152, 0.44],
        [0.132, 0.49],
      ]),
      outfitMat
    );
    bodice.scale.set(1.02, 1.0, 0.76);
    bodice.castShadow = true;
    outfitGroup.add(bodice);

    // Skirt / Dress silhouette by costume
    let skirtPts;
    if (outfitId === 'party') {
      skirtPts = [
        [0.44, -0.74],
        [0.36, -0.44],
        [0.24, -0.18],
        [0.125, 0.04],
      ];
    } else if (outfitId === 'coat') {
      skirtPts = [
        [0.29, -0.42],
        [0.23, -0.22],
        [0.165, -0.05],
        [0.125, 0.04],
      ];
    } else if (outfitId === 'tweed') {
      skirtPts = [
        [0.21, -0.28],
        [0.195, -0.14],
        [0.155, -0.02],
        [0.122, 0.04],
      ];
    } else {
      // Santa / Knit / Blossom flared A-line dress
      skirtPts = [
        [0.34, -0.36],
        [0.27, -0.18],
        [0.175, -0.03],
        [0.122, 0.04],
      ];
    }
    const skirtGeo = makeLathe(skirtPts, 48);
    // Add soft vertical pleat ripples for pleated/flared styles
    const pos = skirtGeo.attributes.position;
    const pleatDepth = outfitId === 'knit' || outfitId === 'blossom' ? 0.018 : outfitId === 'santa' ? 0.012 : 0.006;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ang = Math.atan2(x, z);
      const r = Math.hypot(x, z);
      const w = THREE.MathUtils.clamp((0.04 - y) / 0.40, 0, 1);
      const wave = Math.sin(ang * 14) * pleatDepth * w;
      const nr = r + wave;
      pos.setX(i, Math.sin(ang) * nr);
      pos.setZ(i, Math.cos(ang) * nr);
    }
    skirtGeo.computeVertexNormals();

    activeSkirtMesh = new THREE.Mesh(skirtGeo, outfitMat);
    activeSkirtMesh.scale.set(1.0, 1.0, 0.88);
    activeSkirtMesh.castShadow = true;
    outfitGroup.add(activeSkirtMesh);

    // Santa Fur Trim + Gold Belt Buckle
    if (outfitId === 'santa') {
      const hemFur = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.028, 12, 48), furMat);
      hemFur.rotation.x = Math.PI / 2;
      hemFur.scale.set(1.0, 0.88, 1.0);
      hemFur.position.y = -0.36;
      const collarFur = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.026, 12, 32), furMat);
      collarFur.rotation.x = Math.PI / 2;
      collarFur.position.set(0, 0.48, 0.01);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.126, 0.045, 32), shoeMat);
      belt.scale.set(1.02, 1.0, 0.78);
      belt.position.y = 0.05;
      const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 4), accentMat);
      buckle.rotation.z = Math.PI / 4;
      buckle.position.set(0, 0.05, 0.105);
      outfitGroup.add(hemFur, collarFur, belt, buckle);
    } else if (outfitId === 'coat' || outfitId === 'tweed') {
      // Gold double-breasted buttons
      for (let row = 0; row < 3; row++) {
        for (const s of [-1, 1]) {
          const btn = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), accentMat);
          btn.position.set(s * 0.036, 0.14 + row * 0.09, 0.108);
          outfitGroup.add(btn);
        }
      }
    } else if (outfitId === 'party' || outfitId === 'blossom') {
      // Waist satin ribbon sash
      const sash = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.016, 10, 32), accentMat);
      sash.rotation.x = Math.PI / 2;
      sash.scale.set(1.02, 0.80, 1.0);
      sash.position.y = 0.05;
      outfitGroup.add(sash);
    }
  }

  // ===== STYLING API =====
  function setSkinTone(hex) {
    skinMat.color.set(hex);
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
  function clearCustomTexture(finish = 'velvet', colorHex = '#b51d2d') {
    customTex = null;
    outfitMat.map = fabricTextures[finish] || fabricTextures.velvet;
    outfitMat.color.set(colorHex);
    outfitMat.needsUpdate = true;
  }

  function setFabricFinish(finish) {
    if (!customTex) {
      outfitMat.map = fabricTextures[finish] || fabricTextures.velvet;
    }
    if (finish === 'velvet') {
      outfitMat.roughness = 0.78;
      outfitMat.sheen = 0.95;
      outfitMat.clearcoat = 0.0;
    } else if (finish === 'silk') {
      outfitMat.roughness = 0.24;
      outfitMat.sheen = 0.65;
      outfitMat.clearcoat = 0.72;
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
    } else {
      legMeshes.forEach((m) => (m.material = legwearMat));
      const skinCol = skinMat.color.clone();
      const tint = new THREE.Color('#191a22');
      const alpha = mode === '15d' ? 0.42 : mode === '30d' ? 0.68 : 0.92;
      legwearMat.color.copy(skinCol).lerp(tint, alpha);
      legwearMat.roughness = mode === '15d' ? 0.24 : mode === '30d' ? 0.36 : 0.62;
    }
  }

  let expression = 'smile';
  function setExpression(exp) {
    expression = exp;
    if (exp === 'smile') {
      mouth.scale.set(1.0, 1.0, 1.0);
      mouth.rotation.z = Math.PI;
    } else if (exp === 'wink') {
      mouth.scale.set(1.05, 1.1, 1.0);
      mouth.rotation.z = Math.PI;
    } else if (exp === 'surprise') {
      mouth.scale.set(0.65, 1.4, 1.0);
      mouth.rotation.z = 0;
    } else {
      mouth.scale.set(0.85, 0.45, 1.0);
      mouth.rotation.z = Math.PI;
    }
  }

  let activePose = 'stand';
  function setPose(poseId) {
    activePose = poseId;
  }

  let blinkTimer = 2.6;
  function update(dt, elapsed, windOn = true) {
    // Idle breathing + blinking
    blinkTimer -= dt;
    let blinkScale = 1.0;
    if (blinkTimer < 0) {
      if (blinkTimer > -0.14) blinkScale = 0.12;
      else blinkTimer = 2.4 + Math.random() * 2.5;
    }
    eyes[0].scale.y = blinkScale;
    eyes[1].scale.y = expression === 'wink' ? 0.14 : blinkScale;

    const breath = Math.sin(elapsed * 2.1) * 0.012;
    const sway = windOn ? Math.sin(elapsed * 1.4) * 0.025 : 0;

    // Target joint angles by pose
    let headZ = Math.sin(elapsed * 0.9) * 0.04;
    let headY = 0;
    let torsoY = 0;
    let torsoZ = 0;
    let shLZ = 0.16, shLX = 0, elLX = -0.18;
    let shRZ = -0.16, shRX = 0, elRX = -0.18;
    let hipLX = 0, kneeLX = 0, hipRX = 0, kneeRX = 0;

    if (activePose === 'wave') {
      headZ = 0.12;
      shRZ = -2.35 + Math.sin(elapsed * 5.2) * 0.22;
      elRX = -0.55;
      shLZ = 0.24;
    } else if (activePose === 'model') {
      torsoY = -0.18;
      torsoZ = 0.06;
      headY = 0.16;
      shLZ = 0.55;
      elLX = -1.15;
      hipRX = -0.16;
      kneeRX = 0.24;
    } else if (activePose === 'heart') {
      shLZ = 1.85;
      elLX = -1.45;
      shRZ = -1.85;
      elRX = -1.45;
      headZ = -0.08;
    } else if (activePose === 'ballet') {
      torsoY = Math.sin(elapsed * 1.2) * 0.22;
      shLZ = 2.25;
      elLX = -0.45;
      shRZ = -1.15;
      hipRX = -0.22;
      kneeRX = 0.42;
    } else if (activePose === 'walk') {
      const w = Math.sin(elapsed * 3.4);
      hipLX = w * 0.24;
      kneeLX = Math.max(0, -w * 0.32);
      hipRX = -w * 0.24;
      kneeRX = Math.max(0, w * 0.32);
      shLX = -w * 0.22;
      shRX = w * 0.22;
    }

    const k = Math.min(1, dt * 8);
    pelvis.position.y = THREE.MathUtils.lerp(pelvis.position.y, 0.94 + breath, k);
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
    legL.knee.rotation.x = THREE.MathUtils.lerp(legL.knee.rotation.x, kneeLX, k);
    legR.hip.rotation.x = THREE.MathUtils.lerp(legR.hip.rotation.x, hipRX, k);
    legR.knee.rotation.x = THREE.MathUtils.lerp(legR.knee.rotation.x, kneeRX, k);

    if (activeSkirtMesh) {
      activeSkirtMesh.rotation.z = sway;
      activeSkirtMesh.rotation.x = Math.cos(elapsed * 1.1) * (windOn ? 0.015 : 0);
    }
    hairContainer.rotation.z = -sway * 0.6;
  }

  // Defaults
  buildHair('long');
  buildOutfit('santa');
  buildHat('santaHat');
  buildProp('gift');
  setTights('30d');

  return {
    root,
    rig,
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
