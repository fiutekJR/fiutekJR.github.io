/**
 * ============================================================================
 * ЖИВАЯ ПИКСЕЛЬНАЯ 2D-КОМНАТА + ВСТРОЕННАЯ МИНИ-ИГРА «ОПЕРАЦИЯ 67»
 * ============================================================================
 * Исправлено после Раунда 1 плейтеста:
 * - Динамический viewW через ResizeObserver (никакого object-fit: cover —
 *   ноль обрезки по краям, 100% точные тапы, видимые стрелки краёв комнаты).
 * - Живой 4-кадровый walk-cycle с вертикальным walkBob, пылинками шагов,
 *   откалиброванным морганием в покое и позой радостной поимки поверх коробки.
 * - Подарки в мини-игре залетают ПЕРЕД Аней прямо в открытую розовую коробку,
 *   слайдер синхронизируется с клавиатурой/холстом, работает шкала Fever ×2.
 * - Интерактивные пасхалки комнаты: портрет котика на стене и зимние окна +
 *   живые сердечки/«мяу!» у пиксельных котят и умное смещение Ани у стола/дивана.
 */

window.RoomWorld = (() => {
  const VIEW_H = 440;
  const BG_TILE_W = Math.round((VIEW_H * 1280) / 720); // 782px — чистые 16:9 пропорции
  const HOME_WORLD_W = 1140;
  const COURT_WORLD_W = BG_TILE_W; // 782px — цельный панорамный зал суда 16:9
  const GROUND_Y = 408;
  const WALK_SPEED = 152;
  const RUN_SPEED = 310;

  const SCENE_SPRITES = {
    home: {
      roomBg: 'assets/room/room-bg.webp',
      stationCats: 'assets/room/station-cats.png',
      stationTree: 'assets/room/station-tree.png',
      stationBox: 'assets/room/station-box.png',
      stationDresser: 'assets/room/station-dresser.png',
      stationFinale: 'assets/room/station-finale.png',
      anyaIdle: 'assets/game/mini-anya.png',
      anyaContented: 'assets/game/mini-anya-contented.png',
      anyaShy: 'assets/game/mini-anya-shy.png',
      anyaBlush: 'assets/game/mini-anya-blush.png',
      anyaSurprised: 'assets/game/mini-anya-surprised.png',
      anyaHappy: 'assets/game/mini-anya-happy.png',
      anyaHop: 'assets/game/mini-anya-hop.png',
      anyaPatBody: 'assets/game/mini-anya-pat-body.png',
      anyaPout: 'assets/game/mini-anya-pout.png',
      anyaCatch: 'assets/game/mini-anya-catch.png',
      anyaWalk0: 'assets/game/mini-anya-walk-0.png',
      anyaWalk1: 'assets/game/mini-anya-walk-1.png',
      anyaWalk2: 'assets/game/mini-anya-walk-2.png',
      anyaWalk3: 'assets/game/mini-anya-walk-3.png'
    },
    court: {
      courtBg: 'assets/room/court-bg.webp',
      judgeRyzhik: 'assets/court/judge-ryzhik.png',
      judgePlombir: 'assets/court/judge-plombir.png',
      judgeDymok: 'assets/court/judge-dymok.png',
      judgeRyzhikHappy: 'assets/court/judge-ryzhik-happy.png',
      judgePlombirHappy: 'assets/court/judge-plombir-happy.png',
      judgeDymokHappy: 'assets/court/judge-dymok-happy.png',
      judgePlombirRaise: 'assets/court/judge-plombir-raise.png',
      judgePlombirSlam: 'assets/court/judge-plombir-slam.png',
      courtGavel: 'assets/court/court-gavel.png',
      courtBlock: 'assets/court/court-block.png',
      courtPodium: 'assets/court/court-podium.png',
      courtJuryRail: 'assets/court/court-jury-rail.png',
      juryCat0: 'assets/court/jury-cat-0.png',
      juryCat1: 'assets/court/jury-cat-1.png',
      juryCat2: 'assets/court/jury-cat-2.png',
      juryCat3: 'assets/court/jury-cat-3.png',
      anyaBack: 'assets/game/mini-anya-back.png'
    },
    box: {
      boxBg: 'assets/room/box-bg.webp',
      pocky: 'assets/game/item-pocky.png',
      sushi: 'assets/game/item-sushi.png',
      redbull: 'assets/game/item-redbull.png',
      plushcat: 'assets/game/item-plushcat.png',
      onepiece: 'assets/game/item-onepiece.png',
      kitten: 'assets/game/item-kitten.png',
      bowl: 'assets/game/item-bowl.png'
    },
    letter: {
      anyaLetter: 'assets/game/mini-anya-letter.webp'
    }
  };

  // Домашняя комната (5 станций)
  const STATION_DEFS = [
    { id: 'cats',    x: 168, stopOffset: 77,  baseY: 380, w: 146, h: 126, sprite: 'stationCats',    radius: 82, kittens: true },
    { id: 'tree',    x: 374, stopOffset: 0,   baseY: 376, w: 124, h: 192, sprite: 'stationTree',    radius: 76, tree: true },
    { id: 'box',     x: 580, stopOffset: -65, baseY: 382, w: 122, h: 136, sprite: 'stationBox',     radius: 80, glow: true },
    { id: 'letter',  x: 786, stopOffset: -65, baseY: 378, w: 122, h: 155, sprite: 'stationDresser', radius: 78, lamp: true },
    { id: 'finale',  x: 988, stopOffset: -76, baseY: 382, w: 154, h: 123, sprite: 'stationFinale',  radius: 92, kittens: true }
  ];

  // Отдельная ходячая локация: Американский зал Верховного кошачьего суда
  const COURT_STATION_DEFS = [
    { id: 'court-door',  x: 74,  stopOffset: 34,  baseY: 356, w: 96,  h: 204, radius: 74 },
    { id: 'court-bench', x: 391, stopOffset: 0,   baseY: 356, w: 280, h: 284, radius: 120, bench: true },
    { id: 'court-jury',  x: 656, stopOffset: -106, baseY: 356, w: 172, h: 98,  radius: 116,  jury: true }
  ];

  // 3 раздельных анимируемых судьи за трибуной (настоящие пиксель-арт спрайты эмоций!)
  const COURT_JUDGE_DEFS = [
    { id: 'ryzhik',  idx: 0, name: 'Рыжик',   x: 299, benchY: 247, h: 82, sprite: 'judgeRyzhik',  happySprite: 'judgeRyzhikHappy' },
    { id: 'plombir', idx: 1, name: 'Пломбир', x: 390, benchY: 245, h: 84, sprite: 'judgePlombir', happySprite: 'judgePlombirHappy' },
    { id: 'dymok',   idx: 2, name: 'Дымок',   x: 487, benchY: 247, h: 82, sprite: 'judgeDymok',   happySprite: 'judgeDymokHappy' }
  ];

  // Отдельная ходячая локация №2: «Внутри розовой коробки» (4 стенда с реальными подарками!)
  const BOX_STATION_DEFS = [
    { id: 'box-door',      x: 96,  stopOffset: 24, baseY: 344, w: 96, h: 210, radius: 68 },
    { id: 'gift-sweets',   giftId: 'sweets',   x: 270, stopOffset: 0, baseY: 332, cushionY: 248, w: 84, h: 118, radius: 62, sprite: 'pocky', extraSprite: 'sushi' },
    { id: 'gift-redbull',  giftId: 'redbull',  x: 404, stopOffset: 0, baseY: 332, cushionY: 248, w: 84, h: 118, radius: 62, sprite: 'redbull' },
    { id: 'gift-cats',     giftId: 'cats',     x: 539, stopOffset: 0, baseY: 332, cushionY: 248, w: 84, h: 118, radius: 62, sprite: 'plushcat' },
    { id: 'gift-onepiece', giftId: 'onepiece', x: 680, stopOffset: 0, baseY: 332, cushionY: 248, w: 84, h: 118, radius: 62, sprite: 'onepiece' }
  ];

  // 4 живых кота-присяжных за деревянной ложей справа!
  const COURT_JURY_CAT_DEFS = [
    { idx: 0, sprite: 'juryCat0', relX: 0.194, fur: '#f6ede4', eyeY: 0.44 },
    { idx: 1, sprite: 'juryCat1', relX: 0.399, fur: '#342b2d', eyeY: 0.42 },
    { idx: 2, sprite: 'juryCat2', relX: 0.603, fur: '#f8eedf', eyeY: 0.43 },
    { idx: 3, sprite: 'juryCat3', relX: 0.807, fur: '#b99f84', eyeY: 0.42 }
  ];

  const COURT_PODIUM = { x: 391, baseY: 400, w: 204, h: 103 };
  const COURT_JURY = { x: 656, baseY: 356, w: 172, h: 82 };
  const GAVEL_BLOCK = { x: 431, y: 248, bottomY: 255, h: 13 };

  // Секретные интерактивные точки фона (портрет котика на стене + 3 зимних окна)
  const PORTRAIT_ZONE = { x: 298, y: 152, w: 48, h: 58 };
  const WINDOW_ZONES = [
    { x: 148 }, { x: 634 }, { x: 930 }
  ];

  const ITEM_CATALOG = {
    pocky:    { pts: 4,  size: 44, speed: 126, color: '#e86888', label: '+4 Сладости',    rare: false },
    sushi:    { pts: 3,  size: 42, speed: 122, color: '#f29566', label: '+3 Мармелад',    rare: false },
    plushcat: { pts: 5,  size: 46, speed: 130, color: '#c84064', label: '+5 Котик!',      rare: false },
    redbull:  { pts: 6,  size: 46, speed: 148, color: '#ff8a5b', label: '×2 ПЕРСИКОВЫЙ!', rare: true, fever: true },
    onepiece: { pts: 8,  size: 48, speed: 152, color: '#a82e4f', label: '+8 ONE PIECE!',  rare: true, katana: true },
    kitten:   { pts: 7,  size: 46, speed: 142, color: '#e69b3a', label: '+7 РЫЖИК!',      rare: true, kitten: true },
    bowl:     { pts: -3, size: 40, speed: 136, color: '#7d4b55', label: 'Пустая миска!',  hazard: true }
  };

  const sprites = {};

  // Подгружаем следующую сцену заранее, не занимая канал на первом экране.
  function preloadScene(scene) {
    Object.entries(SCENE_SPRITES[scene]).forEach(([k, url]) => {
      if (sprites[k]) return;
      const img = new Image();
      let retries = 0;
      img.onerror = () => {
        if (retries < 2) {
          retries += 1;
          window.setTimeout(() => { img.src = url + '?retry=' + retries; }, retries * 350);
        }
      };
      img.src = url;
      sprites[k] = img;
    });
  }

  function vibrate(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch {}
  }

  function create(canvas, callbacks = {}) {
    preloadScene('home');
    const ctx = canvas.getContext('2d');
    const C = window.SITE_CONTENT;
    const AudioFX = window.FestiveAudio;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const w = {
      viewW: 320,
      viewH: VIEW_H,
      dpr: Math.min(window.devicePixelRatio || 1, 2.5),
      location: 'home', // 'home' | 'court'
      homeSavedX: 222,
      mode: 'explore', // 'explore' | 'minigame-story'
      paused: false,
      elapsed: 0,
      hugUntil: 0,
      goToSofa: false,
      camX: 320,
      camTargetX: 320,
      arenaCamX: 420,
      shake: 0,
      flashFrames: 0,
      hitstop: 0,
      treeShakeTimer: 0,
      snowGustTimer: 0,
      visitedStations: new Set(callbacks.initialVisited || []),
      lockedStations: new Set(),
      questStation: 'cats',
      stationActionOverrides: {},
      nearestStation: null,
      lastReportedStation: undefined,
      greetAt: -Infinity,
      activeInteractRect: null,

      // Движок сцены Верховного кошачьего суда
      court: {
        locked: false,
        dialogOpen: false,
        walkInTargetX: null,
        onWalkInDone: null,
        whispering: false,
        talkingJudge: null, // 0 | 1 | 2 | null
        talkingTimer: 0,
        lockWarnCooldown: 0,
        juryCheerTimer: 0,
        camPanX: null,
        camPanTimer: 0,
        gavelAnim: null,
        shockwaves: [],
        bubbles: [], // { actor, speaker, text, whisper, life, maxLife }

        judges: COURT_JUDGE_DEFS.map((_, i) => ({
          leanX: 0,
          tilt: 0,
          bounceY: 0,
          petPop: 0,
          happyTimer: 0,
          mouth: 0,
          blinkTimer: 1.8 + i * 1.1,
          blinking: false
        })),
        juryCats: COURT_JURY_CAT_DEFS.map((_, i) => ({
          hopY: 0,
          leanX: 0,
          tilt: 0,
          petPop: 0,
          blinkTimer: 1.4 + i * 0.9,
          blinking: false,
          phase: i * 1.45
        }))
      },

      // Движок локации «Внутри розовой коробки»
      box: {
        dialogOpen: false,
        giftsRevealed: false,
        checkedGifts: new Set()
      },

      // Ввод
      holdLeft: false,
      holdRight: false,
      keys: { left: false, right: false },
      tapTargetX: null,
      pendingStationId: null,
      tapRipple: null,

      // Пиксельная Аня (на старте рядом с Кошачьим советом — сразу видно цель Шага 1!)
      player: {
        x: 245,
        vx: 0,
        facing: -1,
        idleTime: 0.4,
        walkDist: 0,
        walkFrame: 0,
        nextFoot: 0,
        nextStepAt: 0,
        landAudibly: false,
        jumpY: 0,
        jumpVy: 0,
        catchTimer: 0,
        scaleX: 1,
        scaleY: 1,
        tilt: 0,
        bubbleText: '',
        bubbleTimer: 0,
        bubbleOriginX: 478,
        blinkTimer: 2.6,
        blinking: false,
        emotion: 'neutral', // 'neutral' | 'happy' | 'blush' | 'surprised' | 'pout'
        emotionTimer: 0
      },

      // Мини-игра прямо внутри комнаты (всегда конечная — до 67!)
      game: {
        active: false,
        finished: false,
        targetScore: C.game.targetScore || 67,
        score: 0,
        combo: 0,
        maxCombo: 0,
        elapsed: 0,
        feverTimer: 0,
        feverDuration: 5.2,
        feverTriggered: false,
        almostShown: false,
        nextCommentAt: 0,
        spawnTimer: 0.35,
        lastSpawnType: null,
        targetX: 580,
        items: [],
        suckedItems: []
      },

      particles: [],
      popups: [],
      heartsFx: [],
      windowSnow: Array.from({ length: 38 }, () => ({
        x: Math.random() * HOME_WORLD_W,
        y: 42 + Math.random() * 220,
        r: 1.2 + Math.random() * 1.9,
        vy: 14 + Math.random() * 20,
        phase: Math.random() * Math.PI * 2
      })),
      roomSparkles: Array.from({ length: 16 }, () => ({
        x: 40 + Math.random() * (HOME_WORLD_W - 80),
        y: 90 + Math.random() * 240,
        phase: Math.random() * Math.PI * 2,
        r: 1.3 + Math.random() * 1.8
      }))
    };

    function getWorldW() {
      return w.location === 'home' ? HOME_WORLD_W : COURT_WORLD_W;
    }

    function getStations() {
      if (w.location === 'court') return COURT_STATION_DEFS;
      if (w.location === 'box') return BOX_STATION_DEFS;
      return STATION_DEFS;
    }

    function getStationMeta(id) {
      if (w.location === 'court') {
        const list = C.world.courtStations || [];
        return list.find((s) => s.id === id) || null;
      }
      if (w.location === 'box') {
        const list = C.world.boxStations || [];
        return list.find((s) => s.id === id) || null;
      }
      return C.world.stations.find((s) => s.id === id) || null;
    }

    // Динамическая подстройка логического размера под реальный .world-wrap (ноль обрезки и чёрных дыр!)
    function homeFocus(player) {
      // Frame the player and prop together, blending back to look-ahead on exit.
      const look = player.x + 12 * player.facing;
      const st = STATION_DEFS.find(item => Math.abs(player.x - item.x) < 105);
      if (!st) return look;
      const offset = player.x - st.x;
      const weight = Math.min(1, (105 - Math.abs(offset)) / 32);
      return look + (st.x + offset * 0.32 - look) * weight;
    }

    let lastFrame = '';
    function syncViewportSize() {
      lastFrame = '';
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 2.5);
      let newViewW;
      let newViewH = VIEW_H;
      const dialogue = (w.location === 'court' && (w.court.dialogOpen || w.court.locked)) || (w.location === 'box' && w.box.dialogOpen);
      const aspect = rect.width / rect.height;
      // Extend the floor beneath the controls instead of stretching the art.
      const dock = document.getElementById('controls-explore');
      const safeBottom = parseFloat(getComputedStyle(dock).bottom) || 12;
      const panelRoom = w.location === 'box'
        ? (rect.height < 665 ? 248 : 306)
        : (rect.height < 650 ? 174 : 222);
      const clearance = dialogue ? panelRoom + safeBottom : safeBottom + (w.mode === 'explore' ? 76 : 90);
      const heightForFeet = Math.ceil((dialogue ? 424 : GROUND_Y) / Math.max(.55, 1 - clearance / rect.height));
      newViewH = Math.max(dialogue ? 610 : 476, heightForFeet);
      if (dialogue && w.location === 'box' && aspect < 1) {
        const dockHeight = document.getElementById('court-dock').offsetHeight;
        const free = rect.height - Math.max(panelRoom, dockHeight) - safeBottom - 10;
        newViewH = Math.ceil(410 * rect.height / Math.max(free, rect.height * .42));
      }
      newViewW = Math.round(newViewH * aspect);
      const minWidth = w.location === 'court' ? (dialogue ? 296 : 262) : 274;
      if ((dialogue || w.location === 'court') && newViewW < minWidth) {
        newViewW = minWidth;
        newViewH = Math.round(newViewW / aspect);
      }
      // В горизонтальном режиме панель суда стоит сбоку, даже если само полотно уже своей высоты.
      const courtBesidePanel = dialogue && w.location === 'court' && window.matchMedia('(orientation: landscape)').matches;
      if (rect.height <= 500 && (aspect > 1 || courtBesidePanel)) {
        // При повороте телефона оставляем под ногами место для стрелок и бегунка.
        // Когда карточка стоит сбоку, пол можно показать до нижнего края.
        const free = Math.max(rect.height * .6, rect.height - safeBottom - 54);
        const floor = dialogue ? VIEW_H : Math.ceil(GROUND_Y * rect.height / free);
        newViewH = Math.max(VIEW_H, floor, Math.ceil(minWidth / aspect));
        newViewW = Math.min(getWorldW(), Math.round(newViewH * aspect));
      }
      const oldWidth = w.viewW;
      const oldLeft = w.arenaCamX;
      w.canvasLeft = canvas.offsetLeft;
      w.canvasTop = canvas.offsetTop;
      w.pxWidth = rect.width;
      w.pxHeight = rect.height;
      w.viewW = newViewW;
      w.viewH = newViewH;
      w.dpr = dpr;
      canvas.width = Math.round(newViewW * dpr);
      canvas.height = Math.round(newViewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ww = getWorldW();
      const arenaCenter = w.location === 'box' ? 391 : 580;
      w.arenaCamX = Math.max(0, Math.min(Math.max(0, ww - newViewW), Math.round(arenaCenter - newViewW / 2)));
      if (w.mode !== 'explore') {
        // Аня, цель бегунка и падающие подарки должны остаться в тех же долях экрана.
        if (w.game.active && oldWidth && oldWidth !== newViewW) {
          const remap = x => w.arenaCamX + (x - oldLeft) * newViewW / oldWidth;
          w.player.x = remap(w.player.x);
          w.game.targetX = remap(w.game.targetX);
          for (const item of w.game.items) item.x = remap(item.x);
          for (const item of w.game.suckedItems) item.x = remap(item.x);
        }
        w.camX = w.camTargetX = w.arenaCamX;
        return;
      }
      const focusX = (w.location === 'court' && w.court.dialogOpen)
        ? (w.court.camPanTimer > 0 && w.court.camPanX !== null ? w.court.camPanX : COURT_PODIUM.x)
        : w.location === 'home' ? homeFocus(w.player) : w.player.x;
      w.camX = Math.max(0, Math.min(Math.max(0, ww - newViewW), focusX - newViewW * 0.5));
      w.camTargetX = w.camX;
    }

    syncViewportSize();
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => syncViewportSize());
      ro.observe(canvas.parentElement || canvas);
    }
    window.addEventListener('resize', syncViewportSize);

    function spawnParticles(x, y, color, count = 10, spreadUp = false) {
      for (let i = 0; i < count; i += 1) {
        const angle = spreadUp
          ? -Math.PI / 2 + (Math.random() - 0.5) * 1.3
          : (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
        const speed = spreadUp ? 55 + Math.random() * 85 : 44 + Math.random() * 108;
        w.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (spreadUp ? 18 : 34),
          size: 2.8 + Math.random() * 4,
          color,
          life: 0.4 + Math.random() * 0.38,
          maxLife: 0.78
        });
      }
    }

    function spawnFloatingHeart(x, y, label = '') {
      w.heartsFx.push({
        x,
        y,
        label,
        life: 1.1,
        maxLife: 1.1
      });
    }

    function spawnDust(x, dir) {
      for (let i = 0; i < 3; i += 1) {
        w.particles.push({
          x: x - dir * (10 + Math.random() * 8),
          y: GROUND_Y - 2 - Math.random() * 4,
          vx: -dir * (16 + Math.random() * 24),
          vy: -14 - Math.random() * 16,
          size: 3 + Math.random() * 2.8,
          color: w.game.feverTimer > 0 ? '#ffb570' : '#f3c5cf',
          life: 0.34,
          maxLife: 0.34
        });
      }
    }

    function spawnPopup(x, y, text, color = '#a82e4f', big = false) {
      w.popups.push({
        x: Math.max(w.camX + 46, Math.min(w.camX + w.viewW - 46, x)),
        y,
        text,
        color,
        big,
        life: big ? 1.05 : 0.85,
        maxLife: big ? 1.05 : 0.85
      });
    }

    function sayBubble(text, duration = 2.8, kind = 'room') {
      w.player.typing = kind === 'hint' ? null : AudioFX.playAnya(text, kind);
      w.player.bubbleText = text;
      w.player.bubbleTimer = duration;
      w.player.bubbleOriginX = w.player.x;
    }

    function clearBubble() {
      if (w.player.bubbleTimer > 0) AudioFX.stopAnya();
      w.player.typing = null;
      w.player.bubbleTimer = 0;
      w.player.bubbleText = '';
    }

    function setPlayerEmotion(emotion = 'neutral', duration = 3.0) {
      w.player.emotion = emotion || 'neutral';
      w.player.emotionTimer = emotion && emotion !== 'neutral' ? duration : 0;
    }

    function triggerJump(silent = false) {
      const p = w.player;
      if (p.jumpY < -2) return;
      p.jumpVy = -265;
      p.landAudibly = !silent;
      p.catchTimer = Math.max(p.catchTimer, 0.34);
      p.scaleX = 0.88;
      p.scaleY = 1.15;
      spawnDust(p.x, 0);
      if (!silent) {
        AudioFX.playJump();
        // Забавная реакция судей, если Аня прыгает в зале суда!
        if (w.location === 'court' && !w.court.dialogOpen && w.court.lockWarnCooldown <= 0) {
          w.court.lockWarnCooldown = 2.4;
          addCourtBubble('plombir', 'Порядок в зале!', { duration: 2.1, speaker: 'Пломбир' });
          setCourtTalking(1, 0.7);
          triggerGavelSlam(false);
        }
      }
    }

    function addCourtBubble(actor, text, opts = {}) {
      const duration = opts.duration || 5.0;
      if (actor === 'jury') {
        AudioFX.playJury();
      } else {
        const judge = COURT_JUDGE_DEFS.find(j => j.id === actor);
        if (judge) AudioFX.playCatVoice(judge.idx, opts.whisper ? 'whisper' : opts.tone);
      }
      // Заменяем старый бабл этого же актёра, чтобы не накладывались друг на друга
      w.court.bubbles = w.court.bubbles.filter((b) => b.actor !== actor);
      w.court.bubbles.push({
        actor,
        speaker: opts.speaker || '',
        text,
        whisper: Boolean(opts.whisper),
        sticky: Boolean(opts.sticky),
        age: 0,
        life: duration,
        maxLife: duration
      });
      // Киношный мягкий поворот камеры к живым присяжным только когда явно разрешено (opts.panToJury)
      if (actor === 'jury' && w.court.dialogOpen && opts.panToJury) {
        w.court.camPanX = 585;
        w.court.camPanTimer = 2.4;
      }
    }

    function resetCourtCamera() {
      w.court.camPanTimer = 0;
      w.court.camPanX = null;
    }

    function clearCourtBubbles() {
      AudioFX.stopVoices();
      w.court.bubbles = [];
      voices.replaceChildren();
      lastSpeech = '';
      w.court.camPanTimer = 0;
      w.court.camPanX = null;
    }

    function setCourtTalking(judgeIdx, durationSec = 1.6) {
      if (judgeIdx === null || judgeIdx === undefined) {
        w.court.talkingJudge = null;
        w.court.talkingTimer = 0;
        return;
      }
      w.court.talkingJudge = judgeIdx;
      w.court.talkingTimer = durationSec;
    }

    function setCourtWhispering(flag) {
      w.court.whispering = Boolean(flag);
    }

    function setCourtLocked(flag) {
      w.court.locked = Boolean(flag);
      if (w.court.locked) {
        w.holdLeft = false;
        w.holdRight = false;
        w.keys.left = false;
        w.keys.right = false;
        w.tapTargetX = null;
        w.pendingStationId = null;
      }
    }

    function setCourtDialogOpen(flag) {
      w.court.dialogOpen = Boolean(flag);
      syncViewportSize();
      requestAnimationFrame(() => syncViewportSize());
    }

    function setBoxDialogOpen(flag) {
      w.box.dialogOpen = Boolean(flag);
      if (flag) {
        w.keys.left = w.keys.right = w.holdLeft = w.holdRight = false;
        w.tapTargetX = w.pendingStationId = null;
        w.player.vx = 0;
      }
      syncViewportSize();
      requestAnimationFrame(() => syncViewportSize());
    }

    function setBoxState({ revealed, checked } = {}) {
      if (revealed !== undefined) w.box.giftsRevealed = Boolean(revealed);
      if (checked !== undefined) w.box.checkedGifts = new Set(checked || []);
    }

    function triggerBoxGiftFx(giftId) {
      const st = BOX_STATION_DEFS.find((s) => s.giftId === giftId);
      if (!st) return;
      const gx = st.x;
      const gy = (st.cushionY || 248) - 24;
      if (giftId === 'redbull') {
        spawnParticles(gx, gy, '#ffa76d', 18, true);
        spawnParticles(gx, gy - 6, '#fff2df', 10, true);
        spawnPopup(gx, gy - 20, 'Пшшш! ×2', '#c85028', true);
      } else if (giftId === 'cats') {
        spawnFloatingHeart(gx - 12, gy - 10, 'Мяу!');
        spawnFloatingHeart(gx + 14, gy - 22, '');
        spawnParticles(gx, gy, '#f59ab2', 14, false);
      } else if (giftId === 'onepiece') {
        w.flashFrames = 2;
        w.shake = Math.max(w.shake, 4.5);
        spawnParticles(gx, gy, '#ffd473', 20, false);
        spawnPopup(gx, gy - 22, '67° N!', '#a82e4f', true);
      } else {
        spawnParticles(gx, gy, '#f38ca8', 16, false);
        spawnParticles(gx, gy - 6, '#ffd473', 10, false);
        spawnPopup(gx, gy - 20, 'Принято ✓', '#a82e4f', false);
      }
    }

    function triggerGavelSlam(doubleHit = false) {
      w.court.gavelAnim = {
        t: 0,
        doubleHit: Boolean(doubleHit),
        hit1: false,
        hit2: false
      };
    }

    function triggerJuryCheer(label = 'Единогласно!', panToJury = false) {
      w.court.juryCheerTimer = 2.8;
      w.court.judges.forEach((j) => { j.happyTimer = 2.6; });
      spawnFloatingHeart(COURT_JURY.x - 42, COURT_JURY.baseY - 89, '');
      spawnFloatingHeart(COURT_JURY.x + 28, COURT_JURY.baseY - 89, 'Мяу!');
      addCourtBubble('jury', label, { duration: 2.7, speaker: 'Присяжные', panToJury, sticky: w.court.dialogOpen });
    }

    function triggerProtestJump() {
      const p = w.player;
      p.jumpVy = -280;
      p.landAudibly = true;
      p.catchTimer = 0.45;
      p.scaleX = 0.85;
      p.scaleY = 1.18;
      spawnParticles(p.x, GROUND_Y - 82, '#ffd473', 10, false);
    }

    function warnCourtLocked() {
      if (w.court.lockWarnCooldown > 0) return;
      w.court.lockWarnCooldown = 2.6;
      w.player.scaleX = 1.12;
      w.player.scaleY = 0.9;
      AudioFX.playLocked();
      addCourtBubble('plombir', 'Оставайтесь за столиком!', { duration: 4.5, speaker: 'Пломбир' });
      setCourtTalking(1, 1.2);
      setPlayerEmotion('surprised', 2.4);
    }

    function enterLocation(loc, opts = {}) {
      preloadScene(loc);
      w.hugUntil = 0;
      w.goToSofa = false;
      w.player.landAudibly = false;
      clearPat();
      w.player.idleTime = .4;
      clearBubble();
      clearCourtBubbles();
      w.holdLeft = false;
      w.holdRight = false;
      w.keys.left = false;
      w.keys.right = false;
      w.tapTargetX = null;
      w.pendingStationId = null;
      w.tapRipple = null;
      w.lastReportedStation = undefined;
      w.nearestStation = null;

      if (loc === 'court') {
        if (w.location === 'home') w.homeSavedX = w.player.x;
        w.location = 'court';
        w.mode = 'explore';
        w.paused = false;
        w.court.whispering = false;
        w.court.talkingJudge = null;
        w.court.talkingTimer = 0;
        w.court.gavelAnim = null;
        w.court.shockwaves = [];
        w.court.juryCheerTimer = 0;
        w.court.dialogOpen = false;

        if (opts.walkIn) {
          w.player.x = 138;
          w.player.facing = 1;
          w.player.vx = 0;
          w.court.locked = true;
          w.court.walkInTargetX = COURT_PODIUM.x;
          w.court.onWalkInDone = opts.onWalkInDone || null;
        } else {
          w.player.x = opts.spawnX !== undefined ? opts.spawnX : COURT_PODIUM.x;
          w.player.facing = 1;
          w.player.vx = 0;
          w.court.locked = Boolean(opts.locked);
          w.court.walkInTargetX = null;
          w.court.onWalkInDone = null;
        }
      } else if (loc === 'box') {
        if (w.location === 'home') w.homeSavedX = w.player.x;
        w.location = 'box';
        w.mode = 'explore';
        w.paused = false;
        w.court.locked = false;
        w.court.dialogOpen = false;
        w.box.dialogOpen = false;
        w.player.x = opts.spawnX !== undefined ? opts.spawnX : 196;
        w.player.facing = 1;
        w.player.vx = 0;
        setPlayerEmotion('neutral', 0);
      } else {
        w.location = 'home';
        w.mode = 'explore';
        w.paused = false;
        w.court.locked = false;
        w.court.dialogOpen = false;
        w.box.dialogOpen = false;
        w.court.walkInTargetX = null;
        w.court.onWalkInDone = null;
        w.court.whispering = false;
        w.player.x = opts.spawnX !== undefined ? opts.spawnX : w.homeSavedX;
        w.player.vx = 0;
      }
      syncViewportSize();
    }

    function shakeTree() {
      const tree = STATION_DEFS.find((s) => s.id === 'tree');
      w.treeShakeTimer = 0.55;
      w.shake = Math.max(w.shake, 3.2);
      AudioFX.playTreeShake();
      vibrate(12);
      if (tree) {
        spawnParticles(tree.x, tree.baseY - 125, '#fff9ee', 16, false);
        spawnParticles(tree.x, tree.baseY - 90, '#ffd473', 10, false);
        spawnParticles(tree.x, tree.baseY - 105, '#f59ab2', 8, false);
      }
    }

    function celebrateRoomComplete() {
      spawnParticles(w.player.x, GROUND_Y - 88, '#ffd473', 18, false);
      spawnParticles(w.player.x, GROUND_Y - 64, '#c84064', 14, false);
      spawnFloatingHeart(w.player.x, GROUND_Y - 114, '5/5!');
      triggerJump(true);
    }

    function walkToStation(stationId, autoOpen = true) {
      if (w.mode !== 'explore') return;
      if (w.location === 'court' && w.court.locked) {
        warnCourtLocked();
        return;
      }
      const st = getStations().find((s) => s.id === stationId);
      if (!st) return;
      clearBubble();
      const ww = getWorldW();
      const destX = Math.max(46, Math.min(ww - 46, st.x + (st.stopOffset || 0)));
      w.tapTargetX = destX;
      w.pendingStationId = autoOpen ? stationId : null;
      w.tapRipple = { x: destX, y: GROUND_Y - 2, life: 0.45, maxLife: 0.45 };
      if (callbacks.onUserMoved) callbacks.onUserMoved();
    }

    function setVisited(list) {
      w.visitedStations = new Set(list || []);
    }

    function setStoryState({ locked, quest, actionOverrides, winter, coolLights } = {}) {
      w.winter = winter;
      w.coolLights = coolLights;
      w.lockedStations = new Set(locked || []);
      w.questStation = quest || null;
      w.stationActionOverrides = actionOverrides || {};
    }

    function setPaused(flag) {
      w.paused = Boolean(flag);
      if (w.paused) AudioFX.stopAnya();
      if (w.paused) {
        w.holdLeft = false;
        w.holdRight = false;
        w.keys.left = false;
        w.keys.right = false;
      }
    }

    /* --------------------------------------------------------------------
       Встроенная мини-игра прямо в комнате
       -------------------------------------------------------------------- */

    function notifyGameHud(tickerText) {
      // При серии уловов озвучиваем только часть реплик, чтобы слышать сами подарки.
      const g = w.game;
      const speaker = tickerText ? C.cats.findIndex(cat => tickerText.startsWith(cat.name + ':')) : -1;
      if (speaker >= 0 && g.active && g.score < g.targetScore &&
          g.elapsed >= g.nextCommentAt - (tickerText === C.game.commentary.almost ? 2 : 0)) {
        AudioFX.playCatVoice(speaker, tickerText === C.game.commentary.start ? 'talk' : 'aside');
        g.nextCommentAt = g.elapsed + 3.2;
      }
      if (callbacks.onGameHud) {
        callbacks.onGameHud({
          score: w.game.score,
          targetScore: w.game.targetScore,
          combo: w.game.combo,
          fever: w.game.feverTimer > 0,
          feverLeft: w.game.feverTimer,
          feverRatio: Math.max(0, Math.min(1, w.game.feverTimer / w.game.feverDuration)),
          speaker,
          ticker: tickerText
        });
      }
    }

    function startMiniGame() {
      clearBubble();
      w.mode = 'minigame-story';
      syncViewportSize();
      w.paused = false;
      w.tapTargetX = null;
      w.pendingStationId = null;

      const g = w.game;
      g.active = true;
      g.finished = false;
      g.score = 0;
      g.combo = 0;
      g.maxCombo = 0;
      g.elapsed = 0;
      g.feverTimer = 0;
      g.feverTriggered = false;
      g.almostShown = false;
      g.nextCommentAt = 0;
      g.spawnTimer = 0.35;
      g.lastSpawnType = null;
      g.items = [];
      g.suckedItems = [];

      const center = w.arenaCamX + w.viewW / 2;
      w.camTargetX = w.arenaCamX;
      w.player.x = center;
      w.player.vx = 0;
      w.player.jumpY = 0;
      w.player.jumpVy = 0;
      w.player.landAudibly = false;
      w.player.idleTime = .4;
      g.targetX = center;

      notifyGameHud(C.game.commentary.start);
      if (callbacks.onModeChange) callbacks.onModeChange(w.mode);
      if (callbacks.onSliderSync) callbacks.onSliderSync(0.5);
    }

    function stopMiniGame() {
      w.game.active = false;
      w.game.finished = false;
      w.game.items = [];
      w.game.suckedItems = [];
      w.game.feverTimer = 0;
      w.mode = 'explore';
      w.paused = false;
      syncViewportSize();
      if (callbacks.onModeChange) callbacks.onModeChange('explore');
    }

    function setMiniGameSliderRatio(ratio) {
      if (w.mode === 'explore' || !w.game.active) return;
      const clamped = Math.max(0.1, Math.min(0.9, ratio));
      w.game.targetX = w.arenaCamX + clamped * w.viewW;
    }

    function pickNextItemType() {
      const g = w.game;
      const progress = g.score / g.targetScore;

      if (g.feverTimer > 0) {
        const pool = ['pocky', 'sushi', 'plushcat', 'onepiece', 'kitten'];
        return pool[Math.floor(Math.random() * pool.length)];
      }
      const r = Math.random();
      if (g.elapsed < 3.2) {
        if (r < 0.38) return 'pocky';
        if (r < 0.72) return 'sushi';
        return 'plushcat';
      }
      if (!g.feverTriggered && g.elapsed > 7.2 && Math.random() < 0.32) {
        return 'redbull';
      }
      const hazardChance = Math.min(0.22, 0.08 + progress * 0.14);
      if (r < hazardChance) return 'bowl';
      if (r < hazardChance + 0.12) return 'redbull';
      if (r < hazardChance + 0.23) return 'onepiece';
      if (r < hazardChance + 0.34) return 'kitten';
      if (r < hazardChance + 0.56) return 'plushcat';
      if (r < hazardChance + 0.78) return 'pocky';
      return 'sushi';
    }

    function spawnGameItem() {
      const g = w.game;
      let type = pickNextItemType();
      if (type === g.lastSpawnType && Math.random() < 0.85) {
        type = pickNextItemType();
      }
      g.lastSpawnType = type;
      const def = ITEM_CATALOG[type];
      const progress = Math.min(1, g.score / g.targetScore);
      const speedBoost = 1 + progress * 0.34 + (g.feverTimer > 0 ? 0.14 : 0);

      const margin = 30;
      const span = Math.max(80, w.viewW - margin * 2);
      let lx = margin + Math.random() * span;
      const recent = g.items[g.items.length - 1];
      if (recent && recent.y < 90 && Math.abs((recent.x - w.arenaCamX) - lx) < 52) {
        lx = lx < w.viewW / 2 ? lx + 64 : lx - 64;
        lx = Math.max(margin, Math.min(w.viewW - margin, lx));
      }

      g.items.push({
        type,
        x: w.arenaCamX + lx,
        y: -26,
        vy: def.speed * speedBoost,
        vx: (Math.random() - 0.5) * (def.rare ? 20 : 10),
        size: def.size,
        rot: (Math.random() - 0.5) * 0.25,
        vrot: (Math.random() - 0.5) * 1.1,
        wobble: Math.random() * Math.PI * 2
      });
    }

    function activateFever() {
      const g = w.game;
      g.feverTimer = g.feverDuration;
      g.feverTriggered = true;
      w.shake = Math.max(w.shake, 6);
      w.hitstop = 3;
      w.flashFrames = 2;
      AudioFX.playFever();
      vibrate(22);

      g.items.forEach((it) => {
        if (it.type === 'bowl') {
          it.type = 'sushi';
          it.size = ITEM_CATALOG.sushi.size;
          spawnParticles(it.x, it.y, '#ffa56e', 8, false);
        }
      });

      if (callbacks.onFever) callbacks.onFever();
    }

    function finishMiniGame() {
      const g = w.game;
      g.active = false;
      g.finished = true;
      w.hitstop = 0;

      AudioFX.playVictory67();
      vibrate(30);
      triggerJump(true);
      notifyGameHud(C.game.commentary.win);
      spawnParticles(w.player.x, GROUND_Y - 56, '#ffd473', 26, false);
      spawnParticles(w.arenaCamX + w.viewW / 2, 160, '#c84064', 24, false);

      if (callbacks.onGameComplete) {
        callbacks.onGameComplete({
          won: true,
          score: g.targetScore,
          maxCombo: Math.max(1, g.maxCombo),
          timeSec: Math.max(1, Math.round(g.elapsed))
        });
      }
    }

    function handleCatch(item) {
      const g = w.game;
      const p = w.player;
      const def = ITEM_CATALOG[item.type];

      if (def.hazard) {
        g.combo = 0;
        w.shake = Math.max(w.shake, 7);
        p.scaleX = 0.84;
        p.scaleY = 1.18;
        setPlayerEmotion('surprised', 1.1);
        AudioFX.playBowlBonk();
        vibrate(24);
        spawnParticles(item.x, item.y, '#9c6470', 10, false);
        spawnPopup(item.x, GROUND_Y - 96, def.label, '#7a2538', false);
        g.score = Math.max(0, g.score + def.pts);
        notifyGameHud(C.game.commentary.bowl);
        return;
      }

      g.combo += 1;
      if (g.combo > g.maxCombo) g.maxCombo = g.combo;
      const mult = g.feverTimer > 0 ? 2 : 1;
      const gained = def.pts * mult;
      g.score += gained;

      // Подарок залетает ПЕРЕД Аней прямо в открытую крышку розовой коробки!
      g.suckedItems.push({
        type: item.type,
        x: item.x,
        y: item.y,
        size: item.size,
        life: 0.18,
        maxLife: 0.18
      });

      p.catchTimer = def.rare ? 0.38 : 0.26;
      if (p.jumpY >= -1) {
        p.jumpVy = def.rare ? -165 : -105;
      }
      p.scaleX = def.rare ? 1.22 : 1.14;
      p.scaleY = def.rare ? 0.82 : 0.88;

      if (def.fever) {
        activateFever();
      } else if (def.katana) {
        w.hitstop = 3;
        w.shake = Math.max(w.shake, 4.5);
        w.flashFrames = 1;
        AudioFX.playKatana();
        vibrate(14);
      } else if (def.kitten) {
        w.hitstop = 2;
        AudioFX.playPurr(0);
        vibrate(12);
      } else {
        AudioFX.playCatch(g.combo);
        vibrate(7);
      }

      spawnParticles(item.x, GROUND_Y - 52, def.color, def.rare ? 16 : 9, false);
      const popLabel = mult > 1 && !def.fever ? `+${gained} ×2` : def.label;
      spawnPopup(item.x, GROUND_Y - 100, popLabel, def.color, Boolean(def.rare));

      let ticker = C.game.commentary[item.type] || null;
      if (!g.almostShown && g.score >= g.targetScore - 15 && g.score < g.targetScore) {
        g.almostShown = true;
        ticker = C.game.commentary.almost;
      }
      notifyGameHud(ticker);

      if (g.score >= g.targetScore) {
        finishMiniGame();
      }
    }

    /* --------------------------------------------------------------------
       Ввод на холсте (100% точное соответствие координатам w.viewW!)
       -------------------------------------------------------------------- */

    function canvasLogicalPos(e) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return { lx: w.viewW / 2, ly: w.viewH / 2 };
      return {
        lx: ((e.clientX - rect.left) / rect.width) * w.viewW,
        ly: ((e.clientY - rect.top) / rect.height) * w.viewH
      };
    }

    let dragPointerId = null;

    // Прозрачная кнопка следует за фигуркой. Она принимает касания раньше холста,
    // поэтому поглаживание не двигает Аню и не переключает реплики суда.
    const patZone = document.getElementById('anya-zone');
    const patButton = document.getElementById('pat-anya');
    const patLabel = document.getElementById('anya-reaction');
    let patPointer = null;
    let patUntil = 0;
    let patIndex = 0;
    let patSprite = null;
    let patMotion = null;
    let lastPatSound = -1;
    let lastPatHeart = -1;
    let patLayout = '';

    function clearPat() {
      patPointer = null;
      patUntil = 0;
      patSprite = null;
      patMotion = null;
      canvas.parentElement.style.removeProperty('--pat-face');
      patLabel.hidden = true;
      patZone.querySelectorAll('.pat-heart').forEach(node => node.remove());
    }

    function floatPatHeart(small = false) {
      const heart = document.createElement('i');
      heart.className = small ? 'pat-heart small' : 'pat-heart';
      heart.setAttribute('aria-hidden', 'true');
      heart.addEventListener('animationend', () => heart.remove(), {once:true});
      patZone.append(heart);
    }

    function showPat(reaction) {
      if (patSprite !== reaction.sprite) {
        patSprite = reaction.sprite;
        canvas.parentElement.style.setProperty('--pat-face', 'url("' + sprites[patSprite].src + '")');
      }
      patUntil = w.elapsed + 1.85;
      patLabel.hidden = false;
      if (patLabel.textContent !== reaction.text) patLabel.textContent = reaction.text;
      if (w.elapsed - lastPatHeart > .24 && !reduceMotion.matches) {
        floatPatHeart();
        lastPatHeart = w.elapsed;
      }
    }

    function patAnya() {
      if (patZone.hidden || w.paused || w.mode !== 'explore') return;
      callbacks.onUserMoved?.();
      clearBubble();
      const reaction = C.world.anyaPats[patIndex++ % C.world.anyaPats.length];
      if (canAnimatePat() && !(patMotion?.hop && w.elapsed - patMotion.start < hopDuration)) {
        const from = patPose();
        patMotion = { start: w.elapsed, hop: reaction.hop, dir: patIndex % 2 ? 1 : -1, aim: 0, from };
        if (reaction.hop) floatPatHeart(true);
      }
      showPat(reaction);
      callbacks.onAnyaPat?.();
      if (w.elapsed - lastPatSound > .35) {
        AudioFX.playHeadPat();
        lastPatSound = w.elapsed;
      }
    }

    function bindPatButton(patButton) {
      patButton.addEventListener('pointerdown', e => {
        if (!e.isPrimary || e.button !== 0 || patPointer) return;
        patPointer = { id:e.pointerId, x:e.clientX, y:e.clientY, since:w.elapsed, distance:0 };
        try { patButton.setPointerCapture(e.pointerId); } catch { patPointer = null; }
        patAnya();
      });
      patButton.addEventListener('pointermove', e => {
        if (patPointer?.id !== e.pointerId) return;
        const rect = patButton.getBoundingClientRect();
        if (e.clientX < rect.left-12 || e.clientX > rect.right+12 ||
            e.clientY < rect.top-12 || e.clientY > rect.bottom+12) {
          patPointer = null;
          return;
        }
        patPointer.distance += Math.hypot(e.clientX-patPointer.x, e.clientY-patPointer.y);
        patPointer.x = e.clientX;
        patPointer.y = e.clientY;
        patPointer.aim = Math.max(-1, Math.min(1, (e.clientX - rect.left) * 2 / rect.width - 1));
        if (patPointer.distance >= 24) {
          patPointer.distance = 0;
          showPat(C.world.anyaStroke);
        }
      });
      for (const event of ['pointerup','pointercancel','lostpointercapture']) {
        patButton.addEventListener(event, e => {
          if (patPointer?.id === e.pointerId) patPointer = null;
        });
      }
      patButton.addEventListener('click', e => { if (!e.detail) patAnya(); });
      patButton.addEventListener('keydown', e => {
        if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
      });
      patButton.addEventListener('contextmenu', e => e.preventDefault());
    }
    bindPatButton(patButton);

    // Маленький прыжок от радости не меняет физику игры, маршрут и реплики суда.
    const restingPose = { rise: 0, dip: 0, lean: 0, nod: 0, tilt: 0 };
    const hopDuration = .7;
    function canAnimatePat() {
      const p = w.player;
      return !reduceMotion.matches && Math.abs(p.vx) <= 14 && !p.jumpY && !p.jumpVy && !p.catchTimer;
    }

    function patPose() {
      if (!patMotion) return restingPose;
      if (!canAnimatePat() || w.elapsed >= patUntil) {
        patMotion = null;
        return restingPose;
      }
      const t = w.elapsed - patMotion.start;
      const { dir, aim, from } = patMotion;
      if (patMotion.hop && t < hopDuration) {
        // Короткое приседание, полёт по параболе и мягкое приземление.
        if (t < .12) {
          const u = t / .12;
          return { ...restingPose, dip: .047 * Math.sin(Math.PI * u), nod: from.nod * (1-u), tilt: from.tilt * (1-u) };
        }
        if (t < .50) {
          const u = (t - .12) / .38;
          const arc = 4 * u * (1 - u);
          return { ...restingPose, rise: Math.round(14 * arc), lean: .045 * dir * arc };
        }
        return { ...restingPose, dip: .038 * Math.sin(Math.PI * (t - .50) / .20) };
      }

      // Аня прячет подбородок в воротник. При движении пальца она тянется за ним.
      const age = t - (patMotion.hop ? hopDuration : 0);
      const ease = Math.min(1, age / .25, (patUntil - w.elapsed) / .52);
      const weight = ease * ease * (3 - 2 * ease);
      const sway = Math.cos((age - .25) * 4.1);
      // При повторном тапе начинаем с текущего наклона головы.
      const carry = t < .25 ? 1 - weight : 0;
      return {
        ...restingPose,
        nod: from.nod * carry + weight * (8.5 + 1.5 * sway),
        tilt: from.tilt * carry + weight * (.105 * dir * sway * (1 - Math.abs(aim)) + .145 * aim)
      };
    }

    // Контур отделяет волосы и подбородок от свитера в исходных координатах 115 × 260.
    const patHead = new Path2D(
      'M0 0H115V115H102L95 102L90 97L86 101L87 114L84 119L80 121L81 112L75 105V97' +
      'L77 91L72 85H65L62 86H52L49 85H43L38 91L40 98V105L34 112L35 117L38 120' +
      'L32 119L27 114L28 101L25 97L20 102L13 115H0Z'
    );
    function drawPatPose(sprite, height, pose) {
      ctx.translate(0, -height);
      ctx.scale(height / 260, height / 260);
      ctx.drawImage(sprites.anyaPatBody, -57.5, 78);
      ctx.translate(0, 85 + pose.nod);
      ctx.rotate(pose.tilt);
      ctx.translate(-57.5, -85);
      ctx.clip(patHead);
      ctx.drawImage(sprite, 0, 0, 115, 260);
    }

    function updatePat(groundY, height) {
      const active = !w.paused && w.mode === 'explore' &&
        !(w.hugUntil > w.elapsed) && !(w.location === 'court' && w.court.walkInTargetX !== null);
      if (patZone.hidden === active) patZone.hidden = !active;
      if (!active) {
        if (patUntil || patPointer) clearPat();
        return restingPose;
      }
      if (patPointer && w.elapsed - patPointer.since >= .6) {
        if (patSprite !== C.world.anyaStroke.sprite || patLabel.textContent !== C.world.anyaStroke.text) {
          showPat(C.world.anyaStroke);
        }
        patUntil = w.elapsed + 1.6;
      }
      if (patUntil && w.elapsed >= patUntil) clearPat();
      const pose = patPose();
      syncPatZone(groundY, height, pose.rise);
      return pose;
    }

    function syncPatZone(groundY, height, rise) {
      const p = w.player;
      const x = Math.round((p.x - Math.round(w.camX)) * w.pxWidth / w.viewW);
      const y = Math.round((groundY + p.jumpY - height) * w.pxHeight / w.viewH);
      const key = [x, y, height, rise, Math.round(p.x), w.location, w.nearestStation?.id, w.pxWidth, w.pxHeight, w.viewH, w.viewW, w.canvasLeft, w.canvasTop].join('/');
      if (key === patLayout) return;
      patLayout = key;
      patZone.style.transform = 'translate(' + (w.canvasLeft + x) + 'px,' + (w.canvasTop + y) + 'px)';
      patButton.style.width = Math.max(42, Math.round(height * .49 * w.pxWidth / w.viewW)) + 'px';
      patZone.style.setProperty('--pat-height', Math.round(height * w.pxHeight / w.viewH) + 'px');
      patZone.style.setProperty('--pat-y', y + 'px');
      patZone.style.setProperty('--pat-rise', Math.round(rise * w.pxHeight / w.viewH) + 'px');
      // Держим подпись у макушки. Возле котов оставляем место для их мордочек сбоку.
      const cats = w.location === 'home' && w.nearestStation?.kittens ? w.nearestStation : null;
      let left = 8 - x;
      let right = w.pxWidth - x - 8;
      if (cats) {
        const edge = cats.id === 'finale' ? 43 : 55;
        const room = Math.max(16, (Math.abs(p.x - cats.x) - edge) * w.pxWidth / w.viewW);
        const minWidth = w.pxWidth <= 360 ? 125 : 141;
        if (p.x > cats.x) left = Math.max(left, Math.min(-room, right - minWidth));
        else right = Math.min(right, Math.max(room, left + minWidth));
      }
      patZone.classList.toggle('near-kittens', !!cats);
      patZone.classList.toggle('hearts-left', cats ? p.x < cats.x : x > w.pxWidth - 75);
      patZone.style.setProperty('--pat-left', Math.round(left) + 'px');
      patZone.style.setProperty('--pat-right', Math.round(right) + 'px');
    }

    function onPointerDown(e) {
      if (w.paused || (w.location === 'box' && w.box.dialogOpen)) return;
      e.preventDefault();
      const { lx, ly } = canvasLogicalPos(e);

      if (w.mode !== 'explore') {
        if (!w.game.active) return;
        dragPointerId = e.pointerId;
        try { canvas.setPointerCapture(e.pointerId); } catch {}
        setMiniGameSliderRatio(lx / w.viewW);
        return;
      }

      if (callbacks.onUserMoved) callbacks.onUserMoved();

      const ww = getWorldW();
      const worldX = Math.max(46, Math.min(ww - 46, w.camX + lx));

      // При чтении тап по холсту (включая самих судей) продолжает диалог.
      if (w.location === 'court' && w.court.dialogOpen && callbacks.isReadingCourt?.()) return;

      // 1. Явный клик по активной розовой кнопке взаимодействия НАД ближайшим предметом!
      const ir = w.activeInteractRect;
      if (
        ir &&
        worldX >= ir.x - 10 &&
        worldX <= ir.x + ir.w + 10 &&
        ly >= ir.y - 10 &&
        ly <= ir.y + ir.h + 14
      ) {
        w.tapTargetX = null;
        w.pendingStationId = null;
        clearBubble();
        if (callbacks.onInteractStation) callbacks.onInteractStation(ir.stationId);
        return;
      }

      // 1b. В зале суда — можно гладить любого из 3 пиксельных судей и присяжных прямо на холсте!
      if (w.location === 'court') {
        for (let i = 0; i < COURT_JUDGE_DEFS.length; i += 1) {
          const jd = COURT_JUDGE_DEFS[i];
          const jst = w.court.judges[i];
          const jx = jd.x + jst.leanX;
          if (Math.abs(worldX - jx) <= 38 && ly >= jd.benchY - jd.h - 6 && ly <= jd.benchY + 8) {
            jst.petPop = 0.34;
            spawnFloatingHeart(jx, jd.benchY - jd.h - 6, '');
            spawnParticles(jx, jd.benchY - jd.h * 0.55, '#f59ab2', 8, false);
            if (callbacks.onCourtPetJudge) callbacks.onCourtPetJudge(i, e.clientX, e.clientY);
            return;
          }
        }
        if (Math.abs(worldX - COURT_JURY.x) <= COURT_JURY.w * 0.48 && ly >= COURT_JURY.baseY - COURT_JURY.h - 14 && ly <= COURT_JURY.baseY + 8) {
          // Определяем, какого именно кота-присяжного погладили, чтобы он весело подпрыгнул!
          const rel = (worldX - (COURT_JURY.x - COURT_JURY.w / 2)) / COURT_JURY.w;
          let bestIdx = 0;
          let bestDist = 99;
          COURT_JURY_CAT_DEFS.forEach((jc, idx) => {
            const d = Math.abs(rel - jc.relX);
            if (d < bestDist) { bestDist = d; bestIdx = idx; }
          });
          w.court.juryCats[bestIdx].petPop = 0.42;
          const kx = COURT_JURY.x - COURT_JURY.w / 2 + COURT_JURY_CAT_DEFS[bestIdx].relX * COURT_JURY.w;
          spawnFloatingHeart(kx, COURT_JURY.baseY - 89, 'Мяу!');
          spawnParticles(kx, COURT_JURY.baseY - COURT_JURY.h + 10, '#f59ab2', 8, false);
          if (callbacks.onCourtPetJury) callbacks.onCourtPetJury(bestIdx);
          return;
        }
        if (w.court.dialogOpen) return;
        if (w.court.locked) {
          warnCourtLocked();
          return;
        }
      }

      // 2. Секретный тап по портрету котика высоко на стене (только в домашней комнате!)
      if (
        w.location === 'home' &&
        ly < 192 &&
        Math.abs(worldX - PORTRAIT_ZONE.x) <= PORTRAIT_ZONE.w * 0.6 &&
        Math.abs(ly - PORTRAIT_ZONE.y) <= PORTRAIT_ZONE.h * 0.55
      ) {
        AudioFX.playPurr(1);
        spawnFloatingHeart(PORTRAIT_ZONE.x, PORTRAIT_ZONE.y - 22, 'Мур!');
        spawnParticles(PORTRAIT_ZONE.x, PORTRAIT_ZONE.y, '#f59ab2', 8, false);
        sayBubble(C.world.portraitQuip, 2.4);
        return;
      }

      // 3. Секретный тап по верхней створке зимнего окна (только в домашней комнате!)
      if (w.location === 'home' && ly < 239) {
        for (let i = 0; i < WINDOW_ZONES.length; i += 1) {
          const wz = WINDOW_ZONES[i];
          if (Math.abs(worldX - wz.x) <= 50 && ly >= 97) {
            w.snowGustTimer = 2.4;
            AudioFX.playFrost();
            w.frost = {x:wz.x, side:worldX < wz.x ? -1 : 1, until:w.elapsed+4};
            clearBubble();
            return;
          }
        }
      }

      // Тап по стоящей Ане теперь принимает кнопка над спрайтом. Прыжок остаётся на панели и клавиатуре.
      // A deliberate tap on a prop is distinct from walking past it.
      if (w.location === 'home') {
        const hit = STATION_DEFS.find(st => Math.abs(worldX - st.x) < st.w / 2 &&
          ly >= st.baseY - st.h - 26 && ly <= st.baseY);
        if (hit) {
          if (w.nearestStation === hit) callbacks.onInteractStation?.(hit.id);
          else walkToStation(hit.id, false);
          return;
        }
      }

      if (w.location === 'box' && !w.box.dialogOpen) {
        const stand = BOX_STATION_DEFS.find(st => st.giftId && Math.abs(worldX - st.x) <= 45 && ly >= 165 && ly <= 305);
        if (stand) {
          if (w.nearestStation === stand) callbacks.onInteractStation?.(stand.id);
          else walkToStation(stand.id, false);
          return;
        }
      }

      // 5. Свободная ходьба в любую точку комнаты — НИКАКИХ зацепов за мебель!
      w.tapTargetX = worldX;
      w.pendingStationId = null;
      w.tapRipple = { x: worldX, y: GROUND_Y - 2, life: 0.45, maxLife: 0.45 };
    }

    function onPointerMove(e) {
      if (w.paused) return;
      if (w.mode === 'explore') {
        const { lx, ly } = canvasLogicalPos(e);
        const worldX = w.camX + lx;
        const ir = w.activeInteractRect;
        const overInteract = Boolean(
          ir &&
          worldX >= ir.x - 10 &&
          worldX <= ir.x + ir.w + 10 &&
          ly >= ir.y - 10 &&
          ly <= ir.y + ir.h + 14
        );
        canvas.style.cursor = overInteract || (w.court.dialogOpen && callbacks.isReadingCourt?.()) ? 'pointer' : 'default';
        return;
      }
      if (!w.game.active) return;
      if (dragPointerId === e.pointerId || (e.pointerType === 'mouse' && e.buttons === 1)) {
        e.preventDefault();
        const { lx } = canvasLogicalPos(e);
        setMiniGameSliderRatio(lx / w.viewW);
      }
    }

    function onPointerUp(e) {
      if (dragPointerId === e.pointerId) {
        dragPointerId = null;
        try { canvas.releasePointerCapture(e.pointerId); } catch {}
      }
    }

    function onKeyDown(e) {
      if (w.paused || w.court.dialogOpen || w.box.dialogOpen || (e.target instanceof HTMLButtonElement && ['Enter',' '].includes(e.key))) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'ф' || e.key === 'Ф') {
        if (w.location === 'court' && w.court.locked) { warnCourtLocked(); return; }
        w.keys.left = true;
        w.tapTargetX = null;
        w.pendingStationId = null;
        if (callbacks.onUserMoved) callbacks.onUserMoved();
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'в' || e.key === 'В') {
        if (w.location === 'court' && w.court.locked) { warnCourtLocked(); return; }
        w.keys.right = true;
        w.tapTargetX = null;
        w.pendingStationId = null;
        if (callbacks.onUserMoved) callbacks.onUserMoved();
      }
      if (w.mode === 'explore' && (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === 'ц')) {
        e.preventDefault();
        triggerJump(false);
      }
      if (w.mode === 'explore' && (e.key === 'Enter' || e.key === 'e' || e.key === 'E' || e.key === 'у')) {
        if (w.nearestStation && callbacks.onInteractStation) {
          callbacks.onInteractStation(w.nearestStation.id);
        }
      }
    }

    function onKeyUp(e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'ф' || e.key === 'Ф') w.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'в' || e.key === 'В') w.keys.right = false;
    }

    function onWindowBlur() {
      patPointer = null;
      w.holdLeft = false;
      w.holdRight = false;
      w.keys.left = false;
      w.keys.right = false;
    }

    canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
    canvas.addEventListener('pointermove', onPointerMove, { passive: false });
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    /* --------------------------------------------------------------------
       Физика, walk-cycle и обновление состояния
       -------------------------------------------------------------------- */

    function updateWalkCycle(dt, moveSpeed) {
      const p = w.player;
      if (Math.abs(moveSpeed) <= 14) {
        p.idleTime += dt;
        return;
      }

      p.facing = moveSpeed > 0 ? 1 : -1;
      const running = w.mode !== 'explore';
      const framePx = running ? 20 : 18;
      const stride = 2 * framePx;
      // Даже короткое нажатие на стрелку даёт один шаг. Следующий начинается с другой ноги.
      if (p.idleTime > 0) p.walkDist = (p.nextFoot + 2) * stride - 7;
      p.idleTime = 0;
      const previous = Math.floor(p.walkDist / stride);
      p.walkDist += Math.abs(moveSpeed) * dt;
      p.walkFrame = Math.floor(p.walkDist / framePx) % 4;

      // Считаем пересечение границы шага и при пропущенном кадре на быстром свайпе.
      const current = Math.floor(p.walkDist / stride);
      if (current === previous || p.jumpY < 0 || p.jumpVy < 0 || w.elapsed < p.nextStepAt) return;
      const foot = current % 2;
      p.nextFoot = 1 - foot;
      p.nextStepAt = w.elapsed + .14;
      spawnDust(p.x, p.facing);
      AudioFX.playStep(foot, w.location, running);
    }

    function update(dt) {
      w.elapsed += dt;
      // Пока открыто меню, сохраняем и объятие с письмом, и путь к дивану.
      if (w.paused && w.hugUntil) w.hugUntil += dt;

      if (w.snowGustTimer > 0) w.snowGustTimer = Math.max(0, w.snowGustTimer - dt);
      const gustMult = w.snowGustTimer > 0 ? 2.6 : 1;

      for (let i = 0; i < w.windowSnow.length; i += 1) {
        const s = w.windowSnow[i];
        s.y += s.vy * gustMult * dt;
        s.x += (Math.sin(w.elapsed * 1.3 + s.phase) * 9 + (w.snowGustTimer > 0 ? 26 : 0)) * dt;
        if (s.y > 265) {
          s.y = 42;
          s.x = Math.random() * HOME_WORLD_W;
        }
      }

      // Обновляем живых актёров Зала суда (судьи, молоток, ударные волны, баблы сверху, присяжные!)
      if (w.location === 'court') {
        const ct = w.court;
        if (ct.lockWarnCooldown > 0) ct.lockWarnCooldown = Math.max(0, ct.lockWarnCooldown - dt);
        if (ct.juryCheerTimer > 0) ct.juryCheerTimer = Math.max(0, ct.juryCheerTimer - dt);
        if (ct.talkingTimer > 0) {
          ct.talkingTimer = Math.max(0, ct.talkingTimer - dt);
          if (ct.talkingTimer === 0) ct.talkingJudge = null;
        }

        for (let i = 0; i < ct.judges.length; i += 1) {
          const js = ct.judges[i];
          const targetLean = ct.whispering ? (i === 0 ? 17 : i === 2 ? -17 : 0) : 0;
          const targetTilt = ct.whispering ? (i === 0 ? 0.13 : i === 2 ? -0.13 : 0) : 0;
          js.leanX += (targetLean - js.leanX) * Math.min(1, dt * 8);
          js.tilt += (targetTilt - js.tilt) * Math.min(1, dt * 8);
          if (js.petPop > 0) js.petPop = Math.max(0, js.petPop - dt);
          if (js.happyTimer > 0) js.happyTimer = Math.max(0, js.happyTimer - dt);

          js.blinkTimer -= dt;
          if (js.blinkTimer <= 0) {
            js.blinking = !js.blinking;
            js.blinkTimer = js.blinking ? 0.13 : 2.3 + Math.random() * 2.8;
          }

          // Кивок и движение рта совпадают со слогами, в том числе у шепчущихся котов.
          const level = AudioFX.getCatVoiceLevel(i);
          js.mouth += (level - js.mouth) * Math.min(1, dt * (level > js.mouth ? 31 : 17));
          const isTalking = ct.talkingJudge === i || js.mouth > .1;
          const happyHop = js.happyTimer > 0 ? -Math.abs(Math.sin(w.elapsed * 11 + i * 0.9)) * 6.5 : 0;
          const nod = -js.mouth * (ct.whispering ? 2.2 : 4.8);
          const targetBounce = reduceMotion.matches ? 0 : isTalking ? nod : happyHop;
          const petBounce = js.petPop > 0 ? -Math.sin((js.petPop / 0.34) * Math.PI) * 9 : 0;
          js.bounceY += ((targetBounce + petBounce) - js.bounceY) * Math.min(1, dt * 22);
        }

        // Живые движения 4 котов-присяжных (моргание, кивки, перешёптывание попарно, волна радости!)
        for (let i = 0; i < ct.juryCats.length; i += 1) {
          const jc = ct.juryCats[i];
          if (jc.petPop > 0) jc.petPop = Math.max(0, jc.petPop - dt);
          jc.blinkTimer -= dt;
          if (jc.blinkTimer <= 0) {
            jc.blinking = !jc.blinking;
            jc.blinkTimer = jc.blinking ? 0.13 : 2.1 + Math.random() * 3.1;
          }
          // Во время шёпота присяжные тоже наклоняются друг к другу попарно (0↔1 и 2↔3)!
          const whisperDir = (i % 2 === 0 ? 1 : -1);
          const tLean = ct.whispering ? whisperDir * 3.4 : 0;
          const idleTilt = Math.sin(w.elapsed * 1.85 + jc.phase) * 0.05;
          const tTilt = ct.whispering ? whisperDir * 0.1 + Math.sin(w.elapsed * 10 + i) * 0.04 : idleTilt;
          jc.leanX += (tLean - jc.leanX) * Math.min(1, dt * 8);
          jc.tilt += (tTilt - jc.tilt) * Math.min(1, dt * 8);

          const cheerWave = ct.juryCheerTimer > 0
            ? -Math.abs(Math.sin(w.elapsed * 13 - i * 0.65)) * 9.5
            : Math.sin(w.elapsed * 2.5 + jc.phase) * 1.2;
          const pop = jc.petPop > 0 ? -Math.sin((jc.petPop / 0.42) * Math.PI) * 10 : 0;
          jc.hopY += ((cheerWave + pop) - jc.hopY) * Math.min(1, dt * 20);
        }

        if (ct.gavelAnim) {
          const ga = ct.gavelAnim;
          ga.t += dt;
          if (!ga.hit1 && ga.t >= 0.20) {
            ga.hit1 = true;
            AudioFX.playGavel();
            vibrate(24);
            w.shake = Math.max(w.shake, 7.5);
            w.flashFrames = 2;
            ct.shockwaves.push({ x: GAVEL_BLOCK.x, y: GAVEL_BLOCK.y, r: 6, life: 0.44, maxLife: 0.44 });
            spawnParticles(GAVEL_BLOCK.x, GAVEL_BLOCK.y - 4, '#ffd473', 14, true);
            spawnParticles(GAVEL_BLOCK.x, GAVEL_BLOCK.y - 6, '#fff8e8', 8, true);
          }
          if (ga.doubleHit && !ga.hit2 && ga.t >= 0.60) {
            ga.hit2 = true;
            AudioFX.playGavel();
            vibrate(28);
            w.shake = Math.max(w.shake, 8.5);
            w.flashFrames = 2;
            ct.shockwaves.push({ x: GAVEL_BLOCK.x, y: GAVEL_BLOCK.y, r: 6, life: 0.50, maxLife: 0.50 });
            spawnParticles(GAVEL_BLOCK.x, GAVEL_BLOCK.y - 4, '#ffd473', 18, true);
            spawnParticles(GAVEL_BLOCK.x, GAVEL_BLOCK.y - 8, '#ff9fb8', 10, true);
          }
          const totalDur = ga.doubleHit ? 0.86 : 0.48;
          if (ga.t >= totalDur) ct.gavelAnim = null;
        }

        for (let i = ct.shockwaves.length - 1; i >= 0; i -= 1) {
          const sw = ct.shockwaves[i];
          sw.life -= dt;
          sw.r += 115 * dt;
          if (sw.life <= 0) ct.shockwaves.splice(i, 1);
        }

        for (let i = ct.bubbles.length - 1; i >= 0; i -= 1) {
          const b = ct.bubbles[i];
          b.age = (b.age || 0) + dt;
          if (!b.sticky) {
            b.life -= dt;
            if (b.life <= 0) ct.bubbles.splice(i, 1);
          }
        }
      }

      for (let i = w.particles.length - 1; i >= 0; i -= 1) {
        const pt = w.particles[i];
        pt.life -= dt;
        if (pt.life <= 0) { w.particles.splice(i, 1); continue; }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 200 * dt;
      }

      for (let i = w.popups.length - 1; i >= 0; i -= 1) {
        const pop = w.popups[i];
        pop.life -= dt;
        if (pop.life <= 0) { w.popups.splice(i, 1); continue; }
        pop.y -= 42 * dt;
      }

      for (let i = w.heartsFx.length - 1; i >= 0; i -= 1) {
        const h = w.heartsFx[i];
        h.life -= dt;
        if (h.life <= 0) { w.heartsFx.splice(i, 1); continue; }
        h.y -= 28 * dt;
      }

      if (w.tapRipple) {
        w.tapRipple.life -= dt;
        if (w.tapRipple.life <= 0) w.tapRipple = null;
      }

      if (w.treeShakeTimer > 0) w.treeShakeTimer = Math.max(0, w.treeShakeTimer - dt);
      if (w.shake > 0.25) w.shake *= 0.86; else w.shake = 0;

      if (w.paused) return;

      if (w.hugUntil && (w.holdLeft || w.holdRight || w.keys.left || w.keys.right || w.tapTargetX !== null || w.location !== 'home')) {
        w.hugUntil = 0;
        w.goToSofa = false;
      }
      if (w.hugUntil && w.elapsed >= w.hugUntil) {
        w.hugUntil = 0;
        if (w.goToSofa) walkToStation('finale', false);
        w.goToSofa = false;
      }
      if (w.hitstop > 0) {
        w.hitstop -= 1;
        return;
      }

      const p = w.player;
      if (p.catchTimer > 0) p.catchTimer = Math.max(0, p.catchTimer - dt);
      if (patMotion) patMotion.aim += ((patPointer?.aim ?? 0) - patMotion.aim) * (1 - Math.exp(-13 * dt));
      if (p.emotionTimer > 0) {
        p.emotionTimer = Math.max(0, p.emotionTimer - dt);
        if (p.emotionTimer <= 0) p.emotion = 'neutral';
      }
      if (p.bubbleTimer > 0) {
        p.bubbleTimer = Math.max(0, p.bubbleTimer - dt);
        // Гасим старый бабл сразу, как только Аня отошла на 28px!
        if (Math.abs(p.x - p.bubbleOriginX) > 28) {
          clearBubble();
        }
      }

      // Настоящее естественное моргание в покое
      p.blinkTimer -= dt;
      if (p.blinkTimer <= 0) {
        p.blinking = !p.blinking;
        p.blinkTimer = p.blinking ? 0.14 : 2.8 + Math.random() * 2.4;
      }

      if (p.jumpY < 0 || p.jumpVy < 0) {
        p.jumpY += p.jumpVy * dt;
        p.jumpVy += 920 * dt;
        if (p.jumpY >= 0) {
          p.jumpY = 0;
          p.jumpVy = 0;
          if (p.landAudibly) {
            AudioFX.playLanding(w.location);
            p.nextStepAt = w.elapsed + .15;
            p.landAudibly = false;
          }
          p.scaleX = 1.12;
          p.scaleY = 0.88;
        }
      }

      p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 14);
      p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 14);

      if (w.mode === 'explore') {
        const ww = getWorldW();
        const stations = getStations();
        let desiredVx = 0;

        // Автоматический проход Ани за столик подсудимой при входе в зал суда!
        if (w.location === 'court' && w.court.walkInTargetX !== null) {
          const dx = w.court.walkInTargetX - p.x;
          if (Math.abs(dx) <= 6) {
            p.x = w.court.walkInTargetX;
            p.vx = 0;
            w.court.walkInTargetX = null;
            desiredVx = 0;
            if (w.court.onWalkInDone) {
              const cb = w.court.onWalkInDone;
              w.court.onWalkInDone = null;
              cb();
            }
          } else {
            desiredVx = Math.sign(dx) * (WALK_SPEED * 0.96);
          }
        } else if (w.location === 'court' && w.court.locked) {
          desiredVx = 0;
        } else if (w.holdLeft || w.keys.left) {
          desiredVx = -WALK_SPEED;
          w.tapTargetX = null;
          w.pendingStationId = null;
        } else if (w.holdRight || w.keys.right) {
          desiredVx = WALK_SPEED;
          w.tapTargetX = null;
          w.pendingStationId = null;
        } else if (w.tapTargetX !== null) {
          const dx = w.tapTargetX - p.x;
          if (Math.abs(dx) <= Math.max(8,Math.abs(p.vx) * dt)) {
            p.x = w.tapTargetX;
            p.vx = 0;
            w.tapTargetX = null;
            desiredVx = 0;
            if (w.pendingStationId) {
              const targetId = w.pendingStationId;
              w.pendingStationId = null;
              if (callbacks.onInteractStation) callbacks.onInteractStation(targetId);
            }
          } else {
            desiredVx = Math.sign(dx) * (w.location === 'box' && w.box.dialogOpen ? 310 : WALK_SPEED);
          }
        }

        p.vx += (desiredVx - p.vx) * Math.min(1, dt * 18);
        const previousX = p.x;
        p.x = Math.max(46, Math.min(ww - 46, p.x + p.vx * dt));
        // У стены кнопка может оставаться зажатой, хотя Аня уже стоит на месте.
        p.vx = (p.x - previousX) / dt;
        updateWalkCycle(dt, p.vx);

        const desiredTilt = Math.max(-0.07, Math.min(0.07, p.vx * 0.00042));
        p.tilt += (desiredTilt - p.tilt) * Math.min(1, dt * 15);

        if (w.location === 'court' && w.court.camPanTimer > 0) {
          w.court.camPanTimer = Math.max(0, w.court.camPanTimer - dt);
        }
        const focusX = (w.location === 'court' && w.court.dialogOpen)
          ? (w.court.camPanTimer > 0 && w.court.camPanX !== null ? w.court.camPanX : COURT_PODIUM.x)
          : w.location === 'home'
            ? homeFocus(p)
            : w.location === 'court'
              ? p.x + Math.max(0, Math.min(75, (p.x - 445) * .74)) * Math.min(1, (getWorldW() - p.x) / 140)
              : w.box.dialogOpen ? p.x : p.x + p.facing * 16;
        const camLerp = (w.location === 'court' && w.court.dialogOpen) ? 4.4 : 7.5;
        w.camTargetX = Math.max(0, Math.min(Math.max(0, ww - w.viewW), focusX - w.viewW * 0.5));
        w.camX += (w.camTargetX - w.camX) * Math.min(1, dt * camLerp);

        let closest = null;
        let minDist = Infinity;
        for (let i = 0; i < stations.length; i += 1) {
          const st = stations[i];
          const d = Math.abs(p.x - st.x);
          if (d <= st.radius && d < minDist) {
            closest = st;
            minDist = d;
          }
        }
        w.nearestStation = closest;
        const reportedId = closest ? closest.id : null;
        if (reportedId !== w.lastReportedStation) {
          w.lastReportedStation = reportedId;
          // Живая реакция пиксельных котят при подходе (над кнопкой Interact — без перекрытия!)
          if (closest?.kittens && w.elapsed - w.greetAt > 4) {
            w.greetAt = w.elapsed;
            spawnFloatingHeart(closest.x, closest.baseY - closest.h - 48, 'Мяу!');
            AudioFX.playCatVoice(closest.id === 'cats' ? 0 : 2, 'aside');
          }
          if (callbacks.onNearStation) callbacks.onNearStation(reportedId);
        }
        return;
      }

      // --- РЕЖИМ МИНИ-ИГРЫ ВНУТРИ КОМНАТЫ ---
      const g = w.game;
      w.camX += (w.arenaCamX - w.camX) * Math.min(1, dt * 10);

      for (let i = g.suckedItems.length - 1; i >= 0; i -= 1) {
        const si = g.suckedItems[i];
        si.life -= dt;
        if (si.life <= 0) { g.suckedItems.splice(i, 1); continue; }
        si.x += (p.x - si.x) * Math.min(1, dt * 24);
        si.y += ((GROUND_Y - 46 + p.jumpY) - si.y) * Math.min(1, dt * 24);
      }

      if (!g.active) return;

      g.elapsed += dt;
      if (g.feverTimer > 0) {
        g.feverTimer = Math.max(0, g.feverTimer - dt);
        if (Math.random() < 0.42) {
          spawnParticles(p.x + (Math.random() - 0.5) * 28, GROUND_Y - 22, '#ffa96b', 1, true);
        }
        notifyGameHud(null);
      }

      const kbSpeed = (g.feverTimer > 0 ? RUN_SPEED * 1.18 : RUN_SPEED) * dt;
      if (w.keys.left || w.holdLeft) g.targetX = Math.max(w.arenaCamX + 32, g.targetX - kbSpeed);
      if (w.keys.right || w.holdRight) g.targetX = Math.min(w.arenaCamX + w.viewW - 32, g.targetX + kbSpeed);

      const prevX = p.x;
      const followRate = Math.min(1, dt * (g.feverTimer > 0 ? 22 : 17));
      p.x += (g.targetX - p.x) * followRate;
      p.x = Math.max(w.arenaCamX + 32, Math.min(w.arenaCamX + w.viewW - 32, p.x));
      p.vx = (p.x - prevX) / Math.max(0.001, dt);
      updateWalkCycle(dt, p.vx);

      // Синхронизируем нижний бегунок слайдера всегда (даже при управлении с холста или стрелок!)
      if (callbacks.onSliderSync) {
        const norm = Math.max(0.08, Math.min(0.92, (p.x - w.arenaCamX) / w.viewW));
        callbacks.onSliderSync(norm);
      }

      const desiredTilt = Math.max(-0.13, Math.min(0.13, p.vx * 0.00045));
      p.tilt += (desiredTilt - p.tilt) * Math.min(1, dt * 16);

      g.spawnTimer -= dt;
      if (g.spawnTimer <= 0) {
        spawnGameItem();
        const progress = Math.min(1, g.score / g.targetScore);
        const baseInterval = g.feverTimer > 0 ? 0.42 : Math.max(0.48, 0.92 - progress * 0.34);
        g.spawnTimer = baseInterval + (Math.random() - 0.5) * 0.16;
      }

      const catchCenterY = GROUND_Y - 52;
      const catchHalfW = Math.min(w.viewW * .135, g.feverTimer > 0 ? 44 : 34);
      const catchHalfH = 38;

      for (let i = g.items.length - 1; i >= 0; i -= 1) {
        const it = g.items[i];
        const def = ITEM_CATALOG[it.type];

        it.y += it.vy * dt;
        it.x += (it.vx + Math.sin(g.elapsed * 2.6 + it.wobble) * 14) * dt;
        it.x = Math.max(w.arenaCamX + 24, Math.min(w.arenaCamX + w.viewW - 24, it.x));
        it.rot += it.vrot * dt;

        if (!def.hazard && it.y > GROUND_Y - 165 && it.y < GROUND_Y) {
          const dx = p.x - it.x;
          const magnetRange = Math.min(w.viewW * (g.feverTimer > 0 ? .275 : .19), g.feverTimer > 0 ? 78 : 52);
          if (Math.abs(dx) < magnetRange) {
            it.x += dx * Math.min(1, dt * (g.feverTimer > 0 ? 7.5 : 3.2));
          }
        }

        const dx = Math.abs(it.x - p.x);
        const dy = Math.abs(it.y - catchCenterY);
        const hitW = def.hazard ? catchHalfW * 0.72 : catchHalfW + it.size * 0.25;
        const hitH = def.hazard ? catchHalfH * 0.68 : catchHalfH + it.size * 0.2;

        if (dx < hitW && dy < hitH) {
          g.items.splice(i, 1);
          handleCatch(it);
          continue;
        }
        if (it.y > GROUND_Y + 26) {
          g.items.splice(i, 1);
        }
      }
    }

    /* --------------------------------------------------------------------
       Отрисовка 2D-комнаты, станций, живой Ани и эффектов
       -------------------------------------------------------------------- */

    function drawRoundRect(x, y, width, height, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + width, y, x + width, y + height, r);
      ctx.arcTo(x + width, y + height, x, y + height, r);
      ctx.arcTo(x, y + height, x, y, r);
      ctx.arcTo(x, y, x + width, y, r);
      ctx.closePath();
    }

    function drawRoomTile(bg) {
      ctx.drawImage(bg, 0, 0, BG_TILE_W, VIEW_H);
      const strip = 38;
      const src = Math.round(bg.naturalHeight * strip / VIEW_H);
      for (let y = VIEW_H; y < w.viewH; y += strip) {
        ctx.drawImage(bg, 0, bg.naturalHeight - src, bg.naturalWidth, src, 0, y, BG_TILE_W, strip);
      }
    }

    function drawBackground() {
      if (w.location === 'court') {
        const cbg = sprites.courtBg;
        if (cbg && cbg.complete && cbg.naturalWidth > 0) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(cbg, 0, 0, COURT_WORLD_W, VIEW_H);
          // Бесшовное продолжение дубового паркета вниз под полноэкранный игровой HUD!
          if (w.viewH > VIEW_H) {
            const srcStripH = Math.max(16, Math.round(cbg.naturalHeight * 0.06));
            const dstStripH = Math.round((srcStripH / cbg.naturalHeight) * VIEW_H);
            let yCur = VIEW_H - 1;
            let row = 0;
            while (yCur < w.viewH + 2) {
              ctx.save();
              if (row % 2 === 1) {
                ctx.translate(COURT_WORLD_W, 0);
                ctx.scale(-1, 1);
              }
              ctx.drawImage(
                cbg,
                0, cbg.naturalHeight - srcStripH, cbg.naturalWidth, srcStripH,
                0, yCur, COURT_WORLD_W, dstStripH + 1
              );
              ctx.restore();
              yCur += dstStripH;
              row += 1;
            }
            // Мягкая тёплая тень-виньетка снизу, чтобы кнопки поверх пола читались идеально
            const floorFade = ctx.createLinearGradient(0, VIEW_H - 18, 0, w.viewH);
            floorFade.addColorStop(0, 'rgba(18, 8, 10, 0)');
            floorFade.addColorStop(0.32, 'rgba(18, 8, 10, 0.42)');
            floorFade.addColorStop(1, 'rgba(14, 6, 8, 0.84)');
            ctx.fillStyle = floorFade;
            ctx.fillRect(0, VIEW_H - 18, COURT_WORLD_W, w.viewH - VIEW_H + 22);
          }
        } else {
          ctx.fillStyle = '#241316';
          ctx.fillRect(0, 0, COURT_WORLD_W, w.viewH);
        }
        // Тёплое живое мерцание верхнего света и настенных бра в зале суда
        const glowPulse = 0.72 + 0.28 * Math.sin(w.elapsed * 2.6);
        const spot = ctx.createRadialGradient(391, 40, 12, 391, 170, 210);
        spot.addColorStop(0, `rgba(255, 224, 148, ${(0.2 * glowPulse).toFixed(2)})`);
        spot.addColorStop(1, 'rgba(255, 224, 148, 0)');
        ctx.fillStyle = spot;
        ctx.fillRect(140, 0, 500, 320);
        return;
      }

      if (w.location === 'box') {
        const bbg = sprites.boxBg;
        if (bbg && bbg.complete && bbg.naturalWidth > 0) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(bbg, 0, 0, COURT_WORLD_W, VIEW_H);
          if (w.viewH > VIEW_H) {
            const srcStripH = Math.max(16, Math.round(bbg.naturalHeight * 0.06));
            const dstStripH = Math.round((srcStripH / bbg.naturalHeight) * VIEW_H);
            let yCur = VIEW_H - 1;
            let row = 0;
            while (yCur < w.viewH + 2) {
              ctx.save();
              if (row % 2 === 1) {
                ctx.translate(COURT_WORLD_W, 0);
                ctx.scale(-1, 1);
              }
              ctx.drawImage(
                bbg,
                0, bbg.naturalHeight - srcStripH, bbg.naturalWidth, srcStripH,
                0, yCur, COURT_WORLD_W, dstStripH + 1
              );
              ctx.restore();
              yCur += dstStripH;
              row += 1;
            }
            const floorFade = ctx.createLinearGradient(0, VIEW_H - 18, 0, w.viewH);
            floorFade.addColorStop(0, 'rgba(46, 20, 30, 0)');
            floorFade.addColorStop(0.32, 'rgba(46, 20, 30, 0.42)');
            floorFade.addColorStop(1, 'rgba(34, 14, 22, 0.86)');
            ctx.fillStyle = floorFade;
            ctx.fillRect(0, VIEW_H - 18, COURT_WORLD_W, w.viewH - VIEW_H + 22);
          }
        } else {
          ctx.fillStyle = '#f5dce2';
          ctx.fillRect(0, 0, COURT_WORLD_W, w.viewH);
        }
        if (w.mode !== 'explore' && w.game.feverTimer > 0) {
          ctx.fillStyle = 'rgba(255, 206, 134, 0.24)';
          ctx.fillRect(w.camX, 0, w.viewW, w.viewH);
        }
        // Нежные золотые блики гирлянды-росы под потолком коробки
        for (let i = 0; i < 12; i += 1) {
          const sx = 54 + i * 62;
          const sy = 56 + Math.sin(i * 1.4) * 14;
          const alpha = 0.22 + 0.34 * Math.sin(w.elapsed * 2.8 + i * 0.9);
          ctx.fillStyle = `rgba(255, 238, 178, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }

      const bg = sprites.roomBg;
      if (bg && bg.complete && bg.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = true;
        drawRoomTile(bg);
        ctx.save();
        ctx.translate(BG_TILE_W * 2, 0);
        ctx.scale(-1, 1);
        drawRoomTile(bg);
        ctx.restore();
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
        grad.addColorStop(0, '#fdf6f2');
        grad.addColorStop(0.75, '#fae6eb');
        grad.addColorStop(1, '#e8c49a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, HOME_WORLD_W, VIEW_H);
      }

      if (w.mode !== 'explore' && w.game.feverTimer > 0) {
        ctx.fillStyle = 'rgba(255, 206, 134, 0.22)';
        ctx.fillRect(w.camX, 0, w.viewW, VIEW_H);
      }

      Winter.glass(ctx,w,WINDOW_ZONES);

      for (let i = 0; i < w.roomSparkles.length; i += 1) {
        const sp = w.roomSparkles[i];
        if (sp.x < w.camX - 10 || sp.x > w.camX + w.viewW + 10) continue;
        const alpha = 0.25 + 0.35 * Math.sin(w.elapsed * 2.2 + sp.phase);
        ctx.fillStyle = `rgba(255, 240, 198, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y + Math.sin(w.elapsed + sp.phase) * 4, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Области глаз и рта на уже загруженных спрайтах с улыбкой, в исходных пикселях.
    const expressions = [
      { eyes: [76, 82, 30, 30, 130, 80, 27, 25], mouth: [105, 116, 35, 18] },
      { eyes: [58, 60, 33, 25, 113, 60, 33, 25], mouth: [83, 91, 39, 20] },
      { eyes: [43, 71, 34, 27, 102, 71, 34, 27], mouth: [64, 106, 47, 17] }
    ];
    function drawJudgeFace(i, js, img, happy, width, height) {
      if (!happy?.naturalWidth || (!js.blinking && js.mouth < .19) || reduceMotion.matches) return;
      const { eyes, mouth } = expressions[i];
      ctx.save();
      ctx.translate(-width / 2, -height);
      ctx.scale(width / img.naturalWidth, height / img.naturalHeight);
      if (js.blinking) {
        for (let k = 0; k < 8; k += 4) {
          const x = eyes[k], y = eyes[k+1], w = eyes[k+2], h = eyes[k+3];
          ctx.drawImage(happy, x, y, w, h, x, y, w, h);
        }
      }
      if (js.mouth >= .19) {
        const [x,y,w,h] = mouth;
        ctx.drawImage(happy, x, y, w, h, x, y, w, js.mouth > .53 ? h : h * .72);
        // У Дымка закрытая улыбка даже на весёлом кадре.
        if (i === 2) {
          const open = js.mouth > .53 ? 9 : 5;
          ctx.fillStyle = '#713538';
          ctx.fillRect(79, 112, 16, open);
          ctx.fillRect(82, 112 + open, 10, 2);
          ctx.fillStyle = '#e28d83';
          ctx.fillRect(82, 110 + open, 10, 3);
        }
      }
      ctx.restore();
    }

    function drawCourtActorsBehindPlayer() {
      const ct = w.court;

      // Фаза удара молотком в лапе Пломбира (null | 'raise' | 'slam')
      let gavelPhase = null;
      if (ct.gavelAnim) {
        const ga = ct.gavelAnim;
        const seg = (ga.doubleHit && ga.t >= 0.40) ? (ga.t - 0.40) : ga.t;
        gavelPhase = seg < 0.20 ? 'raise' : 'slam';
      }

      function drawGavelBlock() {
        const blk = sprites.courtBlock;
        if (!blk || !blk.complete || !blk.naturalWidth) return;
        const bh = GAVEL_BLOCK.h;
        const bw = bh * (blk.naturalWidth / blk.naturalHeight);
        ctx.save();
        ctx.fillStyle = 'rgba(24, 10, 6, 0.28)';
        ctx.beginPath();
        ctx.ellipse(GAVEL_BLOCK.x, GAVEL_BLOCK.bottomY - 0.5, bw * 0.48, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(blk, Math.round(GAVEL_BLOCK.x - bw / 2), Math.round(GAVEL_BLOCK.bottomY - bh), bw, bh);
        ctx.restore();
      }

      // При ударе молотка подставка рисуется ДО Пломбира, чтобы головка молотка била ровно ПО НЕЙ!
      if (gavelPhase === 'slam') {
        drawGavelBlock();
      }

      // 1. Три отдельных анимируемых пиксельных кота-судьи за судейской трибуной (настоящие спрайты эмоций и удара молотком!)
      for (let i = 0; i < COURT_JUDGE_DEFS.length; i += 1) {
        const jd = COURT_JUDGE_DEFS[i];
        const js = ct.judges[i];
        const isPlombirSwing = jd.id === 'plombir' && gavelPhase !== null;
        const useHappy = !isPlombirSwing && (js.happyTimer > 0 || js.petPop > 0.08) && sprites[jd.happySprite]?.complete && sprites[jd.happySprite]?.naturalWidth > 0;
        let img = useHappy ? sprites[jd.happySprite] : sprites[jd.sprite];
        let customH = null;
        let swingDy = 0;
        let swingRot = 0;
        if (isPlombirSwing) {
          if (gavelPhase === 'raise' && sprites.judgePlombirRaise?.complete && sprites.judgePlombirRaise?.naturalWidth > 0) {
            img = sprites.judgePlombirRaise;
            customH = 85.5;
            swingDy = 1.5;
            swingRot = -0.02;
          } else if (gavelPhase === 'slam' && sprites.judgePlombirSlam?.complete && sprites.judgePlombirSlam?.naturalWidth > 0) {
            img = sprites.judgePlombirSlam;
            customH = 81.5; // голова 1-в-1 в масштабе idle, а головка молотка бьёт ровно в центр подставки (x=431)!
            swingDy = 3.5;
            swingRot = 0.015;
          }
        }
        if (!img || !img.complete || !img.naturalWidth) continue;

        const targetH = customH !== null ? customH : jd.h * (img.naturalHeight / 220);
        const targetW = targetH * (img.naturalWidth / img.naturalHeight);
        const breath = isPlombirSwing ? 0 : Math.sin(w.elapsed * 2.6 + i * 1.7) * 0.015;
        const isTalking = !isPlombirSwing && (ct.talkingJudge === i || js.mouth > .1);
        const speaking = isTalking && !reduceMotion.matches;
        const talkTilt = speaking ? Math.sin(w.elapsed * 6 + i) * .028 : 0;
        const talkSquash = speaking ? js.mouth * .021 : 0;
        const talkHop = speaking ? -Math.abs(Math.sin(w.elapsed * 5)) * 1.6 : 0;

        ctx.save();
        ctx.translate(Math.round(jd.x + js.leanX), Math.round(jd.benchY + js.bounceY + talkHop + swingDy));
        ctx.rotate(js.tilt + talkTilt + swingRot);
        ctx.scale(1 - breath * 0.5 + talkSquash, 1 + breath - talkSquash);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, -targetW / 2, -targetH, targetW, targetH);
        if (!isPlombirSwing && !useHappy) drawJudgeFace(i, js, img, sprites[jd.happySprite], targetW, targetH);
        ctx.restore();

        // Прыгающий маркер говорящего судьи (если нет бабла прямо над ним)
        const hasBubble = ct.bubbles.some((b) => b.actor === jd.id);
        if (isTalking && !hasBubble) {
          const pinY = jd.benchY - targetH - 12 - Math.abs(Math.sin(w.elapsed * 6)) * 4;
          ctx.save();
          ctx.fillStyle = '#c83354';
          ctx.strokeStyle = '#f7dfa8';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(jd.x + js.leanX, pinY, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 9px "Golos Text", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('▼', jd.x + js.leanX, pinY + 0.5);
          ctx.restore();
        }
      }

      // В покое и при замахе подставка стоит спереди на столе (ноль наезда мантии и лап!)
      if (gavelPhase !== 'slam') {
        drawGavelBlock();
      }

      // 2. Деревянный молоток в покое аккуратно ЛЕЖИТ на подставке (а при замахе/ударе его берёт в лапу Пломбир!)
      const gav = sprites.courtGavel;
      if (!ct.gavelAnim && gav && gav.complete && gav.naturalWidth > 0) {
        const gw = 29;
        const gh = gw * (gav.naturalHeight / gav.naturalWidth);
        ctx.save();
        ctx.fillStyle = 'rgba(24, 10, 6, 0.28)';
        ctx.beginPath();
        ctx.ellipse(GAVEL_BLOCK.x + 5, GAVEL_BLOCK.bottomY - 2, 13, 2.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.translate(GAVEL_BLOCK.x + 4.5, GAVEL_BLOCK.bottomY - 10.5);
        ctx.rotate(-0.20); // головка лежит на круглой подставке, а ручка мягко опускается на дубовый стол
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(gav, -gw / 2, -gh / 2, gw, gh);
        ctx.restore();
      }

      // Золотые ударные волны от удара молотка!
      for (let i = 0; i < ct.shockwaves.length; i += 1) {
        const sw = ct.shockwaves[i];
        const alpha = Math.max(0, sw.life / sw.maxLife);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 224, 134, ${(alpha * 0.92).toFixed(2)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(sw.x, sw.y, sw.r, sw.r * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Ложа присяжных: 4 раздельных ЖИВЫХ котёнка-присяжных за прочной деревянной ложей!
      const railImg = sprites.courtJuryRail;
      const jw = COURT_JURY.w;
      const railH = railImg && railImg.complete && railImg.naturalWidth > 0
        ? jw * (railImg.naturalHeight / railImg.naturalWidth)
        : 56;


      // The portraits end at the chin. Keep chests behind the rail even at peak bounce.
      const edge = COURT_JURY.baseY - railH + jw * 13/320;
      const unit = jw / 320;
      for (const [i, def] of COURT_JURY_CAT_DEFS.entries()) {
        const st = ct.juryCats[i];
        const img = sprites[def.sprite];
        if (!img?.naturalWidth) continue;
        const x = COURT_JURY.x + (def.relX-.5)*jw;
        const y = edge - 5 + Math.max(-12,st.hopY);
        ctx.save();
        ctx.translate(x,edge);
        ctx.scale(unit,unit);
        ctx.imageSmoothingEnabled = false;
        const chin = (y-edge)/unit;
        ctx.fillStyle = '#563b32';
        ctx.beginPath();
        ctx.moveTo(-20,6);ctx.lineTo(-18,chin+4);ctx.lineTo(-12,chin-6);
        ctx.lineTo(12,chin-6);ctx.lineTo(18,chin+4);ctx.lineTo(20,6);ctx.fill();
        ctx.fillStyle=def.fur;
        ctx.beginPath();ctx.moveTo(-18,6);ctx.lineTo(-16,chin+4);ctx.lineTo(-10,chin-5);
        ctx.lineTo(10,chin-5);ctx.lineTo(16,chin+4);ctx.lineTo(18,6);ctx.fill();
        ctx.fillStyle=['#fff8e7','#fffefa','#fffdf5','#ead4b8'][i];
        ctx.fillRect(-9,chin,18,6-chin);
        ctx.translate(st.leanX/unit,chin);
        ctx.rotate(st.tilt);
        if (i===1) {
          ctx.fillStyle='#8c2435';ctx.fillRect(-15,0,30,5);ctx.fillRect(6,4,6,9);
          ctx.fillStyle='#d35249';ctx.fillRect(-14,1,28,2);
        }
        const headH=[46,45,47,46][i];
        ctx.drawImage(img,0,0,img.naturalWidth,headH,-img.naturalWidth/2,-headH, img.naturalWidth,headH);
        ctx.restore();
      }

      // Затем рисуем деревянную ложу СПЕРЕДИ, чтобы котята естественно выглядывали и прыгали из-за перил!
      if (railImg && railImg.complete && railImg.naturalWidth > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(18, 8, 10, 0.36)';
        ctx.beginPath();
        ctx.ellipse(COURT_JURY.x, COURT_JURY.baseY - 1, jw * 0.46, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(railImg, Math.round(COURT_JURY.x - jw / 2), Math.round(COURT_JURY.baseY - railH), jw, railH);
        ctx.restore();
      }

      // Paws rest on the front edge, independently of the bobbing heads.
      for (const def of COURT_JURY_CAT_DEFS) {
        const x = COURT_JURY.x + (def.relX-.5)*jw;
        for(const side of [-1,1]) {
          ctx.save();
          ctx.translate(x+side*11*unit,edge);
          ctx.scale(unit,unit);
          ctx.fillStyle='#603e31';ctx.fillRect(-6,-3,12,7);ctx.fillRect(-4,-5,8,10);
          ctx.fillStyle=def.fur;ctx.fillRect(-5,-2,10,5);ctx.fillRect(-3,-4,6,8);
          ctx.fillStyle='#be907b';ctx.fillRect(-2,1,1,3);ctx.fillRect(2,1,1,3);
          ctx.restore();
        }
      }

      // Тихие подписи над дальними точками зала суда (если не идёт диалог)
      if (!ct.dialogOpen) {
        for (let i = 0; i < COURT_STATION_DEFS.length; i += 1) {
          const st = COURT_STATION_DEFS[i];
          const isNear = w.nearestStation && w.nearestStation.id === st.id;
          const meta = getStationMeta(st.id);
          if (isNear || !meta || st.x <= w.camX + 8 || st.x >= w.camX + w.viewW - 8) continue;
          const floatY = Math.sin(w.elapsed * 2.4 + i) * 1.4;
          const label = meta.canvasLabel;
          if (st.bench || st.jury) continue;
          ctx.save();
          ctx.font = '600 10.5px "Golos Text", sans-serif';
          const textW = ctx.measureText(label).width;
          const pillW = textW + 16;
          const pillH = 21;
          const clampedCx = Math.max(w.camX + pillW / 2 + 8, Math.min(w.camX + w.viewW - pillW / 2 - 8, st.x));
          const px = clampedCx - pillW / 2;
          const py = Math.max(38, st.baseY - st.h - 14 + floatY);
          ctx.fillStyle = 'rgba(30, 16, 18, 0.84)';
          drawRoundRect(px, py, pillW, pillH, 10.5);
          ctx.fill();
          ctx.strokeStyle = 'rgba(198, 152, 89, 0.65)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = '#f8e7cb';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, clampedCx, py + pillH / 2 + 0.5);
          ctx.restore();
        }
      }
    }

    function drawCourtPodiumFront() {
      const pod = sprites.courtPodium;
      if (!pod || !pod.complete || !pod.naturalWidth) return;
      const pw = COURT_PODIUM.w;
      const ph = COURT_PODIUM.h;
      ctx.save();
      ctx.fillStyle = 'rgba(14, 6, 8, 0.34)';
      ctx.beginPath();
      ctx.ellipse(COURT_PODIUM.x, COURT_PODIUM.baseY - 3, pw * 0.46, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pod, Math.round(COURT_PODIUM.x - pw / 2), Math.round(COURT_PODIUM.baseY - ph), pw, ph);
      ctx.restore();
    }

    // HTML text stays sharp at all zoom levels. Keep each tail anchored to
    // the speaker in world space even as the camera moves past the bench.
    const voices = document.getElementById('voices');
    let lastSpeech = '';
    function drawCourtOverheadBubbles() {
      const ct = w.court;
      if (!ct.bubbles.length && !voices.childElementCount) return;
      const width = w.pxWidth;
      const height = w.pxHeight;
      // На телефоне ложа присяжных часто правее камеры. Их реплика идёт
      // отдельной строкой на судейской скамье и не вытесняет шёпот двух судей.
      const gallery = ct.dialogOpen && ct.bubbles.find(b => b.actor === 'jury');
      const actors = ct.bubbles.filter(b => b !== gallery).map(b => {
        const judge = COURT_JUDGE_DEFS.find(j => j.id === b.actor);
        const x = ((judge?.x ?? COURT_JURY.x) - Math.round(w.camX)) * width / w.viewW;
        return { b, x };
      }).filter(({x}) => x >= -12 && x <= width + 12).slice(-2).sort((a,b) => a.x-b.x);
      const key = JSON.stringify([width,height,w.viewH,gallery?.text,actors.map(({b,x})=>[b.actor,b.text,b.whisper,Math.round(x)])]);
      if (key === lastSpeech) return;
      lastSpeech = key;
      const active = new Set();
      if (gallery) {
        let reply = voices.querySelector('.jury-reply');
        if (!reply) {
          reply = document.createElement('div');
          reply.className = 'jury-reply';
          reply.setAttribute('aria-label', 'Присяжные');
          voices.append(reply);
        }
        active.add(reply);
        if (reply.textContent !== gallery.text) reply.textContent = gallery.text;
        reply.style.left = width / 2 + 'px';
        reply.style.maxWidth = (width - 18) + 'px';
        reply.style.top = (273 * height / w.viewH) + 'px';
      }
      for (const [i, {b,x}] of actors.entries()) {
        let node = voices.querySelector('[data-actor="'+b.actor+'"]');
        if (!node) {
          node = document.createElement('div');
          node.dataset.actor = b.actor;
          node.append(document.createElement('b'),document.createElement('span'));
          voices.append(node);
        }
        active.add(node);
        const pair = actors.length === 2;
        const boxW = Math.min(pair ? 202 : 244, (width - (pair ? 26 : 20)) / actors.length);
        const left = pair ? width/2 + (i ? 5 : -5-boxW) : Math.max(9,Math.min(width-boxW-9,x-boxW/2));
        const y = (b.actor === 'jury' ? 212 : 144) * height / w.viewH;
        node.className = b.whisper ? 'voice whisper' : 'voice';
        node.classList.toggle('previous', ct.dialogOpen && b !== ct.bubbles.at(-1));
        node.style.left = left+'px';
        node.style.width = boxW+'px';
        node.style.bottom = (height-y)+'px';
        node.style.setProperty('--tail', Math.max(16,Math.min(boxW-16,x-left))+'px');
        if (node.firstChild.textContent !== b.speaker) node.firstChild.textContent = b.speaker;
        if (node.lastChild.textContent !== b.text) node.lastChild.textContent = b.text;
      }
      for (const node of Array.from(voices.children)) if (!active.has(node)) node.remove();
    }

    // Small hanging ornaments sewn into the gift-box lining.
    function drawRibbonCharms() {
      const heart = ['0110110','1221221','1322221','1222221','0122210','0012100','0001000'];
      const star = ['0001000','0012100','1123211','1222221','0122210','0121210','1100011'];
      for (let i = 0; i < 17; i++) {
        const x = 13 + i * 48;
        if (x < 172) continue;
        if (x < w.camX - 12 || x > w.camX + w.viewW + 12) continue;
        const gold = i % 2;
        const end = (gold ? 116 : 141) + Math.sin(i * 1.6) * 10;
        // Follow the scalloped seam below the upper ribbon.
        const start = 25 + Math.abs(Math.sin((x-54)*Math.PI/144)) * 26;
        const thread = end - start;
        const tone = gold ? ['#9e582c','#ffd16f'] : i%4 ? ['#365b68','#99daf0'] : ['#296055','#85ceae'];
        const motif = gold ? star : heart;
        ctx.save();
        ctx.translate(x,start);
        ctx.rotate(Math.sin(w.elapsed * 1.28 + i) * .042);
        ctx.fillStyle = '#ae6c5477';
        ctx.fillRect(0,0,1,thread);
        ctx.fillStyle = '#fff4cb';
        ctx.fillRect(1,0,.75,thread);
        ctx.translate(-7,thread);
        for (let y=0; y<7; y++) for (let j=0; j<7; j++) {
          const tile = Number(motif[y][j]);
          if (!tile) continue;
          ctx.fillStyle = tile===3 ? '#fff9df' : tone[tile-1];
          ctx.fillRect(2*j,2*y,2.1,2.1);
        }
        ctx.restore();
      }
    }

    function drawBoxExhibits() {
      const inGame = w.mode !== 'explore';
      const revealed = w.box.giftsRevealed;
      if (!inGame) drawRibbonCharms();

      for (let i = 0; i < BOX_STATION_DEFS.length; i += 1) {
        const st = BOX_STATION_DEFS[i];
        if (!st.giftId) {
          // Подпись над дверью выхода домой
          if (!inGame && !w.box.dialogOpen && (!w.nearestStation || w.nearestStation.id !== st.id)) {
            const meta = getStationMeta(st.id);
            if (meta && st.x > w.camX + 8 && st.x < w.camX + w.viewW - 8) {
              const floatY = Math.sin(w.elapsed * 2.4) * 1.4;
              ctx.save();
              ctx.font = '600 10.5px "Golos Text", sans-serif';
              const textW = ctx.measureText(meta.canvasLabel).width;
              const pillW = textW + 16;
              const pillH = 21;
              const clampedCx = Math.max(w.camX + pillW / 2 + 8, Math.min(w.camX + w.viewW - pillW / 2 - 8, st.x));
              const px = clampedCx - pillW / 2;
              const py = 112 + floatY;
              ctx.fillStyle = 'rgba(255, 250, 248, 0.9)';
              drawRoundRect(px, py, pillW, pillH, 10.5);
              ctx.fill();
              ctx.strokeStyle = '#e8bfd0';
              ctx.lineWidth = 1;
              ctx.stroke();
              ctx.fillStyle = '#5e3440';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(meta.canvasLabel, clampedCx, py + pillH / 2 + 0.5);
              ctx.restore();
            }
          }
          continue;
        }

        if (st.x + 70 < w.camX - 30 || st.x - 70 > w.camX + w.viewW + 30) continue;
        if (inGame) continue;
        const isNear = !inGame && w.nearestStation && w.nearestStation.id === st.id;
        const isChecked = w.box.checkedGifts.has(st.giftId);
        const bob = Math.sin(w.elapsed * 2.8 + i * 1.4) * 3.2;
        const baseCy = st.cushionY || 248;

        ctx.save();


        // Тёплое золотисто-розовое свечение вокруг подарка на подушке
        const glowR = isNear ? 48 : 36;
        const halo = ctx.createRadialGradient(st.x, baseCy - 20, 4, st.x, baseCy - 20, glowR);
        halo.addColorStop(0, isNear ? 'rgba(255, 224, 152, 0.58)' : 'rgba(255, 210, 224, 0.36)');
        halo.addColorStop(1, 'rgba(255, 210, 224, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(st.x, baseCy - 20, glowR, 0, Math.PI * 2);
        ctx.fill();

        if (!revealed) {
          // Пока 67 не собраны — загадочный светящийся знак «?» над пустой подушкой
          ctx.fillStyle = 'rgba(255, 248, 244, 0.92)';
          ctx.strokeStyle = '#d988a2';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(st.x, baseCy - 24 + bob, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#c84064';
          ctx.font = '700 20px Pixelify, Nunito, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('?', st.x, baseCy - 23 + bob);
        } else {
          // The cushion bears the weight of the gift. Only the markers move.
          ctx.fillStyle = 'rgba(100, 34, 48, .26)';
          ctx.beginPath();
          ctx.ellipse(st.x, baseCy + 4, st.extraSprite ? 24 : 16, 4, 0, 0, 2 * Math.PI);
          ctx.fill();
          ctx.imageSmoothingEnabled = false;
          if (st.extraSprite && sprites[st.extraSprite]?.complete && sprites[st.extraSprite]?.naturalWidth > 0) {
            const exImg = sprites[st.extraSprite];
            const eh = 38;
            const ew = eh * (exImg.naturalWidth / exImg.naturalHeight);
            ctx.drawImage(exImg, Math.round(st.x + 16 - ew / 2), Math.round(baseCy - eh + 5), Math.round(ew), Math.round(eh));
          }
          const img = sprites[st.sprite];
          if (img && img.complete && img.naturalWidth > 0) {
            const th = st.extraSprite ? 52 : 58;
            const tw = th * (img.naturalWidth / img.naturalHeight);
            const ox = st.extraSprite ? -10 : 0;
            ctx.drawImage(img, Math.round(st.x + ox - tw / 2), Math.round(baseCy - th + 6), Math.round(tw), Math.round(th));
          }

          if (isChecked) {
            ctx.fillStyle = '#c84064';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(st.x + 26, baseCy - 42 + bob * 0.5, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.font = '800 10px "Golos Text", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('✓', st.x + 26, baseCy - 41.5 + bob * 0.5);
          }
        }

        // Тихая подпись над дальними стендами
        const meta = getStationMeta(st.id);
        if (!inGame && !w.box.dialogOpen && !isNear && meta && st.x > w.camX + 8 && st.x < w.camX + w.viewW - 8) {
          const label = !revealed ? 'Собери 67' : (isChecked ? `✓ ${meta.canvasLabel}` : meta.canvasLabel);
          ctx.font = '600 10.5px "Golos Text", sans-serif';
          const textW = ctx.measureText(label).width;
          const pillW = textW + 14;
          const pillH = 20;
          const clampedCx = Math.max(w.camX + pillW / 2 + 6, Math.min(w.camX + w.viewW - pillW / 2 - 6, st.x));
          const px = clampedCx - pillW / 2;
          const py = baseCy - 78 + bob * 0.4;
          ctx.fillStyle = 'rgba(255, 250, 248, 0.9)';
          drawRoundRect(px, py, pillW, pillH, 10);
          ctx.fill();
          ctx.strokeStyle = isChecked ? '#c84064' : '#e8bfd0';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = isChecked ? '#a82e4f' : '#5e3440';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, clampedCx, py + pillH / 2 + 0.5);
        }

        ctx.restore();
      }
    }

    // Local coordinates relative to the visible bottom edge of each sprite.
    const footprints = {
      cats: { hull: [[-64,-37],[-8,-60],[63,-36],[2,-1]], feet: [[-62,-37],[-49,-24],[0,-2],[49,-24],[63,-37]] },
      box: { hull: [[-41,-25],[9,-49],[59,-25],[7,-1]] },
      letter: { hull: [[-54,-26],[-25,-42],[53,-16],[27,-1]], feet: [[-53,-27],[27,-2],[53,-16]] },
      finale: { hull: [[-70,-23],[-32,-44],[70,-29],[62,-14],[28,-1],[-11,-4]] },
      tree: { hull: [[-23,-8],[0,-13],[23,-8],[16,-2],[0,0],[-16,-2]] }
    };

    function drawFootprint(st) {
      const { hull, feet } = footprints[st.id];
      ctx.save();
      ctx.translate(st.x, st.baseY);
      // Fade the cast shadow outwards, keep the points of contact dark.
      ctx.fillStyle = '#60311e';
      for (let i = 6; i >= 0; i--) {
        ctx.save();
        ctx.globalAlpha *= i ? 0.044 : 0.17;
        ctx.translate(i * 0.8, 1 + i * 0.6);
        ctx.scale(1 + i * 0.026, 1 + i * 0.014);
        ctx.beginPath();
        for (const [x, y] of hull) ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (feet) for (const [x, y] of feet) {
        ctx.fillStyle = 'rgba(78,39,23,.44)';
        ctx.beginPath();
        ctx.ellipse(x, y, 5.5, 1.8, 0, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawStations() {
      if (w.location === 'court') {
        drawCourtActorsBehindPlayer();
        return;
      }
      if (w.location === 'box') {
        drawBoxExhibits();
        return;
      }

      const inGame = w.mode !== 'explore';

      for (let i = 0; i < STATION_DEFS.length; i += 1) {
        const st = STATION_DEFS[i];
        // В мини-игре скрываем огромную коробку на фоне, чтобы ловить было на 100% понятно в коробку в руках Ани
        if (inGame && st.id === 'box') continue;
        if (st.x + st.w < w.camX - 40 || st.x - st.w > w.camX + w.viewW + 40) continue;

        const img = sprites[st.sprite];
        const isNear = !inGame && w.nearestStation && w.nearestStation.id === st.id;

        const isQuest = !inGame && w.questStation === st.id;
        const meta = C.world.stations.find((s) => s.id === st.id);

        ctx.save();
        if (inGame) ctx.globalAlpha = 0.16;
        

        drawFootprint(st);
        if (st.lamp) {
          const pulse = 0.78 + 0.22 * Math.sin(w.elapsed * 2.5);
          const halo = ctx.createRadialGradient(st.x - 24, st.baseY - st.h + 26, 4, st.x - 24, st.baseY - st.h + 26, 62);
          halo.addColorStop(0, `rgba(255, 226, 152, ${(0.55 * pulse).toFixed(2)})`);
          halo.addColorStop(1, 'rgba(255, 226, 152, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(st.x - 24, st.baseY - st.h + 26, 62, 0, Math.PI * 2);
          ctx.fill();
        } else if (st.glow || isNear) {
          const pulse = 0.72 + 0.28 * Math.sin(w.elapsed * 3.1 + i);
          const halo = ctx.createRadialGradient(st.x, st.baseY - st.h * 0.48, 8, st.x, st.baseY - st.h * 0.48, 76);
          halo.addColorStop(0, isNear ? `rgba(255, 214, 152, ${(0.48 * pulse).toFixed(2)})` : `rgba(255, 200, 218, ${(0.3 * pulse).toFixed(2)})`);
          halo.addColorStop(1, 'rgba(255, 214, 152, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(st.x, st.baseY - st.h * 0.48, 76, 0, Math.PI * 2);
          ctx.fill();
        }

        let wobbleRot = 0;
        if (st.tree && w.treeShakeTimer > 0) {
          wobbleRot = Math.sin(w.treeShakeTimer * 44) * 0.085 * (w.treeShakeTimer / 0.55);
        }
        ctx.save();
        ctx.translate(st.x, st.baseY);
        if (wobbleRot) ctx.rotate(wobbleRot);
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(img, -st.w / 2, -st.h, st.w, st.h);
          if (st.kittens) Winter.kittens(ctx,w,st,isNear);
        }

        if (st.tree) {
          const bulbs = [[-16, -138], [18, -124], [-26, -98], [14, -92], [-22, -64], [24, -58], [0, -172]];
          bulbs.forEach(([ox, oy], idx) => {
            const p = 0.45 + 0.55 * Math.sin(w.elapsed * 3.8 + idx * 1.3);
            ctx.fillStyle = idx === 6 ? `rgba(255, 232, 134, ${p.toFixed(2)})` : (idx % 2 === 0 ? `rgba(255, 228, 146, ${p.toFixed(2)})` : `rgba(255, 176, 202, ${p.toFixed(2)})`);
            ctx.beginPath();
            if (w.coolLights && idx !== 6) ctx.fillStyle = idx % 2 ? '#92edff' : '#76ffba';
            ctx.arc(ox, oy, idx === 6 ? 7 : 3.5, 0, Math.PI * 2);
            ctx.fill();
          });
        }
        ctx.restore();

        if (isQuest && !isNear && meta && st.x > w.camX + 8 && st.x < w.camX + w.viewW - 8) {
          const floatY = Math.sin(w.elapsed * 3.8 + i) * 2.4;
          const label = meta.canvasLabel;
          ctx.font = '700 10.5px "Golos Text", sans-serif';
          const textW = ctx.measureText(label).width;
          const pillW = textW + 16;
          const pillH = 21;
          const clampedCx = Math.max(w.camX + pillW / 2 + 8, Math.min(w.camX + w.viewW - pillW / 2 - 8, st.x));
          const px = clampedCx - pillW / 2;
          const py = Math.max(40, st.baseY - st.h - 24 + floatY);

          ctx.fillStyle = 'rgba(255, 245, 222, 0.96)';
          drawRoundRect(px, py, pillW, pillH, 10.5);
          ctx.fill();
          ctx.strokeStyle = '#d98a4a';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = '#a82e4f';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, clampedCx, py + pillH / 2 + 0.5);
        }

        ctx.restore();
      }
    }

    function drawActiveInteractButton() {
      w.activeInteractRect = null;
      if (w.mode !== 'explore' || !w.nearestStation) return;
      if (w.location === 'court' && (w.court.dialogOpen || w.court.locked)) return;
      if (w.location === 'box' && w.box.dialogOpen) return;
      const st = w.nearestStation;
      const meta = getStationMeta(st.id);
      if (!meta || st.x <= w.camX + 8 || st.x >= w.camX + w.viewW - 8) return;

      const floatY = Math.sin(w.elapsed * 4.2) * 2.4;
      if (w.location === 'home') {
        if (w.lockedStations.has(st.id) || w.player.bubbleTimer > 0 || w.hugUntil > w.elapsed || (st.kittens && patSprite)) return;
        const y = st.baseY - st.h - 18 + floatY;
        w.activeInteractRect = { stationId: st.id, x: st.x - 14, y: y - 14, w: 28, h: 28 };
        ctx.save();
        ctx.translate(st.x, y);
        ctx.fillStyle = '#28634d';
        ctx.strokeStyle = '#fff6e4';
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff6e4';
        ctx.font = '800 14px Nunito';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(w.questStation === st.id ? '!' : '···', 0, 0.5);
        ctx.restore();
        return;
      }
      if (st.giftId || st.bench || st.jury) return;
      const actionText = meta.actionLabel;
      ctx.save();
      ctx.font = '700 11.5px "Golos Text", sans-serif';
      const textW = ctx.measureText(actionText).width;
      const pillW = textW + 24;
      const pillH = 30;
      const clampedCx = Math.max(w.camX + pillW / 2 + 8, Math.min(w.camX + w.viewW - pillW / 2 - 8, st.x));
      const px = clampedCx - pillW / 2;
      const py = Math.max(38, st.baseY - st.h - 36 + floatY);

      w.activeInteractRect = { stationId: st.id, x: px, y: py, w: pillW, h: pillH };

      ctx.save();
      ctx.shadowColor = 'rgba(57, 26, 19, .24)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = '#28634d';
      drawRoundRect(px, py, pillW, pillH, 15);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 1.6;
      drawRoundRect(px, py, pillW, pillH, 15);
      ctx.stroke();

      // Указательный хвостик вниз прямо на предмет
      const tipX = Math.max(px + 14, Math.min(px + pillW - 14, st.x));
      ctx.fillStyle = '#28634d';
      ctx.beginPath();
      ctx.moveTo(tipX - 5.5, py + pillH - 1);
      ctx.lineTo(tipX + 5.5, py + pillH - 1);
      ctx.lineTo(tipX, py + pillH + 5.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(actionText, clampedCx, py + pillH / 2 + 0.5);
      ctx.restore();
    }

    function drawPlayer() {
      const p = w.player;
      const isMoving = Math.abs(p.vx) > 14;
      const inCatchPose = p.catchTimer > 0 || p.jumpY < -4;
      // В зале суда у столика подсудимой (и во время заседания, и в свободной прогулке) Аня стоит спиной к камере — смотрит НА КОТОВ!
      const nearCourtDesk = w.location === 'court' && Math.abs(p.x - COURT_PODIUM.x) < 72;
      const nearCourtJury = w.location === 'court' && Math.abs(p.x - COURT_JURY.x) < 130;
      const facingJudgesAtDesk = w.location === 'court' && !isMoving && (w.court.dialogOpen || w.court.locked || nearCourtDesk || nearCourtJury);
      const groundY = (w.location === 'court' && (w.court.dialogOpen || w.court.locked || nearCourtDesk)) ? 422 : GROUND_Y;

      const targetH = w.location === 'court' ? 114 : 104;
      const pose = updatePat(groundY, targetH);
      const patted = patSprite && sprites[patSprite]?.naturalWidth;

      let sprite = sprites.anyaIdle;
      let flipX = false;
      let isFrontIdle = true;

      if (w.hugUntil > w.elapsed && w.location === 'home' && sprites.anyaLetter?.naturalWidth) {
        sprite = sprites.anyaLetter;
      } else if (patted && !isMoving && !inCatchPose) {
        sprite = pose.rise && sprites.anyaHop?.naturalWidth ? sprites.anyaHop : sprites[patSprite];
      } else if (facingJudgesAtDesk && sprites.anyaBack?.complete && sprites.anyaBack.naturalWidth > 0) {
        sprite = sprites.anyaBack;
        isFrontIdle = false;
      } else if (inCatchPose && sprites.anyaCatch?.complete && sprites.anyaCatch.naturalWidth > 0) {
        sprite = sprites.anyaCatch;
        isFrontIdle = false;
      } else if (isMoving || p.idleTime < 0.28) {
        const walkKeys = ['anyaWalk0', 'anyaWalk1', 'anyaWalk2', 'anyaWalk3'];
        const cand = sprites[walkKeys[p.walkFrame % 4]];
        if (cand && cand.complete && cand.naturalWidth > 0) {
          sprite = cand;
          flipX = p.facing < 0;
          isFrontIdle = false;
        }
      } else if (p.emotion && p.emotion !== 'neutral') {
        const emoMap = {
          blush: 'anyaBlush',
          surprised: 'anyaSurprised',
          happy: 'anyaHappy',
          pout: 'anyaPout'
        };
        const emoSprite = sprites[emoMap[p.emotion]];
        if (emoSprite && emoSprite.complete && emoSprite.naturalWidth > 0) {
          sprite = emoSprite;
        }
      }

      // Живой вертикальный ритм шагов (passing frames 1 & 3 мягко приподнимаются на 3px!)
      const walkBob = (isMoving && p.jumpY >= -1) ? (p.walkFrame % 2 === 1 ? -3.2 : 0) : 0;

      const jumpRatio = Math.max(0.48, 1 + p.jumpY / 110 - pose.rise / 64);
      ctx.fillStyle = 'rgba(92, 40, 52, 0.22)';
      ctx.beginPath();
      ctx.ellipse(p.x, groundY - 2, 22 * jumpRatio * p.scaleX, 5.5 * jumpRatio, 0, 0, Math.PI * 2);
      ctx.fill();

      // В мини-игре: нежное свечение вокруг открытой коробки в руках Ани (сразу понятно, куда ловить!)
      if (w.mode !== 'explore') {
        const isFever = w.game.feverTimer > 0;
        const glowR = isFever ? 58 : 34;
        const aura = ctx.createRadialGradient(p.x, groundY - 46 + p.jumpY, 5, p.x, groundY - 46 + p.jumpY, glowR);
        aura.addColorStop(0, isFever ? 'rgba(255, 184, 108, 0.55)' : 'rgba(255, 198, 214, 0.38)');
        aura.addColorStop(1, 'rgba(255, 198, 214, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(p.x, groundY - 46 + p.jumpY, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      const idleBreath = !patted && (isFrontIdle || facingJudgesAtDesk) ? Math.sin(w.elapsed * 2.8) * 0.015 : 0;

      ctx.save();
      ctx.translate(Math.round(p.x), Math.round(groundY + p.jumpY + walkBob - pose.rise));
      ctx.rotate(p.tilt + pose.lean);
      ctx.scale((flipX ? -1 : 1) * (p.scaleX + pose.dip * .45), p.scaleY + idleBreath - pose.dip);

      if (sprite && sprite.complete && sprite.naturalWidth > 0) {
        const targetW = targetH * (sprite.naturalWidth / sprite.naturalHeight);
        ctx.imageSmoothingEnabled = false;
        if (pose.nod && patted && sprites.anyaPatBody?.naturalWidth) {
          drawPatPose(sprite, targetH, pose);
        } else if (sprite === sprites.anyaWalk3) {
          // Frame 3 retains a white matte between the legs. Clip the gap in
          // source pixels before scaling or mirroring the walking pose.
          ctx.translate(-targetW / 2, -targetH);
          ctx.scale(targetW / sprite.naturalWidth, targetH / sprite.naturalHeight);
          ctx.beginPath();
          ctx.rect(0, 0, sprite.naturalWidth, sprite.naturalHeight);
          ctx.moveTo(68, 192);
          ctx.lineTo(72, 192);
          ctx.lineTo(77.5, 204);
          ctx.lineTo(74, 210);
          ctx.lineTo(66, 218);
          ctx.closePath();
          ctx.clip('evenodd');
          ctx.drawImage(sprite, 0, 0);
        } else {
          ctx.drawImage(sprite, -targetW / 2, -targetH, targetW, targetH);
          if (p.blinking && !reduceMotion.matches && sprite === sprites.anyaIdle && sprites.anyaHappy?.naturalWidth) {
            const unit = targetH / sprite.naturalHeight;
            ctx.drawImage(sprites.anyaHappy, 31, 48, 52, 18,
              -26 * unit, -targetH + 48 * unit, 52 * unit, 18 * unit);
          }
        }
      } else {
        ctx.fillStyle = '#e58aa1';
        ctx.fillRect(-20, -76, 40, 76);
      }
      ctx.restore();

      // Живой аккуратный значок эмоции над головой Ани, когда она стоит к нам спиной за столиком суда!
      if (!patted && facingJudgesAtDesk && p.emotion && p.emotion !== 'neutral') {
        const badgeText = p.emotion === 'surprised'
          ? '!'
          : p.emotion === 'blush'
            ? '♥'
            : p.emotion === 'pout'
              ? '?!'
              : '★';
        const badgeBg = p.emotion === 'surprised'
          ? '#d6395b'
          : p.emotion === 'blush'
            ? '#f07494'
            : p.emotion === 'pout'
              ? '#6b4238'
              : '#e6a23c';
        const by = groundY - 114 + p.jumpY + Math.sin(w.elapsed * 6) * 2.2;
        const bx = p.x + 26;
        ctx.save();
        ctx.fillStyle = badgeBg;
        ctx.strokeStyle = '#fff8ee';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(bx, by, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 11px "Nunito", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeText, bx, by + 0.5);
        ctx.restore();
      }

      // Облачко реплики Ани (высоко в чистой зоне обоев, никогда не перекрывает котов!)
      if (!patted && p.bubbleTimer > 0 && p.bubbleText) {
        ctx.save();
        ctx.font = '600 11px "Golos Text", sans-serif';
        const maxW = Math.min(212, w.viewW - 22);
        const words = p.bubbleText.split(' ');
        const lines = [];
        let line = '';
        words.forEach((word) => {
          const test = line ? `${line} ${word}` : word;
          if (ctx.measureText(test).width > maxW - 18 && line) {
            lines.push(line);
            line = word;
          } else {
            line = test;
          }
        });
        if (line) lines.push(line);

        const bw = Math.min(maxW, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 20);
        const bh = lines.length * 14 + 12;
        const bx = Math.max(w.camX + 10, Math.min(w.camX + w.viewW - bw - 10, p.x - bw / 2));
        const by = Math.max(12, GROUND_Y - 148 - bh + p.jumpY);

        ctx.fillStyle = '#fff4d9';
        drawRoundRect(bx, by, bw, bh, 3);
        ctx.fill();
        ctx.strokeStyle = '#855037';
        ctx.lineWidth = 1.3;
        ctx.stroke();

        ctx.fillStyle = '#3b2329';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        // Размечаем сразу всю фразу, чтобы при печати строки не прыгали.
        let visible = p.typing && !reduceMotion.matches ? p.typing.visible() : p.bubbleText.length;
        ctx.textAlign = 'left';
        lines.forEach((l, idx) => {
          const left = bx + (bw - ctx.measureText(l).width) / 2;
          if (visible > 0) ctx.fillText(l.slice(0,visible), left, by + 12 + idx * 14);
          visible -= l.length + 1;
        });
        ctx.restore();
      }
    }

    function drawLandingSpots() {
      ctx.save();
      for (const it of w.game.items) {
        const def = ITEM_CATALOG[it.type];
        const distance = GROUND_Y - it.y;
        if (distance < 0 || it.y < 55) continue;
        const t = Math.min(1, (it.y - 55) / (GROUND_Y - 130));
        const radius = it.size * (.45 - t * .14);
        ctx.globalAlpha = t * Math.min(1, distance / 55);
        ctx.fillStyle = def.hazard ? 'rgba(153, 42, 49, .47)' : 'rgba(104, 49, 38, .32)';
        ctx.beginPath();
        ctx.ellipse(it.x, GROUND_Y - 3, radius, 3.8, 0, 0, Math.PI * 2);
        ctx.fill();
        if (def.hazard) {
          // Тот же крестик, что около миски в инструкции. Он виден и без цвета.
          ctx.save();
          ctx.translate(Math.round(it.x), GROUND_Y - 4);
          ctx.beginPath();
          ctx.moveTo(-5, -5); ctx.lineTo(5, 5);
          ctx.moveTo(5, -5); ctx.lineTo(-5, 5);
          ctx.lineWidth = 5; ctx.strokeStyle = '#fff4d9'; ctx.stroke();
          ctx.lineWidth = 2.5; ctx.strokeStyle = '#a22b3f'; ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();
    }

    // Короткая дорожка лапок ведёт к выбранному предмету. При ручном управлении её нет.
    const paw = new Path2D();
    paw.moveTo(-6, -2);
    paw.quadraticCurveTo(-5, -7, 0, -3);
    paw.quadraticCurveTo(6, 0, 0, 3);
    paw.quadraticCurveTo(-5, 7, -6, 2);
    paw.closePath();
    for (const [x, y] of [[1,-6], [5,-2.3], [5,2.3], [1,6]]) {
      paw.moveTo(x + 1.8, y);
      paw.arc(x, y, 1.8, 0, Math.PI * 2);
    }

    function drawPawTrail() {
      if (w.tapTargetX === null || w.location !== 'home' || w.paused) return;
      const dx = w.tapTargetX - w.player.x;
      if (Math.abs(dx) < 33) return;
      const dir = Math.sign(dx);
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const step = Math.floor(Math.abs(dx) / 33) - i;
        if (step <= 0) break;
        const x = w.tapTargetX - dir * (step - 1) * 33;
        const distance = Math.abs(x - w.player.x);
        const y = GROUND_Y - (step % 2 ? 3 : 8);
        ctx.globalAlpha = .85 * Math.min(1, (distance - 33) / 15, (165 - distance) / 28);
        ctx.save();
        ctx.translate(Math.round(x), y);
        ctx.scale(dir, .83);
        ctx.rotate(step % 2 ? .18 : -.18);
        ctx.strokeStyle = '#905428';
        ctx.lineWidth = 1.9;
        ctx.stroke(paw);
        ctx.fillStyle = '#fff2ca';
        ctx.fill(paw);
        ctx.restore();
      }
      ctx.restore();
    }

    function drawFallingItems() {
      const g = w.game;
      for (let i = 0; i < g.items.length; i += 1) {
        const it = g.items[i];
        const def = ITEM_CATALOG[it.type];
        const img = sprites[it.type];
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.rotate(it.rot);

        if (def.rare) {
          const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, it.size * 0.72);
          glow.addColorStop(0, def.fever ? 'rgba(255, 166, 102, 0.62)' : 'rgba(255, 214, 128, 0.58)');
          glow.addColorStop(1, 'rgba(255, 214, 128, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, it.size * 0.72, 0, Math.PI * 2);
          ctx.fill();
        } else if (def.hazard) {
          const pulse = 0.72 + 0.28 * Math.sin(w.elapsed * 9 + it.wobble);
          ctx.fillStyle = `rgba(184, 46, 78, ${(0.2 * pulse).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(0, 0, it.size * 0.58, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(184, 46, 78, ${(0.62 * pulse).toFixed(2)})`;
          ctx.lineWidth = 1.8;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(0, 0, it.size * 0.58, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        if (img && img.complete && img.naturalWidth > 0) {
          const ratio = img.naturalWidth / img.naturalHeight;
          const dw = ratio >= 1 ? it.size : it.size * ratio;
          const dh = ratio >= 1 ? it.size / ratio : it.size;
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
        }
        ctx.restore();
      }
    }

    function drawSuckedItemsFront() {
      const g = w.game;
      for (let i = 0; i < g.suckedItems.length; i += 1) {
        const si = g.suckedItems[i];
        const img = sprites[si.type];
        const t = Math.max(0.1, si.life / si.maxLife);
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.save();
          ctx.globalAlpha = t;
          ctx.translate(si.x, si.y);
          const sz = si.size * t;
          const ratio = img.naturalWidth / img.naturalHeight;
          const dw = ratio >= 1 ? sz : sz * ratio;
          const dh = ratio >= 1 ? sz / ratio : sz;
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
          ctx.restore();
        }
      }
    }

    function drawFloatingHearts() {
      for (let i = 0; i < w.heartsFx.length; i += 1) {
        const h = w.heartsFx[i];
        const alpha = Math.min(1, (h.life / h.maxLife) * 1.4);
        ctx.save();
        ctx.globalAlpha = alpha;
        // Рисуем крошечное розовое сердечко
        ctx.fillStyle = '#d44d72';
        ctx.beginPath();
        ctx.arc(h.x - 3, h.y - 2, 3.2, 0, Math.PI * 2);
        ctx.arc(h.x + 3, h.y - 2, 3.2, 0, Math.PI * 2);
        ctx.moveTo(h.x - 6, h.y - 0.5);
        ctx.lineTo(h.x, h.y + 6);
        ctx.lineTo(h.x + 6, h.y - 0.5);
        ctx.fill();
        if (h.label) {
          ctx.font = '700 11px "Golos Text", sans-serif';
          ctx.textAlign = 'center';
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#fffdf8';
          ctx.strokeText(h.label, h.x, h.y - 11);
          ctx.fillStyle = '#a82e4f';
          ctx.fillText(h.label, h.x, h.y - 11);
        }
        ctx.restore();
      }
    }

    const lights = document.getElementById('garland');

    function alignLights() {
      if (w.location !== 'home') return;
      const offset = Math.round(w.camX);
      const key = [offset, w.viewW, w.viewH].join('/');
      if (key === lastFrame) return;
      lastFrame = key;
      lights.style.transform = `scale(${canvas.clientWidth / w.viewW},${canvas.clientHeight / w.viewH}) translateX(${-offset}px)`;
      for (const light of lights.children) {
        const x = parseFloat(light.style.left) - offset;
        const hidden = x < 3 || x > w.viewW - 3;
        if (light.inert !== hidden) light.inert = hidden;
      }
    }

    function draw() {
      alignLights();
      ctx.save();
      if (w.shake > 0.3) {
        ctx.translate((Math.random() - 0.5) * w.shake * 2, (Math.random() - 0.5) * w.shake * 2);
      }

      ctx.translate(-Math.round(w.camX), 0);

      drawBackground();
      drawStations();

      if (w.tapRipple && w.mode === 'explore') {
        const t = w.tapRipple.life / w.tapRipple.maxLife;
        ctx.strokeStyle = `rgba(200, 64, 100, ${(t * 0.75).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(w.tapRipple.x, w.tapRipple.y, (1 - t) * 26 + 6, (1 - t) * 7 + 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (w.mode !== 'explore') {
        drawLandingSpots();
        drawFallingItems();
      } else {
        drawPawTrail();
      }

      if (w.location === 'court') {
        // Столик подсудимой стоит ПЕРЕД котами (между Аней и судьями), поэтому рисуется ДО Ани!
        drawCourtPodiumFront();
      }
      drawPlayer();
      if (w.hugUntil > w.elapsed) Winter.hug(ctx,w,GROUND_Y);
      if (w.location === 'court') {
        drawCourtOverheadBubbles();
      }
      drawActiveInteractButton();

      // Пойманные подарки летят ПЕРЕД Аней прямо в открытую розовую коробку!
      if (w.mode !== 'explore') {
        drawSuckedItemsFront();
      }

      drawFloatingHearts();

      for (let i = 0; i < w.particles.length; i += 1) {
        const pt = w.particles[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (let i = 0; i < w.popups.length; i += 1) {
        const pop = w.popups[i];
        const alpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `${pop.big ? 700 : 600} ${pop.big ? 16 : 14}px "Golos Text", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#fffdf8';
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }

      ctx.restore();

      if (w.flashFrames > 0) {
        w.flashFrames -= 1;
        ctx.fillStyle = 'rgba(255, 248, 232, 0.34)';
        ctx.fillRect(0, 0, w.viewW, w.viewH);
      }
    }

    let rafId = null;
    let lastTs = performance.now();

    function loop(ts) {
      // За меню и письмом продолжаем рисовать только спокойное движение фона.
      if (w.paused && ts - lastTs < 1000 / 15) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      update(dt);
      draw();
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);

    return {
      setHoldLeft: (v) => {
        if (v && w.location === 'court' && w.court.locked) { warnCourtLocked(); return; }
        w.holdLeft = v;
        if (v) { w.tapTargetX = null; w.pendingStationId = null; }
      },
      setHoldRight: (v) => {
        if (v && w.location === 'court' && w.court.locked) { warnCourtLocked(); return; }
        w.holdRight = v;
        if (v) { w.tapTargetX = null; w.pendingStationId = null; }
      },
      step: dir => {
        if (w.paused || w.mode !== 'explore' || w.court.locked) return;
        w.tapTargetX = Math.max(46, Math.min(getWorldW() - 46, w.player.x + dir * 29));
        w.pendingStationId = null;
        callbacks.onUserMoved?.();
      },
      jump: () => triggerJump(false),
      resumeAt: id => {
        const st = STATION_DEFS.find(item => item.id === id);
        if (!st) return;
        w.hugUntil = 0;
        w.goToSofa = false;
        w.player.x = st.x + st.stopOffset;
        w.player.facing = st.stopOffset < 0 ? 1 : -1;
        w.player.vx = 0;
        w.pendingStationId = w.tapTargetX = null;
        syncViewportSize();
      },
      walkToStation,
      enterLocation,
      getLocation: () => w.location,
      setCourtLocked,
      setCourtDialogOpen,
      setBoxDialogOpen,
      focusGift: (giftId, walk = false) => {
        const st = BOX_STATION_DEFS.find(s => s.giftId === giftId);
        if (w.location !== 'box' || !st) return;
        if (walk && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          w.tapTargetX = st.x;
          w.pendingStationId = null;
          return;
        }
        w.player.x = st.x;
        w.player.vx = 0;
        w.player.facing = 1;
        w.nearestStation = st;
        w.tapTargetX = w.pendingStationId = null;
      },
      setBoxState,
      triggerBoxGiftFx,
      setCourtTalking,
      setCourtWhispering,
      addCourtBubble,
      clearCourtBubbles,
      resetCourtCamera,
      triggerGavelSlam,
      triggerJuryCheer,
      triggerProtestJump,
      hugLetter(goToSofa) {
        w.hugUntil = w.elapsed + 1.9;
        w.goToSofa = goToSofa;
        w.player.vx = 0;
        w.tapTargetX = w.pendingStationId = null;
        clearBubble();
        AudioFX.playPaper();
      },
      shakeTree,
      celebrateRoomComplete,
      sayBubble,
      clearBubble,
      bindPatButton,
      setPlayerEmotion,
      setVisited,
      setStoryState,
      setPaused,
      startMiniGame,
      stopMiniGame,
      setMiniGameSliderRatio,
      getNearestStation: () => w.nearestStation?.id || null,
      getDebugState: () => ({
        location: w.location,
        mode: w.mode,
        viewW: w.viewW,
        viewH: w.viewH,
        playerX: Math.round(w.player.x),
        camX: Math.round(w.camX),
        facing: w.player.facing,
        walkFrame: w.player.walkFrame,
        idleTime: Number(w.player.idleTime.toFixed(2)),
        jumpY: Math.round(w.player.jumpY),
        catchTimer: Number(w.player.catchTimer.toFixed(2)),
        bubbleActive: w.player.bubbleTimer > 0,
        patSprite,
        playerEmotion: w.player.emotion,
        nearest: w.nearestStation?.id || null,
        interactRect: w.activeInteractRect ? { ...w.activeInteractRect } : null,
        courtLocked: w.court.locked,
        courtDialogOpen: w.court.dialogOpen,
        courtWhispering: w.court.whispering,
        courtTalking: w.court.talkingJudge,
        courtBubbles: w.court.bubbles.map((b) => ({ actor: b.actor, text: b.text, whisper: b.whisper })),
        gameScore: w.game.score,
        gameActive: w.game.active
      }),
      destroy: () => {
        if (rafId) cancelAnimationFrame(rafId);
        if (ro) ro.disconnect();
        window.removeEventListener('resize', syncViewportSize);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointercancel', onPointerUp);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', onWindowBlur);
      }
    };
  }

  return { create, preloadScene, STATION_DEFS };
})();
