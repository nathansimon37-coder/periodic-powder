/* ---------- cloners and portals ---------- */
const {CLON,BCLN,PORT}=I;HARD[CLON]=HARD[PORT]=1;CO[CLON]=CO[BCLN]=CO[PORT]=0;SET[PORT]=1;
// machines carry settings, holes are single things, and a cloner of cloners would never end
const copies=t=>!!t&&t!==CLON&&t!==BCLN&&t!==PORT&&t!==HOLE&&t!==RAYE&&t!==I.WHITE&&t!==I.WALL&&t!==PV&&!PART[t]&&t!==I.LASR&&t!==I.PUMP&&t!==I.RODD&&t!==I.TURB&&t!==I.RADI;
// the first thing that touches it is what it makes from then on, at the heat that thing had
function cloner(i,x,y){wake(i);if(!A[i]){for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const j=b*W+a;if(copies(T[j])){cloneSet(i,T[j],K[j]);break;}
      if((T[j]===CLON||T[j]===BCLN)&&A[j]){A[i]=A[j];L[i]=L[j];break;}}return;}
  if(R()<.5)return;const n=nb(x,y);if(n<0)return;if(T[n]===PLAS&&T[i]!==T[n]){if(R()<.05&&L[i]>3600&&stateOf(A[i],L[i],i)===3)pressOut(i,n,A[i],L[i]);return;}if(T[n]){if(R()<.12&&stateOf(A[i],Math.max(1,L[i]),i)===3)bubble(n,A[i],Math.max(1,L[i]));return;}put(n,A[i],Math.max(1,L[i]));wake(n);warm(n);}
const cloneSet=(i,t,k)=>{A[i]=t;L[i]=Math.round(Math.min(12000,k));wake(i);};
spec('CLON',(i,x,y)=>{cloner(i,x,y);return true;});
// knocked loose, the breakable one still copies for a second or two while it falls apart
spec('BCLN',(i,x,y)=>{cloner(i,x,y);if(F[i]){const c=CI[i];if(abs(AP[c]+(regions?RP[c]:0))>4&&R()<.25){F[i]=0;VX[i]=(R()-.5)*3;VY[i]=(R()-.5)*3;heard('snap',x,y,2,BCLN);}return true;}if(R()<.011){put(i,0);return true;}});

/* portals: what goes in on one side comes out on the other side of another one on the same channel, still going the same way */
let portNow=[],portSum=-1,doors=[],doorOf=new Map();
const portCol=[],portTint=a=>portCol[a]||(portCol[a]=(()=>{const h=((a-1)*137+212)%360/60,f=v=>{const q=(v+h)%6;return 255*(.12+.88*Math.max(0,Math.min(1,Math.abs(q-3)-1)));};return[f(0),f(4),f(2)].map(Math.round);})());
function portsTick(){let s=portNow.length;for(const i of portNow)s=(s*31+i*7+A[i])%1e9;if(s!==portSum){portSum=s;doors=[];doorOf=new Map();const all=new Set(portNow);
    for(const g of portNow){if(doorOf.has(g))continue;const o={ch:A[g],x0:W,x1:0,y0:Hh,y1:0,out:[]},st=[g];doorOf.set(g,o);while(st.length){const i=st.pop(),x=i%W,y=i/W|0;if(x<o.x0)o.x0=x;if(x>o.x1)o.x1=x;if(y<o.y0)o.y0=y;if(y>o.y1)o.y1=y;for(let d=0;d<8;d++){const a=x+DX[d],b=y+DY[d],j=b*W+a;if(a<0||b<0||a>=W||b>=Hh||!all.has(j)||doorOf.has(j)||A[j]!==o.ch)continue;doorOf.set(j,o);st.push(j);}}doors.push(o);}
    for(const o of doors)o.out=doors.filter(q=>q!==o&&q.ch===o.ch);}
  portNow=[];if(doors.length)portFolk();}
// the free place on the far side of a portal, for something that went into another one at x, y
function portTo(me,o,x,y,dx,dy,gas){const put2=(f,a,b)=>a+Math.min(b-a,f*(b-a+1)|0);
  for(const e of [0,1,-1,2,-2,3,-3]){let X,Y;if(dy){X=put2((x-me.x0+.5)/(me.x1-me.x0+1),o.x0,o.x1)+e;if(X<o.x0||X>o.x1)continue;Y=dy>0?o.y1:o.y0;while(Y>=o.y0&&Y<=o.y1&&doorOf.get(Y*W+X)!==o)Y-=dy;}else{Y=put2((y-me.y0+.5)/(me.y1-me.y0+1),o.y0,o.y1)+e;if(Y<o.y0||Y>o.y1)continue;X=dx>0?o.x1:o.x0;while(X>=o.x0&&X<=o.x1&&doorOf.get(Y*W+X)!==o)X-=dx;}
    if(X<o.x0||X>o.x1||Y<o.y0||Y>o.y1)continue;X+=dx;Y+=dy;if(X<0||Y<0||X>=W||Y>=Hh)continue;const j=Y*W+X;if(!T[j]||!gas&&!F[j]&&stateOf(T[j],K[j],j)===3&&T[j]!==I.DARK)return j;}return -1;}
spec('PORT',(i,x,y)=>{wake(i);portNow.push(i);const me=doorOf.get(i);if(!me||!me.out.length)return true;const r=R()*4|0;
  for(let q=0;q<4;q++){const d=q+r&3,a=x+DX[d],b=y+DY[d];if(a<0||b<0||a>=W||b>=Hh)continue;const j=b*W+a,t=T[j];if(!t||F[j]||S[j]===stamp||HARD[t]||t===HOLE)continue;const s=stateOf(t,K[j],j),dx=-DX[d],dy=-DY[d],gas=s===3;
    if(gas){if(R()<.5)continue;}else if(dy&&grav&&dy===-grav){if(VY[j]*dy<.3)continue;}else if(dx&&s===1&&VX[j]*dx<.2)continue;
    const n=portTo(me,me.out[R()*me.out.length|0],x,y,dx,dy,gas);if(n<0)continue;swap(j,n);S[j]=stamp;wake(j);wake(n);warm(n);
    if(!gas){if(dx&&VX[n]*dx<.5)VX[n]=dx*.5;if(dy&&VY[n]*dy<.8)VY[n]=dy*.8;}}
  return true;});
// a particle that reaches a portal flies on from the other one
function portRay(p){const me=doorOf.get((p.y|0)*W+(p.x|0));if(!me||!me.out.length)return false;const o=me.out[R()*me.out.length|0],side=abs(p.vx)>abs(p.vy),dx=side?Math.sign(p.vx):0,dy=side?0:Math.sign(p.vy);
  if(side){p.x=dx>0?o.x1+1.01:o.x0-.01;p.y=o.y0+(p.y-me.y0)/(me.y1-me.y0+1)*(o.y1-o.y0+1);}else{p.y=dy>0?o.y1+1.01:o.y0-.01;p.x=o.x0+(p.x-me.x0)/(me.x1-me.x0+1)*(o.x1-o.x0+1);}return p.x>=0&&p.y>=0&&p.x<W&&p.y<Hh;}
// people walk through one that stands upright, fall through one in the floor
function portFolk(){for(const p of folk){if(p.dead||p.rag||p.door>tick&&p.door<tick+99)continue;TALL=tallOf(p);const x=Math.round(p.x),y=Math.round(p.y);let me=null,dx=0,dy=0;const at2=(a,b)=>a>=0&&b>=0&&a<W&&b<Hh?doorOf.get(b*W+a):null;
    const f=Math.sign(p.vx)||p.f;for(const e of [f,-f]){for(let b=0;b<8&&!me;b++)for(const g of [2,3]){const o=at2(x+e*g,y-b);if(o&&o.y1-o.y0>=5){me=o;dx=e;break;}}if(me)break;}
    if(!me)for(const a of [0,1,-1])for(const b of [1,2]){const o=at2(x+a,y+b);if(!me&&o&&o.x1-o.x0>=3){me=o;dy=1;}}
    if(!me||!me.out.length)continue;const o=me.out[R()*me.out.length|0];let done=false;
    if(dx){const Y=o.y1-(me.y1-y);for(let q=0;q<14&&!done;q++)for(const g of [q,-q])if(!done&&roomAt(dx>0?o.x1+4:o.x0-4,Y+g)){p.x=dx>0?o.x1+4:o.x0-4;p.y=Y+g;done=true;}}
    else{const X=Math.round(o.x0+(x-me.x0+.5)/(me.x1-me.x0+1)*(o.x1-o.x0));for(const g of [10,11,12])if(!done&&roomAt(X,o.y1+g)){p.x=X;p.y=o.y1+g;done=true;}}
    if(done)p.door=tick+45;}TALL=8;}
