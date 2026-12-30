/* ---------- challenges: a place, a few materials, a budget, and then the ordinary physics decides. Nothing here moves a grain; it only sets the scene and measures ---------- */
const GWIDE=240;let goal=null,goalWas=null,goalT=0,goalDone={};try{goalDone=JSON.parse(localStorage.getItem('pp-goals'))||{};}catch{}
const LOOSE=t=>['SAND','SOIL','RUST','C','Pb'].includes(M[t].key)||stateOf(t,env.K)!==1;
// scene coordinates: x from the left of the 240 wide place, y from the ground, up is negative
const gset=(x0,y0,x1,y1,k,f=0,o)=>mason(goal.x+x0,goal.y+y0,goal.x+x1,goal.y+y1,k,f,o);
const gcell=(x,y)=>(goal.y+y)*W+goal.x+x;
const gscan=(x0,y0,x1,y1,f)=>{for(let y=Math.max(0,goal.y+y0);y<Math.min(Hh,goal.y+y1);y++)for(let x=Math.max(0,goal.x+x0);x<Math.min(W,goal.x+x1);x++)f(y*W+x,x-goal.x,y-goal.y);};
const gland=()=>{mason(0,goal.y,W,Hh,'STONE',1);};
const byCost=(...c)=>used=>used<=c[1]?3:used<=c[0]?2:1; // stars for spending little
const coins=n=>n.toLocaleString('en')+(n===1?' coin':' coins');
const ORDERS=[
 {k:'SALT',n:[80,150,210],mats:{Na:1,Cl:1},tip:'Sodium and chlorine.'},
 {k:'H2O',n:[60,120,180],mats:{H:1,O:1},tip:'Hydrogen and oxygen. Only liquid water or ice counts, so let the steam cool.'},
 {k:'Fe',n:[100,180,260],mats:{RUST:1,C:1},tip:'Iron oxide and carbon. It takes real heat, like in a furnace.'},
 {k:'ACID',n:[80,160,240],mats:{H:1,Cl:1},tip:'Hydrogen and chlorine. Nothing happens until something sets them off.'},
 {k:'LYE',n:[80,130,180],mats:{K:1,H2O:1},tip:'Potassium and water. Mind the hydrogen it gives off.'}];
const GOALS={
 'Bridge':{about:'Three tungsten blocks have to stand on your bridge.',mats:{WOOD:1,CONC:1,Fe:2,STEEL:3,Ti:4},budget:2400,zone:[34,-50,206,10],stars:byCost(1200,1000),
  how:'Span the gap. After Start three heavy blocks come down in the middle, one after another. All three must still be up after 16 seconds. What you draw is one piece wherever it touches, and it rests on the banks.',
  scene(o){gland();gset(62,0,178,38,0);o.hold=[];},
  start(o){o.next=0;},
  tick(o){if(o.next<3&&o.t===[2,240,480][o.next]){let top=0;gscan(102,-90,138,20,(i,x,y)=>{if(T[i]&&y<top)top=y;});const b=freshB();gset(106,top-15,134,top-1,'W',2);gscan(106,top-15,134,top-1,i=>{B[i]=b;VX[i]=VY[i]=0;});o.next++;}
   if(o.t%20===0){let n=0,l=0;gscan(-20,-110,260,40,(i,x,y)=>{if(T[i]===74){n++;if(y>14)l++;}});o.low=l;if(l>20)return[0,'A block went down into the gap.'];}
   if(o.t>960)return[o.g.stars(o.spent),`All three blocks are up, for ${coins(o.spent)}.`];},
  show:o=>`Blocks on the bridge: ${o.next||0} of 3`},
 'Demolition':{about:'Bring a tower down and spare the house beside it.',mats:{TNT:5,NITRO:6,DCORD:1,FUSE:1,THERM:1},budget:500,zone:[50,-90,128,0],tools:['spark','hot'],stars:byCost(160,70),lines:[-42],
  how:'Place charges and cords, press Start, then light them with the Spark tool. Ten seconds later nothing of the tower may reach above the line, and at least three quarters of the house must be whole.',
  scene(o){gland();tower2(goal.x+72,goal.y,34,6);house2(goal.x+198,goal.y);o.all=0;gscan(190,-40,232,0,i=>{if(T[i])o.all++;});o.high=74;},
  start(o){o.bang=0;tool='spark';o.ex=0;gscan(...o.g.zone,i=>{if(EX[T[i]])o.ex++;});},
  tick(o){if(!o.bang&&o.t%5===0){let n=0;gscan(...o.g.zone,i=>{if(EX[T[i]])n++;});if(n<o.ex*.8)o.bang=o.t;}
   if(o.t%30===0){o.now=0;gscan(40,-120,140,0,(i,x,y)=>{if(F[i]===2&&T[i]&&-y>o.now)o.now=-y;});let n=0;gscan(190,-44,232,1,i=>{if(F[i]===2&&(T[i]===I.WOOD||T[i]===I.GLASS))n++;});o.left=Math.min(1,n/o.all);}
   if(o.bang?o.t-o.bang>600:o.t>5400){const d=o.now<=42,h=o.left>=.75;return d&&h?[o.g.stars(o.spent),`Down, with ${Math.round(o.left*100)}% of the house intact, for ${coins(o.spent)}.`]:[0,d?`The tower is down, but only ${Math.round(o.left*100)}% of the house is left.`:`The tower still stands ${o.now} grains high.`];}},
  show:o=>`Tower: ${Math.round((o.now??o.high)/o.high*100)}% of its height. House: ${Math.round((o.left??1)*100)}% intact`},
 'Bunker':{about:'Keep glass and timber whole under a bomb.',mats:{SAND:.2,SOIL:.2,CONC:1,STEEL:3,Pb:3},budget:4200,zone:[50,-62,190,0],stars:byCost(3000,2400),
  how:'Build a shelter over the bottles and the crate. After Start a big bomb goes off right above. Four fifths of the glass and timber must stay whole. Bare concrete cracks when it is bent; steel does not.',
  scene(o){gland();for(let q=0;q<3;q++){gset(107+q*6,-9,111+q*6,0,'GLASS',2);gset(108+q*6,-9,110+q*6,-2,0);}gset(126,-8,136,0,'WOOD',2);gset(128,-6,134,-2,0);o.all=0;gscan(100,-14,142,0,i=>{if(T[i])o.all++;});
   gset(112,-104,128,-94,'TNT',1);gset(110,-106,130,-104,'STEEL',1);gset(110,-104,112,-94,'STEEL',1);gset(128,-104,130,-94,'STEEL',1);},
  start(){},
  tick(o){if(o.t===60)gscan(118,-99,122,-95,i=>{K[i]=1600;warm(i);wake(i);});if(o.t%30===0){let n=0;gscan(80,-30,160,2,i=>{if((T[i]===I.GLASS||T[i]===I.WOOD)&&F[i]===2)n++;});o.left=n/o.all;}
   if(o.t>900)return o.left>=.8?[o.g.stars(o.spent),`${Math.round(o.left*100)}% is whole, for ${coins(o.spent)}.`]:[0,`Only ${Math.round(o.left*100)}% of it is whole.`];},
  show:o=>`Inside: ${Math.round((o.left??1)*100)}% whole`},
 'Reactor':{about:'The cooling pump is about to fail. Get what you can out of the reactor without a meltdown.',live:true,mats:{},wide:1,
  how:'Work the rods in the Reactor panel. After 30 seconds the pump fails for good, and from then on the water that boils off does not come back. The fuel must still be whole at 2 minutes, and it stays hot long after a stop. More electricity earns more stars.',
  scene(o){gland();o.sum=0;const was=[buildSel,mouse.x,mouse.y];buildSel='Power plant';mouse.x=goal.x+140;mouse.y=goal.y-56;placeBuild();[buildSel,mouse.x,mouse.y]=was;o.fuel=0;gscan(0,-116,240,2,i=>{if(T[i]===I.UOX)o.fuel++;});},
  tick(o){o.sum+=(o.last===undefined?0:Math.max(0,watts-o.last))+0;o.last=watts;if(o.t===1800){gscan(0,-116,240,2,i=>{if(T[i]===I.SWCH)L[i]=0;});say('The pump has failed');msgT=240;}if(o.t%30===0){let n=0;gscan(0,-116,240,2,i=>{if(T[i]===I.UOX&&F[i]===1)n++;});if(n<o.fuel*.97)return[0,'The core is melting.'];}
   if(o.t>=7200){const s=o.sum>=o.g.need[2]?3:o.sum>=o.g.need[1]?2:o.sum>=o.g.need[0]?1:0;return[s,`${Math.round(o.sum).toLocaleString('en')} units of electricity.`];}},
  need:[100000,250000,450000],show:o=>`Electricity so far: ${Math.round(o.sum).toLocaleString('en')}. Stars at ${o.g.need.map(v=>v.toLocaleString('en')).join(', ')}. ${Math.max(0,Math.ceil((7200-o.t)/60))} s left`},
 'Chemistry':{about:'Make what is ordered from the elements given.',live:true,tools:['spark','hot','cold'],budget:1000,zone:[60,-100,180,0],
  how:'Pour, mix, heat, cool or spark. Everything reacts as it does anywhere else in the game. The more of the product you have at once, the more stars.',
  scene(o){gland();const q=o.order=ORDERS[(goalDone.order=((goalDone.order??-1)+1)%ORDERS.length)];o.mats=q.mats;o.most=0;gset(76,-60,80,0,'GLASS',1);gset(160,-60,164,0,'GLASS',1);gset(76,-4,164,0,'GLASS',1);},
  tick(o){if(o.t%15===0){let n=0;const t=I[o.order.k]||0;gscan(0,-120,240,2,i=>{if(T[i]===t&&(o.order.k!=='H2O'||stateOf(t,K[i],i)!==3))n++;});o.now=n;o.most=Math.max(o.most,n);if(n>=o.order.n[2])return[3,`${n} grains of ${M[t].name.toLowerCase()} from ${Math.round(o.spent)} poured.`];}},
  finish(o){const s=o.order.n.filter(v=>o.now>=v).length;return[s,`${o.now||0} grains of ${M[I[o.order.k]].name.toLowerCase()}.`];},
  show:o=>`Ordered: ${M[I[o.order.k]].name}. ${o.order.tip} You have ${o.now||0} grains. Stars at ${o.order.n.join(', ')}`},
 'Flood':{about:'A dam breaks. Keep the water out of the town.',mats:{SAND:.2,SOIL:.2,CONC:1,STEEL:3},dig:.2,budget:500,zone:[84,-60,160,24],stars:byCost(200,90),
  how:'Build in the marked ground between the dam and the town, or dig: the right mouse button digs soil, at the same price as pouring it. After Start the dam breaks. The wave runs a long way up a slope, so a low heap will not stop it. A thin wall on its own tips over; a foot on the side of the water holds it down. Less than a twentieth of the lake may reach the town.',
  scene(o){gland();gset(74,0,170,28,'SOIL',1);gset(-goal.x,-54,4,0,'STONE',1);gset(4,-48,62,0,'H2O');gset(62,-54,70,0,'CONC',1);house2(goal.x+178,goal.y);house2(goal.x+210,goal.y);o.lake=58*48;o.wet=0;},
  start(){},
  tick(o){if(o.t===30)gscan(62,-40,70,0,i=>{if(T[i]===I.CONC){F[i]=0;wake(i);}});if(o.t%10===0){let n=0;gscan(172,-60,W,30,i=>{if(T[i]===WATER)n++;});o.wet=Math.max(o.wet,n/o.lake);}
   if(o.t>1500)return o.wet<.05?[o.g.stars(o.spent),`The town is dry, for ${coins(o.spent)}.`]:[0,`${Math.round(o.wet*100)}% of the lake got into the town.`];if(o.wet>.3)return[0,'The town is flooded.'];},
  show:o=>`Water in the town: ${Math.round((o.wet||0)*100)}% of the lake`},
 'Quake':{about:'Build a tower that outlasts three earthquakes.',mats:{WOOD:1,CONC:1,Fe:2,STEEL:3,Ti:4},budget:700,zone:[80,-118,160,0],
  how:'Build at least up to the green line. After Start come a weak, a strong and a great earthquake. Each one the tower still reaches the orange line after earns a star.',lines:[-100,-86],
  scene(){gland();},ready(o){let h=0;gscan(...o.g.zone,(i,x,y)=>{if(F[i]===2&&-y>h)h=-y;});return h>=100?'':'The tower has to reach the green line first.';},
  start(o){o.past=0;},
  tick(o){const at=[30,500,1100],end=[440,1040,1860];for(let q=0;q<3;q++)if(o.t===at[q])startQuake(q);
   if(o.t%10===0){let h=0;gscan(-40,-112,280,0,(i,x,y)=>{if(F[i]===2&&-y>h)h=-y;});o.now=h;}
   for(let q=0;q<3;q++)if(o.t===end[q]){if(o.now<86)return[o.past,o.past?`It fell in earthquake ${q+1} of 3.`:'It fell in the first earthquake.'];o.past++;if(q===2)return[3,'It stands after all three.'];}},
  show:o=>`Height ${o.now??0}. Earthquakes survived: ${o.past||0} of 3`}
};
const matsOf=o=>o.mats||o.g.mats;
const priceOf=t=>goal&&matsOf(goal)[M[t]&&M[t].key];
// what the plan costs: grains placed and grains dug, compared with how the place was handed over
function goalCount(){const o=goal;if(!o||o.g.live||o.phase!=='build')return;let n=0;gscan(...o.g.zone,(i,x,y)=>{const q=(y+o.y)*W+x+o.x;if(T[q]===o.base[q])return;if(T[q])n+=priceOf(T[q])||0;if(o.base[q])n+=o.g.dig||0;});o.spent=Math.round(n*10)/10;}
// every grain the brush wants to change asks here first
function goalLets(i,x,y,erase){const o=goal,z=o.g.zone;if(o.phase==='done')return false;
  if(tool&&tool!=='erase'){return !!(o.g.tools&&o.g.tools.includes(tool)&&(o.g.live||o.phase==='run'));}
  const no=m=>{if(msg!==m||msgT<30)say(m);return false;};
  if(!z||o.phase==='run'&&!o.g.live)return false;const a=x-o.x,b=y-o.y;if(a<z[0]||a>=z[2]||b<z[1]||b>=z[3])return false;
  if(erase||tool==='erase'){if(!T[i])return false;if(o.g.live)return o.base[i]!==T[i];if(!o.base[i]){o.spent-=priceOf(T[i])||0;return true;}if(!o.g.dig||T[i]!==I.SOIL)return false;if(o.spent+o.g.dig>o.g.budget)return no('The budget is spent');o.spent+=o.g.dig;return true;}
  if(T[i])return false;const p=priceOf(sel);if(p===undefined)return no('Not part of this challenge');if(o.spent+p>o.g.budget)return no('The budget is spent');return true;}
const goalPaid=()=>{goal.spent+=priceOf(sel)||0;};
const goalSnap=()=>[W,Hh,T.slice(),K.slice(),L.slice(),C.slice(),F.slice(),A.slice(),B.slice(),folkCopy(folk)];
function goalLoad(n){const g=GOALS[n];if(!goal)goalWas={wx,cells,bw,bh,w:goalSnap(),env,atm,grav,edges,speed,sel,tool,paused};const again=goal&&goal.n===n&&goal.order;goal=null;wx=calmWx();if(env!==ENVS[0]||airK()!==ENVS[0].K)setEnv(ENVS[0]);setAtm(1);showAtm();grav=1;setEdges(0);label();setSpeed(1);if(cells<100000){cells=100000;fit();}wipe();undo.length=0;tmReset();const wide=Math.min(W,GWIDE*1.04/Math.max(.4,1-310/Math.max(1,cv.clientWidth))),x=Math.max(0,Math.round((W-wide)/2+GWIDE*.02));
  goal={n,g,t:0,spent:0,phase:g.live?'run':'build',x,y:Hh-44};if(again)goalDone.order=ORDERS.indexOf(again)-1;g.scene(goal);goal.base=T.slice();tool='';const m=Object.keys(matsOf(goal));if(m.length)sel=I[m[0]];else if(g.tools)tool=g.tools[0];
  setBrush(g.live?3:1);document.body.classList.add('ingoal');pause(!g.live);openTray('');info();goalPanel();const z=Math.min(zMax(),W/wide,Hh/160);setView(z,x-GWIDE*.02,Hh);}
function goalGo(){const o=goal;if(!o||o.phase!=='build')return;const why=o.g.ready&&o.g.ready(o);if(why){say(why);return;}goalCount();o.plan=goalSnap();const id=freshB();
  // everything drawn is one piece wherever it touches
  gscan(...o.g.zone,i=>{if(F[i]===2&&T[i]!==o.base[i])B[i]=id;});bod.clear();o.phase='run';o.t=0;AW.fill(30);o.g.start(o);marks();info();goalPanel();pause(false);}
function goalTick(){const o=goal;if(o.phase!=='run')return;o.t++;const r=o.g.tick(o);if(r)goalEnd(r);}
function goalEnd([s,text]){const o=goal;o.phase='done';o.res=[s,text];if(s>(goalDone[o.n]||0))goalDone[o.n]=s;try{localStorage.setItem('pp-goals',JSON.stringify(goalDone));}catch{}goalPanel();}
// back to the drawing board, with the plan as it was
function goalBack(){const o=goal;if(!o||!o.plan)return;const base=o.base;restore(...o.plan);for(const k of ['now','left','wet','past','next','low','bang'])delete o[k];o.wet=0;o.base=base;o.phase='build';o.t=0;tool='';pause(true);goalCount();marks();info();goalPanel();}
function goalLeave(){if(!goal)return;const w=goalWas;goal=goalWas=null;document.body.classList.remove('ingoal');wx=w.wx;setEnv(w.env);setAtm(w.atm);showAtm();grav=w.grav;setEdges(w.edges);label();setSpeed(w.speed);setBrush(0,w.bw,w.bh);undo.length=0;tmReset();if(cells!==w.cells){cells=w.cells;fit();}restore(...w.w);sel=w.sel;tool=w.tool;pause(w.paused);setView(1,0,0);info();marks();goalPanel();}
const goalOff=()=>{if(goal){cells=goalWas.cells;goal=goalWas=null;document.body.classList.remove('ingoal');goalPanel();}}; // another world is being loaded
const starText=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function goalPanel(){const e=$('goal'),o=goal;e.hidden=!o;if(!o)return;const g=o.g,put2=(id,s)=>{$(id).textContent=s;$(id).hidden=!s;};
  $('gname').textContent=o.n;put2('ghow',o.phase==='done'?'':g.how);
  const m=$('gmats');m.replaceChildren();const add=(txt,col,on,act)=>{const b=document.createElement('button');if(col){const i=document.createElement('i');i.style.background=col;b.append(i);}b.append(txt);b.setAttribute('aria-pressed',on);b.onclick=()=>{act();goalPanel();};m.append(b);};
  if(o.phase==='build'||g.live&&o.phase==='run')for(const k in matsOf(o)){const t=I[k],p=matsOf(o)[k];add(M[t].name+(g.live?'':`, ${p}`),`rgb(${M[t].col})`,!tool&&sel===t,()=>pick(t));}
  if(o.phase==='build')add('Erase','',tool==='erase',()=>{tool='erase';marks();info();});
  if(o.phase==='run'&&g.tools)for(const k of g.tools)add(TOOLS[k][0],'',tool===k,()=>{tool=k;marks();info();});
  m.hidden=!m.children.length;$('ggo').hidden=o.phase!=='build';$('gend').hidden=!(o.phase==='run'&&g.finish);$('gback').hidden=!o.plan||o.phase==='build';
  const r=$('gres');r.hidden=o.phase!=='done';if(o.res&&o.phase==='done'){$('gstar').textContent=starText(o.res[0]);$('gwhy').textContent=(o.res[0]?'':'Not this time. ')+o.res[1];}$('gagain').textContent=g.live?'Try again':'Start over';goalT=0;goalShow(performance.now());}
function goalShow(now){const o=goal;if(!o||now-goalT<200)return;goalT=now;goalCount();const g=o.g,b=$('gcost');b.hidden=!g.budget||o.phase==='done';if(g.budget)b.textContent=g.live?`Poured: ${Math.round(o.spent)} of ${g.budget} grains`:`Cost: ${Math.round(o.spent).toLocaleString('en')} of ${coins(g.budget)}`+(g.stars?`. ${[3,2].map(s=>{let c=0;for(let v=g.budget;v>0;v-=10)if(g.stars(v)===s){c=v;break;}return `${s} stars up to ${c.toLocaleString('en')}`;}).join(', ')}`:'');
  if(o.phase==='build'&&o.n==='Quake'){let h=0;gscan(...g.zone,(i,x,y)=>{if(F[i]===2&&-y>h)h=-y;});o.now=h;}
  const t=o.phase==='done'?'':g.show(o);$('gnow').textContent=t;$('gnow').hidden=!t;}
// the building ground, drawn over the world
function goalDraw(c,z1){const o=goal;if(!o)return;const z=o.g.zone;c.save();c.lineWidth=1.5;c.setLineDash([7,6]);const X=x=>(o.x+x)*z1,Y=y=>(o.y+y)*z1;if(z&&(o.phase==='build'||o.g.live&&o.phase==='run')){c.strokeStyle='#ffffff8c';c.strokeRect(X(z[0]),Y(z[1]),(z[2]-z[0])*z1,(z[3]-z[1])*z1);}
  if(o.g.lines)o.g.lines.forEach((y,q)=>{c.strokeStyle=q||o.g.lines.length<2?'#ff6a2b':'#7dffb0';c.beginPath();c.moveTo(X(z[0]-12),Y(y));c.lineTo(X(z[2]+12),Y(y));c.stroke();});c.restore();}
function goalList(){const l=$('goals');l.replaceChildren();let sum=0;for(const n in GOALS){const s=goalDone[n]||0,b=document.createElement('button'),t=document.createElement('b'),p=document.createElement('span'),r=document.createElement('i');sum+=s;t.textContent=n;p.textContent=GOALS[n].about;r.textContent=starText(s);r.setAttribute('aria-label',`${s} of 3 stars`);b.append(t,r,p);b.onclick=()=>goalLoad(n);l.append(b);}
  $('gsum').textContent=`${sum} of ${Object.keys(GOALS).length*3} stars. Your best result in each is kept on this PC.`;}
$('ggo').onclick=goalGo;$('gend').onclick=()=>goalEnd(goal.g.finish(goal));$('gback').onclick=goalBack;$('gagain').onclick=()=>goalLoad(goal.n);$('gquit').onclick=goalLeave;$('gnext').onclick=()=>{openTray('goals');};
