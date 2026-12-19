(() => {
  'use strict';
  const A=window.Chandelier,C=window.NOEL;
  const {dx,dy,random,smooth,noise}=A;
  const {cos,sin,min,max,ceil,floor,sqrt}=Math;
  const focal=845;
  // Les matrices 3 x 4 combinent le pivot local de chaque pièce et le point de vue.
  function transforms(model,view,time,reduced) {
    const {pitch,yaw,target}=view, cp=cos(pitch),sp=sin(pitch),cy=cos(yaw),sy=sin(yaw);
    const eye=[cy,0,sy,0, -sp*sy,cp,sp*cy,-cp*target, -cp*sy,-sp,cp*cy,sp*target];
    const matrices=[eye];
    const sway=reduced?0:C.camera.sway*(1-smooth(C.time.transform-2.65,C.time.transform,time));
    for(let i=0;i<model.pivots.length;i++) {
      const p=model.pivots[i], n=i+1, t=time+.7*n;
      const swing=p.crystal?.125*sin(t*2.35+n)*(.68+.32*cos(.72*t)):0;
      const a=sway*(p.crystal?swing:.024*sin(1.71*t+2*n)+.013*noise(t*1.05));
      const b=sway*(p.crystal?swing*.67:.023*cos(t*1.24+n));
      const turn=p.crystal?sin(t*.72)*.66*sway:sway*.23*sin(.89*t+n);
      const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),ct=cos(turn),st=sin(turn);
      const rot=[ca*ct-sa*sb*st,-sa*cb,ca*st+sa*sb*ct,
                 sa*ct+ca*sb*st,ca*cb,sa*st-ca*sb*ct, -cb*st,sb,cb*ct];
      const m=[];
      for(let j=0;j<12;j+=4) {
        for(let k=0;k<3;k++) m[j+k]=eye[j]*rot[k]+eye[j+1]*rot[k+3]+eye[j+2]*rot[k+6];
        m[j+3]=eye[j+3]+(eye[j]-m[j])*p.x+(eye[j+1]-m[j+1])*p.y+(eye[j+2]-m[j+2])*p.z;
      }
      matrices.push(m);
    }
    return matrices;
  }
  function createProjector(model) {
    const {vertices:v,triangles:tri}=model;
    const projected=new Float32Array(v.length);
    const cx=ceil(218/dx),cy=ceil(418/dy);
    const cols=2*cx+1,rows=2*cy+1;
    // Quatre échantillons de profondeur par caractère pour les bords fins en mouvement.
    const W=2*cols,H=2*rows, count=W*H;
    const depth=new Float32Array(count),nx=new Float32Array(count),ny=new Float32Array(count);
    const nz=new Float32Array(count),light=new Float32Array(count);
    const material=new Uint8Array(count),fixed=new Int8Array(count);
    const rand=random(C.ascii.seed+25), grid=[], visible=[];
    for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
      grid.push({x:(i-cx)*dx,y:206+(j-cy)*dy,grain:rand(),variation:rand(),mat:0,
        X:0,Y:0,Z:0,nx:0,ny:0,nz:0,shine:0,coverage:0,fixed:-1});
    }
    let distance=focal;
    function project(matrix) {
      for(let i=0;i<v.length;i+=8) {
        const x=v[i],y=v[i+1],z=v[i+2],a=v[i+3],b=v[i+4],c=v[i+5];
        const m=matrix[v[i+7]];
        const q=distance/(distance-(m[8]*x+m[9]*y+m[10]*z+m[11]));
        projected[i]=(m[0]*x+m[1]*y+m[2]*z+m[3])*q*2/dx+2*cx+.5;
        projected[i+1]=(m[4]*x+m[5]*y+m[6]*z+m[7])*q*2/dy+2*cy+.5;
        projected[i+2]=q;
        projected[i+3]=(m[0]*a+m[1]*b+m[2]*c)*q;
        projected[i+4]=(m[4]*a+m[5]*b+m[6]*c)*q;
        projected[i+5]=(m[8]*a+m[9]*b+m[10]*c)*q;
        projected[i+6]=v[i+6]*q;
      }
    }
    // Rasterisation sur le réseau ASCII, coordonnées barycentriques pondérées
    // par la perspective. Le fragment le plus proche cache les bras à l'arrière.
    function rasterize() {
      const p=projected;
      depth.fill(0);
      for(let i=0;i<tri.length;i+=5) {
        const a=tri[i]*8,b=tri[i+1]*8,c=tri[i+2]*8;
        const x=p[a], y=p[a+1],x1=p[b], y1=p[b+1],x2=p[c],y2=p[c+1];
        const left=max(0,ceil(min(x,x1,x2))),right=min(W-1,floor(max(x,x1,x2)));
        if(left>right)continue;
        const top=max(0,ceil(min(y,y1,y2))),bottom=min(H-1,floor(max(y,y1,y2)));
        if(top>bottom)continue;
        const det=(x1-x)*(y2-y)-(x2-x)*(y1-y);
        if(det<1e-6&&det>-1e-6)continue;
        const ux=(y2-y)/det,uy=(x-x2)/det,vx=(y-y1)/det,vy=(x1-x)/det;
        for(let r=top;r<=bottom;r++) {
          let u=ux*(left-x)+uy*(r-y),v=vx*(left-x)+vy*(r-y);
          let index=r*W+left;
          for(let col=left;col<=right;col++,index++,u+=ux,v+=vx) {
            if(u<-.00001||v<-.00001||u+v>1.00001) continue;
            const f=1-u-v;
            const q=p[a+2]*f+p[b+2]*u+p[c+2]*v;
            if(q<=depth[index]) continue;
            depth[index]=q;
            nx[index]=p[a+3]*f+p[b+3]*u+p[c+3]*v;
            ny[index]=p[a+4]*f+p[b+4]*u+p[c+4]*v;
            nz[index]=p[a+5]*f+p[b+5]*u+p[c+5]*v;
            light[index]=p[a+6]*f+p[b+6]*u+p[c+6]*v;
            material[index]=tri[i+3];fixed[index]=tri[i+4];
          }
        }
      }
    }
    function resolve() {
      let n=0;
      for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
        const start=j*2*W+i*2;
        let front=start;
        if(depth[start+1]>depth[front])front=start+1;
        if(depth[start+W]>depth[front])front=start+W;
        if(depth[start+W+1]>depth[front])front=start+W+1;
        const q=depth[front]; if(!q) continue;
        const p=grid[j*cols+i],mat=material[front];
        let ax=0,ay=0,az=0,L=0,sum=0,total=0;
        for(let k=0;k<4;k++) {
          const s=start+(k&1)+(k>1?W:0);
          if(depth[s]===0)continue;
          total++;
          if(q-depth[s]>.037||material[s]!==mat)continue;
          ax+=nx[s];ay+=ny[s];az+=nz[s];L+=light[s];sum+=depth[s];
        }
        const norm=1/(sqrt(ax*ax+ay*ay+az*az)||1);
        p.nx=ax*norm;p.ny=ay*norm;p.nz=az*norm;
        p.X=p.x/q;p.Y=(p.y-206)/q;p.Z=distance*(1-1/q);
        p.coverage=.23+.1925*total;
        p.mat=mat;p.shine=L/sum*(.92+.155*p.grain);p.fixed=fixed[front];
        visible[n++]=p;
      }
      visible.length=n;
      return visible;
    }
    function render(view,time,reduced) {
      distance=focal/view.zoom;
      const matrix=transforms(model,view,time,reduced);
      project(matrix);rasterize();
      return resolve();
    }
    function lamps(view,time,reduced) {
      const matrices=transforms(model,view,time,reduced);
      const d=focal/view.zoom;
      const result=A.lights(time,reduced);
      for(let j=0;j<result.length;j++) {
        const f=result[j], c=A.candles[j],m=matrices[c.group];
        const X=m[0]*c.x+m[1]*f.base+m[3];
        const Y=m[4]*c.x+m[5]*f.base+m[7];
        const Z=m[8]*c.x+m[9]*f.base+m[11];
        const q=d/(d-Z);
        f.x=X*q;f.base=206+Y*q;f.perspective=q;
        f.X=X+f.bend*.56;f.Y=Y-f.height*.44*cos(view.pitch);f.Z=Z+f.height*.44*sin(view.pitch);
        f.height*=q*cos(view.pitch); f.width*=q;f.draft*=q;f.bend*=q;
        f.y=f.base-f.height*.44;f.depth=q;
      }
      return result;
    }
    function occluded(x,y,q) {
      const ix=Math.round((x/dx+cx)*2+.5),iy=Math.round(((y-206)/dy+cy)*2+.5);
      return ix>=0&&ix<W&&iy>=0&&iy<H&&depth[ix+iy*W]>q+.019;
    }
    return {render,lamps,occluded};
  }
  A.createProjector=createProjector;
})();
