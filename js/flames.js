(() => {
  'use strict';
  const A=window.Chandelier, C=window.NOEL;
  const {smooth,mix,random,dx,dy,clamp,indices}=A;
  const {abs,exp,sin,pow,cos,sqrt,PI,max,min}=Math;
  const rand = random(C.ascii.seed+71);
  const values = Float32Array.from({length:512},()=>rand()*2-1);
  function noise(t) {
    const n=Math.floor(t), f=t-n;
    return mix(values[n&511], values[(n+1)&511], f*f*(3-2*f));
  }
  const fire=indices(".:+*+=#%@"), aura=indices(".,.'-:+*");
  // La pointe, le ventre et la puissance utilisent des fréquences distinctes.
  function lights(time,reduced) {
    return A.candles.map(({x,top,h,at},n)=>{
      const t=(reduced?0:time)+n*73.65+9;
      const age = time-C.time[at];
      const ignition=smooth(0,C.time.ignition,age);
      const flash = reduced ? 0 : .18*exp(-(((age-C.time.ignition)*4)**2));
      const draft=noise(t*1.35)*5.5+noise(t*3.1)*2.65;
      const flicker=.065*noise(4.5*t)+.029*noise(10*t)+.048*noise(1.23*t);
      const height=h*(1+.085*noise(t*2.15)+.04*noise(t*5)+flash)*pow(ignition,.72);
      return {
        x, base:top-8, y:top-8-height*.44, phase:t, draft, height, ignition,age,
        power:ignition*(1+flicker+flash), bend:noise(t*2.6+7)*2.8,
        width:(n===0?7.65:7.15)*(1+.1*noise(t*3.25+7)-.32*flicker)*sqrt(ignition),
        spread:smooth(0,C.time.reveal,age)
      };
    });
  }
  function samples() {
    const specks=[];
    for(const [id,c] of A.candles.entries()) {
      // Réseau lâche et oblique autour de chaque mèche.
      for(let j=-14;j<=14;j++) for(let i=-22;i<=22;i++) {
        const xx=(i+j*.37)*dx, yy=j*dy;
        const rad=sqrt((xx/67)**2 + (yy/61)**2);
        if(rad>1 || rand()>.86-.46*rad || yy>30 && abs(xx)<c.r+6) continue;
        if((i+j*2)%3===0 && rand()<.85) continue;
        specks.push({id,x:xx,y:yy,r:rad,g:rand(),phase:rand()*16});
      }
    }
    return {specks};
  }
  function drawFlames(draw,lights,cloud,time,quality) {
    for(let i=0;i<cloud.specks.length;i+=quality<.7?2:1) {
      const p=cloud.specks[i], f=lights[p.id];
      if(!f.power) continue;
      const r=p.r, wave=noise(time*1.8+p.phase);
      const l=(1-smooth(.09,1,r))*(.36+.82*p.g+.22*wave)*f.power;
      if(l<.047) continue;
      const k=min(7,Math.floor(l*4.8+p.g*2.5));
      const q=f.perspective;
      draw(f.x+p.x*q+f.draft*.28,f.y+p.y*q+wave*.95,5,l*.94,aura[k],.91,q);
    }
    for(const f of lights) {
      if(f.height<1) continue;
      const h=f.height;
      for(let j=0;j<=h/dy+1;j++) {
        const u=(j*dy)/h;
        if(u>1.01) break;
        const y=f.base-j*dy;
        const shape=pow(max(0,sin(PI*(.052+u*.94))),.57)*(1.36-u);
        const mid=f.x+f.draft*u*u+sin(u*PI)*f.bend*(.5+u);
        const r=max(1.15,f.width*shape);
        for(let i=-8;i<=8;i++) {
          const x=f.x+i*dx;
          const d=abs(x-mid)/r;
          if(d>1.24) continue;
          let m=5, b;
          if(u<.142 && d<1.20) {m=7; b=1.06-.22*d+.16*sin(1.1*i+f.phase*5);}
          else {
            const edge=1-smooth(.54,1.26,d);
            const hot=1-smooth(.32,.85,d+.52*u);
            b=(.19+edge*1.23)*(1-.52*smooth(.70,1.1,u));
            if(hot>.42 && u<.78) m=6;
          }
          const level=min(8,Math.floor(b*6.6));
          draw(x,y,m,b*min(m===7?.96:1.15,f.power*1.4),fire[level],m===7?1.14:1.06,f.depth);
        }
      }
      // Le cœur suit le mouvement de la mèche en continu entre les lignes.
      if(f.ignition>.2) {
        const p=f.x+f.draft*.075+f.bend*.56;
        draw(p,f.base-.31*h,6,f.power*1.45,fire[8],1.34,f.depth);
      }
    }
  }
  Object.assign(A,{lights,noise,samples,drawFlames});
})();
