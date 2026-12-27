(function(root){
"use strict";
const VERSION="7.0.0";
const markets={
 UK:{name:"United Kingdom",city:"London",pool:3030,denominator:"101,000 UK wholesale VAT/PAYE businesses (registered firms; ONS 2026 Table 3); fit .12 × reach .25",sources:["E02","E05","E06","E17"],acv:6000,lag:3,opps:12,win:.20,churn:.04,expand:.06,partner:.10,setup:850,repCost:5500,marketing:3200,opex:2000,launchCost:20000,capacity:3,route:"Direct"},
 UAE:{name:"United Arab Emirates",city:"Dubai",pool:1486,denominator:"24,781 Dubai Chamber new-member wholesale/retail cohort proxy; NOT a stock of unique UAE firms; fit .20 × reach .30",sources:["E07","E08","E09","E10","E21"],acv:7000,lag:3,opps:14,win:.22,churn:.05,expand:.05,partner:.65,setup:900,repCost:4800,marketing:2600,opex:2300,launchCost:16000,capacity:4,route:"Partner-led"},
 SG:{name:"Singapore",city:"Singapore",pool:1523,denominator:"57,715 Singapore wholesale establishments (potential firm duplication; E12); fit .12 × reach .22",sources:["E12","E13","E14","E22"],acv:7500,lag:4,opps:10,win:.18,churn:.04,expand:.07,partner:.40,setup:1100,repCost:6000,marketing:2500,opex:2200,launchCost:24000,capacity:3,route:"Hybrid"}
};
const codes=Object.keys(markets),scenarios={Base:{volume:1,win:1,price:1,churn:1,lag:0,marketing:1,collection:0,commission:1},Downside:{volume:.75,win:.75,price:.9,churn:1.5,lag:2,marketing:1.15,collection:1,commission:1.2},Upside:{volume:1.2,win:1.15,price:1.05,churn:.75,lag:-1,marketing:1,collection:0,commission:1}};
const defaults={cash:500000,reserve:100000,maxReps:4,maxMarkets:2,minMargin:.65,maxPayback:24,scenario:"Base",shock:"none",objective:"growth",central:4000,collection:1,badDebt:.01,commission:.15,cogs:.20,contraction:.02,tax:0,capex:0,capacityScale:1,poolScale:1,priceScale:1,winScale:1};
const shocks={none:{},slow:{lag:2},cac:{marketing:1.3},commission:{commission:1.5},conversion:{win:.75},capacity:{capacity:.60},collection:{collection:2},fx:{price:.90}};
const finite=(x,name,min,max)=>{if(typeof x!=="number"||!Number.isFinite(x)||x<min||x>max)throw new RangeError(name+" must be between "+min+" and "+max);return x};
const int=(x,n,a,b)=>{finite(x,n,a,b);if(!Number.isInteger(x))throw new RangeError(n+" must be an integer");return x};
const sum=(xs,k)=>xs.reduce((a,r)=>a+r[k],0),round=(x,n=2)=>Math.round(x*10**n)/10**n;
function settings(input={}){
 const s={...defaults,...input};
 finite(s.cash,"Opening cash",10000,10000000);finite(s.reserve,"Reserve",0,s.cash);int(s.maxReps,"Maximum reps",1,12);int(s.maxMarkets,"Maximum concurrent markets",1,3);finite(s.minMargin,"Minimum margin",0,.99);finite(s.maxPayback,"Maximum payback",1,120);finite(s.central,"Central costs",0,100000);int(s.collection,"Collection lag",0,6);finite(s.badDebt,"Bad debt",0,.5);finite(s.commission,"Commission",0,.8);finite(s.cogs,"COGS",0,.95);finite(s.contraction,"Contraction",0,.95);finite(s.tax,"Tax provision",0,.5);finite(s.capex,"Initial capex",0,1000000);finite(s.capacityScale,"Capacity multiplier",0,5);finite(s.poolScale,"Pool multiplier",0,5);finite(s.priceScale,"Price multiplier",.05,5);finite(s.winScale,"Win multiplier",0,5);
 if(!Object.hasOwn(scenarios,s.scenario)||!Object.hasOwn(shocks,s.shock)||!["growth","capital","return","fast"].includes(s.objective))throw new RangeError("Unknown scenario, shock, or objective");return s;
}
function planRows(plan){
 if(!Array.isArray(plan)||plan.length>3)throw new RangeError("Plan must specify zero to three markets");
 const seen=new Set();
 return plan.map(x=>{if(!Object.hasOwn(markets,x.code)||seen.has(x.code))throw new RangeError("Invalid or duplicate market");seen.add(x.code);int(x.start,"Launch month",1,36);int(x.reps,"Reps",1,4);finite(x.marketing,"Marketing multiplier",.25,3);if(!["market","direct","partner","hybrid"].includes(x.route))throw new RangeError("Unknown route");return {...x};});
}
function routeMix(r,route){return route==="direct"?.05:route==="partner"?.8:route==="hybrid"?.4:r.partner}
const zero=()=>({active:0,reps:0,opps:0,qualified:0,wins:0,lost:0,logos:0,backlog:0,newMRR:0,lostMRR:0,expansion:0,contraction:0,mrr:0,arr:0,subscription:0,implementation:0,revenue:0,cogs:0,commission:0,gross:0,payroll:0,marketing:0,opex:0,launch:0,acquisition:0,collection:0,writeOff:0,receivable:0,operating:0,cashFlow:0,cumulativeWins:0,capacity:0});
function marketRows(p,s){
 const r=markets[p.code],sc=scenarios[s.scenario],sh=shocks[s.shock],lag=Math.max(1,r.lag+sc.lag+(sh.lag||0)),cl=Math.max(0,s.collection+sc.collection+(sh.collection||0));
 const acv=r.acv*sc.price*s.priceScale*(sh.price||1),monthlyChurn=1-Math.pow(1-Math.min(.99,r.churn*sc.churn),1/12),expansion= Math.pow(1+r.expand,1/12)-1,contraction=1-Math.pow(1-s.contraction,1/12);
 const share=routeMix(r,p.route),commissionRate=Math.min(.99,s.commission*sc.commission*(sh.commission||1));
 const pool=Math.floor(r.pool*s.poolScale),rows=[];let backlog=0,logos=0,mrr=0,receivable=0,totalWins=0;
 for(let month=1;month<=36;month++){
  if(month<p.start){rows.push({month,...zero()});continue;}
  const tenure=month-p.start+1,ramp=tenure===1?.5:tenure===2?.75:1;
  const reps=p.reps,opps=r.opps*reps*ramp*sc.volume*Math.sqrt(p.marketing)*(1+share*.15),qualified=month>lag?(rows[month-lag-1]?.opps||0)*Math.min(1,r.win*sc.win*s.winScale*(sh.win||1)):0;
  const capacity=r.capacity*reps*s.capacityScale*(sh.capacity||1),remaining=Math.max(0,pool-totalWins),available=Math.min(remaining,backlog+qualified),wins=Math.min(available,capacity);backlog=Math.max(0,available-wins);totalWins+=wins;
  const lost=logos*monthlyChurn,lostMRR=mrr*monthlyChurn,retained=mrr-lostMRR,expanded=retained*expansion,contracted=retained*contraction,newMRR=wins*acv/12;
  logos=logos-lost+wins;mrr=retained+expanded-contracted+newMRR;
  const implementation=wins*r.setup,subscription=mrr,revenue=subscription+implementation,cogs=revenue*s.cogs,commission=subscription*share*commissionRate,gross=revenue-cogs-commission;
  const payroll=reps*r.repCost,marketing=r.marketing*p.marketing*sc.marketing*(sh.marketing||1),opex=r.opex,launch=month===p.start?r.launchCost:0,acquisition=payroll+marketing;
  const due=cl===0?revenue:month>cl?(rows[month-cl-1]?.revenue||0):0,writeOff=due*s.badDebt,collection=due-writeOff;receivable+=revenue-due;
  const operating=gross-payroll-marketing-opex-launch-writeOff,cashFlow=collection-cogs-commission-payroll-marketing-opex-launch;
  rows.push({month,active:1,reps,opps,qualified,wins,lost,logos,backlog,newMRR,lostMRR,expansion:expanded,contraction:contracted,mrr,arr:mrr*12,subscription,implementation,revenue,cogs,commission,gross,payroll,marketing,opex,launch,acquisition,collection,writeOff,receivable,operating,cashFlow,cumulativeWins:totalWins,capacity});
 }
 const annualGrr=Math.pow((1-monthlyChurn)*(1-contraction),12),annualNrr=Math.pow((1-monthlyChurn)*(1+expansion-contraction),12);
 return {code:p.code,plan:p,rows,annualGrr,annualNrr,pool};
}
function run(input={},plan=[]){
 const s=settings(input),p=planRows(plan),byMarket=p.map(x=>marketRows(x,s));let cash=s.cash;
 const rows=Array.from({length:36},(_,i)=>{
  const m=i+1,r={month:m,...zero()};for(const market of byMarket){const mr=market.rows[i];for(const k of Object.keys(zero()))r[k]+=mr[k];}
  const central=s.central,capex=m===1?s.capex:0,tax=Math.max(0,r.operating-central)*s.tax;
  r.central=central;r.tax=tax;r.capex=capex;r.operating-=central+tax;r.cashFlow-=central+tax+capex;cash+=r.cashFlow;r.cash=cash;return r;
 });
 const last=rows.at(-1),wins=sum(rows,"wins"),revenue=sum(rows,"revenue"),gross=sum(rows,"gross"),acquisition=sum(rows,"acquisition"),margin=revenue?gross/revenue:null,cac=wins?acquisition/wins:null;
 const currentARPA=last.logos?last.mrr/last.logos:null;
 // Annual retained cohort at month 24 by market: no new logos enter the denominator.
 const cohortBase=byMarket.reduce((a,r)=>a+r.rows[23].mrr,0),grr=cohortBase?byMarket.reduce((a,r)=>a+r.rows[23].mrr*r.annualGrr,0)/cohortBase:null,nrr=cohortBase?byMarket.reduce((a,r)=>a+r.rows[23].mrr*r.annualNrr,0)/cohortBase:null;
 const payback=cac!==null&&currentARPA>0&&margin>0?cac/(currentARPA*margin):null;
 const monthlyLossDen=rows.slice(0,35).reduce((a,r)=>a+r.logos,0),monthlyLogoChurn=monthlyLossDen?sum(rows,"lost")/monthlyLossDen:null;
 const ltv=currentARPA&&margin&&monthlyLogoChurn?currentARPA*margin/monthlyLogoChurn:null;
 const minCash=Math.min(s.cash,...rows.map(r=>r.cash)),firstRevenue=rows.find(r=>r.revenue>0)?.month??null,breach=rows.find(r=>r.cash<s.reserve)?.month??null,runway=rows.find(r=>r.cash<0)?.month??null;
 const metrics={arr:last.arr,mrr:last.mrr,logos:last.logos,wins,revenue,gross,margin,acquisition,cac,payback,ltv,ltvCac:ltv&&cac?ltv/cac:null,grr,nrr,monthlyLogoChurn,cash:last.cash,minCash,breach,runway,firstRevenue,breakEven:rows.find(r=>r.revenue>0&&r.operating>=0)?.month??null,receivable:last.receivable,operating:sum(rows,"operating"),maxReps:Math.max(...rows.map(r=>r.reps)),maxMarkets:Math.max(...rows.map(r=>r.active)),backlog:last.backlog,collections:sum(rows,"collection"),writeOffs:sum(rows,"writeOff"),cashFlow:sum(rows,"cashFlow")};
 const failures=[];if(!p.length||wins<=0)failures.push("No commercial launch/wins");if(minCash<s.reserve-.000001)failures.push("Cash reserve breached");if(metrics.maxReps>s.maxReps)failures.push("Sales headcount limit");if(metrics.maxMarkets>s.maxMarkets)failures.push("Concurrent market limit");if(margin===null||margin<s.minMargin)failures.push("Minimum gross margin");if(payback===null||payback>s.maxPayback)failures.push("Maximum CAC payback");
 return {version:VERSION,settings:s,plan:p,rows,byMarket,metrics,feasible:failures.length===0,failures};
}
function namedPlan(kind,reps=1,marketing=1,route="market"){
 const m=(code,start)=>({code,start,reps,marketing,route});
 if(codes.includes(kind))return [m(kind,1)];
 if(kind==="simultaneous")return codes.map(c=>m(c,1));
 if(kind==="staged")return [m("UK",1),m("UAE",7),m("SG",13)];
 if(kind==="defer")return [];
 throw new RangeError("Unknown strategy");
}
const planLabel=p=>p.length?p.map(x=>x.code+" M"+x.start+" / "+x.reps+" rep"+(x.reps>1?"s":"")).join(" · "):"Defer launch";
function rank(m,objective){if(objective==="capital")return m.minCash;if(objective==="return")return m.operating;if(objective==="fast")return m.firstRevenue===null?-Infinity:-m.firstRevenue;return m.arr;}
function optimize(input={}){
 const s=settings(input),sequences=[];for(const a of codes){sequences.push([a]);for(const b of codes.filter(x=>x!==a)){sequences.push([a,b]);for(const c of codes.filter(x=>x!==a&&x!==b))sequences.push([a,b,c]);}}
 const candidates=[];for(const seq of sequences){if(seq.length>s.maxMarkets)continue;
  for(const spacing of seq.length===1?[0]:[0,6,12])for(const reps of [1,2,3])for(const marketing of [.75,1,1.25])for(const route of ["market","direct","partner","hybrid"]){
   if(reps*seq.length>s.maxReps)continue;
   // Simultaneous sequences are duplicates; use canonical order.
   if(spacing===0&&seq.join()!==[...seq].sort((a,b)=>codes.indexOf(a)-codes.indexOf(b)).join())continue;
   const plan=seq.map((code,i)=>({code,start:1+i*spacing,reps,marketing,route})),result=run(s,plan);
   candidates.push({label:planLabel(plan),plan,metrics:result.metrics,feasible:result.feasible,failures:result.failures});
  }
 }
 candidates.sort((a,b)=>Number(b.feasible)-Number(a.feasible)||rank(b.metrics,s.objective)-rank(a.metrics,s.objective)||b.metrics.arr-a.metrics.arr||b.metrics.minCash-a.metrics.minCash||a.label.localeCompare(b.label));
 const feasible=candidates.filter(x=>x.feasible),frontier=feasible.filter(a=>!feasible.some(b=>b.metrics.arr>=a.metrics.arr&&b.metrics.minCash>=a.metrics.minCash&&(b.metrics.arr>a.metrics.arr||b.metrics.minCash>a.metrics.minCash)));
 const best=feasible[0]??null;return {tested:candidates.length,feasibleCount:feasible.length,best,alternatives:feasible.slice(0,5),frontier:frontier.slice(0,12),rejected:candidates.filter(x=>!x.feasible).slice(0,3)};
}
function sensitivity(input,plan){return ["none","slow","cac","commission","conversion","capacity","collection","fx"].map(shock=>{const r=run({...input,shock},plan);return {shock,arr:r.metrics.arr,minCash:r.metrics.minCash,feasible:r.feasible,failures:r.failures}});}
function gatePlan(input,plan){const r=run(input,plan);return {modelVersion:VERSION,route:planLabel(r.plan),recommendation:r.feasible?"Validate with a staged pilot":"Revise or defer launch",assumptions:r.settings,plan:r.plan,metrics:r.metrics,failures:r.failures,provenance:"Illustrative assumptions; not observed sales or revenue",gates:["Validate denominator and account fit","Run authorized discovery with potential buyers","Confirm acquisition cost, integration and commercial terms","Review actual cash and capacity before expansion"]};}
const api={VERSION,markets,codes,defaults,scenarios,shocks,settings,namedPlan,run,optimize,sensitivity,gatePlan,planLabel,round};if(typeof module!=="undefined")module.exports=api;else root.MECC7=api;
})(typeof window==="undefined"?globalThis:window);
