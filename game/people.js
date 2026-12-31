/* ---------- people ----------
   Eight grains tall. While they stand they walk, climb, jump and swim by their own choice. Anything strong enough takes that away:
   then they are seven points held together by rods, thrown by the same air, weight and walls as everything else, until they lie still and can get up.
   Every harm is read from the world around them: heat, pressure, falls, falling pieces, bad air, water, acid, current, radiation. */
const DOORL=77,LADL=78,PH8=8,NAMES='Ada Ben Cleo Dan Eli Fay Gus Hana Ivo June Kai Lena Milo Nia Omar Pia Quin Rosa Sam Tess Uma Vic Wes Xena Yara Zack Amir Bea Carl Dora Emil Finn Greta Hugo Iris Jonas Kira Luca Maya Noor Otto Petra Raj Sofia Theo Vera Wanda Zoe Abel Bruno Carmen Dina Elsa Felix Gita Hans Ines Jude Kofi Lars Mina Nils Olga Paul Rita Sven Tara Umar Vito Wren Yusuf Ziva'.split(' ');
const SKINS=['f2cfae','e0ac7c','c68642','8d5524','5c3a21'],TOPS=['d8493c','3c78d8','3fa34d','e0a030','8a55c8','e8e4dc','2ca8a0','d86aa0'],LEGS=['2c3550','4a4038','5a6474','26303a'],HAIR=['20180f','4a2c14','a06a2c','d8b05a','8a8680','7a2414'];
const BEAST={};let TALL=8;const tallOf=p=>p.kind?BEAST[p.kind].tall:8,rodsOf=p=>p.kind?BEAST[p.kind].rods:RODS; /* TALL: how tall the one is that moves right now */
const FOLKMAX=250;let folk=[],folkNo=0,gripped=null;
const oneOf=a=>a[R()*a.length|0],folkCopy=l=>l.map(p=>({...p,rag:p.rag&&p.rag.map(q=>q.slice())}));
const passage=i=>T[i]===I.WOOD&&(L[i]===DOORL||L[i]===LADL),rung=(x,y)=>x>=0&&y>=0&&x<W&&y<Hh&&T[y*W+x]===I.WOOD&&L[y*W+x]===LADL;
const solidAt=(x,y)=>{if(x<0||x>=W||y>=Hh)return true;if(y<0)return false;const i=y*W+x,t=T[i];return!!t&&PH[t]!==3&&(stateOf(t,K[i],i)===1||tread&&NEWT[t]===1&&!F[i])&&!passage(i);};
let tread=false; // running feet jam the grains of cornstarch and water. Whoever stands still, or is in it already, sinks

const wetAt=(x,y)=>{if(x<0||x>=W||y>=Hh||y<0)return false;const i=y*W+x,t=T[i];return!!t&&stateOf(t,K[i],i)===2;};
const roomAt=(x,y,h=TALL)=>{for(let b=y-h;b<y;b++)for(let a=x-1;a<=x+1;a++)if(solidAt(a,b))return false;return true;};
const floorAt=(x,y)=>solidAt(x,y)||solidAt(x-1,y)||solidAt(x+1,y);
const BADAIR=[];for(const [k,v] of [['Cl',.35],['F',1],['Br',.4],['SO2',.12],['NO2',.25],['NH3',.1],['H2S',.35],['HF',.8],['Hg',.1],['Rn',.02]])BADAIR[I[k]]=v;
const BURNS=[];for(const [k,v] of [['ACID',.5],['HF',.8],['AQUA',.9],['NITRIC',.7],['LYE',.4],['ANTI',30],['GOO',.6]])BURNS[I[k]]=v;

function addPerson(x,y){if(folk.length>=FOLKMAX)return null;const used=new Set(folk.map(p=>p.n)),free=NAMES.filter(n=>!used.has(n)),p={id:++folkNo,n:oneOf(free.length?free:NAMES),x,y,vx:0,vy:0,f:R()<.5?-1:1,hp:100,air:600,st:'idle',t:20+R()*120|0,dir:0,fear:0,fx:0,burn:0,dose:0,stuck:0,climb:0,lad:0,ph:R()*6,rag:null,rest:0,dead:0,hit:0,why:'',
    skin:oneOf(SKINS),top:oneOf(TOPS),leg:oneOf(LEGS),hair:oneOf(HAIR),suit:!env.ox||atm<.3?1:0};folk.push(p);return p;}
// finds places to stand inside a box of the world and puts people there
function moveIn(n,x0,y0,x1,y1){for(let q=0;q<n*60&&n>0;q++){const x=Math.round(x0+R()*(x1-x0));let y=Math.round(y0+R()*(y1-y0));if(!roomAt(x,y))continue;for(let d=0;d<14&&!floorAt(x,y);d++)y++;if(!floorAt(x,y)||!roomAt(x,y)||y<Hh&&T[y*W+x]===I.PLANT||wetAt(x,y)||wetAt(x,y-1)||folk.some(p=>abs(p.x-x)<4&&abs(p.y-y)<8))continue;if(addPerson(x,y))n--;}}

const poseOf=p=>{if(p.kind)return beastPose(p);const s=Math.sin(p.ph),c=Math.cos(p.ph),go=Math.min(1,abs(p.vx)*6),sw=p.st==='swim',f=p.f;let hy=-3.1,low=p.st==='cower'?1.3:0;hy+=low;
  if(p.climb)return[[0,-7],[0,-5],[0,-3.1],[-1.1,-7+s],[1.1,-7-s],[-.8,-.6+s*.8],[.8,-.6-s*.8]];
  if(p.st==='fly'){const v=Math.min(1,abs(p.vx)*1.1),u=1-v,q=p.aimT>0&&p.aim,b=s*.25;return[[f*2.6*v,-7+v*1.6+b],[f*1.2*v,-5.1+v*.9+b],[-f*.7*v,-3.1-v*.2+b],q?[f*1.2*v+q[0]*2.3,-5+v*.9+q[1]*2.3+b]:[f*(3.4*v+.9*u),-3.6-v*1.2+b],[-f*.9*u+f*.6*v,-3.4+b],[-f*3.4*v-.5*u,-.3-v*2.4+b],[-f*3.2*v+.5*u,-.5-v*1.7+b]];}
  if(sw)return[[f*1.2,-7],[f*.4,-5.4],[-f*.6,-3.8],[f*(1+c*1.6),-5.2+s],[f*(1-c*1.6),-5.2-s],[-f*1.6+c*.5,-1.4],[-f*1.2-c*.5,-1.2]];
  const run=abs(p.vx)>.3?1.35:1,arm=p.fear>0&&go>.5?-1.6:0,wave=p.st==='chat'&&s>.3?-2.6:0;
  if(p.aimT>0&&p.aim){const [u,v]=p.aim;return[[f*.3*go,-7],[f*.2*go,-5.1],[0,hy],[u*2.3,-5+v*2.3],[-f*.9,-3.6],[-s*1.5*go-(1-go)*.8,-.2],[s*1.5*go+(1-go)*.8,-.2]];}return[[f*.3*go,-7+low*1.4],[f*.2*go,-5.1+low*1.2],[0,hy],[s*1.5*go*run+(1-go)*-.9,-3.6+low+arm],[-s*1.5*go*run+(1-go)*.9,-3.6+low+arm+wave],[-s*1.5*go*run-(1-go)*.6,-.2-Math.max(0,c)*.9*go],[s*1.5*go*run+(1-go)*.6,-.2-Math.max(0,-c)*.9*go]];};
const RODS=[[0,1,1.9],[1,2,2],[1,3,2.4],[1,4,2.4],[2,5,3],[2,6,3]];
function goLimp(p,vx=p.vx,vy=p.vy,spin=(R()-.5)*.3){if(p.rag||!p.dead&&gripped!==p&&has(p,'tough')&&Math.hypot(vx,vy)<2.6)return;p.lt=0;p.up=0;p.climb=0;p.rag=poseOf(p).map(([a,b],q)=>{const x=p.x+.5+a,y=p.y+b,u=vx-spin*(b+4),v=vy+spin*a;return[x,y,u,v];});p.rest=0;}
function hurt(p,n,why){if(p.dead||!(n>0))return;if(p.pw){if(!((n=armour(p,n,why))>0))return;earn(p,n*.4);}p.hp-=n;p.hit=6;p.why=why;if(p.hp<=0){p.hp=0;p.dead=1;goLimp(p);}}
// someone close to a blast hears it and runs from it
function fright(x,y,r){if(r<3)return;for(const p of folk)if(!p.dead&&Math.hypot(p.x-x,p.y-y)<60+r*8){p.fear=Math.max(p.fear,300+r*4);p.fx=x;}}

/* ---- light on skin ----
   Rays of light and heat, from a bomb as much as from a camp fire or lava, end at a body they meet: whatever stands in between is shade, and so are other people. bodyMarks tells the rays where everybody is.
   What they bring warms the skin, which loses it again to the blood within a second or so. Skin above some 45 degrees is hurt, the more the hotter, and cloth catches fire at some 400. */
const BODYM=spot('BODYM',Uint8Array,MAP.maxc),DOSEP=spot('DOSEP',Float64Array,256),DUSTQ=spot('DUSTQ',Float32Array,MAP.maxc),SKIN=1/280 /* so that ten squares from a camp fire is warm and no more */;
function bodyMarks(on){let n=0;
  /* what flies through the air catches the light too, and is shade for what is behind it */
  if(on)for(const e of embers){if(e.x>=0&&e.y>=0&&e.x<W&&e.y<Hh){const j=(e.y|0)*W+(e.x|0);BODYM[j]=255;DUSTQ[j]=0;}}
  else{const hit=new Map();for(const e of embers)if(e.x>=0&&e.y>=0&&e.x<W&&e.y<Hh){const j=(e.y|0)*W+(e.x|0);BODYM[j]=0;if(DUSTQ[j]>0)hit.set(j,(hit.get(j)||0)+1+(e.more?e.more.length:0));}
    if(hit.size)for(const e of embers)if(e.x>=0&&e.y>=0&&e.x<W&&e.y<Hh){const j=(e.y|0)*W+(e.x|0),m=hit.get(j);if(m)e.k=gain(e.t,e.k,DUSTQ[j]/m,CI[j]);}}
  for(const p of folk){const m=++n>254?0:n;if(!m)break;const [a,b]=bodyOf(p),lie=p.rag||p.kind,h=lie?2:5,w=lie?3:1;for(let y=Math.max(0,b-h|0);y<=b+h&&y<Hh;y++)for(let x=Math.max(0,a-w|0);x<=a+w&&x<W;x++)BODYM[y*W+x]=on?m:0;if(on)DOSEP[m]=0;else p.lightOn=(p.lightOn||0)+DOSEP[m];}return n+embers.length;}
function sunburn(p,wet){const d=p.lightOn||0;p.lightOn=0;p.scald1=((p.scald1||0)*.95+d*SKIN*(p.suit?.1:1))*(wet?.8:1);if(p.scald1<.05){p.scald1=0;return;}if(p.dead){if(p.scald1>50)p.char=(p.char||0)+.2;return;}
  const o=p.scald1-10;if(o>0)hurt(p,o*o*.004,'burns');if(p.scald1>50&&!wet&&!p.suit&&AIRM&&env.ox)p.burn=Math.max(p.burn,140);}

/* ---- what the world does to a body: returns the push of the air ---- */
function suffer(p,cx,cy,box){
  let heat=0,cold=0,flame=0,worst=0;const wet=wetAt(cx,cy);
  for(let b=box[1]-1;b<=box[3];b++)for(let a=box[0]-1;a<=box[2];a++){if(a<0||b<0||a>=W||b>=Hh)continue;const i=b*W+a,t=T[i],k=K[i];
    if(t===FIRE||t===PLAS)flame++;if(k>worst)worst=k;
    if(t&&PH[t]!==3&&stateOf(t,k,i)!==3){if(k>328)heat+=Math.min(3,(k-328)/140)*Math.min(1,CO[t]*3);else if(k<235)cold+=.4;if(BURNS[t])hurt(p,BURNS[t]*.12,'acid');if(t===I.VIRS)catchIt(p,.04);if(C[i]===4&&CD[t]&&p.zap!==tick-1&&(!p.zap||tick-p.zap>12)){p.zap=tick;hurt(p,t===WATER?6:14,'electric shock');goLimp(p,(R()-.5)*.8,-.4);}}
    else if(k>370)heat+=Math.min(1.2,(k-370)/900);else if(k<220&&!p.suit)cold+=.05;
    if(p.dead&&p.rag&&k>1100)p.char=(p.char||0)+.02;}
  if(heat)hurt(p,heat*.035,'heat');if(cold)hurt(p,cold*.02,'cold');
  if(worst>3200&&heat>8&&!has(p,'tough')&&!has(p,'heat')){p.gone=2;p.hp=0;p.dead=1;p.why='heat';return;}
  if(flame>1&&!wet&&!p.suit&&AIRM&&env.ox)p.burn=Math.max(p.burn,150);
  if(p.burn>0){p.burn=wet||!AIRM?0:p.burn-1;hurt(p,.28,'burns');if(R()<.3){const j=emptyNb(cx,cy);if(j>=0){put(j,FIRE,1200);A[j]=I.WOOD;}}if(p.dead)p.char=(p.char||0)+.12;}
  if(p.char>60)p.gone=1;
  const c=CI[Math.max(0,Math.min(Hh-1,cy))*W+Math.max(0,Math.min(W-1,cx))],ap=AP[c]+(regions?RP[c]:0);
  const top=p.top1||2;if(abs(ap)>top){hurt(p,(abs(ap)-top)*4,'pressure');p.top1=abs(ap);}else p.top1=Math.max(2,top*.994); // a blast wave harms by its peak
  return c;}
function breathe(p,x,y){if(p.dead)return;if(p.kind==='fish'){const i=y>=0&&y<Hh&&x>=0&&x<W?y*W+x:-1,t=i<0?0:T[i];if((t===WATER||t===I.BRINE)&&stateOf(t,K[i],i)===2)p.air=Math.min(600,p.air+8);else if((p.air-=.7)<=0){p.air=0;hurt(p,.4,wetAt(x,y)?'bad water':'no water');}return;}let ok=p.suit||env.ox&&atm>.3;const i=y>=0&&y<Hh&&x>=0&&x<W?y*W+x:-1;if(i>=0&&ok){const t=T[i];
    if(t&&!passage(i)){if(BADAIR[t]&&!p.suit){hurt(p,BADAIR[t]*1.6,'poisonous gas');ok=false;}else if(stateOf(t,K[i],i)!==3||t===I.CO2||PH[t]===3&&t!==8&&t!==VAPR&&t!==CLOUD&&t!==SMOK||t<=NZ&&t!==8)ok=!!p.suit&&stateOf(t,K[i],i)!==1;else if(t===SMOK&&R()<.5)ok=false;}
    if(ok&&!p.suit&&pumped&&RP[CI[i]]<-.7)ok=false;}
  if(ok)p.air=Math.min(600,p.air+8);else if(--p.air<=0){p.air=0;hurt(p,.5,wetAt(x,y)?'drowning':'no air');}}

/* ---- thrown about ---- */
function tumble(p){const g=p.rag;let speed=0,worst=0,sx=0,sy=0;
  if(gripped===p&&mouse.in){const h=g[1],dx=mouse.wx+view.x-h[0],dy=mouse.wy+view.y-h[1];h[2]=Math.max(-3,Math.min(3,dx*.35));h[3]=Math.max(-3,Math.min(3,dy*.35));p.rest=0;}
  for(const q of g){const x=q[0]|0,y=q[1]|0,i=x>=0&&y>=0&&x<W&&y<Hh?y*W+x:-1;q[3]+=G*grav;
    if(i>=0){const c=CI[i];q[2]+=AU[c]*.09+(flowing?FXN[c]*.05:0);q[3]+=AV[c]*.09+(flowing?FYN[c]*.05:0);if(wetAt(x,y)){q[3]-=G*grav*1.05;q[2]*=.93;q[3]*=.93;}else if(AIRM){q[2]*=.998;q[3]*=.998;}}
    q[2]=Math.max(-5,Math.min(5,q[2]));q[3]=Math.max(-5,Math.min(5,q[3]));q[4]=q[0];q[5]=q[1];
    if(solidAt(x,y)){let best=9,bx=0,by=0;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++)if(!solidAt(x+a,y+b)&&abs(a)+abs(b)*.9<best){best=abs(a)+abs(b)*.9;bx=a;by=b;}if(best<9){q[0]+=bx*.6;q[1]+=by*.6;const v=i>=0&&F[i]===2?bod.get(B[i]):null;if(v){const w=Math.hypot(v.vx,v.vy);if(w>.8)worst=Math.max(worst,Math.min(4,w)+Math.min(1,v.m/400));q[2]=v.vx;q[3]=v.vy;}else{q[2]*=.4;q[3]*=.4;}}else p.pin=(p.pin||0)+1;continue;}
    const n=Math.ceil(Math.max(abs(q[2]),abs(q[3]),.01));for(let z=0;z<n;z++){const a=q[0]+q[2]/n,b=q[1]+q[3]/n;
      if(solidAt(Math.floor(a),q[1]|0)){worst=Math.max(worst,abs(q[2]));q[2]*=-.25;q[3]*=.8;}else q[0]=a;
      if(solidAt(q[0]|0,Math.floor(b))){worst=Math.max(worst,abs(q[3]));q[3]*=-.2;q[2]*=.7;break;}else q[1]=b;}}
  for(let z=0;z<4;z++){for(const [a,b,l] of rodsOf(p)){const m=g[a],n=g[b],dx=n[0]-m[0],dy=n[1]-m[1],d=Math.hypot(dx,dy)||.01,e=(d-l)/d*.5;m[0]+=dx*e;m[1]+=dy*e;n[0]-=dx*e;n[1]-=dy*e;}
    const h=g[0],w=g[2],dx=w[0]-h[0],dy=w[1]-h[1],d=Math.hypot(dx,dy)||.01;if(d<3&&!p.kind){const e=(d-3)/d*.25;h[0]+=dx*e;h[1]+=dy*e;w[0]-=dx*e;w[1]-=dy*e;}}
  // the rods change how fast each point goes; a rod may not pull a point into a wall
  for(const q of g){if(q[4]!==undefined){if(solidAt(Math.floor(q[0]),Math.floor(q[1]))&&!solidAt(Math.floor(q[4]),Math.floor(q[5]))){q[0]=q[4];q[1]=q[5];q[2]*=.3;q[3]*=.3;}else{const a=q[0]-q[4],b=q[1]-q[5];q[2]+=(a-q[2])*.6;q[3]+=(b-q[3])*.6;}}q[0]=Math.max(.5,Math.min(W-.5,q[0]));q[1]=Math.max(-60,Math.min(Hh-.5,q[1]));speed+=abs(q[0]-q[4])+abs(q[1]-q[5]);sx+=q[0];sy+=q[1];}
  if(worst>1.8&&!p.cool){hurt(p,(worst-1.8)*42,'a fall or a blow');p.cool=10;}if(p.cool)p.cool--;
  p.x=g[2][0]-.5;p.y=g[2][1]+3;p.vx=g[2][2];p.vy=g[2][3];
  if(p.pin>40){p.pin=0;hurt(p,25,'being crushed');}else if(p.pin)p.pin-=.5;
  if(speed<1.1)p.rest++;else p.rest=Math.max(0,p.rest-2);
  if(!p.dead&&gripped!==p&&grav>0&&p.kind!=='fish'&&(p.rest>(p.pw?12:40)||(has(p,'fly')||p.kind==='bird')&&++p.lt>45||wetAt(g[1][0]|0,g[1][1]|0)&&speed<4)){const x=Math.round(g[2][0]-.5);for(let d=4;d>-7;d--)for(const e of [0,1,-1,2,-2]){const y=Math.round(g[2][1])+d;if(roomAt(x+e,y)){let z=y;while(z<y+3&&!floorAt(x+e,z)&&roomAt(x+e,z+1))z++;p.rag=null;p.x=x+e;p.y=z;p.vx=p.vy=0;p.st='idle';p.t=30;if(has(p,'fly')&&!floorAt(p.x,p.y))p.up=1;return;}}}}

/* ---- on their feet ---- */
const deepAhead=(x,y,m)=>{for(let d=0;d<=m;d++)if(solidAt(x,y+d)||rung(x,y+d))return d;return m+1;};
function badAhead(p,x,y){for(let b=y-6;b<y+3;b++)for(let a=x-1;a<=x+1;a++){if(a<0||b<0||a>=W||b>=Hh)continue;const i=b*W+a,t=T[i];if(t===FIRE||K[i]>345&&(t?1:K[i]>450)||BURNS[t]||BADAIR[t]&&!p.suit)return true;}return false;}
function lookOut(p,x,y){ // something burning, bursting, poisonous or falling within sight
  for(const v of foes)if(abs(v.x-x)<46&&abs(v.y-y)<40){p.fear=Math.max(p.fear,160);p.fx=v.x;}
  for(let q=0;q<34;q++){const a=x+((R()-.5)*96|0),b=y-4+((R()-.5)*44|0);if(a<0||b<0||a>=W||b>=Hh)continue;const i=b*W+a,t=T[i],near=abs(a-x);
    if(t===FIRE||K[i]>700&&(t||near<20)||BADAIR[t]&&!p.suit||AP[CI[i]]>.8){let clear=true;const n=Math.max(near,abs(b-y+5))>>1;for(let z=1;z<n&&clear;z++){const j=(y-6+(b-y+6)*z/n|0)*W+(x+(a-x)*z/n|0);if(F[j]&&T[j]!==I.GLASS&&!passage(j))clear=false;}if(!clear)continue;p.fear=Math.max(p.fear,200);p.fx=a;return;}}
  for(let b=y-10,z=0;z<46&&b>0;z++,b--){const i=b*W+x;if(F[i]===1)break;if(F[i]===2){const v=bod.get(B[i]);if(v&&v.vy>.35){p.fear=Math.max(p.fear,120);p.fx=v.x;}break;}}}
function think(p,x,y){if(p.cast){p.dir=0;p.st=p.up?'fly':'idle';p.goX=p.goY=0;return;}if(p.id===rideId){steer(p);return;}if(p.kind){dogThink(p,x,y);return;}if(p.pw&&brain(p,x,y))return;
  if((tick+p.id)%8===0)lookOut(p,x,y);
  if(p.fear>0){p.fear--;const away=p.x>=p.fx?1:-1;if(p.st!=='flee'&&p.st!=='cower'){p.st='flee';p.dir=away;p.stuck=0;}
    if(p.st==='cower'){p.dir=0;if(--p.t<=0)p.st='idle';return;}
    if(p.stuck>50){p.stuck=0;if(abs(p.x-p.fx)>26&&R()<.6)p.dir=-p.dir;else{p.st='cower';p.t=80+R()*80;p.dir=0;}}else if(R()<.02)p.dir=away;return;}
  if(--p.t<=0||p.st==='flee'||p.st==='cower'){const o=folk.find(q=>q!==p&&!q.kind&&!q.dead&&!q.rag&&abs(q.y-p.y)<3&&abs(q.x-p.x)<9&&abs(q.x-p.x)>2&&!q.fear);
    if(o&&R()<.5){p.st=o.st='chat';p.t=o.t=160+R()*260|0;p.dir=o.dir=0;p.f=o.x>p.x?1:-1;o.f=-p.f;}
    else if(R()<.55){p.st='walk';p.dir=R()<.5?-1:1;p.t=120+R()*400|0;}else{p.st='idle';p.dir=0;p.t=60+R()*240|0;}}
  if(p.stuck>12){p.stuck=0;if(R()<.75){p.dir=-p.dir;}else{p.st='idle';p.dir=0;p.t=60;}}}
function walkOn(p){const x=Math.round(p.x),y=Math.round(p.y);tread=newtOn&&(abs(p.vx)>.3||p.vy>1)&&!wetAt(x,y-2);walkIt(p);tread=false;}
function walkIt(p){let x=Math.round(p.x),y=Math.round(p.y);
  if(x<2||x>W-3){if(edges&&beyond&&beyond(x<2?-1:W,y)){p.gone=3;return;}p.x=x=Math.max(2,Math.min(W-3,x));p.dir=x<9?1:-1;}
  // whatever got in the way: loose grains are pushed aside, solid pieces push back
  let hard=0,soft=0;for(let b=y-TALL;b<y;b++)for(let a=x-1;a<=x+1;a++){if(!solidAt(a,b)||b<0)continue;const i=b*W+a;
    if(F[i]){hard++;const v=F[i]===2?bod.get(B[i]):null;if(v&&!p.cool){const w=Math.hypot(v.vx-p.vx,v.vy-p.vy);if(w>.7){const k=Math.min(1,v.m/250);hurt(p,(w-.6)*55*k,'a falling piece');p.cool=12;if(k*w>.5){goLimp(p,v.vx,v.vy*.6);return;}}}continue;}
    soft++;const w=Math.hypot(VX[i]-p.vx,VY[i]-p.vy);if(w>1.3){hurt(p,(w-1.2)*DN[T[i]]*1.5,'flying debris');VX[i]*=.3;VY[i]*=.3;}
    const s=a<x?-1:a>x?1:R()<.5?-1:1;for(const [e,g] of [[s*(2+(s*(x-a))),0],[s*(2+(s*(x-a))),-1],[-s*(2-(s*(x-a))),0],[0,y-TALL-1-b]]){const j=(b+g)*W+a+e;if(a+e>=0&&a+e<W&&b+g>=0&&!T[j]){swap(i,j);soft--;break;}}}
  if(p.cool)p.cool--;
  if(hard){let ok=false;for(let d=0;d<=4&&!ok;d++)for(const e of [0,1,-1,2,-2,3,-3])if(roomAt(x+e,y-d)){p.x=x=x+e;p.y=y=y-d;ok=true;break;}if(!ok){p.pin=(p.pin||0)+1;if(p.pin>25){p.pin=0;hurt(p,30,'being crushed');}}else p.pin=0;}
  const buried=soft>12,wet=wetAt(x,y-(TALL>>1)),c=CI[Math.max(0,Math.min(Hh-1,y-(TALL>>1)))*W+x];
  // a strong gust or a blast takes the feet away
  const gu=AU[c]*.09+(flowing?FXN[c]*.05:0),gv=AV[c]*.09+(flowing?FYN[c]*.05:0),gust=Math.hypot(gu,gv);if(gust>(has(p,'tough')?.6:has(p,'fly')?.25:.09)||grav<=0&&!has(p,'fly')){const k=Math.max(1,Math.min(4,.4/gust));/* the first gust lifts them off their feet, a blast has them whole */p.vx+=gu*k;p.vy+=gv*k;goLimp(p);if(p.rag)return;}
  const mine=p.id===rideId;think(p,x,y);if(p.up&&!buried){if(has(p,'fly')){p.climb=0;flyOn(p,p.goX||0,p.goY||0);return;}p.up=0;}if(buried){p.vx*=.3;p.dir=0;if(R()<.05&&roomAt(x,y-1,TALL+1))p.y--;return;}
  const lad=!p.kind&&rung(x,y-1)||!p.kind&&(rung(x,y-4)||rung(x,y)),onTop=rung(x,y)&&!rung(x,y-1)&&!p.climb;
  if(p.lad>0)p.lad--;if(lad&&!p.climb&&!wet&&(mine?padY:!p.lad&&(p.dir||p.fear))){p.lad=260;let l=x,r=x;const yy=rung(x,y-1)?y-1:rung(x,y)?y:y-4;while(rung(l-1,yy)&&x-l<5)l--;while(rung(r+1,yy)&&r-x<5)r++;const mid=Math.round((l+r)/2);let up=0,dn=0;while(rung(x,y-1-up)&&up<200)up++;while(rung(x,y+dn)&&dn<200)dn++;if(mine){if((padY<0?up:dn)>2&&roomAt(mid,y)){p.x=x=mid;p.climb=padY;}}else if(R()<(p.fear?.85:.65)&&up+dn>8&&roomAt(mid,y)){p.x=x=mid;p.climb=up>8&&(dn<=8||R()<.5)?-1:dn>8?1:0;}}
  if(p.climb&&mine){if(padY)p.climb=padY;else if(padX&&roomAt(x+padX*3,y))p.climb=0;else{p.vx=p.vy=0;return;}}
  if(p.climb){p.vx=0;p.vy=0;const v=(p.fear||mine?.42:.24)*p.climb;const ny=Math.round(p.y+v);if(p.climb<0&&!rung(x,ny-1)||p.climb>0&&(!rung(x,ny)&&(floorAt(x,ny)||!rung(x,ny-1)))||!roomAt(x,ny)&&ny!==y){p.y=p.climb<0&&roomAt(x,ny)&&(floorAt(x,ny)||rung(x,ny))?ny:y;p.climb=0;p.dir=p.dir||(R()<.5?-1:1);if(!p.fear){p.st='walk';p.t=150;}}else p.y+=v;p.ph+=.16;return;}
  const ground=floorAt(x,y)||onTop;
  if(wet){p.st=p.fear?'flee':'swim';const head=wetAt(x,y-TALL+1);p.vy+=head?-.035:p.vy>-.02&&!wetAt(x,y-(TALL>>1)-1)?.02:-.008;p.vy=Math.max(-.35,Math.min(.6,p.vy*.9));if(!p.shore||p.t%90===0){let d=0;for(let q=2;q<260&&!d;q++){if(solidAt(x+q,y-3)||x+q<W&&!wetAt(x+q,y+1)&&!wetAt(x+q,y+8))d=1;else if(solidAt(x-q,y-3)||x-q>=0&&!wetAt(x-q,y+1)&&!wetAt(x-q,y+8))d=-1;}p.shore=d||p.f;}if(mine)p.vy+=padY*.04;else p.dir=p.shore;if(p.t<1)p.t=200;p.ph+=.13;}
  else{p.shore=0;if(p.st==='swim')p.st='idle';if(!ground)p.vy+=G;}
  // legs: slow to a stop or up to speed
  const want=p.dir*(wet?.13:p.fear>0||p.run?p.kind?.72:.46:p.kind?.24:.17);if(ground||wet)p.vx+=(want-p.vx)*.2;if(p.dir)p.f=p.dir;
  if(p.jump){if(ground&&!wet&&!p.climb&&roomAt(x,y-1)){p.vy=-Math.sqrt(2*G*(has(p,'strong')?34:9));p.leap=60;p.y-=1;y-=1;}p.jump=0;}
  if(p.dir&&ground&&!wet&&!mine){const a=x+p.dir*3,near=p.fear>0&&abs(p.x-p.fx)<16,deep=deepAhead(a,y,14),lim=near?14:p.fear?11:5;if(deep>lim&&!wetAt(a,y+6)||!near&&!p.fear&&wetAt(a,y+2)||badAhead(p,a+p.dir,y)&&(p.x-p.fx)*p.dir<0+(p.fear?0:1e9)){p.vx=0;p.stuck+=p.fear?2:5;}}
  p.ph+=abs(p.vx)*1.1;let nx=p.x+p.vx;
  if(Math.round(nx)!==x){const X=Math.round(nx);if(!roomAt(X,y)){let up=0;for(let s=1;s<=(wet?7:3)&&!up;s++)if(roomAt(x,y-s)&&roomAt(X,y-s))up=s;
      if(up&&(ground||wet)){p.y-=up;y-=up;p.vy=0;}else{nx=p.x;p.vx*=.2;p.stuck++;if(ground&&p.stuck%7===3){let j=0;for(let s=4;s<=8&&!j;s++)if(roomAt(x,y-s)&&roomAt(X,y-s))j=s;if(j){p.vy=-Math.sqrt(2*G*(j+1));p.vx=p.dir*.2;p.leap=40;}}}}
    else if(ground&&!wet&&!floorAt(X,y)&&p.vy>=0){for(let s=1;s<=3;s++)if(floorAt(X,y+s)){if(roomAt(X,y+s)){p.y+=s;y+=s;}break;}}}
  if(p.leap>0){p.leap--;if(!ground&&p.dir)p.vx=p.dir*(p.run?.46:.28);}
  p.x=nx;x=Math.round(nx);
  const land=v=>{if(v>(has(p,'strong')?3.2:1.8)){hurt(p,(v-1.8)*42,'a fall');heard('knock',p.x,p.y,v,I.WOOD);if(v>2)goLimp(p,p.vx,-.2);}p.vy=0;};
  if(ground&&p.vy>=0&&!wet){p.y=y;land(p.vy);}
  else{const v0=p.vy;let left=abs(p.vy),s=Math.sign(p.vy);p.vy=Math.min(5,p.vy);while(left>0){const d=Math.min(1,left);left-=d;const ny=p.y+d*s,Y=Math.round(ny);if(Y!==Math.round(p.y)&&(s>0?floorAt(x,Math.round(p.y))||!roomAt(x,Y)||rung(x,Math.round(p.y))&&!rung(x,Math.round(p.y)-1):!roomAt(x,Y))){p.y=Math.round(p.y);if(s>0)land(v0);else p.vy=0;break;}p.y=ny;}}}

function people(){if(rideId||shots.length||beams.length||foes.length||folk.some(p=>p.pw))heroes();if(!folk.length)return;
  for(const p of folk){if(p.hit)p.hit--;TALL=tallOf(p);if(p.rag){tumble(p);if(p.kind==='fish'&&p.rag)flop(p);}else if(p.kind==='bird')birdOn(p);else if(p.kind==='fish')fishOn(p);else{walkOn(p);if(p.pw&&has(p,'fast'))for(let q=0;q<2&&!p.rag&&!p.gone;q++)walkOn(p);}TALL=8;if(p.gone)continue;
    const g=p.rag,x=Math.round(p.x),y=Math.round(p.y),box=g?[Math.min(...g.map(q=>q[0]))|0,Math.min(...g.map(q=>q[1]))|0,Math.max(...g.map(q=>q[0]))|0,Math.max(...g.map(q=>q[1]))|0]:p.kind?beastBox(p):[x-1,y-PH8,x+1,y-1],cx=g?g[1][0]|0:x,cy=g?g[1][1]|0:y-(p.kind?Math.min(3,tallOf(p)>>1):5);
    if((tick+p.id&1)===0||p.burn)suffer(p,cx,cy,box);if(p.gone)continue;if(p.lightOn||p.scald1)sunburn(p,wetAt(cx,cy));if(p.gone)continue;if(g)breathe(p,g[0][0]|0,g[0][1]|0);else breathe(p,x,y-(p.kind?p.kind==='dog'?4:1:7));
    if(p.sick)ail(p);if(!p.dead){if(p.hp<100&&!p.hit)p.hp=Math.min(100,p.hp+.012);if(p.dose>250){hurt(p,(p.dose-250)*.0006,'radiation');}}else p.dead++;}
  // rays that cross a body
  if(parts.length&&tick%2===0){const hot=parts.filter(q=>q.k<5&&q.k!==3);if(hot.length)for(const p of folk){const x=p.x,y=p.y-4;for(const q of hot)if(abs(q.x-x)<2.5&&abs(q.y-y)<4.5){p.dose+=q.k===0?3:1.5;if(q.k===2&&p.pw&&p.pw.includes(WEAK))p.weak=360;}}}
  if(folk.some(p=>p.gone||p.dead>3600)){for(const p of folk){if(p.gone===1||p.gone===2)for(let q=0;q<(p.gone===1?7:12);q++){const a=Math.round(p.x+(R()-.5)*5),b=Math.round(p.y-1-R()*6),j=b*W+a;if(a>0&&b>0&&a<W&&b<Hh&&!T[j]){if(p.gone===1)put(j,R()<.5?I.ASH:6,600);else{put(j,SMOK,900);L[j]=200;}}}}
    folk=folk.filter(p=>!p.gone&&p.dead<=3600);if(gripped&&!folk.includes(gripped))gripped=null;}}
function personAt(x,y,r=5){let b=null,m=r;for(const p of folk){const d=Math.max(0,Math.hypot((p.rag?p.rag[1][0]:p.x+.5)-x,((p.rag?p.rag[1][1]:p.y-(p.kind?2:4))-y)*(p.kind?1:.6))-1);if(d<m){m=d;b=p;}}return b;}
const eraseFolk=(x,y)=>{if(folk.length)folk=folk.filter(p=>abs(p.x-x)>bw+1.5||abs((p.rag?p.rag[1][1]:p.y-(p.kind?2:4))-y)>bh+(p.kind?2:4));};
const DOING={idle:'standing around',walk:'taking a walk',fly:'flying',chat:'talking',flee:'running away',cower:'hiding',swim:'swimming',sit:'sitting',follow:'keeping up with a friend',chase:'chasing a bird'};
const aboutFolk=p=>(p.kind==='dog'?'Dog ':'')+(p.sup?(p.sup===2?'Villain ':'Hero '):'')+(p.dead?`${p.n}, dead: ${p.why}`:`${p.n}, ${p.burn?'on fire':p.sick>=INCUB?'ill':p.rag?'knocked over':p.climb?'climbing':p.air<450?p.kind==='fish'?'needs water':'cannot breathe':DOING[p.st]}, health ${Math.ceil(p.hp)}%${p.weak>0?', weakened by kryptonite':''}`);

/* ---- drawing ---- */
function drawFolk(c,z){const l=tmOn&&tmNow.folk||folk;if(!l.length)return;const lit=env.sky&&!heatView?.45+.55*day:1,tone=(h,m=1)=>{const v=hex(h);return`rgb(${v.map(q=>Math.min(255,q*lit*m)|0)})`;};c.lineCap='round';c.lineJoin='round';
  for(const p of l){if(p.x<view.x-8||p.x>view.x+W/view.z+8||p.y<view.y-10||p.y>view.y+Hh/view.z+10)continue;const g=p.rag?p.rag:poseOf(p).map(([a,b])=>[p.x+.5+a,p.y+b]),skin=p.sick>=INCUB?'a4bc6c':p.skin,m=p.hit&&!p.dead?1.35:p.char?Math.max(.15,1-p.char/60):1,al=p.dead>3300?(3600-p.dead)/300:1;c.globalAlpha=Math.max(0,al);if(p.kind){drawBeast(c,z,p,g,tone,m);continue;}
    if(p.pw&&p.pw.includes('fly'))drawCape(c,z,p,g,tone);const line=(a,b,w,h)=>{c.strokeStyle=tone(h,m);c.lineWidth=Math.max(1,w*z);c.beginPath();c.moveTo(g[a][0]*z,g[a][1]*z);c.lineTo(g[b][0]*z,g[b][1]*z);c.stroke();},su=p.suit?'e8ecf0':0;
    line(1,3,.8,su||(p.pw?p.top:skin));line(2,5,1,su||p.leg);line(2,6,1,su||p.leg);line(1,2,1.9,su||p.top);line(1,4,.8,su||(p.pw?p.top:skin));
    const [hx,hy]=g[0];c.fillStyle=tone(skin,m);c.beginPath();c.arc(hx*z,hy*z,1.05*z,0,7);c.fill();const dx=hx-g[1][0],dy=hy-g[1][1],n=Math.hypot(dx,dy)||1;c.fillStyle=tone(p.hair,m);c.beginPath();c.arc((hx+dx/n*.25)*z,(hy+dy/n*.25)*z,1.05*z,Math.atan2(dy,dx)-1.45,Math.atan2(dy,dx)+1.45);c.fill();
    if(p.suit){c.strokeStyle=tone('d8eefc',1);c.lineWidth=Math.max(1,.35*z);c.beginPath();c.arc(hx*z,hy*z,1.45*z,0,7);c.stroke();}
    if(p.pw)drawHero(c,z,p,g,tone);
    if(p.fear>0&&!p.rag&&z>3&&!p.dead){c.fillStyle='#ffd23c';c.fillRect((p.x+.1)*z,(p.y-12)*z,.8*z,1.7*z);c.fillRect((p.x+.1)*z,(p.y-9.8)*z,.8*z,.7*z);}}
  c.globalAlpha=1;drawPowers(c,z);drawUlt(c,z);}

/* ---- the Life menu ---- */
const LIFE={person:['Person','Click to put someone down. People wander, talk, climb ladders, swim, and run from fire, blasts and bad air. They can be hurt by anything that would hurt you.'],crowd:['Group of ten','Ten people around the place you click.'],dog:['Dog','Finds someone to follow, runs after birds, barks at villains and at what scares it, and can swim.'],bird:['Bird','Flies with other birds and comes down to rest. It needs air to fly: in thin air it stays on the ground.'],fish:['Fish','Click into water. Fish swim in groups and get frightened by whoever comes close. Out of water they flop about and cannot breathe.'],grab:['Grab','Pick a person or an animal up with the mouse, carry them, throw them. Let go gently.'],hero:['Hero or villain','Click to put down the character chosen below. Villains attack people and buildings, heroes go after villains and catch people who fall.'],ride:['Play as','Click on anyone to become them: hero, villain, ordinary person, dog, bird or fish. Esc gives them back their own mind.']};
function lifeClick(k){const x=Math.max(2,Math.min(W-3,mouse.x)),y=Math.max(4,Math.min(Hh-1,mouse.y));if(k==='grab'){gripped=personAt(mouse.wx+view.x,mouse.wy+view.y,7);if(gripped){goLimp(gripped);}else say('Click on a person or an animal to pick them up');return;}
  if(k==='ride'){const p=personAt(mouse.wx+view.x,mouse.wy+view.y,7);if(p&&!p.dead)ride(p);else say(p?'They are dead':'Click on someone to play as them');return;}
  if(folk.length>=FOLKMAX){say(`${FOLKMAX} people and animals is the most the game can handle`);return;}
  if(BEAST[k]){if(k==='fish'){if(swims(x,y+1)||swims(x,y))addBeast(k,x,swims(x,y+1)?y+1:y);else say('Fish need water');return;}const h=BEAST[k].tall;for(let d=0;d<12;d++)for(const e of [0,2,-2])if(roomAt(x+e,y+2-d,h)){addBeast(k,x+e,y+2-d);return;}say('No room here');return;}
  if(k==='crowd'){const n=folk.length;moveIn(10,x-34,y-16,x+34,y+10);if(folk.length===n)say('No room to stand here');return;}
  for(let d=0;d<12;d++)for(const e of [0,2,-2]){if(roomAt(x+e,y+4-d)){if(k==='hero')addHero(design,x+e,y+4-d);else addPerson(x+e,y+4-d);return;}}say('No room to stand here');}
