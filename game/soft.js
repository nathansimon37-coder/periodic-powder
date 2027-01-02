/* ---------- soft bodies ----------
   Every solid piece carries a net of mass points a few cells apart, tied by springs along its sides and diagonals. As long as a piece carries its load it moves as
   one rigid block, which is what real solids look like at this size and costs little. Once some part of it is loaded past its strength (see stress), the net itself
   is simulated: each point has its own speed, each spring can only pull or push as hard as the material around it allows at its temperature, and a spring that has
   to give keeps its new length. Bending, sagging, denting, folding and tearing are whatever comes out of that. When it has come to rest it is a rigid block again, in its new shape. */
const SUB=6,softNow=[];let softN=0;
// how far a material stretches before it tears, as a share of its length. Warm metal takes more, and glass and stone turn from brittle to doughy as they near melting
// How stiff: the pull it takes to stretch it (Young's modulus, GPa). A cell gives by strength over YOUNG before it bends for good
const YOUNG=new Float32Array(N).fill(60),YK=600000;for(const q of 'Li:5 Be:287 B:300 C:12 Na:10 Mg:45 Al:70 Si:150 P:5 S:8 K:3.5 Ca:20 Sc:74 Ti:115 V:128 Cr:279 Mn:198 Fe:200 Co:209 Ni:200 Cu:120 Zn:105 Ga:10 Ge:103 Rb:2.4 Sr:16 Y:64 Zr:88 Nb:105 Mo:329 Ru:447 Rh:275 Pd:121 Ag:80 Cd:50 In:11 Sn:50 Sb:55 Te:43 Cs:1.7 Ba:13 Hf:78 Ta:186 W:400 Re:463 Os:550 Ir:528 Pt:168 Au:79 Tl:8 Pb:16 Bi:32 Th:79 U:200 Pu:96 STEEL:200 STAIN:193 BRONZE:110 BRASS:105 SOLDER:30 MAGN:150 DIAM:1050 GLASS:70 STONE:55 CONC:30 CSTN:35 WOOD:11 PLANT:1 BONE:17 H2O:9 SALT:40 FLUB:.02 MITH:300 UNOB:500 ALLOY:180 SOFTAL:69'.split(' ')){const [k,v]=q.split(':');if(I[k]!==undefined)YOUNG[I[k]]=+v;}
const stiffOf=(t,k)=>YOUNG[t]*(ML[t]>0&&ML[t]<8e9?Math.max(.1,1-.6*k/ML[t]-Math.max(0,k/ML[t]-.6)):1);
// iron and carbon steel lose their toughness in deep cold and snap like glass; stainless steel, copper and aluminium do not
const CHILL=new Uint8Array(N);for(const k of ['Fe','STEEL','Cr','Mo','W'])CHILL[I[k]]=1;const coldTough=(t,k)=>CHILL[t]&&k<245?Math.max(.02,(k-165)/80):1,ducOf=(t,k)=>DUC[t]*coldTough(t,k);
const stretchOf=(t,k)=>{const m=ML[t];let d=ducOf(t,k)/100*(METALLIC[t]&&DUC[t]>=8?1.8:1); /* elongation is measured over a long bar: where it finally tears, metal has stretched about twice as far */if(m<8e9&&m>0){const x=k/m;if(x>.5)d*=1+Math.min(1,(x-.5)*4);const x0=t===I.GLASS?.49:.72;if(!METALLIC[t]&&t!==WATER&&!IG[t]&&x>x0)d+=(x-x0)*2.2;}return d;};
// the net is laid so that its lines run along the faces of the piece, with a whole number of squares through its thickness: a beam is as strong as it is thick
function lineUp(b,s){const hx=new Uint32Array(s),hy=new Uint32Array(s),e=b.edge;for(let q=0;q<e.length;q+=3){const i=e[q];if(!b.on[i])continue;if(e[q+1]&&!e[q+2])hx[(b.tx[i]+(e[q+1]>0?1:0))%s]++;if(e[q+2]&&!e[q+1])hy[(b.ty[i]+(e[q+2]>0?1:0))%s]++;}
  const best=h=>{let m=0;for(let q=1;q<s;q++)if(h[q]>h[m])m=q;return(s-m)%s;},px=best(hx),py=best(hy);if(!px&&!py)return;const w=b.w+px,h=b.h+py,G2=new Int32Array(w*h).fill(-1);for(let y=0;y<b.h;y++)G2.set(b.G.subarray(y*b.w,y*b.w+b.w),(y+py)*w+px);b.G=G2;
  for(let i=0;i<b.n;i++){b.tx[i]+=px;b.ty[i]+=py;b.lx[i]+=px;b.ly[i]+=py;}for(const [f,n,p] of [['offX',h,py],['sX',h,py],['offY',w,px],['sY',w,px]]){const o=b[f],q=new Float32Array(n);q.fill(o[0],0,p);q.set(o,p);b[f]=q;}b.cx+=px;b.cy+=py;b.w=w;b.h=h;}
function net(b){const thick=6*b.live/(b.edge.length||1),s0=b.fine?2:Math.max(2,Math.min(6,Math.round(thick/Math.ceil(thick/6.5))));let s=s0;while((Math.ceil(b.w/s)+1)*(Math.ceil(b.h/s)+1)>1800)s++;lineUp(b,s);const nw=Math.ceil(b.w/s)+1,nh=Math.ceil(b.h/s)+1,n=nw*nh,o={s,nw,nh,n,x:new Float32Array(n),y:new Float32Array(n),rest:new Float32Array(n*4),pl:new Float32Array(n*4),dead:new Uint8Array(n*4),ct:new Float32Array(n*4),cc:new Float32Array(n*4),du:new Float32Array(n*4),gk:new Float32Array(n*4),m:new Float32Array(n),qn:new Uint16Array(n)};
  for(let i=0;i<n;i++){o.x[i]=(i%nw)*s-.5;o.y[i]=(i/nw|0)*s-.5;o.rest[i*4]=o.rest[i*4+1]=s;o.rest[i*4+2]=o.rest[i*4+3]=s*Math.SQRT2;}return o;}
// ends of spring l: 0 across, 1 down, 2 and 3 the diagonals of the square below and right of point l>>2
const endA=(o,l)=>(l&3)===3?(l>>2)+1:l>>2,endB=(o,l)=>{const n=l>>2,k=l&3;return k===0?n+1:k===1?n+o.nw:k===2?n+o.nw+1:n+o.nw;};
// what each spring can carry follows from the cells around it, and so from their temperature
function netFit(b){const o=b.net,{s,nw,n}=o,st=new Float32Array(n),sc=new Float32Array(n),sd=new Float32Array(n),un=new Uint16Array(n),ek=new Float32Array(n);o.m.fill(0);o.qn.fill(0);let mt=-1,mk2=-1,s0=0,s1=0,s2=0,s3=0;
  for(let i=0;i<b.n;i++)if(b.on[i]){const q=(b.ty[i]/s|0)*nw+(b.tx[i]/s|0),u=(b.tx[i]+.5)/s%1,v=(b.ty[i]+.5)/s%1,t=b.t[i],k=b.k[i],w=Math.min(25,DN[t])+HELD(b,i);if(t!==mt||k!==mk2){mt=t;mk2=k;s0=strength(t,k,0);s1=strength(t,k,1);s2=stretchOf(t,k);s3=stiffOf(t,k)*YK;}ek[q]+=s3;o.qn[q]++;if(s1>=UNBENT)un[q]++;else{st[q]+=s1;sc[q]+=s0;sd[q]+=s1*s2;}o.m[q]+=w*(1-u)*(1-v);o.m[q+1]+=w*u*(1-v);o.m[q+nw]+=w*(1-u)*v;o.m[q+nw+1]+=w*u*v;}
  if(b.heap)for(let q=0;q<n;q++)if(o.m[q]>0){o.hm=o.hm||new Float32Array(n);o.hm[q]=o.m[q]/(o.m[q]+b.heap);o.m[q]+=b.heap;}if(!b.heap)o.hm=null;
  // a square of two materials is as strong as the weaker one, unless most of it is the kind that never gives
  for(let q=0;q<n;q++)if(un[q]){const w=o.qn[q]-un[q];if(un[q]>w){st[q]=sc[q]=1e9*o.qn[q];sd[q]=st[q]*1e6;}else{const f=o.qn[q]/w;st[q]*=f;sc[q]*=f;sd[q]*=f;}}
  o.ct.fill(0);o.cc.fill(0);o.du.fill(0);o.gk.fill(0);const fit=isGel(b)||isSponge(b)?1:.5 /* squares that keep their size resist bending about twice as hard as the metal would: measured on beams against 1.5 times the load at which they first yield */,add=(l,q,f)=>{const z=f*fit*(.35+.65*o.qn[q]/(s*s))/s;o.ct[l]+=st[q]*z;o.cc[l]+=sc[q]*z;o.du[l]+=sd[q]*z;o.gk[l]+=ek[q]*z/fit;};
  for(let q=0;q<n;q++)if(o.qn[q]){add(q*4,q,.35);add((q+nw)*4,q,.35);add(q*4+1,q,.35);add(q*4+5,q,.35);add(q*4+2,q,.21);add(q*4+3,q,.21);}
  // a point that no cell sits next to is only a corner of the squares beside it: it follows the piece, whatever happens
  o.own=new Uint8Array(n);for(let i=0;i<b.n;i++)if(b.on[i])o.own[nearPt(b,i)]=1;
  const l=[];for(let q=0;q<n*4;q++)if(o.ct[q]>0){if(!(o.own[endA(o,q)]&&o.own[endB(o,q)])){const z=s*((q&3)>1?.21:.35),u=q>>2,k=[u,(q&3)===0?u-nw:(q&3)===1?u-1:-1].find(j=>j>=0&&o.qn[j])??u;o.ct[q]=st[k]/o.qn[k]*z;o.cc[q]=sc[k]/o.qn[k]*z;o.du[q]=1e6;if(o.dead[q]){o.dead[q]=0;o.rest[q]=(q&3)>1?s*1.4142:s;}}if(o.du[q]<1e6)o.du[q]/=o.ct[q];o.gk[q]=isGel(b)||isSponge(b)||!(o.gk[q]>0)?0:.2*((q&3)>1?s*1.4142:s)/(o.gk[q]*G);if(!o.dead[q])l.push(q);}o.links=Int32Array.from(l);growNet(b);}
/* Creep: metal above about half its melting point does not simply hold or give. Under a load it could carry when cold it slowly gets longer, faster the hotter it is and much faster the
   closer it is to its limit (the fourth power). It does not harden from it. creepAt: how much of this happens at a temperature; CREEP: the share of its length it gains in one step at its limit */
const CREEP=6e-4,CREEPS=3e-6,creepAt=(t,k)=>{if(!METALLIC[t]||DUC[t]<8||!(ML[t]<8e9))return 0;const x=(k/ML[t]-.45)/.15;return x<=0||k<400?0:Math.min(1,x*x)*Math.min(1,(k-400)/300);/* lead and tin creep at room temperature too, but that takes them months, not minutes */};
function creep(b){const o=b.net,m=b.sim,{links,rest,ct,cc,pl,dead,du,qn,nw,s}=o,L=m.lam,lim=G/m.n2;let top=0;if(!o.cr||m.age%12===1){const a=o.cr=new Float32Array(o.n);let any=false;for(let i=0;i<b.n;i++)if(b.on[i]){const g=creepAt(b.t[i],b.k[i]);if(g){a[(b.ty[i]/s|0)*nw+(b.tx[i]/s|0)]+=g;any=true;}}for(let q=0;q<o.n;q++)if(qn[q])a[q]/=qn[q];o.hotnet=any;}
  if(!o.hotnet)return 0;for(let e=0;e<links.length;e++){const q=links[e];if(dead[q]||!(du[q]<1e5))continue;const u=q>>2,k=q&3,p=k===0?u-nw:k===1?u-1:-1;let g=o.cr[u];if(p>=0&&qn[p])g=qn[u]?Math.max(g,o.cr[p]):o.cr[p];if(!g)continue;const f=L[q],c=(f>0?ct[q]:cc[q])*(1+.9*Math.min(1,pl[q]*3))*lim,r=Math.min(1,abs(f)/c),v=g*CREEP*r*r*r*r;if(v>top)top=v;const R0=k>1?s*1.4142:s;rest[q]=Math.max(R0*.25,rest[q]+sgn(f)*v*R0);}return top;}
const netCopy=o=>{const q={...o};for(const k in o)if(ArrayBuffer.isView(o[k]))q[k]=o[k].slice();return q;};
// where every cell is, from the points around it
function netGeom(b){const o=b.net,{s,nw,x,y}=o;for(let i=0;i<b.n;i++){const a=b.tx[i]/s|0,c=b.ty[i]/s|0,q=c*nw+a,u=(b.tx[i]+.5)/s-a,v=(b.ty[i]+.5)/s-c,p=(1-u)*(1-v),e=u*(1-v),f=(1-u)*v,g=u*v;b.lx[i]=x[q]*p+x[q+1]*e+x[q+nw]*f+x[q+nw+1]*g;b.ly[i]=y[q]*p+y[q+1]*e+y[q+nw]*f+y[q+nw+1]*g;}}
const nearPt=(b,i)=>{const s=b.net.s;return Math.round((b.ty[i]+.5)/s-1e-6)*b.net.nw+Math.round((b.tx[i]+.5)/s-1e-6);};
// two neighbouring cells hold together unless the spring between their points has torn
const wide=(o,l)=>{const a=endA(o,l),c=endB(o,l),R0=(l&3)>1?o.s*1.4142:o.s;return Math.hypot(o.x[c]-o.x[a],o.y[c]-o.y[a])>R0*3.2;};
function torn(b,i,j){let p=nearPt(b,i),q=nearPt(b,j);if(p===q)return false;if(p>q)[p,q]=[q,p];const l=q===p+1?p*4:p*4+1;return b.net.dead[l]===1||wide(b.net,l);}
function hardOf(b,i){const o=b.net,q=((b.ty[i]/o.s|0)*o.nw+(b.tx[i]/o.s|0))*4;return Math.min(1,Math.max(o.pl[q],o.pl[q+1],o.pl[q+2],o.pl[q+3])*3);}

// a lattice of struts one or two cells thick is too fine for a net: it stays stiff and snaps where it is loaded most, unless heat softens it
const limber=b=>{let n=0,c=0;for(let i=0;i<b.n;i+=3)if(b.on[i]){c++;if(METALLIC[b.t[i]]&&stretchOf(b.t[i],b.k[i])>.12)n++;}return n>c*.9&&(Math.ceil(b.w/2)+1)*(Math.ceil(b.h/2)+1)<=1800;}; // steel, copper, lead: thin or not, it folds before it breaks
const lattice=b=>{if(b.net||b.live<=60||6*b.live/(b.edge.length||1)>=3.2)return false;if(limber(b)){b.fine=1;return false;}for(let i=0;i<b.n;i+=3)if(b.on[i]&&b.k[i]>600)return false;return true;};
// what is mostly made of something that nothing can bend stays stiff, whatever it is wrapped in: the wrapping gives where it is touched
const UNBENT=1e8,stiffCore=b=>{let n=0,c=0;for(let i=0;i<b.n;i+=3)if(b.on[i]){c++;if(STR[b.t[i]]&&STR[b.t[i]][1]>=UNBENT)n++;}return n>c*.5;};
function goSoft(b){if(b.sim)return true;if(softN>5000||lattice(b)||stiffCore(b))return false;if(!b.net){b.net=net(b);b.bent=true;}netFit(b);const o=b.net,n=o.n,m={px:new Float64Array(n),py:new Float64Array(n),vx:new Float64Array(n),vy:new Float64Array(n),kept:0,la:new Float64Array(n),ag:new Float64Array(n*6),gx:new Float64Array(n),gy:new Float64Array(n),lam:new Float64Array(n*4),cj:new Float64Array(b.n),im:new Float64Array(n),hits:[],v0:null,age:0,calm:0,give:0};b.sim=m;softN+=o.links.length>>2;
  const c=Math.cos(b.th),s=Math.sin(b.th);for(let i=0;i<n;i++){m.im[i]=o.m[i]>0?1/Math.max(.4,o.m[i]):0;const u=o.x[i]-b.cx,v=o.y[i]-b.cy,rx=c*u-s*v,ry=s*u+c*v;m.px[i]=b.x+rx;m.py[i]=b.y+ry;m.vx[i]=b.vx-b.om*ry;m.vy[i]=b.vy+b.om*rx;}
  m.v0=[b.vx,b.vy,b.om];b.still=0;return true;}
// back to one block: the net keeps its shape
function goStiff(b){b.sim=null;b.hold=b.util||0;props(b);let out=0;for(let i=0;i<b.net.links.length;i++)out=Math.max(out,b.net.pl[b.net.links[i]]);if(b.lost>3+b.live*.03){pull2(b);bake(b);b.draw=b.draw.filter((g,q)=>b.on[b.di[q]]);b.di=b.di.filter(i=>b.on[i]);}}
// the motion of the block as a whole, read off its points
function netPose(b){const o=b.net,m=b.sim,n=o.n;let M2=0,x=0,y=0,vx=0,vy=0;for(let i=0;i<n;i++){const w=o.m[i];if(!w)continue;M2+=w;x+=w*m.px[i];y+=w*m.py[i];vx+=w*m.vx[i];vy+=w*m.vy[i];}
  x/=M2;y/=M2;vx/=M2;vy/=M2;let J=0,Lz=0,A2=0,B2=0,rad=1;const c=Math.cos(b.th),s=Math.sin(b.th);
  for(let i=0;i<n;i++){const w=o.m[i];if(!w)continue;const rx=m.px[i]-x,ry=m.py[i]-y,r=rx*rx+ry*ry;J+=w*r;Lz+=w*(rx*(m.vy[i]-vy)-ry*(m.vx[i]-vx));const u=o.x[i]-b.cx,v=o.y[i]-b.cy,a=c*u-s*v,d=s*u+c*v;A2+=w*(a*rx+d*ry);B2+=w*(a*ry-d*rx);if(r>rad)rad=r;}
  b.th+=Math.atan2(B2,A2);b.x=x;b.y=y;b.vx=vx;b.vy=vy;b.I=Math.max(J,b.m*.3);b.om=Lz/b.I;b.rad=Math.sqrt(rad)+1;m.v0=[vx,vy,b.om];
  const c2=Math.cos(b.th),s2=Math.sin(b.th);for(let i=0;i<n;i++){const rx=m.px[i]-x,ry=m.py[i]-y;o.x[i]=c2*rx+s2*ry+b.cx;o.y[i]=c2*ry-s2*rx+b.cy;}netGeom(b);}
// where its outside touches something solid right now
function netTouch(b){const m=b.sim,o=b.net,{s,nw}=o,e=b.edge,c=Math.cos(b.th),sn=Math.sin(b.th),out=[],st=Math.max(1,Math.round(e.length/3/420));
  for(let q=0;q<e.length;q+=3*st){const i=e[q];if(!b.on[i])continue;const a=b.tx[i]/s|0,d=b.ty[i]/s|0,n=d*nw+a,u=(b.tx[i]+.5)/s-a,v=(b.ty[i]+.5)/s-d,w0=(1-u)*(1-v),w1=u*(1-v),w2=(1-u)*v,w3=u*v,px=m.px[n]*w0+m.px[n+1]*w1+m.px[n+nw]*w2+m.px[n+nw+1]*w3,py=m.py[n]*w0+m.py[n+1]*w1+m.py[n+nw]*w2+m.py[n+nw+1]*w3;
    // which way the outside faces here, turned with the net
    let ax=m.px[n+1]-m.px[n],ay=m.py[n+1]-m.py[n],al=Math.hypot(ax,ay)||1;ax/=al;ay/=al;const ex=e[q+1],ey=e[q+2],l=ex&&ey?.7071:1,ox=(ax*ex-ay*ey)*l,oy=(ay*ex+ax*ey)*l,gx=Math.round(px+ox*.55),gy=Math.round(py+oy*.55);if(!solidFor(gx,gy,b.id))continue;
    let nx=0,ny=0;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)if(solidFor(gx+x,gy+y,b.id)){nx-=x;ny-=y;}let z=Math.hypot(nx,ny);if(z<1||(nx*ox+ny*oy)/z>-.2){nx=-ox;ny=-oy;z=1;}nx/=z;ny/=z;
    const j=gx>=0&&gy>=0&&gx<W&&gy<Hh?gy*W+gx:-1,O=j>=0&&F[j]===2?bod.get(B[j]):null,we=w0*w0*m.im[n]+w1*w1*m.im[n+1]+w2*w2*m.im[n+nw]+w3*w3*m.im[n+nw+1];if(!(we>0))continue;
    const t0=b.t[i],y2=yieldAt(b,i,nx,ny);out.push({px,py,gx,gy,nx,ny,i,n,w0,w1,w2,w3,we,j,o:O,w:O&&O.still<=8?O:null,deep:solidFor(Math.round(px),Math.round(py),b.id)?.25:0,jn:0,jt:0,mu:j>=0&&!F[j]?.55:rubOf(t0,b.k[i],j),soft:false,max:1e9,y:y2});}
  greased(b,out);b.nc=b.near=out.length;return out;}
const netArea=(m,q,c,d,e,f)=>{const {ag,vx,vy,im}=m,j=q*6,wx=ag[j]*f,wy=ag[j+1]*f,ux=ag[j+2]*f,uy=ag[j+3]*f;vx[e]+=wy*im[e];vy[e]-=wx*im[e];vx[q]-=wy*im[q];vy[q]+=wx*im[q];vx[d]-=uy*im[d];vy[d]+=ux*im[d];vx[c]+=uy*im[c];vy[c]-=ux*im[c];};
const netPush=(m,p,x,y,nw)=>{const n=p.n,a=p.w0*m.im[n],b=p.w1*m.im[n+1],c=p.w2*m.im[n+nw],d=p.w3*m.im[n+nw+1];m.vx[n]+=x*a;m.vy[n]+=y*a;m.vx[n+1]+=x*b;m.vy[n+1]+=y*b;m.vx[n+nw]+=x*c;m.vy[n+nw]+=y*c;m.vx[n+nw+1]+=x*d;m.vy[n+nw+1]+=y*d;};
const netMove=(m,p,x,y,nw)=>{const n=p.n,a=p.w0*m.im[n],b=p.w1*m.im[n+1],c=p.w2*m.im[n+nw],d=p.w3*m.im[n+nw+1];m.px[n]+=x*a;m.py[n]+=y*a;m.px[n+1]+=x*b;m.py[n+1]+=y*b;m.px[n+nw]+=x*c;m.py[n+nw]+=y*c;m.px[n+nw+1]+=x*d;m.py[n+nw+1]+=y*d;};
// the moments z0 to z1 of a step, in which what the net touches stays the same. rust/soft.rs does exactly these sums
const hyp=(x,y)=>Math.sqrt(x*x+y*y);
function softSub(o,m,l,io,n,nw,links,sq2,z0,z1,age,t1,tn,s,N2,lim,damp,gm,bk,af,a0){const {rest,pl,dead,ct,cc,du,gk}=o,{px,py,vx,vy,im,lam,gx,gy,la,ag}=m,h=1/N2,nn2=N2*N2,k0=links.length,WK=new Float64Array(k0*8),WI=new Int32Array(k0*3);
  for(let z=z0;z<z1;z++){
    for(let i=0;i<n;i++)if(im[i]){const x=gx[i]*h,y=gy[i]*h;io.put+=o.m[i]*(x*(vx[i]+x/2)+y*(vy[i]+y/2));vx[i]+=x;vy[i]+=y;}
    let nk=0;for(let e=0;e<k0;e++){const q=links[e];if(dead[q])continue;const a=endA(o,q),c=endB(o,q);let x=px[c]-px[a],y=py[c]-py[a];const d=hyp(x,y)||1e-6;x/=d;y/=d;const f=lam[q],wa=im[a],wc=im[c];vx[a]+=x*f*wa;vy[a]+=y*f*wa;vx[c]-=x*f*wc;vy[c]-=y*f*wc;const w=wa+wc;if(!w)continue;
      const R0=(q&3)>1?s*1.4142:s,sq=rest[q]/R0,hd=(1+.9*Math.min(1,pl[q]*3))*lim,j=nk*8;WK[j]=x;WK[j+1]=y;WK[j+2]=wa;WK[j+3]=wc;WK[j+4]=-cc[q]*hd*(sq<.6?1+(.6-sq)*30:1);WK[j+5]=ct[q]*hd;WK[j+6]=Math.max(-.4,Math.min(.4,(d-rest[q])*.2))*N2;WK[j+7]=w+gm+gk[q]*nn2;if(gm>0){WK[j+4]=-1e9;WK[j+5]=1e9;WK[j+6]=(d-rest[q])*bk;}WI[nk*3]=a;WI[nk*3+1]=c;WI[nk*3+2]=q;nk++;}
    // squeezed solids do not get smaller: what goes in on one side has to come out on another. Every square pushes back until it has its size again
    for(const q of sq2){const c=q+1,d=q+nw,e=q+nw+1,ux=(px[e]-px[q])/2,uy=(py[e]-py[q])/2,wx=(px[d]-px[c])/2,wy=(py[d]-py[c])/2,ar=2*(ux*wy-uy*wx),k=(wx*wx+wy*wy)*(im[q]+im[e])+(ux*ux+uy*uy)*(im[c]+im[d]),j=q*6;ag[j]=wx;ag[j+1]=wy;ag[j+2]=ux;ag[j+3]=uy;ag[j+4]=k>1e-9?1/k:0;const C2=ar-s*s*af;ag[j+5]=C2<0?Math.max(-.5*s,C2*.25)*N2:C2*N2;
      const f=C2<s*s*.1?la[q]:la[q]=0;if(f)netArea(m,q,c,d,e,f);}
    for(const p of l){const q=p.n,vn=(vx[q]*p.w0+vx[q+1]*p.w1+vx[q+nw]*p.w2+vx[q+nw+1]*p.w3-(p.w?p.w.vx-p.w.om*(p.py-p.w.y):0))*p.nx+(vy[q]*p.w0+vy[q+1]*p.w1+vy[q+nw]*p.w2+vy[q+nw+1]*p.w3-(p.w?p.w.vy+p.w.om*(p.px-p.w.x):0))*p.ny;if(p.first){p.first=false;if(p.soft)io.dug=Math.max(io.dug,-vn-.1);else io.hit=Math.max(io.hit,-vn-.1);}netPush(m,p,p.nx*p.jn,p.ny*p.jn,nw);p.jt=0;}
    // each turn also goes on a little in the direction of the turns before it, so that a force gets from one end of a tower to the other in few of them (see soft.rs, cgeach)
    const nt=(z===0?t1:tn)*(tall(n,nw)?3:1),hit2=new Set();for(const p of l)if(p.w)hit2.add(p.w);const V2=k0+sq2.length+l.length*4+n*2+hit2.size*3,cg=tall(n,nw)&&!(gm>0)&&nt>2&&V2<=50000,cgA=cg?new Float64Array(V2):null,cgP=cg?new Float64Array(V2):null;let was2=0;
    const each=f=>{let k=0;for(let e=0;e<nk;e++){const q=WI[e*3+2];lam[q]=f(k++,lam[q],true);}for(const q of sq2)la[q]=f(k++,la[q],true);for(const p of l){p.jn=f(k++,p.jn,true);p.jt=f(k++,p.jt,true);p.hx=f(k++,p.hx,false);p.hy=f(k++,p.hy,false);}for(let i=0;i<n;i++){vx[i]=f(k++,vx[i],false);vy[i]=f(k++,vy[i],false);}for(const O of hit2){O.vx=f(k++,O.vx,false);O.vy=f(k++,O.vy,false);O.om=f(k++,O.om,false);}};
    for(let it=0;it<nt;it++){if(cg)each((k,v)=>cgA[k]=v);
      for(let e1=0;e1<nk;e1++){const e=(it+z)&1?nk-1-e1:e1,j=e*8,a=WI[e*3],c=WI[e*3+1],q=WI[e*3+2],x=WK[j],y=WK[j+1],vn=(vx[c]-vx[a])*x+(vy[c]-vy[a])*y,was=lam[q],now=Math.max(WK[j+4],Math.min(WK[j+5],was+(vn+WK[j+6]-(gm+gk[q]*nn2)*was)/WK[j+7])),f=now-was;lam[q]=now;if(!f)continue;vx[a]+=x*f*WK[j+2];vy[a]+=y*f*WK[j+2];vx[c]-=x*f*WK[j+3];vy[c]-=y*f*WK[j+3];}
      for(const q of sq2){const c=q+1,d=q+nw,e=q+nw+1,j=q*6,iv=ag[j+4];if(!iv)continue;const wx=ag[j],wy=ag[j+1],ux=ag[j+2],uy=ag[j+3],v=wy*(vx[e]-vx[q])-wx*(vy[e]-vy[q])-uy*(vx[d]-vx[c])+ux*(vy[d]-vy[c]),was=la[q],now=Math.max(0,was-(v+ag[j+5])*iv);if(now===was)continue;la[q]=now;netArea(m,q,c,d,e,now-was);}
      for(const p of l){const q=p.n,O=p.w,rx=O?p.px-O.x:0,ry=O?p.py-O.y:0;let X=vx[q]*p.w0+vx[q+1]*p.w1+vx[q+nw]*p.w2+vx[q+nw+1]*p.w3,Y=vy[q]*p.w0+vy[q+1]*p.w1+vy[q+nw]*p.w2+vy[q+nw+1]*p.w3;if(O){X-=O.vx-O.om*ry;Y-=O.vy+O.om*rx;}const wo=O?1/O.m:0,k=p.we+wo,tx=-p.ny,ty=p.nx;
        let j=p.jn;p.jn=Math.min(p.soft?p.max*h:1e9,Math.max(0,j-(X*p.nx+Y*p.ny)/k));j=p.jn-j;let t=p.jt;p.jt=Math.max(-p.mu*p.jn,Math.min(p.mu*p.jn,t-(X*tx+Y*ty)/k));t=p.jt-t;const x=p.nx*j+tx*t,y=p.ny*j+ty*t;if(!x&&!y)continue;netPush(m,p,x,y,nw);if(O){O.vx-=x/O.m;O.vy-=y/O.m;O.om-=(rx*y-ry*x)/O.I;p.hx-=x;p.hy-=y;}}
      if(cg){let now2=0;each((k,v,push)=>{if(push){const d=v-cgA[k];now2+=d*d;}return v;});const go=was2>0&&now2<=was2?now2/was2:0;was2=now2;if(it===nt-1||now2===0)continue;each((k,v)=>{const d=v-cgA[k],on=go>0?go*cgP[k]:0;cgP[k]=d+on;return v+on;});}}
    /* no point runs away from the rest; how fast the whole piece goes is its own affair */const CAP=9;let U0=0,V0=0;{let M=0;for(let i=0;i<n;i++)if(im[i]){const w=o.m[i];M+=w;U0+=w*vx[i];V0+=w*vy[i];}U0/=M||1;V0/=M||1;}
    for(let i=0;i<n;i++)if(im[i]){const a=vx[i]-U0,c=vy[i]-V0,v=a*a+c*c;if(v>CAP*CAP){const f=CAP/Math.sqrt(v);vx[i]=U0+a*f;vy[i]=V0+c*f;}px[i]+=vx[i]*h;py[i]+=vy[i]*h;}
    for(const p of l)if(p.deep){netMove(m,p,p.nx*p.deep/p.we*.3,p.ny*p.deep/p.we*.3,nw);p.deep=0;}
    // a spring at its limit has given: what it was stretched or squeezed by is its new length
    for(let e=0;e<k0;e++){const q=links[e];if(dead[q])continue;const f=lam[q],R0=(q&3)>1?s*1.4142:s,hd=(1+.9*Math.min(1,pl[q]*3))*lim*.999,a=endA(o,q),c=endB(o,q),d=hyp(px[c]-px[a],py[c]-py[a]),C2=d-rest[q];
      const e0=R0*.015; /* so far it still springs back */if(!(gm>0)&&du[q]<1e5&&(f>0&&C2>e0&&f>=ct[q]*hd||f<0&&C2<-e0&&f<=-cc[q]*hd)){const g=abs(C2)-e0;rest[q]=Math.max(R0*.25,rest[q]+sgn(C2)*g);pl[q]+=g/R0;io.give+=g;}
      if((age>3||N2>14&&du[q]<.12)&&du[q]<1e5&&f>0&&d/R0-1>Math.min(.9,du[q])){
        // material that is pressed from the sides spreads without tearing, as a coin does under the press: cracks only open where it is pulled
        const k=q&3,u=q>>2,P=k===0?Math.max(la[u],u>=nw?la[u-nw]:0):k===1?Math.max(la[u],u?la[u-1]:0):la[u];if(!(gm>0)&&P*s>.25*ct[q]*lim&&d<R0*2.8)continue;dead[q]=1;lam[q]=0;io.broke=1;}}
    // a square of material cannot be turned inside out
    for(const q of sq2){const a=q,c=q+1,d=q+nw,e=q+nw+1,ux=px[e]-px[a],uy=py[e]-py[a],wx=px[d]-px[c],wy=py[d]-py[c],A0=s*s*a0,ar=.5*(ux*wy-uy*wx);if(ar>=A0)continue;const g=ux*ux+uy*uy+wx*wx+wy*wy+1e-6,wt=(im[a]+im[c]+im[d]+im[e])/4;if(!wt)continue;const f=Math.min(.5,(A0-ar)/g)/wt*.4;
      px[a]-=f*wy*im[a];py[a]+=f*wx*im[a];px[e]+=f*wy*im[e];py[e]-=f*wx*im[e];px[c]+=f*uy*im[c];py[c]-=f*ux*im[c];px[d]-=f*uy*im[d];py[d]+=f*ux*im[d];}
    // what the points do against one another dies down inside the material
    let M2=0,ux=0,uy=0,cx=0,cy=0;for(let i=0;i<n;i++)if(im[i]){const w=o.m[i];M2+=w;ux+=w*vx[i];uy+=w*vy[i];cx+=w*px[i];cy+=w*py[i];}
    ux/=M2;uy/=M2;cx/=M2;cy/=M2;let J=0,Lz=0;for(let i=0;i<n;i++)if(im[i]){const w=o.m[i],x=px[i]-cx,y=py[i]-cy;J+=w*(x*x+y*y);Lz+=w*(x*(vy[i]-uy)-y*(vx[i]-ux));}const om=J?Lz/J:0;let rel=0;
    for(let i=0;i<n;i++)if(im[i]){const x=ux-om*(py[i]-cy),y=uy+om*(px[i]-cx),a=vx[i]-x,c=vy[i]-y;vx[i]=x+a*damp;vy[i]=y+c*damp;const r=(abs(a)+abs(c))*Math.min(1,o.m[i]);if(r>rel)rel=r;}io.rel=rel;}}
// the same in the core: its own copy of the net lives in shared memory while the step lasts
const NSH=(()=>{const v=(k,A,n)=>new A(MEMO.buffer,MAP.at[k],n),P=4096,D=Float64Array,G=Float32Array;return{m:[['px','ZPX',D,1],['py','ZPY',D,1],['vx','ZVX',D,1],['vy','ZVY',D,1],['gx','ZGX',D,1],['gy','ZGY',D,1],['la','ZLA',D,1],['ag','ZAG',D,6],['lam','ZLAM',D,4],['im','ZIM',D,1]].map(([k,z,A,q])=>[k,v(z,A,P*q),q]),o:[['rest','ZRE',G,4],['pl','ZPL',G,4],['dead','ZDE',Uint8Array,4],['ct','ZCT',G,4],['cc','ZCC',G,4],['du','ZDU',G,4],['gk','ZGK',G,4],['m','ZM',G,1]].map(([k,z,A,q])=>[k,v(z,A,P*q),q]),lk:v('ZLK',Int32Array,P*4),sq:v('ZSQ',Int32Array,P),co:v('ZCO',D,2048*24),bo:v('ZBO',D,2048*8)};})();
function softIn(o,m,n,links,sq2){const own=NSH.m.map(([k,a])=>{const was=m[k];a.set(was);m[k]=a;return was;});for(const [k,a] of NSH.o)a.set(o[k]);NSH.lk.set(links);NSH.sq.set(sq2);return own;}
function softOut(o,m,n,own){NSH.m.forEach(([k,a,q],i)=>{if(k!=='im'&&k!=='ag')own[i].set(a.subarray(0,n*q));m[k]=own[i];});for(let i=0;i<3;i++){const [k,a,q]=NSH.o[i];o[k].set(a.subarray(0,n*q));}}
// long and narrow, like a tower: the core also works such a piece out as a whole (soft.rs, whole); here it only gets more turns. Thin strips bend right without it
const tall=(n,nw)=>{const h=n/nw|0;return Math.max(nw,h)>30&&Math.min(nw,h)<34&&Math.min(nw,h)>5;};
function softRust(l,io,n,nw,k0,ns,z0,z1,age,t1,tn,s,N2,lim,damp,gm,bk,af,a0){const c=NSH.co,b=NSH.bo,at=new Map(),h=1/N2;l.forEach((p,i)=>{const j=i*24;let w=-1;if(p.w){w=at.get(p.w);if(w===undefined){w=at.size;at.set(p.w,w);const O=p.w,e=w*8;b[e]=O.x;b[e+1]=O.y;b[e+2]=O.vx;b[e+3]=O.vy;b[e+4]=O.om;b[e+5]=O.m;b[e+6]=O.I;}}
    c[j]=p.n;c[j+1]=p.w0;c[j+2]=p.w1;c[j+3]=p.w2;c[j+4]=p.w3;c[j+5]=p.nx;c[j+6]=p.ny;c[j+7]=p.px;c[j+8]=p.py;c[j+9]=p.we;c[j+10]=p.soft?p.max*h:1e9;c[j+11]=p.jn;c[j+12]=0;c[j+13]=w;c[j+14]=p.soft?1:0;c[j+15]=1;c[j+16]=p.deep||0;c[j+17]=c[j+18]=0;c[j+19]=p.mu;});
  NUM[64]=io.put;NUM[65]=io.hit;NUM[66]=io.dug;NUM[67]=io.give;NUM[68]=io.broke;RS.soften(n,nw,k0,ns,l.length,z0,z1,age,t1,tn,s,N2,lim,damp,gm,bk,af,a0,tall(n,nw)?(N2>48?4:1):0);io.put=NUM[64];io.hit=NUM[65];io.dug=NUM[66];io.give=NUM[67];io.broke=NUM[68];io.rel=NUM[69];
  l.forEach((p,i)=>{const j=i*24;p.jn=c[j+11];p.jt=c[j+12];p.hx=c[j+17];p.hy=c[j+18];p.first=false;p.deep=0;});for(const [O,w] of at){const e=w*8;O.vx=b[e+2];O.vy=b[e+3];O.om=b[e+4];}}
// a piece that is bending or squashing goes through a wall by the same rule as a stiff one (see punch): it cannot push harder than it takes to squash it
function softPunch(b,m,l,h){const o=b.net,{nw,n}=o,{vx,vy}=m,hit=[];let M2=0,u=0,v=0;for(const p of l){if(p.j<0||F[p.j]!==1||p.soft)continue;const q=p.n,s=(vx[q]*p.w0+vx[q+1]*p.w1+vx[q+nw]*p.w2+vx[q+nw+1]*p.w3)*p.nx+(vy[q]*p.w0+vy[q+1]*p.w1+vy[q+nw]*p.w2+vy[q+nw+1]*p.w3)*p.ny;if(s<-.9)hit.push([p,-s]);}
  if(!hit.length)return false;for(let i=0;i<n;i++){const w=o.m[i];M2+=w;u+=w*vx[i];v+=w*vy[i];}u/=M2;v/=M2;let X=0,Y=0;const c=hit.map(([p,s])=>{const jn=Math.min(p.y*G*h,b.m*s/hit.length);X+=p.nx*jn;Y+=p.ny*jn;return{...p,jn};});
  const a=b.vx,d=b.vy;b.vx=u+X/b.m;b.vy=v+Y/b.m;const went=punch(b,c,h);if(went){const x=b.vx-u,y=b.vy-v;for(let i=0;i<n;i++)if(m.im[i]){vx[i]+=x;vy[i]+=y;}}b.vx=a;b.vy=d;return went;}
/* Energy that the sums made up sits in how the points shake against one another. Only that is taken out: how the piece flies, falls and turns as a whole is real, and braking it
   would leave a leaning building hanging in the air. Says no when the shaking is not where the surplus is */
const RUBS=.2,SHAKES=.5*.2*.2;/* slower than this it is no shaking but slow bending, as from heat or its own weight, and that is left alone */
function shakeOf(o,m){const {px,py,vx,vy,im}=m,n=o.n;let M=0,X=0,Y=0,U=0,V=0;for(let i=0;i<n;i++)if(im[i]){const w=o.m[i];M+=w;X+=w*px[i];Y+=w*py[i];U+=w*vx[i];V+=w*vy[i];}if(!M)return{e:0,M:1};X/=M;Y/=M;U/=M;V/=M;let J=0,Q=0;for(let i=0;i<n;i++)if(im[i]){const w=o.m[i],x=px[i]-X,y=py[i]-Y;J+=w*(x*x+y*y);Q+=w*(x*(vy[i]-V)-y*(vx[i]-U));}
  const om=J?Q/J:0;let e=0;for(let i=0;i<n;i++)if(im[i]){const a=vx[i]-U+om*(py[i]-Y),c=vy[i]-V-om*(px[i]-X);e+=o.m[i]*(a*a+c*c)/2;}return{e,M,X,Y,U,V,om};}
function shedRing(o,m,over){const {px,py,vx,vy,im}=m,n=o.n,{e,M,X,Y,U,V,om}=shakeOf(o,m);if(!(e>over)||e<M*SHAKES)return false;const f=Math.sqrt(1-over/e);for(let i=0;i<n;i++)if(im[i]){const a=U-om*(py[i]-Y),c=V+om*(px[i]-X);vx[i]=a+(vx[i]-a)*f;vy[i]=c+(vy[i]-c)*f;}return true;}
/* One step of a piece whose net is alive. The forces on the block as a whole are already in b.vx, b.vy and b.om.
   Every spring remembers the push or pull it carries from one moment to the next, so a load finds its way through the piece and stays there, and stiff things are stiff. */
function softStep(b){const o=b.net,m=b.sim,{nw,s,rest,pl,dead,ct,cc,du}=o,n=o.n,{px,py,vx,vy,im,lam,cj,gx,gy}=m;m.age++;if(m.age%12===0){pull2(b);netFit(b);for(let i=0;i<n;i++)im[i]=o.m[i]>0?1/Math.max(.4,o.m[i]):0;}const links=o.links,k0=links.length;
  {const a=b.vx-m.v0[0],c=b.vy-m.v0[1],w=b.om-m.v0[2];for(let i=0;i<n;i++)if(im[i]){gx[i]=a-w*(py[i]-b.y);gy[i]=c+w*(px[i]-b.x);}}
  if(o.hm)for(let i=0;i<n;i++){gx[i]*=o.hm[i];gy[i]*=o.hm[i];}
  if((b.load.length||m.hits.length)&&grav){const at=new Map();for(let q=0;q<b.draw.length;q++)at.set(b.draw[q],b.di[q]);
    for(let e=0;e<m.hits.length;e+=3){const i=at.get(m.hits[e]);if(i===undefined||!b.on[i]){b.vx+=m.hits[e+1]/b.m;b.vy+=m.hits[e+2]/b.m;for(let j=0;j<n;j++)if(im[j]){gx[j]+=m.hits[e+1]/b.m;gy[j]+=m.hits[e+2]/b.m;}continue;}
      const a=b.tx[i]/s|0,d=b.ty[i]/s|0,q=d*nw+a,u=(b.tx[i]+.5)/s-a,v=(b.ty[i]+.5)/s-d,p={n:q,w0:(1-u)*(1-v),w1:u*(1-v),w2:(1-u)*v,w3:u*v};netPush({im,vx:gx,vy:gy},p,m.hits[e+1],m.hits[e+2],nw);}
    for(const [x,y,w] of b.load){let i=at.get(y*W+x);if(i===undefined)i=at.get((y+grav)*W+x);if(i===undefined)continue;const q=nearPt(b,i);if(im[q])gy[q]+=Math.min(.5,w*G*im[q])*grav;}}
  if(isGel(b))gelHits(b,gx,gy);m.hits=[];let top=0;for(let i=0;i<n;i++)if(im[i]){const v=Math.hypot(vx[i]+gx[i],vy[i]+gy[i]);if(v>top)top=v;}if(b.guests)for(const g of b.guests)top=Math.max(top,Math.hypot(g.u,g.v));const N2=Math.min(top>9?Math.max(48,Math.min(240,Math.ceil(top/.9))):14,Math.max(SUB,Math.ceil(top/.7))),h=1/N2,gel=isGel(b),spg=isSponge(b),bouncy=gel||spg,SK=spg?SPK:GELK,meets=gel&&b.guests&&b.guests.length,gc=bouncy?(spg?SPC:GELC)*(1+Math.max(0,Math.min(6,((m.quiet||0)-60)/30))):0,gm=bouncy?1/(h*(gc+h*SK)):0,bk=bouncy?SK/(gc+h*SK):0,af=spg?.97*Math.max(.16,Math.min(1,b.full||0)):.97,a0=Math.min(.4,af*.6),every=meets?1:Math.max(1,Math.floor(.7/(top*h+1e-6)));
  // the first moments are slack: the net starts unloaded, and a load that comes on all at once would count double
  const ease=1+2.5*Math.max(0,1-m.age/30),lim=h*G*ease,scale=m.n2?m.n2/N2:1;let l=[],hit=0,dug=0,give=0,broke=false;const damp=Math.pow(.95,h); /* a solid that only springs stops ringing at once; one that gives keeps moving */m.n2=N2;const la=m.la,ag=m.ag,sq2=[];for(let q=0;q<n;q++)if(o.qn[q])sq2.push(q);if(scale!==1){for(let e=0;e<n;e++)la[e]*=scale;for(let e=0;e<lam.length;e++)lam[e]*=scale;for(let e=0;e<cj.length;e++)cj[e]*=scale;}
  // the books of energy: what the piece and the things it touches have at the start, and what weight and blows from outside put in
  const moved=()=>{let e=0;for(let i=0;i<n;i++)if(im[i])e+=o.m[i]*(vx[i]*vx[i]+vy[i]*vy[i]);return e/2;},kin=O=>.5*(O.m*(O.vx*O.vx+O.vy*O.vy)+O.I*O.om*O.om),met=new Map();let had=moved()+(meets?gkin(b.guests):0),put=0;const sh0=bouncy||m.gave>.05?null:shakeOf(o,m),rub=sh0&&sh0.e>sh0.M*SHAKES?(sh0.e-sh0.M*SHAKES)*RUBS:0;/* what the shaking loses inside the material this step is gone for good */const was0=new Map();
  const long=Math.max(nw,o.nh),io={put:0,hit:0,dug:0,give:0,broke:0,rel:0},core=rust&&n<=4096&&NSH;let own=null;if(core)own=softIn(o,m,n,links,sq2);m.tears=core?NSH.o[2][1]:dead;
  // each pass hands a force on from one spring to the next, so in something long and thin it takes many passes before the far end knows of a load: most of them over the first five steps
  // at real stiffness a net that has not found its balance shakes itself to pieces: stiff things that move slowly get more passes
  const tn=Math.max(m.age<12?6:3+(long>30&&k0<2500?3:0),bouncy?0:Math.min(120,720/N2,150000/Math.max(k0,softN*4))|0)/* a tall tower with too few would sway like rubber: see softRust */,t1=m.age<6?Math.max(tn,Math.min(900,long*long*.6,1.5e6/k0)/5|0):tn;
  let worst=[],most=0; /* the contacts at the hardest moment of the blow */
  for(let z=0;z<N2;z+=every){if(l.length){cj.fill(0);for(const p of l)cj[p.i]=p.jn;}l=netTouch(b);if(meets)l=l.filter(p=>!p.o||isGel(p.o));if(!gel&&grind(b,l))l=netTouch(b);if(!gel)l=goesIn(b,l);if(!gel&&top>.9&&softPunch(b,m,l,h*every))l=netTouch(b);bed(b,l);
    for(const p of l){if(p.w&&!met.has(p.w)){if(p.w.sim)was0.set(p.w,[p.w.vx,p.w.vy,p.w.om]);const e=kin(p.w);met.set(p.w,e);had+=e;}p.jn=Math.min(cj[p.i],p.soft?p.max*h:1e9);p.first=true;p.hx=p.hy=0;}
    const z1=Math.min(N2,z+every);if(core&&l.length<=2048)softRust(l,io,n,nw,k0,sq2.length,z,z1,m.age,t1,tn,s,N2,lim,damp,gm,bk,af,a0);else softSub(o,m,l,io,n,nw,links,sq2,z,z1,m.age,t1,tn,s,N2,lim,damp,gm,bk,af,a0);if(meets)meet(b,m,h,had+io.put+m.kept);
    for(const p of l)if(p.w&&p.w.sim&&(p.hx||p.hy))p.w.sim.hits.push(p.j,p.hx,p.hy);
    if(!gel&&top>1.2){let q=0;for(const p of l)if(p.j>=0)q+=p.jn;if(q>most){most=q;worst=l.filter(p=>p.j>=0&&p.jn>0).map(p=>({...p}));}}}
  if(own)softOut(o,m,n,own);put=io.put;hit=io.hit;dug=io.dug;give=io.give;broke=!!io.broke;m.rel=io.rel;
  // material does not make energy: it can only give back what it was given, and only the part that its springs kept
  {let now=moved();for(const O of met.keys())now+=kin(O);if(meets)now+=gkin(b.guests);const may=Math.max(0,had+put-rub)+m.kept;if(met.size)m.laden=m.age;if(now>may&&now>1e-6){const f=Math.sqrt(may/now);if(meets){calmDown(m,b.guests,now,may);for(const O of met.keys()){O.vx*=f;O.vy*=f;O.om*=f;}}else if(m.gave>.05&&m.age-m.laden<40||!shedRing(o,m,now-may)){for(let i=0;i<n;i++){vx[i]*=f;vy[i]*=f;}for(const O of met.keys()){O.vx*=f;O.vy*=f;O.om*=f;}}m.kept=0;}else m.kept=bouncy?(m.kept+(may-m.kept-now))*((m.quiet||0)<80?.985:.9):(m.kept+(may-m.kept-now)*.25)*.85;}
  for(const [O,v] of was0){O.vx=v[0];O.vy=v[1];O.om=v[2];}
  cj.fill(0);for(const p of l)cj[p.i]=p.jn;netPose(b);if(give>.02*Math.sqrt(b.live)&&b.live>60&&tick-(b.moan||-99)>40&&(METAL[b.t[0]]||RING[b.t[0]][1]>.3)){b.moan=tick;heard('groan',b.x,b.y,Math.sqrt(b.live)*Math.min(1.5,give));}
  const slow=isGel(b)||isSponge(b)?0:creep(b);if(m.rel<.05&&give<.01)m.calm++;else m.calm=0;m.quiet=m.rel<2.5&&Math.hypot(b.vx,b.vy)<.6?(m.quiet||0)+1:0;
  // has its shape changed over the last while? What only trembles under its load is done giving
  if(m.age%20===0){let e=0,c=0,far=0;if(m.shape)for(let i=0;i<n;i++)if(o.own[i]){const x=o.x[i]-m.shape[0][i],y=o.y[i]-m.shape[1][i],d=x*x+y*y;e+=d;c++;if(d>far)far=d;}const lax=gel&&m.quiet>90?8:1;if(c&&e<c*.015*lax&&far<.36*lax)m.calm+=30;m.shape=[o.x.slice(),o.y.slice()];}if(slow>CREEPS)m.calm=0;/* still getting longer */else if(m.age>30)b.crept=tick;m.gave=give;m.broke=broke;return{l,hit,dug,worst};}
/* Soft metal that has flowed far has no memory of the shape it came from. Its net is laid out anew over the shape it has now, moving as it moved, so it can go on flowing;
   what thins out until nothing is left between two parts comes apart there by itself. */
const flows=t=>METALLIC[t]&&DUC[t]>=30;
function renet(b,now){const o=b.net,m=b.sim;if(now){}else{if(m.age<8||!flows(b.t[b.on.indexOf(1)]))return false;let far=0;for(const q of o.links){const R0=(q&3)>1?o.s*1.4142:o.s,d=Math.hypot(o.x[endB(o,q)]-o.x[endA(o,q)],o.y[endB(o,q)]-o.y[endA(o,q)])/R0;if(o.du[q]<1e5&&(d>1.55||d<.5))far++;}if(far<3||far<o.links.length*.02&&m.age<40)return false;}
  const at=new Map(),{s,nw}=o;for(let q=0;q<b.draw.length;q++){const i=b.di[q];if(!b.on[i])continue;const a=b.tx[i]/s|0,d=b.ty[i]/s|0,n=d*nw+a,u=(b.tx[i]+.5)/s-a,v=(b.ty[i]+.5)/s-d,w0=(1-u)*(1-v),w1=u*(1-v),w2=(1-u)*v,w3=u*v,f=k=>k[n]*w0+k[n+1]*w1+k[n+nw]*w2+k[n+nw+1]*w3;at.set(b.draw[q],[f(m.vx),f(m.vy)]);}
  const n2=m.n2,had=b.live;softN-=o.links.length>>2;pull2(b);bake(b);if(b.live<had)props(b);if(!goSoft(b))return true;const p=b.net,z=b.sim;z.age=31;z.n2=n2;
  for(let i=0;i<p.n;i++)if(z.im[i]){const x=Math.round(z.px[i]),y=Math.round(z.py[i]);let g=null;for(let r=0;r<6&&!g;r++)for(let v=-r;v<=r&&!g;v++)for(let u=-r;u<=r&&!g;u+=abs(v)===r?1:2*r||1)if(x+u>=0&&x+u<W)g=at.get((y+v)*W+x+u);if(g){z.vx[i]=g[0];z.vy[i]=g[1];}}
  netPose(b);return true;}
// cells of a net-shaped piece on the grid: every square of the net is drawn as it lies now
function netPaint(b,old,nw2,gs,is,cov){const o=b.net,{s,nw,n}=o,c=Math.cos(b.th),sn=Math.sin(b.th),X=new Float32Array(n),Y=new Float32Array(n);for(let i=0;i<n;i++){const u=o.x[i]-b.cx,v=o.y[i]-b.cy;X[i]=b.x+c*u-sn*v;Y[i]=b.y+sn*u+c*v;}
  for(let q=0;q<n;q++){if(!o.qn[q])continue;const ax=X[q],ay=Y[q],ex=X[q+1]-ax,ey=Y[q+1]-ay,fx=X[q+nw]-ax,fy=Y[q+nw]-ay,gx=X[q+nw+1]-ax-ex-fx,gy=Y[q+nw+1]-ay-ey-fy,x0=Math.max(0,Math.ceil(ax+Math.min(0,ex,fx,ex+fx+gx)-.02)),x1=Math.min(W-1,Math.floor(ax+Math.max(0,ex,fx,ex+fx+gx)+.02)),y0=Math.max(0,Math.ceil(ay+Math.min(0,ey,fy,ey+fy+gy)-.02)),y1=Math.min(Hh-1,Math.floor(ay+Math.max(0,ey,fy,ey+fy+gy)+.02)),d0=ex*fy-ey*fx;if(abs(d0)<.05)continue;const cx=(q%nw)*s,cy=(q/nw|0)*s;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const g=y*W+x;if(MK[g]===nw2)continue;const px=x-ax,py=y-ay;let u=(px*fy-py*fx)/d0,v=(ex*py-ey*px)/d0;for(let z=0;z<2;z++){const rx=px-ex*u-fx*v-gx*u*v,ry=py-ey*u-fy*v-gy*u*v,a=ex+gx*v,bb=fx+gx*u,cc=ey+gy*v,d=fy+gy*u,de=a*d-bb*cc;if(abs(de)<.02)break;u+=(rx*d-bb*ry)/de;v+=(a*ry-cc*rx)/de;}
      if(u<-.004||v<-.004||u>1.004||v>1.004)continue;const p=cx+Math.max(0,Math.min(s-1,Math.floor(u*s))),r=cy+Math.max(0,Math.min(s-1,Math.floor(v*s)));if(p>=b.w||r>=b.h)continue;const i=b.G[r*b.w+p];if(i<0||!b.on[i])continue;
      if(MK[g]!==old){if(solidFor(x,y,b.id)&&!loose(g)){b.hid++;continue;}cov.push(g);}MK[g]=nw2;gs.push(g);is.push(i);if(x<b.lo)b.lo=x;if(x>b.hi)b.hi=x;}}}
// a part that has come off gets a net of its own; the points on the far side of the tear, which it still needs for its shape, are whole again
function netPart(b,o){o.net=netCopy(b.net);const m=b.sim;if(m){o.sim={...netCopy(m),v0:m.v0.slice(),hits:[],cj:new Float64Array(o.n)};softN+=o.net.links.length>>2;}const own=new Uint8Array(o.net.n);for(let i=0;i<o.n;i++)if(o.on[i])own[nearPt(o,i)]=1;for(let l=0;l<o.net.n*4;l++)if(o.net.dead[l]&&!(own[endA(o.net,l)]&&own[endB(o.net,l)])){o.net.dead[l]=0;o.net.rest[l]=(l&3)>1?o.net.s*1.4142:o.net.s;o.net.pl[l]=0;if(o.sim)o.sim.lam[l]=0;}
  const N3=o.net,{s,nw,n}=N3,need=new Uint8Array(n);for(let i=0;i<o.n;i++)if(o.on[i]){const q=(o.ty[i]/s|0)*nw+(o.tx[i]/s|0);need[q]=need[q+1]=need[q+nw]=need[q+nw+1]=1;}
  for(let pass=0;pass<3;pass++){const add=[];for(let q=0;q<n;q++){if(!need[q]||own[q])continue;let k=0,x=0,y=0,px=0,py=0,vx=0,vy=0;const a=q%nw,c=q/nw|0;
      for(let d=-1;d<2;d++)for(let e=-1;e<2;e++){const A2=a+e,C2=c+d,j=C2*nw+A2;if(A2<0||C2<0||A2>=nw||C2>=N3.nh||!own[j])continue;
        // how the net is turned around the point j, from its own neighbours
        let ux=0,uy=0;for(const [g,f] of [[1,0],[0,1],[-1,0],[0,-1]]){const z=j+g+f*nw,zx=A2+g,zy=C2+f;if(zx<0||zy<0||zx>=nw||zy>=N3.nh||!own[z])continue;const dx=N3.x[z]-N3.x[j],dy=N3.y[z]-N3.y[j];ux+=dx*g+dy*f;uy+=dy*g-dx*f;}
        const m=Math.hypot(ux,uy),co=m>1e-3?ux/m:1,si=m>1e-3?uy/m:0,ex=-e*s,ey=-d*s;k++;x+=N3.x[j]+co*ex-si*ey;y+=N3.y[j]+si*ex+co*ey;if(m2(o)){vx+=o.sim.vx[j];vy+=o.sim.vy[j];}}
      if(k)add.push(q,x/k,y/k,vx/k,vy/k);}
    for(let z=0;z<add.length;z+=5){const q=add[z];N3.x[q]=add[z+1];N3.y[q]=add[z+2];own[q]=1;if(o.sim){const c=Math.cos(b.th),t=Math.sin(b.th),u=add[z+1]-b.cx,v=add[z+2]-b.cy;o.sim.px[q]=b.x+c*u-t*v;o.sim.py[q]=b.y+t*u+c*v;o.sim.vx[q]=add[z+3];o.sim.vy[q]=add[z+4];}}
    if(!add.length)break;}}
const m2=o=>!!o.sim;
