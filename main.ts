import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const RX=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?!\w)|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const V={e:'#VALUE!'},D={e:'#DIV/0!'},R={e:'#REF!'},A={e:'#N/A'},U={e:'#NUM!'},C={e:'#CIRC!'},M={e:'#NAME?'};
const NT=/^[+-]?(\d*\.?\d+)([eE][+-]?\d+)?%?$/;
const NT2=s=>{s=s.trim();if(!NT.test(s))return V;const p=s.endsWith('%'),n=Number(p?s.slice(0,-1):s);return p?n/100:n};
const N=v=>v==null?0:typeof v==='boolean'?+v:typeof v==='string'?NT2(v):v;
const S=v=>v===null?'':typeof v==='string'?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):''+(+v.toPrecision(15));
const UC=s=>s.toUpperCase(),LC=s=>s.toLowerCase();
const Bo=v=>typeof v==='boolean'?v:v==null?false:typeof v==='number'?v!==0:typeof v==='string'?{TRUE:true,FALSE:false}[UC(v)]??V:v;
const Rk={number:0,string:1,boolean:2},D2=[0,'',false];
const bl=(x,y)=>x===null?(y===null?0:D2[Rk[typeof y]]):x;
function cmp(a,b){
  a=bl(a,b);b=bl(b,a);
  const x=Rk[typeof a],y=Rk[typeof b];
  if(x!==y)return x<y?-1:1;
  if(typeof a==='string'){a=LC(a);b=LC(b)}
  return a<b?-1:a>b?1:0;
}
const W=f=>(a,b)=>{const x=N(a),y=N(b);if(x&&x.e)return x;if(y&&y.e)return y;const r=f(x,y);return r&&r.e?r:isFinite(r)?r:U};
const B={
  '+':W((a,b)=>a+b),
  '-':W((a,b)=>a-b),
  '*':W((a,b)=>a*b),
  '/':W((a,b)=>b===0?D:a/b),
  '^':W((a,b)=>a===0?(b===0?U:b<0?D:0):Math.pow(a,b)),
  '&':(a,b)=>S(a)+S(b),
};
for(const[o,f]of[['=',c=>!c],['<>',c=>!!c],['<',c=>c<0],['>',c=>c>0],['<=',c=>c<=0],['>=',c=>c>=0]])B[o]=(a,b)=>f(cmp(a,b));
let T=[],i=0,EG;
function rg(s){
  const[a,b]=s.replaceAll('$','').split(':');
  const p=at(a),q=b?at(b):p;
  const r=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),p[0]===q[0]&&p[1]===q[1]];
  for(let y=r[1];y<=r[3];y++)for(let x=r[0];x<=r[2];x++)EG.add(y*32+x);
  return r;
}
function parse(s){i=0;EG=new Set();T=[...s.matchAll(RX)];return cm()}
const op=v=>T[i]&&T[i][5]===v;
const bin=(n,o)=>()=>{let a=n();while(o.includes(T[i]&&T[i][5]))a=[3,T[i++][5],a,n()];return a};
function prim(){
  const t=T[i++];
  if(t[1])return[0,+t[1]];
  if(t[2])return[0,t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3])return[1,rg(t[3])];
  if(t[4]){
    const w=UC(t[4]);
    if(op('(')){
      i++;
      const a=[];
      while(!op(')')){a.push(cm());if(op(','))i++}
      i++;
      return[2,w,a];
    }
    return[0,w==='TRUE'?true:w==='FALSE'?false:M];
  }
  const e=cm();i++;return e;
}
const un=()=>{if(op('-')||op('+')){const o=T[i++][5];return[4,o,un()]}return prim()};
const pc=()=>{let a=un();while(op('%')){i++;a=[5,0,a]}return a};
const pw=bin(pc,['^']),ml=bin(pw,['*','/']),ad=bin(ml,['+','-']),ct=bin(ad,['&']),cm=bin(ct,['=','<>','<','>','<=','>=']);
function workbook(text){
  const cells=new Map();
  for(const line of text.split('\n')){
    if(!line)continue;
    const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};
    if(s[0]==='='){x.ast=parse(s.slice(1));x.ed=EG}
    else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
    cells.set(r*32+c,x);
  }
  for(const[k,x]of cells){
    if(!x.ast)continue;
    const s=new Set();
    const d=y=>{if(y===k){x.v=C;return}if(s.has(y))return;const c=cells.get(y);if(!c?.ast)return;s.add(y);for(const z of c.ed)d(z)};
    for(const y of x.ed)d(y);
  }
  const get=k=>{
    const x=cells.get(k);
    if(!x)return null;
    if(x.v===undefined)x.v=ev(x.ast);
    return x.v;
  };
  const Z=n=>{const v=N(ev(n));return v&&v.e?v:Math.trunc(v)};
  const RC=q=>{const o=[];for(let r=q[1],c;r<=q[3];r++)for(c=q[0];c<=q[2];c++)o.push(get(r*32+c));return o};
  const vals=n=>n[0]===1?RC(n[1]):[ev(n)];
  const nums=a=>{const o=[];for(const n of a){const g=n[0]===1;for(const v of vals(n)){if(g){if(v&&v.e)return v;if(typeof v==='number')o.push(v)}else{const x=N(v);if(x&&x.e)return x;o.push(x)}}}return o};
  const look=(v,l,t,w)=>{let f=-1;for(let k=0;k<l.length;k+=w){const x=l[k];if(typeof x!==typeof v)continue;const c=cmp(x,v);if(!t){if(!c)return k/w}else if(c*t<=0)f=k/w;else break}return f};
  const part=(a,k)=>{
    const s=Z(a[0]);if(s&&s.e)return s;
    if(s<61||s>2958465)return U;
    const d=new Date((s-25569)*864e5);
    return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];
  };
  const ag=(a,k)=>{const x=nums(a);if(x&&x.e)return x;if(k<2){let s=0;for(const n of x)s+=n;if(!isFinite(s))return U;return k?x.length?s/x.length:D:s}return x.length?Math[k===2?'min':'max'](...x):0};
  const side=(a,l)=>{
    const t=ev(a[0]);if(t&&t.e)return t;
    const n=a[1]?Z(a[1]):1;if(n&&n.e)return n;
    if(n<0)return V;
    const s=S(t);
    return l?s.slice(0,n):n?s.slice(-n):'';
  };
  const G=n=>n[0]===1?n[1]:null;
  const lk=(a,m)=>{
    const v=ev(a[0]);if(v&&v.e)return v;if(v===null)return A;
    const q=G(a[1]);if(!q)return V;
    const h=q[3]-q[1]+1,w=q[2]-q[0]+1;
    let t=1,ci=1,ap=true;
    if(m){
      if(a[2]){const x=Z(a[2]);if(x&&x.e)return x;t=Math.sign(x)}
      if(h>1&&w>1)return A;
    }else{
      const c=Z(a[2]);if(c&&c.e)return c;ci=c;
      if(a[3]){const b=Bo(ev(a[3]));if(b&&b.e)return b;ap=b}
      if(ci<1)return V;
      if(ci>w)return R;
    }
    const l=RC(q);
    const k=look(v,l,m?t:ap?1:0,m?1:w);
    if(k<0)return A;
    return m?k+1:l[k*w+ci-1];
  };
  const F={
    COUNT:a=>{let n=0;for(const x of a)for(const v of vals(x)){if(x[0]===1){if(typeof v==='number')n++}else if(v!==null&&typeof N(v)==='number')n++}return n},
    IF:a=>{const b=Bo(ev(a[0]));if(b&&b.e)return b;return b?ev(a[1]):a[2]?ev(a[2]):false},
    VLOOKUP:a=>lk(a,0),
    INDEX:a=>{
      const q=G(a[0]);if(!q)return V;
      const h=q[3]-q[1]+1,w=q[2]-q[0]+1;
      let r=Z(a[1]),c=1;if(r&&r.e)return r;
      if(a[2]){c=Z(a[2]);if(c&&c.e)return c}else if(h===1&&w>1){c=r;r=1}
      if(r<1||c<1)return V;
      if(r>h||c>w)return R;
      return get((q[1]+r-1)*32+q[0]+c-1);
    },
    MATCH:a=>lk(a,1),
    CONCAT:a=>{let s='';for(const n of a)for(const v of vals(n)){if(v&&v.e)return v;s+=S(v)}return s},
    LEN:a=>{const t=ev(a[0]);if(t&&t.e)return t;return S(t).length},
    DATE:a=>{
      const[y,m,d]=a.map(Z);if(y&&y.e)return y;if(m&&m.e)return m;if(d&&d.e)return d;
      const s=Date.UTC(y,m-1,d)/864e5+25569;
      return s<61||s>2958465?U:s;
    },
  };
  for(const[n,f,k]of[['SUM',ag,0],['AVERAGE',ag,1],['MIN',ag,2],['MAX',ag,3],['YEAR',part,0],['MONTH',part,1],['DAY',part,2],['LEFT',side,1],['RIGHT',side,0]])F[n]=a=>f(a,k);
  function ev(n){
    const k=n[0];
    if(k===0)return n[1];
    if(k===1){const q=n[1];return q[4]?get(q[1]*32+q[0]):V}
    if(k===4||k===5){const v=ev(n[2]);if(v&&v.e)return v;if(n[1]==='+')return v;const x=N(v);if(x&&x.e)return x;return k===4?(x===0?0:-x):x/100}
    if(k===2)return F[n[1]]?F[n[1]](n[2]):M;
    const a=ev(n[2]),b=ev(n[3]);return a&&a.e?a:b&&b.e?b:B[n[1]](a,b);
  }
  const fmt=v=>v===null?'0':v&&v.e?v.e:typeof v==='string'?JSON.stringify(v):v===true?'TRUE':v===false?'FALSE':String(v);
  let o='';
  for(const[k,x]of cells)if(x.ast){const c=k%32,r=k>>5;o+=String.fromCharCode(64+c)+r+'\t'+fmt(get(k))+'\n'}
  return o;
}
for(const id of readdirSync(I)){
  mkdirSync(O+'/'+id,{recursive:true});
  writeFileSync(O+'/'+id+'/values.txt',workbook(readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
