/* ---------- shocks that travel through matter ----------
   A blow squeezes the grains it lands on, they squeeze the next ones, and the squeeze runs on as a wave at the speed of sound of whatever it is in.
   This is the wave equation on 4 by 4 blocks: SHP is how hard a block is squeezed (below zero: pulled), SHU and SHV how fast it moves. Density and sound speed
   differ from block to block, so part of a wave bounces back wherever the material changes, and at a free face a squeeze comes back as a pull.
   Speeds keep their real proportions to each other but are slowed down so that you can see them. */
let SHP=null,SHU,SHV,SHM,SHR,SHZ,SHC,SHD,SHN,SHT,ripOn=false,ripAge=0,ripMap=0,ripHot=[];
const RPS=3,SHOCK=10500,LANDS=2.3; // LANDS: a grain has to hit faster than any wave can toss it to start a new wave, or they would feed each other for ever
// rounds per step; how much stress one unit of squeeze is, on the scale of STR
const VOIDP=.005; // a pressure wave in the air is a feeble push next to a blow
function ripFit(){const n=PW*PH2;if(SHP&&SHP.length===n)return;SHP=new Float32Array(n);SHU=new Float32Array(n);SHV=new Float32Array(n);SHM=new Float32Array(n);SHR=new Float32Array(n);SHZ=new Float32Array(n);SHC=new Float32Array(n);SHD=new Float32Array(n);SHN=new Uint8Array(n);SHT=new Int32Array(n).fill(-999);ripOn=false;}
const ripClear=()=>{if(SHP)for(const a of [SHP,SHU,SHV,SHM])a.fill(0);ripOn=false;for(const b of bod.values())b.wave=0;};
// what each block is made of: SHR one over density, SHC stiffness, SHZ density times speed, SHD what is left of a wave after one round
let shOR=null,shOC,shON;const facing=(n1,r1,n2,r2)=>n1?n2?2*r1*r2/(r1+r2):r1:n2?r2:0;
function ripMatter(){if(!shOR||shOR.length!==SHR.length){shOR=new Float32Array(SHR.length);shOC=new Float32Array(SHR.length);shON=new Uint8Array(SHR.length);}shOR.set(SHR);shOC.set(SHC);shON.set(SHN);
  for(let b=0,c=0;b<PH2;b++)for(let a=0;a<PW;a++,c++){let n=0,den=0,slow=0,keep=0;
    for(let y=b*4,ye=Math.min(Hh,y+4);y<ye;y++)for(let x=a*4,i=y*W+x,xe=Math.min(W,x+4);x<xe;x++,i++){const t=T[i];if(!t||PH[t]===3||t===FIRE)continue;const s=stateOf(t,K[i],i);if(s===3)continue;const loose=!F[i]&&s===1;
      const v=loose?(L[i]>0?1300:900):s===2?(METAL[t]?2600:1480):RING[t]?RING[t][0]:3000;n++;den+=Math.min(20,DN[t]);slow+=1/v;keep+=t===VIB?.5:loose?.993:s===2?.994:METALLIC[t]?.996:t===I.WOOD?.985:.993;}
    if(n<5){SHN[c]=0;SHD[c]=0;continue;}
    const v=Math.min(.62,n/slow/6000*.6),d=den/n*(n<12?.75:1);SHN[c]=n;SHR[c]=1/d;SHC[c]=d*v*v;SHZ[c]=d*v;SHD[c]=keep/n*(a===0||a===PW-1||b===0||b===PH2-1?.7:1);} // what reaches the edge of the world goes on beyond it
  // where the matter itself has changed, by boiling or moving, the wave in it may lose energy but never gain any
  for(let b=0,c=0;b<PH2;b++)for(let a=0;a<PW;a++,c++){const n=SHN[c],o=shON[c];if(n&&o&&SHC[c]<shOC[c])SHP[c]*=Math.sqrt(SHC[c]/shOC[c]);
    if(a<PW-1&&SHU[c]){const d=c+1,g=facing(n,SHR[c],SHN[d],SHR[d]),q=facing(o,shOR[c],shON[d],shOR[d]);if(g<q)SHU[c]*=Math.sqrt(g/q);}
    if(b<PH2-1&&SHV[c]){const d=c+PW,g=facing(n,SHR[c],SHN[d],SHR[d]),q=facing(o,shOR[c],shON[d],shOR[d]);if(g<q)SHV[c]*=Math.sqrt(g/q);}}
}
// a blow of a given speed at grain i
function ripHit(x,y,v,part=1){if(x<0||y<0||x>=W||y>=Hh)return;ripFit();if(!ripOn){ripClear();ripMatter();ripOn=true;ripMap=0;}ripAge=0;const c=(y>>2)*PW+(x>>2);if(SHN[c])SHP[c]=Math.min(60,SHP[c]+SHZ[c]*Math.min(9,v)*part);}
function ripBlast(cx,cy,r){const q=Math.max(1,Math.ceil(r*.45/4)),a=cx>>2,b=cy>>2;for(let y=-q;y<=q;y++)for(let x=-q;x<=q;x++)if(x*x+y*y<=q*q)ripHit((a+x)*4,(b+y)*4,Math.min(5,r*.16)*(1-.6*Math.hypot(x,y)/(q+1)));}
function ripple(){if(!SHP||SHP.length!==PW*PH2){ripFit();}
  if(!ripOn){if(AIRM&&peak>25){ripHit(0,0,0);}else return;}
  if(++ripMap%4===0)ripMatter();const n=SHP.length,w=PW,h=PH2;
  // between two blocks counts the mean of their densities. The mean of one over density would let a wave grow by itself where something heavy meets something light
  for(let round=0;round<RPS;round++){
    for(let b=0,c=0;b<h;b++)for(let a=0;a<w;a++,c++){const here=SHN[c],p=here?SHP[c]:AP[c]*VOIDP;
      if(a<w-1){const d=c+1;SHU[c]=here||SHN[d]?(SHU[c]+(p-(SHN[d]?SHP[d]:AP[d]*VOIDP))*(here&&SHN[d]?2*SHR[c]*SHR[d]/(SHR[c]+SHR[d]):here?SHR[c]:SHR[d]))*(here&&SHN[d]?(SHD[c]+SHD[d])*.5:here?SHD[c]:SHD[d]):0;}else SHU[c]=0;
      if(b<h-1){const d=c+w;SHV[c]=here||SHN[d]?(SHV[c]+(p-(SHN[d]?SHP[d]:AP[d]*VOIDP))*(here&&SHN[d]?2*SHR[c]*SHR[d]/(SHR[c]+SHR[d]):here?SHR[c]:SHR[d]))*(here&&SHN[d]?(SHD[c]+SHD[d])*.5:here?SHD[c]:SHD[d]):0;}else SHV[c]=0;}
    for(let b=0,c=0;b<h;b++)for(let a=0;a<w;a++,c++)if(SHN[c]){const v=(SHP[c]-SHC[c]*(SHU[c]-(a?SHU[c-1]:0)+SHV[c]-(b?SHV[c-w]:0)))*SHD[c];SHP[c]=v>60?60:v<-60?-60:v;const m=v<0?-v:v;if(m>SHM[c])SHM[c]=m;}else SHP[c]=0;}
  // what the wave does as it passes
  let top=0;const up=grav<0?1:-1;ripHot.length=0;
  for(let b=0,c=0;b<h;b++)for(let a=0;a<w;a++,c++){if(!SHN[c])continue;const p=SHP[c],m=SHM[c];SHM[c]=m*.9;if(m>top)top=m;if(m<.02)continue;if(m*SHOCK>900)ripHot.push(c);
    // grains lying on top are tossed, and higher than they really would be, or a ground wave would be too small to see: the surface moves up under them, stops, and they do not
    const cu=c+up*w;if(grav&&cu>=0&&cu<n&&SHN[cu]<9){const v=(up<0?-(SHV[c]+(b?SHV[c-w]:0)):SHV[c]+(b?SHV[c-w]:0))*.5,side=(SHU[c]+(a?SHU[c-1]:0))*.5;
      if(v>.012&&(tick-SHT[c]>70||tick<SHT[c]||tick-SHT[c]<3)){if(tick-SHT[c]>=3||tick<SHT[c])SHT[c]=tick; // a passing wave lifts a grain once, the echoes after it do not count
        for(let q=0;q<4;q++){const x=a*4+q;if(x>=W)break;let y=up<0?b*4+3:b*4,j=y*W+x,k=0;while(k<8&&j>=0&&j<NC&&T[j]){j+=up*W;k++;}j-=up*W;if(!k||k>7||j<0||j>=NC)continue;
        for(let deep=0;deep<4;deep++,j-=up*W){if(j<0||j>=NC||!T[j]||F[j]||FIX[T[j]]||PH[T[j]]===3||VY[j]*up>.05||R()>1-deep*.2)break;const s=stateOf(T[j],K[j],j);if(s!==1)break; /* liquids have waves of their own, see water.js */const g=Math.min(1.7,Math.sqrt(v)*3.6*(L[j]>0&&s===1?.7:1)*(1-deep*.12));VY[j]=up*g*(.9+.2*R());VX[j]+=side*g+(R()-.5)*Math.max(0,g-.6)*.4;wake(j);}}}}
    // pulled harder than it can take, it cracks: mostly near a far face, where the wave comes back as a pull
    if(p*SHOCK<-675){const y0=b*4,x0=a*4;for(let q=0;q<3;q++){const x=x0+(R()*4|0),y=y0+(R()*4|0);if(x>=W||y>=Hh)continue;const i=y*W+x,t=T[i];if(!t||!F[i]||FIX[t]||HARD[t]||t===VIB||t>=206&&t<=215||t===MAGN||PH[t]===3)continue;const u=-p*SHOCK/strength(t,K[i],1)/(ducOf(t,K[i])>8?20:1); // tough metals stretch instead of flaking
        if(u>1.5&&R()<Math.min(.5,(u-1.5)*.4)*(ducOf(t,K[i])>8?.15:1)){F[i]=0;VX[i]=SHU[c]+(R()-.5)*.6;VY[i]=SHV[c]+(R()-.5)*.6;wake(i);heard(t===I.GLASS?'shatter':'snap',x,y,2,t===I.GLASS?0:t);}}}
  }
  // solid pieces a strong wave is running through have their load checked with the wave added, and do not doze through it
  for(const b of bod.values()){if(!ripHot.length){b.wave=0;continue;}let m=0;const s=Math.max(1,b.draw.length>>6);for(let q=0;q<b.draw.length;q+=s){const e=SHM[CI[b.draw[q]]];if(e>m)m=e;}b.wave=m;}
  if(top<.03&&++ripAge>20)ripClear();else if(top>=.03)ripAge=0;}
