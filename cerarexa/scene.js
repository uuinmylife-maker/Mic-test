import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export function start(canvas,opt={}){
const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:!!opt.still});
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const s=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,100);
const env=()=>{s.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture};env();s.environmentIntensity=.55;
// 로고 심볼을 두 덩어리로 세웁니다
const up=[[4,48],[34,8],[98,8],[76,37],[51,37],[43,48]],lo=[[4,55],[43,55],[51,66],[72,66],[88,92],[32,92]];
const mat=new T.MeshPhysicalMaterial({color:0x6a22e0,roughness:.24,metalness:.35,clearcoat:1,clearcoatRoughness:.12});
const jaw=p=>{const h=new T.Shape(p.map(([x,y])=>new T.Vector2((x-50)/20,(51-y)/20)));const g=new T.ExtrudeGeometry(h,{depth:1.15,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:4});g.translate(0,0,-.575);const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m};
const logo=new T.Group(),a=jaw(up),b=jaw(lo);logo.add(a,b);s.add(logo);
// 종이: 흩어져 있다가 가지런히 놓입니다
const inside=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
const G=[];for(const[p,y0]of[[up,11.2],[lo,58.2]])for(let y=y0;y<92;y+=3.5)for(let x=5;x<98;x+=2.75)if(inside(p,x,y))G.push([(x-50)/20,(51-y)/20]);
// 살짝 휜 종이에 글줄을 그려 서류처럼 보이게 합니다
const pg=new T.PlaneGeometry(.42,.56,1,6),pp=pg.attributes.position;for(let i=0;i<pp.count;i++)pp.setZ(i,.05*Math.cos(pp.getY(i)*5.6));pg.computeVertexNormals();
const tc=document.createElement('canvas');tc.width=96;tc.height=128;const x2=tc.getContext('2d');x2.fillStyle='#fff';x2.fillRect(0,0,96,128);x2.fillStyle='#8d79b8';x2.fillRect(12,14,44,9);x2.fillStyle='#b3a3d8';for(let y=36;y<112;y+=13)x2.fillRect(12,y,y%3?72:52,5);
const tex=new T.CanvasTexture(tc);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
const N=G.length,paper=new T.InstancedMesh(pg,new T.MeshStandardMaterial({map:tex,roughness:.6,metalness:0,side:T.DoubleSide}),N);paper.frustumCulled=false;paper.castShadow=paper.receiveShadow=true;
const col=new T.Color(),P=[];let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
// 셋 중 둘은 로고를 도는 기울어진 고리, 나머지는 뒤쪽 공간을 채웁니다
for(let i=0;i<N;i++){const ring=rnd()<.66,m=(rnd()+rnd()+rnd())/1.5-1;
P.push({ring,th:rnd()*6.283,R:ring?3.35+rnd()*rnd()*3.4:3+rnd()*6,h:ring?m*.75:m*4.4,w:ring?.16+rnd()*.07:.03+rnd()*.03,z:-6+rnd()*4,sz:ring?.45+rnd()*.5:.5+rnd()*.6,rx:rnd()*6,ry:rnd()*6,rz:rnd()*6,sp:.3+rnd()*.6,dl:rnd()*.35,bd:rnd()*.5,gx:G[i][0],gy:G[i][1]});
paper.setColorAt(i,col.set(rnd()<.17?0xe2ac38:rnd()<.34?0x9a78ea:rnd()<.16?0x5b1fd0:0xc9c0de))}
s.add(paper);
const key=new T.DirectionalLight(0xffffff,2.6);key.position.set(-3,5,6);key.castShadow=true;{const q=matchMedia('(pointer:coarse)').matches?1024:2048,k=key.shadow;k.mapSize.set(q,q);k.camera.left=-7;k.camera.right=7;k.camera.top=6;k.camera.bottom=-6;k.camera.far=22;k.bias=-.0008;k.normalBias=.03;k.radius=3}const rim=new T.PointLight(0xf0bd4a,60);rim.position.set(4,-1,2.5);const back=new T.PointLight(0x9b5cff,140);back.position.set(-4,3,-4);const glow=new T.PointLight(0xffd070,0,9);s.add(key,rim,back,glow);
const o=new T.Object3D(),ss=x=>(x=Math.min(1,Math.max(0,x)))*x*(3-2*x);
let W=0,H=0,mx=0,my=0;
const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(w!==W||h!==H){W=w;H=h;r.setPixelRatio(Math.min(devicePixelRatio,opt.dpr||1.75));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}};
/* bu: 처음 터지는 장면의 진행(0~1) */const draw=(t,p,v,bu=1)=>{size();const tall=W/H<.9,k=ss(p*1.6),out=ss((p-.38)/.2),inn=ss((p-.78)/.16),gone=out*(1-inn);
mx+=((v?.x||0)-mx)*.05;my+=((v?.y||0)-my)*.05;
const kick=bu<1?Math.sin(Math.min(1,bu/.62)*3.1416):0;
cam.position.set(0,0,(tall?15:11)-(1-ss(bu))*.9);cam.lookAt(0,0,0);
const open=.12+.55*Math.sin(Math.min(1,p*2)*3.1416)+kick*.75;a.position.y=open*.5;b.position.y=-open*.5;
const cx=tall?0:2.35,cy=tall?-1.55:0,L=tall?.72:1;
logo.position.set(cx,cy+Math.sin(t*.7)*.06,-gone*1.2);logo.scale.setScalar(L*(1-.12*gone));mat.opacity=1-gone;mat.transparent=gone>0;logo.visible=gone<.99;paper.visible=inn<.99;
logo.rotation.set(.12+my*.18,-.5+mx*.35+k*.5-(1-ss(bu))*.45+Math.sin(t*.4)*.06,0);
glow.position.set(cx+.5,cy,1.2);glow.intensity=kick*90;
const gs=.29*L,turn=Math.sin(t*.35)*.16+mx*.25,ct=Math.cos(turn),st=Math.sin(turn),F=tall?.62:1,hh=Math.tan(.2793)*cam.position.z,px=mx*hh*W/H,py=-my*hh;
const tz=tall?.5:.3,ctz=Math.cos(tz),stz=Math.sin(tz),tx=.42,ctx=Math.cos(tx),stx=Math.sin(tx);
for(let i=0;i<N;i++){const q=P[i],e=ss((p-.32-q.dl*.35)/.22),u=t*q.sp,x=Math.min(1,Math.max(0,(bu-.08-q.bd)/.42)),f=1-(1-x)**4;
// 입에서 나와 소용돌이로 퍼진 뒤 계속 돕니다. 모일 때는 반대로 감겨 들어갑니다
const th=q.th+t*q.w-(1-f)*2.6+e*(1-e)*5,R=q.R*F*f*(1+.16*Math.sin(x*3.1416));let sx,sy,sz;
if(q.ring){const X=Math.cos(th)*R,Z=Math.sin(th)*R*.8,Y=q.h*F*f+Math.sin(u+i)*.06,Y1=Y*ctx-Z*stx,Z1=Y*stx+Z*ctx;sx=cx+X*ctz-Y1*stz;sy=cy+X*stz+Y1*ctz;sz=Z1-.4}
else{sx=(tall?0:.6)+Math.cos(th)*R*1.15;sy=cy*.4+q.h*(tall?1.25:1)*f+Math.sin(u+i)*.2;sz=q.z*f}
// 커서가 지나가면 종이가 비켜납니다
if(v){const dx=sx-px,dy=sy-py,d2=dx*dx+dy*dy;if(d2<2.6&&e<1){const g=(1-d2/2.6)**2*.7;sx+=dx*g;sy+=dy*g}}
o.position.set(sx+(cx+q.gx*L*ct-sx)*e,sy+(cy+q.gy*L-sy)*e,sz+(-q.gx*L*st-sz)*e);
const tw=(1-f)*9;o.rotation.set((q.rx+u*.8+tw)*(1-e),(q.ry+u*.6+tw)*(1-e)+turn*e,q.rz*(1-e));
const z0=q.sz*(tall?.7:1);o.scale.setScalar((z0+(gs-z0)*e)*(1-inn)*Math.min(1,x*7));o.updateMatrix();paper.setMatrixAt(i,o.matrix)}
paper.instanceMatrix.needsUpdate=true;r.render(s,cam)};
return {draw,env,s,cam,logo,a,b,paper,r,size,T};
}
