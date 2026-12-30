// All windows are Qeepl captures. The only live input is a local command selector.
(() => {
  const $=s=>document.querySelector(s),room=$('#how-it-works'),pin=$('.mac'),
    viewport=$('.viewport'),world=$('.world'),joint=$('.joint'),tether=$('.tether'),opening=$('.opening'),
    skip=$('.skip'),poll=$('.poll'),ask=$('[data-action=ask]'),
    form=$('.shell'),input=$('#command'),help=$('#help'),status=$('[role=status]'),
    reduce=matchMedia('(prefers-reduced-motion:reduce)'),style=getComputedStyle(document.documentElement);
  const questionLabel=ask.textContent;
  const css=k=>style.getPropertyValue('--'+k).trim();
  const nodes=new Map(), image=k=>'media/'+(/^z\d/.test(k)?'sleep/':'')+k+'.webp';
  const {min,max,round,hypot,abs}=Math;
  const clamp=(v,l=0,h=1)=>max(l,min(h,v)),lerp=(a,b,t)=>a+(b-a)*t;
  function ease(v,a,b){const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
  let W,H,fit,progress=0,active=false,manual=false,choice=0,timer,selected='',cam={x:0,y:0,z:1};
  let busy=false,frame=0,travel,shown=false;
  let otherTimer,otherDone=false;

  function playback(){
    const visible=shown&&active&&!still()&&!document.hidden&&!$('dialog').open;
    if(visible&&!otherDone&&!otherTimer){
      otherTimer=setTimeout(()=>{
        swap(nodes.get('coupon'),'finished','Discount codes. The new test passes.');
        otherDone=true;
      },parseFloat(css('work'))*1.6);
    }else if(!visible){
      clearTimeout(otherTimer);otherTimer=null;
    }
  }
  const still=()=>reduce.matches;
  // Cells are 760 x 520 with Qeepl's default 16 pt Window Gap between them.
  const GAP=16,PX=760+GAP,PY=520+GAP;
  const compact=()=>W<=760;
  function place(win,col,row){
    win.c=col;win.r=row;
    win.el.style.left=col*PX+'px';win.el.style.top=row*PY+'px';
  }
  function tile(key,col,row,label){
    let el=$('[data-id="'+key+'"]');
    if(!el){
      el=document.createElement('button');
      el.type='button';el.className='window';el.dataset.id=key;el.setAttribute('aria-label',label);
      const img=new Image(760,520);img.draggable=false;img.alt=label;img.src=image(key);
      el.append(img);world.append(el);
    }
    const win={el,key,col,row,img:el.firstElementChild};
    nodes.set(key,win);place(win,col,row);
    el.addEventListener('click',event=>{if(!event.detail&&!sleepers.includes(key))selected===key?overview():focus(key)});
    return win;
  }
  const main=tile('main',0,0),board=tile('board',1,0),shell=tile('shell',0,1);
  const rowHover=document.createElement('span');
  rowHover.className='row-hover';board.el.append(rowHover);
  function hoverRow(i){
    board.el.classList.toggle('hovering',i>=0);
    if(i>=0)board.el.style.setProperty('--row',i);
  }
  // 180 x 24 points of the prompt band, rendered with the app's 13 pt
  // monospaced font at 8x. Keep its origin in the window's coordinate space.
  const promptDetail=new Image(180,24);
  promptDetail.alt='';promptDetail.draggable=false;
  promptDetail.className='prompt-detail';
  promptDetail.src=image('prompt-8x');
  main.el.append(promptDetail);
  tile('tax',-1,0,'Tax calculation in Codex');
  tile('email',-1,1,'Order emails');
  tile('coupon',0,-1,'Discount codes');
  tile('checkout',1,1,'Mobile checkout');
  tile('tests',-1,-1,'Cart tests');
  tile('build',1,-1,'Storefront build');
  tile('search',-2,0,'Product search, asleep');
  tile('catalog',2,0,'Inventory, asleep');
  tile('refunds',0,-2,'Returns, asleep');
  tile('labels',0,2,'Shipping labels, asleep');
  tile('images',-2,1,'Product photos');
  tile('stores',2,-1,'Store pickup');
  // Rendered by Qeepl's own views (real-render kit): asleep at 1x, awake at 2x.
  const asleep=[["z00",-4,-3,"wishlist"],["z01",-3,-3,"reviews"],["z02",-2,-3,"prices, Codex"],["z03",-1,-3,"gift-cards"],["z04",0,-3,"shop · git"],["z05",1,-3,"search-index"],["z06",2,-3,"invoices"],["z07",3,-3,"newsletter"],["z08",4,-3,"payments"],["z09",-4,-2,"tax-eu, Codex"],["z10",-3,-2,"sitemap"],["z11",-2,-2,"shop · lint"],["z12",-1,-2,"admin"],["z13",1,-2,"auth"],["z14",2,-2,"webhooks"],["z15",3,-2,"banner"],["z16",4,-2,"returns-api, Codex"],["z17",-4,-1,"currency"],["z18",-3,-1,"shop · deploy"],["z19",-2,-1,"sizes"],["z20",3,-1,"stock-alerts"],["z21",4,-1,"image-cdn"],["z22",-4,0,"cache"],["z23",-3,0,"rate-limit, Codex"],["z24",3,0,"i18n"],["z25",4,0,"logs"],["z26",-4,1,"a11y"],["z27",-3,1,"history"],["z28",2,1,"seo"],["z29",3,1,"migrations"],["z30",4,1,"analytics, Codex"],["z31",-4,2,"backups"],["z32",-3,2,"db"],["z33",-2,2,"errors"],["z34",-1,2,"onboarding"],["z35",1,2,"bundles"],["z36",2,2,"subscriptions"],["z37",3,2,"warehouse, Codex"],["z38",4,2,"loyalty"],["z39",-4,3,"load-test"],["z40",-3,3,"zones"],["z41",-2,3,"feed"],["z42",-1,3,"support"],["z43",0,3,"chat"],["z44",1,3,"coupons-api, Codex"],["z45",2,3,"docs"],["z46",3,3,"shop · tests"],["z47",4,3,"changelog"]];
  for(const [key,col,row,label] of asleep){const w=tile(key,col,row,label+', asleep');w.el.tabIndex=-1}
  const grid={c0:-4,c1:4,r0:-3,r1:3};
  function connect(){
    joint.hidden=tether.hidden=board.c!==main.c+1||board.r!==main.r;
    joint.style.left=main.c*PX+760+GAP/2-17+'px';joint.style.top=main.r*PY+243+'px';
    tether.style.left=main.c*PX+756+'px';tether.style.top=main.r*PY+28+'px';
  }
  connect();
  // The picture pasted into the Mobile checkout prompt. Appended last: $('dialog') stays the video.
  const picture=document.createElement('dialog');
  picture.className='ws-picture';
  picture.innerHTML='<img src="media/ws/checkout-mobile.webp" width="1170" height="2532" loading="lazy" alt="Mobile checkout. The Place order button sits against the bottom edge.">';
  const photo=picture.firstElementChild;
  picture.onclick=()=>hidePicture();
  picture.oncancel=e=>{e.preventDefault();hidePicture()};
  document.body.append(picture);
  // The thumbnail under the prompt in window points; it shows the middle of the picture.
  const thumb=[20,56,142,143];
  let trip=null;
  function thumbFrame(){
    const b=nodes.get('checkout').el.getBoundingClientRect(),k=b.width/760,end=picture.getBoundingClientRect();
    const s=thumb[2]*k/end.width,crop=(end.height-thumb[3]*k/s)/2;
    return {transform:'translate('+(b.left+thumb[0]*k-end.left)+'px,'+(b.top+thumb[1]*k-end.top-crop*s)+'px) scale('+s+')',
      clipPath:'inset('+crop+'px 0 round '+5*k/s+'px)'};
  }
  function showPicture(){
    if(picture.open)return;
    viewport.classList.remove('hot');picture.showModal();
    say('The picture pasted into the prompt. Click it to close.');
    if(still()){picture.classList.add('shown');return}
    trip=photo.animate([thumbFrame(),{transform:'none',clipPath:'inset(0 0 round 24px)'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'});
    requestAnimationFrame(()=>requestAnimationFrame(()=>picture.classList.add('shown')));
  }
  function hidePicture(){
    if(!picture.open||picture.classList.contains('leaving'))return;
    picture.classList.add('leaving');picture.classList.remove('shown');
    const done=()=>{trip&&trip.cancel();trip=null;picture.classList.remove('leaving');picture.close()};
    if(still())return done();
    const now=getComputedStyle(photo),from={transform:now.transform,clipPath:now.clipPath};
    trip&&trip.cancel();
    trip=photo.animate([from,thumbFrame()],{duration:380,easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'});
    trip.onfinish=done;
  }
  // Hot areas in window points (760 x 520): the [Image #1] chip and the thumbnail under the prompt.
  const pictureHot=[[14,16,92,24],[18,54,146,148]];
  const local=(win,e)=>{const b=win.el.getBoundingClientRect();return [(e.clientX-b.left)/b.width*760,(e.clientY-b.top)/b.height*520]};
  const inside=([x,y],list)=>list.some(([l,t,w,h])=>x>=l&&x<=l+w&&y>=t&&y<=t+h);
  let undocked=false;
  function dock(off,quiet){
    undocked=off;world.classList.toggle('undocked',off);
    if(!quiet)say(off?'Undocked. The note no longer follows Cart total. Click the link to dock it again.':'Docked. The note follows Cart total again.');
  }
  const field=$('#scatter'),g=field.getContext('2d'),dust=[];
  const text='QEEPL   >_ $  CHECK  THE  CART   TOTAL    ? ./  # % @  01   = + ';
  for(let i=0;i<620;i++){
    const n=Math.sin(i*51.236+4)*58586.08,k=n-Math.floor(n);
    dust.push({seed:k,x:Math.cos(i*2.4)*Math.sqrt(i/620),y:Math.sin(i*2.4)*Math.sqrt(i/620),letter:text[i%text.length]});
  }
  let dpr=1;
  function scatter(t){
    const p=ease(progress,0,.29),s=parseFloat(css('menu')),fade=1-ease(progress,.2,.42);
    g.clearRect(0,0,W,H);g.fillStyle=css('paper');g.textAlign='center';
    g.font='500 '+s+'px '+css('font');
    const last=dust.length*(compact()?.45:1),gap=initialWidth()*.55+8;
    for(let i=0;i<last;i++){
      const a=dust[i],d=.34+.62*p+a.seed*.15;
      const x=a.x*W*d,y=a.y*H*d+12*Math.sin(a.seed*15+t);
      if(abs(x)<gap&&abs(y)<s*2.15)continue;
      g.globalAlpha=(.27+.45*a.seed)*fade*(.72+.26*Math.sin(t*1.4+i)+p*.16);
      g.fillText(a.letter,round((W/2+x)*dpr)/dpr,round((H/2+y)*dpr)/dpr);
    }
    g.globalAlpha=1;
  }
  function render(cam){
    const x=W/2-cam.x*cam.z,y=H/2-cam.y*cam.z;
    world.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+cam.z+')';
  }
  function move(to,smooth=true){
    cancelAnimationFrame(travel);
    manual=true;viewport.classList.add('manual');
    to.z=clamp(to.z,min(fit,cover()),2.2);
    const hw=W/2/to.z,hh=H/2/to.z,x0=grid.c0*PX,x1=grid.c1*PX+760,y0=grid.r0*PY,y1=grid.r1*PY+520;
    to.x=x1-x0>2*hw?clamp(to.x,x0+hw,x1-hw):(x0+x1)/2;
    to.y=y1-y0>2*hh?clamp(to.y,y0+hh,y1-hh):(y0+y1)/2;
    if(!smooth||still()){cam=to;render(to);return}
    const from=cam,start=performance.now(),duration=parseFloat(css('glide'));
    const update=now=>{
      const p=clamp((now-start)/duration),k=1-(1-p)**3;
      cam={x:lerp(from.x,to.x,k),y:lerp(from.y,to.y,k),z:lerp(from.z,to.z,k)};
      render(cam);
      if(p<1)travel=requestAnimationFrame(update);
    };
    travel=requestAnimationFrame(update);
  }
  // The wall of windows always covers the viewport, so no empty canvas shows around it.
  const cover=()=>max(W/((grid.c1-grid.c0+1)*PX-GAP),H/((grid.r1-grid.r0+1)*PY-GAP));
  // The view where the scroll intro ends: Cart total among its neighbours.
  function home(){
    return {x:min(380,max(310/3,(W/2-16)/fit)),y:260,z:fit};
  }
  function focusAt(key){
    const win=nodes.get(key);
    if(compact()&&H>620&&['main','board','shell'].includes(key)){
      const z=min((W-32)/(key==='board'?334:353),1.18);
      return {x:win.c*PX+(W*.5-16)/z,y:win.r*PY+(key==='shell'?205:key==='board'?290:260),z};
    }
    const z=min((W-(compact()?32:96))/760,(H-164)/520,1.65);
    const bottom=!poll.hidden&&compact()?120:0;
    return {x:win.c*PX+380,y:win.r*PY+260+bottom/(2*z),z};
  }
  function say(s){help.textContent=status.textContent=s}
  const defaultHelp=()=>say(compact()?'Tap a window to zoom. Drag sideways to pan.':'Recorded session. Click a window to zoom, drag to pan or press 1, 2 or 3 to answer.');
  // Prompt baselines measured in the 2x terminal stills, in points.
  const rows={help:210,test:274,unknown:114,mainstatus:130,status:162,clear:66,ls:114,branch:130};
  function positionInput(){
    if(form.parentNode!==world)world.append(form);
    const key=shell.img.getAttribute('src').split('/').pop().split('.')[0];
    form.style.left=shell.c*PX+61+'px';
    form.style.top=shell.r*PY+rows[key]-16+'px';
  }
  const sleepers=['catalog','search','refunds','labels',...asleep.map(a=>a[0])];
  let expanded=0;
  // Hit areas come from the renderer's hot.steps rectangles in all three states.
  const stepY=[[155,317],[52,317],[-Infinity,178]];
  function expand(n){
    if(choice)return;
    expanded=n;
    main.img.src=image(n?'steps-open'+n:'main');
    say(n===1?'Read src/cart.js, run npm test, check shipping rates.':
      n===2?'Read package.json, bump the version, update the changelog and run tests.':
      'Click a group of steps to open it. Press 1, 2 or 3 to answer.');
  }
  function select(key){
    if(selected!==key){
      if(sleepers.includes(selected))nodes.get(selected).img.src=image(selected);
      if(sleepers.includes(key))nodes.get(key).img.src=image(key+'-awake');
      if(expanded&&!choice){expanded=0;main.img.src=image('main')}
    }
    selected=key;if(key!=='board')hoverRow(-1);
    for(const [k,n] of nodes)n.el.classList.toggle('selected',key===k);
    form.hidden=key!=='shell';positionInput();
    // AskDeck belongs to the canvas corner. In the note itself the poll
    // is part of the first task, including the selected option.
    poll.hidden=!!choice||key!=='main';
    ask.setAttribute('aria-pressed',String(key==='board'));

  }
  function focus(key){
    if(!active)return;
    select(key);
    if(key==='shell'){
      say('Try help, ls, git status, npm test or claude.');
      input.focus({preventScroll:true});
    }else if(!choice&&(key==='main'||key==='board'))say(key==='main'?'Click a group of steps, or press 1, 2 or 3 to answer.':'Choose where to commit, or press 1, 2 or 3.');
    else if(sleepers.includes(key))say('Window awake. Press Escape to see all windows.');
    else if(key==='board'||key==='main')say(result());
    else say(nodes.get(key).el.getAttribute('aria-label')+'. Drag the title bar to move this window.');
    move(focusAt(key));
  }
  function result(){
    if(busy)return 'Working. Checking the changes.';
    return ['Choose an answer.','Done. Committed on main.','Done. Committed on release-1.5.','Done. No commit made.'][choice];
  }
  function swap(win,id,desc){
    win.img.src=image(id);win.img.alt=desc;win.el.setAttribute('aria-label',desc);
  }
  function answer(n){
    if(choice||!active)return;
    choice=n;expanded=0;busy=true;playback();hoverRow(-1);
    select('board');move(focusAt('board'));
    swap(board,'board-pick'+n,'Commit release 1.5. '+['','Commit on main','Commit on a new branch',"Don't commit yet"][n]);
    swap(main,'run'+n,'Checking the changes');
    ask.textContent='Working';say(result());
    function done(){
      busy=false;playback();
      swap(main,'reply'+n,result());swap(board,'board-done','Release 1.5. All tasks done.');
      if(selected==='board'){select('main');move(focusAt('main'))}
      if(['main','board'].includes(selected))say(result()+' Check git status in Terminal.');
      ask.textContent='Done';
    }
    if(still())done();else timer=setTimeout(done,parseFloat(css('work')));
  }
  function reset(){
    clearTimeout(timer);choice=0;busy=false;clearTimeout(otherTimer);otherTimer=null;otherDone=false;playback();
    swap(nodes.get('coupon'),'coupon','Discount codes');
    for(const win of nodes.values())place(win,win.col,win.row);
    connect();dock(false,true);if(picture.open){trip&&trip.cancel();picture.classList.remove('shown','leaving');picture.close()}select('');input.value='';
    swap(main,'main','Cart total. Claude Code is waiting');swap(board,'board-open','Commit release 1.5. Where should I commit the changes?');
    swap(shell,'help','Open the demo terminal');ask.textContent=questionLabel;poll.hidden=true;
    defaultHelp();manual=false;cancelAnimationFrame(travel);viewport.classList.remove('manual');sync();
  }
  function zoom(factor,x=W/2,y=H/2,smooth=true){
    const z=clamp(cam.z*factor,min(fit,cover()),2.2),d=1/cam.z-1/z;
    move({z,x:cam.x+(x-W/2)*d,y:cam.y+(y-H/2)*d},smooth);
  }
  ask.onclick=()=>focus(choice?'main':'board');
  function overview(){
    select('');defaultHelp();move(home());viewport.classList.remove('manual')
  }
  [...poll.children].slice(1).forEach((el,i)=>el.onclick=()=>{if(i===3){poll.hidden=true;defaultHelp()}else answer(i+1)});
  form.onsubmit=e=>{
    e.preventDefault();
    const cmd=input.value.trim().toLowerCase();input.value='';
    if(cmd==='claude'){focus('main');return}
    const commands={help:'help',ls:'ls',clear:'clear','git status':busy?'status':['status','mainstatus','branch','status'][choice],'npm test':'test'};
    const k=Object.hasOwn(commands,cmd)?commands[cmd]:'unknown';
    const msg={help:'Try help, ls, git status, npm test or claude.',ls:'CHANGELOG.md, package.json, src, test.',clear:'Screen cleared.',status:'On branch main. Two modified files.',mainstatus:'On branch main. Working tree clean.',branch:'On branch release-1.5. Working tree clean.',test:'Cart tests. Six passed.',unknown:'Try help for available commands.'}[k];
    swap(shell,k,msg);positionInput();say(msg);input.focus({preventScroll:true});
  };

  function layout(){
    W=pin.clientWidth;H=pin.clientHeight;positionInput();
    const d=dpr=devicePixelRatio;
    field.width=round(W*d);field.height=round(H*d);g.setTransform(d,0,0,d,0,0);
    fit=compact()?min(W/1550,(H-160)/2150):min(W/2730,H/1810);
    fit=max(fit,cover());
    if(active&&manual){if(selected)cam=focusAt(selected);render(cam)}
    sync();
  }
  // The prompt occupies x=62..558, y=328..358 in the 3x capture.
  // Both sources share the same bounds and move under one transform.
  function initialWidth(){return min(W-72,compact()?336:520)}
  function sync(){
    const rect=room.getBoundingClientRect();
    progress=reduce.matches?1:clamp(-rect.top/max(1,rect.height-H));
    const next=progress>=.755;
    if(active!==next){
      active=next;pin.classList.toggle('ready',active);
      viewport.inert=!active;opening.inert=active;
      if(!active){input.blur();return reset()}
      if(active)defaultHelp();
    }
    
    if(!manual){
      const p=ease(progress,.28,.74),r=ease(progress,.29,.56);
      const initial=initialWidth()/(496/3),z=Math.exp(lerp(Math.log(initial),Math.log(fit),p));
      const initialX=310/3,initialY=343/3;
      cam={x:min(lerp(initialX,380,r),max(initialX,(W/2-16)/z)),y:lerp(initialY,260,r),z};
      render(cam);
    }
    const detail=active?0:ease(cam.z,.96,1.25);
    promptDetail.hidden=!detail;
    promptDetail.style.opacity=detail;
    world.style.setProperty('--neighbors',ease(progress,.43,.63));
    opening.style.opacity=1-ease(progress,.14,.277);
    const inset=1-ease(progress,.14,.277);
    const dx=(W/2-initialWidth()*.53)*inset,dy=(H/2-initialWidth()*.055)*inset;
    viewport.style.clipPath=inset?'inset('+dy+'px '+dx+'px)':'none';
    skip.style.opacity=1-ease(progress,.02,.16);
    skip.style.visibility=progress>.16?'hidden':'visible';
    if(progress<.35&&(!shown||still()))scatter(0);
    run();
  }
  function run(){
    cancelAnimationFrame(frame);playback();
    if(still()||!shown||document.hidden||progress>=.35||$('dialog').open)return;
    const loop=now=>{scatter(now/1000);frame=requestAnimationFrame(loop)};
    frame=requestAnimationFrame(loop);
  }
  new ResizeObserver(layout).observe(pin);
  new IntersectionObserver(([e])=>{shown=e.isIntersecting;if(shown)sync();else run()}).observe(room);
  document.addEventListener('visibilitychange',run);
  new MutationObserver(run).observe($('dialog'),{attributes:true,attributeFilter:['open']});
  reduce.addEventListener('change',layout);
  addEventListener('scroll',()=>{if(shown)sync()},{passive:true});
  viewport.inert=true;layout();

  // Single pointer pans the camera. Start in a title bar to snap a window to a cell.
  let drag=null,pinch=null;
  const fingers=new Map();
  function span(){
    const [a,b]=fingers.values();
    return hypot(a.x-b.x,a.y-b.y);
  }
  function relocate(win,c,r){
    const other=[...nodes.values()].find(v=>v!==win&&v.c===c&&v.r===r);
    if(other)place(other,win.c,win.r);
    place(win,c,r);connect();positionInput();
  }
  viewport.onpointerdown=e=>{
    if(!active||e.button!==0||form.contains(e.target)||e.target===ask)return;
    viewport.setPointerCapture(e.pointerId);
    cancelAnimationFrame(travel);
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.size>1){
      if(drag?.moving){drag.win.el.classList.remove('moving');place(drag.win,drag.win.c,drag.win.r);connect()}
      drag=null;pinch=span();return;
    }
    const el=e.target.closest('.window'),win=el&&nodes.get(el.dataset.id);
    const moving=el&&((e.clientY-el.getBoundingClientRect().top)<max(12,cam.z*34));
    drag={x:e.clientX,y:e.clientY,start:cam,win,moving,shifted:false,target:e.target};
  };
  // Poll rows of the board still. A row answers on the first click once it is
  // a real target on screen (24 px tall), whether or not the note is selected.
  function optionIndex(e){
    if(!active||choice)return -1;
    const b=board.el.getBoundingClientRect();
    if(selected!=='board'&&b.height*.108<24)return -1;
    const [x,y]=local(board,e),i=Math.floor((y/520-.368)/.108);
    return x/760>.042&&x/760<.958&&i>=0&&i<3?i:-1;
  }
  function hotAt(e){
    if(!active)return false;
    const el=e.target.closest&&e.target.closest('.window'),win=el&&nodes.get(el.dataset.id);
    if(win===board&&optionIndex(e)>=0)return true;
    if(!win||selected!==win.key)return false;
    const p=local(win,e);
    if(win===main&&!choice)return p[0]<166&&stepY[expanded].some(mid=>abs(mid-p[1])<16);
    if(win.key==='checkout')return inside(p,pictureHot);
    return false;
  }
  function optionAt(e){
    if(e.pointerType==='touch')return -1;
    const el=e.target.closest&&e.target.closest('.window');
    return el&&nodes.get(el.dataset.id)===board?optionIndex(e):-1;
  }
  viewport.addEventListener('pointerleave',()=>hoverRow(-1));
  viewport.onpointermove=e=>{
    if(!fingers.size){viewport.classList.toggle('hot',hotAt(e));hoverRow(drag?.shifted?-1:optionAt(e))}
    if(!fingers.has(e.pointerId))return;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.size>=2){
      const [a,b]=fingers.values(),d=span(),rect=pin.getBoundingClientRect();
      zoom(d/max(1,pinch),(a.x+b.x)/2,(a.y+b.y)/2-rect.top,false);pinch=d;return;
    }
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.shifted&&hypot(dx,dy)<5)return;
    drag.shifted=true;viewport.classList.add('held');
    const {win,start,moving}=drag;
    if(moving){
      joint.hidden=tether.hidden=true;win.el.classList.add('moving');
      win.el.style.left=win.c*PX+dx/start.z+'px';win.el.style.top=win.r*PY+dy/start.z+'px';
    }else move({x:start.x-dx/start.z,y:start.y-dy/start.z,z:start.z},false);
  };
  function release(e){
    if(!fingers.delete(e.pointerId))return;
    viewport.classList.remove('held');
    if(!drag)return;
    const {win,start,x,y,moving,shifted,target}=drag;drag=null;
    if(!shifted&&e.type==='pointerup'&&target===joint){dock(!undocked);return}
    if(win&&shifted&&moving){
      win.el.classList.remove('moving');
      const c=round((e.clientX-x)/(PX*start.z)),r=round((e.clientY-y)/(PY*start.z));
      if(e.type==='pointerup')relocate(win,clamp(win.c+c,grid.c0,grid.c1),clamp(win.r+r,grid.r0,grid.r1));
      else{place(win,win.c,win.r);connect()}
    }else if(!win&&!shifted&&e.type==='pointerup')overview();
    else if(win&&!shifted&&e.type==='pointerup'){
      if(win===board){const i=optionIndex(e);if(i>=0){answer(i+1);return}}
      if(win===main&&selected==='main'&&!choice){
        const box=win.el.getBoundingClientRect(),y=(e.clientY-box.y)/start.z;
        const n=stepY[expanded].findIndex(mid=>abs(mid-y)<16)+1;
        if(n&&(e.clientX-box.x)/start.z<166){expand(n===expanded?0:n);return}
      }
      if(win.key==='checkout'&&selected==='checkout'&&inside(local(win,e),pictureHot)){showPicture();return}
      if(selected===win.key){overview();return}
      if(sleepers.includes(win.key)&&selected!==win.key&&e.pointerType!=='touch'){say('Asleep. Right-click it to wake it.');return}
      focus(win.key);
    }
  }
  viewport.onpointerup=viewport.onpointercancel=viewport.onlostpointercapture=release;
  viewport.addEventListener('contextmenu',e=>{
    const el=active&&e.target.closest('.window'),win=el&&nodes.get(el.dataset.id);
    if(!win||!sleepers.includes(win.key))return;
    e.preventDefault();focus(win.key);
  });
  viewport.addEventListener('wheel',e=>{
    if(!active||!(e.ctrlKey||e.metaKey))return;
    e.preventDefault();zoom(Math.exp(-e.deltaY*.006),e.clientX,e.clientY-pin.getBoundingClientRect().top,false);
  },{passive:false});
  addEventListener('keydown',e=>{
    if(!active||!shown||$('dialog').open||picture.open||e.metaKey||e.altKey||e.ctrlKey)return;
    const box=pin.getBoundingClientRect();
    if(box.bottom<H*.74||box.top>H*.25)return;
    if(e.key==='Escape'){input.blur();overview();return}
    if(e.target===input)return;
    if(e.key.toLowerCase()==='q'&&!choice)focus('board');
    if(e.key.toLowerCase()==='r'&&choice)reset();
    if(/^[123]$/.test(e.key))answer(+e.key);
    if(selected==='main'&&!choice&&e.key.toLowerCase()==='s')expand((expanded+1)%3);
    if(e.key==='+'||e.key==='=')zoom(1.25);
    if(e.key==='-')zoom(.8);
    const win=nodes.get(e.target.dataset?.id);
    if(win&&e.key.startsWith('Arrow')){
      e.preventDefault();
      relocate(win,clamp(win.c+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),grid.c0,grid.c1),
        clamp(win.r+(e.key==='ArrowDown')-(e.key==='ArrowUp'),grid.r0,grid.r1));
      move(focusAt(win.key));
    }
  });
})();
