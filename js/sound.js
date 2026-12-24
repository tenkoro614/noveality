/*
  音はすべてその場で合成する(音声ファイルなし)。
  setWarp(d) で歪み段階を渡すと、曲の音程がゆっくり外れていく。
*/
(function () {
  let ctx = null, master, bus, verb, white, brown;
  let warp = 0, volume = 0.8, muted = false;
  let ambNow = null, ambName = '', bgmNow = null, bgmName = '';

  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const rnd = (a, b) => a + Math.random() * (b - a);

  function makeNoise(sec, isBrown) {
    const len = Math.floor(ctx.sampleRate * sec);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (isBrown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.4; } else d[i] = w;
    }
    return buf;
  }

  function makeRoom(sec, decay) {
    const len = Math.floor(ctx.sampleRate * sec);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  function start() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    master = ctx.createGain();
    master.gain.value = muted ? 0 : volume;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4;
    bus = ctx.createGain();
    const tone = ctx.createBiquadFilter();          /* 高い帯域は、耳に刺さるので、全体で少し下げる */
    tone.type = 'highshelf'; tone.frequency.value = 3400; tone.gain.value = -4;
    bus.connect(comp);
    comp.connect(tone); tone.connect(master);
    master.connect(ctx.destination);
    const conv = ctx.createConvolver();
    conv.buffer = makeRoom(3.2, 2.6);
    verb = ctx.createGain();
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    const dark = ctx.createBiquadFilter();          /* 残響の高いところは、ざらつくので落とす */
    dark.type = 'lowpass'; dark.frequency.value = 3800; dark.Q.value = 0.5;
    verb.connect(conv); conv.connect(dark); dark.connect(wet); wet.connect(bus);
    white = makeNoise(3, false);
    brown = makeNoise(6, true);
    ctx.resume().catch(() => {});
    const a = ambName, b = bgmName;
    ambName = bgmName = '';
    window.Sound.amb(a); window.Sound.bgm(b);
  }

  /* ── 部品 ── */
  function env(g, t, a, peak, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function osc(type, f, t, dur, peak, out, a, detune) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (detune) o.detune.value = detune;
    env(g, t, a || 0.006, peak, dur);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + (a || 0.006) + dur + 0.05);
    return o;
  }
  function burst(t, dur, peak, type, f, q, out, a) {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = white; s.loop = true;
    fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q || 0.7;
    env(g, t, a || 0.004, peak, dur);
    s.connect(fl); fl.connect(g); g.connect(out);
    s.start(t, Math.random() * 2); s.stop(t + (a || 0.004) + dur + 0.05);
    return fl;
  }
  function send(level) {
    const g = ctx.createGain(); g.gain.value = 1;
    const w = ctx.createGain(); w.gain.value = level;
    g.connect(bus); g.connect(w); w.connect(verb);
    return g;
  }

  const inst = {
    box(t, f, v, dur, out, dt) {
      const k = Math.min(1, 660 / f);                 /* 高い音ほど、倍音を控える */
      osc('sine', f, t, 2.2, v * 0.5 * Math.min(1, Math.sqrt(740 / f)), out, 0.008, dt);
      osc('sine', f * 3.01, t, 0.55, v * 0.07 * k, out, 0.006, dt);
      if (f * 5.42 < 5000) osc('sine', f * 5.42, t, 0.2, v * 0.02 * k, out, 0.004, dt);
    },
    piano(t, f, v, dur, out, dt) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(f * 7, 6000), t);
      lp.frequency.exponentialRampToValueAtTime(Math.max(f * 1.6, 200), t + 1.6);
      lp.connect(out);
      osc('triangle', f, t, 2.8, v * 0.42, lp, 0.005, dt);
      osc('sine', f * 2.003, t, 1.4, v * 0.16, lp, 0.004, dt);
      osc('triangle', f * 0.999, t, 2.0, v * 0.2, lp, 0.005, (dt || 0) + 3);
    },
    ep(t, f, v, dur, out, dt) {
      const c = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
      c.frequency.value = f; m.frequency.value = f * 2; c.detune.value = dt || 0;
      mg.gain.setValueAtTime(f * 1.1, t);
      mg.gain.exponentialRampToValueAtTime(f * 0.08, t + 0.5);
      env(g, t, 0.01, v * 0.34, Math.max(dur, 0.3) * 1.3);
      m.connect(mg); mg.connect(c.frequency); c.connect(g); g.connect(out);
      const end = t + Math.max(dur, 0.3) * 1.3 + 0.1;
      c.start(t); m.start(t); c.stop(end); m.stop(end);
    },
    reed(t, f, v, dur, out, dt) {
      const lp = ctx.createBiquadFilter(), g = ctx.createGain();
      lp.type = 'lowpass'; lp.frequency.value = 1500; lp.Q.value = 0.4;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v * 0.12, t + 0.05);
      g.gain.setValueAtTime(v * 0.12, t + Math.max(dur - 0.06, 0.06));
      g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.08);
      lp.connect(g); g.connect(out);
      [-7, 6].forEach((c) => {
        const o = ctx.createOscillator();
        o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c + (dt || 0);
        o.connect(lp); o.start(t); o.stop(t + dur + 0.12);
      });
    },
    shaker(t, f, v, dur, out) { burst(t, 0.05, v * 0.05, 'bandpass', 5000, 0.9, out, 0.008); },
  };

  /* ── 曲 ── [拍, 音, 長さ, 強さ, 楽器] */
  const chord = (beat, notes, len, vel, ins) => notes.map((n) => [beat, n, len, vel, ins]);
  const TRACKS = {
    theme: {
      bpm: 58, beats: 34, gain: 0.85, wet: 0.7,
      notes: [
        [0, 76, 1, .6, 'box'], [1.5, 77, .5, .5, 'box'], [2, 76, 2, .6, 'box'],
        [4, 72, 1, .5, 'box'], [6, 71, 2, .5, 'box'],
        [8, 69, 1, .5, 'box'], [9.5, 71, .5, .4, 'box'], [10, 72, 1, .5, 'box'],
        [12, 71, 3, .6, 'box'],
        [16, 76, 1, .6, 'box'], [17.5, 77, .5, .5, 'box'], [18, 81, 2, .6, 'box'],
        [20, 83, 1, .55, 'box'], [21.5, 81, .5, .4, 'box'], [22, 77, 2, .5, 'box'],
        [24, 76, 1, .5, 'box'], [25.5, 77, .5, .4, 'box'], [26, 72, 2, .5, 'box'],
        [28, 71, 4, .55, 'box'], [30, 64, 3, .35, 'box'],
        ...chord(0, [40, 47], 4, .4, 'piano'), ...chord(8, [45, 52], 4, .4, 'piano'),
        ...chord(12, [40, 47], 4, .32, 'piano'), ...chord(16, [41, 48], 4, .4, 'piano'),
        ...chord(20, [45, 53], 4, .34, 'piano'), ...chord(24, [41, 48], 4, .36, 'piano'),
        ...chord(28, [40, 47], 4, .4, 'piano'),
      ],
    },
    muzak: {
      bpm: 104, beats: 32, gain: 0.72, wet: 0.25,
      notes: (() => {
        const out = [];
        const ch = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [43, 53, 57, 64], [53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]];
        ch.forEach((c, i) => {
          const b = i * 4;
          out.push([b, c[0] - 12, 1.4, .8, 'ep'], [b + 2.5, c[0] - 5, 1, .55, 'ep']);
          [0.5, 1.5, 3].forEach((o) => c.slice(1).forEach((n) => out.push([b + o, n, .5, .4, 'ep'])));
          for (let k = 0; k < 8; k++) out.push([b + k * .5, 60, .1, k % 2 ? .5 : .9, 'shaker']);
        });
        [[0, 76, 1.5], [2, 72, 1], [3.5, 74, .5], [4, 71, 2.5], [8, 72, 1], [9.5, 74, .5], [10, 77, 1.5], [12, 76, 2.5],
          [16, 79, 1], [17.5, 76, .5], [18, 72, 1.5], [20, 74, 2], [24, 77, 1], [25.5, 76, .5], [26, 74, 1], [28, 72, 3]]
          .forEach((m) => out.push([m[0], m[1], m[2], .75, 'ep']));
        return out;
      })(),
    },
    amari: {
      bpm: 104, beats: 48, gain: 0.55, wet: 0.35,
      notes: (() => {
        const out = [];
        const A = [45, 60, 64], E = [40, 59, 62], Dm = [50, 57, 65];
        [A, E, A, A, Dm, A, E, A, Dm, A, E, A, Dm, A, E, A].forEach((c, i) => {
          out.push([i * 3, c[0], .9, .9, 'reed'], [i * 3 + 1, c[1], .4, .6, 'reed'], [i * 3 + 1, c[2], .4, .6, 'reed'],
            [i * 3 + 2, c[1], .4, .5, 'reed'], [i * 3 + 2, c[2], .4, .5, 'reed']);
        });
        const mel = [69, 72, 76, 74, 71, 68, 69, null, 72, 76, 0, 0, 77, 74, 69, 76, 72, 69, 71, 68, 71, 69, 0, 0,
          77, 0, 74, 76, 0, 72, 71, 72, 74, 76, 0, 0, 77, 74, 69, 76, 72, 69, 71, 68, 64, 69, 0, 0];
        mel.forEach((n, i) => { if (n) out.push([i, n, mel[i + 1] === 0 ? 2.4 : .9, .7, i < 24 ? 'box' : 'reed']); });
        return out;
      })(),
    },
    dawn: {
      bpm: 60, beats: 36, gain: 0.95, wet: 0.6,
      notes: [
        ...chord(0, [41, 48, 57], 4, .42, 'piano'), [0, 69, 1, .5, 'piano'], [2, 72, 1, .5, 'piano'], [3, 76, 1, .5, 'piano'],
        ...chord(4, [40, 48, 55], 4, .4, 'piano'), [4, 67, 3, .5, 'piano'],
        ...chord(8, [38, 45, 53], 4, .4, 'piano'), [8, 65, 1, .45, 'piano'], [10, 69, 1, .5, 'piano'], [11, 72, 1, .5, 'piano'],
        ...chord(12, [43, 50, 59], 4, .4, 'piano'), [12, 71, 2, .5, 'piano'], [14, 74, 2, .5, 'piano'],
        ...chord(16, [41, 48, 57], 4, .42, 'piano'), [16, 76, 1, .6, 'piano'], [17, 72, 3, .55, 'piano'],
        ...chord(20, [40, 48, 55], 4, .4, 'piano'), [20, 76, 1, .55, 'piano'], [21, 72, 3, .5, 'piano'],
        ...chord(24, [38, 45, 53], 2, .4, 'piano'), [24, 74, 2, .5, 'piano'],
        ...chord(26, [43, 50, 59], 2, .38, 'piano'), [26, 71, 2, .5, 'piano'],
        ...chord(28, [36, 48, 55, 64], 6, .42, 'piano'), [28, 72, 5, .55, 'piano'],
      ],
    },
  };

  function playTrack(name) {
    const tr = TRACKS[name];
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, ctx.currentTime);
    out.gain.linearRampToValueAtTime(tr.gain, ctx.currentTime + 1.6);
    const wet = ctx.createGain();
    wet.gain.value = tr.wet;
    out.connect(bus); out.connect(wet); wet.connect(verb);
    const spb = 60 / tr.bpm;
    const notes = tr.notes.slice().sort((a, b) => a[0] - b[0]);
    let origin = ctx.currentTime + 0.4, i = 0;
    const tick = () => {
      if (ctx.state !== 'running') return;
      if (origin + tr.beats * spb < ctx.currentTime - 1) { origin = ctx.currentTime + 0.1; i = 0; }
      while (true) {
        if (i >= notes.length) { i = 0; origin += tr.beats * spb; }
        const n = notes[i], at = origin + n[0] * spb;
        if (at > ctx.currentTime + 0.5) break;
        i++;
        if (at < ctx.currentTime - 0.05) continue;
        const wow = warp ? Math.sin(at * 0.7) * warp * 9 + rnd(-1, 1) * warp * 7 : rnd(-2, 2);
        const late = warp >= 2 ? Math.random() * 0.03 * warp : 0;
        if (warp >= 3 && Math.random() < 0.07) continue;
        inst[n[4]](Math.max(at + late, ctx.currentTime), hz(n[1]), n[3], n[2] * spb, out, wow);
      }
    };
    const timer = setInterval(tick, 120);
    tick();
    return () => {
      clearInterval(timer);
      const t = ctx.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setValueAtTime(out.gain.value, t);
      out.gain.linearRampToValueAtTime(0.0001, t + 1.2);
      setTimeout(() => { out.disconnect(); wet.disconnect(); }, 5000);
    };
  }

  function playDread() {
    const out = ctx.createGain(), wet = ctx.createGain();
    out.gain.setValueAtTime(0.0001, ctx.currentTime);
    out.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 4);
    wet.gain.value = 0.8;
    out.connect(bus); out.connect(wet); wet.connect(verb);
    const src = [];
    [[41.2, .5], [43.65, .28], [82.4, .16], [61.9, .14]].forEach(([f, v], k) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      o.type = k ? 'sine' : 'triangle'; o.frequency.value = f;
      g.gain.value = v * 0.6; l.frequency.value = 0.05 + k * 0.03; lg.gain.value = v * 0.35;
      l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(out);
      o.start(); l.start(); src.push(o, l);
    });
    let live = true;
    const bell = () => {
      if (!live) return;
      if (ctx.state === 'running') {
        const f = hz([88, 89, 84, 83, 91][Math.floor(Math.random() * 5)]);
        inst.box(ctx.currentTime + 0.05, f, 0.18, 2, out, rnd(-20, 20));
        if (Math.random() < 0.4) inst.box(ctx.currentTime + 0.4, f * 1.06, 0.1, 2, out, rnd(-20, 20));
      }
      setTimeout(bell, rnd(2600, 6800));
    };
    setTimeout(bell, 1800);
    return () => {
      live = false;
      const t = ctx.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setValueAtTime(out.gain.value, t);
      out.gain.linearRampToValueAtTime(0.0001, t + 1.6);
      setTimeout(() => { src.forEach((s) => { try { s.stop(); } catch (e) {} }); out.disconnect(); wet.disconnect(); }, 2400);
    };
  }

  /* ── 環境音 ── */
  const AMB = {
    room(k) { k.noise(brown, 'lowpass', 160, .5, .28); k.tone('sine', 100, .012); k.every(1, 1, () => k.tick(.02)); },
    city(k) {
      k.noise(brown, 'lowpass', 420, .4, .42, .08, .1);
      k.every(7, 15, () => k.pass());
      k.every(5, 9, () => (Math.random() < .6 ? k.kakko() : k.piyo()));
    },
    restaurant(k) {
      k.noise(brown, 'bandpass', 480, .8, .3, .3, .06);
      k.every(1.4, 4.5, () => { const t = ctx.currentTime; osc('sine', rnd(2600, 4400), t, .12, .009, k.out); });
    },
    kitchen(k) {
      k.noise(white, 'highpass', 4200, .4, .012, .9, .005);
      k.noise(brown, 'lowpass', 300, .5, .3);
      k.every(2, 6, () => burst(ctx.currentTime, .5, .028, 'bandpass', rnd(2500, 4200), .8, k.out, .08));
    },
    parking(k) { k.tone('sawtooth', 50, .006); k.tone('sine', 120, .02); k.noise(brown, 'lowpass', 220, .5, .35); k.every(4, 9, () => k.drip()); },
    car(k) { k.noise(brown, 'lowpass', 200, .7, .75, .3, .12); k.tone('sine', 46, .1); k.tone('triangle', 69, .025); k.every(1.5, 2.1, () => burst(ctx.currentTime, .1, .03, 'lowpass', 180, 1, k.out)); },
    forest(k) { k.noise(brown, 'lowpass', 520, .4, .4, .13, .25); k.insects(.012); k.every(3, 8, () => burst(ctx.currentTime, .16, .05, 'bandpass', rnd(700, 1600), 2, k.out)); },
    wind(k) { k.noise(brown, 'bandpass', 330, 1.4, .8, .09, .45); k.noise(white, 'bandpass', 900, 6, .012, .13, .009); },
    clock(k) { k.noise(brown, 'lowpass', 180, .5, .3); let n = 0; k.every(.92, .92, () => k.tick(n++ % 2 ? .05 : .035, n % 2 ? 1500 : 1900)); },
    insects(k) { k.noise(brown, 'lowpass', 380, .4, .25, .1, .08); k.insects(.02); },
    morning(k) { k.noise(brown, 'lowpass', 500, .4, .18); k.every(1.6, 5, () => k.sparrow()); },
    call(k) { k.noise(white, 'bandpass', 1700, 1.2, .035); k.tone('sine', 50, .02); k.every(.9, 2.6, () => osc('sine', rnd(1800, 2600), ctx.currentTime, .1, .014, k.out)); },
    silence() {},
  };

  function playAmb(name) {
    const out = ctx.createGain(), wet = ctx.createGain();
    out.gain.setValueAtTime(0.0001, ctx.currentTime);
    out.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 1.2);
    wet.gain.value = 0.3;
    out.connect(bus); out.connect(wet); wet.connect(verb);
    const src = []; let live = true;
    const k = {
      out,
      noise(buf, type, f, q, v, lf, la) {
        const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
        s.buffer = buf; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = v;
        s.connect(fl); fl.connect(g); g.connect(out); s.start(0, Math.random()); src.push(s);
        if (lf) {
          const l = ctx.createOscillator(), lg = ctx.createGain();
          l.frequency.value = lf; lg.gain.value = la; l.connect(lg); lg.connect(g.gain); l.start(); src.push(l);
        }
      },
      tone(type, f, v) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(out); o.start(); src.push(o);
      },
      every(a, b, fn) {
        const loop = () => { if (!live) return; if (ctx.state === 'running' && !document.hidden) fn(); setTimeout(loop, rnd(a, b) * 1000); };
        setTimeout(loop, rnd(a, b) * 700);
      },
      tick(v, f) { burst(ctx.currentTime, .03, v, 'bandpass', f || 2200, 5, out); },
      drip() { const t = ctx.currentTime; const o = osc('sine', 1300, t, .12, .04, out); o.frequency.exponentialRampToValueAtTime(700, t + .1); },
      pass() { const t = ctx.currentTime; const f = burst(t, 2.6, .05, 'bandpass', 260, .8, out, 1.6); f.frequency.linearRampToValueAtTime(700, t + 1.6); f.frequency.linearRampToValueAtTime(220, t + 4); },
      kakko() { const t = ctx.currentTime, d = warp * 14; for (let i = 0; i < 3; i++) { osc('triangle', 988, t + i * 1.1, .12, .03, out, .01, -d); osc('triangle', 784, t + i * 1.1 + .2, .3, .034, out, .01, d * 1.7); } },
      piyo() { const t = ctx.currentTime; for (let i = 0; i < 4; i++) { const o = osc('sine', 2100, t + i * .7, .1, .018, out, .01); o.frequency.exponentialRampToValueAtTime(2900, t + i * .7 + .08); } },
      insects(v) {
        [3700, 4150, 4600].forEach((f, i) => {
          const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
          const sw = ctx.createGain(), sl = ctx.createOscillator(), sg = ctx.createGain();
          o.frequency.value = f; g.gain.value = v * .2; l.frequency.value = [11, 7.3, 15][i]; lg.gain.value = v * .2;
          sw.gain.value = .5; sl.frequency.value = [.07, .11, .05][i]; sg.gain.value = .5;
          l.connect(lg); lg.connect(g.gain); sl.connect(sg); sg.connect(sw.gain);
          o.connect(g); g.connect(sw); sw.connect(out); o.start(); l.start(); sl.start(); src.push(o, l, sl);
        });
      },
      sparrow() { const t = ctx.currentTime, n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const f = rnd(3200, 4400); const o = osc('sine', f, t + i * .16, .07, .022, out); o.frequency.exponentialRampToValueAtTime(f * rnd(.75, 1.3), t + i * .16 + .07); } },
    };
    (AMB[name] || AMB.silence)(k);
    return () => {
      live = false;
      const t = ctx.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setValueAtTime(out.gain.value, t);
      out.gain.linearRampToValueAtTime(0.0001, t + 0.9);
      setTimeout(() => { src.forEach((s) => { try { s.stop(); } catch (e) {} }); out.disconnect(); wet.disconnect(); }, 1500);
    };
  }

  /* ── 効果音 ── */
  const SE = {
    chime(t) { const o = send(.5), d = warp * 22; osc('sine', 784, t, .5, .12, o, .006, -d); osc('sine', 988, t + .13, .9, .13, o, .006, d); osc('sine', 1976, t + .13, .4, .01, o, .006, d); },
    chimefar(t) { const o = send(1); osc('sine', 784, t, .7, .035, o, .02); osc('sine', 988, t + .16, 1.3, .04, o, .02); },
    ring(t) {
      const o = send(.3), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      g.gain.value = .5; l.type = 'square'; l.frequency.value = 17; lg.gain.value = .5; l.connect(lg); lg.connect(g.gain); g.connect(o);
      [0, 1.5].forEach((k) => { [1046, 1318].forEach((f) => { const x = ctx.createOscillator(), xg = ctx.createGain(); x.frequency.value = f; xg.gain.setValueAtTime(0, t + k); xg.gain.linearRampToValueAtTime(.07, t + k + .02); xg.gain.setValueAtTime(.07, t + k + .85); xg.gain.linearRampToValueAtTime(0, t + k + 1); x.connect(xg); xg.connect(g); x.start(t + k); x.stop(t + k + 1.05); }); });
      l.start(t); l.stop(t + 2.6);
    },
    fork(t) { const o = send(.4); [2890, 4210, 6120, 7350].forEach((f, i) => { osc('sine', f, t, .5 - i * .08, .05, o, .002); osc('sine', f * 1.01, t + .13, .3, .025, o, .002); osc('sine', f * .99, t + .21, .2, .014, o, .002); }); },
    door(t) { const o = send(.2); burst(t, .09, .3, 'lowpass', 700, .8, o); burst(t + .55, .16, .5, 'lowpass', 220, 1, o); osc('sine', 72, t + .55, .16, .3, o); },
    train(t) { const o = send(.6); for (let i = 0; i < 7; i++) { const k = t + i * .42; burst(k, .09, .16 * (1 - i * .1), 'lowpass', 420, 1, o); burst(k + .12, .09, .12 * (1 - i * .1), 'lowpass', 360, 1, o); } burst(t, 3, .08, 'bandpass', 520, .6, o, .5); },
    brake(t) { const o = send(.5); const a = osc('sawtooth', 1150, t, 1.1, .06, o, .03); a.frequency.linearRampToValueAtTime(760, t + 1.1); burst(t, 1.1, .22, 'bandpass', 1500, 3, o, .03); burst(t + 1.25, .3, .7, 'lowpass', 160, 1, o); osc('sine', 48, t + 1.25, .5, .6, o); },
    knob(t) { const o = send(.6); burst(t, .04, .22, 'bandpass', 1900, 4, o); burst(t + .16, .05, .28, 'bandpass', 1300, 4, o); const c = osc('sawtooth', 210, t + .5, .9, .02, o, .2); for (let i = 0; i < 9; i++) c.frequency.linearRampToValueAtTime(rnd(170, 330), t + .6 + i * .1); },
    clock(t) { const o = send(.8); for (let i = 0; i < 3; i++) { osc('sine', 196, t + i * 1.2, 2, .16, o, .004); osc('sine', 526, t + i * 1.2, 1, .05, o, .004); osc('sine', 1041, t + i * 1.2, .5, .02, o, .004); } },
    bird(t) { const o = send(.7); [0, 1.3].forEach((k) => { osc('triangle', 988, t + k, .13, .05, o, .02); osc('triangle', 784, t + k + .21, .34, .055, o, .02); }); },
    cut(t) { const o = send(.2); burst(t, .03, .25, 'highpass', 2500, .5, o); osc('sine', 988, t, .05, .08, o); },
    select(t) { const o = send(.4); osc('sine', 659, t, .18, .05, o); },
    refuse(t) { const o = send(.7); osc('sine', 165, t, .7, .14, o, .01); osc('sine', 175, t, .7, .1, o, .01); },
    page(t) { burst(t, .13, .035, 'bandpass', 3200, .7, bus, .04); },
    drop(t) { const o = send(.6); osc('sine', 880, t, .5, .05, o); osc('sine', 1320, t, .2, .015, o); },
    tap(t) { const o = send(.8); burst(t, .05, .14, 'lowpass', 500, 2, o); osc('sine', 110, t, .09, .2, o); },
  };

  window.Sound = {
    start,
    se(name) { if (ctx && ctx.state === 'running' && SE[name]) SE[name](ctx.currentTime + 0.01); },
    amb(name) {
      if (name === ambName) return;
      ambName = name;
      if (!ctx) return;
      if (ambNow) ambNow();
      ambNow = name && name !== 'silence' ? playAmb(name) : null;
    },
    bgm(name) {
      if (name === 'off') name = '';
      if (name === bgmName) return;
      bgmName = name;
      if (!ctx) return;
      if (bgmNow) bgmNow();
      bgmNow = !name ? null : name === 'dread' ? playDread() : playTrack(name);
    },
    setWarp(d) { warp = d; },
    setMuted(m) { muted = m; if (ctx) master.gain.setTargetAtTime(m ? 0 : volume, ctx.currentTime, 0.05); },
    setVolume(v) { volume = v; if (ctx && !muted) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05); },
    pause() { if (ctx) ctx.suspend().catch(() => {}); },
    resume() { if (ctx) ctx.resume().catch(() => {}); },
    tracks: Object.keys(TRACKS).concat('dread', 'off'), ambs: Object.keys(AMB), ses: Object.keys(SE),
  };
})();
