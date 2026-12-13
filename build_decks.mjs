import fs from 'node:fs/promises';
import path from 'node:path';
import {Presentation,PresentationFile} from '@oai/artifact-tool';
// Presentation formatting helpers are local to make the builder portable.
function applyPresentationChartFont(chart,{fontFamily}){
 const styles=[chart.legend?.textStyle,chart.dataLabels?.textStyle,chart.xAxis?.textStyle,chart.yAxis?.textStyle,chart.titleTextStyle,chart.xAxis?.title?.textStyle,chart.yAxis?.title?.textStyle];
 for(const style of styles)if(style)style.typeface=fontFamily;
 return chart;
}
function makeSpeakerNotesParagraphs({cues=[],sources=[]}={}){
 const result=[];
 for(const [heading,items] of [['Notes',cues],['Sources',sources]]){
  if(!items.length)continue;
  if(result.length)result.push({runs:[]},{runs:[]});
  result.push({runs:[{run:heading,textStyle:{bold:true}}]});
  result.push(...items.map(text=>({bulletCharacter:'•',marginLeft:228600,indent:-114300,spaceAfter:0,runs:[{run:text}]})));
 }
 return result;
}
const root=process.argv[2],out=path.join(root,'reports'),data=JSON.parse(await fs.readFile(path.join(root,'data/model-output.json'),'utf8')),ev=JSON.parse(await fs.readFile(path.join(root,'data/evidence.json'),'utf8')),regions=data.regions,base=data.portfolio.Base.metrics,down=data.portfolio.Conservative.metrics,up=data.portfolio.Aggressive.metrics;
const m=n=>'$'+Math.round(n).toLocaleString('en-US'),fmt=n=>n.toFixed(1),pct=n=>(n*100).toFixed(1)+'%',S=(title,statement,points,refs=[],chart=null)=>({title,statement,points,refs,chart}),C=(name,cats,vals)=>({name,cats,vals}),fsc=['Conservative','Base','Aggressive'];
const forecastChart=C('Month 36 ARR (USD thousands)',fsc,[down.arr,base.arr,up.arr].map(x=>Math.round(x/1000)));
const board=[
S('Global market entry','A board decision on a proposed procurement SaaS',['UK, UAE and Singapore','Independent research and simulated strategy']),
S('Authorize a reversible pilot','Commit validation capital before committing to scale',['Use a narrow supplier RFQ and revision workflow.','Do not assume market context proves product demand.','Require actual acceptance and acquisition economics.'],['E02','E08','E12']),
S('The product scope','FreeZone B2B could connect quote revision to an authorized order',['Verify supplier and quote record.','Bind decision to the precise approved revision.','Hand approved purchase to fulfilment.']),
S('Three sector signals','Different statistical units prevent a direct market census comparison',['UK: 101,000 registered wholesale businesses in 2025.','UAE: 24,780 new Dubai Chamber wholesale/retail cohort proxy.','Singapore: 57,715 wholesale establishments in 2024.'],['E02','E07','E08','E12']),
S('Macroeconomic context','GDP supports context, not addressable SaaS revenue',['World Bank 2024 nominal GDP in USD.','Market selection depends on procurement need and capacity.'],['E15'],C('GDP (USD billions)',['UK','UAE','SG'],[3686,552,547])),
S('Size the opportunity separately','Sector scope × annual contract value is the TAM scenario',['SAM applies fit and reach assumptions.','SOM is capped by modeled active logos and reachable accounts.','UAE cohort and Singapore sites require further entity validation.'],['E02','E08','E12'],C('Base SOM (USD thousands)',regions.map(r=>r.code),data.sizes.map(s=>Math.round(s.som/1000)))),
S('Prioritize with evidence','Scores are analyst hypotheses, not measured win probabilities',['Opportunity, fit and revenue carry 60% of the initial weight.','Competitive ease, partnerships and execution carry the remainder.','Re-run the ranking when primary evidence changes.']),
S('Start with a focused ICP','Target recurring multi-supplier quote and approval workflows',['UK: regional electrical wholesalers.','UAE: food importers and distributors.','Singapore: food manufacturing and distribution.'],['E17','E18','E19','E20']),
S('Map the buying committee','Procurement sponsor and economic buyer both matter',['Procurement: current approval process and errors.','Finance: budget and measurable payback.','IT/operations: integration and acceptance gates.']),
S('Test three sales motions','Channel economics, customer ownership and repeatability drive the choice',['UK: direct account-based discovery.','UAE: non-exclusive partner trial.','Singapore: hybrid local implementation.'],['E07','E08','E13']),
S('Proposed contract pricing','Normalize ACV assumptions in USD for comparison',['Verify willingness to pay through customer discovery.','Local display FX are planning inputs, not live rates.'],[],C('Annual contract value (USD)',['UK','UAE','SG'],regions.map(r=>r.acv))),
S('Projected recurring revenue','The 36-month model responds to conversion and retention',['No signed customers or achieved revenue.','Base assumption: three-market simultaneous alternative.'],[],forecastChart),
S('Cash changes the decision','The conservative model breaches opening funding before month 36',['Opening cash assumption: $500,000.','Stage spend against actual pilot and collection evidence.'],[],C('Minimum cash (USD thousands)',fsc,[down.minCash,base.minCash,up.minCash].map(x=>Math.round(x/1000)))),
S('Reserve capital early','Proposed envelope preserves $125k for unknowns',['Release funds only after discovery, pilot and delivery gates.','Capital allocation is an illustrative board decision.'],[],C('Budget allocation (USD thousands)',['Pilot','Validation','Integration','Reserve'],[200,100,75,125])),
S('Ninety days to evidence','Form a decision from measured outcomes',['Days 1–30: validate sector, pain and buying authority.','Days 31–60: qualify partner and scope pilots.','Days 61–90: review acceptance, payback and cash.']),
S('Board decision','Approve a bounded pilot and review at day 90',['Scale only after accepted workflows and validated CAC payback.','Iterate if buyer need is real but the product needs change.','Stop if economics, risk or repeatability fail.'])
];
const info={UK:['United Kingdom','Regional electrical wholesale','Direct account-based pilot',['E02','E05','E06','E17'],'101,000 registered wholesalers in 2025; 69% cloud adoption in sampled UK firms (2023).','Branch-based discovery; role and ERP checks.','Mature systems and buying-group complexity.'],UAE:['United Arab Emirates','Food importers and distributors','Non-exclusive partner trial',['E07','E08','E09','E19','E20'],'Dubai Chamber 71,830 new members in 2025; 34.5% wholesale/retail activity.','Qualify partner referrals and preserve customer ownership.','Exclusivity, local compliance and collection risk.'],SG:['Singapore','Food manufacturing / distribution','Hybrid implementation pilot',['E12','E13','E14','E18'],'57,715 wholesale establishments in 2024; 95.1% of SMEs used a digital area.','Validate repeatable integration before APAC expansion.','Site duplication and sophisticated incumbent tools.']};
function country(r,i){let [name,segment,motion,refs,signal,action,risk]=info[r.code],s=data.sizes[i],met=data.portfolio.Base.markets[i].metrics,rows=data.portfolio.Base.markets[i].rows;return [
S(name+' market entry',motion,[segment,'Independent portfolio research and simulation']),
S('The entry hypothesis',motion,[signal,'Evidence establishes context, not software demand.',action],refs),
S('Sector sizing and limits',r.denominator,['Fit and reach filters are planning estimates, not observed demand.','SOM is a 36-month base model cap.'],refs,C('Annual opportunity (USD thousands)',['TAM','SAM','SOM'],[s.tam,s.sam,s.som].map(v=>Math.round(v/1000)))),
S('The ideal customer profile',segment,['Verify repeated multi-supplier quotes and approval rework.','Qualify decision authority, budget and urgency.','Exclude accounts requiring unbounded integration.'],refs),
S('Buying committee','Discovery should establish the workflow owner and financial sponsor',['Champion: procurement or operations.','Economic buyer: CFO or owner.','Technical evaluator: IT and implementation partner.']),
S('Competitive alternatives','Win a scoped workflow, not a full enterprise suite',['Inspect incumbent ERP and procurement tools.','Use a pilot with agreed acceptance criteria.','Avoid unsupported claims about competitors.']),
S('Localized commercial assumptions',m(r.acv)+' proposed annual ACV',['Acquisition model uses '+r.opps+' qualified opportunities per rep per month.','Assumed win rate '+pct(r.win)+', sales lag '+r.lag+' months.','Pricing and channel commissions require real validation.']),
S('Three-year revenue path','Base scenario, modeled recurring revenue',['M36 ARR '+m(met.arr)+'.','Modeled CAC '+m(met.cac)+'; payback '+fmt(met.payback)+' months.'],[],C('ARR (USD thousands)',['M12','M24','M36'],[11,23,35].map(j=>Math.round(rows[j].arr/1000)))),
S('Manage the execution risk',risk,[action,'Scope implementation and confirm contract/customer ownership.','Obtain jurisdiction-specific professional review where required.'],refs),
S('90-day decision gate','Proceed only after genuine commercial evidence',['Validate segment and buyer authority.','Confirm pilot acceptance and measured acquisition cost.','Scale, iterate or stop at day 90.'])
]}
const finance=[
S('Commercial economics and forecast','36-month modeled acquisition, revenue and cash',['Three-market portfolio','All figures are assumptions or calculations']),
S('The forecast drivers','Qualified opportunities × win rate after a lag',['FTE increases from 1 to 2 to 3 per market across three years.','Annual churn converts to a monthly probability.','Recurring expansion and setup fees are separate.']),
S('Projected ARR by case','Scenario assumptions produce materially different outcomes',['Conservative reduces opportunities, conversion and price.','Aggressive improves conversion and volume without observed proof.'],[],forecastChart),
S('Country recurring revenue','Month 36 Base ARR includes retained and expanded subscription value',['Market forecasts use separate ACV and partner mix.','Results represent expected fractional customer counts.'],[],C('M36 ARR (USD thousands)',regions.map(r=>r.code),data.portfolio.Base.markets.map(x=>Math.round(x.metrics.arr/1000)))),
S('Recognized revenue and collections','Cash collections lag recognized revenue by one month',['Subscription: ending monthly recurring revenue.','Implementation fees: new wins × fee.','Receivables: prior balance plus revenue less collections.']),
S('Acquisition economics','CAC is acquisition payroll plus marketing divided by new wins',['Model CAC does not establish actual acquisition efficiency.','Compare country and scenario under consistent definitions.'],[],C('CAC (USD)',fsc,[down.cac,base.cac,up.cac].map(Math.round))),
S('Customer value and retention','LTV extrapolates modeled monthly ARPA and logo churn',['Indicative LTV, not measured cohort lifetime value.','NRR uses retained recurring balance and expansion, excluding new MRR.','Measure renewals before relying on lifetime assumptions.']),
S('Downside funding gap','A cash floor protects the business from over-commitment',['Conservative modeled minimum cash '+m(down.minCash)+'.','Base minimum cash '+m(base.minCash)+'.','Approve phased spend if downside threatens reserve.'],[],C('Minimum cash (USD thousands)',fsc,[down.minCash,base.minCash,up.minCash].map(x=>Math.round(x/1000)))),
S('Budget tranches','Keep a reserve for validation and implementation',['Allocate $200k pilot, $100k validation, $75k integration, $125k reserve.','The reserve is an illustrative constraint; do not treat allocation as spend already incurred.'],[],C('Envelope (USD thousands)',['Pilot','Validation','Integration','Reserve'],[200,100,75,125])),
S('Financial decision gates','Use the live workbook to review assumptions before commitment',['Validate real acquisition costs and conversion.','Test implementation and collection lag.','No scale if cash or payback gate fails.'])
];
const sales=[
S('International sales enablement','A structured approach to winning the first qualified pilots',['Consultative sales and account strategy','Independent simulated playbook']),
S('Target a narrow workflow','Prospect for repeatable quote revision and approval issues',['Prioritize distributors and multi-site procurement.','Do not treat named accounts as qualified leads.','Record actual problem statements before product pitches.']),
S('Account intelligence','The initial research list has 100 identified candidates',['40 UK trade association candidates.','30 UAE importer/distributor candidates.','30 Singapore association candidates.'],['E17','E18','E19','E20'],C('Identified candidates',['UK','UAE','SG'],[40,30,30])),
S('The first 100 customer plan','Backsolve the acquisition funnel before committing headcount',['Example: 25% engaged, 40% qualified, 20% wins.','5,000 targets imply 100 wins under those assumptions.','Actual response and conversion require verification.'],[],C('Illustrative funnel',['Targets','Engaged','Qualified','Wins'],[5000,1250,500,100])),
S('Map the decision makers','A stakeholder plan reduces surprises',['Procurement: workflows and acceptance.','CFO: economic buyer and ROI.','IT: security, data and integrations.']),
S('MEDDPICC qualification','Advance only when evidence supports each stage',['Metrics, economic buyer, decision criteria and decision process.','Paper process, identified pain, champion and competition.','Mark unclear requirements as unverified.']),
S('SPIN discovery','Ask for a concrete recent example',['Situation: how do quotes reach approvers?','Problem and implication: what happens if a revision arrives late?','Need payoff: what measurable pilot outcome is valuable?']),
S('Value selling','Build customer-specific ROI with a realization factor',['Transactions × minutes saved × hourly cost × realization rate.','Deduct subscription and implementation.','Do not claim measured savings without pilot evidence.']),
S('Competitive discovery','Understand the installed workflow and switching cost',['Ask what customers already use and what they would keep.','Validate relevant vendor features, price and integration scope.','Position a bounded workflow pilot.'],['E27','E28','E31','E32']),
S('Partner recruitment','Define accountability and channel boundaries',['Agree target customers and referral qualification.','Clarify customer ownership, commission and support.','Review conversion before exclusivity.'],['E07','E08']),
S('Pipeline reviews','Use probability weights as planning assumptions',['Track stage, owner, value, obstacle and next action.','Separate open pipeline from simulated closed won/lost.','Qualify based on evidence, not optimistic forecast.']),
S('Scale only after evidence','The next step is a real customer validation cycle',['Measure conversion, cycle time, actual implementation and retention intent.','Report genuine feedback and iterate.','Withdraw when commercial or delivery gates fail.'])
];
const decks=[['global-board',board],...regions.map((r,i)=>['market-'+r.code,country(r,i)]),['financial-forecast',finance],['sales-enablement',sales]];
const W=1280,H=720,ink='#14191F',ivory='#E9E4D9',jade='#7DCCB4',gold='#C5A46D',muted='#B4BFBE',FONT='Arial';
function txt(sl,name,text,x,y,w,h,pt,color=ivory,bold=false){const s=sl.shapes.add({name,geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{style:'solid',fill:'none',width:0}});s.text=text;s.text.style={fontSize:pt+'pt',typeface:FONT,color,bold,verticalAlignment:'top'};return s}
function block(sl,name,x,y,w,h,fill){return sl.shapes.add({name,geometry:'rect',position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:'none',width:0}})}
for(const [name,slides] of decks){const p=Presentation.create({slideSize:{width:W,height:H}});for(let i=0;i<slides.length;i++){const d=slides[i],sl=p.slides.add();sl.background.fill=ink;block(sl,'Accent rule',62,61,55,5,jade);txt(sl,'Section kicker',i===0?'MARKET ENTRY COMMAND CENTER':name.replaceAll('-',' ').toUpperCase(),62,27,1150,25,12,gold,true);
if(i===0){txt(sl,'Title',d.title,62,155,1145,180,43,ivory,true);txt(sl,'Subtitle',d.statement,64,346,1120,75,25,jade);txt(sl,'Author','Aahana Ahir   /   December 2026',64,570,1140,42,19,muted);}
else{txt(sl,'Title',d.title,62,80,1155,72,32,ivory,true);txt(sl,'Subtitle',d.statement,65,159,1150,72,20,jade);
const chart=d.chart;let tx=chart?750:90,tw=chart?440:1095,top=258;
if(chart){block(sl,'Chart backing',65,246,665,359,'#202930');txt(sl,'Chart heading',chart.name,79,259,635,30,15,ivory,true);
let ch=sl.charts.add('bar',{position:{left:83,top:297,width:630,height:295},categories:chart.cats,series:[{name:chart.name,values:chart.vals,fill:jade}],hasLegend:false,dataLabels:{showValue:true,position:'outEnd',textStyle:{fontSize:'13pt',color:ivory,typeface:FONT}},xAxis:{textStyle:{fontSize:'13pt',color:ivory,typeface:FONT}},yAxis:{textStyle:{fontSize:'11pt',color:muted,typeface:FONT},majorGridlines:{style:'solid',fill:'#34434A',width:1}},chartArea:{fill:'#202930'}});applyPresentationChartFont(ch,{fontFamily:FONT});}
d.points.forEach((point,j)=>{const y=top+j*(chart?103:104);block(sl,'Marker '+j,tx,y+13,8,35,gold);txt(sl,'Supporting point '+(j+1),point,tx+25,y,tw-30,chart?92:86,chart?18:22,ivory,false)});}
const footer=d.refs.length?'Sources: '+d.refs.map(id=>ev.find(e=>e.id===id)?.publisher||id).join(', ')+'  |  Simulated strategy':'Source: proposed operating model and commercial assumptions  |  No actual outcomes claimed';
if(i>0){txt(sl,'Source footer',footer,62,650,1100,42,10,muted);txt(sl,'Page number',String(i+1),1190,650,55,30,11,muted)}
sl.speakerNotes.text=makeSpeakerNotesParagraphs({cues:[d.statement,'Discuss '+d.points.join(' ')+'. Distinguish evidence from planning assumptions.'],sources:d.refs.map(id=>{const e=ev.find(e=>e.id===id);return e.publisher+' '+e.title+' '+e.url}).concat(d.chart?.name.includes('ARR')||d.chart?.name.includes('CAC')||d.chart?.name.includes('cash')?['Shared model-output.json, scenario simulations and operating forecast']:[])});
}
const pptx=await PresentationFile.exportPptx(p);await pptx.save(path.join(out,'deck-'+name+'.pptx'));console.log('Exported',name,slides.length);
for(let i=0;i<slides.length;i++){try{const b=await p.export({slide:p.slides.items[i],format:'png',scale:.6});await fs.writeFile('/tmp/mecc-build/'+name+'-'+String(i+1).padStart(2,'0')+'.png',new Uint8Array(await b.arrayBuffer()))}catch(e){console.log('render issue',name,i+1,String(e));}}
}
