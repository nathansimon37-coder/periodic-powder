/* ---------- maps: whole places that fill the world. Everything is built from ordinary grains, so it burns, bends, floods and falls like anything else ---------- */
const mason=(x0,y0,x1,y1,k,f=0,o={})=>{const t=k?I[k]:0;x0=Math.max(0,Math.round(x0));y0=Math.max(0,Math.round(y0));x1=Math.min(W,Math.round(x1));y1=Math.min(Hh,Math.round(y1));for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*W+x;put(i,t,o.K||airK());if(!t)continue;F[i]=M[t].fix?1:f;if(o.L)L[i]=o.L;}};
const stretch=(x0,y0,x1,y1,wide,k,f)=>{const n=Math.max(abs(x1-x0),abs(y1-y0))*2|0;for(let q=0;q<=n;q++){const x=x0+(x1-x0)*q/n,y=y0+(y1-y0)*q/n;mason(x,y,x+wide,y+wide,k,f);}};
// one building: steel columns, reinforced floors, glass outside. The base stands on the ground, nothing is nailed down
function tower2(x,g,w,floors,o={}){const h=o.h||12,top=g-floors*h;for(let q=0;q<floors;q++){const y=g-(q+1)*h;mason(x+1,y,x+w-1,y+2,'CONC',2);mason(x+2,y+1,x+w-2,y+2,'STEEL',2);
    for(const c of w>34?[x+1,x+(w>>1)-1,x+w-3]:[x+1,x+w-3])mason(c,y+2,c+2,y+h,'STEEL',2);mason(x,y+3,x+1,y+h-1,'GLASS',2);mason(x+w-1,y+3,x+w,y+h-1,'GLASS',2);mason(x,y+h-1,x+1,y+h,'CONC',2);mason(x+w-1,y+h-1,x+w,y+h,'CONC',2);mason(x,y,x+1,y+3,'CONC',2);mason(x+w-1,y,x+w,y+3,'CONC',2);}
  mason(x,top-2,x+w,top,'CONC',2);if(o.spire){const m=x+(w>>1);mason(m-5,top-8,m+5,top-2,'STEEL',2);mason(m-2,top-18,m+2,top-8,'STEEL',2);mason(m-1,top-o.spire,m+1,top-18,'STEEL',2);}if(o.tank){mason(x+4,top-10,x+14,top-2,'WOOD',2);mason(x+6,top-9,x+12,top-4,'H2O');}}
function house2(x,g){mason(x,g-15,x+2,g,'WOOD',2);mason(x+24,g-15,x+26,g,'WOOD',2);mason(x+2,g-15,x+24,g-13,'WOOD',2);for(let q=0;q<9;q++)mason(x+12-q*1.6,g-24+q,x+14+q*1.6,g-23+q,'WOOD',2);for(const a of [x,x+24])mason(a,g-10,a+2,g,'WOOD',2,{L:77});}
function tree2(x,g,h){mason(x,g-h,x+2,g,'WOOD',1);for(let y=-6;y<=6;y++)for(let a=-7;a<=7;a++)if(a*a*.8+y*y<36&&R()<.93)mason(x+1+a,g-h+y,x+2+a,g-h+y+1,'PLANT',1);}
function car2(x,g){mason(x,g-4,x+13,g-1,'STEEL',2);mason(x+3,g-7,x+10,g-4,'GLASS',2);mason(x+3,g-7,x+10,g-6,'STEEL',2);mason(x+2,g-1,x+4,g,'STEEL',2);mason(x+9,g-1,x+11,g,'STEEL',2);}
const MAPS={
 'Metropolis':()=>{const g=Math.round(Hh*.8),u=W/890,lake=[Math.round(W*.36),Math.round(W*.62)],deep=Math.round(Hh*.13);
   mason(0,g,W,Hh,'STONE',1);mason(0,g,W,g+3,'CONC',1);
   // the lake: sand on the bottom, a shore of soil, water up to just under the street
   mason(lake[0],g,lake[1],g+deep,0);for(let x=lake[0];x<lake[1];x++){const e=Math.min(x-lake[0],lake[1]-x),y=g+Math.min(deep,e*.8)|0;mason(x,y,x+1,g+deep,'STONE',1);mason(x,y-2,x+1,y,'SAND');mason(x,g+4,x+1,y-2,'H2O');}
   // a suspension bridge: concrete piers in the lake, steel deck, towers and cables in one piece
   {const [a,b]=lake,w=b-a,p1=a+w*.22|0,p2=a+w*.78|0,y=g-6,hi=Math.round(Math.min(58,w*.24));for(const p of [p1,p2])mason(p-4,y+4,p+5,g+deep,'CONC',1);mason(a-14,y+4,a+2,g,'CONC',1);mason(b-2,y+4,b+14,g,'CONC',1);mason(a-12,y-2,b+12,y+4,'STEEL',2);
    for(const p of [p1,p2]){mason(p-2,y-hi,p+3,y,'STEEL',2);const s=p===p1?-1:1;stretch(p,y-hi+1,p+s*(w*.22),y-2,2,'STEEL',2);}
    const mid=(p1+p2)/2,half=(p2-p1)/2;for(let x=p1;x<=p2;x++){const v=(x-mid)/half,yy=y-7-(hi-8)*v*v;mason(x,yy,x+1,yy+2+abs(v)*(hi/half)*2,'STEEL',2);if((x-p1)%9===4)mason(x,yy,x+1,y,'STEEL',2);}
    for(const [p,s] of [[p1,-1],[p2,1]])for(let d=8;d<w*.22-4;d+=9){const yy=y-hi+hi*d/(w*.22);mason(p+s*d,yy,p+s*d+1,y,'STEEL',2);}car2(mid-26,y-2);car2(mid+16,y-2);}
   // left bank: downtown
   {let x=10;const list=[[34,7],[28,11,{tank:1}],[40,16,{spire:44}],[26,9],[36,13],[30,6,{tank:1}],[24,10]];for(const [w,f,o] of list){if(x+w>lake[0]-16)break;tower2(x,g,w,Math.max(3,Math.round(f*Math.min(1,Hh/450))),o);x+=w+Math.round(7+5*u);}}
   // right bank: a park, then blocks and small houses, with a river and a concrete road bridge between them
   {let x=lake[1]+18;mason(x-4,g-3,x+48*u,g,'SOIL',1);for(let q=0;q<2;q++)tree2(x+8+q*22*u,g-3,16+q*3%7);x+=Math.round(54*u);const r=[Math.round(W*.79),Math.round(W*.79+44)],far=[[28,8],[24,5],[30,11]];for(const [w,f] of far){if(x+w>r[0]-6)break;tower2(x,g,w,Math.max(3,Math.round(f*Math.min(1,Hh/450))));x+=w+10;}
    mason(r[0],g,r[1],g+22,0);mason(r[0],g+20,r[1],g+22,'SAND');mason(r[0],g+6,r[1],g+20,'H2O');mason(r[0]-10,g-5,r[1]+10,g,'CONC',2);mason(r[0]-8,g-2,r[1]+8,g-1,'STEEL',2);mason((r[0]+r[1])/2-3,g,(r[0]+r[1])/2+3,g+22,'CONC',1);
    x=r[1]+18;while(x+28<W-4){house2(x,g);x+=28+Math.round(9*u);}}
   // under the street: a railway tunnel with a train, and the tank of a filling station
   {const a=8,b=lake[0]-20,y=g+18;mason(a,y,b,y+22,'CONC',1);mason(a+3,y+3,b-3,y+19,0);let x=a+10;for(let q=0;q<3&&x+44<b-6;q++){mason(x,y+7,x+42,y+9,'STEEL',2);mason(x,y+9,x+2,y+17,'STEEL',2);mason(x+40,y+9,x+42,y+17,'STEEL',2);mason(x,y+17,x+42,y+19,'STEEL',2);mason(x,y+10,x+1,y+14,'GLASS',2);x+=46;}}
   {const x=lake[1]+20,y=g+12;mason(x,y,x+50,y+20,'STEEL',1);mason(x+2,y+2,x+48,y+18,'OIL');}
   moveIn(22,6,g-9,W-6,g);moveIn(26,10,Math.max(20,g-190),lake[0]-10,g-14);moveIn(12,lake[1]+20,Math.max(20,g-130),W*.79,g-14);moveIn(5,12,g+24,lake[0]-30,g+38);
   for(let q=0,n=0;q<300&&n<5;q++){const x=8+R()*(W-16)|0;if(roomAt(x,g,6)&&floorAt(x,g)&&!wetAt(x,g)){addBeast('dog',x,g);n++;}}for(let q=0,n=0;q<200&&n<14;q++){const x=20+R()*(W-40)|0,y=g-60-R()*50|0;if(roomAt(x,y,4)){const b=addBeast('bird',x,y);if(b){b.st='fly';b.t=300+R()*900|0;}n++;}}
   for(let q=0,n=0;q<900&&n<14;q++){const x=lake[0]+R()*(lake[1]-lake[0])|0,y=g+4+R()*40|0;if(swims(x,y)){addBeast('fish',x,y);n++;}}},
 'Nuclear bunker':()=>{const g=Math.round(Hh*.36),cx=W>>1,w=Math.round(Math.min(150,W*.3)),y0=g+Math.round(Hh*.25),y1=Math.min(Hh-26,y0+Math.round(Hh*.32)),a=cx-w,b=cx+w;
   mason(0,g,W,Hh,'STONE',1);mason(0,g,W,g+12,'SOIL',1);for(let x=0;x<W;x++){const h=14*Math.exp(-(((x-cx)/(w*.8))**2))|0;mason(x,g-h,x+1,g,'SOIL',1);}for(let q=0;q<Math.round(W/70);q++){const x=20+R()*(W-40);if(abs(x-cx)>w+20)tree2(x|0,g,15+(R()*7|0));}
   // a burster slab over it, so that a bomb goes off up there and not against the roof
   {const y=g+Math.round((y0-20-g)*.38);mason(a-36,y,b-34,y+16,'CONC',1);for(const d of [3,11])mason(a-34,y+d,b-36,y+d+2,'STEEL',1);}
   // the shell: thick concrete with steel bars in it, and a steel lining
   const T0=20;mason(a-T0,y0-T0,b+T0,y1+T0,'CONC',1);for(const d of [4,9]){mason(a-T0+d,y0-T0+d,b+T0-d,y0-T0+d+2,'STEEL',1);mason(a-T0+d,y1+T0-d-2,b+T0-d,y1+T0-d,'STEEL',1);mason(a-T0+d,y0-T0+d,a-T0+d+2,y1+T0-d,'STEEL',1);mason(b+T0-d-2,y0-T0+d,b+T0-d,y1+T0-d,'STEEL',1);}
   mason(a-2,y0-2,b+2,y1+2,'STEEL',1);mason(a,y0,b,y1,0);const mid=(y0+y1)>>1,X=v=>a+(b-a)*v;
   mason(a,mid,b,mid+4,'CONC',1);for(const v of [.3,.62])mason(X(v)-2,y0,X(v)+2,y1,'CONC',1);for(const [v,y] of [[.3,mid],[.62,mid],[.3,y1],[.62,y1]])mason(X(v)-2,y-14,X(v)+2,y,0);mason(X(.53),mid,X(.53)+14,mid+4,0);
   // way in: a shaft with a lead and steel door at the top and another at the bottom
   const sx=b-24;mason(sx-6,g-6,sx+20,y0,'CONC',1);mason(sx,g-6,sx+14,y0,0);mason(sx,g-3,sx+14,g+3,'STEEL',1);mason(sx,g+3,sx+14,g+6,'Pb',1);mason(sx,y0-10,sx+14,y0-2,'STEEL',1);
   // what is inside: gold, warheads, a reactor in water, stores, beds
   for(let q=0;q<5;q++)mason(X(.04)+q*9,y1-5,X(.04)+q*9+7,y1,'Au',2);for(let q=0;q<4;q++)mason(X(.04)+4+q*9,y1-10,X(.04)+11+q*9,y1-5,'Au',2);
   {const x=X(.38);mason(x,y1-26,x+34,y1,'STEEL',1);mason(x+2,y1-26,x+32,y1-2,'H2O');for(let q=0;q<3;q++){mason(x+6+q*9,y1-20,x+8+q*9,y1-4,'U',1);if(q<2)mason(x+10+q*9,y1-24,x+13+q*9,y1-4,'Hf',1);}}
   for(let q=0;q<3;q++){const x=X(.7)+q*14;mason(x,y1-20,x+7,y1,'STEEL',2);mason(x+2,y1-17,x+5,y1-12,'Pu',2);mason(x+1,y1-12,x+6,y1-3,'TNT',2);}
   for(let q=0;q<3;q++){mason(X(.05)+q*22,mid-5,X(.05)+q*22+15,mid-3,'WOOD',2);mason(X(.05)+q*22,mid-3,X(.05)+q*22+2,mid,'WOOD',2);mason(X(.05)+q*22+13,mid-3,X(.05)+q*22+15,mid,'WOOD',2);}
   for(let q=0;q<4;q++)mason(X(.32)+q*10,mid-9,X(.32)+q*10+9,mid,'WOOD',2);for(let q=0;q<3;q++)mason(X(.68)+q*12,mid-12,X(.68)+q*12+9,mid,'GLASS',1),mason(X(.68)+q*12+1,mid-11,X(.68)+q*12+8,mid-1,'H2O');
   for(const [x,y0a,y1a] of [[X(.53)+5,mid-6,y1],[sx+5,y0-2,mid]])for(let y=Math.round(y0a);y<y1a;y++)if((y-Math.round(y0a))%3===0)mason(x,y,x+4,y+1,'WOOD',1,{L:78});else{mason(x,y,x+1,y+1,'WOOD',1,{L:78});mason(x+3,y,x+4,y+1,'WOOD',1,{L:78});}
   moveIn(16,a+4,y0,b-4,y1);moveIn(8,20,g-14,W-20,g);}
};
const loadMap=n=>{snap();wipe();setStage(true);MAPS[n]();setView(1,0,0);say(cells<400000?n+'. It has more room in the large world':n);};
