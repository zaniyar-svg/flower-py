(() => {
  const canvas = document.getElementById('art');
  const ctx = canvas.getContext('2d', { alpha: true });
  const pauseBtn = document.getElementById('pause');
  const pauseIcon = document.getElementById('pauseIcon');
  const fpsEl = document.getElementById('fps');
  let w=0,h=0,dpr=1,paused=false,last=0,frame=0,pointer={x:0,y:0,down:false},sparks=[];
  const rand=(a,b)=>a+Math.random()*(b-a);
  function resize(){
    dpr=Math.min(devicePixelRatio||1,2);w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  new ResizeObserver(resize).observe(canvas); resize();

  function glow(x,y,r,color,alpha=1){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,`rgba(${color},${alpha})`);g.addColorStop(1,`rgba(${color},0)`);
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  function curve(points){ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);ctx.bezierCurveTo(...points[1],...points[2],...points[3]);}
  function leaf(x,y,dx,dy,width,phase){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
    const len=Math.hypot(dx,dy),sway=Math.sin(phase+len)*4;
    const grad=ctx.createLinearGradient(0,-width,0,width);
    grad.addColorStop(0,'#d9f1b9');grad.addColorStop(.25,'#8cc47e');grad.addColorStop(.65,'#315b3b');grad.addColorStop(1,'#142d21');
    ctx.fillStyle=grad;ctx.shadowColor='#a9ef9a';ctx.shadowBlur=12;
    ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(len*.24,-width+sway,len*.72,-width*.95,len,0);ctx.bezierCurveTo(len*.68,width*.62,len*.22,width*.55,0,0);ctx.fill();
    ctx.shadowBlur=0;ctx.strokeStyle='rgba(226,255,204,.62)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.48,sway*.2,len,0);ctx.stroke();
    for(let i=1;i<7;i++){let t=i/8;ctx.strokeStyle='rgba(205,245,184,.2)';ctx.lineWidth=.55;ctx.beginPath();ctx.moveTo(len*t,sway*t*.2);ctx.lineTo(len*t*.75,-width*.5*(1-t));ctx.moveTo(len*t,sway*t*.2);ctx.lineTo(len*t*.75,width*.35*(1-t));ctx.stroke()}
    ctx.restore();
  }
  function stem(x0,y0,x1,y1,width=3){
    ctx.lineCap='round';ctx.lineWidth=width;ctx.strokeStyle='#456c42';ctx.shadowColor='#a6d78a';ctx.shadowBlur=8;
    ctx.beginPath();ctx.moveTo(x0,y0);ctx.bezierCurveTo(x0-12,y0+(y1-y0)*.35,x1+12,y0+(y1-y0)*.72,x1,y1);ctx.stroke();ctx.shadowBlur=0;
    ctx.strokeStyle='rgba(215,245,174,.55)';ctx.lineWidth=.8;ctx.stroke();
  }
  function petal(cx,cy,angle,len,width,phase,index){
    ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);
    const wave=Math.sin(phase+index*1.7)*.035;
    const grad=ctx.createLinearGradient(0,-width,0,width);
    grad.addColorStop(0,'#fff0f7');grad.addColorStop(.16,'#f8a9cc');grad.addColorStop(.48,index%2?'#e94f96':'#f278ad');grad.addColorStop(.78,'#c82f78');grad.addColorStop(1,'#7e174d');
    ctx.shadowColor='#ff72b2';ctx.shadowBlur=22;
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.bezierCurveTo(len*.18,-width*.7,len*.68,-width*(1.16+wave),len,0);
    ctx.bezierCurveTo(len*.7,width*(1.05+wave),len*.18,width*.72,0,0);
    ctx.closePath();ctx.fillStyle=grad;ctx.fill();
    ctx.shadowBlur=0;
    ctx.strokeStyle='rgba(255,224,239,.65)';ctx.lineWidth=1.2;ctx.stroke();
    ctx.strokeStyle='rgba(255,220,237,.38)';ctx.lineWidth=.8;
    for(let j=-2;j<=2;j++){
      ctx.beginPath();ctx.moveTo(5,j*2);ctx.quadraticCurveTo(len*.5,j*width*.28,len*.94,0);ctx.stroke();
    }
    ctx.restore();
  }
  function lily(cx,cy,scale,phase,tilt=0){
    ctx.save();ctx.translate(cx,cy);ctx.rotate(tilt);ctx.scale(scale,scale);
    glow(0,0,180,'255,83,157',.16);
    // rear petals, then broad foreground petals
    for(let i=0;i<6;i++)petal(0,0,-Math.PI/2+i*Math.PI/3,106+(i%3)*7,35+(i%2)*5,phase,i);
    for(let i=0;i<3;i++)petal(0,0,-Math.PI/2+i*2*Math.PI/3+.22,112,47,phase+1,i+7);
    // flower throat
    const throat=ctx.createRadialGradient(0,0,2,0,0,35);throat.addColorStop(0,'#fff5df');throat.addColorStop(.3,'#f7a2c0');throat.addColorStop(1,'rgba(196,35,100,0)');
    ctx.fillStyle=throat;ctx.beginPath();ctx.arc(0,0,36,0,Math.PI*2);ctx.fill();
    // stamens
    for(let i=0;i<6;i++){
      let a=-Math.PI/2+i*Math.PI/3, ex=Math.cos(a)*rand(42,61),ey=Math.sin(a)*rand(42,61)-12;
      ctx.strokeStyle='#fff0d4';ctx.lineWidth=2.2;ctx.shadowColor='#ffd4b2';ctx.shadowBlur=9;
      ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(ex*.4,ey*.4,ex,ey);ctx.stroke();
      ctx.shadowBlur=8;ctx.fillStyle=i%2?'#e7a05a':'#8c3150';ctx.beginPath();ctx.ellipse(ex,ey,5,11,a,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(255,208,147,.8)';ctx.beginPath();ctx.arc(ex-1,ey-3,2,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  function bud(x,y,phase){
    ctx.save();ctx.translate(x,y);ctx.rotate(-.35+Math.sin(phase)*.025);
    const g=ctx.createLinearGradient(-18,0,18,0);g.addColorStop(0,'#7e204e');g.addColorStop(.4,'#f08ab3');g.addColorStop(.72,'#d84a87');g.addColorStop(1,'#5d173e');
    ctx.fillStyle=g;ctx.shadowColor='#f06da8';ctx.shadowBlur=20;ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-28,-24,-19,-93,0,-116);ctx.bezierCurveTo(30,-88,31,-25,0,0);ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle='rgba(255,219,235,.6)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,-4);ctx.quadraticCurveTo(5,-65,0,-112);ctx.stroke();ctx.restore();
  }
  function background(t){
    ctx.clearRect(0,0,w,h);
    const cx=w*.57,cy=h*.55;
    glow(cx,cy,Math.max(w,h)*.54,'104,23,58',.28);
    for(let i=0;i<9;i++){
      let x=w*(.1+i*.11)+Math.sin(t*.00018+i)*30,y=h*(.28+(i%4)*.16)+Math.cos(t*.00015+i)*38;
      glow(x,y,80+i%3*35,'176,65,111',.025);
    }
  }
  function draw(t){
    const phase=t*.0007,base=Math.min(w/430,h/700),cx=w*.58,ground=h*.88;
    background(t);
    // floating mist strands
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let i=0;i<7;i++){
      const y=h*(.47+i*.065)+Math.sin(phase+i)*16;
      ctx.beginPath();ctx.moveTo(-20,y);
      ctx.bezierCurveTo(w*.25,y-45+Math.sin(phase*1.4+i)*24,w*.62,y+35,w+20,y-22);
      ctx.strokeStyle=`rgba(226,105,151,${.025+i*.004})`;ctx.lineWidth=18+i*4;ctx.shadowColor='#ee6caa';ctx.shadowBlur=25;ctx.stroke();
    }ctx.restore();
    // stems and foliage
    stem(cx-15,h*.60,cx-4,ground,4*base);
    stem(cx-112,h*.69,cx-4,ground,3.5*base);
    stem(cx+78,h*.68,cx-4,ground,3*base);
    leaf(cx-25,h*.71,135*base,-100*base,28*base,phase);
    leaf(cx-18,h*.76,-145*base,-60*base,25*base,phase+2);
    leaf(cx-10,h*.80,110*base,-95*base,23*base,phase+3);
    leaf(cx-45,h*.84,-105*base,-40*base,22*base,phase+4);
    // flowers
    const s=base*.92;
    lily(cx-8,h*.40,Math.max(.65,s),phase,.05);
    lily(cx-140*base,h*.57,Math.max(.52,s*.78),phase+1,-.18);
    // bud and branch
    bud(cx+105*base,h*.67,phase);
    // drifting glowing particles
    for(let i=0;i<85;i++){
      const x=(i*97.13+Math.sin(phase+i*2)*32)%w;
      const y=(h*.2+(i*173.7+Math.cos(phase*1.2+i)*35)%(h*.67));
      const a=.15+.35*(.5+.5*Math.sin(phase*2+i));
      glow(x,y,3+(i%4)*1.4,'255,197,224',a);
    }
    // interaction sparkles
    sparks=sparks.filter(s=>t-s.t<1100);
    sparks.forEach(s=>{
      const age=(t-s.t)/1100,alpha=1-age;
      glow(s.x,s.y,24*(1-age)+4,'255,127,190',alpha*.7);
      ctx.save();ctx.translate(s.x,s.y);ctx.rotate(age*1.4);ctx.strokeStyle=`rgba(255,242,249,${alpha})`;ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(8,0);ctx.moveTo(0,-8);ctx.lineTo(0,8);ctx.stroke();ctx.restore();
    });
    // soft ambient glow
    glow(cx-10,h*.46,Math.min(w,h)*.3,'255,75,150',.075);
  }
  function loop(t){
    if(!paused){draw(t);frame++;if(frame%30===0)fpsEl.textContent='LIVE';}
    last=t;requestAnimationFrame(loop);
  }
  pauseBtn.addEventListener('click',()=>{paused=!paused;pauseIcon.textContent=paused?'▶':'Ⅱ';pauseBtn.setAttribute('aria-label',paused?'Resume animation':'Pause animation');});
  canvas.addEventListener('pointerdown',e=>{pointer.down=true;const r=canvas.getBoundingClientRect();sparks.push({x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()})});
  canvas.addEventListener('pointerup',()=>pointer.down=false);
  document.getElementById('save').addEventListener('click',()=>{
    const out=document.createElement('canvas');out.width=canvas.width;out.height=canvas.height;
    const c=out.getContext('2d');c.fillStyle='#040203';c.fillRect(0,0,out.width,out.height);c.drawImage(canvas,0,0);
    const a=document.createElement('a');a.download='glowing-lilies.png';a.href=out.toDataURL('image/png');a.click();
  });
  document.getElementById('full').addEventListener('click',()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.()});
  requestAnimationFrame(loop);
})();