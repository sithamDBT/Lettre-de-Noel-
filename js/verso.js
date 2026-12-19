(() => {
  'use strict';

  window.enableVerso = function enableVerso() {
    const sheet = document.getElementById('sheet');
    if (sheet.querySelector('.turn-area')) return;
    const page = document.getElementById('page');
    const reading = document.getElementById('reading');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const area = document.createElement('div'), paper = document.createElement('div');
    const back = document.createElement('div');
    area.className = 'turn-area';
    paper.className = 'turn-paper';
    back.className = 'turn-reverse paper';
    back.setAttribute('role','button');
    back.setAttribute('aria-label','Verso de la lettre. Revenir au message.');
    back.setAttribute('aria-keyshortcuts','Enter Space Escape ArrowLeft ArrowRight');
    reading.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Enter');
    reading.setAttribute('aria-description','Flèches gauche et droite pour retourner la feuille.');
    // Réutiliser les six rayons du flocon de la lettre sans recopier ses identifiants.
    back.innerHTML = `<svg viewBox="-35 -35 70 70" fill="none" stroke="currentColor"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle r="32" stroke-width=".34"/><circle r="30" stroke-width=".64"/>
      ${Array.from({length:6}, (_, i) => '<use href="#ray" transform="rotate('+60*i+')"/>').join('')}
      <path d="M0 -7L6 -3.5V3.5L0 7L-6 3.5V-3.5Z"/></svg>`;

    const top = reading.scrollTop, focused = document.activeElement === reading;
    sheet.append(area);
    area.append(paper);
    paper.append(page,back);
    if (focused) reading.focus({preventScroll:true});
    reading.scrollTop = top;

    let reversed = false, drag = null, frame = 0, angle = 0, swiped = false;
    function draw(degrees) {
      angle = degrees;
      const tilt = Math.abs(Math.sin(angle * Math.PI / 180));
      paper.style.transform = 'translateZ('+(-tilt*54)+'px) rotateY('+angle+'deg)';
      paper.style.setProperty('--slant', tilt.toFixed(3));
    }
    function settle(face) {
      const transfer = area.contains(document.activeElement);
      reversed = face;
      reading.tabIndex = face ? -1 : 0;
      back.tabIndex = face ? 0 : -1;
      const frontFace = face ? back : page, hiddenFace = face ? page : back;
      frontFace.inert = false;
      frontFace.setAttribute('aria-hidden','false');
      draw(face ? 180 : 0);
      if (transfer) (face ? back : reading).focus({preventScroll:true});
      hiddenFace.inert = true;
      hiddenFace.setAttribute('aria-hidden','true');
    }
    // Une demi-rotation au maximum par geste. Le relâchement amortit le mouvement.
    function turn(direction) {
      const start = angle, target = (reversed ? 180 : 0) + direction * 180;
      const next = direction ? !reversed : reversed;
      const duration = 220 + 490 * Math.abs(target-start) / 180;
      const begin = performance.now();
      function tick(now) {
        const t = Math.max(0, Math.min(1, (now-begin)/duration));
        if (t >= 1 || reduced.matches) {
          frame = 0;
          settle(next);
          return;
        }
        const ease = direction ? t*t*(3-2*t) : 1-(1-t)**3;
        draw(start + (target-start)*ease);
        frame = requestAnimationFrame(tick);
      }
      tick(begin);
    }
    settle(false);

    area.addEventListener('pointerdown', e => {
      if (frame || drag || !e.isPrimary || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      swiped = false;
      drag = {id:e.pointerId,x:e.clientX,y:e.clientY,width:area.clientWidth,active:false};
    });
    area.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
      if (!drag.active) {
        if (Math.max(Math.abs(dx),Math.abs(dy)) < 10) return;
        // Le mouvement vertical est laissé au défilement natif, y compris sur iPhone.
        if (Math.abs(dx) < 1.35*Math.abs(dy)) { drag = null; return; }
        drag.active = swiped = true;
        area.setPointerCapture(e.pointerId);
        area.classList.add('dragging');
      }
      if (!reduced.matches) {
        draw((reversed ? 180 : 0) + 180*Math.max(-1,Math.min(1,dx/(.8*drag.width))));
      }
    });
    function release(e) {
      if (drag?.id !== e.pointerId) return;
      const gesture = drag;
      drag = null;
      if (!gesture.active) return;
      area.classList.remove('dragging');
      const dx = e.clientX-gesture.x;
      const flip = e.type === 'pointerup' && Math.abs(dx) >= Math.max(40,gesture.width*.19);
      turn(flip ? Math.sign(dx) : 0);
    }
    for (const type of ['pointerup','pointercancel']) document.addEventListener(type,release);
    // Lors du transfert de capture tactile, un enfant peut perdre sa propre capture.
    area.addEventListener('lostpointercapture', e => { if (e.target === area) release(e); });
    window.addEventListener('blur', () => { if (drag) release({pointerId:drag.id}); });
    back.addEventListener('click', e => { if (!frame && reversed && (!swiped || !e.detail)) turn(-1); });
    document.addEventListener('keydown', e => {
      if (frame || drag || e.repeat || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (e.target !== document.body && !area.contains(e.target)) return;
      const left = e.key === 'ArrowLeft', right = e.key === 'ArrowRight';
      if (!(left || right || e.key === 'Enter' || (reversed && (e.key === 'Escape' || e.key === ' ')))) return;
      e.preventDefault();
      turn(left ? -1 : right ? 1 : reversed ? -1 : 1);
    });
  };
})();
