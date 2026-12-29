/* Opens a locked file with the key that is the part of the link after #. That part is never sent to the web server. */
window.unlock=function(url){
  var key=location.hash.slice(1);
  if(/^[\w-]{22}$/.test(key)){try{localStorage.setItem('lotw-link',key)}catch(e){}}
  else{key='';try{key=localStorage.getItem('lotw-link')||''}catch(e){}}
  if(!key)return Promise.reject(new Error('link'));
  function b64(s){return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),function(c){return c.charCodeAt(0)})}
  return Promise.all([crypto.subtle.importKey('raw',b64(key),'AES-GCM',false,['decrypt']),fetch(url).then(function(r){if(!r.ok)throw new Error('net');return r.arrayBuffer()},function(){throw new Error('net')})]).then(function(x){
    return crypto.subtle.decrypt({name:'AES-GCM',iv:x[1].slice(0,12)},x[0],x[1].slice(12)).catch(function(){throw new Error('link')})
  }).then(function(buf){
    var n=new DataView(buf).getUint32(0),at=4+n,out={};
    JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))).forEach(function(f){out[f.path]=new Blob([new Uint8Array(buf,at,f.size)],{type:f.type});at+=f.size});return out})};
window.lockedMessage=function(e){return e.message==='net'?'<h1>This did not open.</h1><p>Check the internet, then open the link again.</p>':'<h1>This page needs its full link.</h1><p>Open the whole link you were sent, with nothing missing at the end.</p>'};
