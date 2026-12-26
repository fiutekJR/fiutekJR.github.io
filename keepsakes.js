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

  function postcard(img,date,seal) {
    const page=document.createElement('canvas');
    page.width=1200;page.height=1500;
    const c=page.getContext('2d');
    c.scale(3,3);
    const paper='#fff5dc',green='#174f43',blue='#366582';
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    const text=(line,x,y,font,color=green,align='center')=>{
      c.fillStyle=color;c.textAlign=align;c.font=font;c.fillText(line,x,y);
    };
    const star=(x,y,s,color)=>{
      rect(x-s*2,y,s*5,s,color);rect(x,y-s*2,s,s*5,color);
      rect(x-s,y-s,s*3,s*3,color);rect(x,y,s,s,'#fff6dc');
    };
    rect(0,0,400,500,paper);
    for(let i=-504;i<410;i+=36){
      c.fillStyle=i%72?'#37856c':'#72b5d3';
      c.beginPath();c.moveTo(i,0);c.lineTo(i+19,0);c.lineTo(i+519,500);c.lineTo(i+500,500);c.fill();
    }
    rect(7,7,386,486,'#ac8253');rect(8,8,384,484,paper);
    text('КОШАЧЬЯ ПОЧТА',26,34,'600 15px Pixelify',green,'left');
    text('Ане, лично в лапки',24,67,'700 31px Caveat','#70412e','left');
    // Perforated winter stamp and a dated postmark.
    c.save();c.translate(343,47);c.rotate(.10);
    rect(-28,-31,56,62,'#e1cda1');
    for(let i=-24;i<=24;i+=6){
      for(const side of [-1,1]){
        rect(i-1,side*31-2,3,4,paper);rect(side*28-2,i-1,4,3,paper);
      }
    }
    rect(-23,-26,46,52,blue);rect(-21,-24,42,48,'#aeddea');
    rect(-21,14,42,10,'#fffdfa');
    for(const [x,y] of [[-11,1],[10,5],[0,-8]]){
      rect(x-1,y+15,3,7,'#784f30');
      for(let k=0;k<3;k++){
        for(let j=0;j<5;j++){
          const r=2*(j+k);
          rect(x-r,y+k*6+j*2,2*r+2,2,j<2?'#fffaf0':green);
        }
      }
    }
    star(12,-15,1,'#fff');star(-13,-9,1,'#fff');c.restore();
    c.save();c.translate(280,48);c.rotate(-.14);c.strokeStyle=blue;c.globalAlpha=.85;
    for(const y of [-5,0,5]){
      c.beginPath();c.moveTo(29,y);c.bezierCurveTo(41,y-8,48,y+7,61,y);c.stroke();
    }
    for(const r of [28,25]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();}
    text('№ 67',0,-2,'600 14px Pixelify',blue);
    text(date,0,10,'600 8px "Golos Text"',blue);c.restore();
    rect(22,86,356,267,'#ab7950');
    const sw=Math.min(img.naturalWidth,img.naturalHeight*4/3),sh=sw*.75;
    c.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,23,87,354,265);
    for(const side of [-1,1]){
      c.save();c.translate(200+side*162,99);c.rotate(side*.64);
      rect(-28,-7,56,14,'#f8db97dd');
      for(let i=-24;i<28;i+=8)rect(i,-7,2,14,'#cb944355');
      c.restore();
      star(200+side*151,381,2,'#dc972e');star(200+side*164,393,1.5,'#6faec5');
    }
    text('С Новым годом, Аня!',200,393,'700 36px Caveat');
    text('Милашка. Решено единолапно!',200,422,'600 17px Pixelify','#754330');
    c.setLineDash([3,4]);c.strokeStyle='#c49a68';c.beginPath();c.moveTo(27,437);c.lineTo(370,437);c.stroke();
    text('Обнимаю, Виталя',181,472,'700 29px Caveat',blue);
    if(seal.naturalWidth)c.drawImage(seal,306,428,57,57);
    return new Promise((resolve,reject)=>page.toBlob(blob=>blob?resolve(blob):reject(),'image/png'));
  }
  async function openPhoto(date){
    dialog.dataset.mode='print';
    dialog.setAttribute('aria-label','Открытка на память');
    dialog.showModal();
    audio.playPaper();
    save.hidden=photo.hidden=true;
    hint.textContent='Ставим печать…';
    try{
      const img=document.querySelector('.keepsake .photo-frame img');
      const seal=new Image();
      seal.src='assets/wax-seal.png';
      await Promise.all([seal.decode().catch(()=>{}),img.decode(),document.fonts.load('700 37px Caveat'),document.fonts.load('600 19px Pixelify'),document.fonts.ready]);
      const blob=await postcard(img,date || new Date().toLocaleDateString("ru-RU"),seal);
      if (!dialog.open || dialog.dataset.mode!=='print') return;
      if(link) URL.revokeObjectURL(link);
      link=URL.createObjectURL(blob);
      photo.src=save.href=link;
      photo.hidden=save.hidden=false;
      audio.playShutter();
      hint.textContent='Можно зажать открытку и сохранить в фото.';
    }catch{
      hint.textContent='Открытка не загрузилась. Закрой окно и попробуй ещё раз.';
    }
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