import * as T from 'three';
// Software raster-style projection for browsers without WebGL. The very same scene, camera and tracks are used.
export class CanvasFallback {
 constructor(){this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d');this.shadowMap={};this.capabilities={getMaxAnisotropy:()=>1};this.ratio=1;this.w=1;this.h=1;this.last=0;this.cache=new WeakMap();}
 setPixelRatio(r){this.ratio=Math.min(1.4,r)}
 setSize(w,h){this.w=w;this.h=h;this.domElement.width=w*this.ratio;this.domElement.height=h*this.ratio;}
 render(scene,camera){
  let now=performance.now();if(now-this.last<45)return;this.last=now;
  const c=this.ctx,w=this.w,h=this.h; c.setTransform(this.ratio,0,0,this.ratio,0,0);c.clearRect(0,0,w,h);
  scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  let commands=[],pv=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),light=new T.Vector3(-.5,1,.65).normalize();
  let P=(x,y,z,m)=>{let v=new T.Vector3(x,y,z).applyMatrix4(m).applyMatrix4(pv);return [(v.x+1)*w/2,(1-v.y)*h/2,v.z]};
  const color=(mat)=>{if(!mat)return new T.Color(0xaaa9a1);if(mat.map&&mat.map.image){if(mat.map.image.height===512)return new T.Color('#d3a472');if(mat.map.image.height===768)return new T.Color('#c8955c');return new T.Color('#e9dfcf')}return mat.color||new T.Color('#999')};
  const style=(col,shade=1)=>'#'+col.clone().multiplyScalar(shade).getHexString();
  function poly(ps,col,shade=1,img=null,grain=false){if(ps.some(p=>!Number.isFinite(p[0])))return;commands.push({z:ps.reduce((s,p)=>s+p[2],0)/ps.length,kind:'poly',ps,color:style(col,shade),img,grain});}
  function line(a,b,col,r,metal=false){commands.push({kind:'line',a,b,z:(a[2]+b[2])/2,color:style(col),r:Math.max(.7,r),metal});}
  const corners=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]],faces=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]];
  // Project a soft contact shadow under the miniature.
  const sh=P(0,-.58,0,new T.Matrix4()),sx=P(7.8,-.58,0,new T.Matrix4()),sy=P(0,-.58,7.8,new T.Matrix4());
  c.save();c.translate(sh[0]+5,sh[1]+8);c.scale(Math.max(1,Math.hypot(sx[0]-sh[0],sx[1]-sh[1]))*1.25,Math.max(1,Math.abs(sy[1]-sh[1])+Math.abs(sx[1]-sh[1])*.65)*1.25);let sg=c.createRadialGradient(0,0,.30,0,0,1);sg.addColorStop(0,'rgba(64,39,21,.32)');sg.addColorStop(.62,'rgba(64,39,21,.22)');sg.addColorStop(1,'rgba(64,39,21,0)');c.fillStyle=sg;c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill();c.restore();
  scene.traverseVisible(o=>{if(!o.isMesh||!o.material||o.material.isShadowMaterial||o.userData.contact)return;let g=o.geometry,m=o.matrixWorld,mat=o.material,co=color(mat),params=g.parameters||{},sz=new T.Vector3().setFromMatrixScale(m);
   if(g.type==='BoxGeometry'){let p=corners.map(q=>P(...q,m)),norms=[[0,0,-1],[0,0,1],[-1,0,0],[1,0,0],[0,1,0],[0,-1,0]],grain=mat.map?.image?.height===512&&Math.max(sz.x,sz.y,sz.z)>.55;
    const nm=new T.Matrix3().getNormalMatrix(m);
    for(let i=0;i<6;i++){let face=faces[i].map(j=>p[j]),n=new T.Vector3(...norms[i]).applyMatrix3(nm).normalize(),shade=.60+.53*Math.max(0,n.dot(light))+.14*Math.max(0,n.y);let a=face[0],b=face[1],d=face[2];let cross=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);if(cross<0)poly(face,co,shade,null,grain);}
    return;}
   if(g.type==='SphereGeometry'){let p=P(0,0,0,m),q=P(1,0,0,m),r=Math.max(2,Math.hypot(q[0]-p[0],q[1]-p[1]));commands.push({kind:'sphere',z:p[2],p,r,color:style(co)});return;}
   if(g.type==='CylinderGeometry'&&g===undefined)return;
   if(g.type==='CylinderGeometry'){let rt=params.radiusTop??1,rb=params.radiusBottom??1,hh=(params.height??1)/2;if(Math.min(sz.x,sz.z)*Math.max(rt,rb)<.35){let a=P(0,-hh,0,m),b=P(0,hh,0,m),p=P(rt,0,0,m),mid=P(0,0,0,m);line(a,b,co,Math.hypot(p[0]-mid[0],p[1]-mid[1])*2,mat.metalness>.4);return}let n=32,top=[],bot=[];for(let i=0;i<n;i++){let a=2*Math.PI*i/n;top.push(P(Math.cos(a)*rt,hh,Math.sin(a)*rt,m));bot.push(P(Math.cos(a)*rb,-hh,Math.sin(a)*rb,m))}for(let i=0;i<n;i++){let j=(i+1)%n;poly([top[i],top[j],bot[j],bot[i]],co,.78)}poly(top,co,1.08);if(o.userData.deck){let mid=P(0,hh,0,m),x=P(rt,hh,0,m),z=P(0,hh,rt,m);commands.at(-1).deck={image:mat.map.image,mid,x,z};}return;}
   if(g.type==='TubeGeometry'){let path=params.path,r=params.radius||.03,segments=params.tubularSegments||60,n=segments>100?110:Math.min(10,segments);let prev=P(...path.getPointAt(0).toArray(),m);for(let i=1;i<=n;i++){let z=path.getPointAt(i/n);let next=P(...z.toArray(),m),side=P(z.x+r,z.y,z.z,m),px=Math.max(.8,Math.hypot(next[0]-side[0],next[1]-side[1])*2);line(prev,next,co,px,mat.metalness>.4);prev=next}return;}
   if(g.type==='PlaneGeometry'){let x=(params.width||1)/2,y=(params.height||1)/2;poly([P(-x,y,0,m),P(x,y,0,m),P(x,-y,0,m),P(-x,-y,0,m)],co,1,mat.map?.image);return;}
   if(g.type==='TorusGeometry'){let r=params.radius||1,pts=[];for(let i=0;i<=28;i++){let a=i/28*Math.PI*2;pts.push(P(r*Math.cos(a),r*Math.sin(a),0,m))}for(let i=1;i<pts.length;i++)line(pts[i-1],pts[i],co,1.3);return;}
   let pos=g.getAttribute('position'),idx=g.index;if(!pos)return;let count=idx?idx.count:pos.count,step=(g.type==='LatheGeometry'?6:3);for(let i=0;i+2<count;i+=step){let p=[];for(let k=0;k<3;k++){let j=idx?idx.getX(i+k):i+k;p.push(P(pos.getX(j),pos.getY(j),pos.getZ(j),m));}poly(p,co,.91);}
  });
  commands.sort((a,b)=>b.z-a.z);
  for(let o of commands){if(o.z>1.05||o.z< -1.05)continue;if(o.kind==='line'){c.strokeStyle=o.color;c.lineWidth=o.r;c.lineCap='round';c.beginPath();c.moveTo(o.a[0],o.a[1]);c.lineTo(o.b[0],o.b[1]);c.stroke();if(o.metal&&o.r>1.3){c.strokeStyle='rgba(255,255,255,.68)';c.lineWidth=Math.max(.45,o.r*.24);c.stroke();}}else if(o.kind==='sphere'){let [x,y]=o.p,g=c.createRadialGradient(x-o.r*.35,y-o.r*.38,.1,x,y,o.r);g.addColorStop(0,'#fff');g.addColorStop(.24,o.color);g.addColorStop(1,'#392d27');c.fillStyle=g;c.beginPath();c.arc(x,y,o.r,0,Math.PI*2);c.fill();}else{let p=o.ps;c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);c.closePath();c.fillStyle=o.color;c.fill();if(o.deck){let {image,mid,x,z}=o.deck;c.save();c.clip();let ax=(x[0]-mid[0])/image.width*2,ay=(x[1]-mid[1])/image.width*2,bx=(z[0]-mid[0])/image.height*2,by=(z[1]-mid[1])/image.height*2;c.transform(ax,ay,bx,by,mid[0]-(x[0]-mid[0])-(z[0]-mid[0]),mid[1]-(x[1]-mid[1])-(z[1]-mid[1]));c.drawImage(image,0,0);c.restore();}else if(o.img&&p.length===4){let [a,b,,d]=p;c.save();c.clip();c.transform((b[0]-a[0])/o.img.width,(b[1]-a[1])/o.img.width,(d[0]-a[0])/o.img.height,(d[1]-a[1])/o.img.height,a[0],a[1]);c.drawImage(o.img,0,0);c.restore();}else{if(o.grain&&p.length===4){c.save();c.clip();let [a,b,d,e]=p;let dx=b[0]-a[0],dy=b[1]-a[1],ex=e[0]-a[0],ey=e[1]-a[1];if(Math.hypot(dx,dy)<Math.hypot(ex,ey)){[dx,ex]=[ex,dx];[dy,ey]=[ey,dy];}for(let i=1;i<6;i++){let t=i/6;c.strokeStyle=i%2?'rgba(100,53,25,.12)':'rgba(255,242,197,.24)';c.lineWidth=.55;c.beginPath();c.moveTo(a[0]+ex*t,a[1]+ey*t);c.lineTo(a[0]+ex*t+dx,a[1]+ey*t+dy);c.stroke();}c.restore();}c.strokeStyle='rgba(65,43,30,.045)';c.lineWidth=.45;c.stroke();}}}
 }
}
