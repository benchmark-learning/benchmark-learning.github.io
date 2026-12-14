/* Gear Runner hidden tile. Copyright (c) 2026 N. Patterson. All rights reserved.
   Looks for <button data-gear-runner-lock>, asks for the password, and opens the game page.
   Only a SHA-256 hash of the password is stored here, never the password itself. */
(function(){
  var HASH="313d8ccddaa83a7f41eb636c503985d9b95f3cc7e52726f10511e0fe6e6b1fb4"; // sha-256 of the lowercased password; make a new one with keep-offline/make-password-hash.html
  var GAME_URL="/gear-runner/";
  var ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  function sha256(text){
    if(!(window.crypto&&crypto.subtle))return Promise.reject(new Error("no-crypto"));
    return crypto.subtle.digest("SHA-256",new TextEncoder().encode(text)).then(function(buf){
      return Array.prototype.map.call(new Uint8Array(buf),function(b){return ("0"+b.toString(16)).slice(-2);}).join("");});
  }
  function build(){
    var back=document.createElement("div");back.className="grl-back";back.hidden=true;
    back.innerHTML='<form class="grl-box" role="dialog" aria-modal="true" aria-labelledby="grl-h"><h2 id="grl-h">Password</h2>'+
      '<input id="grl-pw" type="password" autocomplete="off" aria-label="Password"><div class="grl-msg" id="grl-msg" role="alert"></div>'+
      '<div class="grl-row"><button type="button" class="grl-x">Cancel</button><button type="submit" class="grl-go">Open</button></div></form>';
    document.body.appendChild(back);
    var form=back.querySelector("form"),pw=back.querySelector("#grl-pw"),msg=back.querySelector("#grl-msg");
    function close(){back.hidden=true;pw.value="";msg.textContent="";}
    back.querySelector(".grl-x").addEventListener("click",close);
    back.addEventListener("click",function(e){if(e.target===back)close();});
    document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!back.hidden)close();});
    form.addEventListener("submit",function(e){e.preventDefault();
      sha256(pw.value.trim().toLowerCase()).then(function(h){
        if(h===HASH){window.location.href=GAME_URL;}else{msg.textContent="Not quite. Try again.";pw.select();}
      },function(){msg.textContent="This browser cannot check the password.";});});
    return{open:function(){back.hidden=false;pw.focus();}};
  }
  function init(){
    var tiles=document.querySelectorAll("[data-gear-runner-lock]");if(!tiles.length)return;var dlg=null;
    Array.prototype.forEach.call(tiles,function(t){if(!t.innerHTML.trim())t.innerHTML=ICON;t.classList.add("grl-tile");
      if(!t.getAttribute("aria-label"))t.setAttribute("aria-label","Locked");
      t.addEventListener("click",function(){if(!dlg)dlg=build();dlg.open();});});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
