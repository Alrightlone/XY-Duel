'use strict';
const Offline=(()=>{
  const $=id=>document.getElementById(id);
  const web=/^https?:$/.test(location.protocol);
  const home=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
  const installLink=new URLSearchParams(location.search).get('install')==='ios';
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const guide=!home&&(apple||installLink);
  const worker=new URL('sw.js',location.href);
  const filmURL=new URL('assets/readln.mp4',location.href).href;
  const filmCache='xy-duel:film:'+new URL('./',location.href).pathname;
  const seen='xy-duel/installed/v1';
  const share='<svg class="share" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 9H4v13h16V9h-3M12 15V2M7 7l5-5 5 5"/></svg>';
  const download='<svg class="ico" aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M8 1h4v7h4v2h-2v2h-2v2H8v-2H6v-2H4V8h4zM2 13h3v3h10v-3h3v6H2z"/></svg>';
  let dialog,phase='checking',percent=0,megabytes='',film='none',timeout;
  const labels={checking:'准备中',ready:'可离线玩',failed:'需要重试',unavailable:'暂不可用'};
  const stateText=()=>phase==='checking'&&percent?'已保存 '+percent+'%':labels[phase];
  function paint(){
    const button=$('offlineBtn');
    button.dataset.state=guide?'install':phase;
    const text=guide?'安装':phase==='checking'&&percent?percent+'%':labels[phase];
    button.innerHTML=(phase==='ready'&&!guide?icon('check'):download)+'<span>'+text+'</span>';
    if($('offlineSetting'))$('offlineSetting').textContent=guide?'安装说明':stateText();
    if(!$('cacheInfo'))return;
    $('cacheInfo').dataset.state=phase;
    $('offlineState').textContent=stateText();
    $('offlineSize').textContent=megabytes;
    $('offlineBar').style.width=percent+'%';
    $('offlineNote').textContent={
      checking:'首次保存请保持联网，完成后就可以断网打开游戏。',
      ready:'对战、练习、剧情、图鉴和商店都已保存。进度留在这台设备上。',
      failed:'游戏还没存完整。请检查网络和可用空间，再点重试。',
      unavailable:'当前浏览器无法保存离线游戏，请用 Safari 打开正式游戏网址。'
    }[phase];
    $('offlineRetry').hidden=phase!=='failed';
    $('filmSave').hidden=phase!=='ready';
    $('filmSave').disabled=film==='saving'||film==='saved';
    $('filmSave').textContent={none:'离线保存宣传片 · 18 MB',saving:'正在保存宣传片…',saved:'宣传片已保存',failed:'宣传片保存失败，点击重试'}[film];
  }
  function panel(){
    const intro=`<div class="install-title"><i></i><div><b>字符对决</b><small>16 位英雄　5 座擂台　双人同屏</small></div></div>`;
    const steps=`<ol class="install-steps">
      <li>用 <strong>Safari</strong> 打开此页，点工具栏的 <strong>共享 ${share}</strong>。也可以从页面菜单里找到它。</li>
      <li>选 <strong>添加到主屏幕</strong>。如果有「作为网页 App 打开」，保持开启，再点「添加」。</li>
      <li>回到主屏幕，<strong>联网打开「字符对决」</strong>。等出现 <em>可离线玩</em>，以后从图标启动即可。</li>
    </ol><p class="offline-note">主屏幕版有独立存档。建议以后都从图标进入，接着上次的进度玩。</p>`;
    const info=`<div id="cacheInfo">
      <div class="install-meter"><b id="offlineState" role="status"></b><span id="offlineSize"></span></div>
      <div class="install-track"><i id="offlineBar"></i></div>
      <p id="offlineNote" class="offline-note"></p>
      <button class="button wide" id="offlineRetry" data-act="offlineRetry" hidden>重试下载游戏</button>
      <button class="button wide" id="filmSave" data-act="filmSave" hidden></button>
    </div>`;
    dialog('offline',guide?'安装到主屏幕':'离线游戏',intro+(guide?steps:info)+
      '<button class="pixel-btn primary wide" data-act="close">'+(guide?'回到游戏':'进入游戏')+'</button>');
    paint();
  }
  function status(next){
    phase=next;
    clearTimeout(timeout);
    if(next==='ready'){
      percent=100;
      if(home){
        try{localStorage.setItem(seen,'1');}catch{}
        navigator.storage?.persist?.().catch(()=>{});
      }
    }
    if(next==='checking')timeout=setTimeout(()=>status('failed'),90000);
    paint();
  }
  function verify(){
    const controller=navigator.serviceWorker?.controller;
    if(controller?.scriptURL!==worker.href)return false;
    controller.postMessage({type:'xy-verify'});
    return true;
  }
  async function prepare(){
    if(!('serviceWorker' in navigator)||!isSecureContext||!('caches' in window)){
      status('unavailable');return;
    }
    percent=0;status('checking');
    try{
      // On an offline cold launch, an existing controller can verify the files
      // immediately, without waiting for a network update request.
      const controlled=verify();
      if(controlled&&!navigator.onLine)return;
      const reg=await navigator.serviceWorker.register(worker.href,{scope:'./',updateViaCache:'none'});
      if(controlled)return;
      const installing=reg.installing;
      if(installing)installing.addEventListener('statechange',()=>{
        if(installing.state==='redundant'&&!reg.active)status('failed');
      });
      if(!reg.active&&!reg.installing&&!reg.waiting){status('failed');return;}
      const active=await navigator.serviceWorker.ready;
      if(active.active?.scriptURL===worker.href)active.active.postMessage({type:'xy-verify'});
    }catch{if(!verify())status('failed');}
  }
  async function savedFilm(){
    if(!web||!('caches' in window))return;
    return caches.match(filmURL,{cacheName:filmCache});
  }
  async function saveFilm(){
    if(film==='saved'||film==='saving')return;
    film='saving';paint();
    try{
      const response=await fetch(filmURL);
      if(response.status!==200||!response.headers.get('Content-Type')?.startsWith('video/'))throw Error('Missing movie');
      const store=await caches.open(filmCache);
      await store.put(filmURL,response);
      film='saved';
    }catch{film='failed';}
    paint();
  }
  async function filmSource(){
    // Safari seeks using byte ranges. A local blob supports seeking without
    // turning every range request into another fetch of the whole trailer.
    try{
      const response=await savedFilm();
      if(response)return URL.createObjectURL(await response.blob());
    }catch{}
    film='none';paint();
  }
  function init(open){
    if(!web)return;
    dialog=open;
    $('offlineBtn').hidden=!guide&&!home;
    if(home)$('full').hidden=true;
    let first=home;
    try{if(localStorage.getItem(seen))first=false;}catch{}
    if((installLink&&!home)||first)panel();
    if('serviceWorker' in navigator){
      navigator.serviceWorker.addEventListener('controllerchange',verify);
      navigator.serviceWorker.addEventListener('message',event=>{
        if(event.source?.scriptURL!==worker.href)return;
        const data=event.data;
        if(data.type==='xy-progress'&&phase==='checking'){
          percent=Math.min(99,Math.floor(data.bytes*100/data.total));status('checking');
        }
        if(data.type==='xy-verified'){
          if(data.ok)megabytes=(data.total/1e6).toFixed(1)+' MB';
          status(data.ok?'ready':'failed');
        }
      });
      window.addEventListener('online',()=>{if(phase==='failed')prepare();});
      window.addEventListener('pageshow',e=>{if(e.persisted)verify();});
    }
    savedFilm().then(r=>{if(r){film='saved';paint();}}).catch(()=>{});
    prepare();
  }
  function setting(){
    if(!web)return '';
    return `<button class="option" data-act="offline">${guide?'安装到主屏幕':'离线游戏'}<span id="offlineSetting">${guide?'安装说明':stateText()}</span></button>`;
  }
  return {init,panel,setting,prepare,saveFilm,filmSource,hasFilm:()=>film==='saved'};
})();
