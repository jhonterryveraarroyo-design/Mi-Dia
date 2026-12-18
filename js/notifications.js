// MI DÍA 2.2 — notifications.js
// Scripts clásicos cargados en orden para conservar las dependencias existentes.
/* ===== Avisos (app) y calendario (.ics) ===== */
const ntfOK=()=>'Notification' in window;
const ntfPerm=()=>ntfOK()?Notification.permission:'no';
function ntfAsk(){if(!ntfOK())return;try{const r=Notification.requestPermission(p=>{S.set.ntf=p==='granted';save();render()});if(r&&r.then)r.then(p=>{S.set.ntf=p==='granted';save();render()})}catch(e){}}
function ntfToday(n){const k=dk(n),out=[];
S.habits.forEach(x=>{if(x.rt&&hDue(x,n)&&!hDone(x,k))out.push({id:'h'+x.id,t:x.rt,title:'Rutina: '+x.name,body:'Te toca ahora.',go:'habitos'})});
tplsOn(n).forEach(t=>{if(t.rt&&!S.fin[k])out.push({id:'e'+t.id,t:t.rt,title:'Entrenar: '+t.t,body:t.ex.length+' ejercicios te esperan.',go:'entreno'})});
return out}
async function ntfShow(it){const o={body:it.body,icon:'icon-192.png',badge:'icon-192.png',tag:it.id,data:{go:it.go}};
try{const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(r){await r.showNotification(it.title,o);return}}catch(e){}
try{new Notification(it.title,o)}catch(e){}}
function ntfCheck(catchUp){if(!S.set.ntf||ntfPerm()!=='granted')return;
const n=new Date(),k=dk(n),now=n.getHours()*60+n.getMinutes();S.fired=S.fired||{};let ch=false;
for(const x in S.fired)if(!x.startsWith(k)){delete S.fired[x];ch=true}
for(const it of ntfToday(n)){const p=it.t.split(':'),m=(+p[0])*60+(+p[1]),key=k+'|'+it.id;if(S.fired[key])continue;if(now>=m&&now-m<=(catchUp?180:2)){ntfShow(it);S.fired[key]=1;ch=true}}
if(ch)save()}
const DOW=['SU','MO','TU','WE','TH','FR','SA'];
function ntfAll(){const out=[];
S.habits.forEach(x=>{if(x.rt)out.push({uid:'rutina-'+x.id,title:'Rutina: '+x.name,t:x.rt,r:x.r||null})});
S.asg.forEach((a,i)=>{const t=S.tpls.find(q=>q.id===a.tid);if(t&&t.rt)out.push({uid:'entreno-'+t.id+'-'+i,title:'Entrenar: '+t.t,t:t.rt,r:a.r})});
return out}
function icsInfo(it){const t0=new Date();t0.setHours(0,0,0,0);let d=null;
for(let i=0;i<400;i++){const q=new Date(t0);q.setDate(t0.getDate()+i);if(!it.r||hit(it.r,q)){d=q;break}}
if(!d)return null;const r=it.r;let rr='';
if(!r)rr='FREQ=DAILY';else if(r.type==='week')rr='FREQ=WEEKLY;BYDAY='+r.days.map(x=>DOW[x]).join(',');
else if(r.type==='every')rr='FREQ='+(r.u==='w'?'WEEKLY':'DAILY')+';INTERVAL='+r.n;
else if(r.type==='month')rr='FREQ=MONTHLY;BYMONTHDAY='+r.dom;
const p=it.t.split(':'),s=new Date(d);s.setHours(+p[0],+p[1],0,0);const e=new Date(s.getTime()+15*60000);
const f=x=>x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())+'T'+pad(x.getHours())+pad(x.getMinutes())+'00';
return{s:f(s),e:f(e),rr}}
const icsEsc=s=>String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
const icsFold=l=>{let o='';while(l.length>74){o+=l.slice(0,74)+'\r\n ';l=l.slice(74)}return o+l};
function icsText(){const now=new Date(),st=now.getUTCFullYear()+pad(now.getUTCMonth()+1)+pad(now.getUTCDate())+'T'+pad(now.getUTCHours())+pad(now.getUTCMinutes())+pad(now.getUTCSeconds())+'Z';
const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mi dia//ES','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Mi día'];
ntfAll().forEach(it=>{const i=icsInfo(it);if(!i)return;
L.push('BEGIN:VEVENT','UID:'+it.uid+'@midia','DTSTAMP:'+st,'DTSTART:'+i.s,'DTEND:'+i.e,'SUMMARY:'+icsEsc(it.title));
if(i.rr)L.push('RRULE:'+i.rr);
L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(it.title),'TRIGGER:-PT0M','END:VALARM','END:VEVENT')});
L.push('END:VCALENDAR');return L.map(icsFold).join('\r\n')+'\r\n'}
function icsDownload(){const t=icsText(),f=new File([t],'mi-dia-recordatorios.ics',{type:'text/calendar'});
try{if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'Mi día'}).catch(()=>{});return}}catch(e){}
const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
function gcalURL(it){const i=icsInfo(it);if(!i)return '';return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(it.title)+'&dates='+i.s+'/'+i.e+(i.rr?'&recur='+encodeURIComponent('RRULE:'+i.rr):'')}
function ntfCard(){const s=S.set,all=ntfAll(),ok=ntfOK(),pm=ntfPerm(),on=s.ntf&&pm==='granted';
const st=!ok?'<p class="mute neg" style="margin:0">Este navegador no permite avisos.</p>':on?'<p class="mute" style="margin:0 0 8px">Avisos activados en este dispositivo.</p><div class="grid"><button class="btn alt" data-act="ntftest">Probar aviso</button><button class="btn alt" data-act="ntfoff">Desactivar</button></div>':pm==='denied'?'<p class="mute neg" style="margin:0">Los avisos están bloqueados. Actívalos en los ajustes del navegador o de la app para este sitio.</p>':'<button class="btn full" data-act="ntfon">Activar avisos en este dispositivo</button>';
const rows=all.map(it=>{const u=gcalURL(it);return `<div class="row"><span class="grow"><b>${esc(it.title)}</b><br><span class="mute">${esc(it.t)} · ${it.r?esc(RS?RS(it.r):''):'Todos los días'}</span></span>${u?`<a class="btn alt" style="padding:8px 12px;text-decoration:none;display:inline-block" href="${u}" target="_blank" rel="noopener">Google Calendar</a>`:''}</div>`}).join('');
return `<div class="card"><h2>Avisos</h2><p class="mute" style="margin:0 0 10px">Pon una hora en "Avisar a las" dentro de una rutina o de una plantilla de entrenamiento y la app te avisará.</p>${st}<p class="mute" style="margin:10px 0 0;font-size:.8rem">La app solo puede avisar mientras esté abierta o haya estado activa hace poco. Para que suene con la app cerrada, pasa tus avisos al calendario.</p></div>
<div class="card"><h2>Pasar al calendario</h2>${all.length?`${rows}<button class="btn full" style="margin-top:10px" data-act="icsdl">Descargar todos (.ics)</button>`:'<p class="mute" style="margin:0">Aún no tienes horas de aviso. Agrégalas en tus rutinas o plantillas.</p>'}<p class="mute" style="margin:10px 0 0;font-size:.8rem">Es una copia: si borras o cambias un aviso aquí, el calendario no se entera. Lo más limpio es importar el archivo en un calendario aparte llamado "Mi día", así puedes borrarlo completo y volver a importar.</p></div>`}
setInterval(()=>ntfCheck(false),20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)ntfCheck(true)});
setTimeout(()=>ntfCheck(true),1500);
/* ===== fin avisos ===== */
let hk=dk()+new Date().getHours();
