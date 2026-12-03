/* ===== 18. Pinned close button ===== */
try {
    (function(){
      var panel=document.getElementById('rightPanel'), real=document.getElementById('rightPanelClose');
      if(!panel||!real)return;
      /* put the real ✕ back on the panel itself and drop the scrolling twin (it only forwarded clicks to the real one) */
      panel.querySelectorAll('.panel-scroll-header>.notice-close').forEach(function(b){ if(b!==real) b.remove(); });
      if(real.parentNode!==panel){
        var vp=panel.querySelector('.panel-viewport');
        panel.insertBefore(real,vp||panel.firstChild);
      }
    })();
} catch (err) {
    console.warn('[psbs] section 18 failed:', err);
}
(function(){
  var q=document.getElementById('sbSearchTop');
  if(q) q.addEventListener('click',function(){ closeSidebar(); setTimeout(openSearch,160); });
})();
