"""Check workbook cached summary against the model's independently executed Node JS outputs.
This is not independent professional validation or an Excel recalc."""
import json, subprocess, math, openpyxl
from pathlib import Path
root=Path(__file__).parent
js="""const m=require('./model.js');const f=m.runPortfolio('Base');const x=m.metrics(f.rows);console.log(JSON.stringify([x.arr,x.revenue,f.rows.reduce((a,r)=>a+r.payroll+r.marketing,0),f.rows.reduce((a,r)=>a+r.wins,0),x.cac,x.minCash,x.cash]))"""
expected=json.loads(subprocess.check_output(['node','-e',js],cwd=root))
w=openpyxl.load_workbook(root/'reports/integrated-forecast.xlsx',data_only=True)
actual=[w['Summary'].cell(12,c).value for c in range(3,10)]
names=['M36 ARR','36m revenue','acquisition cost','gross wins','CAC','minimum cash','ending cash']
for name,x,y in zip(names,expected,actual):
    assert math.isclose(x,y,rel_tol=1e-9,abs_tol=.01),(name,x,y)
    print(f'PASS {name}: model {x:,.2f} = workbook {y:,.2f}')
