/* ---------- subatomic particles ----------
   name, colour, charge, bend in a magnet (charge over mass, squeezed so heavy ones still bend a little), speed, life, reach (cells in something as dense as water), what it does */
const PTS={
 neutron:['Neutron',0,[140,220,255],'No charge, so atoms hardly notice it. Splits uranium and plutonium. Boron, cadmium and water stop it; lead only bounces it. On its own it falls apart after about 15 minutes.'],
 electron:['Electron',4,[90,170,255],'Light and negative. Curls tightly near magnets, puts a current into metal and lights up neon and the other noble gases. Slammed into a heavy metal it gives off gamma rays: that is how an X-ray tube works.'],
 proton:['Proton',6,[255,110,90],'A bare hydrogen nucleus. Gives up most of its heat right where it stops, which is why doctors use it on tumours. Splits lithium and boron into helium.'],
 alpha:['Alpha particle',7,[255,190,70],'Two protons and two neutrons. Hits hard but stops within a few cells of air, then becomes helium. Fired at beryllium it knocks out neutrons.'],
 light:['Light',11,[255,250,190],'Photons you can see. Bounces off smooth metal, goes through glass and water, and warms anything dark.'],
 gamma:['Gamma ray',1,[255,255,255],'Light with about a million times the energy. Goes through most things and heats what finally stops it. Lead works best.'],
 muon:['Muon',9,[190,120,255],'A heavy cousin of the electron. Goes deep through rock, then decays into an electron and two neutrinos. Now and then it helps hydrogen fuse. Some pass through you every second.'],
 neutrino:['Neutrino',10,[110,120,140],'Almost nothing stops it: it would cross a light year of lead with an even chance. Once in a very long while one hits something and leaves a spark.'],
 positron:['Positron',5,[255,120,220],'The electron’s antimatter twin: bends the other way in a magnet. When it touches matter both vanish into two gamma rays flying apart.'],
 antiproton:['Antiproton',8,[255,60,170],'Antimatter with real weight behind it. Destroys what it touches in a burst of heat, gamma rays and muons.'],
 higgs:['Higgs boson',13,[255,240,120],'The ripple in the field that gives particles their mass. It falls apart at once, so all you see is the shower it leaves. This one lives far longer than a real one.'],
 graviton:['Graviton',12,[80,255,210],'Never found: theory says it should exist and carry gravity, but nobody has caught one. Here a swarm of them drags loose things along, which takes far more than you could ever gather for real.']};
// kind: [charge, bend, speed, life, reach]
const PK=[];PK[4]=[-1,.05,2.8,150,11];PK[5]=[1,-.05,2.8,150,0];PK[6]=[1,-.003,2.2,190,24];PK[7]=[2,-.002,1.7,170,3];PK[8]=[-1,.003,2.2,190,0];PK[9]=[-1,.02,2.9,420,700];PK[10]=[0,0,3,900,0];PK[11]=[0,0,3.1,500,0];PK[12]=[0,0,1.5,240,0];PK[13]=[0,0,1.2,7,0];
const PCOL=[[140,220,255],[255,255,255],[60,255,100],[255,200,90]];for(const k in PTS)PCOL[PTS[k][1]]=PTS[k][2];
let aim='all';
function launch(x,y,k,a){if(parts.length>3000)return;if(a===undefined)a=R()*6.283;const sp=PK[k]?PK[k][2]:1.6;parts.push({x:x+.5,y:y+.5,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,k,l:PK[k]?PK[k][3]*(.85+R()*.3):k?70:160});}
const AIMS={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2};
const beam=(x,y,k)=>launch(x,y,k,aim==='all'?undefined:AIMS[aim]+(R()-.5)*.03);
const clear=(t,i)=>t===I.GLASS||stateOf(t,K[i],i)===2&&!METAL[t]&&t!==I.OIL&&K[i]<1200;
// one tick of one particle, taken a cell at a time so that nothing is jumped over; true while it still exists
function subatom(p){
  const q=PK[p.k],sp=Math.hypot(p.vx,p.vy)||1,n=Math.ceil(sp);
  if(p.k===12)return tug(p);
  if(p.k===13){if(p.l>1){p.x+=p.vx;p.y+=p.vy;return true;}const a=R()*6.283;if(R()<.3){launch(p.x,p.y,1,a);launch(p.x,p.y,1,a+Math.PI);}else for(let z=0;z<9;z++)launch(p.x,p.y,[9,4,5,1,10,6][R()*6|0]);return false;}
  for(let z=0;z<n;z++){
    const ox=p.x,oy=p.y;p.x+=p.vx/n;p.y+=p.vy/n;if(p.x<0||p.y<0||p.x>=W||p.y>=Hh)return false;if(doors.length&&T[(p.y|0)*W+(p.x|0)]===PORT){if(portRay(p))continue;return false;}
    const x=p.x|0,y=p.y|0,i=y*W+x,t=T[i],solid=t&&stateOf(t,K[i],i)!==3;
    if(t===HOLE)return false;
    if(t===EXOT&&(p.k===4||p.k===6)){if(p.k===4){L[i]+=400;p.l-=8;}else if(A[i]!==2){A[i]=2;}wake(i);if(p.l<=0)return false;continue;}
    if(p.k===11&&t){if(t===ISOZ){if(R()<.12)zLight(i,x,y);continue;}if(t===BIZR||t===BIZRS||t===BIZRG){launch(x,y,4);return false;}if(t===GLOWL)continue;}
    if(q[0]&&tick-padAt<3)boost(p,q,sp/n);if(p.e>1.8&&t&&ramInto(p,i,x,y,t))return false;
    if(q[1]&&magnetic){const c=CI[i],h=Math.min(9,Math.hypot(HXM[c],HYM[c]));if(h>.05){const a=q[1]*h/n,co=Math.cos(a),si=Math.sin(a),u=p.vx;p.vx=u*co-p.vy*si;p.vy=u*si+p.vy*co;}}
    if(p.k===10){if(solid&&R()<2e-5){K[i]+=300;warm(i);for(let a=0;a<6;a++)shoot(x,y,3);return false;}continue;}
    if(!solid){
      if(t){if(NOBLE[t]&&q[0]&&p.k!==9){L[i]=16;wake(i);}if((p.k===5||p.k===8)&&R()<.12)return vanish(p,i,x,y);if(p.k===9&&t===1&&R()<.004){put(i,2,K[i]+1500);shoot(x,y,0);}}
      else if(AIRM&&(p.k===5||p.k===8)&&R()<.004)return vanish(p,i,x,y);
      if(p.k===11||p.k===9)continue;p.l-=(AIRM?p.k===7?9:p.k===4?.7:.3:0)/n;if(p.l<=0)return settle(p,ox,oy);continue;}
    // inside something dense
    if(t===WALL||t===I.BESK){if(p.k===9)return false;p.vx*=-1;p.vy*=-1;p.x=ox;p.y=oy;break;}
    if(p.k===5||p.k===8)return vanish(p,i,x,y);
    if(p.k===11){if(clear(t,i)){if(R()<.004){K[i]+=2;warm(i);return false;}continue;}
      if(METAL[t]&&K[i]<1500&&R()<.93){let nx=0,ny=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=Hh)continue;const j=Y*W+X;if(!T[j]||PH[T[j]]===3||clear(T[j],j)){nx+=a;ny+=b;}}
        const m=Math.hypot(nx,ny),d=m?(p.vx*nx+p.vy*ny)/m:0;if(m&&d<0){p.vx-=2*d*nx/m;p.vy-=2*d*ny/m;}else{p.vx*=-1;p.vy*=-1;}p.x=ox;p.y=oy;break;}
      K[i]+=7;warm(i);wake(i);return false;}
    if(p.k===7&&t===4&&R()<.3){put(i,6,K[i]+60);shoot(x,y,0);return false;}
    if(p.k===6&&(t===3||t===5)&&R()<.35){put(i,2,K[i]+900);for(let a=t===5?3:2;a--;)launch(x,y,7);return false;}
    if(p.k===4){if(t===WATER||t===I.BRINE){K[i]+=4;warm(i);wake(i);return false;} /* water stops a stray electron; that is no current, so it splits nothing */if(CD[t]&&!C[i]){if(DN[t]>15&&R()<.12)launch(x,y,1);C[i]=4;K[i]+=4;warm(i);wake(i);return false;}}
    const loss=q[3]*DN[t]/q[4]*sp/n;p.l-=loss;K[i]+=(p.k===9?1:p.k===4?5:p.k===7?60:14)*(p.l<loss*2?6:1)*sp/n;warm(i);
    if(p.l<=0)return settle(p,ox,oy);
  }
  if(p.l<=1)return settle(p,p.x,p.y);
  return true;
}
// where a particle ends up when it has run out of speed
function settle(p,x,y){x|=0;y|=0;
  if(p.k===9){launch(x,y,4);launch(x,y,10);launch(x,y,10);return false;}
  if(p.k===6||p.k===7){const i=y*W+x;let j=T[i]?emptyNb(x,y):i;if(j>=0&&R()<(p.k===7?.5:.25))put(j,p.k===7?2:1,Math.max(K[j],400));}
  if(p.k===5||p.k===8){const i=y*W+x;if(T[i]||AIRM)return vanish(p,i,x,y);}
  return false;}
// matter and antimatter turn into pure energy; two rays back to back so that nothing is left over in any direction
function vanish(p,i,x,y){const a=R()*6.283;launch(x,y,1,a);launch(x,y,1,a+Math.PI);warm(i);wake(i);
  if(p.one){launch(x,y,9);K[i]=Math.min(12000,K[i]+(T[i]?300:60));return false;} /* one from a beam is a single particle: it heats what it hits, but takes no whole grain with it */
  if(p.k===8){launch(x,y,9);launch(x,y,9);K[i]=Math.min(12000,K[i]+2500);if(T[i]&&T[i]!==WALL&&R()<.5)put(i,FIRE,2600);for(let q=0;q<4;q++)shoot(x,y,3);}else K[i]+=60;return false;}
// a graviton passes through everything and pulls what is loose
function tug(p){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.y<0||p.x>=W||p.y>=Hh)return false;const X=p.x|0,Y=p.y|0,hit=new Set(),r=5;
  for(let b=Math.max(0,Y-r);b<=Math.min(Hh-1,Y+r);b++)for(let a=Math.max(0,X-r);a<=Math.min(W-1,X+r);a++){const i=b*W+a,t=T[i];if(!t||F[i]===1)continue;const dx=p.x-a-.5,dy=p.y-b-.5,d=Math.hypot(dx,dy);if(d>r)continue;const f=.22/(1+d*.4);
      if(F[i]===2){const o=bod.get(B[i]);if(o&&!hit.has(o)){hit.add(o);o.vx+=(dx/(d+1)*.6+p.vx*.5)*Math.min(.12,9/o.m);o.vy+=(dy/(d+1)*.6+p.vy*.5)*Math.min(.12,9/o.m);o.still=0;}continue;}
      VX[i]+=(dx/(d+1)+p.vx*.6)*f;VY[i]+=(dy/(d+1)+p.vy*.6)*f;wake(i);}
  return true;}
