(() => {
  'use strict';
  const A=window.Chandelier,C=window.NOEL;
  const {smooth,mix,random,indices,clamp,dx}=A;
  const {sin,cos,hypot,PI,min,max,abs}=Math;
  const marks=indices('.:-;+=0*$#%&@');
  // Même repère pour les caractères qui se posent et les plis en papier.
  function envelopeWidth(w,h) { return min(.835*w, .708*h, 570); }
  function createFlight(scene) {
    const rand=random(C.ascii.seed+25), count=scene.cells.length;
    const rows=Math.round(Math.sqrt(count/2.42));
    const cols=count/rows;
    const targets=[];
    // Les arrondis par ligne gardent une correspondance un pour un, quelle que soit la densité.
    for(let j=0;j<rows;j++) {
      const n=Math.round((j+1)*cols)-Math.round(j*cols);
      for(let i=0;i<n;i++) {
        const u=(i+.5)/n-.5, v=(j+.5)/rows-.5;
        const x=abs(u), r=hypot(u,(v-.056)/1.6);
        const flap=.157-1.312*x-v, lower=.5-1.08*(.5-x)-v;
        const edge=i===0||i===n-1||j===0||j===rows-1;
        const seam=abs(flap)<.019 || (flap<0&&abs(lower)<.018);
        const seal=r<.084;
        const hot=seal? abs(r-.064)<.009 : edge||seam;
        const shade=flap>0?.73+.25*(-v-u):lower>0?.39+.13*cos(13*v):.62-.14*u;
        const b=hot?1.32:seal?.79+.26*rand():shade*(.68+.46*rand())*(flap<0&&flap>-.061?.42:1);
        const glyph=hot? (seal?11:edge? (i===0||i===n-1?16:8):u<0?15:14) : marks[min(12,Math.floor(b*9+rand()*2))];
        targets.push({u,v,seal,hot,b,glyph,rank:u+.5*(rand()-.5)});
      }
    }
    const cells=scene.cells.map(p=>({p,rank:p.x+108*(rand()-.5)})).sort((a,b)=>a.rank-b.rank);
    targets.sort((a,b)=>a.rank-b.rank);
    cells.forEach(({p},i)=>{
      const dest=targets[i];
      const phi=Math.atan2(p.y-206,p.x), radius=hypot(p.x,p.y-206);
      const side=rand()<.22?-1:1, phase=rand()*2*PI;
      const start=.012+smooth(0,420,p.y)*.159+.104*rand();
      const arrival=.625+.151*rand()+.04*(1-2*abs(dest.u))+(dest.seal?.045:0);
      p.flight={dest,phi,side,radius,phase,start,arrival,
        spread:rand(), lane:rand(), flicker:rand(), spin:.64+.48*rand()};
    });
    let progress, width, reachX, reachY, size, reduced, now;
    function move(p,light,glyph,draw) {
      const f=p.flight,d=f.dest;
      const u=clamp((progress-f.start)/(f.arrival-f.start));
      const b=smooth(0,1,u);
      if(u===0) {draw(p.x,p.y,p.mat,light,glyph);return}
      const tx=width*d.u, ty=width*d.v/1.6;
      if(u===1) {draw(tx,206+ty,d.seal?9:d.hot?1:8,d.b,d.glyph,size);return}
      if(reduced) {
        const w=smooth(.3,.72,progress);
        draw(p.x,p.y,p.mat,(1-w)*light,glyph);
        draw(tx,206+ty,d.seal?9:8,d.b*w,d.glyph,size);
        return;
      }
      // Les caractères quittent leur surface, suivent des orbites inclinées,
      // puis décélèrent en rejoignant la face, les coutures et le cachet.
      const orbit=sin(PI*b), turn=f.phi+f.side*b*f.spin*4.58;
      const bend=turn+.36*sin(f.phase+b*4);
      const r=.34+.32*f.lane+.27*(f.radius/209);
      const z=sin(bend)*f.spread;
      const arcX=cos(bend)*reachX*r;
      const arcY=(sin(turn)*(.37+.39*f.spread)+.16*sin(bend*3+f.phase))*reachY*r;
      const x=mix(mix(p.x,tx,b),arcX,orbit)+orbit*12*sin(f.phase+8*b);
      const y=mix(mix(p.y-206,ty,b),arcY,orbit)+orbit*(.18*x-17*cos(5*b+f.phase));
      const out=smooth(0,.29,u), approach=smooth(.6,1,u);
      const gleam=.61+.37*z+.19*cos(now*3.1+f.phase)+.24*f.flicker;
      const br=mix(mix(light,gleam,out),d.b,approach);
      const mat=approach>f.lane?(d.seal?9:d.hot?1:8):out>f.flicker?(f.lane<.27?5:1):p.mat;
      const g=approach>f.flicker?d.glyph:glyph;
      draw(x,206+y,mat,br,g,mix(1,size,b)*(1+orbit*(z*.37-.08)));
    }
    function extras(draw,glow) {
      if(reduced) return;
      const light=smooth(.41,.78,progress);
      glow(0,206+width*.035,.16*width,.12*width,.24*light);
    }
    function frame(time,still) {
      now=time; reduced=still;
      progress=clamp((time-C.time.transform)/(C.time.open-C.time.transform));
      width=envelopeWidth(scene.width,scene.height)/scene.scale;
      reachX=min(scene.width*.46/scene.scale,416);
      reachY=min(scene.height*.45/scene.scale,325);
      size=width/cols/dx;
      return {move,extras,loss:smooth(0,.235,progress)};
    }
    return {frame};
  }
  Object.assign(A,{createFlight,envelopeWidth});
})();
