(function(){
  var field=document.getElementById("stars");
  if(field){
    var tints=["#ffffff","#ffffff","#ffffff","#ffffff","#ffffff","#ffffff","#ffffff","#cdd7ff","#cdd7ff","#cdb4ff"];
    var i;
    for(i=0;i<128;i++){
      var s=document.createElement("i");
      var large=i>=120;
      var size=large?(2.6+Math.random()*1.4):(1+Math.random()*0.9);
      s.style.width=size+"px";s.style.height=size+"px";
      s.style.left=(Math.random()*100).toFixed(2)+"%";
      s.style.top=(Math.random()*100).toFixed(2)+"%";
      s.style.background=tints[Math.floor(Math.random()*tints.length)];
      s.style.setProperty("--base",(large?0.55:0.15+Math.random()*0.35).toFixed(2));
      s.style.setProperty("--dur",(2.4+Math.random()*4.1).toFixed(2)+"s");
      s.style.setProperty("--delay",(-Math.random()*6.5).toFixed(2)+"s");
      field.appendChild(s);
    }
  }
})();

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
