/* ---------- the power plant: fuel, control rods and their drives, turbine, radiator ----------
   Reactor fuel is mostly uranium 238, which fast neutrons hardly split. Water slows neutrons down, and slow ones split it easily, so without water the
   chain dies. The pieces left behind stay hot for a long time and now and then set a neutron free late, which is what makes a reactor slow enough to steer. */
const {UOX,CROD,RODD,TURB,RADI,PUMP}=I;
let rodIn=1,scram=false,power=0,watts=0; // how far the rods are in (1: all the way), an emergency stop, and the heat made lately
const FISK=90,DECAY=1/4000,LATE=4.2,JOLT=6; // warmth one split gives its grain, and how fast its leftovers fade
// a neutron meets a grain of fuel: hot fuel swallows more of them, which holds a reactor steady
function meetFuel(p,i,x,y){const hot=Math.sqrt(Math.max(1,K[i]/300))-1;if(p.th&&R()<.72){split(i,x,y);return false;}return R()>=(p.th?.05:.02)+.05*hot;}
function split(i,x,y){K[i]+=FISK;L[i]+=1;power+=FISK;if(R()<.12&&A[i]<250)A[i]++;for(let q=2+(R()<.35?1:0);q--;)shoot(x,y,0);if(R()<.05)shoot(x,y,1);wake(i);warm(i);}
ABS[CROD]=.95;STR[CROD]=[12000,4500];STR[UOX]=[6000,9000]; // boron carbide bends at some 350 MPa; the fuel pellets sit tightly in their tubes
spec('UOX',(i,x,y)=>{if(L[i]>0){const h=L[i]*DECAY*FISK*LATE;L[i]*=1-DECAY;K[i]+=h;power+=h;if(L[i]<.01)L[i]=0;warm(i);}if(A[i]&&R()<A[i]/400){A[i]--;shoot(x,y,0);}else if(R()<8e-5)shoot(x,y,0);wake(i);if(stateOf(UOX,K[i],i)===1)return true;});
/* A drive in the lid lets its rod down, one in the floor pushes it up, as far as there is fuel beside it. Water in the way is pushed up to the surface, so none is lost */
const pushUp=(j)=>{const x=j%W;for(let r=1;r<12;r++)for(const a of [x-r,x+r]){if(a<0||a>=W)continue;let k=(j/W|0)*W+a,n=0;while(k>=0&&k<NC&&T[k]&&(!F[k]||T[k]===CROD)&&n++<Hh)k-=W*grav;if(k>=0&&k<NC&&!T[k]){swap(j,k);return true;}}return false;};
const rodWay=(i,d)=>{let j=i;while(j>=0&&j<NC&&T[j]===RODD)j+=d;return j>=0&&j<NC&&(T[j]===CROD||!F[j]&&!(T[j]&&FIX[T[j]]))?j:-1;};
const rodReach=(j,d)=>{let last=0,n=0;const x=j%W;for(let k=j;k>=0&&k<NC&&(T[k]===CROD||!F[k]&&!(T[k]&&FIX[T[k]]));k+=d){n++;for(let a=Math.max(-x,-10),e=Math.min(W-1-x,10);a<=e;a++)if(T[k+a]===UOX){last=n;break;}}return last||n;}; // loose grains do not stop it, they are pushed aside
spec('RODD',(i,x,y)=>{wake(i);if(!grav||(tick+(scram?0:x))%(scram?1:6))return true;let d=W*grav;if(rodWay(i,d)<0)d=-d;let j=i+d;if(j<0||j>=NC||T[j]===RODD||rodWay(i,d)!==j)return true;
  if(!(L[i]>0)||(tick+x)%60<(scram?1:6))L[i]=rodReach(j,d);let n=0;while(j>=0&&j<NC&&T[j]===CROD){F[j]=stateOf(CROD,K[j],j)===1?1:0;n++;j+=d;}
  const want=Math.round((scram?1:rodIn)*L[i]);if(n<want){if(j<0||j>=NC||F[j]||T[j]&&(FIX[T[j]]||!pushUp(j)))return true;put(j,CROD,K[i]);F[j]=1;}else if(n>want){j-=d;put(j,0,K[j]);}return true;});

/* A turbine lets steam through from the side where the pressure is high to the side where it is low, and takes work out of it on the way, so the steam
   comes out cooler. The work spreads through the wheel and leaves as pulses into whatever wire touches it. */
const through=(i,t,d)=>{let j=i,n=0;const x=i%W;while(j>=0&&j<NC&&T[j]===t&&n++<16){if((d===1&&j%W===W-1)||(d===-1&&j%W===0))return-1;j+=d;}return j>=0&&j<NC&&n<16?j:-1;};
const gassy=j=>!T[j]||!F[j]&&stateOf(T[j],K[j],j)===3;
const REACH=60; // steam rushes to an opening at nearly the speed of sound, so whatever has a clear way to it within this many cells gets there at once
const steamy=j=>T[j]===WATER&&!F[j]&&(stateOf(WATER,K[j],j)===3||K[j]>376&&!WET[j]); // hot droplets flash into steam on the way
const drawn=(j,dx,dy)=>{let x=j%W,y=j/W|0;const sx=dx?0:R()*2-1,sy=dy?0:R()*2-1;let fx=x,fy=y;for(let n=0;n<REACH;n++){if(x<0||y<0||x>=W||y>=Hh)return-1;const k=y*W+x;if(T[k])return steamy(k)?k:-1;fx+=dx+sx;fy+=dy+sy;x=Math.round(fx);y=Math.round(fy);}return-1;};
// on the far side it leaves as a jet and comes to rest somewhere in the free space ahead
const jet=(e,dx,dy)=>{let fx=e%W,fy=e/W|0,to=-1;const sx=dx?0:R()*2-1,sy=dy?0:R()*2-1,far=2+R()*28;for(let n=0;n<far;n++){const x=Math.round(fx),y=Math.round(fy);if(x<0||y<0||x>=W||y>=Hh)break;const k=y*W+x;if(!T[k])to=k;else if(!gassy(k))break;fx+=dx+sx;fy+=dy+sy;}return to;};
const blade=(i,x,y,q)=>{const a=x+DX[q],b=y+DY[q];if(a<0||b<0||a>=W||b>=Hh)return;const j=b*W+a;
  if(T[j]===TURB){const m=(L[i]+L[j])*.5;L[i]=L[j]=m;}
  else if(gassy(j)||steamy(j)){const p1=PT[CI[j]],e=p1>atm*.05?through(i,TURB,i-j):-1;
    if(e>=0&&gassy(e)){const p2=Math.max(.03,PT[CI[e]]);if(p1>p2*1.03&&R()<(p1-p2)/p1*1.5){const s=drawn(j,DX[q],DY[q]),o=s<0?-1:jet(e,-DX[q],-DY[q]);if(o>=0){
      const w=Math.min(40,38*Math.log(p1/p2)),got=Math.min(w,Math.max(0,K[s]-330)*.6);K[s]=gain(WATER,K[s],-got*HCV[WATER],CI[s]);L[i]+=got;/* steam that turns wet in the wheel gives up its hidden heat as well */watts+=got;swap(s,o);wake(s);wake(o);warm(o);
      const v=Math.min(1.5,(p1-p2)*.2);AP[CI[j]]-=v;AP[CI[e]]+=v;}}}} // what leaves makes room, so more is drawn after it, and it blows out on the far side
  else if(L[i]>JOLT&&FED[T[j]]&&!C[j]&&T[j]!==I.STEEL&&T[j]!==I.STAIN/* the casing is insulated: current in the wall of a boiler would split its water into hydrogen and oxygen */&&feed(i,j)){C[j]=4;L[i]-=JOLT;}
  };
spec('TURB',(i,x,y)=>{wake(i);for(let q=0;q<4;q++)blade(i,x,y,q);L[i]*=.9995;if(K[i]>1750)put(i,I.STEEL,K[i]);return true;});
/* A radiator stands for the cooling tower outside: it gives its heat to the open air */
spec('RADI',(i,x,y)=>{const a=AMB[y];if(Math.abs(K[i]-a)>1){K[i]+=(a-K[i])*.5;warm(i);wake(i);}return true;});
CO[RADI]=1.3;
/* A pump carries liquid through itself while current comes in, even up against pressure. Click it to turn it round. */
const PDIR=()=>[-1,W,1,-W],PNAME=['left','down','right','up'];
const liftFrom=(j,e)=>{const wet=k=>T[k]&&!F[k]&&stateOf(T[k],K[k],k)!==1; // it goes in above the water and its bubbles, or as much steam would come back as water went in
  if(T[e]&&!wet(e))return false;const x=e%W;for(let r=0;r<14;r++)for(const a of r?[x-r,x+r]:[x]){if(a<0||a>=W)continue;let k=(e/W|0)*W+a,n=0;if(T[k]&&!wet(k))continue;while(k>=0&&k<NC&&wet(k)&&n++<Hh)k-=W*grav;if(k>=0&&k<NC&&!T[k]){swap(j,k);wake(k);return true;}}return false;};
spec('PUMP',(i,x,y)=>{if(heatOut(i))return true;if(!A[i])return true;A[i]--;wake(i);const d=PDIR()[L[i]&3],j=i-d;if(j<0||j>=NC||!liquid(j)||Math.abs(j%W-x)>1)return true;const e=through(i,PUMP,d);if(e>=0)for(let q=0,z=j;q<8&&z>=0&&z<NC&&liquid(z)&&liftFrom(z,e);q++,z-=d)wake(z);return true;});
const turnPump=i=>{const l=joined(i),v=(L[i]+1)&3;for(const j of l){L[j]=v;wake(j);}return true;};

/* The control desk. It shows itself as soon as there is a rod drive anywhere */
let rxT=0,rxP=0,rxW=0,rxK=0,rxNow=0;
const rxSet=()=>{const e=$('rodr');if(!e)return;e.value=Math.round((1-rodIn)*100);$('rodv').textContent=e.value+'% out';$('scram').textContent=scram?'Release the rods':'Emergency stop';$('scram').setAttribute('aria-pressed',scram);};
function rxRead(){let n=0,sum=0,top=0,ya=Hh,yb=-1,xa=W,xb=-1,melt=0;for(let i=0;i<NC;i++)if(T[i]===UOX){const x=i%W,y=i/W|0;n++;sum+=K[i];if(K[i]>top)top=K[i];if(K[i]>=ML[UOX])melt++;if(F[i]){if(y<ya)ya=y;if(y>yb)yb=y;if(x<xa)xa=x;if(x>xb)xb=x;}}
  let wet=0,all=0,p=0;for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){const i=y*W+x;if(F[i])continue;all++;if(T[i]===WATER&&stateOf(WATER,K[i],i)===2)wet++;if(PT[CI[i]]>p)p=PT[CI[i]];}
  return{n,mean:n?sum/n:0,top,melt,wet:all?wet/all:0,p};}
function rxShow(now){if(now-rxT<400)return;const e=$('rx');if(!T.includes(RODD)){if(!e.hidden)e.hidden=true;rxT=now;return;}if(e.hidden){e.hidden=false;rxK=tick;rxP=power;rxW=watts;}
  const n=tick-rxK;if(n>0){const q=n>400?1:Math.min(1,n/90),h=Math.max(0,power-rxP)/n,w=Math.max(0,watts-rxW)/n;rxNow={h:rxNow?rxNow.h+(h-rxNow.h)*q:h,w:rxNow?rxNow.w+(w-rxNow.w)*q:w};}rxK=tick;rxP=power;rxW=watts;rxT=now;rxSet();
  const r=rxRead(),o=rxNow||{h:0,w:0},set=(k,v)=>{$(k).textContent=v;};set('rxf',r.n?cel(r.top):'no fuel');set('rxp',r.n?atmText(r.p):'–');set('rxl',r.n?Math.round(r.wet*100)+'%':'–');set('rxh',Math.round(o.h));set('rxe',o.w<9.95?o.w.toFixed(1):Math.round(o.w));
  const m=!r.n?'Put reactor fuel in water next to the rods.':r.melt?'Meltdown: the fuel is melting.':r.top>1500?'Fuel overheating. Its tubes react with steam and give off hydrogen.':r.wet<.12&&r.top>450?'Fuel is running dry.':scram?'Rods dropped. The fuel stays hot for a while, so keep the pump on.':'';const w=$('rxm');w.textContent=m;w.className=r.melt||r.top>1500||r.wet<.12&&r.top>450?'bad':'';}
