/* ---------- heat makes things grow ----------
   Every solid gets longer as it warms: GROW is by how much, in millionths of its length per degree (measured figures for the elements and the common materials; for the rest, metals follow the rule that
   they grow by about 2% on their way from the cold to their melting point). Loose pieces only: what is fixed stays as it is.
   What can stretch: the springs of its net get longer or shorter with the temperature around them (see growNet), and the net finds its new shape. A bar that is hot on one side bows, two metals
   side by side curl, and one that is shut in between walls presses on them.
   What is brittle: a part that wants to be shorter than what surrounds it is pulled. Past its strength it cracks (see craze). */
const GROW=new Float32Array(N).fill(8);for(const m of M)if(m&&m.ml>0&&m.ml<8e9)GROW[m.id]=Math.max(4,Math.min(60,(METALLIC[m.id]?20000:14000)/m.ml));
for(const q of 'Li:46 Be:11.3 B:6 C:7.1 Na:71 Mg:24.8 Al:23.1 Si:2.6 P:125 S:74 K:83 Ca:22.3 Sc:10.2 Ti:8.6 V:8.4 Cr:4.9 Mn:21.7 Fe:11.8 Co:13 Ni:13.4 Cu:16.5 Zn:30.2 Ga:18 Ge:6 As:5.6 Se:37 Rb:90 Sr:22.5 Y:10.6 Zr:5.7 Nb:7.3 Mo:4.8 Tc:7.1 Ru:6.4 Rh:8.2 Pd:11.8 Ag:18.9 Cd:30.8 In:32.1 Sn:22 Sb:11 Te:18 Cs:97 Ba:20.6 La:12.1 Ce:6.3 Pr:6.7 Nd:9.6 Pm:11 Sm:12.7 Eu:35 Gd:9.4 Tb:10.3 Dy:9.9 Ho:11.2 Er:12.2 Tm:13.3 Yb:26.3 Lu:9.9 Hf:5.9 Ta:6.3 W:4.5 Re:6.2 Os:5.1 Ir:6.4 Pt:8.8 Au:14.2 Tl:29.9 Pb:28.9 Bi:13.4 Po:23.5 Th:11 U:13.9 Pu:46.7 STEEL:12 STAIN:17.3 BRONZE:18 BRASS:19 SOLDER:24 MAGN:5 DIAM:1.1 GLASS:9 QRTZ:12 CERA:8 STONE:8 CONC:11 CSTN:8 BRIK:6 DCLA:5 LIME:5 WOOD:5 BONE:27 SALT:44 H2O:51 UOX:10 CROD:5 ICE9:51'.split(' ')){const [k,v]=q.split(':');if(I[k]!==undefined)GROW[I[k]]=+v;}
// what cracks from heat, and how much better than its bare strength it takes it: rock and concrete are full of fine cracks that stop the next one, glass has nothing to stop it
const CRAZE=new Float32Array(N);for(const q of 'GLASS:1 QRTZ:1 CERA:1 STONE:5 CSTN:6 CONC:6 LIME:5 BRIK:8 DCLA:6 SALT:3 H2O:12'.split(' ')){const [k,v]=q.split(':');CRAZE[I[k]]=+v;}
const FACE=.8; // how much of the way to the liquid's temperature the very face goes
const strainOf=(b,i)=>GROW[b.t[i]]*1e-6*(b.k[i]-b.kr[i]);
// the springs of a net at the temperature it has now
// (within one square of the net the heat can differ from side to side as well: a spring along an edge goes by the heat at that edge)
function growNet(b){const o=b.net,{s,nw,n,qn}=o;if(!b.kr||isGel(b)||isSponge(b))return;const z=n*8,f=new Float64Array(z);let any=!!o.gr;
  for(let i=0;i<b.n;i++)if(b.on[i]){const v=strainOf(b,i),u=b.tx[i]%s,w=b.ty[i]%s,q=((b.ty[i]/s|0)*nw+(b.tx[i]/s|0))*8;f[q]+=v;f[q+1]+=u;f[q+2]+=w;f[q+3]+=u*u;f[q+4]+=w*w;f[q+5]+=v*u;f[q+6]+=v*w;if(v>1e-4||v<-1e-4)any=true;}if(!any)return;
  // the growth at place u, w within square q, from the mean and the slopes across it
  const e=(q,u,w)=>{const j=q*8,c=qn[q],m=f[j]/c,a=f[j+1]/c,d=f[j+2]/c,J=f[j+3]-a*f[j+1],Q=f[j+4]-d*f[j+2];return m+(J>.4?(f[j+5]-a*f[j])/J*(u-a):0)+(Q>.4?(f[j+6]-d*f[j])/Q*(w-d):0);},h=(s-1)/2;
  const g=o.gr||(o.gr=new Float32Array(n*4));for(let l=0;l<n*4;l++){if(!(o.ct[l]>0)||o.dead[l])continue;const u=l>>2,k=l&3;let v=0,c=0;if(qn[u]){v+=k===0?e(u,h,-.5):k===1?e(u,-.5,h):e(u,h,h);c++;}const p=k===0?u-nw:k===1?u-1:-1;if(p>=0&&qn[p]){v+=k===0?e(p,h,s-.5):e(p,s-.5,h);c++;}if(c)v/=c;
    o.rest[l]+=(k>1?s*1.4142:s)*(v-g[l]);g[l]=v;if(v>0&&o.du[l]<1e5)o.du[l]+=v;}}
// how far a free piece would bow and grow from the heat in it: along each line of cells the middle gives the growth, the slope from one face to the other the bend
function warp(b,w,h,flat){const n=w+1,c=new Float32Array(n),s=new Float32Array(n),ss=new Float32Array(n),e=new Float64Array(n),es=new Float64Array(n);for(let i=0;i<b.n;i++)if(b.on[i]){const x=flat?b.tx[i]:b.ty[i],y=flat?b.ty[i]:b.tx[i],v=strainOf(b,i);c[x]++;s[x]+=y;ss[x]+=y*y;e[x]+=v;es[x]+=v*y;}
  let long=0,v=0,z=0,D=0;const l=new Float32Array(n);for(let x=0;x<w;x++){if(c[x]){long+=e[x]/c[x];const m=s[x]/c[x],J=ss[x]-m*s[x];if(J>.5)v+=(es[x]-m*e[x])/J;}z+=v;l[x]=z;}for(let x=0;x<w;x++){const d=l[x]-z*(x+1)/w;if(abs(d)>abs(D))D=d;}return[long,D];}
/* Where is a brittle piece pulled hardest? In squares of 2 by 2 cells: over a stretch as wide as the piece is deep there, everything is held to one straight line, so whatever is colder
   than that line would have it is stretched, by the difference. A face that touches a colder liquid is chilled at once, long before the square behind it is. */
function craze(b){const z=2,w=Math.ceil(b.w/z),h=Math.ceil(b.h/z),n=w*h,c=new Uint8Array(n),e=new Float32Array(n),y=new Float32Array(n);let lo=1e9,hi=-1e9;
  for(let i=0;i<b.n;i++)if(b.on[i]){const t=b.t[i],q=(b.ty[i]/z|0)*w+(b.tx[i]/z|0),v=strainOf(b,i),f=CRAZE[t];c[q]++;e[q]+=v;y[q]+=f&&stretchOf(t,b.k[i])<.012?strength(t,b.k[i],1)*f/(stiffOf(t,b.k[i])*YK):1;}
  const low=new Float32Array(n);let wet=0;for(let z0=0;z0<b.draw.length;z0++){const g=b.draw[z0],i=b.di[z0],X=g%W;if(!b.on[i])continue;let m=1e9;for(const j of [X?g-1:-1,X<W-1?g+1:-1,g-W,g+W])if(j>=0&&j<NC&&T[j]&&!F[j]&&K[j]<m&&K[j]<b.k[i]-20&&stateOf(T[j],K[j],j)===2)m=K[j];if(m>1e8)continue;const v=GROW[b.t[i]]*1e-6*(m-b.k[i])*FACE,q=(b.ty[i]/z|0)*w+(b.tx[i]/z|0);if(v<low[q]){low[q]=v;if(v<wet)wet=v;}}
  for(let q=0;q<n;q++)if(c[q]){e[q]/=c[q];y[q]/=c[q];if(e[q]<lo)lo=e[q];if(e[q]>hi)hi=e[q];}let weak=1;for(let q=0;q<n;q++)if(c[q]&&y[q]<weak)weak=y[q];if(hi-lo-wet<weak)return null;
  const run=(q,d,p,m)=>{let a=0,k=0;while(p-a>0&&c[q-(a+1)*d])a++;while(p+k<m-1&&c[q+(k+1)*d])k++;return[a,k];};let best=1+.3*(b.crz||0),at=null; /* every crack lets go of some of the pull around it, so only a hard shock goes on breaking the pieces */
  for(let q=0;q<n;q++){if(c[q]<3||e[q]+low[q]>=hi-weak*.5)continue;const X=q%w,Y=q/w|0,rx=run(q,1,X,w),ry=run(q,w,Y,h);
    for(const [d,r,deep,axis] of [[w,ry,rx[0]+rx[1]+1,1],[1,rx,ry[0]+ry[1]+1,0]]){/* the pull runs along the axis, and is shared out over the line across it */const f=Math.max(1,Math.ceil(deep/2)),a=Math.min(r[0],f),k=Math.min(r[1],f),m=a+k+1;if(m<2)continue;let s=0,ss=0,v=0,vs=0;for(let u=-a;u<=k;u++){const g=e[q+u*d];s+=u;ss+=u*u;v+=g;vs+=g*u;}const J=ss-s*s/m,sl=m>2&&J>0?(vs-s*v/m)/J:0,line=v/m-sl*s/m,p=(line-e[q]-low[q])/y[q];if(p>best){best=p;at=[axis,X*z+.5,Y*z+.5];}}}
  return at;}
function crackAt(b,[axis,x,y]){const tilt=(R()-.5)*.7,side=new Uint8Array(b.n),rag=[];let z=0,m=0,l=0;for(let i=0;i<256;i++){if(R()<.5)z=Math.max(-1,Math.min(1,z+(R()<.5?1:-1)));rag.push(z);}for(let i=0;i<b.n;i++)if(b.on[i]){m+=axis?b.tx[i]:b.ty[i];l++;}m/=l;
  for(let f=0;f<=1;f+=.2){const at=(axis?x:y)*(1-f)+m*f,mid=axis?y:x;let up=0,down=0;for(let i=0;i<b.n;i++)if(b.on[i]){const p=(axis?b.tx[i]:b.ty[i])-at,q=(axis?b.ty[i]:b.tx[i])-mid;side[i]=p>q*tilt+rag[q&255]?1:0;side[i]?up++:down++;}
    if(up<20||down<20)continue; /* right at a corner it would only chip: then it starts further in */b.crz=(b.crz||0)+1;heard('crack',b.x,b.y,Math.min(3,.4+Math.sqrt(b.live)*.05),0);separate(b,side);return true;}return false;}
// looked at every sixth step. True when the piece is no longer the one it was
function heatMoves(b){if(!b.kr||isGel(b)||isSponge(b))return false;let lo=1e9,hi=-1e9,cr=0,cnt=0;for(let q=0;q<b.draw.length;q++){const g=b.draw[q],i=b.di[q],d=K[g]-b.kr[i];if(d<lo)lo=d;if(d>hi)hi=d;if(CRAZE[b.t[i]])cr++;cnt++;}
  const was=b.hw;if(!was&&hi<12&&lo>-12)return false;if(was&&abs(hi-was[4])+abs(lo-was[5])<6)return false;pull2(b);
  if(cr>cnt*.5){if(b.live>=70){const at=craze(b);if(at)return crackAt(b,at);}return false;}
  if(b.sim||b.live<24)return false;const [a,c]=warp(b,b.w,b.h,true),[d,f]=warp(b,b.h,b.w,false),p=was||[0,0,0,0];if(Math.max(abs(a-p[0]),abs(c-p[1]),abs(d-p[2]),abs(f-p[3]))<.3)return false;b.hw=[a,c,d,f,hi,lo];if(goSoft(b))b.sim.least=70; /* it moves slowly, so it gets the time to come to rest */return false;}
