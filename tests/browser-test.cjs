const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const path=require('node:path');
(async()=>{
 const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{cwd:path.join(__dirname,'..'),stdio:'ignore'});
 await new Promise(r=>setTimeout(r,550));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 let n=0; const pass=msg=>console.log('PASS '+(++n)+': '+msg);
 try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/',{waitUntil:'networkidle'});
 assert.equal(await page.title(),'ATELIER NO. 7 — The Everyday Trench');pass('loads');
 assert.equal(await page.locator('#add-to-cart').isDisabled(),true);pass('no size disables add');
 assert.equal(await page.locator('[data-size="L"] small').textContent(),'Sold out');pass('initial size stock');
 await page.locator('[data-size="M"]').click();
 assert.equal(await page.locator('#add-to-cart').isEnabled(),true);pass('available size enables add');
 await page.locator('input[value="charcoal"]').check();
 assert.match(await page.locator('#product-image').getAttribute('src'),/charcoal/);
 assert.equal(await page.locator('[data-size="M"] small').textContent(),'Sold out');
 assert.equal(await page.locator('#add-to-cart').isDisabled(),true);pass('colour updates image, inventory, selected SKU and button');
 await page.locator('[data-size="L"]').click();
 await page.locator('#add-to-cart').click();
 assert.equal(await page.locator('#cart-count').textContent(),'1');pass('cart counter');
 await page.locator('[data-colour="olive"]').click();
 assert.match(await page.locator('#product-image').getAttribute('src'),/olive/);
 assert.equal(await page.locator('[data-size="XS"] small').textContent(),'In stock');pass('thumbnail synchronises selection');
 await page.locator('[data-size="XS"]').click();
 await page.locator('#add-to-cart').click();
 assert.equal(await page.locator('#cart-count').textContent(),'2');
 assert.equal(await page.locator('#add-to-cart').isDisabled(),true);
 assert.equal(await page.locator('[data-size="XS"] small').textContent(),'Sold out');pass('last item consumes inventory and prevents overselling');
 await page.locator('#bag-button').click();
 assert.equal(await page.locator('#bag-dialog').isVisible(),true);
 assert.equal(await page.locator('.bag-line').count(),2);
 assert.match(await page.locator('#bag-total').textContent(),/14,980/);pass('bag line items and subtotal');
 await page.getByRole('button',{name:'Remove one Olive size XS'}).click();
 assert.equal(await page.locator('#cart-count').textContent(),'1');
 assert.equal(await page.locator('[data-size="XS"] small').textContent(),'In stock');pass('removal restores stock');
 await page.keyboard.press('Escape');assert.equal(await page.locator('#bag-dialog').isVisible(),false);pass('dialog Escape');
 await page.reload();await page.waitForLoadState('networkidle');
 for (const [w,h] of [[1440,1000],[1024,900],[768,1024],[390,844],[320,700]]) {
   await page.setViewportSize({width:w,height:h});await page.waitForTimeout(150);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   assert.equal(await page.locator('#product-image').evaluate(i=>i.complete&&i.naturalWidth>0),true);
   pass(w+'px responsive / no page overflow');
   if(process.env.SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,w+'.png'),fullPage:true});
 }
 await page.setViewportSize({width:390,height:844});
 await page.locator('#recommendation-track').scrollIntoViewIfNeeded();
 await page.locator('#next').click();await page.waitForTimeout(500);
 assert.ok(await page.locator('#recommendation-track').evaluate(el=>el.scrollLeft>0));pass('mobile carousel next');
 await page.locator('#previous').click();await page.waitForTimeout(500);
 assert.ok(await page.locator('#recommendation-track').evaluate(el=>el.scrollLeft<=2));pass('mobile carousel previous');
 assert.deepEqual(errors,[]);pass('no JavaScript runtime errors');
 }finally{await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exit(1)});
