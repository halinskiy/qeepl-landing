(() => {
  const menu=document.querySelector('.dock'),toggleMenu=menu.querySelector('.menu-toggle');
  // Some browsers keep :focus-visible on a programmatically restored
  // target. Only show keyboard focus after actual keyboard navigation.
  const keyboard=on=>document.documentElement.classList.toggle('keyboard',on);
  addEventListener('keydown',e=>{
    if(e.key==='Tab'||e.key==='Enter'||e.key.startsWith('Arrow'))keyboard(true);
  },true);
  addEventListener('pointerdown',()=>keyboard(false),true);
  menu.addEventListener('pointermove',()=>keyboard(false));
  const root=document.documentElement,links=menu.querySelector('#destinations');
  const url=new URL(location.href);
  const choice=url.searchParams.get('header');
  root.dataset.header=/^[1-5]$/.test(choice)?choice:'3';
  links.inert=true;
  function expandMenu(open){
    if(menu.classList.contains('expanded')===open)return;
    toggleMenu.setAttribute('aria-expanded',open);
    toggleMenu.setAttribute('aria-label',open?'Close menu':'Menu');
    menu.classList.toggle('expanded',open);
    links.inert=!open;
  }
  // One control, only on explicit preview URLs. Do not alter the scroll position.
  if(url.searchParams.has('header')){
    const picker=document.createElement('div'),select=document.createElement('select');
    picker.className='compare';
    select.name='header';
    select.setAttribute('aria-label','Header variant');
    for(let i=1;i<=5;i++)select.add(new Option('Header '+i,i));
    select.value=root.dataset.header;
    select.onchange=()=>{
      const next=new URL(location.href);
      root.dataset.header=select.value;
      next.searchParams.set('header',select.value);
      history.replaceState(null,'',next);
      expandMenu(false);
    };
    picker.append(select);
    document.body.append(picker);
  }
  document.addEventListener('layoutchange',()=>expandMenu(false));
  toggleMenu.onclick=()=>expandMenu(!menu.classList.contains('expanded'));
  menu.addEventListener('click',e=>{if(e.target===menu||e.target.closest('a'))expandMenu(false)});
  document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))expandMenu(false)});
  document.addEventListener('focusin',e=>{if(!menu.contains(e.target))expandMenu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menu.classList.contains('expanded')){
      expandMenu(false);toggleMenu.focus({preventScroll:true});
    }
  });
  matchMedia('(min-width:1024px)').addEventListener('change',()=>expandMenu(false));

  // The intro has already inspected the incoming fragment. Keep native links
  // for open-in-new-tab, copy link and navigation without JavaScript.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const bar=menu.parentElement;
  function destination(hash) {
    try { return document.getElementById(decodeURIComponent(hash.slice(1))) }
    catch { return null }
  }
  function visit(target, fromKeyboard, instant=false) {
    // The skip link advances through the pinned scene to its interactive frame.
    let y=scrollY+target.getBoundingClientRect().top-bar.offsetHeight;
    if(target.id==='sandbox'){
      const room=target.parentElement;
      y=scrollY+room.getBoundingClientRect().top+(room.offsetHeight-target.offsetHeight)*.84;
    }
    scrollTo({top:Math.max(0,y),behavior:instant||reduced.matches?'instant':'smooth'});
    if(!fromKeyboard)return;
    const heading=target.querySelector('h1,h2');
    if(!heading)return;
    heading.tabIndex=-1;
    const focus=()=>heading.focus({preventScroll:true});
    // The home heading is inert while the MCP scene covers it.
    if(heading.closest('[inert]'))document.addEventListener('scrollend',focus,{once:true});
    else focus();
  }
  const app=document.querySelector('#how-it-works');
  if(app)document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const target=destination(a.hash);
    if(!target)return;
    e.preventDefault();
    visit(target,e.detail===0);
  });
  if(app){
    const ending=document.querySelector('.dive');
    // The rings take the whole screen between the hero and the next scene (art.js, view.p .02 to .94): no bar over them.
    const reel=document.querySelector('.reel'),hero=document.querySelector('.hero');
    const linked=matchMedia('(min-height:540px) and (prefers-reduced-motion:no-preference)');
    function inReel(){
      if(!reel||!hero||!linked.matches)return false;
      const p=-reel.getBoundingClientRect().top/(hero.offsetHeight*2);
      return p>.02&&p<.94;
    }
    const sections=[...menu.querySelectorAll('#destinations a[href^="#"]')].map(a=>[a,destination(a.hash)]);
    // The pinned canvas is a full-screen scene. Fade out before it reaches
    // the bar and restore the bar as its bottom passes the same strip.
    let active;
    function current(){
      const scene=app.getBoundingClientRect();
      const onCanvas=scene.top<innerHeight*.2&&scene.bottom>Math.max(innerHeight*.1,bar.offsetHeight+1)||inReel();
      if(bar.inert!==onCanvas){
        bar.inert=onCanvas;
        if(onCanvas)expandMenu(false);
      }
      const anchor=innerHeight*.45;
      let match;
      for(const [a,s] of sections)if(s.getBoundingClientRect().top<=anchor)match=a;
      if(ending.getBoundingClientRect().top<=anchor)match=null;
      if(match!==active){
        active?.removeAttribute('aria-current');
        match?.setAttribute('aria-current','location');
        active=match;
      }
    }
    current();
    addEventListener('scroll',current,{passive:true});
    new ResizeObserver(current).observe(document.body);
    addEventListener('resize',current);
  }
  // Legal anchors keep their URL, native history and CSS scroll margin.
  const contents=document.querySelector('.legal .contents');
  if(contents){
    const entries=[...contents.querySelectorAll('a')].map(a=>[a,destination(a.hash)]);
    let selected;
    function markSection(){
      const current=entries.findLast(([,title])=>title.getBoundingClientRect().top<=innerHeight*.4)||entries[0];
      if(selected!==current){
        selected?.[0].removeAttribute('aria-current');
        current[0].setAttribute('aria-current','location');
        selected=current;
      }
    }
    addEventListener('scroll',markSection,{passive:true});
    addEventListener('resize',markSection);
    markSection();
    return;
  }
  const initial=app&&location.hash;
  if(initial){
    const target=destination(initial);
    history.replaceState(null, "", location.pathname + location.search);
    if(target)document.fonts.ready.then(()=>visit(target,false,true));
  }
})();
