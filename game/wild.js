// made-up explosives. None of them stands for a real one: each only sets speeds, temperatures, pressure or current, and the rest of the physics does what it does with those
const WILD=[];for(const [k,at,r,fn] of [['THUMP',600,11,thump],['RIME',500,11,rime],['VOIDT',700,13,hollow],['STORM',450,9,boltBurst]]){const t=I[k];EX[t]=[at,r];RUNS[t]=55;WILD[t]=fn;}
// everything that went off in one run, patch by patch: a bigger charge reaches further by the square root of its size, like the other explosives
function wild(run,t){const at=new Map(),r0=EX[t][1];for(const c of run){if(T[c]!==t)continue;const x=c%W,y=c/W|0,q=(y>>5)*4096+(x>>5),o=at.get(q)||[0,0,0,[]];o[0]++;o[1]+=x;o[2]+=y;o[3].push(c);at.set(q,o);put(c,0);}
  for(const [q,[n,x,y,l]] of at){const X=Math.round(x/n),Y=Math.round(y/n);booms=0;WILD[t](X,Y,Math.min(85,Math.max(r0*.7,r0*.42*Math.sqrt(n))),n,l,q);}}
// all push and no fire
function thump(x,y,r,n,l,q){const e=7*n,o=lit.get(q);if(o){o[0]+=e;o[1]+=e*x;o[2]+=e*y;o[3]+=e;}else lit.set(q,[e,e*x,e*y,e]);boom(y*W+x,r,0);}
// rays out from a point that do something to each cell until a wall has used them up. fn gets the cell and what is left, from 1 down to 0
function rays(x,y,r,fn){const n=Math.ceil(r*6.5);for(let a=0;a<n;a++){const g=(a+R())/n*6.283,dx=Math.cos(g),dy=Math.sin(g);let e=r,X=x+.5,Y=y+.5;while(e>0){X+=dx;Y+=dy;if(X<0||Y<0||X>=W||Y>=Hh)break;const j=(Y|0)*W+(X|0),t=T[j];if(HARD[t]||t===VIB)break;fn(j,e/r);e-=t?F[j]?1.6:1.1:1;}}}
// takes heat out of all it reaches. The push is weak
function rime(x,y,r){boom(y*W+x,r*.3,0);const done=new Set();rays(x,y,r*1.15,(j,q)=>{if(done.has(j)||EX[T[j]])return;done.add(j);K[j]+=(22-K[j])*Math.min(.97,q*1.5);wake(j);warm(j);});}
// the air at the center is gone: what is loose is dragged in, and the air rushing back does the rest
function hollow(x,y,r){heard('boom',x,y,r,true);rings.push({x,y,r:r*.8,l:1,cold:1});shake=Math.min(9,shake+r/6);if(folk.length)fright(x,y,r);const done=new Set(),h=Math.max(1,r*.4/4|0),px=x>>2,py=y>>2;
  if(AIRM)for(let b=-h;b<=h;b++)for(let a=-h;a<=h;a++){const p=px+a,q=py+b,c=q*PW+p;if(a*a+b*b<=h*h&&p>=0&&q>=0&&p<PW&&q<PH2&&!BLK[c])AP[c]-=Math.min(90,4+r*1.2);}
  rays(x,y,r*1.6,(j,q)=>{if(done.has(j))return;done.add(j);const t=T[j];if(!t)return;const a=x-j%W,b=y-(j/W|0),d=Math.hypot(a,b)||1,v=7*q;wake(j);
    if(F[j]===1&&!FIX[t]&&q>.55&&R()<tough(t))F[j]=0;
    if(F[j]===2){const o=bod.get(B[j]);if(o&&!o.net){const f=v*1.6*Math.min(1,d/6);o.vx+=a/d*f/o.m;o.vy+=b/d*f/o.m;const s=Math.hypot(o.vx,o.vy);if(s>7){o.vx*=7/s;o.vy*=7/s;}o.still=0;o.nap=false;}return;}
    if(F[j]||d<3)return;VX[j]+=a/d*Math.min(v,d*.35);VY[j]+=b/d*Math.min(v,d*.35);});}
// lightning every way at once. Bolts lean toward metal close by, and what they hit gets the same jolt as from a storm
function boltBurst(x,y,r,n){boom(y*W+x,r*.15,2200);heard('thunder',x,y,1);flash=Math.min(1,flash+.3);const many=Math.min(16,4+Math.sqrt(n)|0);
  for(let m=0;m<many;m++){const g=(m+R()*.8)/many*6.283,far=r*(2.2+R()*1.6);let dx=Math.cos(g),dy=Math.sin(g),a=x+.5,b=y+.5,tx=0,ty=0,best=far;
    for(let q=0;q<40;q++){const u=g+(R()-.5)*1.2,d=R()*far,X=x+Math.cos(u)*d|0,Y=y+Math.sin(u)*d|0;if(X>=0&&Y>=0&&X<W&&Y<Hh&&CD[T[Y*W+X]]===1&&d<best){best=d;tx=X;ty=Y;}}
    const pts=[[x,y]];for(let q=0;q<far;q++){if(best<far){const d=Math.hypot(tx-a,ty-b)||1;dx=(tx-a)/d;dy=(ty-b)/d;}a+=dx+(R()-.5)*1.8;b+=dy+(R()-.5)*1.8;if(a<0||b<0||a>=W||b>=Hh)break;const j=(b|0)*W+(a|0),t=T[j];if(q%3===0)pts.push([a|0,b|0]);
      if(!GASY(t)&&stateOf(t,K[j],j)!==3){pts.push([a|0,b|0]);struck(j,a|0,b|0);break;}if(!t)K[j]=Math.max(K[j],5000);if(q%8===0&&AIRM)AP[CI[j]]+=5;}
    bolts.push({p:pts,l:1.3,w:1});}}
