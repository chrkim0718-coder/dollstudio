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
import { createStudioSoundController, AMBIENT_CHANNELS } from './sound.js';

const stageEl = document.querySelector('#stage');
const stageBgLayer = document.querySelector('#stageBgLayer');
const canvas = document.querySelector('#scene');
const toastEl = document.querySelector('#toast');

const BG_THEMES = [
  { id: 'none', name: '기본 그라데이션', url: '' },
  { id: 'bg_runway', name: '파리 패션 런웨이', url: './assets/backgrounds/bg_runway.webp' },
  { id: 'bg_winter_cafe', name: '눈 내리는 유럽 카페', url: './assets/backgrounds/bg_winter_cafe.webp' },
  { id: 'bg_sakura', name: '벚꽃 정원', url: './assets/backgrounds/bg_sakura.webp' },
  { id: 'bg_hanok', name: '전통 한옥 마루', url: './assets/backgrounds/bg_hanok.webp' },
  { id: 'bg_ballroom', name: '로열 샹들리에 홀', url: './assets/backgrounds/bg_ballroom.webp' },
  { id: 'bg_christmas', name: '크리스마스 트리룸', url: './assets/backgrounds/bg_christmas.webp' },
  { id: 'bg_beach_sunset', name: '노을빛 바다 테라스', url: './assets/backgrounds/bg_beach_sunset.webp' },
  { id: 'bg_starry_rooftop', name: '별빛 야경 루프탑', url: './assets/backgrounds/bg_starry_rooftop.webp' },
  { id: 'bg_atelier', name: '파리지앵 아틀리에', url: './assets/backgrounds/bg_atelier.webp' },
  { id: 'bg_enchanted_forest', name: '신비로운 요정의 숲', url: './assets/backgrounds/bg_enchanted_forest.webp' },
];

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
  outfit: 'original',
  fabricColor: '#c8ccd4',
  finish: 'knit',
  tights: 'bare',
  hairColor: '#181920',
  hat: 'none',
  prop: 'none',
  pose: 'stand',
  exp: 'smile',
  skin: '#f1d4c4',
  mood: 'winter',
  bgTheme: 'none',
  weather: 'snow',
  spin: false,
  slowMo: false,
  autoPose: false,
  ratio: 'raw',
  yaw: 0,
  targetYaw: 0,
  pitch: 0.08,
  targetPitch: 0.08,
  camDist: 3.45,
  targetCamDist: 3.45,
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

const SAMPLE_SHORT = { a: '샘플 A', b: '샘플 B', c: '샘플 C' };
const HAT_NAMES = { none: '모자 없음', santaHat: '산타 모자', beret: '베레모', ribbon: '리본', tiara: '티아라' };

function updateLabels() {
  const o = OUTFIT_PRESETS.find((x) => x.id === state.outfit) || OUTFIT_PRESETS[0];
  const p = POSES.find((x) => x.id === state.pose) || POSES[0];
  const charName = SAMPLE_SHORT[activeSampleKey] || '내 모델';
  document.querySelector('#activeOutfitLabel').textContent = o.name;
  document.querySelector('#activeHairLabel').textContent = `${charName} · ${HAT_NAMES[state.hat]}`;
  document.querySelector('#activePoseLabel').textContent = p.name;
  document.querySelector('#photoSpec').textContent = `${charName} · ${o.name} · ${HAT_NAMES[state.hat]}`;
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

const EXPRESSIONS = [
  { id: 'smile', label: '미소' },
  { id: 'wink', label: '윙크' },
  { id: 'surprise', label: '놀람' },
  { id: 'chic', label: '도도' },
];

function selectExpression(expId) {
  const e = EXPRESSIONS.find((x) => x.id === expId) || EXPRESSIONS[0];
  state.exp = e.id;
  doll.setExpression(e.id);
  if (customModel) customModel.setExpression(e.id);
  document.querySelectorAll('#expList button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.exp === e.id)));
  return e;
}

function selectPose(poseId, { silent = false } = {}) {
  const p = POSES.find((x) => x.id === poseId) || POSES[0];
  state.pose = p.id;
  doll.setPose(p.id);
  if (customModel) customModel.setPose(p.id);
  poseList.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.pose === p.id)));
  updateLabels();
  if (!silent) showToast(`포즈 변경: ${p.name}`);
}

function pickRandomPose({ silent = false } = {}) {
  const poseCandidates = POSES.filter((p) => p.id !== state.pose);
  const nextPose = poseCandidates[Math.floor(Math.random() * poseCandidates.length)] || POSES[0];
  const expCandidates = EXPRESSIONS.filter((e) => e.id !== state.exp);
  const nextExp = expCandidates[Math.floor(Math.random() * expCandidates.length)] || EXPRESSIONS[0];
  selectPose(nextPose.id, { silent: true });
  selectExpression(nextExp.id);
  if (!silent) showToast(`🎲 랜덤 포즈: ${nextPose.name} · ${nextExp.label}`);
}

let autoPoseTimer = null;
function setAutoPose(enabled) {
  state.autoPose = enabled;
  const dockBtn = document.querySelector('#autoPoseBtn');
  const drawerBtn = document.querySelector('#drawerAutoPoseBtn');
  if (dockBtn) {
    dockBtn.setAttribute('aria-pressed', String(enabled));
    dockBtn.textContent = enabled ? '⏹ 연속중' : '🎬 연속포즈';
  }
  if (drawerBtn) {
    drawerBtn.setAttribute('aria-pressed', String(enabled));
    drawerBtn.textContent = enabled ? '⏹ 연속 포즈 멈추기' : '🎬 연속 포즈 시작';
  }
  if (autoPoseTimer) {
    clearInterval(autoPoseTimer);
    autoPoseTimer = null;
  }
  if (enabled) {
    pickRandomPose({ silent: true });
    autoPoseTimer = setInterval(() => {
      const idx = POSES.findIndex((p) => p.id === state.pose);
      const next = POSES[(idx + 1) % POSES.length];
      const nextExp = EXPRESSIONS[Math.floor(Math.random() * EXPRESSIONS.length)];
      selectPose(next.id, { silent: true });
      selectExpression(nextExp.id);
    }, 3400);
    showToast('🎬 연속 포즈 · 표정 쇼케이스 시작! (3.4초마다 자동 전환)');
  } else {
    showToast('연속 포즈를 멈췄습니다.');
  }
}

const poseList = document.querySelector('#poseList');
POSES.forEach((p) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.pose = p.id;
  b.textContent = p.name;
  b.setAttribute('aria-pressed', String(p.id === state.pose));
  b.addEventListener('click', () => {
    if (state.autoPose) setAutoPose(false);
    selectPose(p.id, { silent: true });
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

  doll.setOutfitColor(o.defaultColor);
  doll.setFabricFinish(o.defaultFinish);
  doll.buildHat(o.defaultHat);
  doll.buildProp(o.defaultProp);
  doll.setTights(o.defaultTights);

  if (customModel) {
    customModel.applyOutfitTheme(o);
    customModel.buildHat(o.defaultHat);
    customModel.buildProp(o.defaultProp);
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
    if (customModel) customModel.setExpression(state.exp);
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
const soundDialog = document.querySelector('#soundDialog');
const bgDialog = document.querySelector('#bgDialog');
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
wireDrawer('#soundDrawerBtn', soundDialog);
wireDrawer('#bgDrawerBtn', bgDialog);

// ===== Background Theme Selector (10 generated themes + default gradient) =====
const bgThemeList = document.querySelector('#bgThemeList');
const loadedBgImages = new Map();

function setBgTheme(themeId, { silent = false } = {}) {
  const theme = BG_THEMES.find((t) => t.id === themeId) || BG_THEMES[0];
  state.bgTheme = theme.id;
  if (stageBgLayer) {
    if (theme.url) {
      stageBgLayer.style.backgroundImage = `url('${theme.url}')`;
      stageBgLayer.classList.add('active');
      if (!loadedBgImages.has(theme.id)) {
        const img = new Image();
        img.src = theme.url;
        loadedBgImages.set(theme.id, img);
      }
    } else {
      stageBgLayer.classList.remove('active');
      stageBgLayer.style.backgroundImage = '';
    }
  }
  if (bgThemeList) {
    bgThemeList.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.bg === theme.id));
    });
  }
  if (!silent) showToast(`🖼️ 배경 변경: ${theme.name}`);
}

if (bgThemeList) {
  BG_THEMES.forEach((t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bg-thumb-btn';
    b.dataset.bg = t.id;
    b.setAttribute('aria-pressed', String(t.id === state.bgTheme));
    if (t.url) {
      b.style.backgroundImage = `url('${t.url}')`;
    } else {
      b.style.background = 'radial-gradient(ellipse at 50% 60%, #5c3a4c, #1d1420)';
    }
    b.innerHTML = `<span>${t.name}</span>`;
    b.addEventListener('click', () => setBgTheme(t.id));
    bgThemeList.appendChild(b);
  });
}

// ===== Sound & Nature Ambient Mixer =====
const bgmTrackLabel = document.querySelector('#bgmTrackLabel');
const bgmToggleBtn = document.querySelector('#bgmToggleBtn');
const bgmNextBtn = document.querySelector('#bgmNextBtn');
const bgmVolRange = document.querySelector('#bgmVolRange');
const ambientMixerList = document.querySelector('#ambientMixerList');
const soundDrawerBtn = document.querySelector('#soundDrawerBtn');

const soundCtrl = createStudioSoundController((s) => {
  if (bgmTrackLabel) bgmTrackLabel.textContent = `♪ ${s.currentTrack.title}`;
  if (bgmToggleBtn) bgmToggleBtn.textContent = s.bgmEnabled ? '⏸ 음악 끄기' : '▶ 음악 켜기';
  if (soundDrawerBtn) {
    const badge = (s.bgmEnabled ? 1 : 0) + s.activeAmbientCount;
    soundDrawerBtn.textContent = badge > 0 ? `🎵 사운드 ON (${badge})` : '🎵 음악·자연음';
  }
});

if (bgmToggleBtn) bgmToggleBtn.addEventListener('click', () => soundCtrl.toggleBgm());
if (bgmNextBtn) bgmNextBtn.addEventListener('click', () => soundCtrl.nextTrack());
if (bgmVolRange) bgmVolRange.addEventListener('input', () => soundCtrl.setBgmVolume(Number(bgmVolRange.value) / 100));

const ambientInputs = {};
if (ambientMixerList) {
  AMBIENT_CHANNELS.forEach((ch) => {
    const label = document.createElement('label');
    const span = document.createElement('span');
    span.textContent = `${ch.emoji} ${ch.label}`;
    const input = document.createElement('input');
    input.type = 'range';
    input.min = '0';
    input.max = '100';
    input.value = '0';
    input.addEventListener('input', () => {
      soundCtrl.setAmbientLevel(ch.id, Number(input.value) / 100);
    });
    ambientInputs[ch.id] = input;
    label.appendChild(span);
    label.appendChild(input);
    ambientMixerList.appendChild(label);
  });
}

document.querySelector('#ambientStopAllBtn')?.addEventListener('click', () => {
  soundCtrl.stopAllAmbient();
  Object.values(ambientInputs).forEach((inp) => { inp.value = '0'; });
  showToast('자연의 소리를 모두 껐습니다.');
});

document.querySelector('#randomPoseBtn')?.addEventListener('click', () => {
  if (state.autoPose) setAutoPose(false);
  pickRandomPose();
});
document.querySelector('#drawerRandomPoseBtn')?.addEventListener('click', () => {
  if (state.autoPose) setAutoPose(false);
  pickRandomPose();
});
document.querySelector('#autoPoseBtn')?.addEventListener('click', () => setAutoPose(!state.autoPose));
document.querySelector('#drawerAutoPoseBtn')?.addEventListener('click', () => setAutoPose(!state.autoPose));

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
        const vrmJson = gltf.parser?.json?.extensions?.VRM || null;
        const isVrm0 = Boolean(vrmJson);
        customModel = createCustomModelController(gltf.scene, doll.materials, { isVrm0, vrmJson });
        doll.rig.visible = false;
        doll.root.add(customModel.root);

        customModel.setPose(state.pose);
        customModel.setExpression(state.exp);
        if (state.outfit !== 'original') {
          const curO = OUTFIT_PRESETS.find((x) => x.id === state.outfit);
          if (curO) customModel.applyOutfitTheme(curO);
        }
        if (state.hat !== 'none') customModel.buildHat(state.hat);
        if (state.prop !== 'none') customModel.buildProp(state.prop);

        customScaleRange.value = '1';
        customOffsetRange.value = '0';
        const info = customModel.info;
        customModelInfo.textContent = `${label} · 메시 ${info.meshCount}개 · 본 ${info.boneCount}개`;
        customModelControls.hidden = false;
        updateLabels();
        if (!isDefault) {
          customDialog.close();
          showToast(`모델 적용 완료: ${label}`);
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
document.querySelector('#restoreCustomMatBtn').addEventListener('click', () => {
  if (!customModel) return;
  customModel.restoreOriginalMaterials();
  state.outfit = 'original';
  outfitList.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.outfit === 'original')));
  updateLabels();
  showToast('원본 재질을 복원했습니다.');
});
customScaleRange.addEventListener('input', () => {
  if (!customModel) return;
  customModel.setScale(Number(customScaleRange.value));
});
customOffsetRange.addEventListener('input', () => {
  if (!customModel) return;
  customModel.setOffsetY(Number(customOffsetRange.value));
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
  const hc = pick(HAIR_COLORS);
  state.hairColor = hc.hex;
  doll.setHairColor(hc.hex);
  if (customModel) customModel.setHairColor(o.id === 'original' ? 'original' : hc.hex);
  hairColorList.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.hex === hc.hex)));
  const p = pick(POSES);
  state.pose = p.id;
  doll.setPose(p.id);
  if (customModel) customModel.setPose(p.id);
  poseList.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.pose === p.id)));
  const exp = pick(['smile', 'wink', 'surprise', 'chic']);
  state.exp = exp;
  doll.setExpression(exp);
  if (customModel) customModel.setExpression(exp);
  document.querySelectorAll('#expList button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.exp === exp)));
  setMood(pick(['winter', 'slate', 'golden', 'noir']));
  updateLabels();
  showToast(`🎲 랜덤 코디: ${o.name} · ${p.name}`);
});

const WEATHER_MODES = [
  { id: 'snow', label: '❄️ 눈', color: 0xffffff, size: 0.032, opacity: 0.82, key: 0xfff5ee, rim: 0xcce0ff, fill: 0xe6eeff },
  { id: 'rain', label: '🌧️ 비', color: 0xaad4f5, size: 0.022, opacity: 0.68, key: 0xd0e2f2, rim: 0x88b4e6, fill: 0x8ea8c4 },
  { id: 'sun', label: '☀️ 태양빛', color: 0xffe494, size: 0.044, opacity: 0.72, key: 0xfff0c8, rim: 0xffd27d, fill: 0xffe6b8 },
  { id: 'moon', label: '🌙 달빛', color: 0xb8d4ff, size: 0.038, opacity: 0.78, key: 0xc2d8ff, rim: 0x7aa4ff, fill: 0x8ca6d9 },
  { id: 'sunset', label: '🌅 노을', color: 0xff9e70, size: 0.046, opacity: 0.75, key: 0xffc494, rim: 0xff7b6b, fill: 0xffaa85 },
  { id: 'petals', label: '🌸 벚꽃', color: 0xffb8d0, size: 0.045, opacity: 0.88, key: 0xfff0f4, rim: 0xffb0cc, fill: 0xffd6e6 },
  { id: 'none', label: '✨ 효과끔', color: 0xffffff, size: 0.028, opacity: 0.0, key: 0xfff5ee, rim: 0xc2d8ff, fill: 0xffd8e4 },
];

const weatherToggleBtn = document.querySelector('#weatherToggleBtn');
const weatherPopover = document.querySelector('#weatherPopover');

function setWeatherMenuOpen(open) {
  if (!weatherPopover || !weatherToggleBtn) return;
  weatherPopover.hidden = !open;
  weatherToggleBtn.setAttribute('aria-expanded', String(open));
}

function setWeather(modeId, { silent = false } = {}) {
  const mode = WEATHER_MODES.find((m) => m.id === modeId) || WEATHER_MODES[0];
  state.weather = mode.id;
  snowPoints.visible = mode.id !== 'none';
  snowMat.color.setHex(mode.color);
  snowMat.size = mode.size;
  snowMat.opacity = mode.opacity;
  keyLight.color.setHex(mode.key);
  rimLight.color.setHex(mode.rim);
  fillLight.color.setHex(mode.fill);

  if (weatherToggleBtn) {
    weatherToggleBtn.textContent = `${mode.label} ▴`;
    weatherToggleBtn.setAttribute('aria-pressed', String(mode.id !== 'none'));
  }
  document.querySelectorAll('#weatherList button, #weatherPopover button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.weather === mode.id));
  });
  setWeatherMenuOpen(false);
  if (!silent) showToast(`날씨·빛 효과: ${mode.label}`);
}

weatherToggleBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (weatherPopover) {
    setWeatherMenuOpen(weatherPopover.hidden);
  }
});
document.querySelectorAll('#weatherList button, #weatherPopover button').forEach((b) => {
  b.addEventListener('click', () => setWeather(b.dataset.weather));
});
document.addEventListener('click', (e) => {
  if (weatherPopover && !weatherPopover.hidden && !e.target.closest('.weather-menu-wrap')) {
    setWeatherMenuOpen(false);
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && weatherPopover && !weatherPopover.hidden) {
    setWeatherMenuOpen(false);
  }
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
  state.targetPitch = 0.08;
  state.targetCamDist = 3.45;
  state.targetLookY = 0.98;
  showToast('360° 시점이 초기화되었습니다.');
});

// Camera presets (full 360° spherical orbit)
document.querySelectorAll('#camBar button').forEach((b) => {
  b.addEventListener('click', () => {
    const cam = b.dataset.cam;
    document.querySelectorAll('#camBar button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    if (cam === 'full') { state.targetYaw = 0; state.targetPitch = 0.06; state.targetCamDist = 3.45; state.targetLookY = 0.98; }
    else if (cam === 'upper') { state.targetYaw = 0; state.targetPitch = 0.05; state.targetCamDist = 2.05; state.targetLookY = 1.38; }
    else if (cam === 'face') { state.targetYaw = 0; state.targetPitch = 0.04; state.targetCamDist = 1.15; state.targetLookY = 1.66; }
    else if (cam === 'side') { state.targetYaw = Math.PI * 0.5; state.targetPitch = 0.06; state.targetCamDist = 3.45; state.targetLookY = 0.98; }
    else if (cam === 'back') { state.targetYaw = Math.PI; state.targetPitch = 0.06; state.targetCamDist = 3.45; state.targetLookY = 0.98; }
    else if (cam === 'top') { state.targetYaw = 0.35; state.targetPitch = 0.72; state.targetCamDist = 3.2; state.targetLookY = 1.02; }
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

  const bgImg = loadedBgImages.get(state.bgTheme);
  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    const imgAsp = bgImg.naturalWidth / bgImg.naturalHeight;
    const dstAspBg = w / h;
    let bw = w, bh = h;
    if (imgAsp > dstAspBg) { bh = h; bw = h * imgAsp; } else { bw = w; bh = w / imgAsp; }
    ctx.drawImage(bgImg, (w - bw) * 0.5, (h - bh) * 0.5, bw, bh);
  }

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

// Full 360° spherical orbit (horizontal + vertical drag) & smooth wheel/pinch zoom
let dragging = false;
let prevX = 0;
let prevY = 0;
const activePointers = new Map();
let prevPinchDist = 0;

canvas.addEventListener('pointerdown', (e) => {
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  dragging = true;
  prevX = e.clientX;
  prevY = e.clientY;
  canvas.classList.add('grabbing');
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (!activePointers.has(e.pointerId)) return;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (activePointers.size === 2) {
    const [p1, p2] = Array.from(activePointers.values());
    const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
    if (prevPinchDist > 0) {
      const delta = (prevPinchDist - dist) * 0.008;
      state.targetCamDist = THREE.MathUtils.clamp(state.targetCamDist + delta, 1.0, 5.4);
    }
    prevPinchDist = dist;
    return;
  }

  if (!dragging) return;
  state.targetYaw -= (e.clientX - prevX) * 0.01;
  state.targetPitch = THREE.MathUtils.clamp(state.targetPitch + (e.clientY - prevY) * 0.0075, -0.42, 0.98);
  prevX = e.clientX;
  prevY = e.clientY;
});

function endPointer(e) {
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) prevPinchDist = 0;
  if (activePointers.size === 0) {
    dragging = false;
    canvas.classList.remove('grabbing');
  }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  state.targetCamDist = THREE.MathUtils.clamp(state.targetCamDist + e.deltaY * 0.0032, 1.0, 5.4);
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
  state.pitch += (state.targetPitch - state.pitch) * Math.min(1, rawDt * 10);
  state.camDist += (state.targetCamDist - state.camDist) * Math.min(1, rawDt * 8);
  state.lookY += (state.targetLookY - state.lookY) * Math.min(1, rawDt * 8);

  doll.root.rotation.y = 0;
  doll.update(dt, elapsed, true);
  if (customModel) customModel.update(dt, elapsed);

  if (state.weather !== 'none') {
    const pos = snowGeo.attributes.position;
    for (let i = 0; i < snowCount; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      if (state.weather === 'rain') {
        y -= dt * 2.4;
        x -= dt * 0.28;
        if (y < 0) { y = 3.0; x = (Math.random() - 0.5) * 4.2; }
      } else if (state.weather === 'sun' || state.weather === 'sunset') {
        y += dt * 0.14;
        x += Math.sin(elapsed * 0.8 + i) * dt * 0.05;
        if (y > 3.0) y = 0.05;
      } else if (state.weather === 'moon') {
        y += Math.sin(elapsed * 0.7 + i * 0.5) * dt * 0.08;
        x += Math.cos(elapsed * 0.6 + i) * dt * 0.06;
        if (y < 0.1) y = 2.8;
        if (y > 3.0) y = 0.2;
      } else if (state.weather === 'petals') {
        y -= dt * 0.42;
        x += Math.sin(elapsed * 1.6 + i) * dt * 0.22;
        if (y < 0) { y = 3.0; x = (Math.random() - 0.5) * 4.2; }
      } else {
        // snow
        y -= dt * 0.32;
        x += Math.sin(elapsed + i) * dt * 0.06;
        if (y < 0) y = 3.0;
      }
      pos.setXY(i, x, y);
    }
    pos.needsUpdate = true;
  }

  // Spherical 360° camera orbit around (0, lookY, 0)
  const cosP = Math.cos(state.pitch);
  const camX = Math.sin(state.yaw) * cosP * state.camDist;
  const camY = Math.max(0.18, state.lookY + Math.sin(state.pitch) * state.camDist);
  const camZ = Math.cos(state.yaw) * cosP * state.camDist;
  camera.position.set(camX, camY, camZ);
  camera.lookAt(0, state.lookY, 0);
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
