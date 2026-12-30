(() => {
  const css=getComputedStyle(document.documentElement),token=n=>css.getPropertyValue('--'+n).trim();
  const paper=token('paper'),ink=token('ink'),face=token('font');
  const {sin,cos,min,max,round,floor,PI,exp}=Math;
  const clamp=x=>min(1,max(0,x));
  function fit(canvas){
    const {width:w,height:h}=canvas.getBoundingClientRect(),d=min(2,devicePixelRatio);
    canvas.width=round(w*d);canvas.height=round(h*d);
    const g=canvas.getContext('2d');g.scale(d,d);
    return {w,h,g};
  }
  const foot=document.querySelector('footer'),canvas=foot.querySelector('.signature');
  const dark=foot.classList.contains('dark'),pulses=[];
  const dialog=document.querySelector('dialog'),media=matchMedia('(prefers-reduced-motion:reduce)');
  let w,h,g,visible=false,dirty=true,raf,last=0,seconds=0,targetX=.5,targetY=.5,x=.5,y=.5,over=0,force=0;
  // A continuous two-sided typeset strip. Two passes separate the back
  // and front of the loop at the crossing, with no layers over the links.
  const strip=document.createElement('canvas');
  function ribbonType(){
    const c=strip.getContext('2d');
    // Invert the strip and its depth shading only on the home page.
    strip.width=640;strip.height=176;c.fillStyle=dark?paper:ink;c.fillRect(0,0,640,176);
    c.fillStyle=dark?ink:paper;c.textAlign='left';c.textBaseline='alphabetic';
    c.font='500 148px '+face;c.letterSpacing='-8px';
    c.fillText('Qeepl',14,126);
    for(let j=0;j<14;j++)for(let i=0;i<25;i++){
      c.globalAlpha=clamp((i/25)*1.16+sin(j*.6+i*.14)*.3);
      const sz=i>15?8:5;c.fillRect(382+i*10,18+j*10,sz,sz);
    }
  }
  function loop(t){
    // Match the original 1512 x 544.32 stage at every size.
    const rx=.442*w, ry=rx*(.29*.36/.442), band=rx*(.263*.36/.442);
    const shift=(x-.5)*.21*force+.052*sin(t*.63),bend=.08*cos(t*.77)+(y-.5)*.25*force;
    const width=2*rx,back=dark?ink:paper;
    while(pulses.length&&t-pulses[0].time>1.45)pulses.shift();
    g.save();g.translate(w/2,h/2);
    for(let layer=0;layer<2;layer++){
      const direction=layer?1:-1;
      for(let i=0;i<width;i++){
        const a=i/rx-1,theta=Math.acos(a);
        const z=Math.sqrt(max(0,1-a*a)),depth=direction*z;
        let py=direction*ry*sin(2*theta)+ry*(shift+(.45*bend)*depth)*a;
        // Each click sends its own damped crest along both runs of the ribbon.
        for(const pulse of pulses){
          const age=t-pulse.time,distance=Math.abs(a-pulse.x);
          const u=age-distance*.48;
          if(u>0&&u<.49)py+=band*.19*sin(PI*4*u)*sin(PI*2*u)*(1-age/1.45);
        }
        const thick=band*(1+.23*depth+.14*cos(theta*4+t*.33));
        const ux=i-rx,uy=py-thick/2;
        const phase=4*(layer?1-theta/PI:1+theta/PI)-t*.106+.16*x;
        const u=phase-floor(phase);
        const shade=.12+.4*(1-z)**2+(direction<0?.34*z:0)+.08*sin(4*theta+1);
        g.drawImage(strip,u*(strip.width-3),0,2,strip.height,ux,uy,1.55,thick);
        g.fillStyle=back;g.globalAlpha=shade;
        g.fillRect(ux,uy,1.55,thick);g.globalAlpha=1;
      }
    }
    g.restore();
  }
  function draw(now){
    raf=0;
    if(!visible||document.hidden||dialog?.open)return;
    if(dirty){
      ({w,h,g}=fit(canvas));if(!w||!h)return;
      ribbonType();
      dirty=false;
    }
    const dt=last?min(.07,(now-last)/1000):0;
    last=now;
    const follow=1-exp(-9*dt);
    seconds+=dt;
    x+=(targetX-x)*follow;y+=(targetY-y)*follow;force+=(over-force)*follow;
    g.clearRect(0,0,w,h);loop(seconds);
    if(!media.matches)raf=requestAnimationFrame(draw);
  }
  function wake(){
    if(!visible||document.hidden||dialog?.open){cancelAnimationFrame(raf);raf=last=0;return}
    if(!raf)raf=requestAnimationFrame(draw);
  }
  function resize(){dirty=true;wake()}
  foot.addEventListener('pointermove',e=>{
    const b=canvas.getBoundingClientRect();
    targetX=clamp((e.clientX-b.left)/b.width);targetY=clamp((e.clientY-b.top)/b.height);over=1;
  });
  if(dark)canvas.addEventListener('click',event=>{
    if(media.matches)return;
    const box=canvas.getBoundingClientRect();
    pulses.push({x:((event.clientX-box.left)/box.width-.5)/.442,time:seconds});
    wake();
  });
  foot.onpointerleave=()=>{targetX=targetY=.5;over=0};
  foot.onpointercancel=foot.onpointerleave;
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(canvas);
  new ResizeObserver(resize).observe(canvas);document.fonts.ready.then(resize);
  document.addEventListener('visibilitychange',wake);
  media.addEventListener('change',wake);
  if(dialog)new MutationObserver(wake).observe(dialog,{attributes:true,attributeFilter:['open']});
})();
