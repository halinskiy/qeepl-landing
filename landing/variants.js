(() => {
  const root=document.documentElement,end=document.getElementById('end');
  // A padlock typeset with characters from the page's transition.
  const canvas=end.querySelector('.lock');
  function lock(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const d=devicePixelRatio,g=canvas.getContext('2d');
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    g.scale(d,d);
    const style=getComputedStyle(root),step=h/36;
    g.fillStyle=style.getPropertyValue('--ink');
    g.font='400 '+step*1.21+'px '+style.getPropertyValue('--mono');
    g.textAlign='center';g.textBaseline='middle';
    for(let y=0;y<36;y++)for(let x=-22;x<=22;x++){
      const radius=Math.hypot(x*.72,Math.min(0,y-10));
      const arch=y<15&&radius>=6&&radius<10;
      const body=y>=14&&Math.abs(x)<20&&Math.hypot(Math.max(0,Math.abs(x)-16),Math.max(0,Math.abs(y-24.5)-7.5))<3.5;
      const hole=Math.hypot(x*.72,y-23)<2.7||Math.abs(x)<=2&&y>23&&y<30;
      if((arch||body)&&!hole){
        const symbols=arch?'%#@%':'#@%@#*%';
        g.fillText(symbols[(x*13+y*17+420)%symbols.length],w/2+x*step*.72,(y+.5)*step);
      }
    }
  }
  new ResizeObserver(lock).observe(canvas);
  document.fonts.ready.then(lock);

})();
