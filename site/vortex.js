// The closing scene. Wind a cloud field around a hot core, then orbit
// different layers at different speeds so the plasma shears as it contracts.
(() => {
  'use strict';
  const canvas = document.querySelector('.vortex canvas');
  if (!canvas || !window.IntersectionObserver || !window.ResizeObserver) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const {sin,cos,PI,min,max,floor,log,exp,sqrt,abs} = Math;
  const tau=2*PI;
  let seed=9703;
  function random() {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const clamp=x=>max(0,min(1,x));
  const smooth=x=>x*x*(3-2*x);
  const field=Float32Array.from({length:65536},random);
  function noise(x,y) {
    const i=floor(x), j=floor(y), u=smooth(x-i), v=smooth(y-j);
    const a=i&255, b=(i+1)&255, c=(j&255)*256, d=((j+1)&255)*256;
    return ((1-u)*field[c+a]+u*field[c+b])*(1-v)
          +((1-u)*field[d+a]+u*field[d+b])*v;
  }
  function cloud(x,y) {
    let n=0;
    for(let f=1;f>.028;f*=.51) {
      n+=f*(noise(x,y)-.5);
      x=x*2.13+22;
      y=y*2.07-57;
    }
    return n;
  }
  // Only create this texture near the viewport, in small batches.
  function* plasma(size) {
    const layer=document.createElement('canvas');
    layer.width=layer.height=size;
    const pen=layer.getContext('2d');
    const image=pen.createImageData(size,size), data=image.data;
    for(let j=0;j<size;j++) {
      if(j%4===0) yield;
      for(let i=0;i<size;i++) {
        const x=2*i/size-1, y=2*j/size-1;
        const r=sqrt(x*x+y*y);
        if(r>=1) continue;
        const a=Math.atan2(y,x)+3.6*log(r+.06);
        const u=cos(a), v=sin(a);
        const gas=cloud(6*x+17,6*y);
        const band=cloud(u*4+gas*1.1,v*4+3*r);
        const twist=a+.21*gas+.13*band;
        const stream=cloud(24*cos(twist)+r,24*sin(twist)-r);
        const arm=.5+.5*cos(3*twist+band*2+gas);
        const strands=.5+.5*sin(31*twist+stream*4+band*7);
        const density=max(0,.37+gas*.52+band*.45+stream*.35+arm*.34);
        const light=(.12+density**3*(.72+.55*strands**3))*(1.27-r)*smooth(clamp((1-r)*1.72));
        const lilac=.5+.5*sin(2*a+r*7+gas);
        const k=4*(j*size+i);
        data[k]=(12+108*lilac**3+36*light)*light;
        data[k+1]=(172-110*lilac+55*light)*light;
        data[k+2]=415*light;
        data[k+3]=255*smooth(clamp((1-r)*4));
      }
    }
    pen.putImageData(image,0,0);
    return layer;
  }
  function glow(x,y,rx,ry,color,alpha=1) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(rx,ry);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);
    g.addColorStop(1,color+'00');
    ctx.globalAlpha*=alpha;
    ctx.fillStyle=g;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  const stars=Array.from({length:1100},()=>[random(),random(),random()**7]);
  const particles=Array.from({length:440},()=>[random(),random()*tau,random(),random()**5]);
  let disk;
  function draw(t,w,h) {
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for(const [u,v,s] of stars) {
      const x=w*u, y=h*v, r=.45+1.38*s;
      ctx.globalAlpha=(.47+.29*sin(t*1.25+u*352))*min(1,v*10,(1-v)*10);
      ctx.fillStyle='#c2e6ff';
      ctx.fillRect(x,y,r,r);
      if(s>.93) glow(x,y,6,6,'#1f97ff');
    }
    ctx.globalAlpha=1;
    // A slow pressure cycle that lingers at the crest instead of flashing.
    const pressure=(.5-.5*cos(t*tau/8.4))**.65;
    const beat=sin(t*5.5)*pressure;
    const turn=t*.36-.28*sin(t*tau/8.4);
    const radius=min(w*.77,h*1.08);
    ctx.translate(w/2,h/2);
    ctx.scale(radius,radius);
    ctx.save();
    ctx.rotate(-.22);
    ctx.scale(1,.61);
    glow(0,0,1.3,.94,'#072878',.59);
    if(disk) {
      for(const [angle,size,amount] of [[turn*.64,1.28,.49],[turn+.55,1.06-.19*pressure,.8],
          [turn*1.78+2,.67-.23*pressure,.55]]) {
        ctx.save();
        ctx.rotate(angle);
        ctx.globalAlpha=amount;
        ctx.drawImage(disk,-size,-size,2*size,2*size);
        ctx.restore();
      }
    }
    // Charged particles accelerate as they lose radius. Tails follow the same curve.
    for(const [offset,phase,speed,mass] of particles) {
      const q=1-(offset+turn*(.24+.12*speed))%1;
      const r=.042+q*q*1.09;
      const a=phase-3.65*log(r+.06)+turn*.67;
      const len=.008+mass*.07+pressure*.067;
      ctx.globalAlpha=min(1,6*q,5*(1-q))*(.23+.73*mass);
      ctx.lineWidth=(.52+1.24*mass)/radius;
      ctx.strokeStyle=speed>.84?'#ffc2ee':speed>.45?'#bbfaff':'#478aff';
      ctx.beginPath();
      ctx.moveTo(r*cos(a),r*sin(a));
      ctx.lineTo((r+.25*r*len)*cos(a-len),(r+.25*r*len)*sin(a-len));
      ctx.stroke();
      if(mass>.75) glow(r*cos(a),r*sin(a),.015,.015,'#52aeff');
    }
    ctx.globalAlpha=1;
    // Thin, turbulent filaments wrap around the denser inner layers.
    for(let i=0;i<27;i++) {
      const phase=i*2.4+turn*(1.1+i%5*.24);
      const path=new Path2D();
      for(let j=0;j<=96;j++) {
        const q=j/96;
        const a=phase+3.8*q;
        const wobble=noise(5*q+i,t*.52)+.32*noise(q*30,t+i)+.23*noise(j,t*1.8+i);
        const r=(.23+.059*(i%11))*exp(-1.15*q)*(1-.17*pressure)*(.92+.105*wobble);
        path.lineTo(r*cos(a),r*sin(a));
      }
      const power=.5+.5*sin(2.4*i+2*t);
      ctx.strokeStyle=i%3?'#58cbff':'#a771ff';
      ctx.globalAlpha=.065*power;
      ctx.lineWidth=.011;
      ctx.stroke(path);
      ctx.globalAlpha=.53*power;
      ctx.lineWidth=.002;
      ctx.stroke(path);
    }
    // Brief discharges bend toward the core, reaching farther at peak charge.
    ctx.globalAlpha=1;
    for(let i=0;i<12;i++) {
      const seed=31*i;
      const power=smooth(clamp((sin(t*3.8+seed)+pressure*1.34-.58)*.72));
      if(power<.01) continue;
      const bolt=new Path2D();
      for(let j=0;j<=88;j++) {
        const q=j/88;
        const bend=cloud(q*5+seed,t*1.6);
        const a=seed+turn*1.8+2.7*q+.24*bend;
        const r=.044+(.14+.18*noise(i,turn))*power*(1-q)**2+.053*bend;
        bolt.lineTo(r*cos(a),r*sin(a));
      }
      for(const [width,alpha,color] of [[.03,.13,'#286cff'],[.011,.33,'#4b8fff'],[.002,.96,'#c6faff']]) {
        ctx.globalAlpha=power*alpha;
        ctx.lineWidth=width;
        ctx.strokeStyle=color;
        ctx.stroke(bolt);
      }
    }
    ctx.restore();
    ctx.globalAlpha=1;
    const pulse=.57+.92*pressure+.045*beat;
    for(let i=0;i<42;i++) {
      const a=i*2.4+turn*.25;
      const extent=.14+.48*noise(i,t*.64);
      ctx.save();
      ctx.rotate(a);
      glow(0,0,extent*pulse,.001+noise(i,1)*.005,'#64abff',.32*pressure);
      ctx.restore();
    }
    glow(0,0,.38,.33,'#1759ff',.74);
    glow(0,0,.22*pulse,.18*pulse,'#00bfff',.87);
    glow(0,0,.14*pulse,.13*pulse,'#54ecff');
    glow(0,0,.094*pulse,.092*pulse,'#ffffff');
    glow(0,0,.8,.0036,'#3885ff',.62);
    glow(0,0,.46*pulse,.011,'#68ccff',.5);
    glow(0,0,.23,.0025,'#ffffff',.83);
    ctx.restore();
  }

  // Playback is independent of the flight, reel and audit controls.
  const stage=canvas.parentElement, button=stage.querySelector('button');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let playing=!reduce.matches, visible=false, near=false;
  let w=0,h=0, frame=0, last=0, elapsed=playing?0:3.2;
  let builder;
  function tick(now) {
    frame=0;
    if(!disk) {
      builder ||= plasma(w<620?512:896);
      const deadline=performance.now()+6;
      do { disk=builder.next().value; } while(!disk && performance.now()<deadline);
      if(!disk) {
        frame=requestAnimationFrame(tick);
        return;
      }
      builder=null;
      button.hidden=false;
    }
    if(!visible) return;
    if(!last || now-last>=1000/32) {
      if(last && playing) elapsed+=min(.08,(now-last)/1000);
      last=now;
      draw(elapsed,w,h);
    }
    if(playing) frame=requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    last=0;
    if(!document.hidden && w && (visible || (!disk && near))) frame=requestAnimationFrame(tick);
  }
  function setPlaying(value) {
    playing=value;
    button.setAttribute('aria-label',playing?'Pause vortex':'Play vortex');
    button.querySelector('path').setAttribute('d',playing?
      'M6 5h4v14H6zM14 5h4v14h-4z':'M6 3L21 12 6 21Z');
    schedule();
  }
  new ResizeObserver(()=>{
    w=canvas.clientWidth;
    h=canvas.clientHeight;
    if(!w || !h) return;
    const ratio=min(devicePixelRatio||1,1.65,1800/w);
    canvas.width=Math.round(w*ratio);
    canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    schedule();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{
    near=entry.isIntersecting;
    schedule();
  },{rootMargin:'1200px 0px'}).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    schedule();
  }).observe(canvas);
  document.addEventListener('visibilitychange',schedule);
  button.addEventListener('click',()=>setPlaying(!playing));
  reduce.addEventListener?.('change',()=>setPlaying(!reduce.matches));
  setPlaying(playing);
  stage.hidden=false;
})();
