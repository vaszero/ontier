/* 첫 화면 3D: 청록 유리 구슬과 그 둘레를 도는 인기 교육 이름 띠 (순서: 강사 의뢰글 1,000건 집계) */
(async()=>{
const T=window.THREE,cv=document.getElementById('gl'),box=document.getElementById('hero');if(!T)return;
let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch{return}
try{await document.fonts.load('800 80px PV','사람과 조직')}catch{}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),C=new T.PerspectiveCamera(30,1,.1,100);
/* 사진 스튜디오처럼 흰 조명판이 비치게 */
const E=new T.Scene();E.background=new T.Color(0x48605c);
const lamp=(x,y,z,w,h,k,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};
lamp(-6,7,5,5,7,7);lamp(7,3,4,1.4,9,6);lamp(0,9,-3,10,4,4);lamp(0,-8,0,20,20,.3,0xf2e9da);lamp(5,-1,-8,10,6,.5,0x9fe8da);
S.environment=new T.PMREMGenerator(R).fromScene(E,.015).texture;
const key=new T.DirectionalLight(0xffffff,1.1);key.position.set(-5,11,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:30});key.shadow.radius=9;key.shadow.bias=-.0005;S.add(key);
const G=new T.Group();S.add(G);
const M=(c,o)=>new T.MeshPhysicalMaterial({color:c,roughness:.3,clearcoat:.8,clearcoatRoughness:.15,...o});
const add=(g,m,p=G)=>{const x=new T.Mesh(g,m);x.castShadow=x.receiveShadow=true;p.add(x);return x};
add(new T.SphereGeometry(1.75,128,128),M(0x02473f,{roughness:.16,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:.8}));
const r2=add(new T.TorusGeometry(2.95,.018,16,240),M(0xd9b98a,{metalness:1,roughness:.2}));
const fl=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.13}));fl.rotation.x=-Math.PI/2;fl.position.y=-3;fl.receiveShadow=true;S.add(fl);
const words=['리더십','소통','팀빌딩','CS','AI 활용','법정의무교육','조직문화','보고서 작성','힐링'];
const BR=2.42,BH=.66,c=document.createElement('canvas'),x=c.getContext('2d');c.width=Math.min(innerWidth<=700?4096:8192,R.capabilities.maxTextureSize);c.height=Math.round(c.width*BH/(2*Math.PI*BR));
const u=c.height;x.fillStyle='#fdfdfb';x.fillRect(0,0,c.width,u);x.font=`800 ${u*.6}px PV,Pretendard,"Malgun Gothic",sans-serif`;x.textBaseline='middle';x.letterSpacing=-u*.025+'px';
const ws=words.map(w=>x.measureText(w).width),gap=(c.width-ws.reduce((a,b)=>a+b,0))/words.length;let px=gap/2;
words.forEach((w,i)=>{x.fillStyle=i%2?'#15212b':'#0b6a63';x.fillText(w,px,u*.54);px+=ws[i]+gap;x.fillStyle='#d9b98a';x.beginPath();x.arc(px-gap/2,u*.5,u*.055,0,7);x.fill()});
const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;tx.anisotropy=R.capabilities.getMaxAnisotropy();
const band=new T.Group();band.rotation.order='ZXY';S.add(band);
const cyl=(r,m)=>add(new T.CylinderGeometry(r,r,BH,256,1,true),m,band);
cyl(BR,new T.MeshPhysicalMaterial({map:tx,roughness:.5,clearcoat:.3,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.3}));cyl(BR-.05,M(0xdfe9e6,{side:T.BackSide}));
[-1,1].forEach(v=>{const e=add(new T.TorusGeometry(BR-.025,.034,20,256),M(0xffffff),band);e.rotation.x=Math.PI/2;e.position.y=v*BH/2});
const pearls=[[0xe2683f,.15,.4],[0x2bb3a3,.13,3.6]].map(([c,s,a])=>({m:add(new T.SphereGeometry(s,48,48),M(c,{roughness:.12})),a}));
let mob,W,H;const size=()=>{W=box.clientWidth;H=box.clientHeight;mob=W<=700;R.setSize(W,H,false);C.aspect=W/H;
 /* 구슬을 PC에서는 오른쪽, 휴대폰에서는 위쪽에 */
 const d=mob?Math.max(17,11.6/C.aspect*.98):Math.max(14.6,23/C.aspect);C.position.set(0,1.1,d);const h=d*Math.tan(Math.PI/12);C.userData={h};
 if(mob)C.setViewOffset(W,H,0,H*.27,W,H);else C.setViewOffset(W,H,-W*.21,-H*.01,W,H);C.updateProjectionMatrix()};
addEventListener('resize',()=>{size();draw()});size();
let mx=0,my=0,ax=0,ay=0,t=2.2,last=0,vis=true,q=new T.Vector3();
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
function draw(){
 const p=Math.min(1,scrollY/(H||1));C.position.x=ax*1.6;C.position.y=1.1-ay+p*1.5;C.lookAt(0,0,0);
 r2.rotation.set(1.32,.5+Math.sin(t*.25)*.06,0);
 pearls.forEach(o=>{const a=o.a+t*.22;o.m.position.set(Math.cos(a)*2.95,Math.sin(a)*2.95,0).applyEuler(r2.rotation)});
 band.rotation.set(.3+Math.sin(t*.3)*.03,-t*.16+.05,.2);
 G.rotation.y=p*.5;R.render(S,C)}
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!still)requestAnimationFrame(loop)}).observe(box);
let run=false;function loop(n){if(!vis){run=false;last=0;return}if(run===n)return;run=n;const d=last?Math.min(.05,(n-last)/1000):0;last=n;t+=d;ax+=(mx-ax)*.04;ay+=(my-ay)*.04;draw();requestAnimationFrame(loop)}
draw();
})();
