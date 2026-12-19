(() => {
  'use strict';
  const A=window.Chandelier,C=window.NOEL,T=C.time;
  const {mix,smooth,clamp}=A, {PI,sin,cos,min,max,hypot}=Math;
  const circle=2*PI;
  const home={yaw:0,pitch:.052,zoom:1,target:206};
  const wrap=a=>a-circle*Math.round(a/circle);
  function cameraPath(time,reduced,width,height) {
    if(reduced||time>=T.transform) return home;
    const u=clamp((time-T.left)/(T.transform-T.left));
    const turn=smooth(.088,.88,u);
    const yaw=C.camera.orbit?circle*turn:0;
    const reveal=1-smooth(T.center+.45,T.left+1.15,time);
    const arc=sin(PI*turn);
    const approach=smooth(.14,.462,u)*(1-smooth(.56,.975,u));
    const pitch=home.pitch+.029*reveal+.152*arc**2+.113*sin(yaw)**2;
    // Garder les coupelles dans le champ même sur un écran vertical.
    const scale=min(C.ascii.height*height/418,width*.805/315);
    const safe=width/(2*scale*178);
    const maxZoom=safe*(1+.175*sin(yaw)**2+.18*(1-smooth(T.center,T.right,time)));
    const zoom=min(maxZoom,1+(C.camera.closeUp-1)*(.73*reveal+approach));
    // Le premier travelling va de la mèche au chandelier. Le second s'attarde
    // sur les trois bougies pendant le tour avant de retrouver le cadrage initial.
    const target=206-(zoom-1)*(reveal>0?169:117);
    return {yaw:yaw-.18*reveal,pitch,zoom,target};
  }
  function createCamera(canvas) {
    let last=home,user=null,now=0,active=false,expire=0,until=0,pinch=0;
    const pointers=new Map();
    function take() {
      if(!user || !pointers.size&&now>until) user={...last};
      until=now+1.4;expire=until+1.65;
    }
    const distance=()=>{
      const [a,b]=pointers.values();
      return hypot(a.x-b.x,a.y-b.y);
    };
    function zoom(amount) {
      take();
      user.zoom=max(.73,min(2.35,user.zoom*amount));
      user.target=206-110*clamp((user.zoom-1)/1.07);
    }
    canvas.addEventListener('pointerdown',e=>{
      if(!active||e.button!==0||pointers.size>=2)return;
      take();
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      canvas.setPointerCapture(e.pointerId);
      if(pointers.size===2) pinch=distance();
    });
    canvas.addEventListener('pointermove',e=>{
      const prev=pointers.get(e.pointerId);
      if(!active||!prev)return;
      take();
      const dx=e.clientX-prev.x,dy=e.clientY-prev.y;
      prev.x=e.clientX;prev.y=e.clientY;
      if(pointers.size===2) {
        const d=distance();
        if(d>10&&pinch>10) zoom(d/pinch);
        pinch=d;
      } else {
        const size=min(canvas.clientWidth,canvas.clientHeight);
        user.yaw+=dx*5.65/size;
        user.pitch=max(-.39,min(.56,user.pitch+dy*1.52/size));
      }
    });
    function release(e) {
      if(pointers.delete(e.pointerId)) { until=now+1.4;expire=until+1.65; }
    }
    for(const key of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(key,release);
    canvas.addEventListener('wheel',e=>{
      if(!active)return;
      e.preventDefault();
      const speed=e.ctrlKey?.009:e.deltaMode?.032:.0017;
      zoom(Math.exp(-e.deltaY*speed));
    },{passive:false});
    window.addEventListener('keydown',e=>{
      if(!active||e.metaKey||e.ctrlKey||e.altKey)return;
      if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
        take();user.yaw+=e.key==='ArrowLeft'?-.42:.42;
      } else if(e.key==='+'||e.key==='=')zoom(1.15);
      else if(e.key==='-') zoom(1/1.15);
      else if(e.key==='0'||e.key==='Escape') {until=now;expire=now+.9}
      else return;
      e.preventDefault();
    });
    function sample(time,reduced,w,h) {
      const dt=min(.12,max(.001,time-now));now=time;
      const guided=cameraPath(time,reduced,w,h);
      const enabled=C.camera.controls&&!reduced&&time>=T.center&&time<T.transform-1.6;
      if(enabled!==active) {
        active=enabled;canvas.classList.toggle('orbit',active);
        if(!active) pointers.clear();
      }
      if(pointers.size) {until=now+1.4;expire=until+1.65}
      if(!user||time>=T.transform||reduced) {
        if(reduced||time>=T.transform)user=null;
        return last=guided;
      }
      // Rattrapage amorti par le chemin angulaire le plus court, sans saut à 360°.
      const k=max(smooth(until,expire,now),smooth(T.transform-1.6,T.transform-.1,now));
      const target={
        yaw:last.yaw+mix(wrap(user.yaw-last.yaw),wrap(guided.yaw-last.yaw),k),
        pitch:mix(user.pitch,guided.pitch,k),
        target:mix(user.target,guided.target,k),
        zoom:mix(user.zoom,guided.zoom,k)
      };
      const a=1-Math.exp(-dt*17);
      if(k===1 && absError(guided)<.01) {user=null;return last=guided}
      for(const key in target) target[key]=mix(last[key],target[key],a);
      return last=target;
    }
    function absError(g) {return Math.abs(wrap(g.yaw-last.yaw))+Math.abs(g.zoom-last.zoom)+Math.abs(g.pitch-last.pitch)}
    return {sample};
  }
  Object.assign(A,{cameraPath,home,createCamera});
})();
