/**
 * DOLL STUDIO — BGM Playlist & Procedural Nature/Ambient Sound Mixer
 * (Campfire, Singing Bowl, Rain, Forest Wind, Wind Chime via Web Audio API)
 */

export const BGM_TRACKS = [
  { id: 'hanok_reading', title: '고요한 서재 (가야금·피아노)', src: './assets/music/hanok_reading.ogg' },
  { id: 'hanok_hall', title: '오후의 스튜디오 (대금·기타)', src: './assets/music/hanok_hall.ogg' },
  { id: 'hanok_rain', title: '창밖 빗소리 (해금·피아노)', src: './assets/music/hanok_rain.ogg' },
  { id: 'hanok_dawn', title: '새벽 안개 (플루트·하프)', src: './assets/music/hanok_dawn.ogg' },
  { id: 'hanok_moonlight', title: '달빛 야상곡 (가야금 독주)', src: './assets/music/hanok_moonlight.ogg' },
  { id: 'hanok_tea', title: '따뜻한 티타임 (기타·칼림바)', src: './assets/music/hanok_tea.ogg' },
  { id: 'hanok_bamboo', title: '대나무 숲 바람 (대금·피아노)', src: './assets/music/hanok_bamboo.ogg' },
  { id: 'hanok_autumn', title: '가을 햇살 (첼로·피아노)', src: './assets/music/hanok_autumn.ogg' },
  { id: 'hanok_winter', title: '겨울밤 오르골 (첼레스타)', src: './assets/music/hanok_winter.ogg' },
  { id: 'hanok_spring', title: '봄날의 산책 (가야금·하프)', src: './assets/music/hanok_spring.ogg' },
];

export const AMBIENT_CHANNELS = [
  { id: 'campfire', label: '모닥불 · 장작', emoji: '🔥' },
  { id: 'singingBowl', label: '싱잉볼', emoji: '🔔' },
  { id: 'rain', label: '빗소리', emoji: '🌧️' },
  { id: 'wind', label: '숲 바람소리', emoji: '🍃' },
  { id: 'chime', label: '풍경 소리', emoji: '🎐' },
];

function createNoiseBuffer(ctx, seconds = 4) {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.04 * white) / 1.04;
    data[i] = last * 3.2;
  }
  return buf;
}

function startCampfire(ctx, master, initialVol) {
  const gain = ctx.createGain();
  gain.gain.value = initialVol * 0.65;
  gain.connect(master);

  const src = ctx.createBufferSource();
  src.buffer = createNoiseBuffer(ctx, 4);
  src.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 340;
  src.connect(lp);
  lp.connect(gain);
  src.start();

  const timer = window.setInterval(() => {
    if (ctx.state !== 'running' || gain.gain.value <= 0.01) return;
    if (Math.random() > 0.62) return;
    const now = ctx.currentTime;
    const popBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.025), ctx.sampleRate);
    const d = popBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.22));
    }
    const pop = ctx.createBufferSource();
    pop.buffer = popBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1200 + Math.random() * 2400;
    bp.Q.value = 1.6;
    const pg = ctx.createGain();
    pg.gain.setValueAtTime((0.18 + Math.random() * 0.35) * gain.gain.value, now);
    pop.connect(bp);
    bp.connect(pg);
    pg.connect(master);
    pop.start(now);
  }, 190);

  return {
    setVolume: (v) => gain.gain.setTargetAtTime(v * 0.65, ctx.currentTime, 0.12),
    stop: () => {
      window.clearInterval(timer);
      try { src.stop(); } catch (_) {}
      gain.disconnect();
    },
  };
}

function startSingingBowl(ctx, master, initialVol) {
  const gain = ctx.createGain();
  gain.gain.value = initialVol * 0.38;
  gain.connect(master);

  const strike = () => {
    if (ctx.state !== 'running' || gain.gain.value <= 0.01) return;
    const now = ctx.currentTime;
    const baseFreqs = [174, 216, 256, 288];
    const f0 = baseFreqs[Math.floor(Math.random() * baseFreqs.length)];
    const partials = [
      { ratio: 1, amp: 0.55, dur: 8.5 },
      { ratio: 1.004, amp: 0.35, dur: 8.2 },
      { ratio: 2.756, amp: 0.18, dur: 5.2 },
      { ratio: 5.404, amp: 0.06, dur: 3.1 },
    ];
    for (const p of partials) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0 * p.ratio, now);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(p.amp, now + 0.08);
      env.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
      osc.connect(env);
      env.connect(gain);
      osc.start(now);
      osc.stop(now + p.dur + 0.1);
    }
  };

  strike();
  const timer = window.setInterval(strike, 7800);
  return {
    setVolume: (v) => gain.gain.setTargetAtTime(v * 0.38, ctx.currentTime, 0.15),
    stop: () => {
      window.clearInterval(timer);
      gain.disconnect();
    },
  };
}

function startRain(ctx, master, initialVol) {
  const gain = ctx.createGain();
  gain.gain.value = initialVol * 0.45;
  gain.connect(master);

  const src = ctx.createBufferSource();
  src.buffer = createNoiseBuffer(ctx, 4);
  src.loop = true;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 650;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 3400;
  src.connect(hp);
  hp.connect(lp);
  lp.connect(gain);
  src.start();

  return {
    setVolume: (v) => gain.gain.setTargetAtTime(v * 0.45, ctx.currentTime, 0.12),
    stop: () => {
      try { src.stop(); } catch (_) {}
      gain.disconnect();
    },
  };
}

function startWind(ctx, master, initialVol) {
  const gain = ctx.createGain();
  gain.gain.value = initialVol * 0.35;
  gain.connect(master);

  const src = ctx.createBufferSource();
  src.buffer = createNoiseBuffer(ctx, 4);
  src.loop = true;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 460;
  bp.Q.value = 2.8;

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.14;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 180;
  lfo.connect(lfoGain);
  lfoGain.connect(bp.frequency);

  src.connect(bp);
  bp.connect(gain);
  src.start();
  lfo.start();

  return {
    setVolume: (v) => gain.gain.setTargetAtTime(v * 0.35, ctx.currentTime, 0.15),
    stop: () => {
      try { src.stop(); lfo.stop(); } catch (_) {}
      gain.disconnect();
    },
  };
}

function startChime(ctx, master, initialVol) {
  const gain = ctx.createGain();
  gain.gain.value = initialVol * 0.22;
  gain.connect(master);
  const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  const ring = () => {
    if (ctx.state !== 'running' || gain.gain.value <= 0.01) return;
    if (Math.random() > 0.65) return;
    const now = ctx.currentTime;
    const freq = notes[Math.floor(Math.random() * notes.length)];
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.45, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
    osc.connect(env);
    env.connect(gain);
    osc.start(now);
    osc.stop(now + 3.5);
  };

  ring();
  const timer = window.setInterval(ring, 2600);
  return {
    setVolume: (v) => gain.gain.setTargetAtTime(v * 0.22, ctx.currentTime, 0.12),
    stop: () => {
      window.clearInterval(timer);
      gain.disconnect();
    },
  };
}

export function createStudioSoundController(onChange) {
  const audio = new Audio();
  audio.volume = 0.36;
  let bgmEnabled = false;
  let trackIndex = 0;

  let ctx = null;
  let master = null;
  const running = {};
  const levels = { campfire: 0, singingBowl: 0, rain: 0, wind: 0, chime: 0 };

  function notify() {
    if (onChange) {
      onChange({
        bgmEnabled,
        trackIndex,
        currentTrack: BGM_TRACKS[trackIndex] || BGM_TRACKS[0],
        levels: { ...levels },
        activeAmbientCount: Object.values(levels).filter((v) => v > 0).length,
      });
    }
  }

  function playCurrent() {
    const t = BGM_TRACKS[trackIndex] || BGM_TRACKS[0];
    if (!audio.src.endsWith(t.src.replace('./', ''))) {
      audio.src = t.src;
      audio.load();
    }
    audio.play().catch(() => {});
  }

  audio.addEventListener('ended', () => {
    trackIndex = (trackIndex + 1) % BGM_TRACKS.length;
    if (bgmEnabled) playCurrent();
    notify();
  });

  audio.addEventListener('error', () => {
    if (trackIndex !== 0) {
      trackIndex = 0;
      if (bgmEnabled) playCurrent();
      notify();
    }
  });

  function toggleBgm() {
    bgmEnabled = !bgmEnabled;
    if (bgmEnabled) playCurrent();
    else audio.pause();
    notify();
  }

  function nextTrack() {
    trackIndex = (trackIndex + 1) % BGM_TRACKS.length;
    if (!bgmEnabled) bgmEnabled = true;
    playCurrent();
    notify();
  }

  function setBgmVolume(v) {
    audio.volume = Math.min(1, Math.max(0, v));
  }

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.85;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function setAmbientLevel(id, v) {
    const clamped = Math.min(1, Math.max(0, v));
    levels[id] = clamped;
    if (clamped <= 0.005) {
      if (running[id]) {
        running[id].stop();
        delete running[id];
      }
      notify();
      return;
    }
    ensureCtx();
    if (running[id]) {
      running[id].setVolume(clamped);
    } else if (id === 'campfire') {
      running[id] = startCampfire(ctx, master, clamped);
    } else if (id === 'singingBowl') {
      running[id] = startSingingBowl(ctx, master, clamped);
    } else if (id === 'rain') {
      running[id] = startRain(ctx, master, clamped);
    } else if (id === 'wind') {
      running[id] = startWind(ctx, master, clamped);
    } else if (id === 'chime') {
      running[id] = startChime(ctx, master, clamped);
    }
    notify();
  }

  function stopAllAmbient() {
    for (const k of Object.keys(running)) {
      running[k].stop();
      delete running[k];
    }
    for (const k of Object.keys(levels)) levels[k] = 0;
    notify();
  }

  return {
    toggleBgm,
    nextTrack,
    setBgmVolume,
    setAmbientLevel,
    stopAllAmbient,
    getState: () => ({
      bgmEnabled,
      trackIndex,
      currentTrack: BGM_TRACKS[trackIndex] || BGM_TRACKS[0],
      levels: { ...levels },
      activeAmbientCount: Object.values(levels).filter((v) => v > 0).length,
    }),
  };
}
