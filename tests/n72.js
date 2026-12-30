// the light of very hot gas carries the heat it loses: node tests/n72.js 0-1
const {chromium}=require('playwright'),path=require('path');let bad=0;const part=process.argv[2],on=n=>!part||part===n,ok=(n,c,d)=>{console.log((c?'ok   ':'FAIL ')+n,JSON.stringify(d));if(!c)bad++;};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:680}});p.setDefaultTimeout(100000);p.on('pageerror',e=>ok('no page error',false,e.message));
await p.goto('file://'+path.resolve(__dirname,'..')+'/game/index.html?size=240000');await p.waitForFunction('window.game');
await p.evaluate(()=>{const g=game,s=g.s,W=s.W,H=s.H,I=g.I;g.pause(true);Object.assign(window,{g,s,W,H,I});window.run=n=>{for(let t=0;t<n;t++)g.step();};
window.box=(t,x0,y0,x1,y1)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*W+x;g.put(i,I[t],293);s.F[i]=1;}};
window.mean=(x0,y0,x1,y1)=>{let k=0,n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){k+=s.K[y*W+x];n++;}return k/n;};
// a ball of hot gas in empty space, iron on both sides, a wall before the right one
window.ball=(K,kind,far=66)=>{g.wipe();g.setEnv(g.ENVS[4]);const cx=W>>1,cy=H>>1;box('Fe',cx-far-4,cy-10,cx-far,cy+10);box('Fe',cx+66,cy-10,cx+70,cy+10);box('ADAM',cx+40,cy-40,cx+43,cy+40);
for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++)if(Math.hypot(x,y)<=10){const i=(cy+y)*W+cx+x;g.put(i,I[kind],K);if(kind==='PLAS')s.A[i]=I.Ar;else s.L[i]=60;}
let a=0,c=0,m=0;for(let n=0;n<25;n++){g.step();a=Math.max(a,mean(cx-far-4,cy-10,cx-far,cy+10));c=Math.max(c,mean(cx+66,cy-10,cx+70,cy+10));for(let i=0;i<W*H;i++)if(s.T[i]===I.Fe&&s.K[i]>m)m=s.K[i];}return{lit:a-293|0,shade:c-293|0,most:m|0};};});
let r;
if(on('0')){r=await p.evaluate(()=>({cool:ball(12000,'PLAS'),hot:ball(60000,'PLAS'),flame:ball(60000,'FIRE'),far:ball(60000,'PLAS',150)}));
 ok('a hotter ball lights up more',r.hot.lit>r.cool.lit*2.5,r);ok('hot flame glows like plasma',r.flame.lit>r.cool.lit*2,r.flame);ok('a wall gives shade',r.hot.shade<5&&r.flame.shade<5,[r.hot.shade,r.flame.shade]);ok('further away it is weaker',r.far.lit<r.hot.lit*.75&&r.far.lit>10,[r.hot.lit,r.far.lit]);ok('nothing gets hotter than what lights it',r.hot.most<60000,r.hot.most);}
if(on('1')){r=await p.evaluate(()=>{const o={};const G=H-60;for(const R of [35,80]){g.setEnv(g.ENVS[0]);g.wipe();g.setGrav(1);box('STONE',0,G,W,H);const cx=W>>1;g.blast.go(cx,G-60,R);run(25);let n=0,soot=0;for(let x=0;x<W;x++)for(let y=G-2;y<G+12;y++){const i=y*W+x;if(s.T[i]===I.STONE){if(s.K[i]>700)n++;if(s.A[i]===6)soot++;}}o[R]=[n,soot];}return o;});ok('a stronger blast scorches more ground',r[80][0]>r[35][0]*1.5&&r[35][1]>20,r);
 r=await p.evaluate(()=>{const G=H-60,cx=W>>1;g.wipe();g.setEnv(g.ENVS[0]);box('STONE',0,G,W,H);box('CONC',cx+100,G-50,cx+124,G);box('WOOD',cx+140,G-10,cx+146,G);box('WOOD',cx-146,G-10,cx-140,G);g.blast.go(cx,G-12,45);run(6);const f=x=>{let n=0;for(let y=G-10;y<G;y++)for(let a=x;a<x+6;a++){const i=y*W+a;if(s.T[i]!==I.WOOD||s.K[i]>500||s.A[i]===6)n++;}return n;};return[f(cx-146),f(cx+140)];});ok('wood burns in the open and not behind a wall',r[0]>15&&r[1]<3,r);}
await b.close();if(bad){console.log(bad+' FAILED');process.exit(1);}})();
