/* Cálculos independentes da interface, reutilizáveis em novas calculadoras. */
(function(root){
  'use strict';
  function parse(value){
    const s=String(value).trim();
    if(!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(s)) return NaN;
    return Number(s.replace(',','.'));
  }
  function returns({price,dividend,cdi,cdb,cut=0,ir=17.5}){
    const values={price,dividend,cdi,cdb,cut,ir};
    const limits={price:[0.01,1000000],dividend:[0,1000000],cdi:[0,100],cdb:[0,1000],cut:[0,100],ir:[0,100]};
    for(const [key,v] of Object.entries(values)){
      if(!Number.isFinite(v)||v<limits[key][0]||v>limits[key][1]) return {error:key};
    }
    const gross=Math.expm1(252*Math.log1p(Math.expm1(Math.log1p(cdi/100)/252)*cdb/100));
    if(![15,17.5,20,22.5].includes(ir)) return {error:"ir"};
    const net=gross*(1-ir/100)*100;
    const projected=dividend*(1-cut/100);
    const monthly=projected/price*100;
    return {net,monthly,annual:monthly*12,projected};
  }
  function compare({price,dividend,cdi,cdb,margin,cut=0,ir=17.5}){
    const r=returns({price,dividend,cdi,cdb,cut,ir});
    if(r.error)return r;
    if(!Number.isFinite(margin)||margin<0||margin>100)return {error:'margin'};
    const required=r.net+margin;
    if(required<=0) return {error:'required'};
    const exactTarget=r.projected*1200/required;
    const target=Math.floor(exactTarget*100+1e-9)/100;
    return {...r,required,effective:r.annual-r.net,target,meets:price<=target+1e-9,distance:(1-target/price)*100};
  }
  function portfolio({price,dividend,cdi,cdb,margin=0,cut=0,ir=17.5,average,quantity,saleFees=0,futureLoss=0}){
    const r=returns({price,dividend,cdi,cdb,cut,ir});
    if(r.error)return r;
    if(!Number.isFinite(margin)||margin<0||margin>100)return {error:'margin'};
    if(!Number.isFinite(futureLoss)||futureLoss<0||futureLoss>100)return {error:'futureLoss'};
    if(!Number.isFinite(average)||average<0.01||average>1000000)return {error:'average'};
    if(!Number.isSafeInteger(quantity)||quantity<1||quantity>1000000000)return {error:'quantity'};
    const acquisition=average*quantity,sale=price*quantity;
    if(!Number.isFinite(saleFees)||saleFees<0||saleFees>sale)return {error:'saleFees'};
    const taxableGain=Math.max(0,sale-acquisition-saleFees);
    const saleTax=Math.round((taxableGain*0.20+1e-9)*100)/100;
    const reinvest=sale-saleFees-saleTax, incomeFii=r.projected*12*quantity,incomeCdb=reinvest*r.net/100;
    const finalFii=sale*(1-futureLoss/100)+incomeFii,finalCdb=reinvest+incomeCdb;
    return {...r,required:r.net+margin,effective:r.annual-r.net,acquisition,sale,saleFees,taxableGain,saleTax,gain:sale-acquisition,gainPercent:(sale-acquisition)/acquisition*100,reinvest,incomeFii,incomeCdb,incomeDifference:incomeFii-incomeCdb,yieldAverage:r.projected*1200/average,finalFii,finalCdb,wealthDifference:finalFii-finalCdb};
  }
  const api={parse,compare,portfolio};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else root.Finance=api;
})(globalThis);
