(() => {
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const root=getComputedStyle(document.documentElement), token=s=>root.getPropertyValue('--'+s).trim();
  const movie=$('dialog'),film=$('#film'),preview=$('.preview video');
  const btn=$('#toggle'),seek=$('#seek'),speed=$('.controls select'),clock=$('#elapsed');
  let chapters=[], opener, anim, closing=false, onScreen=false;
  const clockText=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  // The last row and column of the video must land on whole pixels.
  function alignPreview(){
    const box=preview.parentElement.getBoundingClientRect();
    const y=box.y+scrollY;
    preview.style.width=(Math.round(box.right)-Math.round(box.left))+'px';
    preview.style.height=Math.round(box.width*570/960)+'px';
    preview.style.transform='translate('+(Math.round(box.x)-box.x)+'px,'+(Math.round(y)-y)+'px)';
  }
  new ResizeObserver(alignPreview).observe(preview.parentElement);
  alignPreview();document.fonts.ready.then(alignPreview);
  function looping(){
    const playing=onScreen&&!movie.open&&!document.hidden&&!media.matches;
    if(playing)preview.play().catch(()=>{});else preview.pause();
  }
  new IntersectionObserver(([e])=>{onScreen=e.isIntersecting;looping()}).observe(preview);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause();looping()});
  media.addEventListener('change',looping);
  const tabs=all('.categories button'),categories=all('.category');
  const timing={duration:parseFloat(token('unfold')),easing:token('fly')};
  const still=()=>media.matches;
  function enter(el,offset=8){
    if(!still())el.animate([{opacity:0,transform:'translateY('+offset+'px)'},{opacity:1,transform:'none'}],timing);
  }
  // The answer stays in normal flow. CSS interpolates its intrinsic
  // height, so swapping questions never freezes a measured pixel height.
  function expand(row,on){
    row.firstElementChild.setAttribute('aria-expanded',on);
    row.lastElementChild.inert=!on;
  }
  function topic(i,initial=false){
    if(!initial&&!categories[i].hidden)return;
    tabs.forEach((b,j)=>{
      b.setAttribute('aria-pressed',i===j);
      categories[j].hidden=i!==j;
    });
    if(!initial)enter(categories[i]);
  }
  tabs.forEach((b,i)=>b.onclick=()=>topic(i));
  topic(0,true);
  all('.qa').forEach(row=>{
    const trigger=row.firstElementChild;
    expand(row,trigger.getAttribute('aria-expanded')==='true');
    trigger.onclick=()=>{
      const opening=trigger.getAttribute('aria-expanded')==='false';
      for(const qa of row.parentNode.children)expand(qa,opening&&qa===row);
    };
  });

  function update(){
    const t=film.currentTime;
    seek.value=t;clock.textContent=clockText(t);
    for(const [i,chapter] of chapters.entries()){
      const active=t>=chapter.at && t<(chapters[i+1]?.at??Infinity);
      const step=$('#chapters').children[i];
      if(active)step.setAttribute('aria-current','step');else step.removeAttribute('aria-current');
    }
    btn.setAttribute('aria-label',film.paused?'Play':'Pause');
    btn.firstChild.firstChild.setAttribute('href',film.paused?'#play':'#pause');
  }
  function play(start){
    film.playbackRate=Number(speed.value);
    if(start!=null)film.currentTime=start;
    film.play().catch(()=>{if(movie.open&&!closing)update()});
    update();
  }
  function toggle(){if(film.paused)play();else film.pause()}
  function destination(){
    const a=opener===$('.preview')?preview:opener;
    let r=a.getBoundingClientRect(),b=film.getBoundingClientRect();
    let ratio=Math.min(r.width/b.width,r.height/b.height);
    return 'translate('+(r.x-b.x+(r.width-b.width*ratio)/2)+'px,'+(r.y-b.y+(r.height-b.height*ratio)/2)+'px) scale('+ratio+')';
  }
  function animate(out){
    if(media.matches||!film.animate)return;
    const from={transform:destination(),opacity:.25},to={transform:'none',opacity:1};
    const opts={duration:parseFloat(token(out?'exit':'film')),easing:token('fly')};
    movie.style.transformOrigin='top left';
    anim=movie.animate(out?[to,from]:[from,to],opts);
    return anim;
  }
  function alignMovie(){
    if(!movie.open)return;
    film.style.height=Math.round(film.clientWidth*1112/1872)+'px';
    movie.style.top=Math.max(0,Math.round((innerHeight-movie.offsetHeight)/2))+'px';
  }
  addEventListener('resize',alignMovie);
  function open(a){
    opener=a;closing=false;speed.value='1.5';
    movie.showModal();alignMovie();looping();
    animate(false);
    play(chapters[+a.dataset.chapter]?.at??0);
  }
  function close(){
    if(!movie.open||closing)return;
    closing=true;film.pause();
    function finish(){movie.close();closing=false;anim=null;looping();opener.focus({preventScroll:true})}
    if(anim?.playState==='running'){
      anim.reverse();anim.onfinish=finish;
    }else if(animate(true))anim.onfinish=finish;else finish();
  }
  $('#close').onclick=close;
  movie.oncancel=e=>{e.preventDefault();close()};
  movie.onclick=e=>{if(e.target===movie)close()};
  movie.addEventListener('keydown',e=>{
    if(e.target.matches('select,input,button'))return;
    if([' ','Enter'].includes(e.key)){e.preventDefault();toggle()}
  });
  btn.onclick=toggle;film.onclick=toggle;
  speed.onchange=()=>{film.playbackRate=Number(speed.value)};
  seek.oninput=()=>{film.currentTime=Number(seek.value);update()};
  film.onloadedmetadata=()=>{seek.max=film.duration;film.playbackRate=Number(speed.value)};
  film.onplay=film.onpause=film.ontimeupdate=update;
  film.onerror=()=>{if(movie.open)location.href=film.src};
  // Exact copy of media/chapters.json, checked by check-text.py. No network race on first play.
  chapters=JSON.parse($('#times').textContent);
  chapters.forEach((c,i)=>{
    const a=document.createElement('button');
    a.textContent=String(i+1).padStart(2,'0')+' / '+c.title;
    a.title=clockText(c.at);a.onclick=()=>play(c.at);$('#chapters').append(a);
  });
  update();
  all('[data-chapter]').forEach(a=>a.onclick=e=>{e.preventDefault();open(a)});
})();
