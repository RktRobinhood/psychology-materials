import * as T from './vendor/three/three.module.min.js';

const V=(x,y,z)=>new T.Vector3(x,y,z);
const total=8;
const view={position:V(5.2,2.05,4.7),target:V(0,.15,0),fov:39};
const atlas=new URL('./brain-anatomy.bin.gz',import.meta.url);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');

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
export async function observation(canvas,frame){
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
 const glow=glowTexture();
 const stars=Array.from({length:225},()=>V((rand()-.5)*13,(rand()-.5)*9,(rand()-.5)*10));
 const field=new T.Points(new T.BufferGeometry().setFromPoints(stars),new T.PointsMaterial({color:0xc4a9f4,map:glow,size:.069,transparent:true,opacity:.28,depthWrite:false,blending:T.AdditiveBlending}));
 scene.add(field);
 const ringGroup=new T.Group();root.add(ringGroup);
 for(let i=0;i<2;i++){
  const m=new T.LineBasicMaterial({color:i?0xba9ded:0xdeac85,transparent:true,opacity:.28,depthWrite:false});
  const line=new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({length:96},(_,j)=>{const a=j*Math.PI/48;return V(Math.cos(a)*(2.43+i*.12),0,Math.sin(a)*(2.43+i*.12));})),m);
  line.rotation.x=i?.11:-.13;line.position.y=-1.27-i*.08;ringGroup.add(line);
 }
 const cylinder=new T.Group();scene.add(cylinder);
 const rims=new T.LineBasicMaterial({color:0xbba089,transparent:true,opacity:.14,depthWrite:false});
 const shellPanel=new T.MeshBasicMaterial({color:0x564070,transparent:true,opacity:.07,side:T.DoubleSide,depthWrite:false});
 for(let j=0;j<total;j++){
  const pane=new T.Group(), a=j*Math.PI*2/total;
  pane.position.set(Math.sin(a)*5.4,.02,Math.cos(a)*5.4);pane.rotation.y=a;
  pane.add(new T.Mesh(new T.PlaneGeometry(3.92,3.82),shellPanel));
  const rectangle=[V(-1.96,-1.91,0),V(1.96,-1.91,0),V(1.96,1.91,0),V(-1.96,1.91,0)];
  pane.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(rectangle),rims));
  const mark=new T.Line(new T.BufferGeometry().setFromPoints([V(-1.84,1.74,0),V(-1.84,1.8,0),V(-1.55,1.8,0)]),rims);
  pane.add(mark);cylinder.add(pane);
 }
 let at=0,start=null,raf=0,seen=true,disposed=false,last=0,paused=false,spin=0,desired=0;
 const still=()=>paused||reduce.matches;
 for(const m of shell){m.opacity=1;m.depthWrite=true;}
 for(const m of core){m.opacity=0;m.depthWrite=false;}
 function enter(index){
  let delta=(index-at+total)%total;if(delta>total/2)delta-=total;
  if(delta===0&&canvas.dataset.destination===String(at))return;
  at=index;desired+=delta*Math.PI*2/total;
  start={time:performance.now(),spin};
  canvas.dataset.destination=String(at);delete canvas.dataset.settled;
  wake();
 }
 function draw(now){
  raf=0;if(disposed||!seen||frame.clientWidth===0)return;
  if(!still()&&now-last<(frame.clientWidth<690?38:32)){wake();return;}
  last=now;
  if(start){
   const u=still()?1:Math.min(1,(now-start.time)/820);
   const t=u*u*(3-2*u);
   spin=start.spin+(desired-start.spin)*t;
   if(u===1){start=null;canvas.dataset.settled=String(at);}
  }
  // Only the far background panels travel between chapters; the camera never moves.
  cylinder.rotation.y=-spin;
  const breath=still()?0:Math.sin(now*.00073);
  brain.rotation.y=breath*.28;
  brain.rotation.x=breath*.038;
  brain.position.y=breath*.032;
  field.rotation.y=breath*.022;
  camera.fov=frame.clientWidth<690?Math.min(101,T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(view.fov/2))*.88/Math.max(.35,camera.aspect)))):view.fov;
  camera.position.copy(view.position);
  camera.lookAt(view.target);camera.updateProjectionMatrix();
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
 document.addEventListener('visibilitychange',wake);reduce.addEventListener('change',wake);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disposed=true;canvas.hidden=true;});
 canvas.addEventListener('webglcontextrestored',()=>{disposed=false;canvas.hidden=false;fit();});
 canvas.hidden=false;fit();
 return {enter,setPaused(value){paused=value;wake();}};
}
