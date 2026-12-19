(() => {
  'use strict';
  const C=window.NOEL, {random,clamp,mix}=window.Chandelier;
  // Conserver les ligatures manuscrites et la composition des lignes pendant l'écriture.
  function createLetter() {
    const words=document.getElementById('words'), reading=document.getElementById('reading');
    const rand=random(C.ascii.seed+92), blocks=[];
    const speed=Math.max(1,C.writingSpeed);
    let elapsed=0, shown=false;
    const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('fr',{granularity:'grapheme'}):null;
    function block(text,style='') {
      if(!text.trim()) return;
      const el=document.createElement(style==='title'?'h2':'p');
      el.textContent=text;el.className=style;
      el.style.visibility='hidden';
      words.appendChild(el);
      const points=[];
      let offset=0;
      const glyphs=segmenter? Array.from(segmenter.segment(text),p=>p.segment):Array.from(text);
      const start=elapsed;
      for(const ch of glyphs) {
        const duration=(.75+.41*rand())*('il .,\''.includes(ch)?.64:1)*(style?1.52:1)/speed;
        points.push({offset,length:ch.length,start:elapsed,duration});
        elapsed+=duration;
        if(/[!?.,…\n]/.test(ch)) elapsed+=.105;
        offset+=ch.length;
      }
      blocks.push({el,text,points,start,end:elapsed,measured:false,done:false,index:0});
      elapsed+=style===''?.39:.53;
    }
    const name=C.recipientName.trim(), title=C.letterTitle.trim();
    const greeting=!name?title:title.includes('{nom}')?title.replace('{nom}',()=>name)
      :title.replace(/[ ,!…]+$/u,'')+' '+name+(title.match(/[,!…]+$/u)?.[0]||'');
    block(greeting.replace('{nom}','').trim(),'title');
    for(const text of C.letterContent.replace(/\r/g,'').split(/\n\s*\n/)) block(text);
    block(C.signature,'signature');
    // Mesurer une fois le trajet de la plume sur la ligne réelle, après mise en page.
    function measure(b) {
      const {el,points}=b, rect=el.getBoundingClientRect();
      if(!rect.width) return;
      const range=document.createRange(), node=el.firstChild;
      const lineH=parseFloat(getComputedStyle(el).lineHeight);
      const sx=rect.width/el.offsetWidth, sy=rect.height/el.offsetHeight;
      for(const p of points) {
        range.setStart(node,p.offset);range.setEnd(node,p.offset+p.length);
        const box=range.getBoundingClientRect();
        p.x=(box.left-rect.left)/sx;
        p.w=box.width/sx;
        p.y=Math.max(0,Math.round(((box.top+box.height*.5-rect.top)/sy-lineH*.5)/lineH))*lineH;
      }
      b.lineH=lineH;b.measured=true;
    }
    function write(time,reduced) {
      if(time<0) return false;
      if(!shown) {
        shown=true;
        reading.tabIndex=0;
        reading.style.pointerEvents='auto';
        document.getElementById('post').setAttribute('aria-hidden','false');
        document.getElementById('description').textContent='La lettre est ouverte.';
      }
      for(const b of blocks) {
        if(b.done) continue;
        if(!reduced && time<b.start) return false;
        if(reduced||time>=b.end) {
          b.el.style.visibility='visible'; b.el.style.clipPath='none';
          b.done=true; continue;
        }
        if(!b.measured) measure(b);
        if(!b.measured) return false;
        b.el.style.visibility='visible';
        while(b.index+1<b.points.length && time>=b.points[b.index+1].start) b.index++;
        const p=b.points[b.index];
        const f=clamp((time-p.start)/p.duration);
        const x=p.x+p.w*mix(f,f*f*(3-2*f),.22)+1.2;
        const y=p.y===0?-8:p.y;
        b.el.style.clipPath='polygon(-12px -10px,110% -10px,110% '+y+'px,'+x+'px '+y+'px,'+(x-2)+'px '+(p.y+b.lineH)+'px,-12px '+(p.y+b.lineH)+'px)';
        return false;
      }
      return true;
    }
    function invalidate() { for(const b of blocks) b.measured=false; }
    document.fonts?.ready.then(invalidate);
    return {write,invalidate};
  }
  window.createLetter=createLetter;
})();
