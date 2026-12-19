(() => {
  'use strict';

  const options = window.NOEL.audio;
  const track = new Audio();
  track.preload = 'auto';
  track.loop = options.loop;
  track.src = options.src;

  let context, master, frame;
  let started = false, routed = false, failed = false;

  function fade(volume, seconds) {
    const target = Math.min(1, Math.max(0, volume));
    const duration = Math.max(0, seconds);
    if (master) {
      const gain = master.gain;
      const t = context.currentTime;
      const current = gain.value;
      gain.cancelScheduledValues(t);
      gain.setValueAtTime(current, t);
      gain.linearRampToValueAtTime(target, t + duration);
    }

    // En file://, le navigateur peut rendre muette une piste reliée à Web Audio.
    // Le lecteur natif suit le même fondu tant qu'il alimente lui-même la sortie.
    if (routed || failed) return;
    cancelAnimationFrame(frame);
    const from = track.volume;
    const begin = performance.now();
    function update() {
      const p = duration ? Math.min(1, (performance.now() - begin) / (duration * 1000)) : 1;
      track.volume = from + (target - from) * p;
      if (p < 1) frame = requestAnimationFrame(update);
    }
    update();
  }

  // Si le MP3 est absent, un carillon discret laisse la scène se dérouler.
  function chimes() {
    const notes = [392, 587.33, 493.88, 440, 329.63, 392, 293.66, 369.99];
    let index = 0;
    function ring() {
      const t = context.currentTime + 0.02;
      const pitch = notes[index++ % notes.length];
      for (const [ratio, level, decay] of [[1, 0.085, 6], [2.01, 0.032, 3], [4.12, 0.013, 1.1]]) {
        const partial = context.createOscillator();
        const envelope = context.createGain();
        partial.frequency.value = pitch * ratio;
        envelope.gain.setValueAtTime(0, t);
        envelope.gain.linearRampToValueAtTime(level, t + 0.04);
        envelope.gain.exponentialRampToValueAtTime(0.00001, t + decay);
        partial.connect(envelope).connect(master);
        partial.start(t);
        partial.stop(t + decay);
      }
      if (options.loop || index < notes.length * 3) {
        setTimeout(ring, index % 4 === 0 ? 5200 : 3100);
      }
    }
    ring();
  }

  function fallback() {
    if (failed) return;
    failed = true;
    cancelAnimationFrame(frame);
    track.pause();
    if (master) context.resume().then(chimes).catch(() => {});
  }

  function connectTrack() {
    const url = new URL(track.src);
    if (failed || url.protocol === 'file:' || url.origin !== location.origin) return;
    const stream = context.createMediaElementSource(track);
    stream.connect(master);
    routed = true;
    cancelAnimationFrame(frame);
    track.volume = 1;
  }

  function start() {
    if (started) return;
    started = true;
    // Les deux demandes de lecture partent dans le geste initial, sans await.
    const Context = window.AudioContext || window.webkitAudioContext;
    if (Context) {
      try {
        context = new Context();
        master = context.createGain();
        master.gain.value = 0;
        master.connect(context.destination);
        context.resume().then(connectTrack).catch(() => {});
      } catch {
        master = null;
      }
    }
    track.volume = 0;
    fade(options.volume, options.fadeIn);
    track.addEventListener('error', fallback, { once: true });
    try {
      track.play()?.catch(fallback);
    } catch {
      fallback();
    }
  }

  function soften() {
    if (started) fade(options.letterVolume, options.fadeDown);
  }

  window.NoelAudio = { start, soften };
})();
