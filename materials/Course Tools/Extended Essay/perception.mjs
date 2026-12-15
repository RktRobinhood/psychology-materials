import * as T from './vendor/three/three.module.min.js';

const V=(x,y,z)=>new T.Vector3(x,y,z);
const views=[
 {p:[5.2,2.05,4.7],t:[0,.15,0],f:37,in:0},
 {p:[2.9,1.13,3.24],t:[.14,.16,.26],f:43,in:.21},
 {p:[2.21,1.28,-2.52],t:[.04,.05,-.08],f:47,in:.48},
 {p:[1.51,.50,1.61],t:[.35,.03,.19],f:52,in:1,folio:0},
 {p:[.24,1.18,.46],t:[-.40,.11,-.40],f:57,in:1,folio:1},
 {p:[-1.20,.36,-1.25],t:[-.20,-.08,-.27],f:54,in:1,folio:2},
 {p:[-2.36,-.06,.99],t:[0,.06,0],f:57,in:.87},
 {p:[-5.02,2.4,4.10],t:[0,.11,0],f:39,in:0},
];
const pocket={p:[1.12,.32,1.30],t:[.09,.04,.03],f:52,in:1};
const labels=['01 / The surface','02 / A closer look','03 / Weigh the evidence','04 / CBT and social anxiety','05 / MAOA and aggression','06 / Childhood adversity','07 / Find your direction','08 / Back to the surface'];
const inks=[0xf7bf86,0xcfaff5,0x92e1dd];
const total=views.length;
const atlas=new URL('./brain-anatomy.bin.gz',import.meta.url);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);

async function loadBrain(){
 const resp=await fetch(atlas);
 if(!resp.ok||!resp.body)throw Error('Brain visual unavailable');
 const raw=await new Response(resp.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), d=new DataView(raw);
 const bytes=d.getUint32(0,true);
 const parts=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,bytes)));
 let pos=4+bytes;
 return parts.map(({name,v,i})=>{
  const xyz=new Float32Array(v*3),idx=new Uint16Array(i);
  for(let j=0;j<xyz.length;j++,pos+=2)xyz[j]=d.getInt16(pos,true)/10000;
  for(let j=0;j<i;j++,pos+=2)idx[j]=d.getUint16(pos,true);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();
  return [name,g];
 });
}

function glowTexture(){
 const c=document.createElement('canvas');c.width=c.height=64;
 const s=c.getContext('2d'),g=s.createRadialGradient(32,32,0,32,32,31);
 for(const [i,a] of [[0,1],[.13,.85],[.31,.30],[.55,.09],[1,0]])g.addColorStop(i,`rgba(255,255,255,${a})`);
 s.fillStyle=g;s.fillRect(0,0,64,64);
 return new T.CanvasTexture(c);
}
function lit(color,extra={}){
 return new T.MeshStandardMaterial({color,metalness:.18,roughness:.51,...extra});
}
function folio(n){
 const group=new T.Group(), color=inks[n];
 const dark=new T.Color(color).multiplyScalar(.21);
 const paper=lit(0xdbc8af,{roughness:.73,metalness:.07});
 const front=lit(dark,{metalness:.42,roughness:.38,emissive:color,emissiveIntensity:.03});
 for(let i=0;i<3;i++){
  const leaf=new T.Mesh(new T.BoxGeometry(.62,.82,.018),i===0?front:paper);
  leaf.position.set(-i*.038,-i*.037,-i*.05);leaf.rotation.z=(i-1)*.09;group.add(leaf);
 }
 const lines=new T.LineBasicMaterial({color,transparent:true,opacity:.87});
 const draw=(pairs)=>{const g=new T.BufferGeometry().setFromPoints(pairs.map(([x,y])=>V(x,y,.016)));group.add(new T.Line(g,lines));};
 draw([[-.24,.32],[.24,.32],[.24,-.32],[-.24,-.32],[-.24,.32]]);
 const blueprints=[
  [[-.17,-.09],[-.11,.04],[-.05,.14],[.02,.16],[.09,.07],[.16,.01]],
  [[-.16,.13],[-.08,.12],[0,.03],[.09,-.08],[.16,-.10]],
  [[-.16,.10],[-.07,.04],[.01,.085],[.08,.03],[.16,.14]],
 ];
 draw(blueprints[n]);
 if(n===1)draw([[-.16,-.10],[-.08,-.08],[0,.03],[.10,.14],[.16,.14]]);
 if(n===2)draw([[-.16,-.05],[-.07,-.01],[.01,-.058],[.08,-.02],[.16,-.1]]);
 draw([[-.16,-.21],[.13,-.21]]);draw([[-.16,-.25],[.04,-.25]]);
 const ring=new T.Mesh(new T.TorusGeometry(.62,.006,8,88),new T.MeshBasicMaterial({color,transparent:true,opacity:.48}));
 ring.rotation.set(.14,.13,.09);group.add(ring);
 group.renderOrder=14;
 group.traverse(o=>{if(o.material){o.material.depthTest=false;o.material.depthWrite=false;o.material.transparent=true;o.renderOrder=14;}});
 group.visible=false;return group;
}

export async function observation(canvas,button,frame){
 if(!canvas||!frame||!('DecompressionStream' in window))return;
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setClearColor(0x0e0b18,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.32;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.023,32);
 const root=new T.Group();scene.add(root);
 scene.add(new T.HemisphereLight(0xe8cbff,0x31264c,1.26));
 for(const [color,i,x,y,z] of [[0xffdfb0,3.1,3,4,5],[0xa48bff,2.8,-4,1,1],[0x6bf4e6,3.2,1,-1,-4]]){
  const light=new T.DirectionalLight(color,i);light.position.set(x,y,z);scene.add(light);
 }
 const brain=new T.Group(),shell=[],core=[];
 root.add(brain);
 for(const [name,g] of await loadBrain()){
  const outer=/^(frontal|parietal|occipital|temporal|cerebellum)/.test(name);
  const color=outer?(/^cerebellum/.test(name)?0x886184:0xc09cb0):/hippocampus|amygdala/.test(name)?0xefae8d:/thalamus/.test(name)?0xb1a3ff:0x78aea6;
  const m=lit(color,{transparent:true,metalness:outer?.13:.29,emissive:color,emissiveIntensity:outer?.018:.12});
  const mesh=new T.Mesh(g,m);
  mesh.renderOrder=outer?4:2;brain.add(mesh);(outer?shell:core).push(m);
 }
 let seed=3161;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const fog=new T.Group(), network=new T.Group();root.add(fog,network);
 const glow=glowTexture();
 const stars=Array.from({length:570},()=>V((rand()-.5)*13,(rand()-.5)*9,(rand()-.5)*10));
 const field=new T.Points(new T.BufferGeometry().setFromPoints(stars),new T.PointsMaterial({color:0xc4a9f4,map:glow,size:.083,transparent:true,opacity:.63,depthWrite:false,blending:T.AdditiveBlending}));
 fog.add(field);
 const flashes=[],fibres=[];
 for(let i=0;i<38;i++){
  const points=Array.from({length:5},(_,j)=>V((rand()-.5)*(2.15+j*.09),(rand()-.5)*1.9,(rand()-.5)*2.62));
  const curve=new T.CatmullRomCurve3(points), color=inks[i%3], strong=i%4===0;
  const mat=new T.LineBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
  network.add(new T.Line(new T.BufferGeometry().setFromPoints(curve.getPoints(34)),mat));fibres.push([mat,strong]);
  if(strong){
   const s=new T.Sprite(new T.SpriteMaterial({color,map:glow,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));
   s.scale.setScalar(.12);network.add(s);flashes.push([s,curve,rand()]);
  }
 }
 const ringGroup=new T.Group();root.add(ringGroup);
 for(let i=0;i<2;i++){
  const m=new T.LineBasicMaterial({color:i?0xba9ded:0xdeac85,transparent:true,opacity:.28,depthWrite:false});
  const line=new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({length:96},(_,j)=>{const a=j*Math.PI/48;return V(Math.cos(a)*(2.43+i*.12),0,Math.sin(a)*(2.43+i*.12));})),m);
  line.rotation.x=i?.11:-.13;line.position.y=-1.27-i*.08;ringGroup.add(line);
 }
 const folios=[0,1,2].map(folio);scene.add(...folios);
 const cylinder=new T.Group();scene.add(cylinder);
 const rims=new T.LineBasicMaterial({color:0xbba089,transparent:true,opacity:.21,depthWrite:false});
 const shellPanel=new T.MeshBasicMaterial({color:0x564070,transparent:true,opacity:.12,side:T.DoubleSide,depthWrite:false});
 for(let j=0;j<total;j++){
  const pane=new T.Group(), a=j*Math.PI*2/total;
  pane.position.set(Math.sin(a)*5.4,.02,Math.cos(a)*5.4);pane.rotation.y=a;
  pane.add(new T.Mesh(new T.PlaneGeometry(3.92,3.82),shellPanel));
  const rectangle=[V(-1.96,-1.91,0),V(1.96,-1.91,0),V(1.96,1.91,0),V(-1.96,1.91,0)];
  pane.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(rectangle),rims));
  const mark=new T.Line(new T.BufferGeometry().setFromPoints([V(-1.84,1.74,0),V(-1.84,1.8,0),V(-1.55,1.8,0)]),rims);
  pane.add(mark);cylinder.add(pane);
 }
 let at=0,inside=false,start=null,raf=0,seen=true,disposed=false,last=0,paused=false;
 const still=()=>paused||reduce.matches;
 let actual={p:V(...views[0].p),t:V(...views[0].t),f:views[0].f,in:0};
 let aim=views[0], spin=0, desired=0, stageAngle=0;
 const pointer=new T.Vector2(), drift=new T.Vector2(), origin=new T.Vector3(), tmp=new T.Vector3();
 const mix=(x,y,a)=>x+(y-x)*a;
 function enter(index){
  let delta=(index-at+total)%total;if(delta>total/2)delta-=total;
  if(delta===0&&canvas.dataset.destination===String(at))return;
  desired+=delta*Math.PI*2/total;at=index;inside=false;aim=views[index];go();
 }
 function go(){
  const s=document.querySelector('.scene-label');if(s)s.textContent=inside?'01 / Inside the brain':labels[at];
  const zoomable=at===0;
  button.hidden=!zoomable;
  button.textContent=inside?'Back to the surface ↑':'Enter the brain →';
  button.setAttribute('aria-pressed',String(inside));
  start={time:performance.now(),...actual,p:actual.p.clone(),t:actual.t.clone(),spin};
  canvas.dataset.destination=String(at);
  delete canvas.dataset.settled;
  wake();
 }
 function draw(now){
  raf=0;if(disposed||!seen||frame.clientWidth===0)return;
  if(!still()&&now-last<(frame.clientWidth<690?35:27)){wake();return;}
  const dt=Math.min(.05,(now-last)/1000||.016);last=now;
  const u=start?(still()?1:Math.min(1,(now-start.time)/1320)):1;
  const q=u*u*(3-2*u);
  if(start){
   spin=mix(start.spin,desired,q);
   actual.p.copy(start.p).lerp(tmp.fromArray(aim.p),q);
   actual.t.copy(start.t).lerp(tmp.fromArray(aim.t),q);
   actual.f=mix(start.f,aim.f,q);actual.in=mix(start.in,aim.in,q);
   if(u===1){start=null;canvas.dataset.settled=String(at);}
  }
  cylinder.rotation.y=-spin;
  const pulse=still()?0:Math.sin(now*.00055);
  stageAngle=still()?spin:mix(stageAngle,spin,Math.min(1,dt*13));
  // Visible ambient motion, separate from the cylinder's navigation.
  // Keep close-up landmarks stable when the visitor has entered the brain.
  const breath=still()?0:Math.sin(now*.00082);
  const outside=1-smooth(.12,.8,actual.in);
  brain.rotation.y=.25*Math.sin(spin)+breath*(.07+.28*outside);
  brain.rotation.x=breath*.075*outside;
  brain.position.y=pulse*.065*outside;
  field.rotation.y=-stageAngle*.38+pulse*.035;
  drift.lerp(still()?origin:pointer,1-Math.exp(-dt*4));
  camera.position.copy(actual.p);camera.position.x+=drift.x*.13+pulse*.035;camera.position.y+=drift.y*.095+pulse*.025;
  camera.fov=frame.clientWidth<690?Math.min(101,T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(actual.f/2))*.88/Math.max(.35,camera.aspect)))):actual.f;
  camera.lookAt(actual.t);camera.updateProjectionMatrix();
  const s=smooth(.05,.86,actual.in);
  for(const m of shell){m.opacity=mix(1,.025,s);m.depthWrite=s<.12;}
  for(const m of core){m.opacity=mix(.76,aim.folio===undefined?.92:.62,s);}
  ringGroup.visible=s<.67;for(const a of ringGroup.children)a.material.opacity=.3*(1-s);
  for(const [m,strong] of fibres)m.opacity=(strong?.35:.15)*s;
  for(const [p,c,o] of flashes){p.material.opacity=s*.88;p.position.copy(c.getPoint((o+(still()?0:now*.000074))%1));}
  for(const [n,g] of folios.entries()){
   g.visible=aim.folio===n&&u>.44;
   if(!g.visible)continue;
   camera.getWorldDirection(tmp);
   g.position.copy(camera.position).addScaledVector(tmp,1.83);
   tmp.setFromMatrixColumn(camera.matrixWorld,0);
   g.position.addScaledVector(tmp,.19);
   g.quaternion.copy(camera.quaternion);
   g.rotateY((n-1)*.23+(1-q)*.48);
   g.rotateZ(still()?0:Math.sin(now*.0008+n)*.025);
   g.scale.setScalar(.65+.35*smooth(.44,.92,u));
  }
  renderer.render(scene,camera);
  if(!still()&&seen)wake();
 }
 function wake(){if(!raf&&!disposed&&seen&&document.visibilityState!=='hidden')raf=requestAnimationFrame(draw);}
 const fit=()=>{
  const w=frame.clientWidth,h=frame.clientHeight;if(w<1||h<1)return;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,w<560?1.35:1.65));renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.setViewOffset(w,h,w>690?-w*.245:-w*.24,h*.21,w,h);wake();
 };
 const r=new ResizeObserver(fit);r.observe(frame);
 const visibility=new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)wake();});visibility.observe(frame);
 frame.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||still())return;const b=frame.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);wake();});
 frame.addEventListener('pointerleave',()=>{pointer.set(0,0);wake();});
 button.addEventListener('click',()=>{inside=!inside;aim=inside?pocket:views[at];go();});
 document.addEventListener('visibilitychange',wake);reduce.addEventListener('change',wake);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disposed=true;frame.classList.remove('rendered');button.hidden=true;});
 canvas.addEventListener('webglcontextrestored',()=>{disposed=false;frame.classList.add('rendered');go();fit();});
 canvas.hidden=false;frame.classList.add('rendered');fit();
 return {enter,setPaused(value){paused=value;wake();}};
}
