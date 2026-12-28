import os
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
    browser=getattr(p,os.environ.get("BROWSER_ENGINE","chromium")).launch()
    for width,height in [(1440,900),(390,844)]:
        page=browser.new_page(viewport={"width":width,"height":height})
        errors=[]
        page.on("pageerror",lambda error: errors.append(str(error)))
        page.goto("http://127.0.0.1:8767/market-intelligence/index.html")
        expect(page.locator("#ranking")).to_contain_text("/ 100",timeout=12000)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"),"horizontal overflow"
        assert not errors,errors
        page.screenshot(path=f"/tmp/intelligence-{width}.png",full_page=True)
        page.close()
    browser.close()
