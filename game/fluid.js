/* Moving water is worked out in rust/fluid.rs, where it is explained. Here are only the reins. WET marks the grains that belong to a body of liquid; whatever gives such a grain
   a push just changes its VX and VY, and the flow takes it over in the next step. */
let WE,WK,WU,WV,WPR,wfN=1,wfMark=0,wfNew=true,wfVm=0,wfHow=0,wfMs=0;
const wfAlloc=()=>{const n=NC+W+2;WU=spot('WU',Float32Array,n);WV=spot('WV',Float32Array,n);WE=spot('WE',Float32Array,n);WPR=spot('WPR',Float32Array,n);WK=spot('WK',Int32Array,n);spot('WM1',Int32Array,n);wfNew=true;wfN=1;wfMark=0;};
function fluid(){if(wfNew){WET.fill(0);WE.fill(0);WU.fill(0);WV.fill(0);WPR.fill(0);wfNew=false;}
  let stir=QA!==0;for(let t=0;t<NT&&!stir;t++)if(LQ[t]&&RUN[t]===1)stir=true;if(!stir)return;
  wfN++;tell();NUM[110]=QA;NUM[111]=wfN;NUM[112]=wfMark;const t0=performance.now();RS.fluid();wfMs+=performance.now()-t0;wfMark=NUM[112];wfVm=NUM[113];wfHow+=NUM[114];}
// more water than there is room for: it is pressed out by the flow
function wfAdd(j,v){if(WK[j]<wfN-1)WE[j]=0;WK[j]=wfN;WE[j]=Math.max(-3,Math.min(3,WE[j]+v));}
