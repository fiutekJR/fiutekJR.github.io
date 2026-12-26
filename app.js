/**
 * Контроллер живой новогодней 2D-комнаты Кошачьего совета.
 * Связывает RoomWorld (ходьба + мини-игра на Canvas), FestiveAudio (музыка сцен и звуки),
 * кастомные модальные карточки (чтобы тосты и салют всегда были ПОВЕРХ них!),
 * точечное обновление описи, подтверждение сброса и приветственную волну гирлянды.
 */

(() => {
  const C = window.SITE_CONTENT;
  const AudioFX = window.FestiveAudio;
  const World = window.RoomWorld;

  const STORAGE_KEY = 'anya_ny_room_v3';
  const secretGoal = C.achievements.find(a => a.id === 'agent-67').target;
  const bulbGoal = C.achievements.find(a => a.id === 'garland').target;

  const ICONS = {
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    music: '<svg viewBox="0 0 24 24"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
    candy: '<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="5"/><path d="M7 10L3 7v10l4-3"/><path d="M17 10l4-3v10l-4-3"/><path d="M10 10l4 4"/></svg>',
    can: '<svg viewBox="0 0 24 24"><rect x="7" y="4" width="10" height="17" rx="3"/><path d="M7 8h10"/><path d="M10 4l1.5-2h3"/><path d="M11 12.5c1.6-1 3.2.5 2 2.4-1.2 1.8-3 1.2-2.8-.6"/></svg>',
    paw: '<svg viewBox="0 0 24 24"><circle cx="7" cy="9" r="1.7"/><circle cx="11" cy="6.8" r="1.7"/><circle cx="15.3" cy="7.5" r="1.7"/><circle cx="18.2" cy="11" r="1.6"/><path d="M12 11.8c-2.6 0-5 2.4-4.7 4.7.2 1.5 1.8 2.2 3.3 1.9.9-.2 1.9-.2 2.8 0 1.5.3 3.1-.4 3.3-1.9.3-2.3-2.1-4.7-4.7-4.7Z"/></svg>',
    compass: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polygon points="15.5,8.5 13.6,13.6 8.5,15.5 10.4,10.4"/></svg>',
    box: '<svg viewBox="0 0 24 24"><path d="M3 9h18v11H3z"/><path d="M2 5h20v4H2z"/><path d="M12 5v15"/><path d="M12 5c-1.5-2.5-4.5-2.5-4.5-.5S10 5 12 5Z"/><path d="M12 5c1.5-2.5 4.5-2.5 4.5-.5S14 5 12 5Z"/></svg>',
    star67: '<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.4 6 .8-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6L3.4 9.2l6-.8L12 3Z"/></svg>',
    amphora: '<svg viewBox="0 0 24 24"><path d="M8 3h8M10 3v3c0 2-4 3-4 7 0 3 2 5 4 7v1h4v-1c2-2 4-4 4-7 0-4-4-5-4-7V3M9 7C2 4 1 11 6 13M15 7c7-3 8 4 3 6M7 11h10M7 15h10"/></svg>',
    bulb: '<svg viewBox="0 0 24 24"><path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.2 1.4 1.3 2.4h5c.1-1 .6-1.8 1.3-2.4A6 6 0 0 0 12 3Z"/></svg>',
    gamepad: '<svg viewBox="0 0 24 24"><rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M7.5 10v4M5.5 12h4"/><circle cx="15.8" cy="11" r="1"/><circle cx="18" cy="13" r="1"/></svg>',
    spark: '<svg viewBox="0 0 24 24"><path d="M12 2l2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1L12 2Z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 13l4.5 4.5L19 7.5"/></svg>',
    wpCheck: '<svg class="wp-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7.5"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    tree: '<svg viewBox="0 0 24 24"><path d="M12 3l5 7h-3l4 6H6l4-6H7l5-7Z"/><path d="M12 16v5"/></svg>'
  };

  const STATION_ICONS = {
    cats: ICONS.paw,
    tree: ICONS.tree,
    box: ICONS.box,
    letter: ICONS.mail,
    finale: ICONS.spark
  };

  const placeBtn = document.getElementById('place-name');
  const settings = document.getElementById('settings');
  const evidenceView = document.getElementById('evidence-view');
  evidenceView.addEventListener('click', (e) => {
    if (e.target === evidenceView || e.target.closest('button,img')) evidenceView.close();
  });
  const settingsBtn = document.getElementById('btn-settings');
  const effectsBtn = document.getElementById('btn-effects');
  const els = {
    appShell: document.querySelector('.app-shell'),
    garland: document.getElementById('garland'),
    snowCanvas: document.getElementById('snow-canvas'),
    worldStage: document.getElementById('world-stage'),
    courtHeader: document.getElementById('court-header'),
    courtStatusPill: document.getElementById('court-status-pill'),
    btnLeaveCourt: document.getElementById('btn-leave-court'),
    boxHeader: document.getElementById('box-header'),
    boxStatusPill: document.getElementById('box-status-pill'),
    btnLeaveBox: document.getElementById('btn-leave-box'),
    btnBoxPlay: document.getElementById('btn-box-play'),
    courtDock: document.getElementById('court-dock'),
    sceneCurtain: document.getElementById('scene-curtain'),
    worldCanvas: document.getElementById('world-canvas'),
    worldHint: document.getElementById('world-hint'),
    gameOverlay: document.getElementById('game-overlay'),
    roomHeader: document.getElementById('room-header'),
    roomTitle: document.getElementById('room-title'),
    visitedPill: document.getElementById('visited-pill'),
    gameHud: document.getElementById('game-hud'),
    gScore: document.getElementById('g-score'),
    gCombo: document.getElementById('g-combo'),
    gFever: document.getElementById('g-fever'),
    gProgressTrack: document.getElementById('g-progress-track'),
    gProgressFill: document.getElementById('g-progress-fill'),
    gFeverTrack: document.getElementById('g-fever-track'),
    gFeverFill: document.getElementById('g-fever-fill'),
    gTicker: document.getElementById('g-ticker'),
    btnExitGame: document.getElementById('btn-exit-game'),
    waypoints: document.getElementById('waypoints'),
    controlsExplore: document.getElementById('controls-explore'),
    controlsGame: document.getElementById('controls-game'),
    btnLeft: document.getElementById('btn-left'),
    btnRight: document.getElementById('btn-right'),
    btnAction: document.getElementById('btn-action'),
    btnActionIcon: document.getElementById('btn-action-icon'),
    btnActionLabel: document.getElementById('btn-action-label'),
    thumbSlider: document.getElementById('thumb-slider'),
    thumbKnob: document.getElementById('thumb-knob'),
    thumbHint: document.getElementById('thumb-hint'),
    toast: document.getElementById('toast'),
    fx: document.getElementById('fx-layer'),
    btnAwards: document.getElementById('btn-awards'),
    awardsCount: document.getElementById('awards-count'),
    btnTrack: document.getElementById('btn-track'),
    trackLabel: document.getElementById('track-label'),
    btnMusic: document.getElementById('btn-music'),
    musicVolume: document.getElementById('music-volume'),
    effectsVolume: document.getElementById('effects-volume'),
    stationModal: document.getElementById('station-modal'),
    stationBody: document.getElementById('station-body'),
    awardsModal: document.getElementById('awards-modal'),
    dialogTitle: document.getElementById('awards-dialog-title'),
    awardsSummary: document.getElementById('awards-summary'),
    secret67Bar: document.getElementById('secret-67-bar'),
    awardsList: document.getElementById('awards-list'),
    btnCloseAwards: document.getElementById('btn-close-awards'),
    btnDoneAwards: document.getElementById('btn-done-awards'),
    btnReset: document.getElementById('btn-reset-progress')
  };

  function defaultState() {
    return {
      welcomeSeen: false,
      hintSeen: false,
      visitedStations: [],
      roomCompleteCelebrated: false,
      photoDate: null,
      councilChoice: null,
      pendingCouncilChoice: null,
      appealId: null,
      appealCompleted: false,
      gameCompleted: false,
      boxUnlocked: false,
      bestTimeSec: 0,
      letterOpen: false,
      checkedGifts: [],
      expandedGift: null,
      pattedCats: [],
      noteEarned: false,
      totalCatTaps: 0,
      catQuoteIndex: {},
      treeShakes: 0,
      bulbTaps: 0,
      litBulbs: [],
      secrets67: [],
      achievements: []
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const data = JSON.parse(raw);
      const defaults = defaultState();
      const saved = { ...defaults, ...data, catQuoteIndex: {} };
      // Повреждение одного списка не должно блокировать вход или сбрасывать остальной прогресс.
      for (const [key, value] of Object.entries(defaults)) {
        if (Array.isArray(value) && !Array.isArray(saved[key])) saved[key] = value;
      }
      // Раньше записку можно было получить прямо в финале, погладив каждого котёнка
      // или собрав три награды. Оставляем доступ тем, кто уже его получил.
      if (data.noteEarned === undefined && saved.letterOpen) {
        saved.noteEarned = saved.achievements.length >= 3 || saved.achievements.includes('all-cats');
      }
      // В прежних сохранениях об апелляции говорит только поправка к решению.
      if (saved.appealId) saved.appealCompleted = true;
      return saved;
    } catch {
      return defaultState();
    }
  }

  const state = loadState();
  let currentSheet = null;
  let backRequest = null;
  let currentNear = null;
  let toastTimer = null;
  let bubbleTimer = null;
  let resetConfirmTimer = null;
  let resetConfirmPending = false;
  let userMovedOnce = false;

  // Временное состояние живого мини-суда Кошачьего совета
  let councilStep = 'q1'; // 'q1' | 'r1' | 'whisper' | 'q2' | 'r2' | 'decree'
  let councilReply1 = null;
  let councilReply2 = null;
  let councilJustStamped = false;
  let appealCase = null;
  let courtCueTimers = [];
  let cancelCourtRoll = null;
  let juryTapIdx = 0;
  let curtainTimers = [];
  let curtainFinishCb = null;
  let revealLine = null;
  let typeTimer = null;
  let typeFullText = '';

  function isInCouncilLocation() {
    return Boolean(els.appShell && els.appShell.classList.contains('in-council'));
  }

  function isInBoxLocation() {
    return Boolean(els.appShell && els.appShell.classList.contains('in-box'));
  }

  function clearCourtCues() {
    cancelCourtRoll?.();
    cancelCourtRoll = null;
    AudioFX.stopAnya();
    courtCueTimers.forEach((id) => clearTimeout(id));
    courtCueTimers = [];
  }

  function actorKeyByIdx(idx) {
    return ['ryzhik', 'plombir', 'dymok'][idx] || 'plombir';
  }

  function clearCurtainTimers() {
    curtainTimers.forEach((id) => clearTimeout(id));
    curtainTimers = [];
  }

  function finishCurtainNow() {
    // Касание во время перехода завершает его ровно один раз.
    if (!curtainFinishCb) return;
    clearCurtainTimers();
    const cb = curtainFinishCb;
    curtainFinishCb = null;
    cb();
    if (els.sceneCurtain) {
      els.sceneCurtain.classList.remove('visible');
      curtainTimers.push(window.setTimeout(() => {
        els.sceneCurtain.hidden = true;
        els.sceneCurtain.className = 'scene-curtain quick-fade';
        els.sceneCurtain.innerHTML = '';
      }, 240));
    }
  }

  function stopTypewriter() {
    revealLine = null;
    if (typeTimer) {
      clearInterval(typeTimer);
      typeTimer = null;
    }
  }

  function finishTypewriterNow() {
    stopTypewriter();
    const el = document.getElementById('court-line');
    if (el && typeFullText) {
      el.textContent = typeFullText;
      el.classList.remove('typing');
    }
  }

  // Сначала Аня произносит выбранную реплику, затем отвечают судьи.
  // Первое нажатие во время печати раскрывает фразу. Судьи ждут кнопки «Продолжить».
  function sayAnswer(text, face, next, roll = null) {
    clearCourtCues();
    hideToast();
    stopTypewriter();
    world.clearCourtBubbles();
    world.setCourtTalking(null);
    world.setCourtWhispering(false);
    const timed = AudioFX.playAnya(text);
    const panel = document.createElement('div');
    panel.className = 'court-box anya-answer is-typing';
    panel.innerHTML = '<button type="button" class="anya-portrait" aria-label="Погладить Аню на портрете"><img alt=""></button>' +
      '<span class="anya-words"><b>Аня</b><span></span></span>' +
      '<button type="button" class="court-next-btn">Показать целиком</button>';
    panel.querySelector('.anya-portrait img').src = 'assets/game/mini-anya-' + face + '.png';
    const line = panel.querySelector('.anya-words span');
    if (roll) {
      const hint = document.createElement('small');
      hint.className = 'roll-hint';
      hint.textContent = roll.hint;
      panel.insertBefore(hint, panel.lastElementChild);
    }
    world.bindPatButton(panel.querySelector('.anya-portrait'));
    const button = panel.querySelector('.court-next-btn');
    button.setAttribute('aria-description', 'Аня. ' + text + (roll ? ' ' + roll.hint : ''));
    const keyboard = els.courtDock.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    els.courtDock.replaceChildren(panel);
    els.courtDock.scrollTop = 0;
    const showFullAnswer = () => {
      stopTypewriter();
      line.textContent = text;
      panel.classList.remove('is-typing');
      button.textContent = roll ? 'Бросить кубик' : 'Продолжить';
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      showFullAnswer();
    } else {
      const reveal = () => {
        const n = timed.visible();
        if (n >= text.length) showFullAnswer();
        else line.textContent = text.slice(0, n);
      };
      revealLine = () => { AudioFX.stopAnya(); showFullAnswer(); };
      typeTimer = window.setInterval(reveal, 20);
      reveal();
    }
    if (keyboard) button.focus({preventScroll:true});
    button.onclick = () => {
      if (!panel.isConnected || els.courtDock.hidden || !isInCouncilLocation()) return;
      const focusNext = button.matches(':focus-visible');
      clearCourtCues();
      if (roll) showCharismaRoll(roll, next);
      else next();
      if (focusNext) focusCourtAction();
    };
  }

  // Сначала показываем, что дал бросок. Реплика судьи ждёт следующего нажатия.
  function showCharismaRoll(roll, next) {
    const panel = document.createElement('div');
    panel.className = 'court-box charisma-roll';
    panel.innerHTML = `
      <div class="roll-tray">
        <div class="roll-die" aria-hidden="true">
          <canvas width="144" height="156"></canvas>
        </div>
        <div class="roll-result" role="status" aria-atomic="true"></div>
      </div>
      <button type="button" class="court-next-btn" aria-disabled="true">Бросок на харизму…</button>`;
    const button = panel.querySelector('button');
    const die = panel.querySelector('canvas');
    els.courtDock.replaceChildren(panel);
    els.courtDock.scrollTop = 0;
    els.courtDock.dataset.step = 'roll';
    function land() {
      cancelCourtRoll = null;
      if (!panel.isConnected || els.courtDock.hidden || !isInCouncilLocation()) return;
      panel.classList.add('landed');
      panel.querySelector('.roll-result').innerHTML = `
        <span>Харизма</span><strong>20 из 20!</strong><p>${roll.result}</p>`;
      button.removeAttribute('aria-disabled');
      button.textContent = 'Дальше';
      AudioFX.playFrost();
      world.setPlayerEmotion('happy', 2);
      button.onclick = () => {
        if (!panel.isConnected || els.courtDock.hidden || !isInCouncilLocation()) return;
        const keyboard = button.matches(':focus-visible');
        next();
        if (keyboard) focusCourtAction();
      };
    }
    if (window.rollCourtDie) {
      cancelCourtRoll = window.rollCourtDie(die, AudioFX.playDice, land);
    } else {
      die.hidden = true;
      land();
    }
  }

  function startTypewriter(text, speakerIdx) {
    stopTypewriter();
    typeFullText = text || '';
    const el = document.getElementById('court-line');
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishTypewriterNow();
      return;
    }
    el.textContent = '';
    el.classList.add('typing');
    revealLine = finishTypewriterNow;
    let i = 0;
    typeTimer = window.setInterval(() => {
      i += 1;
      el.textContent = typeFullText.slice(0, i);
      if (i > 16 && typeFullText[i - 2] === ' ') AudioFX.playTypeTick(speakerIdx);
      if (i >= typeFullText.length) finishTypewriterNow();
    }, 36);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        welcomeSeen: state.welcomeSeen,
        hintSeen: state.hintSeen,
        visitedStations: state.visitedStations,
        roomCompleteCelebrated: state.roomCompleteCelebrated,
        photoDate: state.photoDate,
        councilChoice: state.councilChoice,
        pendingCouncilChoice: state.pendingCouncilChoice,
        appealId: state.appealId,
        appealCompleted: state.appealCompleted,
        gameCompleted: state.gameCompleted,
        boxUnlocked: state.boxUnlocked,
        bestTimeSec: state.bestTimeSec,
        letterOpen: state.letterOpen,
        checkedGifts: state.checkedGifts,
        pattedCats: state.pattedCats,
        noteEarned: state.noteEarned,
        totalCatTaps: state.totalCatTaps,
        treeShakes: state.treeShakes,
        bulbTaps: state.bulbTaps,
        litBulbs: state.litBulbs,
        secrets67: state.secrets67,
        achievements: state.achievements
      }));
    } catch {}
  }

  function waveGarland() {
    const bulbs = Array.from(els.garland.querySelectorAll('.bulb-btn:not([inert])'));
    bulbs.forEach((b, idx) => {
      window.setTimeout(() => {
        b.classList.add('lit');
        window.setTimeout(() => b.classList.remove('lit'), 320);
      }, idx * 70);
    });
  }

  function markVisited(id) {
    if (!state.visitedStations.includes(id)) {
      state.visitedStations.push(id);
      saveState();
      world.setVisited(state.visitedStations);
      renderWaypoints();

      if (state.visitedStations.length >= C.world.stations.length && !state.roomCompleteCelebrated) {
        state.roomCompleteCelebrated = true;
        saveState();
        els.visitedPill.classList.remove('pulse');
        void els.visitedPill.offsetWidth;
        els.visitedPill.classList.add('pulse');
        waveGarland();
        world.celebrateRoomComplete();
        showToast(C.world.roomCompleteToast, 3400);
      }
    }
  }

  function hideToast() {
    clearTimeout(toastTimer);
    els.toast.hidden = true;
  }

  function showToast(text, duration = 2900, award = false) {
    els.toast.classList.toggle('award-notice', award);
    clearTimeout(toastTimer);
    els.toast.textContent = text;
    els.toast.hidden = false;
    els.toast.style.animation = 'none';
    void els.toast.offsetWidth;
    els.toast.style.animation = '';
    toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, duration);
  }

  els.toast.addEventListener('click', hideToast);

  // Записка идёт после основного письма. Погладить Аню можно и раньше,
  // в любой комнате или на её портрете. Считаются и прошлые встречи.
  function earnNote() {
    if (state.noteEarned) return;
    state.noteEarned = true;
    saveState();
    if (!state.letterOpen) return;
    if (els.courtDock.hidden && els.stationModal.hidden && els.awardsModal.hidden) {
      showToast('У дивана тебя ждёт записка.', 3000);
    }
    if (!els.awardsModal.hidden) refreshNoteButton(noteButton);
    refreshFinale();
  }

  function noteReady() {
    return state.letterOpen && state.noteEarned;
  }

  function refreshNoteButton(button) {
    button.hidden = !state.letterOpen;
    button.classList.toggle('note-hint', !noteReady());
    if (noteReady()) {
      button.textContent = 'Открыть секретную записку';
    } else {
      button.innerHTML = `<span class="note-portrait"><img src="assets/game/mini-anya.png" alt=""></span>
        <span>Секретная записка<small>Погладь Аню, чтобы открыть</small></span>
        <img class="note-heart" src="assets/ui/blue-heart.svg" alt="">`;
    }
  }

  function bindNoteButton(button) {
    // При поглаживании браузер может не прислать click. Засчитываем жест при
    // отпускании пальца, а читать даём по следующему отдельному нажатию.
    let pointer = null;
    let handled = false;
    function pet() {
      AudioFX.playHeadPat();
      earnNote();
      floatPetHeart(button, button.clientWidth * .42, 0, true);
      floatPetHeart(button, button.clientWidth * .57, 8, true);
    }
    button.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      handled = false;
      if (noteReady() || !state.letterOpen) return;
      pointer = e.pointerId;
      button.setPointerCapture(pointer);
      button.classList.add('petting');
    });
    function release(e) {
      if (e.pointerId !== pointer) return;
      pointer = null;
      button.classList.remove('petting');
      if (e.type !== 'pointerup' || noteReady()) return;
      handled = true;
      const rect = button.getBoundingClientRect();
      if (e.clientY < rect.top - 10 || e.clientY > rect.bottom + 10 ||
          e.clientX < rect.left - 10 || e.clientX > rect.right + 10) return;
      pet();
    }
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
    button.addEventListener('click', e => {
      if (!state.letterOpen || (handled && e.detail)) return;
      if (noteReady()) Keepsakes.bonus();
      else pet();
    });
  }

  function refreshFinale() {
    if (currentSheet !== 'finale') return;
    const sheet = els.stationBody;
    sheet.querySelector('.finale-summary b').textContent = state.achievements.length + '/' + C.achievements.length;
    refreshNoteButton(sheet.querySelector('.bonus-note'));
    sheet.querySelectorAll('.cat-hit').forEach((button, i) => {
      const cat = C.cats[i];
      const petted = !state.achievements.includes('all-cats') && state.pattedCats.includes(cat.id);
      button.classList.toggle('found-cat', petted);
      button.setAttribute('aria-label', petted ? cat.name + ' уже поглажен' : 'Погладить котёнка: ' + cat.name);
    });
  }

  function letterRewardText() {
    if (noteReady()) return 'У дивана тебя ждёт записка.';
    return C.achievements.find(a => a.id === 'letter-opened').title;
  }

  function unlockAchievement(id, { sound = true, toast = true } = {}) {
    if (state.achievements.includes(id)) return false;
    state.achievements.push(id);
    saveState();
    updateHud();
    refreshFinale();
    const letterStatus = els.stationBody.querySelector('.letter-award span');
    if (letterStatus) letterStatus.textContent = letterRewardText();
    const meta = C.achievements.find((a) => a.id === id);
    if (meta) {
      if (sound) AudioFX.playAchievement();
      const complete = state.achievements.length === C.achievements.length;
      if (toast) {
        let message = `${C.ui.awardsUnlockedToastPrefix} ${meta.title}`;
        if (complete) message = C.finale.allFoundBonus;
        showToast(message, complete ? 3900 : 3100, true);
      }
      els.btnAwards.classList.remove('pulse');
      void els.btnAwards.offsetWidth;
      els.btnAwards.classList.add('pulse');
    }
    return true;
  }

  function recordSecret67(key, toastText, x, y) {
    if (!state.secrets67.includes(key)) {
      state.secrets67.push(key);
      saveState();
    }
    spawnSparkles(x || window.innerWidth / 2, y || window.innerHeight * 0.42, 14, true);
    if (currentSheet === 'finale') {
      const secrets = els.stationBody.querySelector('.finale-summary span:nth-child(2) b');
      if (secrets) secrets.textContent = Math.min(secretGoal, state.secrets67.length) + '/' + secretGoal;
    }
    const unlocked = state.secrets67.length >= secretGoal && unlockAchievement('agent-67');
    // Уведомление о награде важнее подсказки об отдельной находке.
    if (!unlocked && toastText) showToast(toastText, 3100);
  }

  function showVolume(input, value) {
    input.value = value;
    input.style.setProperty('--level', value + '%');
    input.setAttribute('aria-valuetext', value + '%');
  }

  const melodies = {
    festive: C.ui.musicFestive, vivaldi: C.ui.musicVivaldi, court: 'Кошачий марш',
    box: 'Вальс подарков', game: 'Лови на 67', letter: 'Сияние'
  };

  function updateHud() {
    els.awardsCount.textContent = `${state.achievements.length}/${C.achievements.length}`;
    const playing = AudioFX.isPlaying();
    effectsBtn.setAttribute('aria-pressed', String(AudioFX.hasEffects()));
    const track = AudioFX.getTrack();
    els.btnMusic.setAttribute('aria-pressed', String(playing));
    showVolume(els.musicVolume, AudioFX.getMusicVolume());
    showVolume(els.effectsVolume, AudioFX.getEffectsVolume());
    els.trackLabel.textContent = melodies[track];
    els.btnTrack.classList.toggle('is-vivaldi', track === 'vivaldi');
    els.btnTrack.title = track === 'vivaldi' ? 'Вернуть музыку этой сцены' : 'Выбрать Вивальди «Зима»';
    els.btnTrack.setAttribute('aria-label', 'Мелодия: ' + melodies[track] + '. ' + els.btnTrack.title);
  }

  /* ========================================================================
     Искры, салют, гирлянда и снег
     ======================================================================== */

  function spawnSparkles(x, y, count = 12, include67 = false) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#62be9c', '#8bd3f6', '#f39291', '#459f7d', '#ffd27a'];
    for (let i = 0; i < count; i += 1) {
      const node = document.createElement('span');
      node.className = 'fx-particle';
      if (include67 && i === 0) {
        node.textContent = C.meta.secretNumber;
        node.style.fontFamily = 'var(--font-display)';
        node.style.fontWeight = '800';
        node.style.fontSize = '18px';
        node.style.color = '#a82e4f';
      } else {
        const size = 6 + Math.random() * 8;
        node.style.width = `${size}px`;
        node.style.height = `${size}px`;
        node.style.borderRadius = i % 2 === 0 ? '50%' : '2px 50% 2px 50%';
        node.style.background = colors[i % colors.length];
      }
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
      els.fx.appendChild(node);

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const dist = 42 + Math.random() * 94;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 24;
      const rot = (Math.random() - 0.5) * 260;

      node.animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.5) rotate(0deg)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.1) rotate(${rot}deg)`, opacity: 0 }
        ],
        { duration: 760 + Math.random() * 440, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      ).onfinish = () => node.remove();
    }
  }

  function launchCelebration() {
    AudioFX.playCelebration();
    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnSparkles(w * 0.5, h * 0.42, 26, false);
    window.setTimeout(() => spawnSparkles(w * 0.28, h * 0.36, 16, false), 140);
    window.setTimeout(() => spawnSparkles(w * 0.72, h * 0.36, 16, false), 260);
  }

  function buildGarland() {
    // Bulb centers measured on the same 782 × 440 tile as the painted room.
    const bulbs = [[6,44],[24,55],[42,60],[61,60],[81,59],[98,54],[117,44],[138,44],[155,53],[172,59],[192,60],[212,59],[230,53],[249,44],[269,44],[287,53],[305,59],[325,60],[344,59],[362,53],[380,45],[401,45],[420,54],[438,59],[457,61],[476,59],[494,54],[513,44],[534,44],[552,53],[570,59],[589,61],[608,58],[628,54],[645,44],[664,44],[683,54],[701,59],[720,61],[740,58],[757,53],[775,43]];
    bulbs.push(...bulbs.slice().reverse().map(([x,y]) => [1564-x,y]).filter(([x]) => x < 1140));
    els.garland.innerHTML = bulbs.map(([x,y],i) => `
      <button type="button" class="bulb-btn" data-bulb="${i}" data-tone="${i%2 ? 'rose' : 'gold'}"
        style="left:${x}px;top:${y}px;animation-delay:-${(i*0.83).toFixed(2)}s" aria-label="Зажечь огонек ${i+1}">
        <span class="bulb-glass"></span>
      </button>`).join('');
  }

  els.garland.addEventListener('click', (e) => {
    const btn = e.target.closest('.bulb-btn');
    if (!btn) return;
    const idx = Number(btn.dataset.bulb);
    const rect = btn.getBoundingClientRect();

    btn.classList.add('lit');
    window.setTimeout(() => btn.classList.remove('lit'), 520);

    AudioFX.playBulb(idx);
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 7, false);

    state.bulbTaps += 1;
    if (!state.litBulbs.includes(idx)) state.litBulbs.push(idx);
    saveState();

    if (state.litBulbs.length >= bulbGoal) unlockAchievement('garland');
    if (state.bulbTaps === 6) {
      showToast(C.surprises.sixTapsWhisper, 2400);
    } else if (state.bulbTaps === 7) {
      recordSecret67('garland', C.surprises.garlandSecret67, rect.left + rect.width / 2, rect.bottom + 10);
    }
  });

  function initSnow() {
    const canvas = els.snowCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let flakes = [];
    let snowFrame;

    function resize() {
      // На телефоне комната полностью закрывает декоративный снег за её рамкой.
      cancelAnimationFrame(snowFrame);
      if (els.appShell.offsetWidth >= innerWidth && els.appShell.offsetHeight >= innerHeight) {
        canvas.width = canvas.height = 0;
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      snowFrame = requestAnimationFrame(frame);
      const count = width < 640 ? 40 : 72;
      flakes = Array.from({ length: count }, () => {
        const layer = Math.random();
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.4 + layer * 2.9,
          speedY: 0.28 + layer * 0.72,
          drift: 0.35 + layer * 0.6,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.32 + layer * 0.5
        };
      });
    }

    function frame(now) {
      ctx.clearRect(0, 0, width, height);
      const t = now * 0.0009;
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        if (!reduced) {
          f.y += f.speedY;
          f.x += Math.sin(t + f.phase) * f.drift;
          if (f.y > height + 10) { f.y = -10; f.x = Math.random() * width; }
          if (f.x > width + 10) f.x = -10;
          if (f.x < -10) f.x = width + 10;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha.toFixed(2)})`;
        ctx.fill();
      }
      if (!reduced) snowFrame = requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener('resize', resize);
  }

  /* ========================================================================
     Кликабельные котики на фотографиях внутри карточек
     ======================================================================== */

  function remainingKittens() {
    return C.cats.filter(cat => !state.pattedCats.includes(cat.id));
  }

  function refreshInvitation() {
    const waiting = remainingKittens();
    const hint = els.stationBody.querySelector('#kitten-progress');
    const enter = els.stationBody.querySelector('[data-sheet-action="enter-room"]');
    const ready = waiting.length === 0;
    const label = ready ? 'Все трое мурчат' : waiting.length === 1 ? 'Остался ' + waiting[0].name
      : waiting.length === 2 ? 'Погладь ещё двоих' : 'Погладь котят на фото';
    hint.querySelector('span').textContent = label;
    hint.querySelector('b').textContent = (C.cats.length - waiting.length) + '/' + C.cats.length;
    hint.classList.toggle('ready', ready);
    enter.disabled = !ready;
    if (ready) World.preloadScene('court');
    for (const button of els.stationBody.querySelectorAll('.cat-hit')) {
      const pet = state.pattedCats.includes(C.cats[button.dataset.catIndex].id);
      button.setAttribute('aria-pressed', String(pet));
      button.querySelector('.kitten-name').classList.toggle('petted', pet);
    }
  }

  function enterRoom() {
    if (currentSheet !== 'welcome' || remainingKittens().length) return;
    state.welcomeSeen = true;
    saveState();
    if (!AudioFX.isMuted() && !AudioFX.isPlaying()) {
      AudioFX.startMusic();
      updateHud();
    }
    closeStationSheet();
    showFirstHint();
    window.setTimeout(waveGarland, 260);
  }

  function renderCatPhoto(sceneKey, imgSrc, imgAlt, caption) {
    const showHint = state.totalCatTaps === 0;
    const petHint = window.matchMedia('(pointer: coarse)').matches ? 'Погладь котика пальцем' : 'Погладь котика';
    return `
      <figure class="photo-card" data-cat-scene="${sceneKey}">
        <div class="photo-frame">
          <img src="${imgSrc}" alt="${imgAlt}" decoding="async">
          <div class="cat-hotspots">
            ${C.cats.map((cat, idx) => `
              <button type="button" class="cat-hit" data-cat-index="${idx}"
                aria-label="Погладить котёнка: ${cat.name} (${cat.role})">
                ${sceneKey === 'intro' ? `<span class="kitten-name">${cat.name}</span>` : ''}
              </button>
            `).join('')}
          </div>
        </div>
        <figcaption class="photo-bar">
          ${sceneKey === 'intro' ? `
            <span class="photo-tap-hint" id="kitten-progress" role="status" aria-atomic="true">
              <span></span><b></b>
            </span>` : `
            <span class="photo-caption-pill">${caption}</span>
            <span class="photo-tap-hint">${showHint ? petHint : `${C.ui.patCounterPrefix}: ${state.totalCatTaps}`}</span>`}
        </figcaption>
      </figure>
    `;
  }

  function floatPetHeart(frame, x, y, blue = false) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const heart = document.createElement('i');
    heart.className = blue ? 'pet-heart blue' : 'pet-heart';
    heart.setAttribute('aria-hidden', 'true');
    heart.style.left = x + 'px';
    heart.style.top = y + 'px';
    frame.append(heart);
    heart.addEventListener('animationend', () => heart.remove(), { once: true });
  }

  // На приглашении одним движением можно погладить весь ряд. Учитываем даже
  // котёнка посередине, если браузер прислал только начало и конец быстрого жеста.
  function strokeKittens(gesture, event) {
    const row = gesture.btn.parentElement;
    const bounds = row.getBoundingClientRect();
    const buttons = row.children;
    if (!bounds.width || !buttons.length) return;
    const index = Math.max(0, Math.min(buttons.length - 1,
      Math.floor((event.clientX - bounds.left) * buttons.length / bounds.width)));
    const from = gesture.last;
    const step = index >= from ? 1 : -1;
    for (let i = from; i !== index + step; i += step) {
      if (gesture.petted.has(i)) continue;
      gesture.petted.add(i);
      handleCatTap(buttons[i], 'intro', event);
    }
    gesture.last = index;
  }

  // Вертикальный жест оставляем прокрутке.
  let stroke = null;
  let strokedButton = null;
  els.stationBody.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    strokedButton = null;
    stroke = null;
    const btn = e.target.closest('.cat-hit');
    if (!btn) return;
    stroke = { btn, id: e.pointerId, x: e.clientX, y: e.clientY, hearts: 0 };
    if (currentSheet === 'welcome') {
      stroke.last = Number(btn.dataset.catIndex);
      stroke.petted = new Set();
    }
  });
  els.stationBody.addEventListener('pointermove', e => {
    if (!stroke || e.pointerId !== stroke.id) return;
    if (!e.buttons || !stroke.btn.isConnected) { stroke = null; return; }
    const dx = Math.abs(e.clientX - stroke.x);
    const dy = Math.abs(e.clientY - stroke.y);
    if (!stroke.hearts) {
      if (dy > 8 && dy > dx) { stroke = null; return; }
      if (dx < 12) return;
      stroke.btn.setPointerCapture(e.pointerId);
    } else if (dx + dy < 21) return;
    const frame = stroke.btn.closest('.photo-frame');
    const r = frame.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (x < 0 || x > r.width || y < 0 || y > r.height) return;
    if (stroke.petted) strokeKittens(stroke, e);
    floatPetHeart(frame, x, y, stroke.hearts % 2 === 1);
    stroke.hearts++;
    stroke.x = e.clientX;
    stroke.y = e.clientY;
  });
  els.stationBody.addEventListener('pointerup', e => {
    if (!stroke || e.pointerId !== stroke.id) return;
    const gesture = stroke;
    const { btn, hearts } = gesture;
    stroke = null;
    if (!btn.isConnected) return;
    const dx = Math.abs(e.clientX - gesture.x);
    if (!hearts && !(gesture.petted && dx >= 12 && dx > Math.abs(e.clientY - gesture.y))) return;
    strokedButton = btn;
    if (gesture.petted) {
      const frame = btn.closest('.photo-frame').getBoundingClientRect();
      if (e.clientY >= frame.top && e.clientY <= frame.bottom) strokeKittens(gesture, e);
    } else {
      handleCatTap(btn, btn.closest('.photo-card').dataset.catScene, e);
    }
  });
  els.stationBody.addEventListener('pointercancel', () => { stroke = null; });

  // Поглаживания на приглашении не должны пропускать первые шутки в суде и на диване.
  function nextCatQuote(cat, scene) {
    const quotes = cat.quotes[scene] || cat.quotes.intro;
    const key = scene + '-' + cat.id;
    const index = state.catQuoteIndex[key] || 0;
    state.catQuoteIndex[key] = (index + 1) % quotes.length;
    return quotes[index];
  }

  function handleCatTap(btn, sceneKey, event) {
    const idx = Number(btn.dataset.catIndex);
    const cat = C.cats[idx];
    if (!cat) return;
    const wrap = btn.closest('.photo-card');
    const line = nextCatQuote(cat, sceneKey);
    state.totalCatTaps += 1;
    if (!state.pattedCats.includes(cat.id)) state.pattedCats.push(cat.id);
    saveState();

    const hintEl = wrap.querySelector('.photo-tap-hint');
    if (sceneKey === 'intro') refreshInvitation();
    else if (hintEl) hintEl.textContent = `${C.ui.patCounterPrefix}: ${state.totalCatTaps}`;

    const frame = btn.closest('.photo-frame');
    const faceX = frame.clientWidth * [.2, .5, .8][idx];
    const faceY = Math.min(42, frame.clientHeight * .175);
    floatPetHeart(frame, faceX - 27, faceY, true);
    floatPetHeart(frame, faceX + 25, faceY + 4);
    wrap.querySelector('.petting')?.classList.remove('petting');
    void btn.offsetWidth;
    btn.classList.add('petting');
    AudioFX.playCatVoice(idx, 'pet');

    const rect = btn.getBoundingClientRect();
    const cx = event.clientX || (rect.left + rect.width / 2);
    const cy = event.clientY || (rect.top + rect.height * 0.45);

    clearTimeout(bubbleTimer);
    wrap.querySelectorAll('.cat-bubble').forEach((b) => b.remove());
    wrap.classList.add('has-bubble');

    const bubble = document.createElement('div');
    bubble.className = 'cat-bubble';
    bubble.setAttribute('role', 'status');
    bubble.dataset.actor = cat.id;
    bubble.innerHTML = `<strong>${cat.name}:</strong>${line}`;
    bubble.style.setProperty('--tail-x', `${[19, 50, 81][idx] || 50}%`);
    wrap.appendChild(bubble);
    bubbleTimer = window.setTimeout(() => {
      bubble.remove();
      wrap.classList.remove('has-bubble');
    }, 3400);

    if (!remainingKittens().length) {
      // На приглашении уже видно, что вход открыт, а в финале оставляем фото в центре внимания.
      unlockAchievement('all-cats', { toast: sceneKey !== 'intro' && sceneKey !== 'finale' });
    } else if (sceneKey === 'finale') refreshFinale();
    if (state.totalCatTaps === 6) {
      showToast(C.surprises.sixTapsWhisper, 2500);
    } else if (state.totalCatTaps === 7) {
      recordSecret67('taps', C.surprises.sevenTapsBurst, cx, cy);
    }
  }

  /* ========================================================================
     Карта комнаты (5 чипов с галочками ✓) и контекстная кнопка действия
     ======================================================================== */

  function getStoryState() {
    if (!state.councilChoice) {
      return { stage: 1, quest: 'cats', locked: ['box', 'letter', 'finale'], goalLabel: C.story.goals.cats };
    }
    if (!state.gameCompleted && !state.boxUnlocked) {
      return { stage: 2, quest: 'box', locked: ['letter', 'finale'], goalLabel: C.story.goals.box };
    }
    if (!state.letterOpen) {
      return { stage: 3, quest: 'letter', locked: ['finale'], goalLabel: C.story.goals.letter };
    }
    if (!state.visitedStations.includes('finale')) {
      return { stage: 4, quest: 'finale', locked: [], goalLabel: C.story.goals.finale };
    }
    return { stage: 5, quest: null, locked: [], goalLabel: C.story.goals.done };
  }

  function showFirstHint() {
    if (!state.councilChoice) World.preloadScene('court');
    if (state.councilChoice || userMovedOnce || state.hintSeen) return;
    els.worldHint.hidden = false;
    state.hintSeen = true;
    saveState();
    window.setTimeout(() => { els.worldHint.hidden = true; }, 5500);
  }

  function syncStoryState() {
    const story = getStoryState();
    const boxDone = state.gameCompleted || state.boxUnlocked;
    if (state.welcomeSeen && story.quest === 'box') World.preloadScene('box');
    if (story.quest === 'letter') World.preloadScene('letter');
    const coolLights = Boolean(state.treeShakes % 2);
    els.garland.classList.toggle('frost-lights', coolLights);
    world.setStoryState({
      winter: state.letterOpen, coolLights,
      locked: story.locked,
      quest: story.quest,
      actionOverrides: {
        box: boxDone ? 'Открыть опись' : 'Собрать подарки',
        cats: state.councilChoice ? 'Зал суда' : 'К котам'
      }
    });
    renderWaypoints();
    updateActionButton(currentNear);
  }

  const waypointArt = {
    cats: 'court/judge-plombir-happy', tree: 'room/station-tree', box: 'room/station-box',
    letter: 'room/station-dresser', finale: 'room/station-finale',
    'court-bench': 'court/judge-plombir', 'court-jury': 'court/jury-cat-2',
    'gift-sweets': 'game/item-pocky', 'gift-redbull': 'game/item-redbull',
    'gift-cats': 'game/item-plushcat', 'gift-onepiece': 'game/item-onepiece'
  };

  function showMap(open) {
    if (open) {
      Keepsakes.dismiss();
      AudioFX.playMap();
    }
    els.appShell.classList.toggle('map-open', open);
    for (const btn of [els.roomHeader, placeBtn]) btn.setAttribute('aria-expanded', String(open));
    if (open) els.worldHint.hidden = true;
    syncBackRequest();
  }
  placeBtn.innerHTML = els.roomHeader.querySelector('svg').outerHTML + '<span>Карта</span>';
  for (const btn of [els.roomHeader, placeBtn]) {
    btn.addEventListener('click', () => showMap(!els.appShell.classList.contains('map-open')));
  }
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('#waypoints,#room-header,#place-name')) showMap(false);
  }, true);

  function renderWaypoints() {
    syncBackRequest();
    const story = getStoryState();
    els.roomTitle.textContent = story.goalLabel;
    els.visitedPill.setAttribute('aria-valuenow', story.stage - 1);
    Array.from(els.visitedPill.children).forEach((bar, i) => {
      bar.className = i < story.stage - 1 ? 'done' : i === story.stage - 1 ? 'current' : '';
    });
    els.visitedPill.classList.toggle('complete', story.stage >= 5);

    const court = isInCouncilLocation();
    const box = isInBoxLocation();
    const list = court ? C.world.courtStations : box ? C.world.boxStations : C.world.stations;
    if (box) els.boxStatusPill.textContent = state.gameCompleted || state.boxUnlocked
      ? `Осмотрено ${state.checkedGifts.length}/${C.inventory.items.length}` : 'Собери 67';
    placeBtn.querySelector('span').textContent = box ? `${state.checkedGifts.length}/${C.inventory.items.length}` : 'Карта';
    els.waypoints.style.setProperty('--count', list.length);
    const prevFocus = document.activeElement?.dataset.wp;
    els.waypoints.innerHTML = list.map(st => {
      const near = currentNear === st.id;
      const locked = story.locked.includes(st.id);
      const quest = story.quest === st.id;
      const visited = box ? state.checkedGifts.includes(st.id.slice(5)) : state.visitedStations.includes(st.id);
      const cls = ['wp-btn', near && 'near', quest && 'quest', locked && 'locked', visited && 'visited'].filter(Boolean).join(' ');
      const art = waypointArt[st.id];
      const badge = locked ? '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>'
        : quest ? ICONS.star67 : visited ? ICONS.check : '';
      return `<button type="button" class="${cls}" data-wp="${st.id}" aria-current="${near ? 'location' : 'false'}" aria-label="${st.shortLabel}${locked ? ', закрыто' : quest ? ', цель' : ''}">
        ${art ? `<img alt="" src="assets/${art}.png">` : ICONS.arrowRight}
        <span>${st.shortLabel}</span>${badge ? `<i aria-hidden="true">${badge}</i>` : ''}
      </button>`;
    }).join('');
    if (prevFocus) els.waypoints.querySelector(`[data-wp="${prevFocus}"]`)?.focus({ preventScroll: true });
  }

  function updateActionButton(stationId) {
    currentNear = stationId;
    renderWaypoints();
    if (!stationId) {
      els.btnAction.dataset.mode = 'jump';
      els.btnAction.classList.remove('ready');
      els.btnActionIcon.innerHTML = ICONS.spark;
      els.btnActionLabel.textContent = C.ui.jumpBtn;
      return;
    }
    const list = isInCouncilLocation()
      ? (C.world.courtStations || [])
      : isInBoxLocation()
        ? (C.world.boxStations || [])
        : C.world.stations;
    const meta = list.find((s) => s.id === stationId);
    const story = getStoryState();
    const isLocked = !isInCouncilLocation() && !isInBoxLocation() && story.locked.includes(stationId);
    let label = meta ? meta.actionLabel : C.ui.jumpBtn;
    if (isLocked) {
      label = 'Пока закрыто';
    } else if (stationId === 'court-jury') {
      label = 'Погладить';
    } else if (stationId === 'court-bench' && state.councilChoice) {
      label = 'Вердикт';
    } else if (stationId.startsWith('gift-') && !(state.gameCompleted || state.boxUnlocked)) {
      label = 'Собрать 67';
    } else if (stationId.startsWith('gift-')) {
      label = 'Осмотреть';
    } else if (stationId === 'letter') {
      label = state.letterOpen ? 'Перечитать' : 'Открыть';
    } else if (stationId === 'box') {
      label = (state.gameCompleted || state.boxUnlocked) ? 'К подаркам' : 'К коробке';
    } else if (stationId === 'cats' && state.councilChoice) {
      label = 'Зал суда';
    }
    els.btnAction.dataset.mode = stationId;
    els.btnAction.classList.toggle('ready', !isLocked);
    els.btnActionIcon.innerHTML = (['court-bench','court-jury'].includes(stationId) ? ICONS.paw : STATION_ICONS[stationId]) || ((stationId === 'court-door' || stationId === 'box-door') ? ICONS.arrowRight : ICONS.box);
    els.btnActionLabel.textContent = label;
  }

  /* ========================================================================
     Кастомные всплывающие карточки станций (ПОД #fx-layer и #toast!)
     ======================================================================== */

  function syncModalShellState() {
    Keepsakes.dismiss();
    showMap(false);
    const anyOpen = !els.stationModal.hidden || !els.awardsModal.hidden || !settings.hidden;
    for (const el of els.appShell.querySelectorAll('.top-chrome, .garland, .world-stage')) el.inert = anyOpen;
    if (els.appShell) els.appShell.classList.toggle('modal-open', anyOpen);
  }

  function closeStationSheet(goToSofa = false) {
    const hug = currentSheet === 'letter' && state.letterOpen;
    if (currentSheet === 'finale' || (currentSheet === 'letter' && !goToSofa)) AudioFX.setScene('home');
    AudioFX.stopVoices();
    stopTypewriter();
    currentSheet = null;
    stroke = strokedButton = null;
    els.stationModal.hidden = true;
    syncModalShellState();
    world.setPaused(false);
    if (hug) world.hugLetter(goToSofa === true);
  }

  /* ========================================================================
     Отдельная ХОДЯЧАЯ локация: Американский зал Верховного суда (живой Canvas!)
     ======================================================================== */

  function syncCourtUiMode(dialogOpen, locked) {
    showMap(false);
    els.worldStage.classList.toggle('court-dialog-open', dialogOpen);
    els.courtDock.hidden = !dialogOpen;
    els.waypoints.hidden = dialogOpen || locked;
    els.controlsExplore.hidden = dialogOpen || locked;
    if (els.courtStatusPill) els.courtStatusPill.hidden = !locked;
    world.setCourtDialogOpen(dialogOpen);
  }

  function openCourtDialog(step) {
    clearCourtCues();
    hideToast();
    councilStep = step;
    syncCourtUiMode(true, step !== 'decree');
    renderCourtDock();
  }

  function closeCourtDialog() {
    clearCourtCues();
    stopTypewriter();
    world.setCourtWhispering(false);
    world.setCourtTalking(null);
    world.setCourtLocked(false);
    world.clearCourtBubbles();
    syncCourtUiMode(false, false);
    renderWaypoints();
    updateActionButton(world.getNearestStation());
  }

  function showCouncilSceneNow() {
    AudioFX.setScene('court');
    els.roomHeader.hidden = true;
    els.courtHeader.hidden = false;
    els.worldHint.hidden = true;
    if (els.appShell) els.appShell.classList.add('in-council');

    appealCase = null;
    councilJustStamped = false;

    if (!state.councilChoice) {
      // Первый визит: Аня заблокирована, сама заходит за столик подсудимой — и начинается суд!
      syncCourtUiMode(false, true);
      world.enterLocation('court', {
        walkIn: true,
        onWalkInDone: () => {
          world.triggerGavelSlam(false);
          courtCueTimers.push(window.setTimeout(() => {
            councilReply2 = C.council.beat2Choices.find(ch => ch.id === state.pendingCouncilChoice);
            openCourtDialog(councilReply2 ? 'r2' : 'q1');
          }, 360));
        }
      });
    } else {
      // Повторный визит: свободная прогулка по залу суда (можно гладить судей, присяжных или открыть бланк!)
      // Если вышли домой до первой апелляции, продолжаем с решения совета.
      world.enterLocation('court', { walkIn: false, spawnX: 391 });
      if (state.appealCompleted) syncCourtUiMode(false, false);
      else openCourtDialog('decree');
    }
    renderWaypoints();
    updateActionButton(world.getNearestStation());
  }

  function enterCouncilLocation() {
    World.preloadScene('court');
    AudioFX.prepareScene('court');
    if (!els.stationModal.hidden) closeStationSheet();
    clearCurtainTimers();
    clearCourtCues();
    world.setPaused(true);
    world.clearBubble();
    hideToast();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !els.sceneCurtain) {
      showCouncilSceneNow();
      AudioFX.playGavel();
      return;
    }

    els.sceneCurtain.className = 'scene-curtain theme-court';
    els.sceneCurtain.innerHTML = `
      <div class="hearing-stage" aria-hidden="true">
        <div class="hearing-bench">
          <img class="hearing-judge" src="assets/court/judge-ryzhik.png" alt="">
          <img class="hearing-judge" src="assets/court/judge-plombir.png" alt="">
          <img class="hearing-judge" src="assets/court/judge-dymok.png" alt="">
          <img class="hearing-block" src="assets/court/court-block.png" alt="">
          <img class="hearing-hammer" src="assets/court/court-gavel.png" alt="">
        </div>
      </div>
      <div class="hearing-standard">
        <span>Дело № ${C.meta.secretNumber}</span>
        <h2>${C.council.curtainTitle}</h2>
      </div>
      <button type="button" class="hearing-skip">Пропустить <img src="assets/ui/arrow.svg" alt=""></button>
    `;
    els.sceneCurtain.hidden = false;
    requestAnimationFrame(() => { if (curtainFinishCb) els.sceneCurtain.classList.add('visible'); });

    curtainFinishCb = () => {
      showCouncilSceneNow();
    };

    curtainTimers.push(window.setTimeout(() => {
      AudioFX.playGavel();
      try { navigator.vibrate?.(18); } catch {}
    }, 460));

    // Открываем живой ходячий Зал суда!
    curtainTimers.push(window.setTimeout(() => {
      finishCurtainNow();
    }, 1750));
  }

  function returnWithFade(doReturn) {
    // Останавливаем вход в зал до затемнения, иначе за это время может начаться диалог.
    world.setPaused(true);
    if (!els.sceneCurtain || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      doReturn();
      return;
    }
    curtainFinishCb = doReturn;
    els.sceneCurtain.className = 'scene-curtain quick-fade';
    els.sceneCurtain.innerHTML = '';
    els.sceneCurtain.hidden = false;
    requestAnimationFrame(() => {
      if (curtainFinishCb === doReturn) els.sceneCurtain.classList.add('visible');
    });
    curtainTimers.push(window.setTimeout(finishCurtainNow, 210));
  }

  function leaveCouncilLocation() {
    clearCurtainTimers();
    clearCourtCues();
    curtainFinishCb = null;
    stopTypewriter();

    const doReturn = () => {
      world.setCourtWhispering(false);
      world.setCourtTalking(null);
      world.setCourtDialogOpen(false);
      world.setBoxDialogOpen(false);
      els.worldStage.classList.remove('court-dialog-open');
      els.courtDock.hidden = true;
      els.courtHeader.hidden = true;
      els.boxHeader.hidden = true;
      els.roomHeader.hidden = false;
      els.waypoints.hidden = false;
      els.controlsExplore.hidden = false;
      if (els.appShell) {
        els.appShell.classList.remove('in-council');
        els.appShell.classList.remove('in-box');
      }

      world.enterLocation('home');
      AudioFX.setScene('home');
      syncStoryState();
      updateActionButton(world.getNearestStation());

    };

    returnWithFade(doReturn);
  }

  /* ========================================================================
     Отдельная ХОДЯЧАЯ локация №2: «Внутри розовой коробки» (4 стенда + игра 67!)
     ======================================================================== */

  function syncBoxHudMode(hudOpen) {
    showMap(false);
    els.worldStage.classList.toggle('court-dialog-open', hudOpen);
    els.courtDock.hidden = !hudOpen;
    els.courtDock.classList.remove('is-decree');
    els.waypoints.hidden = hudOpen;
    els.controlsExplore.hidden = hudOpen;
    world.setBoxDialogOpen(hudOpen);
  }

  function closeBoxHud() {
    syncBoxHudMode(false);
    renderWaypoints();
    updateActionButton(world.getNearestStation());
  }

  function openBoxIntroHud() {
    syncBoxHudMode(true);
    els.courtDock.classList.remove('is-decree');
    els.courtDock.innerHTML = `
      <div class="parcel how-catch">
        <h3>${C.story.boxQuestTitle}</h3>
        <p>${C.story.boxQuestSub}</p>
        <div class="guide-items">
          <div><div class="samples"><img src="assets/game/item-pocky.png" alt="Сладости"><img src="assets/game/item-plushcat.png" alt="Котик"><img src="assets/game/item-sushi.png" alt="Мармелад"></div>
            <strong>${ICONS.check} Лови</strong></div>
          <div><div class="samples"><img src="assets/game/item-bowl.png" alt="Миска"></div>
            <strong>${ICONS.close} Пропускай</strong></div>
        </div>
        <button class="pixel-main" data-court-action="box-start-game">Начать игру <img src="assets/ui/arrow.svg" alt=""></button>
        <button class="parcel-skip" data-court-action="box-skip-reveal">Пусть коты соберут сами</button>
      </div>`;
  }

  function openBoxGiftHud(giftId) {
    AudioFX.prepareScene('letter');
    const item = C.inventory.items.find((g) => g.id === giftId);
    if (!item) return;
    if (!state.checkedGifts.includes(giftId)) {
      state.checkedGifts.push(giftId);
      saveState();
    }
    world.setBoxState({ revealed: true, checked: state.checkedGifts });
    world.triggerBoxGiftFx(giftId);
    world.setPlayerEmotion('happy', 3.4);

    if (item.effect === 'fizz') AudioFX.playFizz();
    else if (item.effect === 'paws') AudioFX.playCatVoice(1, 'pet');
    else if (item.effect === 'compass') AudioFX.playKatana();
    else AudioFX.playStamp();

    if (state.checkedGifts.length >= C.inventory.items.length) {
      unlockAchievement('all-gifts');
    }
    renderWaypoints();

    const compassFound = state.secrets67.includes('compass');
    const showToLetter = !state.letterOpen && (state.gameCompleted || state.boxUnlocked);
    const next = C.inventory.items.find(g => !state.checkedGifts.includes(g.id));

    syncBoxHudMode(true);
    els.courtDock.classList.remove('is-decree');
    els.courtDock.innerHTML = `
      <div class="parcel inspection">
        <button class="parcel-close" aria-label="Закрыть и гулять дальше" data-court-action="box-close-hud">${ICONS.close}</button>
        <h3>${item.title}</h3>
        <div class="gift-list" aria-label="Все подарки">${C.inventory.items.map((gift,i) => `
          <button data-court-action="inspect-gift" data-item="${gift.id}" aria-label="${gift.title}" aria-pressed="${gift.id === giftId}">
            <img src="assets/${waypointArt['gift-'+gift.id]}.png" alt="">
            ${state.checkedGifts.includes(gift.id) ? ICONS.check : ''}
          </button>`).join('')}</div>
        <p>${item.note}</p>
        ${item.secretCode ? `<button class="secret-coord-btn ${compassFound ? 'found' : ''}" data-court-action="box-compass-67">${C.inventory.compassPrefix} ${item.secretCode}</button>` : ''}
        ${next ? `<button class="pixel-main" data-court-action="inspect-gift" data-item="${next.id}">Следующий подарок <img src="assets/ui/arrow.svg" alt=""></button>` : ''}
        <button class="${next ? 'parcel-skip' : 'pixel-main'}" data-court-action="${showToLetter ? 'box-to-letter' : 'box-leave'}">
          ${showToLetter ? ICONS.mail + ' К письму' : 'Домой'}
        </button>
      </div>`;
    els.courtDock.scrollTop = 0;
  }

  function showBoxSceneNow() {
    AudioFX.setScene('box');
    els.roomHeader.hidden = true;
    els.courtHeader.hidden = true;
    els.boxHeader.hidden = false;
    els.worldHint.hidden = true;
    if (els.appShell) {
      els.appShell.classList.remove('in-council');
      els.appShell.classList.add('in-box');
    }

    const revealed = Boolean(state.gameCompleted || state.boxUnlocked);
    world.setBoxState({ revealed, checked: state.checkedGifts });
    world.enterLocation('box', { spawnX: revealed ? 270 : 404 });

    if (!revealed) {
      AudioFX.prepareScene('game');
      openBoxIntroHud();
    } else {
      syncBoxHudMode(false);
    }
    renderWaypoints();
    updateActionButton(world.getNearestStation());
  }

  function enterBoxLocation() {
    World.preloadScene('box');
    AudioFX.prepareScene('box');
    if (!els.stationModal.hidden) closeStationSheet();
    clearCurtainTimers();
    clearCourtCues();
    world.setPaused(true);
    world.clearBubble();
    hideToast();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !els.sceneCurtain) {
      showBoxSceneNow();
      return;
    }

    els.sceneCurtain.className = 'scene-curtain theme-box';
    els.sceneCurtain.innerHTML = `
      <div class="parcel-picture" aria-hidden="true">
        <img src="assets/room/parcel-opening.webp" alt="">
        <div class="parcel-light"></div>
        ${[[43,58],[53,57],[59,55],[36,53],[49,61],[68,56],[30,60],[56,58]].map(([x,y],i)=>
          `<i style="left:${x}%;top:${y}%;animation-delay:${i*115}ms"></i>`).join('')}
      </div>
      <div class="hearing-standard parcel-standard">
        <span>Для Ани</span>
        <h2>${C.inventory.curtainTitle} № ${C.meta.secretNumber}</h2>
      </div>
      <button type="button" class="hearing-skip">Пропустить <img src="assets/ui/arrow.svg" alt=""></button>
    `;
    els.sceneCurtain.hidden = false;
    curtainFinishCb = showBoxSceneNow;
    requestAnimationFrame(() => {
      if (curtainFinishCb === showBoxSceneNow) els.sceneCurtain.classList.add('visible');
    });
    AudioFX.playPaper();
    for (const [tone,delay] of [[2,300],[4,480],[6,700]]) {
      curtainTimers.push(window.setTimeout(() => AudioFX.playBulb(tone), delay));
    }
    curtainTimers.push(window.setTimeout(finishCurtainNow, 1850));
  }

  function leaveBoxLocation(walkToLetter = false) {
    clearCurtainTimers();
    clearCourtCues();
    curtainFinishCb = null;

    const doReturn = () => {
      world.setBoxDialogOpen(false);
      els.worldStage.classList.remove('court-dialog-open');
      els.courtDock.hidden = true;
      els.boxHeader.hidden = true;
      els.roomHeader.hidden = false;
      els.waypoints.hidden = false;
      els.controlsExplore.hidden = false;
      if (els.appShell) els.appShell.classList.remove('in-box');

      world.enterLocation('home', { spawnX: walkToLetter ? 620 : 540 });
      AudioFX.setScene(walkToLetter ? 'letter' : 'home');
      syncStoryState();
      updateActionButton(world.getNearestStation());
      if (walkToLetter) {
        world.walkToStation('letter', false);
      }
    };

    returnWithFade(doReturn);
  }

  function handleCourtPetJudge(catIdx, clientX, clientY) {
    const cat = C.cats[catIdx];
    if (!cat) return;
    if (!state.pattedCats.includes(cat.id)) state.pattedCats.push(cat.id);
    state.totalCatTaps += 1;
    saveState();

    if (els.courtDock.hidden) {
      world.addCourtBubble(actorKeyByIdx(catIdx), nextCatQuote(cat, 'council'), { duration: 4.8, speaker: cat.name, tone: 'pet' });
    } else {
      AudioFX.playCatVoice(catIdx, 'pet');
    }
    world.setCourtTalking(catIdx, 1.3);
    world.setPlayerEmotion('happy', 2.2);
    try { if (navigator.vibrate) navigator.vibrate(10); } catch {}

    if (state.pattedCats.length >= C.cats.length) {
      unlockAchievement('all-cats');
    }
    if (state.totalCatTaps === 6) {
      showToast(C.surprises.sixTapsWhisper, 2400);
    } else if (state.totalCatTaps === 7) {
      recordSecret67('cats', C.surprises.sevenTapsBurst, clientX, clientY);
    }
  }

  function handleCourtPetJury() {
    const quips = C.world.juryQuips || ['Мы за Аню!'];
    const line = quips[juryTapIdx % quips.length];
    juryTapIdx += 1;
    world.addCourtBubble('jury', line, { duration: 4.8, speaker: 'Присяжные' });
    world.setPlayerEmotion('happy', 2.2);
  }

  const replyArt = {
    pass: 'game/mini-anya-blush.png', lawyer: 'court/judge-ryzhik.png', objection: 'ui/lens.svg',
    snacks: 'ui/d20.svg', supreme: 'court/judge-dymok.png', code67: 'ui/heart.svg',
    count:'court/judge-ryzhik.png', witness:'ui/letter.svg', claim:'court/court-gavel.png',
    paws:'ui/lens.svg', vote:'court/judge-plombir-happy.png', read:'ui/blue-heart.svg',
    seal:'wax-seal.png', hug:'game/item-plushcat.png', judge:'ui/heart.svg'
  };
  function replyButtons(choices, action) {
    return choices.map(ch => `
      <button type="button" class="court-choice-btn" data-court-action="${action}" data-choice="${ch.id}">
        <span class="reply-art"><img src="assets/${replyArt[ch.id]}" alt=""></span>
        <span>${ch.label}</span><img class="reply-arrow" src="assets/ui/arrow.svg" alt="">
      </button>`).join('');
  }

  // У каждого судьи свой ход. Кнопка хранит продолжение только пока видна,
  // поэтому после выхода из зала или повтора дела старые реплики не возвращаются.
  function showCourtPrompt(next, label = 'Коснись экрана', actor = 'plombir') {
    const keyboard = els.courtDock.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'court-next-btn court-tap';
    const portrait = actor === 'jury' ? 'jury-cat-1' : 'judge-' + actor;
    button.style.setProperty('--judge', 'url("assets/court/' + portrait + '.png")');
    button.innerHTML = '<span>' + label + '</span><img class="reply-arrow" src="assets/ui/arrow.svg" alt="">';
    button.onclick = () => {
      if (!button.isConnected || els.courtDock.hidden || !isInCouncilLocation()) return;
      const keepFocus = button.matches(':focus-visible');
      next();
      if (keepFocus) focusCourtAction();
    };
    els.courtDock.replaceChildren(button);
    els.courtDock.scrollTop = 0;
    if (keyboard) button.focus({preventScroll:true});
  }

  function focusCourtAction() {
    els.courtDock.querySelector('.court-next-btn,.court-choice-btn,.verdict-options button')?.focus({preventScroll:true});
  }

  function readCourtLines(lines, panelPrompt, showPanel) {
    let index = 0;
    function advance() {
      const line = lines[index++];
      if (line) {
        if (line.actor === 'jury') {
          world.setCourtTalking(null);
          world.triggerJuryCheer(line.text);
        } else {
          const idx = C.cats.findIndex(cat => cat.id === line.actor);
          world.setCourtTalking(idx, 1.5);
          world.addCourtBubble(line.actor, line.text, {
            sticky: true, speaker: line.speaker || C.cats[idx].name,
            whisper: line.whisper, tone: line.tone
          });
        }
        // Варианты ответа открываются по нажатию после последней реплики кота.
        // Если у судьи есть заключительная фраза внизу, она ждёт ещё одного тапа.
        const prompt = index < lines.length ? 'Коснись экрана' : panelPrompt;
        if (prompt) {
          showCourtPrompt(advance, prompt, line.actor);
          return;
        }
      }
      showPanel();
    }
    advance();
  }

  function courtTapAction() {
    if (els.courtDock.hidden || !isInCouncilLocation()) return null;
    return els.courtDock.querySelector('.court-next-btn:not(:disabled)');
  }

  // Касание, начатое во время печати, только раскрывает текст, даже если
  // последняя буква появилась, пока палец оставался на экране.
  let typingAtPress = null;
  let lastPromptTap = null;
  function rememberCourtPress(e) {
    if (e.type === 'keydown' && (e.repeat || (e.key !== 'Enter' && e.key !== ' '))) return;
    typingAtPress = revealLine || cancelCourtRoll ? els.courtDock.firstElementChild : null;
  }
  els.worldStage.addEventListener('pointerdown', rememberCourtPress, true);
  els.worldStage.addEventListener('keydown', rememberCourtPress, true);
  els.worldStage.addEventListener('click', e => {
    const target = e.target.closest('button,a,input,[role="button"]');
    const pressed = typingAtPress;
    typingAtPress = null;
    if (!isInCouncilLocation() || els.courtDock.hidden || !settings.hidden ||
        !els.awardsModal.hidden || !els.stationModal.hidden) return;
    // После «Дальше» или «К решению» под пальцем может оказаться ответ или «Суд заново».
    if (e.detail && lastPromptTap && target?.matches('.court-choice-btn,.court-paths button,.verdict-options button') &&
        e.timeStamp - lastPromptTap.time < 260 &&
        Math.hypot(e.clientX - lastPromptTap.x, e.clientY - lastPromptTap.y) < 32) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (target && !target.matches('.court-next-btn')) return;
    const next = courtTapAction();
    if (!next) return;
    if (e.detail && next.matches('.court-tap,[data-court-action="appeal-finish"]')) {
      lastPromptTap = { time:e.timeStamp, x:e.clientX, y:e.clientY };
    }
    if (cancelCourtRoll || revealLine || (pressed && pressed === els.courtDock.firstElementChild)) {
      e.stopPropagation();
      e.preventDefault();
      revealLine?.();
      return;
    }
    if (!target) {
      e.stopPropagation();
      next.click();
    }
  }, true);


  function renderCourtDock() {
    stopTypewriter();
    clearCourtCues();
    const stampFound = state.secrets67.includes('protocol');
    const photo = councilStep === 'r1' && councilReply1?.photo;
    const ruling = C.council.appeals.flatMap(item => item.answers).find(item => item.id === state.appealId);
    const savedClause = C.council.beat2Choices.find((c) => c.id === state.councilChoice);
    let html = '';
    const lines = [];
    let typeTarget = null;
    const judge = (idx, text, tone) => ({ actor: actorKeyByIdx(idx), text, tone });

    if (['appeal','hearing','ruling'].includes(councilStep)) {
      const result = councilStep === 'ruling';
      const item = result ? ruling : appealCase;
      const lead = item?.actor ?? 1;
      const other = lead === 0 ? 2 : 0;
      world.setCourtWhispering(false);
      world.setCourtLocked(!state.appealCompleted);
      world.clearCourtBubbles();
      world.setPlayerEmotion(result ? 'happy' : 'surprised', 3);
      lines.push(judge(lead, item?.line || C.council.appealLine), judge(other, item?.aside || C.council.appealAside));
      if (result) {
        typeTarget = {text:ruling.reply, idx:lead};
        html = `
          <div class="court-box">
            <div class="court-top"><span class="court-speaker">${C.cats[lead].name}</span><span class="ruling-sign">${ruling.stamp}</span></div>
            <p id="court-line" class="court-line">${ruling.reply}</p>
            <button class="court-next-btn" data-court-action="appeal-finish">К решению</button>
          </div>`;
      } else {
        html = `
          <div class="court-box court-choices-only">
            <div class="court-top">
              <span class="court-speaker">${item ? 'Твой ответ' : 'Апелляция'}</span>
              <button class="stamp-btn" data-court-action="appeal-back">← ${item ? 'Назад' : 'К решению'}</button>
            </div>
            <div class="court-choices">${replyButtons(item ? item.answers : C.council.appeals, item ? 'appeal-answer' : 'appeal-case')}</div>
          </div>`;
      }
    } else if (councilStep === 'q1') {
      world.setCourtWhispering(false);
      world.setCourtLocked(true);
      world.setPlayerEmotion('neutral', 0);
      world.clearCourtBubbles();
      const aside = C.council.openSideComment;
      lines.push(judge(1, C.council.openTopBubble), {
        actor: aside.actor,
        text: state.pattedCats.includes(aside.actor) ? aside.petted : aside.text
      });

      html = `
        <div class="court-box court-choices-only">
          <div class="court-top">
            <span class="court-speaker">${C.council.openSpeaker}</span>
            <button type="button" class="stamp-btn ${stampFound ? 'found' : ''}" data-court-action="stamp-67">${C.council.stampLabel}</button>
          </div>
          <div class="court-choices">
            ${replyButtons(C.council.beat1Choices, 'court-b1')}
          </div>
        </div>
      `;
    } else if (councilStep === 'r1' && councilReply1) {
      world.setCourtWhispering(false);
      world.clearCourtBubbles();
      world.setPlayerEmotion(
        councilReply1.id === 'objection' ? 'surprised' : (councilReply1.id === 'pass' ? 'blush' : 'pout'),
        6.0
      );
      const spIdx = councilReply1.speakerIdx;
      lines.push(judge(spIdx, councilReply1.topBubble));
      if (councilReply1.sideComment) lines.push(councilReply1.sideComment);
      if (councilReply1.juryLine) lines.push({actor:'jury', text:councilReply1.juryLine});

      typeTarget = { text: councilReply1.reply, idx: spIdx };
      html = `
        <div class="court-box ${councilReply1.banner ? 'court-objection' : ''}">
          <div class="court-top">
            <span class="court-speaker">${councilReply1.speaker}</span>
            <button type="button" class="stamp-btn ${stampFound ? 'found' : ''}" data-court-action="stamp-67">${C.council.stampLabel}</button>
          </div>
          ${councilReply1.banner ? `<div class="objection-banner">${councilReply1.banner}</div>` : ''}
          <p id="court-line" class="court-line">${councilReply1.reply}</p>
          ${photo ? `<button type="button" class="court-photo" data-court-action="inspect-evidence"
            aria-haspopup="dialog" aria-controls="evidence-view" aria-label="Увеличить фото носа Рыжика">
            <img src="${photo.src}" alt="${photo.alt}" width="160" height="160">
            <span><span class="photo-label">Фото </span>${photo.caption}</span>
          </button>` : ''}
          <div class="court-next-row court-paths">
            <button type="button" class="court-next-btn" data-court-action="court-next-question">Дальше</button>
            <button type="button" class="court-next-btn" data-court-action="court-to-whisper">${C.council.nextCta}</button>
          </div>
        </div>
      `;
    } else if (councilStep === 'whisper') {
      // Коты шепчутся по очереди, присяжные тоже ждут нажатия.
      world.clearCourtBubbles();
      world.setCourtWhispering(true);
      world.setCourtTalking(null);
      world.setPlayerEmotion('blush', 25);

      C.council.whisperLines.forEach((line, idx) => {
        lines.push({...line, text:councilReply1.whispers[idx], whisper:true});
      });
      lines.push({actor:'jury', text:C.council.whisperJury});

      html = `
        <div class="court-box whisper-mode">
          <div class="court-top">
            <span class="court-speaker">${C.council.whisperSpeaker}</span>
            <button type="button" class="stamp-btn ${stampFound ? 'found' : ''}" data-court-action="stamp-67">${C.council.stampLabel}</button>
          </div>
          <div class="court-next-row">
            <button type="button" class="court-next-btn" data-court-action="court-to-q2">Вмешаться</button>
          </div>
        </div>
      `;
    } else if (councilStep === 'q2') {
      world.setCourtWhispering(false);
      world.clearCourtBubbles();
      world.setPlayerEmotion('pout', 3.2);
      const aside = C.council.beat2SideComment;
      lines.push(judge(1, C.council.beat2TopBubble), {
        ...aside, text: councilReply1?.protocol || aside.text
      });

      html = `
        <div class="court-box court-choices-only">
          <div class="court-top">
            <span class="court-speaker">${C.council.beat2Speaker}</span>
            <button type="button" class="stamp-btn ${stampFound ? 'found' : ''}" data-court-action="stamp-67">${C.council.stampLabel}</button>
          </div>
          <div class="court-choices">
            ${replyButtons(C.council.beat2Choices, 'court-b2')}
          </div>
        </div>
      `;
    } else if (councilStep === 'r2' && councilReply2) {
      world.setCourtWhispering(false);
      world.clearCourtBubbles();
      world.setPlayerEmotion(councilReply2.id === 'supreme' ? 'pout' : 'happy', 5.0);
      const spIdx = councilReply2.speakerIdx;
      lines.push(judge(spIdx, councilReply2.topBubble, councilReply2.id === 'supreme' ? 'grumble' : 'talk'));
      if (councilReply2.sideComment) lines.push(councilReply2.sideComment);
      typeTarget = { text: councilReply2.reply, idx: spIdx };
      html = `
        <div class="court-box">
          <div class="court-top">
            <span class="court-speaker">${councilReply2.speaker}</span>
            <button type="button" class="stamp-btn ${stampFound ? 'found' : ''}" data-court-action="stamp-67">${C.council.stampLabel}</button>
          </div>
          <p id="court-line" class="court-line">${councilReply2.reply}</p>
          <div class="court-next-row">
            <button type="button" class="court-next-btn" data-court-action="court-to-decree">${C.council.verdictCta}</button>
          </div>
        </div>
      `;
    } else {
      world.setCourtWhispering(false);
      world.setCourtLocked(!state.appealCompleted);
      world.resetCourtCamera();
      world.setPlayerEmotion('happy', 6.0);
      markVisited('cats');
      syncStoryState();
      const clauseText = savedClause?.clause || C.council.beat2Choices[0].clause;
      html = `
        <div id="decree-paper" class="decree-paper ${councilJustStamped ? 'just-opened' : ''}">
          <div class="decree-head">
            <span class="decree-date">Декабрь 2026</span>
            <button type="button" class="stamp-btn ${stampFound ? 'found' : ''}" data-court-action="stamp-67">Дело ${C.council.stampLabel}</button>
          </div>
          <p class="decree-lead">${C.council.decreeTitle}</p>
          ${C.council.decreeLines.map((line) => `<p class="decree-body">${line}</p>`).join('')}
          <p class="decree-clause">${clauseText}</p>
          ${ruling ? `<div class="ruling-record"><b>${ruling.stamp}</b><p>${ruling.clause}</p></div>` : ''}
          <div class="decree-footer-row">
            <span class="decree-footer">${ruling ? 'Поправку заверили<br>три судьи.' : 'Апелляции принимаем<br>до тихого часа.'}</span>
            <div id="decree-seal" class="decree-round-seal ${councilJustStamped ? 'slam' : 'settled'}" aria-hidden="true">
              <svg viewBox="0 0 120 120" class="seal-svg">
                <defs>
                  <path id="seal-arc-top" d="M 20,60 A 40,40 0 1,1 100,60"/>
                  <path id="seal-arc-bot" d="M 14,60 A 46,46 0 0,0 106,60"/>
                </defs>
                <circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" stroke-width="3.2"/>
                <circle cx="60" cy="60" r="49" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 2"/>
                <circle cx="60" cy="60" r="30" fill="none" stroke="currentColor" stroke-width="1.4"/>
                <text font-size="10.2" font-weight="800" fill="currentColor" letter-spacing="1.2">
                  <textPath href="#seal-arc-top" startOffset="50%" text-anchor="middle">УТВЕРЖДЕНО</textPath>
                </text>
                <text font-size="9.4" font-weight="700" fill="currentColor" letter-spacing="0.9">
                  <textPath href="#seal-arc-bot" startOffset="50%" text-anchor="middle">• 3 ЛАПЫ «ЗА» •</textPath>
                </text>
                <g fill="currentColor">
                  <circle cx="48" cy="52" r="4.2"/>
                  <circle cx="56" cy="46" r="4.3"/>
                  <circle cx="65" cy="47" r="4.3"/>
                  <circle cx="72" cy="54" r="4.0"/>
                  <path d="M60 56c-6.8 0-12.5 5.8-11.6 11.4.6 3.5 4.4 5.2 8.2 4.4 2.2-.5 4.6-.5 6.8 0 3.8.8 7.6-.9 8.2-4.4.9-5.6-4.8-11.4-11.6-11.4Z"/>
                </g>
              </svg>
            </div>
          </div>
        </div>
        <div class="verdict-options">
          ${state.appealCompleted ? `
            <button type="button" class="roam" data-court-action="close-court-dock">
              ${ICONS.paw}<span>${C.council.roamCourtBtn}</span>
            </button>` : ''}
          <button type="button" class="appeal-link" data-court-action="court-appeal">
            <img src="assets/ui/letter.svg" alt="">
            <span>${state.appealCompleted ? (ruling ? 'Ещё апелляция' : 'Апелляция') : C.council.appealBtn}</span>
          </button>
          <button type="button" class="replay-link" data-court-action="court-replay">Суд заново</button>
        </div>
      `;
    }

    els.courtDock.classList.toggle('is-decree', councilStep === 'decree');
    els.courtDock.dataset.step = councilStep;
    const hasChoices = ['q1', 'q2', 'appeal', 'hearing'].includes(councilStep);
    const panelPrompt = hasChoices ? 'Показать ответы' : photo ? 'Показать фото' : typeTarget ? 'Коснись экрана' : '';
    // Пока говорят коты, браузер уже загружает картинки для следующей панели.
    const panel = document.createRange().createContextualFragment(html);
    const thumbnail = panel.querySelector('.court-photo');
    if (thumbnail) thumbnail.querySelector('img').onerror = () => thumbnail.remove();
    readCourtLines(lines, panelPrompt, () => {
      els.courtDock.replaceChildren(panel);
      if (thumbnail?.isConnected) AudioFX.playShutter();
      els.courtDock.scrollTop = 0;
      if (typeTarget) {
        els.courtDock.querySelector('.court-speaker').dataset.actor = actorKeyByIdx(typeTarget.idx);
        world.setCourtTalking(typeTarget.idx);
        AudioFX.playCatVoice(typeTarget.idx, 'aside');
        startTypewriter(typeTarget.text, typeTarget.idx);
      }
    });

    if (councilJustStamped && councilStep === 'decree') {
      councilJustStamped = false;
      courtCueTimers.push(window.setTimeout(() => {
        const paper = document.getElementById('decree-paper');
        const seal = document.getElementById('decree-seal');
        if (paper) paper.classList.add('stamp-impact');
        if (seal) {
          const rect = seal.getBoundingClientRect();
          AudioFX.playStamp();
          try { if (navigator.vibrate) navigator.vibrate(24); } catch {}
          if (rect.width) spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 12, false);
        }
      }, 320));
    }
  }

  function renderStationSheet(kind) {
    currentSheet = kind;
    els.stationModal.classList.toggle('invitation', kind === 'welcome');
    els.stationModal.classList.toggle('keepsake', kind === 'finale');
    let html = '';

    if (kind === 'welcome') {
      html = `
        <header class="address">
          <h2 id="station-dialog-title">${C.world.welcomeTitle}</h2>
          <span>Ане, лично в лапки</span>
        </header>
        ${renderCatPhoto('intro', 'assets/cats-intro.webp', 'Рыжик, Пломбир и Дымок с розовым конвертом', '')}
        <section class="summons">
          <p>${C.world.welcomeBody}</p>
          <div class="signed">Кошачий совет<img src="assets/wax-seal.png" alt=""></div>
        </section>
        <button type="button" class="btn-primary" data-sheet-action="enter-room" aria-describedby="kitten-progress" disabled>
          <svg class="entry-lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>
          ${C.world.welcomeCta}${ICONS.arrowRight}
        </button>`;
    } else if (kind === 'box-quest') {
      html = `
        <div class="sheet-head">
          <h2 id="station-dialog-title">${C.story.boxQuestTitle}</h2>
          <button type="button" class="dialog-close" data-sheet-action="close" aria-label="${C.ui.closeSheetLabel}">${ICONS.close}</button>
        </div>
        <p class="sheet-sub">${C.story.boxQuestSub}</p>
        ${renderCatPhoto(
          'gifts',
          'assets/cats-gifts.webp',
          'Три котёнка внутри розовой подарочной коробки с подарками',
          'Цель: 67 / 67'
        )}
        <div class="actions-row" style="margin-top:14px">
          <button type="button" class="btn-primary" data-sheet-action="start-story-game">
            ${ICONS.gamepad}
            <span>${C.story.boxQuestCta}</span>
          </button>
          <button type="button" class="link-quiet" style="text-align:center" data-sheet-action="skip-to-inventory">
            ${C.story.boxQuestSkip}
          </button>
        </div>
      `;
    } else if (kind === 'box') {
      html = `
        <div class="sheet-head">
          <h2 id="station-dialog-title">${C.inventory.title}</h2>
          <button type="button" class="dialog-close" data-sheet-action="close" aria-label="${C.ui.closeSheetLabel}">${ICONS.close}</button>
        </div>
        <p class="sheet-sub">${C.inventory.subtitle}</p>
        <div class="box-play-row">
          <button type="button" class="btn-primary" data-sheet-action="start-story-game">
            ${ICONS.gamepad}
            <span>${state.gameCompleted ? C.inventory.playGameDoneCta : C.inventory.playGameCta}</span>
          </button>
        </div>
        ${renderCatPhoto(
          'gifts',
          'assets/cats-gifts.webp',
          'Три котёнка внутри настоящей розовой подарочной коробки с бантом, розово-белой стружкой, гирляндой-росой, персиковым Red Bull, Pocky, плюшевым котиком, Kinder Joy One Piece и мини-катаной Зоро',
          C.inventory.photoCaption
        )}
        <div class="manifest-sheet">
          ${C.inventory.items.map((item) => {
            const checked = state.checkedGifts.includes(item.id);
            const expanded = state.expandedGift === item.id;
            return `
              <div class="manifest-item ${checked ? 'checked' : ''}" data-gift-id="${item.id}">
                <button type="button" class="manifest-trigger" data-sheet-action="toggle-gift" data-gift="${item.id}" aria-expanded="${expanded}">
                  <span class="manifest-icon" aria-hidden="true">${ICONS[item.icon] || ICONS.spark}</span>
                  <span class="manifest-title-wrap">
                    <span class="manifest-name">${item.title}</span>
                    <span class="manifest-tag">${item.tag}</span>
                  </span>
                  <span class="manifest-status">${checked ? `<span>${C.inventory.stampAccepted}</span>${ICONS.check}` : C.inventory.statusIdle}</span>
                </button>
                <div class="manifest-detail" ${expanded ? '' : 'hidden'}>
                  <p style="margin:0">${item.note}</p>
                  ${item.secretCode ? `
                    <button type="button" class="secret-coord-btn ${state.secrets67.includes('compass') ? 'found' : ''}" data-sheet-action="compass-67">
                      <span>${C.inventory.compassPrefix} ${item.secretCode}</span>
                    </button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
          <div class="manifest-footer">
            <span>${C.inventory.footerLabel}</span>
            <strong id="manifest-progress-text">${C.inventory.footerProgress}: ${state.checkedGifts.length} ${C.ui.awardsOfWord} ${C.inventory.items.length}</strong>
          </div>
        </div>
        <div class="actions-row">
          ${!state.letterOpen ? `
            <button type="button" class="btn-primary" data-sheet-action="walk-to-letter">
              ${ICONS.mail}
              <span>${C.story.toLetterCta}</span>
            </button>
          ` : ''}
          <button type="button" class="btn-secondary" data-sheet-action="close">
            <span>${C.ui.closeSheetLabel}</span>
          </button>
        </div>
      `;
    } else if (kind === 'letter') {
      const early = !state.visitedStations.includes('cats') && !state.gameCompleted;
      if (!state.letterOpen) {
        html = `
          <div class="sheet-head">
            <h2 id="station-dialog-title">${C.letter.sealedTitle}</h2>
            <button type="button" class="dialog-close" data-sheet-action="close" aria-label="${C.ui.closeSheetLabel}">${ICONS.close}</button>
          </div>
          <p class="sheet-sub">${C.letter.sealedHint}</p>
          ${early ? `<p class="gentle-note">${C.letter.gentleNoteIfEarly}</p>` : ''}
          <div class="envelope-scene">
            <button type="button" id="envelope-btn" class="envelope-btn" data-sheet-action="break-seal" aria-label="Сломать сургучную печать и открыть письмо от Виталия">
              <img src="assets/envelope-paper.webp" alt="" class="env-body-photo" decoding="async">
              <span class="env-paper" aria-hidden="true">
                <span class="env-paper-line"></span>
                <span class="env-paper-line short"></span>
                <span class="env-paper-line"></span>
              </span>
              <span class="env-pocket" aria-hidden="true"><img src="assets/envelope-paper.webp" alt="" decoding="async"></span>
              <span class="env-address" aria-hidden="true">
                <span class="env-to">${C.letter.envelopeTo}</span>
                <span class="env-from">${C.letter.envelopeFrom}</span>
              </span>
              <span class="env-flap" aria-hidden="true"><img src="assets/envelope-paper.webp" alt="" decoding="async"></span>
              <span class="wax-seal" aria-hidden="true"><img src="assets/wax-seal.png" alt="" class="wax-seal-img" decoding="async"></span>
            </button>
          </div>
          <div class="actions-row">
            <button type="button" class="btn-primary" data-sheet-action="break-seal">
              ${ICONS.mail}
              <span>${C.letter.openEnvelopeCta}</span>
            </button>
          </div>
        `;
      } else {
        html = `
          <div class="sheet-head">
            <div>
              <h2 id="station-dialog-title">${C.letter.openTitle}</h2>
            </div>
            <button type="button" class="dialog-close" data-sheet-action="close" aria-label="${C.ui.closeSheetLabel}">${ICONS.close}</button>
          </div>
          <article class="letter-sheet">
            <div class="letter-ornament" aria-hidden="true">${ICONS.spark}</div>
            ${C.letter.paragraphs.map((p) => `<p>${p}</p>`).join('')}
            <footer class="letter-sign">
              <div class="letter-mark" role="img" aria-label="Кошачья почта, дело № 67. Печать сломана.">
                <svg viewBox="0 0 124 78" aria-hidden="true">
                  <g transform="rotate(-13 39 39)" fill="none" stroke="currentColor">
                    <path d="M75 31q9-5 21 0t24 0 M76 38q9-5 21 0t24 0 M75 45q9-5 21 0t24 0"/>
                    <circle cx="39" cy="39" r="36" stroke-width="2"/>
                    <circle cx="39" cy="39" r="32.5"/>
                    <path id="letter-mark-arc" d="M13 39a26 26 0 0 1 52 0" stroke="none"/>
                    <g stroke="none" fill="currentColor" text-anchor="middle">
                      <text class="mark-label"><textPath href="#letter-mark-arc" startOffset="50%">КОШАЧЬЯ ПОЧТА</textPath></text>
                      <g transform="translate(39 37)">
                        <ellipse cx="-11" cy="-2" rx="3.1" ry="4.3" transform="rotate(-25 -11 -2)"/>
                        <ellipse cx="-4" cy="-7" rx="3.1" ry="4.4"/>
                        <ellipse cx="4" cy="-7" rx="3.1" ry="4.4"/>
                        <ellipse cx="11" cy="-2" rx="3.1" ry="4.3" transform="rotate(25 11 -2)"/>
                        <path d="M-9 7Q0-8 9 7Q12 14 3 12Q0 11 -3 12Q-12 14 -9 7"/>
                      </g>
                      <text x="39" y="62" class="mark-number">№ 67</text>
                    </g>
                  </g>
                </svg>
              </div>
              <div>${C.letter.signoff}<br>${C.letter.signature}</div>
            </footer>
            <p class="letter-ps">${C.letter.postscriptPrefix}<button type="button" class="secret-inline ${state.secrets67.includes('letter') ? 'found' : ''}" data-sheet-action="letter-67">${C.letter.postscriptSecret}</button>${C.letter.postscriptSuffix}</p>
          </article>
          <div class="letter-award" role="status">
            <img src="assets/ui/trophy.svg" alt="">
            <span>${letterRewardText()}</span>
          </div>
          <div class="actions-row">
            ${!state.visitedStations.includes('finale') ? `
              <button type="button" class="btn-primary" data-sheet-action="walk-to-finale">
                ${ICONS.spark}
                <span>${C.story.toFinaleCta}</span>
              </button>
            ` : ''}
            <button type="button" class="btn-secondary" data-sheet-action="close">
              <span>${C.ui.closeSheetLabel}</span>
            </button>
          </div>
        `;
      }
    } else if (kind === 'finale') {
      const cluesFound = Math.min(secretGoal, state.secrets67.length);

      html = `
        <header class="verdict-heading">
          <p>Кошачий совет решил единогласно</p>
          <h2 id="station-dialog-title">${C.finale.title}</h2>
          <button type="button" class="dialog-close" data-sheet-action="close" aria-label="${C.ui.closeSheetLabel}">${ICONS.close}</button>
        </header>
        ${renderCatPhoto('finale', 'assets/cats-finale.webp',
          'Рыжик, Пломбир и полосатый котёнок поднимают лапки у ёлки', C.finale.photoCaption)}
        <button class="print-link" data-sheet-action="photo"><svg viewBox="0 0 24 24"><path d="M3 6h5l2-3h4l2 3h5v14H3z"/><circle cx="12" cy="13" r="4"/></svg>Открытка на память</button>
        <div class="finale-details">
          <p class="holiday-note">С Новым годом, Аня!</p>
          <p class="gift-note">${C.finale.subtitle}</p>
          <button type="button" class="finale-summary" data-sheet-action="open-awards">
            <span><b>${state.achievements.length}/${C.achievements.length}</b>Награды</span>
            <span><b>${cluesFound}/${secretGoal}</b>Секреты</span>
            ${state.bestTimeSec > 0 ? `<span><b>${state.bestTimeSec} с</b>Рекорд</span>` : ''}
          </button>
          <div class="finale-note" aria-live="polite">
            <button type="button" class="bonus-note" data-sheet-action="bonus" hidden></button>
          </div>
          <div class="keepsake-actions">
            <button type="button" data-sheet-action="celebrate">${ICONS.spark} ${C.finale.burstCta} ${ICONS.spark}</button>
            <button type="button" data-sheet-action="start-story-game">${ICONS.gamepad} ${C.finale.playAgainCta}</button>
            <button type="button" data-sheet-action="close">${C.finale.backToRoomCta}</button>
          </div>
        </div>
      `;
    }

    els.stationBody.innerHTML = html;
    if (kind === 'welcome') {
      refreshInvitation();
      // При сбое сети оставляем на карточке трёх узнаваемых котят и их имена.
      const photo = els.stationBody.querySelector('.photo-frame img');
      photo.onerror = () => {
        photo.hidden = true;
        photo.parentElement.classList.add('missing-photo');
      };
    }
    if (kind === 'finale') bindNoteButton(els.stationBody.querySelector('.bonus-note'));
    refreshFinale();
  }

  function openStationSheet(kind) {
    // Одна тема сопровождает конверт, прогулку к дивану и саму открытку.
    if (kind === 'letter' || kind === 'finale') AudioFX.setScene('letter');
    if (kind === 'welcome') AudioFX.setScene('home');
    if (kind === 'letter') {
      World.preloadScene('letter');
      hideToast();
    }
    world.setPaused(true);
    world.clearBubble();
    els.stationBody.classList.remove('envelope-opening');
    renderStationSheet(kind);
    els.stationModal.hidden = false;
    syncModalShellState();
    const card = els.stationModal.querySelector('.modal-card');
    if (card) card.scrollTop = 0;
    if (kind === 'finale') {
      window.setTimeout(() => launchCelebration(), 160);
    }
  }

  function handleInteractStation(stationId) {
    Keepsakes.dismiss();
    if (stationId === 'court-door') {
      leaveCouncilLocation();
      return;
    }
    if (stationId === 'court-bench') {
      appealCase = null;
      councilJustStamped = false;
      openCourtDialog(state.councilChoice ? 'decree' : 'q1');
      return;
    }
    if (stationId === 'court-jury') {
      world.triggerJuryCheer(C.world.juryQuips[juryTapIdx++ % C.world.juryQuips.length]);
      return;
    }
    if (stationId === 'box-door') {
      leaveBoxLocation(false);
      return;
    }
    if (stationId.startsWith('gift-')) {
      const giftId = stationId.slice(5);
      if (!(state.gameCompleted || state.boxUnlocked)) {
        openBoxIntroHud();
      } else {
        openBoxGiftHud(giftId);
      }
      return;
    }

    const story = getStoryState();
    if (story.locked.includes(stationId)) {
      AudioFX.playLocked();
      const hint = C.story.lockHints[stationId] || 'Сначала пройди предыдущий шаг!';
      world.setPlayerEmotion('surprised', 2.4);
      world.sayBubble(hint, 4.2, 'hint');
      showToast(hint, 2800);
      return;
    }

    if (stationId === 'tree') {
      AudioFX.setScene('home');
      markVisited('tree');
      world.shakeTree();
      world.setPlayerEmotion('happy', 2.4);
      const idx = state.treeShakes % C.world.treeQuips.length;
      state.treeShakes += 1;
      syncStoryState();
      saveState();
      world.sayBubble(C.world.treeQuips[idx], 3.4);
      if (state.treeShakes === 3) {
        recordSecret67('tree', C.world.treeSecretToast);
      }
      return;
    }
    if (stationId === 'cats') {
      enterCouncilLocation();
      return;
    }
    if (stationId === 'box') {
      enterBoxLocation();
      return;
    }
    if (stationId === 'letter') {
      openStationSheet('letter');
      return;
    }
    if (stationId === 'finale' && !state.photoDate) {
      state.photoDate = new Date().toLocaleDateString('ru-RU');
      saveState();
    }
    markVisited(stationId);
    syncStoryState();
    openStationSheet(stationId);
  }

  /* ========================================================================
     Запуск и управление встроенной мини-игрой внутри комнаты (до 67!)
     ======================================================================== */

  function launchRoomMiniGame() {
    closeStationSheet();
    if (!isInBoxLocation()) showBoxSceneNow();
    syncBoxHudMode(false);
    hideToast();
    els.gameOverlay.hidden = true;
    els.worldHint.hidden = true;
    if (!AudioFX.isMuted() && !AudioFX.isPlaying()) {
      AudioFX.startMusic();
      updateHud();
    }
    els.thumbSlider.classList.add('has-hint');
    els.thumbHint.classList.remove('hidden');
    els.thumbKnob.style.left = '50%';
    world.startMiniGame();
  }

  function showGameResultOverlay({ maxCombo, timeSec, isNewRecord }) {
    els.gameOverlay.innerHTML = `
      <div class="game-result-card">
        <img class="prize" src="assets/room/station-box.png" alt="">
        <h3>${C.game.victoryTitle}</h3>
        <p>${C.game.victorySubtitle}</p>
        <div class="game-stats-row">
          <span>Время: <strong>${timeSec} с</strong>${isNewRecord ? ' (Рекорд!)' : ''}</span>
          <span>·</span>
          <span>Макс. комбо: <strong>×${maxCombo}</strong></span>
        </div>
        <button type="button" class="btn-primary" data-overlay-action="to-inventory">
          ${ICONS.box}
          <span>${C.game.toInventoryCta}</span>
        </button>
        <button type="button" class="link-quiet" data-overlay-action="restart">${C.game.playAgain}</button>
      </div>
    `;
    if (world.getDebugState().mode === 'explore' || world.getDebugState().gameActive) return;
    els.gameOverlay.hidden = false;
  }

  /* ========================================================================
     Инициализация 2D-комнаты RoomWorld
     ======================================================================== */

  const world = World.create(els.worldCanvas, {
    initialVisited: state.visitedStations,
    onUserMoved: () => {
      Keepsakes.dismiss();
      if (!els.toast.hidden && els.toast.classList.contains('award-notice')) hideToast();
      if (!userMovedOnce) {
        userMovedOnce = true;
        els.worldHint.hidden = true;
      }
    },
    onNearStation: (stationId) => {
      updateActionButton(stationId);
    },
    onInteractStation: (stationId) => {
      handleInteractStation(stationId);
    },
    onAnyaPat: earnNote,
    isReadingCourt: () => Boolean(courtTapAction()),
    onCourtPetJudge: (catIdx, clientX, clientY) => {
      handleCourtPetJudge(catIdx, clientX, clientY);
    },
    onCourtPetJury: () => {
      handleCourtPetJury();
    },
    onSliderSync: (normX) => {
      const pct = Math.max(8, Math.min(92, normX * 100));
      els.thumbKnob.style.left = `${pct.toFixed(1)}%`;
      els.thumbSlider.setAttribute('aria-valuenow', String(Math.round(pct)));
    },
    onModeChange: (mode) => {
      const inGame = mode !== 'explore';
      showMap(false);
      const inBox = isInBoxLocation();
      AudioFX.setScene(inGame ? 'game' : inBox ? 'box' : 'home');
      els.roomHeader.hidden = inGame || inBox || isInCouncilLocation();
      els.boxHeader.hidden = inGame || !inBox;
      els.gameHud.hidden = !inGame;
      els.btnExitGame.textContent = inBox ? (state.boxUnlocked ? 'К полкам' : 'Назад') : 'Домой';
      els.waypoints.hidden = inGame;
      els.controlsExplore.hidden = inGame;
      els.controlsGame.hidden = !inGame;
      if (!inGame) {
        els.gameOverlay.hidden = true;
        els.gFeverTrack.hidden = true;
        if (inBox) {
          world.setBoxState({ revealed: state.gameCompleted || state.boxUnlocked, checked: state.checkedGifts });
          renderWaypoints();
          updateActionButton(world.getNearestStation());
        }
      }
    },
    onGameHud: ({ score, targetScore, combo, fever, feverLeft, feverRatio, ticker, speaker }) => {
      const clamped = Math.min(targetScore, score);
      const value = `${clamped} / ${targetScore}`;
      if (value !== els.gScore.textContent) {
        els.gScore.textContent = value;
        if (clamped && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          els.gScore.animate([{ transform: 'scale(1.13)' }, { transform: 'scale(1)' }], { duration: 200 });
        }
      }
      els.gProgressTrack.hidden = false;
      els.gProgressFill.style.width = `${Math.min(100, (clamped / targetScore) * 100).toFixed(1)}%`;
      els.gCombo.hidden = combo < 2;
      if (combo >= 2) els.gCombo.textContent = `×${combo}`;
      els.gFever.hidden = !fever;
      if (fever) els.gFever.textContent = `×2 · ${feverLeft.toFixed(1)}с`;
      els.gFeverTrack.hidden = !fever;
      if (fever) els.gFeverFill.style.width = `${(feverRatio * 100).toFixed(1)}%`;
      els.thumbSlider.classList.toggle('fever', fever);
      if (ticker) {
        els.gTicker.textContent = ticker;
        if (speaker >= 0) els.gTicker.dataset.cat = C.cats[speaker].id;
        else delete els.gTicker.dataset.cat;
      }
    },
    onFever: () => {
      unlockAchievement('peach-fever', { sound: false });
    },
    onGameComplete: (res) => {
      AudioFX.setScene('box');
      const hadBest = state.bestTimeSec > 0;
      const isNewRecord = hadBest && res.timeSec < state.bestTimeSec;
      state.gameCompleted = true;
      state.boxUnlocked = true;
      if (!hadBest || res.timeSec < state.bestTimeSec) {
        state.bestTimeSec = res.timeSec;
      }
      markVisited('box');
      saveState();
      world.setBoxState({ revealed: true, checked: state.checkedGifts });
      syncStoryState();
      unlockAchievement('operation-67', { sound: false });
      window.setTimeout(() => showGameResultOverlay({ ...res, isNewRecord }), 480);
    }
  });

  window.__ROOM_WORLD = world;

  /* ========================================================================
     Контролы: стрелки ← → с setPointerCapture, кнопка действия, чипы, слайдер
     ======================================================================== */

  // One continuous thumb rocker. A short tap always takes a visible step.
  const rocker = els.btnLeft.parentElement;
  let activePointer = null;
  let heldSince = 0;
  let direction = 0;
  function steer(dir) {
    if (direction === dir) return;
    direction = dir;
    heldSince = performance.now();
    world.setHoldLeft(dir < 0);
    world.setHoldRight(dir > 0);
    els.btnLeft.classList.toggle('pressed', dir < 0);
    els.btnRight.classList.toggle('pressed', dir > 0);
  }
  function steerAt(e) {
    const r = rocker.getBoundingClientRect();
    steer(e.clientX < r.left + r.width / 2 ? -1 : 1);
  }
  rocker.addEventListener('pointerdown', e => {
    if (activePointer !== null || e.button !== 0) return;
    e.preventDefault();
    activePointer = e.pointerId;
    rocker.setPointerCapture(activePointer);
    userMovedOnce = true;
    els.worldHint.hidden = true;
    steerAt(e);
  });
  rocker.addEventListener('pointermove', e => {
    if (e.pointerId === activePointer) steerAt(e);
  });
  function releaseRocker(e) {
    if (activePointer === null || (e.pointerId != null && e.pointerId !== activePointer)) return;
    if (e.type === 'pointerup' && performance.now() - heldSince < 110) world.step(direction);
    activePointer = null;
    steer(0);
  }
  for (const name of ['pointerup','pointercancel','lostpointercapture']) rocker.addEventListener(name, releaseRocker);
  window.addEventListener('blur', releaseRocker);
  rocker.addEventListener('click', e => {
    if (!e.detail) world.step(e.target.closest('button') === els.btnLeft ? -1 : 1);
  });

  els.btnAction.addEventListener('click', () => {
    els.worldHint.hidden = true;
    const mode = els.btnAction.dataset.mode;
    if (!mode || mode === 'jump') {
      world.jump();
    } else {
      handleInteractStation(mode);
    }
  });

  els.waypoints.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-wp]');
    if (!btn) return;
    els.worldHint.hidden = true;
    const targetWp = btn.dataset.wp;
    showMap(false);
    if (currentNear !== targetWp && getStoryState().locked.includes(targetWp)) showToast(C.story.lockHints[targetWp]);
    if (currentNear === targetWp) {
      handleInteractStation(targetWp);
    } else {
      world.walkToStation(targetWp, false);
    }
  });

  function exitMiniGame() {
    world.stopMiniGame();
    if (isInBoxLocation() && !state.boxUnlocked && !state.gameCompleted) openBoxIntroHud();
  }
  els.btnExitGame.addEventListener('click', exitMiniGame);

  els.gameOverlay.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-overlay-action]');
    if (!btn) return;
    const act = btn.dataset.overlayAction;
    if (act === 'to-inventory') {
      world.stopMiniGame();
      if (isInBoxLocation()) {
        world.setBoxState({ revealed: true, checked: state.checkedGifts });
        world.setPlayerEmotion('happy', 3.5);
        world.focusGift('sweets');
        openBoxGiftHud('sweets');
        launchCelebration();
        renderWaypoints();
        updateActionButton(world.getNearestStation());
      } else {
        enterBoxLocation();
      }
    } else if (act === 'restart') {
      launchRoomMiniGame();
    } else if (act === 'exit') {
      world.stopMiniGame();
    }
  });

  // Нижний 1:1 слайдер для мини-игры
  let sliderPointer = null;
  function updateSliderFromClientX(clientX) {
    const rect = els.thumbSlider.getBoundingClientRect();
    if (!rect.width) return;
    const pad = 24;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left - pad) / (rect.width - pad * 2)));
    els.thumbSlider.classList.remove('has-hint');
    els.thumbHint.classList.add('hidden');
    els.thumbKnob.style.left = `${(8 + ratio * 84).toFixed(1)}%`;
    els.thumbSlider.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
    world.setMiniGameSliderRatio(0.08 + ratio * 0.84);
  }

  els.thumbSlider.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sliderPointer = e.pointerId;
    try { els.thumbSlider.setPointerCapture(e.pointerId); } catch {}
    updateSliderFromClientX(e.clientX);
  }, { passive: false });

  els.thumbSlider.addEventListener('pointermove', (e) => {
    if (sliderPointer === e.pointerId || (e.pointerType === 'mouse' && e.buttons === 1)) {
      e.preventDefault();
      updateSliderFromClientX(e.clientX);
    }
  }, { passive: false });

  els.thumbSlider.addEventListener('pointerup', (e) => {
    if (sliderPointer === e.pointerId) {
      sliderPointer = null;
      try { els.thumbSlider.releasePointerCapture(e.pointerId); } catch {}
    }
  });
  els.thumbSlider.addEventListener('pointercancel', () => { sliderPointer = null; });

  /* ========================================================================
     Действия внутри карточек станций (точечное обновление DOM для описи!)
     ======================================================================== */

  function triggerGiftEffect(rowEl, item, rect) {
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    if (item.effect === 'fizz') {
      AudioFX.playFizz();
      for (let i = 0; i < 12; i += 1) {
        const b = document.createElement('span');
        b.className = 'fizz-bubble';
        b.style.left = `${8 + Math.random() * 84}%`;
        b.style.animationDelay = `${(Math.random() * 0.25).toFixed(2)}s`;
        rowEl.appendChild(b);
        window.setTimeout(() => b.remove(), 1250);
      }
    } else if (item.effect === 'compass') {
      AudioFX.playStamp();
      rowEl.classList.remove('spin-compass');
      void rowEl.offsetWidth;
      rowEl.classList.add('spin-compass');
      spawnSparkles(cx, cy, 10, false);
    } else if (item.effect === 'paws') {
      AudioFX.playCatVoice(1, 'pet');
      spawnSparkles(cx, cy, 10, false);
    } else {
      AudioFX.playStamp();
      spawnSparkles(cx, cy, 12, false);
    }
  }

  function updateGiftRowsInPlace() {
    els.stationBody.querySelectorAll('.manifest-item').forEach((row) => {
      const id = row.dataset.giftId;
      const checked = state.checkedGifts.includes(id);
      const expanded = state.expandedGift === id;
      row.classList.toggle('checked', checked);
      const trig = row.querySelector('.manifest-trigger');
      if (trig) trig.setAttribute('aria-expanded', String(expanded));
      const st = row.querySelector('.manifest-status');
      if (st) st.innerHTML = checked ? `<span>${C.inventory.stampAccepted}</span>${ICONS.check}` : C.inventory.statusIdle;
      const det = row.querySelector('.manifest-detail');
      if (det) det.hidden = !expanded;
    });
    const footerStrong = document.getElementById('manifest-progress-text');
    if (footerStrong) {
      footerStrong.textContent = `${C.inventory.footerProgress}: ${state.checkedGifts.length} ${C.ui.awardsOfWord} ${C.inventory.items.length}`;
    }
  }

  if (els.sceneCurtain) {
    els.sceneCurtain.addEventListener('click', () => finishCurtainNow());
  }

  if (els.btnLeaveCourt) {
    els.btnLeaveCourt.addEventListener('click', () => leaveCouncilLocation());
  }

  if (els.btnLeaveBox) {
    els.btnLeaveBox.addEventListener('click', () => leaveBoxLocation(false));
  }

  if (els.btnBoxPlay) {
    document.querySelector('.preferences').insertBefore(els.btnBoxPlay, els.btnAwards);
    els.btnBoxPlay.textContent = 'Ловить подарки';
    els.btnBoxPlay.addEventListener('click', () => { closeSettings(); launchRoomMiniGame(); });
  }

  // Обработчики нижней панели (Зал суда И Склад розовой коробки!)
  els.courtDock.addEventListener('keydown', (e) => {
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
  });
  els.courtDock.addEventListener('click', (e) => {
    const actionEl = e.target.closest('[data-court-action]');
    if (!actionEl) return;
    const act = actionEl.dataset.courtAction;

    if (act === 'box-start-game') {
      launchRoomMiniGame();
      return;
    }

    if (act === 'box-skip-reveal') {
      state.boxUnlocked = true;
      saveState();
      markVisited('box');
      world.setBoxState({ revealed: true, checked: state.checkedGifts });
      syncStoryState();
      world.focusGift('sweets');
      openBoxGiftHud('sweets');
      world.setPlayerEmotion('happy', 2.6);
      launchCelebration();
      return;
    }

    if (act === 'inspect-gift') {
      const gift = actionEl.dataset.item;
      if (gift && C.inventory.items.some(item => item.id === gift)) {
        openBoxGiftHud(gift);
        world.focusGift(gift, true);
      }
      return;
    }

    if (act === 'box-close-hud') {
      closeBoxHud();
      return;
    }

    if (act === 'box-leave') {
      leaveBoxLocation(false);
      return;
    }

    if (act === 'box-to-letter') {
      leaveBoxLocation(true);
      return;
    }

    if (act === 'box-compass-67') {
      const rect = actionEl.getBoundingClientRect();
      const opItem = C.inventory.items.find((g) => g.id === 'onepiece');
      AudioFX.playBulb(5);
      actionEl.classList.add('found');
      recordSecret67('compass', opItem?.secretToast || '', rect.left + rect.width / 2, rect.top);
      return;
    }

    if (act === 'close-court-dock') {
      closeCourtDialog();
      world.setPlayerEmotion('happy', 2);
      showToast('Погладь судей или загляни к присяжным', 2500);
      return;
    }



    if (act === 'inspect-evidence') {
      if (councilStep !== 'r1' || !councilReply1?.photo || evidenceView.open) return;
      finishTypewriterNow();
      const { photo, banner } = councilReply1;
      const image = evidenceView.querySelector('img');
      image.src = photo.src;
      image.alt = photo.alt;
      document.getElementById('evidence-caption').textContent = banner + ' · Фото ' + photo.caption;
      evidenceView.showModal();
      AudioFX.playPaper();
      return;
    }

    if (act === 'stamp-67') {
      const rect = actionEl.getBoundingClientRect();
      AudioFX.playStamp();
      actionEl.classList.add('found');
      recordSecret67('protocol', C.council.stampSecret, rect.left + rect.width / 2, rect.top + rect.height / 2);
      return;
    }

    if (act === 'court-b1') {
      const ch = C.council.beat1Choices.find((c) => c.id === actionEl.dataset.choice);
      if (!ch) return;
      councilReply1 = ch;
      sayAnswer(ch.say, ch.banner ? 'surprised' : ch.id === 'pass' ? 'blush' : 'pout', () => {
        if (ch.banner) {
          AudioFX.playObjection();
          world.triggerProtestJump();
          world.triggerGavelSlam(false);
          try { if (navigator.vibrate) navigator.vibrate([20, 40, 25]); } catch {}
        }
        openCourtDialog('r1');
      });
      return;
    }

    if (act === 'court-to-whisper' || act === 'court-next-question') {
      const keyboard = actionEl.matches(':focus-visible');
      if (act === 'court-next-question') world.triggerGavelSlam(false);
      openCourtDialog(act === 'court-to-whisper' ? 'whisper' : 'q2');
      if (keyboard) focusCourtAction();
      return;
    }

    if (act === 'court-to-q2') {
      sayAnswer(councilReply1.retort, 'surprised', () => {
        world.triggerGavelSlam(false);
        openCourtDialog('q2');
      });
      return;
    }

    if (act === 'court-b2') {
      const ch = C.council.beat2Choices.find((c) => c.id === actionEl.dataset.choice);
      if (!ch) return;
      councilReply2 = ch;
      const rect = actionEl.getBoundingClientRect();
      sayAnswer(ch.say, ch.id === 'supreme' ? 'pout' : 'happy', () => {
        // Если страницу закрыли во время ответа котов, продолжим с их реплик.
        // При переигрывании старое решение действует до выдачи новой грамоты.
        if (!state.councilChoice) {
          state.pendingCouncilChoice = ch.id;
          saveState();
        }
        if (ch.spark67) {
          AudioFX.playBulb(6);
          spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 14, false);
        }
        openCourtDialog('r2');
      }, ch.roll);
      return;
    }

    if (act === 'court-to-decree') {
      clearCourtCues();
      world.clearCourtBubbles();
      world.setCourtWhispering(false);
      // Двойной удар молотком и решение председателя. Присяжные ликуют при открытии грамоты.
      world.triggerGavelSlam(true);
      world.addCourtBubble('plombir', 'Решено!', { sticky: true, speaker: 'Пломбир' });
      world.setCourtTalking(1, 1.8);
      world.triggerProtestJump();
      showCourtPrompt(() => {
        world.clearCourtBubbles();
        world.triggerJuryCheer('Ура!');
        state.councilChoice = councilReply2.id;
        state.pendingCouncilChoice = null;
        state.appealId = null;
        saveState();
        councilJustStamped = true;
        appealCase = null;
        openCourtDialog('decree');
      }, 'К решению');
      return;
    }

    if (act === 'court-appeal') {
      appealCase = null;
      AudioFX.playPaper();
      openCourtDialog('appeal');
    } else if (act === 'appeal-case') {
      appealCase = C.council.appeals.find(item => item.id === actionEl.dataset.choice);
      if (!appealCase) return;
      sayAnswer(appealCase.say, 'pout', () => {
        world.triggerGavelSlam(false);
        openCourtDialog('hearing');
      });
    } else if (act === 'appeal-back') {
      const step = appealCase ? 'appeal' : 'decree';
      appealCase = null;
      world.clearCourtBubbles();
      openCourtDialog(step);
    } else if (act === 'appeal-answer') {
      const answer = appealCase?.answers.find(item => item.id === actionEl.dataset.choice);
      if (!answer) return;
      sayAnswer(answer.say, answer.id === 'judge' ? 'blush' : 'happy', () => {
        state.appealId = answer.id;
        // Прогулка открывается один раз. Новое дело меняет только текущую поправку.
        state.appealCompleted = true;
        saveState();
        openCourtDialog('ruling');
      });
    } else if (act === 'appeal-finish') {
      councilJustStamped = true;
      world.triggerGavelSlam(true);
      world.clearCourtBubbles();
      openCourtDialog('decree');
    } else if (act === 'court-replay') {
      councilReply1 = councilReply2 = appealCase = null;
      world.triggerGavelSlam(false);
      openCourtDialog('q1');
    }
  });

  els.stationBody.addEventListener('click', (e) => {
    const catBtn = e.target.closest('.cat-hit');
    if (catBtn) {
      if (e.detail && catBtn === strokedButton) {
        strokedButton = null;
        return;
      }
      const wrap = catBtn.closest('.photo-card');
      handleCatTap(catBtn, wrap?.dataset.catScene || 'intro', e);
      return;
    }

    const actionEl = e.target.closest('[data-sheet-action]');
    if (!actionEl) return;
    const act = actionEl.dataset.sheetAction;

    if (act === 'enter-room' || act === 'close-welcome') return enterRoom();

    if (act === 'close') {
      closeStationSheet();
      return;
    }



    if (act === 'walk-to-letter') {
      closeStationSheet();
      world.walkToStation('letter', false);
      return;
    }

    if (act === 'walk-to-finale') {
      closeStationSheet(true);
      return;
    }

    if (act === 'skip-to-inventory') {
      state.boxUnlocked = true;
      saveState();
      markVisited('box');
      syncStoryState();
      renderStationSheet('box');
      const card = els.stationModal.querySelector('.modal-card');
      if (card) card.scrollTop = 0;
      return;
    }

    if (act === 'start-story-game') {
      launchRoomMiniGame();
      return;
    }

    if (act === 'toggle-gift') {
      const giftId = actionEl.dataset.gift;
      const item = C.inventory.items.find((g) => g.id === giftId);
      if (!item) return;
      if (!state.checkedGifts.includes(giftId)) state.checkedGifts.push(giftId);
      state.expandedGift = state.expandedGift === giftId ? null : giftId;
      saveState();

      const rect = actionEl.getBoundingClientRect();
      updateGiftRowsInPlace();
      const freshRow = els.stationBody.querySelector(`.manifest-item[data-gift-id="${giftId}"]`);
      if (freshRow && state.expandedGift === giftId) {
        triggerGiftEffect(freshRow, item, rect);
      }
      if (state.checkedGifts.length === C.inventory.items.length) {
        unlockAchievement('all-gifts');
      }
      return;
    }

    if (act === 'compass-67') {
      const rect = actionEl.getBoundingClientRect();
      const opItem = C.inventory.items.find((g) => g.id === 'onepiece');
      AudioFX.playBulb(5);
      actionEl.classList.add('found');
      recordSecret67('compass', opItem?.secretToast || '', rect.left + rect.width / 2, rect.top);
      return;
    }

    if (act === 'break-seal') {
      const envBtn = document.getElementById('envelope-btn');
      if (!envBtn || envBtn.classList.contains('opening')) return;
      els.stationBody.classList.add('envelope-opening');
      envBtn.classList.add('opening');
      AudioFX.playSealBreak();
      const rect = envBtn.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height * 0.5, 16, false);
      window.setTimeout(() => {
        els.stationBody.classList.remove('envelope-opening');
        if (currentSheet !== 'letter' || !envBtn.isConnected) return;
        state.letterOpen = true;
        saveState();
        markVisited('letter');
        syncStoryState();
        // Читаем с первой строки. Награду показываем на самом письме, ниже подписи.
        unlockAchievement('letter-opened', { sound: false, toast: false });
        AudioFX.playPaper();
        renderStationSheet('letter');
        const card = els.stationModal.querySelector('.modal-card');
        if (card) card.scrollTop = 0;
      }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 860);
      return;
    }

    if (act === 'letter-67') {
      const rect = actionEl.getBoundingClientRect();
      AudioFX.playBulb(6);
      actionEl.classList.add('found');
      recordSecret67('letter', C.letter.postscriptToast, rect.left + rect.width / 2, rect.top);
      return;
    }

    if (act === 'photo') return Keepsakes.openPhoto(state.photoDate);
    if (act === 'celebrate') {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const photo = els.stationBody.querySelector('.photo-frame');
        if (photo) {
          photo.classList.add('festive');
          window.setTimeout(() => photo.classList.remove('festive'), 1500);
        }
      }
      launchCelebration();
      return;
    }

    if (act === 'open-awards') {
      els.stationModal.hidden = true;
      openAwardsDialog('finale');
    }
  });

  els.stationModal.addEventListener('click', (e) => {
    if (e.target === els.stationModal && currentSheet !== 'welcome') closeStationSheet();
  });

  /* ========================================================================
     Модальное окно достижений (8 знаков отличия + подтверждение сброса)
     ======================================================================== */

  function resetConfirmUi() {
    clearTimeout(resetConfirmTimer);
    resetConfirmPending = false;
    els.btnReset.textContent = C.ui.resetProgressBtn;
    els.btnReset.classList.remove('confirming');
  }

  const noteButton = document.getElementById('secret-note');
  bindNoteButton(noteButton);
  let awardsOrigin;
  function openAwardsDialog(origin = 'settings') {
    hideToast();
    awardsOrigin = origin;
    world.setPaused(true);
    resetConfirmUi();
    const unlockedCount = state.achievements.length;
    const total = C.achievements.length;
    els.dialogTitle.textContent = C.ui.awardsDialogTitle;
    refreshNoteButton(noteButton);
    els.btnDoneAwards.textContent = origin === 'finale' ? 'К открытке' : 'Назад в меню';
    document.getElementById('award-progress').innerHTML = C.achievements.map((_, i) =>
      `<i class="${i < unlockedCount ? 'filled' : ''}"></i>`).join('');
    let summary = `${unlockedCount}/${total}`;
    if (unlockedCount === total) summary += ' · ' + C.finale.allFoundBonus;
    else if (!state.letterOpen) {
      summary += state.noteEarned ? ' · Записка после письма' : ' · Погладь Аню для сюрприза';
    }
    els.awardsSummary.textContent = summary;

    const found67 = Math.min(secretGoal, state.secrets67.length);
    els.secret67Bar.innerHTML = `
      <span class="secret-67-label">${C.ui.secret67Label} <strong>${C.meta.secretNumber}</strong></span>
      <span class="secret-67-dots" aria-label="Найдено ${found67} из ${secretGoal} пасхалок ${C.meta.secretNumber}">
        ${Array.from({ length: secretGoal }, (_, i) => `<span class="s67-dot ${i < found67 ? 'on' : ''}">${i < found67 ? C.meta.secretNumber : '?'}</span>`).join('')}
      </span>
    `;

    els.awardsList.innerHTML = C.achievements.map((a) => {
      const ok = state.achievements.includes(a.id);
      return `
        <li class="award-row ${ok ? 'unlocked' : ''}">
          <span class="award-badge" aria-hidden="true">${ICONS[a.icon] || ICONS.spark}</span>
          <span>
            <span class="award-title">${ok ? a.title : a.lockedTitle || a.title}</span>
            <span class="award-desc">${ok ? a.unlockedText : a.hint}</span>
          </span>
          <span class="award-mark" role="img" aria-label="${ok ? 'Получено' : 'Не получено'}">${ok ? ICONS.check : ''}</span>
        </li>
      `;
    }).join('');

    els.awardsModal.hidden = false;
    syncModalShellState();
    els.awardsModal.querySelector('.awards-scroll-body').scrollTop = 0;
    els.btnCloseAwards.focus({ preventScroll: true });
  }

  function closeAwardsDialog(restore = true) {
    resetConfirmUi();
    els.awardsModal.hidden = true;
    if (restore && awardsOrigin === 'finale') {
      els.stationModal.hidden = false;
      els.stationBody.querySelector('.finale-summary').focus({ preventScroll: true });
    } else if (restore) {
      settings.hidden = false;
      els.btnAwards.focus({ preventScroll: true });
    }
    syncModalShellState();
    world.setPaused(!!restore);
  }

  els.btnAwards.addEventListener('click', () => {
    if (!settings.hidden) closeSettings();
    openAwardsDialog();
  });
  els.btnCloseAwards.addEventListener('click', () => closeAwardsDialog());
  els.btnDoneAwards.addEventListener('click', () => closeAwardsDialog());
  els.awardsModal.addEventListener('click', (e) => {
    if (e.target === els.awardsModal) closeAwardsDialog();
  });

  // Системная кнопка «Назад» на Android закрывает только верхний слой.
  // В самой комнате и на приглашении навигацией по-прежнему управляет браузер.
  function syncBackRequest() {
    if (!window.CloseWatcher) return;
    const active = !settings.hidden || !els.awardsModal.hidden ||
      (!els.stationModal.hidden && currentSheet !== 'welcome') ||
      els.appShell.classList.contains('map-open') || isInCouncilLocation() || isInBoxLocation();
    if (!active && backRequest) {
      backRequest.destroy();
      backRequest = null;
    } else if (active && !backRequest) {
      backRequest = new CloseWatcher();
      backRequest.onclose = () => {
        backRequest = null;
        closeTopLayer();
        syncBackRequest();
      };
    }
  }

  function closeTopLayer() {
    if (!els.sceneCurtain.hidden) { finishCurtainNow(); return; }
    if (els.appShell.classList.contains('map-open')) { showMap(false); return; }
    if (!settings.hidden) { closeSettings(); return; }
    if (!els.awardsModal.hidden) {
      closeAwardsDialog();
    } else if (!els.stationModal.hidden) {
      if (currentSheet === 'welcome') return enterRoom();
      closeStationSheet();
    } else if (!els.gameHud.hidden) {
      exitMiniGame();
    } else if (isInCouncilLocation()) {
      if (!els.courtDock.hidden && !world.getDebugState().courtLocked) {
        closeCourtDialog();
      } else {
        leaveCouncilLocation();
      }
    } else if (isInBoxLocation()) {
      if (!els.courtDock.hidden && (state.boxUnlocked || state.gameCompleted)) {
        closeBoxHud();
      } else {
        leaveBoxLocation(false);
      }
    }
  }

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || evidenceView.open || document.getElementById('souvenir').open) return;
    e.preventDefault();
    if (!e.repeat) closeTopLayer();
  });

  // Двухшаговое подтверждение сброса прогресса (защита от случайного тапа!)
  els.btnReset.addEventListener('click', () => {
    if (!resetConfirmPending) {
      resetConfirmPending = true;
      els.btnReset.textContent = C.ui.resetConfirmBtn;
      els.btnReset.classList.add('confirming');
      clearTimeout(resetConfirmTimer);
      resetConfirmTimer = window.setTimeout(() => resetConfirmUi(), 3600);
      return;
    }
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    Object.assign(state, defaultState());
    state.welcomeSeen = false;
    userMovedOnce = false;
    world.setVisited([]);
    if (isInCouncilLocation() || isInBoxLocation()) {
      clearCurtainTimers();
      clearCourtCues();
      stopTypewriter();
      els.appShell.classList.remove('in-council','in-box');
      els.worldStage.classList.remove('court-dialog-open');
      els.courtDock.hidden = els.courtHeader.hidden = els.boxHeader.hidden = true;
      els.roomHeader.hidden = els.waypoints.hidden = els.controlsExplore.hidden = false;
      world.enterLocation('home');
      AudioFX.setScene('home');
    }
    closeAwardsDialog(false);
    world.resumeAt('cats');
    updateHud();
    syncStoryState();
    openStationSheet('welcome');
  });

  // A returning visitor may open the menu or the map without moving first.
  // Touch unlocks audio on release in some browsers. Retry after interruptions.
  function activateAudio(e) {
    if (!e.isTrusted || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest?.('.sound-options')) return;
    AudioFX.activate(state.welcomeSeen);
  }
  for (const event of ['pointerdown', 'pointerup', 'keydown', 'click']) {
    document.addEventListener(event, activateAudio, { capture: true, passive: true });
  }
  window.addEventListener('festive-audio-change', updateHud);

  function closeSettings() {
    settings.hidden = true;
    syncModalShellState();
    world.setPaused(false);
    settingsBtn.focus({ preventScroll: true });
  }
  settingsBtn.addEventListener('click', () => {
    world.setPaused(true);
    els.worldHint.hidden = true;
    settings.hidden = false;
    els.btnAwards.hidden = !els.gameHud.hidden;
    document.getElementById('btn-box-play').hidden = !isInBoxLocation() || !els.gameHud.hidden;
    document.getElementById('guide').textContent = !els.gameHud.hidden
      ? 'Веди пальцем по полоске внизу. Лови подарки, пропускай пустые миски.'
      : !els.courtDock.hidden ? (isInCouncilLocation() ? 'Коснись экрана для следующей реплики. Выбери ответ внизу. Аню можно погладить.' : 'Лови подарки, пропускай миски. После игры нажимай на картинки подарков, чтобы их рассмотреть.')
      : getStoryState().stage === 5 ? 'Погладь Аню, коснись окна или потряси ёлку. У дивана можно сохранить открытку.'
      : 'Коснись пола или зажми стрелку, чтобы идти. На карте можно выбрать место. Аню можно погладить пальцем.';
    syncModalShellState();
    document.getElementById('settings-close').focus({ preventScroll: true });
  });
  for (const id of ['settings-close', 'settings-done']) document.getElementById(id).addEventListener('click', closeSettings);
  settings.addEventListener('click', e => { if (e.target === settings) closeSettings(); });
  for (const [kind, input] of [['music', els.musicVolume], ['effects', els.effectsVolume]]) {
    input.addEventListener('input', () => {
      AudioFX.setVolume(kind, input.valueAsNumber);
      updateHud();
    });
  }
  els.effectsVolume.addEventListener('change', () => AudioFX.playBulb(2));
  effectsBtn.addEventListener('click', () => {
    AudioFX.toggleEffects();
    AudioFX.playBulb(2);
    updateHud();
  });

  els.btnMusic.addEventListener('click', () => {
    hideToast();
    AudioFX.toggleMusic();
    updateHud();
  });

  els.btnTrack.addEventListener('click', () => {
    hideToast();
    const nextTrack = AudioFX.switchTrack();
    updateHud();
    const vivaldi = nextTrack === 'vivaldi';
    const unlocked = vivaldi && unlockAchievement('vivaldi-study', { sound: false });
    if (unlocked) return;
    if (AudioFX.isMuted()) {
      showToast('Выбрано: ' + els.trackLabel.textContent + '. Музыка выключена.', 2800);
    } else if (AudioFX.isPlaying()) {
      const note = nextTrack === 'festive' ? C.ui.trackSwitchedFestive : 'Играет «' + melodies[nextTrack] + '».';
      showToast(vivaldi ? C.ui.trackSwitchedVivaldi : note, 2400);
    }
  });

  /* ========================================================================
     Старт приложения
     ======================================================================== */

  document.title = C.meta.pageTitle;
  els.roomTitle.textContent = C.ui.roomTitle;
  // В старом сохранении новые условия могут быть выполнены ещё до первого нажатия.
  const savedAwards = state.achievements.length;
  if (state.litBulbs.length >= bulbGoal && !state.achievements.includes('garland')) state.achievements.push('garland');
  if (state.secrets67.length >= secretGoal && !state.achievements.includes('agent-67')) state.achievements.push('agent-67');
  if (savedAwards !== state.achievements.length) saveState();
  buildGarland();
  initSnow();
  updateHud();
  updateActionButton(null);
  syncStoryState();

  if (!state.welcomeSeen) {
    openStationSheet('welcome');
  } else {
    world.resumeAt(getStoryState().quest || 'finale');
    if (getStoryState().stage === 5) Keepsakes.greet();
    showFirstHint();
  }
})();
