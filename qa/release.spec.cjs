const {test,expect}=require('@playwright/test');
const {AxeBuilder}=require('@axe-core/playwright');
const fs=require('node:fs/promises');
const E=require('../decision-engine.js');
async function open(page){await page.goto('/');await expect(page.locator('#status')).toHaveText('Passes constraints');await expect(page.locator('#metrics .metric')).toHaveCount(9)}
for(const width of [320,390,768,1024,1440]){
 test('responsive and keyboard navigation at '+width,async({page})=>{
  await page.setViewportSize({width,height:900});await open(page);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
  await page.keyboard.press('Tab');await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Enter');await expect(page).toHaveURL(/#challenge$/);
  await page.getByRole('radio',{name:/Dubai/}).check();
  await page.getByRole('button',{name:'Make the call'}).click();
  await expect(page.locator('#challenge-content h2')).toHaveText('You made the call.');
  await page.locator('#hero-shock').selectOption('slow');
  await page.locator('#challenge-stress').click();
  await expect(page.locator('#stage-label')).toHaveText('03 / Defend');
  await expect(page.locator('#hero-shock')).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
 });
}
test('optimization, stress, invalid constraints and exports',async({page})=>{
 await open(page);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.locator('#optimize').click();await expect(page.locator('#optimization h4')).toHaveText(/\/ 468 candidate plans pass/);
 for(const [id,check] of [['json',data=>{const r=JSON.parse(data);expect(r.rows.length).toBe(36);expect(r.metrics.arr).toBeCloseTo(E.optimize(E.defaults).best.metrics.arr,5)}],['csv',data=>expect(data.trim().split('\n').length).toBe(37)],['memo',data=>expect(data).toContain('Illustrative projections')]]){
  const [d]=await Promise.all([page.waitForEvent('download'),page.locator('#'+id).click()]);check(await fs.readFile(await d.path(),'utf8'));
 }
 await page.locator('[data-shock="fx"]').click();await expect(page.locator('#shock')).toHaveValue('fx');
 await page.locator('#reset').click();await page.locator('#cash').fill('10000');await page.locator('#reserve').fill('110000');await page.locator('#optimize').click();await expect(page.locator('#form-error')).not.toBeEmpty();
 await page.locator('#reserve').fill('10000');await page.locator('#maxMarkets').fill('1');await page.locator('#maxReps').fill('1');await page.locator('#optimize').click();await expect(page.locator('#optimization')).toContainText('No feasible plan');
 expect(errors).toEqual([]);
});
test('research and downloadable editable workbook',async({page,request})=>{
 await open(page);await page.locator('.evidence summary').click();await expect(page.locator('.source-list .source')).toHaveCount(41);
 await page.getByRole('link',{name:'Fresh source verification and benchmark caveats'}).click();
 await expect(page.getByRole('heading',{name:'Evidence, not promises.'})).toBeVisible();
 await expect(page.getByText('0 verified independent responses.')).toBeVisible();
 const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'V7 Excel workbook'}).click()]);
 const book=await fs.readFile(await d.path());expect(book.subarray(0,2).toString()).toBe('PK');expect(book.length).toBeGreaterThan(50000);
 const r=await request.get('/reports/v7-reconciliation.json');expect(r.ok()).toBeTruthy();expect((await r.json()).comparisons).toBe(19665);
});
test('automated WCAG A/AA scan of initial and active states',async({page})=>{
 await open(page);
 const scan=async()=>{const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(result.violations.map(x=>({id:x.id,impact:x.impact,nodes:x.nodes.map(n=>n.target)}))).toEqual([])};
 await scan();await page.locator('#challenge-go').click();await page.locator('#optimize').click();await expect(page.locator('#optimization h4')).toBeVisible();await scan();
 await page.goto('/reports/v7-validation.html');await scan();
});
test('input validation and no untrusted HTML injection',async({page})=>{
 await open(page);
 const result=await page.evaluate(()=>{try{MECC7.settings({scenario:'<img src=x onerror=alert(1)>'});return false}catch(e){return true}});expect(result).toBeTruthy();
 await page.route('**/data/evidence.json',route=>route.fulfill({json:[{id:'X',publisher:'<img src=x onerror=alert(1)>',title:'Test',url:'javascript:alert(1)',observation:'test',limit:'test'}]}));
 await page.reload();await page.locator('.evidence summary').click();await expect(page.locator('.source')).toContainText('<img src=x');await expect(page.locator('.source img')).toHaveCount(0);await expect(page.locator('.source a')).toHaveCount(0);
});
if(process.env.QA_BASE_URL)test('production defense headers',async({request})=>{
 for(const path of ['/','/index.html','/reports/v7-validation.html']){const r=await request.get(path);expect(r.ok()).toBeTruthy();const h=r.headers();expect(h['content-security-policy']).toContain("frame-ancestors 'none'");expect(h['x-content-type-options']).toBe('nosniff');expect(h['x-frame-options']).toBe('DENY');expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');expect(h['permissions-policy']).toContain('camera=()')}
});
