import json,pathlib
p=pathlib.Path(__file__).parent
uk=json.loads((p/'uk-accounts.json').read_text())
eda='https://www.eda.org.uk/wp-content/uploads/2026/10/Member-Wholesalers-v29-October-2026.pdf'
uae1='https://relevanceai.io/resources/buyer-map-uae-food'
uae2='https://www.importfromdubai.com/suppliers/fmcg'
sgd='https://sfma.org.sg/member/members-directory'
uae=[
('Absolute Trading LLC','absolutetradingworld.com','Dubai','Importer/distributor',uae1),
('Agthia Group','agthia.com','Abu Dhabi','Food manufacturer',uae1),
('United Foods Company','unitedfoods.ae','Jebel Ali, Dubai','Food distributor',uae1),
('Lulu Retail','luluretail.com','Abu Dhabi','Retail/importer',uae1),
('Spinneys','investors.spinneys.com','Dubai','Retail/importer',uae1),
('Union Coop','unioncoop.ae','Dubai','Retail/importer',uae1),
('Chef Middle East','chefmiddleeast.com','Dubai','Foodservice distributor',uae1),
('Crescent Distribution Trading','crescentdistributiontrading.com','Dubai','Importer/distributor',uae1),
('IFFCO Group','iffco.com','Sharjah / Dubai','Food manufacturer',uae1),
('Italian Food Masters','italianfoodmasters.com','Dubai','Foodservice distributor',uae1),
('Orontes General Trading','orontesuae.com','Dubai','Importer/distributor',uae1),
('Patria Foodstuff Trading','patriafoods.com','Dubai','Importer/distributor',uae1),
('Royal Brands Food and Beverages Trading','royalbrandsuae.com','Dubai','Importer/distributor',uae1),
('The Stationer Group','thestationergroup.com','Dubai','Importer/distributor',uae1),
('Ugarit Foodstuff Trading','ugaritllc.com','Dubai','Importer/distributor',uae1),
('Choithrams','choithrams.com','Dubai','Retail/importer',uae1),
('Majid Al Futtaim Retail','majidalfuttaim.com','Dubai','Retail/importer',uae1),
('Tulsidas','tulsidas.com','Dubai','Food distributor',uae2),
('Al Seer Group','alseer.com','Dubai','FMCG distributor',uae2),
('Alokozay Group','alokozay.com','JAFZA','FMCG manufacturer',uae2),
('Emirates Macaroni Factory','emiratesmacaroni.com','Dubai','Food manufacturer',uae2),
('Notions Group','notionsgroup.com','Dubai','Food manufacturer',uae2),
('Al Barakah Dates Factory','albarakahdatesfactory.com','Dubai Industrial City','Food manufacturer',uae2),
('Golden Rise Trading','golden-rise.com','Deira, Dubai','Importer/distributor',uae2),
('Maharashtra Foodstuff Trading','maharashtrafoodstuff.com','Al Aweer, Dubai','Importer/distributor',uae2),
('JM Foods LLC','jmfoodgulf.com','Dubai Investments Park','Foodservice distributor',uae2),
('Momin Oil Industry FZCO','momingroup.com','JAFZA','Food manufacturer',uae2),
('Hunter Foods','hunterfoods.com','JAFZA','Food manufacturer',uae2),
('Aramtec Food Service','aramtec.com','Dubai','Foodservice distributor','https://kurationai.com/solutions/industries/food-manufacturers/united-arab-emirates'),
('Al Ramal Al Dhahabi Trading','araduae.com','Dubai','Importer/distributor','https://kurationai.com/solutions/industries/food-manufacturers/united-arab-emirates')]
sg=[
('Tai Hua Food Industries','taihua.com.sg'),('Tai Sun (Lim Kee) Food Industries','taisun.com.sg'),('Tan Seng Kee Foods','tsk.com.sg'),('Tat Hui Foods','koka.com.sg'),('Tee Yih Jia Food Manufacturing','tyjfood.com'),('TheSeafoodCompany','theseafoodcompany.com.sg'),('Thong Siek Food Industry','thongsiek.com'),('Tian Cai Import & Export',''),('Tiong Lian Food','tionglian.com.sg'),('Tong Garden Food (S)','tonggarden.com'),('Tong Seng Produce','tongseng.com.sg'),('TopChoice Food Industries (S)',''),('Treedots Enterprise','thetreedots.com'),('Tungsan Food Industries','tungsan.com.sg'),('Unico Foods',''),('Unifood International (S)',''),('Vega Foods Corp','vegafoods.com'),('Vismark Food Industries',''),('Vitasoy International Singapore','vitasoy.com'),('Win Win Food Singapore','winwinfood.com'),('Woh Hup Food Industries','wohhupfood.com'),('YCT Import & Export',''),('Yee Lee Oils & Foodstuffs (S)',''),('Yew Hwa Food Industries',''),('YHS (Singapore)','yeos.com.sg'),('Yit Hong Private Limited','yithong.com'),('Yong Wen Food (S)','yongwen.com.sg'),('You Tiao Man','youtiaoman.com'),('Yummi House','yummihouse.com'),('TastyFood Sales & Marketing','')]
def pack(name,market,industry,site,footprint,source,size='Not verified',score=60,notes=''):
    return dict(name=name,market=market,industry=industry,website=('https://'+site if site else ''),footprint=footprint,source=source,size=size,score=score,tier='A' if score>=80 else 'B' if score>=65 else 'C',status='Identified; uncontacted',websiteStatus='Listed in source' if market!='SG' else 'Candidate URL; verify before outreach' if site else 'Not established',pain='Hypothesis: quote versions, supplier comparisons and approval traceability may be fragmented across sites or product lines.',trigger='Validate active supplier onboarding, stock expansion or ERP change; no observed buying trigger claimed.',role='Procurement director; finance approver; operations lead; IT evaluator',useCase='Pilot a single category: compare supplier RFQs, lock approved revision and create an auditable order handoff.',value='Test whether a limited approval workflow reduces rework without replacing core ERP.',outreach='Ask for a 15-minute discovery conversation; first verify role, urgency and existing systems.',notes=notes)
accounts=[]
for name,site,branches in uk:
    accounts.append(pack(name,'UK','Electrical wholesale',site,'UK/Ireland where listed',eda, f'{branches} branches (EDA, October 2026; not headcount)', 88 if 4<=branches<=61 else 72 if branches<=248 else 64,'Branch count is sourced; employee and revenue ranges not verified.'))
for name,site,foot,ind,src in uae:
    accounts.append(pack(name,'UAE',ind,site,foot,src,score=78 if 'distributor' in ind.lower() else 66,notes='Directory discovery; verify operating entity and employee size independently.'))
for name,site in sg:
    accounts.append(pack(name,'SG','Food manufacturing / distribution candidate',site,'Singapore (SFMA member list)',sgd,score=68,notes='SFMA membership verifies a candidate organization, not exact industry classification or web domain.'))
assert len(accounts)==100 and len({a['name'] for a in accounts})==100
(p/'accounts.json').write_text(json.dumps(accounts,indent=2,ensure_ascii=False))
sources=[
('E01','UK DBT','Business population estimates 2025','2025-10-02','2025','Private sector population 5.69m; context only','https://www.gov.uk/government/statistics/business-population-estimates-2025/business-population-estimates-for-the-uk-and-regions-2025-statistical-release','A','Whole economy, includes non-employers'),
('E02','ONS','UK business activity, size and location 2025','2025-09-24','2025','101,000 wholesale VAT/PAYE businesses; 130,000 manufacturing','https://backup.ons.gov.uk/wp-content/uploads/sites/3/2025/09/UK-business-activity-size-and-location-2025.pdf#page=8','A','Rounded registered businesses; not independently screened ICP'),
('E03','ONS','Business demography 2025','2026-11-19','2025','10,110 wholesale births; stock is different from births','https://www.ons.gov.uk/businessindustryandtrade/business/activitysizeandlocation/bulletins/businessdemography/2025','A','New businesses only'),
('E04','ONS','Business counts methodology','2026-09-24','2026','Statistical unit and size-band definitions','https://www.ons.gov.uk/businessindustryandtrade/business/activitysizeandlocation/datasets/ukbusinessactivitysizeandlocation','A','Dataset methodology; table extraction pending'),
('E05','ONS','Technology adoption in UK firms','2025-03-24','2023','69% adopted cloud-based computing in sampled firms','https://www.ons.gov.uk/economy/economicoutputandproductivity/productivitymeasures/articles/managementpracticesandtheadoptionoftechnologyandartificialintelligenceinukfirms2023/2025-03-24','A','Survey scope not procurement demand'),
('E06','OECD','SME Technology Adoption in the UK','2026-04','2018–2024','ERP adoption 6.7% in 2018 and 10.9% in 2022 in LSBS analysis','https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/04/sme-technology-adoption-in-the-united-kingdom_4cba1e43/5f25ce2a-en.pdf#page=17','A','Different surveys; not direct software WTP'),
('E07','Dubai Chambers','Annual report 2025','2026','2025','292,486 active member companies; 71,830 new members; AED 356.5bn exports/re-exports','https://www.dubaichambers.com/documents/20119/0/DC%2BAR%2B2025%2B-%2BEnglish%2B1.pdf/bf2038f4-6774-354f-5305-b26261068d82','A','Dubai Chamber only; not UAE enterprise census'),
('E08','Dubai Media Office','New Dubai Chamber businesses by sector','2026-02-17','2025','34.5% of new member activity wholesale/retail; approximately 24,781 new membership cohort proxy','https://www.mediaoffice.ae/en/news/2026/february/17-02/dubai-chamber-of-commerce-2025','A','New cohorts; sector share cannot establish total stock'),
('E09','UAE Ministry of Finance','Annual report 2023','2024','2021–2023','Digital procurement platform supplier registrations grew 14%','https://mof.gov.ae/wp-content/uploads/2024/07/MoF-Annual-Report-EN-26-June.pdf#page=71','A','Government procurement, not private-sector demand'),
('E10','UAE Ministry of Economy and Tourism','Government procurement forum','2026','2026','Government tenders worth AED 2.445bn announced','https://www.moet.gov.ae/en/-/second-edition-of-the-national-forum-for-smes-government-procurement-2026-offers-government-contracts-and-tenders-worth-aed-2.445-billion','A','Public tenders, not SaaS TAM'),
('E11','SingStat','Enterprise landscape','Live series','2025','371,000 enterprises','https://www.singstat.gov.sg/find-data/explore-data-themes/industry/enterprises-and-corporate-sector','A','All industries; not ICP'),
('E12','SingStat','Singapore Services Sector infographic','2026','2024','57,715 wholesale establishments; S$4,432.3bn wholesale receipts','https://www.singstat.gov.sg/files/be829a33-29f1-402b-adcc-87cb39cac083.pdf','A','Establishments may not equal unique buying entities'),
('E13','IMDA','Singapore Digital Economy Report 2025','2025','2024','95.1% of SMEs adopted at least one digital area','https://www.imda.gov.sg/-/media/imda/files/about/resources/corporate-publications/annual-report/imda-sgde-report-fy2024-2025.pdf','A','Broad technology adoption, not procurement'),
('E14','MTI','Economic Survey of Singapore 2025','2026-02','2025','Wholesale trade sector real growth 6.1%','https://www.sgpc.gov.sg/api/file/getfile/ESS%202025_Full%20Report.pdf?path=%2Fsgpcmedia%2Fmedia_releases%2Fmti%2Fpress_release%2FP-20260210-1%2Fattachment%2FESS+2025_Full+Report.pdf#page=70','A','Sector value added growth, not SaaS demand'),
('E15','World Bank','GDP in current US dollars','2025-12-15','2024','UK 3686bn, UAE 552bn, Singapore 547bn','https://datacatalogfiles.worldbank.org/ddh-published/0038130/DR0046441/GDP.pdf','A','Nominal USD GDP, contextual'),
('E16','World Bank','UK country indicators','Live series','2025','GDP growth 1.4%; consumer price inflation 3.9%','https://data.worldbank.org/country/united-kingdom','A','Historical macro data; no causal inference'),
('E17','EDA','Member wholesalers directory','2026-10-23','2026','UK candidate names, websites and branch counts','https://www.eda.org.uk/wp-content/uploads/2026/10/Member-Wholesalers-v29-October-2026.pdf','B','Trade association members, non-census; includes some Ireland sites'),
('E18','SFMA','Member directory','Live directory','2026','Singapore named candidates','https://sfma.org.sg/member/members-directory','B','Membership alone does not establish fit or site'),
('E19','Relevance for Exporters','UAE buyer map','2026-11','2026','UAE food importer/distributor candidates','https://relevanceai.io/resources/buyer-map-uae-food','C','Commercial provider, verify each entity'),
('E20','Import from Dubai','FMCG suppliers directory','Live directory','2026','Dubai manufacturer and importer candidates','https://www.importfromdubai.com/suppliers/fmcg','C','Commercial directory, cross-check official websites'),
('E21','Al Seer','Corporate about page','Undated','Current page','FMCG distribution UAE and Oman','https://www.alseer.com/about-us','B','Vendor self-description'),
('E22','Enterprise Singapore','Food manufacturing jobs transformation map','2023','2023','Industry participant context','https://www.enterprisesg.gov.sg/-/media/esg/files/industries/food-manufacturing/food-manufacturing-jobs-transformation-map_publicreport.pdf','A','Employment and transformation study, not demand'),
('E23','SGX / Yeo Hiap Seng','Annual report 2025','2026','2025','Singapore entity manufacture and distribution','https://links.sgx.com/FileOpen/YHS%20-%20Annual%20Report%202025.ashx?App=Announcement&FileID=881407','B','Company filing; not buying intent'),
('E24','World Bank','GDP growth indicator','Live series','Current series','Reference for macro scenarios','https://data.worldbank.org/indicator/NY.GDP.MKTP.KD.ZG','A','No specific country value asserted here'),
('E25','SingStat','Manufacturing establishments by industry','Live series','2024','Reference for extension beyond wholesale','https://data.gov.sg/datasets/d_b58ac78d1926815a12d2574d2dcab331/view','A','Table not extracted; not used in TAM'),
('E26','UK DBT','UAE trade and investment factsheet','2026-11-06','2026','Reference on bilateral trade; no forecast used','https://assets.publishing.service.gov.uk/media/6ae9e9000243022607c49a7d/uae-trade-and-investment-factsheet-2026-11-06.pdf','A','Mixed historical observations and projections')]
competitors=[
('SAP Ariba','Enterprise procurement','Source-to-pay suite','https://www.sap.com/products/spend-management.html','Enterprise scope','Quote/consult sales; pricing not verified'),
('Coupa','Enterprise','Spend management','https://www.coupa.com/','Enterprise controls','Pricing not verified'),
('Ivalua','Enterprise','Source-to-pay','https://www.ivalua.com/','Broad sourcing coverage','Pricing not verified'),
('JAGGAER','Enterprise','Source-to-pay','https://www.jaggaer.com/','Category management','Pricing not verified'),
('Procurify','Mid-market','Procurement and spend management','https://www.procurify.com/pricing/','Spend controls','Official pricing page; obtain quote'),
('Precoro','Mid-market','Procurement workflows','https://precoro.com/pricing','Procurement workflows','Official published tiers; amounts not verified here'),
('Alibaba.com','Marketplace','Supplier discovery and trade','https://www.alibaba.com/','Supplier reach','Fees vary; verify'),
('Tradeling','Marketplace','B2B commerce','https://www.tradeling.com/','Regional trade','Fees not verified'),
('Odoo Purchase','SMB / ERP','Purchasing and ERP','https://www.odoo.com/app/purchase','Integrated ERP ecosystem','Verify current plans'),
('Kissflow','Workflow','Workflow and procurement automation','https://kissflow.com/','Configurable processes','Pricing not verified'),
('Pipefy','Workflow','Process management','https://www.pipefy.com/','Workflow flexibility','Verify current plans'),
('Zoho Procurement','SMB / mid-market','Procurement automation','https://www.zoho.com/procurement/','Business application ecosystem','Verify current plans'),
('Tradogram','SMB / mid-market','Purchase management','https://www.tradogram.com/','Lightweight purchasing','Verify current plans'),
('ERPNext','ERP','Open-source ERP and buying','https://erpnext.com/','ERP implementation flexibility','Hosting/support costs vary'),
('Microsoft Dynamics 365','ERP','Supply chain management','https://www.microsoft.com/en-us/dynamics-365/products/supply-chain-management','Enterprise ecosystem','Verify applicable licensing')]
for i,(n,segment,kind,url,strength,price) in enumerate(competitors,27):
    sources.append((f'E{i:02d}',n,'Product or pricing reference','Undated','Current page',kind,url,'B','Official product reference; detailed capability/pricing audit pending' if n not in ['Precoro','Procurify'] else 'Official pricing page inspected; current quote/terms require confirmation'))
(p/'evidence.json').write_text(json.dumps([dict(zip(['id','publisher','title','published','period','observation','url','quality','limit'],x)) for x in sources],indent=2,ensure_ascii=False))
(p/'competitors.json').write_text(json.dumps([dict(zip(['name','segment','kind','url','strength','pricing'],r)) for r in competitors],indent=2))
