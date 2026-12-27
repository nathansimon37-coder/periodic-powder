/* ---------- wires, switches, delays, Wi-Fi, sensors, electromagnets ----------
   Current is made of pulses: a grain that carries one passes it to its neighbours and then rests for three ticks, so a pulse only runs forward.
   Insulated wire passes pulses to other parts only. Anything bare (metal, water, gas, a fuse) needs a contact at the end of the wire. */
const {WIRE,TERM,SWCH,DELY,WIFI,HSEN,PSEN,MSEN,EMAG,LAMP}=I,PART=new Uint8Array(N),WP=new Uint8Array(N);
for(let t=WIRE;t<=LAMP;t++)PART[t]=WP[t]=1;WP[MAGN]=1;const FED=PART.slice();FED[MAGN]=FED[I.PUMP]=FED[I.RODD]=1;CD[I.PUMP]=CD[I.RODD]=PART[I.PUMP]=WP[I.PUMP]=WP[I.RODD]=WP[I.TURB]=1;for(const t of [WIRE,TERM,SWCH,DELY,WIFI,EMAG,LAMP])CD[t]=1;
FERRO[EMAG]=.9;CURIE[EMAG]=1040;
// what a freshly placed part is set to. Sensors: above when positive, below when negative
const SET={[DELY]:30,[WIFI]:1,[HSEN]:373,[PSEN]:200,[MSEN]:WATER};
const setPart=i=>{const t=T[i];if(t===WIFI)A[i]=SET[t];else if(SET[t]!==undefined)L[i]=SET[t];};
const partText=(t,l,a)=>t===SWCH?(l>0?'on':'off'):t===DELY?`${((l||30)/60).toFixed(2).replace(/0$/,'')} s`:t===WIFI?`channel ${a||1}`:t===HSEN?`${l<0?'below':'above'} ${cel(abs(l||373))}`:t===PSEN?`${l<0?'below':'above'} ${abs(l||200)/100} atm`:t===MSEN?`${l<0?'no ':''}${(M[abs(l)]||M[WATER]).name.toLowerCase()}`:t===I.PUMP?`${a?'running':'no current'}, pumps ${PNAME[l&3]}`:t===HBLK?`holds ${cel(l||SET[HBLK])}`:t===I.SHGN?`reaches ${shR(l)} cells, ${Math.round(shE(l)/FULL*100)}% charged`:t===PTCT||t===NTCT?`lets through ${t===PTCT?'below':'above'} ${cel(l||373)}`:t===TESC?(a?'on':'off'):t===HSW?'off':t===HSWO?'on':t===LAMP||t===EMAG?(a?'on':'off'):'';
const joined=(s,cap=20000)=>{const t=T[s],l=[s],seen=new Set(l);for(let q=0;q<l.length&&q<cap;q++){const x=l[q]%W,y=l[q]/W|0;for(let d=0;d<4;d++){const a=x+DX[d],b=y+DY[d],j=b*W+a;if(a<0||b<0||a>=W||b>=Hh||T[j]!==t||seen.has(j))continue;seen.add(j);l.push(j);}}return l;};
function flip(i){if(i>=0&&i<NC&&(T[i]===I.HSW||T[i]===I.HSWO)){const open=T[i]===I.HSW;hswSet(joined(i),open,open?1:0);return true;}if(i>=0&&i<NC&&T[i]===I.PUMP)return turnPump(i);if(i<0||i>=NC||T[i]!==SWCH)return false;const on=L[i]>0?0:1;for(const j of joined(i)){L[j]=on;wake(j);}return true;}
/* A delay, switch, lamp or electromagnet works as one piece: it takes a pulse in on one side and hands it out, at once or later, to everything else that touches it.
   Passing it on grain by grain would let a pulse chase its own tail round a big piece for ever. */
let waits=new Map();
function enter(j,i){const t=T[j],l=joined(j);let key=j;for(const c of l)if(c<key)key=c;let w=waits.get(key);if(!w||w.t!==t)waits.set(key,w={t,q:[],out:null,when:-99});if(w.out&&tick-w.when<7&&w.out.has(i))return;if(tick-w.took<7)return;w.took=tick;
  const rim=new Set(),base=t===PSI&&region(j).base; /* nothing comes back out of a base */for(const c of l){const x=c%W,y=c/W|0;for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d],k=b*W+a;if(a>=0&&b>=0&&a<W&&b<Hh&&T[k]!==t&&CD[T[k]]&&(t!==I.PUMP||WP[T[k]])&&(!base||SEMI[T[k]]))rim.add(k);}}
  const src=[i];rim.delete(i);for(let q=0;q<src.length;q++){const x=src[q]%W,y=src[q]/W|0;for(let d=0;d<8;d++){const a=x+DX[d],k=(y+DY[d])*W+a;if(a>=0&&a<W&&rim.delete(k))src.push(k);}} // the wire it came from gets nothing back
  w.q.push({from:tick,at:t===DELY?tick+Math.max(1,abs(L[j])||30):tick,out:rim});if(t===HBLK||PAD[t])for(const c of l)A[c]=20;if(t===HSW||t===HSWO)for(const c of l){T[c]=HSWO;A[c]=20;wake(c);warm(c);}if(t===EMPG){for(const c of l){A[c]=120;wake(c);}empFire(l);}if(t===LAMP||t===EMAG||t===MAGN||t===I.PUMP)for(const c of l){A[c]=t===I.PUMP?40:14;wake(c);}}
function release(next){for(const [key,w] of waits){while(w.q.length&&w.q[0].at<=tick){const o=w.q.shift();if(T[key]!==w.t)continue;w.out=o.out;w.when=tick;for(const k of o.out)if(!C[k]&&CD[T[k]]&&(!FED[T[k]]||feed(key,k)))next.push(k);}if(!w.q.length&&(T[key]!==w.t||tick-w.when>60))waits.delete(key);}}
// may the pulse at i go into the part at j?
function feed(i,j){const u=T[j];if(SEMI[u])return crosses(i,j);if(u===EMPG&&A[j])return false;if(u===WIRE)return!!(WP[T[i]]||T[i]===I.BATT);if(u===SWCH&&!(L[j]>0))return false;if(u===I.RODD){if(FED[T[i]])scram=true;return false;} // a pulse into a rod drive is an emergency stop
  if(u===PTCT||u===NTCT)return thermOpen(j);if(u===DELY||u===SWCH||u===LAMP||u===EMAG||u===MAGN||u===I.PUMP||u===EMPG||u===HSW||u===HSWO||u===HBLK||PAD[u]){enter(j,i);return false;}return u!==HSEN&&u!==PSEN&&u!==MSEN;}
let calls=new Set();
function called(next){if(!calls.size)return;for(let i=0;i<NC;i++)if(T[i]===WIFI&&!C[i]&&calls.has(A[i]||1))next.push(i);calls.clear();}
const heatOut=i=>{if(K[i]>1360){put(i,29,K[i]);return true;}return false;}; // the plastic is long gone, the copper melts
for(const k of ['WIRE','TERM','SWCH','DELY','WIFI'])spec(k,i=>{heatOut(i);return true;});
for(const k of ['EMAG','LAMP'])spec(k,i=>{if(heatOut(i))return true;if(A[i]){A[i]--;wake(i);if(T[i]===EMAG)magCells++;}return true;});
// a sensor works as one piece, whatever its size: its first grain asks all the others, then all of them send
const sense=(k,test,any)=>spec(k,(i,x,y)=>{const t=T[i];if(k!=='HSEN'&&heatOut(i))return true;if(x&&T[i-1]===t||y&&T[i-W]===t||A[i]&&((tick&255)-A[i]&255)<10)return true;const l=joined(i,2000);for(const c of l)if(c<i)return true;
  const v=L[i];let yes=!any(v);for(const c of l)if(test(c,c%W,c/W|0,v)!==yes){yes=!yes;break;}if(!yes)return true;
  A[i]=tick&255||1;for(const c of l){const x=c%W,y=c/W|0;for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d],j=b*W+a;if(a>=0&&b>=0&&a<W&&b<Hh&&CD[T[j]]&&!C[j]&&(!FED[T[j]]||feed(c,j)))C[j]=4;}}return true;});
sense('HSEN',(i,x,y,v)=>{const l=v||373;let hi=K[i],lo=hi;for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d],j=b*W+a;if(a<0||b<0||a>=W||b>=Hh||PART[T[j]])continue;if(K[j]>hi)hi=K[j];if(K[j]<lo)lo=K[j];}return l>0?hi>=l:lo<=-l;},()=>true);
sense('PSEN',(i,x,y,w)=>{const l=(w||200)/100,a=x>>2,b=y>>2;let v=null;for(let r=0;r<4&&v===null;r++)for(let q=-r;q<=r;q++)for(let p=-r;p<=r;p++){const g=a+p,h=b+q;if(Math.max(abs(p),abs(q))!==r||g<0||h<0||g>=PW||h>=PH2||BLK[h*PW+g])continue;const w=PT[h*PW+g];if(v===null||(l>0?w>v:w<v))v=w;}return v!==null&&(l>0?v>=l:v<=-l);},()=>true);
sense('MSEN',(i,x,y,v)=>{const l=v||WATER,u=abs(l);for(let b=Math.max(0,y-2);b<=Math.min(Hh-1,y+2);b++)for(let a=Math.max(0,x-2);a<=Math.min(W-1,x+2);a++)if(T[b*W+a]===u)return l>0;return l<0;},v=>v>=0);
