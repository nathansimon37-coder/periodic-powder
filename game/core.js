/* ---------- the core: the heavy sums are written in Rust (rust/), compiled to WebAssembly and share their memory with this page. MAP says where each array lives. ---------- */
const MAP=__MAP__,CORE_B64='__WASM__';
/* More cores: helpers can only work on the same memory if the program allows it, which our own program does and a web page opened from disk does not. Without it the game runs on one core and comes out exactly the same. */
const SHARE=typeof SharedArrayBuffer!=='undefined'&&(navigator.hardwareConcurrency||1)>1,CORE_BIN=Uint8Array.from(atob(CORE_B64),c=>c.charCodeAt(0));
if(SHARE){ // the core asks for ordinary memory; one mark in its list of imports makes that shared memory
  let i=-1;for(let q=0;q<4000&&i<0;q++)if(CORE_BIN[q]===6&&String.fromCharCode(...CORE_BIN.subarray(q+1,q+7))==='memory'&&CORE_BIN[q+7]===2&&CORE_BIN[q+8]===1)i=q+8;if(i<0)throw Error('no memory import');CORE_BIN[i]=3;}
const CORE_MOD=new WebAssembly.Module(CORE_BIN),MEMO=new WebAssembly.Memory({initial:MAP.pages,maximum:MAP.pages,shared:SHARE}),NUM=new Float64Array(MEMO.buffer,3<<20,256),DICE=new Int32Array(MEMO.buffer,(3<<20)+2048,1);
const RS=new WebAssembly.Instance(CORE_MOD,{env:{memory:MEMO},m:{sin:Math.sin,dye:q=>dye(q),cloth:t=>cloth(t),log:Math.log,exp:Math.exp,pow:Math.pow,log10:Math.log10,
  own:(i,x,y,z)=>{LZ=z;update(i,x,y);},react:(i,n,z)=>{LZ=z;return react(i,n,RX[T[i]<<9|T[n]],true)?1:0;},
  knock:(j,v,den,vert)=>{const b=bod.get(B[j]);if(b)shove(b,j,v,den,vert);},tally:(k,x,y,v)=>tally(['water','rain','tink','sand'][k],x,y,v),snap:(t,x,y)=>heard(t===I.GLASS?'shatter':'snap',x,y,2,t===I.GLASS?0:t)}}).exports;
DICE[0]=Math.random()*4294967296|0;
const R=()=>{const a=DICE[0]=DICE[0]+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;}; // dice both sides share
const spot=(k,Type,n)=>new Type(MEMO.buffer,MAP.at[k],n).fill(0),give=(k,a)=>new a.constructor(MEMO.buffer,MAP.at[k],N).set(a);
let rust=true; // the tests switch this off to compare both versions
// a picture in the shared memory: the browser only takes one from memory of its own, so there it goes through a copy
const sheet=(k,w,h)=>{const data=spot(k,Uint8ClampedArray,w*h*4);return SHARE?{data,own:new ImageData(w,h)}:new ImageData(data,w,h);},hang=(c,m,...part)=>{if(m.own)m.own.data.set(m.data);c.putImageData(m.own||m,0,0,...part);};
/* The helpers. They sleep until liquid() is about to work something out, take strips of the lake off its hands (rust/par.rs), and go back to sleep */
const PARC=new Int32Array(MEMO.buffer,(3<<20)+8192,128);let helpers=[],hired=0,helpMod=null;
// starting a core also lays out its constants and clears its scratch space. That has been done, and doing it again in the middle of a step would wipe what the game is working with, so the helpers get a copy without those parts (8 start, 11 data, 12 data count)
function bareCore(){const b=CORE_BIN,out=[b.subarray(0,8)];for(let i=8;i<b.length;){const from=i,k=b[i++];let n=0,s=0,c;do{c=b[i++];n|=(c&127)<<s;s+=7;}while(c>127);i+=n;if(k!==8&&k!==11&&k!==12)out.push(b.subarray(from,i));}
  const r=new Uint8Array(out.reduce((a,x)=>a+x.length,0));let at=0;for(const x of out){r.set(x,at);at+=x.length;}return new WebAssembly.Module(r);}
function hire(n){for(const w of helpers)w.terminate();helpers=[];Atomics.store(PARC,48,0);Atomics.store(PARC,0,0);if(!SHARE||n<1)return;
  const src=`onmessage=e=>{const {mod,mem,at,id}=e.data,no=()=>0,m={sin:Math.sin,log:Math.log,exp:Math.exp,pow:Math.pow,log10:Math.log10};for(const q of WebAssembly.Module.imports(mod))if(q.module==='m'&&!m[q.name])m[q.name]=no;
    const x=new WebAssembly.Instance(mod,{env:{memory:mem},m}).exports,c=new Int32Array(mem.buffer,at,64);x.__stack_pointer.value=(3<<20)+(5+id)*65536;Atomics.add(c,48,1);for(;;){Atomics.wait(c,0,0);x.help();}}`;
  try{if(!helpMod)helpMod=bareCore();const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));for(let id=0;id<n;id++){const w=new Worker(url);w.onerror=e=>{console.log('helper',e.message);};w.postMessage({mod:helpMod,mem:MEMO,at:PARC.byteOffset,id:hired++%10});helpers.push(w);}setTimeout(()=>URL.revokeObjectURL(url),20000);}catch(e){console.log('no helpers',e.message);}}
/* Helpers only pay off while the computer has cores to spare: with something else keeping those busy, everybody waits for the slowest. So the game times itself, by the round of the pressure sums, once in a while without them. As long as they do not help they stay asleep */
const crew={alone:0,with:0,rest:0,n:0,on:0,force:null};
function together(f){let wet=0;for(let t=0;t<NT;t++)if(LQ[t])wet++;const ready=helpers.length&&PARC[48]>0&&wet>30;let go=ready&&(crew.force??(crew.rest>0?false:!!crew.alone&&crew.n%240!==0));if(crew.rest>0)crew.rest--;crew.n++;
  crew.on=go?1:0;PARC[80]=crew.on||(crew.force===-1?-1:0);const t0=performance.now();if(go){Atomics.store(PARC,0,1);Atomics.notify(PARC,0);}try{f();}finally{if(go)Atomics.store(PARC,0,0);}
  if(!ready)return;const c=(performance.now()-t0)/(NUM[114]+4)/wet;if(go){crew.with=crew.with?crew.with*.8+c*.2:c;if(crew.with>crew.alone*.95&&crew.force===null){crew.rest=240;crew.with=0;}}else crew.alone=crew.alone?crew.alone*.5+c*.5:c;}
hire(Math.min(3,(navigator.hardwareConcurrency||1)-1));
