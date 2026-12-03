/* Admin: pull down from the very top of any section to refresh it (same gesture as Home / Gallery / Calendar).
   Starts only when the page is at the top, nothing (editor, viewer, dialog, search, menu) is open and the drag is mostly downward.
   Refreshes the section you are on: Overview, a collection, Pending users or Administrators. */
(function(){
  'use strict';
  var TH=56, MAXP=84, st=null, pull=0, busy=false, ind=null, icon=null;
  var sy=function(){ return Math.max(0,window.pageYOffset||document.documentElement.scrollTop||0); };
  function mk(){
    if(ind) return ind;
    var s=document.createElement('style');
    s.textContent='#psbsPtr{position:fixed;left:50%;top:0;width:40px;height:40px;margin-left:-20px;border-radius:50%;display:grid;place-items:center;background:var(--card,#fff);color:var(--primary,#f39c12);box-shadow:0 6px 18px rgba(0,0,0,.18);z-index:40;pointer-events:none;opacity:0;font-size:22px;will-change:transform,opacity}'+
      '#psbsPtr.snap{transition:transform .25s cubic-bezier(.22,1,.36,1),opacity .2s ease}#psbsPtr i{display:block;line-height:1}'+
      '#psbsPtr.spin i{animation:psbsPtrSpin .7s linear infinite}@keyframes psbsPtrSpin{to{transform:rotate(360deg)}}html{overscroll-behavior-y:contain}';
    document.head.appendChild(s);
    ind=document.createElement('div'); ind.id='psbsPtr'; ind.setAttribute('aria-hidden','true');
    ind.innerHTML='<i class="ri-refresh-line"></i>'; icon=ind.firstChild; document.body.appendChild(ind); return ind;
  }
  function top0(){ var h=document.querySelector('.header'); return (h&&h.offsetHeight)||56; }
  function draw(p,snap){
    var el=mk(); el.classList.toggle('snap',!!snap);
    el.style.opacity=Math.min(1,p/TH).toFixed(2);
    el.style.transform='translate3d(0,'+(top0()-40+p).toFixed(1)+'px,0)';
    if(!busy) icon.style.transform='rotate('+Math.round(p*5)+'deg)';
  }
  function open(id,c){ var e=document.getElementById(id); return !!(e&&e.classList.contains(c)); }
  function blocked(el){
    if(el&&el.closest&&el.closest('input,textarea,select,[contenteditable="true"],.table-wrap,.dp-pop,.pk-sheet-ov,.editor,.modal-overlay,.search-overlay,#psbsDialog,#viewer,.profile-dropdown')) return true;
    return open('editor','open')||open('viewer','open')||open('psbsDialog','open')||open('searchOverlay','active')||open('themePresetsModal','active')||open('profileDropdown','active')||!!document.querySelector('.pk-sheet-ov')||document.body.classList.contains('dropdown-active');
  }
  function run(){
    try{
      switch(currentView){
        case 'overview': return Promise.all([refreshOverview(), window.PSBS_ovLoad&&window.PSBS_ovLoad()]);
        case 'collection': return loadRecords();
        case 'pending': return loadPending();
        case 'admins': return loadAdmins();
      }
    }catch(e){}
  }
  window.PSBS_adminRefresh=function(){ return run(); };
  function stop(){ document.removeEventListener('touchmove',move,{passive:false}); st=null; }
  function move(e){
    if(!st||busy) return;
    var t=e.touches&&e.touches[0]; if(!t) return;
    var dx=t.clientX-st.x, dy=t.clientY-st.y;
    if(!st.on){
      if(Math.abs(dx)>8&&Math.abs(dx)>=Math.abs(dy)){ stop(); return; }
      if(dy<-6){ stop(); return; }
      if(dy>8&&dy>Math.abs(dx)*1.2&&sy()<=0) st.on=true; else return;
    }
    if(sy()>0){ draw(0,true); stop(); return; }
    pull=Math.min(MAXP,Math.max(0,(dy-8)*0.55));
    if(e.cancelable) e.preventDefault();
    draw(pull,false);
  }
  function refresh(){
    busy=true; mk().classList.add('spin'); draw(TH,true);
    var t0=Date.now(), fin=false;
    function done(){
      if(fin) return; fin=true;
      setTimeout(function(){ ind.classList.remove('spin'); draw(0,true); pull=0; setTimeout(function(){ busy=false; },260); },Math.max(0,700-(Date.now()-t0)));
    }
    var cap=setTimeout(done,8000);
    Promise.resolve(run()).catch(function(){}).then(function(){ clearTimeout(cap); done(); });
  }
  document.addEventListener('touchstart',function(e){
    if(busy||!e.touches||e.touches.length!==1) return;
    var app=document.getElementById('app'); if(!app||app.hidden) return;
    if(sy()>0||blocked(e.target)) return;
    st={x:e.touches[0].clientX,y:e.touches[0].clientY,on:false}; pull=0;
    document.addEventListener('touchmove',move,{passive:false});
  },{passive:true});
  function end(){
    var go=st&&st.on&&pull>=TH;
    document.removeEventListener('touchmove',move,{passive:false});
    if(st&&st.on){ if(go) refresh(); else draw(0,true); }
    st=null;
  }
  document.addEventListener('touchend',end,{passive:true});
  document.addEventListener('touchcancel',end,{passive:true});
  /* ---- slight elastic stretch at the top / bottom of a section (same feel as the public pages: max ~14px, springs back) ---- */
  (function(){
    var MAXS=14, g=null, held=false, raf=0, cur=0, mx=0, mxT=0;
    var main=function(){ return document.getElementById('main-content')||document.querySelector('main'); };
    function range(){ var n=performance.now(); if(n-mxT>300){ mxT=n; var de=document.documentElement; mx=Math.max(0,(de.scrollHeight||0)-(window.innerHeight||de.clientHeight||0)); } return mx; }
    function damp(r){ return MAXS*(1-Math.exp(-Math.max(0,r)/160)); }
    function paint(){
      raf=0; var m=main(); if(!m||!held) return;
      var d=cur, h=window.innerHeight||600;
      m.style.transformOrigin='50% '+(d>0?'0%':'100%');
      m.style.transition='none'; m.style.transform='scale(1,'+(1+Math.abs(d)/h).toFixed(4)+')';
    }
    function release(){
      if(raf){ cancelAnimationFrame(raf); raf=0; }
      var m=main();
      if(held&&m){
        held=false; cur=0;
        m.style.transition='transform .4s cubic-bezier(.2,1.1,.3,1)'; m.style.transform='scale(1,1)';
        setTimeout(function(){ if(!held){ m.style.transition=''; m.style.transform=''; m.style.transformOrigin=''; } },460);   /* leave no transform behind (it would trap fixed popups) */
      }
      g=null;
    }
    document.addEventListener('touchstart',function(e){
      g=null; if(!e.touches||e.touches.length!==1||blocked(e.target)) return;
      var app=document.getElementById('app'); if(app&&app.hidden) return;
      var t=e.touches[0]; g={y:t.clientY,x:t.clientX,ay:t.clientY,edge:null,axis:''};
    },{passive:true,capture:true});
    document.addEventListener('touchmove',function(e){
      if(!g||!e.touches||!e.touches.length) return;
      var t=e.touches[0];
      if(!g.axis){ var dx=t.clientX-g.x, dy=t.clientY-g.y; if(Math.max(Math.abs(dx),Math.abs(dy))<8) return; g.axis=Math.abs(dx)>Math.abs(dy)?'x':'y'; }
      if(g.axis!=='y') return;
      var y=sy(); if(y>2&&y<range()-3&&!held&&!g.edge) return;       /* mid-page: nothing to do */
      var top=y<=0, bot=y>=range()-1, key=(top?'t':'')+(bot?'b':'');
      if(key!==g.edge){ g.edge=key; g.ay=t.clientY; }
      var n=0, r=t.clientY-g.ay;
      if(key){ if(top&&r>0) n=damp(r); else if(bot&&r<0) n=-damp(-r); }
      if(n===0&&!held) return;
      held=true; cur=n; if(!raf) raf=requestAnimationFrame(paint);
    },{passive:true,capture:true});
    document.addEventListener('touchend',release,{passive:true,capture:true});
    document.addEventListener('touchcancel',release,{passive:true,capture:true});
  })();
})();
