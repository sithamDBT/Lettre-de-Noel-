(() => {
  'use strict';
  const C=window.NOEL,T=C.time, A=window.Chandelier;
  const canvas=document.getElementById('candles'), intro=document.getElementById('intro');
  const begin=document.getElementById('begin'), status=document.getElementById('description');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  for(const [name,value] of Object.entries(C.colors)) document.documentElement.style.setProperty('--'+name,value);
  const scene=A.createRenderer(canvas), flight=A.createFlight(scene), mail=createEnvelope();
  const camera=A.createCamera(canvas);
  const snow=A.createSnow(document.getElementById('snow'));
  mail.resize(scene.width,scene.height);
  let turnedOn=false,lastSnow=-1;
  let start=null, soft=false, done=false, request=0, dirty=true;
  let previous=0, slow=0, samples=0, lastPhase=-1;
  const descriptions=['','La bougie centrale s’allume.','La bougie de droite s’allume.',
    'Les trois flammes éclairent le chandelier.','Les caractères dorés du chandelier se rassemblent en une enveloppe.',
    'Le sceau se détache et la lettre se déplie.'];
  function frame(now) {
    request=0;
    if(start===null) return;
    const time=Math.max(0,(now-start)/1000), reduced=motion.matches;
    const view=camera.sample(time,reduced,scene.width,scene.height);
    if(time>=T.center && (dirty||time-lastSnow>(done?.047:.014))) {
      snow.render(time,reduced,view);lastSnow=time;
    }
    const phase=time>=T.open?5:time>=T.transform?4:time>=T.left?3:time>=T.right?2:time>=T.center?1:0;
    if(lastPhase!==phase) {status.textContent=descriptions[phase];lastPhase=phase}
    if(time>=T.transform&&!soft) {soft=true;window.NoelAudio?.soften()}
    if(!intro.hidden) {
      intro.style.opacity=1-A.smooth(0,T.introFade,time);
      if(time>=T.introFade) intro.hidden=true;
    }
    if(time<T.open) {
      const shouldDraw=!reduced||dirty||time-previous>.083;
      if(time>=T.center && shouldDraw) {
        const state=time>=T.transform?flight.frame(time,reduced):null;
        scene.render(time,reduced,state,view);
        if(!reduced && previous && time-previous<.12 && scene.quality>.68) {
          if(time-previous>.023) slow++;
          if(++samples>=78) {
            if(slow>33) scene.reduce();
            slow=samples=0;
          }
        }
        previous=time;
      }
    } else if(!canvas.hidden) {
      canvas.hidden=true;
      canvas.width=canvas.height=1;
    }
    if(time>=T.open-T.paperFade && (!done||dirty)) {
      if(!canvas.hidden) canvas.style.opacity=1-A.smooth(T.open-T.paperFade,T.open-.06,time);
      done=mail.render(time,reduced);
      if(done&&!turnedOn) {
        window.enableVerso();turnedOn=true;
        status.textContent='Lettre terminée. Pour la retourner, glisse horizontalement ou utilise les flèches gauche et droite.';
      }
    }
    dirty=false;
    if(!done || (!reduced && C.snow.density>0 && C.snow.speed>0)) request=requestAnimationFrame(frame);
  }
  begin.addEventListener('click',()=>{
    if(start!==null) return;
    start=performance.now();
    try {window.NoelAudio.start()} catch { /* La scène reste autonome en mode silencieux. */ }
    begin.disabled=true; intro.style.pointerEvents='none';
    request=requestAnimationFrame(frame);
  },{once:true});
  function resize() {
    if(!canvas.hidden) scene.resize();
    snow.resize();
    const stage=canvas.parentElement;
    mail.resize(stage.clientWidth,stage.clientHeight);
    dirty=true;
    if(start!==null&&!request) request=requestAnimationFrame(frame);
  }
  window.addEventListener('resize',resize,{passive:true});
  window.visualViewport?.addEventListener('resize',resize,{passive:true});
  motion.addEventListener?.('change',resize);
})();
