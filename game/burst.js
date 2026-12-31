/* ---------- how a nuclear blast digs ----------
   The gas of a nuclear blast is so fast that it has done its pushing within a dozen steps of the game. That short while is worked out here in many small steps, side by side with the rest of the world: a ball of hot gas that holds the energy
   of the blast, and all the ground, buildings and rubble around it, a small block of grains at a time, each with its own weight. The pressure of the gas and of squeezed rock drives them apart, and the gas cools as it does so.
   Nothing says how deep or wide the hole gets. Rock is crushed or shears apart where the stress is more than it can take, broken rock rubs against itself, and leaves with the speed it was given.
   burst_run in rust/burst.rs is the same calculation as burstRun below. */
const BXP=spot('BXPB',Float64Array,18000*14),BXW=spot('BXWL',Uint8Array,4900); // for each block: place, speed, weight, grains, strength, broken or not, how far it is stretched (1 at rest), the two parts of its shear, the highest pressure it felt, how far it can flow before it tears (metal), and how far it has flowed
const BGAIN=6000,BGRAINS=2400,BMASS=.15; // a large body of rock is full of cracks and holds a small part of what a small piece of it does
const BSOFT=6e4,BGAM=.4,BAIR=.05,BSTIFF=.3,BFRIC=.6,BCRUSH=1.5,BSLIP=.008;
function burstRun(R2,n,h,gx0,gy0,gr,E0,gm,gv0,time,from,till){const N1=n+1,area=h*h,g0=BGRAINS,f=()=>new Float64Array(N1*N1),M1=f(),MU=f(),MW=f(),NU=f(),NV=f(),DU=f(),DV=f(),VR=f(),EC=f(),MC=f(),PG=f(),PT=f(),PR=f(),RT=f(),DD=f(),DX1=from?burstRun.a:burstRun.a=f(),DY1=from?burstRun.b:burstRun.b=f(),SX=f(),SY=f(),EA=f(),EB=f(),lim=n-1.001,far=n*h,P=BXP,GB=from?burstRun.g:burstRun.g=new Float64Array(g0*5);
  if(!from)for(let q=0;q<g0;q++){const a=q*2.39996,d=gr*Math.sqrt((q+.5)/g0),o=q*5;GB[o]=gx0+Math.cos(a)*d;GB[o+1]=gy0+Math.sin(a)*d;GB[o+4]=E0/g0;}
  let t=from,steps=0;while(t<till&&steps<900){steps++;const soft=t<time/6?BSOFT:Math.max(4000,BSOFT*Math.exp(-(t-time/6)*3));M1.fill(BAIR*area);MC.fill(BAIR*area);for(const a of [MU,MW,VR,EC,PR,EA,EB])a.fill(0);
    const give=(X,Y,m,u,v)=>{const a=X/h,c=Y/h,i=a|0,j=c|0,f=a-i,g=c-j,k=j*N1+i;for(const [z,w0] of [[k,(1-f)*(1-g)],[k+1,f*(1-g)],[k+N1,(1-f)*g],[k+N1+1,f*g]]){const w=w0*m;M1[z]+=w;MU[z]+=w*u;MW[z]+=w*v;}},out=(X,Y)=>!(X>=0&&Y>=0&&X<far&&Y<far);
    for(let q=0;q<R2;q++){const o=q*14,X=P[o],Y=P[o+1];if(out(X,Y))continue;const m=P[o+4];give(X,Y,m,P[o+2],P[o+3]);const c=(Y/h|0)*n+(X/h|0),z=P[o+8];VR[c]+=P[o+5]*Math.min(1,z);MC[c]+=m;if(z<1||!P[o+7])PR[c]+=soft*m*(1-z)/Math.max(.2,z);if(!P[o+7]){const w=BSTIFF*soft*m;EA[c]+=w*P[o+9];EB[c]+=w*P[o+10];}}
    for(let q=0;q<g0;q++){const o=q*5,X=GB[o],Y=GB[o+1];if(out(X,Y))continue;give(X,Y,gm,GB[o+2],GB[o+3]);const a=Math.max(0,Math.min(lim,X/h-.5)),c=Math.max(0,Math.min(lim,Y/h-.5)),i=a|0,j=c|0,f=a-i,g=c-j,k=j*n+i,e=GB[o+4];EC[k]+=e*(1-f)*(1-g);EC[k+1]+=e*f*(1-g);EC[k+n]+=e*(1-f)*g;EC[k+n+1]+=e*f*g;MC[k]+=gm;}
    let cm=0;for(let c=0;c<n*n;c++){const pg=BGAM*EC[c]/Math.max(area-VR[c],area*.12),p=pg+PR[c]/area;PG[c]=pg;PT[c]=p;const s=(1.5*abs(p)+(VR[c]>area*.7?soft*MC[c]/area:0))/(MC[c]/area);if(s>cm)cm=s;}
    let vm=0;for(let k=0;k<N1*N1;k++){const u=MU[k]/M1[k],v=MW[k]/M1[k],s=u*u+v*v;if(s>vm)vm=s;DU[k]=u;DV[k]=v;}
    const dt=Math.min(till-t+1e-6,.4*h/(Math.sqrt(cm)+Math.sqrt(vm)));t+=dt;
    for(let c=0;c<n*n;c++){const a=DX1[c],b=DY1[c],d=Math.sqrt(a*a+b*b),q=VR[c]>area*.3&&d>1e-9?Math.min(BFRIC*Math.max(0,PR[c]/area)/d,.12*MC[c]/area*area/dt):0;SX[c]=q*a+EA[c]/area;SY[c]=q*b+EB[c]/area;}
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const k=j*N1+i,u0=DU[k],v0=DV[k];if(BXW[k]){NU[k]=NV[k]=0;DU[k]=-u0;DV[k]=-v0;continue;}const z=(A2,a,c)=>a<0||c<0||a>=n||c>=n?0:A2[c*n+a],p0=z(PT,i-1,j-1),p1=z(PT,i,j-1),p2=z(PT,i-1,j),p3=z(PT,i,j),a0=z(SX,i-1,j-1),a1=z(SX,i,j-1),a2=z(SX,i-1,j),a3=z(SX,i,j),b0=z(SY,i-1,j-1),b1=z(SY,i,j-1),b2=z(SY,i-1,j),b3=z(SY,i,j),s=.5*h*dt/M1[k],
        rim=Math.min(i,j,n-i,n-j),sink=rim<5?1-.35*(5-rim)/5:1/* the wave runs on into the ground beyond what is looked at */,u=sink*(u0+(p0+p2-p1-p3-a0-a2+a1+a3+b2+b3-b0-b1)*s),v=sink*(v0+(p0+p1-p2-p3+a0+a1-a2-a3+b1+b3-b0-b2)*s);NU[k]=u;NV[k]=v;DU[k]=u-u0;DV[k]=v-v0;}
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*N1+i,c=j*n+i,d=(NU[k+1]+NU[k+N1+1]-NU[k]-NU[k+N1]+NV[k+N1]+NV[k+N1+1]-NV[k]-NV[k+1])*.5*h,ux=(NU[k+1]+NU[k+N1+1]-NU[k]-NU[k+N1])*.5/h,uy=(NU[k+N1]+NU[k+N1+1]-NU[k]-NU[k+1])*.5/h,vx=(NV[k+1]+NV[k+N1+1]-NV[k]-NV[k+N1])*.5/h,vy=(NV[k+N1]+NV[k+N1+1]-NV[k]-NV[k+1])*.5/h;DD[c]=Math.max(-.2/dt,Math.min(.2/dt,d/area));DX1[c]=ux-vy;DY1[c]=uy+vx;RT[c]=EC[c]>0?Math.max(.6,Math.min(1.6,1-PG[c]*d*dt/EC[c])):1;}
    const at=(X,Y,A2)=>{const a=X/h,c=Y/h,i=a|0,j=c|0,f=a-i,g=c-j,k=j*N1+i;return A2[k]*(1-f)*(1-g)+A2[k+1]*f*(1-g)+A2[k+N1]*(1-f)*g+A2[k+N1+1]*f*g;};
    for(let q=0;q<R2;q++){const o=q*14,X=P[o],Y=P[o+1];if(out(X,Y))continue;const u=at(X,Y,NU),v=at(X,Y,NV),c=(Y/h|0)*n+(X/h|0),p=PT[c],s=P[o+6];P[o+2]=(1-BSLIP)*(P[o+2]+at(X,Y,DU))+BSLIP*u;P[o+3]=(1-BSLIP)*(P[o+3]+at(X,Y,DV))+BSLIP*v;if(p>P[o+11])P[o+11]=p;if(p<-s*(P[o+12]?1:.12))P[o+7]=1;
      if(!P[o+7]){const a=P[o+9]+=DX1[c]*dt,b=P[o+10]+=DY1[c]*dt;/* metal flows where rock breaks, and tears when it has flowed too far */const y=BSTIFF*soft*P[o+4]/P[o+5]*Math.sqrt(a*a+b*b);if(P[o+12]){if(y>s*.5){const z=s*.5/y;P[o+13]+=(1-z)*Math.sqrt(a*a+b*b);P[o+9]=a*z;P[o+10]=b*z;if(P[o+13]>P[o+12])P[o+7]=1;}}/* it shears apart when the stress is more than its own strength and the friction of what presses it together, and it is crushed by enough pressure from all sides */else if(y>Math.min(s,s*.4+BFRIC*Math.max(0,p))||p>s*BCRUSH)P[o+7]=1;}
      P[o+8]*=1+DD[c]*dt;if(P[o+7]){if(P[o+8]>1.3)P[o+8]=1.3;P[o+3]+=gv0*dt;}P[o]=X+u*dt;P[o+1]=Y+v*dt;}
    for(let q=0;q<g0;q++){const o=q*5,X=GB[o],Y=GB[o+1];if(out(X,Y))continue;const u=at(X,Y,NU),v=at(X,Y,NV);GB[o+2]=.8*(GB[o+2]+at(X,Y,DU))+.2*u;GB[o+3]=.8*(GB[o+3]+at(X,Y,DV))+.2*v;GB[o+4]*=RT[(Y/h|0)*n+(X/h|0)];GB[o]=X+u*dt;GB[o+1]=Y+v*dt;}}
  return steps;}
function gasSet(x,y,r){const b=Math.max(1,Math.ceil(r/20)),h=2*b,half=Math.ceil(2.7*r/h),n=2*half+1,ox=x-half*h,oy=y-half*h,S=b*b,at=[];let R2=0;
  for(let v=0;v<n*2;v++)for(let u=0;u<n*2;u++){const X=ox+u*b,Y=oy+v*b;let c=0,m=0,s=0,sx=0,sy=0,me=0;for(let q=0;q<S;q++){const a=X+q%b,d=Y+(q/b|0);if(a<0||d<0||a>=W||d>=Hh)continue;const j=d*W+a,t=T[j];if(!t||PH[t]===3||t===FIRE||HARD[t])continue;const st=stateOf(t,K[j],j);if(st===3)continue;c++;m+=Math.max(.05,DN[t]);sx+=a+.5;sy+=d+.5;if(METALLIC[t]&&st===1)me+=stretchOf(t,K[j]);if(F[j]&&st===1)s+=strength(t,K[j],0)*MPS1*(METALLIC[t]||t===I.WOOD?1:BMASS);}
      if(c){const o=R2++*14;BXP.fill(0,o,o+14);BXP[o]=sx/c-ox;BXP[o+1]=sy/c-oy;BXP[o+4]=m;BXP[o+5]=c;BXP[o+6]=s/c;BXP[o+7]=s?0:1;BXP[o+8]=1;BXP[o+12]=me/c>.02?me/c:0;at.push(v*n*2+u);}}
  for(let v=0;v<=n;v++)for(let u=0;u<=n;u++){const X=ox+u*h,Y=oy+v*h;let w=Y>=Hh?1:0;if(!w&&X>=0&&X<W&&Y>=0){const j=Y*W+X,t=T[j];if(t&&(HARD[t]||(u<1||v<1||u>=n||v>=n)&&F[j]===1))w=1;}BXW[v*(n+1)+u]=w;}
  const arg=[R2,n,h,x+.5-ox,y+.5-oy,Math.max(h*.9,r*.1),BGAIN*r*r,.09*r*r/BGRAINS,G*(grav>0?1:grav<0?-1:0),Math.max(4,Math.min(14,r*.15))/* a bigger hole takes longer to open */];
  return{b,h,n:n*2,ox,oy,count:R2,i:at,p:BXP,arg,time:arg[9]};}
const gasGo=(g,from,till,js)=>rust&&!js?RS.burst_run(...g.arg,from,till):burstRun(...g.arg,from,till);
const gasBlow=(x,y,r,js)=>{const g=gasSet(x,y,r);g.steps=gasGo(g,0,g.time,js);return g;};
// what came of it goes back into the world. Blocks on their way up fly off as embers, the others are where the push has left them, and everything it broke is loose
const BHEAT=1500; // half of a blast ends as heat in the rock it squeezes: so many degrees per grain, for each square of the reach times itself
const BHQ=1.8e-6; // and what a shock leaves behind in rock grows with the square of its pressure
let blastOn=null; // the blast that is under way
function blowOut(x,y,r){blowEnd();const g=gasSet(x,y,r),{b,n}=g,SQ=b*b,R2=g.count,z={g,x,y,r,t:0,part:0,x0:new Float64Array(R2),y0:new Float64Array(R2),sx:new Int16Array(R2),sy:new Int16Array(R2),off:new Uint8Array(R2),hot:new Float32Array(R2),vu:new Float32Array(R2*2),body:new Map(),torn:new Uint8Array(n*n),at:new Int32Array(R2*SQ).fill(-1),from:new Int32Array(R2*SQ)};
  for(let k=0;k<R2;k++){z.x0[k]=BXP[k*14];z.y0[k]=BXP[k*14+1];const i=g.i[k],X=g.ox+i%n*b,Y=g.oy+(i/n|0)*b;for(let q=0,c=k*SQ;q<SQ;q++){const a=X+q%b,d=Y+(q/b|0);if(a<0||d<0||a>=W||d>=Hh)continue;const j=d*W+a,t=T[j];if(!t||t===FIRE||PH[t]===3||HARD[t]||stateOf(t,K[j],j)===3)continue;z.from[c]=j;z.at[c++]=j;if(F[j]===2&&!z.body.has(k))z.body.set(k,B[j]);}}
  blastOn=z;return g;}
const blowEnd=()=>{if(blastOn)blowOn(1e9);};
// so much further in time, in steps of the game: the gas pushes on, and the world follows
function blowOn(dt){const z=blastOn,g=z.g,to=Math.min(g.time,z.t+dt),last=to>=g.time-1e-6;if(to>z.t)gasGo(g,z.t,to);z.t=to;if(last)blastOn=null;layOut(z,last);}
// where the push has brought each block goes back into the world. In the end the blocks on their way up fly off as embers, and the others keep the speed they have. Everything it broke is loose
function layOut(z,last){const {g,r}=z,{b,n}=g,SQ=b*b,R2=g.count,P=g.p,still=(tick+1)%255+1;let sum=0;for(let k=0;k<R2;k++)sum+=P[k*14+11]*P[k*14+11]*P[k*14+4];
  const push2=new Map(),fresh=new Uint8Array(n*n),Q=Math.min(BHQ,sum?2*BHEAT*r*r/sum:0),L1=[],left=[];let torn=0;
  for(let k=0;k<R2;k++){const o=k*14,hot=Q*P[o+11]*P[o+11]*P[o+4]/P[o+5]-z.hot[k],off=P[o+7];if(hot>=1){z.hot[k]+=hot;for(let c=k*SQ;c<k*SQ+SQ;c++){const j=z.at[c];if(j>=0&&T[j]){K[j]+=hot;warm(j);wake(j);}}}
    if(!off){const id=z.body.get(k),q=id!==undefined&&bod.get(id);if(q){/* a piece that holds together is thrown as a whole */const s=push2.get(q)||[0,0,0],m=P[o+4],dx=g.ox+z.x0[k]-q.x,dy=g.oy+z.y0[k]-q.y,u=(P[o+2]-z.vu[k*2])*m,v=(P[o+3]-z.vu[k*2+1])*m;s[0]+=u;s[1]+=v;s[2]+=dx*v-dy*u;push2.set(q,s);}z.vu[k*2]=P[o+2];z.vu[k*2+1]=P[o+3];continue;}
    if(!z.off[k]){z.off[k]=1;fresh[g.i[k]]=z.torn[g.i[k]]=1;torn++;}}
  if(torn)for(let v=0;v<n;v++)for(let u=0;u<n;u++){let near=0;for(let c=Math.max(0,v-2);c<=Math.min(n-1,v+2)&&!near;c++)for(let a=Math.max(0,u-2);a<=Math.min(n-1,u+2);a++)if(fresh[c*n+a]){near=1;break;}if(near)for(let q=0;q<SQ;q++){const a=g.ox+u*b+q%b,d=g.oy+v*b+(q/b|0);if(a<0||d<0||a>=W||d>=Hh||F[d*W+a]!==1&&F[d*W+a]!==2)continue;const t=T[d*W+a];if(!t||HARD[t])continue;const u2=Math.max(0,Math.min(n-1,(a-g.ox+(R()-.5)*2.4*b)/b|0)),v2=Math.max(0,Math.min(n-1,(d-g.oy+(R()-.5)*2.4*b)/b|0));if((fresh[v*n+u]?z.torn:fresh)[v2*n+u2]){F[d*W+a]=0;wake(d*W+a);}}}
  for(const [q,s] of push2){q.vx=clampV(q.vx+s[0]/q.m);q.vy=clampV(q.vy+s[1]/q.m);if(q.I)q.om+=Math.max(-.3,Math.min(.3,s[2]/q.I));q.still=0;}
  let pack=null;if(last){pack=new Float64Array(n*n/4);for(let k=0;k<R2;k++){const X=P[k*14]/g.h|0,Y=P[k*14+1]/g.h|0;if(X>=0&&Y>=0&&X<n/2&&Y<n/2)pack[Y*n/2+X]+=P[k*14+5];}}
  const open=(o,u,v)=>{/* only where the way is open: not through what is still packed */const w=Math.hypot(u,v),h=g.h;for(let q=1;q<=3;q++){const X=P[o]+u/w*q*h,Y=P[o+1]+v/w*q*h;if(Y<0)break;if(X<0||X>=n/2*h||Y>=n/2*h)continue;if(pack[(Y/h|0)*n/2+(X/h|0)]>h*h*.75)return false;}return true;};
  for(let k=0;k<R2;k++){if(!z.off[k])continue;const o=k*14,u=P[o+2],v=P[o+3],dx=Math.round(P[o]-z.x0[k])-z.sx[k],dy=Math.round(P[o+1]-z.y0[k])-z.sy[k],fly=last&&v<-1&&Math.hypot(u,v)>1.5&&open(o,u,v);
    if(!fly&&!dx&&!dy){for(let c=k*SQ;c<k*SQ+SQ;c++){const j=z.at[c];if(j<0||!T[j]||F[j])continue;if(last){if(Math.hypot(u,v)>=2){VX[j]=clampV(u);VY[j]=clampV(v);}}else S[j]=still;}continue;}
    z.sx[k]+=dx;z.sy[k]+=dy;const l=[];for(let c=k*SQ;c<k*SQ+SQ;c++){const j=z.at[c];z.at[c]=-1;if(j<0)continue;const t=T[j];if(!t||t===FIRE||PH[t]===3||HARD[t])continue;l.push({t,k:K[j],a:A[j],w:L[j],c:C[j],x:z.from[c]%W+z.sx[k],y:(z.from[c]/W|0)+z.sy[k],s:c});put(j,0,K[j]);left.push(j);}
    if(!l.length)continue;if(fly||l[0].y<-b){/* a few grains a lump */for(let q=0;q<l.length;q+=6){const c=l[q],m=l.slice(q+1,q+6);embers.push({x:Math.max(1,Math.min(W-2,c.x+.5)),y:c.y+.5,vx:u*(.95+R()*.1),vy:v*(.95+R()*.1),t:c.t,more:m.map(c=>c.t),k:c.k,a:c.a,w:c.w,l:900});}continue;}
    L1.push([l[0].y,l,u,v]);}
  L1.sort((p,q)=>q[0]-p[0]);// from the bottom up
  // each to where it was pushed to; where that is taken already, the ground above is lifted: up to the next free place, and round a slab that has not broken
  const over2=[],up=new Map(),free=j=>{let k=j;const l=[];for(;;){const n=up.get(k);if(n===undefined)break;l.push(k);k=n;}while(k>=W&&T[k]){if(F[k])return -1;l.push(k);k-=W;}if(T[k])return -1;for(const q of l)up.set(q,k);return k;};
  const drop=(j,c,u,v)=>{put(j,c.t,c.k);C[j]=c.c;if(c.a)A[j]=c.a;if(c.w)L[j]=c.w;F[j]=0;if(last){VX[j]=clampV(u);VY[j]=clampV(v);}else S[j]=still;/* the push has it, not its weight */z.at[c.s]=j;warm(j);wake(j);};
  for(const [,l,u,v] of L1)for(const c of l){const j=Math.max(0,Math.min(Hh-1,c.y))*W+Math.max(0,Math.min(W-1,c.x));if(!T[j])drop(j,c,u,v);else over2.push([j,c]);}
  const shut=[];for(const q of over2){const j=free(q[0]);if(j>=0&&!T[j])drop(j,q[1],0,0);else shut.push(q);}
  if(shut.length){const room=mpRoom(shut.map(q=>q[0]),shut.length);for(const q of shut){const j=room.pop();if(j!==undefined&&!T[j])drop(j,q[1],0,0);else embers.push({x:q[0]%W+.5,y:(q[0]/W|0)+.5,vx:0,vy:-1,t:q[1].t,k:q[1].k,a:q[1].a,w:q[1].w,l:60});}}
  // the gas that does the pushing fills the room it makes, and brings its heat along
  if(AIRM)for(const j of left)if(!T[j]){const a=j%W,d=j/W|0;for(let q=0;q<10;q++){const f=(q+R())*.1,c=Math.round(d+(z.y-d)*f)*W+Math.round(a+(z.x-a)*f);if(!T[c]&&K[c]>K[j]+200){K[j]=K[c]=(K[j]+K[c])/2;warm(j);if(q>5)break;}}}}

// the wave in the air starts where the fireball ends: not in directions where ground lies in between
function buriedRays(x,y,r,n){const o=new Uint8Array(n);for(let q=0;q<n;q++){const u=Math.cos(q/n*6.283),v=Math.sin(q/n*6.283);let c=0;for(let d=2;d<r*.8&&c<12;d++){const X=x+u*d|0,Y=y+v*d|0;if(X<0||X>=W||Y>=Hh)break;if(Y<0)continue;const j=Y*W+X;if(T[j]&&PH[T[j]]!==3&&stateOf(T[j],K[j],j)!==3)c++;}if(c>=12)o[q]=1;}return o;}


// Light is faster than any push: what stands near the bomb is lit, charred and boiled off layer by layer before the gas reaches it
function firstLight(x,y,r){const t0=tick,x0=Math.max(0,x-r|0),x1=Math.min(W,x+r),y0=Math.max(0,y-r|0),y1=Math.min(Hh,y+r);for(let q=0;q<4;q++){tick=t0+1000+q;if(rust){tell();RS.spread(1);}else spreadTo(HA,HRUN);radiate();for(let b=y0;b<y1;b++)for(let a=x0;a<x1;a++){const j=b*W+a,t=T[j];if(CHARS[t]&&K[j]>2500){const k=K[j],q=R();F[j]=0;put(j,q<.14?I.C:q<.53?WATER:SMOK,k);}}}tick=t0;if(rust)tell();}

// Without air there is no ball of fire: the X-rays of the bomb, most of its energy, fly on until they meet a surface, and boil its skin away
function xRays(x,y,r){const n=shockRays(r),each=6e4*.25*.709*r*r/n;for(let q=0;q<n;q++){const u=Math.cos(q/n*6.283),v=Math.sin(q/n*6.283);let e=each;for(let d=1;d<W+Hh&&e>1;d++){const X=x+u*d|0,Y=y+v*d|0;if(X<0||X>=W||Y>=Hh||Y<0)break;const j=Y*W+X,t=T[j];if(!t||PH[t]===3)continue;const c=CI[j],k=gain(t,K[j],e,c);if(k<=12000){K[j]=k;e=0;}else{const h=(k-K[j]);e*=1-Math.max(0,12000-K[j])/h;K[j]=Math.max(K[j],12000);}warm(j);wake(j);if(HARD[t])break;}}}
