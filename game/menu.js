/* ---------- one menu for every material ---------- */
// what each filter lets through; a material counts by how the game treats it, not by a list kept by hand
const ROOMT=293,BYKIND={metal:m=>m.id<=NZ?'aetplcu'.includes(m.cat):METAL[m.id]||METALLIC[m.id]&&m.key!=='CLAY',gas:m=>stateOf(m.id,ROOMT)===3,liquid:m=>stateOf(m.id,ROOMT)===2,boom:m=>!!EX[m.id]||!!LIM[m.id],burn:m=>!EX[m.id]&&IG[m.id]>0&&IG[m.id]<8000,radio:m=>!!RD[m.id]||!!FIS[m.id],mag:m=>!!FERRO[m.id]||m.key==='MAGN',power:m=>!!CD[m.id]&&m.tab!=='wi'};
const FILTERS=[['all','Everything'],['el','Elements'],['co','Compounds'],['metal','Metals'],['gas','Gases'],['liquid','Liquids'],['boom','Explosive'],['burn','Burns'],['radio','Radioactive'],['mag','Magnetic'],['power','Conducts'],['pt','Subatomic'],['wi','Wires'],['my','Mine']];
let filter='all',kind='all',shownFor='';
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k))||[];localStorage.setItem(k,JSON.stringify(v));}catch{}return[];};
let favs=store('pp-fav').filter(k=>I[k]),recent=store('pp-recent').filter(k=>I[k]);
const listed=m=>m&&m.id!==PV&&m.tab&&m.tab!=='hid';
const inKind=m=>kind==='all'||(kind==='sf')===(m.tab==='sf');
const inFilter=(m,f=filter)=>f==='all'||(BYKIND[f]?!!BYKIND[f](m):f==='wi'?m.tab==='wi'||m.key==='BATT'||m.key==='MAGN':m.tab===f);
const WRITTEN={NH3:'NH₃',LYE:'NaOH',NITRIC:'HNO₃'};let chemOf=null;const formulaOf=t=>{if(M[t]&&WRITTEN[M[t].key])return WRITTEN[M[t].key];if(!chemOf){known('');chemOf=new Map();for(const [f,v] of natives)if(v&&v.t&&!chemOf.has(v.t)&&/\D/.test(f))chemOf.set(v.t,pretty(unkey(f)));}return M[t]&&M[t].made?M[t].sym:t>NZ?chemOf.get(t)||'':M[t].sym;};
const used=t=>{const m=M[t];if(!m||isMade(t)||t>=N||m.tab==='hid')return;recent=[m.key,...recent.filter(k=>k!==m.key)].slice(0,10);store('pp-recent',recent);};
const star=t=>{const m=M[t];if(!m||isMade(t)||t>=N)return;favs=favs.includes(m.key)?favs.filter(k=>k!==m.key):[...favs,m.key].slice(-16);store('pp-fav',favs);quick();info();};
const matBtn=m=>{const b=document.createElement('button');b.dataset.t=m.id;b.setAttribute('aria-label',m.name);b.onclick=()=>{pick(m.id);openTray('');};b.oncontextmenu=e=>{e.preventDefault();star(m.id);};peekOn(b,{t:m.id});return b;};
const mineBtn=d=>{const b=document.createElement('button'),i=document.createElement('i'),n=document.createElement('span');i.style.background=d.k==='mix'?'linear-gradient(#ffb070,#70b0ff)':'#'+(d.c||tint(unkey(d.f))||mixCol(unkey(d.f)));n.textContent=d.n;b.append(i,n);b.setAttribute('aria-label',d.n);peekOn(b,d.k==='mix'?{name:d.n,icon:'mix',tip:'A mixture you made.'}:{def:d});b.onclick=()=>{if(choose(d))openTray('');};return b;};
const listBtn=m=>{const b=matBtn(m),i=document.createElement('i'),n=document.createElement('span'),f=formulaOf(m.id);i.style.background=`rgb(${m.col})`;n.textContent=m.name;b.append(i,n);if(f&&f!==m.name){const s=document.createElement('small');s.textContent=f;b.append(s);}return b;};
function quick(){const q=$('quick'),row=(l,n)=>{if(!l.length)return;const s=document.createElement('span');s.textContent=n;q.append(s,...l.map(k=>{const b=listBtn(M[I[k]]);b.querySelector('small')?.remove();return b;}));};q.replaceChildren();row(favs,'Favorites');row(recent.filter(k=>!favs.includes(k)).slice(0,Math.max(0,8-favs.length)),'Recent');q.hidden=!q.children.length;marks();}
const plainF=s=>s.replace(/[₀-₉]/g,c=>c.charCodeAt(0)-8320).toLowerCase();
// name, symbol or formula; the closest match comes first
function seek(q){const f=readFormula(query.trim()),nat=f&&known(fkey(f)),zs=f&&Object.keys(f),el=zs&&zs.length===1?+zs[0]:0;const l=[];for(const m of M){if(!listed(m)||isMade(m.id)||m.id>=N)continue;const n=m.name.toLowerCase(),s=(m.sym||'').toLowerCase();let v=n===q||s===q?0:nat&&nat.t===m.id||el===m.id||plainF(formulaOf(m.id))===q?1:n.startsWith(q)?2:n.split(/[\s-]/).some(w=>w.startsWith(q))?3:n.includes(q)?4:9;if(v<9)l.push([v,m]);}return l.sort((a,b)=>a[0]-b[0]||a[1].name.length-b[1].name.length).map(e=>e[1]);}
// real compounds that are not in the game's own list but that Create knows
function fromBook(q){lookup();const f=readFormula(query.trim()),k=f?fkey(f):'',l=[];if(q.length<2)return l;for(const r of BOOKN){const n=r.n.toLowerCase();if(!(r.f===k||n.includes(q)))continue;const nat=known(r.f);if(nat&&nat.t)continue;l.push([r.f===k||n===q?0:n.startsWith(q)?1:2,r]);}return l.sort((a,b)=>a[0]-b[0]||a[1].n.length-b[1].n.length).slice(0,18).map(e=>e[1]);}
// sorting by a characteristic: the same figures the panel shows. Whatever has no such figure is left out and counted
const big=v=>v>=1e9?`${+(v/1e9).toPrecision(2)} billion`:v>=1e6?`${+(v/1e6).toPrecision(2)} million`:(+(+v).toPrecision(3)).toLocaleString('en-US',{maximumSignificantDigits:3});
const plain=m=>m.id!==FIRE&&!HARD[m.id]&&m.tab!=='sf',melts=m=>!PH[m.id]&&m.bl>m.ml&&m.ml>=2&&m.ml<8e9;
// how hard something is to squash or break, as a share of steel. Figures that stand for a whole group of metals say about
const firm=m=>STR[m.id]&&m.phase!==3&&m.phase!==2&&!FIX[m.id]&&!(m.ml<ROOMT)?STR[m.id][0]:null,firmText=(v,m)=>v>1e8?'unbreakable':`${v===2600||v===1200||m.made?'about ':''}${+(v/STR[I.STEEL][0]*100).toPrecision(2)}% of steel`;
const SORTS={'':['Usual order'],
  str:['Strength, soft to hard',firm,firmText,1],
  slip:['Grip, slippery to grippy',m=>firm(m)!==null?slickOf(m.id,ROOMT):m.id===WATER?slickOf(WATER,268):null,(v,m)=>(+v.toPrecision(2))+(m.id===WATER?' as ice':'')+' on steel',1],
  duc:['Stretch before it breaks',m=>firm(m)!==null&&firm(m)<1e8?DUC[m.id]:null,v=>v?+(+v).toPrecision(2)+'%':'none, it snaps'],
  den:['Density',m=>m.den>0&&m.den<100?m.den:null,v=>big(v)+' g/cm³'],
  mj:['Energy per kilo',m=>MJ[m.id]?MJ[m.id][0]:null,(v,m)=>big(v)+' MJ/kg, '+{x:'exploding',b:'burning',f:'splitting',a:'with matter'}[MJ[m.id][1]]],
  mv:['Energy per litre',m=>MJ[m.id]&&m.den>0&&m.den<100?MJ[m.id][0]*m.den:null,(v,m)=>big(v)+' MJ/L, '+{x:'exploding',b:'burning',f:'splitting',a:'with matter'}[MJ[m.id][1]]],
  det:['Detonation speed',m=>{const s=SPEED[m.id],q=s&&s[0]==='Detonates at'&&/([\d,]+) metres/.exec(s[1]);return q?+q[1].replace(/,/g,''):null;},v=>v.toLocaleString('en-US')+' m/s'],
  ig:['Catches fire or goes off at',m=>EX[m.id]?SEC[m.id]?null:EX[m.id][0]:IG[m.id]>0&&IG[m.id]<8000?IG[m.id]:null,v=>cel(v)],
  ml:['Melting point',m=>melts(m)?m.ml:null,v=>cel(v)],
  fp:['Flash point, easy to light first',m=>FPT[m.id]&&BL[m.id]>ROOMT?FPT[m.id]:null,v=>cel(v),1],
  fl:['Flame speed',m=>LIM[m.id]&&!EX[m.id]?SLM[m.id]:null,(v,m)=>`${m.made&&!m.def.sl&&!QUICK[m.def.f]?'about ':''}${+(+v).toPrecision(2)} m/s in ${BL[m.id]>ROOMT?'its vapour':'air'}`],
  bl:['Boiling point',m=>PH[m.id]||m.breaks||m.bl>=8.9e9?null:Math.max(m.bl,m.ml),v=>cel(v)],
  ecd:['Conducts electricity',m=>ECD[m.id]>=.01?ECD[m.id]:null,v=>big(v)+' MS/m'],
  tc:['Conducts heat',m=>plain(m)?TC[m.id]:null,v=>big(v)+' W/m·K'],
  cp:['Specific heat',m=>plain(m)?CP[m.id]:null,v=>big(v)+' J/g·K'],
  vis:['Thickness as a liquid',m=>(!PH[m.id]&&m.ml<8e9&&m.bl>m.ml)||PH[m.id]===2?viscAt(m.id,Math.max(ML[m.id],ROOMT)):null,(v,m)=>big(v)+' mPa·s'+(ML[m.id]>ROOMT+5?' melted':'')]};
let sortBy='',sortUp=false;
function ranked(p,ms,own){const [,get,say]=SORTS[sortBy],l=[];let no=0;
  for(const m of ms){const v=get(m);if(v===null||v===undefined||!isFinite(v))no++;else l.push([v,()=>listBtn(m),say(v,m),m.name]);}
  for(const d of own){if(d.k==='mix'){no++;continue;}makeUp(PV,d);const m=M[PV],v=get(m);if(v===null||v===undefined||!isFinite(v))no++;else l.push([v,()=>mineBtn(d),say(v,m),d.n]);}
  l.sort((a,b)=>(sortUp?a[0]-b[0]:b[0]-a[0])||a[3].localeCompare(b[3]));const d=document.createElement('div');d.className='list ranked';
  for(const [,make,txt] of l){const b=make(),t=document.createElement('small');b.querySelector('small')?.remove();t.className='fig';t.textContent=txt;b.querySelector('span').append(t);d.append(b);}
  if(l.length)p.append(d);if(no||!l.length){const e=document.createElement('p');e.textContent=l.length?`${no} more ${no===1?'has':'have'} no figure for this.`:'None of these has a figure for this.';p.append(e);}}
function openMake(txt){openTray('make');if(txt){$('mkq').value=txt;$('mkq').oninput();}}
const fuelled=()=>kind!=='sf'&&['all','co','liquid','boom','burn'].includes(filter)?FUELS:[];
function palette(){const p=$('pal'),q=query.trim().toLowerCase();p.replaceChildren();
  if(tray==='bu'){stampShelf(p);const d=document.createElement('div');d.className='list';for(const n in BUILDS){const b=document.createElement('button');b.dataset.b=n;peekOn(b,{build:n});b.onclick=()=>{buildSel=n;hover=null;queueMicrotask(()=>openTray(''));tool='build';info();marks();};const c=document.createElement('canvas'),t=template(n);c.width=t.w;c.height=t.h;c.className='pv';c.getContext('2d').drawImage(t.pv,0,0);b.append(c,n);d.append(b);}p.append(d);marks();return;}
  $('sortup').hidden=!sortBy;$('sortup').textContent=sortUp?'Lowest first':'Highest first';
  if(sortBy&&filter!=='pt'){$('eltab').hidden=$('ptbox').hidden=$('sets').hidden=$('setp').hidden=$('setl').hidden=$('setf').hidden=true;const own=kind==='sf'||filter!=='all'&&filter!=='my'?[]:[...fuelled(),...mine].filter(d=>!q||d.n.toLowerCase().includes(q));ranked(p,(q?seek(q):M.filter(m=>listed(m)&&!isMade(m.id)&&m.id<N)).filter(m=>inKind(m)&&(filter==='my'?false:inFilter(m))),own);marks();return;}
  const only=filter==='pt'||filter==='wi'||filter==='my';$('eltab').hidden=!!q||only||kind==='sf'||filter==='co';
  if(!$('eltab').hidden)for(const b of $('eltab').children)if(b.dataset.t)b.classList.toggle('dim',!inFilter(M[+b.dataset.t]));
  const sec=(name,ms,make=listBtn)=>{if(!ms.length)return 0;const h=document.createElement('h3'),d=document.createElement('div');h.textContent=name;d.className='list';d.append(...ms.map(make));p.append(h,d);return ms.length;};let n=0;
  if(q){n+=kind==='sf'?0:sec('Fuels',fuelled().filter(d=>d.n.toLowerCase().includes(q)||'fuels'.startsWith(q)),mineBtn);n+=kind==='sf'?0:sec('Made by you',mine.filter(d=>d.n.toLowerCase().includes(q)),mineBtn);n+=sec('In the game',seek(q).filter(m=>inKind(m)&&inFilter(m)));if(kind!=='sf'&&(filter==='all'||filter==='co'))n+=sec('Real compounds you can add',fromBook(q),r=>{const b=document.createElement('button'),s=document.createElement('small'),t=document.createElement('span'),d={...r,k:'real'};t.textContent=r.n;s.textContent=pretty(unkey(r.f));b.append(t,s);b.setAttribute('aria-label',r.n);peekOn(b,{def:d});b.onclick=()=>{if(choose(d))openTray('');};return b;});
    if(!n){const d=document.createElement('p'),b=document.createElement('button');d.textContent='Nothing by that name or formula here. ';b.textContent='Try it in Create';b.id='trymake';b.onclick=()=>openMake(query.trim());d.append(b);p.append(d);}}
  else{const all=M.filter(m=>listed(m)&&m.id>NZ&&inKind(m)&&inFilter(m)),of=t=>all.filter(m=>m.tab===t);
    if(filter==='wi')n+=sec('Wires and machines',all);else{n+=sec('Fuels',fuelled(),mineBtn);n+=sec('Compounds and mixtures',of('co'));n+=sec('Sci-fi',of('sf'));if(!only&&filter!=='co')n+=sec('Wires and machines',of('wi'));if(kind!=='sf'&&(filter==='all'||filter==='my'))n+=sec('Made by you',mine,mineBtn);}
    if(filter==='my'&&!n){const d=document.createElement('p');d.textContent='Nothing yet. Use Create a material: put elements together, keep the result, and it is listed here.';p.append(d);n=1;}
    if(!n&&filter!=='pt'&&$('eltab').hidden){const d=document.createElement('p');d.textContent='None of these. Try another filter.';p.append(d);}}
  $('ptbox').hidden=!!q||kind==='sf'||!(filter==='pt'||filter==='all');$('sets').hidden=filter!=='wi'||!!q;$('setp').hidden=!(kind==='sf'&&filter==='all'||filter==='sf'||q&&'portal'.startsWith(q)&&q.length>2);$('setl').hidden=!(kind==='sf'&&filter==='all'||filter==='sf'||q&&'laser'.startsWith(q)&&q.length>1);$('setf').hidden=!(filter==='all'||filter==='sf'||filter==='wi'||q.length>1&&['life','shield','firework','conway','light','filter','quartz','ray','emitter'].some(k=>k.startsWith(q)||q.startsWith(k)));marks();}
$('sLASC').append(...LASER.map((l,q)=>new Option(l[0],q+1)));$('sLASC').onchange=e=>{SET[LASR].c=+e.target.value;};$('sLASP').oninput=e=>{SET[LASR].p=+e.target.value;$('sLASN').textContent=LNAME[SET[LASR].p];};
$('sCONW').append(...LRULES.map((l,q)=>new Option(l.n,q+1)));$('sCONW').onchange=e=>{SET[CONW]=+e.target.value;};$('sFWST').append(...Object.entries(FWC).map(([k,l])=>new Option(l[0],k)));$('sFWST').value=38;$('sFWST').onchange=e=>{SET[FWST]=+e.target.value;};$('sSHGN').oninput=e=>{SET[SHGN]=+e.target.value;$('sSHGNn').textContent=`${SET[SHGN]} cells`;};
$('sRAYK').append(...RKIND.map((l,q)=>new Option(l,q)));$('sRAYK').onchange=e=>{raySet.k=+e.target.value;$('sRAYM').parentNode.hidden=raySet.k!==2;};$('sRAYM').value='Water';$('sRAYM').onchange=e=>{const v=e.target.value.trim().toLowerCase(),m=M.find(m=>m&&m.id&&m.tab!=='hid'&&m.name.toLowerCase()===v);raySet.m=m?m.id:v?raySet.m:0;e.target.value=raySet.m?M[raySet.m].name:'';};
$('sFILT').append(...LASER.map((l,q)=>new Option(q?l[0]:'Grey',q+1)));$('sFILT').value=2;$('sFILT').onchange=e=>{SET[FILT]=+e.target.value;};
$('sPORT').onchange=e=>{const v=Math.round(+e.target.value);SET[PORT]=v>=1&&v<=99?v:1;e.target.value=SET[PORT];};
function setFilter(f){filter=f;for(const b of $('cat').children)b.setAttribute('aria-pressed',b.dataset.k===f);palette();}
function setKind(k){kind=k;for(const b of $('kind').children)b.setAttribute('aria-pressed',b.dataset.k===k);palette();}
const chip=(id,l,on)=>{for(const [k,n] of l){const b=document.createElement('button');b.dataset.k=k;b.textContent=n;b.onclick=()=>on(k);$(id).append(b);}};
chip('cat',FILTERS,k=>setFilter(filter===k?'all':k));chip('kind',[['all','All'],['real','Real'],['sf','Sci-fi']],setKind);
{const d=$('eltab');for(let z=1;z<=NZ;z++){const b=matBtn(M[z]),[r,c]=pos(z);b.textContent=M[z].sym;b.style.cssText=`grid-row:${r};grid-column:${c};background:${CAT[M[z].cat]}`;d.append(b);}const g=document.createElement('div');g.className='gap';d.append(g);}
const setFull=v=>{$('info').classList.toggle('full',v);$('moreb').textContent=v?'Less':'More';$('moreb').setAttribute('aria-expanded',v);try{localStorage.setItem('pp-more',v?1:0);}catch{}};
$('moreb').onclick=()=>setFull(!$('info').classList.contains('full'));{let v=false;try{v=localStorage.getItem('pp-more')==='1';}catch{}setFull(v);}
$('starb').onclick=()=>star(sel);$('makeb').onclick=()=>openMake(query.trim());$('mkback').onclick=()=>openTray('mat');
// the old separate menus are now filters of this one
const SAME={el:['mat','el'],co:['mat','co'],sf:['mat','all','sf'],pt:['mat','pt'],wi:['mat','wi'],my:['mat','my'],time:['world']};
const PANELS={mat:'mat',bu:'mat',life:'life',make:'make',goals:'goals',tools:'tools',world:'world',look:'look',brush:'brush',notes:'notes'};
function openTray(k){const s=SAME[k];if(s){k=s[0];if(s[1]){filter=s[1];kind=s[2]||'all';}}else if(k==='mat'){filter='all';kind='all';}
  tray=k;hover=null;$('tray').hidden=!k;if(k){for(const e of document.querySelectorAll('#tray .panel'))e.hidden=e.dataset.p!==PANELS[k];
    if(PANELS[k]==='mat'){const bu=k==='bu';query=$('q').value='';for(const i of ['quick','eltab','find','ptbox','sets','setp','setl','setf'])$(i).hidden=bu;$('sttop').hidden=!bu;if(!bu){setFilter(filter);setKind(kind);quick();}else{palette();homeWake();}$('matscroll').scrollTop=0;}
    $('info').hidden=k==='world'||k==='look'||k==='goals'||k==='brush'||k==='notes';if(k==='notes')patchShow();if(k==='goals')goalList();if(k==='brush')brushShow();}
  for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.k===tray||tray==='make'&&b.dataset.k==='mat');$('brushb').setAttribute('aria-pressed',tray==='brush');info();}
for(const [k,n] of [['mat','Particles'],['bu','Builds'],['life','Life'],['tools','Tools'],['world','World'],['look','View'],['goals','Challenges'],['notes','Patch notes']]){const b=document.createElement('button');b.dataset.k=k;b.textContent=n;b.onclick=()=>openTray(tray===k?'':k);$('tabs').append(b);}
$('now').onclick=()=>openTray(tray?'':tool==='build'||tool==='stamp'||tool==='copy'||tool==='cut'?'bu':PTS[tool]?'pt':LIFE[tool]?'life':tool?'tools':'mat');$('brushb').onclick=()=>openTray(tray==='brush'?'':'brush');
$('sortby').append(...Object.entries(SORTS).map(([k,v])=>new Option(v[0],k)));$('sortby').onchange=e=>{sortBy=e.target.value;sortUp=!!SORTS[sortBy][3];palette();};$('sortup').onclick=()=>{sortUp=!sortUp;palette();};
$('q').oninput=e=>{query=e.target.value;palette();};$('q').onkeydown=e=>{if(e.key==='Enter'){const b=$('pal').querySelector('.list button');if(b)b.click();}};

/* ---------- brush settings ---------- */
seg('form',[['auto','Auto'],['powder','Powder'],['chunk','Chunk'],['block','Fixed']],()=>form,k=>{form=k;brushShow();});
{const tip={auto:'Metals pour as grains; walls and explosives stay put.',powder:'Loose grains.',chunk:'One solid piece that falls, tips, breaks and gets thrown by blasts.',block:'Bolted in place. Never moves, whatever the pressure.'};$('formtip').textContent=tip.auto;for(const b of $('form').children)b.addEventListener('click',()=>{$('formtip').textContent=tip[b.dataset.k];});}
seg('heat',[['room','Ambient'],['solid','Solid'],['liquid','Liquid'],['gas','Gas'],['plasma','Plasma']],()=>pour,k=>{pour=k;brushShow();});
seg('shapes',[['circle','Circle'],['square','Square'],['triangle','Triangle']],()=>shape,k=>setShape(k));
$('bwr').oninput=e=>setBrush(0,(e.target.value-1)/2,bh);$('bhr').oninput=e=>setBrush(0,bw,(e.target.value-1)/2);
$('dens').oninput=e=>{dense=e.target.value/100;brushShow();};
$('ptemp').onchange=e=>{const v=parseFloat(e.target.value);pourAt=isFinite(v)?Math.max(1,Math.min(KTOP,v+273.15)):0;e.target.value=pourAt?Math.round(pourAt-273.15):'';brushShow();};$('pclear').onclick=()=>{pourAt=0;$('ptemp').value='';brushShow();};
function brushShow(){if(tray!=='brush')return;for(const b of $('shapes').children)b.setAttribute('aria-pressed',b.dataset.k===shape);const w=2*bw+1,h=2*bh+1;$('bwr').value=w;$('bhr').value=h;$('bwv').textContent=w+' px';$('bhv').textContent=h+' px';$('densv').textContent=Math.round(dense*100)+'%';$('dens').value=dense*100;$('pclear').hidden=!pourAt;$('heat').style.opacity=pourAt?.5:1;
  const c=$('bpv'),x=c.getContext('2d'),n=c.width,s=Math.max(1,Math.floor((n-8)/Math.max(w,h))),k=(n-8)/Math.max(w,h),u=k<1?k:s,ox=(n-w*u)/2,oy=(n-h*u)/2,col=tool?[211,222,252]:M[sel].col,loose=form==='powder'||form==='auto'&&!M[sel].block;let cells=0;x.fillStyle='#0b0e1a';x.fillRect(0,0,n,n);x.fillStyle=`rgb(${col})`;
  eachPen((a,b)=>{cells++;if(!loose||(Math.sin(a*12.9898+b*78.233)*43758.5453%1+1)%1<dense)x.fillRect(ox+(a+Math.floor(bw))*u,oy+(b+Math.floor(bh))*u,u>3?u-1:u,u>3?u-1:u);});$('bcount').textContent=`${cells.toLocaleString('en-US')} ${cells===1?'pixel':'pixels'}`;}
