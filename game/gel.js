/* ---------- gel ----------
   Ballistics gelatin, the stand-in for flesh. It is the same net of points and springs as other solids carry (see soft.js), but these springs always pull back to the length
   they were made with, and tear when stretched too far. The net stays alive for as long as anything moves in it.
   A hard piece that gets into it does not touch the block as a whole: in every moment of a step it pushes aside just those points it has reached, and loses exactly what they gain.
   The hole that opens behind a bullet, how it falls shut again, how deep the bullet gets and what stays torn are whatever comes out of that. */
const NUDGE=.1,SLOP=.5,GEL=I.GEL,GELK=8,GELC=2; // how stiff the springs are, and how much they resist being stretched fast
const isGel=b=>ELAS[b.t[b.di[0]]]>0; // gel and sponge
let gels=[];
function gelWakes(b){ // is there any reason for a gel at rest to move?
  if(b.poke||!b.net||isSponge(b)&&(tick+b.id)%6===0&&spongeWakes(b)||b.still<9||abs(b.vx)+abs(b.vy-grav*G)+abs(b.om)*b.rad>.12)return true;for(let q=0;q<b.draw.length;q++)if(B[b.draw[q]]!==b.id)return true;
  if((tick+b.id)%6)return false;const l=touches(b);return grav?!l.some(p=>p.ny*grav<-.35):false;}
// scraps of torn gel lie tangled in one another: what one gives another in a step is no more than the push of soft things
function gelHits(b,gx,gy){for(let i=0;i<gx.length;i++){const v=Math.hypot(gx[i],gy[i]);if(v>.6){gx[i]*=.6/v;gy[i]*=.6/v;}}}
function gelSoft(b){b.sim=null;if(!b.net){b.net=net(b);b.bent=true;}return goSoft(b);}
// gel sticks to what is cast in it, or has come to rest in it: bonds between the skin of a hard piece and the gel next to it. They hold until they are pulled too far apart
const BOND=2.6;
function gelBonds(b,O,at){const e=O.edge,l=[],n=e.length/3,c=Math.cos(O.th),s=Math.sin(O.th),{s:z,nw}=b.net;let near=0;
  for(let q=0;q<n;q++){const i=e[q*3];if(!O.on[i])continue;const rx=O.lx[i]-O.cx,ry=O.ly[i]-O.cy,x=Math.round(O.x+c*rx-s*ry+c*e[q*3+1]-s*e[q*3+2]),y=Math.round(O.y+s*rx+c*ry+s*e[q*3+1]+c*e[q*3+2]);if(x<0||y<0||x>=W||y>=Hh)continue;const j=at.get(y*W+x);if(j===undefined)continue;near++;
    const a=b.tx[j]/z|0,d=b.ty[j]/z|0,u=(b.tx[j]+.5)/z-a,v=(b.ty[j]+.5)/z-d,dx=x-O.x,dy=y-O.y;l.push({q:d*nw+a,w:[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],x:c*dx+s*dy,y:c*dy-s*dx});}
  if(near<n*.5||near<3)return null;const k=Math.max(1,Math.ceil(l.length/12)),t=l.filter((p,q)=>q%k===0);t.all=t.length;return t;}
function bind(b,l){const T0=b.ties||(b.ties=new Map());for(const id of T0.keys())if(!bod.has(id))T0.delete(id);let at=null;for(const g of l){const O=g.o;if(T0.has(O.id)||(tick+O.id)%5||Math.hypot(O.vx-b.vx,O.vy-b.vy)>.6)continue;if(!at){at=new Map();for(let q=0;q<b.draw.length;q++)if(b.on[b.di[q]])at.set(b.draw[q],b.di[q]);}const t=gelBonds(b,O,at);if(t)T0.set(O.id,t);}}
// one moment of a step for the bonds with one piece
function hold(b,m,g,t,h){const O=g.o,{nw}=b.net,{px,py,vx,vy,im}=m,c=Math.cos(g.th),s=Math.sin(g.th);let n=0;
  for(const p of t){if(p.off)continue;const l=[p.q,p.q+1,p.q+nw,p.q+nw+1];let x=0,y=0,u=0,v=0,we=0;for(let z=0;z<4;z++){const i=l[z],w=p.w[z];x+=px[i]*w;y+=py[i]*w;u+=vx[i]*w;v+=vy[i]*w;we+=im[i]*w*w;}if(!we){p.off=1;continue;}
    const rx=c*p.x-s*p.y,ry=s*p.x+c*p.y,dx=x-g.x-rx,dy=y-g.y-ry,d=Math.hypot(dx,dy);if(d>BOND){p.off=1;continue;}n++;
    const k=.6/(we+1/O.m+(rx*rx+ry*ry)/O.I),X=-(u-g.u+g.w*ry+dx*.8)*k,Y=-(v-g.v-g.w*rx+dy*.8)*k;for(let z=0;z<4;z++){const q=im[l[z]]*p.w[z];vx[l[z]]+=X*q;vy[l[z]]+=Y*q;}g.u-=X/O.m;g.v-=Y/O.m;g.w-=(rx*Y-ry*X)/O.I;}
  g.push+=1;if(n<t.all*.4){b.ties.delete(O.id);}}
// the hard pieces that have got close enough to matter
function guests(b){const l=[];for(const o of bod.values()){if(o===b||isGel(o)||abs(o.x-b.x)>o.rad+b.rad+9||abs(o.y-b.y)>o.rad+b.rad+9)continue;l.push({o,x:o.x-o.vx,y:o.y-o.vy,X:o.x,Y:o.y,u:o.vx,v:o.vy,w:o.om,th:o.th-o.om,push:0});}return l;}
const DIR8=[[1,0],[0,1],[-1,0],[0,-1],[.7071,.7071],[-.7071,.7071],[-.7071,-.7071],[.7071,-.7071]],MEET={x:0,y:0,d:0};
// is this place inside piece o? Then MEET gets the shortest way out and how far that is
function inside(id,x,y){const at=(a,b)=>a>=0&&b>=0&&a<W&&b<Hh&&F[b*W+a]===2&&B[b*W+a]===id,cx=Math.round(x),cy=Math.round(y);if(!at(cx,cy))return false;let best=99,u=0,v=0;
  for(const [dx,dy] of DIR8)for(let q=1;q<best&&q<30;q++)if(!at(Math.round(x+dx*q),Math.round(y+dy*q))){if(q<best){best=q;u=dx;v=dy;}break;}
  if(best>30)return false;const ex=Math.round(x+u*best),ey=Math.round(y+v*best);let nx=0,ny=0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)if(at(ex+a,ey+b)){nx-=a;ny-=b;}const m=Math.hypot(nx,ny);if(m>1&&(nx*u+ny*v)/m>.5){u=nx/m;v=ny/m;}MEET.x=u;MEET.y=v;MEET.d=best-.5;return true;}
const gkin=l=>{let e=0;for(const g of l)e+=.5*(g.o.m*(g.u*g.u+g.v*g.v)+g.o.I*g.w*g.w);return e;};
// if there is more motion than there can be, the gel has made it up: it slows down first, and what is in it only when that is not enough
const calmDown=(m,l,e,may)=>{const g0=gkin(l),n0=e-g0,left=Math.max(0,may)-g0,f=left>0?Math.sqrt(left/n0):0,k=left>0?1:Math.sqrt(Math.max(0,may)/(g0||1));for(let i=0;i<m.vx.length;i++){m.vx[i]*=f;m.vy[i]*=f;}if(k<1)for(const g of l){g.u*=k;g.v*=k;g.w*=k;}};
// one moment of a step: what lies in the way of the net's points, and halfway between them
function meet(b,m,h,may){const o=b.net,{nw,n,qn}=o,{px,py,vx,vy,im,tears:dead}=m;
  for(const g of b.guests){const O=g.o;g.x+=g.u*h;g.y+=g.v*h;g.th+=g.w*h;const tie=b.ties.get(O.id);if(tie&&!O.sim){hold(b,m,g,tie,h);continue;}const dx=g.X-g.x,dy=g.Y-g.y,R2=(O.rad+2)**2;
    const hit=(x,y,l,w)=>{const rx=x-g.x,ry=y-g.y;if(rx*rx+ry*ry>R2||!inside(O.id,x+dx,y+dy))return;let u=0,v=0,we=0;for(const i of l){u+=vx[i]*w;v+=vy[i]*w;we+=im[i]*w*w;}if(!we)return;
      const nx=MEET.x,ny=MEET.y,U=u-g.u+g.w*ry,V=v-g.v-g.w*rx,vn=U*nx+V*ny,rn=rx*ny-ry*nx,d=Math.min(1,Math.max(0,MEET.d-SLOP))*NUDGE,dw=d/(we+1/O.m);
      let X=0,Y=0;if(vn<0){const j=-vn/(we+1/O.m+rn*rn/O.I),tx=-ny,ty=nx,vt=U*tx+V*ty,rt=rx*ty-ry*tx,f=Math.max(-.12*j,Math.min(.12*j,-vt/(we+1/O.m+rt*rt/O.I)));X=nx*j+tx*f;Y=ny*j+ty*f;}
      for(const i of l){const q=im[i]*w;if(!q)continue;const ax=X*q,ay=Y*q;vx[i]+=ax;vy[i]+=ay;px[i]+=nx*dw*q;py[i]+=ny*dw*q;}g.x-=nx*dw/O.m;g.y-=ny*dw/O.m;
      if(X||Y){g.push+=Math.hypot(X,Y);if(O.sim)O.sim.hits.push(Math.round(y+dy)*W+Math.round(x+dx),-X,-Y);g.u-=X/O.m;g.v-=Y/O.m;g.w-=(rx*Y-ry*X)/O.I;}};
    for(let i=0;i<n;i++)if(im[i])hit(px[i],py[i],[i],1);
    for(let q=0;q<n;q++){if(!qn[q]||dead[q*4]||dead[q*4+1]||dead[q*4+5]||dead[(q+nw)*4])continue;hit((px[q]+px[q+1]+px[q+nw]+px[q+nw+1])/4,(py[q]+py[q+1]+py[q+nw]+py[q+nw+1])/4,[q,q+1,q+nw,q+nw+1],.25);}}
  let e=gkin(b.guests);for(let i=0;i<n;i++)if(im[i])e+=.5*o.m[i]*(vx[i]*vx[i]+vy[i]*vy[i]);if(e>may&&e>1e-6)calmDown(m,b.guests,e,may);}
/* Gel or liquid that runs head-on into something has to stop, and that takes a pressure of half its density times speed squared. On a slope it can slide off, so only the part that
   runs straight at the face counts; in a hollow it is shut in, and presses on every wall of it with all it has. What the walls make of that is up to how strong they are.
   At 400 m/s that makes 80 MPa in gel: more than copper can bear, a third of what steel can. */
const RAMP=.5*.001*4.25**2*MPA; // half the density (1 = 1,000 kg per cubic metre) times the speed squared, one square a step being 4.25 m/s
function stagn(O,u,v){const V2=u*u+v*v;if(V2<4||O.live<24||stiffCore(O))return;const V=Math.sqrt(V2),c=Math.cos(O.th),s=Math.sin(O.th),fx=-u/V,fy=-v/V,e=O.edge,id=O.id,own=(x,y)=>{const a=Math.round(x),d=Math.round(y);return a>=0&&d>=0&&a<W&&d<Hh&&F[d*W+a]===2&&B[d*W+a]===id;}; // f: the way the gel runs, seen from the piece
  const far=Math.min(40,O.rad*2)|0,meets=(x,y,dx,dy)=>{for(let q=1;q<far;q++)if(own(x+dx*q,y+dy*q))return true;return false;},l=[];let X=0,Y=0,most=0;
  for(let q=0;q<e.length;q+=3){const i=e[q];if(!O.on[i])continue;const nx=c*e[q+1]-s*e[q+2],ny=s*e[q+1]+c*e[q+2],n=Math.hypot(nx,ny),rx=O.lx[i]-O.cx,ry=O.ly[i]-O.cy,j0=O.net?-1:0;let x,y;
    if(j0<0){const o=O.net,z=o.s,a=O.tx[i]/z|0,d=O.ty[i]/z|0,k=d*o.nw+a,U=(O.tx[i]+.5)/z-a,Q=(O.ty[i]+.5)/z-d,lx=o.x[k]*(1-U)*(1-Q)+o.x[k+1]*U*(1-Q)+o.x[k+o.nw]*(1-U)*Q+o.x[k+o.nw+1]*U*Q-O.cx,ly=o.y[k]*(1-U)*(1-Q)+o.y[k+1]*U*(1-Q)+o.y[k+o.nw]*(1-U)*Q+o.y[k+o.nw+1]*U*Q-O.cy;x=O.x+c*lx-s*ly;y=O.y+s*lx+c*ly;}else{x=O.x+c*rx-s*ry;y=O.y+s*rx+c*ry;}
    const ox=x+nx/n*1.6,oy=y+ny/n*1.6,j=Math.round(oy)*W+Math.round(ox);if(ox<0||oy<0||ox>=W||oy>=Hh)continue;const runny=j=>T[j]===GEL||T[j]&&!F[j]&&stateOf(T[j],K[j],j)===2;let at=runny(j)?j:-1;
    const shut=meets(ox,oy,-fy,fx)&&meets(ox,oy,fy,-fx)&&meets(ox,oy,fx,fy)&&!meets(ox,oy,-fx,-fy);if(shut&&at<0)for(let g=1;g<16&&at<0;g++){const a=Math.round(ox-fx*g),d=Math.round(oy-fy*g);if(a<0||d<0||a>=W||d>=Hh)break;const z=d*W+a;if(runny(z))at=z;else if(T[z]&&F[z])break;} /* what is about to be rammed into the hollow */if(at<0)continue;const cs=-(nx*fx+ny*fy)/n;let P=shut?1:cs>0?cs*cs:0;if(!P)continue;P*=RAMP*V2*n*Math.min(3,DN[T[at]]);if(shut)most=Math.max(most,P/strength(O.t[i],O.k[i],1));
    const px=-nx/n*P*G,py=-ny/n*P*G;X+=px;Y+=py;l.push([Math.round(y)*W+Math.round(x),px,py]);}
  if(!l.length||!O.sim&&most<.12)return;if(!O.fine&&most>=.12){O.fine=1; /* thin walls need a finer net to fold */if(O.sim)renet(O,1);else if(O.net){pull2(O);bake(O);}goSoft(O);redraw(O);return;}if(!goSoft(O))return;for(const [j,x,y] of l)O.sim.hits.push(j,x,y);O.vx-=X/O.m;O.vy-=Y/O.m; /* how much it is slowed is settled where it meets the net of the gel; this only tells how hard it is squeezed */}
// where the gel has torn it turns cloudy, so the track of a bullet stays visible
function scar(b){const o=b.net,{s,nw,dead}=o;for(let i=0;i<b.n;i++){if(b.a[i])continue;const q=((b.ty[i]/s|0)*nw+(b.tx[i]/s|0))*4,z=nw*4;if(dead[q]+dead[q+1]+dead[q+2]+dead[q+3]+(dead[q+5]||0)+(dead[q+z]||0)>1)b.a[i]=1;}}
// after every other piece has moved: the gels, and what is inside them
function gelRun(){const l=gels;gels=[];offGel(0);
  for(const b of l){if(bod.get(b.id)!==b)continue;
    if(!b.sim){if(!gelWakes(b)){b.vx=b.vy=b.om=0;b.still++;continue;}b.poke=0;if(!gelSoft(b)){b.vx=b.vy=0;continue;}}
    if(isSponge(b))shoulder(b);b.guests=guests(b);if(!isSponge(b))bind(b,b.guests);else if(!b.ties)b.ties=new Map();for(const g of b.guests)if(!isSponge(b)&&!b.ties.has(g.o.id))stagn(g.o,g.u-b.vx,g.v-b.vy);const r=softStep(b);for(const g of b.guests){const O=g.o;if(!g.push)continue;O.still=0;O.nap=false;if(O.sim)continue;if(Math.hypot(g.u-b.vx,g.v-b.vy)<.25){g.u+=(b.vx-g.u)*.12;g.v+=(b.vy-g.v)*.12;g.w*=.8;} /* gel is sticky: what hardly moves in it comes to rest */O.vx=g.u;O.vy=g.v;O.om=g.w;if(b.ties.has(O.id))O.th=g.th;O.x=g.x;O.y=g.y;offGel(1);redraw(O);offGel(0);}
    redraw(b);if(!bod.has(b.id))continue;
    if(b.sim.broke){b.sim.broke=false;pull2(b);if(!isSponge(b))scar(b);const e0=b.sim.kept,m0=b.m,l2=separate(b);for(const q of l2)if(q.sim)q.sim.kept=e0*Math.min(1,q.m/m0);if(l2.length!==1||l2[0]!==b){heard('snap',b.x,b.y,Math.sqrt(b.live)*.5,I.PLANT);continue;}}
    const w=Math.max(r.hit,r.dug),v=w-(b.felt||0);b.felt=Math.max(w,(b.felt||0)*.97);if(v>.5&&r.l.length)shake=Math.min(6,shake+Math.sqrt(b.m)*v*.006);
    b.bed=null;if(b.sim.calm>=30&&Math.hypot(b.vx,b.vy)<.2&&(r.l.length||!grav)){b.sim=null;b.still=9;props(b);b.vx=b.vy=b.om=0;for(const g of b.guests)if(g.push&&Math.hypot(g.o.vx,g.o.vy)<.3)g.o.bed=b;}b.guests=null;}
  }
// a piece that has come to rest in a gel lies still as long as the gel does
const inBed=b=>{const g=b.bed;if(!g)return false;if(bod.get(g.id)===g&&!g.sim&&!g.poke&&abs(b.vx)+abs(b.vy-grav*G)+abs(b.om)*b.rad<.12){b.vx=b.vy=b.om=0;return true;}b.bed=null;g.poke=1;return false;};
