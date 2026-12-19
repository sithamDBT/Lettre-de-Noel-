(() => {
  'use strict';
  const A=window.Chandelier, C=window.NOEL, T=C.time;
  const {smooth,clamp,random}=A;
  const {sin,cos,min,max,sqrt,PI}=Math;
  const tau=2*PI;
  const fract=x=>x-Math.floor(x);

  // L'intégrale du fondu de vitesse maintient une trajectoire continue à l'ouverture.
  function clock(time) {
    const age=time-T.center, d=clamp((time-T.open)/4);
    return age-.76*(4*d*d*d*(1-.5*d)+max(0,time-T.open-4));
  }

  // Branches et barbules d'un cristal, tracées à l'échelle de chaque écran.
  function crystal(style) {
    const path=new Path2D();
    for(let k=0;k<6;k++) {
      const a=k*tau/6, c=cos(a), s=sin(a);
      const point=(x,y)=>path.lineTo(c*x-s*y,s*x+c*y);
      path.moveTo(0,0);
      point(1,0);
      const split=style===0 ? .52 : .60;
      path.moveTo(.80*c+.22*s,.80*s-.22*c);
      point(split,0); point(.80,.22);
      if(style===1) {
        path.moveTo(.16*c,.16*s);
        point(.38,.22); point(.22,.38);
      } else if(style===2) {
        path.moveTo(.41*c+.15*s,.41*s-.15*c);
        point(.26,0);point(.41,.15);
      }
    }
    return path;
  }

  function pearl(color) {
    const buff=document.createElement('canvas');
    buff.width=buff.height=36;
    const c=buff.getContext('2d');
    const g=c.createRadialGradient(18,18,0,18,18,18);
    g.addColorStop(0,color);
    g.addColorStop(.21,color+'d0');
    g.addColorStop(.43,color+'46');
    g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(0,0,36,36);
    return buff;
  }

  function createSnow(canvas) {
    const ctx=canvas.getContext('2d');
    const {density=1,speed=1}=C.snow||{};
    const colors=[C.colors.snow||'#fff2d6',C.colors.gold,C.colors.wax];
    const grains=colors.map(pearl), paths=[0,1,2].map(crystal);
    const rand=random(C.ascii.seed+325);
    const field=[];
    let w,h,ratio,count,span,unit,still=false,painted=false;

    function resize() {
      w=canvas.clientWidth;h=canvas.clientHeight;
      ratio=min(window.devicePixelRatio||1,2,sqrt(3200000/max(1,w*h)));
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      span=min(w,h);unit=min(1.15,max(.75,h/820));
      count=Math.round(min(205,max(78,w*h/7980))*max(0,min(3,density)));
      still=painted=false;
      // Deux suites à faible discrépance évitent les amas sans imposer de grille.
      while(field.length<count) {
        const i=field.length, star=i%8===0;
        const z=star ? .54+.46*rand() : rand();
        const id=star?i/8:i,kind=star?id%3:-1;
        const tint=rand()<.30?1:rand()<.5?0:2;
        const soft=!star&&i%11===1;
        field.push({
          x:fract((star ? .047 : .39)+id*.754877666+.063*rand()),
          y:fract((star ? .21 : .73)+id*.569840291+.085*rand()),
          kind,tint,z,phase:tau*rand(),wave:.23+.41*rand(),
          spin:(rand()-.5)*.49, drift:.52+.8*rand(),
          size:star?3.5+z*2.4:soft?3.7+z*3.1:.99+z*1.72,
          alpha:star ? .58+.31*rand() : soft ? .12+.13*rand() : .28+.54*rand(),
          fall:(.68+.46*rand())*(9+19*z),
          extra:i%5===3
        });
      }
    }

    function render(time,reduced=false,camera={}) {
      if(time<T.center || !count || !w || !h) {
        if(painted) ctx.clearRect(0,0,canvas.width,canvas.height);
        painted=still=false;
        return;
      }
      if(still && reduced) return;
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,canvas.width,canvas.height);
      painted=true;still=reduced;
      const t=reduced?0:clock(time)*max(0,speed);
      const yaw=reduced?0:sin(camera?.yaw||0),pitch=reduced?0:sin(camera?.pitch||0);
      const zoom=reduced?0:max(-.2,min(.35,(camera?.zoom||1)-1));
      const appear=smooth(T.center,T.center+3.1,time);
      const reading=reduced ? 0 : smooth(T.open-1,T.open+4,time);
      const transform=smooth(T.transform-1,T.transform+2,time)*(1-smooth(T.open-2,T.open+1,time));
      const fullness=smooth(T.left-.7,T.left+3.25,time)*(1-smooth(T.transform-1,T.transform+2,time));
      const power=reduced ? .52 : appear*(.78+.22*fullness-.39*transform-.25*reading);
      const width=(w+38)/min(1,1+zoom), height=(h+38)/min(1,1+zoom);
      const radius=min(w*.34,C.ascii.height*h*.39)*(1+.57*zoom);
      const wind=sin(.22*t)*.018*span;
      ctx.lineCap=ctx.lineJoin='round';
      for(let i=0;i<count;i++) {
        const f=field[i];
        if(f.extra && (reduced||!fullness)) continue;
        const wave=t*f.wave+f.phase;
        // La caméra tourne autour du chandelier. Les plans lointains glissent plus loin.
        const parallax=1.30-.83*f.z;
        const depth=1+zoom*(.28+.46*f.z);
        const dx=(wind+(5+10*f.z)*unit*f.drift*sin(wave)+5*cos(.38*wave+f.phase))
          -yaw*span*.25*parallax;
        const dy=t*f.fall*unit+2*sin(.72*wave)-pitch*span*.29*parallax;
        const x=(fract(f.x+dx/width)-.5)*width*depth;
        const y=(fract(f.y+dy/height)-.5)*height*depth;
        // Dégager l'axe du chandelier sans tracer de contour lumineux autour de lui.
        const u=x/radius, v=y/(.35*h);
        const open=smooth(.55,1.45,u*u+v*v);
        const shade=reading+(1-reading)*(.045+.955*open);
        const twinkle=.82+.12*sin(1.7*wave)+.06*cos(.73*t+f.phase);
        const alpha=power*f.alpha*shade*twinkle*(f.extra?fullness:1);
        if(alpha<.012) continue;
        const px=x+w*.5,py=y+h*.5;
        const r=f.size*unit*depth;
        ctx.globalAlpha=alpha;
        if(f.kind<0) {
          ctx.setTransform(ratio,0,0,ratio,0,0);
          ctx.drawImage(grains[f.tint],px-r,py-r,2*r,2*r);
        } else {
          const angle=f.phase+t*f.spin+.21*sin(wave);
          const c=cos(angle)*r*ratio, s=sin(angle)*r*ratio;
          const tilt=.83+.17*cos(.6*wave);
          ctx.setTransform(c,s,-s*tilt,c*tilt,px*ratio,py*ratio);
          ctx.strokeStyle=colors[f.tint];
          ctx.lineWidth=.77/r;
          ctx.stroke(paths[f.kind]);
        }
      }
      ctx.setTransform(1,0,0,1,0,0);
      ctx.globalAlpha=1;
    }
    resize();
    return {resize,render};
  }
  A.createSnow=createSnow;
})();
