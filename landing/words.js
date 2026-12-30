// One instanced draw. A glyph can change its ink and atlas index, never its position.
(() => {
  const section=document.querySelector('#features'), button=section.querySelector('.wordmark');
  const canvas=section.querySelector('.field'),hint=button.querySelector('span');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)'),dialog=document.querySelector('dialog');
  const style=getComputedStyle(document.documentElement),token=k=>style.getPropertyValue('--'+k).trim();
  const span=parseFloat(token('ripple')),rgb=k=>token(k).slice(1).match(/../g).map(n=>parseInt(n,16)/255);
  const {min,max,abs,hypot,sin,cos,floor,exp,sqrt,PI}=Math;
  const seed=n=>{const x=sin(n*36.7+5.6)*17831.773;return x-floor(x)};
  const text='ZSH TERMINAL · CLAUDE CODE · CODEX · DOCK A NOTE · ARCHIVE TASKS · ANSWER A POLL · SIMPLE VIEW · WAKE A WINDOW · PAIR TWO MACS · MCP SERVER · ';
  const letters=[...new Set(text+'1234567890#@%&/+=<>[].:?!')];
  const atlas=document.createElement('canvas'),ink=atlas.getContext('2d');
  const cell=32;
  function type(){
    atlas.width=letters.length*cell;atlas.height=cell;
    ink.font='500 28px '+token('font');
    ink.textAlign='center';ink.textBaseline='middle';ink.fillStyle=token('paper');
    letters.forEach((c,i)=>ink.fillText(c,cell*(i+.5),cell*.53,18));
  }
  // Light map sampled once per cell on resize. Oblique rim light and a
  // foreshortened annulus, with the near arc passing in front of the sphere.
  function luminance(x,y,noise){
    const u=.93*x-.368*y,v=.368*x+.93*y,r=hypot(x,y);
    const ring=hypot(u,v/.305),z=sqrt(max(0,1-r*r));
    let f=0;
    if(r<1){
      const diffuse=max(0,.81*x-.43*y+.35*z);
      const strata=sin(15*v-2*z)+.48*cos(29*v-4*z)+.18*sin(72*v+u);
      f=(.026+.94*diffuse**1.6)*(.8+.15*strata+.22*noise)+.33*(1-z)**4;
      if(v>0&&ring>1.3&&ring<1.79)f*=.26;
    }
    if((v>0||r>=1)&&ring>1.085&&ring<1.60){
      const strand=ring<1.15||ring>1.55||abs(ring-1.37)<.054;
      f=(strand?.97:.34)*(.7+.42*noise)*(.72+.16*u);
      if(abs(ring-1.245)<.035||abs(ring-1.485)<.017)f=.012;
      if(v<0&&u<0&&u>-.95)f*=.18;
    }
    return min(1,f);
  }
  const vert=`#version 300 es
    precision highp float;
    layout(location=0) in vec4 cell;
    layout(location=1) in vec2 params;
    uniform vec2 screen, pitch, source;
    uniform vec3 pointer, pulses[16];
    uniform int count;
    uniform float time, start;
    out vec2 uv;
    flat out float opacity;
    float rand(float f){return fract(52.982*fract(.06711056*f+.00583715*cell.x));}
    float bell(float x){return exp(-4.0*x*x);}
    float wave(float dist,float t){
      float radius=1.6*smoothstep(0.,1.,t);
      return (1.-smoothstep(0.,.85*.5,abs(dist-radius)))*smoothstep(0.,.22,t)*smoothstep(0.,.22,1.-t);
    }
    void main(){
      vec2 delta=vec2(gl_VertexID&1, gl_VertexID>>1);
      gl_Position=vec4(((cell.xy+(delta-.5)*pitch)/screen*2.-1.)*vec2(1.,-1.),0.,1.);
      float id=cell.z, a=pow(max(.01,cell.w),.6);
      float key=params.x;
      if(cell.w>.01 && sin(6.2831853*(key+.18*time))>.985)
        id=1.+floor(rand(811.*key+floor(2.5*time)*7.)*${letters.length-1}.);
      float unit=2./screen.x;
      float strength=pointer.z*bell(distance(cell.xy,pointer.xy)*unit/.35);
      a*=1.-strength;
      if(key<strength*2.5)a=0.;
      // The flash sits above the hover hole. Only the base field is erased.
      float light=0.;
      float appear=1.;
      if(start>=0.){
        float dist=distance(source,cell.xy)*unit;
        // Invert the radius curve to find the arrival time, including the far corners.
        float reach=.5-sin(asin(1.-2.*min(1.,dist/1.6))/3.);
        appear=smoothstep(reach,reach+.5/1.8,start);
        light=wave(dist,start);
      }
      for(int i=0;i<16;i++){
        if(i>=count) break;
        light=max(light,wave(distance(cell.xy,pulses[i].xy)*unit,pulses[i].z));
      }
      float flash=rand(239.*key+floor(time*24.)*21.3);
      if(flash<.5*light){
        a=1.;
        id=1.+floor(rand(129.*key+floor(time*24.)*5.)*${letters.length-1}.);
      }else a*=appear;
      opacity=a*params.y;
      uv=(vec2(id,0.)+delta)/vec2(${letters.length}.,1.);
    }`;
  const frag=`#version 300 es
    precision mediump float;
    in vec2 uv;
    flat in float opacity;
    uniform sampler2D glyphs;
    uniform vec3 paper, night;
    out vec4 color;
    void main(){color=vec4(mix(night,paper,opacity*textureLod(glyphs,uv,1.42).a),1.);}`;
  let gl,program,buffer,texture,uniform,instances=0,cols;
  const data=new Float32Array(48),waves=[];
  function setup(){
    gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
    if(!gl)return;
    program=gl.createProgram();
    for(const [kind,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
      const s=gl.createShader(kind);
      gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(program,s);gl.deleteShader(s);
    }
    gl.linkProgram(program);gl.useProgram(program);
    uniform={};
    for(const name of ['screen','pitch','source','pointer','pulses','count','time','start','paper','night'])
      uniform[name]=gl.getUniformLocation(program,name);
    buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(let i=0;i<2;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,i?2:4,gl.FLOAT,false,24,i*16);
      gl.vertexAttribDivisor(i,1);
    }
    texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.uniform3fv(uniform.paper,rgb('paper'));gl.uniform3fv(uniform.night,rgb('night'));
  }
  let cx,cy,w,h,sx,sy,clock=0,raf=0,timer=0,last=0,enter=true,visible=false,dirty=true;
  let x=0,y=0,tx=0,ty=0,hover=0,target=0;
  const still=()=>reduced.matches;
  function compose(){
    const bounds=section.getBoundingClientRect(),b=button.getBoundingClientRect();
    w=bounds.width;h=bounds.height;
    if(!w||!h)return;
    cx=b.left+b.width/2-bounds.left;cy=b.top+b.height/2-bounds.top;
    const radius=min(b.width,b.height*1.24)*.318;
    const dpr=min(devicePixelRatio,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    const lines=[],range=document.createRange();
    for(const el of section.querySelectorAll('h2,p,.flow a,.flow span')){
      range.selectNodeContents(el);
      for(const r of range.getClientRects())lines.push([r.left-bounds.x,r.top-bounds.y,r.right-bounds.x,r.bottom-bounds.y]);
    }
    hint.textContent=matchMedia('(pointer:coarse)').matches?'Tap':'Click';
    hint.style.left=b.width/2-radius*.76-hint.offsetWidth+'px';
    hint.style.top=b.height/2-radius*.71-hint.offsetHeight+'px';
    cols=Math.ceil(w/(w<600?4.4:7.7));sx=w/cols;
    const rows=Math.ceil(h/(sx/.55));sy=h/rows;
    instances=cols*rows;
    const map=new Float32Array(6*instances);
    let i=0;
    for(let j=0;j<rows;j++){
      const shift=floor(seed(j+51)*text.length);
      for(let k=0;k<cols;k++){
        const px=(k+.5)*sx,py=(j+.5)*sy;
        const lum=luminance((px-cx)/radius,(py-cy)/radius,seed(i));
        let edge=min(1,py/32,(h-py)/32);
        for(const box of lines){
          if(py<box[1]-20||py>box[3]+20)continue;
          const distance=max(box[0]-px,px-box[2],box[1]-py,py-box[3]);
          edge=min(edge,max(.08,distance/8));
        }
        map[i++]=px;map[i++]=py;map[i++]=letters.indexOf(text[(shift+k)%text.length]);
        map[i++]=lum;map[i++]=seed(i+1);map[i++]=edge;
      }
    }
    type();
    if(!program){
      const g=canvas.getContext('2d');if(!g)return;
      g.setTransform(dpr,0,0,dpr,0,0);
      for(let k=0;k<map.length;k+=6){
        g.globalAlpha=max(.01,map[k+3])**.6*map[k+5];
        g.drawImage(atlas,map[k+2]*cell,0,cell,cell,map[k]-sx/2,map[k+1]-sy/2,sx,sy);
      }
      button.disabled=true;hint.hidden=true;
      return;
    }
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bufferData(gl.ARRAY_BUFFER,map,gl.STATIC_DRAW);
    gl.uniform2f(uniform.screen,w,h);gl.uniform2f(uniform.pitch,sx,sy);gl.uniform2f(uniform.source,cx,cy);
  }
  const allowed=()=>visible&&!document.hidden&&!dialog.open&&!gl?.isContextLost();
  function render(now){
    raf=0;if(!allowed())return;
    if(dirty){if(!gl)setup();compose();dirty=false}
    if(!program||!instances)return;
    const fixed=still(),dt=last?max(0,(now-last)/1000):0;
    last=now;
    if(!fixed)clock+=dt;
    if(fixed||clock>span/1000+.5)enter=false;
    if(fixed){waves.length=0;hover=target=0}
    const follow=1-exp(-14*dt);
    x+=(tx-x)*follow;y+=(ty-y)*follow;hover+=(target-hover)*(1-exp(-6*dt));
    while(waves.length&&now-waves[0].time>=span)waves.shift();
    waves.forEach((p,i)=>{data[i*3]=p.x;data[i*3+1]=p.y;data[i*3+2]=max(0,(now-p.time)/span)});
    button.classList.toggle('wave',waves.length>0);
    gl.uniform1f(uniform.start,enter?clock*1000/span:-1);
    gl.uniform1f(uniform.time,fixed?0:clock);
    gl.uniform3f(uniform.pointer,x,y,hover);
    gl.uniform1i(uniform.count,waves.length);gl.uniform3fv(uniform.pulses,data);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,instances);
    if(!fixed){
      if(enter||waves.length||abs(hover-target)>.002||target&&hypot(x-tx,y-ty)>.4)raf=requestAnimationFrame(render);
      else timer=setTimeout(wake,115);
    }
  }
  function wake(){
    clearTimeout(timer);
    if(!allowed()){cancelAnimationFrame(raf);raf=last=0;return}
    if(!raf)raf=requestAnimationFrame(render);
  }
  function locate(e){
    const b=section.getBoundingClientRect();
    return {x:e.clientX-b.left,y:e.clientY-b.top};
  }
  section.onpointermove=e=>{
    if(e.pointerType==='touch'||still())return;
    ({x:tx,y:ty}=locate(e));
    if(!target&&hover<.01){x=tx;y=ty}
    target=1;wake();
  };
  section.onpointerleave=()=>{target=0;if(!still())wake()};
  section.addEventListener('click',e=>{
    if(still()||e.target.closest('a'))return;
    const point=e.detail?locate(e):{x:cx,y:cy};
    if(waves.length===16)waves.shift();
    waves.push({...point,time:performance.now()});wake();
  });
  const rebuild=()=>{dirty=true;wake()};
  new ResizeObserver(rebuild).observe(section);document.fonts.ready.then(rebuild);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();wake()});
  canvas.addEventListener('webglcontextrestored',()=>{setup();rebuild()});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(section);
  document.addEventListener('visibilitychange',wake);
  reduced.addEventListener('change',wake);
  new MutationObserver(wake).observe(dialog,{attributes:true,attributeFilter:['open']});
})();
