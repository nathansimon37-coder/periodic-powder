/* ---------- what a nuclear blast does further out ----------
   The fireball itself is in step(). Around it three things follow, each losing force with distance and stopped by what stands in the way:
   light that heats, chars and melts whatever it can see (that is the glow of the hot gas itself, see radiate), ground dug out and thrown, and a shock wave that travels outwards and loads all it meets. */
let fronts=[];
const SCORCH=new Uint8Array(N);for(const k of ['STONE','CONC','CSTN','STEEL','STAIN','WOOD','GLASS','SAND','SOIL','LIME','PLANT'])if(I[k])SCORCH[I[k]]=1;
const soot2=(j,p)=>{if(SCORCH[T[j]]&&!A[j]&&R()<p)A[j]=6;}; // a coat of carbon: it shows, moves along with the grain and is saved with it
// how much pressure it takes to break a material, on the scale of the wave below; hot metal gives way sooner
const holdsTo=(t,k)=>t===I.GLASS?.3:t===I.PLANT?.35:t===I.WOOD?.65:HARD[t]?1e9:Math.max(.5,Math.min(9,(METALLIC[t]?STR[t][1]/3600:1.15)*strength(t,k,1)/STR[t][1]));
const emberCopy=l=>l.map(e=>({...e,more:e.more&&e.more.slice()}));
let embers=[]; // grains on their way through the air, too fast to be moved cell by cell
// they fall, lose speed and heat to the air on the way, and where they land they are ordinary grains again that heat, melt or light what they touch
const land=(j,t,e)=>{put(j,t,e.k);if(t===e.t){if(e.a)A[j]=e.a;if(e.w)L[j]=e.w;}F[j]=0;VX[j]=clampV(e.vx*-.15);VY[j]=clampV(e.vy*-.1);warm(j);wake(j);};
function setDown(e,i){const all=[e.t,...(e.more||[])],solid=(a,b)=>{const j=b*W+a;return F[j]&&T[j]&&!mpMine(j);};let x=i%W,y=i/W|0,n=0;if(solid(x,y)){const v=Math.hypot(e.vx,e.vy)||1;for(let q=1;q<9;q++){const a=Math.round(x-e.vx/v*q),b=Math.round(y-e.vy/v*q);if(a<0||b<0||a>=W||b>=Hh)break;if(!solid(a,b)){x=a;y=b;break;}}}
  // where it can get to from there, not what lies behind a wall. Shut in for good, it takes what there is
  const clear=(a,b,r)=>{if(e.l<-200)return true;for(let q=1;q<r;q++)if(solid(Math.round(x+(a-x)*q/r),Math.round(y+(b-y)*q/r)))return false;return true;};
  for(let r=0;r<26&&n<all.length;r++)for(let q=0;q<Math.max(1,r*6)&&n<all.length;q++){const s=q/Math.max(1,r*6)*6.283,a=Math.round(x+Math.cos(s)*r),b=Math.round(y-Math.sin(s)*r);if(a>=0&&b>=0&&a<W&&b<Hh&&!T[b*W+a]&&clear(a,b,r))land(b*W+a,all[n++],e);}
  if(n>=all.length)return true;e.t=all[n];e.more=all.slice(n+1);return false;}
function flyEmbers(){for(const e of embers){if(--e.l<0&&setDown(e,Math.max(0,Math.min(NC-1,Math.max(0,Math.min(Hh-1,e.y|0))*W+Math.max(0,Math.min(W-1,e.x|0)))))){e.off=1;continue;}e.vy+=G*grav*.8;if(AIRM){e.vx*=.992;e.vy*=.992;e.k+=(airK()-e.k)*.0022;}if(e.y>=0&&e.y<Hh&&e.x>=0&&e.x<W){const j=(e.y|0)*W+(e.x|0),t=T[j];if((!t||t===FIRE)&&K[j]>e.k+300){const c=capAt(e.t,e.k,CI[j])*(1+(e.more?e.more.length:0)),g=t?capAt(t,K[j],CI[j]):.25,q=.5*(K[j]-e.k)*g*c/(g+c);/* fire and hot gas heat what flies through them, and cool by as much */e.k+=q/c;K[j]-=q/g;warm(j);}}if(CHARS[e.t]&&e.k>1500)e.t=R()<.26?I.C:SMOK;const n=Math.ceil(Math.max(abs(e.vx),abs(e.vy),1));let last=-1;
    for(let q=0;q<n;q++){e.x+=e.vx/n;e.y+=e.vy/n;const X=e.x|0,Y=e.y|0;if(X<0||X>=W||Y>=Hh||Y<-400){if(Y>=-400&&beyond(X,Math.max(0,Y))){e.off=1;break;}/* a closed side turns it back, an open one lets it go */if(X<0||X>=W){e.x=X<0?.5:W-.5;e.vx*=-.4;}if(Y>=Hh){e.y=Hh-.5;e.vy=-abs(e.vy)*.3;}if(Y<-400){e.y=-400;e.vy=Math.max(0,e.vy);}continue;}if(Y<0)continue;const j=Y*W+X,t=T[j];if(!t||PH[t]===3||!F[j]&&stateOf(t,K[j],j)===3){if(!t)last=j;e.in=0;continue;}if(!F[j]&&!HARD[t]&&(e.l>880||(e.in=(e.in||0)+1)<4))continue; /* at first everything around it is on the move with it */ /* it passes through a spray of loose grains, and lands on ground */
      if(HARD[t]){if(t===VIB)L[j]=Math.min(3000,L[j]+4);}else{K[j]+=(e.k-K[j])*.35;warm(j);wake(j);if(F[j]===2){const b=bod.get(B[j]);if(b){b.vx+=e.vx*DN[e.t]*.5/b.m;b.vy+=e.vy*DN[e.t]*.5/b.m;b.still=0;}}}
      if(setDown(e,last<0||T[last]?j:last))e.off=1;else{e.vy=-1.5-R()*2;e.vx*=.5;if(T[X])for(let d=1;d<W;d++){const l=X-d>=0&&!T[X-d],r=X+d<W&&!T[X+d];if(l||r){e.vx=(l&&r?R()<.5:l)?-2:2;break;}}/* a heap up to the top of the world: it slides off to the side that is lower */}/* no room here yet: it stays in the churn */break;}
    if(!e.off&&folk.length)for(const o of folk){const [a,b]=bodyOf(o);if(abs(a-e.x)<1.6&&abs(b-e.y)<4){const hit=Math.hypot(e.vx-(o.vx||0),e.vy-(o.vy||0));if(hit>1.3)hurt(o,(hit-1.2)*DN[e.t]*1.5,'flying debris');if(e.k<900){e.off=1;break;}hurt(o,3,'burns');if(env.ox&&AIRM)o.burn=Math.max(o.burn,60);e.off=1;break;}}}
  embers=embers.filter(e=>!e.off);}
function drawEmbers(c,z){const f=mpPart();for(const p of embers){const e=f?{...p,x:p.x+p.vx*f,y:p.y+p.vy*f}:p;const q=e.k<800?colOf(e.t,e.a||0):HOTC[Math.min(127,Math.max(12,e.k/60|0))],s=Math.max(1,z);c.strokeStyle=`rgba(${q[0]|0},${q[1]|0},${q[2]|0},.35)`;c.lineWidth=s;c.beginPath();const tr=e.k<800?.5:2.2;c.moveTo((e.x-e.vx*tr)*z,(e.y-e.vy*tr)*z);c.lineTo(e.x*z,e.y*z);c.stroke();c.fillStyle=`rgb(${q[0]|0},${q[1]|0},${q[2]|0})`;c.fillRect((e.x-.5)*z,(e.y-.5)*z,s,s);}}
const shockRays=r=>Math.min(2200,Math.ceil(r*5*6.283/1.5));
function shockOut(x,y,r){const n=shockRays(r);fronts.push({x:x+.5,y:y+.5,r,d:r*.8,n,e:new Float32Array(n).fill(1),gone:new Uint8Array(n),gr:new Uint8Array(n),hit:new Set(),left:0,part:0,rays:[]});if(fronts.length>4)fronts.shift();}
const waveAt=(r,d)=>26*Math.pow(r/Math.max(d,r*.7),1.45);
/* A shock squeezes the air in one blow, and that costs more than the air gives back when it spreads out again: what is left over stays in it as heat. Both halves are the textbook ones:
   the jump of a shock of P atmospheres packs the air (6P + 1) / (P + 6) times as dense, and from there it widens without losing heat until its pressure is back to normal */
const leftWarm=p=>{const P=1+p;return Math.pow(P,1/1.4)*(P+6)/(6*P+1)-1;};
function warmAir(w,d0,d1){if(!AIRM||!TF||TF.length!==AP.length)return;const x0=Math.max(0,(w.x-d1)/4|0),x1=Math.min(PW-1,(w.x+d1)/4|0),y0=Math.max(0,(w.y-d1)/4|0),y1=Math.min(PH2-1,(w.y+d1)/4|0);let a0=1e9,b0=1e9,a1=-1,b1=-1;
  for(let b=y0;b<=y1;b++)for(let a=x0,c=b*PW+x0;a<=x1;a++,c++){const X=a*4+2-w.x,Y=b*4+2-w.y,q=Math.sqrt(X*X+Y*Y);if(q<d0||q>=d1||BLK[c])continue;const e=w.e[((Math.atan2(Y,X)+6.2832)/6.283*w.n|0)%w.n];if(e<.03)continue;const y=b*4,up=leftWarm(waveAt(w.r,q)*e)*AMB[Math.min(Hh-1,y+2)];if(up<.5)continue;
    TF[c]+=up;if(a<a0)a0=a;if(a>a1)a1=a;if(b<b0)b0=b;if(b>b1)b1=b;for(let v=y;v<y+4&&v<Hh;v++)for(let x=a*4,i=v*W+x;x<a*4+4&&x<W;x++,i++)if(!T[i]||PH[T[i]]===3)K[i]+=up;warm(y*W+a*4);}
  if(a1>=0){fbox=fbox?[Math.min(fbox[0],a0),Math.min(fbox[1],b0),Math.max(fbox[2],a1+1),Math.max(fbox[3],b1+1)]:[a0,b0,a1+1,b1+1];flowing=true;}}
// a strong shock outruns sound, by the root of 1 + 6/7 of its pressure in atmospheres, and slows down to it as it weakens; sound covers 81 squares a step
function shockOn(dt){for(const w of fronts)for(w.left+=dt;w.left>0&&w.d<w.r*8;w.left-=11/(81*Math.sqrt(1+waveAt(w.r,w.d)*6/7))){const d0=w.d,d1=w.d+11;w.d=d1;if(w.rays.length)rideOn(w);if(w.push){const o=w.push<d0?-1:d0;/* the push of the air comes with it */for(let c=0;c<AP.length;c++){const q=Math.hypot(c%PW*4+2-w.x,(c/PW|0)*4+2-w.y);if(q<d1&&q>=o&&q<w.r*2.6)AP[c]+=60*Math.exp(-q*q/w.r/w.r);}w.push=d0<w.r*2.6?1e9:0;}warmAir(w,d0,d1);for(let q=0;q<w.n;q++){let e=w.e[q];if(w.gone[q]||e<.03)continue;const a=q/w.n*6.283,u=Math.cos(a),v=Math.sin(a);
      for(let d=d0;d<d1&&e>.03;d++){const X=w.x+u*d|0,Y=w.y+v*d|0;if(X<0||X>=W||Y>=Hh){e=0;w.gone[q]=1;break;}if(Y<0)continue;const j=Y*W+X,t=T[j],p=waveAt(w.r,d)*e;if((X&3)===1&&(Y&3)===1&&(!t||PH[t]===3)){const c=CI[j];if(!BLK[c])AP[c]=Math.max(AP[c],Math.min(16,p*2.4));}
        if(!t)continue;if(t===VIB){L[j]=Math.min(3000,L[j]+p*40);e=0;break;}if(t===FSHD){e=0;break;}wake(j);
        if(PH[t]===3||stateOf(t,K[j],j)===3){VX[j]=clampV(VX[j]+u*p*.3);VY[j]=clampV(VY[j]+v*p*.3);continue;}
        if(!F[j]){const f=p*2.2/(1+Math.min(12,DN[t]));if(WET[j]){VX[j]=clampV(VX[j]+u*f);VY[j]=clampV(VY[j]+v*f);e*=.8;continue;}VX[j]=clampV(VX[j]+u*f);VY[j]=clampV(VY[j]+v*f-R()*f*.6);e*=stateOf(t,K[j],j)===2?.8:.95;continue;}
        const ov=p/holdsTo(t,K[j]);
        if(F[j]===2){const b=bod.get(B[j]);if(b){const f=p*1.5,rx=X-b.x,ry=Y-b.y;b.vx+=Math.max(-.12,Math.min(.12,u*f/b.m));b.vy+=Math.max(-.12,Math.min(.12,v*f*.5/b.m));b.om+=(rx*v*.5-ry*u)*f/b.I;b.still=0;}}
        if(ov>1&&R()<Math.min(.85,(ov-1)*.45+.06)){if(F[j]===1&&!METALLIC[t]&&t!==I.GLASS)e*=.90;/* breaking rock takes force out of the wave */F[j]=0;const f=Math.min(4,p*.55);VX[j]=clampV(u*f*(.6+R()*.8));VY[j]=clampV(v*f-R()*f*.5);}
        if(F[j]===1&&++w.gr[q]>9)w.gone[q]=1;e*=F[j]===1?.6:t===I.GLASS?.995:.978;}
      w.e[q]=e;}
    // a wave bends round what stands in its way: a shadow behind a building fills up again from the sides
    {const h=14,n=w.n,o=w.e.slice();let s=0,c=0;const add=(q,k)=>{q=(q+n)%n;if(!w.gone[q]){s+=o[q]*k;c+=k;}};for(let q=-h;q<=h;q++)add(q,1);for(let q=0;q<n;q++){if(!w.gone[q]&&c>0&&s/c>o[q])w.e[q]=o[q]+(s/c-o[q])*.4;add(q+h+1,1);add(q-h,-1);}}
    for(const o of folk){if(w.hit.has(o.id))continue;const [a,b]=bodyOf(o),d=Math.hypot(a-w.x,b-w.y);if(d>w.d)continue;w.hit.add(o.id);const q=((Math.atan2(b-w.y,a-w.x)+6.2832)/6.283*w.n|0)%w.n;let e=0;for(let z=-3;z<=3;z++)e=Math.max(e,w.e[(q+z+w.n)%w.n]);const p=waveAt(w.r,d)*e;if(p>.25){hurt(o,p*42-8,w.by?'by '+w.by:'the shock wave');goLimp(o,(a-w.x)/d*Math.min(4,p*1.6),-Math.min(2,p*.5));}}}
  fronts=fronts.filter(w=>w.d<w.r*8&&(w.rays.length||w.e.some(e=>e>.03)));}

/* The neutrons and gamma rays of the bomb go out with its shock wave, the last of them a little behind it. A real bomb's are faster still, but at this scale both cross the picture within a few steps.
   Each goes through what it meets, is stopped, splits an atom, or is slowed down and wanders on like any other */
function rideOn(w){const l=[];for(const p of w.rays){const v=Math.hypot(p.vx,p.vy)||1,u=p.vx/v*1.6,s=p.vy/v*1.6,x0=p.x,y0=p.y;let live=true;p.vx=u;p.vy=s;while(p.s<w.d-p.lag){p.s+=1.6;p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.y<0||p.x>=W||p.y>=Hh||!meetOne(p,true)){live=false;break;}if(p.th){p.l=160;parts.push(p);live=false;break;}}
    for(const o of folk){const [a,b]=bodyOf(o),dx=p.x-x0,dy=p.y-y0,m=dx*dx+dy*dy,f=m?Math.max(0,Math.min(1,((a-x0)*dx+(b-y0)*dy)/m)):0;if(abs(x0+dx*f-a)<2.5&&abs(y0+dy*f-b)<4.5)o.dose+=p.k===0?7:2;}
    if(live)l.push(p);}w.rays=l;}
function raysOut(w,x,y,r){for(let q=0;q<700;q++){const a=R()*6.283;w.rays.push({x:x+.5,y:y+.5,vx:Math.cos(a),vy:Math.sin(a),k:q%7<3?0:1,l:9,s:0,lag:R()*r*.2});}
  for(let q=0;q<100;q++){const a=R()*6.283,n=parts.length;launch(x,y,4,a);if(parts.length>n){const p=parts[n],v=4+R()*5;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;p.l=4+R()*3;}}} // electrons get a few metres through air
// a part of a step, for what is too fast to be seen a whole step at a time
function fastPart(f){const z=blastOn;if(z){const d=f-z.part;if(f>=1||d>.04){z.part=f>=1?0:f;blowOn(d);}}if(fronts.length){const w=fronts[0],d=f-fastPart.at;if(f>=1||d>.01){fastPart.at=f>=1?0:f;shockOn(d);}}else fastPart.at=0;}fastPart.at=0;
