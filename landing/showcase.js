(() => {
  const clips=[...document.querySelectorAll('#review video')];
  const button=document.querySelector('#review .motion');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const film=document.querySelector('dialog');
  const visible=new Set();
  let paused=reduced.matches;

  // Prime only the still. The mp4 URL stays out of the preload scanner.
  const nearby=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries)if(isIntersecting){
      target.poster=target.dataset.poster;
      nearby.unobserve(target);
    }
  },{rootMargin:'480px 0px'});
  function update(){
    button.textContent=paused?'Play videos':'Pause videos';
    button.toggleAttribute('data-paused',paused);
    for(const video of clips){
      if(paused||!visible.has(video)||document.hidden||film.open){
        video.pause();
        continue;
      }
      if(!video.src){
        video.muted=true;
        video.src=video.dataset.src;
      }
      if(video.paused)video.play().catch(error=>{
        if(error.name==='NotAllowedError'){paused=true;update()}
      });
    }
  }
  const onScreen=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.intersectionRatio>0)visible.add(entry.target);
      else visible.delete(entry.target);
    }
    update();
  },{threshold:[0,.001]});
  for(const video of clips){nearby.observe(video);onScreen.observe(video)}
  button.onclick=()=>{paused=!paused;update()};
  reduced.addEventListener('change',()=>{paused=reduced.matches;update()});
  document.addEventListener('visibilitychange',update);
  new MutationObserver(update).observe(film,{attributes:true,attributeFilter:['open']});
  update();
})();
