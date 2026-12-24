/* 全ルートを走らせて、行き止まり・未定義の文字・存在しない背景や音・届かない結末を探す。
   使い方: node tools/check-routes.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
vm.runInThisContext(read('story.js'));
const { N, D, pick, first, newState, ENDINGS, CHAINS, CHAIN_TITLE } = globalThis.NOVEL;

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

function walk(P0, label) {
  const ends = {}, lens = [], seen = new Set(), depth = {};
  const stack = [{ id: first(P0), S: newState(), P: clone(P0), n: 0, c: 0, trail: [] }];
  let routes = 0;
  while (stack.length) {
    const x = stack.pop(); const n = N[x.id];
    if (!n) { problems.add(`${label}: 場面 ${x.id} がない (${x.trail.join(' > ')})`); continue; }
    seen.add(x.id); x.S.node = x.id;
    if (n.enter) n.enter(x.S, x.P);
    x.n += check(x.id, n.text(x.S, x.P));
    if (n.fxAfter) n.fxAfter(x.S, x.P);
    if (n.end) {
      routes++; (ends[n.end] ||= []).push(x.trail); lens.push(x.n);
      for (const k of x.S.ref) { if (!CHAINS[k] || !CHAIN_TITLE[k]) problems.add(`因果 ${k} がない`); else check('chain ' + k, CHAINS[k](x.S).join('\n')); }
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
    for (let i = 0; i < c.opts.length; i++) {
      const S = clone(x.S), P = clone(x.P), o = n.choice(S, P).opts[i];
      pick(o, S, P);
      stack.push({ id: val(o.go, S, P), S, P, n: x.n, trail: x.trail.concat(o.t) });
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
console.log(problems.size ? '\n問題:\n' + [...problems].map((p) => '  - ' + p).join('\n') : '\n問題なし');
process.exit(problems.size ? 1 : 0);
