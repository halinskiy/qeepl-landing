(() => {
  const menu=document.querySelector('.dock'),toggleMenu=menu.querySelector('.menu-toggle');
  // Some browsers keep :focus-visible on a programmatically restored
  // target. Only show keyboard focus after actual keyboard navigation.
  const keyboard=on=>document.documentElement.classList.toggle('keyboard',on);
  addEventListener('keydown',e=>{
    if(e.key==='Tab'||e.key==='Enter'||e.key.startsWith('Arrow'))keyboard(true);
  },true);
  addEventListener('pointerdown',()=>keyboard(false),true);
  addEventListener('mousedown',()=>keyboard(false),true);
  const label=toggleMenu.querySelector('span');
  let active;
  function caption(){
    if(!label)return;
    label.textContent=menu.classList.contains('expanded')?'Close':active?.textContent.trim()||'Menu';
    toggleMenu.setAttribute('aria-label',menu.classList.contains('expanded')?'Close menu':
      active?'Menu, current section '+label.textContent:'Menu');
  }
  function expandMenu(open){
    if(menu.classList.contains('expanded')===open)return;
    toggleMenu.setAttribute('aria-expanded',open);
    menu.classList.toggle('expanded',open);
    caption();
  }
  toggleMenu.onclick=()=>expandMenu(!menu.classList.contains('expanded'));
  menu.addEventListener('click',e=>{if(e.target.closest('a'))expandMenu(false)});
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
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const target=destination(a.hash);
    if(!target)return;
    e.preventDefault();
    visit(target,e.detail===0);
  });
  const app=document.querySelector('#how-it-works');
  if(app){
    const ending=document.querySelector('.dive'),foot=document.querySelector('footer');
    const sections=[...menu.querySelectorAll('#destinations a[href^="#"]')].map(a=>[a,destination(a.hash)]);
    // The pinned canvas is a full-screen scene. Fade out before it reaches
    // the bar and restore the bar as its bottom passes the same strip.
    const root=document.documentElement;
    let lastY=scrollY,drift=0,reveal;
    function restore(){
      clearTimeout(reveal);
      bar.classList.remove('away');
    }
    function scrollBar(){
      const dy=scrollY-lastY;
      lastY=scrollY;
      if(root.dataset.header!=='2')return;
      if(scrollY<=144||dy<0||menu.matches(':focus-within,.expanded')||reduced.matches){
        drift=0;restore();return;
      }
      drift+=dy;
      if(drift<60)return;
      bar.classList.add('away');
      clearTimeout(reveal);
      reveal=setTimeout(()=>{restore();drift=0},320);
    }
    bar.addEventListener('focusin',restore);
    bar.addEventListener('pointerenter',restore);
    addEventListener('scroll',scrollBar,{passive:true});
    document.addEventListener('layoutchange',()=>{
      expandMenu(false);restore();drift=0;caption();current();
    });
    function current(){
      const scene=app.getBoundingClientRect();
      const onCanvas=scene.top<innerHeight*.2&&scene.bottom>Math.max(innerHeight*.1,bar.offsetHeight+1);
      // Leave the moving ribbon and the legal links clear of the dock.
      const bottomDock=root.dataset.header==='5'&&innerWidth>=1024;
      const atFoot=foot.getBoundingClientRect().top<(bottomDock?innerHeight-48:bar.offsetHeight);
      const hidden=onCanvas||atFoot;
      if(bar.inert!==hidden){
        bar.inert=hidden;
        if(hidden)expandMenu(false);
      }
      const anchor=innerHeight*.45;
      let match;
      for(const [a,s] of sections)if(s.getBoundingClientRect().top<=anchor)match=a;
      if(ending.getBoundingClientRect().top<=anchor)match=null;
      if(match!==active){
        active?.removeAttribute('aria-current');
        match?.setAttribute('aria-current','location');
        active=match;caption();
      }
    }
    current();
    addEventListener('scroll',current,{passive:true});
    new ResizeObserver(current).observe(document.body);
    addEventListener('resize',current);
  }
  const initial=location.hash;
  if(initial){
    const target=destination(initial);
    history.replaceState(null, "", location.pathname + location.search);
    if(target)document.fonts.ready.then(()=>visit(target,false,true));
  }
})();
