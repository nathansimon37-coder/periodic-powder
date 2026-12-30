/* ---------- animals ----------
   Dogs, birds and fish. They are hurt, thrown, burnt and drowned by the same rules as people: only how they move, what they want and how they look is their own. */
const PETS='Rex Bella Milo Luna Bruno Daisy Rocky Molly Oscar Ruby Buddy Lola Max Coco Finn Nala'.split(' ');
const COATS={dog:[['a8703a','6e4420'],['3a3430','1c1816'],['e8dcc4','c09a68'],['c8c4bc','6c6862'],['8a5228','f0e4cc']],bird:[['5a6470','9aa4b0'],['3f6fc0','c8dcf4'],['c04030','6a2a20'],['e8e4dc','a8a8b0'],['26282e','4a5060']],fish:[['f08020','fff0d8'],['e8c030','f8f0b0'],['7a3f9c','f0c0e8'],['b8c4cc','e8f0f4'],['d84858','ffd0c0']]};
Object.assign(BEAST,{
  dog:{tall:5,wide:2,name:'Dog',rods:[[0,1,1.7],[1,2,3.6],[1,3,2.8],[1,4,2.8],[2,5,2.8],[2,6,2.8]]},
  bird:{tall:3,wide:1,name:'Bird',rods:[[0,1,1.1],[1,2,1.5],[1,3,1.9],[1,4,1.9],[2,5,1.1],[2,6,1.1]]},
  fish:{tall:2,wide:1,name:'Fish',rods:[[0,1,1.4],[1,2,1.6],[1,3,.9],[1,4,.9],[2,5,1.1],[2,6,1.1]]}});
function addBeast(kind,x,y){const p=addPerson(x,y);if(!p)return null;const c=oneOf(COATS[kind]);p.kind=kind;p.n=kind==='dog'?oneOf(PETS):BEAST[kind].name;p.skin=c[0];p.top=c[1];p.big=.85+R()*.35;p.t=20+R()*200|0;if(kind!=='dog')p.suit=0;if(kind==='fish'){p.st='swim';p.gx=p.f;p.gy=0;}return p;}
const near2=(p,k,r)=>{let b=null,m=r;for(const q of folk){if(q===p||q.kind!==k||q.dead)continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<m){m=d;b=q;}}return b;};

/* a dog walks like people do (see walkOn) but thinks its own thoughts: it keeps near the one it has chosen, runs after birds, and barks at what it does not like */
function dogThink(p,x,y){if((tick+p.id)%8===0)lookOut(p,x,y);
  if(p.fear>0){p.fear--;if(p.st!=='flee'){p.st='flee';heard('bark',p.x,p.y,2);p.dir=p.x>=p.fx?1:-1;p.stuck=0;}if(p.stuck>40){p.stuck=0;p.dir=-p.dir;}p.run=1;return;}
  if(p.st==='flee'){p.st='idle';p.t=30;p.run=0;p.dir=0;}
  if((tick+p.id)%20===0){const v=foes.find(v=>abs(v.x-x)<90&&abs(v.y-y)<40);if(v||R()<.004)heard('bark',p.x,p.y,1);
    const b=near2(p,'bird',38);if(b&&b.st!=='fly'&&abs(b.y-y)<6&&R()<.35){p.st='chase';p.t=140;p.run=1;p.pal2=b.id;if(R()<.5)heard('bark',p.x,p.y,1);}
    if(!p.pal||!folk.some(q=>q.id===p.pal&&!q.dead)){const m=near2(p,undefined,90);p.pal=m?m.id:0;}}
  if(p.st==='chase'){const b=folk.find(q=>q.id===p.pal2);if(--p.t<=0||!b||b.dead||b.st==='fly'&&p.t<110||p.stuck>14){p.st='idle';p.run=0;p.dir=0;p.t=60;p.stuck=0;}else p.dir=abs(b.x-p.x)<2?0:b.x>p.x?1:-1;return;}
  const m=p.pal&&folk.find(q=>q.id===p.pal);
  if(m&&!m.dead&&abs(m.x-p.x)>26&&abs(m.y-p.y)<30&&p.stuck<20){p.st='follow';p.dir=m.x>p.x?1:-1;p.run=abs(m.x-p.x)>55?1:0;return;}
  if(p.st==='follow'){p.st='idle';p.dir=0;p.run=0;p.t=80+R()*160|0;p.stuck=0;}
  if(--p.t<=0){if(R()<.5){p.st='walk';p.dir=R()<.5?-1:1;p.t=60+R()*200|0;p.run=R()<.3?1:0;}else{p.st=R()<.5?'sit':'idle';p.dir=0;p.run=0;p.t=100+R()*300|0;}}
  if(p.stuck>12){p.stuck=0;p.dir=-p.dir;}}

/* birds: held up by the air they push down, so no air, no flight. In a group each keeps its distance, goes the way the others go and stays with them */
function birdOn(p){let x=Math.round(p.x),y=Math.round(p.y);if(x<2||x>W-3){if(edges&&beyond&&beyond(x<2?-1:W,y)){p.gone=3;return;}p.x=x=Math.max(2,Math.min(W-3,x));p.gx=x<9?1:-1;}
  const c=CI[Math.max(0,Math.min(Hh-1,y-1))*W+x],gu=AU[c]*.09,gv=AV[c]*.09,mine=p.id===rideId,wet=wetAt(x,y-1);
  if(Math.hypot(gu,gv)>.22){p.vx+=gu*4;p.vy+=gv*4;goLimp(p);if(p.rag)return;}
  for(let b=y-3;b<y;b++)if(solidAt(x,b)){const i=b*W+x,v=b>=0&&F[i]===2?bod.get(B[i]):null;if(v&&Math.hypot(v.vx,v.vy)>.7){hurt(p,40,'a falling piece');goLimp(p,v.vx,v.vy);return;}let ok=false;for(let r=1;r<6&&!ok;r++)for(const [a,d] of [[0,-r],[r,0],[-r,0],[0,r]])if(!ok&&roomAt(x+a,y+d)){p.x=x=x+a;p.y=y=y+d;ok=true;}if(!ok&&(p.pin=(p.pin||0)+1)>25){p.pin=0;hurt(p,30,'being crushed');}break;}
  if((tick+p.id)%6===0){lookOut(p,x,y);const d=near2(p,'dog',16)||near2(p,undefined,5);if(d&&p.st!=='fly'){p.fear=Math.max(p.fear,90);p.fx=d.x;}}
  const can=AIRM&&atm>.25,ground=floorAt(x,y);if(p.fear>0)p.fear--;
  if(p.st!=='fly'){if(!ground&&!wet){if(can){p.st='fly';p.t=200;}else p.vy+=G*grav;}
    else if(mine?padY<0:can&&(p.fear>0||wet||--p.t<=0&&R()<.5)){p.st='fly';p.t=240+R()*900|0;p.vy=-.5;p.gx=p.fear?(p.x>=p.fx?1:-1):R()<.5?-1:1;p.y-=1;if(R()<.5)heard('chirp',p.x,p.y,1);}
    else{p.vx*=.6;p.vy=0;if(p.t<=0)p.t=80+R()*300|0;if(mine)p.vx=padX*.12;else if(R()<.012){p.f=R()<.5?-1:1;p.vx=p.f*.35;}if(R()<.0012)heard('chirp',p.x,p.y,1);p.st='idle';p.y=y;}}
  if(p.st==='fly'){if(!can){p.st='idle';return;}p.t--;p.ph+=.55+Math.max(0,-p.vy)*.5;let gx=0,gy=0;
    if(mine){gx=padX;gy=padY;if(padY>0&&ground){p.st='idle';p.t=100;p.vx=p.vy=0;return;}}
    else{if((tick+p.id)%5===0){let n=0,ax=0,ay=0,mx=0,my=0,sx=0,sy=0;for(const q of folk)if(q!==p&&q.kind==='bird'&&q.st==='fly'&&!q.dead){const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d>46)continue;n++;ax+=q.vx;ay+=q.vy;mx+=dx;my+=dy;if(d<8){sx-=dx/(d+.5);sy-=dy/(d+.5);}}
        p.gx=(p.gx||p.f)+(R()-.5)*.22;p.gy=(p.gy||0)+(R()-.5)*.25;if(n){p.gx+=ax/n*.35+mx/n*.008+sx*.5;p.gy+=ay/n*.35+my/n*.008+sy*.5;}
        const high=deepAhead(x,y,60);if(p.t>0){if(high<18)p.gy-=.3;else if(high>55||y<30)p.gy+=.2;}else p.gy+=.35; // tired: down to where there is a place to sit
        const h=Math.hypot(p.gx,p.gy)||1;if(h>1){p.gx/=h;p.gy/=h;}
        for(let q=4;q<22;q+=3){const a=Math.round(p.x+p.gx*q),b=Math.round(p.y-1+p.gy*q);if(a<3||a>W-4){p.gx=a<3?1:-1;break;}if(b<4){p.gy=.4;break;}const i=b<Hh?b*W+a:-1;if(solidAt(a,b)||i>=0&&(T[i]===FIRE||K[i]>345||BADAIR[T[i]]||wetAt(a,b)&&p.t>-300)){if(p.t<=0&&solidAt(a,b)&&q<12&&!solidAt(a,b-3))break;p.gy-=.6;if(q<8||R()<.3)p.gx=-p.gx*.8;break;}}}
      gx=p.gx||p.f;gy=p.gy||0;}
    const v=p.fear?1.25:.8;p.vx+=(gx*v+gu*6-p.vx)*.08;p.vy+=(gy*v+gv*6-p.vy)*.08+Math.sin(p.ph)*.012;if(abs(p.vx)>.12)p.f=p.vx>0?1:-1;if(wet)p.vy-=.05;
    if(p.t<=0&&ground&&!wet&&!mine&&K[Math.min(Hh-1,y)*W+x]<330){p.st='idle';p.t=120+R()*500|0;p.vx=p.vy=0;p.y=y;return;}}
  glide(p,(X,Y)=>roomAt(X,Y));}
function glide(p,free){const n=Math.ceil(Math.max(abs(p.vx),abs(p.vy)))||1;for(let q=0;q<n;q++){const X=Math.round(p.x),Y=Math.round(p.y),nx=p.x+p.vx/n,ny=p.y+p.vy/n;if(Math.round(nx)===X||free(Math.round(nx),Y))p.x=nx;else{p.vx*=-.3;p.gx=-(p.gx||0);}const x=Math.round(p.x);if(Math.round(ny)===Y||free(x,Math.round(ny)))p.y=ny;else{const hard=p.vy>1.8;if(hard)hurt(p,(p.vy-1.8)*42,'a fall');p.vy*=-.2;if(p.gy)p.gy=-p.gy;break;}}p.y=Math.max(4,Math.min(Hh-1,p.y));}

/* fish swim where there is water, follow what the water does, and keep together. On land there is nothing to push against: they flop, and cannot breathe */
const swims=(x,y)=>wetAt(x,y)&&wetAt(x,y-1);
function fishOn(p){let x=Math.round(p.x),y=Math.round(p.y);if(x<2||x>W-3){p.x=x=Math.max(2,Math.min(W-3,x));p.gx=x<9?1:-1;}
  if(!wetAt(x,y-1)){let ok=false;for(let d=1;d<5&&!ok;d++)for(const e of [0,1,-1,2,-2])if(!ok&&swims(x+e,y+d)){p.y=y=y+d*.3;p.x=x+e*.3;p.vy=Math.max(p.vy,.1)+G;ok=true;}if(!ok){goLimp(p);return;}}
  const i=Math.max(0,Math.min(Hh-1,y-1))*W+x,c=CI[i],gu=AU[c]*.09,gv=AV[c]*.09;const gl=Math.hypot(gu,gv);if(gl>.5){const k=Math.max(1,Math.min(3,1.5/gl));p.vx+=gu*k;p.vy+=gv*k;goLimp(p);if(p.rag)return;}
  const mine=p.id===rideId;if((tick+p.id)%6===0){const d=near2(p,'dog',14)||near2(p,undefined,10);if(d&&!p.fear){p.fear=60;p.fx=d.x;}}
  if(p.fear>0){p.fear--;if(p.fear%20===0)p.gx=p.x>=p.fx?1:-1;}
  if(!mine&&(tick+p.id)%5===0){let n=0,ax=0,ay=0,mx=0,my=0,sx=0,sy=0;for(const q of folk)if(q!==p&&q.kind==='fish'&&!q.rag&&!q.dead){const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d>34)continue;n++;ax+=q.vx;ay+=q.vy;mx+=dx;my+=dy;if(d<5){sx-=dx/(d+.4);sy-=dy/(d+.4);}}
    p.gx=(p.gx||p.f)+(R()-.5)*.3;p.gy=(p.gy||0)*.9+(R()-.5)*.24;if(n){p.gx+=ax/n*.5+mx/n*.01+sx*.4;p.gy+=ay/n*.5+my/n*.01+sy*.4;}const h=Math.hypot(p.gx,p.gy)||1;if(h>1){p.gx/=h;p.gy/=h;}p.gy=Math.max(-.7,Math.min(.7,p.gy));
    for(let q=2;q<11;q+=2){if(!swims(Math.round(p.x+Math.sign(p.gx)*q),y)){p.gx=-Math.sign(p.gx)*(.4+R()*.6);break;}}for(let q=1;q<5;q++){if(!swims(x,y-q-1)){p.gy+=.35;break;}if(!swims(x,y+q)){p.gy-=.35;break;}}}
  const gx=mine?padX:p.gx||p.f,gy=mine?padY:p.gy||0,v=p.fear?.75:.3;p.vx+=(gx*v+VX[i]*.4-p.vx)*.09;p.vy+=(gy*v*.8+VY[i]*.4-p.vy)*.09;if(abs(gx)>.15)p.f=gx>0?1:-1;p.ph+=.12+abs(p.vx)*.7;p.st='swim';glide(p,(X,Y)=>swims(X,Y)||wetAt(X,Y-1)&&!solidAt(X,Y));}
// lying on the ground it throws itself about
function flop(p){if(p.dead||!grav)return;const g=p.rag;if(wetAt(g[1][0]|0,g[1][1]|0)){const x=Math.round(g[1][0]),y=Math.round(g[1][1])+1;if(swims(x,y)&&Math.hypot(g[1][2],g[1][3])<1.2){p.rag=null;p.x=x;p.y=y;p.vx=g[1][2];p.vy=g[1][3];p.st='swim';}return;}
  if(R()<.035&&p.rest>4){const a=(R()-.5)*1.1,b=-(.5+R()*.6);for(const q of g){q[2]+=a;q[3]+=b*grav;}g[2][3]-=.5;p.rest=0;}}
const beastBox=p=>{const b=BEAST[p.kind],x=Math.round(p.x),y=Math.round(p.y);return[x-b.wide,y-b.tall,x+b.wide,y-1];};

// seven points, joined in the same way as in people: head, chest, tail end, and two pairs of limbs
function beastPose(p){const f=p.f||1,s=Math.sin(p.ph),c=Math.cos(p.ph),go=Math.min(1,abs(p.vx)*5),k=p.big||1;
  if(p.kind==='dog'){const run=abs(p.vx)>.3?1.5:1,sit=p.st==='sit'&&!p.dir?1:0,b=abs(c)*.3*go;return[[f*2.9*k,(-4.5-sit*.5-b)*k],[f*1.6*k,(-3.4-sit*.4-b)*k],[-f*1.7*k,(-3.2+sit*1.7-b*.6)*k],[f*(1.5+s*1.2*go*run)*k,-.2],[f*(1.7-s*1.2*go*run)*k,-.2],[-f*(1.7-c*1.2*go*run-sit*1.1)*k,-.2],[-f*(1.5+c*1.2*go*run-sit*1.4)*k,-.2]];}
  if(p.kind==='bird'){if(p.st==='fly'){const w=Math.sin(p.ph)*1.6;return[[f*1.2*k,-2.1],[f*.2*k,-1.8],[-f*1.2*k,-1.5],[(-f*.5-.3)*k,-1.9-w],[(-f*.5+.5)*k,-1.9-w*.9],[-f*1.5*k,-1.1],[-f*1.3*k,-1.1]];}const peck=p.st==='idle'&&Math.sin(tick*.05+p.id)>.93?1.2:0;return[[f*(.9+peck*.5)*k,-2.5+peck],[f*.3*k,-1.6],[-f*1.1*k,-1.2],[-f*.6*k,-1.4],[-f*.7*k,-1.3],[0,-.1],[f*.3,-.1]];}
  const w=Math.sin(p.ph)*.5;return[[f*1.5*k,-1],[f*.2*k,-1],[-f*1.2*k,-1+w*.3],[-f*.1*k,-1.9*k],[-f*.1*k,-.3],[-f*2*k,-1.7+w],[-f*2*k,-.4+w]];}
function drawBeast(c,z,p,g,tone,m){const k=p.big||1,P=(q,dx=0,dy=0)=>[(g[q][0]+dx)*z,(g[q][1]+dy)*z],line=(a,b,w,h)=>{c.strokeStyle=tone(h,m);c.lineWidth=Math.max(1,w*z*k);c.beginPath();c.moveTo(...P(a));c.lineTo(...P(b));c.stroke();},fx=Math.sign(g[0][0]-g[1][0])||1,blob=(q,r,h,dx=0,dy=0)=>{c.fillStyle=tone(h,m);c.beginPath();c.arc(...P(q,dx,dy),Math.max(.6,r*z*k),0,7);c.fill();},eye=(dx,dy)=>{if(z>2.5)blob(0,.17/k,p.dead?'808080':'101010',dx,dy);};
  if(p.kind==='dog'){for(const [a,b] of [[1,3],[1,4],[2,5],[2,6]])line(a,b,.55,a===1&&b===3||b===5?p.top:p.skin);line(1,2,1.65,p.skin);line(0,1,1.05,p.skin);blob(0,.85,p.skin);c.strokeStyle=tone(p.skin,m);c.lineWidth=Math.max(1,.65*z*k);c.beginPath();c.moveTo(...P(0));c.lineTo(...P(0,fx*1.25*k,.3));c.stroke();blob(0,.22,'181414',fx*1.4*k,.15);
    c.strokeStyle=tone(p.top,m);c.lineWidth=Math.max(1,.55*z*k);c.beginPath();c.moveTo(...P(0,-fx*.35,-.5));c.lineTo(...P(0,-fx*.75,.7));c.stroke();const wag=p.rag?0:Math.sin(tick*(p.st==='follow'||p.st==='sit'?.6:.18))*.5;c.beginPath();c.moveTo(...P(2));c.quadraticCurveTo(...P(2,-fx*1.3,-.3),...P(2,-fx*1.5+wag*.4,-1.7+abs(wag)*.4));c.stroke();eye(fx*.35,-.2);
    if(p.suit){c.strokeStyle=tone('d8eefc',1);c.lineWidth=Math.max(1,.35*z);c.beginPath();c.arc(...P(0,fx*.3,0),1.7*z*k,0,7);c.stroke();}}
  else if(p.kind==='bird'){line(2,5,.25,'d09030');line(2,6,.25,'d09030');line(1,2,1.15,p.skin);blob(0,.68,p.skin);c.fillStyle=tone('e8a020',m);c.beginPath();c.moveTo(...P(0,fx*.45,-.3));c.lineTo(...P(0,fx*1.35,.05));c.lineTo(...P(0,fx*.45,.3));c.fill();c.fillStyle=tone(p.top,m);for(const q of [3,4]){c.beginPath();c.moveTo(...P(1,fx*.3));c.lineTo(...P(q));c.lineTo(...P(2,fx*.2));c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=Math.max(1,.4*z);c.stroke();}eye(fx*.2,-.15);}
  else{c.fillStyle=tone(p.top,m);c.beginPath();c.moveTo(...P(2,fx*.5));c.lineTo(...P(5));c.lineTo(...P(6));c.fill();c.beginPath();c.moveTo(...P(1,fx*.5));c.lineTo(...P(3));c.lineTo(...P(2,fx*.3));c.fill();line(0,2,.6,p.skin);line(0,1,1.15,p.skin);blob(1,.72,p.skin);line(1,2,.8,p.skin);eye(-fx*.15,-.15);}}
