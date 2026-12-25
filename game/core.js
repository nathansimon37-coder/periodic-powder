/* ---------- the core: the heavy sums are written in Rust (rust/), compiled to WebAssembly and share their memory with this page. MAP says where each array lives. ---------- */
const MAP=__MAP__,CORE_B64='__WASM__';
const MEMO=new WebAssembly.Memory({initial:MAP.pages}),NUM=new Float64Array(MEMO.buffer,3<<20,128),DICE=new Int32Array(MEMO.buffer,(3<<20)+2048,1);
const RS=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(CORE_B64),c=>c.charCodeAt(0))),{env:{memory:MEMO},m:{sin:Math.sin,dye:q=>dye(q),cloth:t=>cloth(t),log:Math.log,exp:Math.exp,pow:Math.pow,log10:Math.log10,
  own:(i,x,y,z)=>{LZ=z;update(i,x,y);},react:(i,n,z)=>{LZ=z;return react(i,n,RX[T[i]<<8|T[n]],true)?1:0;},
  knock:(j,v,den,vert)=>{const b=bod.get(B[j]);if(b)shove(b,j,v,den,vert);},tally:(k,x,y,v)=>tally(['water','rain','tink','sand'][k],x,y,v),snap:(t,x,y)=>heard(t===I.GLASS?'shatter':'snap',x,y,2,t===I.GLASS?0:t)}}).exports;
DICE[0]=Math.random()*4294967296|0;
const R=()=>{const a=DICE[0]=DICE[0]+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;}; // dice both sides share
const spot=(k,Type,n)=>new Type(MEMO.buffer,MAP.at[k],n).fill(0),give=(k,a)=>new a.constructor(MEMO.buffer,MAP.at[k],256).set(a);
let rust=true; // the tests switch this off to compare both versions
