/**
 * Двухтрековая новогодняя музыкальная шкатулка и звуки мини-игры (Web Audio API).
 * Трек 1: Уютная новогодняя шкатулка (Jingle Bells).
 * Трек 2: Вивальди «Зима» (Largo) — секретная пасхалка для подготовки к зачётам.
 * Полностью без внешних аудиофайлов, мгновенный отклик на телефоне.
 */

window.FestiveAudio = (() => {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let timer = null;
  let isPlaying = false;
  let userMuted = false;
  let track = 'festive'; // 'festive' | 'vivaldi'
  let effects = true;
  const prefsKey = 'anya-audio';
  try {
    const pref = JSON.parse(localStorage.getItem(prefsKey) || '{}');
    userMuted = !!pref.muted;
    effects = pref.effects !== false;
    if (pref.track === 'vivaldi') track = pref.track;
  } catch {}
  function savePreferences() {
    try { localStorage.setItem(prefsKey, JSON.stringify({ muted: userMuted, track, effects })); } catch {}
  }
  let step = 0;

  // Трек 1: Jingle Bells (музыкальная шкатулка в C-major)
  const TRACK_FESTIVE = {
    tempoMs: 340,
    baseHz: 523.25,
    notes: [
      { n: 4, c: [-12, -5] }, { n: 4 }, { n: 4 }, { n: null },
      { n: 4, c: [-12, -5] }, { n: 4 }, { n: 4 }, { n: null },
      { n: 4, c: [-12, -5] }, { n: 7 }, { n: 0 }, { n: 2 },
      { n: 4, c: [-12, -8, -5] }, { n: null }, { n: null }, { n: null },
      { n: 5, c: [-7, -3] }, { n: 5 }, { n: 5 }, { n: 5 },
      { n: 5, c: [-12, -5] }, { n: 4 }, { n: 4 }, { n: 4 },
      { n: 4, c: [-10, -5] }, { n: 2 }, { n: 2 }, { n: 4 },
      { n: 2, c: [-10, -5] }, { n: null }, { n: 7 }, { n: null },
      { n: 4, c: [-12, -5] }, { n: 4 }, { n: 4 }, { n: null },
      { n: 4, c: [-12, -5] }, { n: 4 }, { n: 4 }, { n: null },
      { n: 4, c: [-12, -5] }, { n: 7 }, { n: 0 }, { n: 2 },
      { n: 4, c: [-12, -8, -5] }, { n: null }, { n: null }, { n: null },
      { n: 5, c: [-7, -3] }, { n: 5 }, { n: 5 }, { n: 5 },
      { n: 5, c: [-12, -5] }, { n: 4 }, { n: 4 }, { n: 4 },
      { n: 7, c: [-10, -5] }, { n: 7 }, { n: 5 }, { n: 2 },
      { n: 0, c: [-12, -8, -5] }, { n: null }, { n: null }, { n: null }
    ]
  };

  // Трек 2: Вивальди «Зима» (Largo, уютное переложение с мягким пиццикато-аккомпанементом)
  const TRACK_VIVALDI = {
    tempoMs: 410,
    baseHz: 440.0, // A4 (F-major feel shifted warm)
    notes: [
      { n: 3, c: [-9, -2] }, { n: null, c: [-5] }, { n: 3, c: [-9] }, { n: 5, c: [-5] },
      { n: 7, c: [-9, -2] }, { n: 5, c: [-5] }, { n: 3, c: [-9] }, { n: 2, c: [-5] },
      { n: 0, c: [-12, -5] }, { n: null, c: [-8] }, { n: 2, c: [-12] }, { n: 3, c: [-8] },
      { n: 5, c: [-10, -3] }, { n: null, c: [-7] }, { n: 3, c: [-10] }, { n: 2, c: [-7] },
      { n: 0, c: [-14, -7] }, { n: 2, c: [-10] }, { n: 3, c: [-14] }, { n: 5, c: [-10] },
      { n: 7, c: [-12, -5] }, { n: 8, c: [-8] }, { n: 7, c: [-12] }, { n: 5, c: [-8] },
      { n: 3, c: [-9, -2] }, { n: 2, c: [-5] }, { n: 0, c: [-10] }, { n: -2, c: [-5] },
      { n: 0, c: [-12, -9, -5] }, { n: null }, { n: null, c: [-5] }, { n: null }
    ]
  };

  const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.85;
      master.connect(ctx.destination);

      musicGain = ctx.createGain();
      musicGain.gain.value = 0.68;
      musicGain.connect(master);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return true;
  }

  function freq(semitone, base = 523.25) {
    return base * Math.pow(2, semitone / 12);
  }

  function playBell(semitone, { gain = 0.045, duration = 1.35, base = 523.25, dest = musicGain, delay = 0, wave = 'sine' } = {}) {
    if (!ctx || !dest) return;
    const t = ctx.currentTime + delay;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const env = ctx.createGain();

    osc1.type = wave;
    osc2.type = 'triangle';
    const f = freq(semitone, base);
    osc1.frequency.setValueAtTime(f, t);
    osc2.frequency.setValueAtTime(f * 2, t);

    const g2 = ctx.createGain();
    g2.gain.value = 0.14;

    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc1.connect(env);
    osc2.connect(g2);
    g2.connect(env);
    env.connect(dest);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + duration + 0.04);
    osc2.stop(t + duration + 0.04);
  }

  function currentTrackDef() {
    return track === 'vivaldi' ? TRACK_VIVALDI : TRACK_FESTIVE;
  }

  function tick() {
    if (!isPlaying || !ctx || ctx.state !== 'running') return;
    const def = currentTrackDef();
    const item = def.notes[step % def.notes.length];
    step += 1;

    if (item.c) {
      item.c.forEach((semi) => {
        playBell(semi, { gain: 0.017, duration: 1.5, base: def.baseHz });
      });
    }
    if (item.n !== null && item.n !== undefined) {
      playBell(item.n, { gain: 0.044, duration: 1.35, base: def.baseHz });
    }
  }

  function startMusic() {
    if (userMuted) return false;
    if (!ensureContext()) return false;
    if (isPlaying) return true;
    isPlaying = true;
    const def = currentTrackDef();
    tick();
    timer = window.setInterval(tick, def.tempoMs);
    return true;
  }

  function stopMusic() {
    isPlaying = false;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function toggleMusic() {
    userMuted = !userMuted;
    savePreferences();
    if (userMuted) stopMusic();
    else startMusic();
    return isPlaying;
  }

  function switchTrack() {
    track = track === 'festive' ? 'vivaldi' : 'festive';
    step = 0;
    savePreferences();
    stopMusic();
    if (!userMuted) startMusic();
    return track;
  }

  function canPlaySfx() {
    if (!effects) return false;
    return ensureContext();
  }

  // --- Игровые и интерактивные звуковые эффекты ---

  function playBulb(index) {
    if (!canPlaySfx()) return;
    const semi = PENTATONIC[index % PENTATONIC.length];
    playBell(semi, { gain: 0.052, duration: 1.05, base: 659.25, dest: master });
  }

  // A short filtered noise burst, shaped by a series of gain peaks.
  function texture(duration, frequency, peaks, volume, q = 1) {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate*duration), ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1;
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), env = ctx.createGain();
    src.buffer = buffer;
    filter.type='bandpass';
    filter.frequency.value=frequency;
    filter.Q.value=q;
    const t=ctx.currentTime;
    peaks.forEach((v,i)=>env.gain.linearRampToValueAtTime(v*volume,t+i*duration/(peaks.length-1)));
    src.connect(filter).connect(env).connect(master);
    src.start(t);
  }

  function playPaper() {
    if (!canPlaySfx()) return;
    texture(.54, 2650, [0,.6,.15,.2,.95,.38,.5,.1,0], .095);
    texture(.35, 1050, [0,.5,.12,.7,.4,0], .09);
  }

  function playPurr(catIndex = 0) {
    if (!canPlaySfx()) return;
    const t=ctx.currentTime, bass=ctx.createOscillator(), gain=ctx.createGain();
    bass.type='triangle';
    bass.frequency.value=88+catIndex*9;
    gain.gain.value=0;
    for(let i=0;i<26;i++){
      const v=.052*Math.sin(Math.PI*i/26);
      gain.gain.linearRampToValueAtTime(v,t+i*.04+.014);
      gain.gain.linearRampToValueAtTime(v*.22,t+i*.04+.039);
    }
    gain.gain.linearRampToValueAtTime(0,t+1.05);
    bass.connect(gain).connect(master);bass.start(t);bass.stop(t+1.06);
    texture(1,380,[0,.7,1,.5,.8,.2,0],.15);
  }

  function playGavel() {
    if (!canPlaySfx()) return;
    [0, 0.14].forEach((offset) => {
      const t = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195, t);
      osc.frequency.exponentialRampToValueAtTime(64, t + 0.09);
      env.gain.setValueAtTime(0.11, t);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      osc.connect(env).connect(master);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  function playObjection() {
    if (!canPlaySfx()) return;
    playGavel();
    [0, 4, 7, 12].forEach((semi, idx) => {
      playBell(semi, { gain: 0.055, duration: 0.55, base: 440, dest: master, delay: idx * 0.025, wave: 'triangle' });
    });
  }

  function playTypeTick(speakerIdx = 0) {
    if (!canPlaySfx()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'triangle';
    const pitches = [430, 510, 360];
    const base = pitches[speakerIdx % 3] + (Math.random() - 0.5) * 32;
    osc.frequency.setValueAtTime(base, t);
    env.gain.setValueAtTime(0.018, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
    osc.connect(env).connect(master);
    osc.start(t);
    osc.stop(t + 0.038);
  }

  function playStamp() {
    if (!canPlaySfx()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, t);
    osc.frequency.exponentialRampToValueAtTime(58, t + 0.11);
    env.gain.setValueAtTime(0.08, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(env).connect(master);
    osc.start(t);
    osc.stop(t + 0.16);
    playBell(12, { gain: 0.032, duration: 0.55, base: 523.25, dest: master, delay: 0.05 });
  }

  // Нарастающая высота тона при серии комбо в мини-игре
  function playCatch(combo = 1) {
    if (!canPlaySfx()) return;
    const idx = Math.min(PENTATONIC.length - 1, Math.max(0, combo - 1));
    const semi = PENTATONIC[idx];
    playBell(semi, { gain: 0.052, duration: 0.52, base: 587.33, dest: master });
    if (combo >= 4) {
      playBell(semi + 7, { gain: 0.028, duration: 0.55, base: 587.33, dest: master, delay: 0.045 });
    }
  }

  function playKatana() {
    if (!canPlaySfx()) return;
    [7, 12, 16, 19].forEach((semi, idx) => {
      playBell(semi, { gain: 0.04, duration: 0.72, base: 659.25, dest: master, delay: idx * 0.04 });
    });
  }

  function playFever() {
    if (!canPlaySfx()) return;
    playFizz();
    [0, 4, 7, 11, 14, 16].forEach((semi, idx) => {
      playBell(semi, { gain: 0.044, duration: 0.85, base: 523.25, dest: master, delay: idx * 0.05 });
    });
  }

  function playBowlBonk() {
    if (!canPlaySfx()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.18);
    env.gain.setValueAtTime(0.085, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(env).connect(master);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  function playFizz() {
    if (!canPlaySfx()) return;
    const t = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.42);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3400;
    filter.Q.value = 1.4;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.055, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);

    noise.connect(filter).connect(env).connect(master);
    noise.start(t);
  }

  function playSealBreak() {
    if (!canPlaySfx()) return;
    [0, 4, 7, 12].forEach((semi, idx) => {
      playBell(semi, { gain: 0.048, duration: 0.95, base: 523.25, dest: master, delay: idx * 0.07 });
    });
  }

  function playAchievement() {
    if (!canPlaySfx()) return;
    [4, 7, 11, 16].forEach((semi, idx) => {
      playBell(semi, { gain: 0.052, duration: 1.05, base: 523.25, dest: master, delay: idx * 0.085 });
    });
  }

  function playVictory67() {
    if (!canPlaySfx()) return;
    [0, 4, 7, 12, 16, 19].forEach((semi, idx) => {
      playBell(semi, { gain: 0.052, duration: 1.15, base: 523.25, dest: master, delay: idx * 0.07 });
    });
  }

  function playCelebration() {
    if (!canPlaySfx()) return;
    [0, 4, 7, 11, 12, 16].forEach((semi, idx) => {
      playBell(semi, { gain: 0.045, duration: 1.25, base: 523.25, dest: master, delay: idx * 0.06 });
    });
  }

  // Мягкий уютный шаг по деревянному полу (чередующийся тон Л/П)
  function playStep(side = 0) {
    if (!canPlaySfx()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'triangle';
    const base = side % 2 === 0 ? 148 : 166;
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(62, t + 0.045);
    env.gain.setValueAtTime(0.026, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    osc.connect(env).connect(master);
    osc.start(t);
    osc.stop(t + 0.065);
    if (!side && Math.random()<.42) texture(.22,570,[0,1,.15,.65,.2,0],.065,7);
  }

  // Лёгкий весёлый прыжок
  function playJump() {
    if (!canPlaySfx()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.11);
    env.gain.setValueAtTime(0.042, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    osc.connect(env).connect(master);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  // Перезвон новогодней ёлки при встряхивании
  function playTreeShake() {
    if (!canPlaySfx()) return;
    [7, 11, 14, 19].forEach((semi, idx) => {
      playBell(semi, { gain: 0.038, duration: 0.78, base: 659.25, dest: master, delay: idx * 0.055 });
    });
  }

  return {
    startMusic,
    stopMusic,
    toggleMusic,
    switchTrack,
    getTrack: () => track,
    isPlaying: () => isPlaying,
    isMuted: () => userMuted,
    hasEffects: () => effects,
    toggleEffects: () => { effects = !effects; savePreferences(); },
    playBulb,
    playPurr,
    playPaper,
    playGavel,
    playObjection,
    playTypeTick,
    playStamp,
    playCatch,
    playKatana,
    playFever,
    playBowlBonk,
    playFizz,
    playSealBreak,
    playAchievement,
    playVictory67,
    playCelebration,
    playStep,
    playJump,
    playTreeShake
  };
})();
