/* ---------- surfaces: every grain of a solid gets its own shade from a handful, like a pixel-art block. Kinds of material differ in how strong the
   shades are, how far they lean to a warmer or cooler tone, and whether neighbours share a shade along a line (wood, rolled metal) or in small clumps (rock) ---------- */
const TX=[],HX=[],TS=64;
const LOOK2={}; // [contrast, colour shift, runs across, runs down, clumps, bright specks]
{const v=(keys,...a)=>keys.split(' ').forEach(k=>LOOK2[k]=a);
  v('STEEL STAIN',.24,.09,.25,0,.1,.03);v('WOOD',.3,.1,.86,0,0,0);v('PLANT',.42,.2,0,.2,.2,.04);v('STONE',.3,.05,.2,.1,.4,0);v('GLASS',.14,.05,0,0,.15,.05);v('CONC CSTN WCON LIME',.3,.03,0,0,.35,.05);v('CLAY WAX SOAP RESS',.12,.05,0,0,.5,0);v('SPNG',.55,.08,0,0,.25,0);v('BRIK DCLA',.3,.08,0,0,.3,.02);v('SFOM',.22,.04,0,0,.1,.12);v('WICK',.3,.04,0,.6,0,0);v('SOIL SAND ASH SALT RUST CEMT',.3,.08,0,0,.15,.02);
  v('FUSE DCORD',.42,.1,0,0,0,.12);v('TNT GUN FUEL',.3,.08,.5,0,0,0);v('BRONZE BRASS Cu Au',.24,.12,.15,0,.15,.05);v('MAGN BATT',.18,.08,.3,0,0,.03);v('H2O',.12,.06,0,0,.3,.04);v('C U Os',.38,.08,0,0,.3,.05);v('Bi',.4,.55,.2,.2,.2,.05);
  v('DIAM DILI KRYP TIB ICE9 PHIL ENER',.45,.16,0,0,.35,.09);v('VIB ADAM NAQ EEZO MITH BESK UNOB',.3,.14,.25,0,.2,.05);}
function surface(t){
  if(TX[t])return TX[t];const n=TS*TS,o=new Float32Array(n),h=new Float32Array(n),key=M[t].key||M[t].sym;let sd=t*7919+13;const rn=()=>(sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff;for(let q=0;q<9;q++)rn();
  if(key==='WALL'){for(let i=0;i<n;i++)o[i]=(i%8===0||(i>>6)%8===0)?1.35:.9;HX[t]=h;return TX[t]=o;}
  const [amp,hue,ax,ay,cl,sp]=LOOK2[key]||(METAL[t]?[.18+.03*(t%4),.05+.03*(t%3),t%2?.3:.1,0,t%3*.12,.03]:t<=NZ?[.36,.14,0,0,.3,.04]:[.28,.08,0,0,.2,.02]);
  const tone=[-.5,-.27,-.1,.08,.26,.48],pick=()=>{const r=rn();return r<.1?0:r<.28?1:r<.52?2:r<.76?3:r<.92?4:5;},id=new Uint8Array(n);
  for(let i=0;i<n;i++)id[i]=pick();
  for(let y=0,o=0;y<TS;y++,o=rn()*TS|0)for(let e=0;e<TS;e++){const x=(e+o)%TS,i=y*TS+x,r=rn(),l=y*TS+(x+TS-1)%TS,u=(y+TS-1)%TS*TS+x;if(r<ax)id[i]=id[l];else if(r<ax+ay)id[i]=id[u];else if(r<ax+ay+cl)id[i]=id[rn()<.5?l:u];}
  let m=0;for(let i=0;i<n;i++){const bright=rn()<sp;o[i]=1+tone[id[i]]*amp+(rn()-.5)*amp*.18+(bright?amp*.7:0);h[i]=(rn()-.5)*hue+(tone[id[i]])*hue*.7;m+=o[i];}
  m/=n;for(let i=0;i<n;i++)o[i]=Math.max(.55,Math.min(1.4,o[i]/m*.98));
  HX[t]=h;return TX[t]=o;}
// a loose piece carries its pattern along as it falls and turns
let tb=null,tbi=-1,tc=1,tsn=0,lean=0; // lean: this grain's shift towards warm (+) or cool (-)
const grain=(i,x,y,t)=>{const p=surface(t),q=HX[t];let j=(y&63)*TS+(x&63);if(F[i]!==2){lean=q[j];return p[j];}
  if(B[i]!==tbi){tbi=B[i];tb=bod.get(tbi)||null;if(tb){if(tb.u0===undefined){tb.u0=tb.x;tb.v0=tb.y;tb.t0=tb.th;}const a=tb.th-tb.t0;tc=Math.cos(a);tsn=Math.sin(a);}}
  if(!tb){lean=q[j];return p[j];}const dx=x-tb.x,dy=y-tb.y;j=(Math.round(tc*dy-tsn*dx+tb.v0)&63)*TS+(Math.round(tc*dx+tsn*dy+tb.u0)&63);lean=q[j];return p[j];};
