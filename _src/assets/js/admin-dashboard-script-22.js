/* ===== Notices panel — same markup, styling and behaviour as the public index page ===== */
(function(){
  'use strict';
  var $=function(id){return document.getElementById(id);};
  var panel=$('rightPanel'), overlay=$('rpOverlay'), slider=$('panelSlider');
  if(!panel||!slider||!overlay) return;
  var viewport=panel.querySelector('.panel-viewport');
  var noticeBox=$('noticeContainer');
  var iconEl=$('rightPanelIcon'), titleEl=$('rightPanelTitle'), subEl=$('rightPanelSubtitle');
  var noticeBtn=$('noticeHeadBtn'), headBadge=$('noticeBadge'), tabNoticeBadge=$('noticeTabBadge');
  var CFG=(typeof ADMIN_CONFIG!=='undefined')?ADMIN_CONFIG:{};
  var READ_KEY=CFG.NOTICE_READ_IDS_KEY||'psbs_notice_read_ids';
  var S={notices:[],loaded:false,loading:false,sigN:''};
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};

  /* ---------- helpers (same logic as the public index page) ---------- */
  function esc(v){ return Helpers.sanitize(v); }
  function toast(m,t){ try{ Toast.show(m,t||'info'); }catch(e){} }
  function isDateOnly(v){ var s=String(v==null?'':v).trim(); return /^\d{4}-\d{2}-\d{2}$/.test(s)||/^\d{4}-\d{2}-\d{2}[T ]00:00(:00(\.0+)?)?$/.test(s); }
  function parseTs(v){
    if(v==null||v==='') return NaN;
    if(v instanceof Date) return v.getTime();
    var s=String(v).trim();
    if(isDateOnly(s)){ var p=s.slice(0,10).split('-'); return new Date(+p[0],+p[1]-1,+p[2]).getTime(); }
    if(/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(s)&&!/(Z|[+-]\d{2}(:?\d{2})?)$/.test(s)) s=s.replace(' ','T')+'Z';
    return new Date(s).getTime();
  }
  function fmtDate(v){
    try{ var d=new Date(parseTs(v)); if(isNaN(d.getTime())) return v||''; return d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}); }catch(e){ return v||''; }
  }
  function timeAgo(v){
    var then=parseTs(v); if(isNaN(then)) return '';
    if(isDateOnly(v)){
      var t0=new Date(); t0.setHours(0,0,0,0);
      var days=Math.round((t0.getTime()-then)/86400000);
      if(days<=0) return 'Today'; if(days===1) return 'Yesterday'; if(days<7) return days+'d ago';
      return new Date(then).toLocaleDateString();
    }
    var diff=Math.floor((Date.now()-then)/1000);
    if(diff<60) return 'just now'; if(diff<3600) return Math.floor(diff/60)+'m ago';
    if(diff<86400) return Math.floor(diff/3600)+'h ago'; if(diff<604800) return Math.floor(diff/86400)+'d ago';
    return new Date(then).toLocaleDateString();
  }
  function fmtBytes(b){
    var n=Number(b); if(!n||n<=0||isNaN(n)) return '';
    var u=['B','KB','MB','GB'],i=0,v=n; while(v>=1024&&i<u.length-1){ v/=1024; i++; }
    return (v>=10?Math.round(v):v.toFixed(1))+' '+u[i];
  }
  function tok(){ try{ return localStorage.getItem(tokenKey)||sessionStorage.getItem(tokenKey); }catch(e){ return null; } }
  function rows(d){ return Array.isArray(d)?d:(d&&(d.records||d.data))||[]; }

  /* ---------- notices ---------- */
  var LABELS={urgent:'🔴 URGENT',event:'🎉 EVENT',announcement:'📢 ANNOUNCEMENT',achievement:'🏆 ACHIEVEMENT',exam:'📝 EXAM',holiday:'🎊 HOLIDAY'};
  function readIds(){ try{ var d=localStorage.getItem(READ_KEY); return d?JSON.parse(d):[]; }catch(e){ return []; } }
  function saveReadIds(ids){ try{ localStorage.setItem(READ_KEY,JSON.stringify(ids.slice(-500))); }catch(e){} }
  function unreadCount(){ var r=readIds(); return S.notices.filter(function(n){ return r.indexOf(String(n.id))<0; }).length; }
  function updateBadge(){
    var c=unreadCount(), txt=c>99?'99+':String(c);
    if(headBadge){
      if(c>0){ headBadge.textContent=txt; headBadge.classList.remove('hidden-badge'); headBadge.classList.add('pop'); setTimeout(function(){ headBadge.classList.remove('pop'); },400); }
      else headBadge.classList.add('hidden-badge');
    }
    if(tabNoticeBadge){ if(c>0){ tabNoticeBadge.textContent=txt; tabNoticeBadge.classList.remove('hidden-badge'); } else tabNoticeBadge.classList.add('hidden-badge'); }
  }
  function markAllAsRead(){
    saveReadIds(S.notices.map(function(n){ return String(n.id); }));
    updateBadge();
    noticeBox.querySelectorAll('.update-card.notice-unread').forEach(function(el){ el.classList.remove('notice-unread'); });
  }
  function markNoticeAsRead(id){
    id=String(id); var r=readIds();
    if(r.indexOf(id)<0){ r.push(id); saveReadIds(r); updateBadge(); }
    var card=noticeBox.querySelector('.update-card[data-notice-id="'+id.replace(/"/g,'')+'"]'); if(card) card.classList.remove('notice-unread');
  }
  function renderNotices(){
    var list=S.notices;
    if(!list.length){ noticeBox.innerHTML='<div class="doc-empty"><span class="doc-empty-icon">📭</span><h4>No notices available</h4><p>Please check back later.</p></div>'; return; }
    var seen=readIds(), html='';
    for(var i=0;i<list.length;i++){
      var n=list[i], id=String(n.id), raw=String(n.label||'').toLowerCase().trim(), lab=LABELS[raw]?raw:'announcement';
      html+='<div class="update-card '+(seen.indexOf(id)<0?'notice-unread':'')+'" data-notice-id="'+esc(id)+'" style="animation-delay:'+Math.min(i*50,350)+'ms">'
        +'<span class="update-label '+lab+'">'+LABELS[lab]+'</span>'
        +'<h3>'+esc(n.title)+'</h3><p>'+esc(n.description)+'</p>'
        +'<div class="update-date">📅 '+fmtDate(n.date)+' • '+timeAgo(n.created_at||n.date)+'</div></div>';
    }
    noticeBox.innerHTML=html;
  }
  noticeBox.addEventListener('click',function(e){
    var c=e.target.closest('.update-card'); if(!c) return;
    var id=c.getAttribute('data-notice-id'); if(id) markNoticeAsRead(id);
  });

  /* ---------- data: loaded once, re-rendered only when something changed ---------- */
  function sig(list){ return list.map(function(r){ return [r.id,r.updated_at,r.created_at,r.title,r.label,r.date,r.description].join('~'); }).join('|'); }
  function ts(v){ var t=parseTs(v); return isNaN(t)?0:t; }
  async function load(){
    if(S.loading) return; var t=tok(); if(!t) return; S.loading=true;
    try{
      var res=await Promise.allSettled([
        rpc(ADMIN_CONFIG.rpc.list,{p_session_token:t,p_table:'notices',p_limit:200})
      ]);
      if(res[0].status==='fulfilled'){
        var n=rows(res[0].value).filter(function(x){ return x&&x.title; }).sort(function(a,b){ return (ts(b.date)-ts(a.date))||(ts(b.created_at)-ts(a.created_at)); });
        var sn=sig(n); S.notices=n;
        if(sn!==S.sigN||!S.loaded){ S.sigN=sn; renderNotices(); }
      }else if(!S.loaded) noticeBox.innerHTML='<div class="doc-empty"><span class="doc-empty-icon">📭</span><h4>Could not load notices</h4><p>Please check your connection and try again.</p></div>';
      S.loaded=true;
    }catch(e){ console.warn('Panel load error:',e); }
    S.loading=false; updateBadge();
    if(RP._isOpen&&RP.current==='notice') markAllAsRead();
  }
  var rtOn=false, rtTimer=0;
  function reloadSoon(){ clearTimeout(rtTimer); rtTimer=setTimeout(load,400); }
  window.__psbsReloadPanel=function(){ reloadSoon(); setTimeout(load,2000); }; /* called after admin saves/deletes */
  function startRealtime(){
    if(rtOn||typeof db==='undefined'||!db||!db.channel) return; rtOn=true;
    try{ db.channel('admin_panel_notices').on('postgres_changes',{event:'*',schema:'public',table:'notices'},reloadSoon).subscribe(); }
    catch(e){ console.warn('realtime unavailable',e); }
  }

  /* ---------- RightPanel (same as index) ---------- */
  function lockViewport(){
    if(!viewport) return;
    if(viewport.scrollLeft!==0) viewport.scrollLeft=0;
    if(viewport.scrollTop!==0) viewport.scrollTop=0;
  }
  if(viewport) viewport.addEventListener('scroll',lockViewport,{passive:true});

  var RP={
    current:null, _isOpen:false,
    setTab:function(which,animate){
      which='notice';
      if(this.current===which) return;
      slider.style.transition='none';
      slider.style.transform='';
      slider.setAttribute('data-active',which);
      panel.setAttribute('data-active-tab',which);
      void slider.offsetWidth; requestAnimationFrame(function(){ slider.style.transition=''; });
      iconEl.innerHTML='<i class="ri-notification-3-line"></i>'; titleEl.textContent='Notice Board'; subEl.textContent='Stay updated';
      this.current=which;
      markAllAsRead();
      Helpers.vibrate(8);
    },
    open:function(){
      if(typeof closeAllPanels==='function') closeAllPanels();
      var wasOpen=this._isOpen;
      panel.classList.add('active'); overlay.classList.add('active'); panel.setAttribute('aria-hidden','false');
      document.body.style.overflow='hidden'; document.body.classList.add('rp-open');
      this._isOpen=true;
      this.setTab('notice',false);
      if(noticeBtn) noticeBtn.setAttribute('aria-expanded','true');
      startRealtime();
      if(!S.loaded) load();
      markAllAsRead();
    },
    close:function(){
      if(!this._isOpen) return;
      panel.classList.remove('active','dragging'); overlay.classList.remove('active'); panel.setAttribute('aria-hidden','true');
      document.body.classList.remove('rp-open');
      this._isOpen=false; this.current=null;
      var b=document.body.classList;
      if(!b.contains('search-open')&&!b.contains('modal-active')) document.body.style.overflow='';
      if(noticeBtn) noticeBtn.setAttribute('aria-expanded','false');
    }
  };
  window.psbsPanel={
    open:function(){ RP.open(); },
    close:function(){ RP.close(); },
    toggle:function(){ if(RP._isOpen) RP.close(); else RP.open(); },
    reload:function(){ return load(); }
  };

  overlay.addEventListener('click',function(){ RP.close(); });
  $('rightPanelClose').addEventListener('click',function(){ RP.close(); });
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape'||!RP._isOpen) return;
    RP.close();
  });

  /* ---------- swipe the panel closed (finger-following) ---------- */
  (function(){
    var sx=0, sy=0, dx=0, tracking=false, decided=false, horizontal=false, settleTimer=null;
    /* close-by-swipe: the whole panel (not its contents) follows the finger */
    var panelDrag=false, panelW=360, dragDist=0, dragRaf=0, t0=0, ov=$('sidebarOverlay');
    function applyPanelDrag(){
      dragRaf=0;
      var tx=dragDist<0?0:(dragDist>panelW?panelW:dragDist), pr=1-tx/panelW;
      panel.style.transform='translateX('+tx.toFixed(1)+'px)';
      if(ov) ov.style.opacity=(0.85*pr).toFixed(3);
    }
    function dragPanel(dist){
      if(!panelDrag){
        panelDrag=true;
        panel.style.setProperty('transition','none','important');
        if(ov){ ov.style.transition='none'; ov.style.visibility='visible'; }
      }
      dragDist=dist;
      if(!dragRaf) dragRaf=requestAnimationFrame(applyPanelDrag);
    }
    function clearPanelDrag(){
      if(dragRaf){ cancelAnimationFrame(dragRaf); dragRaf=0; }
      panelDrag=false;
      panel.style.transition=''; panel.style.transform='';
      if(ov){ ov.style.transition=''; ov.style.opacity=''; ov.style.visibility=''; }
    }
    function clearSettle(){ if(settleTimer){ clearTimeout(settleTimer); settleTimer=null; } }
    function resetSlider(){ clearSettle(); slider.style.transition=''; slider.style.transform=''; void slider.offsetWidth; lockViewport(); }
    panel.addEventListener('touchstart',function(e){
      if(!RP._isOpen||e.touches.length!==1){ tracking=false; return; }
      if(e.target.closest('input, textarea')){ tracking=false; return; }
      clearSettle(); panelW=panel.offsetWidth||360; t0=Date.now(); sx=e.touches[0].clientX; sy=e.touches[0].clientY; dx=0; tracking=true; decided=false; horizontal=false;
    },{passive:true});
    panel.addEventListener('touchmove',function(e){
      if(!tracking) return;
      var t=e.touches[0]; dx=t.clientX-sx; var dy=t.clientY-sy;
      if(!decided){
        if(Math.abs(dx)<8&&Math.abs(dy)<8) return;
        decided=true; horizontal=Math.abs(dx)>Math.abs(dy)*1.15;
        if(horizontal) slider.style.transition='none';
      }
      if(!horizontal) return;
      e.preventDefault();
      var cur=RP.current||'notice', d=dx;
      if(cur==='notice'&&dx>0){ dragPanel(dx); return; }
      if(panelDrag) clearPanelDrag();
    },{passive:false});
    panel.addEventListener('touchend',function(){
      if(!tracking) return;
      var was=horizontal, total=dx; tracking=false; decided=false; horizontal=false; dx=0;
      if(panelDrag){
        var flick=(Date.now()-t0)<300&&total>30;
        if(total>panelW*0.28||flick){
          if(dragRaf){ cancelAnimationFrame(dragRaf); dragRaf=0; }
          panelDrag=false;
          panel.style.transition=''; if(ov){ ov.style.transition=''; }
          void panel.offsetWidth;
          panel.style.transform='';
          if(ov){ ov.style.opacity=''; ov.style.visibility=''; }
          RP.close(); clearSettle();
          settleTimer=setTimeout(resetSlider,480);
        }else{ clearPanelDrag(); resetSlider(); }
        return;
      }
      if(!was) return;
      resetSlider();
    },{passive:true});
    panel.addEventListener('touchcancel',function(){ if(panelDrag) clearPanelDrag(); if(!tracking) return; tracking=false; decided=false; horizontal=false; dx=0; resetSlider(); },{passive:true});
  })();

  /* ---------- swipe left on the page: the panel follows the finger ---------- */
  (function(){
    var x0=0,y0=0,t0=0,on=false,lock=false,pdx=0;
    var blocked='input,textarea,select,.editor-sheet,.table-wrap,.quick-notice-row,.right-panel,.sidebar,[contenteditable="true"]';
    function canStart(e){
      if(RP._isOpen||window.innerWidth>=1200) return false;
      var app=$('app'); if(app&&app.hidden) return false;
      var b=document.body.classList;
      if(b.contains('search-open')||b.contains('modal-active')||b.contains('rp-open')) return false;
      var sb=document.querySelector('.sidebar'); if(sb&&sb.classList.contains('active')) return false;
      var ed=$('editor'); if(ed&&ed.classList.contains('open')) return false;
      return !(e.target.closest&&e.target.closest(blocked));
    }
    function clearDrag(){
      panel.classList.remove('dragging'); panel.style.transform='';
      overlay.style.transition=''; overlay.style.opacity=''; overlay.style.visibility='';
    }
    document.addEventListener('touchstart',function(e){
      on=false; lock=false; pdx=0;
      if(!e.touches[0]||!canStart(e)) return;
      x0=e.touches[0].clientX; y0=e.touches[0].clientY; t0=Date.now(); on=true;
    },{passive:true});
    document.addEventListener('touchmove',function(e){
      if(!on) return;
      var t=e.touches[0], mx=t.clientX-x0, my=t.clientY-y0;
      if(!lock){
        if(Math.abs(my)>Math.abs(mx)*1.2&&Math.abs(my)>8){ on=false; return; }
        if(mx>12){ on=false; return; }
        if(mx<-14){ lock=true; if(!S.loaded) load(); } else return;
      }
      pdx=mx;
      var W=panel.offsetWidth||360, p=clamp(-pdx/W,0,1);
      panel.classList.add('dragging'); panel.style.transform='translateX('+(W*(1-p)).toFixed(1)+'px)';
      overlay.style.transition='none'; overlay.style.visibility='visible'; overlay.style.opacity=String(p);
      if(e.cancelable) e.preventDefault();
    },{passive:false});
    function end(){
      if(!on||!lock){ on=false; return; }
      on=false; lock=false;
      var W=panel.offsetWidth||360, p=-pdx/W, fast=(-pdx)/Math.max(1,Date.now()-t0)>.55;
      clearDrag();
      if(p>.28||(fast&&-pdx>40)) RP.open();
    }
    document.addEventListener('touchend',end,{passive:true});
    document.addEventListener('touchcancel',end,{passive:true});
  })();

  /* ---------- initial load once the dashboard is unlocked; refresh after an editor save ---------- */
  var tries=0, iv=setInterval(function(){
    var app=$('app'); tries++;
    if(app&&!app.hidden){ clearInterval(iv); load(); startRealtime(); }
    else if(tries>60) clearInterval(iv);
  },1000);
  var editorEl=$('editor');
  if(editorEl){
    new MutationObserver(function(){ if(editorEl.getAttribute('aria-hidden')==='true'&&S.loaded) load(); })
      .observe(editorEl,{attributes:true,attributeFilter:['aria-hidden']});
  }
})();
