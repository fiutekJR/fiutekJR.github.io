// All dimensions use the 782 x 440 room tile, including its mirrored repeat.
window.Winter = (() => {
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const panes = new Path2D('M-35 107 Q-24 98 -6 97 V140 H-41 Z M6 97 Q24 98 35 107 L41 140 H6Z M-42 146 H-6 V190 H-50 V176Z M6 146 H42 L50 176 V190 H6Z M-50 196 H-6 V238 H-50Z M6 196 H50 V238 H6Z');
  const heart = new Path2D('M0 9 C-5 4 -18 -5 -11 -12 Q-6 -17 0 -9 Q6 -17 11 -12 C18 -5 5 4 0 9Z');
  function glass(ctx,w,windows) {
    const time = quiet.matches ? 1 : w.elapsed;
    for (const {x} of windows) {
      if (x+60<w.camX || x-60>w.camX+w.viewW) continue;
      ctx.save();
      ctx.translate(x,0);
      ctx.clip(panes);
      if (w.winter) {
        const sky = ctx.createLinearGradient(0,95,0,228);
        sky.addColorStop(0,'#142c59');sky.addColorStop(.56,'#294674bc');sky.addColorStop(1,'#63bfff15');
        ctx.fillStyle=sky;ctx.fillRect(-52,94,104,145);
        ctx.globalCompositeOperation='screen';
        for (let band=0;band<2;band++) {
          const blue=band===1;
          const g=ctx.createLinearGradient(0,-39,0,9);
          g.addColorStop(0,'#569aff00');
          g.addColorStop(.74,blue?'#418bef6e':'#0bd7b998');
          g.addColorStop(.82,blue?'#72c8ffc7':'#42ffaacb');
          g.addColorStop(1,'#80eaff00');
          ctx.fillStyle=g;
          for (let u=-50;u<50;u+=2) {
            const a=u*.062+time*.52+x+band*2;
            const y=Math.round(137+band*25+12*Math.sin(a)+4*Math.cos(a*2.1)+u*.24);
            ctx.globalAlpha=.75+.22*Math.cos(3*a+u*7);
            ctx.translate(0,y);ctx.fillRect(u,-39,2,48);ctx.translate(0,-y);
          }
        }
        ctx.globalAlpha=1;
        ctx.fillStyle='#fffce2';
        for(let i=0;i<22;i++) ctx.fillRect((i*37)%87-43,102+(i*31)%78,1,1);
        const t=(time+x)%6;
        if(t<1.2 && !quiet.matches) {
          const tx=t*92-50, ty=108+t*54;
          for(let i=0;i<12;i++){
            ctx.globalAlpha=1-i/12;ctx.fillRect(Math.round(tx-i*2),Math.round(ty-i),2,1.5);
          }
        }
        ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
      }
      ctx.fillStyle='#fff';
      for (let i=0;i<23;i++) {
        const y=96+(i*73+time*(7+i%6)+x)%144;
        ctx.globalAlpha=.45+.13*(i%4);
        ctx.fillRect(Math.round((i*47)%100-50+Math.sin(i+time)*5),Math.round(y),1+i%2,1+i%2);
      }
      ctx.globalAlpha=1;
      for(const flake of w.windowSnow) ctx.fillRect(flake.x-x,flake.y,flake.r,flake.r);
      if(w.frost?.x===x && w.elapsed<w.frost.until){
        const left=w.frost.until-w.elapsed;
        ctx.globalAlpha=Math.min(1,left);
        ctx.translate(w.frost.side*25,169);
        const mist=ctx.createRadialGradient(0,0,5,0,0,28);
        mist.addColorStop(0,'#e3fcff94');mist.addColorStop(1,'#f4ffff00');
        ctx.fillStyle=mist;ctx.fillRect(-28,-28,56,56);
        ctx.lineWidth=2.3;ctx.lineCap='round';ctx.strokeStyle='#fff';
        if (!quiet.matches) {ctx.setLineDash([90,90]);ctx.lineDashOffset=90*Math.max(0,1-(4-left)*1.5);}
        ctx.stroke(heart);
      }
      ctx.restore();
    }
  }

  // Local landmarks in double-size sprite coordinates.
  const faces = {
    cats:[[65,507,89,503,'#e7ae69'],[133,483,158,483,'#fffbf5'],[207,495,231,498,'#b4a392']],
    finale:[[76,550,97,545,'#efaf76'],[147,535,170,537,'#fffafa'],[215,549,236,554,'#afa28f']]
  };
  function kittens(ctx,w,st,near){
    if(quiet.matches) return;
    const sofa=st.id==='finale';
    const t=w.elapsed;
    ctx.save();ctx.translate(-st.w/2,-st.h);ctx.scale(.5,.5);ctx.translate(0,sofa?-450:-448);
    faces[st.id].forEach(([x,y,x2,y2,fur],i)=>{
      const yawn=i===1 && (t+ (sofa?6:0))%14<1.3;
      const greet=near && t-w.greetAt<.58;
      if(!yawn && !greet && (t+i*2.35)%(4.2+i*.44)>.17) return;
      for(const [u,v] of [[x,y],[x2,y2]]){
        ctx.fillStyle=fur;ctx.beginPath();ctx.ellipse(u,v,6,6,0,0,7);ctx.fill();
        ctx.strokeStyle='#543731';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(u-5,v+1);ctx.quadraticCurveTo(u,v+(greet?-5:5),u+5,v+1);ctx.stroke();
      }
      if(yawn) {
        const r=Math.sin(Math.PI*((t+(sofa?6:0))%14)/1.3);
        ctx.fillStyle='#713c41';ctx.beginPath();ctx.ellipse(x+12,y+11,5*r,8*r,0,0,7);ctx.fill();
        ctx.fillStyle='#ff9999';ctx.fillRect(x+12-3*r,y+11+4*r,6*r,2*r);
      }
    });
    for(const [x,y,dir,coat] of (sofa?[[43,581,-1,'#ffd8a2'],[272,594,1,'#84766a']]:[[12,532,-1,'#ffe1ae'],[281,528,1,'#84766a']])){
      const swing=Math.sin(t*(near?5:2.3)+dir)*(near?9:5);
      ctx.lineCap='round';
      for(const [width,color] of [[12,'#674533'],[9,coat]]){
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y+2);
        ctx.quadraticCurveTo(x+dir*5,y-5,x+swing,y-10);ctx.stroke();
      }
    }
    ctx.restore();
  }

  function hug(ctx,w,ground){
    const left=w.hugUntil-w.elapsed;
    if(left<=0 || w.location!=='home') return;
    ctx.save();ctx.translate(Math.round(w.player.x),Math.round(ground+w.player.jumpY));
    const rise=quiet.matches?1:Math.min(1,(1.9-left)*3,left*4);
    ctx.translate(0,-110-10*rise);ctx.scale(.64,.64);
    ctx.lineWidth=3;ctx.strokeStyle='#275876';ctx.stroke(heart);ctx.fillStyle='#91ddff';ctx.fill(heart);
    ctx.fillStyle='white';ctx.fillRect(-9,-10,4,4);ctx.restore();
  }
  return {glass,kittens,hug};
})();