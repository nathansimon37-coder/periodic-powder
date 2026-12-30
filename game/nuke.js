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
const emberCopy=l=>l.map(e=>({...e,more:e.more&&e.more.slice()}));
let embers=[]; // grains on their way through the air, too fast to be moved cell by cell
function dig(x,y,r){let deep=0,top=y;for(let Y=y;Y>=0&&y-Y<r*2;Y--)for(const q of [-.15,0,.15]){const X=Math.round(x+q*r);if(X<0||X>=W)continue;const j=Y*W+X,t=T[j];if(t&&PH[t]!==3&&stateOf(t,K[j],j)===1){deep++;top=Math.min(top,Y);}}deep/=3; // how much ground lies on top of it
  const n=Math.ceil(r*14),out=[],gone=[],torn=new Set();for(let q=0;q<n;q++){const a=q/n*6.283,u=Math.cos(a),v=Math.sin(a),e0=r*.95;let e=e0*(.93+R()*.14),bed=0;for(let d=1;d<r*2;d++){const X=x+u*d|0,Y=y+v*d|0;if(X<0||Y<0||X>=W||Y>=Hh)break;const j=Y*W+X,t=T[j];
      if(e<=0){if(!t||HARD[t]||bed++>4)break;K[j]=Math.max(K[j],2300-bed*260);soot2(j,1);warm(j);wake(j);continue;}
      if(!t||PH[t]===3||stateOf(t,K[j],j)===3||torn.has(j)){e-=1;continue;}if(HARD[t])break;e-=.8+DN[t]*.13;
      if(e>e0*.2){torn.add(j);gone.push(j);}else{if(F[j])F[j]=0;soot2(j,.7);if(R()<.3)out.push(j);}}}
  const lip=new Map();for(const j of out)if(T[j]&&!F[j])fling(j,x,y,r,lip);
  // nothing of it is lost. What has open sky above it is thrown out as glowing drops, a few grains in each; the rest boils where it is, and as that vapour rises and cools it comes down as lava and stone
  // Near the surface the ground has somewhere to go: it is thrown up and out, and most of it comes down past the rim. Deep down it is shut in, and what is molten and boiling stays in the hole
  const out2=.94*Math.max(.12,1-deep/(r*.75)),max=Math.min(2600,r*18),sky=[],put9=j=>{const t=T[j];F[j]=0;K[j]=Math.max(K[j],BL[t]>400&&BL[t]<8e9?BL[t]*(1.15+R()*.5):4000);VX[j]=clampV((j%W-x)/r*5);VY[j]=clampV((j/W-y)/r*5);warm(j);wake(j);};
  for(const j of gone){const t=T[j];if(!t||HARD[t])continue;if(!IG[t]&&BL[t]>1000&&R()<out2)sky.push(j);else put9(j);}
  const lump=Math.max(1,Math.ceil(sky.length/max));for(let q=0;q<sky.length;q+=lump){const l=sky.slice(q,q+lump),j=l[0],t=T[j],px=j%W+.5,py=(j/W|0)+.5,low=py-y,s0=wayOut(px-x,low,r),side=sgn(px-x)||(R()<.5?-1:1),v=Math.min(11,tossV(s0,r)*(.8+.4*R())),[u,w]=sendOff(side*(low>0?s0:abs(px-x)),y-top,v);
    embers.push({x:Math.max(1,Math.min(W-2,low>0?x+side*s0:px)),y:Math.max(1,Math.min(py,top-1)),vx:u,vy:w,t,more:l.slice(1).map(j=>T[j]),k:R()<.2+.6*deep/r?Math.min(BL[t]*.97,ML[t]*1.1+R()*900):Math.min(ML[t]*.8,500+R()*900)/* most of what is thrown out is broken rock, only what was closest is molten */,l:900});for(const j of l)put(j,0,3000);}
  // and it takes along rubble that the blast has just broken loose, heated by how near it was
  const R1=r*1.7,X0=Math.max(0,x-R1|0),X1=Math.min(W,x+R1),pick=[];for(let b=Math.max(0,y-R1|0);b<Math.min(Hh,y+R1);b++)for(let a=X0;a<X1;a++){const j=b*W+a,t=T[j];if(t&&!F[j]&&t!==FIRE&&!HARD[t]&&PH[t]!==3&&BL[t]>1000&&!IG[t]&&(b<1||!T[j-W]||!F[j-W])&&Math.hypot(a-x,b-y)<R1&&stateOf(t,K[j],j)!==3)pick.push(j);}
  const p=Math.min(.35,max/Math.max(1,pick.length));for(const j of pick)if(R()<p){const a=j%W,b=j/W|0,u=a-x,w=b-y,d=Math.hypot(u,w)||1,h=1-d/R1,v=Math.min(9,tossV(d,r*1.3)*(.8+.4*R())),t=T[j],[vx,vy]=sendOff(u,y-b,v);embers.push({x:a+.5,y:b+.5,vx,vy,t,k:Math.max(K[j],Math.min(BL[t]*.97,900+h*ML[t]*1.6*(.6+R()*.8))),l:900});put(j,0,K[j]);}}
// they fall, lose speed and heat to the air on the way, and where they land they are ordinary grains again that heat, melt or light what they touch
const land=(j,t,e)=>{put(j,t,e.k);if(t===e.t){if(e.a)A[j]=e.a;if(e.w)L[j]=e.w;}F[j]=0;VX[j]=clampV(e.vx*-.15);VY[j]=clampV(e.vy*-.1);warm(j);wake(j);};
function setDown(e,i){const all=[e.t,...(e.more||[])],solid=(a,b)=>{const j=b*W+a;return F[j]&&T[j]&&!mpMine(j);};let x=i%W,y=i/W|0,n=0;if(solid(x,y)){const v=Math.hypot(e.vx,e.vy)||1;for(let q=1;q<9;q++){const a=Math.round(x-e.vx/v*q),b=Math.round(y-e.vy/v*q);if(a<0||b<0||a>=W||b>=Hh)break;if(!solid(a,b)){x=a;y=b;break;}}}
  // where it can get to from there, not what lies behind a wall. Shut in for good, it takes what there is
  const clear=(a,b,r)=>{if(e.l<-200)return true;for(let q=1;q<r;q++)if(solid(Math.round(x+(a-x)*q/r),Math.round(y+(b-y)*q/r)))return false;return true;};
  for(let r=0;r<26&&n<all.length;r++)for(let q=0;q<Math.max(1,r*6)&&n<all.length;q++){const s=q/Math.max(1,r*6)*6.283,a=Math.round(x+Math.cos(s)*r),b=Math.round(y-Math.sin(s)*r);if(a>=0&&b>=0&&a<W&&b<Hh&&!T[b*W+a]&&clear(a,b,r))land(b*W+a,all[n++],e);}
  if(n>=all.length)return true;e.t=all[n];e.more=all.slice(n+1);return false;}
function flyEmbers(){for(const e of embers){if(--e.l<0&&setDown(e,Math.max(0,Math.min(NC-1,Math.max(0,Math.min(Hh-1,e.y|0))*W+Math.max(0,Math.min(W-1,e.x|0)))))){e.off=1;continue;}e.vy+=G*grav*.8;if(AIRM){e.vx*=.992;e.vy*=.992;e.k+=(airK()-e.k)*.0022;}const n=Math.ceil(Math.max(abs(e.vx),abs(e.vy),1));let last=-1;
    for(let q=0;q<n;q++){e.x+=e.vx/n;e.y+=e.vy/n;const X=e.x|0,Y=e.y|0;if(X<0||X>=W||Y>=Hh||Y<-400){if(Y>=-400&&beyond(X,Math.max(0,Y))){e.off=1;break;}/* a closed side turns it back, an open one lets it go */if(X<0||X>=W){e.x=X<0?.5:W-.5;e.vx*=-.4;}if(Y>=Hh){e.y=Hh-.5;e.vy=-abs(e.vy)*.3;}if(Y<-400){e.y=-400;e.vy=Math.max(0,e.vy);}continue;}if(Y<0)continue;const j=Y*W+X,t=T[j];if(!t||PH[t]===3||!F[j]&&stateOf(t,K[j],j)===3){if(!t)last=j;e.in=0;continue;}if(!F[j]&&!HARD[t]&&(e.l>880||(e.in=(e.in||0)+1)<4))continue; /* at first everything around it is on the move with it */ /* it passes through a spray of loose grains, and lands on ground */
      if(HARD[t]){if(t===VIB)L[j]=Math.min(3000,L[j]+4);}else{K[j]+=(e.k-K[j])*.35;warm(j);wake(j);if(F[j]===2){const b=bod.get(B[j]);if(b){b.vx+=e.vx*DN[e.t]*.5/b.m;b.vy+=e.vy*DN[e.t]*.5/b.m;b.still=0;}}}
      if(setDown(e,last<0||T[last]?j:last))e.off=1;else{e.vy=-1.5-R()*2;e.vx*=.5;}/* no room here yet: it stays in the churn */break;}
    if(!e.off&&folk.length)for(const o of folk){const [a,b]=bodyOf(o);if(abs(a-e.x)<1.6&&abs(b-e.y)<4){const hit=Math.hypot(e.vx-(o.vx||0),e.vy-(o.vy||0));if(hit>1.3)hurt(o,(hit-1.2)*DN[e.t]*1.5,'flying debris');if(e.k<900){e.off=1;break;}hurt(o,3,'burns');if(env.ox&&AIRM)o.burn=Math.max(o.burn,60);e.off=1;break;}}}
  embers=embers.filter(e=>!e.off);}
function drawEmbers(c,z){const f=mpPart();for(const p of embers){const e=f?{...p,x:p.x+p.vx*f,y:p.y+p.vy*f}:p;const q=e.k<800?colOf(e.t,e.a||0):HOTC[Math.min(127,Math.max(12,e.k/60|0))],s=Math.max(1,z);c.strokeStyle=`rgba(${q[0]|0},${q[1]|0},${q[2]|0},.35)`;c.lineWidth=s;c.beginPath();const tr=e.k<800?.5:2.2;c.moveTo((e.x-e.vx*tr)*z,(e.y-e.vy*tr)*z);c.lineTo(e.x*z,e.y*z);c.stroke();c.fillStyle=`rgb(${q[0]|0},${q[1]|0},${q[2]|0})`;c.fillRect((e.x-.5)*z,(e.y-.5)*z,s,s);}}
function shockOut(x,y,r){const n=Math.min(2200,Math.ceil(r*5*6.283/1.5));fronts.push({x:x+.5,y:y+.5,r,d:r*.8,n,e:new Float32Array(n).fill(1),gone:new Uint8Array(n),gr:new Uint8Array(n),hit:new Set()});if(fronts.length>4)fronts.shift();}
const waveAt=(r,d)=>26*Math.pow(r/Math.max(d,r*.7),1.45);
// a strong shock outruns sound, by the root of 1 + 6/7 of its pressure in atmospheres, and slows down to it as it weakens; sound covers 81 squares a step
function shockOn(){for(const w of fronts)for(let left=81*Math.sqrt(1+waveAt(w.r,w.d)*6/7);left>0&&w.d<w.r*8;left-=11){const d0=w.d,d1=w.d+11;w.d=d1;for(let q=0;q<w.n;q++){let e=w.e[q];if(w.gone[q]||e<.03)continue;const a=q/w.n*6.283,u=Math.cos(a),v=Math.sin(a);
      for(let d=d0;d<d1&&e>.03;d++){const X=w.x+u*d|0,Y=w.y+v*d|0;if(X<0||X>=W||Y>=Hh){e=0;w.gone[q]=1;break;}if(Y<0)continue;const j=Y*W+X,t=T[j],p=waveAt(w.r,d)*e;if((X&3)===1&&(Y&3)===1&&(!t||PH[t]===3)){const c=CI[j];if(!BLK[c])AP[c]=Math.max(AP[c],Math.min(16,p*2.4));}
        if(!t)continue;if(t===VIB){L[j]=Math.min(3000,L[j]+p*40);e=0;break;}if(t===FSHD){e=0;break;}wake(j);
        if(PH[t]===3||stateOf(t,K[j],j)===3){VX[j]=clampV(VX[j]+u*p*.3);VY[j]=clampV(VY[j]+v*p*.3);continue;}
        if(!F[j]){const f=p*2.2/(1+Math.min(12,DN[t]));if(WET[j]){VX[j]=clampV(VX[j]+u*f);VY[j]=clampV(VY[j]+v*f);e*=.8;continue;}VX[j]=clampV(VX[j]+u*f);VY[j]=clampV(VY[j]+v*f-R()*f*.6);e*=stateOf(t,K[j],j)===2?.8:.95;continue;}
        const ov=p/holdsTo(t,K[j]);
        if(F[j]===2){const b=bod.get(B[j]);if(b){const f=p*1.5,rx=X-b.x,ry=Y-b.y;b.vx+=Math.max(-.12,Math.min(.12,u*f/b.m));b.vy+=Math.max(-.12,Math.min(.12,v*f*.5/b.m));b.om+=(rx*v*.5-ry*u)*f/b.I;b.still=0;}}
        if(ov>1&&R()<Math.min(.85,(ov-1)*.45+.06)){F[j]=0;const f=Math.min(4,p*.55);VX[j]=clampV(u*f*(.6+R()*.8));VY[j]=clampV(v*f-R()*f*.5);}
        if(F[j]===1&&++w.gr[q]>9)w.gone[q]=1;e*=F[j]===1?.6:t===I.GLASS?.995:.978;}
      w.e[q]=e;}
    // a wave bends round what stands in its way: a shadow behind a building fills up again from the sides
    {const h=14,n=w.n,o=w.e.slice();let s=0,c=0;const add=(q,k)=>{q=(q+n)%n;if(!w.gone[q]){s+=o[q]*k;c+=k;}};for(let q=-h;q<=h;q++)add(q,1);for(let q=0;q<n;q++){if(!w.gone[q]&&c>0&&s/c>o[q])w.e[q]=o[q]+(s/c-o[q])*.4;add(q+h+1,1);add(q-h,-1);}}
    for(const o of folk){if(w.hit.has(o.id))continue;const [a,b]=bodyOf(o),d=Math.hypot(a-w.x,b-w.y);if(d>w.d)continue;w.hit.add(o.id);const q=((Math.atan2(b-w.y,a-w.x)+6.2832)/6.283*w.n|0)%w.n;let e=0;for(let z=-3;z<=3;z++)e=Math.max(e,w.e[(q+z+w.n)%w.n]);const p=waveAt(w.r,d)*e;if(p>.25){hurt(o,p*42-8,w.by?'by '+w.by:'the shock wave');goLimp(o,(a-w.x)/d*Math.min(4,p*1.6),-Math.min(2,p*.5));}}}
  fronts=fronts.filter(w=>w.d<w.r*8&&w.e.some(e=>e>.03));}
