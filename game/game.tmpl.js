'use strict';
{
const $ = id => document.getElementById(id), AIR = 28.97;
//CORE
const hex = h => [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)];

/* ---------- materials ---------- */
const M = [null], ID = {};           // M[id] = material; ids 1..118 are atomic numbers
const add = m => { m.id = M.length; M.push(m); ID[m.key] = m.id; return m.id; };
for (const line of ELEMENTS.split('\n')) {
  const [sym,name,mass,ml,bl,den,col,cat,fact] = line.split('|');
  add({key:sym,sym,name,mass:+mass,ml:+ml,bl:+bl,den:+den,col:hex(col),cat,fact,tab:'el'});
}
const NZ = 118;
// phase: 0 follows temperature, 1 solid, 2 liquid, 3 gas
const mat = (key,name,col,den,ml,bl,o,fact) => add({key,name,sym:o.sym||name.slice(0,2),col:hex(col),den,ml,bl,mass:o.mass||60,fact,tab:'co',...o});
mat('FIRE','Fire','ff8a2a',.0003,0,0,{phase:3,mass:9,sym:'Fi'},'Spreads to anything hot enough to burn.');
mat('H2O','Water','3f86e8',1,273.15,373.15,{sym:'H₂O',mass:18,cd:.35},'Freezes, boils, conducts a little, and splits into hydrogen and oxygen when sparked.');
mat('SALT','Salt','f3f1ec',2.16,1074,1738,{sym:'NaCl'},'Dissolves in water to make brine.');
mat('BRINE','Brine','5fa0d8',1.1,252,381,{sym:'Br+',mass:18,cd:.9},'Salt water. Conducts far better than fresh water.');
mat('SAND','Sand','dcc48a',1.6,1986,3223,{sym:'SiO₂'},'Melt it and it cools into glass. Damp, the grains cling together in lumps and steep walls; dry or soaked, they run.');
mat('GLASS','Glass','a9d8dc',2.5,1700,3223,{sym:'Gl',block:1},'Survives every acid here except hydrofluoric.');
mat('STONE','Stone','7c7772',2.7,1500,3200,{sym:'St'},'Pour it as a liquid for lava.');
mat('RUST','Rust','a8502a',5.24,1812,3687,{sym:'Fe₂O₃'},'Mix with aluminium and heat for thermite.');
mat('ASH','Metal oxide','e6e4de',3.4,2900,3900,{sym:'MₓO'},'The white ash left when metals burn.');
mat('WOOD','Wood','94602f',.7,9e9,9e9,{phase:1,block:1,sym:'Wo'},'Burns slowly once it reaches about 300 °C.');
mat('PLANT','Plant','3fa34a',.8,9e9,9e9,{phase:1,block:1,sym:'Pl'},'Drinks water to grow, and turns carbon dioxide into oxygen.');
mat('OIL','Oil','5b4326',.86,220,620,{sym:'Oi',mass:90},'Floats on water and burns for a long time.');
mat('CH4','Methane','a8c8b8',.42,90.7,111.7,{sym:'CH₄',mass:16},'Natural gas. Rises and waits for a spark.');
mat('CO2','Carbon dioxide','c9cdd6',1.56,216.6,194.7,{sym:'CO₂',mass:44},'Pour it as a solid for dry ice. Smothers fire.');
mat('SO2','Sulfur dioxide','e0dca0',1.43,200.7,263,{sym:'SO₂',mass:64},'A choking gas from burning sulfur. Clouds soak it up, and then it rains acid.');
mat('NH3','Ammonia','b8c8f0',.69,195.4,239.8,{sym:'NH₃',mass:17},'Made from nitrogen and hydrogen over hot iron.');
mat('LYE','Lye','eef0f6',2.13,596,1661,{sym:'NaOH'},'Left behind when alkali metals hit water. Neutralises acid.');
mat('ACID','Hydrochloric acid','b6e84a',1.18,247,383,{sym:'HCl',mass:36.5,cd:.8},'Eats reactive metals and releases hydrogen. Gold ignores it.');
mat('AQUA','Aqua regia','ff9a3c',1.3,231,381,{sym:'Aq',mass:40,cd:.8},'The acid mix that dissolves gold and platinum.');
mat('HF','Hydrofluoric acid','d8f59a',.96,189.6,292.7,{sym:'HF',mass:20},'Eats straight through glass, sand and stone.');
mat('AMAL','Amalgam','b9bdb4',12,420,900,{sym:'Am+',cd:1},'What mercury leaves when it swallows another metal.');
mat('GUN','Gunpowder','4a4a4e',1.7,9e9,9e9,{phase:1,ex:[520,4],sym:'Gu'},'Goes off grain by grain in a running flash.');
mat('TNT','TNT','d8483a',1.65,9e9,9e9,{phase:1,ex:[620,13],block:1,sym:'TNT'},'Needs real heat or a spark, then levels the place.');
mat('NITRO','Nitroglycerin','cfe08a',1.59,287,9e9,{phase:2,ex:[400,9],sym:'Ni+'},'A liquid explosive that hates being warmed.');
mat('THERM','Thermite','8c5a4a',4,9e9,9e9,{phase:1,sym:'Th+'},'Burns without air and leaves molten iron. Light it with fire.');
mat('BATT','Battery','e0b030',5,9e9,9e9,{phase:1,block:1,fix:1,sym:'+ −'},'Sends a steady pulse into any metal, brine or gas tube it touches.');
mat('WALL','Force wall','8fa0d8',9e9,9e9,9e9,{phase:1,block:1,fix:1,sym:'▦'},'Nothing gets through or breaks it. The only safe bottle for antimatter.');
const sci = (key,name,col,den,ml,bl,o,fact) => mat(key,name,col,den,ml,bl,{tab:'sf',...o},fact);
sci('VIB','Vibranium','6d6a9c',7,9e9,9e9,{phase:1,block:1,cd:1,sym:'Vb'},'Soaks up heat and blasts and glows as it fills. Spark it to release everything at once.');
sci('ADAM','Adamantium','b4bfca',14,9e9,9e9,{phase:1,block:1,cd:1,sym:'Ad'},'Cannot be melted, dissolved or blown up. Antimatter still wins.');
sci('ANTI','Antimatter','ff5ad0',1,9e9,9e9,{phase:1,sym:'H̄'},'Destroys itself and whatever it touches. Keep it inside force walls.');
sci('DILI','Dilithium','e89ab8',3,9e9,9e9,{phase:1,block:1,cd:1,sym:'Dl'},'Tames antimatter: it burns quietly on the crystal and comes out as electricity.');
sci('UNOB','Unobtainium','5a7f9a',.0001,9e9,9e9,{phase:1,block:1,cd:1,sym:'Uo'},'A perfect superconductor. The powder floats up off the ground.');
sci('KRYP','Kryptonite','38e868',3.1,2600,4800,{sym:'Kr*'},'Leaks green radiation that withers plants. Lead blocks it.');
sci('MITH','Mithril','d6e6f4',1.2,9e9,9e9,{phase:1,block:1,cd:1,sym:'Mi'},'Light as a feather, harder than steel. Floats on mercury and shrugs off dragons.');
sci('BESK','Beskar','8996a0',9,9e9,9e9,{phase:1,block:1,sym:'Bk*'},'Heat, radiation and blasts bounce off it.');
sci('NAQ','Naquadah','3f4a4c',12,2400,5000,{cd:1,ex:[1300,24],sym:'Nq'},'Stable until sparked or overheated. Then stand very far back.');
sci('EEZO','Element Zero','4aa0ff',6,9e9,9e9,{phase:1,block:1,cd:1,sym:'E0'},'Run a current through it and nearby things lose their weight.');
sci('ENER','Energon','ff4a9a',4,9e9,9e9,{phase:1,ex:[900,9],sym:'En'},'A crystal battery that powers metal until it runs dry. Explodes when hot.');
sci('TIB','Tiberium','58d838',3.4,9e9,9e9,{phase:1,block:1,sym:'Tb*'},'A crystal that slowly turns sand, stone, plants and metal into more of itself.');
sci('ICE9','Ice-nine','a8e4ff',.95,318.9,9e9,{phase:0,sym:'I-9'},'One grain freezes a whole ocean. Melts at 45.8 °C.');
sci('CARB','Carbonite','a4b0b4',2,9e9,9e9,{phase:2,sym:'Cb'},'Freezes whatever it touches solid, in place.');
sci('FLUB','Flubber','6af0a0',.9,9e9,9e9,{phase:1,sym:'Fl*'},'Every bounce goes higher than the last.');
sci('PHLO','Phlogiston','ff9a50',.5,9e9,9e9,{phase:1,sym:'Φ'},'The fire-stuff chemists believed in before oxygen. Burns even in a vacuum.');
sci('PHIL',"Philosopher's stone",'c8203a',5,9e9,9e9,{phase:1,block:1,sym:'Ph'},'Turns lead, iron, tin, copper and mercury into gold.');
sci('GOO','Grey goo','9a9ca6',2,9e9,9e9,{phase:2,sym:'Gg'},'Self-copying nanobots that eat everything. Kill them with heat or a spark.');
sci('PROTO','Protomolecule','4ad0e8',2.4,9e9,9e9,{phase:1,sym:'Pm*'},'Feeds on radioactivity and living things, and spreads as it feeds.');
sci('STRA','Strange matter','a8ff4a',40,9e9,9e9,{phase:1,sym:'Sq'},'Converts ordinary matter on contact. Vibranium and force walls hold it.');
sci('DARK','Dark matter','2c2648',0,9e9,9e9,{phase:3,mass:29,sym:'Dm'},'Barely visible and passes through everything, but its gravity still pulls.');
sci('RED','Red matter','e01818',20,9e9,9e9,{phase:2,ex:[600,0],sym:'Rm'},'Heat or spark one drop and it collapses into a small black hole, for good.');
sci('HOLE','Black hole','000000',9e9,9e9,9e9,{phase:1,fix:1,sym:'●'},'Paint it like any material: the more of it, the harder it pulls. Anything loose that reaches it is gone for good, and half of its heat stays in the hole. It never dies, so rub it out when you are done. Light bends around it.');
sci('WHITE','White hole','ffffff',9e9,9e9,9e9,{phase:1,fix:1,sym:'○'},'The opposite of a black hole: it pushes everything away, harder the more of it there is. Nothing gets in except anti-air, which makes it colder.');

const ex=(...a)=>mat(...a), hid=(key,name,col,den,ml,bl,o={})=>mat(key,name,col,den,ml,bl,{tab:'hid',...o},'');
ex('STEEL','Steel','9aa2ab',7.85,1750,3100,{cd:1,sym:'Fe+C'},'Iron with a little carbon. Rusts far more slowly than plain iron.');
ex('STAIN','Stainless steel','c0c8d0',7.9,1720,3100,{cd:1,sym:'SS'},'Iron with chromium or nickel. Does not rust.');
ex('BRONZE','Bronze','b0793a',8.8,1220,2700,{cd:1,sym:'CuSn'},'Molten copper and tin. The metal that named an age.');
ex('BRASS','Brass','d8b04a',8.5,1190,2400,{cd:1,sym:'CuZn'},'Molten copper and zinc.');
ex('SOLDER','Solder','b0b6bc',8.6,456,2100,{cd:1,sym:'SnPb'},'Tin and lead together melt at a lower temperature than either alone.');
ex('NAK','NaK','d6d4d2',.87,260,1058,{cd:1,sym:'NaK'},'Sodium and potassium make an alloy that is liquid at room temperature. Keep it away from water.');
ex('GALIN','Galinstan','c6ced8',6.4,254,1573,{cd:1,sym:'GaIn'},'Gallium with indium or tin. A liquid metal that is safer than mercury.');
ex('NITRIC','Nitric acid','f0e6a0',1.5,231,356,{cd:.8,mass:63,sym:'HNO₃'},'Dissolves silver and copper, which hydrochloric acid cannot.');
ex('NO2','Nitrogen dioxide','a8481c',1.45,263.9,294,{mass:46,sym:'NO₂'},'A brown gas made when air gets hot enough, as in lightning. Makes rain acid.');
ex('H2S','Hydrogen sulfide','d4d8a0',.95,187.7,213,{mass:34,sym:'H₂S'},'The rotten egg gas. Burns.');
hid('FLUO','Fluoride','e6ece0',3,1300,2400);hid('CHLO','Chloride','ececdf',2.5,950,1700);hid('BROM','Bromide','eee2c4',3.5,850,1600);hid('IODI','Iodide','e8d68a',4.5,750,1450);
hid('SULF','Sulfide','55504a',4.8,1450,2800);hid('SELE','Selenide','4a4048',5.5,1300,2600);hid('TELL','Telluride','6a6870',6.5,1200,2500);hid('NITR','Nitride','8a7a50',5,2900,4000);
hid('HYDR','Hydride','a8a8b0',2,950,1000);hid('CARBI','Carbide','4c5058',8,3300,5000);hid('PHOS','Phosphide','50565c',4.5,1700,2900);hid('ARSE','Arsenide','62666a',5.6,1500,2900);
hid('SILI','Silicide','70788a',5,1900,3300);hid('BORI','Boride','5c5450',5,2900,4200);
hid('ALLOY','Alloy','a4a8b0',9,1400,3000,{cd:1});hid('SOFTAL','Soft alloy','b4b8bc',8,450,2000,{cd:1});
ex('DIAM','Diamond','d8f0ff',3.51,4700,5100,{sym:'◆'},'Carbon squeezed at over 500 atm and 1,200 °C here (real life needs about 100 times that). Carries heat better than any metal.');

const N = 512, f32 = () => new Float32Array(N), u8 = () => new Uint8Array(N);
ex('FUEL','Rocket fuel','c9b8a0',1.8,9e9,9e9,{phase:1,block:1,sym:'RF'},'Burns steadily from its surface and makes a lot of hot gas. Pack it in a nozzle.');
// new materials always go at the end: saves store them by number
ex('VAPR','Water vapour','b8d0e8',.0008,0,0,{phase:3,mass:18,sym:'H₂O'},'Invisible moisture in the air. It rises, and turns to cloud where the air is cold or full.');
ex('CLOUD','Cloud','f4f7fc',.001,0,0,{phase:3,mass:29.05,sym:'Cl~'},'Tiny floating droplets. Thin cloud dries up, thick cloud rains, and very thick cloud makes lightning.');
ex('SMOK','Smoke','5a5650',.001,0,0,{phase:3,mass:28.8,sym:'Sm~'},'Soot and dust in hot air. Rises while it is warm, then thins out.');
ex('PLAS','Plasma','b48cff',.0004,0,0,{phase:3,mass:9,cd:1,sym:'Pl*'},'Gas so hot its electrons come loose. Conducts, melts nearly anything, and bends towards magnets. Any gas above about 9,000 °C becomes plasma.');
ex('MAGN','Neodymium magnet','a9b1bd',7.5,1400,3300,{cd:.7,block:1,sym:'N S'},'Neodymium, iron and boron. Pulls iron, steel, cobalt and nickel. Place two as Chunk: opposite poles snap together, equal ones push apart. No pull above 312 °C, until it cools.');
ex('SOIL','Soil','5a3d28',1.3,1500,3200,{sym:'So'},'Soaks up water and lets it out slowly. Damp, it holds together in lumps; soaked, even solid soil turns to mud. Seeds grow in it when it is damp.');
ex('SEED','Seed','c8a860',1.2,9e9,9e9,{phase:1,sym:'Se~'},'Put it on damp soil above 3 °C and it grows.');
ex('FUSE','Slow fuse','b08a5a',1.4,9e9,9e9,{phase:1,block:1,sym:'~*'},'A cord that burns at a steady 10 grains a second, even under water, so its length is your timer. Light it with a spark, fire or heat. It sets off whatever it touches.');
ex('DCORD','Fast fuse','d8503c',1.5,9e9,9e9,{phase:1,block:1,sym:'~!'},'Detonating cord: goes off almost at once along its whole length. Run it past several charges to set them off together. Light it with a spark, fire, heat or a slow fuse.');
const el2=(k,n,c,s,f)=>mat(k,n,c,6,9e9,9e9,{phase:1,block:1,sym:s,tab:'wi'},f);
el2('WIRE','Insulated wire','b8643c','—','Copper in plastic. Carries pulses to other parts only, so it can run through metal, water or explosives. Leave a gap of one grain between two wires. End it with a contact.');
el2('TERM','Contact','d8dce6','•','The bare end of a wire. Passes pulses to and from metal, water, gas tubes, fuses and explosives.');
el2('SWCH','Switch','4a5068','/ -','Passes pulses only when it is on. Flip it with the Flip switch tool, or point at it and press F.');
el2('DELY','Delay','3c78a8','⧗','Holds each pulse back, then hands it on. Set the time in the Wires menu before you place it.');
el2('WIFI','Wi-Fi','6a58c8','))','A pulse into one comes out of every other one on the same channel, however far away. Set the channel in the Wires menu before you place it.');
el2('HSEN','Heat sensor','c84a3a','°C','Sends pulses while something that touches it is above, or below, the heat you set.');
el2('PSEN','Pressure sensor','3aa890','atm','Sends pulses while the air next to it is above, or below, the pressure you set. Works through a thin wall.');
el2('MSEN','Material sensor','c8a83a','?','Sends pulses while the material you set is within two grains of it, or while it is not.');
el2('EMAG','Electromagnet','a86a3a','N~S','An iron core in a copper coil. Pulls iron, steel, cobalt and nickel for as long as pulses come in.');
el2('LAMP','Lamp','e8e4d0','☼','Lights up while pulses come in, and passes them on.');
ex('CEMT','Cement','a8a49c',1.5,2400,3200,{sym:'Ce~'},'Grey powder. Add water and it turns to paste; mix sand into it as well and you get concrete, which goes further and is much stronger.');
ex('WCON','Wet concrete','86847c',2.3,9e9,9e9,{phase:2,sym:'~Co'},'Pour it into a mould. Sets hard in about 10 seconds at room temperature, sooner when warm, never when frozen, and just as well under water. Steel or iron bars it closes around become part of it.');
ex('CONC','Concrete','b2b0a8',2.4,1700,2900,{block:1,sym:'Co#'},'Very strong when squeezed, weak when pulled, so a plain beam snaps in the middle. Cast it around iron or steel bars (rebar) and the steel takes the pull. Acid eats the cement out of it.');
ex('HONEY','Honey','d8921e',1.42,230,640,{sym:'Hn'},'Thick and sticky: it coats what it touches, creeps down walls and hangs from ledges. Warm it and it runs like water, chill it and it hardly moves.');
ex('TAR','Tar','382e2a',1.15,240,720,{sym:'Tr'},'Stickier than anything else that pours. Cold it takes ages to flow, heated it runs. Burns with thick smoke.');
ex('CSTN','Hardened cement','c4c0b6',2,1700,2900,{block:1,sym:'C#'},'Cement and water without sand. Brittle, and weaker than concrete.');
ex('UOX','Reactor fuel','4d5a3c',10.5,2480,4100,{sym:'UO₂'},'Uranium oxide, as in a power station. Only neutrons slowed by water split it, so it cannot go off like a bomb. It keeps making heat long after it is shut down. The pure oxide melts at 2850 °C, but in a reactor it runs together with its tubes some 600 degrees sooner.');
ex('CROD','Control rod','3c4048',2.5,2720,3770,{sym:'B₄C'},'Boron carbide. Swallows neutrons. A rod drive moves it.');
ex('RODD','Rod drive','8a93a8',6,9e9,9e9,{phase:1,block:1,fix:1,sym:'↕',tab:'wi'},'Moves a control rod in and out: downward from a lid, upward from a floor, as far as there is fuel beside it. Steer all of them with the Reactor panel.');
ex('TURB','Turbine','9aa6b4',7,9e9,9e9,{phase:1,block:1,fix:1,sym:'✻',tab:'wi'},'Steam pushes through it from high pressure to low and leaves cooler. Makes pulses for any wire that touches it.');
ex('RADI','Radiator','5f7f94',7,9e9,9e9,{phase:1,block:1,fix:1,sym:'≋',tab:'wi'},'Stays as cool as the air outside, whatever touches it. Turns steam back into water.');
ex('PUMP','Water pump','3f6fae',6,9e9,9e9,{phase:1,block:1,fix:1,sym:'⇄',tab:'wi'},'Carries liquid through itself while it gets pulses, even against pressure. Click it with the Flip switch tool to turn it round.');
ex('LIME','Limestone','dcd6c4',2.71,2900,3900,{block:1,sym:'CaCO₃',mass:100},'What marble statues, chalk and old buildings are made of. Acid fizzes it away as carbon dioxide, and acid rain wears it down. Above 830 °C it breaks down into quicklime.');
sci('CLON','Cloner','e8c030',9,9e9,9e9,{phase:1,block:1,fix:1,sym:'++'},'Makes endless copies of the first thing that touches it, as hot or cold as that was. Brush a material over it to choose another. Nothing breaks it.');
sci('BCLN','Breakable cloner','f2e2a0',4,9e9,9e9,{phase:1,block:1,sym:'+/'},'A cloner that high pressure or a blast tears apart. The bits keep copying for a second or two while they fly.');
sci('PORT','Portal','3c8cff',9,9e9,9e9,{phase:1,block:1,fix:1,sym:'()'},'What goes into one comes out of the far side of the other one on the same channel, still moving the same way. Grains, liquids, gases, particles and people go through; big solid pieces do not. Set the channel in the Particles menu before you place it.');
sci('LASR','Laser','d8dce8',6,1900,3200,{phase:1,block:1,sym:'▸'},'Press where it should stand and drag towards what it should hit. Press an old one to turn it. Mirrors throw the beam back, glass and water bend it, and a strong one burns, melts and cuts. Next to a wire it only shines while current comes in. Color and strength are in the Particles menu.');
sci('MIRR','Mirror','c4dcf0',6,1300,3000,{phase:1,block:1,sym:'╱'},'Throws light back at the angle it came in at. Draw it straight, slanting or hollow: a hollow one gathers a wide beam in one point. Polished silver, aluminum, mercury, gold and copper do the same, only not as well.');
sci('PRSM','Prism glass','b8e8f0',3.6,1500,3200,{phase:1,block:1,sym:'△'},'Heavy clear glass that bends every color by its own amount: white light goes in and a rainbow comes out. The triangle brush makes a good one. It spreads the colors wider than the best real glass, or you would hardly see it at this size.');
mat('GEL','Ballistics gel','e6b46a',1.03,308,373,{sym:'Gel'},'Gelatin and water, made to behave like flesh when something is shot into it. It stretches out of the way, springs back, and tears where it was stretched too far. It is always one soft piece, and it melts a little above room temperature.');
mat('BONE','Bone','eee6cf',1.9,9e9,9e9,{phase:1,sym:'Bn'},'Hard outside, a little springy inside. It takes a heavy load, then cracks and splinters.');
sci('THUMP','Thumpite','c89a5a',2.2,9e9,9e9,{phase:1,ex:[600,11],sym:'Tp*'},'Made up. A blast that is all push and no fire: it throws things without burning them. Good behind a slug.');
sci('RIME','Rimeburst','bfe6f2',1.4,9e9,9e9,{phase:1,ex:[500,11],sym:'Ri*'},'Made up. Goes off cold: it takes the heat out of everything it reaches. Water freezes and fires go out.');
sci('VOIDT','Voidite','4a2f6e',4,9e9,9e9,{phase:1,ex:[700,13],sym:'Vd*'},'Made up. Leaves a hole in the air. Loose things are dragged in, then the air slams back.');
sci('STORM','Stormite','e8dc50',2.6,9e9,9e9,{phase:1,ex:[450,9],sym:'St*'},'Made up. Bursts into lightning in every direction. The bolts lean toward metal and put a current through it.');
ex('FVAP','Fuel vapour','c9c2a0',.003,0,0,{phase:3,mass:80,sym:'~'},'What a liquid fuel gives off. Heavier than air, so it creeps along the ground. How much there is depends on how warm the liquid is.');
M.length=256; // 243 to 255 are kept for what the player makes
ex('STAR','Cornstarch','f6f1e2',1.5,9e9,9e9,{phase:1,sym:'St'},'A fine white powder. Mix it with about half as much water and you get a liquid that turns stiff when it is hit. Burns, and a cloud of it burns in a flash.');
ex('OOBL','Cornstarch and water','ece6d2',1.3,9e9,9e9,{phase:2,sym:'St≈'},'Pours like cream when you are gentle with it, and goes hard for a moment when you are not: the grains jam against each other. Something that falls on it fast is stopped, then slowly sinks in. Boiling dries it back to powder.');
ex('KETC','Ketchup','b3200f',1.14,9e9,9e9,{phase:2,sym:'Ke'},'Stays where it is until it is shaken, hit or squeezed. Then it runs, and thickens again within some ten seconds once it is left alone.');
sci('GCOR','Gravity core','3a3560',400,9e9,9e9,{phase:1,block:1,sym:'Gc*'},'Made up. As heavy as a whole hill, so it pulls in everything around it even with the world\'s own gravity on. Fix one in place, turn gravity off, and things will circle it.');
sci('REPU','Repulsor','e07ad0',6,9e9,9e9,{phase:1,block:1,sym:'Rp*'},'Made up. The opposite of a gravity core: it pushes everything away.');
ex('CLAY','Clay','a9735a',1.9,1950,3000,{sym:'Cy'},'Wet clay. Press it, drop things on it or push two lumps together and it keeps the shape and sticks. It dries slowly in air and faster when warm; dry clay soaks up water and turns soft again. Dry it before you fire it: water shut in turns to steam and bursts it. Above about 900 °C dry clay becomes brick for good.');
ex('DCLA','Dry clay','c9a58c',1.6,1950,3000,{sym:'Cy-'},'Hard but brittle. Takes up water and goes soft again. Above about 900 °C it turns to brick.');
ex('BRIK','Fired clay','b2543a',1.9,1900,3000,{block:1,sym:'Bk*'},'Brick. Fire has fused its grains, so water no longer softens it. Strong when squeezed, weak when bent, and it holds heat back well.');
ex('WAX','Wax','f1e6c4',.9,330,640,{mass:350,sym:'Wx'},'Melts at 57 °C and floats on water. The solid does not burn and neither does the melt, only its vapour: that is what a wick is for. Set a wick in it, light the wick, and it is a candle.');
ex('WICK','Wick','e9e4d6',.5,9e9,9e9,{phase:1,block:1,sym:'≀'},'Cotton string. Soaks up water, melted wax, oil and fuel, and passes them along, upward too. As long as it is wet with fuel the vapour burns and not the string.');
ex('SPNG','Sponge','ecc64a',.1,9e9,9e9,{phase:1,sym:'Sg'},'Soaks up nearly its own size in water or any other thin liquid and gets heavy. Squeeze it and the liquid runs out. It always springs back. Dry it floats and burns.');
ex('SOAP','Soap','e6d3e0',1.05,520,9e9,{sym:'Sp'},'Dissolves in water, slowly. Soapy water is slippery, mixes with oil, and foams when air is beaten into it.');
ex('SOPW','Soapy water','b5d3ea',1,273,373,{mass:18,sym:'Sp≈'},'Water with soap in it. Let it fall, shake it or blow gas through it and it makes foam. Mixes with water and with oil.');
ex('SFOM','Foam','f3f7fb',.07,9e9,9e9,{phase:2,sym:'Fo'},'Bubbles in skins of soapy water. Light, holds heat back and keeps air away from a fire. The water drains out of it, then the bubbles burst. Heat, oil, acid and salt break it. What gas it was blown with is still inside.');
ex('RESN','Resin','e0b45c',1.15,9e9,9e9,{phase:2,sym:'Rs'},'Epoxy, already mixed. Runs like honey, thickens, and sets hard in about half a minute: twice as fast for every 10 °C, not at all when frozen. It makes heat as it sets, so a big pour gets hot. It glues whatever it touches and keeps loose grains cast in it.');
ex('RESS','Set resin','d8a544',1.2,9e9,9e9,{phase:1,block:1,sym:'Rs*'},'Hard, tough and clear yellow. Does not melt, but goes soft above about 120 °C and burns with a sooty flame.');
mat('NSI','N-type silicon','5b78b8',2.33,1687,3538,{block:1,mass:28,sym:'Si−',tab:'wi'},'Silicon with a trace of phosphorus: spare electrons. Next to P-type it makes a diode. Above about 180 °C it leaks both ways. Make your own: melt silicon and drop in phosphorus, arsenic or antimony.');
mat('PSI','P-type silicon','b8685b',2.33,1687,3538,{block:1,mass:28,sym:'Si+',tab:'wi'},'Silicon with a trace of boron. Current crosses from P to N, never back: a diode. Put a strip of it between two separate pieces of N-type and it is a transistor: a pulse into the strip lets current through from N to N for a quarter of a second. Make your own: melt silicon and drop in boron, aluminum, gallium or indium.');
mat('DEAD','Burnt-out part','2e2a28',4,9e9,9e9,{phase:1,block:1,sym:'✕',tab:'wi'},'What is left of a chip after too much voltage. Does nothing. Erase it and put in a new one.');
mat('EMPG','EMP generator','38b0c0',6,9e9,9e9,{phase:1,block:1,sym:'⚡',tab:'wi'},'Give it a pulse and it sends out one huge jolt, then needs 2 seconds to recharge. Silicon, sensors, delays and Wi-Fi on long wires burn out; short ones, and anything in a closed metal box, survive. Bigger is stronger. Nuclear bombs and lightning do it too.');
mat('HSW','Heat switch','6e4a52',6,9e9,9e9,{phase:1,block:1,sym:'°/',tab:'wi'},'Off, it lets no heat through at all. On, heat runs through it as through copper. Flip it with the Flip switch tool or the F key, or run a wire to it: then it is on while pulses come in.');
hid('HSWO','Heat switch, on','ff8a4a',6,9e9,9e9,{phase:1,block:1});
mat('HBLK','Heater block','b04a2a',6,9e9,9e9,{phase:1,block:1,fix:1,sym:'°=',tab:'wi'},'Stays at exactly the temperature you set, hot or cold, whatever touches it. Set it in the Wires menu before you place it. With a wire on it, it works only while pulses come in.');
mat('REFR','Refrigerant','a8e0e8',1.2,172,247,{mass:102,sym:'R134'},'What runs through a fridge. Boils at -26 °C, but stays liquid when warm if you squeeze it. Let the pressure off and it boils, and the heat for that comes out of itself and whatever it touches. Squeeze the gas and it gives the heat back. Does not burn.');
ex('DEUT','Deuterium','c8e4ff',.00018,18.7,23.7,{sym:'²H',mass:4},'Heavy hydrogen: each atom carries a neutron as well. Burns like hydrogen. As hot, packed plasma it fuses into helium, which gives off millions of times more. Paint it as plasma.');
ex('TRIT','Tritium','b8f0d8',.00027,20.6,25,{sym:'³H',mass:6},'Hydrogen with two neutrons, slightly radioactive. Mixed half and half with deuterium it fuses about eighty times more readily than deuterium alone. Neutrons make it out of lithium.');
ex('DWAT','Heavy water','3a78d8',1.11,276.97,374.5,{sym:'D₂O',mass:20,cd:.3},'Water made with deuterium. Slows neutrons without swallowing them, so a reactor runs better on it. A current splits it into deuterium and oxygen. Freezes at 3.8 °C.');
mat('ACEL','Speed-up pad','2fb86a',6,9e9,9e9,{phase:1,block:1,sym:'»',tab:'wi'},'Charged particles that fly past within two cells gain energy with every cell. Neutrons and light feel nothing. Moving grains and pieces are pushed on too, which is made up. With a wire on it, it works only while pulses come in.');
mat('DCEL','Slow-down pad','b8482f',6,9e9,9e9,{phase:1,block:1,sym:'«',tab:'wi'},'The opposite of a speed-up pad: takes energy from charged particles and slows whatever moves past it.');
mat('PSRC','Proton source','c8506a',6,9e9,9e9,{phase:1,block:1,sym:'p+',tab:'wi'},'Fires protons straight out of every side that is open. Cover the other sides with tungsten: it takes the heat. With a wire on it, it fires only while pulses come in.');
mat('CONW','Life','5ae678',1,9e9,9e9,{phase:1,block:1,sym:'::',tab:'sf'},'The Game of Life. Every cell counts its eight neighbours: two or three and it lives on, exactly three and an empty place comes to life, otherwise it dies. Draw some while the game is paused, then press play. Pick other rules below the list. Heat kills it.');
mat('VIRS','Virus','7ab82c',1.1,9e9,9e9,{phase:1,sym:'V',tab:'sf'},'Takes over whatever solid or liquid it touches and uses it up. People who touch it fall ill after a while, cough and pass it on; most get over it and cannot catch it again. Dies above 65 °C, sleeps when frozen, and soap breaks it. What it had not used up yet comes back.');
mat('SHGN','Shield generator','4a68b8',6,9e9,9e9,{phase:1,block:1,sym:'(o)',tab:'wi'},'Holds up a ring of force. Blasts, shells and heat stop at the ring, and what they carry is taken out of its store. When that is empty the ring falls until a quarter is back. With a wire on it, it works only while pulses come in.');
mat('FSHD','Force field','7ab8ff',1,9e9,9e9,{phase:1,block:1,fix:1,sym:')',tab:'hid'},'The ring of a shield generator.');
mat('FWST','Firework star','c87860',1.8,9e9,9e9,{phase:1,sym:'*',tab:'co'},'A pellet of fuel, its own oxygen and a metal salt. The metal gives the color: strontium red, barium green, copper blue. Lights at 290 °C and burns for a second or two. Pack it around gunpowder.');
mat('QRTZ','Quartz','e6e2f0',2.65,1986,3220,{block:1,mass:60,sym:'SiO₂',tab:'co'},'A clear, hard crystal. Bends light like glass; crushed, it scatters light in every direction. A sudden jump in pressure cracks it. A smaller jolt makes it give off a pulse of current to a wire that touches it, as in a gas lighter.');
mat('CERA','Ceramic','ece8dc',3.9,2345,3250,{block:1,mass:102,sym:'Al₂O₃',tab:'co'},'Fired aluminum oxide. Takes heat that melts steel, and more squeezing than steel does. Bend it or hit it hard and it cracks. Does not conduct electricity.');
mat('WGEL','Water gel','f4f6fa',1.05,9e9,9e9,{phase:1,sym:'Wg',tab:'co'},'The powder from diapers. It takes in about twenty times its own size in water and swells into soft jelly. Heat dries it out again.');
mat('FIZZ','Sparkling water','8cc4f0',1,272.5,373.15,{mass:18,sym:'H₂O+CO₂',tab:'co'},'Water with carbon dioxide pressed into it. Under pressure it stays in; in the open it fizzes out, faster when it is warm, shaken or touching something rough, and plain water is left. Make your own: put carbon dioxide over water above 2 atm.');
mat('HOAR','Frost','eaf4fc',.6,9e9,9e9,{phase:1,sym:'Fr*',tab:'co'},'Damp air that touched something below freezing. Grows on cold surfaces and melts to water at 0 °C.');
mat('FOGG','Fog','dfe6ec',.0013,0,0,{phase:3,mass:33,sym:'Fg~',tab:'co'},'Cold, wet air that stays near the ground. Dries up when it is warm, and freezes onto anything below freezing as frost.');
mat('INSL','Insulation','e8c8d8',.12,9e9,9e9,{phase:1,block:1,sym:'▒',tab:'co'},'Holds nearly all heat back and lets no current through. Light and weak.');
mat('HPIP','Heat pipe','c08458',5,1358,2835,{block:1,cd:1,sym:'═',tab:'co'},'A copper tube with a little water sealed in it. It boils at the hot end and settles at the cold end, so heat crosses the whole pipe at once. Below freezing it is just copper.');
mat('TESC','Tesla coil','a87ad8',6,9e9,9e9,{phase:1,block:1,sym:'ϟ',tab:'wi'},'Throws lightning from its top while pulses come in. The bolts go for metal, light gas tubes, start fires and put a current into what they hit. A bigger coil reaches further, and so does any coil in thin air.');
mat('ETRD','Electrode','8c98a4',19,3600,5800,{block:1,cd:1,sym:'┤├',tab:'wi'},'Place two with a gap of up to about 45 grains between them. A pulse that reaches one jumps across as an arc of plasma, and carries on from the other. In thin air it jumps further. Bare metal draws the arc too, and melts where it lands: that is welding.');
mat('PTCT','Thermistor, stops when hot','d0584a',6,9e9,9e9,{phase:1,block:1,sym:'°<',tab:'wi'},'Lets pulses through only while it is colder than the temperature you set in the Wires menu.');
mat('NTCT','Thermistor, stops when cold','4a7ad0',6,9e9,9e9,{phase:1,block:1,sym:'°>',tab:'wi'},'Lets pulses through only while it is hotter than the temperature you set in the Wires menu.');
mat('SAWD','Sawdust','d8b27c',.25,9e9,9e9,{phase:1,sym:'Sd',tab:'co'},'Ground-up wood. Floats, and burns far faster than a log because air gets to every grain.');
mat('YEAST','Yeast','e2d2a4',1.1,9e9,9e9,{phase:1,sym:'Ys',tab:'co'},'Alive. Give it cornstarch, honey or ketchup and keep it warm, best at about 32 °C: it multiplies and gives off carbon dioxide, which is what makes dough rise. Sleeps in the cold and dies above 55 °C.');
mat('VINE','Vine','3f8f3a',.6,9e9,9e9,{phase:1,block:1,sym:'§',tab:'co'},'Climbs anything solid it can hold on to, upward first. It stops when it has used up what it has; water or damp soil lets it grow on. Burns.');
mat('FILT','Light filter','d86060',2.5,1500,3200,{phase:1,block:1,sym:'◧',tab:'co'},'Colored glass for lasers. Lets its own color through and swallows the others, so a white beam comes out colored. Pick the color below the list.');
mat('LCRY','Display crystal','2a3642',3,9e9,9e9,{phase:1,block:1,sym:'▣',tab:'wi'},'One dot of a screen. While pulses come in it lights up and lets laser light through; without them it is dark and blocks it.');
sci('EXOT','Exotic matter','247bfe',1.6,9e9,9e9,{phase:2,sym:'Xo*'},'Made up. Drinks up electrons, from a particle gun or a live wire, and turns to warp when it is full: a burst that throws everything around. Hit by neutrons it becomes whatever it touches. Hit by protons it cools until it is cold flame. Molten gold or titanium turns it into vibranium.');
sci('WARPM','Warp','2a2a34',.002,0,0,{phase:3,mass:29,sym:'Wp*'},'Made up. Nearly invisible. Changes places with everything it touches, solids too, so it scrambles whatever it passes through. In the open it is gone in a few seconds, inside something solid it lasts longer.');
sci('SING','Singularity','242424',9,9e9,9e9,{phase:1,sym:'Sg*'},'Made up. Sucks in the air and eats everything it touches. Every meal keeps it alive a little longer. When it runs out of time, all it ate comes back out as pressure, light, neutrons and electrons.');
sci('GBMB','Gravity bomb','1144bb',3,9e9,9e9,{phase:1,sym:'Gb*'},'Made up. Sticks to the first thing it touches, pulls everything in, then throws it all out again.');
sci('COLDF','Cold flame','8080ff',.0012,0,0,{phase:3,mass:26,sym:'Cf*'},'Made up. A flame close to absolute zero. Freezes what it licks and puts out fires. Anti-air is its fuel.');
sci('ANAR','Anti-air','ffffee',1.2,9e9,9e9,{phase:1,sym:'Aa*'},'Made up. A powder that falls upward and drifts against the wind. Burns with cold flame. The only thing a white hole will swallow.');
sci('FRZZ','Freeze powder','c0e0ff',.9,9e9,9e9,{phase:1,sym:'Fz*'},'Made up. Turns water into freeze water, which spreads through the rest of it and then freezes to ice that keeps getting colder on its own.');
sci('FRZW','Freeze water','1020c0',1,9e9,9e9,{phase:2,sym:'Fw*'},'Made up. What freeze powder turns water into. Give it a moment and it freezes, however warm it is.');
sci('FRZI','Freeze ice','9cc4ff',.92,9e9,9e9,{phase:1,block:1,sym:'Fi*'},'Made up. Ice that gets colder by itself, down to near absolute zero. Heat it above −21 °C and it melts back into freeze water.');
sci('BIZR','Bizarre matter','00ff77',1,9e9,9e9,{phase:2,sym:'Bz*'},'Made up. Does everything the wrong way round: heat it above 127 °C and it freezes solid, cool it below −173 °C and it turns to gas.');
sci('BIZRS','Bizarre solid','00e455',1.4,9e9,9e9,{phase:1,block:1,sym:'Bs*'},'Made up. Bizarre matter that got hot. Let it cool and it melts.');
sci('BIZRG','Bizarre gas','00ffbb',.0014,0,0,{phase:3,mass:30,sym:'Bg*'},'Made up. Bizarre matter that got very cold. Warm it and it turns to liquid.');
sci('GLOWL','Glow liquid','445464',1.1,9e9,9e9,{phase:2,sym:'Gl*'},'Made up. Shows you what goes on inside it: red where it is hot, green where the pressure is high, blue where it moves. Slowly turns water into heavy water.');
sci('ISOZ','Isotope Z','aa30d0',1.3,160,9e9,{sym:'Iz*'},'Made up. Falls apart into light when light passes through it, and that light sets off more. A vacuum starts it too. Lasers do not count, they are too even.');
sci('RAYE','Ray emitter','ffbb00',6,9e9,9e9,{phase:1,block:1,fix:1,sym:'»'},'Fires a straight line away from the wire that sends it a pulse. Pick below what the line does: draw a beam of light that lasts a moment and wakes the wire it hits, erase what is in the way, make a material, or copy what stands in front of it.');
sci('RAYP','Ray point','ffe178',.01,9e9,9e9,{phase:1,fix:1,tab:'hid',sym:'·'},'A bit of a ray that has stopped in the air. Where two rays cross, the point stays for a while.');
sci('TRON','Smart snake','a9ff00',2,9e9,9e9,{phase:1,block:1,sym:'~>'},'Made up. Runs in straight lines, looks ahead, turns before it hits a wall and grows as it goes. Shut it in and it crashes.');
const COFL=.075;
/* How fast heat soaks through a grain. In a solid it goes by the real conductivity, in the same proportion for all of them: copper lets through 160 times what stone does and 3,300 times what wood does.
   Liquids and gases carry most of their heat by moving about, which is far quicker than soaking through, so they do not follow that rule. */
const FLOWN=new Set([ID.WAX,ID.WICK,ID.UOX,ID.CROD,ID.RODD,40,ID.SAWD]); // wax soaks up a wick and runs as it melts; one grain of reactor fuel, its zirconium skin or a control rod stands for a whole bundle of thin rods with coolant in between; hot gas seeps through a heap of sawdust
const soaks=t=>PH[t]===3||FLOWN.has(t)||!PH[t]&&ML[t]<=300?Math.max(.035,Math.min(1.3,Math.pow(TC[t]/430,.4))):Math.max(3e-5,Math.min(1.3,TC[t]/430));
const ML=f32(),BL=f32(),DN=f32(),MS=f32(),PH=u8(),CO=f32(),CD=f32(),RD=f32(),IG=f32(),HT=f32(),BR=f32(),PR=u8(),FIX=u8(),HARD=u8(),SOFT=u8(),FIS=f32(),ABS=f32(),SUPER=u8(),METAL=u8(),NOBLE=u8(),SELF=u8();
const EX=[],GLOW=[],FC=[],SP=[];
const I = ID;
for (const m of M) { if(!m) continue; const t=m.id, el=t<=NZ;
  ML[t]=m.ml; BL[t]=m.bl||0; DN[t]=m.den; MS[t]=m.mass; PH[t]=m.phase||0; FIX[t]=m.fix||0; EX[t]=m.ex;
  METAL[t]=el&&'aetplcu'.includes(m.cat)?1:0; NOBLE[t]=m.cat==='g'?1:0;
  CO[t]=el?(METAL[t]?.8:m.bl<300?.12:.35):t===I.FIRE?.25:m.cd===1?.7:.3;
  CD[t]=m.cd||(METAL[t]||NOBLE[t]||t===I.C?1:0);
}
for (const k of ['VIB','BESK','WALL','ANTI','HOLE','WHITE','DARK']) CO[I[k]]=0;

for (const k of ['WALL','ADAM','VIB','BESK','HOLE','WHITE','MITH']) HARD[I[k]]=1;
for (const k of ['SAND','SOIL','STAR','WOOD','PLANT','CLAY','DCLA','WAX','SOAP','SPNG','WICK','GLASS','ASH','SALT','C','S','GOO','TIB','OIL']) SOFT[I[k]]=1;
SUPER[I.UNOB]=1;
const set = (arr,o) => { for (const k in o) arr[I[k]]=o[k]; };
set(ABS,{B:.7,Cd:.8,Gd:.9,Hf:.5,In:.4,Xe:.6,Sm:.7,Eu:.5,VIB:1,WALL:1,BESK:1,ADAM:.3});
set(FIS,{U:.4,Pu:.6,Np:.2,Am:.25,Cm:.4,Bk:.3,Cf:.7,Es:.4,Fm:.5});
// burning: [ignition K, heat, rate, product]
const burn = (o) => { for (const k in o) { const [i,h,r,p]=o[k],t=I[k]; IG[t]=i;HT[t]=h;BR[t]=r;PR[t]=I[p]||0; } };
burn({H:[770,1900,.9,'H2O'],DEUT:[770,1900,.9,'DWAT'],TRIT:[770,1900,.9,'H2O'],Li:[452,1200,.15,'ASH'],Be:[1500,1800,.1,'ASH'],B:[970,1300,.08,'ASH'],C:[970,1300,.05,'CO2'],Na:[390,1000,.12,'ASH'],Mg:[746,2600,.35,'ASH'],Al:[1500,2300,.12,'ASH'],Si:[1700,1300,.04,'SAND'],P:[307,1500,.3,'ASH'],S:[505,900,.2,'SO2'],K:[340,900,.15,'ASH'],Ca:[1060,1700,.1,'ASH'],Sc:[1200,1500,.05,'ASH'],Ti:[1500,2100,.12,'ASH'],Fe:[1650,900,.03,'RUST'],Zn:[1180,1200,.1,'ASH'],As:[560,700,.05,'ASH'],Se:[620,700,.1],Rb:[290,800,.01,'ASH'],Sr:[1000,1700,.12,'ASH'],Zr:[480,2400,.12,'ASH'],Te:[720,700,.08,'ASH'],Cs:[290,800,.015,'ASH'],Ba:[600,1500,.12,'ASH'],La:[720,1300,.08,'ASH'],Ce:[430,1500,.12,'ASH'],Pr:[560,1300,.08,'ASH'],Nd:[540,1300,.08,'ASH'],Hf:[650,1800,.08,'ASH'],Th:[540,1500,.05,'ASH'],U:[750,1200,.03,'ASH'],Pu:[770,1200,.03,'ASH'],Fr:[290,800,.03,'ASH'],WOOD:[570,800,.035],STAR:[680,1100,.12],PLANT:[520,700,.05],OIL:[500,2200,.1],TAR:[560,1000,.08],CH4:[810,1400,.5,'CO2'],H2S:[505,1000,.4,'SO2'],NH3:[924,900,.3,'N'],THERM:[1100,2300,.5,'Fe'],PHLO:[420,1300,.06]});
burn({SAWD:[530,1250,.3,'SMOK'],VINE:[560,900,.05,'ASH'],YEAST:[620,900,.03,'ASH'],WAX:[520,1300,.3,'CO2'],WICK:[660,1100,.012,'ASH'],SPNG:[660,1200,.06,'SMOK'],SOAP:[700,900,.03,'ASH'],RESN:[640,1200,.06,'SMOK'],RESS:[700,1200,.05,'SMOK']});
SELF[I.THERM]=SELF[I.PHLO]=1;
const TINF=spot('TINF',Uint8Array,N*4),flame = o => { for (const k in o) FC[I[k]]=hex(o[k]); };
flame({Li:'ff2050',Na:'ffc81e',K:'c890ff',Rb:'d050c0',Cs:'6a70ff',Ca:'ff7a30',Sr:'ff2020',Ba:'9aff50',Cu:'20e0b0',B:'40ff50',S:'4870ff',P:'fff0b0',Mg:'ffffff',Se:'40a0ff',As:'7090ff',Tl:'30ff40',In:'5030ff',Pb:'b0c8ff',Te:'80ffa0',Zn:'a0ffe0',H:'a0c0ff',Al:'fff8e8',Ti:'fff4dc',Zr:'fff0d8',THERM:'fff4d0',CH4:'5090ff',SALT:'ffc81e',Ra:'ff3050',Fr:'ff4070',PHLO:'ff5020',Mo:'c0ff60',Sb:'b0ffb0'});
const neon = o => { for (const k in o) GLOW[I[k]]=hex(o[k]); };
neon({He:'ffb070',Ne:'ff4a20',Ar:'a060ff',Kr:'e0f0ff',Xe:'60a0ff',Rn:'60ff9a'});
// radioactivity: game rates, ordered roughly like the real half-lives
for (let z=84;z<=NZ;z++) RD[z]=z>=104?.004+.0012*(z-104):z>=100?.0015:z>=98?.0002:2e-6;
set(RD,{Tc:2e-5,Pm:2e-4,Po:.0006,At:.003,Rn:.001,Fr:.002,Ra:3e-5,Ac:1e-4,Pa:1e-5,Pu:8e-6,Am:1.5e-5,Cm:3e-5,Bk:5e-5});
const decayTo = z => z===43?44:z===61?62:z-2;
const HOTK = {Po:5,Cm:2,At:20,Rn:15,Fr:20,Cf:20,Es:25};

/* ---------- reactions ---------- */
const RX = new Array(N*N);
const list = s => Array.isArray(s)?s:s.split(' ').map(k=>I[k]);
const rx = (as,bs,o) => { for (const a of list(as)) for (const b of list(bs)) { if(a===b) continue;
  RX[a<<9|b]=o; RX[b<<9|a]={...o,a:o.b,b:o.a,ap:o.bp,bp:o.ap,al:o.bl,bl:o.al,fn:o.fn&&((i,n)=>o.fn(n,i)),eq:o.eq&&((i,n)=>o.eq(n,i)),when:o.when&&((i,n)=>o.when(n,i))}; } };
const id = k => I[k], metals=M.filter(m=>m&&METAL[m.id]).map(m=>m.id);
const inert = new Set(list('Cu Ru Rh Pd Ag Os Ir Pt Au Hg Ta Nb W Re Bi Sb'));
const reactive = metals.filter(t=>!inert.has(t));
/* chemistry by family: electronegativity (elements 1-103) and electrode potential decide what reacts, how hot, and with what result */
const EN=[0,...'2.2 0 .98 1.57 2.04 2.55 3.04 3.44 3.98 0 .93 1.31 1.61 1.9 2.19 2.58 3.16 0 .82 1 1.36 1.54 1.63 1.66 1.55 1.83 1.88 1.91 1.9 1.65 1.81 2.01 2.18 2.55 2.96 0 .82 .95 1.22 1.33 1.6 2.16 1.9 2.2 2.28 2.2 1.93 1.69 1.78 1.96 2.05 2.1 2.66 0 .79 .89 1.1 1.12 1.13 1.14 1.13 1.17 1.2 1.2 1.2 1.22 1.23 1.24 1.25 1.1 1.27 1.3 1.5 2.36 1.9 2.2 2.2 2.28 2.54 2 1.62 2.33 2.02 2 2.2 0 .7 .9 1.1 1.3 1.5 1.38 1.36 1.28 1.3 1.3 1.3 1.3 1.3 1.3 1.3 1.3 1.3'.split(' ').map(Number)];
const EP=new Float32Array(N).fill(-1.9);for(let z=57;z<=71;z++)EP[z]=-2.3;
'Li-3.04 Be-1.85 Na-2.71 Mg-2.37 Al-1.66 K-2.93 Ca-2.87 Sc-2.08 Ti-1.63 V-1.18 Cr-.74 Mn-1.18 Fe-.45 Co-.28 Ni-.26 Cu.34 Zn-.76 Ga-.55 Ge.12 Rb-2.98 Sr-2.9 Y-2.37 Zr-1.45 Nb-1.1 Mo-.2 Tc.4 Ru.45 Rh.76 Pd.95 Ag.8 Cd-.4 In-.34 Sn-.14 Sb.2 Cs-3.03 Ba-2.91 Eu-1.99 Hf-1.55 Ta-.6 W.1 Re.3 Os.85 Ir1.16 Pt1.18 Au1.5 Hg.85 Tl-.34 Pb-.13 Bi.31 Po.37 Fr-2.92 Ra-2.8 Si-.9 B-.9 As.25 Te.57 Se.74'.split(' ').forEach(q=>{const m=/^([A-Z][a-z]?)(.+)$/.exec(q);EP[I[m[1]]]=+m[2];});
const inKeys=str=>{const q=new Set(list(str));return t=>q.has(t);};
const nitrider=inKeys('Li Be Mg Ca Sr Ba Al Sc Ti Zr Hf V Nb Ta Cr Y La Ce Pr Nd Sm Gd Th U B Si Ga'),carbider=inKeys('Ti Zr Hf V Nb Ta Cr Mo W Ca Al U Th La Ce Nd Si B Mn Be'),
  hydrider=inKeys('Li Na K Rb Cs Ca Sr Ba Mg Ti Zr Hf Pd Sc Y La Ce Pr Nd Sm Gd U Th Pu Nb Ta V'),noAcid=inKeys('Cu Ru Rh Pd Ag Os Ir Pt Au Hg Ta Nb W Re Bi Sb Ti Zr Hf Mo Tc Po V Cr'),noAqua=inKeys('Ta Ir Ru Rh Os Ti Nb W'),noble=inKeys('Au Pt Ir Rh Ru Pd Os Ag'),noAmal=inKeys('Fe Co Ni W Mo Ta Pt Mn Cr V Nb Re Os Ir Ru Rh Ti Zr Hf Tc');
const ANION={9:'FLUO',17:'CHLO',35:'BROM',53:'IODI',8:'ASH',16:'SULF',34:'SELE',52:'TELL',7:'NITR',1:'HYDR',6:'CARBI',15:'PHOS',33:'ARSE',14:'SILI',5:'BORI'};
//CHEM
function compound(m,x){ // m gives electrons, x takes them; returns [ignition K, rate] or null
  const e=EP[m],met=METAL[m];if(M[m].cat==='g'&&!(m===54&&x===9))return null; // noble gases leave everyone alone; xenon gives in to fluorine
  switch(x){
    case 9:return m===54?[600,.02]:M[m].cat==='g'?null:[e<-.2||!met?280:noble(m)?620:420,.12];
    case 17:return m===6||m===8||m===7?null:[e<-2.6?200:e<-.4?420:noble(m)?620:500,.07];
    case 35:return m===6||m===8||m===7?null:[e<-1.6?265:e<0?480:640,.06];
    case 53:return met||m===15?[e<-1.6?340:e<0?450:700,.04]:null;
    case 8:return !met||noble(m)&&m!==I.Os&&m!==I.Pd||m===26||m===1?null:[e<-2.6?290:Math.max(480,e<0?750:680),e<-2.6?.01:.006];
    case 16:case 34:return noble(m)&&m!==47||!met&&m!==33&&m!==14&&m!==5&&m!==15?null:[m===80||m===47?285:e<-2?420:600,m===47?.002:.05];
    case 52:return met&&!noble(m)?[720,.03]:null;
    case 7:return nitrider(m)?[m===3?285:1250,m===3?.003:.01]:null;
    case 1:return hydrider(m)?[m===46?285:560,.02]:null;
    case 6:return carbider(m)?[1900,.02]:null;
    case 15:return met&&!noble(m)?[700,.04]:null;
    case 33:return met&&!noble(m)?[800,.03]:null;
    case 14:case 5:return M[m].cat==='t'&&!noble(m)&&m!==80&&m!==29&&m!==30?[1500,.02]:null;
  }return null;}
for(let m=1;m<104;m++)for(const k in ANION){const x=+k;if(m===x||EN[m]>=EN[x]&&!(x===1&&METAL[m]&&hydrider(m))&&!(x===6&&METAL[m])&&!((x===14||x===5||x===15||x===33||x===52)&&METAL[m])&&!(m===54&&x===9))continue;if(m===1)continue;
  const c=compound(m,x);if(!c)continue;const d=Math.abs(EN[x]-(EN[m]||2.6));rx([m],[x],{p:c[1],min:c[0],eq:()=>[x===8?[I.ASH,m]:salt(m,x)],dk:Math.min(1800,d*d*300)});}
rx('H','Br',{p:.1,eq:()=>[[I.ACID,35]],dk:300,min:620}); rx('H','I',{p:.02,eq:()=>[[I.ACID,53]],min:700}); rx('H','S',{p:.03,eq:()=>[[I.H2S]],min:550}); rx('H','C',{p:.01,eq:()=>[[I.CH4]],min:1000});
rx('N','O',{p:.02,eq:()=>[[I.NO2]],min:2200,dk:-300}); rx('NO2','H2O',{p:.03,eq:()=>both([[I.NITRIC]],{air:1}),min:262});
// acids: the metal ends up as its salt, the acid as hydrogen
for(const m of metals)if(m<104){
  if(!noAcid(m)){rx([m],'ACID',{p:.03,eq:(i,n)=>[inAcid(m,A[n],acidVal(m)),[1]],dk:15});rx([m],'HF',{p:.03,eq:()=>[salt(m,9,acidVal(m)),[1]],dk:20});}
  if(!noAqua(m))rx([m],'AQUA',{p:.03,eq:()=>[salt(m,17),[I.NO2],[I.H2O]],dk:10});
  if(!noAqua(m)&&!inKeys('Au Pt Zr Hf Re Al Cr')(m))rx([m],'NITRIC',{p:.03,eq:()=>[brine(m,7),[I.NO2],[I.H2O]],dk:20});
  if(!noAmal(m)&&m!==80)rx([m],'Hg',{p:.02,a:id('AMAL'),b:id('AMAL'),eq:()=>[[I.AMAL,m]],min:235});}
// alloys form once one partner is molten
const POOR=inKeys('Fe Cr Mn Co V W Mo Ta Nb'),SOFTM=inKeys('Pb Ag Bi Hg Tl Cd'),named={};
[['Cu Sn','BRONZE'],['Cu Zn','BRASS'],['Sn Pb','SOLDER'],['Na K','NAK'],['Ga In','GALIN'],['Fe Cr','STAIN'],['Fe Nd','MAGN']].forEach(([p,k])=>{const [a,b]=list(p);named[a<<9|b]=named[b<<9|a]=I[k];});
const mixes=(a,b)=>{const ea=EP[a]<-2.6,eb=EP[b]<-2.6;if(named[a<<9|b])return true;if(ea!==eb&&(M[a].cat==='t'||M[b].cat==='t'))return false;return !(POOR(a)&&SOFTM(b)||POOR(b)&&SOFTM(a)||a===13&&b===82||b===13&&a===82||a===31&&b===13||a===13&&b===31||a===26&&b===12||a===12&&b===26);};
for(const a of metals)for(const b of metals)if(a<b&&b<104&&a!==80&&b!==80&&mixes(a,b)){const q=named[a<<9|b],lo=Math.min(ML[a],ML[b]),r=q||(ML[a]<900&&ML[b]<900?id('SOFTAL'):id('ALLOY'));
  rx([a],[b],{p:.03,min:lo+1,a:r,b:r,eq:()=>[q?[r]:[r,a,b]]});}
rx('Fe','C',{p:.02,min:1600,a:id('STEEL'),b:id('STEEL'),eq:()=>[[I.STEEL]]}); rx('STEEL','Cr',{p:.03,min:1700,a:id('STAIN'),b:id('STAIN'),eq:()=>both([[I.STAIN]],{loose:1})}); rx('STEEL','Ni',{p:.03,min:1700,a:id('ALLOY'),b:id('ALLOY'),eq:()=>both([[I.ALLOY,26,28]],{loose:1})});
// ores: carbon, hydrogen or a hungrier metal strips the oxygen away
const redox=(i,n,g)=>A[n]&&METAL[A[n]]&&EP[A[n]]>g;
rx('C','ASH',{p:.05,min:1250,when:(i,n)=>redox(i,n,-1.3),eq:(i,n)=>[[I.CO2],[A[n]]]});
rx('C','RUST',{p:.05,min:1050,eq:()=>[[I.CO2],[26]]});
rx('H','ASH',{p:.05,min:550,when:(i,n)=>redox(i,n,-.5),eq:(i,n)=>[[I.H2O],[A[n]]]}); rx('H','RUST',{p:.03,min:800,eq:()=>[[I.H2O],[26]]});
for(const m of list('Al Mg Ca Zr Ti')){rx([m],'RUST',{p:.4,min:m===12?900:1100,eq:()=>[[I.ASH,m],[26]],dk:2000});
  rx([m],'ASH',{p:.3,min:1100,dk:1300,when:(i,n)=>redox(i,n,EP[m]+.5),eq:(i,n)=>[[I.ASH,m],[A[n]]]});}
// a more reactive metal pushes a less reactive one out of its salt
for(const m of metals)if(m<104&&EP[m]>-2.6)rx([m],'CHLO BRINE BROM IODI',{p:.02,min:262,when:(i,n)=>A[n]>0&&METAL[A[n]]&&EP[A[n]]>EP[m]+.15&&(T[n]===I.BRINE||K[n]>700),eq:(i,n)=>{const x=T[n]===I.BRINE?AN[L[n]>>4]||17:{[I.CHLO]:17,[I.BROM]:35,[I.IODI]:53}[T[n]];return[[A[n]],T[n]===I.BRINE?brine(m,x,x===7?0:VACID[m]):salt(m,x,VACID[m])];}});
for(const [x,z] of [[17,35],[17,53],[35,53]])rx([x],[I[ANION[z]]],{p:.04,min:270,eq:(i,n)=>[[z],salt(A[n],x,L[n]||valence(A[n]||11,z))]});
const fumer=i=>{const m=A[i],H=T[i]===I.CHLO?[I.ACID]:[I.ACID,T[i]===I.BROM?35:53];return m===14?[[I.SAND],H]:m===5?[[I.ASH,5],H]:m===15?(L[i]||valence(15,T[i]===I.CHLO?17:35))===5?[[I.ACID,15],H]:both([[I.ACID,15],H],{air:1}):null;}; // chlorides of the nonmetals do not dissolve: water takes them apart
rx('CHLO BROM IODI','H2O',{p:.03,min:273,when:i=>A[i]!==47&&A[i]!==82&&(!A[i]||METAL[A[i]]||A[i]===5||A[i]===14||A[i]===15),eq:i=>fumer(i)||[brine(A[i],{[I.CHLO]:17,[I.BROM]:35,[I.IODI]:53}[T[i]],L[i])]});
rx('ASH','H2O',{p:.03,min:273,when:i=>A[i]===15||EP[A[i]]<-2.6,dk:30,eq:i=>[[A[i]===15?I.ACID:I.LYE,A[i]]]});
const H=1,onWater=m=>(i,n)=>{const o=[[I.LYE,m],[1]];if(T[n]===I.BRINE){const x=AN[L[n]>>4]||17;if(x===7||x===16||x===15||x===200)return null;o.push(salt(A[n],x,L[n]&15));}return o;};
[['Li',.05,150,0],['Na',.12,700,2],['K',.2,900,3],['Rb',.3,1100,5],['Cs',.4,1300,7],['Fr',.5,1600,9]].forEach(([k,p,dk,boom])=>rx(k,'H2O BRINE',{p,eq:onWater(I[k]),dk,boom,min:262}));
for(const k of ['Ca','Sr','Ba','Ra'])rx(k,'H2O BRINE',{p:.02,eq:onWater(I[k]),dk:60,min:274});
rx('Mg','H2O',{p:.1,eq:i=>[[I.ASH,T[i]],[1]],dk:400,min:900}); rx('Zr','H2O',{p:.03,eq:i=>[[I.ASH,T[i]],[1]],dk:4200,min:1200,when:(i,n)=>{const k=Math.max(K[i],K[n]);return k>=1500||R()<Math.exp((k-1500)/70);}}); // zirconium only runs away in steam near 1200 °C, as in a real meltdown
rx('Na','Cl',{p:.2,flame:1,eq:()=>[[I.SALT]],dk:1200,min:200}); rx('NAK','H2O BRINE',{p:.2,eq:(i,n)=>{const o=onWater(19)(i,n);if(o)o.splice(1,0,[I.LYE,11]);return o;},dk:900,boom:3,min:262});
rx('H','F',{p:.5,flame:1,eq:()=>[[I.HF]],dk:1600,boom:3});
rx('H','Cl',{p:.5,flame:1,eq:()=>[[I.ACID]],dk:900,min:520});
rx('H','N',{p:.004,eq:()=>[[I.NH3]],min:670});
rx('F','H2O',{p:.1,eq:()=>[[8],[I.HF]],dk:200});
rx('F','SAND GLASS STONE CONC CSTN',{p:.05,flame:1,eq:()=>[[8],[I.FLUO,14]],dk:900}); rx('F','WOOD PLANT',{p:.05,flame:1,eq:()=>[[I.HF],[6],[8]],dk:900}); rx('F','OIL',{p:.05,flame:1,eq:()=>[[I.HF],[6]],dk:900});
// a wall or a solid piece rusts as a crust that stays where it is, as rust swells to fill the place of the metal; only loose grains fall apart. The crust is weak, so a rusty tank does burst sooner
const crust=i=>{if(!F[i]||T[i]!==26&&T[i]!==I.STEEL)return false;if(R()<.08){T[i]=I.RUST;A[i]=L[i]=C[i]=0;wake(i);}return true;};
const rusts=u=>both([[I.RUST]],{air:1,cat:u,loose:1});rx('Fe','H2O',{p:.0006,eq:i=>crust(i)?null:rusts(WATER),min:274}); rx('Fe','BRINE',{p:.02,min:260,eq:(i,n)=>{const q=A[n],x=AN[L[n]>>4]||17;return q&&METAL[q]&&EP[q]>-.3?[[q],brine(26,x,x===7?0:2)]:R()<.15&&!crust(i)?rusts(I.BRINE):null;}}); rx('Fe','O',{p:.0008,eq:i=>crust(i)?null:[[I.RUST]],min:260}); rx('STEEL','H2O BRINE',{p:.0002,eq:(i,n)=>crust(i)?null:rusts(T[n]),min:270});

rx('Ga','Al',{p:.02,min:302,fn:(g,al)=>{F[al]=0;}});
rx('ACID AQUA HF NITRIC','LYE',{p:.2,dk:60,eq:(i,n)=>{const m=A[n]||11,t=T[i],v=valence(m,17);return[[I.H2O],...(t===I.HF?[salt(m,9,v)]:t===I.NITRIC?[brine(m,7,v)]:t===I.AQUA?[salt(m,17,v),brine(m,7,v)]:[inAcid(m,A[i],v)])];}});
rx('ACID AQUA NITRIC','WOOD PLANT',{p:.015,eq:i=>both([[6],[I.H2O]],{cat:T[i]})}); // acid pulls the water out and leaves carbon
rx('ACID AQUA NITRIC','RUST ASH',{p:.015,a:id('H2O'),b:0,eq:(i,n)=>{const m=T[n]===I.RUST?26:A[n],t=T[i];if(!m||m>NZ)return undefined;if(!METAL[m])return null;const v=VOX[m]||3;return[[I.H2O],...(t===I.NITRIC?[brine(m,7,v)]:t===I.AQUA?[salt(m,17,v),brine(m,7,v)]:[inAcid(m,A[i],v)])];}});
rx('ACID AQUA NITRIC','AMAL',{p:.015,a:id('H2O'),b:0,eq:(i,n)=>{const m=A[n],t=T[i];if(!m)return undefined;if(t===I.ACID)return noAcid(m)?null:[[1],[80],inAcid(m,A[i],acidVal(m))];return[[80],t===I.AQUA?salt(m,17):brine(m,7),[I.NO2],[I.H2O]];}});
rx('HF','GLASS SAND STONE CONC CSTN',{p:.04,eq:()=>[[I.H2O],[I.FLUO,14]]}); rx('HF','Si',{p:.04,eq:()=>[[1],[I.FLUO,14]]});
rx('LIME','ACID',{p:.15,a:id('CO2'),b:id('BRINE'),bp:20,eq:(i,n)=>{const a=A[n];return a===16||a===15||a===200?[brine(20,a),[I.CO2],[I.H2O]]:undefined;}});rx('LIME','NITRIC',{p:.15,eq:()=>[brine(20,7),[I.CO2],[I.H2O]]});
rx('CONC CSTN','ACID NITRIC AQUA',{p:.06,a:id('SAND'),b:id('BRINE'),bp:20,fn:i=>{if(R()<.6)put(i,0);}}); /* the cement dissolves as a calcium salt, the sand falls out */
rx('SO2','H2O',{p:.02,eq:()=>[[I.ACID,16]],min:250});
// hydrides, nitrides, carbides and sulfides of the active metals fall apart in water or acid, each with its own gas
const base1=m=>[[m===13||m===12||m===4?I.ASH:I.LYE,m]],hydro=inKeys('Li Na K Rb Cs Ca Sr Ba Mg La Ce Y'),nitro3=inKeys('Li Mg Ca Sr Ba Al');
rx('HYDR','H2O',{p:.08,min:262,dk:250,when:i=>hydro(A[i]),eq:i=>[...base1(A[i]),[1]]});rx('HYDR','ACID',{p:.12,min:250,dk:250,when:(i,n)=>hydro(A[i]),eq:(i,n)=>[inAcid(A[i],A[n],valence(A[i],17)),[1]]});
rx('NITR','H2O',{p:.03,min:262,dk:60,when:(i,n)=>nitro3(A[i])&&(A[i]!==13||R()<.05),eq:i=>[...base1(A[i]),[I.NH3]]});rx('CARBI','H2O',{p:.03,min:262,dk:40,when:i=>A[i]===13||A[i]===4,eq:i=>[...base1(A[i]),[I.CH4]]});
rx('SULF','ACID',{p:.05,min:255,when:(i,n)=>METAL[A[i]]&&EP[A[i]]<-.2&&A[n]!==16,eq:(i,n)=>[inAcid(A[i],A[n],valence(A[i],16)),[I.H2S]]});
rx('SALT','H2O',{p:.05,eq:()=>[[I.BRINE]],min:273});
rx('PLANT','H2O',{p:.004,b:id('PLANT'),min:274,when:(a,b)=>{let c=0;for(const d of [1,-1,W,-W])if(T[b+d]===I.PLANT)c++;return c<3&&L[b]<4;},fn:(a,b)=>{F[b]=1;}});
rx('PLANT','CO2',{p:.03,b:id('O'),min:274}); rx('PLANT','BRINE ACID',{p:.01,a:id('C')});
rx('CO2','Mg',{p:.1,eq:()=>[[6],[I.ASH,12]],dk:1500,min:750});
rx('H2O CO2','FIRE',{p:.25,b:0});
rx('PHIL','Pb Fe Sn Cu Hg Zn Ni Bi Tl',{p:.04,b:id('Au')});
rx('ICE9','H2O BRINE',{p:.35,b:id('ICE9'),fn:(a,b)=>{K[b]=Math.min(K[b],290);}});

/* measured properties: specific heat (J/g K), thermal conductivity (W/m K), ductility (stretch before breaking, %) */
const CP=new Float32Array(N).fill(.9),TC=new Float32Array(N).fill(2),DUC=new Float32Array(N),SB=new Float32Array(N).fill(.0945),HCV=new Float32Array(N),LF=new Float32Array(N),LV=new Float32Array(N),WM=new Float32Array(N),WB=new Float32Array(N),BNC=new Float32Array(N),HS=new Float32Array(N);
CP.fill(.12,1,NZ+1);TC.fill(10,1,NZ+1);
'14.3 5.19 3.58 1.82 1.03 .71 1.04 .92 .82 1.03 1.23 1.02 .9 .71 .77 .71 .48 .52 .76 .65 .57 .52 .49 .45 .48 .45 .42 .44 .385 .39 .37 .32 .33 .32 .47 .25 .36 .3 .3 .28 .265 .25 .21 .24 .24 .24 .235 .23 .23 .23 .21 .2 .21 .16 .24 .2 .195 .19 .19 .19 .19 .2 .18 .24 .18 .17 .165 .17 .16 .155 .15 .144 .14 .13 .137 .13 .13 .13 .129 .14 .13 .13 .12 .13 .14 .094 .14 .094 .12 .113 .1 .116 .12 .13'.split(' ').forEach((v,i)=>CP[i+1]=+v);
'.18 .15 85 200 27 120 .026 .027 .028 .05 142 156 237 149 .24 .2 .009 .018 102 200 16 22 31 94 7.8 80 100 91 401 116 29 60 50 .5 .12 .009 58 35 17 23 54 138 50 117 150 72 429 97 82 67 24 3 .45 .006 36 18 13 11 13 17 15 13 14 11 11 11 16 15 17 39 16 23 57 173 48 88 147 72 318 8.3 46 35 8 20 2 .004 15 19 12 54 47 27 6 6.7'.split(' ').forEach((v,i)=>TC[i+1]=+v);
const prop=(arr,str)=>str.split(' ').forEach(q=>{const [k,v]=q.split(':');arr[I[k]]=+v;});
prop(CP,'EXOT:2 SING:1 GBMB:.6 ANAR:1 FRZZ:2 FRZW:4.18 FRZI:2.1 BIZR:3 BIZRS:2 GLOWL:3 ISOZ:3 QRTZ:.74 CERA:.88 WGEL:4 FIZZ:4.18 HOAR:2.1 FOGG:2 INSL:1 HPIP:.4 TESC:.5 ETRD:.14 PTCT:.5 NTCT:.5 SAWD:1.7 YEAST:3.4 VINE:3.4 FILT:.8 LCRY:.8 CONW:1 VIRS:3.5 SHGN:.5 FSHD:1 FWST:1.1 DEUT:7.2 TRIT:4.8 DWAT:4.22 ACEL:.5 DCEL:.5 PSRC:.5 REFR:1.4 NSI:.71 PSI:.71 CLAY:1.6 DCLA:.9 BRIK:.84 WAX:2.5 WICK:1.3 SPNG:1.4 SOAP:2 SOPW:4.18 SFOM:3 RESN:1.7 RESS:1.3 GEL:3.9 BONE:1.3 LIME:.84 H2O:4.18 BRINE:3.6 SALT:.86 SAND:.74 GLASS:.84 STONE:.85 RUST:.65 ASH:.9 WOOD:1.7 STAR:1.4 OOBL:2.6 KETC:3.5 PLANT:3.5 OIL:2 CH4:2.2 CO2:.84 SO2:.62 NH3:4.7 LYE:1.49 ACID:3 AQUA:2.8 HF:2.5 AMAL:.15 MAGN:.46 SOIL:1.2 SEED:1.6 VAPR:1.9 CLOUD:3 SMOK:1 PLAS:1 STEEL:.49 STAIN:.5 BRONZE:.38 BRASS:.38 SOLDER:.17 NAK:.98 GALIN:.3 DIAM:.51 ICE9:2.1 CEMT:.75 UOX:.3 CROD:.95 HONEY:2.4 TAR:1.9 WCON:1.6 CONC:.88 CSTN:.9 NITRIC:1.74 FIRE:1 NO2:.81 H2S:1 NITRO:1.03');
prop(TC,'EXOT:200 SING:20 GBMB:2 ANAR:.03 FRZZ:.5 FRZW:.6 FRZI:2.2 BIZR:.6 BIZRS:2 GLOWL:.6 ISOZ:.6 QRTZ:7 CERA:30 WGEL:.6 FIZZ:.6 HOAR:.3 FOGG:.026 INSL:.015 HPIP:400 TESC:5 ETRD:173 PTCT:5 NTCT:5 SAWD:.08 YEAST:.5 VINE:.4 FILT:1 LCRY:1 DEUT:.14 TRIT:.11 DWAT:.59 REFR:.08 NSI:150 PSI:150 CLAY:1.2 DCLA:.5 BRIK:.7 WAX:.25 WICK:.06 SPNG:.05 SOAP:.3 SOPW:.6 SFOM:.03 RESN:.2 RESS:.2 GEL:.5 BONE:.4 LIME:2.2 H2O:.6 BRINE:.6 SALT:6 SAND:.3 GLASS:1 STONE:2.5 RUST:.6 ASH:20 WOOD:.12 STAR:.1 OOBL:.5 KETC:.5 PLANT:.4 OIL:.15 CH4:.03 CO2:.017 SO2:.01 NH3:.025 LYE:1 ACID:.5 AQUA:.5 HF:.4 AMAL:20 MAGN:9 SOIL:1 SEED:.2 FUSE:.15 DCORD:.15 STEEL:45 STAIN:15 BRONZE:60 BRASS:120 SOLDER:50 NAK:22 GALIN:17 DIAM:2200 MITH:.05 UNOB:900 ADAM:15 EEZO:60 NAQ:20 DILI:5 CEMT:.3 UOX:5 CROD:30 HONEY:.5 TAR:.17 WCON:1.5 CONC:1.7 CSTN:1 NITRIC:.16 FIRE:.5 NO2:.013 H2S:.014 NITRO:.11 ALLOY:40 SOFTAL:30 CARBI:80 NITR:30 BATT:5 GOO:5 PHIL:40');
for(const m of metals)DUC[m]=m>56&&m<72?12:m>88?8:20;
prop(DUC,'HPIP:40 ETRD:2 VINE:14 CLAY:60 SPNG:80 WAX:14 SOAP:12 WICK:20 RESS:5 GEL:90 BONE:5 Au:45 Ag:45 Cu:45 Pb:50 Al:40 Fe:32 Ni:40 Pt:40 Pd:35 Sn:45 Zn:15 Cd:50 Ti:25 W:1 Mo:10 Cr:0 Co:9 Mn:0 Be:2 Mg:8 Bi:0 Sb:0 Ga:0 Os:0 Ir:4 Ru:2 Rh:5 Re:14 Ta:40 Nb:40 V:25 Zr:30 Hf:25 In:60 Tl:40 Li:60 Na:60 K:60 Rb:60 Cs:60 Pu:0 Th:30 STEEL:20 STAIN:45 BRONZE:18 BRASS:40 SOLDER:40 AMAL:2 ALLOY:15 SOFTAL:35 WOOD:3 PLANT:12 MITH:60 UNOB:30 FLUB:90');
// viscosity of the liquid in mPa s (water is 1). Metals that are not listed: Andrade's rule from atomic mass, melting point and density
// STK: how firmly a liquid holds on to what it touches (0: not at all). VTH: how quickly it thins as it warms
const STK=new Float32Array(N),VTH=new Float32Array(N);for(const q of 'SOPW:.8 SFOM:.99 RESN:.985 WAX:.94 H2O:.93 BRINE:.93 ACID:.93 AQUA:.93 NITRIC:.93 LYE:.95 FIZZ:.93 HF:.93 NITRO:.95 OIL:.95 HONEY:.97 OOBL:.96 KETC:.985 TAR:.995 WCON:.97 STONE:.96 GLASS:.98 SAND:.98 SALT:.9 S:.95 P:.95 Ga:.98 In:.96 GALIN:.98 SOLDER:.94 Sn:.92 Pb:.9 Bi:.9 Na:.9 K:.9 NAK:.9 Al:.9 Cu:.9 Ag:.9 Au:.9 Fe:.9 STEEL:.9 Br:.85'.split(' ')){const [k,v]=q.split(':');STK[I[k]]=+v;}VTH[I.HONEY]=14;VTH[I.TAR]=17;VTH[I.KETC]=400;VTH[I.RESN]=16;
const VSC=new Float32Array(N).fill(3),VSE=new Uint8Array(N);for(const t of metals)if(ML[t]>0&&DN[t]>0){VSC[t]=.06*Math.sqrt(MS[t]*ML[t])/Math.pow(MS[t]/DN[t],2/3);VSE[t]=1;}
{const v=(str)=>str.split(' ').forEach(q=>{const [k,n]=q.split(':');VSC[I[k]]=+n;VSE[I[k]]=0;});v('EXOT:3 FRZW:1.8 BIZR:4 GLOWL:60 ISOZ:2 FIZZ:1 DEUT:.03 TRIT:.03 DWAT:1.25 REFR:.2 SOPW:1.1 SFOM:120000 RESN:3000 WAX:5 WCON:30000 OOBL:150 KETC:90000 HONEY:9000 TAR:200000 H:.013 He:.003 N:.16 O:.19 F:.24 Ne:.12 Ar:.25 Kr:.4 Xe:.5 Cl:.35 Br:.94 I:2 P:1.7 S:11 Se:2000 Te:2 Si:.8 Ge:.73 Li:.6 Na:.69 Mg:1.25 Al:1.3 K:.51 Ca:1.2 Fe:5.5 Co:5.3 Ni:4.9 Cu:4 Zn:3.5 Ga:2 Rb:.67 Ag:3.9 Cd:2.3 In:1.8 Sn:1.9 Sb:1.5 Cs:.68 W:6.9 Pt:6.7 Au:5 Hg:1.53 Tl:2.6 Pb:2.6 Bi:1.8 U:6.5 H2O:1 BRINE:1.3 SALT:1.5 OIL:60 CH4:.11 CO2:.07 SO2:.37 NH3:.25 LYE:4 ACID:1.8 AQUA:2 HF:.3 NITRIC:.9 NO2:.42 H2S:.43 NITRO:36 STONE:100000 GLASS:100000 SAND:1000000 STEEL:6 STAIN:7 BRONZE:4 BRASS:4 SOLDER:2 NAK:.9 GALIN:2.4 AMAL:3 GOO:500000 CARB:20000 RED:1');}
// how freely a liquid runs: 1 like water, near 0 like tar. Melted rock and glass thin as they get hotter; sulfur above 159 °C suddenly turns to treacle
const viscAt=(t,k)=>VTH[t]?VSC[t]*Math.exp(-(k-293)/VTH[t]):t===16?(k>432?50000*Math.exp(-(k-432)/90):11):t===I.STONE||t===I.GLASS||t===I.SAND?VSC[t]*Math.exp(12000*(1/Math.max(k,900)-1/ML[t])):VTD[t]?VSC[t]*Math.exp(VTD[t]*(1/Math.max(k,ML[t])-1/VTR[t])):VSC[t];
// every liquid thins as it warms and thickens as it cools. VTD: how strongly (kelvin, as in the law of Arrhenius), VTR: the heat at which VSC was measured. Metals after Andrade's rule; molecules from their boiling point, more where hydrogen bonds hold them
const VTD=new Float32Array(N),VTR=new Float32Array(N),VTB=new Float32Array(N);
const thins=t=>{VTB[t]=VTD[t]=0;VTR[t]=293;if(PH[t]||VTH[t]||t===16||t===I.STONE||t===I.GLASS||t===I.SAND||!(ML[t]>0&&ML[t]<8e9))return;const r=VTR[t]=ML[t]>293?ML[t]:BL[t]<293?Math.max(ML[t],BL[t]):293;VTD[t]=METAL[t]||METALLIC[t]?.319*Math.pow(ML[t],1.27):t===I.OIL?4500:[I.H2O,I.BRINE,I.ACID,I.AQUA,I.LYE,I.NITRIC].includes(t)?1950:M[t].made&&M[t].atoms[8]&&M[t].atoms[1]?4.4*Math.min(700,BL[t]):2.6*Math.min(900,BL[t]);
  if(VSC[t]*Math.exp(Math.min(9,VTD[t]*(1/ML[t]-1/r)))>3)VTB[t]=VTD[t];}; // the core only needs to know where it makes a difference to how freely it runs
const FLO=new Float32Array(N),flo=v=>Math.max(v>6e4?.015:.07,Math.min(1,1-.3*Math.log10(v/3)));for(let t=1;t<N;t++)FLO[t]=flo(VSC[t]);
/* Liquids whose thickness depends on how they are treated. 1: grains that jam when sheared, so it stiffens; 2: a structure that breaks when sheared and builds up again; 3: thinner only while it is being moved; 4: resin, thicker the further it has set.
   STIR is how much of that has happened to each grain, 0 to 1 */
const GMU=new Float32Array(N);const tugMass=()=>{for(let t=0;t<N;t++)GMU[t]=DN[t]<1e6?DN[t]:0;GMU[HOLE]=1500;GMU[I.WHITE]=-1500;HVY[HOLE]=HVY[I.WHITE]=1;GMU[I.REPU]=-400;GMU[I.SING]=600;GMU[I.GBMB]=3000;HVY[I.GCOR]=HVY[I.REPU]=HVY[I.SING]=1;HVY[I.GBMB]=2;};const HVY=new Uint8Array(N);/* pulls even with the world's own gravity on; 2: by its timer */const NEWT=new Uint8Array(N);NEWT[I.OOBL]=1;NEWT[I.KETC]=2;NEWT[I.WCON]=3;NEWT[I.RESN]=4;let STIR,newtOn=false;
const runs=(i,t,k)=>{const n=NEWT[t];if(!n)return runny(t,k);const s=STIR[i];return flo(n===4?viscAt(t,k)*(1+400*s*s*s*s):n===1?VSC[t]*(1+200*s*s):viscAt(t,k)/(1+(n===2?600:60)*s));};
const runny=(t,k)=>VTH[t]?flo(viscAt(t,k)):t===16||t===I.STONE||t===I.GLASS||t===I.SAND||VTB[t]?flo(viscAt(t,k)):FLO[t];
// electrical conductivity in millions of siemens per metre at room temperature. Metals that are not listed: worked out from how well they carry heat (Wiedemann-Franz law)
const ECD=new Float32Array(N),ECE=new Uint8Array(N);for(const t of metals){ECD[t]=TC[t]*.14;ECE[t]=1;}
{const v=(str)=>str.split(' ').forEach(q=>{const [k,n]=q.split(':');ECD[I[k]]=+n;ECE[I[k]]=0;});v('Li:10.8 Be:28 Na:21 Mg:23 Al:37.7 K:14 Ca:30 Sc:1.8 Ti:2.4 V:5 Cr:7.9 Mn:.69 Fe:10 Co:16.6 Ni:14.3 Cu:59.6 Zn:17 Ga:7.4 Rb:8.3 Sr:7.7 Y:1.8 Zr:2.4 Nb:6.7 Mo:18.7 Ru:14 Rh:23 Pd:9.5 Ag:63 Cd:14 In:11.9 Sn:8.7 Sb:2.5 Cs:5 Ba:2.9 La:1.6 Ce:1.4 Pr:1.4 Nd:1.6 Sm:1.1 Eu:1.1 Gd:.77 Tb:.83 Dy:1.1 Ho:1.1 Er:1.2 Tm:1.4 Yb:3.6 Lu:1.8 Hf:3.3 Ta:7.6 W:18.9 Re:5.6 Os:12 Ir:21 Pt:9.4 Au:45 Hg:1.04 Tl:5.6 Pb:4.8 Bi:.77 Th:6.7 U:3.6 Pu:.67 C:.1 STEEL:6 STAIN:1.4 BRONZE:7.4 BRASS:15.9 SOLDER:6.9 NAK:2.6 GALIN:3.5 AMAL:2 MAGN:.7 BRINE:.000005 H2O:.000000005');}
// how fast boiling points climb with pressure (R x Tb / heat of vaporization) and latent heats (J/g), elements 1-103; blanks fall back to a general rule
const LFJ=new Float32Array(N),LVJ=new Float32Array(N);
const col103=(arr,str)=>str.split(',').forEach((v,i)=>{if(v)arr[i+1]=+v;});
col103(SB,'.1690,.2619,.0875,.0778,.0740,,.1087,.1051,.1016,.1220,.1029,.0860,.0790,.0768,.0874,.0951,.0936,.1079,.1003,.1009,.0777,.0700,.0665,.0716,.0878,.0766,.0675,.0700,.0783,.0815,.0819,.0773,.0570,.0839,.0891,.1065,.1111,.0953,.0825,.0686,.0613,.0692,.0645,,.0668,.0722,.0978,.0838,.0795,.0803,.0792,.0919,.0875,.1052,.1117,.1258,.0747,.0776,.1054,.1008,,.1042,.0851,.0832,.0866,.0811,.0821,.0824,.0797,.0768,.0876,.0705,.0628,.0588,.0692,.0595,.0647,.0725,.0798,.0880,.0876,.0955,.1012,.0998,,.0859,,.1479,.0986,.0819,,.0878,.1033,.0847,.0796,,,,,,,,');
col103(LFJ,'60,,432,876,4644,,25,13.8,13.4,16.3,113,349,397,1788,20,54,90,30,60,213,314,296,422,404,235,247,275,298,209,108,80,509,326,85,66,19.6,26,85,128,230,323,391,340,382,258,157,105,55,29,60,163,136,61,17.3,15.7,52,45,39,49,50,,57,61,61,64,70,71,119,100,44,107,152,202,285,183,304,214,114,64,11.4,20,23,53,48,,,67,34,53,60,53,38,13.5,11.6,59,59,,,37,,,,');
col103(LVJ,'446,20,21326,34287,44403,,199,213,174,85,4258,5423,10896,13637,400,328,288,161,2188,3833,7401,8829,9030,6577,4023,6088,6602,6450,4793,1756,3643,4599,432,756,187,108,887,1643,4128,6215,7319,6149,5975,,4801,3499,2356,888,1960,2493,1603,390,164,96,514,1019,2894,2841,2349,2004,,1097,1158,2531,2448,1791,1825,1895,1373,919,2366,3221,4189,4482,3781,3880,3142,2409,1645,295,795,866,723,492,,82,,500,1290,2214,2083,1752,1418,1408,981,,,,,,,,');
prop(SB,'H2O:.0763 BRINE:.0763 CO2:.0644 C:.0477 SALT:.1039 SAND:.0932 GLASS:.0932 CH4:.108 SO2:.0835 NH3:.0817 LYE:.0639 HF:.116 NITRIC:.0786 NO2:.0731 H2S:.0913');
prop(LFJ,'FIZZ:334 H2O:334 BRINE:334 SALT:482 RUST:545 CH4:59 CO2:205 SO2:164 NH3:332 LYE:165 HF:229 NITRIC:167 H2S:70');
prop(LVJ,'OIL:250 STEEL:6090 STAIN:6100 BRONZE:4600 BRASS:3700 SOLDER:2000 NAK:2400 GALIN:3200 AMAL:600 ACID:1900 AQUA:1600 GEL:2030 QRTZ:3622 DIAM:29800 UOX:1550 DEUT:305 TRIT:231 FIZZ:2257 DWAT:2070 REFR:217 H2O:2257 BRINE:2257 SALT:3340 SAND:3622 GLASS:3622 CH4:511 CO2:383 SO2:390 NH3:1370 LYE:5087 HF:377 NITRIC:644 NO2:721 H2S:546');
for(const m of M)if(m){const t=m.id,el=t<=NZ,d=Math.max(.05,Math.min(25,m.den));HCV[t]=Math.max(.35,d*CP[t]);WM[t]=Math.max(2,m.ml*.012);WB[t]=Math.max(2,m.bl*.012);
  const mw=el?m.mass:Math.max(18,m.mass||60);const f=LFJ[t]||9*m.ml/mw,v=LVJ[t]||88*m.bl/mw;
  LF[t]=m.phase||m.ml>8e9?0:Math.min(60,d*f/(2*WM[t]));LV[t]=m.phase||m.bl>8e9?0:Math.min(2000,d*v/(2*WB[t]));
  if(CO[t]>0)CO[t]=soaks(t);if([I.H2O,I.FIZZ,I.DWAT,I.BRINE,I.ACID,I.OIL,I.LYE,I.SOPW].includes(t))CO[t]=t===I.OIL?COFL:.3;/* oil conducts a quarter as well as water; liquids also carry heat by convection */HS[t]=Math.min(2.5,2.4/HCV[t]);BNC[t]=DUC[t]?.32-.27*Math.min(1,DUC[t]/50):CD[t]||m.key==='DIAM'?.35:.1;}
// heat a cell can take per degree, with the extra swallowed while it melts or boils
// see gain() in lib.rs: give a grain an amount of heat (or take it away), with melting and boiling paid for in full however big the jump
const stepsAt=(t,c)=>{const m=ML[t],w=WM[t],b=boilAt(t,LP[c]),z=WB[t];return[m-w,m+w,b-z,b+z];};
function gain(t,k,q,c){if(!t)return k+q/.25;const h=HCV[t];if(PH[t])return k+q/h;const e=stepsAt(t,c),up=q>0;for(let n=0;n<5;n++){const within=(a,b)=>up?k>=a&&k<b:k>a&&k<=b,cap=h+(within(e[0],e[1])?LF[t]:0)+(within(e[2],e[3])?LV[t]:0);
  let to=up?1e30:-1e30;for(const v of e)if(up){if(v>k&&v<to)to=v;}else if(v<k&&v>to)to=v;const d=q/cap;if(up?k+d<=to:k+d>=to)return k+d;q-=cap*(to-k);k=to;}return k+q/h;}
function between(i){const t=T[i];QLO[i]=-1e30;QHI[i]=1e30;if(!t||PH[t])return;const k=K[i],q=SB[t]*LP[CI[i]];if((k+WB[t]+50)*(1-(q>.41?.41:q))<=BL[t]){const m=ML[t],w=WM[t];QHI[i]=k+50;for(const e of [m-w,m+w]){if(e<=k&&e>QLO[i])QLO[i]=e;if(e>=k&&e<QHI[i])QHI[i]=e;}return;}for(const e of stepsAt(t,CI[i])){if(e<=k&&e>QLO[i])QLO[i]=e;if(e>=k&&e<QHI[i])QHI[i]=e;}}
/* dry steam is a poor carrier of heat. Boiling water is a good one, so what is no longer covered by it overheats */const coAt=(t,k,c)=>t?t===WATER&&k>374&&k>boilAt(t,LP[c])+WB[t]?.015:CO[t]:SHUT[c]?airC*.02:airC;
const dew=(a,b,o,c,f)=>(a<b?a:b)<boilAt(WATER,LP[c])-WB[WATER]?(o<.3?o:.3)*.9:f; // but on anything cold it turns to water, and then gives up its heat readily
const capAt=(t,k,c)=>{let q=HCV[t];if(PH[t])return q;const a=k-ML[t],w=WM[t];if(a>-w&&a<w)q+=LF[t];const e=k-boilAt(t,LP[c]),z=WB[t];if(e>-z&&e<z)q+=LV[t];return q;};

/* ---------- grid ---------- */
/* Tiles: the world is watched in 16 by 16 squares. A square where nothing moves is only looked at every 8th tick, one where the temperature is even
   the same for heat. Anything that changes wakes its square, so a big world costs what happens in it and not what it holds. */
let TW=0,TH=0,NT=0,CT,AW,RUN,HA,HRUN,LQ,HOTT,LZ=1,frameNo=0,fresh0=true;
const WETT=new Uint8Array(N).fill(1);const wake=i=>{const t=CT[CI[i]];AW[t]=30;if(WETT[T[i]])LQ[t]=1;},warm=i=>{HA[CT[CI[i]]]=12;};
function tiles(){TW=Math.ceil(W/16);TH=Math.ceil(Hh/16);NT=TW*TH;AW=spot('AW',Uint8Array,NT).fill(30);RUN=spot('RUN',Uint8Array,NT);HA=spot('HA',Uint8Array,NT).fill(12);HRUN=spot('HRUN',Uint8Array,NT);LQ=spot('LQ',Uint8Array,NT).fill(1);HOTT=spot('HOTT',Uint8Array,NT);CT=spot('CT',Int32Array,PW*PH2);for(let c=0;c<CT.length;c++)CT[c]=((c/PW|0)>>2)*TW+(c%PW>>2);fresh0=true;}
// 1: awake or beside something awake, 2: asleep, but due for its regular look
function spreadTo(on,run){for(let b=0,t=0;b<TH;b++)for(let a=0;a<TW;a++,t++){let v=on[t];if(!v){const l=a>0,r=a<TW-1;if(l&&on[t-1]||r&&on[t+1])v=1;else if(b>0&&(on[t-TW]||l&&on[t-TW-1]||r&&on[t-TW+1]))v=1;else if(b<TH-1&&(on[t+TW]||l&&on[t+TW-1]||r&&on[t+TW+1]))v=1;}run[t]=v?1:(tick+t*5)%8===0?2:0;}for(let t=0;t<NT;t++)if(on[t])on[t]--;}
let W=0,Hh=0,NC=0,T,K,L,C,F,A,S,VX,VY,B,WET,PW,PH2,AP,AU,AV,BLK;
let nextB=1,held=0,jit=0;const bod=new Map(); // bod: rigid chunks by id
let tied=false;function tie(){share();}
function share(){dress();emits();tugMass();for(const m of M)if(m&&m.id<N)thins(m.id);new Uint8Array(MEMO.buffer,MAP.at.COLF+(U0<<9),(PV+1-U0)<<9).fill(0);new Uint8Array(MEMO.buffer,MAP.at.TXOK+U0,PV+1-U0).fill(0);for(const [k,a] of Object.entries({ML,BL,DN,MS,SB,HCV,LF,LV,WM,WB,BNC,FLO,VSC,CO,PH,FIX,WETT,METAL,HARD,NOBLE,BUSY,IG,STK,VTH,VTB,VTR,SLM,VB,EMI,SOOTY,DOUS,NEWT,GMU,HVY}))give(k,a);
  for(const m of M)if(m&&STR[m.id])WALLS[m.id]=STR[m.id][1];
  /* Real strengths in MPa. Metals: where they begin to bend for good, in the soft (annealed) state or as structural stock. The rest: crushing / tearing. One unit of strength carries one cell of water's weight,
     17 cm of it, so 1 MPa is 600 units. */
  {const set=(k,a,b=a)=>{const t=I[k];if(t&&STR[t]&&STR[t][0]<1e8)STR[t]=[a*MPA,b*MPA];};for(const m of M)if(m&&METAL[m.id]&&STR[m.id]&&STR[m.id][0]<1e8)STR[m.id]=STR[m.id].map(v=>v*12);
   for(const q of 'Fe:150 STEEL:250 STAIN:215 Al:35 Cu:70 BRASS:120 BRONZE:150 Au:30 Ag:45 Pb:10 Sn:12 SOLDER:30 Zn:40 Ti:275 Ni:90 Co:225 Cr:280 W:750 Mo:450 Re:320 Os:500 Ir:235 Ru:370 Rh:70 Pd:50 Pt:40 Ta:180 Nb:105 V:130 Hf:240 Zr:230 Mg:90 Mn:240 Be:240 U:250 Bi:15 In:2 Ga:15 Tl:8 Cd:35'.split(' ')){const [k,v]=q.split(':');set(k,+v);}
   set('STONE',130,8);set('GLASS',330,40);set('WOOD',45,80);set('BONE',170,120);set('BRIK',20,2.5);set('CERA',2000,250);set('QRTZ',1100,50);set('CONC',35,2.8);
   /* What a wall takes from a pressure on one side. It bends long before it is crushed: a wall fourteen times as wide as it is thick breaks at a hundredth of its strength */
   for(const m of M)if(m&&STR[m.id]&&STR[m.id][1]<1e8&&(METAL[m.id]||m.id===I.WOOD||m.id===I.BONE||m.id===I.CERA))WALLS[m.id]=STR[m.id][1]/6.5;}
  const tab=(k,n,f)=>{const a=new Float64Array(MEMO.buffer,MAP.at[k],n);for(let t=0;t<n;t++)a[t]=f(t);};tab('STR1',N,t=>WALLS[t]||0);tab('FERROT',N,t=>FERRO[t]||0);tab('CURIET',N,t=>CURIE[t]||0);tab('RXP',N*N,q=>RX[q]?RX[q].p:-1);
  const own=new Uint8Array(MEMO.buffer,MAP.at.OWN,N);for(const m of M)if(m)own[m.id]=SP[m.id]&&![WATER,FIRE,I.SAND,SOIL].includes(m.id)||RD[m.id]>0||HOTK[m.key]||m.id===98||m.id===I.LIME||EX[m.id]||isMade(m.id)?1:0;
  Object.entries({28:SMOK,29:SOIL,30:I.SAND,31:I.ASH,32:I.STONE,33:VIB,34:FIRE,35:WATER,36:I.Si,37:I.FLUB,38:I.UNOB,39:PLAS,40:I.GLASS,41:I.C,42:VAPR,52:NZ,53:HOLE,54:FUSE,55:MAGN,56:I.FUEL,57:I.WOOD,58:I.OIL,59:I.PLANT,60:I.WIRE,61:I.FVAP,62:I.DIAM,130:I.PSI,131:I.EMPG,132:I.REFR}).forEach(([k,v])=>NUM[k]=v);}
// tell the core about the single numbers before it works, and read back what it changed
const tell=()=>{NUM[0]=W;NUM[1]=Hh;NUM[2]=tick;NUM[3]=grav;NUM[4]=edges;NUM[5]=env.sky?1:0;NUM[6]=env.ox?1:0;NUM[7]=airK();NUM[8]=atm;NUM[9]=LPA;NUM[10]=AIRM;NUM[11]=wind;NUM[12]=dir;NUM[13]=stamp;NUM[14]=jit;NUM[15]=flowing?1:0;NUM[16]=magnetic?1:0;NUM[17]=pumped?1:0;NUM[18]=regions;NUM[19]=peak;NUM[20]=LZ;stormTell();};
let LPO,QLO,QHI,THK,APW,AUW,AVW,APO,AMU,AMV,SWRL;const AIRW={}; // the wave in the air, see waves() in air.rs
const alloc = (w,h) => { if(w*h>MAP.maxc)throw Error('world too big');if(!tied){tied=true;tie();} W=w;Hh=h;NC=w*h;T=spot('T',Uint16Array,NC);K=spot('K',Float32Array,NC).fill(airK());L=spot('L',Float32Array,NC);STIR=spot('STIR',Float32Array,NC);C=spot('C',Uint8Array,NC);F=spot('F',Uint8Array,NC);A=spot('A',Uint16Array,NC);S=spot('S',Uint8Array,NC);VX=spot('VX',Float32Array,NC);VY=spot('VY',Float32Array,NC);B=spot('B',Uint16Array,NC);WET=spot('WET',Uint8Array,NC);PW=Math.ceil(w/4);PH2=Math.ceil(h/4);for(const k of ['APW','AUW','AVW','APO','AMU','AMV','SWRL'])AIRW[k]=spot(k,Float32Array,PW*PH2);THK=spot('THK',Uint8Array,PW*PH2);({APW,AUW,AVW,APO,AMU,AMV,SWRL}=AIRW);AP=spot('AP',Float32Array,PW*PH2);AU=spot('AU',Float32Array,PW*PH2);AV=spot('AV',Float32Array,PW*PH2);BLK=spot('BLK',Uint8Array,PW*PH2);LP=spot('LP',Float32Array,PW*PH2).fill(LPA);LPO=spot('LPO',Float32Array,PW*PH2).fill(LPA);PT=spot('PT',Float32Array,PW*PH2).fill(atm);RP=spot('RP',Float32Array,PW*PH2);MELT=spot('MELT',Uint8Array,NC);PMP=spot('PMP',Float32Array,PW*PH2);SHUT=spot('SHUT',Uint8Array,PW*PH2);PKR=spot('PKR',Float32Array,PW*PH2);PKH=spot('PKH',Uint8Array,PW*PH2);pumped=false;CI=spot('CI',Int32Array,NC);for(let i=0;i<NC;i++)CI[i]=((i/w|0)>>2)*PW+(i%w>>2);mpDrop();bod.clear();tiles();wfAlloc();coarse();const n=PW*PH2;SEEN=spot('SEEN',Uint8Array,NT).fill(1);VV=spot('VV',Float32Array,n);VS2=spot('VS2',Float32Array,n);FS2=spot('FS2',Int32Array,n);RP0=spot('RP0',Float32Array,n);heatCap=spot('QH',Float32Array,NC);QLO=spot('QLO',Float32Array,NC);QHI=spot('QHI',Float32Array,NC); };
const ENVS=[['Lab bench, 20 °C',293,AIR,1,1],['Pluto, −229 °C',44,28,0,1,1e-5],['Mars, −63 °C',210,44,0,1,.006],['Venus, 464 °C',737,44,0,1,92],['Deep space, −270 °C',3,0,0,0,1e-6],['Surface of the Sun',5772,1.3,0,1,.001],['Outdoors, warm day',294,AIR,1,1,1,28],['Outdoors, cold day',277,AIR,1,1,1,22]].map(([n,K,m,ox,g,p=1,lapse=0])=>({n,K,m,ox,g,p,lapse,sky:lapse>0}));
let PKR,PKH,PMP,SHUT,MELT,pumped=false,atm=1,LPA=0,AIRM=AIR,AMB=null,LP=null,PT,CI,RP,regions=0;
let env=ENVS[0], grav=1, edges=0, speed=1, paused=false, tick=0, stamp=0, dir=1, booms=0, fissions=0, shake=0, vent=0;
let parts=[], rings=[];
const O=id('O'),FIRE=id('FIRE'),WATER=id('H2O'),HOLE=id('HOLE'),WALL=id('WALL'),VIB=id('VIB'),ANTI=id('ANTI'),DARK=id('DARK'),DILI=id('DILI');

// state depends on temperature and on local pressure: boiling points follow Clausius-Clapeyron, melting points barely move
const boilAt=(t,lp)=>{const q=SB[t]*lp;return BL[t]/(1-(q>.41?.41:q));};
const meltAt=(t,P)=>ML[t]+(t===WATER?-.0074:ML[t]*2e-6)*(P-1);
const stateOf=(t,k,j)=>{if(PH[t])return PH[t];const c=j===undefined?-1:CI[j];if(k>=boilAt(t,c<0?LPA:LP[c]))return 3;return k<(c<0?meltAt(t,atm):PT[c]>3?meltAt(t,PT[c]):ML[t])?1:2;};
const setAtm=v=>{atm=Math.max(1e-6,v);LPA=Math.log(atm);AIRM=atm>1e-5?(env.m||AIR):0;if(LP){LP.fill(LPA);PT.fill(atm);}};
const thick=()=>atm>50?50:atm<.05?.05:atm;
const density=(t,k,s)=>t===0?AIRM*.0122/k*thick():s===3?MS[t]*.0122/k*thick():DN[t];
const put=(i,t,k)=>{if(WETT[t])LQ[CT[CI[i]]]=1;wake(i);if(k!==undefined&&(k>K[i]+3||k<K[i]-3))warm(i);if(!T[i]||!t)VX[i]=VY[i]=0;T[i]=t;MELT[i]=0;L[i]=0;C[i]=0;A[i]=0;if(k!==undefined)K[i]=k;F[i]=FIX[t]||(F[i]===2&&t&&stateOf(t,K[i],i)===1?2:0);if(t===FIRE)L[i]=12+R()*22;if(t===id('ENER'))L[i]=250;if(isMade(t)){A[i]=UA[t];L[i]=UL[t];}};
const swap=(i,j)=>{let v;const ti=CT[CI[i]],tj=CT[CI[j]];AW[ti]=AW[tj]=30;if(WETT[T[i]]||WETT[T[j]])LQ[ti]=LQ[tj]=1;if(clumpOn){v=LBL[i];LBL[i]=LBL[j];LBL[j]=v;}v=K[i]-K[j];if(v>4||v<-4)HA[ti]=HA[tj]=12;v=T[i];T[i]=T[j];T[j]=v;v=K[i];K[i]=K[j];K[j]=v;v=L[i];L[i]=L[j];L[j]=v;v=C[i];C[i]=C[j];C[j]=v;v=F[i];F[i]=F[j];F[j]=v;v=A[i];A[i]=A[j];A[j]=v;v=MELT[i];MELT[i]=MELT[j];MELT[j]=v;v=VX[i];VX[i]=VX[j];VX[j]=v;v=VY[i];VY[i]=VY[j];VY[j]=v;if(NEWT[T[i]]||NEWT[T[j]]){v=STIR[i];STIR[i]=STIR[j];STIR[j]=v;}S[j]=stamp;};
const DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1];
const nb=(x,y)=>{const d=R()*8|0,a=x+DX[d],b=y+DY[d];return a<0||b<0||a>=W||b>=Hh?-1:b*W+a;};
const cell4=i=>CI[i];
const emptyNb=(x,y)=>{for(let q=0;q<5;q++){const n=nb(x,y);if(n>=0&&!T[n])return n;}return -1;};
const shoot=(x,y,kind,sp=1.6)=>{if(parts.length>(kind===3?700:2400))return;const a=R()*6.283;parts.push({x:x+.5,y:y+.5,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,k:kind,l:kind===0?160:kind===3?14:70});};
// particle kinds: 0 neutron, 1 gamma ray, 2 kryptonite ray, 3 visual spark

const tough=t=>Math.max(.12,Math.min(1,3000/STR[t][1]*(METAL[t]?15:1))); // strong metals mostly stay whole in a blast
/* Ground cannot give way downwards, so a blast drives it up and out. What lies on top leaves first and what was under it follows. How fast it leaves is a measured law for craters in sand:
   v = 0.55 sqrt(gR) (d/R)^-2.4, falling to nothing at the edge R. Close in it is quick and rains down far away, near the edge it only just tips over and builds the rim. Where a grain lands is not decided here, it flies. */
const tossV=(d,R0)=>{const q=Math.max(.3,Math.min(.995,d/R0));return .55*Math.sqrt(G*R0)*Math.pow(q,-2.44)*Math.pow(1-q,.3);};
// a blast at the surface throws everything outwards at about 45 degrees, as the ground flows down and round under it; one that is buried lifts what lies above it. s: how far to the side, h: how deep the blast is below the way out
const sendOff=(s,h,v)=>{const a=.785*(1+Math.max(0,h)/(Math.hypot(s,h)||1))+(R()-.5)*.25,q=(sgn(s)||(R()<.5?-1:1))*Math.cos(a)*v;return[q,-(grav||1)*Math.sin(a)*v];};
/* ground under the burst does not come straight up: it flows down and round and leaves further out, the deeper the further (Maxwell's flow for craters, r = s(1 - cos a)). What would come out beyond the edge is heaved over it, and makes the blanket of rubble around the rim. u, w: from the burst, w downwards. Returns how far out it leaves */
const wayOut=(u,w,r)=>{const d=Math.hypot(u,w)||1,low=Math.max(0,w/d);return low>0?Math.max(abs(u),Math.min(d/Math.max(.05,1-low),r*(.7+.32*R()))):d;};
function fling(j,cx,cy,r,lip){const up=grav<0?W:-W;let g=j,n=0;while(n++<90){const o=g+up;if(o<0||o>=NC||F[o]&&!EX[T[o]])return;const t=T[o];if(!t||EX[t]||PH[t]===3||stateOf(t,K[o],o)===3)break;g=o;}if(n>90)return;
  const t=T[g];const st=stateOf(t,K[g],g);if(F[g]||!t||HARD[t]||EX[t]||PH[t]===3||st===3||st===2&&ML[t]<400)return;/* molten ground is thrown too, water has a flow of its own */const x=g%W;if(!lip.has(x))lip.set(x,(g/W|0)+.5);const y=lip.get(x)/* what comes from further down is carried up to where the ground was before it flies off */,w0=((j/W|0)+.5-cy)*(grav||1),u0=x+.5-cx,d=wayOut(u0,w0,r),side=w0>0?(sgn(u0)||(R()<.5?-1:1))*d:u0,h=(cy-y)*(grav||1),v=Math.min(9,tossV(d,r)*(.85+.3*R())*(t===SOIL&&L[g]>=1?.6:1));
  const [u,w]=sendOff(side,h,v);embers.push({x:Math.max(1,Math.min(W-2,cx+side)),y,vx:u,vy:w,t,a:A[g],w:L[g],k:K[g],l:900});put(g,0,K[g]);wake(g);}
// A pressure wave that hits loose ground presses it down and shoves its top layer aside, away from where the wave came from. Wet ground gives less.
function scour(){const dn=grav<0?-PW:PW,up=grav<0?W:-W;for(let c=0;c<AP.length;c++){const p=AP[c];if(p<6||BLK[c]||c+dn<0||c+dn>=AP.length)continue; // loose ground lets part of the wave in, so what counts is where the grains begin
  const a=c%PW,s=(a?AP[c-1]:p)-(a<PW-1?AP[c+1]:p),many=1+p/70;
  for(let q=0;q<4;q++)for(let n=0;n<many;n++){if(R()>Math.min(.4,(p-6)*.01))continue;const x=a*4+q;if(x>=W)break;let j=((c/PW|0)*4+(grav<0?3:0))*W+x,k=0;while(k<7&&j>=0&&j<NC&&!T[j]){j-=up;k++;}
    if(k>6||j<0||j>=NC||!k)break;const t=T[j];if(F[j]||PH[t]===3||FIX[t]||stateOf(t,K[j],j)!==1)break;const v=Math.min(4,Math.sqrt((1+p*.12*R())*(L[j]>0&&(t===SOIL||t===I.SAND)?.5:1)*G*1.25)),lift=.7+.35*R();VX[j]=(abs(s)<p*.02?R()<.5?-1:1:sgn(s))*v*Math.cos(lift);VY[j]=-(grav||1)*v*Math.sin(lift);wake(j);}}}
// everything that goes off in one moment at one place acts as a single charge; what goes off somewhere else is another one
const thrown=[],reachOf=s=>Math.min(90,Math.max(s.r,Math.sqrt(s.e)*.42));
function joinIn(l,cells,cx,cy,r){let s=l.find(s=>Math.hypot(s.x/s.e-cx,s.y/s.e-cy)<Math.max(r,reachOf(s))*1.2);if(!s)l.push(s={c:new Set(),e:0,x:0,y:0,r:0});for(const j of cells)s.c.add(j);const e=r*r;s.e+=e;s.x+=e*cx;s.y+=e*cy;s.r=Math.max(s.r,r);}
function boom(i,r,k){
  if(!r||booms++>14){if(r&&k&&r>6){const x=i%W,y=i/W|0,q=(y>>5)*4096+(x>>5),o=over.get(q);if(o){o[0]+=r*r;o[1]+=r*r*x;o[2]+=r*r*y;}else over.set(q,[r*r,r*r*x,r*r*y]);}if(r)heard('boom',i%W,i/W|0,r,!k);K[i]=Math.max(K[i],k*.5);if(r&&AIRM)AP[cell4(i)]=Math.min(400,AP[cell4(i)]+r*3);return;}
  const cx=i%W+.5,cy=(i/W|0)+.5,n=Math.ceil(r*6.5);heard('boom',cx,cy,r,!k);
  if(!k)rings.push({x:cx,y:cy,r,l:1,cold:1}); if(AIRM){const h=r>20?r*.09|0:0,px=i%W>>2,py=(i/W|0)>>2,v=Math.min(160,r*r*.5+r*2);for(let b=-h;b<=h;b++)for(let a=-h;a<=h;a++)if(a*a+b*b<=h*h&&px+a>=0&&py+b>=0&&px+a<PW&&py+b<PH2){const c=(py+b)*PW+px+a;if(!BLK[c]||!a&&!b)AP[c]=Math.min(600,AP[c]+v);}} shake=Math.min(9,shake+r/5);
  if(k&&folk.length)fright(cx,cy,r);ripBlast(cx|0,cy|0,r);const wet=new Set(),dust=[];for(let a=0;a<n;a++){const g=(a+R())/n*6.283,dx=Math.cos(g),dy=Math.sin(g);let e=r,x=cx,y=cy;
    while(e>0){x+=dx;y+=dy;if(x<0||y<0||x>=W||y>=Hh)break;const j=(y|0)*W+(x|0),t=T[j],q=e/r;wake(j);if(k)warm(j);
      if(!t){if(k){K[j]=Math.max(K[j],k*q);if(R()<.3*q)put(j,FIRE,Math.max(1400,k*q));}e-=1;continue;}
      if(t===VIB){L[j]=Math.min(L[j]+e*4,3000);break;}
      if(t===FSHD){drainAt(j,.6*e);break;}if(HARD[t]||t===ANTI&&!k)break;
      if(k&&!F[j]&&!EX[t]&&(!IG[t]||VB[t])&&stateOf(t,K[j],j)===2){e-=.9;if(!VB[t]||!wet.has(j))K[j]=Math.max(K[j],Math.min(K[j]+40*q,BL[t]-15));if((S[j]!==stamp||VB[t])&&q>.2)wet.add(j);continue;} // over long before it can boil more than a skin
      e-=F[j]?Math.min(4,1+DN[t]/5):.6;
      if(k){if(EX[t]&&RUNS[t]&&(SEC[t]?L[j]<100&&r>9&&k>2000&&q>.2:K[j]<=EX[t][0]))L[j]=(SEC[t]?100:0)+Math.min(60,2+Math.hypot(x-cx,y-cy)/RUNS[t]|0);if(k>3000||EX[t]||IG[t]||PH[t]===3)K[j]+=k*.3*q;else K[j]=Math.max(K[j],Math.min(K[j]+k*.3*q,airK()+600*q));/* the flame of a chemical blast is over long before it can melt the ground */if(EX[t]||IG[t]&&PH[t]===3)S[j]=stamp;/* a shock alone sets it off a moment later than the detonation running through it */}
      const w=1/Math.sqrt(.4+DN[t]);
      if(F[j]===2){const b=bod.get(B[j]);if(b){if(b.bt!==tick){b.bt=tick;b.bx=b.vx;b.by=b.vy;}const f=q*r*2.7,rx=j%W-b.x,ry=(j/W|0)-b.y;b.vx+=dx*f/b.m;b.vy+=dy*f/b.m;b.om+=(rx*dy-ry*dx)*f/b.I;b.still=0;}if(q>(STR[t][1]>105000?.6:.3)&&R()<(METAL[t]||CD[t]===1?.06:.85)*tough(t))F[j]=0;}else if(R()<tough(t)*1.2)F[j]=0;
      if(k&&SOFT[t]&&(IG[t]||t===I.GOO||t===I.TIB)&&R()<.4*q){put(j,FIRE,1500);continue;} // what cannot burn is thrown, not turned to flame
      if(!F[j]&&q>.12&&S[j]!==stamp&&R()<.3*q*Math.max(1,r/13)/* one big blast clears as much as many small ones */&&PH[t]!==3&&stateOf(t,K[j],j)!==3){dust.push(j);S[j]=stamp;continue;}
      VX[j]+=dx*(1+q*7)*w;VY[j]+=dy*(1+q*7)*w;
    }}
  if(wet.size)joinIn(splashes,wet,cx,cy,r);if(dust.length)joinIn(thrown,dust,cx,cy,r);
  if(k)for(let q=0;q<Math.min(30,r*2);q++)shoot(cx,cy,3,2+R()*2);
}
// energy in MJ per kg. The first three set the strength of the blast: what counts is the energy packed into each cell, so energy times density
const MJ=[];{const e=(k,v,w)=>{MJ[I[k]]=[v,w];};e('GUN',3,'x');e('TNT',4.2,'x');e('NITRO',6.4,'x');e('FUEL',5,'b');e('THERM',4,'b');e('H',120,'b');e('CH4',50,'b');e('OIL',43,'b');e('TAR',40,'b');e('WOOD',16,'b');e('STAR',17,'b');e('PLANT',4,'b');e('C',33,'b');e('S',9.3,'b');e('Mg',25,'b');e('Al',31,'b');e('Li',43,'b');e('P',25,'b');e('B',58,'b');e('Be',66,'b');e('H2S',15,'b');e('NH3',19,'b');e('U',8.2e7,'f');e('Pu',8.3e7,'f');e('Th',8.1e7,'f');e('ANTI',1.8e11,'a');
  for(const k of ['TNT','NITRO','GUN'])EX[I[k]][1]=13*Math.sqrt(MJ[I[k]][0]*DN[I[k]]/(4.2*DN[I.TNT]))*(k==='GUN'?.36:1);} // gunpowder burns instead of detonating, so its push is much softer
const fuelNear=(x,y,r)=>{for(let b=Math.max(0,y-r|0);b<Math.min(Hh,y+r);b+=2)for(let a=Math.max(0,x-r|0);a<Math.min(W,x+r);a+=2)if(FIS[T[b*W+a]])return true;return false;}; // charges around bomb fuel are shaped to push inward, so there they stay separate
const over=new Map(); // what goes off in one tick beyond the first few blasts is added up, patch by patch, into bigger ones: a ring of charges still pushes inward
const lit=new Map(); // explosive energy set free this tick, patch by patch
// A charge shut in by walls has one way out: it throws whatever can move. The energy becomes speed, half m v squared, so more powder or a lighter shot flies higher.
const GUNK=16600; // 1 MJ per kg is 55,400 in the units used here (17 cm and 1/25 s); a gun turns some 30% of it into speed, the rest leaves as heat and hot gas
function launchShots(){
  for(const [q,one] of lit){const [e,ex,ey,es]=one,x=ex/e,y=ey/e,far=40+Math.sqrt(e/7)*6;let held=0;const hit=new Map(),N=72;
    for(let a=0;a<N;a++){const g=(a+.5)/N*6.283,dx=Math.cos(g),dy=Math.sin(g);for(let d=1;d<far;d++){const X=x+dx*d|0,Y=y+dy*d|0;if(X<0||Y<0||X>=W||Y>=Hh){if(Y>=Hh)held++;break;}const j=Y*W+X,t=T[j];if(!t||EX[t]||PH[t]===3)continue;if(F[j]===1){held++;break;}if(F[j]===2){const b=bod.get(B[j]);if(!b){held++;break;}/* a thin wall close by bursts: its strength times its thickness against the pressure at that distance */let n=1;while(n<30){const p=(Y+dy*n|0)*W+(X+dx*n|0);if(p<0||p>=NC||F[p]!==2||B[p]!==B[j])break;n++;}const w=Math.min(1,strength(t,K[j],1)/MPA*n*3.14*d/(250*es));let o=hit.get(b);if(!o)hit.set(b,o=[0,0,0,0]);o[0]+=dx;o[1]+=dy;o[2]++;o[3]+=w;break;}}}
    /* a shot takes the push from one side and holds the gas in by its weight; what stands all round the charge is pushed apart instead, and holds only as well as its walls do */for(const [b,v] of hit){/* and a frame lets the gas through */v[4]=Math.min(1,Math.hypot(v[0],v[1])/v[2]/.85)**3*Math.min(1,b.live/(b.w*b.h)/.5)**4;held+=v[2]*v[4]+v[3]*(1-v[4]);}
    const c=held/N,part=c>.5?Math.pow((c-.5)*2,1.5):0;if(!hit.size)continue;
    for(const [b,v] of hit)if(b.bt===tick){const u=b.vx-b.bx,w=b.vy-b.by,k=Math.hypot(u,w),top=Math.sqrt(2*95*e*Math.min(1,Math.hypot(v[0],v[1])/N)/b.m);if(k>top){b.vx=b.bx+u*top/k;b.vy=b.by+w*top/k;b.om*=top/k;}} // no blast gives a piece more energy than the share of it that comes its way
    if(!part)continue;let sum=0;for(const v of hit.values())sum+=Math.hypot(v[0],v[1]);if(sum<1)continue;
    for(const [b,v] of hit){if(part>.03&&b.bt===tick){b.vx=b.bx;b.vy=b.by;b.bt=-1;} // shut in, the trapped energy is the whole push
      const m=Math.hypot(v[0],v[1]);if(m<.5)continue;const ux=v[0]/m,uy=v[1]/m,u=b.vx*ux+b.vy*uy,n=Math.min(VTOP,Math.sqrt(Math.max(0,u)**2+2*(95+(GUNK-95)*v[4]*part)*e*part*(m/sum)/b.m));if(n>u){b.vx+=(n-u)*ux;b.vy+=(n-u)*uy;}b.still=0;b.nap=false;if(part>.03)b.shut=tick;}
    if(part>.03)one[4]=1; // a gun, not a bomb: see mpBlast
    if(part>.03)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)over.delete(q+a*4096+b); // spent on the shot
  }const l=[...lit.values()];lit.clear();mpBlast(l);}
// how many grains a detonation runs through in one step. Real speeds: TNT 6,900 m/s, nitroglycerin 7,700, detonating cord 7,000; one grain per step stands for some 120 m/s
const RUNS=[];RUNS[I.TNT]=60;RUNS[I.NITRO]=66;RUNS[I.DCORD]=54;RUNS[I.GUN]=5;
function detonate(i,t){const v=RUNS[t]||40,x=i%W,y=i/W|0,run=[i],seen=new Set(run);S[i]=stamp;K[i]=EX[t][0]+1;
  for(let n=0;n<run.length&&n<20000;n++){const c=run[n],a=c%W,b=c/W|0;for(let d=0;d<49;d++){const p=a+d%7-3,q=b+(d/7|0)-3;/* it leaps small gaps, as splashes and loose grains leave some */if(p<0||q<0||p>=W||q>=Hh)continue;const j=q*W+p;if(T[j]!==t||seen.has(j))continue;seen.add(j);L[j]=SEC[t]?100:0;K[j]=Math.max(K[j],EX[t][0]+200);S[j]=stamp;wake(j);if((p-x)**2+(q-y)**2<=v*v)run.push(j);}}
  if(WILD[t]){wild(run,t);return;}for(const c of run)if(T[c]===t)blow(c,t);}
function blow(i,t){const r=EX[t][1];if(MJ[t]){const e=MJ[t][0]*DN[t],es=e*(RUNS[t]<20?.2:1)/* what burns instead of detonating lets much of its gas out while it burns, so the walls feel less */,x=i%W,y=i/W|0,q=(y>>5)*4096+(x>>5),o=lit.get(q);if(o){o[0]+=e;o[1]+=e*x;o[2]+=e*y;o[3]+=es;}else lit.set(q,[e,e*x,e*y,es]);} if(t===id('RED')){for(let b=-3;b<4;b++)for(let a=-3;a<4;a++){const X=i%W+a,Y=(i/W|0)+b;if(a*a+b*b<11&&X>=0&&Y>=0&&X<W&&Y<Hh&&T[Y*W+X]!==WALL)put(Y*W+X,HOLE,293);}rings.push({x:i%W,y:i/W|0,r:16,l:1,cold:1});return;}
  put(i,FIRE,2600); boom(i,r,t===id('NAQ')?6000:3000);}
function react(i,n,r,due){
  if(!due&&R()>r.p*LZ||r.min&&Math.max(K[i],K[n])<r.min||r.when&&!r.when(i,n))return false;
  const k=Math.min(6000,r.dk?Math.max(K[i],K[n])+r.dk:Math.max(K[i],K[n])),was=T[i],was2=T[n],pa=A[i],pb=A[n];
  if(r.eq){const o=r.eq(i,n);if(o===null)return false;if(o){if(!carryOut(i,n,o,k))return false;
      if(r.flame){const j=emptyNb(i%W,i/W|0);if(j>=0){put(j,FIRE,k);A[j]=FC[was]?was:was2;}}if(r.boom&&R()<.25)boom(i,r.boom,1400);return T[i]!==was;}}
  if(r.a!==undefined)put(i,r.a,r.dk?k:K[i]); if(r.b!==undefined)put(n,r.b,r.dk?k:K[n]); if(r.dk>0){K[i]=K[n]=k;}
  if(r.ap)A[i]=r.ap;if(r.bp)A[n]=r.bp;if(r.al)L[i]=r.al;if(r.bl)L[n]=r.bl;if(r.keep)A[r.a===0?n:i]=r.a===0?pa:pb;
  if(r.a===FIRE)A[i]=FC[was2]?was2:was; if(r.b===FIRE)A[n]=FC[was]?was:was2;
  if(r.fn)r.fn(i,n);
  if(r.boom&&R()<.25)boom(i,r.boom,1400);
  return T[i]!==was;
}
function fission(i,x,y){if(going)return;fissions++;if(tick>=lumpOff&&TAKE[T[i]]){const r=runaway(i);if(r.made>0){going=r;return;}lumpOff=tick+3;}const k=Math.min(12000,K[i]+1500);put(i,ASHES[R()*7|0],k);
  for(let q=2+(R()<.5?1:0);q--;)shoot(x,y,0);if(R()<.3)shoot(x,y,1);}

/* special behaviour: return true when the cell should not move or react further */
const spec=(k,f)=>SP[I[k]]=f;
spec('FIRE',(i,x,y)=>{if(L[i]>2&&DOUS[A[i]]===1&&R()<.2&&steam8(x,y)<=0)L[i]=2;/* smothered */if(--L[i]<=0){const a=A[i];if((a===I.WOOD||a===I.TAR||a===I.OIL||a===I.PLANT||a===I.C||a===I.S||a===I.FUEL)&&R()<.4&&AIRM){put(i,I.SMOK,Math.min(K[i],650));L[i]=120+R()*260;}else T[i]=0;return true;}
  {const a=x+(R()*7|0)-3,b=y+(R()*7|0)-3;if(a>=0&&b>=0&&a<W&&b<Hh){const j=b*W+a,t=T[j];if(IG[t]&&!METAL[t]&&K[j]<IG[t]&&K[i]>IG[t]&&stateOf(t,K[j],j)===3&&!T[(y+b>>1)*W+(x+a>>1)]){const w=Math.max(1,Math.round(Math.hypot(a-x,b-y)/front(t===FVAP?A[j]:t,j,.6,0)));if(!L[j]||L[j]>w)L[j]=w;wake(j);}}} // the heat around a flame lights gas a little way off
  const n=nb(x,y);if(n>=0&&T[n]&&T[n]!==FIRE){if(CO[T[n]]>0&&K[n]<K[i]){K[n]=gain(T[n],K[n],(K[i]-K[n])*.12*Math.min(2.4,1.6*capAt(T[n],K[n],CI[n])),CI[n]);if(DOUS[T[n]]===2&&L[i]>1)L[i]=1;/* a flame that gives its heat to water goes out */}const u=T[n]>NZ&&FC[A[n]]?A[n]:T[n];if(FC[u])A[i]=u;}});
// fresh gas spreads through the space around it at once: faster than anything else moves
function gasOut(n,p){const c=CI[n],a=c%PW,b=c/PW|0,l=[c];for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const x=a+u,y=b+v,d=y*PW+x;if((u||v)&&x>=0&&y>=0&&x<PW&&y<PH2&&!BLK[d]&&(!u||!v||!BLK[b*PW+x]||!BLK[y*PW+a]))l.push(d);}for(const d of l)AP[d]=Math.min(240,AP[d]+p/l.length);}
spec('FUEL',(i,x,y)=>{if(K[i]>600&&R()<.16){for(let d=0;d<4;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const n=b*W+a;if(T[n]&&T[n]!==FIRE)continue;put(i,FIRE,2400);A[i]=I.FUEL;gasOut(n,26);for(let e=0;e<8;e++){const p=x+DX[e],q=y+DY[e];if(p>=0&&q>=0&&p<W&&q<Hh&&T[q*W+p]===I.FUEL&&R()<.7)K[q*W+p]=900;}return true;}}return true;});
spec('Po',(i,x,y)=>{if(K[i]>700&&L[i]<3){for(let q=0;q<4;q++){const n=nb(x,y);if(n>=0&&T[n]===I.Be){L[i]++;for(let z=0;z<18;z++)shoot(x,y,0);break;}}}});
// one cell of water dampens several grains of sand, as it only fills the gaps between them
// fuses. A lit slow fuse counts down and hands over to the grains it touches; the fast one runs along itself many grains at a time
const FUSE=I.FUSE,DCORD=I.DCORD,FT=6;
const lightCord=j=>{if((T[j]===FUSE||T[j]===DCORD)&&!L[j]){L[j]=T[j]===FUSE?FT:1;S[j]=stamp;wake(j);}};
const setOff=(x,y,hot,on)=>{for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const j=b*W+a,u=T[j];if(!u)continue;
  if(u===FUSE||u===DCORD){if(!L[j]){if(on&&u===DCORD)on(j);else lightCord(j);}}else if(EX[u]){K[j]=Math.max(K[j],EX[u][0]+200);wake(j);}else if(u===I.FUEL){K[j]=Math.max(K[j],900);wake(j);}else if(IG[u]&&!METAL[u]){K[j]=Math.max(K[j],IG[u]+hot);wake(j);warm(j);}}};
spec('FUSE',(i,x,y)=>{if(!L[i]){if(K[i]>480)lightCord(i);else{const n=nb(x,y);if(n>=0&&T[n]===FIRE&&K[n]>700)lightCord(i);}return;} // a flame that touches it is enough
  if(L[i]===FT-1&&R()<.5)shoot(x,y,3,.9);if(--L[i]>0)return true;setOff(x,y,300);put(i,R()<.12&&AIRM?I.SMOK:0,430);if(T[i])L[i]=60+R()*80;return true;});
// the front of a fast fuse, where it got to in one step. If a charge beside it blows that bit away before its turn comes, the shock is in the cord already and runs on in what is left of it
const cordAt=new Set();
function cordOn(){for(const i of [...cordAt]){if(i<NC&&T[i]===DCORD&&L[i])continue;cordAt.delete(i);if(i>=NC)continue;const x=i%W,y=i/W|0;let best=-1,bd=2000;for(let b=-30;b<=30;b++)for(let a=-30;a<=30;a++){const X=x+a,Y=y+b,d=a*a+b*b;if(d<901&&X>=0&&Y>=0&&X<W&&Y<Hh&&T[Y*W+X]===DCORD){const v=d+(F[Y*W+X]?0:1000);/* a scrap in the air leads nowhere */if(v>=bd)continue;bd=v;best=Y*W+X;}}if(best>=0&&!L[best]){lightCord(best);cordAt.add(best);}}}
spec('DCORD',(i,x,y)=>{if(!L[i]){if(K[i]>480)lightCord(i);return;}
  const run=[i],on=j=>{L[j]=1;run.push(j);};let n=0;while(n<run.length&&n<4000&&(run[n]%W-x)**2+((run[n]/W|0)-y)**2<=RUNS[DCORD]**2){const c=run[n++],a=c%W,b=c/W|0;cordAt.delete(c);setOff(a,b,900,on);put(c,FIRE,2400);L[c]=3+R()*5;if(AIRM)AP[CI[c]]=Math.min(60,AP[CI[c]]+3);if(R()<.15)shoot(a,b,3,2);}
  for(;n<run.length;n++){cordAt.add(run[n]);S[run[n]]=stamp;wake(run[n]);}heard('boom',x,y,2,false);return true;});
spec('SAND',(i,x,y,s)=>{if(s===2){T[i]=I.GLASS;L[i]=0;return;}if(K[i]>380){if(L[i]>0&&R()<.1){L[i]=Math.max(0,L[i]-1);const n=emptyNb(x,y);if(n>=0&&R()<1/6)put(n,I.VAPR,K[i]);}return;}
  const n=nb(x,y);if(n<0)return;const u=T[n];if(u===WATER){if(L[i]<=1&&R()<.05*LZ&&stateOf(WATER,K[n],n)===2){put(n,0,K[n]);L[i]+=6;}}
  else if(u===I.SAND){if(L[i]>L[n]+1&&R()<.3*LZ){L[i]--;L[n]++;}}else if(!u&&L[i]>0&&R()<.0004*LZ){L[i]--;if(R()<1/6)put(n,I.VAPR,K[i]);}
  if(F[i]&&L[i]>=2&&R()<.02*LZ)F[i]=0;});
spec('BATT',(i,x,y)=>{if((tick+x)%10===0)for(let d=0;d<4;d++){const a=x+DX[d],b=y+DY[d];if(a>=0&&b>=0&&a<W&&b<Hh){const n=b*W+a;if(CD[T[n]]&&!C[n]&&(!FED[T[n]]||feed(i,n)))C[n]=4;}}return true;});
spec('ENER',(i,x,y)=>{if(tick%8===0){const n=nb(x,y);if(n>=0&&CD[T[n]]&&!C[n]){C[n]=4;if(--L[i]<=0)put(i,I.GLASS);}}});
spec('ANTI',(i,x,y)=>{for(let q=0;q<3;q++){const n=nb(x,y);if(n<0)continue;const t=T[n];if(!t||t===ANTI||t===WALL||t===DARK||t===FIRE||t===HOLE)continue;
  if(t===DILI){if(R()<.04){T[i]=0;C[n]=4;shoot(x,y,3);}return false;}
  put(i,FIRE,9000);put(n,FIRE,9000);boom(i,9,7000);for(let g=5;g--;)shoot(x,y,1,2.4);return true;}});
spec('VIB',(i,x,y)=>{const over=K[i]-airK();if(over>5&&L[i]<3000){L[i]+=over*.02;K[i]=airK();}const n=nb(x,y);if(n>=0){if(T[n]===VIB){const d=(L[i]-L[n])*.4;L[i]-=d;L[n]+=d;}else if(T[n]&&K[n]>400&&L[i]<3000){const q=(K[n]-400)*.05;K[n]-=q;L[i]+=q*.1;}}});
spec('KRYP',(i,x,y)=>{if(R()<.0015)shoot(x,y,2,1.8);});
spec('CARB',(i,x,y)=>{const n=nb(x,y);if(n>=0){const t=T[n];if(t&&t!==I.CARB&&!HARD[t]&&t!==ANTI&&t!==DARK){K[n]=Math.min(K[n],90,ML[t]*.9);F[n]=1;if(R()<.35){T[i]=0;return true;}}}});
spec('TIB',(i,x,y)=>{F[i]=1;const n=nb(x,y);if(n>=0&&T[n]){const t=T[n];if(R()<.012&&(METAL[t]||t===I.SAND||t===I.STONE||t===I.PLANT||t===I.WOOD||t===I.Si)){put(n,I.TIB);F[n]=1;}}else if(n>=0&&R()<.00015){put(n,I.TIB);F[n]=1;}if(K[i]>1500)put(i,I.ASH);});
spec('GOO',(i,x,y)=>{if(K[i]>650||C[i]){put(i,I.ASH);return true;}const n=nb(x,y);if(n>=0){const t=T[n];if(t&&t!==I.GOO&&t!==I.ASH&&!HARD[t]&&t!==ANTI&&t!==FIRE&&t!==DARK&&t!==I.STRA&&R()<.05)put(n,I.GOO);}});
spec('PROTO',(i,x,y)=>{if(K[i]>2500){put(i,I.ASH);return true;}const n=nb(x,y);if(n>=0){const t=T[n];if((RD[t]>0&&R()<.08)||((t===I.PLANT||t===I.WOOD)&&R()<.03)){put(n,I.PROTO);F[n]=1;}}});
spec('STRA',(i,x,y)=>{const n=nb(x,y);if(n>=0){const t=T[n];if(t&&t!==I.STRA&&t!==WALL&&t!==VIB&&t!==HOLE&&t!==I.WHITE&&t!==ANTI&&t!==DARK&&R()<.04){put(n,I.STRA);K[n]+=40;}}});
// cast rays outward and drag the first thing each one meets towards (x,y)
const pull=(x,y,rad,rays,grip,eat)=>{for(let q=0;q<rays;q++){const a=R()*6.283,dx=Math.cos(a),dy=Math.sin(a);
  for(let d=1;d<rad;d++){const sx=Math.round(x+dx*d),sy=Math.round(y+dy*d);if(sx<0||sy<0||sx>=W||sy>=Hh)break;const j=sy*W+sx,t=T[j];if(!t||t===DARK||t===HOLE)continue;
    if(t===WALL||t===I.WHITE||t===I.ADAM&&F[j])break;
    if(F[j]){if(d<rad*.5&&R()<.25)F[j]=0;break;}
    if(d<=eat){T[j]=0;C[j]=0;F[j]=0;L[y*W+x]=Math.min(27000,L[y*W+x]+1.5);break;}
    const e=Math.max(1,d-Math.max(2,Math.ceil(d*grip))),m=Math.round(y+dy*e)*W+Math.round(x+dx*e);if(!T[m])swap(j,m);break;}}};
// a hole's mass sets its horizon; it swallows whatever is inside, grows on what it eats and slowly evaporates
/* Black and white holes behave as in The Powder Toy. Every cell of a black hole has a pull of its own, so a bigger one pulls harder. What moves into it is gone, and half of its heat stays behind. It never dies. A white hole pushes just as hard, and the only thing it swallows is anti-air. */
const swallow=(i,x,y,only)=>{wake(i);for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const n=b*W+a,t=T[n];if(!t||F[n]===1||FIX[t]||t===HOLE||t===WALL||only&&t!==only)continue;
    K[i]=only?Math.max(0,K[i]-Math.max(0,15000-K[n])/2):Math.min(KTOP,K[i]+K[n]/2);T[n]=0;F[n]=0;C[n]=0;L[n]=0;A[n]=0;K[n]=airK();VX[n]=VY[n]=0;wake(n);}holeCells.push(i);return true;};
let holeCells=[],holeKey=-1,holeGone=[];
spec('HOLE',(i,x,y)=>swallow(i,x,y,0));spec('WHITE',(i,x,y)=>swallow(i,x,y,I.ANAR));
// for the picture and for light passing by: the cells that hang together are one hole, a long one is a row of round ones
function holesOn(){const l=holeCells;holeCells=[];if(!l.length){holeKey=-1;holeGone=[];return;}let key=l.length;for(const i of l)key=(key*31+i*(T[i]===HOLE?1:3))%2147483647;if(key!==holeKey){holeKey=key;holeGone=[];const all=new Set(l);for(const g of l){if(!all.has(g))continue;all.delete(g);const t=T[g],m=[g];let x0=W,x1=0,y0=Hh,y1=0;for(let q=0;q<m.length;q++){const x=m[q]%W,y=m[q]/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d],j=b*W+a;if(a>=0&&b>=0&&a<W&&b<Hh&&all.has(j)&&T[j]===t){all.delete(j);m.push(j);}}}
      const w=x1-x0+1,h=y1-y0+1,put1=c=>{let x=0,y=0;for(const j of c){x+=j%W;y+=j/W|0;}holeGone.push({x:x/c.length,y:y/c.length,h:Math.max(1,Math.sqrt(c.length/Math.PI)),w:t===HOLE?0:1});};
      if(Math.max(w,h)<Math.min(w,h)*1.6&&m.length>w*h*.6)put1(m);else{const z=Math.max(3,Math.min(24,Math.min(w,h,2*m.length/Math.max(w,h)))),part=new Map();for(const j of m){const k=((j%W-x0)/z|0)*4096+(((j/W|0)-y0)/z|0),o=part.get(k);if(o)o.push(j);else part.set(k,[j]);}for(const c of part.values())put1(c);}}}
  for(const h of holeGone)holeList.push(h);
  if(pullOn)for(const p of folk){if(p.dead)continue;fieldAt(Math.max(0,Math.min(W-1,p.x|0)),Math.max(0,Math.min(Hh-1,(p.y|0)-4)));const g=Math.hypot(fldX,fldY);if(g>.12)goLimp(p,fldX*2,fldY*2);for(const h of holeList)if(!h.w&&Math.hypot(p.x-h.x,p.y-4-h.y)<h.h+5)hurt(p,40,'a black hole');}}
spec('DARK',(i,x,y)=>{pull(x,y,18,2,.1,0);if(R()<.4){const n=nb(x,y);if(n>=0&&!FIX[T[n]])swap(i,n);}return true;});

function canEnter(j,den,s){ // may something of this density sink into cell j?
  const t=T[j]; if(!t)return den>density(0,K[j],3);
  if(F[j])return false; const u=stateOf(t,K[j],j); if(u===1&&(s===1||R()>.3))return false;
  return density(t,K[j],u)<den*.98&&(u===3||R()<.55);
}
//MOVE
//SOFT
//MELEE
//GEL
//EXPAND
//WILD
//WEATHER
//WIRES
//REACTOR
//CLONE
//LASER
//SITE
//NEWT
//PULL
//DAILY
//ELECTRO
//WARMTH
//COLLIDE
//FUN
//STUFF
//STRANGE
//ACID
//PEOPLE
//ANIMALS
//GRAVITY
//STORM
//HEROES
//ULT
//FISSION
//BURST
//NUKE
//RIPPLE
//TIME
//FLUID
//WATER
//FLOW
//PARTICLES
// materials with a life of their own keep their square awake; these only act when something else changes
WETT[0]=0;for(const m of M)if(m&&m.phase===3)WETT[m.id]=0;
const BUSY=new Uint8Array(N);for(const m of M)if(m)BUSY[m.id]=SP[m.id]&&!['H2O','SOIL','WOOD','PLANT','VIB','GOO','CARB'].includes(m.key)||RD[m.id]>0||HOTK[m.key]||m.id===98||m.id===FIRE?1:0;
// share of gas in air between which a mixture catches as a whole: [least, most, strongest, most in pure oxygen]. Outside that a gas only burns where it meets the air
const LIM=[];{const v=(k,...a)=>{LIM[I[k]]=a;};v('H',.04,.75,.3,.95);v('DEUT',.05,.75,.3,.95);v('TRIT',.05,.75,.3,.95);v('CH4',.05,.15,.095,.61);v('H2S',.04,.44,.12,.88);v('NH3',.15,.28,.22,.79);v('OIL',.012,.075,.03,.5);v('WAX',.007,.06,.02,.4);}const LIM0=[.03,.4,.12,.8];
/* how fast a flame eats into a mixture of the gas with air when nothing stirs it (metres a second, at the best mixture). One pixel is about 17 centimetres and one step about 1/25 second,
   and the burnt gas swells about sevenfold and pushes the flame ahead of it, so a metre a second here is 1.64 pixels a step. Moving air wrinkles the flame and speeds it up, which is how a fire in a pipe turns into an explosion */
const SLM=new Float32Array(N).fill(.4);for(const q of 'H:2.9 CH4:.37 H2S:.41 NH3:.07 OIL:.35'.split(' ')){const [k,v]=q.split(':');SLM[I[k]]=+v;}
const stirred=c=>SWRL[c]*1.5+(flowing?abs(FXN[c])+abs(FYN[c]):0);
const front=(t,i,s,o)=>SLM[t]*1.64*s*(1+8*o)+.35*stirred(CI[i]);
/* vapour over a liquid that is not boiling. VB: the boiling point that counts for it (of the lightest part, in a blend); the share of the air it can fill follows from that by the law of Clausius and Clapeyron. FPT: the flash point, where that share just reaches what a flame needs */
let MIXD=.05;const FVAP=I.FVAP,VB=new Float32Array(N),FPT=new Float32Array(N);const fumes=(t,vb)=>{VB[t]=vb;FPT[t]=vb&&LIM[t]?vb/(1-SB[t]*Math.log(LIM[t][0])):0;};fumes(I.OIL,470);fumes(I.WAX,640);IG[FVAP]=600;
const vapOf=(t,k)=>Math.min(1,Math.exp((1-VB[t]/k)/SB[t])/Math.max(.05,atm));
const fumesAt=(x,y)=>{let n=0,e=0;for(let b=Math.max(0,y-4);b<=Math.min(Hh-1,y+4);b++)for(let a=Math.max(0,x-4);a<=Math.min(W-1,x+4);a++){const q=T[b*W+a];if(q===FVAP)n++;else if(!q)e++;}return n/(n+e+1);};
spec('FVAP',(i,x,y)=>{const a=A[i];if(!VB[a]){T[i]=0;return true;}if(L[i]>0||K[i]>IG[a])return false;
  if(R()<.04){const f=fumesAt(x,y),j=nb(x,y);if(j>=0&&T[j]&&PH[T[j]]!==3&&T[j]!==FVAP&&f>vapOf(a,K[j])*1.4+.03&&stateOf(T[j],K[j],j)!==3){put(i,a,K[i]);return true;}}
  if(!blowy(CI[i])&&!wind&&R()<.9){const n=nb(x,y);if(n>=0&&!T[n])swap(i,n);return true;}});
// a grain of burnt liquid fuel: flame, or one of the gases the flame leaves. One grain in, one out: the real gases take up far more room, and a pool would bury itself in them
const spent=(i,t,k)=>{const l=UB[t],q=l&&R()<.4?l[R()*l.length|0]:0;put(i,q?q[0]:FIRE,Math.min(k,2250));if(!q)A[i]=t;};
function gasFire(i,x,y,t0,k,u){const t=t0===FVAP?A[i]:t0; // a gas cell hot enough to burn
  let fuel=0,air=0,oxy=0;const near=[],near8=[];for(let b=Math.max(0,y-4);b<=Math.min(Hh-1,y+4);b++)for(let a=Math.max(0,x-4);a<=Math.min(W-1,x+4);a++){const j=b*W+a,q=T[j];if(q===t0&&(t0===FVAP||stateOf(t0,K[j],j)===3)){fuel++;near.push(j);}else if(q===0||q===FIRE)air++;else if(q===O){oxy++;near8.push(j);}}
  if(!airAt(i))air=0;if(!air&&!oxy)return false;
  const [lo,hi,top,hiO]=LIM[t]||LIM0,f=fuel/(fuel+air+oxy),o=oxy/(air+oxy),most=hi+(hiO-hi)*o,best=top+(Math.min(hiO,top*3)-top)*o;
  const hk=Math.min(VB[t]?2250+900*o:4600,Math.max(k,900)+HT[t]*(1+.2*o)),out=()=>{const b=!VB[t]&&burnt(t);if(VB[t])spent(i,t,hk*.9);else if(b){const j=near8.length&&R()<=o?near8[R()*near8.length|0]:-1;carryOut(i,j,j<0?both(b,{air:1}):b,hk*.9);}else if(PR[t]){put(i,PR[t],hk*.9);if(PR[t]===I.ASH)A[i]=t;}else{put(i,FIRE,hk*.9);A[i]=t;}};
  if(t0===FVAP&&fuel<3){if(FPT[t]<airK()){spent(i,t,hk*.9);return true;}/* of a fuel too cold to give off enough, a wisp is no flame of its own: it only warms the air it is in */const q=UB[t]&&UB[t][0];put(i,q?q[0]:FIRE,k+(hk-k)/9);if(!q)A[i]=t;return true;} // a stray wisp: nothing near enough for the flame to run on
  if(f>=lo&&f<=most){ // well mixed: the flame races through and the hot gas pushes outward
    const s=Math.max(.15,f<best?(f-lo)/(best-lo):(most-f)/(most-best));const v=front(t,i,s,o);for(const j of near)if(j!==i&&K[j]<IG[t]+150){const w=Math.max(1,Math.round(Math.hypot(j%W-x,(j/W|0)-y)/v+R()-.5));if(!L[j]||L[j]>w){L[j]=w;S[j]=stamp;wake(j);}} // the flame gets to each of them in its own time
    const c=CI[i],pool=VB[t]&&t0!==FVAP;/* fuel boiling off a pool mixes with air only as it burns, so it pushes gently */AP[c]=Math.min(260,AP[c]+(pool?.4:(4+22*s)*(1+o)));if(!pool&&(t0!==FVAP||fuel>9)&&R()<(.1+.25*s)*Math.min(1,v/3))boom(i,2.5+5*s*(1+.5*o),1900);const n=emptyNb(x,y);if(n>=0){put(n,FIRE,hk);A[n]=t;}out();return true;}
  /* too rich to burn as a whole, but where it meets the air there is always a layer that is just right, and the flame runs along that */if(R()<.3*LZ&&near.length){const j=near[R()*near.length|0];if(j!==i&&K[j]<IG[t]+150&&!L[j]&&emptyNb(j%W,j/W|0)>=0){L[j]=Math.max(1,Math.round(Math.hypot(j%W-x,(j/W|0)-y)/front(t,i,.5,o)));S[j]=stamp;wake(j);}}
  if((u===0||u===FIRE||u===O)&&R()<(u===O?.3:.06)*LZ){const n=u===FIRE?-1:nb(x,y);out();if(n>=0&&(!T[n]||T[n]===O)){put(n,FIRE,hk);A[n]=t;}return true;} // too rich or too thin: a quiet flame along the edge
  return false;}
const go=(i,x,y,t,k,s)=>{if(rust)RS.mv(i,x,y,t,k,s);else move(i,x,y,t,k,s);};
function update(i,x,y){
  let t=T[i],k=K[i],s=stateOf(t,k,i);if(BUSY[t])AW[CT[CI[i]]]=30;if(s===2){LQ[CT[CI[i]]]=1;MELT[i]=1;}else if(MELT[i]){if(s===3||F[i])MELT[i]=0;else if(k<ML[t]*(t===WATER?.997:.9))setting.push(i);}
  if(s!==1&&!FIX[t])F[i]=0;
  else if(F[i]&&AIRM&&!FIX[t]&&!HARD[t]&&R()<.2&&(peak>.6&&burst(x,y)>holdOf(t)*.3&&R()<slam(i,x,y,t)||regions&&strain(x,y)>WALLS[t]/70)){F[i]=0;VX[i]=(R()-.5)*4;VY[i]=(R()-.5)*4;heard(t===I.GLASS?'shatter':'snap',x,y,2,t===I.GLASS?0:t);}
  if(L[i]>0&&NOBLE[t])L[i]--;
  if(s===3&&k>9200&&t!==FIRE&&t!==PLAS&&M[t].tab!=='sf'){T[i]=PLAS;L[i]=A[i];A[i]=t===VAPR||t===CLOUD||t===SMOK?0:t;F[i]=0;return;}
  if(t===I.C&&k>1470&&PT[CI[i]]>500&&R()<.01){T[i]=I.DIAM;return;}
  const sp=SP[t]; if(sp&&(sp(i,x,y,s)||T[i]!==t))return;
  if(RD[t]&&R()<RD[t]){const z=decayTo(t);if(t>=84&&R()<.12){const n=emptyNb(x,y);if(n>=0)put(n,2,k+50);}
    put(i,z,Math.min(6000,k+(t>=104?160:60)));shoot(x,y,3,1);if(t>=96&&R()<.25)shoot(x,y,0);if(t>=104&&R()<.12)fission(i,x,y);return;}
  if(HOTK[M[t].key]&&R()<.05&&k<1400)K[i]+=HOTK[M[t].key];
  if(t===98&&R()<.0012)shoot(x,y,0);
  if(EX[t]&&(SEC[t]?L[i]>=100:k>EX[t][0])){if(RUNS[t]&&L[i]>(SEC[t]?100:0)){L[i]--;wake(i);return;}detonate(i,t);return;}
  if(CHARS[t]&&k>1500&&R()<.02*((k/1500)**6-1)){const q=R();F[i]=0;put(i,q<.14?I.C:q<.53?WATER:SMOK,k);warm(i);wake(i);return;} // wood falls apart in a great heat, with or without air: by weight four tenths of it is carbon, the rest leaves as steam
  if(UD[t]&&k>UD[t][0]&&R()<.04){wake(i);warm(i);if(carryOut(i,-1,UD[t][1],k))return;}
  const n=nb(x,y); if(n<0){go(i,x,y,t,k,s);return;}
  const u=T[n];if(OXI[u]&&IG[t]&&k>IG[t]&&K[n]<UD[u][0]+80){K[n]=UD[u][0]+80;warm(n);wake(n);}
  if(s===3&&L[i]>0&&IG[t]&&!METAL[t]&&t!==FIRE){wake(i);if(--L[i]<=0){L[i]=0;k=K[i]=Math.max(k,IG[t===FVAP?A[i]:t]+200);warm(i);}} // the flame front is on its way
  const gives=s===2&&VB[t]&&(t!==I.OIL||k>300); /* the core only asks for oil above that */if(gives&&y<Hh-1&&T[i+W]===t){const j=i+W,d=k-K[j];if(d>3&&R()<MIXD){k-=d*.5;K[i]=k;K[j]+=d*.5;wake(j);warm(j);}} // a pool warmed on one side turns over: the warm top runs outward and cooler fuel comes up, so it soaks up a lot before it boils
  if(gives&&y&&!T[i-W]&&AIRM&&R()<.08*LZ){const h=vapOf(t,k);if(R()<h&&R()*h>fumesAt(x,y-1)){put(i,FVAP,k);A[i]=t;swap(i,i-W);return;}}
  if(IG[t]&&s===3&&k>(t===FVAP?IG[A[i]]:IG[t])&&!METAL[t]){wake(i);warm(i);if(gasFire(i,x,y,t,k,u))return;}
  else if(IG[t]&&k>IG[t]&&(t!==40||!F[i]||k>1600)){/* zirconium dust flares up at a touch, a solid tube only when white-hot */wake(i);warm(i);const ox=SELF[t]?1:u===O?1.6:(u===0||u===FIRE)&&airAt(i)?.45*(METAL[t]?1:steam8(x,y)):u===I.F||u===I.Cl?1:0;
    if(R()<BR[t]*ox){const hk=Math.min(VB[t]?2250:4600,Math.max(k,900)+HT[t]*(u===O?1.2:1));if(VB[t]&&u!==I.F&&u!==I.Cl){const j=!u?n:emptyNb(x,y);spent(i,t,hk);if(j>=0){put(j,FIRE,hk);A[j]=t;}return;}
      if(t===I.THERM){carryOut(i,-1,[[26],[I.ASH,13]],hk*.9);if(!T[n]){put(n,FIRE,hk);A[n]=t;}return;}
      const mix0=ALO[t]?t:0;if(mix0){T[i]=t=throwOf(t);if(!IG[t]||!METAL[t]){wake(i);return;}}
      if(u===I.F||u===I.Cl){const r=RX[t<<9|u];if(r&&r.eq){const o=r.eq(i,n);if(o)carryOut(i,n,o,hk);return;}}
      const b=burnt(t);if(b){if(!carryOut(i,u===O?n:-1,u===O?b:both(b,{air:1}),hk*.9)){if(mix0&&T[i]===t)T[i]=mix0;return;}const j=!T[n]?n:emptyNb(x,y);if(j>=0){put(j,FIRE,hk);A[j]=t;}return;}
      if(u===0||u===O){put(n,FIRE,hk);A[n]=t;}
      if(PR[t]){put(i,PR[t],hk*.9);if(PR[t]===I.ASH)A[i]=t;}else{put(i,FIRE,hk*.9);A[i]=t;}return;}}
  if(u){const r=RX[t<<9|u];if(r&&react(i,n,r))return;}
  go(i,x,y,t,K[i],s);
}
function splitUp(i,t){ // electrolysis: water gives twice as much hydrogen as oxygen; salt water gives its halogen, and either hydrogen and lye or the bare metal
  if(t===WATER||t===I.DWAT)return carryOut(i,-1,[[t===WATER?1:DEUT],[8]],K[i]);const m=A[i]||11,x=AN[L[i]>>4]||17;if(x!==17&&x!==35&&x!==53)return carryOut(i,-1,x===7&&EP[m]>-.8?[[m],[I.NITRIC],[8]]:[[1],[8]],K[i]);
  return carryOut(i,-1,EP[m]>-.8?[[m],[x],[I.H2O]]:[[I.LYE,m],[1],[x]],K[i]);}
// water comes apart only at the electrodes, where the current passes between it and a fixed piece of metal or carbon
const poleBy=(i,x,y)=>{for(let d=0;d<4;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const n=b*W+a,t=T[n];if(F[n]&&CD[t]&&t!==WATER&&t!==I.BRINE)return true;}return false;};
function sparks(){
  const q=[],four=new Uint32Array(C.buffer,C.byteOffset,NC>>2),see=i=>{if(C[i]){if(C[i]===4)q.push(i);else C[i]--;}};for(let z=0;z<four.length;z++)if(four[z]){const i=z<<2;see(i);see(i+1);see(i+2);see(i+3);}for(let i=four.length<<2;i<NC;i++)see(i);
  const next=[];
  for(const i of q){const t=T[i];C[i]=3;if(!t)continue;const x=i%W,y=i/W|0;wake(i);tally('hum',x,y,1);
    if(!SUPER[t]&&CO[t]>0&&METAL[t])K[i]+=Math.min(14,20/ECD[t])*(t===74?40:1); // poor conductors heat up. Tungsten is drawn as if it were the hair-thin wire of a light bulb
    if(NOBLE[t])L[i]=16;if(t===MAGN)A[i]=14;else if(t===WIFI)calls.add(A[i]||1);
    if((t===WATER||t===I.BRINE||t===I.DWAT)&&R()<.09&&stateOf(t,K[i],i)===2&&poleBy(i,x,y)){splitUp(i,t);continue;}
    if(t===VIB&&L[i]>40){const e=Math.min(26,4+Math.sqrt(L[i]));L[i]=0;for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a>=0&&b>=0&&a<W&&b<Hh)L[b*W+a]*=T[b*W+a]===VIB?.2:1;}const m=emptyNb(x,y);if(m>=0)boom(m,e,0);}
    if(t===I.EEZO&&grav){for(let z=0;z<60;z++){const a=x+(R()*41|0)-20,b=y+(R()*41|0)-20,j=b*W+a;if(a<0||a>=W||b<1||b>=Hh-1||!T[j]||F[j])continue;VY[j]=Math.max(-3,VY[j]*grav-.5)*grav;}for(const o of bod.values())if(Math.abs(o.x-x)<26&&Math.abs(o.y-y)<26){o.vy-=.006*grav;o.still=0;}}
    if(EX[t]){detonate(i,t);continue;}
    for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const j=b*W+a,u=T[j];if(!u||t===WIRE&&!WP[u]||u===WIRE&&!WP[t]||PART[t]&&t!==TERM&&!CD[u])continue;
      if(u===FUSE||u===DCORD){lightCord(j);continue;}
      if(EX[u]&&u!==I.ENER){K[j]=Math.max(K[j],EX[u][0]+200);continue;}
      if(IG[u]&&!METAL[u]&&u!==I.WOOD&&u!==I.C&&stateOf(u,K[j],j)===3)K[j]=Math.max(K[j],IG[u]+300);
      if(u===I.THERM||u===I.PHLO)K[j]=Math.max(K[j],IG[u]+100);
      if(u===I.GOO)C[j]=4;
      if((u===14||u===32)?K[j]>280&&R()<K[j]/900:CD[u]&&R()<CD[u])if(!C[j]&&(!FED[u]||feed(i,j)))next.push(j);}
  }
  release(next);called(next);for(const j of next)if(!C[j])C[j]=4;
}
let airC=.045;
// see trade() in lib.rs: heat never makes anything hotter than what it came from
let soldK=0,gotK=0;const trade=(t,k,c,u,kj,e,f,own)=>{for(let n=0;n<12;n++){soldK=gain(t,k,-f*own,c);gotK=gain(u,kj,f,e);if(k>kj?soldK>=gotK:soldK<=gotK)return;f*=.5;}soldK=k;gotK=kj;};
// see quench() in lib.rs. DOUS 1: what burns, 2: watery liquids, 4: steam and cloud
const DOUS=new Uint8Array(N),quench=(t,k,c,kj,e)=>DOUS[t]===1?k>400&&kj<k&&e!==.015:kj>400&&k<kj&&c!==.015;
// steam takes the place of the air: where a third of the space around a flame is steam it goes out
const steam8=(x,y)=>{let n=0,w=0;for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const j=b*W+a,t=T[j];if(!t||t===FIRE)n++;else if(DOUS[t]>1){n++;w++;}}return w?Math.max(0,1-3*w/n):1;};
const swapHeat=(i,j,t,u,k,f,qa,qb)=>{const o=K[j],v=k-f/qa,z=o+f/qb;if(v>QLO[i]&&v<QHI[i]&&z>QLO[j]&&z<QHI[j]){K[j]=z;return v;}trade(t,k,CI[i],u,o,CI[j],f,1);K[j]=gotK;return soldK;};
// see repress() in lib.rs: when the pressure moves the boiling point, a grain keeps the heat it has. calmTill: after loading, until the pressure in closed rooms has built up again
let calmTill=0;
function repress(){const calm=tick<calmTill;for(let c=0;c<LP.length;c++){const o=LPO[c],p=LP[c];if(abs(p-o)<.01)continue;LPO[c]=p;if(calm)continue;const a=c%PW,b=c/PW|0;
  for(let y=b*4;y<Math.min(Hh,b*4+4);y++)for(let x=a*4;x<Math.min(W,a*4+4);x++){const i=y*W+x,t=T[i];if(!t||t===I.REFR||PH[t]||!LV[t])continue;const v=LV[t],k=K[i],z=WB[t],q=HCV[t],ql=SB[t]*Math.min(o,p);if((k+z)*(1-(ql>.41?.41:ql))<=BL[t])continue;const bo=boilAt(t,o),bn=boilAt(t,p);if(k<=Math.min(bo,bn)-z||k>=Math.max(bo,bn)+z)continue;let r;
    if(bo-bn>3&&k<=bo-z){const part=q*(k-bn+z)/((q+v)*2*z);r=R()<part?bn+z:bn-z;}
    else{const e=q*k+v*Math.min(2*z,Math.max(0,k-bo+z)),e0=q*(bn-z),e1=e0+(q+v)*2*z;r=e<=e0?e/q:e>=e1?(e-v*2*z)/q:bn-z+(e-e0)/(q+v);}
    K[i]=Math.max(1,Math.min(KTOP,r));wake(i);warm(i);}}}
function heat(){NUM[133]=calmTill;if(rust){tell();RS.heat();return;} // energy flows with conductivity; each cell's temperature moves by energy / heat capacity
  repress();airC=AIRM?.045:0;const AQ=.25;/* outdoor air is always stirred a little; shut in, it insulates, and what it carries by moving is worked out below */const Q=heatCap;
  for(let y=0;y<Hh;y++){const row=(y>>4)*TW,up=y>15&&!(y&15);for(let a=0;a<TW;a++){const t0=row+a,on=HRUN[t0]||a&&HRUN[t0-1]||up&&HRUN[t0-TW];if(!on)continue;const e=Math.min(W,(a<<4)+16)+y*W;for(let i=y*W+(a<<4);i<e;i++){const t=T[i];Q[i]=t?capAt(t,K[i],CI[i]):AQ;between(i);}}}
  for(let y=0;y<Hh;y++){const row=(y>>4)*TW,amb=AMB[y],last=y===Hh-1;for(let a=0;a<TW;a++){const tl0=row+a;if(!HRUN[tl0])continue;let m=0;const x1=Math.min(W,(a<<4)+16);
    for(let x=a<<4,i=y*W+x;x<x1;x++,i++){const t=T[i],c=coAt(t,K[i],CI[i]);let k=K[i];const k0=k,qa=Q[i];
      if(c){if(x<W-1){const j=i+1,d=k-K[j];if(d!==0){const u=T[j],e=coAt(u,K[j],CI[j]);if(e){const qb=Q[j],lim=.35*(qa<qb?qa:qb);let f=(c<e?c:e)*.9;if(c===.015&&e>c||e===.015&&c>e)f=dew(k,K[j],c>e?c:e,CI[i],f);if(DOUS[t]+DOUS[u]===3&&quench(t,k,c,K[j],e))f=.27;if(f>lim)f=lim;f*=d;k=swapHeat(i,j,t,u,k,f,qa,qb);}}}
        if(!last){const j=i+W,d=k-K[j];if(d!==0){const u=T[j],e=coAt(u,K[j],CI[j]);if(e){const qb=Q[j],lim=.35*(qa<qb?qa:qb);let f=(c<e?c:e)*.9;if(c===.015&&e>c||e===.015&&c>e)f=dew(k,K[j],c>e?c:e,CI[i],f);if(DOUS[t]+DOUS[u]===3&&quench(t,k,c,K[j],e))f=.27;if(f>lim)f=lim;f*=d;k=swapHeat(i,j,t,u,k,f,qa,qb);}}}}
      // hot liquid is lighter: it rises and the cooler liquid above it sinks, which carries heat up far faster than it can soak through
      if(t&&!last&&grav&&(x+y+tick)&1&&T[i+W]===t){const j=i+W,d=(K[j]-k)*grav;if(d>.5&&stateOf(t,k,i)===2&&stateOf(t,K[j],j)===2&&runny(t,k)>.5){const v=K[j];K[j]=k;k=v;}}
      if(!t&&!last&&grav&&(x+y+tick)&1&&!T[i+W]&&SHUT[CI[i]]){const j=i+W;if((K[j]-k)*grav>1){const v=K[j];K[j]=k;k=v;}} // so does hot air in a closed space
      if(!t){if(!SHUT[CI[i]])k+=(amb+(flowing?TF[CI[i]]:0)-k)*.06;}/* air shut in by walls can only lose its heat through them */else if(flowing&&PH[t]===3&&t!==FIRE){const h=TF[CI[i]];if(h>2||h<-2)k+=(amb+h-k)*.05;}const g=k-k0;if(g>m)m=g;else if(-g>m)m=-g;
      K[i]=k>KTOP?KTOP:k<1?1:k;}
    if(m>.04)HA[tl0]=10;}}
}
/* Heat also travels as light. Everything hot sends it out in straight lines, with the fourth power of its temperature, and it crosses air, gas and empty space until something takes it in. What the hot grain loses
   the other one gets, to the last bit. Each step one surface grain in two, picked at random, sends out two steps' worth in one direction. Bare metal sends out and takes in less than half of what
   soot or stone does; what it does not take in bounces off. Window glass lets the light of something white-hot through, but stops the warmth of what only glows red. */
const KTOP=1e7;/* only a guard for the arithmetic: what holds heat down is glow, see glowDown */const EMI=new Float32Array(N),SOOTY=new Float32Array(N)/* flames of oil and wax are full of glowing soot and send out far more heat than a clean gas flame */,RADK=3.5e-11,seeThru=j=>T[j]===0||stateOf(T[j],K[j],j)===3;
function emits(){for(const m of M)if(m){const t=m.id;EMI[t]=t===I.HSW?0:t===I.MIRR||t===I.BESK?.02:t===47||t===79?.04:t===13?.08:t===29?.1:t===FIRE?.12:t===PLAS?.05:METAL[t]?.45:.92;DOUS[t]=[WATER,I.BRINE,I.FIZZ,I.DWAT,I.SOPW].includes(t)?2:t===VAPR||t===CLOUD?4:IG[t]&&!METAL[t]&&!EX[t]&&t!==FIRE&&PH[t]!==3?1:0;SOOTY[t]=t===I.OIL?.45:VB[t]&&!/thanol/i.test(m.name||'')||METAL[t]&&IG[t]?.3:0;/* burning metal glows with white-hot oxide */}const d=new Float64Array(MEMO.buffer,MAP.at.RAYD,128);for(let q=0;q<64;q++){const a=(q+.5)/64*6.283185307179586;d[q*2]=Math.cos(a);d[q*2+1]=Math.sin(a);}}
let charSet=false;function radiate(){if(rust){if(!charSet){charSet=true;for(let t=1;t<N;t++)if(SCORCH[t])RS.charred(t);}const n=folk.length||embers.length?bodyMarks(true):0;RS.radiate(RADK,DEUT,TRIT,n);if(n)bodyMarks(false);return;}const crowd=folk.length||embers.length?bodyMarks(true):0;const D=new Float64Array(MEMO.buffer,MAP.at.RAYD,128);
  for(let y=0;y<Hh;y++){const row=(y>>4)*TW;for(let a=0;a<TW;a++){const tl=row+a;if(!HRUN[tl])continue;const x1=Math.min(W,(a<<4)+16);for(let x=a<<4,i=y*W+x;x<x1;x++,i++){const k=K[i];if(k<480)continue;const t=T[i],fierce=k>GLOW0&&t!==PLAS&&(!t||t===FIRE||stateOf(t,k,i)===3);if(!fierce&&(!t||!(EMI[t]>0)))continue;
    let h=Math.imul(i,374761393)+Math.imul(tick,668265263)|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;if(h>>>13&1)continue;if(!fierce&&t!==FIRE&&t!==PLAS&&stateOf(t,k,i)===3)continue;
    /* Any gas hotter than GLOW0 gives off as much light as glowDown takes from it, twice that here as each grain has its turn every other step, spread over as many rays as it takes */
    const lit=fierce||t===PLAS;let give=0,rays=1;if(lit){const qc=t?capAt(t,k,CI[i]):.25;if(fierce){const kn=k/Math.cbrt(1+.072*((k/GLOW0)**3-1));give=(k-kn)*qc;K[i]=kn;HA[tl]=10;}else give=(k-glowDown(k,A[i],glowOff(i,x,y)))*2*qc;if(give<=0)continue;rays=Math.min(80,(give/2000|0)+1);give/=rays;}
    for(let ray=0;ray<rays;ray++){if(ray){h=Math.imul(h^h>>>15,1597334677)+Math.imul(ray,40503)|0;h^=h>>>13;}
    let dx=D[(h&63)*2],dy=D[(h&63)*2+1],px=x+.5,py=y+.5,X=x,Y=y,j=-1,who=0,out=false;if(lit){/* any direction, not only the 64 of the table */const z=((h>>>6&127)/127-.5)*.0982,v=dx;dx-=dy*z;dy+=v*z;}const e=(t===FIRE&&SOOTY[A[i]]||EMI[t])*RADK*2;
    for(let n=0,m=lit&&give>20?1600:200;n<m;n++){px+=dx;py+=dy;const X2=Math.floor(px),Y2=Math.floor(py);if(X2<0||Y2<0||X2>=W||Y2>=Hh){out=true;break;}if(X2===X&&Y2===Y)continue;const q=Y2*W+X2,u=T[q];if(crowd&&(who=BODYM[q])){if(who<255||lit)break;who=0;}/* a grain in the air is too small to matter to anything but the light of a fireball */
      if(u===0||seeThru(q)){if(u===I.SMOK){h=Math.imul(h^h>>>15,1597334677);if((h>>>8&255)<10){j=q;break;}}X=X2;Y=Y2;continue;}
      if(X===x&&Y===y)break; /* no way out on this side */
      h=Math.imul(h^h>>>15,1597334677);const luck=h>>>8&255;if(u===I.GLASS||u===I.DIAM){if(luck<(k-700)*.11){X=X2;Y=Y2;continue;}j=q;break;}
      if(luck<EMI[u]*256){j=q;break;}
      const sx=X2!==X&&!seeThru(Y*W+X2),sy=Y2!==Y&&!seeThru(Y2*W+X);if(sx||!sy)dx=-dx;if(sy||!sx)dy=-dy;px=X+.5;py=Y+.5;}
    if(who){if(k>310){const qa=t?capAt(t,k,CI[i]):.25,f=lit?give:Math.min(e*(k*k*k*k-310**4),.12*(k-310)*qa);if(who===255)DUSTQ[Math.floor(py)*W+Math.floor(px)]+=f;else DOSEP[who]+=f;if(!lit){K[i]=Math.max(310,gain(t,k,-f*(t===FIRE&&SOOTY[A[i]]?EMI[t]/SOOTY[A[i]]:1),CI[i]));if(f/qa>.02&&HA[tl]<10)HA[tl]=10;}}continue;}
    if(j<0&&!out)continue;const kj=j<0?AMB[y]:K[j];if(kj>=k)continue;const qa=t?capAt(t,k,CI[i]):.25,qb=j<0?qa:capAt(T[j],kj,CI[j]);let f=lit?give:e*(k*k*k*k-kj*kj*kj*kj);const lim=.12*(k-kj)*(qa<qb?qa:qb);if(!lit){if(f>lim)f=lim;if(j>=0&&f>60*qb)f=60*qb;}/* no single ray may set a grain alight */
    /* plasma cools by its glow already, see its own rule: this is where that heat goes. A grain of flame holds only a few hundredths of what its fuel gives off, so the glow of its soot comes out of the rest */
    const own=lit?0:t===FIRE&&SOOTY[A[i]]?EMI[t]/SOOTY[A[i]]:1;if(j<0){if(own)K[i]=Math.max(kj,gain(t,k,-f*own,CI[i]));}else{trade(t,k,CI[i],T[j],kj,CI[j],f,own);if(own)K[i]=soldK;else if(give>100&&!A[j]&&SCORCH[T[j]]&&gotK>500&&(h>>>17&255)*5<give)A[j]=6;K[j]=gotK;if(f/qb>.02)HA[CT[CI[j]]]=10;}if(f/qa>.02&&HA[tl]<10)HA[tl]=10;}}}}if(crowd)bodyMarks(false);}
const isRay=k=>k===1||k===2||k===10||k===11;
function particles(){
  const out=[];
  for(const p of parts){ // what is set free here still moves in the same tick, as a chain reaction needs
    let alive=--p.l>0;
    for(const h of holeList){const dx=h.x+.5-p.x,dy=h.y+.5-p.y,d=Math.hypot(dx,dy)||1;if(h.w){if(d>h.h*6+40)continue;}else if(d<h.h+1.5){alive=false;break;}
      const v=Math.hypot(p.vx,p.vy),g=Math.min(.6,h.h*h.h*.35/(d*d)+h.h*.02/d)*(h.w?-1:1);p.vx+=dx/d*g;p.vy+=dy/d*g;if(!isRay(p.k)&&!h.w){const w=(p.vx*-dy+p.vy*dx)/d*Math.min(.12,h.h*.35/d);p.vx+=dy/d*w;p.vy-=dx/d*w;} // sideways speed bleeds off, so orbits spiral in
      const u=Math.hypot(p.vx,p.vy)||1,cap=isRay(p.k)?v:Math.min(u,3.2);p.vx*=cap/u;p.vy*=cap/u;} // rays only bend; neutrons and sparks also speed up
    if(p.k>3){if(alive&&subatom(p)||!alive&&p.l<=0&&settle(p,Math.max(0,Math.min(W-1,p.x)),Math.max(0,Math.min(Hh-1,p.y))))out.push(p);continue;}
    if(!alive)continue;p.x+=p.vx;p.y+=p.vy;
    if(p.x<0||p.y<0||p.x>=W||p.y>=Hh)continue;
    if(p.k===3){p.vy+=.06*grav;if(alive)out.push(p);continue;}
    if(meetOne(p,alive))out.push(p);}
  parts=out;collide();
}
// a neutron or gamma ray and what is in the place it has come to; true while it goes on
function meetOne(p,alive){
    const i=(p.y|0)*W+(p.x|0),t=T[i],x=i%W,y=i/W|0;
    // water on the boil is a mixture: the more of it is bubbles, the easier a neutron slips through
    if(t===EXOT&&p.k===0){if(R()<.05&&!A[i]){A[i]=1;wake(i);}return true;}
    const mix=t===WATER&&p.k===0?(boilAt(t,LP[CI[i]])+WB[t]-K[i])/(2*WB[t]):-1;
    if(alive&&t&&(mix>=0?R()<mix:stateOf(t,K[i],i)!==3)||t===54){
      if(p.k===0){if(p.fu){K[i]+=p.fu*.25*Math.min(1,.6/capAt(t,K[i],CI[i]));p.fu*=.75;warm(i);wake(i);} /* a neutron from fusion carries most of the energy out with it */
        if(t===UOX)alive=meetFuel(p,i,x,y);
        else if(R()<FIS[t]){fission(i,x,y);alive=false;}
        else if(R()<ABS[t]){alive=false;if(t===VIB)L[i]+=20;else K[i]+=8;if(t===5)put(i,3,K[i]+60);}
        else if(t===90&&R()<.06){T[i]=92;alive=false;}
        else if(t===83&&R()<.02){T[i]=84;alive=false;} else if(t===79&&R()<.05){T[i]=80;alive=false;}
        else if(t===3&&R()<.1){const e=emptyNb(x,y);if(e>=0)put(e,2,K[i]+200);put(i,TRIT,K[i]+200);alive=false;} /* lithium splits into tritium and helium */
        else if((t===WATER||t===I.STONE||t===I.WOOD||t===I.PLANT||t===SOIL||t===I.BRINE||t===I.OIL)&&R()<.035)alive=false; // hydrogen slows them until something absorbs them
        else if((t===82||t===83||t===74||t===26)&&R()<.16){const a=R()*6.283,v=Math.hypot(p.vx,p.vy);p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;} // heavy nuclei bounce them without slowing them
        else if((t===4||t===6||t===WATER||t===DWAT)&&R()<.35){const a=R()*6.283;p.vx=Math.cos(a)*1.3;p.vy=Math.sin(a)*1.3;p.th=1;}
        else if(t!==DWAT&&R()<.012)alive=false;
        if(METAL[t]&&alive)K[i]+=.5;
      }else if(R()<Math.min(.9,DN[t]/(t===82?5:26))||t===WALL){
        if(t===I.BESK||t===WALL){p.vx*=-1;p.vy*=-1;p.x+=p.vx;p.y+=p.vy;}
        else{alive=false;if(p.k===1)K[i]+=90;}
      }
      if(alive&&p.k<2&&t===I.PLANT&&R()<.12)put(i,SOIL,K[i]); // enough radiation kills it
      if(p.k===2&&t===I.PLANT&&R()<.5){put(i,I.C);alive=false;}
    }
    return alive;}
let heatCap;
function step(){mpFinish();if(goal)goalTick();
  tick++;jit=R();holeList.length=0;stamp=tick%255+1;dir=-dir;booms=0;fissions=0;
  peak=0;for(let c=0;c<AP.length;c++){const v=AP[c];if(v>peak)peak=v;else if(-v>peak)peak=-v;}
  if(rust){tell();RS.spread(0);RS.spread(1);}else{spreadTo(AW,RUN);spreadTo(HA,HRUN);}for(let t=0;t<NT;t++)if(RUN[t])LQ[t]=0;
  gravTick();pullStep();clumpStart();if(rust){tell();RS.sweep();}else for(let q=0;q<Hh;q++){const y=grav>0||!grav&&tick&1?Hh-1-q:q,row=(y>>4)*TW;/* with no down, neither end may go first every time */for(let u=0;u<TW;u++){const a=dir>0?u:TW-1-u,r=RUN[row+a];if(!r)continue;LZ=r===2?8:1;const x0=a<<4,x1=Math.min(W,x0+16);
    if(dir>0)for(let x=x0,i=y*W+x0;x<x1;x++,i++){if(T[i]&&S[i]!==stamp)update(i,x,y);}else for(let x=x1-1,i=y*W+x;x>=x0;x--,i--)if(T[i]&&S[i]!==stamp)update(i,x,y);}}
  LZ=1;weather();fuse();mortar();daily();acid();if(grav)glob();shakeGround();chunks();if(AIRM&&grav)scour();stirring();fluid();clumpEnd();press();air();ripple();
  if(edges)drain();sparks();if(emps.length)empGo();heat();shine();radiate();portsTick();if(cordAt.size)cordOn();lasers();holesOn();particles();fly();people();if(blastOn||fronts.length)fastPart(1);if(embers.length)flyEmbers();funStep();stuffStep();
  if(lit.size)launchShots();
  if(over.size){const l=[...over.values()];over.clear();for(const [e,x,y] of l){const r=Math.min(80,Math.sqrt(e)*.42);const X=Math.round(x/e),Y=Math.round(y/e);if(r>16&&!fuelNear(X,Y,r)){booms=0;boom(Y*W+X,r,3000);}}over.clear();}
  if(splashes.length){for(const s of splashes)if(s.c.size>6)douse(s.c,s.x/s.e,s.y/s.e,reachOf(s));splashes.length=0;}
  if(thrown.length){for(const s of thrown){const R0=reachOf(s),lip=new Map();for(const j of s.c)if(T[j]&&!F[j])fling(j,s.x/s.e,s.y/s.e,R0,lip);}thrown.length=0;}
  if(going)critical();
}
// a blast of a given reach. It grows with the cube root of the energy, so eight times the energy reaches twice as far
function nukeAt(ax,ay,r,n){r=Math.max(5,Math.min(260,Math.min(W,Hh)*.55,r));const x=Math.max(1,Math.min(W-2,Math.round(ax))),y=Math.max(1,Math.min(Hh-2,Math.round(ay)));
    if(fields.length)shieldNuke(x,y,r);
    const under=buriedRays(x,y,r,shockRays(r));if(AIRM){for(let b=Math.max(0,y-r*1.1|0);b<Math.min(Hh,y+r*1.1);b++)for(let a=Math.max(0,x-r*1.1|0);a<Math.min(W,x+r*1.1);a++){const i=b*W+a;if(T[i])continue;const d=Math.hypot(a-x,b-y)/r/.5,v=Math.exp(-d*d*d);K[i]=AMB[b]+(6e4-AMB[b])*v;warm(i);}/* the hot core is half as wide as the reach of the blast */firstLight(x,y,r);}else xRays(x,y,r);blowOut(x,y,r);for(const p of folk)if(Math.hypot(p.x-x,p.y-y)<r*8){p.fear=900;p.fx=x;}heard('nuke',x,y,r);emp(x,y,r/3);flash=1.6;shake=9;plumes=[];blastMark(x,y,r);if(AIRM){// ground and bomb turned to vapour; as it rises and cools it condenses into the soot and dust the cloud is made of
      if(!SOOT)SOOT=spot('SOOTM',Float32Array,TF.length);for(let c=0;c<TF.length;c++){const d=Math.hypot(c%PW*4+2-x,(c/PW|0)*4+2-y)/r;if(d<.6&&!BLK[c])SOOT[c]+=1.9*(1-d*d*1.6);}
      
      }
    shockOut(x,y,r);{const w=fronts[fronts.length-1];if(AIRM){w.gone.set(under);w.push=.5;}else w.e.fill(0);/* no air, no wave in it */raysOut(w,x,y,r);}yieldN=n;yieldR=r;nukes++;}

/* ---------- drawing ---------- */
const cv=$('cv'),ctx=cv.getContext('2d'),buf=document.createElement('canvas'),bx=buf.getContext('2d'),gl=document.createElement('canvas'),gx=gl.getContext('2d');
let img,glow,acc,GW,GH,heatView=0;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOTC=[];for(let q=0;q<128;q++){const k=q*60,c=v=>Math.max(0,Math.min(1,v));HOTC.push([c((k-700)/700)*255,c((k-1100)/2200)*225,c((k-2100)/3600)*240]);}
const heatRamp=k=>{const v=Math.log10(Math.max(1,k)),s=[[0,[20,10,60]],[1.9,[50,60,200]],[2.45,[60,170,190]],[2.7,[250,220,90]],[3.2,[240,80,40]],[3.8,[255,240,235]]];for(let q=1;q<s.length;q++)if(v<=s[q][0]){const f=(v-s[q-1][0])/(s[q][0]-s[q-1][0]);return s[q][1].map((c,z)=>s[q-1][1][z]+(c-s[q-1][1][z])*f);}return s[5][1];};
const GASC={I:hex('8a3fd0'),F:hex('e6e69a'),Cl:hex('b8d038'),Br:hex('b0401c'),Hg:hex('9aa4b8'),H2O:hex('c4d6ee')};
const EMIT={EXOT:hex('0a2a60'),COLDF:hex('3030ff'),GLOWL:hex('101820'),ISOZ:hex('501060'),RAYP:hex('ffd060'),TRON:hex('406000'),BIZR:hex('004020'),BIZRG:hex('004030'),ANTI:hex('ff60d8'),HOLE:hex('a050ff'),KRYP:hex('30ff60'),TIB:hex('40e020'),EEZO:hex('2070ff'),ENER:hex('ff3088'),PROTO:hex('20b0ff'),DILI:hex('a04070'),RED:hex('c01010'),STRA:hex('80ff20'),WHITE:hex('ffffff'),PLAS:hex('a060ff'),PHLO:hex('a04010'),PHIL:hex('801020'),STORM:hex('605010'),VOIDT:hex('281040'),Ra:hex('207850'),Ac:hex('2050a0'),Cm:hex('7030a0'),Po:hex('4060a0'),BATT:hex('604808')};
const EM=[],GC=[];for(const k in EMIT)EM[I[k]]=EMIT[k];for(const k in GASC)GC[I[k]]=GASC[k];
const ION={Cu:'2e94c8',Fe:'b8862e',Co:'b03a78',Ni:'4fae6a',Cr:'3f8f5a',Mn:'d89aa8',V:'6c5cc0',U:'c4cc30',Au:'e0a428',Pt:'c87a30',Pr:'a8c860',Nd:'b890d0',Ti:'d8d0e0',Mo:'5a6a9a',W:'c8c060',Er:'e0a0b0',Pd:'8a4a30',Rh:'b04050',Ru:'5a3a40',Ir:'3a4038',S:'e0d060',P:'e8e8c8',Pu:'c08a50',Np:'70a878'};
const OXC={Cu:'2c2826',Cr:'3c8a4c',Co:'34406a',Mn:'3a3230',Ni:'5a8a5c',Pb:'e08a34',U:'4c4a30',V:'c88a28',Cd:'9a5a30',Hg:'c84020',Ag:'3a3634',Bi:'e4d880',W:'e0d44c',Pd:'3a2c28',Ce:'ece4b8',Mo:'c8ccb8'},SUC={Cd:'f0c820',Hg:'c42a22',Zn:'e8e8da',As:'e89a28',Sb:'c8602c',Mn:'d8a890',Ca:'e4e0d4',Na:'e0d8b0',Al:'d0d0c8',Mg:'dcd8cc',Sn:'8a7040'};
const COLP=[],colOf=(t,a)=>{const m=M[t];if(TINTED[t])return funCol(t,a);if(t===PORT)return portTint(a||1);if(t===LASR)return LASER[(a||1)-1]?LASER[(a||1)-1][2]:m.col;if(t===I.GEL)return a?[196,120,72]:m.col;if(POR[t]||t===SFOM)return m.col;if((t===CLON||t===BCLN)&&a&&M[a]){const q=t<<9|a;return COLP[q]||(COLP[q]=m.col.map((v,z)=>v*.72+M[a].col[z]*.28));}if(!a||m.id<=NZ||isMade(t)||t===MAGN||PART[t])return m.col;const q=t<<9|a;if(COLP[q])return COLP[q];const k=M[a].key;let c=m.col;
  if(a===6&&SCORCH[t])c=c.map(v=>v*.3+9);else if(a===7&&SCORCH[t])c=c.map(v=>v*.5);else if(t===I.ASH&&OXC[k])c=hex(OXC[k]);else if((t===I.SULF||t===I.SELE)&&SUC[k])c=hex(SUC[k]);else if(t===I.IODI&&(k==='Pb'||k==='Hg'))c=hex(k==='Pb'?'f0c418':'d83a20');else if((t===I.FLUO||t===I.CHLO||t===I.BROM||t===I.IODI||t===I.BRINE)&&ION[k]){const o=hex(ION[k]);c=c.map((v,z)=>v*.25+o[z]*.75);}else if(t===I.SMOK)c=c.map((v,z)=>v*.45+M[a].col[z]*.5);else if(t===I.ALLOY||t===I.SOFTAL||t===I.AMAL)c=c.map((v,z)=>v*.4+M[a].col[z]*.6);
  return COLP[q]=c;};
const ACN={35:'Hydrobromic acid',53:'Hydroiodic acid',16:'Sulfurous acid',15:'Phosphoric acid',200:'Sulfuric acid'};
const nameOf=i=>{const t=T[i],a=A[i],m=M[t];if(t===RAYE)return rayName(L[i]);if(t===PORT)return `Portal, channel ${a||1}`;if(t===LASR)return `${LASER[(a||1)-1]?.[0]||'White'} laser, ${LNAME[Math.max(1,Math.min(5,L[i]/1000|0))]}`;if(t===CLON||t===BCLN)return a&&M[a]?`${m.name}, makes ${M[a].name.toLowerCase()}`:`${m.name}, waiting for something to touch it`;if(TINTED[t]||t===VIRS)return funName(i);if(PART[t]){const s=partText(t,L[i],a);return s?`${m.name}, ${s}`:m.name;}if(t===I.WOOD&&L[i]>=DOORL)return L[i]===LADL?'Ladder':'Door';if(t===I.GEL)return a?'Torn ballistics gel':m.name;if(POR[t])return a&&L[i]>.02&&M[a]&&t!==CLAY?`${m.name}, ${Math.min(100,Math.round(L[i]/POR[t]*100))}% full of ${M[a].name.toLowerCase()}`:t===CLAY?`${m.name}, ${L[i]>.3?'wet':L[i]>.18?'firm':'nearly dry'}`:m.name;if(t===SFOM)return a&&M[a]?`${m.name} filled with ${M[a].name.toLowerCase()}`:m.name;if(t===RESN)return L[i]>.02?`${m.name}, ${Math.round(L[i]*100)}% set`:m.name;if(a===6&&SCORCH[t])return'Scorched '+m.name.toLowerCase();if(a===7&&SCORCH[t]&&stateOf(t,K[i],i)===1)return'Cracked '+m.name.toLowerCase();if(moist(t)&&L[i]>.05)return`${L[i]<=1.01?m.name:'Acid '+m.name.toLowerCase()}, pH ${pH(i).toFixed(1)}`;if(t===FVAP)return a&&M[a]?M[a].name+' vapour':m.name;if(!a||t<=NZ||t===FIRE||isMade(t)||t===MAGN)return m.name;const p=M[a]?M[a].name:'';
  if(t===I.ACID)return ACN[a]||m.name;if(t===I.ASH)return p+' oxide';if(t===I.LYE)return p+' hydroxide';if(t===I.BRINE)return p+' salt solution';if(t===I.AMAL)return p+' amalgam';
  if(t===I.ALLOY||t===I.SOFTAL)return `${p} and ${(M[L[i]|0]||{name:'metal'}).name.toLowerCase()} alloy`;return m.tab==='hid'?`${p} ${m.name.toLowerCase()}`:m.name;};
const HASH=new Float32Array(4096).map(()=>R());
function resizeBuffers(){buf.width=W;buf.height=Hh;img=sheet('IMG',W,Hh);GW=Math.ceil(W/4);GH=Math.ceil(Hh/4);gl.width=GW;gl.height=GH;glow=sheet('GLOWI',GW,GH);acc=spot('ACC',Float32Array,GW*GH*3);
  SW=Math.ceil(W/2);SH=Math.ceil(Hh/2);gasC.width=SW;gasC.height=SH;gasI=sheet('GASI',SW,SH);GA=spot('GA',Float32Array,SW*SH*4);GB=spot('GB',Float32Array,SW*SH*4);}
/* Gas, cloud, smoke and fire are not drawn as grains: their cells add up on a half-size sheet that is blurred, so they look like one soft body */
const gasC=document.createElement('canvas'),gsx=gasC.getContext('2d');let SW,SH,gasI,GA,GB;
const THIN=[];THIN[I.VAPR]=.035;THIN[I.H2O]=.8;THIN[I.CLOUD]=1.1;THIN[I.FOGG]=.8;THIN[I.WARPM]=.1;THIN[I.COLDF]=1.2;THIN[I.BIZRG]=1;THIN[I.SMOK]=1;THIN[FIRE]=1.1;THIN[I.PLAS]=1.3;THIN[DARK]=.4;
function gasLayer(){
  if(!gasBox)return false;const [x0,y0,x1,y1]=gasBox,w=SW*4;if(rust){RS.haze(x0,y0,x1,y1);hang(gsx,gasI,x0,y0,x1-x0,y1-y0);return true;}
  for(let z=0;z<2;z++){ // two small tent blurs, across then down
    for(let y=y0;y<y1;y++){const s=(y*SW+x0)*4,e=(y*SW+x1)*4;for(let i=s;i<e;i++)GB[i]=GA[i]*.5+((i-s>=4?GA[i-4]:0)+(i<e-4?GA[i+4]:0))*.25;}
    for(let y=y0;y<y1;y++){const s=(y*SW+x0)*4,e=(y*SW+x1)*4;for(let i=s;i<e;i++)GA[i]=GB[i]*.5+((y>y0?GB[i-w]:0)+(y<y1-1?GB[i+w]:0))*.25;}}
  const d=gasI.data;for(let x=x0;x<x1;x++){let deep=0;for(let y=y0;y<y1;y++){const i=(y*SW+x)*4,a=GA[i+3];if(a<.004){d[i+3]=0;deep*=.8;continue;}
    deep=deep*.93+Math.min(1.2,a*.4);const c=1.06-Math.min(.45,deep*.035),q=c/a;d[i]=GA[i]*q;d[i+1]=GA[i+1]*q;d[i+2]=GA[i+2]*q;d[i+3]=245*(1-Math.exp(-a*1.15));}} // lit from above, darker underneath
  hang(gsx,gasI,x0,y0,x1-x0,y1-y0);return true;}
let wasView=-1,wasGas=null,mask=new Uint8Array(0),gasBox=null,dots=[];
// hand the colour tables to the core; looks of single materials follow when they are first drawn
const BODT=spot('BODT',Float64Array,65536*6),BODF=spot('BODF',Uint8Array,65536);
function dress(){spot('HASHT',Float32Array,4096).set(HASH);const th=spot('THINT',Float64Array,N),h=spot('HOTCT',Float64Array,384),c=spot('TINT',Float64Array,N*12);for(let t=1;t<N;t++)th[t]=THIN[t]||.55;HOTC.forEach((v,q)=>h.set(v,q*3));[FC,GC,GLOW,EM].forEach((a,k)=>a.forEach((v,t)=>{TINF[k<<9|t]=v?1:0;if(v)c.set(v,(k<<9|t)*3);}));}
const dye=q=>new Float64Array(MEMO.buffer,MAP.at.COLT+q*24,3).set((q&511)?colOf(q>>9,q&511):M[q>>9].col),cloth=t=>{new Float32Array(MEMO.buffer,MAP.at.TXF+t*16384,4096).set(surface(t));new Float32Array(MEMO.buffer,MAP.at.HXF+t*16384,4096).set(HX[t]);};
function draw(){
  const d=img.data;frameNo++;tbi=-1;acc.fill(0);const all=fresh0||heatView||wasView!==heatView;const f0=fresh0;wasView=heatView;fresh0=false;if(mask.length!==NC){mask=spot('MASK',Uint8Array,NC);}
  for(const t of dots)HOTT[t]=1;dots=[];
  if(!heatView&&gasBox){const [a,b,e,f]=gasBox;for(let y=b;y<f;y++)GA.fill(0,(y*SW+a)*4,(y*SW+e)*4);}let gx0=1e9,gy0=1e9,gx1=0,gy1=0;
  const vx0=(view.x>>4)-1,vx1=((view.x+W/view.z)>>4)+1,vy0=(view.y>>4)-1,vy1=((view.y+Hh/view.z)>>4)+1;const sky=env.sky&&!heatView,lit=sky?.35+.65*day:1;
  if(rust&&!heatView){tell();[frameNo,all?1:0,f0?1:0,vx0,vx1,vy0,vy1,day].forEach((v,q)=>NUM[44+q]=v);for(const b of bod.values()){if(b.u0===undefined){b.u0=b.x;b.v0=b.y;b.t0=b.th;}const a=b.th-b.t0,q=b.id*6;BODT[q]=b.x;BODT[q+1]=b.y;BODT[q+2]=Math.cos(a);BODT[q+3]=Math.sin(a);BODT[q+4]=b.u0;BODT[q+5]=b.v0;BODF[b.id]=1;}
    mpHide();RS.paint();mpShow();[gx0,gy0,gx1,gy1]=[NUM[47],NUM[48],NUM[49],NUM[50]];for(const b of bod.values())BODF[b.id]=0;}
  else for(let y=0,i=0;y<Hh;y++){const sh=y/Hh,dusk=sky?Math.max(0,1-Math.abs(day-.35)*5)*sh*sh:0,b0=sky?9+sh*8+day*day*(48+sh*84)+dusk*150:11+sh*10,b1=sky?12+sh*10+day*day*(96+sh*82)+dusk*60:14+sh*11,b2=sky?28+sh*18+day*day*(148+sh*46):26+sh*20,gy=(y>>2)*GW,gy4=(y>>2)*PW,row=(y>>4)*TW,inY=(y>>4)>=vy0&&(y>>4)<=vy1;for(let ta=0;ta<TW;ta++){const tt=row+ta,seen=inY&&ta>=vx0&&ta<=vx1;if(!(all&&(seen||fresh0))&&!(seen&&(AW[tt]||HA[tt]||HOTT[tt]))&&(frameNo+tt*3)%8)continue;let hot=0;i=y*W+(ta<<4);for(let x=ta<<4,xe=Math.min(W,x+16);x<xe;x++,i++){
    const t=T[i],k=K[i],o=i<<2;let r=b0,g=b1,b=b2,er=0,eg=0,eb=0,gas=0;
    if(heatView===3){const u=F[i]===2?SV[i]||0:0,v=t?46:16;if(F[i]===2){const q=Math.min(1,u);r=q<.5?40+q*380:230+q*25;g=q<.5?90+q*240:210-(q-.5)*340;b=q<.5?190-q*300:40;}else{r=g=v;b=v*1.15;}}
    else if(heatView===2){const rq=RP[gy4+(x>>2)],p=Math.max(-1,Math.min(1,(AP[gy4+(x>>2)]+(rq<0?rq/atm*6:rq))/8+(ripOn&&t?SHP[gy4+(x>>2)]*1.5:0))),v=t?55:18;r=v+(p>0?200*p:0);g=v+(p>0?90*p:-90*p);b=v+(p<0?-200*p:0);}
    else if(heatView===4){const c=gy4+(x>>2),h=magnetic?Math.min(1,Math.hypot(HXM[c],HYM[c])*.12):0,a=magnetic?Math.atan2(HYM[c],HXM[c]):0,v=t?60:14;r=v+190*h*(.5+.5*Math.cos(a));g=v+150*h*(.5+.5*Math.cos(a-2.1));b=v+210*h*(.5+.5*Math.cos(a+2.1));if(t===MAGN){r=L[i]>0?230:70;g=70;b=L[i]>0?70:230;}}
    else if(heatView===5){const w=moist(t)||t===I.ACID||t===I.NITRIC,h=w?moist(t)?pH(i):0:FUME[t]===1?2:9;if(h>=9)r=g=b=t?44:15;else{const q=Math.max(0,Math.min(1,(5.6-h)/3.6)),m=t===VAPR?.45:t===CLOUD?.75:1;r=(50+q*205)*m;g=(120+(q<.5?q*200:100-(q-.5)*340))*m;b=(235-q*215)*m;}}
    else if(heatView){const c=heatRamp(k),m=t?1:.35;r=c[0]*m;g=c[1]*m;b=c[2]*m;}
    else{
      if(t===FIRE){const c=FC[A[i]]||null,f=Math.min(1,L[i]/18);if(c){r=c[0]*(.4+.6*f);g=c[1]*(.4+.6*f);b=c[2]*(.4+.6*f);}else{r=255*(.5+.5*f);g=70+150*f*f;b=20+70*f*f*f;}er=r*.5;eg=g*.5;eb=b*.5;gas=THIN[FIRE];}
      else if(t){const m=A[i]?colOf(t,A[i]):M[t].col,s=stateOf(t,k,i);
        if(s===3){const c=A[i]&&t===SMOK?m:GC[t]||m,q=t===PLAS||NOBLE[t]&&L[i]>0?1:lit;gas=THIN[t]||.55;r=c[0]*q;g=c[1]*q;b=c[2]*q;if(t===PLAS&&A[i]){const z=GLOW[A[i]]||M[A[i]].col;r=r*.3+z[0]*.7;g=g*.3+z[1]*.7;b=b*.3+z[2]*.7;}}
        else{lean=0;let v=s===2?1.02:F[i]?grain(i,x,y,t):.8+.28*HASH[(i*7+t*31)&4095];if(s===2&&y&&!T[i-W])v=1.25;r=m[0]*v*(1+lean);g=m[1]*v;b=m[2]*v*(1-lean);
          if(t===WATER&&s===1){r=190*v;g=222*v;b=245*v;} if(t===I.GLASS&&s===1){r=r*.45+b0*.55;g=g*.45+b1*.55;b=b*.45+b2*.55;}}
        const e=EM[t];if(e){const p=.35+.12*Math.sin(tick*.07+x*.3+y*.2);er+=e[0]*p;eg+=e[1]*p;eb+=e[2]*p;}
        if(NOBLE[t]&&L[i]>0&&GLOW[t]){const c=GLOW[t],p=Math.min(1,L[i]/12);r+=(c[0]-r)*p;g+=(c[1]-g)*p;b+=(c[2]-b)*p;er+=c[0]*p*.7;eg+=c[1]*p*.7;eb+=c[2]*p*.7;}
        else if(t===FUSE&&L[i]>0){r=255;g=190;b=90;er+=170;eg+=95;eb+=25;}
        else if(C[i]===4){r=255;g=250;b=170;er+=130;eg+=120;eb+=50;}else if(t===LAMP){if(A[i]){r=255;g=244;b=205;er+=210;eg+=185;eb+=120;}}else if(t===PSI){if(A[i]){r=255;g=170;b=120;er+=70;eg+=35;eb+=20;}}else if(t===EMPG){if(A[i]){const p=1-.6*(A[i]/120);r*=p;g*=p;b*=p;}}else if(t===SWCH){if(L[i]>0){r=70;g=210;b=110;}else{r=190;g=70;b=70;}}else if(t===WIFI){const h=(A[i]||1)*2.4;r=130+100*Math.sin(h);g=130+100*Math.sin(h+2.1);b=130+100*Math.sin(h+4.2);}
        if(t===VIB&&L[i]>5){const p=Math.min(1,L[i]/500);r+=130*p;g+=40*p;b+=255*p;er+=120*p;eg+=30*p;eb+=230*p;}
        if(k>750&&t!==VIB){const c=HOTC[Math.min(127,k/60|0)],q=s===3?.6:1;r+=c[0]*q;g+=c[1]*q;b+=c[2]*q;er+=c[0]*.4*q;eg+=c[1]*.4*q;eb+=c[2]*.4*q;}
      }else if(k>900){const c=HOTC[Math.min(127,k/60|0)];r+=c[0]*.09;g+=c[1]*.07;b+=c[2]*.06;}
      mask[i]=t&&!gas?255:0;
      if(gas){hot=1;if(seen){if(x<gx0)gx0=x;if(x>gx1)gx1=x;if(y<gy0)gy0=y;if(y>gy1)gy1=y;const q=((y>>1)*SW+(x>>1))*4;GA[q]+=Math.min(255,r)*gas;GA[q+1]+=Math.min(255,g)*gas;GA[q+2]+=Math.min(255,b)*gas;GA[q+3]+=gas;}r=b0;g=b1;b=b2;}
      else if((t===SOIL||t===I.SAND)&&L[i]>0){const q=1-Math.min(3,L[i])*.12;r*=q;g*=q;b*=q;}
      if(t===MAGN&&L[i]&&F[i]){if(L[i]>0){r=r*.65+80;g*=.6;b*=.6;}else{r*=.6;g*=.75;b=b*.65+80;}}
      if(t&&!F[i]&&!gas&&VY[i]*grav>.5&&(PH[t]===2||t===WATER||stateOf(t,k,i)===2)){
        const w=abs(VY[i]),sg=grav>0?-W:W,m=Math.min(16,3+w*3|0);let to=0;for(let q=1,j=i+sg;q<=m&&j>=0&&j<NC;q++,j+=sg)if(T[j]){if(T[j]===t&&!F[j])to=q;break;} // more of the same stream above: close the gap
        const n=to?to-1:Math.min(5,w|0);for(let q=1,j=i+sg;q<=n&&j>=0&&j<NC&&!T[j];q++,j+=sg){const f=to?.82:.7*(1-q/(n+1.5)),z=j<<2;if(sg<0){d[z]+=(r-d[z])*f;d[z+1]+=(g-d[z+1])*f;d[z+2]+=(b-d[z+2])*f;}}}
      if(er||eg||eb){hot=1;if(seen){const q=(gy+(x>>2))*3;acc[q]+=er;acc[q+1]+=eg;acc[q+2]+=eb;}}
    }
    d[o]=r;d[o+1]=g;d[o+2]=b;d[o+3]=255;}
    if(!(y&15))HOTT[tt]=hot;else if(hot)HOTT[tt]=1;}}
  const pad=gasBox;gasBox=gx1>=gx0?[Math.max(0,(gx0>>1)-3),Math.max(0,(gy0>>1)-3),Math.min(SW,(gx1>>1)+4),Math.min(SH,(gy1>>1)+4)]:null;if(pad&&!heatView)gsx.clearRect(pad[0],pad[1],pad[2]-pad[0],pad[3]-pad[1]);
  if(!heatView)for(let q=0;q<AP.length;q++){const p=AP[q];if(p>.12){const v=Math.min(1300,(p-.12)*170);acc[q*3]+=v;acc[q*3+1]+=v*.9;acc[q*3+2]+=v*.75;}}
  for(const l of [parts,...fronts.map(w=>w.rays)])for(const p of l){const x=p.x|0,y=p.y|0;if(x<0||y<0||x>=W||y>=Hh)continue;const o=(y*W+x)<<2,c=PCOL[p.k];dots.push((y>>4)*TW+(x>>4));d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];const q=((y>>2)*GW+(x>>2))*3;acc[q]+=c[0];acc[q+1]+=c[1];acc[q+2]+=c[2];}
  hang(bx,img);
  const w=cv.width,h=cv.height,sx=calm?0:(R()-.5)*shake*2,sy=calm?0:(R()-.5)*shake*2;shake*=.85;
  ctx.globalCompositeOperation='source-over';ctx.fillStyle='#0b0e1a';ctx.fillRect(0,0,w,h);
  if(!heatView&&rust)RS.shine(GW*GH);else if(!heatView){const e=glow.data;for(let i=0,j=0;j<acc.length;i+=4,j+=3){e[i]=acc[j]/17;e[i+1]=acc[j+1]/17;e[i+2]=acc[j+2]/17;e[i+3]=255;}}
  const gasOn=!heatView&&gasLayer(),pic=!heatView&&(look||holeList.length)?renderGL(gasOn):null;
  const z=w/W*view.z,ox=sx-view.x*z,oy=sy-view.y*z;ctx.imageSmoothingEnabled=false;
  if(pic)ctx.drawImage(pic,sx,sy,w,h);else ctx.drawImage(buf,ox,oy,W*z,Hh*z);
  if(!heatView&&!pic){ctx.imageSmoothingEnabled=true;if(gasOn)ctx.drawImage(gasC,ox,oy,SW*2*z,SH*2*z);
    hang(gx,glow);ctx.globalCompositeOperation='lighter';ctx.drawImage(gl,ox,oy,GW*4*z,GH*4*z);}
  ctx.save();ctx.translate(ox,oy);
  if(!pic)for(const q of holeList){if(q.w)continue;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';ctx.strokeStyle='#ffb870';ctx.lineWidth=z;ctx.beginPath();ctx.arc((q.x+.5)*z,(q.y+.5)*z,(q.h+.5)*z,0,7);ctx.fill();ctx.stroke();}
  ctx.globalCompositeOperation='lighter';
  rings=rings.filter(q=>q.l>0);for(const q of rings){ctx.strokeStyle=q.cold?`rgba(170,110,255,${q.l*.8})`:`rgba(255,220,170,${q.l*.6})`;ctx.lineWidth=z*2*q.l+1;ctx.beginPath();ctx.arc(q.x*z,q.y*z,q.r*z*(1.6-q.l),0,7);ctx.stroke();q.l-=q.r>60?.03:.07;}
  mpDraw(ctx,z);ctx.globalCompositeOperation='lighter';drawRocks(z,ox,oy);
  ctx.lineJoin='round';for(const q of bolts){for(const [lw,c] of [[5,`rgba(120,130,255,${q.l*.25})`],[2.2,`rgba(170,190,255,${q.l*.6})`],[.9,`rgba(255,255,255,${q.l})`]]){ctx.strokeStyle=c;ctx.lineWidth=Math.max(1,z*lw*q.w);ctx.beginPath();q.p.forEach(([a,b],i)=>i?ctx.lineTo((a+.5)*z,(b+.5)*z):ctx.moveTo((a+.5)*z,(b+.5)*z));ctx.stroke();}q.l-=.06;}bolts=bolts.filter(q=>q.l>0);
  drawLasers(ctx,z);ctx.globalCompositeOperation='source-over';
  rideView();if(embers.length)drawEmbers(ctx,z);drawFun(ctx,z);drawFolk(ctx,z);hudShow(performance.now());if(goal)goalDraw(ctx,z);
  if(mouse.in&&!mouse.pan&&tool==='build'){const q=buildBox();ctx.globalAlpha=.55;ctx.imageSmoothingEnabled=false;ctx.drawImage(q.b.pv,q.x*z,q.y*z,q.w*z,q.h*z);ctx.globalAlpha=1;ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1;ctx.strokeRect(q.x*z,q.y*z,q.w*z,q.h*z);}
  else if(mouse.in&&!mouse.pan&&tool==='stamp'&&stampNow){const s=stampNow,q=stampAt();ctx.globalAlpha=.7;ctx.imageSmoothingEnabled=false;ctx.drawImage(s.pv,q.x*z,q.y*z,s.w*z,s.h*z);ctx.globalAlpha=1;ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1;ctx.strokeRect(q.x*z,q.y*z,s.w*z,s.h*z);}
  else if(mouse.in&&!mouse.pan){const lw=Math.max(1,z*.18),ring=(x,y)=>{const p=pen();for(let q=0;q<p.length;q+=4){ctx.moveTo((x+p[q])*z,(y+p[q+1])*z);ctx.lineTo((x+p[q+2])*z,(y+p[q+3])*z);}};ctx.beginPath();
    if(mouse.mode){const [x,y]=snapTo(),{sx,sy}=mouse;if(mouse.mode==='rect')ctx.rect(Math.min(sx,x)*z,Math.min(sy,y)*z,(abs(x-sx)+1)*z,(abs(y-sy)+1)*z);else{ring(sx,sy);ring(x,y);ctx.moveTo((sx+.5)*z,(sy+.5)*z);ctx.lineTo((x+.5)*z,(y+.5)*z);}}else if(tool==='copy'||tool==='cut'){const a=6;ctx.moveTo((mouse.x+.5-a)*z,(mouse.y+.5)*z);ctx.lineTo((mouse.x+.5+a)*z,(mouse.y+.5)*z);ctx.moveTo((mouse.x+.5)*z,(mouse.y+.5-a)*z);ctx.lineTo((mouse.x+.5)*z,(mouse.y+.5+a)*z);}else ring(mouse.x,mouse.y);
    ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=lw+2;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=lw;ctx.stroke();}
  ctx.restore();if(flash>.02){if(!calm){ctx.fillStyle=`rgba(255,250,235,${Math.min(.85,flash*.6)})`;ctx.fillRect(0,0,w,h);}flash*=.86;}
}

//TEXTURE
//LOOKS
//SOUND
/* ---------- painting ---------- */
let sel=I.Cs,tool='',brush=4,form='auto',pour='room';
const mouse={x:0,y:0,px:0,py:0,in:false,down:0,pan:null};
const view={z:1,x:0,y:0}; // zoom, and the world cell at the top left of the screen
const zMax=()=>Math.max(12,W/36);
const setView=(z,x,y)=>{view.z=Math.max(1,Math.min(zMax(),z));view.x=Math.max(0,Math.min(W-W/view.z,x));view.y=Math.max(0,Math.min(Hh-Hh/view.z,y));$('zoom').textContent=view.z<1.01?'Whole world':`${view.z.toFixed(1)}×`;};
const zoomAt=(f,cx=W/2,cy=Hh/2)=>{const z=Math.max(1,Math.min(zMax(),view.z*f)),k=view.z/z;setView(z,cx-(cx-view.x)*k,cy-(cy-view.y)*k);};
function pourK(t){t=t>=N?M[t].parts[0][0]:t;const m=ML[t],b=BL[t];if(pourAt)return pourAt;if(PH[t]||pour==='room')return t===FIRE?1500:airK();
  if(pour==='solid')return Math.max(1,Math.min(airK(),m*.8));if(pour==='liquid')return b<=m?m*.95:Math.min(m+(b-m)*.5,m+400);if(pour==='plasma')return HARD[t]?airK():11500;return Math.min(9000,b*1.1+30);}
// the brush: a half-width and a half-height, so it can be a single cell, a wide bar or a tall one
let shape='circle',bw=4,bh=4,dense=.35,pourAt=0; // half-widths go in half steps, so every whole number of pixels is a size
const inBrush=(a,b)=>{if(bw%1)a-=.5;if(bh%1)b-=.5;if(shape==='square')return true;if(shape==='triangle')return bh?abs(a)<=bw*(b+bh)/(2*bh)+.25:true;return (bw?a*a/(bw*bw+bw*.6):0)+(bh?b*b/(bh*bh+bh*.6):0)<=1;};
let penPath=null,penKey='';
const eachPen=f=>{for(let b=-Math.floor(bh);b<=Math.ceil(bh);b++)for(let a=-Math.floor(bw);a<=Math.ceil(bw);a++)if(inBrush(a,b))f(a,b);};
const pen=()=>{const k=shape+bw+','+bh;if(k!==penKey){penKey=k;penPath=[];const x0=-Math.floor(bw),x1=Math.ceil(bw),y0=-Math.floor(bh),y1=Math.ceil(bh),on=(a,b)=>a>=x0&&a<=x1&&b>=y0&&b<=y1&&inBrush(a,b);eachPen((a,b)=>{if(!on(a-1,b))penPath.push(a,b,a,b+1);if(!on(a+1,b))penPath.push(a+1,b,a+1,b+1);if(!on(a,b-1))penPath.push(a,b,a+1,b);if(!on(a,b+1))penPath.push(a,b+1,a+1,b+1);});}return penPath;};
function paint(i,x,y,erase,thin){if(goal&&!goalLets(i,x,y,erase))return;const t=partOf(sel); // one cell
  if(erase||tool==='erase'){put(i,0,airK());return;}
  if(tool==='hot'){const q=T[i]?Math.min(2.5,2.4/capAt(T[i],K[i],CI[i])):1;K[i]=Math.min(KTOP,K[i]+(K[i]*.03+25)*q);return;}
  if(tool==='cold'){const q=T[i]?Math.min(2,2.4/capAt(T[i],K[i],CI[i])):1;K[i]=Math.max(1,K[i]-(K[i]*.04+6)*q);return;}
  if(tool==='gin'||tool==='gout')return;
  if(tool==='blow'||tool==='suck'){pump(i,tool==='blow'?1:-1);return;}
  if(tool==='spark'){if(T[i]===FUSE||T[i]===DCORD)lightCord(i);else if(T[i]===I.FUEL)K[i]=900;else if(CD[T[i]]&&!C[i]){if(T[i]===WIRE||!FED[T[i]]||feed(i,i))C[i]=4;}else if(EX[T[i]]||T[i]&&IG[T[i]]&&stateOf(T[i],K[i],i)===3)K[i]=Math.max(K[i],(EX[T[i]]?EX[T[i]][0]:IG[T[i]])+200);return;}
  if(PTS[tool]){if(R()<Math.min(1,8/(bw*bh+1))*(bw*bh<9?.25:1)*(bw*bh>200?1:.5))beam(x,y,PTS[tool][1]);return;}
  if(T[i]){if((T[i]===CLON||T[i]===BCLN)&&t!==T[i]&&copies(t)){const k=pourK(t);cloneSet(i,t,k);}return;}
  const gl0=goal&&!goal.g.live,solid=stateOf(t,pourK(t))===1,chunk=solid&&!FIX[t]&&(t===I.GEL&&form!=='powder'||!gl0&&form==='auto'&&(t===CLAY||t===SPNG||t===WAX||t===SOAP)||(gl0?!LOOSE(t)&&!EX[t]&&!M[t].block||M[t].key==='CONC'||M[t].key==='WOOD':form==='chunk')),block=chunk||FIX[t]||solid&&(gl0?M[t].block:form==='block'||form==='auto'&&M[t].block);
  if(!block&&thin&&R()>dense)return;
  put(i,t,pourK(t));if(!goal&&!pourAt&&pour==='plasma'&&!PH[t]&&!HARD[t]&&M[t].tab!=='sf'){T[i]=PLAS;A[i]=t;return;}if(goal)goalPaid();if(PART[t])setPart(i);else if(t===PORT)A[i]=SET[PORT];else if(TINTED[t])A[i]=SET[t];else if(t===RAYE)L[i]=raySet.k+8*raySet.m;else if(t===LASR){A[i]=SET[LASR].c;L[i]=SET[LASR].p*1000;}if(block)F[i]=1;if(chunk){F[i]=2;B[i]=held;}}
function dab(cx,cy,erase,full){
  const r=Math.round(brush),t=sel;
  if(!erase&&(tool==='build'||tool==='stamp'||tool==='copy'||tool==='cut'||tool==='bolt'||tool==='flip'||tool==='meteor'||tool==='twist'||tool==='gin'||tool==='gout'))return;
  if(!erase&&(tool==='blow'||tool==='suck'))gust(cx,cy,Math.max(bw,bh),tool==='blow'?1:-1);
  eachPen((a,b)=>{const x=cx+a,y=cy+b;if(x>=0&&y>=0&&x<W&&y<Hh)paint(y*W+x,x,y,erase,!full&&brush>0);});
}
// Alt snaps lines to 45 degree steps and boxes to squares
function snapTo(){let x=mouse.x-mouse.sx,y=mouse.y-mouse.sy;if(mouse.alt){if(mouse.mode==='rect'){const n=Math.max(abs(x),abs(y));x=n*(x<0?-1:1);y=n*(y<0?-1:1);}else{const g=Math.round(Math.atan2(y,x)/Math.PI*4)*Math.PI/4,n=Math.max(abs(x),abs(y));x=Math.round(Math.sign(Math.round(Math.cos(g)*9))*n);y=Math.round(Math.sign(Math.round(Math.sin(g)*9))*n);}}return [mouse.sx+x,mouse.sy+y];}
function dragLine(x0,y0,x1,y1,erase,full){const s=full?1:Math.max(1,Math.min(bw,bh)/4),n=Math.max(1,Math.ceil(Math.max(abs(x1-x0),abs(y1-y0))/s));for(let q=full?0:1;q<=n;q++)dab(Math.round(x0+(x1-x0)*q/n),Math.round(y0+(y1-y0)*q/n),erase,full);}
const trail=[]; // every point the mouse went through between two frames, so a quick curve stays a curve
function stroke(){if(mouse.mode)return;if(mouse.down===2||tool==='erase')eraseFolk(mouse.x,mouse.y);for(const [x,y] of trail.splice(0)){dragLine(mouse.px,mouse.py,x,y,mouse.down===2,false);mouse.px=x;mouse.py=y;}dragLine(mouse.px,mouse.py,mouse.x,mouse.y,mouse.down===2,false);mouse.px=mouse.x;mouse.py=mouse.y;}
function finish(){if(mouse.mode==='laser'){lasHand=null;return;}const [x1,y1]=snapTo(),er=mouse.down===2,{sx,sy}=mouse;if(tool==='build'&&!er)return;if(tool==='copy'||tool==='cut'){stampGrab(sx,sy,x1,y1);return;}
  if(mouse.mode==='line')dragLine(sx,sy,x1,y1,er,true);
  else for(let y=Math.max(0,Math.min(sy,y1));y<=Math.min(Hh-1,Math.max(sy,y1));y++)for(let x=Math.max(0,Math.min(sx,x1));x<=Math.min(W-1,Math.max(sx,x1));x++)paint(y*W+x,x,y,er,false);}
function fillFrom(x,y,er){if(goal||x<0||y<0||x>=W||y>=Hh)return;const s=y*W+x,t=T[s],seen=new Uint8Array(NC),st=[s];seen[s]=1;const l=[];while(st.length){const i=st.pop();l.push(i);const a=i%W;for(const j of [a?i-1:-1,a<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<NC&&!seen[j]&&T[j]===t){seen[j]=1;st.push(j);}}
  for(const i of l){if(t&&!tool&&!er&&t!==sel)put(i,0,airK());paint(i,i%W,i/W|0,er,false);}}
const undo=[];
const snap=()=>{undo.push([W,Hh,T.slice(),K.slice(),L.slice(),C.slice(),F.slice(),A.slice(),B.slice(),folkCopy(folk)]);while(undo.length>Math.max(3,Math.min(15,9e6/NC)))undo.shift();};
const at=e=>{const b=cv.getBoundingClientRect();const wx=(e.clientX-b.left)/b.width*W/view.z,wy=(e.clientY-b.top)/b.height*Hh/view.z;if(mouse.pan){setView(view.z,mouse.pan[0]-wx,mouse.pan[1]-wy);mouse.pan[2]=mouse.pan[2]||Math.hypot(e.clientX-mouse.pan[3],e.clientY-mouse.pan[4])>4;}mouse.x=Math.floor(view.x+wx);mouse.y=Math.floor(view.y+wy);mouse.wx=wx;mouse.wy=wy;mouse.in=true;};
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch{}at(e);
  if(tray){openTray('');}
  if(e.button===1){mouse.pan=[view.x+mouse.wx,view.y+mouse.wy,false,e.clientX,e.clientY,e.button];return;}
  if(rideId&&e.button===0){firing=1;return;}
  if(e.button===2&&(tool==='stamp'||tool==='copy'||tool==='cut')){stampStop();return;}
  trail.length=0;mouse.px=mouse.x;mouse.py=mouse.y;snap();if(tool==='gin'||tool==='gout'){gHeld=null;if(paused&&e.button===0)say('Press Play: gravity needs time to run');}held=nextB=nextB%65000+1;bod.delete(held);if(LIFE[tool]&&e.button===0){held=0;lifeClick(tool);return;}if(!tool&&sel===LASR&&e.button===0&&!goal){held=0;mouse.down=1;mouse.mode='laser';mouse.sx=mouse.x;mouse.sy=mouse.y;lasDown();return;}if(tool==='build'&&e.button===0){held=0;placeBuild();return;}if(tool==='stamp'&&e.button===0){held=0;const q=stampAt();if(stampNow)stampPut(stampNow,q.x,q.y);return;}if((tool==='copy'||tool==='cut')&&e.button===0){held=0;mouse.down=1;mouse.mode='rect';mouse.sx=mouse.x;mouse.sy=mouse.y;mouse.alt=e.altKey;return;}if(tool==='flip'&&e.button===0){held=0;if(!flip(mouse.y*W+mouse.x))say('Click on a switch or a pump');return;}if(tool==='twist'&&e.button===0){held=0;touchDown(mouse.x,brush);return;}if(tool==='meteor'&&e.button===0){held=0;callMeteor(mouse.x,mouse.y,brush*.6);return;}if(tool==='bolt'&&e.button===0){held=0;zap(Math.max(0,Math.min(W-1,mouse.x)),Math.max(0,Math.min(Hh-2,mouse.y)));return;}mouse.down=e.button===2?2:1;mouse.mode='';mouse.sx=mouse.x;mouse.sy=mouse.y;mouse.alt=e.altKey;
  if(e.shiftKey&&(e.ctrlKey||e.metaKey)){fillFrom(mouse.x,mouse.y,mouse.down===2);mouse.down=0;if(held)weld(held);held=0;}else if(e.shiftKey)mouse.mode='line';else if(e.ctrlKey||e.metaKey)mouse.mode='rect';else stroke();});
cv.addEventListener('pointermove',e=>{mouse.alt=e.altKey;at(e);if(mouse.mode==='laser')lasAim();if(mouse.down&&!mouse.mode&&!mouse.pan&&e.getCoalescedEvents){const b=cv.getBoundingClientRect();for(const c of e.getCoalescedEvents().slice(0,-1)){const x=Math.floor(view.x+(c.clientX-b.left)/b.width*W/view.z),y=Math.floor(view.y+(c.clientY-b.top)/b.height*Hh/view.z),l=trail[trail.length-1];if(!l||l[0]!==x||l[1]!==y)trail.push([x,y]);}trail.push([mouse.x,mouse.y]);}});
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,()=>{if(mouse.pan){const p=mouse.pan;mouse.pan=null;if(!p[2]&&p[5]===1){const t=T[mouse.y*W+mouse.x];if(t&&(!goal||priceOf(t)!==undefined))pick(t);}}if(mouse.down&&mouse.mode&&n==='pointerup')finish();mouse.mode='';mouse.down=0;gripped=null;firing=0;if(held)weld(held);held=0;});
cv.addEventListener('pointerleave',()=>{mouse.in=false;});
cv.addEventListener('contextmenu',e=>e.preventDefault());
let zHeld=false;
cv.addEventListener('wheel',e=>{e.preventDefault();const d=e.deltaY||e.deltaX;if(!d)return;if(zHeld){at(e);zoomAt(d<0?1.2:1/1.2,view.x+mouse.wx,view.y+mouse.wy);return;}if(tool==='stamp'&&stampNow){stampSize(Math.round((stampF+(d<0?.05:-.05))*20)/20);return;}
  const n=-Math.sign(d)*Math.max(.5,Math.round(brush*.12));if(e.shiftKey&&!e.ctrlKey)setBrush(brush,bw+n,bh);else if(e.ctrlKey&&!e.shiftKey)setBrush(brush,bw,bh+n);else setBrush(0,bw+n,bh+n);},{passive:false});
addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault();},{passive:false}); // the page itself never zooms

/* ---------- experiments ---------- */
// experiments are laid out on a stage in the bottom middle of the world; ground and water that reach its edge carry on to the edge of the world
let stX=0,stY=0,stW=1,stH=1;const setStage=full=>{const m=full?1:Math.min(1,450/W);stW=m===1?W:450;stH=m===1?Hh:Math.round(Hh*m);stX=(W-stW)>>1;stY=Hh-stH;};
const rect=(x0,y0,x1,y1,k,o={})=>{const t=I[k],X=v=>v<=0?0:v>=1?W:stX+Math.round(v*stW),Yy=v=>v<=0?0:v>=1?Hh:stY+Math.round(v*stH);for(let y=Yy(y0);y<Yy(y1);y++)for(let x=X(x0);x<X(x1);x++){if(x<0||y<0||x>=W||y>=Hh)continue;const i=y*W+x;put(i,t,o.K||airK());if(o.f||M[t].fix)F[i]=1;if(o.c)F[i]=2;}};
// box with walls a few cells thick, open at the top when asked
const box=(x0,y0,x1,y1,k,open,n=2)=>{const a=n/stW,b=n/stH,f={f:1};rect(x0,y0,x0+a,y1,k,f);rect(x1-a,y0,x1,y1,k,f);rect(x0,y1-b,x1,y1,k,f);if(!open)rect(x0,y0,x1,y0+b,k,f);};
const SCENES={
 'Neon and lava':()=>{['He','Ne','Ar','Kr','Xe'].forEach((g,q)=>{const x=.07+q*.18;box(x,.1,x+.13,.2,'GLASS');rect(x+2/stW,.1+2/stH,x+.13-2/stW,.2-2/stH,g);rect(x,.13,x+2/stW,.17,'BATT');});
   rect(0,.9,1,1,'STONE',{f:1});rect(0,.72,.06,.9,'STONE',{f:1});rect(.4,.66,.45,.9,'STONE',{f:1});rect(.94,.72,1,.9,'STONE',{f:1});rect(.06,.78,.4,.9,'H2O');rect(.45,.78,.94,.9,'STONE',{K:2100});
   rect(.1,.5,.16,.6,'Au');rect(.2,.5,.26,.6,'Cu');rect(.3,.45,.36,.55,'SAND');rect(.56,.36,.6,.46,'S');rect(.66,.3,.7,.4,'Mg');rect(.78,.34,.82,.44,'Bi');rect(.12,.62,.2,.64,'WOOD',{f:1});rect(.02,.66,.05,.72,'PLANT',{f:1});},
 'Drop test':()=>{rect(0,.94,1,1,'STONE',{f:1});rect(0,.5,.03,.94,'STONE',{f:1});rect(.97,.5,1,.94,'STONE',{f:1});rect(.03,.66,.97,.94,'H2O');rect(.3,.08,.38,.18,'Fe',{c:1});rect(.62,.2,.76,.25,'WOOD',{c:1});rect(.8,.05,.84,.1,'Au',{c:1});},
 'Pillar demolition':()=>{rect(0,.94,1,1,'STONE',{f:1});rect(.3,.3,.41,.94,'Fe',{c:1});rect(.41,.8,.47,.94,'TNT',{f:1});rect(.47,.925,.93,.94,'GUN');rect(.9,.9,.93,.925,'THERM',{K:1300});},
 'Overloaded bridge':()=>{rect(0,.94,1,1,'STONE',{f:1});rect(0,.6,.16,.94,'STONE',{f:1});rect(.84,.6,1,.94,'STONE',{f:1});rect(.1,.565,.9,.6,'Fe',{c:1});rect(.16,.8,.84,.94,'H2O');rect(.36,.02,.64,.42,'Pb');},
 'Burning tower':()=>{rect(0,.94,1,1,'STONE',{f:1});for(let q=0;q<4;q++){const y=.94-q*.19;rect(.3,y-.165,.335,y,'STEEL',{c:1});rect(.665,y-.165,.7,y,'STEEL',{c:1});rect(.27,y-.19,.73,y-.165,'STEEL',{c:1});}rect(.3,.01,.7,.18,'Pb',{c:1});rect(.16,.8,.3,.94,'THERM');rect(.335,.8,.5,.94,'THERM');rect(.2,.78,.3,.8,'THERM',{K:1400});rect(.335,.78,.44,.8,'THERM',{K:1400});},
 'Pressure cooker':()=>{rect(0,.94,1,1,'STONE',{f:1});const pot=(x,k)=>{box(x,.66,x+.3,.94,k,false,3);rect(x+3/stW,.83,x+.3-3/stW,.94-3/stH,'H2O',{K:365});rect(x+.07,.85,x+.23,.905,'W',{K:3300,f:1});};pot(.12,'GLASS');pot(.58,'STEEL');},
 'Bending metals':()=>{rect(0,.94,1,1,'STONE',{f:1});['Cu','STEEL','STONE'].forEach((k,q)=>{const y=.3+q*.24;rect(.06,y,.14,y+.05,'WALL');rect(.86,y,.94,y+.05,'WALL');rect(.08,y-.022,.92,y,k,{c:1});rect(.44,y-.07,.56,y-.024,'Fe',{c:1});});},
 'Smelting':()=>{rect(0,.92,1,1,'STONE',{f:1});box(.08,.55,.42,.92,'W',true,3);rect(.08+3/stW,.66,.42-3/stW,.92-3/stH,'RUST',{K:1500});for(let i=0;i<NC;i++)if(T[i]===I.RUST&&R()<.42)put(i,6,1500);box(.56,.55,.9,.92,'W',true,3);rect(.56+3/stW,.72,.9-3/stW,.92-3/stH,'Cu',{K:1600});rect(.66,.5,.8,.56,'Sn');},
 'Alkali metals and water':()=>{rect(0,.72,1,1,'H2O');['Li','Na','K','Rb','Cs'].forEach((k,q)=>{const x=.08+q*.18;rect(x,.1+q*.0,x+.05,.18,k);});},
 'Fission reactor':()=>{box(.2,.3,.8,.95,'STONE',true,4);rect(.2+4/stW,.42,.8-4/stW,.95-4/stH,'H2O');for(let q=0;q<5;q++){const x=.27+q*.1;rect(x,.5,x+.03,.88,'U',{f:1});if(q<4)rect(x+.055,.2,x+.07,.66,'B',{f:1});}rect(.48,.89,.52,.915,'Cf',{f:1});},
 'Thermite pour':()=>{rect(0,.92,1,1,'STONE',{f:1});rect(.3,.62,.7,.66,'Fe',{f:1});rect(.36,.36,.64,.62,'THERM');rect(.34,.3,.36,.62,'W',{f:1});rect(.64,.3,.66,.62,'W',{f:1});rect(.48,.28,.52,.35,'Mg',{K:900});rect(.1,.84,.9,.92,'H2O');},
 'Antimatter bottle':()=>{box(.4,.15,.6,.4,'WALL',false,3);rect(.4+3/stW,.25,.6-3/stW,.4-3/stH,'ANTI');rect(0,.8,1,1,'STONE',{f:1});rect(.1,.7,.9,.8,'Fe',{f:1});rect(.05,.55,.12,.7,'WOOD',{f:1});rect(.7,.6,.74,.7,'DILI',{f:1});},
 'Black hole':()=>{['Fe','SAND','Cu','STONE','Au','H2O'].forEach((k,q)=>rect(0,.94-q*.06,1,1-q*.06,k));rect(.495,.42,.505,.435,'RED',{K:700});},
 'Vibranium shield':()=>{rect(0,.9,1,1,'STONE',{f:1});box(.36,.55,.64,.9,'VIB',false,4);rect(.42,.78,.58,.9,'PLANT',{f:1});rect(.1,.76,.17,.9,'TNT',{f:1});rect(.83,.76,.9,.9,'TNT',{f:1});rect(.17,.88,.3,.9,'GUN');rect(.1,.66,.17,.76,'THERM',{K:1300});rect(.83,.56,.9,.66,'THERM',{K:1300});},
 'Grey goo outbreak':()=>{rect(0,.88,1,1,'STONE');rect(.1,.6,.3,.88,'WOOD',{f:1});rect(.4,.7,.6,.88,'Fe',{f:1});rect(.7,.65,.76,.88,'ADAM',{f:1});rect(.8,.7,.95,.88,'Cu',{f:1});rect(.48,.3,.52,.36,'GOO');},
 'Weather':()=>{setEnv(ENVS[6]);tick=1500;ambient();for(let i=0;i<NC;i++)K[i]=AMB[i/W|0];rect(0,.93,1,1,'STONE',{f:1});rect(.44,.88,1,.93,'SOIL');rect(.43,.86,.45,.93,'STONE',{f:1});rect(0,.8,.03,.93,'STONE',{f:1});rect(.03,.87,.43,.93,'H2O',{K:303});for(let q=0;q<9;q++)rect(.5+q*.055,.875,.5+q*.055+1/stW,.88,'SEED');for(let i=0;i<NC;i++)if(T[i]===SOIL)L[i]=2;for(let q=0;q<NC*.05;q++){const i=(Hh*(.12+R()*.6)|0)*W+(R()*W|0);if(!T[i])put(i,VAPR,K[i]);}},
 'Acid rain':()=>{setEnv(ENVS[6]);tick=1500;ambient();for(let i=0;i<NC;i++)K[i]=AMB[i/W|0];rect(0,.93,1,1,'STONE',{f:1});rect(.42,.9,1,.93,'SOIL');rect(.4,.88,.42,.93,'STONE',{f:1});rect(0,.8,.02,.93,'STONE',{f:1});rect(.02,.885,.4,.93,'H2O',{K:305});
   const u=1/stW,v=1/stH,put2=(x,w,h,k,o)=>rect(x,.9-h*v,x+w*u,.9,k,o);rect(.44,.9-26*v,.44+2*u,.93,'WALL');rect(.44+34*u,.9-26*v,.44+36*u,.93,'WALL');rect(.44,.9,.44+36*u,.93,'WALL');rect(.44+2*u,.9-22*v,.44+34*u,.9,'S');rect(.44+2*u,.9-23*v,.44+34*u,.9-22*v,'S',{K:900});rect(.57,.9,.86,.93,'STONE',{f:1});
   put2(.62,18,5,'LIME',{c:1});put2(.62+4*u,10,34,'LIME',{c:1});rect(.62+2*u,.9-44*v,.62+16*u,.9-34*v,'LIME',{c:1});put2(.735,12,40,'CONC',{c:1});put2(.82,8,40,'STEEL',{c:1});for(const x of [.87,.89,.91,.93,.95])rect(x,.9-22*v,x+2*u,.9,'PLANT',{f:1});for(let i=0;i<NC;i++)if(T[i]===SOIL)L[i]=2;
   for(let q=0;q<NC*.06;q++){const i=(Hh*(.12+R()*.5)|0)*W+(R()*W|0);if(!T[i])put(i,VAPR,K[i]);}},
 'Electric lab':()=>{rect(0,.94,1,1,'STONE',{f:1});const X=v=>stX+Math.round(v*stW),Y2=v=>stY+Math.round(v*stH),line=(...p)=>{for(let q=0;q+3<p.length;q+=2){const x0=X(p[q]),y0=Y2(p[q+1]),x1=X(p[q+2]),y1=Y2(p[q+3]);for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)if(!PART[T[y*W+x]]&&T[y*W+x]!==I.BATT){put(y*W+x,WIRE,airK());F[y*W+x]=1;}}},at=(x0,y0,x1,y1,k,l,a)=>{rect(x0,y0,x1,y1,k,{f:1});for(let y=Y2(y0);y<Y2(y1);y++)for(let x=X(x0);x<X(x1);x++){if(l!==undefined)L[y*W+x]=l;if(a)A[y*W+x]=a;}};
   // a switch and an electromagnet that lifts iron
   at(.03,.3,.06,.38,'BATT');at(.1,.31,.13,.37,'SWCH',0);at(.18,.3,.3,.42,'EMAG');line(.06,.34,.1,.34);line(.13,.34,.18,.34);rect(.17,.5,.31,.52,'GLASS',{f:1});rect(.18,.46,.23,.5,'Fe',{c:1});
   // a delay between two lamps
   at(.38,.08,.41,.16,'BATT');at(.45,.09,.49,.15,'LAMP');at(.55,.09,.59,.15,'DELY',90);at(.65,.09,.69,.15,'LAMP');line(.41,.12,.45,.12);line(.49,.12,.55,.12);line(.59,.12,.65,.12);
   // a heat sensor calls a lamp by Wi-Fi when the lava reaches it
   rect(.4,.8,.62,.83,'STONE',{f:1});rect(.4,.7,.42,.8,'STONE',{f:1});rect(.6,.7,.62,.8,'STONE',{f:1});rect(.44,.5,.56,.6,'SAND',{K:2600});at(.5,.76,.53,.8,'HSEN',900);at(.66,.74,.7,.8,'WIFI',undefined,3);line(.515,.8,.515,.86,.68,.86,.68,.8);at(.82,.2,.86,.26,'WIFI',undefined,3);at(.82,.32,.86,.38,'LAMP');line(.84,.26,.84,.32);
   // a sensor that sees water and sets off a charge
   rect(.8,.66,.98,.68,'GLASS',{f:1});rect(.8,.5,.82,.66,'GLASS',{f:1});rect(.96,.5,.98,.66,'GLASS',{f:1});at(.93,.6,.96,.66,'MSEN',WATER);line(.95,.66,.95,.84,.9,.84);at(.88,.82,.9,.86,'TERM');rect(.82,.8,.88,.88,'TNT',{f:1});},
 'Magnets':()=>{rect(0,.94,1,1,'STONE',{f:1});rect(.12,.62,.34,.69,'MAGN',{f:1});rect(.1,.86,.36,.94,'Fe');rect(.42,.86,.5,.94,'MAGN',{c:1});rect(.525,.86,.605,.94,'MAGN',{c:1});rect(.64,.9,.74,.94,'MAGN',{f:1});rect(.64,.82,.74,.86,'MAGN',{c:1});rect(.628,.68,.638,.94,'GLASS',{f:1});rect(.742,.68,.752,.94,'GLASS',{f:1});rect(.8,.72,.84,.85,'MAGN',{f:1});rect(.8,.89,.84,.94,'STEEL',{c:1});rect(.92,.89,.96,.94,'Cu',{c:1});},
 'Atomic test':()=>{rect(0,.88,1,1,'SAND');rect(0,.97,1,1,'STONE',{f:1});buildSel='Atomic bomb';const was=brush;brush=4;mouse.x=W>>1;mouse.y=Hh-stH*.12-27|0;placeBuild();brush=was;rect(.08,.74,.1,.88,'WOOD',{f:1});rect(.9,.74,.92,.88,'WOOD',{f:1});},
 'Empty chamber':()=>{}
};
SCENES['Light bench']=()=>{rect(0,.95,1,1,'STONE',{f:1});const X=v=>stX+Math.round(v*stW),Yq=v=>stY+Math.round(v*stH),u=stH/190,set=(x,y,a,c,p)=>{lasHand={x:X(x),y:Yq(y),a,c,p,on:[]};lasPut();lasHand=null;},fig=(k,f)=>{for(let y=stY;y<Hh;y++)for(let x=stX;x<stX+stW;x++)if(!T[y*W+x]&&f(x,y)){put(y*W+x,I[k],airK());F[y*W+x]=1;}},slant=(x,y,s)=>fig('MIRR',(a,b)=>abs((a-X(x))*s+(b-Yq(y)))<2.2&&abs(a-X(x))<9*u);
   {const cx=X(.27),cy=Yq(.24),r=27*u;fig('PRSM',(x,y)=>y<cy+r*.5&&y>cy-r+abs(x-cx)*1.732);set(.06,.34,-Math.atan2(Yq(.34)-cy-1,cx-r*.44-X(.06)),1,3);} // white light through a prism
   set(.62,.1,0,4,2);slant(.92,.1,-1);slant(.92,.34,1);slant(.7,.34,1);slant(.7,.5,-1);rect(.93,.46,.97,.54,'WOOD',{f:1}); // round the corners on mirrors, onto a piece of wood
   {const r=100*u,cy=Yq(.68),cx=X(.4)-r;fig('MIRR',(x,y)=>{const d=Math.hypot(x-cx,y-cy);return d>r-2.2&&d<r+2.2&&x>cx&&abs(y-cy)<30*u;});for(let q=-2;q<3;q++)set(.03,.68+q*.055,0,2,2);} // a hollow mirror gathers five beams
   box(.55,.66,.95,.95,'GLASS',true,2);rect(.55+2/stW,.7,.95-2/stW,.95-2/stH,'H2O');set(.5,.56,.62,6,2);};
//BUILDS
//MAPS
let yieldN=0,yieldR=0,nukes=0; // the last nuclear blast: grains of fuel split, and its reach
//GOALS
const wipe=()=>{calmTill=0;LPO.fill(LPA);funClear();wfNew=true;unpack();cordAt.clear();twist=[];rodIn=1;scram=false;power=watts=0;rxT=0;ripClear();tmFull=true;tmOn=tmHold=false;splashes.length=thrown.length=0;quake=null;QA=0;rocks=[];going=null;lumpOff=0;folk=[];gripped=null;shots=[];beams=[];foes=[];fronts=[];blastOn=null;embers=[];setStage();alloc(W,Hh);K.fill(airK());parts=[];rings=[];holeList.length=0;};
// a heavy core, fixed in place, with a glowing coat, and two planets, rock and ice. Each starts at just the speed that keeps it on a circle; the pull does the rest
SCENES['Mini solar system']=()=>{setEnv(ENVS[4]);pullS=1;showTug();label();const cx=stX+(stW>>1),cy=stY+(stH>>1),disc=(x,y,r,k,K0=293,f=0,vx=0,vy=0,r0=0)=>{for(let b=Math.ceil(y-r);b<=y+r;b++)for(let a=Math.ceil(x-r);a<=x+r;a++){const d=Math.hypot(a-x,b-y);if(d>r||d<r0||a<0||b<0||a>=W||b>=Hh)continue;const i=b*W+a;put(i,I[k],K0);F[i]=f;VX[i]=vx;VY[i]=vy;}};
  const top=Math.min(stH,stW)*.5-9,z=Math.min(2.2,Math.max(.8,top/111)); /* everything grows with the map */disc(cx,cy,2.3*z,'GCOR',4500,1);disc(cx,cy,7*z,'Th',4500,0,0,0,2.3*z+.01);let m=0;for(let i=0;i<NC;i++)if(T[i])m+=DN[T[i]];
  for(const [q,g,r,k,k2,h] of [[.5,.4,4.4,'Fe','STONE',293],[.97,4.1,5.4,'STONE','H2O',150]]){const R0=top*q,x=cx+Math.cos(g)*R0,y=cy+Math.sin(g)*R0,v=Math.sqrt(TUG*m/R0),u=Math.sin(g)*v,w=-Math.cos(g)*v;disc(x,y,r*z,k,h,0,u,w);if(k2!==k)disc(x,y,r*z,k2,h,0,u,w,r*z*.7);}};
SCENES['Fusion sun']=()=>{setEnv(ENVS[4]);pullS=1;showTug();label();const cx=stX+(stW>>1),cy=stY+(stH>>1),z=Math.min(1.5,Math.max(.8,Math.min(stW,stH)/200)),R0=Math.ceil(22*z);
  for(let y=-R0;y<=R0;y++)for(let x=-R0;x<=R0;x++){const d=Math.hypot(x,y),a=cx+x,b=cy+y;if(d>22*z||a<0||b<0||a>=W||b>=Hh)continue;const i=b*W+a;if(d<=3*z){put(i,I.GCOR,4500);F[i]=1;}else if(d<=3*z+1.5){put(i,I.CLON,293);F[i]=1;cloneSet(i,DEUT,11500);}else{put(i,PLAS,11500);A[i]=DEUT;}}};
const loadScene=n=>{goalOff();snap();wipe();setStage(n==='Weather'||n==='Acid rain');SCENES[n]();setView(Math.min(zMax(),W/stW),stX,stY);};

/* ---------- save ---------- */
const enc=a=>{const b=new Uint8Array(a.buffer);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s);};
const dec=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
// saves are squeezed: each layer is stored as (how many in a row, value), temperatures as the difference from the air at that height, to about 1%
const squeeze=(f,N0=NC)=>{let b=new Uint8Array(1<<16),n=0;const v=q=>{if(n+8>b.length){const o=b;b=new Uint8Array(o.length*2);b.set(o);}while(q>127){b[n++]=q&127|128;q>>>=7;}b[n++]=q;};let run=0,was=f(0);for(let i=0;i<=N0;i++){const q=i<N0?f(i):-1;if(q===was){run++;continue;}v(run);v(was);was=q;run=1;}return enc(b.slice(0,n));};
const swell=(s,n)=>{const b=dec(s),o=new Int32Array(n);let p=0,i=0;const v=()=>{let q=0,h=0,c;do{c=b[p++];q|=(c&127)<<h;h+=7;}while(c&128);return q;};while(p<b.length&&i<n){const r=v(),q=v();o.fill(q,i,i+r);i+=r;}return o;};
const zig=q=>q<0?-q*2-1:q*2,zag=q=>q&1?-(q+1)/2:q/2;
const pack=()=>mpStop()||blowEnd()||JSON.stringify({v:2,U:madeIn(),W,H:Hh,T:squeeze(i=>T[i]),F:squeeze(i=>F[i]),A:squeeze(i=>A[i]),K:squeeze(i=>{const a=Math.round(K[i]-AMB[i/W|0]),m=abs(a),s=m<120?m<2?1e9:2:m<1200?10:50;return m<2?0:zig(Math.round(a/s)*s);}),L:squeeze(i=>zig(Math.round(L[i]))),folk:folkCopy(folk).map(p=>{for(const k in p)if(typeof p[k]==='number')p[k]=Math.round(p[k]*100)/100;if(p.rag)p.rag=p.rag.map(q=>q.map(v=>Math.round((v||0)*100)/100));return p;}),env:ENVS.indexOf(env),emb:embers.map(e=>[...[e.x,e.y,e.vx,e.vy,e.k].map(v=>Math.round(v*100)/100),e.l,e.t,...(e.more||[])]),wx:{...wx,season:Math.round(wx.season*1000)/1000},atm,edges,tick:tick%9424,g:grav,tug:pullS});
function restore(w,h,t,k,l,c,f,a,bb,fk){const ox=(W-w)>>1,oy=Hh-h;wipe();calmTill=tick+40;if(fk)folk=folkCopy(fk).map(p=>{p.x+=ox;p.y+=oy;if(p.rag)for(const q of p.rag){q[0]+=ox;q[1]+=oy;}return p;}).filter(p=>p.x>1&&p.x<W-2);for(const p of folk){folkNo=Math.max(folkNo,p.id);p.away=0;}for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x+ox,Y=y+oy;if(X<0||Y<0||X>=W||Y>=Hh)continue;const i=Y*W+X,j=y*w+x;T[i]=M[t[j]]?t[j]:0;K[i]=k[j];L[i]=l[j];if(c)C[i]=c[j];F[i]=f[j];if(a)A[i]=a[j];if(bb)B[i]=bb[j];}
  // a wider world: whatever reached the old edge carries on to the new one, so ponds do not run out
  if(ox>0)for(let y=0;y<h;y++){const Y=y+oy;if(Y<0)continue;for(const [e,a,z] of [[ox,0,ox],[ox+w-1,ox+w,W]]){const j=Y*W+e,q=T[j];if(!q||PH[q]===3||stateOf(q,K[j],j)===3)continue;for(let x=a;x<z;x++){const i=Y*W+x;T[i]=q;K[i]=K[j];L[i]=L[j];A[i]=A[j];F[i]=F[j]?1:0;}}}}
const save=k=>{try{localStorage.setItem(k,pack());return true;}catch{return false;}};
const load=k=>{let t=null;try{t=localStorage.getItem(k);}catch{}return loadText(t);};
function loadText(text){try{const s=JSON.parse(text);if(!s)return false;goalOff();wx={...calmWx(),...s.wx||{}};setEnv(ENVS[s.env]||ENVS[0]);if(s.atm){setAtm(s.atm);showAtm();}if(s.tug!==undefined){pullS=s.tug;showTug();}if(s.g!==undefined)grav=s.g;if(s.v===2){setEdges(s.edges||0);if(s.tick){tick=s.tick;}const n=s.W*s.H,k=swell(s.K,n),oy=Hh-s.H;ambient();for(let i=0;i<n;i++)k[i]=zag(k[i])+AMB[Math.max(0,Math.min(Hh-1,(i/s.W|0)+oy))];const to=mapMade(s.U);if(s.edges===undefined)setEdges(0);restore(s.W,s.H,swell(s.T,n).map(t=>to[t]),k,swell(s.L,n).map(zag),null,swell(s.F,n),swell(s.A,n).map(a=>to[a]),null,s.folk);embers=(s.emb||[]).map(e=>({x:e[0]+((W-s.W)>>1),y:e[1]+oy,vx:e[2],vy:e[3],k:e[4],l:e[5],t:to[e[6]],more:e.slice(7).map(t=>to[t])}));for(let i=0;i<NC;i++)if(T[i]===MSEN&&isMade(abs(L[i])))L[i]=Math.sign(L[i])*(to[abs(L[i])]||WATER);return true;}restore(s.W,s.H,dec(s.T),new Int16Array(dec(s.K).buffer),new Int16Array(dec(s.L).buffer),null,dec(s.F),s.A&&dec(s.A));return true;}catch{return false;}}

/* ---------- controls ---------- */
const CAT={a:'#ff9d8a',e:'#ffc46b',t:'#b9c9f5',p:'#a9e0dc',m:'#d3dc8c',n:'#fff3a8',h:'#ffd257',g:'#e3bdf5',l:'#f7bcd2',c:'#f09ab6',u:'#c3c6d2'};
const CNAME={a:'Alkali metal',e:'Alkaline earth metal',t:'Transition metal',p:'Post-transition metal',m:'Metalloid',n:'Nonmetal',h:'Halogen',g:'Noble gas',l:'Lanthanide',c:'Actinide',u:'Superheavy element, properties predicted'};
const cel=k=>k>9e8?'':`${Math.round(k-273.15).toLocaleString('en-US').replace('-','−')} °C`;
const SN=['','solid','liquid','gas'];
function pos(z){ // row, column in the 18-column layout
  if(z===1)return[1,1];if(z===2)return[1,18];if(z>=57&&z<=71)return[9,z-54];if(z>=89&&z<=103)return[10,z-86];
  const st=[3,11,19,37,55,87];let r=0;while(r<5&&z>=st[r+1])r++;const n=z-st[r];
  return r<2?[r+2,n<2?n+1:n+11]:r<4?[r+2,n+1]:[r+2,n<2?n+1:n-13];}
let query='',tray='',hover=null;
const TOOLS={gin:['Gravity in','Hold the button to pull in everything under the brush and carry it with the mouse. Let go and it falls, or flies on if you were moving. Works on chunks, powders, liquids, people and animals. Fixed things stay put.'],gout:['Gravity out','Hold the button to push everything away from the mouse. Fixed things stay put.'],hot:['Heat','Warms whatever is under the brush.'],cold:['Cool','Chills whatever is under the brush.'],meteor:['Meteor','Click where it should land. The brush size sets its size; small ones burn up in the air on the way down, unless there is no air.'],twist:['Tornado','Click where it should touch down. The brush size sets how strong it is. It wanders about for half a minute or so.'],flip:['Flip switch','Click a switch to turn it on or off. Pointing at one and pressing F does the same.'],spark:['Spark','Electric spark. Sets off explosives and runs through metal.'],bolt:['Lightning','Click to call down a bolt.'],blow:['Pump air in','Hold it inside a sealed container and the pressure climbs until the walls give way. In the open it just blows. The pressure under the brush shows at the top right.'],suck:['Vacuum','Pulls air and gas out. In a sealed container it leaves a vacuum: fires go out and even cool water boils. In the open it only sucks things along.'],erase:['Erase','Clears whatever is under the brush. The right mouse button always does this.']};
// hovering over anything in the menus describes it before you click
const peekOn=(el,h)=>{el.addEventListener('pointerenter',()=>{hover=h;info();});el.addEventListener('pointerleave',()=>{if(hover===h){hover=null;info();}});el.addEventListener('focus',()=>{hover=h;info();});el.addEventListener('blur',()=>{if(hover===h){hover=null;info();}});};
const tipOf=k=>TOOLS[k]||LIFE[k]||[PTS[k][0],PTS[k][3]];
const chosen=()=>sel;
// what a material reacts with, read straight from the rules the simulation uses
const FAM=[['alkali metals','a'],['alkaline earth metals','e'],['lanthanides','l'],['actinides','c'],['transition metals','t']],meets=[];
const lower=n=>/[A-Z]/.test(n.slice(1))?n:n.toLowerCase();
function examples(t){ // balanced equations for the panel
  const out=[],kept=[0,1].map(i=>[T[i],A[i],L[i]]),add=e=>{if(e){const s=eqText(e);if(!out.includes(s)&&out.length<2)out.push(s);}};
  if(IG[t]&&burnt(t))add(equation([[t,0,0],[O,0,0]],burnt(t)));if(t===I.THERM)add(equation([[t,0,0]],[[26],[I.ASH,13]]));
  for(const u of [17,WATER,I.ACID,9,O,1,I.SALT,11,12,13,26,I.RUST,I.LYE,I.AQUA,I.NITRIC,I.HF,I.SAND,29,50,6,80]){if(out.length>1)break;const r=RX[t<<9|u];if(!r||!r.eq)continue;T[0]=t;T[1]=u;A[0]=A[1]=L[0]=L[1]=0;const o=r.eq(0,1);if(o)add(equation([kindOf(0),kindOf(1)],o));}
  kept.forEach((k,i)=>{[T[i],A[i],L[i]]=k;});return out;}
// how fast fire or a detonation travels through it, in real life
const SPEED=[];{const e=(k,a,b)=>{SPEED[I[k]]=[a,b];},f='Flame speed',d='Detonates at';e('TNT',d,'about 6,900 metres a second');e('NITRO',d,'about 7,700 metres a second');e('DCORD',d,'about 7,000 metres a second');e('GUN','Burns at','up to some 400 metres a second; it flashes, it does not detonate');
  e('H',f,'about 3 metres a second in air; mixed with pure oxygen it detonates at about 2,800');e('CH4',f,'about 0.4 metres a second in air; mixed with pure oxygen it can detonate at about 2,400');e('NH3',f,'about 0.07 metres a second in air');e('OIL',f,'about 0.4 metres a second in its vapour');e('WOOD',f,'creeps along it, around a millimetre a second or less');e('FUSE','Burns at','about a centimetre a second');}
function reactions(t){
  if(meets[t])return meets[t];const cold=new Set(),hot=new Set(),mix=new Set(),melts=new Set([I.ALLOY,I.SOFTAL,I.BRONZE,I.BRASS,I.SOLDER,I.NAK,I.GALIN,I.STAIN,I.STEEL,I.MAGN,I.AMAL]);
  for(let u=1;u<N;u++){const r=RX[t<<9|u]||RX[u<<9|t];if(!r||!M[u]||!M[u].tab)continue;const [m,z]=METAL[t]?[t,u]:[u,t];if(METAL[m]&&m<104&&[I.CHLO,I.BRINE,I.BROM,I.IODI].includes(z)&&!r.dk&&!r.boom&&EP[m]+.15>=1)continue; /* the noblest metals never push another one out of its salt */if(METAL[t]&&METAL[u]&&melts.has(r.a)&&melts.has(r.b)||t===26&&u===6||t===6&&u===26)mix.add(u);else if((r.min||0)>airK()+15)hot.add(u);else cold.add(u);}
  const say=set=>{const out=[],left=new Set(set),mm=metals.filter(m=>m<104&&m!==t);const n=mm.filter(m=>left.has(m)).length;
    if(n>mm.length*.6){const no=mm.filter(m=>!left.has(m));out.push(no.length&&no.length<=4?`every metal but ${no.map(m=>lower(M[m].name)).join(', ')}`:no.length?'most metals':'every metal');mm.forEach(m=>left.delete(m));}
    else for(const [name,c] of FAM){const l=mm.filter(m=>M[m].cat===c),g=l.filter(m=>left.has(m));if(g.length>3&&g.length>=l.length*.7){out.push((g.length<l.length?'most ':'')+name);g.forEach(m=>left.delete(m));}}
    const hal=[9,17,35,53].filter(m=>m!==t);if(hal.every(m=>left.has(m))){out.push(t===9||t===17||t===35||t===53?'the other halogens':'halogens (fluorine, chlorine, bromine, iodine)');hal.forEach(m=>left.delete(m));}
    const rest=[...left].sort((a,b)=>(a<=NZ)-(b<=NZ)).map(m=>lower(M[m].name));out.push(...rest.slice(0,9));return out.join(', ')+(rest.length>9?` and ${rest.length-9} more`:'');};
  const l=[];if(M[t].made){const e=UB[t]&&IG[t]&&equation([[t,0,0]],both(UB[t],{air:1}));if(e)l.push(['Burning',eqText(e)]);const q=UD[t]&&equation([[t,0,0]],UD[t][1]);if(q)l.push(['Heated to '+cel(UD[t][0]),eqText(q)]);}
  if(cold.size)l.push(['Reacts with',say(cold)]);if(hot.size)l.push(['When hot, also with',say(hot)]);if(mix.size)l.push(['Melts together with',say(mix)]);
  const ex=examples(t);if(ex.length)l.push(['Amounts',ex.join(';  ')]);
  if(FPT[t]&&BL[t]>ROOMT)l.push(['Flash point',`${M[t].made&&!M[t].def.vb?'about ':''}${cel(FPT[t])}: colder than that, it gives off too little vapour for a flame to run across it`]);
  if(LIM[t])l.push([VB[t]?'Vapour explodes when mixed':'Explodes when mixed',`${+(LIM[t][0]*100).toFixed(1)} to ${+(LIM[t][1]*100).toFixed(1)}% in air; richer than that it only burns at the edge`]);
  if(SPEED[t])l.push(SPEED[t]);
  if(EX[t])l.push(SEC[t]?['Goes off','only from the shock of another blast; lit, it burns']:['Goes off at',cel(EX[t][0])]);if(!EX[t]&&IG[t]&&IG[t]<8000)l.push([M[t].tab==='sf'?'Catches fire at':'Burns in air above',cel(IG[t])]);
  if(!l.length&&t!==FIRE)l.push(['Reacts with',M[t].tab==='sf'?'see above':'nothing in this game']);
  return meets[t]=l;}
// seven properties of a material as a web, over those of another one to compare it with. The figures are the ones the game itself runs on.
// Low values would vanish next to the highest ones, so a point sits at the square root of its share; the rings say which share they stand for
const expands=t=>PH[t]!==3&&PH[t]!==2&&t!==FIRE&&!HARD[t]&&M[t].tab!=='sf'&&(PH[t]===1?firm(M[t])!==null:M[t].ml>airK());let versus=26;const WEB=[['Melts at','4,000 °C',4273,m=>!PH[m.id]&&m.ml<8e9?[m.ml,cel(m.ml)]:0],['Heat to melt','2,000 J/g',2000,m=>{if(PH[m.id]||!(m.ml<8e9))return 0;const v=LF[m.id]*2*WM[m.id]/Math.max(.05,Math.min(25,m.den));return [v,`${Math.round(v)} J/g`];}],
  ['Conducts heat','500 W/m·K',500,m=>[TC[m.id],`${+TC[m.id].toPrecision(3)} W/m·K`]],['Expands','100 µm/m·K',100,m=>expands(m.id)?[GROW[m.id],`${+GROW[m.id].toPrecision(3)} µm/m·K`]:0],['Density','23 g/cm³',23,m=>[m.den,`${+m.den.toPrecision(3)} g/cm³`]],['Strength','2 × steel',2,m=>{const v=firm(m);return v===null?0:[v/STR[I.STEEL][0],firmText(v,m)];}],['Heat capacity','4.2 J/g·K',4.2,m=>[CP[m.id],`${+CP[m.id].toPrecision(3)} J/g·K`]]];
const webOf=t=>{const m=M[t];return m&&t!==FIRE&&!m.parts&&!HARD[t]&&m.tab!=='sf'&&m.den>0&&m.den<100?WEB.map(a=>a[3](m)):null;};
function web(t){const box=$('web'),v=webOf(t);box.hidden=!v;$('cmpb').hidden=!v||!!isMade(t);if(!v)return;$('cmpb').textContent=t===versus?'Comparing':'Compare';$('cmpb').setAttribute('aria-pressed',t===versus);$('cmpb').onclick=()=>{versus=t===versus&&t!==26?26:t;web(t);};
  box.innerHTML='<svg></svg>';const NS=box.firstChild.namespaceURI,el=(n,a,txt)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(txt!==undefined)e.textContent=txt;return e;},X=165,Y=96,Q=62,NW=WEB.length,at=(q,r)=>[X+Q*r*Math.sin(q*2*Math.PI/NW),Y-Q*r*Math.cos(q*2*Math.PI/NW)],ring=f=>f.map((r,q)=>at(q,r).map(z=>z.toFixed(1)).join()).join(' ');
  const other=versus!==t&&M[versus]?webOf(versus):null,far=(a,q)=>a[q]?Math.min(1,Math.sqrt(a[q][0]/WEB[q][2])):0,svg=el('svg',{viewBox:'0 0 330 208',role:'img'}),nm=M[t].name;
  svg.setAttribute('aria-label',nm+': '+WEB.map((a,q)=>a[0]+' '+(v[q]?v[q][1]:'none')).join(', '));
  for(const r of [.05,.25,.5,.75,1])svg.append(el('polygon',{points:ring(Array(NW).fill(Math.sqrt(r))),class:r===1?'rim':'ring'}));for(let q=0;q<NW;q++){const [a,b]=at(q,1);svg.append(el('line',{x1:X,y1:Y,x2:a,y2:b,class:'ring'}));}
  const shape=(a,c)=>{svg.append(el('polygon',{points:ring(WEB.map((_,q)=>far(a,q))),class:'area '+c}));for(let q=0;q<NW;q++)if(a[q]){const [x,y]=at(q,far(a,q));svg.append(el('circle',{cx:x,cy:y,r:c==='this'?4:3,class:'dot '+c}));}};
  if(other)shape(other,'that');shape(v,'this');for(const r of [.25,.5])svg.append(el('text',{x:X+3,y:Y-Q*Math.sqrt(r)*.985+3,class:'tick'},r*100+'%'));
  const key=el('g',{}),say=q=>{key.replaceChildren();if(q>=0){key.append(el('text',{x:X,y:202,'text-anchor':'middle',class:'key'},`${WEB[q][0]}: ${v[q]?v[q][1]:'none'}${other?`, ${lower(M[versus].name)} ${other[q]?other[q][1]:'none'}`:''}`));return;}
    if(!other){key.append(el('text',{x:X,y:202,'text-anchor':'middle',class:'key'},'Others are compared to this one'));return;}const short=n=>n.length>18?n.slice(0,17)+'…':n;
    key.append(el('circle',{cx:X-129,cy:198,r:4,class:'dot this'}),el('text',{x:X-121,y:202,class:'key'},short(nm)),el('circle',{cx:X+19,cy:198,r:4,class:'dot that'}),el('text',{x:X+27,y:202,class:'key'},short(M[versus].name)));};
  WEB.forEach((a,q)=>{const [x,y]=at(q,1),s=q===0?'middle':x>X?'start':'end',dx=q===0?0:x>X?8:-8,ty=q===0?y-17:y>Y+Q*.8?y+4:y-2;svg.append(el('text',{x:x+dx,y:ty,'text-anchor':s,class:'name'},a[0]),el('text',{x:x+dx,y:ty+12,'text-anchor':s,class:'max'},a[1]));
    const [hx,hy]=at(q,.82),h=el('circle',{cx:hx,cy:hy,r:23,class:'hit'});h.addEventListener('pointerenter',()=>say(q));h.addEventListener('pointerleave',()=>say(-1));svg.append(h);});
  say(-1);svg.append(key);box.replaceChildren(svg);}
function starShow(){$('starb').hidden=tool||isMade(sel)||sel>=N;$('starb').textContent=favs.includes(M[sel]?.key)?'★ Favorite':'☆ Favorite';$('starb').setAttribute('aria-pressed',favs.includes(M[sel]?.key));}
function info(){starShow();$('web').hidden=$('cmpb').hidden=true;
  let peek=hover||(tray==='life'?{name:'Life',icon:'☺',tip:LIFE[tool]?LIFE[tool][1]:'People live by themselves: they wander, talk, climb and swim, and run from what is dangerous. Doors and ladders for them are in the Builds menu. Point at someone in the world to see how they are.'}:tray==='make'?making||{name:'Create a material',icon:'+',tip:'Click elements to add them, or type a name or formula, like CH3NO2. The game tells you whether it is a real compound, and what it does.'}:null);if(peek&&peek.def){makeUp(PV,peek.def);if(making&&making.t===PV)queueMicrotask(()=>{if(!hover&&made&&made.def)makeUp(PV,made.def);});peek={t:PV};}
  if(peek&&peek.tip){$('sym').style.background='#d3defc';$('sym').style.fontSize='';$('sym').textContent=peek.icon||'?';$('nm').textContent=peek.name;$('st').textContent='';$('fx').textContent=peek.tip;$('props').replaceChildren();$('meets').textContent='';return;}
  if(!peek){$('now').querySelector('i').style.background=tool&&tool!=='build'?'#fff':tool?'#d3defc':`rgb(${M[chosen()].col})`;$('now').querySelector('span').textContent=tool==='build'?buildSel:tool?tipOf(tool)[0]:M[chosen()].name;}
  const buildSel0=peek?peek.build:tool==='build'?buildSel:'';if(!peek&&tool&&tool!=='build'){$('sym').style.background='#d3defc';$('sym').style.fontSize='';$('sym').textContent='✦';$('nm').textContent=tipOf(tool)[0];$('st').textContent='';$('fx').textContent=tipOf(tool)[1];$('props').replaceChildren();$('meets').textContent='';return;}
  if(buildSel0){$('sym').style.background='#d3defc';$('sym').textContent='⚒';$('nm').textContent=buildSel0;$('st').textContent='Click in the chamber to place it. Brush size sets how big it is.';$('fx').textContent=BUILDS[buildSel0][2];$('props').replaceChildren();$('meets').textContent='';return;}
  const sel=peek?peek.t:chosen(),m=M[sel];$('sym').style.background=m.tab==='el'?CAT[m.cat]:`rgb(${m.col.map(c=>c*.55+115|0)})`;$('sym').innerHTML='';
  $('sym').append(m.sym);$('sym').style.fontSize=m.sym.length>4?Math.max(9,Math.floor(100/m.sym.length))+'px':'';if(sel<=NZ){const s=document.createElement('small');s.textContent=sel;$('sym').append(s);}
  $('nm').textContent=m.name+(m.made&&m.name!==m.sym?`, ${m.sym}`:'');if(m.parts){$('st').textContent='';$('fx').textContent=m.fact;$('props').replaceChildren();$('meets').textContent='';return;}
  const bits=[];if(sel<=NZ)bits.push(CNAME[m.cat]);
  if(!PH[sel])bits.push(m.bl<=m.ml?`turns to gas at ${cel(m.ml)}`:m.ml<2?`boils ${cel(m.bl)}`:m.bl>=8.9e9?`melts ${cel(m.ml)}`:`melts ${cel(m.ml)}, boils ${cel(m.bl)}`);
  if(sel<=NZ&&RD[sel])bits.push(sel===43||sel===61||sel>=84?`decays to ${M[decayTo(sel)].name.toLowerCase()}`:'');
  if(m.breaks)bits.push(`breaks down at ${cel(m.breaks)}`);if(m.gl&&(m.gl.ml||m.gl.bl)&&m.def.k==='real'&&bits[0]&&m.gl.ml)bits[0]+=' (estimated)';
  $('st').textContent=bits.filter(Boolean).join(' · ');$('meets').replaceChildren(...reactions(sel).flatMap(([a,b],n)=>{const x=document.createElement('b');x.textContent=a+' ';return [n?'   ':'',x,b+'.'];}));$('fx').textContent=m.fact;
  const t=sel,l=[];if(m.den>0&&m.den<100)l.push(['Density',`${+m.den.toPrecision(3)} g/cm³`]);if(t!==FIRE&&!HARD[t]&&m.tab!=='sf'){l.push(['Specific heat',`${m.made?'about ':''}${+CP[t].toPrecision(3)} J/g·K`],['Conducts heat',`${m.made?'about ':''}${+TC[t].toPrecision(3)} W/m·K`]);}
  if(STR[t]&&m.phase!==3&&m.phase!==2&&!FIX[t]&&!(m.ml<150))l.push([m.ml<airK()&&m.ml>0?'Strength when frozen':'Strength',STR[t][0]>1e8?'unbreakable':(STR[t][0]>=120000?'very high':STR[t][0]>=60000?'high':STR[t][0]>=18000?'medium':STR[t][0]>=3000?'low':'very low')+(t===I.STEEL?'':`, ${firmText(STR[t][0],m)}`)],['When overloaded',STR[t][0]>1e8?'holds':METALLIC[t]&&DUC[t]>=8&&STR[t][0]*5<SOFTY?'squashes and moulds':DUC[t]>=35?'bends a lot':DUC[t]>=12?'bends, then breaks':DUC[t]>=3?'bends slightly':'snaps']);
  if(firm(m)!==null||t===WATER){if(t!==WATER&&expands(t))l.push(['Expands',`${m.made?'about ':''}${+GROW[t].toPrecision(3)} µm/m per °C`]);const v=slickOf(t,t===WATER?268:airK());l.push([t===WATER?'Grip as ice':'Grip',`${v<.15?'slippery':v<.35?'low':v<.7?'medium':'high'}, ${+v.toPrecision(2)} on steel`]);}
  if(t!==FIRE&&!m.phase&&!(m.den>100)){const s=stateOf(t,airK());if(s!==3){const g=Math.min(.9,DN[t]/(t===82?5:26)),n=FIS[t]?'splits':ABS[t]>=.4?'absorbs well':[WATER,I.STONE,I.WOOD,I.PLANT,I.SOIL,I.BRINE,I.OIL].includes(t)?'slows and absorbs':t===82||t===83||t===74||t===26?'bounces':'mostly passes';l.push(['Gamma rays',g>.6?'blocks':g>.25?'weakens':'mostly passes'],['Neutrons',n]);}}
  if(!PH[t]||PH[t]===2){if(m.ml<8e9&&m.bl>m.ml||PH[t]===2){const k=Math.max(ML[t],airK()),v=viscAt(t,k);l.push(['Viscosity'+(k>airK()+5?' when melted':''),`${VSE[t]?'about ':''}${v>=1000?Math.round(+v.toPrecision(2)).toLocaleString('en'):+v.toPrecision(2)} mPa·s`]);}}
  if(ECD[t]>=.01)l.push(['Conducts electricity',`${ECE[t]?'about ':''}${+ECD[t].toPrecision(3)} MS/m`]);else if(!PH[t]||PH[t]===1)l.push(['Conducts electricity',t===WATER?'barely':t===I.BRINE?'a little':t===14||t===32?'when warm':CD[t]&&!NOBLE[t]?'yes':'no']);
  if(MJ[t]){const [v,w]=MJ[t],n=v>=1e9?`${+(v/1e9).toPrecision(2)} billion`:v>=1e6?`${+(v/1e6).toPrecision(2)} million`:String(v);l.push([{x:'Explosive energy',b:'Energy when burned',f:'Energy if all of it splits',a:'Energy with matter'}[w],`${n} MJ/kg`]);if(w==='x'&&t!==I.TNT)l.push(['Against TNT',`${(v/4.2).toFixed(1)} × by weight`]);}
  if(FERRO[t])l.push(['Magnetic',t===MAGN?'permanent magnet':`below ${cel(CURIE[t])}`]);
  if(!PH[t]&&Math.abs(LPA)>.3&&m.bl<8e9){const b=boilAt(t,LPA);l.push([`At ${atmText(atm)}`,b<=meltAt(t,atm)?`turns to gas at ${cel(b)}`:`boils ${cel(b)}`]);}
  web(sel);$('props').replaceChildren(...l.map(([a,b])=>{const d=document.createElement('div'),x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=b;d.append(x,y);return d;}));}
function pick(t){sel=t;used(t);tool='';hover=null;info();marks();}
function marks(){stampBar();document.querySelectorAll('#pal button,#eltab button,#quick button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b?tool==='build'&&b.dataset.b===buildSel:!tool&&+b.dataset.t===sel));document.querySelectorAll('#tools button,#parts button,#life button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===tool));}
const seg=(el,opts,get,set)=>{const e=$(el);e.innerHTML='';for(const [k,n] of opts){const b=document.createElement('button');b.textContent=n;b.dataset.k=k;const role=el==='tabs';if(role)b.setAttribute('role','tab');b.onclick=()=>{set(k);sync();};e.append(b);}
  const sync=()=>[...e.children].forEach(b=>b.setAttribute(el==='tabs'?'aria-selected':'aria-pressed',b.dataset.k===get()));sync();};
//NOTES
//MENU
//STAMPS
//FOLDER
for(const k in TOOLS){if(k==='copy'||k==='cut'||k==='stamp')continue;const b=document.createElement('button');b.dataset.k=k;b.textContent=TOOLS[k][0];peekOn(b,{name:TOOLS[k][0],tip:TOOLS[k][1],icon:'✦'});b.onclick=()=>{tool=k;openTray('');marks();};$('tools').append(b);}
for(const k in PTS){const b=document.createElement('button'),i=document.createElement('i');i.style.background=`rgb(${PTS[k][2]})`;b.dataset.k=k;b.append(i,PTS[k][0]);peekOn(b,{name:PTS[k][0],tip:PTS[k][3],icon:'•'});b.onclick=()=>{tool=k;openTray('');marks();};$('parts').append(b);}
for(const k in LIFE){const b=document.createElement('button');b.dataset.k=k;b.textContent=LIFE[k][0];peekOn(b,{name:LIFE[k][0],tip:LIFE[k][1],icon:'☺'});b.onclick=()=>{tool=k;openTray('');marks();};$('life').append(b);}castWire();
seg('aim',[['all','Every way'],['left','←'],['up','↑'],['down','↓'],['right','→']],()=>aim,k=>aim=k);
const atmText=v=>v<=1e-5?'vacuum':(v<.1?v.toPrecision(1):v<10?+v.toFixed(1):Math.round(v).toLocaleString('en-US'))+' atm';
function showAtm(){$('atm').value=Math.log10(atm);$('atmv').textContent=atmText(atm);$('atm').setAttribute('aria-valuetext',atmText(atm));}
function showTug(){$('tug').value=pullS;$('tugv').textContent=pullS?+pullS.toFixed(1)+'×':'off';}
$('tug').oninput=e=>{pullS=+e.target.value;showTug();AW.fill(30);};
$('atm').oninput=e=>{let v=+e.target.value;if(Math.abs(v)<.12)v=0;setAtm(v<=-5?1e-6:10**v);$('atmv').textContent=atmText(atm);info();};
const setBrush=(n,w=n,h=n)=>{const c=v=>Math.max(0,Math.min(60,Math.round(v*2)/2));bw=c(w);bh=c(h);brush=Math.max(bw,bh);$('size').value=brush;$('sizev').textContent=bw===bh?`${bw*2+1} px`:`${bw*2+1} × ${bh*2+1}`;brushShow();};
const SHAPES=[['circle','●'],['square','■'],['triangle','▲']];
const setShape=k=>{shape=k;const q=SHAPES.find(q=>q[0]===k);$('shape').textContent=q[1];$('shape').setAttribute('aria-label','Brush shape: '+k);$('shape').title='Brush shape: '+k+' (Tab)';brushShow();};
$('shape').onclick=()=>setShape(SHAPES[(SHAPES.findIndex(q=>q[0]===shape)+1)%3][0]);
$('size').oninput=e=>setBrush(+e.target.value);
const VIEWS=['Normal','Heat','Pressure','Stress','Magnetism','Acidity'],setData=n=>{heatView=n%6;for(const b of $('view').children)b.setAttribute('aria-pressed',+b.dataset.k===heatView);};
VIEWS.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.dataset.k=i;b.onclick=()=>setData(i);$('view').append(b);});setData(0);
$('zin').onclick=()=>zoomAt(1.5,view.x+W/view.z/2,view.y+Hh/view.z/2);$('zout').onclick=()=>zoomAt(1/1.5,view.x+W/view.z/2,view.y+Hh/view.z/2);$('zoom').onclick=()=>setView(1,0,0);
let cells=400000;try{cells=+localStorage.getItem('pp-size')||cells;}catch{}cells=+new URLSearchParams(location.search).get('size')||cells;cells=Math.min(cells,1200000);
$('wsize').value=cells;$('wsize').onchange=e=>{cells=+e.target.value;try{localStorage.setItem('pp-size',cells);}catch{}e.target.blur();fit();};
LOOKS.forEach((n,i)=>$('look').add(new Option(i?n:'Standard look',i)));
const setLook=n=>{look=n;if(n&&!glx&&!glTried)initGL();if(n&&!glx){look=0;say('This PC could not start the shaders');}$('look').value=look;try{localStorage.setItem('pp-look',look);}catch{}};
$('look').onchange=e=>{setLook(+e.target.value);e.target.blur();};
const pause=v=>{if(!v&&goal&&goal.phase==='build'){goalGo();return;}if(!v)tmEnd();paused=v;$('play').textContent=v?'Play':'Pause';$('play').setAttribute('aria-pressed',v);};
$('play').onclick=()=>pause(!paused);const oneStep=()=>{if(goal&&goal.phase==='build')return;tmEnd();pause(true);step();tmMark();};$('step').onclick=oneStep;
const doUndo=()=>{if(goal&&goal.phase!=='build')return;const u=undo.pop();if(u)restore(...u);};
$('undo').onclick=doUndo;$('clear').onclick=()=>{if(goal){goalLoad(goal.n);return;}snap();wipe();};
for(const n in SCENES)$('scene').add(new Option(n,n));
for(const n in MAPS)$('maps').add(new Option(n,n));$('maps').onchange=e=>{if(e.target.value)loadMap(e.target.value);e.target.value='';e.target.blur();};
$('scene').onchange=e=>{if(e.target.value)loadScene(e.target.value);e.target.value='';e.target.blur();};
ENVS.forEach((e,i)=>$('env').add(new Option(e.n,i)));
function setEnv(e){env=e;if(!e.sky){wx.season=-1;wx.run=false;wx.rain=0;}grav=e.g;setAtm(e.p);showAtm();$('env').value=ENVS.indexOf(e);label();if(T){ambient();for(let i=0;i<NC;i++)if(!T[i])K[i]=AMB[i/W|0];}wxShow();}
$('env').onchange=e=>{setEnv(ENVS[e.target.value]);e.target.blur();};
function setEdges(v){edges=v;AW.fill(30);document.querySelectorAll('#sides button').forEach(b=>b.setAttribute('aria-pressed',!!(v&+b.dataset.e)));}
document.querySelectorAll('#woes button[data-q]').forEach(b=>b.onclick=()=>{if(b.dataset.q==='m')shower=14;else startQuake(+b.dataset.q);openTray('');});
document.querySelectorAll('#sides button').forEach(b=>b.onclick=()=>setEdges(edges^+b.dataset.e));
function label(){$('gravs').value=String(Math.sign(grav));}
$('gravs').onchange=e=>{grav=+e.target.value;label();e.target.blur();if(!grav)say(pullS>0?'Gravity is off. Every particle now pulls on every other':'Gravity is off, and so is the pull between particles');};
let msg='',msgT=0;const say=s=>{msg=s;msgT=120;};
$('more').onchange=e=>{const v=e.target.value;if(v==='save')say(save('pp-slot')?'Chamber saved':'Could not save on this device');if(v==='load'){snap();if(!load('pp-slot')){undo.pop();say('No saved chamber yet');}}label();e.target.value='';e.target.blur();};
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='z')zHeld=false;if(k==='r')tmHold=false;rideKey(k,false);});addEventListener('blur',()=>{zHeld=tmHold=false;firing=0;for(const k in held4)delete held4[k];padSum();});
for(const n of ['pointerdown','keydown'])addEventListener(n,hearOn,true);document.addEventListener('visibilitychange',()=>{if(au&&!au.off)document.hidden?au.ac.suspend():au.ac.resume();});
$('vol').oninput=e=>setVol(e.target.value/100,false);$('mute').onclick=()=>setVol(vol||.7,!(mute||!vol));{let v=[.7,false];try{v=JSON.parse(localStorage.getItem('pp-vol'))||v;}catch{}setVol(+v[0],!!v[1]);}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type!=='range'&&e.key!=='Escape'||e.altKey||e.target.tagName==='SELECT'||e.target.type==='range')return;const k=e.key.toLowerCase();if(rideId&&!e.ctrlKey&&!e.metaKey&&rideKey(k,true)){e.preventDefault();return;}
  if(k===' '){e.preventDefault();pause(!paused);}else if(k==='z'&&(e.ctrlKey||e.metaKey)){e.preventDefault();if(!mouse.down)doUndo();}else if(e.ctrlKey||e.metaKey){if('+-=0'.includes(k))e.preventDefault();else if('cxv'.includes(k)&&!goal){e.preventDefault();stampTool(k==='c'?'copy':k==='x'?'cut':'stamp');}}else if(tool==='stamp'&&(k==='r'||k==='x'))stampSpin(k==='x');else if((tool==='stamp'||tool==='copy'||tool==='cut')&&k==='escape'&&!tray)stampStop();else if(k==='z')zHeld=true;else if(k==='m')$('mute').click();else if(k==='q'&&!goal)openTray(tray?'':'mat');else if(k==='k'&&!goal)openTray(tray==='bu'?'':'bu');else if(k==='[')setBrush(0,bw-.5,bh-.5);else if(k===']')setBrush(0,bw+.5,bh+.5);else if(k==='.')oneStep();else if(k==='r'){if(!e.repeat)tmHold=true;}else if(k==='t'){const q=RATES.findIndex(v=>v[0]===speed);setSpeed(RATES[(q<0?3:q+RATES.length-1)%RATES.length][0]);}else if(k==='f'&&(!goal||goal.g.tools?.includes('flip')))flip(mouse.y*W+mouse.x);else if(k==='h')setData(heatView+1);else if(k==='escape')openTray('');else if(k==='tab'){e.preventDefault();$('shape').click();}else if(k==='l')$('look').focus();else if(k.startsWith('arrow')){e.preventDefault();const d=W/view.z*.08;setView(view.z,view.x+(k==='arrowright'?d:k==='arrowleft'?-d:0),view.y+(k==='arrowdown'?d:k==='arrowup'?-d:0));}else if(k==='='||k==='+')$('zin').click();else if(k==='-')$('zout').click();else if(k==='e'){tool=tool==='erase'?'':'erase';hover=null;info();marks();}});

//ALLOY
//CREATE
//MAKER
/* ---------- main loop ---------- */
function fit(){const b=$('stage').getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.max(1,b.width*dpr);cv.height=Math.max(1,b.height*dpr);
  const cell=Math.max(b.width<500?2:.8,Math.sqrt(b.width*b.height/(b.width<500?44000:cells))),w=Math.max(40,Math.floor(b.width/cell)),h=Math.max(30,Math.floor(b.height/cell));
  if(w===W&&h===Hh)return;const old=T&&[W,Hh,...[T,K,L,C,F,A,B].map(a=>a.slice()),folkCopy(folk)];alloc(w,h);if(old)restore(...old);resizeBuffers();setStage();setView(view.z,view.x,view.y);if(goal){goalLoad(goal.n);say('The window changed size, so the challenge starts over');}}
wxInit();alloc(1,1);T=null;fit();setEnv(ENVS[0]);info();$('tray').hidden=true;
if(!load('pp-auto')){loadScene('Neon and lava');undo.length=0;}
const ro=new ResizeObserver(fit);ro.observe($('stage'));
const autosave=()=>{if(!goal)save('pp-auto');};addEventListener('pagehide',autosave);setInterval(autosave,60000);
let last=0,debt=0,slow=0,told=false,fpsN=0,fpsS=0,fpsT=0,fpsOn=false;
const setFps=v=>{fpsOn=v;$('fps').hidden=!v;$('fpsb').setAttribute('aria-pressed',v);try{localStorage.setItem('pp-fps',v?1:0);}catch{}};$('fpsb').onclick=()=>setFps(!fpsOn);
const mini=$('mini'),mx=mini.getContext('2d');
function miniMap(){const on=view.z>1.2;mini.hidden=!on;if(!on||frameNo%6)return;const w=mini.width=200,h=mini.height=Math.round(200*Hh/W);mx.drawImage(buf,0,0,w,h);if(gasBox)mx.drawImage(gasC,0,0,w,h);mx.strokeStyle='#fff';mx.lineWidth=1.5;mx.strokeRect(view.x/W*w,view.y/Hh*h,w/view.z,h/view.z);}
{const go=e=>{const b=mini.getBoundingClientRect();setView(view.z,(e.clientX-b.left)/b.width*W-W/view.z/2,(e.clientY-b.top)/b.height*Hh-Hh/view.z/2);};mini.addEventListener('pointerdown',e=>{e.preventDefault();mini.setPointerCapture(e.pointerId);go(e);});mini.addEventListener('pointermove',e=>{if(e.buttons)go(e);});}
// slow motion takes fewer steps a second; each step is still the same physics, so what happens is the same, only slower to watch
const RATES=[[.05,'1/20'],[.125,'1/8'],[.33,'1/3'],[1,'Normal'],[2,'Fast']],setSpeed=v=>{speed=v;debt=0;for(const b of $('rate').children)b.setAttribute('aria-pressed',+b.dataset.v===v);if(v!==1)say(v===2?'Fast':`Slow motion, ${RATES.find(q=>q[0]===v)[1]} speed`);};
for(const [v,n] of RATES){const b=document.createElement('button');b.textContent=n;b.dataset.v=v;b.setAttribute('aria-pressed',v===1);b.onclick=()=>setSpeed(v);$('rate').append(b);}
let tmD=null;const tmMark=()=>{if(!tmD||tmD.length!==NT)tmD=new Uint8Array(MEMO.buffer,MAP.at.TMD,NT);for(let t=0;t<NT;t++)if(RUN[t]===1||HRUN[t]===1)tmD[t]=1;if((tick%TMN===0||!tmSh)&&!mpc.n)tmTake();};
{const b=$('back');b.onpointerdown=e=>{if(e.button)return;b.setPointerCapture(e.pointerId);tmHold=true;};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{tmHold=false;};
 $('when').oninput=e=>{pause(true);tmGo(Math.round(-e.target.value/TMN));};}
const tmShow=()=>{if(tray!=='world'&&!tmOn)return;const w=$('when'),n=tmPast.length+tmAhead.length;if(document.activeElement!==w||!tmOn){w.min=-n*TMN;w.value=-tmAhead.length*TMN;}else w.min=-n*TMN;$('whenv').textContent=tmOn?`${tmAgo().toFixed(1)} s ago`:`${(n*TMN/60).toFixed(0)} s kept`;};
function frame(now){requestAnimationFrame(frame);const dt=Math.min(50,now-last);last=now;
  if(mouse.down){tmEnd();stroke();}
  if(tmHold){if(frameNo%2===0&&tmBegin()&&!tmBack())say('That is as far back as it goes');}else if(tmOn&&!paused)tmEnd();
  if(!paused&&!tmHold){debt+=dt/16.7*speed;let n=0;const t0=performance.now();if(mpc.n){debt=0;for(let q=dt/16.7*speed;q>0&&mpc.n;q--){if(!mpc.on)mpBegin();if(mpc.on)mpRun(Math.ceil(mpc.turns*Math.min(1,q)),11);if(mpc.on&&mpc.left>0)break;step();tmMark();fpsS++;if(performance.now()-t0>11)break;}}else while(debt>=1&&n++<3&&(n===1||performance.now()-t0<11)){step();tmMark();debt--;fpsS++;}if(debt>1)debt=0;if(speed<1&&(blastOn||fronts.length))fastPart(Math.min(.99,debt));/* slow motion shows them on their way */
    slow=slow*.98+(performance.now()-t0>26?.02:0);if(slow>.8&&!told&&cells>50000){told=true;say('Running slowly? World menu: choose the small world.');msgT=400;}}
  {const on=mouse.in&&(tool==='blow'||tool==='suck');$('atmh').hidden=!on;if(on){const c=CI[Math.max(0,Math.min(Hh-1,mouse.y))*W+Math.max(0,Math.min(W-1,mouse.x))],p=PT[c];$('atmh').textContent=(SHUT[c]?'Sealed in: ':'Open air: ')+(p<.1?p.toFixed(3):p<10?p.toFixed(1):Math.round(p))+' atm';}}
  rxShow(now);goalShow(now);tmShow();sound(!paused&&!tmHold);draw();miniMap();fpsN++;if(now-fpsT>=500){if(fpsOn){const q=1000/(now-fpsT),f=Math.round(fpsN*q);$('fps').textContent=`${f} FPS${crew.on?`, ${helpers.length+1} cores`:''}`+(paused?', paused':`, world at ${Math.min(999,Math.round(fpsS*q/.6))}% speed`);}fpsN=fpsS=0;fpsT=now;}
  if(msgT-->0)$('probe').textContent=msg;
  else if(mouse.in&&mouse.x>=0&&mouse.y>=0&&mouse.x<W&&mouse.y<Hh){const i=mouse.y*W+mouse.x,t=T[i],who=folk.length&&personAt(view.x+mouse.wx,view.y+mouse.wy,2);if(who)$('probe').textContent=aboutFolk(who);else $('probe').textContent=(t?nameOf(i)+(PH[t]?'':`, ${SN[stateOf(t,K[i],i)]}`):AIRM?'Air':'Vacuum')+`, ${cel(K[i])}, ${atmText(PT[CI[i]])}`;}else $('probe').textContent='';}
$('rodr').oninput=e=>{tmEnd();rodIn=1-e.target.value/100;rxSet();};$('scram').onclick=()=>{tmEnd();scram=!scram;if(!scram)rodIn=1;rxSet();};
try{setLook(Math.max(0,Math.min(LOOKS.length-1,+localStorage.getItem('pp-look')||0)));}catch{}
{let v=true;try{v=localStorage.getItem('pp-fps')!=='0';}catch{}setFps(v);}
requestAnimationFrame(frame);
setBrush(4);setShape('circle');
window.game={burst:(x,y,r,js)=>gasBlow(x,y,r,js),get glides(){return gl1;},get swrl(){return SWRL;},OWED,mpc,mpStop,MPF,setSpeed,STR,strength,yieldOf,hire,PARC,crew,get aloft(){let n=0;for(const e of embers)n+=1+(e.more?e.more.length:0);return n;},get lake(){return{rounds:NUM[114],pockets:NUM[119]};},get fused(){return fused;},get smashed(){return smashed;},launch,tug:{get k(){return pullS;},set k(v){pullS=v;},get on(){return pullOn;},get f(){return{GFX,GFY,PLM,PW,PH2};},at:(x,y)=>{fieldAt(x,y);return[fldX,fldY];}},fuels:{get flow(){return{AU,AV,AP,RP,FXN,FYN,PW};},list:FUELS,place:n=>placeFor(FUELS.find(d=>d.n===n)),VB,FPT,SLM,IG,vap:vapOf,visc:viscAt,runny},get embers(){return embers;},fluid:{get wet(){return WET;},get e(){return WE;},get u(){return WU;},get v(){return WV;},get how(){return wfHow;},get ms(){return wfMs;},get vm(){return wfVm;}},laser:{get lines(){return lines;},get spots(){return spots;},get all(){return las;},waves:WAVES,n:(k,q)=>k==='PRSM'?1.62+.06*WSP[q]:k==='GLASS'?1.52+.008*WSP[q]:1.333+.006*WSP[q],set:SET[LASR],find:()=>{const l=[];for(let i=0;i<NC;i++)if(T[i]===LASR)l.push(i);lasFind(l);},shine:lasShine,put(x,y,a,c,p){lasHand={x,y,a,c,p,on:[]};lasPut();lasHand=null;}},weather:{get now(){return wx;},set(o){Object.assign(wx,o);nowWarm();wxShow();},down:touchDown,get twisters(){return twist;},get K(){return airK();}},brushAt:(w,h,s)=>{setShape(s||shape);setBrush(0,(w-1)/2,(h-1)/2);},pickKey:k=>pick(I[k]),acid,get folk(){return folk;},blast:{go:(x,y,r)=>nukeAt(x,y,r,GRAIN*(r/62)**3),run:i=>runaway(i).made,get count(){return nukes;},get fronts(){return fronts;},part:f=>fastPart(f),get embers(){return embers;}},life:{add:addPerson,beast:addBeast,settle:moveIn,limp:goLimp,hurt,at:personAt,about:aboutFolk,room:roomAt,click:lifeClick},sup:{add:addHero,ULT,go:goUlt,CAST,POW,use:usePower,ride,off:letGo,get id(){return rideId;},get shots(){return shots;},get design(){return design;}},goals:{GOALS,ORDERS,load:goalLoad,go:goalGo,back:goalBack,leave:goalLeave,end:goalEnd,get now(){return goal;},get done(){return goalDone;}},stateOf,re:{shut:(x,y)=>SHUT[(y>>2)*PW+(x>>2)],cap:(t,k,x,y)=>capAt(t,k,(y>>2)*PW+(x>>2)),ap:(x,y)=>AP[(y>>2)*PW+(x>>2)],pt:(x,y)=>PT[(y>>2)*PW+(x>>2)],get rods(){return rodIn;},set rods(v){rodIn=v;},get scram(){return scram;},set scram(v){scram=v;},get watts(){return watts;},set watts(v){watts=v;},get power(){return power;},set power(v){power=v;}},rip:{get on(){return ripOn;},get p(){return SHP;},get m(){return SHM;},hit:ripHit},STK,loadMap,MAPS,get tk(){return tick;},mud:MUD,tm:{back:tmBack,forth:tmForth,begin:tmBegin,end:tmEnd,mark:tmMark,go:tmGo,get size(){return tmSize;},get n(){return[tmPast.length,tmAhead.length];},get on(){return tmOn;}},setSpeed,get speed(){return speed;},startQuake,callMeteor,get quake(){return quake;},get rocks(){return rocks;},get nuke(){return[yieldN|0,yieldR];},flip,setEdges,get edges(){return edges;},SV,bodies:()=>bod.size,make:{paint,assess,readFormula,placeFor,choose,unkey,fkey,pretty,lookup,makeUp,U0,tables:{ALO,RX,STR,DUC,ECD,TC,CP,YOUNG,FERRO,CURIE,UD,SEC,OXI,UB,IG,EX,HT,BR,LIM,MJ,RUNS}},get pic(){return[img.data,glow.data,gasI.data];},get rust(){return rust;},set rust(v){rust=v;},DICE,RS,NUM,launch,surface,M,get parts(){return parts;},PTS,get aim(){return aim;},set aim(v){aim=v;},pack,save,load,restore,draw,get awake(){let a=0,h=0;for(let t=0;t<NT;t++){a+=RUN[t]===1;h+=HRUN[t]===1;}return[a/NT,h/NT];},setStage,get stage(){return{x:stX,y:stY,w:stW,h:stH};},record,room,get au(){return au;},get tl(){return tl;},setShape,get pen(){return{shape,bw,bh,brush};},get tool(){return tool;},set tool(v){tool=v;},set form(v){form=v;},get sel(){return sel;},view,setView,zoomAt,openTray,zap,get HA(){return HA;},get RP(){return RP;},get PT(){return PT;},pump,gust,formula,writeF,eqText,EQS,equation,kindOf,carryOut,burnt,setGrav(v){grav=v;},get flow(){return{FU,FV,SOL,TF,FXN,FYN,fbox,PW,PH2};},get plumes(){return plumes;},get bolts(){return bolts;},get HU(){return HU;},get CU(){return CU;},get QC(){return QC;},get field(){return[HXM,HYM,GXM,GYM];},get day(){return day;},setData,setTick(n){tick=n;ambient();},get fissions(){return fissions;},get surge(){return surge;},BUILDS,setLook,setBrush,get holes(){return holeList;},get gl(){return !!glx;},build(n,x,y){buildSel=n;mouse.x=x;mouse.y=y;placeBuild();},stateOf,capAt,boilAt,get RP(){return RP;},get PT(){return PT;},get CI(){return CI;},I,M,rect,box,step,wipe,loadScene,pick,setEnv,ENVS,pause,put,shoot,RX,nameOf,boom,get bod(){return bod;},get s(){return{W,H:Hh,T,K,L,C,F,A,B,VX,VY,AP,SV,parts};},
  count(){const o={};for(const t of T)if(t)o[M[t].key]=(o[M[t].key]||0)+1;return o;}};
}
