'use strict';
// Optional browser regression checks. No build step or changes to the game runtime.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const {webkit,chromium}=require('playwright-core');
const url=process.argv[2]||pathToFileURL(resolve(__dirname,'../dist/index.html')).href;

async function exercise(browser,width,height,mode){
  const viewport={width,height};
  const page=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
  const tap=selector=>page.locator(selector).tap();
  await tap('#audio');
  await tap('[data-act=menu][data-val=mode]');
  await tap('[data-act=mode][data-val="3"]');
  const selected=()=>Array.from(document.querySelectorAll('.face[aria-pressed=true]'),el=>el.dataset.val);
  const before=await page.evaluate(selected);
  await page.evaluate(()=>document.querySelectorAll('.shuffle').forEach(el=>el.click()));
  await page.waitForSelector('.rolling .passing');
  assert.deepEqual(await page.evaluate(selected),before);
  assert.equal(await page.locator('.reel').count(),2);
  await page.waitForSelector('.rolling',{state:'detached'});
  const after=await page.evaluate(selected);
  assert.notEqual(after[0],after[1]);
  for(const i of [0,1]){
    assert.notEqual(after[i],before[i]);
    assert.equal(await page.locator('#banner'+i).getAttribute('data-hero'),after[i]);
  }
  await tap('[data-act=menu][data-val=mode]');
  await tap('[data-act=mode][data-val="'+mode+'"]');
  await tap('#pool0 [data-val=X]');await tap('#pool1 [data-val=Y]');
  await tap('[data-act=start]');
  await page.waitForTimeout(2700);
  // Tap the original centers, never allowing a growing icon to move the test
  // pointer along with it. Also measure the visible image inside each hit area.
  const geometry=()=>[...document.querySelectorAll('.ability')].filter(el=>el.offsetWidth)
    .map(el=>[el,el.querySelector('.tile'),el.querySelector('.art')].map(node=>{
      const {x,y,width,height}=node.getBoundingClientRect();
      return [x,y,width,height];
    }));
  const initial=await page.evaluate(geometry);
  assert.equal(initial.length,mode===1?8:4);
  const expected=[];
  await page.evaluate(()=>{
    window.hits=[];
    document.addEventListener('pointerdown',event=>hits.push(event.target.closest('.ability')?.dataset.val));
  });
  for(let n=0;n<80;n++){
    const i=n<15?0:n<30?3:n%initial.length;
    const [x,y,w,h]=initial[i][0];
    expected.push(String(Math.floor(i/4))+i%4);
    await page.touchscreen.tap(x+w/2,y+h/2);
    await page.waitForTimeout(35);
    assert.deepEqual(await page.evaluate(geometry),initial,'skill dimensions changed at tap '+(n+1));
  }
  assert.deepEqual(await page.evaluate(()=>hits),expected);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(browser.browserType().name(),width,height,mode===1?'duo':'solo','OK');
}

(async()=>{
  for(const engine of [webkit,chromium]){
    const browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM_PATH}:{});
    try{
      await exercise(browser,390,844,2);
      await exercise(browser,844,390,1);
    }finally{await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
