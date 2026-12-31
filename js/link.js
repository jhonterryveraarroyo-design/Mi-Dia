/* MI DÍA 2.4.4 — Vincular con mi computadora: código QR y código corto.
   La computadora muestra un código temporal; el teléfono lo cambia por el código de conexión y elige una cuenta.
   Las contraseñas no se comparten: cada dispositivo crea la suya. */
let L=null,hostPair=null,hostBusy=false,hostErr='';
const LK_NET='No se pudo conectar con la computadora. Revisa que: 1) las dos estén en la misma red Wi-Fi; 2) el servicio de sincronización esté abierto en la computadora; 3) la dirección sea correcta. Si usas Chrome en Android, acepta el permiso de «red local» cuando aparezca. Firefox y Safari (iPhone) pueden bloquear conexiones desde una página segura hacia una dirección local.';
const lkB64=o=>btoa(JSON.stringify(o)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const lkUnB64=s=>JSON.parse(atob(s.replace(/-/g,'+').replace(/_/g,'/')));
(function(){try{const q=new URLSearchParams(location.search).get('pair');if(!q)return;const o=lkUnB64(q);history.replaceState(null,'',location.pathname+location.hash);L={step:'conn',url:String(o.u||'').slice(0,120),code:String(o.c||'').slice(0,12),busy:false,err:'',qr:true};}catch(e){}})();
async function lkApi(url,path,opt={}){const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),9000);try{const r=await fetch(url+path,Object.assign({method:'GET',cache:'no-store',signal:ctl.signal},/\.local(:|\/|$)/i.test(url)?{targetAddressSpace:'local'}:{},opt));let b={};try{b=await r.json()}catch(_){}if(!r.ok)throw new Error(b.error||'Error de conexión ('+r.status+').');return b}catch(e){if(e.name==='AbortError'||e instanceof TypeError)throw new Error(LK_NET);throw e}finally{clearTimeout(t)}}
function lkPristine(a){try{const raw=localStorage.getItem(a.key);if(!raw)return true;const d=JSON.parse(raw);return !(d.tx&&d.tx.length)&&!(d.habits||[]).some(h=>h&&Object.keys(h.done||{}).length)&&!Object.keys(d.wk||{}).length}catch(e){return false}}
function linkScreen(){
 const err=L.err?`<p style="color:var(--neg)" role="alert">${esc(L.err)}</p>`:'';
 const shell=(t,inner)=>`<section style="max-width:460px;margin:6vh auto 0;padding:20px"><div class="card" style="padding:24px"><div style="font-size:2rem;text-align:center">🔗</div><h1 style="text-align:center;font-size:1.6rem;margin:6px 0 4px">${t}</h1><form id="lk-form">${inner}</form></div></section>`;
 if(L.step==='conn')return shell('Vincular con mi computadora',`<p class="mute" style="text-align:center;margin-top:0">${L.qr?'Datos recibidos del código QR. Solo toca «Conectar».':'Trae tu cuenta de la computadora a este dispositivo.'}</p>
<div class="card" style="background:var(--accsoft);margin:10px 0"><b>¿Dónde encuentro estos datos?</b><p class="mute" style="margin:6px 0 0">En tu computadora abre MI DÍA y entra a <b>Ajustes → Vincular un teléfono</b>. Ahí verás un <b>código QR</b> (escanéalo con la cámara de este teléfono) o la <b>dirección</b> y un <b>código de 8 caracteres</b> para escribirlos aquí. Los dos equipos deben estar en la misma red Wi-Fi.</p></div>
<label for="lk-url">Dirección de la computadora</label><input id="lk-url" type="url" placeholder="http://192.168.1.10:47831" value="${esc(L.url)}" autocomplete="off" style="margin:6px 0 10px">
<label for="lk-code">Código de emparejamiento</label><input id="lk-code" placeholder="ABCD-2345" value="${esc(L.code)}" autocapitalize="characters" autocomplete="off" maxlength="12" style="margin:6px 0 10px;text-transform:uppercase">${err}
<button class="btn full" type="button" data-link="connect" ${L.busy?'disabled':''}>${L.busy?'Conectando…':'Conectar'}</button><button class="btn alt full" type="button" data-link="cancel" style="margin-top:8px">Cancelar</button>`);
 if(L.step==='pick'){const list=L.accounts.length?L.accounts.map(a=>`<label class="row" style="gap:10px;align-items:center"><input type="radio" name="lk-acc" value="${esc(a.syncId)}" ${L.sel===a.syncId?'checked':''} ${a.hasData?'':'disabled'}><span class="grow"><b>${esc(a.name)}</b><br><span class="mute">${a.hasData?'Actualizada '+new Date(a.updatedAt).toLocaleString('es-EC',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'Sin datos todavía'}</span></span></label>`).join(''):'<p class="mute">La computadora todavía no tiene cuentas. En la computadora entra a Ajustes → Sincronización y pulsa «Sincronizar ahora» primero.</p>';
  return shell('Elige tu cuenta',`<p class="mute" style="text-align:center;margin-top:0">Conectado a la computadora. ¿Qué cuenta quieres traer a este dispositivo?</p>${list}${err}<button class="btn full" type="button" data-link="next" style="margin-top:10px" ${L.accounts.some(a=>a.hasData)?'':'disabled'}>Continuar</button><button class="btn alt full" type="button" data-link="back" style="margin-top:8px">Atrás</button>`);}
 const acc=L.accounts.find(a=>a.syncId===L.sel)||{name:''};
 return shell('Confirma tu cuenta',`<p class="mute" style="text-align:center;margin-top:0">Cuenta: <b>${esc(acc.name)}</b>. Introduce la misma contraseña que utilizas en tu computadora. No se envía por la red; este dispositivo guarda su propio verificador local.</p><label for="lk-pw">Contraseña</label><input id="lk-pw" type="password" minlength="8" autocomplete="current-password" placeholder="Contraseña de tu cuenta" style="margin:6px 0 10px">${err}<button class="btn full" type="button" data-link="finish" ${L.busy?'disabled':''}>${L.busy?'Vinculando…':'Vincular y descargar mis datos'}</button><button class="btn alt full" type="button" data-link="back" style="margin-top:8px" ${L.busy?'disabled':''}>Atrás</button>`);
}
async function lkConnect(){const url=(document.getElementById('lk-url').value||'').trim().replace(/\/$/,''),code=(document.getElementById('lk-code').value||'').trim();L.url=url;L.code=code;
 if(!url||!code){L.err='Escribe la dirección y el código.';render();return}
 if(!syncIsLanHost(url)){L.err='Usa una dirección de la red local, por ejemplo http://192.168.1.10:47831.';render();return}
 L.busy=true;L.err='';render();
 try{const r=await lkApi(url,'/api/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code})});L.token=r.token;L.accounts=r.accounts||[];L.step='pick';L.sel=(L.accounts.find(a=>a.hasData)||{}).syncId||null}catch(e){L.err=e.message}
 L.busy=false;render();}
async function lkFinish(){const p=document.getElementById('lk-pw').value;
 if(p.length<8){L.err='La contraseña debe tener al menos 8 caracteres.';render();return}
 const acc=L.accounts.find(a=>a.syncId===L.sel);L.busy=true;L.err='';render();
 try{
  const st=await lkApi(L.url,'/api/state?account='+encodeURIComponent(acc.syncId),{headers:{Authorization:'Bearer '+L.token}});
  if(!st.exists)throw new Error('Esa cuenta todavía no tiene datos en la computadora. Abre MI DÍA allá y pulsa «Sincronizar ahora» primero.');
  validateBackup(st.data);
  const h=await authCreateSecret(p);
  let a=accountRegistry.find(x=>x.name.toLowerCase()===acc.name.toLowerCase());
  if(a&&(a.passwordHash||!lkPristine(a)))throw new Error('Este dispositivo ya tiene una cuenta llamada «'+a.name+'» con datos propios. Para no perderlos, no se reemplazó. Usa una instalación limpia o revisa primero tus cuentas locales.');
  if(!a){const d=accountRegistry.length===1&&!accountRegistry[0].passwordHash&&lkPristine(accountRegistry[0])?accountRegistry[0]:null;
   if(d){a=d;a.name=acc.name}else{const id='acct-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);a={id,name:acc.name,key:'vida-v1-'+id,createdAt:Date.now()};accountRegistry.push(a)}}
  a.passwordSalt=h.salt;a.passwordHash=h.hash;
  localStorage.setItem(a.key,JSON.stringify(st.data));
  activeAccountId=a.id;KEY=a.key;persistAccounts();loadAccountData();mergeSet();if(!save())throw new Error(storageIssue||'No se pudieron guardar los datos.');
  localStorage.setItem(SYNC_CONFIG_KEY,JSON.stringify(Object.assign(syncConfig(),{url:L.url,token:L.token})));
  const lh=await syncHash(localStorage.getItem(KEY));localStorage.setItem(syncBaseKey(),JSON.stringify({revision:st.revision,hash:st.hash,local:lh}));
  syncLastMessage='Vinculada con la computadora.';L=null;authPendingId=null;authBusy=false;tab='hoy';authRememberUnlock();
 }catch(e){L.busy=false;L.err=e.message||'No se pudo vincular.';render()}}
const lkOrigRender=render;render=function(){if(L){$nav.innerHTML='';$app.innerHTML=linkScreen();return}lkOrigRender()};
/* Pantalla inicial: elegir entre vincular una cuenta existente o usar una cuenta local. */
let lkChoice='start';
const lkAuthScreen=authScreen;
authScreen=function(){
 if(lkChoice==='start')return `<section style="max-width:460px;margin:7vh auto 0;padding:20px"><div class="card" style="padding:25px"><div style="font-size:2.2rem;text-align:center">📅</div><h1 style="text-align:center;font-size:1.9rem;margin:8px 0">MI DÍA</h1><p class="mute" style="text-align:center;margin:0 0 20px">¿Cómo deseas comenzar?</p><button class="btn full" type="button" data-link="open" style="padding:17px 14px;white-space:normal"><span style="font-size:1.05rem">🔄 Sincronizar cuenta existente</span><small style="display:block;font-weight:400;margin-top:5px">Conectar con la cuenta de tu computadora mediante QR o código</small></button><button class="btn alt full" type="button" data-link="local" style="padding:16px 14px;margin-top:12px;white-space:normal"><span style="font-size:1.05rem">👤 Crear o iniciar sesión local</span><small style="display:block;font-weight:400;margin-top:5px">Usar una cuenta independiente en este dispositivo</small></button><p class="mute" style="font-size:.78rem;text-align:center;margin:16px 0 0">Si ya tienes una cuenta en tu computadora, elige la primera opción.</p></div></section>`;
 let h=lkAuthScreen();
 h=h.replace('<form id="auth-form">','<button class="btn alt full" type="button" data-link="start" style="margin-bottom:14px">← Volver a las opciones</button><form id="auth-form">');
 return h;
};
/* ---- Computadora anfitriona: mostrar QR y código ---- */
function lkQr(text){const q=qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount(),m=2;let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+m},${r+m}h1v1h-1z`;return `<svg viewBox="0 0 ${n+2*m} ${n+2*m}" role="img" aria-label="Código QR para vincular el teléfono" shape-rendering="crispEdges" style="width:100%;max-width:250px;display:block;margin:10px auto;background:#fff;border-radius:10px"><path d="${d}" fill="#000"/></svg>`}
function lkLink(){const u=(hostPair.urls&&hostPair.urls[0])||syncConfig().url;return location.origin+location.pathname+'?pair='+lkB64({u,c:hostPair.code})}
function linkPanel(){const urls=hostPair?(hostPair.urls&&hostPair.urls.length?hostPair.urls:[syncConfig().url]):[];
 const box=hostPair?`<div class="card" style="background:var(--accsoft);margin:10px 0"><b>Opción 1 · Escanea el QR</b><p class="mute" style="margin:4px 0 0">Abre la cámara de tu teléfono y apúntala a este código. Se abrirá MI DÍA con los datos ya escritos.</p>${location.protocol==='https:'?lkQr(lkLink()):'<p style="color:var(--neg)">Para que el QR funcione, abre MI DÍA en esta computadora desde su dirección de internet (https), no desde un archivo.</p>'}<b>Opción 2 · Escribe los datos</b><p class="mute" style="margin:4px 0 6px">En el teléfono abre MI DÍA, elige «Sincronizar cuenta existente» y escribe:</p><div class="mute">Dirección</div><div style="font-family:monospace;font-size:1.05rem;word-break:break-all">${urls.map(esc).join('<br>')}</div><div class="mute" style="margin-top:8px">Código</div><div style="font-family:monospace;font-size:1.7rem;letter-spacing:.12em;font-weight:700">${esc(hostPair.code)}</div><p class="mute" style="margin:8px 0 0">Vence a las ${new Date(hostPair.expiresAt).toLocaleTimeString('es-EC',{hour:'2-digit',minute:'2-digit'})} y solo sirve una vez.</p><div class="grid" style="margin-top:10px"><button class="btn alt" data-link="host">Generar otro código</button><button class="btn alt" data-link="hostclose">Cerrar</button></div></div>`:'';
 return `<div class="card"><h2>Vincular un teléfono</h2><p class="mute">Lleva tu cuenta a otro dispositivo sin crear una cuenta nueva.</p><p class="mute" style="margin-bottom:4px"><b>En esta computadora (anfitriona):</b> abre el servicio de sincronización, guarda arriba su dirección y código, pulsa «Sincronizar ahora» para subir tus datos y luego muestra el código.</p><button class="btn full" data-link="host" ${hostBusy?'disabled':''}>${hostBusy?'Generando…':'Mostrar código para vincular un teléfono'}</button>${hostErr?`<p style="color:var(--neg)" role="alert">${esc(hostErr)}</p>`:''}${box}<hr style="border:0;border-top:1px solid var(--line);margin:14px 0"><p class="mute" style="margin-bottom:4px"><b>En este dispositivo (teléfono):</b> trae una cuenta de tu computadora.</p><button class="btn alt full" data-link="open">Vincular con mi computadora</button></div>`}
async function lkHost(){hostBusy=true;hostErr='';render();try{hostPair=await syncFetch('/api/pair/new',{method:'POST'})}catch(e){hostPair=null;hostErr=e.message+(/Ruta no encontrada/.test(e.message)?' Actualiza la carpeta sync-server a la versión 2.4.4 y vuelve a abrirla.':'')}hostBusy=false;render();}
const lkOrigAP=accountPanel;accountPanel=function(){return lkOrigAP()+linkPanel()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-link]');if(!b)return;e.preventDefault();const a=b.dataset.link;
 if(a==='open'){lkChoice='start';L={step:'conn',url:'',code:'',busy:false,err:''};render();window.scrollTo(0,0)}
 else if(a==='local'){lkChoice='local';render()}
 else if(a==='start'){lkChoice='start';render()}
 else if(a==='cancel'){L=null;render()}
 else if(a==='connect')lkConnect();
 else if(a==='next'){if(!L.sel)L.err='Elige una cuenta.';else{L.step='pw';L.err=''}render()}
 else if(a==='back'){L.step=L.step==='pw'?'pick':'conn';L.err='';render()}
 else if(a==='finish')lkFinish();
 else if(a==='host')lkHost();
 else if(a==='hostclose'){hostPair=null;hostErr='';render()}
},true);
document.addEventListener('change',e=>{if(L&&e.target.name==='lk-acc')L.sel=e.target.value},true);
document.addEventListener('submit',e=>{if(e.target.id!=='lk-form')return;e.preventDefault();if(!L||L.busy)return;if(L.step==='conn')lkConnect();else if(L.step==='pw')lkFinish();else document.querySelector('[data-link="next"]')?.click()},true);
window.addEventListener('load',()=>{if(L)render()});
