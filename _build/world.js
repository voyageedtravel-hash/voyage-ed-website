import * as T from 'three';
import {Water} from 'three/examples/jsm/objects/Water.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const {sin,cos,PI,abs,max,min,pow,sqrt,floor}=Math, V=(x,y,z)=>new T.Vector3(x,y,z);
const clamp=(x,a=0,b=1)=>min(b,max(a,x)), mix=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
/* ---------- repeatable noise ---------- */
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646}, rr=(a,b)=>a+rnd()*(b-a);
const h2=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};
const vn=(x,y)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(h2(i,j),h2(i+1,j),u),mix(h2(i,j+1),h2(i+1,j+1),u),v)};
const fbm=(x,y,o=5)=>{let a=.5,s=0;for(let i=0;i<o;i++){s+=a*vn(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
const ridge=(x,y,o=6)=>{let a=.5,s=0,w=1;for(let i=0;i<o;i++){let n=1-abs(vn(x,y)*2-1);n*=n*w;w=clamp(n*2);s+=a*n;x=x*2.07+11;y=y*2.07+5;a*=.5}return s};
/* ---------- geometry helpers: everything becomes one coloured mesh ---------- */
const C=h=>new T.Color(h);
function paint(g,col,fn){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,a=new Float32Array(p.count*3),c=new T.Color(col);for(let i=0;i<p.count;i++){const k=fn?fn(p.getX(i),p.getY(i),p.getZ(i),c.clone()):c;a[i*3]=k.r;a[i*3+1]=k.g;a[i*3+2]=k.b}g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g}
const at=(g,x=0,y=0,z=0,ry=0,s=1,rx=0,rz=0)=>{g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),typeof s==='number'?V(s,s,s):V(...s)));return g};
const box=(w,h,d,col)=>paint(new T.BoxGeometry(w,h,d).translate(0,h/2,0),col);
const cyl=(a,b,h,n,col)=>paint(new T.CylinderGeometry(a,b,h,n).translate(0,h/2,0),col);
const cone=(r,h,n,col)=>paint(new T.ConeGeometry(r,h,n).translate(0,h/2,0),col);
const mat=(o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,...o});
const mesh=(list,o)=>{const g=mergeGeometries(list);const m=new T.Mesh(g,mat(o));return m};
function palm(h=9){const L=[];let x=0,y=0,b=rr(.25,.6)*(rnd()<.5?-1:1);
  for(let i=0;i<7;i++){const s=h/7,nx=x+b*pow(i/7,1.2)*1.6;L.push(at(cyl(.2-.012*i,.25-.012*i,s*1.12,6,i%2?'#7b654c':'#6a553f'),x,y,0,0,1,0,-(nx-x)/s));x=nx;y+=s*.98}
  const n=11;for(let k=0;k<n;k++){const g=new T.PlaneGeometry(1.25,4.8,2,7);g.translate(0,2.4,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/4.8,w=p.getX(i)*sin(PI*min(1,t*.86+.12))*1.0;p.setXYZ(i,w,1.5*sin(t*1.9)*(1-t*.35)-t*t*2.7-abs(w)*.55,t*4.4)}g.computeVertexNormals();
    L.push(at(paint(g,'#3f7a38',(a,b2,c,q)=>q.offsetHSL(0,0,(c/4.4)*.07-.04)),x,y,0,k/n*2*PI+rnd()*.3,rr(.85,1.12)))}
  return L}
function tree(h,col,slim=1){const L=[cyl(.12*h/6,.2*h/6,h*.35,6,'#5a4634')];for(let i=0;i<4;i++){const g=new T.IcosahedronGeometry(h*.2,2),p=g.attributes.position,q=rr(0,50);for(let j=0;j<p.count;j++){const n=.75+.5*vn(p.getX(j)*2.2+q,p.getY(j)*2.2+p.getZ(j)*1.7);p.setXYZ(j,p.getX(j)*n,p.getY(j)*n,p.getZ(j)*n)}g.computeVertexNormals();L.push(at(paint(g,col,(x,y,z,c)=>c.offsetHSL(0,0,y/h*.35)),rr(-.1,.1)*h*slim,h*(.36+i*.16),rr(-.1,.1)*h*slim,0,[slim,1.05,slim]))}return L}
function terrain(w,d,sx,sz,hf,cf,x=0,z=0){const g=new T.PlaneGeometry(w,d,sx,sz);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hf(p.getX(i),p.getZ(i)));g.computeVertexNormals();const n=g.attributes.normal,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const c=cf(p.getX(i),p.getY(i),p.getZ(i),n.getY(i));a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');g.translate(x,0,z);const m=new T.Mesh(g,mat());return m}
const rockSnow=(line,veg)=>{const r1=C('#5b5a60'),r2=C('#7d766f'),s=C('#f4f8ff'),v=C(veg||'#4f6a43');return(x,y,z,n)=>{const q=fbm(x*.05,z*.05,3),c=r1.clone().lerp(r2,q);const sn=smooth(line-9,line+9,y+(q-.5)*26)*smooth(.42,.72,n);if(veg)c.lerp(v,smooth(line*.62,line*.2,y+(q-.5)*18)*smooth(.35,.7,n));return c.lerp(s,sn)}};
/* windows that light up at night */
function windowTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,128,128);for(let i=0;i<16;i++)for(let j=0;j<16;j++){if(rnd()<.52){x.fillStyle=['#ffd9a0','#ffc777','#fff0d6','#cfe3ff'][floor(rnd()*4)];x.globalAlpha=rr(.35,1);x.fillRect(i*8+1.5,j*8+2,5,4)}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function glowTex(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
function puffTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');for(let i=0;i<70;i++){const a=rnd()*2*PI,r=pow(rnd(),.7)*62,px=128+cos(a)*r*1.25,py=140+sin(a)*r*.62,s=rr(22,48),g=x.createRadialGradient(px,py,0,px,py,s);g.addColorStop(0,'rgba(255,255,255,.17)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}return new T.CanvasTexture(c)}
/* ---------- sky ---------- */
const SKY=[ // sun height in degrees, top, middle, horizon, light, strength, ambient
 [-18,'#050a1e','#0b1636','#18264c','#8fa8e0',.35,.34],[-8,'#0c1742','#2a2f6b','#7a4a78','#9aa6dd',.38,.42],[-2,'#1e3a7c','#7a5a94','#f08a5c','#ff9d6b',.8,.55],
 [4,'#2b5fb4','#c98fa6','#ffa964','#ffab68',2.3,.74],[13,'#2470cc','#86bbe8','#ffd3a0','#ffd9a6',3,.86],[35,'#1f6ccc','#69aee9','#cfe6f5','#fff3df',3.3,.95],[90,'#1a63c4','#5fa8ea','#cbe5f6','#fffaf0',3.5,1]];
function palette(e){let i=0;while(i<SKY.length-2&&e>SKY[i+1][0])i++;const a=SKY[i],b=SKY[i+1],t=clamp((e-a[0])/(b[0]-a[0])),m=k=>C(a[k]).lerp(C(b[k]),t);return{top:m(1),mid:m(2),hor:m(3),light:m(4),power:mix(a[5],b[5],t),amb:mix(a[6],b[6],t)}}
const NOISE=`float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}`;
function makeSky(){const u={top:{value:C(0)},mid:{value:C(0)},hor:{value:C(0)},sunC:{value:C(0)},sun:{value:V(0,1,0)},moon:{value:V(0,1,0)},night:{value:0},t:{value:0},cl:{value:.5}};
 const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
 fragmentShader:`precision highp float;varying vec3 d;uniform vec3 top,mid,hor,sunC,sun,moon;uniform float night,t,cl;${NOISE}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.22,y));c=mix(c,top,smoothstep(.12,.75,y));float s=max(dot(v,sun),0.);float up=smoothstep(-.12,.02,sun.y);
 c+=sunC*(pow(s,5.)*.2+pow(s,40.)*.4+pow(s,350.)*.8)*up;
 vec2 q=v.xz/(y+.13)*1.15+vec2(t*.006,0.);float f=fb(q)*.65+fb(q*2.6+4.)*.35;float k=smoothstep(.62-cl*.3,.95-cl*.18,f)*smoothstep(.015,.16,y);vec3 cc=mix(mix(mid,vec3(1.),.55*(1.-night)),sunC,.38*up)*(1.05-night*.72);cc+=sunC*pow(s,10.)*.5*up;c=mix(c,cc,k*.82);
 c+=mix(sunC,vec3(1.),.4)*smoothstep(.9992,.99975,s)*3.2*up*(1.-k*.7);
 if(night>.02){vec3 a=v*170.;vec3 i=floor(a);float r=h(i.xy+i.z*7.13);vec3 fr=fract(a)-.5;float st=step(.985,r)*smoothstep(.32,.0,length(fr))*(.5+.5*sin(t*1.5+r*900.));c+=st*night*(1.-k)*smoothstep(0.,.12,v.y)*vec3(.9,.95,1.)*1.2;
 float mo=dot(v,moon);c+=vec3(.93,.95,1.)*smoothstep(.9998,.99988,mo)*smoothstep(.85,1.,night)*1.5+vec3(.5,.6,.9)*pow(max(mo,0.),200.)*.35*smoothstep(.6,1.,night);}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const s=new T.Mesh(new T.SphereGeometry(900,48,32),m);s.frustumCulled=false;s.renderOrder=-10;return s}
/* ---------- places ---------- */
const P={};
P.flight=w=>{const g=new T.Group(),u={hor:{value:C(0)},lit:{value:C(0)},shade:{value:C(0)},t:{value:0},sun:{value:V(0,1,0)}};
 const pg=new T.PlaneGeometry(1500,1100,w.low?130:210,w.low?100:160);pg.rotateX(-PI/2);
 const sea=new T.Mesh(pg,new T.ShaderMaterial({uniforms:u,vertexShader:`varying vec3 p;varying float e;uniform float t;${NOISE}float H(vec2 q){float a=fb(q*.013+vec2(t*.004,0.));float b=fb(q*.05+7.);return pow(a,1.5)*62.+b*13.;}varying vec3 N;void main(){vec3 q=position;q.y+=H(q.xz)-34.;float s=3.;N=normalize(vec3(H(q.xz-vec2(s,0.))-H(q.xz+vec2(s,0.)),2.*s,H(q.xz-vec2(0.,s))-H(q.xz+vec2(0.,s))));p=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
 fragmentShader:`precision highp float;varying vec3 p,N;uniform vec3 hor,lit,shade,sun;${NOISE}void main(){vec3 n=normalize(N+vec3(fb(p.xz*.16)-.47,0.,fb(p.xz*.16+9.)-.47)*.9);float l=clamp(dot(n,normalize(sun+vec3(0.,.25,0.)))*.6+.42,0.,1.);vec3 c=mix(shade,lit,l);float d=length(p.xz)/560.;c=mix(c,hor,smoothstep(.25,1.,d));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));sea.position.set(0,-26,-340);g.add(sea);
 const L=[];const s=new T.Shape();s.moveTo(0,0);s.lineTo(46,-21);s.lineTo(46,-25.5);s.lineTo(0,-17);const wg=new T.ExtrudeGeometry(s,{depth:.55,bevelEnabled:true,bevelSize:.35,bevelThickness:.25,bevelSegments:2});wg.rotateX(-PI/2);const wp=wg.attributes.position;for(let i=0;i<wp.count;i++){const x=wp.getX(i);wp.setY(i,wp.getY(i)*(1.6-x/46)+x*x*.0021)}wg.computeVertexNormals();
 L.push(paint(wg,'#e9eef5'));const f=new T.Shape();f.moveTo(0,0);f.lineTo(4.6,0);f.lineTo(6.6,7.6);f.lineTo(4.6,7.6);const fg=new T.ExtrudeGeometry(f,{depth:.25,bevelEnabled:false});fg.rotateY(PI/2);
 L.push(at(paint(fg,'#0d1b3e',(x,y,z,c)=>y>5.2?C('#c8202f'):y>4.7?C('#e2b04a'):c),46,4.2,20.9,0,1,0,-.28));
 for(const x of[13,24,34])L.push(at(paint(new T.CapsuleGeometry(.5,6,4,10).rotateX(PI/2),'#cfd8e4'),x,-.3+x*x*.0021,x*.38+13));
 const wing=mesh(L,{roughness:.38,metalness:.25});wing.scale.set(1.45,1,1.1);wing.position.set(15.5,-8.6,3);wing.rotation.y=1.93;g.add(wing);
 g.add(w.puffs(w.low?10:18,()=>V(rr(-190,190),rr(-22,14),rr(-330,-120)),[40,90],.55));
 return{g,cam:[0,3,16],look:[0,-3,-60],view:0,best:6.75,water:0,cloud:.3,far:900,fog:0,tick(t){u.t.value=t;wing.position.y=-8.6+sin(t*.7)*.16;wing.rotation.z=sin(t*.5)*.006},light(p,s){u.hor.value.copy(p.hor);u.lit.value.copy(p.light).lerp(C('#ffffff'),.42).multiplyScalar(.35+p.power*.24);u.shade.value.copy(p.mid).lerp(p.hor,.35).multiplyScalar(.82);u.sun.value.copy(s)}}};
P.dubai=w=>{const g=new T.Group(),wt=windowTex(),geo=[],add=(x,z,a,h,d,ry=0)=>{const b=new T.BoxGeometry(a,h,d).translate(0,h/2,0),uv=b.attributes.uv,p=b.attributes.position,n=b.attributes.normal;for(let i=0;i<uv.count;i++){const side=abs(n.getY(i))<.5;uv.setXY(i,side?(abs(n.getX(i))>.5?p.getZ(i):p.getX(i))/34+floor(x*3)/16:0,side?p.getY(i)/46:0)}b.applyMatrix4(new T.Matrix4().makeRotationY(ry).setPosition(x,0,z));geo.push(b)};
 for(let i=0;i<150;i++){const x=rr(-330,330),z=rr(-420,-235),near=1-min(1,abs(x+18)/230);let h=rr(14,46)+pow(rnd(),2.2)*95*(.35+near);if(abs(x+6)<27&&z>-345)continue;const a=rr(9,19),d=rr(9,18),ry=rr(-.3,.3);add(x,z,a,h,d,ry);if(h>55){add(x,z,a*.62,h*1.14,d*.62,ry);if(rnd()<.6)add(x,z,.9,h*1.34,.9,ry)}}
 for(let i=0;i<46;i++)add(rr(-320,320),rr(-232,-214),rr(9,24),rr(5,13),rr(7,12));
 const G=mergeGeometries(geo);const bm=new T.MeshStandardMaterial({color:'#6f93b8',roughness:.38,metalness:.25,emissiveMap:wt,emissive:'#ffffff',emissiveIntensity:0});g.add(new T.Mesh(G,bm));
 // the tall one: three lobes that step back as they climb
 const T1=[];let y=0;const N=26;for(let i=0;i<N;i++){const k=i/N,h=232/N*(1.18-.36*k);for(let j=0;j<3;j++){const r=10.5*(1-pow(k,1.15))*(((i+j)%3)?1:.86)+.9,a=j*2*PI/3+.5,c=new T.CylinderGeometry(r*.44,r*.44,h,14).translate(cos(a)*r*.62,y+h/2,sin(a)*r*.62);T1.push(c)}T1.push(new T.CylinderGeometry(3.6*(1-k)+.9,3.6*(1-k)+1,h,12).translate(0,y+h/2,0));y+=h}T1.push(new T.CylinderGeometry(.12,.9,44,8).translate(0,y+22,0));
 const bg=mergeGeometries(T1),bu=bg.attributes.uv,bp=bg.attributes.position;for(let i=0;i<bu.count;i++)bu.setXY(i,bu.getX(i)*1.25,bp.getY(i)/38);const km=new T.MeshStandardMaterial({color:'#a9c4df',roughness:.28,metalness:.3,emissiveMap:wt,emissive:'#ffe6c0',emissiveIntensity:0});const kh=new T.Mesh(bg,km);kh.position.set(-6,0,-318);kh.scale.set(1,.92,1);g.add(kh);
 g.add(terrain(760,260,60,16,(x,z)=>3.2*smooth(-122,-108,-z-0)-1.4+fbm(x*.04,z*.1,2)*1.2,(x,yy)=>C('#d9c19a').lerp(C('#b99c72'),fbm(x*.1,yy)),0,-330));
 const L=[];for(let i=0;i<(w.low?12:24);i++){const q=mergeGeometries(palm(9));L.push(at(q,rr(-190,190),2,rr(-212,-207),rnd()*6,rr(.8,1.25)))}
 // dhow with lateen sails
 const hull=new T.CylinderGeometry(2.6,1,13,14,8,false,0,PI);hull.rotateZ(PI/2);hull.rotateX(-PI/2);const hp=hull.attributes.position;for(let i=0;i<hp.count;i++){const x=hp.getX(i)/6.5;hp.setY(i,hp.getY(i)*(1-.25*x*x)+x*x*x*1.1+x*x*.9);hp.setZ(i,hp.getZ(i)*(1-pow(abs(x),3)*.94))}hull.computeVertexNormals();
 const dh=[paint(hull,'#6b4427',(x,yy,z,c)=>yy>.1?C('#8a5c35'):c)];const sail=(a,b,h,c)=>{const q=new T.PlaneGeometry(1,1,8,10),p=q.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v2=p.getY(i)+.5;p.setXYZ(i,mix(a+v2*b*.62,b,u*(1-v2)+v2)*1+0,v2*h+(1-v2)*u*.6,sin(u*PI)*sin(v2*2.4+.3)*1.5)}q.computeVertexNormals();return paint(q,c)};
 dh.push(at(cyl(.12,.18,13,6,'#4b3422'),.6,1,0,0,1,0,.12),at(sail(-6,5.4,11.5,'#f3e7cf'),0,2.2,0));const dhow=mesh(dh,{side:T.DoubleSide});dhow.position.set(30,.5,-66);dhow.rotation.y=-.35;dhow.scale.setScalar(1.35);g.add(dhow);
 g.add(mesh(L,{side:T.DoubleSide}));
 return{g,cam:[0,10,62],look:[-4,84,-300],view:0,best:18.3,water:'#0d4a63',cloud:.42,fog:.00125,wave:3.2,tick(t){dhow.position.y=.45+sin(t*.9)*.16;dhow.rotation.z=sin(t*.7)*.025;dhow.position.x=30-((t*.5)%70)+0},light(p,s,n){bm.emissiveIntensity=n*2.1;km.emissiveIntensity=n*2.5}}};
P.maldives=w=>{const g=new T.Group(),A=[],Lm=[];
 const isl=(x,z,r,h)=>g.add(terrain(r*2.6,r*2,64,50,(a,b)=>{const d=sqrt(a*a+b*b*1.8)/r+(fbm(a*.08+x,b*.08,3)-.45)*.5;return h*smooth(1.02,.35,d)-1.6*smooth(.7,1.15,d)},(a,y,b)=>C('#fbf0d9').lerp(C('#e8d3a8'),smooth(.6,-.6,y)).lerp(C('#5f8a48'),smooth(1.4,2.4,y+fbm(a*.2,b*.2,2)*.9)),x,z));
 isl(-92,-120,56,3.6);isl(120,-260,60,3.4);
 const n=w.low?26:52;for(let i=0;i<n;i++){const a=rnd()*2*PI,r=sqrt(rnd())*30;A.push(at(mergeGeometries(palm(10)),-92+cos(a)*r*1.15,2.4,-120+sin(a)*r*.7,rnd()*6,rr(.8,1.35)))}
 for(let i=0;i<14;i++){A.push(at(mergeGeometries(palm(10)),120+rr(-34,34),2.2,-260+rr(-16,16),rnd()*6,1.2))}
 const glow=[],wood='#8b6a49',villa=(x,z,ry)=>{const v=[at(box(8,.35,9.5,'#a98258'),0,2.7,0),at(box(5.8,2.9,5.6,'#ead9bd'),0,3.05,-.8),at(cone(5.7,4.1,4,'#8d7046'),0,5.9,-.8,PI/4),at(cone(2,1.6,4,'#75592f'),0,9.1,-.8,PI/4),at(box(2.6,.25,2.4,'#a98258'),4.7,1.3,2.4),at(box(.9,.3,2.2,'#fdfaf2'),-1.6,3.1,3.2),at(box(.9,.3,2.2,'#fdfaf2'),.2,3.1,3.2)];for(const a of[-3.4,3.4])for(const b of[-4,0,4])v.push(at(cyl(.17,.17,5,6,wood),a,-2.2,b));
   A.push(at(mergeGeometries(v),x,0,z,ry));Lm.push(at(paint(new T.PlaneGeometry(4.2,2.1).translate(0,4.3,2.04),'#ffc36e'),x,0,z,ry));Lm.push(at(paint(new T.PlaneGeometry(3.6,1.6).rotateY(PI/2).translate(2.93,4.3,-.8),'#ffc36e'),x,0,z,ry));glow.push([x,4,z])};
 const curve=new T.CatmullRomCurve3([V(-52,0,-112),V(-20,0,-96),V(16,0,-92),V(50,0,-104),V(78,0,-130)]);const pts=curve.getPoints(70);for(let i=0;i<70;i++){const a=pts[i],b=pts[i+1],l=a.distanceTo(b),r=-Math.atan2(b.z-a.z,b.x-a.x);A.push(at(box(l*1.06,.28,2.1,'#b08a60'),(a.x+b.x)/2,2.55,(a.z+b.z)/2,r));if(i%4==0){A.push(at(cyl(.14,.14,4.6,5,wood),a.x,-2,a.z+.8),at(cyl(.14,.14,4.6,5,wood),a.x,-2,a.z-.8))}}
 for(let i=0;i<9;i++){const p=curve.getPoint(.1+i*.105),s=i%2?1:-1;villa(p.x,p.z+(s>0?9.5:-9.5),s>0?rr(-.12,.12):PI)}
 // close by: a hammock deck and a leaning palm to frame the view
 A.push(at(mergeGeometries(palm(17)),-27,-.2,-20,.5,1.25));g.add(terrain(46,34,40,30,(a,b)=>2.2*smooth(1.05,.2,sqrt(a*a+b*b*2)/21)-1.1,(a,y)=>C('#fdf3df').lerp(C('#e6cf9f'),smooth(.5,-.5,y)),-36,-17));
 g.add(mesh(A,{side:T.DoubleSide}));const lm=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,side:T.DoubleSide});g.add(new T.Mesh(mergeGeometries(Lm),lm));const gl=w.glows(glow,'#ffb45e',17);g.add(gl);
 return{g,cam:[0,6,24],look:[4,7,-100],view:0,best:17.45,water:'#12b5bd',lagoon:1,cloud:.5,fog:.0011,wave:2.1,tick(){},light(p,s,n){lm.opacity=n;gl.material.opacity=n*.55}}};
P.kashmir=w=>{const g=new T.Group(),A=[],lm=[];
 g.add(terrain(1100,300,w.low?170:260,w.low?60:90,(x,z)=>{const d=smooth(150,-40,z);return -6+d*(14+ridge(x*.0062+3,z*.0062+2,7)*205*(.55+.45*smooth(-150,60,-z)))*(.72+.4*sin(x*.006+1.2))},rockSnow(46,'#3f6a44'),0,-430));
 g.add(terrain(1000,60,150,14,(x,z)=>smooth(30,2,z)*(5+fbm(x*.02,z*.05,4)*15)-1.2,(x,y,z)=>C('#4d7a3d').lerp(C('#8a8a42'),fbm(x*.05,z*.1,3)),0,-262));
 for(let i=0;i<(w.low?46:96);i++){const x=rr(-300,300);A.push(at(mergeGeometries(tree(rr(11,19),['#4f7f3a','#c98a2c','#d06a26','#6f8d37','#a9402b'][floor(rnd()*5)],rnd()<.5?.45:1)),x,1,rr(-252,-240),rnd()*6))}
 const gl=[];for(let i=0;i<9;i++){const x=-150+i*33+rr(-4,4),z=-214+rr(-3,3),c=['#8a5a34','#a06a3c','#74492b'][i%3];A.push(at(box(24,1.6,7,'#5a3a24'),x,-.2,z),at(box(21,4.4,6,c),x,1.4,z),at(box(23,.5,7.4,'#5a3a24'),x,5.8,z),at(cone(12,2.6,4,'#6b4a32'),x,6.2,z,PI/4,[1.15,1,.42]));for(let k=0;k<6;k++)lm.push(at(paint(new T.PlaneGeometry(1.7,1.9),'#ffc875'),x-8+k*3.2,3.6,z+3.06));for(let k=0;k<8;k++)A.push(at(box(.25,3.6,.25,'#e2c08d'),x-9.8+k*2.8,1.6,z+3.5));gl.push([x,3,z+4])}
 // shikara: long slim boat, carved canopy
 const shik=(c1,c2)=>{const h=new T.CylinderGeometry(1.15,.5,15,12,16,false,0,PI);h.rotateZ(PI/2);h.rotateX(-PI/2);const p=h.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/7.5,k=1-pow(abs(x),2.2);p.setY(i,p.getY(i)*.62*(.25+.75*k)+pow(abs(x),3)*1.5);p.setZ(i,p.getZ(i)*(.05+.95*k))}h.computeVertexNormals();
  const L=[paint(h,'#7a4a26',(x,y,z,c)=>y>-.05?C('#c08a4a'):c)];for(const x of[-2.1,2.1])for(const z of[-.8,.8])L.push(at(cyl(.06,.06,2.3,6,'#e9c46a'),x,.1,z));const r=new T.CylinderGeometry(1.25,1.25,5.2,14,1,true,-PI/2,PI);r.rotateZ(PI/2);r.scale(1,.42,1);const rf=r.attributes.position;L.push(at(paint(r,c1,(x)=>floor((x+9)*1.55)%2?C(c1):C(c2)),0,2.35,0));
  for(let i=0;i<14;i++)for(const z of[-1.22,1.22])L.push(at(paint(new T.ConeGeometry(.17,.36,4).rotateX(PI),'#d9a43b'),-2.4+i*.37,2.2,z));
  L.push(at(box(3.4,.5,1.3,'#b3202a'),0,.05,0),at(box(.35,1,1.3,'#d9a43b'),-1.7,.2,0));
  L.push(at(paint(new T.CapsuleGeometry(.28,.75,4,8),'#e8e0d0'),5.2,1.05,0),at(paint(new T.SphereGeometry(.2,10,8),'#8a5a3c'),5.2,1.85,0),at(cyl(.045,.045,3.4,5,'#a5794a'),5.5,-.6,.7,0,1,.5,.3),at(paint(new T.SphereGeometry(.36,8,6).scale(1,1.5,.2),'#c08a4a'),5.05,-.7,-.02+.75));return mesh(L,{side:T.DoubleSide})};
 const s1=shik('#e2b04a','#b3202a'),s2=shik('#c8202f','#f0d9a0'),s3=shik('#2f6f8f','#f0d9a0');s1.position.set(-7,.35,-19);s1.rotation.y=.42;s2.position.set(38,.3,-74);s2.rotation.y=-.5;s3.position.set(-52,.3,-110);s3.rotation.y=.2;g.add(s1,s2,s3);
 for(let i=0;i<(w.low?60:120);i++){const a=rr(-1,1),z=rr(-46,-4),x=(a<0?-1:1)*rr(13,42);A.push(at(paint(new T.CircleGeometry(rr(.5,1.1),14,0,5.7).rotateX(-PI/2),['#4c8a4a','#5c9a4f','#3e7a48'][i%3]),x,.16,z,rnd()*6));if(i%7==0){for(let k=0;k<7;k++)A.push(at(paint(new T.SphereGeometry(.16,6,5).scale(1,2.3,.6),'#f2a7bd'),x+cos(k*.9)*.2,.42,z+sin(k*.9)*.2,-k*.9,1,0,.5))}}
 g.add(mesh(A,{side:T.DoubleSide}));const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0});g.add(new T.Mesh(mergeGeometries(lm),m));const G=w.glows(gl,'#ffb45e',20);g.add(G);const mist=w.puffs(w.low?7:14,()=>V(rr(-260,260),rr(6,20),rr(-300,-225)),[70,130],.42);g.add(mist);
 return{g,cam:[0,4.2,8],look:[0,19,-140],view:0,best:7.6,water:'#1c5a63',cloud:.38,fog:.0009,wave:.75,tick(t){s1.position.y=.33+sin(t*.8)*.05;s1.rotation.z=sin(t*.6)*.012;s1.position.x=-7+sin(t*.05)*2.4;s2.position.x=38-(t*.35)%60;s3.position.x=-52+(t*.3)%70;mist.position.x=sin(t*.03)*22},light(p,s,n){m.opacity=n;G.material.opacity=n*.5}}};
P.bali=w=>{const g=new T.Group(),A=[],st='#8b8379';
 g.add(terrain(900,460,w.low?140:220,w.low?70:110,(x,z)=>{const d=sqrt(x*x+z*z*1.15),c=150*pow(max(0,1-d/265),1.75);const gul=ridge(Math.atan2(z,x)*3.2+5,d*.011,4);return c*(.86+.3*gul)-smooth(0,22,14-d)*9+fbm(x*.012,z*.012,4)*20-9},(x,y,z,n)=>C('#3d6b3a').lerp(C('#5a7f45'),fbm(x*.03,z*.03,3)).lerp(C('#6f6a78'),smooth(48,96,y+fbm(x*.05,z*.05,3)*24)),14,-390));
 // split gate: the same stepped tower, cut clean down the middle
 const half=s=>{const L=[];let y=0;const T0=[[6.6,1.6],[5.9,1.1],[5.2,4.6],[5.9,.55],[4.6,2.4],[5.1,.5],[3.8,2.0],[4.2,.45],[3.0,1.6],[3.4,.42],[2.25,1.35],[2.6,.38],[1.5,1.1],[1.8,.32],[.85,1],[1.05,.28],[.45,1.25]];T0.forEach(([wd,h],i)=>{const d=4.6-(i/T0.length)*2.7,cap=h<.62;L.push(at(box(wd,h,d+(cap?.5:0),cap?'#a79f94':st),s*(wd/2),y,0));if(cap){for(const dz of[-1,1])L.push(at(cone(.36,.95,4,'#a79f94'),s*(wd-.3),y+h,dz*(d/2)),at(cone(.3,.7,4,'#a79f94'),s*(wd*.55),y+h,dz*(d/2)))}if(!cap&&h>1.3&&i>1){L.push(at(box(wd*.42,h*.55,.3,'#c9b28a'),s*wd*.55,y+h*.2,d/2),at(box(wd*.24,h*.38,.4,'#a8412f'),s*wd*.55,y+h*.27,d/2))}y+=h});
   L.push(at(box(3,5.2,2.6,st),s*7.8,0,0),at(box(3.5,.5,3.1,'#a79f94'),s*7.8,5.2,0),at(cone(1.5,2.2,4,'#a79f94'),s*7.8,5.7,0,PI/4),at(box(13,3.3,1.5,'#7d766d'),s*15.5,0,0),at(box(13.4,.4,2,'#8f877d'),s*15.5,3.3,0));for(let k=0;k<5;k++)L.push(at(cone(.5,1.3,4,'#8f877d'),s*(10.4+k*2.6),3.7,0,PI/4));return L};
 const G=[];for(const s of[-1,1])half(s).forEach(q=>G.push(at(q,s*2.15,2.3,0)));
 for(let i=0;i<7;i++)G.push(at(box(9.6+i*.9,.34,1,i%2?'#8d857b':'#80786f'),0,2-i*.34,2.4+i*.85));G.push(at(box(52,2.3,9,'#7a736a'),0,0,-1.6));
 // guardians, umbrellas
 for(const s of[-1,1]){G.push(at(box(1.7,1.5,1.7,'#7a736a'),s*6.7,.2,6.5),at(paint(new T.SphereGeometry(.85,10,8).scale(1,1.15,.9),'#6b655e'),s*6.7,2.4,6.5),at(paint(new T.SphereGeometry(.55,10,8),'#6b655e'),s*6.7,3.7,6.5),at(cone(.5,.8,6,'#a79f94'),s*6.7,4,6.5),at(paint(new T.CylinderGeometry(.92,1.02,.95,12,1,true),'#e9e2d0',(x,y,z)=>(floor((x+9)*2.4)+floor((y+9)*2.4))%2?C('#f2ede0'):C('#26262a')),s*6.7,2.1,6.5));
  const um=(x,z,c)=>{G.push(at(cyl(.07,.07,7,6,'#d9a43b'),x,.2,z),at(paint(new T.ConeGeometry(1.7,.95,20,1,true),c),x,7.2,z),at(paint(new T.CylinderGeometry(1.7,1.7,.55,20,1,true),'#d9a43b'),x,6.55,z),at(cone(.16,.6,6,'#e9c46a'),x,7.6,z))};um(s*10.2,5.4,'#c8202f');um(s*13.6,4.6,'#f3e7cf');
  // penjor: tall bamboo that bows over
  const pc=new T.CatmullRomCurve3([V(0,0,0),V(0,8,0),V(-s*.7,13,.3),V(-s*3,15.4,.8),V(-s*4.6,13.6,1)]);G.push(at(paint(new T.TubeGeometry(pc,26,.1,6),'#d8c27a'),s*17.5,0,6));for(let k=0;k<12;k++){const p=pc.getPoint(.45+k*.045);G.push(at(paint(new T.PlaneGeometry(.35,1.3),k%2?'#e9d68a':'#c9b45a'),s*17.5+p.x,p.y-.6,6+p.z,k))}G.push(at(cone(.5,1.8,8,'#e9d68a'),s*17.5-s*4.6,11.6,7))}
 const gate=mesh(G,{side:T.DoubleSide});gate.position.set(0,0,-34);g.add(gate);
 for(let i=0;i<(w.low?20:40);i++){const s=i%2?1:-1;A.push(at(mergeGeometries(palm(11)),s*rr(20,95),.5,rr(-70,-42),rnd()*6,rr(.8,1.4)))}for(let i=0;i<(w.low?20:46);i++){const s=i%2?1:-1;A.push(at(mergeGeometries(tree(rr(7,13),['#2f6334','#3d7a3a','#4c8740'][i%3])),s*rr(14,110),.4,rr(-66,-45),rnd()*6))}
 for(let i=0;i<30;i++){const s=i%2?1:-1;A.push(at(paint(new T.SphereGeometry(rr(.3,.55),7,6),['#e0567a','#f2a33c','#f4f0e6'][i%3]),s*rr(9,22),2.6+rnd(),-31.6+rr(-.5,1)))}
 g.add(terrain(420,120,60,20,(x,z)=>smooth(58,44,z)*1.6-.9,()=>C('#4a7a3c'),0,-100));g.add(mesh(A,{side:T.DoubleSide}));const mist=w.puffs(w.low?8:16,()=>V(rr(-230,230),rr(14,48),rr(-260,-150)),[70,140],.5);g.add(mist);
 return{g,cam:[0,4.2,9],look:[0,11.5,-60],view:0,best:6.7,water:'#2a5560',cloud:.5,fog:.0013,wave:.32,tick(t){mist.position.x=sin(t*.04)*16},light(){}}};
P.georgia=w=>{const g=new T.Group(),A=[];
 g.add(terrain(1200,420,w.low?180:280,w.low?80:120,(x,z)=>{const d=sqrt((x-40)*(x-40)+z*z*.8),pk=175*pow(max(0,1-d/330),1.5);return -46+pk+ridge(x*.0072+9,z*.0072+1,7)*(105+pk*.45)*smooth(215,40,z)},rockSnow(20),0,-470));
 g.add(terrain(420,170,w.low?110:170,w.low?50:80,(x,z)=>{const a=(x+30)/150,b=(z+4)/62;return 24*Math.exp(-a*a*2.6-b*b*1.7)+fbm(x*.035,z*.035,5)*11-14-smooth(90,210,abs(x))*30},(x,y,z,n)=>C('#5c8436').lerp(C('#b59a3e'),smooth(.35,.75,fbm(x*.07+3,z*.07,4))).lerp(C('#3f6a30'),smooth(.45,.7,fbm(x*.3,z*.3,3))*.6).lerp(C('#77716a'),smooth(.86,.62,n)),0,-128));
 // the church on the ridge
 const s='#a8977e',r='#6d5a4c',L=[at(box(9,8,15,s),0,0,0),at(box(15,7,7,s),0,0,-1)];const roof=(a,h,d,x,y,z,ry)=>{const q=new T.Shape();q.moveTo(-a/2,0);q.lineTo(a/2,0);q.lineTo(0,h);const e=new T.ExtrudeGeometry(q,{depth:d,bevelEnabled:false}).translate(0,0,-d/2);L.push(at(paint(e,r),x,y,z,ry))};roof(10,3.4,15.8,0,8,0,0);roof(8,2.8,15.8,0,7,-1,PI/2);L.push(at(cyl(3.1,3.1,8,12,s),0,9,-1),at(cone(3.7,6.2,12,r),0,17,-1));for(let k=0;k<8;k++)L.push(at(box(.5,4,.3,'#3b332c'),cos(k*PI/4)*3.05,11.4,-1+sin(k*PI/4)*3.05,-k*PI/4+PI/2));L.push(at(box(.16,1.7,.16,'#c9a24a'),0,23.1,-1),at(box(1,.16,.16,'#c9a24a'),0,24,-1));
 for(let k=0;k<3;k++)L.push(at(box(.8,2.6,.2,'#3b332c'),0,2.6+0,7.55));L.push(at(box(5.6,10,5.6,s),-15,-1,6),at(cone(4.6,4.6,4,r),-15,11.6,6,PI/4),at(box(5.2,2.6,5.2,s),-15,9,6));for(const q of[-1,1])L.push(at(box(1.1,1.9,.3,'#3b332c'),-15+q*1.3,9.2,8.7));for(let k=0;k<16;k++)L.push(at(box(3.6,2.3,1,'#8d8069'),-24+k*3.3,-1.4+sin(k*.5)*.3,13+sin(k*.4),sin(k)*.08));
 const ch=mesh(L);ch.position.set(-26,12.2,-128);ch.rotation.y=.42;ch.scale.setScalar(.92);g.add(ch);
 for(let i=0;i<(w.low?40:90);i++){const x=rr(-30,40),z=rr(-26,-6);A.push(at(paint(new T.SphereGeometry(rr(.12,.24),6,5),['#e24a5c','#f7d25a','#f6f1ff','#a57be0'][i%4]),x,0,z))}
 g.add(w.puffs(w.low?16:34,()=>V(rr(-300,300),rr(-34,-8),rr(-330,-170)),[80,150],.8));const m2=w.puffs(w.low?5:10,()=>V(rr(60,210),rr(-20,2),rr(-160,-90)),[60,100],.6);g.add(m2);
 return{g,cam:[4,21,-34],look:[-12,33,-150],view:0,best:7.1,water:0,cloud:.34,fog:.00095,tick(t){m2.position.x=sin(t*.05)*20},light(){}}};
P.vietnam=w=>{const g=new T.Group(),A=[],K=[];
 const karst=(x,z,r,h)=>{const q=new T.IcosahedronGeometry(1,w.low?14:22),p=q.attributes.position,o=rr(0,90);for(let i=0;i<p.count;i++){let a=p.getX(i),y=p.getY(i),b=p.getZ(i);const an=Math.atan2(b,a),rad=sqrt(a*a+b*b),t=clamp((y+1)/2),R=pow(max(.0001,1-pow(abs(y),3.4)),.5)*(1-.32*t)*(1+(fbm(cos(an)*2.4+o,sin(an)*2.4+y*1.1+o,5)-.47)*1.15)*(1-.13*smooth(.1,.0,t-.32)),H=t*(1+(fbm(a*2.6+o,b*2.6,4)-.45)*.55);p.setXYZ(i,cos(an)*R*r*(rad>0?1:0),H*h*1.35-h*.34,sin(an)*R*r)}q.computeVertexNormals();const nn=q.attributes.normal,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i),n=nn.getY(i),f=fbm(p.getX(i)*.22+o,y*.16+p.getZ(i)*.2,4);const k=C('#8d8a80').lerp(C('#5d5a55'),smooth(.35,.62,f)).lerp(C('#c9a777'),smooth(.6,.8,f)*.6).lerp(C('#33602f').lerp(C('#5f8a3c'),fbm(p.getX(i)*.4,p.getZ(i)*.4,3)),smooth(.02,.34,n+(f-.45)*1.5)*smooth(1,4,y));if(y<1.1)k.multiplyScalar(.55);c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}q.setAttribute('color',new T.BufferAttribute(c,3));q.deleteAttribute('uv');K.push(at(q,x,0,z,rr(0,6)))};
 [[-62,-120,27,60],[-96,-150,30,44],[74,-140,30,74],[112,-165,34,52],[30,-250,30,58],[-28,-275,34,78],[-150,-250,42,66],[170,-270,46,80],[88,-330,40,62],[-90,-350,46,84],[0,-400,60,60],[230,-390,60,90],[-240,-380,60,80],[-39,-104,9,20],[57,-108,8,17],[150,-400,50,70]].forEach(a=>karst(...a));
 g.add(mesh(K));
 // junk with red battened sails
 const hull=new T.BoxGeometry(17,3.4,5.4,18,5,6),p=hull.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/8.5,y=(p.getY(i)+1.7)/3.4;p.setZ(i,p.getZ(i)*(1-pow(max(0,x),2.6)*.86)*(.6+.4*y)*(1-pow(max(0,-x),5)*.25));p.setY(i,p.getY(i)+pow(max(0,x),2.4)*1.5+pow(max(0,-x),2.2)*1.7)}hull.computeVertexNormals();
 const J=[paint(hull,'#6a3f22',(x,y,z,c)=>y>1.2?C('#9a6334'):c),at(box(8,1.9,4,'#a87240'),-2.6,1.7,0),at(box(8.7,.3,4.8,'#5a3720'),-2.6,3.6,0),at(box(4,1.5,3.3,'#a87240'),-5.3,3.9,0),at(box(4.6,.28,4,'#5a3720'),-5.3,5.4,0)];
 const sail=(x,y,wd,h)=>{const q=new T.PlaneGeometry(1,1,14,12),u=q.attributes.position,c=[];for(let i=0;i<u.count;i++){const a=u.getX(i)+.5,b=u.getY(i)+.5,W=wd*(1-.42*b)*(1+.12*sin(b*PI));u.setXYZ(i,(a-.32)*W+b*b*-1.2,b*h+a*(1-b)*-.4+a*b*1.8,sin(a*PI)*1.1+.22*sin(b*12*PI/2))}q.computeVertexNormals();J.push(at(paint(q,'#d23c2c',(a,b,z,k)=>k.offsetHSL(0,0,sin(b*4.4)*.035)),x,y,0,.32));for(let k=0;k<7;k++){const b=k/6,W=wd*(1-.42*b)*(1+.12*sin(b*PI));J.push(at(paint(new T.CylinderGeometry(.06,.06,W,5).rotateZ(PI/2+.04+b*.14).translate(W*.18-b*b*1.2,b*h+b*.8,.62),'#5a3720'),x,y,0,.32))}J.push(at(cyl(.13,.2,h+3.2,7,'#5a3720'),x,1.6,0))};
 sail(3.6,4.6,7.6,11);sail(-1.6,5.6,8.6,13);sail(-7,7,4.6,6.8);const junk=mesh(J,{side:T.DoubleSide});junk.position.set(9,.7,-54);junk.rotation.y=-.42;junk.scale.setScalar(1.12);g.add(junk);
 const small=[];for(const[x,z]of[[-26,-60],[34,-92],[-14,-120]]){const h=new T.SphereGeometry(1,12,8,0,2*PI,PI/2,PI/2).scale(2.7,.7,.75);small.push(at(paint(h,'#5a3a24'),x,.6,z,rnd()),at(paint(new T.CapsuleGeometry(.26,.6,3,8),'#34506b'),x,1.1,z),at(cone(.6,.36,12,'#e6d3a0'),x,1.65,z))}g.add(mesh(small));
 const G=w.glows([[5,4,-52],[1,5,-51]],'#ffb45e',14);g.add(G);const mist=w.puffs(w.low?7:15,()=>V(rr(-260,260),rr(5,18),rr(-300,-160)),[70,130],.42);g.add(mist);
 return{g,cam:[0,6.5,12],look:[0,17,-120],view:0,best:16.9,water:'#0f6f63',cloud:.5,fog:.0021,wave:1.2,tick(t){junk.position.y=.7+sin(t*.8)*.12;junk.rotation.z=sin(t*.6)*.016;junk.position.x=9+sin(t*.035)*6;mist.position.x=sin(t*.03)*20},light(p,s,n){G.material.opacity=n*.7}}};
export const PLACES=Object.keys(P);
/* ---------- the engine ---------- */
export function createWorld(canvas,o={}){
 const low=o.low??(matchMedia('(max-width:820px)').matches||(navigator.hardwareConcurrency||4)<=4);
 const R=new T.WebGLRenderer({canvas,antialias:!low||devicePixelRatio<2,powerPreference:'high-performance',preserveDrawingBuffer:!!o.keep});R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.92;
 let dpr=min(devicePixelRatio||1,low?1.5:1.75);R.setPixelRatio(dpr);
 const cam=new T.PerspectiveCamera(50,1,.5,1800),sky=makeSky(),puff=puffTex(),gt=glowTex(),cache={};
 const nrm=new T.TextureLoader().load(o.normals||'/assets/3d/water.jpg',t=>{t.wrapS=t.wrapT=T.RepeatWrapping;o.onTexture&&o.onTexture()});nrm.wrapS=nrm.wrapT=T.RepeatWrapping;
 const kit={low,puffs(n,pos,[a,b],op){const g=new T.Group();for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,opacity:op*rr(.6,1),depthWrite:false,fog:false,rotation:rr(-.3,.3)})),k=rr(a,b);s.scale.set(k*1.5,k*.72,1);s.position.copy(pos());g.add(s)}g.userData.puffs=1;return g},
  glows(l,c,s){const g=new T.BufferGeometry().setFromPoints(l.map(a=>V(...a)));return new T.Points(g,new T.PointsMaterial({map:gt,color:c,size:s,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}))}};
 function build(name){if(cache[name])return cache[name];seed=name.split('').reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)&0x7fffffff||7;const s=new T.Scene(),p=P[name](kit);s.add(p.g);const sun=new T.DirectionalLight('#fff',3),amb=new T.HemisphereLight('#fff','#888',1);const fill=new T.DirectionalLight('#fff',1);fill.position.set(-40,60,120);p.fill=fill;s.add(sun,amb,fill);s.fog=new T.FogExp2('#fff',p.fog||0);const S=sky;p.scene=s;p.sun=sun;p.amb=amb;p.name=name;
  if(p.water){const wm=new Water(new T.PlaneGeometry(2400,2400),{textureWidth:low?256:512,textureHeight:low?256:512,waterNormals:nrm,sunDirection:V(0,1,0),sunColor:0xffffff,waterColor:p.water,distortionScale:p.wave,fog:true});wm.rotation.x=-PI/2;wm.position.y=0;wm.material.uniforms.size.value=p.wave<1?2.2:1.35;p.sea=wm;s.add(wm)}
  return cache[name]=p}
 let cur=null,hour=12,px=0,py=0,tx=0,ty=0,dolly=0,run=false,vis=true,last=0,t=0,raf=0,slow=0,frames=0;
 const sd=V(0,1,0),md=V(.36,.42,-.8).normalize();
 function sunAt(h,sr=6,ss=18){let e,a;if(h>=sr&&h<=ss){const k=(h-sr)/(ss-sr);e=sin(k*PI)*62;a=mix(-1,1,k)}else{const n=24-(ss-sr),k=((h-ss+24)%24)/n;e=-sin(k*PI)*42;a=k<.5?1+k:-1-(1-k)}return[e,a]}
 function light(){if(!cur)return;const sr=cur.sr||6.2,ss=cur.ss||18.1,[e,a]=sunAt(hour,sr,ss),[,ba]=sunAt(cur.bh??cur.best,sr,ss);const az=(a-ba)*1.25+(ba<0?-.3:.3),el=e*PI/180;sd.set(sin(az)*cos(el),sin(el),-cos(az)*cos(el)).normalize();const p=palette(e),n=smooth(1.5,-7,e);
  const u=sky.material.uniforms;u.top.value.copy(p.top);u.mid.value.copy(p.mid);u.hor.value.copy(p.hor);u.sunC.value.copy(p.light);u.sun.value.copy(sd);u.moon.value.copy(md);u.night.value=n;u.cl.value=cur.cloud;
  cur.scene.fog.color.copy(p.hor).lerp(p.mid,.28);const ls=n>.6?md:sd;cur.sun.position.copy(ls).multiplyScalar(200);cur.sun.position.y=max(cur.sun.position.y,18);cur.sun.position.z+=n>.6?0:95;cur.sun.color.copy(p.light);cur.sun.intensity=p.power;cur.amb.color.copy(p.mid).lerp(C('#ffffff'),.42);cur.amb.groundColor.copy(p.hor).multiplyScalar(.55);cur.amb.intensity=p.amb*2.3;cur.fill.color.copy(p.light).lerp(C('#ffffff'),.45);cur.fill.intensity=mix(1.55,.28,n)*(p.power>2?1:.8);
  if(cur.sea){const w=cur.sea.material.uniforms;w.sunDirection.value.copy(n>.6?md:sd);w.sunColor.value.copy(p.light).multiplyScalar(n>.6?.25:.75);w.waterColor.value.copy(C(cur.water)).multiplyScalar(mix(.1,cur.lagoon?1.5:.8,smooth(-8,25,e)))}
  cur.g.traverse(q=>{if(q.isSprite)q.material.color.copy(p.hor).lerp(C('#ffffff'),.35*(1-n)).multiplyScalar(mix(1,.42,n))});cur.light(p,sd,n)}
 function frame(now){raf=run?requestAnimationFrame(frame):0;const dt=min(.05,(now-last)/1000||.016);
  if(last&&now-last<400){slow=slow*.95+(now-last)*.05;if(++frames>50&&slow>30&&dpr>.75){dpr=max(.75,dpr*.8);R.setPixelRatio(dpr);frames=0}}last=now;if(!vis||!cur)return;t+=dt;px+=(tx-px)*.05;py+=(ty-py)*.05;draw()}
 function draw(){const c=cur.cam,l=cur.look,k=1-dolly,s=size.a<1?1.0:1;cam.position.set(c[0]+px*3.2,c[1]+py*.9+sin(t*.35)*.12,c[2]+k*14*(cur.name==='flight'?0:1));const yaw=-px*.42,dx=l[0]-c[0],dz=l[2]-c[2];cam.lookAt(c[0]+dx*cos(yaw)-dz*sin(yaw),l[1]+py*8,c[2]+dx*sin(yaw)+dz*cos(yaw));const vw=canvas.width,vh=canvas.height;if(size.a<.8&&cur.name!=='flight')cam.setViewOffset(vw,vh,0,vh*.17,vw,vh);else if(cam.view)cam.clearViewOffset();cam.updateMatrixWorld();sky.position.copy(cam.position);sky.material.uniforms.t.value=t;cur.tick(t);if(cur.sea)cur.sea.material.uniforms.time.value=t*(cur.wave<1?.28:.5);R.render(cur.scene,cam)}
 const size={a:1};
 const api={places:PLACES,
  go(name,h,info={}){const p=build(name);Object.assign(p,info);if(cur!==p){cur=p;p.scene.add(sky);dolly=0}const b=p.sr?p.sr+(p.best-6.2)/11.9*(p.ss-p.sr):p.best;p.bh=b;hour=h??b;light();if(!run)draw();return b},
  prepare(name){const n=!cache[name],p=build(name);if(n)R.compile(p.scene,cam);return p},
  hour(h){hour=h;light();if(!run)draw()},look(x,y){tx=clamp(x,-1,1);ty=clamp(y,-1,1)},dolly(d){dolly=d},
  resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;size.a=w/h;cam.aspect=w/h;cam.fov=size.a<.8?66:size.a<1.3?56:46;cam.updateProjectionMatrix();R.setSize(w,h,false);if(cur&&!run)draw()},
  start(){if(!run){run=true;last=0;raf=requestAnimationFrame(frame)}},stop(){run=false;cancelAnimationFrame(raf)},still(tt){t=tt??t;px=tx;py=ty;draw()},get now(){return cur&&cur.name}};
 api.resize();return api}
