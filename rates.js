/* Banco Central: CDI anualizado (SGS 4389), meta Selic (SGS 432). */
(function(root){
  'use strict';
  const SERIES={cdi:4389,selic:432};
  const DAY=24*60*60*1000;
  const KEY='analise-financeira:v1:market-rates';
  function dateOK(s){
    if(typeof s!=='string'||!/^\d{2}\/\d{2}\/\d{4}$/.test(s))return false;
    const [d,m,y]=s.split('/').map(Number),dt=new Date(Date.UTC(y,m-1,d));
    return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d;
  }
  function dateKey(s){return s.split('/').reverse().join('-');}
  function brDate(epoch){return new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',year:'numeric'}).format(epoch);}
  function validRate(r){return !!r&&typeof r.value==='number'&&Number.isFinite(r.value)&&r.value>=0&&r.value<=100&&dateOK(r.date)&&dateKey(r.date)<=dateKey(brDate(Date.now()));}
  function validSnapshot(r){return !!r&&validRate(r.cdi)&&validRate(r.selic)&&typeof r.fetchedAt==='number'&&Number.isFinite(r.fetchedAt)&&r.fetchedAt>0&&r.fetchedAt<=Date.now()+300000;}
  function read(storage){try{const s=JSON.parse(storage.getItem(KEY)||'null');return validSnapshot(s)?s:null;}catch{return null;}}
  function save(storage,s){try{storage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
  async function request(series,fetcher,signal){
    const today=brDate(Date.now()),start=brDate(Date.now()-31*DAY);
    const url='https://api.bcb.gov.br/dados/serie/bcdata.sgs.'+series+'/dados?formato=json&dataInicial='+start+'&dataFinal='+today;
    const res=await fetcher(url,{signal,cache:'no-store',credentials:'omit',headers:{Accept:'application/json'}});
    if(!res.ok)throw Error('HTTP '+res.status);
    const data=await res.json();
    if(!Array.isArray(data)||!data.length)throw Error('Resposta inesperada');
    const rates=data.filter(raw=>raw&&typeof raw.valor==='string'&&/^\d+(?:[.,]\d+)?$/.test(raw.valor)).map(raw=>({value:Number(raw.valor.replace(',','.')),date:raw.data})).filter(validRate).sort((a,b)=>dateKey(b.date).localeCompare(dateKey(a.date)));
    if(!rates.length)throw Error('Taxa inválida');
    return rates[0];
  }
  async function fetchLatest(fetcher=globalThis.fetch){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),12000);
    try{
      const [cdi,selic]=await Promise.all([request(SERIES.cdi,fetcher,controller.signal),request(SERIES.selic,fetcher,controller.signal)]);
      return {cdi,selic,fetchedAt:Date.now()};
    }finally{clearTimeout(timer);}
  }
  function stale(s,now=Date.now()){return !s||now-s.fetchedAt>=DAY;}
  const api={SERIES,KEY,read,save,fetchLatest,stale,validSnapshot};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MarketRates=api;
})(globalThis);
