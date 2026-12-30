'use strict';
const $=id=>document.getElementById(id);
const defaults={ticker:'GARE11',price:'8,15',dividend:'0,083',cdi:'13,65',cdb:'100',margin:'0',cut:'0',ir:'17,5',selic:'13,75',difference:'0,10',average:'8,40',quantity:'100',saleFees:'0','future-loss':'0'};
const storageKey='analise-financeira:v1:fii-cdb';
let storageOK=true;
let analysis='compra',activeTicker='GARE11',fiiSource='Dados de exemplo · editáveis',mode='atual',simBase='cdi',market=null,refreshing=false,queryFailed=false,marketStored=true;
try{market=MarketRates.read(localStorage);}catch{}
try{
  const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
  if(saved&&typeof saved==='object'){
    for(const k of Object.keys(defaults)) if(typeof saved[k]==='string') $(k).value=saved[k];
    if(saved.mode==='simulacao') mode=saved.mode;
    if(saved.simBase==='selic') simBase=saved.simBase;
    if(saved.analysis==='carteira') analysis=saved.analysis;
    if(typeof saved.fiiSource==='string') fiiSource=saved.fiiSource;else fiiSource='Dados anteriores · entrada manual';
    if(FiiData.ticker(saved.ticker)!=='GARE11'&&typeof saved.average!=='string'){ $('average').value='';$('quantity').value=''; }
  }
}catch{storageOK=false;}
$('ticker').value=$('ticker').value.toUpperCase();
activeTicker=FiiData.ticker($('ticker').value);
const fmt=(n,d=2)=>n.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const percent=n=>fmt(n)+'%';
const taxPeriods={'22,5':'Até 180 dias','20':'181 a 360 dias','17,5':'361 a 720 dias','15':'Acima de 720 dias'};
const fieldNames={price:'cotação (maior ou igual a R$ 0,01)',dividend:'dividendo mensal (zero ou positivo)',cdi:'CDI anual (0 a 100%)',cdb:'percentual do CDI (0 a 1.000%)',margin:'margem (0 a 100 p.p.)',cut:'redução (0 a 100%)',ir:'alíquota de IR',average:'preço médio (maior ou igual a R$ 0,01)',quantity:'quantidade de cotas (inteiro positivo)',saleFees:'Custos operacionais de venda (de zero até o valor bruto da venda)','futureLoss':'desvalorização futura da cota (0 a 100%)'};
function showRates(){
  $('current-rates').hidden=mode!=='atual';
  $('simulation-rates').hidden=mode!=='simulacao';
  $('sim-cdi').hidden=simBase!=='cdi';$('sim-selic').hidden=simBase!=='selic';
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  document.querySelectorAll('[data-base]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.base===simBase)));
  const estimated=Finance.parse($('selic').value)-Finance.parse($('difference').value);
  $('estimated-cdi').textContent=Number.isFinite(estimated)&&estimated>=0&&estimated<=100?percent(estimated):'—';
  $('actual-cdi').textContent=market?percent(market.cdi.value):'—';
  $('actual-selic').textContent=market?percent(market.selic.value):'—';
  $('cdi-date').textContent=market?'Ref. '+market.cdi.date:'';
  $('selic-date').textContent=market?'Ref. '+market.selic.date:'';
  $('last-query').textContent=market?'Consulta: '+new Date(market.fetchedAt).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'}):'Sem consulta bem-sucedida';
  $('refresh-rates').disabled=refreshing;
  const status=$('rate-status');
  status.className='rate-status';
  if(refreshing){status.textContent='Consultando Banco Central…';}
  else if(!market){status.textContent=navigator.onLine?'Taxas indisponíveis. Atualize ou use Simulação.':'Offline · Sem taxas armazenadas. Use Simulação.';status.classList.add('warning');}
  else if(!navigator.onLine){status.textContent='Offline · Últimas taxas armazenadas'+(MarketRates.stale(market)?' · Consulte ao reconectar.':'');}
  else if(queryFailed||MarketRates.stale(market)){status.textContent=queryFailed?'Não foi possível atualizar. Últimas taxas consultadas.':'Consulta há mais de 24h. Atualize para confirmar.';status.classList.add('warning');}
  else{status.textContent='Consulta recente';status.classList.add('good');}
  if(!marketStored&&market)status.textContent+=' · Armazenamento indisponível.';
}
function persist(raw){
  try{localStorage.setItem(storageKey,JSON.stringify({...raw,mode,simBase,analysis,fiiSource}));storageOK=true;}catch{storageOK=false;}
  $('storage-note').textContent=storageOK?'Preferências salvas neste dispositivo.':'Não foi possível salvar preferências neste navegador.';
}
function showAnalysis(){
  $('analysis-title').textContent=analysis==='carteira'?'Manter ou vender o FII?':'Qual o preço-alvo do FII?';
  $('price-label').textContent=analysis==='carteira'?'Preço de venda':'Cotação atual';
  $('portfolio-fields').hidden=analysis!=='carteira';
  $('sale-cost-fields').hidden=analysis!=='carteira';
  $('purchase-result').hidden=analysis==='carteira';
  $('portfolio-result').hidden=analysis!=='carteira';
  $('portfolio-method').hidden=analysis!=='carteira';
  for(const id of ['purchase-margin','required-metric','effective-metric','required-comparison','margin-disclaimer']) $(id).hidden=false;
  $('purchase-method').hidden=analysis==='carteira';
  $('margin-status-row').hidden=analysis!=='carteira';
  $('advanced-title').textContent=analysis==='carteira'?'Simular riscos e custos da venda':'Simular redução dos dividendos';
  $('fii-source').textContent=fiiSource;
  document.querySelectorAll('[data-analysis]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.analysis===analysis)));
}
const portfolioIds=['portfolio-difference','acquisition','sale-value','sale-gain','sale-gain-percent','sale-tax','sale-fees-value','reinvest','yield-average','yield-sale','portfolio-fii-text','portfolio-cdb-text','final-fii','final-cdb','wealth-difference'];
function clearPortfolio(){
  for(const id of portfolioIds) $(id).textContent='—';
  $('sale-gain-group').className='sale-gain-group';
  $('portfolio-status').textContent='Aguardando dados válidos';
  $('future-loss-row').hidden=true;
  $('future-loss-value').textContent='—';
  $('margin-status').textContent='—';$('margin-status').className='';
  $('sale-fees-row').hidden=true;
  $('portfolio-cost-note').textContent='';
  $('portfolio-fii-bar').style.width='0';$('portfolio-cdb-bar').style.width='0';
}
function renderPortfolio(r,raw){
  const delta=r.incomeDifference;
  const loss=Finance.parse(raw['future-loss']);
  $('final-fii-label').textContent=loss>0?'Saldo final — FII, queda '+percent(loss):'Saldo final — FII, cota estável';
  $('future-loss-row').hidden=loss<=0;
  $('future-loss-value').textContent=money(-r.sale*loss/100);
  const meets=r.annual+1e-9>=r.required;
  $('margin-status').textContent=meets?'DY atende':'DY abaixo da meta';
  $('margin-status').className=meets?'gain-positive':'gain-negative';
  $('portfolio-difference').textContent=money(Math.abs(delta));
  $('portfolio-status').textContent=Math.abs(delta)<0.005?'Rendimentos projetados equivalentes':delta>0?'Maior rendimento projetado no FII':'Maior rendimento projetado no CDB';
  $('portfolio-cost-note').textContent='IR estimado por operação, sem compensações ou IR retido.';
  $('sale-fees-row').hidden=r.saleFees===0;
  for(const [id,k] of Object.entries({'acquisition':'acquisition','sale-value':'sale','sale-gain':'gain','sale-tax':'saleTax','sale-fees-value':'saleFees','reinvest':'reinvest','portfolio-fii-text':'incomeFii','portfolio-cdb-text':'incomeCdb','final-fii':'finalFii','final-cdb':'finalCdb','wealth-difference':'wealthDifference'})) $(id).textContent=money(r[k]);
  const gainSign=Math.abs(r.gain)<0.005?'':r.gain>0?'gain-positive':'gain-negative';
  $('sale-gain-group').className='sale-gain-group '+gainSign;
  const roundedGain=Math.round(r.gainPercent*100)/100;
  $('sale-gain-percent').textContent=(roundedGain>0?'+':'')+percent(roundedGain===0?0:roundedGain);
  $('yield-average').textContent=percent(r.yieldAverage);$('yield-sale').textContent=percent(r.annual);
  const base=Math.max(r.incomeFii,r.incomeCdb,0.01);
  $('portfolio-fii-bar').style.width=(100*r.incomeFii/base)+'%';
  $('portfolio-cdb-bar').style.width=(100*r.incomeCdb/base)+'%';
}
function render(){
  const raw={}; for(const k of Object.keys(defaults)) raw[k]=$(k).value;
  const values=Object.fromEntries(Object.keys(fieldNames).map(k=>[k,Finance.parse(raw[k==='futureLoss'?'future-loss':k])]));
  showRates();showAnalysis();
  let missing=false,invalidSimulation=false;
  if(mode==='atual'){missing=!market;values.cdi=market?market.cdi.value:NaN;}
  else if(simBase==='selic'){
    const s=Finance.parse(raw.selic),d=Finance.parse(raw.difference);
    invalidSimulation=![s,d].every(x=>Number.isFinite(x)&&x>=0&&x<=100)||d>s;
    values.cdi=invalidSimulation?NaN:s-d;
  }
  const r=analysis==='carteira'?Finance.portfolio(values):Finance.compare(values);
  persist(raw);
  $('ir-text').textContent=raw.ir+'%';
  $('ir-period').textContent=taxPeriods[raw.ir]||'—';
  $('result-ticker').textContent=raw.ticker.trim().toUpperCase()||'FII';
  for(const k of Object.keys(fieldNames)) if(k!=='futureLoss') $(k).removeAttribute('aria-invalid');
  $('future-loss').removeAttribute('aria-invalid');
  document.querySelectorAll('[data-margin]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.margin)===values.margin)));
  if(r.error){
    clearPortfolio();
    if(missing)$('portfolio-status').textContent='Aguardando taxas do Banco Central';
    $('error').hidden=missing;
    $('error').textContent=invalidSimulation?'Verifique a Selic e a diferença estimada (não pode superar a Selic).':r.error==='required'?'Informe CDI ou margem positiva para calcular o alvo.':'Verifique o campo: '+fieldNames[r.error]+'.';
    if(!missing&&$(r.error==='futureLoss'?'future-loss':r.error)) $(r.error==='futureLoss'?'future-loss':r.error).setAttribute('aria-invalid','true');
    for(const id of ['target','monthly','annual','net','required','effective','fii-bar-text','cdb-bar-text','required-bar-text','equation']) $(id).textContent='—';
    $('distance').textContent='';$('status').className='status invalid';$('status').textContent=missing?'Aguardando taxas do Banco Central':'Aguardando dados válidos';$('fii-bar').style.width='0';$('cdb-bar').style.width='0';$('required-bar').style.width='0';
    return;
  }
  $('error').hidden=true;
  for(const id of ['monthly','annual','net']) $(id).textContent=percent(r[id]);
  $('fii-bar-text').textContent=percent(r.annual);$('cdb-bar-text').textContent=percent(r.net);
  if(analysis==='carteira'){
    renderPortfolio(r,raw);
    $('required').textContent=percent(r.required);$('effective').textContent=fmt(r.effective)+' p.p.';
    $('required-bar-text').textContent=percent(r.required);
    const base=Math.max(r.annual,r.net,r.required,0.01);
    $('fii-bar').style.width=(r.annual/base*100)+'%';$('cdb-bar').style.width=(r.net/base*100)+'%';$('required-bar').style.width=(r.required/base*100)+'%';
    return;
  }
  $('target').textContent=money(r.target);
  $('status').className='status '+(r.meets?'good':'');
  $('status').textContent=r.meets?'✓ Cotação atende ao critério de DY':'Cotação acima do preço-alvo';
  $('distance').textContent=r.target===0?'Sem preço positivo que atenda ao DY exigido.':r.meets?(Math.abs(r.distance)<0.005?'Cotação no limite do alvo.':fmt(Math.abs(r.distance))+'% de distância até o limite, a partir da cotação.'):'Queda necessária: '+percent(r.distance);
  for(const id of ['monthly','annual','net','required']) $(id).textContent=percent(r[id]);
  $('effective').textContent=fmt(r.effective)+' p.p.';
  $('fii-bar-text').textContent=percent(r.annual);$('cdb-bar-text').textContent=percent(r.net);$('required-bar-text').textContent=percent(r.required);
  const base=Math.max(r.annual,r.net,r.required,0.01);
  $('fii-bar').style.width=(r.annual/base*100)+'%';$('cdb-bar').style.width=(r.net/base*100)+'%';$('required-bar').style.width=(r.required/base*100)+'%';
  $('equation').textContent='Preço-alvo = (R$ '+fmt(r.projected,4)+' × 12) ÷ ('+fmt(r.required)+' ÷ 100) = '+money(r.target)+'.';
}
function localDate(epoch){return new Date(epoch).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'});}
function lookupFii(){
  const key=FiiData.ticker($('ticker').value);
  let record=null;try{record=FiiData.get(localStorage,key);}catch{}
  if(record){
    for(const k of FiiData.fields) $(k).value=typeof record[k]==='string'?record[k]:(k==='saleFees'?'0':'');
    fiiSource='Dados manuais salvos em '+localDate(record.editedAt);
  }else{fiiSource='Nenhum dado salvo para este ticker. Consulte a B3 e preencha manualmente.';}
  render();
}
$('calculator').addEventListener('input',e=>{
  if(e.target.id==='ticker'){
    const field=e.target;
    const upper=field.value.toUpperCase();
    if(field.value!==upper){
      const start=field.selectionStart,end=field.selectionEnd;
      field.value=upper;
      if(typeof field.setSelectionRange==='function'&&start!==null&&end!==null&&Number.isInteger(start)&&Number.isInteger(end))field.setSelectionRange(start,end);
    }
    const key=FiiData.ticker(field.value);
    if(key!==activeTicker){
      activeTicker=key;
      for(const k of FiiData.fields) $(k).value=k==='saleFees'?'0':'';
      fiiSource='Ticker alterado · busque os dados salvos ou preencha.';
    }
  }else if(FiiData.fields.includes(e.target.id)){
    const raw=Object.fromEntries(FiiData.fields.map(k=>[k,$(k).value]));
    let record=null;try{record=FiiData.put(localStorage,$('ticker').value,raw);}catch{}
    fiiSource=record?'Dados manuais salvos em '+localDate(record.editedAt):'Dados inseridos manualmente';
  }
  render();
});
$('lookup-fii').addEventListener('click',lookupFii);
document.querySelectorAll('[data-analysis]').forEach(b=>b.addEventListener('click',()=>{analysis=b.dataset.analysis;render();}));
$('ir').addEventListener('change',render);
$('calculator').addEventListener('submit',e=>e.preventDefault());
$('reset').addEventListener('click',()=>{for(const k of Object.keys(defaults)) $(k).value=defaults[k];mode='atual';simBase='cdi';analysis='compra';activeTicker=defaults.ticker;fiiSource='Dados de exemplo · editáveis';render();});
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;render();}));
document.querySelectorAll('[data-base]').forEach(b=>b.addEventListener('click',()=>{simBase=b.dataset.base;render();}));
async function refreshRates(){
  if(refreshing||!navigator.onLine){showRates();return;}
  refreshing=true;queryFailed=false;showRates();
  try{market=await MarketRates.fetchLatest();try{marketStored=MarketRates.save(localStorage,market);}catch{marketStored=false;}}
  catch{queryFailed=true;}
  finally{refreshing=false;render();}
}
$('refresh-rates').addEventListener('click',refreshRates);
window.addEventListener('online',refreshRates);
window.addEventListener('offline',showRates);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){showRates();if(mode==='atual'&&navigator.onLine&&MarketRates.stale(market))refreshRates();}});
setInterval(showRates,60000);
document.querySelectorAll('[data-margin]').forEach(b=>b.addEventListener('click',()=>{$('margin').value=b.dataset.margin;render();}));
if(Finance.parse($('cut').value)>0||Finance.parse($('saleFees').value)>0||Finance.parse($('future-loss').value)>0) $('cut').closest('details').open=true;
render();
if(navigator.onLine)refreshRates();
let promptEvent=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;});
$('install').addEventListener('click',async()=>{if(promptEvent){const p=promptEvent;promptEvent=null;await p.prompt();}else $('install-dialog').showModal();});
$('close-dialog').addEventListener('click',()=>$('install-dialog').close());
function displayMode(){if(matchMedia('(display-mode: standalone)').matches||navigator.standalone) $('install').hidden=true;}
window.addEventListener('appinstalled',()=>{$('install').hidden=true;});displayMode();
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js').catch(error=>console.warn('Cache offline indisponível:',error));
}
