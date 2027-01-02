/* ---------- moving air: hot air is lighter, so it is pushed up; air cannot pile up or leave a gap, so more is drawn in below; and the flow carries itself, its heat
   and its smoke along. Campfires, chimneys, thermals and mushroom clouds all come out of these three rules, none of them is drawn by hand. ---------- */
let SOOT=null,MVX,MVY,MVN,mvAny=false,FU,FV,FP,TF,F1,F2,F3,SOL,fbox=null;
function flowReset(n){FU=spot('FU',Float32Array,n);FV=spot('FV',Float32Array,n);FP=spot('FP',Float32Array,n);TF=spot('TF',Float32Array,n);F1=spot('F1',Float32Array,n);F2=spot('F2',Float32Array,n);F3=spot('F3',Float32Array,n);SOL=spot('SOL',Uint8Array,n);MVX=spot('MVX',Float32Array,n);MVY=spot('MVY',Float32Array,n);MVN=spot('MVN',Uint8Array,n);mvAny=false;fbox=null;SOOT=null;flowing=false;}
const still=()=>{if(flowing||fbox){FU.fill(0);FV.fill(0);FP.fill(0);TF.fill(0);FXN.fill(0);FYN.fill(0);}flowing=false;fbox=null;SOOT=null;};
/* Whatever moves through the air shoves it aside: a moving solid is a wall that moves, so the air in front of it has to leave and more is drawn in behind. That is all there is to the
   gust under a falling slab, the dust it blows out and the wake it drags. MVX, MVY: the speed of what fills a square of air, MVN: 255 full of something moving, 254 it has just left */
function shoves(){if(mvAny){MVN.fill(0);MVX.fill(0);MVY.fill(0);mvAny=false;}if(!AIRM||!grav)return;mvAny=true;
  for(const b of bod.values()){if(b.still>8||abs(b.vx)+abs(b.vy)+abs(b.om)*b.rad<1)continue;for(const g of b.draw){if(F[g]!==2||B[g]!==b.id)continue;const c=CI[g];if(MVN[c]>15)continue;MVN[c]++;MVX[c]+=b.vx-b.om*((g/W|0)-b.y);MVY[c]+=b.vy+b.om*(g%W-b.x);}}}
function flow(){
  if(!(tick&1))shoves();
  if(rust){tell();NUM[26]=fbox?1:0;if(fbox)for(let q=0;q<4;q++)NUM[22+q]=fbox[q];NUM[27]=SOOT?1:0;RS.flow();flowing=NUM[15]>0;fbox=NUM[26]?[NUM[22],NUM[23],NUM[24],NUM[25]]:null;if(!NUM[27])SOOT=null;return;}
  if(!AIRM||!grav||!VV||VV.length!==TF.length){still();return;}if(tick&1)return;const dt=2,s=dt/4,P=PW,Q=PH2;
  // heat from fire, blasts and hot surfaces gets into the air
  let x0=1e9,y0=1e9,x1=-1,y1=-1;const grow=(a,b)=>{if(a<x0)x0=a;if(a>x1)x1=a;if(b<y0)y0=b;if(b>y1)y1=b;};
  for(let t=0;t<NT;t++){if(HRUN[t]!==1)continue;const ta=(t%TW)<<2,tb=(t/TW|0)<<2;for(let b=tb;b<tb+4&&b<Q;b++)for(let a=ta;a<ta+4&&a<P;a++){const c=b*P+a;if(BLK[c]||VV[c]<5)continue;const amb=AMB[Math.min(Hh-1,b*4+2)];let e=0,n=0;
      for(let y=b*4;y<b*4+4&&y<Hh;y++)for(let x=a*4,i=y*W+x;x<a*4+4&&x<W;x++,i++){const q=T[i];if(!q||PH[q]===3){e+=Math.min(9000,K[i])-amb;n++;}}
      if(!n)continue;e/=n;const d=e-TF[c];if(d>20+abs(TF[c])*.15||d<-20-abs(TF[c])*.15&&e<0){TF[c]+=d*.4;grow(a,b);}}}
  for(let t=0;t<NT;t++){if(RUN[t]!==1)continue;const ta=(t%TW)<<2,tb=(t/TW|0)<<2;for(let b=tb;b<tb+4&&b<Q;b++)for(let a=ta;a<ta+4&&a<P;a++){const c=b*P+a,own=MVN[c];let m=own,st=0,u=MVX[c],v=MVY[c];
      for(let y=b*4;y<b*4+4&&y<Hh;y++)for(let x=a*4,i=y*W+x;x<a*4+4&&x<W;x++,i++){const q=T[i];if(!q)continue;if(F[i]){if(F[i]===2&&own)continue;m++;st++;}else if(PH[q]!==3){m++;u+=VX[i];v+=VY[i];}}
      MVN[c]=0;if((m<4||own&&st<4)&&BLK[c])MVN[c]=254;if(!m||st>3)continue;u/=m;v/=m;const e=u*u+v*v;if(e>1&&m>8&&own){MVX[c]=u;MVY[c]=v;MVN[c]=255;grow(a,b);} /* only solid pieces: air slips through between loose grains */}}
  if(fbox){const [a0,b0,a1,b1]=fbox;for(let b=b0;b<b1;b++)for(let a=a0,c=b*P+a0;a<a1;a++,c++)if(TF[c]>2||TF[c]<-2||abs(FU[c])+abs(FV[c])>.09)grow(a,b);else if(a===a0||a===a1-1||b===b0||b===b1-1)FU[c]=FV[c]=TF[c]=FP[c]=0;}
  if(stormy){grow(0,0);grow(P-1,Q-1);}if(x1<0){still();return;}
  const old=fbox;x0=Math.max(0,x0-7);y0=Math.max(0,y0-7);x1=Math.min(P,x1+8);y1=Math.min(Q,y1+8);
  if(old)for(let b=old[1];b<old[3];b++)for(let a=old[0],c=b*P+a;a<old[2];a++,c++)if(a<x0||a>=x1||b<y0||b>=y1)FU[c]=FV[c]=TF[c]=FP[c]=FXN[c]=FYN[c]=0;
  fbox=[x0,y0,x1,y1];flowing=true;
  const sky=env.sky||stormy,sT=!sky&&!(edges&1),sR=!sky&&!(edges&2),sB=!(edges&4),sL=!sky&&!(edges&8); // a closed chamber has walls all round, the open air does not
  for(let b=y0;b<y1;b++)for(let a=x0,c=b*P+x0;a<x1;a++,c++)SOL[c]=MVN[c]===255?1:MVN[c]===254?0:BLK[c]||VV[c]<5?1:0;
  const at4=(A2,x,y)=>{x=x<x0?x0:x>x1-1?x1-1:x;y=y<y0?y0:y>y1-1?y1-1:y;let a=x|0,b=y|0;if(a>P-2)a=P-2;if(b>Q-2)b=Q-2;const f=x-a,g=y-b,c=b*P+a;return (A2[c]*(1-f)+A2[c+1]*f)*(1-g)+(A2[c+P]*(1-f)+A2[c+P+1]*f)*g;};
  if(SOOT){let left=0;const cc=F1;for(let b=y0;b<y1;b++)for(let a=x0,c=b*P+x0;a<x1;a++,c++){let v=SOL[c]?0:at4(SOOT,a-((FU[c]+(a?FU[c-1]:0))*.5+(env.sky?wind*(1.4-b/Q):0))*s,b-(FV[c]+(b?FV[c-P]:0))*.5*s);
      if(v>.004&&TF[c]<4200){const x=Math.min(W-1,a*4+(R()*4|0)),y=Math.min(Hh-1,b*4+(R()*4|0)),i=y*W+x;if(R()<v*1.4*(1-TF[c]/4600)&&!T[i]){put(i,SMOK,AMB[y]+Math.max(0,TF[c]));L[i]=900+R()*1500;A[i]=I.Si;v=Math.max(0,v-.0625);}}
      cc[c]=v;left+=v;}
    for(let b=y0;b<y1;b++)for(let c=b*P+x0;c<b*P+x1;c++)SOOT[c]=cc[c];if(left<.5)SOOT=null;}
  // the flow carries itself and its heat
  // rising air expands and cools; high up lies air that is warm for its height, so a cloud that gets there is no longer lighter and spreads out flat
  for(let b=y0;b<y1;b++){const wd=env.sky?wind*(1.4-b/Q):0,hi=Math.max(0,Math.min(1,(.56-b/Q)*3.2)),lapse=.8+34*hi*hi,cold=-.2*AMB[Math.min(Hh-1,b*4+2)];for(let a=x0,c=b*P+x0;a<x1;a++,c++){if(SOL[c]){F1[c]=F2[c]=F3[c]=0;continue;}const l=a?FU[c-1]:0,u=b?FV[c-P]:0,ur=b&&a<P-1?FV[c-P+1]:u,vr=a<P-1?FV[c+1]:FV[c],dl=a&&b<Q-1?FU[c+P-1]:l,dn=b<Q-1?FU[c+P]:FU[c];
    F1[c]=at4(FU,a-(FU[c]+wd)*s,b-(FV[c]+vr+u+ur)*.25*s);
    F2[c]=at4(FV,a-((FU[c]+l+dn+dl)*.25+wd)*s,b-FV[c]*s);
    const h=at4(TF,a-((FU[c]+l)*.5+wd)*s,b-(FV[c]+u)*.5*s),z=h/6000;F3[c]=h*(1-dt*(.0025+(z>0?.05*z*z*z:0)));if(F3[c]<60&&F3[c]>-60)F3[c]*=F3[c]>0?.997:.985;const up=(FV[c]+u)*.5*dt*lapse;if(up<0)F3[c]=Math.max(Math.min(F3[c],cold),F3[c]+up);else if(F3[c]<0)F3[c]=Math.min(0,F3[c]+up);}} // white-hot gas loses its heat fast by radiating it, cooler gas slowly
  for(let b=y0;b<y1;b++)for(let a=x0,c=b*P+x0;a<x1;a++,c++){TF[c]=F3[c];const dr=(abs(F3[c])<40?.982:.996)/(1+.007*Math.sqrt(F1[c]*F1[c]+F2[c]*F2[c])*dt);FU[c]=F1[c]*dr;FV[c]=F2[c]*dr;} // eddies too small to see eat up speed
  // weight: a parcel of air at temperature T among air at Ta is pushed by g (T - Ta) / (T + Ta)
  for(let b=y0;b<y1-1;b++){const am=AMB[Math.min(Hh-1,b*4+4)];for(let a=x0,c=b*P+x0;a<x1;a++,c++){const h=(TF[c]+TF[c+P])*.5;if(h>1||h<-1)FV[c]-=grav*G*dt*h/(2*am+h);}}
  if(stormy)blowAir(P,Q);
  // small eddies would be lost on a grid this coarse; this gives back a little of their spin
  for(let b=y0+1;b<y1-1;b++)for(let a=x0+1,c=b*P+x0+1;a<x1-1;a++,c++)F1[c]=(FV[c+1]-FV[c-1]-FU[c+P]+FU[c-P])*.5;
  for(let b=y0+2;b<y1-2;b++)for(let a=x0+2,c=b*P+x0+2;a<x1-2;a++,c++){const gx=abs(F1[c+1])-abs(F1[c-1]),gy=abs(F1[c+P])-abs(F1[c-P]),m=Math.sqrt(gx*gx+gy*gy);if(m<.004)continue;const v=abs(F1[c])-.15;if(v<=0)continue;const w=(F1[c]>0?v:-v)*.14*dt/m;FU[c]+=gy*w;FV[c]-=gx*w;}
  // walls let nothing through
  for(let b=y0;b<y1;b++)for(let a=x0,c=b*P+x0;a<x1;a++,c++){const o=SOL[c],m=MVN[c]===255;if(o||a<P-1&&SOL[c+1]||a===P-1&&sR){const r=a<P-1&&SOL[c+1],k=r&&MVN[c+1]===255;FU[c]=a===P-1||o&&!m||r&&!k?0:m&&k?(MVX[c]+MVX[c+1])*.5:m?MVX[c]:MVX[c+1];}if(o||b<Q-1&&SOL[c+P]||b===Q-1&&sB){const r=b<Q-1&&SOL[c+P],k=r&&MVN[c+P]===255;FV[c]=b===Q-1||o&&!m||r&&!k?0:m&&k?(MVY[c]+MVY[c+P])*.5:m?MVY[c]:MVY[c+P];}}
  // pressure settles until as much air enters every square as leaves it
  const big=(x1-x0)*(y1-y0),its=big>16000?14:22;
  for(let it=0;it<its;it++){for(let k=0;k<2;k++)for(let b=y0;b<y1;b++)for(let a=x0+((x0+b+k)&1),c=b*P+a;a<x1;a+=2,c+=2){if(SOL[c])continue;let n=0,p=0;
      if(a>0){if(!SOL[c-1]){n++;p+=FP[c-1];}}else if(!sL)n++;if(a<P-1){if(!SOL[c+1]){n++;p+=FP[c+1];}}else if(!sR)n++;
      if(b>0){if(!SOL[c-P]){n++;p+=FP[c-P];}}else if(!sT)n++;if(b<Q-1){if(!SOL[c+P]){n++;p+=FP[c+P];}}else if(!sB)n++;
      if(!n)continue;const dv=FU[c]-(a?FU[c-1]:0)+FV[c]-(b?FV[c-P]:0);FP[c]+=((p-dv)/(n+.001)-FP[c])*1.75;}}
  for(let b=y0;b<y1;b++)for(let a=x0,c=b*P+x0;a<x1;a++,c++){if(SOL[c])continue;const p=FP[c];if(a<P-1){if(!SOL[c+1])FU[c]-=FP[c+1]-p;}else if(!sR)FU[c]+=p;if(b<Q-1){if(!SOL[c+P])FV[c]-=FP[c+P]-p;}else if(!sB)FV[c]+=p;}
  for(let b=y0;b<y1;b++)for(let a=x0,c=b*P+x0;a<x1;a++,c++){if(SOL[c]){FXN[c]=FYN[c]=0;continue;}const cl=v=>v>8?8:v<-8?-8:v;FXN[c]=cl((FU[c]+(a?FU[c-1]:0))*.5);FYN[c]=cl((FV[c]+(b?FV[c-P]:0))*.5);}
  // a strong wind along loose ground lifts dust
  for(let b=y0;b<y1-1;b++)for(let a=x0,c=b*P+x0;a<x1;a++,c++){if(SOL[c]||!SOL[c+P])continue;const v=abs(FXN[c])+abs(FYN[c])*.5;if(v<1.4||R()*512>v*v*v)continue;const x=Math.min(W-1,a*4+(R()*4|0));
    for(let y=b*4;y<b*4+8&&y<Hh;y++){const i=y*W+x,t=T[i];if(!t||PH[t]===3)continue;if(!F[i]&&(t===I.SAND||t===SOIL||t===I.ASH||t===I.STONE)&&!(L[i]>0&&t===SOIL)&&stateOf(t,K[i],i)===1){put(i,SMOK,Math.max(K[i],AMB[y]+TF[c]));A[i]=t;L[i]=500+R()*700;}break;}}
}
const blowy=c=>flowing&&abs(FXN[c])+abs(FYN[c])>.22;
// a cloud of gas moves with the air around it, slipping between other gas on the way
function drift(i,x,y,u,w){const dx=Math.floor(u+R()),dy=Math.floor(w+R()),n=Math.max(abs(dx),abs(dy));if(!n)return false;let to=-1;for(let q=1;q<=n;q++){const p=x+Math.round(dx*q/n),r=y+Math.round(dy*q/n);if(p<0||r<0||p>=W||r>=Hh){if(stormy&&env.sky&&(T[i]===CLOUD||T[i]===VAPR)&&r>=0&&r<Hh){const j=r*W+(p<0?W-1:0);if(!T[j])swap(i,j);return true;} /* the weather goes round the world */if(env.sky||edges&&beyond(p,r)){T[i]=0;K[i]=AMB[y];return true;}break;}const j=r*W+p,t=T[j];if(!t)to=j;else if(F[j]||PH[t]!==3&&stateOf(t,K[j],j)!==3)break;}if(to>=0)swap(i,to);return true;}
// big blasts are remembered for a while, for the rumble and for lightning in the ash; the marker just floats along with the air
function blastMark(x,y,r){if(plumes.length>3)plumes.shift();plumes.push({x,y,r,age:0,life:320+r*4});}
function plume(){flow();for(const p of plumes){p.age++;if(flowing){const c=Math.max(0,Math.min(PH2-1,p.y>>2))*PW+Math.max(0,Math.min(PW-1,p.x>>2));p.x+=FXN[c];p.y+=FYN[c];}}plumes=plumes.filter(p=>p.age<p.life&&p.y>0);}
