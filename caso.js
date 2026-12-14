// Casos y reglas adaptados de Guardia Nocturna. Los minutos de simulación son enteros.
const cases=[
 {
  "id": "fa",
  "title": "Fiebre",
  "name": "Marina Solís",
  "age": 32,
  "reason": "Malestar en observación",
  "hx": "Sin restricción de líquidos. Infección en estudio.",
  "say": "Me dan escalofríos aunque estoy tapada.",
  "see": "Se acomoda la cobija y tiembla. Conversa contigo.",
  "ask": "Empezó en la tarde. He tomado poca agua.",
  "v": [
   "116/74",
   94,
   17,
   38.3,
   98,
   96,
   "Dolor de cabeza leve",
   "Caliente, sudorosa"
  ],
  "better": "Descansa y refiere menos escalofríos.",
  "after": {
   "temp": 38.1
  },
  "worse": "Aparece confusión. Ya no identifica dónde está.",
  "plan": "temp mind call rest review",
  "refs": [
   1,
   10
  ],
  "dob": "1994-03-14"
 },
 {
  "id": "fb",
  "title": "Fiebre",
  "name": "Julián Nava",
  "age": 76,
  "reason": "Vigilancia por posible infección",
  "hx": "Hipertensión. Al ingreso estaba orientado.",
  "say": "¿Ya llegamos a la estación?",
  "see": "Su hija refiere confusión nueva. Tiene escalofríos.",
  "ask": "Su hija dice que hace poco conversaba con normalidad.",
  "v": [
   "108/68",
   106,
   21,
   38.7,
   96,
   112,
   "No valorable por respuesta incoherente",
   "Caliente"
  ],
  "urgent": true,
  "alter": true,
  "better": "Después de la atención del equipo reconoce a su hija. Continúa en vigilancia.",
  "after": {
   "temp": 38.4
  },
  "worse": "Responde cada vez menos a su hija.",
  "plan": "sos mind temp watch review",
  "refs": [
   1,
   10,
   13
  ],
  "dob": "1950-06-13"
 },
 {
  "id": "ha",
  "title": "Hipoglucemia",
  "name": "Elena Robles Navarro",
  "age": 56,
  "reason": "Vigilancia y ajuste de tratamiento",
  "hx": "Diabetes tipo 2 en tratamiento con insulina. Sin alergias referidas.",
  "say": "Me siento rara, me tiemblan las manos y tengo mucha hambre.",
  "see": "Está inquieta. Hay sudor visible en su frente.",
  "ask": "Empezó hace minutos. Casi no cené. Ya me aplicaron insulina y me pasó algo parecido cuando no desayuné.",
  "v": [
   "126/78",
   106,
   20,
   36.5,
   97,
   61,
   "0/10",
   "Fría y húmeda"
  ],
  "better": "Ya no le tiemblan las manos. Refiere mejoría.",
  "after": {
   "glu": 89
  },
  "worse": "Responde de manera incoherente. Ya no es segura la vía oral.",
  "plan": "mind glu call oral sugar glu2 snack insulin",
  "refs": [
   9,
   11,
   12,
   13
  ],
  "dob": "1970-04-18"
 },
 {
  "id": "hb",
  "title": "Hipoglucemia",
  "name": "Arturo Medina Solís",
  "age": 72,
  "reason": "Vigilancia metabólica",
  "hx": "Diabetes tipo 2, hipertensión e insulina. Alergias sin confirmar.",
  "say": "Mmm… no sé…",
  "see": "Ojos entreabiertos y sudor visible. Apenas responde. Su familiar pide ayuda.",
  "ask": "Su familiar refiere que comió muy poco, recibió insulina y hace unos minutos hablaba normalmente.",
  "v": [
   "138/82",
   112,
   16,
   36.4,
   96,
   42,
   "No valorable por somnolencia",
   "Fría y sudorosa"
  ],
  "urgent": true,
  "alter": true,
  "better": "Recupera el estado de alerta y pregunta qué pasó.",
  "after": {
   "glu": 93
  },
  "worse": "Deja de responder a la voz. Se mantiene la respiración espontánea y regular.",
  "plan": "sos air side watch glu rescue glu2 insulin",
  "refs": [
   6,
   9,
   11,
   13
  ],
  "dob": "1954-09-28"
 },
 {
  "id": "ca",
  "title": "Caída",
  "name": "Renata Lugo",
  "age": 63,
  "reason": "Timbre junto a la cama",
  "hx": "Dolor articular crónico. Usa bastón.",
  "say": "Me resbalé. Me duele el brazo, ¿me ayudas a pararme?",
  "see": "Sigue en el suelo, se sostiene el antebrazo y conversa.",
  "ask": "Resbalé al buscar mis pantuflas. No recuerdo haberme golpeado la cabeza.",
  "v": [
   "132/80",
   88,
   16,
   36.6,
   97,
   104,
   "Antebrazo, 5/10",
   "Raspón en antebrazo"
  ],
  "better": "El equipo la revisa. Se siente más tranquila y refiere menos dolor.",
  "after": {
   "pain": "Antebrazo, 3/10"
  },
  "worse": "Ahora refiere dolor de cadera. No intentes levantarla.",
  "plan": "call injury pain warm review",
  "refs": [
   4,
   7
  ],
  "dob": "1963-11-07"
 },
 {
  "id": "cb",
  "title": "Caída",
  "name": "Héctor Valle",
  "age": 78,
  "reason": "Ruido de golpe en la habitación",
  "hx": "Usa andadera. Estaba alerta durante la ronda.",
  "say": "Me pegué en la cabeza… tengo sueño.",
  "see": "Está en el suelo y le cuesta mantener los ojos abiertos.",
  "ask": "El acompañante vio que se golpeó la cabeza al caer.",
  "v": [
   "148/86",
   92,
   17,
   36.7,
   97,
   103,
   "No cuantificable, señala la cabeza",
   "Moretón en la frente"
  ],
  "urgent": true,
  "alter": true,
  "better": "El equipo se hace cargo. Mantiene los ojos abiertos y responde mejor. Requiere seguimiento.",
  "after": {
   "pain": "Cabeza, 4/10"
  },
  "worse": "Deja de responder a la voz tras el golpe.",
  "plan": "sos air neck mind injury warm review",
  "refs": [
   4,
   7,
   13,
   17
  ],
  "dob": "1948-08-02"
 },
 {
  "id": "ra",
  "title": "Dificultad respiratoria",
  "name": "Clara Peralta",
  "age": 41,
  "reason": "Cambio en la respiración",
  "hx": "Episodios previos de falta de aire. Sin traumatismo conocido.",
  "say": "Me falta el aire desde que regresé del baño.",
  "see": "Hace pausas al hablar y se lleva una mano al cuello de la bata.",
  "ask": "El cuello de la bata me aprieta. Hoy me cuesta más respirar.",
  "v": [
   "128/76",
   102,
   25,
   36.8,
   94,
   98,
   "Niega dolor",
   "Sudorosa"
  ],
  "better": "Tras la atención del equipo habla con menos pausas. Continúa bajo vigilancia.",
  "after": {
   "fr": 20,
   "fc": 92,
   "sat": 96
  },
  "worse": "Ya no puede completar una frase.",
  "plan": "sos air sit fc loosen watch review",
  "refs": [
   3,
   8,
   16
  ],
  "dob": "1985-03-15"
 },
 {
  "id": "rb",
  "title": "Dificultad respiratoria",
  "name": "Saúl Trejo",
  "age": 68,
  "reason": "Solicitud urgente del acompañante",
  "hx": "Hipertensión. Cambio súbito durante el reposo.",
  "say": "Aire… pecho…",
  "see": "Solo logra pronunciar palabras aisladas. Se señala el pecho.",
  "ask": "El familiar refiere opresión en el pecho de inicio súbito.",
  "v": [
   "150/91",
   118,
   32,
   37,
   88,
   110,
   "Señala opresión, sin escala verbal",
   "Labios con coloración azulada"
  ],
  "urgent": true,
  "better": "Con el equipo presente logra decir frases cortas. Se mantiene atención urgente.",
  "after": {
   "fr": 24,
   "fc": 104,
   "sat": 93
  },
  "worse": "Aparece confusión y aumenta el esfuerzo respiratorio.",
  "plan": "sos air sit fc watch review",
  "refs": [
   3,
   8,
   16
  ],
  "dob": "1958-07-23"
 },
 {
  "id": "da",
  "title": "Deshidratación",
  "name": "Irene Ríos",
  "age": 35,
  "reason": "Pérdidas gastrointestinales",
  "hx": "Diarrea y náusea. Sin restricción de líquidos indicada.",
  "say": "Tengo mucha sed y el estómago revuelto.",
  "see": "Se humedece los labios y mira el vaso de agua.",
  "ask": "He tenido diarrea. Tomé muy poco y mi orina está más oscura.",
  "v": [
   "112/70",
   90,
   17,
   37.1,
   98,
   91,
   "Cólico leve",
   "Labios secos"
  ],
  "better": "Tolera sorbos y refiere menos sed. Continúa en observación.",
  "after": {
   "skin": "Labios menos secos"
  },
  "worse": "Se muestra confusa y le cuesta responder. Evita la vía oral.",
  "plan": "history mind call oral sip review",
  "refs": [
   2,
   13
  ],
  "dob": "1991-05-19"
 },
 {
  "id": "db",
  "title": "Deshidratación",
  "name": "Tomás Luna",
  "age": 80,
  "reason": "Cambio de conducta y baja ingesta",
  "hx": "Necesita ayuda para beber. Su familia refiere poca ingesta.",
  "say": "¿Quién… quién eres?",
  "see": "Presenta confusión nueva y le cuesta mantenerse despierto.",
  "ask": "Su hija refiere que casi no ha bebido y ha orinado muy poco.",
  "v": [
   "96/60",
   108,
   21,
   36.9,
   96,
   108,
   "No valorable por confusión",
   "Boca seca"
  ],
  "urgent": true,
  "alter": true,
  "better": "Con la atención del equipo reconoce a su familia. Sigue bajo observación.",
  "after": {
   "fc": 94
  },
  "worse": "Se hace más difícil despertarlo.",
  "plan": "sos mind history watch review",
  "refs": [
   2,
   13
  ],
  "dob": "1946-10-08"
 }
];
const keys=['ta','fc','fr','temp','sat','glu','pain','skin'],names=['TA','FC','FR','Temp.','SpO₂','Glucosa','Dolor','Piel'],units=[' mmHg',' lpm',' rpm',' °C',' %',' mg/dL','',''];
const A={
onset:['¿Qué ocurrió al inicio?','El contexto inicial puede orientar la valoración.'],
background:['¿Qué antecedentes tiene?','Consulta antecedentes sin retrasar la ayuda.'],
history:['Ingesta, antecedentes y evolución','Relaciona el inicio con lo que cuenta la persona o su acompañante.'],
oral:['Confirmar deglución e indicaciones','Antes de ofrecer algo por boca, confirma alerta, deglución y autorización.'],
mind:['Estado de conciencia','Reconoce cambios en la respuesta y la orientación.'],
air:['Vía aérea y respiración','Comprueba si la vía aérea está libre y si respira normalmente.'],
injury:['Buscar lesiones sin mover','Localiza el dolor y pregunta por golpes en cabeza, cuello, espalda y cadera.'],
ta:['Presión arterial'],fc:['Pulso','El pulso complementa la valoración respiratoria.'],fr:['Frecuencia respiratoria'],temp:['Temperatura','En adultos, 38 °C o más suele indicar fiebre.'],sat:['Saturación de oxígeno'],glu:['Glucosa capilar','Por debajo de 70 mg/dL se requiere actuar. Una alteración grave de conciencia exige ayuda sin esperar el resultado.'],pain:['Dolor','Valora el dolor sin provocar movimientos.'],skin:['Piel y mucosas'],
call:['Avisar a la supervisora','Comunica el cambio y solicita valoración.'],
doctor:['Informar al médico','Reporta los hallazgos y solicita revisión.'],
sos:['Activar ayuda urgente','Pide respuesta inmediata al equipo. No esperes a completar todas las mediciones.'],
insulin:['Reportar insulina e ingesta al médico','Solicita revisar el tratamiento para prevenir otra baja. El estudiante no ajusta dosis.'],
watch:['Solicitar vigilancia continua','Mantén vigilancia de vía aérea, respiración, respuesta y pulso junto con el equipo.'],
rest:['Favorecer el reposo','El descanso ayuda al confort durante la fiebre.'],
warm:['Abrigar sin levantar','Mantén el confort y evita movilizar hasta valorar lesiones.'],
sit:['Apoyar al sentarse con el equipo','Si está alerta, ayúdale con el equipo a adoptar la posición que le facilite respirar, generalmente sentada y con respaldo. Evita forzar la postura.'],
neck:['Pedir que no muevan cabeza ni cuello','Ante posible lesión cervical, pide evitar movimientos de cabeza y cuello. La atención de la vía aérea tiene prioridad.'],
loosen:['Aflojar ropa ajustada','La ropa apretada puede dificultar la respiración.'],
side:['Solicitar posición lateral de seguridad','Solo con respuesta disminuida, respiración normal, sin trauma ni indicación de RCP.'],
sugar:['Proponer 15 g de glucosa oral','Con hipoglucemia, alerta, deglución segura y vía oral permitida, el equipo aplica el protocolo.'],
rescue:['Pedir tratamiento no oral al equipo','Sin vía oral segura, el personal autorizado aplica el protocolo de hipoglucemia con glucosa IV o glucagón.'],
sip:['Solicitar líquidos en sorbos','Ante náusea y vía oral segura, empezar con sorbos según el plan.'],
snack:['Coordinar colación o comida','Después de la recuperación, la comida indicada ayuda a prevenir recurrencia.'],
lift:['Levantar por cuenta propia','Puedes agravar una lesión. Pide ayuda y espera la valoración.'],
dose:['Aplicar insulina adicional por cuenta propia','Puede agravar la hipoglucemia. Solo el equipo autorizado revisa el tratamiento.'],
drink:['Dar agua sin comprobar deglución','La vía oral puede causar aspiración si la persona no está alerta y no corrige por sí sola la hipoglucemia.'],
review:['Reevaluar y comunicar evolución','Comprueba la respuesta al cuidado y comunica cualquier deterioro.'],
glu2:['Reevaluar glucosa y comunicar','Repite la medición a los 15 minutos del tratamiento. Si sigue baja, alerta al equipo y continúa el protocolo.'],
log:['Guardar nota de atención','Incluye hallazgos, acciones y respuesta con sus horas.'],
wait:['Dejar pasar 10 min','El tiempo también afecta al otro paciente.'],
finish:['Entregar al equipo y cerrar caso','El equipo toma el relevo.']
};
const labels=['Preguntar','Valorar','Intervenir','Avisar','Registrar','Tiempo'];
const cats=[['onset','background','history','oral'],['mind','air','injury',...keys,'review','glu2'],['watch','rest','warm','sit','neck','loosen','side','sugar','rescue','sip','snack','lift','dose','drink'],['call','doctor','sos','insulin'],['log','finish'],['wait']];

function time(t){return [Math.floor(t/60+22)%24,t%60].map(x=>String(x).padStart(2,'0')).join(':')}
function stamp(){return g.study?'':time(g.t)+' · '}
const current=()=>g.ps[g.index],type=p=>p.c.id[0],hyp=p=>type(p)=='h',severe=p=>p.c.urgent||p.worse,altered=p=>!p.better&&(p.c.alter||p.worse&&type(p)!='c'&&p.c.id!='ra'||p.worse&&p.c.alter);
function plan(p){let s=p.c.plan;if(p.worse){if(hyp(p))s='sos air side watch glu rescue glu2 insulin';else if(!p.c.urgent)s=({f:'sos mind temp watch review',c:'sos injury pain warm review',d:'sos mind history watch review',r:'sos air sit fc watch review'})[type(p)]}return s.split(' ').filter(k=>k!='sit'||!p.omitSit)}
function fresh(c){return {c,done:{},read:{},log:[],risk:[],elapsed:0,delay:false}}

function active(){return g.ps.slice(g.stage,g.stage===3?5:g.stage+1).filter(p=>!p.closed)}
function add(p,msg){p.log.push(stamp()+msg)}
function got(p,k){return !!p.done[k]}

function read(p,k){
let i=keys.indexOf(k),v=p.c.v[i];if(p.worse&&hyp(p)&&k=='glu'&&p.c.id=='ha')v=47;
if(p.worse&&hyp(p)&&k=='fr')v=16;
if(p.better)v=p.c.after[k]??v;
if(k=='pain'&&altered(p))v='No valorable por respuesta alterada';
p.read[k]=v+units[i];return names[i]+' '+p.read[k]}
function options(p,t){
let set=({f:'rest watch drink',h:'watch side sugar rescue snack dose drink',c:p.c.id=='cb'?'neck warm lift watch':'warm lift watch',r:p.omitSit?'watch loosen drink':'sit watch loosen drink',d:'sip drink watch'})[type(p)].split(' ');
return cats[t].filter(k=>t==2?set.includes(k):k=='injury'?type(p)=='c':['insulin','glu2'].includes(k)?hyp(p):k=='review'?!hyp(p):k=='oral'?['d','h','f'].includes(type(p)):true)}
function hint(p){let k=plan(p).find(k=>!got(p,k))||(!p.done.log?'log':'finish');return A[k][0]+'. '+A[k][1]}
function act(k,remote=false){
let p=current();if(p.closed||g.end)return;let d=p.done,h=hyp(p),kind=type(p),msg='',danger='',ok=true,why=A[k][1]||'Esta lectura complementa la valoración. No retrases la atención prioritaria.';
if(!g.study&&active().length==2&&!g.chosen){g.chosen=true;let hot=active().find(q=>q.c.plan.startsWith('sos'));if(hot&&hot!=p)hot.lateFirst=true}
if(k=='finish'){deliver(p);return}
if(!g.study&&g.t>=480){return}

if(k=='glu2'&&p.treated!=null&&g.t<p.treated+15){if(!g.study&&p.treated+15>480){tick(480-g.t);return}tick(p.treated+15-g.t);if(p.closed)return}
let blocked=s=>{msg=s;ok=false};
if(k=='onset')msg=p.c.reason+'. '+p.c.say;
else if(k=='background')msg=p.c.hx;
else if(k=='history')msg=p.c.ask;
else if(k=='oral')msg=altered(p)?'No se puede garantizar deglución segura.':kind=='r'?'Evita dar alimentos y líquidos.':'El equipo confirma deglución segura y vía oral permitida.';
else if(k=='mind')msg=altered(p)?'Respuesta alterada. '+(p.worse?p.c.worse:p.c.see):'Alerta y con respuesta coherente.';
else if(k=='air')msg='Vía aérea permeable. '+read(p,'fr')+(kind=='r'?' con esfuerzo.':p.c.id=='hb'||h&&p.worse?' · Respiración espontánea y regular. Sin sospecha de trauma.':' · Respiración espontánea.');
else if(keys.includes(k)){
if(k=='glu'&&h&&p.treated!=null&&g.t>=p.treated+15)return act('glu2');
msg=read(p,k);if(k=='glu'&&h&&p.treated!=null&&!p.better)msg+=' · Control anticipado. Falta el de 15 min.'}
else if(['sos','call','doctor'].includes(k)){
let urgent=k=='sos';if(urgent&&active().length==2&&plan(p).includes('sos')){let q=active().find(x=>x!==p);q.cover=true;add(q,'La supervisora mantiene vigilancia durante la otra urgencia.');msg='La supervisora vigila la otra habitación. ';}if(!urgent&&severe(p)&&!d.sos)msg='Aviso recibido. Falta activar la respuesta urgente. ';if(urgent||k=='doctor')d.call=true;
msg+=A[k][0]+' · '+p.c.name+'. '+(p.worse&&!p.better?p.c.worse:p.c.see)+' '+Object.entries(p.read).map(([j,v])=>names[keys.indexOf(j)]+' '+v).join(', ')}
else if(k=='sit'&&altered(p))blocked('Hay confusión. Solicita que el equipo revalore la vía aérea y la posición segura. No fuerces la postura.');
else if(k=='sit')msg='El equipo ayuda a mantener el tronco elevado con respaldo, según la comodidad del paciente.';
else if(k=='neck')msg='Se pide al paciente y a quienes lo acompañan evitar movimientos de cabeza y cuello. El equipo protege la vía aérea.';
else if(k=='injury')msg=p.worse?p.c.worse:p.c.ask+' '+p.c.v[7]+'.';
else if(k=='lift'||k=='dose'||k=='drink'&&(altered(p)||kind=='r')||k=='sugar'&&altered(p)||k=='sip'&&altered(p))danger=why;
else if(k=='drink')blocked('La supervisora detiene la acción hasta confirmar la vía oral.');
else if(k=='insulin')msg='Se reportan insulina e ingesta al médico y se pide revisar el esquema antes de la siguiente dosis según el protocolo local. '+p.c.ask;
else if(k=='side'&&(!d.air||!altered(p)))blocked('Verifica respuesta, respiración y ausencia de trauma. No se cambia la posición sin indicación.');
else if(k=='snack'&&(!p.better||altered(p)||!d.oral))blocked('Primero confirma recuperación y seguridad de la vía oral.');
else if(k=='sugar'||k=='rescue'){
if(p.treated!=null)blocked('Tratamiento ya iniciado. Corresponde controlar la glucosa.');
else if(!d.glu||!d.call)blocked('Falta medir glucosa o solicitar apoyo.');
else if(k=='sugar'&&(!d.oral||!d.mind))blocked('Confirma conciencia, deglución y autorización.');
else if(k=='rescue'&&(!altered(p)||!d.sos))blocked('Requiere indicación del equipo urgente y vía oral insegura.');
else{p.treated=g.t;msg=k=='sugar'?'El equipo administra 15 g de glucosa oral según protocolo.':'El equipo aplica el protocolo de hipoglucemia sin vía oral.'}}
else if(k=='glu2'){
if(p.treated==null)blocked('Aún no hay tratamiento que reevaluar.');
else{if(!d.glu2&&g.t>p.treated+15)p.delay=true;p.better=true;msg=read(p,'glu')+'. '+p.c.better+' Se informa al equipo.'}}
else if(k=='sip'&&(!d.oral||!d.call||!d.mind))blocked('Confirma primero conciencia, indicaciones y deglución con la supervisora.');
else if(k=='review'){
let missing=plan(p).filter(x=>x!='review'&&!d[x]);
if(missing.length)blocked('Sin mejoría confirmada. Revisa la valoración, el apoyo y los cuidados pendientes.');
else{p.better=true;msg=p.c.better+' '+Object.keys(p.c.after).map(j=>read(p,j)).join(', ')+'. Se informa al equipo.'}}
else if(k=='log'){p.note=p.log.slice();msg='Nota guardada con '+p.note.length+' eventos.'}
else msg='El equipo confirma la acción. '+A[k][0]+'.';
if(danger){if(!p.risk.includes(A[k][0]))p.risk.push(A[k][0]);p.danger=why;blocked('Acción peligrosa interrumpida por la supervisora. '+danger)}
if(ok)d[k]=true;
if(k!='log')add(p,A[k][0]+' — '+msg);
notice=msg+(danger?' '+why:'');
tick(k=='history'||k=='log'?2:1);if(!p.closed&&!remote)bed(p)
}

const areas=['Seguridad','Prioridad','Valoración','Comunicación','Registro'],max=[35,25,20,10,10];
function result(p){
let d=p.done,req=plan(p),miss=req.filter(k=>!d[k]),critical=hyp(p)&&!d.glu2,record=p.note?.length&&p.note.length===p.log.length;
let safety=req.filter(k=>['air','sit','neck','side','watch','sugar','rescue','oral','snack','warm','rest','loosen','sip','review'].includes(k));
let assess=req.filter(k=>['mind','temp','history','injury','pain','glu','fc','glu2','air'].includes(k));
let part=(l,m)=>l.length?Math.round(m*l.filter(k=>d[k]).length/l.length):m;
let points=[p.risk.length||!Object.keys(d).length?0:Math.max(0,35-(critical?25:0)-Math.min(35,safety.filter(k=>!d[k]).length*10)),
(!d[req.includes('sos')?'sos':'call']||p.delay||p.lateFirst)?0:25,part(assess,20),part(req.filter(k=>['call','sos','insulin'].includes(k)),10),record?10:p.note?.length?5:0];
if(!record)miss.push('log');
if(!p.id||!p.pre||p.badID)points[0]=Math.max(0,points[0]-10);
if(!p.post)points[0]=Math.max(0,points[0]-5);
if(!p.seen||!Object.keys(d).length)points.fill(0);
let sum=points.reduce((a,b)=>a+b),total=Math.min(sum,p.risk.length?49:critical?69:100);
let issues=miss.map(k=>A[k][0]);if(p.delay)issues.push('Evitar demoras en aviso, atención o control');if(p.lateFirst)issues.push('Priorizar la llamada urgente en la atención simultánea');
if(!p.pre||!p.post)issues.push('Higiene antes y después del contacto');
if(!p.id||p.badID)issues.push('Verificar dos identificadores');
return {points,total,issues,critical,record,sum}}
function rank(n){return n>=90?'Excelente guardia':n>=80?'Buen desempeño':n>=70?'Refuerza algunos cuidados':n>=60?'Requiere repaso':'Requiere práctica supervisada'}

