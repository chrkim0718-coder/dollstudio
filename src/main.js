import * as THREE from 'three';
import {
  createFashionDoll,
  OUTFIT_PRESETS,
  FABRIC_COLORS,
  HAIR_COLORS,
  SKIN_TONES,
  POSES,
} from './doll.js';
import { createCustomModelController } from './customModel.js';

const stageEl = document.querySelector('#stage');
const canvas = document.querySelector('#scene');
const toastEl = document.querySelector('#toast');

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
camera.position.set(0, 1.18, 3.6);

// Studio 3-point lighting
const hemi = new THREE.HemisphereLight(0xfef7f4, 0x2b2434, 0.78);
scene.add(hemi);

const keyLight = new THREE.DirectionalLight(0xfff5ee, 1.35);
keyLight.position.set(2.2, 3.8, 3.4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xc2d8ff, 0.95);
rimLight.position.set(-2.6, 2.4, -2.8);
scene.add(rimLight);

const fillLight = new THREE.DirectionalLight(0xffd8e4, 0.55);
fillLight.position.set(-2.4, 1.2, 2.4);
scene.add(fillLight);

// Create 3D Fashion Doll (turntable + fallback rig)
const doll = createFashionDoll();
doll.rig.visible = false; // Default sample is the built-in VRoid mannequin
scene.add(doll.root);

// 3D Falling Snow Particle System
const snowCount = 220;
const snowPos = new Float32Array(snowCount * 3);
for (let i = 0; i < snowCount; i++) {
  snowPos[i * 3] = (Math.random() - 0.5) * 4.2;
  snowPos[i * 3 + 1] = Math.random() * 3.0;
  snowPos[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
}
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snowMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.028, transparent: true, opacity: 0.78 });
const snowPoints = new THREE.Points(snowGeo, snowMat);
scene.add(snowPoints);

const state = {
  outfit: 'chiffon',
  fabricColor: '#c8ccd4',
  finish: 'silk',
  tights: 'nude',
  hair: 'ponytail',
  hairColor: '#181920',
  hat: 'none',
  prop: 'none',
  pose: 'stand',
  exp: 'smile',
  skin: '#f1d4c4',
  mood: 'winter',
  snow: true,
  spin: false,
  slowMo: false,
  ratio: 'raw',
  yaw: 0,
  targetYaw: 0,
  camY: 1.12,
  targetCamY: 1.12,
  camZ: 3.45,
  targetCamZ: 3.45,
  lookY: 0.98,
  targetLookY: 0.98,
};

let customModel = null;

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

const HAIR_NAMES = { ponytail: '로우 포니테일', long: '긴 생머리', wave: '웨이브', twin: '트윈테일', bob: '단발 보브', bun: '업스타일' };
const HAT_NAMES = { none: '모자 없음', santaHat: '산타 모자', beret: '베레모', ribbon: '리본', tiara: '티아라' };

function updateLabels() {
  const o = OUTFIT_PRESETS.find((x) => x.id === state.outfit) || OUTFIT_PRESETS[0];
  const p = POSES.find((x) => x.id === state.pose) || POSES[0];
  document.querySelector('#activeOutfitLabel').textContent = o.name;
  document.querySelector('#activeHairLabel').textContent = `${HAIR_NAMES[state.hair]} · ${HAT_NAMES[state.hat]}`;
  document.querySelector('#activePoseLabel').textContent = p.name;
  document.querySelector('#photoSpec').textContent = `${o.name} · ${HAIR_NAMES[state.hair]} · ${HAT_NAMES[state.hat]}`;
}

function setMood(mood) {
  state.mood = mood;
  stageEl.dataset.mood = mood;
  if (mood === 'winter') {
    keyLight.color.set(0xfff2ee);
    rimLight.color.set(0xffbfd6);
  } else if (mood === 'slate') {
    keyLight.color.set(0xfff8f2);
    rimLight.color.set(0xaad4e8);
  } else if (mood === 'golden') {
    keyLight.color.set(0xffe0b8);
    rimLight.color.set(0xffb880);
  } else {
    keyLight.color.set(0xdde8ff);
    rimLight.color.set(0x7aa4ff);
  }
  document.querySelectorAll('#moodList button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mood === mood)));
}

// Populate dynamic lists
const outfitList = document.querySelector('#outfitList');
OUTFIT_PRESETS.forEach((o) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.outfit = o.id;
  b.textContent = o.name;
  b.setAttribute('aria-pressed', String(o.id === state.outfit));
  b.addEventListener('click', () => applyOutfitPreset(o));
  outfitList.appendChild(b);
});

const fabricColorList = document.querySelector('#fabricColorList');
FABRIC_COLORS.forEach((c) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'color-chip';
  b.dataset.hex = c.hex;
  b.innerHTML = `<i style="background:${c.hex}"></i><span>${c.name}</span>`;
  b.setAttribute('aria-pressed', String(c.hex === state.fabricColor));
  b.addEventListener('click', () => {
    state.fabricColor = c.hex;
    doll.setOutfitColor(c.hex);
    if (customModel) customModel.setOutfitColor(c.hex);
    fabricColorList.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  fabricColorList.appendChild(b);
});

const hairColorList = document.querySelector('#hairColorList');
HAIR_COLORS.forEach((c) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'color-chip';
  b.dataset.hex = c.hex;
  b.innerHTML = `<i style="background:${c.hex}"></i><span>${c.name}</span>`;
  b.setAttribute('aria-pressed', String(c.hex === state.hairColor));
  b.addEventListener('click', () => {
    state.hairColor = c.hex;
    doll.setHairColor(c.hex);
    if (customModel) {
      const ok = customModel.setHairColor(c.hex);
      if (!ok) showToast('단일 메시 모델은 헤어 재질이 분리되어 있지 않습니다.');
    }
    hairColorList.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  hairColorList.appendChild(b);
});

const skinList = document.querySelector('#skinList');
SKIN_TONES.forEach((s) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'color-chip';
  b.dataset.hex = s.hex;
  b.innerHTML = `<i style="background:${s.hex}"></i><span>${s.name}</span>`;
  b.setAttribute('aria-pressed', String(s.hex === state.skin));
  b.addEventListener('click', () => {
    state.skin = s.hex;
    doll.setSkinTone(s.hex);
    doll.setTights(state.tights);
    if (customModel) {
      const ok = customModel.setSkinTone(s.hex);
      if (!ok) showToast('단일 메시 모델은 피부 재질이 분리되어 있지 않습니다.');
    }
    skinList.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  skinList.appendChild(b);
});

const poseList = document.querySelector('#poseList');
POSES.forEach((p) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.pose = p.id;
  b.textContent = p.name;
  b.setAttribute('aria-pressed', String(p.id === state.pose));
  b.addEventListener('click', () => {
    state.pose = p.id;
    doll.setPose(p.id);
    if (customModel) customModel.setPose(p.id);
    poseList.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    updateLabels();
  });
  poseList.appendChild(b);
});

function applyOutfitPreset(o) {
  state.outfit = o.id;
  state.fabricColor = o.defaultColor;
  state.finish = o.defaultFinish;
  state.hat = o.defaultHat;
  state.prop = o.defaultProp;
  state.tights = o.defaultTights;

  doll.buildOutfit(o.id);
  doll.setOutfitColor(o.defaultColor);
  doll.setFabricFinish(o.defaultFinish);
  doll.buildHat(o.defaultHat);
  doll.buildProp(o.defaultProp);
  doll.setTights(o.defaultTights);

  if (customModel) {
    customModel.buildOutfit(o.id);
    customModel.setOutfitColor(o.defaultColor);
    customModel.setFabricFinish(o.defaultFinish);
    customModel.buildHat(o.defaultHat);
    customModel.buildProp(o.defaultProp);
    customModel.setTights(o.defaultTights);
  }

  outfitList.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.outfit === o.id)));
  fabricColorList.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.hex === o.defaultColor)));
  document.querySelectorAll('#finishList button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.finish === o.defaultFinish)));
  document.querySelectorAll('#hatList button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.hat === o.defaultHat)));
  document.querySelectorAll('#propList button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.prop === o.defaultProp)));
  document.querySelectorAll('#tightsList button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.tights === o.defaultTights)));

  updateLabels();
  showToast(`의상 변경: ${o.name}`);
}

// Static pill groups
document.querySelectorAll('#finishList button').forEach((b) => {
  b.addEventListener('click', () => {
    state.finish = b.dataset.finish;
    doll.setFabricFinish(state.finish);
    if (customModel) customModel.setFabricFinish(state.finish);
    document.querySelectorAll('#finishList button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
});
document.querySelectorAll('#tightsList button').forEach((b) => {
  b.addEventListener('click', () => {
    state.tights = b.dataset.tights;
    doll.setTights(state.tights);
    if (customModel) customModel.setTights(state.tights);
    document.querySelectorAll('#tightsList button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
});
document.querySelectorAll('#hairStyleList button').forEach((b) => {
  b.addEventListener('click', () => {
    state.hair = b.dataset.hair;
    doll.buildHair(state.hair);
    document.querySelectorAll('#hairStyleList button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    updateLabels();
  });
});
document.querySelectorAll('#hatList button').forEach((b) => {
  b.addEventListener('click', () => {
    state.hat = b.dataset.hat;
    doll.buildHat(state.hat);
    if (customModel) customModel.buildHat(state.hat);
    document.querySelectorAll('#hatList button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    updateLabels();
  });
});
document.querySelectorAll('#propList button').forEach((b) => {
  b.addEventListener('click', () => {
    state.prop = b.dataset.prop;
    doll.buildProp(state.prop);
    if (customModel) customModel.buildProp(state.prop);
    document.querySelectorAll('#propList button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
});
document.querySelectorAll('#expList button').forEach((b) => {
  b.addEventListener('click', () => {
    state.exp = b.dataset.exp;
    doll.setExpression(state.exp);
    document.querySelectorAll('#expList button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
});
document.querySelectorAll('#moodList button').forEach((b) => {
  b.addEventListener('click', () => setMood(b.dataset.mood));
});

// Dialogs
const outfitDialog = document.querySelector('#outfitDialog');
const hairDialog = document.querySelector('#hairDialog');
const poseDialog = document.querySelector('#poseDialog');
const photoDialog = document.querySelector('#photoDialog');

function wireDrawer(btnId, dlg) {
  const btn = document.querySelector(btnId);
  btn.addEventListener('click', () => {
    if (dlg.open) dlg.close();
    else {
      dlg.showModal();
      btn.setAttribute('aria-expanded', 'true');
    }
  });
  dlg.addEventListener('close', () => btn.setAttribute('aria-expanded', 'false'));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}
wireDrawer('#outfitDrawerBtn', outfitDialog);
wireDrawer('#hairDrawerBtn', hairDialog);
wireDrawer('#poseDrawerBtn', poseDialog);

document.querySelector('#photoBtn').addEventListener('click', () => photoDialog.showModal());
photoDialog.addEventListener('click', (e) => { if (e.target === photoDialog) photoDialog.close(); });

// ===== Custom VRM / GLB Model & Custom Fabric Pattern Loader (100% Local) =====
const customDialog = document.querySelector('#customDialog');
const dropOverlay = document.querySelector('#dropOverlay');
const modelFileInput = document.querySelector('#modelFileInput');
const texFileInput = document.querySelector('#texFileInput');
const customModelControls = document.querySelector('#customModelControls');
const customModelInfo = document.querySelector('#customModelInfo');
const customScaleRange = document.querySelector('#customScaleRange');
const customOffsetRange = document.querySelector('#customOffsetRange');
const outfitFitRange = document.querySelector('#outfitFitRange');
const outfitOffsetRange = document.querySelector('#outfitOffsetRange');

document.querySelector('#customAssetBtn').addEventListener('click', () => customDialog.showModal());
customDialog.addEventListener('click', (e) => { if (e.target === customDialog) customDialog.close(); });

function clearCustomModel() {
  if (customModel) {
    doll.root.remove(customModel.root);
    customModel = null;
  }
  doll.rig.visible = true;
  customModelControls.hidden = true;
}

const SAMPLE_MODELS = {
  a: { url: './assets/samples/mannequin_a.vrm', name: 'VRoid 샘플 A · 가디건' },
  b: { url: './assets/samples/mannequin_b.vrm', name: 'VRoid 샘플 B · 스트릿' },
  c: { url: './assets/samples/mannequin_c.vrm', name: 'VRoid 샘플 C · 캐주얼' },
};
let activeSampleKey = 'a';

function syncSampleButtons(key) {
  document.querySelectorAll('.sample-switcher button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.sample === key));
  });
}

function loadSampleModel(key, { isDefault = false } = {}) {
  const s = SAMPLE_MODELS[key] || SAMPLE_MODELS.a;
  activeSampleKey = key;
  syncSampleButtons(key);
  return load3DModelFromUrl(s.url, s.name, { isDefault });
}

let cachedGLTFLoader = null;
async function getGLTFLoader() {
  if (!cachedGLTFLoader) {
    const { GLTFLoader } = await import('https://cdn.jsdelivr.net/npm/three@0.174.0/examples/jsm/loaders/GLTFLoader.js');
    cachedGLTFLoader = new GLTFLoader();
  }
  return cachedGLTFLoader;
}

async function load3DModelFromUrl(url, label, { isDefault = false, revokeUrl = false } = {}) {
  if (!isDefault) showToast('3D 모델을 불러오는 중...');
  try {
    const loader = await getGLTFLoader();
    loader.load(
      url,
      (gltf) => {
        if (revokeUrl) URL.revokeObjectURL(url);
        clearCustomModel();
        const isVrm0 = Boolean(gltf.parser?.json?.extensions?.VRM);
        customModel = createCustomModelController(gltf.scene, doll.materials, { isVrm0 });
        doll.rig.visible = false;
        doll.root.add(customModel.root);

        customModel.setPose(state.pose);
        if (state.hat !== 'none') customModel.buildHat(state.hat);
        if (state.prop !== 'none') customModel.buildProp(state.prop);

        customScaleRange.value = '1';
        customOffsetRange.value = '0';
        outfitFitRange.value = '1';
        outfitOffsetRange.value = '0';
        const info = customModel.info;
        customModelInfo.textContent = `${label} · 메시 ${info.meshCount}개 · 본 ${info.boneCount}개`;
        customModelControls.hidden = false;
        if (!isDefault) {
          customDialog.close();
          showToast(`모델 적용 완료! 하단 '의상 · 원단'에서 코디해 보세요.`);
        }
      },
      undefined,
      () => {
        if (revokeUrl) URL.revokeObjectURL(url);
        if (isDefault) {
          doll.rig.visible = true;
        } else {
          showToast('모델을 불러올 수 없습니다. .vrm 또는 .glb 파일인지 확인해 주세요.');
        }
      }
    );
  } catch (_) {
    if (isDefault) doll.rig.visible = true;
    else showToast('3D 로더 초기화에 실패했습니다.');
  }
}

async function loadCustom3DFile(file) {
  const url = URL.createObjectURL(file);
  await load3DModelFromUrl(url, file.name, { isDefault: false, revokeUrl: true });
}

function loadCustomTextureFile(file) {
  const url = URL.createObjectURL(file);
  const loader = new THREE.TextureLoader();
  loader.load(url, (tex) => {
    URL.revokeObjectURL(url);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    doll.setCustomTexture(tex);
    if (customModel) customModel.setCustomTexture(tex);
    customDialog.close();
    showToast(`커스텀 원단 적용 완료: ${file.name}`);
  });
}

modelFileInput.addEventListener('change', (e) => {
  const f = e.target.files?.[0];
  if (f) loadCustom3DFile(f);
  e.target.value = '';
});
texFileInput.addEventListener('change', (e) => {
  const f = e.target.files?.[0];
  if (f) loadCustomTextureFile(f);
  e.target.value = '';
});
document.querySelectorAll('.sample-switcher button').forEach((b) => {
  b.addEventListener('click', () => {
    const key = b.dataset.sample;
    if (key) loadSampleModel(key, { isDefault: false });
  });
});

document.querySelector('#restoreSampleBtn').addEventListener('click', () => {
  loadSampleModel(activeSampleKey, { isDefault: false });
});
document.querySelector('#clearTexBtn').addEventListener('click', () => {
  doll.clearCustomTexture(state.finish, state.fabricColor);
  if (customModel) customModel.restoreOriginalMaterials();
  showToast('기본 원단으로 복원했습니다.');
});
document.querySelector('#stripCustomOutfitBtn').addEventListener('click', () => {
  if (!customModel) return;
  customModel.buildOutfit('none');
  showToast('입힌 3D 의상을 벗겼습니다.');
});
document.querySelector('#restoreCustomMatBtn').addEventListener('click', () => {
  if (!customModel) return;
  customModel.restoreOriginalMaterials();
  showToast('내 모델의 원본 재질을 복원했습니다.');
});
customScaleRange.addEventListener('input', () => {
  if (!customModel) return;
  customModel.setScale(Number(customScaleRange.value));
});
customOffsetRange.addEventListener('input', () => {
  if (!customModel) return;
  customModel.setOffsetY(Number(customOffsetRange.value));
});
outfitFitRange.addEventListener('input', () => {
  if (!customModel) return;
  customModel.setOutfitFitScale(Number(outfitFitRange.value));
});
outfitOffsetRange.addEventListener('input', () => {
  if (!customModel) return;
  customModel.setOutfitOffsetY(Number(outfitOffsetRange.value));
});

// Full-stage drag & drop for .vrm / .glb / image files
stageEl.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropOverlay.hidden = false;
});
stageEl.addEventListener('dragleave', (e) => {
  if (e.target === stageEl) dropOverlay.hidden = true;
});
stageEl.addEventListener('drop', (e) => {
  e.preventDefault();
  dropOverlay.hidden = true;
  const f = e.dataTransfer?.files?.[0];
  if (!f) return;
  const name = f.name.toLowerCase();
  if (name.endsWith('.vrm') || name.endsWith('.glb') || name.endsWith('.gltf')) {
    loadCustom3DFile(f);
  } else if (f.type.startsWith('image/')) {
    loadCustomTextureFile(f);
  } else {
    showToast('.vrm, .glb 3D 모델 또는 이미지(.png/.jpg) 파일을 넣어주세요.');
  }
});

// Quick actions
document.querySelector('#randomBtn').addEventListener('click', () => {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const o = pick(OUTFIT_PRESETS);
  applyOutfitPreset(o);
  const fc = pick(FABRIC_COLORS);
  state.fabricColor = fc.hex;
  doll.setOutfitColor(fc.hex);
  if (customModel) customModel.setOutfitColor(fc.hex);
  const hc = pick(HAIR_COLORS);
  state.hairColor = hc.hex;
  doll.setHairColor(hc.hex);
  const h = pick(['ponytail', 'long', 'wave', 'twin', 'bob', 'bun']);
  state.hair = h;
  doll.buildHair(h);
  const p = pick(POSES);
  state.pose = p.id;
  doll.setPose(p.id);
  if (customModel) customModel.setPose(p.id);
  setMood(pick(['winter', 'slate', 'golden', 'noir']));
  updateLabels();
  showToast('🎲 랜덤 인형 코디가 완성되었습니다!');
});

document.querySelector('#snowToggleBtn').addEventListener('click', (e) => {
  state.snow = !state.snow;
  snowPoints.visible = state.snow;
  e.currentTarget.setAttribute('aria-pressed', String(state.snow));
});
document.querySelector('#spinToggleBtn').addEventListener('click', (e) => {
  state.spin = !state.spin;
  e.currentTarget.setAttribute('aria-pressed', String(state.spin));
});
document.querySelector('#slowMoBtn').addEventListener('click', (e) => {
  state.slowMo = !state.slowMo;
  e.currentTarget.setAttribute('aria-pressed', String(state.slowMo));
  showToast(state.slowMo ? '0.25× 슬로우 모션 ON' : '정상 속도 1.0×');
});
document.querySelector('#resetViewBtn').addEventListener('click', () => {
  state.targetYaw = 0;
  state.targetCamY = 1.12;
  state.targetCamZ = 3.45;
  state.targetLookY = 0.98;
  showToast('시점이 초기화되었습니다.');
});

// Camera presets
document.querySelectorAll('#camBar button').forEach((b) => {
  b.addEventListener('click', () => {
    const cam = b.dataset.cam;
    document.querySelectorAll('#camBar button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    if (cam === 'full') { state.targetYaw = 0; state.targetCamY = 1.12; state.targetCamZ = 3.45; state.targetLookY = 0.98; }
    else if (cam === 'upper') { state.targetYaw = 0; state.targetCamY = 1.48; state.targetCamZ = 2.05; state.targetLookY = 1.38; }
    else if (cam === 'face') { state.targetYaw = 0; state.targetCamY = 1.72; state.targetCamZ = 1.15; state.targetLookY = 1.68; }
    else if (cam === 'side') { state.targetYaw = Math.PI * 0.5; state.targetCamY = 1.12; state.targetCamZ = 3.45; state.targetLookY = 0.98; }
    else if (cam === 'back') { state.targetYaw = Math.PI; state.targetCamY = 1.12; state.targetCamZ = 3.45; state.targetLookY = 0.98; }
  });
});

// Photo card export
document.querySelectorAll('#ratioList button').forEach((b) => {
  b.addEventListener('click', () => {
    state.ratio = b.dataset.ratio;
    document.querySelectorAll('#ratioList button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
});

document.querySelector('#downloadPngBtn').addEventListener('click', () => {
  renderer.render(scene, camera);
  let w = canvas.width, h = canvas.height;
  if (state.ratio === '9:16') { w = 1080; h = 1920; }
  else if (state.ratio === '4:5') { w = 1080; h = 1350; }
  else if (state.ratio === '1:1') { w = 1080; h = 1080; }
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  const ctx = out.getContext('2d');
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.6, 0, w * 0.5, h * 0.6, Math.hypot(w, h) * 0.65);
  bg.addColorStop(0, '#5c3a4c'); bg.addColorStop(1, '#18111c');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

  const srcAsp = canvas.width / canvas.height;
  const dstAsp = w / h;
  let dw = w, dh = h;
  if (srcAsp > dstAsp) { dh = h; dw = h * srcAsp; } else { dw = w; dh = w / srcAsp; }
  ctx.drawImage(canvas, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);

  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.font = `700 ${Math.max(16, Math.round(w * 0.024))}px sans-serif`;
  ctx.fillText('DOLL STUDIO · 3D DRESS-UP', Math.round(w * 0.045), h - Math.round(h * 0.04));

  const a = document.createElement('a');
  a.download = `doll-studio-${state.outfit}-${state.ratio.replace(':', 'x')}.png`;
  a.href = out.toDataURL('image/png');
  a.click();
  showToast('포토카드 PNG를 저장했습니다!');
});

document.querySelector('#copyLinkBtn').addEventListener('click', async () => {
  const q = new URLSearchParams({ o: state.outfit, h: state.hair, hat: state.hat, p: state.pose, m: state.mood });
  const url = `${location.origin}${location.pathname}?${q.toString()}`;
  try { await navigator.clipboard.writeText(url); } catch (_) {}
  showToast('코디 링크가 복사되었습니다!');
});

// Drag orbit & wheel zoom
let dragging = false;
let prevX = 0;
canvas.addEventListener('pointerdown', (e) => {
  dragging = true;
  prevX = e.clientX;
  canvas.classList.add('grabbing');
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  state.targetYaw += (e.clientX - prevX) * 0.01;
  prevX = e.clientX;
});
canvas.addEventListener('pointerup', () => { dragging = false; canvas.classList.remove('grabbing'); });
canvas.addEventListener('wheel', (e) => {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault();
    state.targetCamZ = THREE.MathUtils.clamp(state.targetCamZ + e.deltaY * 0.004, 1.0, 5.2);
  }
}, { passive: false });

function resize() {
  const w = stageEl.clientWidth || window.innerWidth;
  const h = stageEl.clientHeight || window.innerHeight;
  camera.aspect = w / Math.max(1, h);
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
window.addEventListener('resize', resize);
resize();
updateLabels();
loadSampleModel('a', { isDefault: true });

let lastMs = performance.now();
let elapsed = 0;
function animate(ms) {
  requestAnimationFrame(animate);
  const rawDt = Math.min(0.05, Math.max(0.001, (ms - lastMs) / 1000));
  lastMs = ms;
  const dt = state.slowMo ? rawDt * 0.25 : rawDt;
  elapsed += dt;

  if (state.spin && !dragging) state.targetYaw += dt * 0.65;
  state.yaw += (state.targetYaw - state.yaw) * Math.min(1, rawDt * 10);
  state.camY += (state.targetCamY - state.camY) * Math.min(1, rawDt * 8);
  state.camZ += (state.targetCamZ - state.camZ) * Math.min(1, rawDt * 8);
  state.lookY += (state.targetLookY - state.lookY) * Math.min(1, rawDt * 8);

  doll.root.rotation.y = state.yaw;
  doll.update(dt, elapsed, true);
  if (customModel) customModel.update(dt, elapsed);

  if (state.snow) {
    const pos = snowGeo.attributes.position;
    for (let i = 0; i < snowCount; i++) {
      let y = pos.getY(i) - dt * 0.32;
      let x = pos.getX(i) + Math.sin(elapsed + i) * dt * 0.06;
      if (y < 0) y = 3.0;
      pos.setXY(i, x, y);
    }
    pos.needsUpdate = true;
  }

  camera.position.set(0, state.camY, state.camZ);
  camera.lookAt(0, state.lookY, 0);
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
