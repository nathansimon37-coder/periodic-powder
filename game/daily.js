/* ---------- everyday materials: clay, wax and wick, sponge, soap and foam, resin ----------
   Things with pores hold liquid between their grains. L is how much of a grain's worth of liquid each one holds and A which liquid; that liquid is taken from the world and given back to it
   grain by grain, so none is made or lost. Clay, sponge and wick all follow the same rules and differ only in how much they hold and how fast it moves. */
const {CLAY,DCLA,BRIK,WAX,WICK,SPNG,SOAP,SOPW,SFOM,RESN,RESS}=I;
const POR=new Float32Array(N),SEEP=new Float32Array(N);POR[CLAY]=POR[DCLA]=.4;POR[SPNG]=.92;POR[WICK]=.6;SEEP[CLAY]=.05;SEEP[DCLA]=.12;SEEP[SPNG]=.9;SEEP[WICK]=.9; // most a grain can hold, how fast liquid moves through it
STR[CLAY]=[45,35];STR[DCLA]=[700,130];STR[BRIK]=[3800,420];STR[WAX]=[1900,900];STR[WICK]=[6000,30000];STR[SPNG]=[8,8];STR[SOAP]=[260,120];STR[RESN]=[60,60];STR[RESS]=[3600,2300];
for(const [k,v] of [[CLAY,.02],[DCLA,3],[BRIK,18],[WAX,.4],[WICK,.3],[SPNG,.02],[SOAP,.3],[RESS,3.2]])YOUNG[k]=v;
METALLIC[CLAY]=1;SROOM[CLAY]=softAt(293/ML[CLAY]);COLDW.add(CLAY);GLOB[CLAY]=3; // wet clay is dented, moulded and pressed together by the same rules as very soft metal
for(const [k,v] of [[WAX,.35],[SOAP,.2],[CLAY,.6],[DCLA,.55],[BRIK,.6],[SPNG,.8],[RESS,.4],[WICK,.5]])SLICK[k]=v;
const HELD=(b,i)=>POR[b.t[i]]&&b.l[i]>0&&b.a[i]?b.l[i]*DN[b.a[i]]:0; // what the liquid in it adds to its weight
const SPK=4,SPC=2; // how stiff a sponge is, and how much it slows what squeezes it
const isSponge=b=>b.t[b.di[0]]===SPNG,FILM=.06,CURE=1800,SWELL=8; // FILM: water in one grain of fresh foam. CURE: steps until resin is hard at 20 degrees
const DAY=new Uint8Array(N);for(const t of [CLAY,DCLA,SPNG,WICK])DAY[t]=1;DAY[RESN]=2;DAY[SOPW]=3;DAY[SFOM]=4;let dayOn=0;
const four=i=>{const x=i%W;return[x?i-1:-1,x<W-1?i+1:-1,i-W>=0?i-W:-1,i+W<NC?i+W:-1];};
const drinks=(t,j)=>{const u=T[j];return u&&!F[j]&&!isMade(u)&&DN[u]<2&&u!==SFOM&&u!==RESN&&(t!==CLAY&&t!==DCLA||u===WATER)&&stateOf(u,K[j],j)===2&&viscAt(u,K[j])<120;};
// pores around grain i that hold the same liquid or none, nearest first
const DUG=new Set();function pores(i,a,most){const q=[i];DUG.clear();DUG.add(i);for(let h=0;h<q.length&&q.length<most;h++)for(const j of four(q[h]))if(j>=0&&!DUG.has(j)&&POR[T[j]]&&(L[j]<.01||A[j]===a)){DUG.add(j);q.push(j);}return q;}
// take one whole grain of liquid in, if there is room for all of it close by
function drink(i,j){const a=T[j],k=K[j],l=pores(i,a,60);let room=0,n=0;for(;n<l.length&&room<1;n++)room+=Math.max(0,POR[T[l[n]]]*.98-L[l[n]]);if(room<1)return false;let left=1;
  for(let q=0;q<n;q++){const g=l[q],v=Math.min(left,Math.max(0,POR[T[g]]*.98-L[g]));if(!(v>0))continue;const h=v*HCV[a];K[g]=(K[g]*HCV[T[g]]+k*h)/(HCV[T[g]]+h);A[g]=a;L[g]+=v;left-=v;wake(g);}
  put(j,0,k);return true;}
// let one whole grain go into the empty place e, gathered from pores that hold more than `keep` of what they can
function weep(i,e,keep){const a=A[i],l=pores(i,a,80);let sum=0,n=0;for(;n<l.length&&sum<1;n++)sum+=Math.max(0,L[l[n]]-keep*POR[T[l[n]]]);if(sum<1)return false;let left=1,k=0;
  for(let q=0;q<n;q++){const g=l[q],v=Math.min(left,Math.max(0,L[g]-keep*POR[T[g]]));if(!(v>0))continue;L[g]-=v;left-=v;k+=v*K[g];wake(g);}put(e,a,k);return true;}
const gasAt=j=>j>=0&&(!T[j]||!F[j]&&stateOf(T[j],K[j],j)===3);
const damp0=i=>{if(L[i]===0&&!A[i]){L[i]=.36;A[i]=WATER;}}; // clay is wet when it is put down
function porous(i){let t=T[i];const cap=POR[t],x=i%W,y=i/W|0;
  if(t===CLAY)damp0(i);if(L[i]<.002){L[i]=0;A[i]=t===CLAY?WATER:0;}
  const nr=four(i),sp=SEEP[t];
  for(let z=t===WICK?-2:sp>.5?0:1;z<2;z++){const j=nr[R()*4|0];if(j<0||!T[j])continue;const u=T[j];if(u===CLAY)damp0(j);
    if(POR[u]){const a=A[i]||A[j];if(L[i]+L[j]>0&&(L[i]<.01||L[j]<.01||A[i]===A[j])){const lo=Math.min(cap,POR[u]);let f=(L[i]/cap-L[j]/POR[u])*.3*lo;const dn=(j===i+W?1:j===i-W?-1:0)*grav;if(dn){const from=dn>0?i:j,s=L[from]/POR[T[from]];if(s>.6)f+=dn*(s-.6)*.25*lo;} /* the big pores cannot hold theirs up against gravity */
        f*=Math.min(sp,SEEP[u]);f=f>0?Math.min(f,L[i]):-Math.min(-f,L[j]);if(abs(f)>1e-5){L[i]-=f;L[j]+=f;A[i]=A[j]=a;if(abs(f)>.02){wake(i);wake(j);}}}}
    else if((L[i]<.01||A[i]===u)&&L[i]<cap*.97&&R()<sp&&drinks(t,j))drink(i,j);}
  let f=0;if((t===WICK||VB[A[i]])&&K[i]>330){for(let q=0;q<4;q++){const a=x+(R()*7|0)-3,b=y+(R()*7|0)-3;if(a>=0&&b>=0&&a<W&&b<Hh&&T[b*W+a]===FIRE)f++;}}
  if(!L[i]){if(f)K[i]+=Math.max(0,1500-K[i])*.02*f;return dryOut(i,t);} /* dry string that stands in the flame burns away, so the flame stays near the wax */
  /* a flame gives off far more heat than its few grains carry. A little of that comes back to what feeds it, and that is what keeps it going */
  if(f)K[i]+=Math.max(0,1900-K[i])*.022*f;
  const a=A[i],open=nr.filter(gasAt),e=open.length?open[R()*open.length|0]:-1,s=L[i]/cap;
  if(open.length){const free=open.filter(q=>!T[q]);
    if(s>1.01&&free.length)weep(i,free[R()*free.length|0],.97);
    else if(s>.8&&grav){const b=i+W*grav;if(free.includes(b)&&R()<sp*.5)weep(i,b,.62);}
    // drying: the same laws as an open puddle or a pool of fuel, but from what is in the pores. Boiling takes as much heat as it does anywhere else
    const k=K[i],bp=boilAt(a,LPA);let q=0;
    if(k>bp)q=Math.min(L[i],(k-bp)*HCV[t]/(DN[a]*(LVJ[a]||300)/4));
    else if(a===WATER){if(AIRM){const h=holds(k),w=HU[CI[e]];if(w<h)q=.0025*sp**.3*(1-w/h)*Math.min(12,Math.exp((k-293)/22))*(1+2*Math.min(3,abs(AU[CI[e]])+abs(AV[CI[e]])));}}
    else if(VB[a]&&AIRM)q=.3*vapOf(a,k)*Math.max(0,1-fumesAt(x,y));
    const many=VB[a]?SWELL:1;if(many>1)q=Math.min(q,1/many); // a drop of fuel swells into far more vapour
    if(q>0){q=Math.min(q,L[i]);L[i]-=q;K[i]=Math.max(k>bp?bp-1:0,k-q*DN[a]*(LVJ[a]||300)/4/HCV[t]);if(R()<q*many&&!T[e]){if(a===WATER)put(e,k>bp?WATER:VAPR,Math.max(k,k>bp?bp+4:k));else if(VB[a]){put(e,FVAP,f?IG[a]+60:Math.min(k,IG[a]-20)) /* what comes out into a flame is alight at once */;A[e]=a;}else put(e,a,Math.max(k,bp+4));}if(q>.01)wake(i);}}
  else if(K[i]>425&&L[i]>.05&&(t===CLAY||t===DCLA)&&F[i]&&R()<.15){ /* steam shut in under the skin: it breaks its way out */
    for(const g of [i,...nr])if(g>=0&&(T[g]===CLAY||T[g]===DCLA)&&F[g]){F[g]=0;VX[g]=(R()-.5)*3;VY[g]=(R()-.5)*3;wake(g);}const c=CI[i];if(!BLK[c])AP[c]+=L[i]*4;heard('snap',x,y,2,I.STONE);}
  dryOut(i,t);}
function dryOut(i,t){if(t===CLAY){if(L[i]<.07){T[i]=DCLA;wake(i);}else if(K[i]>ML[CLAY])L[i]=0;}
  else if(t===DCLA){if(L[i]>.17){T[i]=CLAY;A[i]=WATER;wake(i);}else if(K[i]>1170&&R()<(K[i]-1150)/4000){T[i]=BRIK;L[i]=0;A[i]=0;wake(i);}}}
// a piece keeps its own list of grains. Where it is squeezed some of them have no place on the grid: what those hold goes to the ones next to them, which is how a squeezed sponge overflows
function hand(b){const at=new Int32Array(b.n).fill(-1),n=new Uint8Array(b.n);for(let q=0;q<b.draw.length;q++){const i=b.di[q],g=b.draw[q];if(T[g]&&F[g]===2&&B[g]===b.id){at[i]=g;if(n[i]<255)n[i]++;}}
  pull2(b);for(let q=0;q<b.draw.length;q++){const i=b.di[q],g=b.draw[q];if(n[i]>1&&B[g]===b.id&&F[g]===2)L[g]=b.l[i]/n[i];}
  for(let i=0;i<b.n;i++){if(!b.on[i]||at[i]>=0||!(b.l[i]>0)||!POR[b.t[i]])continue;let to=-1;for(let r=1;r<16&&to<0;r++)for(let d=0;d<4&&to<0;d++){const x=b.tx[i]+DX[d]*r,y=b.ty[i]+DY[d]*r;if(x<0||y<0||x>=b.w||y>=b.h)continue;const j=b.G[y*b.w+x];if(j>=0&&at[j]>=0&&POR[T[at[j]]])to=at[j];}
    if(to<0)continue;L[to]+=b.l[i];if(b.a[i])A[to]=b.a[i];b.l[i]=0;}}
function handBack(b){const s=new Float32Array(b.n);let w=0;for(let q=0;q<b.draw.length;q++){const g=b.draw[q];if(T[g]&&F[g]===2&&B[g]===b.id)s[b.di[q]]+=POR[T[g]]?L[g]:0;}
  for(let q=0;q<b.draw.length;q++){const g=b.draw[q],i=b.di[q];if(T[g]&&F[g]===2&&B[g]===b.id&&POR[T[g]]){L[g]=b.l[i]=s[i];b.a[i]=A[g];b.t[i]=T[g];}}for(let i=0;i<b.n;i++)if(b.on[i])w+=HELD(b,i);
  b.full=w/(b.live*.92||1);if(abs(w-(b.wet||0))>.02*b.m){b.wet=w;const q=b.still;props(b);b.still=q;if(b.sim)b.sim.age-=b.sim.age%12+1;}}
// resin: two parts that start to react the moment they are mixed. Twice as fast for every ten degrees, and it makes heat, so a big pour warms itself up and sets with a rush
function curing(i,ripe){newtOn=true;const x=i%W,y=i/W|0,n=nb(x,y);if(n>=0&&T[n]===RESN){const m=(L[i]+L[n])/2;L[i]+=(m-L[i])*.5;L[n]+=(m-L[n])*.5;}
  if(K[i]>255){const v=Math.min(.12,4/CURE*Math.pow(2,(K[i]-293)/10))*Math.min(1,(1.05-L[i])*3);L[i]+=v;K[i]+=v*150;wake(i);if(v>.002)warm(i);}STIR[i]=Math.min(1,L[i]);if(L[i]>=1)ripe.push(i);}
// it sets as one piece with everything it touches: loose grains stay cast in it, and pieces it wets are glued to each other
function setHard(s){const st=[s],got=[],seen=new Set(st),grains=[],ids=new Set();let fixed=false;while(st.length){const c=st.pop();got.push(c);for(const j of four(c)){if(j<0||seen.has(j)||!T[j])continue;if(T[j]===RESN){if(L[j]>.7){seen.add(j);st.push(j);}continue;}if(T[j]===SPNG||T[j]===I.GEL||PH[T[j]]===3||HARD[T[j]])continue;seen.add(j);if(F[j]===1)fixed=true;else if(F[j]===2)ids.add(B[j]);else if(stateOf(T[j],K[j],j)===1&&!SEEDY.has(T[j]))grains.push(j);}}
  for(const c of got){const k=K[c];put(c,RESS,k);STIR[c]=0;}if(got.length+grains.length<6&&!ids.size&&!fixed)return;
  let m=0,u=0,v=0;const id=freshB();for(const p of ids){const b=bod.get(p);if(!b)continue;unhide(b);if(!fixed){m+=b.m;u+=b.vx*b.m;v+=b.vy*b.m;}for(const g of b.draw)if(F[g]===2&&B[g]===p){if(fixed)F[g]=1;else B[g]=id;}bod.delete(p);}
  for(const c of [...got,...grains]){F[c]=fixed?1:2;B[c]=id;VX[c]=VY[c]=0;wake(c);}if(fixed)return;const w=m+got.length*DN[RESS],id2=freshB(),o=build(flood(got[0],id,id2),id2);if(m){o.vx=u/w;o.vy=v/w;}}
const SEEDY=new Set(['GOO','ANTI','PROTO','SEED'].map(k=>I[k]));
/* Soap lets water stretch into thin skins, so air that is beaten into it stays, as bubbles. One grain of soapy water makes some sixteen of foam. The water in the skins runs down; where they get too thin they burst */
const lather=(i,e)=>{const g=T[e]&&T[e]!==FIRE&&T[e]!==VAPR?T[e]:0,k=K[e];put(e,SFOM,K[i]);A[e]=g;L[e]=FILM;L[i]+=FILM;if(L[i]>1-FILM){put(i,SFOM,K[i]);L[i]=FILM;}};
function soapy(i){const x=i%W,y=i/W|0;if(stateOf(SOPW,K[i],i)===3){put(i,R()<L[i]?0:VAPR,K[i]);return;}const n=nb(x,y);if(n<0||T[n]&&(F[n]||PH[T[n]]===2||stateOf(T[n],K[n],n)!==3)||K[n]>420)return;
  const v=abs(VX[i])+abs(VY[i]);let c=0;for(let d=0;d<8;d++){const a=n%W+DX[d],b=(n/W|0)+DY[d];if(a>=0&&b>=0&&a<W&&b<Hh){const u=T[b*W+a];if(u===SOPW)c++;else if(u===SFOM)c+=.5;}}
  if(c>=5.5||v>1&&c>=2&&R()<(v-1)*.12)lather(i,n);}
function foam(i){const x=i%W,y=i/W|0;if(L[i]<=0)L[i]=FILM;const d=i+W*grav;if(grav&&d>=0&&d<NC){const u=T[d],f=L[i]*.012;if(u===SFOM){L[i]-=f;L[d]+=f;}else if(u===SOPW){L[i]-=f;L[d]=Math.max(0,L[d]-f);}else if(!u&&L[i]>.5){put(d,SOPW,K[i]);L[d]=.5;L[i]-=.5;}}
  if(L[i]>.9){const a=L[i];put(i,SOPW,K[i]);L[i]=Math.max(0,1-a);return;}const n=nb(x,y);let p=L[i]<.012?.03:0;if(K[i]>345){p+=(K[i]-345)*.004;}if(n>=0){const u=T[n];if(!u&&AIRM)L[i]-=.00006;if(u===I.OIL||u===I.ACID||u===I.SALT||VB[u]&&PH[u]!==3)p+=.03;if(u&&!T[n]===0&&F[n]===0&&stateOf(u,K[n],n)===1&&abs(VY[n])>.6)p+=.3;}
  if(R()<p){const g=A[i],l=L[i],k=K[i];for(const j of four(i))if(j>=0&&(T[j]===SFOM||T[j]===SOPW)){L[j]=T[j]===SFOM?L[j]+l:Math.max(0,L[j]-l);break;}put(i,g,Math.max(200,k>360?k-l*400:k));}}
function daily(){if(tick%16===0){dayOn=0;for(let i=0;i<NC;i++)if(DAY[T[i]]){dayOn=1;break;}}if(!dayOn||tick%4)return;const ripe=[],P=[],ids=new Set();
  for(let i=0;i<NC;i++){const d=DAY[T[i]];if(!d)continue;if(d===1){P.push(i);if(F[i]===2)ids.add(B[i]);}else if(d===2)curing(i,ripe);else if(d===3)soapy(i);else foam(i);}
  if(P.length){const l=[];for(const id of ids){const b=bod.get(id);if(b){hand(b);l.push(b);}}if(tick&4)for(const i of P){if(POR[T[i]])porous(i);}else for(let q=P.length-1;q>=0;q--)if(POR[T[P[q]]])porous(P[q]);for(const b of l)if(bod.get(b.id)===b)handBack(b);}
  for(const s of ripe)if(T[s]===RESN)setHard(s);}
rx('SOAP','H2O',{p:.06,when:(i,j)=>stateOf(WATER,K[j],j)===2,fn:(i,j)=>{const k=K[j];dayOn=1;put(j,SOPW,k);L[i]+=1;wake(i);if(L[i]>=14)put(i,0,k);}});
rx('SOAP','SOPW',{p:.02,fn:(i,j)=>{let q=j;for(let n=0;n<12;n++){const e=nb(q%W,q/W|0);if(e<0)continue;if(T[e]===WATER&&stateOf(WATER,K[e],e)===2){put(e,SOPW,K[e]);L[i]+=1;if(L[i]>=14)put(i,0,K[i]);return;}if(T[e]===SOPW)q=e;}}}); // and spreads through what is soapy already
for(const k of ['H2O','OIL'])rx('SOPW',k,{p:.06,fn:(i,j)=>{if(!F[i]&&!F[j]&&stateOf(T[j],K[j],j)===2)swap(i,j);}}); // soap makes oil and water mix
/* A sponge gives way under anything and always comes back. It lies still as long as the load on it does */
const loadOn=b=>{let w=b.pile?b.pile.length:0;const s=new Set();for(const g of b.draw){if(F[g]===2&&B[g]!==b.id)s.add(B[g]);const u=g-W*grav;if(u>=0&&u<NC&&F[u]===2&&B[u]!==b.id)s.add(B[u]);}for(const p of s){const o=bod.get(p);if(o)w+=o.m;}return w;};
const spongeWakes=b=>{const w=loadOn(b),was=b.bore0;b.bore0=w;return was!==undefined&&abs(w-was)>.02*(w+was)+.5;};
// what presses on a sponge weighs a hundred times what it does. Its points take on their share of that mass, though not of its weight, or they would be brushed aside instead of being squeezed
function shoulder(b){const o=b.net,m=b.sim;let n=0;for(let i=0;i<o.n;i++)if(o.own[i])n++;const w=loadOn(b)/Math.max(1,n);b.bore0=undefined;if(abs(w-(b.heap||0))>.1*(w+(b.heap||0))+.01){b.heap=w;netFit(b);for(let i=0;i<o.n;i++)m.im[i]=o.m[i]>0?1/Math.max(.4,o.m[i]):0;}}
