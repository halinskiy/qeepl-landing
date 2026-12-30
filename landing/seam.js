// Keep each transition's pattern independent of how many precede it.
(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const style=getComputedStyle(document.documentElement);
  const token=k=>style.getPropertyValue('--'+k).trim();
  const fontFace=token('font'), ink=token('ink'), paper=token('paper'), night=token('night');
  const {sin,cos,abs,min,max,floor,round}=Math;
  const clamp=v=>min(1,max(0,v));
  function rand(x,y=0){let t=sin(x*127.1+y*311.7+17.3)*43758.5453;return t-floor(t)}

  function paint(canvas){
    const g=canvas.getContext('2d'), {width:w,height:h}=canvas.getBoundingClientRect();
    const dpr=min(devicePixelRatio,2);
    if(!w||!h)return;
    if(canvas.width!==round(w*dpr)||canvas.height!==round(h*dpr)){
      canvas.width=round(w*dpr);canvas.height=round(h*dpr);
    }
    g.setTransform(dpr,0,0,dpr,0,0);
    const index=Number(canvas.dataset.pattern);
    const divider=index===0;
    const half=canvas.classList.contains('half'), reversed=half||canvas.classList.contains('reverse');
    const bg=half?ink:night;
    const top=reversed?bg:paper,bottom=reversed?paper:bg;
    const progression=reduced.matches?.5:clamp((innerHeight-canvas.getBoundingClientRect().top)/(innerHeight+h));
    const cw=9,ch=14,mid=round(h/2/ch);
    const words='  QEEPL   .    ZSH   /  CODEX     >_    CLAUDE CODE    .    TASKS    QEEPL   /   CANVAS     ./   TERMINAL     NOTES    ';
    g.globalAlpha=1;g.fillStyle=top;g.fillRect(0,0,w,h);
    g.font='400 12px '+fontFace;g.textBaseline='middle';g.textAlign='center';
    for(let i=0;i<w/cw;i++){
      const k=floor(i/6),jitter=rand(k,index),p=i*.064+index*2.48+progression*1.5;
      const crest=mid+round((half?.65:1.25)*(sin(p)+.75*cos(p*1.9)+1.2*(jitter-.5)+.8*(rand(floor(i/2),index)-.5)));
      const x=i*cw;
      g.globalAlpha=1;g.fillStyle=bottom;g.fillRect(x,crest*ch,cw+1,h);
      if(divider&&x<=w/2&&x+cw>w/2){
        g.fillStyle=token('line');g.fillRect(floor(w/2),0,1,crest*ch);
      }
      for(let d=-6;d<=5;d++){
        const y=(crest+d)*ch,dist=abs(d+.5);
        if(y<0||y+ch>h)continue;
        const inverted=dist<2&&rand(i+4,d)<.1;
        let a=(d>=0)!==inverted;
        if(inverted){g.globalAlpha=1;g.fillStyle=a?bottom:top;g.fillRect(x,y,cw,ch)}
        const skip=rand(floor(i/3),d+12+index);
        if(dist>1&&skip<(1-1.65/(dist+.8)))continue;
        const c=words[(i+(d+7)*27+index*6)%words.length];
        if(c===' '||rand(i,d)<(dist-.5)*.13)continue;
        g.fillStyle=a?top:bottom;
        g.globalAlpha=clamp(1.2-dist*.17)*(.5+.5*rand(i,d+5));
        const baseline=y+7+(dist>2?(progression-.5)*dist*4:0);
        if(x+cw<=w&&baseline>=9&&baseline<=h-9)g.fillText(c,x+cw/2,baseline,cw);
      }
    }
    g.globalAlpha=1;
  }

  const shown=new Set();
  const visible=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting){shown.add(target);paint(target)}
      else shown.delete(target);
    }
  });
  const resize=new ResizeObserver(entries=>entries.forEach(e=>paint(e.target)));
  const seams=document.querySelectorAll('.seam');
  seams.forEach(canvas=>{resize.observe(canvas);visible.observe(canvas)});
  document.fonts.ready.then(()=>seams.forEach(paint));
  reduced.addEventListener('change',()=>seams.forEach(paint));
  let pending=false;
  addEventListener('scroll',()=>{
    if(pending||document.hidden||reduced.matches||!shown.size)return;
    pending=true;
    requestAnimationFrame(()=>{pending=false;shown.forEach(paint)});
  },{passive:true});
})();
