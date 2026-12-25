/* ---------- surfaces: a small repeating pattern of light and dark for every solid, worked out the first time it is seen ---------- */
const TX=[],TS=64;
function surface(t){
  if(TX[t])return TX[t];const o=new Float32Array(TS*TS).fill(1),key=M[t].key||M[t].sym;let sd=t*7919+13;const rn=()=>(sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff,w=(a)=>(a%TS+TS)%TS,at=(x,y)=>w(y)*TS+w(x);
  const each=f=>{for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const i=y*TS+x;o[i]=f(x,y,o[i]);}};
  const noise=(n,m=n)=>{const g=Array.from({length:n*m},rn),q=(a,b)=>g[(b%m)*n+a%n];return (x,y)=>{const u=x/TS*n,v=y/TS*m,a=u|0,b=v|0,f=u-a,e=v-b,s=f*f*(3-2*f),r=e*e*(3-2*e);return (q(a,b)*(1-s)+q(a+1,b)*s)*(1-r)+(q(a,b+1)*(1-s)+q(a+1,b+1)*s)*r-.5;};};
  const cells=n=>{const p=Array.from({length:n},()=>[rn()*TS,rn()*TS,rn()]);return (x,y)=>{let a=1e9,b=1e9,c=0;for(const q of p){let dx=abs(x-q[0]),dy=abs(y-q[1]);if(dx>TS/2)dx=TS-dx;if(dy>TS/2)dy=TS-dy;const d=Math.hypot(dx,dy);if(d<a){b=a;a=d;c=q[2];}else if(d<b)b=d;}return [c,b-a,a];};};
  const brushed=(amp,m=TS)=>{const a=noise(5,m),b=noise(14,m);each((x,y,v)=>v+a(x,y)*amp+b(x,y)*amp*.6);};
  const facets=(n,amp,edge)=>{const c=cells(n);each((x,y,v)=>{const [q,e]=c(x,y);return v+(q-.5)*amp+(e<1.1?edge:0);});};
  const mottle=(amp)=>{const a=noise(6),b=noise(15),c=noise(32);each((x,y,v)=>v+a(x,y)*amp+b(x,y)*amp*.7+c(x,y)*amp*.5);};
  const seams=(gx,gy,rivet)=>{each((x,y,v)=>{const a=x%gx,b=y%gy;if(a===0||b===0)return v*.72;if(a===1||b===1)return v*1.12;if(rivet){const p=Math.min(a,gx-a),q=Math.min(b,gy-b);if(p>=3&&p<=4&&q>=3&&q<=4)return q===3&&p===3?v*1.28:v*.84;}return v;});};
  const hex=(s,amp)=>each((x,y,v)=>{const h=s*2,r=y/s|0,a=w(x+(r&1?s:0))%h,b=y%s,e=b<1||a<1&&b>1;return e?v*(1-amp):b===1?v*(1+amp*.5):v;});
  const is=q=>q.split(' ').includes(key);
  if(is('STEEL')){brushed(.13);seams(32,16,true);}
  else if(is('STAIN')){brushed(.2);}
  else if(is('WOOD')){const a=noise(3,TS),b=noise(9,TS),k=noise(4,8);each((x,y)=>{const r=y/8|0,s=(x+r*23)%TS;return 1+a(s,y)*.22+b(s,y)*.16+Math.sin((y+k(s,y)*7)*1.9)*.05-(y%8===0?.28:0)-(s===0?.25:0);});}
  else if(is('STONE')){mottle(.2);const c=cells(9);each((x,y,v)=>{const e=c(x,y)[1];return e<.8?v*.76:e<1.7?v*1.06:v;});}
  else if(is('GLASS')){each((x,y)=>{const d=w(x+y);return d<4?1.3:d<6?1.12:d>30&&d<32?1.18:1;});}
  else if(is('TNT GUN FUEL')){each((x,y)=>{const a=y%8;return [.7,.95,1.18,1.22,1.1,1,.9,.8][a]*((x+(y/8|0)*20)%40<2?.75:1);});}
  else if(is('PLANT')){const c=cells(46);each((x,y)=>{const [q,e,d]=c(x,y);return .84+q*.34+(e<.8?-.2:0)+(d<1?.12:0);});}
  else if(is('SOIL SAND ASH SALT RUST')){mottle(.3);}
  else if(is('VIB ADAM NAQ EEZO')){brushed(.07);hex(8,.24);}
  else if(is('MITH')){each((x,y)=>{const a=(x+((y>>2)&1)*2)%4,b=y%4;return b===0?.8:a===0?.84:b===1?1.14:1;});}
  else if(is('BESK')){const n=noise(4),m=noise(8);each((x,y)=>1+Math.sin((y+n(x,y)*22+m(x,y)*7)*.785)*.13);}
  else if(is('BATT')){each((x,y)=>{const a=x%16;return a<1?.6:a===3?1.25:a===4?1.12:(y%16<3?.7:1);});}
  else if(is('WALL')){each((x,y)=>(x%8===0||y%8===0)?1.35:.9);}
  else if(is('MAGN')){brushed(.08);seams(16,16,false);}
  else if(is('DIAM DILI KRYP TIB ICE9 PHIL ENER H2O')){facets(is('H2O')?12:26,is('H2O')?.14:.5,is('H2O')?.16:.2);}
  else if(is('BRONZE Cu Au')){const c=cells(60);each((x,y)=>{const [,e,d]=c(x,y);return 1.13-d*.035+(e<.7?-.1:0);});brushed(.05);} // hammered
  else if(is('C')){each((x,y)=>((x>>2)+(y>>2)&1)?(x%4===0?.8:1.12):(y%4===0?.75:.95));}
  else if(is('Bi')){const c=cells(12);each((x,y)=>{const [q,e]=c(x,y);return .82+q*.2+((e|0)%3===0?.24:0);});} // stepped crystals
  else if(METAL[t]){const k=t%4;if(k===0)brushed(.2);else if(k===1){facets(34,.26,-.07);brushed(.05);}else if(k===2){const c=cells(70);each((x,y)=>1.12-c(x,y)[2]*.036);}else{const a=noise(TS,5),b=noise(TS,12);each((x,y)=>1+a(w(x+y),y)*.16+b(w(x+y),y)*.12);}}
  else if(t<=NZ){if(t%2)facets(30,.36,.1);else mottle(.32);}
  else{mottle(.2);facets(20,.14,-.06);}
  let m=0;for(const v of o)m+=v;m/=o.length;for(let i=0;i<o.length;i++)o[i]=Math.max(.55,Math.min(1.4,o[i]/m*.97));
  return TX[t]=o;}
// a loose piece carries its pattern along as it falls and turns
let tb=null,tbi=-1,tc=1,tsn=0;
const grain=(i,x,y,t)=>{const p=surface(t);if(F[i]!==2)return p[(y&63)*TS+(x&63)];
  if(B[i]!==tbi){tbi=B[i];tb=bod.get(tbi)||null;if(tb){if(tb.u0===undefined){tb.u0=tb.x;tb.v0=tb.y;tb.t0=tb.th;}const a=tb.th-tb.t0;tc=Math.cos(a);tsn=Math.sin(a);}}
  if(!tb)return p[(y&63)*TS+(x&63)];const dx=x-tb.x,dy=y-tb.y;return p[(Math.round(tc*dy-tsn*dx+tb.v0)&63)*TS+(Math.round(tc*dx+tsn*dy+tb.u0)&63)];};
