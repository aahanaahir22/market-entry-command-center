(function(root){
'use strict';
const regions=[
{code:'UK',name:'United Kingdom',city:'London',lat:51.5072,lon:-0.1276,pop:101000,denominator:'2025 wholesale VAT/PAYE businesses (ONS E02; rounded)',fit:.12,reach:.25,cap:45,acv:6000,lag:3,opps:12,win:.20,churn:.04,expand:.06,partner:.10,commission:.15,setup:850,repCost:5500,marketing:3200,opex:2000,gm:.80,fx:.79},
{code:'UAE',name:'United Arab Emirates',city:'Dubai',lat:25.2048,lon:55.2708,pop:24780,denominator:'Dubai Chamber 2025 new members × wholesale/retail share (E07/E08); cohort proxy, not stock',fit:.20,reach:.30,cap:50,acv:7000,lag:3,opps:14,win:.22,churn:.05,expand:.05,partner:.65,commission:.15,setup:900,repCost:4800,marketing:2600,opex:2300,gm:.80,fx:3.67},
{code:'SG',name:'Singapore',city:'Singapore',lat:1.3521,lon:103.8198,pop:57715,denominator:'2024 wholesale establishments (SingStat E12); potential site duplication',fit:.12,reach:.22,cap:40,acv:7500,lag:4,opps:10,win:.18,churn:.04,expand:.07,partner:.40,commission:.15,setup:1100,repCost:6000,marketing:2500,opex:2200,gm:.80,fx:1.35}
];
const scenarios={Conservative:{volume:.70,win:.75,price:.90,churn:1.5,lag:2,marketing:1.10},Base:{volume:1,win:1,price:1,churn:1,lag:0,marketing:1},Aggressive:{volume:1.30,win:1.15,price:1.05,churn:.75,lag:-1,marketing:1.20}};
function runMarket(r,scenario='Base',adjust={}){
const s=scenarios[scenario],o={...r,...adjust};const lag=Math.max(1,o.lag+s.lag),acv=o.acv*s.price,monthlyChurn=1-Math.pow(1-Math.min(.99,o.churn*s.churn),1/12),expansion=Math.pow(1+o.expand,1/12)-1;
let logos=0,mrr=0,priorRevenue=0,receivable=0,cash=0;const rows=[];
for(let month=1;month<=36;month++){
const fte=month<=12?1:month<=24?2:3,opp=o.opps*s.volume*fte,wins=month>lag?rows[month-lag-1].opps*Math.min(1,o.win*s.win):0,lost=logos*monthlyChurn,lostMRR=mrr*monthlyChurn,upsell=(mrr-lostMRR)*expansion,newMRR=wins*acv/12;
logos=logos-lost+wins;mrr=mrr-lostMRR+upsell+newMRR;
const subscription=mrr,implementation=wins*o.setup,revenue=subscription+implementation,commission=subscription*o.partner*o.commission,cogs=revenue*(1-o.gm),gross=revenue-cogs-commission,payroll=fte*o.repCost,marketing=o.marketing*s.marketing,expense=payroll+marketing+o.opex,operating=gross-expense,collection=priorRevenue;receivable+=revenue-collection;cash+=collection-cogs-commission-expense;priorRevenue=revenue;
rows.push({month,fte,opps:opp,wins,lost,logos,newMRR,lostMRR,upsell,mrr,arr:mrr*12,subscription,implementation,revenue,commission,cogs,gross,payroll,marketing,opex:o.opex,expense,operating,collection,receivable,cash});
}
return rows;
}
function runPortfolio(scenario='Base',adjust={}){const byMarket=regions.map(r=>({code:r.code,rows:runMarket(r,scenario,adjust[r.code]||{})}));const rows=Array.from({length:36},(_,i)=>{let out={month:i+1};for(const key of Object.keys(byMarket[0].rows[i]))if(key!=='month')out[key]=byMarket.reduce((t,r)=>t+r.rows[i][key],0);return out});return {byMarket,rows}}
function metrics(rows,startingCash=500000){const last=rows.at(-1),sum=k=>rows.reduce((a,r)=>a+r[k],0),wins=sum('wins'),salesPayrollAndMarketingPerWin=wins?(sum('payroll')+sum('marketing'))/wins:null,gm=sum('revenue')?sum('gross')/sum('revenue'):null,arpa=last.logos?last.mrr/last.logos:null,monthlyLoss=sum('lost')/Math.max(1,rows.slice(0,-1).reduce((t,r)=>t+r.logos,0)),ltv=arpa&&gm&&monthlyLoss?arpa*gm/monthlyLoss:null;return {arr:last.arr,logos:last.logos,bookings:sum('newMRR')*12,revenue:sum('revenue'),grossMargin:gm,cac:salesPayrollAndMarketingPerWin,ltv,payback:salesPayrollAndMarketingPerWin&&arpa&&gm?salesPayrollAndMarketingPerWin/(arpa*gm):null,cash:startingCash+last.cash,minCash:startingCash+Math.min(0,...rows.map(r=>r.cash)),runway:rows.find(r=>startingCash+r.cash<0)?.month??'>36',breakEven:rows.find(r=>r.operating>=0&&r.revenue>0)?.month??null,receivable:last.receivable,nrr: rows[23].mrr ? rows.slice(24).reduce((factor,r,i)=>factor*(1+(-r.lostMRR+r.upsell)/rows[i+23].mrr),1):null}}
function size(r){const tam=r.pop*r.acv,sam=Math.floor(r.pop*r.fit*r.reach),som=Math.min(sam,Math.floor(runMarket(r,'Base').at(-1).logos));return {tam,samAccounts:sam,sam:sam*r.acv,somAccounts:som,som:som*r.acv}}
const api={regions,scenarios,runMarket,runPortfolio,metrics,size};if(typeof module!=='undefined')module.exports=api;else root.MECC=api;
})(typeof window==='undefined'?globalThis:window);
