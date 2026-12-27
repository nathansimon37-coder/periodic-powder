/* ---------- exotic matter and warp, singularity, gravity bomb, cold flame, anti-air, freeze powder, bizarre matter, glow liquid, isotope Z, ray emitters, smart snake ----------
   All made up. The rules follow The Powder Toy's elements of the same name; the pressure, gravity and heat they make are this world's own. */
const {EXOT,WARPM,SING,GBMB,COLDF,ANAR,FRZZ,FRZW,FRZI,BIZR,BIZRS,BIZRG,GLOWL,ISOZ,RAYE,RAYP,TRON}=I;
TINTED[EXOT]=TINTED[GLOWL]=TINTED[TRON]=TINTED[RAYP]=1;SET[EXOT]=SET[GLOWL]=SET[TRON]=SET[RAYP]=0;HARD[RAYE]=1;
for(const t of [RAYE,RAYP,TRON,WARPM,COLDF])CO[t]=0;STR[FRZI]=[300,150];STR[BIZRS]=[900,300];
const unmoved=t=>HARD[t]||FIX[t]||t===WALL||t===HOLE||t===DARK; // nothing here moves or eats these

/* Exotic matter: L is how much charge it has taken from electrons. The charge leaks away, spreads to what touches it, and past 6000 the grain turns to warp that is still full of it. A: 1 after a neutron hit, it becomes whatever it touches; 2 after a proton, it cools until it is cold flame. */
spec('EXOT',(i,x,y)=>{for(let q=0;q<3;q++){const n=nb(x,y);if(n<0)continue;const t=T[n];if(!t)continue;
    if(t===EXOT){const m=(L[i]-L[n])/2;if(m>1){L[n]+=m;L[i]-=m;wake(n);}if(A[n]===2)A[i]=2;else if(A[n]===1&&!A[i]&&R()<.004)A[i]=1;}
    else if(t===WARPM){if(A[n]&&R()<.3)L[i]+=1500;}
    else if(CD[t]&&C[n]===3&&(METAL[t]||t===WIRE))L[i]+=40;
    else if((t===79||t===22)&&K[n]>ML[t]&&R()<.1){const k=K[n];put(n,VIB,k);T[i]=0;return true;}
    else if(A[i]===1&&!unmoved(t)&&t!==CLON&&t!==BCLN&&R()<.2){put(i,t,K[n]);A[i]=A[n];return true;}}
  if(L[i]>0){L[i]=Math.max(0,L[i]-.15);wake(i);if(AIRM&&L[i]>100&&!BLK[CI[i]])AP[CI[i]]+=L[i]*2e-6;if(L[i]>6000||L[i]>200&&K[i]>9000&&AP[CI[i]]>100){put(i,WARPM,9900);A[i]=1;L[i]=70+R()*94;return true;}}
  if(A[i]===2){wake(i);K[i]-=1;if(K[i]<50){put(i,COLDF,2);return true;}}
  else if(K[i]<273){VX[i]=VY[i]=0;return true;}});
// Warp changes places with whatever is next to it, solid or not, and leaves it moving. A: still full of charge, so it is white hot, pushes on the air and spits out electrons
spec('WARPM',(i,x,y)=>{if(!L[i])L[i]=70+R()*94;wake(i);if(--L[i]<=1){T[i]=0;L[i]=0;A[i]=0;return true;}
  if(A[i]){K[i]=9900;if(AIRM&&!BLK[CI[i]])AP[CI[i]]=Math.min(200,AP[CI[i]]+.3);if(R()<.02)launch(x,y,4);}
  for(let q=0;q<5;q++){const n=nb(x,y);if(n<0)continue;const t=T[n];if(!t||t===WARPM||unmoved(t))continue;if(F[n]===2)F[n]=0;L[i]+=.8;swap(i,n);wake(n);if(F[i]!==1){VX[i]=(R()*4|0)-1.5;VY[i]=(R()*4|0)-1.5;}return true;}
  const e=emptyNb(x,y);if(e>=0)swap(i,e);return true;});

/* Singularity: L holds two numbers, the ticks it has left and, times 1024, how many grains it has eaten. Every meal buys three ticks more. */
spec('SING',(i,x,y)=>{if(!L[i])L[i]=60+(R()*50|0);let left=L[i]%1024,ate=L[i]/1024|0;wake(i);left--;
  if(left<1){singEnd(i,x,y,ate);return true;}
  if(AIRM){const a=x>>2,b=y>>2,to=-Math.min(.95,left/110);for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const p=a+u,q=b+v;if(p<0||q<0||p>=PW||q>=PH2)continue;const c=q*PW+p;if(!BLK[c]&&AP[c]>to)AP[c]+=.1*(to-AP[c]);}}
  for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const n=b*W+a,t=T[n];if(!t||unmoved(t)||R()>1/3)continue;
    if(t===SING&&L[n]%1024>10){const o=L[n]%1024;if(left+o>255)continue;left+=o;ate+=L[n]/1024|0;}else if(left+3>255){if(t!==SING&&R()<.001){put(n,SING,K[n]);L[n]=60+(R()*50|0);}continue;}else{left+=3;ate++;}
    K[i]=Math.min(15000,K[i]+K[n]);T[n]=0;F[n]=0;L[n]=0;A[n]=0;C[n]=0;wake(n);}
  L[i]=left+1024*Math.min(16000,ate);});
function singEnd(i,x,y,ate){const k=Math.min(7500,K[i]);T[i]=0;L[i]=0;const c=CI[i];if(AIRM)for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const p=(x>>2)+u,q=(y>>2)+v;if(p>=0&&q>=0&&p<PW&&q<PH2&&!BLK[q*PW+p])AP[q*PW+p]=Math.min(240,AP[q*PW+p]+ate);}
  const n=Math.min(700,ate>255?700:Math.ceil((ate/8)**2*Math.PI));for(let z=0;z<n;z++)launch(x,y,[11,0,4][R()*3|0]);const r=Math.min(6,Math.sqrt(ate)/3|0);for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(a*a+b*b<=r*r&&x+a>=0&&y+b>=0&&x+a<W&&y+b<Hh){const j=(y+b)*W+x+a;if(!T[j]){put(j,PLAS,Math.max(4000,k));wake(j);}}
  if(ate>5){heard('boom',x,y,Math.min(24,3+Math.sqrt(ate)),0);rings.push({x,y,r:6+r*3,l:1});flash=Math.min(1,flash+ate/600);shake=Math.min(9,shake+r/2);}}

// Gravity bomb: sticks to the first thing it touches, pulls for 40 ticks, then pushes four times as hard for 20. How heavy it is at each moment is worked out in massUp, from L
spec('GBMB',(i,x,y)=>{if(!L[i]){for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const t=T[b*W+a];if(!t||t===GBMB||t===CLON||t===BCLN||thinAt(b*W+a))continue;L[i]=60;F[i]=1;VX[i]=VY[i]=0;heavies=true;break;}if(!L[i])return;}
  wake(i);heavies=true;if(L[i]===20)heard('boom',x,y,3,1);if(--L[i]<=1){T[i]=0;F[i]=0;L[i]=0;}return true;});

/* Cold flame takes heat out of what it touches, and that is what puts it out. Anti-air burns with it. */
const coldLit=i=>{put(i,COLDF,2);L[i]=50+R()*150;if(AIRM&&!BLK[CI[i]])AP[CI[i]]=Math.max(-.9,AP[CI[i]]-.15);};
spec('COLDF',(i,x,y)=>{if(!L[i]){L[i]=50+R()*150;K[i]=2;}wake(i);if(--L[i]<=1){T[i]=0;L[i]=0;return true;}for(let q=0;q<2;q++){const n=nb(x,y);if(n<0||T[n]===COLDF||unmoved(T[n]))continue;if(T[n]===FIRE){T[n]=0;L[n]=0;}if(T[n]===ANAR&&R()<.25){coldLit(n);continue;}const m=(K[n]-K[i])*.12;if(m>0){K[n]-=m;K[i]+=m*(T[n]?.3:.03);warm(n);wake(n);}}});

// Anti-air falls the wrong way: up, and against the wind
const opens=j=>!T[j]||!F[j]&&!FIX[T[j]]&&T[j]!==ANAR&&stateOf(T[j],K[j],j)!==1;
spec('ANAR',(i,x,y)=>{if(F[i])return;let gx=0,gy=-grav*.09;if(pullOn){feltAt(i,x,y);gx-=fldX;gy-=fldY;}const c=CI[i];let u=VX[i]*.98+gx-(AIRM?AU[c]*.1:0),v=VY[i]*.98+gy-(AIRM?AV[c]*.1:0);u=Math.max(-5,Math.min(5,u));v=Math.max(-5,Math.min(5,v));
  const n=Math.ceil(Math.max(abs(u),abs(v)));let j=i,a=x,b=y,stop=false;for(let q=1;q<=n;q++){const p=Math.round(x+u*q/n+(R()-.5)*.2),r=Math.round(y+v*q/n+(R()-.5)*.2);if(p===a&&r===b)continue;if(p<0||r<0||p>=W||r>=Hh||!opens(r*W+p)){stop=true;break;}a=p;b=r;}
  if(stop){u*=.4;v*=-.05;if(a===x&&b===y){const s=abs(gy)>=abs(gx)?sgn(gy):0,o=R()<.5?-1:1;for(const e of [o,-o]){const p=x+(s?e:sgn(gx)),r=y+(s||e);if(p<0||r<0||p>=W||r>=Hh)continue;if(opens(r*W+p)&&opens(s?y*W+p:r*W+x)){a=p;b=r;break;}}}}
  VX[i]=u;VY[i]=v;j=b*W+a;if(j!==i){swap(i,j);wake(j);}else if(abs(gy)+abs(gx)>.01&&abs(v)>.02&&!stop)wake(i);return true;});

/* Freeze powder turns the water it touches into freeze water, that spreads through the rest, and what it freezes to keeps getting colder on its own. */
spec('FRZZ',(i,x,y)=>{if(K[i]>273){put(i,FRZW,K[i]);L[i]=100;return true;}for(let q=0;q<2;q++){const n=nb(x,y);if(n>=0&&T[n]===WATER&&R()<.2){if(stateOf(WATER,K[n],n)===2){put(n,FRZW,K[n]);L[n]=100;}T[i]=0;L[i]=0;return true;}}});
spec('FRZW',(i,x,y)=>{wake(i);const n=nb(x,y);if(n>=0&&T[n]===WATER&&R()<.5&&stateOf(WATER,K[n],n)===2){put(n,FRZW,K[n]);L[n]=100;}
  if(L[i]>0)L[i]--;if(K[i]<53||!L[i]&&R()<1/192||R()<(100-L[i])/50000){const k=Math.max(1,K[i]-200);put(i,FRZI,k);F[i]=1;return true;}});
spec('FRZI',i=>{if(K[i]>252){const k=K[i];put(i,FRZW,k);F[i]=0;L[i]=100;return true;}if(K[i]>2){K[i]-=1;wake(i);warm(i);}});

// Bizarre matter melts when it gets cold and freezes when it gets hot
const oddTo=(i,t)=>{put(i,t,K[i]);F[i]=t===BIZRS?1:0;wake(i);return true;};
spec('BIZR',i=>K[i]>400?oddTo(i,BIZRS):K[i]<100?oddTo(i,BIZRG):false);spec('BIZRS',i=>K[i]<395?oddTo(i,BIZR):false);spec('BIZRG',i=>K[i]>105?oddTo(i,BIZR):false);

// Glow liquid: red for heat, green for pressure, blue for movement, two or three bits each in A
spec('GLOWL',(i,x,y)=>{const n=nb(x,y);if(n>=0&&T[n]===WATER&&R()<.0025){put(n,I.DWAT,K[n]);T[i]=0;return true;}const c=CI[i],q=(v,m)=>Math.max(0,Math.min(m,v*m|0)),p=Math.max(0,(AIRM?AP[c]+(regions?RP[c]:0):0)*.45+(PT[c]-1)*.02);
  A[i]=1+Math.min(254,q((K[i]-300)/140,7)<<5|q(p,7)<<2|q((abs(VX[i])+abs(VY[i]))*.55,3));});

// Isotope Z falls apart into light: when light runs through it, or when the air is thin
const zLight=(i,x,y)=>{T[i]=0;L[i]=0;F[i]=0;wake(i);launch(x,y,11);};
spec('ISOZ',(i,x,y)=>{const p=PT[CI[i]];if(p<.7){wake(i);if(R()<.004*(1-p)){zLight(i,x,y);return true;}}});

/* Ray emitters: a pulse from a wire makes one fire away from that wire. L is the kind, plus eight times the material it makes. */
const RKIND=['Light','Erase','Make','Copy'],raySet={k:0,m:WATER};
spec('RAYE',(i,x,y)=>{let hit=false;for(let d=0;d<4;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const n=b*W+a;if(CD[T[n]]){hit=true;if(C[n]===3)rayGo(i,x,y,-DX[d],-DY[d]);}}
  if(!hit)for(let v=-1;v<2;v+=2)for(let u=-1;u<2;u+=2){const a=x+u,b=y+v;if(a<0||b<0||a>=W||b>=Hh)continue;const n=b*W+a;if(CD[T[n]]&&C[n]===3)rayGo(i,x,y,-u,-v);}return true;});
function rayGo(i,x,y,dx,dy){const kind=(L[i]|0)%8,m=L[i]/8|0;let a=x,b=y,n=0;const on=()=>{a+=dx;b+=dy;return a>=0&&b>=0&&a<W&&b<Hh;};let ok=on();while(ok&&T[b*W+a]===RAYE)ok=on();if(!ok)return;const x0=a,y0=b;
  if(kind===0){const way=dx&&dy?3:dx?1:2;for(;ok;ok=on()){const j=b*W+a,t=T[j];if(!t){put(j,RAYP,K[j]);L[j]=30;A[j]=way;wake(j);continue;}
      if(t===RAYP){if(A[j]===9)L[j]=1020;else if(A[j]===way)L[j]=30;else{A[j]=9;L[j]=1020;break;}wake(j);continue;}
      if(t===RAYE||t===FILT||PH[t]===3)continue;if(CD[t]&&!C[j]&&(t===WIRE||!FED[t]||feed(i,j)))C[j]=4;break;}return;}
  if(kind===1){for(;ok&&n<255;ok=on()){const j=b*W+a,t=T[j];if(!t)continue;if(t===RAYE)continue;if(unmoved(t))break;T[j]=0;F[j]=0;L[j]=0;A[j]=0;C[j]=0;wake(j);n++;}}
  else if(kind===2){let t=m;if(!t){for(let d=0;d<8&&!t;d++){const p=x+DX[d],q=y+DY[d],j=q*W+p;if(p>=0&&q>=0&&p<W&&q<Hh&&copies(T[j])&&!CD[T[j]]&&T[j]!==RAYE)t=T[j];}if(!t)return;}for(;ok&&n<255;ok=on()){const j=b*W+a;if(T[j]){if(T[j]===RAYE)continue;break;}put(j,t,pourK(t));wake(j);n++;}}
  else{const run=[];for(;ok&&T[b*W+a]&&run.length<255;ok=on())run.push(b*W+a);for(const s of run){if(!ok)break;const j=b*W+a,t=T[s];if(!T[j]&&copies(t)&&!unmoved(t)){put(j,t,K[s]);L[j]=L[s];A[j]=A[s];F[j]=F[s]===1?1:0;wake(j);n++;}ok=on();}}
  if(n)bolts.push({p:[[x0,y0],[a-dx,b-dy]],l:.5,w:.35});}
spec('RAYP',i=>{wake(i);if(--L[i]<=0){T[i]=0;L[i]=0;A[i]=0;}return true;});

/* Smart snake: only the head thinks. It looks as far ahead as it is long, takes the way with the most room, turns at random now and then, and grows by one every hundred steps. L: ticks left, plus 1024 times the length. A: 1 for the head, 2 and 4 the way it goes, the rest its color. */
const TXQ=[-1,0,1,0],TY=[0,-1,0,1];
const snakeOk=(x,y,len)=>{if(x<1||y<1||x>=W-1||y>=Hh-1)return false;const j=y*W+x;return !T[j]||T[j]===TRON&&!(A[j]&1)&&L[j]%1024<len;};
function snakeSee(x,y,d,len){let n=0,a=x,b=y;for(let k=1;k<=len;k++){a+=TXQ[d];b+=TY[d];if(!snakeOk(a,b,k-1))break;n++;for(const s of [-1,1])for(let j=1;j<=len-k;j++){if(!snakeOk(a+s*TY[d],b+s*TXQ[d],j)&&j===1||!snakeOk(a+s*j*TY[d],b+s*j*TXQ[d],j+k-1))break;if(j===len-k)return len+1;n++;}}return n;}
spec('TRON',(i,x,y)=>{wake(i);if(!L[i]){L[i]=5+4*1024;A[i]=1|(R()*4|0)<<1|(R()*32|0)<<3;F[i]=1;}let life=L[i]%1024,len=L[i]/1024|0;
  if(!(A[i]&1)){if(--life<=0){T[i]=0;F[i]=0;L[i]=0;A[i]=0;}else L[i]=life+len*1024;return true;}
  const was=A[i]>>1&3,r=R()*340|0;let d=was;if(r===1||r===3)d=(d+r)%4;let best=snakeSee(x,y,d,len);if(best<len){const s=d!==was?was:(d+(R()<.5?1:3))%4,e=(s+2)%4;for(const o of [s,e]){const v=snakeSee(x,y,o,len);if(v>best){best=v;d=o;}}}
  const p=x+TXQ[d],q=y+TY[d],j=q*W+p;if(p>=0&&q>=0&&p<W&&q<Hh&&!T[j]){if(life>=100){len=Math.min(400,len+1);life=5;}put(j,TRON,K[i]);F[j]=1;L[j]=life+1+len*1024;A[j]=1|d<<1|A[i]&248;S[j]=stamp;wake(j);}
  else if(len>8)shoot(x,y,3,1);
  A[i]&=248;L[i]=len+len*1024;return true;});

const HUE=h=>{const f=n=>{const k=(n+h*12)%12;return 255*(.5-.5*Math.max(-1,Math.min(k-3,9-k,1)));};return[f(0),f(8),f(4)];};
const oddCol=(t,a)=>t===EXOT?(a===1?[120,255,170]:a===2?[190,220,255]:[36,123,254]):t===RAYP?(a===9?[255,255,255]:[255,225,120]):t===TRON?HUE((a>>3)/32).map(v=>a&1?v*.5+127:v*.8+20):a?[(a-1>>5)*27+50,((a-1>>2)&7)*27+60,((a-1)&3)*60+75]:[68,84,100];
const oddName=i=>{const t=T[i],a=A[i];return t===EXOT?`Exotic matter${a===1?', takes the shape of what it touches':a===2?', cooling to cold flame':L[i]>60?`, ${Math.min(100,L[i]/60|0)}% of the way to warp`:''}`:t===TRON?`Smart snake, ${L[i]/1024|0} long`:t===RAYP?'Ray point':'Glow liquid';};
const rayName=l=>{const k=(l|0)%8,m=l/8|0;return `Ray emitter, ${k===2&&M[m]?'makes '+M[m].name.toLowerCase():['light','erases','makes what touches it','copies what is in front of it'][k]}`;};
