(() => {
  'use strict';
  const C = window.NOEL;
  const {sin, cos, sqrt, abs, max, min, PI, hypot} = Math;
  const clamp = x => min(1, max(0, x));
  const mix = (a,b,f) => a + (b-a)*f;
  function smooth(a,b,x) {
    const t = clamp((x-a)/(b-a));
    return t*t*(3-2*t);
  }
  function random(seed) {
    let v = seed | 0;
    return () => {
      v = (v + 0x6d2b79f5) | 0;
      let t = Math.imul(v ^ v>>>15, 1|v);
      t = t + Math.imul(t ^ t>>>7, 61|t) ^ t;
      return ((t ^ t>>>14) >>> 0) / 4294967296;
    };
  }
  const density = min(1.5, max(.7, C.ascii.density));
  const dx = 3.05/density, dy = 4.65/density;
  const candles = [
    {x:0, top:65, bottom:175, r:23.8, h:53, at:'center'},
    {x:117, top:144, bottom:237, r:20.7, h:47, at:'right'},
    {x:-117, top:144, bottom:237, r:20.7, h:47, at:'left'}
  ];
  const materials = ['bronze','gold','red','crystal','wax','flame','heart','blue','paper','seal'];
  const B=0, G=1, R=2, D=3, W=4;
  const alphabet = ".,:;'-+*=#%@01/\\|()[]{}<>!$&~^oO";
  const indices = str => Array.from(str,c=>alphabet.indexOf(c));
  const inks = [
    indices(".,:;.-~'"), indices("-;:+/=\\()"), indices("|!()[]{}1/\\<>"),
    indices("o+=*0O$#%"), indices("#%&@0$@#")
  ];
  // Maillage fermé autour de l'axe Y. Chaque sommet porte sa normale, sa patine
  // et le numéro de la pièce mobile à laquelle il est solidaire.
  const tau=2*PI;
  function sculpt() {
    const verts=[], faces=[], pivots=[], rand=random(C.ascii.seed);
    let group=0;
    function vertex(x,y,z,nx,ny,nz,shine=1) {
      const n=1/(hypot(nx,ny,nz)||1);
      const index=verts.length/8;
      verts.push(x,y,z,nx*n,ny*n,nz*n,shine,group);
      return index;
    }
    function join(r1,r2,m,char='') {
      const fixed=char?alphabet.indexOf(char):-1;
      for(let j=0;j<r1.length;j++) {
        const k=(j+1)%r1.length;
        faces.push(r1[j],r2[j],r2[k],m,fixed,r1[j],r2[k],r1[k],m,fixed);
      }
    }
    function ring(n,fn) {
      const list=[];
      for(let i=0;i<n;i++) {
        const a=i*tau/n;
        list.push(fn(sin(a),cos(a),a));
      }
      return list;
    }
    function lathe(x,y,z,profile,depth=1,flutes=0,n=32) {
      for(let k=1;k<profile.length;k++) {
        const [u,r]=profile[k-1], [v,s,a=1,m=G]=profile[k];
        const rise=v-u, slope=s-r, lip=abs(slope)>rise*1.1;
        const row=(h,rad)=>ring(n,(sn,cs,t)=>{
          const tooth=flutes&&!lip?sin(t*flutes):0;
          const grain=flutes&&!lip?.91+.105*cos(t*flutes):1;
          const nx=(sn+.19*tooth*cs)*rise;
          const nz=(cs-.19*tooth*sn)*rise/depth;
          return vertex(x+rad*sn,y+h,z+depth*rad*cs,nx,-slope*.83,nz,
            a*grain*(.95+.05*cos(7*t)));
        });
        join(row(u,r),row(v,s),m,lip?(a>=1?'=':'-'):'');
      }
    }
    function gem(x,y,z,rx,ry,rz,mat=G,a=1,steps=8) {
      let last;
      for(let j=0;j<=4;j++) {
        const t=(j*.25-.5)*PI, sr=cos(t), sy=sin(t);
        const row=ring(steps,(s,c)=>vertex(x+rx*sr*s,y+ry*sy,z+rz*sr*c,s*sr,sy,c*sr,a));
        if(last) join(last,row,mat);
        last=row;
      }
    }
    // Section circulaire échantillonnée le long d'une courbe dans l'espace.
    function tube(path,radius,n,mat,a,steps) {
      let last;
      for(let i=0;i<=steps;i++) {
        const t=i/steps, [x,y,z]=path(t);
        const prev=path(max(0,t-.001)),next=path(min(1,t+.001));
        let ax=next[0]-prev[0],ay=next[1]-prev[1],az=next[2]-prev[2];
        const len=hypot(ax,ay,az)||1;
        ax/=len;ay/=len;az/=len;
        const r=typeof radius==='function'?radius(t):radius;
        const l=hypot(ax,ay)||1, ux=-ay/l, uy=ax/l;
        const row=ring(n,(s,c)=>{
          const nx=ux*s-az*uy*c,ny=uy*s+az*ux*c,nz=l*c;
          return vertex(x+r*nx,y+r*ny,z+r*nz,nx,ny,nz,a*(.95+.055*cos(t*48)));
        });
        if(last) join(last,row,mat);
        last=row;
      }
    }
    function scroll(sign,pts,z,radius,mat=G,a=1,steps=30) {
      const length=(pts.length-1)/3;
      tube(t=>{
        const i=min(length-1,Math.floor(t*length)),f=t*length-i,g=1-f;
        const [p,q,r,s]=pts.slice(i*3,i*3+4);
        const point=k=>g*g*g*p[k]+3*g*g*f*q[k]+3*g*f*f*r[k]+f*f*f*s[k];
        return [sign*point(0),point(1),typeof z==='function'?z(t):z];
      },radius,10,mat,a,steps);
    }
    function crystal(x,y,z,len) {
      group=pivots.push({x,y,z,crystal:true});
      lathe(x,y,z,[[0,1.3],[len*.4,1.1,1,B],[len*.64,4,1.12,D],[len*.86,3,.94,D],[len,0,1.44,D]],1,0,6);
      group=0;
    }
    // Le socle ovale est décoré sur les deux faces et porté par quatre pieds.
    for(const s of [-1,1]) for(const f of [-1,1]) {
      lathe(95*s,389,39*f,[[0,14],[9,16,.65,B],[16,12,.76,B],[21,7,.6,B],[25,8,.95,G],[25,0,.8,B]],.84,8,16);
    }
    lathe(0,350,0,[[0,18],[6,33,1.34],[10,56,.7,B],[14,96,1.4],[18,116,.97],
      [23,118,.73,B],[26,123,1.34],[30,122,.78,B],[35,132,1.27],[40,132,1.16],
      [44,126,.81,B],[48,115,.58,B],[51,110,.97,G],[51,0,.68,B]],.64,24,64);
    for(let i=0;i<48;i++) {
      const t=i*tau/48;
      gem(118*sin(t),373,76*cos(t),4.6,4.2,4.2,i%3===0?R:G,i%3===0?1.44:1.13);
      gem(131*sin(t),387,84*cos(t),3.7,3.8,3.7,G,1.12);
    }
    lathe(0,187,0,[[0,10],[9,15,1.05],[14,13,.7,B],[19,19,1.27],
      [29,21,1.18],[39,17,.92],[45,10,.63,B],[50,15,1.55],[54,25,1.27],
      [58,27,.64,B],[62,21,1.25],[69,16,.92],[77,21,1.17],[83,22,.95],
      [86,24,1.45],[91,19,.78,B],[96,16,.8],[100,15,1.4],
      [106,22,.86],[112,28,1.28],[122,30,.97],[131,26,.76,B],[136,19,1.1],
      [140,23,1.51],[144,22,.94],[148,18,.62,B],[161,19,.92],
      [165,26,1.29],[170,31,.94],[176,45,1.3]],1,12,40);
    for(const s of [-1,1]) {
      // Les volutes ne se trouvent pas dans le même plan que les grandes crosses.
      scroll(s,[[14,317],[71,325],[116,294],[117,251]],t=>9*sin(t*PI),t=>7.7+1.8*cos(6*t),G,1.09);
      scroll(s,[[46,319],[69,308],[57,268],[36,279],[23,286],[39,303],[41,290]],t=>8+6*sin(PI*t),t=>5.9-3.1*t,G,.98);
      scroll(s,[[65,313],[89,331],[89,351],[126,350],[141,350],[148,344],[151,333]],t=>8-21*sin(PI*.65*t),t=>5.2-t*3.1,B,1.26);
      scroll(s,[[74,317],[82,350],[109,338],[103,330],[99,326],[93,332],[98,336]],-3,t=>3.9-t*1.9,G,.93);
      gem(s*75,310,9,10,9,10,G,1.28);
      for(const side of [-1,1]) gem(s*75,310,9+10*side,4.4,4.6,4,R,1.55);
      gem(s*114,263,3,9.5,4.7,10,G,1.44);
      gem(s*151,334,-11,3.4,4.5,3.4,G,1);
      crystal(s*107,282,5,20);crystal(s*53,324,8,21);
      crystal(s*121,351,-13,17);crystal(s*143,344,-11,23);
      scroll(s,[[17,252],[28,252],[34,246],[37,239]],0,2.7,G,1.17,10);
    }
    // Une guirlande grenat épouse toute la circonférence du fût.
    const ribbon=t=>{
      const a=PI*.87-t*5.87*PI;
      const r=22.8+6.9*Math.exp(-((t-.665)**2)/.025)+1.2*cos(t*19);
      return [r*sin(a),201+t*151,r*cos(a)];
    };
    tube(ribbon,3.15,8,R,1.21,132);
    for(let j=1;j<29;j++) {
      const [x,y,z]=ribbon(j/29);
      gem(x,y,z,3.7,3.5,3.7,j%4?R:G,1.53,6);
    }
    // Chacune des trois bougies a une embase, une peau de cire irrégulière
    // et une mèche. Les coulures sont en relief sur tout le tour du cylindre.
    for(const [idx,c] of candles.entries()) {
      const {x,top,bottom,r}=c, f=idx===0?1:.9;
      const pan=[[0,0],[0,26,1.2],[3,45,1.5],[5,46,.86],[7,33,1.64],[12,31,.91],
        [16,26,1.52],[19,19,.64,B],[23,13,1.1],[27,11,.76,B],[27,0,.6,B]];
      lathe(x,bottom-3,0,pan.map(([y,w,...v])=>[y,w*f,...v]),1,15,40);
      group=pivots.push({x,y:bottom-3,z:0,candle:idx});
      c.group=group;
      const phase=idx*2.7, drops=Array.from({length:13},(_,j)=>[
        tau*j/13+phase+.14*rand(), .145+.115*rand(), .15+.22*rand()+(j%4===0?.22:0)]);
      const edge=a=>2.3*sin(3*a+phase)+1.6*cos(a*7-phase)-1.4;
      function section(t) {
        return ring(56,(sn,cs,a)=>{
          let wax=0,n=0,tip=0;
          for(const [loc,scale,len] of drops) {
            const d=2*sin((a-loc+.04*sin(t*14+phase))*.5)/scale;
            const fall=max(0,(t-len)*17);
            const b=1-d*d-fall*fall;
            if(b<=wax) continue;
            wax=b; n=d; tip=fall;
          }
          const lip=1-smooth(.09,.2,t+.023*cos(a*8-phase));
          const rad=r+2.55*lip+3.1*wax+.42*sin(a*8+t*4+phase);
          const bump=.095*sin(12*a+phase)+.61*n;
          const albedo=.86+.094*sin(6*a+phase)+.062*cos(13*a-phase)+.38*wax+.13*lip;
          return vertex(x+sn*rad,mix(top+edge(a),bottom-2,t),cs*rad,sn+bump*cs,tip*.85-.06,cs-bump*sn,albedo);
        });
      }
      let last=ring(56,(s,z)=>vertex(x,top+2,0,0,-1,0,1.15));
      const rim=ring(56,(s,z,a)=>vertex(x+(r+2.6)*s,top+edge(a),(r+2.6)*z,-s*.2,-1,-z*.2,1.06));
      join(last,rim,W);last=section(0);
      for(const t of [.055,.11,.16,.205,.245,.29,.33,.38,.43,.48,.53,.58,.63,.7,.82,1]) {
        const row=section(t); join(last,row,W);last=row;
      }
      lathe(x,top-12,0,[[0,1.35],[13,1.62,.76,B]],1,0,8);
      group=0;
    }
    return {vertices:Float32Array.from(verts),triangles:Int32Array.from(faces),pivots};
  }
  window.Chandelier={clamp,mix,smooth,random,dx,dy,candles,materials,alphabet,inks,indices,sculpt};
})();
