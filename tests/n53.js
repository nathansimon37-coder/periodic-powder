// soap against the virus, a shield and a virus through save and load: node tests/n53.js
const {chromium}=require('playwright'),path=require('path');let bad=0;const ok=(n,c,d)=>{console.log((c?'ok   ':'FAIL ')+n,JSON.stringify(d));if(!c)bad++;};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:680}});p.on('pageerror',e=>ok('no page error',false,e.message));
await p.goto('file://'+path.resolve(__dirname,'..')+'/game/index.html?size=60000');await p.waitForFunction('window.game');
const r=await p.evaluate(()=>{const g=game,s=g.s,W=s.W,H=s.H,I=g.I;g.pause(true);const cnt=k=>{let n=0;for(let i=0;i<W*H;i++)if(s.T[i]===I[k])n++;return n;},box=(k,x0,y0,x1,y1,f)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*W+x;g.put(i,I[k],293);s.F[i]=f;}};
const o={};for(const k of ['H2O','SOPW']){g.wipe();box('STONE',90,60,92,92,1);box('STONE',128,60,130,92,1);box('STONE',90,90,130,92,1);box('WOOD',100,80,120,90,1);box('VIRS',105,79,115,80,0);box(k,92,64,128,78,0);for(let t=0;t<500;t++)g.step();o[k]=[cnt('VIRS'),cnt('WOOD')];}return o;});
ok('soapy water kills it, plain water does not',r.H2O[0]>30&&r.SOPW[0]<10&&r.SOPW[1]>150,r);
const q=await p.evaluate(()=>{const g=game,s=g.s,W=s.W,H=s.H,I=g.I;const cnt=k=>{let n=0;for(let i=0;i<W*H;i++)if(s.T[i]===I[k])n++;return n;},set=(k,x,y,o)=>{const i=y*W+x;g.put(i,I[k],293);s.F[i]=1;for(const z in o)s[z][i]=o[z];};g.wipe();
set('SHGN',150,80,{L:30});for(const [x,y] of [[41,20],[42,21],[40,22],[41,22],[42,22]])set('CONW',x,y,{A:1});for(let x=60;x<70;x++)set('WOOD',x,60,{});g.life.settle(3,10,60,200,200);if(g.folk[0]){g.folk[0].sick=300;g.folk[0].grit=.05;}for(let t=0;t<20;t++)g.step();s.L[80*W+150]=300500;for(let t=0;t<2;t++)g.step();
const sum=()=>[cnt('FSHD'),cnt('CONW'),s.L[80*W+150],g.folk.filter(f=>f.sick).length];const a=sum();g.save('t53');g.wipe();g.load('t53');const b=sum();for(let t=0;t<30;t++)g.step();return[a,b,sum()];});
ok('shield charge, gliders and illness survive a save',q[0].join()===q[1].join()&&q[2][0]===q[0][0]&&q[2][1]===5&&q[2][2]>=q[0][2]&&q[2][2]<q[0][2]+60,q);
console.log(bad?bad+' FAILED':'all fine');await b.close();process.exit(bad?1:0);})();
