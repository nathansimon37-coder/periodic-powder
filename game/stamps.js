/* ---------- stamps: copy any part of the world, turn it, put it down again, keep it ---------- */
const STAMPMAX=24;let stampNow=null,stampAir=false,stamps=[];
try{stamps=(JSON.parse(localStorage.getItem('pp-stamps'))||[]).filter(s=>s&&s.w&&s.h&&s.T);}catch{}
const stampKeep=()=>{try{localStorage.setItem('pp-stamps',JSON.stringify(stamps));return true;}catch{return false;}};
Object.assign(TOOLS,{copy:['Copy','Drag a box around anything in the world. What is inside sticks to the mouse, and every click puts one down.'],cut:['Cut','Like Copy, but takes the original away.'],stamp:['Paste','Click to put down what you copied. R turns it, X mirrors it.']});
// the picture that follows the mouse
function stampPic(s){const c=document.createElement('canvas');c.width=s.w;c.height=s.h;const g=c.getContext('2d'),im=g.createImageData(s.w,s.h);for(let i=0;i<s.w*s.h;i++)if(s.T[i]){const q=colOf(s.T[i],s.A[i]),gas=stateOf(s.T[i],s.K[i])===3;im.data[i*4]=q[0];im.data[i*4+1]=q[1];im.data[i*4+2]=q[2];im.data[i*4+3]=gas?90:255;}g.putImageData(im,0,0);s.pv=c;return s;}
function stampTake(x0,y0,x1,y1,cut){if(x0>x1)[x0,x1]=[x1,x0];if(y0>y1)[y0,y1]=[y1,y0];x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(W-1,x1);y1=Math.min(Hh-1,y1);const w=x1-x0+1,h=y1-y0+1;if(w<2&&h<2)return null;const n=w*h,s={w,h,T:new Uint16Array(n),K:new Float32Array(n),L:new Float32Array(n),C:new Uint8Array(n),F:new Uint8Array(n),A:new Uint16Array(n),B:new Uint16Array(n),folk:[]};let any=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y0+y)*W+x0+x,j=y*w+x;s.K[j]=K[i];if(!T[i])continue;any++;s.T[j]=T[i];s.L[j]=L[i];s.C[j]=C[i];s.F[j]=F[i];s.A[j]=A[i];if(F[i]===2)s.B[j]=B[i];}
  s.folk=folkCopy(folk.filter(p=>p.x>=x0&&p.x<=x1&&p.y-8>=y0-2&&p.y<=y1+1)).map(p=>{p.x-=x0;p.y-=y0;if(p.rag)for(const q of p.rag){q[0]-=x0;q[1]-=y0;}return p;});if(!any&&!s.folk.length)return null;
  if(cut){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(T[i])put(i,0,airK());F[i]=0;}const gone=new Set(s.folk.map(p=>p.id));folk=folk.filter(p=>!gone.has(p.id));}
  return stampPic(s);}
// turned a quarter to the right, or mirrored left to right
function stampTurn(s,mirror){const {w,h}=s,W2=mirror?w:h,H2=mirror?h:w,o={...s,w:W2,h:H2,folk:folkCopy(s.folk)},to=(x,y)=>mirror?y*w+w-1-x:x*h+h-1-y;for(const k of 'TKLCFAB'){const a=s[k],b=o[k]=new a.constructor(a.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++)b[to(x,y)]=a[y*w+x];}
  for(let i=0;i<o.T.length;i++)if(o.T[i]===LASR){const p=o.L[i]-o.L[i]%1000,a=o.L[i]%1000;o.L[i]=p+(mirror?(1080-a)%720:(a+180)%720);}else if(o.T[i]===I.PUMP){const d=o.L[i]&3;o.L[i]=mirror?d&1?d:2-d:d+1&3;} // a pump keeps pumping the same way through the thing it is part of
  for(const p of o.folk){const x=p.x,y=p.y;if(mirror){p.x=w-1-x;p.f=-p.f;}else{p.x=h-1-(y-4);p.y=x+4;}p.rag=null;}
  return stampPic(o);}
const stampAt=()=>({x:mouse.x-(stampNow.w>>1),y:mouse.y-(stampNow.h>>1)});
function stampPut(s,x0,y0){const ids=new Map();
  for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const X=x0+x,Y=y0+y,j=y*s.w+x,t=s.T[j];if(X<0||Y<0||X>=W||Y>=Hh||!t&&!stampAir)continue;const i=Y*W+X;F[i]=0;B[i]=0;put(i,0,s.K[j]);if(!t)continue;
    put(i,t,s.K[j]);L[i]=s.L[j];C[i]=s.C[j];A[i]=s.A[j];F[i]=s.F[j];if(s.F[j]===2){let id=ids.get(s.B[j]);if(!id)ids.set(s.B[j],id=freshB());B[i]=id;}else B[i]=0;}
  let left=0;for(const p of folkCopy(s.folk)){if(folk.length>=FOLKMAX){left++;continue;}p.id=++folkNo;p.x+=x0;p.y+=y0;if(p.x<2||p.x>W-3||p.y<9||p.y>=Hh)continue;if(p.rag)for(const q of p.rag){q[0]+=x0;q[1]+=y0;}p.away=0;folk.push(p);}
  if(left)say(`${FOLKMAX} people is the most the game can handle`);}
/* Another size. Each grain of the smaller one stands for a square of the big one and takes the material there is most of. Solids count for more than space and wires for more than solids,
   just enough that a wall or a wire one grain thick stays whole. People and animals keep their size */
function stampSized(s,f){if(f===1)return s;const w=Math.max(1,Math.round(s.w*f)),h=Math.max(1,Math.round(s.h*f)),n=w*h,o={...s,w,h,folk:folkCopy(s.folk)};for(const k of 'TKLCFAB')o[k]=new s[k].constructor(n);const gx=s.w/w,gy=s.h/h,cnt=new Map();
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){cnt.clear();const x0=x*gx+1e-6|0,y0=y*gy+1e-6|0,x1=Math.max(x0+1,Math.min(s.w,(x+1)*gx+1e-6|0)),y1=Math.max(y0+1,Math.min(s.h,(y+1)*gy+1e-6|0)),b=Math.max(x1-x0,y1-y0),mx=(x+.5)*gx-.5,my=(y+.5)*gy-.5;
    for(let v=y0;v<y1;v++)for(let u=x0;u<x1;u++){const j=v*s.w+u,t=s.T[j],key=t*3+s.F[j],d=(u-mx)**2+(v-my)**2;let c=cnt.get(key);if(!c)cnt.set(key,c={m:0,j,d});c.m+=!t?1:PART[t]||t===FUSE||t===DCORD||t===I.WICK?b*b:s.F[j]?b*1.05:1;if(d<c.d){c.d=d;c.j=j;}}
    let top=null;for(const c of cnt.values())if(!top||c.m>top.m)top=c;for(const k of 'TKLCFAB')o[k][y*w+x]=s[k][top.j];}
  for(const p of o.folk){p.x*=w/s.w;p.y=(p.y+4)*h/s.h-4;p.rag=null;}return stampPic(o);}
let stampBase=null,stampF=1;const stampSize=f=>{if(!stampBase)return;stampF=Math.max(.1,Math.min(2,f));stampNow=stampSized(stampBase,stampF);stampBar();};
function stampHold(s){stampBase=s;stampF=1;stampNow=s;tool='stamp';hover=null;stampBar();info();marks();}
function stampGrab(x0,y0,x1,y1){const s=stampTake(x0,y0,x1,y1,tool==='cut');if(!s){undo.pop();say('Nothing in that box');return;}if(tool==='copy')undo.pop();stampHold(s);say(`${tool==='cut'?'Cut':'Copied'}. Click to put it down`);}
/* what is kept: squeezed like a saved world, with the recipes of the player's own materials in it */
function stampPack(s,n){const N0=s.w*s.h,sq=f=>squeeze(f,N0),U={};for(const a of [s.T,s.A])for(const t of a)if(isMade(t)&&!U[t]&&M[t])U[t]=M[t].def;const ids=new Map([[0,0]]);
  return {n,w:s.w,h:s.h,U,T:sq(i=>s.T[i]),F:sq(i=>s.F[i]),A:sq(i=>s.A[i]),C:sq(i=>s.C[i]),K:sq(i=>zig(Math.round((s.K[i]-293)/2))),L:sq(i=>zig(Math.round(s.L[i]))),B:sq(i=>{let q=ids.get(s.B[i]);if(q===undefined)ids.set(s.B[i],q=ids.size);return q;}),folk:folkCopy(s.folk).map(p=>{for(const k in p)if(typeof p[k]==='number')p[k]=Math.round(p[k]*100)/100;return p;})};}
function stampOpen(d){const n=d.w*d.h;if(!(n>0&&n<=2e6))throw 0;const to=mapMade(d.U),g=(k,C2,f)=>C2.from(swell(d[k],n),f),s={w:d.w,h:d.h,T:g('T',Uint16Array,t=>M[to[t]]?to[t]:0),A:g('A',Uint16Array,t=>to[t]||0),F:g('F',Uint8Array,v=>v>2?0:v),C:g('C',Uint8Array),K:g('K',Float32Array,v=>Math.max(1,zag(v)*2+293)),L:g('L',Float32Array,zag),B:g('B',Uint16Array),folk:Array.isArray(d.folk)?folkCopy(d.folk):[]};
  for(let i=0;i<n;i++)if(s.T[i]===MSEN&&isMade(abs(s.L[i])))s.L[i]=Math.sign(s.L[i])*(to[abs(s.L[i])]||WATER);return stampPic(s);}
function stampSave(){if(!stampNow)return;if(stamps.length>=STAMPMAX){say(`${STAMPMAX} stamps are kept at most. Delete one first`);return;}const have=new Set(stamps.map(s=>s.n));let n=($('stname').value.trim()||'Stamp').slice(0,28),b=n,q=2;while(have.has(b))b=`${n} ${q++}`;stamps.unshift(stampPack(stampNow,b));if(!stampKeep()){stamps.shift();stampKeep();say('No room left on this device. Delete a stamp, or save this one as a file');return;}$('stname').value='';say(`${b} is kept under Builds`);}
function stampFile(){if(!stampNow)return;const n=$('stname').value.trim()||'Stamp',u=URL.createObjectURL(new Blob([JSON.stringify({pp:1,...stampPack(stampNow,n)})],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=n.replace(/[^\w -]/g,'')+'.ppstamp';a.click();setTimeout(()=>URL.revokeObjectURL(u),9000);}
async function stampRead(f){try{if(f.size>2e7)throw 0;const d=JSON.parse(await f.text());if(d.pp!==1)throw 0;$('stname').value=String(d.n||'').slice(0,28);openTray('');stampHold(stampOpen(d));}catch{say('That file is not a stamp');}}
// the small bar that is there while something sticks to the mouse
function stampBar(){const on=tool==='stamp'&&!!stampNow||tool==='copy'||tool==='cut';$('stbar').hidden=!on;$('stdo').hidden=tool!=='stamp';$('sthint').textContent=tool==='stamp'?'Click to put it down':'Drag a box around what you want';$('stair').setAttribute('aria-pressed',stampAir);if(stampNow){$('stsize').value=Math.round(stampF*100);$('stsizev').textContent=`${Math.round(stampF*100)}%, ${stampNow.w} by ${stampNow.h}`;}}
const stampStop=()=>{tool='';info();marks();stampBar();};
const stampSpin=m=>{if(stampBase){stampBase=stampTurn(stampBase,m);stampSize(stampF);}};$('stsize').oninput=e=>stampSize(e.target.value/100);
$('stturn').onclick=()=>stampSpin(false);$('stmir').onclick=()=>stampSpin(true);$('stair').onclick=()=>{stampAir=!stampAir;stampBar();};$('stkeep').onclick=stampSave;$('stfile').onclick=stampFile;$('stdone').onclick=stampStop;$('stname').onkeydown=e=>{if(e.key==='Enter')stampSave();};
$('stopen').onclick=()=>$('stin').click();$('stin').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)stampRead(f);};
const stampTool=k=>{if(goal)return;if(k==='stamp'&&!stampNow){say('Copy something first');return;}openTray('');tool=k;hover=null;info();marks();stampBar();};
for(const k of ['copy','cut','stamp'])$('st'+k).onclick=()=>stampTool(k);
// the shelf with kept stamps, on top of the ready-made builds
function stampShelf(p){const h=document.createElement('h3');h.textContent='Your stamps';p.append(h);if(!stamps.length){const e=document.createElement('p');e.textContent='None yet. Copy a part of the world, then press Keep.';p.append(e);}
  else{const d=document.createElement('div');d.className='list';for(const s of stamps){const b=document.createElement('button'),x=document.createElement('button'),box2=document.createElement('div'),c=document.createElement('canvas');let o=null;try{o=stampOpen(s);}catch{}c.className='pv';if(o){c.width=o.w;c.height=o.h;c.getContext('2d').drawImage(o.pv,0,0);}
      b.append(c,s.n);b.dataset.s=s.n;peekOn(b,{name:s.n,tip:`A stamp you kept, ${s.w} by ${s.h} pixels.`,icon:'▣'});b.onclick=()=>{if(!o){say('This stamp cannot be read');return;}openTray('');stampHold(o);};
      x.className='stx';x.textContent='×';x.title='Delete';x.setAttribute('aria-label','Delete '+s.n);x.onclick=()=>{if(x.dataset.sure){stamps=stamps.filter(q=>q!==s);stampKeep();palette();}else{x.dataset.sure=1;x.textContent='Delete?';}};box2.className='stbox';box2.append(b,x);d.append(box2);}p.append(d);}
  const g=document.createElement('h3');g.textContent='Ready-made';p.append(g);}
