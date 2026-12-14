'use strict';
const T=THREE,$=id=>document.getElementById(id),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.05,105);
const compact=matchMedia("(pointer:coarse), (max-width:760px)").matches;
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:!compact,powerPreference:'high-performance'});
const maxDPR=compact?Math.min(1.15,devicePixelRatio):Math.min(devicePixelRatio,1.35,Math.max(.8,Math.sqrt(2200000/(innerWidth*innerHeight))));
renderer.setPixelRatio(maxDPR);
function size(){
 const w=$('world').clientWidth,h=$('world').clientHeight;
 if(!w||!h)return;
 camera.aspect=w/h;camera.fov=camera.aspect<.8?73:60;
 camera.updateProjectionMatrix();renderer.setSize(w,h,false)
}
new ResizeObserver(size).observe($('world'));
size();addEventListener('resize',size);
scene.background=new T.Color(0x0a1634);scene.fog=new T.FogExp2(0x10203f,.024);
scene.add(new T.HemisphereLight(0xb8d8ff,0x988ec8,1.12));
const key=new T.DirectionalLight(0xffe0ce,.78);key.position.set(6,10,5);scene.add(key);
// Iluminación indirecta de la planta. Se prefiltra una sola vez.
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=compact?T.PCFShadowMap:T.PCFSoftShadowMap;
key.castShadow=true;key.shadow.mapSize.setScalar(compact?512:1024);
Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.25,far:23});
key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00035;key.shadow.normalBias=.018;
scene.add(key.target);
function environment(){
 const panorama=texture(1024,512,(ctx,w,h)=>{
  let sky=ctx.createLinearGradient(0,0,0,h);
  for(let [t,color] of [[0,'#24344c'],[.4,'#748aa6'],[.51,'#162a43'],[1,'#405262']])sky.addColorStop(t,color);
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  for(let i=0;i<16;i++){
   ctx.fillStyle=i%3?'#8dd9ff':'#ffe0b1';ctx.fillRect(i*64,151,44,14);
   ctx.fillStyle=i%2?'#8398ae':'#5d7184';ctx.fillRect(i*64,195,54,86);
   ctx.fillStyle='#eef9ff';ctx.fillRect(i*64,193,54,3)
  }
  ctx.fillStyle='#fff7e2';ctx.fillRect(185,72,264,54);
 });
 panorama.mapping=T.EquirectangularReflectionMapping;
 const pmrem=new T.PMREMGenerator(renderer);
 scene.environment=pmrem.fromEquirectangular(panorama).texture;
 panorama.dispose();pmrem.dispose()
}
environment();
const grain=texture(512,512,(ctx,w,h)=>{
 ctx.fillStyle='#eedac0';ctx.fillRect(0,0,w,h);
 for(let i=0;i<1450;i++){
  const y=Math.random()*h;ctx.strokeStyle=i%3?'#68301e14':'#fff7e53d';
  ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(190,y-24*Math.random(),300,y+15*Math.random(),512,y);ctx.stroke()
 }
});
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(1,2);

const teal=0x23898b,navy=0x183857,ivory=0xe6eef1,wood=0xb77d57,dark=0x102338,chrome=0x9bb6c8;
const geo=new T.BoxGeometry(),oval=new T.SphereGeometry(1,16,12),materials=new Map(),batch=new Map(),walls=[],things=[],doors=[],actors=[];
function group(x,y,z,parent=scene){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mat(c,lit=false){let k=c+'-'+lit;if(!materials.has(k))materials.set(k,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:c===chrome?.24:c===wood?.46:.68,metalness:c===chrome?.74:c===navy?.17:.01,map:c===wood?grain:null}));return materials.get(k)}
function shape(geometry,x,y,z,w,h,d,c,parent=scene,lit=false){
let m=mat(c,lit);
if(parent===scene&&geometry===geo){
 if(!batch.has(m))batch.set(m,[]);
 batch.get(m).push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));return}
let a=new T.Mesh(geometry,m);a.position.set(x,y,z);a.scale.set(w,h,d);parent.add(a);return a}
const box=(...a)=>shape(geo,...a),ball=(...a)=>shape(oval,...a);
function solid(x,z,w,d,h=4){let o={x,z,w,d,h};walls.push(o);return o}
function block(x,y,z,w,h,d,c){box(x,y,z,w,h,d,c);solid(x,z,w,d,y+h/2)}
function texture(w,h,draw){let e=document.createElement('canvas');e.width=w;e.height=h;draw(e.getContext('2d'),w,h);let t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.anisotropy=compact?1:4;return t}
function panel(x,y,z,w,h,t,rot=0,parent=scene){
let a=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,toneMapped:false}));a.position.set(x,y,z);a.rotation.y=rot;parent.add(a);return a}
function sign(x,y,z,w,h,text,bg='#112e46',fg='#abfff1',rot=0,parent=scene){
let t=texture(Math.round(160*w/h),160,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.font='bold 88px Arial';c.textBaseline='middle';c.textAlign='center';c.fillText(text,W/2,85,W-42)});
return panel(x,y,z,w,h,t,rot,parent)}
function light(x,y,z,col,power,dist){let l=new T.PointLight(col,power,dist,2);l.position.set(x,y,z);scene.add(l);return l}
const soft=texture(128,128,(c)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,128,128)});
function pool(x,y,z,w,d,c,alpha,parent=scene){let a=panel(x,y,z,w,d,soft,0,parent);a.rotation.x=-Math.PI/2;a.material.color.set(c);a.material.opacity=alpha;a.material.depthWrite=false;return a}
function target(x,z,r,name,action,enabled=()=>true){things.push({x,z,r,name,action,enabled})}
function wall(x,z,w,d){block(x,2,z,w,4,d,0x92aebe);box(x,.61,z,w+.045,1.22,d+.045,0x446781);box(x,.11,z,w+.09,.22,d+.09,navy);box(x,1.24,z,w+.10,.09,d+.10,wood);box(x,3.76,z,w+.04,.14,d+.04,navy)}
const floor=texture(512,512,(c,w,h)=>{c.fillStyle='#607e92';c.fillRect(0,0,w,h);c.strokeStyle='#506c84';c.lineWidth=3;c.strokeRect(0,0,w,h);for(let i=0;i<3000;i++){c.fillStyle=i%2?'#ffffff08':'#00000009';c.fillRect(Math.random()*512,Math.random()*512,3,3)}});
floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(20,8);
let slab=new T.Mesh(new T.PlaneGeometry(40,16),new T.MeshStandardMaterial({map:floor,roughness:.235,metalness:.21,envMapIntensity:1.1}));slab.rotation.x=-Math.PI/2;slab.position.z=-4;scene.add(slab);slab.receiveShadow=true;
box(0,4.08,-4,40,.16,16,0x536a83);
for(let x=-20;x<=20;x+=2)box(x,3.988,-4,.025,.025,16,0x344b64);
for(let z=-12;z<=4;z+=2)box(0,3.988,z,40,.025,.025,0x344b64);
for(let x=-18;x<20;x+=4){
 box(x,3.94,0,2.55,.09,.62,navy);box(x,3.88,0,2.4,.04,.5,0xc2f6ff,scene,true);pool(x,.012,0,6,5,0x91efff,.25)}
for(let z of [-3.93,3.93]){
 box(0,.012,z*.69,39,.01,.045,0x7bdfd8);box(0,.012,z*.72,39,.01,.09,navy);
 box(0,3.85,z*.9,40,.15,.25,navy);box(0,3.755,z*.9,40,.035,.09,0x92efff,scene,true)}
for(let x of [-20,20])wall(x,-4,.2,16);
for(let x of [-12,-4,4,12])wall(x,-8,.18,8);
wall(0,-4,8,.2);wall(0,-12,40,.2);
for(let x of [-16,-8,8,16]){
 for(let s of [-1,1])wall(x+s*2.7,-4,2.6,.2);
 box(x,3.57,-4,2.8,.86,.2,navy);solid(x,-4,2.8,.2,4).high=true;
 for(let s of [-1,1])box(x+s*1.39,1.6,-4,.13,3.2,.35,navy);
 const label=x==-8?'INSUMOS':x==-16?'203':x==8?'204':'205';
 sign(x,3.53,-3.877,2.55,.68,label,'#102b43',x==8?'#ffda8f':'#aaffee');
 sign(x-1.91,1.72,-3.83,.78,.42,label=='INSUMOS'?'+' :label,'#166575','#ffffff');
 let door=group(x,0,-4);
 box(0,1.55,0,2.68,3.1,.13,0x35677c,door);box(0,1.55,.08,.05,3.1,.03,navy,door);
 for(let s of [-1,1]){box(s*.65,1.94,0,.78,1.1,.17,navy,door);box(s*.65,1.94,0,.69,1,.18,0x89bbcb,door);box(s*.17,1.17,0,.07,.45,.25,chrome,door)}
 let d={x,label,door,slide:0,open:false,wall:solid(x,-4,2.7,.19)};doors.push(d);
 target(x,-4,2.35,()=>d.open?'Cerrar · '+label:'Abrir · '+label,()=>{
 if(d.open&&Math.abs(player.position.z+4)<.7)return flash('Aléjate un paso para cerrar.');
 d.open=!d.open;soundscape.door(d.open)});
 box(x,3.9,-8,2,.08,.6,0xffe6c0,scene,true);
}
for(let x of [-16,-8,0,8,16])light(x,3.5,0,0x9be7ff,11,8);
light(0,3,-2,0xffd1a0,10,6);const careLight=light(8,3,-8.6,0xffd5a8,8,7);light(-8,3,-8,0xbffbff,12,7);
function skyline(){
const t=texture(2048,512,(c,w,h)=>{
let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#061330');g.addColorStop(.74,'#445395');g.addColorStop(1,'#d67c73');c.fillStyle=g;c.fillRect(0,0,w,h);
for(let i=0;i<300;i++){c.fillStyle='#caf1ff';c.fillRect(Math.random()*w,Math.random()*300,2,2)}
c.fillStyle='#ffecc4';c.beginPath();c.arc(1460,106,54,0,Math.PI*2);c.fill();
for(let j=0;j<2;j++)for(let x=0;x<w;x+=70){
 let y=170+j*95+Math.random()*180;c.fillStyle=j?'#081631':'#19294b';c.fillRect(x,y,72,h);
 for(let a=x+9;a<x+59;a+=15)for(let b=y+14;b<h;b+=22){c.fillStyle=Math.random()<.21?'#f6bc77':'#294069';c.fillRect(a,b,7,10)}
}});return t}
const sky=skyline();
for(let x of [-15,-5,5,15]){
 panel(x,2,4,10,4,sky,Math.PI);box(x, .32,4,10,.64,.18,navy);
 for(let i=-5;i<5;i+=2.5)box(x+i,2,3.94,.105,4,.16,navy);
 box(x,3.46,3.95,10,.09,.15,navy);box(x,.68,3.94,10,.11,.32,chrome)}
solid(0,4,40,.22);
function plant(x,z){
 solid(x,z,.62,.62,1.3);pool(x,.024,z,1.5,1.5,0x001322,.68);
 box(x,.31,z,.52,.62,.52,0xcedadc);box(x,.64,z,.56,.09,.56,wood);
 for(let i=0;i<9;i++){let a=i*2.4;let leaf=ball(x+Math.sin(a)*.18,1.03+i%3*.11,z+Math.cos(a)*.18,.115,.47,.09,i%2?0x208471:0x44b397);leaf.rotation.z=-Math.sin(a)*.53;leaf.rotation.x=Math.cos(a)*.53}}
for(let x of [-18,-12,-4,4,12,18])plant(x,-3.12);
for(let x of [-15,-9,9,15]){
 block(x,.33,3,3,.24,.85,0x24516c);box(x,.9,3.36,3,.85,.17,0x29687a);
 for(let i of [-1,0,1])box(x+i,.48,2.93,.94,.12,.71,0x378090);
 for(let i of [-1.4,1.4])box(x+i,.26,3,.08,.52,.7,navy);
 pool(x,.02,3,4,1.6,0x031a33,.7)}

// Central, áreas de apoyo y habitaciones
block(0,.57,-1.56,5.4,1.14,1.15,navy);
box(0,1.18,-1.56,5.55,.12,1.32,wood);
for(let i=-25;i<=25;i++)box(i*.1,.59,-.974,.055,.95,.045,0x2c536a);
box(0,1.08,-.944,5.25,.026,.04,0xffd597,scene,true);
sign(0,.63,-.91,3.55,.64,'ENFERMERÍA','#123049','#adfff1');
box(0,2.3,-3.82,7.4,2.12,.19,0x10314a);
for(let i=-34;i<35;i++)box(i*.105,2.26,-3.71,.048,1.98,.03,0x254960);
sign(0,2.5,-3.63,4.52,.78,'M I R A L U N A');
for(let s of [-1,1]){
 box(s*2.87,2.54,-3.62,.59,.19,.05,0x7eeee0,scene,true);box(s*2.87,2.54,-3.62,.19,.59,.05,0x7eeee0,scene,true);
 sign(s*3.01,3.5,-3.82,1.91,.39,s<0?'←   INSUMOS':'204   →','#132c42','#ffe4ad');
 let x=1.78*s;box(x,1.44,-1.6,.13,.45,.12,chrome);box(x,1.73,-1.56,1.04,.65,.09,dark);box(x,1.73,-1.505,.91,.52,.02,navy);
 box(x,1.28,-1.8,.7,.03,.27,ivory);
 panel(x,1.73,-1.484,.93,.54,texture(288,150,(ctx)=>{
 ctx.fillStyle='#0d253e';ctx.fillRect(0,0,288,150);ctx.fillStyle='#12626c';ctx.fillRect(0,0,288,32);
 ctx.fillStyle='#c1fff5';ctx.font='bold 19px Arial';ctx.fillText(s<0?'PISO 02   /   CENSO':'GUARDIA   /   NOCHE',10,23);
 for(let j=0;j<4;j++){ctx.fillStyle=j==1?'#ffcf9c':'#58c9bf';ctx.fillRect(14,49+j*25,12,12);ctx.fillRect(40,52+j*25,100+30*(j%2),6);ctx.fillRect(210,52+j*25,51,6)}}))}
let clockPanel=sign(-.74,1.48,-1.05,1.05,.36,'22:00','#092030','#ffe0a2');
function resetClock(t){let e=clockPanel.material.map.image,c=e.getContext('2d');c.fillStyle='#092030';c.fillRect(0,0,e.width,160);c.fillStyle='#ffe0a2';c.fillText(t,e.width/2,85);clockPanel.material.map.needsUpdate=true}
function sink(x,z){
 block(x,.55,z,1.5,1.1,.8,0x3c6573);
 box(x,1.12,z,1.62,.11,.89,ivory);box(x,1.18,z+.05,.96,.025,.54,0x80b4c2);
 box(x,1.38,z-.27,.07,.45,.07,chrome);box(x,1.56,z-.13,.07,.07,.31,chrome);
 box(x+.56,1.34,z-.15,.18,.32,.16,teal);box(x+.56,1.54,z-.15,.11,.085,.12,ivory);
 sign(x,2.05,z-.24,1.49,.37,'LAVABO','#106171','#e1fffd');
 target(x,z,1.95,()=> 'Lavarse las manos',()=>wash())}
sink(5.42,-3.42);sink(-5.4,-3.42);sink(-13.46,-3.42);sink(13.49,-3.42);
for(let x of [-16,8,16])sink(x-2.64,-11.38);
for(let x of [-10.65,-8,-5.35]){
 block(x,1.32,-11.42,2.35,2.64,.75,navy);
 for(let i=0;i<4;i++){
 box(x,.36+i*.6,-11,2.35,.07,.83,chrome);
 for(let j=0;j<4;j++){box(x-.86+j*.565,.61+i*.6,-11,.47,.42,.64,[ivory,teal,0x73a7d0,0xe3ae83][(i+j)%4]);box(x-.86+j*.565,.65+i*.6,-10.67,.32,.12,.02,ivory)}}}
sign(-8,3,-11.82,4,.48,'MATERIAL DE CURACIÓN');
block(-10,.6,-7.55,1.35,1.2,.78,teal);box(-10,1.23,-7.55,1.45,.09,.85,ivory);
for(let j=0;j<3;j++)box(-10,.33+j*.32,-7.14,1.19,.25,.035,0x8ebdbf);
target(-8,-9.8,2.6,()=> 'Revisar insumos',()=>supplies());
let screens=[];
function monitor(x,z){
 box(x,1.69,z,.1,1.55,.1,chrome);box(x,2.16,z,1.3,.86,.14,dark);
 let map=texture(384,224,()=>{});panel(x,2.16,z+.08,1.19,.74,map);screens.push(map)}
function wave(t){for(let m of screens){let c=m.image.getContext('2d');c.fillStyle='#061623';c.fillRect(0,0,384,224);
 c.font='bold 25px Arial';c.fillStyle='#73c8de';c.fillText('MONITOR     •     DEMO',16,38);
 for(let j=0;j<2;j++){c.strokeStyle=j?'#fbce87':'#6cffd0';c.lineWidth=5;c.beginPath();
 for(let i=0;i<384;i++){let f=(i+t*80)%130;let y=j?166+14*Math.sin(f/130*Math.PI*2):99+(f>63&&f<83?Math.sin((f-63)*.31)*42:Math.sin(f*.1)*4);c.lineTo(i,y)}c.stroke()}}}
// Presentación visual. Los signos son ilustrativos, no dan lecturas ni puntos.
const V=T.Vector3,Q=T.Quaternion;
const tone=[0xb5ecea,0xb8d6f4,0x98e1d9,0xb5cfe7,0xd2d8f7,0xcedce6,0xd3e5fc,0x8ec4d0,0xbbe3ce,0xb4d7ce];
const complexion=[0xfde1c9,0xdcae90,0xffffff,0xe7bfa8,0xffedd5,0xf4cfb8,0xe3b396,0xffe0c2,0xf6cbb3,0xd8b19e];
function gown(a){
 let mesh;a.model.traverse(o=>{if(o.isSkinnedMesh)mesh=o});
 const cloth=texture(256,256,(c,w,h)=>{
  c.fillStyle='#fafdfd';c.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   let x=8+32*i+16*(j%2),y=12+32*j;
   c.strokeStyle='#79a6ad';c.lineWidth=1.3;c.beginPath();c.moveTo(x,y-3);c.lineTo(x+3,y);c.lineTo(x,y+3);c.lineTo(x-3,y);c.closePath();c.stroke();
  }
 });
 cloth.wrapS=cloth.wrapT=T.RepeatWrapping;cloth.repeat.set(3,3);
 const fabric=new T.MeshStandardMaterial({map:cloth,roughness:.96,side:T.DoubleSide});
 const geo=mesh.geometry.clone(),w=geo.attributes.skinWeight,ind=geo.attributes.skinIndex;
 // Separa la piel de manos y antebrazos de las zonas de tela del FBX.
 const body=mesh.material.findIndex(m=>m.name.endsWith('body'));
 const materials=mesh.material.map(m=>m.clone());materials.push(fabric);
 const groups=geo.groups.slice(),indices=[];
 geo.clearGroups();
 for(const g of groups){
  let pieces=[[],[]];
  for(let i=g.start;i<g.start+g.count;i+=3){
   const tri=[i,i+1,i+2].map(n=>geo.index?geo.index.getX(n):n);
   let skin=0;
   if(g.materialIndex===body)for(const idx of tri){
    for(let j=0;j<4;j++){
     const bone=mesh.skeleton.bones[ind.array[idx*4+j]];
     if((a===second?/Hand|Finger|Neck|Head/:/Hand|Finger|Forearm|Neck|Head/).test(bone.name))skin+=w.array[idx*4+j]
    }
   }
   pieces[+(g.materialIndex===body&&skin<1.62)].push(...tri)
  }
  pieces.forEach((v,i)=>{if(v.length){geo.addGroup(indices.length,v.length,i?materials.length-1:g.materialIndex);indices.push(...v)}})
 }
 geo.setIndex(indices);mesh.geometry=geo;mesh.material=materials;
 const head=materials.find(m=>m.name.endsWith('head'));
 return {mesh,fabric,head,body:materials[body]}
}
function pillow(x){
 const rig=group(x,1.57,-10.43);rig.rotation.x=-.52;
 box(0,0,-.04,1.54,1.16,.13,ivory,rig);
 // Dos paños abombados, costura y pliegues de las esquinas.
 const pillow=new T.PlaneGeometry(1,1,52,32),v=pillow.attributes.position;
 const fabric=new T.MeshStandardMaterial({color:0xf6f3ef,roughness:1,side:T.DoubleSide});
 for(let i=0;i<v.count;i++){
  let u=v.getX(i)*2,b=v.getY(i)*2,loft=Math.pow(Math.max(0,(1-u*u)*(1-b*b)),.48);
  let fold=.008*Math.cos(b*42+u*7)*Math.pow(u,6)+.009*Math.sin(u*40)*b**8;
  v.setXYZ(i,.59*u*(1-.068*b**8),.31*b*(1-.082*u**8),.121*loft+fold)
 }
 pillow.computeVertexNormals();
 for(let z of [1,-1]){
  let panel=new T.Mesh(pillow,fabric);panel.position.set(0,.217,.026);panel.scale.z=z;panel.receiveShadow=true;rig.add(panel)
 }
 
 const shade=new T.Mesh(new T.PlaneGeometry(.59,.76),new T.MeshBasicMaterial({map:soft,transparent:true,color:0x4a3941,opacity:.41,depthWrite:false}));
 shade.position.set(.012,.136,.15);rig.add(shade)
}
function getPos(b){return b.getWorldPosition(new V())}
function direct(joint,child,target){
 const from=getPos(joint),original=getPos(child).sub(from).normalize(),q=new Q().setFromUnitVectors(original,target.normalize());
 let parent=joint.parent.getWorldQuaternion(new Q());
 joint.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent));joint.updateMatrixWorld(true)
}
// Variantes de edad dibujadas en memoria sobre las coordenadas UV de Rocketbox.
// El personal y los pacientes jóvenes mantienen sus mapas originales.
function portrait(outfit, male){
 const hair=outfit.mesh.material.find(m=>m.name.endsWith('opacity'));
 const skinMap=outfit.head.map,hairMap=hair.map;
 let skinTex,hairTex;
 function draw(source,opacity,c){
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(source.image,0,0,1024,1024);
  return ctx
 }
 function apply(source,existing,opacity,age,injured){
  const canvas=existing?.image||document.createElement('canvas');canvas.width=canvas.height=1024;
  const ctx=draw(source,opacity,canvas), pixels=ctx.getImageData(0,0,1024,1024),data=pixels.data;
  let seed=age*971,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  let silver=.65+(age-60)*.012;
  const clip=n=>Math.min(1,Math.max(0,n));
  for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){
   const i=(y*1024+x)*4,r=data[i],g=data[i+1],b=data[i+2],l=.26*r+.61*g+.13*b;
   if(!data[i+3]||(!opacity&&l<1))continue;
   const dx=Math.abs(x-512);
   let mask=0;
   if(opacity)mask=1;
   else if(male){
    if(y<494&&(dx>156||y<228))mask=clip((119-r)/52)*clip((128-l)/50);
    if(y>457&&y<545&&dx<120)mask=clip((116-l)/91)*.4;
   }else{
    const border=142+Math.pow(Math.min(dx/208,1),3)*212;
    mask=Math.max(y<440?clip((border-y)/20)*clip((g-b-9)/18):0,y<377&&dx>231?clip((g-b-12)/21):0,y>630&&x>490?1:0)
   }
   if(mask>0){
    const grey=male?Math.min(243,103+l*2.65):Math.min(248,57+l*.94);
    const value=grey+rand()*16-8;
    for(let n=0;n<3;n++)data[i+n]+=(value+n*3-data[i+n])*silver*mask
   }else if(!opacity&&dx<178&&y>152&&y<522){
    const grain=(rand()-.5)*13;
    for(let n=0;n<3;n++)data[i+n]+=(l-data[i+n])*.14+grain
   }
  }
  ctx.putImageData(pixels,0,0);
  if(!opacity){
   function shadow(x,y,w,h,color){
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);let gradient=ctx.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent');ctx.fillStyle=gradient;ctx.fillRect(-1,-1,2,2);ctx.restore()
   }
   function crease(x,y,mx,my,ex,ey,w=1.8){
    ctx.lineCap='round';
    for(let i of [1,0]){
     ctx.strokeStyle=i?'rgba(255,232,205,.27)':'rgba(78,39,28,.34)';ctx.lineWidth=w;
     ctx.beginPath();ctx.moveTo(x,y+i*2);ctx.quadraticCurveTo(mx,my+i*2,ex,ey+i*2);ctx.stroke()
    }
   }
   for(let i=0;i<4;i++)crease(428+i*6,193+i*12,508,183+i*12,589-i*4,195+i*12,1.35);
   for(let s of [-1,1]){
    const at=n=>512+s*n;
    shadow(at(76),311,44,17,'#582d3357');shadow(at(91),378,42,39,'#663a292c');
    for(let i=0;i<3;i++){
     crease(at(48),308+i*5,at(79),328+i*4,at(100),303+i*6,1.3);
     crease(at(105),291+3*i,at(119),288+9*i,at(139),280+i*14,1.3);
    }
    crease(at(34),359,at(63),379,at(65),419,2.7);
    crease(at(50),417,at(61),425,at(62),444,1.8);
    crease(at(8),253,at(9),237,at(15),227,1.5);
    for(let i=0;i<42;i++)shadow(at(80+rand()*68),323+rand()*88,1+rand()*3,1+rand()*3,'#6d352449')
   }
   if(injured){
    shadow(558,216,44,35,'#622339fb');shadow(552,213,34,21,'#831325f3');
    for(let i=0;i<22;i++)shadow(540+rand()*32,194+rand()*17,3+rand()*8,2+rand()*4,'#76192992');
   }
  }
  const tex=existing||new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;return tex
 }
 return p=>{
  const age=p.c.age;
  if(age<60){outfit.head.map=skinMap;hair.map=hairMap;return}
  outfit.head.map=skinTex=apply(skinMap,skinTex,false,age,p.c.id==='cb');
  hair.map=hairTex=apply(hairMap,hairTex,true,age,false);
  outfit.head.color.lerp(new T.Color(0xfff9f1),.42);
 }
}
function groundPose(a,id,limbs){
 const renata=id==='ca',yaw=a.holder.quaternion;
 function point(b,c,x,y,z){direct(b,c,new V(x,y,z).applyQuaternion(yaw))}
 // Pecho, nuca y pelvis apoyados. En la caída con golpe se mantiene el eje cervical.
 const spine=['Spine','Spine1','Spine2','Neck','Head'].map(k=>a.bone(k));
 for(let i=0;i<4;i++)point(spine[i],spine[i+1],renata?.045:0,i===3?.26:.035,-1);
 const skull=a.bone('Head');
 const axis=new V(1,0,0).applyQuaternion(yaw).applyQuaternion(skull.parent.getWorldQuaternion(new Q()).invert());
 skull.quaternion.premultiply(new Q().setFromAxisAngle(axis,renata?.48:.35));
 skull.updateMatrixWorld(true);
 for(let s of [-1,1]){
  const side=s===1?'L_':'R_',thigh=a.bone(side+'Thigh'),shin=a.bone(side+'Calf'),foot=a.bone(side+'Foot');
  const raised=renata&&s===1;
  point(thigh,shin,s*(raised?.34:.21),raised?.78:-.03,1);
  point(shin,foot,s*.1,raised?-.77:-.042,1);
  point(foot,a.bone(side+'Toe0'),s*.42,.93,.19)
 }
 for(let {s,arm,fore,hand,finger} of limbs){
  if(renata){
   point(arm,fore,s*.083,-.038,.24);
   point(fore,hand,s>0?-.26:.232,s>0?.156:.18,s>0?.037:-.045);
   point(hand,finger,-s*.092,-.036,s>0?.003:.066)
  }else{
   point(arm,fore,s*.182,-.046,.23);
   point(fore,hand,s===1?.073:-.152,-.018,.26);
   point(hand,finger,s*.02,-.005,.10)
  }
 }
}
function patientFX(a){
 const outfit=gown(a),head=a.bone('Head'),rig=a.model.parent;
 const changeAge=portrait(outfit,a===second);
 const grounding=group(0,0,0,a.holder);
 for(const [u,v,w,l] of [[0,0,1.12,2.42],[0,-.62,.43,.52],[0,-.26,.75,1.12],[-.18,.48,.32,1.08],[.18,.5,.32,1.04]])pool(u,.019,v,w,l,0x000a18,.8,grounding);
 const marks=group(0,0,0,head),beads=group(0,0,0,marks);
 const water=new T.MeshPhysicalMaterial({color:0xf3ffff,roughness:.055,transparent:true,opacity:.43,clearcoat:1,metalness:.21,depthWrite:false});
 const bruise=panel(0,0,0,2,2,soft,0,marks);
 const dry=panel(0,0,0,2,2,soft,0,marks);
 const lips=panel(0,0,0,2,2,soft,0,marks);
 for(let [mark,color] of [[bruise,0x721c35],[dry,0xe5bb96],[lips,0x415089]]){
  mark.material.color.set(color);mark.material.depthWrite=false;mark.material.opacity=.85;
 }
 const lids=[];
 a.model.traverse(b=>{if(b.isBone&&b.name.includes('EyeBlink'))lids.push([b,b.position.clone()])});
 const limbs=[1,-1].map(s=>{
  const side=s===1?'L_':'R_';
  const [arm,fore,hand,finger]=['UpperArm','Forearm','Hand','Finger2'].map(k=>a.bone(side+k));
  return {s,arm,fore,hand,finger}
 });
 let prev=null;
 function configure(p){
  prev=p;const n=cases.indexOf(p.c);
  outfit.fabric.color.setHex(tone[n]);outfit.head.color.setHex(complexion[n]);outfit.body.color.copy(outfit.head.color);
  head.scale.set(1+.025*(n%3),1-.035*(n%3),1+.022*(n%4));
  const fall=type(p)==='c';changeAge(p);grounding.visible=fall;
  a.holder.rotation.y=fall?(p.c.id==='ca'?1.26:1.65):0;
  rig.rotation.x=fall?-Math.PI/2:-.52;
  rig.position.y=fall?(p.c.id==='ca'?.14:.145):1.325;
  a.holder.position.set(p.x+(fall?.32:0),0,fall?-6.48:-10.04);
  a.holder.updateMatrixWorld(true);
  // Localiza la superficie de la cara desde los ojos, en coordenadas del hueso.
  let left=getPos(a.bone('LEye')),right=getPos(a.bone('REye')),center=left.clone().lerp(right,.5);
  let across=left.clone().sub(right).normalize(),up=center.clone().sub(getPos(a.bone('MJaw'))).normalize();
  const front=new V().crossVectors(across,up).normalize();up.crossVectors(front,across).normalize();
  const mesh=outfit.mesh,points=[],pos=new V();
  const groupHead=mesh.geometry.groups.find(g=>mesh.material[g.materialIndex]===outfit.head);
  for(let i=groupHead.start;i<groupHead.start+groupHead.count;i+=2){
   mesh.getVertexPosition(mesh.geometry.index.getX(i),pos).applyMatrix4(mesh.matrixWorld).sub(center);
   if(pos.dot(front)>-.036)points.push([pos.dot(across),pos.dot(up),pos.dot(front)])
  }
  const castRay=new T.Raycaster();
  function surface(o,x,y,w,h,d){
   let best=Infinity,z=0;
   for(let [u,v,b] of points){let dist=(x-u)**2+(y-v)**2;if(dist<best){best=dist;z=b}}
   const start=center.clone().addScaledVector(across,x).addScaledVector(up,y).addScaledVector(front,.32);
   castRay.set(start,front.clone().negate());
   const hit=castRay.intersectObject(mesh,false)[0];
   o.position.copy(head.worldToLocal((hit?hit.point:start.addScaledVector(front,z-.32)).addScaledVector(front,.002)));
   o.quaternion.copy(head.getWorldQuaternion(new Q()).invert().multiply(new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(across,up,front))));
   o.scale.set(w*100,h*100,d*100)
  }
  for(let i=0;i<14;i++){
   let drop=beads.children[i];
   if(!drop){drop=new T.Mesh(oval,water);beads.add(drop);ball(-.31,.32,.75,.28,.16,.21,0xf4ffff,drop,true)}
   const r=.00115+.00068*(i%3);
   surface(drop,i<10?-.042+i*.009:(i%2?1:-1)*.048,.030+(i*7%19)*.001-(i>=10?.06:0),r,r*(i%2?1.77:1.18),r*.69)
  }
  surface(bruise,.026,.033,.033,.023,.004);
  surface(dry,0,-.035,.026,.009,.003);
  surface(lips,0,-.034,.029,.016,.003)
 }
 return function animate(p,t,dt){
  a.holder.visible=!!p;if(!p)return;
  a.update(dt,'sit');
  if(p!==prev)configure(p);
  const id=p.c.id,f=type(p),sym=p.better?0:p.worse?1.35:1,fall=f==='c';
  const shallow=altered(p),tremor=sym*(id==='ha'&&!p.worse?1:f==='f'?.38:0);
  beads.visible=!!sym&&['h','f','r'].includes(f);
  dry.visible=!!sym&&f==='d';lips.visible=!!sym&&id==='rb';bruise.visible=id==='cb';
  const breath=Math.sin(t*(f==='r'?3.35:1.58));
  const motion=sym*(f==='r'?.042*breath:0);
  rig.rotation.x=fall?-Math.PI/2:-.52+motion+.012*tremor*Math.sin(t*9);
  if(!fall){
   if(p.c.age>=60){
    const lean=(p.c.age-50)*.0032;
    a.bone('Spine2').rotateZ(lean*.46);a.bone('Neck').rotateZ(lean*.87);head.rotateZ(lean*.36)
   }
   a.bone('Spine2').rotateY(.035*tremor*Math.sin(t*3.5));
   head.rotateX(tremor*.09*Math.sin(t*3.8)+sym*(f==='d'?.11*Math.sin(t*1.8):0));
   head.rotateZ(shallow?.21+.05*Math.sin(t*1.8):.016*breath);
   if(f==='r'||f==='d')a.bone('MJaw').rotateZ(sym*(f==='r'?.085+.033*breath:.04+.018*breath));
  }
  a.holder.updateMatrixWorld(true);
  // Mover los párpados a lo largo del eje vertical de la cara.
  const closure=shallow?Math.min(1,.7+.32*Math.sin(t*1.72)):Math.max(0,1-Math.abs(t%4.4-2.2)*12);
  for(const [lid,rest] of lids){
   const dir=getPos(a.bone('LEye')).sub(getPos(a.bone('MJaw'))).normalize().applyQuaternion(lid.parent.getWorldQuaternion(new Q()).invert());
   lid.position.copy(rest).addScaledVector(dir,closure*(lid.name.includes('Top')?-.59:.13))
  }
  if(fall){groundPose(a,id,limbs);return}
  for(const {s,arm,fore,hand,finger} of limbs){
   const shake=tremor*Math.sin(39*t+s)*.013;
   const raising=f==='r'&&s===1||id==='ca'&&s===-1;
   direct(arm,fore,fall?new V(s*.139,.093,.26):new V(s*.059,-.172,.196));
   direct(fore,hand,raising?new V(fall?.23:-s*.19,fall?.038:.126,fall?.072:-.015):new V(-s*.057+shake,fall?-.059:.066+shake,.241));
   direct(hand,finger,new V(-s*.047,fall?-.01:.006+shake,.094));
  }
 }
}

for(let x of [-16,8,16]){
 for(let i=-3;i<=3;i++)box(x+i,.003,-6,.012,.003,3.72,0x405a70);
 for(let i=5;i<8;i++)box(x,.003,-i,7.75,.003,.012,0x405a70);
 block(x,.51,-9.25,2.1,1.02,3.66,0xc4d6dc);box(x,1.05,-9.25,2.14,.25,3.65,ivory);
 pool(x,.017,-9.25,4.4,5,0x03152a,.8);
 pillow(x);pool(x,1.18,-9.93,1.1,1.18,0x132338,.61);
 for(let j=0;j<3;j++)box(x-2,.27+j*.31,-8.073,.98,.26,.04,0x905135);
 for(let j=0;j<3;j++)box(x-2,.27+j*.31,-8.034,.29,.036,.04,chrome);
 pool(x-2,.02,-8.43,2.4,1.8,0x051222,.85);
 box(x,.67,-7.389,2.17,.72,.09,chrome);box(x,.66,-7.32,1.9,.48,.07,navy);
 sign(x,.66,-7.273,1.5,.28,'MIRALUNA','#10233c','#cde9eb');
 let glow=panel(x-2,1.76,-8.45,2.15,2.15,soft);glow.material.color.set(0xffb856);glow.material.opacity=.29;glow.material.depthWrite=false;
 {
 // Edredón de malla continua, por encima de las piernas.
 const cover=new T.PlaneGeometry(2.08,2.39,50,54),verts=cover.attributes.position;
 for(let j=0;j<verts.count;j++){
  let x0=verts.getX(j),v=verts.getY(j);
  const legs=.218*Math.exp(-Math.pow(x0/.43,4))*(.5+.5*Math.tanh((v+.38)*7));
  const fold=.007*Math.sin(34*x0+2*v)+.008*Math.cos(27*v+8*x0);
  verts.setZ(j,legs+fold-.12*Math.pow(x0/1.04,14))
 }
 cover.computeVertexNormals();
 const quilt=new T.Mesh(cover,new T.MeshStandardMaterial({color:0x4392a2,roughness:.92,side:T.DoubleSide}));
 quilt.position.set(x,1.262,-8.649);quilt.rotation.x=-Math.PI/2;quilt.receiveShadow=true;scene.add(quilt)
 }
 for(let s of [-1,1]){box(x+s*1.06,1.36,-8.86,.07,.08,2.37,chrome);for(let i of [-1,1])box(x+s*1.06,1.14,-8.86+i*1.12,.075,.5,.075,chrome)}
 box(x,1.65,-11.33,3.49,2.3,.17,wood);box(x,2.62,-11.22,2.8,.095,.1,0xffda8d,scene,true);
 sign(x,3.16,-11.84,1.7,.47,x===8?'204':x==-16?'203':'205');
 monitor(x+1.95,-10.55);block(x+1.97,.61,-10.55,1.31,1.22,.84,navy);
 block(x-2,.56,-8.5,1.12,1.12,.83,wood);
 box(x-2,1.38,-8.5,.08,.6,.08,chrome);box(x-2,1.76,-8.5,.6,.46,.6,0xffce89,scene,true);
 for(let i=0;i<12;i++)box(x+3.14+i%2*.08,2.49,-11+i*.34,.12,2.7,.35,i%2?0x3b8a9a:0x64a6ab);
 box(x+3.14,3.87,-9.1,.08,.09,4.5,chrome)}
const lights=[-16,8,16].map(x=>{let b=group(x,3.12,-3.78);box(0,0,0,.76,.12,.15,0xffb440,b,true);return b});
const amber=light(8,3,-3,0xff9734,0,4);
// Pequeños objetos de escala en el mostrador.
for(const [x,z] of [[-1.14,-1.51],[1.17,-1.38]]){
 const folder=group(x,1.25,z);folder.rotation.y=x*.16;
 box(0,0,0,.267,.026,.343,0x186f74,folder);
 box(0,.016,0,.24,.008,.32,ivory,folder);
 for(let i=0;i<8;i++)box(-.02,.021,i*.026-.09,.166,.001,.005,0x7597aa,folder);
 box(.086,.026,.015,.013,.012,.18,navy,folder).rotation.y=.12
}
const {player:student,chief:supervisor,doctor,patient:elena,second,visitor}=window.cast;
const player=student.holder,chief=supervisor.holder,patient=elena.holder;
for(let a of Object.values(window.cast))scene.add(a.holder);
player.rotation.y=Math.PI;chief.position.set(.48,0,-2.47);
const drawFemale=patientFX(elena),drawMale=patientFX(second);
visitor.holder.position.set(9,0,2.789);visitor.holder.rotation.y=Math.PI;
doctor.holder.position.set(-7,0,1.14);
for(let a of [player,chief,doctor.holder])pool(0,.026,0,1,.65,0x000819,.64,a);
light(6,2.38,-8.28,0xffba79,4,4.2);
const footStep=new T.Vector2(),cameraGoal=new T.Vector3(),aim=new T.Vector3(),look=new T.Vector3(),origin=new T.Vector3();
let firstFrame=true,average=0,qualityTime=0;
function turn(root,angle,k,dt){
 const change=angle-root.rotation.y;
 root.rotation.y+=Math.atan2(Math.sin(change),Math.cos(change))*(1-Math.exp(-k*dt))
}
function animatePeople(t,dt,travel,atDesk){
 student.update(dt,travel>.0001?'walk':!running()?'talk':'idle',travel);
 supervisor.update(dt,atDesk?'talk':'idle');
 const nx=1+14*Math.sin(t*.081-.6);
 const advance=nx-doctor.holder.position.x;
 const offset=player.position.z>1.1?-.76:.76;
 const lateral=T.MathUtils.damp(doctor.holder.position.z,1.1+offset*Math.exp(-Math.pow((nx-player.position.x)/1.3,2)),4,dt);
 const drift=lateral-doctor.holder.position.z;
 doctor.holder.position.z=lateral;
 doctor.holder.position.x=nx;
 turn(doctor.holder,Math.atan2(advance,drift),7,dt);
 doctor.update(dt,Math.abs(advance)>dt*.13?'walk':'idle',Math.hypot(advance,drift));
 const assignments=g.received?active():[];
 drawFemale(assignments.find(p=>p.c.id[1]==='a'),t,dt);
 drawMale(assignments.find(p=>p.c.id[1]==='b'),t,dt);
 visitor.update(dt,'sit');
}
function adapt(dt){
 average+=.06*(dt-average);qualityTime+=dt;
 if(qualityTime<3)return;
 qualityTime=0;
 let density=renderer.getPixelRatio();
 if(average>.031&&density>.72)renderer.setPixelRatio(Math.max(.72,density-.15));
 else if(average<.018&&density<maxDPR)renderer.setPixelRatio(Math.min(maxDPR,density+.08))
}
for(let [m,matrices] of batch){let a=new T.InstancedMesh(geo,m,matrices.length);matrices.forEach((b,i)=>a.setMatrixAt(i,b));a.receiveShadow=true;a.castShadow=!m.isMeshBasicMaterial&&matrices.every(b=>b.elements[13]<3.6);scene.add(a)}

player.position.z=1.25;
let yaw=0,pitch=.315,keysDown=new Set(),axis=[0,0],drag=null,near=null,steps=0;
const running=()=>$('modal').hidden;
function stop(){keysDown.clear();axis=[0,0];$('stick').firstChild.style.transform='';drag=null}
window.addEventListener('blur',stop);
function interact(){if(running()&&near)near.action()}
addEventListener('keydown',e=>{
 if(e.key=='Escape'){hide();return}
 if(!running()||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.code=='KeyE'&&!e.repeat)interact();else keysDown.add(e.code)});
addEventListener('keyup',e=>keysDown.delete(e.code));
$('prompt').onclick=interact;
$('world').onpointerdown=e=>{drag=[e.clientX,e.clientY,e.pointerId];$('world').setPointerCapture(e.pointerId)};
$('world').onpointermove=e=>{if(drag&&e.pointerId==drag[2]){yaw-=(e.clientX-drag[0])*.006;pitch=Math.max(.025,Math.min(.51,pitch+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY,e.pointerId]}};
$('world').onlostpointercapture=()=>drag=null;
let finger;
function touch(e){let b=$('stick').getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2,m=Math.max(31,Math.hypot(x,z));axis=Math.hypot(x,z)<5?[0,0]:[x/m,z/m];$('stick').firstChild.style.transform='translate('+axis[0]*31+'px,'+axis[1]*31+'px)'}
$('stick').onpointerdown=e=>{finger=e.pointerId;$('stick').setPointerCapture(finger);touch(e)};
$('stick').onpointermove=e=>{if(e.pointerId==finger)touch(e)};
$('stick').onlostpointercapture=()=>{finger=null;axis=[0,0];$('stick').firstChild.style.transform=''};
function hit(x,z,r,cam=false){return walls.some(o=>!o.pass&&!o.high&&(!cam||o.h>1.65)&&Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)}
function frame(){
 let dt=Math.min(.06,clock.getDelta()),t=clock.elapsedTime,p=player.position;
 let s=Math.sin(yaw),c=Math.cos(yaw);
 let down=(k,a)=>Number(keysDown.has('Key'+k)||keysDown.has('Arrow'+a));
 let x=down('D','Right')-down('A','Left')+axis[0],z=down('S','Down')-down('W','Up')+axis[1];
 const atBed=!running()&&viewCase,atDesk=!running()&&viewKind==='desk';
 const pace=student.speed*1.24/Math.max(1,Math.hypot(x,z));
 const wantedX=running()?(c*x+s*z)*pace:0,wantedZ=running()?(c*z-s*x)*pace:0;
 footStep.x=T.MathUtils.damp(footStep.x,wantedX,18,dt);
 footStep.y=T.MathUtils.damp(footStep.y,wantedZ,18,dt);
 if(!running()||footStep.lengthSq()<.0009)footStep.set(0,0);
 let dx=footStep.x*dt,dz=footStep.y*dt;
 const obstacle=(x,z)=>hit(x,z,.32)||g.received&&active().some(q=>type(q)==='c'&&Math.abs(x-q.x-.32)<1.24&&Math.abs(z+6.48)<.77);
 if(obstacle(p.x+dx,p.z))dx=0;
 p.x+=dx;if(obstacle(p.x,p.z+dz))dz=0;p.z+=dz;
 if(dx||dz)turn(player,Math.atan2(dx,dz),20,dt);
 else if(atBed||atDesk)turn(player,Math.PI,10,dt);
 animatePeople(t,dt,Math.hypot(dx,dz),atDesk);
 const calls=g.received?active().filter(q=>!q.seen&&!q.done.sos).map(q=>q.room).join('-'):'';
 soundscape.frame(Math.hypot(dx,dz),p.z<-5&&g.received&&active().some(q=>Math.abs(p.x-q.x)<3.8),calls,g.end);
 const focus=atBed?(viewCase.c.id[1]==='b'?second:elena).holder.position:p;
 careLight.position.x=p.z<-4?Math.round(p.x/8)*8:8;
 key.target.position.set(focus.x,0,focus.z);key.position.set(focus.x+4,10,focus.z+4);
 for(let d of doors){
 d.slide=T.MathUtils.damp(d.slide,d.open?1:0,8,dt);
 d.door.position.x=d.x+2.8*d.slide;d.wall.pass=d.slide>.93}
 let len=.24;
 while(len<4.15&&!hit(p.x+s*len,p.z+c*len,.17,true))len+=.075;
 len=Math.max(.22,len-.12);
 let y=1.51+Math.sin(pitch)*len;
 let side=0,offset=Math.min(.86,len*.35,innerWidth/innerHeight*.57);
 for(let ds=.05;ds<=offset;ds+=.05){
 if(hit(p.x+s*len+c*ds,p.z+c*len-s*ds,.15,true))break;
 side=ds}
 cameraGoal.set(p.x+s*len+c*side,y,p.z+c*len-s*side);
 aim.set(p.x-s*1.9+c*side*.78,1.38-1.9*Math.sin(pitch)*.63,p.z-c*1.9-s*side*.78);
 if(atBed){
  const fall=type(viewCase)==='c',face=focusView==='face',hands=focusView==='hands';
  const x=focus.x,z=focus.z;
  if(fall){
   const hx=viewCase.c.id==='ca'?-.602:-.65;
   const hz=viewCase.c.id==='ca'?-.21:.055;
   if(face){
    cameraGoal.set(x+hx-.005,.78,z+hz+.16);
    aim.set(x+hx+.115,.153,z+hz)
   }else if(hands){
    cameraGoal.set(x+.12,1.28,z+.8);
    aim.set(x+.39,.14,z)
   }else{
    cameraGoal.set(x+.36,1.78,z+1.15);
    aim.set(x+.802,.15,z-.04)
   }
  }else if(face){
   cameraGoal.set(x+.136,2.14,z+.217);
   aim.set(x+.175,1.88,z-.354)
  }else if(hands){
   cameraGoal.set(x+.071,2.054,z+.716);
   aim.set(x+.317,1.485,z+.066)
  }else{
   cameraGoal.set(x+.343,2.13,z+.961);
   aim.set(x+.409,1.671,z-.35)
  }
 }else if(atDesk){
  cameraGoal.set(.49,1.74,-.76);aim.set(.99,1.51,-2.46)
 }
 if(compact&&atBed){
  const x=focus.x,z=focus.z;
  if(type(viewCase)==='c'){
   if(focusView==='face'){
    cameraGoal.set(x-.61,.852,z+.25);aim.set(x-.68,.207,z-.045)
   }else{
    cameraGoal.set(x+.18,1.91,z+1.42);aim.set(x,.1,z-.09)
   }
  }else if(focusView==='face'){
   cameraGoal.set(x+.105,2.17,z+.31);aim.set(x,1.91,z-.34)
  }else if(focusView==='hands'){
   cameraGoal.set(x+.09,2.02,z+1);aim.set(x,1.49,z+.04)
  }else{
   cameraGoal.set(x+.22,2.18,z+1.03);aim.set(x,1.68,z-.3)
  }
 }else if(compact&&atDesk)aim.x=.48;
 const blend=firstFrame?1:1-Math.exp(-dt*(running()?13:6.8));
 camera.position.lerp(cameraGoal,blend);look.lerp(aim,blend);
 firstFrame=false;
 // Revalidar el tramo suavizado, incluso al atravesar un umbral lateralmente.
 origin.set(p.x,1.47,p.z);
 const ray=cameraGoal.copy(camera.position).sub(origin),distance=ray.length();
 ray.normalize();
 for(let i=.08;!atBed&&i<distance;i+=.07){
  if(hit(p.x+ray.x*i,p.z+ray.z*i,.115,true)){
   camera.position.copy(origin).addScaledVector(ray,Math.max(.03,i-.09));break
  }
 }
 camera.lookAt(look);player.visible=camera.position.distanceTo(origin)>.87&&!atDesk&&!atBed;
 adapt(dt);
 if(running()){
 let closest=Infinity;near=null;
 for(let q of things){let dis=Math.hypot(q.x-p.x,q.z-p.z);if(dis<q.r&&dis<closest&&q.enabled()){near=q;closest=dis}}
 $('prompt').hidden=!near;if(near)$('prompt').textContent=near.name()}
 else $('prompt').hidden=true;
 amber.intensity=0;for(const light of lights){const person=patientAt(light.position.x);
 light.visible=!!person&&!person.ready&&Math.sin(t*5)>-.28;
 if(light.visible){amber.position.x=light.position.x;amber.intensity=7}}
 if(viewKind==='map'&&Math.floor(t*4)!==Math.floor((t-dt)*4))drawMap();

 if(t-lastWave>(compact?.17:.09)){wave(t);screens.forEach(m=>m.needsUpdate=true);lastWave=t}
 renderer.render(scene,camera);requestAnimationFrame(frame)}
let lastWave=-1,clock=new T.Clock();




