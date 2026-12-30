// All windows are Qeepl captures. The only live input is a local command selector.
(() => {
  const $=s=>document.querySelector(s),room=$('#how-it-works'),pin=$('.mac'),
    viewport=$('.viewport'),world=$('.world'),joint=$('.joint'),opening=$('.opening'),
    skip=$('.skip'),poll=$('.poll'),ask=$('[data-action=ask]'),
    form=$('.shell'),input=$('#command'),help=$('#help'),status=$('[role=status]'),
    reduce=matchMedia('(prefers-reduced-motion:reduce)'),style=getComputedStyle(document.documentElement);
  const questionLabel=ask.textContent;
  const css=k=>style.getPropertyValue('--'+k).trim();
  const nodes=new Map(), image=k=>'media/'+k+'.webp';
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
  const compact=()=>W<=760;
  function place(win,col,row){
    win.c=col;win.r=row;
    win.el.style.left=col*764+'px';win.el.style.top=row*524+'px';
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
  function connect(){
    joint.hidden=board.c!==main.c+1||board.r!==main.r;
    joint.style.left=main.c*764+744+'px';joint.style.top=main.r*524+242+'px';
  }
  connect();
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
    to.x=clamp(to.x,-1340,2100);to.y=clamp(to.y,-850,1370);
    to.z=clamp(to.z,min(.15,fit,fitAll().z),2.2);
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
  function fitAll(){
    const a=[...nodes.values()],xs=a.map(n=>n.c),ys=a.map(n=>n.r);
    const x=(min(...xs)+max(...xs))*382+380,y=(min(...ys)+max(...ys))*262+260;
    return {x,y,z:min((W-32)/((max(...xs)-min(...xs)+1)*764),(H-144)/((max(...ys)-min(...ys)+1)*524))};
  }
  function focusAt(key){
    const win=nodes.get(key);
    if(compact()&&H>620&&['main','board','shell'].includes(key)){
      const z=min((W-32)/(key==='board'?334:353),1.18);
      return {x:win.c*764+(W*.5-16)/z,y:win.r*524+(key==='shell'?205:key==='board'?290:260),z};
    }
    const z=min((W-(compact()?32:96))/760,(H-164)/520,1.65);
    const bottom=!poll.hidden&&compact()?120:0;
    return {x:win.c*764+380,y:win.r*524+260+bottom/(2*z),z};
  }
  function say(s){help.textContent=status.textContent=s}
  const defaultHelp=()=>say(compact()?'Tap a window to zoom. Drag sideways to pan.':'Recorded session. Click a window to zoom, drag to pan or press 1, 2 or 3 to answer.');
  // Prompt baselines measured in the 2x terminal stills, in points.
  const rows={help:210,test:274,unknown:114,mainstatus:130,status:162,clear:66,ls:114,branch:130};
  function positionInput(){
    if(form.parentNode!==world)world.append(form);
    const key=shell.img.getAttribute('src').split('/').pop().split('.')[0];
    form.style.left=shell.c*764+61+'px';
    form.style.top=shell.r*524+rows[key]-16+'px';
  }
  const sleepers=['catalog','search','refunds','labels'];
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
    selected=key;
    for(const [k,n] of nodes)n.el.classList.toggle('selected',key===k);
    form.hidden=key!=='shell';positionInput();
    // AskDeck belongs to the canvas corner. In the note itself the poll
    // is part of the first task, including the selected option.
    poll.hidden=!!choice||key!=='main';
    if(!choice){
      const open=key==='board';
      swap(board,open?'board-open':'board-closed',open
        ? 'Commit release 1.5. Where should I commit the changes?' : 'Commit release 1.5');
    }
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
    choice=n;expanded=0;busy=true;playback();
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
    connect();select('');input.value='';
    swap(main,'main','Cart total. Claude Code is waiting');swap(board,'board-closed','Commit release 1.5');
    swap(shell,'help','Open the demo terminal');ask.textContent=questionLabel;poll.hidden=true;
    defaultHelp();manual=false;cancelAnimationFrame(travel);viewport.classList.remove('manual');sync();
  }
  function zoom(factor,x=W/2,y=H/2,smooth=true){
    const z=clamp(cam.z*factor,min(.15,fit,fitAll().z),2.2),d=1/cam.z-1/z;
    move({z,x:cam.x+(x-W/2)*d,y:cam.y+(y-H/2)*d},smooth);
  }
  ask.onclick=()=>focus(choice?'main':'board');
  function overview(){
    select('');defaultHelp();move(fitAll());viewport.classList.remove('manual')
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
    drag={x:e.clientX,y:e.clientY,start:cam,win,moving,shifted:false};
  };
  viewport.onpointermove=e=>{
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
      joint.hidden=true;win.el.classList.add('moving');
      win.el.style.left=win.c*764+dx/start.z+'px';win.el.style.top=win.r*524+dy/start.z+'px';
    }else move({x:start.x-dx/start.z,y:start.y-dy/start.z,z:start.z},false);
  };
  function release(e){
    if(!fingers.delete(e.pointerId))return;
    viewport.classList.remove('held');
    if(!drag)return;
    const {win,start,x,y,moving,shifted}=drag;drag=null;
    if(win&&shifted&&moving){
      win.el.classList.remove('moving');
      const c=round((e.clientX-x)/(764*start.z)),r=round((e.clientY-y)/(524*start.z));
      if(e.type==='pointerup')relocate(win,clamp(win.c+c,-2,2),clamp(win.r+r,-2,2));
      else{place(win,win.c,win.r);connect()}
    }else if(!win&&!shifted&&e.type==='pointerup')overview();
    else if(win&&!shifted&&e.type==='pointerup'){
      if(win===board&&selected==='board'&&!choice){
        const box=win.el.getBoundingClientRect(),x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
        const i=Math.floor((y-.368)/.108);
        if(x>.042&&x<.958&&i>=0&&i<3){answer(i+1);return}
      }
      if(win===main&&selected==='main'&&!choice){
        const box=win.el.getBoundingClientRect(),y=(e.clientY-box.y)/start.z;
        const n=stepY[expanded].findIndex(mid=>abs(mid-y)<16)+1;
        if(n&&(e.clientX-box.x)/start.z<166){expand(n===expanded?0:n);return}
      }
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
    if(!active||!shown||$('dialog').open||e.metaKey||e.altKey||e.ctrlKey)return;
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
      relocate(win,clamp(win.c+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),-2,2),
        clamp(win.r+(e.key==='ArrowDown')-(e.key==='ArrowUp'),-2,2));
      move(focusAt(win.key));
    }
  });
})();
