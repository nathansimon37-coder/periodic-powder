/* ---------- liquids that change when they are stirred: cornstarch, ketchup, wet concrete ---------- */
// see NEWT. The shear is worked out from how differently neighbouring grains move
function stirring(){if(tick%16===0){newtOn=false;for(let i=0;i<NC;i++)if(NEWT[T[i]]){newtOn=true;break;}}if(newtOn){tell();RS.stirred();}}
rx('STAR','H2O',{p:.12,when:(i,j)=>!F[i]&&stateOf(WATER,K[j],j)===2&&K[i]<360,fn:(i,j)=>{const k=(K[i]+K[j])/2;newtOn=true;put(i,I.OOBL,k);STIR[i]=0;if(R()<.5){put(j,I.OOBL,k);STIR[j]=0;}else put(j,0,k);}});
// water soaks on through what is wet already to the dry powder further in
rx('STAR','OOBL',{p:.25,fn:(i,j)=>{if(F[i]||K[i]>360)return;for(let q=0;q<20;q++){const n=nb(j%W,j/W|0);if(n<0)continue;if(T[n]===WATER&&stateOf(WATER,K[n],n)===2){const k=(K[i]+K[n])/2;put(i,I.OOBL,k);STIR[i]=0;if(R()<.5){put(n,I.OOBL,k);STIR[n]=0;}else put(n,0,k);return;}if(T[n]===I.OOBL)j=n;}}});
// too hot: the water boils off
spec('OOBL',(i,x,y)=>{if(!newtOn)newtOn=true;if(K[i]>374&&R()<.02){const n=emptyNb(x,y);if(n>=0){put(n,WATER,Math.max(K[i],378));}const k=K[i]-40;put(i,I.STAR,k);return true;}});
spec('KETC',()=>{newtOn=true;});
// what comes in fast finds the jammed grains in its way, the same as loose ground. For anything slow they are a liquid
// how much a thick liquid holds back a piece that moves through it: the liquid next to it is dragged along, more of it the thicker it is
function syrup(b){const e=b.edge,m=e.length/3,st=Math.max(1,m/16|0),c=Math.cos(b.th),s=Math.sin(b.th);let v=0,n=0;for(let q=0;q<m;q+=st){const i=e[q*3],u=b.lx[i]-b.cx,w=b.ly[i]-b.cy,ox=e[q*3+1],oy=e[q*3+2],x=Math.round(b.x+c*u-s*w+(c*ox-s*oy)*1.5),y=Math.round(b.y+s*u+c*w+(s*ox+c*oy)*1.5);n++;if(x<0||y<0||x>=W||y>=Hh)continue;const j=y*W+x,t=T[j];if(!t||F[j]||stateOf(t,K[j],j)!==2)continue;const r=Math.max(.05,runs(j,t,K[j]));v+=Math.min(24,.9*(1/(r*r*r)-1));}
  return n?v/n:0;}
let jam=false;const jams=j=>jam&&NEWT[T[j]]===1&&!F[j];
