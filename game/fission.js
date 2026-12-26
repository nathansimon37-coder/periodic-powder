/* ---------- a chain reaction, worked out through the fuel itself ----------
   A real one is over in a millionth of a second, so it runs its whole course within one tick. Neutrons spread cell by cell through whatever is there: fuel
   splits and sets free about three for each it takes, beryllium and heavy metal send them back, boron and cadmium swallow them, and at the surface they leak away.
   Nothing decides beforehand that it will explode: a lump that loses more than it makes just dies out. In one that gains, every grain gives off the
   energy of what split in it, that energy drives the core apart, and the thinner it gets the more neutrons slip out, until the reaction stops by itself.
   So shape, size, surroundings and kind of fuel settle how much of it burns. */
let going=null,lumpOff=0; // a chain reaction that has run away in this tick; when to look at a lump again that was too small
const PER=2.9,TAKE=new Float32Array(N);for(let t=1;t<=118;t++)if(FIS[t])TAKE[t]=.6*Math.pow(FIS[t],2.45); // neutrons per split; chance to be taken in one cell
const PUSH=.02,GRAIN=.6; // how hard the energy drives the core apart; this much of a grain wholly split reaches 62 cells
function lumpOf(i){ // all fuel within a few cells of each other
  const seen=new Set([i]),q=[i];let x0=W,x1=0,y0=Hh,y1=0;for(let n=0;n<q.length&&q.length<26000;n++){const x=q[n]%W,y=q[n]/W|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
    for(let b=Math.max(0,y-2);b<=Math.min(Hh-1,y+2);b++)for(let a=Math.max(0,x-2);a<=Math.min(W-1,x+2);a++){const j=b*W+a;if(TAKE[T[j]]&&!seen.has(j)){seen.add(j);q.push(j);}}}
  return{q,x0:Math.max(0,x0-5),x1:Math.min(W-1,x1+5),y0:Math.max(0,y0-5),y1:Math.min(Hh-1,y1+5)};}
function runaway(i){const l=lumpOf(i),w=l.x1-l.x0+3,h=l.y1-l.y0+3,m=w*h;let f=new Float64Array(m),g=new Float64Array(m);const take=new Float32Array(m),lose=new Float32Array(m).fill(1),burnt=new Float64Array(m),cells=[];
  for(let y=l.y0;y<=l.y1;y++)for(let x=l.x0;x<=l.x1;x++){const j=y*W+x,t=T[j],c=(y-l.y0+1)*w+x-l.x0+1,open=!t||stateOf(t,K[j],j)===3;cells.push(c);take[c]=open?0:TAKE[t];lose[c]=open?.5:take[c]?.004:ABS[t]>.05?ABS[t]:t===4||t===6||t===74||t===92||t===82||t===83||METAL[t]?.03:.14;if(take[c])f[c]=1;}
  let sum=l.q.length,size=1,speed=0,out=0,made=0,big=false;const start=sum;for(let c=0;c<m;c++)f[c]*=1e-9/start;sum=1e-9;let last=sum;
  const work=Math.min(4000,3e7/m);for(let n=1;n<work;n++){const thin=1/(size*size);let s=0,e=0;
    for(const c of cells){let v=(f[c-1]+f[c+1]+f[c-w]+f[c+w])*.25;if(!v)continue;if(take[c]){const b=Math.min(1-burnt[c],v*take[c]*thin*(1-burnt[c]));burnt[c]+=b;e+=b;v+=b*(PER-1);v*=1-lose[c]*thin;}else v*=1-Math.min(1,lose[c]*thin);g[c]=v;s+=v;}
    const z=f;f=g;g=z;made+=e;speed+=PUSH*made/start*(1+200/start);size+=speed;sum=s;
    if(n%40===0){if(made<1e-3&&sum<=last*1.0005){if(n>80||sum<last*.6)break;}last=sum;}
    if(made>.02)big=true;if(big&&e<made*2e-4)break;}
  return{made:big?made:0,l,w,burnt};}
function critical(){const r=going;going=null;
  // where the energy came out, and what is left of each grain
  let X=0,Y=0;for(const q of r.l.q){const x=q%W,y=q/W|0,b=r.burnt[(y-r.l.y0+1)*r.w+x-r.l.x0+1];X+=x*b;Y+=y*b;if(R()<b){const p=ASHES[R()*7|0];put(q,p,12000);}else{F[q]=0;K[q]=12000;}}
  nukeAt(X/r.made,Y/r.made,Math.cbrt(r.made/GRAIN)*62,r.made);}
const ASHES=['Ba','Kr','Xe','Sr','Cs','I','Zr'].map(k=>I[k]);
