/* ---------- heat control: heat switch, heater block, refrigerant ---------- */
const {HSW,HSWO,HBLK,REFR}=I;for(const t of [HSW,HSWO,HBLK])CD[t]=PART[t]=WP[t]=FED[t]=1;CO[HSW]=0;CO[HSWO]=CO[HBLK]=1.3;SET[HBLK]=1473;HARD[HBLK]=1;
// a heat switch is one material while it lets heat through and another while it does not, so the flow of heat itself needs no exception for it
const hswSet=(l,open,hold)=>{for(const c of l){T[c]=open?HSWO:HSW;L[c]=hold;if(!open)A[c]=0;wake(c);warm(c);}};
spec('HSW',i=>!heatOut(i)||true);
spec('HSWO',i=>{if(heatOut(i))return true;if(L[i]>0)return true;wake(i);if(A[i])A[i]--;else{T[i]=HSW;warm(i);}return true;});
// a heater block: with a wire on it, it works only while pulses come in
let hwired=new Map();const onWire=i=>{let r=hwired.get(i);if(r&&tick-r.at<10&&tick>=r.at)return r.on;r={at:tick,on:false};const l=joined(i);for(const c of l){const x=c%W,y=c/W|0;for(let d=0;d<4;d++){const a=x+DX[d],b=y+DY[d];if(a>=0&&b>=0&&a<W&&b<Hh&&(T[b*W+a]===WIRE||T[b*W+a]===TERM))r.on=true;}hwired.set(c,r);}return r.on;};
spec('HBLK',(i,x,y)=>{if(A[i])A[i]--;wake(i);if(!A[i]&&onWire(i))return true;const v=L[i]||SET[HBLK];if(abs(K[i]-v)>.5){K[i]=v;warm(i);}return true;});
/* Refrigerant, the real R-134a. Its boiling point follows the pressure, and turning to gas takes a lot of heat. When the pressure drops, that heat can only come out of the refrigerant itself, so it gets cold; squeeze it back to a liquid and the heat comes out again.
   L keeps the boiling point the grain had, so that when that moves, the energy in it stays the same. The gas alone cools a little as it spreads, too */
LV[REFR]=Math.min(250,LV[REFR]*4);
const enth=(k,b)=>{const z=WB[REFR];return HCV[REFR]*k+LV[REFR]*Math.max(0,Math.min(2*z,k-b+z));},unenth=(h,b)=>{const q=HCV[REFR],v=LV[REFR],z=WB[REFR],h0=q*(b-z),h1=(q+v)*2*z+h0;return h<=h0?h/q:h>=h1?(h-v*2*z)/q:b-z+(h-h0)/(q+v);};
spec('REFR',i=>{const b=boilAt(REFR,LP[CI[i]]),o=L[i];if(!o){L[i]=b;return;}if(abs(b-o)<.3)return;K[i]=Math.max(20,unenth(enth(K[i],o),b)*(stateOf(REFR,K[i],i)===3?1+(b-o)/b*.15:1));L[i]=b;wake(i);warm(i);});
/* Gas from a cloner under a liquid lifts the liquid above it by one grain, which is what a bubble does */
function bubble(n,t,k){const up=grav>=0?-W:W;if(F[n]||stateOf(T[n],K[n],n)!==2)return false;let j=n,h=0;while(h++<400){j+=up;if(j<0||j>=NC)return false;if(!T[j])break;if(F[j]||PH[T[j]]===1)return false;const s=stateOf(T[j],K[j],j);if(s===3&&PH[T[j]]===3||s===3)return false;}
  if(T[j])return false;for(let q=j;q!==n;q-=up){swap(q,q-up);wake(q);}put(n,t,k);wake(n);warm(n);return true;}
// a hot thing of one even temperature has nothing to conduct, but its surface still shines and so cools
function shine(){const s=tick&31;for(let y=s;y<Hh;y+=32)for(let i=y*W,e=i+W;i<e;i++){if(K[i]<700||!T[i])continue;const c=CT[CI[i]];if(HA[c]>2)continue;if(i>e-W&&seeThru(i-1)||i<e-1&&seeThru(i+1)||y&&seeThru(i-W)||y<Hh-1&&seeThru(i+W))HA[c]=10;}}
