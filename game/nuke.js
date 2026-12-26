/* ---------- what a nuclear blast does further out ----------
   The fireball itself is in step(). Around it three things follow, each losing force with distance and stopped by what stands in the way:
   light that heats, chars and melts whatever it can see, ground dug out and thrown, and a shock wave that travels outwards and loads all it meets. */
let fronts=[];
const SCORCH=new Uint8Array(N);for(const k of ['STONE','CONC','CSTN','STEEL','STAIN','WOOD','GLASS','SAND','SOIL','LIME','PLANT'])if(I[k])SCORCH[I[k]]=1;
const soot2=(j,p)=>{if(SCORCH[T[j]]&&!A[j]&&R()<p)A[j]=6;}; // a coat of carbon: it shows, moves along with the grain and is saved with it
// how much pressure it takes to break a material, on the scale of the wave below; hot metal gives way sooner
const holdsTo=(t,k)=>t===I.GLASS?.3:t===I.PLANT?.35:t===I.WOOD?.65:HARD[t]?1e9:Math.max(.5,Math.min(9,(METAL[t]?STR[t][1]/3600:1.15)*strength(t,k,1)/STR[t][1]));
function scald(x,y,r){const n=Math.ceil(r*30);for(let q=0;q<n;q++){const a=q/n*6.283,u=Math.cos(a),v=Math.sin(a);let deep=0;for(let d=r*.5;d<r*8;d++){const X=x+u*d|0,Y=y+v*d|0;if(X<0||X>=W||Y>=Hh)break;if(Y<0)continue;const j=Y*W+X,t=T[j];if(!t||PH[t]===3||t===FIRE||stateOf(t,K[j],j)===3)continue;
      const h=Math.pow(2*r/Math.max(d,2*r),1.35),e=h*Math.exp(-deep*.4);if(HARD[t])break;warm(j);wake(j);
      if(t===WATER){if(d<r*.35)K[j]=3200;else K[j]+=1500*e;if(++deep<4)continue;break;}
      if(IG[t]&&!METAL[t]){if(h>.17&&R()<h*2.2){if(R()<h*.8){put(j,FIRE,2600);L[j]=20+R()*40;A[j]=t;}else K[j]=Math.max(K[j],IG[t]+250);}else K[j]+=900*e;soot2(j,h*4);if(++deep<8)continue;break;}
      K[j]=Math.max(K[j],Math.min(BL[t]>400?BL[t]-60:3000,K[j]+4300*e));soot2(j,h*3-deep*.12);if(t===I.GLASS){deep+=.3;continue;}if(++deep>=5)break;}}}
// the ground: rock near the burst turns to vapour, what lies around it is broken and thrown out, and the bed is left molten. Air in between costs reach, so a high burst digs nothing
let embers=[]; // grains on their way through the air, too fast to be moved cell by cell
function dig(x,y,r){const n=Math.ceil(r*14),out=[],gone=[];for(let q=0;q<n;q++){const a=q/n*6.283,u=Math.cos(a),v=Math.sin(a),e0=r*.95;let e=e0*(.93+R()*.14),bed=0;for(let d=1;d<r*2;d++){const X=x+u*d|0,Y=y+v*d|0;if(X<0||Y<0||X>=W||Y>=Hh)break;const j=Y*W+X,t=T[j];
      if(e<=0){if(!t||HARD[t]||bed++>4)break;K[j]=Math.max(K[j],2300-bed*260);soot2(j,1);warm(j);wake(j);continue;}
      if(!t||PH[t]===3||stateOf(t,K[j],j)===3||S[j]===-9){e-=1;continue;}if(HARD[t])break;e-=.8+DN[t]*.13;
      if(e>e0*.2){if(R()<.3)gone.push(t);put(j,0,3000);}else{if(F[j])F[j]=0;soot2(j,.7);if(R()<.3)out.push(j);}}}
  for(const j of out)if(T[j]&&!F[j])fling(j,x,r*1.5);
  // part of what was torn loose leaves as glowing drops of the very stuff it was: the closer to the burst, the hotter and the faster
  const max=Math.min(1400,r*9),keep=Math.min(1,max/Math.max(1,gone.length));for(const t of gone)if(R()<keep&&!IG[t]&&BL[t]>1000){const a=-Math.PI*R(),v=(1.5+R()*6.5)*Math.min(1.3,.5+r/160),d=r*.35*Math.sqrt(R());embers.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t,k:Math.min(BL[t]*.97,ML[t]*1.15+R()*2200),l:900});}
  // and it takes along rubble that the blast has just broken loose, heated by how near it was
  const R1=r*1.7,X0=Math.max(0,x-R1|0),X1=Math.min(W,x+R1),pick=[];for(let b=Math.max(0,y-R1|0);b<Math.min(Hh,y+R1);b++)for(let a=X0;a<X1;a++){const j=b*W+a,t=T[j];if(t&&!F[j]&&t!==FIRE&&!HARD[t]&&PH[t]!==3&&BL[t]>1000&&!IG[t]&&(b<1||!T[j-W]||!F[j-W])&&Math.hypot(a-x,b-y)<R1&&stateOf(t,K[j],j)!==3)pick.push(j);}
  const p=Math.min(.35,max/Math.max(1,pick.length));for(const j of pick)if(R()<p){const a=j%W,b=j/W|0,u=a-x,w=b-y,d=Math.hypot(u,w)||1,h=1-d/R1,v=(1.2+R()*3+h*4)*Math.min(1.3,.5+r/160),t=T[j];embers.push({x:a+.5,y:b+.5,vx:u/d*v,vy:-abs(w/d*v*.7)-R()*v*.6,t,k:Math.max(K[j],Math.min(BL[t]*.97,900+h*ML[t]*1.6*(.6+R()*.8))),l:900});put(j,0,K[j]);}}
// they fall, lose speed and heat to the air on the way, and where they land they are ordinary grains again that heat, melt or light what they touch
function flyEmbers(){for(const e of embers){if(--e.l<0){e.off=1;continue;}e.vy+=G*grav*.8;if(AIRM){e.vx*=.992;e.vy*=.992;e.k+=(airK()-e.k)*.0022;}const n=Math.ceil(Math.max(abs(e.vx),abs(e.vy),1));let last=-1;
    for(let q=0;q<n;q++){e.x+=e.vx/n;e.y+=e.vy/n;const X=e.x|0,Y=e.y|0;if(X<0||X>=W||Y>=Hh||Y<-400){e.off=1;break;}if(Y<0)continue;const j=Y*W+X,t=T[j];if(!t||PH[t]===3){if(!t)last=j;continue;}
      if(HARD[t]){if(t===VIB)L[j]=Math.min(3000,L[j]+4);}else{K[j]+=(e.k-K[j])*.35;warm(j);wake(j);if(F[j]===2){const b=bod.get(B[j]);if(b){b.vx+=e.vx*DN[e.t]*.5/b.m;b.vy+=e.vy*DN[e.t]*.5/b.m;b.still=0;}}}
      if(last<0||T[last])last=emptyNb(X,Y);if(last>=0){put(last,e.t,e.k);F[last]=0;VX[last]=clampV(e.vx*-.15);VY[last]=clampV(e.vy*-.1);warm(last);wake(last);}e.off=1;break;}
    if(!e.off&&folk.length)for(const o of folk){const [a,b]=bodyOf(o);if(abs(a-e.x)<1.6&&abs(b-e.y)<4){hurt(o,6,'burns');if(env.ox&&AIRM)o.burn=Math.max(o.burn,60);e.off=1;break;}}}
  embers=embers.filter(e=>!e.off);}
function drawEmbers(c,z){for(const e of embers){const q=HOTC[Math.min(127,Math.max(12,e.k/60|0))],s=Math.max(1,z);c.strokeStyle=`rgba(${q[0]|0},${q[1]|0},${q[2]|0},.35)`;c.lineWidth=s;c.beginPath();c.moveTo((e.x-e.vx*2.2)*z,(e.y-e.vy*2.2)*z);c.lineTo(e.x*z,e.y*z);c.stroke();c.fillStyle=`rgb(${q[0]|0},${q[1]|0},${q[2]|0})`;c.fillRect((e.x-.5)*z,(e.y-.5)*z,s,s);}}
function shockOut(x,y,r){const n=Math.min(2200,Math.ceil(r*5*6.283/1.5));fronts.push({x:x+.5,y:y+.5,r,d:r*.8,n,e:new Float32Array(n).fill(1),gone:new Uint8Array(n),gr:new Uint8Array(n),hit:new Set()});if(fronts.length>4)fronts.shift();}
const waveAt=(r,d)=>26*Math.pow(r/Math.max(d,r*.7),1.45);
function shockOn(){for(const w of fronts){const d0=w.d,d1=w.d+11;w.d=d1;for(let q=0;q<w.n;q++){let e=w.e[q];if(w.gone[q]||e<.03)continue;const a=q/w.n*6.283,u=Math.cos(a),v=Math.sin(a);
      for(let d=d0;d<d1&&e>.03;d++){const X=w.x+u*d|0,Y=w.y+v*d|0;if(X<0||X>=W||Y>=Hh){e=0;w.gone[q]=1;break;}if(Y<0)continue;const j=Y*W+X,t=T[j],p=waveAt(w.r,d)*e;if((X&3)===1&&(Y&3)===1&&(!t||PH[t]===3)){const c=CI[j];if(!BLK[c])AP[c]=Math.max(AP[c],Math.min(16,p*2.4));}
        if(!t)continue;if(t===VIB){L[j]=Math.min(3000,L[j]+p*40);e=0;break;}wake(j);
        if(PH[t]===3||stateOf(t,K[j],j)===3){VX[j]=clampV(VX[j]+u*p*.3);VY[j]=clampV(VY[j]+v*p*.3);continue;}
        if(!F[j]){const f=p*2.2/(1+Math.min(12,DN[t]));if(WET[j]&&R()>.12){lakePush(X,Y,u*f);e*=.8;continue;} /* a grain in a lake cannot fly off by itself: its share of the push goes into the flow of the whole lake */VX[j]=clampV(VX[j]+u*f);VY[j]=clampV(VY[j]+v*f-R()*f*.6);e*=stateOf(t,K[j],j)===2?.8:.95;continue;}
        const ov=p/holdsTo(t,K[j]);
        if(F[j]===2){const b=bod.get(B[j]);if(b){const f=p*1.5,rx=X-b.x,ry=Y-b.y;b.vx+=Math.max(-.12,Math.min(.12,u*f/b.m));b.vy+=Math.max(-.12,Math.min(.12,v*f*.5/b.m));b.om+=(rx*v*.5-ry*u)*f/b.I;b.still=0;}}
        if(ov>1&&R()<Math.min(.85,(ov-1)*.45+.06)){F[j]=0;const f=Math.min(4,p*.55);VX[j]=clampV(u*f*(.6+R()*.8));VY[j]=clampV(v*f-R()*f*.5);}
        if(F[j]===1&&++w.gr[q]>9)w.gone[q]=1;e*=F[j]===1?.6:t===I.GLASS?.995:.978;}
      w.e[q]=e;}
    // a wave bends round what stands in its way: a shadow behind a building fills up again from the sides
    {const h=14,n=w.n,o=w.e.slice();let s=0,c=0;const add=(q,k)=>{q=(q+n)%n;if(!w.gone[q]){s+=o[q]*k;c+=k;}};for(let q=-h;q<=h;q++)add(q,1);for(let q=0;q<n;q++){if(!w.gone[q]&&c>0&&s/c>o[q])w.e[q]=o[q]+(s/c-o[q])*.4;add(q+h+1,1);add(q-h,-1);}}
    for(const o of folk){if(w.hit.has(o.id))continue;const [a,b]=bodyOf(o),d=Math.hypot(a-w.x,b-w.y);if(d>w.d)continue;w.hit.add(o.id);const q=((Math.atan2(b-w.y,a-w.x)+6.2832)/6.283*w.n|0)%w.n;let e=0;for(let z=-3;z<=3;z++)e=Math.max(e,w.e[(q+z+w.n)%w.n]);const p=waveAt(w.r,d)*e;if(p>.25){hurt(o,p*42-8,w.by?'by '+w.by:'the shock wave');goLimp(o,(a-w.x)/d*Math.min(4,p*1.6),-Math.min(2,p*.5));}}}
  fronts=fronts.filter(w=>w.d<w.r*8&&w.e.some(e=>e>.03));}
