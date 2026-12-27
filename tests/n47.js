// a rocket is nothing but a tube with a hole in one end: node tests/n47.js [part]
const {chromium}=require('playwright'),path=require('path');let bad=0;const ok=(n,c,d)=>{console.log((c?'ok   ':'FAIL ')+n,JSON.stringify(d));if(!c)bad++;};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:900,height:620}});p.on('pageerror',e=>ok('no page error',false,e.message));
await p.goto('file://'+path.resolve(__dirname,'..')+'/game/index.html?size=100000');await p.waitForFunction('window.game');const part=process.argv[2];
await p.evaluate(()=>{window.fly=(FU,shut,n,down)=>{const G=game,S=G.s;G.pause(true);G.wipe();const W=S.W,H=S.H,X=W>>1,I=G.I,b0=down?H-150:H-7,top=b0-46;
  const box=(k,x0,y0,x1,y1)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*W+x;G.put(i,I[k],293);S.F[i]=2;S.B[i]=60001;}};box('STEEL',X-10,top,X+10,b0);box(FU,X-7,top+3,X+7,b0-8);
  for(let y=b0-8;y<b0-(shut?3:0);y++)for(let x=X-7;x<X+7;x++){const i=y*W+x;G.put(i,0,293);S.F[i]=S.B[i]=0;}
  for(let y=b0;y<H;y++)for(const x of [X-10,X-9,X+8,X+9]){const i=y*W+x;G.put(i,I.STEEL,293);S.F[i]=1;}
  const at=()=>{let y=0,x=0,n=0;for(let i=0;i<W*H;i++)if(S.T[i]===I.STEEL&&S.F[i]!==1){y+=i/W|0;x+=i%W;n++;}return [H-y/n,x/n];},[y0,x0]=at();let up=0,side=0;
  for(let q=0;q<n;q++){if(q>4&&q<30)for(let x=X-7;x<X+7;x++){const i=(b0-9)*W+x;if(S.T[i]===I[FU])S.K[i]=Math.max(S.K[i],1100);}G.step();const [y,x]=at();up=Math.max(up,y-y0);side=Math.max(side,Math.abs(x-x0));}return {up:+up.toFixed(1),side:+side.toFixed(1)};};});
if(!part||part==='0'){const r=await p.evaluate(()=>fly('FUEL',0,40));ok('a steel tube of rocket fuel with an open end climbs',r.up>60,r);ok('and goes up rather than sideways',r.side<r.up*.35,r);}
if(!part||part==='1'){const r=await p.evaluate(()=>fly('GUN',0,20));ok('gunpowder drives one as well',r.up>40,r);const s=await p.evaluate(()=>fly('STONE',0,40));ok('without a propellant it stays where it is',s.up<2,s);}
await b.close();console.log(bad?bad+' failed':'all fine');process.exit(bad?1:0);})();
