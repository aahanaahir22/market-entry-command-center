from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from pathlib import Path
BASE=Path(__file__).resolve().parent/'reports'; BASE.mkdir(exist_ok=True)
INK='#202930'; PAPER='#F5F2E9'; JADE='#25816D'; GOLD='#9D783F'; MUTED='#4B6263'
def setup(c,n,k,title,sub):
    c.setFillColor(HexColor(PAPER));c.rect(0,0,595,842,fill=1,stroke=0)
    c.setFillColor(HexColor(INK));c.rect(0,700,595,142,fill=1,stroke=0)
    c.setFillColor(HexColor('#C5A46D'));c.setFont('Helvetica-Bold',10);c.drawString(42,811,k.upper())
    c.setFont('Times-Roman',30);c.setFillColor(HexColor(PAPER));c.drawString(42,765,title)
    c.setFont('Helvetica',10);c.drawString(42,730,sub)
    c.setFillColor(HexColor(MUTED));c.setFont('Helvetica',9);c.drawString(42,29,'Aahana Ahir  |  Independent research and simulation  |  December 2026')
    c.drawRightString(553,29,str(n));return 672
def section(c,y,title,text):
    c.setFont('Helvetica-Bold',13);c.setFillColor(HexColor(JADE));c.drawString(42,y,title);y-=20
    c.setFillColor(HexColor(INK));c.setFont('Helvetica',11)
    for line in simpleSplit(text,'Helvetica',11,511): c.drawString(42,y,line);y-=16
    return y-20
def chart(c,y,data,title,unit,maxval):
    c.setFillColor(HexColor(INK));c.setFont('Helvetica-Bold',12);c.drawString(42,y,title);y-=24
    for k,v in data:
        c.setFont('Helvetica',10);c.drawString(42,y+3,k)
        c.setFillColor(HexColor('#DDDAD0'));c.rect(147,y,330,12,fill=1,stroke=0)
        c.setFillColor(HexColor(JADE));c.rect(147,y,330*v/maxval,12,fill=1,stroke=0)
        c.setFillColor(HexColor(INK));c.drawString(483,y+3,f'{v:g}{unit}');y-=25
    return y-14
def finish(c):c.showPage()
c=canvas.Canvas(str(BASE/'Executive_Strategy_Brief.pdf'),pagesize=(595,842))
y=setup(c,1,'Board decision memo','Where should we grow next?','FreeZone B2B proposed procurement SaaS  |  Executive brief')
y=section(c,y,'Recommendation: authorize a reversible pilot','The initial weighted hypothesis ranks the UAE first (73/100), Singapore second (69/100), and the UK third (68/100). This is a prioritization model, not a verified demand ranking. Approve a bounded pilot before committing to a national launch.')
y=chart(c,y,[('UAE',73),('Singapore',69),('United Kingdom',68)],'Strategic hypothesis scores','/100',100)
y=section(c,y,'Market context, not market size','UK: 5,690,265 private-sector businesses at the start of 2025 (DBT). Dubai: 292,486 active Chamber members in 2025 (Dubai Chambers). Singapore: 371,000 enterprises in 2025 (SingStat). The populations differ and are not directly comparable.')
y=section(c,y,'Proposed customer','Target distributors and procurement teams with recurring multi-supplier quotes, revision risk and approval rework. The initial workflow: RFQ, exact quote revision, approval and order. Validate the problem, buyer and budget before sales expansion.')
y=section(c,y,'Source register','S1 UK DBT Business Population Estimates, 2 Oct 2025; S2 Dubai Chambers Annual Report 2025; S3 SingStat Enterprise Landscape 2025; S4 IMDA Digital Economy Report 2025. Original URLs appear in the online evidence register.')
finish(c)
y=setup(c,2,'Economics and gates','From evidence to execution','The following figures are hypothetical planning inputs, not booked business.')
y=section(c,y,'Base case assumptions','Annual contract value $7,000; 20 qualified opportunities per month; 20% wins; 3-month sales lag; 4% annual logo churn; 80% gross margin; monthly acquisition spend $12,000. Revenue recognition uses a simplified recurring monthly proxy.')
y=chart(c,y,[('Conservative',187),('Base',876)],'Month 36 modeled contracted ARR (USD thousands)','k',900)
y=section(c,y,'Commercial test','Measure actual discovery-to-pilot conversion, time to approved quote, deployment requirements and willingness to pay. The 90-day proposed gate is three accepted pilots and projected CAC payback of no more than 18 months.')
y=section(c,y,'Capital discipline','Reserve funding for unknowns. Stage investment against validated pipeline, pilot acceptance and the ability to repeat delivery. Evaluate non-exclusive partner terms and compare direct sales economics.')
y=section(c,y,'Key risks','Competitive pressure, protracted procurement, partner dependence and integration constraints. Seek current jurisdiction-specific legal, tax and privacy advice before contracting.')
y=section(c,y,'Decision at day 90','Scale, iterate or stop based on actual evidence. No customer interviews, local legal review or customer acquisition outcomes have yet been demonstrated by this study.')
finish(c);c.save()
cases=[
('United Kingdom pilot','The UK has a broad business population, including 38,435 mid-sized private-sector businesses in early 2025 (S1). Product-fit accounts remain unknown.','Target a narrow segment of distributors with repeatable quote revision and approval requirements. Champion: procurement director; economic buyer: CFO.','Compare account-based direct sales with partner referral. At $6,000 annual ACV, 80% gross margin and $7,200 CAC, modeled payback is 18 months.','Avoid broad procurement platform replacement. Offer a limited workflow pilot with agreed time-to-approval and error acceptance criteria.','If ten discovery interviews show no urgency, pause outbound. Monitor willingness to pay, cycle time, integration and renewal intent.'),
('UAE partnership network','Dubai Chamber reported 292,486 active members and AED 356.5bn in member exports/re-exports in 2025 (S2). The scope is chamber members, not all UAE companies.','Investigate trade specialists, distributors and resellers. Require a clear target segment, customer ownership and sales handoffs.','At $7,000 ACV, partner CAC of $3,500 and 65% margin gives 9.2-month payback; direct CAC of $6,500 at 80% margin gives 13.9 months. Assumptions only.','Pilot non-exclusively. Avoid guaranteed territories or customization commitments without qualified opportunities and measured partner performance.','Review commission structure, implementation responsibility and referral conversion before expanding.'),
('Singapore as an APAC hub','Singapore recorded approximately 371,000 enterprises in 2025 (S3). In 2024, 95.1% of SMEs used at least one digital area (S4). This is not proof of procurement demand.','Target distributors and procurement teams with compatible integrations. Champion: operations director; technical evaluator: IT director.','Modeled hybrid CAC $4,800, annual ACV $7,500 and 72% margin imply 10.7-month payback. Validate all assumptions through a local pilot.','Prove repeatable implementation in Singapore before adding countries. Regional expansion needs separate demand and jurisdiction reviews.','Measure integration lead time, pilot acceptance, security review and renewal intent.'),
('The $500,000 decision','Hypothetical total investment ceiling of $500,000 with no validated revenue or acquisition data.','Compare a single-country launch, two-country sequencing, simultaneous launch and a channel-first plan.','Illustrative allocation: $200,000 initial pilot; $100,000 secondary-market validation; $75,000 integration/compliance; $125,000 cash reserve.','Approve staged spending, not a three-market commitment. Release each tranche only after evidence gates.','Stress-test a 25% budget cut, win-rate decline and 2-month delay; examine contribution and saved cash before scaling.'),
('Knowing when not to enter','A hypothetical prospect demands unique customization and exclusivity; the sales cycle lengthens without repeatable demand.','Assess the current segment, narrower pilot, more qualified prospect and withdrawal. Identify opportunity cost of customization.','$6,000 ACV, 60% gross margin, $9,000 acquisition cost gives 30-month payback, above the proposed 18-month ceiling.','Decline broad launch; offer bounded discovery. Reconsider if sustainable CAC falls to $5,400 or lower at the same ACV and margin.','Document the no-go rationale; reconsider only with new evidence on buyer pain, repeatable product fit and economics.')]
c=canvas.Canvas(str(BASE/'Five_Strategic_Case_Briefs.pdf'),pagesize=(595,842))
for i,(title,context,customer,economics,decision,validation) in enumerate(cases,1):
    y=setup(c,i,f'Simulated case {i:02d}',title,'Independent strategic exercise  |  Not an actual engagement')
    for h,t in [('Business context',context),('Customer and alternatives',customer),('Commercial economics',economics),('Strategic decision',decision),('Validation and lessons',validation),('Evidence and limitations','S1-S4 refer to the public evidence register in the live website. All customer details, allocations, forecasts and decisions are simulated; no primary research or commercial outcome is claimed.')]:
        y=section(c,y,h,t)
    assert y>55,(title,y)
    finish(c)
c.save()
