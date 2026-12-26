/* ---------- weather you set yourself: wind, warmth, rain, seasons, tornadoes ----------
   The wind drives the same moving air as fires and blasts (flow.js), so it goes round buildings, speeds up over them and leaves calm air behind.
   A tornado is only a strong updraught in that air. What it draws in along the ground follows, because air cannot leave a gap. */
const calmWx=()=>({wind:null,heat:0,season:-1,run:false,rain:0});let wx=calmWx(),gale=0,twist=[],stormy=false,warmTold=0,rainAt=[.2,.5,.8];
const YEAR=14400; // steps in a year when the seasons pass by themselves: four minutes
// 0 is midwinter, .5 midsummer. Outdoors the year swings from about -8 to 30 degrees
const yearK=()=>env.sky&&wx.season>=0?-10-19*Math.cos(wx.season*6.2832):0,sunShift=()=>env.sky&&wx.season>=0?-.25*Math.cos(wx.season*6.2832):0;
const airK=()=>Math.max(2,env.K+wx.heat+yearK());
const nowWarm=()=>{warmTold=airK();ambient();HA.fill(12);fresh0=true;};
function storm(){
  if(wx.run&&env.sky){wx.season=(Math.max(0,wx.season)+1/YEAR)%1;if(abs(airK()-warmTold)>.7)nowWarm();}
  const g=wx.wind===null?0:wx.wind*.4,gusty=1+.22*Math.sin(tick/83)+.12*Math.sin(tick/29);
  if(wx.wind===null)gale=0;else if(abs(g)<.3){gale=0;wind=AIRM?g*.6:0;}else{gale=AIRM?g*gusty:0;wind=0;}
  for(const t of twist){t.age++;t.w+=(R()-.5)*.02;t.w=Math.max(-.3,Math.min(.3,t.w))*.995;t.x+=t.w+gale*.12;if(t.x<-20||t.x>W+20)t.age=t.life;
    const k=t.pow=Math.min(1,t.age/90,(t.life-t.age)/120)*t.s; // it takes a while to form, and to die down
    // the air in the core is thin and cold, so what damp it holds turns to mist: that is the funnel you see
    if(k>1)for(let q=0,n=Math.ceil(Hh*t.r*.05);q<n;q++){const y=R()*Hh|0,b=y/4|0,x=Math.round((t.x/4+twistX(b))*4+(R()+R()-1)*t.r*2.6*(1+(1-y/Hh)*1.5)),j=y*W+x;if(x<0||x>=W||T[j]||BLK[CI[j]])continue;put(j,SMOK,AMB[y]);L[j]=25+R()*45;}}
  twist=twist.filter(t=>t.age<t.life);stormy=!!AIRM&&!!grav&&(abs(gale)>.3||twist.length>0);
  if(stormy&&flowing)tear();
  if(wx.rain&&env.sky&&AIRM){ // damp air blows in high up and gathers in a few banks of cloud
    let n=wx.rain*W/1400;n=Math.floor(n)+(R()<n%1?1:0);for(;n>0;n--){const q=R()*3|0;rainAt[q]=(rainAt[q]+(wind+gale*.3)/W+(R()-.5)*.002+1)%1;const x=((rainAt[q]*W+(R()+R()+R()-1.5)*W*.09|0)+W)%W,y=Hh*(.07+.1*(R()+R())/2)|0,j=y*W+x;if(!T[j])put(j,CLOUD,AMB[y]);}}}
// leaves, panes and planks that are fixed tear off once the wind presses harder than they hold; stone and steel stay
function tear(){for(let c=tick%4;c<FXN.length;c+=4){const u=FXN[c],v=FYN[c],m=Math.sqrt(u*u+v*v);if(m<2||SOL[c])continue;let x=c%PW*4+R()*4,y=(c/PW|0)*4+R()*4;const along=R()<.5,o=R()*4|0,sx=along?DX[o]:u/m,sy=along?DY[o]:v/m; /* straight at it, or sideways off a surface it streams along */for(let q=0;q<(along?8:16);q++){x+=sx;y+=sy;const a=x|0,b=y|0;if(x<0||y<0||a>=W||b>=Hh)break;const j=b*W+a,t=T[j];if(!t||PH[t]===3)continue;
    if(F[j]===1&&!FIX[t]){const ov=m*m*(t===I.PLANT?.065:t===I.GLASS||t===I.WOOD?.08:.012)/holdsTo(t,K[j]);if(ov>1&&R()<Math.min(.5,(ov-1)*.4)){F[j]=0;VX[j]=clampV(u*.6);VY[j]=clampV(v*.6-.4*grav);wake(j);if(t===I.GLASS&&R()<.2)heard('shatter',a,b,2,0);}}break;}}}
const twistX=b=>(1-b/PH2)*5*Math.sin(tick*.045+b*.09);
function touchDown(x,size){if(!AIRM||!grav){say('A tornado needs air and gravity');return;}if(twist.length>2)twist.shift();const z=Math.max(0,Math.min(1,size/40));twist.push({x,age:0,life:1500+z*900,s:4.5+z*4.5,r:2+z*3.5,w:(R()-.5)*.3,pow:0});}
// what moving air does to one face of a solid piece. Air that runs against it pushes; air that streams along it or away from it pulls, about half as hard, which is what lifts roofs. Twice the speed is four times the force
function windOn(x,y,d,id,bu,bv){let c=-1;for(let q=1;q<13;q++){const a=x+DX[d]*q,b=y+DY[d]*q;if(a<0||b<0||a>=W||b>=Hh)break;const j=b*W+a,t=T[j];if(q===1&&F[j]===2&&B[j]===id)return 0;if(F[j]||t&&PH[t]!==3&&stateOf(t,K[j],j)!==3)break;if(!SOL[CI[j]])c=CI[j];}if(c<0)return 0;const u=FXN[c]-bu,w=FYN[c]-bv,v=DX[d]?u*DX[d]:w*DY[d],m=u*u+w*w;if(m<.06)return 0;const f=v<0?Math.min(1,-v*3/Math.sqrt(m)):0; /* a wall turns the wind aside, so its whole speed counts as soon as it comes at the face */return m*(.0525*f-.0175);}
const stormTell=()=>{NUM[90]=stormy?gale:0;NUM[91]=stormy?twist.length:0;NUM[92]=stormy?1:0;for(let q=0;q<twist.length;q++){const t=twist[q];NUM[93+q*3]=t.x/4;NUM[94+q*3]=t.pow;NUM[95+q*3]=t.r;}};
// the push of the wind and the pull of tornadoes on the air itself, between carrying the flow along and evening out its pressure
function blowAir(P,Q){for(let b=0;b<Q;b++){for(let a=0,c=b*P;a<P;a++,c++){if(SOL[c])continue;if(gale){const r=a<4||a>=P-4?.5:.05;FU[c]+=(gale*1.25-FU[c])*r;}}
    for(const t of twist){const h=1-b/Q,x=t.x/4+twistX(b),r=t.r*(1+h*1.2),sw=.18*Math.sin(tick*.13+b*.27)*t.pow;for(let a=Math.max(0,Math.ceil(x-r*3)),e=Math.min(P-1,x+r*3);a<=e;a++){const c=b*P+a;if(SOL[c])continue;const d=(a-x)/r,z=1/(1+d*d),g=z*z;FV[c]+=(-grav*t.pow*g-FV[c])*.4*g;FU[c]+=sw*g;}}}}
/* the sliders */
const SEASONS=['midwinter','late winter','early spring','spring','late spring','early summer','midsummer','late summer','early autumn','autumn','late autumn','early winter'];
const windName=v=>{const a=abs(v);return a<.5?'still':(a<1.5?'breeze':a<3.5?'strong wind':a<6?'gale':a<8.5?'storm':'hurricane')+(v>0?' →':' ←');};
function wxShow(){$('wwind').value=wx.wind??0;$('wwindv').textContent=wx.wind===null?'as it comes':windName(wx.wind);$('wheat').value=wx.heat;$('wheatv').textContent=`${Math.round(airK()-273.15)} °C`;$('wrain').value=wx.rain;$('wrainv').textContent=wx.rain?wx.rain<3?'drizzle':wx.rain<7?'rain':'downpour':'as it comes';$('wseas').value=wx.season<0?0:wx.season;$('wseasv').textContent=wx.season<0?'none':SEASONS[Math.round(wx.season*12)%12];$('wrun').setAttribute('aria-pressed',wx.run);}
const outside=()=>{if(!env.sky){setEnv(ENVS[6]);say('That needs a sky, so this is outdoors now');}};
function wxInit(){const on=(id,f)=>{$(id).oninput=e=>{f(+e.target.value);wxShow();};$(id).onchange=e=>e.target.blur();};
  on('wwind',v=>{wx.wind=v;if(v&&!AIRM)say('There is no air here to blow');});on('wheat',v=>{wx.heat=v;nowWarm();});on('wrain',v=>{if(v)outside();wx.rain=v;});on('wseas',v=>{outside();wx.season=v%1;nowWarm();});
  $('wrun').onclick=()=>{outside();wx.run=!wx.run;if(wx.run&&wx.season<0)wx.season=.25;nowWarm();wxShow();};$('wcalm').onclick=()=>{wx=calmWx();twist=[];nowWarm();wxShow();};$('wtwist').onclick=()=>{touchDown(W*(.15+R()*.7),brush);openTray('');};wxShow();}
