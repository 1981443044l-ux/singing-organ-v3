import * as THREE from 'three';
import {OrbitControls} from './OrbitControls.js';
import {CanvasFallback} from './fallback.js';
const el=id=>document.getElementById(id), holder=el('canvas');
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch(e){renderer=new CanvasFallback();document.querySelector('.model-tag').textContent='V3 · 兼容渲染';document.querySelector('.view').classList.add('compat');}
// Keep the original desktop quality; reduce GPU fill-rate on touch devices.
const mobileQuality=matchMedia('(pointer: coarse)').matches || Math.min(window.innerWidth,window.innerHeight)<600;
const maxRenderRatio=Math.min(devicePixelRatio,mobileQuality?1.25:1.7);
renderer.setPixelRatio(maxRenderRatio);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.outputColorSpace=THREE.SRGBColorSpace;holder.appendChild(renderer.domElement);
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(36,1,.1,160), controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.dampingFactor=.08;controls.minDistance=11;controls.maxDistance=53;controls.maxPolarAngle=Math.PI*.49;controls.minPolarAngle=.19;controls.enablePan=true;
const defaultTarget=new THREE.Vector3(0,5.7,0), defaultPos=new THREE.Vector3(20.0,18.4,25.0);
function home(){controls.target.copy(defaultTarget);camera.position.copy(defaultPos);controls.update();el('follow').checked=false;}
home();
const ambient=new THREE.HemisphereLight(0xfff7ed,0xb99573,1.65);scene.add(ambient);
const key=new THREE.DirectionalLight(0xfff4e5,3.1);key.position.set(-12,23,14);key.castShadow=true;key.shadow.mapSize.set(mobileQuality?1024:2048,mobileQuality?1024:2048);key.shadow.camera.left=-16;key.shadow.camera.right=16;key.shadow.camera.top=17;key.shadow.camera.bottom=-17;key.shadow.bias=-.0005;key.shadow.normalBias=.02;scene.add(key);
const fill=new THREE.DirectionalLight(0xddeaff,1.65);fill.position.set(14,12,-8);scene.add(fill);
const mat=(c,r=.65,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
let seed=347;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
if(renderer.isWebGLRenderer){
 const env=texture(512,256,(c,w,h)=>{c.fillStyle='#b3b2b1';c.fillRect(0,0,w,h);let sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#fff4e3');sky.addColorStop(.48,'#c7c5c1');sky.addColorStop(.62,'#a19b90');sky.addColorStop(1,'#655b54');c.fillStyle=sky;c.fillRect(0,0,w,h);for(let [x,y,ww,hh] of [[40,28,92,87],[245,35,70,117],[405,15,29,80]]){c.fillStyle='#fffdf8';c.fillRect(x,y,ww,hh);}});env.mapping=THREE.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=.62;
}
const woodTex=texture(128,512,(c,w,h)=>{let gr=c.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#b68149');gr.addColorStop(.4,'#e1b783');gr.addColorStop(1,'#bd8a56');c.fillStyle=gr;c.fillRect(0,0,w,h);for(let i=0;i<600;i++){let x=rnd()*w,drift=(rnd()-.5)*12;c.strokeStyle=i%4?'rgba(89,48,20,.13)':'rgba(255,241,202,.30)';c.lineWidth=.35+rnd()*.9;c.beginPath();c.moveTo(x,-5);c.bezierCurveTo(x+drift,100,x-drift,320,x+drift*.2,520);c.stroke()}});
const deckTex=texture(768,768,(c,w,h)=>{c.fillStyle='#c28c53';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=31)for(let x=-250;x<w;x+=250){let xx=x+(Math.floor(y/31)%3)*83;c.fillStyle=['#bc8550','#d7a46d','#c69560','#ce9c66','#d8ad78'][Math.floor(rnd()*5)];c.fillRect(xx,y,249,30);for(let i=0;i<10;i++){c.strokeStyle='rgba(115,65,32,.12)';c.beginPath();let yy=y+rnd()*30;c.moveTo(xx,yy);c.lineTo(xx+249,yy+(rnd()-.5)*2);c.stroke()}}});
const wood=new THREE.MeshStandardMaterial({map:woodTex,roughness:.68,color:0xf5ddbb}), red=mat(0x9f2527,.46), redBright=mat(0xd43e32,.47), blue=mat(0x125eab,.45), yellow=mat(0xf4c32b,.56), ivory=mat(0xf7f1e2,.46), gray=mat(0xc4c8c5,.36,.68), railMat=mat(0xc1c7c9,.27,.76), dark=mat(0x303132,.65), brass=mat(0xc9a256,.31,.64), turquoise=mat(0x35adc2,.58), edgeWood=mat(0xc39563,.48);
const boltMat=mat(0x655a4a,.35,.65), deckMat=new THREE.MeshStandardMaterial({map:deckTex,roughness:.62,color:0xffe7c9});
const root=new THREE.Group();scene.add(root);
const cube=new THREE.BoxGeometry(1,1,1), cyl=new THREE.CylinderGeometry(1,1,1,12), sphere=new THREE.SphereGeometry(1,28,20);
function mesh(g,m,p,parent=root){let o=new THREE.Mesh(g,m);if(p)o.position.copy(p);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
const v=(x,y,z)=>new THREE.Vector3(x,y,z);
function box(x,y,z,w,h,d,m=wood,parent=root){let o=mesh(cube,m,v(x,y,z),parent);o.scale.set(w,h,d);return o}
function beam(a,b,w=.19,d=w,m=wood,parent=root){let dir=b.clone().sub(a);let o=box(...a.clone().add(b).multiplyScalar(.5).toArray(),w,dir.length(),d,m,parent);o.quaternion.setFromUnitVectors(v(0,1,0),dir.normalize());return o}
function rod(a,b,r,m=railMat,parent=root){let dir=b.clone().sub(a),o=mesh(cyl,m,a.clone().add(b).multiplyScalar(.5),parent);o.scale.set(r,dir.length(),r);o.quaternion.setFromUnitVectors(v(0,1,0),dir.normalize());return o}
function ring(x,y,z,R,r,m,parent=root){let o=mesh(new THREE.TorusGeometry(R,r,8,36),m,v(x,y,z),parent);o.rotation.x=Math.PI/2;return o}
const base=mesh(new THREE.CylinderGeometry(7.24,7.38,.24,96),edgeWood,v(0,-.15,0));base.receiveShadow=true;
const deck=mesh(new THREE.CylinderGeometry(7.22,7.22,.035,96),deckMat,v(0,-.015,0));deck.userData.deck=true;
mesh(new THREE.CylinderGeometry(7.38,7.48,.11,96),mat(0x95613c,.50),v(0,-.325,0));
mesh(new THREE.CylinderGeometry(7.48,7.35,.16,96),edgeWood,v(0,-.46,0));
ring(0,-.371,0,7.43,.023,brass);ring(0,-.18,0,7.34,.024,mat(0xe6b77d,.48));
for(let k=0;k<48;k++){let a=k*Math.PI/24;let o=box(7.36*Math.cos(a),-.21,7.36*Math.sin(a),.012,.10,.045,mat(0x956538,.75));o.rotation.y=-a;}
const floor=mesh(new THREE.PlaneGeometry(180,180),new THREE.ShadowMaterial({opacity:.25}),v(0,-.57,0),scene);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.castShadow=false;
const contactTex=texture(256,256,(c,w,h)=>{let g=c.createRadialGradient(w/2,h/2,w*.16,w/2,h/2,w/2);g.addColorStop(0,'rgba(75,43,24,0.45)');g.addColorStop(.55,'rgba(75,43,24,0.27)');g.addColorStop(1,'rgba(75,43,24,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
const contact=mesh(new THREE.PlaneGeometry(19.5,19.5),new THREE.MeshBasicMaterial({map:contactTex,transparent:true,depthWrite:false}),v(.3,-.575,.25),scene);contact.rotation.x=-Math.PI/2;contact.castShadow=false;contact.userData.contact=true;

// Original geometric artwork loosely based on the visual language, not a reproduction of the panels.
function panelTex(cyan,variant){return texture(256,384,(c,w,h)=>{
 c.fillStyle=cyan?'#75cad4':'#eee9dc';c.fillRect(0,0,w,h);
 const triangle=(a,b,d,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.closePath();c.fill()};
 if(variant===2){triangle([0,h],[w,h],[w*.65,0],'#282c2c');triangle([w*.31,h*.53],[w*.61,h*.75],[w*.59,h*.29],'#ed8c30');}
 else if(variant===3){triangle([0,0],[w,h],[0,h],'#282c2c');triangle([w*.16,h*.3],[w*.7,h*.56],[w*.23,h*.82],'#e88b32');}
 else{for(let j=0;j<5;j++){let x=j*58-10;triangle([x,h],[x+46,h],[x+47,35+j*54],'#24292b');triangle([x+6,185+j*23],[x+54,135+j*36],[x+55,207+j*30],'#e98931');triangle([x+3,h],[x+15,h],[x+7,90+j*9],'#fcf5e9');}}
 for(let x=0;x<w;x+=11){let g=c.createLinearGradient(x,0,x+11,0);g.addColorStop(0,'rgba(0,0,0,.22)');g.addColorStop(.26,'rgba(255,255,255,.28)');g.addColorStop(.62,'rgba(255,255,255,.04)');g.addColorStop(1,'rgba(0,0,0,.14)');c.fillStyle=g;c.fillRect(x,0,11,h)}
 for(let y=12;y<h;y+=45)for(let x=15;x<w;x+=41){c.fillStyle='#84524a';c.beginPath();c.arc(x,y,1.7,0,Math.PI*2);c.fill()}
})}
const panels=[0,1,2,3].map(k=>new THREE.MeshStandardMaterial({map:panelTex(k%2,k),roughness:.66,side:THREE.DoubleSide}));
function panel(x,y,z,w,h,rotation,variant,parent=root){let o=mesh(new THREE.PlaneGeometry(w,h,1,1),panels[variant%4],v(x,y,z),parent);o.rotation.y=rotation;return o}
function diagonal(q,half,y0,y1,slope,strip=true){let A=v(-half+.12,y0+.15,0),B=v(half-.12,y1-.15,0);if(slope<0){A.x*=-1;B.x*=-1;}beam(A,B,.24,.21,wood,q);if(strip){let a=A.clone().add(v(0,0,.15)),b=B.clone().add(v(0,0,.15)),o=beam(a,b,.38,.087,blue,q);let len=a.distanceTo(b),g=new THREE.Group();g.position.copy(o.position);g.quaternion.copy(o.quaternion);q.add(g);for(let j=-len/2+.045;j<len/2;j+=.10)box(0,j,.058,.39,.026,.045,blue,g);}}
function portal(cx,cz,half,levels,colorshift=0){
 const s=.25,low=levels[0],high=levels.at(-1);
 for(let x of [-half,half])for(let z of [-half,half]){box(cx+x,(low+high)/2,cz+z,s,high-low,s,wood);box(cx+x,low+.025,cz+z,s*1.35,.27,s*1.35,red);box(cx+x,.05,cz+z,s*1.55,.07,s*1.55,gray);}
 for(let y of levels){for(let dx of [-half,half])for(let dz of [-half,half]){box(cx+dx,y,cz+dz,s*1.23,s*1.15,s*1.23,red);for(let sign of [-1,1]){let bolt=box(cx+dx,y,cz+dz+sign*(s*.63+.008),.041,.041,.02,boltMat);}}
 for(let z of [-half,half])box(cx,y,cz+z,half*2+s,s,s,wood);for(let x of [-half,half])box(cx+x,y,cz,s,s,half*2+s,wood)}
 for(let i=0;i<levels.length-1;i++){let y0=levels[i],y1=levels[i+1],h=y1-y0-.28,mid=(y0+y1)/2;const sides=[{x:cx,z:cz+half,rot:0},{x:cx+half,z:cz,rot:Math.PI/2},{x:cx,z:cz-half,rot:Math.PI},{x:cx-half,z:cz,rot:-Math.PI/2}];
 for(let j=0;j<4;j++){const S=sides[j],k=(i+j+colorshift)%4;let q=new THREE.Group();q.position.set(S.x,0,S.z);q.rotation.y=S.rot;root.add(q);
 if(i===0){panel(0,mid,-.04,2*half-.29,h,0,2+(j%2),q);diagonal(q,half,y0,y1,(j%2)?-1:1,false);}
 else if(k!==1&&!(i===levels.length-2&&(j+colorshift)%3===0)){panel(0,mid,-.055,2*half-.30,h,0,k%2,q);if(k===3)diagonal(q,half,y0,y1,-1,true);}
 else{diagonal(q,half,y0,y1,(j+i)%2?1:-1,true);for(let ix of [-1,1])box(ix*(half-.16),mid,0,.069,h,.075,gray,q);}
 for(let x of [-half+.14,half-.14])for(let y of [y0+.17,y1-.17])box(x,y,.087,.07,.11,.035,brass,q);
 }}
}
portal(0,0,1.22,[.36,2.62,5.15,8.1,11.83],0);
portal(-2.17,-.27,1.05,[.36,2.62,5.15,7.5,9.55],1);
portal(2.19,.27,1.05,[.36,2.62,5.15,7.5,8.45],2);
portal(-.31,2.17,1.05,[.36,2.62,5.15,7.0],3);
portal(.29,-2.2,1.05,[.36,2.62,5.15,8.18,10.15],1);
// Rounded red corrugated canopies and original triangle insets.
function hood(cx,cy,cz,w,depth,rot){let g=new THREE.Group();g.position.set(cx,cy,cz);g.rotation.y=rot;root.add(g);
 let shape=new THREE.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(w/2,.56*w);shape.absarc(0,.56*w,w/2,0,Math.PI,false);shape.lineTo(-w/2,0);
 let ex=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:20});let o=mesh(ex,redBright,v(0,0,-depth/2),g);
 for(let a=-w/2+.03;a<w/2;a+=.09){let hh=.56*w+Math.sqrt(Math.max(0,w*w/4-a*a));box(a,hh/2,depth/2+.018,.032,hh,.045,red,g);box(a,hh/2,-depth/2-.018,.032,hh,.045,red,g);}
 for(let j=0;j<=22;j++){let a=Math.PI*j/22;rod(v(Math.cos(a)*w/2,.56*w+Math.sin(a)*w/2,-depth/2),v(Math.cos(a)*w/2,.56*w+Math.sin(a)*w/2,depth/2),.025,red,g)}
 box(0,.035,0,w+.10,.07,depth+.07,red,g);let tri=new THREE.Shape();tri.moveTo(-w*.34,.58*w);tri.lineTo(w*.34,.58*w);tri.lineTo(0,.12*w);tri.closePath();mesh(new THREE.ShapeGeometry(tri),ivory,v(0,0,depth/2+.05),g);
 // side opening
 box(w/2+.10,.47*w,0,.22,.67*w,depth*.73,ivory,g);box(w/2+.218,.47*w,0,.025,.50*w,depth*.54,dark,g);for(let j=-2;j<=2;j++){box(w/2+.238,.47*w+j*.12,0,.025,.026,depth*.52,gray,g);}for(let z of [-depth*.42,depth*.42])rod(v(-w*.32,-.18,z),v(-w*.32,.03,z),.055,gray,g);
}
hood(-2.17,9.61,-.27,1.91,1.38,.04);hood(2.19,8.51,.27,1.84,1.36,.42);hood(-.31,7.06,2.17,1.82,1.36,-.10);hood(.29,10.20,-2.2,1.77,1.38,2.9);
box(0,12.28,0,1.60,1.36,1.27,redBright);
for(let y=11.68;y<12.96;y+=.08)box(0,y,.65,1.62,.028,.053,red);
box(0,12.28,.70,1.13,1.02,.115,ivory);box(0,12.28,.77,.92,.80,.035,dark);
let wheel=ring(0,12.28,.82,.33,.035,gray);wheel.rotation.x=0;
for(let a=0;a<Math.PI*2;a+=Math.PI/3)rod(v(0,12.28,.82),v(Math.cos(a)*.31,12.28+Math.sin(a)*.31,.82),.024,gray);
// Pipe bundles positioned outward at different levels, with red caps and yellow shoes.
function pipeBundle(x,y,z,yaw,len=1.75,tilt=.38){let g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;root.add(g);let sub=new THREE.Group();sub.rotation.x=tilt;g.add(sub);
 for(let i=-1;i<=1;i++){box(i*.225,len/2,0,.20,len,.29,ivory,sub);box(i*.225+.065,len/2,.151,.043,len,.017,gray,sub);box(i*.225-.075,len/2,.154,.018,len,.02,ivory,sub)}
 box(0,.12,0,.83,.27,.56,yellow,sub);box(0,.29,.01,.71,.09,.48,yellow,sub);box(0,len,0,.81,.105,.53,redBright,sub);for(let i=-1;i<=1;i++){box(i*.225,len+.059,0,.12,.012,.19,dark,sub);for(let z of [-.19,.19])box(i*.225,len+.065,z,.035,.012,.035,boltMat,sub)}
 for(let ix of [-1,1])rod(v(ix*.31,.13,-.24),v(ix*.26,-.09,-.36),.027,gray,sub);
}
for(let s of [{x:-.85,z:1.26,a:0},{x:.80,z:1.26,a:0},{x:1.26,z:-.70,a:Math.PI/2},{x:-1.26,z:.57,a:-Math.PI/2}]){pipeBundle(s.x,5.23,s.z,s.a,1.94,.53);pipeBundle(s.x,8.15,s.z,s.a,1.82,.42)}
pipeBundle(-3.14,5.27,-.30,-Math.PI/2,1.54,.65);pipeBundle(3.18,5.27,.3,Math.PI/2,1.46,.64);pipeBundle(-.90,2.73,3.17,0,1.54,.56);pipeBundle(.24,2.73,3.17,0,1.75,.63);pipeBundle(.9,2.73,-3.17,Math.PI,1.65,.50);
for(let x of [-.36,.04,.44]){rod(v(x,9.9,-.62),v(x,11.62,-.62),.095,gray);ring(x,11.62,-.62,.105,.02,gray)}
// Slender three distinct tracks surround the tower. Common sampled spine determines rails and ball coordinates.
const ballR=.17, gauge=.105, railR=.028, trackColors=[0xc94839,0x247caa,0xd4a236];
class Spiral extends THREE.Curve{constructor(config){super();this.c=config}getPoint(t,target=new THREE.Vector3()){let c=this.c;let a=c.angle+t*c.turns*Math.PI*2;let radius=c.radius+.19*Math.sin(t*Math.PI*4+c.angle);return target.set(radius*Math.cos(a),c.top+(c.bottom-c.top)*t,radius*Math.sin(a))}}
const configs=[{radius:4.25,top:12.3,bottom:1.15,turns:1.24,angle:1.0,notes:[79,84,81,86,83,88,86,91]},{radius:5.20,top:10.6,bottom:.89,turns:1.05,angle:3.25,notes:[69,72,76,74,77,72,79,76]},{radius:6.18,top:8.75,bottom:.68,turns:.88,angle:4.95,notes:[55,60,64,62,67,65,60,72]}];
function pathAt(curve,u){return curve.getPointAt(THREE.MathUtils.clamp(u,0,1))}
function lateral(curve,u){let tangent=curve.getTangentAt(THREE.MathUtils.clamp(u,0,1));return v(tangent.z,0,-tangent.x).normalize()}
function pipeFromPoints(points,r,m,parent=root){let path=new THREE.CatmullRomCurve3(points);return mesh(new THREE.TubeGeometry(path,Math.max(8,points.length*2),r,6,false),m,null,parent);}
function bellAt(position,angle){let g=new THREE.Group();g.position.copy(position);g.rotation.y=angle;root.add(g);
 const pts=[[.025,0],[.07,.025],[.092,.08],[.10,.16],[.145,.27],[.18,.30]].map(([x,y])=>new THREE.Vector2(x,-y));
 let bell=mesh(new THREE.LatheGeometry(pts,24),brass,null,g);let clapper=mesh(sphere,brass,v(0,-.315,0),g);clapper.scale.setScalar(.057);rod(v(0,-.08,0),v(0,-.29,0),.015,brass,g);return {g,bell,hit:0};
}
const tracks=configs.map((config,id)=>{let curve=new Spiral(config);curve.arcLengthDivisions=1400;curve.updateArcLengths();let group=new THREE.Group();root.add(group);
 let metal=railMat.clone(),railMeshes=[],points=[];for(let side of [-1,1]){points=[];for(let i=0;i<=126;i++){let u=i/126;points.push(pathAt(curve,u).addScaledVector(lateral(curve,u),gauge)) ;if(side===-1)points.at(-1).addScaledVector(lateral(curve,u),-2*gauge)}railMeshes.push(pipeFromPoints(points,railR,metal,group));}
 // low hoop ties cradle the ball, without obstructing its centre
 for(let i=0;i<=53;i++){let u=i/53,p=pathAt(curve,u),n=lateral(curve,u);let pts=[p.clone().addScaledVector(n,-gauge),p.clone().addScaledVector(n,-gauge*.78).add(v(0,-.10,0)),p.clone().addScaledVector(n,gauge*.78).add(v(0,-.10,0)),p.clone().addScaledVector(n,gauge)];pipeFromPoints(pts,.018,railMat,group);}
 // Selected rail trace, tucked just below the twin rails
 for(let side of [-1,1]){let outer=[];for(let i=0;i<=100;i++){let u=i/100;outer.push(pathAt(curve,u).addScaledVector(lateral(curve,u),gauge*1.62*side).add(v(0,-.115,0)))}pipeFromPoints(outer,.018,gray,group);}
 const glowMat=new THREE.MeshBasicMaterial({color:trackColors[id],transparent:true,opacity:.63});let glow=mesh(new THREE.TubeGeometry(curve,240,.042,7,false),glowMat,null,group);glow.position.y=-.105;glow.visible=id===0;
 // slender posts around perimeter support the course at regular intervals
 for(let i=0;i<6;i++){let u=(i+.35)/6.1,p=pathAt(curve,u),n=v(p.x,0,p.z).normalize(),q=p.clone().addScaledVector(n,.35);rod(v(q.x,0,q.z),v(q.x,p.y+.14,q.z),.036,gray);rod(v(q.x,p.y-.05,q.z),p.clone().add(v(0,-.065,0)),.034,gray);box(q.x,.08,q.z,.25,.13,.25,gray);ring(q.x,.14,q.z,.07,.018,gray);if(i%2===0){let n2=v(-n.z,0,n.x);beam(v(q.x,.1,q.z),v(q.x+n2.x*.31,.66,q.z+n2.z*.31),.12,.055,yellow);beam(v(q.x,.1,q.z),v(q.x-n2.x*.31,.66,q.z-n2.z*.31),.12,.055,mat(0x34733f,.57));}}
 let nodes=[];for(let i=0;i<config.notes.length;i++){let u=.11+i*.105,p=pathAt(curve,u),out=v(p.x,0,p.z).normalize(),q=p.clone().addScaledVector(out,.38).add(v(0,.34,0));rod(q,q.clone().add(v(0,.18,0)),.018,brass);rod(q.clone().add(v(0,.18,0)),p.clone().addScaledVector(out,.62).add(v(0,.18,0)),.022,gray);let b=bellAt(q,0);nodes.push({...b,u,note:config.notes[i]})}
 let end=pathAt(curve,1);box(end.x,end.y-.32,end.z,.55,.12,.55,red);let start=pathAt(curve,0),rad=v(start.x,0,start.z).normalize(),foot=start.clone().addScaledVector(rad,.16);box(start.x,start.y-.20,start.z,.43,.15,.43,red);rod(v(foot.x,.10,foot.z),v(foot.x,start.y-.18,foot.z),.04,gray);box(foot.x,.09,foot.z,.21,.16,.21,gray);
 return {curve,metal,glow,group,nodes,length:curve.getLength(),offset:Math.sqrt(ballR*ballR-gauge*gauge)+railR};
});
// Small freestanding interactive consoles around the platform.
for(let a of [0.55,2.2,3.8,5.35]){let r=6.8,g=new THREE.Group();g.position.set(r*Math.cos(a),0,r*Math.sin(a));g.rotation.y=-a+Math.PI/2;root.add(g);box(0,.52,0,.52,1.04,.46,ivory,g);for(let i=-3;i<=3;i++){box(i*.071,.54,.241,.021,.98,.022,ivory,g);box(i*.071,.54,-.241,.021,.98,.022,ivory,g);}box(0,1.06,0,.65,.18,.56,wood,g);for(let x of [-.32,.32])box(x,1.16,0,.065,.23,.57,wood,g);for(let i=-2;i<=2;i++)box(i*.08,1.16,.02,.045,.02,.3,i%2?dark:ivory,g);box(0,1.22,-.20,.32,.14,.05,dark,g)}
let selected=0,balls=[],paused=false,auto=false,muted=false,autoAt=0,audioCtx=null,master=null,lastTime=performance.now(),lastNote='',follower=null;
const ballMats=trackColors.map(c=>new THREE.MeshStandardMaterial({color:c,metalness:.64,roughness:.22}));
function initAudio(){try{if(!audioCtx){audioCtx=new (window.AudioContext||window.webkitAudioContext)();master=audioCtx.createGain();master.gain.value=muted?0:Number(el('volume').value)*.30;master.connect(audioCtx.destination)}if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})}catch(e){el('status').textContent='音频不可用，仍可体验小球运动。'}}
function playChime(note,id){if(muted||!audioCtx)return;if(audioCtx.state==='suspended'){audioCtx.resume().then(()=>{if(audioCtx.state==='running')playChime(note,id)}).catch(()=>{});return;}if(audioCtx.state!=='running')return;let t=audioCtx.currentTime,f=440*Math.pow(2,(note-69)/12);for(let [ratio,vol,decay] of [[1,.24,1.1],[2.01,.09,.65],[3.93,.028,.32]]){let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=f*ratio;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+decay+(id*.12));o.connect(g);g.connect(master);o.start(t);o.stop(t+decay+id*.12+.02);}}
function release(id=selected){if(balls.some(b=>b.id===id&&b.u<.015)){el('status').textContent='请等待这条轨道入口的小球继续前进。';return;}if(balls.length>=20){el('status').textContent='当前小球较多，请等待一颗到达终点。';return;}initAudio();let o=mesh(sphere,ballMats[id],null,root);o.scale.setScalar(ballR);let track=tracks[id];o.position.copy(pathAt(track.curve,0)).add(v(0,track.offset,0));let b={mesh:o,id,u:0,speed:.85,node:0};balls.push(b);follower=b;el('status').textContent='轨道 '+['A','B','C'][id]+' · 小球开始滚动';updateCount()}
function updateCount(){el('ballCount').textContent=balls.length;el('release').disabled=balls.length>=20;}
function updateHighlight(){tracks.forEach((tr,i)=>{tr.glow.visible=el('highlight').checked&&i===selected;tr.metal.color.set(i===selected&&el('highlight').checked?trackColors[i]:0xc1c7c9);tr.metal.roughness=i===selected&&el('highlight').checked?.40:.28;});}
function select(id){selected=id;document.querySelectorAll('.track').forEach((b,i)=>{b.classList.toggle('selected',i===id);b.setAttribute('aria-pressed',i===id)});updateHighlight();}
document.querySelectorAll('.track').forEach(b=>b.addEventListener('click',()=>select(Number(b.dataset.track))));
el('release').addEventListener('click',()=>release());el('highlight').addEventListener('change',updateHighlight);el('home').addEventListener('click',home);
function zoom(f){let offset=camera.position.clone().sub(controls.target);let len=THREE.MathUtils.clamp(offset.length()*f,controls.minDistance,controls.maxDistance);camera.position.copy(controls.target).add(offset.setLength(len));controls.update()}
el('zoomIn').onclick=()=>zoom(.83);el('zoomOut').onclick=()=>zoom(1.2);
el('mute').onclick=()=>{muted=!muted;el('mute').innerHTML=muted?'♩ <span>声音关闭</span>':'♫ <span>声音开启</span>';el('mute').setAttribute('aria-label',muted?'开启声音':'静音');if(!muted)initAudio();if(master)master.gain.setTargetAtTime(muted?0:Number(el('volume').value)*.30,audioCtx.currentTime,.02)};
el('volume').oninput=()=>{if(master)master.gain.setTargetAtTime(muted?0:Number(el('volume').value)*.30,audioCtx.currentTime,.06)};
el('pause').onclick=()=>{paused=!paused;el('pause').setAttribute('aria-pressed',paused);el('pause').textContent=paused?'▶ 继续':'Ⅱ 暂停';el('status').textContent=paused?'演奏已暂停':'演奏已继续'};
el('auto').onclick=()=>{auto=!auto;el('auto').setAttribute('aria-pressed',auto);el('auto').textContent=auto?'♫ 停止自动':'♫ 自动演奏';if(auto){initAudio();autoAt=performance.now();}el('status').textContent=auto?'自动演奏开启':'自动演奏关闭'};
el('reset').onclick=()=>{for(let b of balls)root.remove(b.mesh);balls=[];follower=null;auto=false;paused=false;el('auto').setAttribute('aria-pressed','false');el('auto').textContent='♫ 自动演奏';el('pause').setAttribute('aria-pressed','false');el('pause').textContent='Ⅱ 暂停';updateCount();el('status').textContent='已清空小球，选择轨道继续。';tracks.forEach(tr=>tr.nodes.forEach(n=>{n.hit=0;n.g.rotation.z=0}))};
el('info').onclick=()=>el('about').showModal();el('closeInfo').onclick=()=>el('about').close();

// V3: independent musical, illumination and exploration activities.
const stage=document.querySelector('.view'),hotspots=el('hotspots');
let mode='ball',bellHits=0,sceneName='day',tourMove=null,windUntil=0,windToken=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const spotDefs=[[0,1],[1,2],[2,2],[1,5],[0,5],[2,5]];
const noteLabels=['Do','Re','Mi','Sol','La','Do']; const noteNames=['低音 Do','Re','Mi','Sol','La','高音 Do'];const pitches=[60,62,64,67,69,72];
function makeButton(parent,cls,label,text){let b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',label);b.textContent=text;parent.appendChild(b);return b;}
const bellKeys=spotDefs.map(([tr,i],j)=>{
 let node=tracks[tr].nodes[i],button=makeButton(el('bellKeys'),'bell-key','敲响 '+noteNames[j],'');button.innerHTML='<b>'+noteLabels[j]+'</b><span>铃 '+(j+1)+'</span>';
 let marker=makeButton(hotspots,'hotspot bell','模型铃 '+(j+1),String(j+1));marker.hidden=true;button.onclick=()=>bellInput(j);marker.onclick=()=>bellInput(j);
 return {node,tr,button,marker,until:0};
});
let challenge={state:'idle',round:1,pattern:[],index:0,token:0};
function setChallengeDots(){let host=el('sequenceDots');host.replaceChildren();for(let j=0;j<challenge.pattern.length;j++){let i=document.createElement('i');i.classList.toggle('done',j<challenge.index);host.append(i)}}
function setBellFeedback(j,show=true){let k=bellKeys[j];initAudio();playChime(pitches[j],k.tr);k.node.hit=performance.now();k.until=performance.now()+470;k.button.classList.add('playing');k.marker.classList.add('playing');if(show){bellHits++;el('bellCount').textContent=bellHits+' 次敲响';el('bellStatus').textContent='铃 '+(j+1)+' · '+noteNames[j];}}
function bellInput(j){
 if(challenge.state==='show')return;
 setBellFeedback(j);
 if(challenge.state!=='input')return;
 if(j!==challenge.pattern[challenge.index]){challenge.state='retry';el('challengeText').textContent='差一点！再听一次同样的序列。';el('startChallenge').textContent='重听本关';el('startChallenge').disabled=false;return;}
 challenge.index++;setChallengeDots();
 if(challenge.index===challenge.pattern.length){challenge.state='success';el('challengeText').textContent=challenge.round===3?'全部三关完成，声林记忆满分！':'答对了！进入下一关，挑战更长的旋律。';el('startChallenge').textContent=challenge.round===3?'重新挑战':'下一关';el('startChallenge').disabled=false;el('bellStatus').textContent='挑战成功 · '+challenge.round+' / 3 关';}
 else el('challengeText').textContent='正确！继续下一音（'+challenge.index+' / '+challenge.pattern.length+'）';
}
function demoChallenge(){
 initAudio();stopWind();let tok=++challenge.token;challenge.index=0;challenge.state='show';setChallengeDots();el('roundLabel').textContent='第 '+challenge.round+' 关';el('challengeText').textContent='听一听，也可以观察亮起的音键。';el('startChallenge').disabled=true;el('startChallenge').textContent='演示中…';el('quitChallenge').hidden=false;
 challenge.pattern.forEach((j,i)=>setTimeout(()=>{if(tok===challenge.token)setBellFeedback(j,false)},350+i*760));
 setTimeout(()=>{if(tok!==challenge.token)return;challenge.state='input';el('challengeText').textContent='轮到你了！按照刚才的顺序敲铃。';el('startChallenge').textContent='等待作答';},350+challenge.pattern.length*760);
}
el('startChallenge').onclick=()=>{
 if(challenge.state==='success'){challenge.round=challenge.round===3?1:challenge.round+1;challenge.pattern=[];}
 if(challenge.state!=='retry'){challenge.pattern=Array.from({length:challenge.round+2},()=>Math.floor(Math.random()*6));}
 demoChallenge();
};
function quitChallenge(){challenge.token++;challenge.state='idle';challenge.round=1;challenge.pattern=[];challenge.index=0;setChallengeDots();el('roundLabel').textContent='第 1 关';el('challengeText').textContent='观察亮起的音键，然后按相同顺序奏响。';el('startChallenge').textContent='开始挑战';el('startChallenge').disabled=false;el('quitChallenge').hidden=true;}
el('quitChallenge').onclick=quitChallenge;
function stopWind(){windToken++;windUntil=0;el('wind').disabled=false;}
el('wind').onclick=()=>{initAudio();if(challenge.state==='show'||challenge.state==='input')quitChallenge();let tok=++windToken;windUntil=performance.now()+4100;el('wind').disabled=true;el('bellStatus').textContent='一阵微风拂过，铃声从林间响起。';[0,4,2,5,1,3,0].forEach((j,i)=>setTimeout(()=>{if(tok===windToken)setBellFeedback(j,false)},i*380));setTimeout(()=>{if(tok===windToken){el('wind').disabled=false;el('bellStatus').textContent='风停了 · 继续自由演奏';}},4100);};
// Eight new, genuinely positioned lanterns; the projected controls follow the model.
const lampMatOff=new THREE.MeshStandardMaterial({color:0xb7a37f,roughness:.6}),lampMatOn=new THREE.MeshBasicMaterial({color:0xffdb75});
const lampFrame=mat(0x815c3b,.54,.22),lampCap=mat(0xb78343,.45,.42);
const lampPositions=[v(5.75,.26,2.8),v(-5.65,.26,2.9),v(-3.5,.26,-5.2),v(3.5,.26,-5.2),v(1.27,4.95,3.22),v(-3.22,5.45,-.25),v(3.20,8.72,.35),v(.22,10.65,-3.22)];
let litTotal=0;
const lamps=lampPositions.map((pos,i)=>{
 let g=new THREE.Group();g.position.copy(pos);root.add(g);
 box(0,-.16,0,.30,.08,.30,lampFrame,g);box(0,.23,0,.32,.08,.32,lampCap,g);
 let bulb=box(0,.035,0,.23,.32,.23,lampMatOff,g);for(let x of [-.13,.13])for(let z of [-.13,.13])box(x,.035,z,.035,.34,.035,lampFrame,g);
 let marker=makeButton(hotspots,'hotspot lamp','点亮灯盏 '+(i+1),'✦');marker.hidden=true;
 let glow=document.createElement('span');glow.className='lamp-glow';glow.hidden=true;hotspots.append(glow);
 let key=makeButton(el('lightGrid'),'lamp-key','灯盏 '+(i+1),'');key.innerHTML='<b>✦</b><span>灯 '+(i+1)+'</span>';key.setAttribute('aria-pressed','false');marker.setAttribute('aria-pressed','false');
 let bar=document.createElement('i');el('lightProgress').append(bar);marker.onclick=key.onclick=()=>setLamp(i,!lamps[i].on);
 return {g,bulb,marker,glow,key,bar,on:false};
});
const lampWash=new THREE.PointLight(0xffbd5b,0,20,1.6);lampWash.position.set(5,6,5);scene.add(lampWash);
const lampWash2=new THREE.PointLight(0xffc977,0,18,1.6);lampWash2.position.set(-4,7,-4);scene.add(lampWash2);
function updateLights(){litTotal=lamps.filter(l=>l.on).length;el('litCount').textContent=litTotal;lamps.forEach((l,i)=>{l.bar.classList.toggle('on',i<litTotal);l.marker.classList.toggle('on',l.on);l.key.classList.toggle('on',l.on);l.marker.setAttribute('aria-pressed',l.on);l.marker.setAttribute('aria-label',(l.on?'熄灭灯盏 ':'点亮灯盏 ')+(i+1));l.key.setAttribute('aria-pressed',l.on);l.bulb.material=l.on?lampMatOn:lampMatOff;});
 let bright=sceneName==='night'?1:sceneName==='dusk'?.48:.18;lampWash.intensity=litTotal*2.5*bright;lampWash2.intensity=litTotal*2*bright;
 el('lightStatus').textContent=litTotal===8?'全部灯盏已点亮！冬日声林焕发暖光。':litTotal===0?'选中灯盏点亮它，试试星夜模式。':'已点亮 '+litTotal+' / 8 盏灯，继续寻找。';
}
function setLamp(i,on,withSound=true){let l=lamps[i];if(l.on===on)return;l.on=on;updateLights();if(on&&withSound){initAudio();playChime(72+i%5,1);}}
el('allLights').onclick=()=>{initAudio();lamps.forEach(l=>l.on=true);updateLights();playChime(84,0);};
el('clearLights').onclick=()=>{lamps.forEach(l=>l.on=false);updateLights();};
const lighting={day:{hemi:1.65,key:3.1,fill:1.65,sky:0xfff7ed,ground:0xb99573,keyColor:0xfff4e5,fillColor:0xddeaff,env:.62},dusk:{hemi:1.12,key:2.15,fill:.9,sky:0xffbd90,ground:0x765568,keyColor:0xffb46d,fillColor:0xc6a9db,env:.48},night:{hemi:.7,key:.55,fill:1.15,sky:0x96b9ee,ground:0x55496d,keyColor:0x99b7ed,fillColor:0xaecaff,env:.26}};
function setScene(name){sceneName=name;let d=lighting[name];stage.dataset.scene=name;ambient.intensity=d.hemi;ambient.color.setHex(d.sky);ambient.groundColor.setHex(d.ground);key.intensity=d.key;key.color.setHex(d.keyColor);fill.intensity=d.fill;fill.color.setHex(d.fillColor);scene.environmentIntensity=d.env;document.querySelectorAll('[data-scene]').forEach(b=>{if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',b.dataset.scene===name)});updateLights();}
document.querySelectorAll('button[data-scene]').forEach(b=>b.onclick=()=>setScene(b.dataset.scene));
for(let i=0;i<38;i++){let f=document.createElement('i');f.className='snowflake';f.style.left=(rnd()*100)+'%';f.style.setProperty('--size',(2+rnd()*5)+'px');f.style.setProperty('--duration',(6+rnd()*9)+'s');f.style.setProperty('--delay',(-rnd()*13)+'s');f.style.setProperty('--drift',(-50+rnd()*105)+'px');el('snow').append(f);}
el('snowToggle').onclick=()=>{let on=el('snowToggle').getAttribute('aria-pressed')!=='true';el('snowToggle').setAttribute('aria-pressed',on);el('snow').classList.toggle('on',on);};
const tourSpots=[{name:'全景鸟瞰',target:defaultTarget,pos:defaultPos},{name:'塔顶探秘',target:v(0,10.2,0),pos:v(8.5,14.5,11)},{name:'铃声廊道',target:v(0,5.2,0),pos:v(-11.4,7.5,12.8)},{name:'底座仰望',target:v(0,3.2,0),pos:v(12,3.9,-11)}];
function setOrbit(on){controls.autoRotate=on;controls.autoRotateSpeed=.65;el('orbit').setAttribute('aria-pressed',on);el('orbit').textContent=on?'停止自动环游':'开启自动环游';if(on){el('follow').checked=false;el('tourStatus').textContent='自动环游中 · 拖动可暂停';}}
function goSpot(i){let spot=tourSpots[i];setOrbit(false);el('follow').checked=false;tourMove={start:performance.now(),from:camera.position.clone(),fromTarget:controls.target.clone(),pos:spot.pos.clone(),target:spot.target.clone(),duration:reduced?0:900};el('tourStatus').textContent='正在观察 · '+spot.name;}
document.querySelectorAll('[data-spot]').forEach(b=>b.onclick=()=>goSpot(Number(b.dataset.spot)));
el('orbit').onclick=()=>{tourMove=null;setOrbit(!controls.autoRotate);if(!controls.autoRotate)el('tourStatus').textContent='自动环游已停止。';};
controls.addEventListener('start',()=>{tourMove=null;if(controls.autoRotate){setOrbit(false);el('tourStatus').textContent='自动环游已暂停。';}});
el('home').addEventListener('click',()=>{tourMove=null;setOrbit(false);home();});
el('follow').addEventListener('change',()=>{if(el('follow').checked){tourMove=null;setOrbit(false);}});
function setMode(next){mode=next;document.querySelectorAll('.mode').forEach(b=>{let on=b.dataset.mode===mode;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)});for(let n of ['ball','bell','light','tour'])el(n+'Pane').hidden=n!==mode;
 if(mode!=='bell'){quitChallenge();stopWind();}if(mode!=='tour'){setOrbit(false);tourMove=null;}if(mode==='bell'||mode==='light'){el('follow').checked=false;}
}
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
const projected=new THREE.Vector3();
function projectControl(dom,position,visible){if(!visible){dom.hidden=true;return;}projected.copy(position).project(camera);let ok=projected.z>-1&&projected.z<1&&Math.abs(projected.x)<.98&&Math.abs(projected.y)<.98;dom.hidden=!ok;if(ok){dom.style.left=((projected.x+1)*50)+'%';dom.style.top=((1-projected.y)*50)+'%';}}
function updateV3(now){
 if(tourMove){let t=Math.min(1,(now-tourMove.start)/Math.max(1,tourMove.duration)),e=t*t*(3-2*t);camera.position.lerpVectors(tourMove.from,tourMove.pos,e);controls.target.lerpVectors(tourMove.fromTarget,tourMove.target,e);if(t>=1)tourMove=null;}
 if(windUntil>now){let f=Math.min(1,(windUntil-now)/800);tracks.forEach((tr,j)=>tr.nodes.forEach((n,i)=>{n.g.rotation.z+=Math.sin(now*.009+i*.71+j)*.13*f;}));}
 for(let k of bellKeys){let on=now<k.until;k.button.classList.toggle('playing',on);k.marker.classList.toggle('playing',on);}
}
function visibleLamp(p){let dx=camera.position.x-p.x,dz=camera.position.z-p.z,den=dx*dx+dz*dz;if(den<.01)return true;let t=THREE.MathUtils.clamp(-(p.x*dx+p.z*dz)/den,0,1),y=p.y+(camera.position.y-p.y)*t;return t<.03||Math.hypot(p.x+dx*t,p.z+dz*t)>2.15||y>12.7||y<0;}
function updateMarkers(){camera.updateMatrixWorld(true);for(let k of bellKeys)projectControl(k.marker,k.node.g.position.clone().add(v(0,-.15,0)),mode==='bell');for(let l of lamps){let p=l.g.position.clone().add(v(0,.11,0)),visible=visibleLamp(p);projectControl(l.marker,p,mode==='light'&&visible);projectControl(l.glow,p,l.on&&mode!=='light'&&visible);}}
setMode('ball');setScene('day');

let autoIndex=0,wasShadowMoving=false,shadowTrack=-1,shadowScene='';
if(renderer.isWebGLRenderer){renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;}
function tick(now){requestAnimationFrame(tick);let dt=Math.min(.25,Math.max(0,(now-lastTime)/1000));lastTime=now;
 if(!paused){if(auto&&now>=autoAt){release(autoIndex++%3);autoAt=now+3400}
 for(let i=balls.length-1;i>=0;i--){let b=balls[i],tr=tracks[b.id],tangent=tr.curve.getTangentAt(b.u);b.speed=Math.min(4.25,Math.max(.7,b.speed+(-tangent.y*5.8-.28*b.speed)*dt));let prev=b.u;b.u=Math.min(1,b.u+b.speed*dt/tr.length);let p=pathAt(tr.curve,b.u);b.mesh.position.copy(p).add(v(0,tr.offset,0));let axis=v(tangent.z,0,-tangent.x).normalize();b.mesh.rotateOnWorldAxis(axis,b.speed*dt/ballR);
 while(b.node<tr.nodes.length&&b.u>=tr.nodes[b.node].u){let n=tr.nodes[b.node++];n.hit=now;playChime(n.note,b.id);el('status').textContent=['A','B','C'][b.id]+' 轨道 · 铃声 '+b.node+' / '+tr.nodes.length}
 if(b.u>=1){root.remove(b.mesh);balls.splice(i,1);if(follower===b)follower=balls.at(-1)||null;updateCount();el('status').textContent=['A','B','C'][b.id]+' 轨道 · 演奏完成'}}
 }
 for(let tr of tracks)for(let n of tr.nodes){let t=(now-n.hit)/1000;n.g.rotation.z=n.hit&&t<1.35?Math.sin(t*23)*Math.exp(-t*3)*.33:0;}
 if(el('follow').checked&&follower){let desired=follower.mesh.position.clone();desired.y=THREE.MathUtils.clamp(desired.y,2.3,10);let shift=desired.sub(controls.target).multiplyScalar(.045);controls.target.add(shift);camera.position.add(shift)}
 updateV3(now);controls.update(dt);updateMarkers();
 // Static camera movement does not change the light-space shadow map.
 if(renderer.isWebGLRenderer){
  const moving=balls.length>0 || windUntil>now || tracks.some(tr=>tr.nodes.some(n=>n.hit&&now-n.hit<1400));
  if(moving||wasShadowMoving||shadowTrack!==selected||shadowScene!==sceneName){
   renderer.shadowMap.needsUpdate=true;shadowTrack=selected;shadowScene=sceneName;
  }
  wasShadowMoving=moving;
 }
 renderer.render(scene,camera);
}
function resize(){let w=holder.clientWidth,h=holder.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<1?Math.min(67,42/(w/h)) :36;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(holder);resize();select(0);el('loading').style.display='none';requestAnimationFrame(tick);
