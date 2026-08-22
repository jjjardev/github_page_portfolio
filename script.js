(function(){
"use strict";
var rm=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* live GMT+8 clock */
(function(){
  var c=document.getElementById("clock");
  if(!c)return;
  function p(n){return(n<10?"0":"")+n;}
  function tick(){
    var d=new Date(Date.now()+(new Date().getTimezoneOffset()+480)*60000);
    c.textContent=p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds());
  }
  tick();
  setInterval(tick,1000);
})();

/* starfield: depth layers + parallax + shooting stars */
(function(){
  var field=document.getElementById("stars");
  if(!field)return;
  var tints=["#ffffff","#ffffff","#ffffff","#ffffff","#ffffff","#ffffff","#ffffff","#cdd7ff","#cdd7ff","#cdb4ff"];
  var depths=[0.35,0.75,1.25];
  var layers=[],i,l;
  for(l=0;l<3;l++){
    var lay=document.createElement("div");
    lay.className="star-layer";
    lay.dataset.depth=depths[l];
    field.appendChild(lay);
    layers.push(lay);
  }
  for(i=0;i<128;i++){
    var s=document.createElement("i");
    var large=i>=120;
    var size=large?(2.6+Math.random()*1.4):(1+Math.random()*0.9);
    s.style.width=size+"px";
    s.style.height=size+"px";
    s.style.left=(Math.random()*100).toFixed(2)+"%";
    s.style.top=(Math.random()*100).toFixed(2)+"%";
    s.style.background=tints[Math.floor(Math.random()*tints.length)];
    s.style.setProperty("--base",(large?0.55:0.15+Math.random()*0.35).toFixed(2));
    s.style.setProperty("--dur",(2.4+Math.random()*4.1).toFixed(2)+"s");
    s.style.setProperty("--delay",(-Math.random()*6.5).toFixed(2)+"s");
    layers[i%3].appendChild(s);
  }
  if(rm)return;

  /* pointer parallax over the three layers */
  var tx=0,ty=0,cx=0,cy=0;
  document.addEventListener("pointermove",function(e){
    tx=e.clientX/window.innerWidth-0.5;
    ty=e.clientY/window.innerHeight-0.5;
  },{passive:true});
  (function loop(){
    cx+=(tx-cx)*0.06;
    cy+=(ty-cy)*0.06;
    for(var k=0;k<layers.length;k++){
      var dpt=depths[k];
      layers[k].style.transform="translate3d("+(-cx*20*dpt).toFixed(2)+"px,"+(-cy*14*dpt).toFixed(2)+"px,0)";
    }
    requestAnimationFrame(loop);
  })();

  /* shooting stars */
  function schedule(){setTimeout(spawnShoot,8000+Math.random()*9000);}
  function spawnShoot(){
    if(document.hidden){schedule();return;}
    var el=document.createElement("div");
    el.className="shoot";
    var dx=260+Math.random()*180;
    var dy=dx*0.42;
    el.style.left=(5+Math.random()*70)+"vw";
    el.style.top=(4+Math.random()*36)+"vh";
    el.style.setProperty("--sdx",dx.toFixed(0)+"px");
    el.style.setProperty("--sdy",dy.toFixed(0)+"px");
    el.style.setProperty("--sang",(Math.atan2(dy,dx)*180/Math.PI).toFixed(1)+"deg");
    el.style.setProperty("--sdur",(0.8+Math.random()*0.5).toFixed(2)+"s");
    el.addEventListener("animationend",function(){el.remove();});
    setTimeout(function(){if(el.parentNode)el.remove();},2000);
    field.appendChild(el);
    schedule();
  }
  schedule();
})();

/* typewriter tagline */
(function(){
  var el=document.getElementById("typed");
  if(!el||rm)return;
  var phrases=[
    "ML Builder \u00b7 On-Device AI \u00b7 Low-Resource NLP",
    "data \u2192 model \u2192 INT8 \u2192 shipped app. end to end.",
    "on-device inference. no cloud required.",
    "agent tooling with citations you can prove."
  ];
  var pi=0,ci=phrases[0].length,del=true;
  setTimeout(function step(){
    var word=phrases[pi];
    if(del){
      ci--;
      if(ci<=0){
        ci=0;del=false;pi=(pi+1)%phrases.length;
        el.textContent="";
        setTimeout(step,380);
        return;
      }
    }else{
      ci++;
      if(ci>=word.length){
        ci=word.length;del=true;
        el.textContent=word;
        setTimeout(step,2500);
        return;
      }
    }
    el.textContent=word.slice(0,ci);
    setTimeout(step,del?16:(34+Math.random()*46));
  },1200);
})();

/* count-up hero stats */
(function(){
  if(rm||!("IntersectionObserver" in window))return;
  var stats=document.querySelectorAll(".hero .stat");
  var rx=/^(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/;
  var items=[];
  Array.prototype.forEach.call(stats,function(s){
    var m=s.textContent.match(rx);
    if(!m)return;
    var raw=m[1],num=parseFloat(raw.replace(/,/g,""));
    if(isNaN(num))return;
    var dec=(raw.split(".")[1]||"").length;
    var orig=s.textContent;
    var vis=document.createElement("span");
    vis.setAttribute("aria-hidden","true");
    var n=document.createElement("span");
    n.textContent=raw;
    vis.appendChild(n);
    vis.appendChild(document.createTextNode(m[2]));
    var sr=document.createElement("span");
    sr.className="sr-only";
    sr.textContent=orig;
    s.textContent="";
    s.appendChild(sr);
    s.appendChild(vis);
    items.push({el:n,target:num,dec:dec,start:null});
  });
  if(!items.length)return;
  function fmt(v,dec){
    return dec?v.toFixed(dec):Math.round(v).toLocaleString("en-US");
  }
  function animate(it){
    function frame(ts){
      if(it.start===null)it.start=ts;
      var t=Math.min((ts-it.start)/900,1);
      var e=1-Math.pow(1-t,3);
      it.el.textContent=fmt(it.target*e,it.dec);
      if(t<1)requestAnimationFrame(frame);
      else it.el.textContent=fmt(it.target,it.dec);
    }
    requestAnimationFrame(frame);
  }
  var done=false;
  var first=document.querySelector(".hero .stats");
  var io=new IntersectionObserver(function(es){
    es.forEach(function(en){
      if(en.isIntersecting&&!done){
        done=true;
        io.disconnect();
        items.forEach(function(it,i){setTimeout(function(){animate(it);},i*90);});
      }
    });
  },{threshold:0.3});
  io.observe(first);
})();

/* scroll reveals */
(function(){
  if(rm||!("IntersectionObserver" in window))return;
  var sel=".modelcard,.card,.skill-group,.tl-item,.focus-callout,.impact-wrap,.skills-hint,#contact .note,#contact .links,#contact .email";
  var els=document.querySelectorAll(sel);
  if(!els.length)return;
  Array.prototype.forEach.call(els,function(e){e.classList.add("reveal");});
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en,i){
      if(!en.isIntersecting)return;
      en.target.style.transitionDelay=Math.min(i*70,280)+"ms";
      en.target.classList.add("in");
      en.target.addEventListener("transitionend",function(){
        en.target.style.transitionDelay="";
      },{once:true});
      io.unobserve(en.target);
    });
  },{threshold:0.12});
  Array.prototype.forEach.call(els,function(e){io.observe(e);});
})();

/* nav: active section + scroll progress */
(function(){
  var links=document.querySelectorAll(".nav-links a");
  if(links.length&&"IntersectionObserver" in window){
    var map={};
    Array.prototype.forEach.call(links,function(a){map[a.getAttribute("href").slice(1)]=a;});
    var io=new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(!en.isIntersecting)return;
        Array.prototype.forEach.call(links,function(a){a.removeAttribute("aria-current");});
        var a=map[en.target.id];
        if(a)a.setAttribute("aria-current","true");
      });
    },{rootMargin:"-40% 0px -55% 0px"});
    ["projects","skills","journey","contact"].forEach(function(id){
      var sec=document.getElementById(id);
      if(sec)io.observe(sec);
    });
  }
  var bar=document.querySelector(".nav-progress");
  var ticking=false;
  function upd(){
    ticking=false;
    var h=document.documentElement;
    var max=h.scrollHeight-h.clientHeight;
    if(bar)bar.style.transform="scaleX("+(max>0?(h.scrollTop||document.body.scrollTop)/max:0)+")";
  }
  window.addEventListener("scroll",function(){
    if(!ticking){ticking=true;requestAnimationFrame(upd);}
  },{passive:true});
  upd();
})();

/* email copy-to-clipboard */
(function(){
  var e=document.getElementById("email");
  if(!e)return;
  e.setAttribute("aria-live","polite");
  var addr=e.getAttribute("data-addr")||"";
  var legacyCopy=function(){
    var t=document.createElement("textarea");
    t.value=addr;
    t.style.position="fixed";t.style.opacity="0";
    document.body.appendChild(t);t.select();
    try{document.execCommand("copy");}catch(x){}
    document.body.removeChild(t);
  };
  e.addEventListener("click",function(){
    var done=function(){
      e.classList.add("copied");
      e.textContent="copied to clipboard";
      setTimeout(function(){e.classList.remove("copied");e.textContent=addr;},1400);
    };
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(addr).then(done,function(){legacyCopy();done();});
    }else{
      legacyCopy();done();
    }
  });
})();

})();
