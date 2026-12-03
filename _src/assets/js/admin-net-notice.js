/* Admin: the same small English connection notice as the public pages ("You are offline" / "Back online"),
   gone after a few seconds. When the internet returns the current section refreshes at once (no reload, no blink). */
(function(){
  'use strict';
  var bar=null, hideT=0, was=false, told=false;
  function css(){
    if(document.getElementById('psbsNetCss')) return;
    var s=document.createElement('style'); s.id='psbsNetCss';
    s.textContent='.psbs-net{position:fixed;left:14px;right:14px;margin:0 auto;width:max-content;top:calc(env(safe-area-inset-top,0px) + 68px);z-index:9400;max-width:calc(100% - 28px);display:flex;align-items:center;gap:10px;padding:9px 14px;border-radius:16px;font:600 .82rem/1.35 Poppins,system-ui,sans-serif;color:#4a2c0e;background:linear-gradient(180deg,#fff,#fff0d6);box-shadow:0 12px 22px -10px rgba(160,90,10,.65),0 2px 5px rgba(160,90,10,.14),inset 0 1px 0 #fff;transform:translateY(-12px);opacity:0;pointer-events:none;transition:opacity .28s ease,transform .34s cubic-bezier(.25,.8,.3,1)}'+
      '.psbs-net.show{opacity:1;transform:none}.psbs-net i{width:9px;height:9px;border-radius:50%;flex:none;background:#e8453c;box-shadow:0 0 0 4px rgba(232,69,60,.18)}'+
      '.psbs-net.on i{background:#2fa66a;box-shadow:0 0 0 4px rgba(47,166,106,.2)}body.dark .psbs-net{color:#ffe6bd;background:linear-gradient(180deg,#46341f,#33261a)}';
    document.head.appendChild(s);
  }
  function show(kind){
    css();
    if(!bar){ bar=document.createElement('div'); bar.className='psbs-net'; bar.setAttribute('role','status'); bar.setAttribute('aria-live','polite'); document.body.appendChild(bar); }
    clearTimeout(hideT);
    bar.className='psbs-net show'+(kind==='back'?' on':'');
    bar.innerHTML='<i></i><span>'+(kind==='back'?'Back online · updating…':'You are offline · changes need internet')+'</span>';
    hideT=setTimeout(function(){ bar.classList.remove('show'); },3500);
  }
  function off(){ was=true; if(!told){ told=true; show('offline'); } }
  function on(){
    told=false; if(!was) return; was=false; show('back');
    try{ if(window.PSBS_adminRefresh) window.PSBS_adminRefresh(); }catch(e){}
  }
  window.addEventListener('offline',off); window.addEventListener('online',on);
  if(navigator.onLine===false) off();
})();
