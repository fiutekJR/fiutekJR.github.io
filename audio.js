/**
 * Музыка сцен, новогодняя шкатулка и звуки мини-игры (Web Audio API).
 * Трек 1: Уютная новогодняя шкатулка (Jingle Bells).
 * Трек 2: Вивальди «Зима» (Largo) — секретная пасхалка для подготовки к зачётам.
 * Шкатулка, Вивальди и базовые эффекты работают без внешних аудиофайлов.
 * Набор голосов и шагов загружается отдельно и не блокирует игру.
 */

window.FestiveAudio = (() => {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let musicDuck = null;
  let timer = null;
  let effectsGain = null;
  let catGain = null;
  let activeCall = null;
  let speechLevels = null;
  let juryGain = null;
  let bowed = null;
  let nextAt = 0;
  let lastPurr = -Infinity;
  let musicRequested = false;
  let background = document.hidden;
  let userMuted = false;
  let track = 'festive';
  let effects = true;
  let musicVolume = 75;
  let effectsVolume = 60;
  const prefsKey = 'anya-audio';
  try {
    const pref = JSON.parse(localStorage.getItem(prefsKey) || '{}');
    userMuted = !!pref.muted;
    effects = pref.effects !== false;
    if (Number.isInteger(pref.musicVolume) && pref.musicVolume > 0 && pref.musicVolume <= 100) musicVolume = pref.musicVolume;
    if (Number.isInteger(pref.effectsVolume) && pref.effectsVolume > 0 && pref.effectsVolume <= 100) effectsVolume = pref.effectsVolume;
    if (pref.track === 'vivaldi') track = pref.track;
  } catch {}
  // Музыка комнаты хранится между визитами. У суда, подарков и письма свои темы.
  let homeTrack = track;
  let scene = 'home';
  let musicBus = null;
  let playingTrack = null;
  let loopSource = null;
  let loopEpoch = 0;
  let pausedAt = 0;
  const scores = {
    court:  { file: 'council', length: 40, gain: .178 },
    box:    { file: 'parcels', length: 48 * 60 / 114, gain: .17 },
    game:   { file: 'chase', length: 64 * 60 / 136, gain: .176 },
    letter: { file: 'letter', length: 52.32, intro: 7.32, gain: .15 }
  };
  const buffers = new Map();
  const loading = new Set();
  const fadingLoops = new Set();

  function savePreferences() {
    try { localStorage.setItem(prefsKey, JSON.stringify({ muted: userMuted, track: homeTrack, effects, musicVolume, effectsVolume })); } catch {}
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
  // RV 297, II. Le Cène, Amsterdam, 1725, plate 520. BnF scans, solo p. 16,
  // violin I p. 13 and continuo p. 10. https://imslp.org/wiki/Special:ImagefromIndex/310709
  // Each bar has a solo, two pizzicato figures and a bass pitch per beat.
  // Pitches use MIDI numbers. A bare pitch lasts one sixteenth, [pitch, length]
  // sustains it and 0 marks a rest. Both violin parts sound an octave lower.
  const LARGO_BARS = [
    [[[75,2],82,80,[79,2],77,75,[77,2],[70,2],[0,2],[70,2]], [75,79,82,79], [74,77,82,77], [51,51,46,46]],
    [[80,79,77,75,[74,2],[80,2],[80,2],[79,2],[0,2],[79,2]], [74,77,80,77], [75,79,82,79], [46,46,51,51]],
    [[[77,2],79,80,[82,2],84,86,[75,2],77,79,[80,2],82,84], [77,74,82,80,79,77,75,74], [79,72,80,79,77,75,74,72], [50,50,48,48]],
    [[[74,2],75,77,[79,2],80,82,[72,2],74,75,[77,2],79,75], [77,70,79,77,75,74,72,70], [75,68,77,75,74,72,70,69], [46,46,44,45]],
    [[[74,5],70,69,70,[77,5],70,69,70], [74,77,82,77], [74,77,82,77], [46,46,46,46]],
    [[[79,5],70,69,70,[81,5],77,75,77], [75,79,82,79], [77,81,84,81], [51,51,51,51]],
    [[[82,3],70,[0,2],[82,2],82,80,79,77,75,74,72,70], [74,77,82,77], [72,77,82,77], [46,46,41,41]],
    [[[72,6],[70,2],[70,4],[0,4]], [72,77,81,77], [70,74,77,74], [41,41,46,46]],
    [[[70,2],77,75,[74,2],72,70,[72,2],[65,2],[0,2],[65,2]], [70,74,77,74], [69,72,77,72], [46,46,41,41]],
    [[75,74,72,70,[69,2],[75,2],[75,2],[74,2],[0,2],[70,2]], [69,72,75,72], [74,77,82,77], [41,41,46,46]],
    [[80,79,77,75,[74,2],[80,2],[80,2],[79,2],[0,2],[79,2]], [74,77,80,77], [75,79,82,79], [46,46,51,51]],
    [[[72,2],74,75,[77,2],79,80,[74,2],75,77,[79,2],80,82], [75,80,75,80,77,80,77,82], [77,82,77,82,79,82,79,82], [44,44,46,46]],
    [[[75,2],77,79,[80,2],82,84,[74,4],[0,2],74,75], [79,84,79,84,80,84,80,84], [74,77,82,77], [48,48,46,46]],
    [[77,74,72,70,79,80,82,79,[77,2],[70,2],[0,2],74,75], [74,77,82,77,75,79,82,75], [74,77,82,77], [46,46,46,46]],
    [[77,74,72,70,79,80,82,79,[77,2],[70,2],[0,2],77,82], [74,77,82,77,75,79,82,75], [74,77,82,77], [46,46,46,46]],
    [[[79,2],77,75,[74,3],75,[75,8]], [75,79,82,75,74,77,82,77], [75,79,82,79], [39,46,39,39]],
    [[[75,16]], [70,75,79,75], [67,70,75,70], [39,39,39,39]],
    [[[75,10],[0,6]], [67,70,75], [], [39]]
  ];
  const TRACK_VIVALDI = {
    tempoMs: 60000 / (52 * 4),
    notes: LARGO_BARS.flatMap(([solo, first, second, bass]) => {
      const steps = Array.from({ length: 16 }, () => ({}));
      let i = 0;
      for (const note of solo) {
        const [pitch, length] = Array.isArray(note) ? note : [note, 1];
        if (pitch) steps[i].solo = { pitch: pitch - 12, length };
        i += length;
      }
      for (const [half, pattern] of [first, second].entries()) {
        for (let j = 0; j < 8; j++) {
          const pitch = pattern[pattern.length === 4 ? j % 4 : j];
          if (pitch) steps[half * 8 + j].pluck = pitch - 12;
        }
      }
      bass.forEach((pitch, beat) => { steps[beat * 4].bass = pitch; });
      return steps;
    })
  };

  const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

  // Retire the entire channel, including voices scheduled slightly ahead.
  // A new channel never reopens a note that was muted a moment ago.
  function fadeOut(channel, seconds = .024) {
    if (!channel) return;
    if (ctx.state !== 'running') {
      channel.disconnect();
      return;
    }
    const now = ctx.currentTime;
    const initial = channel.gain.value;
    channel.gain.cancelScheduledValues(now);
    channel.gain.setValueAtTime(initial, now);
    channel.gain.linearRampToValueAtTime(0, now + seconds);
    window.setTimeout(() => channel.disconnect(), seconds * 1000 + 80);
  }

  function channel(level, destination = master) {
    const node = ctx.createGain();
    node.gain.value = level;
    node.connect(destination);
    return node;
  }

  function ensureContext() {
    if (background || document.hidden) return false;
    if (ctx?.state === 'closed') {
      pauseMusic();
      silenceEffects();
      ctx = null;
      lastPurr = -Infinity;
    }
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      try {
        ctx = new AudioCtx();
        master = ctx.createGain();
        master.gain.value = 0.85;
        master.connect(ctx.destination);
        musicDuck = channel(1);
        const harmonics = [0, 1, .32, .19, .095, .05, .028, .009];
        bowed = ctx.createPeriodicWave(new Float32Array(harmonics.length), new Float32Array(harmonics));
        ctx.onstatechange = syncPlayback;
      } catch {
        ctx?.close().catch(() => {});
        ctx = null;
        return false;
      }
    }
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      // Mobile browsers may require another gesture after a call or screen lock.
      ctx.resume().catch(() => {});
    }
    return true;
  }

  function freq(semitone, base = 523.25) {
    return base * Math.pow(2, semitone / 12);
  }

  function playBell(semitone, { gain = 0.045, duration = 1.35, base = 523.25, dest = musicGain, at = ctx.currentTime, delay = 0, wave = 'sine' } = {}) {
    if (!ctx || !dest) return;
    const t = at + delay;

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

  // A slow attack on the solo contrasts with the short raindrops underneath.
  function playString(pitch, t, duration, level, legato) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.setPeriodicWave(bowed);
    osc.frequency.value = freq(pitch - 69, 440);
    env.gain.setValueAtTime(0, t);
    if (legato) {
      const attack = Math.min(0.095, duration * 0.16);
      env.gain.linearRampToValueAtTime(level, t + attack);
      env.gain.linearRampToValueAtTime(level * .78, t + duration * .83);
      env.gain.linearRampToValueAtTime(0, t + duration + .045);
      // A restrained vibrato only on sustained notes.
      for (let i = 1; i * .095 < duration; i++) {
        osc.detune.linearRampToValueAtTime((i % 2 ? 1 : -1) * Math.min(6, i), t + i * .095);
      }
    } else {
      env.gain.linearRampToValueAtTime(level, t + .008);
      env.gain.exponentialRampToValueAtTime(.0001, t + duration);
      env.gain.linearRampToValueAtTime(0, t + duration + .02);
    }
    osc.connect(env).connect(musicGain);
    osc.start(t);
    osc.stop(t + duration + .06);
  }

  function playMusicStep(def, index, at) {
    const item = def.notes[index];
    if (def === TRACK_VIVALDI) {
      const sixteenth = def.tempoMs / 1000;
      if (item.solo) {
        const { pitch, length } = item.solo;
        playString(pitch, at, length * sixteenth, length > 1 ? .037 : .031, true);
      }
      if (item.pluck) playString(item.pluck, at, .46, index % 4 === 0 ? .017 : .012, false);
      if (item.bass) playString(item.bass, at, sixteenth * 5, .032, false);
      return;
    }
    item.c?.forEach(semi => playBell(semi, { gain: .017, duration: 1.5, base: def.baseHz, at }));
    if (item.n != null) playBell(item.n, { gain: .044, duration: 1.35, base: def.baseHz, at });
  }

  function currentTrackDef() {
    return playingTrack === 'vivaldi' ? TRACK_VIVALDI : TRACK_FESTIVE;
  }

  // The audio clock sets the rhythm. Timers only refill a small lookahead
  // window. After a long frame, never fire a backlog of notes all at once.
  function tick() {
    if (!musicGain || ctx.state !== 'running') return;
    const def = currentTrackDef();
    const now = ctx.currentTime;
    if (nextAt < now) nextAt = now + .012;
    while (nextAt < now + .20) {
      playMusicStep(def, step, nextAt);
      step = (step + 1) % def.notes.length;
      nextAt += def.tempoMs / 1000;
    }
  }

  function isPlaying() {
    return !!musicGain && ctx?.state === 'running';
  }

  // Декодируем по мере прохождения. В памяти остаются максимум две фонограммы.
  // Поздний ответ от предыдущей локации никогда не запускает её музыку.
  async function prepareScene(id) {
    const cue = scores[id];
    if (!cue || buffers.has(id) || loading.has(id) || userMuted || !musicRequested || !ctx) return;
    loading.add(id);
    const request = new AbortController();
    const timeout = window.setTimeout(() => request.abort(), 12000);
    try {
      const response = await fetch('assets/music/' + cue.file + '.mp3?v=1', { signal: request.signal });
      if (!response.ok) return;
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      // На обоих концах файла записано по 180 мс музыки за границей петли.
      if (Math.abs(buffer.duration - cue.length - .36) > .12) return;
      if (buffers.size >= 2) {
        const oldest = [...buffers.keys()].find(key => key !== track);
        buffers.delete(oldest);
      }
      buffers.set(id, buffer);
    } catch {
      // При обрыве связи остаётся встроенная мелодия. Следующий визит повторит загрузку.
    } finally {
      window.clearTimeout(timeout);
      loading.delete(id);
      if (id === track && musicRequested && !userMuted && !background && !document.hidden && ctx?.state === 'running') {
        playSelectedTrack(true);
        window.dispatchEvent(new Event('festive-audio-change'));
      }
    }
  }

  function retireTrack(seconds, remember) {
    if (!musicGain) return;
    if (loopSource) {
      if (remember) {
        const cue = scores[playingTrack];
        const intro = cue.intro || 0;
        const elapsed = Math.max(0, ctx.currentTime - loopEpoch);
        pausedAt = elapsed < intro ? elapsed : intro + (elapsed - intro) % (cue.length - intro);
      }
      const source = loopSource;
      fadingLoops.add(source);
      source.onended = () => fadingLoops.delete(source);
      source.stop(ctx.currentTime + (ctx.state === 'running' ? seconds : 0));
      loopSource = null;
    } else {
      window.clearInterval(timer);
      timer = null;
      // Pick up from the start of the current beat, even if its first note
      // was scheduled but not yet heard when the page became hidden.
      const def = currentTrackDef();
      if (nextAt - def.tempoMs / 1000 > ctx.currentTime) {
        step = (step + def.notes.length - 1) % def.notes.length;
      }
      if (playingTrack === 'vivaldi') step -= step % 4;
    }
    fadeOut(musicGain, seconds);
    musicGain = null;
    playingTrack = null;
  }

  function pauseMusic() {
    // Гасим и хвост предыдущей сцены, если нажали «выкл.» во время перехода.
    for (const source of fadingLoops) {
      source.stop(ctx.currentTime + (ctx.state === 'running' ? .024 : 0));
    }
    retireTrack(.024, true);
    fadeOut(musicBus);
    musicBus = null;
  }

  function playSelectedTrack(loadFinished = false) {
    const cue = scores[track];
    const buffer = buffers.get(track);
    if (cue && !buffer && !loadFinished) {
      prepareScene(track);
      // При быстром входе в игру не вставляем обрывок шкатулки между двумя темами.
      if (playingTrack) return;
    }
    const id = cue && !buffer ? homeTrack : track;
    if (id === playingTrack) return;
    const changing = !!playingTrack;
    const fade = changing ? (id === 'letter' ? .72 : .38) : .035;
    if (changing) {
      retireTrack(fade, false);
      step = pausedAt = 0;
    }
    if (!musicBus) musicBus = channel(musicVolume / 100, musicDuck);
    musicGain = channel(0, musicBus);
    const now = ctx.currentTime;
    musicGain.gain.setValueAtTime(0, now);
    musicGain.gain.linearRampToValueAtTime(1, now + fade);
    playingTrack = id;
    nextAt = now + .016;
    if (buffer) {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      // Some mobile decoders include MP3 encoder delay at the front.
      const head = .18 + Math.max(0, Math.min(.0345, buffer.duration - cue.length - .36));
      source.loopStart = head + (cue.intro || 0);
      source.loopEnd = head + cue.length;
      source.connect(channel(cue.gain, musicGain));
      loopEpoch = nextAt - pausedAt;
      source.start(nextAt, head + pausedAt);
      loopSource = source;
    } else {
      tick();
      timer = window.setInterval(tick, 45);
    }
  }

  function setScene(id) {
    if (scene === id || (id !== 'home' && !Object.hasOwn(scores, id))) return;
    scene = id;
    track = id === 'home' ? homeTrack : id;
    step = pausedAt = 0;
    syncPlayback();
  }

  // Отдельная огибающая не затрагивает сохранённую громкость или ритм музыки.
  function duckForVoice(seconds) {
    if (!musicDuck || ctx.state === 'closed') return;
    const gain = musicDuck.gain;
    const now = ctx.currentTime;
    const current = gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(current, now);
    if (seconds > 0) {
      const level = 1 - .27 * Math.min(1, effectsVolume / 60);
      gain.linearRampToValueAtTime(level, now + .06);
      gain.setValueAtTime(level, now + seconds);
    }
    gain.linearRampToValueAtTime(1, now + seconds + .21);
  }

  function silenceEffects() {
    stopAnya();
    duckForVoice(0);
    fadeOut(effectsGain);
    effectsGain = null;
    lastPurr = -Infinity;
    catGain = juryGain = null;
    activeCall = null;
  }

  function syncPlayback() {
    if (background || document.hidden || ctx?.state !== 'running') {
      pauseMusic();
      silenceEffects();
    } else if (musicRequested && !userMuted) {
      playSelectedTrack();
    } else {
      pauseMusic();
    }
    window.dispatchEvent(new Event('festive-audio-change'));
  }

  function startMusic() {
    if (userMuted) return false;
    musicRequested = true;
    if (ensureContext()) syncPlayback();
    return isPlaying();
  }

  function stopMusic() {
    musicRequested = false;
    syncPlayback();
  }

  function toggleMusic() {
    userMuted = isPlaying();
    savePreferences();
    if (userMuted) stopMusic();
    else startMusic();
    return isPlaying();
  }

  function switchTrack() {
    track = track === 'vivaldi' ? (scene === 'home' ? 'festive' : scene) : 'vivaldi';
    if (scene === 'home') homeTrack = track;
    step = pausedAt = 0;
    savePreferences();
    if (!userMuted) startMusic();
    return track;
  }

  function toggleEffects() {
    effects = !effects;
    if (effects) ensureContext();
    else silenceEffects();
    savePreferences();
  }

  // The switches remember the last nonzero level. Sliding to zero mutes
  // just that channel and raising the slider enables it again.
  function setVolume(kind, level) {
    if (!Number.isInteger(level) || level < 0 || level > 100) return;
    if (kind === 'music') {
      userMuted = level === 0;
      if (userMuted) stopMusic();
      else {
        musicVolume = level;
        if (!isPlaying()) startMusic();
        else musicBus.gain.setTargetAtTime(level / 100, ctx.currentTime, .012);
      }
    } else if (kind === 'effects') {
      if (level && !effects) ensureContext();
      effects = level > 0;
      if (!effects) silenceEffects();
      else {
        effectsVolume = level;
        if (effectsGain) effectsGain.gain.setTargetAtTime(level / 100, ctx.currentTime, .012);
      }
    }
    savePreferences();
  }

  function activate(inRoom) {
    if (inRoom && !userMuted) musicRequested = true;
    if (!musicRequested && !effects) return;
    if (ctx?.state === 'running' && (!musicRequested || isPlaying())) return;
    if (ensureContext()) syncPlayback();
  }

  function canPlaySfx() {
    // Never queue game events while audio is blocked or the screen is locked.
    if (!effects || background || document.hidden || ctx?.state !== 'running') return false;
    if (!effectsGain) effectsGain = channel(effectsVolume / 100);
    return true;
  }

  function setBackground(hidden) {
    background = hidden;
    if (!hidden && musicRequested && !userMuted) ensureContext();
    syncPlayback();
  }
  document.addEventListener('visibilitychange', () => setBackground(document.hidden));
  window.addEventListener('pagehide', () => setBackground(true));
  window.addEventListener('pageshow', () => setBackground(document.hidden));

  // --- Игровые и интерактивные звуковые эффекты ---

  // Один монофайл для всей комнаты. Границы фрагментов заданы в миллисекундах.
  // Декодируем до первого касания, не запуская звук и не задерживая вход в игру.
  let roomSounds = null;
  async function loadRoomSounds() {
    try {
      const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const response = await fetch('assets/room/sounds.wav?v=2');
      if (!response.ok) return;
      const bytes = await response.arrayBuffer();
      const decoder = new OfflineContext(1, 1, 16000);
      roomSounds = await decoder.decodeAudioData(bytes);
      // Громкость каждого отрезка в 20 мс нужна только для мимики судей.
      const pcm = roomSounds.getChannelData(0);
      const size = Math.round(roomSounds.sampleRate / 50);
      speechLevels = new Float32Array(Math.ceil(pcm.length / size));
      for (let i = 0; i < pcm.length; i++) speechLevels[Math.floor(i / size)] += pcm[i] * pcm[i];
      for (let i = 0; i < speechLevels.length; i++) {
        speechLevels[i] = Math.min(1, Math.sqrt(speechLevels[i] / size) * 4.7);
      }
    } catch {
      // При медленной сети, ошибке загрузки или запуске с диска остаётся синтез.
    }
  }
  loadRoomSounds();

  function playClip([offset, length], rate, level, destination = effectsGain, delay = 0) {
    const source = ctx.createBufferSource();
    source.buffer = roomSounds;
    source.playbackRate.value = rate;
    source.connect(channel(level, destination));
    const at = ctx.currentTime + .004 + delay;
    source.start(at, offset / 1000, length / 1000);
    return at;
  }

  // У каждого кота свои интонации и короткая тихая реплика для шёпота.
  const calls = [
    { lines: [[0, 820, 1.12], [830, 560, 1.1]], quiet: [4440, 410, 1.12] },  // Рыжик
    { lines: [[1400, 640, 1], [2050, 680, .97]], quiet: [4860, 440, 1] },     // Пломбир
    { lines: [[5890, 530, 1.24], [2740, 680, .89]], quiet: [5310, 570, 1.28] } // Дымок
  ];
  const turns = [0, 0, 0];

  // Четыре коротких электронных звука в конце общего файла. Это тембр Ани.
  const chirps = [[9270,63],[9370,71],[9470,54],[9570,67]];
  let anyaVoice = null;

  function stopAnya() {
    if (!anyaVoice) return;
    const { bus, sources, end } = anyaVoice;
    anyaVoice = null;
    if (ctx.currentTime < end) {
      // Снимаем и звуки следующих букв, даже если нажатие было очень быстрым.
      for (const source of sources) source.stop(ctx.currentTime + .016);
      duckForVoice(0);
    }
    fadeOut(bus, .015);
  }

  function playAnya(text, kind = 'reply') {
    stopAnya();
    const line = text.toLowerCase();
    const question = line.includes('?');
    const shy = line.endsWith('…');
    const stepMs = kind === 'reply' ? 23 : 21;
    const times = [];
    const beats = [];
    let ms = 0;
    for (let i=0; i<line.length; i++) {
      const ch = line[i];
      times.push(ms);
      // Соседние гласные не должны превращаться в сплошной писк.
      if (/[аеёиоуыэюяaeiou0-9]/.test(ch) && (!beats.length || ms - beats.at(-1).time >= 74)) {
        const vowel = /[аaя]/.test(ch) ? 0 : /[оуюou]/.test(ch) ? 1 : /[иыi]/.test(ch) ? 2 : 3;
        beats.push({ time: beats.length ? ms : 0, vowel });
      }
      ms += /[.!?…]/.test(ch) ? 83 : /[,;:]/.test(ch) ? 60 : stepMs;
    }
    const last = beats.length - 1;
    const duration = Math.max(ms, (beats[last]?.time || 0) + 85);
    const start = performance.now();
    const typing = {
      duration,
      visible() {
        const elapsed = performance.now() - start;
        if (elapsed >= duration) return text.length;
        const next = times.findIndex(t => t > elapsed);
        return next < 0 ? text.length : next;
      }
    };
    if (!beats.length || !canPlaySfx()) return typing;

    const bus = channel(kind === 'room' ? .94 : 1, effectsGain);
    const sources = [];
    const now = ctx.currentTime + .006;
    anyaVoice = { bus, sources, end: now + duration / 1000 };
    duckForVoice(duration / 1000);
    for (const [i, beat] of beats.entries()) {
      const final = i === last;
      const at = now + beat.time / 1000;
      const rise = final && question ? 1.27 : final && shy ? .85 : final ? .95 : 1;
      const rate = rise * (1 + Math.sin(i*2.35 + line.length)*.057);
      const level = (final && shy ? .059 : i % 2 ? .085 : .1);
      const [offset,length] = chirps[beat.vowel];
      if (roomSounds && roomSounds.duration >= (offset+length)/1000) {
        const voice = ctx.createBufferSource();
        voice.buffer = roomSounds;
        voice.playbackRate.value = rate;
        voice.connect(channel(level,bus));
        voice.start(at, offset/1000, length/1000);
        sources.push(voice);
      } else {
        // До загрузки файла реплика остаётся отзывчивой на медленном соединении.
        const osc = ctx.createOscillator(), env = channel(0,bus);
        const hz = [410,355,486,390][beat.vowel] * rate;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(hz, at);
        osc.frequency.exponentialRampToValueAtTime(hz*.9, at+.05);
        env.gain.setValueAtTime(0,at);
        env.gain.linearRampToValueAtTime(level*.54,at+.005);
        env.gain.linearRampToValueAtTime(0,at+.058);
        osc.connect(env);
        osc.start(at);
        osc.stop(at+.062);
        sources.push(osc);
      }
    }
    return typing;
  }

  function stopVoices() {
    stopAnya();
    duckForVoice(0);
    fadeOut(catGain);
    fadeOut(juryGain);
    catGain = juryGain = null;
    activeCall = null;
  }

  function playCatVoice(index, tone = 'talk') {
    if (!calls[index] || !canPlaySfx()) return;
    stopAnya();
    if (!roomSounds) return playPurr(index);
    // Новая реплика плавно сменяет предыдущую даже при быстрых нажатиях.
    fadeOut(catGain);
    catGain = channel(1, effectsGain);
    const cat = calls[index];
    const short = tone === 'whisper' || tone === 'aside';
    const clip = tone === 'grumble' ? [3430, 1000, 1.28]
      : short ? cat.quiet : cat.lines[turns[index]++ % cat.lines.length];
    const speed = clip[2] * (.97 + Math.random() * .06);
    const level = tone === 'whisper' ? .088 : tone === 'aside' ? .106 : .137;
    duckForVoice(clip[1] / 1000 / speed);
    const at = playClip(clip, speed, level, catGain);
    activeCall = { index, at, speed, offset: clip[0], length: clip[1] };
    if (tone === 'pet') playPurr(index, catGain);
  }

  function getCatVoiceLevel(index) {
    if (!activeCall || activeCall.index !== index || !speechLevels) return 0;
    const { at, speed, offset, length } = activeCall;
    const ms = (ctx.currentTime - at) * 1000 * speed;
    if (ms < 0 || ms >= length) return 0;
    return speechLevels[Math.floor((offset + ms) / 20)] || 0;
  }

  function playJury() {
    stopAnya();
    if (!canPlaySfx()) return;
    if (!roomSounds) return playPurr(1);
    fadeOut(juryGain);
    juryGain = channel(1, effectsGain);
    duckForVoice(.7);
    // Сначала слышно судью, потом отзываются два котёнка с задних рядов.
    playClip([2740, 680], 1.18, .076, juryGain, .15);
    playClip(calls[0].quiet, 1.29, .094, juryGain, .35);
  }

  function playBulb(index) {
    if (!canPlaySfx()) return;
    const semi = PENTATONIC[index % PENTATONIC.length];
    playBell(semi, { gain: 0.052, duration: 1.05, base: 493.88, dest: effectsGain });
  }

  // A short filtered noise burst, shaped by a series of gain peaks.
  function texture(duration, frequency, peaks, volume, q = 1, delay = 0) {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate*duration), ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1;
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), env = ctx.createGain();
    src.buffer = buffer;
    filter.type='bandpass';
    filter.frequency.value=frequency;
    filter.Q.value=q;
    const t = ctx.currentTime + .005 + delay;
    env.gain.value = 0;
    env.gain.setValueAtTime(peaks[0] * volume, t);
    for (let i = 1; i < peaks.length; i++) {
      env.gain.linearRampToValueAtTime(peaks[i] * volume, t + i * duration / (peaks.length - 1));
    }
    src.connect(filter).connect(env).connect(effectsGain);
    src.start(t);
  }

  function playPaper() {
    if (!canPlaySfx()) return;
    texture(.54, 2650, [0,.6,.15,.2,.95,.38,.5,.1,0], .095);
    texture(.35, 1050, [0,.5,.12,.7,.4,0], .09);
  }

  function playHeadPat() {
    if (!canPlaySfx()) return;
    texture(.25, 1280, [0, .35, 1, .46, .22, 0], .027, .7);
    playBell(0, { gain: .027, duration: .46, base: 740, dest: effectsGain, delay: .04 });
  }

  function playMap() {
    if (!canPlaySfx()) return;
    texture(.21, 1480, [0,.8,.2,.6,.1,0], .07);
    texture(.15, 3200, [0,.6,.1,.3,0], .045, 1, .055);
  }

  function playFrost() {
    if (!canPlaySfx()) return;
    texture(.52, 4200, [0,.32,.4,.65,.3,.5,0], .04, 2);
    playBell(0, { base: 880, gain: .027, duration: .8, dest: effectsGain });
    playBell(7, { base: 880, gain: .019, duration: .96, dest: effectsGain, delay: .16 });
  }

  function playShutter() {
    if (!canPlaySfx()) return;
    texture(.065, 2050, [0,1,.25,.5,0], .115, .9);
    texture(.09, 1170, [0,1,.33,.2,0], .14, .8, .075);
  }

  function playPurr(catIndex = 0, voice = null) {
    if (!canPlaySfx() || (!voice && ctx.currentTime - lastPurr < .35)) return;
    lastPurr = ctx.currentTime;
    if (roomSounds) {
      // При поглаживании мурчание звучит под голосом и затихает вместе с ним.
      const speed = [1.13, 1.03, .95][catIndex] || 1;
      playClip([7960, 1300], speed, voice ? .082 : .134, voice || effectsGain);
      return;
    }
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
    bass.connect(gain).connect(effectsGain);bass.start(t);bass.stop(t+1.06);
    texture(1,380,[0,.7,1,.5,.8,.2,0],.15);
  }

  function playGavel() {
    if (!canPlaySfx()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(245, t);
    osc.frequency.exponentialRampToValueAtTime(84, t + .085);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(.105, t + .003);
    env.gain.exponentialRampToValueAtTime(.0001, t + .15);
    osc.connect(env).connect(effectsGain);
    osc.start(t);
    osc.stop(t + .16);
    texture(.075, 1150, [0,1,.3,.12,0], .135, 1.6);
  }

  function playDice(bounce = 0) {
    if (!canPlaySfx()) return;
    // С каждым отскоком кубик касается стола тише и чаще.
    // Момент удара задаёт сама анимация, включая остановку при выходе из зала.
    const level = .13 * Math.pow(.76, bounce);
    texture(.031, bounce % 2 ? 2620 : 3060, [0, 1, .32, .12, 0], level, 1.8);
    texture(.046, 730, [0, 1, .42, .11, 0], level * 1.3, 3.2);
  }

  function playObjection() {
    if (!canPlaySfx()) return;
    [0, 4, 7, 12].forEach((semi, idx) => {
      playBell(semi, { gain: 0.055, duration: 0.55, base: 440, dest: effectsGain, delay: idx * 0.025, wave: 'triangle' });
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
    env.gain.setValueAtTime(0.012, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
    osc.connect(env).connect(effectsGain);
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
    osc.connect(env).connect(effectsGain);
    osc.start(t);
    osc.stop(t + 0.16);
    playBell(12, { gain: 0.032, duration: 0.55, base: 523.25, dest: effectsGain, delay: 0.05 });
  }

  // Нарастающая высота тона при серии комбо в мини-игре
  function playCatch(combo = 1) {
    if (!canPlaySfx()) return;
    const idx = Math.min(PENTATONIC.length - 1, Math.max(0, combo - 1));
    const semi = PENTATONIC[idx];
    playBell(semi, { gain: 0.052, duration: 0.52, base: 440, dest: effectsGain });
    if (combo >= 4) {
      playBell(semi + 7, { gain: 0.028, duration: 0.55, base: 440, dest: effectsGain, delay: 0.045 });
    }
  }

  function playKatana() {
    if (!canPlaySfx()) return;
    [7, 12, 16, 19].forEach((semi, idx) => {
      playBell(semi, { gain: 0.04, duration: 0.72, base: 493.88, dest: effectsGain, delay: idx * 0.04 });
    });
  }

  function playFever() {
    if (!canPlaySfx()) return;
    playFizz();
    [0, 4, 7, 11, 14, 16].forEach((semi, idx) => {
      playBell(semi, { gain: 0.044, duration: 0.85, base: 523.25, dest: effectsGain, delay: idx * 0.05 });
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
    osc.connect(env).connect(effectsGain);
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

    noise.connect(filter).connect(env).connect(effectsGain);
    noise.start(t);
  }

  function playSealBreak() {
    if (!canPlaySfx()) return;
    texture(.14, 1580, [0,1,.15,.65,.1,0], .11);
    texture(.44, 2970, [0,.5,.13,.8,.4,.23,0], .055, 1, .12);
    [0, 4, 7, 12].forEach((semi, idx) => {
      playBell(semi, { gain: 0.048, duration: 0.95, base: 523.25, dest: effectsGain, delay: idx * 0.07 });
    });
  }

  function playAchievement() {
    if (!canPlaySfx()) return;
    [4, 7, 11, 16].forEach((semi, idx) => {
      playBell(semi, { gain: 0.052, duration: 1.05, base: 523.25, dest: effectsGain, delay: idx * 0.085 });
    });
  }

  function playVictory67() {
    if (!canPlaySfx()) return;
    [0, 4, 7, 12, 16, 19].forEach((semi, idx) => {
      playBell(semi, { gain: 0.052, duration: 1.15, base: 523.25, dest: effectsGain, delay: idx * 0.07 });
    });
  }

  function playCelebration() {
    if (!canPlaySfx()) return;
    [0, 4, 7, 11, 12, 16].forEach((semi, idx) => {
      playBell(semi, { gain: 0.045, duration: 1.25, base: 523.25, dest: effectsGain, delay: idx * 0.06 });
    });
  }

  // Мягкий уютный шаг по деревянному полу (чередующийся тон Л/П)
  const footfalls = [
    [[6430, 190], [6830, 190], [7230, 190]],
    [[6630, 190], [7030, 190], [7430, 190]]
  ];
  const strides = [0, 0];

  function playStep(side = 0, location = 'home', running = false) {
    if (!canPlaySfx()) return;
    const pitch = location === 'court' ? .94 : location === 'box' ? 1.18 : 1.07;
    const level = running ? .066 : location === 'box' ? .097 : .127;
    if (roomSounds) {
      const foot = side % 2;
      const clip = footfalls[foot][strides[foot]++ % footfalls[foot].length];
      playClip(clip, pitch * (.96 + Math.random() * .08), level);
    } else {
      footTap(side, level);
    }
    // Короткое шуршание подошвы поверх стука каблука.
    texture(.095, location === 'box' ? 1850 : 1270, [0, .3, 1, .32, 0], level * (.095 + Math.random() * .07), .8, .008);
  }

  function playLanding(location = 'home') {
    if (!canPlaySfx()) return;
    if (roomSounds) playClip([7630, 320], location === 'box' ? 1.14 : 1, .164);
    else footTap(0, .16);
    texture(.17, 1080, [0, 1, .37, .54, .12, 0], .041);
  }

  function footTap(side, level) {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'triangle';
    const base = side % 2 === 0 ? 375 : 424;
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(145, t + 0.055);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(level * .7, t + .004);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    osc.connect(env).connect(effectsGain);
    osc.start(t);
    osc.stop(t + 0.065);
  }

  function playLocked() {
    if (!canPlaySfx()) return;
    texture(.085, 670, [0, 1, .12, 0], .14, 2);
    texture(.092, 480, [0, 1, .16, 0], .135, 2, .084);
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
    osc.connect(env).connect(effectsGain);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  // Перезвон новогодней ёлки при встряхивании
  function playTreeShake() {
    if (!canPlaySfx()) return;
    [7, 11, 14, 19].forEach((semi, idx) => {
      playBell(semi, { gain: 0.038, duration: 0.78, base: 493.88, dest: effectsGain, delay: idx * 0.055 });
    });
  }

  return {
    activate,
    startMusic,
    stopMusic,
    toggleMusic,
    switchTrack,
    setScene,
    prepareScene,
    getTrack: () => track,
    isPlaying,
    isMuted: () => userMuted,
    hasEffects: () => effects,
    toggleEffects,
    setVolume,
    getMusicVolume: () => userMuted ? 0 : musicVolume,
    getEffectsVolume: () => effects ? effectsVolume : 0,
    playMap,
    playFrost,
    playShutter,
    playBulb,
    playHeadPat,
    playPurr,
    playAnya,
    stopAnya,
    playCatVoice,
    getCatVoiceLevel,
    playJury,
    stopVoices,
    playPaper,
    playGavel,
    playDice,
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
    playLanding,
    playLocked,
    playJump,
    playTreeShake
  };
})();
