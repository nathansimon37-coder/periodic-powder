/* Going back in time. Every few steps the world is compared with a copy of how it was, one 16 by 16 tile at a time, and only what changed is kept.
   Going back swaps those tiles with the copy, which at once turns the note into one for going forward again. */
const TMN=4,TMMAX=260e6;let tmPast=[],tmAhead=[],tmSize=0,tmSh=null,tmNow=null,tmFull=true,tmNo=0,tmOn=false,tmHold=false;
const tmFields=()=>[T,C,F,A,MELT,B,K,L],TMB=[2,1,1,2,1,2,4,4,2]; // bytes per grain; the last is speed, sideways and down, a byte each
const tmReset=()=>{tmPast=[];tmAhead=[];tmSize=0;tmSh=null;tmFull=true;};
// what is not a grain: air pressure and wind, flying particles, meteors, quakes, how fast each solid piece moves
function tmMisc(){let live=0;for(let c=0;c<AP.length&&!live;c++)if(abs(AP[c])>.05||abs(AU[c])>.05||abs(AV[c])>.05)live=1;const q=(a,m)=>{const o=new Int16Array(a.length);for(let c=0;c<o.length;c++)o[c]=Math.max(-32000,Math.min(32000,a[c]*m));return o;};
  return{tick,twist:twist.map(t=>({...t})),season:wx.season,embers:emberCopy(embers),folk:folkCopy(folk),rods:[rodIn,scram],air:live?[q(AP,64),q(AU,512),q(AV,512)]:null,parts:parts.slice(-2500).map(p=>({...p})),rocks:rocks.map(m=>({...m})),quake:quake&&{...quake},vel:[...bod.values()].map(b=>[b.id,b.vx,b.vy,b.om])};}
const tmView=()=>{const u=(k,c)=>new c(MEMO.buffer,MAP.at[k],NC);return{w:W,h:Hh,f:[u('TMT',Uint16Array),u('TMC',Uint8Array),u('TMF',Uint8Array),u('TMA',Uint16Array),u('TMM',Uint8Array),u('TMB',Uint16Array),u('TMK',Float32Array),u('TML',Float32Array)],v:new Int8Array(MEMO.buffer,MAP.at.TMV,NC*2)};};
function tmTake(){tell();if(tmSh&&(tmSh.w!==W||tmSh.h!==Hh))tmReset();if(!tmSh){tmSh=tmView();RS.tmcopy();tmNow=tmMisc();tmFull=false;return;}
  if(tmAhead.length){for(const d of tmAhead)tmSize-=d.b.byteLength;tmAhead=[];}
  const m=RS.tmtake(tmFull||++tmNo%15===0?1:0),at=NUM[63];tmFull=false;
  const d={r:new Int32Array(MEMO.buffer,MAP.at.TMREC,m).slice(),b:MEMO.buffer.slice(MAP.at.TMBUF,MAP.at.TMBUF+at),m:tmNow};tmNow=tmMisc();tmPast.push(d);tmSize+=at;while(tmSize>TMMAX||tmPast.length>900)tmSize-=tmPast.shift().b.byteLength;}
function tmSwap(d){const live=tmFields(),u8=new Uint8Array(d.b),u16=new Uint16Array(d.b,0,d.b.byteLength>>1),f32=new Float32Array(d.b,0,d.b.byteLength>>2),i8=new Int8Array(d.b);
  for(let q=0;q<d.r.length;q+=3){const t=d.r[q],z=d.r[q+1],x0=(t%TW)<<4,y0=(t/TW|0)<<4,x1=Math.min(W,x0+16),y1=Math.min(Hh,y0+16);AW[t]=Math.max(AW[t],3);HA[t]=Math.max(HA[t],3);
    if(z===8){const s=tmSh.v;let p=d.r[q+2];for(let y=y0;y<y1;y++)for(let x=x0,i=y*W+x0;x<x1;x++,i++){const a=i8[p],b=i8[p+1];i8[p++]=s[i*2];i8[p++]=s[i*2+1];s[i*2]=a;s[i*2+1]=b;VX[i]=a/14;VY[i]=b/14;}continue;}
    const a=live[z],s=tmSh.f[z],o=TMB[z]===1?u8:TMB[z]===2?u16:f32;let p=d.r[q+2]/TMB[z];for(let y=y0;y<y1;y++)for(let i=y*W+x0,e=i+x1-x0;i<e;i++){const v=o[p];o[p++]=s[i];s[i]=v;a[i]=v;}}
  ripClear();const m=d.m;d.m=tmNow;tmNow=m;}
const tmBack=()=>{const d=tmPast.pop();if(!d)return false;tmSwap(d);tmAhead.push(d);return true;},tmForth=()=>{const d=tmAhead.pop();if(!d)return false;tmSwap(d);tmPast.push(d);return true;};
function tmBegin(){if(goal)return false;if(tmOn||mouse.down)return tmOn;if(!tmSh||!tmPast.length)return false;mpStop();tmFull=true;tmTake();tmOn=true;bod.clear();return true;}
// time runs on from here: hand everything back to the physics
function tmEnd(){if(!tmOn)return;tmOn=tmHold=false;const m=tmNow;[rodIn,scram]=m.rods;rxSet();coarse();wfNew=true;if(m.air){for(let c=0;c<AP.length;c++){AP[c]=m.air[0][c]/64;AU[c]=m.air[1][c]/512;AV[c]=m.air[2][c]/512;}}else{AP.fill(0);AU.fill(0);AV.fill(0);}APW.fill(0);SWRL.fill(0);AUW.fill(0);AVW.fill(0);APO.set(AP);
  parts=m.parts.map(p=>({...p}));rocks=m.rocks.map(p=>({...p}));quake=m.quake&&{...m.quake};twist=(m.twist||[]).map(t=>({...t}));if(wx.run)wx.season=m.season;going=null;lumpOff=0;tick=m.tick;calmTill=tick+40;folk=folkCopy(m.folk);for(const p of folk)p.away=0;shots=[];beams=[];fronts=[];blastOn=null;embers=emberCopy(m.embers||[]);rings=[];lit.clear();over.clear();splashes.length=thrown.length=0;setting=[];bod.clear();
  const vel=new Map(m.vel.map(v=>[v[0],v])),used=new Set(),seen=new Uint8Array(NC);for(let i=0;i<NC;i++)if(F[i]===2)used.add(B[i]);
  for(let i=0;i<NC;i++){if(F[i]!==2||seen[i])continue;const old=B[i],st=[i],out=[];seen[i]=1;while(st.length){const c=st.pop();out.push(c);const x=c%W;for(const j of [x?c-1:-1,x<W-1?c+1:-1,c-W,c+W])if(j>=0&&j<NC&&!seen[j]&&F[j]===2&&B[j]===old&&T[j]){seen[j]=1;st.push(j);}}
    let id=old;if(!id||bod.has(id)){do id=freshB();while(used.has(id));used.add(id);for(const c of out)B[c]=id;}const o=build(out,id),v=vel.get(old);if(v){o.vx=v[1];o.vy=v[2];o.om=v[3];}}
  AW.fill(30);HA.fill(12);SEEN.fill(1);LQ.fill(1);fresh0=true;tmFull=true;}
const tmAgo=()=>tmAhead.length*TMN/60;
function tmGo(n){if(!tmBegin())return;while(tmAhead.length<n&&tmBack());while(tmAhead.length>n&&tmForth());}
