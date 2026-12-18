// MI DÍA 2.2 — backup.js
// Scripts clásicos cargados en orden para conservar las dependencias existentes.
/* ===== Respaldo ===== */
const dl=(n,t,m)=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:m}));a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);return true}catch(e){storageIssue='El navegador no permitió generar la descarga.';return false}};
function makeBackup(data=S){return {app:BACKUP_APP,formatVersion:BACKUP_VERSION,exportedAt:new Date().toISOString(),data}}
function unwrapBackup(raw){
  if(raw&&raw.app===BACKUP_APP&&raw.data&&typeof raw.data==='object')return raw.data;
  return raw; // Compatibilidad con respaldos antiguos (formato vida-v1 sin envoltura).
}
function validateBackup(o){
  if(!o||typeof o!=='object'||Array.isArray(o))throw new Error('El archivo no contiene un objeto de datos válido.');
  if(!Array.isArray(o.habits)||!Array.isArray(o.tx))throw new Error('Faltan las listas principales de hábitos o movimientos.');
  const listKeys=['tpls','asg','rec','goals','bud','accs','cats'];
  for(const k of listKeys)if(o[k]!==undefined&&!Array.isArray(o[k]))throw new Error('El respaldo contiene una lista dañada: '+k+'.');
  if(o.set!==undefined&&(!o.set||typeof o.set!=='object'||Array.isArray(o.set)))throw new Error('La configuración del respaldo no es válida.');
  for(const h of o.habits){if(!h||typeof h!=='object'||typeof h.name!=='string')throw new Error('Hay un hábito con datos incompletos.');if(h.done==null)h.done={};if(typeof h.done!=='object'||Array.isArray(h.done))throw new Error('El registro de un hábito no es válido.');}
  for(const t of o.tx)if(!t||typeof t!=='object'||!Number.isFinite(Number(t.amt))||typeof t.date!=='string')throw new Error('Hay un movimiento con datos incompletos.');
  return true;
}
function restoreBackupText(raw){
  let previous;
  try{
    const parsed=JSON.parse(raw),candidate=unwrapBackup(parsed);
    if(parsed&&parsed.app&&parsed.app!==BACKUP_APP)throw new Error('Este archivo no pertenece a MI DÍA.');
    if(parsed&&parsed.formatVersion&&parsed.formatVersion>BACKUP_VERSION)throw new Error('Este respaldo fue creado por una versión más nueva de MI DÍA.');
    validateBackup(candidate);
    if(!confirm('Esto reemplazará los datos actuales de MI DÍA. Primero se descargará una copia de los datos actuales. ¿Deseas continuar?'))return {ok:false,message:'Restauración cancelada.'};
    previous=JSON.parse(JSON.stringify(S));
    dl('mi-dia-respaldo-anterior-'+today()+'.json',JSON.stringify(makeBackup(previous),null,2),'application/json');
    if(recoveryRaw)dl('mi-dia-datos-locales-no-legibles-'+today()+'.txt',recoveryRaw,'text/plain');
    S=JSON.parse(JSON.stringify(candidate));
    mergeSet();
    const oldRecovery=recoveryRaw;recoveryRaw='';
    if(!save()){recoveryRaw=oldRecovery;throw new Error(storageIssue||'No se pudieron guardar los datos restaurados.');}
    return {ok:true};
  }catch(e){
    if(previous){S=previous;try{applyTheme()}catch(_){}}
    return {ok:false,message:e&&e.message?e.message:'No se pudo validar o restaurar el respaldo.'};
  }
}
function bkFile(){
  S.set.lastBackup=Date.now();
  const ok=dl('mi-dia-respaldo-'+today()+'.json',JSON.stringify(makeBackup(),null,2),'application/json');
  save();
  return ok;
}
function csvExport(){const q=v=>{v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
const T={in:'Ingreso',out:'Gasto',tr:'Transferencia',adj:'Corrección de saldo'};
const rows=[['Fecha','Tipo','Cuenta','Cuenta destino','Categoría','Nota','Monto'].map(q).join(',')];
S.tx.filter(x=>!x.pend).sort((a,b)=>a.date.localeCompare(b.date)).forEach(x=>rows.push([q(x.date),q(T[x.type]||x.type),q(an(x.acc)),q(x.to?an(x.to):''),q(x.cat||''),q(x.note||''),x.amt].join(',')));
dl('mi-dia-movimientos-'+today()+'.csv','\ufeff'+rows.join('\r\n'),'text/csv;charset=utf-8')}
const bkDue=()=>{const n=Date.now();return n-(S.set.lastBackup||S.set.first)>14*864e5&&n>(S.set.bkSnooze||0)};
function bkSync(){const o=document.getElementById('bkbar');if(o)o.remove();if(tab!=='hoy'||tut||!bkDue())return;
const d=Math.floor((Date.now()-(S.set.lastBackup||S.set.first))/864e5),b=document.createElement('div');b.id='bkbar';b.setAttribute('role','status');
b.innerHTML=`<div><b>Haz un respaldo de tus datos</b><div class="mute">${S.set.lastBackup?'Hace '+d+' días del último respaldo.':'Aún no has hecho ninguno.'} Si se borran los datos del navegador, se pierden.</div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-bk="dl">Descargar</button><button class="btn alt" data-bk="snz">Recordarme en 7 días</button></div>`;document.body.appendChild(b)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-bk]');if(!b)return;if(b.dataset.bk==='dl')bkFile();else S.set.bkSnooze=Date.now()+7*864e5;save();bkSync()});
document.addEventListener('change',e=>{if(e.target.id!=='s-bkf')return;const f=e.target.files[0];e.target.value='';if(f)f.text().then(t=>{const a=document.getElementById('s-bk');if(a)a.value=t})});
