/*
  読み進める仕組み。文章の表示、選択肢、周回の記録、結末のあとの「しわ寄せ帳」。
  物語そのものは story.js にある。
*/
(function () {
  const { N, D, pick, grip, first, kindOf, newState, ENDINGS, HINTS, CHAINS, CHAIN_TITLE, TAKEN, kanji } = window.NOVEL;
  const EN = window.NOVEL_EN, UI = window.UI;
  const $ = (id) => document.getElementById(id);
  const app = $('app'), page = $('page'), clock = $('clock'), after = $('after'), sheet = $('sheet'), sheetBody = $('sheet-body');
  const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ── 周をまたぐ記録 ── */
  const KEY = 'shiwayose.v1';
  const fresh = () => ({ runs: 0, ends: {}, asked: {}, read: {}, last: null, vote: null, ledger: false, freed: false, pro: 0, cont: null, opt: { speed: 34, vol: 80, size: 100, mute: false, lang: null } });
  let P = fresh(), hadSave = false;
  try { const raw = JSON.parse(localStorage.getItem(KEY) || 'null'); if (raw) { hadSave = true; P = Object.assign(fresh(), raw, { opt: Object.assign(fresh().opt, raw.opt) }); } } catch (e) { /* 保存できない環境でも読める */ }
  /* ことば。前から読んでいる人は日本語のまま、はじめての人はブラウザの言葉に合わせる */
  if (!UI[P.opt.lang]) P.opt.lang = hadSave || /^ja\b/i.test(navigator.language || 'ja') ? 'ja' : 'en';
  let lang = P.opt.lang;
  const en = () => lang === 'en';
  const t = (k, ...a) => { const v = UI[lang][k]; return typeof v === 'function' ? v(...a) : v; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* 同上 */ } };

  let S = newState(), env = {}, log = [], run = 0;
  let autoOn = false, skipOn = false, forced = false, typing = null, waiter = null, picker = null;

  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const val = (x, ...a) => (typeof x === 'function' ? x(...a) : x);

  function syncWarp() {
    const d = D(S), eye = [0, 1, 2, 3, 0.8][d];
    app.dataset.d = S.end === 'e8' ? 'free' : d;
    Stage.warp(eye); Sound.setWarp(eye);
    Stage.state({ runs: P.runs, d, forgot: S.forgot, freed: P.freed });
  }

  /* ── 本文 ── */
  function parse(src) { return src.split('\n').map((l) => l.trim()).filter(Boolean); }

  function build(text) {
    const p = document.createElement('p'), sys = text[0] === '◇';
    if (sys) { p.className = 'sys'; text = text.slice(1); } else if (text[0] === '◆') { p.className = 'me'; text = text.slice(1); }
    const whole = document.createElement('span'), shown = document.createElement('span');
    whole.className = 'vh'; whole.textContent = plain(text); shown.setAttribute('aria-hidden', 'true'); p.append(whole, shown);
    const units = [], d = D(S), chance = [0, 0, .035, .1, 0][d];
    const add = (node, ch) => { const b = document.createElement('b'); b.append(node); if (Math.random() < chance) { b.style.top = ((Math.random() - .5) * .34).toFixed(2) + 'em'; b.style.left = ((Math.random() - .5) * .16).toFixed(2) + 'em'; } shown.append(b); units.push([b, ch]); };
    text.split(/(\{[^{}|]+\|[^{}]+\})/).forEach((part) => {
      const m = part.match(/^\{([^|]+)\|([^}]+)\}$/);
      if (m) { const r = document.createElement('ruby'); r.append(m[1]); const rt = document.createElement('rt'); rt.textContent = m[2]; r.append(rt); add(r, m[1]); } else for (const ch of part) add(document.createTextNode(ch), ch);
    });
    return { p, units };
  }
  const plain = (t) => t.replace(/^◆/, '').replace(/\{([^|{}]+)\|[^{}]+\}/g, '$1');

  function type(units, speed) {
    return new Promise((done) => {
      let i = 0, next = performance.now(), alive = true;
      const ps = t('pause');
      const finish = () => { if (!alive) return; alive = false; typing = null; units.forEach(([b]) => b.classList.add('on')); done(); };
      typing = finish;
      if (speed <= 0) return finish();
      const step = (now) => {
        if (!alive) return;
        while (i < units.length && now >= next) {
          const ch = units[i][1], nx = units[i + 1] ? units[i + 1][1] : ' '; units[i][0].classList.add('on'); i++;
          next += speed * (ps.long.includes(ch) && !/[0-9A-Za-z]/.test(nx) ? 7 : ps.mid.includes(ch) && !/[0-9]/.test(nx) ? 4 : ps.dots.includes(ch) ? 5 : 1);
        }
        if (i >= units.length) finish(); else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function click(ms) {
    return new Promise((done) => {
      let timer = null;
      const go = () => { clearTimeout(timer); waiter = null; done(); };
      waiter = go;
      if (ms !== undefined) timer = setTimeout(go, ms);
    });
  }

  async function command(line, me) {
    const [c, ...rest] = line.slice(1).split(' '), arg = rest.join(' ').trim();
    if (c === 'bg') { env.bg = arg; Stage.set(arg); }
    else if (c === 'amb') { env.amb = arg; Sound.amb(arg); }
    else if (c === 'bgm') { env.bgm = arg; Sound.bgm(arg); }
    else if (c === 'time') { env.time = arg; clock.textContent = arg; }
    else if (c === 'se') { if (!skipOn) Sound.se(arg); }
    else if (c === 'shake') Stage.shake();
    else if (c === 'wait') { if (!skipOn) await click(+arg); }
    else if (c === 'auto') { forced = arg === 'on'; app.classList.toggle('forced', forced); }
    else if (c === 'rewrite') { let k = 0; const bland = t('bland'); log.forEach((l) => { if (!l.did && (UI.ja.rewrite.test(l.t) || UI.en.rewrite.test(l.t))) l.t = bland[k++ % bland.length]; }); }
    else if (c === 'ghost' || c === 'refuse') await ghost(arg, me, c === 'refuse');
  }

  async function say(lines, me) {
    page.scrollTop = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line === '---') { page.textContent = ''; log.push({ brk: true, t: '' }); continue; }
      if (line[0] === '@') { await command(line, me); if (me !== run) return; continue; }
      const id = hash(line), seen = !!P.read[id];
      if (skipOn && !seen) setSkip(false);
      const { p, units } = build(line);
      page.querySelectorAll('.next').forEach((n) => n.classList.remove('next', 'turn'));
      page.append(p);
      if (page.scrollHeight > page.clientHeight + 2 && page.children.length > 1) { page.textContent = ''; page.append(p); }
      log.push({ t: plain(line) });
      await type(units, skipOn || P.opt.speed <= 0 ? 0 : P.opt.speed * t('pace'));
      if (me !== run) return;
      P.read[id] = 1;
      let j = i + 1; while (j < lines.length && lines[j][0] === '@') j++;
      if (skipOn) { await click(34); } else if (forced || autoOn) { await click(700 + units.length * (forced ? 62 : 85)); } else {
        p.classList.add('next'); if (lines[j] === '---' || j >= lines.length) p.classList.add('turn');
        await click();
        if (lines[j] === '---') Sound.se('page');
      }
      if (me !== run) return;
    }
  }

  /* ── 選択肢 ── */
  function choiceItem(o, i, why, d) {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button';
    const k = document.createElement('span'); k.className = 'key'; k.textContent = 'ABCDEF'[i];
    const t = document.createElement('span'); t.textContent = o.t;
    b.append(k, t);
    if (o.rec && (d < 4 || why)) {
      b.className = 'is-rec';
      const w = document.createElement('span'); w.className = 'why';
      const em = document.createElement('em'); em.textContent = UI[lang].rec;
      w.append(em, why || ''); b.append(w);
    }
    if (o.by) { const w = document.createElement('span'); w.className = 'why'; const em = document.createElement('em'); em.className = 'by'; em.textContent = o.byT || UI[lang].by(o.by); w.append(em); b.append(w); }
    b.dataset.t = o.t;
    li.append(b);
    return { li, b, t };
  }
  function fit(list) {
    while (page.scrollHeight > page.clientHeight + 2 && page.children.length > 2) page.firstChild.remove();
    list.scrollIntoView({ block: 'nearest' });
  }

  /* 続けて従うほど、断る選択肢は声が出なくなり(何度も押して言葉を取り戻す)、しるべが先に決めてしまう */
  function choose(opts, why, g) {
    return new Promise((done) => {
      const ul = document.createElement('ul'); ul.className = 'choices';
      const d = D(S), born = performance.now(), btns = [], items = [];
      const rec = opts.findIndex((o) => o.rec), hard = rec >= 0 ? g.presses : 1, secs = rec >= 0 ? g.secs : 0;
      const left = opts.map((o) => (!o.rec && !o.ask ? hard : 1));
      let alive = true, spent = 0, prev = born;
      const end = (o, auto) => { alive = false; picker = null; done(o ? { o, auto: !!auto } : null); };
      const draw = (i) => {
        if (left[i] < 1 || hard < 2 || opts[i].rec || opts[i].ask) return;
        const { b, t } = items[i], full = opts[i].t, n = left[i];
        t.textContent = n > 1 ? full.slice(0, Math.ceil(full.length * (hard - n + 1) / hard)) + (en() ? '…' : '……') : full;
        b.classList.toggle('mute', n > 1); b.setAttribute('aria-label', n > 1 ? UI[lang].cantAria(full, n) : full);
      };
      const choose1 = (i, auto) => {
        if (!picker || (!auto && performance.now() - born < 380)) return;
        if (!auto && left[i] > 1) { left[i]--; Sound.se('tap'); const b = items[i].b; b.classList.remove('jolt'); void b.offsetWidth; b.classList.add('jolt'); draw(i); return; }
        end(opts[i], auto);
      };
      opts.forEach((o, i) => {
        const it = choiceItem(o, i, o.rec && secs ? UI[lang].timed : why, d);
        if (hard > 1 && !o.rec && !o.ask) { const c = document.createElement('span'); c.className = 'cant'; c.textContent = UI[lang].cant; it.b.append(c); }
        it.b.addEventListener('click', (e) => { e.stopPropagation(); choose1(i); });
        btns.push(it.b); items.push(it); ul.append(it.li); draw(i);
      });
      page.querySelectorAll('.next').forEach((n) => n.classList.remove('next', 'turn'));
      page.append(ul); fit(ul);
      picker = { pick: (i) => choose1(i), btns, n: opts.length, abort: () => end(null) };
      if (secs) {
        const b = items[rec].b; b.classList.add('timed');
        const tick = (now) => {
          if (!alive) return;
          if (sheet.hidden) spent += Math.min(Math.max(now - prev, 0), 100); prev = now;
          b.style.setProperty('--fill', Math.min(spent / (secs * 1000), 1).toFixed(3));
          if (spent >= secs * 1000) return choose1(rec, true);
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    });
  }

  /* 選択肢が、ひとりでに選ばれる。従いつづけた夜は「おすすめ」が、断りつづけた夜は断るほうが */
  async function ghost(arg, me, refuse) {
    const [a, b] = arg.split('|');
    const ul = document.createElement('ul'); ul.className = 'choices ghost';
    const A = choiceItem({ t: a, rec: !refuse }, 0, t('skipped'), 0), B = choiceItem({ t: b }, 1, '', 0);
    const [won, lost] = refuse ? [B, A] : [A, B];
    [A, B].forEach((x) => { x.b.tabIndex = -1; ul.append(x.li); });
    page.querySelectorAll('.next').forEach((n) => n.classList.remove('next', 'turn'));
    page.append(ul); fit(ul);
    if (skipOn) { ul.remove(); return; }
    await sleep(refuse ? 700 : 500); if (me !== run) return;
    won.b.classList.add('picked'); lost.b.classList.add('gone'); if (refuse) Sound.se('refuse');
    await sleep(1300); ul.remove();
  }

  /* ── 場面を進める ── */
  async function play(id) {
    const me = ++run;
    if (typing) typing(); if (waiter) waiter(); if (picker) picker.abort();
    while (id && me === run) {
      const n = N[id];
      S.node = id;
      P.cont = { S: JSON.parse(JSON.stringify(S)), env: Object.assign({}, env), forced }; save();
      if (n.enter) n.enter(S, P);
      syncWarp();
      page.textContent = '';
      if (n.end) { S.end = n.end; if (n.end === 'e8') syncWarp(); }
      const X = en() && EN.N[id] ? EN.N[id] : null;   /* 英語は言葉だけを差し替える。何が起きるかは story.js のまま */
      await say(parse((X || n).text(S, P)), me);
      if (me !== run) return;
      if (n.fxAfter) n.fxAfter(S, P);
      if (n.end) { finish(n.end, me); return; }
      if (!n.choice) { id = val(n.next, S, P); continue; }

      let asked = false, picked = null, taken = false;
      while (!picked) {
        const c = n.choice(S, P), cx = X ? X.choice(S, P) : c, d = D(S);
        const opts = X ? c.opts.map((o, i) => { const w = cx.opts[i]; return Object.assign({}, o, typeof w === 'string' ? { t: w } : { t: w.t, byT: w.by }); }) : c.opts.slice();
        if (c.ask && !asked) opts.push({ t: cx.askT || (d >= 4 ? t('askBack') : t('ask')), ask: true });
        const keep = skipOn; setSkip(false);
        const res = await choose(opts, cx.why ? cx.why[d] : '', grip(S));
        if (me !== run || !res) return;
        const o = res.o; taken = res.auto;
        if (keep) setSkip(true);
        Sound.se(o.rec || o.ask || d >= 4 ? 'select' : 'refuse');
        log.push({ t: '— ' + o.t, did: true });
        page.textContent = '';
        if (o.ask) { asked = true; P.asked[id] = 1; save(); await say(parse(cx.ask), me); if (me !== run) return; } else picked = o;
      }
      pick(picked, S, P);
      if (taken) { await say(parse(t('autoPicked')), me); if (me !== run) return; }
      log.push({ brk: true, t: '' });
      id = val(picked.go, S, P);
    }
  }

  function begin() {
    S = newState(); env = {}; log = []; setForced(false);
    show('play'); clock.textContent = '';
    play(first(P));
  }
  function resume(c) {
    if (!c || !c.S || !N[c.S.node]) { P.cont = null; save(); return begin(); }
    S = Object.assign(newState(), c.S); env = Object.assign({}, c.env); log = []; setForced(!!c.forced);
    show('play');
    if (env.bg) Stage.set(env.bg); if (env.amb) Sound.amb(env.amb); Sound.bgm(env.bgm || 'off'); clock.textContent = env.time || '';
    play(S.node);
  }

  /* ── 結末のあと ── */
  async function finish(end, me) {
    P.runs++; P.ends[end] = (P.ends[end] || 0) + 1; P.cont = null;
    P.last = { umb: S.umb, din: S.din, call: S.call, end };
    if (end === 'e8') P.freed = true;
    save(); setForced(false); setSkip(false);
    page.textContent = ''; after.textContent = ''; after.scrollTop = 0; show('after');
    if (end !== 'e8') { Sound.bgm('theme'); Sound.amb('silence'); }

    const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text) x.textContent = text; return x; };
    const box = el('div', 'in'), E = ENDINGS.find((e) => e.id === end), EX = en() ? EN.ENDINGS[end] : E, name = EX.name;
    const kind = el('p', 'kind ' + (E.good ? 'good' : 'bad')); kind.append(el('b', '', en() ? EN.kindOf(E) : kindOf(E)), el('span', '', EX.gist));
    box.append(el('p', 'no', t('night', P.runs, kanji(P.runs))), el('h2', '', name), kind);
    const steps = [];
    if (end === 'e1') {
      box.append(el('p', 'lead', t('nothingRefused')));
      (en() ? EN.TAKEN : TAKEN).forEach(([a, b]) => { const r = el('div', 'taken chain-row'); r.append(el('span', '', a), el('span', '', b)); r.classList.add('chain', 'wait'); r.classList.remove('chain'); r.style.visibility = 'hidden'; box.append(r); steps.push(() => { r.style.visibility = ''; return r; }); });
    } else {
      const said = [...new Set(S.ref)], keys = said.filter((k) => CHAINS[k]).concat('you'); /* 最後の「あなた」は、その夜ぜんたいが名取に何をしたか */
      const nos = said.filter((k) => k !== 'gyoza3').length; /* 三皿目は、断ったのではなく、店主に乗った */
      box.append(el('p', 'lead', nos ? t('refused', nos, kanji(nos)) : t('noWrinkle')));
      keys.forEach((k) => {
        const c = el('section', k === 'you' ? 'chain you' : 'chain'); c.append(el('h3', '', (en() ? EN.CHAIN_TITLE : CHAIN_TITLE)[k])); const ol = el('ol'); c.append(ol); c.classList.add('wait'); box.append(c);
        (en() ? EN.CHAINS : CHAINS)[k](S, end).forEach((tx, i) => { const li = el('li', 'wait', tx); ol.append(li); steps.push(() => { if (!i) c.classList.remove('wait'); li.classList.remove('wait'); return li; }); });
      });
    }
    const fin = el('div', 'final wait'), rec = end !== 'e8';
    if (rec) fin.append(el('p', 'sys-voice', t('again')));
    const ul = el('ul', 'choices');
    const opts = rec ? [{ t: t('readAgain'), rec: true, go: begin }, { t: t('backHome'), go: home }] : [{ t: t('thatNight'), go: begin }, { t: t('closeBook'), go: home }];
    opts.forEach((o, i) => { const { li, b } = choiceItem(o, i, rec ? t('predicted') : '', rec ? 0 : 4); b.addEventListener('click', (e) => { e.stopPropagation(); Sound.se('select'); o.go(); }); ul.append(li); });
    fin.append(ul); box.append(fin); after.append(box);
    steps.push(() => { fin.classList.remove('wait'); return fin; });

    let fast = calm;
    after.onclick = () => { fast = true; if (waiter) waiter(); };
    if (!fast) await click(1500);
    for (let i = 0; i < steps.length; i++) {
      if (me !== run) return;
      const x = steps[i]();
      if (fast) continue;
      Sound.se('drop');
      const r = x.getBoundingClientRect(); if (r.bottom > window.innerHeight * .82) after.scrollBy({ top: r.bottom - window.innerHeight * .7, behavior: 'smooth' });
      await click(i === steps.length - 1 ? 0 : 620);
    }
  }

  /* ── 画面の切り替え ── */
  function show(what) {
    app.classList.toggle('is-title', what === 'title'); app.classList.toggle('is-after', what === 'after');
    after.hidden = what !== 'after'; closeSheet();
    Stage.dim(what === 'title' ? 1.05 : .5);
  }
  function home() {
    run++; if (typing) typing(); if (waiter) waiter(); if (picker) picker.abort();
    setForced(false); setSkip(false); setAuto(false);
    S = newState(); syncWarp(); app.dataset.d = 0;
    show('title'); drawTitle();
    Stage.set('title'); Sound.bgm(P.freed ? 'dawn' : 'theme'); Sound.amb(P.freed ? 'morning' : 'insects');
  }
  function drawTitle() {
    const n = Object.keys(P.ends).length;
    $('m-count').textContent = `${n} / ${ENDINGS.length}`;
    $('m-cont').hidden = !P.cont;
    const h = $('hint'), next = HINTS.find(([id]) => !P.ends[id]);
    h.hidden = !P.runs || P.freed || !next; h.textContent = '';
    if (!h.hidden) { const s = document.createElement('span'); s.textContent = t('hintBy'); h.append(s, (en() ? EN.HINTS[next[0]] : next[1]) + t('stop')); }
    app.style.setProperty('--slip', (P.freed ? 0 : .085 + n * .014) + 'em'); app.style.setProperty('--slip2', (P.freed ? 0 : .03 + n * .004) + 'em');
    Stage.state({ runs: P.runs, d: 0, freed: P.freed });
  }

  const setAuto = (v) => { autoOn = v; $('b-auto').setAttribute('aria-pressed', v); if (v && waiter && !picker) waiter(); };
  const setSkip = (v) => { skipOn = v; $('b-skip').setAttribute('aria-pressed', v); if (v) { if (typing) typing(); if (waiter) waiter(); } };
  const setForced = (v) => { forced = v; app.classList.toggle('forced', v); };
  function applyOpt() {
    document.documentElement.style.setProperty('--scale', P.opt.size / 100);
    Sound.setVolume(P.opt.vol / 100); Sound.setMuted(P.opt.mute);
    $('b-mute').setAttribute('aria-pressed', P.opt.mute); $('b-mute').textContent = P.opt.mute ? t('unmute') : t('mute');
  }
  /* ことばを切り替える。読んでいる途中なら、その場面を頭から読み直す */
  function applyLang() {
    document.documentElement.lang = lang; document.title = t('doc');
    [['b-log', 'log'], ['b-skip', 'skip'], ['b-auto', 'auto'], ['b-home', 'home'], ['m-cont', 'cont'], ['m-new', 'start'], ['m-set', 'set'], ['sheet-x', 'close'], ['note', 'note'], ['sub', 'sub']].forEach(([id, k]) => { $(id).textContent = t(k); });
    const h1 = document.querySelector('#title h1'); h1.setAttribute('aria-label', t('doc')); h1.querySelectorAll('span').forEach((s) => { s.textContent = t('cover'); });
    $('m-ends').firstChild.textContent = t('ends') + ' '; $('sub').hidden = !t('sub');
    $('bar').setAttribute('aria-label', t('barLabel')); $('title').setAttribute('aria-label', t('titleLabel')); $('after').setAttribute('aria-label', t('afterLabel'));
    ['ja', 'en'].forEach((l) => $('l-' + l).setAttribute('aria-pressed', l === lang));
    Stage.lang(lang); applyOpt();
  }
  function setLang(l) {
    if (l === lang || !UI[l]) return;
    lang = P.opt.lang = l; save(); applyLang();
    if (app.classList.contains('is-title')) drawTitle();
    else if (!app.classList.contains('is-after') && P.cont) resume(P.cont);
  }

  /* ── 重ねる紙 ── */
  let back = null;
  function openSheet(title, fill) { back = document.activeElement; $('sheet-h').textContent = title; sheetBody.textContent = ''; fill(sheetBody); sheet.hidden = false; $('sheet-x').focus({ preventScroll: true }); }
  function closeSheet() { if (sheet.hidden) return; sheet.hidden = true; if (back && back.focus) back.focus({ preventScroll: true }); }
  function openLog() {
    openSheet(t('log'), (b) => {
      log.forEach((l) => { const p = document.createElement(l.brk ? 'div' : 'p'); if (l.brk) p.className = 'brk'; else { const sys = l.t[0] === '◇'; p.textContent = sys ? l.t.slice(1) : l.t; if (sys) p.className = 'sys-voice'; if (l.did) p.className = 'did'; } b.append(p); });
      requestAnimationFrame(() => { b.scrollTop = b.scrollHeight; });
    });
  }
  function openEnds() {
    openSheet(t('ends'), (b) => {
      const ul = document.createElement('ol'); ul.className = 'ends';
      ENDINGS.forEach((e) => { const li = document.createElement('li'), n = P.ends[e.id]; if (!n) li.className = 'no'; const s = document.createElement('span'); s.textContent = n ? (en() ? EN.ENDINGS[e.id].name : e.name) : '――'; const c = document.createElement('small'); c.textContent = n ? t('times', n) : t('notYet'); if (n) { const k = document.createElement('em'); k.className = e.good ? 'good' : 'bad'; k.textContent = en() ? EN.kindOf(e) : kindOf(e); s.append(k); } li.append(s, c); ul.append(li); });
      b.append(ul);
    });
  }
  function openSet() {
    openSheet(t('set'), (b) => {
      const lr = document.createElement('div'); lr.className = 'set'; const ll = document.createElement('span'); ll.textContent = t('language');
      const grp = document.createElement('div'); grp.className = 'lang';
      [['ja', '日本語'], ['en', 'English']].forEach(([l, label]) => { const x = document.createElement('button'); x.type = 'button'; x.lang = l; x.textContent = label; x.setAttribute('aria-pressed', l === lang); x.addEventListener('click', () => { if (l === lang) return; setLang(l); openSet(); }); grp.append(x); });
      lr.append(ll, grp); b.append(lr);
      const row = (id, label, min, max, step, get, set) => { const d = document.createElement('div'); d.className = 'set'; const l = document.createElement('label'); l.htmlFor = id; l.textContent = label; const i = document.createElement('input'); Object.assign(i, { type: 'range', id, min, max, step, value: get() }); i.addEventListener('input', () => { set(+i.value); applyOpt(); save(); }); d.append(l, i); b.append(d); };
      row('o-speed', t('speed'), 0, 80, 2, () => 80 - P.opt.speed, (v) => { P.opt.speed = 80 - v; });
      row('o-size', t('size'), 80, 140, 5, () => P.opt.size, (v) => { P.opt.size = v; });
      row('o-vol', t('vol'), 0, 100, 5, () => P.opt.vol, (v) => { P.opt.vol = v; P.opt.mute = false; });
      const f = document.createElement('p'); f.className = 'set-foot'; f.textContent = t('saved'); b.append(f);
      const x = document.createElement('button'); x.type = 'button'; x.className = 'danger'; x.textContent = t('erase'); let sure = false;
      x.addEventListener('click', () => { if (!sure) { sure = true; x.textContent = t('eraseSure'); return; } const o = P.opt; P = fresh(); P.opt = o; save(); closeSheet(); home(); });
      b.append(x);
    });
  }

  /* ── 入力 ── */
  function advance(x, y) {
    if (!sheet.hidden || picker || app.classList.contains('is-title') || app.classList.contains('is-after')) return;
    if (forced && !skipOn) { S.taps++; Sound.se('tap'); if (x !== undefined) { const t = document.createElement('i'); t.className = 'tap'; t.style.left = x + 'px'; t.style.top = y + 'px'; app.append(t); setTimeout(() => t.remove(), 720); } return; }
    if (skipOn) return setSkip(false);
    if (typing) typing(); else if (waiter) waiter();
  }
  page.addEventListener('click', (e) => advance(e.clientX, e.clientY));
  app.addEventListener('click', (e) => { if (e.target === app) advance(e.clientX, e.clientY); });
  app.addEventListener('wheel', (e) => { if (e.deltaY < -30 && sheet.hidden && !app.classList.contains('is-title') && !app.classList.contains('is-after') && page.scrollTop <= 0) openLog(); }, { passive: true });
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!sheet.hidden) { if (e.key === 'Escape') { e.preventDefault(); closeSheet(); } return; }
    if (picker) {
      const i = 'abcdef'.indexOf(e.key.toLowerCase()), n = '123456'.indexOf(e.key), k = i >= 0 ? i : n;
      if (e.key.length === 1 && k >= 0 && k < picker.n) { e.preventDefault(); picker.pick(k); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const cur = picker.btns.indexOf(document.activeElement), s = e.key === 'ArrowDown' ? 1 : -1; picker.btns[(cur < 0 ? (s > 0 ? 0 : picker.n - 1) : (cur + s + picker.n) % picker.n)].focus(); }
      return;
    }
    const onButton = document.activeElement && document.activeElement.tagName === 'BUTTON';
    if ((e.key === ' ' || e.key === 'Enter') && !onButton && !e.repeat) { e.preventDefault(); if (app.classList.contains('is-after')) after.click(); else advance(); }
    if (e.key === 'ArrowRight' && !e.repeat) advance();
    if (e.key === 'l' && !app.classList.contains('is-title') && !app.classList.contains('is-after')) openLog();
  });
  const tapBtn = (id, fn) => $(id).addEventListener('click', (e) => { e.stopPropagation(); if (e.detail) e.currentTarget.blur(); fn(); });
  tapBtn('b-log', openLog);
  tapBtn('b-skip', () => { if (!picker) setSkip(!skipOn); });
  tapBtn('b-auto', () => setAuto(!autoOn));
  tapBtn('b-mute', () => { P.opt.mute = !P.opt.mute; applyOpt(); save(); });
  tapBtn('b-home', home);
  tapBtn('m-new', () => { Sound.start(); begin(); });
  tapBtn('m-cont', () => { Sound.start(); if (P.cont) resume(P.cont); });
  tapBtn('m-ends', () => { Sound.start(); openEnds(); });
  tapBtn('m-set', () => { Sound.start(); openSet(); });
  tapBtn('sheet-x', closeSheet);
  tapBtn('l-ja', () => setLang('ja'));
  tapBtn('l-en', () => setLang('en'));
  document.addEventListener('pointerdown', () => Sound.start(), { once: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? Sound.pause() : Sound.resume()));

  /* ── 開く ── */
  Stage.init($('bg'));
  applyLang();
  function boot(data) {
    home();
    if (data && data.cont) resume(data.cont);
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ cont: app.classList.contains('is-title') || app.classList.contains('is-after') ? null : P.cont }));
  if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});

  window.__novel = { get S() { return S; }, get P() { return P; }, get lang() { return lang; }, play, begin, home, setLang };
})();
