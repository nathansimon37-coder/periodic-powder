/* ---------- weather, smoke, plasma, magnets and mushroom clouds ---------- */
const VAPR=I.VAPR,CLOUD=I.CLOUD,SMOK=I.SMOK,PLAS=I.PLAS,MAGN=I.MAGN,SOIL=I.SOIL,SEED=I.SEED;
let HU,CU,QC,FXN,FYN,flowing=false,GXM,GYM,HXM,HYM,magnetic=false,magCells=0,magSeen=0,bolts=[],plumes=[],flash=0,bangE=0,bangX=0,bangY=0,day=1,wind=0;
function coarse(){const n=PW*PH2;HU=new Uint8Array(n);CU=new Uint8Array(n);QC=new Float32Array(PW);FXN=new Float32Array(n);FYN=new Float32Array(n);GXM=new Float32Array(n);GYM=new Float32Array(n);HXM=new Float32Array(n);HYM=new Float32Array(n);magnetic=flowing=false;bolts=[];plumes=[];flash=0;bangE=0;ambient();}
// air temperature by height: outdoors it gets colder as you go up, and follows the sun
function ambient(){day=env.sky?.5+.5*Math.sin(tick/1500+.9):1;if(!AMB||AMB.length!==Hh)AMB=new Float32Array(Hh);for(let y=0;y<Hh;y++)AMB[y]=env.K+(env.sky?4*(day-.5)-env.lapse*(1-y/Hh):0);}
// how many cells in 16 can be water vapour before the air is full: doubles about every 10 degrees, like the real curve
const holds=k=>2.2*Math.exp((k-293)/14.4);
const airy=()=>atm>.05&&atm<20;
spec('H2O',(i,x,y,s)=>{
  if(s===3){const c=CI[i];if(RP[c]<.5&&airy()&&R()<.12&&emptyNb(x,y)>=0){T[i]=VAPR;L[i]=0;return true;}return;}
  if(s===2&&y&&!T[i-W]&&R()<.0035*LZ&&airy()){const c=CI[i-W],h=holds(K[i]);if(HU[c]<h&&R()<(1-HU[c]/h)*Math.min(4,.35*Math.exp((K[i]-293)/22))){const k=K[i];put(i,VAPR,k);swap(i,i-W);return true;}}});
// outdoors, moisture mixes through the lower and middle air rather than shooting straight to the top
const mix=(i,x,y)=>{if(!env.sky||flowing||K[i]>AMB[y]+15)return false;if(R()<.5)return true;const h=y/Hh-.3-.09*Math.sin(x*.043+tick*.0005)-.06*Math.sin(x*.097-tick*.0003),up=Math.max(-.45,Math.min(.45,h*2)),r=R();let a=x,b=y;if(r<.5)a+=R()<.5?-1:1;else b+=R()<.5+up?-1:1;if(a<0)a=W-1;else if(a>=W)a=0;const j=b*W+a;if(b>=0&&b<Hh&&!T[j])swap(i,j);return true;};
spec('VAPR',(i,x,y)=>{if(R()>.3)return mix(i,x,y);const h=HU[CI[i]]||1,n=holds(K[i]);
  const j=nb(x,y);if(j>=0&&T[j]&&T[j]!==VAPR&&T[j]!==CLOUD&&T[j]!==FIRE&&T[j]!==SMOK&&h>holds(K[j])*1.3&&K[j]<350&&R()<.2){put(i,WATER,Math.min(K[i],K[j]+6));return true;}
  if(h>n&&R()<.5*(1-n/h)){put(i,CLOUD,K[i]);return true;}});
spec('CLOUD',(i,x,y)=>{const c=CI[i];if(R()<.06){const n=holds(K[i]);if(HU[c]<n*.6&&CU[c]<n*4){T[i]=VAPR;return true;}}
  if(CU[c]>10&&R()<.00028*(CU[c]-10)*(c>=PW&&CU[c-PW]>6?1.6:.6)){const k=K[i];put(i,WATER,k<267?Math.min(k,262):Math.max(k,275));return true;}
  if(flowing||K[i]>AMB[y]+12)return; // hot cloud rises like any gas, cool cloud just floats
  if(wind&&R()<Math.abs(wind)*(1.5-y/Hh)){let a=x+Math.sign(wind);if(a<0)a=W-1;else if(a>=W)a=0;const j=y*W+a;if(!T[j]||T[j]===VAPR)swap(i,j);return true;}
  if(R()>.45)return true;
  // droplets drift towards thicker cloud nearby, so it gathers into heaps instead of thinning to haze
  let dx=0,dy=0;const cx=x>>2,cy=y>>2,a=cx+(R()*9|0)-4,b=cy+(R()*5|0)-2;
  if(R()<.25-y/Hh*2.2)dy=1;
  else if(a>=0&&b>=0&&a<PW&&b<PH2&&CU[b*PW+a]>CU[c]){dx=Math.sign(a-cx);dy=R()<.6?Math.sign(b-cy):0;}
  else if(R()<.12){const d=R()*4|0;dx=DX[d];dy=DY[d];}else return true;
  const u=x+dx,v=y+dy,j=v*W+u;if(u>=0&&v>=0&&u<W&&v<Hh&&(!T[j]||T[j]===VAPR)&&(CI[j]===c||CU[CI[j]]<13))swap(i,j);return true;});
spec('SMOK',(i,x,y)=>{if(L[i]<=0)L[i]=260+R()*340;if(--L[i]<=1){T[i]=0;return true;}if(!plumes.length&&K[i]<AMB[y]+25&&R()>.3)return true;});
spec('PLAS',(i,x,y)=>{K[i]*=.988;if(K[i]<3600){const a=A[i];if(a){T[i]=a;A[i]=0;}else put(i,R()<.3?FIRE:0,Math.min(K[i],2500));return true;}
  const n=nb(x,y);if(n>=0&&T[n]&&T[n]!==PLAS&&CO[T[n]]>0){K[n]+=(K[i]-K[n])*.02*Math.min(1.6,2.4/capAt(T[n],K[n],CI[n]));if(CD[T[n]]&&!C[n]&&R()<.02)C[n]=4;}
  if(R()<.004)shoot(x,y,3,1.5);});
spec('SOIL',(i,x,y)=>{if(K[i]>420){if(L[i]>0){const n=emptyNb(x,y);if(n>=0){L[i]--;put(n,VAPR,K[i]);}}return;}
  const n=nb(x,y);if(n<0)return;if(T[n]===WATER&&L[i]<3&&stateOf(WATER,K[n],n)===2&&R()<.05*LZ){put(n,0,K[n]);L[i]++;}
  else if(T[n]===SOIL&&L[i]>L[n]+1&&R()<.1*LZ){L[i]--;L[n]++;}
  else if(!T[n]&&L[i]>0&&R()<.0002*LZ){L[i]--;put(n,VAPR,K[i]);}});
// a seed on damp soil sends up a stem; the water it drinks leaves again through the leaves
spec('SEED',(i,x,y)=>{if(K[i]>420){put(i,I.ASH);return true;}if(K[i]<276||L[i]>70||R()>.02)return;
  let s=-1;for(let q=0;q<4;q++){const n=nb(x,y);if(n>=0&&T[n]===SOIL&&L[n]>0){s=n;break;}}if(s<0)return;F[i]=1;
  let a=x,b=y-1,g=0;while(b>1&&g++<60){if(T[b*W+a]===I.PLANT){b--;continue;}if(a>0&&T[b*W+a-1]===I.PLANT){a--;b--;continue;}if(a<W-1&&T[b*W+a+1]===I.PLANT){a++;b--;continue;}break;}
  const j=b*W+a;if(b<1||T[j]&&T[j]!==VAPR&&T[j]!==CLOUD)return;const was=T[j];put(j,I.PLANT,K[i]);F[j]=1;L[i]++;L[s]--;
  const e=j+(R()<.5?-1:1)*(1+(R()*2|0));if(L[i]>6&&(e/W|0)===b&&!T[e]){if(R()<.45&&(T[e-1]===I.PLANT||T[e+1]===I.PLANT)){put(e,I.PLANT,K[i]);F[e]=1;}else put(e,was||VAPR,K[i]);}
  else if(R()<.12){const d=j+(R()<.5?-1:1),l=d+W;if(!T[d]&&b<Hh-1){put(d,I.PLANT,K[i]);F[d]=1;}}
  // a leaf somewhere along the stem, longer lower down
  if(L[i]>5){const h=y-b,at=R()*h*.85|0,s=R()<.5?-1:1,n=Math.min(7,2+(h-at)*.16)|0;let a0=-1;for(let q=x-4;q<=x+4;q++)if(q>=0&&q<W&&T[(b+at)*W+q]===I.PLANT)a0=q;if(a0>=0)for(let q=1;q<=n;q++){const e=a0+s*q,g=b+at-(q>n*.6?(n*.6-(q-n*.6))|0:q*.6|0);if(e<1||e>=W-1||g<1||T[g*W+e]&&T[g*W+e]!==VAPR)break;const k=g*W+e;if(T[k]===VAPR)break;put(k,I.PLANT,K[i]);F[k]=1;}}});

// wood and plants keep their own fire going: a burning cell stays hot, flames into open air and dries out its neighbours until they catch
const smoulder=(ig,eat,push)=>(i,x,y)=>{if(K[i]<ig||!env.ox||!AIRM)return;wake(i);warm(i);let air=-1;
  for(let d=0;d<4;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const n=b*W+a,t=T[n];if(t===WATER&&K[n]<373){K[i]-=70;K[n]+=8;return;}if(!t||t===FIRE||t===SMOK||t===VAPR)air=n;}
  if(air<0){if(R()<.04)K[i]+=20;return;}
  K[i]=Math.min(1150,K[i]+70);if(!T[air]&&R()<.09){put(air,FIRE,1250);A[air]=I.WOOD;}
  for(let q=0;q<2;q++){const a=x+(R()*3|0)-1,b=y+(R()*3|0)-1;if(a<0||b<0||a>=W||b>=Hh)continue;const n=b*W+a,t=T[n];if((t===I.WOOD||t===I.PLANT)&&K[n]<ig+120)K[n]+=push*R()*(b<y?1.5:1);}
  if(R()<eat){if(R()<.07)put(i,I.C,900);else{put(i,FIRE,1200);A[i]=I.WOOD;}return true;}};
spec('WOOD',smoulder(570,.006,60));spec('PLANT',smoulder(520,.02,90));

// lightning: thick cloud (or a thick ash plume) separates charge until the air gives way
const GASY=t=>!t||PH[t]===3;
function zap(x,y,len=Hh){
  let tx=-1,ty=Hh;for(let a=Math.max(0,x-34);a<Math.min(W,x+35);a+=2)for(let b=y+4;b<ty;b++){const t=T[b*W+a];if(!GASY(t)&&stateOf(t,K[b*W+a],b*W+a)!==3){const lead=CD[t]===1?14:0;if(b-lead+Math.abs(a-x)*.5<ty){ty=b-lead+Math.abs(a-x)*.5|0;tx=a;}break;}}
  const walk=(a,b,n,main)=>{const pts=[[a,b]];for(let q=0;q<n;q++){const pull=main&&tx>=0?Math.max(-1,Math.min(1,(tx-a)/Math.max(6,(ty-b)))):0;a+=Math.round((R()*2-1)*1.4+pull);b+=R()<.86?1:0;if(a<0||a>=W||b>=Hh)break;const j=b*W+a,t=T[j];if(q%3===0)pts.push([a,b]);
      if(!GASY(t)&&stateOf(t,K[j],j)!==3){if(!main)break;pts.push([a,b]);struck(j,a,b);break;}
      if(t===0||t===CLOUD||t===VAPR){K[j]=Math.max(K[j],main?7000:2600);if(t===CLOUD)T[j]=VAPR;}if(q%8===0&&AIRM)AP[CI[j]]+=main?7:1.5;
      if(main&&R()<.035)walk(a,b,8+R()*26|0,false);}
    bolts.push({p:pts,l:main?1:.7,w:main?1:.45});};
  heard('thunder',x,y,1);walk(x,y,len,true);flash=Math.min(1,flash+.4);shake=Math.min(6,shake+2);}
function struck(j,a,b){const t=T[j];if(CD[t]&&t!==WATER&&!C[j])C[j]=4;if(EX[t]||IG[t]&&!METAL[t])K[j]=Math.max(K[j],(EX[t]?EX[t][0]:IG[t])+500);
  if(t===I.SAND||t===SOIL)for(let q=0,c=j;q<9&&c<NC;q++){if(T[c]!==t)break;K[c]=Math.max(K[c],2600);c+=W+(R()*3|0)-1;}else if(!EX[t])K[j]+=t===WATER?40:400;
  if(AIRM)AP[CI[j]]+=26;for(let q=0;q<10;q++)shoot(a,Math.max(0,b-1),3,2);}

// a big blast leaves a hot bubble that rises as a ring of rolling air: up through the middle, out over the top, down the sides
function mushroom(x,y,r){if(!AIRM||grav<=0)return;if(plumes.length>2)plumes.shift();let g=y|0;const gx=Math.max(0,Math.min(W-1,x|0));while(g<Hh-1&&GASY(T[g*W+gx]))g++;plumes.push({x,y:Math.min(y,g),g,r,R:r*.42,age:0,top:Math.max(r*.6,Hh*.36),life:320+r*4,dust:T[g*W+gx]||I.STONE});}
function plume(){
  if(bangE>1500&&plumes.length<2){mushroom(bangX/bangE,bangY/bangE,Math.min(30,Math.sqrt(bangE)*.42));bangE=-3000;}bangE*=.82;if(Math.abs(bangE)<20){bangE=0;}bangX*=.82;bangY*=.82;if(bangE<=0)bangX=bangY=0;
  if(!plumes.length){flowing=false;return;}flowing=true;FXN.fill(0);FYN.fill(0);
  for(const p of plumes){p.age++;const f=p.age/p.life,fade=Math.min(1,p.age/12)*Math.min(1,(1-f)*2.2);if(p.y>p.top)p.y-=(.3+p.r*.0075)*Math.min(1,fade+.1);p.R=Math.min(p.r*.62,p.R+p.r*.0012);
    const v=(1.5+p.r*.034)*fade,G2=v*p.R*.62,a2=p.R*p.R*.16,reach=p.r*2.6,x0=Math.max(0,(p.x-reach)>>2),x1=Math.min(PW-1,(p.x+reach)>>2);
    for(let b=0;b<PH2;b++){const Y=b*4+2;if(Y>p.g+8)break;for(let a=x0;a<=x1;a++){const c=b*PW+a;if(BLK[c])continue;const X=a*4+2,yc=p.y,dy=Y-yc;let u=0,w=0;
      for(const s of [-1,1]){const dx=X-(p.x+s*p.R),q=G2/(dx*dx+dy*dy+a2);u+=-s*dy*q;w+=s*dx*q;}
      if(Y>yc){const e=(X-p.x)/(p.r*.2+2),st=Math.exp(-e*e)*v*1.15;w-=st;const near=Math.exp(-(((p.g-Y)/(p.r*.14+3))**2)),far=(X-p.x)/p.r;if(Math.abs(far)<1.7)u-=Math.sign(far)*Math.min(1,Math.abs(far)*3)*near*v*.55;}
      const e2=(X-p.x)/(p.R*2.5),over=(yc-Y)/(p.R*1.25*Math.sqrt(Math.max(.06,1-e2*e2)));if(over>.55){const q=Math.exp(-(((over-.55)*3)**2));w=w*q+(over>1?.35*fade:0);u*=.4+.6*q;}
      FXN[c]+=u;FYN[c]+=w;}}
    const n=p.age<p.life*.5?p.r*1.05*fade:0;for(let q=0;q<n;q++){const top=R()<.68,X=Math.round(p.x+(top?(R()+R()+R()-1.5)*p.R*1.75:(R()+R()-1)*p.r*.24)),Y=Math.round(top?p.y-p.R*.12+(R()+R()-1)*p.R*.8:p.g-R()*p.r*.3);if(X<0||Y<0||X>=W||Y>=Hh)continue;const j=Y*W+X;if(!GASY(T[j])||T[j]===SMOK)continue;
      put(j,SMOK,top?Math.max(500,2700*(1-f*2.1)+R()*900):600+R()*900);A[j]=p.dust;L[j]=p.life*(.55+R()*.6);}
    // loose ground gets sucked up the stem
    for(let q=0;q<p.r*.5*fade;q++){const X=Math.round(p.x+(R()+R()-1)*p.r*.6);if(X<0||X>=W)continue;let Y=Math.max(0,p.g-p.r*.5|0);while(Y<Hh-1&&GASY(T[Y*W+X]))Y++;const j=Y*W+X;if(!F[j]&&T[j]&&DN[T[j]]<6){VY[j]=-(1.2+R()*v);VX[j]=(p.x-X)*.05;}}}
  plumes=plumes.filter(p=>p.age<p.life);}

// magnets: every magnet is half north, half south, and the poles turn with the piece
const FERRO=[],CURIE=[];for(const [k,s,c] of [['Fe',1,1043],['Co',.9,1388],['Ni',.45,631],['STEEL',.95,1040],['MAGN',.6,585],['Gd',.8,293]]){FERRO[I[k]]=s;CURIE[I[k]]=c;}
spec('MAGN',(i,x,y)=>{magCells++;if(K[i]>585)L[i]=0;});
function magnets(){
  magnetic=magSeen>0;if(!magnetic)return;
  if(tick%8===1){const seen=new Uint8Array(NC);for(let s=0;s<NC;s++){if(T[s]!==MAGN||seen[s]||!F[s]||K[s]>585)continue;const st=[s],l=[];seen[s]=1;let q=0,z=0,x0=W,x1=0,y0=Hh,y1=0;
      while(st.length){const c=st.pop(),x=c%W,y=c/W|0;l.push(c);q+=L[c];if(!L[c])z++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);for(let d=0;d<4;d++){const a=x+DX[d],b=y+DY[d],j=b*W+a;if(a<0||b<0||a>=W||b>=Hh||seen[j]||T[j]!==MAGN||F[j]!==F[c]||F[c]===2&&B[j]!==B[c])continue;seen[j]=1;st.push(j);}}
      if(z>l.length*.2||Math.abs(q)>l.length*.35){const h=x1-x0>=y1-y0;for(const c of l)L[c]=(h?c%W-(x0+x1)/2:(c/W|0)-(y0+y1)/2)<=0?1:-1;}}}
  if(tick%3)return;const n=PW*PH2,q=new Float32Array(n);for(let i=0;i<NC;i++)if(T[i]===MAGN&&F[i])q[CI[i]]+=L[i];
  HXM.fill(0);HYM.fill(0);let src=0;for(let c=0;c<n;c++)if(q[c]&&src++<500){const cx=c%PW,cy=c/PW|0,D=15;for(let b=Math.max(0,cy-D);b<=Math.min(PH2-1,cy+D);b++)for(let a=Math.max(0,cx-D);a<=Math.min(PW-1,cx+D);a++){const dx=a-cx,dy=b-cy,r=dx*dx+dy*dy;if(!r||r>D*D)continue;const f=q[c]/(r+.6)/Math.sqrt(r+.6);HXM[b*PW+a]+=dx*f;HYM[b*PW+a]+=dy*f;}}
  const E=c=>Math.min(900,HXM[c]*HXM[c]+HYM[c]*HYM[c]);for(let b=0;b<PH2;b++)for(let a=0;a<PW;a++){const c=b*PW+a,l=a?c-1:c,r=a<PW-1?c+1:c,u=b?c-PW:c,d=b<PH2-1?c+PW:c;const cl=v=>Math.max(-1.1,Math.min(1.1,v));GXM[c]=cl((E(r)-E(l))*.012);GYM[c]=cl((E(d)-E(u))*.012);}}

// once per step: count moisture, blow the wind, shine the sun, build up charge
function weather(){
  if(tick%30===0)ambient();
  if(tick%4===2){for(let c=0;c<HU.length;c++)if(RUN[CT[c]])HU[c]=CU[c]=0;for(let t0=0;t0<NT;t0++){if(!RUN[t0])continue;const x0=(t0%TW)<<4,y0=(t0/TW|0)<<4,x1=Math.min(W,x0+16),y1=Math.min(Hh,y0+16);for(let y=y0;y<y1;y++)for(let x=x0,i=y*W+x0;x<x1;x++,i++){const t=T[i];if(t===VAPR)HU[CI[i]]++;else if(t===CLOUD)CU[CI[i]]++;}}
    for(let a=0;a<PW;a++){let s=0,low=-1;for(let b=0;b<PH2;b++)if(CU[b*PW+a]>4){s+=CU[b*PW+a];low=b;}QC[a]=Math.max(0,QC[a]+(s>30?Math.min(160,s-30)*.00017:-.006));if(QC[a]>1&&R()<.05){for(let z=Math.max(0,a-9);z<Math.min(PW,a+10);z++)QC[z]*=.15;zap(a*4+(R()*4|0),Math.min(Hh-2,low*4+3));}}
    if(plumes.length&&R()<.05){const p=plumes[0];if(p.r>40&&p.age>40&&p.age<p.life*.7)zap(Math.max(0,Math.min(W-1,p.x+(R()-.5)*p.R*2|0)),Math.max(1,p.y|0),p.r|0);}}
  wind=env.sky?.13*Math.sin(tick/1100)+.05*Math.sin(tick/310):0;
  if(env.sky&&tick%2===0&&day>.35)for(let q=0;q<W/4;q++){const x=R()*W|0;for(let y=0;y<Hh;y++){const i=y*W+x,t=T[i];if(!t||t===VAPR)continue;if(t===CLOUD||t===SMOK){if(R()<.12)break;continue;}if(PH[t]===3)continue;if(K[i]<env.K+16*day)K[i]+=.9*HS[t];break;}}
  plume();magSeen=magCells;magCells=0;magnets();}
