/* Cálculos independentes da interface, reutilizáveis em novas calculadoras. */
(function(root){
  'use strict';
  function parse(value){
    const s=String(value).trim();
    if(!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(s)) return NaN;
    return Number(s.replace(',','.'));
  }
  function compare({price,dividend,cdi,cdb,margin,cut=0,ir=17.5}){
    const values={price,dividend,cdi,cdb,margin,cut,ir};
    const limits={price:[0.01,1000000],dividend:[0,1000000],cdi:[0,100],cdb:[0,1000],margin:[0,100],cut:[0,100],ir:[0,100]};
    for(const [key,v] of Object.entries(values)){
      if(!Number.isFinite(v)||v<limits[key][0]||v>limits[key][1]) return {error:key};
    }
    const gross=Math.expm1(252*Math.log1p(Math.expm1(Math.log1p(cdi/100)/252)*cdb/100));
    if(![15,17.5,20,22.5].includes(ir)) return {error:"ir"};
    const net=gross*(1-ir/100)*100;
    const required=net+margin;
    if(required<=0) return {error:'required'};
    const projected=dividend*(1-cut/100);
    const monthly=projected/price*100;
    const annual=monthly*12;
    const exactTarget=projected*1200/required;
    const target=Math.floor(exactTarget*100+1e-9)/100;
    return {net,required,monthly,annual,effective:annual-net,target,meets:price<=target+1e-9,distance:(1-target/price)*100,projected};
  }
  const api={parse,compare};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else root.Finance=api;
})(globalThis);
