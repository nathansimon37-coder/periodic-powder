/* ---------- sound: nothing is recorded, every noise is worked out from what hit what, how big it is, how fast, and what surrounds it ---------- */
const CELL=.05,CS=343/CELL; // one cell counts as 5 cm; sound crosses this many cells a second
let au=null,vol=.7,mute=false,ears=0;
const rnd=()=>Math.random()*2-1;
// speed of sound in the solid (m/s) and how long it rings (s at 1 kHz)
const RING=[];{const r=(q,c,t)=>q.split(' ').forEach(k=>{RING[I[k]]=[c,t];});
  for(const m of M)if(m)RING[m.id]=METAL[m.id]?[3200,.5]:[2600,.07];
  r('Fe STEEL STAIN Ni Co',5100,1.6);r('Ti Cr V Mo',5100,1.5);r('Al Mg',5000,1.1);r('Be',12000,1.2);r('W Re Os Ir',4700,1.8);r('Cu',3700,1.2);r('BRONZE BRASS',3500,2.4);r('Ag',2800,1.6);r('Au Pt',2300,.7);r('Zn Sn',3300,.4);r('Pb SOLDER Tl In Bi Cd AMAL',1300,.06);r('MAGN',4500,.3);
  r('GLASS',5300,.7);r('DIAM',12000,1);r('STONE WALL',4200,.07);r('WOOD',3900,.05);r('H2O',3300,.12);r('C',2400,.05);r('PLANT SOIL SAND ASH',900,.02);r('ADAM VIB MITH BESK UNOB',5600,3.2);r('FLUB',500,.12);}
// share of the sound a surface swallows on each bounce
const SOAK=[];{for(const m of M)if(m)SOAK[m.id]=METAL[m.id]?.03:.14;const s=(q,a)=>q.split(' ').forEach(k=>{SOAK[I[k]]=a;});s('STEEL STAIN BRONZE BRASS MAGN ADAM MITH BESK H2O',.03);s('GLASS DIAM',.04);s('STONE WALL',.05);s('WOOD',.15);s('SAND ASH',.4);s('SOIL',.5);s('PLANT',.55);s('SPNG SFOM',.75);s('CLAY WAX SOAP WICK',.35);s('VIB',1);}
const HARDN=t=>T0SOFT[t]?.12:METAL[t]||t===I.STEEL||t===I.STAIN||t===I.GLASS||HARD[t]?1:t===I.WOOD?.3:STR[t]&&STR[t][0]<900?.15:.7;
const T0SOFT=[];for(const k of ['SAND','SOIL','ASH','PLANT','SALT','GOO','RUST','CLAY','SPNG','SFOM','SOAP','WICK'])T0SOFT[I[k]]=1;

// what happened since the last frame
const ev=[],tl={};for(const k of ['sand','tink','water','rain','fire','steam','wind','hum','rumble'])tl[k]={v:0,x:0,y:0,n:0,g:0,ax:0,ay:0};
const heard=(k,x,y,e,o)=>{if(!au||mute&&!au.off)return;const q=ev.find(q=>q.k===k&&q.o===o);if(q&&k!=='knock'){q.n++;q.e2+=e;if(e>q.e){q.e=e;q.x=x;q.y=y;}return;}if(ev.length<40)ev.push({k,x,y,e,e2:e,n:1,o,under:k==='boom'?drowned(x,y):undefined});};
const tally=(k,x,y,v)=>{if(v>LANDS&&k!=='hum'&&k!=='wind'&&k!=='fire'){const i=(y|0)*W+(x|0);if(i>=0&&i<NC)ripHit(x|0,y|0,v,k==='water'||k==='rain'?.001:Math.min(.05,DN[T[i]]*.004));}const q=tl[k];q.v+=v;q.x+=x*v;q.y+=y*v;};

/* the shape of the place: rays from the source find the walls, their distance and what they are made of */
const drowned=(x,y)=>{x|=0;y|=0;let wet=0,n=0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const p=x+a,q=y+b;if(p<0||q<0||p>=W||q>=Hh)continue;const j=q*W+p;if(F[j])continue;n++;if(liquid(j))wet++;}return n>4&&wet/n>.6;};
function room(x,y,wasWet){x=Math.max(0,Math.min(W-1,x|0));y=Math.max(0,Math.min(Hh-1,y|0));let soak=0,len=0,met=0,echo=null;const N=20,under=wasWet??drowned(x,y);
  for(let q=0;q<N;q++){const g=(q+.5)/N*6.283,dx=Math.cos(g),dy=Math.sin(g);let d=0,a=1,out=false,own=true;
    for(d=1;d<900;d++){const p=Math.round(x+dx*d),r=Math.round(y+dy*d);if(p<0||r<0||p>=W||r>=Hh){a=!env.sky&&!(edges&&beyond(p,r))?.72:1;out=true;break;}const j=r*W+p,t=T[j];if(own&&F[j]===2)continue;own=own&&d<3;if(!t||PH[t]===3)continue;if(d<5&&!F[j])continue;if(!F[j]&&stateOf(t,K[j],j)===3||under&&!F[j])continue;a=SOAK[t]+(F[j]?0:.12);if(a<.09&&(METAL[t]||t===I.STEEL||t===I.STAIN||t===I.GLASS))met++;break;}
    if(a>1)a=1;soak+=a;len+=d;if(!out&&a<.3&&d*CELL>8&&(!echo||d<echo.d))echo={d,g:1-a};}
  soak/=N;len/=N;const rt=Math.min(6,13.8*len*CELL/343/Math.max(.02,-Math.log(1-Math.min(.99,soak))));
  return {rt,back:1-soak,metal:met>N*.4,under,echo,size:len*CELL};}

function mkAudio(ac,off){
  const sr=ac.sampleRate,A={ac,off,t:0,voices:0,duck:1,tired:{},cache:{},buses:{},last:{}};
  const master=ac.createGain(),comp=ac.createDynamicsCompressor(),lim=ac.createWaveShaper();A.master=master;
  comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=7;comp.attack.value=.002;comp.release.value=.2;
  const cv2=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1,a=abs(x);cv2[i]=sgn(x)*(a<.7?a:.7+.28*Math.tanh((a-.7)/.28));}lim.curve=cv2;
  master.connect(comp);comp.connect(lim);lim.connect(ac.destination);
  A.buf=(key,secs,ch,fill)=>{let b=A.cache[key];if(!b){const n=Math.ceil(secs*sr);b=ac.createBuffer(ch,n,sr);for(let c=0;c<ch;c++){const d=b.getChannelData(c);fill(d,n,c);for(let i=0;i<n;i++)if(!(d[i]>-4&&d[i]<4)){d[i]=0;A.bad=key;}}A.cache[key]=b;}return b;};
  // an echo chamber for each length of ring, built the first time it is needed; high notes die sooner, more so between soft walls
  A.bus=(rt,metal)=>{const L2=[.12,.3,.7,1.5,3,6];let z=0;for(let q=1;q<L2.length;q++)if(abs(Math.log(rt/L2[q]))<abs(Math.log(rt/L2[z])))z=q;const key=z+(metal?'m':'s');if(A.buses[key])return A.buses[key];
    const len=L2[z],ir=A.buf('ir'+key,len*1.15,2,(d,n)=>{let lp=0,e=0;const comb=metal?[.0031,.0047,.0071].map(v=>Math.round(v*(1+z*.8)*sr)):[];for(let i=0;i<n;i++){const u=i/sr/len,c=(metal?.9:.55)*Math.exp(-u*(metal?1.4:2.6))+.04;lp+=(rnd()-lp)*c;d[i]=lp*Math.exp(-6.9*u);for(const m of comb)if(i>=m)d[i]+=d[i-m]*.24;if(i<sr*.004)d[i]*=i/(sr*.004);e+=d[i]*d[i];}const g=1/Math.sqrt(e+1e-9);for(let i=0;i<n;i++)d[i]*=g;});
    const c=ac.createConvolver();c.normalize=false;c.buffer=ir;c.connect(master);return A.buses[key]=c;};
  A.place=(x,y)=>{const hw=W/view.z/2,dx=x-(view.x+hw),dy=y-(view.y+Hh/view.z/2),d=Math.hypot(dx,dy);return {pan:Math.max(-.85,Math.min(.85,dx/hw*.75)),g:1/(1+(d/(hw*1.5))**2)*Math.min(1.5,.8+view.z*.2),d};};
  A.air=()=>AIRM?Math.min(1.5,Math.sqrt(atm)):0;
  A.play=(b,x,y,gain,o={})=>{const g0=A.air();if(!g0||A.voices>34)return;const p=A.place(x,y);let g=gain*p.g*g0;if(g<.003)return;const r=room(x,y,o.under),t=A.t+.003+p.d/CS;
    const s=ac.createBufferSource(),v=ac.createGain(),pn=ac.createStereoPanner();s.buffer=b;s.playbackRate.value=(o.rate||1)*(1+rnd()*.03);let last=s,cut=o.cut||20000;if(r.under){cut=Math.min(cut,480);g*=.8;}
    if(cut<16000){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;s.connect(f);last=f;}
    v.gain.value=g;pn.pan.value=p.pan;last.connect(v);v.connect(pn);pn.connect(master);
    const wet=r.under?0:Math.sqrt(r.back)*Math.min(1,r.rt/.25)*.85;if(wet>.05){const w=ac.createGain();w.gain.value=wet;v.connect(w);w.connect(A.bus(r.rt,r.metal));}
    if(r.echo){const e=ac.createDelay(2),w=ac.createGain(),f=ac.createBiquadFilter();e.delayTime.value=Math.min(1.9,2*r.echo.d/CS);w.gain.value=r.echo.g*.4;f.type='lowpass';f.frequency.value=3000;v.connect(e);e.connect(f);f.connect(w);w.connect(master);}
    A.voices++;s.onended=()=>{A.voices--;for(const q of [s,v,pn])q.disconnect();};s.start(t);A.shots=(A.shots||0)+1;return r;};
  // steady noises: a seamless loop each, whose loudness follows what is going on
  A.loop={};const wrap=(d,n,at,len,f)=>{for(let i=0;i<len;i++)d[(at+i)%n]+=f(i/sr);};
  const LOOPS={
    sand:(d,n)=>{let a=0,b=0;for(let i=0;i<n;i++){const w=rnd();a+=(w-a)*.55;b+=(a-b)*.12;d[i]=(a-b)*.35;}for(let q=0;q<n/110;q++){const g=Math.random()**3*.5;wrap(d,n,Math.random()*n|0,sr*.004|0,t=>rnd()*g*Math.exp(-t*900));}},
    tink:(d,n)=>{for(let q=0;q<n/420;q++){const f=1800+Math.random()*5200,g=Math.random()**2*.3,k=30+Math.random()*50;wrap(d,n,Math.random()*n|0,sr*.12|0,t=>g*Math.exp(-t*k)*(Math.sin(6.283*f*t)+.5*Math.sin(6.283*f*2.76*t)));}},
    water:(d,n)=>{for(let q=0;q<n/330;q++){const f=350+Math.random()**2*2600,g=(.12+Math.random()**2*.3)*Math.sqrt(500/f),k=.13*f*.6,up=Math.random()*3;wrap(d,n,Math.random()*n|0,Math.min(sr*.09,sr*6/k)|0,t=>g*Math.min(1,t*1200)*Math.exp(-t*k)*Math.sin(6.283*f*(1+up*t)*t));}let a=0,b=0;for(let i=0;i<n;i++){a+=(rnd()-a)*.2;b+=(a-b)*.03;d[i]+=(a-b)*.22;}}, // bubbles: a small bubble sings high, a big one low
    rain:(d,n)=>{for(let q=0;q<n/60;q++){const g=Math.random()**3*.32,k=700+Math.random()*1500;wrap(d,n,Math.random()*n|0,sr*.006|0,t=>rnd()*g*Math.exp(-t*k));}let a=0;for(let i=0;i<n;i++){a+=(rnd()-a)*.4;d[i]+=a*.05;}},
    fire:(d,n)=>{let a=0,b=0;for(let i=0;i<n;i++){a+=(rnd()-a)*.03;b+=(a-b)*.02;d[i]=b*3.2*(1+.4*Math.sin(i/n*6.283*7)*Math.sin(i/n*6.283*3));}for(let q=0;q<n/sr*22;q++){const g=Math.random()**3*.9,k=250+Math.random()*900,f=900+Math.random()*3000;wrap(d,n,Math.random()*n|0,sr*.03|0,t=>g*Math.exp(-t*k)*(rnd()*.7+Math.sin(6.283*f*t)*.5));}},
    steam:(d,n)=>{let a=0,b=0;for(let i=0;i<n;i++){a+=(rnd()-a)*.7;b+=(a-b)*.25;d[i]=(a-b)*.5;}},
    wind:(d,n)=>{let a=0,b=0,c=0;for(let i=0;i<n;i++){const u=i/n*6.283,k=.026+.013*Math.sin(u*2)+.008*Math.sin(u*5+1);a+=(rnd()-a)*k;b+=(a-b)*k;c+=(b-c)*.004;d[i]=(b-c)*5*(1+.5*Math.sin(u*3+2));}},
    hum:(d,n)=>{const c=Math.round(100*n/sr)*sr/n;for(let i=0;i<n;i++){const u=i/sr*6.283*c;d[i]=.2*(Math.sin(u)+.22*Math.sin(u*2)+.05*Math.sin(u*3));}},
    rumble:(d,n)=>{let a=0,b=0;for(let i=0;i<n;i++){a+=(rnd()-a)*.012;b+=(a-b)*.012;d[i]=b*9;}}
  };
  A.setLoop=(k,level,x,y)=>{level*=Math.min(1,A.air());let l=A.loop[k];if(!l){if(level<.004)return;const n=k==='wind'||k==='rumble'?6:3.7,b=A.buf('loop'+k,n,1,d=>{LOOPS[k](d,d.length);let e2=0,pk=0;for(const v of d){e2+=v*v;pk=Math.max(pk,abs(v));}const z=Math.min(.95/pk,.16/Math.sqrt(e2/d.length));for(let i=0;i<d.length;i++)d[i]*=z;const f=sr*.05|0,e=d.length;for(let i=0;i<f;i++){const q=i/f;d[e-f+i]=d[e-f+i]*(1-q)+d[0]*q;}});
      const s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain(),p=ac.createStereoPanner(),w=ac.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=20000;v.gain.value=0;w.gain.value=0;s.connect(f);f.connect(v);v.connect(p);p.connect(master);v.connect(w);s.start(A.t);l=A.loop[k]={v,p,f,w,bus:null,g:0};}
    const pl=A.place(x,y);let g=level*pl.g;if(abs(g-l.g)>.002||g<.002&&l.g>0){l.v.gain.setTargetAtTime(g,A.t,g>l.g?.05:.18);l.g=g;}
    if(g>.003&&(l.age=(l.age||0)+1)%12===1){const r=room(x,y);l.p.pan.setTargetAtTime(pl.pan*.7,A.t,.1);l.f.frequency.setTargetAtTime(r.under?700:18000,A.t,.05);const wet=r.under?0:Math.sqrt(r.back)*Math.min(1,r.rt/.25)*.6,bus=wet>.05?A.bus(r.rt,r.metal):null;if(bus&&bus!==l.bus){if(l.bus)l.w.disconnect();l.w.connect(bus);l.bus=bus;}l.w.gain.setTargetAtTime(wet,A.t,.1);}};
  return A;}

/* single events */
const clang=(t,len,thick,hard)=>{ // a struck bar: overtones follow its length, thickness and the speed of sound in it
  const [c,ring]=RING[t],f1=1.028*c*(thick*CELL)/((len*CELL)**2+(thick*CELL)**2),z=Math.round(Math.log2(Math.max(30,Math.min(6000,f1)))*4),h=hard>.6?2:hard>.25?1:0,key=`c${t}_${z}_${h}`,f0=2**(z/4);
  return au.buf(key,Math.min(3.2,.12+ring*1.6),1,(d,n)=>{const sr=au.ac.sampleRate,top=[500,1800,9000][h],ms=[];for(let q=0;q<9;q++){const f=f0*[1,2.756,5.404,8.933,13.34,18.6,24.8,31.9,39.8][q]*(1+rnd()*.01);if(f>top*1.6||f>sr*.45)break;if(f<45)continue;ms.push([f,1/(1+q*.35)/(1+(f/top)**2),6.9/(ring*Math.sqrt(1000/Math.max(200,f))+.02),Math.random()*6.283]);}
    if(!ms.length)ms.push([Math.min(f0,top),.6,6.9/(ring*.5+.03),0]);
    for(const [f,a,k,p] of ms){const w=6.283*f/sr;for(let i=0;i<n;i++)d[i]+=a*Math.exp(-k*i/sr)*Math.sin(w*i+p);}
    let m=0,lp=0;const kn=top/sr*5;for(let i=0;i<sr*.03&&i<n;i++){lp+=(rnd()-lp)*Math.min(1,kn);d[i]+=lp*1.3*Math.exp(-i/sr*240);}for(let i=0;i<n;i++){if(i<24)d[i]*=i/24;const a=abs(d[i]);if(a>m)m=a;}for(let i=0;i<n;i++)d[i]*=.8/m*(i>n-600?(n-i)/600:1);});};
const thud=z=>au.buf('thud'+z,.5,1,(d,n)=>{const sr=au.ac.sampleRate,f=[150,95,60,42][z];let lp=0;for(let i=0;i<n;i++){const t=i/sr;lp+=(rnd()-lp)*.05;d[i]=Math.min(1,i/60)*(Math.sin(6.283*(f*t+f*.02*(1-Math.exp(-t*30))))*Math.exp(-t*(16-z*2))*.8+lp*1.6*Math.exp(-t*22));}});
const blast=r=>{const z=Math.max(0,Math.min(6,Math.round(Math.log2(Math.max(2,r)/2))));return au.buf('boom'+z,[.5,.8,1.2,1.8,2.8,4,11][z],1,(d,n)=>{const sr=au.ac.sampleRate,T9=n/sr,big=z===6;let a=0,b=0,c=0,ph=0,sl=0;for(let i=0;i<n;i++){const t=i/sr,u=t/T9,k=Math.min(.9,.9*Math.exp(-t*(16/(1+z*.9)))+.012+.03*(1-u));a+=(rnd()-a)*k;b+=(a-b)*Math.min(1,k*1.8);if(i%900===0)sl=.6+Math.random()*.8;c+=(sl-c)*.0006;ph+=6.283*(26+70*Math.exp(-t*7))*(z<3?1.7-z*.2:1)/sr;const env2=big?Math.min(1,.25+t*.9)*Math.exp(-u*3.2)+1.3*Math.exp(-t*9):Math.exp(-u*6.2);d[i]=Math.min(1,i/20)*((b*(1.7+5*(1-Math.exp(-t*8))))*env2*(z>2?c:1)+Math.sin(ph)*.9*Math.exp(-t*(big?1.1:9/(1+z*.8))));}
    let m=0;for(const v of d)m=Math.max(m,abs(v));for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]/m*(big?6:1.8))*.95*Math.min(1,(n-i)/2000);});};
const thunder=()=>au.buf('thunder'+(Math.random()*3|0),5,1,(d,n)=>{const sr=au.ac.sampleRate,p=[[0,1.2]];for(let q=0;q<14;q++)p.push([.04+Math.random()**1.6*2.8,.25+Math.random()*.6]);for(const [t0,g] of p){let a=0;const s=t0*sr|0,k=.5*Math.exp(-t0*1.5)+.015;for(let i=0;i<sr*1.4&&s+i<n;i++){a+=(rnd()-a)*k;d[s+i]+=a*g*(k<.1?3:1)*Math.min(1,i/80)*Math.exp(-i/sr*(3.2+4/(1+t0*2)));}}let m=0;for(const v of d)m=Math.max(m,abs(v));for(let i=0;i<n;i++)d[i]=d[i]/m*.95*Math.min(1,(n-i)/4000);});
const shards=()=>au.buf('glass'+(Math.random()*3|0),1.1,1,(d,n)=>{const sr=au.ac.sampleRate;for(let q=0;q<60;q++){const s=Math.random()**2.2*sr*.75|0,f=2200+Math.random()*7500,g=.12+Math.random()*.2,k=18+Math.random()*45;for(let i=0;i<sr*.25&&s+i<n;i++)d[s+i]+=g*Math.exp(-k*i/sr)*Math.sin(6.283*f*i/sr);}for(let i=0;i<sr*.05;i++)d[i]+=rnd()*.8*Math.exp(-i/sr*70);let m=0;for(const v of d)m=Math.max(m,abs(v));for(let i=0;i<n;i++)d[i]*=.85/m*Math.min(1,(n-i)/900);});
const splash=z=>au.buf('splash'+z,[.35,.8,1.6][z],1,(d,n)=>{const sr=au.ac.sampleRate,T9=n/sr;let a=0,b=0;for(let i=0;i<n;i++){const t=i/sr;a+=(rnd()-a)*(.5-z*.12);b+=(a-b)*.03;d[i]=(a-b)*Math.min(1,t*(z?30:200))*Math.exp(-t/T9*5)*.8;}for(let q=0;q<10+z*22;q++){const f=(700-z*230)*(.5+Math.random()*2),s=Math.random()*n*.6|0,k=f*.05;for(let i=0;i<sr*.12&&s+i<n;i++)d[s+i]+=.25*Math.min(1,i/40)*Math.exp(-k*i/sr)*Math.sin(6.283*f*(1+1.5*i/sr)*i/sr);}let m=0;for(const v of d)m=Math.max(m,abs(v));for(let i=0;i<n;i++)d[i]*=.85/m*Math.min(1,(n-i)/900);});
const plip=z=>au.buf('plip'+z,.09,1,(d,n)=>{const sr=au.ac.sampleRate,f=850+z*230;let ph=0;for(let i=0;i<n;i++){const t=i/sr;ph+=6.283*f*(1+t*9)/sr;d[i]=.8*Math.min(1,i/50)*Math.exp(-t*(48+z*5))*Math.sin(ph)*Math.min(1,(n-i)/300);}}); // one drop: the little bubble it traps rings, rising as it shrinks
const snapping=t=>{const wood=t===I.WOOD||t===I.PLANT,met=METAL[t]||t===I.STEEL||t===I.STAIN;return au.buf('snap'+(wood?0:met?1:2),.7,1,(d,n)=>{const sr=au.ac.sampleRate;for(let q=0;q<(wood?7:5);q++){const s=q?Math.random()*sr*.3|0:0,g=q?.4*Math.random()+.1:1,f=wood?700+Math.random()*900:met?900+Math.random()*1800:300+Math.random()*500,k=met?14:wood?70:45;let a=0;for(let i=0;i<sr*.35&&s+i<n;i++){a+=(rnd()-a)*(wood?.5:.25);d[s+i]+=g*(a*1.4*Math.exp(-i/sr*(wood?160:60))+.5*Math.exp(-k*i/sr)*Math.sin(6.283*f*i/sr));}}let m=0;for(const v of d)m=Math.max(m,abs(v));for(let i=0;i<n;i++)d[i]*=.85/m*Math.min(1,(n-i)/900);});};
// a bark: two short rough barks, the pitch falling. A chirp: a few quick whistles
const bark=()=>au.buf('bark'+(Math.random()*3|0),.42,1,(d,n)=>{const sr=au.ac.sampleRate,f0=330+Math.random()*160;let ph=0,a=0;for(let i=0;i<n;i++){const t=i/sr%.21,e=Math.min(1,t/.012)*Math.exp(-t*24),f=f0*(1+.5*Math.exp(-t*40))*(1-t*1.2);ph+=f/sr;const v=((ph%1)*2-1)*.7+(Math.random()*2-1)*.5;a+=(v-a)*.35;d[i]=a*e;}});
const chirp=()=>au.buf('chirp'+(Math.random()*4|0),.36,1,(d,n)=>{const sr=au.ac.sampleRate,k=2+(Math.random()*2|0),f0=2600+Math.random()*1600,up=Math.random()<.5?1:-1;let ph=0;for(let i=0;i<n;i++){const u=i/n*k%1;ph+=f0*(1+up*.35*(u-.5)+.08*Math.sin(u*40))/sr;d[i]=Math.sin(6.283*ph)*Math.sin(Math.PI*Math.min(1,u*1.5))**2*.6;}});
const groan=()=>au.buf('groan'+(Math.random()*3|0),1.3,1,(d,n)=>{const sr=au.ac.sampleRate,f0=70+Math.random()*60,w=1+Math.random()*3;let ph=0;for(let i=0;i<n;i++){const t=i/sr,f=f0*(1+.35*Math.sin(t*w*3)+.1*Math.sin(t*37));ph+=f/sr;const saw=(ph%1)*2-1;d[i]=saw*.4+Math.sin(6.283*ph*5.4)*.25+Math.sin(6.283*ph*8.9)*.18;}let a=0,m=0;for(let i=0;i<n;i++){a+=(d[i]-a)*.22;d[i]=a*Math.sqrt(Math.sin(Math.PI*i/n));m=Math.max(m,abs(d[i]));}for(let i=0;i<n;i++)d[i]*=.7/m;});

let scanAt=0;
function sound(on=true){ // once per frame
  if(!au)return;const A=au;if(!A.off){A.t=A.ac.currentTime;if(A.ac.state!=='running'){ev.length=0;for(const k in tl)tl[k].v=tl[k].x=tl[k].y=0;return;}}
  if(on){ears++;
    if(ears%4===0){const s=7;scanAt=(scanAt+3)%s;const add=(q,i,v)=>{q.n+=v;q.ax+=(i%W)*v;q.ay+=(i/W|0)*v;};for(const k of ['fire','steam','rumble']){const q=tl[k];q.n=q.ax=q.ay=0;}
      for(let i=scanAt;i<NC;i+=s){const t=T[i];if(!t)continue;if(t===FIRE)add(tl.fire,i,s);else if((t===I.WOOD||t===I.PLANT)&&K[i]>560)add(tl.fire,i,s*.6);else if(t===WATER){if(!F[i]&&K[i]>boilAt(WATER,LP[CI[i]])-4&&stateOf(t,K[i],i)===2)add(tl.steam,i,s);}else if(t===PLAS)add(tl.rumble,i,s*.2);else if(t===I.STONE&&!F[i]&&K[i]>1500)add(tl.rumble,i,s*.25);}
      if(plumes.length)for(const p of plumes)add(tl.rumble,(Math.max(0,Math.min(Hh-1,p.y|0)))*W+Math.max(0,Math.min(W-1,p.x|0)),p.r*22*Math.max(0,1-p.age/p.life));for(const h of holeList)if(!h.w)add(tl.rumble,(h.y|0)*W+(h.x|0),h.h*40);}
    let blow=abs(wind)*2.2,bx=view.x+W/view.z/2,by=view.y+Hh/view.z/3;{let m=0,c=0;for(let q=ears%5;q<AU.length;q+=5){const v=abs(AU[q])+abs(AV[q])+(flowing?(abs(FXN[q])+abs(FYN[q]))*(stormy?1:.1):0);if(v>m){m=v;c=q;}}if(m>.12&&m*.12>blow){blow=Math.min(1,m*.12);bx=c%PW*4;by=(c/PW|0)*4;}}
    let mix=0;const set=(k,lv)=>{const q=tl[k];if(q.v>0){const r=q.v;q.gx=q.x/r;q.gy=q.y/r;}q.g+=(lv-q.g)*(lv>q.g?.45:.12);if(q.g<.002)q.g=0;mix+=q.g;A.setLoop(k,q.g*A.duck,q.gx??W/2,q.gy??Hh/2);};
    for(const k of ['fire','steam','rumble']){const q=tl[k];if(q.n){q.gx=q.ax/q.n;q.gy=q.ay/q.n;}}
    const c=(v,k,m)=>Math.min(m,Math.sqrt(v)*k);
    set('sand',c(tl.sand.v,.028,.5));set('tink',c(tl.tink.v,.03,.5));{const w=tl.water.v,r=tl.rain.v;A.wet=(A.wet||0)+(w-(A.wet||0))*.12;A.pat=(A.pat||0)+(r-(A.pat||0))*.12;const lw=Math.min(.3,Math.max(0,Math.sqrt(A.wet)-2.5)*.024),lr=Math.min(.22,Math.max(0,Math.sqrt(A.pat)-3)*.014); // a rush only when a lot is falling; a few drops are heard one by one
      if(w+r>.5&&lw+lr<.05&&A.t>=(A.drip||0)){const q=w>.3?tl.water:tl.rain;A.drip=A.t+.07+Math.random()*.16;A.play(plip(Math.random()*6|0),q.x/q.v,q.y/q.v,.035+.03*Math.random(),{rate:.8+Math.random()*.5});}
      set('water',lw);set('rain',lr);}
    A.humT=tl.hum.v>0?Math.min(20,(A.humT||0)+1/60):Math.max(0,(A.humT||0)-1/40);set('hum',c(tl.hum.v,.006,.07)*Math.max(.1,Math.exp(-A.humT/.8))); // you stop noticing a hum, so it sinks away
    set('fire',c(tl.fire.n,.014,.75));set('steam',c(tl.steam.n,.008,.4));set('rumble',c(tl.rumble.n,.012,.8));
    tl.wind.gx=bx;tl.wind.gy=by;set('wind',Math.min(.6,blow*.9));
    A.duck=Math.min(1,1/(mix||1))*(A.t-(A.last.nuke??-99)<5?.3:1); // many noises at once share the room, and a nuclear blast drowns the rest
  }else for(const k in A.loop){tl[k].g=0;A.setLoop(k,0,0,0);}
  for(const k in tl)tl[k].v=tl[k].x=tl[k].y=0;
  if(!on){ev.length=0;return;}
  ev.sort((a,b)=>b.e-a.e);let n=0;const wait=(k,s)=>{if(A.t-(A.last[k]??-9)<s)return true;A.last[k]=A.t;const f=k[0]==='k'?'knock':k,was=A.last['~'+f]??-99;A.last['~'+f]=A.t;A.tired[f]=(A.tired[f]||0)*Math.exp((was-A.t)/1.5)+1;return false;},fresh=k=>1/(1+Math.max(0,(A.tired[k]||0)-2)*.35); // a noise that keeps repeating fades into the background
  for(const q of ev){if(n>=6)break;const {k,x,y,e,o}=q;
    if(k==='boom'){if(wait('boom',.045))continue;const r=Math.min(60,Math.max(e,Math.sqrt(q.e2*e)*.6));A.play(blast(r),x,y,Math.min(1,.16+r*.03),{rate:o?.6:1,cut:o?900:0,under:q.under});}
    else if(k==='quake'){A.play(blast(200),x,y,Math.min(.9,.15+e*.012),{rate:.5,cut:140});}
    else if(k==='nuke'){A.last.nuke=A.t;A.play(blast(200),x,y,1.6);A.play(blast(60),x,y,1);}
    else if(k==='thunder'){if(wait('thunder',.12))continue;A.play(thunder(),x,y,A.t-(A.last.nuke??-99)<6?.2:.75);}
    else if(k==='shatter'){if(wait('shatter',.07))continue;A.play(shards(),x,y,Math.min(.7,.08+e*.05)*fresh('shatter'));}
    else if(k==='snap'){if(wait('snap',.05))continue;A.play(snapping(o),x,y,Math.min(.8,.15+e*.012)*fresh('snap')*(RING[o][1]<.1&&METAL[o]?.3:1));}
    else if(k==='bark'){if(wait('bark',.35))continue;A.play(bark(),x,y,.3*fresh('bark'));}
    else if(k==='chirp'){if(wait('chirp',.5))continue;A.play(chirp(),x,y,.12*fresh('chirp'));}
    else if(k==='groan'){if(wait('groan',.6))continue;A.play(groan(),x,y,Math.min(.4,.08+e*.006));}
    else if(k==='splash'){if(wait('splash',.06))continue;const z=e>60?2:e>12?1:0;A.play(splash(z),x,y,Math.min(.8,.1+Math.sqrt(e)*.06));}
    else if(k==='knock'){if(wait('k'+o.id,.07))continue;const g=Math.min(1,Math.sqrt(e)*.0045)*fresh('knock');if(g<.02)continue;const hard=Math.min(HARDN(o.t),HARDN(o.u)),z=o.m<150?0:o.m<900?1:o.m<5000?2:3;
      A.play(clang(o.t,Math.max(o.w,o.h),Math.max(1,o.n/Math.max(o.w,o.h)),hard),x,y,g*(hard>.6?.7:.45));if(o.m>60)A.play(thud(z),x,y,g*(hard>.6?.45:.95));}
    n++;}
  ev.length=0;}
function hearOn(){if(au){if(au.ac.state==='suspended'&&!document.hidden)au.ac.resume();return;}try{const X=window.AudioContext;if(!X)return;au=mkAudio(new X({latencyHint:'interactive'}),false);au.master.gain.value=mute?0:vol*vol*1.6;}catch{au=null;}}
const setVol=(v,m=mute)=>{vol=Math.max(0,Math.min(1,v));mute=m;$('vol').value=Math.round(vol*100);$('mute').className=mute||!vol?'quiet':'';$('mute').setAttribute('aria-label',mute||!vol?'Turn sound on':'Turn sound off');if(au&&!au.off)au.master.gain.setTargetAtTime(mute?0:vol*vol*1.6,au.ac.currentTime,.03);try{localStorage.setItem('pp-vol',JSON.stringify([vol,mute]));}catch{}};
// for the tests: run some steps and render exactly what would be heard
async function record(secs,each,rate=44100){const was=au,ac=new OfflineAudioContext(2,Math.ceil(secs*rate),rate);au=mkAudio(ac,true);au.master.gain.value=.78;for(const k in tl)Object.assign(tl[k],{v:0,x:0,y:0,n:0,g:0});ev.length=0;const n=Math.floor(secs*60);for(let i=0;i<n;i++){au.t=i/60;if(each(i)!==false)step();sound();au.voices=0;}const shots=au.shots||0,au2=au;au=was;ev.length=0;const b=await ac.startRendering();return {bad:au2.bad,l:b.getChannelData(0),r:b.getChannelData(1),rate,shots};}
