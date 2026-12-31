/* ---------- ultimate moves ----------
   Everyone with powers gets one at random when they appear, with a colour and strength of its own. It has to be earned: the meter fills with time, and faster
   by dealing and taking blows. Then follows a moment of gathering strength, in which a hard hit still stops it. Like the powers, a move only heats,
   cools, pushes, strikes or shakes; what that does to the city is up to what the city is made of. */
const ULT={ // name, how long it lasts, what it does
  wave:['Wave',80,'One huge beam from both hands. It melts and tears through nearly everything.'],
  comet:['Meteor Fall',70,'Calls down rocks from space.'],
  storm:['Storm',90,'A shower of lightning.'],
  zero:['Zero',60,'A ring of cold near absolute zero that spreads and freezes all it passes.'],
  well:['Singularity',110,'Drags everything loose to one point and then lets it fly.'],
  quake:['Earthbreaker',4,'A blow to the ground that sends a shock wave through the city.'],
  nova:['Nova',6,'All strength at once: heat and a shock wave in every direction.'],
  volley:['Barrage',70,'Dozens of energy blasts in a few seconds.']};
const ULTC=[['Crimson','ff4048'],['Solar','ffc030'],['Azure','40a0ff'],['Emerald','40e080'],['Violet','b060ff'],['Phantom','e0e8ff'],['Rose','ff70c0'],['Ember','ff8030']],GATHER=55;
const dealUlt=()=>{const c=oneOf(ULTC),k=oneOf(Object.keys(ULT));return{k,n:c[0]+' '+ULT[k][0],c:'#'+c[1],q:+(.8+R()*.45).toFixed(2)};};
const handOf=p=>[p.x+.5+p.f*2.2,p.y-5];
const earn=(p,n)=>{if(p&&p.ult&&!p.cast)p.ul=Math.min(100,(p.ul||0)+n);};
function goUlt(p,ax,ay){if(!p||!p.ult||(p.ul||0)<100||p.dead||p.rag||p.cast||p.weak>0)return false;p.ul=0;p.cast={t:0,ax,ay};p.f=ax<p.x?-1:1;heard('rumble',p.x,p.y,6);return true;}
// a wave of pressure that spares its maker's friends
function shockBy(p,x,y,r){shockOut(x,y,r);const w=fronts[fronts.length-1];w.by=p.n;w.hit.add(p.id);for(const o of folk)if(friend(p,o))w.hit.add(o.id);p.brace=40;}
function ults(){for(const p of folk){if(!p.ult)continue;const u=p.cast;if(!u){earn(p,.045);continue;}
  if(p.dead||p.gone||p.weak>0||p.rag&&u.t<GATHER){p.cast=null;continue;}if(p.id===rideId&&mouse.in!==false&&u.t<GATHER){u.ax=mouse.wx+view.x;u.ay=mouse.wy+view.y;}
  if(!p.rag){p.vx=0;if(p.up)p.vy=0;p.dir=0;}const t=u.t++-GATHER,{k,q,c}=p.ult,[x,y]=handOf(p),n=Math.hypot(u.ax-x,u.ay-y)||1,dx=(u.ax-x)/n,dy=(u.ay-y)/n;if(abs(dx)>.1&&!p.rag)p.f=dx>0?1:-1;p.aim=[dx,dy];p.aimT=4;if(t<0)continue;p.brace=Math.max(p.brace||0,3);
  if(k==='wave'){const w=4*q;let e=90*q,D=0;if(t%8===0)heard('boom',x,y,8);
    // it goes on through whatever it turns to vapour, and spends its strength doing so
    for(let d=2;d<520;d++){const a=x+dx*d,b=y+dy*d;if(a<0||b<-40||a>=W||b>=Hh)break;D=d;let stop=0;for(let s=-w;s<=w;s++){const X=a-dy*s|0,Y=b+dx*s|0;if(X<0||Y<0||X>=W||Y>=Hh)continue;const j=Y*W+X,m=T[j];if(!m){if(K[j]<900)K[j]=900;continue;}wake(j);warm(j);if(HARD[m]){if(m===VIB)L[j]=Math.min(3000,L[j]+4);stop++;continue;}if(GASY(m)||stateOf(m,K[j],j)===3){VX[j]=clampV(VX[j]+dx*2);VY[j]=clampV(VY[j]+dy*2);continue;}
        K[j]=Math.min(9000,K[j]+700*q);e-=.35;if(K[j]>2600||R()<.05){F[j]=0;VX[j]=clampV(dx*3+(R()-.5)*2);VY[j]=clampV(dy*3+(R()-.5)*2);}if(K[j]>5000){put(j,0,3500);e-=.6;}}if(stop>w||e<=0)break;}
    if(D>4&&t%6===0){const a=Math.min(W-2,Math.max(1,x+dx*D|0)),b=Math.min(Hh-2,Math.max(1,y+dy*D|0));boom(b*W+a,6*q,2600);}
    beams.push({p:[[x,y],[x+dx*D,y+dy*D]],c,w:w*1.5,l:2,core:1});
    for(const o of folk){if(o===p||friend(p,o))continue;const [a,b]=bodyOf(o),z=(a-x)*dx+(b-y)*dy;if(z>0&&z<D+3&&abs((a-x)*dy-(b-y)*dx)<w+2.5){hurt(o,2.6*q,'by '+p.n);if(t%10===0)goLimp(o,dx*3,dy*3-.4);}}}
  else if(k==='comet'){if(t%(12)===0)callMeteor(Math.max(5,Math.min(W-5,u.ax+(R()-.5)*90))|0,Math.max(5,Math.min(Hh-5,u.ay))|0,Math.round((3+R()*3)*q));}
  else if(k==='storm'){if(t%4===0){const X=Math.max(2,Math.min(W-3,u.ax+(R()-.5)*130*q))|0;let b=0;while(b<Hh-1&&(!T[b*W+X]||GASY(T[b*W+X])))b++;const pts=[];for(let e=0;e<=9;e++)pts.push([X+(e&&e<9?(R()-.5)*7:0),b*e/9]);bolts.push({p:pts,l:1,w:1.1});if(t%12===0)heard('thunder',X,b,1);flash=Math.max(flash,.12);{const v=flash;struck(b*W+X,X,b);flash=v;}heatAt(X,b,2,1500,3200);if(R()<.4)boom(b*W+X,4*q,0);
      for(const o of folk){if(o===p||friend(p,o))continue;const [a,g]=bodyOf(o);if(abs(a-X)<5&&abs(g-b)<9)strikeAt(p,o,has(o,'bolt')?5:38,(a-X)*.3,-1);}}}
  else if(k==='zero'){const r=(t+1)*2.1*q;for(let g=0;g<r*7;g++){const a=R()*6.283,d=r-R()*5,X=x+Math.cos(a)*d|0,Y=y+Math.sin(a)*d|0;if(X<0||Y<0||X>=W||Y>=Hh)continue;const j=Y*W+X,m=T[j];if(HARD[m])continue;if(m===FIRE){put(j,0,150);continue;}K[j]=Math.max(20,K[j]*.45);warm(j);if(m)wake(j);}
    beams.push({ring:[x,y,r],c,w:2,l:2});for(const o of folk){if(o===p||friend(p,o))continue;const [a,b]=bodyOf(o),d=Math.hypot(a-x,b-y);if(d<r&&d>r-6){hurt(o,has(o,'frost')?0:9,'by '+p.n);o.burn=0;o.vx*=.3;}}}
  else if(k==='well'){const X=u.ax,Y=u.ay,r=75*q,hit=new Set(),end=t===ULT.well[1]-1;if(end){const i=Math.max(1,Math.min(Hh-2,Y|0))*W+Math.max(1,Math.min(W-2,X|0));boom(i,20*q,1500);shockBy(p,X,Y,5*q);}
    else{for(let b=Math.max(0,Y-r|0);b<Math.min(Hh,Y+r);b++)for(let a=Math.max(0,X-r|0);a<Math.min(W,X+r);a++){const j=b*W+a;if(!T[j]||HARD[T[j]])continue;const ex=X-a,ey=Y-b,d=Math.hypot(ex,ey);if(d>r||d<1)continue;const f=.55*(1-d/r)+.05;if(F[j]===2){const o=bod.get(B[j]);if(o&&!hit.has(o)){hit.add(o);const g=Math.min(.16,40/o.m);o.vx+=ex/d*g;o.vy+=ey/d*g;o.still=0;}}else if(F[j]===1){if(R()<.0025*(1.4-d/r)*20/Math.max(5,holdsTo(T[j],K[j])*8))F[j]=0;else continue;}else{VX[j]=clampV(VX[j]*.94+ex/d*f);VY[j]=clampV(VY[j]*.94+ey/d*f-G*grav);}wake(j);}
      for(const o of folk){if(o===p||friend(p,o))continue;const [a,b]=bodyOf(o),d=Math.hypot(a-X,b-Y);if(d<r&&d>1){if(!o.rag)goLimp(o,0,-.3);if(o.rag)for(const g of o.rag){g[2]+=(X-g[0])/d*.16;g[3]+=(Y-g[1])/d*.16-G*grav;}if(d<9)hurt(o,.7,'by '+p.n);}}}
    beams.push({ring:[X,Y,4+3*Math.sin(t*.4)],c,w:2.5,l:2,hole:1});}
  else if(k==='quake'){if(t===0){const Y=Math.min(Hh-2,p.y+deepAhead(Math.round(p.x),Math.round(p.y),60)|0);shockBy(p,p.x,Y-1,12*q);if(Y-p.y<50)boom(Math.min(Hh-2,Y+1)*W+Math.round(p.x),9*q,0);if(!quake)startQuake(0);shake=5;heard('boom',p.x,Y,20);}}
  else if(k==='nova'){if(t===0){p.glowSafe=tick+400;const Y=p.y-5;flash=.8;shake=5;heard('boom',p.x,Y,24);const h=24*q;for(let b=-h|0;b<=h;b++)for(let a=-h|0;a<=h;a++){const d=Math.hypot(a,b),X=p.x+a|0,V=Y+b|0;if(d>h||X<0||V<0||X>=W||V>=Hh)continue;const j=V*W+X;if(HARD[T[j]])continue;K[j]=Math.max(K[j],4200*(1-d/h)+600);wake(j);warm(j);}shockBy(p,p.x,Y,12*q);for(const o of folk){if(o===p||friend(p,o))continue;const [a,b]=bodyOf(o),d=Math.hypot(a-p.x,b-Y);if(d<h+6)strikeAt(p,o,60*q,(a-p.x)/d*3,-1.5);}}beams.push({ring:[p.x+.5,p.y-5,(t+1)*5],c,w:3,l:3});}
  else if(k==='volley'){if(t%2===0){const g=Math.atan2(dy,dx)+(R()-.5)*.34/q;shots.push({x:x+Math.cos(g)*3,y:y+Math.sin(g)*3,vx:Math.cos(g)*3.2,vy:Math.sin(g)*3.2,k:'blast',by:p.id,l:200,c});if(t%6===0)heard('knock',x,y,1.6,I.VIB);}}
  if(t>=ULT[k][1]-1)p.cast=null;}}
function drawUlt(c,z){for(const p of folk){const u=p.cast;if(!u||p.gone)continue;const g=Math.min(1,u.t/GATHER),[x,y]=handOf(p),r=(1+g*5+Math.sin(u.t*.7)*.5)*p.ult.q,f=c.createRadialGradient(x*z,y*z,0,x*z,y*z,r*z);f.addColorStop(0,'#fff');f.addColorStop(.45,p.ult.c);f.addColorStop(1,p.ult.c+'00');c.fillStyle=f;c.beginPath();c.arc(x*z,y*z,r*z,0,7);c.fill();
    if(u.t<GATHER){c.strokeStyle=p.ult.c;c.lineWidth=Math.max(1,.4*z);c.globalAlpha=.7;for(let q=0;q<7;q++){const a=q*.9+u.t*.05,d=(1-(u.t*.03+q*.37)%1)*16+3;c.beginPath();c.moveTo((x+Math.cos(a)*d)*z,(y+Math.sin(a)*d)*z);c.lineTo((x+Math.cos(a)*(d+2.5))*z,(y+Math.sin(a)*(d+2.5))*z);c.stroke();}c.globalAlpha=1;}}}
