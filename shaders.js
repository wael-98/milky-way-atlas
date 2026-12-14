// GLSL used by app.js
const NOISE=`
float h31(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat3 RM=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fbm(vec3 p,int o){float s=0.,a=.5,n=0.;for(int i=0;i<9;i++){if(i>=o)break;s+=a*vn(p);n+=a;a*=.5;p=RM*p*2.03+3.7;}return s/n;}
float ridge(vec3 p,int o){float s=0.,a=.5,n=0.;for(int i=0;i<9;i++){if(i>=o)break;float v=1.-abs(2.*vn(p)-1.);s+=a*v*v;n+=a;a*=.5;p=RM*p*2.1+1.3;}return s/n;}
`;
// ---- baked planet surfaces. rgb = colour, a = height
const BAKE=`precision highp float;varying vec2 vUv;uniform int kind;uniform vec3 c0,c1,c2,c3;uniform float seed,cap;uniform vec4 q;uniform sampler2D land;
${NOISE}
vec2 craters(vec3 p,float s){vec3 g=floor(p*s);float hh=0.,br=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 c=g+vec3(x,y,z);float r=h31(c+seed);if(r<.45)continue;vec3 o=c+.5+.7*(vec3(h31(c+11.),h31(c+23.),h31(c+37.))-.5);float R=.12+.36*pow(h31(c+5.),3.),d=length(p*s-o)/R;
 if(d<1.6){float b=d<1.?mix(-1.,.75,smoothstep(.35,1.,d)):.75*(1.-smoothstep(1.,1.6,d));hh+=b*R;br+=(1.-smoothstep(.9,1.6,d))*step(.93,r);}}return vec2(hh,br);}
vec3 ramp(float t){t=clamp(t,0.,1.)*3.;return t<1.?mix(c0,c1,t):t<2.?mix(c1,c2,t-1.):mix(c2,c3,t-2.);}
void main(){float ph=vUv.x*6.2831853,th=(1.-vUv.y)*3.14159265;vec3 p=vec3(-cos(ph)*sin(th),cos(th),sin(ph)*sin(th));float la=1.5707963-th,lon=ph-3.14159265;vec3 s=p+seed*3.1;vec3 col;float h=.5;
 if(kind==0){ // cratered rock. q: noise scale, crater strength, maria, colour spread
  float n=fbm(s*q.x,8),m=fbm(s*1.6+9.,5);vec2 a=craters(p,5.),b=craters(p,12.),c=craters(p,27.),d=craters(p,55.);float cr=(a.x*1.3+b.x*.9+c.x*.55+d.x*.3)*q.y;h=.5+(n-.5)*.55+cr*.5;
  col=ramp((n-.5)*q.w+.5+cr*.28);col=mix(col,c0*.75,smoothstep(.5,.62,m)*q.z*(1.-.5*abs(cr)));col+=(a.y*.12+b.y*.1)*q.y;
  if(cap>0.)col=mix(col,vec3(.93,.95,.97),smoothstep(cap-.06,cap+.06,abs(la)+(n-.5)*.35));}
 else if(kind==1){ // venus, titan: warped haze
  vec3 w=vec3(fbm(s*2.,5),fbm(s*2.+5.,5),fbm(s*2.+9.,5));float n=fbm(vec3(s.x*1.6,s.y*(3.6+q.x)+abs(p.y)*1.5,s.z*1.6)+w*1.7,7);col=ramp((n-.5)*q.y+.5);h=.5;}
 else if(kind==2){ // earth
  vec4 L=texture2D(land,vUv);float n=fbm(p*9.,7),m=fbm(p*3.+4.,5),A=abs(la);float ice=smoothstep(1.2,1.27,A+(m-.5)*.22)+smoothstep(1.02,1.1,la)*step(-1.25,lon)*step(lon,-.35)*L.r+step(la,-1.1)*smoothstep(-1.1,-1.2,la+(m-.5)*.2);ice=clamp(ice,0.,1.);
  float lnd=smoothstep(.4,.6,L.r);vec3 g=mix(vec3(.10,.23,.09),vec3(.27,.36,.15),n);g=mix(g,vec3(.36,.34,.24),smoothstep(.85,1.05,A+(n-.5)*.3));g=mix(g,vec3(.07,.22,.07),smoothstep(.28,.05,A)*.8);vec3 de=mix(vec3(.72,.55,.35),vec3(.87,.74,.53),n);g=mix(g,de,smoothstep(.25,.6,L.b+(n-.5)*.45));
  vec3 sea=mix(vec3(.012,.07,.19),vec3(.03,.17,.32),m);sea=mix(sea,vec3(.06,.34,.42),smoothstep(.02,.42,L.r)*.75);col=mix(sea,g*(.75+.5*n),lnd);col=mix(col,vec3(.93,.96,.98),ice);h=mix(.1,.35+.6*n*n*1.4,max(lnd,ice));}
 else if(kind==3){ // mars
  float n=fbm(s*2.4,8),d=fbm(s*1.3+vec3(0,2.,0),6),cr=(craters(p,9.).x*.8+craters(p,22.).x*.6)*smoothstep(.5,-.5,p.y+.15);h=.45+(n-.5)*.7+cr*.4;col=ramp((n-.5)*1.5+.55);col=mix(col,vec3(.30,.15,.11),smoothstep(.5,.66,d)*.75);
  float vy=la+.14+.05*sin(lon*7.)+(n-.5)*.12,vm=smoothstep(.034,.0,abs(vy))*smoothstep(-1.7,-1.5,lon)*smoothstep(-.6,-.9,lon);col*=1.-.55*vm;h-=.3*vm;
  for(int i=0;i<4;i++){vec2 c=i==0?vec2(-2.34,.325):i==1?vec2(-1.96,.02):i==2?vec2(-1.83,.2):vec2(-2.1,-.15);float r=i==0?.15:.075,D=length((vec2(lon,la)-c)*vec2(cos(la),1.))/r;h+=(1.-smoothstep(0.,1.,D))*.45-(1.-smoothstep(.0,.16,D))*.4;col=mix(col,vec3(.80,.50,.34),(1.-smoothstep(.2,1.,D))*.5);}
  col=mix(col,vec3(.95,.93,.91),smoothstep(1.3,1.36,la+(n-.5)*.22)+smoothstep(1.36,1.42,-la+(n-.5)*.2));}
 else if(kind==4){ // banded giant. q: bands, turbulence, spot, contrast
  float tu=fbm(vec3(p.x*3.,p.y*9.,p.z*3.)+seed,6);vec3 w=vec3(fbm(vec3(p.x*5.,p.y*16.,p.z*5.)+seed,6),0.,fbm(vec3(p.x*5.,p.y*16.,p.z*5.)+seed+7.,6))-.5;float y=p.y+(tu-.5)*.07*q.y+w.x*.035*q.y;
  float dx=(lon-.6)/.21,dy=(la+.385)/.095,R=dx*dx+dy*dy;float sw=exp(-R*.55)*q.z;y+=sw*.12*sin(atan(dy,dx)*1.+R*3.);
  float b=vn(vec3(y*q.x+seed*5.,1.5,2.5))*.62+vn(vec3(y*q.x*2.7+seed,4.5,9.5))*.38;float f=fbm(vec3(p.x*7.+w.x*4.,y*60.,p.z*7.+w.z*4.)+seed,6);b=(b-.5)*q.w+.5+(f-.5)*.30*q.y;col=ramp(b);
  if(q.z>0.){float e=smoothstep(1.35,.55,R+(f-.5)*.5);col=mix(col,vec3(.96,.90,.80),smoothstep(2.6,1.5,R)*.55);col=mix(col,mix(vec3(.80,.40,.24),vec3(.62,.24,.13),f),e);
   for(int i=0;i<7;i++){float l0=-2.6+float(i)*.62;float D=length(vec2((lon-l0)*.83,(la+.60+.02*sin(l0*9.))*1.5))/.035;col=mix(col,vec3(.97,.95,.90),smoothstep(1.,.5,D)*.8);}}
  col*=mix(1.,.74,smoothstep(.75,1.4,abs(la)));h=.5;}
 else if(kind==5){ // ice giant
  float f=fbm(vec3(p.x*2.,p.y*14.,p.z*2.)+seed,6),b=vn(vec3(p.y*4.+seed,1.,2.));col=ramp((b-.5)*q.x+.5+(f-.5)*.25*q.x);float ci=fbm(vec3(p.x*4.,p.y*34.,p.z*4.)+seed+(f*1.5),6);col=mix(col,vec3(.94,.97,1.),smoothstep(.62,.78,ci)*q.y*smoothstep(1.1,.4,abs(la)));float D=length(vec2((lon-.4)*.8,(la+.35)*1.9));col*=1.-.45*q.z*smoothstep(.26,.08,D+(f-.5)*.1);h=.5;}
 else if(kind==6){ // cracked ice. q: crack, craters, colour spread
  float n=fbm(s*3.,7);vec3 w=s+.35*vec3(fbm(s*2.,4),fbm(s*2.+3.,4),fbm(s*2.+8.,4));float k=0.;for(int i=0;i<4;i++){float v=abs(vn(w*(2.2+float(i)*2.3)+float(i)*9.)-.5);k=max(k,(1.-smoothstep(0.,.022+.004*float(i),v))*(1.-.17*float(i)));}
  float cr=(craters(p,11.).x+craters(p,26.).x*.7)*q.y;col=ramp((n-.5)*q.z+.6+cr*.3);col=mix(col,c0,k*q.x);h=.5+(n-.5)*.3-k*.25*q.x+cr*.5;}
 else if(kind==7){ // io / lava. q: lava amount, spots
  float n=fbm(s*3.,8),m=ridge(s*2.2,6);col=ramp((n-.5)*1.7+.5);h=n;float l=smoothstep(.63,.80,m)*q.x;col=mix(col,mix(vec3(.9,.16,.02),vec3(1.,.75,.25),smoothstep(.74,.9,m)),l);h-=l*.3;
  if(q.y>0.){vec3 g=floor(p*6.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 c=g+vec3(x,y,z);if(h31(c+seed)<.55)continue;float D=length(p*6.-c-vec3(h31(c+1.),h31(c+2.),h31(c+3.)));col=mix(col,vec3(.13,.09,.06),smoothstep(.13,.07,D));col=mix(col,vec3(.82,.36,.14),smoothstep(.10,.0,abs(D-.24))*.5*step(.8,h31(c+seed)));}}}
 else if(kind==8){ // imagined temperate world
  float n=fbm(s*1.7,9),d=fbm(s*8.,6),A=abs(la),l=smoothstep(q.x-.006,q.x+.012,n);vec3 g=ramp(d*.8+.1+(n-q.x)*1.5);vec3 sea=mix(vec3(.02,.08,.17),vec3(.06,.28,.36),smoothstep(q.x-.14,q.x,n));col=mix(sea,g,l);col=mix(col,vec3(.93,.96,.98),smoothstep(cap-.05,cap+.05,A+(d-.5)*.35));h=mix(.1,.3+(n-q.x)*2.2+d*.3,l);}
 gl_FragColor=vec4(col,clamp(h,0.,1.));}`;
const CLOUDS=`precision highp float;varying vec2 vUv;uniform float seed,cover;${NOISE}
void main(){float ph=vUv.x*6.2831853,th=(1.-vUv.y)*3.14159265;vec3 p=vec3(-cos(ph)*sin(th),cos(th),sin(ph)*sin(th));vec3 s=p+seed;vec3 w=vec3(fbm(s*2.3,5),fbm(s*2.3+4.,5),fbm(s*2.3+8.,5))-.5;float n=fbm(vec3(s.x*2.6,s.y*4.6,s.z*2.6)+w*2.4,9);float b=.07*cos(p.y*9.5)+.03;float a=smoothstep(cover,cover+.21,n+b);gl_FragColor=vec4(vec3(1.),a*a*.4+a*.58);}`;
const QV=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
// ---- lit planet
const PV=`varying vec2 vUv;varying vec3 vN,vT,vW;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vT=normalize(mat3(modelMatrix)*vec3(position.z,0.,-position.x)+1e-5);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const PF=`precision highp float;varying vec2 vUv;varying vec3 vN,vT,vW;uniform sampler2D map,land;uniform vec3 sun,atm,cen,axis,tint;uniform vec2 res;uniform float bump,spec,lights,amb,atmK,rad,ring;
void main(){vec3 N=normalize(vN),T=normalize(vT),B=cross(N,T),V=normalize(cameraPosition-vW),L=normalize(sun-vW);vec4 m=texture2D(map,vUv);vec2 e=1./res;
 float hx=texture2D(map,vUv+vec2(e.x,0)).a-texture2D(map,vUv-vec2(e.x,0)).a,hy=texture2D(map,vUv+vec2(0,e.y)).a-texture2D(map,vUv-vec2(0,e.y)).a;vec3 n=normalize(N-bump*(T*hx+B*hy));
 float g=dot(N,L),d=max(dot(n,L),0.)*smoothstep(-.06,.16,g);float sh=1.;
 if(ring>0.){float k=dot(cen-vW,axis)/dot(L,axis);if(k>0.){float r=length(vW+L*k-cen)/rad;sh=1.-.72*(smoothstep(1.23,1.3,r)-smoothstep(1.93,1.96,r)*.8-smoothstep(2.24,2.28,r)*.2);}}
 vec3 c=m.rgb*tint*(d*1.22*sh+amb);
 if(spec>0.){float w=step(m.a,.16);vec3 H=normalize(L+V);c+=w*spec*pow(max(dot(N,H),0.),70.)*vec3(1.,.93,.8)*smoothstep(0.,.2,g);}
 if(lights>0.){vec4 q=texture2D(land,vUv);c+=q.g*vec3(1.,.76,.42)*smoothstep(.08,-.14,g)*1.25;}
 float f=pow(1.-max(dot(N,V),0.),2.6);c=mix(c,atm*(max(g,0.)*1.25+.04),f*atmK*smoothstep(-.28,.25,g));gl_FragColor=vec4(c,1.);}`;
const CF=`precision highp float;varying vec2 vUv;varying vec3 vN,vT,vW;uniform sampler2D map;uniform vec3 sun;void main(){float g=dot(normalize(vN),normalize(sun-vW));float a=texture2D(map,vUv).a;gl_FragColor=vec4(vec3(1.)*(max(g,0.)*1.12+.02),a*smoothstep(-.2,.12,g)+a*.08);}`;
const AV=`varying vec3 vN,vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const AF=`precision highp float;varying vec3 vN,vW;uniform vec3 sun,atm;uniform float k;void main(){vec3 V=normalize(cameraPosition-vW);float f=max(dot(-normalize(vN),V),0.);float g=dot(normalize(vN),normalize(sun-vW));gl_FragColor=vec4(atm,1.)*pow(f,3.2)*4.4*k*smoothstep(-.35,.45,g);}`;
const RF=`precision highp float;varying vec3 vW;uniform vec3 sun,cen,axis;uniform float rad,thin;${NOISE}
void main(){float r=length(vW-cen)/rad;vec3 L=normalize(sun-vW);float a;vec3 c;
 if(thin<.5){float n=.5*vn(vec3(r*60.,1.,2.))+.3*vn(vec3(r*190.,3.,2.))+.2*vn(vec3(r*520.,3.,7.));a=smoothstep(1.11,1.24,r)*.14+smoothstep(1.235,1.25,r)*.22*(.5+n)+smoothstep(1.52,1.54,r)*.56;a*=.62+.55*n;a*=1.-.93*smoothstep(1.945,1.955,r)*(1.-smoothstep(2.02,2.03,r));a*=1.-.4*smoothstep(2.02,2.03,r);a*=1.-.9*smoothstep(2.206,2.209,r)*(1.-smoothstep(2.216,2.219,r));a*=1.-smoothstep(2.262,2.272,r);c=mix(vec3(.62,.53,.42),vec3(.96,.88,.74),n*.7+.3*smoothstep(1.4,1.7,r));}
 else{a=0.;a+=smoothstep(.004,.001,abs(r-1.64))*.35+smoothstep(.004,.001,abs(r-1.75))*.4+smoothstep(.004,.001,abs(r-1.87))*.3+smoothstep(.009,.004,abs(r-2.0))*.8;c=vec3(.72,.80,.83);}
 vec3 o=vW-cen;float b=dot(o,L),q=b*b-dot(o,o)+rad*rad;float sh=(q>0.&&b<0.)?.06:1.;vec3 V=normalize(cameraPosition-vW);float s=sign(dot(V,axis)*dot(L,axis));gl_FragColor=vec4(c*sh*(s>0.?1.05:.5),clamp(a,0.,1.));}`;
// ---- stars
const SF=`precision highp float;varying vec2 vUv;varying vec3 vN,vT,vW;uniform vec3 col;uniform float t,gran,spots;uniform vec3 off;${NOISE}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float mu=max(dot(N,V),0.);vec3 p=N*gran+off;vec3 wp=p+.8*vec3(vn(p*1.7+3.),vn(p*1.7+7.),vn(p*1.7+t*.05));float a=fbm(wp+vec3(0.,t*.05,t*.03),7),b=ridge(wp*2.3+vec3(t*.07),6),w=fbm(p*.5-t*.02,4);float s=smoothstep(.66,.74,fbm(N*2.6+off*2.+t*.004,5))*smoothstep(.75,.2,abs(N.y))*spots;
 float I=.40+.62*a+.30*(b-.4)+.4*(w-.5);I*=.42+.68*pow(mu,.55);I*=1.-.75*s;vec3 hot=mix(col,vec3(1.),.45),cool=col*col*col*.85;vec3 c=mix(cool,hot,clamp(I*1.5-.45,0.,1.))*(.42+I*.72);c+=col*pow(1.-mu,3.)*.35;gl_FragColor=vec4(c,1.);}`;
const COF=`precision highp float;varying vec2 vUv;uniform vec3 col;uniform float t,r0;${NOISE}
void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;vec2 d=p/max(r,1e-4);float n=fbm(vec3(d*2.2,t*.04-r*.9),5),m=fbm(vec3(d*7.,t*.06-r*1.6),4);float x=max(r-r0,0.)/(1.-r0);float g=exp(-x*9.)*.7+exp(-x*2.8)*.22*(.3+1.4*n*m*2.);g*=1.-smoothstep(.65,1.,r);g*=smoothstep(r0*.9,r0,r);gl_FragColor=vec4(mix(col,vec3(1.),exp(-x*16.)*.6)*g,g);}`;
// catalogue stars seen from any point in space
const CV=`attribute float M;attribute vec3 color;uniform float px,lim,gain,fade;varying vec3 vC;varying float vA,vS;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=max(length(v.xyz),.02);float m=M+5.*log(d/32.6156)/2.302585;float s=clamp(1.5+(lim-m)*gain,1.3,30.);vS=s;vA=clamp(1.-(m-lim+1.)*.2,.10,1.)*fade;vC=color;gl_PointSize=s*px*(s>6.?1.9:1.45);gl_Position=projectionMatrix*v;}`;
const CFR=`precision highp float;varying vec3 vC;varying float vA,vS;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;float c=exp(-r*r*(vS>6.?26.:7.)),g=exp(-r*4.2)*.5;float k=vS>9.?(exp(-abs(p.x)*38.)+exp(-abs(p.y)*38.))*exp(-r*3.6)*.5:0.;float a=(c+g+k)*(1.-smoothstep(.7,1.,r));gl_FragColor=vec4(mix(vC,vec3(1.),c*.85)*a*vA,a*vA);}`;
// ---- galaxy disc; plane coordinates are kiloparsec-free: 1 unit = 1000 light years, sun at x=-26.7
const GF=`precision highp float;varying vec2 vUv;uniform float size,mode,op,soft;${NOISE}
const float TP=.2309;
float arm(float r,float a,float rk,float w,out float sd){float ph=a-3.14159265-log(r/rk)/TP;ph=mod(ph+3.14159265,6.2831853)-3.14159265;sd=ph*r*.225;return exp(-sd*sd/(w*w));}
void main(){vec2 p=(vUv-.5)*size;float r=length(p)+1e-3,a=atan(p.y,p.x);if(r>size*.5)discard;float lr=log(r);vec3 q=vec3(p*.16,3.);float n1=fbm(q+fbm(q*1.7,5)*1.3,7);float tw=a-lr/TP;vec3 sp=vec3(cos(tw)*2.4,sin(tw)*2.4,lr*4.5);float n2=fbm(sp+n1*.9,6),n3=ridge(vec3(p*.42,7.)+n1*1.5,6);
 float s1,s2,s3,s4;float w=1.15+r*.045;float A=arm(r,a,15.5,w,s1)*1.05+arm(r,a,22.3,w*.8,s2)*.72+arm(r,a,32.,w*1.08,s3)*1.05+arm(r,a,10.8,w*.8,s4)*.62;
 float dl=0.;dl+=exp(-pow((s1+1.15)/.62,2.))+exp(-pow((s2+1.0)/.5,2.))*.8+exp(-pow((s3+1.3)/.7,2.))+exp(-pow((s4+.9)/.5,2.))*.6;
 float disc=exp(-r/15.5)*1.0*smoothstep(52.,34.,r);float in_=smoothstep(8.,14.,r);float ca=cos(2.67),sa=sin(2.67);vec2 b=vec2(p.x*ca+p.y*sa,-p.x*sa+p.y*ca);float bar=exp(-pow(abs(b.x)/11.5,3.)-pow(abs(b.y)/3.1,2.));float bul=exp(-r*r/22.)*1.35;
 float nb=fbm(vec3(p*.23,11.)+n1*2.,7); float L=disc*(.24+in_*A*(.28+2.9*n2*n2*(.45+nb)))*1.75;float ds=smoothstep(.28,.72,nb*.8+n2*.35);float dust=clamp(dl*in_*(.18+.85*ds)*.8+smoothstep(.5,.8,nb*.75+n3*.2)*.3*in_,0.,.8);L*=1.-dust;
 vec3 arms=mix(vec3(1.,.80,.60),vec3(.52,.74,1.),smoothstep(5.,17.,r)*(.35+.65*clamp(A,0.,1.)));vec3 c=arms*L+vec3(1.,.80,.54)*(bar*.62*(.7+.5*n1)*(1.-.5*dust)+bul);float hi=smoothstep(.60,.78,fbm(vec3(p*.95,1.),6))*clamp(A,0.,1.)*in_*disc;c+=vec3(1.,.28,.42)*hi*2.1;
 if(mode>.5){float R=r/size*104.;float rr=R/52.;float rings=exp(-pow((R-24.)/5.,2.))*1.+exp(-pow((R-34.)/4.,2.))*.5+exp(-pow((R-14.)/3.5,2.))*.45;float d2=smoothstep(.35,.7,ridge(vec3(cos(tw*.8)*3.,sin(tw*.8)*3.,lr*6.)+n1,6));c=vec3(1.,.84,.64)*(exp(-R/7.)*1.5+exp(-R/17.)*.42)+vec3(.62,.76,1.)*rings*(.16+.5*n2*n2)+vec3(1.,.35,.45)*rings*hi*2.;c*=1.-.7*d2*smoothstep(6.,14.,R)*smoothstep(50.,30.,R);c*=smoothstep(52.,36.,R);}
 gl_FragColor=vec4(c*op,1.);}`;
const DV=`attribute float s;attribute vec3 color;uniform float px,k;varying vec3 vC;varying float vA;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float z=s*k*px/max(-v.z,.01);vA=clamp(z/(1.4*px),.12,1.);gl_PointSize=clamp(z,1.3*px,42.*px);vC=color;gl_Position=projectionMatrix*v;}`;
const DF=`precision highp float;varying vec3 vC;varying float vA;uniform float op;void main(){float r=length(gl_PointCoord*2.-1.);if(r>1.)discard;float a=exp(-r*r*5.)*(1.-smoothstep(.75,1.,r));gl_FragColor=vec4(vC*a*vA*op,1.);}`;
// sky band of the galaxy as seen from inside
const BF=`precision highp float;varying vec3 vD;uniform vec3 ngp,gc,ge;uniform float op;${NOISE}
void main(){vec3 d=normalize(vD);float sb=dot(d,ngp),l=atan(dot(d,ge),dot(d,gc));float b=asin(clamp(sb,-1.,1.));float c=cos(l*.5);float n=fbm(d*5.,7),m=fbm(d*11.+n*2.,7);float w=.10+.11*pow(max(c,0.),6.);float I=exp(-pow(abs(b+(n-.5)*.06)/w,1.35))*(.22+.78*pow(abs(c),2.2));float bul=exp(-pow(length(vec2(l*.85,b*1.45))/.26,2.))*.6;I=(I*(.45+1.1*m)+bul*.8);float rift=smoothstep(.40,.68,ridge(d*4.5+n*1.4,7))*exp(-pow((b-.02)/.085,2.))*smoothstep(-.1,.6,c);I*=1.-.86*rift;vec3 col=mix(vec3(.46,.60,.80),vec3(1.,.83,.62),clamp(pow(abs(c),3.)*.9+bul*.5,0.,1.));col=mix(col,vec3(1.,.45,.5),smoothstep(.66,.8,m)*.25);gl_FragColor=vec4(col*I*.44*op,1.);}`;
const BV=`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`;
// ---- nebulae: ray-marched gas in a unit sphere
const RV=`varying vec2 vP;void main(){vP=position.xy;gl_Position=vec4(position.xy,0.,1.);}`;
const NF=`precision highp float;precision highp sampler3D;varying vec2 vP;uniform sampler3D N3;uniform mat4 ip,cw;uniform vec3 cp;uniform float t;uniform int kind,steps;uniform vec4 sp[7];
float n(vec3 p){return texture(N3,p*.5).r*.5+texture(N3,p*1.07+.3).r*.27+texture(N3,p*2.31+.7).r*.145+texture(N3,p*5.1+.1).r*.085;}
float rg(vec3 p){float a=1.-abs(2.*texture(N3,p*.55).r-1.),b=1.-abs(2.*texture(N3,p*1.2+.4).r-1.),c=1.-abs(2.*texture(N3,p*2.7+.2).r-1.);return a*a*.5+b*b*.32+c*c*.18;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,e=b-a;float h=clamp(dot(q,e)/dot(e,e),0.,1.);return length(q-e*h)-mix(r1,r2,h);}
// returns density, writes emission and absorption
float gas(vec3 p,out vec3 e,out float ab){float r=length(p);e=vec3(0);ab=2.;float edge=1.-smoothstep(.72,1.,r);if(edge<=0.)return 0.;
 if(kind==0){vec3 w=p+.5*(vec3(n(p*.9+2.),n(p*.9+6.),n(p*.9+9.))-.5);float f=n(w*1.5),g=rg(w*1.25+3.),h=rg(w*2.9+1.);vec3 nd=p/(r+.12);float lim=.64+.75*(n(nd*.75+4.)-.45)-.22*p.x*p.y;float body=1.-smoothstep(lim*.45,lim,r*(1.+.25*p.y));vec3 c0=p-vec3(.02,.1,.12);float bowl=length(c0*vec3(.9,1.1,1.));
  float wall=smoothstep(.10,.34,bowl);float d=pow(smoothstep(.38,.78,f*.62+g*.5),1.6)*wall*body;float fil=pow(smoothstep(.50,.88,h*.55+g*.5),2.)*body*wall;float wing=exp(-pow((p.y+.35*p.x*p.x-.02+.25*(f-.5))/.16,2.))*body*smoothstep(.15,.4,bowl);
  e=mix(vec3(.86,.13,.26),vec3(1.,.50,.46),smoothstep(.2,.8,g));e=mix(e,vec3(.30,.75,.86),smoothstep(.46,.10,bowl)*.8);e=mix(e,vec3(.46,.40,.95),smoothstep(.45,.95,r)*smoothstep(.0,.7,-p.x+p.y)*.7);e*=1.+3.2*exp(-bowl*4.6);
  float core=exp(-bowl*bowl*46.);e+=vec3(1.,.93,.88)*core*3.;float dk=smoothstep(.52,.70,n(p*1.35+7.)+.18*smoothstep(.1,.5,p.y))*smoothstep(-.1,.45,p.z+p.y*.8)*body;ab=1.3+11.*dk;e*=1.-.93*dk;return (d*4.2+fil*5.5+wing*1.1+core*1.5+dk*1.3+.04*body);}
 if(kind==1){vec3 w=p+.6*(vec3(n(p*.8+5.),n(p*.8+8.),n(p*.8+1.))-.5);float f=n(w*1.4+1.),g=rg(w*1.4),h=rg(w*3.1+2.);vec3 nd=p/(r+.12);float lim=.72+.7*(n(nd*.8+1.)-.45);float body=1.-smoothstep(lim*.5,lim,r);float d=pow(smoothstep(.40,.80,f*.65+g*.48),1.5)*body,fil=pow(smoothstep(.52,.88,h*.6+g*.45),2.)*body;
  float lane=min(abs(p.x*.55+p.y+.16+(f-.5)*.9),abs(p.x*-1.15+p.y*.55+.10+(g-.4)*.5));float dk=smoothstep(.15,.02,lane)*smoothstep(.40,.60,n(w*2.1+9.))*body+smoothstep(.60,.74,n(w*1.9+3.))*body*.8;dk=min(dk,1.);float c=exp(-length(p-vec3(.14,.12,.1))*4.2)+.8*exp(-length(p-vec3(-.24,.26,.0))*4.6);
  e=mix(vec3(.92,.25,.15),vec3(1.,.66,.34),g);e=mix(e,vec3(.24,.62,.80),smoothstep(.12,.6,c)*.85);e*=.55+3.6*c;ab=1.4+15.*dk;e*=1.-.95*dk;return (d*4.6+fil*4.2+dk*1.7+c*.35+.08*body);}
 if(kind==2){float ns=n(p*2.6),fi=rg(p*2.4);float d1=cap(p,vec3(-.30,-1.,0.),vec3(-.22,.50,.05),.24,.085),d2=cap(p,vec3(.06,-1.,.1),vec3(.10,.16,.12),.20,.075),d3=cap(p,vec3(.38,-1.,-.05),vec3(.34,-.14,0.),.17,.06);d1=min(d1,cap(p,vec3(-.22,.46,.05),vec3(-.08,.54,.07),.075,.035));d2=min(d2,cap(p,vec3(.1,.13,.12),vec3(.2,.2,.14),.06,.03));float s=min(min(d1,d2),d3)-(ns-.5)*.26-(fi-.4)*.05;float pil=smoothstep(.03,-.05,s);float rim=exp(-pow((s-.005)/.028,2.));float up=smoothstep(-1.,.7,p.y);float bg=smoothstep(.36,.72,n(p*1.1+4.)*.7+rg(p*1.3)*.4)*.42+.02;bg*=1.-smoothstep(.45,.95,r+(n(p*1.3+2.)-.5)*.7);vec3 gc=mix(vec3(.86,.55,.30),vec3(.28,.66,.70),up);e=gc*1.9*(1.-pil);e+=mix(vec3(1.,.62,.32),vec3(.75,.95,.9),up)*rim*(.7+up)*4.2;e+=vec3(.62,.30,.16)*pil*(.3+fi)*(.35+up);ab=1.+26.*pil;return (bg*.9*(1.-pil)+pil*2.6+rim*.9)*edge;}
 if(kind==3){vec3 q=p*vec3(1.,1.36,1.2);float R=length(q)+(n(p*1.6)-.4)*.32;vec3 w=p+.35*(vec3(n(p*1.1),n(p*1.1+4.),n(p*1.1+8.))-.5);float g=rg(w*1.15),g2=rg(w*2.5+3.);float sh=smoothstep(.12,.5,R)*(1.-smoothstep(.74,.92,R));float f=pow(smoothstep(.60,.88,g),2.2)*2.6+pow(smoothstep(.62,.92,g2),2.)*1.3;float in_=exp(-R*R*5.2)*smoothstep(.2,.65,n(w*2.6));vec3 fc=mix(vec3(1.,.30,.12),vec3(1.,.62,.26),g2);fc=mix(fc,vec3(.42,.88,.62),smoothstep(.46,.66,n(p*1.2+8.))*.75);float D=f*sh*3.,I=in_*1.9;e=(fc*D*1.5+vec3(.34,.56,1.)*I)/max(D+I,1e-3);ab=.9;return (D+I)*edge;}
 if(kind==4||kind==5){float k=kind==4?1.:.0;vec3 q=p;q.xy*=mat2(.86,.5,-.5,.86);float R=length(q.xy*vec2(1.,kind==4?1.25:1.1)),z=q.z;float w=(n(p*2.2)-.5)*.16;float tor=exp(-pow((R-(kind==4?.50:.46)+w)/(kind==4?.12:.11),2.)-pow(z/.34,2.));float tor2=kind==5?exp(-pow((R-.70+w)/.07,2.)-pow(z/.2,2.))*.7*smoothstep(.35,.6,n(p*1.5)):0.;float inn=exp(-pow(R/.36,4.)-pow(z/.5,2.))*.5;float hal=exp(-pow((R-.78)/.14,2.)-pow(z/.5,2.))*smoothstep(.45,.75,rg(vec3(normalize(q.xy+1e-4)*1.8,z)))*.45;float an=atan(q.y,q.x);float kn=smoothstep(.62,.82,texture(N3,vec3(cos(an)*4.5,sin(an)*4.5,R*.55)).r)*exp(-pow((R-.42)/.12,2.));float x=clamp((R+w-.28)/.44,0.,1.);e=x<.5?mix(vec3(.22,.66,.86),vec3(.62,.95,.62),x*2.):mix(vec3(1.,.78,.36),vec3(1.,.24,.20),x*2.-1.);float st=.6+.8*rg(p*2.6);if(kind==5)e=mix(e,vec3(1.,.6,.35),kn*.8);e=mix(e,vec3(.20,.62,.90),inn);e*=1.5*st;ab=.7+kn*(1.-k)*2.;return (tor*2.3+tor2*1.6+inn*.8+hal+kn*(1.-k)*1.2)*edge;}
 if(kind==6){float d=0.;vec3 c=vec3(0);vec3 w=p*vec3(1.,1.,1.4);float f=n(vec3(w.x*2.6+w.y*1.1,w.y*.9-w.x*.5,w.z*2.)+2.),g=rg(vec3(w.x*3.4+w.y*1.6,w.y*.8,w.z*2.));for(int i=0;i<7;i++){float D=length(p-sp[i].xyz);float a=exp(-D*(4.6))*sp[i].w;d+=a;c+=mix(vec3(.30,.50,1.),vec3(.72,.86,1.),exp(-D*9.))*a;}e=c/max(d,1e-3)*1.55;ab=.5;return d*(.18+1.9*smoothstep(.36,.72,f)*(.4+g))*edge*1.15;}
 return 0.;}
void main(){vec4 v=ip*vec4(vP,1.,1.);vec3 d=normalize((cw*vec4(normalize(v.xyz/v.w),0.)).xyz),o=cp;float b=dot(o,d),q=b*b-dot(o,o)+1.;if(q<0.){gl_FragColor=vec4(0);return;}float s=sqrt(q),t0=max(-b-s,0.),t1=-b+s;if(t1<0.){gl_FragColor=vec4(0);return;}float dt=(t1-t0)/float(steps);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c=vec3(0);float T=1.;
 for(int i=0;i<96;i++){if(i>=steps||T<.02)break;vec3 p=o+d*(t0+(float(i)+j)*dt);vec3 e;float ab;float g=gas(p,e,ab);if(g>.002){float a=1.-exp(-g*ab*dt);c+=T*e*g*dt*1.5;T*=1.-a;}}
 c=1.-exp(-c*1.15);c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,1.18);c=max(c,0.);c=c*c*(1.6-.6*c);gl_FragColor=vec4(c,1.-T);}`;
const OVF=`precision highp float;varying vec2 vUv;uniform sampler2D map;void main(){gl_FragColor=texture2D(map,vUv);}`;
// ---- black hole: light rays bent step by step
const HF=`precision highp float;varying vec2 vP;uniform mat4 ip,cw;uniform vec3 cp;uniform float t,comp;uniform int steps;${NOISE}
vec3 bg(vec3 d){vec3 c=vec3(0);for(int k=0;k<2;k++){vec3 g=d*(k==0?42.:95.),i=floor(g);float h=h31(i+float(k)*7.);if(h>.955){vec3 o=i+.5+.6*(vec3(h31(i+3.),h31(i+5.),h31(i+9.))-.5);float q=length(g-o);c+=mix(vec3(1.,.78,.55),vec3(.7,.83,1.),h31(i+2.))*exp(-q*q*30.)*(h-.955)*26.;}}float b=exp(-pow(abs(d.y*.8+d.x*.45)/.22,1.5));c+=vec3(.9,.66,.46)*b*pow(fbm(d*5.,5),2.)*.35;return c;}
void main(){vec4 v=ip*vec4(vP,1.,1.);vec3 d=normalize((cw*vec4(normalize(v.xyz/v.w),0.)).xyz),p=cp;vec3 c=vec3(0);float T=1.;vec3 hv=cross(p,d);float h2=dot(hv,hv);vec3 u=d;bool in_=false;float bx=dot(p,d);if(bx<0.&&length(p)>26.)p+=d*max(0.,-bx-sqrt(max(bx*bx-dot(p,p)+676.,0.)));
 for(int i=0;i<260;i++){if(i>=steps)break;float r=length(p);if(r<1.){in_=true;break;}if(r>27.&&dot(p,u)>0.)break;float dt=clamp(r*.085,.03,1.6);dt=min(dt,max(.05,abs(p.y)*.6+.05)+step(13.,r)*.8);u+=-1.5*h2*p/pow(r,5.)*dt;vec3 q=p+u*dt;
  if(p.y*q.y<0.){float k=p.y/(p.y-q.y);vec3 x=mix(p,q,k);float R=length(x.xz);if(R>2.6&&R<12.){float an=atan(x.z,x.x),w=t*2.6/pow(R,1.5);vec3 s=vec3(cos(an-w*3.),sin(an-w*3.),0.)*R*.55;float n=fbm(vec3(s.xy*1.1,R*2.2),5),m=fbm(vec3(R*5.,s.xy*.25),4);float I=pow(2.8/R,1.5)*smoothstep(2.6,3.2,R)*smoothstep(12.,6.,R)*(.35+1.3*n*m*2.3);vec3 vel=normalize(vec3(-x.z,0.,x.x))*sqrt(.5/R);float D=1./(1.+dot(vel,normalize(u))*1.25);I*=D*D*D;vec3 col=mix(vec3(1.,.30,.07),vec3(1.,.86,.66),clamp(I*.9,0.,1.));col=mix(col,vec3(.78,.88,1.),smoothstep(1.4,3.4,I)*.75);c+=T*col*I*2.1;T*=1.-clamp(I*.8,0.,.88);}}
  if(comp>.5){vec3 C=p-vec3(0.,0.,15.3),v=q-p;float A=dot(v,v),B=dot(C,v),D=B*B-A*(dot(C,C)-9.);if(D>0.){float k=(-B-sqrt(D))/A;if(k>0.&&k<=1.){vec3 N=normalize(C+v*k);float mu=max(dot(-normalize(u),N),0.);c+=T*mix(vec3(.30,.48,1.),vec3(.80,.90,1.),mu)*(.30+.62*mu)*(.7+.5*fbm(N*6.,5));T=0.;break;}}}
  p=q;if(T<.02)break;}
 if(!in_&&T>.02)c+=T*bg(normalize(u));c=1.-exp(-c*1.25);gl_FragColor=vec4(c,1.);}`;
