(() => {
  'use strict';
  const A=window.Chandelier,C=window.NOEL;
  const {smooth,clamp,alphabet,materials,inks,dx,dy}=A;
  const {min,max,sqrt,pow,hypot,cos,exp}=Math;
  // Une table de glyphes teintés évite des milliers de changements de police par image.
  const levels=36, tile=20, row=alphabet.length, maxLight=1.55;
  function makeAtlas() {
    const atlas=document.createElement('canvas');
    atlas.width=row*tile; atlas.height=levels*materials.length*tile;
    const ctx=atlas.getContext('2d');
    const strip=document.createElement('canvas');
    strip.width=atlas.width;strip.height=tile;
    const pen=strip.getContext('2d');
    pen.textAlign='center'; pen.textBaseline='middle';
    pen.font='500 13.8px Menlo, Monaco, Consolas, monospace';
    pen.shadowColor=pen.fillStyle='#fff'; pen.shadowBlur=3.5;
    for(let j=0;j<alphabet.length;j++) pen.fillText(alphabet[j],(j+.5)*tile,.5*tile+1);
    // Dessiner une seule fois les ombres, puis teinter les bandes de l’atlas.
    ctx.fillStyle=ctx.createPattern(strip,'repeat');
    ctx.fillRect(0,0,atlas.width,atlas.height);
    ctx.globalCompositeOperation='source-atop';
    for(let m=0;m<materials.length;m++) {
      const hex=parseInt(C.colors[materials[m]].slice(1),16);
      const rgb=[hex>>16,(hex>>8)&255,hex&255];
      for(let i=0;i<levels;i++) {
        const b=maxLight*i/(levels-1);
        ctx.fillStyle='rgb('+rgb.map((v,k)=>{
          const shine=max(0,b-1)*(m===2||m===9?.19:m===0||m===1?.49:.82);
          return Math.round(min(255,v*min(1,b)+(255-v)*shine*1.9));
        }).join(',')+')';
        ctx.fillRect(0,(m*levels+i)*tile,atlas.width,tile);
      }
    }
    return atlas;
  }
  // Les normales et les trois mèches sont dans le repère courant de la caméra.
  // Le lobe spéculaire se déplace donc sur le métal au cours du travelling.
  function illuminate(p,fs,zoom) {
    const {nx,ny,nz,X,Y,Z}=p;
    const vz=845/zoom-Z, inv=1/sqrt(X*X+Y*Y+vz*vz);
    const vx=-X*inv,vy=-Y*inv,vz1=vz*inv;
    const face=max(0,nx*vx+ny*vy+nz*vz1);
    const wax=p.mat===4;
    let v=0;
    for(let i=0;i<3;i++) {
      const f=fs[i];
      if(f.power<=.001)continue;
      const lx=f.X-X,ly=f.Y-Y,lz=f.Z-Z;
      const d2=lx*lx+ly*ly+lz*lz+1, d=sqrt(d2),r=1/d;
      const x=lx*r,y=ly*r,z=lz*r;
      const front=36+f.spread*555;
      const reach=1-smooth(front*.30,front+92,d);
      const power=f.power*(.1+.9*reach);
      const q=1/(1+d2/49300);
      const diff=max(0,nx*x+ny*y+nz*z);
      const hx=x+vx,hy=y+vy,hz=z+vz1;
      const spec=max(0,(nx*hx+ny*hy+nz*hz)/sqrt(hx*hx+hy*hy+hz*hz+.0001));
      const b=spec*spec,b2=b*b,b4=b2*b2;
      if(wax) {
        v+=power*(q*(.41+.49*face+.31*diff+.27*b2)+.61*exp(-d2/7600));
      } else {
        const fresnel=1-face;
        const metal=.32+.235*face+.46*diff+.16*fresnel*fresnel;
        const polish=1.48*b4*b4+.27*b2;
        v+=power*q*(metal+polish);
      }
    }
    const finish=wax?.621:p.mat===2?.99:p.mat===3?1.52:.87+.76*smooth(250,401,p.y);
    return v*p.shine*finish*p.coverage;
  }
  function character(p,v) {
    if(p.fixed>=0 && v>.28 && p.variation<.53) return p.fixed;
    const bank=inks[min(4,max(0,Math.floor(v*3.28+p.grain*1.35-.4)))];
    return bank[Math.floor(p.variation*bank.length)];
  }
  function createRenderer(canvas) {
    const ctx=canvas.getContext('2d');
    const atlas=makeAtlas();
    const mesh=A.sculpt(), cloud=A.samples(), projector=A.createProjector(mesh);
    // Mêmes cellules au raccord entre la vue de repos et le vol des particules.
    const cells=projector.render(A.home,C.time.transform,true).map(p=>({...p}));
    let atRest=true;
    let scale=1, ratio=1, w=0,h=0,quality=1, rescale=false;
    const tint=document.createElement('canvas');
    tint.width=tint.height=180;
    const flare=tint.getContext('2d');
    const g=flare.createRadialGradient(90,90,0,90,90,90);
    for(const [p,a] of [[0,.76],[.09,.45],[.21,.23],[.41,.10],[.72,.026],[1,0]]) g.addColorStop(p,'rgba(255,154,48,'+a+')');
    flare.fillStyle=g;flare.fillRect(0,0,180,180);
    function resize() {
      w=canvas.clientWidth;h=canvas.clientHeight;
      ratio=min(window.devicePixelRatio||1,C.ascii.maxPixelRatio, sqrt(5500000/(w*h)))*quality;
      scale=min(C.ascii.height*h/418, w*.805/315);
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      ctx.imageSmoothingEnabled=true;
      ctx.imageSmoothingQuality='low';
    }
    function draw(x,y,m,b,glyph,size=1) {
      if(b<.023) return;
      const val=min(levels-1,Math.round((levels-1)/maxLight*b));
      const u=glyph, v=m*levels+val;
      const sw=dx*2.44*size, sh=dy*1.62*size;
      ctx.drawImage(atlas,u*tile,v*tile,tile,tile,x-sw*.5,y-sh*.5,sw,sh);
    }
    function glow(x,y,r,ry,b) {
      if(b<.005) return;
      ctx.globalAlpha=clamp(b);
      ctx.drawImage(tint,x-r,y-ry,r*2,ry*2);
      ctx.globalAlpha=1;
    }
    function render(time,reduced=false,flight=null,view=A.cameraPath(time,reduced,w,h)) {
      if(rescale) {resize();rescale=false}
      const t=reduced?10:time;
      let surface=cells;
      if(!flight&&!reduced) {
        surface=projector.render(view,time,false);
        atRest=false;
      } else if(!atRest) {
        projector.render(A.home,C.time.transform,true);
        atRest=true;
      }
      const fs=projector.lamps(view,time,reduced);
      const s=ratio*scale*view.zoom;
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.setTransform(s,0,0,s,canvas.width*.5,canvas.height*.5-206*s);
      if(time<C.time.center) return;
      const strength=1-(flight?flight.loss:0);
      ctx.globalCompositeOperation='lighter';
      for(const f of fs) {
        const q=f.perspective, block=projector.occluded(f.x,f.y,q);
        const k=f.power*strength*(block?.13:1);
        glow(f.x+f.draft*.25,f.y,83*q,89*q,.61*k);
        glow(f.x+f.bend*.45,f.y,22*q,44*q,.87*k);
        glow(f.x,f.base+17*q,42*q,59*q,.37*k);
      }
      for(const p of surface) {
        const v=illuminate(p,fs,view.zoom), glyph=character(p,v);
        if(flight) flight.move(p,v,glyph,draw);
        else draw(p.x,p.y,p.mat,v,glyph);
      }
      if(strength>0) A.drawFlames((x,y,m,v,g,a,q)=>{
        if(!projector.occluded(x,y,q))draw(x,y,m,v*strength,g,a);
      },fs,cloud,t,quality);
      if(flight) flight.extras(draw,glow);
      ctx.globalCompositeOperation='source-over';
    }
    resize();
    return {render,resize,cells,get scale(){return scale},get width(){return w},get height(){return h},
      get quality(){return quality},reduce(){if(quality>.68){quality-=.17;rescale=true}}};
  }
  Object.assign(A,{createRenderer});
})();
