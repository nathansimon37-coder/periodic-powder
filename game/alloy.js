/* ---------- what an alloy is like, worked out from what is in it ----------
   Melting comes from measured melting curves of pairs of metals. Strength is that of the main metal plus what each addition does to it: odd-sized atoms jam the layers that would
   slide, fine grains of a second phase and iron carbide jam them far more. Those last factors are fitted to common alloys. Electrical resistance follows Nordheim's rule, heat
   conduction follows from it. Heat treatment is not in here: quenching and tempering are not told apart from slow cooling. */
const ALO=[]; // per made alloy: the share of each element, by count
const PAIRS={}; // melting along the way from pure a to pure b: [share of b, K]
`Al-Si .122 850|Al-Cu .173 821|Al-Mg .37 723 .69 710|Al-Zn .887 654|Al-Sn .978 501|Al-Ni .031 913 .25 1127 .5 1911 .75 1668|Al-Fe .009 928 .25 1433 .5 1583|Al-Mn .01 931 .25 1200|Al-Li .26 869 .5 973 .78 450|Al-Ag .62 840|Al-Ti .5 1733 .7 1893 .9 1920|Al-Ge .28 693|Al-Be .025 917|Al-Ca .33 1352 .65 818|Al-Au .5 900
Cu-Sn .05 1290 .15 1070 .25 1025 .4 910|Cu-Zn .3 1205 .5 1150 .7 1000|Cu-Ag .6 1052|Cu-Al .18 1310 .5 890|Cu-Au .56 1183|Cu-Be .12 1190 .3 1139|Cu-Si .16 1125 .3 1075|Cu-P .157 987|Cu-Mn .37 1144|Cu-Mg .22 998 .33 1070 .58 758|Cu-Ti .27 1158 .5 1255|Cu-Cd .5 820 .97 587|Cu-Sb .19 918 .63 799|Cu-Pb .15 1228 .4 1220
Pb-Sn .739 456|Pb-Sb .175 525|Pb-Bi .553 398|Sn-Bi .43 412|Sn-Ag .038 494 .5 870|Sn-Zn .149 472|Bi-Cd .55 419|Sn-Cd .33 450|Sn-In .517 393|Bi-In .33 383 .78 346|Ga-In .142 288.5|Ga-Sn .085 294|Ga-Zn .035 298|Na-K .68 260.6|Pb-Cd .28 521|In-Cd .26 400|In-Zn .04 417|Sn-Sb .1 520 .5 700|Zn-Mg .08 637 .33 863 .72 613|Na-Hg .33 626 .7 420|Pb-In .5 510|Pb-Ag .045 577
Fe-C .009 1770 .02 1734 .04 1690 .095 1535 .173 1420 .25 1525|Fe-Cr .21 1789 .5 1900|Fe-Ni .1 1775 .3 1725 .68 1713|Fe-Mn .5 1590|Fe-Si .1 1740 .34 1473 .5 1683 .7 1480|Fe-B .17 1447 .5 1923|Fe-P .175 1321 .33 1643|Fe-Nd .06 1550 .125 1450 .77 958|Fe-Ti .29 1562 .5 1590 .705 1358|Fe-Al .25 1770 .5 1550|Fe-Mo .25 1725|Fe-W .1 1800|Fe-V .31 1733|Fe-Nb .12 1646|Fe-S .44 1261|Fe-Co .5 1750|Fe-Cu .05 1750 .5 1690|Fe-Be .3 1440|Fe-Sm .11 1550 .75 993
Ni-Cr .2 1690 .54 1618|Ni-Ti .16 1577 .5 1583 .76 1215|Ni-P .19 1143|Ni-Al .12 1660 .25 1658 .5 1911|Ni-Mo .2 1700 .36 1582|Ni-B .17 1366|Ni-Si .21 1416|Ni-Nb .16 1558 .25 1672|Ni-W .2 1780|Ni-C .095 1599|Ni-Zr .09 1443 .24 1550 .64 1233|Ni-La .1 1550 .167 1620 .67 805|Ni-Cu .35 1625 .7 1500|Ni-Mn .6 1291|Ni-Sn .19 1403
Co-Cr .3 1730 .44 1668|Co-C .12 1593|Co-Sm .11 1600 .167 1593 .65 848|Co-W .21 1744|Co-Mo .26 1608|Co-Ni .5 1745|Co-Al .19 1673 .5 1918|Co-B .185 1383
Ag-Au .5 1305|Au-Si .186 636|Au-Sn .29 553 .5 692|Au-Ge .28 634|Au-Al .33 1333 .5 900|Ag-Sn .25 753|Ag-Al .3 1010|Ti-Cr .45 1683|Zr-Cu .28 1268 .5 1208|Zr-Be .35 1238|Mg-Ca .105 790|Mg-Sn .107 834|Mg-Si .012 911 .33 1358|Pt-Rh .1 2100|Cr-C .14 1807|Mn-C .06 1500|W-C .25 2985|Ti-C .02 1920`.split(/[\n|]/).forEach(s=>{const [p,...v]=s.split(' '),[a,b]=p.split('-').map(k=>I[k]),l=[[0,ML[a]]];for(let q=0;q<v.length;q+=2)l.push([+v[q],+v[q+1]]);l.push([1,ML[b]]);PAIRS[a<<9|b]=l;});
const nearK=(a,b)=>abs(EN[a]-EN[b])<.35&&abs(Math.cbrt(M[a].mass/M[a].den)/Math.cbrt(M[b].mass/M[b].den)-1)<.09; // much the same atom: the two melt together smoothly
function pairMelt(a,b,x){let l=PAIRS[a<<9|b],q=x;if(!l&&(l=PAIRS[b<<9|a]))q=1-x;if(l){for(let k=1;k<l.length;k++)if(q<=l[k][0]){const [u,p]=l[k-1],[v,r]=l[k];return p+(r-p)*(q-u)/(v-u);}return l[l.length-1][1];}
  const m=ML[a]*(1-x)+ML[b]*x;if(ML[b]>4000||ML[a]>4000)return Math.min(ML[a],ML[b]);return nearK(a,b)?m:Math.max(Math.min(ML[a],ML[b])*.6,m*(1-.9*x*(1-x)));}
const pairLow=(a,b)=>{const l=PAIRS[a<<9|b]||PAIRS[b<<9|a];return l?Math.min(...l.map(p=>p[1])):Math.min(ML[a],ML[b])*(nearK(a,b)?1:.8);};
// how many of our strength units the square root of a share adds to the main metal; fitted to common alloys, 11 units being about one megapascal
const HARDEN={Al:'Cu 19000 Zn 9000 Mg 4000 Si 2500 Li 6000 Mn 5000 Sc 20000 Ag 5000',Cu:'Be 27000 Zn 1900 Sn 7000 Al 7500 Ni 2500 Si 8000 Cr 15000 Mn 4000 Ag 3000 Ti 24000 P 8000 Pb 0',Ti:'Al 5000 V 7000 Mo 8000 Cr 7000 Fe 9000 Sn 4000 Zr 2500 Nb 2500 O 25000',Ni:'Cr 4500 Al 18000 Ti 18000 Mo 8000 Nb 21000 W 9000 Co 1500 Cu 1500 Fe 1500 C 8000 B 15000',
  Fe:'Ni 3500 Cr 2500 Mn 5000 Si 9000 Mo 9000 W 9000 V 12000 Co 500 Al 5000 Cu 5000 N 25000 B 14000 P 12000 Ti 14000 Nb 15000 C 0',Zn:'Al 3500 Cu 5000 Mg 6000',Mg:'Al 1500 Zn 4000 Zr 5000 Y 5000 Ca 3000',Pb:'Sb 1000 Sn 1500 Ca 9000 Ag 2500',Sn:'Pb 0 Sb 1200 Ag 1500 Cu 1500 Bi 1200 Zn 1000',Au:'Cu 5500 Ag 1200 Ni 7000 Pd 3000 Pt 3000',Ag:'Cu 4500 Pd 2000 Au 1000 Sn 3500',Co:'Cr 6000 Mo 11000 W 12000 Ni 1500 C 8000 Fe 1500',Pt:'Ir 9000 Rh 4000 Ru 9000',Zr:'Nb 6000 Sn 6000 Cu 8000'},HARD2=new Map();
for(const s in HARDEN){const v=HARDEN[s].split(' ');for(let q=0;q<v.length;q+=2)HARD2.set(I[s]<<9|I[v[q]],+v[q+1]);}
// how much of the second element the main metal takes in before brittle compounds form
const TAKES={Cu:'Zn .38 Sn .09 Al .2 Si .06 Be .17 P .02 Sb .04 As .06 Mg .05 Ti .05 Cd .03',Al:'Cu .03 Zn .3 Mg .12 Si .02 Li .1 Fe .02 Ni .03 Mn .03 Ti .02 Ag .2 Sn .5',Fe:'Al .2 Si .06 B .02 P .02 Be .08 Mn .5 W .08 Mo .08 Ti .06 Sn .03 Nb .04 C 1',Ni:'Al .2 Ti .15 Si .1 B .02 P .02 Sn .08 Mo .25 C .02',Ti:'Al .14 V .5 Mo .4 Ni .05 Fe .1 Cr .2',Pb:'Sn 1 Sb .2 Bi 1',Sn:'Pb 1 Bi .3 Sb .1 Ag .15 Cu .1 Zn .5',Ag:'Cu 1 Sn .12',Au:'Cu 1',Zn:'Al .5 Cu .1',Mg:'Al .12 Zn .06'},TAKE2=new Map();
for(const s in TAKES){const v=TAKES[s].split(' ');for(let q=0;q<v.length;q+=2)TAKE2.set(I[s]<<9|I[v[q]],+v[q+1]);}
const OUTER={};'Li1 Na1 K1 Rb1 Cs1 Cu1 Ag1 Au1 Be2 Mg2 Ca2 Sr2 Ba2 Zn2 Cd2 Hg2 Al3 Ga3 In3 Tl3 Si4 Ge4 Sn4 Pb4 C4 B3 P5 As5 Sb5 Bi5 N5'.split(' ').forEach(s=>{const m=/^(\D+)(\d)$/.exec(s);OUTER[I[m[1]]]=+m[2];});
const SCAT=new Map('Ni-Cr 560 Fe-Cr 330 Fe-Si 600 Fe-Al 500 Fe-Mn 300 Ti-Al 900 Ti-V 700 Ti-Mo 700 Co-Cr 330 Cu-Zn 18 Au-Cu 55 Au-Ag 35 Ag-Au 35 Cu-Au 55 Mg-Al 110 Ni-Mo 500'.split(/ (?=[A-Z])/).map(q=>{const [p,v]=q.split(' '),[a,b]=p.split('-');return[I[a]<<9|I[b],+v];})); // measured, where the general rule is far off
// a little carbon, silicon, boron, nitrogen, phosphorus or sulfur dissolves in a molten metal: the most that still counts as an alloy
const LITTLE={6:'Fe .21 Co .15 Ni .12 Mn .15 Cr .05 Ti .03 W .03 Mo .03 V .03',14:'Al .35 Fe .2 Cu .16 Ni .2 Co .2 Mg .08 Ti .1 Au .3 Ag .1',5:'Fe .22 Co .22 Ni .22 Ti .03 Al .02 Nd .1',7:'Fe .03 Ti .02 Cr .03 Co .02',15:'Fe .2 Ni .2 Cu .17 Co .2 Sn .02',16:'Fe .02 Cu .02',51:'Pb .3 Sn .25 Cu .08 Bi .3 Zn .05 Al .02',33:'Pb .05 Cu .1 Fe .02',32:'Au .35 Al .35 Ag .3 Cu .1'},LITTLE2=new Map();
for(const z in LITTLE){const v=LITTLE[z].split(' ');for(let q=0;q<v.length;q+=2)LITTLE2.set(I[v[q]]<<9|+z,+v[q+1]);}
const shares=a=>{let n=0;const o={};for(const z in a)n+=a[z];for(const z in a)o[z]=a[z]/n;return o;},mainOf=a=>Object.keys(a).map(Number).filter(z=>METAL[z]).reduce((b,z)=>a[z]>(a[b]||0)?z:b,0);
const weights=a=>{const o={},m=massOf(a);for(const z in a)o[z]=a[z]*M[z].mass/m*100;return o;};
// is it an alloy: 1 yes, 0 no, or the two metals that will not mix
function melds(a){const x=shares(a),zs=Object.keys(a).map(Number),s=mainOf(a);if(!s||s>103||zs.length<2)return 0;for(const z of zs)if(!METAL[z]&&!(x[z]<=(LITTLE2.get(s<<9|z)||0)))return 0;
  for(const p of zs)for(const q of zs)if(p<q&&METAL[p]&&METAL[q]&&p<104&&q<104&&x[p]>.04&&x[q]>.04&&(p===s||q===s)&&!PAIRS[p<<9|q]&&!PAIRS[q<<9|p]&&p!==80&&q!==80&&!mixes(p,q))return[p,q];return 1;}
const austen=(w,s)=>s===26&&((w[28]||0)+(w[25]||0)*.5+(w[6]||0)*30+(w[7]||0)*30>=8&&(w[24]||0)>=12||(w[25]||0)>=11||(w[28]||0)>=26&&(w[28]||0)<32&&!(w[27]>5)); // the kind of iron a magnet does not pull
function alloy(a){
  const zs=Object.keys(a).map(Number),x=shares(a),w=weights(a),s=mainOf(a),rest=zs.filter(z=>z!==s),rad=z=>Math.cbrt(M[z].mass/M[z].den),c=s===26?w[6]||0:0,aus=austen(w,s);
  // melting: what each addition takes off the main metal's melting point, never far below the lowest any two of them reach
  let ml=ML[s],low=1e9,bl=0,v=0;for(const z of rest){ml+=pairMelt(s,z,x[z]/(x[z]+x[s]))-ML[s];if(x[z]>.03)low=Math.min(low,pairLow(s,z));}for(const p of rest)for(const q of rest)if(p<q&&x[p]>.05&&x[q]>.05)low=Math.min(low,pairLow(p,q));
  if(low<1e9)ml=Math.max(ml,low*(1-.07*Math.max(0,rest.filter(z=>x[z]>.03).length-1)));ml=Math.max(ml,Math.min(...zs.map(z=>ML[z]))*.45);
  for(const z of zs){bl+=Math.min(6000,BL[z])*x[z];v+=x[z]*(METAL[z]?M[z].mass/M[z].den:z===6?3.6:z===14?9:z===5?4.2:z===15?9:z>16?M[z].mass/M[z].den:7);}
  // strength when squashed and when pulled, and how far it stretches
  let S=STR[s][1],D=DUC[s];for(const z of rest){let k=HARD2.get(s<<9|z);if(k!==undefined)k*=15;const e=abs(rad(z)-rad(s))/rad(s);if(k===undefined)k=15*Math.min(14000,1500+45*YOUNG[s]*e+6000*Math.max(0,(METAL[z]?0:1)));S+=k*Math.sqrt(Math.min(.3,x[z]));}
  if(rest.length&&x[s]<.55){let m=0;for(const z of zs)if(METAL[z])m+=STR[z][1]*x[z];S=Math.max(S*.55+m*.45,m);}
  if(c&&!aus)S+=Math.min(c,.85)*96000;else if(c)S+=Math.min(c,1.2)*37500;
  D*=Math.pow(Math.min(1,STR[s][1]/S),.8);if(s===26)D=aus?Math.max(D,45*Math.exp(-.2*c)):Math.max(D,40*Math.pow(Math.min(1,STR[s][1]/S),.9));
  for(const z of rest){const lim=TAKE2.get(s<<9|z)??(nearK(s,z)?1:abs(rad(z)-rad(s))/rad(s)>.15||!METAL[z]?.04:.15),over=Math.min(x[z],1-x[z]*.5)-lim;if(over>0&&!(z===6&&s===26)&&!(ML[s]<900&&ML[z]<950&&OUTER[s]>1&&OUTER[z]>1))D*=Math.exp(-over*(s===29?60:20));}
  if(x[22]>.45&&x[28]>.45){S=135000;D=18;} // nickel titanium: an ordered compound that bends all the same
  if(zs.every(z=>ML[z]<950))D=Math.max(D,zs.reduce((q,z)=>q+DUC[z]*x[z],0)*.5);
  let pull=S;if(c>.85){if(!aus||c>1.6)D*=Math.exp(-(c-.85)*1.1);if(c>2.1){D=Math.min(D,.6);pull=S*Math.max(.3,1-(c-2.1)*.35);}}if(D<1.5)pull=Math.min(pull,S*Math.max(.3,D/1.5));S=Math.min(390000,S);pull=Math.min(S,pull);
  // electricity: strangers in the lattice scatter electrons, metals of the iron family most of all
  let r=0;for(const z of zs)if(METAL[z])r+=x[z]*100/Math.max(.05,ECD[z]);for(const z of rest){const d=OUTER[s]&&OUTER[z]?Math.max(12,28*(OUTER[z]-OUTER[s])**2):200,k=SCAT.get(s<<9|z);r+=(k||Math.min(d,350)*(OUTER[s]===OUTER[z]&&OUTER[s]?.4:1))*x[z]*(1-x[z]);}
  const ec=100/r,tc=7.15*ec+5;let cp=0,y=0,yv=0;for(const z of zs){cp+=CP[z]*w[z]/100;if(METAL[z]){const q=x[z]*M[z].mass/M[z].den;y+=YOUNG[z]*q;yv+=q;}}
  // magnetism: diluted, it is weaker and ends at a lower temperature
  let fe=0,cu=0,mx=0;for(const z of [26,27,28])if(x[z]){fe+=x[z]*FERRO[z];cu+=x[z]*CURIE[z];mx+=x[z];}if(mx)cu=cu/mx*(1-(s===28?zs.reduce((q,z)=>q+([26,27,28].includes(z)?0:x[z]*(z===29?2.1:[23,24,41,42,74].includes(z)?8:5)),0):(1-mx)*(s===27?1.4:.8)));if(aus||mx<.4||cu<60)fe=cu=0;
  return{ml,bl,den:massOf(a)/Object.values(a).reduce((p,q)=>p+q,0)/v,S,pull,D,ec,tc,cp,y:y/yv,fe,cu,aus,s};}
// the everyday name for it
function kindName(a){const w=weights(a),s=mainOf(a),g=z=>w[z]||0,big=Object.keys(w).map(Number).filter(z=>z!==s).sort((p,q)=>w[q]-w[p]),b=big[0],nm=z=>lower(M[z].name);
  if(s===26){const c=g(6);if(c>2.1)return c>4.5?'Iron rich in carbide':'Cast iron';if(g(24)>=10.5)return'Stainless steel';if(g(74)+g(42)*2+g(23)>=8&&c>=.5)return'High speed steel';if(g(25)>=11)return'Manganese steel';if(g(14)>=1&&c<.1)return'Electrical steel';if(g(28)>=30&&!c)return'Iron and nickel alloy';if(g(60)+g(62)>10)return'Magnet alloy';const o=big.some(z=>z!==6&&w[z]>1.6);if(c>=.02)return(c<.3?'Low':c<.6?'Medium':'High')+' carbon steel'+(o?' with '+nm(big.find(z=>z!==6)):'');}
  if(s===29){if(b===30)return'Brass';if(b===50)return'Bronze';if(b===13)return'Aluminium bronze';if(b===28)return'Cupronickel';if(b===4)return'Beryllium copper';}
  if(s===28){if(b===24&&g(24)>10)return g(42)+g(41)+g(26)>8?'Superalloy':'Nichrome';if(b===29)return'Monel';if(b===22&&g(22)>40)return'Nitinol';}
  if(s===47&&b===29)return g(29)<8?'Sterling silver':'Silver and copper alloy';if(s===79)return`${Math.round(g(79)/100*24)} carat gold`;if((s===50||s===82)&&(b===50||b===82))return'Solder';if(s===50)return b===47||b===29?'Lead-free solder':'Pewter';if(s===13&&b===29)return'Duralumin';
  return M[s].name+' and '+nm(b)+' alloy';}
/* A grain of alloy that something attacks gives up one of its metals: which one is a throw of the dice by how much of each there is. That metal then reacts by its own rules.
   In acid the metals that hold out are left behind; when those are half of the alloy or more, they shield the rest, as gold does for the copper in it. Enough chromium closes the surface with a skin of oxide. */
const throwOf=t=>{let r=R();const x=ALO[t].x;let l=0;for(const z in x){l=+z;if((r-=x[z])<0)return l;}return l;};
function attacked(t){
  const {x,w,s}=ALO[t],zs=Object.keys(x).map(Number),skin=(w[24]||0)>=10.5&&[26,27,28].includes(s),ACIDS=new Set([I.ACID,I.AQUA,I.NITRIC,I.HF]),mine=[];
  for(let u=1;u<N;u++){if(isMade(u)||METAL[u]||u===6||u===1||u===7||!M[u])continue;let sum=0,lo=1e9,act=0,own=0;for(const z of zs){const r=RX[z<<9|u];if(!r)continue;sum+=x[z]*r.p;lo=Math.min(lo,r.min||0);act+=x[z];own=Math.max(own,r.dk||0);}
    if(!act)continue;const acid=ACIDS.has(u),wet=u===WATER||u===I.BRINE||u===8||u===I.NITRIC;let p=sum;if(acid&&act<.5||!acid&&act<.03)continue;if(skin&&wet&&lo<700){if(u!==I.BRINE||w[24]>=16)continue;p*=.05;}
    else if(wet&&!acid&&s===26&&lo<700)p*=Math.max(.05,(1-(w[24]||0)/11)*(1-Math.min(.9,(w[28]||0)/30)));else if(!acid&&act<.3)p*=act/.3;
    mine.push(u);rx([t],[u],{p:Math.min(1,p),min:lo||undefined,fn:(i,n)=>{const z=throwOf(t),r=RX[z<<9|u];if(!r){if(acid){T[i]=z;wake(i);}return;}T[i]=z;react(i,n,r,1);if(T[i]===z&&T[n]===u)T[i]=t;}});}
  return mine;}
// amounts by weight: "Fe 18% Cr 8% Ni" or "18% Cr 8% Ni Fe"; the one without a number is the rest
function readWeights(q){const w={};let left=100,main=0;for(const m of q.replace(/,/g,' ').matchAll(/(?:(\d*\.?\d+)\s*%\s*)?([A-Z][a-z]?)(?![a-z])/g)){const z=I[m[2]];if(!z||z>NZ)return null;if(m[1]===undefined){if(main)return null;main=z;}else{w[z]=(w[z]||0)+ +m[1];left-=+m[1];}}
  if(main){if(left<=0)return null;w[main]=(w[main]||0)+left;}const zs=Object.keys(w);if(!zs.length)return null;let n=0;for(const z of zs)n+=w[z]/M[z].mass;const a={};for(const z of zs){const k=Math.round(w[z]/M[z].mass/n*2000);if(k)a[z]=k;}
  let g=0;for(const z in a){let p=a[z],y=g;while(y)[p,y]=[y,p%y];g=p;}for(const z in a)a[z]/=g;return a;}
