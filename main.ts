import{readFileSync as R,readdirSync as D,mkdirSync as M,writeFileSync as W}from'node:fs'
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output',
X='#DIV/0!,#VALUE!,#REF!,#NAME?,#N/A,#NUM!,#CIRC!'.split(',').map(e=>({e})),
G={},
RX=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y,
PL={'=':0,'<>':0,'<':0,'>':0,'<=':0,'>=':0,'&':1,'+':2,'-':2,'*':3,'/':3,'^':4},
RC=w=>[w.charCodeAt(0)-64,+w.slice(1)],
RF=w=>{const q=w.replaceAll('$','').split(':'),a=RC(q[0]);if(!q[1])return[a[1]*32+a[0]];const b=RC(q[1]);return[a[0],a[1],b[0],b[1]]},
DV=(y,m,d)=>(y-=m<3?1:0,365*y+(y>>2)-(y/100|0)+(y/400|0)+((153*(m+(m<3?9:-3))+2)/5|0)+d-1-693899),
th=e=>{throw e},
P=s=>{
 let t=[],j=0,p=0
 for(;;){RX.lastIndex=j;const q=RX.exec(s);if(!q)break;j=RX.lastIndex
  q[1]?t.push(+q[1]):q[2]?t.push(['S',q[2].slice(1,-1)]):q[3]?t.push(RF(q[3])):q[4]?t.push(['W',q[4].toUpperCase()]):t.push(q[5])}
 const op=v=>t[p]===v,
 prim=()=>{const x=t[p++]
  if(typeof x=='number')return x
  if(!Array.isArray(x)){const v=lv(0);p++;return v}
  if(x[0]=='S')return x[1]
  if(x[0]!='W')return x
  if(op('(')){p++;const a=[];while(!op(')')){a.push(lv(0));if(op(','))p++;else break}p++;return[x[1],...a]}
  return x[1]=='TRUE'?true:x[1]=='FALSE'?false:th(X[3])},
 un=()=>{const o=t[p];if(o=='-'||o=='+'){p++;return[o,un()]}let a=prim();while(op('%')){p++;a=['%',a]}return a},
 lv=l=>l<5?bn(l):un(),
 bn=l=>{let a=lv(l+1);while(PL[t[p]]===l)a=[t[p++],a,lv(l+1)];return a}
 return lv(0)}
const Q=cells=>{
 const S=[],Y=[]
 for(const[k,c]of cells)S[k]=c[0]=='='?P(c.slice(1)):CT(c)
 const n2=v=>{if(typeof v=='number')return v;if(v==null)return 0;if(typeof v=='boolean')return v?1:0;const q=/^\s*([+-]?\d*\.?\d+)\s*(%?)\s*$/.exec(v);if(!q)throw X[1];return q[2]?q[1]/100:+q[1]},
 t2=v=>typeof v=='string'?v:v==null?'':typeof v=='boolean'?(v?'TRUE':'FALSE'):String(+(+v).toPrecision(15)),
 b2=v=>typeof v=='boolean'?v:v==null?!1:typeof v=='number'?v!=0:v.toUpperCase()=='TRUE'?true:v.toUpperCase()=='FALSE'?false:th(X[1]),
 rk=v=>typeof v=='number'?0:typeof v=='string'?1:2,
 ord=(a,b)=>{if(a==null)a=typeof b=='number'?0:typeof b=='string'?'':false;if(b==null)b=typeof a=='number'?0:typeof a=='string'?'':false;const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1){const p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0}return a<b?-1:a>b?1:0},
 rc=n=>n.length<2?[n[0]&31,n[0]>>5,n[0]&31,n[0]>>5]:n,
 ks=n=>{const[c1,r1,c2,r2]=rc(n),o=[];for(let R=r1;R<=r2;R++)for(let c=c1;c<=c2;c++)o.push(R*32+c);return o},
 cv=k=>{const a=S[k];if(a===undefined)return null;if(!Array.isArray(a))return a;const v=Y[k]
  if(v===G)throw X[6]
  if(v!==undefined)return v
  Y[k]=G
  let q
  try{q=ev(a)}catch(e){delete Y[k];throw e}
  return Y[k]=q===null?0:q},
 iv=n=>Math.trunc(n2(ev(n))),
 ns=n=>{const o=[];for(let i=1;i<n.length;i++){const x=n[i];if(Array.isArray(x)&&typeof x[0]=='number')for(const k of ks(x)){const v=cv(k);if(typeof v=='number')o.push(v)}else o.push(n2(ev(x)))}return o},
 lk=(v,l,t)=>{let f=-1;for(let i=0;i<l.length;i++){const x=l[i];if(rk(x)!=rk(v))continue;const o=ord(x,v);if(!t){if(!o)return i}else if(t>0?o<=0:o>=0)f=i;else break}return f},
 pt=(n,k)=>{const s=Math.floor(n2(ev(n[1])));let y=1970;while(DV(y+1,1,1)<=s)y++;let M=1;while(DV(y,M+1,1)<=s)M++;return[y,M,s-DV(y,M,1)+1][k]},
 F={
 SUM:n=>ns(n).reduce((a,b)=>a+b,0),
 AVERAGE:n=>{const a=ns(n);return a.reduce((a,b)=>a+b,0)/a.length},
 MIN:n=>Math.min(...ns(n)),
 MAX:n=>Math.max(...ns(n)),
 COUNT:n=>{let c=0;for(let i=1;i<n.length;i++){const x=n[i];if(Array.isArray(x)&&typeof x[0]=='number'){for(const k of ks(x))try{if(typeof cv(k)=='number')c++}catch(e){}}else{const v=ev(x);if(typeof v=='number'||typeof v=='boolean')c++;else if(typeof v=='string')try{n2(v);c++}catch(e){}}}return c},
 IF:n=>b2(ev(n[1]))?ev(n[2]):ev(n[3]),
 VLOOKUP:n=>{const v=ev(n[1]);if(v===null)throw X[4];const q=iv(n[3]),p=n.length>4?b2(ev(n[4])):true,[c1,r1,c2,r2]=rc(n[2]);if(q>c2-c1+1)throw X[2];const a=[];for(let R=r1;R<=r2;R++)a.push(cv(R*32+c1));const i=lk(v,a,p?1:0);if(i<0)throw X[4];return cv((r1+i)*32+c1+q-1)},
 INDEX:n=>{const[c1,r1,c2,r2]=rc(n[1]);let R=iv(n[2]),c=1;if(n.length>3)c=iv(n[3]);else if(r1==r2&&c2>c1)c=R,R=1;if(R<1||c<1)throw X[1];if(R>r2-r1+1||c>c2-c1+1)throw X[2];return cv((r1+R-1)*32+c1+c-1)},
 MATCH:n=>{const v=ev(n[1]);if(v===null)throw X[4];const i=lk(v,ks(n[2]).map(cv),n.length>3?Math.sign(iv(n[3])):1);if(i<0)throw X[4];return i+1},
 CONCAT:n=>{let s='';for(let i=1;i<n.length;i++){const x=n[i];if(Array.isArray(x)&&typeof x[0]=='number')for(const k of ks(x))s+=t2(cv(k));else s+=t2(ev(x))}return s},
 LEFT:n=>t2(ev(n[1])).slice(0,n.length>2?iv(n[2]):1),
 RIGHT:n=>t2(ev(n[1])).slice(-(n.length>2?iv(n[2]):1)),
 LEN:n=>t2(ev(n[1])).length,
 DATE:n=>{const a=[];for(let i=1;i<4;i++)a.push(iv(n[i]));const[y,m,d]=a;if(y<1900||y>9999)throw X[5];const o=y*12+m-1,u=Math.floor(o/12);return DV(u,o-u*12+1,1)+d-1},
 YEAR:n=>pt(n,0),MONTH:n=>pt(n,1),DAY:n=>pt(n,2)}
 F['=']=F['<>']=F['<']=F['>']=F['<=']=F['>=']=n=>{const o=ord(ev(n[1]),ev(n[2])),p=n[0];return p=='='?o==0:p=='<>'?o!=0:p=='<'?o<0:p=='>'?o>0:p=='<='?o<=0:o>=0}
 F['&']=n=>t2(ev(n[1]))+t2(ev(n[2]))
 F['+']=F['-']=F['*']=F['/']=F['^']=n=>{const a=n2(ev(n[1]));if(n.length<3)return n[0]=='+'?a:a?-a:0;const b=n2(ev(n[2])),p=n[0];if(p=='+')return a+b;if(p=='-')return a-b;if(p=='*')return a*b;if(p=='/'){if(!b)throw X[0];return a/b}if(!a&&!b)throw X[5];if(!a&&b<0)throw X[0];const c=Math.pow(a,b);if(c!=c)throw X[5];return c}
 F['%']=n=>n2(ev(n[1]))/100
 const ev=n=>{if(!Array.isArray(n))return n;if(typeof n[0]=='number')return cv(n[0]);const f=F[n[0]];return f?f(n):th(X[3])}
 return k=>{try{return cv(k)}catch(e){return e}}}
const CT=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s,
FV=v=>v.e?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v===null?'0':String(v?v:0)
for(const id of D(I).sort()){const cs=[]
 for(const l of R(I+'/'+id+'/workbook.txt','utf8').split('\n'))if(l){const i=l.indexOf('\t'),f=l.slice(0,i);cs.push([+f.slice(1)*32+f.charCodeAt(0)-64,l.slice(i+1)])}
 const g=Q(cs);let o=''
 for(const[k,c]of cs)if(c[0]=='=')o+=String.fromCharCode((k&31)+64)+(k>>5)+'\t'+FV(g(k))+'\n'
 M(O+'/'+id,{recursive:true}),W(O+'/'+id+'/values.txt',o)}
