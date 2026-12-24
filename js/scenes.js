/*
  背景。低い解像度のキャンバスに描き、WebGL で歪み・折れ目・ディザをかけて引き伸ばす。
  Stage.set('old dog') のように「場面名 引数…」で切り替える。
*/
(function () {
  const TAU = Math.PI * 2;
  let W = 480, H = 300;

  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const cacheMap = new Map();
  function layer(g, key, draw) {
    const k = key + '|' + W + 'x' + H;
    let c = cacheMap.get(k);
    if (!c) {
      if (cacheMap.size > 60) cacheMap.clear();
      c = document.createElement('canvas'); c.width = W; c.height = H;
      draw(c.getContext('2d'));
      cacheMap.set(k, c);
    }
    g.drawImage(c, 0, 0);
  }
  function vgrad(g, stops, y0, y1, x, w) {
    y0 = y0 || 0; y1 = y1 === undefined ? H : y1;
    const gr = g.createLinearGradient(0, y0, 0, y1);
    stops.forEach(([p, c]) => gr.addColorStop(p, c));
    g.fillStyle = gr; g.fillRect(x || 0, y0, w || W, y1 - y0);
  }
  function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function poly(g, pts, c) { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); }
  function disc(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(r, 0.1), 0, TAU); g.fill(); }
  function glow(g, x, y, r, c, a) {
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(0.35, `rgba(${c},${a * 0.36})`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  }
  function line(g, x0, y0, x1, y1, c, w) { g.strokeStyle = c; g.lineWidth = w || 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  function ridge(g, base, amp, seed, c, rough) {
    const r = rng(seed), ph = [r() * 9, r() * 9, r() * 9];
    g.fillStyle = c; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 3) {
      const u = x / W;
      g.lineTo(x, base - amp * (Math.sin(u * 4 + ph[0]) * .5 + Math.sin(u * 9 + ph[1]) * .3 + Math.sin(u * 23 + ph[2]) * .12) - (rough ? r() * rough : 0));
    }
    g.lineTo(W, H); g.fill();
  }
  function skyline(g, base, seed, body, win, density, hMin, hMax) {
    const r = rng(seed); let x = -6;
    while (x < W) {
      const w = 14 + r() * 30, h = H * (hMin + r() * (hMax - hMin));
      rect(g, x, base - h, w, h + 2, body);
      for (let yy = base - h + 4; yy < base - 3; yy += 5) for (let xx = x + 3; xx < x + w - 3; xx += 5) if (r() < density) rect(g, xx, yy, 2, 2.4, win[Math.floor(r() * win.length)]);
      x += w + r() * 4;
    }
  }
  function tree(g, x, base, h, c, seed) {
    const r = rng(seed);
    const br = (x0, y0, len, a, w, dep) => {
      const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
      line(g, x0, y0, x1, y1, c, w);
      if (dep > 0) for (let i = 0; i < 3; i++) br(x0 + (x1 - x0) * (.5 + r() * .5), y0 + (y1 - y0) * (.5 + r() * .5), len * (.5 + r() * .22), a + (r() - .5) * 1.9, Math.max(w * .55, .6), dep - 1);
    };
    br(x, base, h * .5, -Math.PI / 2 + (r() - .5) * .2, h * .035, 4);
  }
  function person(g, x, foot, h, o) {
    o = o || {}; const c = o.c || '#07090f', hd = h * .078;
    g.fillStyle = c;
    const sh = foot - h + hd * 2.5, w = h * (o.w ? .115 : .14), hem = o.w ? w * 1.25 : w * .95, hip = foot - h * .42;
    g.beginPath(); g.moveTo(x - w * .45, sh - hd * .3); g.quadraticCurveTo(x - w * 1.05, sh, x - w, sh + h * .1);
    g.lineTo(x - hem, o.w ? foot - h * .3 : hip); g.lineTo(x + hem, o.w ? foot - h * .3 : hip); g.lineTo(x + w, sh + h * .1); g.quadraticCurveTo(x + w * 1.05, sh, x + w * .45, sh - hd * .3); g.fill();
    const leg = w * .42;
    g.fillRect(x - w * .75, hip, leg, foot - hip); g.fillRect(x + w * .33, hip, leg, foot - hip);
    g.fillRect(x - hd * .4, foot - h + hd * 1.4, hd * .8, hd * 1.4);
    disc(g, x, foot - h + hd, hd, c);
    if (o.w) { g.beginPath(); g.ellipse(x, foot - h + hd * 1.5, hd * 1.18, hd * 1.75, 0, 0, TAU); g.fill(); }
    if (o.umb === 'closed') line(g, x + w * 1.1, hip - h * .06, x + w * 1.3, foot - h * .03, c, 1.6);
    if (o.umb === 'open') { g.beginPath(); g.arc(x + w * .4, foot - h * .98, h * .36, Math.PI, 0); for (let i = 3; i >= 0; i--) g.quadraticCurveTo(x + w * .4 - h * .36 + h * .18 * (i + .5), foot - h * 1.04, x + w * .4 - h * .36 + h * .18 * i, foot - h * .98); g.fill(); line(g, x + w * .4, foot - h * 1.3, x + w * .4, foot - h * .5, c, 1.2); }
  }
  function sitter(g, x, base, h, o) {
    o = o || {}; const c = o.c || '#07090f', hd = h * .17, dir = o.dir || 1;
    disc(g, x + dir * h * .02, base - h + hd, hd, c);
    g.fillStyle = c;
    if (o.w) { g.beginPath(); g.ellipse(x - dir * h * .02, base - h + hd * 1.5, hd * 1.15, hd * 1.85, 0, 0, TAU); g.fill(); }
    g.beginPath(); g.moveTo(x - h * .24, base); g.quadraticCurveTo(x - h * .27, base - h * .58, x - h * .05, base - h * .64); g.lineTo(x + h * .06, base - h * .64);
    g.quadraticCurveTo(x + h * .27, base - h * .56, x + h * .24, base); g.fill();
    g.fillRect(Math.min(x, x + dir * h * .5), base - h * .26, h * .5, h * .1);
  }
  /* 日本の横型信号。青は左、赤は右。 */
  function signal(g, x, y, s, on, pole) {
    if (pole) rect(g, x + s * 1.5, y, Math.max(s * .12, 1), pole, '#0b0e16');
    g.fillStyle = '#10141d'; g.beginPath();
    if (g.roundRect) g.roundRect(x - s * 1.55, y - s * .55, s * 3.1, s * 1.1, s * .5); else g.rect(x - s * 1.55, y - s * .55, s * 3.1, s * 1.1);
    g.fill();
    [['go', -1, '96,226,200'], ['wait', 0, '250,196,60'], ['stop', 1, '240,84,60']].forEach(([k, i, c]) => {
      disc(g, x + i * s, y, s * .36, on === k ? `rgb(${c})` : '#1c222d');
      if (on === k) glow(g, x + i * s, y, s * 3.4, c, .75);
    });
  }
  function flower(g, x, y, r, a) {
    line(g, x, y, x + r * .3, y + r * 4, 'rgba(40,58,34,.95)', Math.max(r * .16, 1));
    for (let i = 0; i < 5; i++) {
      const an = i / 5 * TAU + (a || 0);
      g.fillStyle = i % 2 ? '#e9c233' : '#f4d548'; g.beginPath(); g.ellipse(x + Math.cos(an) * r * .6, y + Math.sin(an) * r * .5, r * .56, r * .26, an, 0, TAU); g.fill();
    }
    for (let i = 0; i < 7; i++) { const an = i / 7 * TAU; line(g, x, y, x + Math.cos(an) * r * .5, y + Math.sin(an) * r * .42, '#a8741c', .5); }
  }
  function floorBoards(g, y, c1, c2) {
    vgrad(g, [[0, c1], [1, c2]], y, H);
    for (let i = -8; i <= 8; i++) line(g, W / 2 + i * W * .05, y, W / 2 + i * W * .17, H, 'rgba(0,0,0,.35)', 1);
  }
  function stars(g, n, seed, maxY) { const r = rng(seed); for (let i = 0; i < n; i++) { const b = r(); rect(g, r() * W, r() * maxY, b > .93 ? 1.8 : 1, b > .93 ? 1.8 : 1, `rgba(220,228,255,${.2 + b * .7})`); } }
  const blink = (t, p) => (t % (p || 1.6)) < (p || 1.6) / 2;

  const S = {
    black(g) { rect(g, 0, 0, W, H, '#05070c'); },

    title(g, t, a, st) {
      const dawn = st.freed;
      layer(g, 'title' + dawn, (c) => {
        vgrad(c, dawn ? [[0, '#31486c'], [.35, '#8a7c92'], [.55, '#e0a37c'], [1, '#3a3038']] : [[0, '#070b1c'], [.32, '#141b38'], [.52, '#4a3440'], [.56, '#8a5136'], [1, '#0a0d16']]);
        if (!dawn) stars(c, 120, 5, H * .36);
        skyline(c, H * .56, 11, dawn ? '#5b4a58' : '#1b1a2a', dawn ? ['#8d7274'] : ['#e9a355', '#f1d6a0', '#7fbfc0'], .32, .02, .11);
        ridge(c, H * .53, H * .12, 21, dawn ? '#3d3a4a' : '#0d1120', 3);
        poly(c, [[0, H * .36], [W * .12, H * .34], [W * .34, H * .5], [W * .5, H * .6], [W * .5, H], [0, H]], dawn ? '#2c2c38' : '#080b14');
        vgrad(c, [[0, 'rgba(10,12,18,0)'], [1, dawn ? '#1d1a22' : '#06080f']], H * .56, H);
        rect(c, 0, H * .6, W, H * .4, dawn ? 'rgba(52,44,50,.8)' : 'rgba(12,15,24,.86)');
        /* 右の広い道と、左の、ない道 */
        poly(c, [[W * .3, H], [W * .98, H], [W * .765, H * .575], [W * .74, H * .575]], dawn ? '#57494e' : '#23232d');
        poly(c, [[W * .405, H * .9], [W * .518, H * .79], [W * .27, H * .57], [W * .2, H * .47], [W * .19, H * .475], [W * .235, H * .6]], dawn ? '#4a424b' : '#1f2333');
        for (let i = 0; i < 7; i++) { const k = i / 7, y = H * (.6 + k * k * .4), x = W * (.752 - k * k * .115); poly(c, [[x - 1 - k * 2, y], [x + 1 + k * 2, y], [x + 1 + k * 3 - k * 3, y + 3 + k * 10], [x - 2 - k * 6, y + 3 + k * 10]], 'rgba(230,220,200,.5)'); }
        for (let i = 0; i < 9; i++) tree(c, W * (.02 + i * .045), H * (.62 + (i % 3) * .05), H * (.34 - (i % 4) * .04), dawn ? '#1e1d28' : '#04060c', 31 + i);
        for (let i = 0; i < 6; i++) { const k = 1 - i / 6, x = W * (.79 + k * k * .19), y = H * (.565 + k * k * .3), h = H * (.05 + k * k * .42); rect(c, x, y - h, 1 + k, h, '#0b0d15'); rect(c, x - 7 * k - 2, y - h, 8 * k + 3, 1 + k, '#0b0d15'); }
      });
      if (!dawn) for (let i = 0; i < 6; i++) { const k = 1 - i / 6, x = W * (.79 + k * k * .19) - 6 * k - 1, y = H * (.565 + k * k * .3) - H * (.05 + k * k * .42); glow(g, x, y + 2, 14 + k * 70, '233,163,85', .5); disc(g, x, y + 1, 1 + k * 1.6, '#ffe2ae'); }
      signal(g, W * .62, H * .47, H * .021, dawn ? (blink(t) ? 'wait' : '') : 'go', H * .13);
      const n = W < H ? [[.7, .935, 5], [.8, .92, 6], [.88, .945, 7], [.76, .965, 6], [.94, .915, 4]] : [[.13, .87, 7], [.19, .93, 9], [.08, .95, 8], [.27, .9, 6], [.23, .82, 5]];
      n.forEach(([x, y, r], i) => { const sw = Math.sin(t * .8 + i) * 1.4; if (!dawn) glow(g, W * x, H * y, r * 5, '240,207,58', .1); flower(g, W * x + sw, H * y, r * H / 300, i); });
    },

    room(g, t, a, st) {
      const n = Math.min((st.runs || 0) + 1, 14);
      layer(g, 'room' + n, (c) => {
        vgrad(c, [[0, '#2b2632'], [.7, '#4b3a38'], [.71, '#2a1f20'], [1, '#120d10']]);
        rect(c, W * .56, H * .08, W * .27, H * .64, '#1a1a24'); rect(c, W * .575, H * .1, W * .24, H * .62, '#39404e');
        rect(c, W * .65, H * .17, W * .09, H * .22, '#7fa6c9'); vgrad(c, [[0, '#53719f'], [1, '#f0b98a']], H * .17, H * .39, W * .65, W * .09);
        rect(c, W * .694, H * .17, 1.4, H * .22, '#1a1a24'); disc(c, W * .8, H * .45, 3, '#c8b38a');
        rect(c, W * .1, H * .3, W * .24, 3, '#1a1417'); for (let i = 0; i < 4; i++) rect(c, W * (.12 + i * .05), H * .22, W * .025, H * .08, ['#38556b', '#7d4a3a', '#5c5a44', '#3b3049'][i]);
        const sx = W * .4, sy = H * .8; const r = rng(4);
        for (let i = 0; i < n; i++) { const x = sx - 11 + (n > 1 ? i * 22 / (n - 1) : 11); const tilt = (r() - .5) * 9; line(c, x, sy, x + tilt, sy - H * .27, ['#2d4a66', '#7a2f2b', '#22252e', '#55663b', '#8a6a35'][i % 5], 3); c.strokeStyle = '#a98c5b'; c.lineWidth = 1.6; c.beginPath(); c.arc(x + tilt + 2.5, sy - H * .27, 2.8, Math.PI, .4); c.stroke(); }
        poly(c, [[sx - 17, sy - H * .1], [sx + 17, sy - H * .1], [sx + 14, sy + 4], [sx - 14, sy + 4]], '#5a4a3a');
        c.fillStyle = '#0d0a0c'; c.beginPath(); c.ellipse(W * .6, H * .86, 13, 4, -.1, 0, TAU); c.ellipse(W * .68, H * .87, 13, 4, .1, 0, TAU); c.fill();
      });
      glow(g, W * .46, H * .02, H * .75, '240,180,110', .28 + Math.sin(t * 1.3) * .01);
    },

    station(g, t, a, st) {
      const red = a.includes('red') || st.d >= 2;
      layer(g, 'station', (c) => {
        vgrad(c, [[0, '#1b2546'], [.4, '#6b4a62'], [.58, '#e08d5c'], [.62, '#20202c'], [1, '#0c0e16']]);
        skyline(c, H * .62, 77, '#151827', ['#f3c77f', '#9fd2d6', '#f0e2c0'], .4, .12, .46);
        rect(c, W * .62, H * .12, W * .4, H * .52, '#10131e'); rect(c, W * .62, H * .34, W * .4, H * .05, '#dfe6e0'); rect(c, W * .66, H * .355, W * .2, H * .02, '#3a7f74');
        for (let i = 0; i < 5; i++) rect(c, W * (.65 + i * .07), H * .42, W * .045, H * .2, '#c99f63');
        for (let i = 0; i < 9; i++) poly(c, [[W * (.0 + i * .12), H], [W * (.075 + i * .12), H], [W * (.2 + i * .075), H * .72], [W * (.155 + i * .075), H * .72]], 'rgba(214,214,205,.34)');
      });
      const r = rng(9);
      for (let i = 0; i < 13; i++) { const sp = red ? 0 : (r() - .5) * 9, x0 = r() * W, h = H * (.17 + r() * .16); let x = (x0 + sp * t) % (W + 40); if (x < -20) x += W + 40; person(g, x, H * .71 + h * .42, h, { w: r() > .5, umb: r() > .72 ? 'closed' : '', c: '#0a0c14' }); }
      signal(g, W * .24, H * .24, H * .038, red ? 'stop' : 'go', H * .5);
      signal(g, W * .52, H * .36, H * .02, red ? 'stop' : 'go', H * .28);
      if (red) for (let i = 0; i < 4; i++) signal(g, W * (.33 + i * .05), H * (.47 + i * .012), H * .01, 'stop', H * .13);
      glow(g, W * .8, H * .5, H * .4, '240,180,110', .3);
    },

    minato(g, t, a) {
      layer(g, 'minato', (c) => {
        rect(c, 0, 0, W, H, '#1a1416');
        const x0 = W * .08, x1 = W * .92, y0 = H * .06, y1 = H * .66;
        vgrad(c, [[0, '#0c1226'], [.7, '#2b2a44'], [1, '#17151f']], y0, y1, x0, x1 - x0);
        const r = rng(15); c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
        for (let i = 0; i < 46; i++) { const cc = ['240,180,100', '240,120,90', '120,210,200', '240,226,190'][Math.floor(r() * 4)]; const x = x0 + r() * (x1 - x0), y = y0 + H * .12 + r() * H * .42, rr = 4 + r() * 10; c.globalCompositeOperation = 'lighter'; disc(c, x, y, rr, `rgba(${cc},${.08 + r() * .2})`); }
        c.restore();
        for (let i = 0; i <= 3; i++) rect(c, x0 + (x1 - x0) * i / 3 - 2, y0, 4, y1 - y0, '#241a18');
        rect(c, x0 - 4, y1, x1 - x0 + 8, 6, '#3a2720');
        poly(c, [[0, y0 - 4], [W * .16, y0 - 4], [W * .07, H * .7], [0, H * .72]], '#4a1f22'); poly(c, [[W, y0 - 4], [W * .84, y0 - 4], [W * .93, H * .7], [W, H * .72]], '#4a1f22');
        c.fillStyle = '#d8cfc0'; c.beginPath(); c.ellipse(W * .5, H * .93, W * .36, H * .14, 0, 0, TAU); c.fill();
        vgrad(c, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,6,8,.72)']], H * .78, H);
        [[.36, .86], [.64, .86]].forEach(([x, y]) => { c.fillStyle = 'rgba(245,240,230,.95)'; c.beginPath(); c.ellipse(W * x, H * y, W * .075, H * .035, 0, 0, TAU); c.fill(); c.fillStyle = '#d98a63'; c.beginPath(); c.ellipse(W * x, H * y - 1, W * .032, H * .013, -.2, 0, TAU); c.fill(); });
        [[.45, .82], [.56, .82]].forEach(([x, y]) => { c.strokeStyle = 'rgba(220,235,240,.6)'; c.lineWidth = 1; c.strokeRect(W * x - 4, H * y - 18, 8, 13); line(c, W * x, H * y - 5, W * x, H * y + 4, 'rgba(220,235,240,.6)'); });
      });
      if (a.includes('man')) {
        const k = Math.min(t / 6, 1);
        g.save(); g.beginPath(); g.rect(W * .08, H * .06, W * .84, H * .6); g.clip(); person(g, W * .27, H * .98, H * .72, { c: '#05070d' }); if (k > .5) person(g, W * .44, H * .98, H * .67, { w: true, c: '#05070d' }); g.restore();
        rect(g, W * .08 + W * .84 / 3 - 2, H * .06, 4, H * .6, '#241a18'); rect(g, W * .08 - 4, H * .66, W * .84 + 8, 6, '#3a2720');
      }
      const f = 1 + Math.sin(t * 9) * .08 + Math.sin(t * 5.3) * .06;
      rect(g, W * .505 - 1.5, H * .77, 3, H * .07, '#e9e0cc'); disc(g, W * .505, H * .757, 2, '#ffe7a8');
      glow(g, W * .505, H * .755, H * .5 * f, '250,180,90', .5);
    },

    fuku(g, t) {
      layer(g, 'fuku', (c) => {
        vgrad(c, [[0, '#3a1d18'], [.5, '#6b3a26'], [1, '#1c0f0d']]);
        for (let i = 0; i < 9; i++) { rect(c, W * (.05 + i * .104), H * .1, W * .055, H * .22, '#e6d6ae'); for (let k = 0; k < 4; k++) rect(c, W * (.05 + i * .104) + W * .02, H * (.125 + k * .043), W * .015, H * .025, k === 3 ? '#a33424' : '#3a2a22'); }
        rect(c, 0, H * .38, W, 4, '#2a1510'); for (let i = 0; i < 22; i++) { const h = 9 + (i * 7 % 5) * 3; rect(c, W * (.02 + i * .045), H * .38 - h, 7, h, ['#7a3a2c', '#c5b48a', '#40564d', '#93603a'][i % 4]); }
        rect(c, 0, H * .68, W, H * .07, '#a3502f'); rect(c, 0, H * .68, W, 2.5, '#e39a5f'); rect(c, 0, H * .75, W, H * .25, '#3a1913');
        for (let i = 0; i < 6; i++) { rect(c, W * (.1 + i * .16), H * .9, W * .07, 5, '#8c2f22'); rect(c, W * (.13 + i * .16), H * .92, 4, H * .08, '#1a0c0a'); }
        person(c, W * .24, H * .82, H * .52, { c: '#1a0f0d' }); rect(c, W * .24 - 7, H * .3, 14, 5, '#e8e0d0'); rect(c, 0, H * .68, W, H * .07, 'rgba(163,80,47,1)'); rect(c, 0, H * .68, W, 2.5, '#e39a5f'); rect(c, 0, H * .75, W * .5, H * .15, '#3a1913');
        c.fillStyle = '#efe6d4'; c.beginPath(); c.ellipse(W * .55, H * .712, W * .1, H * .026, 0, 0, TAU); c.fill();
        for (let i = 0; i < 6; i++) { c.fillStyle = i === 3 ? '#4a2511' : '#dba55e'; c.beginPath(); c.ellipse(W * (.482 + i * .027), H * .708, W * .02, H * .032, -.2, Math.PI, TAU); c.fill(); }
      });
      const sw = Math.sin(t * .9) * 1.5;
      [.8, .93].forEach((x, i) => { const xx = W * x + sw * (i ? 1 : -1), y = H * .5; line(g, W * x, H * .38, xx, y - 15, '#1a0c0a'); g.fillStyle = '#d23a26'; g.beginPath(); g.ellipse(xx, y, 13, 17, 0, 0, TAU); g.fill(); rect(g, xx - 6, y - 18, 12, 3, '#1a0c0a'); rect(g, xx - 6, y + 15, 12, 3, '#1a0c0a'); rect(g, xx - 1.5, y - 8, 3, 15, '#2a0f0a'); glow(g, xx, y, H * .3, '250,90,50', .42); });
      for (let i = 0; i < 7; i++) { const k = (t * .12 + i / 7) % 1; disc(g, W * (.55 + Math.sin(t * .6 + i * 2) * .03), H * (.68 - k * .4), 6 + k * 20, `rgba(245,235,220,${.07 * (1 - k)})`); }
      glow(g, W * .5, H * .1, H * .8, '255,190,110', .3);
    },

    window(g, t) {
      layer(g, 'window', (c) => {
        vgrad(c, [[0, '#0b0e1a'], [.75, '#1c1a26'], [.76, '#17171f'], [1, '#08090f']]);
        for (let y = 0; y < H * .75; y += 9) for (let x = (y / 9 % 2) * 10 - 10; x < W; x += 20) { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1; c.strokeRect(x, y, 20, 9); }
        const x0 = W * .24, w = W * .52, y0 = H * .16, h = H * .46;
        vgrad(c, [[0, '#f0bb74'], [1, '#c47a46']], y0, y0 + h, x0, w);
        poly(c, [[x0, y0], [x0 + w * .14, y0], [x0 + w * .05, y0 + h], [x0, y0 + h]], '#8c3a34'); poly(c, [[x0 + w, y0], [x0 + w * .86, y0], [x0 + w * .95, y0 + h], [x0 + w, y0 + h]], '#8c3a34');
        rect(c, x0 + w * .34, y0 + h * .78, w * .32, 4, '#3a2018');
        for (let i = 0; i <= 2; i++) rect(c, x0 + w * i / 2 - 2, y0 - 2, 4, h + 4, '#1d1418'); rect(c, x0 - 4, y0 - 5, w + 8, 5, '#1d1418'); rect(c, x0 - 6, y0 + h, w + 12, 6, '#2b1c1e');
        poly(c, [[x0 - 14, y0 - 24], [x0 + w + 14, y0 - 24], [x0 + w + 24, y0 - 4], [x0 - 24, y0 - 4]], '#23424a'); for (let i = 0; i < 9; i += 2) poly(c, [[x0 - 14 + (w + 28) * i / 9, y0 - 24], [x0 - 14 + (w + 28) * (i + 1) / 9, y0 - 24], [x0 - 24 + (w + 48) * (i + 1) / 9, y0 - 4], [x0 - 24 + (w + 48) * i / 9, y0 - 4]], '#c9c0aa');
        poly(c, [[x0, H * .76], [x0 + w, H * .76], [x0 + w * 1.3, H], [x0 - w * .3, H]], 'rgba(240,170,95,.16)');
      });
      const x0 = W * .24, w = W * .52, b = H * .62, n = Math.sin(t * .5) * 1.2;
      sitter(g, x0 + w * .24, b, H * .3, { dir: 1, c: '#1b1216' }); sitter(g, x0 + w * .76, b, H * .285, { dir: -1, w: true, c: '#1b1216' });
      disc(g, x0 + w * .5, b - H * .12 + n * .2, 1.6, '#fff0c0'); glow(g, x0 + w * .5, b - H * .12, H * .22, '255,200,110', .5);
      glow(g, W * .5, H * .4, H * .75, '240,170,95', .3);
    },

    street(g, t, a, st) {
      layer(g, 'street', (c) => {
        vgrad(c, [[0, '#0a0f22'], [.55, '#2f2a42'], [.62, '#1a1a25'], [1, '#090a11']]);
        poly(c, [[0, 0], [W * .3, H * .3], [W * .3, H * .63], [0, H * .86]], '#12141f'); poly(c, [[W, 0], [W * .72, H * .32], [W * .72, H * .62], [W, H * .84]], '#0e111b');
        const r = rng(44); for (let i = 0; i < 30; i++) { const k = r(), y = H * (.12 + r() * .5); rect(c, W * k * .28, y, 4, 5, `rgba(240,190,120,${.25 + r() * .5})`); }
        for (let i = 0; i < 5; i++) { const k = i / 5; rect(c, W * (.75 + k * k * .3), H * (.5 - k * .1), 12 + k * 22, 14 + k * 28, 'rgba(240,190,120,.5)'); }
        skyline(c, H * .62, 8, '#171a2b', ['#f0c98a', '#9fd2d6'], .3, .05, .2);
        rect(c, W * .2, H * .28, 4, H * .62, '#07090f'); rect(c, W * .2 - 7, H * .5, 18, 24, '#e8e2d2'); rect(c, W * .2 - 4, H * .515, 12, 9, '#7d6a55'); rect(c, W * .2 - 4, H * .56, 12, 1.5, '#a33');
      });
      glow(g, W * .2, H * .28, H * .55, '233,163,85', .5); person(g, W * .28, H * .87, H * .3, { w: true });
      const x = (W * 1.2 - t * 9) % (W * 1.5); person(g, x, H * .76, H * .22, { umb: 'closed' });
      signal(g, W * .52, H * .4, H * .02, st.d >= 2 ? 'stop' : 'go', H * .23);
    },

    parking(g, t, a) {
      layer(g, 'parking', (c) => {
        const vx = W * .56, vy = H * .46; rect(c, 0, 0, W, H, '#1a2022');
        poly(c, [[0, 0], [W, 0], [vx + 30, vy - 14], [vx - 30, vy - 14]], '#262d2e'); poly(c, [[0, H], [W, H], [vx + 30, vy + 12], [vx - 30, vy + 12]], '#333a38');
        rect(c, vx - 30, vy - 14, 60, 26, '#0d1a26'); skyline(c, vy + 12, 3, '#0a0f18', ['#e9b66f'], .3, .01, .04);
        for (let i = 0; i < 6; i++) { const k = Math.pow(i / 5, 2.2); [-1, 1].forEach((s) => { const x = vx + s * (34 + k * W * .5), w = 4 + k * 30, top = vy - 14 - k * vy, bot = vy + 12 + k * (H - vy); rect(c, x - w / 2, top, w, bot - top, s < 0 ? '#3d4543' : '#2c3333'); rect(c, x - w / 2, bot - (bot - top) * .22, w, (bot - top) * .07, '#c7a02e'); }); }
        for (let i = -4; i <= 4; i++) line(c, vx + i * 8, vy + 12, vx + i * W * .24, H, 'rgba(230,230,220,.2)', 1);
        c.font = `700 ${Math.round(H * .16)}px sans-serif`; c.fillStyle = 'rgba(230,226,210,.3)'; c.fillText('3', W * .1, H * .52);
        c.fillStyle = '#0c1014'; c.beginPath(); c.moveTo(W * .68, H * .72); c.lineTo(W * .71, H * .6); c.quadraticCurveTo(W * .73, H * .54, W * .78, H * .54); c.lineTo(W * .88, H * .54); c.quadraticCurveTo(W * .92, H * .55, W * .94, H * .61); c.lineTo(W * .97, H * .72); c.fill(); disc(c, W * .73, H * .72, 8, '#050608'); disc(c, W * .92, H * .72, 8, '#050608');
      });
      for (let i = 0; i < 5; i++) { const k = Math.pow(i / 4, 2), y = H * .46 - 16 - k * H * .36, w = 16 + k * 90; const on = i !== 3 || (Math.sin(t * 23) + Math.sin(t * 7.1) > -.6); const x = W * .56 - w / 2 - k * W * .14; rect(g, x, y, w, 1.5 + k * 4, on ? '#dcefe4' : '#5d6b66'); if (on) glow(g, x + w / 2, y, 22 + k * 110, '170,220,200', .3); }
      if (a.includes('her') || a.includes('tag')) {
        const tag = a.includes('tag'), h = Math.min(H * .4, W * .62), x = W * .36, foot = H * .9;
        if (tag) glow(g, x, foot - h * .5, h * .9, '143,224,207', .3);
        person(g, x, foot, h, { w: true, c: tag ? '#2f7368' : '#0a0d10' });
        if (tag) {
          const x0 = x - h * .21, x1 = x + h * .21, y0 = foot - h * 1.06, y1 = foot + 2, n = h * .08, c = '#8fe0cf';
          [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(([px, py, sx, sy]) => { line(g, px, py, px + n * sx, py, c, 1.4); line(g, px, py, px, py + n * sy, c, 1.4); });
          const fs = Math.max(Math.round(h * .12), 10), hh = fs * 1.5, lab = LG === 'en' ? 'Miss Aoi' : '葵様'; g.font = `700 ${fs}px sans-serif`;
          const w = Math.max(fs * 2.9, g.measureText(lab).width + fs * .9); rect(g, x - w / 2, y0 - hh - 3, w, hh, c);
          g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#06231d'; g.fillText(lab, x, y0 - hh / 2 - 2.5);
        }
      }
    },

    drive(g, t) {
      layer(g, 'drive', (c) => {
        vgrad(c, [[0, '#060a18'], [.36, '#141a33'], [.46, '#4d3642'], [.47, '#12131b'], [1, '#090a10']]);
        skyline(c, H * .47, 61, '#10121d', ['#e9a355', '#f1d6a0'], .28, .01, .08); ridge(c, H * .455, H * .05, 6, 'rgba(8,10,18,.75)', 1);
        poly(c, [[W * .5 - 5, H * .465], [W * .5 + 5, H * .465], [W * 1.15, H], [-W * .15, H]], '#1d1e27');
        poly(c, [[W * .5 - 5, H * .465], [W * .5 - 4.4, H * .465], [-W * .06, H], [-W * .1, H]], 'rgba(235,230,215,.6)'); poly(c, [[W * .5 + 5, H * .465], [W * .5 + 4.4, H * .465], [W * 1.06, H], [W * 1.1, H]], 'rgba(235,230,215,.6)');
      });
      for (let i = 0; i < 9; i++) { const k = ((i / 9 + t * .32) % 1), z = k * k * k, y = H * (.468 + z * .56), h = 1 + z * 40, w = .6 + z * 13; poly(g, [[W * .5 - w * .7, y], [W * .5 + w * .7, y], [W * .5 + w, y + h], [W * .5 - w, y + h]], `rgba(240,232,210,${.2 + z * .7})`); }
      for (let i = 0; i < 6; i++) { const k = ((i / 6 + t * .16) % 1), z = k * k * k; [-1, 1].forEach((s) => { const x = W * .5 + s * (9 + z * W * .75), y = H * (.45 - z * .52), b = H * (.47 + z * .4); line(g, x, y, x, b, '#0a0c13', .6 + z * 4); disc(g, x - s * (2 + z * 24), y, .8 + z * 5, '#ffe0a8'); glow(g, x - s * (2 + z * 24), y, 8 + z * 130, '233,163,85', .5); }); }
      dash(g, t);
    },

    old(g, t, a, st) {
      const moving = !(a.includes('dog') || a.includes('man')); const tt = moving ? t : 0;
      layer(g, 'old', (c) => { vgrad(c, [[0, '#03050b'], [.5, '#0a1016'], [1, '#0b0c0e']]); stars(c, 40, 3, H * .3); poly(c, [[W * .5 - 8, H * .5], [W * .5 + 8, H * .5], [W * .92, H], [W * .08, H]], '#1a1a1b'); });
      glow(g, W * .5, H * .78, H * .72, '235,225,180', .42); glow(g, W * .5, H * .56, H * .3, '235,225,180', .3);
      for (let i = 9; i >= 0; i--) { const k = 1 - ((i / 10 + 1 - (tt * .09) % .1) % 1), z = k * k * k; [-1, 1].forEach((s) => { const id = i * 2 + (s > 0 ? 1 : 0); const x = W * .5 + s * (16 + z * W * .85 + (id * 37 % 13)), b = H * (.52 + z * .5), h = H * (.22 + z * 1.5); const l = Math.round(16 + (1 - Math.abs(k - .45) * 2) * 26); g.save(); g.translate(x, b); const c = `rgb(${l},${l},${Math.round(l * .8)})`; line(g, 0, 0, s * h * .02, -h, c, 1 + z * 22); for (let j = 0; j < 6; j++) { const y = -h * (.34 + j * .12), d = (j % 2 ? 1 : -1); line(g, 0, y, d * h * (.1 + (id * 7 + j * 3) % 5 * .03), y - h * .12, c, .6 + z * 5); } g.restore(); }); }
      if (a.includes('dog')) {
        const x = W * .5, y = H * .74, s = H / 300; glow(g, x, y, 60 * s, '240,230,190', .4);
        g.fillStyle = '#6e5a42'; g.beginPath(); g.ellipse(x, y, 11 * s, 14 * s, 0, 0, TAU); g.fill(); rect(g, x - 9 * s, y + 5 * s, 5 * s, 16 * s, '#5d4b37'); rect(g, x + 4 * s, y + 5 * s, 5 * s, 16 * s, '#5d4b37');
        disc(g, x, y - 17 * s, 9 * s, '#7a654b'); poly(g, [[x - 9 * s, y - 20 * s], [x - 7 * s, y - 32 * s], [x - 1 * s, y - 24 * s]], '#5d4b37'); poly(g, [[x + 9 * s, y - 20 * s], [x + 7 * s, y - 32 * s], [x + 1 * s, y - 24 * s]], '#5d4b37');
        g.fillStyle = '#8d775a'; g.beginPath(); g.ellipse(x, y - 13 * s, 4.5 * s, 4 * s, 0, 0, TAU); g.fill(); disc(g, x, y - 15 * s, 1.7 * s, '#15100c'); rect(g, x - 8 * s, y - 9 * s, 16 * s, 3.4 * s, '#c8362a');
        if (t % 5 > .16) { [-1, 1].forEach((k) => { disc(g, x + k * 4 * s, y - 19 * s, 1.7 * s, '#eaffd8'); glow(g, x + k * 4 * s, y - 19 * s, 12 * s, '200,255,190', .85); }); }
      }
      if (a.includes('man')) { glow(g, W * .5, H * .62, H * .3, '240,230,190', .35); person(g, W * .5, H * .86, H * .4, { umb: st.forgot ? 'open' : '', c: '#17171a' }); if (!st.forgot) line(g, W * .5 + 6, H * .6, W * .5 + 24, H * .63, '#17171a', 4); }
      dash(g, t);
    },

    mansion(g, t) {
      layer(g, 'mansion', (c) => {
        vgrad(c, [[0, '#0a1022'], [.5, '#25304a'], [.8, '#3a3a4c'], [1, '#0a0c12']]); stars(c, 110, 13, H * .5);
        disc(c, W * .8, H * .18, H * .06, '#e9e2c6'); glow(c, W * .8, H * .18, H * .45, '220,220,200', .35);
        ridge(c, H * .72, H * .1, 5, '#0b0f18', 4);
        c.save(); c.translate(W * .5, H * .78); const u = H / 300, B = '#0a0c13', E = '#12141f';
        c.rotate(-.018); c.fillStyle = B; c.fillRect(-92 * u, -112 * u, 150 * u, 118 * u); poly(c, [[-104 * u, -110 * u], [-18 * u, -166 * u], [70 * u, -110 * u]], E);
        c.rotate(.05); c.fillStyle = B; c.fillRect(44 * u, -150 * u, 52 * u, 160 * u); poly(c, [[36 * u, -148 * u], [70 * u, -200 * u], [104 * u, -148 * u]], E);
        c.rotate(-.075); c.fillStyle = B; c.fillRect(-146 * u, -74 * u, 62 * u, 82 * u); poly(c, [[-154 * u, -72 * u], [-114 * u, -104 * u], [-78 * u, -72 * u]], E); c.fillRect(-60 * u, -184 * u, 12 * u, 40 * u);
        c.rotate(.12); c.fillStyle = B; c.fillRect(88 * u, -70 * u, 58 * u, 70 * u); poly(c, [[82 * u, -68 * u], [118 * u, -92 * u], [152 * u, -68 * u]], E); c.restore();
        rect(c, 0, H * .8, W, H * .2, '#07090e'); poly(c, [[W * .46, H * .8], [W * .54, H * .8], [W * .68, H], [W * .32, H]], '#1a1b20');
        [[.3], [.68]].forEach(([x]) => rect(c, W * x, H * .72, 9, H * .2, '#14161d')); rect(c, W * .3 - 3, H * .75, 15, 22, '#6b5236');
        tree(c, W * .1, H * .86, H * .6, '#05070b', 5); tree(c, W * .93, H * .9, H * .66, '#05070b', 9);
      });
      const u = H / 300, w = [[-70, -86], [-42, -88], [-8, -88], [24, -86], [-66, -44], [22, -42], [62, -118], [64, -72], [-126, -44], [112, -40]];
      w.forEach(([x, y], i) => { const on = i % 2 === 0 || (i === 3 && Math.sin(t * .4) > .2); const X = W * .5 + x * u, Y = H * .78 + y * u; rect(g, X, Y, 13 * u, 18 * u, on ? '#f0b765' : '#171b27'); rect(g, X + 6 * u, Y, 1, 18 * u, '#0a0c13'); if (on) glow(g, X + 6 * u, Y + 8 * u, 40 * u, '240,175,95', .4); });
      rect(g, W * .5 - 14 * u, H * .78 - 34 * u, 20 * u, 36 * u, '#3b2417'); disc(g, W * .5 + 2 * u, H * .78 - 16 * u, 1.6 * u, '#e2c375');
    },

    hall(g, t) {
      layer(g, 'hall', (c) => {
        vgrad(c, [[0, '#231814'], [.66, '#4a2f20'], [.67, '#241610'], [1, '#0d0806']]);
        for (let i = 0; i < 26; i++) rect(c, i * W / 25, 0, 1, H * .66, 'rgba(0,0,0,.2)'); floorBoards(c, H * .67, '#3b2418', '#0f0907');
        for (let i = 0; i < 10; i++) { const y = H * (.72 - i * .055), x = W * (.4 + i * .038); poly(c, [[x, y], [W * .98, y], [W * .98, y - H * .056], [x + W * .038, y - H * .056], [x + W * .038, y - 1]], i % 2 ? '#5c3a26' : '#4f3121'); rect(c, x, y - 1.5, W * .98 - x, 1.5, '#8a5c3a'); }
        for (let i = 0; i < 11; i++) { const x = W * (.4 + i * .038), y = H * (.72 - i * .055); rect(c, x, y - H * .16, 1.8, H * .16, '#1d110b'); } line(c, W * .39, H * .57, W * .8, H * .0, '#1d110b', 4);
        rect(c, W * .11, H * .22, W * .1, H * .5, '#1b100b'); disc(c, W * .16, H * .33, W * .034, '#d8c79c'); rect(c, W * .13, H * .44, W * .06, H * .22, '#0c0705');
        rect(c, W * .26, H * .3, W * .1, H * .38, '#120b08'); rect(c, W * .275, H * .32, W * .07, H * .36, '#a4683a');
        [[.27, .1], [.33, .08], [.05, .12]].forEach(([x, y], i) => { rect(c, W * x, H * y, W * .05, H * .11, '#8a6a38'); rect(c, W * x + 2, H * y + 2, W * .05 - 4, H * .11 - 4, ['#28353a', '#3a2a2e', '#2a3226'][i]); });
      });
      const s = Math.sin(t * 3.4) * .3; line(g, W * .16, H * .45, W * .16 + Math.sin(s) * H * .17, H * .45 + Math.cos(s) * H * .17, '#c9a55a', 1.4); disc(g, W * .16 + Math.sin(s) * H * .17, H * .45 + Math.cos(s) * H * .17, 4, '#d9b86a');
      line(g, W * .16, H * .33, W * .16 + Math.cos(-t * .7) * W * .02, H * .33 + Math.sin(-t * .7) * W * .02, '#1b100b', 1.4); line(g, W * .16, H * .33, W * .16 + Math.cos(t * .11) * W * .014, H * .33 + Math.sin(t * .11) * W * .014, '#1b100b', 1.8);
      person(g, W * .44, H * .82, H * .34, { w: true, c: '#120b09' }); poly(g, [[W * .44 - 9, H * .62], [W * .44 + 9, H * .62], [W * .44 + 11, H * .73], [W * .44 - 11, H * .73]], 'rgba(226,218,200,.75)');
      const f = 1 + Math.sin(t * 7) * .03; glow(g, W * .5, H * .06, H * .85 * f, '245,180,100', .5); disc(g, W * .5, H * .07, 5, '#ffe6b0'); line(g, W * .5, 0, W * .5, H * .06, '#1d110b', 1.5);
    },

    dining(g, t) {
      layer(g, 'dining', (c) => {
        vgrad(c, [[0, '#1f1614'], [.62, '#4b3527'], [.63, '#1f130f'], [1, '#0c0706']]);
        rect(c, W * .28, H * .08, W * .44, H * .33, '#6b4a2c'); rect(c, W * .295, H * .1, W * .41, H * .29, '#1c3a30');
        c.strokeStyle = 'rgba(232,236,222,.85)'; c.lineWidth = 1; line(c, W * .5, H * .13, W * .5, H * .36, 'rgba(232,236,222,.5)', 1);
        c.font = `${Math.round(Math.min(H * .055, W * .034) * (LG === 'en' ? .78 : 1))}px sans-serif`; c.fillStyle = 'rgba(236,240,228,.9)'; c.textAlign = 'center'; c.fillText(LG === 'en' ? 'Curry' : 'カレー', W * .397, H * .185); c.fillText(LG === 'en' ? 'Cold noodles' : '冷やし中華', W * .603, H * .185);
        [.36, .565].forEach((x) => { for (let k = 0; k < 3; k++) { const X = W * x + k * W * .03, Y = H * .25, s = H * .05; const L = (a1, b1, a2, b2) => line(c, X + a1 * s, Y + b1 * s, X + a2 * s, Y + b2 * s, 'rgba(236,240,228,.85)', 1); L(0, 0, .9, 0); L(.45, 0, .45, 1); L(.45, .5, .85, .5); L(.15, .5, .15, 1); L(-.05, 1, .95, 1); } });
        poly(c, [[W * .14, H * .7], [W * .86, H * .7], [W * 1.02, H * .98], [-W * .02, H * .98]], '#6b4427'); poly(c, [[-W * .02, H * .98], [W * 1.02, H * .98], [W * 1.02, H], [-W * .02, H]], '#2a170d');
        for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(238,230,212,.75)'; c.beginPath(); c.ellipse(W * (.2 + i * .12), H * (.79 + (i % 2) * .06), W * .035, H * .014, 0, 0, TAU); c.fill(); }
      });
      for (let i = 0; i < 6; i++) { const x = W * (.16 + i * .136), n = Math.sin(t * .35 + i * 1.7) * 1; sitter(g, x, H * .72 + n * .3, H * .27, { w: i === 1 || i === 4, dir: i < 3 ? 1 : -1, c: i === 1 ? '#cfc6b6' : '#130c0a' }); }
      rect(g, 0, H * .7, W * .14, 0, '#000'); [.3, .7].forEach((x) => { line(g, W * x, 0, W * x, H * .05, '#120b09', 1.4); poly(g, [[W * x - 5, H * .05], [W * x + 5, H * .05], [W * x + 14, H * .1], [W * x - 14, H * .1]], '#8c5a2e'); glow(g, W * x, H * .12, H * .6, '250,190,110', .42); });
    },

    corridor(g, t) {
      layer(g, 'corridor', (c) => {
        const vx = W * .5, vy = H * .44; rect(c, 0, 0, W, H, '#120d0d'); poly(c, [[0, 0], [W, 0], [vx, vy]], '#1b1413'); poly(c, [[0, H], [W, H], [vx, vy]], '#4a1f1f'); poly(c, [[W * .3, H], [W * .7, H], [vx, vy]], '#6e2a28'); poly(c, [[0, 0], [0, H], [vx, vy]], '#3d2e26'); poly(c, [[W, 0], [W, H], [vx, vy]], '#33261f');
        for (let i = 7; i >= 0; i--) { const z0 = Math.pow(.62, i), z1 = z0 * .8; [-1, 1].forEach((s) => { const X = (z) => vx + s * z * W * .5, T = (z) => vy - z * H * .3, B = (z) => vy + z * H * .56; poly(c, [[X(z0), T(z0)], [X(z1), T(z1)], [X(z1), B(z1)], [X(z0), B(z0)]], '#17100d'); poly(c, [[X(z0 * .985), T(z0 * .96)], [X(z1 * 1.02), T(z1 * .96)], [X(z1 * 1.02), B(z1)], [X(z0 * .985), B(z0)]], s < 0 ? '#6a4a31' : '#5a3e2a'); const zm = (z0 + z1) / 2; rect(c, X(zm) - 9 * zm, vy - zm * H * .17, 18 * zm, 7 * zm, '#d9cba4'); disc(c, X(z1 * 1.04), vy + zm * H * .14, 2.6 * zm, '#d2b05e'); }); }
        const gr = c.createRadialGradient(vx, vy, 2, vx, vy, H * .5); gr.addColorStop(0, 'rgba(0,0,0,.96)'); gr.addColorStop(.25, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      });
      const f = Math.sin(t * 13) * Math.sin(t * 3.1) > -.5 ? 1 : .55; glow(g, W * .5, H * .06, H * .8, '240,170,95', .4 * f); glow(g, W * .5, H * .29, H * .2, '240,170,95', .25 * f);
      if (t % 17 > 13.4 && t % 17 < 13.8) person(g, W * .5, H * .56, H * .17, { c: '#000' });
    },

    myroom(g, t, a) {
      const night = a.includes('night');
      layer(g, 'myroom' + night, (c) => {
        vgrad(c, [[0, '#191c2a'], [.7, '#2f2e3a'], [.71, '#1d1719'], [1, '#0b090b']]);
        rect(c, W * .58, H * .1, W * .3, H * .4, '#0d1019'); vgrad(c, [[0, '#0a1024'], [1, '#2a2c4a']], H * .12, H * .48, W * .59, W * .28); skyline(c, H * .48, 19, '#10131f', ['#e9b66f'], .25, .02, .12); rect(c, 0, H * .48, W, H * .22, '#2c2b37'); rect(c, W * .58, H * .48, W * .3, 4, '#0d1019'); rect(c, 0, 0, W * .58, H * .48, '#20222f'); rect(c, W * .88, 0, W * .12, H * .48, '#20222f'); rect(c, W * .73, H * .1, 3, H * .38, '#0d1019');
        poly(c, [[W * .55, H * .07], [W * .63, H * .07], [W * .605, H * .54], [W * .54, H * .54]], '#4a4252'); poly(c, [[W * .91, H * .07], [W * .84, H * .07], [W * .865, H * .54], [W * .92, H * .54]], '#4a4252');
        rect(c, W * .1, H * .62, W * .42, 6, '#7a5638'); rect(c, W * .12, H * .64, 6, H * .3, '#3a281b'); rect(c, W * .49, H * .64, 6, H * .3, '#3a281b');
        poly(c, [[W * .24, H * .62], [W * .31, H * .575], [W * .38, H * .62]], '#e9e2cf'); line(c, W * .31, H * .575, W * .31, H * .62, '#8a8272', 1);
        for (let i = 0; i < 9; i++) rect(c, W * (.12 + i * .025), H * (.24 + (i % 3) * .012), W * .02, H * (.13 - (i % 3) * .012), ['#5b3a37', '#38506b', '#6b6240', '#3d3353'][i % 4]); rect(c, W * .1, H * .37, W * .28, 4, '#4a3424');
        poly(c, [[W * .44, H * .5], [W * .5, H * .5], [W * .52, H * .55], [W * .42, H * .55]], '#8f6a3a'); rect(c, W * .467, H * .55, 3, H * .07, '#1a1412');
        if (night) { rect(c, W * .56, H * .72, W * .42, H * .12, '#5a5f78'); rect(c, W * .56, H * .68, W * .1, H * .07, '#c8c6cf'); rect(c, W * .56, H * .84, W * .42, H * .07, '#2a2430'); }
      });
      glow(g, W * .47, H * .56, H * .62, '245,190,115', night ? Math.max(.42 - t * .012, .04) : .46);
    },

    tamaki(g, t) {
      layer(g, 'tamaki', (c) => {
        vgrad(c, [[0, '#17202c'], [.72, '#34414a'], [.73, '#1a1c22'], [1, '#08090c']]);
        rect(c, W * .36, H * .06, W * .4, H * .56, '#0e131b'); vgrad(c, [[0, '#1a2b4a'], [1, '#6f7f96']], H * .08, H * .6, W * .372, W * .376); disc(c, W * .65, H * .2, H * .05, '#f0ead0');
        rect(c, W * .555, H * .06, 3, H * .56, '#0e131b'); rect(c, W * .36, H * .32, W * .4, 3, '#0e131b'); rect(c, W * .34, H * .62, W * .44, 6, '#4b4238');
        poly(c, [[W * .4, H * .75], [W * .72, H * .75], [W * .9, H], [W * .24, H]], 'rgba(190,210,230,.13)'); rect(c, W * .1, H * .6, W * .16, 4, '#5a4a3a'); rect(c, W * .12, H * .61, 3, H * .2, '#3a2f26'); rect(c, W * .23, H * .61, 3, H * .2, '#3a2f26');
        for (let i = 0; i < 4; i++) rect(c, W * (.112 + i * .036), H * .55, W * .026, H * .05, ['#9a3f35', '#54704a', '#c49a3e', '#41607c'][i]);
      });
      glow(g, W * .65, H * .2, H * .6, '200,215,235', .35); sitter(g, W * .48, H * .64, H * .3, { w: true, dir: 1, c: '#0a0d13' });
      const s = Math.sin(t * 2.2) > .6 ? 1 : 0; line(g, W * .48 + H * .12, H * .56 - s, W * .48 + H * .15, H * .55, '#c8d0d8', 1);
    },

    cellar(g, t) {
      layer(g, 'cellar', (c) => {
        rect(c, 0, 0, W, H, '#100c0a'); const r = rng(71);
        for (let row = 0; row < 6; row++) { const y = H * (.03 + row * .15); rect(c, 0, y + H * .125, W, 4, '#3a2718'); let x = 0; while (x < W) { const w = 4 + r() * 5, h = H * (.09 + r() * .03); if (r() > .04) { rect(c, x, y + H * .125 - h, w - .8, h, ['#3a2a20', '#43312a', '#352a2a', '#4a3524'][Math.floor(r() * 4)]); rect(c, x + 1, y + H * .125 - h * .75, w - 2.8, h * .24, '#a8956a'); } x += w; } }
        rect(c, 0, H * .92, W, H * .08, '#0a0706'); poly(c, [[W * .3, H * .78], [W * .7, H * .78], [W * .78, H * .9], [W * .22, H * .9]], '#5b3c22'); poly(c, [[W * .39, H * .875], [W * .41, H * .79], [W * .5, H * .795], [W * .5, H * .88]], '#e6dcc0'); poly(c, [[W * .61, H * .875], [W * .59, H * .79], [W * .5, H * .795], [W * .5, H * .88]], '#d8cdae');
        for (let i = 0; i < 6; i++) { line(c, W * .412, H * (.8 + i * .012), W * .49, H * (.803 + i * .012), 'rgba(60,45,35,.6)', .8); if (i < 3) line(c, W * .51, H * (.803 + i * .012), W * .585, H * (.8 + i * .012), 'rgba(60,45,35,.6)', .8); }
      });
      const s = Math.sin(t * 1.1) * .09, x = W * .5 + Math.sin(s) * H * .3, y = Math.cos(s) * H * .3; line(g, W * .5, 0, x, y, '#000', 1.2); disc(g, x, y + 3, 4, '#ffe9b4'); glow(g, x, y + 3, H * .8, '250,185,95', .58);
    },

    porch(g, t, a) {
      const alone = a.includes('alone');
      layer(g, 'porch', (c) => { vgrad(c, [[0, '#05081a'], [.6, '#16203e'], [.8, '#2a2d48'], [1, '#080a10']]); stars(c, 520, 91, H * .74); c.save(); c.translate(W * .5, H * .3); c.rotate(-.5); const r = rng(17); for (let i = 0; i < 500; i++) { const x = (r() - .5) * W * 1.5, y = (r() + r() + r() - 1.5) * H * .12; rect(c, x, y, 1, 1, `rgba(210,215,255,${r() * .45})`); } c.restore(); skyline(c, H * .79, 23, '#0b0d18', ['#e9a355', '#f1d6a0', '#7fc9bd'], .4, .005, .04); ridge(c, H * .83, H * .05, 40, '#070a11', 3); poly(c, [[W * .24, H * .9], [W * .76, H * .9], [W * .8, H * .95], [W * .2, H * .95]], '#1c1d26'); poly(c, [[W * .2, H * .95], [W * .8, H * .95], [W * .85, H], [W * .15, H]], '#15161e'); });
      const r = rng(8); for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H * .6, b = .4 + .6 * Math.abs(Math.sin(t * (.4 + r()) + i)); disc(g, x, y, .9, `rgba(240,240,255,${b})`); }
      if (alone) { sitter(g, W * .5, H * .9, H * .2, { dir: 1, c: '#04050a' }); rect(g, W * .7, H * .765, 4, 4, '#ffd48a'); glow(g, W * .7 + 2, H * .767, 24, '255,200,120', .8); } else { const o = Math.max(W * .035, H * .05); sitter(g, W * .5 - o, H * .9, H * .2, { dir: -1, c: '#04050a' }); sitter(g, W * .5 + o, H * .9, H * .19, { w: true, dir: 1, c: '#04050a' }); }
      const m = t % 11; if (m < .5) line(g, W * (.7 - m * .5), H * (.1 + m * .2), W * (.7 - m * .5) + 22, H * (.1 + m * .2) - 9, `rgba(255,255,255,${.8 - m * 1.5})`, 1);
    },

    dawn(g, t, a) {
      const sun = a.includes('sun');
      layer(g, 'dawn' + sun, (c) => { vgrad(c, sun ? [[0, '#5b7ba6'], [.4, '#d9b8a0'], [.58, '#ffd08a'], [.62, '#80615a'], [1, '#2a2228']] : [[0, '#0f1a36'], [.38, '#44557c'], [.56, '#b98a88'], [.62, '#2d2b3a'], [1, '#0d0e15']]); if (!sun) stars(c, 50, 2, H * .22); city(c, sun ? '#5a474c' : '#23222f'); });
      grid(g, (i) => (i + Math.floor(t * 1.4)) % 9 < 5 ? '96,226,200' : '240,84,60', sun ? .35 : .8);
      if (sun) { glow(g, W * .62, H * .56, H * .8, '255,190,110', .42); disc(g, W * .62, H * .565, H * .045, '#ffffff'); }
      rect(g, 0, H * .93, W, H * .07, sun ? '#1c171b' : '#07080d'); person(g, W * .3, H * .96, H * .3, { c: sun ? '#1c171b' : '#07080d' }); person(g, W * .3 + Math.max(W * (sun ? .12 : .08), H * (sun ? .13 : .095)), H * .96, H * .285, { w: true, c: sun ? '#1c171b' : '#07080d' });
    },

    signals(g, t) {
      layer(g, 'signals', (c) => { vgrad(c, [[0, '#3f587f'], [.4, '#a28f9b'], [.58, '#eab086'], [.62, '#54464f'], [1, '#1d1a22']]); city(c, '#3f3742'); });
      grid(g, () => (blink(t) ? '250,196,60' : null), 1.1); signal(g, W * .8, H * .2, H * .05, blink(t) ? 'wait' : '', H * .9);
      const k = Math.min(Math.max(t - 34, 0) / 14, 1); for (let i = 0; i < 5; i++) person(g, W * (.1 + i * .055) + (i === 4 ? k * W * .2 : 0), H * .99, H * (.24 + (i % 3) * .02), { w: i % 2, umb: i % 2 ? 'closed' : '', c: '#17151c' }); for (let i = 0; i < 4; i++) person(g, W * (.62 + i * .06), H * .97, H * (.2 + (i % 2) * .02), { w: i % 2 === 0, c: '#1d1a22' });
    },

    supper(g, t, a) {
      const still = a.includes('still'), k = still ? 0 : 1;
      layer(g, 'supper', (c) => {
        vgrad(c, [[0, '#1b1512'], [.6, '#4a3626'], [.61, '#2b2417'], [1, '#100d09']]);
        vgrad(c, [[0, '#1a2444'], [1, '#6a4a55']], H * .12, H * .46, W * .07, W * .24);
        tree(c, W * .13, H * .47, H * .42, '#0b0f18', 12);
        line(c, W * .19, H * .12, W * .19, H * .46, '#2a1d14', 3); line(c, W * .07, H * .29, W * .31, H * .29, '#2a1d14', 2); c.strokeStyle = '#2a1d14'; c.lineWidth = 4; c.strokeRect(W * .07, H * .12, W * .24, H * .34);
        rect(c, W * .74, H * .24, W * .2, H * .36, '#2c1d13'); for (let i = 0; i < 3; i++) line(c, W * .75, H * (.33 + i * .09), W * .93, H * (.33 + i * .09), '#5b3f28', 1.4);
        for (let i = 0; i < 9; i++) line(c, W * (i / 8), H * .61, W * ((i / 8 - .5) * 1.8 + .5), H, 'rgba(0,0,0,.28)', 1);
        poly(c, [[W * .2, H * .72], [W * .8, H * .72], [W * .94, H * .92], [W * .06, H * .92]], '#7b5130'); poly(c, [[W * .06, H * .92], [W * .94, H * .92], [W * .93, H * .95], [W * .07, H * .95]], '#3a2415');
        [[.3, .79], [.5, .77], [.7, .79], [.5, .86]].forEach(([x, y], i) => { c.fillStyle = 'rgba(238,230,212,.85)'; c.beginPath(); c.ellipse(W * x, H * y, W * (i === 3 ? .075 : .042), H * (i === 3 ? .024 : .016), 0, 0, TAU); c.fill(); if (i < 3) { c.fillStyle = '#8a7a6c'; c.beginPath(); c.ellipse(W * x, H * y - 1, W * .024, H * .007, 0, 0, TAU); c.fill(); } });
      });
      const b = (p) => Math.sin(t * .5 + p) * .8 * k, m = Math.min(H * .34, W * .4), fx = W * .27 + m * .46, fy = H * .73 - m * .26;
      sitter(g, W * .27, H * .73 + b(0), m, { dir: 1, c: '#0f0a08' });
      line(g, fx, fy + b(0), fx + m * .26, fy - m * .13 + b(0), '#d8b987', 1.2); line(g, fx, fy + m * .03 + b(0), fx + m * .26, fy - m * .08 + b(0), '#d8b987', 1.2);
      sitter(g, W * .5, H * .725 + b(2), m * .68, { dir: 1, c: '#17100c' });
      if (a.includes('ghost')) person(g, W * .9, H * .71, Math.min(H * .4, W * .62), { w: true, c: '#46352a' });
      sitter(g, W * .74, H * .73 + b(4), m * .92, { w: true, dir: -1, c: '#1d1512' });
      line(g, W * .5, 0, W * .5, H * .1, '#120b09', 1.6); poly(g, [[W * .5 - 8, H * .1], [W * .5 + 8, H * .1], [W * .5 + 26, H * .17], [W * .5 - 26, H * .17]], '#a5713a'); glow(g, W * .5, H * .2, H * .8, '250,190,110', still ? .26 : .5 + Math.sin(t * 2.1) * .015);
    },
    kitchen(g, t) {
      layer(g, 'kitchen', (c) => {
        vgrad(c, [[0, '#8f8a7e'], [.6, '#a39684'], [.61, '#6d5a49'], [1, '#33291f']]); rect(c, W * .3, H * .08, W * .38, H * .36, '#5c5347'); vgrad(c, [[0, '#a9c8de'], [1, '#f6e6c4']], H * .1, H * .42, W * .312, W * .356); rect(c, W * .486, H * .1, 3, H * .32, '#5c5347');
        for (let x = 0; x < W; x += 13) line(c, x, H * .44, x, H * .6, 'rgba(80,70,60,.25)'); for (let y = H * .44; y < H * .6; y += 9) line(c, 0, y, W, y, 'rgba(80,70,60,.25)');
        rect(c, 0, H * .6, W, 6, '#d9cdb8'); rect(c, 0, H * .62, W, H * .2, '#54473a'); for (let i = 0; i < 6; i++) { c.strokeStyle = 'rgba(0,0,0,.3)'; c.strokeRect(W * i / 6 + 3, H * .64, W / 6 - 6, H * .16); }
        rect(c, W * .74, H * .52, W * .09, H * .08, '#b9b4ab'); rect(c, W * .755, H * .5, W * .06, 5, '#c98f4a'); rect(c, W * .16, H * .48, W * .05, H * .12, '#39332e'); 
      });
      person(g, W * .5, H * .92, H * .56, { w: true, c: '#2c2622' });
      layer(g, 'kitchen-table', (c) => { poly(c, [[0, H * .84], [W, H * .8], [W, H], [0, H]], '#8d6a47'); poly(c, [[0, H * .84], [W, H * .8], [W, H * .81], [0, H * .85]], '#d0a676'); disc(c, W * .3, H * .91, 9, '#efe8da'); disc(c, W * .3, H * .908, 6.5, '#4a2c1a'); c.fillStyle = '#efe8da'; c.beginPath(); c.ellipse(W * .62, H * .92, W * .08, H * .028, 0, 0, TAU); c.fill(); rect(c, W * .59, H * .89, W * .055, H * .026, '#cf9650'); }); poly(g, [[W * .312, H * .1], [W * .668, H * .1], [W * .9, H], [W * .4, H]], 'rgba(255,240,200,.12)'); glow(g, W * .49, H * .25, H * .7, '255,235,190', .32);
      for (let i = 0; i < 4; i++) { const k = (t * .16 + i / 4) % 1; disc(g, W * .3 + Math.sin(t + i) * 2, H * (.9 - k * .14), 3 + k * 7, `rgba(255,255,255,${.12 * (1 - k)})`); }
    },

    apart(g, t, a, st) {
      const lit = a.includes('lit');
      layer(g, 'apart' + lit, (c) => {
        vgrad(c, [[0, '#0a0f20'], [.8, '#22263c'], [.81, '#15161e'], [1, '#07080c']]); rect(c, W * .2, H * .04, W * .6, H * .8, '#1c1e29');
        for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) { const x = W * (.235 + k * .138), y = H * (.08 + f * .185); rect(c, x, y, W * .105, H * .105, '#0c0e15'); rect(c, x - 2, y + H * .105, W * .105 + 4, H * .045, '#2b2e3c'); if ((f * 4 + k) % 5 === 0) rect(c, x + 1, y + 1, W * .105 - 2, H * .105 - 1, '#6f5a3e'); }
        rect(c, W * .43, H * .7, W * .14, H * .14, '#3f5a5c'); rect(c, W * .498, H * .7, 2, H * .14, '#12151c'); poly(c, [[W * .4, H * .84], [W * .6, H * .84], [W * .72, H], [W * .28, H]], 'rgba(150,200,195,.1)');
        rect(c, W * .4, H * .675, W * .2, 5, '#3a3e4e');
      });
      if (lit) { const x = W * (.235 + 2 * .138), y = H * (.08 + .185); const k = Math.min(t / 1.2, 1); g.globalAlpha = k; vgrad(g, [[0, '#ffd08a'], [1, '#e79a52']], y, y + H * .105, x, W * .105); g.globalAlpha = 1; glow(g, x + W * .05, y + H * .05, H * .4, '255,190,105', .6 * k); if (t > 1.5) { const m = Math.sin(t * .5) * 2; g.save(); g.beginPath(); g.rect(x, y, W * .105, H * .105); g.clip(); sitter(g, x + W * .035 + m * .4, y + H * .115, H * .09, { dir: 1, c: '#4a2a18' }); sitter(g, x + W * .075 - m * .4, y + H * .115, H * .085, { w: true, dir: -1, c: '#4a2a18' }); g.restore(); } }
      glow(g, W * .5, H * .76, H * .3, '150,215,205', .3); person(g, W * .5, H * .97, H * .26, { c: '#05060a' }); signal(g, W * .9, H * .5, H * .02, t % 14 < 7 ? 'stop' : 'go', H * .4); st;
    },

    morning(g, t) {
      layer(g, 'morning', (c) => {
        vgrad(c, [[0, '#6b5644'], [.6, '#9b7a58'], [.61, '#4a3424'], [1, '#20150e']]); [.12, .58].forEach((x) => { rect(c, W * x, H * .06, W * .3, H * .46, '#4a3526'); vgrad(c, [[0, '#b8d2dd'], [.7, '#e9e2c0'], [1, '#8fa87a']], H * .08, H * .5, W * (x + .012), W * .276); rect(c, W * (x + .146), H * .08, 3, H * .42, '#4a3526'); rect(c, W * x, H * .28, W * .3, 3, '#4a3526'); });
        poly(c, [[W * .08, H * .72], [W * .92, H * .72], [W * 1.05, H], [-W * .05, H]], '#a3703f'); [[.3, .8], [.52, .84], [.72, .79]].forEach(([x, y], i) => { c.fillStyle = '#f0e8d6'; c.beginPath(); c.ellipse(W * x, H * y, W * .06, H * .024, 0, 0, TAU); c.fill(); poly(c, [[W * x - 12, H * y - 2], [W * x - 9, H * y - 12], [W * x + 11, H * y - 12], [W * x + 13, H * y - 2]], i === 1 ? '#1f130c' : '#6b3f1c'); });
      });
      sitter(g, W * .38, H * .74, H * .3, { dir: 1, c: '#241710' }); sitter(g, W * .66, H * .74, H * .285, { w: true, dir: -1, c: '#241710' }); [.12, .58].forEach((x) => poly(g, [[W * x, H * .08], [W * (x + .28), H * .08], [W * (x + .5), H], [W * (x + .1), H]], 'rgba(255,240,195,.1)')); glow(g, W * .3, H * .2, H * .7, '255,235,190', .3);
      const k = (t % 13) / 3; if (k < 1) { const x = W * (.6 + k * .28), y = H * (.3 - Math.sin(k * 3) * .1), f = Math.sin(t * 22) * 4; line(g, x - 5, y - f, x, y, '#2a1c14', 1.6); line(g, x, y, x + 5, y - f, '#2a1c14', 1.6); }
    },
  };

  function city(c, body) { const r = rng(33); for (let j = 0; j < 9; j++) { const y = H * (.62 + j * .034), s = .4 + j * .14; let x = -10; while (x < W + 10) { const w = (9 + r() * 20) * s, h = (5 + r() * 18) * s; rect(c, x, y - h, w, h + H * .04, body); rect(c, x, y - h, w, 1, 'rgba(255,220,190,.18)'); for (let k = 0; k < 3; k++) if (r() < .18) rect(c, x + r() * w, y - h + r() * h, 1.5, 1.5, '#f2c98e'); x += w + 2 * s; } rect(c, 0, y + H * .012, W, 1 + s, 'rgba(0,0,0,.35)'); } }
  function grid(g, col, a) { for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const y = H * (.635 + j * .036), x = W * (.5 + (i - 4) * (.075 + j * .018)), c = col(i + j); if (!c) continue; disc(g, x, y, .9 + j * .16, `rgb(${c})`); glow(g, x, y, 7 + j * 2.4, c, a); } }
  function dash(g, t) { const y = H * .9 + Math.sin(t * 9) * .5; g.fillStyle = '#050609'; g.beginPath(); g.moveTo(0, y + 4); g.quadraticCurveTo(W * .3, y - 10, W * .62, y); g.lineTo(W, y + 5); g.lineTo(W, H); g.lineTo(0, H); g.fill(); g.strokeStyle = '#0c0e14'; g.lineWidth = 6; g.beginPath(); g.arc(W * .27, H * 1.06, H * .2, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); rect(g, W * .455, y - 1, W * .09, H * .055, '#0d2b2a'); line(g, W * .5, y + H * .045, W * .5, y + H * .01, '#6fd0c0', 1.2); }

  /* ── WebGL の仕上げ ── */
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D a,b;uniform float m,t,d,k,s;uniform vec2 r;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float by(vec2 p){vec2 q=mod(p,4.);float x=q.x,y=q.y;float i=mod(x,2.)*2.+mod(y,2.)*3.-mod(x,2.)*mod(y,2.)*4.;float X=floor(x/2.),Y=floor(y/2.);float j=X*2.+Y*3.-X*Y*4.;return (i*4.+j+.5)/16.;}
vec3 px(vec2 u){u=clamp(u,.002,.998);return mix(texture2D(a,u).rgb,texture2D(b,u).rgb,m);}
void main(){vec2 u=v;float w=d*d*.0011;
u.x+=sin(u.y*8.+t*.5)*w+sin(u.y*29.-t*.9)*w*.35;u.y+=sin(u.x*6.+t*.35)*w*.9;
float c1=step(0.,v.x*.94+v.y*.32-.74),c2=step(0.,-v.x*.5+v.y*.8-.36),c3=step(0.,v.x*.3-v.y*.95+.42);
u+=vec2(.004,.013)*d*c1*step(.5,d);u+=vec2(-.012,.006)*(d-1.)*c2*step(1.5,d);u+=vec2(.016,-.01)*(d-2.)*c3*step(2.5,d);
u+=vec2(h(vec2(t,1.))-.5,h(vec2(t,2.))-.5)*s;
float ca=.0011*d;vec3 c=vec3(px(u+vec2(ca,0.)).r,px(u).g,px(u-vec2(ca,0.)).b);
float e1=1.-smoothstep(0.,.006,abs(v.x*.94+v.y*.32-.74)),e2=1.-smoothstep(0.,.006,abs(-v.x*.5+v.y*.8-.36)),e3=1.-smoothstep(0.,.006,abs(v.x*.3-v.y*.95+.42));
c*=1.-.32*(e1*step(.5,d)+e2*step(1.5,d)+e3*step(2.5,d));
vec2 q=v-.5;c*=1.-dot(q,q)*.75;c*=k;c+=(h(floor(v*r)+fract(t)*61.)-.5)*.022;
float L=30.;c=floor(c*L+by(floor(v*r)))/L;gl_FragColor=vec4(c,1.);}`;

  let cv, gl, prog, loc = {}, texA, texB, flat, cur, prev, gc, gp;
  let LG = 'ja';   /* 絵の中の文字のことば */
  let spec = 'black', name = 'black', args = [], t0 = 0, mixT = 1, last = 0, d = 0, dNow = 0, dim = .5, dimNow = .5, shake = 0, state = {}, still = false, dirtyPrev = false;

  function compile(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function tex(unit) { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); return x; }
  function setupGL() {
    gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: false });
    if (!gl) return false;
    prog = gl.createProgram(); gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    ['a', 'b', 'm', 't', 'd', 'k', 's', 'r'].forEach((n) => { loc[n] = gl.getUniformLocation(prog, n); });
    texA = tex(0); texB = tex(1); gl.uniform1i(loc.a, 0); gl.uniform1i(loc.b, 1);
    return true;
  }
  function resize() {
    const dpr = window.devicePixelRatio || 1, w = window.innerWidth, h = window.innerHeight;
    const px = Math.max(1, Math.round(h * dpr / 330));
    W = Math.max(120, Math.ceil(w * dpr / px)); H = Math.max(120, Math.ceil(h * dpr / px));
    [cv, cur, prev].forEach((c) => { c.width = W; c.height = H; });
    cv.style.width = (W * px / dpr) + 'px'; cv.style.height = (H * px / dpr) + 'px';
    if (gl) gl.viewport(0, 0, W, H);
    cacheMap.clear(); mixT = 1; last = 0;
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const gap = now - last; if (gap < 41) return;
    const dt = Math.min(gap / 1000, .1); last = now;
    dNow += (d - dNow) * Math.min(dt * 1.2, 1); dimNow += (dim - dimNow) * Math.min(dt * 2.5, 1); shake *= Math.pow(.02, dt); mixT = Math.min(mixT + dt / 1.1, 1);
    const t = still ? 4 : (now - t0) / 1000;
    gc.globalAlpha = 1; gc.globalCompositeOperation = 'source-over';
    gc.save(); (S[name] || S.black)(gc, t, args, state); gc.restore();
    if (gl) {
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texB); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, cur);
      if (dirtyPrev || mixT < 1) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texA); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, prev); dirtyPrev = false; }
      gl.uniform1f(loc.m, mixT); gl.uniform1f(loc.t, still ? 1 : (now / 1000) % 600); gl.uniform1f(loc.d, dNow); gl.uniform1f(loc.k, dimNow); gl.uniform1f(loc.s, still ? 0 : shake * .05); gl.uniform2f(loc.r, W, H);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else { flat.globalAlpha = 1; flat.drawImage(cur, 0, 0); if (mixT < 1) { flat.globalAlpha = 1 - mixT; flat.drawImage(prev, 0, 0); } flat.globalAlpha = 1 - dimNow; flat.fillStyle = '#05070c'; flat.fillRect(0, 0, W, H); }
  }

  window.Stage = {
    init(canvas) {
      cv = canvas; cur = document.createElement('canvas'); prev = document.createElement('canvas');
      gc = cur.getContext('2d'); gp = prev.getContext('2d');
      try { if (!setupGL()) { gl = null; flat = cv.getContext('2d'); } } catch (e) { gl = null; const c2 = cv.cloneNode(); cv.replaceWith(c2); cv = c2; flat = cv.getContext('2d'); }
      cv.addEventListener('webglcontextlost', (e) => e.preventDefault());
      cv.addEventListener('webglcontextrestored', () => { try { setupGL(); resize(); } catch (e) {} });
      still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      resize(); window.addEventListener('resize', resize); requestAnimationFrame(frame);
    },
    set(s) { if (s === spec) return; spec = s; const p = s.split(/\s+/); gp.drawImage(cur, 0, 0); dirtyPrev = true; const same = p[0] === name; name = p[0]; args = p.slice(1); mixT = same ? .6 : 0; t0 = performance.now(); },
    warp(v) { d = v; }, dim(v) { dim = v; }, shake() { shake = 1; }, state(o) { state = o; },
    lang(l) { if (l !== LG) { LG = l; cacheMap.clear(); } },
    names: Object.keys(S),
  };
})();
