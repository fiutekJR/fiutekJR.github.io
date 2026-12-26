window.Keepsakes = (() => {
  const dialog=document.getElementById('souvenir');
  const photo=document.getElementById('print-photo');
  const save=document.getElementById('save-photo');
  const hint=document.getElementById('photo-help');
  const audio=window.FestiveAudio;
  const hello=document.getElementById('welcome-back');
  let greetingTimer, link;
  const conversations=[
    ['О, наша милашка вернулась!', 'Судимость за милоту по-прежнему не снята.', 'Я вообще-то скучал.'],
    ['Аня! Мы тебе место на диване грели.', 'Прошу заметить, без перерыва на обед.', 'Ну… на обед мы всё-таки встали.'],
    ['Аня, скорее к окну! Там небо светится!', 'Зелёный и голубой. Всё как ты любишь.', 'Я всю ночь караулил, чтобы ты увидела.']
  ];
  function dismiss(){
    clearTimeout(greetingTimer);
    hello.hidden=true;
  }
  function greet(){
    const names=['Рыжик','Пломбир','Дымок'];
    const faces=['ryzhik','plombir','dymok'];
    const lines=conversations[Math.floor(Math.random()*conversations.length)];
    let i=0;
    function next(){
      dismiss();
      if(i===lines.length) return;
      hello.querySelector('img').src='assets/court/judge-'+faces[i]+'-happy.png';
      hello.querySelector('b').textContent=names[i];
      audio.playCatVoice(i, 'aside');
      hello.querySelector('span').textContent=lines[i++];
      hello.hidden=false;
      greetingTimer=setTimeout(next,4000);
    }
    hello.onclick=next;
    next();
  }

  // Все три отпечатка используют оригинальные фотографии из этой комнаты.
  const cards = {
    finale: {
      caption: 'Милашка. Решено единолапно!',
      description: 'Рыжик, Пломбир и Дымок голосуют лапками у ёлки.',
      sky: ['#061937','#0e4257','#467b89'], lights: ['#43efb1','#65c5ff'],
      ink: '#15544d', tilt: -.022, filename: 'Anya-67.png'
    },
    council: {
      caption: 'Милашка по всем пунктам!',
      description: 'Кошачий совет за столом с молоточком.',
      sky: ['#09252d','#185349','#728e65'], lights: ['#96e9a1','#fbd078'],
      ink: '#1e5540', tilt: .018, filename: 'Anya-67-Sovet.png'
    },
    gifts: {
      caption: 'Мы тоже влезли в коробку!',
      description: 'Три котёнка в розовой коробке с подарками.',
      sky: ['#271b43','#64375a','#bc7a85'], lights: ['#ff9b96','#d4afff'],
      ink: '#763856', tilt: -.016, filename: 'Anya-67-Podarki.png'
    }
  };

  function postcard(img, date, seal, card) {
    const page = document.createElement('canvas');
    page.width = 1200;
    page.height = 1500;
    const c = page.getContext('2d', { alpha: false });
    c.scale(3, 3);
    c.imageSmoothingQuality = 'high';
    let seed = 67;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const paper = '#fff6dd', gold = '#ffdb90', ink = card.ink;
    const rect = (x,y,w,h,color) => {
      c.fillStyle = color;
      c.fillRect(x,y,w,h);
    };
    const text = (line,x,y,font,color,maxWidth) => {
      c.font = font;
      c.textAlign = 'center';
      c.fillStyle = color;
      c.fillText(line,x,y,maxWidth);
    };
    const star = (x,y,s,color) => {
      rect(x-2*s,y,s*5,s,color);
      rect(x,y-2*s,s,5*s,color);
      rect(x-s,y-s,3*s,3*s,color);
      rect(x,y,s,s,'#fffdec');
    };

    // Сквозь редкие снежинки над фото видно то же сияние, что и в окне.
    const sky = c.createLinearGradient(0,0,0,420);
    card.sky.forEach((color, i) => sky.addColorStop(i / 2,color));
    rect(0,0,400,500,sky);
    c.save();
    c.globalCompositeOperation = 'screen';
    for (let k=0;k<2;k++) {
      const color = card.lights[k];
      for (let x=0;x<400;x++) {
        const y = 93 + 22*Math.sin(x*.021+k*1.1) + 10*Math.cos(x*.033+k*2) + k*11;
        const h = 84 + 24*Math.sin(x*.054+k) + random()*12;
        const light = c.createLinearGradient(x-9,y-h,x,y+12);
        light.addColorStop(0,color+'00');
        light.addColorStop(.64,color+'35');
        light.addColorStop(.87,color+'ad');
        light.addColorStop(1,color+'00');
        c.globalAlpha = (.18 + .73*Math.pow(Math.abs(x-200)/200,.75)) * (.7 + .3*random());
        rect(x,y-h,1,h+14,light);
      }
    }
    c.restore();
    for (let i=0;i<630;i++) {
      const x = random()*400, y = random()*425, size = .42+random()*1.28;
      if (x>38 && x<362 && y<80) continue;
      rect(x,y,size,size,i%3 ? '#ffffff9c' : '#fff3c568');
    }
    for (const [x,y,s] of [[22,50,2],[49,23,1.3],[77,81,1.25],[376,38,2],[330,21,1.1],[355,76,1.5],[14,217,1.25],[386,256,1.6]]) {
      star(x,y,s,gold);
    }
    // Тонкая золотая рамка и пиксельные уголки.
    c.strokeStyle = '#ffdc9eb5';
    c.lineWidth = .8;
    c.strokeRect(8,8,384,484);
    for (const x of [8,392]) {
      rect(x-2,6,4,4,gold);
      rect(x-1,7,2,2,'#fffbe0');
    }
    text('Ане, лично в лапки',200,32,'600 15px Pixelify, sans-serif',gold,204);
    for (const x of [80,280]) rect(x,26,40,.75,gold);
    text('С Новым годом, Аня!',200,73,'700 39px Caveat, cursive',paper,323);

    // Ёлки по краям кадра сохраняют силуэт даже на маленьком экране.
    function fir(x,y,h,color,snow) {
      c.save();
      c.translate(x,y);
      const u = h/39;
      c.scale(u,u);
      rect(-1,-33,2,33,color);
      for (let branch=0;branch<4;branch++) {
        for (let row=0;row<5+branch;row++) {
          const r = 1+row+Math.floor(branch/2);
          const top = -39+branch*7+2*row;
          rect(-r,top,2*r,2.1,color);
          if (snow && (row<2 || row===3+branch)) {
            rect(-r,top,Math.max(1,r*.7),1,snow);
            rect(r-1,top+1,1,1,snow);
          }
        }
      }
      c.restore();
    }
    for (const sign of [-1,1]) {
      for (let i=0;i<13;i++) {
        const x=200 + sign*(200-i*7);
        fir(x,412,45+random()*66,'#24445c','#8abebf');
      }
    }
    // Прямоугольник фотографии повторяет пропорции исходного снимка без обрезки.
    c.save();
    c.translate(200,242);
    c.rotate(card.tilt);
    c.shadowColor = '#071227a6';
    c.shadowBlur = 22;
    c.shadowOffsetY = 11;
    rect(-174,-149,348,298,paper);
    c.shadowColor = 'transparent';
    rect(-167,-142,334,251,'#996e47');
    c.drawImage(img,-166,-141,332,249);
    text(card.caption,0,134,'600 17px Pixelify, sans-serif',ink,284);
    for (const x of [-154,154]) star(x,127,1.5,'#cf9043');
    c.restore();
    for (const s of [1,-1]) {
      c.save();
      c.translate(200+s*157,97);
      c.rotate(s*.58);
      rect(-26,-6,52,12,'#fcdfa7dc');
      for (let i=-24;i<26;i+=6) rect(i,-6,1.3,12,'#d0995f63');
      c.restore();
      fir(200+s*196,414,109,'#113d42','#c4e7de');
      fir(200+s*178,414,67,'#124740','#def2db');
      fir(200+s*163,423,47,'#20665c','#f8f6df');
    }
    c.fillStyle = '#c9e6ef';
    c.beginPath();
    c.moveTo(0,389);
    c.quadraticCurveTo(180,432,400,386);
    c.lineTo(400,500); c.lineTo(0,500); c.fill();
    c.fillStyle = paper;
    c.beginPath();
    c.moveTo(0,399);
    c.bezierCurveTo(126,431,276,387,400,405);
    c.lineTo(400,500); c.lineTo(0,500); c.fill();
    c.lineWidth = .8;
    c.strokeStyle = '#c79f6a';
    c.beginPath();
    c.moveTo(8,408); c.lineTo(8,492); c.lineTo(392,492); c.lineTo(392,412); c.stroke();

    // Штемпель на память ставим один раз, с датой первого визита к дивану.
    c.save();
    c.translate(65,449);
    c.rotate(-.16);
    c.strokeStyle = '#32677b';
    c.globalAlpha = .9;
    for (const y of [-7,0,7]) {
      c.beginPath();
      c.moveTo(33,y); c.bezierCurveTo(45,y-9,51,y+6,63,y-3); c.stroke();
    }
    for (const r of [36,33]) {
      c.lineWidth = r===36 ? 1.65 : .8;
      c.beginPath(); c.arc(0,0,r,0,Math.PI*2); c.stroke();
    }
    const letters = 'КОШАЧЬЯ ПОЧТА';
    for (let i=0;i<letters.length;i++) {
      c.save();
      c.rotate((i-(letters.length-1)/2)*.215);
      text(letters[i],0,-24,'700 8px "Golos Text", sans-serif','#32677b',7);
      c.restore();
    }
    c.fillStyle = '#32677b';
    for (const [x,y,r] of [[-11,-9,-.4],[-4,-14,-.16],[4,-14,.16],[11,-9,.4]]) {
      c.beginPath(); c.ellipse(x,y,2.5,3.8,r,0,Math.PI*2); c.fill();
    }
    c.beginPath();
    c.moveTo(0,-8); c.bezierCurveTo(-6,-8,-16,6,-6,5); c.quadraticCurveTo(0,3,6,5);
    c.bezierCurveTo(16,6,6,-8,0,-8); c.fill();
    text('№ 67',0,16,'600 12px Pixelify, sans-serif','#32677b',38);
    text(date,0,25,'600 7.5px "Golos Text", sans-serif','#32677b',42);
    c.restore();
    text('Обнимаю, Виталя',223,459,'700 28px Caveat, cursive',ink,169);
    if (seal?.naturalWidth) c.drawImage(seal,325,415,62,63);
    else star(349,446,3,'#da5856');
    return new Promise((resolve,reject) => page.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG')), 'image/png'));
  }

  const picker = dialog.querySelector('.card-picker');
  const share = document.getElementById('share-photo');
  const retry = document.getElementById('retry-photo');
  const prints = new Map();
  let selected = 'finale';
  let firstVisit = '';
  let revision = 0;
  let shareFile;

  async function loadImage(src) {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
  }

  async function renderPrint(id, date) {
    const [img, seal] = await Promise.all([
      loadImage('assets/cats-' + id + '.webp'),
      loadImage('assets/wax-seal.png').catch(() => null),
      // Явно запрашиваем кириллицу: у латиницы отдельный файл шрифта.
      Promise.allSettled([
        document.fonts.load('700 39px Caveat', 'С Новым годом, Аня!'),
        document.fonts.load('600 17px Pixelify', 'Аня № 67'),
        document.fonts.load('700 8px "Golos Text"', 'КОШАЧЬЯ ПОЧТА'),
        document.fonts.load('600 8px "Golos Text"', date)
      ])
    ]);
    return postcard(img, date, seal, cards[id]);
  }

  async function selectPrint(id) {
    if (!Object.hasOwn(cards,id)) return;
    selected = id;
    const turn = ++revision;
    const date = firstVisit;
    const current = () => turn === revision && dialog.open && dialog.dataset.mode === 'print';
    const card = cards[id];
    for (const btn of picker.children) btn.setAttribute('aria-pressed', String(btn.dataset.card === id));
    // Не оставляем ссылку на старый кадр доступной при быстрой смене снимков.
    save.hidden = share.hidden = retry.hidden = photo.hidden = true;
    save.removeAttribute('href');
    shareFile = null;
    hint.textContent = 'Ставим печать…';
    try {
      // Несколько быстрых нажатий на один снимок используют одно задание на отрисовку.
      if (!prints.has(id)) {
        const job = renderPrint(id,date);
        prints.set(id, job);
        job.catch(() => { if (prints.get(id) === job) prints.delete(id); });
      }
      const blob = await prints.get(id);
      if (!current()) return;
      if (link) URL.revokeObjectURL(link);
      link = URL.createObjectURL(blob);
      photo.src = link;
      await photo.decode();
      if (!current()) return;
      photo.alt = 'С Новым годом, Аня! ' + card.description + ' ' + card.caption + ' Обнимаю, Виталя.';
      save.download = card.filename;
      save.href = link;
      photo.hidden = save.hidden = false;
      if (navigator.share && navigator.canShare) {
        try {
          const file = new File([blob],card.filename,{type:'image/png'});
          if (navigator.canShare({files:[file]})) {
            shareFile = file;
            share.hidden = false;
          }
        } catch { /* Скачивание и долгое нажатие доступны независимо от Web Share. */ }
      }
      audio.playShutter();
      hint.textContent = window.matchMedia('(pointer:coarse)').matches
        ? 'Можно зажать фото, чтобы сохранить его.'
        : 'Выбери снимок и сохрани открытку в PNG.';
    } catch {
      if (!current()) return;
      prints.delete(id);
      hint.textContent = 'Не удалось подготовить фото. Попробуем ещё раз?';
      retry.hidden = false;
    }
  }

  picker.addEventListener('click', event => {
    const btn = event.target.closest('[data-card]');
    if (btn && btn.dataset.card !== selected) selectPrint(btn.dataset.card);
  });
  retry.onclick = () => selectPrint(selected);
  share.onclick = async () => {
    if (!shareFile) return;
    const turn = revision;
    try {
      await navigator.share({ files: [shareFile] });
    } catch (error) {
      if (turn === revision && error.name !== 'AbortError') {
        hint.textContent = 'Нажми «Сохранить» или зажми само фото.';
      }
    }
  };
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    revision++;
    shareFile = null;
    photo.removeAttribute('src');
    save.removeAttribute('href');
    if (link) URL.revokeObjectURL(link);
    link = null;
  });

  function openPhoto(date) {
    const stamp = date || new Date().toLocaleDateString('ru-RU');
    if (stamp !== firstVisit) {
      firstVisit = stamp;
      selected = 'finale';
      prints.clear();
    }
    dialog.dataset.mode = 'print';
    dialog.setAttribute('aria-label','Открытка на память');
    dialog.showModal();
    audio.playPaper();
    return selectPrint(selected);
  }

  function bonus(){
    dialog.dataset.mode='bonus';
    dialog.setAttribute('aria-label','Секретная записка от Витали');
    dialog.showModal();
    audio.playPaper();audio.playBulb(3);
  }
  dialog.querySelector('.dialog-close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog) dialog.close();};
  return {bonus,openPhoto,greet,dismiss};
})();