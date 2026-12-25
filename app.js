const T=THREE,main=document.querySelector('main');
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;main.prepend(R.domElement);
const S=new T.Scene();S.background=new T.Color(0x02040c);
const C=new T.PerspectiveCamera(36,1,.1,300);
let seed=7;const rnd=(a=1,b=0)=>{seed=(seed*16807)%2147483647;return b+(seed/2147483647)*(a-b)};
// reflejos
const env=new T.Scene();env.background=new T.Color(0x151008);
[[0xfff0c8,6,8,5],[0xffb53a,-8,3,3],[0x2a5cff,4,1,-8],[0xffffff,0,10,0],[0xffd27a,-3,0,9]].forEach(([c,x,y,z])=>{const m=new T.Mesh(new T.SphereGeometry(2),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);env.add(m)});
S.environment=new T.PMREMGenerator(R).fromScene(env,.04).texture;
S.add(new T.HemisphereLight(0x8899cc,0x201405,.45));
[[0xffe0a8,1.3,5,9,7],[0x3b66ff,.8,-7,4,-4]].forEach(([c,i,x,y,z])=>{const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);S.add(l)});
const std=(color,metalness,roughness,o={})=>new T.MeshStandardMaterial({color,metalness,roughness,...o});
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
const glit=tex(256,256,(g,w)=>{g.fillStyle='#b88a2c';g.fillRect(0,0,w,w);for(let i=0;i<9000;i++){g.fillStyle=['#fff3b0','#e0b344','#7a5512','#ffd766'][i%4];g.fillRect(rnd(w),rnd(w),2,2)}});glit.wrapS=glit.wrapT=T.RepeatWrapping;
const gold=std(0xffffff,.8,.3,{map:glit,bumpMap:glit,bumpScale:.02,side:2}),shiny=std(0xffc95a,1,.14),blue=std(0x0b3fae,.85,.12),navy=std(0x071d5c,.35,.35),silver=std(0xd8d2c4,1,.1);
const glow=tex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.2,'#ffd36a');r.addColorStop(1,'#0000');g.fillStyle=r;g.fillRect(0,0,64,64)});
const tree=new T.Group();S.add(tree);
const add=(geo,mat,x=0,y=0,z=0,p=tree)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m};
const H=8,rad=y=>2.75*(1-(y-.6)/(H-.3))+.12;
add(new T.CylinderGeometry(.12,.25,H,10),std(0x2b1a0c,0,1),0,H/2);
// ramas y agujas
const N=46000,needle=new T.ConeGeometry(.011,.27,3);needle.translate(0,.135,0);
const nd=new T.InstancedMesh(needle,std(0xffffff,.15,.65),N),o=new T.Object3D(),col=new T.Color(),up=new T.Vector3(0,1,0),v=new T.Vector3();
let n=0;const BR=330;
for(let b=0;b<BR;b++){const y=.65+(H-1.1)*Math.pow(b/BR,1.12),a=b*2.39996,L=rad(y)*rnd(1.08,.85);
for(let i=0;i<N/BR|0;i++){const t=Math.sqrt(rnd(1,.04)),x=L*t;o.position.set(Math.cos(a)*x,y+.28*t*t-.18*t+rnd(.07,-.07),Math.sin(a)*x);
v.set(Math.cos(a)+rnd(1.3,-1.3),rnd(1,-.6),Math.sin(a)+rnd(1.3,-1.3)).normalize();o.quaternion.setFromUnitVectors(up,v);o.scale.setScalar(rnd(1.25,.7));o.updateMatrix();nd.setMatrixAt(n,o.matrix);
nd.setColorAt(n++,t>.9&&rnd()>.6?col.set(0xb8ad6a):col.setHSL(rnd(.34,.27),.6,rnd(.12,.04)))}}
nd.count=n;tree.add(nd);
const at=(y,a,k=1)=>[Math.cos(a)*rad(y)*k,y,Math.sin(a)*rad(y)*k];
function sprite(p,s,parent=tree){const m=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false}));m.position.set(...p);m.scale.setScalar(s);parent.add(m);return m}
const luces=[];for(let i=0;i<300;i++){const y=.7+(H-1.2)*(1-Math.sqrt(rnd()));luces.push(sprite(at(y,i*2.4,rnd(1.05,.82)),rnd(.36,.18)))}
// cinta dorada en espiral
{const P=[],U=[],I=[],M=600;for(let i=0;i<=M;i++){const t=i/M,y=1.1+t*6,a=t*Math.PI*2*4.3;for(const s of[-1,1]){const yy=y+s*.13;P.push(...at(y,a,1.03-s*.02).map((q,j)=>j==1?yy:q));U.push(t*50,(s+1)/2)}if(i<M){const k=i*2;I.push(k,k+2,k+1,k+1,k+2,k+3)}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();add(g,gold)}
// esferas: azul, dorada, rayada
const stripes=tex(8,256,g=>{g.fillStyle='#0a3290';g.fillRect(0,0,8,256);g.fillStyle='#e6b84a';for(let y=40;y<230;y+=34)g.fillRect(0,y,8,9)});
const kinds=[blue,gold,std(0xffffff,.7,.2,{map:stripes}),shiny],ball=new T.SphereGeometry(1,40,28),cap=new T.CylinderGeometry(.35,.35,.3,12);
for(let i=0;i<58;i++){const y=.9+5.9*(1-Math.sqrt(rnd(1,.02))),r=rnd(.26,.17),m=add(ball,kinds[i%4],...at(y,i*2.39996+1,1.02));m.scale.set(r,i%4==2?r*1.2:r,r);add(cap,shiny,0,1,0,m)}
// flores metálicas
const petal=new T.ConeGeometry(.035,.3,4);petal.translate(0,.15,0);
for(let i=0;i<26;i++){const y=1.2+5.6*rnd(),a=i*2.39996+2.5,f=new T.Group();f.position.set(...at(y,a,1.07));f.rotation.y=Math.PI/2-a;tree.add(f);
for(let k=0;k<16;k++){const m=add(petal,shiny,0,0,0,f);m.rotation.z=k*Math.PI/8;m.rotation.x=.3}add(ball,gold,0,0,.04,f).scale.setScalar(.07)}
// polaroids
// cada polaroid toma la proporción de su foto: sin deformar ni recortar
function ponerFoto(m,src,listo){const im=new Image();im.onload=()=>{const ar=im.width/im.height,iw=Math.sqrt(.26*ar),ih=iw/ar,W=iw+.05,H2=ih+.17,px=600;
m.material.map=tex(Math.round(W*px),Math.round(H2*px),(g,w,h)=>{g.fillStyle='#f3ecda';g.fillRect(0,0,w,h);g.drawImage(im,.025*px,.025*px,iw*px,ih*px)});
m.material.needsUpdate=true;m.geometry.dispose();m.geometry=new T.PlaneGeometry(W,H2);if(listo)listo()};im.src=src}
const fotos=[],plane=new T.PlaneGeometry(.55,.645);
for(let i=0;i<24;i++){const y=1.15+5.2*(i/23),a=i*2.39996,m=add(plane,std(0xffffff,0,.65,{emissive:0x222222,side:2,envMapIntensity:.3}),...at(y,a,1.13));
for(let k=0;k<100;k++)rnd();// mantiene igual la ubicación del resto de los adornos
m.material.emissive.set(0x0c0a06);m.rotation.order='YXZ';m.rotation.set(-.1,Math.PI/2-a,rnd(.2,-.2));fotos.push(m);ponerFoto(m,FOTOS[i%FOTOS.length])}
document.querySelector('#f').onchange=e=>{const fs=[...e.target.files];if(!fs.length)return;fotos.forEach((m,i)=>{const u=URL.createObjectURL(fs[i%fs.length]);ponerFoto(m,u,()=>URL.revokeObjectURL(u))})};
// estrella 77
{const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.25:.62;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
const g=new T.ExtrudeGeometry(s,{depth:.1,bevelThickness:.03,bevelSize:.02});g.translate(0,0,-.05);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*2);add(g,gold,0,H+.25);
const num=tex(256,128,c=>{c.font='bold 100px Cartel,Georgia';c.textAlign='center';c.fillStyle='#0b1f5e';c.fillText('77',128,100)});
for(const k of[1,-1]){const m=add(new T.PlaneGeometry(.56,.28),new T.MeshBasicMaterial({map:num,transparent:true}),0,H+.22,.11*k);if(k<0)m.rotation.y=Math.PI}}
// regalos
const box=new T.BoxGeometry(1,1,1),loop=new T.TorusGeometry(.17,.055,8,28);
[[-2.5,.7,.9,1,.9],[-1.6,1.9,.6,.55,.6],[-3.3,-.5,.7,1.7,.7],[2.4,1,1.4,.55,1],[3.2,-.3,.7,1.2,.7],[1.5,1.9,.65,.7,.55],[-1.7,-1.9,1.3,.8,1],[1.8,-1.8,.8,1.4,.8],[.1,-2.5,1.5,.6,.9],[-3.4,1.4,.9,.45,.9]].forEach(([x,z,w,h,d],i)=>{
const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rnd(.6,-.6);S.add(g);const paper=i%2?gold:navy,tape=i%2?blue:gold;
add(box,paper,0,h/2,0,g).scale.set(w,h,d);add(box,paper,0,h-.07,0,g).scale.set(w+.07,.16,d+.07);
add(box,tape,0,h/2+.02,0,g).scale.set(.15,h+.05,d+.1);add(box,tape,0,h/2+.02,0,g).scale.set(w+.1,h+.04,.15);
for(const s of[-1,1]){const l=add(loop,tape,s*.15,h+.15,0,g);l.rotation.set(.5,0,s*-.6);l.scale.set(1.2,.8,1.6);const c=add(box,tape,s*.2,h+.05,.17,g);c.scale.set(.1,.02,.36);c.rotation.y=s*.7}add(ball,tape,0,h+.07,0,g).scale.setScalar(.08)});
// copas y esferas del piso
// trofeos: recortes de las fotografías (Copa Argentina, Sudamericana, Liga)
[[-1.45,3.2,1.85],[0,3.55,2.25],[1.45,3.15,2.15]].forEach(([x,z,h],i)=>{const t=new T.TextureLoader().load(COPAS[i],t=>{const w=h*t.image.width/t.image.height;
add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.1,color:0xe6dccb,toneMapped:false}),x,h/2,z,S)});t.encoding=T.sRGBEncoding;t.anisotropy=8});
for(let i=0;i<26;i++){const r=rnd(.19,.1);add(ball,[shiny,gold,blue,silver][i%4],rnd(2.6,-2.6),r,rnd(3.9,1.9),S).scale.setScalar(r)}
add(new T.CircleGeometry(5,64),std(0x02061a,.2,.8),0,-.01,0,S).rotation.x=-Math.PI/2;
// fuegos artificiales
const fw=[];let next=0;
function burst(){const n=170,P=new Float32Array(n*3),V=[],z=rnd(-25,-55),c=[0x3f7bff,0xffc634,0xffffff][Math.random()*3|0];
const x=(Math.random()-.5)*(-z+15)*1.1*Math.min(C.aspect+.2,1.6),y=4+Math.random()*13;
for(let i=0;i<n;i++){P.set([x,y,z],i*3);v.randomDirection().multiplyScalar(2+Math.random()*3);V.push(v.clone())}
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));const m=new T.Points(g,new T.PointsMaterial({color:c,size:.6,map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));S.add(m);fw.push({m,V,t:0})}
// cámara e interacción
let dist,ty=4,goal={d:0,y:4},full,paused=false,hold=0;
const reset=()=>{goal={d:full,y:3.9}};
new ResizeObserver(()=>{const w=main.clientWidth,h=main.clientHeight;R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix();full=Math.max(16,9/(.65*C.aspect))+2;reset();dist=dist||full}).observe(main);
const zoom=k=>goal.d=T.MathUtils.clamp(goal.d*k,4.5,full*1.15),el=R.domElement,pts=new Map();let moved=0,pinched=false,vel=0,auto=0;
const teclas=new Set();
const soltar=d=>{if(teclas.delete(d))hold=2};
addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();teclas.add(d)}});
addEventListener('keyup',e=>soltar({ArrowLeft:-1,ArrowRight:1}[e.key]));
addEventListener('blur',()=>teclas.clear());
document.querySelectorAll('.g').forEach(b=>{const d=+b.dataset.d;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);teclas.add(d)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>soltar(d);b.onclick=e=>{if(!e.detail){tree.rotation.y+=d*.15;hold=2}};b.oncontextmenu=e=>e.preventDefault()});
el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false});
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);if(!pts.size){moved=0;pinched=false}pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size>1)pinched=true};
el.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];
if(pts.size==2){const q=[...pts].find(([k])=>k!=e.pointerId)[1];zoom(Math.hypot(p[0]-q[0],p[1]-q[1])/Math.max(1,Math.hypot(e.clientX-q[0],e.clientY-q[1])));moved=99}
else if(!pinched){tree.rotation.y+=dx*.007;goal.y=T.MathUtils.clamp(goal.y+dy*goal.d*.0012,1,8);moved+=Math.abs(dx)+Math.abs(dy);hold=2}
pts.set(e.pointerId,[e.clientX,e.clientY])};
el.onpointerup=e=>{pts.delete(e.pointerId);hold=2;if(moved<8){const b=el.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},C);
const h=ray.intersectObjects(tree.children.filter(m=>m.isMesh&&!m.isInstancedMesh),true)[0];if(h)goal.y=h.point.y;zoom(goal.d<full*.45?full/goal.d:.55)}};
el.onpointercancel=e=>pts.delete(e.pointerId);
document.querySelector('#r').onclick=reset;
document.querySelector('#p').onclick=e=>{paused=!paused;e.target.textContent=paused?'Reanudar giro':'Pausar giro'};
const clock=new T.Clock();
R.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime,k=1-Math.exp(-dt*5);
dist+=(goal.d-dist)*k;ty+=(goal.y-ty)*k;C.position.set(0,ty+dist*.08,dist);C.lookAt(0,ty,0);
let dir=0;teclas.forEach(d=>dir+=d);vel+=(dir*1.3-vel)*(1-Math.exp(-dt*10));tree.rotation.y+=vel*dt;
hold-=dt;auto=!paused&&hold<0&&!pts.size&&!teclas.size&&goal.d>full*.6?Math.min(1,auto+dt*.6):0;tree.rotation.y+=dt*.16*auto;
luces.forEach((l,i)=>l.material.opacity=.75+.25*Math.sin(t*2+i*1.7));
if(t>next){burst();next=t+.7+Math.random()*1.1}
for(let i=fw.length;i--;){const f=fw[i],P=f.m.geometry.attributes.position;f.t+=dt;
f.V.forEach((u,j)=>{u.multiplyScalar(1-dt*1.1);u.y-=dt*.9;P.setXYZ(j,P.getX(j)+u.x*dt,P.getY(j)+u.y*dt,P.getZ(j)+u.z*dt)});P.needsUpdate=true;f.m.material.opacity=.85*Math.max(0,1-f.t/2.4);
if(f.t>2.4){S.remove(f.m);f.m.geometry.dispose();f.m.material.dispose();fw.splice(i,1)}}
R.render(S,C)});
