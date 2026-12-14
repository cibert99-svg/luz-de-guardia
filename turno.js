'use strict';
let g,notice='',timer,tab=0,focusView='',viewCase=null,viewKind='',deadline,wallStart;
const rooms={203:-16,204:8,205:16},bounds=[0,110,220,330,480];
const getRoom=x=>Number(Object.keys(rooms).find(r=>rooms[r]===x));
function shuffle(list){
 for(let i=list.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list
}
function schedule(){
 const stable=shuffle(['f','d','c'])[0],hot=shuffle(['r','f','h','d','c'].filter(k=>k!==stable))[0];
 let ids=shuffle(['h','f','c','r','d'].filter(k=>k!==stable&&k!==hot)).map(k=>k+(Math.random()<.5?'a':'b'));
 return ids.concat(shuffle([stable+'a',hot+'b']))
}
function initial(ids=schedule()){
 let beds=[204,203,205,204,203];
 g={t:0,stage:0,index:0,ps:ids.map((id,i)=>({...fresh(cases.find(c=>c.id===id)),room:beds[i],x:rooms[beds[i]]})),received:false,clean:false,contact:null};
 deadline=bounds[1];wallStart=performance.now();update()
}
function flash(s){clearTimeout(timer);$('flash').hidden=false;$('flash').textContent=s;timer=setTimeout(()=>$('flash').hidden=true,3500)}
function hide(force=false){
 if(g.end||($('close').hidden&&!force))return;
 document.body.classList.remove('dialog','expanded');$('modal').hidden=true;focusView='';viewCase=null;viewKind='';notice='';update()
}
$('close').onclick=()=>hide();
function show(label,title,html,choices,locked=false){
 document.body.classList.add('dialog');document.body.classList.toggle('expanded',viewKind==='map'||viewKind==='results');
 stop();$('flash').hidden=true;$('modal').hidden=false;$('close').hidden=locked;
 $('eyebrow').textContent=label;$('title').textContent=title;
 $('body').innerHTML=html+(notice?'<div class="note">'+notice+'</div>':'');notice='';
 $('choices').replaceChildren();
 for(const item of choices.filter(Boolean)){
  let [text,action,primary,key]=item,b=document.createElement('button');
  b.textContent=text;if(key)b.dataset.key=key;b.onclick=()=>action();if(primary)b.className='primary';$('choices').append(b)
 }
 document.querySelector('article').scrollTop=0
}
const dateOf=p=>p.c.dob;
function signal(p){return p.better?p.c.better:p.worse?p.c.worse:p.c.see}
function pending(p){
 if(p.ready)return 'Lavado de manos para cerrar';
 if(!p.seen)return 'Responder al timbre';
 if(!p.id)return 'Verificar identidad';
 if(!p.pre)return 'Higiene antes del contacto';
 if(p.treated!=null&&!p.done.glu2)return 'Control de glucosa · '+time(p.treated+15);
 if(!p.better)return 'Valorar y atender';
 if(plan(p).some(k=>!p.done[k]))return 'Continuidad del cuidado';
 if(!p.note||p.note.length!==p.log.length)return 'Actualizar el registro';
 return 'Concluir atención'
}
function update(){
 $('time').textContent=time(g.t);resetClock(time(g.t));
 $('task').innerHTML='<small>'+(g.end?'06:00 · Relevo':!g.received?'Guardia · 22:00 a 06:00':g.delivery?'Entrega final':g.stage===3?'Atención simultánea · 4 y 5':'Llamada '+(g.stage+1)+' de 5')+'</small>'+
 (g.end?'Turno terminado':!g.received?'Recibe el turno en la central. El reloj ya está en marcha.':g.delivery?'Regresa a Enfermería y entrega el turno.':active().map(p=>'<div><b>'+p.room+' · </b>'+(p.worse&&!p.better?'⚠ Cambio · ':'')+pending(p)+'</div>').join(''));
 if(viewKind==='map'&&!g.end)drawMap()
}
function advance(){
 if(g.stage===3){g.delivery=true;flash('Acude a la central de enfermería para entregar el turno.');return}
 g.stage++;g.index=g.stage;g.t=Math.max(g.t,bounds[g.stage]);deadline=bounds[g.stage+1];
 g.clean=false;g.contact=null;flash('Siguiente llamada · '+active().map(p=>p.room).join(' y ')+'. Consulta el mapa con M.')
}
function closePatient(p,expired){
 if(expired){p.expired=true;add(p,'El equipo asume los cuidados al terminar el periodo.')}
 p.closed=true;p.score=result(p);if(g.contact===p)g.contact=null
}
function tick(n){
 if(g.end)return;
 for(let step=0;step<n&&!g.end;step++){
  g.t++;
  if(!g.received&&g.t>=15){g.received=true;g.auto=true;hide(true);flash('Inés activa el primer llamado. Acude a la 204.')}
  if(g.received)for(let p of active()){
   p.elapsed++;
   const covered=p.cover&&!p.seen&&p.elapsed<66;
   if(!p.better&&!p.worse&&!p.ready&&!covered&&p.elapsed>=25&&
    (hyp(p)?p.treated==null:!p.done[plan(p).includes('sos')?'sos':'call']||p.elapsed>=55)){
    p.worse=true;if(p.c.id==='rb'&&!p.done.sit)p.omitSit=true;
    for(let k of ['mind','air','oral','side','watch','glu','sos'])delete p.done[k];
    add(p,'Deterioro. '+p.c.worse);flash('⚠ '+p.room+' · '+p.c.worse);
    if(viewCase===p){focusView='';notice='⚠ '+p.c.worse;bed(p)}
   }
  }
  if(!g.delivery&&g.t>=deadline){
   for(const p of active())closePatient(p,true);
   hide(true);advance()
  }
  if(g.t>=480){endShift(false);return}
 }
 update()
}
// Un minuto simulado cada dos segundos. El tiempo sigue en el mapa y en los diálogos.
function pulse(){
 const now=performance.now(),n=Math.floor((now-wallStart)/2000);
 if(n>0&&!g.end){wallStart+=n*2000;tick(n)}
}
function wash(){
 if(!g.received)return flash('Recibe el turno en la central.');
 const p=g.contact;
 if(p){p.post=true;g.contact=null;if(p.ready){closePatient(p,false);if(!active().length)advance()}}
 g.clean=true;tick(1);
 if(!g.end)flash('✓ Higiene completada. '+(g.delivery?'Entrega en la central.':'Consulta las llamadas con M.'))
}
function supplies(){show('Cuarto de insumos','Material disponible','<p>El personal autorizado lleva el equipo a la habitación. No retrases el aviso para buscar material.</p>',[['Volver',hide]])}
function journal(p){return '<details><summary>Bitácora · '+p.log.length+' eventos</summary>'+p.log.map(x=>'<p class="event">'+x+'</p>').join('')+'</details>'}
function station(){
 viewKind='desk';viewCase=null;
 if(!g.received)return show('22:00 — 06:00','Recibe la guardia','<p>Inés, tu supervisora, realizará los procedimientos. Tú decides qué valorar, qué comunicar y qué cuidados solicitar.</p><div class="note">Tres llamadas individuales y dos simultáneas. Pulsa M para ubicarte, revisar pendientes o pedir ayuda urgente. Usa E junto al lavabo, las puertas y las camas.</div><p>El reloj avanza aunque no actúes. Cada dos segundos pasa un minuto de juego. Las acciones también consumen tiempo. Al cerrar un bloque se adelanta el reloj al siguiente.</p>',[['Recibir turno',()=>{g.received=true;hide();tick(1);flash('Timbre de la 204 · Lávate las manos junto a la puerta.')},true]]);
 if(!g.delivery)return mapView();
 show('Central · SAER','Entrega del turno',g.ps.map(p=>'<details><summary>'+p.room+' · '+p.c.name+'</summary><p><b>Situación</b> · '+p.c.reason+'<br><b>Antecedentes</b> · '+p.c.hx+'<br><b>Evaluación</b> · '+signal(p)+' '+Object.values(p.read).join(' · ')+'<br><b>Recomendación</b> · '+(p.better?'Continuar vigilancia.':'Solicitar valoración inmediata del equipo.')+'</p></details>').join(''),[['Entregar los cinco reportes a las 06:00',()=>endShift(true),true],['Volver',hide]])
}
function endShift(full){
 if(g.end)return;
 g.end=true;g.t=480;viewCase=null;viewKind='results';focusView='';
 for(let p of g.ps)if(!p.closed)closePatient(p,true);
 const average=Math.round(g.ps.reduce((n,p)=>n+p.score.total,0)/5);
 const total=Math.max(0,average-(full?0:5));
 const best=preferences.record(total);
 update();show('06:00 · Guardia terminada',total+' / 100 · '+rank(total),
 '<div class="note">Mejor guardia · '+best+'/100</div><p>'+ (full?'Entrega SAER realizada.':'El equipo tomó el relevo. Sin entrega SAER, se restan 5 puntos del promedio, con mínimo de cero.')+'</p>'+
 g.ps.map(p=>'<details class="card"><summary>'+p.c.name+' · '+p.score.total+'/100</summary><p>'+p.c.title+' '+p.c.id[1].toUpperCase()+' · '+(p.expired?'Relevo automático':p.better?'Mejoría confirmada':'Sin mejoría confirmada')+'</p>'+
 areas.map((name,i)=>name+' '+p.score.points[i]+'/'+max[i]+'<div class="bar"><div style="width:'+p.score.points[i]/max[i]*100+'%"></div></div>').join('')+
 '<p>✓ '+(plan(p).filter(k=>p.done[k]).map(k=>A[k][0]).join(' · ')||'Sin acciones prioritarias')+'</p><p><em>Repasar</em> · '+(p.score.issues.join(' · ')||'Sin pendientes')+'</p><p>Riesgos · '+([...new Set(p.risk)].join(' · ')||'Ningún intento peligroso')+(p.risk.length?' · Máximo 49.':'')+(p.score.critical?' · Control de glucosa omitido. Máximo 69.':'')+'</p><ol>'+plan(p).map(k=>'<li>'+A[k][0]+'. '+A[k][1]+'</li>').join('')+'</ol>Fuentes '+p.c.refs.join(', ')+', 14 y 15.'+journal(p)+'</details>').join(''),[['Otra guardia',()=>location.reload(),true]],true)
}
function identify(p){
 const ok=()=>{p.id=true;add(p,'Nombre completo y fecha de nacimiento contrastados con expediente y brazalete.');tick(1);if(!p.closed)bed(p)};
 const fail=()=>{p.badID=true;notice='Estos datos no identifican de forma segura. Revisa el brazalete y el expediente.';identify(p)};
 show(p.room+' · Identificación','Confirma dos datos',
 '<p>'+(altered(p)?'La respuesta no es fiable. El equipo contrasta el brazalete con el expediente.':'La persona proporciona sus datos. Verifícalos con su brazalete y expediente.')+'</p><div class="note">'+p.c.name+' · '+dateOf(p)+'</div>',
 [['Edad y cama',fail],['Nombre completo y fecha de nacimiento',ok],['Habitación y diagnóstico',fail],['Volver',()=>bed(p)]])
}
function deliver(p){
 if(!p.better||!p.note||p.note.length!==p.log.length){
  return show(p.room+' · Relevo','¿Concluir con pendientes?','<p>Quedará registrado lo que no se realizó. Inés asumirá el seguimiento.</p>',[['Seguir atendiendo',()=>bed(p),true],['Transferir al equipo',()=>conclude(p)]])
 }
 conclude(p)
}
function conclude(p){p.ready=true;hide();update();flash('Termina con higiene de manos en un lavabo.')}
function alertTeam(p){
 const map=viewKind==='map';g.index=g.ps.indexOf(p);
 focusView='';act('sos',map);if(map&&!p.closed){notice='Equipo urgente activado en la '+p.room+'.';mapView()}
}
function visit(p){
 if(!g.received)return flash('Inicia en la central de enfermería.');
 if(!p||p.closed)return flash('Sin llamado activo en esta habitación.');
 if(g.contact&&g.contact!==p)return flash('Higiene de manos pendiente. Puedes activar ayuda desde el mapa.');
 if(!p.seen){p.seen=true;add(p,'Contacto visual. '+signal(p))}
 g.index=g.ps.indexOf(p);tab=0;focusView='';bed(p);update()
}
function bed(p){
 if(p.closed||g.end)return;
 viewKind='bed';viewCase=p;
 const intro='<p>'+signal(p)+'</p>',label='Habitación '+p.room+' · '+p.c.age+' años';
 if(!p.ready&&g.clean&&g.contact!==p){g.contact=p;g.clean=false;p.pre=true;p.post=false;update()}
 const observe=['Observar signos de cerca',()=>observeSigns(p)];
 const alarm=!p.done.sos&&['Activar ayuda urgente',()=>alertTeam(p),false,'sos'];
 if(p.ready)return show(label,p.c.name,'<p>El equipo tiene el caso. Completa el lavado de manos en un lavabo.</p>',[['Ir al lavabo',hide,true]]);
 if(!p.pre||g.contact!==p)return show(label,'Antes del contacto',intro+'<p>Hay un lavabo junto al cabecero y otro junto a la puerta. Puedes pedir ayuda desde aquí.</p>',[alarm,observe,['Ir al lavabo',hide,true]]);
 if(!p.id)return show(label,p.c.name,intro,[alarm,observe,['Verificar identidad',()=>identify(p),true]]);
 const controls=labels.slice(0,5).map((s,i)=>'<button data-tab="'+i+'" class="'+(tab===i?'primary':'')+'">'+s+'</button>').join('');
 const readings=Object.entries(p.read).map(([k,s])=>names[keys.indexOf(k)]+' '+s).join(' · ');
 let menu=options(p,tab).map(k=>[(p.done[k]?'✓ ':'')+(k==='finish'?'Concluir atención':k==='glu2'&&p.treated!=null?'Vigilar y controlar · '+time(p.treated+15):A[k][0]),()=>act(k),k==='finish',k]);
 show(label,p.c.name,intro+(readings?'<div class="measurement">'+readings+'</div>':'')+
 (p.treated!=null&&!p.done.glu2?'<p><em>Control a las '+time(p.treated+15)+' · Valorar</em></p>':'')+
 '<div class="tabs">'+controls+'</div>'+(tab===4?journal(p):''),[...menu,observe,['Salir de la atención',hide]]);
 $('body').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=+b.dataset.tab;bed(p)});
 update()
}
function observeSigns(p,part='general'){
 viewKind='observe';viewCase=p;focusView=part;
 show(p.room+' · Observación',p.c.name,'<p>'+signal(p)+'</p><p>«'+(p.better?p.c.better:p.worse?p.c.worse:p.c.say)+'»</p><p class="muted">Los gestos son ilustrativos. Para obtener cifras, solicita una valoración.</p>',
 [['Cara y respiración',()=>observeSigns(p,'face'),part==='face'],['Manos y postura',()=>observeSigns(p,'hands'),part==='hands'],['Volver a la atención',()=>{focusView='';bed(p)}],!p.done.sos&&['Activar ayuda urgente',()=>alertTeam(p)]])
}
function drawMap(){
 let map=$('plan');if(!map)return;
 let list=g.received?active():[];
 map.innerHTML='<div class="floor">'+[203,0,-1,204,205].map(n=>{
  let q=list.find(p=>p.room===n);
  return '<div class="room '+(q?'on':'')+'">'+(n===0?'Insumos':n===-1?'Central':n)+(q?'<br>● Timbre':'')+'</div>'
 }).join('')+'<span class="pin" style="left:'+((player.position.x+20)*2.5)+'%;top:'+((player.position.z+12)*6.25)+'%">◆</span><b>Pasillo · ventanales</b></div>'+
 '<p class="muted">◆ Tu posición · Lavabos junto a 203, 204 y 205 y dentro de las habitaciones.</p>'+
 (g.delivery?'Entrega en la central.':!g.received?'Recibe el turno en la central.':list.map(p=>'<div class="todo"><b>'+p.room+' · '+p.c.name+'</b><br>'+signal(p)+'<br><em>'+pending(p)+'</em>'+(p.cover?' · Con supervisión':'')+(p.done.sos?' · Ayuda activada':'')+'</div>').join(''))+
 '<p class="muted">Fin del bloque · '+time(deadline)+' · El reloj sigue corriendo.</p>';
}
function mapView(){
 if(g.end)return;
 if(viewKind==='map'&&!$('modal').hidden&&!notice)return hide();
 viewKind='map';viewCase=null;focusView='';
 show('Piso 2 · '+g.ps.filter(p=>p.closed).length+' de 5','Mapa y pendientes','<div id="plan"></div>',
 [...(g.received?active().filter(p=>!p.done.sos&&!p.ready).map(p=>['Activar ayuda urgente · '+p.room,()=>alertTeam(p)]):[]),['Volver al pasillo',hide,true]]);
 drawMap()
}
$('map').onclick=mapView;
addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat&&!e.metaKey&&!e.ctrlKey)mapView()});
function patientAt(x){return g.received?active().find(p=>p.x===x):null}
function bedside(x){return patientAt(x)?'Atender · '+getRoom(x):'Habitación '+getRoom(x)}
target(0,-.56,2.63,()=>!g.received?'Recibir turno':g.delivery?'Entregar turno':'Mapa y pendientes',station);
for(let x of Object.values(rooms))target(x,-6.94,2.95,()=>bedside(x),()=>visit(patientAt(x)),()=>player.position.z<-5.12&&!!patientAt(x));
initial();frame();setInterval(pulse,250);


