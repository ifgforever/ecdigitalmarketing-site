// The officer offers each choice in turn. The links stay in the document
// and the illustration still works without animation, scripting or canvas.
(() => {
  'use strict';
  const scene=document.querySelector('.offer-scene');
  if(!scene || !window.IntersectionObserver || !window.Path2D) return;
  const image=scene.querySelector('img');
  const links=[...scene.querySelectorAll('.offer-link')];
  const pause=scene.querySelector('button');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=document.createElement('canvas');
  canvas.width=1250;
  canvas.height=625;
  canvas.setAttribute('aria-hidden','true');
  canvas.className='offer-host';
  const c=canvas.getContext('2d');
  if(!c) return;

  // Coordinates are in the 1250 x 625 source art. Draw overlapping parts
  // in depth order, with the elbow and cuff as separate pivots.
  const mask={
    body:new Path2D('M530 255 L579 245 Q627 290 676 245 L729 261 L759 312 L753 383 L774 454 L771 483 L787 553 L800 625 H460 L451 509 L480 470 L488 399 L521 312 Z'),
    head:new Path2D('M430 0 H810 V226 L677 240 Q661 272 631 272 Q600 267 576 241 L430 228Z'),
    upper:[
      new Path2D('M270 299 H511 L525 346 L505 394 L490 435 L475 477 L468 547 L362 574 Q288 562 295 486 Z'),
      new Path2D('M747 309 H997 L967 516 Q954 579 861 575 L768 523 L762 467 L765 414 L738 355 Z')
    ],
    lower:[
      new Path2D('M195 409 L336 440 Q383 464 364 533 Q357 555 330 560 L260 570 L171 468 Z'),
      new Path2D('M1056 406 L914 443 Q863 466 890 542 Q905 571 949 567 L1090 480 Z')
    ],
    hand:[
      new Path2D('M0 347 H187 L211 414 Q231 463 182 472 H0Z'),
      new Path2D('M1250 347 H1060 L1042 414 Q1021 458 1068 471 H1250Z')
    ]
  };
  const joints=[
    {shoulder:[464,382],elbow:[340,503],wrist:[198,442],palm:[105,380]},
    {shoulder:[786,386],elbow:[910,505],wrist:[1052,442],palm:[1145,380]}
  ];
  function part(path) {
    c.save();
    c.clip(path);
    c.drawImage(image,0,0);
    c.restore();
  }
  function joint([x,y],angle,sx=1,sy=1) {
    c.translate(x,y);
    c.rotate(angle);
    c.scale(sx,sy);
    c.translate(-x,-y);
  }
  function arm(i,reach) {
    const sign=i===0 ? 1 : -1;
    const {shoulder,elbow,wrist,palm}=joints[i];
    c.save();
    joint(shoulder,sign*.067*reach);
    part(mask.upper[i]);
    // The forearm turns towards the camera. Its projected length shortens
    // as the hand moves closer and grows in perspective.
    joint(elbow,sign*.18*reach,1-.39*reach,1+.075*reach);
    part(mask.lower[i]);
    joint(wrist,0,1/(1-.39*reach),1/(1+.075*reach));
    joint(wrist,-sign*.218*reach,1+.21*reach,1+.21*reach);
    part(mask.hand[i]);
    const m=c.getTransform();
    const x=m.a*palm[0]+m.c*palm[1]+m.e;
    const y=m.b*palm[0]+m.d*palm[1]+m.f;
    c.restore();
    return [x-palm[0],y-palm[1]];
  }
  function blinkEye(x,y,angle,closed) {
    if(closed<=0) return;
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    const lid=c.createLinearGradient(0,-18,0,16);
    lid.addColorStop(0,'#205754');
    lid.addColorStop(.66,'#5b9d86');
    lid.addColorStop(1,'#3b726a');
    c.beginPath();
    c.moveTo(-30,1);
    c.quadraticCurveTo(-5,-34,30,2);
    c.quadraticCurveTo(0,-34+63*closed,-30,1);
    c.fillStyle=lid;
    c.fill();
    c.beginPath();
    c.moveTo(-30,1);
    c.quadraticCurveTo(0,-34+63*closed,30,2);
    c.strokeStyle='#071c24';
    c.lineWidth=3;
    c.stroke();
    c.restore();
  }
  function pose(time,left,right) {
    c.clearRect(0,0,1250,625);
    const lean=right-left;
    const breath=Math.sin(time*2.3);
    const neck=c.createLinearGradient(582,0,675,0);
    neck.addColorStop(0,'#09383a');
    neck.addColorStop(.7,'#31705e');
    neck.addColorStop(1,'#65c4b9');
    c.fillStyle=neck;
    c.fillRect(580,227,95,51);
    part(mask.body);
    const offsets=[arm(0,left),arm(1,right)];
    c.save();
    c.translate(3*lean,breath*1.65+2.8*Math.abs(lean));
    joint([626,263],lean*.076+.009*breath);
    part(mask.head);
    const blink=Math.max(0,1-Math.abs((time+.7)%3.17-1.88)/.119);
    blinkEye(582,155,.37,blink);
    blinkEye(676,151,-.44,blink);
    for(const x of [477,771]) {
      const intensity=x===477?left:right;
      const radius=23+17*intensity;
      const g=c.createRadialGradient(x,48,1,x,48,radius);
      g.addColorStop(0,'rgba(255,197,53,'+(.31+.56*intensity)+')');
      g.addColorStop(1,'#ff8e0000');
      c.fillStyle=g;
      c.fillRect(x-radius,48-radius,2*radius,2*radius);
    }
    c.restore();
    return offsets;
  }
  function gesture(t) {
    const u=Math.max(0,Math.min(1,t/.82,(3.75-t)/.86));
    return u*u*(3-2*u);
  }
  const cycle=7.2;
  let time=0, life=0, last=0, frame, visible=false, ready=false, paused=reduce.matches;
  let hovered=-1, focused=-1, left=0, right=0;
  function draw(now) {
    if(last && now-last<28) {
      frame=requestAnimationFrame(draw);
      return;
    }
    const dt=last ? Math.min(.09,(now-last)/1000) : 0;
    last=now;
    const hold=focused>=0 ? focused : hovered;
    if(hold<0) time=(time+dt)%cycle;
    const follow=1-Math.exp(-dt*10);
    left+=((hold<0 ? gesture(time) : Number(hold===0))-left)*follow;
    right+=((hold<0 ? gesture((time+cycle/2)%cycle) : Number(hold===1))-right)*follow;
    life+=dt;
    const offsets=pose(life,left,right);
    const unit=canvas.clientWidth/1250;
    const narrow=scene.clientWidth<630;
    links.forEach((link,i)=>{
      const lift=i===0 ? left : right;
      const [x,y]=offsets[i];
      link.style.setProperty('--reach-x',x*unit+'px');
      link.style.setProperty('--reach-y',y*unit+'px');
      link.style.setProperty('--near',1+lift*(narrow ? .055 : .115));
      link.classList.toggle('presented',lift>.62);
    });
    frame=requestAnimationFrame(draw);
  }
  function update() {
    cancelAnimationFrame(frame);
    last=0;
    if(ready && visible && !paused && !document.hidden) frame=requestAnimationFrame(draw);
    pause.setAttribute('aria-label',paused?'Play alien animation':'Pause alien animation');
    pause.title=pause.getAttribute('aria-label');
    pause.querySelector('path').setAttribute('d',paused?'M7 4L20 12 7 20Z':'M6 5h4v14H6zM14 5h4v14h-4z');
  }
  function start() {
    if(ready || !image.naturalWidth) return;
    pose(0,0,0);
    image.replaceWith(canvas);
    ready=true;
    pause.hidden=false;
    update();
  }
  links.forEach((link,i)=>{
    link.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch') hovered=i});
    link.addEventListener('pointerleave',()=>{hovered=-1});
    link.addEventListener('focus',()=>{focused=i});
    link.addEventListener('blur',()=>{focused=-1});
  });
  pause.addEventListener('click',()=>{
    paused=!paused;
    update();
  });
  reduce.addEventListener?.('change',()=>{
    paused=reduce.matches;
    if(paused && ready) {
      time=left=right=0;
      pose(0,0,0);
      for(const link of links) {
        link.removeAttribute('style');
        link.classList.remove('presented');
      }
    }
    update();
  });
  document.addEventListener('visibilitychange',update);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    update();
  }).observe(scene);
  if(image.complete) start();
  else image.addEventListener('load',start,{once:true});
})();
