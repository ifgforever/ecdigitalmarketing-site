// A self-contained flight for the EC homepage and the offline draft.
(() => {
  'use strict';
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const canvas = hero.querySelector('.tunnel');
  const ctx = canvas.getContext('2d', {alpha:false});
  if (!ctx || !window.ResizeObserver || !window.IntersectionObserver) return;
  const list = hero.querySelector('.trio');
  const panels = [...list.children];
  const controls = hero.querySelector('.flight-controls');
  const [toggle, ...steps] = controls.querySelectorAll('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 720px)');
  const {sin, cos, PI, abs, min, max} = Math;
  const tau = PI * 2;
  const clamp = x => max(0, min(x, 1));
  function ease(x) {
    x = clamp(x);
    return x*x*(3-2*x);
  }
  let seed = 38971;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function texture(size, draw) {
    const layer = document.createElement('canvas');
    layer.width = layer.height = size;
    const pen = layer.getContext('2d');
    pen.translate(size/2, size/2);
    draw(pen);
    return layer;
  }
  function glow(pen,x,y,rx,ry,color,opacity=1) {
    pen.save();
    pen.translate(x,y);
    pen.scale(rx,ry);
    const g = pen.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);
    g.addColorStop(1,'transparent');
    pen.fillStyle=g;
    pen.globalAlpha *= opacity;
    pen.fillRect(-1,-1,2,2);
    pen.restore();
  }

  // Cache the machined bulkhead so the moving gates cost one image draw each.
  const gate = texture(1280, p => {
    function arc(r,a,b,width,color) {
      p.beginPath();
      p.arc(0,0,r,a,b);
      p.strokeStyle=color;
      p.lineWidth=width;
      p.stroke();
    }
    arc(522,0,tau,94,'#02091a');
    for (let i=0;i<144;i++) {
      const a=i*tau/144, b=a+tau/144-.002;
      arc(536,a,b,55,['#082556','#092041','#0b3064','#06183a'][i%4]);
      arc(504,a,b,7,'#275386');
      for(let j=0;j<14;j++) {
        const u=a+rand()*.032;
        arc(510+rand()*51,u,u+.003+rand()*.008,rand()*9+1,rand()>.7?'#215693':'#020f27');
      }
      if(i%6!==0) arc(554,a,b,3,'#2480c1');
      if(i%3) arc(492,a,a+.023,6,'#136bbb');
      if(i%12===0) {
        arc(528,a,b,134,'#030f23');
        arc(524,a+.006,b-.006,120,'#193965');
        arc(522,a+.009,b-.009,116,'#05102b');
        arc(490,a+.017,b-.017,36,'#ff8c44');
        arc(490,a+.019,b-.019,33,'#ffefad');
      }
    }
    arc(474,0,tau,2,'#4995ce');
    arc(569,0,tau,3,'#0b4c8e');
    for(let i=0;i<12;i++) {
      const a=i*tau/12+.062;
      const b=a+.428;
      for(const [width,alpha] of [[74,.12],[42,.23],[22,.44],[13,.85]]) {
        arc(487,a,b,width,'rgba(0,136,255,'+alpha+')');
      }
      arc(487,a,b,7,'#4adfff');
      arc(487,a,b,3,'#e0ffff');
      arc(510,a,b-.11,1.5,'#42b7ff');
      arc(562,a,a+.08,4,'#4fcfff');
    }
  });
  const rails = texture(1600,p => {
    for(let i=0;i<820;i++) {
      p.save();
      p.rotate(rand()*tau);
      const w=1+rand()**4*53;
      p.fillStyle=['#051532','#071e40','#041026','#0e3266','#030c1a','#124887'][i%6];
      p.globalAlpha=.25+rand()*.6;
      p.beginPath();
      p.moveTo(0,0);
      p.lineTo(800,-w/2);
      p.lineTo(800,w/2);
      p.fill();
      p.restore();
    }
  });
  const debris = Array.from({length:1180},(_,i)=>{
    const a=rand()*tau;
    const streak = i<440;
    return {x:cos(a), y:sin(a), z:rand()*5,
      w:streak ? .0008+rand()*.004 : .002+rand()**2*.068,
      length:.02+rand()**2*.83,
      speed:streak ? 1.5+rand()*1.4 : 1,
      color:streak ? ['#b8faff','#398fff','#11cfff','#1183ff','#ff914c','#71b6ff'][i%6]
        : ['#082654','#041025','#0c3977','#15558e','#071a39','#178ad9'][i%6],
      light:streak, opacity:.16+rand()*.82};
  });
  let width, height, mobile, middle, span, shade;
  function tunnel(x,y,unit,travel,bank,boost) {
    ctx.save();
    ctx.fillStyle='#02091b';
    ctx.fillRect(0,0,width,height);
    ctx.translate(x,y);
    ctx.rotate(bank);
    const size = Math.hypot(width,height)*.76;
    ctx.drawImage(rails,-size,-size,size*2,size*2);
    glow(ctx,0,0,unit*1.45,unit*1.25,'#096afb',.74);
    const speed = 1+boost*1.9;
    for (const d of debris) {
      const z = .065+(d.z+5-(travel*d.speed)%5)%5;
      const r = unit/z;
      const inner = unit/(z+d.length*(d.light?speed*.35:1));
      if(inner>size) continue;
      ctx.globalAlpha = d.opacity*min(1,(5.065-z)*1.6);
      ctx.strokeStyle=d.color;
      ctx.lineWidth=max(.55,d.w*r);
      ctx.beginPath();
      ctx.moveTo(d.x*inner,d.y*inner);
      ctx.lineTo(d.x*r,d.y*r);
      ctx.stroke();
    }
    ctx.globalAlpha=1;
    // Equal distances in space give accelerating apparent motion at the camera.
    for(let i=5;i>=0;i--) {
      const z = (i+1)*1.13-travel%1.13;
      const r = 1.32*unit/z;
      if(r*.7>size) continue;
      ctx.globalAlpha = (1-ease((z-3)/3.78))*.91;
      ctx.drawImage(gate,-r,-r,2*r,2*r);
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='lighter';
    glow(ctx,0,0,unit*.54,unit*.54,'#0064ff',.8);
    glow(ctx,0,0,unit*.29,unit*.29,'#009bff',.94);
    glow(ctx,0,0,unit*.17,unit*.17,'#a0ffff');
    glow(ctx,0,0,unit*.087,unit*.087,'white');
    glow(ctx,0,0,unit*1.55,unit*.014,'#32aaff',.74);
    ctx.restore();
    ctx.fillStyle=shade;
    ctx.fillRect(0,0,width,height);
  }

  // Soft clouds and bands come from a periodic field of random values.
  const noiseMap = Float32Array.from({length:65536},rand);
  function noise(x,y) {
    const i=Math.floor(x), j=Math.floor(y);
    const a=ease(x-i), b=ease(y-j);
    const row=(j&255)*256, below=((j+1)&255)*256;
    const l=i&255, r=(i+1)&255;
    return (noiseMap[row+l]*(1-a)+noiseMap[row+r]*a)*(1-b)
         + (noiseMap[below+l]*(1-a)+noiseMap[below+r]*a)*b;
  }
  function cloud(x,y) {
    let value=0, amplitude=.5;
    for(let i=0;i<6;i++){
      value+=amplitude*noise(x,y);
      x=x*2.07+73;
      y=y*2.04+17;
      amplitude*=.53;
    }
    return value;
  }
  function disc(p,x,y,r,col) {
    p.fillStyle=col;
    p.beginPath();
    p.arc(x,y,r,0,tau);
    p.fill();
  }
  // Spread the star system texture work over the flight to keep startup fast.
  const sky=texture(1024,()=>{});
  const planet=texture(1024,()=>{});
  function* buildSky() {
    let p=sky.getContext('2d');
    const img=p.createImageData(1024,600);
    for(let y=0;y<600;y++) {
      if(y%10===0) yield;
      for(let x=0;x<1024;x++) {
        const n=cloud(x/119,y/91);
        const gas=cloud(x/103+n*2,y/82+n*3);
        const band=(y-260+(x-512)*.28)/154+1.8*(n-.5);
        const intensity=Math.exp(-2.5*band*band)*Math.pow(gas,3.5)*3;
        const tint=noise(x/220,y/211);
        const k=4*(y*1024+x);
        img.data[k]=3+intensity*(50+200*tint)+n*8;
        img.data[k+1]=6+intensity*(85-25*tint)+n*13;
        img.data[k+2]=20+intensity*(250-73*tint)+n*31;
        img.data[k+3]=255;
      }
    }
    p.putImageData(img,0,212);
    for(let i=0;i<3700;i++) {
      const x=rand()*1024-512,y=rand()*600-300,r=.21+rand()**8*.91;
      p.globalAlpha=.2+rand()*.76;
      if(r>1) glow(p,x,y,6,6,'#51a2ff',.7);
      disc(p,x,y,r,['#9cd3ff','#cde7ff','#ffe6bf','white'][i%4]);
    }
    yield;
    p=planet.getContext("2d");
    {
      const radius=222;
      const img=p.createImageData(2*radius,2*radius);
      for(let j=0;j<radius*2;j++) {
        if(j%16===0) yield;
        for(let i=0;i<radius*2;i++) {
          const x=(i-radius)/radius, y=(j-radius)/radius;
          const d=x*x+y*y;
          if(d>1) continue;
          const z=Math.sqrt(1-d);
          const lat=y+z*.17+.018*cloud(x*9,y*13);
          const streak=cloud(x*3,lat*36);
          const band=noise(1,lat*16)*.64+streak*.6;
          const light=Math.pow(clamp(-x*.97+y*.17+z*.06),.63);
          const haze=Math.pow(1-z,3.8);
          const k=(j*radius*2+i)*4;
          img.data[k]=5+light*(96+157*band)+haze*(48+78*light);
          img.data[k+1]=12+light*(48+153*band)+haze*115;
          img.data[k+2]=35+light*(42+137*band)+haze*210+13*band;
          img.data[k+3]=255;
        }
      }
      function rings(front) {
        p.save();
        p.scale(1,.16);
        for(let r=266;r<505;r+=1.3) {
          if((r>396&&r<408)||(r>458&&r<463)) continue;
          p.beginPath();
          p.arc(0,0,r,front?0:PI,front?PI:tau);
          p.lineWidth=1.65;
          p.globalAlpha=(r<310 ? .24 : r<396 ? .8 : .48)*(.4+.6*rand());
          p.strokeStyle=r<396?'#f7ceae':'#98aeeb';
          p.stroke();
        }
        p.restore();
      }
      glow(p,0,0,374,374,'#4b8ff7');
      rings(false);
      const body=texture(444,pen=>pen.putImageData(img,0,0));
      p.drawImage(body,-radius,-radius);
      rings(true);
    }
  }
  const cache=buildSky();
  let ready=false;
  function system(elapsed) {
    const drift=ease(elapsed/6.5);
    const w=max(width,height*1.72)*(1+.09*drift);
    const starX=width*(mobile ? .4 : .513), starY=middle-span*.112;
    ctx.save();
    ctx.drawImage(sky,width/2-w/2,middle-w*.293,w,w*.586);
    for(let i=0;i<82;i++) {
      const r=(.11+(i*.617%1)*.57)*(1+.28*drift);
      const x=starX+width*cos(i*22.84)*r, y=starY+height*sin(i*22.84)*r;
      ctx.globalAlpha=.54+.44*sin(elapsed*2+i);
      disc(ctx,x,y,.6+i%3*.45,'#dcf4ff');
      if(i%7===0) {
        glow(ctx,x,y,9,9,'#66bdff',.67);
        glow(ctx,x,y,12,1,'white');
        glow(ctx,x,y,1,12,'white');
      }
    }
    ctx.globalAlpha=1;
    const radius=min(width*.16,span*.27);
    ctx.save();
    ctx.translate(width*((mobile ? .766 : .822)+.045*drift),middle-span*(.20+.032*drift));
    ctx.rotate(-.3);
    const sz=radius*(4+drift*.86);
    ctx.drawImage(planet,-sz/2,-sz/2,sz,sz);
    ctx.restore();
    function moon(x,y,r) {
      glow(ctx,x,y,r*1.4,r*1.4,'#009aff',.76);
      const g=ctx.createRadialGradient(x-r*.38,y+r*.1,r*.42,x-r*.24,y+r*.1,r*1.25);
      g.addColorStop(0,'#040b24');
      g.addColorStop(.52,'#10215a');
      g.addColorStop(.85,'#4698d6');
      g.addColorStop(1,'#f6fdff');
      disc(ctx,x,y,r,g);
    }
    moon(width*(.166-.065*drift),middle-span*.37,radius*.40);
    moon(width*(.279-.046*drift),middle-span*.314,radius*.13);
    moon(width*(.417-.01*drift),middle+span*.048,radius*.24);
    ctx.globalCompositeOperation='lighter';
    glow(ctx,starX,starY,radius*2.6,radius*2.6,'#ff5b18',.44);
    glow(ctx,starX,starY,radius,radius,'#ff961b',.9);
    glow(ctx,starX,starY,radius*.43,radius*.43,'#ffeeb4');
    glow(ctx,starX,starY,radius*3.7,2.3,'#ffb954');
    glow(ctx,starX,starY,radius*1.8,radius*.075,'#ff9e4c',.76);
    disc(ctx,starX,starY,radius*.128,'#fffde3');
    ctx.restore();
    ctx.fillStyle=shade;
    ctx.fillRect(0,0,width,height);
  }

  // The courier is built in local coordinates. +Z points towards the nose,
  // +Y towards the canopy. Bank, steer, then project from the chase camera.
  function courier(x,y,scale,yaw,roll,pitch,boost,time,shine) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    const cr=cos(roll),sr=sin(roll),cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
    function project([a,b,c]) {
      const u = cr*a-sr*b, v = sr*a+cr*b;
      const depth = c*cy-u*sy;
      const f = 18/(18+depth*cp-v*sp);
      return [(u*cy+c*sy)*f, -(v*cp+depth*sp)*f];
    }
    function plate(color,points,edge='#06142b',weight=.018) {
      ctx.beginPath();
      for(const point of points) ctx.lineTo(...project(point));
      ctx.closePath();
      ctx.fillStyle=color;
      ctx.fill();
      if(edge) {
        ctx.lineWidth=weight;
        ctx.strokeStyle=edge;
        ctx.stroke();
      }
    }
    function line(color,w,...points) {
      ctx.beginPath();
      for(const point of points) ctx.lineTo(...project(point));
      ctx.lineWidth=w;
      ctx.strokeStyle=color;
      ctx.stroke();
    }
    const order = yaw>0?[-1,1]:[1,-1];
    const steel = '#4f7293', ice='#b2d4e6', shadow='#172c48', graphite='#081321';
    const orange='#ff7325', lamp='#ffebb6';
    // Swept wings, control surfaces and outboard lights.
    for(const s of order) {
      const wing=(color,...points)=>plate(color,points.map(([a,b,c])=>[a*s,b,c]));
      wing(shadow,[.8,0,2.65],[5.05,.28,-2.3],[4.6,.15,-2.6],[1,-.32,-1.56]);
      wing(steel,[.8,.09,2.65],[5.05,.28,-2.3],[4.45,.23,-2.28],[1,-.1,-1.45]);
      wing(ice,[1.15,.13,2.36],[4.7,.28,-1.91],[4.3,.26,-1.81],[1.34,.1,.82]);
      wing('#85a5c4',[1.93,.09,.28],[3.67,.23,-1.33],[2.63,.12,-1.11],[1.86,.08,-.63]);
      wing(graphite,[2.24,.04,-.95],[4.2,.23,-1.95],[4.3,.23,-2.13],[2.17,.03,-1.56]);
      wing('#60829d',[2.4,.06,-1.13],[3.54,.16,-1.72],[3.64,.16,-1.88],[2.33,.04,-1.59]);
      wing(orange,[3.38,.24,-.45],[3.65,.25,-.75],[3.52,.21,-1.65],[3.25,.18,-1.58]);
      wing(shadow,[4.1,.25,-1.32],[4.93,.93,-2.34],[5.07,.29,-2.48],[4.35,.22,-2.38]);
      wing(ice,[4.1,.25,-1.32],[4.93,.93,-2.34],[4.88,.65,-2.32],[4.4,.24,-1.99]);
      for(let i=0;i<6;i++) {
        line(graphite,.038,[s*(2.26+i*.13),.13+i*.011,-.16-i*.135],[s*(2.23+i*.13),.11+i*.011,-.76-i*.081]);
      }
      line('#88ecff',.026,[s*1.45,.16,2.01],[s*4.92,.32,-2.18]);
      line('#ffb548',.05,[s*4.38,.26,-2.37],[s*4.83,.3,-2.47]);
      const [tx,ty]=project([s*4.7,.27,-2.46]);
      glow(ctx,tx,ty,.74,.18,orange);
      glow(ctx,tx,ty,.32,.07,lamp);
    }
    // Tapered fuselage sections, from the prow to the rear armour.
    function hull(rows,palette) {
      const sections=rows.map(([z,w,h,base])=>[
        [-w,base,z],[-w*.67,base+h*.77,z],[-w*.36,base+h,z],
        [w*.36,base+h,z],[w*.67,base+h*.77,z],[w,base,z]]);
      for(let i=1;i<sections.length;i++) {
        const a=sections[i-1], b=sections[i];
        for(const j of (yaw>0?[0,1,2,3,4]:[4,3,2,1,0])) {
          plate(palette[j],[a[j],a[j+1],b[j+1],b[j]]);
        }
      }
      plate(shadow,sections[sections.length-1]);
    }
    hull([[5.8,.08,.1,.04],[3.4,.68,.46,0],[1.5,1.18,.8,-.14],
      [-.65,1.34,.94,-.22],[-1.86,.97,.68,-.16],[-2.33,.73,.51,-.17]],
      [steel,'#9cbcd2','#d7f4ff',ice,'#385474']);
    hull([[3.36,.25,.1,.4],[1.56,.72,.73,.56],[.5,.78,.78,.6],[-.24,.72,.45,.62]],
      ['#092343','#145381','#6fcefc','#204469','#081531']);
    hull([[.55,.78,.8,.57],[.19,.83,.84,.52],[-.67,.91,.77,.4],[-1.91,.68,.5,.28]],
      [shadow,steel,'#bfdaed','#7199b3',shadow]);
    for(const s of order) {
      line(orange,.072,[s*.25,1.39,.4],[s*.31,1.18,-.62],[s*.23,.81,-1.86]);
      line('#446180',.12,[s*.45,.89,-1.88],[s*.44,.55,-2.42]);
    }
    for(let i=0;i<6;i++) {
      line(graphite,.082,[-.17,1.11-i*.053,-.94-i*.16],[.17,1.11-i*.053,-.94-i*.16]);
    }
    plate(graphite,[[-.74,.46,-2.26],[.74,.46,-2.26],[.49,-.28,-2.38],[-.49,-.28,-2.38]]);
    for(let i=-2;i<=2;i++) {
      line('#ff5115',.11,[i*.18-.06,.18,-2.4],[i*.18+.06,.18,-2.4]);
      line(lamp,.04,[i*.18-.06,.18,-2.41],[i*.18+.06,.18,-2.41]);
    }
    const [bx,by]=project([0,.18,-2.42]);
    glow(ctx,bx,by,1.3,.23,orange,.64);

    // Twin nacelles with canted fins, radiator bands and inset exhaust rings.
    for(const s of order) {
      const fin=(color,...points)=>plate(color,points.map(([a,b,c])=>[a*s,b,c]));
      fin(shadow,[1.17,.41,.84],[1.95,1.83,-1.32],[2.06,1.91,-2.13],[1.43,.41,-1.76]);
      fin('#93b2c8',[1.19,.48,.81],[1.95,1.83,-1.32],[1.96,1.71,-1.57],[1.38,.53,-.69]);
      fin(orange,[1.88,1.68,-1.12],[1.95,1.83,-1.32],[2.06,1.91,-2.13],[1.96,1.67,-2.08]);
      const cx=s*1.38;
      function ring(z,r,n=20) {
        return Array.from({length:n},(_,i)=>[cx+r*cos(i*tau/n),r*sin(i*tau/n),z]);
      }
      let prev=ring(2.24,.19);
      const bands=[[1.34,.46,ice],[.22,.635,steel],[-.25,.65,orange],
        [-1.15,.66,ice],[-1.34,.67,shadow],[-1.53,.69,steel],
        [-1.67,.65,graphite],[-2,.605,shadow],[-2.1,.64,steel],[-2.33,.58,graphite]];
      for(const [z,r,base] of bands) {
        const next=ring(z,r);
        for(let k=0;k<20;k++) {
          const j=(k+1)%20;
          const light=sin((k+.5)*tau/20);
          const color=light<.01?graphite:light<.5?shadow:light<.78?steel:base;
          plate(color,[prev[k],next[k],next[j],prev[j]],'#0d233c',.012);
        }
        prev=next;
      }
      plate('#253b55',prev,ice,.022);
      plate(graphite,ring(-2.34,.515),steel,.052);
      plate('#0076fa',ring(-2.355,.433),'#38dfff',.046);
      plate('#cbffff',ring(-2.36,.34),'#71ebff',.07);
      const [ex,ey]=project([cx,0,-2.36]);
      const power=.86+boost*1.65+.045*sin(47*time+s);
      ctx.save();
      ctx.translate(ex,ey);
      ctx.globalCompositeOperation='lighter';
      glow(ctx,0,0,1.32,1.32,'#007bff',.74);
      glow(ctx,0,0,2.8,.055,'#3ebaff',.85);
      ctx.rotate(Math.atan2(sp-cy*.08,-sy+s*.095));
      if(boost>0) {
        glow(ctx,0,0,2.2,2.2,'#178bff',boost*.86);
        glow(ctx,0,0,4.4,.14,'#91edff',boost);
      }
      ctx.scale(power,1+boost*.56);
      for(const [r,len,col] of [[.56,8,'#005dff'],[.32,5,'#009fff'],[.18,2.4,'#aafaff']]) {
        const g=ctx.createLinearGradient(0,0,len,0);
        g.addColorStop(0,col);
        g.addColorStop(1,'transparent');
        ctx.fillStyle=g;
        ctx.beginPath();
        ctx.moveTo(0,-r);
        ctx.lineTo(len,-r*.64);
        ctx.lineTo(len,r*.64);
        ctx.lineTo(0,r);
        ctx.fill();
      }
      glow(ctx,0,0,.6,.46,'white');
      if(boost>0) {
        for(let k=0;k<6;k++) {
          const spark=(time*3.2+k*.17)%1;
          glow(ctx,spark*3.4,(k%2?1:-1)*(.30+.11*spark),.48,.026,'#cafaff',boost*(1-spark));
        }
      }
      ctx.restore();
    }
    if(shine>0 && shine<1) {
      ctx.globalCompositeOperation='lighter';
      const fx=(shine-.5)*9;
      const [u,v]=project([fx,.36,-abs(fx)*.57]);
      glow(ctx,u,v,1.28,1.28,'#85eaff',sin(shine*PI));
      glow(ctx,u,v,.055,1.04,'white',sin(shine*PI));
      glow(ctx,u,v,1.79,.043,'white',sin(shine*PI));
    }
    ctx.restore();
  }

  const duration=6.5;
  const end=duration*panels.length;
  let clock=0, playing=!reduced.matches, visible=false, last=0, request=0;
  let active=-1;
  function draw() {
    if (!width || !height) return;
    const n = min(panels.length-1,Math.floor(clock/duration));
    const index = n%panels.length;
    const phase = clock/duration-n;
    const turn = index===2 ? 0 : ease((phase-.77)/.23);
    const shine = index===0 ? ease((clock%3-.38)/1.48) : 0;
    panels[0].style.setProperty('--shine', (shine*210-55)+'%');
    panels[0].style.setProperty('--flash', String(sin(PI*shine)));
    // The burn starts at the second signal and tails off outside the last gate.
    const burn = ease((clock-6.22)/.94)*(1-ease((clock-13.38)/.94));
    const exit = ease((clock-12.43)/1.55);
    const beyond = max(0,clock-duration*2);
    const boost = sin(PI*turn);
    const direction = index===1?-1:1;
    const side = direction*(1-2*turn);
    const travel = .4+clock*.49+.84*(n+turn)+max(0,clock-duration)*.93;
    const unit = mobile ? width*.61 : min(width*.49,height*.96);
    const horizon = middle-(mobile ? span*.13 : height*.04);
    const pan = sin(clock*.83);
    const vx = width*(.5+(mobile ? .025 : .043)*side+.013*pan);
    const vy = horizon+.016*height*sin(clock*1.4);
    if(exit<1) {
      tunnel(vx,vy,unit,travel,.035*pan-.09*side-.12*boost*direction,boost+burn);
    }
    if(!ready) {
      do { ready=cache.next().done; } while(exit>0 && !ready);
    }
    if(exit>0) {
      const opening=Math.hypot(width,height)*exit**2;
      ctx.save();
      if(exit<1) {
        ctx.beginPath();
        ctx.arc(vx,vy,opening,0,tau);
        ctx.clip();
      }
      system(beyond);
      ctx.restore();
      if(exit<1) {
        const r=opening*1.34;
        ctx.drawImage(gate,vx-r,vy-r,r*2,r*2);
        glow(ctx,vx,vy,unit*.62,unit*.62,'#98e2ff',sin(exit*PI)*.74);
      }
    }

    const scale = (mobile ? min(width*.62,span*1.36) : min(width*.356,span*1.33))/11;
    const sx = width*(.5+(mobile ? .059 : .128)*side+.017*sin(clock*1.33));
    const sy = middle+span*((mobile ? .09 : .105)+.04*cos(clock*1.66)-.12*boost);
    const cruise = ease((clock-13)/5.8);
    courier(sx,sy+span*.05*exit,scale*(1-.26*boost-.11*burn-.25*cruise+.026*pan),
      -.36*side+.04*pan+.12*cruise,
      .16*side+.062*sin(clock*1.51)+.54*direction*boost,.4+.033*sin(clock*1.1),max(.58*boost,burn),clock,shine);

    // Fade the thruster light behind the navigation.
    const fade=ctx.createLinearGradient(0,middle+span*.28,0,middle+span*.65);
    fade.addColorStop(0,'#020a1a00');
    fade.addColorStop(1,'#020a1acf');
    ctx.fillStyle=fade;
    ctx.fillRect(0,middle,width,height-middle);
    const next=(index+1)%3;
    const current = turn>.5 ? next : index;
    if(current!==active) {
      steps.forEach((step,i)=>{
        if(i===current) step.setAttribute('aria-current','step');
        else step.removeAttribute('aria-current');
        panels[i].setAttribute('aria-hidden',String(i!==current));
      });
      active=current;
    }
    panels.forEach((panel,i)=>{
      const incoming=i===next;
      const amount = incoming ? ease((turn-.33)/.67) : i===index ? 1-ease(turn/.57) : 0;
      const offset = (1-amount)*(incoming?1:-1);
      const sign = i===1?-1:1;
      panel.style.opacity=amount;
      panel.style.visibility=amount?'visible':'hidden';
      panel.style.transform=mobile ?
        'translate(-50%,'+(-offset*34)+'px) scale('+(1-offset*.24)+')' :
        'translate('+offset*sign*73+'%,-50%) rotateY('+sign*(5+offset*38)+'deg) scale('+(1-offset*.58)+')';
      const progress=i<index ? 1 : i===index ? phase : 0;
      steps[i].style.setProperty('--progress',progress);
    });
  }
  function resize() {
    if(!hero.clientWidth) return;
    width=hero.clientWidth;
    height=hero.clientHeight;
    mobile=narrow.matches;
    // On phones reserve a row below the flyby for the tallest caption.
    const reserved = mobile ? max(...panels.map(panel=>panel.offsetHeight))+18 : 0;
    span=max(1,list.clientHeight-reserved);
    middle=list.offsetTop+span/2;
    const ratio=min(devicePixelRatio||1,1.6,1920/width);
    canvas.width=Math.round(width*ratio);
    canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    shade=ctx.createLinearGradient(0,0,0,height);
    shade.addColorStop(0,'#030b1bf7');
    shade.addColorStop(max(.02,(middle-span*.5)/height-.055),'#030e20da');
    shade.addColorStop(middle/height,'#00102b00');
    shade.addColorStop(min(.98,(middle+span*.52)/height),'#020b1ba6');
    shade.addColorStop(1,'#030b1bfd');
    draw();
  }
  function tick(now) {
    if(last) clock=min(end,clock+min(.12,(now-last)/1000));
    last=now;
    draw();
    if(clock>=end) {
      playing=false;
      schedule();
    } else request=requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(request);
    last=0;
    if(visible && playing && !document.hidden) request=requestAnimationFrame(tick);
    const label=clock>=end?'Replay flight':playing?'Pause flight':'Play flight';
    toggle.title=label;
    toggle.setAttribute('aria-label',label);
    toggle.querySelector('path').setAttribute('d',clock>=end ?
      'M5 4v3a9 9 0 1 1-1 9l2-1a7 7 0 1 0 1-6h4v2H3V4z' : playing ?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3L21 12 6 21Z');
  }
  toggle.addEventListener('click',()=>{
    if(clock>=end) clock=0;
    playing=!playing;
    // Pause on a readable frame, even during a handoff between captions.
    if(!playing && clock<duration*2 && clock%duration>duration*.77) {
      clock=station(active);
      draw();
    }
    schedule();
  });
  function station(i) {
    return i*duration+(playing ? 0 : [1,2,4][i]);
  }
  steps.forEach((step,i)=>step.addEventListener('click',()=>{
    clock=station(i);
    draw();
    schedule();
  }));
  reduced.addEventListener?.('change',()=>{
    playing=!reduced.matches;
    if(!playing) clock=station(max(0,active));
    draw();
    schedule();
  });
  document.addEventListener('visibilitychange',schedule);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    schedule();
  }).observe(hero);
  const observer=new ResizeObserver(resize);
  for(const el of [hero,list,...panels]) observer.observe(el);
  controls.hidden=canvas.hidden=false;
  hero.classList.add('flying');
  resize();
  schedule();
})();
