/* ---------- water pressure ----------
   Liquid is gathered into upright runs, runs that touch into bodies, and runs with open air above them into pools. Every opening is under the weight of the water
   above it and lets water out at the speed that gives it, sqrt(2 g h). What leaves is taken off the highest surface, so walls of water fall flat,
   holes spout further the deeper they are, and connected tanks fill to the same level. */
let qX=new Int32Array(4096),q0=new Int32Array(4096),q1=new Int32Array(4096),qF=new Uint8Array(4096),qS=new Uint8Array(4096),qB=new Int32Array(4096),qP=new Int32Array(4096);
const growRuns=()=>{const g=a=>{const b=new a.constructor(a.length*2);b.set(a);return b;};qX=g(qX);q0=g(q0);q1=g(q1);qF=g(qF);qS=g(qS);qB=g(qB);qP=g(qP);};
const root=(U,a)=>{while(U[a]!==a){U[a]=U[U[a]];a=U[a];}return a;},join=(U,a,b)=>{a=root(U,a);b=root(U,b);if(a!==b)U[a>b?a:b]=a>b?b:a;};
// does the water of this column flow on into the next one as part of one pool? Then the waves move it
const ranInto=(x,d,y0,y1)=>{if(runs)for(let q=x*LM;q<x*LM+LM;q++)if(runs.top[q]>=0&&runs.top[q]<=y1&&runs.bot[q]>=y0&&(d>0?runs.to:runs.from)[q]>=0)return true;return false;};
// a hollow with water, not walls, on both sides is filled by the waves and by what falls in
const banked=(i,d)=>{const x=i%W;for(let k=0;k<W;k++){const p=x+d*k;if(p<0||p>=W)return false;const j=i+d*k,t=T[j];if(t&&(F[j]||PH[t]!==3))return liquid(j);}return false;};
// a bubble with water over it holds the water off with its own pressure: it rises or is closed by the waves, it is not an empty pipe to be filled
const pocket=j=>{for(let n=0,z=j,thick=0;n<90;n++){z-=W*grav;if(z<0||z>=NC)return false;const t=T[z];if(!t||!F[z]&&PH[t]===3){thick=0;continue;}if(!liquid(z))return false;if(++thick>2)return true;}return false;};
function press(){if(rust){tell();RS.press();return;}
  if(!grav)return;const Y=grav>0?y=>y:y=>Hh-1-y,dn=grav>0?W:-W;let n=0;const col=new Int32Array(W+1),open=j=>!T[j]||!F[j]&&PH[T[j]]===3;
  for(let x=0;x<W;x++){col[x]=n;let on=false,was=0;
    for(let y=0;y<Hh;y++){const i=Y(y)*W+x;if(!LQ[(Y(y)>>4)*TW+(x>>4)]){if(on){q1[n++]=y-1;on=false;}const g=Y(y);y+=grav>0?15-(g&15):g&15;continue;}
      const t=T[i],wet=t&&!F[i]&&VY[i]*grav<1.2&&stateOf(t,K[i],i)===2;
      if(on&&(!wet||abs(DN[t]-was)>.25)){q1[n]=y-1;qS[n]=T[i]&&!open(i)?1:0;n++;on=false;}
      if(wet&&!on){if(n+2>=qX.length)growRuns();on=true;was=DN[t];qX[n]=x;q0[n]=y;q1[n]=Hh-1;qS[n]=1;qB[n]=qP[n]=n;const u=y?i-dn:-1;qF[n]=u<0?0:open(u)?1:!F[u]&&stateOf(T[u],K[u],u)===2?2:0;}}
    if(on)n++;}
  col[W]=n;if(!n)return;
  const id=a=>Y(q0[a])*W+qX[a],links=[];
  for(let x=0;x<W-1;x++){let a=col[x],b=col[x+1];const ea=col[x+1],eb=col[x+2>W?W:x+2];while(a<ea&&b<eb){const lo=Math.max(q0[a],q0[b]),hi=Math.min(q1[a],q1[b]);
      if(lo<=hi&&abs(DN[T[id(a)]]-DN[T[id(b)]])<.25){join(qB,a,b);if(qF[a]===1&&qF[b]===1)join(qP,a,b);else links.push(a,b,hi-lo+1);}
      if(q1[a]<q1[b])a++;else b++;}}
  // bodies: their open runs, how much of them rests on something, and their pools
  const B2=new Map();for(let a=0;a<n;a++){const r=root(qB,a);let q=B2.get(r);if(!q)B2.set(r,q={top:1e9,free:[],rest:0,n:0,pools:null,at:0,lv:-1,awake:false});q.n++;q.rest+=qS[a];if(qF[a]){q.free.push(a);if(q0[a]<q.top)q.top=q0[a];}if(!q.awake&&(RUN[CT[CI[id(a)]]]===1||RUN[CT[CI[Y(q1[a])*W+qX[a]]]]===1))q.awake=true;}
  // one cell off the highest water of a body, if that is above the given row
  const take=(q,below)=>{const f=q.free;if(!f.length)return -1;if(q.lv<0){q.lv=q.top;q.at=R()*f.length|0;q.left=f.length;}
    while(q.lv<below-1){while(q.left-->0){const a=f[q.at=(q.at+1)%f.length];if(q0[a]<=q.lv&&q0[a]<q1[a]){const i=id(a);if(!F[i]&&T[i]&&stateOf(T[i],K[i],i)===2&&q0[a]<below-1){q0[a]++;return i;}}}q.lv++;q.left=f.length;}return -1;};
  // for a bare face the water comes from just behind it
  const near=(a,d,below)=>{let best=-1,y=q0[a],x=qX[a],p=root(qP,a);const reach=6+(R()*22|0);for(let k=0;k<reach;k++){const c=x-d*k;if(c<0||c>=W)break;let hit=false;for(let b=col[c];b<col[c+1];b++)if(qF[b]===1&&root(qP,b)===p){hit=true;if(q0[b]<q1[b]&&(best<0||q0[b]<=y)){best=b;y=q0[b];}}if(!hit)break;}
    if(best<0||y>=below-1)return -1;const i=id(best);if(F[i]||!T[i]||stateOf(T[i],K[i],i)!==2)return -1;q0[best]++;return i;};
  const send=(i,j,vx,vy)=>{swap(i,j);WET[i]=WET[j]=0;VX[j]=vx;VY[j]=vy;S[j]=stamp;};
  for(let a=0;a<n;a++){const q=B2.get(root(qB,a));if(!q.awake)continue;const x=qX[a],y0=q0[a],y1=q1[a],vis=runny(T[id(a)],K[id(a)]),bare=qF[a]===1;if(y1-y0<2&&bare&&qS[a])continue;const firm=q.rest>q.n*.5;
    if(qS[a])for(const d of dir>0?[1,-1]:[-1,1]){const e=x+d;if(e<0||e>=W||bare&&ranInto(x,d,y0,y1))continue;
      for(let y=y1;y>=y0+(bare?2:0);y--){const j=Y(y)*W+e;if(!open(j))continue;const h=bare?y-y0:y-q.top;if(h<2||!bare&&!firm||pocket(j))continue;
        const v=Math.min(6,Math.sqrt(2*G*h))*vis;let c=(bare?.33:.62)*v+R()|0;if(!c)continue;
        for(let k=0;k<c;k++){const p=e+d*k,z=Y(y)*W+p;if(p<0||p>=W||!open(z))break;const s=bare?near(a,d,y):take(q,y);if(s<0)break;send(s,z,d*v*(.75+R()*.3),grav*R()*.3);}}}
    else if(firm&&y1<Hh-1){const h=y1-q.top;if(h<4)continue;const v=Math.min(6,Math.sqrt(2*G*h))*vis;let c=.62*v+R()|0;for(let k=1;k<=c&&y1+k<Hh;k++){const z=Y(y1+k)*W+x;if(!open(z))break;const s=bare?near(a,R()<.5?1:-1,y1):take(q,y1);if(s<0)break;send(s,z,(R()-.5)*.3,grav*v);}}
  }
  // walls feel the weight of the water too: density times depth, the more the thinner the wall. Water or earth on the far side pushes back
  for(let a=0;a<n;a++){const q=B2.get(root(qB,a));if(!q.awake||q1[a]-q0[a]<3)continue;const x=qX[a],y0=q0[a],y1=q1[a],den=DN[T[id(a)]],top=q.rest>q.n*.5?q.top:y0;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1]])for(let y=dy?y1:y0;y<=y1;y++){let p=x+dx,r=y+dy;if(p<0||p>=W||r>=Hh)break;let j=Y(r)*W+p;if(!F[j])continue;const h=y-top;if(h*den<40)continue;
      let k=0,weak=0,held=false;for(;;){const t=T[j];if(FIX[t]||HARD[t]){held=true;break;}weak+=STR[t][1];k++;p+=dx;r+=dy;if(k>16||p<0||p>=W||r>=Hh){held=true;break;}j=Y(r)*W+p;if(!F[j])break;}
      if(held||h*den*12<weak)continue;let far=0;if(!open(j)){if(stateOf(T[j],K[j],j)===1||dy)continue;for(let b=col[p];b<col[p+1];b++)if(q0[b]<=y&&q1[b]>=y)far=(y-Math.max(0,B2.get(root(qB,b)).top))*DN[T[j]];}
      const load=(h*den-far)*12/weak;if(load<1||R()>.03*load)continue;const v=Math.min(4,Math.sqrt(2*G*h));p=x+dx;r=y+dy;{const t=T[Y(r)*W+p];heard(t===I.GLASS?'shatter':'snap',p,Y(r),2,t===I.GLASS?0:t);}
      for(;k>0;k--){const c=Y(r)*W+p;F[c]=0;wake(c);VX[c]=dx*v*(.5+R()*.5)+(R()-.5);VY[c]=grav*(dy*v*.5+R()*.5);p+=dx;r+=dy;}}}
  // a pool that stands lower than another part of the same water rises, as fast as the narrowest way in allows
  if(links.length){const pools=new Map();for(let a=0;a<n;a++)if(qF[a]===1){const p=root(qP,a);let o=pools.get(p);if(!o)pools.set(p,o={b:root(qB,a),runs:[],sum:0,mouth:0});o.runs.push(a);o.sum+=q0[a];}
    for(let z=0;z<links.length;z+=3)for(const [a,b] of [[links[z],links[z+1]],[links[z+1],links[z]]])if(qF[a]===1&&qF[b]!==1){const o=pools.get(root(qP,a));o.mouth+=links[z+2];}
    const by=new Map();for(const o of pools.values()){o.top=o.sum/o.runs.length;if(o.mouth){const l=by.get(o.b);if(l)l.push(o);else by.set(o.b,[o]);}}
    for(const [r,l] of by){const q=B2.get(r);if(l.length<2||!q.awake||q.rest<q.n*.4)continue;let hi=l[0];for(const o of l)if(o.runs.length>1&&o.top<hi.top)hi=o;
      for(const o of l){if(o===hi)continue;const h=o.top-hi.top;if(h<1.6)continue;const sides=(r,d)=>[2,2+(h*.25|0),2+(h*.5|0)].some(q=>{const z=id(r)-q*dn;return z>=0&&z<NC&&banked(z,d);});if(h>2.5&&sides(o.runs[0],-1)&&sides(o.runs[o.runs.length-1],1))continue;const vis=runny(T[id(o.runs[0])],K[id(o.runs[0])]),v=Math.min(6,Math.sqrt(2*G*h))*vis;let c=Math.min(160,.6*v*Math.min(o.mouth,hi.mouth),h*Math.min(o.runs.length,hi.runs.length)*.25)+R()|0;
        const pick=hi.runs;for(let k=0;k<c;k++){let s=-1;for(let z=0;z<4;z++){const b=pick[R()*pick.length|0];if(q0[b]<q1[b]&&(s<0||q0[b]<q0[s]))s=b;}let g=-1;for(let z=0;z<4;z++){const b=o.runs[R()*o.runs.length|0];if(q0[b]>0&&(g<0||q0[b]>q0[g]))g=b;}
          if(s<0||g<0||q0[g]-q0[s]<2)continue;const i=id(s),j=Y(q0[g]-1)*W+qX[g];if(!open(j)||F[i]||!T[i]||stateOf(T[i],K[i],i)!==2)continue;q0[s]++;q0[g]--;send(i,j,0,0);}}}}
}
