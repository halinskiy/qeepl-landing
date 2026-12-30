(() => {
  const root=document.documentElement,end=document.getElementById('end');
  const keys=end.querySelector('#keys');
  const modifier=keys.querySelector('svg');
  const actions=[...end.querySelectorAll('[data-keys]')];
  for(const button of actions)button.onclick=()=>{
    for(const other of actions)other.setAttribute('aria-pressed',other===button);
    keys.replaceChildren(...button.dataset.keys.split(' ').map(name=>{
      const key=document.createElement('kbd');
      key.textContent=name;
      if(name.length>1){
        const mark=modifier.cloneNode(true);
        mark.firstElementChild.setAttribute('href','#'+name);
        key.prepend(mark);
      }
      return key;
    }));
    keys.classList.add('changed');
  };

  // Rotate the actual stills in DOM order, including the spoken description.
  const sequence=end.querySelector('#sequence');
  end.querySelector('.next').onclick=()=>sequence.append(sequence.firstElementChild);
  end.querySelector('.back').onclick=()=>sequence.prepend(sequence.lastElementChild);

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

  if(!root.classList.contains('comparing'))return;
  const controls=[];
  function picker(container){
    const box=document.createElement('div');
    box.className='compare';
    for(const key of ['header','end']){
      const select=document.createElement('select');
      select.name=key;
      const name=key==='header'?'Header':'End';
      select.setAttribute('aria-label',name+' variant');
      select.title='Choose '+key+' variant';
      const compact=matchMedia('(max-width: 1299px)');
      function describe(){
        for(const option of select.options)option.text=(compact.matches?name[0]:name)+' '+option.value;
      }
      for(let i=1;i<=5;i++)select.add(new Option('',i));
      compact.addEventListener('change',describe);
      describe();
      select.value=root.dataset[key];
      select.onchange=()=>{
        root.dataset[key]=select.value;
        for(const other of controls)if(other.name===key)other.value=select.value;
        const url=new URL(location.href);
        url.searchParams.set(key,select.value);
        history.replaceState(null,'',url);
        document.dispatchEvent(new Event('layoutchange'));
        const toEnd=key==='end';
        const target=controls.find(el=>el.name===key&&end.contains(el)===toEnd);
        target.focus({preventScroll:true});
        scrollTo({top:toEnd?end.offsetTop-Math.max(96,(innerHeight-end.offsetHeight)/2):0,behavior:'instant'});
      };
      controls.push(select);
      box.append(select);
    }
    container.append(box);
  }
  picker(document.body);
  picker(end);
})();
