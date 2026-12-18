import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { Workbook, SpreadsheetFile } from "@oai/artifact-tool";

const source = createRequire(import.meta.url);
const a = source("./assumptions.js");
const file = path.resolve(process.argv[2] ?? "Travel_Marketing_Budget.xlsx");
const wb = Workbook.create({ defaultFont: "Helvetica Neue" });
wb.calculationSettings = { mode: "autoNoTable", iterate: true, iterateCount: 100, iterateDelta: .001 };
const [decision, input, forecast, sensitivity, checks] = ["Decision","Inputs","Forecast","Sensitivity","Checks"].map(n => wb.worksheets.add(n));
const ink = "#233B50", blue = "#336B87", pale = "#E4EDF2", line = "#CEDBE2";
const money = '"$"#,##0;("$"#,##0);"$"0', money2 = '"$"#,##0.00;("$"#,##0.00);"$"0.00', decimal = '0.00', num = '#,##0.0', pct = '0.0%';
const r = (s, address) => s.getRange(address);
const val = (s, address, value) => { r(s,address).values = [[value]]; };
const formula = (s, address, value) => { r(s,address).formulas = [[value]]; };
const write = (s, address, rows) => { r(s,address).write(rows); };
const col = index => String.fromCharCode(68 + index);

function title(s, heading, width, rows) {
  s.showGridLines = false;
  s.tabColor = s.name === "Decision" ? ink : blue;
  const area = r(s,`A1:${width}${rows}`);
  area.format.font = { name: "Helvetica Neue", size: 10, color: "#162638" };
  area.format.verticalAlignment = "center";
  r(s,`B2:${width}${rows}`).format.rowHeight = 14;
  r(s,"A:A").format.columnWidth = 2.83203125;
  val(s,"B2",heading);
  r(s,"B2").format.font = { name: "Helvetica Neue", size: 14, bold: true, color: ink };
  r(s,`B2:${width}2`).format.borders = { bottom: { style:"thin", color:line } };
  r(s,"B2").format.rowHeight = 24;
  val(s,"B3",s.name);
  r(s,"B3").format.font.italic = true;
  s.printLayout = { orientation:"landscape", fitToPage:true, fitToWidth:1, fitToHeight:0 };
}
function width(s, sizes) {
  for (const [column, w] of Object.entries(sizes)) r(s,`${column}:${column}`).format.columnWidth = w;
}
function band(s, address) {
  val(s, "A"+address.match(/\d+/)[0], "x");
  r(s,"A"+address.match(/\d+/)[0]).format.font.color = "#A4B4BF";
  const range = r(s,address);
  range.format.fill = pale;
  range.format.font.bold = true;
  range.format.font.color = ink;
}
function headings(s, address) {
  const range = r(s,address);
  range.format.fill = "#F2F2F2";
  range.format.font.bold = true;
  range.format.horizontalAlignment = "center";
  range.format.wrapText = true;
  range.format.rowHeight = 26;
}
function editable(s, address) {
  r(s,address).format.fill = "#FFF1CB";
  r(s,address).format.font.color = "#175197";
}
function columnChart(s, range, from, to, title) {
  const chart = s.charts.add("bar", r(s,range));
  chart.setPosition(from,to);
  chart.title = title;
  chart.titleTextStyle.typeface = "Helvetica Neue";
  chart.titleTextStyle.fontSize = 12;
  chart.hasLegend = false;
  chart.series.items[0].fill = blue;
  chart.xAxis = { majorGridlines:null, minorGridlines:null, textStyle:{typeface:"Helvetica Neue",fontSize:10} };
  chart.yAxis = { numberFormatCode:'"$"#,##0', numberFormatSourceLinked:false, minorGridlines:null,
    majorGridlines:{fill:"#E3E8EB",width:1}, textStyle:{typeface:"Helvetica Neue",fontSize:10} };
}

title(input,"Travel marketing assumptions","N",60);
width(input,{ B:25,C:14,D:15,E:22,F:19,G:26,H:17,I:15,J:15,K:15,L:14,M:14,N:14 });
write(input,"B5:D9",[
  ["30-day budget",a.budget,"USD"],["Allocation increment",a.increment,"USD per step"],
  ["Search-heavy target",a.searchHeavy,"Search share"],["UK Search CPC multiplier",1,"Relative to base"],
  ["UK Search CVR multiplier",1,"Relative to base"]
]);
val(input,"B11","Input status");
formula(input,"C11",'=IF(AND(COUNT(C5:C9)=5,C5>=0,C6>0,C7>=0,C7<=1,C8>0,C9>=0,COUNT(C14:D15)=4,MIN(C14:D15)>=0,C14<=D14,C15<=D15,COUNT(D18:D20)=3,MIN(D18:D20)>0,COUNTIF(N23:N28,"Ready")=6),"Ready","Review inputs")');
r(input,"C11").conditionalFormats.addCustom('=$C$11<>"Ready"',{fill:"#FCE1DE",font:{color:"#A32D24",bold:true}});
write(input,"B13:D15",[["Channel","Floor (USD)","Cap (USD)"],["Search",a.limits.Search.floor,a.limits.Search.cap],["Display",a.limits.Display.floor,a.limits.Display.cap]]);
write(input,"B17:G17",[["Destination","Currency","Local per USD","2024 visitor indicator","Statistic definition","Publisher"]]);
for (const [i,m] of a.markets.entries()) {
  const row=18+i;
  write(input,`B${row}:G${row}`,[[m.name,m.currency,m.fx,m.visits,m.definition,`=HYPERLINK("${m.url}","${m.source}")`]]);
}
r(input,"F18:F20").format.wrapText=true;
r(input,"F18:F20").format.rowHeight=36;
r(input,"G18:G20").format.wrapText=true;
val(input,"B21","Tourism figures describe different geographies and populations. They provide context only. FX rates and paid media drivers below are illustrative.");
write(input,"B22:N22",[["Destination","Channel","Local currency","Local per USD","CPC (local)","Click-to-book CVR","Value/book (local)","Booking capacity","Band 1 cap (USD)","Band 2 cap (USD)","Band 2 CPC factor","Band 2 CVR factor","Input status"]]);
for (const [i,p] of a.pairs.entries()) {
  const row=23+i, m=18+p.market;
  write(input,`B${row}:N${row}`,[[
    `=B${m}`,p.channel,`=C${m}`,`=D${m}`,p.cpc,p.cvr,p.value,p.capacity,p.bands[0][0],p.bands[1][0],p.bands[1][1],p.bands[1][2],
    `=IF(AND(COUNT(F${row}:M${row})=8,F${row}>0,G${row}>=0,G${row}<=1,MIN(H${row}:K${row})>=0,L${row}>1,M${row}>0,M${row}<=1,IF(ROW()=23,G${row}*$C$9<=1,TRUE)),"Ready","Review inputs")`
  ]]);
}
for (const addr of ["C5:C9","C14:D15","D18:D20","F23:M28"]) editable(input,addr);
for (const addr of ["B13:D13","B17:G17","B22:N22"]) headings(input,addr);
for (const addr of ["C5:C6","C14:D15","J23:K28"]) r(input,addr).setNumberFormat(money);
for (const addr of ["C7:C9","G23:G28"]) r(input,addr).setNumberFormat(pct);
for (const addr of ["D18:D20","E23:F28","H23:H28","L23:M28"]) r(input,addr).setNumberFormat(decimal);
r(input,"E18:E20").setNumberFormat("#,##0");
r(input,"E18:G20").format.fill="#EDF3F6";
val(input,"B30","Value per confirmed booking is contribution after non-media variable costs and before media spend.");
val(input,"B33","Restore the opening assumptions");
band(input,"B33:N33");
val(input,"B34","Paste special as values into the matching ranges when you want to reset.");
write(input,"B36:C40",[
  ["Paste C36:C40 → C5:C9",a.budget],["Increment",a.increment],["Search-heavy target",a.searchHeavy],["CPC multiplier",1],["CVR multiplier",1]
]);
write(input,"B43:D44",channelsValues());
write(input,"B47:D49",a.markets.map(m=>[m.name,m.currency,m.fx]));
write(input,"B53:M58",a.pairs.map(p=>[a.markets[p.market].name,p.channel,null,null,p.cpc,p.cvr,p.value,p.capacity,p.bands[0][0],p.bands[1][0],p.bands[1][1],p.bands[1][2]]));
val(input,"B42","Copy C43:D44 to C14:D15");
val(input,"B46","Copy D47:D49 to D18:D20");
val(input,"B52","Copy F53:M58 to F23:M28");
r(input,"C38:C40").setNumberFormat(pct);
r(input,"G53:G58").setNumberFormat(pct);

function channelsValues() {
  return Object.entries(a.limits).map(([channel, limit])=>[channel,limit.floor,limit.cap]);
}

// The same block drives the live forecast and each point of the sensitivity grid.
function build(s, top, cpc, cvr, capacity = null, withBenchmarks = false) {
  const first=top+4, last=first+11;
  const R = column => `$${column}$${first}:$${column}$${last}`;
  val(s,`B${top}`,"Budget (USD)");
  formula(s,`C${top}`,"=Inputs!C5");
  val(s,`D${top}`,"Block (USD)");
  formula(s,`E${top}`,"=Inputs!C6");
  val(s,`F${top}`,"Budget blocks");
  formula(s,`G${top}`,`=IF(Inputs!C11="Ready",INT(C${top}/E${top}),0)`);
  val(s,`H${top}`,"Plan status");
  val(s,`J${top}`,"CPC multiplier");
  formula(s,`K${top}`,cpc);
  val(s,`L${top}`,"CVR multiplier");
  formula(s,`M${top}`,cvr);
  formula(s,`N${top}`,"=IF(Inputs!C11=\"Ready\",ROUNDUP(Inputs!C14/Inputs!C6,0),0)");
  formula(s,`O${top}`,"=IF(Inputs!C11=\"Ready\",ROUNDUP(Inputs!C15/Inputs!C6,0),0)");
  formula(s,`P${top}`,"=IF(Inputs!C11=\"Ready\",INT(Inputs!D14/Inputs!C6),0)");
  formula(s,`Q${top}`,"=IF(Inputs!C11=\"Ready\",INT(Inputs!D15/Inputs!C6),0)");
  formula(s,`I${top}`,`=IF(OR(Inputs!C11<>"Ready",K${top}<=0,M${top}<0,Inputs!G23*M${top}>1),"Review inputs",IF(OR(N${top}+O${top}>G${top},N${top}>P${top},O${top}>Q${top},N${top}>SUMIF(${R("C")},"Search",${R("K")}),O${top}>SUMIF(${R("C")},"Display",${R("K")})),"Infeasible floors","Ready"))`);
  write(s,`B${top+2}:W${top+2}`,[["Destination","Channel","Band","CPC (USD)","Booking CVR","Pre-media / booking (USD)","Booking capacity","Band cap (USD)","Bookings / block","Available blocks","Contribution / block (USD)","Marginal rank","Floor blocks","Remaining channel room","Recommended blocks","Equal blocks","Search-heavy blocks","Spend (USD)","Clicks","Confirmed bookings","Before media (USD)","Contribution (USD)"]]);
  if(withBenchmarks) write(s,`X${top+2}:AA${top+2}`,[["Equal bookings","Equal after media","Heavy bookings","Heavy after media"]]);
  const rows=[];
  for (let i=0;i<12;i++) {
    const line=first+i, pair=Math.floor(i/2), src=23+pair, second=i%2===1, p=line-1;
    const higher=`SUMIFS(${R("K")},${R("C")},C${line},${R("M")},"<"&M${line})`;
    const isSearch=`C${line}="Search"`;
    const floor=`IF(${isSearch},$N$${top},$O$${top})`;
    const cap=`IF(${isSearch},$P$${top},$Q$${top})`;
    const rowsAbove=column=>line===first?"0":`SUMIF($C$${first}:C${p},C${line},$${column}$${first}:${column}${p})`;
    const equalTarget=`INT($G$${top}/6)+IF(${pair}<MOD($G$${top},6),1,0)`;
    const heavyTarget=`IF(${isSearch},INT($G$${top}*Inputs!$C$7),$G$${top}-INT($G$${top}*Inputs!$C$7))`;
    const cells=[
      `=Inputs!B${src}`, `=Inputs!C${src}`, second?2:1,
      `=IFERROR(Inputs!F${src}/Inputs!E${src}${second?`*Inputs!L${src}`:""}${pair===0?`*$K$${top}`:""},0)`,
      `=Inputs!G${src}${second?`*Inputs!M${src}`:""}${pair===0?`*$M$${top}`:""}`,
      `=IFERROR(Inputs!H${src}/Inputs!E${src},0)`,
      pair===0&&capacity!==null?capacity:`=Inputs!I${src}`,
      `=Inputs!${second?"K":"J"}${src}`,
      `=IF(E${line}>0,$E$${top}/E${line}*F${line},0)`,
      `=IF(OR(Inputs!$C$11<>"Ready",E${line}<=0${second?`,K${p}<>IFERROR(INT(I${p}/$E$${top}),0)`:""}),0,MAX(0,MIN(INT(I${line}/$E$${top}),IF(J${line}=0,INT(I${line}/$E$${top}),INT((H${line}${second?`-K${p}*J${p}`:""})/J${line}+0.00000001)))))`,
      `=ROUND(J${line}*G${line}-$E$${top},8)`,
      `=COUNTIF(${R("L")},">"&L${line})+COUNTIF($L$${first}:L${line},L${line})`,
      `=MIN(K${line},MAX(0,${floor}-${higher}))`,
      `=MAX(0,MIN(K${line},${cap}-${higher})-N${line})`,
      `=IF($I$${top}="Ready",N${line}+MAX(0,MIN(O${line},$G$${top}-SUM(${R("N")})-SUMIF(${R("M")},"<"&M${line},${R("O")}))),0)`,
      withBenchmarks?`=MAX(0,MIN(K${line},${equalTarget}${second?`-Q${p}`:""},${cap}-${rowsAbove("Q")}))`:null,
      withBenchmarks?`=MAX(0,MIN(K${line},INT((${heavyTarget})/3)+IF(${a.pairs[pair].market}<MOD(${heavyTarget},3),1,0)${second?`-R${p}`:""},${cap}-${rowsAbove("R")}))`:null,
      `=P${line}*$E$${top}`,
      `=IF(E${line}>0,S${line}/E${line},0)`,
      `=T${line}*F${line}`,
      `=U${line}*G${line}`,
      `=V${line}-S${line}`
    ];
    if(withBenchmarks) cells.push(`=Q${line}*J${line}`,`=X${line}*G${line}-Q${line}*$E$${top}`,`=R${line}*J${line}`,`=Z${line}*G${line}-R${line}*$E$${top}`);
    rows.push(cells);
  }
  write(s,`B${first}:${withBenchmarks?"AA":"W"}${last}`,rows);
  return {first,last,top,R};
}

title(forecast,"Paid media forecast and allocation","AA",32);
width(forecast,{B:22,C:13,D:12,E:12,F:12,G:14,H:15,I:16,J:14,K:13,L:14,M:13,N:12,O:15,P:14,Q:12,R:14,S:14,T:13,U:15,V:15,W:15,X:13,Y:13,Z:13,AA:13});
val(forecast,"B5","Allocate channel floors first, then fund the highest contribution per block within the caps.");
const main=build(forecast,7,"=Inputs!C8","=Inputs!C9",null,true);
headings(forecast,"B9:AA9");
forecast.freezePanes.freezeRows(9);
r(forecast,"E11:E22").setNumberFormat(decimal);
r(forecast,"F11:F22").setNumberFormat(pct);
r(forecast,"G11:W22").setNumberFormat(num);
r(forecast,"X11:AA22").setNumberFormat(num);
val(forecast,"B25","Binding capacity is per destination and channel. The second band follows the first. An unavailable next block stays unspent.");
val(forecast,"B26","Benchmarks buy their fixed target where feasible. They leave the difference unspent rather than reallocating it.");

title(sensitivity,"What changes the budget decision?","W",450);
width(sensitivity,{B:27,C:14,D:16,E:16,F:16,G:16,H:17,I:16,J:15,K:13,L:15,M:13,N:12,O:12,P:12,Q:12,R:12,S:13,T:12,U:14,V:14,W:14});
val(sensitivity,"B5","UK Search CPC × booking CVR. Every grid cell reallocates the full market and channel plan.");
write(sensitivity,"B6:C8",[["Band 1 break-even CPC (local)","=Inputs!H23*Inputs!G23*Inputs!C9"],["Band 2 break-even CPC (local)","=C6*Inputs!M23"],["First band crossover (CPC multiple)","=(Forecast!L12+Forecast!E7)*Inputs!C8/(Forecast!L17+Forecast!E7)"]]);
r(sensitivity,"C6:C7").setNumberFormat(decimal);
r(sensitivity,"C8").setNumberFormat('0.0000"x"');
val(sensitivity,"D6","Currency: GBP. Contribution per booking × confirmed bookings per click.");
val(sensitivity,"D8","UK Search band 2 ties Dubai Display band 1. Under the opening limits, the first $500 moves after this point.");
val(sensitivity,"B10","Contribution after media (USD)");
val(sensitivity,"B19","UK Search spend (USD)");
val(sensitivity,"B11","CPC rows / CVR columns");
val(sensitivity,"B20","CPC rows / CVR columns");
band(sensitivity,"B10:H10");band(sensitivity,"B19:H19");
for (const [i,x] of a.sensitivity.cvr.entries()) {
  formula(sensitivity,col(i)+"11",`=Inputs!$C$9*${x}`);
  formula(sensitivity,col(i)+"20",`=${col(i)}11`);
}
for (const [i,x] of a.sensitivity.cpc.entries()) {
  formula(sensitivity,`C${12+i}`,`=Inputs!$C$8*${x}`);
  formula(sensitivity,`C${21+i}`,`=C${12+i}`);
}
r(sensitivity,"D11:H11").setNumberFormat(pct); r(sensitivity,"D20:H20").setNumberFormat(pct);
r(sensitivity,"C12:C16").setNumberFormat(pct); r(sensitivity,"C21:C25").setNumberFormat(pct);
r(sensitivity,"D12:H16").setNumberFormat(money); r(sensitivity,"D21:H25").setNumberFormat(money);
for (const addr of ["D12:H16","D21:H25"]) r(sensitivity,addr).conditionalFormats.add("colorScale",{colors:["#F7DAD5","#F9F6EF","#B6D7DF"],thresholds:["min","50%","max"]});
val(sensitivity,"B27","Axis values are relative to the opening driver. The center cells reflect the live settings (100% of each active input).");
val(sensitivity,"B28","The same 30-day budget, channel limits, capacity rules, and USD exchange assumptions apply at every grid point.");
for (let i=0;i<5;i++) for (let j=0;j<5;j++) {
  const top=35+(i*5+j)*16;
  const grid=build(sensitivity,top,`=$C$${12+i}`,`=${col(j)}$11`);
  formula(sensitivity,col(j)+(12+i),`=IF(I${top}="Ready",SUM(${grid.R("W")}),"n.a.")`);
  formula(sensitivity,col(j)+(21+i),`=IF(I${top}="Ready",SUM(S${grid.first}:S${grid.first+1}),"n.a.")`);
}
const capacity = build(sensitivity,435,"=Inputs!C8","=Inputs!C9",40);
val(sensitivity,"B30","Delivery stress. UK Search capacity capped at 40 confirmed bookings.");
formula(sensitivity,"D31",`=SUM(S${capacity.first}:S${capacity.first+1})`);
formula(sensitivity,"F31",`=SUM(${capacity.R("W")})`);
val(sensitivity,"C31","UK Search spend");
val(sensitivity,"E31","Net contribution");
r(sensitivity,"D31:F31").setNumberFormat(money);

title(decision,"Travel media budget decision","N",33);
width(decision,{B:25,C:17,D:17,E:20,F:16,G:17,H:15,I:14,J:14,K:13,L:13,M:13,N:13});
val(decision,"B5","30-day illustration in USD. Bookings are expected values.");
val(decision,"B6","Try Inputs!C8 at 115%. Then return it to 100%.");
val(decision,"B8","Plan status");
formula(decision,"C8","=Forecast!I7");
val(decision,"E8","Budget (USD)");
formula(decision,"F8","=Inputs!C5");
val(decision,"G8","Increment (USD)");
formula(decision,"H8","=Inputs!C6");
r(decision,"F8:H8").setNumberFormat(money);
write(decision,"B10:H10",[["Plan","Search spend","Display spend","Confirmed bookings","Media CPA","After-media contribution","Unspent budget"]]);
headings(decision,"B10:H10");
const R=main.R;
const bookTotals=[`SUM(${R("X")})`,`SUM(${R("Z")})`,`SUM(${R("U")})`];
const contributionTotals=[`SUM(${R("Y")})`,`SUM(${R("AA")})`,`SUM(${R("W")})`];
for (const [i,label] of ["Equal split","Search-heavy","Recommended"].entries()){
  const row=11+i, alloc=["Q","R","P"][i];
  write(decision,`B${row}:H${row}`,[[label,
    `=IF($C$8="Ready",SUMIF(Forecast!${R("C")},"Search",Forecast!${R(alloc)})*$H$8,"n.a.")`,
    `=IF($C$8="Ready",SUMIF(Forecast!${R("C")},"Display",Forecast!${R(alloc)})*$H$8,"n.a.")`,
    `=IF($C$8="Ready",SUM(Forecast!${bookTotals[i].slice(4)},"n.a.")`,
    `=IFERROR((C${row}+D${row})/E${row},"n.a.")`,
    `=IF($C$8="Ready",SUM(Forecast!${contributionTotals[i].slice(4)},"n.a.")`,
    `=IF($C$8="Ready",$F$8-SUM(C${row}:D${row}),"n.a.")`
  ]]);
}
band(decision,"B13:H13");
r(decision,"C11:D13").setNumberFormat(money);
r(decision,"E11:E13").setNumberFormat(num);
r(decision,"F11:F13").setNumberFormat(money2);
r(decision,"G11:H13").setNumberFormat(money);
val(decision,"B15","Channel limits (USD)");
write(decision,"C15:F16",[["Search floor","=Inputs!C14","Search cap","=Inputs!D14"],["Display floor","=Inputs!C15","Display cap","=Inputs!D15"]]);
r(decision,"D15:D16").setNumberFormat(money);r(decision,"F15:F16").setNumberFormat(money);
write(decision,"B17:G17",[["Destination","Search spend","Display spend","Confirmed bookings","Media CPA","Contribution"]]);
headings(decision,"B17:G17");
for (const [i,m] of a.markets.entries()) {
  const row=18+i;
  write(decision,`B${row}:G${row}`,[[m.name,
    `=IF($C$8="Ready",SUMIFS(Forecast!${R("S")},Forecast!${R("B")},B${row},Forecast!${R("C")},"Search"),"n.a.")`,
    `=IF($C$8="Ready",SUMIFS(Forecast!${R("S")},Forecast!${R("B")},B${row},Forecast!${R("C")},"Display"),"n.a.")`,
    `=IF($C$8="Ready",SUMIF(Forecast!${R("B")},B${row},Forecast!${R("U")}),"n.a.")`,
    `=IFERROR((C${row}+D${row})/E${row},"n.a.")`,
    `=IF($C$8="Ready",SUMIF(Forecast!${R("B")},B${row},Forecast!${R("W")}),"n.a.")`
  ]]);
}
r(decision,"C18:D20").setNumberFormat(money);r(decision,"E18:E20").setNumberFormat(num);r(decision,"F18:F20").setNumberFormat(money2);r(decision,"G18:G20").setNumberFormat(money);
val(decision,"B22","Decision");
formula(decision,"C22",'=IF(C8<>"Ready","Hold and resolve the input or floor constraint.",IF(H13>0,"Review unspent budget before committing.","Fund the recommended mix within model assumptions."))');
val(decision,"B23","UK Search crossover");
formula(decision,"C23","=Sensitivity!C8");
r(decision,"C23").setNumberFormat('0.0000"x"');
val(decision,"D23","UK Search band 2 ties Dubai Display band 1 at the displayed CPC multiple.");
val(decision,"B24","Travel case");
val(decision,"C24","Actual tourism statistics are context. CPC, booking rate, value, FX, and capacity are simulated.");
val(decision,"B26","Contribution bridge");
write(decision,"B27:D29",[["Before media",`=SUM(Forecast!${R("V")})`,"USD"],["Less media spend",`=SUM(Forecast!${R("S")})`,"USD"],["After media","=G13","USD"]]);
r(decision,"C27:C29").setNumberFormat(money);
val(decision,"I15","Plan"); val(decision,"J15","Contribution (USD)");
for(let i=0;i<3;i++) write(decision,`I${16+i}:J${16+i}`,[[`=B${11+i}`,`=G${11+i}`]]);
r(decision,"J16:J18").setNumberFormat(money);
columnChart(decision,"I15:J18","I4","O14","After-media contribution");

title(checks,"Budget and forecast reconciliation","F",34);
width(checks,{B:42,C:16,D:17,E:17,F:61});
write(checks,"B5:F5",[["Check", "Equal split","Search-heavy","Recommended","Calculation"]]);
headings(checks,"B5:F5");
const rows=[
  ["Spend + unspent − input budget",["=SUM(Decision!C11:D11)+Decision!H11-Inputs!C5","=SUM(Decision!C12:D12)+Decision!H12-Inputs!C5","=SUM(Decision!C13:D13)+Decision!H13-Inputs!C5"],"Each plan accounts for the total budget."],
  ["Unspent amount (USD)",["=Decision!H11","=Decision!H12","=Decision!H13"],"Positive means the plan could not deploy the full budget."],
  ["Channel floor shortfall (USD)",[11,12,13].map(i=>`=MAX(0,Inputs!C14-Decision!C${i})+MAX(0,Inputs!C15-Decision!D${i})`),"Positive means a plan misses a minimum commitment."],
  ["Channel cap excess (USD)",[11,12,13].map(i=>`=MAX(0,Decision!C${i}-Inputs!D14)+MAX(0,Decision!D${i}-Inputs!D15)`),"Each plan obeys the search and display caps."],
  ["Contribution bridge difference",[
    `=SUMPRODUCT(Forecast!${R("X")},Forecast!${R("G")})-SUM(Decision!C11:D11)-Decision!G11`,
    `=SUMPRODUCT(Forecast!${R("Z")},Forecast!${R("G")})-SUM(Decision!C12:D12)-Decision!G12`,
    `=SUM(Forecast!${R("V")})-SUM(Decision!C13:D13)-Decision!G13`],"Contribution before media less spend exactly once."]
];
rows.forEach(([label,fs,note],i)=>write(checks,`B${6+i}:F${6+i}`,[[label,...fs.map(f=>`=IF(Decision!$C$8="Ready",${f.slice(1)},"n.a.")`),note]]));
for(const [i,p] of a.pairs.entries()){
  const row=14+i,f=main.first+i*2,src=23+i;
  write(checks,`B${row}:F${row}`,[[`${a.markets[p.market].code} ${p.channel}`,
    `=Forecast!E${f}*Inputs!E${src}-Inputs!F${src}${i===0?"*Inputs!C8":""}`,
    `=Forecast!G${f}*Inputs!E${src}-Inputs!H${src}`,
    `=MAX(0,SUM(Forecast!U${f}:U${f+1})-Inputs!I${src})`,"Differences should be zero."]]);
}
write(checks,"B13:E13",[["Currency and capacity","CPC local difference","Value local difference","Booking cap excess"]]);
headings(checks,"B13:E13");
write(checks,"B22:C25",[
  ["Sensitivity center − live contribution",'=IF(Decision!C8="Ready",Sensitivity!F14-Decision!G13,"n.a.")'],
  ["Sensitivity center − UK Search spend",'=IF(Decision!C8="Ready",Sensitivity!F23-Decision!C18,"n.a.")'],
  ["UK capacity stress spend change",'=IF(Decision!C8="Ready",Sensitivity!D31-Decision!C18,"n.a.")'],
  ["Stress total contribution change",'=IF(Decision!C8="Ready",Sensitivity!F31-Decision!G13,"n.a.")']
]);
r(checks,"C6:E10").setNumberFormat(decimal);
r(checks,"C14:E19").setNumberFormat(decimal);
r(checks,"C22:C23").setNumberFormat(decimal);
r(checks,"C24:C25").setNumberFormat(money);
for (const addr of ["C6:E10","C14:E19","C22:C23"]) {
  const anchor=addr.split(":")[0];
  r(checks,addr).conditionalFormats.addCustom(`=ABS(${anchor})>0.01`,{fill:"#FCE1DE",font:{color:"#A32D24",bold:true}});
}

wb.worksheets.setActiveWorksheet("Decision");
wb.recalculate();
console.log(JSON.stringify({ opening: r(decision,"B11:H13").values, crossover:r(sensitivity,"C8").values,
  checks: r(checks,"C6:E10").values, sensitivity:r(sensitivity,"D12:H16").values }));
await fs.mkdir(path.dirname(file),{recursive:true});
await (await SpreadsheetFile.exportXlsx(wb)).save(file);
if(process.env.RENDER_WORKBOOK) {
  for (const [sheetName,range] of [["Decision","A1:N30"],["Inputs","A1:N29"],["Sensitivity","A1:I31"],["Checks","A1:F27"],["Forecast","A1:P26"]]) {
    const image=await wb.render({sheetName,range,scale:1,format:"png"});
    await fs.writeFile(path.join(path.dirname(file),sheetName+".png"),new Uint8Array(await image.arrayBuffer()));
  }
}
