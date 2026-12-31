/* ---------- how a nuclear blast digs ----------
   The gas of a nuclear blast is so fast that it has done its pushing within a dozen steps of the game. That short while is worked out here in one go, in many small steps: a ball of hot gas that holds the energy
   of the blast, and all the ground, buildings and rubble around it, a small block of grains at a time, each with its own weight. The pressure of the gas and of squeezed rock drives them apart, and the gas cools as it does so.
   Nothing says how deep or wide the hole gets. Rock is crushed or shears apart where the stress is more than it can take, broken rock rubs against itself, and leaves with the speed it was given.
   burst_run in rust/burst.rs is the same calculation as burstRun below. */
const BXP=spot('BXPB',Float64Array,18000*14),BXW=spot('BXWL',Uint8Array,4900); // for each block: place, speed, weight, grains, strength, broken or not, how far it is stretched (1 at rest), the two parts of its shear, the highest pressure it felt, how far it can flow before it tears (metal), and how far it has flowed
const BGAIN=5000,BGRAINS=2400,BMASS=.15; // a large body of rock is full of cracks and holds a small part of what a small piece of it does
const BSOFT=6e4,BGAM=.4,BAIR=.05,BSTIFF=.3,BFRIC=.6,BCRUSH=1.5,BSLIP=.008;
function burstRun(R2,n,h,gx0,gy0,gr,E0,gm,gv0,time){const N1=n+1,area=h*h,g0=BGRAINS,f=()=>new Float64Array(N1*N1),M1=f(),MU=f(),MW=f(),NU=f(),NV=f(),DU=f(),DV=f(),VR=f(),EC=f(),MC=f(),PG=f(),PT=f(),PR=f(),RT=f(),DD=f(),DX1=f(),DY1=f(),SX=f(),SY=f(),EA=f(),EB=f(),lim=n-1.001,far=n*h,P=BXP,GB=new Float64Array(g0*5);
  for(let q=0;q<g0;q++){const a=q*2.39996,d=gr*Math.sqrt((q+.5)/g0),o=q*5;GB[o]=gx0+Math.cos(a)*d;GB[o+1]=gy0+Math.sin(a)*d;GB[o+4]=E0/g0;}
  let t=0,steps=0;while(t<time&&steps<900){steps++;const soft=t<time/6?BSOFT:Math.max(4000,BSOFT*Math.exp(-(t-time/6)*3));M1.fill(BAIR*area);MC.fill(BAIR*area);for(const a of [MU,MW,VR,EC,PR,EA,EB])a.fill(0);
    const give=(X,Y,m,u,v)=>{const a=X/h,c=Y/h,i=a|0,j=c|0,f=a-i,g=c-j,k=j*N1+i;for(const [z,w0] of [[k,(1-f)*(1-g)],[k+1,f*(1-g)],[k+N1,(1-f)*g],[k+N1+1,f*g]]){const w=w0*m;M1[z]+=w;MU[z]+=w*u;MW[z]+=w*v;}},out=(X,Y)=>!(X>=0&&Y>=0&&X<far&&Y<far);
    for(let q=0;q<R2;q++){const o=q*14,X=P[o],Y=P[o+1];if(out(X,Y))continue;const m=P[o+4];give(X,Y,m,P[o+2],P[o+3]);const c=(Y/h|0)*n+(X/h|0),z=P[o+8];VR[c]+=P[o+5]*Math.min(1,z);MC[c]+=m;if(z<1||!P[o+7])PR[c]+=soft*m*(1-z)/Math.max(.2,z);if(!P[o+7]){const w=BSTIFF*soft*m;EA[c]+=w*P[o+9];EB[c]+=w*P[o+10];}}
    for(let q=0;q<g0;q++){const o=q*5,X=GB[o],Y=GB[o+1];if(out(X,Y))continue;give(X,Y,gm,GB[o+2],GB[o+3]);const a=Math.max(0,Math.min(lim,X/h-.5)),c=Math.max(0,Math.min(lim,Y/h-.5)),i=a|0,j=c|0,f=a-i,g=c-j,k=j*n+i,e=GB[o+4];EC[k]+=e*(1-f)*(1-g);EC[k+1]+=e*f*(1-g);EC[k+n]+=e*(1-f)*g;EC[k+n+1]+=e*f*g;MC[k]+=gm;}
    let cm=0;for(let c=0;c<n*n;c++){const pg=BGAM*EC[c]/Math.max(area-VR[c],area*.12),p=pg+PR[c]/area;PG[c]=pg;PT[c]=p;const s=(1.5*abs(p)+(VR[c]>area*.7?soft*MC[c]/area:0))/(MC[c]/area);if(s>cm)cm=s;}
    let vm=0;for(let k=0;k<N1*N1;k++){const u=MU[k]/M1[k],v=MW[k]/M1[k],s=u*u+v*v;if(s>vm)vm=s;DU[k]=u;DV[k]=v;}
    const dt=Math.min(time-t+1e-6,.4*h/(Math.sqrt(cm)+Math.sqrt(vm)));t+=dt;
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
function gasBlow(x,y,r,js){const b=Math.max(1,Math.ceil(r/20)),h=2*b,half=Math.ceil(2.7*r/h),n=2*half+1,ox=x-half*h,oy=y-half*h,S=b*b,at=[];let R2=0;
  for(let v=0;v<n*2;v++)for(let u=0;u<n*2;u++){const X=ox+u*b,Y=oy+v*b;let c=0,m=0,s=0,sx=0,sy=0,me=0;for(let q=0;q<S;q++){const a=X+q%b,d=Y+(q/b|0);if(a<0||d<0||a>=W||d>=Hh)continue;const j=d*W+a,t=T[j];if(!t||PH[t]===3||t===FIRE||HARD[t])continue;const st=stateOf(t,K[j],j);if(st===3)continue;c++;m+=Math.max(.05,DN[t]);sx+=a+.5;sy+=d+.5;if(METALLIC[t]&&st===1)me+=stretchOf(t,K[j]);if(F[j]&&st===1)s+=strength(t,K[j],0)*MPS1*(METALLIC[t]||t===I.WOOD?1:BMASS);}
      if(c){const o=R2++*14;BXP.fill(0,o,o+14);BXP[o]=sx/c-ox;BXP[o+1]=sy/c-oy;BXP[o+4]=m;BXP[o+5]=c;BXP[o+6]=s/c;BXP[o+7]=s?0:1;BXP[o+8]=1;BXP[o+12]=me/c>.02?me/c:0;at.push(v*n*2+u);}}
  for(let v=0;v<=n;v++)for(let u=0;u<=n;u++){const X=ox+u*h,Y=oy+v*h;let w=Y>=Hh?1:0;if(!w&&X>=0&&X<W&&Y>=0){const j=Y*W+X,t=T[j];if(t&&(HARD[t]||(u<1||v<1||u>=n||v>=n)&&F[j]===1))w=1;}BXW[v*(n+1)+u]=w;}
  const arg=[R2,n,h,x+.5-ox,y+.5-oy,Math.max(h*.9,r*.1),BGAIN*r*r,.09*r*r/BGRAINS,G*(grav>0?1:grav<0?-1:0),Math.max(4,Math.min(14,r*.15))/* a bigger hole takes longer to open */],steps=rust&&!js?RS.burst_run(...arg):burstRun(...arg);
  return{b,h,n:n*2,ox,oy,count:R2,i:at,p:BXP,steps};}
// what came of it goes back into the world. Blocks on their way up fly off as embers, the others are where the push has left them, and everything it broke is loose
const BHEAT=1500; // half of a blast ends as heat in the rock it squeezes: so many degrees per grain, for each square of the reach times itself
const BHQ=1.8e-6; // and what a shock leaves behind in rock grows with the square of its pressure
function blowOut(x,y,r){const g=gasBlow(x,y,r),{b,n}=g,S=b*b,L1=[],R2=g.count,P=g.p;let sum=0;for(let k=0;k<R2;k++)sum+=P[k*14+11]*P[k*14+11]*P[k*14+4];
  const push2=new Map(),at=new Int32Array(n*n).fill(-1);for(let k=0;k<R2;k++)at[g.i[k]]=k;const Q=Math.min(BHQ,sum?2*BHEAT*r*r/sum:0);
  for(let k=0;k<R2;k++){const i=g.i[k],X=g.ox+i%n*b,Y=g.oy+(i/n|0)*b,off=P[k*14+7],hot=Q*P[k*14+11]*P[k*14+11]*P[k*14+4]/P[k*14+5];if(!off&&hot<1)continue;
    const cells=[];for(let q=0;q<S;q++){const a=X+q%b,d=Y+(q/b|0);if(a<0||d<0||a>=W||d>=Hh)continue;const j=d*W+a,t=T[j];if(!t||t===FIRE||PH[t]===3||HARD[t]||stateOf(t,K[j],j)===3)continue;K[j]+=hot;warm(j);wake(j);cells.push(j);}
    if(!off){/* a piece that holds together is thrown as a whole */if(cells.length&&F[cells[0]]===2){const q=bod.get(B[cells[0]]);if(q){const z=push2.get(q)||[0,0,0],m=P[k*14+4],dx=g.ox+P[k*14]-q.x,dy=g.oy+P[k*14+1]-q.y,u=P[k*14+2]*m,v=P[k*14+3]*m;z[0]+=u;z[1]+=v;z[2]+=dx*v-dy*u;push2.set(q,z);}}continue;}if(!cells.length)continue;const dx=P[k*14]-(X+b/2-g.ox),dy=P[k*14+1]-(Y+b/2-g.oy);
    if(Math.hypot(dx,dy)<1&&Math.hypot(P[k*14+2],P[k*14+3])<2)continue;
    L1.push({k,cells:cells.map(j=>({t:T[j],k:K[j],a:A[j],w:L[j],x:j%W,y:j/W|0})),dx,dy});for(const j of cells)put(j,0,K[j]);}
  for(let v=0;v<n;v++)for(let u=0;u<n;u++)for(let q=0;q<S;q++){const a=g.ox+u*b+q%b,d=g.oy+v*b+(q/b|0);if(a<0||d<0||a>=W||d>=Hh||F[d*W+a]!==1&&F[d*W+a]!==2)continue;const t=T[d*W+a];if(!t||HARD[t])continue;const u2=Math.max(0,Math.min(n-1,(a-g.ox+(R()-.5)*2.4*b)/b|0)),v2=Math.max(0,Math.min(n-1,(d-g.oy+(R()-.5)*2.4*b)/b|0)),k=at[v2*n+u2];if(k>=0&&P[k*14+7]){F[d*W+a]=0;wake(d*W+a);}}
  for(const [q,z] of push2){q.vx=clampV(q.vx+z[0]/q.m);q.vy=clampV(q.vy+z[1]/q.m);if(q.I)q.om+=Math.max(-.3,Math.min(.3,z[2]/q.I));q.still=0;}
  const pack=new Float64Array(n*n/4);for(let k=0;k<R2;k++){const X=P[k*14]/g.h|0,Y=P[k*14+1]/g.h|0;if(X>=0&&Y>=0&&X<n/2&&Y<n/2)pack[Y*n/2+X]+=P[k*14+5];}
  const rest=[];L1.sort((p,q)=>q.cells[0].y+q.dy-p.cells[0].y-p.dy);// from the bottom up
  for(const l of L1){const u=P[l.k*14+2],v=P[l.k*14+3];let fly=v<-1&&Math.hypot(u,v)>1.5;const cx=Math.round(l.cells[0].x+l.dx),cy=Math.round(l.cells[0].y+l.dy);
    if(fly){/* only where the way is open: not through what is still packed */const z=Math.hypot(u,v),h=g.h;for(let q=1;q<=3;q++){const X=P[l.k*14]+u/z*q*h,Y=P[l.k*14+1]+v/z*q*h;if(Y<0)break;if(X<0||X>=n/2*h||Y>=n/2*h)continue;if(pack[(Y/h|0)*n/2+(X/h|0)]>h*h*.75){fly=false;break;}}}
    if(fly||cy<0){/* a few grains a lump */for(let q=0;q<l.cells.length;q+=6){const c=l.cells[q],m=l.cells.slice(q+1,q+6);embers.push({x:Math.max(1,Math.min(W-2,c.x+l.dx+.5)),y:c.y+l.dy+.5,vx:u*(.95+R()*.1),vy:v*(.95+R()*.1),t:c.t,more:m.map(c=>c.t),k:c.k,a:c.a,w:c.w,l:900});}continue;}
    for(const c of l.cells)rest.push([Math.max(0,Math.min(W-1,Math.round(c.x+l.dx))),Math.max(0,Math.min(Hh-1,Math.round(c.y+l.dy))),c,u,v]);}
  // each to where it was pushed to; where that is taken already, the ground above is lifted: up to the next free place, and round a slab that has not broken
  const over2=[],up=new Map(),free=j=>{let k=j;const l=[];for(;;){const n=up.get(k);if(n===undefined)break;l.push(k);k=n;}while(k>=W&&T[k]){if(F[k])return -1;l.push(k);k-=W;}if(T[k])return -1;for(const q of l)up.set(q,k);return k;};
  const drop=(j,c,u,v)=>{put(j,c.t,c.k);if(c.a)A[j]=c.a;if(c.w)L[j]=c.w;F[j]=0;VX[j]=clampV(u);VY[j]=clampV(v);warm(j);wake(j);};
  for(const q of rest){const j=q[1]*W+q[0];if(!T[j])drop(j,q[2],q[3],q[4]);else over2.push(q);}
  const shut=[];for(const q of over2){const j=free(q[1]*W+q[0]);if(j>=0&&!T[j])drop(j,q[2],0,0);else shut.push(q);}
  if(shut.length){const room=mpRoom(shut.map(q=>q[1]*W+q[0]),shut.length);for(const q of shut){const j=room.pop();if(j!==undefined&&!T[j])drop(j,q[2],0,0);else embers.push({x:q[0]+.5,y:q[1]+.5,vx:0,vy:-1,t:q[2].t,k:q[2].k,a:q[2].a,w:q[2].w,l:60});}}
  return g;}

// the wave in the air starts where the fireball ends: not in directions where ground lies in between
function buriedRays(x,y,r,n){const o=new Uint8Array(n);for(let q=0;q<n;q++){const u=Math.cos(q/n*6.283),v=Math.sin(q/n*6.283);let c=0;for(let d=2;d<r*.8&&c<12;d++){const X=x+u*d|0,Y=y+v*d|0;if(X<0||X>=W||Y>=Hh)break;if(Y<0)continue;const j=Y*W+X;if(T[j]&&PH[T[j]]!==3&&stateOf(T[j],K[j],j)!==3)c++;}if(c>=12)o[q]=1;}return o;}


// Light is faster than any push: what stands near the bomb is lit, charred and boiled off layer by layer before the gas reaches it
function firstLight(x,y,r){const t0=tick,x0=Math.max(0,x-r|0),x1=Math.min(W,x+r),y0=Math.max(0,y-r|0),y1=Math.min(Hh,y+r);for(let q=0;q<4;q++){tick=t0+1000+q;if(rust)tell();radiate();for(let b=y0;b<y1;b++)for(let a=x0;a<x1;a++){const j=b*W+a,t=T[j];if(CHARS[t]&&K[j]>2500){const k=K[j],q=R();F[j]=0;put(j,q<.14?I.C:q<.53?WATER:SMOK,k);}}}tick=t0;if(rust)tell();}
