import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {Workbook,SpreadsheetFile,FileBlob} from '@oai/artifact-tool';
const require=createRequire(import.meta.url);
const E=require(path.resolve(process.argv[2]||'./decision-engine.js'));
const out=path.resolve(process.argv[3]||'./outputs');
await fs.mkdir(out,{recursive:true});
const w=Workbook.create({defaultFont:'Helvetica Neue'});
const sheets=Object.fromEntries(['Decision','Assumptions','UK','UAE','SG','Forecast','Checks'].map(n=>[n,w.worksheets.add(n)]));
const D=sheets.Decision,A=sheets.Assumptions,F=sheets.Forecast,K=sheets.Checks;
const cols=Array.from({length:36},(_,i)=>{let n=i+3,s='';while(n){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26)}return s});
const col=cols.at(-1),navy='#233B50',blue='#336B87',light='#e8edf0',inputFill='#fff3cf',green='#207344',numFmt='#,##0.00;(#,##0.00);"-"',moneyFmt='"$"#,##0;("$"#,##0);"-"',pctFmt='0.0%;(0.0%);0.0%';
function val(s,a,v){s.getRange(a).values=[[v]]}
function formula(s,a,f,link=false){const x=s.getRange(a);x.formulas=[[f]];if(link&&s!==D)x.format.font.color=green}
function rows(s,a,arr){s.getRange(a).values=arr.map(x=>[x])}
function fmt(s,a,f){s.getRange(a).setNumberFormat(f)}
function setup(s,lastR,lastC,title,labelWidth=32){s.showGridLines=false;const all=s.getRange(`A1:${lastC}${lastR}`);all.format.font={name:'Helvetica Neue',size:10,color:'#18222B'};all.format.verticalAlignment='center';all.format.rowHeight=14;s.getRange('A:A').format.columnWidth=2.83203125;s.getRange('B:B').format.columnWidth=labelWidth;s.getRange(`C:${lastC}`).format.columnWidth=16;val(s,'B2',title);val(s,'B3',s.name);s.getRange('B2').format.font={name:'Helvetica Neue',size:14,bold:true,color:navy};s.getRange(`B2:${lastC}2`).format.borders={bottom:{style:'thin',color:blue}};s.getRange(`B2:${lastC}2`).format.rowHeight=21;}
function header(s,a){const x=s.getRange(a);x.format.fill='#F2F2F2';x.format.font={name:'Helvetica Neue',size:10,bold:true,color:navy};x.format.horizontalAlignment='center'}
function section(s,r,last,label){val(s,'A'+r,'x');val(s,'B'+r,label);const x=s.getRange('B'+r+':'+last+r);x.format.fill=light;x.format.font={name:'Helvetica Neue',size:10,bold:true,color:navy}}
function edit(s,a){const x=s.getRange(a);x.format.fill=inputFill;x.format.font.color='#0000AA'}
function total(s,r,last){const x=s.getRange('B'+r+':'+last+r);x.format.font.bold=true;x.format.borders={top:{style:'thin',color:blue}}}
function dropdown(s,a,values){s.getRange(a).dataValidation={rule:{type:'list',values}};edit(s,a)}
function nvalid(s,a,lo,hi,int=false){s.dataValidations.add({range:a,rule:{type:int?'whole':'decimal',operator:'between',formula1:lo,formula2:hi}});edit(s,a)}
function caseTag(s){val(s,'B5','Case selected:');formula(s,'C5','=Decision!C5',true);s.getRange('C5').format.horizontalAlignment='center';val(s,'B6','Stress event:');formula(s,'C6','=Decision!C6',true);s.getRange('C6').format.horizontalAlignment='center'}
setup(D,27,'E','Market entry decision and capital constraints',36);D.getRange('C:C').format.columnWidth=21;D.getRange('D:D').format.columnWidth=32;D.getRange('E:E').format.columnWidth=20;
val(D,'B5','Case selected:');val(D,'C5','Base');dropdown(D,'C5',Object.keys(E.scenarios));D.getRange('C5').format.horizontalAlignment='center';val(D,'B6','Stress event:');val(D,'C6','none');dropdown(D,'C6',Object.keys(E.shocks));D.getRange('C6').format.horizontalAlignment='center';
section(D,8,'E','Illustrative 36-month decision (USD)');
rows(D,'B9:B25',['Month 36 ARR','Minimum cash (including opening)','Closing cash M36','Cumulative revenue','Gross contribution margin','CAC per new logo','CAC payback (months)','Modeled wins','GRR (M24 cohort)','NRR (M24 cohort)','Operating result, 36 months','Max concurrent reps','Max concurrent markets','Receivables M36','First revenue month','Decision','Inputs status']);
for(let i=0;i<15;i++)formula(D,'C'+(9+i),'=Forecast!C'+(78+i));
formula(D,'C24','=Forecast!C93');formula(D,'C25','=Assumptions!C29');D.getRange('C9:C25').format.horizontalAlignment='right';D.getRange('C24').format.horizontalAlignment='center';D.getRange('C25').format.horizontalAlignment='center';for(const r of [9,10,11,12,14,19,22])fmt(D,'C'+r,moneyFmt);for(const r of [13,17,18])fmt(D,'C'+r,pctFmt);for(const r of [15,16,20,21,23])fmt(D,'C'+r,numFmt);
val(D,'D9','M36 recurring run-rate');val(D,'D10','Reserve floor');formula(D,'E10','=Assumptions!C9');fmt(D,'E10',moneyFmt);val(D,'D15','Payback limit');formula(D,'E15','=Assumptions!C13');val(D,'D13','Margin floor');formula(D,'E13','=Assumptions!C12');fmt(D,'E13',pctFmt);val(D,'D24','Forecast only; validate demand.');
val(D,'B27','Edit the Case, Stress event and Assumptions inputs. A rep count of zero disables a market.');
D.getRange('B27:E27').format.font.italic=true;
total(D,24,'E');D.getRange('C24').conditionalFormats.addCustom('=C24<>"Validate pilot"',{fill:'#FBE6E2',font:{color:'#9C1D28',bold:true}});

setup(A,73,'L','Assumptions and launch configuration',33);A.getRange('D:D').format.columnWidth=17;A.getRange('E:E').format.columnWidth=3;A.getRange('F:F').format.columnWidth=30;A.getRange('G:I').format.columnWidth=15;A.getRange('J:J').format.columnWidth=3;A.getRange('K:K').format.columnWidth=75;
caseTag(A);formula(A,'D5','=MATCH(C5,{"Base","Downside","Upside"},0)');formula(A,'D6','=MATCH(C6,{"none","slow","cac","commission","conversion","capacity","collection","fx"},0)');
section(A,7,'D','Global inputs (USD)');
const globalKeys=['cash','reserve','maxReps','maxMarkets','minMargin','maxPayback','central','collection','badDebt','commission','cogs','contraction','tax','capex','capacityScale','poolScale','priceScale','winScale'];
const globalLabels=['Opening cash','Minimum reserve','Maximum reps','Maximum markets','Minimum gross margin','Maximum CAC payback (months)','Central cost / month','Collection lag (months)','Bad debt','Partner commission','COGS','Annual contraction','Tax provision','Initial capex','Capacity multiplier','Account pool multiplier','Price multiplier','Win-rate multiplier'];
const limits=[[10000,10000000],[0,10000000],[1,12,1],[1,3,1],[0,.99],[1,120],[0,100000],[0,6,1],[0,.5],[0,.8],[0,.95],[0,.95],[0,.5],[0,1000000],[0,5],[0,5],[.05,5],[0,5]];
const glob={};for(let i=0;i<globalKeys.length;i++){const r=8+i,k=globalKeys[i];glob[k]='C'+r;val(A,'B'+r,globalLabels[i]);val(A,'C'+r,E.defaults[k]);nvalid(A,'C'+r,...limits[i]);if([4,8,9,10,11,12].includes(i))fmt(A,'C'+r,pctFmt);else if([0,1,6,13].includes(i))fmt(A,'C'+r,moneyFmt);else fmt(A,'C'+r,numFmt);const [lo,hi,int]=limits[i];formula(A,'D'+r,`=IF(AND(COUNT(C${r})=1,C${r}>=${lo},C${r}<=${hi}${int?',C'+r+'=INT(C'+r+')':''}),"OK","Invalid / missing")`)}
val(A,'B27','Reserve ≤ opening cash');formula(A,'C27','=IF(C9<=C8,"OK","Invalid")');val(A,'B28','Scenario and stress selection');formula(A,'C28','=IF(AND(IFERROR(D5,0)>0,IFERROR(D6,0)>0),"OK","Invalid")');val(A,'B29','Inputs status');
section(A,31,'D','Scenario factors');
const scKeys=['volume','win','price','churn','lag','marketing','collection','commission'],sc={};
for(let i=0;i<scKeys.length;i++){const key=scKeys[i],r=32+i*4;sc[key]='C'+r;val(A,'B'+r,'Active '+key);formula(A,'C'+r,`=CHOOSE($D$5,C${r+1},C${r+2},C${r+3})`);A.getRange('B'+r+':C'+r).format.font.bold=true;for(const [j,c] of Object.keys(E.scenarios).entries()){val(A,'B'+(r+j+1),c);val(A,'C'+(r+j+1),E.scenarios[c][key]);edit(A,'C'+(r+j+1));}formula(A,'D'+r,`=IF(COUNT(INDEX(C${r+1}:C${r+3},$D$5))=1,"OK","Missing")`);}
val(A,'F7','Market drivers and launch choices');header(A,'F7:I7');
const marketKeys=['pool','acv','lag','opps','win','churn','expand','partner','setup','repCost','marketing','opex','launchCost','capacity'];
const mlabels=['Reachable account proxy','Annual contract value','Base sales lag (months)','Opportunities per rep / month','Win rate','Annual logo churn','Annual expansion','Partner share of subscriptions','Setup revenue / win','Rep cost / month','Demand spend / month','Market opex / month','Launch cost','Onboardings / rep / month'];
const mrow={};for(let i=0;i<marketKeys.length;i++){const r=9+i;mrow[marketKeys[i]]=r;val(A,'F'+r,mlabels[i]);}
for(let i=0;i<E.codes.length;i++){let c='GHI'[i],code=E.codes[i],m=E.markets[code];val(A,c+'8',code);for(let j=0;j<marketKeys.length;j++){const k=marketKeys[j],r=9+j;val(A,c+r,m[k]);edit(A,c+r);fmt(A,c+r,['win','churn','expand','partner'].includes(k)?pctFmt:['acv','setup','repCost','marketing','opex','launchCost'].includes(k)?moneyFmt:numFmt);}
val(A,c+'24',i===0?1:0);nvalid(A,c+'24',0,4,true);val(A,c+'25',1);nvalid(A,c+'25',1,36,true);val(A,c+'26',1);nvalid(A,c+'26',.25,3);val(A,c+'27','market');dropdown(A,c+'27',['market','direct','partner','hybrid']);
formula(A,c+'28',`=IF(AND(COUNT(${c}9:${c}22)=14,COUNT(${c}24:${c}26)=3,${c}24>=0,${c}24<=4,${c}24=INT(${c}24),${c}25>=1,${c}25<=36,${c}25=INT(${c}25),${c}26>=0.25,${c}26<=3,OR(${c}27="market",${c}27="direct",${c}27="partner",${c}27="hybrid"),MIN(${c}9:${c}22)>=0,${c}11=INT(${c}11),${c}13<=1,${c}14<1,${c}15<1,${c}16<=1),"OK","Invalid / missing")`);
}
header(A,'G8:I8');for(const [r,label] of [[24,'Reps (0 disables market)'],[25,'Launch month'],[26,'Demand spend multiplier'],[27,'Sales motion'],[28,'Market inputs status']])val(A,'F'+r,label);
val(A,'K9','UK: ONS 2026 Table 3, 101,000 registered wholesale businesses.');val(A,'K10','UAE: 2025 Dubai Chamber new-member activity, not a stock of UAE firms.');val(A,'K11','SG: SingStat 2024 wholesale establishments, not unique buyer entities.');val(A,'K12','Pool fit/reach and all commercial drivers are assumptions; no actual customers.');val(A,'K13','Sources: public research register at /#markets on the web demo.');val(A,'K14','https://www.ons.gov.uk/businessindustryandtrade/business/activitysizeandlocation/bulletins/ukbusinessactivitysizeandlocation/2026');val(A,'K15','https://www.mediaoffice.ae/en/news/2026/february/17-02/dubai-chamber-of-commerce-2025');val(A,'K16','https://www.singstat.gov.sg/files/be829a33-29f1-402b-adcc-87cb39cac083.pdf#page=2');
val(A,'F31','Active effective drivers');header(A,'F31:I31');
const sr={volume:32,win:36,price:40,churn:44,lag:48,marketing:52,collection:56,commission:60};
const shKeys=['lag','marketing','commission','win','capacity','collection','price'];const sh={};
section(A,65,'K','Stress driver mappings (editable)');
const shockList=Object.keys(E.shocks);A.getRange('D66:K66').values=[shockList];header(A,'D66:K66');
for(let i=0;i<shKeys.length;i++){const key=shKeys[i],r=67+i;sh[key]='C'+r;val(A,'B'+r,'Active shock '+key);formula(A,'C'+r,`=CHOOSE($D$6,${shockList.map((_,j)=>String.fromCharCode(68+j)+r).join(',')})`);A.getRange('D'+r+':K'+r).values=[shockList.map(k=>E.shocks[k][key]??(['lag','collection'].includes(key)?0:1))];edit(A,'D'+r+':K'+r);formula(A,'L'+r,`=IF(COUNT(INDEX(D${r}:K${r},1,$D$6))=1,"OK","Missing")`);}
// Validate active scenario and stress input coverage; keep calculation and check separate.
formula(A,'C29','=IF(AND(COUNTIF(D8:D25,"OK")=18,C27="OK",C28="OK",COUNTIF(D32:D60,"OK")=8,COUNTIF(G28:I28,"OK")=3,COUNTIF(L67:L73,"OK")=7),"OK","Input needed")');
A.getRange('C29').conditionalFormats.addCustom('=C29<>"OK"',{fill:'#FBE6E2',font:{color:'#9C1D28',bold:true}});
const effLabels=['Start month','Reps','Demand multiplier','Sales motion','Effective account pool','Effective ACV','Effective sales lag','Effective opps per rep','Effective win rate','Monthly logo churn','Monthly expansion','Effective partner share','Setup revenue','Rep monthly cost','Effective demand cost','Market opex','Launch cost','Onboarding / rep','Effective collection lag','Bad debt','Effective commission','COGS','Monthly contraction','Annual GRR','Annual NRR'];
for(let i=0;i<effLabels.length;i++)val(A,'F'+(32+i),effLabels[i]);
for(let i=0;i<3;i++){const c='GHI'[i],g=k=>'$'+glob[k].replace(/([A-Z]+)(\d+)/,'$1$$$2'),scf=k=>'$C$'+sr[k],sf=k=>'$C$'+(67+shKeys.indexOf(k)),f=[
  `=${c}25`,`=${c}24`,`=${c}26`,`=${c}27`,`=INT(${c}9*$C$23)`,`=${c}10*${scf('price')}*$C$24*${sf('price')}`,`=MAX(1,${c}11+${scf('lag')}+${sf('lag')})`,`=${c}12*${scf('volume')}`,`=MIN(1,${c}13*${scf('win')}*$C$25*${sf('win')})`,`=1-(1-MIN(0.99,${c}14*${scf('churn')}))^(1/12)`,`=(1+${c}15)^(1/12)-1`,`=IF(${c}27="direct",0.05,IF(${c}27="partner",0.8,IF(${c}27="hybrid",0.4,${c}16)))`,`=${c}17`,`=${c}18`,`=${c}19*${scf('marketing')}*${sf('marketing')}`,`=${c}20`,`=${c}21`,`=${c}22*$C$22*${sf('capacity')}`,`=MAX(0,$C$15+${scf('collection')}+${sf('collection')})`,`=$C$16`,`=MIN(0.99,$C$17*${scf('commission')}*${sf('commission')})`,`=$C$18`,`=1-(1-$C$19)^(1/12)`,`=((1-${c}41)*(1-${c}54))^12`,`=((1-${c}41)*(1+${c}42-${c}54))^12`];A.getRange(c+'32:'+c+'56').formulas=f.map(x=>[x]);for(const r of [40,41,42,43,51,52,53,54,55,56])fmt(A,c+r,pctFmt);}
A.freezePanes.freezeRows(8);

// Each market has identical line-level schedules. Before launch all activity is zero.
const labels={36:'Active market',37:'Paid sales reps',38:'Opportunities',39:'Qualified wins after lag',40:'Onboarding capacity',41:'Prior cumulative wins',42:'New activated logos',43:'Onboarding backlog',44:'Cumulative wins',45:'Prior active logos',46:'Lost logos',47:'Closing active logos',48:'Opening MRR',49:'Lost MRR',50:'Expansion MRR',51:'Contraction MRR',52:'New MRR',53:'Closing MRR',54:'ARR',55:'Subscription revenue',56:'Implementation revenue',57:'Invoiced revenue',58:'COGS',59:'Recurring partner commissions',60:'Gross contribution',61:'Sales payroll',62:'Demand spend',63:'Market operating costs',64:'Launch costs',65:'Acquisition spend',66:'Due invoices',67:'Bad debt write-offs',68:'Cash collected',69:'Closing receivables',70:'Market operating result',71:'Market net cash flow',72:'Remaining account pool'};
for(let i=0;i<3;i++){const code=E.codes[i],s=sheets[code],c='GHI'[i];setup(s,72,'AL',code+' monthly operating schedule',32);caseTag(s);section(s,7,'C','Effective inputs');for(let j=0;j<effLabels.length;j++){val(s,'B'+(8+j),effLabels[j]);formula(s,'C'+(8+j),`=Assumptions!${c}${32+j}`,true);if([40,41,42,43,51,52,53,54,55,56].includes(32+j))fmt(s,'C'+(8+j),pctFmt)}section(s,34,'AL','Monthly forecast (expected values, USD)');val(s,'B35','Month');s.getRange('C35:AL35').values=[Array.from({length:36},(_,i)=>i+1)];header(s,'B35:AL35');for(const [r,label]of Object.entries(labels))val(s,'B'+r,label);
const matrix=Object.keys(labels).map(k=>{const r=Number(k);return cols.map((x,j)=>{const p=j?cols[j-1]:null,pv=n=>p?p+n:'0';let f={
36:`=IF(AND($C$9>0,${x}$35>=$C$8),1,0)`,37:`=${x}36*$C$9`,38:`=${x}37*$C$15*IF(${x}$35=$C$8,0.5,IF(${x}$35=$C$8+1,0.75,1))*SQRT($C$10)*(1+$C$19*0.15)`,39:`=IF(AND(${x}36=1,${x}$35>$C$14),INDEX($C$38:$AL$38,1,${x}$35-$C$14)*$C$16,0)`,40:`=${x}37*$C$25`,41:`=${pv(44)}`,42:`=MIN(MAX(0,$C$12-${x}41),${pv(43)}+${x}39,${x}40)`,43:`=IF(${x}36=1,MAX(0,MIN(MAX(0,$C$12-${x}41),${pv(43)}+${x}39)-${x}42),0)`,44:`=SUM(${x}41,${x}42)`,45:`=${pv(47)}`,46:`=${x}45*$C$17`,47:`=${x}45-${x}46+${x}42`,48:`=${pv(53)}`,49:`=${x}48*$C$17`,50:`=(${x}48-${x}49)*$C$18`,51:`=(${x}48-${x}49)*$C$30`,52:`=${x}42*$C$13/12`,53:`=${x}48-${x}49+${x}50-${x}51+${x}52`,54:`=${x}53*12`,55:`=${x}53`,56:`=${x}42*$C$20`,57:`=SUM(${x}55:${x}56)`,58:`=${x}57*$C$29`,59:`=${x}55*$C$19*$C$28`,60:`=${x}57-${x}58-${x}59`,61:`=${x}37*$C$21`,62:`=${x}36*$C$10*$C$22`,63:`=${x}36*$C$23`,64:`=IF(AND(${x}36=1,${x}$35=$C$8),$C$24,0)`,65:`=SUM(${x}61:${x}62)`,66:`=IF(${x}36=0,0,IF($C$26=0,${x}57,IF(${x}$35>$C$26,INDEX($C$57:$AL$57,1,${x}$35-$C$26),0)))`,67:`=${x}66*$C$27`,68:`=${x}66-${x}67`,69:`=${pv(69)}+${x}57-${x}66`,70:`=${x}60-SUM(${x}61:${x}64)-${x}67`,71:`=${x}68-${x}58-${x}59-SUM(${x}61:${x}64)`,72:`=MAX(0,$C$12-${x}44)`};return f[r]})});
s.getRange('C36:AL72').formulas=matrix;fmt(s,'C36:AL47',numFmt);fmt(s,'C48:AL71',moneyFmt);fmt(s,'C72:AL72',numFmt);for(const r of [42,47,53,54,57,60,68,69,70,71])total(s,r,'AL');s.freezePanes.freezeRows(35);s.freezePanes.freezeColumns(2);}

setup(F,94,'AL','Consolidated cash and commercial forecast',34);caseTag(F);section(F,7,'C','Shared assumptions');for(const [r,k] of [[8,'cash'],[9,'reserve'],[10,'maxReps'],[11,'maxMarkets'],[12,'minMargin'],[13,'maxPayback'],[14,'central'],[15,'tax'],[16,'capex']]){val(F,'B'+r,globalLabels[globalKeys.indexOf(k)]);formula(F,'C'+r,'=Assumptions!'+glob[k],true)}
section(F,34,'AL','Monthly consolidated forecast (USD)');val(F,'B35','Month');F.getRange('C35:AL35').formulas=[cols.map(x=>'=UK!'+x+'35')];header(F,'B35:AL35');
for(const [r,label]of Object.entries(labels))val(F,'B'+r,label);val(F,'B70','Market operating result before central costs');val(F,'B71','Market cash flow before central costs');for(const [r,label] of [[72,'Central operating cost'],[73,'Tax provision'],[74,'Capex'],[75,'Operating result after tax'],[76,'Net cash flow'],[77,'Closing cash']])val(F,'B'+r,label);
F.getRange('C36:AL71').formulas=Array.from({length:36},(_,i)=>cols.map(x=>`=SUM(UK!${x}${i+36},UAE!${x}${i+36},SG!${x}${i+36})`));
F.getRange('C72:AL77').formulas=Array.from({length:6},(_,i)=>cols.map((x,j)=>{const r=i+72,p=j?cols[j-1]+'77':'$C$8';return {72:'=$C$14',73:`=MAX(0,${x}70-${x}72)*$C$15`,74:`=IF(${x}$35=1,$C$16,0)`,75:`=${x}70-${x}72-${x}73`,76:`=${x}71-${x}72-${x}73-${x}74`,77:`=${p}+${x}76`}[r]}));
fmt(F,'C36:AL47',numFmt);fmt(F,'C48:AL77',moneyFmt);for(const r of [42,47,53,54,57,60,68,69,70,71,75,76,77])total(F,r,'AL');
const summaryLabels=['Month 36 ARR','Minimum cash','Closing cash','Cumulative revenue','Gross contribution margin','CAC','CAC payback (months)','Wins','GRR (M24 cohort)','NRR (M24 cohort)','Cumulative operating result','Peak reps','Peak active markets','Closing receivables','First revenue month','Decision'];
rows(F,'B78:B93',summaryLabels);const cohort=cols[23];const sums=[
'=AL54','=MIN(C8,C77:AL77)','=AL77','=SUM(C57:AL57)','=IFERROR(SUM(C60:AL60)/C81,"n.a.")','=IFERROR(SUM(C65:AL65)/C85,"n.a.")','=IFERROR(C83/(AL53/AL47*C82),"n.a.")','=SUM(C42:AL42)',`=IFERROR((UK!${cohort}53*UK!C31+UAE!${cohort}53*UAE!C31+SG!${cohort}53*SG!C31)/${cohort}53,"n.a.")`,`=IFERROR((UK!${cohort}53*UK!C32+UAE!${cohort}53*UAE!C32+SG!${cohort}53*SG!C32)/${cohort}53,"n.a.")`,'=SUM(C75:AL75)','=MAX(C37:AL37)','=MAX(C36:AL36)','=AL69','=IF(C85=0,"n.a.",COUNTIF(C57:AL57,0)+1)','=IF(Assumptions!C29<>"OK","Input needed",IF(OR(C85<=0,C79<C9,C89>C10,C90>C11,C82="n.a.",C82<C12,C84="n.a.",C84>C13),"Revise / defer","Validate pilot"))'];F.getRange('C78:C93').formulas=sums.map(x=>[x]);for(const r of [78,79,80,81,83,88,91])fmt(F,'C'+r,moneyFmt);for(const r of [82,86,87])fmt(F,'C'+r,pctFmt);for(const r of [84,85,89,90,92])fmt(F,'C'+r,numFmt);F.freezePanes.freezeRows(35);F.freezePanes.freezeColumns(2);

setup(K,14,'D','Independent schedule reconciliation',38);header(K,'B5:D5');K.getRange('B5:D5').values=[['Reconciliation','Difference','Tolerance']];const checks=[
['Closing cash vs opening + cash flows','=Forecast!AL77-Forecast!C8-SUM(Forecast!C76:AL76)',.01],
['Receivables vs revenue − collections − write-offs','=Forecast!AL69-SUM(Forecast!C57:AL57)+SUM(Forecast!C68:AL68)+SUM(Forecast!C67:AL67)',.01],
['ARR vs closing MRR × 12','=Forecast!AL54-Forecast!AL53*12',.01],
['Logos vs activations less lost logos','=Forecast!AL47-SUM(Forecast!C42:AL42)+SUM(Forecast!C46:AL46)',.0001],
['MRR vs new / expansion less contraction / losses','=Forecast!AL53-SUM(Forecast!C52:AL52)-SUM(Forecast!C50:AL50)+SUM(Forecast!C51:AL51)+SUM(Forecast!C49:AL49)',.01],
['Operating result roll-forward','=SUM(Forecast!C75:AL75)-SUM(Forecast!C70:AL70)+SUM(Forecast!C72:AL72)+SUM(Forecast!C73:AL73)',.01],
['Total acquisition spend','=SUM(Forecast!C65:AL65)-SUM(Forecast!C61:AL61)-SUM(Forecast!C62:AL62)',.01]];
for(let i=0;i<checks.length;i++){let r=6+i;val(K,'B'+r,checks[i][0]);formula(K,'C'+r,checks[i][1]);val(K,'D'+r,checks[i][2]);fmt(K,'C'+r,'0.00');K.getRange('C'+r).conditionalFormats.addCustom(`=ABS(C${r})>D${r}`,{fill:'#FBE6E2',font:{color:'#9C1D28',bold:true}})}
val(K,'B14','Failed reconciliations');formula(K,'C14','=SUMPRODUCT(--(ABS(C6:C12)>D6:D12))');total(K,14,'D');

function configure(caseName,shock,plan,settings=E.defaults){val(D,'C5',caseName);val(D,'C6',shock);for(const [k,coord] of Object.entries(glob))val(A,coord,settings[k]);for(let i=0;i<3;i++){let c='GHI'[i],p=plan.find(p=>p.code===E.codes[i]);val(A,c+'24',p?.reps||0);val(A,c+'25',p?.start||1);val(A,c+'26',p?.marketing||1);val(A,c+'27',p?.route||'market')}}
const scenarios=[
{name:'base UK',s:E.defaults,p:E.namedPlan('UK')},
{name:'downside staged',s:{...E.defaults,scenario:'Downside',maxMarkets:3},p:E.namedPlan('staged')},
{name:'upside zero collection',s:{...E.defaults,scenario:'Upside',collection:0,tax:.15,capex:25000},p:E.namedPlan('UAE',2,1.25,'partner')},
{name:'slow mixed portfolio',s:{...E.defaults,shock:'slow'},p:[{code:'UK',start:1,reps:2,marketing:1.25,route:'direct'},{code:'UAE',start:7,reps:1,marketing:.75,route:'hybrid'}]},
{name:'capacity shock',s:{...E.defaults,shock:'capacity',capacityScale:.25},p:E.namedPlan('SG',2)},
{name:'zero-wins',s:{...E.defaults,winScale:0},p:E.namedPlan('UK')},
{name:'defer',s:E.defaults,p:[]},
{name:'infeasible',s:{...E.defaults,cash:10000,reserve:10000},p:E.namedPlan('UK')}
];
for(const shock of Object.keys(E.shocks).filter(v=>v!=='none'))scenarios.push({name:'UK stress '+shock,s:{...E.defaults,shock},p:E.namedPlan('UK')});
const report=[];const metricKeys=['arr','minCash','cash','revenue','margin','cac','payback','wins','grr','nrr','operating','maxReps','maxMarkets','receivable','firstRevenue'];const rowKeys={36:'active',37:'reps',38:'opps',39:'qualified',40:'capacity',42:'wins',43:'backlog',44:'cumulativeWins',46:'lost',47:'logos',49:'lostMRR',50:'expansion',51:'contraction',52:'newMRR',53:'mrr',54:'arr',55:'subscription',56:'implementation',57:'revenue',58:'cogs',59:'commission',60:'gross',61:'payroll',62:'marketing',63:'opex',64:'launch',65:'acquisition',67:'writeOff',68:'collection',69:'receivable',72:'central',73:'tax',74:'capex',75:'operating',76:'cashFlow',77:'cash'};
function close(a,b,label){if(b===null){if(a!=='n.a.')throw Error(label+': '+a+' expected n.a.');return 0}if(typeof a!=='number'||Math.abs(a-b)>Math.max(1e-6,Math.abs(b)*1e-9))throw Error(label+': '+a+' expected '+b);return Math.abs(a-b)}
for(const test of scenarios){configure(test.s.scenario,test.s.shock,test.p,test.s);w.recalculate();const e=E.run(test.s,test.p),arr=F.getRange('C36:AL77').values,sv=F.getRange('C78:C93').values;let max=0,comp=0;for(const [ri,key] of Object.entries(rowKeys))for(let i=0;i<36;i++){max=Math.max(max,close(arr[Number(ri)-36][i],e.rows[i][key],test.name+' month '+(i+1)+' '+key));comp++}for(const [i,key]of metricKeys.entries()){max=Math.max(max,close(sv[i][0],e.metrics[key],test.name+' '+key));comp++}if(sv[15][0]!== (e.feasible?'Validate pilot':'Revise / defer'))throw Error('decision mismatch '+test.name+': '+sv[15][0]);report.push({scenario:test.name,comparisons:comp,maxDifference:max,feasible:e.feasible});console.log('PASS',report.at(-1))}
configure('Base','none',E.namedPlan('UK'));
w.recalculate();
// Selected blank versus valid zero; the calculation remains visible but decision must withhold.
val(A,'C16',null);w.recalculate();if(D.getRange('C24').values[0][0]!=='Input needed')throw Error('Blank driver did not hold decision');
val(A,'C16',0);w.recalculate();if(A.getRange('C29').values[0][0]!=='OK')throw Error('Valid zero flagged');val(A,'C16',E.defaults.badDebt);
w.recalculate();
console.log((await w.inspect({kind:'table',range:'Decision!B8:E25',include:'values,formulas',tableMaxRows:18,tableMaxCols:4})).ndjson);
console.log((await w.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!',options:{useRegex:true,maxResults:30}})).ndjson);
await fs.writeFile(path.join(out,'reconciliation.json'),JSON.stringify({scenarios:report,comparisons:report.reduce((a,v)=>a+v.comparisons,0),maxDifference:Math.max(...report.map(x=>x.maxDifference)),blankAndZeroVerified:true},null,2));
for(const [name,range] of [['Decision','A1:E27'],['Assumptions','A1:I29'],['UK','A34:I72'],['UAE','A34:I72'],['SG','A34:I72'],['Forecast','A34:I77'],['Checks','A1:D14']]){const png=await w.render({sheetName:name,range,scale:1.4,format:'png'});await fs.writeFile(path.join(out,name+'.png'),new Uint8Array(await png.arrayBuffer()));}
const filename=path.join(out,'Market_Entry_V7_Editable_Model.xlsx');await (await SpreadsheetFile.exportXlsx(w)).save(filename);
const check=await SpreadsheetFile.importXlsx(await FileBlob.load(filename));check.recalculate();console.log('SAVED',check.worksheets.getItem('Decision').getRange('C9:C25').values);
console.log('EXPORTED',filename);
