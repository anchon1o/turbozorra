// ============================================================
// SON: música xerada por código (melodía orixinal) + efectos
// ============================================================
const Son = (() => {
  let AC = null, mestre, musGain, sfxGain, ruido, tocando = false, mudo = false, seguinte = 0, paso = 0, tempo = 126, intens = 0;
  try { mudo = localStorage.getItem("tz-mudo") === "1"; } catch (e) {}
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    if (AC) { if (AC.state === "suspended") AC.resume(); return; }
    AC = new (window.AudioContext || window.webkitAudioContext)();
    const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(AC.destination);
    mestre = AC.createGain(); mestre.gain.value = mudo ? 0 : .9; mestre.connect(comp);
    musGain = AC.createGain(); musGain.gain.value = .32; musGain.connect(mestre);
    sfxGain = AC.createGain(); sfxGain.gain.value = .7; sfxGain.connect(mestre);
    const n = AC.sampleRate * 1.5; ruido = AC.createBuffer(1, n, AC.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  // ---------- instrumentos ----------
  function nota(f, t, dur, tipo, vol, dest, filtro = 2400, ataque = .005) {
    const o = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter();
    o.type = tipo; o.frequency.value = f; lp.type = "lowpass"; lp.frequency.value = filtro;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(lp).connect(g).connect(dest); o.start(t); o.stop(t + dur + .05);
    return o;
  }
  function ruidoFiltrado(t, dur, vol, tipo, freq, q = 1, dest = sfxGain, freq2) {
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = ruido; f.type = tipo; f.frequency.setValueAtTime(freq, t); if (freq2) f.frequency.exponentialRampToValueAtTime(freq2, t + dur); f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f).connect(g).connect(dest); s.start(t, Math.random()); s.stop(t + dur + .02);
  }
  const cascabel = (t, v) => { ruidoFiltrado(t, .09, v, "highpass", 7000, 1, musGain); ruidoFiltrado(t + .02, .07, v * .6, "bandpass", 9500, 4, musGain); };
  // ---------- partitura (orixinal) en La menor: 8 compases de 8 corcheas ----------
  // 0 = silencio, -1 = prolonga a nota anterior
  const MEL = [
    76, -1, 74, 72, 71, 72, 74, -1,
    72, -1, 69, -1, 72, 74, 76, -1,
    79, -1, 77, 76, 74, 76, 72, -1,
    71, -1, 74, -1, 79, 77, 74, -1,
    76, -1, 74, 72, 71, 72, 74, 76,
    77, -1, 76, 74, 72, -1, 69, -1,
    68, -1, 71, 74, 76, -1, 74, 71,
    69, -1, -1, -1, 64, -1, 0, 0,
  ];
  const ACORDES = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60], [52, 56, 59], [52, 56, 59]];
  function programa() {
    if (!tocando || !AC) return;
    const corchea = 60 / tempo / 2;
    while (seguinte < AC.currentTime + .25) {
      const t = seguinte, i = paso % 64, comp = Math.floor(i / 8), ac = ACORDES[comp], b = i % 8;
      // baixo
      if (b === 0 || b === 4) nota(mf(ac[0] - 12), t, corchea * 1.8, "triangle", .5, musGain, 900);
      if (b === 6 && intens > .3) nota(mf(ac[2] - 12), t, corchea * .9, "triangle", .35, musGain, 900);
      // arpexo
      nota(mf(ac[b % 3] + (b > 3 ? 12 : 0)), t, corchea * .9, "square", .05 + intens * .03, musGain, 1800 + intens * 1500);
      // melodía (a partir da segunda volta, ou sempre se hai intensidade)
      const m = MEL[i];
      if (m > 0 && (Math.floor(paso / 64) % 2 === 1 || intens > .5)) {
        let d = 1; while (MEL[(i + d) % 64] === -1 && d < 6) d++;
        nota(mf(m), t, corchea * d * .95, "square", .09, musGain, 2600, .01);
        nota(mf(m) * 1.004, t, corchea * d * .95, "sawtooth", .03, musGain, 1800, .01);
      }
      // cascabeis
      cascabel(t, b % 2 ? .05 : .09);
      // golpe suave no 1 e no 3
      if (b === 0 || (b === 4 && intens > .4)) { const o = nota(110, t, .18, "sine", .5, musGain, 400); o.frequency.exponentialRampToValueAtTime(45, t + .15); }
      seguinte += corchea; paso++;
    }
    setTimeout(programa, 60);
  }
  // ---------- efectos ----------
  const fx = {
    clic() { const t = AC.currentTime; nota(880, t, .06, "triangle", .2, sfxGain); },
    roce() { const t = AC.currentTime; ruidoFiltrado(t, .25, .35, "bandpass", 600, 2, sfxGain, 3000); },
    golpe() { const t = AC.currentTime; const o = nota(150, t, .4, "sine", .9, sfxGain, 600); o.frequency.exponentialRampToValueAtTime(40, t + .35); ruidoFiltrado(t, .3, .6, "lowpass", 1200, 1); },
    renoFoxe() { const t = AC.currentTime; const o = nota(900, t, .5, "sawtooth", .12, sfxGain, 2000); o.frequency.exponentialRampToValueAtTime(300, t + .45); for (let i = 0; i < 4; i++) cascabel(t + i * .07, .1); },
    renoVolve() { const t = AC.currentTime; [0, 4, 7, 12].forEach((s, i) => nota(mf(72 + s), t + i * .07, .25, "triangle", .25, sfxGain)); for (let i = 0; i < 5; i++) cascabel(t + i * .05, .12); },
    poder() { const t = AC.currentTime; [0, 7, 12, 16, 19].forEach((s, i) => nota(mf(76 + s), t + i * .05, .2, "square", .1, sfxGain, 3000)); },
    escudoRoto() { const t = AC.currentTime; ruidoFiltrado(t, .5, .5, "highpass", 3000, 1); [96, 91, 88].forEach((m, i) => nota(mf(m), t + i * .03, .3, "triangle", .12, sfxGain)); },
    entrega() { const t = AC.currentTime; const o = nota(500, t, .12, "sine", .5, sfxGain); o.frequency.exponentialRampToValueAtTime(140, t + .1); [84, 88, 91].forEach((m, i) => nota(mf(m), t + .1 + i * .06, .35, "triangle", .18, sfxGain)); },
    carbon() { const t = AC.currentTime; const o = nota(220, t, .25, "sine", .6, sfxGain); o.frequency.exponentialRampToValueAtTime(55, t + .2); ruidoFiltrado(t + .05, .25, .4, "lowpass", 500, 1); nota(mf(52), t + .12, .4, "sawtooth", .08, sfxGain, 600); },
    disparo() { const t = AC.currentTime; ruidoFiltrado(t, .08, .25, "bandpass", 1500, 3, sfxGain, 400); },
    boom() { const t = AC.currentTime; ruidoFiltrado(t, .6, .7, "lowpass", 2500, 1, sfxGain, 200); },
    aviso() { const t = AC.currentTime; nota(mf(79), t, .12, "square", .08, sfxGain); nota(mf(84), t + .1, .2, "square", .08, sfxGain); },
    rival() { const t = AC.currentTime; [76, 75, 74].forEach((m, i) => nota(mf(m), t + i * .12, .25, "sawtooth", .08, sfxGain, 1500)); },
    fanfarria() { const t = AC.currentTime; [[72, 0], [76, .12], [79, .24], [84, .36], [79, .6], [84, .72]].forEach(([m, d]) => { nota(mf(m), t + d, .5, "square", .12, sfxGain, 3000); nota(mf(m - 12), t + d, .5, "triangle", .2, sfxGain); }); for (let i = 0; i < 12; i++) cascabel(t + i * .08, .12); },
    risaMala() { const t = AC.currentTime; for (let i = 0; i < 4; i++) { const o = nota(mf(50 - i), t + i * .14, .12, "sawtooth", .12, sfxGain, 900); o.frequency.exponentialRampToValueAtTime(mf(46 - i), t + i * .14 + .1); } },
    risa() { const t = AC.currentTime; for (let i = 0; i < 6; i++) { const o = nota(mf(74 - i), t + i * .13, .1, "square", .1, sfxGain, 1500); o.frequency.exponentialRampToValueAtTime(mf(70 - i), t + i * .13 + .09); } },
  };
  return {
    init, fx: new Proxy(fx, { get: (o, k) => () => { try { if (AC && !mudo) o[k](); } catch (e) {} } }),
    musica(on) { if (!AC) return; if (on && !tocando) { tocando = true; seguinte = AC.currentTime + .1; programa(); } else if (!on) tocando = false; },
    ritmo(bpm, i) { tempo = bpm; intens = i; },
    mudo() { return mudo; },
    alterna() { mudo = !mudo; try { localStorage.setItem("tz-mudo", mudo ? "1" : "0"); } catch (e) {} if (mestre) mestre.gain.value = mudo ? 0 : .9; return mudo; },
  };
})();
