/* ---------- the creator: put elements together, find out whether that is a real compound, and pour it ----------
   A made material is a short note: {f: atoms, n: name, c: colour, k: real | est | alloy, and measured or estimated figures}. fit it into one of the places at the end of the
   material table with makeUp(), which works out everything the simulation needs. Mixtures need no place of their own: the brush pours their parts in proportion. */
const U0=243,PV=255,isMade=t=>t>=U0&&t<=PV,UD=[],SEC=new Uint8Array(N),OXI=new Uint8Array(N),UB=[],UA=new Uint8Array(N),UL=new Uint8Array(N),SO4=200;UD[I.LIME]=[1100,[[I.ASH,20],[I.CO2]]];
const CHARS=new Uint8Array(N);for(const k of ['WOOD','PLANT','SAWD','VINE','SEED','WICK'])if(I[k])CHARS[I[k]]=1; // what grew falls apart when it gets hot enough
const fkey=a=>Object.keys(a).map(Number).sort((x,y)=>x-y).map(z=>a[z]>1?z+':'+a[z]:''+z).join('.'),unkey=s=>{const a={};s.split('.').forEach(q=>{const [z,n]=q.split(':');a[z]=+n||1;});return a;};
let book=null;const BOOKN=[];
const lookup=()=>{if(book)return book;book=new Map();for(const l of COMPOUNDS.split('\n')){const [f,n,ml,bl,d,h,ig,lo,hi]=l.split('|'),r={f,n,ml:+ml||0,bl:+bl||0,den:+(d||'').replace('~','')||0,dg:(d||'')[0]==='~'||!d,h:h===''||h===undefined?null:+h,ig:+ig||0,lo:+lo||0,hi:+hi||0};BOOKN.push(r);if(book.has(f))book.get(f).push(r);else book.set(f,[r]);}return book;};
const HOFF=f=>{const l=lookup().get(f);return l&&l[0].h!==null?l[0].h:null;};
// how a formula is written: carbon first, then hydrogen, then the rest; without carbon the metal leads and the most electron hungry comes last
const USUAL={'1:4.7:2.8:3':'NH₄NO₃','1:4.7:2':'N₂H₄','1:2.8:2.20':'Ca(OH)₂','8:9.13:2.16':'Al₂(SO₄)₃'};
const order=a=>{const s=pretty(a);return Object.keys(a).map(Number).sort((x,y)=>{const at=z=>{const m=new RegExp(M[z].sym+'(?![a-z])').exec(s);return m?m.index:99;};return at(x)-at(y);});};
function pretty(a){const zs=Object.keys(a).map(Number),org=a[6]&&a[1]&&!zs.some(z=>METAL[z]),u=USUAL[fkey(a)];if(u)return u;const en=z=>z===1?(zs.some(x=>METAL[x])?2.1:2.2):EN[z]||1.3;zs.sort((x,y)=>org?(x===6?-2:x===1?-1:0)-(y===6?-2:y===1?-1:0)||M[x].sym.localeCompare(M[y].sym):en(x)-en(y)||x-y);return zs.map(z=>M[z].sym+sub(a[z])).join('');}
function readFormula(txt){ // CH3NO2, Ca(OH)2, CuSO4·5H2O; null when it is not one
  if(txt.includes('%'))return readWeights(txt);const s=txt.replace(/[₀-₉]/g,d=>SUBS.indexOf(d)).replace(/\s+/g,'');if(!s||s.length>60)return null;const all={};
  for(const part of s.split(/[·*.]/)){const m=/^(\d*)(.*)$/.exec(part);let p=0;const q=m[2],mul=+m[1]||1;
    const group=()=>{const o={};while(p<q.length){if(q[p]==='('||q[p]==='['){p++;const g=group();if(g===null||q[p]!==')'&&q[p]!==']')return null;p++;const n=/^\d*/.exec(q.slice(p))[0];p+=n.length;for(const z in g)o[z]=(o[z]||0)+g[z]*(+n||1);}
        else if(q[p]===')'||q[p]===']')return o;else{const e=/^([A-Z][a-z]?)(\d*)/.exec(q.slice(p));if(!e)return null;let k=e[1],n=e[2];if(!(k in I)||I[k]>NZ){if(k.length<2||!(k[0] in I))return null;return null;}p+=e[0].length;o[I[k]]=(o[I[k]]||0)+(n===''?1:+n);}}return o;};
    const g=group();if(!g||p<q.length||!q)return null;for(const z in g)all[z]=(all[z]||0)+g[z]*mul;}
  for(const z in all)if(!all[z])delete all[z];return Object.keys(all).length?all:null;}

// what the game already has under a formula: its own materials, and the salt, oxide and acid families where the metal is noted on every grain
let natives=null;
function known(f){if(!natives){natives=new Map();const add=(fm,v)=>{if(!fm||Object.values(fm).some(n=>n%1))return;const k=fkey(fm);if(!natives.has(k))natives.set(k,v);};
    for(const k of ['H2O','SALT','SAND','RUST','CH4','CO2','SO2','NH3','NO2','H2S','HF','NITRIC'])add(formula(I[k],0,0),{t:I[k]});add(formula(I.ACID,0,0),{t:I.ACID});add(formula(I.LYE,0,0),{t:I.LYE});
    add({6:7,1:5,7:3,8:6},{t:I.TNT});add({6:3,1:5,7:3,8:9},{t:I.NITRO});
    for(const a of [35,53,16,15,SO4])add(formula(I.ACID,a,0),{fam:I.ACID,a,l:0});
    for(let m=3;m<104;m++){if(METAL[m])add(formula(I.LYE,m,0),{fam:I.LYE,a:m,l:0});for(const x in ANION){const t=I[ANION[x]];for(const l of [0,1,2,3,4,5,6]){if(l&&![9,17,35,53].includes(+x))continue;if(!compound(m,+x))continue;add(formula(t,m,l),{fam:t,a:m,l});}}}}
  return natives.get(f);}

/* could it exist? Bonds for molecules, charges for everything else */
const STATES={1:[1],9:[-1],8:[-2],17:[-1,1,3,5,7],35:[-1,1,3,5],53:[-1,1,5,7],16:[-2,4,6,2],34:[-2,4,6],52:[-2,4,6],7:[-3,3,5,1,2,4],15:[-3,3,5],33:[-3,3,5],51:[-3,3,5],6:[4,2,-4,3,-1],14:[4,-4],5:[3],32:[4,2],54:[2,4,6],25:[2,3,4,6,7],24:[3,6,2],26:[2,3],29:[2,1],50:[4,2],82:[2,4],22:[4,3],23:[5,4,3],42:[6,4],74:[6,4],92:[6,4],28:[2],27:[2,3],80:[2,1],79:[3,1],78:[4,2],58:[4,3],81:[1,3],94:[4,3],47:[1]};
function charges(a){const zs=Object.keys(a).map(Number),st=z=>STATES[z]||[VOX[z]||3],top=zs.reduce((b,z)=>(EN[z]||1.3)>(EN[b]||1.3)?z:b,zs[0]);let best=null;
  const go=(i,sum,got)=>{if(best)return;if(i===zs.length){if(sum===0)best={...got};return;}const z=zs[i];for(const q of z===1&&zs.every(x=>x===1||METAL[x])?[-1]:st(z)){if(z===top&&q>0||z!==top&&METAL[z]&&q<0)continue;got[z]=q;go(i+1,sum+q*a[z],got);if(best)return;}};go(0,0,{});if(best)return best;
  // one metal may sit between two of its states, as iron does in magnetite
  for(const z of zs)if(METAL[z]&&st(z).length>1){let sum=0;for(const y of zs)if(y!==z)sum+=st(y)[0]*a[y];const v=-sum/a[z];if(v>=Math.min(...st(z))&&v<=Math.max(...st(z)))return{[z]:v};}
  return null;}
const MOLEC=new Set([1,5,6,7,8,9,14,15,16,17,34,35,53]);
function bonds(a){if(!a[6])return false;for(const z in a)if(!MOLEC.has(+z))return false;const n=z=>a[z]||0,d=n(6)+n(14)+1-(n(1)+n(9)+n(17)+n(35)+n(53))/2+(n(7)+n(15)+n(5))/2;return d>=0&&d%1===0;}
const massOf=a=>{let m=0;for(const z in a)m+=M[z].mass*a[z];return m;};

// guesses from the formula alone, from rules of thumb that land within some 20% for common compounds and can be far off for odd ones
function guess(a,q){const zs=Object.keys(a).map(Number),n=z=>a[z]||0,mw=massOf(a),o={};
  if(!zs.some(z=>METAL[z])){const V={1:3.7,5:9,6:14.8,7:12,8:8,9:8.7,14:25,15:25,16:25.6,17:21.6,34:28,35:27,53:37};let v=0;for(const z of zs)v+=(V[z]||30)*a[z];o.den=mw/(v*1.05);const eff=mw-n(9)*13,hb=Math.min(3,n(8)+n(7),n(1));o.bl=37.5*Math.sqrt(Math.max(8,eff))+(hb?60*hb+10:0);if(o.bl>620)o.bl=620+(o.bl-620)*.4;o.ml=o.bl*.58;return o;}
  const an={8:10,9:10,17:19,35:24,53:33,16:16,34:18,52:22,7:10,15:15,6:6,1:5};let v=0;for(const z of zs)v+=a[z]*(METAL[z]?M[z].mass/M[z].den*.35:an[z]||12);o.den=Math.min(20,mw/v);
  const met=zs.filter(z=>METAL[z]),non=zs.filter(z=>!METAL[z]),e=(l)=>l.reduce((s,z)=>s+(EN[z]||1.3)*a[z],0)/l.reduce((s,z)=>s+a[z],0),d=Math.abs(e(non)-e(met))/2.2,z1=q?Math.max(...met.map(z=>q[z])):2,many=non.length>1;o.ml=Math.max(320,Math.min(3300,(500+(many?200:550)*Math.min(4,z1*(n(8)&&!many?2:1)))*Math.min(1.1,d*d+.05)));o.bl=o.ml*1.55;return o;}

/* What is this? k: native (already in the game), real, est (might exist), alloy, or mix. others: more compounds with the same atoms, near: real ones with the same proportions */
function assess(a){
  const f=fkey(a),zs=Object.keys(a).map(Number),b=lookup(),hit=b.get(f)||[],nat=known(f);let g=0;for(const z of zs){let x=a[z],y=g;while(y)[x,y]=[y,x%y];g=x;}
  const near=[],seen=new Set([f]);for(let k=1;k<=12;k++){const o={};for(const z of zs)o[z]=a[z]/g*k;const q=fkey(o);if(seen.has(q))continue;seen.add(q);if(known(q)&&known(q).t)near.push({f:q,n:M[known(q).t].name});for(const r of (b.get(q)||[]).slice(0,3))if(near.length<8&&!near.some(p=>p.f===q&&p.n===r.n))near.push(r);}
  const out=(k,why,def)=>({k,why,def,others:hit,near,f});
  if(zs.length===1){const z=zs[0],own=DIAT.has(z)?2:1;if(hit.length)return out('real','',hit[0]);return{...out('native',a[z]===own||a[z]===1?'':`On its own ${lower(M[z].name)} stays ${lower(M[z].name)}, whatever the amount.`),t:z};}
  if(nat&&nat.t)return{...out('native','The game already has this one.'),t:nat.t};
  if(hit.length)return out('real','',hit[0]);
  const idle=zs.find(z=>z===2||z===10||z===18);if(idle)return out('mix',`${M[idle].name} does not bond with anything, so this can only be a mixture.`);
  const meld=melds(a);if(meld===1){const w=weights(a),q=alloy(a);return{...out('alloy',`${kindName(a)}. By weight: ${Object.keys(w).sort((x,y)=>w[y]-w[x]).map(z=>`${+w[z].toPrecision(w[z]>10?3:2)}% ${lower(M[z].name)}`).join(', ')}. Its figures are worked out from that.`,{f,ml:q.ml,bl:q.bl,den:q.den}),kind:kindName(a)};}
  if(meld)return out('mix',`${M[meld[0]].name} and ${lower(M[meld[1]].name)} do not mix, even when molten: they part like oil and water.`);
  if(zs.every(z=>METAL[z]))return out('mix','These do not make one alloy.');
  if(Object.values(a).reduce((s,n)=>s+n,0)>80)return out('mix','Too many atoms to judge from a formula.');
  const q=charges(a);if(nat||bonds(a)||q&&!(zs.every(z=>MOLEC.has(z))&&a[6]))return out('est',nat?'A known kind of compound, without measured figures here.':'Not in the tables, but the '+(bonds(a)?'bonds':'charges')+' add up, so it might exist. A formula alone cannot show how the atoms are joined.',{f,n:nat?famName(nat):'',...guess(a,q)});
  return out('mix',near.length?'Not a compound in these amounts.':zs.every(z=>MOLEC.has(z))?'The bonds do not add up: some atoms would be left without a partner.':'The charges do not add up, so it would not hold together as one compound.');}
const famName=n=>{const t=T[0],a=A[0],l=L[0];T[0]=n.fam;A[0]=n.a;L[0]=n.l;const s=nameOf(0);T[0]=t;A[0]=a;L[0]=l;return s;};

/* what fire and heat turn it into, written the way carryOut wants it */
function burnsTo(a){const o=[],n=z=>a[z]||0;for(const z in a){const q=+z;if(q===6)o.push([I.CO2]);else if(q===7)o.push([7]);else if(q===16)o.push([I.SO2]);else if(q===14)o.push([I.SAND]);else if(q===26)o.push([I.RUST]);else if(q===5||q===15||q===33||q===34||METAL[q])o.push([I.ASH,q]);}
  const X=[9,17,35,53].filter(n);let hal=0;for(const x of X)hal+=n(x);if(X.length>1||[2,10,18,36,54].some(n))return null;if(X.length&&Object.keys(a).some(z=>METAL[z]))return null;
  if(X.length){if(n(1))o.push(X[0]===9?[I.HF]:X[0]===17?[I.ACID]:[I.ACID,X[0]]);if(n(1)<hal)o.push([X[0]]);}if(n(1)>hal)o.push([I.H2O]);return o.length?o:null;}
const HOX={6:-393.5,1:-120.9,16:-296.8,14:-910.7,26:-412,7:0,5:-636,15:-746,9:-273,17:-92.3,35:-36.3,53:26.5}; // heat given by each atom as it burns, kJ/mol
function heatOf(a,h){ // heat of burning in kJ/mol, oxygen needed in mol O2, moles of hot gas; measured where the heat of formation is known, else Dulong's rule
  const n=z=>a[z]||0,mw=massOf(a),hal=n(9)+n(17)+n(35)+n(53);let need=-n(8)/2,out=0,sure=h!==null&&h!==undefined;for(const z in a){const q=+z,c=a[z];if([8,7].includes(q))continue;if([9,17,35,53].includes(q)){out+=n(1)>=hal?HOX[q]*c:0;continue;}
    const v=q===6||q===14||q===16?4:q===1?1:q===5?3:q===15?5:q===26?3:VOX[q]||3,k=q===1?Math.max(0,c-hal):c;need+=v*k/4;let e=HOX[q];if(e===undefined){const l=HOFF(fkey(formula(I.ASH,q,0)||{[q]:1})),fm=formula(I.ASH,q,0);e=l!==null&&fm?l/fm[q]:-300;}out+=e*k;}
  let q=sure?h-out:0;if(!sure){const p=z=>n(z)*M[z].mass/mw*100;q=(.338*p(6)+1.44*Math.max(0,p(1)-p(8)/8)+.094*p(16))*mw;for(const z in a)if(METAL[z]||z==='5'||z==='15'||z==='14')q+=0;}
  return{q,need,gas:n(6)+n(1)/2+n(7)/2+n(16),sure};}
function fallsTo(a,ml,bl){ // what heat alone breaks it into: [K, products]
  const n=z=>a[z]||0,zs=Object.keys(a).map(Number),met=zs.filter(z=>METAL[z]),non=zs.filter(z=>!METAL[z]),has=(...l)=>non.length===l.length&&l.every(n);let r=null;
  if(met.length===1){const m=met[0];if(has(6,8))r=[m===20?1100:EP[m]<-2.6?1500:700,[[I.ASH,m],[I.CO2]]];else if(has(7,8))r=[EP[m]<-2.6?900:650,[[I.ASH,m],[I.NO2],[8]]];else for(const x of [17,35,53])if(has(x,8))r=[Math.max(640,ml),[salt(m,x),[8]]];if(has(7)&&n(7)===3*(VOX[m]||3))r=[Math.max(560,ml),[[m],[7]]];}
  else if(met.length>1&&has(8))r=[Math.max(510,ml),[...met.map(m=>[I.ASH,m]),[8]]];
  else if(!met.length){const x=[17,35,53].find(n);if(n(9)&&non.length===2&&(x||n(8)))r=[Math.max(420,bl),[[x||8],[9]]];else if(has(1,8)&&n(8)>=n(1))r=[Math.max(400,bl-15),[[I.H2O],[8]]];else if(has(8))r=[380,[[8]]];else if(has(7,8))r=[850,[[7],[8]]];else if(has(1,7)&&n(7)>1)r=[Math.max(620,bl+150),[[7],[1]]];else if(has(1,7,8)&&!n(6))r=[Math.max(480,ml+15),[[7],[I.H2O],n(1)/2<n(8)?[8]:[1]]];
    else if((has(1,6,8)||has(1,6,7,8))&&(!bl||bl>620)){const w=n(1)/2-n(8);r=[Math.max(500,ml+25),[[6],[I.H2O],...(n(7)?[[7]]:[]),...(w>0?[[1]]:w<0?[[I.CO2]]:[])]];}else if(has(6,1)&&(!bl||bl>800))r=[Math.max(800,ml+50),[[6],[1]]];}
  if(!r)return null;const w=balance([a,...r[1].map(s=>formula(s[0],s[1]||0,s[2]||0))],1);return w&&w.every(v=>v>0)?r:null;}

// explosives with measured detonation speeds (metres a second), the heat that sets them off, and whether only a shock does so: those just burn when lit
const BLASTS={Nitromethane:[6300,690,1],'Methyl nitrate':[6300,340,0],RDX:[8750,500,1],HMX:[9100,550,1],'Pentaerythritol tetranitrate':[8400,470,0],'Picric acid':[7350,570,0],Nitroguanidine:[8200,530,1],'Ammonium nitrate':[2700,590,1],'Nitrogen trichloride':[0,366,0],'Nitrogen triiodide':[0,275,0],'Hydrazoic acid':[0,400,0],Tetranitromethane:[6400,600,1]};
// how fast a calm flame runs through the best mixture with air, metres a second. Most fuels are close to 0.4; these are not
const QUICK={'1:2.6:2':1.4,'1:4.6:2':.68,'1:4.6.8':.48,'6:1.16:2':.58,'1:6.6:3':.45,'1:6.6:6':.41,'1:10.6:4.8':.44,'6.8':.18};
/* fuels ready to pour. The blends are many compounds at once: burnt as the one closest to their average, with measured figures for the blend. vb: boiling point of the light part that makes the vapour */
const FUELS=[
  {k:'real',f:'1:6.6:2.8',n:'Ethanol',ml:159,bl:351,den:.79,h:-277,ig:673,lo:.033,hi:.19,sb:.0695,vs:1.2,sl:.41,c:'d6e6ee',fact:'Drinking alcohol. Gives off just enough vapour to catch on a warm day, not on a cool one. Burns with a pale flame.'},
  {k:'real',f:'1:18.6:8',n:'Gasoline',ml:213,bl:370,den:.74,h:-250,ig:553,lo:.014,hi:.076,vb:323,vs:.6,sl:.37,c:'e8c860',fact:'Gives off vapour even in hard frost, and it creeps along the ground to any spark. Burns here as octane.'},
  {k:'real',f:'1:26.6:12',n:'Kerosene',ml:226,bl:490,den:.8,h:-351,ig:483,lo:.007,hi:.05,vb:457,vs:1.6,sl:.4,c:'cfe0d0',fact:'Lamp and jet fuel. A spark does not light it at room temperature; it has to be warmed first. Burns here as dodecane.'},
  {k:'real',f:'1:34.6:16',n:'Diesel',ml:255,bl:560,den:.84,h:-456,ig:483,lo:.006,hi:.075,vb:489,vs:3,sl:.38,c:'b8903c',fact:'A spark does not light it cold. Squeezed hard with air it lights by itself, sooner than gasoline. Burns here as hexadecane.'}];
const NEEDED={Nitromethane:'The fuel of drag racers: it carries part of its own oxygen, so an engine can burn far more of it than petrol. Lit, it burns. A shock makes it detonate.','Ammonium nitrate':'A fertiliser that gives off oxygen when it is hot. A strong shock can make it detonate.','Sulfuric acid':'The most made chemical in the world. Eats many metals and turns wood and sugar to carbon.',Ethanol:'Drinking alcohol. Burns with a pale flame and mixes with water.','Hydrogen peroxide':'Falls apart into water and oxygen when it is warmed, and feeds any fire.'};
const HYPER=new Set(['1:4.7:2','1:6.6.7:2','1:8.6:2.7:2']); // hydrazines light by themselves when they meet nitrogen dioxide, nitric acid or strong peroxide

function tint(a){const zs=Object.keys(a).map(Number),n=z=>a[z]||0,key=fkey(a),own={'8:4.19.25':'5a1a6e','1:2.8:4.16':'e6e0c8','1:10.8:9.16.29':'2a6ad0','8:4.16.29':'dfe6e4','6:10.1:10.26':'e08a2a'}[key];if(own)return own;if(zs.every(z=>METAL[z])||melds(a)===1)return null;const c=zs.find(z=>ION[M[z].key]&&METAL[z]),mixc=(x,y,k)=>hex(x).map((v,q)=>Math.round(v*(1-k)+hex(y)[q]*k).toString(16).padStart(2,'0')).join('');
  if(c&&n(8)&&zs.length===2&&OXC[M[c].key])return OXC[M[c].key];if(c&&n(16)&&zs.length===2)return SUC[M[c].key]||'4a4644';if(c)return mixc('f0f0ea',ION[M[c].key],.75);if(n(24))return'e8a020';if(n(53)&&!zs.some(z=>METAL[z]))return'e8dca0';if(n(35)&&n(35)>1)return'e6d0b0';if(zs.some(z=>METAL[z]))return'eeeee8';return'd6e4ea';}
const mixCol=a=>{let n=0;const c=[0,0,0];for(const z in a){n+=a[z];M[z].col.forEach((v,q)=>c[q]+=v*a[z]);}return c.map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join('');};

const ALOFACT=(t,al)=>{const l=[],rust=RX[t<<9|WATER];if(al.s===26)l.push(ALO[t].w[24]>=10.5?'Chromium closes its surface, so it does not rust.':rust?'Rusts.':'');if(al.aus)l.push('A magnet does not pull it.');if(DUC[t]<1.5)l.push('Brittle: it cracks before it bends.');if(IG[t])l.push('Burns once it is hot enough.');return l.filter(Boolean).join(' ');};
const meetsWater=(a,zs)=>{const n=z=>a[z]||0,hx=[17,35,53].find(n),core=zs.filter(z=>![1,8,17,35,53].includes(z)),c=core[0],w={1:2,8:1},fits=(o,air)=>balance([a,w,...(air?[{8:2}]:[]),...o.map(s=>formula(s[0],s[1]||0,s[2]||0))],air?3:2);
  if(hx&&core.length===1&&!n(1)&&[5,14,15,16].includes(c)){const H=hx===17?[I.ACID]:[I.ACID,hx];for(const [e,air] of [[c===14?[I.SAND]:c===5?[I.ASH,5]:c===15?[I.ACID,15]:[I.SO2],0],[c===16?[I.ACID,SO4]:[I.ACID,15],0],[[I.ACID,15],1]]){if(c!==15&&air)continue;const o=[e,H];if(fits(o,air))return{o:air?both(o,{air:1}):o,p:.12,dk:120,says:'Fumes in damp air and hisses in water, which turns it into acid.'};}}
  if(zs.length===2&&n(8)){const o=c===16&&n(8)===3*n(16)?[[I.ACID,SO4]]:c===7&&n(8)*2===5*n(7)?[[I.NITRIC]]:c===15&&n(8)*2===5*n(15)?[[I.ACID,15]]:null;if(o&&fits(o))return{o,p:.15,dk:260,says:'Takes up water hard, with a lot of heat, and turns into acid.'};}
  const met=zs.filter(z=>METAL[z]);if(met.length&&n(1)&&zs.every(z=>z===1||z===5||METAL[z])&&n(1)>=met.length+1&&met.some(z=>EP[z]<-2.3)){const o=[...met.map(z=>[EP[z]<-2.6?I.LYE:I.ASH,z]),...(n(5)?[[I.ASH,5]]:[]),[1]];if(fits(o))return{o,p:n(5)?.004:.15,dk:n(5)?40:500,says:n(5)?'Slowly gives off hydrogen in water.':'Gives off hydrogen in water, hot enough to light it.'};}
  return null;};
/* puts a note into place t: every table the simulation reads gets its figure here */
function makeUp(t,d){
  const a=unkey(d.f),zs=Object.keys(a).map(Number),n=z=>a[z]||0,fam=known(d.f),alloyed=d.k==='alloy',al=alloyed?alloy(a):null,mw=alloyed?massOf(a)/Object.values(a).reduce((x,y)=>x+y,0):massOf(a),salty=!alloyed&&zs.some(z=>METAL[z]),g=guess(a,charges(a)),e=d.k!=='real',gl={};
  let ml=al?al.ml:d.ml,bl=al?al.bl:d.bl;if(!ml){ml=bl*.6;gl.ml=1;}if(!bl){bl=9e9;gl.bl=1;}else if(bl<ml)ml=bl;const den=al?al.den:d.den||(gl.den=1,g.den);if(d.dg)gl.den=1;
  const m=M[t]={id:t,key:'U'+t,sym:alloyed?Object.keys(a).map(Number).sort((x,y)=>a[y]*M[y].mass-a[x]*M[x].mass).map(z=>M[z].sym).join('+'):pretty(a),name:d.n||pretty(a),mass:mw,ml,bl,den,col:hex(d.c||tint(a)||mixCol(a)),fact:'',tab:t===PV?'':'my',atoms:alloyed?shares(a):a,def:d,made:1};ID[m.key]=t;
  ML[t]=ml;BL[t]=bl;DN[t]=den;MS[t]=mw;PH[t]=0;FIX[t]=HARD[t]=METAL[t]=NOBLE[t]=SUPER[t]=SELF[t]=0;SOFT[t]=!salty&&!alloyed?1:0;RD[t]=0;FIS[t]=0;let w=0,ab=0;for(const z of zs){w+=a[z];ab+=ABS[z]*a[z];}ABS[t]=ab/w;
  CP[t]=al?al.cp:salty?Math.min(3,25*w/mw):n(1)?Math.min(3.5,1.5+n(1)/w):.9;let tc=0;for(const z of zs)tc+=TC[z]*a[z]/w;TC[t]=al?al.tc:salty?5:.16;DUC[t]=al?al.D:0;CRISP[t]=salty||al&&al.D<1.5?1:0;CD[t]=alloyed?1:fam&&fam.fam===I.ACID?.8:0;ECD[t]=al?al.ec:0;ECE[t]=1;
  CO[t]=!salty&&!alloyed&&ML[t]<=300&&PH[t]!==3?COFL:soaks(t);STR[t]=al?[al.S,al.pull]:salty?[1200,200]:[300,60];WALLS[t]=al?al.pull/6.5:STR[t][1];HOLDS[t]=0;
  VSC[t]=alloyed?4:salty?2:Math.max(.2,Math.min(1500,.25*Math.exp((bl>8e9?600:bl)/170-1.2)));VSE[t]=1;if(d.f==='1:2.8:4.16')VSC[t]=24;FLO[t]=flo(VSC[t]);STK[t]=alloyed?.95:Math.min(.985,.9+.03*Math.log10(1+VSC[t]));VTH[t]=0;SB[t]=d.sb||.0945;if(d.vs){VSC[t]=d.vs;VSE[t]=0;FLO[t]=flo(d.vs);}const dd=Math.max(.05,Math.min(25,den));HCV[t]=Math.max(.35,dd*CP[t]);WM[t]=Math.max(2,ml*.012);WB[t]=Math.max(2,Math.min(9e6,bl*.012));LF[t]=Math.min(60,dd*(9*ml/mw)/(2*WM[t]));LV[t]=bl>8e9?0:Math.min(2000,dd*(88*bl/mw)/(2*WB[t]));HS[t]=Math.min(2.5,2.4/HCV[t]);BNC[t]=alloyed?.32-.27*Math.min(1,DUC[t]/50):.1;
  METALLIC[t]=alloyed?1:0;SROOM[t]=alloyed?softAt(293/ml):1;GRIP[t]=Math.max(14,Math.min(130,34*Math.sqrt(den/1.5)));SLICK[t]=alloyed?.55:.4;YOUNG[t]=al?al.y:salty?40:3;GROW[t]=Math.max(4,Math.min(90,alloyed?20000/ml:salty?40:70));CHILL[t]=al&&al.s===26&&!al.aus?1:0;RING[t]=alloyed?[3600,1.1]:[2600,.07];SOAK[t]=alloyed?.03:.2;WETT[t]=1;BUSY[t]=0;FERRO[t]=al?al.fe:0;CURIE[t]=al?al.cu:0;THIN[t]=undefined;GLOW[t]=null;GC[t]=EM[t]=undefined;
  // fire
  IG[t]=HT[t]=BR[t]=0;PR[t]=0;EX[t]=undefined;LIM[t]=MJ[t]=RUNS[t]=SPEED[t]=UB[t]=UD[t]=undefined;SEC[t]=OXI[t]=0;const H=heatOf(a,d.h),kg=H.q/mw,prod=alloyed?null:burnsTo(a),hal=n(9)+n(17)+n(35)+n(53),org=n(6)||n(1);
  const air=prod&&H.need>0&&balance([a,{8:2},...prod.map(s=>formula(s[0],s[1]||0,s[2]||0))],2);
  if(air&&kg>2.5&&(d.ig||!salty&&(H.sure||org)&&!(hal>=n(1)&&hal>0))){const liq=bl<8e9;IG[t]=d.ig||(gl.ig=1,n(6)?700:n(14)||n(15)||n(5)?330:750);HT[t]=Math.max(500,Math.min(2600,850*H.q/((H.gas*48+H.need*3.76*33)||1)));BR[t]=stateOf(t,293)===3||liq&&bl<420?.3:liq?.08:.035;UB[t]=prod;MJ[t]=[+kg.toPrecision(3),'b'];
    const cst=1/(1+4.76*H.need),lo=d.lo||.55*cst,hi=d.hi||Math.min(.8,3.3*cst);if(liq&&(bl<560||d.vb)){LIM[t]=[lo,Math.max(hi,lo*2),cst,Math.min(.95,hi*3.5)];if(!d.lo||!d.hi)gl.lim=1;}}
  const x=d.k==='real'&&BLASTS[d.n];if(x){let o=n(8),q=d.h||0;const wa=Math.min(o,n(1)/2);q+=wa*241.8;o-=wa;const co=Math.min(o,n(6));q+=co*110.5;o-=co;q+=Math.min(o,co)*283;const j=Math.max(1,q/mw);MJ[t]=[+j.toPrecision(2),'x'];EX[t]=[x[1],13*Math.sqrt(j*den/(4.2*1.65))];RUNS[t]=x[0]?x[0]/115:20;SEC[t]=x[2];SPEED[t]=x[0]?['Detonates at',`about ${x[0].toLocaleString('en-US')} metres a second`]:['Detonates','at a touch of heat'];if(!x[2])IG[t]=0;}
  SLM[t]=d.sl||QUICK[d.f]||.4;fumes(t,LIM[t]?d.vb||bl:0);if(IG[t]&&!x)SPEED[t]=['Flame speed',LIM[t]?`${d.sl||QUICK[d.f]?'':'about '}${SLM[t]} metres a second in ${bl<ROOMT?'air':'its vapour'}${d.sl||QUICK[d.f]?'':', like most fuels'}`:'slow, along the surface'];
  const fall=!x||x[2]?fallsTo(a,ml,gl.bl?0:bl):null;if(fall&&!(d.n&&/hydrate/i.test(d.n))){UD[t]=fall;if(fall[1].some(s=>s[0]===8)&&!(IG[t]&&H.need>0&&n(6)))OXI[t]=1;if(!d.bl){m.breaks=fall[0];}}
  const fl=[3,11,19,37,55,20,38,56,29,5].find(n);FC[t]=fl?FC[fl]:undefined;
  // meeting other materials: a salt, oxide or acid behaves like the rest of its family
  for(let u=0;u<N;u++)RX[t<<9|u]=RX[u<<9|t]=undefined;UA[t]=UL[t]=0;
  if(fam&&fam.fam){UA[t]=fam.a;UL[t]=fam.l;for(let u=1;u<N;u++){if(isMade(u))continue;const r=RX[fam.fam<<9|u],s=RX[u<<9|fam.fam];if(r&&u!==fam.fam)RX[t<<9|u]=r;if(s&&u!==fam.fam)RX[u<<9|t]=s;}}
  ALO[t]=undefined;if(al){ALO[t]={x:shares(a),w:weights(a),s:al.s};let q=0,ig=0,h=0,b=0;for(const z of zs)if(IG[z]&&METAL[z]&&(z<26||z>28)){const u=m.atoms[z];q+=u;ig+=IG[z]*u;h+=HT[z]*u;b+=BR[z]*u;}if(q>=.5){IG[t]=ig/q;HT[t]=h;BR[t]=b*q;PR[t]=I.ASH;}attacked(t);}
  const metal=zs.find(z=>METAL[z]);if(!alloyed&&metal&&n(6)&&n(8)===3*n(6)&&zs.every(z=>[1,6,8,metal].includes(z)))for(const u of [I.ACID,I.NITRIC])rx([t],[u],{p:.05,eq:(i,j)=>[u===I.NITRIC?brine(metal,7,VOX[metal]):inAcid(metal,A[j],valence(metal,17)),[I.H2O],[I.CO2]]}); // carbonates fizz in acid
  if(fall&&fall[1].some(s=>s[0]===9))rx([t],'H CH4 OIL WOOD PLANT S C P Si Li Na K Mg Al',{p:.2,fn:(i,j)=>{for(const q of [i,j]){K[q]=Math.max(K[q],1000);warm(q);wake(q);}}}); // fluorine carriers set fire to nearly anything
  // and these fall apart in water: chlorides and bromides of the nonmetals fume with acid, acid oxides turn into their acid, mixed hydrides give hydrogen
  const wet=alloyed?null:meetsWater(a,zs);if(wet){rx([t],'H2O BRINE',{p:wet.p,min:255,dk:wet.dk,eq:(i,n)=>T[n]===WATER?wet.o:undefined});m.wet=wet.says;}
  if(HYPER.has(d.f)){const o={p:.35,fn:(i,j)=>{for(const q of [i,j]){K[q]=Math.max(K[q],IG[t]+450);warm(q);wake(q);}}};rx([t],'NO2 NITRIC',o);for(let u=U0;u<=PV;u++)if(M[u]&&u!==t&&['1:2.8:2','7:2.8:4'].includes(M[u].def.f))rx([t],[u],o);}
  if(['1:2.8:2','7:2.8:4'].includes(d.f))for(let u=U0;u<=PV;u++)if(M[u]&&u!==t&&HYPER.has(M[u].def.f))rx([t],[u],{p:.35,fn:(i,j)=>{for(const q of [i,j]){K[q]=Math.max(K[q],1000);warm(q);wake(q);}}});
  const soft=[gl.ml&&'melting point',gl.den&&'density',gl.ig&&'heat it catches fire at',gl.lim&&'explosive limits'].filter(Boolean);m.gl=gl;m.fact=d.fact||((m.wet?m.wet+' ':'')+(d.k==='est'?'Not a compound in the tables. All figures here are estimates from its formula and may be well off. ':alloyed?assess(a).why+' ':`Real compound. Its figures are measured${soft.length?`, except the ${soft.length>1?soft.slice(0,-1).join(', ')+' and '+soft[soft.length-1]:soft[0]}, which ${soft.length>1||soft[0]==='explosive limits'?'are':'is'} estimated`:''}; those marked "about" are rules of thumb. ${gl.bl&&!m.breaks?'No boiling point is on record, so here it stays liquid. ':''}`)+(NEEDED[d.n]||(UD[t]&&OXI[t]?'Gives off oxygen when hot, which feeds fires.':UD[t]&&UD[t][1].some(s=>s[0]===9)?'Gives off fluorine, and sets fire to nearly anything it touches.':'')||(al?ALOFACT(t,al):IG[t]?'Burns.':'Does not burn.')));
  TX[t]=undefined;HX[t]=undefined;for(let q=0;q<N;q++)COLP[t<<9|q]=undefined;EQS.clear();meets.length=0;share();}
function empty(t){const m=M[t];if(!m)return;delete ID[m.key];M[t]=undefined;}

/* places: a made material gets one when it is used, and gives it up when nothing holds on to it */
const sameDef=(a,b)=>a.f===b.f&&a.n===b.n&&a.c===b.c&&a.k===b.k;
const everMade=new Set(); // a number given to a new material must not come back as the old one when time runs backwards
const claim=(t,d)=>{if(everMade.has(t)){if(tmOn)tmEnd();tmReset();undo.length=0;}everMade.add(t);makeUp(t,d);};
function placeFor(d){for(let t=U0;t<PV;t++)if(M[t]&&sameDef(M[t].def,d))return t;for(let t=U0;t<PV;t++)if(!M[t]){claim(t,d);return t;}
  const used=new Uint8Array(N);for(let i=0;i<NC;i++){used[T[i]]=1;used[A[i]]=1;}used[sel]=1;for(let t=U0;t<PV;t++)if(!used[t]){for(const u of undo)for(const arr of [u[2],u[7]])for(let i=0;i<arr.length;i++)if(arr[i]===t){undo.length=0;break;}claim(t,d);return t;}return 0;}
const madeIn=()=>{const o={};for(let i=0;i<NC;i++){const t=T[i];if(isMade(t)&&!o[t]&&M[t])o[t]=M[t].def;const a=A[i];if(isMade(a)&&!o[a]&&M[a])o[a]=M[a].def;}return o;}; // goes into a saved world
const mapMade=u=>{const to=new Uint16Array(N);for(let t=0;t<N;t++)to[t]=isMade(t)?0:t;if(u)for(const t in u){try{to[t]=placeFor(u[t]);}catch{to[t]=0;}}return to;};

/* the shelf: my materials, kept on this PC */
let mine=[];try{mine=JSON.parse(localStorage.getItem('pp-mine'))||[];}catch{}
const keep=()=>{try{localStorage.setItem('pp-mine',JSON.stringify(mine));return true;}catch{return false;}};
const mixes2=[];// mixtures the brush can pour, numbered from N
function mixFor(d){let q=mixes2.findIndex(m=>sameDef(m.def,d));if(q<0){q=mixes2.length;const parts=d.p.map(([k,n])=>[typeof k==='object'?placeFor(k):I[k],n]).filter(p=>p[0]),tot=parts.reduce((s,p)=>s+p[1],0),c=[0,0,0];for(const [t,n] of parts)M[t].col.forEach((v,z)=>c[z]+=v*n/tot);
    mixes2.push(M[N+q]={id:N+q,key:'mix'+q,sym:'mix',name:d.n,col:c.map(Math.round),def:d,parts,tot,tab:'my',fact:'A mixture: '+parts.map(([t,n])=>`${n} ${lower(M[t].name)}`).join(', ')+'. The brush pours the grains in these amounts, and each keeps its own nature.'});}return N+q;}
const partOf=t=>{if(t<N)return t;const m=M[t];let r=R()*m.tot;for(const [u,n] of m.parts)if((r-=n)<0)return u;return m.parts[0][0];};
const choose=d=>{const t=d.k==='mix'?mixFor(d):placeFor(d);if(!t){say(PV-U0+' made materials are in this world already. Clear one first.');return 0;}pick(t);return t;};
