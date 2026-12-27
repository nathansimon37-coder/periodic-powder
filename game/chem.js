/* ---------- amounts: one grain is one mole of its formula, gases and solids alike ----------
   Every reaction is balanced from the formulas of what goes in and what comes out, then takes and leaves that many grains. */
const valTable=s=>{const o=[];s.split(' ').forEach(q=>{const m=/^([A-Z][a-z]?)(\d)$/.exec(q);o[I[m[1]]]=+m[2];});return o;};
const VOX=valTable('Li1 Be2 B3 C4 Na1 Mg2 Al3 Si4 P5 S4 K1 Ca2 Sc3 Ti4 V5 Cr3 Mn4 Fe3 Co2 Ni2 Cu2 Zn2 Ga3 Ge4 As3 Se4 Rb1 Sr2 Y3 Zr4 Nb5 Mo6 Tc7 Ru4 Rh3 Pd2 Ag1 Cd2 In3 Sn4 Sb3 Te4 Cs1 Ba2 Ce4 Hf4 Ta5 W6 Re7 Os8 Ir4 Pt4 Au3 Hg2 Tl1 Pb2 Bi3 Po4 Fr1 Ra2 Th4 Pa5 U4 Np4 Pu4'),
  VHAL=valTable('V3 Mn2 Mo5 Tc4 Ru3 Re5 Os4 Ce3 Pu3 P3 S2 Xe2 Cl1 Br1 I1 N3 O2'),VFL=valTable('P5 S6 Br3 I5'),VIOD=valTable('Cu1 Fe2'),VACID=valTable('Fe2 Sn2 Ti3 V3'),
  VSUL=valTable('Fe2 Sn2 Mn2 V3 Mo4 Tc4 Nb4 Ta4 W4 Re4 Os4 Pt2 Ce3 Pu3');
// how many electrons metal m gives to partner x
function valence(m,x){const d=VOX[m]||3;if(x===9)return VFL[m]||VHAL[m]||d;if(x===17||x===35)return VHAL[m]||d;if(x===53)return VIOD[m]||VHAL[m]||d;if(x===16||x===34||x===52)return VSUL[m]||d;if(x===7||x===15||x===33)return Math.min(3,d);return d;}
const ratio=(a,b)=>{let x=a,y=b;while(y)[x,y]=[y,x%y];return[a/x,b/x];},DIAT=new Set([1,7,8,9,17,35,53]);
const CARBF={13:[4,3],4:[2,1],5:[4,1],25:[3,1],24:[3,2],20:[1,2],57:[1,2],58:[1,2],60:[1,2]};
let fixedF=null;const formulas=()=>{const f=(o,d=1)=>{const r={};for(const k in o)r[I[k]]=o[k]/d;return r;};return fixedF={H2O:f({H:2,O:1}),DWAT:f({H:2,O:1}),DEUT:f({H:2}),TRIT:f({H:2}),VAPR:f({H:2,O:1}),CLOUD:f({H:2,O:1}),SALT:f({Na:1,Cl:1}),SAND:f({Si:1,O:2}),GLASS:f({Si:1,O:2}),STONE:f({Si:1,O:2}),CONC:f({Si:1,O:2}),LIME:f({Ca:1,C:1,O:3}),CSTN:f({Si:1,O:2}),RUST:f({Fe:2,O:3}),WOOD:f({C:1,H:2,O:1}),PLANT:f({C:1,H:2,O:1}),OIL:f({C:1,H:2}),TAR:f({C:1,H:2}),HONEY:f({C:1,H:2,O:1}),
  CH4:f({C:1,H:4}),CO2:f({C:1,O:2}),SO2:f({S:1,O:2}),NH3:f({N:1,H:3}),NO2:f({N:1,O:2}),H2S:f({H:2,S:1}),HF:f({H:1,F:1}),NITRIC:f({H:1,N:1,O:3}),AQUA:f({H:2,N:1,O:3,Cl:1}),THERM:f({Al:2,Fe:2,O:3},3),
  STEEL:f({Fe:24,C:1},25),STAIN:f({Fe:4,Cr:1},5),BRONZE:f({Cu:7,Sn:1},8),BRASS:f({Cu:2,Zn:1},3),SOLDER:f({Sn:3,Pb:1},4),NAK:f({K:2,Na:1},3),GALIN:f({Ga:5,In:1},6),MAGN:f({Fe:7,Nd:1},8)};};
const AN=[17,35,53,7,16,15,200];/* 200 stands for sulfate */ // a solution's aux value: valence (0 = the usual one) + 16 * the place of its anion in this list
function formula(t,a,l){ // atoms in one grain, or null for things without a formula
  if(t<=NZ)return{[t]:DIAT.has(t)?2:1};if(M[t].atoms)return M[t].atoms;const k=M[t].key,g=(fixedF||formulas())[k];if(g)return g;
  const two=(m,x,v,q)=>{const [p,n]=ratio(q,v);return{[m]:p,[x]:n};};
  switch(k){
    case'ACID':return a===35?{1:1,35:1}:a===53?{1:1,53:1}:a===16?{1:2,16:1,8:3}:a===200?{1:2,16:1,8:4}:a===15?{1:3,15:1,8:4}:{1:1,17:1};
    case'LYE':{const m=a||11,v=valence(m,17);return{[m]:1,8:v,1:v};}
    case'BRINE':{const m=a||11,x=AN[l>>4]||17,v=(l&15)||valence(m,x);if(x===7)return{[m]:1,7:v,8:3.5*v,1:v};if(x===16||x===200){const[p,n]=ratio(2,v);return{[m]:p,16:n,8:(x===16?3:4)*n};}if(x===15){const[p,n]=ratio(3,v);return{[m]:p,15:n,8:4*n};}return{[m]:1,[x]:v,1:2*v,8:v};}
    case'AMAL':return a?{[a]:.5,80:.5}:null;case'ALLOY':case'SOFTAL':return a&&l?{[a]:.5,[l]:.5}:null;}
  if(!a&&(k==='CHLO'||k==='BROM'||k==='IODI'))a=11;if(!a||a>NZ)return null;
  switch(k){
    case'FLUO':return two(a,9,l||valence(a,9),1);case'CHLO':return two(a,17,l||valence(a,17),1);case'BROM':return two(a,35,l||valence(a,35),1);case'IODI':return two(a,53,l||valence(a,53),1);
    case'ASH':return two(a,8,VOX[a]||3,2);case'SULF':return two(a,16,valence(a,16),2);case'SELE':return two(a,34,valence(a,34),2);case'TELL':return two(a,52,valence(a,52),2);
    case'NITR':return a===14||a===90?{[a]:3,7:4}:two(a,7,valence(a,7),3);case'PHOS':return two(a,15,valence(a,15),3);case'ARSE':return two(a,33,valence(a,33),3);
    case'HYDR':return{[a]:1,1:valence(a,17)===1||a===46?1:2};case'CARBI':{const c=CARBF[a]||[1,1];return{[a]:c[0],6:c[1]};}case'SILI':return{[a]:1,14:2};case'BORI':return{[a]:1,5:2};}
  return null;}
const SUBS='₀₁₂₃₄₅₆₇₈₉',sub=n=>n===1?'':String(n).replace(/\d/g,d=>SUBS[d]);
function saltF(a,l){const x=AN[l>>4]||17,v=(l&15)||valence(a||11,x),s=M[a||11].sym;if(x===7)return`${s}${v===1?'NO₃':`(NO₃)${sub(v)}`}`;if(x===16||x===15||x===200){const[p,n]=ratio(x===15?3:2,v),g=x===16?'SO₃':x===200?'SO₄':'PO₄';return s+sub(p)+(n===1?g:`(${g})${sub(n)}`);}return s+M[x].sym+sub(v);}
function writeF(t,a,l){ // the formula as text; mixtures and minerals go by name
  if(t<=NZ)return M[t].sym+(DIAT.has(t)?'₂':'');if(M[t].atoms)return M[t].sym;const k=M[t].key,m=M[a]?M[a].sym:'';
  if(k==='ACID')return{35:'HBr',53:'HI',16:'H₂SO₃',15:'H₃PO₄',200:'H₂SO₄'}[a]||'HCl';if(k==='LYE'){const v=valence(a||11,17),s=a?m:'Na';return v===1?s+'OH':`${s}(OH)${sub(v)}`;}
  if(k==='BRINE')return saltF(a,l)+' in water';
  if({H2O:1,VAPR:1,CLOUD:1}[k])return'H₂O';if(k==='DWAT')return'D₂O';if(k==='DEUT')return'D₂';if(k==='TRIT')return'T₂';if({SALT:1,RUST:1,SAND:1,CH4:1,CO2:1,SO2:1,NH3:1,HF:1}[k])return M[t].sym;if(k==='GLASS'||k==='STONE'||k==='CONC'||k==='CSTN')return'SiO₂';if(k==='LIME')return'CaCO₃';if(k==='NO2')return'NO₂';if(k==='H2S')return'H₂S';if(k==='NITRIC')return'HNO₃';
  if({FLUO:1,CHLO:1,BROM:1,IODI:1,ASH:1,SULF:1,SELE:1,TELL:1,NITR:1,PHOS:1,ARSE:1,HYDR:1,CARBI:1,SILI:1,BORI:1}[k]){const f=formula(t,a,l);if(f){let s=m+sub(f[a]);for(const e in f)if(+e!==a)s+=M[e].sym+sub(f[e]);return s;}}
  return lower(M[t].name);}

// whole-number amounts for fs (formulas; the first `left` go in, the others come out), or null when no single answer exists
function balance(fs,left){
  const els=[...new Set(fs.flatMap(f=>Object.keys(f)))],n=fs.length,a=els.map(e=>fs.map((f,j)=>(f[e]||0)*(j<left?1:-1))),piv=[];let r=0;
  for(let c=0;c<n&&r<a.length;c++){let b=r;for(let i=r;i<a.length;i++)if(Math.abs(a[i][c])>Math.abs(a[b][c]))b=i;if(Math.abs(a[b][c])<1e-9)continue;[a[r],a[b]]=[a[b],a[r]];const d=a[r][c];for(let j=0;j<n;j++)a[r][j]/=d;
    for(let i=0;i<a.length;i++)if(i!==r&&a[i][c]){const f=a[i][c];for(let j=0;j<n;j++)a[i][j]-=f*a[r][j];}piv.push(c);r++;}
  if(piv.length!==n-1)return null;let free=0;while(piv.includes(free))free++;const x=new Array(n).fill(0);x[free]=1;piv.forEach((c,i)=>x[c]=-a[i][free]);
  if(x.some(v=>v<-1e-9)||x.slice(0,left).some(v=>v<1e-9))return null;
  for(let k=1;k<=400;k++)if(x.every(v=>Math.abs(v*k-Math.round(v*k))<1e-6))return x.map(v=>Math.round(v*k));return null;}

const VARIES=new Set(['ACID','LYE','BRINE','AMAL','ALLOY','SOFTAL','FLUO','CHLO','BROM','IODI','ASH','SULF','SELE','TELL','NITR','PHOS','ARSE','HYDR','CARBI','SILI','BORI']);
const kindOf=i=>{const t=T[i],v=t>NZ&&VARIES.has(M[t].key);return[t,v?A[i]:0,v?L[i]|0:0];};
const EQS=new Map(); // balanced equations by what goes in and out, each with the fractions of a grain it still owes
function equation(ins,outs){
  const key=ins.join('|')+(outs.air?'+air':'')+(outs.loose?'~':'')+(outs.cat||'')+'>'+outs.join('|');let e=EQS.get(key);if(e!==undefined)return e;
  const all=outs.air?[...ins,[O,0,0]]:ins,use=all.filter(s=>s[0]!==outs.cat),fs=[...use,...outs].map(s=>outs.loose&&s[0]===I.STEEL?{26:1}:formula(s[0],s[1]||0,s[2]||0)),n=fs.every(Boolean)?balance(fs,use.length):null;
  e=n&&{use,air:!!outs.air,cat:outs.cat,out:[...outs],nu:n.slice(0,use.length),no:n.slice(use.length),du:use.map(()=>0),do:outs.map(()=>0)};EQS.set(key,e);return e;}
const eqText=e=>{const part=(s,n)=>(n===1?'':n+' ')+writeF(s[0],s[1]||0,s[2]||0),j=(ss,ns)=>ss.map((s,q)=>ns[q]?part(s,ns[q]):'').filter(Boolean).join(' + ');return j(e.use,e.nu)+' → '+j(e.out,e.no);};

/* Runs a reaction between cell i and cell n (n<0: with the air alone). It looks for the amounts it needs among the grains that touch, or that only air lies between;
   with too few of one kind it goes only as far as that one lasts. What does not come out as a whole grain is owed to the next round. */
function carryOut(i,n,outs,k){
  const ki=kindOf(i),kn=n>=0?kindOf(n):null;if(outs.air&&!airAt(i))return false;const e=equation(kn?[ki,kn]:[ki],outs);if(!e)return false;
  const same=(j,s)=>{if(T[j]!==s[0])return false;const q=kindOf(j);return q[1]===s[1]&&q[2]===s[2];},got=e.use.map(()=>[]),m=e.use.length-(e.air?1:0);
  const seen=new Set([i]),q=[i];if(n>=0){seen.add(n);q.push(n);}for(const j of q)for(let u=0;u<m;u++)if(same(j,e.use[u]))got[u].push(j);
  const full=()=>{for(let u=0;u<m;u++)if(got[u].length<e.nu[u])return false;return true;};
  for(let h=0;h<q.length&&q.length<110&&!full();h++){const c=q[h],x=c%W,y=c/W|0;for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const j=b*W+a;if(seen.has(j))continue;seen.add(j);let hit=!T[j]||T[j]===FIRE;for(let u=0;u<m;u++)if(same(j,e.use[u])){if(got[u].length<e.nu[u])got[u].push(j);hit=true;}if(hit)q.push(j);}}
  let part=1;for(let u=0;u<m;u++)part=Math.min(part,got[u].length/e.nu[u]);if(part<1&&R()>.25)return false;
  const room=[];for(let u=0;u<m;u++){const w=e.nu[u]*part+e.du[u],t=Math.min(got[u].length,Math.floor(w+1e-6));e.du[u]=w-t;for(let z=0;z<t;z++)room.push(got[u][z]);}
  room.sort((a,b)=>(a===i?0:a===n?1:2)-(b===i?0:b===n?1:2));
  const make=e.out.map((s,o)=>{const w=e.no[o]*part+e.do[o],t=Math.floor(w+1e-6);e.do[o]=w-t;return t;}),line=[];for(let o=0;o<make.length;o++)if(make[o]){line.push(o);make[o]--;}
  const gas=o=>stateOf(e.out[o][0],k,i)===3;for(const g of [false,true])for(let o=0;o<make.length;o++)if(gas(o)===g)while(make[o]-->0)line.push(o);
  if(!room.length&&!line.length)return false;const x=i%W,y=i/W|0;
  const spare=o=>{for(let r=1;r<4;r++)for(let z=0;z<10;z++){const a=x+(R()*(2*r+1)|0)-r,b=y+(R()*(2*r+1)|0)-r;if(a>=0&&b>=0&&a<W&&b<Hh&&!T[b*W+a])return b*W+a;}
    if(gas(o))for(let b=y-1;b>=0;b--){const j=b*W+x;if(!T[j])return j;if(F[j]||stateOf(T[j],K[j],j)===1)break;}return -1;}; // bubbles come up through the liquid above
  let z=0;for(const o of line){const s=e.out[o],from=z<room.length,j=from?room[z++]:spare(o);if(j<0){e.do[o]++;const c=CI[i];AP[c]=Math.min(200,AP[c]+3);continue;} // no room: the pressure rises until there is
    if(!from)F[j]=0;put(j,s[0],k);if(s[1])A[j]=s[1];if(s[2])L[j]=s[2];}
  for(;z<room.length;z++){const j=room[z];put(j,0,airK());F[j]=0;}
  return true;}

// what comes out, written with the cell values the rules look at
const salt=(m,x,v)=>{m=m||11;if(m===11&&x===17)return[I.SALT];const s=[I[ANION[x]],m];if(v&&v!==valence(m,x))s.push(v);return s;};
const brine=(m,x,v)=>{m=m||11;const l=16*Math.max(0,AN.indexOf(x))+(v&&v!==valence(m,x)?v:0);return m===11&&!l?[I.BRINE]:[I.BRINE,m,l];};
const acidVal=m=>VACID[m]||valence(m,17);
const both=(o,p)=>Object.assign(o,p);
const inAcid=(m,a,v)=>a===16||a===15||a===200?brine(m,a,v):salt(m,a===35||a===53?a:17,v); // the salt an acid leaves
const burnt=t=>UB[t]||({H:[[I.H2O]],C:[[I.CO2]],S:[[I.SO2]],Si:[[I.SAND]],Fe:[[I.RUST]],CH4:[[I.CO2],[I.H2O]],DEUT:[[I.DWAT]],TRIT:[[I.H2O]],H2S:[[I.SO2],[I.H2O]],NH3:[[7],[I.H2O]]})[M[t].key]||(PR[t]===I.ASH&&t<=NZ?[[I.ASH,t]]:null);
