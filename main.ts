import{readFileSync as R,readdirSync as D,mkdirSync as M,writeFileSync as W}from'node:fs'
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output',
X='#DIV/0!,#VALUE!,#REF!,#NAME?,#N/A,#NUM!,#CIRC!'.split(',').map(e=>({e})),
G={},
th=e=>{throw e},
RX=/\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?|\d+(?:\.\d+)?|"[^"]*"|<>|<=|>=|[-+*/^&=<>%(),]|[A-Z]+/g,
PL={'=':0,'<>':0,'<':0,'>':0,'<=':0,'>=':0,'&':1,'+':2,'-':2,'*':3,'/':3,'^':4},
RC=w=>[w.charCodeAt(0)-64,+w.slice(1)],
RF=w=>{const q=w.replaceAll('$','').split(':'),z=q[1]||q[0];return[...RC(q[0]),...RC(z)]},
DV=(y,m,d)=>(y-=m<3?1:0,365*y+(y>>2)-(y/100|0)+(y/400|0)+((153*(m+(m<3?9:-3))+2)/5|0)+d-1-693899),
TK=s=>s.match(RX).map(x=>/^\d/.test(x)?+x:/^\$?[A-Z]/.test(x)&&/\d/.test(x)?RF(x):x)
const Q=cs=>{
 const S=[],Y=[]
 for(const[k,c]of cs)S[k]=c[0]=='='?c:CT(c)
 const n2=v=>{v=D(v);if(typeof v=='number')return v;if(v==null)return 0;if(typeof v=='boolean')return v?1:0;const q=/^\s*([+-]?\d*\.?\d+)\s*(%?)\s*$/.exec(v);if(!q)throw X[1];return q[2]?q[1]/100:+q[1]},
 t2=v=>{v=D(v);return typeof v=='string'?v:v==null?'':typeof v=='boolean'?(v?'TRUE':'FALSE'):String(+(+v).toPrecision(15))},
 b2=v=>{v=D(v);return typeof v=='boolean'?v:v==null?!1:typeof v=='number'?v!=0:v.toUpperCase()=='TRUE'?true:v.toUpperCase()=='FALSE'?false:th(X[1])},
 rk=v=>typeof v=='number'?0:typeof v=='string'?1:2,
 ord=(a,b)=>{a=D(a);b=D(b);if(a==null)a=typeof b=='number'?0:typeof b=='string'?'':false;if(b==null)b=typeof a=='number'?0:typeof a=='string'?'':false;const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1){const p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0}return a<b?-1:a>b?1:0},
 ks=n=>{const o=[];for(let r=n[1];r<=n[3];r++)for(let c=n[0];c<=n[2];c++)o.push(r*32+c);return o},
 C=new Set,
 L=cs.filter(([k,c])=>c[0]=='=').map(([k])=>k),
 H=new Map(L.map(k=>[k,TK(S[k].slice(1)).filter(Array.isArray).flatMap(ks).filter(q=>S[q]&&S[q][0]=='=')])),
 ns=n=>{const o=[];for(const x of n)if(Array.isArray(x))for(const k of ks(x)){const v=cv(k);if(typeof v=='number')o.push(v)}else o.push(n2(x));return o},
 lk=(v,l,t)=>{let f=-1;for(let i=0;i<l.length;i++){const x=l[i];if(rk(x)!=rk(v))continue;const o=ord(x,v);if(!t){if(!o)return i}else if(t>0?o<=0:o>=0)f=i;else break}return f},
 pt=(n,k)=>{const s=n2(n[0])|0;let y=1970;while(DV(y+1,1,1)<=s)y++;let m=1;while(DV(y,m+1,1)<=s)m++;return[y,m,s-DV(y,m,1)+1][k]},
 pw=(a,b)=>{if(!a&&!b)throw X[5];if(!a&&b<0)throw X[0];const c=Math.pow(a,b);if(c!=c)throw X[5];return c},
 bin=(o,a,b)=>{if(o=='&')return t2(a)+t2(b);if(PL[o]==0){const c=ord(a,b);return o=='='?c==0:o=='<>'?c!=0:o=='<'?c<0:o=='>'?c>0:o=='<='?c<=0:c>=0}const x=n2(a),y=n2(b);return o=='+'?x+y:o=='-'?x-y:o=='*'?x*y:o=='/'?y?x/y:th(X[0]):pw(x,y)},
 cv=k=>{const a=S[k];if(a==null)return null;if(a[0]!='=')return a;if(C.has(k))throw X[6];let v=Y[k];if(v===G)throw X[6];if(v!==undefined){if(v.e)throw v;return v}Y[k]=G;try{v=P(a.slice(1))}catch(e){v=e}Y[k]=v==null?0:v;if(Y[k].e)throw Y[k];return Y[k]},
 D=v=>v&&v.e?th(v):Array.isArray(v)?v[0]==v[2]&&v[1]==v[3]?cv(v[1]*32+v[0]):th(X[1]):v,
 F={
 SUM:a=>ns(a).reduce((x,y)=>x+y,0),
 AVERAGE:a=>{const z=ns(a);return z.reduce((x,y)=>x+y,0)/z.length},
 MIN:a=>Math.min(...ns(a)),
 MAX:a=>Math.max(...ns(a)),
 COUNT:a=>{let c=0;for(const x of a)if(Array.isArray(x)){for(const k of ks(x))try{if(typeof cv(k)=='number')c++}catch(e){}}else if(typeof x=='number'||typeof x=='boolean')c++;else try{n2(x);c++}catch(e){}return c},
 IF:a=>b2(a[0])?D(a[1]):D(a[2]),
 VLOOKUP:a=>{const v=D(a[0]);if(v===null)throw X[4];const q=n2(a[2])|0,p=a.length>3?b2(a[3]):true,r=a[1];if(q>r[2]-r[0]+1)throw X[2];const z=[];for(let i=r[1];i<=r[3];i++)z.push(cv(i*32+r[0]));const i=lk(v,z,p?1:0);if(i<0)throw X[4];return cv((r[1]+i)*32+r[0]+q-1)},
 INDEX:a=>{const r=a[0];let R=n2(a[1])|0,c=1;if(a.length>2)c=n2(a[2])|0;else if(r[1]==r[3]&&r[2]>r[0])c=R,R=1;if(R<1||c<1)throw X[1];if(R>r[3]-r[1]+1||c>r[2]-r[0]+1)throw X[2];return cv((r[1]+R-1)*32+r[0]+c-1)},
 MATCH:a=>{const v=D(a[0]);if(v===null)throw X[4];const i=lk(v,ks(a[1]).map(cv),a.length>2?Math.sign(n2(a[2])):1);if(i<0)throw X[4];return i+1},
 CONCAT:a=>{let s='';for(const x of a)if(Array.isArray(x))for(const k of ks(x))s+=t2(cv(k));else s+=t2(x);return s},
 LEFT:a=>t2(a[0]).slice(0,a.length>1?n2(a[1])|0:1),
 RIGHT:a=>t2(a[0]).slice(-(a.length>1?n2(a[1])|0:1)),
 LEN:a=>t2(a[0]).length,
 DATE:a=>{const y=n2(a[0])|0,m=n2(a[1])|0,d=n2(a[2])|0;if(y<1900||y>9999)throw X[5];const o=y*12+m-1,u=Math.floor(o/12);return DV(u,o-u*12+1,1)+d-1},
 YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)},
 P=s=>{
  const t=TK(s)
  let p=0
  const skip=()=>{let d=0;for(;;){const o=t[p];if(o==null||(d==0&&(o==','||o==')')))break;if(o=='(')d++;else if(o==')')d--;p++}},
  V=l=>l>4?un():bn(l),
  bn=l=>{let a=V(l+1);for(;;){const o=t[p];if(PL[o]!==l)break;p++;a=bin(o,a,V(l+1))}return a},
  un=()=>{const o=t[p];if(o=='-'||o=='+'){p++;const v=n2(un());return o=='-'?v?-v:0:v}const a=prim();if(t[p]=='%'){p++;return n2(a)/100}return a},
  prim=()=>{const x=t[p++]
   if(typeof x=='number'||Array.isArray(x))return x
   if(x[0]=='"')return x.slice(1,-1)
   if(x=='TRUE'||x=='FALSE')return x=='TRUE'
   if(x=='('){const v=V(0);p++;return v}
   const a=[];p++
   while(t[p]!=null&&t[p]!=')'){try{a.push(V(0))}catch(e){skip();a.push(e)}if(t[p]==',')p++}
   p++
   if(x=='IF')return F.IF(a)
   for(const v of a)if(v&&v.e)throw v
   const f=F[x];return f?f(a):th(X[3])}
  return D(V(0))}
 for(const k of L){const z=new Set,u=[...H.get(k)];while(u.length){const w=u.pop();if(w==k){C.add(k);break}if(!z.has(w)){z.add(w);u.push(...H.get(w))}}}
 return k=>{try{return cv(k)}catch(e){return e}}}
const CT=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s,
FV=v=>v.e?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v===null?'0':String(v?v:0)
for(const id of D(I).sort()){const cs=[]
 for(const l of R(I+'/'+id+'/workbook.txt','utf8').split('\n'))if(l){const i=l.indexOf('\t'),f=l.slice(0,i);cs.push([+f.slice(1)*32+f.charCodeAt(0)-64,l.slice(i+1)])}
 const g=Q(cs);let o=''
 for(const[k,c]of cs)if(c[0]=='=')o+=String.fromCharCode((k&31)+64)+(k>>5)+'\t'+FV(g(k))+'\n'
 M(O+'/'+id,{recursive:true}),W(O+'/'+id+'/values.txt',o)}
