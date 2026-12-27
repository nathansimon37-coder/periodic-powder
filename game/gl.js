/* ---------- looks: optional graphics-card shaders drawn over the same grid ---------- */
const LOOKS=['Standard','Smooth','3D lit','Bloom','Trails','Neon outlines','Old TV','Night vision'];
let look=0,glx=null,glTried=false;const holeList=[];
const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D tex,glow,mask,prev;uniform vec2 grid;uniform float time;uniform int mode,pass,nh;uniform vec4 holes[8];uniform vec4 cam;uniform sampler2D gas;uniform float gasOn;
vec3 G(vec3 c,vec2 p){vec4 g=texture2D(gas,p/(ceil(grid*.5)*2.));return mix(c,g.rgb,g.a*gasOn);}
vec3 at(vec2 p){return texture2D(tex,(floor(p)+.5)/grid).rgb;}
float mk(vec2 p){return texture2D(mask,(floor(p)+.5)/grid).r;}
float ms(vec2 p){vec2 f=p-.5,i=floor(f);f-=i;return mix(mix(mk(i+.5),mk(i+vec2(1.5,.5)),f.x),mix(mk(i+vec2(.5,1.5)),mk(i+1.5),f.x),f.y);}
vec3 gl(vec2 p){return texture2D(glow,p/(ceil(grid*.25)*4.)).rgb;}
vec3 soft(vec2 p,out float m){vec3 c=vec3(0.),e=vec3(0.);float w=0.,ew=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 q=floor(p)+.5+vec2(float(x),float(y));vec2 d=p-q;float g=exp(-dot(d,d)*1.1),k=mk(q);c+=at(q)*g*k;w+=g*k;e+=at(q)*g*(1.-k);ew+=g*(1.-k);}m=w/(w+ew);c/=max(w,.001);e/=max(ew,.001);float dot0=mk(p)*(1.-smoothstep(.32,.5,length(p-floor(p)-.5)));vec3 o=mix(ew>.001?e:c,c,smoothstep(.38,.55,m));return mix(o,at(p),dot0*(1.-smoothstep(.3,.5,m)));}
void main(){vec2 p=cam.xy+v*cam.zw;float ring=0.,dark=0.;
 if(pass==0)for(int i=0;i<8;i++){if(i>=nh)break;vec2 d=p-holes[i].xy;float r=length(d),h=holes[i].z;ring+=exp(-abs(r-h*1.12)*6./(1.+h*.35))*1.3+.25*exp(-abs(r-h*1.5)*2./h);if(r<h)dark=1.;else p-=d*h*h*1.3/(r*r);}
 vec3 c;float m=0.;
 if(mode==1){c=G(soft(p,m),p)+gl(p);}
 else if(mode==2){c=soft(p,m);float a=1.1;vec2 n=vec2(ms(p+vec2(a,0.))-ms(p-vec2(a,0.)),ms(p+vec2(0.,a))-ms(p-vec2(0.,a)));float li=dot(n,vec2(.62,.78));float in0=smoothstep(.3,.5,m);c*=1.+li*.9*in0;c+=pow(max(li,0.),3.)*.5*in0;float sh=0.;for(int k=1;k<8;k++)sh+=ms(p-vec2(.62,.78)*float(k)*1.3)*(1.-float(k)/8.);c*=1.-(1.-in0)*min(.62,sh*.2);c=G(c,p)+gl(p);}
 else if(mode==3){c=G(at(p),p);vec3 b=vec3(0.);for(int k=0;k<28;k++){float f=float(k),r=sqrt(f+.5)*1.9,t=f*2.4;b+=gl(p+r*2.*vec2(cos(t),sin(t)))*exp(-r*.16);}c=c*1.05+b*.26+gl(p)*1.4;c=mix(c,1.-exp(-c*1.3),.6);}
 else if(mode==4){vec3 q=texture2D(prev,vec2(v.x,1.-v.y)).rgb;c=G(at(p),p)+gl(p);if(pass==1){float k=mk(p);vec3 s=k>.05?c:gl(p);gl_FragColor=vec4(max(s,q*.93-.004),1.);return;}c=max(c,q*.8);}
 else if(mode==5){float x=ms(p+vec2(.8,0.))-ms(p-vec2(.8,0.)),y=ms(p+vec2(0.,.8))-ms(p-vec2(0.,.8));float e=min(1.,length(vec2(x,y))*1.5);vec3 s=soft(p,m);if(m<.45&&mk(p)>.1)s=at(p);float l=max(max(s.r,s.g),max(s.b,.2));c=G(s*.16+s/l*e*1.1,p)+gl(p);}
 else if(mode==6){float o=.35;c=vec3(at(p-vec2(o,0.)).r,at(p).g,at(p+vec2(o,0.)).b);c=G(c,p)+gl(p);c*=.8+.32*sin(p.y*6.2832-1.57);vec2 u=v-.5;c*=1.25-dot(u,u)*1.5;c*=.97+.03*sin(time*7.+v.y*9.);float g=mod(gl_FragCoord.x,3.);c*=g<1.?vec3(1.15,.92,.92):g<2.?vec3(.92,1.15,.92):vec3(.92,.92,1.15);}
 else if(mode==7){c=G(at(p),p)+gl(p)*1.6;float l=dot(c,vec3(.4,.45,.25));float n=fract(sin(dot(floor(gl_FragCoord.xy*.5)+floor(time*20.),vec2(12.99,78.23)))*43758.5);l=pow(l,.75)*1.15+n*.09-.03;vec2 u=v-.5;l*=1.15-dot(u,u)*1.6;c=vec3(.18,1.,.32)*l+max(l-.8,0.);}
 else c=G(at(p),p)+gl(p);
 c=mix(c,vec3(0.),dark)+ring*vec3(1.,.72,.42)*(1.-dark);gl_FragColor=vec4(c,1.);}`;
function initGL(){glTried=true;try{const c=document.createElement('canvas'),g=c.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!g)return;
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o;};
  const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  const mk=f=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const [a,b] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,f],[g.TEXTURE_MAG_FILTER,f]])g.texParameteri(g.TEXTURE_2D,a,b);return t;};
  const U={};for(const n of ['tex','glow','mask','prev','grid','time','mode','pass','nh','holes','cam','gas','gasOn'])U[n]=g.getUniformLocation(p,n);
  glx={c,g,U,t:[mk(g.NEAREST),mk(g.LINEAR),mk(g.NEAREST),null,mk(g.LINEAR)],pp:[mk(g.LINEAR),mk(g.LINEAR)],fb:[g.createFramebuffer(),g.createFramebuffer()],w:0,h:0,flip:0,mask:null};
  ['tex','glow','mask','prev','gas'].forEach((n,i)=>g.uniform1i(U[n],i));
  c.addEventListener('webglcontextlost',()=>{glx=null;glTried=false;});}catch(e){glx=null;console.warn('Looks unavailable',e.message);}}
function renderGL(gasOn){ // returns a canvas holding the finished picture, or null when the plain renderer should be used
  if(!glx&&!glTried)initGL();if(!glx)return null;const {c,g,U,t,pp,fb}=glx,s=Math.min(1,1500/Math.max(cv.width,cv.height)),w=Math.round(cv.width*s),h=Math.round(cv.height*s);
  if(glx.w!==w||glx.h!==h){c.width=glx.w=w;c.height=glx.h=h;for(let q=0;q<2;q++){g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,pp[q]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);g.bindFramebuffer(g.FRAMEBUFFER,fb[q]);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,pp[q],0);}}
  const m=mask;
  g.pixelStorei(g.UNPACK_ALIGNMENT,1);const up=(n,W1,H1,f,d)=>{g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t[n]);g.texImage2D(g.TEXTURE_2D,0,f,W1,H1,0,f,g.UNSIGNED_BYTE,d);};
  up(0,W,Hh,g.RGBA,new Uint8Array(img.data.buffer,img.data.byteOffset,img.data.length));up(1,GW,GH,g.RGBA,new Uint8Array(glow.data.buffer,glow.data.byteOffset,glow.data.length));up(2,W,Hh,g.LUMINANCE,m);if(gasOn){glx.gb=glx.gb&&glx.gb.length===SW*SH*4?glx.gb:new Uint8Array(SW*SH*4);glx.gb.fill(0);const [x0,y0,x1,y1]=gasBox;for(let y=y0;y<y1;y++)glx.gb.set(gasI.data.subarray((y*SW+x0)*4,(y*SW+x1)*4),(y*SW+x0)*4);up(4,SW,SH,g.RGBA,glx.gb);}g.uniform1f(U.gasOn,gasOn?1:0);g.uniform4f(U.cam,view.x,view.y,W/view.z,Hh/view.z);
  g.viewport(0,0,w,h);g.uniform2f(U.grid,W,Hh);g.uniform1f(U.time,calm?0:performance.now()/1000%1000);g.uniform1i(U.mode,look);
  const hs=holeList.filter(q=>!q.w).sort((a,b)=>b.h-a.h).slice(0,8),hv=new Float32Array(32);hs.forEach((q,i)=>hv.set([q.x+.5,q.y+.5,q.h+.5,0],i*4));g.uniform1i(U.nh,hs.length);g.uniform4fv(U.holes,hv);
  g.activeTexture(g.TEXTURE3);
  if(look===4){const a=glx.flip,b=1-a;g.bindFramebuffer(g.FRAMEBUFFER,fb[b]);g.bindTexture(g.TEXTURE_2D,pp[a]);g.uniform1i(U.pass,1);g.drawArrays(g.TRIANGLES,0,3);glx.flip=b;g.bindTexture(g.TEXTURE_2D,pp[b]);}
  else g.bindTexture(g.TEXTURE_2D,null);
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.uniform1i(U.pass,0);g.drawArrays(g.TRIANGLES,0,3);return c;}
