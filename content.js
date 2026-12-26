/**
 * ============================================================================
 * НАСТРОЙКИ И ТЕКСТЫ САЙТА ДЛЯ АНИ
 * ============================================================================
 * Виталий, здесь собраны все тексты живой новогодней комнаты: приветствие,
 * станции, диалог Кошачьего совета, мини-игра, опись реальных подарков,
 * твоё личное письмо, финал и 8 достижений.
 */

window.SITE_CONTENT = {
  meta: {
    pageTitle: 'Для Ани · Комната Кошачьего совета',
    recipientName: 'Аня',
    senderName: 'Виталий',
    secretNumber: '67'
  },

  ui: {
    roomTitle: 'Комната Кошачьего совета',
    visitedPrefix: 'Открыто',
    musicIdle: 'Музыка',
    musicPlaying: 'Играет',
    musicFestive: 'Шкатулка',
    musicVivaldi: 'Вивальди',
    trackSwitchedFestive: 'Включена музыкальная шкатулка.',
    trackSwitchedVivaldi: 'Включён Вивальди «Зима»!',
    patCounterPrefix: 'Поглажено',
    awardsDialogTitle: 'Достижения',
    awardsOpenedPrefix: 'Открыто',
    awardsOfWord: 'из',
    awardsLockedTitle: 'Секретное достижение',
    awardsUnlockedToastPrefix: 'Новое достижение:',
    secret67Label: 'Секреты №',
    resetProgressBtn: 'Сбросить прогресс',
    resetConfirmBtn: 'Точно сбросить?',
    resetProgressToast: 'Прогресс сброшен.',
    continueBtn: 'Готово',
    closeSheetLabel: 'Вернуться в комнату',
    jumpBtn: 'Прыгнуть',
    finaleAwardsLabel: 'Достижения',
    finaleSecretsLabel: 'Секреты 67',
    finaleBestTimeLabel: 'Лучший забег'
  },

  world: {
    anyaPats: [
      { text: 'Аня улыбается', sprite: 'anyaContented' },
      { text: 'Аня смущается', sprite: 'anyaShy' },
      { text: 'Ане нравится', sprite: 'anyaHappy', hop: true }
    ],
    anyaStroke: { text: 'Аня довольно жмурится', sprite: 'anyaContented' },
    welcomeTitle: 'Дело № 67',
    welcomeBody: 'Ань, под ёлкой коробка с твоим именем. Мы у окна!',
    welcomeCta: 'Войти в комнату',
    welcomePhotoCaption: 'Лично в лапки',
    roomCompleteToast: 'Ты везде побывала! 5/5',
    portraitQuip: 'О, Пломбир при параде!',
    stations: [
      {
        id: 'cats',
        shortLabel: 'Совет',
        canvasLabel: 'Кошачий совет',
        actionLabel: 'К котам'
      },
      {
        id: 'tree',
        shortLabel: 'Ёлка',
        canvasLabel: 'Ёлка',
        actionLabel: 'Потрясти ёлку'
      },
      {
        id: 'box',
        shortLabel: 'Коробка',
        canvasLabel: 'Розовая коробка',
        actionLabel: 'Открыть коробку'
      },
      {
        id: 'letter',
        shortLabel: 'Письмо',
        canvasLabel: 'Письмо Виталия',
        actionLabel: 'Открыть конверт'
      },
      {
        id: 'finale',
        shortLabel: 'Финал',
        canvasLabel: 'Вердикт совета',
        actionLabel: 'Узнать вердикт'
      }
    ],
    courtStations: [
      {
        id: 'court-door',
        shortLabel: 'Дверь',
        canvasLabel: 'Дверь домой',
        actionLabel: 'Выйти домой'
      },
      {
        id: 'court-bench',
        shortLabel: 'Судьи',
        canvasLabel: 'Трибуна судей',
        actionLabel: 'Открыть заседание'
      },
      {
        id: 'court-jury',
        shortLabel: 'Присяжные',
        canvasLabel: 'Присяжные',
        actionLabel: 'К присяжным'
      }
    ],
    boxStations: [
      { id: 'box-door',      shortLabel: 'Домой',     canvasLabel: 'Дверь домой',  actionLabel: 'Выйти домой' },
      { id: 'gift-sweets',   shortLabel: 'Сладости',  canvasLabel: 'Сладости',     actionLabel: 'Осмотреть сладости' },
      { id: 'gift-redbull',  shortLabel: 'Red Bull',  canvasLabel: 'Red Bull',     actionLabel: 'Осмотреть Red Bull' },
      { id: 'gift-cats',     shortLabel: 'Котики',    canvasLabel: 'Котики',       actionLabel: 'Осмотреть котиков' },
      { id: 'gift-onepiece', shortLabel: 'One Piece', canvasLabel: 'One Piece',    actionLabel: 'Осмотреть One Piece' }
    ],
    juryQuips: [
      'Мы за Аню!',
      'Тише, я подслушиваю!',
      'А мармелад всем?',
      'А нам тоже за ушком?'
    ],
    treeQuips: [
      'Она ещё и цвет меняет!)',
      'Ой, снег за шиворот!',
      'И это у нас мини-ёлка?!',
      'Рыжик, я вижу твой хвост)'
    ],
    treeSecretToast: 'Нашла секретный шар № 67!'
  },

  story: {
    goals: {
      cats: 'Поговори с котами',
      box: 'Собери 67 очков',
      letter: 'Открой письмо',
      finale: 'Загляни на диван',
      done: 'Квест пройден ✓'
    },
    lockHints: {
      box: 'Сначала загляни к котам у окна.',
      letter: 'Письмо откроется после коробки.',
      finale: 'Сначала открой письмо Витали.'
    },
    boxQuestTitle: 'Коты рассыпали подарки!',
    boxQuestSub: 'Лови подарки до 67 очков.',
    boxQuestCta: 'Ловить подарки',
    boxQuestSkip: 'Сразу к подаркам',
    toLetterCta: 'К письму от Витали',
    toFinaleCta: 'К финалу у дивана'
  },

  cats: [
    {
      id: 'ryzhik',
      name: 'Рыжик',
      role: 'Глава по энергетике',
      quotes: {
        intro: [
          'Ань! Я твой кот на удачу!',
          'Кто шуршит без меня?!',
          'А второй рукой тоже гладь!'
        ],
        council: [
          'Я за! А за что?',
          'Меня ещё раз подкупи!',
          'А на ручки судью можно?!'
        ],
        gifts: [
          'Мне и без Red Bull норм!',
          'Шурши ещё!',
          'Кто съел мою мармеладку?!'
        ],
        finale: [
          'Я моргнул! Ещё фотку!',
          'А можно салют ещё раз?!',
          'На следующий зачёт зови!'
        ]
      }
    },
    {
      id: 'plombir',
      name: 'Пломбир',
      role: 'Председатель совета',
      quotes: {
        intro: [
          'Аня здесь. Начинаем.',
          'Чуть левее, за ухом.',
          'Рыжик, дай ей войти.'
        ],
        council: [
          'Ещё раз. Для протокола.',
          'Рыжик, голосуем одной лапой.',
          'Объявляю перерыв на сон.'
        ],
        gifts: [
          'Плюшевого кота берём в совет.',
          'Конверт лично Ане.',
          'Рыжик, разожми лапу.'
        ],
        finale: [
          'Рыжик, убери нос из кадра.',
          'Разрешаю ещё один салют.',
          'С Новым годом, Аня!'
        ]
      }
    },
    {
      id: 'dymok',
      name: 'Дымок',
      role: 'Инспектор коробок',
      quotes: {
        intro: [
          'Мур. Это я кашлянул.',
          'Коробку оставь мне.',
          'Сплю и дежурю. Оптимизация.'
        ],
        council: [
          'Мурчание из протокола убрать.',
          'Я финальный босс. Чеши за ухом.',
          'Гладишь судью. Нишевый опыт.'
        ],
        gifts: [
          'Коробка годна для сна.',
          'Катану Рыжику не давать.',
          'Суши из мармелада. А рыба где?'
        ],
        finale: [
          'Я не позирую. Я сижу.',
          'Плед занял. Влезем.',
          'Я улыбался. Приблизь.'
        ]
      }
    }
  ],

  council: {
    title: 'Зал Верховного суда',
    curtainTitle: 'Кошачий суд',
    photoCaption: 'Явка совета: 3 из 3',
    dateLabel: 'ДЕЛО №67 · ДЕКАБРЬ 2026',
    stampLabel: '№ 67',
    stampSecret: 'Первые 66 заседаний коты проспали.',
    openSpeaker: 'Твой ответ',
    openSpeakerIdx: 1,
    openLine: '',
    openTopBubble: 'Гладить судей — подкуп!',
    openSideComment: { actor: 'ryzhik', text: 'Ань, начни с меня!', petted: 'Я сам под руку полез!' },
    beat1Choices: [
      {
        id: 'pass', label: 'Я мимо…', say: 'Я вообще к ёлке шла)',
        speaker: 'Дымок', speakerIdx: 2,
        topBubble: 'Рыжик, ты как Аню позвал?',
        sideComment: { actor: 'ryzhik', speaker: 'Рыжик', text: 'Открытку прислал!' },
        reply: 'Ты на повестке ёлку нарисовал.',
        whispers: ['Там же «С Новым годом»!', 'А ниже «Явка обязательна».'],
        retort: 'А я её на холодильник…',
        protocol: 'С наступающим, кстати.'
      },
      {
        id: 'lawyer', label: 'Позвать адвоката', say: 'Мне кота в поддержку)',
        speaker: 'Пломбир', speakerIdx: 1,
        topBubble: 'Рыжик, опыт есть?',
        sideComment: { actor: 'ryzhik', speaker: 'Рыжик', text: 'Я за неё англ сдал!' },
        reply: 'Ей же автомат поставили.',
        whispers: ['А кто его выбил?', 'Ты проспал весь зачёт.'],
        retort: 'Он помог вообще-то)',
        protocol: 'Адвокат уснул.'
      },
      {
        id: 'objection', label: 'Потребовать улики', say: 'А фото подкупа есть?)',
        speaker: 'Пломбир', speakerIdx: 1, banner: 'УЛИКА № 1',
        photo: {
          src: 'assets/court/ryzhik-selfie.webp',
          alt: 'Рыжик в круглых очках уткнулся розовым носом в камеру',
          caption: '3 из 40'
        },
        topBubble: 'Рыжик, покажи снимки.',
        sideComment: { actor: 'ryzhik', speaker: 'Рыжик', text: 'Ой, я на фронталку снял…' },
        reply: 'Сорок фото. И везде твой нос.',
        whispers: ['Удалить все сорок?', 'Скинь третью фотку.'],
        retort: 'И мне третью)',
        protocol: 'Третья фотка уже на аве.'
      }
    ],
    whisperSpeaker: 'Филлер про котов',
    whisperLines: [
      { actor: 'ryzhik', speaker: 'Рыжик' },
      { actor: 'dymok', speaker: 'Дымок' }
    ],
    whisperJury: 'Вас слышно!',
    beat2Speaker: 'Твой ответ',
    beat2SpeakerIdx: 1,
    beat2Line: '',
    beat2TopBubble: 'Аня, последнее слово.',
    beat2SideComment: { actor: 'dymok', speaker: 'Дымок', text: 'Записываю.' },
    beat2Choices: [
      {
        id: 'snacks', label: 'Уговорить Рыжика', say: 'Рыжик, ну верни мои сладости)',
        roll: {
          hint: 'Чем больше выпадет, тем легче его уговорить.',
          result: 'Рыжик вернул сладости!'
        },
        speaker: 'Пломбир', speakerIdx: 1,
        topBubble: 'А кто надкусил конфеты?',
        sideComment: { actor: 'ryzhik', speaker: 'Рыжик', text: 'Я только понюхал!' },
        reply: 'Зубами?',
        clause: 'Рыжику впредь нюхать сладости носом.'
      },
      {
        id: 'supreme', label: 'Подколоть Дымка', say: 'Дымок, за ушком?)',
        speaker: 'Дымок', speakerIdx: 2,
        topBubble: 'Возражаю.',
        sideComment: { actor: 'ryzhik', speaker: 'Рыжик', text: 'Он мурчит!' },
        reply: 'Это батарея.',
        clause: 'Дымка почесать за ухом. Батарею тоже.'
      },
      {
        id: 'code67', label: 'Оценить судей', say: 'Всем +67 к ауре!',
        speaker: 'Рыжик', speakerIdx: 0, spark67: true,
        topBubble: 'И мне?!',
        sideComment: { actor: 'dymok', speaker: 'Дымок', text: 'Тебе 66. За шторы.' },
        reply: 'Я же слез!',
        clause: 'Вернуть балл, когда Рыжик вернёт карниз.'
      }
    ],
    nextCta: 'Подслушать',
    verdictCta: 'Узнать вердикт',
    decreeTitle: 'Решение совета',
    decreeLines: [
      'Аню оправдать. Розовую коробку вручить.'
    ],
    appealBtn: 'Подать апелляцию',
    appealLine: 'Вы же выиграли.',
    appealAside: 'А дважды можно?',
    appeals: [
      {
        id:'count', label:'Пересчитать лапы', say:'Рыжик поднял две лапы!', actor:0,
        line:'Вторая сама!', aside:'И хвост тоже?',
        answers:[
          {id:'paws', label:'По одной лапе', say:'Один кот — один голос!', actor:1, line:'Раз, два, три.', aside:'А я?',
           reply:'«Два» — это ты.',
           stamp:'Пересчитали', clause:'Три голоса. Хвост воздержался.'},
          {id:'vote', label:'Стать судьёй', say:'А можно я тоже в судьи?)', actor:0, line:'Ань, садись с нами!', aside:'Стульев три.',
           reply:'Я к Ане на ручки!',
           stamp:'Аня в совете', clause:'Судей четверо. Стульев по-прежнему три.'}
        ]
      },
      {
        id:'witness', label:'Записка Витали', say:'А что Виталя написал?', actor:1,
        line:'На конверте «Лично Ане».', aside:'Я обратно заклеил!',
        answers:[
          {id:'read', label:'Прочитать вслух', say:'Ладно, читайте)', actor:2, line:'«Аня улыбнулась?»', aside:'Ань, дай гляну!',
           reply:'«Если да, то я рад)»',
           stamp:'Записку прочли', clause:'Ане записку, Рыжику скотч.'},
          {id:'seal', label:'Забрать записку', say:'Я сама прочту)', actor:1, line:'Рыжик, ты читал?', aside:'Только до «Обнимаю»!',
           reply:'Это последняя строчка.',
           stamp:'Опечатано', clause:'Конверт Ане. Рыжику отвернуться.'}
        ]
      },
      {
        id:'claim', label:'Встречный иск', say:'А у меня тоже жалоба.', actor:2,
        line:'На кого?', aside:'Только не на меня…',
        answers:[
          {id:'hug', label:'Мало обнимашек', say:'На всех! Меня недообнимали)', actor:0, line:'Ань, иди сюда!', aside:'Ты уже обнимал.',
           reply:'Я здоровался!',
           stamp:'Иск принят', clause:'Объятия при встрече не в счёт.'},
          {id:'judge', label:'Кража сердца', say:'Дымок украл моё сердце.', actor:2, line:'Взял на хранение.', aside:'Он покраснел!',
           reply:'Это от шарфа.',
           stamp:'Сердце нашлось', clause:'Дымок обязуется его беречь.'}
        ]
      }
    ],
    roamCourtBtn: 'Погулять по залу',
    ctaWalkToBox: 'Домой, к розовой коробке'
  },

  game: {
    storyTitle: 'Собери коробку до 67',
    targetScore: 67,
    thumbHint: 'Веди пальцем по полоске',
    exitGame: 'В комнату',
    playAgain: 'Сыграть ещё раз',
    toInventoryCta: 'Рассмотреть подарки',
    backToRoomCta: 'Вернуться в комнату',
    feverLabel: 'ФОРСАЖ ×2',
    victoryTitle: 'Есть 67!',
    victorySubtitle: 'Все подарки на полках.',
    commentary: {
      start: 'Пломбир: Только не миски!',
      pocky: 'Рыжик: Мне одну!',
      sushi: 'Дымок: Опять без рыбы.',
      redbull: 'Рыжик: Погнали! ×2 на 5 секунд',
      plushcat: 'Пломбир: Четвёртый судья!',
      onepiece: 'Дымок: Катану в ножны.',
      kitten: 'Рыжик: Я тоже подарок! +7',
      bowl: 'Пломбир: Миска сбила комбо.',
      almost: 'Пломбир: Ещё чуть-чуть!',
      win: 'Совет: Собрали!'
    }
  },

  inventory: {
    title: 'Розовая коробка',
    curtainTitle: 'Посылка',
    subtitle: 'Набери 67 очков. Лови подарки, а пустые миски пропускай.',
    playGameCta: 'Собрать коробку до 67',
    playGameDoneCta: 'Сыграть ещё раз · 67/67',
    photoCaption: 'Все в сборе',
    statusIdle: 'Проверить',
    stampAccepted: 'Принято',
    footerLabel: 'Инвентаризация коробки',
    footerProgress: 'Проверено',
    compassPrefix: 'Курс Лог Поса:',
    items: [
      {
        id: 'sweets',
        icon: 'candy',
        title: 'Сладости',
        tag: 'Pocky, мармеладные суши и персиковые Fini',
        effect: 'sparkles',
        note: 'По итогам соцопроса 100% Ань выбрали киндер и кислые мармеладки)'
      },
      {
        id: 'redbull',
        icon: 'can',
        title: 'Персиковый Red Bull',
        tag: 'The Peach Edition',
        effect: 'fizz',
        note: 'Рыжику не давай. Он и так в три ночи по шторам бегает.'
      },
      {
        id: 'cats',
        icon: 'paw',
        title: 'Котики',
        tag: 'Брелок с рыбкой · 3D-стикеры · совет',
        effect: 'paws',
        note: 'Плюшевый котик с рыбкой и 3D-стикеры. Дымок просил рыбку отдельно.'
      },
      {
        id: 'onepiece',
        icon: 'compass',
        title: 'Катана Зоро и три киндера',
        tag: 'Kinder Joy Funko Pop · катана Зоро',
        effect: 'compass',
        note: 'Зоро уже нашёл Ван Пис. Осталось сказать Зоро)',
        secretCode: '67° N',
        secretToast: 'Координаты 67° N найдены!'
      }
    ]
  },

  // ВИТАЛИЙ: текст твоего личного письма меняется здесь (paragraphs, signoff, signature)
  letter: {
    sealedTitle: 'Письмо от Виталия',
    sealedHint: 'Нажми на печать, чтобы открыть конверт.',
    gentleNoteIfEarly: 'Можно сначала заглянуть к котам и в коробку, но конверт открыт уже сейчас.',
    openEnvelopeCta: 'Распечатать конверт',
    envelopeTo: 'Ане · к Новому году',
    envelopeFrom: 'лично в руки',
    openTitle: 'Ань, с наступающим Новым годом!',
    paragraphs: [
      'Мы общаемся не так давно, но я очень рад, что успел с тобой познакомиться в этом году. Мне правда приятно проводить с тобой время, слушать твои истории, рофлить над всякой хуйней, да и просто быть рядом.',
      'Пусть в новом году будет поменьше ебанутых недель и побольше хороших новостей. И чтобы оставалось время на то, что тебе нравится.',
      'Надеюсь, у нас впереди еще много спонтанных сходок и нишевого опыта)'
    ],
    signoff: 'Обнимаю ❤️',
    signature: 'Виталя',
    postscriptPrefix: 'P.S. Оценка настроения на этот год: минимум ',
    postscriptSecret: '67 из 10',
    postscriptSuffix: '.',
    postscriptToast: 'Секрет письма: 67 из 10!'
  },

  finale: {
    title: 'Ты милашка!',
    photoCaption: 'Все три лапы «за»',
    subtitle: 'Теперь можно открыть настоящую коробку.',
    playAgainCta: 'Сыграть ещё',
    burstCta: 'Запустить салют',
    backToRoomCta: 'В комнату',
    allFoundBonus: 'Все награды твои!'
  },

  achievements: [
    {
      id: 'all-cats',
      icon: 'paw',
      title: 'Повелительница мурлыканья',
      hint: 'Погладь Рыжика, Пломбира и Дымка.',
      unlockedText: 'Все трое поглажены и довольны.'
    },
    {
      id: 'operation-67',
      icon: 'gamepad',
      title: 'Операция 67',
      hint: 'Собери 67 очков в мини-игре у коробки.',
      unlockedText: 'Все 67 очков твои.'
    },
    {
      id: 'peach-fever',
      icon: 'can',
      title: 'Персиковый форсаж',
      hint: 'Поймай персиковый Red Bull в игре.',
      unlockedText: 'Форсаж ×2 активирован.'
    },
    {
      id: 'all-gifts',
      icon: 'box',
      title: 'Ревизор коробки',
      hint: 'Рассмотри все подарки в коробке.',
      unlockedText: 'Вся коробка проверена.'
    },
    {
      id: 'agent-67',
      icon: 'amphora',
      lockedTitle: 'Тайник № 67',
      title: 'Археолог Кошачьего совета',
      target: 2,
      hint: 'Найди число 67 в двух местах.',
      unlockedText: 'У Робин теперь есть напарница)'
    },
    {
      id: 'garland',
      icon: 'bulb',
      title: 'Хранительница гирлянды',
      target: 3,
      hint: 'Зажги три разные лампочки.',
      unlockedText: 'Гирлянда заиграла.'
    },
    {
      id: 'vivaldi-study',
      icon: 'music',
      title: 'Зачёт под Вивальди',
      hint: 'В меню смени мелодию на «Вивальди».',
      unlockedText: 'Включён Вивальди «Зима».'
    },
    {
      id: 'letter-opened',
      icon: 'mail',
      title: 'Печать сломана',
      hint: 'Открой сургучный конверт у комода.',
      unlockedText: 'Письмо прочитано.'
    }
  ],

  surprises: {
    sixTapsWhisper: 'Шесть… а что идёт дальше?',
    sevenTapsBurst: 'Шестьдесят семь! Коты замурлыкали.',
    garlandSecret67: '67-я искра гирлянды! Желание загадано.'
  }
};
