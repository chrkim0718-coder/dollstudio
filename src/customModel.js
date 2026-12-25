import * as THREE from 'three';
import { createHatMesh, createPropMesh } from './doll.js';

const TOP_RE = /(tops?|shirt|blouse|jacket|coat|cardigan|sweater|vest|hoodie|upper|dress|bodysuit|corset)/i;
const BOTTOM_RE = /(bottoms?|skirt|pant|jean|short|trouser|lower)/i;
const OUTFIT_RE = /(dress|cloth|outfit|garment|fabric|ribbon|belt|collar|scarf|knit|tweed|suit)/i;
const HAIR_RE = /(hair|bang|ponytail|braid|wig|strand)/i;
const SKIN_RE = /(skin|body|face_00|arm|hand|neck|torso|chest|ear|finger|flesh)/i;
const LEG_RE = /(leg|thigh|calf|tights|stocking|sock|pantyhose)/i;
const EYE_RE = /(eye|iris|cornea|sclera|pupil|lash|eyeline|brow|teeth|tongue|mouth|lip)/i;
const SHOE_RE = /(shoe|boot|heel|flat|sandal|sole|foot|feet|footwear|sneaker|loafer)/i;

function matchBone(rawName) {
  const n = rawName.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (n === 'hips' || n.endsWith('hips') || n === 'pelvis') return 'hips';
  if (n.includes('spine2') || n.includes('upperchest') || n.includes('chest')) return 'chest';
  if (n.includes('spine1') || n === 'spine' || n.endsWith('spine')) return 'spine';
  if (n.includes('neck')) return 'neck';
  if (n === 'head' || n.endsWith('head')) return 'head';

  const isL = /(^|[_\-.\s])l([_\-.\s]|$)|left/i.test(rawName);
  const isR = /(^|[_\-.\s])r([_\-.\s]|$)|right/i.test(rawName);

  if (n.includes('upperarm') || (n.includes('arm') && !n.includes('fore') && !n.includes('lower'))) {
    if (isL && !isR) return 'leftUpperArm';
    if (isR && !isL) return 'rightUpperArm';
  }
  if (n.includes('lowerarm') || n.includes('forearm')) {
    if (isL && !isR) return 'leftLowerArm';
    if (isR && !isL) return 'rightLowerArm';
  }
  if (n.includes('hand') && !n.includes('thumb') && !n.includes('index') && !n.includes('middle') && !n.includes('ring') && !n.includes('pinky')) {
    if (isL && !isR) return 'leftHand';
    if (isR && !isL) return 'rightHand';
  }
  if (n.includes('upperleg') || n.includes('upleg') || n.includes('thigh')) {
    if (isL && !isR) return 'leftUpperLeg';
    if (isR && !isL) return 'rightUpperLeg';
  }
  if (n.includes('lowerleg') || n.includes('calf') || n.includes('shin') || (n.includes('leg') && !n.includes('up'))) {
    if (isL && !isR) return 'leftLowerLeg';
    if (isR && !isL) return 'rightLowerLeg';
  }
  if ((n.includes('foot') || n.includes('ankle')) && !n.includes('toe')) {
    if (isL && !isR) return 'leftFoot';
    if (isR && !isL) return 'rightFoot';
  }
  return null;
}

/**
 * Full-featured controller for VRM & GLB avatars:
 * - Coordinates real 3D clothing materials (tops, bottoms, shoes) without ugly overlays
 * - Drives real VRM facial blendshapes (smile, wink, surprise, chic) + auto-blink
 * - Drives real humanoid skeleton poses (with VRM 0.x natural A-pose)
 * - Calibrates hat & hand prop anchors accurately on VRM 0.x & GLB bones
 */
export function createCustomModelController(gltfScene, sharedMats, opts = {}) {
  const isVrm0 = Boolean(opts.isVrm0);
  const vrmJson = opts.vrmJson || null;
  const wrapper = new THREE.Group();
  wrapper.name = 'customModelWrapper';

  const motionGroup = new THREE.Group();
  motionGroup.name = 'customMotionGroup';
  wrapper.add(motionGroup);

  // VRM 0.x models face -Z by default; rotate to face camera (+Z)
  if (isVrm0) {
    gltfScene.rotation.y = Math.PI;
    gltfScene.updateMatrixWorld(true);
  }

  // Normalize scale to ~1.72m height and ground on turntable (y = 0)
  const rawBox = new THREE.Box3().setFromObject(gltfScene);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const rawCenter = rawBox.getCenter(new THREE.Vector3());
  const maxH = Math.max(rawSize.y, 0.01);
  const baseScale = 1.72 / maxH;

  gltfScene.scale.setScalar(baseScale);
  gltfScene.position.set(-rawCenter.x * baseScale, -rawBox.min.y * baseScale, -rawCenter.z * baseScale);
  motionGroup.add(gltfScene);
  motionGroup.updateMatrixWorld(true);

  const normBox = new THREE.Box3().setFromObject(gltfScene);
  const normSize = normBox.getSize(new THREE.Vector3());

  // Collect materials, bones, and facial morph targets
  const groups = {
    tops: [],
    bottoms: [],
    outfit: [],
    hair: [],
    skin: [],
    legs: [],
    shoes: [],
    all: [],
  };
  const originals = new Map();
  const seenMats = new Set();
  const bones = {};
  const restRotations = new Map();
  const morphMeshes = [];
  let meshCount = 0;

  gltfScene.traverse((obj) => {
    if (obj.isBone) {
      const slot = matchBone(obj.name || '');
      if (slot && !bones[slot]) {
        bones[slot] = obj;
        restRotations.set(obj, obj.rotation.clone());
      }
    }
    if (!obj.isMesh) return;
    meshCount++;
    obj.castShadow = true;
    obj.receiveShadow = true;

    if (obj.morphTargetDictionary && obj.morphTargetInfluences) {
      morphMeshes.push(obj);
    }

    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const mBox = new THREE.Box3().setFromObject(obj);
    const mCenterY = (mBox.min.y + mBox.max.y) * 0.5;
    const relY = (mCenterY - normBox.min.y) / Math.max(normSize.y, 0.01);

    for (const mat of mats) {
      if (!mat || seenMats.has(mat)) continue;
      seenMats.add(mat);

      originals.set(mat, {
        color: mat.color ? mat.color.clone() : new THREE.Color('#ffffff'),
        map: mat.map || null,
        roughness: typeof mat.roughness === 'number' ? mat.roughness : 0.65,
        metalness: typeof mat.metalness === 'number' ? mat.metalness : 0.0,
        sheen: typeof mat.sheen === 'number' ? mat.sheen : 0.0,
        clearcoat: typeof mat.clearcoat === 'number' ? mat.clearcoat : 0.0,
        bumpMap: mat.bumpMap || null,
        bumpScale: typeof mat.bumpScale === 'number' ? mat.bumpScale : 0.0,
      });

      const label = `${obj.name || ''} ${mat.name || ''}`;
      groups.all.push(mat);

      if (EYE_RE.test(label)) {
        // Keep eyes, brows, lashes, mouth natural
      } else if (HAIR_RE.test(label)) {
        groups.hair.push(mat);
      } else if (SHOE_RE.test(label)) {
        groups.shoes.push(mat);
      } else if (LEG_RE.test(label)) {
        groups.legs.push(mat);
      } else if (TOP_RE.test(label)) {
        groups.tops.push(mat);
        groups.outfit.push(mat);
      } else if (BOTTOM_RE.test(label)) {
        groups.bottoms.push(mat);
        groups.outfit.push(mat);
      } else if (OUTFIT_RE.test(label)) {
        groups.outfit.push(mat);
      } else if (SKIN_RE.test(label)) {
        groups.skin.push(mat);
      } else if (relY > 0.35 && relY < 0.84) {
        groups.outfit.push(mat);
      }
    }
  });

  const isSingleMesh = seenMats.size <= 1;
  if (groups.outfit.length === 0) {
    groups.outfit.push(...groups.all);
  }

  // ===== CALIBRATED ACCESSORY ANCHORS =====
  const hatAnchor = new THREE.Group();
  hatAnchor.name = 'customHatAnchor';
  if (bones.head) {
    // createHatMesh already offsets headwear upward (~0.09-0.11m), so keep anchor snug on head center
    if (isVrm0) {
      hatAnchor.position.set(0, 0.042, 0.008);
      hatAnchor.rotation.y = Math.PI;
    } else {
      hatAnchor.position.set(0, 0.042, 0.008);
    }
    hatAnchor.scale.setScalar(0.95);
    bones.head.add(hatAnchor);
  } else {
    hatAnchor.position.set(0, normBox.max.y - 0.14, 0.01);
    motionGroup.add(hatAnchor);
  }

  const propAnchor = new THREE.Group();
  propAnchor.name = 'customPropAnchor';
  if (bones.rightHand) {
    if (isVrm0) {
      // Angle prop naturally outward & slightly forward from the right palm
      propAnchor.position.set(-0.075, -0.025, -0.035);
      propAnchor.rotation.set(0.28, Math.PI, -Math.PI / 2 + 0.55);
    } else {
      propAnchor.position.set(0, -0.04, 0.04);
    }
    propAnchor.scale.setScalar(0.82);
    bones.rightHand.add(propAnchor);
  } else {
    propAnchor.position.set(normSize.x * 0.32, normBox.min.y + normSize.y * 0.48, 0.06);
    motionGroup.add(propAnchor);
  }

  let activePose = 'stand';
  let activeExp = 'smile';
  let userScale = 1;
  let userOffsetY = 0;

  function setScale(s) {
    userScale = s;
    wrapper.scale.setScalar(userScale);
  }

  function setOffsetY(y) {
    userOffsetY = y;
    wrapper.position.y = userOffsetY;
  }

  function tintMaterials(mats, hex, strength = 1.0) {
    const tint = new THREE.Color(hex);
    for (const mat of mats) {
      if (!mat.color) continue;
      const orig = originals.get(mat);
      if (strength < 1.0 && orig) {
        mat.color.copy(orig.color).lerp(tint, strength);
      } else {
        mat.color.copy(tint);
      }
      mat.needsUpdate = true;
    }
  }

  function applyOutfitTheme(theme) {
    if (!theme || theme.id === 'original') {
      restoreOutfitMaterials();
      return;
    }
    const topTargets = groups.tops.length > 0 ? groups.tops : groups.outfit;
    const bottomTargets = groups.bottoms.length > 0 ? groups.bottoms : [];
    const strength = isSingleMesh ? 0.38 : 0.88;

    tintMaterials(topTargets, theme.topColor || theme.defaultColor, strength);
    if (bottomTargets.length > 0 && theme.bottomColor) {
      tintMaterials(bottomTargets, theme.bottomColor, 0.85);
    }
    if (groups.shoes.length > 0 && theme.shoeColor) {
      tintMaterials(groups.shoes, theme.shoeColor, 0.78);
    }
    if (theme.defaultFinish) {
      setFabricFinish(theme.defaultFinish);
    }
  }

  function setOutfitColor(hex) {
    const strength = isSingleMesh ? 0.38 : 0.88;
    tintMaterials(groups.outfit, hex, strength);
  }

  function setFabricFinish(finish) {
    for (const mat of groups.outfit) {
      // Only mutate PBR roughness/metalness on standard/physical materials; never inject bumpMap onto unlit VRM MeshBasicMaterial
      if (mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial) {
        if (finish === 'velvet') mat.roughness = 0.88;
        else if (finish === 'silk') mat.roughness = 0.46;
        else if (finish === 'tweed') mat.roughness = 0.94;
        else mat.roughness = 0.90;
        mat.metalness = finish === 'silk' ? 0.06 : 0.0;
        if (mat.isMeshPhysicalMaterial) mat.clearcoat = 0.0;
        mat.needsUpdate = true;
      }
    }
  }

  function setCustomTexture(tex) {
    const targets = groups.tops.length > 0 ? groups.tops : groups.outfit;
    for (const mat of targets) {
      mat.map = tex;
      if (mat.color) mat.color.set('#ffffff');
      mat.needsUpdate = true;
    }
  }

  function restoreOutfitMaterials() {
    const list = [...groups.outfit, ...groups.shoes];
    for (const mat of list) {
      const orig = originals.get(mat);
      if (!orig) continue;
      if (mat.color) mat.color.copy(orig.color);
      mat.map = orig.map;
      if (typeof mat.roughness === 'number') mat.roughness = orig.roughness;
      if (typeof mat.metalness === 'number') mat.metalness = orig.metalness;
      if (typeof mat.sheen === 'number') mat.sheen = orig.sheen;
      if (typeof mat.clearcoat === 'number') mat.clearcoat = orig.clearcoat;
      mat.bumpMap = orig.bumpMap;
      if (typeof mat.bumpScale === 'number') mat.bumpScale = orig.bumpScale;
      mat.needsUpdate = true;
    }
  }

  function restoreOriginalMaterials() {
    for (const [mat, orig] of originals.entries()) {
      if (mat.color) mat.color.copy(orig.color);
      mat.map = orig.map;
      if (typeof mat.roughness === 'number') mat.roughness = orig.roughness;
      if (typeof mat.metalness === 'number') mat.metalness = orig.metalness;
      if (typeof mat.sheen === 'number') mat.sheen = orig.sheen;
      if (typeof mat.clearcoat === 'number') mat.clearcoat = orig.clearcoat;
      mat.bumpMap = orig.bumpMap;
      if (typeof mat.bumpScale === 'number') mat.bumpScale = orig.bumpScale;
      mat.needsUpdate = true;
    }
  }

  function setHairColor(hex) {
    if (groups.hair.length === 0) return false;
    if (hex === 'original') {
      for (const mat of groups.hair) {
        const orig = originals.get(mat);
        if (orig && mat.color) mat.color.copy(orig.color);
        mat.needsUpdate = true;
      }
      return true;
    }
    const c = new THREE.Color(hex);
    for (const mat of groups.hair) {
      if (mat.color) {
        // Gentle boost so lighter pastel hair dyes stay vibrant on brown base textures
        const boosted = c.clone().multiplyScalar(1.25);
        mat.color.copy(boosted);
      }
      mat.needsUpdate = true;
    }
    return true;
  }

  function setSkinTone(hex) {
    if (groups.skin.length === 0) return false;
    const c = new THREE.Color(hex);
    for (const mat of groups.skin) {
      const orig = originals.get(mat);
      if (mat.color) {
        if (orig?.map) mat.color.copy(orig.color).lerp(c, 0.35);
        else mat.color.copy(c);
      }
      mat.needsUpdate = true;
    }
    return true;
  }

  function setTights(mode) {
    const targets = groups.legs.length > 0 ? groups.legs : groups.bottoms;
    if (targets.length === 0) return false;
    for (const mat of targets) {
      const orig = originals.get(mat);
      if (!mat.color) continue;
      if (mode === 'bare' || mode === 'nude') {
        mat.color.copy(orig ? orig.color : new THREE.Color('#ffffff'));
      } else {
        const alpha = mode === '15d' ? 0.25 : mode === '30d' ? 0.50 : 0.78;
        mat.color.copy(orig ? orig.color : new THREE.Color('#ffffff')).lerp(new THREE.Color('#191a22'), alpha);
      }
      mat.needsUpdate = true;
    }
    return true;
  }

  function buildHat(hatId) {
    while (hatAnchor.children.length) hatAnchor.remove(hatAnchor.children[0]);
    if (hatId && hatId !== 'none') {
      hatAnchor.add(createHatMesh(hatId, sharedMats));
    }
  }

  function buildProp(propId) {
    while (propAnchor.children.length) propAnchor.remove(propAnchor.children[0]);
    if (propId && propId !== 'none') {
      propAnchor.add(createPropMesh(propId, sharedMats));
    }
  }

  function setPose(poseId) {
    activePose = poseId;
  }

  function setExpression(exp) {
    activeExp = exp;
  }

  // Build exact VRM blendShapePreset -> morph target index lookup from glTF VRM metadata
  const vrmBlendMap = new Map();
  if (vrmJson?.blendShapeMaster?.blendShapeGroups) {
    for (const g of vrmJson.blendShapeMaster.blendShapeGroups) {
      const key = (g.presetName && g.presetName !== 'unknown' ? g.presetName : g.name || '').toLowerCase();
      if (key && Array.isArray(g.binds) && g.binds.length > 0) {
        vrmBlendMap.set(key, g.binds);
      }
    }
  }

  function applyVrmBlend(presetKey, strength = 1.0) {
    const binds = vrmBlendMap.get(presetKey.toLowerCase());
    if (binds && morphMeshes.length > 0) {
      for (const b of binds) {
        const weight = ((b.weight ?? 100) / 100) * strength;
        for (const mesh of morphMeshes) {
          if (b.index < mesh.morphTargetInfluences.length) {
            mesh.morphTargetInfluences[b.index] = Math.max(mesh.morphTargetInfluences[b.index], weight);
          }
        }
      }
      return true;
    }
    return false;
  }

  function setMorphByPattern(regex, value) {
    for (const mesh of morphMeshes) {
      const dict = mesh.morphTargetDictionary;
      const inf = mesh.morphTargetInfluences;
      for (const key in dict) {
        if (regex.test(key)) {
          inf[dict[key]] = value;
        }
      }
    }
  }

  function clearMorphs() {
    for (const mesh of morphMeshes) {
      const inf = mesh.morphTargetInfluences;
      for (let i = 0; i < inf.length; i++) inf[i] = 0;
    }
  }

  function lerpBone(slot, rx, ry, rz, k) {
    const b = bones[slot];
    if (!b) return;
    const rest = restRotations.get(b);
    b.rotation.x = THREE.MathUtils.lerp(b.rotation.x, rest.x + rx, k);
    b.rotation.y = THREE.MathUtils.lerp(b.rotation.y, rest.y + ry, k);
    b.rotation.z = THREE.MathUtils.lerp(b.rotation.z, rest.z + rz, k);
  }

  const hasRig = Object.keys(bones).length >= 3;
  let blinkTimer = 2.8;

  function update(dt, elapsed) {
    const k = Math.min(1, dt * 7);
    const breath = Math.sin(elapsed * 2.0) * 0.008;

    // Real VRM facial expressions + natural periodic blinking
    if (morphMeshes.length > 0) {
      blinkTimer -= dt;
      let blinkVal = 0;
      if (blinkTimer < 0) {
        if (blinkTimer > -0.14) blinkVal = 1.0;
        else blinkTimer = 2.4 + Math.random() * 2.6;
      }
      clearMorphs();
      if (activeExp === 'smile') {
        if (!applyVrmBlend('fun', 0.65)) setMorphByPattern(/Fcl_ALL_Fun$/i, 0.65);
        if (blinkVal > 0 && !applyVrmBlend('blink', blinkVal)) setMorphByPattern(/Fcl_EYE_Close$/i, blinkVal);
      } else if (activeExp === 'wink') {
        if (!applyVrmBlend('fun', 0.55)) setMorphByPattern(/Fcl_ALL_Fun$/i, 0.55);
        if (!applyVrmBlend('blink_r', 1.0)) setMorphByPattern(/Fcl_EYE_Close_R$/i, 1.0);
      } else if (activeExp === 'surprise') {
        if (!applyVrmBlend('surprised', 0.85)) setMorphByPattern(/Fcl_ALL_Surprised$/i, 0.85);
      } else if (activeExp === 'chic') {
        if (!applyVrmBlend('angry', 0.25)) setMorphByPattern(/Fcl_ALL_Angry$/i, 0.25);
        if (blinkVal > 0 && !applyVrmBlend('blink', blinkVal)) setMorphByPattern(/Fcl_EYE_Close$/i, blinkVal);
      }
    }

    let targetPosY = breath;
    let targetRotY = 0;
    let targetRotZ = 0;
    let targetRotX = 0;

    if (activePose === 'wave') {
      targetRotZ = Math.sin(elapsed * 3.0) * 0.02;
    } else if (activePose === 'model') {
      targetRotY = -0.20;
      targetRotZ = 0.035;
    } else if (activePose === 'heart') {
      targetRotX = -0.02;
      targetPosY = breath + 0.008;
    } else if (activePose === 'ballet') {
      targetRotY = Math.sin(elapsed * 1.3) * 0.30;
      targetPosY = Math.abs(Math.sin(elapsed * 1.3)) * 0.02;
    } else if (activePose === 'walk') {
      targetPosY = Math.abs(Math.sin(elapsed * 3.4)) * 0.018;
      targetRotZ = Math.sin(elapsed * 3.4) * 0.022;
      targetRotY = Math.cos(elapsed * 3.4) * 0.05;
    } else if (activePose === 'peace') {
      targetRotY = 0.14;
      targetRotZ = -0.025;
    } else if (activePose === 'cheer') {
      targetPosY = Math.abs(Math.sin(elapsed * 4.2)) * 0.028;
      targetRotZ = Math.sin(elapsed * 4.2) * 0.03;
    } else if (activePose === 'shy') {
      targetRotY = -0.10;
      targetRotX = 0.03;
    } else if (activePose === 'hero') {
      targetRotX = -0.025;
      targetPosY = breath + 0.006;
    } else if (activePose === 'dance') {
      targetPosY = Math.abs(Math.sin(elapsed * 3.8)) * 0.024;
      targetRotY = Math.sin(elapsed * 1.9) * 0.22;
      targetRotZ = Math.sin(elapsed * 3.8) * 0.04;
    } else if (activePose === 'curtsy') {
      targetPosY = -0.10;
      targetRotX = 0.08;
    } else if (activePose === 'jump') {
      targetPosY = 0.14 + Math.abs(Math.sin(elapsed * 3.2)) * 0.05;
      targetRotZ = Math.sin(elapsed * 3.2) * 0.035;
    } else if (activePose === 'flamingo') {
      targetPosY = breath + 0.01;
      targetRotZ = -0.04;
      targetRotY = 0.12;
    } else if (activePose === 'sit') {
      targetPosY = -0.26;
      targetRotX = 0.06;
    } else if (activePose === 'kick') {
      targetPosY = breath + 0.015;
      targetRotY = -0.18;
      targetRotZ = -0.05;
    }

    motionGroup.position.y = THREE.MathUtils.lerp(motionGroup.position.y, targetPosY, k);
    motionGroup.rotation.y = THREE.MathUtils.lerp(motionGroup.rotation.y, targetRotY, k);
    motionGroup.rotation.z = THREE.MathUtils.lerp(motionGroup.rotation.z, targetRotZ, k);
    motionGroup.rotation.x = THREE.MathUtils.lerp(motionGroup.rotation.x, targetRotX, k);

    if (!hasRig) return;

    // For VRM 0.x (T-pose default), +Z lowers left arm and -Z lowers right arm into graceful A-pose
    // Elbow bend in VRM 0.x T-pose uses Y-axis (leftForeY < 0, rightForeY > 0) + Z-axis
    const baseLArmZ = isVrm0 ? 1.18 : 0;
    const baseRArmZ = isVrm0 ? -1.18 : 0;
    let headZ = Math.sin(elapsed * 0.9) * 0.025;
    let headY = 0;
    let spineY = 0;
    let lArmZ = baseLArmZ, lArmX = 0, lForeX = 0, lForeY = 0, lForeZ = 0;
    let rArmZ = baseRArmZ, rArmX = 0, rForeX = 0, rForeY = 0, rForeZ = 0;
    let lLegX = 0, lLegZ = 0, lKneeX = 0, lFootX = 0;
    let rLegX = 0, rLegZ = 0, rKneeX = 0, rFootX = 0;

    if (activePose === 'wave') {
      headZ = 0.08;
      rArmZ = (isVrm0 ? 0.35 : 1.65) + Math.sin(elapsed * 5.0) * 0.16;
      rForeZ = isVrm0 ? 1.15 : 0;
      rForeX = isVrm0 ? 0 : -0.45;
      rLegX = -0.14;
      rKneeX = 0.32;
      rFootX = 0.20;
    } else if (activePose === 'model') {
      spineY = -0.16;
      headY = 0.16;
      lArmZ = isVrm0 ? 0.72 : -0.42;
      lForeZ = isVrm0 ? 1.05 : 0;
      lForeY = isVrm0 ? -0.35 : 0;
      rLegX = -0.28;
      rLegZ = -0.10;
      rKneeX = 0.46;
      rFootX = 0.25;
    } else if (activePose === 'heart') {
      lArmZ = isVrm0 ? -0.78 : -1.45;
      lForeZ = isVrm0 ? -1.55 : 0;
      rArmZ = isVrm0 ? 0.78 : 1.45;
      rForeZ = isVrm0 ? 1.55 : 0;
      if (!isVrm0) { lForeX = -0.85; rForeX = -0.85; }
      rLegX = -0.18;
      rKneeX = 0.45;
      rFootX = 0.28;
    } else if (activePose === 'ballet') {
      spineY = Math.sin(elapsed * 1.2) * 0.16;
      lArmZ = isVrm0 ? -0.75 : -1.65;
      lForeZ = isVrm0 ? -0.65 : 0;
      rArmZ = isVrm0 ? -0.35 : 0.95;
      rForeZ = isVrm0 ? 0.45 : 0;
      rLegX = -0.78;
      rLegZ = 0.26;
      rKneeX = 1.18;
      rFootX = 0.48;
    } else if (activePose === 'walk') {
      const w = Math.sin(elapsed * 3.4);
      lLegX = w * 0.28;
      lKneeX = Math.max(0, -w * 0.42);
      rLegX = -w * 0.28;
      rKneeX = Math.max(0, w * 0.42);
      lArmX = -w * 0.18;
      rArmX = w * 0.18;
    } else if (activePose === 'peace') {
      headZ = -0.11;
      headY = 0.10;
      rArmZ = isVrm0 ? -0.35 : 1.15;
      rForeZ = isVrm0 ? 1.55 : 0;
      rForeY = isVrm0 ? 0.35 : 0;
      lArmZ = isVrm0 ? 0.88 : -0.25;
      lForeZ = isVrm0 ? 0.72 : 0;
      rLegX = -0.34;
      rLegZ = 0.10;
      rKneeX = 0.72;
      rFootX = 0.35;
    } else if (activePose === 'cheer') {
      const c = Math.sin(elapsed * 4.5) * 0.14;
      lArmZ = (isVrm0 ? -0.95 : -1.95) + c;
      rArmZ = (isVrm0 ? 0.95 : 1.95) - c;
      lForeZ = isVrm0 ? -0.22 : 0;
      rForeZ = isVrm0 ? 0.22 : 0;
      headZ = Math.sin(elapsed * 4.5) * 0.06;
      lLegZ = 0.08;
      rLegZ = -0.08;
      rLegX = -0.20;
      rKneeX = 0.48;
    } else if (activePose === 'shy') {
      headZ = 0.12;
      headY = -0.10;
      lArmZ = isVrm0 ? 0.95 : -0.2;
      lArmX = -0.32;
      lForeY = isVrm0 ? -0.85 : 0;
      rArmZ = isVrm0 ? -0.95 : 0.2;
      rArmX = -0.32;
      rForeY = isVrm0 ? 0.85 : 0;
      lLegX = -0.14;
      lLegZ = -0.08;
      lKneeX = 0.32;
      rLegZ = 0.06;
    } else if (activePose === 'hero') {
      spineY = 0.08;
      headY = -0.08;
      lArmZ = isVrm0 ? 0.62 : -0.55;
      lForeZ = isVrm0 ? 1.15 : 0;
      lForeY = isVrm0 ? -0.45 : 0;
      rArmZ = isVrm0 ? -0.62 : 0.55;
      rForeZ = isVrm0 ? -1.15 : 0;
      rForeY = isVrm0 ? 0.45 : 0;
      lLegZ = 0.12;
      rLegZ = -0.12;
      lLegX = -0.12;
      lKneeX = 0.18;
    } else if (activePose === 'dance') {
      const d = Math.sin(elapsed * 3.8);
      spineY = d * 0.18;
      headZ = -d * 0.08;
      lArmZ = (isVrm0 ? 0.25 : -0.9) + d * 0.55;
      lForeZ = isVrm0 ? -0.55 : 0;
      rArmZ = (isVrm0 ? -0.25 : 0.9) + d * 0.55;
      rForeZ = isVrm0 ? 0.55 : 0;
      lLegX = d * 0.26;
      lKneeX = Math.max(0, -d * 0.52);
      rLegX = -d * 0.26;
      rKneeX = Math.max(0, d * 0.52);
    } else if (activePose === 'curtsy') {
      headZ = 0.06;
      lArmZ = isVrm0 ? 0.65 : -0.55;
      lArmX = -0.18;
      rArmZ = isVrm0 ? -0.65 : 0.55;
      rArmX = -0.18;
      lLegX = -0.45;
      lKneeX = 0.78;
      rLegX = 0.24;
      rKneeX = 0.55;
      rFootX = 0.30;
    } else if (activePose === 'jump') {
      headZ = 0.09;
      lArmZ = isVrm0 ? -0.82 : -1.85;
      lForeZ = isVrm0 ? -0.35 : 0;
      rArmZ = isVrm0 ? 0.82 : 1.85;
      rForeZ = isVrm0 ? 0.35 : 0;
      lLegX = -0.25;
      lLegZ = 0.10;
      lKneeX = 1.05;
      lFootX = 0.42;
      rLegX = -0.38;
      rLegZ = -0.10;
      rKneeX = 1.28;
      rFootX = 0.48;
    } else if (activePose === 'flamingo') {
      headZ = -0.09;
      lArmZ = isVrm0 ? 0.42 : -1.05;
      lForeZ = isVrm0 ? -0.35 : 0;
      rArmZ = isVrm0 ? -0.42 : 1.05;
      rForeZ = isVrm0 ? 0.35 : 0;
      rLegX = -0.92;
      rLegZ = 0.18;
      rKneeX = 1.42;
      rFootX = 0.52;
    } else if (activePose === 'sit') {
      headZ = 0.05;
      lArmZ = isVrm0 ? 0.92 : -0.35;
      lArmX = -0.35;
      lForeY = isVrm0 ? -0.55 : 0;
      rArmZ = isVrm0 ? -0.92 : 0.35;
      rArmX = -0.35;
      rForeY = isVrm0 ? 0.55 : 0;
      lLegX = -1.15;
      lKneeX = 1.25;
      rLegX = -1.05;
      rLegZ = 0.08;
      rKneeX = 1.15;
      lFootX = 0.18;
      rFootX = 0.24;
    } else if (activePose === 'kick') {
      spineY = -0.18;
      headY = 0.14;
      lArmZ = isVrm0 ? 0.30 : -1.15;
      rArmZ = isVrm0 ? -0.55 : 1.35;
      rForeZ = isVrm0 ? 0.55 : 0;
      lLegX = 0.08;
      lKneeX = 0.16;
      rLegX = -1.18;
      rLegZ = 0.10;
      rKneeX = 0.18;
      rFootX = 0.42;
    }

    lerpBone('head', 0, headY, headZ, k);
    lerpBone('spine', 0, spineY, 0, k);
    lerpBone('leftUpperArm', lArmX, 0, lArmZ, k);
    lerpBone('leftLowerArm', lForeX, lForeY, lForeZ, k);
    lerpBone('rightUpperArm', rArmX, 0, rArmZ, k);
    lerpBone('rightLowerArm', rForeX, rForeY, rForeZ, k);
    lerpBone('leftUpperLeg', lLegX, 0, lLegZ, k);
    lerpBone('leftLowerLeg', lKneeX, 0, 0, k);
    lerpBone('leftFoot', lFootX, 0, 0, k);
    lerpBone('rightUpperLeg', rLegX, 0, rLegZ, k);
    lerpBone('rightLowerLeg', rKneeX, 0, 0, k);
    lerpBone('rightFoot', rFootX, 0, 0, k);
  }

  return {
    root: wrapper,
    info: {
      meshCount,
      materialCount: seenMats.size,
      boneCount: Object.keys(bones).length,
      morphCount: morphMeshes.length,
      isSingleMesh,
      hasRig,
    },
    applyOutfitTheme,
    setScale,
    setOffsetY,
    setOutfitColor,
    setFabricFinish,
    setCustomTexture,
    restoreOriginalMaterials,
    setHairColor,
    setSkinTone,
    setTights,
    buildHat,
    buildProp,
    setPose,
    setExpression,
    update,
  };
}
