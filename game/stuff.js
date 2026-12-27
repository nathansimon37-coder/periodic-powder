/* ---------- quartz, water gel, fizz, frost, heat pipes, sparks through air, thermistors, yeast, vines, colored light ---------- */
const {QRTZ,CERA,WGEL,FIZZ,HOAR,FOGG,INSL,HPIP,TESC,ETRD,PTCT,NTCT,SAWD,YEAST,VINE,FILT,LCRY}=I;
STR[QRTZ]=[9000,480];STR[CERA]=[21000,2600];STR[HOAR]=[40,20];STR[INSL]=[60,60];STR[HPIP]=[3000,2000];STR[SAWD]=[60,20];STR[VINE]=[500,300];STR[FILT]=[4000,900];STR[LCRY]=[4000,900];STR[TESC]=[2600,2600];STR[ETRD]=[10000,8000];STR[WGEL]=[20,10];STR[YEAST]=[20,10];
for(const [k,v] of [[QRTZ,95],[CERA,370],[INSL,.01],[HPIP,120],[ETRD,400],[VINE,1]])YOUNG[k]=v;
for(const [k,v] of [[QRTZ,.5],[CERA,.5],[HOAR,.08],[INSL,.6],[SAWD,.5],[WGEL,.05]])SLICK[k]=v;
FRAG.add(QRTZ);FRAG.add(CERA);CO[INSL]=.0012;CO[ETRD]=.7;TINTED[FILT]=TINTED[LCRY]=TINTED[WGEL]=1;SET[FILT]=2;SET[LCRY]=0;SET[WGEL]=0;
for(const t of [TESC,LCRY]){PART[t]=CD[t]=WP[t]=FED[t]=1;PAD[t]=5;}for(const t of [PTCT,NTCT]){PART[t]=CD[t]=WP[t]=FED[t]=1;}WP[ETRD]=1;SET[PTCT]=SET[NTCT]=373;
const thermOpen=j=>T[j]===PTCT?K[j]<(L[j]||373):K[j]>(L[j]||373);
const firmAt=j=>{const t=T[j];return t&&PH[t]!==3&&stateOf(t,K[j],j)===1;};
const airP=c=>Math.max(.02,PT[c]);

/* Quartz: a sudden change of pressure cracks it, a slow one does not, because then all of it is squeezed alike. A smaller jolt makes a voltage, which is what runs quartz clocks and gas lighters. L is the pressure it has got used to. */
spec('QRTZ',(i,x,y)=>{if(!F[i])return;const c=CI[i],a=x>>2,b=y>>2;let p=null;for(const e of [c,a?c-1:-1,a<PW-1?c+1:-1,b?c-PW:-1,b<PH2-1?c+PW:-1])if(e>=0&&!BLK[e]){const v=AP[e]+(regions?RP[e]:0);if(p===null||abs(v)>abs(p))p=v;}
  if(p===null)return;const d=abs(p-L[i]);L[i]+=(p-L[i])*.08;if(d>9&&R()<.2){F[i]=0;L[i]=0;VX[i]=(R()-.5)*2;VY[i]=(R()-.5)*2;heard('shatter',x,y,2,0);return;}
  if(d>.6&&R()<.3){const n=nb(x,y);if(n>=0&&CD[T[n]]&&T[n]!==WATER&&!C[n]&&(!FED[T[n]]||feed(i,n)))C[n]=4;}});

/* Water gel: L is how much of the dry powder is in this grain, 1 when dry. A grain that takes in water shares its powder with it, so one dry grain ends as some twenty wet ones, and drying gives the water back. */
const GELMIN=.027;
spec('WGEL',(i,x,y)=>{if(!L[i])L[i]=1;const n=nb(x,y);if(n>=0){const u=T[n];
    if(u===WATER&&L[i]>GELMIN*2&&K[i]<360&&K[n]<373&&stateOf(WATER,K[n],n)===2&&R()<.35){const k=(K[i]+K[n])/2,v=L[i]/2;put(n,WGEL,k);L[n]=v;L[i]=v;K[i]=k;wake(i);wake(n);}
    else if(u===WGEL&&L[n]){const m=(L[i]-L[n])*.25;L[i]-=m;L[n]+=m;if(abs(m)>.01)wake(i);
      if(L[i]<.97&&(K[i]>372||K[i]>300&&R()<.02)&&R()<.03&&L[i]+L[n]<=1){const e=emptyNb(x,y);if(e>=0){L[n]+=L[i];put(i,K[i]>372?WATER:VAPR,K[i]>372?Math.max(376,K[i]):K[i]);return true;}}}}
  const w=L[i]>.9?0:Math.max(1,Math.min(9,Math.round(-Math.log2(L[i])*2)));if(A[i]!==w)A[i]=w;});

/* Sparkling water: water holds about its own volume of carbon dioxide for every atmosphere of pressure on it. L is how many volumes are in it. Open the bottle and the pressure no longer keeps them there. */
// a bubble rises through the liquid and whatever gas lies on it to the first place that is free
function letOut(i,t,k){const up=grav>=0?-W:W,way=[];let j=i;for(;;){j+=up;if(way.length>500||j<0||j>=NC)return false;if(!T[j]){way.push(j);break;}if(F[j])return false;const s=stateOf(T[j],K[j],j);if(s===1)return false;way.push(j);
    if(s===3&&R()<.6){const x=j%W,e=j+(R()<.5?-1:1);if(x>0&&x<W-1&&(!T[e]||!F[e]&&stateOf(T[e],K[e],e)===3)){way.push(e);j=e;if(!T[e])break;}}}
  for(let q=way.length-1;q>0;q--){swap(way[q],way[q-1]);wake(way[q]);}put(way[0],t,k);wake(way[0]);return true;}
const FIZZY=4,fizz0=i=>{if(!L[i])L[i]=FIZZY;};
spec('FIZZ',(i,x,y,s)=>{if(s!==2){if(s===3||L[i]<.3){const k=K[i];put(i,WATER,k);return true;}return;}fizz0(i);const p=airP(CI[i])*Math.exp((293-K[i])/45),n=nb(x,y);if(n<0)return;
  if(T[n]===FIZZ){fizz0(n);const m=(L[i]-L[n])*.25;L[i]-=m;L[n]+=m;}
  const over=L[i]-p;if(over>0){wake(i);const seat=T[n]&&T[n]!==FIZZ&&T[n]!==WATER&&PH[T[n]]!==3?6:1,stir=Math.min(6,1+3*(abs(VX[i])+abs(VY[i])));if(R()<.006*over*seat*stir&&L[i]>=1){const e=emptyNb(x,y);let ok=false;if(e>=0){put(e,I.CO2,K[i]);ok=true;}else{ok=letOut(i,I.CO2,K[i]);}if(ok){L[i]-=1;tally('fire',x,y,.05);}}}
  if(L[i]<=p+.25||L[i]<.3){const k=K[i];put(i,WATER,k);return true;}});
rx('H2O','CO2',{p:.02,when:(i,j)=>PT[CI[j]]>2.2&&stateOf(WATER,K[i],i)===2,fn:(i,j)=>{const k=K[i];put(i,FIZZ,k);L[i]=1.3;put(j,0,K[j]);}});
rx('FIZZ','CO2',{p:.02,when:(i,j)=>PT[CI[j]]>2.2&&L[i]<PT[CI[j]]-1,fn:(i,j)=>{fizz0(i);L[i]+=1;put(j,0,K[j]);}});

/* Frost: on anything below freezing, damp air skips the water and grows as ice straight away. */
const frosts=(i,j)=>{if(j<0||K[j]>270||!T[j]||T[j]===VAPR||T[j]===CLOUD||T[j]===FOGG||PH[T[j]]===3||!firmAt(j)||HARD[T[j]]&&T[j]!==I.ADAM||F[j]===0&&T[j]!==HOAR)return false;K[j]=Math.min(272,K[j]+1.5);const k=Math.min(269,K[j]);put(i,HOAR,k);F[i]=1;wake(i);return true;};
spec('HOAR',(i,x,y)=>{if(K[i]>273.2){put(i,WATER,Math.max(274,K[i]));return true;}if(!F[i]){return;}if(R()<.03){let on=0;for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a>=0&&b>=0&&a<W&&b<Hh&&F[b*W+a]&&firmAt(b*W+a))on++;}if(!on)F[i]=0;}});
spec('FOGG',(i,x,y)=>{const n=nb(x,y);if(frosts(i,n))return true;if(K[i]>330||K[i]>283&&HU[CI[i]]<holds(K[i])*.7&&R()<.0009*Math.exp((K[i]-283)/12)){T[i]=VAPR;L[i]=0;return true;}});

/* A heat pipe is a hollow metal tube with a little liquid in it. The liquid boils at the hot end and settles at the cold one, so heat crosses the whole length at once. Frozen, it is only a metal tube. */
spec('HPIP',(i,x,y)=>{if(K[i]<274)return;for(let q=0;q<3;q++){const d=R()*4|0;let j=i,a=x,b=y,n=0;const far=1+(R()*70|0);while(n<far){a+=DX[d];b+=DY[d];if(a<0||b<0||a>=W||b>=Hh||T[b*W+a]!==HPIP)break;j=b*W+a;n++;}if(j===i)continue;const m=(K[i]-K[j])*.45;if(abs(m)<.2)continue;K[i]-=m;K[j]+=m;warm(i);warm(j);wake(i);if(abs(m)>2)wake(j);}});

/* Sparks through gas. A spark jumps further where the air is thin, and it goes for metal that sticks out. */
const sparkFar=(c,r)=>Math.min(220,r/Math.max(.12,Math.min(8,airP(c))));
const thinAt=j=>{const t=T[j];return !t||PH[t]===3||GASY(t)||stateOf(t,K[j],j)===3;};
function arc(x0,y0,x1,y1,hot,w){const n=Math.max(2,Math.hypot(x1-x0,y1-y0)/4|0),pts=[[x0,y0]];for(let q=1;q<n;q++)pts.push([x0+(x1-x0)*q/n+(R()-.5)*4,y0+(y1-y0)*q/n+(R()-.5)*4]);pts.push([x1,y1]);bolts.push({p:pts,l:.55,w});
  for(let q=1;q<pts.length;q++){const [a,b]=pts[q-1],[c,d]=pts[q],m=Math.max(abs(c-a),abs(d-b),1);for(let z=0;z<m;z++){const u=Math.round(a+(c-a)*z/m),v=Math.round(b+(d-b)*z/m);if(u<0||v<0||u>=W||v>=Hh)continue;const j=v*W+u;if(!thinAt(j))continue;if(NOBLE[T[j]])L[j]=16;const t=T[j],ig=IG[t]?IG[t===FVAP?A[j]:t]+400:0;K[j]=Math.max(K[j],hot,ig||0);warm(j);wake(j);}}
  for(const p of folk)if(!p.dead){for(const [a,b] of pts)if(abs(a-p.x)<3&&b<=p.y+1&&b>p.y-10){hurt(p,9,'a spark');goLimp(p,(R()-.5)*1.5,-.6);break;}}}
let coils=[],rods=[],arcAt=new Map();
spec('TESC',i=>{if(heatOut(i))return true;if(A[i]){A[i]--;wake(i);coils.push(i);}return true;});
spec('ETRD',i=>{if(F[i]!==1)return;if(C[i]===3)rods.push(i);});
function tesla(){const l=coils;coils=[];if(!l.length)return;const all=new Set(l),seen=new Set();for(const g of l){if(seen.has(g)||T[g]!==TESC)continue;const m=[g];seen.add(g);for(let q=0;q<m.length;q++)for(const j of four(m[q]))if(j>=0&&all.has(j)&&!seen.has(j)){seen.add(j);m.push(j);}
    if(R()>.3)continue;let top=Hh;for(const c of m)top=Math.min(top,c/W|0);const head=m.filter(c=>(c/W|0)<top+3),s=head[R()*head.length|0],x=s%W,y=s/W|0,far=sparkFar(CI[Math.max(0,s-4*W)],26+Math.min(70,Math.sqrt(m.length)*3));let best=null,bs=1e9;
    for(let q=0;q<26;q++){const h=R()*6.283,dx=Math.cos(h),dy=Math.sin(h);let a=x,b=y,d=0,out=false,cost=0;for(;d<far;d++){a=Math.round(x+dx*d);b=Math.round(y+dy*d);if(a<0||b<0||a>=W||b>=Hh)break;const j=b*W+a;if(T[j]===TESC){if(out)break;continue;}out=true;cost+=NOBLE[T[j]]||T[j]===PLAS?.35:1;if(!thinAt(j)){const v=cost*(CD[T[j]]===1?.45:1)*(.4+R()*1.3);if(v<bs){bs=v;best=[a,b,j];}break;}}
      if(d>=far&&cost<d*.75||best===null&&d>=far&&q>20){const v=cost<d*.75?cost*(.6+R()):1e8;if(v<bs){best=[a,b,-1];bs=v;}}}
    if(tick%4===0)for(let b=Math.max(0,y-far|0);b<Math.min(Hh,y+far);b++)for(let a=Math.max(0,x-far|0);a<Math.min(W,x+far);a++){const j=b*W+a;if(NOBLE[T[j]]){L[j]=30;wake(j);}} /* the field alone lights a gas tube, no wire needed */
    if(!best)continue;const [a,b,j]=best;arc(x,y,a,b,2400,.45);heard('crack',x,y,2,0);flash=Math.min(1,flash+.012);if(j>=0){const t=T[j];lightCord(j);if(CD[t]&&!C[j]&&(!FED[t]||feed(s,j)))C[j]=4;if(EX[t]||IG[t]&&!METAL[t])K[j]=Math.max(K[j],(EX[t]?EX[t][0]:IG[t])+200);else if(!HARD[t])K[j]+=t===WATER?6:40;warm(j);wake(j);emp(a,b,.05);}}}
// two electrodes with a gap between them: a pulse that reaches one jumps the gap, and turns what is in it to plasma
function arcs(){const l=rods;rods=[];if(!l.length)return;const from=new Set(),keyOf=g=>{const p=joined(g,4000);let k=g;for(const c of p)if(c<k)k=c;return[k,p];};
  for(const g of l){if(from.has(g))continue;const [k,p]=keyOf(g);for(const c of p)from.add(c);if(tick-(arcAt.get(k)??-99)<12)continue;const own=new Set(p);let best=null,bs=1e9;
    for(let q=0;q<Math.min(400,p.length*4);q++){const s=p[R()*p.length|0],x=s%W,y=s/W|0,h=q<p.length*2?(R()*4|0)*Math.PI/2:R()*6.283,dx=Math.cos(h),dy=Math.sin(h);let out=false;const far=sparkFar(CI[s],46);for(let d=1;d<far;d++){const a=Math.round(x+dx*d),b=Math.round(y+dy*d);if(a<0||b<0||a>=W||b>=Hh)break;const j=b*W+a;if(own.has(j)){if(out)break;continue;}if(thinAt(j)){out=true;continue;}if(T[j]===ETRD&&out&&d<bs){bs=d;best=[x,y,a,b,j];}else if(out&&d<far*.6&&!FED[T[j]]&&(METAL[T[j]]||METALLIC[T[j]])&&d*.7<bs){bs=d*.7;best=[x,y,a,b,j];}break;}}
    if(!best)continue;const [x,y,a,b,j]=best,[k2]=T[j]===ETRD?keyOf(j):[-1];bs=Math.hypot(a-x,b-y);if(tick-(arcAt.get(k2)??-99)<12)continue;arcAt.set(k,tick);if(k2>=0)arcAt.set(k2,tick);else for(let v=-3;v<4;v++)for(let u=-3;u<4;u++){const m=j+v*W+u;if(a+u>=0&&a+u<W&&m>=0&&m<NC&&T[m]&&T[m]!==ETRD&&!HARD[T[m]]&&!thinAt(m)){K[m]=Math.min(6000,K[m]+260);warm(m);wake(m);}} /* where an arc lands on metal it melts it: that is welding */if(arcAt.size>200)arcAt.clear();arc(x,y,a,b,9800,.8);
    for(let q=1;q<bs;q++){const i=Math.round(y+(b-y)*q/bs)*W+Math.round(x+(a-x)*q/bs);if(!T[i]){put(i,PLAS,9800);wake(i);}}heard('crack',x,y,3,0);tally('hum',x,y,4);if(!C[j])C[j]=4;}}

spec('SAWD',smoulder(510,.07,170));
/* Yeast eats starch and sugar where it is warm, and gives off carbon dioxide: that is what makes dough rise. It doubles fastest at some 32 degrees and dies above 55. */
const YFOOD=new Uint8Array(N);for(const t of [I.STAR,I.OOBL,I.HONEY,I.KETC])YFOOD[t]=1;
spec('YEAST',(i,x,y)=>{if(A[i]===1)return;if(K[i]>328){if(R()<.05)A[i]=1;return;}if(K[i]<277)return;const q=Math.exp(-(((K[i]-305)/11)**2));if(R()>.05*q)return;const n=nb(x,y);if(n<0||!YFOOD[T[n]]||F[n]===2)return;wake(i);
  if(R()<.35){const k=K[n];put(n,YEAST,k);}const e=emptyNb(x,y);if(e>=0)put(e,I.CO2,K[i]);else letOut(i,I.CO2,K[i]);});

/* Vines climb: a new shoot only grows where it can hold on to something solid. L is what it has to grow with, and water gives it more. */
const vineBurn=smoulder(520,.02,90),holdsVine=(x,y)=>{for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const j=b*W+a;if(T[j]!==VINE&&F[j]&&firmAt(j))return true;}return false;};
spec('VINE',(i,x,y,s)=>{if(!L[i])L[i]=60;if(vineBurn(i,x,y,s)||T[i]!==VINE)return true;if(!F[i]||K[i]<278||K[i]>318||R()>.02)return;
  const w=nb(x,y);if(w>=0&&L[i]<20&&(T[w]===WATER&&K[w]<330||T[w]===SOIL&&L[w]>1)){if(T[w]===WATER)put(w,0,K[w]);else L[w]--;L[i]+=60;}
  if(L[i]<2)return;let best=-1,bs=-9;for(let q=0;q<5;q++){const n=nb(x,y);if(n<0||T[n]&&T[n]!==VAPR)continue;const a=n%W,b=n/W|0;let m=0;for(let d=0;d<8;d++){const u=a+DX[d],v=b+DY[d];if(u>=0&&v>=0&&u<W&&v<Hh&&T[v*W+u]===VINE)m++;}if(m>2||!holdsVine(a,b)&&(m!==1||R()>.12))continue;const v=(y-b)*2*(grav||1)-m*.5+R();if(v>bs){bs=v;best=n;}}
  if(best>=0){const give=R()<.12?L[i]/2:L[i]-1;put(best,VINE,K[i]);F[best]=1;L[best]=Math.max(1,give-1);L[i]=Math.max(1,L[i]-give);wake(best);}
  else{const n=nb(x,y);if(n>=0&&T[n]===VINE&&L[n]<L[i]){const m=(L[i]-L[n])/2;L[i]-=m;L[n]+=m;}}});

/* Colored glass lets its own color through and swallows the rest. The display crystal is clear for as long as pulses come in and dark without them, the way the dots of a screen work. */
const FWAVE=[null,null,[0,1,2],[2,3,4],[3,4,5],[5,6],[6,7],[7,8]];
const clearTo=(j,q)=>T[j]===FILT?(!FWAVE[A[j]]?.9:FWAVE[A[j]].includes(q)?.995:.45):T[j]===LCRY?(A[j]?.998:0):1;
const milky=(j,dx,dy)=>{const h=(HASH[(j*13+7)&4095]-.5)*1.1,c=Math.cos(h),s=Math.sin(h);return[dx*c-dy*s,dx*s+dy*c];}; // loose quartz: light is thrown about by every grain it meets
spec('LCRY',i=>{if(heatOut(i))return true;if(A[i]){A[i]--;wake(i);}return true;});
const stuffStep=()=>{tesla();arcs();};
const stuffCol=(t,a)=>t>=EXOT?oddCol(t,a):t===FILT?(LASER[(a||1)-1]||LASER[0])[2].map(v=>v*.8+20):t===LCRY?(a?[120,235,255].map(v=>v*Math.min(1,.45+a*.05)):[26,34,44]):[250-a*14,250-a*7,250];
const stuffName=i=>{const t=T[i],a=A[i];return t>=EXOT?oddName(i):t===FILT?`${(LASER[(a||1)-1]||LASER[0])[0]} light filter`:t===LCRY?`Display crystal, ${a?'on':'off'}`:L[i]>.9||!L[i]?'Water gel, dry':`Water gel, holds ${Math.round(1/L[i]-1)} times its size in water`;};
