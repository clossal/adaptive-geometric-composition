import * as THREE from './three.module.js';

const palette={
  'Romper / bodysuit':0xe9a39a,'Heart':0xb3d1e4,'Baby shirt':0xb6d6b7,
  'Teddy bear':0xd9c2e1,'Baby bottle':0xf1ce9f,'Stroller':0xe9a39a,
  'Rattle':0xe2d4ad,'Baby bootie':0xf0c2d6
};
const data=await fetch('comparative_data.json').then(r=>{if(!r.ok)throw Error('Validated comparison data missing');return r.json()});
const stages=data.layouts;
const oldById=new Map(stages[4].cookies.map(c=>[c.id,c]));
const changed=data.changed_instance_ids;
const root=document.getElementById('scene');
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(root.clientWidth,root.clientHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=.95;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
root.append(renderer.domElement);
root.style.position='relative';
const liveOverlay=document.createElement('canvas');
liveOverlay.className='scene-overlay';root.append(liveOverlay);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x223739);
scene.add(new THREE.HemisphereLight(0xfff9ec,0x77908b,.9));
scene.add(new THREE.AmbientLight(0xffffff,.2));
const key=new THREE.DirectionalLight(0xffedcf,1.95);key.position.set(-280,-340,540);key.castShadow=true;
key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-750;key.shadow.camera.right=750;
key.shadow.camera.top=650;key.shadow.camera.bottom=-650;key.shadow.camera.near=1;key.shadow.camera.far=1400;
key.shadow.bias=-.00008;key.shadow.normalBias=.05;key.shadow.radius=2;scene.add(key);
const fill=new THREE.DirectionalLight(0xcce6ef,.65);fill.position.set(420,420,300);scene.add(fill);
const trayOffsets=[[-178,116],[178,116],[-178,-116],[178,-116]];
const trays=[],objects=[];
const floorMat=new THREE.MeshStandardMaterial({color:0x395454,roughness:.93});
const wood=new THREE.MeshStandardMaterial({color:0xc5a57d,roughness:.73});
const baseMat=new THREE.MeshStandardMaterial({color:0xd9bea0,roughness:.8});
const liner=new THREE.MeshStandardMaterial({color:0xf6f0e3,roughness:.92});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(1800,1300),floorMat);
floor.position.z=-13;floor.receiveShadow=true;scene.add(floor);
function boxPart(parent,w,h,d,x,y,z,material,casts=true){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  mesh.position.set(x,y,z);mesh.castShadow=casts;mesh.receiveShadow=true;parent.add(mesh);
}
function makeTray(index){
  const g=new THREE.Group();g.position.set(trayOffsets[index][0],trayOffsets[index][1],0);
  scene.add(g);trays.push(g);
  boxPart(g,306,206,5,0,0,-5.5,baseMat);
  boxPart(g,300,200,.55,0,0,-2.7,liner,false);
  boxPart(g,306,3,19,0,101.5,6.5,wood);
  boxPart(g,306,3,19,0,-101.5,6.5,wood);
  boxPart(g,3,200,19,-151.5,0,6.5,wood);
  boxPart(g,3,200,19,151.5,0,6.5,wood);
  return g;
}
function noiseTexture(base,seed){
  const cv=document.createElement('canvas');cv.width=cv.height=128;const cx=cv.getContext('2d');
  cx.fillStyle='#'+base.toString(16).padStart(6,'0');cx.fillRect(0,0,128,128);
  let s=seed;const rand=()=>{s=(Math.imul(s,1664525)+1013904223)|0;return(s>>>0)/4294967296};
  for(let i=0;i<420;i++){cx.fillStyle=rand()>.5?'#ffffff12':'#55361c0b';cx.beginPath();cx.arc(rand()*128,rand()*128,.12+rand()*.6,0,7);cx.fill()}
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2.5,2.5);return t;
}
const biscuitCap=new THREE.MeshStandardMaterial({map:noiseTexture(0xdab681,19),roughness:.84});
const biscuitSide=new THREE.MeshStandardMaterial({map:noiseTexture(0xb88652,27),roughness:.93});
const icingMats=new Map();
function shapeOf(points,pose){
  const s=new THREE.Shape();s.moveTo(points[0][0]-pose.x,points[0][1]-pose.y);
  for(let i=1;i<points.length;i++)s.lineTo(points[i][0]-pose.x,points[i][1]-pose.y);
  s.closePath();return s;
}
function makeCookie(record,tray,index,adaptive){
  const pose=record.pose;
  const group=new THREE.Group();tray.add(group);
  const body=new THREE.Mesh(new THREE.ExtrudeGeometry(shapeOf(record.xy,pose),
    {depth:7,steps:1,bevelEnabled:false}),[biscuitCap,biscuitSide]);
  body.position.z=-.1;body.castShadow=true;body.receiveShadow=true;group.add(body);
  if(!icingMats.has(record.family))icingMats.set(record.family,new THREE.MeshPhysicalMaterial({
    color:palette[record.family],roughness:.49,clearcoat:.23,clearcoatRoughness:.35,
    metalness:0,side:THREE.DoubleSide}));
  const ice=new THREE.Mesh(new THREE.ExtrudeGeometry(shapeOf(record.icing_xy,pose),
    {depth:.65,steps:1,bevelEnabled:true,bevelThickness:.18,
     bevelSize:-.24,bevelSegments:2}),icingMats.get(record.family));
  ice.position.z=6.9;ice.castShadow=true;ice.receiveShadow=true;group.add(ice);
  const outlinePoints=record.icing_xy.slice(0,-1).map(([x,y])=>new THREE.Vector3(x-pose.x,y-pose.y,7.82));
  const highlight=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(outlinePoints),
    new THREE.LineBasicMaterial({color:0xffe89a,transparent:true,opacity:.94,depthTest:false}));
  highlight.visible=false;group.add(highlight);
  objects.push({record,old:adaptive?oldById.get(record.id):record,group,index,
    start:adaptive&&record.id==='adaptive-24'?28:2.7+index*.08+objects.filter(o=>o.index===index).length*.54,
    adaptive,highlight,changeIndex:adaptive?changed.indexOf(record.id):-1});
}
for(let i=0;i<4;i++){
  const tray=makeTray(i);const layout=i===3?stages[5]:stages[i];
  layout.cookies.forEach((record,j)=>makeCookie(record,tray,i,i===3));
}
// This outline is derived from the seven saved before/after contours; it is a
// presentation callout, not an additional geometric constraint or solver state.
const changedRecords=stages.slice(4,6).flatMap(stage=>stage.cookies.filter(c=>changed.includes(c.id)));
const regionBounds=[Math.min(...changedRecords.flatMap(c=>c.xy.map(p=>p[0])))-5,
  Math.min(...changedRecords.flatMap(c=>c.xy.map(p=>p[1])))-5,
  Math.max(...changedRecords.flatMap(c=>c.xy.map(p=>p[0])))+5,
  Math.max(...changedRecords.flatMap(c=>c.xy.map(p=>p[1])))+5];
const [rx0,ry0,rx1,ry1]=regionBounds;
const regionLine=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([
  [rx0-150,ry0-100,10],[rx1-150,ry0-100,10],
  [rx1-150,ry1-100,10],[rx0-150,ry1-100,10]].map(p=>new THREE.Vector3(...p))),
  new THREE.LineBasicMaterial({color:0xffdc80,transparent:true,opacity:.9,depthTest:false}));
trays[3].add(regionLine);

const perspective=new THREE.PerspectiveCamera(40,1,1,2500);
const ortho=new THREE.OrthographicCamera(-450,450,280,-280,1,2500);
let cameraView='perspective',displayMode='all',t=0,playing=false,speed=1,recording=false;
let outputSize=null;
let last=performance.now(),recorder=null;
const capture=document.createElement('canvas');capture.width=1920;capture.height=1080;
const ctx=capture.getContext('2d');
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-Math.pow(1-clamp(x),3);
const lerp=(a,b,f)=>a+(b-a)*f;
function shortest(a,b){return ((b-a+540)%360)-180}
function clock(s){return `01:${String(Math.floor(s-60)).padStart(2,'0')}`.replace('01:-','00:')}
function timeText(s){const m=Math.floor(s/60),n=Math.floor(s%60);return `${String(m).padStart(2,'0')}:${String(n).padStart(2,'0')}`}
function chapter(){if(t<2.7)return'Empty containers';if(t<21)return'Illustrative cookie assembly';
  if(t<28)return'Four arrangements, one physical scale';if(t<36)return'Geometry-driven rattle insertion';
  if(t<52)return'Joint regional refinement · seven moving, 18 fixed';
  return'Final validated comparison';}
function updateObjects(){
  const visible=[0,0,0,0],areas=[0,0,0,0];
  regionLine.visible=t>=38&&t<52;
  for(const o of objects){
    o.highlight.visible=o.changeIndex>=0&&t>=37&&t<52;
    const entry=clamp((t-o.start)/1.45),e=ease(entry);
    o.group.visible=entry>0;
    if(!o.group.visible)continue;
    let px=o.record.pose.x,py=o.record.pose.y,angle=0,ratio=1,z=0;
    if(o.adaptive){
      const old=o.old.pose,fin=o.record.pose;
      if(o.changeIndex>=0){
        const p=clamp((t-(38+o.changeIndex*1.25))/1.8),q=ease(p);
        px=lerp(old.x,fin.x,q);py=lerp(old.y,fin.y,q);
        angle=lerp(old.angle-fin.angle,0,q);
        ratio=lerp(old.scale/fin.scale,1,q);
        if(p>0&&p<1)z+=Math.sin(Math.PI*p)*35;
      }else{px=old.x;py=old.y;angle=old.angle-fin.angle;ratio=old.scale/fin.scale;}
    }
    o.group.position.set(px-150+(1-e)*(o.index%2?8:-8),
      py-100+(1-e)*(o.index<2?9:-9),z+(1-e)*95);
    o.group.rotation.z=THREE.MathUtils.degToRad(angle)+(1-e)*(o.index%2?-.36:.36);
    o.group.scale.setScalar(ratio*(.86+.14*e));
    if(entry>=1){visible[o.index]++;areas[o.index]+=o.record.area_mm2*ratio*ratio;}
  }
  return {visible,areas};
}
function setCamera(w,h){
  const aspect=w/h,single=displayMode!=='all';
  const target=single?new THREE.Vector3(trayOffsets[+displayMode][0],trayOffsets[+displayMode][1],0):new THREE.Vector3();
  perspective.aspect=aspect;perspective.updateProjectionMatrix();
  const d=single?525:1000;
  perspective.position.set(target.x+d*.45,target.y-d*.57,d*.74);
  perspective.up.set(0,0,1);perspective.lookAt(target);
  const height=single?290:570,width=height*aspect;
  ortho.left=-width/2;ortho.right=width/2;ortho.top=height/2;ortho.bottom=-height/2;
  ortho.updateProjectionMatrix();ortho.position.set(target.x,target.y,1000);ortho.up.set(0,1,0);ortho.lookAt(target);
  return cameraView==='top'?ortho:perspective;
}
function metrics(state){
  const d=stages[5];const fixed=stages.slice(0,3);
  return [0,1,2,3].map(i=>{
    const actual=i===3?d:fixed[i];
    const count=state.visible[i];
    const util=state.areas[i]/600;
    const title=i===3?'Adaptive Composition — Selection, sizing and refinement':
      i===2?'Customized Collision — Family-aware nesting':actual.title;
    return {title,count,util,finalCount:i===3?(t<28?24:25):actual.count,
      pair:i===3?(t<28?stages[3].minimum_pair_mm:t<52?stages[4].minimum_pair_mm:d.minimum_pair_mm):actual.minimum_pair_mm,
      edge:i===3?(t<28?stages[3].minimum_edge_mm:t<52?stages[4].minimum_edge_mm:d.minimum_edge_mm):actual.minimum_edge_mm,
      runtime:i===3?(t<28?stages[3].runtime_seconds:t<52?stages[4].runtime_seconds:d.runtime_seconds):actual.runtime_seconds};
  });
}
function stageStatus(i){
  if(i<3)return t<21?'Placement in progress · illustrative':'Arrangement complete · saved result';
  if(t<21)return'Initial placement · illustrative';
  if(t<28)return'Initial adaptive composition · saved result';
  if(t<32)return'Geometry-driven insertion · illustrative motion';
  if(t<38)return'Geometry-driven insertion · saved result';
  if(t<52)return'Joint neighborhood refinement · before/after';
  return'Final validated composition · saved result';
}
function stageMetrics(i,a){
  if(i<3)return t<21?`${a.count} / 22 entering`: `22 cookies · ${stages[i].utilization_percent.toFixed(2)}%`;
  if(t<21)return `${a.count} / 24 entering`;
  if(t<28)return `24 cookies · ${stages[3].utilization_percent.toFixed(2)}%`;
  if(t<32)return `24 → 25 cookies · ${stages[3].utilization_percent.toFixed(2)} → ${stages[4].utilization_percent.toFixed(2)}%`;
  if(t<38)return `25 cookies · ${stages[4].utilization_percent.toFixed(2)}%`;
  if(t<52)return `25 cookies · ${stages[4].utilization_percent.toFixed(2)} → ${stages[5].utilization_percent.toFixed(2)}%`;
  return `25 cookies · ${stages[5].utilization_percent.toFixed(2)}%`;
}
function drawOverlay(target,cw,ch,m,includeScene=false){
  target.clearRect(0,0,cw,ch);
  if(includeScene)target.drawImage(renderer.domElement,0,0,cw,ch);
  const scale=cw/1920;
  const virtualH=ch/scale;
  target.save();target.scale(scale,scale);
  target.fillStyle='#102324dd';target.fillRect(0,0,1920,99);
  target.fillStyle='#edf4ee';target.font='700 34px system-ui';target.fillText('COOKIE COMPOSITION',38,43);
  target.fillStyle='#b5cfc1';target.font='19px system-ui';
  const caption=t>=38&&t<52?'Jointly adjusting neighboring shapes, sizes and positions.':chapter();
  target.fillText(caption,39,77);
  target.textAlign='right';target.fillStyle='#e5d3b0';target.font='700 25px system-ui';target.fillText(`${timeText(t)} / 01:08`,1880,51);
  const camera=cameraView==='top'?ortho:perspective;
  for(let i=0;i<4;i++){
    if(displayMode!=='all'&&+displayMode!==i)continue;
    const projected=trays[i].position.clone().project(camera);
    const px=(projected.x+1)*960,py=(1-projected.y)*virtualH/2;
    const cardW=i>=2?390:345,cardH=112;
    // Corner plaques sit beside the four boxes and use projected leader lines.
    // Keeping them off the trays preserves visibility of the actual contours.
    const x=i%2?1920-cardW-18:18;
    const y=i<2?114:Math.max(235,virtualH-cardH-98);
    target.strokeStyle='#e7d29bab';target.lineWidth=2;target.beginPath();
    target.moveTo(x+(i%2?0:cardW),y+cardH/2);
    target.lineTo(px,py);target.stroke();
    target.fillStyle='#ead7a8';target.beginPath();target.arc(px,py,4,0,Math.PI*2);target.fill();
    target.fillStyle='#102324f2';target.fillRect(x,y,cardW,cardH);
    target.strokeStyle=i===3?'#e8cf9e':'#a8c5b5';target.lineWidth=2;target.strokeRect(x,y,cardW,cardH);
    target.textAlign='left';target.fillStyle='#edf4ee';target.font='700 17px system-ui';
    if(i===2){target.fillText('Customized Collision',x+12,y+25);target.fillText('Family-aware nesting',x+12,y+46)}
    else if(i===3){target.fillText('Adaptive Composition',x+12,y+25);target.fillText('Selection, sizing and refinement',x+12,y+46)}
    else target.fillText(m[i].title,x+12,y+30);
    target.fillStyle='#e8d2aa';target.font='700 18px system-ui';
    target.fillText(stageMetrics(i,m[i]),x+12,y+72);
    target.fillStyle='#b5cfc1';target.font='14px system-ui';target.fillText(stageStatus(i),x+12,y+98);
  }
  if(t>=38&&t<52){
    if(displayMode==='all'||displayMode==='3')for(const o of objects){
      if(o.index!==3||o.changeIndex<0||!o.group.visible)continue;
      const mark=trays[3].localToWorld(o.group.position.clone()).project(camera);
      const mx=(mark.x+1)*960,my=(1-mark.y)*virtualH/2;
      target.beginPath();target.arc(mx,my,17,0,Math.PI*2);
      target.fillStyle='#ffda7040';target.fill();
      target.lineWidth=3;target.strokeStyle='#ffe3a8';target.stroke();
    }
    const bottom=virtualH-82;
    target.fillStyle='#102324e8';target.fillRect(514,bottom,892,53);
    target.fillStyle='#efd7a6';target.textAlign='center';target.font='700 19px system-ui';
    target.fillText('Seven saved before/after transforms · 18 other cookies stationary',960,bottom+22);
    target.fillStyle='#b5cfc1';target.font='14px system-ui';
    target.fillText('Interpolated frames are illustrative and not independently clearance-validated.',960,bottom+43);
  }else if(t>=52){
    const bottom=virtualH-82;
    target.fillStyle='#102324e8';target.fillRect(556,bottom,808,53);
    target.fillStyle='#efd7a6';target.textAlign='center';target.font='700 19px system-ui';
    target.fillText(`Final validated · pair clearance ${stages[5].minimum_pair_mm.toFixed(3)} mm · edge ${stages[5].minimum_edge_mm.toFixed(3)} mm`,960,bottom+32);
  }else{
    target.fillStyle='#b5cfc1';target.textAlign='center';target.font='14px system-ui';
    target.fillText('Presentation animation reconstructed from saved arrangements — not a live solver replay.',960,virtualH-28);
  }
  target.restore();
}
function render(){
  const state=updateObjects();
  trays.forEach((g,i)=>g.visible=displayMode==='all'||+displayMode===i);
  const w=outputSize?outputSize[0]:recording?1920:root.clientWidth;
  const h=outputSize?outputSize[1]:recording?1080:root.clientHeight;
  renderer.render(scene,setCamera(w,h));
  const m=metrics(state);
  document.getElementById('chapter').textContent=chapter();
  document.getElementById('time-readout').textContent=`${timeText(t)} / 01:08`;
  document.getElementById('timeline').value=t;
  document.getElementById('metrics').innerHTML=m.map((a,i)=>`<article class="metric ${i===3&&t>=28?'active':''}"><div class="name">${a.title}</div><div class="count">${stageMetrics(i,a)}</div><div class="detail">${stageStatus(i)}<br>${t>=52||i<3&&t>=21||i===3&&t>=21&&t<28||i===3&&t>=32&&t<38?'Saved-stage clearance: '+a.pair.toFixed(3)+' mm pair, '+a.edge.toFixed(3)+' mm edge':'Illustrative motion; clearance not evaluated at this frame.'}<br>Recorded solver runtime for saved stage: ${a.runtime.toFixed(1)} s</div></article>`).join('');
  const pixelRatio=Math.min(devicePixelRatio,2);
  if(liveOverlay.width!==Math.round(root.clientWidth*pixelRatio)||liveOverlay.height!==Math.round(root.clientHeight*pixelRatio)){
    liveOverlay.width=Math.round(root.clientWidth*pixelRatio);liveOverlay.height=Math.round(root.clientHeight*pixelRatio);
  }
  drawOverlay(liveOverlay.getContext('2d'),liveOverlay.width,liveOverlay.height,m);
  if(recording)drawOverlay(ctx,1920,1080,m,true);
  return m;
}
function setTime(value){t=Math.max(0,Math.min(68,value));return render()}
function tick(now){const dt=Math.max(0,Math.min(.5,(now-last)/1000));last=now;
  if(playing){t=Math.min(68,t+dt*speed);if(t>=68){playing=false;document.getElementById('play').textContent='Play';if(recorder?.state==='recording')recorder.stop();}}
  render();requestAnimationFrame(tick);
}
document.getElementById('play').onclick=()=>{playing=!playing;document.getElementById('play').textContent=playing?'Pause':'Play'};
document.getElementById('replay').onclick=()=>{t=0;playing=true;document.getElementById('play').textContent='Pause';render()};
document.getElementById('timeline').oninput=e=>{playing=false;document.getElementById('play').textContent='Play';setTime(+e.target.value)};
document.getElementById('speed').onchange=e=>speed=+e.target.value;
document.getElementById('mode').onchange=e=>{displayMode=e.target.value;render()};
for(const v of ['perspective','top'])document.getElementById(v).onclick=()=>{
  cameraView=v;document.getElementById('perspective').classList.toggle('selected',v==='perspective');
  document.getElementById('top').classList.toggle('selected',v==='top');render()};
new ResizeObserver(()=>{if(!recording)renderer.setSize(root.clientWidth,root.clientHeight);render()}).observe(root);
async function saveArtifact(blob,name){
  if(location.hostname==='127.0.0.1'||location.hostname==='localhost'){
    const r=await fetch(`/artifact?name=${encodeURIComponent(name)}`,{method:'POST',body:blob});
    if(!r.ok)throw Error(`Artifact save failed: ${r.status}`);
  }else{const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)}
}
document.getElementById('save-poster').onclick=async()=>{
  const previous={t,playing,displayMode,cameraView};playing=false;t=68;displayMode='all';cameraView='perspective';
  outputSize=[3200,1800];renderer.setSize(3200,1800,false);const m=render();
  const cv=document.createElement('canvas');cv.width=3200;cv.height=1800;
  drawOverlay(cv.getContext('2d'),3200,1800,m,true);
  const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));
  await saveArtifact(blob,'clossal-cookie-six-state-final.png');
  outputSize=null;renderer.setSize(root.clientWidth,root.clientHeight);
  t=previous.t;playing=previous.playing;displayMode=previous.displayMode;cameraView=previous.cameraView;render();
};
document.getElementById('record').onclick=()=>{
  if(recording)return;
  if(!capture.captureStream||typeof MediaRecorder==='undefined'){
    document.getElementById('record-status').textContent='Recording unavailable in this browser';return;
  }
  recording=true;displayMode='all';cameraView='perspective';speed=1;t=0;playing=true;last=performance.now();
  renderer.setSize(1920,1080,false);render();
  const stream=capture.captureStream(24),chunks=[];
  const mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp9')?'video/webm;codecs=vp9':'video/webm';
  recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:11000000});
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  recorder.onstop=async()=>{
    try{await saveArtifact(new Blob(chunks,{type:mime}),'clossal-cookie-comparative-68s.webm');
      document.getElementById('record-status').textContent='Recording saved';}
    catch(e){document.getElementById('record-status').textContent=String(e)}
    recording=false;stream.getTracks().forEach(track=>track.stop());
    renderer.setSize(root.clientWidth,root.clientHeight);render();
    document.getElementById('record').disabled=false;
  };
  recorder.start(1000);document.getElementById('record').disabled=true;
  document.getElementById('record-status').textContent='Recording 68-second presentation…';
};
window.showcase={setTime,render,setView:v=>{cameraView=v;render()},setMode:m=>{displayMode=m;render()},
  pause:()=>{playing=false},getTime:()=>t,getMetrics:()=>metrics(updateObjects()),data};
const query=new URLSearchParams(location.search);
if(query.has('poster')){playing=false;t=68}else if(query.has('t')){
  playing=false;t=Math.max(0,Math.min(68,+query.get('t')||0));
}else if(query.has('record')){
  setTimeout(()=>document.getElementById('record').click(),1000);
}else{playing=false;t=0}
requestAnimationFrame(tick);
