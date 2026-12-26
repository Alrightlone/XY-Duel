'use strict';
// Run against the served build. Use a fresh profile and actually exit the
// browser so the second launch cannot reuse the original page's memory.
const assert=require('node:assert/strict');
const {mkdtemp,rm}=require('node:fs/promises');
const {tmpdir}=require('node:os');
const {join}=require('node:path');
const {webkit,chromium,devices}=require('playwright-core');
const root=new URL(process.argv[2]||'http://127.0.0.1:8080/');
const launchURL=new URL('./',root);

async function check(engine){
  const profile=await mkdtemp(join(tmpdir(),'xy-duel-'));
  let browser,page;
  const errors=[];
  async function open(offline){
    browser=await engine.launchPersistentContext(profile,{
      ...devices['iPhone 13'],deviceScaleFactor:1,offline,
      executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined
    });
    await browser.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}));
    page=browser.pages()[0]||await browser.newPage();
    page.setDefaultTimeout(60000);
    page.on('pageerror',e=>errors.push(e.message));
    const response=await page.goto(launchURL.href);
    if(offline)assert.ok(response.fromServiceWorker(),'expected the installed shell');
    await page.waitForSelector('#offlineBtn[data-state="ready"]',{state:'attached'});
  }
  const tap=selector=>page.locator(selector).first().tap();
  try{
    await open(false);
    assert.ok(await page.locator('#cacheInfo').isVisible());
    await tap('#filmSave');
    await page.waitForFunction(()=>document.querySelector('#filmSave').textContent.includes('已保存'));
    await tap('#dialog [data-act=close]');
    await tap('#audio');
    await tap('#pool0 [data-val=M]');await tap('#pool1 [data-val=Z]');
    await tap('[data-act=cycle][data-val="-1"]');
    await browser.close();
    await open(true);
    assert.equal(await page.locator('#banner0').getAttribute('data-hero'),'M');
    assert.equal(await page.locator('#banner1').getAttribute('data-hero'),'Z');
    const count=await page.evaluate(async()=>{
      const name=(await caches.keys()).find(k=>k.startsWith('xy-duel:game:'));
      const files=await (await caches.open(name)).keys();
      for(const req of files){
        const res=await fetch(req.url);
        if(!res.ok||!(await res.blob()).size)throw Error(req.url);
      }
      return files.length;
    });
    assert.ok(count>0);
    await tap('nav [data-val=story]');
    assert.ok(await page.locator('.city-art.folio1').isVisible());
    const next=async()=>tap('[data-city=next]');
    for(let j=0;j<12&&await page.locator('.city-comic').count();j++)await next();
    await page.waitForSelector('.walk-field');
    await tap('[data-city=approach][data-n="0"]');
    await page.waitForSelector('.city-journey .city-reader:not([hidden])');
    assert.match(await page.locator('.city-reader').innerText(),/门框/);
    await tap('[data-city=return]');
    await tap('[data-story=switch]');await tap('[data-story=open][data-n="1"]');
    await tap('[data-sea=battle]');
    await tap('[data-act=pause]');await tap('[data-act=leave]');
    await tap('nav [data-val=arena]');
    await tap('[data-act=film]');
    await page.waitForFunction(()=>document.querySelector('video')?.readyState>=1);
    await page.evaluate(()=>{document.querySelector('video').currentTime=28;});
    await page.waitForFunction(()=>document.querySelector('video').currentTime>=28&&!document.querySelector('video').seeking);
    await tap('#dialog .x');
    await tap('[data-act=menu][data-val=mode]');await tap('[data-act=mode][data-val="2"]');
    await tap('[data-act=start]');
    await page.waitForTimeout(3200);await tap('#skills0 button:nth-child(2)');
    await page.waitForSelector('#cd01:not([hidden])');
    assert.deepEqual(errors,[]);
    console.log(engine.name(),count,'offline files, saved lineup, story, trailer and battle OK');
  }finally{
    await browser?.close();
    await rm(profile,{recursive:true,force:true});
  }
}
(async()=>{await check(webkit);await check(chromium);})().catch(e=>{console.error(e);process.exitCode=1;});
