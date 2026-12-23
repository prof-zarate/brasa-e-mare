// Música e efeitos gerados na hora, sem arquivos de áudio.
const SOM = (() => {
  let a, saida, eco, mudo = false, prox = 0, n = 0;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // sequência de acordes própria (notas MIDI)
  const AC = [[50, 57, 62, 65], [46, 58, 62, 69], [53, 57, 60, 67], [48, 55, 64, 67], [43, 58, 62, 65], [50, 57, 60, 69]], ESC = [62, 65, 67, 69, 72, 74, 77, 79];
  function nota(f, t, d, v, tipo = 'sine', wet = .5, f2) {
    const o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(.02, d / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(saida);
    const e = a.createGain(); e.gain.value = wet; g.connect(e); e.connect(eco); o.start(t); o.stop(t + d + .05);
  }
  function chiado(t, d, v, f, q = 1) { const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length) ** 2; const s = a.createBufferSource(), l = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; g.gain.value = v; s.connect(l); l.connect(g); g.connect(saida); g.connect(eco); s.start(t); }
  const marimba = (m, t, v) => { nota(hz(m), t, .9, v, 'sine', .6); nota(hz(m + 24) * 1.003, t, .16, v * .35, 'sine', .3); };
  function pad(ac, t, d) { for (const m of ac) for (const k of [.997, 1.004]) { const o = a.createOscillator(), g = a.createGain(), l = a.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = hz(m) * k; l.type = 'lowpass'; l.frequency.value = 850; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.022, t + 1.4); g.gain.linearRampToValueAtTime(0, t + d + 1.2); o.connect(l); l.connect(g); g.connect(saida); g.connect(eco); o.start(t); o.stop(t + d + 1.3); } }
  setInterval(() => {
    if (!a || a.state != 'running') return; if (prox < a.currentTime) prox = a.currentTime + .05;
    while (prox < a.currentTime + .5) {
      const p = n % 16, ac = AC[(n >> 4) % 6], junto = G.p[0] ? Math.hypot(G.p[0].x - G.p[1].x, G.p[0].y - G.p[1].y) < 160 : 0;
      if (p == 0) pad(ac, prox, 4.4); if (p % 8 == 0) nota(hz(ac[0] - 12), prox, 1.5, .11, 'sine', .15);
      if (p % 2 == 0 && Math.random() < (junto ? .72 : .42)) marimba(ESC[Math.random() * 8 | 0], prox, .05);
      if (junto && p % 4 == 2) marimba(ac[1 + (p >> 2) % 3] + 24, prox, .026);
      if (G.state == 'play' && p % 4 == 2) chiado(prox, .06, .035, 6500);
      prox += .275; n++;
    }
  }, 120);
  const fx = {
    jump: (t, e) => nota(e.o.i ? 330 : 260, t, .16, .09, 'triangle', .3, e.o.i ? 640 : 520), land: t => chiado(t, .09, .13, 240),
    gem: (t, e) => [0, 4, 7].forEach((k, i) => marimba((e.o ? 81 : 76) + k, t + i * .06, .09)), plate: t => { nota(180, t, .12, .14, 'square', .1, 120); marimba(69, t + .04, .07); }, unplate: t => nota(140, t, .1, .08, 'square', .1, 180),
    door: t => { chiado(t, .5, .2, 160); nota(60, t, .4, .14, 'sine', .3); }, die: (t, e) => { chiado(t, .7, .3, e.o.i ? 900 : 3200); nota(420, t, .6, .11, 'triangle', .6, 90); }, back: t => [62, 69].forEach((k, i) => marimba(k, t + i * .09, .07)),
    cp: t => [62, 67, 69, 74].forEach((k, i) => marimba(k, t + i * .09, .09)), enter: (t, e) => marimba(e.o ? 74 : 67, t, .1), win: t => [62, 65, 69, 74, 77, 81, 86].forEach((k, i) => marimba(k, t + i * .11, .12)),
  };
  return {
    ligar() { if (a) { if (a.state != 'running') a.resume().catch(() => {}); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; a = new C(); saida = a.createGain(); saida.gain.value = mudo ? 0 : .8; const c = a.createDynamicsCompressor(); saida.connect(c); c.connect(a.destination); eco = a.createConvolver(); const b = a.createBuffer(2, a.sampleRate * 2.6, a.sampleRate); for (let h = 0; h < 2; h++) { const d = b.getChannelData(h); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; } eco.buffer = b; const g = a.createGain(); g.gain.value = .3; eco.connect(g); g.connect(saida); },
    toca(e) { if (a && a.state == 'running' && fx[e.k]) fx[e.k](a.currentTime, e); },
    mudar() { mudo = !mudo; if (saida) saida.gain.value = mudo ? 0 : .8; return mudo; }
  };
})();
