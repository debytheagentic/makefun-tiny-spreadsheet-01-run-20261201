import { readFileSync as R, readdirSync as A, mkdirSync as M, writeFileSync as W } from 'node:fs';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const Z = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const X = '#DIV/0!,#VALUE!,#REF!,#NAME?,#N/A,#NUM!,#CIRC!'.split(',').map((e) => ({ e }));
const E = (v) => v && v.e;
const RX = /\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const LV = [['=', '<>', '<', '>', '<=', '>='], ['&'], ['+', '-'], ['*', '/'], ['^']];
const RC = (w) => {
  const q = w.replaceAll('$', '');
  return [q.charCodeAt(0) - 64, +q.slice(1)];
};
const DV = (y, m, d) => {
  y -= m < 3 ? 1 : 0;
  return 365 * y + (y >> 2) - ((y / 100) | 0) + ((y / 400) | 0) + (((153 * (m + (m < 3 ? 9 : -3)) + 2) / 5) | 0) + d - 1 - 719468;
};
const EP = 25569;

function P(s) {
  const t = [];
  let j = 0;
  for (;;) {
    RX.lastIndex = j;
    const m = RX.exec(s);
    if (m === null) break;
    j = RX.lastIndex;
    if (m[1] !== undefined) t.push(+m[1]);
    else if (m[2] !== undefined) t.push(['S', m[2].slice(1, -1).replaceAll('""', '"')]);
    else if (m[3] !== undefined) {
      const q = m[3].replaceAll('$', '').split(':');
      const a = RC(q[0]);
      if (q[1] === undefined) t.push([a[1] * 32 + a[0]]);
      else {
        const b = RC(q[1]);
        t.push([Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]);
      }
    } else if (m[4] !== undefined) t.push(['W', m[4].toUpperCase()]);
    else t.push(m[5]);
  }
  let p = 0;
  const op = (v) => t[p] === v;
  const prim = () => {
    const x = t[p++];
    if (typeof x === 'number') return x;
    if (Array.isArray(x)) {
      if (x[0] === 'S') return x[1];
      if (x[0] === 'W') {
        if (op('(')) {
          p++;
          const a = [];
          if (!op(')')) {
            a.push(lv(0));
            while (op(',')) {
              p++;
              a.push(lv(0));
            }
          }
          p++;
          return [x[1], ...a];
        }
        return x[1] === 'TRUE' ? true : x[1] === 'FALSE' ? false : X[3];
      }
      return x;
    }
    if (x === '(') {
      const v = lv(0);
      p++;
      return v;
    }
    throw 0;
  };
  const un = () => (op('-') || op('+') ? [t[p++], un()] : prim());
  const pc = () => {
    let a = un();
    while (op('%')) {
      p++;
      a = ['%', a];
    }
    return a;
  };
  const lv = (l) => (l < 5 ? bn(l) : pc());
  const bn = (l) => {
    let a = lv(l + 1);
    while (t[p] !== undefined && LV[l].includes(t[p])) a = [t[p++], a, lv(l + 1)];
    return a;
  };
  return lv(0);
}

function Q(cells) {
  const S = new Map();
  const Y = new Map();
  const C = new Set();
  for (const [k, c] of cells) S.set(k, c[0] === '=' ? P(c.slice(1)) : CT(c));
  const L = [...S.keys()].filter((k) => Array.isArray(S.get(k)));
  const G = new Map();
  const dl = (n, o) => {
    if (Array.isArray(n)) {
      if (typeof n[0] === 'number') o.push(n);
      else for (let i = 1; i < n.length; i++) dl(n[i], o);
    }
  };
  for (const k of L) {
    const o = [];
    dl(S.get(k), o);
    const g = new Set();
    for (const r of o)
      if (r.length < 2) {
        if (Array.isArray(S.get(r[0]))) g.add(r[0]);
      } else for (const w of L) if ((w & 31) >= r[0] && (w & 31) <= r[2] && (w >> 5) >= r[1] && (w >> 5) <= r[3]) g.add(w);
    G.set(k, [...g]);
  }
  for (const k of L) {
    const z = new Set();
    const u = [...G.get(k)];
    while (u.length) {
      const w = u.pop();
      if (w === k) {
        C.add(k);
        break;
      }
      if (!z.has(w)) {
        z.add(w);
        u.push(...G.get(w));
      }
    }
  }
  const fi = (x) => (Number.isFinite(x) ? x : X[5]);
  const rc = (n) => (n.length < 2 ? [n[0] & 31, n[0] >> 5, n[0] & 31, n[0] >> 5] : n);
  const ks = (n) => {
    const [c1, r1, c2, r2] = rc(n);
    const o = [];
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) o.push(r * 32 + c);
    return o;
  };
  const cv = (k) => {
    const a = S.get(k);
    if (a === undefined) return null;
    if (!Array.isArray(a)) return a;
    if (Y.has(k)) return Y.get(k);
    const v = C.has(k) ? X[6] : ev(a);
    const w = v === null ? 0 : v;
    Y.set(k, w);
    return w;
  };
  const n2 = (v) => {
    if (typeof v === 'number') return v;
    if (v === null) return 0;
    if (E(v)) return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    const m = /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);
    return m === null ? X[1] : +m[1] / (m[2] ? 100 : 1);
  };
  const t2 = (v) => (typeof v === 'string' ? v : v === null ? '' : E(v) ? v : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(+(+v).toPrecision(15)));
  const b2 = (v) => (typeof v === 'boolean' ? v : E(v) ? v : v === null ? false : typeof v === 'number' ? v !== 0 : ((v = v.toUpperCase()) === 'TRUE' ? true : v === 'FALSE' ? false : X[1]));
  const rk = (v) => (typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2);
  const ord = (a, b) => {
    if (a === null || b === null) {
      if (a === null && b === null) return 0;
      if (a === null) a = typeof b === 'number' ? 0 : typeof b === 'string' ? '' : false;
      else b = typeof a === 'number' ? 0 : typeof a === 'string' ? '' : false;
    }
    const ra = rk(a);
    const rb = rk(b);
    if (ra !== rb) return ra < rb ? -1 : 1;
    if (ra === 1) {
      const x = a.toLowerCase();
      const y = b.toLowerCase();
      return x < y ? -1 : x > y ? 1 : 0;
    }
    return a < b ? -1 : a > b ? 1 : 0;
  };
  const st = (a, b) => a !== null && b !== null && !E(a) && !E(b) && rk(a) === rk(b);
  const iv = (v) => (E(v) ? v : Math.trunc(v));
  const ns = (n) => {
    const o = [];
    for (let i = 1; i < n.length; i++) {
      const x = n[i];
      if (Array.isArray(x) && typeof x[0] === 'number') {
        for (const k of ks(x)) {
          const v = cv(k);
          if (E(v)) return v;
          if (typeof v === 'number') o.push(v);
        }
      } else {
        const v = n2(ev(x));
        if (E(v)) return v;
        o.push(v);
      }
    }
    return o;
  };
  const lk = (v, l, t) => {
    let f = -1;
    for (let i = 0; i < l.length; i++) {
      const x = l[i];
      if (!st(x, v)) continue;
      const o = ord(x, v);
      if (t === 0) {
        if (o === 0) return i;
      } else if (t > 0 ? o <= 0 : o >= 0) f = i;
      else break;
    }
    return f;
  };
  const sd = (n, l) => {
    if (n.length < 2 || n.length > 3) return X[1];
    const s = t2(ev(n[1]));
    if (E(s)) return s;
    const c = n.length > 2 ? iv(n2(ev(n[2]))) : 1;
    if (E(c)) return c;
    if (c < 0) return X[1];
    return l ? s.slice(0, c) : c ? s.slice(-c) : '';
  };
  const pt = (n, k) => {
    if (n.length !== 2) return X[1];
    const v = n2(ev(n[1]));
    if (E(v)) return v;
    const s = Math.floor(v);
    if (s < 61 || s > 2958465) return X[5];
    let y = Math.floor((s - 1) / 365.2425) + 1900;
    while (DV(y, 1, 1) + EP > s) y--;
    while (DV(y + 1, 1, 1) + EP <= s) y++;
    let m = 1;
    while (DV(y, m + 1, 1) + EP <= s) m++;
    return [y, m, s - DV(y, m, 1) - EP + 1][k];
  };
  const F = {
    SUM: (n) => {
      const a = ns(n);
      if (E(a)) return a;
      let s = 0;
      for (const x of a) s += x;
      return fi(s);
    },
    AVERAGE: (n) => {
      const a = ns(n);
      if (E(a)) return a;
      if (!a.length) return X[0];
      let s = 0;
      for (const x of a) s += x;
      return fi(s / a.length);
    },
    MIN: (n) => {
      const a = ns(n);
      if (E(a)) return a;
      let m = a.length ? a[0] : 0;
      for (const x of a) if (x < m) m = x;
      return m;
    },
    MAX: (n) => {
      const a = ns(n);
      if (E(a)) return a;
      let m = a.length ? a[0] : 0;
      for (const x of a) if (x > m) m = x;
      return m;
    },
    COUNT: (n) => {
      let c = 0;
      for (let i = 1; i < n.length; i++) {
        const x = n[i];
        if (Array.isArray(x) && typeof x[0] === 'number') {
          for (const k of ks(x)) if (typeof cv(k) === 'number') c++;
        } else {
          const v = ev(x);
          if (typeof v === 'number') c++;
          else if (typeof v === 'boolean' || (typeof v === 'string' && !E(n2(v)))) c++;
        }
      }
      return c;
    },
    IF: (n) => {
      if (n.length < 3 || n.length > 4) return X[1];
      const c = b2(ev(n[1]));
      if (E(c)) return c;
      return c ? ev(n[2]) : n.length > 3 ? ev(n[3]) : false;
    },
    VLOOKUP: (n) => {
      if (n.length < 4 || n.length > 5) return X[1];
      const v = ev(n[1]);
      if (E(v)) return v;
      if (v === null) return X[4];
      const t = n[2];
      if (!(Array.isArray(t) && typeof t[0] === 'number')) return X[1];
      const q = iv(n2(ev(n[3])));
      if (E(q)) return q;
      const ap = n.length > 4 ? b2(ev(n[4])) : true;
      if (E(ap)) return ap;
      const [c1, r1, c2, r2] = rc(t);
      if (q < 1) return X[1];
      if (q > c2 - c1 + 1) return X[2];
      const kk = [];
      for (let r = r1; r <= r2; r++) kk.push(cv(r * 32 + c1));
      const i = lk(v, kk, ap ? 1 : 0);
      return i < 0 ? X[4] : cv((r1 + i) * 32 + c1 + q - 1);
    },
    INDEX: (n) => {
      if (n.length < 3 || n.length > 4) return X[1];
      const t = n[1];
      if (!(Array.isArray(t) && typeof t[0] === 'number')) return X[1];
      const [c1, r1, c2, r2] = rc(t);
      let r = iv(n2(ev(n[2])));
      if (E(r)) return r;
      let c = 1;
      if (n.length > 3) {
        c = iv(n2(ev(n[3])));
        if (E(c)) return c;
      } else if (r1 === r2 && c2 > c1) {
        c = r;
        r = 1;
      }
      if (r < 1 || c < 1) return X[1];
      if (r > r2 - r1 + 1 || c > c2 - c1 + 1) return X[2];
      return cv((r1 + r - 1) * 32 + c1 + c - 1);
    },
    MATCH: (n) => {
      if (n.length < 3 || n.length > 4) return X[1];
      const v = ev(n[1]);
      if (E(v)) return v;
      if (v === null) return X[4];
      const t = n[2];
      if (!(Array.isArray(t) && typeof t[0] === 'number')) return X[1];
      let m = 1;
      if (n.length > 3) {
        const q = iv(n2(ev(n[3])));
        if (E(q)) return q;
        m = Math.sign(q);
      }
      const [c1, r1, c2, r2] = rc(t);
      if (r1 !== r2 && c1 !== c2) return X[4];
      const i = lk(v, ks(t).map(cv), m);
      return i < 0 ? X[4] : i + 1;
    },
    CONCAT: (n) => {
      let s = '';
      for (let i = 1; i < n.length; i++) {
        const x = n[i];
        for (const v of Array.isArray(x) && typeof x[0] === 'number' ? ks(x).map(cv) : [ev(x)]) {
          const t = t2(v);
          if (E(t)) return t;
          s += t;
        }
      }
      return s;
    },
    LEFT: (n) => sd(n, true),
    RIGHT: (n) => sd(n, false),
    LEN: (n) => {
      if (n.length !== 2) return X[1];
      const t = t2(ev(n[1]));
      return E(t) ? t : t.length;
    },
    DATE: (n) => {
      if (n.length !== 4) return X[1];
      const a = [];
      for (let i = 1; i < 4; i++) {
        const v = n2(ev(n[i]));
        if (E(v)) return v;
        a.push(Math.trunc(v));
      }
      const [y, m, d] = a;
      if (y < 1900 || y > 9999) return X[5];
      const mo = y * 12 + m - 1;
      const yy = Math.floor(mo / 12);
      const s = DV(yy, mo - yy * 12 + 1, 1) + d - 1 + EP;
      return s < 61 || s > 2958465 ? X[5] : s;
    },
    YEAR: (n) => pt(n, 0),
    MONTH: (n) => pt(n, 1),
    DAY: (n) => pt(n, 2),
  };
  F['='] = F['<>'] = F['<'] = F['>'] = F['<='] = F['>='] = (n) => {
    const a = ev(n[1]);
    if (E(a)) return a;
    const b = ev(n[2]);
    if (E(b)) return b;
    const o = ord(a, b);
    const p = n[0];
    return p === '=' ? o === 0 : p === '<>' ? o !== 0 : p === '<' ? o < 0 : p === '>' ? o > 0 : p === '<=' ? o <= 0 : o >= 0;
  };
  F['&'] = (n) => {
    const a = t2(ev(n[1]));
    if (E(a)) return a;
    const b = t2(ev(n[2]));
    return E(b) ? b : a + b;
  };
  F['+'] = F['-'] = F['*'] = F['/'] = F['^'] = (n) => {
    const a = n2(ev(n[1]));
    if (E(a)) return a;
    if (n.length < 3) return n[0] === '+' ? a : a ? -a : 0;
    const b = n2(ev(n[2]));
    if (E(b)) return b;
    const p = n[0];
    if (p === '+') return fi(a + b);
    if (p === '-') return fi(a - b);
    if (p === '*') return fi(a * b);
    if (p === '/') return b ? fi(a / b) : X[0];
    if (!a && !b) return X[5];
    if (!a && b < 0) return X[0];
    const c = Math.pow(a, b);
    return c !== c ? X[5] : fi(c);
  };
  F['%'] = (n) => {
    const a = n2(ev(n[1]));
    return E(a) ? a : a / 100;
  };
  function ev(n) {
    if (!Array.isArray(n)) return n;
    if (typeof n[0] === 'number') return n.length > 1 ? X[1] : cv(n[0]);
    const f = F[n[0]];
    return f ? f(n) : X[3];
  }
  return (k) => cv(k);
}

function CT(s) {
  return s[0] === "'" ? s.slice(1) : s === 'TRUE' ? true : s === 'FALSE' ? false : /^-?\d+(\.\d+)?$/.test(s) ? +s : s;
}

function FV(v) {
  return E(v) ? v.e : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : typeof v === 'string' ? JSON.stringify(v) : v === null ? '0' : String(v ? v : 0);
}

for (const id of A(I).sort()) {
  const cells = [];
  for (const l of R(I + '/' + id + '/workbook.txt', 'utf8').split('\n')) {
    if (!l) continue;
    const i = l.indexOf('\t');
    const ref = l.slice(0, i);
    cells.push([(+ref.slice(1)) * 32 + ref.charCodeAt(0) - 64, l.slice(i + 1)]);
  }
  const g = Q(cells);
  let o = '';
  for (const [k, c] of cells) if (c[0] === '=') o += String.fromCharCode((k & 31) + 64) + (k >> 5) + '\t' + FV(g(k)) + '\n';
  M(Z + '/' + id, { recursive: true });
  W(Z + '/' + id + '/values.txt', o);
}
