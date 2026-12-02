import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const X = ['#DIV/0!', '#VALUE!', '#REF!', '#NAME?', '#N/A', '#NUM!', '#CIRC!'].map((e) => ({ e }));
const KEY = (c, r) => r * 32 + c;

const isE = (v) => !!v?.e;
const REX = /\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const PRE = [['=', '<>', '<', '>', '<=', '>='], ['&'], ['+', '-'], ['*', '/'], ['^']];

function parse(s) {
  const t = [];
  let at = 0;
  REX.lastIndex = 0;
  for (;;) {
    REX.lastIndex = at;
    const m = REX.exec(s);
    if (m === null) break;
    at = REX.lastIndex;
    if (m[1] !== undefined) t.push([0, Number(m[1])]);
    else if (m[2] !== undefined) t.push([1, m[2].slice(1, -1).replaceAll('""', '"')]);
    else if (m[3] !== undefined) t.push([2, m[3].replaceAll('$', '')]);
    else if (m[4] !== undefined) t.push([3, m[4].toUpperCase()]);
    else t.push([4, m[5]]);
  }
  let p = 0;
  const isOp = (v) => t[p] !== undefined && t[p][0] === 4 && t[p][1] === v;
  const cellOf = (x) => ({ c: x.charCodeAt(0) - 64, r: Number(x.slice(1)) });
  const prim = () => {
    const x = t[p++];
    if (x[0] === 0 || x[0] === 1) return ['l', x[1]];
    if (x[0] === 2) {
      const [a, b] = x[1].split(':');
      const q = cellOf(a);
      if (b === undefined) return ['r', q.c, q.r];
      const z = cellOf(b);
      return ['g', Math.min(q.c, z.c), Math.min(q.r, z.r), Math.max(q.c, z.c), Math.max(q.r, z.r)];
    }
    if (x[0] === 3) {
      if (isOp('(')) {
        p++;
        const args = [];
        if (!isOp(')')) {
          args.push(lv(0));
          while (isOp(',')) {
            p++;
            args.push(lv(0));
          }
        }
        if (!isOp(')')) throw 0;
        p++;
        return ['f', x[1], args];
      }
      if (x[1] === 'TRUE' || x[1] === 'FALSE') return ['l', x[1] === 'TRUE'];
      return ['m', x[1]];
    }
    if (x[1] === '(') {
      const e = lv(0);
      if (!isOp(')')) throw 0;
      p++;
      return e;
    }
    throw 0;
  };
  const un = () => {
    if (isOp('-') || isOp('+')) return ['n', t[p++][1], un()];
    return prim();
  };
  const pct = () => {
    let a = un();
    while (isOp('%')) {
      p++;
      a = ['p', a];
    }
    return a;
  };
  const lv = (l) => (l < 5 ? bin(l) : pct());
  const bin = (l) => {
    let a = lv(l + 1);
    while (t[p] !== undefined && t[p][0] === 4 && PRE[l].includes(t[p][1])) {
      const o = t[p++][1];
      a = ['b', o, a, lv(l + 1)];
    }
    return a;
  };
  const tree = lv(0);
  if (p !== t.length) throw 0;
  return tree;
}

function daysFromCivil(y, m, d) {
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}
function civilFromDays(z) {
  z += 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp + (mp < 10 ? 3 : -9);
  return [yoe + era * 400 + (m <= 2 ? 1 : 0), m, d];
}
const EPOCH = daysFromCivil(1899, 12, 30);
const SMIN = 61;
const SMAX = 2958465;

const constantOf = (s) =>
  s[0] === "'" ? s.slice(1) : s === 'TRUE' ? true : s === 'FALSE' ? false : /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s;

function makeSheet(cells) {
  const at = new Map();
  for (const x of cells) {
    const f = x.content[0] === '=';
    at.set(KEY(x.c, x.r), { c: x.c, r: x.r, f, ast: f ? parse(x.content.slice(1)) : null, v: f ? undefined : constantOf(x.content) });
  }
  const forms = [...at.values()].filter((x) => x.f);

  const deps = new Map();
  const walk = (n, sm, gm) => {
    const k = n[0];
    if (k === 'r') sm.push(n);
    else if (k === 'g') gm.push(n);
    else if (k === 'b') {
      walk(n[2], sm, gm);
      walk(n[3], sm, gm);
    } else if (k === 'n' || k === 'p') walk(n[1], sm, gm);
    else if (k === 'f') for (const a of n[2]) walk(a, sm, gm);
  };
  for (const f of forms) {
    const sm = [];
    const gm = [];
    walk(f.ast, sm, gm);
    const out = new Set();
    for (const s of sm) {
      const g = at.get(KEY(s[1], s[2]));
      if (g !== undefined && g.f) out.add(g);
    }
    for (const q of gm) for (const g of forms) if (g.c >= q[1] && g.c <= q[3] && g.r >= q[2] && g.r <= q[4]) out.add(g);
    deps.set(f, [...out]);
  }
  const circ = new Set();
  for (const f of forms) {
    const seen = new Set();
    const st = [...deps.get(f)];
    while (st.length) {
      const w = st.pop();
      if (w === f) {
        circ.add(f);
        break;
      }
      if (seen.has(w)) continue;
      seen.add(w);
      st.push(...deps.get(w));
    }
  }

  const fail = (i) => X[i];
  const fin = (x) => (Number.isFinite(x) ? x : fail(5));
  const cellValue = (c, r) => {
    const x = at.get(KEY(c, r));
    if (x === undefined) return null;
    if (!x.f) return x.v;
    if (circ.has(x)) return fail(6);
    if (x.v === undefined) x.v = res(ev(x.ast));
    return x.v;
  };
  const res = (v) => (v === null ? 0 : v === undefined ? fail(1) : v);
  const NUM_TEXT_RE = /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
  const toNum = (v) => {
    if (typeof v === 'number') return v;
    if (v === null) return 0;
    if (isE(v)) return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    const m = NUM_TEXT_RE.exec(v);
    if (m === null) return fail(1);
    return m[2] === '%' ? Number(m[1]) / 100 : Number(m[1]);
  };
  const numText = (n) => (n === 0 ? '0' : String(Number(n.toPrecision(15))));
  const toText = (v) => {
    if (typeof v === 'string') return v;
    if (v === null) return '';
    if (isE(v)) return v;
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    return numText(v);
  };
  const toBool = (v) => {
    if (typeof v === 'boolean') return v;
    if (isE(v)) return v;
    if (v === null) return false;
    if (typeof v === 'number') return v !== 0;
    const u = v.toUpperCase();
    if (u === 'TRUE') return true;
    if (u === 'FALSE') return false;
    return fail(1);
  };
  const rank = (v) => (typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2);
  const order = (a, b) => {
    if (a === null || b === null) {
      if (a === null && b === null) return 0;
      if (a === null) a = typeof b === 'number' ? 0 : typeof b === 'string' ? '' : false;
      else b = typeof a === 'number' ? 0 : typeof a === 'string' ? '' : false;
    }
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra < rb ? -1 : 1;
    if (ra === 1) {
      const la = a.toLowerCase();
      const lb = b.toLowerCase();
      return la < lb ? -1 : la > lb ? 1 : 0;
    }
    const x = Number(a);
    const y = Number(b);
    return x < y ? -1 : x > y ? 1 : 0;
  };
  const sameType = (a, b) => a !== null && b !== null && !isE(a) && !isE(b) && rank(a) === rank(b);
  const rectOf = (n) => (n[0] === 'g' ? { c1: n[1], r1: n[2], c2: n[3], r2: n[4] } : n[0] === 'r' ? { c1: n[1], r1: n[2], c2: n[1], r2: n[2] } : null);
  const cellsOf = (q) => {
    const out = [];
    for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) out.push(cellValue(c, r));
    return out;
  };
  const numbers = (args) => {
    const out = [];
    for (const a of args) {
      const q = rectOf(a);
      if (q !== null) {
        for (const v of cellsOf(q)) {
          if (isE(v)) return v;
          if (typeof v === 'number') out.push(v);
        }
      } else {
        const v = toNum(ev(a));
        if (isE(v)) return v;
        out.push(v);
      }
    }
    return out;
  };
  const lookup = (v, list, t) => {
    let found = -1;
    for (let k = 0; k < list.length; k++) {
      const x = list[k];
      if (!sameType(x, v)) continue;
      const o = order(x, v);
      if (t === 0) {
        if (o === 0) return k;
      } else if (t === 1 ? o <= 0 : o >= 0) found = k;
      else break;
    }
    return found;
  };
  const whole = (v) => (isE(v) ? v : Math.trunc(v));
  const count = (args, lo, hi) => args.length >= lo && args.length <= hi;
  const side = (args, left) => {
    if (!count(args, 1, 2)) return fail(1);
    const t = toText(ev(args[0]));
    if (isE(t)) return t;
    const n = args.length === 2 ? whole(toNum(ev(args[1]))) : 1;
    if (isE(n)) return n;
    if (n < 0) return fail(1);
    return left ? t.slice(0, n) : n === 0 ? '' : t.slice(-n);
  };
  const part = (args, k) => {
    if (!count(args, 1, 1)) return fail(1);
    let n = toNum(ev(args[0]));
    if (isE(n)) return n;
    n = Math.floor(n);
    if (n < SMIN || n > SMAX) return fail(5);
    return civilFromDays(n + EPOCH)[k];
  };
  const F = {
    SUM: (args) => {
      const xs = numbers(args);
      if (isE(xs)) return xs;
      let s = 0;
      for (const x of xs) s += x;
      return fin(s);
    },
    AVERAGE: (args) => {
      const xs = numbers(args);
      if (isE(xs)) return xs;
      if (xs.length === 0) return fail(0);
      let s = 0;
      for (const x of xs) s += x;
      return fin(s / xs.length);
    },
    MIN: (args) => {
      const xs = numbers(args);
      if (isE(xs)) return xs;
      let m = xs.length === 0 ? 0 : xs[0];
      for (const x of xs) if (x < m) m = x;
      return m;
    },
    MAX: (args) => {
      const xs = numbers(args);
      if (isE(xs)) return xs;
      let m = xs.length === 0 ? 0 : xs[0];
      for (const x of xs) if (x > m) m = x;
      return m;
    },
    COUNT: (args) => {
      let n = 0;
      for (const a of args) {
        const q = rectOf(a);
        if (q !== null) {
          for (const v of cellsOf(q)) if (typeof v === 'number') n++;
          continue;
        }
        const v = ev(a);
        if (typeof v === 'number') n++;
        else if (typeof v === 'boolean' || (typeof v === 'string' && !isE(toNum(v)))) n++;
      }
      return n;
    },
    IF: (args) => {
      if (!count(args, 2, 3)) return fail(1);
      const c = toBool(ev(args[0]));
      if (isE(c)) return c;
      if (c) return ev(args[1]);
      return args.length === 3 ? ev(args[2]) : false;
    },
    VLOOKUP: (args) => {
      if (!count(args, 3, 4)) return fail(1);
      const v = ev(args[0]);
      if (isE(v)) return v;
      if (v === null) return fail(4);
      const q = rectOf(args[1]);
      if (q === null) return fail(1);
      const col = whole(toNum(ev(args[2])));
      if (isE(col)) return col;
      const approx = args.length === 4 ? toBool(ev(args[3])) : true;
      if (isE(approx)) return approx;
      if (col < 1) return fail(1);
      if (col > q.c2 - q.c1 + 1) return fail(2);
      const keys = cellsOf({ c1: q.c1, r1: q.r1, c2: q.c1, r2: q.r2 });
      const k = lookup(v, keys, approx ? 1 : 0);
      if (k < 0) return fail(4);
      return cellValue(q.c1 + col - 1, q.r1 + k);
    },
    INDEX: (args) => {
      if (!count(args, 2, 3)) return fail(1);
      const q = rectOf(args[0]);
      if (q === null) return fail(1);
      let row = whole(toNum(ev(args[1])));
      if (isE(row)) return row;
      let col = 1;
      if (args.length === 3) {
        col = whole(toNum(ev(args[2])));
        if (isE(col)) return col;
      } else if (q.r1 === q.r2 && q.c2 > q.c1) {
        col = row;
        row = 1;
      }
      if (row < 1 || col < 1) return fail(1);
      if (row > q.r2 - q.r1 + 1 || col > q.c2 - q.c1 + 1) return fail(2);
      return cellValue(q.c1 + col - 1, q.r1 + row - 1);
    },
    MATCH: (args) => {
      if (!count(args, 2, 3)) return fail(1);
      const v = ev(args[0]);
      if (isE(v)) return v;
      if (v === null) return fail(4);
      const q = rectOf(args[1]);
      if (q === null) return fail(1);
      let t = 1;
      if (args.length === 3) {
        t = whole(toNum(ev(args[2])));
        if (isE(t)) return t;
        t = Math.sign(t);
      }
      if (q.r1 !== q.r2 && q.c1 !== q.c2) return fail(4);
      const k = lookup(v, cellsOf(q), t);
      return k < 0 ? fail(4) : k + 1;
    },
    CONCAT: (args) => {
      let s = '';
      for (const a of args) {
        const q = rectOf(a);
        for (const v of q !== null ? cellsOf(q) : [ev(a)]) {
          const t = toText(v);
          if (isE(t)) return t;
          s += t;
        }
      }
      return s;
    },
    LEFT: (args) => side(args, true),
    RIGHT: (args) => side(args, false),
    LEN: (args) => {
      if (!count(args, 1, 1)) return fail(1);
      const t = toText(ev(args[0]));
      return isE(t) ? t : t.length;
    },
    DATE: (args) => {
      if (!count(args, 3, 3)) return fail(1);
      const p = [];
      for (const a of args) {
        const x = whole(toNum(ev(a)));
        if (isE(x)) return x;
        p.push(x);
      }
      const [y, m, d] = p;
      if (y < 1900 || y > 9999) return fail(5);
      const months = y * 12 + (m - 1);
      const yy = Math.floor(months / 12);
      const serial = daysFromCivil(yy, months - yy * 12 + 1, 1) + (d - 1) - EPOCH;
      if (serial < SMIN || serial > SMAX) return fail(5);
      return serial;
    },
    YEAR: (args) => part(args, 0),
    MONTH: (args) => part(args, 1),
    DAY: (args) => part(args, 2),
  };

  function ev(n) {
    switch (n[0]) {
      case 'l':
        return n[1];
      case 'r':
        return cellValue(n[1], n[2]);
      case 'g':
        return fail(1);
      case 'm':
        return fail(3);
      case 'n':
        if (n[1] === '+') return ev(n[2]);
        else {
          const x = toNum(ev(n[2]));
          return isE(x) ? x : x === 0 ? 0 : -x;
        }
      case 'p': {
        const x = toNum(ev(n[1]));
        return isE(x) ? x : x / 100;
      }
      case 'f': {
        const f = F[n[1]];
        return f === undefined ? fail(3) : f(n[2]);
      }
      case 'b':
        return binary(n[1], ev(n[2]), ev(n[3]));
    }
    throw 0;
  }
  function binary(op, a, b) {
    if (op === '&') {
      const s = toText(a);
      if (isE(s)) return s;
      const t = toText(b);
      return isE(t) ? t : s + t;
    }
    if (op === '=' || op === '<>' || op === '<' || op === '>' || op === '<=' || op === '>=') {
      if (isE(a)) return a;
      if (isE(b)) return b;
      const o = order(a, b);
      return op === '=' ? o === 0 : op === '<>' ? o !== 0 : op === '<' ? o < 0 : op === '>' ? o > 0 : op === '<=' ? o <= 0 : o >= 0;
    }
    const x = toNum(a);
    if (isE(x)) return x;
    const y = toNum(b);
    if (isE(y)) return y;
    if (op === '+') return fin(x + y);
    if (op === '-') return fin(x - y);
    if (op === '*') return fin(x * y);
    if (op === '/') return y === 0 ? fail(0) : fin(x / y);
    if (x === 0 && y === 0) return fail(5);
    if (x === 0 && y < 0) return fail(0);
    const p = Math.pow(x, y);
    return Number.isNaN(p) ? fail(5) : fin(p);
  }

  return (ref) => {
    const c = ref.charCodeAt(0) - 64;
    const r = Number(ref.slice(1));
    return cellValue(c, r);
  };
}

function fmt(v) {
  if (isE(v)) return v.e;
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'string') return JSON.stringify(v);
  if (v === null) return '0';
  return String(v === 0 ? 0 : v);
}

for (const id of readdirSync(I).sort()) {
  const text = readFileSync(I + '/' + id + '/workbook.txt', 'utf8');
  const cells = [];
  const refs = [];
  for (const line of text.split('\n')) {
    if (line === '') continue;
    const tab = line.indexOf('\t');
    const ref = line.slice(0, tab);
    const content = line.slice(tab + 1);
    const cell = { ref, c: ref.charCodeAt(0) - 64, r: Number(ref.slice(1)), content };
    cells.push(cell);
    if (content[0] === '=') refs.push(ref);
  }
  const valueOf = makeSheet(cells);
  mkdirSync(O + '/' + id, { recursive: true });
  let out = '';
  for (const ref of refs) out += ref + '\t' + fmt(valueOf(ref)) + '\n';
  writeFileSync(O + '/' + id + '/values.txt', out);
}
