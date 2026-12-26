/* ---------- acid rain ----------
   Water, damp air and cloud carry the acid they have taken up in L: 100 is what one grain of sulfur dioxide or nitrogen dioxide makes. Nothing else decides where acid rain falls:
   fumes rise and mix into the air, cloud takes them up, the drops keep what they hold, and every grain that is eaten away uses up its share. */
const LIME=I.LIME,FUME=new Uint8Array(N);FUME[I.SO2]=FUME[I.NO2]=1;FUME[I.CO2]=2;
STR[LIME]=[8000,800];
const pH=i=>-Math.log10(10**-5.6+Math.max(0,L[i])*1e-4),moist=t=>t===WATER||t===VAPR||t===CLOUD;
// a drop next to fumes: sulfur and nitrogen oxides go all the way in, carbon dioxide only gives soda water, a weak acid
function takeUp(i,n){const g=FUME[T[n]];if(!g)return;if(g===1){L[i]+=100;put(n,0);}else if(L[i]<1){L[i]=1;if(R()<.01)put(n,0);}}
const outdoors=(i,x,y)=>R()<.5&&mix(i,x,y);
for(const k of ['SO2','NO2','CO2'])spec(k,(i,x,y)=>{if(FUME[T[i]]===1&&airy()){const n=nb(x,y);if(n>=0&&T[n]===VAPR&&R()<.006){T[n]=CLOUD;L[n]+=100;put(i,0);return true;}} // acid haze: moisture gathers on it
  return outdoors(i,x,y);});
// how much acid eats one grain away. From real amounts: a grain of sulfur holds 64 mmol/cm3, the same grain of limestone 27, of concrete 8 (only its lime dissolves), of iron 141
const EATEN=[];EATEN[LIME]=42;EATEN[I.CONC]=12;EATEN[I.CSTN]=25;EATEN[I.CEMT]=26;EATEN[I.PLANT]=25;EATEN[I.SEED]=40;EATEN[26]=EATEN[I.STEEL]=30;
for(const [m,q] of [['Zn',170],['Mg',112],['Mn',210],['Cd',120],['Co',235],['Ni',235],['Sn',95]])EATEN[I[m]]=q;
function eat(i,n){const t=T[n],q=t===I.ASH&&A[n]===20?92:EATEN[t];if(!q||L[i]<.02||t===I.PLANT&&L[i]<4)return;
  const metal=METAL[t]||t===I.STEEL,u=Math.min(L[i],L[i]*(metal?.12:.35));L[i]-=u;if(R()*q>u)return;wake(n);const k=K[n];
  if(t===26||t===I.STEEL){const f=F[n];put(n,I.RUST,k);F[n]=f;} // the acid is given back as the iron rusts on, so a little goes a long way
  else if(t===LIME)put(n,I.CO2,k);else if(t===I.CONC)put(n,R()<.6?I.SAND:0,k); // the cement goes, the sand in it falls out
  else if(t===I.PLANT||t===I.SEED){put(n,SOIL,k);L[n]=1;}
  else if(METAL[t]){put(n,1,k);const s=brine(t,16);put(i,s[0],K[i]);A[i]=s[1]||0;L[i]=s[2]||0;}
  else put(n,0,k);if(F[n]&&T[n]!==I.RUST)F[n]=0;}
function acid(){
  for(let y=tick&7;y<Hh;y+=8)for(let i=y*W,e=i+W,x=0;i<e;i++,x++){const t=T[i];
    if(!t)continue;if(t===WATER){if(!L[i]&&(x+(tick>>3)&7))continue; /* clean water is reached by its sour neighbours, and only has to look for carbon dioxide itself */const n=nb(x,y);if(n<0)continue;const u=T[n];if(!u)continue;
      if(u===WATER){const d=L[i]-L[n];if((d>.01||d<-.01)&&stateOf(WATER,K[i],i)===2){const m=(L[i]+L[n])/2;L[i]=L[n]=m;}}
      else if(stateOf(WATER,K[i],i)===2){if(FUME[u]===2)takeUp(i,n);else if(L[i]>0)eat(i,n);}}
    // sulfurous and nitric acid thin out in plenty of water
    else if((t===I.ACID&&A[i]===16||t===I.NITRIC)&&y&&y<Hh-1&&x&&x<W-1){let w=0;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++)if(x+a>=0&&x+a<W&&y+b>=0&&y+b<Hh&&T[i+a+b*W]===WATER)w++;if(w>30){put(i,WATER,K[i]);L[i]=100;}}}}
