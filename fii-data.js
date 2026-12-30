/* Dados informados pelo usuário. Não são cotações de mercado em tempo real. */
(function(root){
  'use strict';
  const KEY='analise-financeira:v1:fii-manual-records';
  const fields=['price','dividend','average','quantity','saleFees'];
  function ticker(v){return String(v||'').trim().toUpperCase();}
  function validTicker(v){return /^[A-Z0-9]{4,20}$/.test(v);}
  function read(storage){try{const v=JSON.parse(storage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return {};}}
  function get(storage,symbol){const key=ticker(symbol);if(!validTicker(key))return null;const r=read(storage)[key];return r&&typeof r==='object'&&typeof r.editedAt==='number'?r:null;}
  function put(storage,symbol,raw){
    const key=ticker(symbol);if(!validTicker(key))return null;
    const records=read(storage),r={editedAt:Date.now()};for(const field of fields)r[field]=String(raw[field]??'');
    records[key]=r;
    const trimmed=Object.fromEntries(Object.entries(records).sort((a,b)=>(b[1]?.editedAt||0)-(a[1]?.editedAt||0)).slice(0,100));
    try{storage.setItem(KEY,JSON.stringify(trimmed));return r;}catch{return null;}
  }
  const api={KEY,fields,ticker,validTicker,get,put};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FiiData=api;
})(globalThis);
