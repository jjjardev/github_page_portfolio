(function(){
  var e=document.getElementById("email");
  if(e){
    e.addEventListener("click",function(){
      var t=document.createElement("textarea");
      t.value=e.getAttribute("data-addr")||"";
      t.style.position="fixed";t.style.opacity="0";
      document.body.appendChild(t);t.select();
      try{document.execCommand("copy");}catch(x){}
      document.body.removeChild(t);
      var orig=e.textContent;
      e.textContent="copied to clipboard";
      setTimeout(function(){e.textContent=orig;},1200);
    });
  }
})();
