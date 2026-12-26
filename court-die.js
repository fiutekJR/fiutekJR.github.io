// Двадцатигранник суда. Центральная грань смотрит на игрока в конце броска.
// Результат задан сюжетом, поэтому считаем вращение от конечной позы.
window.rollCourtDie = (() => {
  const points = [];
  const faces = [];
  // Два треугольника и их отражения через центр правильного икосаэдра.
  for (const [radius, z, offset] of [[.607062, .794654, 0], [.982247, .187592, 1]]) {
    for (let i = 0; i < 3; i++) {
      const angle = (2 * i + offset) * Math.PI / 3;
      points.push([radius * Math.sin(angle), -radius * Math.cos(angle), z]);
    }
  }
  points.push(...points.map(([x, y, z]) => [-x, -y, -z]));
  const opposite = i => (i + 6) % 12;
  for (const [a, b, c, value] of [
    [0,1,2,20], [3,1,0,2], [4,2,1,8], [5,0,2,14],
    [0,10,3,12], [0,5,10,6], [1,11,4,10], [1,3,11,18], [2,9,5,4], [2,4,9,16]
  ]) {
    faces.push([a,b,c,value], [opposite(a),opposite(c),opposite(b),21-value]);
  }

  // Пиксельные цифры остаются на своих гранях при любом наклоне.
  const digits = [
    [14,17,17,17,17,17,14], [4,12,4,4,4,4,14], [14,17,1,2,4,8,31],
    [30,1,1,14,1,1,30], [2,6,10,18,31,2,2], [31,16,16,30,1,1,30],
    [6,8,16,30,17,17,14], [31,1,2,4,8,8,8], [14,17,17,14,17,17,14],
    [14,17,17,15,1,2,12]
  ];
  const labels = Array.from({length:20}, (_, i) => {
    const path = new Path2D();
    const text = String(i + 1);
    const left = text.length === 2 ? -5.5 : -2.5;
    [...text].forEach((n, k) => digits[n].forEach((row, y) => {
      for (let x = 0; x < 5; x++) {
        if (row & (16 >> x)) path.rect(left + 6*k + x, y - 3.5, 1.03, 1.03);
      }
    }));
    return path;
  });
  const enamel = ['#184363','#15577a','#1a7695','#188da5','#1fa9b2','#3bc4bd','#6ce2cc','#a7f5d6'];

  function draw(ctx, turn, height) {
    ctx.clearRect(0, 0, 144, 156);
    const cx = Math.cos(turn*4.6), sx = Math.sin(turn*4.6);
    const cy = Math.cos(turn*13.7), sy = Math.sin(turn*13.7);
    const cz = Math.cos(turn*7.4), sz = Math.sin(turn*7.4);
    const vertices = points.map(([px,py,pz]) => {
      const y1 = py*cx - pz*sx, z1 = py*sx + pz*cx;
      const x1 = px*cy - z1*sy, z = px*sy + z1*cy;
      const x = x1*cz - y1*sz, y = x1*sz + y1*cz;
      const size = 197 / (3.45 - z);
      return {x: x*size, y: y*size, light: -.45*x - .56*y + .7*z};
    });

    ctx.save();
    ctx.translate(72, 143);
    ctx.fillStyle = '#87482d';
    ctx.globalAlpha = .26 - height * .008;
    ctx.beginPath();
    ctx.ellipse(0, 0, 41 - height*.64, 6, 0, 0, 2*Math.PI);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.translate(0, -Math.max(...vertices.map(v => v.y)) - height - 2);
    ctx.lineJoin = 'round';
    for (const [i,j,k,n] of faces) {
      const a=vertices[i], b=vertices[j], c=vertices[k];
      const area = (b.x-a.x)*(c.y-a.y) - (b.y-a.y)*(c.x-a.x);
      if (area <= 0) continue;
      const light = (a.light + b.light + c.light) / 2.384;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y);
      ctx.closePath();
      ctx.fillStyle = n === 20 ? '#197970' : enamel[Math.max(0, Math.round(light*7))];
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#172d46';
      ctx.stroke();
      ctx.clip();
      ctx.strokeStyle = 'rgba(184,255,225,.46)';
      ctx.lineWidth = 1.5;
      const mx = (a.x+b.x+c.x)/3, my = (a.y+b.y+c.y)/3;
      ctx.translate(mx, my);
      ctx.beginPath();
      for (const v of [a,b,c]) ctx.lineTo((v.x-mx)*.84, (v.y-my)*.84);
      ctx.closePath();
      ctx.stroke();
      if (area > 560) {
        const d = n === 20 ? 23 : 29;
        ctx.transform((b.x-c.x)/d, (b.y-c.y)/d, (b.x+c.x-2*a.x)/(d*Math.sqrt(3)),
          (b.y+c.y-2*a.y)/(d*Math.sqrt(3)), 0, -.2);
        ctx.fillStyle = '#12435e';
        ctx.translate(0, .48);
        ctx.fill(labels[n-1]);
        ctx.translate(0, -.48);
        ctx.fillStyle = n === 20 ? '#fff8c6' : '#dcfff4';
        ctx.fill(labels[n-1]);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  return function rollCourtDie(canvas, onBounce, onLand) {
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (ctx && window.devicePixelRatio > 1) {
      canvas.width = 288;
      canvas.height = 312;
      ctx.scale(2, 2);
    }
    if (!ctx || reduced.matches) {
      if (ctx) draw(ctx, 0, 0);
      else canvas.hidden = true;
      onLand();
      return null;
    }
    const contacts = [0, .35, .63, .82, .94, 1];
    const heights = [16, 11, 5, 2, .8];
    const start = performance.now();
    let frame, bounce = 0;
    function tick(now) {
      const t = reduced.matches ? 1 : Math.max(0, Math.min(1, (now-start)/1350));
      if (t >= 1) {
        draw(ctx, 0, 0);
        onLand();
        return;
      }
      if (t >= contacts[bounce+1]) {
        while (t >= contacts[bounce+1]) bounce++;
        onBounce(bounce-1);
      }
      const u = (t-contacts[bounce]) / (contacts[bounce+1]-contacts[bounce]);
      draw(ctx, Math.pow(1-t, 1.55), 4*u*(1-u)*heights[bounce]);
      frame = requestAnimationFrame(tick);
    }
    tick(start);
    return () => cancelAnimationFrame(frame);
  };
})();
