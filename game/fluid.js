/* Moving water is worked out in rust/fluid.rs, where it is explained. Here are only the reins. WET marks the grains that belong to a body of liquid; whatever gives such a grain
   a push just changes its VX and VY, and the flow takes it over in the next step. */
let WE,WK,WU,WV,WPR,wfN=1,wfMark=0,wfNew=true,wfVm=0,wfHow=0,wfMs=0;
const bgOn=[];let PKT,PKS,PKP,BGX,BGY,BGU,BGV,BGO,OPM,opN=0;
const wfAlloc=()=>{const n=NC+W+2;WU=spot('WU',Float32Array,n);WV=spot('WV',Float32Array,n);WE=spot('WE',Float32Array,n);WPR=spot('WPR',Float32Array,n);WK=spot('WK',Int32Array,n);spot('WM1',Int32Array,n);PKT=spot('PKT',Int32Array,n);PKS=spot('PKS',Int32Array,n);PKP=spot('PKP',Float64Array,65536);BGX=spot('BGX',Float32Array,65536);BGY=spot('BGY',Float32Array,65536);BGU=spot('BGU',Float32Array,65536);BGV=spot('BGV',Float32Array,65536);BGO=spot('BGO',Float32Array,65536);OPM=new Int32Array(NC);opN=0;wfNew=true;wfN=1;wfMark=0;};
function fluid(){if(wfNew){WET.fill(0);WE.fill(0);WU.fill(0);WV.fill(0);WPR.fill(0);spot('PKS',Int32Array,NC);NUM[119]=0;wfNew=false;}
  let stir=QA!==0;for(let t=0;t<NT&&!stir;t++)if(LQ[t]&&RUN[t]===1)stir=true;if(!stir)return;
  for(const id of bgOn)BGU[id]=BGV[id]=BGO[id]=0;bgOn.length=0;for(const b of bod.values()){const q=Math.min(1,(Math.hypot(b.vx,b.vy)-.9)/.5);if(q<=0)continue;BGU[b.id]=b.vx*q;BGV[b.id]=b.vy*q;BGO[b.id]=b.om*q;BGX[b.id]=b.x;BGY[b.id]=b.y;bgOn.push(b.id);} // fast pieces push. A slow one is followed by the liquid at once, see redraw
  wfN++;tell();NUM[110]=QA;NUM[111]=wfN;NUM[112]=wfMark;const t0=performance.now();together(RS.fluid);wfMs+=performance.now()-t0;wfMark=NUM[112];wfVm=NUM[113];wfHow+=NUM[114];}
// more water than there is room for: it is pressed out by the flow
function wfAdd(j,v,m=3){if(WK[j]<wfN-1)WE[j]=0;WK[j]=wfN;WE[j]=Math.max(-m,Math.min(m,WE[j]+v));}

// the free surface nearest to the front of a fast piece: that is where the liquid in its way comes out. Not in the track behind it, the hole there stays open until the flow closes it
function outlets(b,from,k){opN++;const out=[],q=[],sp=Math.hypot(b.vx,b.vy)||1,u=b.vx/sp,v=b.vy/sp,half=Math.min(b.rad,(abs(v)*b.w+abs(u)*b.h)/2+1);for(const j of from)if(OPM[j]!==opN){OPM[j]=opN;q.push(j);}
  for(let z=0;z<q.length&&z<50000&&out.length<k;z++){const c=q[z],x=c%W,o=R()*4|0;for(let e=0;e<4;e++){const d=e+o&3,X=x+DX[d],j=c+DX[d]+DY[d]*W;if(X<0||X>=W||j<0||j>=NC||OPM[j]===opN)continue;OPM[j]=opN;if(liquid(j)){q.push(j);continue;}if(T[j])continue;const rx=X-b.x,ry=(j/W|0)-b.y;if(rx*u+ry*v<0&&abs(ry*u-rx*v)<half)continue;out.push([j,c]);}}
  return out;}
