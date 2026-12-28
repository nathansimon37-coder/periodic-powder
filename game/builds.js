/* ---------- builds: ready-made contraptions, drawn on a small grid and stamped wherever you click ---------- */
const BUILDS={
 'Atomic bomb':[34,52,'A uranium core with a polonium and beryllium neutron starter. Spark or heat the fuse on top: the charge heats the starter and the chain reaction does the rest.',(r,o)=>{
   o(17,30,16,20,'STEEL',{c:1});r(5,2,29,12,'STEEL',{c:1});r(8,4,26,12,0);o(17,30,13,17,0);
   o(17,34,12.4,12.4,'U',{f:1});r(6,17,28,22,'Be',{f:1});for(let x=7;x<27;x+=2)r(x,18,x+1,21,'Po',{f:1});r(12,8,22,16,'TNT',{f:1});r(16,0,18,8,'GUN',{f:1});}],
 'Pocket nuke':[14,20,'Barely bigger than a person, and enough for a city. A small uranium core in a beryllium shell that throws the neutrons back. Spark or heat the fuse on top: thermite heats the starter.',(r,o)=>{
   o(7,13,7,7,'STEEL',{c:1});o(7,13,6,6,'Be',{f:1});o(7,13,4.7,4.7,'U',{f:1});r(3,6,11,9,'Be',{f:1});for(let y=6;y<9;y++)for(let x=3+(y&1);x<11;x+=2)r(x,y,x+1,y+1,'Po',{f:1});r(4,3,10,6,'THERM',{f:1});r(6,0,8,3,'GUN',{f:1});}],
 'Dynamite':[18,24,'Three sticks and a fuse. Spark, heat or burn the top.',(r)=>{for(let q=0;q<3;q++)r(q*6,8,q*6+5,24,'TNT',{f:1});r(0,14,17,16,'WOOD',{f:1});r(8,0,10,7,'FUSE',{f:1});r(2,7,15,8,'DCORD',{f:1});}],
 'Blast cap':[34,34,'A steel cup over a pool of nitroglycerin. Heat the inside or spark the fuse at the side and it goes up.',(r)=>{r(0,0,34,4,'STEEL',{c:1});r(0,4,4,34,'STEEL',{c:1});r(30,4,34,34,'STEEL',{c:1});r(4,27,30,34,'NITRO');r(4,24,7,27,'THERM');r(5,22,6,24,'THERM',{K:1300});}],
 'Mortar':[22,56,'Fixed steel barrel, a charge and an iron shot that fits it closely: a loose one can jam and burst the barrel. Spark the fuse at the bottom left.',(r)=>{r(3,0,6,56,'STEEL',{f:1});r(18,0,21,56,'STEEL',{f:1});r(3,53,21,56,'STEEL',{f:1});r(6,45,18,53,'TNT',{f:1});r(0,50,6,52,'GUN',{f:1});r(6,33,18,44,'Fe',{c:1});}],
 'Rocket':[22,60,'Titanium shell packed with solid fuel that burns upward from the nozzle. Use Spark, Heat or Fire on the tail.',(r)=>{for(let y=0;y<14;y++){const w=.8+y*.6;r(11-w,y,11+w,y+1,'Ti',{c:1});}r(2,14,20,52,'Ti',{c:1});for(let y=52;y<60;y++){const g=(y-52)*.25;r(2-g,y,4-g,y+1,'Ti',{c:1});r(18+g,y,20+g,y+1,'Ti',{c:1});}r(4,18,18,52,'FUEL',{c:1});}],
 'Steam bomb':[34,30,'White-hot tungsten sealed in glass with water. No fuse: it goes by itself in about a second.',(r)=>{r(0,0,34,30,'GLASS',{f:1});r(3,3,31,27,0);r(3,15,31,27,'H2O',{K:365});r(9,18,25,24,'W',{K:3300,f:1});}],
 'Reactor':[64,56,'Uranium rods in water, held back by hafnium control rods. Erase the control rods and it runs away.',(r)=>{r(0,8,4,56,'STONE',{f:1});r(60,8,64,56,'STONE',{f:1});r(0,52,64,56,'STONE',{f:1});r(4,14,60,52,'H2O');for(let q=0;q<5;q++){r(8+q*11,20,11+q*11,46,'U',{f:1});if(q<4)r(13+q*11,0,17+q*11,50,'Hf',{f:1});}r(30,48,34,50,'Cf',{f:1});}],
 'Hydrogen tank':[30,24,'Glass full of hydrogen. Harmless until the glass breaks near a flame.',(r)=>{r(0,0,30,24,'GLASS',{f:1});r(2,2,28,22,'H');}],
 'House':[56,46,'Timber walls, glass windows, stone chimney. Burns well.',(r)=>{for(let y=0;y<16;y++)r(28-y*1.75,y+2,28+y*1.75,y+3,'WOOD',{c:1});for(let y=5;y<16;y++)r(28-y*1.75+5,y+3,28+y*1.75-5,y+4,0);r(4,18,52,21,'WOOD',{c:1});r(4,21,8,46,'WOOD',{c:1});r(48,21,52,46,'WOOD',{c:1});r(26,21,29,46,'WOOD',{c:1});r(4,27,8,35,'GLASS',{c:1});r(48,27,52,35,'GLASS',{c:1});r(42,0,47,13,'STONE',{c:1});}],
 'Tower block':[44,92,'Steel frame with concrete floors. Take out a leg and see what the stress does.',(r)=>{for(let q=0;q<5;q++){const y=q*18;r(0,y,44,y+3,'STEEL',{c:1});r(2,y+3,6,y+18,'STEEL',{c:1});r(38,y+3,42,y+18,'STEEL',{c:1});r(20,y+3,24,y+18,'STEEL',{c:1});}r(0,90,44,92,'STEEL',{c:1});}],
 'Bridge':[110,30,'Steel deck on two stone piers.',(r)=>{r(0,6,12,30,'STONE',{f:1});r(98,6,110,30,'STONE',{f:1});r(2,1,108,6,'STEEL',{c:1});}],
 'Volcano':[110,64,'A stone cone over a lava chamber with a gas charge at the bottom. Erupts as soon as it is placed.',(r)=>{for(let y=0;y<64;y++){const w=12+y*.67;r(55-w,y,55+w,y+1,'STONE',{f:1});}for(let y=0;y<44;y++){const w=8-y*.06;r(55-w,y,55+w,y+1,y<8?0:'STONE',{K:2500});}r(36,40,74,56,'STONE',{K:2700});r(46,54,64,56,'NITRO',{K:293});}],
 'Neon sign':[70,18,'Five noble gases in glass, each with its own battery.',(r)=>{['He','Ne','Ar','Kr','Xe'].forEach((g,q)=>{const x=q*14;r(x,0,x+13,18,'GLASS',{f:1});r(x+2,2,x+11,16,g);r(x,7,x+2,11,'BATT');});}],
 'Vibranium shelter':[50,36,'Soaks up blasts, then lets them back out. Put something fragile inside.',(r)=>{r(0,0,50,36,'VIB',{f:1});r(5,5,45,36,0);r(8,26,16,36,'PLANT',{f:1});r(30,24,42,36,'WOOD',{f:1});}]
};
BUILDS['Door']=[2,11,'People walk through it. Everything else is stopped, as by any thin wooden wall, and it burns like one.',(r)=>{r(0,0,2,11,'WOOD',{c:1,L:77});}];
BUILDS['Ladder']=[4,48,'People climb it, up through a hole in a floor or down a shaft.',(r)=>{for(let y=0;y<48;y+=1)if(y%3===0)r(0,y,4,y+1,'WOOD',{f:1,L:78});else{r(0,y,1,y+1,'WOOD',{f:1,L:78});r(3,y,4,y+1,'WOOD',{f:1,L:78});}}];
BUILDS['Prism']=[52,45,'Bends each color by its own amount. Point a white laser at one of the slanting sides.',(r)=>{for(let y=0;y<45;y++){const w=Math.round((y+1)*.577);r(26-w,y,26+w,y+1,'PRSM',{f:1});}}];
BUILDS['Lens']=[24,64,'Beams that go in side by side meet in one point behind it. The other way round, it spreads them.',(r)=>{for(let y=0;y<64;y++){const w=Math.round(Math.sqrt(48.7*48.7-(y-31.5)**2)-36.7);if(w>0)r(12-w,y,12+w,y+1,'GLASS',{f:1});}}];
BUILDS['Hollow mirror']=[16,72,'Throws beams that come in side by side back through one point, as in a searchlight or a solar oven.',(r)=>{for(let y=0;y<72;y++){const x=12-Math.round(60-Math.sqrt(3600-(y-35.5)**2));r(x-1,y,x+3,y+1,'MIRR',{f:1});}}];
BUILDS['Terrarium']=[120,84,'A sealed glass world: pond, damp soil and seeds. Water evaporates, clouds over, rains and gets drunk by the plants. Warm the pond gently to speed it up.',(r)=>{r(0,0,120,84,'GLASS',{f:1});r(3,3,117,81,0);r(3,74,117,81,'STONE',{f:1});r(52,64,117,74,'SOIL',{L:3});r(50,62,53,74,'STONE',{f:1});r(3,66,50,74,'H2O',{K:300});for(let q=0;q<8;q++)r(57+q*7,63,58+q*7,64,'SEED');}];
BUILDS['Plain beam']=[90,22,'A concrete beam on two blocks. Pile weight on it and it snaps in the middle.',(r)=>{r(0,8,12,22,'STONE',{f:1});r(78,8,90,22,'STONE',{f:1});r(2,0,88,8,'CONC',{c:1});}];
BUILDS['Reinforced beam']=[90,22,'The same beam with steel bars (rebar) near the bottom, where the pull is. Carries several times as much.',(r)=>{r(0,8,12,22,'STONE',{f:1});r(78,8,90,22,'STONE',{f:1});r(2,0,88,8,'CONC',{c:1});r(4,5,86,7,'STEEL',{c:1});}];
BUILDS['Beam mould']=[90,24,'Timber mould with two rebars on spacers. Pour wet concrete in, wait for it to set, then burn or erase the timber.',(r)=>{r(0,0,4,24,'WOOD',{f:1});r(86,0,90,24,'WOOD',{f:1});r(0,20,90,24,'WOOD',{f:1});for(const x of [16,44,72]){r(x,16,x+2,20,'STONE',{f:1});}r(8,14,82,16,'STEEL',{c:1});}];
BUILDS['Gel torso']=[74,82,'A chest cast in ballistics gel, seen from the side: ribs along the front on the right, the spine at the back on the left. Shoot something at it in slow motion.',(r,o)=>{
  const front=y=>y<8?48+y*1.1:57+Math.sin(Math.min(1,(y-8)/46)*Math.PI)*7+Math.max(0,y-50)*.5;
  for(let y=0;y<82;y++)r(4+(y<8?(8-y)*1.2:0)-Math.max(0,y-58)*.16,y,front(y),y+1,'GEL',{c:1});
  for(let q=0;q<7;q++)r(11,7+q*10.5,21,15+q*10.5,'BONE',{c:1});for(let q=0;q<5;q++){const y=14+q*10;o(front(y)-6,y,2.6,4,'BONE',{c:1});}}];
BUILDS['Candle']=[16,60,'Wax around a cotton wick. Hold Fire or Heat on the wick until it catches. The flame melts the wax, the wick drinks it and the vapour burns.',(r)=>{r(0,8,16,60,'WAX',{c:1});r(7,0,9,57,'WICK',{f:1,L:.5,A:I.WAX});}];
BUILDS['Magnet crane']=[44,40,'A fixed magnet over a pile of iron filings.',(r)=>{r(6,0,38,8,'MAGN',{f:1});r(2,24,42,40,'Fe');}];
BUILDS['Tesla tower']=[30,70,'A tall copper mast. Lightning prefers it to anything nearby.',(r)=>{for(let y=0;y<60;y++){const w=1+y*.05;r(15-w,y,15+w,y+1,'Cu',{f:1});}r(4,60,26,70,'STONE',{f:1});r(12,60,18,64,'Cu',{f:1});}];
BUILDS['Plasma globe']=[44,44,'Krypton in glass, heated until it glows on its own.',(r,o)=>{o(22,22,22,22,'GLASS',{f:1});o(22,22,19,19,'Kr');o(22,22,8,8,'PLAS',{K:14000});}];
BUILDS['Power plant']=[150,112,'A boiling-water reactor. Raise the rods in the Reactor panel: the core boils water, the steam drives the turbine, the radiators turn it back to water and the pump returns it. The switch cuts the pump.',(r)=>{
  r(68,4,146,76,'STEEL',{f:1});r(76,8,142,72,0);r(0,4,72,112,'STEEL',{f:1,K:366});r(4,8,68,108,0,{K:400});for(let q=0;q<80;q++)r(5+q*13%62,9+q*7%36,6+q*13%62,10+q*7%36,'H2O',{K:410});
  for(let q=0;q<5;q++){const x=7+q*13;r(x,62,x+6,100,'Zr',{f:1,K:366});r(x+1,62,x+5,100,'UOX',{f:1,K:366});r(x+2,100,x+3,108,'STAIN',{f:1});if(q<4){r(x+9,103,x+11,110,'RODD');r(x+9,62,x+11,103,'CROD',{f:1,K:366});}}
  for(let y=42;y<108;y++)for(let x=4;x<68;x++)r(x,y,x+1,y+1,'KEEP',{K:366});
  r(68,10,76,60,'TURB');r(68,64,76,70,'PUMP',{L:0});for(let q=0;q<6;q++)r(84+q*10,8,87+q*10,56,'RADI');r(76,68,142,72,'H2O');
  r(71,0,73,10,'WIRE');r(73,0,96,2,'WIRE');for(let q=0;q<4;q++)r(96+q*10,0,104+q*10,3,'LAMP');for(let q=0;q<3;q++)r(104+q*10,0,106+q*10,2,'WIRE');
  r(71,70,73,82,'WIRE');r(73,80,84,82,'WIRE');r(84,78,92,84,'SWCH',{L:1});r(92,80,100,82,'WIRE');r(100,78,108,84,'BATT');}];
let buildSel='';const buildCache={};
function template(n){if(buildCache[n])return buildCache[n];const [w,h,,f]=BUILDS[n],c=new Array(w*h);
  const set=(x,y,k,o={})=>{if(k==='KEEP'){if(c[y*w+x]&&c[y*w+x].t)return;k='H2O';}if(x>=0&&y>=0&&x<w&&y<h)c[y*w+x]=!k&&o.K?{t:0,f:0,K:o.K}:k?{t:I[k],f:o.c?2:o.f||M[I[k]].fix?1:0,K:o.K,L:o.L,A:o.A}:null;};
  f((x0,y0,x1,y1,k,o)=>{for(let y=Math.round(y0);y<Math.round(y1);y++)for(let x=Math.round(x0);x<Math.round(x1);x++)set(x,y,k,o);},
    (cx,cy,rx,ry,k,o)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1)set(x,y,k,o);});
  const pv=document.createElement('canvas');pv.width=w;pv.height=h;const g=pv.getContext('2d');for(let i=0;i<w*h;i++)if(c[i]&&c[i].t){g.fillStyle=`rgb(${M[c[i].t].col})`;g.fillRect(i%w,i/w|0,1,1);}
  return buildCache[n]={w,h,c,pv};}
// the brush size also sets the size of a build
function buildBox(){const b=template(buildSel),s=Math.min(buildSel==='Power plant'||buildSel==='Door'||buildSel==='Ladder'||buildSel==='Glider gun'||buildSel==='Firework'?1:Math.max(1,.75+brush/16),W*.98/b.w,Hh*.98/b.h),w=Math.round(b.w*s),h=Math.round(b.h*s);
  return {b,s,w,h,x:Math.max(0,Math.min(W-w,mouse.x-(w>>1))),y:Math.max(0,Math.min(Hh-h,mouse.y-(h>>1)))};}
function placeBuild(){if(buildSel==='Power plant'&&!T.includes(RODD)){rodIn=1;scram=false;rxSet();} // it is delivered shut down
  const {b,s,w,h,x,y}=buildBox(),id=freshB();for(let q=0;q<h;q++)for(let p=0;p<w;p++){const c=b.c[Math.min(b.h-1,q/s|0)*b.w+Math.min(b.w-1,p/s|0)];if(c===undefined)continue;const i=(y+q)*W+x+p;put(i,0,airK());if(!c)continue;if(!c.t){K[i]=c.K;continue;}put(i,c.t,c.K||airK());F[i]=c.f;if(c.L)L[i]=c.L;if(c.A)A[i]=c.A;if(c.f===2)B[i]=id;}}
BUILDS['Odd charges']=[132,40,'Four made-up explosives, each in its own stone bay with something to try it on. Spark them one at a time: Thumpite under a steel block, Rimeburst in water, Voidite among sand and Stormite between copper posts.',(r)=>{
  r(0,37,132,40,'STONE',{f:1});for(const x of [0,32,65,98,129])r(x,8,x+3,37,'STONE',{f:1});
  r(14,31,21,37,'THUMP',{f:1});r(11,24,24,31,'STEEL',{c:1});
  r(35,26,65,37,'H2O');r(46,29,53,35,'RIME',{f:1});
  r(68,31,98,37,'SAND');r(80,24,86,30,'VOIDT',{f:1});r(82,30,84,37,'STONE',{f:1});
  r(112,31,118,37,'STORM',{f:1});r(103,17,106,37,'Cu',{f:1});r(124,17,127,37,'Cu',{f:1});}];
BUILDS['Diodes']=[70,26,'Two batteries, two lamps and the same two pieces of silicon, once each way round. Only the top one lights: current crosses from P (red) to N (blue).',(r)=>{
  for(const [y,a,b] of [[2,'PSI','NSI'],[16,'NSI','PSI']]){r(0,y,5,y+6,'BATT');r(5,y+2,26,y+4,'WIRE');r(26,y,31,y+6,a,{f:1});r(31,y,36,y+6,b,{f:1});r(36,y+2,60,y+4,'WIRE');r(60,y,68,y+6,'LAMP');}}];
BUILDS['Transistor']=[70,44,'The lamp is dark until you flip the switch. The switch feeds only the thin red strip, and that opens the way through the blue pieces.',(r)=>{
  r(0,32,5,38,'BATT');r(5,34,28,36,'WIRE');r(28,31,33,39,'NSI',{f:1});r(33,26,35,39,'PSI',{f:1});r(35,31,40,39,'NSI',{f:1});r(40,34,60,36,'WIRE');r(60,31,68,39,'LAMP');
  r(33,16,35,26,'WIRE');r(30,8,38,16,'SWCH');r(33,4,35,8,'WIRE');r(31,0,37,4,'BATT');}];
BUILDS['AND gate']=[96,44,'Two transistors in a row. The lamp lights only when both switches are on, which is how a computer decides things.',(r)=>{
  r(0,32,5,38,'BATT');r(5,34,20,36,'WIRE');for(const x of [20,52]){r(x,31,x+5,39,'NSI',{f:1});r(x+5,26,x+7,39,'PSI',{f:1});r(x+7,31,x+12,39,'NSI',{f:1});r(x+5,16,x+7,26,'WIRE');r(x+2,8,x+10,16,'SWCH');r(x+5,4,x+7,8,'WIRE');r(x+3,0,x+9,4,'BATT');}
  r(32,34,52,36,'WIRE');r(64,34,84,36,'WIRE');r(84,31,92,39,'LAMP');}];
BUILDS['EMP test']=[112,84,'Flip the switch at the top. The lamp in the open goes dark for good because its diode burns out. The one in the steel box carries on.',(r)=>{
  r(20,2,34,14,'EMPG');r(34,7,42,9,'WIRE');r(42,4,50,12,'SWCH');r(50,7,56,9,'WIRE');r(56,5,62,11,'BATT');
  r(6,50,106,53,'STEEL',{f:1});r(6,79,106,82,'STEEL',{f:1});r(6,50,9,82,'STEEL',{f:1});r(103,50,106,82,'STEEL',{f:1});
  for(const y of [32,62]){r(16,y,21,y+6,'BATT');r(21,y+2,46,y+4,'WIRE');r(46,y,51,y+6,'PSI',{f:1});r(51,y,56,y+6,'NSI',{f:1});r(56,y+2,84,y+4,'WIRE');r(84,y,92,y+6,'LAMP');}}];
BUILDS['Bubbling lava']=[90,52,'Lava that never sets: a heater block set to 1,900 °C keeps it hot, and cloners in the floor bubble carbon dioxide through it.',(r)=>{
  for(let y=0;y<52;y++){const g=Math.max(0,(20-y)*.35);r(0+g,y,9,y+1,'STONE',{f:1});r(81,y,90-g,y+1,'STONE',{f:1});}r(9,48,81,52,'STONE',{f:1});r(9,45,81,48,'HBLK',{f:1,L:2173,K:2173});
  for(const x of [20,43,66])r(x,43,x+4,45,'CLON',{f:1,A:I.CO2,L:2100});r(9,14,81,43,'STONE',{K:1900});for(const [a,b] of [[9,20],[24,43],[47,66],[70,81]])r(a,43,b,45,'STONE',{K:1900});}];
BUILDS['Particle collider']=[164,17,'Two proton beams, sped up by the green pads, meet head on in the gap. Out of their energy come muons, electrons, antimatter and now and then a Higgs boson.',(r)=>{
  for(const [a,b] of [[0,1],[164,-1]]){const x=(p,q,...z)=>r(b>0?a+p:a-q,z[0],b>0?a+q:a-p,z[1],z[2],{f:1});x(0,2,5,12,'W');x(2,5,5,7,'W');x(2,5,10,12,'W');x(2,5,7,10,'PSRC');x(5,72,5,6,'ACEL');x(5,72,11,12,'ACEL');}}];
BUILDS['Antimatter maker']=[136,30,'A long row of speed-up pads throws protons at a block of tungsten so hard that new particles come out of it, antiprotons among them. That is how real antimatter is made. A sheet of lead catches the rays.',(r)=>{
  r(0,11,2,18,'W',{f:1});r(2,11,5,13,'W',{f:1});r(2,16,5,18,'W',{f:1});r(2,13,5,16,'PSRC',{f:1});r(5,11,112,12,'ACEL',{f:1});r(5,17,112,18,'ACEL',{f:1});r(118,8,123,21,'W',{f:1});r(131,2,136,28,'Pb',{f:1});}];
BUILDS['Glider gun']=[36,9,'The first pattern found in the Game of Life that grows for ever: every 30 beats it sends off another glider. Found by Bill Gosper in 1970.',(r)=>{
  const L=['........................X...........','......................X.X...........','............XX......XX............XX','...........X...X....XX............XX','XX........X.....X...XX..............','XX........X...X.XX....X.X...........','..........X.....X.......X...........','...........X...X....................','............XX......................'];
  L.forEach((l,y)=>[...l].forEach((c,x)=>{if(c==='X')r(x,y,x+1,y+1,'CONW',{f:1});}));}];
// a shell as they are really made: the lifting charge throws it and lights its time fuse, which goes in at the side and reaches the bursting charge near the top of the flight
const starShell=(r,x0,y0,A)=>{r(x0,y0,x0+14,y0+18,'WOOD',{c:1});r(x0,y0+18,x0+14,y0+20,'STEEL',{c:1});r(x0+1,y0+1,x0+13,y0+14,'FWST',{c:1,A:A[0]});r(x0+7,y0+1,x0+13,y0+14,'FWST',{c:1,A:A[1]});r(x0+4,y0+4,x0+10,y0+11,'GUN',{c:1});r(x0+5,y0+5,x0+9,y0+10,'TNT',{c:1});r(x0+5,y0+11,x0+10,y0+18,'STEEL',{c:1});r(x0+6,y0+11,x0+8,y0+20,'FUSE',{c:1});};
BUILDS['Firework']=[30,80,'A shell of colored stars around a bursting charge, in a steel tube. Light the fuse at the bottom left. The gunpowder at the bottom throws it up and lights the fuse in its base, which sets it off near the top. Build it out in the open.',(r)=>{
  r(1,0,5,80,'STEEL',{f:1});r(25,0,29,80,'STEEL',{f:1});r(1,75,29,80,'STEEL',{f:1});r(5,70,25,75,'GUN',{f:1});r(0,72,5,74,'FUSE',{f:1});starShell(r,8,50,[38,56]);}];
BUILDS['Shielded house']=[70,70,'A house with a shield generator under it. Throw something at it. The generator recharges by itself; how much it has left shows when you point at it.',(r)=>{
  r(0,62,70,70,'STONE',{f:1});for(let y=0;y<14;y++)r(35-y*1.4,y+20,35+y*1.4,y+21,'WOOD',{f:1});r(18,34,52,62,'WOOD',{f:1});r(20,36,50,61,0);r(18,42,20,52,'GLASS',{f:1});r(50,42,52,52,'GLASS',{f:1});r(32,58,38,62,'SHGN',{f:1,L:48});}];
BUILDS['Tesla coil']=[110,64,'Flip the switch. The coil throws lightning at the metal ball and the ground, and the neon tubes glow without a wire. Keep wood and people away.',(r)=>{
  r(0,60,110,64,'STONE',{f:1});r(50,22,56,60,'TESC',{f:1});r(46,16,60,22,'TESC',{f:1});r(20,48,28,56,'BATT',{f:1});r(28,51,34,53,'WIRE');r(34,48,41,56,'SWCH');r(41,51,50,53,'WIRE');
  for(const x of [6,84]){r(x,20,x+8,44,'GLASS',{f:1});r(x+2,22,x+6,42,'Ne');}r(98,34,106,42,'Cu',{f:1});r(101,42,103,60,'Cu',{f:1});}];
BUILDS['Arc furnace']=[84,60,'Two electrodes over a pot of iron. The arc jumps from one into the iron and melts it. Real steel works run like this.',(r)=>{
  r(18,30,22,58,'CERA',{f:1});r(62,30,66,58,'CERA',{f:1});r(18,54,66,58,'CERA',{f:1});r(22,44,62,54,'Fe');r(28,10,34,38,'ETRD',{f:1});r(50,10,56,38,'ETRD',{f:1});
  for(const [a,b,c,d] of [[4,12,12,28],[72,80,56,72]]){r(a,12,b,20,'BATT',{f:1});r(c,15,d,17,'WIRE');}}];
BUILDS['Ray logic']=[120,50,'Two ray emitters whose beams cross. Where they meet the light stays, and the lamp at the end blinks each time a beam gets through to it.',(r)=>{
  r(0,20,8,28,'BATT',{f:1});r(8,23,22,25,'WIRE');r(22,23,23,24,'RAYE',{f:1});r(100,22,110,25,'WIRE');r(110,18,118,28,'LAMP');r(56,42,64,50,'BATT',{f:1});r(59,38,61,42,'WIRE');r(59,37,60,38,'RAYE',{f:1});}];
BUILDS['Exotic matter jar']=[50,44,'Exotic matter in a glass jar. Fire electrons into it from the particle menu, or put a live wire in it, and stand back.',(r)=>{
  r(6,8,10,40,'GLASS',{f:1});r(40,8,44,40,'GLASS',{f:1});r(6,36,44,40,'GLASS',{f:1});r(10,16,40,36,'EXOT');}];
