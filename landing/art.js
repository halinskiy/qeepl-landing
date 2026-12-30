(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const style=getComputedStyle(document.documentElement);
  const token=k=>style.getPropertyValue('--'+k).trim();
  const fontFace=token('font'), ink=token('ink'), paper=token('paper'), night=token('night');
  const tau=Math.PI*2, {sin,cos,sqrt,abs,min,max,floor,round}=Math;
  const clamp=v=>min(1,max(0,v));
  function smooth(v){const u=clamp(v);return u*u*(3-2*u)}
  function rand(x,y=0){let t=sin(x*127.1+y*311.7+17.3)*43758.5453;return t-floor(t)}
  const timeStep=parseFloat(token('frame'));
  let raf,previous=0,seconds=0;
  const dialog=document.querySelector('dialog');
  const scenes=[];
  function scene(canvas,paint,loop=false){
    const ctx=canvas.getContext('2d');
    const s={canvas,ctx,paint,loop,shown:false,dpr:1,w:0,h:0,t:0};
    scenes.push(s);
    function resize(){
      let {width:w,height:h}=canvas.getBoundingClientRect();
      if(canvas.id==='outro'){
        s.spill=(h-canvas.parentElement.getBoundingClientRect().height)/2;
        s.disc=canvas.nextElementSibling.offsetWidth/2;
      }
      s.dpr=min(devicePixelRatio,2);s.w=w;s.h=h;
      canvas.width=round(w*s.dpr);canvas.height=round(h*s.dpr);
      ctx.setTransform(s.dpr,0,0,s.dpr,0,0);
      if(w&&h)paint(s);
    }
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([e])=>{
      s.shown=e.isIntersecting;
      if(s.shown&&!loop)paint(s);
      animate();
    }).observe(canvas);
    resize();return s;
  }
  function animate(){
    cancelAnimationFrame(raf);
    if(!document.getElementById("intro").hidden||document.hidden||reduced.matches||dialog.open||!scenes.some(playing))return;
    raf=requestAnimationFrame(tick);
  }
  function playing(s){return s.shown&&s.loop&&(s.canvas!==ring||(!frozen&&view.p<.94))}
  function tick(now){
    const resting=heroScene.shown&&view.p===0&&pressedAt===null&&releaseAt===null&&!waves.length&&!pointer.over&&pointer.strength<.002;
    if(now-previous>=(resting?1000/30:timeStep)-1){
      seconds+=min(50,now-previous)/1000;previous=now;
      for(const s of scenes)if(playing(s)){s.t=seconds;s.paint(s)}
    }
    raf=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',animate);
  reduced.addEventListener('change',animate);
  new MutationObserver(animate).observe(dialog,{attributes:true,attributeFilter:['open']});

  new MutationObserver(animate).observe(document.getElementById('intro'),{attributes:true,attributeFilter:['hidden']});
  const ring=document.querySelector('#ring'), hold=document.querySelector('.hold');
  const phrases=['EVERY AGENT IN SIGHT / ', 'CLAUDE CODE / CODEX / ZSH / ', 'EVERY AGENT IN SIGHT / ', 'TERMINALS AND NOTES / ONE CANVAS / '];
  const advances={},glyphs=[...new Set(phrases.join(''))], atlas=document.createElement('canvas');
  const cell=52;
  let reach=Math.SQRT1_2;
  function typeset(){
    atlas.width=glyphs.length*cell;atlas.height=cell;
    const g=atlas.getContext('2d');
    g.font='500 36px '+fontFace;g.textAlign='center';g.textBaseline='middle';g.fillStyle=paper;
    let extent=0;
    glyphs.forEach((letter,i)=>{
      g.fillText(letter,(i+.5)*cell,cell*.51);
      const m=g.measureText(letter);
      advances[letter]=m.width/36+.06;
      const x=max(m.actualBoundingBoxLeft,m.actualBoundingBoxRight);
      const y=max(m.actualBoundingBoxAscent,m.actualBoundingBoxDescent)+cell*.01;
      extent=max(extent,Math.hypot(x,y));
    });
    if(extent)reach=(extent+2)/cell;
  }
  typeset();
  const orbit=ring.parentElement;
  // One reversible scroll position for the two overlapping sections.
  const reel=document.querySelector('.reel'), heroPanel=document.querySelector('.hero');
  const estimate=document.querySelector('.estimate'), inventory=estimate.firstElementChild;
  const ledger=inventory.querySelector('.ledger'), digits=inventory.querySelector('.digits');
  const copy=heroPanel.querySelector('.intro-copy');
  const showAll=inventory.querySelector('.show-all');
  const compact=matchMedia('(max-width:760px)'), dive=matchMedia('(min-height:540px) and (prefers-reduced-motion:no-preference)');
  const total=Number(digits.textContent);
  const tape=document.createElement('span');
  for(let i=0;i<=total;i++){
    const number=document.createElement('i');
    number.textContent=String(i).padStart(2,'0');tape.append(number);
  }
  digits.replaceChildren(tape);
  tape.style.setProperty("--steps",total);
  const view={p:0,left:0,top:0,radius:0,zoom:1};
  let fromX=0,fromY=0,screenHeight=0,screenWidth=0,ledgerTravel=0,origin=0;
  function measure(){
    origin=reel.getBoundingClientRect().top+scrollY;
    screenHeight=heroPanel.offsetHeight;screenWidth=heroPanel.clientWidth;
    fromX=compact.matches?0:screenWidth/2;
    fromY=compact.matches?copy.offsetHeight:0;
    ledgerTravel=compact.matches?48:screenHeight*.72;
    seekScene(true);
  }
  function seekScene(force=false){
    const linked=dive.matches;
    const p=linked?min(1.4,max(0,(scrollY-origin)/(screenHeight*2))):0;
    if(!force&&p===view.p)return;
    const prev=view.p;
    const sweep=smooth((p-.02)/.28),fade=1-clamp(sweep*1.5);
    const reveal=clamp((p-.40)/.54),full=p>=.94;
    const left=linked?fromX*(1-sweep):0,top=linked?fromY*(1-sweep):0;
    const radius=(Math.hypot(screenWidth,screenHeight)/2+1)*reveal**1.6;
    view.p=p;view.left=left;view.top=top;view.radius=radius;
    view.zoom=linked?Math.exp(1.36*p+.29*p*p+.2*p**4):1;
    if(force||p<=.4||prev<=.4){
      orbit.style.clipPath=linked?'inset('+top+'px 0 0 '+left+'px)':'';
      const shift=compact.matches?'translateY('+(-48*sweep)+'px)':'translateX('+(-96*sweep)+'px)';
      copy.style.opacity=fade;
      copy.style.transform=linked?shift:'';
      if(copy.inert!==!fade)copy.inert=!fade;
      const controls=1-smooth((p-.30)/.1);
      hold.style.transform='translateX('+left/2+'px)';
      hold.style.setProperty('--hint',controls);
      if(orbit.inert!==!controls)orbit.inert=!controls;
    }
    if(force||p>=.4||prev>=.4){
      estimate.style.clipPath=linked&&!full?'circle('+radius+'px at 50% '+screenHeight/2+'px)':'none';
      inventory.style.transform=linked&&!full?'scale('+(.5+.5*smooth(reveal))+')':'';
      if(force||full||prev>=.94){
        const rise=linked?smooth((p-.94)/(compact.matches?.27:.46)):1;
        ledger.style.transform='translateY('+ledgerTravel*(1-rise)+'px)';
      }
      if(force||(p>=.83)!==(prev>=.83)){
        tape.style.transform='translateY('+(!linked||p>=.83?-total:0)+'em)';
      }
      const index=linked&&p<.86?-1:0;
      if(showAll.tabIndex!==index)showAll.tabIndex=index;
    }
    if(force||full!==(prev>=.94)){
      if(!full&&heroScene.w)inkField(heroScene);
      animate();
    }
  }

  // The unexpanded panel determines the type scale. Scrolling the reel
  // projects the same cells, including the dots, into the wider aperture.
  const mono=token('mono'),white=token('white');
  const line='QEEPL TERMINALS AND NOTES ';
  const alphabet=[...new Set(line)],letters=document.createElement('canvas');
  const tile=48,em=32;
  const sample=new URLSearchParams(location.search);
  const frozen=sample.get('debug')==='rings';
  const pointer={x:0,y:0,tx:0,ty:0,over:0,strength:0};
  const waves=[];
  let rows=[],scale=1,field=1,pressedAt=null,releaseAt=null,lastTime=0,launches=0;
  let width=0,height=0;
  const bell=x=>Math.exp(-4*x*x);
  const front=t=>1.6*smooth(t/1.8);

  function arrange(w,h) {
    width=w;height=h;
    const diagonal=Math.hypot(w,h);
    scale=max(.75,diagonal/1175);
    field=max(w/2,diagonal/3.2);
    letters.width=tile*alphabet.length;letters.height=tile;
    const c=letters.getContext('2d');
    c.font='400 '+em+'px '+mono;
    c.fillStyle=white;c.textAlign='center';
    const metrics=c.measureText('H'),cap=metrics.actualBoundingBoxAscent;
    alphabet.forEach((ch,i)=>c.fillText(ch,tile*(i+.5),(tile+cap)/2));
    const previous=rows;
    rows=[];
    for(let j=0;j<30;j++){
      const r=(27+21.55*j)*scale;
      const size=(7+.0135*r/scale)*scale*em/cap;
      const count=round(tau*r/(size*metrics.width/em));
      const phase=rand(j,11)*tau;
      const speed=(.019+.041*rand(j,8))*(rand(j,4)<.5?1:-1);
      const row={r,size,phase,speed,angle:previous[j]?.angle||0,charge:0,gather:0,cells:[]};
      // End the last fragment in a dot if the phrase wraps mid-word.
      const density=clamp(r/field/1.32);
      const gap=j%4===3&&j>4?.27:0;
      const fullness=clamp(.3+.7*density**1.6+(rand(j,2)-.5)*.29+(j<3?.19:0)-gap);
      const middle=1.67+.45*sin(j*.54)+1.56*(rand(j,12)-.5)+(j===0?-2:j===2?1.28:0);
      const start=floor(rand(j,17)*line.length),threshold=cos(Math.PI*fullness);
      for(let i=0;i<count;i++){
        const a=phase+i*tau/count;
        const arc=cos(a-middle)+.18*sin(4*a+j*.46)+.15*sin(6*a-j*.29);
        const key=j*1000+i;
        const solid=i<count-1&&arc>threshold+(rand(key,3)-.5)*.3&&rand(key,1)>.045;
        const glyph=solid?alphabet.indexOf(line[(start+i)%line.length]):-1;
        row.cells.push({x:sin(a),y:cos(a),key,glyph,noise:rand(key,9),jitter:rand(key,5)});
      }
      rows.push(row);
    }
    if(frozen)pose();
  }

  // The release front reaches each row at a different time. Integrate
  // angular velocity, never absolute phase, so the type resumes in place.
  function advance(t,dt) {
    const held=pressedAt!==null;
    const duration=held?t-pressedAt:0;
    const charge=clamp(duration/.9),gather=1-Math.exp(-duration/4);
    const gain=1-Math.exp(-14*dt),relax=Math.exp(-10*dt);
    const radius=releaseAt===null?Infinity:.425+front(t-releaseAt);
    for(const row of rows){
      if(held){
        row.charge+=(charge-row.charge)*gain;
        row.gather+=(gather-row.gather)*gain;
        if(charge===1&&row.charge>.995)row.charge=1;
      }else if(row.r/field<=radius){
        row.charge*=relax;row.gather*=relax;
        if(row.charge<.001)row.charge=row.gather=0;
      }
      row.angle+=row.speed*dt*(1-row.charge);
    }
    if(releaseAt!==null&&t-releaseAt>=1.8)releaseAt=null;
    pointer.x+=(pointer.tx-pointer.x)*gain;
    pointer.y+=(pointer.ty-pointer.y)*gain;
    pointer.strength+=(pointer.over-pointer.strength)*(1-Math.exp(-6*dt));
    while(waves.length&&t-waves[0].start>=1.8)waves.shift();
  }
  function pose() {
    const state=sample.get('state'),time=clamp(Number(sample.get('t'))/1.8)*1.8;
    const c=state==='release'?1:clamp(Number(sample.get('c')));
    pressedAt=releaseAt=null;lastTime=0;waves.length=0;
    for(const row of rows)row.angle=0;
    if(state==='hover'){
      pointer.x=Number(sample.get('x'))||view.left+width*.7;
      pointer.y=Number(sample.get('y'))||view.top+height*.42;
      pointer.strength=1;
    }
    if(state==='charge'||state==='release'){
      pressedAt=0;
      for(let i=1;i<=54*c;i++)advance(i/60,1/60);
      for(const row of rows)row.charge=c;
      lastTime=.9*c;
    }
    if(state==='click'||state==='release'){
      pressedAt=null;releaseAt=lastTime;
      waves.push({start:lastTime,seed:0});
      for(let i=1;i<=round(time*60);i++)advance(lastTime+i/60,1/60);
      lastTime+=time;
    }
    orbit.classList.toggle('pressed',pressedAt!==null);
  }

  function inkField(s) {
    if(view.p>=.94)return;
    const {ctx:g,w,h,dpr}=s,{left,top,zoom,radius}=view;
    const panelW=dive.matches?w-fromX:w,panelH=dive.matches?h-fromY:h;
    if(panelW<=0||panelH<=0)return;
    if(width!==panelW||height!==panelH)arrange(panelW,panelH);
    if(!frozen&&!reduced.matches){
      advance(s.t,min(.08,max(0,s.t-lastTime)));
      lastTime=s.t;
    }
    const t=lastTime,cx=(w+left)/2,cy=(h+top)/2;
    const maxR=Math.hypot(w-left,h-top)/2+40;
    const hover=pointer.strength>.002,spread=.35*field;
    const dotSize=zoom*max(1,1.34*scale);
    g.setTransform(dpr,0,0,dpr,0,0);
    g.fillStyle=ink;g.fillRect(0,0,w,h);g.fillStyle=white;
    for(const row of rows){
      const {charge,gather,r,angle}=row;
      let impulse=0,drop=0;
      for(const wave of waves){
        const u=(t-wave.start)/1.8;
        const pulse=bell((r/field-front(u*1.8))/.85)*smooth(u/.22)*smooth((1-u)/.22);
        impulse+=pulse;
        drop+=pulse*(.45+.14*rand(r,wave.seed));
      }
      impulse=clamp(impulse);
      const squeeze=1-.12*(.65*charge+.35*gather);
      const distance=zoom*r*(squeeze+.045*impulse);
      const glyphSize=zoom*row.size*squeeze*(1+.5*impulse)*tile/em;
      if(distance+glyphSize<radius||distance-glyphSize>maxR)continue;
      const opacity=.85+.15*clamp(r/field),ca=cos(angle),sa=sin(angle);
      for(const cell of row.cells){
        const c=cell.y*ca-cell.x*sa,sn=cell.x*ca+cell.y*sa;
        let x=cx+sn*distance,y=cy+c*distance;
        if(x<left-glyphSize||x>w+glyphSize||y<top-glyphSize||y>h+glyphSize)continue;
        const {key,glyph,noise,jitter}=cell;
        let dot=glyph<0||noise<drop;
        if(!dot&&hover){
          const dx=(x-pointer.x)/spread,dy=(y-pointer.y)/spread;
          dot=noise<2.5*pointer.strength*Math.exp(-4*(dx*dx+dy*dy));
        }
        if(charge){
          if(jitter<.18){
            const phase=t*tau*(34+21*noise)+key,amplitude=charge*.002*field*2;
            x+=sin(phase)*amplitude;y+=cos(phase)*amplitude;
          }
          if(!dot)dot=rand(key,floor(t*9))<.15*charge;
        }
        if(dot){
          g.globalAlpha=.25;
          g.setTransform(dpr,0,0,dpr,0,0);
          g.fillRect(x-dotSize/2,y-dotSize/2,dotSize,dotSize);
        }else if(alphabet[glyph]!==' '){
          // The glyph's local down vector is the outward radius.
          g.globalAlpha=opacity;
          g.setTransform(c*dpr,-sn*dpr,sn*dpr,c*dpr,x*dpr,y*dpr);
          g.drawImage(letters,glyph*tile,0,tile,tile,-glyphSize/2,-glyphSize/2,glyphSize,glyphSize);
        }
      }
    }
    g.globalAlpha=1;g.setTransform(dpr,0,0,dpr,0,0);
    if(frozen&&pointer.strength)caption(pointer.x,pointer.y);
  }
  const heroScene=scene(ring,inkField,true);
  function caption(x,y) {
    const label=hold.firstElementChild;
    const a=hold.getBoundingClientRect(),b=ring.getBoundingClientRect();
    orbit.classList.add('tracking');
    x=min(x+16,b.width-label.offsetWidth-8);
    y=min(y+16,b.height-label.offsetHeight-8);
    label.style.transform='translate('+round(x+b.x-a.x)+'px,'+round(y+b.y-a.y)+'px)';
  }
  function leave(){
    pointer.over=0;
    orbit.classList.remove('tracking');
    hold.firstElementChild.style.transform='';
  }
  function press() {
    if(reduced.matches||pressedAt!==null)return;
    pressedAt=heroScene.t;releaseAt=null;
    orbit.classList.add('pressed');
  }
  function release() {
    if(pressedAt===null)return;
    pressedAt=null;releaseAt=heroScene.t;
    waves.push({start:releaseAt,seed:launches++});
    orbit.classList.remove('pressed');
  }
  if(!frozen){
    if(matchMedia('(pointer:coarse)').matches)hold.firstElementChild.textContent='Tap & hold';
    orbit.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||reduced.matches)return;
      const b=ring.getBoundingClientRect();
      pointer.tx=e.clientX-b.left;pointer.ty=e.clientY-b.top;
      if(!pointer.over){pointer.x=pointer.tx;pointer.y=pointer.ty}
      pointer.over=1;
      caption(pointer.tx,pointer.ty);
    });
    orbit.addEventListener('pointerleave',leave);
    for(const el of [hold,ring]){
      el.onpointerdown=e=>{
        if(e.button!==0||!e.isPrimary||reduced.matches)return;
        el.setPointerCapture(e.pointerId);press();
      };
      el.onpointerup=el.onpointercancel=el.onlostpointercapture=release;
      el.oncontextmenu=e=>e.preventDefault();
    }
    hold.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();press()}};
    hold.onkeyup=hold.onblur=release;
    addEventListener('blur',release);
    reduced.addEventListener('change',()=>{
      release();leave();pointer.strength=0;waves.length=0;
      for(const row of rows)row.charge=row.gather=0;
      inkField(heroScene);
    });
  }
  // Fable's nine-ring zoom. Distribute complete repeats by measured
  // advances, so Geist closes each circle without a gap.
  const track=document.querySelector('.dive'),disc=track.querySelector('.dive__disc');
  let progress=0,open=1;
  function rings({ctx:g,w,h,t,dpr,spill,disc:radius}){
    const cx=w/2,cy=h/2,per=min(150,max(90,min(w,h-2*spill)*.2));
    const growth=1+3.4*tau/(.7*per),limit=Math.hypot(w,h)/2+60;
    const zoom=2.4+t*.09+progress*9;
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
    g.fillStyle=paper;
    function opacity(x,y,pad){
      const edge=min(x,w-x)-pad,dist=min(y,h-y)-pad;
      return smooth(edge/32)*smooth(dist/(spill+64));
    }
    for(let j=Math.ceil(-zoom);;j++){
      const r=30*growth**(zoom+j);
      if(r>limit)break;
      const dir=j%2?1:-1,rd=r*Math.sqrt(growth);
      if(rd<radius*open-2)continue;
      const line=phrases[(j%4+4)%4],n=max(1,round(per/line.length))*line.length;
      const len=[...line].reduce((sum,ch)=>sum+advances[ch],0);
      const fs=tau*r/(len*n/line.length),fade=clamp((fs-2.5)/3);
      g.setTransform(dpr,0,0,dpr,0,0);
      for(let i=0;i<120;i++){
        const a=rand(j,3)*tau-t*.02*dir+i*tau/120,x=cx+cos(a)*rd,y=cy+sin(a)*rd;
        g.globalAlpha=.22*fade*opacity(x,y,2);g.fillRect(x-.6,y-.6,1.2,1.2);
      }
      const scale=fs*cell/36,pad=scale*reach+1;
      const alpha=fade*smooth((r-radius*open-pad)/14);
      if(!alpha)continue;
      let a=rand(j,2)*tau+dir*(t*(.05+rand(j,1)*.07)+progress*.6);
      for(let i=0;i<n;i++){
        const ch=line[i%line.length],half=dir*advances[ch]*fs/(2*r),angle=a+half;a+=2*half;
        if(ch===' ')continue;
        const c=cos(angle),sn=sin(angle),x=cx+c*r,y=cy+sn*r;
        const edge=opacity(x,y,pad);
        if(!edge)continue;
        g.globalAlpha=alpha*edge;
        const k=dpr*dir;g.setTransform(-sn*k,c*k,-c*k,-sn*k,x*dpr,y*dpr);
        g.drawImage(atlas,glyphs.indexOf(ch)*cell,0,cell,cell,-scale/2,-scale/2,scale,scale);
      }
    }
    g.globalAlpha=1;g.setTransform(dpr,0,0,dpr,0,0);
  }
  const end=scene(document.querySelector('#outro'),rings,true);
  function zoomOut(){
    const box=track.getBoundingClientRect();
    progress=reduced.matches?1:clamp(-box.top/max(1,box.height-disc.parentElement.offsetHeight));
    open=smooth((progress-.28)/.5);
    disc.style.setProperty('--open',open);
    disc.inert=open<.5;
    if(end.shown&&(reduced.matches))rings(end);
  }
  zoomOut();new ResizeObserver(zoomOut).observe(track);
  addEventListener('scroll',zoomOut,{passive:true});
  reduced.addEventListener('change',zoomOut);
  measure();
  new ResizeObserver(measure).observe(heroPanel);
  new ResizeObserver(measure).observe(copy);
  dive.addEventListener('change',measure);
  addEventListener('scroll',()=>seekScene(),{passive:true});
  const seams=[...document.querySelectorAll('.seam')];
  seams.forEach((canvas,n)=>scene(canvas,({ctx:g,w,h})=>{
    // Preserve the original random patterns at the demo and download.
    const index=n===1?seams.length-1:n>1?n-1:n;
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
      if(!n&&x<=w/2&&x+cw>w/2){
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
  }));
  let pending=false;
  addEventListener('scroll',()=>{
    if(pending||document.hidden||reduced.matches||!scenes.some(s=>!s.loop&&s.shown))return;
    pending=true;requestAnimationFrame(()=>{
      pending=false;for(const s of scenes)if(!s.loop&&s.shown)s.paint(s);
    });
  },{passive:true});
  animate();
  document.fonts.ready.then(()=>{width=0;typeset();for(const s of scenes)if(s.w&&s.h)s.paint(s)});
})();
