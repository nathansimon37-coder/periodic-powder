// black and white holes: node tests/n58.js 0-1
const {chromium}=require('playwright'),path=require('path');let bad=0;const part=process.argv[2],on=n=>!part||part===n,ok=(n,c,d)=>{console.log((c?'ok   ':'FAIL ')+n,JSON.stringify(d));if(!c)bad++;};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:680}});p.setDefaultTimeout(90000);p.on('pageerror',e=>ok('no page error',false,e.message));
await p.goto('file://'+path.resolve(__dirname,'..')+'/game/index.html?size=60000');await p.waitForFunction('window.game');
await p.evaluate(()=>{const g=game,s=g.s,W=s.W,H=s.H,I=g.I;g.pause(true);Object.assign(window,{g,s,W,H,I});
window.box=(k,x0,y0,x1,y1,K,f=1,o={})=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*W+x;g.put(i,k?I[k]:0,K||293);s.F[i]=k?f:0;for(const q in o)s[q][i]=o[q];}};
window.run=n=>{for(let t=0;t<n;t++)g.step();};window.cnt=(k,f)=>{let n=0;for(let i=0;i<W*H;i++)if(s.T[i]===I[k]&&(f===undefined||s.F[i]===f))n++;return n;};
window.mean=(x0,y0,x1,y1)=>{let a=0,n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){a+=s.K[y*W+x];n++;}return Math.round(a/n);};
window.lab=()=>{g.wipe();g.setEnv(g.ENVS[0]);};window.jar=(x0,y0,x1,y1,k='GLASS')=>{box(k,x0-3,y0,x0,y1+3);box(k,x1,y0,x1+3,y1+3);box(k,x0,y1,x1,y1+3);};});
await p.evaluate(()=>{window.shot=(x,y,k)=>{const a=Math.random()*6.283;g.parts.push({x,y,vx:Math.cos(a)*2.8,vy:Math.sin(a)*2.8,k,l:200});};});
let r;const E=f=>p.evaluate(f);
if(on('0')){
r=await E(()=>{const f=r=>{lab();g.grav=0;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r)g.put((75+y)*W+130+x,I.HOLE,293);const n=cnt('HOLE');for(let y=5;y<H-5;y+=5)for(let x=5;x<W-5;x+=5)if(Math.hypot(x-130,y-75)>r+3)g.put(y*W+x,I.SAND,293);const a=cnt('SAND'),o=[];for(let q=0;q<4;q++){run(100);o.push(cnt('SAND'));}return{n,a,o,still:cnt('HOLE'),K:(()=>{let m=0;for(let i=0;i<W*H;i++)if(s.T[i]===I.HOLE)m=Math.max(m,s.K[i]);return m|0;})()};};return{small:f(0),big:f(6)};});ok('a bigger black hole pulls harder, and never dies',r.big.still===r.big.n&&r.small.still===1&&r.big.o[0]<r.small.o[0]-20&&r.big.K>600,r);
r=await E(()=>{lab();box('STONE',20,130,240,136);box('SAND',90,126,170,130,293,0);box('HOLE',125,90,137,102);const a=cnt('SAND');run(300);return[a,cnt('SAND'),cnt('STONE'),cnt('HOLE')];});ok('it lifts sand off the ground but leaves fixed stone',r[1]<r[0]*.5&&r[2]===1320&&r[3]===144,r);
r=await E(()=>{lab();box('STEEL',120,60,140,70,293,2);const a=cnt('STEEL');box('HOLE',120,110,140,125);run(400);return[a,cnt('STEEL')];});ok('it eats a falling piece',r[1]<r[0]*.2,r);
r=await E(()=>{lab();box('HOLE',125,75,137,87);run(3);let hit=0;for(let k=0;k<200;k++)g.parts.push({x:20,y:40+k*.4,vx:3.1,vy:0,k:11,l:400});run(55);let up=0;for(const p of g.parts)if(Math.abs(p.vy)>.15)up++;return[g.parts.length,up];});ok('it swallows some light and bends some',r[0]<170&&r[1]>10,r);}
if(on('1')){
r=await E(()=>{lab();box('STONE',20,130,240,136);box('SAND',110,100,150,105,293,0);box('WHITE',124,112,136,124);const a=cnt('SAND');let low=0,ne=0;const kinds=()=>new Set(s.T.subarray(0,W*H)).size;const k=kinds();run(150);let d=0,n=0;for(let i=0;i<W*H;i++)if(s.T[i]===I.SAND){d+=Math.hypot(i%W-130,(i/W|0)-118);n++;}return{a,n,d:d/n,k,k2:kinds(),w:cnt('WHITE')};});ok('a white hole pushes, and makes nothing',r.a===r.n&&r.d>30&&r.k2===r.k&&r.w===144,r);
r=await E(()=>{lab();g.grav=0;box('WHITE',124,70,136,82);for(let y=66;y<86;y++)for(let x=120;x<140;x++){const i=y*W+x;if(!s.T[i])g.put(i,I.ANAR,293);}const a=cnt('ANAR');run(60);return[a,cnt('ANAR'),s.K[76*W+124]];});ok('it swallows only anti-air and gets colder',r[1]<r[0]&&r[2]<290,r);
r=await E(()=>{lab();box('STONE',20,130,240,136);box('RED',129,126,132,130,293,0);for(let i=0;i<W*H;i++)if(s.T[i]===I.RED)s.K[i]=900;run(5);const a=cnt('HOLE');run(700);return[a,cnt('HOLE')];});ok('red matter leaves a black hole that stays',r[0]>20&&r[0]===r[1],r);
r=await E(()=>{lab();g.select?0:0;const q=[];box('HOLE',20,20,120,22);run(2);return g.holes?g.holes.length:-1;});console.log(r);
await E(()=>{lab();box('STONE',20,130,240,136);box('SAND',30,110,230,130,293,0);for(const [t,X] of [['HOLE',90],['WHITE',180]])for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++)if(x*x+y*y<=81)g.put((60+y)*W+X+x,I[t],293);run(60);g.draw();});await p.screenshot({path:path.resolve(__dirname,'n58.png')});}
console.log(bad?bad+' FAILED':'all fine');await b.close();process.exit(bad?1:0);})();
