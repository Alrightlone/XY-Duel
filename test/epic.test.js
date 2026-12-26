'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const {join}=require('node:path');
const XY=require('../dist/data.js');
const read=file=>readFileSync(join(__dirname,'../dist',file),'utf8');
const epic=runInNewContext(read('epic.js')+'\nEpic;');
const fights=epic.chapters.flatMap(c=>c.fights);

test('Each hero has a spoken part and every scene is playable with its assigned cast',()=>{
  assert.equal(epic.chapters.length,6);
  assert.equal(epic.exchanges.length,fights.length);
  const speakers=new Set();
  const checkScript=script=>{
    assert.ok(script.length);
    for(const [speaker,line] of script){
      assert.ok(line.trim());
      if(!speaker)continue;
      assert.ok(XY.byId[speaker],speaker);
      speakers.add(speaker);
    }
  };
  for(const chapter of epic.chapters){
    assert.ok(XY.stages[chapter.stage]);
    assert.equal(chapter.fights.length,3);
  }
  for(const [i,f] of fights.entries()){
    assert.ok(XY.byId[f.hero]&&XY.byId[f.id]);
    assert.notEqual(f.hero,f.id);
    assert.ok(f.hp>0&&f.damage>0&&f.tip.length);
    assert.equal(epic.exchanges[i].length,2);
    assert.ok(epic.exchanges[i].every(text=>text.trim()));
    checkScript(f.before);checkScript(f.after);
  }
  for(const h of XY.roster){
    assert.ok(epic.entrances[h.id]?.trim());
    assert.ok(speakers.has(h.id),'no lines for '+h.id);
  }
  assert.equal(new Set(epic.choices.map(c=>c.at)).size,3);
  for(const c of epic.choices){
    assert.ok(fights[c.at]);assert.equal(c.options.length,2);
    for(const option of c.options)checkScript(option.reply);
  }
  assert.equal(epic.endings.length,2);
  for(const ending of epic.endings)checkScript(ending.lines);
});

test('Installed copies contain the epic, every atlas and every arena',()=>{
  const {files}=runInNewContext(read('offline-files.js')+'\nself.XY_OFFLINE;', {self:{}});
  for(const file of ['epic.js','story.js','story.css','upgrade.css','humans.js','extra.js'])
    assert.ok(Object.keys(files).some(key=>key.split('?')[0]===file),file);
  for(const [,asset] of read('upgrade.css').matchAll(/url\("([^"]+)"\)/g))assert.ok(files[asset],asset);
  for(const [url,bytes] of Object.entries(files)){
    const file=url.split('?')[0];
    assert.equal(readFileSync(join(__dirname,'../dist',file)).length,bytes,'run node pack.mjs for '+file);
  }
});
