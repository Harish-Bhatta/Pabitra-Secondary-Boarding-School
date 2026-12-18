(function(){"use strict";
/* Same behaviour as the public pages: the header scrolls WITH the page (the browser moves it, so it never lags).
   Shown = position:fixed; first move down = pinned to the page where it was (position:absolute, --psbs-top) so it scrolls away;
   first move up = parked just above the screen and pulled in with the page, from anywhere; fully shown / at the top = fixed again. */
var header=document.querySelector(".header");if(!header)return;
var root=document.documentElement,mode=0,top=0,hh=0,prev=0,mx=0,mxT=0;
function sy(){return Math.max(0,window.pageYOffset||root.scrollTop||0)}
function range(){var n=performance.now();if(n-mxT>300){mxT=n;mx=Math.max(0,(root.scrollHeight||0)-(window.innerHeight||root.clientHeight||0))}return mx}
function set(m,t){if(m){root.style.setProperty("--psbs-top",t+"px");if(!mode)root.classList.add("psbs-habs");top=t}else if(mode){root.classList.remove("psbs-habs")}mode=m}
function move(y){
  var dy=y-prev;prev=y;if(!dy)return;
  if(document.body.classList.contains("dropdown-active")){set(0);return}   /* profile menu open: header stays put */
  if(y<=0){if(mode)set(0);return}
  if(!hh)hh=header.offsetHeight||56;
  if(!mode){if(dy>0)set(1,y);return}
  if(dy<0){var pos=top-y;if(pos<-hh){set(1,y-hh);pos=-hh}if(pos>=-Math.abs(dy))set(0)}
}
window.addEventListener("scroll",function(){move(Math.min(sy(),range()))},{passive:true});
window.addEventListener("resize",function(){hh=0;mxT=0});
window.PSBS_showHeader=function(){prev=sy();set(0)};
prev=sy();
})();
