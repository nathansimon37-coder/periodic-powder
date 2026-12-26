/* ---------- the building site and what wrecks it: cement and concrete, earthquakes, meteors ---------- */
const CEMT=I.CEMT,WCON=I.WCON,CONC=I.CONC,CSTN=I.CSTN,SETS=600; // ticks until it sets at room temperature
// concrete is as strong as rock when squeezed and about eleven times weaker when pulled, which is what the steel is for
STR[CONC]=[9000,1700];STR[CSTN]=[3200,240];STR[CEMT]=[800,120];STR[WCON]=[300,60];
const BARS=new Uint8Array(N);for(const k of ['Fe','STEEL','STAIN','ALLOY','Ti'])BARS[I[k]]=1;
// Cement powder takes up water and turns to paste; the paste binds up to two grains of sand each. Then it hardens, giving off heat:
// faster when warm, not at all when frozen, and under water just as well as in air, as the water goes into the stone rather than drying out.
function mortar(){if(tick%4)return;const ripe=[];
  for(let i=0;i<NC;i++){const t=T[i];if(t!==CEMT&&t!==WCON)continue;
    if(t===CEMT){if(F[i]||K[i]<273||K[i]>373)continue;const x=i%W,y=i/W|0;for(let d=0;d<4;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;let j=b*W+a;if(T[j]===WCON&&!F[j]&&R()<.5)for(let q=0;q<14&&T[j]===WCON;q++){const n=nb(j%W,j/W|0);if(n>=0&&(T[n]===WCON||T[n]===WATER))j=n;} // paste lets water soak through to dry powder further in
        if(T[j]!==WATER||F[j]||stateOf(WATER,K[j],j)!==2||R()>.3)continue;
        const k=(K[i]+K[j])/2+2;if(R()<.5)put(j,0,K[j]);put(i,WCON,k);L[i]=SETS*(.9+.2*R());break;}continue;}
    if(F[i])F[i]=0;if(L[i]===0){L[i]=SETS*(.95+.1*R());A[i]=2;}const n=nb(i%W,i/W|0); // zero means it was poured ready-mixed just now
    if(n>=0&&A[i]<2&&!F[n]&&(T[n]===I.SAND||T[n]===I.STONE)&&R()<.5){const k=K[n];put(n,WCON,k);A[n]=2;L[n]=L[i];A[i]++;}
    else if(n>=0&&T[n]===WCON){if(A[i]>A[n]&&A[n]<2&&R()<.5){A[i]--;A[n]++;}const m=(L[i]+L[n])/2;L[i]+=(m-L[i])*.5;L[n]+=(m-L[n])*.5;} // it stirs together, so a pour hardens as one
    if(K[i]<273)continue;L[i]-=4*Math.min(4,Math.pow(2,(K[i]-293)/12));K[i]+=.12;wake(i);warm(i);if(L[i]<=0)ripe.push(i);}
  for(const s of ripe)if(T[s]===WCON)harden(s);}
// everything poured in one go becomes one piece, together with the steel bars it has closed around and any older concrete it touches
function harden(s){const st=[s],got=[],seen=new Set(st),near=new Set();let sandy=0;
  while(st.length){const c=st.pop();got.push(c);if(A[c])sandy++;const x=c%W;for(const j of [x?c-1:-1,x<W-1?c+1:-1,c-W,c+W]){if(j<0||j>=NC||seen.has(j)||!T[j])continue;if(T[j]===WCON){if(L[j]<SETS*.3){seen.add(j);st.push(j);}}else if(F[j]&&(BARS[T[j]]||T[j]===CONC||T[j]===CSTN))near.add(j);}}
  const to=sandy>got.length*.4?CONC:CSTN;if(got.length<6){for(const c of got){put(c,to,K[c]);}return;}
  let held2=false;const pieces=new Set(),steel=[];
  for(const s0 of near){if(!BARS[T[s0]]){if(F[s0]===1)held2=true;else pieces.add(B[s0]);continue;}if(seen.has(s0))continue;
    // how much of this bar is in the concrete?
    const q=[s0],bar=[],f=F[s0],id=B[s0];seen.add(s0);let inn=0,out=0;while(q.length&&bar.length<=got.length){const c=q.pop();bar.push(c);const x=c%W;for(const j of [x?c-1:-1,x<W-1?c+1:-1,c-W,c+W]){if(j<0||j>=NC){out++;continue;}if(F[j]===f&&BARS[T[j]]&&(f===1||B[j]===id)){if(!seen.has(j)){seen.add(j);q.push(j);}}else if(T[j]===WCON)inn++;else out++;}}
    if(bar.length<=got.length&&inn>=(inn+out)*.4){if(f===2)pieces.add(id);else steel.push(...bar);}}
  let m=0,vx=0,vy=0;const id=freshB();
  if(held2)for(const p of [...pieces]){const b=bod.get(p);if(b&&BARS[b.t[0]]){for(const g of b.draw)if(F[g]===2&&B[g]===p)F[g]=1;bod.delete(p);}pieces.delete(p);}
  for(const p of pieces){const b=bod.get(p);if(!b)continue;for(const g of b.draw)if(F[g]===2&&B[g]===p)B[g]=id;m+=b.m;vx+=b.vx*b.m;vy+=b.vy*b.m;bod.delete(p);}
  for(const c of got){const k=K[c];put(c,to,k);F[c]=held2?1:2;B[c]=id;VX[c]=VY[c]=0;}
  if(held2)return;for(const c of steel){F[c]=2;B[c]=id;}
  const w=m+got.length*DN[to],id2=freshB(),o=build(flood(got[0],id,id2),id2);if(m){o.vx=vx/w;o.vy=vy/w;}}

/* Earthquake. The world is drawn from where the ground stands, so when the ground jerks one way everything on it feels a push the other way,
   in proportion to its own mass. Whether a tower slides, topples or cracks follows from that push, its shape and what it is made of. */
let quake=null,QA=0; // QA: the push right now, as a speed change per step
const QUAKES=[['Weak earthquake',.12],['Strong earthquake',.4],['Great earthquake',.9]]; // peak acceleration as a share of gravity; .4 is a severe real one, .9 about the worst measured
function startQuake(q){const p=()=>R()*6.283;quake={t:0,amp:QUAKES[q][1],len:[240,380,560][q],w:[[.36,p(),.34],[.23,p(),.4],[.13,p(),.26]]};heard('quake',W/2,Hh,20+q*25);}
function shakeGround(){QA=0;if(!quake||!grav){quake=null;return;}const q=quake,t=q.t++;if(t>q.len){quake=null;AW.fill(30);return;}
  const e=Math.min(1,t/30)*Math.min(1,(q.len-t)/(q.len*.5));let a=0;for(const [w,p,s] of q.w)a+=s*Math.sin(t*w+p);QA=a*1.35*e*q.amp*G;shake=Math.max(shake,Math.min(7,abs(QA)/G*8));if(t%8===0)AW.fill(30);if(t%110===60&&q.amp>.3)heard('quake',W/2,Hh,20*q.amp);
  // water sloshes in its basin
  if(rust){const v=RVv();for(let c=0;c<v.length;c++)v[c]+=QA*.7;}else if(runs)for(let c=0;c<runs.v.length;c++)runs.v[c]+=QA*.7;
  // loose slopes creep and slide: grains at the surface lose their grip for a moment
  if(abs(QA)>G*.08)for(let n=W*q.amp*3;n>0;n--){const x=R()*W|0;let y=grav>0?0:Hh-1;while(y>=0&&y<Hh&&(!T[y*W+x]||F[y*W+x]===2||PH[T[y*W+x]]===3))y+=grav;const d=R()*5|0;y+=d*grav;if(y<0||y>=Hh)continue;const i=y*W+x,t2=T[i];if(!t2||F[i]||PH[t2]===3||PH[t2]===2||stateOf(t2,K[i],i)!==1)continue;const under=i+W*grav;if(under>=0&&under<NC&&(!T[under]||abs(VY[under])>.3))continue; /* only what rests on the ground feels it move */VX[i]+=QA*(6+10*R());VY[i]-=grav*q.amp*R()*.7;wake(i);}}

/* Meteors come in far faster than anything can fall, squash and heat the air ahead of them, shed a glowing trail, and on impact all that motion turns to heat at once: a blast */
let rocks=[],shower=0;
function callMeteor(tx,ty,q){const a=(R()<.5?-1:1)*(.25+R()*.55),d=ty+q+4,v=9;rocks.push({x:tx-Math.tan(a)*d,y:-q-4,vx:Math.sin(a)*v,vy:Math.cos(a)*v,q:Math.max(1,q),iron:R()<.3,heat:0});}
function fly(){if(shower>0&&tick%22===0){shower--;callMeteor(R()*W,Hh*.8,1+R()*R()*R()*7);}if(!rocks.length)return;
  rocks=rocks.filter(m=>{for(let s=0;s<9;s++){m.x+=m.vx/9;m.y+=m.vy/9;const x=m.x|0,y=m.y|0;if(y<0)continue;if(x<-40||x>=W+40||y>=Hh+m.q)return false;if(x<0||x>=W||y>=Hh){if(y>=Hh-1&&x>=0&&x<W&&!(edges&4)){strike(m);return false;}continue;}
      const l=Math.hypot(m.vx,m.vy),ux=m.vx/l,uy=m.vy/l;let hit=0;for(let e=-1;e<2;e++){const a=x+(ux*m.q-uy*e*m.q*.6)|0,b=y+(uy*m.q+ux*e*m.q*.6)|0;if(a<0||a>=W||b<0||b>=Hh)continue;const j=b*W+a,t=T[j];if(t&&PH[t]!==3&&stateOf(t,K[j],j)!==3&&(F[j]||T[j+W<NC?j+W:j]))hit++;}
      if(hit){strike(m);return false;}
      if(AIRM){m.heat=Math.min(1,m.heat+.03);const c=CI[y*W+x];if(!BLK[c])AP[c]=Math.min(30,AP[c]+m.q*.25*atm);
        if(R()<.55+m.q*.03){const a=x+(R()-.5)*m.q*1.6|0,b=y+(R()-.5)*m.q|0;if(a>=0&&a<W&&b>=0&&b<Hh&&!T[b*W+a]){const j=b*W+a;put(j,R()<.5?FIRE:SMOK,R()<.5?2600:900);L[j]=T[j]===FIRE?6+R()*14:60+R()*90;if(T[j]===SMOK)A[j]=I.ASH;}}
        m.q-=.0035*Math.min(4,atm);if(m.q<.75){heard('boom',x,y,3,false);return false;}}} // the air wears it away: the small ones never land
    return true;});}
function strike(m){const x=Math.max(1,Math.min(W-2,m.x|0)),y=Math.max(1,Math.min(Hh-2,m.y|0)),mass=3.14*m.q*m.q*(m.iron?1.6:1),r=Math.min(110,Math.min(W,Hh)*.5,7.5*Math.cbrt(mass));
  booms=0;boom(y*W+x,r,3000);if(r>24){booms=0;boom(y*W+x,r*.55,5200);}flash=Math.max(flash,Math.min(1,r/70));shake=Math.min(9,shake+r/8);if(r>40)blastMark(x,y,r);
  // most of it is vapour now; a few molten drops of it are left
  for(let n=Math.min(260,mass*.35);n>0;n--){const a=R()*6.283,d=R()*r*.4,p=x+Math.cos(a)*d|0,q=y-abs(Math.sin(a)*d)|0;if(p<0||q<0||p>=W||q>=Hh||T[q*W+p]&&T[q*W+p]!==FIRE)continue;const j=q*W+p;put(j,m.iron?I.Fe:I.STONE,2300);VX[j]=Math.cos(a)*(1+R()*3);VY[j]=-1-R()*3;}}
function drawRocks(z,ox,oy){for(const m of rocks){const r=m.q*z,X=m.x*z+ox,Y=m.y*z+oy,l=Math.hypot(m.vx,m.vy),h=m.heat;
  if(h>.05){const g=ctx.createLinearGradient(X,Y,X-m.vx/l*r*9,Y-m.vy/l*r*9);g.addColorStop(0,`rgba(255,225,170,${.85*h})`);g.addColorStop(.35,`rgba(255,140,60,${.45*h})`);g.addColorStop(1,'rgba(200,60,30,0)');ctx.strokeStyle=g;ctx.lineCap='round';ctx.lineWidth=r*2.2;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-m.vx/l*r*9,Y-m.vy/l*r*9);ctx.stroke();ctx.lineCap='butt';}
  ctx.fillStyle=h>.3?'#fff2cf':m.iron?'#8d8f96':'#77706a';ctx.beginPath();ctx.arc(X,Y,Math.max(1,r),0,7);ctx.fill();}}

/* Mud is sticky. Grains at the edge of a lump that have few neighbours are drawn in where they have more, which rounds a lump off and gathers strays;
   grains in the air take on the speed of the ones they touch, so a thrown lump stays a lump; and mud on a wall creeps down it instead of dropping. */
const GLOB=new Uint8Array(256);for(const k of ['HONEY','TAR','WCON'])GLOB[I[k]]=1;GLOB[I.SOIL]=2; // 2: only when wet
const MUD=I.SOIL,near8=(x,y,t)=>{let n=0;for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a>=0&&b>=0&&a<W&&b<Hh){const j=b*W+a;if(T[j]===t&&(L[j]>=1||GLOB[t]===1))n++;}}return n;};
function glob(){for(let q=0;q<NT;q++){if(RUN[q]!==1)continue;const x0=(q%TW)<<4,y0=(q/TW|0)<<4,x1=Math.min(W,x0+16),y1=Math.min(Hh,y0+16);
  for(let y=y0;y<y1;y++)for(let x=x0,i=y*W+x0;x<x1;x++,i++){const m=T[i],kind=GLOB[m];if(!kind||F[i]||kind===2&&L[i]<1||kind===1&&(WET[i]||stateOf(m,K[i],i)!==2||runny(m,K[i])>.3))continue;
    const n=nb(x,y);if(n<0)continue;if(T[n]===m&&!F[n]&&(kind===1||L[n]>=1)){const u=(VX[i]-VX[n])*.25,v=abs(VY[i])>.3&&abs(VY[n])>.3?(VY[i]-VY[n])*.25:0;VX[i]-=u;VX[n]+=u;VY[i]-=v;VY[n]+=v;continue;}
    if(F[n]&&(n===i-1||n===i+1)&&VY[i]*grav>0){VY[i]*=.35;continue;}
    if(T[n]||abs(VY[i])>.05)continue;const have=near8(x,y,m);if(have>4)continue;
    for(let z=0;z<4;z++){const a=x+(R()*5|0)-2,b=y+(R()*5|0)-2;if(a<0||b<0||a>=W||b>=Hh)continue;const j=b*W+a;if(T[j])continue;const get=near8(a,b,m)-(abs(a-x)<2&&abs(b-y)<2?1:0);
    if(get>have+(b-y)*-grav*.5+.5){const u=VX[i],v=VY[i];swap(i,j);VX[j]=u;VY[j]=v;break;}}}}}

/* A blast in or by water. Water cannot be squeezed, so the hot gas can only make room by pushing it away: the whole column above the bubble goes up
   as a dome, a blast over the water pushes a bowl into it and throws up a crown. Then the sides fall in, and that starts the waves. */
function douse(wet,cx,cy,r){const cols=new Map();for(const j of wet){const x=j%W,y=j/W|0,c=cols.get(x);if(c){c[0]++;if(y<c[1])c[1]=y;if(y>c[2])c[2]=y;}else cols.set(x,[1,y,y]);}
  if(!grav)return;const up=-grav,wide=cols.size/2+1;let lo=W,hi=0;const aside=[],soft=j=>!T[j]||!F[j]&&(PH[T[j]]===3||stateOf(T[j],K[j],j)===3);
  for(const [x,[c0,ya,yb]] of cols){let ys=grav>0?ya:yb,end=grav>0?yb:ya;while(ys+up>=0&&ys+up<Hh&&liquid((ys+up)*W+x))ys+=up;
    let room=0;while(room<c0&&ys+up*(room+1)>=0&&ys+up*(room+1)<Hh&&soft((ys+up*(room+1))*W+x))room++;if(!room)continue;lo=Math.min(lo,x);hi=Math.max(hi,x);
    const s=(x+.5-cx)/wide,deep=(cy-ys)*grav,n=abs(end-ys)+1;
    const out=s<0?-1:1,rim=q=>{const i=(ys-up*q)*W+x;if(liquid(i))aside.push(i,out);};
    if(deep>2){const lift2=Math.max(1,Math.round(room*.55)),v=Math.min(7.5,Math.sqrt(2*G*r*1.8*Math.max(.04,1-s*s)*Math.exp(-deep/(r*1.6))));
      for(let q=0;q<n;q++){const y=ys-up*q,i=y*W+x,j=(y+up*lift2)*W+x;if(!T[i]||F[i]||!soft(j))continue;swap(i,j);const f=1-.6*q/n;VY[j]=up*v*f*(.94+.12*R());VX[j]=s*v*.28*f+(R()-.5)*.1;S[j]=stamp;}
      for(let q=0;q<room-lift2;q++){const i=(end+up*(lift2+q))*W+x;if(i>=0&&i<NC&&liquid(i))aside.push(i,out);}}
    else for(let q=0;q<room;q++){if(R()<.7){rim(q);continue;}const i=(ys-up*q)*W+x;if(!liquid(i))break;const p=Math.round(cx+out*wide*(1+R()*.35)),y=ys+up*(1+R()*room|0);if(p<0||p>=W||y<0||y>=Hh)continue;const j=y*W+p;if(T[j])continue;
        swap(i,j);const v=Math.min(6,Math.sqrt(G*r*2.2))*(.4+.6*R());VX[j]=out*v*.6;VY[j]=up*v*.8;S[j]=stamp;}}
  // what is pushed sideways heaps up as a ring around the hole, and that ring runs outward as the first wave
  const top=new Map(),added=new Map();for(let q=0;q<aside.length;q+=2){const i=aside[q],o=aside[q+1];if(!liquid(i))continue;for(let z=0;z<6;z++){const p=(o<0?lo:hi)+o*(1+(R()+R())*wide*.8|0);if(p<0||p>=W)continue;
      let y=top.get(p);if(y===undefined){y=Math.round(cy);if(y<0||y>=Hh)break;if(liquid(y*W+p))while(y>=0&&y<Hh&&liquid(y*W+p))y+=up;else{while(y>=0&&y<Hh&&!T[y*W+p])y-=up;if(y<0||y>=Hh||!liquid(y*W+p))continue;y+=up;}}
      if(y<0||y>=Hh||T[y*W+p]&&!soft(y*W+p))continue;const j=y*W+p;swap(i,j);VX[j]=0;VY[j]=0;S[j]=stamp;top.set(p,y+up);added.set(p,(added.get(p)||0)+1);break;}}
  // a wave carries its water along in proportion to its height, so the ring sets off outward instead of just sinking
  const push=(p,v)=>{if(p<0||p>=W)return;for(let z=p*LM;z<p*LM+LM;z++)if(rust){RVv()[z]+=v;}else if(runs)runs.v[z]+=v;};
  for(const [p,y] of added)push(p,(p<cx?-1:1)*Math.min(.5,1.25*y/26));}
let rvV=null,splashes=null;let rtV=null,rbV=null;const RTv=()=>rtV&&rtV.length===W*LM?rtV:rtV=new Int32Array(MEMO.buffer,MAP.at.RT,W*LM),RBv=()=>rbV&&rbV.length===W*LM?rbV:rbV=new Int32Array(MEMO.buffer,MAP.at.RB,W*LM);
const RVv=()=>rvV&&rvV.length===W*LM?rvV:rvV=new Float32Array(MEMO.buffer,MAP.at.RV,W*LM);
