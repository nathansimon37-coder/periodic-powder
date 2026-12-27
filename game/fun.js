/* ---------- the game of life ----------
   Every cell looks at its eight neighbours; how many of them live decides whether it lives on and whether an empty place comes to life. All cells change at the same moment. */
const {CONW,VIRS,SHGN,FSHD,FWST}=I;
const LRULES=[['Conway: classic Life',[3],[2,3]],['HighLife: patterns copy themselves',[3,6],[2,3]],['Seeds: explodes outwards',[2],[]],['Day and Night: blobs with ragged edges',[3,6,7,8],[3,4,6,7,8]],['Maze: grows walls',[3],[1,2,3,4,5]],['Coral: slow growth',[3],[4,5,6,7,8]]].map(([n,b,s])=>({n,b:b.reduce((m,v)=>m|1<<v,0),s:s.reduce((m,v)=>m|1<<v,0)}));
SET[CONW]=1;SET[SHGN]=32;SET[FWST]=38;const TINTED=new Uint8Array(N);TINTED[CONW]=TINTED[FWST]=1;const LBEAT=6;let alive=[],kin=null;
spec('CONW',i=>{wake(i);if(!A[i])A[i]=SET[CONW]||1;if(!F[i]||K[i]>700){put(i,0,K[i]);return true;}alive.push(i);return true;});
function lifeStep(){const l=alive;alive=[];if(!l.length||tick%LBEAT)return;if(!kin||kin.length!==NC)kin=new Uint8Array(NC);const near=[],from=new Map();
  for(const i of l){if(T[i]!==CONW)continue;const x=i%W,y=i/W|0;for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const j=b*W+a;if(!kin[j]++){near.push(j);from.set(j,A[i]);}}}
  const die=[],born=[];for(const i of l)if(T[i]===CONW){if(!((LRULES[A[i]-1]||LRULES[0]).s&1<<kin[i]))die.push(i);else L[i]=Math.min(250,L[i]+1);}
  for(const j of near)if(!T[j]&&(LRULES[from.get(j)-1]||LRULES[0]).b&1<<kin[j])born.push(j);for(const j of near)kin[j]=0;
  for(const i of die)put(i,0,K[i]);for(const j of born){put(j,CONW,K[j]);F[j]=1;A[j]=from.get(j);L[j]=0;wake(j);}}

/* ---------- virus ----------
   As with a real one: it needs something to live off, dies above 65 degrees, sleeps in the cold, and soap takes its coat apart. What it has taken over remembers what it was, so killing the virus gives that back. That it can also live off stone is made up. */
const SOAPY=new Uint8Array(N);SOAPY[I.SOAP]=SOAPY[I.SOPW]=SOAPY[I.SFOM]=1;
const heal=i=>{const t=A[i],f=F[i],b=B[i];put(i,t,K[i]);if(t){F[i]=f;B[i]=b;A[i]=0;}wake(i);warm(i);};
const hosts=j=>{const t=T[j];return t&&t!==VIRS&&!HARD[t]&&!PART[t]&&!FIX[t]&&!SOAPY[t]&&PH[t]!==3&&t!==FSHD&&stateOf(t,K[j],j)!==3;};
spec('VIRS',(i,x,y)=>{if(K[i]>338){if(R()<.15){heal(i);return true;}return;}if(K[i]<275)return;wake(i);if(!L[i])L[i]=350+R()*350;if(--L[i]<=1){const a=A[i];put(i,a&&R()<.3?I.ASH:0,K[i]);return true;}
  for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a>=0&&b>=0&&a<W&&b<Hh&&SOAPY[T[b*W+a]]){heal(i);return true;}} // soap only reaches what it touches
  const n=nb(x,y);if(n<0||!T[n])return;if(hosts(n)&&R()<(METAL[T[n]]?.008:.03)){const t=T[n],f=F[n],b=B[n],k=K[n];T[n]=VIRS;A[n]=t;L[n]=350+R()*350;C[n]=0;F[n]=f;B[n]=b;K[n]=k;wake(n);}});
const INCUB=250,ILL=1600,catchIt=(p,q=1)=>{if(!p.kind&&!p.dead&&!p.suit&&!p.sick&&!p.imm&&R()<q){p.sick=1;p.grit=.03+R()*.07;}};
function ail(p){if(!p.sick||p.dead)return;p.sick++;if(p.sick<INCUB)return;p.hp-=p.grit;if(p.hp<=0){p.hp=.01;hurt(p,1e3,'the virus');return;}if(p.sick>ILL){p.sick=0;p.imm=1;return;}
  if((p.sick+p.id*7)%70===0){heard('knock',p.x,p.y,.4,I.WOOD);for(const q of folk)if(q!==p&&abs(q.x-p.x)<14&&abs(q.y-p.y)<8)catchIt(q,.35);}}

/* ---------- energy shield ----------
   A generator keeps a ring of force around itself. The ring has no strength of its own: whatever it stops, be it a blast, heat or a shell, is paid for out of the store in the generator, in the same units of energy that throw shells around. Empty, the ring is gone until a quarter is back. */
const FULL=200000,REGEN=100;let gens=[],fields=[],ringOf=new Map();
const shPack=(r,e)=>r*10000+Math.round(e/100),shR=l=>l<1000?Math.max(8,Math.min(150,l||32)):l/10000|0,shE=l=>l<1000?FULL:l%10000*100;
PART[SHGN]=CD[SHGN]=WP[SHGN]=FED[SHGN]=1;PAD[SHGN]=4;HARD[FSHD]=1;
spec('SHGN',i=>{wake(i);if(A[i])A[i]--;gens.push(i);return true;});
spec('FSHD',i=>{wake(i);if(F[i]!==1||--L[i]<0)put(i,0,AMB[i/W|0]);return true;});
const ringAt=(x,y,r)=>{const key=x+','+y+','+r+','+W;let l=ringOf.get(key);if(l)return l;l=[];for(let b=Math.max(0,y-r-1);b<=Math.min(Hh-1,y+r+1);b++)for(let a=Math.max(0,x-r-1);a<=Math.min(W-1,x+r+1);a++){const d=Math.hypot(a-x,b-y);if(d>r-1.6&&d<=r)l.push(b*W+a);}if(ringOf.size>40)ringOf.clear();ringOf.set(key,l);return l;};
// takes e out of the shield that owns this cell of the ring
const drainAt=(j,e)=>{const x=j%W,y=j/W|0;for(const f of fields)if(abs(Math.hypot(x-f.x,y-f.y)-f.r)<3){f.e-=e;f.hit=8;return;}};
const ringOff=f=>{for(const j of ringAt(f.x,f.y,f.r))if(T[j]===FSHD)put(j,0,AMB[j/W|0]);};
function shields(){const l=gens;gens=[];if(!l.length){if(fields.length){for(const f of fields)ringOff(f);fields=[];}return;}const seen=new Set(),old=fields;fields=[];
  for(const i of l){if(seen.has(i)||T[i]!==SHGN)continue;const m=[i];seen.add(i);let sx=0,sy=0,on=false;const wired=onWire(i);for(let q=0;q<m.length;q++){const c=m[q],x=c%W,y=c/W|0;sx+=x;sy+=y;if(A[c])on=true;for(let d=0;d<4;d++){const a=x+DX[d],b=y+DY[d],j=b*W+a;if(a>=0&&b>=0&&a<W&&b<Hh&&T[j]===SHGN&&!seen.has(j)){seen.add(j);m.push(j);}}}
    const x=Math.round(sx/m.length),y=Math.round(sy/m.length),r=shR(L[i]),was=old.find(f=>f.x===x&&f.y===y&&f.r===r),f=was||{x,y,r,e:shE(L[i]),hit:0,down:L[i]>=1000&&shE(L[i])<=100};
    if(was&&L[i]>=1000&&L[i]!==was.l){f.e=shE(L[i]);if(f.e>FULL/4)f.down=false;} // time was turned back
    if(f.hit)f.hit--;f.on=!wired||on;if(f.on)f.e=Math.min(FULL,f.e+REGEN);fields.push(f);const ring=ringAt(x,y,r);
    if(!f.down)for(const j of ring)if(T[j]===FSHD){const d=K[j]-AMB[j/W|0];if(d>2){f.e-=d*.1;K[j]=AMB[j/W|0];if(d>60)f.hit=8;}}
    if(f.e<=0){f.e=0;f.down=true;ringOff(f);heard('crack',x,y,5,0);}else if(f.down&&f.e>FULL/4)f.down=false;f.l=shPack(r,f.e);for(const c of m)L[c]=f.l;
    if(!f.down&&f.on)for(const j of ring){if(T[j]===FSHD){L[j]=3;A[j]=f.hit;}else if((!T[j]||T[j]===FIRE)&&!folk.some(p=>abs(p.x-j%W)<3&&(j/W|0)<=p.y&&(j/W|0)>p.y-10)){put(j,FSHD,AMB[j/W|0]);F[j]=1;L[j]=3;wake(j);}}}
  // what a flying piece loses against a ring is what the ring has to pay
  for(const o of bod.values()){const v=o.vx*o.vx+o.vy*o.vy;if(o.sv>.4&&o.sv>v)for(const f of fields){const d=Math.hypot(o.x-f.x,o.y-f.y);if(abs(d-f.r)>70)continue;let on=false;for(const j of ringAt(f.x,f.y,f.r)){if(T[j]!==FSHD)continue;const x=j%W,y=j/W|0;for(let q=0;q<4&&!on;q++){const a=x+DX[q]*2,b=y+DY[q]*2;if(a>=0&&b>=0&&a<W&&b<Hh){const n=b*W+a;if(F[n]===2&&bod.get(B[n])===o)on=true;}}if(on)break;}if(on){f.e-=.5*o.m*(o.sv-v);f.hit=8;break;}}o.sv=v;}}
// a nuclear blast comes all at once: what reaches a ring is taken off it first, and a ring that cannot pay is gone before the blast arrives
const shieldNuke=(x,y,r)=>{for(const f of fields){const d=Math.max(0,abs(Math.hypot(f.x-x,f.y-y)-f.r));f.e-=r*r*r*8/(1+4*d*d/(r*r));f.hit=8;if(f.e<=0){f.e=0;f.down=true;ringOff(f);}}};

/* ---------- fireworks ----------
   A star is a pellet of fuel, its own oxygen and a metal salt; the glowing metal gives the colour, the same as in a flame test. It catches fire from the bursting charge that throws it. */
const FWC={38:['Strontium: red',[255,60,40]],20:['Calcium: orange',[255,150,40]],11:['Sodium: yellow',[255,220,60]],56:['Barium: green',[90,255,90]],29:['Copper: blue',[80,150,255]],19:['Potassium: violet',[200,120,255]],12:['Magnesium: white',[255,250,235]]};
let glit=[],torches=[];
spec('FWST',(i,x,y)=>{if(!A[i])A[i]=SET[FWST];if(!L[i]){if(K[i]<560)return;L[i]=45+R()*25;}wake(i);
  if(--L[i]<1){put(i,R()<.35&&AIRM?SMOK:0,600);if(T[i])L[i]=40+R()*60;return true;}K[i]=1900;if(!F[i]){const q=AIRM?.95:1;VX[i]*=q;VY[i]*=q;}
  if(L[i]%3<1)for(let d=0;d<4;d++){const a=x+DX[d],b=y+DY[d];if(a>=0&&b>=0&&a<W&&b<Hh){const j=b*W+a;if(T[j]===FWST&&!L[j])K[j]=900;}}
  torches.push([x,y,A[i],L[i]]);if(!F[i]&&glit.length<4000)glit.push({x,y,vx:VX[i]*.25+(R()-.5)*.2,vy:VY[i]*.25+(R()-.5)*.2,l:16+R()*14,c:A[i]});});
function glitter(){if(!glit.length)return;for(const g of glit){g.l--;g.vy+=G*.35*grav;g.vx*=.95;g.vy*=.95;g.x+=g.vx;g.y+=g.vy;}glit=glit.filter(g=>g.l>0);}
let torchShow=[];const funStep=()=>{lifeStep();shields();glitter();torchShow=torches;torches=[];};
const funClear=()=>{coils=[];rods=[];arcAt.clear();alive=[];gens=[];fields=[];glit=[];torches=[];torchShow=[];};
function drawFun(c,z){if(!glit.length&&!torchShow.length)return;c.save();c.globalCompositeOperation='lighter';const s=Math.max(1,z);
  for(const g of glit){const q=(FWC[g.c]||FWC[38])[1],a=Math.min(1,g.l/18);c.fillStyle=`rgba(${q},${a*.7})`;c.fillRect((g.x+.2)*z,(g.y+.2)*z,s*.8,s*.8);}
  for(const [x,y,m] of torchShow){const q=(FWC[m]||FWC[38])[1];c.fillStyle=`rgba(${q},.10)`;c.beginPath();c.arc((x+.5)*z,(y+.5)*z,5*z,0,7);c.fill();c.fillStyle=`rgba(${q},.3)`;c.beginPath();c.arc((x+.5)*z,(y+.5)*z,2.2*z,0,7);c.fill();c.fillStyle=`rgb(${q.map(v=>v*.6+100|0)})`;c.fillRect(x*z,y*z,s,s);}c.restore();}
const funCol=(t,a)=>t>=I.QRTZ?stuffCol(t,a):t===FWST?(FWC[a]||FWC[38])[1].map(v=>v*.45+60):[[90,230,120],[90,200,240],[240,120,90],[230,200,90],[190,130,240],[240,150,190]][(a||1)-1]||M[CONW].col;
const funName=i=>{const t=T[i],a=A[i];return t>=I.QRTZ?stuffName(i):t===CONW?'Life, '+(LRULES[a-1]||LRULES[0]).n.split(':')[0]:t===FWST?`Firework star, ${(FWC[a]||FWC[38])[0].toLowerCase()}${L[i]?', burning':''}`:t===VIRS?a&&M[a]?`Virus living off ${M[a].name.toLowerCase()}`:'Virus':'';};
