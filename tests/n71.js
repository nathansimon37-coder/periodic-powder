// no heat cap, glow holds it down instead: node tests/n71.js 0-1
const {chromium}=require('playwright'),path=require('path');let bad=0;const part=process.argv[2],on=n=>!part||part===n,ok=(n,c,d)=>{console.log((c?'ok   ':'FAIL ')+n,JSON.stringify(d));if(!c)bad++;};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:680}});p.setDefaultTimeout(100000);p.on('pageerror',e=>ok('no page error',false,e.message));
await p.goto('file://'+path.resolve(__dirname,'..')+'/game/index.html?size=100000');await p.waitForFunction('window.game');
await p.evaluate(()=>{const g=game,s=g.s,W=s.W,H=s.H,I=g.I;g.pause(true);Object.assign(window,{g,s,W,H,I});window.run=n=>{for(let t=0;t<n;t++)g.step();};
window.hot=()=>{let n=0,k=0,m=0,x=0;for(let i=0;i<W*H;i++){if(!(s.K[i]>=0))x++;if(s.K[i]>m)m=s.K[i];if(s.T[i]===I.PLAS){n++;k+=s.K[i];}}return{n,mean:k/(n||1)|0,most:m|0,bad:x};};
window.star=(r,K,f)=>{g.wipe();g.setEnv(g.ENVS[4]);g.tug.k=1;const cx=W>>1,cy=H>>1;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x,y),i=(cy+y)*W+cx+x;if(d>r)continue;if(d<=4){g.put(i,I.GCOR,4500);s.F[i]=1;}else{g.put(i,I.PLAS,K);s.A[i]=f;}}};});
let r;
if(on('0')){r=await p.evaluate(()=>{const o={};for(const K of [11500,60000]){star(22,K,2);run(20);const a=hot();run(150);o[K]=[a.mean,hot().mean];}return o;});
 ok('a hotter ball loses its heat far faster',(r[60000][0]-r[60000][1])/r[60000][0]>2*(r[11500][0]-r[11500][1])/r[11500][0]&&r[60000][1]>r[11500][1],r);
 r=await p.evaluate(()=>{const o=[];for(const z of [15,36]){star(z,11500,I.DEUT);const f=g.fused;run(400);const h=hot();o.push({z,...h,part:(g.fused-f)/h.n});}return o;});ok('a big star is hotter than a small one and burns its fuel faster',r[1].mean>r[0].mean*1.1&&r[1].part>r[0].part*1.3&&r[1].most<150000,r);
 r=await p.evaluate(()=>{const e=document.getElementById('scene');e.value='Fusion sun';e.dispatchEvent(new Event('change'));g.pause(true);const o=[];for(let q=0;q<5;q++){run(160);o.push([hot().mean,g.fused]);}return o;});ok('the fusion sun holds its own temperature',r.every(q=>q[0]>8500&&q[0]<25000)&&r[4][1]>r[3][1],r);}
if(on('1')){r=await p.evaluate(()=>{g.wipe();g.setEnv(g.ENVS[0]);for(let y=H-60;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;g.put(i,I.STONE,293);s.F[i]=1;}g.blast.go(W>>1,H-64,70);let most=0;const o=[];for(let q=0;q<8;q++){run(1);most=Math.max(most,hot().most);}run(110);const h=hot();return{most,after:h.most,bad:h.bad};});ok('the middle of a blast gets very hot and glows itself out',r.most>30000&&r.after<15000&&!r.bad,r);
 r=await p.evaluate(()=>{star(12,80000,2);const a=hot().most;g.save('t71');g.wipe();g.load('t71');const c=hot().most;return[a,c];});ok('saving keeps great heat',Math.abs(r[0]-r[1])<200,r);}
await b.close();if(bad){console.log(bad+' FAILED');process.exit(1);}})();
