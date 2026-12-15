
import * as T from './vendor/three/three.module.min.js';

// Original explanatory geometry: a brain-like silhouette, not an anatomical map.
export function observation(canvas,control,frame){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.setClearColor(0x000000,0);
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,70);
  camera.position.set(0,.14,10.9);camera.lookAt(0,0,0);
  const lab=new T.Group();
  lab.scale.setScalar(1.03);
  scene.add(lab);
  const palette=[0x81becd,0x7b9ebd,0xb3a6e2,0xf0d6a0,0xc6a6e2,0x8db9cb,0x94cfc6];
  const profile=[[-2.36,-.62],[-2.62,-.16],[-2.46,.33],[-2.23,.57],[-2.11,1],[-1.65,1.21],[-1.29,1.55],[-.68,1.57],[-.34,1.76],[.28,1.7],[.7,1.61],[1.12,1.62],[1.63,1.38],[1.83,1.11],[2.18,.97],[2.53,.58],[2.61,.25],[2.82,-.19],[2.67,-.61],[2.29,-.83],[2.1,-1.08],[1.58,-1.24],[1.17,-1.16],[.82,-1.43],[.53,-1.45],[.74,-1.89],[.43,-2.03],[.03,-1.48],[-.55,-1.36],[-.85,-1.09],[-1.17,-1.17],[-1.68,-1.13],[-1.95,-.92],[-2.23,-.89]];
  const folds=[
    [[-2.19,.28],[-1.88,.49],[-1.43,.38],[-1.16,.07],[-1.27,-.22],[-.99,-.43]],
    [[-1.85,1.06],[-1.49,.83],[-1.43,.52],[-1.17,.46],[-.92,.64],[-.67,.53],[-.61,.26]],
    [[-.78,1.43],[-.49,1.24],[-.51,.99],[-.27,.8],[.08,.82],[.43,1],[.75,.91],[.86,.63],[.77,.49]],
    [[-.71,-.71],[-.87,-.34],[-.51,-.11],[-.26,-.21],[-.11,-.54],[.18,-.74],[.53,-.64]],
    [[.12,1.44],[.33,1.25],[.62,1.33],[.99,1.28],[1.1,1.02]],
    [[.07,.53],[.4,.5],[.59,.27],[.45,.02],[.22,.04],[.06,.11]],
    [[1.14,1.27],[1.42,.99],[1.34,.64],[1.64,.44],[1.91,.53],[2.15,.3],[2.09,.02]],
    [[-2.28,-.37],[-2.01,-.21],[-1.71,-.34],[-1.52,-.64],[-1.19,-.74]],
    [[.83,-.7],[1.21,-.5],[1.44,-.69],[1.73,-.83],[2.06,-.71]],
    [[.91,.14],[1.24,.24],[1.51,.06],[1.61,-.19],[1.95,-.3],[2.3,-.18]],
    [[.35,-1.18],[.48,-.93],[.67,-.9],[.96,-1.09]]
  ];
  function mat(color,opacity=1){return new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,side:T.DoubleSide,depthWrite:opacity===1});}
  function curve(points,closed=false){return new T.CatmullRomCurve3(points.map(([x,y,z=0])=>new T.Vector3(x,y,z)),closed,'centripetal');}
  function line(parent,pts,col,alpha=.85,closed=false){
    const b=new T.BufferGeometry().setFromPoints(curve(pts,closed).getPoints(Math.max(20,pts.length*8)));
    const m=new T.Line(b,new T.LineBasicMaterial({color:col,transparent:true,opacity:alpha,depthWrite:false}));
    parent.add(m);return m;
  }
  function tube(parent,pts,color,width=.014,opacity=.86,closed=false){
    const v=new T.Mesh(new T.TubeGeometry(curve(pts,closed),Math.max(32,pts.length*7),width,7,closed),mat(color,opacity));
    parent.add(v);return v;
  }
  function shapeFrom(pts){const shape=new T.Shape();curve(pts,true).getPoints(140).forEach((p,i)=>i?shape.lineTo(p.x,p.y):shape.moveTo(p.x,p.y));shape.closePath();return shape;}
  const planes=[], bounds=[[-3.05,-2.08],[3.05,-2.08],[3.05,2.08],[-3.05,2.08]];
  const glow=document.createElement('canvas');glow.width=glow.height=64;
  const gc=glow.getContext('2d'),gg=gc.createRadialGradient(32,32,1,32,32,31);
  gg.addColorStop(0,'#ffeba3ee');gg.addColorStop(.14,'#ffdc8f99');gg.addColorStop(.42,'#eaa9e54c');gg.addColorStop(1,'#ddb6f000');
  gc.fillStyle=gg;gc.fillRect(0,0,64,64);
  const glowMap=new T.CanvasTexture(glow);glowMap.colorSpace=T.SRGBColorSpace;
  const dark=new T.Group();scene.add(dark);
  for(let k=0;k<7;k++){
    const plate=new T.Group();lab.add(plate);planes.push(plate);
    plate.position.z=(k-3)*.268;
    const p=new T.Mesh(new T.PlaneGeometry(6.13,4.17),mat(palette[k],k===3?.085:.034));
    plate.add(p);
    line(plate,bounds,palette[k],k===3?.59:.23,true);
    for(const [j,[x,y]] of bounds.entries()){
      const sx=Math.sign(x),sy=Math.sign(y);line(plate,[[x-sx*.23,y],[x,y],[x,y-sy*.23]],palette[(k+j)%7],.68);
    }
    if(k===3){
      const tint=new T.Mesh(new T.ShapeGeometry(shapeFrom(profile)),mat(0xc09bef,.12));tint.position.z=.007;plate.add(tint);
    }
    for(let j=0;j<4;j++){
      const y=-1.58+j*.98+k*.055;
      line(plate,[[-2.87,y],[-2.73,y]],0xa4c3cf,.37);
      line(plate,[[2.83,y], [2.95,y]],0xa4c3cf,.27);
    }
    if(k===1||k===3||k===5){
      const pr=profile.map(([x,y])=>[x*(k===3?1:.974),y*(k===3?1:.963),.012]);
      tube(plate,pr,palette[k],k===3?.019:.009,k===3?.96:.48,true);
    }
    for(let j=0;j<folds.length;j++){
      if((j*3+1)%7!==k)continue;
      tube(plate,folds[j].map(([x,y])=>[x,y,.025]),palette[(k+2)%7],.021,.88);
      for(const [x,y] of [folds[j][0],folds[j].at(-1)]){
        const dot=new T.Mesh(new T.SphereGeometry(.045,9,8),mat(0xf9d893));dot.position.set(x,y,.045);plate.add(dot);
        const glowDot=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:0xffe1a7,transparent:true,opacity:.69,depthWrite:false}));
        glowDot.position.set(x,y,.07);glowDot.scale.set(.29,.29,1);plate.add(glowDot);
      }
    }
  }
  // Dim calibration grid and registration marks behind the seven plates.
  for(let i=-7;i<=7;i++){
    const x=i*.51;
    line(dark,[[x,-2.2,-1.18],[x,2.25,-1.18]],0x81c8c3,i%2===0?.19:.095);
  }
  for(let i=-5;i<=5;i++){
    const y=i*.45;
    line(dark,[[-3.55,y,-1.18],[3.55,y,-1.18]],0x81c8c3,i%2===0?.19:.095);
  }
  const ring=Array.from({length:105},(_,i)=>{const j=i/104*Math.PI*2;return [Math.cos(j)*2.28,Math.sin(j)*2.27,-1.14]});
  line(dark,ring,0xb69ddb,.31);
  for(let i=0;i<32;i++){
    const a=Math.PI*2*i/32;
    line(dark,[[Math.cos(a)*2.30,Math.sin(a)*2.30,-1.14],[Math.cos(a)*(i%4===0?2.47:2.38),Math.sin(a)*(i%4===0?2.47:2.38),-1.14]],0xd1bdf4,i%4===0?.43:.26);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frameID=0,stage=0,pointerX=0,pointerY=0,ready=false;
  function render(){
    frameID=0;
    const ay=stage===0?pointerX*.17:stage===1?.54:-.48;
    const ax=stage===0?pointerY*.13:stage===1?.04:-.17;
    const p=reduced.matches?1:.13;
    lab.rotation.x+=(ax-lab.rotation.x)*p;
    lab.rotation.y+=(ay-lab.rotation.y)*p;
    let remaining=Math.abs(ay-lab.rotation.y)+Math.abs(ax-lab.rotation.x);
    planes.forEach((m,k)=>{
      const z=(k-3)*(stage===0?.268:.56),x=(k-3)*(stage===0?0:.13);
      m.position.z+=(z-m.position.z)*p;m.position.x+=(x-m.position.x)*p;
      remaining+=Math.abs(z-m.position.z)*.15;
    });
    renderer.render(scene,camera);
    if(!ready){ready=true;canvas.hidden=false;control.hidden=false;frame.classList.add('rendered');}
    if(remaining>.004&&!reduced.matches)wake();
  }
  function wake(){if(!frameID&&!document.hidden)frameID=requestAnimationFrame(render);}
  function fit(){
    const w=frame.clientWidth,h=frame.clientHeight;if(w<4||h<4)return;
    renderer.setSize(w,h,false);camera.aspect=w/h; camera.position.z=w/h<1.2?12.3:10.9;camera.updateProjectionMatrix();wake();
  }
  frame.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||reduced.matches||stage!==0)return;
    const r=frame.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width-.5;pointerY=(e.clientY-r.top)/r.height-.5;wake();
  },{passive:true});
  frame.addEventListener('pointerleave',()=>{pointerX=pointerY=0;wake();},{passive:true});
  control.addEventListener('click',()=>{stage=(stage+1)%3;control.setAttribute('aria-label','Change viewpoint. '+['Aligned','Layers angled right','Layers angled left'][stage]);wake();});
  const obs=new ResizeObserver(fit);obs.observe(frame);
  document.addEventListener('visibilitychange',wake);
  reduced.addEventListener('change',wake);
  canvas.addEventListener('webglcontextlost',()=>{
    cancelAnimationFrame(frameID);obs.disconnect();canvas.hidden=true;control.hidden=true;frame.classList.remove('rendered');
  },{once:true});
  fit();
}
