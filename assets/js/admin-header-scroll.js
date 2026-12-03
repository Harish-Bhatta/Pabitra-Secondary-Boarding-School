/* Admin header: exactly the same rule as the public pages (see hScroll in index.html).
   The header moves by exactly the distance the page moves:
     - scrolling down -> slides up by that distance until fully hidden
     - scrolling up   -> slides down by that distance, from anywhere on the page, until fully shown
     - never more hidden than the page has scrolled (exactly shown at the very top, no snap)
     - stays exactly where the finger / momentum stops; no timers, no animation while scrolling
   One update per animation frame; iOS rubber-band at the ends is ignored (the position is limited to the real scroll range). */
(function(){
  'use strict';
  var header=document.querySelector('.header'); if(!header) return;
  var root=document.documentElement, hy=0, last=0, raf=0, hh=0, mx=0, mxT=0, anim=null;
  var sy=function(){ return Math.max(0,window.pageYOffset||root.scrollTop||0); };
  function range(){
    var n=performance.now();
    if(n-mxT>300){ mxT=n; mx=Math.max(0,(root.scrollHeight||0)-(window.innerHeight||root.clientHeight||0)); }
    return mx;
  }
  function apply(a){
    if(a!==anim){ anim=a; header.style.transition=a?'transform .22s cubic-bezier(.2,.8,.2,1)':'none'; }
    header.style.setProperty('--hy',hy.toFixed(1)+'px');
  }
  function show(){ if(hy!==0){ hy=0; apply(true); } }
  function tick(){
    raf=0;
    var y=Math.min(sy(),range());
    var dy=y-last; last=y;
    if(document.body.classList.contains('dropdown-active')){ show(); return; }   /* the profile menu hangs from the header: keep it in place */
    if(!hh) hh=(header.offsetHeight||56)+8;
    var n=Math.max(-hh,Math.min(0,hy-dy));
    n=Math.max(n,-y);
    if(n===hy) return;
    hy=n; apply(false);
  }
  window.addEventListener('scroll',function(){ if(!raf) raf=requestAnimationFrame(tick); },{passive:true});
  window.addEventListener('resize',function(){ hh=0; mxT=0; });
  /* a section change jumps to the top: the header is shown again at once */
  window.PSBS_showHeader=function(){ last=sy(); show(); };
  last=sy();
})();
