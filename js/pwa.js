// MI DÍA 2.2 — pwa.js
// Scripts clásicos cargados en orden para conservar las dependencias existentes.
if('serviceWorker' in navigator)addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
