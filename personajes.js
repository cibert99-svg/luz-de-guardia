import * as T from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

const models={
 enfermera:['Medical_Female_01','f152'],medico:['Medical_Male_01','m152'],paciente:['Female_Adult_01','f001']
};
const cm=.01, V=T.Vector3, Q=T.Quaternion;
const pause=()=>new Promise(ok=>setTimeout(ok,0));
const empty='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
const manager=new T.LoadingManager();
// Las referencias originales son rutas de 3ds Max, no direcciones de red.
manager.setURLModifier(url=>url.endsWith('.fbx')?url:empty);
const loader=new FBXLoader(manager);
async function loadModel(role){
 const [filename,base]=models[role],root=await loader.loadAsync('assets/'+role+'/Export/'+filename+'.fbx');
 const tex=new T.TextureLoader();
 async function map(part,kind){
  const path=('assets/'+role+'/tex/'+base+'_'+part+'_'+kind+(part==='opacity'?'.png':'.jpg'));
  let t;
  try{t=await tex.loadAsync(path)}catch{await pause();t=await tex.loadAsync(path)}
  if(kind==='color')t.colorSpace=T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;return t;
 }
 const materials={};
 for(const part of ['body','head','opacity']){
  let cut=part==='opacity',skin=part==='head';
  const [albedo,normal,spec]=await Promise.all([map(part,'color'),cut?null:map(part,'normal'),cut?null:map(part,'specular')]);
  const m=new T.MeshStandardMaterial({name:base+'_'+part,map:albedo,normalMap:normal,
   roughness:skin?.66:.78,normalScale:new T.Vector2(.58,-.58),alphaTest:cut?.38:0,
   side:cut?T.DoubleSide:T.FrontSide,envMapIntensity:.58});
  if(spec){
   // Conversión de reflectancia especular a rugosidad aproximada.
   const c=document.createElement('canvas');c.width=c.height=512;
   const g=c.getContext('2d');g.drawImage(spec.image,0,0,512,512);
   const pixels=g.getImageData(0,0,512,512);
   for(let j=1;j<pixels.data.length;j+=4)pixels.data[j]=255-.62*pixels.data[j];
   g.putImageData(pixels,0,0);m.roughnessMap=new T.CanvasTexture(c);spec.dispose()
  }
  materials[part]=m
 }
 for(const child of [...root.children])if(child.isLight||child.isCamera)root.remove(child);
 root.traverse(o=>{
  if(!o.isMesh)return;
  const replace=m=>materials[/opacity/i.test(m.name)?'opacity':/head/i.test(m.name)?'head':'body'];
  o.material=Array.isArray(o.material)?o.material.map(replace):replace(o.material);
  o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
 });
 root.animations=[];root.scale.setScalar(cm);root.updateMatrixWorld(true);return root
}
// Geometrías y materiales compartidos, huesos y paleta de matrices independientes.
function copyRig(source){
 const root=source.clone(true),pairs=new Map();
 function pair(a,b){pairs.set(a,b);a.children.forEach((child,i)=>pair(child,b.children[i]))}
 pair(source,root);
 for(const [a,b] of pairs)if(a.isSkinnedMesh){
  b.skeleton=new T.Skeleton(a.skeleton.bones.map(x=>pairs.get(x)),a.skeleton.boneInverses);
  b.bind(b.skeleton,a.bindMatrix);
 }
 return root
}
function retarget(source,model,name){
 const src=source.animations[0],tracks=[];
 const bones=new Map();model.traverse(n=>{if(n.isBone)bones.set(n.name,n)});
 
 function legLength(root){return ['L_Calf','L_Foot'].reduce((s,k)=>s+(root.getObjectByName('Bip01_'+k)?.position.length()||0),0)}
 const scale=legLength(model)/(legLength(source)||1)||1;
 let stride=0,curve;
 for(const track of src.tracks){
  const [bone,prop]=track.name.split('.');
  if(!bones.has(bone)||bone.includes('Footsteps'))continue;
  // Los dos archivos usan los ejes locales de Biped. Conservar las longitudes del destino.
  if(prop==='quaternion'){tracks.push(track.clone());continue}
  if(bone!=='Bip01'||prop!=='position')continue;
  const path=track.clone(),v=path.values,L=v.length-3;
  const dx=v[L]-v[0],dz=v[L+2]-v[2];stride=Math.hypot(dx,dz)*scale*cm;
  const ox=v[0],oz=v[2];
  if(name==='walk'){
   curve=[];
   for(let i=0;i<=L;i+=3)curve.push([path.times[i/3],Math.hypot(v[i]-ox,v[i+2]-oz)*cm*scale])
  }
  for(let i=0;i<=L;i+=3){
   const f=path.times[i/3]/src.duration;
   v[i]=(v[i]-ox-dx*f)*scale;v[i+2]=(v[i+2]-oz-dz*f)*scale;
   v[i+1]=v[i+1]*scale
  }
  tracks.push(path)
 }
 const clip=new T.AnimationClip(name,src.duration,tracks).optimize();
 clip.userData={stride,speed:stride/src.duration,curve};
 return clip
}
function character(model,clips,role){
 const holder=new T.Group(),pivot=new T.Group(),mixer=new T.AnimationMixer(model);
 holder.add(pivot);pivot.add(model);
 if(role==='visitor'||role==='chief'){
  model.traverse(m=>{
   if(!m.isMesh||!Array.isArray(m.material))return;
   m.material=m.material.map(old=>{
    if(!old.name.endsWith('_body'))return old;
    const changed=old.clone();
    changed.color.set(role==='visitor'?0x91acc1:0x8bdfdf);
    return changed
   })
  })
 }
 const actions={},bone=name=>model.getObjectByName('Bip01'+(name?'_'+name:''));
 for(let [name,clip] of Object.entries(clips))actions[name]=mixer.clipAction(clip);
 const seated=role==='patient'||role==='visitor';
 let current=seated?'sit':'idle';
 actions[current].play();mixer.update(0);holder.updateMatrixWorld(true);
 const hip=bone(''),footL=bone('L_Foot'),footR=bone('R_Foot');
 if(!footL||!footR)throw Error('Faltan los pies del esqueleto '+role);
 const baseY=hip.position.y*cm;
 let alignLegs=[];
 if(seated){
  model.position.y=-baseY;
  pivot.position.y=role==='patient'?1.325:.628;
  if(role==='patient'){
   pivot.rotation.x=-.52;holder.updateMatrixWorld(true);
   // Extender muslos y pantorrillas sobre la cama, preservando la moción del tórax.
   for(let side of ['L','R']){
    const names=['Thigh','Calf','Foot'].map(k=>bone(side+'_'+k));
    for(let i=0;i<2;i++){
     const joint=names[i],child=names[i+1],parentQ=joint.parent.getWorldQuaternion(new Q());
     const direction=child.getWorldPosition(new V()).sub(joint.getWorldPosition(new V())).normalize();
     const target=new V((side==='L'?1:-1)*.05,i===0?.04:-.09,1).normalize();
     const q=new Q().setFromUnitVectors(direction,target);
     joint.quaternion.premultiply(parentQ.clone().invert().multiply(q).multiply(parentQ));
     joint.updateMatrixWorld(true);alignLegs.push([joint,joint.quaternion.clone()])
    }
   }
  }
 }
 let lastFloor=0;
 const jaw=bone('MJaw'),jawBind=jaw?.quaternion.clone();
 let voice=0;
 const speed=clips.walk?.userData.speed||1.2;
 const toeL=bone('L_Toe0'),toeR=bone('R_Toe0');
 let distance=0;
 function gait(){
  const {curve,stride}=clips.walk.userData;
  distance%=stride;
  let j=1;
  while(j<curve.length-1&&curve[j][1]<distance)j++;
  const [t0,d0]=curve[j-1],[t1,d1]=curve[j];
  return t0+(t1-t0)*(distance-d0)/Math.max(.00001,d1-d0)
 }
 function update(dt,mode,travel=0){
  if(!actions[mode])mode=seated?'sit':'idle';
  if(mode!==current){
   const a=actions[mode],b=actions[current];
   if(mode==='walk')distance=0;
   a.reset().play();b.crossFadeTo(a,mode==='talk'||current==='talk'?.38:.19,false);current=mode
  }
  if(mode==='walk'){distance+=travel;actions.walk.timeScale=0;actions.walk.time=gait()}
  mixer.update(dt);
  // Una oscilación leve de la mandíbula acompaña la gesticulación capturada.
  voice=T.MathUtils.damp(voice,mode==='talk'?1:0,12,dt);
  if(jaw&&voice>.001){
   const time=mixer.time;
   jaw.quaternion.copy(jawBind);
   jaw.rotateZ(.049*voice*Math.max(0,Math.sin(time*19)+.51*Math.sin(time*32)))
  }else if(jaw)jaw.quaternion.copy(jawBind);
  for(let [b,q] of alignLegs)b.quaternion.copy(q);
  if(!seated){
   // Anclar el pie de apoyo después de mezclar, en unidades del archivo.
   model.updateMatrixWorld(true);
   const localY=Math.min(footL.matrixWorld.elements[13]-.111,footR.matrixWorld.elements[13]-.111,
     toeL.matrixWorld.elements[13]-.024,toeR.matrixWorld.elements[13]-.024)-holder.position.y-model.position.y;
   lastFloor=T.MathUtils.damp(lastFloor,-localY,32,dt);
   model.position.y=lastFloor;
  }
 }
 return {holder,model,update,speed,mixer,actions,bone}
}
export async function characters(progress){
 const templates={},clips={f:{},m:{}};
 for(let role of Object.keys(models)){
  progress('Preparando modelo · '+role);templates[role]=await loadModel(role);await pause()
 }
 for(const [sex,action,filename] of [['f','idle','idle_neutral'],['f','walk','walk_neutral'],['f','talk','gestic_talk_neutral'],['f','sit','sit_chair_breathe'],['m','walk','walk_neutral'],['m','idle','idle_neutral']]){
  progress('Preparando movimiento · '+({idle:'reposo',walk:'marcha',talk:'conversación',sit:'respiración'})[action]);
  const fbx=await loader.loadAsync('assets/animaciones/'+sex+'_'+filename+'_01.max.fbx');
  const model=action==='sit'?templates.paciente:sex==='f'?templates.enfermera:templates.medico;
  clips[sex][action]=retarget(fbx,model,action);await pause()
 }
 const {enfermera,medico,paciente}=templates;
 const other=copyRig(medico);
 return {
  second:character(other,{sit:clips.f.sit},'patient'),
  player:character(enfermera,clips.f,'player'),chief:character(copyRig(enfermera),clips.f,'chief'),
  doctor:character(medico,clips.m,'doctor'),patient:character(paciente,{sit:clips.f.sit},'patient'),
  visitor:character(copyRig(paciente),{sit:clips.f.sit},'visitor')
 }
}


