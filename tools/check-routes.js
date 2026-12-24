/* 全ルートを走らせて、行き止まり・未定義の文字・存在しない背景や音・届かない結末を探す。
   使い方: node tools/check-routes.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
vm.runInThisContext(read('ui.js'));
vm.runInThisContext(read('story.js'));
vm.runInThisContext(read('story.en.js'));
const { N, D, pick, first, newState, ENDINGS, CHAINS, CHAIN_TITLE, HINTS, TAKEN } = globalThis.NOVEL;
const EN = globalThis.NOVEL_EN, UI = globalThis.UI;

const block = (src, start) => { const s = src.slice(src.indexOf(start)); return s.slice(0, s.indexOf('\n  };')); };
const keys = (src, start) => [...block(src, start).matchAll(/^ {4}(\w+)[(:]/gm)].map((m) => m[1]);
const snd = read('sound.js'), scn = read('scenes.js');
const known = { bg: keys(scn, 'const S = {'), amb: keys(snd, 'const AMB = {'), se: keys(snd, 'const SE = {'), bgm: [...keys(snd, 'const TRACKS = {'), 'dread', 'off'] };
const other = ['time', 'wait', 'shake', 'auto', 'rewrite', 'ghost', 'refuse'];

const problems = new Set(), clone = (x) => JSON.parse(JSON.stringify(x));
const val = (x, ...a) => (typeof x === 'function' ? x(...a) : x);

function check(id, text) {
  for (const bad of ['undefined', 'NaN', 'null', '[object', '${']) if (text.includes(bad)) problems.add(`${id}: 本文に「${bad}」`);
  let n = 0;
  for (const raw of text.split('\n')) {
    const l = raw.trim(); if (!l || l === '---') continue;
    if (l[0] === '@') {
      const [c, a] = l.slice(1).split(' ');
      if ((c === 'ghost' || c === 'refuse') && !l.includes('|')) problems.add(`${id}: @${c} に選択肢が二つない`);
      if (known[c]) { if (!known[c].includes(a)) problems.add(`${id}: @${c} ${a} は存在しない`); } else if (!other.includes(c)) problems.add(`${id}: 命令 @${c} は存在しない`);
    } else n += l.length;
  }
  return n;
}

/* 英語版は、言葉だけを差し替える。場面ごとに、行の数・種類・命令・ページの切れ目・選択肢の数が
   日本語と同じかを確かめる。書き換えられる行(@rewrite)が両方の言葉で同じかも見る */
const JP = /[\u3040-\u30ff\u3400-\u9fff「」『』、。◯〇]/;
const kind = (l) => (l === '---' ? '---' : l[0] === '@' ? (/^@(ghost|refuse) /.test(l) ? l.split(' ')[0] : l) : l[0] === '◇' || l[0] === '◆' ? l[0] : 'text');
const rows = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean);
const plainJa = (l) => l.replace(/\{([^|}]+)\|[^}]+\}/g, '$1').replace(/^[◇◆]/, '');
const rewriteDiff = new Map(), compared = new Set();
/* 結末で選んだことは、最後の「あなた」の列にまとめてある */
const FOLDED = ['gyoza3', 'stay', 'name', 'adv'], chainSeen = new Set(), chainSeenEn = new Map();
/* @rewrite が来たら、その夜にそこまで読んだ行を、両方の言葉で比べる */
function rewriteCheck(hist, ja, en) {
  const a = rows(ja), b = rows(en), at = a.indexOf('@rewrite');
  const pairs = [[a.slice(0, at), b.slice(0, at)]];
  for (let h = hist; h; h = h.prev) pairs.push([h.a, h.b]);
  for (const [x, y] of pairs) for (let i = 0; i < Math.min(x.length, y.length); i++) {
    const k = kind(x[i]); if (k !== 'text' && k !== '◇' && k !== '◆') continue;
    const key = x[i] + ' / ' + y[i]; if (compared.has(key)) continue; compared.add(key);
    const p = UI.ja.rewrite.test(plainJa(x[i])), q = UI.en.rewrite.test(y[i].replace(/^[◇◆]/, ''));
    if (p !== q) rewriteDiff.set(key, p ? '日本語だけ書き換わる' : '英語だけ書き換わる');
  }
}
function same(where, ja, en) {
  const a = rows(ja), b = rows(en);
  if (a.length !== b.length) { problems.add(`${where}: 英語の行数がちがう (日 ${a.length} / 英 ${b.length})`); }
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (kind(a[i]) !== kind(b[i])) { problems.add(`${where}: ${i + 1}行目の種類がちがう「${a[i].slice(0, 24)}」/「${b[i].slice(0, 32)}」`); break; }
  }
  for (const l of b) if (JP.test(l)) problems.add(`${where}: 英語に日本語が残っている「${l.slice(0, 40)}」`);
  for (const bad of ['undefined', 'NaN', '[object', '${']) if (en.includes(bad)) problems.add(`${where}: 英語の本文に「${bad}」`);
}
function sameChoice(id, c, cx, d) {
  if (!cx) { problems.add(`${id}: 英語に選択肢がない`); return; }
  if (c.opts.length !== cx.opts.length) problems.add(`${id}: 英語の選択肢の数がちがう (日 ${c.opts.length} / 英 ${cx.opts.length})`);
  c.opts.forEach((o, i) => {
    const w = cx.opts[i]; if (w == null) return;
    const t = typeof w === 'string' ? w : w.t;
    if (!t || JP.test(t)) problems.add(`${id}: 英語の選択肢 ${i + 1} がおかしい「${t}」`);
    if (!!o.by !== !!(w && w.by)) problems.add(`${id}: 選択肢 ${i + 1} の「誰のおすすめか」が、片方にしかない`);
  });
  if (!!c.ask !== !!cx.ask) problems.add(`${id}: 「訊く」が、片方にしかない`);
  if (c.ask && cx.ask) same(id + ' 訊く', c.ask, cx.ask);
  if (!!c.askT !== !!cx.askT) problems.add(`${id}: 訊くの見出しが、片方にしかない`);
  if (!!c.why !== !!cx.why) problems.add(`${id}: 理由が、片方にしかない`);
  if (c.why && cx.why) {
    if (c.why.length !== cx.why.length) problems.add(`${id}: 理由の数がちがう`);
    if (!!c.why[d] !== !!cx.why[d]) problems.add(`${id}: 段階${d}の理由が、片方にしかない`);
    if (cx.why[d] && JP.test(cx.why[d])) problems.add(`${id}: 英語の理由に日本語`);
  }
}

function walk(P0, label) {
  const ends = {}, lens = [], seen = new Set(), depth = {};
  const stack = [{ id: first(P0), S: newState(), P: clone(P0), n: 0, c: 0, trail: [] }];
  let routes = 0;
  while (stack.length) {
    const x = stack.pop(); const n = N[x.id];
    if (!n) { problems.add(`${label}: 場面 ${x.id} がない (${x.trail.join(' > ')})`); continue; }
    seen.add(x.id); x.S.node = x.id;
    if (n.enter) n.enter(x.S, x.P);
    const ja = n.text(x.S, x.P), X = EN.N[x.id];
    x.n += check(x.id, ja);
    if (!X) problems.add(`場面 ${x.id} の英語がない`);
    else {
      const en = X.text(x.S, x.P); same(x.id, ja, en); check(x.id + ' (英)', en.replace(/^@(ghost|refuse) .*$/gm, ''));
      if (ja.includes('@rewrite')) rewriteCheck(x.hist, ja, en);
      x.hist = { prev: x.hist, a: rows(ja), b: rows(en) };
    }
    if (n.fxAfter) n.fxAfter(x.S, x.P);
    if (n.end) {
      routes++; (ends[n.end] ||= []).push(x.trail); lens.push(x.n);
      /* 結末のあとの一覧。断ったことごとの列と、最後の「あなた」。どの列も、主人公の身に起きたことで終わる */
      for (const k of [...new Set(x.S.ref)].filter((k) => !FOLDED.includes(k)).concat(n.end === 'e1' ? [] : 'you')) {
        if (!CHAINS[k] || !CHAIN_TITLE[k]) { problems.add(`因果 ${k} がない`); continue; }
        const j = CHAINS[k](x.S, n.end); check('chain ' + k, j.join('\n'));
        if (j.length < 2 || j.some((l) => !l)) problems.add(`因果 ${k}: 行が足りない (${n.end})`);
        if (!/あなた/.test(j.at(-1))) problems.add(`因果 ${k}: 最後の行が、主人公のことではない: ${j.at(-1)}`);
        if (!EN.CHAINS[k] || !EN.CHAIN_TITLE[k]) { problems.add(`因果 ${k} の英語がない`); continue; }
        const e = EN.CHAINS[k](x.S, n.end);
        if (e.length !== j.length) problems.add(`因果 ${k}: 英語の段数がちがう (${n.end})`);
        if (e.some((l) => !l || JP.test(l) || /undefined/.test(l))) problems.add(`因果 ${k}: 英語がおかしい`);
        if (!/\b[Yy]ou(r)?\b/.test(e.at(-1) || '')) problems.add(`因果 ${k}: 英語の最後の行が、主人公のことではない: ${e.at(-1)}`);
        chainSeen.add(k + '|' + j.join(' / ')); chainSeenEn.set(k + '|' + j.join(' / '), e.join(' / '));
      }
      continue;
    }
    if (!n.choice) {
      const id = val(n.next, x.S, x.P);
      stack.push({ ...x, id }); continue;
    }
    const c = n.choice(x.S, x.P), d = D(x.S);
    if (!c.opts.length) problems.add(`${x.id}: 選択肢が空`);
    if (c.opts.some((o) => o.rec) && !(c.why && c.why[d])) problems.add(`${x.id}: 段階${d}の理由がない`);
    if (c.ask) check(x.id + ' 訊く', c.ask);
    if (X) { const cx = X.choice ? X.choice(x.S, x.P) : null; sameChoice(x.id, c, cx, d); if (c.ask && cx && cx.ask) x.hist = { prev: x.hist, a: rows(c.ask), b: rows(cx.ask) }; }
    for (let i = 0; i < c.opts.length; i++) {
      const S = clone(x.S), P = clone(x.P), o = n.choice(S, P).opts[i];
      pick(o, S, P);
      stack.push({ id: val(o.go, S, P), S, P, n: x.n, hist: x.hist, trail: x.trail.concat(o.t) });
    }
  }
  lens.sort((a, b) => a - b);
  console.log(`\n■ ${label}: ${routes}ルート / 本文 最短${lens[0]}字 中央${lens[lens.length >> 1]}字 最長${lens.at(-1)}字`);
  ENDINGS.forEach((e) => { const r = ends[e.id]; console.log(`  ${e.id} ${e.name.padEnd(12, ' ')} ${r ? String(r.length).padStart(6) : '     -'}  ${r ? '例: ' + r.reduce((a, b) => (a.length <= b.length ? a : b)).join(' > ') : ''}`); });
  return { ends, seen };
}

const base = { runs: 0, ends: {}, asked: {}, ledger: false, last: null, vote: null };
const a = walk(base, '一周目');
const b = walk({ ...base, pro: 3, runs: 2, ends: { e1: 1, e2: 1 }, vote: 'both', last: { umb: false, din: 'fuku', call: true, end: 'e4' } }, '三周目');
const c = walk({ ...base, pro: 3, runs: 11, ends: { e1: 1, e2: 1, e3: 1 }, asked: { a: 1, b: 1, c: 1, d: 1 }, ledger: true, vote: 'curry', last: { umb: true, din: 'minato', call: false, end: 'e1' } }, '十二周目');
const all = new Set([...a.seen, ...b.seen, ...c.seen]);
Object.keys(N).forEach((k) => { if (!all.has(k)) problems.add(`場面 ${k} に誰も届かない`); });
ENDINGS.forEach((e) => { if (typeof e.good !== 'boolean' || !e.gist) problems.add(`結末 ${e.id} に、種類か一行がない`); else check('結末 ' + e.id, e.gist); if (!a.ends[e.id]) problems.add(`結末 ${e.id} に、一周目で届かない`); if (!b.ends[e.id] || !c.ends[e.id]) problems.add(`結末 ${e.id} に、周回後に届かない`); });
ENDINGS.forEach((e) => { const x = EN.ENDINGS[e.id]; if (!x || !x.name || !x.gist || JP.test(x.name + x.gist)) problems.add(`結末 ${e.id} の英語がない`); if (!EN.HINTS[e.id]) problems.add(`結末 ${e.id} の、英語のおすすめがない`); });
HINTS.forEach(([id]) => { if (!EN.HINTS[id]) problems.add(`おすすめ ${id} の英語がない`); });
if (EN.TAKEN.length !== TAKEN.length) problems.add('預かったものの一覧の、英語の数がちがう');
Object.keys(UI.ja).forEach((k) => { if (!(k in UI.en)) problems.add(`画面の言葉 ${k} の英語がない`); });
Object.keys(EN.N).forEach((k) => { if (!N[k]) problems.add(`英語にだけ、場面 ${k} がある`); });
if (rewriteDiff.size) { problems.add(`書き換え(@rewrite)される行が、言葉によってちがう: ${rewriteDiff.size}行`); [...rewriteDiff].slice(0, 60).forEach(([l, w]) => console.log(`  - ${w}: ${l.slice(0, 170)}`)); }
console.log(`\n結末のあとの一覧: ${chainSeen.size}とおりの列`);
if (process.argv.includes('--chains')) [...chainSeen].sort().forEach((c) => console.log('\n' + c.replace('|', '\n  ').replace(/ \/ /g, '\n  ') + '\n  ――\n  ' + chainSeenEn.get(c).replace(/ \/ /g, '\n  ')));
console.log(problems.size ? '\n問題:\n' + [...problems].map((p) => '  - ' + p).join('\n') : '\n問題なし');
process.exit(problems.size ? 1 : 0);
