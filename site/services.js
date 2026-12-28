// The document keeps the service copy and URLs. Enhance that list in place.
(() => {
  'use strict';
  const section = document.querySelector('.star-services');
  if (!section) return;
  const stage = section.closest('.star-stage');
  const orbit = stage.querySelector('.orbit');
  const projection = section.querySelector('.projection');
  const articles = [...section.querySelectorAll('.service-details article')];
  const selector = section.querySelector('.selector');
  const reel = selector.querySelector('.reel');
  const [prev, next] = selector.querySelectorAll('.dial button');
  const count = selector.querySelector('.dial span');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px)');
  const total = articles.length;
  const {sin, cos, PI, abs, floor, min, max, round} = Math;
  const tau = PI * 2;
  if (!total || !window.ResizeObserver || !window.IntersectionObserver ||
      !projection.getContext('2d') || !orbit.getContext('2d')) return;

  function disc(ctx,x,y,r,color) {
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.fill();
  }
  function glow(ctx,x,y,w,h,color) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);
    g.addColorStop(1,'transparent');
    ctx.fillStyle=g;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  function ellipse(ctx,x,y,rx,ry,rotation,color,thickness=1) {
    ctx.strokeStyle=color;
    ctx.lineWidth=thickness;
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,rotation,0,tau);
    ctx.stroke();
  }

  // Stars at different depths and a curved, backlit horizon below the audit.
  function drawOrbit(canvas,w,h) {
    const p=canvas.getContext('2d');
    let seed=138;
    function rand() {
      seed=(1664525*seed+1013904223)>>>0;
      return seed/4294967296;
    }
    p.clearRect(0,0,w,h);
    glow(p,w*.73,h*.36,w*.47,454,'#12459569');
    glow(p,w*.15,h*.51,w*.4,550,'#1127686b');
    for(let i=0;i<w*h/1240;i++) {
      const x=rand()*w,y=rand()*h,r=.27+rand()**6*1.3;
      p.globalAlpha=(.22+rand()*.6)*min(1,y/98);
      if(r>1.3) glow(p,x,y,7,7,'#359aff');
      disc(p,x,y,r,i%6?'#b9dcff':'#ffe2b1');
      if(i%53===0) {
        glow(p,x,y,8,.7,'#b6edff');
        glow(p,x,y,.7,8,'#b6edff');
      }
    }
    p.globalAlpha=1;
    const rise=min(130,max(78,w*.092));
    const edge=x=>h-rise+rise*1.03*(2*x/w-1)**2;
    const sun=w*.61, horizon=edge(sun);
    glow(p,sun,horizon,w*.64,rise*2.4,'#095ee2bc');
    glow(p,sun,horizon,228,120,'#218bffda');
    glow(p,sun,horizon,114,58,'#7df6ff');
    for(const [line,color] of [[32,'#057aff19'],[16,'#118bff35'],[7,'#44baff75'],[3,'#80e7ff'],[1,'#f1ffff']]) {
      p.beginPath();
      for(let x=0;x<=w+4;x+=4) p.lineTo(x,edge(x));
      p.lineWidth=line;
      p.strokeStyle=color;
      p.stroke();
    }
    for(let x=0;x<w;x++) {
      const y=edge(x);
      const g=p.createLinearGradient(0,y,0,y+rise);
      g.addColorStop(0,'#80eaff');
      g.addColorStop(.026,'#298cf4');
      g.addColorStop(.16,'#0d418c');
      g.addColorStop(.49,'#061938');
      g.addColorStop(1,'#030a19');
      p.fillStyle=g;
      p.fillRect(x,y,1,rise+1);
      for(let j=0;j<6;j++) {
        const d=rand();
        const land=sin(x*.064+d*15)+sin(x*.021-d*9)+.75*sin(x*.014+d*29);
        if(land<.82) continue;
        p.fillStyle=rand()>.9?'#ffca71aa':'#75aeff2a';
        p.fillRect(x,y+d*rise,1+rand()*2,.45+rand()*.7);
      }
    }
    p.globalCompositeOperation='lighter';
    glow(p,sun,horizon,135,8,'#60bfff');
    glow(p,sun,horizon,42,17,'#bcfaff');
    glow(p,sun,horizon,w*.34,1.6,'#b9faff');
    p.globalCompositeOperation='source-over';
  }

  // Project a latitude/longitude mesh and luminous satellites onto the console.
  function hologram(canvas,phase,drawIcon) {
    const p=canvas.getContext('2d');
    p.save();
    p.setTransform(canvas.width/480,0,0,canvas.height/220,0,0);
    p.clearRect(0,0,480,220);
    p.translate(240,94);
    glow(p,0,5,210,124,'#0266f575');
    glow(p,0,95,164,26,'#19baff63');
    for(let j=0;j<5;j++) {
      const r=[137,123,116,96,65][j];
      p.setLineDash(j===1?[3,6]:j===3?[55,9]:[]);
      p.lineDashOffset=phase*60;
      ellipse(p,0,98,r,r*.146,0,['#279cff69','#5dfaff','#2eaaff80','#70e4ffcb','#3fbaff9e'][j],j===3?2:1);
    }
    p.setLineDash([]);
    const beam=p.createLinearGradient(0,10,0,97);
    beam.addColorStop(0,'#22dbff00');
    beam.addColorStop(1,'#28eaff44');
    p.fillStyle=beam;
    p.beginPath();
    p.moveTo(-108,10);p.lineTo(108,10);p.lineTo(26,98);p.lineTo(-26,98);p.fill();
    glow(p,0,98,78,5,'#6ceaff');
    glow(p,0,98,24,3,'white');
    const size=75;
    p.save();
    p.rotate(-.24);
    const sphere=p.createRadialGradient(-24,-33,4,0,0,size);
    sphere.addColorStop(0,'#195394');
    sphere.addColorStop(.6,'#082757');
    sphere.addColorStop(.89,'#0a3c7b');
    sphere.addColorStop(1,'#2bafffb8');
    disc(p,0,0,size,sphere);
    p.lineWidth=.8;
    p.strokeStyle='#60eaff65';
    function gridPoint(a,b) {
      const x=cos(b)*sin(a), z=cos(b)*cos(a);
      p.lineTo(x*size,(sin(b)*.966+z*.258)*size);
    }
    for(let j=0;j<24;j++) {
      const a=j*tau/24+phase;
      if(cos(a)<-.2) continue;
      p.beginPath();
      for(let k=0;k<=40;k++) gridPoint(a,PI*(k/40-.5));
      p.stroke();
    }
    for(let j=-6;j<=6;j++) {
      p.beginPath();
      for(let k=0;k<=56;k++) gridPoint(PI*(k/56-.5),j*.228);
      p.stroke();
    }
    p.restore();
    ellipse(p,0,0,size,size,0,'#83f1ff',1.3);
    ellipse(p,0,0,size+5,size+5,0,'#119cee80');
    for(const sign of [-1,1]) {
      p.save();
      p.rotate(sign*.31);
      ellipse(p,0,0,152,34,0,sign===1?'#5faeff6b':'#94eaffae');
      const a=phase*sign+(sign===1?2.75:.04);
      const x=152*cos(a),y=34*sin(a);
      glow(p,x,y,19,19,sign===1?'#ff7e20':'#13dcff');
      disc(p,x,y,4.2,sign===1?'#ffc778':'#94faff');
      disc(p,x,y,2,'white');
      p.restore();
    }
    for(let i=0;i<42;i++) {
      const a=i*2.4, d=92+(i*13)%98;
      const x=d*cos(a),y=d*sin(a)*.44;
      disc(p,x,y,i%3===0?1.45:.8,i%7===0?'#ffc077':'#66d4ffbd');
    }
    glow(p,0,0,72,72,'#020d27');
    disc(p,0,0,44,'#041b42de');
    ellipse(p,0,0,44,44,0,'#8bdcff7a');
    p.scale(2.24,2.24);
    p.translate(-12,-12);
    p.lineCap=p.lineJoin='round';
    p.lineWidth=1.55;
    p.strokeStyle='#e7ffff';
    p.shadowColor='#00bdff';
    p.shadowBlur=14;
    drawIcon(p);
    p.restore();
  }

  // Use the same source paths as the service links, including circles and rects.
  function iconFor(article) {
    const paths=[...article.querySelectorAll('h3 svg > *')].map(shape=>{
      const n=attr=>Number(shape.getAttribute(attr));
      const path=new Path2D(shape.getAttribute('d')||'');
      if(shape.localName==='circle') path.arc(n('cx'),n('cy'),n('r'),0,tau);
      if(shape.localName==='rect') path.rect(n('x'),n('y'),n('width'),n('height'));
      return path;
    });
    return pen=>paths.forEach(path=>pen.stroke(path));
  }
  const icons=articles.map(iconFor);
  const pad=n=>String(n).padStart(2,'0');
  const wrap=i=>((i%total)+total)%total;
  let position=0, target=0, frame=0, entered=false;
  const buttons=articles.map((article,i)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.append(...article.querySelector('h3').cloneNode(true).childNodes);
    btn.setAttribute('aria-controls',article.id);
    btn.addEventListener('click',()=>choose(i,true));
    reel.append(btn);
    return btn;
  });
  function delta(i,center) {
    return wrap(i-center+total/2)-total/2;
  }
  function paint() {
    for(const [i,btn] of buttons.entries()) {
      const d=delta(i,position), k=abs(d);
      const angle=min(k,3.5)*.44;
      const y=Math.sign(d)*sin(angle)*(compact.matches?154:193);
      const scale=1-.035*k-.018*k*k;
      const opacity=(1-.1*k-.025*k*k)*min(1,(3-k)*1.5);
      btn.style.visibility=k>=3?'hidden':'visible';
      btn.style.opacity=max(0,opacity);
      btn.style.transform='translateY(calc(-50% + '+y+'px)) rotateX('+(-d*15)+'deg) scale('+scale+')';
      btn.style.zIndex=String(round((total-k)*10));
    }
    hologram(projection,position*.62,icons[wrap(round(position))]);
  }
  function spin(ms) {
    cancelAnimationFrame(frame);
    if(reduce.matches || !ms) {
      position=target;
      paint();
      return;
    }
    const start=performance.now(), from=position;
    function step(time) {
      const t=min(1,max(0,(time-start)/ms));
      position=target+(from-target)*(1-t)**3;
      paint();
      if(t<1) frame=requestAnimationFrame(step);
    }
    frame=requestAnimationFrame(step);
  }
  function choose(index,focus=false,ms=470) {
    const i=wrap(index);
    entered=true;
    target=round(position+delta(i,position));
    buttons.forEach((btn,k)=>{
      btn.setAttribute('aria-pressed',String(k===i));
      btn.tabIndex=k===i?0:-1;
      articles[k].hidden=k!==i;
    });
    count.innerHTML=pad(i+1)+'<small>'+pad(total)+'</small>';
    if(focus && abs(position-target)>=3) ms=0;
    spin(position===target ? 0 : ms);
    if(focus) buttons[i].focus({preventScroll:true});
  }
  prev.addEventListener('click',()=>choose(target-1));
  next.addEventListener('click',()=>choose(target+1));
  reel.addEventListener('keydown',event=>{
    const keys={ArrowDown:target+1,ArrowUp:target-1,Home:0,End:total-1};
    if(!Object.prototype.hasOwnProperty.call(keys,event.key)) return;
    event.preventDefault();
    choose(keys[event.key],true);
  });

  // A wheel gesture belongs to the reel only after the pointer rests on it.
  // Leave wheel scrolling at both ends to the page.
  let overSince=Infinity, lastWheel=-Infinity, waitUntil=0, movement=0;
  reel.addEventListener('pointerenter',()=>{overSince=performance.now()});
  reel.addEventListener('pointerleave',()=>{overSince=Infinity; movement=0});
  reel.addEventListener('wheel',event=>{
    const now=performance.now();
    if(event.ctrlKey || event.metaKey || abs(event.deltaX)>abs(event.deltaY) ||
       now-overSince<350 || !event.cancelable) return;
    const dir=Math.sign(event.deltaY);
    const current=wrap(target);
    if(current+dir<0 || current+dir>=total) return;
    event.preventDefault();
    if(now-lastWheel>145 || Math.sign(movement)!==dir) movement=0;
    lastWheel=now;
    if(now<waitUntil) return;
    movement+=event.deltaY*(event.deltaMode?30:1);
    if(abs(movement)>=32) {
      choose(target+dir,reel.contains(document.activeElement));
      movement=0;
      waitUntil=now+310;
    }
  },{passive:false});

  let drag=null, blockClick=false;
  reel.addEventListener('pointerdown',event=>{
    if(event.button!==0 || !event.isPrimary) return;
    blockClick=false;
    drag={id:event.pointerId,y:event.clientY,start:target};
  });
  reel.addEventListener('pointermove',event=>{
    if(!drag || event.pointerId!==drag.id) return;
    const dy=drag.y-event.clientY;
    if(!blockClick && abs(dy)<9) return;
    entered=blockClick=true;
    reel.setPointerCapture(event.pointerId);
    cancelAnimationFrame(frame);
    position=drag.start+dy/(compact.matches?64:82);
    paint();
  });
  function release(event) {
    if(!drag || drag.id!==event.pointerId) return;
    drag=null;
    if(blockClick) {
      choose(round(position),false,240);
    }
  }
  reel.addEventListener('pointerup',release);
  reel.addEventListener('pointercancel',release);
  reel.addEventListener('click',event=>{
    if(blockClick && event.detail) {
      event.stopPropagation();
      blockClick=false;
    }
  },true);

  function sizeStage() {
    const {clientWidth:w,clientHeight:h}=stage;
    if(!w || !h) return;
    const ratio=min(1.5,devicePixelRatio,2100/w);
    orbit.width=round(w*ratio);
    orbit.height=round(h*ratio);
    orbit.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
    drawOrbit(orbit,w,h);
    paint();
  }
  section.classList.add('interactive');
  section.querySelector('.service-details').setAttribute('aria-live','polite');
  selector.hidden=projection.hidden=orbit.hidden=false;
  choose(0,false,0);
  entered=false;
  new ResizeObserver(sizeStage).observe(stage);
  const entry=new IntersectionObserver(([item])=>{
    if(!item.isIntersecting) return;
    entry.disconnect();
    if(entered || reduce.matches) return;
    entered=true;
    position=-2.75;
    buttons[0].removeAttribute('aria-pressed');
    void buttons[0].offsetWidth;
    choose(0,false,1050);
  },{threshold:.46});
  entry.observe(reel);
  const auditButton=stage.querySelector('.audit .btn-sky');
  const arrived=new IntersectionObserver(([item])=>{
    if(!item.isIntersecting) return;
    arrived.disconnect();
    if(!reduce.matches) auditButton.classList.add('lit');
  },{threshold:.95});
  arrived.observe(auditButton);
})();
