/* ---------- semiconductors and electromagnetic pulses ----------
   Silicon with a trace of phosphorus has loose electrons (N), with a trace of boron it has holes (P). Where the two meet, current crosses from P to N and not back.
   A P region between two separate N regions is the base of a transistor: a pulse into it opens the way from N through P to N for a moment. Hot silicon conducts by itself, so then neither works. */
const {NSI,PSI,DEAD,EMPG}=I,SEMI=new Uint8Array(N),GATE=16,LEAK=450;SEMI[NSI]=SEMI[PSI]=1;CD[NSI]=CD[PSI]=1;FED[NSI]=FED[PSI]=1;CD[EMPG]=PART[EMPG]=WP[EMPG]=FED[EMPG]=WP[NSI]=WP[PSI]=1;
let bases=new Map();
// the P region that grain j is part of: its grains, and whether two or more separate N regions touch it
function region(j){let r=bases.get(j);if(r&&tick-r.at<20&&tick>=r.at)return r;r={l:joined(j),at:tick,base:false};const seen=new Set();let n=0;
  for(const c of r.l){const x=c%W,y=c/W|0;for(let d=0;d<4&&n<2;d++){const a=x+DX[d],b=y+DY[d],k=b*W+a;if(a<0||b<0||a>=W||b>=Hh||T[k]!==NSI||seen.has(k))continue;n++;for(const q of joined(k))seen.add(q);}bases.set(c,r);}
  r.base=n>1;return r;}
const leaks=j=>K[j]>LEAK&&R()<(K[j]-LEAK)/300;
// may the pulse at i cross into the silicon at j? Both ways of every junction go through here
function crosses(i,j){const t=T[i],u=T[j];
  if(t===NSI&&u===PSI){if(!(A[j]>0||leaks(j)))return false;}
  else if(u===PSI&&!SEMI[t]){const r=region(j);if(r.base){for(const c of r.l){A[c]=GATE;wake(c);}return false;}}
  enter(j,i);return false;} // each piece of silicon takes a pulse as a whole, like a lamp does
spec('PSI',i=>{if(A[i]){A[i]--;wake(i);}});
spec('EMPG',i=>{if(heatOut(i))return true;if(A[i]){A[i]--;wake(i);}return true;});
// ---- doping: melted silicon takes up what touches it, and a trace is enough for a lot of it
const DOPE=new Uint8Array(N);for(const t of [15,33,51])DOPE[t]=1;for(const t of [5,13,31,49])DOPE[t]=2;
spec('Si',(i,x,y,s)=>{if(s!==2)return;const d=R()*8|0,a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)return;const j=b*W+a,u=T[j];
  if(DOPE[u]){T[i]=DOPE[u]===1?NSI:PSI;A[i]=0;wake(i);if(R()<.02)put(j,0,K[j]);}
  else if(SEMI[u]&&stateOf(u,K[j],j)===2&&R()<.05){T[i]=u;A[i]=0;wake(i);}});
/* ---- an electromagnetic pulse. The field weakens with distance, and a conductor picks up more of it the longer it is. What that voltage reaches at the end of a long wire burns out;
   the same part with nothing attached lives. The field does not get inside closed metal: gaps under about four grains are too small for it. */
const FRAIL=t=>SEMI[t]||t===HSEN||t===PSEN||t===MSEN||t===WIFI||t===DELY;
let emps=[];const emp=(x,y,s)=>{const o=emps.find(q=>Math.abs(q.x-x)+Math.abs(q.y-y)<40);if(o){o.s+=s;}else emps.push({x,y,s});};
const wired=t=>PART[t]||SEMI[t]||METAL[t]||t===I.STEEL||t===I.STAIN;
function empGo(){const l=emps;emps=[];const nc=PW*PH2,shut=new Uint8Array(nc);let any=false;for(let i=0;i<NC;i++){const t=T[i];if(!t)continue;if(FRAIL(t)||t===WIRE)any=true;if((METAL[t]||CD[t]===1&&!PART[t]&&!SEMI[t]&&!NOBLE[t]&&t!==I.C)&&F[i])shut[CI[i]]=1;}
  for(const o of l){heard('crack',o.x,o.y,Math.min(1,o.s/6));flash=Math.min(1,flash+.12);if(!any)continue;
    const open=new Uint8Array(nc),c0=Math.min(PH2-1,Math.max(0,o.y>>2))*PW+Math.min(PW-1,Math.max(0,o.x>>2)),q=[c0];open[c0]=1;while(q.length){const c=q.pop(),a=c%PW;for(const e of [a?c-1:-1,a<PW-1?c+1:-1,c-PW,c+PW])if(e>=0&&e<nc&&!open[e]&&!shut[e]){open[e]=1;q.push(e);}}
    const seen=new Uint8Array(NC),felt=i=>{const c=CI[i];if(open[c])return true;if(!shut[c])return false;const x=i%W,y=i/W|0;for(let d=0;d<4;d++){const a=x+DX[d]*2,b=y+DY[d]*2;if(a>=0&&b>=0&&a<W&&b<Hh&&open[CI[b*W+a]])return true;}return false;};
    for(let s=0;s<NC;s++){const t0=T[s];if(seen[s]||!(FRAIL(t0)||t0===WIRE))continue;const net=[s];seen[s]=1;let x0=W,x1=0,y0=Hh,y1=0,near=1e9,first=-1,wire=-1,best=1e9;
      for(let z=0;z<net.length;z++){const i=net[z],t=T[i],x=i%W,y=i/W|0;if(felt(i)){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;const d=Math.hypot(x-o.x,y-o.y);if(d<near){near=d;first=i;}if(t===WIRE&&d<best){best=d;wire=i;}}
        for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const j=b*W+a,u=T[j];if(seen[j]||!wired(u)||t===WIRE&&!WP[u]&&!FRAIL(u)||u===WIRE&&!WP[t]&&!FRAIL(t))continue;seen[j]=1;net.push(j);}}
      if(first<0)continue;const v=o.s*(Math.max(x1-x0,y1-y0)+1)/Math.max(6,near);if(v<.25)continue;
      if(v>1){for(const i of net)if(FRAIL(T[i])){const k=K[i]+160;put(i,DEAD,k);F[i]=1;C[i]=0;}}
      if(wire>=0&&T[wire]===WIRE&&!C[wire])C[wire]=4;} // even a weak one sends a pulse down the wire. Not into bare metal: that would let it split the water in a boiler
  }}
function empFire(l){let x=0,y=0;for(const c of l){x+=c%W;y+=c/W|0;}emp(x/l.length|0,y/l.length|0,l.length/40);}
