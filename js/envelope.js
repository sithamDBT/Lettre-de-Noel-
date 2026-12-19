(() => {
  'use strict';
  const {smooth,mix,clamp,envelopeWidth}=window.Chandelier;
  const {min,max,sin,PI}=Math;
  const byId=id=>document.getElementById(id);
  function createEnvelope() {
    const shadow=byId('flap-shadow'), post=byId('post'), back=byId('back'), flap=byId('flap'), pocket=byId('pocket');
    const inside=flap.querySelector('.inside'),outside=flap.querySelector('.outside');
    const seal=byId('wax'), sheet=byId('sheet'), page=byId('page'), fold=byId('unfold');
    const upper=fold.querySelector('.top'),lower=fold.querySelector('.bottom'), letter=createLetter();
    let w,h,pw,ph,scale,settled=false;
    function resize(vw,vh) {
      const phone=vw<570 && vh>vw, short=vh<540 && vw>vh;
      w=envelopeWidth(vw,vh);h=w/1.6;
      pw=Math.round(min(vw*(phone?.895:.848),short?vh*1.35:max(466,.765*vh),620));
      ph=Math.round(min(vh*(short?.86:.811),pw*(phone?1.58:1.31),800));
      scale=min(.924*w/pw,2.4*h/ph);
      post.style.width=w+'px';post.style.height=h+'px';
      sheet.style.width=pw+'px';sheet.style.height=ph+'px';
      const textSize=min(short?21:32,max(short?17:21,min(pw*.067,ph*.048)));
      sheet.style.setProperty('--body-size',textSize+'px');
      letter.invalidate();settled=false;
    }
    function render(time,reduced) {
      const T=window.NOEL.time;
      if(settled && time>=T.writing) return letter.write(time-T.writing,reduced);
      const material=smooth(T.open-max(.1,T.paperFade),T.open-.06,time);
      post.hidden=!material;
      post.style.visibility=material?'visible':'hidden';
      if(!material) return false;
      const u=clamp((time-T.open)/(T.writing-T.open));
      // Le cachet se décolle avant la rotation du triangle de papier.
      const rise=smooth(.008,.139,u), drop=smooth(.073,.242,u);
      const turn=smooth(.125,.362,u), pull=smooth(.32,.612,u);
      const clear=smooth(.514,.80,u), openTop=smooth(.565,.839,u);
      const openBottom=smooth(.648,.911,u), approach=smooth(.583,.998,u);
      const finish=smooth(.873,.978,u);
      const opacity=1-smooth(.565,.80,u);
      const envY=reduced?0:h*(.147*turn+.52*pull+.32*clear);
      const sheetY=reduced?0:mix(envY-h*1.004*pull,0,smooth(.566,.918,u));
      const face=turn>.50;
      const angle=reduced?(face?180:0):turn*179.96;
      const lift=reduced?0:sin(PI*turn);
      post.style.opacity=material;
      const drift=reduced?0:sin(PI*smooth(0,.61,u));
      const orientation=drift*(10.5-18*smooth(.15,.43,u));
      const pose=drift>1e-6?' perspective(1450px) rotateY('+orientation+'deg) rotateX('+(-5*drift)+'deg)':'';
      post.style.transform='translate(-50%,-50%) translateY('+envY+'px)'+pose;
      back.style.opacity=pocket.style.opacity=flap.style.opacity=opacity;
      flap.style.zIndex=face?2:5;
      inside.style.display=face?'block':'none';
      outside.style.display=face?'none':'block';
      flap.style.transform='perspective(1250px) rotateX('+angle+'deg)';
      // Ombre projetée sur la poche. L’empreinte reste plane quand le rabat pivote.
      shadow.style.opacity=(face?0:opacity*(1-.80*lift));
      shadow.style.transform='translateY('+(3+12*lift)+'px) scaleY('+max(0,Math.cos(angle*PI/180))+')';
      flap.style.filter='brightness('+(1-.27*lift)+')';
      seal.style.opacity=1-smooth(.135,.237,u);
      if(!reduced) {
        seal.style.transform='translate(-50%,-50%) translate('+w*.124*drop+'px,'+h*(.368*drop-.061*rise)+'px) rotate('+(rise*-12+drop*21)+'deg) scale('+(1+rise*.125)+')';
        seal.style.filter='drop-shadow('+(1+rise*4)+'px '+(3+14*rise)+'px '+(3+6*rise)+'px #39140d77)';
      } else seal.style.transform='translate(-50%,-50%)';
      sheet.style.zIndex=pull>.988?7:3;
      const zoom=mix(scale,1,approach);
      if(reduced) {
        sheet.style.opacity=smooth(.57,.84,u);
        sheet.style.transform='translate(-50%,-50%)';
      } else {
        sheet.style.opacity=1;
        const tilt=-2.6*sin(PI*pull)+1.4*sin(PI*approach);
        sheet.style.transform='translate(-50%,-50%) translateY('+(sheetY-envY)+'px) rotate('+tilt+'deg) scale('+zoom+')';
      }
      upper.style.transform='rotateX('+(-179.92*(1-openTop))+'deg)';
      lower.style.transform='rotateX('+(179.94*(1-openBottom))+'deg)';
      upper.style.filter='brightness('+(1-.21*sin(PI*openTop))+')';
      lower.style.filter='brightness('+(1-.25*sin(PI*openBottom))+')';
      fold.style.visibility=reduced||finish===1?'hidden':'visible';
      page.style.opacity=reduced?1:finish;
      page.style.visibility=reduced||finish>0?'visible':'hidden';
      settled=time>=T.writing;
      if(settled) return letter.write(time-T.writing,reduced);
      return false;
    }
    return {resize,render};
  }
  window.createEnvelope=createEnvelope;
})();
