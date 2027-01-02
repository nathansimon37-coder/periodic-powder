/* ---------- motion: every loose cell carries a velocity ---------- */
const G=.09, sgn=Math.sign, abs=Math.abs, clampV=v=>v>8?8:v<-8?-8:v;
const liquid=i=>T[i]>0&&!F[i]&&stateOf(T[i],K[i],i)===2;
// How hard a passing pressure wave bends the wall this grain is part of: the difference between its two faces against what a wall of that stuff and thickness takes. Returns the chance that it gives here
const HOLDS=[],holdOf=t=>HOLDS[t]||(HOLDS[t]=t===I.GLASS?2.4:Math.max(1.5,(WALLS[t]||0)/170));let peak=0; // peak: the strongest pressure wave anywhere right now
const face=(x,y,d,o)=>{let n=0,a=x,b=y;while(n<14){a+=DX[d];b+=DY[d];if(a<0||b<0||a>=W||b>=Hh)return false;if(!F[b*W+a])break;n++;}if(n>=14)return false;o.n+=n;
  for(let q=0;q<6;q++){if(a<0||b<0||a>=W||b>=Hh)return false;const c=CI[b*W+a];if(!BLK[c]){o.p=AP[c];return true;}if(F[b*W+a])return false;a+=DX[d];b+=DY[d];}return false;};
const FA={n:0,p:0};
function slam(i,x,y,t){const hold=holdOf(t);let worst=0;
  for(let d=0;d<4;d+=2){FA.n=1;if(!face(x,y,d,FA))continue;const p=FA.p;if(!face(x,y,d+1,FA))continue;const r=abs(p-FA.p)/(hold*Math.max(.3,Math.pow(FA.n/4,1.5)));if(r>worst)worst=r;}
  return worst<1?0:t===I.GLASS?1:Math.min(.8,.05+(worst-1)*.15);}
const burst=(x,y)=>{const a=x>>2,b=y>>2;let m=0;for(let d=0;d<4;d++){const p=a+DX[d],q=b+DY[d];if(p>=0&&q>=0&&p<PW&&q<PH2)m=Math.max(m,abs(AP[q*PW+p]));}return m;};
const passes=(j,den,s)=>{const t=T[j];if(!t)return true;if(F[j])return false;const u=stateOf(t,K[j],j);return u===3||u===2&&DN[t]<den*.98;};
// something hits a liquid surface: push the water outward and throw some of it up
/* cohesion: thin films of water between grains pull them together, so damp sand and soil keep steep walls up to a certain height, bridge small gaps and fall as lumps. Soaked through, the films are gone and it runs as mud */
const damp=(j,t)=>T[j]===t&&L[j]>=1&&L[j]<2.5;
function clings(i,x,yy,t){if(t!==I.SAND&&t!==I.SOIL)return false;
  if(t===I.SOIL){let deep=0;for(const e of [-1,1]){const a=x+e;if(a<0||a>=W)continue;let n=0,y=yy;while(n<12&&y>=0&&y<Hh&&!T[y*W+a]){n++;y+=grav;}if(n>deep)deep=n;}const thick=L[i]<2.5;return deep<=(thick?8:3)?true:R()>(thick?.05:.03*deep);} // mud gives way slowly, and only where the step beside it is higher than it can hold
  if(L[i]<2.5){let deep=0;for(const e of [-1,1]){const a=x+e;if(a<0||a>=W)continue;let n=0;for(let y=yy;n<16&&y>=0&&y<Hh&&!T[y*W+a];y+=grav)n++;if(n>deep)deep=n;}return deep<16||R()<.9;} // too tall a face gives way
  if(R()<.12){const y=yy-grav,up=y-grav;if(up>=0&&up<Hh&&T[up*W+x]){const e=R()<.5?1:-1;for(const d of [e,-e]){const a=x+d;if(a>=0&&a<W&&!T[y*W+a]){swap(i,y*W+a);return true;}}}} // mud creeps out from under its own weight
  return false;}
function hangs(i,x,y,t){const yy=y+grav;if(yy<0||yy>=Hh||T[yy*W+x])return false;
  for(const e of [-1,1])for(let n=1;n<6;n++){const a=x+e*n;if(a<0||a>=W)break;const j=y*W+a;if(!damp(j,t)&&!F[j])break;const u=T[yy*W+a];const z=yy*W+a;if(F[j]||u&&F[z])return true;
    if(u&&stateOf(u,K[z],z)===1)for(let q=z,n=0;;){q+=W*grav;if(q<0||q>=NC)return true;if(!T[q])break;n++;if(F[q]||n>7)return true;}} // held up only by something that stands on the ground, not by a clod that is falling too
  return false;}
/* Liquids wet what they touch. How well differs: water leaves a drop here and there, oil a film, honey and tar a thick coat that creeps down, faster the
   further it is from the wall; mercury does not wet anything. A stream of thin liquid runs on, only what is left over clings */
function sticks(i,x,y,t,k,vx,vy){const ru=runs(i,t,k),thick=ru<.65;if(abs(vx)>1.5||abs(vy)>(ru<.3?4.5:thick?2.5:1))return false;
  const yy=y+grav,up=y-grav;if(!thick&&(up>=0&&up<Hh&&T[up*W+x]===t||yy>=0&&yy<Hh&&T[yy*W+x]===t))return false;
  const reach=!thick?1:ru<.3?4:2;let best=99;for(let d=0;d<3;d++){const dx=d<2?d*2-1:0,dy=d<2?0:-grav;for(let q=1;q<=reach;q++){const a=x+dx*q,b=y+dy*q;if(a<0||b<0||a>=W||b>=Hh)break;const j=b*W+a,u=T[j];if(!u)break;if(F[j]||stateOf(u,K[j],j)===1){if(q<best)best=q;break;}if(u!==t)break;}}
  if(best===99)return false;VX[i]=0;VY[i]=0;const open=yy>=0&&yy<Hh&&!T[yy*W+x];
  const slip=ru>.1&&VTH[t]>0?1+40*(ru-.1):1;/* the warmer and so the thinner it is, the faster its coat runs off */if(R()<1-(1-STK[t])*(best*best)*slip){if(thick&&open&&STK[t]<.99)wake(i);return true;}if(open){swap(i,yy*W+x);return true;}return thick&&yy>=0&&yy<Hh&&!F[yy*W+x]&&T[yy*W+x]===t;}
function impact(x,y,v,den){if(abs(v)>1.4)tally('water',x,y,abs(v)*Math.min(2,.3+den*.2));} // only the sound: what the water does follows from the push it gets
function shove(b,j,v,den,vert){const f=v*den*b.m/(b.m+den),rx=j%W-b.x,ry=(j/W|0)-b.y;if(vert){b.vy+=f/b.m;b.om+=rx*f/b.I;}else{b.vx+=f/b.m;b.om-=ry*f/b.I;}if(abs(f)/b.m>.05)b.still=0;}
function hit(c,j,t,s,vx,vy,vert){ // cell c, moving at (vx,vy), runs into cell j; returns its new velocity along the blocked axis
  const v=vert?vy:vx,u=T[j],den=DN[t]>50?20:DN[t],flub=t===I.FLUB||u===I.FLUB;
  if(u===VIB||t===VIB){const k=u===VIB?j:c;L[k]=Math.min(3000,L[k]+den*v*v*.5);return 0;}
  const e=flub?1.06:s===2?.05:BNC[t];
  if(vert&&(v>1.1||v<-1.1))tally(s===2?'rain':METAL[t]?'tink':'sand',c%W,c/W|0,abs(v));
  if(F[j]===2){const b=bod.get(B[j]);if(b)shove(b,j,v,den,vert);return -v*e;}
  if(F[j])return -v*e;
  const V=vert?VY:VX,rel=v-V[j]; if(rel*v<=0)return v;   // already moving together
  if(WET[j]){if(vert&&v*grav>0)impact(j%W,j/W|0,v,den);if(s===2)return v;/* a drop keeps its speed and joins in */V[j]=clampV(V[j]+rel*Math.min(6,den/DN[u]));return flub?-v:0;}
  if(abs(rel)<.35)return flub?-v:V[j];
  if(vert&&s===1&&abs(v)>1.6&&den>1.4*DN[u]&&loose(j)){VX[j]+=(R()-.5)*abs(v)*1.3;VY[j]=-v*R()*.45;return -v*e*.5;} // a heavy grain kicks lighter ones aside
  const md=DN[u]>50?20:DN[u],f=rel*(1+e)/(den+md);V[j]+=f*den*.92;return v-f*md;
}
let ahead=0;
function move(i,x,y,t,k,s){
  if(F[i])return;
  const pc=(y>>2)*PW+(x>>2);
  if(s===3){ // gas: carried by the air, otherwise buoyancy plus random wandering
    const mix=IG[t]>0?.4:1;let u=AU[pc]*mix,w=AV[pc]*mix;if(blowy(pc)){const d=1.1;if(t===SMOK){u*=.15;w*=.15;}if(drift(i,x,y,u*1.5+FXN[pc]+(R()-.5)*d+(BLK[pc]?0:wind*(1.4-y/Hh)),w*1.5+FYN[pc]+(R()-.5)*d))return;}if(wind&&!BLK[pc]){u+=wind*(1.4-y/Hh);if(abs(u)+abs(w)<=.25&&R()<abs(u)){let a=x+sgn(u);if(a<0)a=W-1;else if(a>=W)a=0;const j=y*W+a;if(!T[j]){swap(i,j);return;}}}if(magnetic&&t===PLAS){u+=GXM[pc]*3;w+=GYM[pc]*3;}const m=abs(u)+abs(w);
    if(m>.25&&R()<m){const n=Math.min(24,1+(m*1.5|0));let c=i,a=x,b=y;for(let q=0;q<n;q++){const p=a+(R()*m<abs(u)?sgn(u):0),r=b+(R()*m<abs(w)?sgn(w):0),j=r*W+p;if(p<0||r<0||p>=W||r>=Hh||T[j])break;if(j!==c){swap(c,j);c=j;a=p;b=r;}}return;}
    if(pullOn){fieldAt(x,y);const gx=fldX,gy=fldY,m=Math.sqrt(gx*gx+gy*gy);if(m>1e-6){const d=density(t,k,3),a=AIRM?density(0,AMB[y],3):0,q=1-a/d;if(R()<Math.min(.55,m*MS[t]/k*(t===PLAS?1200:6)*abs(q))) /* a star's plasma is packed denser than lead, which a grain of it here cannot be, so it feels the pull that much more */{pullWay();const f=q<0?-1:1,p=x+wayX*f,r=y+wayY*f;if(p<0||r<0||p>=W||r>=Hh)return;const j=r*W+p,o=T[j];if(!o)swap(i,j);else if(!F[j]&&!FIX[o]){const us=stateOf(o,K[j],j);if(us===3&&o!==t&&R()<.5||us===2&&f<0&&R()<.7)swap(i,j);}return;}}}
    let g=0;if(grav&&R()<.55){const d=density(t,k,3),a=AIRM?density(0,AMB[y],3):0;g=d<a*.93?-grav:d>a*1.07?grav:0;}
    let nx=x,ny=y;if(g){ny+=g;nx+=(R()*3|0)-1;}else{nx+=(R()*3|0)-1;ny+=(R()*3|0)-1;}
    if(ny<0&&edges&1){T[i]=0;K[i]=airK();return;}
    if(nx<0||ny<0||nx>=W||ny>=Hh)return;const j=ny*W+nx,o=T[j];
    if(!o)swap(i,j);
    else if(!F[j]&&!FIX[o]){const us=stateOf(o,K[j],j);if(us===3?o!==t&&R()<.5:us===2&&g===-grav&&R()<.7)swap(i,j);} // steam bubbles up through its own water as well
    return;
  }
  const den=DN[t],light=t===I.UNOB,push=Math.min(.5,.09/(.15+den));
  let vx=VX[i]+AU[pc]*push,vy=VY[i]+AV[pc]*push+(light?-grav*G*.15:grav*G);
  const tug=pullOn;let gx=0,gy=0;if(tug){feltAt(i,x,y);gx=fldX;gy=fldY;if(light){gx*=-.15;gy*=-.15;}vx+=gx;vy+=gy;}
  if(flowing&&(FXN[pc]||FYN[pc])){const c=.3/(1+den),u=FXN[pc],w=FYN[pc];if(abs(u)+abs(w)>.4){const p=u-vx,q=w-vy;/* drag grows with the square of the speed */if(u*p>0)vx+=p*c*Math.min(1,abs(p)*.1);if(w*q>0)vy+=q*c*Math.min(1,abs(q)*.1);}}
  if(magnetic&&FERRO[t]&&k<CURIE[t]){vx+=GXM[pc]*FERRO[t];vy+=GYM[pc]*FERRO[t];}
  const thin=AIRM?(den<.4?.06:.004):0;vx=clampV(vx*(1-thin));vy=clampV(vy*(1-thin));
  if(grav&&L[i]>=1&&L[i]<2.5&&(t===I.SAND||t===I.SOIL)&&abs(vx)<.3&&abs(VY[i])<.1&&hangs(i,x,y,t)){VX[i]=VY[i]=0;return;}
  if(s===2&&WET[i]){ // part of a body of liquid: the flow moves it (see fluid). Only what is lighter below it changes places with it
    const yy=y+grav;if(grav&&yy>=0&&yy<Hh){const e=R()<.5?1:-1;for(const d of [0,e,-e]){const a=x+d;if(a<0||a>=W)continue;const j=yy*W+a,u=T[j];if(u&&u!==t&&canEnter(j,den,s)){swap(i,j);return;}}}else if(tug&&abs(gx)+abs(gy)>.0004){fldX=gx;fldY=gy;pullWay();const p=x+wayX,r=y+wayY;if(p>=0&&r>=0&&p<W&&r<Hh){const j=r*W+p,u=T[j];if(u&&u!==t&&canEnter(j,den,s))swap(i,j);}}return;}
  if(grav&&s===2&&STK[t]>0&&sticks(i,x,y,t,k,vx,vy))return;
  if(grav&&!light&&abs(vx)<.6&&vy*grav<1&&vy*grav>=0){ // resting, or only just starting to fall
    const yy=y+grav,floor=yy<0||yy>=Hh,j=yy*W+x;
    if(floor||T[j]&&!canEnter(j,den,s)){
      if((t===I.FLUB)&&VY[i]*grav>.5){VY[i]=-VY[i];return;}
      VX[i]=vx*(s===2?.9:.4);VY[i]=0;
      if(s===2&&!floor&&!F[j]&&!WET[j]&&(VY[j]*grav>.12||y+2*grav>=0&&y+2*grav<Hh&&!T[j+W*grav])&&stateOf(T[j],K[j],j)===2){VY[i]=VY[j];VX[i]=vx;return;} // the water below is falling too: follow it
      if(L[i]>=1&&clings(i,x,yy,t))return;
      if(s===2&&VTH[t]>0&&R()>runs(i,t,k))return;
      if(!floor){const u=T[j];if(!F[j]&&stateOf(u,K[j],j)===2&&s===2&&u!==t&&DN[u]<den)return;
        const d=R()<.5?1:-1;for(const e of [d,-d]){const a=x+e;if(a>=0&&a<W&&canEnter(yy*W+a,den,s)&&(!F[y*W+a]||!F[j])){VX[i]=e*.3;VY[i]=grav*.5;swap(i,yy*W+a);return;}}}
      if(s===2){
        const ru=runs(i,t,k);let d=R()<.5?1:-1,c=i;const n=ru>.7?4:1;if(ru<=.7&&R()>(VTH[t]>0?ru*.8:.2+ru*.35))return;
        for(let q=1;q<=n;q++){const a=x+d*q;if(a<0||a>=W)break;const m=y*W+a;if(T[m]&&(T[m]===t||!canEnter(m,den,s)))break;swap(c,m);c=m;}}
      return;}
  }
  if(tug){if(!grav&&abs(gx)+abs(gy)>.0004&&vx*vx+vy*vy<1&&vx*gx+vy*gy>=0){fldX=gx;fldY=gy;pullWay();const a=wayX,b=wayY,p=x+a,r=y+b,out=p<0||r<0||p>=W||r>=Hh,o=r*W+p;
      if(out||T[o]&&!canEnter(o,den,s)&&(F[o]||VX[o]*gx+VY[o]*gy<=(gx*gx+gy*gy)*.5)){VX[i]=0;VY[i]=0;const e=R()<.5?1:-1,gm=Math.sqrt(gx*gx+gy*gy);
        for(const z of [e,-e]){const u=a&&b?z>0?a:0:a||z,v=a&&b?z>0?0:b:a?z:b,l=u&&v?1.4142135623730951:1;if((u*gx+v*gy)/l<.35*gm)continue;const p=x+u,r=y+v;if(p<0||r<0||p>=W||r>=Hh||!canEnter(r*W+p,den,s)||u&&v&&F[y*W+p]&&F[r*W+x])continue;VX[i]=u*.3;VY[i]=v*.3;wake(i);swap(i,r*W+p);return;}slump(i,x,y,gm);return;}}
    if(abs(vx)+abs(vy)>.004)wake(i);S[i]=stamp;}
  const ix=Math.trunc(vx+sgn(vx)*jit),iy=Math.trunc(vy+sgn(vy)*jit),n=Math.max(abs(ix),abs(iy));
  VX[i]=vx;VY[i]=vy;if(!n)return;
  let c=i,a=x,b=y;
  for(let q=1;q<=n;q++){
    const p=x+Math.round(ix*q/n),r=y+Math.round(iy*q/n);
    if(r<0&&edges&1){T[c]=0;K[c]=airK();return;}
    if(p<0||p>=W){vx*=-(t===I.FLUB?1.02:.3);break;}
    if(r<0||r>=Hh){vy=t===I.FLUB?clampV(-vy*1.06):s===2?0:-vy*BNC[t];vx=(vx+(R()-.5)*abs(vy))*.8;break;}
    const j=r*W+p;if(tug&&s===1&&T[j]&&!F[j]&&S[j]!==stamp&&ahead<400&&stateOf(T[j],K[j],j)===1){ahead++;S[j]=stamp;move(j,p,r,T[j],K[j],1);ahead--;} /* the one in front goes first */
    if(!passes(j,den,s)){
      // which axis is blocked?
      const jv=r*W+a,jh=b*W+p,vb=r!==b&&!passes(jv,den,s),hb=p!==a&&!passes(jh,den,s);
      if(vb||!hb){const o=vy,z=vb?jv:j;vy=clampV(hit(c,z,t,s,vx,vy,true));if(abs(o)>1&&!F[z]&&s!==2&&!(L[c]>=1&&L[c]<2.5&&(t===I.SAND||t===I.SOIL)))vx+=(R()-.5)*abs(o)*.5;vx*=s===2?.95:.8;}
      if(hb)vx=clampV(hit(c,jh,t,s,vx,vy,false));
      if(vb&&!hb&&p!==a&&!T[jh]){swap(c,jh);c=jh;}
      break;}
    const u=T[j],wet=u&&stateOf(u,K[j],j)===2;
    if(wet){const side=a>0&&liquid(c-1)||a<W-1&&liquid(c+1)||liquid(c-W*grav<0||c-W*grav>=NC?c:c-W*grav);
      if(!side&&abs(vy)>.6)impact(p,r,vy,den);
      const f=1-Math.max(.05,.25/(.5+den/3));vx*=f;vy=vy*f-grav*G*DN[u]/den/n;if(tug){vx-=gx*DN[u]/den/n;vy-=gy*DN[u]/den/n;}if(WET[j]){const q=(1-f)/f*Math.min(6,den/DN[u]);VX[j]=clampV(VX[j]+vx*q);VY[j]=clampV(VY[j]+vy*q);}else VX[j]+=vx*.05;}
    swap(c,j);c=j;a=p;b=r;if(wet&&q>=2+abs(vy)*.5)break;
  }
  if(abs(vx)<.02)vx=0;VX[c]=vx;VY[c]=vy;
}

/* ---------- air: pressure waves on a coarse grid ---------- */
// air pumped into (or out of) each closed container, in cells of ordinary air, spread evenly through it; and which coarse cells are closed in
const airAt=i=>env.ox&&(!pumped||RP[CI[i]]>-.75*atm); // enough air here to burn?
function pump(i,way){const c=CI[i];if(!AIRM||BLK[c])return;wake(i);
  if(way<0&&T[i]&&!F[i]&&T[i]!==FIRE&&T[i]!==PLAS&&stateOf(T[i],K[i],i)===3&&R()<.12)put(i,0,K[i]); // gas goes up the pipe as well
  if(SHUT[c]===1){const p=Math.max(0,atm+RP[c]);if(way>0){if(p<atm+400)PMP[c]+=.9*Math.max(1,p*.05);}else PMP[c]-=.9*p;pumped=true;}
}
// in the open the air just streams away from the nozzle, or towards it: the drag moves light things more than heavy ones, and walls are in the way
function gust(x,y,size,way){if(!AIRM||x<0||y<0||x>=W||y>=Hh||SHUT[CI[y*W+x]])return;const far=size*5+24,rays=Math.min(140,24+size*5),off=R()*6.283;
  for(let q=0;q<rays;q++){const g=off+q/rays*6.283,dx=Math.cos(g),dy=Math.sin(g);let v=1;
    for(let d=1;d<far&&v>.05;d++){const a=Math.round(x+dx*d),b=Math.round(y+dy*d);if(a<0||b<0||a>=W||b>=Hh)break;const j=b*W+a,t=T[j];if(!t)continue;if(F[j])break;const f=way*v*(1-d/far)*(d<size?.6:1);wake(j);
      if(stateOf(t,K[j],j)===3){if(R()<.5)drift(j,a,b,dx*f*5,dy*f*5);v*=.97;continue;}
      if(way<0&&d<=size+2){VX[j]*=.6;VY[j]*=.6;continue;}const u=f*2/(.4+Math.min(20,DN[t]));VX[j]=clampV(VX[j]+dx*u);VY[j]=clampV(VY[j]+dy*u-abs(u)*R()*.7*grav);v*=.88;/* gusts lift grains off the ground */}}}
function field(){for(let c=0;c<AP.length;c++){const P=Math.max(pumped&&RP[c]<0?Math.max(atm*.006,Math.min(atm*.1,atm+RP[c])):atm*.1,atm+AP[c]+RP[c]);PT[c]=P;LP[c]=P===atm?LPA:Math.log(P);}}
const strain=(x,y)=>{const a=x>>2,b=y>>2;let m=abs(RP[b*PW+a]);for(let d=0;d<4;d++){const p=a+DX[d],q=b+DY[d];if(p>=0&&q>=0&&p<PW&&q<PH2)m=Math.max(m,abs(RP[q*PW+p]));}return m;};
// closed containers: gas inside obeys P = nT/V, so heating or boiling builds pressure until something gives
let SEEN,VV,VS2,FS2,RP0; // squares looked at since the last count, and each coarse cell's free room and gas
// open sides: what reaches one is gone. Solid pieces slide out whole and go once nothing of them is left in view
const beyond=(x,y)=>!(y<0&&!(edges&1)||x>=W&&!(edges&2)||y>=Hh&&!(edges&4)||x<0&&!(edges&8));
function drain(){const go=(i,y)=>{if(!T[i]||F[i])return;T[i]=0;A[i]=0;L[i]=0;C[i]=0;WET[i]=0;MELT[i]=0;VX[i]=VY[i]=0;K[i]=AMB[y];wake(i);},z=(Hh-1)*W;
  if(edges&1)for(let x=0;x<W;x++)go(x,0);if(edges&4)for(let x=0;x<W;x++)go(z+x,Hh-1);if(edges&8)for(let y=0;y<Hh;y++)go(y*W,y);if(edges&2)for(let y=0;y<Hh;y++)go(y*W+W-1,y);}
let vesLab=null;
function vessels(){
  const n=PW*PH2,lab=new Int32Array(n),old=RP.slice(),sum=[0],vol=[0],size=[0];let l=0;RP.fill(0);
  for(let c=0;c<n;c++){if(BLK[c]||!SEEN[CT[c]])continue;const a=c%PW,b=c/PW|0;let v=0,s=0;for(let y=b*4;y<Math.min(Hh,b*4+4);y++)for(let x=a*4;x<Math.min(W,a*4+4);x++){const i=y*W+x,t=T[i];if(!t){v++;s+=K[i]/airK()*atm;}else if(stateOf(t,K[i],i)===3){v++;s+=BL[t]<airK()&&t!==I.REFR?K[i]/airK()*atm:K[i]/300*45;}}VV[c]=v;VS2[c]=s;}
  let out=0;if(edges)for(let c=0;c<n;c++){const a=c%PW;if(!BLK[c]&&(edges&1&&c<PW||edges&4&&c>=n-PW||edges&8&&!a||edges&2&&a===PW-1)){lab[c]=1;FS2[out++]=c;}} // whatever is joined to an open side is outside air
  const led=out>0;
  for(let s=0;s<n;s++){let p=0;if(out){p=out;out=-1;s=-1;}else if(BLK[s]||lab[s])continue;l++;let sm=0,vl=0,sz=0;if(!p){FS2[p++]=s;lab[s]=l;}else out=0;
    while(p){const c=FS2[--p],a=c%PW;sz++;sm+=VS2[c];vl+=VV[c];
      if(a&&!BLK[c-1]&&!lab[c-1]){lab[c-1]=l;FS2[p++]=c-1;}if(a<PW-1&&!BLK[c+1]&&!lab[c+1]){lab[c+1]=l;FS2[p++]=c+1;}if(c>=PW&&!BLK[c-PW]&&!lab[c-PW]){lab[c-PW]=l;FS2[p++]=c-PW;}if(c<n-PW&&!BLK[c+PW]&&!lab[c+PW]){lab[c+PW]=l;FS2[p++]=c+PW;}}
    sum[l]=sm;vol[l]=vl;size[l]=sz;}
  let main=1;if(!led)for(let q=2;q<=l;q++)if(size[q]>size[main])main=q;regions=l-1;
  for(let c=0;c<n;c++)SHUT[c]=lab[c]&&lab[c]!==main?1:0;
  for(let c=0;c<n;c++)if(BLK[c]){const a=c%PW;let q=2;for(let e=0;e<4;e++){if(e===0?!a:e===1?a===PW-1:e===2?c<PW:c>=n-PW)continue;const d=e===0?c-1:e===1?c+1:e===2?c-PW:c+PW;if(SHUT[d]===1){q=2;break;}if(lab[d]===main)q=0;}SHUT[c]=q;} // the air right against the inside of a wall, or in a gap within one, is indoors too
  if(pumped){const ex=new Float32Array(l+1);for(let c=0;c<n;c++)if(PMP[c]){if(SHUT[c]===1)ex[lab[c]]+=PMP[c];else PMP[c]=0;}pumped=false;
    for(let q=1;q<=l;q++)if(ex[q]){ex[q]=Math.max(ex[q],-sum[q]*.995);sum[q]+=ex[q];if(Math.abs(ex[q])>.01)pumped=true;}for(let c=0;c<n;c++)if(SHUT[c]===1)PMP[c]=ex[lab[c]]/size[lab[c]];}
  let wetP=false;const fresh=tick-NUM[117]<6;for(let c=0;c<n;c++){const q=lab[c];if(BLK[c]){RP[c]=0;continue;}const k=fresh?PKR[c]:0;if(k&&(!q||q===main)){RP[c]=k;wetP=true;continue;}if(PKH[c]&&(!q||q===main)){RP[c]=0;continue;}if(!q||q===main){if(old[c]>.5||old[c]<-.3)AP[c]+=Math.min(60,old[c]);RP[c]=0;}else{const want=vol[q]?Math.max(-atm*(PMP[c]<0?.995:.9),Math.min(2000,sum[q]/vol[q]-atm)):0;RP[c]=old[c]+(want-old[c])*.25;if(RP[c]>12||RP[c]<-12||PMP[c]&&abs(want-old[c])>.02)AW[CT[c]]=30;/* the walls feel it even where nothing moves */}}
  vesLab=lab;for(let c=0;c<n;c++)PKH[c]=fresh&&PKR[c]?1:0;if(wetP)regions=Math.max(1,regions);
  if(regions)for(let c=0;c<n;c++)if(BLK[c]){const a=c%PW;let m=0;const far=v=>{if(abs(v)>abs(m))m=v;};if(a&&!BLK[c-1])far(RP[c-1]);if(a<PW-1&&!BLK[c+1])far(RP[c+1]);if(c>=PW&&!BLK[c-PW])far(RP[c-PW]);if(c<n-PW&&!BLK[c+PW])far(RP[c+PW]);RP[c]=m;}
}
/* air shut in by a piece that moves. The passes above count empty cells, so a piston would simply make them vanish: here what it squeezes out of the way stays in, as extra pressure, and warms up as squeezed air does
   (heat rises with the squeeze to the power 0.4). Both come back out when the piece lets go. Only a room that a loose piece closes off counts, so pouring sand into a jar does not blow it up */
let sqLab=null,sqR=[];const unpack=()=>{sqLab=null;sqR=[];};
function packAir(lab){if(!regions){sqLab=null;sqR=[];return;}const n=PW*PH2,r=[],was=sqLab,old=sqR;const at=l=>r[l]||(r[l]={v:0,n:0,c:[],e:0,h:1,loose:false,from:new Map()});
  const room=c=>{let v=0,ch=false;const a=c%PW,b=c/PW|0;for(let y=b*4;y<Math.min(Hh,b*4+4);y++)for(let x=a*4;x<Math.min(W,a*4+4);x++){const i=y*W+x,t=T[i];if(!t||PH[t]===3||F[i]===0&&stateOf(t,K[i],i)===3)v++;else if(F[i]===2&&!ch){const b=bod.get(B[i]);ch=!!b&&!b.net&&!b.sim;}}return[v,ch];}; /* a piece that has bent no longer fits closely enough to seal */
  for(let c=0;c<n;c++){if(SHUT[c]!==1||BLK[c]||!lab[c])continue;const q=at(lab[c]);q.n++;q.c.push(c);if(was&&was[c])q.from.set(was[c],(q.from.get(was[c])||0)+1);}
  for(let l=0;l<r.length;l++){const q=r[l];if(!q)continue;const seen=new Set(q.c);for(const c of q.c){const a=c%PW;for(const d of [a?c-1:-1,a<PW-1?c+1:-1,c>=PW?c-PW:-1,c<n-PW?c+PW:-1])if(d>=0&&BLK[d])seen.add(d);}for(const c of seen){const [v,ch]=room(c);q.v+=v;if(ch)q.loose=true;}q.all=seen;}
  /* a room that falls into two has not been squeezed: what counts is all that became of it, with what has opened to the outside */
  const now=[],kids=[];if(was)for(let c=0;c<n;c++)if(was[c]&&old[was[c]]&&SHUT[c]!==1&&!BLK[c])now[was[c]]=(now[was[c]]||0)+room(c)[0];
  for(const q of r)if(q&&q.from.size){q.o=[...q.from].sort((a,b)=>b[1]-a[1])[0][0];if(old[q.o]){now[q.o]=(now[q.o]||0)+q.v;kids[q.o]=(kids[q.o]||0)+1;}}
  for(let l=0;l<r.length;l++){const q=r[l];if(!q||!q.from.size)continue;const o=q.o,p0=old[o];if(!p0)continue;let had=0;for(const k of q.from.keys())if(k!==o&&old[k]&&!now[k])had+=old[k].v;/* and two that grow together have not been let out */
    const part=q.v/(now[o]||1),p={v:(p0.v+had)*part,e:p0.e*part,h:p0.h,p:(p0.p||0)*part,n:p0.n*part,per:p0.per};q.e=p.e;q.h=p.h;if(!q.loose||!p.v||!q.v)continue;
    const less=p.v-q.v,moved=abs(less)>=2;if(!moved&&!q.e){q.v=p.v;continue;}if(!moved)q.v=p.v;
    /* e counts the air cells squeezed out of sight. They push as hard as the air still showing, at the same heat */
    const small=q.v<90||q.v<q.n*4,/* a pocket this small, or no more than a seam, leaks past the piece and gives its heat to the walls at once */e=small?q.e*.5:moved?Math.max(0,q.e+less):q.e,f=small?1:moved?Math.max(1/q.h,Math.pow(p.v/q.v,.4)):1;q.e=e;q.h=small?1:q.h*f;let sum=0,m=0;
    for(const c of q.all){const a=c%PW,b=c/PW|0;for(let y=b*4;y<Math.min(Hh,b*4+4);y++)for(let x=a*4;x<Math.min(W,a*4+4);x++){const i=y*W+x,t=T[i];if(!t||PH[t]===3||F[i]===0&&stateOf(t,K[i],i)===3){if(f!==1){K[i]=Math.min(4000,K[i]*f);warm(i);if(t)wake(i);}sum+=K[i];m++;}}}
    const add=m?e*atm*sum/m/airK():0,gone=(p.per||0)*Math.max(0,p.n-(q.from.get(o)||0)),d=add-(p.p||0)+gone;q.p=add;if(abs(d)>1e-3){for(const c of q.c){PMP[c]+=d/q.n;if(moved)RP[c]+=d/q.v+(f-1)*atm*sum/m/airK()/f;}pumped=true;}}
  for(const q of r)if(q)q.per=PMP[q.c[0]];/* what a cell held when the piece slid over it goes back to the rest of the room */
  sqLab=lab.slice();sqR=r;}
function air(){if(rust){tell();RS.air();pumped=NUM[17]>0;regions=NUM[18];}else airJs();if(tick%4===1&&AIRM)packAir(rust?new Int32Array(MEMO.buffer,MAP.at.LAB,PW*PH2):vesLab);}
// see waves() in air.rs: the wave itself is in APW, AUW, AVW, what things feel of it over the step in AP, AU, AV
function wavesJs(n){const suck=[],f=Math.fround,low=f(-atm/20);let x0=PW,x1=-1,y0=PH2,y1=-1,felt=false;for(let b=0,c=0;b<PH2;b++)for(let a=0;a<PW;a++,c++){const v=AP[c],o=APO[c];if(v||o)felt=true;if(v!==o){let d=v-o;if(v*o<0){APW[c]=0;d=v;}else if(abs(v)<abs(o)){APW[c]*=v/o;d=0;}if(d<0&&suck.length<4096){suck.push([c,f(d/20)]);if(a<x0)x0=a;if(a>x1)x1=a;if(b<y0)y0=b;y1=b;}else APW[c]+=d;}const q=APW[c];if(q>.01||q<-.01){if(a<x0)x0=a;if(a>x1)x1=a;if(b<y0)y0=b;y1=b;}}
  if(felt){AP.fill(0);AU.fill(0);AV.fill(0);}if(x1<0){if(felt){APW.fill(0);AUW.fill(0);AVW.fill(0);APO.fill(0);}return;}
  for(let c=0;c<n;c++){AMU[c]=c%PW<PW-1&&!BLK[c]&&!BLK[c+1]?THK[c]||THK[c+1]?.1:.985:0;AMV[c]=c<n-PW&&!BLK[c]&&!BLK[c+PW]?THK[c]||THK[c+PW]?.1:.985:0;}
  for(let z=0;z<20;z++){x0=Math.max(0,x0-3);x1=Math.min(PW-1,x1+3);y0=Math.max(0,y0-3);y1=Math.min(PH2-1,y1+3);for(const [c,d] of suck)APW[c]+=d;
    for(let s=0;s<2;s++){
      for(let b=y0;b<=y1;b++)for(let a=x0;a<=x1;a++){const c=b*PW+a,q=APW[c];AUW[c]=AMU[c]?f(f(AUW[c]+f(f(q-APW[c+1])*.5))*AMU[c]):0;AVW[c]=AMV[c]?f(f(AVW[c]+f(f(q-APW[c+PW])*.5))*AMV[c]):0;}
      for(let b=y0;b<=y1;b++)for(let a=x0;a<=x1;a++){const c=b*PW+a;APW[c]=f(f(APW[c]-f(.5*f(f(f(AUW[c]-(a?AUW[c-1]:0))+AVW[c])-(b?AVW[c-PW]:0))))*f(.982));}
      if(edges){if(edges&1&&!y0)for(let a=x0;a<=x1;a++)APW[a]*=.5;if(edges&4&&y1===PH2-1)for(let a=x0;a<=x1;a++)APW[n-PW+a]*=.5;if(edges&8&&!x0)for(let b=y0;b<=y1;b++)APW[b*PW]*=.5;if(edges&2&&x1===PW-1)for(let b=y0;b<=y1;b++)APW[b*PW+PW-1]*=.5;}}
    for(let b=y0;b<=y1;b++)for(let a=x0;a<=x1;a++)RP0[b*PW+a]=APW[b*PW+a];
    for(let b=y0;b<=y1;b++)for(let a=x0;a<=x1;a++){const c=b*PW+a,k=RP0[c];let q=0;if(a>x0&&AMU[c-1]>.5)q=f(q+f(RP0[c-1]-k));if(a<x1&&AMU[c]>.5)q=f(q+f(RP0[c+1]-k));if(b>y0&&AMV[c-PW]>.5)q=f(q+f(RP0[c-PW]-k));if(b<y1&&AMV[c]>.5)q=f(q+f(RP0[c+PW]-k));const v=f(k+f(q*f(.1)));APW[c]=v;AP[c]+=v<low?low:v;AU[c]+=AUW[c];AV[c]+=AVW[c];SWRL[c]+=f(f(abs(AUW[c])+abs(AVW[c]))*f(.1));}}
  APO.set(AP);}
function airJs(){
  const n=PW*PH2;for(let t=0;t<NT;t++)if(RUN[t]||HRUN[t])SEEN[t]=1;
  if(!AIRM){for(const a of [AP,AU,AV,RP,APW,AUW,AVW,APO,SWRL])a.fill(0);field();return;}
  let puff=tick%4===1;for(let c=0;c<n&&!puff;c++)puff=abs(AP[c]-APO[c])>1;if(puff){for(let b=0;b<PH2;b++)for(let a=0;a<PW;a++){if(!SEEN[CT[b*PW+a]])continue;let c=0,z=0;for(let y=b*4;y<Math.min(Hh,b*4+4);y++)for(let x=a*4;x<Math.min(W,a*4+4);x++){const i=y*W+x,t=T[i];if(F[i]){c++;z++;}else if(t&&PH[t]!==3&&stateOf(t,K[i],i)!==3)z++;}BLK[b*PW+a]=c>=4?1:0;THK[b*PW+a]=z>=10?1:0;}}
  if(tick%4===1){vessels();SEEN.fill(0);}
  for(let c=0;c<n;c++){const v=SWRL[c];if(v)SWRL[c]=v<.001?0:v*.9;}wavesJs(n);
  field();
}

/* ---------- chunks: rigid pieces that fall, tip, float, carry load and break ---------- */
const FRAG=new Set(['GLASS','SALT','ICE9','S','P','I','DILI'].map(k=>I[k]));
// strength: [compression, tension] in the same units as density x height, so a pillar's own weight counts against it
const MPA=600,STR=[],WALLS=[];{const wide=(q,a,b=a)=>q.split(' ').forEach(k=>{STR[I[k]]=[a,b];});
  for(const m of M)if(m)STR[m.id]=METAL[m.id]?(EP[m.id]<-2.5?[200,200]:[2600,2600]):[1200,200];
  wide('W Re Os Ir STEEL STAIN',10000);wide('Ti Mo Ta Nb V Hf',7500);wide('Cr Ni Co U Rh Ru',5200);wide('Fe BRONZE',4600);wide('BRASS Al Cu Zr Pt Pd Mn Mg',3400);wide('Ag Zn',2200);wide('Au',1500);wide('Pb Sn Tl SOLDER Bi AMAL',850);wide('MAGN',5200);/* checked against measured hardness */wide('Be',5200);wide('Al Mg',2600);wide('Cd Ca Eu Yb',1400);wide('In Ga',300);wide('ALLOY',5000);
  wide('WOOD',1700);wide('PLANT',500);wide('GEL',60);wide('BONE',2600,1200);wide('STONE',5000,900);wide('GLASS',5000,1000);wide('H2O',700,200);wide('SAND RUST ASH',800,120);wide('C',2500,500);wide('MITH UNOB',30000);wide('ADAM VIB BESK',1e9);}
// metals keep their strength up to about a third of their melting temperature, then lose it fast: steel is down to half at some 600 °C. Figures are relative to room temperature
const softAt=x=>{const a=x*x*4,b=a*a;return 1/(1+b*b*a);},SROOM=new Float32Array(N).fill(1),METALLIC=new Uint8Array(N);for(const m of M)if(m&&m.ml>0&&m.ml<8e9&&(METAL[m.id]||CD[m.id]===1&&!NOBLE[m.id])){METALLIC[m.id]=1;SROOM[m.id]=softAt(293/m.ml);}
// concrete falls apart in a fire long before it melts: its cement lets go of the water in it (about 45% left at 600 degrees, next to nothing at 1000)
const hotStone=k=>k<570?1:k<870?1-(k-570)/300*.55:k<1070?.45-(k-870)/200*.3:Math.max(.03,.15-(k-1070)/200*.11);
const strength=(t,k,q)=>{const m=ML[t];if(t===WATER)return STR[t][q];/* ice holds right up to melting */if(t===I.CONC)return STR[t][q]*hotStone(k);if(t===I.RESS)return STR[t][q]*Math.max(.03,Math.min(1,1-(k-370)/60));if(t===I.SPNG)return STR[t][q];if(t===I.GLASS)return STR[t][q]*(k<800?1:Math.max(5e-5,Math.exp((800-k)/40)));/* glass has no melting point: from about 530 C it turns softer and softer, like toffee */if(METALLIC[t])return STR[t][q]*Math.max(.02,Math.min(1,softAt(k/m)/SROOM[t]));return STR[t][q]*(m>8e9?1:Math.max(.03,1-Math.max(0,k/m-.35)/.6));};
const ELAS=new Uint8Array(N);ELAS[I.GEL]=1;ELAS[I.SPNG]=2; // these never grow into one piece with anything else
function flood(i,from,to){const st=[i],out=[];B[i]=to;while(st.length){const c=st.pop();out.push(c);const x=c%W;for(const j of [x?c-1:-1,x<W-1?c+1:-1,c-W,c+W])if(j>=0&&j<NC&&F[j]===2&&B[j]===from&&T[j]&&ELAS[T[j]]===ELAS[T[c]]){B[j]=to;st.push(j);}}return out;}
const freshB=()=>{do nextB=nextB%65000+1;while(bod.has(nextB)||nextB===held||mpc.n&&nextB===mpc.id);return nextB;};
let MK=new Int32Array(0),mkN=0,SV=new Float32Array(0);

// a body keeps its own upright copy of its cells; the grid only shows that copy at the current position and angle
function build(cells,id){let a=W,b=Hh,c=0,d=0;for(const g of cells){const x=g%W,y=g/W|0;a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,y);d=Math.max(d,y);}
  const n=cells.length,o={id,w:c-a+1,h:d-b+1,n,tx:new Int32Array(n),ty:new Int32Array(n),t:new Uint16Array(n),a:new Uint16Array(n),k:new Float32Array(n),l:new Float32Array(n),c:new Uint8Array(n),on:new Uint8Array(n).fill(1),offX:new Float32Array(d-b+1),offY:new Float32Array(c-a+1),sX:new Float32Array(d-b+1),sY:new Float32Array(c-a+1),bent:false,lx:null,ly:null,draw:Int32Array.from(cells),di:Int32Array.from(cells,(_,i)=>i),x:0,y:0,th:0,vx:0,vy:0,om:0,m:0,I:0,cx:0,cy:0,load:[],next:[],cool:0,still:0,age:0};
  cells.forEach((g,i)=>{o.tx[i]=g%W-a;o.ty[i]=(g/W|0)-b;});pull2(o);o.kr=o.k.slice();geom(o);props(o);o.x=a+o.cx;o.y=b+o.cy;bod.set(id,o);return o;}
function geom(b){const n=b.n;b.lx=new Float32Array(n);b.ly=new Float32Array(n);if(b.net){netGeom(b);return;}for(let i=0;i<n;i++){b.lx[i]=b.tx[i]+b.offX[b.ty[i]];b.ly[i]=b.ty[i]+b.offY[b.tx[i]];}}
function pull2(b){for(let q=0;q<b.draw.length;q++){const g=b.draw[q],i=b.di[q];if(!b.on[i]||!T[g]||B[g]!==b.id&&(ELAS[b.t[i]]||F[g]===2))continue;/* another piece is drawn over it: that is not what it is made of */b.t[i]=T[g];b.a[i]=A[g];b.k[i]=K[g];b.l[i]=L[g];b.c[i]=C[g];}}
function props(b){ // mass, centre, inertia and outline
  const G2=new Int32Array(b.w*b.h).fill(-1);let m=0,sx=0,sy=0,n=0;
  for(let i=0;i<b.n;i++)if(b.on[i]){const w=Math.min(25,DN[b.t[i]])+HELD(b,i);G2[b.ty[i]*b.w+b.tx[i]]=i;m+=w;sx+=w*b.lx[i];sy+=w*b.ly[i];n++;}
  const ox=b.cx,oy=b.cy,had=b.m>0;b.G=G2;b.m=Math.max(m,.001);b.cx=sx/b.m;b.cy=sy/b.m;b.live=n;
  if(had){const c=Math.cos(b.th),s=Math.sin(b.th),dx=b.cx-ox,dy=b.cy-oy,rx=c*dx-s*dy,ry=s*dx+c*dy;b.x+=rx;b.y+=ry;b.vx-=b.om*ry;b.vy+=b.om*rx;}
  let J=0,rad=1;b.edge=[];
  for(let i=0;i<b.n;i++)if(b.on[i]){const x=b.tx[i],y=b.ty[i],u=b.lx[i]-b.cx,v=b.ly[i]-b.cy,r=u*u+v*v;J+=(Math.min(25,DN[b.t[i]])+HELD(b,i))*(r+.17);if(r>rad)rad=r;
    const r1=x===b.w-1||G2[y*b.w+x+1]<0,l1=x===0||G2[y*b.w+x-1]<0,d1=y===b.h-1||G2[(y+1)*b.w+x]<0,u1=y===0||G2[(y-1)*b.w+x]<0,nx=(r1?1:0)-(l1?1:0),ny=(d1?1:0)-(u1?1:0);
    if(nx||ny)b.edge.push(i,nx,ny);if(u1&&d1)b.edge.push(i,0,1,i,0,-1);if(l1&&r1)b.edge.push(i,1,0,i,-1,0); /* one grain thick: it can touch on both sides */}
  b.I=Math.max(J,b.m*.3);b.rad=Math.sqrt(rad)+1;b.still=0;}
function part(b,list){ // split some cells of b off as a new body in the same pose
  const id=freshB(),n=list.length,map=new Int32Array(b.n).fill(-1),o={...b,id,n,on:new Uint8Array(n).fill(1),draw:[],di:[],load:[],next:[],cool:4,still:0,age:0};
  for(const f of ['offX','offY','sX','sY'])o[f]=b[f].slice();for(const f of ['tx','ty','t','a','k','kr','l','c'])o[f]=new b[f].constructor(n);
  list.forEach((i,q)=>{map[i]=q;for(const f of ['tx','ty','t','a','k','kr','l','c'])o[f][q]=b[f][i];});
  for(let q=0;q<b.draw.length;q++){const z=map[b.di[q]];if(z>=0){o.draw.push(b.draw[q]);o.di.push(z);B[b.draw[q]]=id;}}
  o.draw=Int32Array.from(o.draw);o.di=Int32Array.from(o.di);bod.set(id,o);if(b.net)netPart(b,o);geom(o);props(o);if(o.net)netFit(o);if(o.sim){for(let i=0;i<o.net.n;i++)o.sim.im[i]=o.net.m[i]>0?1/Math.max(.4,o.net.m[i]):0;netPose(o);}return o;}
function crumble(b){if(!b.net&&!shed(b))return;const seen=new Uint8Array(b.n),mine=[],twice=[];for(let q=0;q<b.draw.length;q++){const g=b.draw[q];if(F[g]!==2||B[g]!==b.id)continue;if(seen[b.di[q]])twice.push(g);else{seen[b.di[q]]=1;mine.push(g);}}
  for(let i=0;i<b.n;i++)if(b.on[i]&&!seen[i]){if(twice.length){const g=twice.pop();T[g]=b.t[i];A[g]=b.a[i];K[g]=b.k[i];L[g]=b.l[i];C[g]=b.c[i];mine.push(g);}else if(embers.length<6000){const c=Math.cos(b.th),s=Math.sin(b.th),u=b.lx[i]-b.cx,v=b.ly[i]-b.cy;embers.push({x:Math.max(.5,Math.min(W-.5,b.x+.5+c*u-s*v)),y:Math.min(Hh-.5,b.y+.5+s*u+c*v),vx:b.vx,vy:b.vy,t:b.t[i],a:b.a[i],w:b.l[i],k:b.k[i],l:900});}else OWED[b.t[i]]++;} /* a stretched cell is drawn twice but is one grain, and a squeezed one not at all: those get the spare places */
  for(const g of twice){F[g]=0;T[g]=0;}for(const g of mine){const rx=g%W-b.x,ry=(g/W|0)-b.y;F[g]=0;VX[g]=b.vx-b.om*ry+(R()-.5)*.6;VY[g]=b.vy+b.om*rx;}bod.delete(b.id);}
function separate(b,side){ // regroup what is still joined; side (optional) marks which half of a crack each cell is on
  const seen=new Uint8Array(b.n),out=[];
  for(let s=0;s<b.n;s++){if(!b.on[s]||seen[s])continue;const st=[s],l=[];seen[s]=1;
    while(st.length){const i=st.pop();l.push(i);const x=b.tx[i],y=b.ty[i];for(let d=0;d<4;d++){const p=x+DX[d],q=y+DY[d];if(p<0||q<0||p>=b.w||q>=b.h)continue;const j=b.G[q*b.w+p];if(j>=0&&b.on[j]&&!seen[j]&&(!side||side[i]===side[j])&&!(b.net&&torn(b,i,j))){seen[j]=1;st.push(j);}}}
    out.push(l);}
  if(out.length===1&&!side){if(out[0].length<7){crumble(b);return [];}props(b);return [b];}
  const made=out.map(l=>part(b,l));bod.delete(b.id);
  return made.filter(o=>{if(o.live<7||!o.draw.length){crumble(o);return false;}return true;});}
let gelOff=-1;const offGel=v=>{gelOff=v?GEL:-1;NUM[120]=v?GEL:-1;NUM[129]=v?I.SPNG:-1;}; // while the other pieces move, gel is not in their way: what they do to each other is worked out by the gel (see gel.js)
const solidFor=(x,y,id)=>{if(x<0||y<0||x>=W||y>=Hh)return!(edges&&beyond(x,y));const j=y*W+x;if(!T[j]||F[j]===2&&(B[j]===id||gelOff>=0&&ELAS[T[j]]))return false;return F[j]>0||stateOf(T[j],K[j],j)===1||jams(j);};
// loose ground only holds so much: past its yield load grains are shoved aside and the piece digs in. Deeper ground holds more
const GRIP=[];for(const m of M)if(m)GRIP[m.id]=Math.max(14,Math.min(130,34*Math.sqrt(m.den/1.5)));GRIP[I.SAND]=36;GRIP[I.SOIL]=26;GRIP[I.ASH]=9;GRIP[I.SEED]=10;GRIP[I.H2O]=13;GRIP[I.PLANT]=9;GRIP[I.FLUB]=200;
const loose=j=>T[j]>0&&!F[j]&&(stateOf(T[j],K[j],j)===1||jams(j))&&!HARD[T[j]];
function bed(b,l){let low=null,any=false;for(const p of l){p.soft=p.j>=0&&loose(p.j);if(p.soft){any=true;p.deep=false;if(!low||p.gy*grav>low.gy*grav)low=p;}}if(!any)return false;
  let top=0,n=0;for(const x of [b.lo-4,b.hi+4]){if(!(x>=0&&x<W))continue;let y=low.gy,q=0;while(y>=0&&y<Hh&&q<400&&loose(y*W+x)){y-=grav;q++;}top+=y+grav*(q?1:0);n++;}top=n?top/n:low.gy;
  const s=Math.max(1,b.nc/l.length);for(const p of l)if(p.soft)p.max=GRIP[T[p.j]]*((T[p.j]===I.SOIL||T[p.j]===I.SAND)&&L[p.j]>=1?L[p.j]>=2.5?.4:1.15:1)*(1+Math.max(0,(p.gy-top)*grav)*.34)*s;return true;}
/* Plastic flow: metal takes only so much pressure where it touches something. Past that it gives, and what was in the way is squeezed out beside the contact.
   The limit is 5 times its strength, about what a hardness test gives and a bit more, since pieces fall far here, so it falls with heat: lead and gold mould at room temperature, steel when it glows. */
const yieldOf=(t,k)=>METALLIC[t]&&DUC[t]>=8&&ducOf(t,k)>=4?5*strength(t,k,0):1e9,SOFTY=13500;
/* What a contact feels of a metal piece whose skin has gone cold (or stayed cold) over a hot, soft inside. A skin of thickness h under a contact with half width D carries only its share (h/D) squared,
   so a broad face goes by what lies beneath, and a small one mostly by the skin. nx,ny points into the piece. */
function yieldAt(b,i,nx,ny){const t=b.t[i],y0=yieldOf(t,b.k[i]);if(y0>=1e9||b.k[i]>ML[t]*.72)return y0;const D=Math.min(12,(b.nc||0)>>1);if(D<2)return y0;const c=Math.cos(b.th),s=Math.sin(b.th),u=c*nx+s*ny,v=c*ny-s*nx;let a=0,w=0;
  for(let d=0;d<D;d++){const x=Math.round(b.tx[i]+u*d),y=Math.round(b.ty[i]+v*d);if(x<0||y<0||x>=b.w||y>=b.h)break;const j=b.G[y*b.w+x];if(j<0||!b.on[j]||b.t[j]!==t)break;a+=Math.min(y0,yieldOf(t,b.k[j]))*(d+.5);w+=d+.5;}return w>0?Math.min(y0,a/w):y0;}
// a grain that speaks for the whole piece: one from its middle, not from its skin
const heart=b=>{const a=b.di[0],m=b.di[b.di.length>>1];return b.t[a]===b.t[m]?m:a;};
const local=(b,x,y)=>{const c=Math.cos(b.th),s=Math.sin(b.th);return[c*x+s*y,c*y-s*x];};
function widen(b,p){const w=b.w+2*p,h=b.h+2*p,G2=new Int32Array(w*h).fill(-1);for(let y=0;y<b.h;y++)G2.set(b.G.subarray(y*b.w,y*b.w+b.w),(y+p)*w+p);b.G=G2;
  for(let i=0;i<b.n;i++){b.tx[i]+=p;b.ty[i]+=p;b.lx[i]+=p;b.ly[i]+=p;}for(const [f,n] of [['offX',h],['sX',h],['offY',w],['sY',w]]){const o=b[f],q=new Float32Array(n);q.fill(o[0],0,p);q.set(o,p);q.fill(o[o.length-1],p+o.length);b[f]=q;}b.cx+=p;b.cy+=p;b.w=w;b.h=h;}
/* the desk: the core works on one piece at a time, laid out in shared memory */
const desk=(k,Type,n=MAP.maxc)=>new Type(MEMO.buffer,MAP.at[k],n),DSK={t:desk('DT',Uint16Array),a:desk('DA',Uint16Array),c:desk('DC',Uint8Array),on:desk('DON',Uint8Array),k:desk('DK',Float32Array),l:desk('DL',Float32Array),lx:desk('DLX',Float32Array),ly:desk('DLY',Float32Array),tx:desk('DTX',Int32Array),ty:desk('DTY',Int32Array),draw:desk('DDRAW',Int32Array),di:desk('DDI',Int32Array),G:desk('DG',Int32Array,MAP.maxc*2),offX:desk('DOX',Float32Array,32768),offY:desk('DOY',Float32Array,32768)},
  DNEW=desk('DNEW',Int32Array),DNI=desk('DNI',Int32Array),DCOV=desk('DCOV',Int32Array),DVAC=desk('DVAC',Int32Array),DLIST=desk('DLIST',Int32Array),DTOP=desk('DTOP',Float64Array,MAP.maxc>>1);
const lay=(b,...q)=>{for(const f of q)DSK[f].set(b[f]);},unlay=(b,...q)=>{for(const f of q)b[f].set(DSK[f].subarray(0,b[f].length));},fits=b=>b.w*b.h<=MAP.maxc*2&&b.w<=32768&&b.h<=32768;
// squeeze the cells in list out of b; nx,ny points from the obstacle into the piece, wide is how broad the contact is. Returns how many found no way out
function flowOut(b,list,nx,ny,wide){if(b.net)bake(b);tell();const [u,v]=local(b,nx,ny),n=list.length;DLIST.set(list);NUM[64]=NUM[65]=0;
  for(let from=0,z=0;from>=0&&z<60&&fits(b);z++){lay(b,'tx','ty','on','G','offX','offY');from=RS.ooze(from,n,b.id,b.w,b.h,b.x,b.y,Math.cos(b.th),Math.sin(b.th),b.cx,b.cy,u,v,Math.max(1.5,wide*.3));unlay(b,'tx','ty','on','G');if(from>=0)widen(b,16);}
  if(NUM[64]){geom(b);props(b);}return NUM[65];}
/* Where two pieces overlap for a moment, only one can be drawn, and turning a piece shows some grains twice and others not at all. When a piece is about to be made anew from what is drawn,
   the grains that did not show come out at the nearest open spot, as hot as they were. OWED keeps count per material, so what was shown twice is taken off first. */
const OWED=new Int32Array(N);let outOf=null,outNo=0;
function unhide(b){if(!b.net&&!shed(b))return;pull2(b);const seen=new Uint8Array(b.n),off=new Map();for(let q=0;q<b.draw.length;q++){const g=b.draw[q];if(F[g]===2&&B[g]===b.id&&T[g]){off.set(T[g],(off.get(T[g])||0)-1);seen[b.di[q]]=1;}}
  for(let i=0;i<b.n;i++)if(b.on[i])off.set(b.t[i],(off.get(b.t[i])||0)+1);
  for(const [t,n] of off){OWED[t]+=n;
    if(n<-3&&OWED[t]<-3){let out=Math.min(-n,-OWED[t]);const mine=j=>j>=0&&j<NC&&F[j]===2&&B[j]===b.id;let rim=[];const free=j=>{const x=j%W;return !(x&&mine(j-1)&&x<W-1&&mine(j+1)&&mine(j-W)&&mine(j+W));};for(const j of b.draw)if(mine(j)&&T[j]===t&&free(j))rim.push(j);
      /* a stretched piece is drawn larger than what it is made of: it draws in from the rim */while(out>0&&rim.length){const next=[];for(const j of rim){if(out<=0)break;if(!mine(j)||T[j]!==t)continue;put(j,0,AMB[j/W|0]);F[j]=0;B[j]=0;wake(j);OWED[t]++;out--;const x=j%W;for(const o of [x?j-1:-1,x<W-1?j+1:-1,j-W,j+W])if(mine(o)&&T[o]===t)next.push(o);}rim=next;}}
    if(OWED[t]<=0)continue;const c=Math.cos(b.th),s=Math.sin(b.th);if(!outOf||outOf.length!==NC)outOf=new Int32Array(NC);const m=++outNo,st=[],who=[];
    for(let i=0;i<b.n;i++)if(b.on[i]&&!seen[i]&&b.t[i]===t){const u=b.lx[i]-b.cx,v=b.ly[i]-b.cy,x=Math.max(0,Math.min(W-1,Math.round(b.x+c*u-s*v))),y=Math.max(0,Math.min(Hh-1,Math.round(b.y+s*u+c*v))),j=y*W+x;who.push(i);if(outOf[j]!==m){outOf[j]=m;st.push(j);}}
    for(let q=0,z=0;q<st.length&&OWED[t]>0&&who.length;q++){const j=st[q],x=j%W;if(!T[j]){const i=who[z++%who.length];T[j]=t;A[j]=b.a[i];K[j]=b.k[i];L[j]=b.l[i];C[j]=b.c[i];F[j]=0;B[j]=0;MELT[j]=1;VX[j]=clampV(b.vx);VY[j]=clampV(b.vy);S[j]=stamp;wake(j);warm(j);setting.push(j);OWED[t]--;}
      for(const o of [x?j-1:-1,x<W-1?j+1:-1,j-W,j+W])if(o>=0&&o<NC&&outOf[o]!==m&&!HARD[T[o]]){outOf[o]=m;st.push(o);}}}}
// clean gold and indium have no skin of oxide: pressed together hard enough to flow, two pieces become one, cold
const COLDW=new Set([I.Au,I.In,I.CLAY]);
function coldWeld(b,o){const id=freshB();let at=-1;const m=b.m+o.m,vx=(b.vx*b.m+o.vx*o.m)/m,vy=(b.vy*b.m+o.vy*o.m)/m;for(const q of [b,o]){unhide(q);for(const g of q.draw)if(F[g]===2&&B[g]===q.id){B[g]=id;at=g;}bod.delete(q.id);}
  if(at<0)return;const cells=flood(at,id,-1&65535);if(!cells.length)return;const to=freshB();for(const g of cells)B[g]=to;const n=build(cells,to);n.vx=vx;n.vy=vy;}
// a soft piece that has bent far takes its new shape for good: every cell gets a place of its own again, so none is hidden behind another
function bake(b){const c=Math.cos(b.th),s=Math.sin(b.th);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<b.n;i++)if(b.on[i]){x0=Math.min(x0,b.lx[i]);x1=Math.max(x1,b.lx[i]);y0=Math.min(y0,b.ly[i]);y1=Math.max(y1,b.ly[i]);}
  x0=Math.floor(x0)-4;y0=Math.floor(y0)-4;const w=Math.ceil(x1)-x0+5,h=Math.ceil(y1)-y0+5,G2=new Int32Array(w*h).fill(-1),wait=[];
  for(let i=0;i<b.n;i++)if(b.on[i]){const x=Math.round(b.lx[i])-x0,y=Math.round(b.ly[i])-y0,j=y*w+x;if(G2[j]<0){G2[j]=i;b.tx[i]=x;b.ty[i]=y;}else wait.push(i,x,y);}
  for(let q=0;q<wait.length;q+=3){const i=wait[q],x=wait[q+1],y=wait[q+2];let r=1,ok=false;for(;r<60&&!ok;r++){let bd=1e9,bx=0,by=0;for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u+=abs(v)===r?1:2*r){const p=x+u,z=y+v;if(p<1||z<1||p>=w-1||z>=h-1||G2[z*w+p]>=0)continue;const d=u*u+v*v;if(d<bd){bd=d;bx=p;by=z;}}if(bd<1e9){G2[by*w+bx]=i;b.tx[i]=bx;b.ty[i]=by;ok=true;}}if(!ok)b.on[i]=0;}
  b.w=w;b.h=h;b.G=G2;b.offX=new Float32Array(h);b.offY=new Float32Array(w);b.sX=new Float32Array(h);b.sY=new Float32Array(w);b.bent=false;b.net=b.sim=null;b.kr=b.k.slice();b.hw=null;b.cx-=x0;b.cy-=y0;geom(b);props(b);}
// after a move: find what overlaps and let the softer side give
function mould(b,l){
  const c=Math.cos(b.th),s=Math.sin(b.th),own=[],other=new Map();let nx=0,ny=0;for(const p of l)if(p.gave||!b.gives){nx+=p.nx*(p.jn+1e-6);ny+=p.ny*(p.jn+1e-6);}const m=Math.hypot(nx,ny);if(!m)return;nx/=m;ny/=m;
  tell();lay(b,'on','lx','ly');const n=RS.clash(b.n,b.id,b.x,b.y,c,s,b.cx,b.cy);
  for(let q=0;q<n;q++){const i=DLIST[q],g=DNEW[q],mine=yieldOf(b.t[i],b.k[i]);if(g>=0&&F[g]===2&&bod.has(B[g])){const it=yieldOf(T[g],K[g]);if(it<mine||it===mine&&it<1e9&&R()<.5){const q=other.get(B[g]);if(q)q.push(g);else other.set(B[g],[g]);continue;}}
    if(mine<1e9)own.push(i);}
  b.stuck=own.length?flowOut(b,own,nx,ny,b.nc):0;
  for(const [id,gs] of other){const o=bod.get(id);if(!o)continue;pull2(o);const at=new Set(gs),li=[];for(let q=0;q<o.draw.length;q++)if(at.has(o.draw[q])&&o.on[o.di[q]])li.push(o.di[q]);if(li.length){flowOut(o,li,-nx,-ny,b.nc);redraw(o);}}}
function touches(b){jam=newtOn&&Math.hypot(b.vx,b.vy)>1.1;
  const c=Math.cos(b.th),s=Math.sin(b.th),e=b.edge,out=[];
  for(let q=0;q<e.length;q+=3){const u=b.lx[e[q]]-b.cx,v=b.ly[e[q]]-b.cy,px=b.x+c*u-s*v,py=b.y+s*u+c*v,l=e[q+1]&&e[q+2]?.7071:1,ox=(c*e[q+1]-s*e[q+2])*l,oy=(s*e[q+1]+c*e[q+2])*l;
    const gx=Math.round(px+ox*.55),gy=Math.round(py+oy*.55);if(solidFor(gx,gy,b.id)&&!mpShove(b,gx,gy,ox,oy))out.push({px,py,ox,oy,gx,gy,i:e[q]});}
  b.nc=out.length;b.near=b.nc;if(out.length&&yieldAt(b,out[out.length>>1].i,-out[out.length>>1].ox,-out[out.length>>1].oy)<SOFTY){let n=0;for(let q=0;q<e.length;q+=3){const u=b.lx[e[q]]-b.cx,v=b.ly[e[q]]-b.cy,l=e[q+1]&&e[q+2]?1.2:1.7;if(solidFor(Math.round(b.x+c*u-s*v+(c*e[q+1]-s*e[q+2])*l),Math.round(b.y+s*u+c*v+(s*e[q+1]+c*e[q+2])*l),b.id))n++;}b.near=Math.max(n,b.nc);}
  let l=out;if(out.length>30){l=[];const st=out.length/28;let a=out[0],z=out[0],t=out[0],w=out[0];for(const p of out){if(p.px<a.px)a=p;if(p.px>z.px)z=p;if(p.py<t.py)t=p;if(p.py>w.py)w=p;}for(let q=0;q<28;q++)l.push(out[q*st|0]);l.push(a,z,t,w);l=[...new Set(l)];}
  for(const p of l){let nx=0,ny=0;for(let dy=-2;dy<3;dy++)for(let dx=-2;dx<3;dx++)if(solidFor(p.gx+dx,p.gy+dy,b.id)){nx-=dx;ny-=dy;}
    let m=Math.hypot(nx,ny);if(m<1||(nx*p.ox+ny*p.oy)/m>-.2){nx=-p.ox;ny=-p.oy;m=1;}p.nx=nx/m;p.ny=ny/m;p.deep=solidFor(Math.round(p.px),Math.round(p.py),b.id);
    const j=p.gx>=0&&p.gy>=0&&p.gx<W&&p.gy<Hh?p.gy*W+p.gx:-1;p.j=j;p.o=j>=0&&F[j]===2?bod.get(B[j]):null;p.jn=0;p.jt=0;p.mu=j>=0&&!F[j]?.55:rubOf(b.t[p.i],b.k[p.i],j);}
  greased(b,l);return l;}
/* A blow on something that is held in place. The wall can only push back as hard as the strip around the place that was hit can bear before it shears off, all the way through.
   When the blow is harder than that a plug comes out, and the piece goes on with what is left of its momentum. A soft slug cannot push harder than it takes to squash it (see p.top),
   so lead goes through a window but flattens on steel. */
function punch(b,l,share){let J=0,nx=0,ny=0;const hits=[];for(const p of l)if(p.j>=0&&p.jn>0&&F[p.j]===1&&!p.soft){J+=p.jn;nx+=p.nx*p.jn;ny+=p.ny*p.jn;hits.push(p);}
  if(!J)return false;const m=Math.hypot(nx,ny);if(m>=J*.5&&plug(b,hits,nx/m,ny/m,m,m,share))return true;
  // what only catches the rim of a hole breaks the rim off the way it is going
  const v=Math.hypot(b.vx,b.vy);if(v<1)return false;const ux=-b.vx/v,uy=-b.vy/v;if(nx*ux+ny*uy<=0)return false; /* it is already on its way back */return plug(b,hits,ux,uy,J,Math.max(0,nx*ux+ny*uy),share);}
// can a plug be driven out along -n? force: how hard the push is, m: what it took from the piece along n
function plug(b,hits,nx,ny,force,m,share){let a=1e9,z=-1;const flat=abs(nx)>abs(ny),d=flat?(nx>0?-1:1):(ny>0?-1:1),step=flat?d:d*W,at=new Map();
  for(const p of hits){const k=flat?p.gy:p.gx,g=flat?p.gx:p.gy;if(k<a)a=k;if(k>z)z=k;if(!at.has(k)||(g-at.get(k))*d<0)at.set(k,g);}
  const out=[],top=flat?Hh:W,held=j=>j<0||j>=NC||F[j]===1,cross=flat?W:1;let first=0,last=0,near=at.get(a);a=Math.max(0,a-1);z=Math.min(top-1,z+1); /* the plug is a little wider than what drives it out */for(let k=a;k<=z;k++){if(at.has(k))near=at.get(k);let i=flat?k*W+near:near*W+k,n=0;while(n<60){const x=i%W;if(i<0||i>=NC||flat&&(x===0||x===W-1))return false; /* it goes on beyond the edge of the world */const t=T[i];if(F[i]!==1){if(n||F[i]||!T[i])break;}else{if(FIX[t]||t===VIB)return false;const w=strength(t,K[i],1)*(METALLIC[t]?.58:cracked(i)?.35:1);if(k===a&&held(i-cross))first+=w;if(k===z&&held(i+cross))last+=w;out.push(i);} /* an edge that is broken already holds nothing */i+=step;n++;}
    if(n>=60)return false;}
  // two things have to hold: the push is harder than the edge can bear, and there is enough energy in it to shear the plug out over the whole thickness of the wall
  const can=(first+last)*G,vn=m/b.m-(b.vx*nx+b.vy*ny),work=can*out.length/(z-a+1);if(!out.length||force<=can*share||vn<=0||.5*b.m*vn*vn<=work)return false;
  let pm=0;for(const i of out)pm+=Math.min(25,DN[T[i]]);const v1=Math.sqrt(vn*vn-2*work/b.m)*b.m/(b.m+pm),back=v1+b.vx*nx+b.vy*ny;b.vx-=nx*back;b.vy-=ny*back;
  for(const i of out){F[i]=0;VX[i]=b.vx*(1+.4*R())+(R()-.5)*.8;VY[i]=b.vy*(1+.4*R())+(R()-.5)*.8;wake(i);}
  const c=out[out.length>>1];heard(T[c]===I.GLASS?'shatter':'snap',c%W,c/W|0,Math.sqrt(out.length),T[c]===I.GLASS?0:T[c]);return true;}
/* A blow on rock, concrete, glass and other brittle stuff that is too thick for a plug. The energy the piece has lost goes three ways. Up to a point the rock only flexes and gives it back. Of the rest,
   the softer of the two takes more: a lead slug spends most of it on squashing itself. What the rock gets crushes it at the contact and splits it off sideways towards the open surface, which costs
   less than going down, so the hole is wide and shallow. Energy: one pixel is 17 cm and a pixel a step 4.2 m/s, and to break up a cubic metre of hard rock takes some 10 MJ. The cracks that run on
   below cost next to nothing, but they weaken what they go through. */
const CRACK=7,CRISP=new Uint8Array(N),crisp1=(t,k)=>CRISP[t]===1&&stretchOf(t,k)<.012&&stateOf(t,k)===1,kinE=b=>.5*b.m*(b.vx*b.vx+b.vy*b.vy)+.5*b.I*b.om*b.om;
for(const k of 'STONE CONC CSTN GLASS SALT ICE9 DILI KRYP DIAM LIME H2O B C Si P S Ge As Se Sb Te I'.split(' '))if(I[k]!==undefined)CRISP[I[k]]=1; /* rock, glass and the brittle elements; not machines */
const cracked=j=>A[j]===CRACK&&SCORCH[T[j]];
// a splinter of rock that a far heavier piece comes down on is ground to gravel. As a solid piece it would jam underneath and end up inside the other one
function grind(b,l){let any=false;for(const p of l){const o=p.o;if(!o||o===b||o.live>80||b.m<o.m*30||!bod.has(o.id)||!crisp1(o.t[o.di[0]],o.k[o.di[0]]))continue;const v=(b.vx-b.om*(p.py-b.y)-o.vx)*p.nx+(b.vy+b.om*(p.px-b.x)-o.vy)*p.ny;if(v>-.4&&!p.deep)continue;crumble(o);any=true;}return any;}
/* A hard point that is driven into metal. The metal can only push back as hard as it takes to make it flow, five times its strength, so each grain that has to move out of the way costs that much work
   and the piece goes on with the energy that is left. Metal does not vanish: it flows to the nearest open surface, which close to the way in raises a lip around the hole and, once little is left in front,
   a bulge at the back. What would have to stretch further than it can tears off. Hit at a slant, only one side of the point is pushed back, which turns the piece and leaves a gouge. */
const VTOP=360,FLOW=5;let BQ=new Int32Array(0),BP=null,BN=0; // VTOP: the most a piece travels in a step, about 130 m/s
// a loose piece that is hit slowly bends and dents as a whole, see softStep; the point goes in only when it comes faster than that can follow, or is already on its way in
const drills=(b,o,v)=>!o||v>9||b.into===o.id&&tick-(b.boreT??-99)<3;
// a piece that slides along metal only brushes it with its outermost grains: that is friction, not a point going in
function brushes(b,X,Y,ux,uy){if(b.brT!==tick||Math.abs(b.brU-ux)+Math.abs(b.brV-uy)>.02){b.brT=tick;b.brU=ux;b.brV=uy;const c=Math.cos(b.th),s=Math.sin(b.th),e=b.edge;let lo=1e9,hi=-1e9;for(let q=0;q<e.length;q+=3){const i=e[q];if(!b.on[i])continue;const u=b.lx[i]-b.cx,w=b.ly[i]-b.cy,v=-(b.x+c*u-s*w)*uy+(b.y+s*u+c*w)*ux;if(v<lo)lo=v;if(v>hi)hi=v;}b.brL=lo;b.brH=hi;}
  const v=-X*uy+Y*ux;return b.brH-b.brL>3&&(v>b.brH-.8||v<b.brL+.8);}
// the grains in the way flow to the nearest open surface
function parted(b,cells,v,torn){
  if(b.boreT===undefined||tick-b.boreT>3)b.tube=new Set();b.boreT=tick;for(const j of cells)b.tube.add(j);
  if(BQ.length!==NC){BQ=new Int32Array(NC);BP=new Int32Array(NC);BN=0;}const mk=++BN;let q=0,n=0;for(const j of cells){BP[j]=mk;BQ[n++]=j;}const open=[];
  while(q<n&&open.length<cells.size&&n<90000){const g=BQ[q++],x=g%W,r=R()*4|0;for(let z=0;z<4;z++){const k=z+r&3,j=k===0?(x?g-1:-1):k===1?(x<W-1?g+1:-1):k===2?g-W:g+W;if(j<0||j>=NC||BP[j]===mk)continue;BP[j]=mk;const t=T[j];
      if(F[j]){if(!(F[j]===2&&B[j]===b.id)&&METALLIC[t])BQ[n++]=j;}else if(!b.tube.has(j)&&(!t||PH[t]===3||stateOf(t,K[j],j)>1))open.push([j,g]);if(open.length>=cells.size)break;}}
  /* what is taken out of a loose piece leaves its list, else it would count as hidden there and be made a second time. Where it comes to lie it is found again, see reforge */
  {const own=new Map();for(const j of cells)if(F[j]===2){let m=own.get(B[j]);if(m===undefined){const o=bod.get(B[j]);m=null;if(o){pull2(o);m=new Map();for(let q=0;q<o.draw.length;q++)m.set(o.draw[q],o.di[q]);m.on=o.on;}own.set(B[j],m);}if(m&&m.has(j))m.on[m.get(j)]=0;}}
  let z=0;for(const j of cells){const t=T[j],k=K[j]+FLOW*strength(t,K[j],0)*G*.0176/Math.max(.3,HCV[t]),a=A[j],fx=F[j],id=B[j],o=open[z++];if(fx===2)torn.add(id);
    if(!o){continue;}const [to,by]=o,gt=T[to],gk=K[to],gl=L[to],gc=C[to],ga=A[to];T[to]=t;K[to]=k;L[to]=0;C[to]=0;A[to]=a;MELT[to]=0;S[to]=stamp;
    const off=R()>stretchOf(t,k)*1.2;F[to]=off?0:fx;B[to]=off?0:id;
    const px=to%W-by%W,py=(to/W|0)-(by/W|0),w=off?v*(.12+.3*R()):0;VX[to]=px*w+(off?(R()-.5)*w:0);VY[to]=py*w+(off?(R()-.5)*w:0);wake(to);warm(to);
    T[j]=gt;K[j]=gk;L[j]=gl;C[j]=gc;A[j]=ga;F[j]=0;B[j]=0;MELT[j]=0;VX[j]=VY[j]=0;S[j]=stamp;wake(j);}
}
function bore(b,torn){if(b.sim||isGel(b)||Math.hypot(b.vx,b.vy)<.5&&!b.into)return false;const w0=b.into&&bod.get(b.into),v=Math.hypot(b.vx-(w0?w0.vx:0),b.vy-(w0?w0.vy:0));if(v<1){b.into=0;return false;}const ux=(b.vx-(w0?w0.vx:0))/v,uy=(b.vy-(w0?w0.vy:0))/v,c=Math.cos(b.th),s=Math.sin(b.th),e=b.edge,cells=new Set();let work=0,nx=0,ny=0,rx=0,ry=0,hit=0,slide=v<=9&&!(tick-(b.boreT??-99)<4);
  for(let q=0;q<e.length;q+=3){const i=e[q];if(!b.on[i])continue;const u=b.lx[i]-b.cx,w=b.ly[i]-b.cy,dx=c*e[q+1]-s*e[q+2],dy=s*e[q+1]+c*e[q+2],x=b.x+c*u-s*w,y=b.y+s*u+c*w,lead=dx*ux+dy*uy;
    for(let z=0;z<2;z++){if(z&&lead<.05)break;const X=Math.round(x+dx*z*.6),Y=Math.round(y+dy*z*.6);if(X<0||Y<0||X>=W||Y>=Hh)continue;const j=Y*W+X,t=T[j],o=F[j]===2?bod.get(B[j]):null;
      if(!(F[j]===1||o&&o!==b)||!METALLIC[t]||cells.has(j)||o&&!drills(b,o,Math.hypot(b.vx-o.vx,b.vy-o.vy)))continue;const h=strength(t,K[j],0);if(strength(b.t[i],b.k[i],0)<h*1.3)continue;if(slide&&!brushes(b,X,Y,ux,uy))slide=false;cells.add(j);if(o)hit=o.id;const f=FLOW*h*G;work+=f;nx-=dx*f;ny-=dy*f;rx+=X*f;ry+=Y*f;}}
  if(!cells.size||slide)return false;rx=rx/work-b.x;ry=ry/work-b.y;const m=Math.hypot(nx,ny);if(m>1e-6){nx/=m;ny/=m;}else{nx=-ux;ny=-uy;}
  b.into=hit;const o=hit?bod.get(hit):null,both=o?1/(1/b.m+1/o.m):b.m;/* a loose piece is pushed along, so less of the energy is there to be spent */
  const a=-((b.vx-(o?o.vx:0))*nx+(b.vy-(o?o.vy:0))*ny),d=a*a-2*work/both,stop=a<=0||d<=0,J=a<=0?0:(stop?a:a-Math.sqrt(d));/* how much speed the push takes away */
  const P=J*both;b.vx+=nx*P/b.m;b.vy+=ny*P/b.m;b.om+=(rx*ny-ry*nx)*P/b.I;if(o){o.vx-=nx*P/o.m;o.vy-=ny*P/o.m;o.om-=((b.x+rx-o.x)*ny-(b.y+ry-o.y)*nx)*P/o.I;o.still=0;}b.dent=Math.max(b.dent||0,J);
  if(stop&&a>0)return true;
  /* where the metal goes. The hole behind the point is not an open surface: the piece itself is in the way */
  parted(b,cells,v,torn);
  return true;}
// metal that the point is about to go into does not stop it like a wall: bore() works out what it costs
function goesIn(b,l){let slide=Math.hypot(b.vx,b.vy)<=9&&!(tick-(b.boreT??-99)<4);const r=l.filter(p=>{const j=p.j,o=p.o,t=b.t[p.i];if(j<0||!F[j]||F[j]===2&&!o||!STR[t])return true;const u=T[j];if(!METALLIC[t]&&!METALLIC[u])return true;const vx=b.vx-b.om*(p.py-b.y)-(o?o.vx-o.om*(p.py-o.y):0),vy=b.vy+b.om*(p.px-b.x)-(o?o.vy+o.om*(p.px-o.x):0);
  if(vx*p.nx+vy*p.ny>-.3)return true;const h=strength(t,b.k[p.i],0),g=strength(u,K[j],0);const w=Math.hypot(b.vx-(o?o.vx:0),b.vy-(o?o.vy:0));if(w<=1||!(METALLIC[u]&&h>=g*1.3&&!b.sim&&drills(b,o,w)||o&&!o.sim&&METALLIC[t]&&g>=h*1.3&&drills(o,b,w)))return true;if(slide&&!brushes(b,j%W,j/W|0,(b.vx-(o?o.vx:0))/w,(b.vy-(o?o.vy:0))/w))slide=false;return false;});return slide?l:r;}
// a piece that metal was driven out of, or onto, is made again from the grains it has now
/* The other way round: soft metal thrown at something harder. Up to a certain speed its strength holds it together and it flattens. Beyond that, what a grain brings along is more than it takes to make it flow
   (half its density times speed squared against five times its strength), and the front runs off sideways along the wall like water while the rest comes on behind it. */
const FAST=2.5; // pure metals resist two to three times as hard when they are deformed this quickly
function splatter(b){const t=b.t[b.di[0]],v=Math.hypot(b.vx,b.vy);if(v<9||b.splashT===tick||isGel(b)||!METALLIC[t]||!DUC[t])return false;b.splashT=tick;const h=strength(t,b.k[b.di[0]],0),vt=Math.sqrt(2*FAST*FLOW*h*G/DN[t]);if(v<=vt)return false;
  const ux=b.vx/v,uy=b.vy/v,cols=new Map(),R0=Math.ceil(v)+1,line=(x,y)=>Math.round(-x*uy+y*ux);let O=null,wide=0;
  // the slug in strips along its flight, and what each strip runs into this step
  for(const g of b.draw){if(F[g]!==2||B[g]!==b.id)continue;const x=g%W,y=g/W|0,w=line(x,y);let c=cols.get(w);if(!c)cols.set(w,c={l:[],d:1e9,u:0,x:0,y:0,o:null,thick:0});c.l.push([g,x*ux+y*uy]);}wide=cols.size;
  for(const c of cols.values()){c.l.sort((a,z)=>z[1]-a[1]);const g=c.l[0][0],x=g%W,y=g/W|0;for(let r=1;r<=R0;r++){const X=Math.round(x+ux*r),Y=Math.round(y+uy*r);if(X<0||Y<0||X>=W||Y>=Hh)break;const j=Y*W+X;if(!F[j]||F[j]===2&&B[j]===b.id)continue;c.d=r;c.u=T[j];c.k=K[j];c.x=X;c.y=Y;c.o=F[j]===2?bod.get(B[j])||null:null;c.bad=F[j]===2&&!c.o;
      while(c.thick<120){const a=Math.round(X+ux*c.thick),e=Math.round(Y+uy*c.thick);if(a<0||e<0||a>=W||e>=Hh||!F[e*W+a])break;c.thick++;}break;}}
  /* Both flow when it comes fast enough. Where they meet, the pressure is the same on either side: half the density times the square of the speed at which each runs into that spot, plus what it takes to make it flow.
     That gives the speed u at which the spot moves into the wall, while the slug wears away at v-u. Far above both strengths only the densities count. */
  const gone=[],dead=new Set(),hitw=new Set(),cells=new Set(),memo=new Map(),inUse=(t2,k)=>{const q=t2*4096+(k>>4);let u=memo.get(q);if(u!==undefined)return u;u=0;if(METALLIC[t2]){const q=strength(t2,k,0)*G*FLOW*FAST,y=h*G*FAST,r1=DN[t]/2,r2=DN[t2]/2;let hi=v;if(r1*v*v+y>q)for(let z=0;z<24;z++){const m=(u+hi)/2;if(r1*(v-m)*(v-m)+y>r2*m*m+q)u=m;else hi=m;}}memo.set(q,u);return u;};
  for(const [w,c] of cols){const u=c.u;if(!u||c.bad)continue;const hard=!STR[u]||FIX[u]?1e12:strength(u,c.k,0);if(hard<h*.77||c.o&&(c.o.sim||c.o.m<b.m*.5))continue;const f=hard<1e9?inUse(u,c.k):0,far=v+1-c.d;
    if(f<=.02&&c.thick<9&&hard<1e9&&FLOW*h*wide>2*c.thick*strength(u,c.k,1)*(METALLIC[u]?.58:1))continue; /* a thin wall gives as a whole, see punch */
    let eat=far*(v-f)/v;const deep=f>.02?c.thick*(v-f)/f:1e9;if(deep<eat)eat=deep; /* once through, the rest flies on */
    const top=c.l[0][1];let n=0;for(const [g,at] of c.l){if(top-at>eat)break;gone.push(g);dead.add(g);n++;}if(!n)continue;hitw.add(w);if(c.o)O=c.o;
    if(f>.02){const m=Math.min(c.thick,Math.floor(n*Math.max(Math.abs(ux),Math.abs(uy))**-1*f/(v-f)+R()));for(let z=0;z<m;z++){const j=Math.round(c.y+uy*z)*W+Math.round(c.x+ux*z);if(F[j]&&METALLIC[T[j]]&&!(F[j]===2&&B[j]===b.id))cells.add(j);}}}
  if(!gone.length)return false;let c0=0;for(const w of hitw)c0+=w;c0/=hitw.size;let m=0;const hot=Math.min(400,DN[t]*v*v*.25*.0176/Math.max(.3,HCV[t]));
  for(let q=0;q<b.draw.length;q++)if(dead.has(b.draw[q]))b.on[b.di[q]]=0; /* else they would count as hidden and be made a second time */
  for(const g of gone){const x=g%W,y=g/W|0,w=line(x,y)-c0,s=(Math.abs(w)<.5?(R()<.5?-1:1):Math.sign(w))*v*(.35+.35*R()),z=-v*.12*R();F[g]=0;B[g]=0;K[g]+=hot;VX[g]=-uy*s+ux*z;VY[g]=ux*s+uy*z;m+=DN[t];wake(g);}
  if(cells.size){const torn=new Set();parted(b,cells,v,torn);torn.delete(b.id);if(torn.size)reforge(torn);if(O&&!bod.has(O.id))O=null;}
  const p=FLOW*h*G*hitw.size;if(O){O.vx+=ux*(m*v+p)/O.m;O.vy+=uy*(m*v+p)/O.m;O.still=0;}const slow=Math.max(0,1-p/Math.max(1,b.m-m)/v);b.vx*=slow;b.vy*=slow;heard('knock',b.x,b.y,m*v*v,{id:b.id,t,u:I.STEEL,w:b.w,h:b.h,n:b.live,m});
  for(const q of reforge([b.id]))q.splashT=tick;return true;}
function reforge(torn){const made=[];for(const id of torn){const o=bod.get(id);if(!o)continue;unhide(o);const all=[];for(let j=0;j<NC;j++)if(F[j]===2&&B[j]===id)all.push(j);bod.delete(id);for(const g of all){if(B[g]!==id||F[g]!==2)continue;const n=freshB(),l=flood(g,id,n);if(l.length<4){for(const c of l){F[c]=0;VX[c]=o.vx;VY[c]=o.vy;}continue;}const p=build(l,n);p.vx=o.vx-o.om*(p.y-o.y);p.vy=o.vy+o.om*(p.x-o.x);p.om=o.om;p.cool=4;made.push(p);for(const q of bod.values())if(q.into===id)q.into=p.live*2>o.live?p.id:q.into;}}return made;}
function crater(b,l,lost,vn){if(!(lost>0))return false;let all=0,nx=0,ny=0,cx=0,cy=0;const hits=[];for(const p of l)if(p.jn>0&&p.j>=0&&STR[b.t[p.i]]){all+=p.jn;let j=p.j,x=p.gx,y=p.gy;/* rubble caught in between passes the blow on */for(let q=1;q<9&&T[j]&&!F[j]&&stateOf(T[j],K[j],j)<2;q++){x=Math.round(p.gx-p.nx*q);y=Math.round(p.gy-p.ny*q);if(x<0||y<0||x>=W||y>=Hh)break;j=y*W+x;}
    const o=F[j]===2?bod.get(B[j]):null;if((F[j]===1||o&&o!==b&&!o.sim)&&crisp1(T[j],K[j])){p.at=j;hits.push(p);nx+=p.nx*p.jn;ny+=p.ny*p.jn;cx+=x*p.jn;cy+=y*p.jn;}}
  if(!hits.length)return false;let J=0;for(const p of hits)J+=p.jn;const m=Math.hypot(nx,ny);if(m<J*.3)return false;nx/=m;ny/=m;cx/=J;cy/=J;
  const p0=hits[0],t0=T[p0.at],Y=strength(t0,K[p0.at],0),Ys=strength(b.t[p0.i],b.k[p0.i],0),den=b.m/b.live,flex=12.5*(Y/78000)**2,crush=t0===I.CONC||t0===I.CSTN?.4:1,cost=553*Math.sqrt(Y*crush/78000),hard=Math.max(0,(2*Ys/(Y*crush))**4-.2),/* what squashes before the rock does cannot press hard enough to crush it */E=lost*J/all*Math.max(0,1-flex/(.5*den*vn*vn))*(hard<1e9?hard/(1+hard):1)+(b.grit||0);
  if(E<cost*3){b.grit=E;return false;}b.grit=0;b.crushed=tick;
  let half=1;for(const p of hits)half=Math.max(half,abs((p.at%W-cx)*-ny+((p.at/W|0)-cy)*nx));
  /* grow the hole from the contact, cheapest direction first */
  const seen=new Set(),heap=[],out=[],far=j=>{const x=j%W-cx,y=(j/W|0)-cy,d=Math.max(0,-(x*nx+y*ny)),s=Math.max(0,abs(-x*ny+y*nx)-half);return Math.hypot(d*1.5,s*.75);},add=j=>{if(seen.has(j))return;seen.add(j);if(!(F[j]===1||F[j]===2&&B[j]!==b.id&&bod.has(B[j])&&!bod.get(B[j]).sim)||!crisp1(T[j],K[j]))return;const f=far(j),v=[f*(.8+.4*R())*(cracked(j)?.6:1),j,f];let i=heap.push(v)-1;while(i){const q=i-1>>1;if(heap[q][0]<=v[0])break;heap[i]=heap[q];i=q;}heap[i]=v;};
  const pop=()=>{const r=heap[0],v=heap.pop();if(heap.length){let i=0;for(;;){let q=2*i+1;if(q>=heap.length)break;if(q+1<heap.length&&heap[q+1][0]<heap[q][0])q++;if(heap[q][0]>=v[0])break;heap[i]=heap[q];i=q;}heap[i]=v;}return r;};
  for(const p of hits)add(p.at);let left=E,deep=0;while(heap.length&&out.length<2500){const [,j,f]=pop(),c=cost*(.6+.8*R())*(f<2?1.6:.55)*(cracked(j)?.35:1);if(left<c)break;left-=c;out.push(j);deep=Math.max(deep,f);const x=j%W;if(x)add(j-1);if(x<W-1)add(j+1);if(j>=W)add(j-W);if(j<NC-W)add(j+W);}
  if(!out.length)return false;
  let M=0;for(const j of out)M+=Math.min(25,DN[T[j]]);const v0=Math.min(7,Math.sqrt(2*.12*E/M)),size=Math.max(1.5,deep);const bodies=new Set();
  const go2=(x,y,v)=>{const u=-(x-cx)*ny+(y-cy)*nx,s=sgn(u||R()-.5)*(.35+.65*Math.min(1,abs(u)/(half+size)));const a=nx*(.55+.5*R())-ny*s,c=ny*(.55+.5*R())+nx*s;return[a*v,c*v];};
  for(const j of out){if(F[j]===2)bodies.add(B[j]);F[j]=0;B[j]=0;S[j]=stamp;if(cracked(j))A[j]=0;const [u,v]=go2(j%W,j/W|0,v0*(.4+.9*R())*Math.max(.25,1-far(j)/size*.7));VX[j]=u;VY[j]=v;wake(j);}
  /* what is split off away from the contact comes off in splinters, not dust */
  const by=j=>{for(let y=-3;y<4;y++)for(let x=-3;x<4;x++){const q=j+y*W+x;if(q>=0&&q<NC&&F[q]===2&&B[q]===b.id)return true;}return false;};/* right under the piece it is ground to dust */
  const rest=out.filter(j=>far(j)>size*.4&&!by(j)),used=new Set(),ok=new Set(rest);for(const j of rest){if(used.has(j)||R()<.25)continue;const want=5+R()*R()*30,got=[j];used.add(j);for(let q=0;q<got.length&&got.length<want;q++){const c=got[q],x=c%W;for(const n of [x?c-1:-1,x<W-1?c+1:-1,c-W,c+W])if(n>=0&&n<NC&&ok.has(n)&&!used.has(n)&&T[n]===T[j]&&got.length<want&&R()<.8){used.add(n);got.push(n);}}
    if(got.length<5)continue;const id=freshB();let sx=0,sy=0;for(const c of got){F[c]=2;B[c]=id;VX[c]=VY[c]=0;sx+=c%W;sy+=c/W|0;}const id2=freshB(),o=build(flood(got[0],id,id2),id2);sx/=got.length;sy/=got.length;const [u,v]=go2(sx,sy,v0*(.5+.6*R()));o.vx=u;o.vy=v;o.om=(R()-.5)*.25*Math.min(1,v0);}
  for(const q of bodies){const o=bod.get(q);if(o){pull2(o);o.still=0;o.hurt=true;}}
  /* cracks run on into the rock, spreading out and now and then forking */
  const reach=Math.sqrt(E/cost)*2.6,ways=[];for(let q=2+Math.min(6,reach/6|0);q--;)ways.push([cx+-ny*(R()-.5)*2*half,cy+nx*(R()-.5)*2*half,Math.atan2(-ny,-nx)+(R()-.5)*2.6,reach*(.35+.65*R())]);
  for(let q=0;q<ways.length&&q<24;q++){let [x,y,a,n]=ways[q],air=0;while(n>0&&air<size*3+4){x+=Math.cos(a);y+=Math.sin(a);a+=(R()-.5)*.55;const X=Math.round(x),Z=Math.round(y);if(X<0||Z<0||X>=W||Z>=Hh)break;const j=Z*W+X;if(!F[j]||!crisp1(T[j],K[j])){air++;continue;}n--;if(SCORCH[T[j]]&&(!A[j]||A[j]===6))A[j]=CRACK;wake(j);if(R()<.04)ways.push([x,y,a+(R()<.5?-1:1)*(.5+R()*.5),n*.6]);}}
  heard(t0===I.GLASS?'shatter':'snap',cx|0,cy|0,Math.min(9,Math.sqrt(out.length)),t0===I.GLASS?0:t0);shake=Math.min(6,shake+Math.sqrt(out.length)*.08);return true;}
const asleep=b=>b.nap&&b.still>24&&!b.sim;
// how well a clean, dry face of it holds on to steel (coefficient of friction). Two other faces: the product of both, measured against steel on steel
const SLICK=new Float32Array(N).fill(.55);for(const q of 'C:.12 DIAM:.1 GLASS:.6 STONE:.55 CONC:.6 CSTN:.55 MAGN:.45 WCON:.6 WOOD:.42 PLANT:.4 BONE:.3 GEL:.8 FLUB:1.1 SALT:.4 SAND:.6 SOIL:.6 S:.45 Pb:.75 In:.8 Sn:.5 Cu:.5 BRONZE:.3 BRASS:.42 Ag:.6 Au:.65 Al:.6 Ti:.5 W:.4 Mo:.35 Cr:.4 Mg:.5 Zn:.6 Ni:.6 STAIN:.55 UNOB:.02 MITH:.2 ICE9:.1 CARB:.3 KRYP:.4 DILI:.3 TIB:.6'.split(' ')){const [k,v]=q.split(':');SLICK[I[k]]=+v;}
const slickOf=(t,k)=>t===WATER?Math.max(.035,Math.min(.4,.035+(271-k)*.004)):SLICK[t]; // ice is slick just below freezing and grips once it is really cold
// a film of liquid between the two keeps them apart: oil far more than water
function filmAt(j){let f=1;const x=j%W;for(const n of [j-W,j+W,x?j-1:-1,x<W-1?j+1:-1]){if(n<0||n>=NC||F[n])continue;const t=T[n];if(t&&PH[t]!==3&&stateOf(t,K[n],n)===2)f=Math.min(f,t===WATER||t===I.BRINE?.7:viscAt(t,K[n])>15?.2:.5);}return f;}
const rubOf=(t,k,j)=>{const u=j<0?.55:slickOf(T[j],K[j]);return Math.max(.02,Math.min(1.2,slickOf(t,k)*u/.55));};
// the film is thinner than a grain and stays under the piece for some seconds after it has been through a puddle
function greased(b,l){let f=1;for(const p of l)if(p.j>=0&&F[p.j])f=Math.min(f,filmAt(p.j));if(b.ft!==tick){b.film=Math.min(1,(b.film||1)+.004*(b.ft===undefined?1:Math.min(250,tick-b.ft)));b.ft=tick;}b.film=Math.min(b.film,f);if(b.film<1)for(const p of l)if(p.j<0||F[p.j])p.mu=Math.max(.02,p.mu*b.film);}
function solve(b,l,share=1){const soft=bed(b,l);b.dug=0; // push the contacts apart and apply friction
  let hitV=0;for(const p of l){p.rx=p.px-b.x;p.ry=p.py-b.y;let o=p.o;p.hard=o&&(b.vx-b.om*p.ry-o.vx+o.om*(p.py-o.y))*p.nx+(b.vy+b.om*p.rx-o.vy-o.om*(p.px-o.x))*p.ny<-.35;p.w=o=o&&o.still>8&&!p.hard?null:o; /* a piece at rest carries what lies on it like the ground does; only a real blow wakes it */p.sx=o?p.px-o.x:0;p.sy=o?p.py-o.y:0;
    const rn=p.rx*p.ny-p.ry*p.nx,rt=p.rx*p.nx+p.ry*p.ny;let a=1/b.m+rn*rn/b.I,t=1/b.m+rt*rt/b.I;if(o){const q=p.sx*p.ny-p.sy*p.nx,w=p.sx*p.nx+p.sy*p.ny;a+=1/o.m+q*q/o.I;t+=1/o.m+w*w/o.I;}p.kn=1/a;p.kt=1/t;
    const vx=b.vx-b.om*p.ry-(o?o.vx-o.om*p.sy:0),vy=b.vy+b.om*p.rx-(o?o.vy+o.om*p.sx:0),away=p.soft?Math.min(0,VX[p.j]*p.nx+VY[p.j]*p.ny):0,vn=Math.min(0,vx*p.nx+vy*p.ny-away);p.away=away; /* a grain that flies ahead only holds back what catches up with it */p.bias=vn<-.9?-vn*(p.j>=0&&T[p.j]===VIB?0:T[p.j]===I.FLUB||b.t[0]===I.FLUB?1:BNC[b.t[0]]*.7):0;if(p.soft){p.bias=0;p.top=p.max*share;b.dug=Math.max(b.dug,-vn);}else{p.top=1e9;const j=p.j,y=Math.min(yieldAt(b,p.i,p.nx,p.ny),p.o?yieldOf(T[j],K[j]):1e9);p.gave=false;if(y<1e9){p.top=y*G*Math.max(1,b.near/l.length)*share*(vn>-.25?1.6:1);p.y=y;}
      if(y<SOFTY){p.bias=0;b.thud=Math.max(b.thud||0,-vn);}else hitV=Math.max(hitV,-vn);}}
  const push=(p,x,y)=>{b.vx+=x/b.m;b.vy+=y/b.m;b.om+=(p.rx*y-p.ry*x)/b.I;const o=p.w;if(o){o.vx-=x/o.m;o.vy-=y/o.m;o.om-=(p.sx*y-p.sy*x)/o.I;if(p.hard&&Math.hypot(x,y)/o.m>.15)o.still=0;}};
  for(let it=0;it<8;it++)for(const p of l){const o=p.w,vx=b.vx-b.om*p.ry-(o?o.vx-o.om*p.sy:0),vy=b.vy+b.om*p.rx-(o?o.vy+o.om*p.sx:0);
    let j=(p.bias+p.away-(vx*p.nx+vy*p.ny))*p.kn;const was=p.jn;p.jn=Math.min(p.top,Math.max(0,was+j));j=p.jn-was;push(p,p.nx*j,p.ny*j);
    const tx=-p.ny,ty=p.nx,vt=(b.vx-b.om*p.ry-(o?o.vx-o.om*p.sy:0))*tx+(b.vy+b.om*p.rx-(o?o.vy+o.om*p.sx:0))*ty,cap=p.mu*p.jn,w=p.jt;p.jt=Math.max(-cap,Math.min(cap,w-vt*p.kt));push(p,tx*(p.jt-w),ty*(p.jt-w));}
  // what a loose grain takes from the piece it gets itself: it is knocked ahead, and holds nothing back any more unless something behind it stops it
  for(const p of l)if(p.soft&&p.jn>0){const v=(b.vx-b.om*p.ry)*p.nx+(b.vy+b.om*p.rx)*p.ny;if(v>-1)continue;const d=v-(VX[p.j]*p.nx+VY[p.j]*p.ny),t=Math.max(d,-p.jn/Math.min(25,DN[T[p.j]]));if(t<0){VX[p.j]+=p.nx*t;VY[p.j]+=p.ny*t;wake(p.j);}}
  // a piece whose net is alive feels each push where it lands, not as a whole
  for(const p of l){const o=p.w;if(!o||!o.sim||!(p.jn||p.jt))continue;const x=p.nx*p.jn-p.ny*p.jt,y=p.ny*p.jn+p.nx*p.jt;if(Math.hypot(x,y)>o.m*.5)owe(o,x/o.m,y/o.m,(p.sx*y-p.sy*x)/o.I);else{o.vx+=x/o.m;o.vy+=y/o.m;o.om+=(p.sx*y-p.sy*x)/o.I;}o.sim.hits.push(p.j,-x,-y);}
  if(hitV>.9){let by=null;for(const p of l){const o=p.w;if(!o||o.sim||p.j<0||!(p.jn>0)||tick-(o.prop??-99)<12&&abs(p.nx)<.7&&!spans(o,p.px))continue;/* what stands on something passes a blow from above on to it, one from the side it has to take itself */const q=(by||(by=new Map())).get(o)||[];q.push([p.j,-p.nx*p.jn+p.ny*p.jt,-p.ny*p.jn-p.nx*p.jt,p.px,p.py]);by.set(o,q);}if(by)for(const [o,q] of by)whip(o,q,share||1);}
  for(const p of l)if(p.y&&p.jn>p.top*.97){p.gave=true;b.gives=1;}
  return hitV;}

/* Stress: cut the piece along every row and every column, and ask what each cut has to carry.
   Direct load plus bending gives the worst squeeze and the worst pull on that cut; past the material's strength it cracks there. */
const LINE=new Float64Array(4096);
// A piece that nothing holds up is bent by a blow as well: where it is hit it moves off at once, and its ends lag behind by their own weight. A bar hit in the middle has to carry
// an eighth of the push times its length there. When that is more than it can bear, its net takes the blow just where it landed, and it bends or breaks as it will.
// A piece whose net is alive is told where each push landed and works out its own speed from that. Until its turn comes, what hits it still has to see it give way, or it would be like running into a cliff
// does it bridge a gap where this lands, or stick out over one? Then the blow bends it on its way to what it stands on
function spans(b,x){const s=b.stands;if(!s||!s.length)return false;const t=b.live/Math.max(b.w,b.h);let l=-1e9,r=1e9;for(const q of s){if(q<=x&&q>l)l=q;if(q>=x&&q<r)r=q;}return Math.min(r-l,2*Math.min(x-l,r-x)+t*2.5)>t*4;}
const SHOVED=new Map(),owe=(o,x,y,w)=>{const e=SHOVED.get(o);if(e){e[0]+=x;e[1]+=y;e[2]+=w;}else SHOVED.set(o,[x,y,w]);},owed=()=>{if(SHOVED.size){for(const [o,e] of SHOVED){o.vx+=e[0];o.vy+=e[1];o.om+=e[2];}SHOVED.clear();}};
function whip(b,l,share){ /* share: how much of a step the push lasted */if(b.sim||b.live<24||isGel(b)||lattice(b)||stiffCore(b))return false;let J=0,X=0,Y=0,px=0,py=0;for(const [,x,y,u,v] of l){const w=Math.hypot(x,y);J+=w;X+=x;Y+=y;px+=u*w;py+=v*w;}const j=Math.hypot(X,Y);if(!J||j<J*.5||j<b.m*.05)return false;px/=J;py/=J;const nx=X/j,ny=Y/j,c=Math.cos(b.th),s=Math.sin(b.th);
  let a0=1e9,a1=-1e9,st=0,cnt=0;for(let i=0;i<b.n;i+=2)if(b.on[i]){const u=b.lx[i]-b.cx,v=b.ly[i]-b.cy,a=-(c*u-s*v)*ny+(s*u+c*v)*nx;if(a<a0)a0=a;if(a>a1)a1=a;st+=strength(b.t[i],b.k[i],1);cnt++;}
  const L=a1-a0+1,t=b.live/L,at=-(px-b.x)*ny+(py-b.y)*nx,near=Math.max(0,Math.min(at-a0,a1-at))/L*2;if(L<t*2.5||j*L/8*near<st/cnt*G*share*t*t/5||!goSoft(b))return false;
  let Q=0;for(const [k,x,y,u,v] of l){Q+=(u-b.x)*y-(v-b.y)*x;b.sim.hits.push(k,x,y);}
  b.vx-=X/b.m;b.vy-=Y/b.m;b.om-=Q/b.I;const m=b.sim,o=b.net;m.v0=[b.vx,b.vy,b.om];for(let i=0;i<o.n;i++){m.vx[i]=b.vx-b.om*(m.py[i]-b.y);m.vy[i]=b.vy+b.om*(m.px[i]-b.x);}if(Math.hypot(X,Y)>b.m*.5||Math.abs(Q)*b.rad>b.I*.5){b.vx+=X/b.m;b.vy+=Y/b.m;b.om+=Q/b.I;owe(b,-X/b.m,-Y/b.m,-Q/b.I);} /* a blow, not a weight at rest on it */return true;}
function stress(b,l,kick){
  const sup=l.filter(p=>p.ny*grav<-.35);if(!sup.length||b.live<24)return false;b.prop=tick;b.stands=sup.map(p=>p.px);
  const c=Math.cos(b.th),s=Math.sin(b.th),n=b.n,X=new Int16Array(n),Y=new Int16Array(n);let x0=1e4,x1=-1e4,y0=1e4,y1=-1e4;
  for(let i=0;i<n;i++)if(b.on[i]){const u=b.lx[i]-b.cx,v=b.ly[i]-b.cy,x=X[i]=Math.round(b.x+c*u-s*v),y=Y[i]=Math.round(b.y+s*u+c*v)*grav;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  const nr=y1-y0+1,nc=x1-x0+1,mk=q=>({n:new Float32Array(q),s:new Float64Array(q),ss:new Float64Array(q),lo:new Float32Array(q).fill(1e4),hi:new Float32Array(q).fill(-1e4),sc:new Float64Array(q),st:new Float64Array(q),w:new Float64Array(q),wx:new Float64Array(q),p:new Float64Array(q),u:new Float32Array(q),m:new Float32Array(q),mn:new Float32Array(q).fill(1e9)}),r=mk(nr),q=mk(nc),g=1+kick;
  let mt=-1,mk2=-1,s0=0,s1=0;const tally=(o,k,p,z,y)=>{o.n[k]++;o.s[k]+=p;o.ss[k]+=p*p;if(p<o.lo[k])o.lo[k]=p;if(p>o.hi[k])o.hi[k]=p;o.sc[k]+=z;if(z<o.mn[k])o.mn[k]=z;o.st[k]+=y;};
  let tot=0,tx=0;const add2=(x,y,w)=>{const a=Math.max(0,Math.min(nr-1,y-y0)),d=Math.max(0,Math.min(nc-1,x-x0));r.w[a]+=w;r.wx[a]+=w*(x-x0);q.w[d]+=w;};
  const lift=1-Math.min(.95,b.buoy/b.m),shaken=ripOn&&b.wave>0;
  for(let i=0;i<n;i++)if(b.on[i]){const x=X[i],y=Y[i],t=b.t[i],w=Math.min(25,DN[t])*g*lift;const hd=b.net?1+.9*hardOf(b,i):1;if(t!==mt||b.k[i]!==mk2){mt=t;mk2=b.k[i];s0=strength(t,mk2,0);s1=strength(t,mk2,1);} /* neighbours are mostly alike */tally(r,y-y0,x-x0,s0*hd,s1*hd);tally(q,x-x0,y-y0,s0*hd,s1*hd);add2(x,y,w);if(shaken){const yy=y*grav;if(x>=0&&x<W&&yy>=0&&yy<Hh){const e=SHM[CI[yy*W+x]]*SHOCK;r.p[y-y0]+=e;q.p[x-x0]+=e;}}tot+=w;tx+=w*(x-x0);}
  for(const [x,y,w] of b.load){add2(x,y*grav,w*g);tot+=w*g;tx+=w*g*(Math.max(x0,Math.min(x1,x))-x0);}
  // share the weight between the supports so that they balance it
  let mx=0;for(const p of sup)mx+=p.px-x0;mx/=sup.length;let sq=0;for(const p of sup)sq+=(p.px-x0-mx)**2;const off=tx/tot-mx;let sum=0;
  for(const p of sup){p.q=Math.max(0,1/sup.length+(sq>.5?off*(p.px-x0-mx)/sq:0));sum+=p.q;}
  for(const p of sup){p.q*=tot/(sum||1);add2(Math.round(p.px),Math.round(p.py)*grav,-p.q);if(p.o){const c=p.o.car||(p.o.car=new Map());let e=c.get(b.id);if(!e||e.t!==tick)c.set(b.id,e={t:tick,l:[]});e.l.push([p.gx,p.gy,p.q/g]);}}
  // mixed pieces (bars in concrete): only what lies on the pulled side of a cut resists the pull, and the further from the middle, the more
  let mixed=false;{let t0=-1;for(let i=0;i<n;i++)if(b.on[i]){if(t0<0)t0=b.t[i];else if(b.t[i]!==t0){mixed=true;break;}}}
  if(mixed)for(const o of [r,q])o.e=[0,1,2,3].map(()=>new Float64Array(o.n.length));
  if(mixed)for(let i=0;i<n;i++)if(b.on[i]){const t=strength(b.t[i],b.k[i],1)*(b.net?1+.9*hardOf(b,i):1),y=Y[i]-y0,x=X[i]-x0;for(const [o,k,p] of [[r,y,x],[q,x,y]]){const z=p-o.s[k]/o.n[k],a=z>0?0:2;o.e[a][k]+=t*abs(z);o.e[a+1][k]+=abs(z);}}
  const pull=(o,k,far)=>{if(mixed){const a=far?0:2,w=o.e[a+1][k];if(w>0)return o.e[a][k]/w;}return o.st[k]/o.n[k];}; // far: the side with the larger coordinate is pulled
  let best=0,calm=0,axis=0,at=0,turn=1,soft=0;for(const p of l)if(yieldAt(b,p.i,p.nx,p.ny)<SOFTY)soft++;soft=soft*2>l.length;if(soft&&b.near>(b.hi-b.lo)*.45)return false; // soft metal squashes where it is pressed (see mould), so only a pull can tear it

  let N=0,Mx=0,Sh=0;const side2=QA/G/g,lean=b.side?abs(b.side)/nr/G:0;for(let y=0;y<nr-1;y++){N+=r.w[y];Mx+=r.wx[y]+Sh;if(QA)Sh+=Math.max(0,r.w[y])*side2;Sh+=lean; /* in an earthquake the weight above also leans on every row below */const k=r.n[y];if(!k)continue;const xc=r.s[y]/k,J=r.ss[y]-k*xc*xc+k/12,bend=abs(Mx-N*xc)*((r.hi[y]-r.lo[y])/2+.5)/J,sg=N/k,pl=pull(r,y,Mx<N*xc),u=soft?Math.max(0,bend-sg)/pl:Math.max((sg+bend)/(r.sc[y]/k),(bend-sg)/pl)+(shaken?r.p[y]/r.st[y]:0);r.u[y]=u;calm=Math.max(calm,u-(shaken?r.p[y]/r.st[y]:0));r.m[y]=Mx-N*xc;if(u>best&&y>0){best=u;axis=0;at=y+y0;turn=Mx-N*xc;}}
  let V=0,Mm=0;for(let x=0;x<nc-1;x++){V+=q.w[x];const k=q.n[x];if(k){const yc=q.s[x]/k,J=q.ss[x]-k*yc*yc+k/12,u=abs(Mm+V*.5)*((q.hi[x]-q.lo[x])/2+.5)/J/pull(q,x,Mm+V*.5<0)+(shaken?q.p[x]/q.st[x]:0);q.u[x]=u;calm=Math.max(calm,u-(shaken?q.p[x]/q.st[x]:0));q.m[x]=Mm+V*.5;if(u>best&&x>0){best=u;axis=1;at=x+x0;turn=Mm+V*.5;}}Mm+=V;}
  b.util=best;for(let z=0;z<b.draw.length;z++){const i=b.di[z];if(b.on[i])SV[b.draw[z]]=Math.max(r.u[Y[i]-y0],q.u[X[i]-x0]);}
  // one leg that has gone soft in the heat is not seen in the average of a cut, so the weakest cell counts too: then the net finds out whether the rest can take over
  let low=0;/* the load on the weakest cell, as a share of what it can carry */if(best<=1&&!soft){let w=0,N1=0;for(let y=0;y<nr-1;y++){N1+=r.w[y];if(r.n[y]&&y>0)w=Math.max(w,N1/r.n[y]/r.mn[y]);}if(w>1&&w>(b.held||0)*1.15&&goSoft(b)){b.held=w;return false;}low=w;}
  // a long thin piece visibly gives long before it bends for good. How far: how sharply every cut is bent, added up twice along its length, against the straight line between its ends
  if((best<=1||(b.hold||0)*1.12>best)&&!soft&&!lattice(b)&&!stiffCore(b)){let e0=0,cnt=0,st=0,crisp=0;for(let i=0;i<n;i+=7)if(b.on[i]){if(stretchOf(b.t[i],b.k[i])<.012)crisp++;e0+=stiffOf(b.t[i],b.k[i])*YK;st+=strength(b.t[i],b.k[i],1);cnt++;}const e=crisp*3>cnt?0:st/(e0||1);/* what is brittle cracks long before it visibly bends */let D=0;for(const [o,m] of [[q,nc],[r,nr]]){let v=0,w=0;for(let z=0;z<m;z++){if(o.n[z])v+=sgn(o.m[z])*o.u[z]*e/((o.hi[z]-o.lo[z])/2+.5);w+=v;LINE[z]=w;}for(let z=0;z<m;z++)D=Math.max(D,abs(LINE[z]-w*(z+1)/m));}
    if(abs(D-(b.flexed||0))>Math.max(.25,(b.flexed||0)*.15)*(tick-(b.flexT||-999)<400?1+(b.flexN||0):1)&&goSoft(b)){b.flexN=tick-(b.flexT||-999)<400?(b.flexN||0)+.5:0;b.flexT=tick;b.flexed=D;return false;}/* the same piece again and again only for a bigger change each time, or a stack would never lie still */}
  // hot metal gives slowly under a load it could carry for a moment: its net has to be followed for that
  const near1=Math.min(1,Math.max(best,low));if(best<=1&&near1>.15&&!(tick-(b.crept??-999)<150)){let g=0;for(let i=0;i<n;i+=5)if(b.on[i])g=Math.max(g,creepAt(b.t[i],b.k[i]));if(g*CREEP*near1**4>CREEPS&&goSoft(b))return false;}
  if(best<=1||calm<=1&&ducOf(b.t[0],b.k[0])>8)return false; // a shock is gone too soon to bend tough metal, but it can crack what is brittle
  // what can stretch does not snap: from here on its net is simulated, and it gives where and as far as the forces in it say
  {let D=0,cnt=0;for(let i=0;i<n;i++)if(b.on[i]&&(axis?X[i]:Y[i])===at){D+=stretchOf(b.t[i],b.k[i]);cnt++;}D/=cnt||1;if(D>=.012&&(best<30||D>.12)){if(b.hold&&best<b.hold*1.12)return false;if(goSoft(b))return false;if(lattice(b)&&best<1.15+Math.min(.45,D))return false;} /* thin struts give a little before they part */}
  if(soft&&best<4)return false;
  // crack along the worst cut, with a ragged edge and some rubble
  const side=new Uint8Array(n),rag=[];let z=0;for(let i=0;i<500;i++){z=Math.max(-2,Math.min(2,z+(R()*3|0)-1));rag.push(z);}
  let up=0,down=0;for(let i=0;i<n;i++)if(b.on[i]){const p=axis?X[i]:Y[i],e=axis?Y[i]-y0:X[i]-x0;side[i]=p>at+rag[e%500]?1:0;side[i]?up++:down++;}
  if(!up||!down)for(let i=0;i<n;i++)side[i]=(axis?X[i]:Y[i])>at?1:0;
  for(let k=0;k<b.draw.length;k++){const i=b.di[k];if(!b.on[i])continue;const p=axis?X[i]:Y[i];if(abs(p-at)<=1&&R()<.22){const j=b.draw[k];if(F[j]!==2||B[j]!==b.id)continue;b.on[i]=0;F[j]=0;VX[j]=b.vx+(R()-.5)*2.4;VY[j]=b.vy-R()*grav;}}
  for(let k=0;k<b.draw.length;k++){const j=b.draw[k];if(!b.on[b.di[k]]&&F[j]===2&&B[j]===b.id){T[j]=0;F[j]=0;wake(j);}} /* it may have been shown twice */
  heard('snap',b.x,b.y,Math.sqrt(b.live),b.t[0]);shake=Math.min(6,shake+Math.sqrt(b.m)*.02);separate(b,side);return true;}

// air shut in between a piece and a liquid presses on the piece as well, and a vacuum there holds it back
function sucked(b,pu,pv,pt){let u=0,v=0,o=0;for(const g of b.draw){const x=g%W,y=g/W|0;for(let d=0;d<4;d++){const X=x+DX[d],j=g+DX[d]+DY[d]*W;if(X<0||X>=W||j<0||j>=NC||PKS[j]!==wfN||PKT[j]<1||F[j])continue;const p=PKP[PKT[j]];if(!p)continue;u-=DX[d]*p;v-=DY[d]*p;o+=-(x-b.x)*DY[d]*p+(y-b.y)*DX[d]*p;}}
  const f=Math.hypot(u,v),q=f>b.m*.5?b.m*.5/f:1;return[pu+u*q,pv+v*q,pt+o*q];}
const sideWater=c=>{const x=c%W,u=c-W*grav;return x>0&&liquid(c-1)||x<W-1&&liquid(c+1)||u>=0&&u<NC&&liquid(u);};
function surfaceSpot(b,wide){ // an empty cell just above the water beside the body
  for(let z=0;z<8;z++){const left=R()<.5,x=Math.round(left?b.lo-1-R()*wide:b.hi+1+R()*wide);if(x<0||x>=W)continue;let y=Math.round(b.y),i=y*W+x;if(y<0||y>=Hh)continue;
    if(T[i]){let g=0;while(y>=0&&y<Hh&&T[y*W+x]&&!F[y*W+x]&&g++<200)y-=grav;if(y<0||y>=Hh||T[y*W+x])continue;}else{let g=0;while(y>=0&&y<Hh&&!T[y*W+x]&&g++<200)y+=grav;y-=grav;if(y<0||y>=Hh)continue;}
    return y*W+x;}return -1;}
// pushed-aside water raises the surface around the body, most of it close by; it cannot pass a wall. Returns the empty cell on top
function pushOut(b,v,side,rim){
  const reach=rim?R()*5:-Math.log(1-R()*.98)*(4+(b.hi-b.lo)*.3+abs(v)*4);let x=side<0?b.lo-1:b.hi+1,y=Math.round(b.y),best=-1;if(y<0||y>=Hh)return -1;let g=0;
  for(let n=0;n<=reach&&x>=0&&x<W;n++,x+=side){const lim=best>=0?8:200;g=0;
    if(T[y*W+x]){while(y>=0&&y<Hh&&T[y*W+x]&&!F[y*W+x]&&g++<lim)y-=grav;if(y<0||y>=Hh||T[y*W+x])break;}
    else{while(y+grav>=0&&y+grav<Hh&&!T[(y+grav)*W+x]&&g++<lim)y+=grav;}
    const u=y+grav;if(u<0||u>=Hh||!liquid(u*W+x))break;let e=y,h=0;const xo=x+side*2;if(xo>=0&&xo<W)while(h<6&&e>=0&&e<Hh&&!T[e*W+xo]){e+=grav;h++;}if(abs(VY[u*W+x])>.9||h>=6){if(best<0)y=Math.round(b.y);else y=best/W|0;continue;} /* that is a drop in the air, not the surface */best=y*W+x;}
  return best;}
// a shoved grain rides up its own column if nothing is above it, otherwise it lands on the rim beside the hole
function heap(b,p,v){const g0=p[6],x0=g0%W;let g=-1,j=g0,n=0;
  while(n++<60){j-=W*grav;if(j<0||j>=NC||F[j]||T[j]&&!loose(j))break;if(!T[j]){g=j;break;}}
  let side=0;if(g<0){const wide=3+(b.hi-b.lo)*.3+abs(v)*3,mid=(b.lo+b.hi)/2;
    for(let z=0;z<7&&g<0;z++){side=(z>4?-1:1)*(x0<mid+(R()-.5)*(b.hi-b.lo)*.4?-1:1);const x=Math.round(side<0?b.lo-1-R()*R()*wide:b.hi+1+R()*R()*wide);if(x<0||x>=W)continue;let y=g0/W|0,q=0;while(y>=0&&y<Hh&&q++<b.h+60&&T[y*W+x]&&!F[y*W+x])y-=grav;if(y<0||y>=Hh||T[y*W+x])continue;g=y*W+x;
      // it was hanging over a drop: let it fall from there
    }}
  if(g<0)return false;T[g]=p[0];MELT[g]=p[7];K[g]=p[1];L[g]=p[2];C[g]=p[3];A[g]=p[4];F[g]=0;S[g]=stamp;const f=abs(v);VX[g]=f>.8?(side||sgn(x0-b.x))*R()*f*.55:0;VY[g]=f>.8?-grav*R()*f*.5:0;return true;}
/* Loose grains in the way of a piece. Each one pushes its neighbour, that one the next, until the last in the line finds room at an open surface: every grain moves by one, none jumps.
   The nearest open surface gives way first, which is what throws up a rim and a spray around a hit. The hole a fast piece leaves behind does not count, it cannot suck grains around the piece in time */
let CRQ=new Int32Array(0),CRP=null,CRM=null,crN=0;
function crowd(b,lot){if(CRM===null||CRM.length!==NC){CRQ=new Int32Array(NC);CRP=new Int32Array(NC);CRM=new Int32Array(NC);crN=0;}
  const sp=Math.hypot(b.vx,b.vy),fast=sp>1.3,ux=sp?b.vx/sp:0,uy=sp?b.vy/sp:0,half=Math.min(b.rad,(abs(uy)*b.w+abs(ux)*b.h)/2+1);let M=0,done=0;
  for(let pass=0;pass<(fast?2:1)&&done<lot.length;pass++){const m=++crN;let q=0,e=0,open=[];for(let z=done;z<lot.length;z++){const g=lot[z][6];if(CRM[g]!==m){CRM[g]=m;CRP[g]=-1;CRQ[e++]=g;}}
    const own=new Set();while(q<e&&open.length<lot.length-done&&e<60000){const c=CRQ[q++],x=c%W,r=R()*4|0;for(let d=0;d<4;d++){const k=(d+r)&3,j=k===0?(x?c-1:-1):k===1?(x<W-1?c+1:-1):k===2?c-W:c+W;if(j<0||j>=NC||CRM[j]===m)continue;if(!T[j]||PH[T[j]]===3&&!F[j]){if(fast&&!pass){const rx=j%W-b.x,ry=(j/W|0)-b.y;if(rx*ux+ry*uy<0&&abs(rx*uy-ry*ux)<half)continue;}CRM[j]=m;CRP[j]=c;open.push(j);if(open.length>=lot.length-done)break;}else if(loose(j)){CRM[j]=m;CRP[j]=c;CRQ[e++]=j;}}}
    for(const o of open){const p=lot[done];let c=o,n=0;const gas=T[o]?[T[o],K[o],L[o],C[o],A[o]]:null;
      /* the line back to the piece. Cells of the piece itself are only passed through */
      let to=o,from=CRP[o];while(from>=0){if(!(F[from]===2&&B[from]===b.id)){if(T[from]){T[to]=T[from];K[to]=K[from];L[to]=L[from];C[to]=C[from];A[to]=A[from];MELT[to]=MELT[from];F[to]=0;B[to]=0;S[to]=stamp;VX[to]=VX[from]*.9+b.vx*.1/(1+n*.2);VY[to]=VY[from]*.9+b.vy*.1/(1+n*.2);wake(to);to=from;n++;}}from=CRP[from];}
      T[to]=p[0];K[to]=p[1];L[to]=p[2];C[to]=p[3];A[to]=p[4];MELT[to]=p[7];F[to]=0;B[to]=0;S[to]=stamp;VX[to]=VY[to]=0;wake(to);warm(to);
      if(gas){let j=-1;for(const d of [1,-1,W,-W,W+1,W-1,-W+1,-W-1]){const u=o+d;if(u>=0&&u<NC&&!T[u]){j=u;break;}} /* no room next to it: it is squeezed out further off, never lost */for(let z=8;j<0&&z<2000;z++){const w=2+(z>>3),x=o%W+Math.round((R()*2-1)*w),y=(o/W|0)+Math.round((R()*2-1)*w);if(x>=0&&y>=0&&x<W&&y<Hh&&!T[y*W+x])j=y*W+x;}if(j>=0){T[j]=gas[0];K[j]=gas[1];L[j]=gas[2];C[j]=gas[3];A[j]=gas[4];F[j]=0;MELT[j]=0;VX[j]=VY[j]=0;wake(j);}}
      /* the last one leaves the surface, slower the longer the line that pushed it */
      if(fast){const a=CRP[o];let nx=o%W-a%W,ny=(o/W|0)-(a/W|0);const rx=o%W-b.x,ry=(o/W|0)-b.y,r=Math.hypot(rx,ry)||1,w=sp*(.35+.5*R())/(1+n/(half+3));VX[o]=(nx*.75+rx/r*.6)*w;VY[o]=(ny*.75+ry/r*.6)*w;}
      M+=DN[p[0]];done++;}
  }
  /* what it sets moving it has to push: the momentum comes out of the piece */
  if(fast&&M){const q=1/(1+1.1*M/b.m);b.vx*=q;b.vy*=q;}
  return done;}
// a grain that was knocked out of a piece, burnt or taken since it was last drawn is no longer part of it: drawing it again would make it twice
function shed(b){let k=-1;const d=b.draw;for(let q=0;q<d.length;q++)if(F[d[q]]!==2||!T[d[q]]||B[d[q]]!==b.id){k=q;break;}if(k<0)return true;const has=new Uint8Array(b.n),keep=[],di=[],out=[];for(let q=0;q<d.length;q++){const g=d[q];if(F[g]===2&&T[g]&&B[g]===b.id){has[b.di[q]]=1;keep.push(g);di.push(b.di[q]);}else out.push(b.di[q]);}
  let n=0;for(const i of out)if(b.on[i]&&!has[i]){b.on[i]=0;n++;}b.draw=Int32Array.from(keep);b.di=Int32Array.from(di);if(n){if(n>=b.live){bod.delete(b.id);return false;}pull2(b);props(b);}return true;}
function redraw(b){if(!b.net&&!shed(b))return;b.hid=0;const c=Math.cos(b.th),s=Math.sin(b.th);mkN+=2;const old=mkN,nw=mkN+1,core=rust&&fits(b)&&!b.net;let gs=[],is=[],cov=[],vac=[];const fluid=[];
  if(core){tell();lay(b,'t','a','k','l','c','on','draw','di','G');RS.lift(b.draw.length,b.id);unlay(b,'t','a','k','l','c');RS.place(b.n,b.draw.length,b.id,b.w,b.h,0,old,b.x,b.y,c,s,b.cx,b.cy);
    gs=DNEW.slice(0,NUM[64]);is=DNI.slice(0,NUM[64]);cov=DCOV.slice(0,NUM[65]);vac=DVAC.slice(0,NUM[66]);b.hid=NUM[67];b.lo=NUM[68];b.hi=NUM[69];}
  else{pull2(b);for(const g of b.draw)if(F[g]===2&&B[g]===b.id)MK[g]=old;
  b.lo=W;b.hi=0;
  if(b.net)netPaint(b,old,nw,gs,is,cov);else{
  // tight bounds of the turned rectangle
  let ax=1e4,bx2=-1e4,ay=1e4,by=-1e4;const u0=0,u1=b.w-1,v0=0,v1=b.h-1;
  for(const u of [u0-b.cx-.5,u1-b.cx+.5])for(const v of [v0-b.cy-.5,v1-b.cy+.5]){const x=b.x+c*u-s*v,y=b.y+s*u+c*v;ax=Math.min(ax,x);bx2=Math.max(bx2,x);ay=Math.min(ay,y);by=Math.max(by,y);}
  for(let y=Math.max(0,Math.floor(ay));y<=Math.min(Hh-1,Math.ceil(by));y++)for(let x=Math.max(0,Math.floor(ax));x<=Math.min(W-1,Math.ceil(bx2));x++){
    const dx=x-b.x,dy=y-b.y,pf=c*dx+s*dy+b.cx,qf=c*dy-s*dx+b.cy;const p=Math.round(pf),q=Math.round(qf);
    if(p<0||q<0||p>=b.w||q>=b.h)continue;const i=b.G[q*b.w+p];if(i<0||!b.on[i])continue;const g=y*W+x;
    if(MK[g]!==old){if(solidFor(x,y,b.id)&&!loose(g)){b.hid++;continue;}cov.push(g);}
    MK[g]=nw;gs.push(g);is.push(i);if(x<b.lo)b.lo=x;if(x>b.hi)b.hi=x;}}}
  b.lost=b.live-gs.length;
  if(!gs.length){if(b.y<0&&b.live<600&&!(edges&1)){pull2(b);for(const g of b.draw)if(F[g]===2&&B[g]===b.id){put(g,0,AMB[g/W|0]);F[g]=0;B[g]=0;wake(g);}for(let i=0;i<b.n;i++)if(b.on[i])embers.push({x:Math.max(.5,Math.min(W-.5,b.x+c*(b.lx[i]-b.cx)-s*(b.ly[i]-b.cy))),y:b.y+s*(b.lx[i]-b.cx)+c*(b.ly[i]-b.cy),vx:b.vx,vy:b.vy,t:b.t[i],a:b.a[i],w:b.l[i],k:b.k[i],l:900});bod.delete(b.id);return;} /* over the top of the map: it comes down again, as crumbs do */if(!(b.x<0&&edges&8||b.x>=W&&edges&2||b.y<0&&edges&1||b.y>=Hh&&edges&4))unhide(b); /* covered all over by other things or pressed past a closed side, not gone from the world: its grains come out at the nearest open spot. Only an open side lets it go */for(const g of b.draw)if(F[g]===2&&B[g]===b.id){F[g]=0;if(edges){T[g]=0;K[g]=AMB[g/W|0];}}bod.delete(b.id);return;}
  if(!core)for(const g of b.draw)if(MK[g]===old){vac.push(g);MK[g]=0;}
  for(const g of cov)if(T[g]&&F[g]!==2)fluid.push([T[g],K[g],L[g],C[g],A[g],stateOf(T[g],K[g],g)===2,loose(g)?g:-1,MELT[g]]);
  if(core)RS.stampit(gs.length,vac.length,b.id);else{for(const g of vac){T[g]=0;MELT[g]=0;F[g]=0;B[g]=0;C[g]=0;L[g]=0;VX[g]=VY[g]=0;K[g]=airK();}
  for(let z=0;z<gs.length;z++){const g=gs[z],i=is[z];T[g]=b.t[i];A[g]=b.a[i];K[g]=b.k[i];L[g]=b.l[i];C[g]=b.c[i];F[g]=2;B[g]=b.id;MELT[g]=0;VX[g]=VY[g]=0;S[g]=stamp;wake(g);}for(const g of vac)wake(g);gs=Int32Array.from(gs);is=Int32Array.from(is);}
  b.draw=gs;b.di=is;
  // water and gas that was in the way: into the space left behind if that is under water, otherwise up beside the piece
  // The liquid that was in the way goes where there is room, but its volume stays in front of the piece and is pressed out from there: that is what lifts the surface, throws the rim up and brakes nothing by itself.
  // A slow piece is followed by the liquid at once; behind a fast one the hole stays open until the flow closes it
  const sub=[],dry=[],v=b.vy,quick=Math.hypot(b.vx,b.vy)>1.3;for(const g of vac)(!quick&&sideWater(g)?sub:dry).push(g);let wet=0;
  const ahead=[];if(fluid.length){const dx=sgn(b.vx)*(abs(b.vx)>abs(b.vy)*.4?1:0),dy=sgn(b.vy||grav)*(abs(b.vy)>=abs(b.vx)*.4?1:0);for(const g of cov){let x=g%W,y=g/W|0;for(let q=0;q<b.h+b.w+4;q++){x+=dx;y+=dy;if(x<0||y<0||x>=W||y>=Hh)break;const j=y*W+x;if(F[j]===2&&B[j]===b.id)continue;if(liquid(j))ahead.push(j);break;}}}
  if(PKS)for(const g of vac){PKS[g]=wfN;PKT[g]=-1;} // where it was there is no air yet, see pockets in fluid.rs
  const lost=(g,p)=>{if(!p[5]||!ahead.length)return;const j=ahead[R()*ahead.length|0];wfAdd(j,1,quick?9:3);wfAdd(g,-1);wake(j);};
  // Hitting a liquid, a piece has to set a body of it moving at once: as much as a half circle as wide as the part that is in (von Karman's sum for a boat's bottom slapping down). Ploughing on, it goes on losing
  // some of its momentum to what it throws aside
  if(quick){let M=0,n=0;for(const p of fluid)if(p[5]){M+=DN[p[0]];n++;}if(n){const sp=Math.hypot(b.vx,b.vy),wide=Math.min(n/sp,(abs(b.vy)*b.w+abs(b.vx)*b.h)/sp),was=b.slap||0,am=Math.max(was*.9,1.571*wide*wide/4*M/n),q=(b.m+Math.min(was,am))/(b.m+am)/(1+.4*M/b.m);b.slap=am;b.vx*=q;b.vy*=q;}else b.slap=0;}else b.slap=0;
  let outs=null,outAt=0;if(quick&&ahead.length)outs=outlets(b,ahead,fluid.length);
  const lot=fluid.filter(p=>p[6]>=0),put1=lot.length?crowd(b,lot):0;for(let z=0;z<put1;z++)lot[z][6]=-2;
  for(const p of fluid){let g=-1;if(p[6]===-2)continue;if(p[5])wet++;if(p[6]>=0&&heap(b,p,v))continue;
    if(outs&&p[5]&&outAt<outs.length){const [o,c]=outs[outAt++];if(!T[o]){T[o]=p[0];K[o]=p[1];L[o]=p[2];C[o]=p[3];A[o]=p[4];MELT[o]=p[7];F[o]=0;S[o]=stamp;VX[o]=VX[c];VY[o]=VY[c];wake(o);lost(o,p);continue;}}
    if(sub.length)g=sub.pop();else if(p[5]){const side=R()<.5?-1:1;g=pushOut(b,v,side,false);if(g<0)g=pushOut(b,v,-side,false);if(g<0)g=surfaceSpot(b,6);}
    if(g<0||T[g]){g=-1;while(dry.length&&g<0){const q=dry.pop();if(!T[q])g=q;}}
    if(g<0){g=surfaceSpot(b,20);if(g>=0&&T[g])g=-1;}
    if(g<0){let j=cov[0];for(let z=0;z<Hh&&g<0;z++){j-=W*grav;if(j<0||j>=NC)break;if(!T[j])g=j;}}
    if(g<0){for(let z=0;z<400&&g<0;z++){const j=R()*NC|0;if(!T[j])g=j;}}
    if(g<0)continue;T[g]=p[0];K[g]=p[1];L[g]=p[2];C[g]=p[3];A[g]=p[4];MELT[g]=p[7];F[g]=0;S[g]=stamp;VX[g]=VY[g]=0;lost(g,p);}
  for(const g of sub){if(T[g])continue; // a rising or turning piece must not leave air pockets under water
    for(let z=0;z<5;z++){const x=Math.round(R()<.5?b.lo-1-R()*9:b.hi+1+R()*9);if(x<0||x>=W)continue;let y=grav>0?0:Hh-1,n=0;while(n<Hh&&!T[y*W+x]){y+=grav;n++;}if(n>=Hh)continue;const j=y*W+x;if(!liquid(j)||(g/W|0)*grav<=y*grav)continue;swap(j,g);VX[g]=VY[g]=0;if(BGU[b.id]||BGV[b.id]||BGO[b.id]){wfAdd(g,-1);wfAdd(j,1);}/* the flow has brought this water along already */break;}}
  if(wet&&abs(v)>.9&&b.dry)heard('splash',b.x,b.y,wet*abs(v));
}
/* a melt that sets becomes one piece: grains that were liquid and have cooled enough join their neighbours of the same material, and whatever solid piece of it they touch */
let setting=[];
function fuse(){
  if(tick%6)return;hotWeld();if(!setting.length)return;const list=setting;setting=[];const same=(i,j)=>T[j]===T[i]&&A[j]===A[i]&&stateOf(T[j],K[j],j)===1,fresh=j=>!F[j]&&MELT[j]&&K[j]<ML[T[j]]*(T[j]===WATER?.997:.9)&&abs(VX[j])+abs(VY[j])<1.2;
  const done=new Set();
  for(const s of list){if(done.has(s)||!T[s]||!fresh(s)||stateOf(T[s],K[s],s)!==1)continue;const st=[s],got=[],pieces=new Set();let held2=false;done.add(s);
    while(st.length){const c=st.pop();got.push(c);const x=c%W;for(const j of [x?c-1:-1,x<W-1?c+1:-1,c-W,c+W]){if(j<0||j>=NC||!same(c,j))continue;if(F[j]===1)held2=true;else if(F[j]===2)pieces.add(B[j]);else if(!done.has(j)&&fresh(j)){done.add(j);st.push(j);}}}
    if(held2&&!pieces.size){for(const c of got){F[c]=1;MELT[c]=0;if(cracked(c))A[c]=0;}continue;}
    if(!pieces.size&&got.length<7)continue;const id=freshB();let m=0,vx=0,vy=0;
    for(const p of pieces){const b=bod.get(p);if(!b)continue;unhide(b);for(const g of b.draw)if(F[g]===2&&B[g]===p)B[g]=id;m+=b.m;vx+=b.vx*b.m;vy+=b.vy*b.m;bod.delete(p);}
    for(const c of got){F[c]=2;B[c]=id;MELT[c]=0;if(cracked(c))A[c]=0;VX[c]=VY[c]=0;wake(c);}const w=m+got.length*Math.min(25,DN[T[s]]),id2=freshB(),o=build(flood(got[0],id,id2),id2);o.hot=tick;if(m){o.vx=vx/w;o.vy=vy/w;}}}
// two pieces of the same stuff that touch while both are still close to melting grow together
function hotWeld(){
  for(const b of [...bod.values()]){if(b.hot===undefined||bod.get(b.id)!==b)continue;if(abs(tick-b.hot)>900){b.hot=undefined;continue;}
    let o=null,at=-1;for(const g of b.draw){if(F[g]!==2||B[g]!==b.id||K[g]<ML[T[g]]*.6)continue;const x=g%W;for(const j of [x?g-1:-1,x<W-1?g+1:-1,g-W,g+W])if(j>=0&&j<NC&&F[j]===2&&B[j]!==b.id&&T[j]===T[g]&&A[j]===A[g]&&K[j]>ML[T[j]]*.6&&bod.has(B[j])){o=bod.get(B[j]);at=g;break;}if(o)break;}
    if(!o)continue;const id=freshB(),to=(bod.set(id,b),freshB());bod.delete(id);unhide(b);unhide(o);for(const q of [b,o])for(const g of q.draw)if(F[g]===2&&B[g]===q.id)B[g]=id;bod.delete(b.id);bod.delete(o.id);const n=build(flood(at,id,to),to),m=b.m+o.m;n.vx=(b.vx*b.m+o.vx*o.m)/m;n.vy=(b.vy*b.m+o.vy*o.m)/m;n.hot=b.hot;}}
function weld(id){ // a new stroke that touches an older chunk becomes part of it
  for(let i=0;i<NC;i++)if(F[i]===2&&B[i]===id){const x=i%W;for(const j of [x?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<NC&&F[j]===2&&B[j]!==id&&T[j]&&ELAS[T[j]]===ELAS[T[i]]){const o=B[j];bod.delete(o);for(let z=0;z<NC;z++)if(F[z]===2&&B[z]===o)B[z]=id;}}}
// gauge pressure (atm) of the air just outside one face of a chunk cell
// a gap of a few grains is too small to tell its pressure from the grid
const roomy=c=>{const a=c%PW;return(a&&!BLK[c-1]?1:0)+(a<PW-1&&!BLK[c+1]?1:0)+(c>=PW&&!BLK[c-PW]?1:0)+(c<PW*(PH2-1)&&!BLK[c+PW]?1:0)>1;};
function faceP(x,y,d,id){for(let q=1;q<6;q++){const a=x+DX[d]*q,b=y+DY[d]*q;if(a<0||b<0||a>=W||b>=Hh)return 0;const j=b*W+a;if(F[j]===2&&B[j]===id)return 0;const c=CI[j];if(!BLK[c]){const v=AP[c]+RP[c];return v>.05||v<-.05?AP[c]*ATMF+RP[c]*(roomy(c)?ATMF:1):0;}if(F[j])return 0;}return 0;}
let pressing=false;const ATMF=5.6; // one atmosphere on one face of a grain, against the weight of a grain of water: the real figure for grains of 17 cm and 25 steps a second
const KNOWN=spot('KNOWN',Uint8Array,65536);
function chunks(){tell();for(const b of bod.values()){const v=Math.hypot(b.vx,b.vy);b.from=v>2?[b.x,b.y,v]:null;}
  pressing=!!AIRM&&(regions>0||AP.some(v=>v>.05||v<-.05));
  if(MK.length!==NC){MK=spot('MK',Int32Array,NC);SV=new Float32Array(NC);mkN=0;}
  if(rust){KNOWN.fill(0);for(const id of bod.keys())KNOWN[id]=1;KNOWN[held]=held?1:0;if(mpc.n)KNOWN[mpc.id]=1;for(let c=0;;c=NUM[64]){const i=RS.stray(c);if(i<0)break;c=NUM[64];const id=B[i],n=freshB();build(flood(i,id,n),n);KNOWN[n]=1;if(F[i]===2&&T[i]&&!KNOWN[B[i]]){KNOWN[B[i]]=1;}}}
  else{let seen=0;for(let t=0;t<NT;t++){if(!RUN[t])continue;const x0=(t%TW)<<4,y0=(t/TW|0)<<4,x1=Math.min(W,x0+16),y1=Math.min(Hh,y0+16);for(let y=y0;y<y1;y++)for(let x=x0,i=y*W+x0;x<x1;x++,i++)if(F[i]===2){if(!T[i]){F[i]=0;continue;}const id=B[i];if(id&&(id===seen||id===held||mpc.n&&id===mpc.id))continue;if(id&&bod.has(id)){seen=id;continue;}const n=freshB();build(flood(i,id,n),n);}}}
  const all=[...bod.values()];for(const b of all){b.nap=b.still>24&&(tick+b.id)%6!==0&&!pressing&&!quake&&!(ripOn&&b.wave*SHOCK>9000);}
  for(const b of all){ if(b.nap)continue; // damage: melted, burnt or blasted cells leave the piece
    let hurt=false;for(let q=0;q<b.draw.length;q++){const g=b.draw[q];if(T[g]&&F[g]===2&&B[g]===b.id){if(b.t[b.di[q]]!==T[g])b.t[b.di[q]]=T[g];}else if(b.on[b.di[q]]){b.on[b.di[q]]=0;hurt=true;}}
    if(hurt){pull2(b);if(b.on.every(v=>!v)){for(const g of b.draw)if(F[g]===2&&B[g]===b.id)F[g]=0;bod.delete(b.id);}else{for(let q=0;q<b.draw.length;q++)if(!b.on[b.di[q]]&&F[b.draw[q]]===2&&B[b.draw[q]]===b.id){T[b.draw[q]]=0;F[b.draw[q]]=0;}separate(b);}}
  }
  if(lit.size)launchShots(); // before anything moves, and after what the blast broke off is gone
  softN=0;for(const b of bod.values())if(b.sim)softN+=b.net.links.length>>2;gels=[];offGel(1);
  for(const b of [...bod.values()]){owed();
    if(!bod.has(b.id))continue;b.age++;if((tick+b.id)%6===0&&heatMoves(b))continue;if(b.nap&&b.still>24&&!b.sim)continue;b.load=[];if(b.car)for(const [k,e] of b.car)if(tick-e.t>7||!bod.has(k))b.car.delete(k);else if(b.sim&&!asleep(bod.get(k)))continue;else for(const q of e.l)b.load.push(q); /* pieces at rest are looked at every sixth step, each in its own turn */if(b.cool)b.cool--;
    // water holding it up, air pushing it, loose material piled on it
    const rows=new Map();let pu=0,pv=0,pt=0,mu=0,mv=0,mt=0,side=0,fuel=false,vib=-1,lo=W,hi=0;const heavy=(tick+b.id)%6===0,tops=heavy?[]:null;
    const core=rust&&b.draw.length<=MAP.maxc>>1;let got=null;if(core){DSK.draw.set(b.draw);RS.feel(b.draw.length,b.id,b.x,b.y,VIB,I.FUEL,MAGN,pressing?1:0,heavy?1:0,b.vx,b.vy);got=NUM.slice(64,79);side=got[14];[pu,pv,pt,mu,mv,mt,lo,hi,vib]=got;fuel=got[9]>0;if(heavy)for(let q=0;q<got[13];q++)tops.push([DTOP[q*3],DTOP[q*3+1],DTOP[q*3+2]]);}
    else for(const g of b.draw){const x=g%W,y=g/W|0;if(x<lo)lo=x;if(x>hi)hi=x;if(T[g]===VIB)vib=g;else if(T[g]===I.FUEL)fuel=true;let w=0;if(x&&F[g-1]!==2&&liquid(g-1))w=DN[T[g-1]];else if(x<W-1&&F[g+1]!==2&&liquid(g+1))w=DN[T[g+1]];
      let q=rows.get(y);if(!q)rows.set(y,q=[0,0,0]);q[0]++;q[2]+=x;if(w)q[1]=w;
      if(magnetic&&FERRO[T[g]]&&K[g]<CURIE[T[g]]){const c=CI[g],t=T[g],w=DN[t];let fx,fy;if(t===MAGN){const z=L[g]*w*.05;fx=HXM[c]*z;fy=HYM[c]*z;}else{fx=GXM[c]*FERRO[t]*w*.25;fy=GYM[c]*FERRO[t]*w*.25;}mu+=fx;mv+=fy;mt+=(x-b.x)*fy-(y-b.y)*fx;}
      if(stormy){if(flowing)for(let d=0;d<4;d++){const v=windOn(x,y,d,b.id,b.vx,b.vy);if(v){const fx=-DX[d]*v,fy=-DY[d]*v;pu+=fx;pv+=fy;side+=fx;pt+=(x-b.x)*fy-(y-b.y)*fx;}}}else if(flowing){const c=CI[g],u=FXN[c],w=FYN[c];if(u*(u-b.vx)>0)pu+=(u-b.vx)*.09;if(w*(w-b.vy)>0)pv+=(w-b.vy)*.09;} /* moving air pushes a piece until it moves as fast; the wake it makes itself cannot drive it on */
      if(pressing){for(let d=0;d<4;d++){const v=faceP(x,y,d,b.id);if(v){const fx=-DX[d]*v,fy=-DY[d]*v;pu+=fx;pv+=fy;pt+=(x-b.x)*fy-(y-b.y)*fx;}}}
      if(heavy){const u=g-W*grav;if(u>=0&&u<NC&&T[u]&&!F[u]&&stateOf(T[u],K[u],u)===1){let s=0,j=u,n=0;while(j>=0&&j<NC&&T[j]&&!F[j]&&stateOf(T[j],K[j],j)===1&&n++<80){s+=DN[T[j]];j-=W*grav;}tops.push([x,y,s]);}}}
    b.side=side;if(heavy)b.pile=tops;b.lo=lo;b.hi=hi;let buoy=0,wetN=0,bt=0;if(core)[buoy,wetN,bt]=got.subarray(10);else for(const [,q] of rows)if(q[1]){buoy+=q[0]*q[1];wetN+=q[0];bt+=q[0]*q[1]*(q[2]/q[0]-b.x);}
    // a level piece sits between two rows of the grid. What it takes up of the water counts to the fraction, or it could never find its balance
    if(wetN&&wetN<b.draw.length&&grav&&!b.sim&&abs(Math.sin(b.th))<.02&&b.draw.length){const i=b.di[0],off=b.y+Math.sin(b.th)*(b.lx[i]-b.cx)+Math.cos(b.th)*(b.ly[i]-b.cy)-(b.draw[0]/W|0);buoy=Math.max(0,buoy+Math.max(-.6,Math.min(.6,off))*grav*(hi-lo+1)*buoy/wetN);}
    b.dry=!wetN||wetN<b.draw.length*.5;b.buoy=buoy;const f=wetN/(b.draw.length||1),all=b.m+buoy*.3;
    if(mu||mv||mt){const q=Math.min(1,b.m*.22/(Math.hypot(mu,mv)+1e-6)),z=Math.min(1,b.m*G*3/(abs(mt)+1e-6));pu+=mu*q;pv+=mv*q;pt+=mt*z;b.om*=.96;}
    if(wetN&&NUM[119])[pu,pv,pt]=sucked(b,pu,pv,pt);
    if(pullOn){const h=hauled(b,wetN?buoy/wetN:0,wetN);b.vx+=h[0]/all;b.vy+=h[1]/all;b.om+=h[2]/b.I;const m=(abs(h[0])+abs(h[1]))/b.m;if(b.gst===undefined||abs(m-b.gst)>.004+b.gst*.2){b.gst=m;b.still=0;b.quiet=false;b.mark=null;}}
    if(tick-(b.shut??-99)<15&&(b.shut===tick||pu*b.vx+pv*b.vy>0))pu=pv=pt=0; // the push of a charge that is shut in with it has been counted already, see launchShots: what is left of its gas may slow it but not drive it on
    b.vy+=grav*G*(b.m-buoy)/all+pv/all;b.vx+=pu/all;b.om+=(-grav*G*bt+pt)/(b.I*(1+buoy/b.m*.3));
    const dr=Math.min(.7,.03*f*Math.min(3,buoy/b.m+.3)+(wetN?.5*syrup(b)/Math.max(3,b.rad)*Math.min(1,buoy/b.m*2):0));b.vx*=1-dr-.002;b.vy*=1-dr-(AIRM?.002:0);if(wetN&&abs(b.vy)<.06&&abs(b.m-buoy)<(hi-lo+1)*buoy/wetN)b.vy*=.8; /* in balance to within one row of grains */b.om*=1-dr*2-.003;
    if(fuel)b.om=b.om*.7-Math.sin(b.th)*.004; // anything carrying rocket fuel gets a simple guidance system, or it would tumble
    b.vx+=QA;if(abs(pu)+abs(pv)>b.m*G*.35||side&&abs(side)*b.live>b.m*G*(hi-lo+1)**2*.6||abs(QA)>G*.02){b.still=0;b.quiet=false;b.mark=null;} // a steady pull must be able to get a resting piece going
    if(isGel(b)){gels.push(b);continue;}if(b.bed&&inBed(b))continue;
    if(wetN>3)stagn(b,b.vx,b.vy);
    {const q=Math.min(1,9/(Math.hypot(b.vx,b.vy)+1e-9));if(mpHit(b,b.vx*q,b.vy*q))continue;}
    if(!mpHit(b,b.vx,b.vy,1)&&splatter(b))continue;
    if(b.sim){if(b.pile)b.load.push(...b.pile);const e0=kinE(b),r=softStep(b);{const v=Math.max(r.hit,r.dug);if(v>1.2&&r.worst.length)crater(b,r.worst,e0-kinE(b),v);}redraw(b);if(!bod.has(b.id))continue;if(b.sim.broke){b.sim.broke=false;pull2(b);const l2=separate(b);if(l2.length!==1||l2[0]!==b){heard('snap',b.x,b.y,Math.sqrt(b.live),b.t[0]);shake=Math.min(6,shake+Math.sqrt(b.m)*.02);continue;}}
      if(b.sim&&b.sim.age%8===0&&renet(b)){redraw(b);const l2=separate(b);if(l2.length!==1||l2[0]!==b||!b.sim)continue;}
      if(b.sim&&!(b.sim.age<b.sim.least)&&(b.sim.calm>18||b.live<40&&b.sim.age>20&&b.sim.calm>4))goStiff(b);const w=Math.max(r.hit,r.dug),v=w-(b.felt||0);b.felt=Math.max(w,(b.felt||0)*.97);if(v>.5&&r.l.length){const p=r.l.find(p=>p.jn>0)||r.l[0];heard('knock',b.x,b.y,b.m*v*v,{id:b.id,t:b.t[b.on.indexOf(1)],u:p.j>=0?T[p.j]:I.STONE,w:b.w,h:b.h,n:b.live,m:b.m});shake=Math.min(6,shake+Math.sqrt(b.m)*v*.01);const q=Math.min(1,.25+b.m/900)*Math.min(1,2/Math.sqrt(r.l.length));for(const p of r.l)if(p.jn>0){ripHit(p.px|0,p.py|0,v,q*.5);if(p.j>=0)ripHit(p.gx,p.gy,v,q);if(p.j>=0&&T[p.j]===VIB)L[p.j]=Math.min(3000,L[p.j]+b.m*v*v/r.l.length*.5);}}continue;}
    const pre=Math.hypot(b.vx,b.vy)+abs(b.om)*b.rad,legs=Math.ceil(Math.min(VTOP*1.5,pre)/9)||1,parts2=pre<.3?1:1/((Math.min(12*legs,Math.ceil(pre/.8)||1))+1);b.gives=0;b.thud=0;let l=touches(b);if(grind(b,l))l=touches(b);l=goesIn(b,l);const e1=pre>1.2?kinE(b):0;let hitV=solve(b,l,parts2),soft=false,dug=b.dug;if(e1){const v=Math.max(hitV,b.thud,b.dug);if(v>1.2)crater(b,l,e1-kinE(b),v);}
    {const q=Math.hypot(b.vx,b.vy);if(q>VTOP){b.vx*=VTOP/q;b.vy*=VTOP/q;}}b.om=Math.max(-4/b.rad,Math.min(4/b.rad,b.om));
    const sp=Math.hypot(b.vx,b.vy)+abs(b.om)*b.rad;
    // at rest only when the centre of mass sits over the supports; otherwise it is slowly starting to tip
    let s0=1e4,s1=-1e4;for(const p of l)if(p.ny*grav<-.35){if(p.px<s0)s0=p.px;if(p.px>s1)s1=p.px;}
    let lw=0,lx=0,li=0;for(const [x,,w] of b.load){const r=x-b.x;lw+=w;lx+=w*r;li+=w*r*r;}const cx=b.x+lx/(b.m+lw),own=b.x>s0+.3&&b.x<s1-.3;
    if(own&&grav&&l.length&&(cx<s0||cx>s1))b.om+=grav*G*lx/(b.I+li); // the load on its free end tips it
    const steady=(grav&&own&&cx>s0-.3&&cx<s1+.3)||!grav||(l.length>0&&buoy>b.m*.9);
    if(steady&&l.length&&sp<.2&&hitV<.3&&!wetN&&!quake&&abs(mu)<b.m*G*.3){b.vx*=.5;b.vy*=.5;b.om*=.4;}
    // a supported piece that has not got anywhere in 40 steps is at rest, however much its neighbours fidget
    if(!l.length||!steady||sp>.25||hitV>.6)b.quiet=false;if((tick+b.id)%40===0){const p=b.mark;b.quiet=!!p&&l.length>0&&steady&&!wetN&&abs(b.x-p[0])+abs(b.y-p[1])+abs(b.th-p[2])*b.rad<.6;b.mark=[b.x,b.y,b.th];}
    if(l.length&&sp<(b.quiet?.25:.05)&&steady)b.still=b.quiet?Math.max(9,b.still+1):b.still+1;else b.still=0;
    if(b.still>8){b.vx=b.vy=b.om=0;}
    else{const n=Math.min(12*legs,Math.ceil(sp/.8)||1),torn=new Set(),leg=Math.ceil(n/legs);
      for(let z=0;z<n;z++){if(z&&z%leg===0){redraw(b);if(!bod.has(b.id)||mpHit(b,b.vx*leg/n,b.vy*leg/n))break;} /* a fast piece pushes aside what is in its way several times a step */b.x+=b.vx/n;b.y+=b.vy/n;b.th+=b.om/n;if(sp>1.2&&bore(b,torn)&&Math.hypot(b.vx,b.vy)<.5)hitV=Math.max(hitV,1);let c=touches(b);if(grind(b,c))c=touches(b);c=goesIn(b,c);if(!c.length)continue;l=c;
        const deep=c.filter(p=>p.deep&&(!p.y||p.y>=SOFTY||b.stuck));if(deep.length){let nx=0,ny=0;for(const p of deep){nx+=p.nx;ny+=p.ny;}const m=Math.hypot(nx,ny);if(m>.1){b.x+=nx/m*.3;b.y+=ny/m*.3;}}
        {const e0=kinE(b);b.thud=0;const h=solve(b,c,parts2),v=Math.max(h,b.thud,b.dug);hitV=Math.max(hitV,h);if((hitV>.9||v>.9)&&!punch(b,c,parts2)&&v>1.2)crater(b,c,e0-kinE(b),v);}dug=Math.max(dug,b.dug);}
      if(bod.has(b.id)){const over=l.length&&b.hid>2+b.live*.002&&!b.gives&&yieldOf(b.t[heart(b)],b.k[heart(b)])<SOFTY;if(b.bent&&b.lost>4+b.live*.01&&yieldOf(b.t[heart(b)],b.k[heart(b)])<SOFTY){pull2(b);bake(b);b.draw=b.draw.filter((g,q)=>b.on[b.di[q]]);b.di=b.di.filter(i=>b.on[i]);}if(b.gives||over){pull2(b);mould(b,l);if(b.gives)b.still=0;}}if(bod.has(b.id))redraw(b);if(torn.size)reforge(torn);if(!bod.has(b.id))continue;
      if(b.gives){const p=l.find(p=>p.gave&&p.o&&bod.get(p.o.id)===p.o&&p.j>=0&&T[p.j]===b.t[p.i]&&COLDW.has(T[p.j]));if(p){coldWeld(b,p.o);continue;}}}
    {const v=Math.max(hitV,dug*.8,b.thud*.7);b.hush=(b.hush||0)*.97;if(v>.35+b.hush&&b.live>5&&l.length){b.hush=v;const p=l.find(p=>!!p.soft===(dug*.8>hitV))||l[0];heard('knock',b.x,b.y,b.m*v*v,{id:b.id,t:b.t[b.on.indexOf(1)],u:p.j>=0?T[p.j]:I.STONE,w:b.w,h:b.h,n:b.live,m:b.m});}
      if(dug>1.2&&hitV<=.9)shake=Math.min(6,shake+Math.sqrt(b.m)*dug*.008);}
    // a knock squeezes both sides, and the squeeze runs on from there
    {const w=Math.max(hitV,dug),v=(w-(b.felt||0))*(tick===b.crushed?.5:1);b.felt=Math.max(w,(b.felt||0)*.97); /* what crushed the rock is spent; a blow counts once, being pressed on does not */if(v>.6&&l.length){const q=Math.min(1,.25+b.m/900)*Math.min(1,2/Math.sqrt(l.length));for(const p of l){ripHit(p.px|0,p.py|0,v,q*.5);if(p.j>=0){if(!F[p.j]&&!liquid(p.j)&&!(tick-(b.crushed??-99)<12))ripHit((p.gx-p.nx*5)|0,(p.gy-p.ny*5)|0,v,q*5);else ripHit(p.gx,p.gy,v,q);}/* loose ground gives way, so it is pushed for longer */}}}
    // what a knock does
    if(hitV>.9){const e=b.m*hitV*hitV;for(const p of l){if(p.j<0)continue;if(T[p.j]===VIB){soft=true;L[p.j]=Math.min(3000,L[p.j]+e/l.length*.5);}else if(T[p.j]&&!F[p.j]){VX[p.j]+=(R()-.5)*hitV*1.6;VY[p.j]-=hitV*R()*.4*grav;}}
      if(vib>=0&&F[vib]===2){L[vib]=Math.min(3000,L[vib]+e*.3);soft=true;}
      shake=Math.min(6,shake+Math.sqrt(b.m)*hitV*.012);
      if(hitV>2.6&&!soft&&FRAG.has(b.t[b.on.indexOf(1)])){heard('shatter',b.x,b.y,Math.sqrt(b.live));const own=[...b.draw].filter(g=>F[g]===2&&B[g]===b.id);crumble(b);for(const g of own)if(T[g]&&!F[g]){VX[g]=b.vx+(R()-.5)*hitV;VY[g]=-hitV*R()*.4*grav;}continue;}}
    const rung=ripOn&&b.wave*SHOCK>2250&&(tick+b.id)%2===0; // a wave is through a beam in a few steps, so look more often while one is
    if(l.length&&!b.cool&&(hitV>.9||heavy||rung)){if(b.pile)b.load.push(...b.pile);pull2(b); /* how hot it is now */stress(b,l,soft?0:Math.min(5,Math.max(0,hitV-.3)*1.1));}
  }
  owed();gelRun();
  // how much of the way it was headed for a piece really got: in between two steps it is drawn that much further on, and not where it would be if nothing held it back
  for(const b of bod.values())if(b.from){b.went=Math.min(1,Math.hypot(b.x-b.from[0],b.y-b.from[1])/b.from[2]);b.from=null;}else b.went=1;
}
