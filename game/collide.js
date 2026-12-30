/* ---------- particle physics: fusion, heavy hydrogen, pads, beams that hit something hard ---------- */
const {DEUT,TRIT,DWAT,ACEL,DCEL,PSRC}=I,PAD=new Uint8Array(N);PAD[ACEL]=1;PAD[DCEL]=2;PAD[PSRC]=3;for(const t of [ACEL,DCEL,PSRC]){CD[t]=PART[t]=WP[t]=FED[t]=1;CO[t]=.3;}
RD[TRIT]=2e-5;CO[I.GCOR]=CO[I.REPU]=0; // made up, so it may as well not soak up the heat of the star around it
/* Fusion. Two nuclei push each other away, so they only touch when both are very fast, which means very hot, and they only meet when they are packed together. The first is the steep curve below, the second comes out of the
   grains themselves: a grain can only fuse with one that lies right beside it, so plasma that spreads out goes out. It starts here near 11,500 degrees where the real thing takes 15 million and more, so that a star can be lit without wrecking the rest of the game. One fusion gives so much heat that a star of a few thousand grains burns for thousands of steps. */
const FUHOT=11500,FURATE=1.5e-4,FUGAIN=1e5;
const fuGo=k=>Math.exp(12*(1-Math.cbrt(FUHOT/k)));
// light cannot get out of the middle of a star, only its surface shines: each open side lets out a quarter of what a lone wisp of plasma loses
const glowOff=(i,x,y)=>{const a=A[i];if(a!==DEUT&&a!==TRIT&&a!==2)return .988;let o=0;for(let d=0;d<4;d++){const u=x+DX[d],v=y+DY[d];if(u<0||v<0||u>=W||v>=Hh)continue;const j=v*W+u,t=T[j];if(!t||t!==PLAS&&stateOf(t,K[j],j)===3)o++;}return .9998-.003*o;};
/* Twice as hot glows sixteen times as hard. The rates above are those at GLOW0. The stuff of stars follows the fourth power both ways, so a star that cools also shines less and one that heats up shines more; a wisp of anything else only does so above GLOW0, worked out over the whole step at once so that it cannot overshoot. This is what keeps a star or a fireball from heating without end */
const GLOW0=11500,glowDown=(k,a,g)=>a===DEUT||a===TRIT||a===2?k/Math.cbrt(1+3*(1-g)*(k/GLOW0)**3):k>GLOW0?k*g/Math.cbrt(1+3*(1-g)*((k*g/GLOW0)**3-1)):k*g;
let fused=0;
function fuseHot(i,x,y){const a=A[i];if(a!==DEUT&&a!==TRIT||K[i]<5000)return;const n=nb(x,y);if(n<0||T[n]!==PLAS)return;const b=A[n];if(b!==DEUT&&b!==TRIT||a===TRIT&&b===TRIT)return;
  const dt=a!==b,p=FURATE*(dt?80:1)*fuGo((K[i]+K[n])/2)*(1+Math.max(0,AP[CI[i]]+(regions?RP[CI[i]]:0))/20);if(R()<p)fuseAt(i,n,x,y,dt);}
// the products: helium and a neutron, or from two deuteriums half the time tritium and a proton
function fuseAt(i,n,x,y,dt){fused++;A[i]=2;A[n]=dt||R()<.5?2:TRIT;if(A[n]===TRIT)launch(x,y,6);else for(let q=dt?2:1;q--;){const c=parts.length;shoot(x,y,0,dt?3:2);if(parts.length>c)parts[c].fu=dt?6000:1500;}if(R()<.1)shoot(x,y,1);heatRound(x,y,FUGAIN);gasOut(i,.5);}
// the helium nucleus stops close by and leaves its energy there
function heatRound(x,y,e){const l=[];for(let b=Math.max(0,y-12);b<=Math.min(Hh-1,y+12);b++)for(let a=Math.max(0,x-12);a<=Math.min(W-1,x+12);a++){const j=b*W+a;if(T[j]&&(a-x)**2+(b-y)**2<=144&&!HARD[T[j]])l.push(j);}const c0=capAt(PLAS,12000,CI[y*W+x]);for(const j of l){K[j]=Math.min(KTOP,K[j]+e/l.length*Math.min(1,c0/capAt(T[j],K[j],CI[j])));wake(j);warm(j);}}
/* Pads. A charged particle beside one gains the same energy for every cell it travels, as in a real accelerator; what has no charge feels nothing. A grain or a piece that already moves past is made faster too, which is made up. With a wire on it, a pad works only while pulses come in. */
let padAt=-9;const padOn=i=>!(onWire(i)&&!A[i]);
const padBy=(x,y)=>{for(let r=1;r<3;r++)for(let d=0;d<4;d++){const a=x+DX[d]*r,b=y+DY[d]*r;if(a<0||b<0||a>=W||b>=Hh)continue;const j=b*W+a;if(PAD[T[j]]&&PAD[T[j]]<3&&padOn(j))return PAD[T[j]];}return 0;};
function boost(p,q,len){const w=padBy(p.x|0,p.y|0);if(!w)return;const e=p.e||1,f=Math.max(.05,Math.min(400,e+(w===1?.15:-.15)*len*Math.min(2,abs(q[0]))));if(w===2&&f<=.05){p.l=Math.min(p.l,1);}p.e=f;p.l=Math.max(1,Math.min(4000,p.l+q[3]*(f-e)));const v=Math.hypot(p.vx,p.vy)||1,z=Math.min(8,q[2]*Math.sqrt(f))/v;p.vx*=z;p.vy*=z;}
const pushed=new Map();
const pad=(i,x,y)=>{padAt=tick;wake(i);if(A[i])A[i]--;if(!padOn(i))return true;const up=T[i]===ACEL;for(let r=1;r<3;r++)for(let d=0;d<4;d++){const a=x+DX[d]*r,b=y+DY[d]*r;if(a<0||b<0||a>=W||b>=Hh)continue;const j=b*W+a;if(!T[j]||F[j]===1||FIX[T[j]])continue;
    if(F[j]===2){const o=bod.get(B[j]);if(!o||pushed.get(o)===tick)continue;pushed.set(o,tick);const v=Math.hypot(o.vx,o.vy);if(v>.1&&(!up||v<VTOP*.9)){const f=up?1.12:.85;o.vx*=f;o.vy*=f;o.still=0;}continue;}
    const v=Math.hypot(VX[j],VY[j]);if(v>.12&&(!up||v<7)){const f=up?1.15:.8;VX[j]*=f;VY[j]*=f;wake(j);}}if(pushed.size>200)pushed.clear();return true;};
spec('PSRC',(i,x,y)=>{wake(i);if(A[i])A[i]--;if(!padOn(i)||R()>.05)return true;const d=R()*4|0,a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)return true;const j=b*W+a;if(!T[j]||stateOf(T[j],K[j],j)===3)launch(a,b,6,Math.atan2(DY[d],DX[d])+(R()-.5)*.006);return true;});
spec('ACEL',pad);spec('DCEL',pad);
// fast charged particles that meet head on: their energy turns into new particles, the more the heavier
function collide(){const fast=parts.filter(p=>p.e>=4&&p.k>3&&p.k<10&&p.l>1);if(fast.length<2)return;const at=new Map(),gone=new Set();
  for(const p of fast){const X=p.x>>4,Y=p.y>>4;let hit=null;for(let b=-1;b<2&&!hit;b++)for(let a=-1;a<2&&!hit;a++)for(const q of at.get((Y+b)*PW+X+a)||[]){if(gone.has(q))continue;const u=p.vx-q.vx,v=p.vy-q.vy,w=u*u+v*v;if(p.vx*q.vx+p.vy*q.vy>-.5*Math.hypot(p.vx,p.vy)*Math.hypot(q.vx,q.vy))continue;
      /* how near they came to each other during this tick */const x=p.x-q.x,y=p.y-q.y,t=Math.max(0,Math.min(1,(x*u+y*v)/w));if(Math.hypot(x-u*t,y-v*t)<1.5){hit=q;break;}}
    if(hit){gone.add(p);gone.add(hit);spray((p.x+hit.x)/2,(p.y+hit.y)/2,p.e+hit.e);}else{const c=Y*PW+X;(at.get(c)||at.set(c,[]).get(c)).push(p);}}
  if(gone.size)parts=parts.filter(p=>!gone.has(p));}
let smashed=0;function spray(x,y,e){smashed++;if(e>=20)launch(x,y,13);const n=Math.min(14,3+e/4|0);for(let q=0;q<n;q++){const r=R();if(e>=14&&r<.2){launch(x,y,6);const c=parts.length;launch(x,y,8);if(parts.length>c)parts[c].one=1;}else if(r<.45)launch(x,y,9);else if(r<.7){launch(x,y,4);launch(x,y,5);}else launch(x,y,1);}}
// a fast nucleus that runs into heavy hydrogen can fuse with it; one that is far faster still knocks new particles out of whatever it hits, which is how antimatter is really made
function ramInto(p,i,x,y,t){if(!(p.e>1.8)||p.k!==6&&p.k!==7)return false;if(p.k===6&&(t===DEUT||t===TRIT||t===DWAT||t===PLAS&&(A[i]===DEUT||A[i]===TRIT))&&R()<Math.min(.3,.02*p.e)){fused++;if(t===PLAS)A[i]=2;else put(i,2,K[i]+3000);launch(x,y,1);heatRound(x,y,2e5);return true;}
  if(p.e>=8&&DN[t]>2&&R()<.25){spray(x,y,p.e);K[i]+=300;warm(i);return true;}return false;}
/* A cloner inside a star presses new plasma in, and what was there makes room outwards, one grain at the surface further for each that comes in */
function pressOut(i,n,t,k){const st=n-i,x=n%W,y=n/W|0,dx=abs(st)===1?st:0,dy=dx?0:sgn(st);let a=x,b=y,j=n,h=0;for(;;){if(h++>400||a<0||b<0||a>=W||b>=Hh)return;j=b*W+a;if(!T[j])break;if(T[j]!==PLAS)return;if(dx){a+=dx;if(R()<.6)b+=R()<.5?1:-1;}else{b+=dy;if(R()<.6)a+=R()<.5?1:-1;}}
  put(j,PLAS,K[n]);A[j]=A[n];wake(j);warm(j);put(n,t,k);wake(n);warm(n);}
