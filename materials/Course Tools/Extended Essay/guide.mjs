
const $=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>[...p.querySelectorAll(s)];
const root=document.documentElement,guide=$('#guide'),stops=all('.stop',guide),nav=all('.mast nav a'),dock=$('.dock');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let paused=false;try{paused=localStorage.getItem('mindfield-ee-motion')==='off';}catch{}
const motion=$('#motion'),readMore=$('#chapter-scroll');const noMotion=()=>paused||reduce.matches;
let scene=null,index=0,wheelTime=0,wheelSum=0,wheelDone=false,touch=null;
const wrap=n=>(n+stops.length)%stops.length;
const find=hash=>stops.findIndex(s=>'#'+s.id===hash);
function show(i,{push=false,focus=false}={}){
 if(i<0||i>=stops.length)return;
 const old=index;index=i;
 const headingFocus=focus||document.activeElement?.closest('.stop');
 root.dataset.chapter=String(i);
 root.style.setProperty('--sweep',String(i===old?0:((i-old+stops.length)%stops.length<=stops.length/2?1:-1)));
 scene?.enter(i);
 const section=stops[i];
 stops.forEach((s,j)=>s.hidden=j!==i);
 for(const [j,link] of nav.entries())if(j===i)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
 for(const [id,n,word] of [['#prev',wrap(i-1),'Previous'],['#next',wrap(i+1),'Next']]){
  const a=$(id);a.href='#'+stops[n].id;a.setAttribute('aria-label',word+': '+nav[n].textContent);
 }
 $('#position').textContent=String(i+1).padStart(2,'0')+' / '+String(stops.length).padStart(2,'0');
 if(push&&location.hash!=='#'+section.id)history.pushState(null,'','#'+section.id);
 guide.scrollTo({top:0,behavior:'instant'});
 requestAnimationFrame(syncScrollCue);
 if(headingFocus)(section.querySelector('h1[tabindex],h2[tabindex]')||section).focus({preventScroll:true});
 const a=nav[i],re=a.getBoundingClientRect(),bar=a.parentElement,rb=bar.getBoundingClientRect();
 if(re.right>rb.right||re.left<rb.left)bar.scrollBy({left:re.left-rb.left-10,behavior:'instant'});
}
function syncScrollCue(){
 const remaining=guide.scrollHeight-guide.clientHeight-guide.scrollTop;
 const hide=remaining<=8;
 if(hide&&document.activeElement===readMore)guide.focus({preventScroll:true});
 readMore.hidden=hide;
}
guide.addEventListener('scroll',syncScrollCue,{passive:true});
const readSize=new ResizeObserver(syncScrollCue);readSize.observe(guide);
for(const stop of stops)readSize.observe(stop);
readMore.addEventListener('click',()=>{
 guide.focus({preventScroll:true});
 guide.scrollBy({top:Math.max(150,guide.clientHeight*.79),behavior:noMotion()?'instant':'smooth'});
});
function route(){
 const i=find(location.hash);show(i<0?0:i);
 const hash=location.hash;
 if(hash==='#statistics'||hash==='#ee-psych-what')requestAnimationFrame(()=>$(hash).scrollIntoView({block:'start'}));
}
root.classList.add('ready');dock.hidden=false;route();
addEventListener('popstate',route);addEventListener('hashchange',route);
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
 const i=find(a.hash);
 if(i>=0){e.preventDefault();show(i,{push:true,focus:!dock.contains(a)});}
 else if(a.hash==='#statistics'||a.hash==='#ee-psych-what'){e.preventDefault();$(a.hash).focus({preventScroll:true});$(a.hash).scrollIntoView({block:'start',behavior:noMotion()?'instant':'smooth'});}
});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('select,[contenteditable],.prompt,.exemplar-docs,.grade-table-scroll'))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(wrap(index+(e.key==='ArrowRight'?1:-1)),{push:true});}
});
function sideways(e){
 if(e.target.closest('.exemplar-docs,.grade-table-scroll')||e.ctrlKey||e.metaKey||Math.abs(e.deltaX)<2||Math.abs(e.deltaX)<Math.abs(e.deltaY)*1.45)return;
 e.preventDefault();
 const now=performance.now();if(now-wheelTime>205){wheelSum=0;wheelDone=false;}wheelTime=now;
 if(wheelDone)return;
 wheelSum+=e.deltaX*(e.deltaMode===1?25:e.deltaMode===2?90:1);
 if(Math.abs(wheelSum)>67){wheelDone=true;show(wrap(index+(wheelSum>0?1:-1)),{push:true});}
}
guide.addEventListener('wheel',sideways,{passive:false});
dock.addEventListener('wheel',sideways,{passive:false});
guide.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||!e.isPrimary||e.target.closest('a,button,input,select,.prompt,.exemplar-docs,.grade-table-scroll')){touch=null;return;}
 touch=[e.pointerId,e.clientX,e.clientY];
},{passive:true});
guide.addEventListener('pointercancel',()=>{touch=null;},{passive:true});
guide.addEventListener('pointerup',e=>{
 if(!touch||touch[0]!==e.pointerId)return;
 const dx=e.clientX-touch[1],dy=e.clientY-touch[2];touch=null;
 if(Math.abs(dx)>=65&&Math.abs(dx)>Math.abs(dy)*1.6)show(wrap(index+(dx<0?1:-1)),{push:true});
},{passive:true});
const theme=$('#theme');$('.theme').hidden=false;theme.value=root.dataset.theme||'system';
theme.addEventListener('change',()=>{
 const mode=theme.value;
 if(mode==='system')delete root.dataset.theme;else root.dataset.theme=mode;
 try{if(mode==='system')localStorage.removeItem('mindfield-ee-theme');else localStorage.setItem('mindfield-ee-theme',mode);}catch{}
});
const copy=$('#copy');copy.hidden=false;
copy.addEventListener('click',async()=>{
 const prompt=$('#prompt'),status=$('#copy-status');
 try{await navigator.clipboard.writeText(prompt.textContent.trim());status.textContent='Copied.';}
 catch{const range=document.createRange();range.selectNodeContents(prompt);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);status.textContent='Prompt selected. Use your browser’s Copy command.';}
});
function showMotion(){
 root.dataset.motion=paused?'off':'on';
 motion.setAttribute('aria-pressed',String(paused));
 motion.textContent=paused?'Resume motion':'Pause motion';
 motion.hidden=!scene||reduce.matches;
 scene?.setPaused(paused);
}
motion.addEventListener('click',()=>{
 paused=!paused;
 try{localStorage.setItem('mindfield-ee-motion',paused?'off':'on');}catch{}
 showMotion();
});
reduce.addEventListener('change',showMotion);
showMotion();
if(typeof WebGL2RenderingContext!=='undefined'){
 const canvas=$('#perception'),btn=$('#viewpoint'),frame=$('#scope');
 import('./perception.mjs').then(({observation})=>observation(canvas,btn,frame)).then(controller=>{if(controller){scene=controller;showMotion();scene.enter(index);}}).catch(()=>{});
}

// Only read a document after the reader chooses it. Originals stay at the
// pinned GitHub revision; no PDF or subscribed source is copied to Pages.
const exemplarOrigin='https://raw.githubusercontent.com/RktRobinhood/psychology-materials/85b7f061793cf6c97c1b4619bdbe223916123790/materials/Course%20Tools/Extended%20Essay/EE%20Psy/';
for(const docs of all('.exemplar-docs')){
 const pane=$('.pdf-pane',docs),frame=$('iframe',docs),status=$('.pdf-status',docs);
 const open=$('.pdf-open',docs),expand=$('.pdf-expand',docs),close=$('.pdf-close',docs);
 const links=all('.pdf-links a',docs);
 let active=null, controller=null, blob=null, full=false;
 function clearPDF(){
  controller?.abort(); controller=null;
  frame.hidden=true;frame.removeAttribute('src');
  if(blob){URL.revokeObjectURL(blob);blob=null;}
  expand.hidden=true;
 }
 close.addEventListener('click',async()=>{
  if(document.fullscreenElement===pane)await document.exitFullscreen().catch(()=>{});
  clearPDF();pane.hidden=true;active?.removeAttribute('aria-current');active?.focus();active=null;
 });
 expand.addEventListener('click',async()=>{
  try{
   if(document.fullscreenElement===pane)await document.exitFullscreen();
   else await pane.requestFullscreen();
  }catch{status.textContent='Full screen is unavailable. Use Open original for a larger reader.';}
 });
 document.addEventListener('fullscreenchange',()=>{
  const isFull=document.fullscreenElement===pane;
  if(full||isFull)expand.textContent=isFull?'Exit full screen':'Full screen';
  full=isFull;
 });
 for(const link of links){
  link.addEventListener('click',async(e)=>{
   if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
   if(!navigator.pdfViewerEnabled)return;
   e.preventDefault();
   if(active===link&&!pane.hidden)return;
   clearPDF();active?.removeAttribute('aria-current');active=link;
   link.setAttribute('aria-current','true');
   pane.hidden=false;
   const label=link.textContent.trim();
   status.textContent='Loading '+label.toLowerCase()+'…';
   open.href=link.href;
   frame.title=label+' PDF, exemplar '+docs.closest('[data-folio]').dataset.folio;
   const pending=new AbortController();controller=pending;
   try{
    const filename=link.dataset.file;
    if(!/^EE_psych_(?:example0[1-3](?:_assessed)?|RPF0[1-3])_en\.pdf$/.test(filename))throw new Error('Unknown document');
    const response=await fetch(exemplarOrigin+filename,{signal:pending.signal,credentials:'omit'});
    if(!response.ok)throw new Error('Document unavailable');
    const bytes=await response.arrayBuffer();
    if(controller!==pending)return;
    if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw new Error('Not a PDF');
    blob=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));frame.src=blob+'#view=FitH';
    frame.hidden=false;expand.hidden=!document.fullscreenEnabled;
    status.textContent=label;
   }catch(error){
    if(controller===pending&&error.name!=='AbortError')status.textContent='Preview unavailable. Use Open original to read the PDF.';
   }
  });
 }
}
