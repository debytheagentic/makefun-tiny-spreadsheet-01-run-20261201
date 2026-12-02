import{readFileSync as r,readdirSync as A,mkdirSync as m,writeFileSync as w}from'node:fs'
const I=process.env.MAKEFUN_INPUT_DIR||'/input',Z=process.env.MAKEFUN_OUTPUT_DIR||'/output',
X='#DIV/0!,#VALUE!,#REF!,#NAME?,#N/A,#NUM!,#CIRC!'.split(',').map(e=>({e})),
E=v=>v&&v.e,
RX=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y,
PL={'=':0,'<>':0,'<':0,'>':0,'<=':0,'>=':0,'&':1,'+':2,'-':2,'*':3,'/':3,'^':4},
RC=w=>[w.charCodeAt(0)-64,+w.slice(1)],
RF=w=>{const q=w.replaceAll('$','').split(':'),a=RC(q[0]);if(!q[1])return[a[1]*32+a[0]];const b=RC(q[1]);return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]},
DV=(y,m,d)=>(y-=m<3?1:0,365*y+(y>>2)-(y/100|0)+(y/400|0)+((153*(m+(m<3?9:-3))+2)/5|0)+d-1-719468),
EP=25569
const P=s=>{
 let t=[],j=0,p=0
 for(;;){RX.lastIndex=j;const q=RX.exec(s);if(!q)break;j=RX.lastIndex
  q[1]?t.push(+q[1]):q[2]?t.push(['S',q[2].slice(1,-1).replaceAll('""','"')]):q[3]?t.push(RF(q[3])):q[4]?t.push(['W',q[4].toUpperCase()]):t.push(q[5])}
 const op=v=>t[p]===v,
 prim=()=>{const x=t[p++]
  if(typeof x=='number')return x
  if(!Array.isArray(x)){const v=lv(0);p++;return v}
  if(x[0]=='S')return x[1]
  if(x[0]!='W')return x
  if(op('(')){p++;const a=[];while(!op(')')){a.push(lv(0));if(op(','))p++;else break}p++;return[x[1],...a]}
  return x[1]=='TRUE'||x[1]=='FALSE'?x[1]=='TRUE':X[3]},
 un=()=>{const o=t[p];if(o=='-'||o=='+'){p++;return[o,un()]}let a=prim();while(op('%')){p++;a=['%',a]}return a},
 lv=l=>l<5?bn(l):un(),
 bn=l=>{let a=lv(l+1);while(PL[t[p]]===l)a=[t[p++],a,lv(l+1)];return a}
 return lv(0)}
const Q=cells=>{
 const S=new Map,Y=new Map,C=new Set
 for(const[k,c]of cells)S.set(k,c[0]=='='?P(c.slice(1)):CT(c))
 const L=[...S.keys()].filter(k=>Array.isArray(S.get(k))),G=new Map,
 dl=(n,o)=>{if(Array.isArray(n)){if(typeof n[0]=='number')o.push(n);else for(let i=1;i<n.length;i++)dl(n[i],o)}}
 for(const k of L){const o=[],g=new Set;dl(S.get(k),o)
  for(const u of o)if(u.length<2){if(Array.isArray(S.get(u[0])))g.add(u[0])}else for(const w of L)if((w&31)>=u[0]&&(w&31)<=u[2]&&(w>>5)>=u[1]&&(w>>5)<=u[3])g.add(w)
  G.set(k,[...g])}
 for(const k of L){const z=new Set,u=[...G.get(k)];while(u.length){const w=u.pop();if(w==k){C.add(k);break}if(!z.has(w)){z.add(w);u.push(...G.get(w))}}}
 const fi=x=>Number.isFinite(x)?x:X[5],
 rc=n=>n.length<2?[n[0]&31,n[0]>>5,n[0]&31,n[0]>>5]:n,
 ks=n=>{const[c1,r1,c2,r2]=rc(n),o=[];for(let R=r1;R<=r2;R++)for(let c=c1;c<=c2;c++)o.push(R*32+c);return o},
 cv=k=>{const a=S.get(k);if(a===undefined)return null;if(!Array.isArray(a))return a;if(Y.has(k))return Y.get(k);const v=C.has(k)?X[6]:ev(a);Y.set(k,v===null?0:v);return Y.get(k)},
 n2=v=>{if(typeof v=='number')return v;if(v===null)return 0;if(E(v))return v;if(typeof v=='boolean')return v?1:0;const q=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);return q?+q[1]/(q[2]?100:1):X[1]},
 t2=v=>typeof v=='string'?v:v===null?'':E(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):String(+(+v).toPrecision(15)),
 b2=v=>typeof v=='boolean'?v:E(v)?v:v===null?false:typeof v=='number'?v!=0:((v=v.toUpperCase())=='TRUE'?true:v=='FALSE'?false:X[1]),
 rk=v=>typeof v=='number'?0:typeof v=='string'?1:2,
 ord=(a,b)=>{if(a===null||b===null){if(a===null&&b===null)return 0;a===null?a=typeof b=='number'?0:typeof b=='string'?'':false:b=typeof a=='number'?0:typeof a=='string'?'':false}const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1){const p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0}return a<b?-1:a>b?1:0},
 st=(a,b)=>a!==null&&b!==null&&!E(a)&&!E(b)&&rk(a)==rk(b),
 iv=n=>{const v=n2(ev(n));return E(v)?v:Math.trunc(v)},
 ns=n=>{const o=[];for(let i=1;i<n.length;i++){const x=n[i];if(Array.isArray(x)&&typeof x[0]=='number'){for(const k of ks(x)){const v=cv(k);if(E(v))return v;if(typeof v=='number')o.push(v)}}else{const v=n2(ev(x));if(E(v))return v;o.push(v)}}return o},
 lk=(v,l,t)=>{let f=-1;for(let i=0;i<l.length;i++){const x=l[i];if(!st(x,v))continue;const o=ord(x,v);if(!t){if(!o)return i}else if(t>0?o<=0:o>=0)f=i;else break}return f},
 sd=(n,l)=>{if(n.length<2||n.length>3)return X[1];const s=t2(ev(n[1]));if(E(s))return s;const c=n.length>2?iv(n[2]):1;if(E(c))return c;if(c<0)return X[1];return l?s.slice(0,c):c?s.slice(-c):''},
 pt=(n,k)=>{if(n.length!=2)return X[1];const v=n2(ev(n[1]));if(E(v))return v;const s=Math.floor(v);if(s<61||s>2958465)return X[5];let y=Math.floor((s-1)/365.2425)+1900;while(DV(y,1,1)+EP>s)y--;while(DV(y+1,1,1)+EP<=s)y++;let m=1;while(DV(y,m+1,1)+EP<=s)m++;return[y,m,s-DV(y,m,1)-EP+1][k]},
 F={
 SUM:n=>{const a=ns(n);return E(a)?a:fi(a.reduce((x,y)=>x+y,0))},
 AVERAGE:n=>{const a=ns(n);return E(a)?a:a.length?fi(a.reduce((x,y)=>x+y,0)/a.length):X[0]},
 MIN:n=>{const a=ns(n);return E(a)?a:a.length?Math.min(...a):0},
 MAX:n=>{const a=ns(n);return E(a)?a:a.length?Math.max(...a):0},
 COUNT:n=>{let c=0;for(let i=1;i<n.length;i++){const x=n[i];if(Array.isArray(x)&&typeof x[0]=='number'){for(const k of ks(x))if(typeof cv(k)=='number')c++}else{const v=ev(x);if(typeof v=='number'||typeof v=='boolean'||(typeof v=='string'&&!E(n2(v))))c++}}return c},
 IF:n=>{if(n.length<3||n.length>4)return X[1];const c=b2(ev(n[1]));if(E(c))return c;return c?ev(n[2]):n.length>3?ev(n[3]):false},
 VLOOKUP:n=>{if(n.length<4||n.length>5)return X[1];const v=ev(n[1]);if(E(v))return v;if(v===null)return X[4];const t=n[2];if(!(Array.isArray(t)&&typeof t[0]=='number'))return X[1];const q=iv(n[3]);if(E(q))return q;const p=n.length>4?b2(ev(n[4])):true;if(E(p))return p;const[c1,r1,c2,r2]=rc(t);if(q<1)return X[1];if(q>c2-c1+1)return X[2];const a=[];for(let R=r1;R<=r2;R++)a.push(cv(R*32+c1));const i=lk(v,a,p?1:0);return i<0?X[4]:cv((r1+i)*32+c1+q-1)},
 INDEX:n=>{if(n.length<3||n.length>4)return X[1];const t=n[1];if(!(Array.isArray(t)&&typeof t[0]=='number'))return X[1];const[c1,r1,c2,r2]=rc(t);let R=iv(n[2]);if(E(R))return R;let c=1;if(n.length>3){c=iv(n[3]);if(E(c))return c}else if(r1==r2&&c2>c1)c=R,R=1;if(R<1||c<1)return X[1];if(R>r2-r1+1||c>c2-c1+1)return X[2];return cv((r1+R-1)*32+c1+c-1)},
 MATCH:n=>{if(n.length<3||n.length>4)return X[1];const v=ev(n[1]);if(E(v))return v;if(v===null)return X[4];const t=n[2];if(!(Array.isArray(t)&&typeof t[0]=='number'))return X[1];let p=1;if(n.length>3){const q=iv(n[3]);if(E(q))return q;p=Math.sign(q)}const[c1,r1,c2,r2]=rc(t);if(r1!=r2&&c1!=c2)return X[4];const i=lk(v,ks(t).map(cv),p);return i<0?X[4]:i+1},
 CONCAT:n=>{let s='';for(let i=1;i<n.length;i++){const x=n[i];for(const v of Array.isArray(x)&&typeof x[0]=='number'?ks(x).map(cv):[ev(x)]){const t=t2(v);if(E(t))return t;s+=t}}return s},
 LEFT:n=>sd(n,1),RIGHT:n=>sd(n,0),
 LEN:n=>{if(n.length!=2)return X[1];const t=t2(ev(n[1]));return E(t)?t:t.length},
 DATE:n=>{if(n.length!=4)return X[1];const a=[];for(let i=1;i<4;i++){const v=iv(n[i]);if(E(v))return v;a.push(v)}const[y,m,d]=a;if(y<1900||y>9999)return X[5];const o=y*12+m-1,u=Math.floor(o/12),s=DV(u,o-u*12+1,1)+d-1+EP;return s<61||s>2958465?X[5]:s},
 YEAR:n=>pt(n,0),MONTH:n=>pt(n,1),DAY:n=>pt(n,2)}
 F['=']=F['<>']=F['<']=F['>']=F['<=']=F['>=']=n=>{const a=ev(n[1]);if(E(a))return a;const b=ev(n[2]);if(E(b))return b;const o=ord(a,b),p=n[0];return p=='='?o==0:p=='<>'?o!=0:p=='<'?o<0:p=='>'?o>0:p=='<='?o<=0:o>=0}
 F['&']=n=>{const a=t2(ev(n[1]));if(E(a))return a;const b=t2(ev(n[2]));return E(b)?b:a+b}
 F['+']=F['-']=F['*']=F['/']=F['^']=n=>{const a=n2(ev(n[1]));if(E(a))return a;if(n.length<3)return n[0]=='+'?a:a?-a:0;const b=n2(ev(n[2]));if(E(b))return b;const p=n[0];if(p=='+')return fi(a+b);if(p=='-')return fi(a-b);if(p=='*')return fi(a*b);if(p=='/')return b?fi(a/b):X[0];if(!a&&!b)return X[5];if(!a&&b<0)return X[0];const c=Math.pow(a,b);return c!=c?X[5]:fi(c)}
 F['%']=n=>{const a=n2(ev(n[1]));return E(a)?a:a/100}
 const ev=n=>{if(!Array.isArray(n))return n;if(typeof n[0]=='number')return n.length>1?X[1]:cv(n[0]);const f=F[n[0]];return f?f(n):X[3]}
 return cv}
const CT=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s,
FV=v=>E(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v===null?'0':String(v?v:0)
for(const id of A(I).sort()){const cs=[]
 for(const l of r(I+'/'+id+'/workbook.txt','utf8').split('\n'))if(l){const i=l.indexOf('\t'),f=l.slice(0,i);cs.push([+f.slice(1)*32+f.charCodeAt(0)-64,l.slice(i+1)])}
 const g=Q(cs);let o=''
 for(const[k,c]of cs)if(c[0]=='=')o+=String.fromCharCode((k&31)+64)+(k>>5)+'\t'+FV(g(k))+'\n'
 m(Z+'/'+id,{recursive:true}),w(Z+'/'+id+'/values.txt',o)}
