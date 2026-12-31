// MI DÍA 2.4.1 — core.js
// Scripts clásicos cargados en orden para conservar las dependencias existentes.
const LEGACY_KEY='vida-v1', ACCOUNTS_KEY='mi-dia-accounts-v1';
let KEY=LEGACY_KEY, activeAccountId='principal', accountRegistry=[];
const BACKUP_APP='mi-dia',BACKUP_VERSION=1;
function initAccounts(){
  try{
    const raw=localStorage.getItem(ACCOUNTS_KEY);
    if(raw){const parsed=JSON.parse(raw);if(parsed&&Array.isArray(parsed.accounts)&&parsed.accounts.length){accountRegistry=parsed.accounts.filter(a=>a&&typeof a.id==='string'&&typeof a.name==='string'&&typeof a.key==='string');activeAccountId=accountRegistry.some(a=>a.id===parsed.activeId)?parsed.activeId:accountRegistry[0].id;}}
    if(!accountRegistry.length){accountRegistry=[{id:'principal',name:'Cuenta principal',key:LEGACY_KEY,createdAt:Date.now()}];activeAccountId='principal';persistAccounts();const oldHistory=localStorage.getItem('mi-dia-history-v1');if(oldHistory&&!localStorage.getItem('mi-dia-history-v1:principal'))localStorage.setItem('mi-dia-history-v1:principal',oldHistory);}
    KEY=accountRegistry.find(a=>a.id===activeAccountId).key;
  }catch(e){accountRegistry=[{id:'principal',name:'Cuenta principal',key:LEGACY_KEY,createdAt:Date.now()}];activeAccountId='principal';KEY=LEGACY_KEY;}
}
function persistAccounts(){localStorage.setItem(ACCOUNTS_KEY,JSON.stringify({activeId:activeAccountId,accounts:accountRegistry}));}
function accountPanel(){return `<div class="card"><h2>Cuentas de este dispositivo</h2><p class="mute">Cada cuenta mantiene sus propios datos en este dispositivo. La sincronización local se configura más abajo y requiere un equipo anfitrión en la misma red Wi-Fi.</p><label for="account-select">Cuenta activa</label><select id="account-select" class="full">${accountRegistry.map(a=>`<option value="${esc(a.id)}" ${a.id===activeAccountId?'selected':''}>${esc(a.name)}</option>`).join('')}</select><button class="btn alt full" style="margin-top:8px" data-act="accountadd">Crear otra cuenta local</button></div>`;}
function loadAccountData(){S=null;recoveryRaw='';storageIssue='';try{const stored=localStorage.getItem(KEY);if(stored){try{S=JSON.parse(stored)}catch(e){recoveryRaw=stored;storageIssue='No se pudieron leer los datos guardados. No se sobrescribirán automáticamente.'}}}catch(e){storageIssue='El navegador no permite acceder al almacenamiento local.'}if(S){try{if(!S||typeof S!=='object'||Array.isArray(S)||!Array.isArray(S.habits)||!Array.isArray(S.tx))throw new Error('Estructura inválida')}catch(e){try{recoveryRaw=localStorage.getItem(KEY)||''}catch(_){}storageIssue='Los datos guardados tienen una estructura dañada. Se conservarán y no se sobrescribirán automáticamente.';S=null}}if(!S)S=JSON.parse(JSON.stringify(DEF));}
function switchAccount(id){const next=accountRegistry.find(a=>a.id===id);if(!next||id===activeAccountId)return false;if(!save())return false;activeAccountId=id;KEY=next.key;persistAccounts();loadAccountData();mergeSet();return true;}

const DEF={habits:[{id:1,name:'Tomar agua al despertar',done:{}},{id:2,name:'Planificar el día',done:{}},{id:3,name:'Leer 15 minutos',done:{}}],tx:[],goal:{name:'Fondo de emergencia',target:300,saved:0},wk:{}};
let S=null,storageIssue='',recoveryRaw='';
initAccounts();
loadAccountData();
const PAL=[
{id:'bosque',n:'Bosque',a:'#1b6b5a',d:'#4fc3a8',c:['#e4572e','#4c6ef5','#2f9e72']},
{id:'oceano',n:'Océano',a:'#0f5fa8',d:'#6fb3f2',c:['#0f6fb8','#00796b','#5c6bc0']},
{id:'atardecer',n:'Atardecer',a:'#b3472a',d:'#ff9a70',c:['#d9480f','#c2255c','#b45309']},
{id:'lavanda',n:'Lavanda',a:'#6741d9',d:'#b197fc',c:['#7048e8','#c2255c','#0b7285']},
{id:'rosa',n:'Rosa',a:'#c2255c',d:'#faa2c1',c:['#c2255c','#862e9c','#c2410c']},
{id:'panel',n:'Panel',a:'#d9480f',d:'#ff922b',c:['#e8590c','#4c6ef5','#2f9e72']},
{id:'grafito',n:'Grafito',a:'#3b4a5a',d:'#c5d0db',c:['#343a40','#495057','#64748b']}];
const isDark=()=>{const t=S.set.theme;return t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches)};
const applyPal=()=>{const R=document.documentElement.style;['--acc','--accsoft','--bg','--c1','--c2','--c3'].forEach(k=>R.removeProperty(k));
const p=PAL.find(x=>x.id===S.set.pal);if(!p||p.id==='bosque')return;
const dk=isDark(),a=dk?p.d:p.a;R.setProperty('--acc',a);R.setProperty('--accsoft',`color-mix(in srgb,${a} ${dk?22:16}%,var(--card))`);
R.setProperty('--bg',`color-mix(in srgb,${a} ${dk?7:9}%,${dk?'#10171e':'#eef0f3'})`);p.c.forEach((c,i)=>R.setProperty('--c'+(i+1),c))};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{try{applyPal()}catch(e){}});
const applyTheme=()=>{applyPal();const t=S.set.theme;if(t==='auto')document.documentElement.removeAttribute('data-theme');else document.documentElement.setAttribute('data-theme',t)};
const mergeSet=()=>{S.set=Object.assign({cm:'pend',cf:'todo',name:'',theme:'dark',fmode:'pad',nut:false,brain:false,pal:'bosque',cur:'$',fun:true,sec:true,h24:true,style:'screen',pill:true},S.set||{});S.plan=S.plan||defPlan();S.fin=S.fin||{};
if(!S.tpls){S.tpls=[];S.asg=[];for(const d of [1,2,3,4,5,6,0]){const p=S.plan[d];if(p&&p.ex.length){const id=Date.now()+d;S.tpls.push({id,t:p.t,ex:p.ex});S.asg.push({id:id+1000,tid:id,r:{type:'week',days:[d]}})}}}
S.habits.forEach(x=>{if(x.w===undefined)x.w='';if(x.a===undefined)x.a='';if(x.r===undefined)x.r=null;if(!x.cr){const q=new Date(),t=q.getFullYear()+'-'+String(q.getMonth()+1).padStart(2,'0')+'-'+String(q.getDate()).padStart(2,'0');x.cr=Object.keys(x.done).concat([S.start||t]).sort()[0]}});S.asg=S.asg||[];S.pick=S.pick||{};S.rec=S.rec||[];S.mood=S.mood||{};S.rev=S.rev||{};S.hm=S.hm||{pg:0,p:[[{k:'reloj',c:0,r:0,w:6,h:3},{k:'orbe',c:0,r:3,w:2,h:2},{k:'saludo',c:2,r:3,w:4,h:2},{k:'rutinas',c:0,r:5,w:6,h:1},{k:'dia',c:0,r:6,w:6,h:2,v:'resumen'}],[{k:'calendario',c:0,r:0,w:6,h:8}]],cx:1};if(!S.hm.cx){S.hm.cx=1;if(!S.hm.p.flat().some(q=>q.k==='calendario')&&!S.hm.p[1].length)S.hm.p[1].push({k:'calendario',c:0,r:0,w:6,h:8})};S.hd=S.hd||{pg:0,p:[[{k:'reloj',c:0,r:0,w:7,h:3},{k:'orbe',c:8,r:0,w:4,h:3},{k:'saludo',c:0,r:3,w:8,h:2},{k:'rutinas',c:0,r:5,w:12,h:1}],[{k:'calendario',c:0,r:0,w:12,h:6}]]};S.brain=S.brain||{items:[]};S.nut=S.nut||{kcal:2000,p:120,c:220,f:65,log:{}};S.bud=S.bud||[];S.tutSeen=S.tutSeen||{};S.set.first=S.set.first||Date.now();if(!S.goals)S.goals=S.goal?[{id:Date.now()+900,name:S.goal.name||'Mi meta',target:S.goal.target||1,saved:S.goal.saved||0}]:[];S.rec.forEach(r=>{if(r.auto===undefined)r.auto=true});
if(!S.cats){const D=[['Comida','🍔','#f59f00','out'],['Transporte','🚌','#0c8599','out'],['Estudios','🎓','#4c6ef5','out'],['Salud','💊','#d6336c','out'],['Ocio','🎬','#7048e8','out'],['Hogar','🏠','#2f9e72','out'],['Otros','🧾','#868e96','out'],['Sueldo','💼','#2b8a3e','in'],['Otros ingresos','💰','#e67700','in']];S.cats=D.map((c,i)=>({id:Date.now()+i,n:c[0],e:c[1],c:c[2],t:c[3]}))}
S.tx.forEach(x=>{if(!S.cats.some(c=>c.n===x.cat&&c.t===x.type))S.cats.push({id:Date.now()+S.cats.length+100,n:x.cat,e:'🧾',c:'#868e96',t:x.type})});
if(!S.accs||!S.accs.length)S.accs=[{id:Date.now()+700,n:'Efectivo',e:'💵',c:'#2f9e72',t:'cash',init:0}];
S.tx.concat(S.rec).forEach(x=>{if(!x.acc)x.acc=S.accs[0].id});
applyTheme()};
mergeSet();
const save=()=>{
  if(recoveryRaw){storageIssue='Hay datos locales que no se pudieron leer. Exporta o recupera esos datos antes de guardar cambios.';return false}
  try{const previous=localStorage.getItem(KEY), next=JSON.stringify(S);localStorage.setItem(KEY,next);storageIssue='';if(previous&&previous!==next)snapshotHistory(previous);return true}
  catch(e){storageIssue=e&&e.name==='QuotaExceededError'?'El almacenamiento del navegador está lleno. Descarga un respaldo y libera espacio.':'No se pudieron guardar los cambios en este navegador.';return false}
};
const dk=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=n=>(S.set.cur||'$')+Number(n).toFixed(2);
const LIB=[['Calistenia',[['Flexiones','r',10,3],['Fondos en banco','r',10,3],['Flexiones pike','r',8,3],['Dominadas','r',5,3],['Dominadas negativas','r',5,3],['Remo invertido','r',8,3],['Sentadillas','r',15,3],['Zancadas','r',10,3],['Puente de glúteos','r',15,3],['Elevación de talones','r',20,3],['Abdominales','r',15,3],['Elevación de piernas','r',10,3],['Superman','r',12,3],['Burpees','r',10,3],['Plancha','t',0.5,3],['Plancha lateral','t',0.5,3],['Hollow hold','t',0.5,3],['Colgarse de la barra','t',0.5,3]]],
['Mancuernas',[['Press de pecho con mancuernas','r',10,3],['Press de hombros','r',10,3],['Remo con mancuerna','r',10,3],['Curl de bíceps','r',12,3],['Extensión de tríceps','r',12,3],['Sentadilla goblet','r',12,3],['Peso muerto rumano','r',10,3],['Elevaciones laterales','r',12,3],['Zancadas con mancuernas','r',10,3]]],
['Ligas',[['Remo con liga','r',12,3],['Press de pecho con liga','r',12,3],['Jalón con liga','r',12,3],['Curl con liga','r',15,3],['Face pull con liga','r',15,3],['Caminata lateral con liga','r',12,3],['Puente de glúteos con liga','r',15,3]]],
['Cardio',[['Cuerda para saltar','t',2,3],['Saltos de tijera','t',1,3],['Escaladores','t',0.5,3],['Trote','t',20,1],['Caminata rápida','t',20,1],['Bicicleta','t',20,1]]]];
function defPlan(){const E=(n,k,q,s)=>({n,k,q,s});return{
0:{t:'Descanso',ex:[]},
1:{t:'Empuje',ex:[E('Flexiones','r',10,4),E('Fondos en banco','r',10,3),E('Flexiones pike','r',8,3),E('Plancha','t',0.5,3)]},
2:{t:'Tirón',ex:[E('Remo invertido','r',8,4),E('Dominadas negativas','r',5,3),E('Superman','r',12,3),E('Colgarse de la barra','t',0.5,3)]},
3:{t:'Descanso',ex:[]},
4:{t:'Piernas',ex:[E('Sentadillas','r',15,4),E('Zancadas','r',10,3),E('Puente de glúteos','r',15,3),E('Elevación de talones','r',20,3)]},
5:{t:'Cuerpo completo',ex:[E('Flexiones','r',10,3),E('Remo invertido','r',8,3),E('Sentadillas','r',15,3),E('Plancha','t',0.5,3)]},
6:{t:'Core',ex:[E('Elevación de piernas','r',10,3),E('Abdominales','r',15,3),E('Plancha lateral','t',0.5,3),E('Hollow hold','t',0.5,3)]}}}
mergeSet();
const DAYA=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const isoWeek=d=>{const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));return Math.ceil(((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5+1)/7)};
const racha=()=>{const d=new Date();let n=0;for(let k=0;k<400;k++,d.setDate(d.getDate()-1)){if(S.fin[dk(d)]){n++;continue}if(!tplsOn(d).length||k===0)continue;break}return n};
const DAYS=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const today=()=>dk();
const dd=(a,b)=>Math.round((Date.UTC(a.getFullYear(),a.getMonth(),a.getDate())-Date.UTC(b.getFullYear(),b.getMonth(),b.getDate()))/864e5);
const pd=s=>{const q=s.split('-').map(Number);return new Date(q[0],q[1]-1,q[2])};
const hit=(r,d)=>{if(r.type==='week')return r.days.includes(d.getDay());
if(r.type==='every'){const k=dd(d,pd(r.start));return k>=0&&k%(r.n*(r.u==='w'?7:1))===0}
if(r.type==='month'){const L=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return d.getDate()===Math.min(r.dom,L)}
return r.date===dk(d)};
const tplsOn=d=>{const ids=new Set(S.asg.filter(a=>hit(a.r,d)).map(a=>a.tid));return S.tpls.filter(t=>ids.has(t.id))};
const plan=()=>{const l=tplsOn(new Date());return l.length<2?(l[0]||null):(l.find(t=>t.id===S.pick[today()])||null)};
const monthTx=()=>{const m=today().slice(0,7);return S.tx.filter(t=>!t.pend&&t.date<=today()&&t.date.startsWith(m))};
let tab='hoy';
const TABS=[['entreno','Entrenamientos','var(--c1)','<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>','Entreno'],['habitos','Rutinas','var(--c2)','<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16 9.5"/>','Rutinas'],['finanzas','Finanzas','var(--c3)','<circle cx="12" cy="12" r="9"/><path d="M14.5 9.2c-.6-.8-1.5-1.2-2.5-1.2-1.4 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-1.9-.4-2.5-1.2M12 6.5V8M12 16v1.5"/>','Finanzas']];
const HOME='<button class="homebtn" data-go="hoy" aria-label="Ir al inicio" title="Inicio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/></svg></button>';

const FR=[
[['¿A la luz de la luna?','Es hora de descansar, o de soñar en grande.'],['¿Sigues despierto?','El silencio de la noche también ordena la mente.'],['Dato curioso','La Luna se aleja de la Tierra unos 3,8 cm cada año.']],
[['Madrugada profunda','Mañana te agradecerá que duermas ahora.'],['¿Qué te quita el sueño?','Anótalo y déjalo para mañana.'],['Dato curioso','Dormimos en ciclos de unos 90 minutos.']],
[['Todo duerme, menos tú','Si puedes, vuelve a la cama.'],['¿Y si apagas la pantalla?','Tus ojos y tu mañana lo notarán.'],['Dato curioso','El cerebro consolida recuerdos mientras dormimos.']],
[['La hora más callada','Hasta la ciudad respira despacio.'],['¿Pesadilla o desvelo?','Respira lento: cuatro segundos adentro, seis afuera.'],['Dato curioso','La luz de las estrellas que ves viajó años para llegar hasta ti.']],
[['Antes del primer gallo','El día que viene aún no tiene errores.'],['¿Madrugas o no has dormido?','Ambas cosas merecen un vaso de agua.'],['Dato curioso','Los gallos cantan por un reloj interno, no solo por la luz.']],
[['Buen amanecer','El día todavía está en blanco.'],['¿Qué harás primero hoy?','Elige una sola cosa y empieza por ella.'],['Dato curioso','Cerca del ecuador el sol sale casi a la misma hora todo el año.']],
[['El sol ya se asoma','Aprovecha la luz de la mañana.'],['¿Ya tomaste agua?','Llevas horas sin beber: tu cuerpo lo agradece.'],['Dato curioso','Tu cuerpo libera cortisol al despertar para darte energía.']],
[['Buenos días','Empieza por lo más pequeño.'],['¿Desayunaste?','Un buen primer plato sostiene toda la mañana.'],['Dato curioso','La luz de la mañana ayuda a ajustar tu reloj biológico.']],
[['A tomar impulso','Una tarea corta ahora te da ventaja.'],['¿Cuál es tu prioridad de hoy?','Si solo hicieras una cosa, ¿cuál sería?'],['Dato curioso','El cerebro gasta cerca del 20 % de tu energía.']],
[['Mañana productiva','Una cosa a la vez, bien hecha.'],['¿Te estiraste hoy?','Treinta segundos bastan para soltar el cuello.'],['Dato curioso','Parpadeamos unas 15 veces por minuto; frente a pantallas, menos.']],
[['Media mañana','Mantén el ritmo, sin prisa.'],['¿Cuánta agua llevas?','Un vaso ahora te ahorra el cansancio de después.'],['Dato curioso','El cuerpo humano es más o menos 60 % agua.']],
[['Casi mediodía','Cierra lo que dejaste a medias.'],['¿Cómo va tu día?','Si fuera una nota del 1 al 10, ¿cuál le pondrías?'],['Dato curioso','El corazón late unas 100 000 veces al día.']],
[['Buen mediodía','Una pausa también cuenta.'],['¿Qué vas a almorzar?','Algo que te dé energía hasta la tarde.'],['Dato curioso','Cerca del ecuador, al mediodía el sol queda casi sobre tu cabeza.']],
[['Hora de recargar','Come sin pantallas, aunque sea diez minutos.'],['¿Una siesta corta?','Veinte minutos pueden devolverte la energía.'],['Dato curioso','Masticar más despacio ayuda a sentirte lleno antes.']],
[['Buenas tardes','Todavía queda día por aprovechar.'],['¿Qué te falta por hacer hoy?','Escoge lo más importante y hazlo primero.'],['Dato curioso','Es normal sentir sueño después de almorzar: hay una caída natural de energía.']],
[['Segundo aire','Muévete un poco y vuelve a empezar.'],['¿Has caminado hoy?','Diez minutos de caminata cambian el ánimo.'],['Dato curioso','Hacer ejercicio mejora el estado de ánimo en minutos.']],
[['Tarde avanzada','Ya hiciste gran parte del camino.'],['¿Entrenas hoy?','Tu yo de esta noche te lo va a agradecer.'],['Dato curioso','Los músculos crecen durante el descanso, no durante el entrenamiento.']],
[['Última recta','Termina lo pendiente con calma.'],['¿Qué lograste hoy?','Anota una cosa, aunque sea pequeña.'],['Dato curioso','Cerca del ecuador el sol se pone casi a la misma hora todo el año.']],
[['Cae la tarde','El cielo está cambiando de color.'],['¿Ya viste el atardecer?','Dos minutos de cielo también son descanso.'],['Dato curioso','Los atardeceres rojos se deben a que la luz atraviesa más atmósfera.']],
[['Cae la noche','Cierra lo pendiente con calma.'],['¿Cómo te fue hoy?','Reconoce lo que sí hiciste.'],['Dato curioso','A veces el primer lucero de la noche es Venus.']],
[['Noche tranquila','Baja el ritmo, ya hiciste suficiente.'],['¿Revisaste tus gastos de hoy?','Un minuto ahora ordena tu semana.'],['Dato curioso','Las pantallas por la noche pueden retrasar el sueño.']],
[['A cerrar el día','Deja listo lo de mañana.'],['¿Qué te hizo sonreír hoy?','Acuérdate de eso antes de dormir.'],['Dato curioso','Para los adultos se recomienda dormir entre 7 y 9 horas.']],
[['Ya es de noche','Deja todo listo para mañana.'],['¿Preparaste tu ropa de mañana?','Es una decisión menos al despertar.'],['Dato curioso','Una habitación fresca y oscura ayuda a dormir mejor.']],
[['Casi medianoche','Es buen momento para soltar el día.'],['¿Qué quieres recordar de hoy?','Lo bueno también merece ser guardado.'],['Dato curioso','Tu cuerpo repara tejidos mientras duermes.']]];
const PICK=Math.floor(Math.random()*3);
let armed=false,msg='';
const GEAR=()=>'<button class="homebtn" data-go="ajustes" aria-label="Ajustes" title="Ajustes" aria-current="'+(tab==='ajustes')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg></button>';
const BTNS=()=>'<div class="topbtns'+(tab==='entreno'&&!mg?' pl':'')+'">'+(tab==='hoy'?'':HOME)+GEAR()+'</div>';
let ajSection='';
function viewAj(){
const s=S.set,m=msg;msg='';
const th=[['auto','Automático'],['light','Claro'],['dark','Oscuro']];
const groups=[
 ['cuenta','Cuenta y seguridad','Cuentas locales, contraseña y sesión','👤'],
 ['apariencia','Apariencia','Tema, colores y estilo visual','🎨'],
 ['preferencias','Preferencias','Perfil, reloj y módulos opcionales','⚙️'],
 ['avisos','Notificaciones y ayuda','Avisos, calendario y tutoriales','🔔'],
 ['sincronizacion','Sincronización','Conecta tus dispositivos por Wi-Fi','🔄'],
 ['datos','Datos y respaldos','Historial, exportación y restauración','💾']
];
const cards={
cuenta:`${accountPanel()}`,
apariencia:`<div class="card"><h2>Tema</h2><div class="seg">${th.map(t=>`<button data-act="theme" data-v="${t[0]}" aria-pressed="${s.theme===t[0]}">${t[1]}</button>`).join('')}</div></div><div class="card"><h2>Paleta de colores</h2><div class="pals">${PAL.map(p=>`<button class="pal" data-act="pal" data-v="${p.id}" aria-pressed="${(s.pal||'bosque')===p.id}"><span class="dots"><i style="background:${p.a}"></i>${p.c.map(c=>`<i style="background:${c}"></i>`).join('')}</span>${p.n}</button>`).join('')}</div><p class="mute" style="margin:0">Cambia el color de los botones, el fondo y las secciones.</p></div>`,
preferencias:`<div class="card"><h2>Perfil</h2><input id="s-name" data-act="name" placeholder="Tu nombre (aparece en el inicio)" maxlength="30" value="${esc(s.name)}" aria-label="Tu nombre"></div><div class="card"><h2>Personalizar inicio</h2><p class="mute">Acomoda las piezas de tus pantallas de inicio: muévelas, cámbiales el tamaño, quítalas o agrégalas.</p><button class="btn full" data-hm="cust">Personalizar inicio</button></div><div class="card"><h2>Reloj e inicio</h2><label class="row"><input type="checkbox" data-act="fun" ${s.fun?'checked':''}><span class="grow">Mostrar datos curiosos en el inicio</span></label><label class="row"><input type="checkbox" data-act="sec" ${s.sec?'checked':''}><span class="grow">Mostrar segundos en el reloj</span></label><label class="row"><input type="checkbox" data-act="h24" ${s.h24?'checked':''}><span class="grow">Reloj de 24 horas</span></label></div><div class="card"><h2>Módulos opcionales</h2><label class="row"><input type="checkbox" data-act="nut" ${s.nut?'checked':''}><span class="grow">Activar seguimiento de comidas y macros</span></label><p class="mute" style="margin:0 0 12px">Nutrición es opcional.</p><label class="row"><input type="checkbox" data-act="brain" ${s.brain?'checked':''}><span class="grow">Activar notas y datos importantes con búsqueda</span></label><p class="mute" style="margin:0 0 12px">Segundo cerebro es opcional.</p><label for="s-cur">Símbolo de moneda</label><input id="s-cur" data-act="cur" maxlength="3" value="${esc(s.cur)}" aria-label="Símbolo de moneda"></div><div class="card"><h2>Historial de actividad</h2><label class="row"><input type="checkbox" data-act="pastedit" ${s.pastedit!==false?'checked':''}><span class="grow">Editar días anteriores desde las tarjetas de semana</span></label><p class="mute" style="margin:0">Aplica a la tarjeta de semana de Finanzas y de Rutinas. Los días que aún no llegan no se pueden editar.</p></div>`,
avisos:`${ntfCard()}<div class="card"><h2>Tutoriales</h2><p class="mute" style="margin-top:0">Vuelve a ver la guía de cada sección. Se abre al momento.</p><div class="grid"><button class="btn alt" data-act="tutplay" data-v="hoy">Inicio</button><button class="btn alt" data-act="tutplay" data-v="entreno">Entrenamientos</button><button class="btn alt" data-act="tutplay" data-v="habitos">Rutinas</button></div><div class="grid" style="margin-top:8px"><button class="btn alt" data-act="tutplay" data-v="finanzas">Finanzas</button><button class="btn" data-act="tutreset">Activar todos de nuevo</button></div>${tnote?`<p class="mute" role="status" style="margin-bottom:0">${tnote}</p>`:''}</div>`,
sincronizacion:`${typeof syncPanel==='function'?syncPanel():'<div class="card">La sincronización no está disponible en esta versión.</div>'}`,
datos:`${historyPanel()}<div class="card"><h2>Respaldo y protección de datos</h2><p class="mute" style="margin-top:0">Tus datos se guardan en este navegador. Descarga una copia JSON y guárdala en un lugar seguro. Para recuperar datos, abre un archivo o pega el contenido aquí y toca Restaurar. Último respaldo: ${S.set.lastBackup?new Date(S.set.lastBackup).toLocaleDateString('es-EC',{day:'numeric',month:'long',year:'numeric'}):'nunca'}.</p>${storageIssue?`<p role="alert" style="color:var(--neg)">${esc(storageIssue)}</p>`:'<p class="mute" role="status">Almacenamiento local: disponible en este navegador.</p>'}${recoveryRaw?'<p class="mute">Se conservó el contenido que no pudo leerse. No se reemplazará automáticamente.</p><button class="btn alt full" data-act="recoverraw">Copiar contenido local al área de respaldo</button>':''}<textarea id="s-bk" rows="4" aria-label="Respaldo"></textarea><div class="grid"><button class="btn" data-act="bkdl">Descargar respaldo JSON</button><button class="btn alt" data-act="csv">Exportar movimientos CSV</button></div><div class="grid" style="margin-top:8px"><button class="btn alt" data-act="backup">Preparar texto</button><label class="btn alt" style="text-align:center;cursor:pointer">Abrir archivo<input id="s-bkf" type="file" accept=".json,application/json" hidden></label></div><button class="btn alt full" style="margin-top:8px" data-act="restore">Validar y restaurar respaldo</button>${m?`<p role="status" class="mute">${m}</p>`:''}</div><button class="btn full ${armed?'warn':'alt'}" data-act="wipe">${armed?'Toca otra vez para borrar todo':'Borrar todos los datos'}</button>`
};
if(!ajSection)return `<h1>Ajustes</h1><p class="sub">Todo organizado en un solo lugar</p><div class="aj-grid">${groups.map(g=>`<button class="aj-tile" data-aj-section="${g[0]}"><span class="aj-ico" aria-hidden="true">${g[3]}</span><span class="aj-copy"><b>${g[1]}</b><small>${g[2]}</small></span><span class="aj-arrow" aria-hidden="true">›</span></button>`).join('')}</div>`;
const selected=groups.find(g=>g[0]===ajSection);if(!selected){ajSection='';return viewAj()}
return `<div class="aj-head"><button class="btn alt" data-aj-back>‹ Ajustes</button><div><h1>${selected[1]}</h1><p class="sub">${selected[2]}</p></div></div>${cards[ajSection]}`;
}
const pad=x=>String(x).padStart(2,'0');
const lun=d=>{const k=(d.getTime()-Date.UTC(2000,0,6,18,14))/864e5/29.530588853;return k-Math.floor(k)};
const moonName=p=>p<.03||p>.97?'Luna nueva':p<.22?'Luna creciente':p<.28?'Cuarto creciente':p<.47?'Gibosa creciente':p<.53?'Luna llena':p<.72?'Gibosa menguante':p<.78?'Cuarto menguante':'Luna menguante';
function clockInner(n){const h24=S.set.h24!==false;let h=n.getHours();const ap=h24?'':(h<12?'a. m.':'p. m.');if(!h24)h=h%12||12;
return `<span id="ch">${h24?pad(h):h}</span><span class="col">:</span><span id="cm">${pad(n.getMinutes())}</span>${S.set.sec?`<span class="sec" id="cs">${pad(n.getSeconds())}</span>`:''}${ap?`<span class="ap" id="cp">${ap}</span>`:''}`}
function tick(n){const q=id=>document.getElementById(id);if(!q('clk'))return;const h24=S.set.h24!==false;let h=n.getHours();if(!h24)h=h%12||12;
q('ch').textContent=h24?pad(h):h;q('cm').textContent=pad(n.getMinutes());if(q('cs'))q('cs').textContent=pad(n.getSeconds());if(q('cp'))q('cp').textContent=n.getHours()<12?'a. m.':'p. m.'}
function orbHTML(n,h){
if(h>=6&&h<19){
const c=h<9?['#ffc46b','#ff9a3d']:h<16?['#ffe36e','#ffb703']:h<18?['#ffc46b','#ff9a3d']:['#ff9a70','#e4572e'];
const rays=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,x=Math.cos(a),y=Math.sin(a);return `<line x1="${(60+x*36).toFixed(1)}" y1="${(60+y*36).toFixed(1)}" x2="${(60+x*47).toFixed(1)}" y2="${(60+y*47).toFixed(1)}"/>`}).join('');
return `<svg class="orb" viewBox="0 0 120 120" style="--g:${c[0]}" aria-hidden="true"><defs><radialGradient id="sg" cx="40%" cy="38%"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></radialGradient></defs><g class="rays" stroke="${c[1]}" stroke-width="4" stroke-linecap="round">${rays}</g><circle cx="60" cy="60" r="25" fill="url(#sg)"/></svg>`}
const p=lun(n),k=Math.cos(2*Math.PI*p),R=34,rx=(Math.abs(k)*R).toFixed(2),w=p<.5;
const path=`M60 ${60-R}A${R} ${R} 0 0 ${w?1:0} 60 ${60+R}A${rx} ${R} 0 0 ${w?(k>0?0:1):(k>0?1:0)} 60 ${60-R}Z`;
const st=[[18,22,1.6,0],[98,30,1.3,1.2],[104,82,1.8,2.2],[14,88,1.2,.6],[86,10,1.1,1.8],[30,104,1.4,2.8]].map(s=>`<circle class="star" cx="${s[0]}" cy="${s[1]}" r="${s[2]}" style="animation-delay:${s[3]}s"/>`).join('');
return `<svg class="orb" viewBox="0 0 120 120" style="--g:#f4efdc55" aria-hidden="true"><defs><clipPath id="lit"><path d="${path}"/></clipPath></defs>${st}<circle cx="60" cy="60" r="${R}" fill="#26324a"/><path d="${path}" fill="#f4efdc"/><g clip-path="url(#lit)" fill="#d8d2bb" opacity=".6"><circle cx="50" cy="48" r="6"/><circle cx="68" cy="66" r="8"/><circle cx="46" cy="72" r="4"/><circle cx="72" cy="44" r="3.5"/></g></svg>`}
let calMo=0,calSel=null,cio=null;
const skyOf=h=>h<5?'#5b6cf0':h<6?'#ff9aa2':h<9?'#ffb347':h<16?'#ffd84a':h<18?'#ff9d42':h<19?'#ff6f59':'#5b6cf0';
const calSlot=()=>`<div class="calhint"><button class="chev" data-act="calgo" aria-label="Ver calendario" title="Calendario"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div><section id="cal" class="calp" style="--sky:${skyOf(new Date().getHours())}" aria-label="Calendario"></section>`;
function calOff(){if(cio){cio.disconnect();cio=null}}
function calInit(){calOff();calOpen=false;const el=document.getElementById('cal');if(!el||!('IntersectionObserver' in window))return;
cio=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){if(!el.firstChild)calDraw(el)}else{calOpen=false;el.textContent=''}}},{threshold:0});cio.observe(el)}
const dayInfo=k=>{const d=pd(k),du=S.habits.filter(x=>hDue(x,d)),mv=S.tx.filter(x=>!x.pend&&x.type!=='adj'&&x.date===k);
return{ent:tplsOn(d).length?!!S.fin[k]:null,ht:du.length,hd:du.filter(x=>hDone(x,k)).length,mv:mv.length,g:mv.filter(x=>x.type==='out').reduce((s,x)=>s+x.amt,0)}};
const pdots=k=>{const d=pd(k),t0=dk();return{ent:tplsOn(d).length>0&&!S.fin[k]&&(k>=t0||k>=(S.start||'')),hab:S.habits.some(x=>hDue(x,d)&&!hDone(x,k)),fin:S.tx.some(x=>x.pend&&x.date===k)}};
const cmode=()=>S.set.cm==='cum'?'cum':'pend';
const cfilt=()=>{const f=String(S.set.cf);return(f==='ent'||f==='fin'||S.habits.some(x=>String(x.id)===f))?f:'todo'};
const calFl=()=>[['todo','Todo'],['ent','Entreno']].concat(S.habits.map(h=>[String(h.id),h.name]),[['fin','Finanzas']]);
const cumCell=k=>{if(k>dk())return{c:'cu cuf'};const d=pd(k),f=cfilt();let n=0,s=0;
const ent=()=>{if(tplsOn(d).length&&k>=(S.start||'')){n++;if(S.fin[k])s++}};
const hab=h=>{if(h&&hDue(h,d)){n++;if(hDone(h,k))s++}};
if(f==='todo'){ent();S.habits.forEach(hab)}else if(f==='ent')ent();else if(f==='fin'){if(k>=(S.start||'')){n++;if(hasMov(k))s++}}else hab(S.habits.find(x=>String(x.id)===f));
if(!n)return{c:'cu cun'};const q=s/n;return{c:'cu cu'+(q===0?0:q<.5?1:q<1?2:3),n,s}};
const calCtl=()=>{const m=cmode(),f=cfilt();return `<div class="seg" style="margin-bottom:8px"><button data-act="cmode" data-v="pend" aria-pressed="${m==='pend'}">Pendientes</button><button data-act="cmode" data-v="cum" aria-pressed="${m==='cum'}">Cumplimiento</button></div>${m==='cum'?`<div class="cfs">${calFl().map(a=>`<button data-act="cfilt" data-v="${esc(a[0])}" aria-pressed="${f===a[0]}">${esc(a[1])}</button>`).join('')}</div>`:''}`};
const calLeg=base=>{if(cmode()!=='cum')return '<div class="lg" style="justify-content:center;gap:14px;flex-wrap:wrap;margin-top:10px"><span>Pendiente:</span><span><i style="background:#e4572e"></i> Entreno</span><span><i style="background:#4c6ef5"></i> Rutinas</span><span><i style="background:#2f9e72"></i> Finanzas</span></div>';
let s=0,n=0;const len=new Date(base.getFullYear(),base.getMonth()+1,0).getDate();for(let q=1;q<=len;q++){const u=cumCell(dk(new Date(base.getFullYear(),base.getMonth(),q)));if(u.n){n+=u.n;s+=u.s}}
const f=cfilt(),nm=(calFl().find(a=>a[0]===f)||['','Todo'])[1],sw=(b,t)=>`<span><i style="background:${b}"></i> ${t}</span>`;
return `<div class="lg" style="justify-content:center;gap:12px;flex-wrap:wrap;margin-top:10px">${sw('color-mix(in srgb,var(--ink) 8%,var(--card))','Nada')}${sw('color-mix(in srgb,var(--acc) 28%,var(--card))','Poco')}${sw('color-mix(in srgb,var(--acc) 58%,var(--card))','Casi')}${sw('var(--acc)','Todo')}<span><i style="background:transparent;border:1px dashed var(--mute)"></i> No tocaba</span></div><p class="mute" style="text-align:center;margin:8px 0 0">${esc(nm)}: ${s} de ${n} ${f==='todo'?'tareas cumplidas':'días cumplidos'} este mes${n?' ('+Math.round(s/n*100)+'%)':''}</p>`};
function pendItems(k){
const n=new Date(),t0=dk(n);k=k||t0;const d=pd(k),out=[],tp=tplsOn(d);
if(tp.length&&!S.fin[k]&&(k>=t0||k>=(S.start||''))){const p=k===t0?plan():null;out.push({g:'entreno',e:'🏋️',t:k===t0?(p?'Entrenar: '+p.t:'Elegir tu entrenamiento de hoy'):'Entrenar: '+(tp.length===1?tp[0].t:tp.length+' plantillas'),s:k<t0?'Sin cumplir':''})}
S.habits.filter(x=>hDue(x,d)&&!hDone(x,k)).sort((a,b)=>MOM.findIndex(m=>m[0]===a.w)-MOM.findIndex(m=>m[0]===b.w)).forEach(x=>{const m=MOM.find(q=>q[0]===x.w)||MOM[3];out.push({g:'habitos',e:'✅',t:x.name,s:x.w?m[1]:(k<t0?'Sin cumplir':'')})});
const lim=dk(new Date(Date.now()+2*864e5));
S.tx.filter(x=>x.pend&&(k===t0?x.date<=lim:x.date===k)).sort((a,b)=>a.date.localeCompare(b.date)).forEach(x=>{const dn=dd(pd(x.date),n),tr=x.type==='tr';out.push({g:'finanzas',e:'💳',t:(x.type==='in'?'Cobrar: ':tr?'Transferir: ':'Pagar: ')+(x.note||(tr?'':x.cat)||'pendiente'),s:(x.date<=t0?'Hoy o atrasado':'En '+dn+(dn===1?' día':' días'))+' · '+money(x.amt)})});
return out}
function pendCard(k){const t0=dk(),L=pendItems(k);
return `<div class="card"><h2>${!k||k===t0?'Pendientes de hoy':'Pendientes del día'}</h2>${L.length?L.slice(0,8).map(x=>`<button class="tr" data-go="${x.g}"><span class="ci" style="background:var(--line)">${x.e}</span><span class="grow"><b>${esc(x.t)}</b>${x.s?`<span class="mute">${esc(x.s)}</span>`:''}</span></button>`).join('')+(L.length>8?`<p class="mute" style="margin:6px 0 0">y ${L.length-8} más</p>`:''):`<p class="mute" style="margin:0">${!k||k===t0?'Todo al día. Buen trabajo.':'Nada pendiente este día.'}</p>`}</div>`}
let rwo=0,calOpen=false;
function weekSum(off){
const n=new Date(),t0=dk(n),mon=new Date(n);mon.setDate(n.getDate()-((n.getDay()+6)%7)+off*7);
let es=0,ed=0,hd=0,ht=0,g=0;
for(let i=0;i<7;i++){const q=new Date(mon);q.setDate(mon.getDate()+i);const k=dk(q);if(k>t0)break;const f=dayInfo(k);if(f.ent!==null&&k>=(S.start||'')){es++;if(f.ent)ed++}hd+=f.hd;ht+=f.ht;g+=f.g}
return{mon,es,ed,hd,ht,g}}
function wsumCard(){
const n=new Date(),w=weekSum(rwo),p=weekSum(rwo-1),pc=w.ht?Math.round(w.hd/w.ht*100):null,sun=n.getDay()===0&&rwo===0;
const sn=new Date(w.mon);sn.setDate(w.mon.getDate()+6);const fm=d=>d.toLocaleDateString('es-EC',{day:'numeric',month:'short'});
const dg=p.g>0?Math.round((w.g-p.g)/p.g*100):null,eP=w.es?w.ed/w.es:null,hP=w.ht?w.hd/w.ht:null;
let m='Aún no hay nada programado en esta semana.';
if(eP!==null||hP!==null)m=(eP===null||eP>=.8)&&(hP===null||hP>=.8)?'Gran semana. Sigue con ese ritmo.':'Tu punto a mejorar: '+((eP!==null&&(hP===null||eP<=hP))?'tus entrenamientos':'tus rutinas')+'.';
return `<div class="card"><h2 style="margin:0">Resumen de la semana</h2><div class="wnav"><button class="x" data-act="rwk" data-v="-1" aria-label="Semana anterior">‹</button><span class="mute">${rwo===0?(sun?'Así cerró tu semana':'Esta semana, hasta hoy'):fm(w.mon)+' al '+fm(sn)}</span><button class="x" data-act="rwk" data-v="1" aria-label="Semana siguiente">›</button></div><div class="rsum"><div><b>${w.es?w.ed+'/'+w.es:'—'}</b><span>Entrenos</span></div><div><b>${pc===null?'—':pc+'%'}</b><span>Rutinas</span></div><div><b>${money(w.g)}</b><span>Gasto total${dg===null?'':' · '+(dg>0?'▲':'▼')+Math.abs(dg)+'%'}</span></div></div><p class="mute" style="text-align:center;margin:12px 0 0">${m}</p></div>`}
function calDraw(el){
if(!el)return;
const n=new Date(),t0=dk(n),base=new Date(n.getFullYear(),n.getMonth()+calMo,1),sel=calSel||t0,sd2=pd(sel);
const first=(base.getDay()+6)%7,len=new Date(base.getFullYear(),base.getMonth()+1,0).getDate();
let cells='';for(let i=0;i<first;i++)cells+='<span></span>';
for(let q=1;q<=len;q++){const k=dk(new Date(base.getFullYear(),base.getMonth(),q)),p=pdots(k),u=cmode()==='cum'?cumCell(k):null;cells+=`<button class="cd ${u?u.c:''} ${k===t0?'now':''} ${calOpen&&k===sel?'sel':''}" data-act="calsel" data-k="${k}" aria-label="${q}${u&&u.n?': '+u.s+' de '+u.n:''}"><span>${q}</span>${u?'':`<span class="ds">${p.ent?'<i style="background:#e4572e"></i>':''}${p.hab?'<i style="background:#4c6ef5"></i>':''}${p.fin?'<i style="background:#2f9e72"></i>':''}</span>`}</button>`}
const mn=base.toLocaleDateString('es-EC',{month:'long'}).toUpperCase(),yr=base.getFullYear(),dw=['L','M','M','J','V','S','D'].map(x=>`<span>${x}</span>`).join('');
const nv=(v,l)=>`<button class="x" data-act="calnav" data-v="${v}" aria-label="${l}">${v<0?'‹':'›'}</button>`;
if(!calOpen){el.innerHTML=`<div class="calw"><button class="cbig" data-act="calbig" aria-label="Abrir la pantalla del calendario"><b>${pad(sd2.getDate())}</b><span>${sd2.toLocaleDateString('es-EC',{weekday:'long'}).toUpperCase()}</span></button><div class="cgrid"><div class="chd">${nv(-1,'Mes anterior')}<div><div class="cmn">${mn}</div><div class="cyr">${yr}</div></div>${nv(1,'Mes siguiente')}</div><div class="cdw">${dw}</div><div class="cds">${cells}</div></div></div>`;return}
}
let cvMo=0,cvSel=null;
const movRow=x=>{const tr=x.type==='tr',ad=x.type==='adj',c=tr?{e:'↔️',c:'#868e96'}:ad?{e:'⚖️',c:'#868e96'}:catOf(x),tt=ad?(x.note||'Corrección de saldo'):tr?(x.note||an(x.acc)+' → '+an(x.to)):(x.note||x.cat),sg=x.type==='in'?'+':x.type==='out'?'-':ad?(x.amt>0?'+':'-'):'';
return `<div class="row"><span class="ci" style="background:${c.c}2e">${c.e}</span><span class="grow"><b>${esc(tt)}</b><span class="mute">${esc(tr?'Transferencia':ad?'Corrección':x.cat)}${S.accs.length>1?' · '+esc(an(x.acc)):''}</span></span><b class="${x.type==='in'||(ad&&x.amt>0)?'pos':x.type==='out'||(ad&&x.amt<0)?'neg':''}">${sg}${money(Math.abs(x.amt))}</b></div>`};
function viewCal(){
const n=new Date(),t0=dk(n),base=new Date(n.getFullYear(),n.getMonth()+cvMo,1),sel=cvSel||t0,sd2=pd(sel);
const first=(base.getDay()+6)%7,len=new Date(base.getFullYear(),base.getMonth()+1,0).getDate();
let cells='';for(let i=0;i<first;i++)cells+='<span></span>';
for(let q=1;q<=len;q++){const k=dk(new Date(base.getFullYear(),base.getMonth(),q)),p=pdots(k),u=cmode()==='cum'?cumCell(k):null;cells+=`<button class="cd ${u?u.c:''} ${k===t0?'now':''} ${k===sel?'sel':''}" data-act="cvsel" data-k="${k}" aria-label="${q}${u&&u.n?': '+u.s+' de '+u.n:''}"><span>${q}</span>${u?'':`<span class="ds">${p.ent?'<i style="background:#e4572e"></i>':''}${p.hab?'<i style="background:#4c6ef5"></i>':''}${p.fin?'<i style="background:#2f9e72"></i>':''}</span>`}</button>`}
const mes=base.toLocaleDateString('es-EC',{month:'long'}).toUpperCase(),dw=['L','M','M','J','V','S','D'].map(x=>`<span>${x}</span>`).join('');
const nv=(v,l)=>`<button class="x" data-act="cvnav" data-v="${v}" aria-label="${l}">${v<0?'‹':'›'}</button>`;
const f=dayInfo(sel),ent=f.ent===null?'Sin entreno programado':sel>t0?'Entreno programado':f.ent?'Entreno cumplido':sel===t0?'Entreno pendiente':'Entreno sin cumplir';
const mv=S.tx.filter(x=>!x.pend&&x.date===sel),ing=mv.filter(x=>x.type==='in').reduce((s,x)=>s+x.amt,0),gas=mv.filter(x=>x.type==='out').reduce((s,x)=>s+x.amt,0);
return `<div class="mnav"><button class="btn alt" data-go="hoy">‹ Inicio</button></div><h1>Calendario</h1>
<div class="card">${calCtl()}<div class="calx"><div class="chd">${nv(-1,'Mes anterior')}<div><div class="cmn">${mes}</div><div class="cyr">${base.getFullYear()}</div></div>${nv(1,'Mes siguiente')}</div><div class="cdw">${dw}</div><div class="cds">${cells}</div></div>
${calLeg(base)}</div>
<p class="mute csm">${sd2.toLocaleDateString('es-EC',{weekday:'long',day:'numeric',month:'long'})}: ${ent} · Rutinas ${f.ht?f.hd+'/'+f.ht:'—'}</p>`+moodLine(sel)+pendCard(sel)+`<div class="card"><h2>Finanzas del día</h2><div class="sum2"><div><span class="mute">Ingresos</span><b class="pos">${money(ing)}</b></div><div><span class="mute">Gastos</span><b class="neg">${money(gas)}</b></div></div>${mv.length?mv.map(movRow).join(''):'<p class="mute">Sin movimientos este día.</p>'}</div>`+wsumCard()}
function viewInicio(){
const n=new Date(),h=n.getHours(),f=FR[h][(PICK+h)%(S.set.fun?3:2)],hl=hTodayList(),hd=hl.filter(x=>hDone(x,today())).length,ht=hl.length,p=plan();
const date=n.toLocaleDateString('es-EC',{weekday:'long',day:'numeric',month:'long'}),night=h<6||h>=19,ph=lun(n);
const lab=night?`${moonName(ph)} · ${Math.round((1-Math.cos(2*Math.PI*ph))/2*100)} %`:'';
const hoy=p?'Hoy: '+esc(p.t):tplsOn(n).length?'Hoy hay varias plantillas':'Hoy descansas';
const X={reloj:`<div class="clock" id="clk">${clockInner(n)}</div>`,orbe:`<div class="orbwrap">${orbHTML(n,h)}${lab?`<span class="mute lab">${lab}</span>`:''}</div>`,
saludo:`<h1>${f[0]}</h1><p class="ln">${f[1]}</p><p class="dt">${S.set.name?esc(S.set.name)+' · ':''}${date}</p>`,
rutinas:`<div class="pill"${pbEd&&!pbPrev?' style="border:0;background:none;margin:0;padding:0"':''}><span>${hd} de ${ht} rutinas</span><span class="pb"><b style="width:${ht?hd/ht*100:0}%"></b></span><span>${hoy}</span></div>`};
const wh=(ic,tt)=>`<div class="wh"><i>${ico(ic)}</i><span>${tt}</span></div>`,rg=(p,tx)=>`<div class="ring" style="--p:${Math.round(p)}"><b>${tx}</b></div>`;
const px=(()=>{const c=[];for(let i=0;i<=14;i++){const d=new Date(n);d.setDate(n.getDate()+i);const l=tplsOn(d);if(l.length&&!(i===0&&S.fin[dk(d)]))c.push([i,ico('entreno','sm')+' '+l.map(x=>esc(x.t)).join(' / '),'entreno'])}S.tx.filter(x=>x.pend&&x.date>=today()).forEach(x=>c.push([dd(pd(x.date),n),ico('gasto','sm')+' '+esc(x.note||x.cat)+' · '+money(x.amt),'finanzas']));c.sort((a,b)=>a[0]-b[0]);const e=c[0];pbPx=e?e[2]:'';return e})();
const rsOf=v=>{const st=(f)=>{const d=new Date();let c=0;for(let i=0;i<400;i++,d.setDate(d.getDate()-1)){const r=f(d);if(r===1){c++;continue}if(r===0||i===0)continue;break}return c};
if(v==='ent')return [racha(),'Entrenamiento'];
if(v==='todas')return [st(d=>{const l=S.habits.filter(h=>hDue(h,d));return !l.length?0:l.every(h=>hDone(h,dk(d)))?1:-1}),'Todas las rutinas'];
if(v==='fin')return [st(d=>hasMov(dk(d))?1:-1),'Registro de gastos'];
if(v==='hab'){const h=S.habits.find(x=>String(x.id)===String(S.rachaSel))||S.habits[0];return h?[hStreak(h),h.name||'Hábito']:null}
const b=S.habits.map(x=>[hStreak(x),x]).sort((a,c)=>c[0]-a[0])[0];return b?[b[0],b[1].name||'Hábito']:null};
const sm=(()=>{const m=monthTx();return [m.filter(x=>x.type==='in').reduce((s,x)=>s+x.amt,0),m.filter(x=>x.type==='out').reduce((s,x)=>s+x.amt,0)]})();
const hcb=x=>`<input type="checkbox" data-act="hab" data-id="${x.id}" ${hDone(x,today())?'checked':''} ${(x.a||x.k==='q')?'disabled':''}>`;
X.habs=v=>{const dn=hl.filter(x=>hDone(x,today())).length,tot=hl.length;
if(!tot)return wh('habs','Hábitos de hoy')+'<span class="mute">Hoy no tienes hábitos</span>';
if(v==='chips')return wh('habs','Hábitos de hoy · '+dn+'/'+tot)+`<div class="wrap">${hl.map(x=>`<label class="chipw ${hDone(x,today())?'on':''}">${hcb(x)}${esc(x.name||'Hábito')}</label>`).join('')}</div>`;
if(v==='anillo')return `<div class="rowc">${rg(dn/tot*100,dn+'/'+tot)}<div class="wl">${wh('habs','Hábitos de hoy')}<span class="mute">${tot-dn?'Faltan '+(tot-dn):'¡Todo listo!'}</span></div></div>`;
return wh('habs','Hábitos de hoy')+`<div class="wl">${hl.map(x=>`<label>${hcb(x)} ${esc(x.name||'Hábito')}</label>`).join('')}</div>`};
X.gasto=v=>{const cs=S.cats.filter(c=>c.t==='out');
if(v==='chips')return wh('gasto','Gasto rápido')+`<input id="gq-a" inputmode="decimal" placeholder="Monto" aria-label="Monto del gasto"><div class="wrap">${cs.slice(0,6).map(c=>`<button class="chipw wbtn" data-hm="gasto" data-cat="${c.id}">${c.e} ${esc(c.n)}</button>`).join('')}</div>`;
return wh('gasto','Gasto rápido')+`<input id="gq-a" inputmode="decimal" placeholder="Monto" aria-label="Monto del gasto"><select id="gq-c" aria-label="Categoría">${cs.map(c=>`<option value="${c.id}">${c.e} ${esc(c.n)}</option>`).join('')}</select><button class="pbtn wbtn" data-hm="gasto">Anotar gasto</button>`};
X.prox=v=>{if(!px)return wh('prox','Próximo evento')+'<span class="mute">Nada próximo en 14 días</span>';const w=px[0]===0?'Hoy':px[0]===1?'Mañana':'En '+px[0]+' días';
return v==='tarjeta'?wh('prox','Próximo evento')+`<b class="big2">${px[1]}</b><span class="mute">${w}</span>`:wh('prox',w)+`<b>${px[1]}</b>`};
X.nota=v=>(v==='simple'?'':wh('nota','Nota'))+`<textarea id="pb-nota" placeholder="Escribe una nota…" aria-label="Nota rápida" ${pbEd?'disabled':''}>${esc(S.nota||'')}</textarea>`;
X.racha=v=>{const r=rsOf(v);if(!r)return wh('racha','Racha')+'<span class="mute">Aún no hay datos</span>';
return wh({ent:'entreno',todas:'habs',fin:'gasto'}[v]||'racha',esc(r[1]))+`<div class="big">${r[0]}<span class="mute" style="font-size:.4em;font-weight:600"> ${r[0]===1?'día':'días'}</span></div>`};
X.entreno=v=>{const pl=plan(),w=S.wk[today()]||{};if(!pl)return wh('entreno','Entreno de hoy')+`<span class="mute">${tplsOn(n).length?'Elige tu entreno de hoy en Entreno':'Hoy descansas'}</span>`;
const dn=pl.ex.filter((e,i)=>w[i]).length,tot=pl.ex.length;
if(v==='progreso')return `<div class="rowc">${rg(tot?dn/tot*100:0,dn+'/'+tot)}<div class="wl">${wh('entreno','Entreno de hoy')}<b>${esc(pl.t)}</b></div></div>`;
return wh('entreno',esc(pl.t))+`<div class="wl">${pl.ex.map((e,i)=>`<label><input type="checkbox" data-act="ex" data-i="${i}" ${w[i]?'checked':''}> ${esc(e.n)}</label>`).join('')}</div>`};
X.saldo=v=>{const i=sm[0],o=sm[1];return wh('saldo','Saldo del mes')+`<div class="big">${money(i-o)}</div>`+(v==='barras'?`<div class="wl"><div class="wbar"><b style="width:${i?Math.min(100,o/i*100):(o?100:0)}%"></b></div><span class="mute">Gastaste ${money(o)} de ${money(i)}</span></div>`:`<span class="mute">Ingresos ${money(i)} · Gastos ${money(o)}</span>`)};
X.meta=v=>{const gs=S.goals||[];if(!gs.length)return wh('meta','Meta de ahorro')+'<span class="mute">Aún no tienes metas de ahorro</span>';const pc=g=>Math.min(100,g.target?g.saved/g.target*100:0);
if(v==='anillo'){const g=gs[0];return `<div class="rowc">${rg(pc(g),Math.round(pc(g))+'%')}<div class="wl">${wh('meta','Meta de ahorro')}<b>${esc(g.name)}</b><span class="mute">${money(g.saved)} / ${money(g.target)}</span></div></div>`}
return wh('meta','Meta de ahorro')+`<div class="wl">${gs.slice(0,3).map(g=>`<div><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(g.name)}</b><span class="mute">${money(g.saved)} / ${money(g.target)}</span></div><div class="wbar"><b style="width:${pc(g)}%"></b></div></div>`).join('')}</div>`};
X.dia=v=>{const L=pendItems(),N=L.length,nm=S.set.name?', '+esc(S.set.name):'';
const FA=finAlerts(today().slice(0,7))[0],BD=brainSoon(),ban=FA&&FA.l!=='info'?`${FA.e} ${FA.t}. ${FA.s}.`:BD?`🗂️ ${esc(BD.t)} ${BD.n<0?'venció hace '+(-BD.n)+' días':BD.n===0?'vence hoy':'vence en '+BD.n+(BD.n===1?' día':' días')}.`:N?`Hoy tienes ${N} pendiente${N===1?'':'s'}. Empieza por ${esc(L[0].t)}.`:'Todo al día. Disfruta tu tiempo libre.';
return `<div class="wh"><i>✦</i><span>Resumen del día${nm}</span></div><p class="dban">${ban}</p><div class="dl">${L.slice(0,3).map(x=>`<button class="dit" data-go="${x.g}"><span>${x.e}</span><b>${esc(x.t)}</b>${x.s?`<em>${esc(x.s)}</em>`:''}</button>`).join('')}</div>`};
X.calendario=`<section id="cal" class="calp" aria-label="Calendario"></section>`;
const used=HM().p.flat().map(q=>q.k),libres=Object.keys(PBCAT).filter(k=>!used.includes(k));
const board=(P,ed)=>`<div class="pegb ${ed?'ed':''}"${ed?' id="pegb"':''} style="--pc:${pbC()};--pr:${pbR()};--pw:${pbDesk()?'1400px':'640px'}">${P.map(q=>`<div class="pc k-${q.k}${PBVAR[q.k]?' wg v-'+(q.v||PBVAR[q.k][0][0]):''}" data-k="${q.k}" style="grid-column:${q.c+1}/span ${q.w};grid-row:${q.r+1}/span ${q.h};--fs:${q.s||1};--wc:${PBCLR[q.k]||'var(--acc)'}"${!ed&&(q.k==='prox'?pbPx:PBGO[q.k])?` data-to="${q.k==='prox'?pbPx:PBGO[q.k]}"`:''}>${typeof X[q.k]==='function'?X[q.k](q.v||PBVAR[q.k][0][0]):X[q.k]}${ed&&q.k!=='calendario'?`<span class="pct">${PBVAR[q.k]?`<button data-hm="var" data-k="${q.k}" aria-label="Cambiar variación">⟳</button>`:''}<button data-hm="fs" data-d="-1" data-k="${q.k}" aria-label="Texto más pequeño">A−</button><button data-hm="fs" data-d="1" data-k="${q.k}" aria-label="Texto más grande">A+</button></span>`:''}${ed?`<button class="pcx" data-hm="rm" data-k="${q.k}" aria-label="Quitar ${PBCAT[q.k][0]}">×</button><i class="rz" data-rz="1" aria-hidden="true"></i>`:''}</div>`).join('')}${!P.length&&!ed?'<p class="hmempty">Pantalla vacía. Puedes llenarla en Ajustes › Personalizar.</p>':''}</div>`;
if(!pbEd)return `<section class="scr" id="in1" style="--sky:${skyOf(h)}">${board(HM().p[0],false)}<button class="chev" data-hm="down" aria-label="Ir a Inicio 2" title="Inicio 2"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></section><section class="scr" id="in2" style="--sky:${skyOf(h)}">${board(HM().p[1],false)}</section>`;
if(pbPrev)return `<section class="scr" style="--sky:${skyOf(h)}">${board(HM().p[HM().pg],false)}</section><div class="pvbar">${[0,1].map(i=>`<button class="btn alt" data-hm="pg" data-i="${i}" aria-pressed="${HM().pg===i}">Inicio ${i+1}</button>`).join('')}<button class="btn" data-hm="prev">Volver a editar</button></div>`;
return `<section class="hmw" style="--sky:${skyOf(h)}"><div class="hmh"><div class="hmt">${[0,1].map(i=>`<button data-hm="pg" data-i="${i}" aria-pressed="${HM().pg===i}">Inicio ${i+1}</button>`).join('')}</div><div style="display:flex;gap:8px"><button class="btn alt" data-hm="prev">Vista previa</button><button class="btn" data-hm="ed">Listo</button></div></div>${board(HM().p[HM().pg],true)}<div class="card" style="margin-top:12px"><div class="mute">Arrastra las piezas para moverlas y la esquina para cambiar su tamaño.</div>${pbPick?`<div style="margin-top:8px"><b>¿Qué variación de «${PBCAT[pbPick][0]}» quieres?</b><div class="chips" style="margin-top:8px">${PBVAR[pbPick].map(x=>`<button class="btn alt" data-hm="addv" data-k="${pbPick}" data-v="${x[0]}">${x[1]}</button>`).join('')}<button class="btn" data-hm="pickx">Cancelar</button></div></div>`:libres.length?`<div class="chips" style="margin-top:8px">${libres.map(k=>`<button class="btn alt" data-hm="add" data-k="${k}">+ ${PBCAT[k][0]}</button>`).join('')}</div>`:''}${HM().p[HM().pg].some(q=>q.k==='racha'&&q.v==='hab')?`<div style="margin-top:10px"><label class="mute">Hábito de la racha<select data-pbsel="racha" style="margin-top:4px">${S.habits.map(x=>`<option value="${x.id}" ${String(S.rachaSel)===String(x.id)?'selected':''}>${esc(x.name||'Hábito')}</option>`).join('')}</select></label></div>`:''}<div style="margin-top:10px"><button class="btn alt" data-hm="reset">${pbArm?'¿Restablecer Inicio 1 e Inicio 2? Toca otra vez':'Restablecer todo'}</button></div>${pbMsg?`<p class="neg" role="alert">${pbMsg}</p>`:''}</div></section>`}

const kq=e=>`${e.s} × ${String(e.q).replace('.',',')} ${e.k==='t'?'min':'reps'}`;
const setsDone=(w,i,s)=>w[i]===true?s:(w[i]||0);
const resetToday=()=>{if(mg&&tplsOn(new Date()).some(t=>t.id===mg.id)){clrToday()}};

function exEdit(el){const a=el.dataset.act,T=TT(),e=T.ex[+el.dataset.i],v=el.value;
if(a==='dayt')T.t=v.trim().slice(0,30)||'Entrenamiento';
else if(a==='exn')e.n=v.trim().slice(0,40)||'Ejercicio';
else if(a==='exk'){e.k=v==='t'?'t':'r';save();render();return}
else if(a==='exq')e.q=Math.max(.5,parseFloat(v)||1);
else if(a==='exs'){e.s=Math.min(10,Math.max(1,parseInt(v)||1));resetToday()}
save()}
function todayHTML(){
const l=tplsOn(new Date());
if(l.length>1&&!plan())return `<div class="card"><h2>¿Qué entrenas hoy?</h2><p class="mute">Tienes varias plantillas para hoy. Elige una.</p>`+l.map(t=>`<button class="btn alt full" style="margin-top:8px" data-act="pick" data-id="${t.id}">${esc(t.t)} · ${t.ex.length} ejercicios</button>`).join('')+`</div>`;
const p=plan(),w=S.wk[today()]||{};
if(!p)return `<div class="card"><h2>Hoy es día de descanso</h2><p class="mute">Camina, estira y duerme bien. Mañana sigues.</p></div>`;
return `<div class="card"><h2>${esc(p.t)}${l.length>1?' <button class="ib" data-act="unpick" aria-label="Cambiar plantilla" title="Cambiar plantilla" style="width:32px;height:32px;vertical-align:middle;margin-left:6px">'+IC.swap+'</button>':''}</h2>`+p.ex.map((e,i)=>{const d=setsDone(w,i,e.s);return `<div class="ex ${d>=e.s?'done':''}"><div class="t">${esc(e.n)}</div><div class="mute">${kq(e)}</div><div class="chips"><span class="mute" style="align-self:center">Series</span>${Array.from({length:e.s},(_,j)=>`<button class="chip ${j<d?'on':''}" data-act="set" data-i="${i}" data-n="${j+1}" aria-label="Serie ${j+1}">${j+1}</button>`).join('')}</div></div>`}).join('')+`</div>`}
let wo=0,sd=null,mg=null,tdArm=null,af={type:'week',days:[]};
function dayHTML(){if(!sd||sd===today())return '';const d=pd(sd),l=tplsOn(d);return `<div class="card"><h2 style="text-transform:capitalize">${d.toLocaleDateString('es-EC',{weekday:'long',day:'numeric',month:'long'})}</h2>`+(l.length?l.map(t=>`<div class="ex"><div class="t">${esc(t.t)}</div><div class="mute">${t.ex.map(e=>esc(e.n)).join(', ')||'Sin ejercicios'}</div></div>`).join(''):`<p class="mute">Sin entrenamiento: día de descanso.</p>`)+`</div>`}
const IC={back:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
edit:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
trash:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/></svg>',
cal:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
chart:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>',
up:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
down:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
swap:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>'};
const ib=(act,ic,label,attrs,cls)=>`<button class="ib ${cls||''}" data-act="${act}" ${attrs||''} aria-label="${label}" title="${label}">${IC[ic]}</button>`;
const BAR=()=>`<div class="mgbar">${ib(mg.v==='edit'?'tback':'mgclose','back',mg.v==='edit'?'Volver a plantillas':'Volver a entrenamientos')}</div>`;
const TT=()=>S.tpls.find(t=>t.id===(mg&&mg.id));
const RS=r=>r.type==='week'?'Cada '+r.days.slice().sort((a,b)=>(a||7)-(b||7)).map(d=>DAYA[d]).join(', '):r.type==='every'?`Cada ${r.n} ${r.u==='w'?(r.n===1?'semana':'semanas'):(r.n===1?'día':'días')}, desde ${r.start}`:r.type==='month'?`El día ${r.dom} de cada mes`:`El ${r.date}`;
function viewMg(){
const T=TT();
if(mg.v==='edit'&&!T)mg={v:'list'};
if(mg.v==='list')return `${BAR()}<h1>Plantillas</h1><p class="sub">Crea entrenamientos y asígnalos a tus días</p><div class="card">${S.tpls.length?S.tpls.map(t=>{const a=S.asg.filter(x=>x.tid===t.id);return `<div class="row"><div class="grow"><b>${esc(t.t)}</b><div class="mute">${t.ex.length} ejercicios${t.rt?' · 🔔 '+t.rt:''} · ${a.length?a.map(x=>RS(x.r)).join('; '):'Sin asignar'}</div></div>${ib('tedit','edit','Editar plantilla','data-id="'+t.id+'"')}${ib('tdel','trash',tdArm===t.id?'Toca otra vez para eliminar':'Eliminar plantilla','data-id="'+t.id+'"',tdArm===t.id?'armed':'del')}</div>`}).join(''):'<p class="mute">Aún no tienes plantillas.</p>'}</div>${tdArm?'<p class="mute neg">Toca otra vez la papelera roja para eliminar la plantilla.</p>':''}<button class="btn full" data-act="tnew">Nueva plantilla</button><p></p>${ib('mgclose','back','Volver')}`;
const A=S.asg.filter(x=>x.tid===T.id),f=af;
const fld=f.type==='week'?`<div class="chips">${[1,2,3,4,5,6,0].map(d=>`<button class="chip ${f.days.includes(d)?'on':''}" data-act="afday" data-d="${d}" aria-label="${DAYS[d]}">${DAYA[d].slice(0,2)}</button>`).join('')}</div>`
:f.type==='every'?`<div class="grid3"><label><span>Cada</span><input id="af-n" type="number" min="1" value="15"></label><label><span>Unidad</span><select id="af-u"><option value="d">días</option><option value="w">semanas</option></select></label><label><span>Desde</span><input id="af-s" type="date" value="${today()}"></label></div>`
:f.type==='month'?`<label><span class="mute">Día del mes</span><input id="af-m" type="number" min="1" max="31" value="1"></label>`
:`<input id="af-d" type="date" value="${today()}" aria-label="Fecha">`;
return `${BAR()}<h1>Plantilla</h1><p class="sub">Ejercicios y cuándo se repite</p>
<div class="card"><input data-act="dayt" value="${esc(T.t)}" aria-label="Nombre de la plantilla" maxlength="30"><p class="mute" style="margin:10px 0 4px">Avisar a las (opcional)</p><input type="time" data-act="trt" value="${T.rt||''}" aria-label="Hora del aviso">
${T.ex.length?T.ex.map((e,i)=>`<div class="edex"><div class="top"><input data-act="exn" data-i="${i}" value="${esc(e.n)}" aria-label="Ejercicio" maxlength="40">${ib('exdel','trash','Quitar ejercicio','data-i="'+i+'"','del')}</div><div class="grid3"><label><span>Tipo</span><select data-act="exk" data-i="${i}"><option value="r" ${e.k==='r'?'selected':''}>Repeticiones</option><option value="t" ${e.k==='t'?'selected':''}>Tiempo</option></select></label><label><span>${e.k==='t'?'Minutos':'Repeticiones'}</span><input type="number" data-act="exq" data-i="${i}" value="${e.q}" min="0.5" step="0.5"></label><label><span>Series</span><input type="number" data-act="exs" data-i="${i}" value="${e.s}" min="1" max="10" step="1"></label></div></div>`).join(''):'<p class="mute">Sin ejercicios todavía.</p>'}
<div class="edex"><select id="lib" aria-label="Ejercicios predefinidos">${LIB.map((g,a)=>`<optgroup label="${g[0]}">${g[1].map((e,b)=>`<option value="${a}.${b}">${e[0]}</option>`).join('')}</optgroup>`).join('')}</select><div class="grid" style="margin-top:8px"><button class="btn" data-act="addlib">Agregar</button><button class="btn alt" data-act="addnew">Ejercicio propio</button></div></div></div>
<div class="card"><h2>Cuándo se repite</h2>${A.length?A.map(x=>`<div class="row"><span class="grow">${RS(x.r)}</span>${ib('adel','trash','Quitar asignación','data-id="'+x.id+'"','del')}</div>`).join(''):'<p class="mute">Aún no está asignada a ningún día.</p>'}
<div class="edex"><select data-act="aftype" aria-label="Tipo de repetición">${[['week','Días de la semana'],['every','Cada cierto tiempo'],['month','Cada mes'],['date','Una fecha']].map(o=>`<option value="${o[0]}" ${f.type===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select><div style="margin-top:8px">${fld}</div>${f.msg?`<p class="mute neg" style="margin:8px 0 0">${f.msg}</p>`:''}<button class="btn full" style="margin-top:8px" data-act="afadd">Asignar</button></div></div>
${ib('tback','back','Volver')}`}
function weekHTML(){
const n=new Date(),r=racha(),t0=dk(n);
if(!S.start){S.start=t0;save()}
const mon=new Date(n);mon.setDate(n.getDate()-((n.getDay()+6)%7)+wo*7);
const sun=new Date(mon);sun.setDate(mon.getDate()+6);
const fm=d=>d.toLocaleDateString('es-EC',{day:'numeric',month:'short'});
const cells=[1,2,3,4,5,6,0].map((d,i)=>{const dt=new Date(mon);dt.setDate(mon.getDate()+i);const k=dk(dt),has=tplsOn(dt).length;
const st=S.fin[k]?'ok':(has&&k<t0&&k>=S.start)?'miss':'';
return `<button class="dc ${st} ${k===t0?'now':''} ${k===sd?'sel':''}" data-act="selday" data-k="${k}" aria-label="${DAYS[d]} ${dt.getDate()}${st==='ok'?', cumplido':st==='miss'?', no cumplido':''}"><span>${DAYA[d]}</span><b>${dt.getDate()}</b></button>`}).join('');
return `<div class="card wk"><div class="wkh"><b>Semana ${isoWeek(mon)}</b><span>${r} ${r===1?'día':'días'} de racha</span></div>
<div class="wnav"><button class="x" data-act="wk" data-v="-1" aria-label="Semana anterior">‹</button><span class="mute">${wo===0?'Esta semana':fm(mon)+' al '+fm(sun)}</span><button class="x" data-act="wk" data-v="1" aria-label="Semana siguiente">›</button></div>
<div class="dstrip">${cells}</div>
<div class="lg"><i></i>Cumplido<i class="miss"></i>No cumplido</div></div>`}
const AX=['Fuerza','Empuje','Resistencia','Piernas','Constancia','Core','Potencia','Tirón'];
const TGT={0:600,1:1000,2:800,3:1800,5:900,6:250,7:900};
let stW=28;
const clrToday=()=>{delete S.wk[today()];delete S.fin[today()];if(S.hist)delete S.hist[today()]};
const kw=(n,a)=>a.some(w=>n.includes(w));
function exCats(e){const n=e.n.toLowerCase(),t=e.k==='t',r=t?0:e.q,u=t?e.q*8:e.q,c=[];
if(kw(n,['flexion','fondo','press','pike','tríceps','triceps','elevaciones laterales','hombro']))c.push([1,u]);
if(kw(n,['dominada','remo','jal','curl','face pull','superman','colgarse','bíceps','biceps']))c.push([7,u]);
if(kw(n,['sentadilla','zancada','puente','talones','peso muerto','caminata lateral','goblet'])||(kw(n,['pierna'])&&!kw(n,['elevación de piernas','elevacion de piernas'])))c.push([3,u]);
if(kw(n,['abdominal','elevación de piernas','elevacion de piernas','plancha','hollow','escalador','crunch']))c.push([5,u]);
if(t||r>=20||kw(n,['trote','caminata r','bicicleta','cuerda','saltos']))c.push([2,u]);
if(kw(n,['burpee','salto','escalador','cuerda']))c.push([6,u]);
if(!t&&r<=8)c.push([0,u]);
return c}
function statCalc(days){
const n=new Date(),cur=Array(8).fill(0),prv=Array(8).fill(0);
for(const k in (S.hist||{})){const ago=dd(n,pd(k));if(ago<0||ago>=2*days)continue;const T=ago<days?cur:prv;for(const e of S.hist[k])for(const c of exCats(e))T[c[0]]+=c[1]*e.s}
const cons=(from,to)=>{let p=0,d=0;for(let i=from;i<to;i++){const x=new Date(n);x.setDate(n.getDate()-i);const k=dk(x);if(k<(S.start||''))continue;if(i===0&&!S.fin[k])continue;if(tplsOn(x).length){p++;if(S.fin[k])d++}}return p?d/p*100:0};
const sc=T=>T.map((v,i)=>i===4?0:Math.min(100,Math.round(v/(TGT[i]*days/28)*100)));
const a=sc(cur),b=sc(prv);a[4]=Math.round(cons(0,days));b[4]=Math.round(cons(days,2*days));
return{a,b,hp:b.some(v=>v>0)}}
function statsHTML(){
const days=stW,r=statCalc(days),cx=170,cy=150,R=88;
const pt=(i,v)=>{const a=(-90+i*45)*Math.PI/180;return[cx+Math.cos(a)*R*v/100,cy+Math.sin(a)*R*v/100]};
const poly=arr=>arr.map((v,i)=>pt(i,v).map(x=>x.toFixed(1)).join(',')).join(' ');
const rings=[25,50,75,100].map(l=>`<polygon points="${poly(Array(8).fill(l))}" fill="none" stroke="var(--line)" stroke-width="1"/>`).join('');
const axes=AX.map((_,i)=>{const p=pt(i,100);return `<line x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="var(--line)"/>`}).join('');
const labs=AX.map((nm,i)=>{const a=(-90+i*45)*Math.PI/180,x=cx+Math.cos(a)*(R+14),y=cy+Math.sin(a)*(R+14),c=Math.cos(a),anc=Math.abs(c)<.3?'middle':c>0?'start':'end',d=r.hp?r.a[i]-r.b[i]:0;
return `<text x="${x.toFixed(1)}" y="${(y-2).toFixed(1)}" text-anchor="${anc}">${nm}</text><text class="sc" x="${x.toFixed(1)}" y="${(y+12).toFixed(1)}" text-anchor="${anc}">${r.a[i]}${d?`<tspan class="${d>0?'up':'dn'}"> ${d>0?'▲':'▼'}${Math.abs(d)}</tspan>`:''}</text>`}).join('');
const dots=r.a.map((v,i)=>{const p=pt(i,v);return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="var(--c1)"/>`}).join('');
const avg=Math.round(r.a.reduce((x,y)=>x+y,0)/8),hi=r.a.indexOf(Math.max(...r.a)),lo=r.a.indexOf(Math.min(...r.a)),none=r.a.every(v=>v===0);
return `<div class="card"><h2>Estadísticas</h2><div class="seg">${[7,28,90].map(v=>`<button data-act="stw" data-v="${v}" aria-pressed="${v===days}">${v} días</button>`).join('')}</div>
<svg class="radar" viewBox="0 0 340 300" role="img" aria-label="Gráfica octagonal de tus 8 capacidades de entrenamiento">${rings}${axes}${r.hp?`<polygon points="${poly(r.b)}" fill="none" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="4 3"/>`:''}<polygon points="${poly(r.a)}" fill="color-mix(in srgb,var(--c1) 20%,transparent)" stroke="var(--c1)" stroke-width="2" stroke-linejoin="round"/>${dots}${labs}</svg>
<div class="rleg"><span><i></i>Ahora</span>${r.hp?'<span><i class="p"></i>Periodo anterior</span>':''}</div>
${none?'<p class="mute" style="text-align:center;margin:12px 0 0">Completa series en tus entrenamientos y aquí verás cómo crece cada capacidad.</p>':`<div class="rsum"><div><b>${avg}</b><span>Nivel general</span></div><div><b>${AX[hi]}</b><span>Tu punto fuerte</span></div><div><b>${AX[lo]}</b><span>A mejorar</span></div></div>`}
<p class="mute" style="margin:12px 0 0;font-size:.75rem">Se calcula con tus últimos ${days} días: más series, repeticiones o minutos suben los puntos (100 es la meta de cada área).</p></div>`}
let esub='hoy',hsub='hoy';
function viewEntreno(){
if(mg)return viewMg();
const n=new Date();
return `<button class="plus" data-act="mgopen" aria-label="Plantillas" title="Plantillas"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>${weekHTML()}<div class="mini"><span>🔥 <b>${racha()}</b> días de racha</span></div><div class="seg ftabs"><button data-esub="hoy" aria-pressed="${esub==='hoy'}">Hoy</button><button data-esub="prog" aria-pressed="${esub==='prog'}">Progreso</button></div>${esub==='hoy'?dayHTML()+'<div id="today">'+todayHTML()+'</div>':statsHTML()}`}

let fmo=0,sh=null,facc='all',toast='',gtype='out';
const catsOf=t=>S.cats.filter(c=>c.t===t);
const catOf=x=>S.cats.find(c=>c.n===x.cat&&c.t===x.type)||{e:'🧾',c:'#868e96'};
const EMOG=[['Comida',['🍔','🍕','🍣','🥗','🍎','☕','🍺','🍰','🛒','🥩','🍞','🍷']],['Transporte',['🚌','🚗','⛽','🚕','🚲','✈️','🚆','🛵','🅿️','🚢']],['Hogar',['🏠','💡','🛋️','🧹','🔧','🚿','📶','🔌','🪴','🧺']],['Compras',['👕','👟','🎁','💄','📦','🛍️','💍','👜','🧸','⌚']],['Salud',['💊','🏥','🦷','🏋️','🧘','🩺','👓','💉','🧴']],['Ocio',['🎬','🎮','🎵','🎨','📚','🎟️','🏖️','⚽','🎲','🎤','🏕️']],['Dinero',['💼','💰','🏦','📈','💳','🧾','🪙','🏷️','💵','📊','🤝','🎰']],['Estudio y trabajo',['🎓','✏️','🖥️','📱','🔬','🗂️']],['Otros',['🐶','🐱','👶','🙏','🚭','⭐','❤️','🔥','🌱','🎂']]];
const EMO=EMOG.flatMap(g=>g[1]);
const COL=['#e4572e','#f59f00','#2f9e72','#0c8599','#4c6ef5','#7048e8','#d6336c','#868e96','#e67700','#2b8a3e'];
const mn=n=>(n<0?'-':'')+money(Math.abs(n));
const dayLbl=k=>{const y=dk(new Date(Date.now()-864e5));return k===today()?'Hoy':k===y?'Ayer':pd(k).toLocaleDateString('es-EC',{weekday:'short',day:'numeric',month:'short'})};
let fsub='mov';
function viewFin(){
genRec();
const n=new Date(),base=new Date(n.getFullYear(),n.getMonth()+fmo,1),mk=dk(base).slice(0,7);
const ml=base.toLocaleDateString('es-EC',{month:'long',year:'numeric'});
const L=S.tx.filter(x=>!x.pend&&x.date.startsWith(mk)&&(facc==='all'||x.acc===facc||x.to===facc)).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
const t0=today(),Ld=L.filter(x=>x.date<=t0),Lf=L.filter(x=>x.date>t0);
const ing=Ld.filter(x=>x.type==='in').reduce((s,x)=>s+x.amt,0),gas=Ld.filter(x=>x.type==='out').reduce((s,x)=>s+x.amt,0);
const fi=Lf.filter(x=>x.type==='in').reduce((s,x)=>s+x.amt,0),fg=Lf.filter(x=>x.type==='out').reduce((s,x)=>s+x.amt,0);
const fut=(fi||fg)?`<div class="mute" style="margin-top:10px">Programado para este mes: ${fi?'<b class="pos">+'+money(fi)+'</b>':''}${fi&&fg?' · ':''}${fg?'<b class="neg">-'+money(fg)+'</b>':''}</div>`:'';
const by={};Ld.filter(x=>x.type===gtype).forEach(x=>by[x.cat]=(by[x.cat]||0)+x.amt);
const mx=Math.max(1,...Object.values(by)),G=S.goal,pc=G.target?Math.min(100,G.saved/G.target*100):0;
const strip=`<div class="cpick" role="group" aria-label="Cuentas"><button class="cp" data-act="faccsel" data-v="all" aria-pressed="${facc==='all'}">Todas · ${mn(S.accs.reduce((s,a)=>s+accBal(a.id),0))}</button>${S.accs.map(a=>`<button class="cp" data-act="faccsel" data-v="${a.id}" aria-pressed="${facc===a.id}"><span>${a.e}</span>${esc(a.n)} · ${mn(accBal(a.id))}</button>`).join('')}<button class="cp" data-act="shaccs">Cuentas</button></div>`;
let h=`<div class="mnav fmn"><button class="btn alt" data-act="fmprev" aria-label="Mes anterior">‹</button><b style="text-transform:capitalize">${ml}</b><button class="btn alt" data-act="fmnext" aria-label="Mes siguiente">›</button></div>
${toast?`<div class="card" role="status"><div>${esc(toast)}</div><button class="btn alt" style="margin-top:8px" data-act="toastx">Entendido</button></div>`:''}`;
const sBal=`<div class="card"><div class="mute">Balance del mes</div><div class="amt" style="text-align:left;margin:4px 0 12px">${mn(ing-gas)}</div><div class="sum2"><div><span class="mute">Ingresos</span><b class="pos">${money(ing)}</b></div><div><span class="mute">Gastos</span><b class="neg">${money(gas)}</b></div></div>${fut}<div class="mute" style="margin-top:10px">Saldo ${facc==='all'?'total':'de '+esc(an(facc))}: <b>${mn(facc==='all'?S.accs.reduce((s,a)=>s+accBal(a.id),0):accBal(facc))}</b></div><button class="btn alt full" style="margin-top:10px" data-act="fixopen">Corregir saldo</button></div>`;
const sPend=pendHTML(),sBud=budHTML(mk);
const cats=Object.entries(by).sort((a,b)=>b[1]-a[1]),tot=cats.reduce((s,c)=>s+c[1],0);
const sDon=`<div class="card"><h2>Por categoría</h2><div class="seg"><button data-act="gtype" data-v="out" aria-pressed="${gtype==='out'}">Gastos</button><button data-act="gtype" data-v="in" aria-pressed="${gtype==='in'}">Ingresos</button></div>`+(tot?donut(cats.map(q=>[q[0],q[1],catOf({cat:q[0],type:gtype}).c]),tot)+cats.map(q=>{const c=catOf({cat:q[0],type:gtype});return `<div class="row"><span style="width:12px;height:12px;border-radius:50%;background:${c.c};flex:none"></span><span class="grow">${c.e} ${esc(q[0])}</span><span class="mute">${Math.round(q[1]/tot*100)}%</span><b>${money(q[1])}</b></div>`}).join(''):`<p class="mute">Sin ${gtype==='in'?'ingresos':'gastos'} este mes.</p>`)+`</div>`;
const T=trend(base);
const sTre=`<div class="card"><h2>Tendencia · últimos 6 meses</h2>${T.svg}<div style="display:flex;gap:16px;margin:6px 0"><span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:var(--pos)"></i> Ingresos</span><span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:var(--neg)"></i> Gastos</span></div><div class="mute">Promedio mensual: ingresos ${money(T.ai)} · gastos ${money(T.ag)}</div></div>`;
let cur='';
const rows=L.map(x=>{let s='';if(x.date!==cur){cur=x.date;const t=L.filter(y=>y.date===cur).reduce((a,y)=>a+eff(y),0);s=`<div class="dh"><b style="text-transform:capitalize">${dayLbl(cur)}</b><span class="mute">${mn(t)}</span></div>`}
const tr=x.type==='tr',ad=x.type==='adj',c=tr?{e:'↔️',c:'#868e96'}:ad?{e:'⚖️',c:'#868e96'}:catOf(x),tt=ad?(x.note||'Corrección de saldo'):tr?(x.note||an(x.acc)+' → '+an(x.to)):(x.note||x.cat),sb=(ad?'Corrección':tr?'Transferencia':x.cat)+(S.accs.length>1&&!tr?' · '+an(x.acc):'')+(x.date>t0?' · programado':''),ef=eff(x);return s+`<button class="tr" data-act="txedit" data-id="${x.id}"><span class="ci" style="background:${c.c}2e">${c.e}</span><span class="grow"><b>${esc(tt)}</b><span class="mute">${esc(sb)}${x.rid&&S.rec.some(r=>r.id===x.rid)?' · 🔁 se repite':''}</span></span><b class="${x.type==='in'||(ad&&x.amt>0)?'pos':x.type==='out'||(ad&&x.amt<0)?'neg':''}">${ef>0?'+':ef<0?'-':''}${money(Math.abs(x.amt))}</b></button>`}).join('');
const sMov=`<div class="card"><div class="dh" style="margin-top:0"><h2 style="margin:0">Movimientos</h2><button class="btn alt" data-act="shcats">Categorías</button></div>${rows||'<p class="mute">Aún no hay movimientos este mes. Toca “+ Agregar” para registrar el primero.</p>'}</div>`;
const sGoal=`<div class="card"><div class="dh" style="margin-top:0"><h2 style="margin:0">Meta de ahorro</h2><button class="btn alt plusc" data-act="shgoals" aria-label="Agregar o administrar metas" title="Metas">+</button></div>${S.goals.length?S.goals.map(goalRow).join(''):'<p class="mute">Toca + para crear tu primera meta.</p>'}</div>`;
const SEC={strip,week:finWeekHTML(),bal:sBal,mov:sMov,goal:S.goals.length?sGoal:'',bud:S.bud.length?sBud:'',pend:sPend,don:sDon,tre:sTre};
const mnavH=h.match(/<div class="mnav fmn">[\s\S]*?<\/div>/)[0];h=h.replace(mnavH,'');
const pp=S.tx.filter(x=>x.pend&&x.type==='out'&&(facc==='all'||x.acc===facc||x.to===facc)),ptot=pp.reduce((a,x)=>a+x.amt,0),sh2=ing+gas?ing/(ing+gas)*100:0;
const wkH=finWeekHTML(),cut=wkH.indexOf('<div class="card"><h2 style="margin:0 0 4px;text-transform:capitalize">'),wkBar2=cut<0?wkH:wkH.slice(0,cut),dayCard=cut<0?'':wkH.slice(cut);
h+=`<div class="fin">${wkBar2}${strip}<div class="card fhero"><div class="fhm">${mnavH}</div><div class="fhb"><div class="fring${ing+gas?'':' nul'}" style="--g:${sh2.toFixed(1)}"><div><b>${mn(facc==='all'?S.accs.reduce((s,a)=>s+accBal(a.id),0):accBal(facc))}</b><span>Saldo</span></div></div><div class="fboxes"><div class="fbox in"><span>Ingresos</span><b>${money(ing)}</b></div><div class="fbox out"><span>Gastos</span><b>${money(gas)}</b></div><div class="fbox pay"><span>Pagos pendientes${pp.length?' · '+pp.length:''}</span><b>${money(ptot)}</b></div></div></div>${fut}</div>${dayCard}</div>`;
const FT=[['mov','Mes',sMov],['pend','Pagos y metas',sPend+(S.goals.length?sGoal:'')+(S.bud.length?sBud:'')+sBal],['ana','Análisis',sDon+sTre]];
if(!FT.some(t=>t[0]===fsub))fsub='mov';
h+=`<div class="seg ftabs">${FT.map(t=>`<button data-fsub="${t[0]}" aria-pressed="${fsub===t[0]}">${t[1]}</button>`).join('')}</div>`+FT.find(t=>t[0]===fsub)[2];
if(fmo===0)h+=alertsHTML(mk);
h+=`<button class="btn fab" data-act="menuopen" aria-label="Agregar o abrir el menú de Finanzas">+ Agregar</button><div id="sheet">${sheetHTML()}</div>`;
return h}
const RL=r=>{const U={d:['día','días'],w:['semana','semanas'],m:['mes','meses'],y:['año','años']}[r.u];return r.n===1?'Cada '+U[0]:'Cada '+r.n+' '+U[1]};
const RV={d1:[1,'d'],w1:[1,'w'],w2:[2,'w'],m1:[1,'m'],y1:[1,'y']};
const occ=(r,k)=>{const b=pd(r.date),n=r.n*k;if(r.u==='d')b.setDate(b.getDate()+n);else if(r.u==='w')b.setDate(b.getDate()+7*n);else{const m=r.u==='y'?12*n:n,t=new Date(b.getFullYear(),b.getMonth()+m,1);t.setDate(Math.min(b.getDate(),new Date(t.getFullYear(),t.getMonth()+1,0).getDate()));return dk(t)}return dk(b)};
const genRec=()=>{let c=0,u=0;const t=today(),lim=dk(new Date(Date.now()+30*864e5));
S.rec.forEach(r=>{let g=0;while(g++<500&&occ(r,r.k)<=(r.auto?t:lim)&&(r.auto||S.tx.filter(x=>x.rid===r.id&&x.pend).length<6)){const x={id:Date.now()+(u++),type:r.type,amt:r.amt,cat:r.cat,acc:r.acc,to:r.to,note:r.note,date:occ(r,r.k),rid:r.id};if(!r.auto)x.pend=true;S.tx.push(x);r.k++;c++}});if(c)save()};
const pendHTML=()=>{const P=S.tx.filter(x=>x.pend&&(facc==='all'||x.acc===facc||x.to===facc)).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,8);
if(!S.rec.length&&!P.length)return '';const t=today();
return `<div class="card"><div class="dh" style="margin-top:0"><h2 style="margin:0">Próximos pagos</h2><button class="btn alt" data-act="shrecs">Recurrentes</button></div>${P.length?P.map(x=>{const tr=x.type==='tr',c=tr?{e:'↔️',c:'#868e96'}:catOf(x),late=x.date<=t,dn=dd(pd(x.date),new Date());return `<div class="row" style="flex-wrap:wrap"><span class="ci" style="background:${c.c}2e">${c.e}</span><span class="grow"><b>${esc(x.note||(tr?an(x.acc)+' → '+an(x.to):x.cat))}</b><span class="mute" style="display:block">${late?'<b style="color:#c77700">Pendiente</b> · '+dayLbl(x.date):'En '+dn+(dn===1?' día':' días')+' · '+dayLbl(x.date)}</span></span><b class="${x.type==='in'?'pos':x.type==='out'?'neg':''}">${money(x.amt)}</b><div style="display:flex;gap:8px;flex-basis:100%"><button class="btn" data-act="precon" data-id="${x.id}">Registrar</button><button class="btn alt" data-act="txedit" data-id="${x.id}">Editar</button><button class="btn alt" data-act="preskip" data-id="${x.id}">Omitir</button></div></div>`}).join(''):'<p class="mute">No hay pagos pendientes.</p>'}</div>`};
function repHTML(){return repHTML0()+(sh.rep!=='none'&&!(sh.rid&&S.rec.some(r=>r.id===sh.rid))?`<div class="seg" style="margin-top:8px"><button data-act="shauto" data-v="0" aria-pressed="${!sh.rauto}">Pedir confirmación</button><button data-act="shauto" data-v="1" aria-pressed="${!!sh.rauto}">Registrar solo</button></div>`:'')}
function repHTML0(){const rc=sh.rid&&S.rec.find(r=>r.id===sh.rid);
if(rc)return `<div class="mute" style="margin:6px 0">🔁 ${RL(rc)}, ${rc.auto?'se registra sola':'pide confirmación'} <button class="btn alt" data-act="shstop">Detener repetición</button></div>`;
return `<div class="mute">Repetir</div><div class="grid"><select data-act="shrep" aria-label="Repetir">${[['none','No se repite'],['d1','Todos los días'],['w1','Cada semana'],['w2','Cada 2 semanas'],['m1','Cada mes'],['y1','Cada año'],['custom','Personalizado…']].map(o=>`<option value="${o[0]}" ${sh.rep===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>${sh.rep==='custom'?`<div class="grid" style="margin:0"><input data-act="shrn" type="number" min="1" value="${esc(sh.rn)}" aria-label="Cada cuántos"><select data-act="shru" aria-label="Unidad">${[['d','días'],['w','semanas'],['m','meses'],['y','años']].map(o=>`<option value="${o[0]}" ${sh.ru===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div>`:'<span></span>'}</div>`}
const spent=(c,mk)=>S.tx.filter(x=>!x.pend&&x.date<=today()&&x.type==='out'&&x.date.startsWith(mk)&&(c===''||x.cat===c)).reduce((s,x)=>s+x.amt,0);
const budRow=(b,mk)=>{const sp=spent(b.cat,mk),p=sp/b.amt*100,c=b.cat?catOf({cat:b.cat,type:'out'}):{e:'🎯',c:'#4c6ef5'},left=b.amt-sp,col=p>=100?'var(--neg)':p>=80?'#c77700':'inherit';
return `<button class="tr" data-act="budedit" data-id="${b.id}" style="flex-wrap:wrap"><span class="ci" style="background:${c.c}2e">${c.e}</span><span class="grow"><b>${esc(b.cat||'Todos los gastos')}</b><span class="mute">${money(sp)} de ${money(b.amt)} · ${left>=0?'Quedan '+money(left):'Te pasaste por '+money(-left)}</span></span><b style="color:${col}">${Math.round(p)}%</b><div class="bar" style="flex-basis:100%"><i style="width:${Math.min(100,p)}%;background:${p>=100?'var(--neg)':p>=80?'#f59f00':c.c}"></i></div></button>`};
const finAlerts=mk=>{const out=[],t=today(),tot=S.accs.reduce((q,a)=>q+accBal(a.id),0);
S.tx.filter(x=>x.pend&&x.type!=='tr'&&x.date<=dk(new Date(Date.now()+3*864e5))).sort((a,b)=>a.date.localeCompare(b.date)).forEach(x=>{const dn=dd(pd(x.date),new Date()),late=x.date<t,nm=esc(x.note||x.cat||'Pago'),w=late?'está atrasado':dn<=0?'vence hoy':'vence en '+dn+(dn===1?' día':' días');
if(x.type==='in')out.push({l:'info',e:'💰',t:'Te toca cobrar: '+nm,s:dayLbl(x.date)+' · '+money(x.amt)});
else out.push({l:late||dn<=0?'bad':'warn',e:'🔔',t:'Tu '+nm+' '+w,s:money(x.amt)+' · '+dayLbl(x.date)+(tot>=x.amt?' · tienes saldo suficiente':' · te falta saldo ('+money(x.amt-tot)+')')})});
S.bud.forEach(b=>{const sp=spent(b.cat,mk),p=b.amt?sp/b.amt*100:0,nm=esc(b.cat||'tus gastos');
if(p>=100)out.push({l:'bad',e:'⚠️',t:'Te pasaste en '+nm+' por '+money(sp-b.amt),s:money(sp)+' de '+money(b.amt),id:b.id});
else if(p>=80)out.push({l:'warn',e:'📈',t:'Vas al '+Math.round(p)+'% de tu presupuesto de '+nm,s:'Quedan '+money(b.amt-sp),id:b.id})});
const R={bad:0,warn:1,info:2};return out.sort((a,b)=>R[a.l]-R[b.l])};
const alertsHTML=mk=>{const A=finAlerts(mk);if(!A.length)return `<div class="card alr ok"><div class="alrh"><span>✦</span><b>Todo en orden</b></div><p class="mute" style="margin:0">Sin pagos por vencer ni presupuestos en riesgo.</p></div>`;
return `<div class="card alr"><div class="alrh"><span>✦</span><b>Avisos de tus finanzas</b><em>${A.length}</em></div>${A.slice(0,4).map(x=>`<${x.id?'button data-act="budedit" data-id="'+x.id+'"':'div'} class="al ${x.l}"><span>${x.e}</span><span class="grow"><b>${x.t}</b><span class="mute">${x.s}</span></span></${x.id?'button':'div'}>`).join('')}${A.length>4?`<p class="mute" style="margin:6px 0 0">y ${A.length-4} más</p>`:''}</div>`};
const budHTML=mk=>`<div class="card"><div class="dh" style="margin-top:0"><h2 style="margin:0">Presupuestos</h2><button class="btn alt plusc" data-act="shbuds" aria-label="Agregar o administrar presupuestos" title="Presupuestos">+</button></div>${S.bud.length?S.bud.map(b=>budRow(b,mk)).join(''):'<p class="mute">Define un límite mensual por categoría y sigue tu avance. Cuenta los gastos de todas tus cuentas.</p>'}</div>`;
const an=id=>(S.accs.find(a=>a.id===id)||{n:'?'}).n;
const accBal=id=>{const a=S.accs.find(x=>x.id===id),t=today();return S.tx.reduce((s,x)=>{if(x.date>t||x.pend)return s;if(x.type==='in'&&x.acc===id)return s+x.amt;if(x.type==='out'&&x.acc===id)return s-x.amt;if(x.type==='adj'&&x.acc===id)return s+x.amt;if(x.type==='tr'){if(x.acc===id)s-=x.amt;if(x.to===id)s+=x.amt}return s},a?a.init:0)};
const eff=x=>x.type==='in'?x.amt:x.type==='out'?-x.amt:x.type==='adj'?x.amt:facc==='all'?0:x.acc===facc?-x.amt:x.to===facc?x.amt:0;
const accChips=(act,sel)=>`<div class="cpick">${S.accs.map(a=>`<button class="cp" data-act="${act}" data-id="${a.id}" aria-pressed="${sel===a.id}"><span>${a.e}</span>${esc(a.n)}</button>`).join('')}</div>`;
const accPick=()=>sh.type==='tr'?`<div class="mute">Desde</div>${accChips('shacc',sh.acc)}<div class="mute">Hacia</div>${accChips('shto',sh.to)}`:`<div class="mute">Cuenta</div>${accChips('shacc',sh.acc)}`;
const mAdd=(b,n)=>new Date(b.getFullYear(),b.getMonth()+n,1);
const sums=(mk,all)=>{let i=0,g=0;S.tx.forEach(x=>{if(x.pend||x.date>today()||!x.date.startsWith(mk)||(!all&&facc!=='all'&&x.acc!==facc))return;if(x.type==='in')i+=x.amt;else if(x.type==='out')g+=x.amt});return {i,g}};
const donut=(items,tot)=>{const r=70,C=2*Math.PI*r;let o=0;return `<svg viewBox="0 0 200 200" role="img" aria-label="${gtype==='in'?'Ingresos':'Gastos'} por categoría" style="width:200px;height:200px;display:block;margin:0 auto;color:var(--ink)"><circle cx="100" cy="100" r="${r}" style="fill:none;stroke:var(--line);stroke-width:28"/>${items.map(q=>{const l=q[1]/tot*C,s=`<circle cx="100" cy="100" r="${r}" style="fill:none;stroke:${q[2]};stroke-width:28" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-o}" transform="rotate(-90 100 100)"><title>${esc(q[0])}: ${money(q[1])}</title></circle>`;o+=l;return s}).join('')}<text x="100" y="95" text-anchor="middle" font-size="13" fill="currentColor" opacity=".7">${gtype==='in'?'Ingresos':'Gastos'}</text><text x="100" y="118" text-anchor="middle" font-size="20" font-weight="700" fill="currentColor">${money(tot)}</text></svg>`};
const trend=base=>{const M=[-5,-4,-3,-2,-1,0].map(n=>{const d=mAdd(base,n);return Object.assign({l:d.toLocaleDateString('es-EC',{month:'short'})},sums(dk(d).slice(0,7)))});
const mx=Math.max(1,...M.flatMap(m=>[m.i,m.g]));
const bars=M.map((m,j)=>{const x=22+j*50,hi=m.i/mx*100,hg=m.g/mx*100;return `<g><rect x="${x}" y="${110-hi}" width="18" height="${hi}" rx="3" style="fill:var(--pos)"><title>${m.l} ingresos: ${money(m.i)}</title></rect><rect x="${x+20}" y="${110-hg}" width="18" height="${hg}" rx="3" style="fill:var(--neg)"><title>${m.l} gastos: ${money(m.g)}</title></rect><text x="${x+19}" y="128" text-anchor="middle" font-size="11" fill="currentColor">${m.l}</text></g>`}).join('');
return {svg:`<svg viewBox="0 0 320 136" role="img" aria-label="Ingresos y gastos de los últimos 6 meses" style="width:100%;color:var(--ink)"><line x1="10" x2="310" y1="110" y2="110" style="stroke:var(--line)"/>${bars}</svg>`,ai:M.reduce((s,m)=>s+m.i,0)/6,ag:M.reduce((s,m)=>s+m.g,0)/6}};
const goalNote=G=>{const rem=G.target-G.saved;if(rem<=0)return '¡Meta cumplida!';const b=new Date(),av=[-2,-1,0].reduce((s,n)=>{const m=sums(dk(mAdd(b,n)).slice(0,7),1);return s+m.i-m.g},0)/3;return av>0?`Con tu ahorro promedio de ${money(av)} al mes, la alcanzarías en unos ${Math.ceil(rem/av)} meses.`:'Aún no hay un ahorro promedio positivo para estimar cuándo la alcanzarás.'};
const goalRow=g=>{const p=g.target?Math.min(100,g.saved/g.target*100):0;return `<button class="tr" data-act="goaledit" data-id="${g.id}"><svg viewBox="0 0 80 80" role="img" aria-label="Meta al ${Math.round(p)}%" style="width:64px;height:64px;flex:none;color:var(--ink)"><circle cx="40" cy="40" r="32" style="fill:none;stroke:var(--line);stroke-width:9"/><circle cx="40" cy="40" r="32" style="fill:none;stroke:var(--c3);stroke-width:9;stroke-linecap:round" stroke-dasharray="${p*2.0106} 201.06" transform="rotate(-90 40 40)"/><text x="40" y="45" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor">${Math.round(p)}%</text></svg><span class="grow"><b>${esc(g.name)}</b><span class="mute">${money(g.saved)} de ${money(g.target)}</span><span class="mute">${goalNote(g)}</span></span></button>`};
const SECN={strip:'Cuentas',week:'Historial semanal',bal:'Balance del mes',mov:'Movimientos',goal:'Meta de ahorro',bud:'Presupuestos',pend:'Próximos pagos',don:'Dona por categoría',tre:'Tendencia'};
const layout=()=>{const d=Object.keys(SECN),o=(S.set.fo||[]).filter(k=>d.includes(k));return o.concat(d.filter(k=>!o.includes(k)))};
const keepRender=()=>{const s=document.querySelector('.sheet'),t=s?s.scrollTop:0;render();const n=document.querySelector('.sheet');if(n)n.scrollTop=t};
const shDraw=()=>{const s=document.getElementById('sheet');if(s)s.innerHTML=sheetHTML()};
const shTop=(t,l)=>`<div class="ov" data-act="shclose"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${l}">`;
function sheetHTML(){if(!sh)return '';const cu=esc(S.set.cur||'$'),msg=sh.msg?`<p class="neg" role="alert">${sh.msg}</p>`:'';
if(sh.k==='tx'){
return shTop(0,'Movimiento')+`<div class="seg"><button data-act="shtype" data-v="out" aria-pressed="${sh.type==='out'}">Gasto</button><button data-act="shtype" data-v="in" aria-pressed="${sh.type==='in'}">Ingreso</button><button data-act="shtype" data-v="tr" aria-pressed="${sh.type==='tr'}">Transferir</button></div>
<div class="amt ${sh.type==='in'?'pos':sh.type==='out'?'neg':''}">${cu}${esc(sh.amt)}</div>
${accPick()}${sh.type==='tr'?'':`<div class="cpick">${catsOf(sh.type).map(c=>`<button class="cp" data-act="shcat" data-n="${esc(c.n)}" aria-pressed="${sh.cat===c.n}"><span>${c.e}</span>${esc(c.n)}</button>`).join('')}</div>`}
<div class="grid"><input data-act="shnote" placeholder="Nota (opcional)" maxlength="60" value="${esc(sh.note)}" aria-label="Nota"><input data-act="shdate" type="date" value="${sh.date}" aria-label="Fecha"></div>
${repHTML()}
<div class="keys">${['7','8','9','4','5','6','1','2','3','.','0','⌫'].map(k=>`<button data-act="key" data-v="${k}" aria-label="${k==='⌫'?'Borrar':k}">${k}</button>`).join('')}</div>${msg}
<button class="btn full" data-act="shsave">${sh.pend?'Registrar':'Guardar'}</button>
<div class="grid" style="margin-top:8px"><button class="btn alt" data-act="shclose">Cancelar</button>${sh.id?`<button class="btn warn" data-act="shdel">${sh.armed?'Toca otra vez':'Eliminar'}</button>`:'<span></span>'}</div></div>`}
if(sh.k==='fix')return shTop(0,'Corrección de saldo')+(sh.id?`<h2 style="margin-top:0">Corrección de saldo</h2><div class="mute" style="margin-bottom:8px">${esc(an(sh.acc))} · ${sh.amt>0?'+':'-'}${money(Math.abs(sh.amt))}</div><div class="grid"><input data-act="shnote" placeholder="Nota (opcional)" maxlength="60" value="${esc(sh.note)}" aria-label="Nota"><input data-act="shdate" type="date" value="${sh.date}" aria-label="Fecha"></div>${msg}<button class="btn full" style="margin-top:8px" data-act="fixsave">Guardar</button><div class="grid" style="margin-top:8px"><button class="btn alt" data-act="shclose">Cancelar</button><button class="btn warn" data-act="fixdel">${sh.armed?'Toca otra vez':'Eliminar'}</button></div></div>`:`<h2 style="margin-top:0">Corregir saldo</h2><p class="mute" style="margin-top:0">Escribe cuánto dinero tienes realmente en la cuenta. La app registra la diferencia como una corrección, sin contarla como ingreso ni gasto.</p><div class="mute">Cuenta</div>${accChips('shacc',sh.acc)}<div class="mute">Saldo en la app: <b>${mn(accBal(sh.acc))}</b></div><div class="mute" style="margin-top:8px">Saldo real (${cu})</div><input data-act="shfreal" type="number" inputmode="decimal" step="0.01" value="${esc(sh.real)}" aria-label="Saldo real" style="margin-bottom:8px"><input data-act="shnote" placeholder="Nota (opcional)" maxlength="60" value="${esc(sh.note)}" aria-label="Nota" style="margin-bottom:8px">${msg}<button class="btn full" data-act="fixsave">Guardar corrección</button><button class="btn alt full" style="margin-top:8px" data-act="shclose">Cancelar</button></div>`);
if(sh.k==='menu'){const R=(e,t,s,a)=>`<button class="tr" data-act="${a}"><span class="ci" style="background:#868e962e">${e}</span><span class="grow"><b>${t}</b><span class="mute">${s}</span></span><span class="mute" aria-hidden="true">›</span></button>`;
return shTop(0,'Menú de Finanzas')+`<h2 style="margin-top:0">Menú de Finanzas</h2><div class="mute">Crear</div>${R('💸','Nuevo movimiento','Gasto, ingreso o transferencia','txnew')}${R('🎯','Nueva meta','Ahorra para algo que quieres','goalnew')}${R('📊','Nuevo presupuesto','Pon un límite mensual','budnew')}<div class="mute" style="margin-top:12px">Administrar</div>${R('⚖️','Corregir saldo','Ajusta el saldo real de una cuenta','fixopen')}${R('🏦','Cuentas','Efectivo, banco y tarjetas','shaccs')}${R('🏷️','Categorías','Iconos y colores','shcats')}${R('🔁','Pagos recurrentes','Suscripciones y repeticiones','shrecs')}<div class="mute" style="margin-top:12px">Pantalla</div>${R('🧩','Personalizar pantalla','Orden y tarjetas visibles','shlayout')}<button class="btn alt full" style="margin-top:12px" data-act="shclose">Cerrar</button></div>`}
if(sh.k==='layout'){const L=layout(),H=S.set.fh||[];return shTop(0,'Personalizar')+`<h2 style="margin-top:0">Personalizar pantalla</h2><p class="mute" style="margin-top:0">Ordena las tarjetas y elige cuáles ver. El selector de mes siempre queda arriba.</p>${L.map((k,i)=>`<div class="row" style="flex-wrap:wrap;gap:6px"><span class="grow"><b>${SECN[k]}</b>${(k==='goal'&&!S.goals.length)||(k==='bud'&&!S.bud.length)?'<span class="mute" style="display:block">Aparece cuando creas una</span>':''}</span><button class="btn alt" data-act="lyup" data-k="${k}" aria-label="Subir ${SECN[k]}" ${i?'':'disabled'}>▲</button><button class="btn alt" data-act="lydn" data-k="${k}" aria-label="Bajar ${SECN[k]}" ${i<L.length-1?'':'disabled'}>▼</button><button class="btn ${H.includes(k)?'alt':''}" data-act="lyvis" data-k="${k}" aria-pressed="${!H.includes(k)}">${H.includes(k)?'Oculta':'Visible'}</button></div>`).join('')}<button class="btn alt full" style="margin-top:12px" data-act="lyreset">Restablecer orden</button><div class="grid" style="margin-top:8px"><button class="btn alt" data-act="menuopen">‹ Volver</button><button class="btn" data-act="shclose">Listo</button></div></div>`}
if(sh.k==='goals')return shTop(0,'Metas')+`<h2 style="margin-top:0">Metas de ahorro</h2>${S.goals.length?S.goals.map(goalRow).join(''):'<p class="mute">Aún no tienes metas.</p>'}<button class="btn full" style="margin-top:12px" data-act="goalnew">Nueva meta</button><button class="btn alt full" style="margin-top:8px" data-act="shclose">Cerrar</button></div>`;
if(sh.k==='goal'){const g=sh.id&&S.goals.find(x=>x.id===sh.id);return shTop(0,'Meta')+`<h2 style="margin-top:0">${sh.id?'Editar meta':'Nueva meta'}</h2><input data-act="shcname" maxlength="24" placeholder="Nombre de la meta" value="${esc(sh.n)}" aria-label="Nombre de la meta" style="margin-bottom:8px"><div class="mute">Cuánto quieres juntar (${cu})</div><input data-act="shgt" type="number" inputmode="decimal" min="1" step="0.01" value="${esc(sh.gt)}" aria-label="Monto de la meta" style="margin-bottom:8px">
${g?`<div class="mute">Ahorrado: <b>${money(g.saved)}</b> de ${money(g.target)}</div><input data-act="shgm" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Monto a abonar o retirar" value="${esc(sh.gm||'')}" aria-label="Monto a abonar o retirar" style="margin:8px 0"><div class="grid"><button class="btn" data-act="goadd">Abonar</button><button class="btn alt" data-act="gowd">Retirar</button></div>`:`<div class="mute">Ya ahorrado (opcional)</div><input data-act="shgs" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(sh.gs)}" aria-label="Ya ahorrado" style="margin-bottom:8px">`}${msg}<button class="btn full" style="margin-top:8px" data-act="gosave">Guardar</button><div class="grid" style="margin-top:8px"><button class="btn alt" data-act="shgoals">‹ Volver</button>${sh.id?`<button class="btn warn" data-act="godel">${sh.armed?'Toca otra vez':'Eliminar'}</button>`:'<span></span>'}</div></div>`}
if(sh.k==='recs')return shTop(0,'Recurrentes')+`<h2 style="margin-top:0">Pagos recurrentes</h2>${S.rec.length?S.rec.map(r=>{const tr=r.type==='tr',c=tr?{e:'↔️',c:'#868e96'}:catOf(r);return `<button class="tr" data-act="recedit" data-id="${r.id}"><span class="ci" style="background:${c.c}2e">${c.e}</span><span class="grow"><b>${esc(r.note||(tr?an(r.acc)+' → '+an(r.to):r.cat))}</b><span class="mute">${RL(r)} · próxima: ${occ(r,r.k)} · ${r.auto?'automático':'con confirmación'}</span></span><b class="${r.type==='in'?'pos':r.type==='out'?'neg':''}">${money(r.amt)}</b></button>`}).join(''):'<p class="mute">No tienes pagos recurrentes. Actívalos con “Repetir” al agregar un movimiento.</p>'}<button class="btn alt full" style="margin-top:12px" data-act="shclose">Cerrar</button></div>`;
if(sh.k==='rec')return shTop(0,'Recurrente')+`<h2 style="margin-top:0">Editar pago recurrente</h2><div class="mute">Monto (${cu})</div><input data-act="shamt" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(sh.amt)}" aria-label="Monto" style="margin-bottom:8px"><input data-act="shnote" placeholder="Nota (opcional)" maxlength="60" value="${esc(sh.note)}" aria-label="Nota" style="margin-bottom:8px"><div class="seg"><button data-act="shauto" data-v="0" aria-pressed="${!sh.rauto}">Pedir confirmación</button><button data-act="shauto" data-v="1" aria-pressed="${!!sh.rauto}">Registrar solo</button></div>${msg}<button class="btn full" data-act="recsave">Guardar</button><div class="grid" style="margin-top:8px"><button class="btn alt" data-act="shrecs">‹ Volver</button><button class="btn warn" data-act="recdel">${sh.armed?'Toca otra vez':'Detener'}</button></div></div>`;
if(sh.k==='buds')return shTop(0,'Presupuestos')+`<h2 style="margin-top:0">Presupuestos del mes</h2>${S.bud.length?S.bud.map(b=>{const c=b.cat?catOf({cat:b.cat,type:'out'}):{e:'🎯',c:'#4c6ef5'};return `<button class="tr" data-act="budedit" data-id="${b.id}"><span class="ci" style="background:${c.c}2e">${c.e}</span><span class="grow"><b>${esc(b.cat||'Todos los gastos')}</b></span><b>${money(b.amt)}</b></button>`}).join(''):'<p class="mute">Aún no tienes presupuestos.</p>'}<button class="btn full" style="margin-top:12px" data-act="budnew">Nuevo presupuesto</button><button class="btn alt full" style="margin-top:8px" data-act="shclose">Cerrar</button></div>`;
if(sh.k==='bud')return shTop(0,'Presupuesto')+`<h2 style="margin-top:0">${sh.id?'Editar presupuesto':'Nuevo presupuesto'}</h2><div class="mute">Categoría</div><div class="cpick"><button class="cp" data-act="shbcat" data-n="" aria-pressed="${sh.bc===''}"><span>🎯</span>Todos los gastos</button>${catsOf('out').map(c=>`<button class="cp" data-act="shbcat" data-n="${esc(c.n)}" aria-pressed="${sh.bc===c.n}"><span>${c.e}</span>${esc(c.n)}</button>`).join('')}</div><div class="mute">Límite mensual (${cu})</div><input data-act="shbamt" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(sh.ba)}" aria-label="Límite mensual" style="margin-bottom:8px">${msg}<button class="btn full" data-act="budsave">Guardar</button><div class="grid" style="margin-top:8px"><button class="btn alt" data-act="shbuds">‹ Volver</button>${sh.id?`<button class="btn warn" data-act="buddel">${sh.armed?'Toca otra vez':'Eliminar'}</button>`:'<span></span>'}</div></div>`;
if(sh.k==='accs')return shTop(0,'Cuentas')+`<h2 style="margin-top:0">Cuentas</h2>${S.accs.map(a=>`<button class="tr" data-act="accedit" data-id="${a.id}"><span class="ci" style="background:${a.c}2e">${a.e}</span><span class="grow"><b>${esc(a.n)}</b><span class="mute">${{cash:'Efectivo',bank:'Banco',card:'Tarjeta'}[a.t]}</span></span><b>${mn(accBal(a.id))}</b></button>`).join('')}<button class="btn full" style="margin-top:12px" data-act="accnew">Nueva cuenta</button><button class="btn alt full" style="margin-top:8px" data-act="shclose">Cerrar</button></div>`;
if(sh.k==='acc')return shTop(0,'Cuenta')+`<h2 style="margin-top:0">${sh.id?'Editar cuenta':'Nueva cuenta'}</h2>
<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px"><span class="ci" style="background:${sh.c}2e">${esc(sh.e)}</span><input data-act="shcname" placeholder="Nombre (ej. Banco)" maxlength="24" value="${esc(sh.n)}" aria-label="Nombre de la cuenta"></div>
<div class="seg">${[['cash','Efectivo'],['bank','Banco'],['card','Tarjeta']].map(o=>`<button data-act="shatype" data-v="${o[0]}" aria-pressed="${sh.t===o[0]}">${o[1]}</button>`).join('')}</div>
<div class="mute">Saldo inicial</div><input data-act="shainit" type="number" inputmode="decimal" step="0.01" value="${esc(sh.i)}" aria-label="Saldo inicial" style="margin-bottom:8px">
<div class="egrid">${['💵','🏦','💳','👛','🪙','🐷','📱','💰'].map(e=>`<button class="cp" style="justify-content:center" data-act="shemo" data-v="${e}" aria-pressed="${sh.e===e}" aria-label="Icono ${e}">${e}</button>`).join('')}</div>
<div class="egrid">${COL.map(c=>`<button class="sw" style="background:${c}" data-act="shcol" data-v="${c}" aria-pressed="${sh.c===c}" aria-label="Color ${c}"></button>`).join('')}</div>${msg}
<button class="btn full" data-act="accsave">Guardar</button>
<div class="grid" style="margin-top:8px"><button class="btn alt" data-act="shaccs">‹ Volver</button>${sh.id?`<button class="btn warn" data-act="accdel">${sh.armed?'Toca otra vez':'Eliminar'}</button>`:'<span></span>'}</div></div>`;
if(sh.k==='cats')return shTop(0,'Categorías')+`<h2 style="margin-top:0">Categorías</h2>${['out','in'].map(t=>`<div class="mute" style="margin:10px 0 2px">${t==='out'?'Gastos':'Ingresos'}</div>`+catsOf(t).map(c=>`<button class="tr" data-act="catedit" data-id="${c.id}"><span class="ci" style="background:${c.c}2e">${c.e}</span><span class="grow"><b>${esc(c.n)}</b></span><span class="mute">Editar</span></button>`).join('')).join('')}<button class="btn full" style="margin-top:12px" data-act="catnew">Nueva categoría</button><button class="btn alt full" style="margin-top:8px" data-act="shclose">Cerrar</button></div>`;
return shTop(0,'Categoría')+`<h2 style="margin-top:0">${sh.id?'Editar categoría':'Nueva categoría'}</h2>
${sh.id?'':`<div class="seg"><button data-act="shctype" data-v="out" aria-pressed="${sh.t==='out'}">Gasto</button><button data-act="shctype" data-v="in" aria-pressed="${sh.t==='in'}">Ingreso</button></div>`}
<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px"><span class="ci" style="background:${sh.c}2e">${esc(sh.e)}</span><input data-act="shcname" placeholder="Nombre" maxlength="24" value="${esc(sh.n)}" aria-label="Nombre de la categoría"></div>
<div class="eic" role="group" aria-label="Iconos">${EMOG.map(g=>`<div class="mute">${g[0]}</div><div class="egrid">${g[1].map(e=>`<button class="cp" style="justify-content:center" data-act="shemo" data-v="${e}" aria-pressed="${sh.e===e}" aria-label="Icono ${e}">${e}</button>`).join('')}</div>`).join('')}</div>
<input data-act="shemoin" maxlength="8" placeholder="O escribe tu propio emoji" aria-label="Emoji propio">
<div class="egrid">${COL.map(c=>`<button class="sw" style="background:${c}" data-act="shcol" data-v="${c}" aria-pressed="${sh.c===c}" aria-label="Color ${c}"></button>`).join('')}</div>${msg}
<button class="btn full" data-act="catsave">Guardar</button>
<div class="grid" style="margin-top:8px"><button class="btn alt" data-act="shcats">‹ Volver</button>${sh.id?`<button class="btn warn" data-act="catdel">${sh.armed?'Toca otra vez':'Eliminar'}</button>`:'<span></span>'}</div></div>`}
function shField(el){const a=el.dataset.act,v=el.value;if(a==='shnote')sh.note=v;else if(a==='shdate')sh.date=v||today();else if(a==='shamt'){sh.amt=v||'0';sh.msg=''}else if(a==='shcname')sh.n=v.trim().slice(0,24);
else if(a==='shrn')sh.rn=v;
else if(a==='shainit')sh.i=v;
else if(a==='shbamt')sh.ba=v;
else if(a==='shgt')sh.gt=v;
else if(a==='shfreal')sh.real=v;
else if(a==='shgs')sh.gs=v;
else if(a==='shgm')sh.gm=v;
else if(a==='shrep'){sh.rep=v;shDraw()}
else if(a==='shru'){sh.ru=v;shDraw()}
else if(a==='shemoin'&&v.trim()){const t=v.trim();sh.e=window.Intl&&Intl.Segmenter?[...new Intl.Segmenter().segment(t)][0].segment:[...t][0];shDraw()}}
function shAct(a,el){const id=Number(el.dataset.id),v=el.dataset.v;
if(a==='fmprev'||a==='fmnext'){fmo+=a==='fmprev'?-1:1;render();return true}
if(a==='txnew'){sh={k:'tx',type:'out',amt:'0',cat:catsOf('out')[0]?catsOf('out')[0].n:'',acc:facc==='all'?S.accs[0].id:facc,note:'',date:el.dataset.k||today(),rep:'none',rn:1,ru:'w'};shDraw();return true}
if(a==='txedit'){const x=S.tx.find(t=>t.id===id);if(!x)return true;if(x.type==='adj'){sh={k:'fix',id,acc:x.acc,amt:x.amt,note:x.note||'',date:x.date};shDraw();return true}sh={k:'tx',id,type:x.type,amt:String(x.amt),cat:x.cat,acc:x.acc,to:x.to,note:x.note||'',date:x.date,pend:x.pend,rid:x.rid,rep:'none',rn:1,ru:'w'};shDraw();return true}
if(a==='shclose'){sh=null;shDraw();return true}
if(a==='shtype'){sh.type=v;sh.cat=catsOf(v)[0]?catsOf(v)[0].n:'';if(v==='tr'&&(!sh.to||sh.to===sh.acc)){const o=S.accs.find(a=>a.id!==sh.acc);sh.to=o?o.id:null}shDraw();return true}
if(a==='shstop'){S.rec=S.rec.filter(r=>r.id!==sh.rid);S.tx=S.tx.filter(x=>!(x.rid===sh.rid&&x.pend));save();render();return true}
if(a==='shcat'){sh.cat=el.dataset.n;shDraw();return true}
if(a==='key'){let s=sh.amt;sh.msg='';if(v==='⌫')s=s.length>1?s.slice(0,-1):'0';else if(v==='.'){if(!s.includes('.'))s+='.'}else if(s.length<10&&!/\.\d\d$/.test(s))s=s==='0'?v:s+v;sh.amt=s;shDraw();return true}
if(a==='shsave'){const amt=parseFloat(sh.amt);if(!(amt>0)){sh.msg='Escribe un monto mayor a 0.';shDraw();return true}
if(sh.type==='tr'){if(!sh.to||sh.to===sh.acc){sh.msg='Elige dos cuentas distintas.';shDraw();return true}}else if(!sh.cat){sh.msg='Elige una categoría.';shDraw();return true}
const o={type:sh.type,amt:Math.round(amt*100)/100,cat:sh.type==='tr'?'':sh.cat,acc:sh.acc,to:sh.type==='tr'?sh.to:undefined,note:sh.note.trim(),date:sh.date||today()};
const mk2=o.date.slice(0,7),pb=o.type==='out'?S.bud.filter(b=>b.cat===''||b.cat===o.cat).map(b=>[b,spent(b.cat,mk2)]):[];
let tx;if(sh.id){tx=S.tx.find(t=>t.id===sh.id);Object.assign(tx,o)}else{tx=Object.assign({id:Date.now()},o);S.tx.push(tx)}
if(sh.pend)delete tx.pend;
if(sh.rep!=='none'&&!(sh.rid&&S.rec.some(r=>r.id===sh.rid))){const p=sh.rep==='custom'?[Math.max(1,parseInt(sh.rn)||1),sh.ru]:RV[sh.rep];const r={id:Date.now()+1,type:o.type,amt:o.amt,cat:o.cat,acc:o.acc,to:o.to,note:o.note,date:o.date,n:p[0],u:p[1],k:1,auto:!!sh.rauto};S.rec.push(r);tx.rid=r.id;genRec()}
if(pb.length){const w=[];pb.forEach(q=>{const b=q[0],a=q[1]/b.amt*100,z=spent(b.cat,mk2)/b.amt*100,n=b.cat||'todos los gastos';if(z>=100&&a<100)w.push('Te pasaste del presupuesto de '+n+'.');else if(z>=80&&z<100&&a<80)w.push('Vas al '+Math.round(z)+'% del presupuesto de '+n+'.')});toast=w.join(' ')}
sh=null;save();render();return true}
if(a==='shdel'){if(!sh.armed){sh.armed=true;shDraw();return true}S.tx=S.tx.filter(t=>t.id!==sh.id);sh=null;save();render();return true}
if(a==='fixopen'){sh={k:'fix',acc:facc==='all'?S.accs[0].id:facc,real:'',note:''};shDraw();return true}
if(a==='fixsave'){
if(sh.id){const x=S.tx.find(t=>t.id===sh.id);x.note=sh.note.trim();x.date=sh.date||x.date;sh=null;save();render();return true}
const real=parseFloat(sh.real);if(isNaN(real)){sh.msg='Escribe el saldo real de la cuenta.';shDraw();return true}
const d=Math.round((real-accBal(sh.acc))*100)/100;
if(d===0){sh.msg='El saldo ya coincide, no hace falta corregir.';shDraw();return true}
S.tx.push({id:Date.now(),type:'adj',amt:d,cat:'',acc:sh.acc,note:sh.note.trim(),date:today()});
toast='Saldo de '+an(sh.acc)+' corregido: '+(d>0?'+':'-')+money(Math.abs(d))+'. Ahora es '+mn(real)+'.';
sh=null;save();render();return true}
if(a==='fixdel'){if(!sh.armed){sh.armed=true;shDraw();return true}S.tx=S.tx.filter(t=>t.id!==sh.id);sh=null;save();render();return true}
if(a==='menuopen'){sh={k:'menu'};shDraw();return true}
if(a==='shlayout'){sh={k:'layout'};shDraw();return true}
if(a==='lyup'||a==='lydn'){const L=layout(),i=L.indexOf(el.dataset.k),j=a==='lyup'?i-1:i+1;if(j<0||j>=L.length)return true;const t=L[i];L[i]=L[j];L[j]=t;S.set.fo=L;save();keepRender();return true}
if(a==='lyvis'){const k=el.dataset.k,H=(S.set.fh||[]).slice(),i=H.indexOf(k);if(i<0)H.push(k);else H.splice(i,1);S.set.fh=H;save();keepRender();return true}
if(a==='lyreset'){delete S.set.fo;delete S.set.fh;save();keepRender();return true}
if(a==='shgoals'){sh={k:'goals'};shDraw();return true}
if(a==='goalnew'){sh={k:'goal',n:'',gt:'',gs:'0',gm:''};shDraw();return true}
if(a==='goaledit'){const g=S.goals.find(x=>x.id===id);if(!g)return true;sh={k:'goal',id,n:g.name,gt:String(g.target),gm:''};shDraw();return true}
if(a==='goadd'||a==='gowd'){const g=S.goals.find(x=>x.id===sh.id),m=parseFloat(sh.gm);
if(!(m>0)){sh.msg='Escribe un monto mayor a 0.';shDraw();return true}
if(a==='gowd'&&m>g.saved){sh.msg='Solo hay '+money(g.saved)+' ahorrado.';shDraw();return true}
g.saved=Math.round((g.saved+(a==='goadd'?m:-m))*100)/100;sh.gm='';sh.msg='';save();render();return true}
if(a==='gosave'){const nm=sh.n.trim(),tg=parseFloat(sh.gt);
if(!nm){sh.msg='Escribe un nombre.';shDraw();return true}
if(!(tg>0)){sh.msg='Escribe una meta mayor a 0.';shDraw();return true}
if(sh.id){const g=S.goals.find(x=>x.id===sh.id);g.name=nm;g.target=tg}else S.goals.push({id:Date.now(),name:nm,target:tg,saved:Math.max(0,parseFloat(sh.gs)||0)});
sh={k:'goals'};save();render();return true}
if(a==='godel'){if(!sh.armed){sh.armed=true;shDraw();return true}S.goals=S.goals.filter(x=>x.id!==sh.id);sh={k:'goals'};save();render();return true}
if(a==='gtype'){gtype=v;render();return true}
if(a==='shauto'){sh.rauto=v==='1';shDraw();return true}
if(a==='shrecs'){sh={k:'recs'};shDraw();return true}
if(a==='recedit'){const r=S.rec.find(x=>x.id===id);if(!r)return true;sh={k:'rec',id,amt:String(r.amt),note:r.note||'',rauto:!!r.auto};shDraw();return true}
if(a==='recsave'){const am=parseFloat(sh.amt);if(!(am>0)){sh.msg='Escribe un monto mayor a 0.';shDraw();return true}
const r=S.rec.find(x=>x.id===sh.id);r.amt=Math.round(am*100)/100;r.note=sh.note.trim();r.auto=!!sh.rauto;
S.tx.forEach(x=>{if(x.rid===r.id&&x.pend){x.amt=r.amt;x.note=r.note}});sh={k:'recs'};save();render();return true}
if(a==='recdel'){if(!sh.armed){sh.armed=true;shDraw();return true}S.rec=S.rec.filter(r=>r.id!==sh.id);S.tx=S.tx.filter(x=>!(x.rid===sh.id&&x.pend));sh={k:'recs'};save();render();return true}
if(a==='precon'){const x=S.tx.find(t=>t.id===id);if(x)delete x.pend;save();render();return true}
if(a==='preskip'){S.tx=S.tx.filter(t=>t.id!==id);save();render();return true}
if(a==='shbuds'){sh={k:'buds'};shDraw();return true}
if(a==='budnew'){const f=catsOf('out').find(c=>!S.bud.some(b=>b.cat===c.n));sh={k:'bud',bc:f?f.n:'',ba:''};shDraw();return true}
if(a==='budedit'){const b=S.bud.find(x=>x.id===id);if(!b)return true;sh={k:'bud',id,bc:b.cat,ba:String(b.amt)};shDraw();return true}
if(a==='shbcat'){sh.bc=el.dataset.n;shDraw();return true}
if(a==='budsave'){const am=parseFloat(sh.ba);
if(!(am>0)){sh.msg='Escribe un límite mayor a 0.';shDraw();return true}
if(S.bud.some(b=>b.cat===sh.bc&&b.id!==sh.id)){sh.msg='Ya hay un presupuesto para esa categoría.';shDraw();return true}
const o={cat:sh.bc,amt:Math.round(am*100)/100};if(sh.id)Object.assign(S.bud.find(b=>b.id===sh.id),o);else S.bud.push(Object.assign({id:Date.now()},o));
sh={k:'buds'};save();render();return true}
if(a==='buddel'){if(!sh.armed){sh.armed=true;shDraw();return true}S.bud=S.bud.filter(b=>b.id!==sh.id);sh={k:'buds'};save();render();return true}
if(a==='toastx'){toast='';render();return true}
if(a==='faccsel'){facc=v==='all'?'all':Number(v);render();return true}
if(a==='shacc'){sh.acc=id;if(sh.to===id)sh.to=null;shDraw();return true}
if(a==='shto'){sh.to=id;shDraw();return true}
if(a==='shaccs'){sh={k:'accs'};shDraw();return true}
if(a==='accnew'){sh={k:'acc',t:'bank',n:'',e:'🏦',c:COL[3],i:'0'};shDraw();return true}
if(a==='accedit'){const x=S.accs.find(c=>c.id===id);sh={k:'acc',id,t:x.t,n:x.n,e:x.e,c:x.c,i:String(x.init)};shDraw();return true}
if(a==='shatype'){sh.t=v;sh.e={cash:'💵',bank:'🏦',card:'💳'}[v];shDraw();return true}
if(a==='accsave'){const nm=sh.n.trim();
if(!nm){sh.msg='Escribe un nombre.';shDraw();return true}
if(S.accs.some(c=>c.n.toLowerCase()===nm.toLowerCase()&&c.id!==sh.id)){sh.msg='Ya existe una cuenta con ese nombre.';shDraw();return true}
const o={n:nm,e:sh.e,c:sh.c,t:sh.t,init:parseFloat(sh.i)||0};
if(sh.id)Object.assign(S.accs.find(c=>c.id===sh.id),o);else S.accs.push(Object.assign({id:Date.now()},o));
sh={k:'accs'};save();render();return true}
if(a==='accdel'){const u=x=>x.acc===sh.id||x.to===sh.id;
if(S.accs.length<2){sh.msg='Debes tener al menos una cuenta.';shDraw();return true}
if(S.tx.some(u)||S.rec.some(u)){sh.msg='Esta cuenta tiene movimientos, no se puede eliminar.';shDraw();return true}
if(!sh.armed){sh.armed=true;shDraw();return true}
S.accs=S.accs.filter(c=>c.id!==sh.id);if(facc===sh.id)facc='all';sh={k:'accs'};save();render();return true}
if(a==='shcats'){sh={k:'cats'};shDraw();return true}
if(a==='catnew'){sh={k:'cat',t:'out',n:'',e:EMO[0],c:COL[0]};shDraw();return true}
if(a==='catedit'){const c=S.cats.find(c=>c.id===id);sh={k:'cat',id,t:c.t,n:c.n,e:c.e,c:c.c};shDraw();return true}
if(a==='shctype'){sh.t=v;shDraw();return true}
if(a==='shemo'){sh.e=v;shDraw();return true}
if(a==='shcol'){sh.c=v;shDraw();return true}
if(a==='catsave'){const nm=sh.n.trim();
if(!nm){sh.msg='Escribe un nombre.';shDraw();return true}
if(S.cats.some(c=>c.n.toLowerCase()===nm.toLowerCase()&&c.t===sh.t&&c.id!==sh.id)){sh.msg='Ya existe una categoría con ese nombre.';shDraw();return true}
if(sh.id){const c=S.cats.find(c=>c.id===sh.id);S.tx.concat(S.rec).forEach(x=>{if(x.type===c.t&&x.cat===c.n)x.cat=nm});S.bud.forEach(b=>{if(c.t==='out'&&b.cat===c.n)b.cat=nm});Object.assign(c,{n:nm,e:sh.e,c:sh.c})}else S.cats.push({id:Date.now(),n:nm,e:sh.e,c:sh.c,t:sh.t});
sh={k:'cats'};save();render();return true}
if(a==='catdel'){if(!sh.armed){sh.armed=true;shDraw();return true}const dc=S.cats.find(c=>c.id===sh.id);if(dc&&dc.t==='out')S.bud=S.bud.filter(b=>b.cat!==dc.n);S.cats=S.cats.filter(c=>c.id!==sh.id);sh={k:'cats'};save();render();return true}
return false}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sh){sh=null;shDraw()}});

const MOM=[['m','Mañana','Mañana'],['t','Tarde','Tarde'],['n','Noche','Noche'],['','Todo el día','Libre']];
const WS={fin:{off:0,sel:null},hab:{off:0,sel:null}};
const canEd=k=>k<=dk()&&(k===dk()||S.set.pastedit!==false);
function wkBar(s,color,right,stFn,legend){
const W=WS[s],n=new Date(),t0=dk(n),mon=new Date(n);mon.setDate(n.getDate()-((n.getDay()+6)%7)+W.off*7);
const sun=new Date(mon);sun.setDate(mon.getDate()+6);if(!W.sel)W.sel=t0;
const fm=d=>d.toLocaleDateString('es-EC',{day:'numeric',month:'short'});
const cells=[1,2,3,4,5,6,0].map((d,i)=>{const dt=new Date(mon);dt.setDate(mon.getDate()+i);const k=dk(dt);return `<button class="dc ${stFn(k,dt)} ${k===t0?'now':''} ${k===W.sel?'sel':''}" data-act="dsel" data-s="${s}" data-k="${k}" aria-label="${DAYS[d]} ${dt.getDate()}"><span>${DAYA[d]}</span><b>${dt.getDate()}</b></button>`}).join('');
return `<div class="card wk"><div class="wkh"><b>Semana ${isoWeek(mon)}</b><span style="color:${color}">${right(mon)}</span></div><div class="wnav"><button class="x" data-act="wkx" data-s="${s}" data-v="-1" aria-label="Semana anterior">‹</button><span class="mute">${W.off===0?'Esta semana':fm(mon)+' al '+fm(sun)}</span><button class="x" data-act="wkx" data-s="${s}" data-v="1" aria-label="Semana siguiente">›</button></div><div class="dstrip">${cells}</div><div class="lg">${legend}</div></div>`}
const txBtn=(x,ed)=>{const tr=x.type==='tr',ad=x.type==='adj',c=tr?{e:'↔️',c:'#868e96'}:ad?{e:'⚖️',c:'#868e96'}:catOf(x),tt=ad?(x.note||'Corrección de saldo'):tr?(x.note||an(x.acc)+' → '+an(x.to)):(x.note||x.cat),ef=eff(x);
return (ed?`<button class="tr" data-act="txedit" data-id="${x.id}">`:'<div class="tr" style="cursor:default">')+`<span class="ci" style="background:${c.c}2e">${c.e}</span><span class="grow"><b>${esc(tt)}</b><span class="mute">${esc(ad?'Corrección':tr?'Transferencia':x.cat)}</span></span><b class="${x.type==='in'||(ad&&x.amt>0)?'pos':x.type==='out'||(ad&&x.amt<0)?'neg':''}">${ef>0?'+':ef<0?'-':''}${money(Math.abs(x.amt))}</b>`+(ed?'</button>':'</div>')};
function finWeekHTML(){
const t0=dk(),mv=k=>S.tx.filter(x=>!x.pend&&x.date===k&&(facc==='all'||x.acc===facc||x.to===facc));
const bar=wkBar('fin','var(--c3)',mon=>{let g=0;for(let i=0;i<7;i++){const q=new Date(mon);q.setDate(mon.getDate()+i);g+=mv(dk(q)).filter(x=>x.type==='out').reduce((a,x)=>a+x.amt,0)}return 'Gastos: '+money(g)},k=>mv(k).length?'dot':'','<i></i>Con movimientos');
const k=WS.fin.sel,L=mv(k).sort((a,b)=>b.id-a.id),ing=L.filter(x=>x.type==='in').reduce((a,x)=>a+x.amt,0),gas=L.filter(x=>x.type==='out').reduce((a,x)=>a+x.amt,0),ed=canEd(k);
return bar+`<div class="card"><h2 style="margin:0 0 4px;text-transform:capitalize">${dayLbl(k)}</h2><div class="mute" style="margin-bottom:6px">Ingresos <b class="pos">${money(ing)}</b> · Gastos <b class="neg">${money(gas)}</b></div>${L.length?L.map(x=>txBtn(x,ed)).join(''):'<p class="mute" style="margin:0">No hay movimientos este día.</p>'}${k<t0&&!ed?'<p class="mute" style="margin:8px 0 0">La edición de días anteriores está desactivada en Ajustes.</p>':''}${k<=t0?`<button class="btn alt full" style="margin-top:8px" data-act="txnew" data-k="${k}">Agregar movimiento a este día</button>`:''}</div>`}
function habWeekHTML(){
const t0=dk(),due=k=>S.habits.filter(x=>hDue(x,pd(k)));
const st=k=>{if(k>t0)return'';const L=due(k);if(!L.length)return'';return L.every(x=>hDone(x,k))?'ok':k<t0?'miss':''};
const bar=wkBar('hab','var(--c2)',mon=>{let d=0,t=0;for(let i=0;i<7;i++){const q=new Date(mon);q.setDate(mon.getDate()+i);const k=dk(q);if(k>t0)break;const L=due(k);t+=L.length;d+=L.filter(x=>hDone(x,k)).length}return t?`${d} de ${t} cumplidas`:'Sin rutinas'},st,'<i></i>Todo cumplido<i class="miss"></i>Pendiente');
const k=WS.hab.sel;if(k===t0)return bar;
const L=due(k),ed=canEd(k);
const rows=L.map(x=>{if(x.k==='q'){const rl=!!(x.rel&&x.rel[k]);return `<label class="row"><input type="checkbox" data-act="habrel" data-id="${x.id}" data-k="${k}" ${rl?'checked':''} ${ed?'':'disabled'}><span class="grow"><span class="t">${esc(x.name)}</span><br><span class="mute">${rl?'Recaí este día':'Sin recaída · marca si recaíste'}</span></span></label>`}const on=hDone(x,k),au=!x.done[k]&&on;return `<label class="row ${on?'done':''}"><input type="checkbox" data-act="habd" data-id="${x.id}" data-k="${k}" ${on?'checked':''} ${(!ed||au)?'disabled':''}><span class="grow"><span class="t">${esc(x.name)}</span><br><span class="mute">${au?'Se marcó sola · ':''}${rTxt(x.r)}</span></span></label>`}).join('');
return bar+`<div class="card"><div class="dh" style="margin:0 0 4px"><h2 style="margin:0;text-transform:capitalize">${dayLbl(k)}</h2><span class="mute">${L.filter(x=>hDone(x,k)).length}/${L.length}</span></div>${rows||'<p class="mute" style="margin:0">No había rutinas programadas este día.</p>'}${k>t0?'<p class="mute" style="margin:8px 0 0">Este día aún no llega.</p>':!ed?'<p class="mute" style="margin:8px 0 0">La edición de días anteriores está desactivada en Ajustes.</p>':''}</div>`}
let hdr=null,hmsg='';
const hasMov=k=>S.tx.some(x=>!x.pend&&x.type!=='adj'&&x.date===k);
const hDue=(h,d)=>!(h.k==='q'&&dk(d)>=dk())&&(!h.cr||dk(d)>=h.cr)&&(!h.r||hit(h.r,d));
const hDone=(h,k)=>h.k==='q'?(k>=(h.cr||'')&&!(h.rel&&h.rel[k])):!!h.done[k]||(h.a==='ent'&&!!S.fin[k])||(h.a==='fin'&&hasMov(k));
const hStreak=h=>{if(h.k==='q'&&h.rel&&h.rel[dk()])return 0;const d=new Date();let n=0;for(let i=0;i<400;i++,d.setDate(d.getDate()-1)){if(hDone(h,dk(d))){n++;continue}if(!hDue(h,d)||i===0)continue;break}return n};
const hTodayList=()=>S.habits.filter(h=>hDue(h,new Date()));
const rTxt=r=>!r?'Todos los días':r.type==='week'?r.days.slice().sort((a,b)=>(a+6)%7-(b+6)%7).map(d=>DAYA[d]).join(', '):r.type==='every'?`Cada ${r.n} ${r.u==='w'?(r.n===1?'semana':'semanas'):(r.n===1?'día':'días')}`:`El día ${r.dom} de cada mes`;
const habBtns=h=>hord?ib('hmove','up','Subir','data-id="'+h.id+'" data-v="-1"')+ib('hmove','down','Bajar','data-id="'+h.id+'" data-v="1"'):ib('hfic','chart','Ver ficha','data-id="'+h.id+'"')+ib('hedit','edit','Editar rutina','data-id="'+h.id+'"')+ib('delhab','trash','Eliminar rutina','data-id="'+h.id+'"','del');
const hq=()=>{const rr=document.getElementById('h-rt');if(rr)hdr.rt=rr.value;if(document.getElementById('h-qg')){hdr.qg=val('h-qg');hdr.qu=val('h-qu')}const t=document.getElementById('h-st');if(t)hdr.st=t.value};
const qStep=g=>g>=100?10:g>=12?5:1;
const habRowQ=h=>{const k=dk(),c=(h.cnt&&h.cnt[k])||0,g=h.q.g,on=hDone(h,k),s=hStreak(h),p=Math.min(100,Math.round(c/g*100));
return `<div class="row ${on?'done':''}"><span class="grow"><span class="t">${esc(h.name)}</span><br><span class="mute">${c} de ${g}${h.q.u?' '+esc(h.q.u):''}${s?` · racha de ${s} ${s===1?'día':'días'}`:''}</span><div class="bar"><i style="width:${p}%"></i></div></span><button class="qb" data-act="hq" data-id="${h.id}" data-v="-1" aria-label="Quitar">−</button><button class="qb" data-act="hq" data-id="${h.id}" data-v="1" aria-label="Sumar">+</button>${habBtns(h)}</div>`};
const MOODS=['😞','🙁','😐','🙂','😄'];
const moodCard=()=>{const k=dk(),m=S.mood[k]||{},wk=[];
for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const e=S.mood[dk(d)];wk.push(`<span style="opacity:${e&&e.m?1:.3}">${e&&e.m?MOODS[e.m-1]:'·'}</span>`)}
const A=[],B=[];Object.keys(S.mood).forEach(q=>{const e=S.mood[q];if(e&&e.m)(S.fin[q]?A:B).push(e.m)});const av=a=>a.reduce((x,y)=>x+y,0)/a.length;
const ins=A.length>=3&&B.length>=3?`<p class="mute" style="margin:10px 0 0">Los días que entrenas, tu ánimo promedia ${av(A).toFixed(1)}; los que no, ${av(B).toFixed(1)}.</p>`:'';
return `<div class="card"><h2>Cierre del día</h2><div class="moods">${MOODS.map((e,i)=>`<button data-act="mood" data-v="${i+1}" aria-pressed="${m.m===i+1}" aria-label="Ánimo ${i+1} de 5">${e}</button>`).join('')}</div><input id="m-note" data-act="mnote" maxlength="140" value="${esc(m.n||'')}" placeholder="¿Qué salió bien hoy?" aria-label="Nota del día"><div class="mute" style="display:flex;justify-content:space-between;margin-top:10px"><span>Últimos 7 días</span><span style="letter-spacing:.15em">${wk.join('')}</span></div>${ins}</div>`};
const moodLine=k=>{const e=S.mood[k];return e&&(e.m||e.n)?`<p class="mute csm">${e.m?MOODS[e.m-1]+' ':''}${esc(e.n||'')}</p>`:''};
const habRow=h=>hord?habOff(h):h.k==='q'?habRowK(h):h.q?habRowQ(h):h.st?habRowS(h):habRow0(h);
let hfic=null,rvo=0,hord=false;
const hBest=h=>{let b=0,r=0;const d=pd(h.cr||dk()),e=dk();for(;dk(d)<=e;d.setDate(d.getDate()+1)){if(!hDue(h,d))continue;if(hDone(h,dk(d))){r++;if(r>b)b=r}else r=0}return b};
const qCard=()=>{const a=S.habits.filter(x=>x.k==='q');return a.length?`<div class="card"><h2>Para dejar</h2>${a.map(x=>hord?habOff(x):habRowK(x)).join('')}</div>`:''};
const habRowK=h=>{const k=dk(),rl=!!(h.rel&&h.rel[k]),s=hStreak(h),b=hBest(h);
return `<div class="row"><span class="grow"><span class="t">${esc(h.name)}</span><br><span class="mute">${rl?'Recaíste hoy · la racha vuelve a 0':s+(s===1?' día':' días')+' sin recaer'+(b>s?' · mejor: '+b:'')+' · hoy se suma al terminar el día'}</span></span><button class="rb" data-act="hrel" data-id="${h.id}">${rl?'Deshacer':'Recaí'}</button>${habBtns(h)}</div>`};
const hLvl=(h,k)=>{if(k>dk())return'cuf';if(!hDue(h,pd(k)))return'cun';if(hDone(h,k))return'cu3';if(h.q){const r=((h.cnt&&h.cnt[k])||0)/h.q.g;return r<=0?'cu0':r<.5?'cu1':'cu2'}return'cu0'};
const habFicha=h=>{const q=h.k==='q',av=a=>a.reduce((x,y)=>x+y,0)/a.length;
const due=n=>{const o=[],d=new Date();for(let i=0;i<n;i++,d.setDate(d.getDate()-1))if(hDue(h,d))o.push([dk(d),d.getDay()]);return o};
const d30=due(30),ok30=d30.filter(x=>hDone(h,x[0])).length,pc=d30.length?Math.round(ok30/d30.length*100):null,s=hStreak(h),b=Math.max(s,hBest(h));
const wd=[0,1,2,3,4,5,6].map(i=>({i,n:0,d:0}));due(91).forEach(x=>{const o=wd[x[1]];o.n++;if(hDone(h,x[0]))o.d++});
const wk=wd.filter(o=>o.n>=3).sort((a,c)=>a.d/a.n-c.d/c.n)[0],pl=n=>/s$/.test(n)?n:n+'s';
const L=[];
if(wk&&wk.d<wk.n)L.push(q?'Tu día más difícil: '+DAYS[wk.i].toLowerCase()+' ('+(wk.n-wk.d)+' recaídas en 13 semanas).':'Sueles fallar más los '+pl(DAYS[wk.i].toLowerCase())+' ('+Math.round(wk.d/wk.n*100)+'% cumplido).');
else if(d30.length>=7)L.push(q?'Sin recaídas en los últimos 91 días.':'Sin un día flojo marcado: vas parejo toda la semana.');
if(h.q&&d30.length){const t=d30.reduce((x,y)=>x+((h.cnt&&h.cnt[y[0]])||0),0)/d30.length;L.push('Promedio de '+t.toFixed(1)+(h.q.u?' '+esc(h.q.u):'')+' por día (meta '+h.q.g+').')}
const A=[],B=[];Object.keys(S.mood).forEach(k=>{const e=S.mood[k];if(e&&e.m&&hDue(h,pd(k)))(hDone(h,k)?A:B).push(e.m)});
if(A.length>=3&&B.length>=3)L.push('Los días que '+(q?'no recaes':'cumples')+', tu ánimo promedia '+av(A).toFixed(1)+'; los otros, '+av(B).toFixed(1)+'.');
const m0=new Date();m0.setDate(m0.getDate()-((m0.getDay()+6)%7)-84);let cells='';for(let i=0;i<91;i++){const d=new Date(m0);d.setDate(m0.getDate()+i);const k=dk(d);cells+=`<i class="cu ${hLvl(h,k)}" title="${k}"></i>`}
const sw=(b,t)=>`<span><i style="background:${b}"></i> ${t}</span>`;
return `<div class="mnav"><button class="btn alt" data-act="hficx">‹ Rutinas</button></div><h1>${esc(h.name)}</h1><p class="sub">${q?'Hábito para dejar':rTxt(h.r)}${h.q?' · meta '+h.q.g+(h.q.u?' '+esc(h.q.u):''):''}</p>
<div class="card"><div class="rsum" style="margin-top:0"><div><b>${s}</b><span>Racha actual</span></div><div><b>${b}</b><span>Mejor racha</span></div><div><b>${pc===null?'—':pc+'%'}</b><span>Últimos 30 días</span></div></div></div>
${h.st?`<div class="card"><h2>Pasos</h2>${h.st.map((p,i)=>`<p class="mute" style="margin:0 0 4px">${i+1}. ${esc(p.n)}${p.m?' · '+p.m+' min':''}</p>`).join('')}</div>`:''}
<div class="card"><h2>Últimas 13 semanas</h2><div class="hmg">${cells}</div><div class="lg" style="justify-content:center;gap:12px;flex-wrap:wrap;margin-top:10px">${sw('color-mix(in srgb,var(--ink) 8%,var(--card))',q?'Recaída':'Fallada')}${h.q?sw('color-mix(in srgb,var(--acc) 28%,var(--card))','Parcial'):''}${sw('var(--acc)','Cumplida')}<span><i style="background:transparent;border:1px dashed var(--mute)"></i> No tocaba</span></div></div>
${L.length?`<div class="card"><h2>Lo que muestran tus datos</h2>${L.map(x=>`<p class="mute" style="margin:0 0 6px">${x}</p>`).join('')}</div>`:''}
<div class="grid"><button class="btn alt" data-act="hcal" data-id="${h.id}">Ver en el calendario</button><button class="btn alt" data-act="hedit" data-id="${h.id}">Editar</button></div>`};
const revCard=()=>{const w=weekSum(rvo),pw=weekSum(rvo-1),t0=dk(),mk=dk(w.mon),sn=new Date(w.mon);sn.setDate(w.mon.getDate()+6);
const fm=d=>d.toLocaleDateString('es-EC',{day:'numeric',month:'short'});
const st=S.habits.map(h=>{let n=0,d=0;for(let i=0;i<7;i++){const q=new Date(w.mon);q.setDate(w.mon.getDate()+i);const k=dk(q);if(k>t0)break;if(hDue(h,q)){n++;if(hDone(h,k))d++}}return{h,n,p:n?d/n:0,d}}).filter(x=>x.n>0);
const best=st.slice().sort((a,b)=>b.p-a.p||b.n-a.n)[0],worst=st.slice().sort((a,b)=>a.p-b.p||b.n-a.n)[0];
const pc=w.ht?Math.round(w.hd/w.ht*100):null,pp=pw.ht?Math.round(pw.hd/pw.ht*100):null,ms=[];
for(let i=0;i<7;i++){const q=new Date(w.mon);q.setDate(w.mon.getDate()+i);const e=S.mood[dk(q)];if(e&&e.m)ms.push(e.m)}
const am=ms.length?(ms.reduce((x,y)=>x+y,0)/ms.length).toFixed(1):'—',pn=S.rev[dk(pw.mon)],L=[];
if(st.length>1&&best.p>0)L.push('Tu mejor rutina: '+esc(best.h.name)+' ('+Math.round(best.p*100)+'%).');
if(st.length>1&&worst.p<1&&worst!==best)L.push('Para mejorar: '+esc(worst.h.name)+' ('+Math.round(worst.p*100)+'%).');
if(pc!==null&&pp!==null&&pc!==pp)L.push((pc>pp?'▲ ':'▼ ')+Math.abs(pc-pp)+' puntos '+(pc>pp?'más':'menos')+' que la semana anterior.');
if(pn&&rvo===0)L.push('Tu ajuste de la semana pasada: «'+esc(pn)+'»');
return `<div class="card"><h2 style="margin:0">Revisión de la semana</h2><div class="wnav"><button class="x" data-act="rvnav" data-v="-1" aria-label="Semana anterior">‹</button><span class="mute">${rvo===0?'Esta semana, hasta hoy':fm(w.mon)+' al '+fm(sn)}</span><button class="x" data-act="rvnav" data-v="1" aria-label="Semana siguiente" ${rvo===0?'disabled':''}>›</button></div><div class="rsum" style="margin-top:6px"><div><b>${pc===null?'—':pc+'%'}</b><span>Rutinas</span></div><div><b>${w.es?w.ed+'/'+w.es:'—'}</b><span>Entrenos</span></div><div><b>${am}</b><span>Ánimo (1 a 5)</span></div></div>${L.map(x=>`<p class="mute" style="margin:10px 0 0">${x}</p>`).join('')}<p class="mute" style="margin:12px 0 0">¿Qué ajustarías para la próxima semana?</p><input class="rvin" data-act="rvnote" data-k="${mk}" maxlength="200" value="${esc(S.rev[mk]||'')}" placeholder="Una frase para tu yo de la próxima semana" aria-label="Ajuste para la próxima semana"></div>`};
const habRowS=h=>{const k=dk(),on=hDone(h,k),s=hStreak(h),t=h.st.reduce((a,x)=>a+x.m,0);
return `<div class="row ${on?'done':''}"><span class="grow"><span class="t">${esc(h.name)}</span><br><span class="mute">${on?'Hecha hoy · ':''}${h.st.length} ${h.st.length===1?'paso':'pasos'}${t?' · ~'+t+' min':''}${s?` · racha de ${s} ${s===1?'día':'días'}`:''}</span></span>${on?`<button class="gb alt" data-act="hundo" data-id="${h.id}">Deshacer</button>`:`<button class="gb" data-act="hgo" data-id="${h.id}">▶ Empezar</button>`}${habBtns(h)}</div>`};
let G=null,gT=null,gW=null;
const gFmt=ms=>{const t=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
const gKey=e=>{if(e.key==='Escape')gEnd()};
const gEnd=()=>{clearInterval(gT);gT=null;if(gW){try{gW.release()}catch(x){}gW=null}const o=document.getElementById('gm');if(o)o.remove();document.removeEventListener('keydown',gKey);G=null;render()};
const gTick=()=>{if(!G||G.pause||!G.end)return;const l=G.end-Date.now(),el=document.getElementById('gmt');if(el)el.textContent=l>0?gFmt(l):'¡Tiempo!';if(l<=0){clearInterval(gT);gT=null;G.end=0;G.fin=true;try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(x){}const b=document.querySelector('#gm [data-g=next]'),p=document.querySelector('#gm [data-g=pause]');if(b)b.classList.add('pulse');if(p)p.remove()}};
const gStep=()=>{clearInterval(gT);gT=null;const st=G.h.st[G.i];G.fin=false;G.pause=false;G.end=0;if(st.m){G.left=st.m*60000;G.end=Date.now()+G.left;gT=setInterval(gTick,250)}gDraw()};
const gClick=e=>{const b=e.target.closest('[data-g]');if(!b||!G)return;const a=b.dataset.g;
if(a==='exit'){gEnd();return}
if(a==='pause'){if(G.fin)return;if(G.pause){G.pause=false;G.end=Date.now()+G.left;gT=setInterval(gTick,250)}else{G.left=Math.max(0,G.end-Date.now());G.pause=true;clearInterval(gT);gT=null}gDraw();return}
if(a==='next'||a==='skip'){if(a==='next')G.ok++;if(G.i<G.h.st.length-1){G.i++;gStep()}else{clearInterval(gT);gT=null;if(G.ok){G.h.done[dk()]=true;save()}G.done=true;gDraw()}}};
const gDraw=()=>{let o=document.getElementById('gm');if(!o){o=document.createElement('div');o.id='gm';o.className='gm';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Rutina guiada');o.onclick=gClick;document.body.appendChild(o)}
const h=G.h,n=h.st.length;
if(G.done){o.innerHTML=`<div class="gmc"><p class="gmk">${esc(h.name)}</p><h1 class="gmt">${G.ok?'¡Rutina completa!':'Rutina sin marcar'}</h1><p class="mute" style="margin:0">${G.ok?'Se marcó como hecha hoy.':'Saltaste todos los pasos, así que no se marcó.'}</p><div class="gmb"><button class="gb" data-g="exit">Cerrar</button></div></div>`;o.querySelector('[data-g=exit]').focus();return}
const s=h.st[G.i],last=G.i===n-1,tm=G.fin?'¡Tiempo!':gFmt(G.pause?G.left:G.end?G.end-Date.now():0);
o.innerHTML=`<div class="gmc"><p class="gmk">${esc(h.name)} · Paso ${G.i+1} de ${n}</p><div class="gmbar"><i style="width:${Math.round(G.i/n*100)}%"></i></div><h1 class="gmt">${esc(s.n)}</h1>${s.m?`<div class="gmtime" id="gmt">${tm}</div>`:''}<div class="gmb"><button class="gb${G.fin?' pulse':''}" data-g="next">${last?'Terminar':'Listo, siguiente'}</button>${s.m&&!G.fin?`<button class="gb alt" data-g="pause">${G.pause?'Reanudar':'Pausar'}</button>`:''}<button class="gb alt" data-g="skip">Saltar</button></div><button class="gl" data-g="exit">Salir</button></div>`;
o.querySelector('[data-g=next]').focus()};
const habRow0=h=>{const k=dk(),on=hDone(h,k),au=!h.done[k]&&on,s=hStreak(h);return `<label class="row ${on?'done':''}"><input type="checkbox" data-act="hab" data-id="${h.id}" ${on?'checked':''} ${au?'disabled':''}><span class="grow"><span class="t">${esc(h.name)}</span><br><span class="mute">${au?'Se marcó sola · ':''}${rTxt(h.r)}${h.rt?' · 🔔 '+h.rt:''}${s?` · racha de ${s} ${s===1?'día':'días'}`:''}</span></span>${habBtns(h)}</label>`};
const habOff=h=>`<div class="row"><span class="grow"><span class="t">${esc(h.name)}</span><br><span class="mute">${rTxt(h.r)}</span></span>${habBtns(h)}</div>`;
function habForm(){const d=hdr,ty=d.type;
const fld=ty==='week'?`<div class="chips">${[1,2,3,4,5,6,0].map(x=>`<button class="chip ${d.days.includes(x)?'on':''}" data-act="hday" data-d="${x}" aria-label="${DAYS[x]}">${DAYA[x].slice(0,2)}</button>`).join('')}</div>`
:ty==='every'?`<div class="grid"><input id="h-n" type="number" min="1" max="60" value="${d.n}" aria-label="Cada cuánto"><select data-act="hu" aria-label="Unidad"><option value="d" ${d.u==='d'?'selected':''}>días</option><option value="w" ${d.u==='w'?'selected':''}>semanas</option></select></div>`
:ty==='month'?`<input id="h-dom" type="number" min="1" max="31" value="${d.dom}" aria-label="Día del mes">`:'';
const opt=(arr,v)=>arr.map(o=>`<option value="${o[0]}" ${v===o[0]?'selected':''}>${o[1]}</option>`).join('');
return `<div class="card"><h2>${d.id?'Editar rutina':'Nueva rutina'}</h2><input id="h-name" data-act="hnamechg" value="${esc(d.name)}" placeholder="Por ejemplo: Estirar 10 min" maxlength="50" aria-label="Nombre">
<div class="seg" style="margin:12px 0 0"><button data-act="hkind" data-v="d" aria-pressed="${d.k!=='q'}">Quiero hacer</button><button data-act="hkind" data-v="q" aria-pressed="${d.k==='q'}">Quiero dejar</button></div>
${d.k==='q'?'<p class="mute" style="margin:0 0 4px;font-size:.85rem">Cuenta los días sin recaer. Cada día se suma solo al terminar; si recaes, toca Recaí (también en días anteriores).</p>':`<p class="mute" style="margin:12px 0 6px">Meta con cantidad (opcional)</p><div class="grid"><input id="h-qg" type="number" min="1" max="9999" inputmode="numeric" placeholder="Ej: 8" value="${esc(String(d.qg||''))}" aria-label="Meta"><input id="h-qu" maxlength="14" placeholder="vasos, minutos…" value="${esc(d.qu||'')}" aria-label="Unidad"></div><p class="mute" style="margin:0 0 4px;font-size:.8rem">Déjalo vacío para una rutina de sí o no. No aplica si se marca sola.</p>
<p class="mute" style="margin:12px 0 6px">Pasos en orden (opcional)</p><textarea id="h-st" rows="4" maxlength="700" placeholder="Tomar agua&#10;Estirar (5)&#10;Planificar el día (3)" aria-label="Pasos">${esc(d.st||'')}</textarea><p class="mute" style="margin:4px 0 4px;font-size:.8rem">Un paso por línea; el tiempo en minutos va entre paréntesis. Con pasos se ignora la meta con cantidad.</p>`}
<p class="mute" style="margin:12px 0 6px">Momento del día</p><div class="seg s4">${MOM.map(m=>`<button data-act="hw" data-v="${m[0]}" aria-pressed="${d.w===m[0]}">${m[2]}</button>`).join('')}</div>
${d.k==='q'?'':`<p class="mute" style="margin:6px 0">Se repite</p><select data-act="htype" aria-label="Frecuencia">${opt([['daily','Todos los días'],['week','Días de la semana'],['every','Cada cierto tiempo'],['month','Cada mes']],ty)}</select><div style="margin-top:8px">${fld}</div>
<p class="mute" style="margin:12px 0 6px">Avisar a las (opcional)</p><input id="h-rt" type="time" value="${esc(d.rt||'')}" aria-label="Hora del aviso"><p class="mute" style="margin:12px 0 6px">Marcar automáticamente</p><select data-act="hauto" aria-label="Marcar automáticamente">${opt([['','No, la marco yo'],['ent','Al cumplir mi entrenamiento de hoy'],['fin','Al registrar un movimiento en Finanzas']],d.a)}</select>`}
${hmsg?`<p class="mute neg" style="margin:8px 0 0">${hmsg}</p>`:''}
<div class="grid" style="margin-top:12px"><button class="btn" data-act="hsave">Guardar</button><button class="btn alt" data-act="hcancel">Cancelar</button></div></div>`}
function viewHab(){
if(hfic){const fh=S.habits.find(x=>x.id===hfic);if(fh)return habFicha(fh);hfic=null}
const n=new Date(),k=dk(n),L=hTodayList(),dn=L.filter(x=>hDone(x,k)).length,off=S.habits.filter(x=>x.k!=='q'&&!hDue(x,n));
const grp=m=>{const a=L.filter(x=>x.w===m[0]);if(!a.length)return'';const d=a.filter(x=>hDone(x,k)).length;return `<div class="card"><div class="dh" style="margin:0 0 4px"><h2 style="margin:0">${m[1]}</h2><span class="mute">${d}/${a.length}</span></div>${a.map(habRow).join('')}</div>`};
const sug=[['ent','Entrenar','Se marca sola al cumplir tu entrenamiento'],['fin','Registrar mis gastos','Se marca sola al anotar un movimiento']].filter(s=>!S.habits.some(x=>x.a===s[0]));
const pct=L.length?dn/L.length*100:0,more=qCard()+moodCard()+revCard()+(off.length?`<div class="card"><h2>No tocan hoy</h2>${off.map(habOff).join('')}</div>`:'')+(sug.length&&!hdr?`<div class="card"><h2>Sugerencias</h2>${sug.map(s=>`<button class="btn alt full" style="margin-bottom:8px;text-align:left" data-act="hsug" data-v="${s[0]}">${s[1]}<br><span class="mute" style="font-weight:400">${s[2]}</span></button>`).join('')}</div>`:'');
return `${habWeekHTML()}<div class="card hsum"><div class="fring sm${L.length?'':' nul'}" style="--g:${pct.toFixed(0)};--a:var(--c2);--b:var(--line)"><div><b>${dn}/${L.length}</b></div></div><div class="grow"><b>${L.length&&dn===L.length?'¡Todo listo hoy!':dn+' de '+L.length+' para hoy'}</b><span class="mute">${S.habits.length} rutinas en total</span></div>${hdr?'':`<button class="ib" data-act="hnew" aria-label="Nueva rutina" title="Nueva rutina">+</button>${S.habits.length>1?`<button class="ib" data-act="hord" aria-label="Ordenar" title="${hord?'Listo':'Ordenar'}" aria-pressed="${!!hord}">⇅</button>`:''}`}</div>${hdr?habForm():`<div class="seg ftabs"><button data-hsub="hoy" aria-pressed="${hsub==='hoy'}">Hoy</button><button data-hsub="mas" aria-pressed="${hsub==='mas'}">Estado y más</button></div>${hsub==='hoy'?MOM.map(grp).join('')+(S.habits.length&&!L.length?'<div class="card"><p class="mute" style="margin:0">Hoy no tienes rutinas programadas.</p></div>':''):more}`}`}

let tut=null,tnote='';
const TUT={
habitos:[['Rutinas','Aquí organizas lo que haces cada día. Cada rutina tiene un momento del día y puede repetirse como tú quieras.',null],
['Nueva rutina','Elige el momento (mañana, tarde o noche), cada cuánto se repite y, si quieres, que se marque sola al cumplir tu entrenamiento o al anotar un movimiento en Finanzas.','[data-act="hnew"]'],
['Tu lista de hoy','Solo aparecen las que tocan hoy, agrupadas por momento. Las demás quedan en "No tocan hoy". La racha cuenta solo los días que te tocaba.',null]],
hoy:[['¡Bienvenido a Mi día!','Aquí organizas tu día: entrenamientos, rutinas y finanzas. Todo se guarda en este dispositivo. Te muestro lo básico en un minuto.',null],
['Tu pantalla de inicio','Aquí ves el saludo, la hora y un resumen de lo que toca hoy, como tu entrenamiento y tus rutinas.',null],
['Barra lateral','Con los iconos del costado cambias de sección: Entreno, Rutinas y Finanzas. La sección donde estás aparece marcada.','#nav'],
['Ajustes','Con este botón cambias el tema, la paleta de colores y la moneda, haces respaldos y puedes volver a ver estos tutoriales.','.topbtns [data-go="ajustes"]']],
entreno:[['Entrenamientos','Aquí ves tu semana y los ejercicios que te tocan hoy. Cada entrenamiento sale de una plantilla que tú creas.',null],
['Tu semana','Cada día muestra si entrenaste o no, y se cuenta tu racha. Toca un día para ver qué plantillas le tocan.','.wk'],
['Ejercicios de hoy','Marca cada serie cuando la termines. Si hoy tienes varias plantillas, la app te deja elegir cuál hacer.','#today'],
['Plantillas','Con el botón + de arriba a la derecha creas plantillas, como Empuje o Piernas, y eliges cuándo se repiten: días fijos de la semana, cada cierto tiempo, cada mes o una fecha.','.plus']],
finanzas:[['Finanzas','Aquí llevas tus ingresos, gastos, cuentas, presupuestos y metas de ahorro. Te muestro cómo moverte.',null],
['Cambia de mes','Con los botones Anterior y Siguiente ves cualquier mes. Todo lo de la pantalla se ajusta al mes que elijas.','.mnav'],
['Tus cuentas','Filtra por cuenta o mira todas juntas. El botón Cuentas sirve para crear efectivo, banco o tarjeta con su saldo inicial.','[aria-label="Cuentas"]'],
['Balance del mes','Ves tus ingresos, tus gastos y tu saldo. Si el saldo de la app no coincide con el real, usa Corregir saldo.','[data-act="fixopen"]|card'],
['Botón + Agregar','Es el único botón flotante y te sigue al bajar. Al tocarlo se abre un menú: arriba está Nuevo movimiento (gasto, ingreso o transferencia, con teclado grande y repetición). Más abajo creas metas y presupuestos, administras cuentas, categorías y pagos recurrentes, corriges el saldo y ordenas o escondes las tarjetas de esta pantalla.','.fab'],
['Listo','Las tarjetas de presupuestos, metas y próximos pagos aparecen cuando creas las primeras. Puedes volver a ver este tutorial desde Ajustes.',null]]};
const tutClear=()=>{const o=document.getElementById('tut');if(o)o.remove();document.querySelectorAll('.tuthl').forEach(e=>{e.classList.remove('tuthl');if(e.dataset.tp){e.style.position='';delete e.dataset.tp}})};
function tutDraw(){tutClear();if(!tut)return;const st=TUT[tut.k],s=st[tut.i],n=st.length,last=tut.i===n-1;
let el=null;if(s[2]){const q=s[2].split('|');el=document.querySelector(q[0]);if(el&&q[1]==='card')el=el.closest('.card')||el}
if(el){if(getComputedStyle(el).position==='static'){el.style.position='relative';el.dataset.tp='1'}el.classList.add('tuthl');el.scrollIntoView({block:'center',behavior:'instant'})}
const low=el&&el.getBoundingClientRect().top>innerHeight*.5;
const o=document.createElement('div');o.id='tut';
o.innerHTML=`<div class="tutblk ${el?'':'d'}"></div><div class="tutcard ${low?'t':'b'}" role="dialog" aria-modal="true" aria-labelledby="tut-t"><div class="mute">Paso ${tut.i+1} de ${n}</div><h2 id="tut-t" style="margin:4px 0">${s[0]}</h2><p style="margin:0 0 12px">${s[1]}</p><div class="grid">${tut.i?'<button class="btn alt" data-tut="back">Atrás</button>':'<button class="btn alt" data-tut="skip">Omitir</button>'}<button class="btn" data-tut="next">${last?'Listo':'Siguiente'}</button></div>${tut.i&&!last?'<button class="btn alt full" style="margin-top:8px" data-tut="skip">Omitir tutorial</button>':''}</div>`;
document.body.appendChild(o);o.querySelector('[data-tut="next"]').focus({preventScroll:true})}
function tutAct(a){if(!tut)return;
if(a==='next'&&tut.i<TUT[tut.k].length-1){tut.i++;tutDraw();return}
if(a==='back'&&tut.i>0){tut.i--;tutDraw();return}
if(a==='skip'||a==='next'){S.tutSeen[tut.k]=true;tut=null;save();tutClear()}}
function tutSync(){if((typeof authUnlocked!=='undefined'&&!authUnlocked)||(typeof L!=='undefined'&&L)){tut=null;tutClear();return}if(tab!=='ajustes')tnote='';
if(tut&&tut.k!==tab){tut=null;tutClear()}
if(!tut&&TUT[tab]&&!S.tutSeen[tab]&&!(tab==='entreno'&&mg)&&!sh)tut={k:tab,i:0};
if(tut)tutDraw()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tut]');if(b)tutAct(b.dataset.tut)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tut)tutAct('skip')});
const NUTAB=['nutricion','Nutrición','#7048e8','<path d="M12 8c-2-2-6-1-6 4 0 4 3 8 6 8s6-4 6-8c0-5-4-6-6-4zM12 8c0-2 1-4 3-5"/>','Nutrición'];
let nd=null,nmsg='';
const nutRecent=()=>{const seen={},o=[];Object.keys(S.nut.log).sort().reverse().forEach(k=>S.nut.log[k].slice().reverse().forEach(x=>{if(!seen[x.n]){seen[x.n]=1;o.push(x)}}));return o.slice(0,8)};
function viewNut(){const d=nd||today(),L=S.nut.log[d]||[],G=S.nut,T=L.reduce((a,x)=>({k:a.k+x.k,p:a.p+x.p,c:a.c+x.c,f:a.f+x.f}),{k:0,p:0,c:0,f:0});
const pc=G.kcal?Math.min(100,T.k/G.kcal*100):0,R=44,C=2*Math.PI*R,over=G.kcal&&T.k>G.kcal;
const lbl=d===today()?'Hoy':pd(d).toLocaleDateString('es-EC',{weekday:'long',day:'numeric',month:'long'});
const M=[['Proteína','p','var(--c1)'],['Carbos','c','var(--c2)'],['Grasas','f','var(--c3)']];
const rc=nutRecent(),r1=v=>Math.round(v*10)/10;
return `<h1>Nutrición</h1><div class="mnav"><button class="btn alt" data-nut="prev" aria-label="Día anterior">‹</button><b style="text-transform:capitalize">${lbl}</b><button class="btn alt" data-nut="next" aria-label="Día siguiente">›</button></div>
<div class="card"><div class="rowc" style="display:flex;align-items:center;gap:16px"><svg viewBox="0 0 110 110" style="width:120px;height:120px;flex:none" role="img" aria-label="Calorías ${Math.round(T.k)} de ${G.kcal}"><circle cx="55" cy="55" r="${R}" fill="none" stroke="var(--line)" stroke-width="10"/><circle cx="55" cy="55" r="${R}" fill="none" stroke="${over?'var(--neg)':'var(--acc)'}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C*pc/100} ${C}" transform="rotate(-90 55 55)"/><text x="55" y="53" text-anchor="middle" style="font:800 20px system-ui;fill:var(--ink)">${Math.round(T.k)}</text><text x="55" y="70" text-anchor="middle" style="font:12px system-ui;fill:var(--mute)">de ${G.kcal} kcal</text></svg><div style="flex:1;min-width:0">${M.map(m=>{const g=G[m[1]],p=g?Math.min(100,T[m[1]]/g*100):0;return `<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;font-size:.85rem"><span>${m[0]}</span><span class="mute">${r1(T[m[1]])} / ${g} g</span></div><div class="bar" style="margin-top:3px"><i style="width:${p}%;background:${m[2]}"></i></div></div>`}).join('')}</div></div>
<p class="mute" style="margin:8px 0 0">${over?'Superaste tu meta por '+Math.round(T.k-G.kcal)+' kcal.':G.kcal?'Te quedan '+Math.round(G.kcal-T.k)+' kcal.':''}</p></div>
<div class="card"><h2>Agregar comida</h2><input id="nu-n" placeholder="¿Qué comiste?" maxlength="40" aria-label="Nombre de la comida"><div class="grid" style="margin-top:8px"><input id="nu-k" inputmode="decimal" placeholder="Calorías" aria-label="Calorías"><input id="nu-p" inputmode="decimal" placeholder="Proteína (g)" aria-label="Proteína"><input id="nu-c" inputmode="decimal" placeholder="Carbos (g)" aria-label="Carbohidratos"><input id="nu-f" inputmode="decimal" placeholder="Grasas (g)" aria-label="Grasas"></div>${nmsg?`<p class="mute" role="status" style="color:var(--neg)">${nmsg}</p>`:''}<button class="btn full" data-nut="add">Agregar</button>${rc.length?`<p class="mute" style="margin:12px 0 6px">Repetir una comida reciente</p><div class="wrap">${rc.map(x=>`<button class="btn alt" data-nut="again" data-id="${x.id}">${esc(x.n)} · ${Math.round(x.k)}</button>`).join('')}</div>`:''}</div>
<div class="card"><h2>Comidas del día</h2>${L.length?L.map(x=>`<div class="row"><span class="grow"><b>${esc(x.n)}</b><span class="mute" style="display:block">P ${r1(x.p)} · C ${r1(x.c)} · G ${r1(x.f)}</span></span><b>${Math.round(x.k)} kcal</b><button class="btn alt" data-nut="del" data-id="${x.id}" aria-label="Quitar ${esc(x.n)}">×</button></div>`).join(''):'<p class="mute" style="margin:0">Aún no registras comidas este día.</p>'}</div>
<details class="card"><summary>Mis metas diarias</summary><div class="grid" style="margin-top:10px">${[['kcal','Calorías'],['p','Proteína (g)'],['c','Carbos (g)'],['f','Grasas (g)']].map(g=>`<label class="mute">${g[1]}<input data-nutg="${g[0]}" inputmode="numeric" value="${G[g[0]]}"></label>`).join('')}</div></details>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-nut]');if(!b)return;const a=b.dataset.nut,d=nd||today();S.nut.log[d]=S.nut.log[d]||[];
if(a==='add'){const n=val('nu-n').trim(),f=x=>Math.max(0,parseFloat(String(val(x)).replace(',','.'))||0);
if(!n||!(f('nu-k')||f('nu-p')||f('nu-c')||f('nu-f'))){nmsg='Escribe el nombre y al menos las calorías.';render();return}
S.nut.log[d].push({id:Date.now(),n:n.slice(0,40),k:f('nu-k'),p:f('nu-p'),c:f('nu-c'),f:f('nu-f')});nmsg=''}
else if(a==='again'){const x=nutRecent().find(q=>String(q.id)===b.dataset.id);if(x)S.nut.log[d].push(Object.assign({},x,{id:Date.now()}))}
else if(a==='del')S.nut.log[d]=S.nut.log[d].filter(x=>String(x.id)!==b.dataset.id);
else if(a==='prev'||a==='next'){const q=pd(d);q.setDate(q.getDate()+(a==='next'?1:-1));nd=dk(q)===today()?null:dk(q)}
save();render()});
document.addEventListener('change',e=>{const i=e.target.closest('[data-nutg]');if(!i)return;const v=Math.round(parseFloat(String(i.value).replace(',','.')));if(v>=0&&v<20000){S.nut[i.dataset.nutg]=v;save()}render()});
const BRAB=['cerebro','Segundo cerebro','#4c6ef5','<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V4a3 3 0 0 0-3 0zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>','Segundo cerebro'];
const BTAG=[['Seguros','🛡️'],['Documentos','📄'],['Impuestos','🧾'],['Recibos','💳'],['Otros','📌']];
let bq='',btag='Seguros',bmsg='',bopen=false;
const bn=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const BSTOP=new Set('cuando cual cuales como donde que quien del los las mis tus una por para con vence vencen fecha dame dime'.split(' '));
const bDays=x=>dd(pd(x.due),new Date());
const bDue=x=>{const n=bDays(x);return n<0?'Venció hace '+(-n)+(n===-1?' día':' días'):n===0?'Vence hoy':'Faltan '+n+(n===1?' día':' días')};
const bDate=k=>pd(k).toLocaleDateString('es-EC',{day:'numeric',month:'long',year:'numeric'});
const brainSoon=()=>{if(!S.set.brain)return null;const L=S.brain.items.filter(x=>x.due&&bDays(x)<=15).sort((a,b)=>a.due.localeCompare(b.due))[0];return L?{t:L.t,n:bDays(L)}:null};
const brainFind=q=>{const W=bn(q).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!BSTOP.has(w)).map(w=>w.slice(0,5)),ask=/venc|cuando|fecha/.test(bn(q));
return S.brain.items.map(x=>{const t=bn(x.t+' '+x.tag),b=bn(x.txt);let sc=0;W.forEach(w=>{if(t.includes(w))sc+=2;if(b.includes(w))sc+=1});if(sc&&ask&&x.due)sc+=1;return [sc,x]}).filter(r=>r[0]>0).sort((a,b)=>b[0]-a[0]).map(r=>r[1])};
const bItem=(x,big)=>`<div class="${big?'al info':'row'}" style="${big?'':'flex-wrap:wrap'}"><span>${(BTAG.find(t=>t[0]===x.tag)||BTAG[4])[1]}</span><span class="grow"><b>${esc(x.t)}</b>${x.due?`<span class="mute" style="display:block">${bDate(x.due)} · <b style="color:${bDays(x)<0?'var(--neg)':bDays(x)<=30?'#c77700':'var(--pos)'}">${bDue(x)}</b></span>`:''}${x.txt?`<span class="mute" style="display:block;white-space:pre-wrap">${esc(x.txt)}</span>`:''}</span>${big?'':`<button class="btn alt" data-brain="del" data-id="${x.id}" aria-label="Borrar ${esc(x.t)}">×</button>`}</div>`;
function viewBrain(){const I=S.brain.items,R=bq?brainFind(bq):[],V=I.filter(x=>x.due).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,5);
return `<h1>Segundo cerebro</h1><p class="sub">Guarda lo importante y pregúntaselo después</p>
<div class="card"><input id="br-q" placeholder="¿Cuándo vence mi seguro?" value="${esc(bq)}" aria-label="Pregunta o búsqueda" maxlength="80"><button class="btn full" style="margin-top:8px" data-brain="ask">Buscar</button>
${bq?(R.length?`<p class="mute" style="margin:12px 0 0">Esto encontré:</p>${bItem(R[0],true)}${R.slice(1,4).map(x=>bItem(x,false).replace(/<button.*?<\/button>/,'')).join('')}`:'<p class="mute" style="margin:12px 0 0">No encontré nada sobre eso. Guárdalo abajo para la próxima.</p>'):''}</div>
${V.length?`<div class="card"><h2>Vencimientos</h2>${V.map(x=>bItem(x,false).replace(/<button.*?<\/button>/,'')).join('')}</div>`:''}
<details class="card" ${I.length&&!bopen?'':'open'}><summary>Guardar algo nuevo</summary><div style="margin-top:10px"><input id="br-t" placeholder="Título (ej. Seguro de auto)" maxlength="60" aria-label="Título"><textarea id="br-x" rows="3" placeholder="Detalles: póliza, número, notas…" maxlength="600" aria-label="Detalles" style="margin-top:8px;width:100%;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px 12px;font:inherit;color:inherit"></textarea><div class="wrap" style="margin:8px 0">${BTAG.map(t=>`<button class="btn ${btag===t[0]?'':'alt'}" data-brain="tag" data-v="${t[0]}" aria-pressed="${btag===t[0]}">${t[1]} ${t[0]}</button>`).join('')}</div><label class="mute">Fecha de vencimiento (opcional)<input id="br-d" type="date"></label>${bmsg?`<p role="status" style="color:var(--neg)">${bmsg}</p>`:''}<button class="btn full" style="margin-top:10px" data-brain="add">Guardar</button></div></details>
<div class="card"><h2>Todo lo guardado · ${I.length}</h2>${I.length?I.slice().reverse().map(x=>bItem(x,false)).join(''):'<p class="mute" style="margin:0">Aún no guardas nada.</p>'}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-brain]');if(!b)return;const a=b.dataset.brain;
if(a==='ask')bq=val('br-q').trim();
else if(a==='tag'){btag=b.dataset.v;document.querySelectorAll('[data-brain="tag"]').forEach(x=>{const on=x.dataset.v===btag;x.classList.toggle('alt',!on);x.setAttribute('aria-pressed',on)});return}
else if(a==='add'){const t=val('br-t').trim();if(!t){bmsg='Ponle un título.';render();return}
S.brain.items.push({id:Date.now(),t:t.slice(0,60),txt:val('br-x').trim().slice(0,600),tag:btag,due:val('br-d')||''});bmsg='';bopen=true}
else if(a==='del')S.brain.items=S.brain.items.filter(x=>String(x.id)!==b.dataset.id);
save();render()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='br-q'){bq=e.target.value.trim();render()}});
function render(){if(tab!=='hoy')pbEd=false;if(!pbEd)pbPrev=false;document.documentElement.classList.toggle('hoy',tab==='hoy');document.documentElement.classList.toggle('snapy',tab==='hoy'&&!pbEd);
$app.innerHTML=BTNS()+{hoy:()=>viewInicio()+calSlot(),entreno:viewEntreno,finanzas:viewFin,nutricion:viewNut,cerebro:viewBrain,habitos:viewHab,ajustes:viewAj,cal:viewCal}[tab]();
$nav.innerHTML=[['hoy','Inicio','var(--acc)','<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>','Inicio']].concat(TABS).concat(S.set.nut?[NUTAB]:[]).concat(S.set.brain?[BRAB]:[]).map(t=>`<button data-go="${t[0]}" style="--c:${t[2]}" aria-label="${t[1]}" title="${t[1]}" aria-current="${t[0]===tab}"><svg viewBox="0 0 24 24" aria-hidden="true">${t[3]}</svg><span>${t[4]||t[1]}</span></button>`).join('');
if(tab==='hoy')calInit();else calOff();tutSync();bkSync()}
const $app=document.getElementById('app'),$nav=document.getElementById('nav');
const val=id=>document.getElementById(id).value;

document.addEventListener('click',e=>{
const aj=e.target.closest('[data-aj-section]');if(aj){ajSection=aj.dataset.ajSection;render();window.scrollTo(0,0);return}if(e.target.closest('[data-aj-back]')){ajSection='';render();window.scrollTo(0,0);return}
const go=e.target.closest('[data-go]');
if(go){sh=null;toast='';tab=go.dataset.go;armed=false;render();window.scrollTo(0,0);return}
const el=e.target.closest('[data-act]');if(!el)return;
const a=el.dataset.act,id=Number(el.dataset.id);if(a!=='tdel')tdArm=null;
if(a==='accountadd'){const nm=prompt('Nombre para la nueva cuenta local:');if(!nm||!nm.trim())return;const clean=nm.trim().slice(0,30);if(accountRegistry.some(x=>x.name.toLowerCase()===clean.toLowerCase())){alert('Ya existe una cuenta con ese nombre.');return}const oldId=activeAccountId,oldKey=KEY,id='acct-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),key='vida-v1-'+id;try{localStorage.setItem(key,JSON.stringify(DEF));accountRegistry.push({id,name:clean,key,createdAt:Date.now()});activeAccountId=id;KEY=key;persistAccounts();loadAccountData();mergeSet();tab='hoy';msg='Cuenta local creada.';render();window.scrollTo(0,0)}catch(err){accountRegistry=accountRegistry.filter(x=>x.id!==id);activeAccountId=oldId;KEY=oldKey;try{localStorage.removeItem(key);persistAccounts()}catch(_){}alert('No se pudo crear la cuenta. Revisa el espacio disponible del navegador.')}return}
if(a==='tutplay'){S.tutSeen[el.dataset.v]=false;tab=el.dataset.v;sh=null;mg=null;toast='';save();render();window.scrollTo(0,0);return}
if(a==='tutreset'){S.tutSeen={};tnote='Listo: los tutoriales se mostrarán de nuevo al entrar a cada sección.';save();render();return}
if(shAct(a,el))return;
if(a==='bkdl')bkFile();
else if(a==='csv')csvExport();
else if(a==='wkx'){const W=WS[el.dataset.s],v=Number(el.dataset.v);W.off+=v;if(W.sel){const q=pd(W.sel);q.setDate(q.getDate()+7*v);W.sel=dk(q)}}
else if(a==='dsel'){WS[el.dataset.s].sel=el.dataset.k}
else if(a==='ntfon'){ntfAsk();return}
else if(a==='ntfoff'){S.set.ntf=false}
else if(a==='ntftest'){ntfShow({id:'prueba',title:'Mi día',body:'Así se verán tus avisos.',go:'hoy'});return}
else if(a==='icsdl'){icsDownload();return}
else if(a==='hnew'){hdr={id:null,name:'',w:'',a:'',type:'daily',days:[],n:2,u:'d',dom:1,qg:'',qu:'',k:'d',st:'',rt:''};hmsg=''}
else if(a==='hedit'){hfic=null;const x=S.habits.find(q=>q.id===id);if(!x)return;const r=x.r||{};hdr={id:x.id,name:x.name,rt:x.rt||'',w:x.w,a:x.a,type:x.r?r.type:'daily',days:(r.days||[]).slice(),n:r.n||2,u:r.u||'d',dom:r.dom||1,start:r.start,qg:x.q?x.q.g:'',qu:x.q?x.q.u:'',k:x.k||'d',st:(x.st||[]).map(p=>p.n+(p.m?' ('+p.m+')':'')).join('\n')};hmsg=''}
else if(a==='hcancel'){hdr=null;hmsg=''}
else if(a==='hkind'){hdr.name=val('h-name');hq();hdr.k=el.dataset.v}
else if(a==='hw'){hdr.name=val('h-name');hq();hdr.w=el.dataset.v}
else if(a==='hday'){const x=+el.dataset.d,i=hdr.days.indexOf(x);if(i<0)hdr.days.push(x);else hdr.days.splice(i,1);el.classList.toggle('on');return}
else if(a==='hsug'){const s=el.dataset.v;S.habits.push({id:Date.now(),done:{},cr:dk(),name:s==='ent'?'Entrenar':'Registrar mis gastos',w:'',a:s,r:null})}
else if(a==='hsave'){const nm=val('h-name').trim();hdr.name=nm;if(!nm){hmsg='Escribe un nombre.';render();return}
let r=null;const ty=hdr.k==='q'?'daily':hdr.type;
if(ty==='week'){if(!hdr.days.length){hmsg='Elige al menos un día.';render();return}r={type:'week',days:hdr.days.slice()}}
else if(ty==='every')r={type:'every',n:Math.max(1,parseInt(val('h-n'))||1),u:hdr.u,start:hdr.start||dk()};
else if(ty==='month')r={type:'month',dom:Math.min(31,Math.max(1,parseInt(val('h-dom'))||1))};
const qe=document.getElementById('h-qg'),qg=qe?parseInt(qe.value)||0:0,qu=qe?val('h-qu').trim().slice(0,14):'';const iq=hdr.k==='q',se=document.getElementById('h-st'),st=(!iq&&!hdr.a&&se)?se.value.split('\n').map(l=>l.trim()).filter(Boolean).slice(0,12).map(l=>{const m=l.match(/^(.*?)\s*\((\d{1,3})\s*(?:min)?\)\s*$/);return m&&m[1]?{n:m[1].slice(0,60),m:Math.min(+m[2],180)}:{n:l.slice(0,60),m:0}}):[],o={name:nm,w:hdr.w,a:iq?'':hdr.a,r,q:(!iq&&!st.length&&qg>0&&!hdr.a)?{g:Math.min(qg,9999),u:qu}:null,st:st.length?st:null,k:iq?'q':'d',rt:((document.getElementById('h-rt')||{}).value||'')};
if(hdr.id){const e=S.habits.find(q=>q.id===hdr.id);Object.assign(e,o);if(e.q&&e.cnt)for(const d in e.cnt){if(e.cnt[d]>=e.q.g)e.done[d]=true;else delete e.done[d]}}else S.habits.push(Object.assign({id:Date.now(),done:{},cr:dk()},o));
hdr=null;hmsg=''}
else if(a==='delhab')S.habits=S.habits.filter(h=>h.id!==id);
else if(a==='set'){const i=+el.dataset.i,n=+el.dataset.n,p=plan();if(!p)return;const w=S.wk[today()]=S.wk[today()]||{},cur=setsDone(w,i,p.ex[i].s);w[i]=cur>=n?n-1:n;S.hist=S.hist||{};{const sn=p.ex.map((x,j)=>({n:x.n,k:x.k,q:x.q,s:setsDone(w,j,x.s)})).filter(x=>x.s>0);if(sn.length)S.hist[today()]=sn;else delete S.hist[today()]}if(p.ex.every((x,j)=>setsDone(w,j,x.s)>=x.s))S.fin[today()]=true;else delete S.fin[today()]}
else if(a==='wk'){wo+=Number(el.dataset.v)}
else if(a==='addlib'){const q=val('lib').split('.'),l=LIB[q[0]][1][q[1]];TT().ex.push({n:l[0],k:l[1],q:l[2],s:l[3]});resetToday()}
else if(a==='addnew'){TT().ex.push({n:'Nuevo ejercicio',k:'r',q:10,s:3});resetToday()}
else if(a==='exdel'){TT().ex.splice(+el.dataset.i,1);resetToday()}
else if(a==='calgo'){const c=document.getElementById('cal');if(c){if(!c.firstChild)calDraw(c);c.scrollIntoView({behavior:'smooth',block:'start'})}return}
else if(a==='calbig'||a==='calsel'){const k=a==='calsel'?el.dataset.k:(calSel||dk()),d=pd(k),n=new Date();cvSel=k;cvMo=(d.getFullYear()-n.getFullYear())*12+d.getMonth()-n.getMonth();tab='cal';render();window.scrollTo(0,0);return}
else if(a==='cmode'||a==='cfilt'){if(a==='cmode')S.set.cm=el.dataset.v;else S.set.cf=el.dataset.v;save();const y=window.scrollY;render();window.scrollTo(0,y);return}
else if(a==='hcal'){hfic=null;S.set.cm='cum';S.set.cf=String(id);save();cvMo=0;cvSel=null;tab='cal';render();window.scrollTo(0,0);return}
else if(a==='hrel'){const h=S.habits.find(x=>x.id===id),k=dk();if(!h)return;h.rel=h.rel||{};if(h.rel[k])delete h.rel[k];else h.rel[k]=true;save();const y=window.scrollY;render();window.scrollTo(0,y);return}
else if(a==='hfic'){hfic=id;render();window.scrollTo(0,0);return}
else if(a==='hficx'){hfic=null;render();window.scrollTo(0,0);return}
else if(a==='rvnav'){rvo=Math.min(0,rvo+Number(el.dataset.v));const y=window.scrollY;render();window.scrollTo(0,y);return}
else if(a==='hgo'){const h=S.habits.find(x=>x.id===id);if(!h||!h.st||!h.st.length)return;G={h,i:0,ok:0,pause:false,end:0,left:0,fin:false,done:false};document.addEventListener('keydown',gKey);try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>{gW=l}).catch(()=>{})}catch(x){}gStep();return}
else if(a==='hundo'){const h=S.habits.find(x=>x.id===id);if(h){delete h.done[dk()];save();const y=window.scrollY;render();window.scrollTo(0,y)}return}
else if(a==='hord'){hord=!hord;render();return}
else if(a==='hmove'){const i=S.habits.findIndex(x=>x.id===id);if(i<0)return;const gk=h=>h.k==='q'?'q':(h.w||''),dir=Number(el.dataset.v);let j=i+dir;while(j>=0&&j<S.habits.length&&gk(S.habits[j])!==gk(S.habits[i]))j+=dir;if(j>=0&&j<S.habits.length){const t=S.habits[i];S.habits[i]=S.habits[j];S.habits[j]=t}save();const y=window.scrollY;render();window.scrollTo(0,y);const b=document.querySelector('[data-act=hmove][data-id="'+id+'"][data-v="'+dir+'"]');if(b)b.focus();return}
else if(a==='hq'){const h=S.habits.find(x=>x.id===id),k=dk();if(!h||!h.q)return;h.cnt=h.cnt||{};const c=Math.max(0,(h.cnt[k]||0)+Number(el.dataset.v)*qStep(h.q.g));if(c)h.cnt[k]=c;else delete h.cnt[k];if(c>=h.q.g)h.done[k]=true;else delete h.done[k];save();const y=window.scrollY;render();window.scrollTo(0,y);return}
else if(a==='mood'){const k=dk(),m=S.mood[k]=S.mood[k]||{},ni=document.getElementById('m-note');m.m=m.m===+el.dataset.v?0:+el.dataset.v;if(ni)m.n=ni.value.trim().slice(0,140);save();const y=window.scrollY;render();window.scrollTo(0,y);return}
else if(a==='cvnav'){cvMo+=Number(el.dataset.v);const y=window.scrollY;render();window.scrollTo(0,y);return}
else if(a==='cvsel'){cvSel=el.dataset.k;const y=window.scrollY;render();window.scrollTo(0,y);return}
else if(a==='rwk'){rwo=Math.min(0,rwo+Number(el.dataset.v));if(tab==='cal'){const y=window.scrollY;render();window.scrollTo(0,y)}else calDraw(document.getElementById('cal'));return}
else if(a==='calnav'){calMo+=Number(el.dataset.v);calDraw(document.getElementById('cal'));return}
else if(a==='stw'){stW=Number(el.dataset.v)}
else if(a==='style'){S.set.style=el.dataset.v}
else if(a==='theme'){S.set.theme=el.dataset.v;applyTheme()}
else if(a==='pal'){S.set.pal=el.dataset.v;applyTheme()}
else if(a==='backup'){document.getElementById('s-bk').value=JSON.stringify(makeBackup(),null,2);return}
else if(a==='recoverraw'){const box=document.getElementById('s-bk');if(box)box.value=recoveryRaw;return}
else if(a==='historysave'){
  try{const raw=localStorage.getItem(KEY);msg=snapshotHistory(raw,true)?'Versión guardada.':'No se pudo guardar la versión.'}catch(e){msg='No se pudo acceder al historial.'}
  render();return;
}
else if(a==='historyrestore'){
  const choice=document.getElementById('history-choice');
  if(!choice)return;
  const result=restoreHistory(Number(choice.value));
  msg=result.ok?'Versión recuperada.':result.message;render();return;
}
else if(a==='restore'){
  const result=restoreBackupText(val('s-bk'));
  if(!result.ok){msg=result.message;render();return}
  msg='Respaldo validado y restaurado correctamente.';
}
else if(a==='mgopen'||a==='tback')mg={v:'list'};
else if(a==='mgclose')mg=null;
else if(a==='tnew'){const t={id:Date.now(),t:'Nueva plantilla',ex:[]};S.tpls.push(t);mg={v:'edit',id:t.id}}
else if(a==='tedit')mg={v:'edit',id};
else if(a==='tdel'){if(tdArm!==id){tdArm=id;render();return}tdArm=null;S.tpls=S.tpls.filter(t=>t.id!==id);S.asg=S.asg.filter(x=>x.tid!==id)}
else if(a==='adel'){S.asg=S.asg.filter(x=>x.id!==id);resetToday()}
else if(a==='afday'){const d=+el.dataset.d,k=af.days.indexOf(d);if(k<0)af.days.push(d);else af.days.splice(k,1);el.classList.toggle('on');return}
else if(a==='afadd'){let r;const t=af.type;
if(t==='week'){if(!af.days.length){af.msg='Elige al menos un día.';render();return}r={type:t,days:af.days.slice()}}
else if(t==='every')r={type:t,n:Math.max(1,parseInt(val('af-n'))||1),u:val('af-u'),start:val('af-s')||today()};
else if(t==='month')r={type:t,dom:Math.min(31,Math.max(1,parseInt(val('af-m'))||1))};
else r={type:t,date:val('af-d')||today()};
S.asg.push({id:Date.now(),tid:mg.id,r});af={type:t,days:[]};resetToday()}
else if(a==='pick'){S.pick[today()]=id;clrToday()}
else if(a==='unpick'){delete S.pick[today()];clrToday()}
else if(a==='selday')sd=sd===el.dataset.k?null:el.dataset.k;
else if(a==='wipe'){if(!armed){armed=true;render();return}armed=false;S=JSON.parse(JSON.stringify(DEF));mergeSet()}
else return;
save();render()});

document.addEventListener('change',e=>{
if(e.target.id==='account-select'){const id=e.target.value;if(switchAccount(id)){tab='hoy';msg='Cuenta cambiada.';render();window.scrollTo(0,0)}else{e.target.value=activeAccountId;alert(storageIssue||'No se pudo cambiar de cuenta.');}return}
const el=e.target.closest('[data-act]');if(!el)return;
if(el.dataset.act==='ex'){const w=S.wk[today()]=S.wk[today()]||{};w[el.dataset.i]=el.checked}
else if(el.dataset.act==='hab'){const h=S.habits.find(x=>x.id===Number(el.dataset.id));if(el.checked)h.done[today()]=true;else delete h.done[today()];if(h.q){h.cnt=h.cnt||{};if(el.checked)h.cnt[today()]=Math.max(h.cnt[today()]||0,h.q.g);else delete h.cnt[today()]}}
else if(['htype','hauto','hu'].includes(el.dataset.act)){hdr.name=val('h-name');hq();if(document.getElementById('h-n'))hdr.n=val('h-n');if(document.getElementById('h-dom'))hdr.dom=val('h-dom');const q=el.dataset.act;if(q==='htype')hdr.type=el.value;else if(q==='hauto')hdr.a=el.value;else hdr.u=el.value;render();return}
else if(el.dataset.act==='hnamechg'){hdr.name=el.value;return}
else if(el.dataset.act==='habd'){const x=S.habits.find(q=>q.id===Number(el.dataset.id)),k=el.dataset.k;if(x&&canEd(k)){if(el.checked)x.done[k]=true;else delete x.done[k];if(x.q){x.cnt=x.cnt||{};if(el.checked)x.cnt[k]=Math.max(x.cnt[k]||0,x.q.g);else delete x.cnt[k]}}}
else if(el.dataset.act==='pastedit')S.set.pastedit=el.checked;
else if(['shnote','shdate','shamt','shcname','shrep','shrn','shru','shemoin','shainit','shbamt','shgt','shgs','shgm','shfreal'].includes(el.dataset.act)){shField(el);return}
else if(el.dataset.act==='fun')S.set.fun=el.checked;
else if(el.dataset.act==='sec')S.set.sec=el.checked;
else if(el.dataset.act==='h24')S.set.h24=el.checked;
else if(el.dataset.act==='pill')S.set.pill=el.checked;
else if(el.dataset.act==='nut')S.set.nut=el.checked;
else if(el.dataset.act==='brain')S.set.brain=el.checked;
else if(el.dataset.act==='rvnote'){S.rev[el.dataset.k]=el.value.trim().slice(0,200);save();return}
else if(el.dataset.act==='habrel'){const x=S.habits.find(q=>q.id===Number(el.dataset.id)),k=el.dataset.k;if(x&&canEd(k)){x.rel=x.rel||{};if(el.checked)x.rel[k]=true;else delete x.rel[k]}}
else if(el.dataset.act==='mnote'){const k=dk();(S.mood[k]=S.mood[k]||{}).n=el.value.trim().slice(0,140);save();return}
else if(el.dataset.act==='name'){S.set.name=el.value.trim().slice(0,30);save();return}
else if(el.dataset.act==='cur'){S.set.cur=el.value.trim().slice(0,3)||'$';save();return}
else if(el.dataset.act==='aftype'){af.type=el.value;render();return}
else if(el.dataset.act==='trt'){const T=S.tpls.find(t=>t.id===mg.id);if(T){T.rt=el.value||'';save()}return}
else if(['dayt','exn','exk','exq','exs'].includes(el.dataset.act)){exEdit(el);return}
else return;
save();render()});
