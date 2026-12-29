/* Calls with a teacher. One learner, or a class. Sound first; the camera is off until someone turns it on. */
(function(){
'use strict';
var server='',room=null,info=null,box=null,note='',code='',changed=function(){},LK,questions=function(){return[]};
var SAY={bad_key:'That teacher key is not right.',no_call:'There is no call with that code. Check it with your teacher.',no_teacher:'Your teacher is not in the call yet. Try again soon.',closed:'Your teacher has closed the door. Ask your teacher to open it.',full:'This call is full.',no_name:'Write your name first.',slow_down:'Too many tries. Wait one minute.',not_your_call:'This call belongs to another teacher.'};
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function el(i){return document.getElementById(i)}
function get(k){try{return localStorage.getItem('lotw-'+k)||''}catch(e){return''}}
function put(k,v){try{localStorage.setItem('lotw-'+k,v)}catch(e){}}
function api(path,b){var c=new AbortController(),t=setTimeout(function(){c.abort()},15000);
  return fetch(server+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b),signal:c.signal}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(SAY[j.error]||'The call did not start. Try again.');return j})},function(){throw new Error('The network is too weak for a call now. Try again later.')}).finally(function(){clearTimeout(t)})}
function lib(){return LK?Promise.resolve():new Promise(function(ok,no){var s=document.createElement('script');s.src='lib/livekit-client.umd.js';s.onload=function(){LK=window.LivekitClient;ok()};s.onerror=function(){no(new Error('The call did not start. Try again.'))};document.head.appendChild(s)})}

function start(path,b,teacher){note='Starting the call…';draw();
  return lib().then(function(){return api(path,b)}).then(function(j){return enter(j,teacher?b.key:'')}).catch(function(e){room=null;info=null;note=e.message||'The call did not start. Try again.';draw()})}
function enter(j,key){
  info={code:j.code,kind:j.kind,key:key,open:true};
  var r=room=new LK.Room({adaptiveStream:true,dynacast:true,videoCaptureDefaults:{resolution:{width:320,height:240,frameRate:12}},publishDefaults:{audioPreset:LK.AudioPresets.speech,simulcast:false,videoEncoding:{maxBitrate:120000,maxFramerate:12}}}),E=LK.RoomEvent;
  [E.ParticipantConnected,E.ParticipantDisconnected,E.TrackMuted,E.TrackUnmuted,E.LocalTrackPublished,E.LocalTrackUnpublished,E.TrackUnsubscribed].forEach(function(n){r.on(n,draw)});
  r.on(E.ActiveSpeakersChanged,speakers);
  r.on(E.TrackSubscribed,function(t){if(t.kind==='audio'){var a=t.attach();a.dataset.call='1';document.body.appendChild(a)}draw()});
  r.on(E.RoomMetadataChanged,function(m){try{info.open=JSON.parse(m).open}catch(e){}draw()});
  r.on(E.Reconnecting,function(){note='The network is weak. Trying again…';draw()});r.on(E.Reconnected,function(){note='';draw()});
  r.on(E.Disconnected,function(why){if(room!==r)return;[].forEach.call(document.querySelectorAll('audio[data-call]'),function(a){a.remove()});
    var R=LK.DisconnectReason,k=info&&info.key,c=info&&info.code;room=null;info=null;
    note=why===R.PARTICIPANT_REMOVED?'Your teacher ended your part of the call.':why===R.ROOM_DELETED||why===R.CLIENT_INITIATED?'The call has ended.':'The call stopped because the network is weak. You can join again.';
    if(k&&why!==R.CLIENT_INITIATED&&why!==R.ROOM_DELETED)put('last-call',c);draw();changed()});
  return r.connect(j.url,j.token).then(function(){note='';put('last-call','');try{info.open=JSON.parse(r.metadata).open}catch(e){}r.startAudio().catch(function(){});draw();changed();
    return r.localParticipant.setMicrophoneEnabled(true).catch(function(){note='The microphone is off. Allow it for this app, then tap Unmute.';draw()})})}
function leave(){if(!room)return;var r=room,k=info.key,c=info.code;r.disconnect();if(k)api('/teacher/end',{key:k,code:c}).catch(function(){})}
function admin(path,extra){var b={key:info.key,code:info.code};for(var k in extra)b[k]=extra[k];api(path,b).then(function(j){if(info&&'open'in j){info.open=j.open;draw()}}).catch(function(e){note=e.message;draw()})}

// People speak many times a minute, so this only repaints the names and never replaces a button under a finger.
function speakers(){if(!box||!room)return;var all=people();[].forEach.call(box.querySelectorAll('.who1'),function(d){var p=all[+d.dataset.i];if(!p)return;d.classList.toggle('talk',p.isSpeaking);d.querySelector('span').textContent=doing(p)})}
function people(){return [room.localParticipant].concat(Array.from(room.remoteParticipants.values()))}
function doing(p){return (p.metadata==='teacher'?'Teacher. ':'')+(p.isMicrophoneEnabled?(p.isSpeaking?'Speaking':'Listening'):'Muted')}
function draw(){if(!box||!box.isConnected)return;if(room&&room.state!=='disconnected'&&info)inCall();else lobby()}
function lobby(){var v={n:el('cn')?el('cn').value:get('name'),c:el('cc')?el('cc').value:code,k:el('ck')?el('ck').value:get('teacher-key')},t=get('role')==='teacher',last=t&&get('last-call'),busy=/^Starting/.test(note);
  box.innerHTML='<p class="msg" id="cm" role="status">'+esc(note)+'</p>'+(t?
    '<label>Teacher key<input type="text" id="ck" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+esc(v.k)+'"></label>'+(last?'<button class="b go" id="cr">Go back to call '+esc(last)+'</button>':'')+'<button class="b go" id="c1">Call one learner</button><button class="b go" id="c2">Start a group class</button><button class="b" id="cs">I am a learner</button>':
    '<label>Your name<input type="text" id="cn" autocomplete="off" maxlength="40" value="'+esc(v.n)+'"></label><label>The code from your teacher<input type="text" id="cc" inputmode="numeric" autocomplete="off" maxlength="7" value="'+esc(v.c)+'"></label><button class="b go" id="cj">Join the call</button><button class="b" id="cs">I am a teacher</button>');
  if(busy)[].forEach.call(box.querySelectorAll('button'),function(b){b.disabled=true});
  el('cs').onclick=function(){put('role',t?'':'teacher');note='';draw()};
  if(t){var go=function(kind){var k=el('ck').value.trim();put('teacher-key',k);start('/teacher/start',{key:k,kind:kind},true)};el('c1').onclick=function(){go('one')};el('c2').onclick=function(){go('class')};if(last)el('cr').onclick=function(){start('/teacher/rejoin',{key:el('ck').value.trim(),code:last},true)}}
  else el('cj').onclick=function(){var n=el('cn').value.trim();put('name',n);code=el('cc').value;start('/join',{name:n,code:code},false)}}
function inCall(){var me=room.localParticipant,all=people(),T=info.key,q=T?[]:questions();
  box.innerHTML='<p class="msg" id="cm" role="status">'+esc(note)+'</p>'+(T?'<div class="card y"><p>Give '+(info.kind==='class'?'your class':'your learner')+' this code:</p><p class="big" id="code">'+info.code.slice(0,3)+' '+info.code.slice(3)+'</p></div>':'')+
   '<div class="people">'+all.map(function(p,i){var cam=p.getTrackPublication('camera'),has=cam&&cam.track&&!cam.isMuted;return '<div class="who1'+(p.isSpeaking?' talk':'')+'" data-i="'+i+'">'+(has?'<div class="cam"></div>':'')+'<b>'+esc(p.name||'')+(p===me?' (you)':'')+'</b><span>'+doing(p)+'</span>'+(T&&p!==me?'<button class="b small rm">Remove</button>':'')+'</div>'}).join('')+'</div>'+
   (all.length===1?'<p class="soft">'+(T?'No one has joined yet.':'Your teacher is not here now.')+'</p>':'')+
   '<div class="row"><button class="b" id="mic">'+(me.isMicrophoneEnabled?'Mute':'Unmute')+'</button><button class="b" id="cam">'+(me.isCameraEnabled?'Camera off':'Camera on')+'</button></div>'+
   (T&&info.kind==='class'?'<button class="b" id="door">'+(info.open?'Stop new people joining':'Let new people join')+'</button>':T&&!info.open?'<button class="b" id="door">Let someone join</button>':'')+
   (q.length?'<h2>Your saved questions</h2>'+q.map(function(x){return '<div class="card"><p>'+esc(x)+'</p></div>'}).join(''):'')+
   '<button class="b rec" id="bye">'+(T?'End the call for everyone':'Leave the call')+'</button>';
  [].forEach.call(box.querySelectorAll('.who1'),function(d){var p=all[+d.dataset.i],c=d.querySelector('.cam'),rm=d.querySelector('.rm');if(c){var tr=p.getTrackPublication('camera').track,v;tr.detach();v=tr.attach();v.muted=true;c.appendChild(v)}if(rm)rm.onclick=function(){admin('/teacher/remove',{identity:p.identity})}});
  el('mic').onclick=function(){me.setMicrophoneEnabled(!me.isMicrophoneEnabled).then(draw,function(){note='The microphone is off. Allow it for this app.';draw()})};
  el('cam').onclick=function(){me.setCameraEnabled(!me.isCameraEnabled).then(draw,function(){note='The camera did not start.';draw()})};
  if(el('door'))el('door').onclick=function(){admin('/teacher/door',{open:!info.open})};el('bye').onclick=leave}

window.Calls={ready:function(){return !!server},clear:function(){if(!room&&!/^Starting/.test(note))note=''},active:function(){return !!(room&&room.state==='connected')},
  mount:function(d,q){box=d;questions=q;draw()},onchange:function(f){changed=f}};
fetch('config.json').then(function(r){return r.json()}).then(function(c){server=(c.callServer||'').replace(/\/$/,'')}).catch(function(){});
})();
