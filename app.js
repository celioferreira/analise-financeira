'use strict';
const $=id=>document.getElementById(id);
const defaults={ticker:'GARE11',price:'8,15',dividend:'0,083',cdi:'13,65',cdb:'100',margin:'1',cut:'0'};
const storageKey='analise-financeira:v1:fii-cdb';
let storageOK=true;
try{
  const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
  if(saved&&typeof saved==='object') for(const k of Object.keys(defaults)) if(typeof saved[k]==='string') $(k).value=saved[k];
}catch{storageOK=false;}
const fmt=(n,d=2)=>n.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const percent=n=>fmt(n)+'%';
const fieldNames={price:'cotação (maior ou igual a R$ 0,01)',dividend:'dividendo mensal (zero ou positivo)',cdi:'CDI anual (0 a 100%)',cdb:'percentual do CDI (0 a 1.000%)',margin:'margem (0 a 100 p.p.)',cut:'redução (0 a 100%)'};
function render(){
  const raw={}; for(const k of Object.keys(defaults)) raw[k]=$(k).value;
  const values=Object.fromEntries(Object.keys(fieldNames).map(k=>[k,Finance.parse(raw[k])]));
  const r=Finance.compare(values);
  $('result-ticker').textContent=raw.ticker.trim().toUpperCase()||'FII';
  for(const k of Object.keys(fieldNames)) $(k).removeAttribute('aria-invalid');
  document.querySelectorAll('[data-margin]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.margin)===values.margin)));
  if(r.error){
    $('error').hidden=false;
    $('error').textContent=r.error==='required'?'Informe CDI ou margem positiva para calcular o alvo.':'Verifique o campo: '+fieldNames[r.error]+'.';
    if($(r.error)) $(r.error).setAttribute('aria-invalid','true');
    for(const id of ['target','monthly','annual','net','required','effective','fii-bar-text','cdb-bar-text','equation']) $(id).textContent='—';
    $('distance').textContent='';$('status').className='status invalid';$('status').textContent='Aguardando dados válidos';$('fii-bar').style.width='0';$('cdb-bar').style.width='0';
    return;
  }
  $('error').hidden=true;
  $('target').textContent=money(r.target);
  $('status').className='status '+(r.meets?'good':'');
  $('status').textContent=r.meets?'✓ Cotação atende ao critério de DY':'Cotação acima do preço-alvo';
  $('distance').textContent=r.target===0?'Sem preço positivo que atenda ao DY exigido.':r.meets?(Math.abs(r.distance)<0.005?'Cotação no limite do alvo.':fmt(Math.abs(r.distance))+'% de distância até o limite, a partir da cotação.'):'Queda necessária: '+percent(r.distance);
  for(const id of ['monthly','annual','net','required']) $(id).textContent=percent(r[id]);
  $('effective').textContent=fmt(r.effective)+' p.p.';
  $('fii-bar-text').textContent=percent(r.annual);$('cdb-bar-text').textContent=percent(r.net);
  const base=Math.max(r.annual,r.net,r.required,0.01);
  $('fii-bar').style.width=(r.annual/base*100)+'%';$('cdb-bar').style.width=(r.net/base*100)+'%';
  $('equation').textContent='Preço-alvo = (R$ '+fmt(r.projected,4)+' × 12) ÷ ('+fmt(r.required)+' ÷ 100) = '+money(r.target)+'.';
  try{localStorage.setItem(storageKey,JSON.stringify(raw));storageOK=true;}catch{storageOK=false;}
  $('storage-note').textContent=storageOK?'Preferências salvas neste dispositivo.':'Não foi possível salvar preferências neste navegador.';
}
$('calculator').addEventListener('input',render);
$('calculator').addEventListener('submit',e=>e.preventDefault());
$('reset').addEventListener('click',()=>{for(const k of Object.keys(defaults)) $(k).value=defaults[k];render();});
document.querySelectorAll('[data-margin]').forEach(b=>b.addEventListener('click',()=>{$('margin').value=b.dataset.margin;render();}));
if(Finance.parse($('cut').value)>0) $('cut').closest('details').open=true;
render();
let promptEvent=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;});
$('install').addEventListener('click',async()=>{if(promptEvent){const p=promptEvent;promptEvent=null;await p.prompt();}else $('install-dialog').showModal();});
$('close-dialog').addEventListener('click',()=>$('install-dialog').close());
function displayMode(){if(matchMedia('(display-mode: standalone)').matches||navigator.standalone) $('install').hidden=true;}
window.addEventListener('appinstalled',()=>{$('install').hidden=true;});displayMode();
let offlineReady=false;
function updateConnection(){ $('offline-note').textContent=offlineReady?(navigator.onLine?'Pronto para uso offline.':'Você está offline. Os cálculos continuam disponíveis.'):'Modo offline ainda não preparado. Abra pelo endereço HTTPS ou localhost.'; }
window.addEventListener('online',updateConnection);window.addEventListener('offline',updateConnection);
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offlineReady=true;updateConnection();}).catch(updateConnection);
}else updateConnection();
