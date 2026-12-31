/* ---------- heroes and villains ----------
   People with powers. A power does nothing by decree: heat vision heats what it hits, frost cools it, a punch is a cold shock, a bolt is a current.
   What follows (melting, freezing, breaking, burning) is up to the materials. */
const POW={
  fly:['Flight','Rises, hovers and flies.'],
  fast:['Super speed','Lives three times as fast as everyone else.'],
  tough:['Invulnerable','Takes a tenth of most harm and keeps standing in a blast.'],
  heal:['Healing','Heals within seconds, and gets up again ten seconds after dying.'],
  strong:['Super strength','A punch that breaks walls and throws people. Jumps high.',14,16],
  heat:['Heat vision','A ray that heats whatever it hits until it melts or burns.',.9,0],
  frost:['Freezing breath','A cone of deep cold. Freezes water and puts out fires.',.8,0],
  bolt:['Lightning','A stroke of lightning where you aim. Metal carries it on.',22,26],
  fire:['Fireballs','Throws balls of fire.',12,14],
  blast:['Energy blasts','Shots that explode.',24,30],
  push:['Force push','Throws people, rubble and whole pieces of building away.',18,24],
  shield:['Vibranium shield','Takes most of a blow or a blast. Throw it and it comes back; until then it does not protect.',10,30],
  port:['Teleport','Vanishes and appears where you aim, if there is room.',25,24]};
const USES=Object.keys(POW).filter(k=>POW[k][2]),WEAK='kryp';
const CAST=[
  {n:'Daybreak',side:1,pw:['fly','tough','strong','heat',WEAK],c1:'2f62d8',c2:'e8b83c'},{n:'Holdfast',side:1,pw:['shield','strong','heal'],c1:'3a5a9c',c2:'d8dce4'},{n:'Stormcall',side:1,pw:['fly','bolt','push'],c1:'5a3cb0',c2:'f0e060'},{n:'Quickstep',side:1,pw:['fast','heal','strong'],c1:'e05a28',c2:'f4f0e4'},{n:'Winterlight',side:1,pw:['fly','frost','shield'],c1:'5cc0e0',c2:'f4faff'},
  {n:'Scorchmark',side:2,pw:['fly','fire','heat'],c1:'8c1c14',c2:'201414'},{n:'Deepfreeze',side:2,pw:['frost','tough','strong'],c1:'2a4c60',c2:'a8d4e4'},{n:'Doctor Ruin',side:2,pw:['blast','port','shield'],c1:'2c6040',c2:'181c20'},{n:'Shortfuse',side:2,pw:['fast','bolt','heal'],c1:'c0b020',c2:'28242c'},{n:'Nullstar',side:2,pw:['fly','tough','push','blast',WEAK],c1:'40205c',c2:'b03060'}];
const has=(p,k)=>!!p.pw&&!(p.weak>0)&&p.pw.includes(k);
let rideId=0,rideP=0,firing=0,shots=[],beams=[],foes=[],padX=0,padY=0;const held4={};
const ridden=()=>rideId?folk.find(p=>p.id===rideId):null;
const bodyOf=p=>p.rag?[p.rag[1][0],p.rag[1][1]]:[p.x+.5,p.y-(p.kind?2:5)];

function addHero(d,x,y){const p=addPerson(x,y);if(!p)return null;p.n=d.n||(d.side===2?'Villain':'Hero');p.sup=d.side;p.pw=d.pw.slice();p.top=d.c1;p.leg=d.c2;p.en=100;p.cd=30;p.weak=0;p.ult=dealUlt();p.ul=0;return p;}
// how much of a harm gets through
function armour(p,n,why){if(p.weak>0)return n*1.3;const by=why.startsWith('by ');
  if((has(p,'heat')||has(p,'fire'))&&(why==='heat'||why==='burns')||has(p,'frost')&&why==='cold'||has(p,'bolt')&&why==='electric shock')return 0;
  const blow=by||why==='pressure'||why==='flying debris'||why==='a falling piece'||why==='a fall or a blow'||why==='being crushed';
  if(p.brace>0&&blow&&!by||p.glowSafe>tick&&(why==='burns'||why==='heat'))return 0;/* who makes the heat of a nova can stand it */let m=has(p,'tough')?by?.3:.1:1;if(has(p,'shield')&&!p.away&&blow)m*=.35;return n*m;}

/* ---- rays, shots ---- */
// the first thing on a straight line: a person, a cell, or nothing
function rayTo(p,x,y,dx,dy,max){let who=null,m=max;for(const q of folk){if(q===p||q.gone)continue;const [a,b]=bodyOf(q),u=(a-x)*dx+(b-y)*dy;if(u>0&&u<m&&abs((a-x)*dy-(b-y)*dx)<(q.rag?1.8:abs(dx)>.7?3.2:1.8)){m=u;who=q;}}
  for(let d=1;d<=m;d++){const a=x+dx*d|0,b=y+dy*d|0;if(a<0||a>=W||b<0||b>=Hh)return{x:a,y:b,i:-1,d,who:null};const i=b*W+a,t=T[i];if(t&&!GASY(t)&&stateOf(t,K[i],i)!==3&&!passage(i))return{x:a,y:b,i,d,who:null};}
  return{x:x+dx*m,y:y+dy*m,i:-1,d:m,who};}
const cellsNear=(x,y,r,f)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const u=x+a,v=y+b;if(a*a+b*b<=r*r+.5&&u>=0&&v>=0&&u<W&&v<Hh)f(v*W+u,a,b);}};
function heatAt(x,y,r,k,cap){cellsNear(x|0,y|0,r,(j,a,b)=>{const t=T[j];if(t===VIB){L[j]=Math.min(3000,L[j]+k*.02);return;}if(HARD[t])return;const q=k/(1+a*a+b*b);if(K[j]<cap)K[j]=Math.min(cap,K[j]+q);wake(j);warm(j);});}
// by their own choice nobody hits a friend, and a hero hits no bystander; whoever you play as hits everybody
const friend=(p,q)=>p.id!==rideId&&(p.sup===2?q.sup===2:q.sup!==2);
const strikeAt=(p,q,n,vx,vy)=>{if(friend(p,q))return;hurt(q,n,'by '+p.n);earn(p,n*.25);if(!q.dead&&!has(q,'fast')||q.dead)goLimp(q,vx,vy);else{q.vx+=vx*.3;}};
const puff=(x,y)=>{for(let q=0;q<9;q++){const a=Math.round(x+(R()-.5)*4),b=Math.round(y-R()*8);if(a>0&&b>0&&a<W&&b<Hh&&!T[b*W+a]){put(b*W+a,SMOK,320);L[b*W+a]=60;}}};
function usePower(p,k,ax,ay){const c=POW[k];if(!c||!c[2]||!has(p,k)||p.dead||p.rag||p.cd>0&&c[3]||p.en<c[2]||k==='shield'&&p.away)return false;
  const x=p.x+.5+p.f*.6,y=p.y-(k==='heat'||k==='frost'?7:5.2),n=Math.hypot(ax-x,ay-y)||1,dx=(ax-x)/n,dy=(ay-y)/n;p.en-=c[2];if(c[3])p.cd=c[3];if(abs(dx)>.1)p.f=dx>0?1:-1;p.aim=[dx,dy];p.aimT=c[3]?14:4;
  if(k==='heat'){const h=rayTo(p,x,y,dx,dy,340);beams.push({p:[[x,y],[h.x,h.y]],c:'#ff4a28',w:.7,l:2});if(h.who&&friend(p,h.who)){}else if(h.who){hurt(h.who,.9,'by '+p.n);h.who.burn=Math.max(h.who.burn,env.ox&&AIRM?60:0);}else if(h.i>=0){heatAt(h.x,h.y,2,260,2500);if(tick%6===0){const j=emptyNb(h.x,h.y);if(j>=0)shoot(h.x,h.y,3,1.4);}}}
  else if(k==='frost'){for(let q=-3;q<=3;q++){const g=Math.atan2(dy,dx)+q*.09+(R()-.5)*.05,u=Math.cos(g),v=Math.sin(g);for(let d=2;d<46;d++){const a=x+u*d|0,b=y+v*d|0;if(a<0||b<0||a>=W||b>=Hh)break;const j=b*W+a,t=T[j];if(t===FIRE){put(j,0,200);continue;}if(HARD[t])break;K[j]=Math.max(80,K[j]-(t?16:40)*(1-d/60));warm(j);if(t)wake(j);if(t&&!GASY(t)&&d%3)if(stateOf(t,K[j],j)===1)break;}}
    for(const o of folk){if(o===p||friend(p,o))continue;const [a,b]=bodyOf(o),d=Math.hypot(a-x,b-y);if(d<44&&(a-x)*dx+(b-y)*dy>d*.93&&rayTo(p,x,y,(a-x)/d,(b-y)/d,d+2).who===o){hurt(o,has(o,'frost')?0:.5,'by '+p.n);o.burn=0;o.vx*=.9;}}
    beams.push({p:[[x,y],[x+dx*44,y+dy*44]],c:'#bfeaff',w:7,l:2,cone:1});}
  else if(k==='bolt'){const h=rayTo(p,x,y,dx,dy,220),pts=[[x,y]],m=Math.max(1,h.d/6|0);for(let q=1;q<m;q++)pts.push([x+(h.x-x)*q/m+(R()-.5)*5,y+(h.y-y)*q/m+(R()-.5)*5]);pts.push([h.x,h.y]);bolts.push({p:pts,l:1,w:.8});heard('thunder',x,y,.6);flash=Math.min(1,flash+.12);if(h.who){strikeAt(p,h.who,has(h.who,'bolt')?4:34,dx*1.2,-.5);}else if(h.i>=0)struck(h.i,h.x,h.y);}
  else if(k==='fire'||k==='blast'||k==='shield'){const v=k==='fire'?2.4:k==='blast'?3:2.8;shots.push({x:x+dx*3,y:y+dy*3,vx:dx*v+p.vx*.5,vy:dy*v,k,by:p.id,l:k==='shield'?46:240});if(k==='shield')p.away=1;heard('knock',x,y,1.4,I.VIB);}
  else if(k==='strong'){p.brace=20;let got=0;for(const o of folk){if(o===p)continue;const [a,b]=bodyOf(o),d=Math.hypot(a-x,b-y);if(d<8&&(a-x)*dx+(b-y)*dy>d*.4){strikeAt(p,o,36,dx*3.4,dy*3.4-.8);got=1;}}
    if(!got)for(let d=1;d<9;d++){const a=x+dx*d|0,b=y+dy*d|0;if(a<1||b<1||a>=W-1||b>=Hh-1)break;const j=b*W+a;if(T[j]&&!GASY(T[j])){boom(j,5,0);break;}}heard('knock',x,y,3,I.STONE);}
  else if(k==='push'){p.brace=14;const seen=new Set();for(const o of folk){if(o===p)continue;const [a,b]=bodyOf(o),d=Math.hypot(a-x,b-y)||1;if(d<60&&(a-x)*dx+(b-y)*dy>d*.8)strikeAt(p,o,8,(a-x)/d*3.6*(1-d/80),(b-y)/d*3*(1-d/80)-.6);}
    for(let q=-14;q<=14;q++){const g=Math.atan2(dy,dx)+q*.035,u=Math.cos(g),v=Math.sin(g);let e=1;for(let d=3;d<60&&e>.1;d++){const a=x+u*d|0,b=y+v*d|0;if(a<0||b<0||a>=W||b>=Hh)break;const j=b*W+a,t=T[j];if(!t)continue;wake(j);if(F[j]===1)break;if(F[j]===2){const o=bod.get(B[j]);if(o&&!seen.has(o)){seen.add(o);const f=Math.min(2.4,700/o.m);o.vx+=u*f;o.vy+=v*f-.2;o.still=0;}e-=.2;continue;}const f=e*3/(.6+Math.min(8,DN[t]));VX[j]=clampV(VX[j]+u*f);VY[j]=clampV(VY[j]+v*f-f*.2);e*=.96;}}
    beams.push({p:[[x,y],[x+dx*56,y+dy*56]],c:'#ffffff',w:9,l:5,cone:1});heard('boom',x,y,3,true);}
  else if(k==='port'){let ok=null;for(let d=0;d<7&&!ok;d++)for(const e of [0,2,-2,4,-4])for(const s of [d,-d])if(!ok&&ax+e>2&&ax+e<W-3&&ay+4+s>8&&ay+4+s<Hh&&roomAt(Math.round(ax+e),Math.round(ay+4+s)))ok=[Math.round(ax+e),Math.round(ay+4+s)];
    if(!ok){p.en+=c[2];p.cd=4;return false;}puff(p.x,p.y);p.x=ok[0];p.y=ok[1];p.vx=p.vy=0;puff(p.x,p.y);heard('knock',p.x,p.y,2,I.GLASS);}
  return true;}
function flyShots(){for(const s of shots){const me=folk.find(p=>p.id===s.by);if(--s.l<=0){if(s.k!=='shield'){s.off=1;continue;}s.back=1;}
    if(s.back){if(!me||me.gone||s.l<-400){s.off=1;if(me)me.away=0;continue;}const [a,b]=bodyOf(me),d=Math.hypot(a-s.x,b-s.y);if(d<4){s.off=1;me.away=0;continue;}s.vx=(a-s.x)/d*3.2;s.vy=(b-s.y)/d*3.2;s.x+=s.vx;s.y+=s.vy;continue;}
    if(s.k==='fire')s.vy+=G*.25*grav;const n=Math.ceil(Math.hypot(s.vx,s.vy));for(let q=0;q<n&&!s.off&&!s.back;q++){s.x+=s.vx/n;s.y+=s.vy/n;const x=s.x|0,y=s.y|0;if(x<1||x>=W-1||y>=Hh-1||y<-80){if(s.k==='shield')s.back=1;else s.off=1;break;}if(y<1)continue;
      const i=y*W+x,t=T[i];let who=null;for(const o of folk)if(o.id!==s.by&&!o.gone&&!(me&&friend(me,o))){const [a,b]=bodyOf(o);if(abs(a-s.x)<2.2&&abs(b-s.y)<4){who=o;break;}}
      const hit=t&&!GASY(t)&&stateOf(t,K[i],i)!==3&&!passage(i);if(!who&&!hit){if(s.k==='fire'&&!t&&AIRM&&env.ox&&R()<.25){put(i,FIRE,1300);A[i]=I.WOOD;}continue;}
      const by=me||{n:'a villain'};if(s.k==='shield'){if(who)strikeAt(by,who,30,s.vx*.9,s.vy*.9-.5);else if(!HARD[t])boom(i,3,0);heard('knock',s.x,s.y,3,I.VIB);s.back=1;}
      else if(s.k==='blast'){if(who)strikeAt(by,who,26,s.vx*.6,s.vy*.6-.4);boom(i,7,1700);s.off=1;}
      else{if(who){hurt(who,14,'by '+by.n);if(AIRM&&env.ox)who.burn=Math.max(who.burn,has(who,'fire')?0:150);}cellsNear(x,y,3,j=>{if(!T[j]){if(AIRM&&env.ox&&R()<.7){put(j,FIRE,1500);A[j]=I.OIL;}}});heatAt(x,y,3,900,2200);heard('boom',x,y,2);s.off=1;}}}
  if(shots.some(s=>s.off))shots=shots.filter(s=>!s.off);}

/* ---- in the air ---- */
// flies toward (gx,gy), each between -1 and 1; slides along what it cannot pass
function flyOn(p,gx,gy){const v=1.15;p.vx+=(gx*v-p.vx)*.09;p.vy+=(gy*v-p.vy)*.09;if(abs(gx)>.15)p.f=gx>0?1:-1;p.st='fly';p.ph+=.05+abs(p.vx)*.1;let left=Math.max(abs(p.vx),abs(p.vy));const n=Math.ceil(left)||1;
  for(let q=0;q<n;q++){const nx=p.x+p.vx/n,ny=p.y+p.vy/n,X=Math.round(p.x),Y=Math.round(p.y);if(Math.round(nx)===X||roomAt(Math.round(nx),Y))p.x=nx;else if(roomAt(Math.round(nx),Y-1)){p.x=nx;p.y=Y-1;}else{if(abs(p.vx)>.9)ram(p,Math.sign(p.vx),0);p.vx*=.3;p.block=(p.block||0)+1;}
    const x2=Math.round(p.x);if(Math.round(ny)===Math.round(p.y)||roomAt(x2,Math.round(ny))&&!(p.vy>0&&floorAt(x2,Math.round(ny)-1)))p.y=ny;else{if(abs(p.vy)>.9)ram(p,0,Math.sign(p.vy));p.vy*=.3;p.block=(p.block||0)+1;}}
  p.y=Math.max(9,Math.min(Hh,p.y));}
function ram(p,dx,dy){if(!has(p,'strong')||p.cd>0||p.en<14)return;if(p.id===rideId?!firing:!p.tgt)return;usePower(p,'strong',p.x+dx*20,p.y-5+dy*20);}

/* ---- what they want ---- */
const nearestOf=(p,f,max)=>{let b=null,m=max;for(const q of folk){if(q===p||q.dead||q.gone||!f(q))continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<m){m=d;b=q;}}return b;};
const seen=(p,a,b)=>{const x=p.x+.5,y=p.y-5,d=Math.hypot(a-x,b-y)||1;return rayTo(p,x,y,(a-x)/d,(b-y)/d,d+2).d>d-5;};
function brain(p,x,y){p.fear=0;if(p.ign>0)p.ign--;p.bored=(p.bored||0)+1;if(p.bored>130){p.bored=0;if(p.job>0)p.job=0;else p.ign=260+R()*200|0;p.t=0;}
  const foe=p.ign>0&&!has(p,'fly')?null:nearestOf(p,p.sup===1?q=>q.sup===2:q=>q.sup!==2,p.sup===1?900:340),fly=has(p,'fly');let tx=0,ty=0,kind='';
  if(p.weak>0){p.st='idle';p.dir=0;p.tgt=0;return true;}
  // a hero who flies catches whoever is falling
  if(p.sup===1&&fly){const v=p.save&&folk.find(q=>q.id===p.save&&q.rag&&!q.dead)||nearestOf(p,q=>q.rag&&q.sup!==2&&q.vy>.9&&deepAhead(Math.round(q.x),Math.round(q.y),16)>14,160);p.save=v?v.id:0;
    if(v){const d=Math.hypot(v.x-p.x,v.y-p.y);p.up=1;if(d<9){for(const g of v.rag){g[2]=p.vx;g[3]=Math.min(p.vy,.5);}p.goX=0;p.goY=.4;if(deepAhead(Math.round(v.x),Math.round(v.y),5)<5)p.save=0;}else{const e=Math.max(d,1);p.goX=(v.x-p.x)/e*1.7;p.goY=(v.y+v.vy*8-p.y)/e*1.7;}return true;}}
  if(foe){tx=foe.x+.5;ty=foe.rag?foe.rag[1][1]:foe.y-5;kind='foe';p.tgt=foe.id;}
  else{p.tgt=0;if(p.job>0)p.job--;else if((tick+p.id)%20===0)for(let q=0;q<60;q++){const a=x+(R()-.5)*300|0,b=y+(R()-.6)*160|0;if(a<2||b<2||a>=W-2||b>=Hh-2)continue;const j=b*W+a,t=T[j];
        if(p.sup===2?F[j]&&t!==I.STONE&&!HARD[t]&&!passage(j)&&b<Hh*.8&&seen(p,a,b):has(p,'frost')&&(t===FIRE||t&&K[j]>800&&!GASY(t))){p.job=p.sup===2?420:90;p.jx=a;p.jy=b;break;}}
    if(p.job>0){tx=p.jx;ty=p.jy;kind=p.sup===2?'wreck':'douse';}}
  if(!kind){if(fly){if(--p.t<=0||!p.pat){p.pat=1;p.t=200+R()*300|0;p.tx=20+R()*(W-40);p.ty=y;let b=8;while(b<Hh&&!solidAt(p.tx|0,b))b++;p.ty=Math.max(14,b-24-R()*40);}p.up=1;const a=p.tx-p.x,b=p.ty-p.y,d=Math.hypot(a,b);p.goX=d<8?0:a/d*.4;p.goY=d<8?Math.sin(tick*.04)*.05:b/d*.4;if(p.block>30){p.block=0;p.t=0;}return true;}return false;}
  const ax=tx-p.x,ay=ty-(p.y-5),d=Math.hypot(ax,ay)||1,guns=USES.filter(k=>k!=='port'&&has(p,k)&&(kind!=='douse'||k==='frost')),reach=guns.some(k=>k!=='strong'&&k!=='frost')?70:guns.includes('frost')?28:5;
  if(p.ul>=100&&kind!=='douse'&&d<230&&(tick+p.id)%15===0&&!(p.sup===1&&folk.some(q=>!q.sup&&!q.dead&&Math.hypot(q.x-tx,q.y-ty)<26))){const h=rayTo(p,p.x+.5,p.y-5.2,ax/d,ay/d,d+4);if(h.who===foe&&foe||!h.who&&h.d>d-9||['comet','storm','well','quake'].includes(p.ult.k)){p.bored=0;goUlt(p,tx,ty);return true;}}
  // fire when nothing stands in the way
  if(p.cd<=0||p.lastP==='heat'||p.lastP==='frost'){const ok=guns.filter(k=>k==='strong'?d<9:k==='frost'?d<42:k==='blast'?d>16&&d<150:d<150);let k=p.useT>0&&ok.includes(p.lastP)?p.lastP:oneOf(ok);if(k&&p.en>=Math.max(POW[k][2],p.useT>0?0:18)){const x0=p.x+.5,y0=p.y-5.2,h=rayTo(p,x0,y0,ax/d,ay/d,d+4);if(h.who===foe&&foe||!h.who&&h.d>d-7){p.bored=0;if(p.useT>0)p.useT--;else p.useT=k==='heat'||k==='frost'?40+R()*50|0:1;p.lastP=k;const w=k==='heat'||k==='frost'?1:3+d*.04;usePower(p,k,tx+(R()-.5)*w,ty+(R()-.5)*w);if(POW[k][3])p.cd+=20+R()*40|0;}else p.useT=0;}}
  if(has(p,'port')&&d>90&&p.cd<=0&&p.en>60&&R()<.03)usePower(p,'port',tx-Math.sign(ax)*26,ty);
  if(fly){p.up=1;const hold=reach>10?reach*.5:4,gx=d>hold?ax/d:-ax/d*.3,gy=(d>hold?ay/d:0)+(reach>10&&d<reach?(ty-16-p.y+5)*.02:0);if(p.block>16){p.block=0;p.detour=50;p.dv=R()<.7?-1:1;}if(p.detour>0){p.detour--;p.goX=gx*.4;p.goY=p.dv;}else{p.goX=Math.max(-1,Math.min(1,gx));p.goY=Math.max(-1,Math.min(1,gy));}return true;}
  p.st='walk';p.run=1;if((tick+p.id)%8===0){const h=rayTo(p,p.x+.5,p.y-5.2,ax/d,ay/d,d+4);p.clear=foe?h.who===foe||!h.who&&h.d>d-3:h.d>d-5;}p.dir=abs(ax)>(p.clear?Math.min(reach,40)*.8:3)?Math.sign(ax):0;if(p.stuck>18){p.stuck=0;if(has(p,'strong'))usePower(p,'strong',p.x+p.dir*20,p.y-5);p.jump=1;}return true;}

/* ---- each moment ---- */
function heroes(){if(beams.length){for(const b of beams)b.l--;beams=beams.filter(b=>b.l>0);}
  foes=folk.filter(p=>p.sup===2&&!p.dead);
  for(const p of folk){if(!p.pw)continue;if(p.cd>0)p.cd--;if(p.brace>0)p.brace--;if(p.aimT>0)p.aimT--;p.en=Math.min(100,p.en+.3);if(p.burn>0&&(has(p,'heat')||has(p,'fire')||has(p,'frost')))p.burn=0;
    if(p.weak>0){p.weak--;p.up=0;if(!p.dead)hurt(p,.06,'kryptonite');continue;}
    if(has(p,'heal')&&!p.gone){if(p.dead>600&&!(p.char>40)){p.dead=0;p.hp=40;p.why='';p.air=600;p.burn=0;p.dose=0;p.rest=99;}else if(!p.dead){p.hp=Math.min(100,p.hp+.12);p.dose=Math.max(0,p.dose-1);}}}
  ults();if(shots.length)flyShots();
  if(rideId){const p=ridden();if(!p||p.dead>240&&!has(p,'heal'))letGo();else if(firing&&p.pw&&mouse.in!==false){const k=powersOf(p)[rideP];if(k)usePower(p,k,mouse.wx+view.x,mouse.wy+view.y);}}}
const powersOf=p=>p.pw?USES.filter(k=>p.pw.includes(k)):[];

/* ---- playing as someone ---- */
function steer(p){p.fear=0;p.dir=padX;p.run=1;p.st=padX?'walk':'idle';p.stuck=0;if(padY<0&&has(p,'fly'))p.up=1;if(padY<0&&!has(p,'fly'))p.jump=1;if(p.up){p.goX=padX;p.goY=padY;if(padY>=0&&floorAt(Math.round(p.x),Math.round(p.y)+1)&&(padY>0||!padX))p.up=0;}}
function ride(p){if(!p||p.dead)return;rideId=p.id;rideP=0;firing=0;padX=padY=0;for(const k in held4)delete held4[k];p.f=p.f||1;p.climb=0;const z=Math.max(view.z,Math.min(zMax(),W/300));setView(z,p.x-W/z/2,p.y-Hh/z/2);hudMake(p);if(paused)say('Press Play to start moving');}
function letGo(){const p=ridden();if(p){p.run=0;p.dir=0;}rideId=0;firing=0;padX=padY=0;$('hud').hidden=true;}
function hudMake(p){const e=$('hud');e.hidden=false;$('hname').textContent=p.n;const l=$('hpow');l.replaceChildren();powersOf(p).forEach((k,q)=>{const b=document.createElement('button');b.textContent=`${q+1} ${POW[k][0]}`;b.setAttribute('aria-pressed',q===rideP);b.onclick=()=>{rideP=q;hudMake(p);b.blur();};l.append(b);});
  $('hhelp').textContent=p.kind==='fish'?'W A S D to swim.':p.kind==='bird'?'W to take off, A and D to steer, S to come down and land.':has(p,'fly')?'W A S D to fly, S to land.':'A and D to walk, W to jump or climb.';if(l.children.length)$('hhelp').textContent+=' Click to use the chosen power, F for the ultimate move.';hudShow(0,true);}
let hudT=0;function hudShow(now,force){if(!rideId||!force&&now-hudT<120)return;hudT=now;const p=ridden();if(!p)return;$('hhp').style.width=Math.max(0,p.hp)+'%';$('hen').style.width=(p.en||0)+'%';$('henb').hidden=!p.pw;{const u=$('hult');u.hidden=!p.ult;if(p.ult){const f=p.ul||0;u.textContent=p.cast?p.ult.n+'!':f>=100?`F  ${p.ult.n}: ready`:`F  ${p.ult.n}: ${f|0}%`;u.title=ULT[p.ult.k][2];u.style.background=`linear-gradient(90deg,${p.ult.c}${f>=100?'cc':'66'} ${f}%,#0004 ${f}%)`;}}$('hstat').textContent=p.dead?has(p,'heal')?'Down. Getting up again soon':`Dead: ${p.why}`:p.weak>0?'Kryptonite! Powers gone':p.air<450?'Cannot breathe':'';}
function rideView(){if(!rideId||view.z<1.02)return;const p=ridden();if(!p)return;const w=W/view.z,h=Hh/view.z,x=p.x-w/2,y=p.y-5-h/2;setView(view.z,view.x+(x-view.x)*.12,view.y+(y-view.y)*.12);}
const PADS={a:[-1,0],d:[1,0],w:[0,-1],s:[0,1],arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]};
const fireUlt=()=>{const p=ridden();if(p&&!goUlt(p,mouse.wx+view.x,mouse.wy+view.y)&&!p.cast)say(p.ul<100?`${p.ult.n} is still charging`:'Not possible right now');};
const padSum=()=>{padX=padY=0;for(const k in held4){padX+=PADS[k][0];padY+=PADS[k][1];}padX=Math.sign(padX);padY=Math.sign(padY);};
function rideKey(k,down){if(PADS[k]){if(down)held4[k]=1;else delete held4[k];padSum();return true;}if(!down)return false;if(k==='escape'){letGo();return true;}const n=+k,p=ridden();if(k==='f'&&p&&p.ult){fireUlt();return true;}if(n>0&&p&&n<=powersOf(p).length){rideP=n-1;hudMake(p);return true;}return false;}

/* ---- drawing ---- */
function drawCape(c,z,p,g,tone){const f=p.f,fl=p.st==='fly'&&!p.rag,sw=Math.sin(p.ph*2)*.6,v=fl?Math.min(1,abs(p.vx)):Math.min(1,abs(p.vx)*2),n=g[1],h=g[2];c.fillStyle=tone(p.leg,.9);c.beginPath();c.moveTo((n[0]+f*.6)*z,n[1]*z);c.lineTo((n[0]-f*.7)*z,(n[1]-.2)*z);c.lineTo((h[0]-f*(1.4+v*3.4)+(p.rag?0:0))*z,(h[1]+2.6-v*2.4+sw)*z);c.lineTo((h[0]-f*.2)*z,(h[1]+1.6-v)*z);c.fill();}
function drawHero(c,z,p,g,tone){const h=g[0];c.strokeStyle=p.sup===2?'#1a1016':tone(p.leg,1.1);c.lineWidth=Math.max(1,.55*z);c.beginPath();c.moveTo((h[0]-.8)*z,(h[1]-.05)*z);c.lineTo((h[0]+.8)*z,(h[1]-.05)*z);c.stroke();
  if(p.pw.includes('shield')&&!p.away){const a=g[p.f>0?4:3],x=p.rag?a[0]:p.x+.5+p.f*2;drawShield(c,z,x,p.rag?a[1]:g[1][1]+1.3);}
  if(!p.dead&&z>1.6){const x=p.x-1.5,y=p.y-10.6;c.fillStyle='#0009';c.fillRect(x*z,y*z,4*z,.7*z);c.fillStyle=p.weak>0?'#38e868':p.sup===2?'#ff5a4a':'#58b8ff';c.fillRect(x*z,y*z,4*z*p.hp/100,.7*z);}}
const drawShield=(c,z,x,y)=>{for(const [r,k] of [[1.9,'#8d8ac8'],[1.25,'#e4e6f4'],[.6,'#5a57a0']]){c.fillStyle=k;c.beginPath();c.arc(x*z,y*z,r*z,0,7);c.fill();}};
function drawPowers(c,z){for(const b of beams){if(b.ring){const [x,y,r]=b.ring;if(b.hole){c.fillStyle='#000';c.beginPath();c.arc(x*z,y*z,r*z,0,7);c.fill();}c.strokeStyle=b.c;c.lineWidth=Math.max(1.5,b.w*z);c.globalAlpha=.75;c.beginPath();c.arc(x*z,y*z,r*z,0,7);c.stroke();c.globalAlpha=1;continue;}const [[x,y],[u,v]]=b.p;c.strokeStyle=b.c;c.lineCap='round';if(b.cone){const n=Math.hypot(u-x,v-y)||1,a=-(v-y)/n*b.w,e=(u-x)/n*b.w,g=c.createLinearGradient(x*z,y*z,u*z,v*z);g.addColorStop(0,b.c+'99');g.addColorStop(1,b.c+'00');c.fillStyle=g;c.beginPath();c.moveTo(x*z,y*z);c.lineTo((u+a)*z,(v+e)*z);c.lineTo((u-a)*z,(v-e)*z);c.fill();continue;}
    c.globalAlpha=.35;c.lineWidth=Math.max(2,b.w*3*z);c.beginPath();c.moveTo(x*z,y*z);c.lineTo(u*z,v*z);c.stroke();c.globalAlpha=1;c.lineWidth=Math.max(1,b.w*z);c.stroke();if(b.core){c.strokeStyle='#fff';c.lineWidth=Math.max(1,b.w*.45*z);c.stroke();}}
  for(const s of shots){if(s.k==='shield'){drawShield(c,z,s.x,s.y);continue;}const g=c.createRadialGradient(s.x*z,s.y*z,0,s.x*z,s.y*z,3.2*z);g.addColorStop(0,'#fff');g.addColorStop(.4,s.k==='fire'?'#ffa030':'#b070ff');g.addColorStop(1,s.k==='fire'?'#ff400000':'#7020ff00');c.fillStyle=g;c.beginPath();c.arc(s.x*z,s.y*z,3.2*z,0,7);c.fill();}
  const p=ridden();if(p&&!p.dead){c.fillStyle='#ffd84a';const x=(p.x+.5)*z,y=(p.rag?p.rag[0][1]-4:p.y-12.4)*z;c.beginPath();c.moveTo(x-1.3*z,y-1.6*z);c.lineTo(x+1.3*z,y-1.6*z);c.lineTo(x,y);c.fill();}}

/* ---- making one ---- */
let ownCast=[];try{ownCast=(JSON.parse(localStorage.getItem('pp-cast'))||[]).filter(d=>d&&Array.isArray(d.pw)&&/^[0-9a-f]{6}$/i.test(d.c1)&&/^[0-9a-f]{6}$/i.test(d.c2)).slice(0,24);}catch{}
let design={...CAST[0],pw:CAST[0].pw.slice()};
function castPanel(){const row=(id,l)=>{const e=$(id);e.replaceChildren();for(const d of l){const b=document.createElement('button');b.textContent=d.n;b.setAttribute('aria-pressed',d.n===design.n);b.style.boxShadow=`inset 0 -4px #${d.c1}`;b.onclick=()=>{design={...d,pw:d.pw.slice()};tool='hero';castPanel();marks();};e.append(b);}};
  row('chero',[...CAST,...ownCast].filter(d=>d.side===1));row('cvill',[...CAST,...ownCast].filter(d=>d.side===2));
  for(const [id,s] of [['cs1',1],['cs2',2]]){$(id).setAttribute('aria-pressed',design.side===s);$(id).onclick=()=>{design.side=s;castPanel();};}
  if(document.activeElement!==$('cname'))$('cname').value=design.n;$('cc1').value='#'+design.c1;$('cc2').value='#'+design.c2;
  const g=$('cpow');g.replaceChildren();for(const k of [...Object.keys(POW),WEAK]){const l=document.createElement('label'),b=document.createElement('input');b.type='checkbox';b.checked=design.pw.includes(k);b.dataset.k=k;b.onchange=()=>{design.pw=b.checked?[...design.pw,k]:design.pw.filter(q=>q!==k);};const o=k===WEAK?['Weak to kryptonite','Kryptonite nearby takes every power away and makes them ill. Lead blocks its rays.']:POW[k];l.append(b,o[0]);l.title=o[1];peekOn(l,{name:o[0],tip:o[1],icon:'★'});g.append(l);}
  $('cdel').hidden=!ownCast.some(d=>d.n===design.n);}
function castWire(){$('cname').oninput=e=>{design.n=e.target.value.slice(0,24);};for(const [id,k] of [['cc1','c1'],['cc2','c2']])$(id).oninput=e=>{design[k]=e.target.value.slice(1);};
  const keepCast=()=>{try{localStorage.setItem('pp-cast',JSON.stringify(ownCast));return true;}catch{return false;}};
  $('cput').onclick=()=>{tool='hero';openTray('');marks();say(`Click in the world to put ${design.n||'them'} there`);};
  $('csave').onclick=()=>{const n=design.n.trim();if(!n){say('Give them a name first');return;}if(CAST.some(d=>d.n===n)){say('That name belongs to a ready-made character. Choose another name');return;}design.n=n;ownCast=[...ownCast.filter(d=>d.n!==n),{...design,pw:design.pw.slice()}].slice(-24);say(keepCast()?`${n} is saved`:'Could not save on this PC');castPanel();};
  $('cdel').onclick=()=>{ownCast=ownCast.filter(d=>d.n!==design.n);keepCast();castPanel();};$('hstop').onclick=letGo;$('hult').onclick=e=>{fireUlt();e.currentTarget.blur();};castPanel();}
