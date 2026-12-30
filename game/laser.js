/* ---------- lasers ----------
   A laser is a ray of light followed through the world cell by cell. Where it meets something clear it bends by Snell's law, and each color bends by its own amount, which is all
   a prism does. Where it meets a mirror it leaves at the angle it came in at. The slope of a surface is read off the cells around the spot, so any shape works:
   a hollow mirror or a round glass gathers light by itself. What takes the light in gets hot. */
const {LASR,MIRR,PRSM}=I;
const WAVES=[660,620,595,575,545,510,485,455,415]; // nanometres: together they are white
const LCOL=[[255,20,10],[255,70,0],[255,150,0],[210,210,0],[60,255,20],[0,235,120],[0,170,220],[20,70,255],[120,0,255]];
{const s=[0,1,2].map(z=>LCOL.reduce((a,c)=>a+c[z],0));for(const c of LCOL)for(let z=0;z<3;z++)c[z]=c[z]/s[z];} // the nine add up to white
const LASER=[['White',null,[235,235,245]],['Red',0,[255,50,40]],['Yellow',3,[240,225,60]],['Green',4,[60,240,80]],['Cyan',6,[60,215,235]],['Blue',7,[70,110,255]],['Violet',8,[165,80,255]]];
const LHEAT=[0,.05,5,30,150,700],LNAME=['','pointer','burner','cutter','heavy cutter','weapon']; // what each strength warms the cell it hits by, in one step
SET[LASR]={c:1,p:3};
const spread=w=>(1/(w*w)-1/(550*550))/(1/(405*405)-1/(550*550)),WSP=WAVES.map(spread);
// how much slower light is in here than in empty space; 0 for what it cannot get through. The prism spreads the colors some three times wider than the best real glass, or it would not show at this size
const dense1=(j,q)=>{const t=T[j];if(!t||PH[t]===3)return 1;const k=K[j];if(t===FILT)return 1.0001;if(t===LCRY)return A[j]?1.0001:0;if(t===QRTZ)return F[j]?1.54+.009*WSP[q]:1.0001;if(t===PRSM)return 1.62+.06*WSP[q];if(t===I.GLASS)return F[j]&&k<1500?1.52+.008*WSP[q]:0;
  const s=stateOf(t,k,j);if(s===3)return 1;if(t===WATER)return s===1?1.31+.005*WSP[q]:1.333+.006*WSP[q];if(t===I.SALT)return F[j]?1.54+.012*WSP[q]:0;return s===2&&k<1200&&!METAL[t]&&t!==I.OIL&&t!==I.TAR?1.37+.007*WSP[q]:0;};
// how much of it a smooth metal throws back
const shiny=(j,q)=>{const t=T[j];if(t===MIRR)return .995;if(!METAL[t]||!F[j]&&stateOf(t,K[j],j)!==2||K[j]>1500)return 0;return t===47?.95:t===13?.9:t===80?.75:t===79?(q<4?.95:.35):t===29?(q<2?.93:.45):0;};
// the way a surface faces near a cell, from what is filled around it, the nearest counting most: away from the filled side, or, for something too thin to have sides, across its length
const SLR=14,SLW=[];for(let b=-SLR;b<=SLR;b++)for(let a=-SLR;a<=SLR;a++){const d=a*a+b*b;if(d<=SLR*SLR)SLW.push(a,b,Math.exp(-d/50));}
const SLS=SLW.reduce((a,c,q)=>q%3===2?a+c:a,0);
let slopes=new Map();
function slopeAt(j,dx,dy,same){let n=slopes.get(j);if(n===undefined){const x=j%W,y=j/W|0;let s=0,mx=0,my=0,xx=0,yy=0,xy=0;for(let q=0;q<SLW.length;q+=3){const a=SLW[q],b=SLW[q+1],X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=Hh||!same(Y*W+X))continue;const w=SLW[q+2];s+=w;mx+=a*w;my+=b*w;xx+=a*a*w;yy+=b*b*w;xy+=a*b*w;}
    const g=Math.hypot(mx,my);if(g/SLS>.7)n=[-mx/g,-my/g];else{mx/=s;my/=s;xx=xx/s-mx*mx;yy=yy/s-my*my;xy=xy/s-mx*my;const h=.5*Math.atan2(2*xy,xx-yy);n=Math.hypot(xx-yy,2*xy)>.15*(xx+yy)?[-Math.sin(h),Math.cos(h)]:null;}slopes.set(j,n);}
  if(!n)return[-dx,-dy];const o=n[0]*dx+n[1]*dy;return o>0?[-n[0],-n[1]]:n;}
let las=[],lasNow=[],lines=[],spots=[],lasSee=new Map(),lasBody=null,rayN=0,lasWhite=false;
// one color of one ray. e: how much of the beam is left in it
function ray(x,y,dx,dy,q,e,lv,warmIt,deep,med){if(rayN++>260)return;let pts=[x,y],skip=0,skipM=false,far=0;const done=()=>{if(pts.length>3)lines.push({p:pts,q,e,lv,w:lasWhite});},heat=LHEAT[lv];
  const hot=(j,f)=>{if(!warmIt||HARD[T[j]]&&T[j]!==I.VIB)return;if(T[j]===I.VIB){L[j]=Math.min(3000,L[j]+heat*f*.1);return;}const c=capAt(T[j],K[j],CI[j]),g=heat*f*Math.min(2.5*c,2.4);if(g<.002*c)return;K[j]=Math.min(9000,gain(T[j],K[j],g,CI[j]));warm(j);wake(j);};
  let lx=-99,ly=0,creep=0;const turn=()=>{creep=Math.hypot(x-lx,y-ly)<5?creep+1:0;lx=x;ly=y;return creep>5;}; // a ray that skims a slanting face would climb down its steps cell by cell: it is spent there
  for(let n=0,turns=0;n<W+Hh<<2&&turns<60;n++){
    const cx=Math.floor(x+dx*1e-4),cy=Math.floor(y+dy*1e-4);if(cx<0||cy<0||cx>=W||cy>=Hh){pts.push(x,y);return done();}
    const j=cy*W+cx,t=T[j];
    if(lasBody&&lasBody.has(j)){const o=lasBody.get(j);pts.push(x,y);if(warmIt&&heat*e>.4){hurt(o,Math.min(12,heat*e*.06),'a laser');if(heat*e>20&&env.ox&&AIRM&&!o.dead)o.burn=Math.max(o.burn||0,30);}spots.push(x,y,q,e,lv,lasWhite);return done();}
    if(t===PORT&&doors.length){const p={x:x+dx*.01,y:y+dy*.01,vx:dx,vy:dy};pts.push(x,y);done();turns++;if(!portRay(p))return;x=p.x;y=p.y;pts=[x,y];skip=0;continue;}
    const v=dense1(j,q);
    if(!v){const m=shiny(j,q);if(m&&!(skip>0&&skipM)){const [a,b]=slopeAt(j,dx,dy,i=>shiny(i,q)>0),o=dx*a+dy*b;pts.push(x,y);hot(j,e*(1-m));e*=m;if(turn())return done();if(e<.012){spots.push(x,y,q,e,lv,lasWhite);return done();}dx-=2*o*a;dy-=2*o*b;x+=a*.02;y+=b*.02;skip=1.6;skipM=true;turns++;continue;}
      if(!m){pts.push(x,y);const c=M[t].col,w=LCOL[q],s=w[0]+w[1]+w[2],back=(c[0]*w[0]+c[1]*w[1]+c[2]*w[2])/s/255;hot(j,e*(1-.6*back));spots.push(x,y,q,e,lv,lasWhite);return done();}} // dark things take in more light than pale ones, and red ones throw red back
    else{if(med===0)med=v;
      if(Math.abs(v-med)>.02&&skip<=0){const dense=Math.max(v,med),lo=dense-.02,[a,b]=slopeAt(j,dx,dy,i=>dense1(i,q)>lo),r=med/v,c=-(dx*a+dy*b),s2=r*r*(1-c*c);pts.push(x,y);turns++;if(turn())return done();
        if(s2>=1){dx+=2*c*a;dy+=2*c*b;x+=a*.02;y+=b*.02;skip=1.6;skipM=false;continue;} // too slanting to get out: all of it stays inside
        const c2=Math.sqrt(1-s2),rs=((med*c-v*c2)/(med*c+v*c2))**2,rp=((med*c2-v*c)/(med*c2+v*c))**2,back=(rs+rp)/2;
        if(back>.05&&e*back>.012&&deep<3)ray(x+a*.02,y+b*.02,dx+2*c*a,dy+2*c*b,q,e*back,lv,warmIt,deep+1,med);
        e*=1-back;const u=r*dx+(r*c-c2)*a,w=r*dy+(r*c-c2)*b,h=Math.hypot(u,w);dx=u/h;dy=w/h;med=v;skip=1.6;skipM=false;}
      else if(t===FILT||t===LCRY){const f=clearTo(j,q);hot(j,e*(1-f));e*=f;}else if(t===QRTZ&&!F[j]){[dx,dy]=milky(j,dx,dy);pts.push(x,y);hot(j,e*.02);e*=.98;turns++;}
      else if(t&&v>1){const f=t===PRSM||t===I.GLASS?.0003:.0015;hot(j,e*f);e*=1-f;}
      else if(t&&(t===VAPR||t===CLOUD)){e*=.99;}}
    // on to the next cell
    const fx=dx>0?(cx+1-x)/dx:dx<0?(cx-x)/dx:1e9,fy=dy>0?(cy+1-y)/dy:dy<0?(cy-y)/dy:1e9,f=Math.max(1e-3,Math.min(fx,fy));x+=dx*f;y+=dy*f;skip-=f;if(e<.012){pts.push(x,y);return done();}}
  pts.push(x,y);done();}
// cells that touch are one laser. One on a wire shines while current comes in, any other one always
function lasFind(l){las=[];const all=new Set();for(const i of l)if(T[i]===LASR)all.add(i);const seen=new Set();for(const g of all){if(seen.has(g))continue;const o={x:0,y:0,n:0,a:(L[g]%1000)*Math.PI/360,p:Math.max(1,Math.min(5,L[g]/1000|0)),c:Math.max(1,Math.min(LASER.length,A[g])),cells:[],wired:false,live:false,key:g},st=[g];seen.add(g);
    while(st.length){const i=st.pop(),x=i%W,y=i/W|0;o.cells.push(i);o.x+=x+.5;o.y+=y+.5;o.n++;for(let d=0;d<8;d++){const u=x+DX[d],v=y+DY[d],j=v*W+u;if(u<0||v<0||u>=W||v>=Hh)continue;if(all.has(j)){if(!seen.has(j)&&L[j]===L[g]&&A[j]===A[g]){seen.add(j);st.push(j);}}else if(T[j]===WIRE){o.wired=true;if(C[j])o.live=true;}}}
    o.x/=o.n;o.y/=o.n;las.push(o);}}
function lasShine(warmIt){lines=[];spots=[];slopes=new Map();rayN=0;if(!las.length)return;lasBody=null;if(folk.length){lasBody=new Map();for(const p of folk){const h=p.rag?3:tallOf(p),x=Math.round(p.x),y=Math.round(p.y);for(let b=0;b<h;b++)for(let a=-1;a<2;a++){const X=x+a,Y=y-b;if(X>=0&&Y>=0&&X<W&&Y<Hh)lasBody.set(Y*W+X,p);}}}
  for(const o of las){if(o.wired){if(o.live)lasSee.set(o.key,tick);if(!(tick-(lasSee.get(o.key)??-99)<30))continue;}
    const dx=Math.cos(o.a),dy=Math.sin(o.a),own=new Set(o.cells);let x=o.x,y=o.y,n=0;while(n++<400&&own.has(Math.floor(y)*W+Math.floor(x))){x+=dx*.25;y+=dy*.25;}
    const one=LASER[o.c-1][1];lasWhite=one===null;if(one===null)for(let q=0;q<9;q++)ray(x,y,dx,dy,q,1/9,o.p,warmIt,0,0);else ray(x,y,dx,dy,one,1,o.p,warmIt,0,0);}}
spec('LASR',i=>{wake(i);lasNow.push(i);return true;});
function lasers(){if(!lasNow.length){if(las.length){las=[];lines=[];spots=[];}return;}lasFind(lasNow);lasNow=[];lasShine(true);}
let lasLook=0;
function drawLasers(c,z){if(paused){if(lasLook++%8===0){const l=[];for(let i=0;i<NC;i++)if(T[i]===LASR)l.push(i);lasFind(l);}lasShine(false);}
  if(!lines.length)return;c.lineCap='round';c.lineJoin='round';const tone=(q,e,w,k)=>{const m=LCOL[q],s=255*k*(w?Math.min(2.6,e*24):Math.min(1,.15+e)/Math.max(...m));return `rgb(${m.map(v=>Math.min(255,v*s)|0)})`;};
  for(const [w,k] of [[Math.max(4,z*2.8),.13],[Math.max(1.2,z*.8),1]])for(const o of lines){c.strokeStyle=tone(o.q,o.e,o.w,k*(.5+.1*o.lv));c.lineWidth=w;c.beginPath();for(let q=0;q<o.p.length;q+=2)q?c.lineTo(o.p[q]*z,o.p[q+1]*z):c.moveTo(o.p[q]*z,o.p[q+1]*z);c.stroke();}
  for(let q=0;q<spots.length;q+=6){c.fillStyle=tone(spots[q+2],spots[q+3],spots[q+5],.5);c.beginPath();c.arc(spots[q]*z,spots[q+1]*z,Math.max(2,z*(1+.25*spots[q+4])),0,7);c.fill();}
  c.lineCap='butt';}
/* putting one down: press where it should stand, pull towards what it should hit */
let lasHand=null;
function lasPut(){const h=lasHand;for(const i of h.on)if(T[i]===LASR)put(i,0,airK());h.on=[];const c=Math.cos(h.a),s=Math.sin(h.a),l=(Math.round(((h.a*360/Math.PI)%720+720)%720)%720)+1000*h.p;for(let b=-6;b<7;b++)for(let a=-6;a<7;a++){if(abs(a*c+b*s)>4.4||abs(b*c-a*s)>2.2)continue;const x=h.x+a,y=h.y+b,i=y*W+x;if(x<0||y<0||x>=W||y>=Hh||T[i]&&PH[T[i]]!==3&&stateOf(T[i],K[i],i)===1)continue;put(i,LASR,airK());F[i]=1;L[i]=l;A[i]=h.c;h.on.push(i);}lasLook=0;}
function lasDown(){const {c,p}=SET[LASR];lasHand={x:mouse.x,y:mouse.y,a:0,c,p,on:[]};const i=mouse.y*W+mouse.x;if(T[i]===LASR){const l=[];for(let q=0;q<NC;q++)if(T[q]===LASR)l.push(q);lasFind(l);const o=las.find(o=>o.cells.includes(i));if(o){lasHand.x=Math.floor(o.x);lasHand.y=Math.floor(o.y);lasHand.a=o.a;lasHand.on=o.cells;}}lasPut();}
function lasAim(){if(!lasHand)return;const x=mouse.x-lasHand.x,y=mouse.y-lasHand.y;if(Math.hypot(x,y)<3)return;let a=Math.atan2(y,x);if(mouse.alt)a=Math.round(a/Math.PI*12)*Math.PI/12;lasHand.a=a;lasPut();}
