(function(){
'use strict';
var $=function(i){return document.getElementById(i)},main=$('main'),top_=$('top'),foot=$('foot'),sheet=$('sheet');
var L,A,blobs={},PARTS=['Theme Picture','Vocabulary and Grammar','Conversation','Pronunciation','Bible Reading','Activities','Song','Homework'];
var KEY='lotw-a1-33',st=load(),part=-1,step=0,steps=[];
function load(){try{var s=JSON.parse(localStorage.getItem(KEY));if(s&&s.done)return s}catch(e){}return{done:[],notes:{},can:[],ask:[]}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function hi(t){return esc(t).replace(/\*([^*]+)\*/g,'<span class="w">$1</span>')}
function plain(t){return t.replace(/\*/g,'')}
/* The version shared by link unlocks its lesson files into memory (share/unlock.js). Everywhere else they are plain files. */
function file(p){return window.FILES&&window.FILES[p]||p}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}

/* ---- Sound. Clips sit in memory, so they start at once and work offline. ---- */
var player=new Audio(),token=0,endPlay=null;
function stop(){token++;player.pause();var e=endPlay;endPlay=null;if(e)e();if(hum.o){try{hum.o.stop()}catch(x){}hum.o=null}
  [].forEach.call(document.querySelectorAll('.play'),function(e){e.classList.remove('play')})}
function clip(url){return new Promise(function(done){endPlay=done;player.onended=player.onerror=function(){endPlay=null;done()};player.src=url;
  var p=player.play();if(p)p.catch(function(){endPlay=null;done()})})}
function say(list,els){stop();var my=token,i=0;if(!Array.isArray(list))list=[list];
  return (function next(){if(my!==token)return Promise.resolve(false);if(i>=list.length)return Promise.resolve(true);
    var t=list[i],el=els&&els[i];i++;if(el)el.classList.add('play');
    return clip(blobs[t]||file(A[t]||'')).then(function(){if(el)el.classList.remove('play');return next()})})()}
var ctx;function hum(beat){stop();ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.resume)ctx.resume();
  var o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+.05;o.type='triangle';g.gain.value=0;
  beat.split('').forEach(function(b){var d=b==='H'?.5:.24;o.frequency.setValueAtTime(b==='H'?215:160,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(b==='H'?.5:.22,t+.05);g.gain.linearRampToValueAtTime(0,t+d);t+=d+.06});
  o.connect(g);g.connect(ctx.destination);o.start();o.stop(t+.1);hum.o=o}

/* ---- Say it, record it, compare. Recordings stay in memory and are never sent. ---- */
var rec=null;
function stopRec(){if(rec&&rec.state!=='inactive')rec.stop()}
function speak(text){var id='r'+Math.random().toString(36).slice(2);
  setTimeout(function(){var box=$(id);if(!box)return;var b=box.querySelectorAll('button'),msg=box.querySelector('.msg'),mine=null;
    b[0].onclick=function(){stopRec();say(text)};
    b[1].onclick=function(){
      if(rec){stopRec();return}
      stop();if(Calls.active()){msg.textContent='Say it now. Your teacher can hear you.';return}
      if(!navigator.mediaDevices||!window.MediaRecorder){msg.textContent='Recording does not work on this phone. Say it out loud.';return}
      b[1].disabled=true;
      navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){
        b[1].disabled=false;if(!$(id)){s.getTracks().forEach(function(t){t.stop()});return}
        var parts=[],r=rec=new MediaRecorder(s),lim=setTimeout(stopRec,20000);
        r.ondataavailable=function(e){if(e.data.size)parts.push(e.data)};
        r.onstop=function(){clearTimeout(lim);s.getTracks().forEach(function(t){t.stop()});rec=null;if(mine)URL.revokeObjectURL(mine);
          mine=URL.createObjectURL(new Blob(parts,{type:r.mimeType}));b[1].textContent='Say it again';b[1].classList.remove('rec');b[2].hidden=false;msg.textContent='Now listen to both. Do they sound the same?'};
        r.start();b[1].textContent='Stop';b[1].classList.add('rec');msg.textContent='Speak now.'
      },function(){b[1].disabled=false;msg.textContent='The microphone is off. You can still say it out loud.'})};
    b[2].onclick=function(){stop();clip(mine)}},0);
  return '<div id="'+id+'"><div class="row"><button class="b">Listen</button><button class="b">Say it</button></div><button class="b on" hidden>Hear my voice</button><p class="msg" role="status"></p></div>'}

/* ---- Calls. Every screen has the button. The call itself is in calls.js and goes on while the lesson is open. ---- */
function openCall(){Calls.clear();callSheet()}
function callSheet(){stop();stopRec();var live=Calls.active(),can=live||(navigator.onLine&&Calls.ready());
  sheet.innerHTML='<div role="dialog" aria-label="Call a teacher"><h1>'+(live?'On a call':'Call a teacher')+'</h1>'+
  (can?'<div id="cbox"></div>':navigator.onLine?'<div class="card y"><p>Calls are not switched on yet.</p></div>'
     :'<div class="card y"><p><b>There is no network now.</b></p><p>You can keep learning. Call when you have a network.</p></div>')+
  '<div'+(live?' hidden':'')+'><h2>Save a question for your teacher</h2><textarea id="ask" rows="2" aria-label="Your question"></textarea><button class="b" id="keep">Save</button><div id="asks"></div></div><button class="b" id="shut">Back to the lesson</button></div>';
  sheet.hidden=false;var list=function(){$('asks').innerHTML=st.ask.map(function(q,i){return '<div class="card"><p>'+esc(q)+'</p><button class="b small" data-i="'+i+'">Remove</button></div>'}).join('');
    [].forEach.call($('asks').querySelectorAll('button'),function(b){b.onclick=function(){st.ask.splice(+b.dataset.i,1);save();list()}})};list();
  $('keep').onclick=function(){var v=$('ask').value.trim();if(v){st.ask.push(v);save();$('ask').value='';list()}};
  $('shut').onclick=function(){sheet.hidden=true};if(can)Calls.mount($('cbox'),function(){return st.ask})}
function callButton(){var b=$('call'),on=Calls.active();if(b){b.textContent=on?'On call':'Call';b.classList.toggle('live',on)}}
Calls.onchange(function(){callButton();if(!sheet.hidden&&$('cbox'))callSheet()});

/* ---- Screens ---- */
function pic(n,alt,c){return '<img class="pic '+(c||'')+'" src="'+file('img/'+n+'.jpg')+'" alt="'+esc(alt)+'">'}
function on(sel,f){[].forEach.call(main.querySelectorAll(sel),function(e,i){e.onclick=function(){f(e,i)}})}
function header(t){top_.innerHTML='<div class="bar">'+(part>=0?'<button class="b small" id="home" aria-label="All parts">Home</button>':'')+'<b>'+t+'</b><button class="b small go" id="call">Call</button></div>'+
  (part>=0?'<div class="dots" aria-hidden="true">'+PARTS.map(function(_,i){return '<i class="'+(i===part?'now':st.done.indexOf(i)>=0?'done':'')+'"></i>'}).join('')+'</div>':'');
  $('call').onclick=openCall;callButton();if($('home'))$('home').onclick=home}
function home(){stop();stopRec();part=-1;header('Light of the World');foot.innerHTML='';
  var next=0;while(st.done.indexOf(next)>=0&&next<7)next++;
  main.innerHTML=pic('cover','Light of the World. Learning English through the Bible. Lesson A1-33')+'<h1>'+L.title+'</h1><p class="soft" id="ready"></p>'+
   '<button class="b go" id="start">'+(st.done.length===8?'Start again':st.done.length?'Go on: '+PARTS[next]:'Start')+'</button>'+
   PARTS.map(function(p,i){return '<button class="part" data-i="'+i+'"><i>'+(i+1)+'</i><span>'+p+'</span>'+(st.done.indexOf(i)>=0?'<span style="flex:none;color:#2c7a1c;font-weight:600">Done</span>':'')+'</button>'}).join('')+
   '<p class="soft" style="margin-top:20px">Test lesson. Pictures and words © 2020-2022 Literacy International. The voice is a stand-in until the program’s own recordings are added.</p>';
  $('start').onclick=function(){if(st.done.length===8){st.done=[];save();next=0}open(next)};on('.part',function(e,i){open(i)});ready();window.scrollTo(0,0)}
function ready(){var r=$('ready');if(r)r.textContent=st.offline?'Saved on this phone. It works with no internet.':(window.Capacitor?'It works with no internet.':'Saving the lesson on this phone…')}
function open(i){part=i;step=0;steps=BUILD[i]();show()}
function show(){stop();stopRec();header((part+1)+'. '+PARTS[part]);var last=step===steps.length-1;
  main.innerHTML=steps[step].html;if(steps[step].run)steps[step].run();
  foot.innerHTML='<div><button class="b" id="bk">Back</button><button class="b go" id="nx">'+(last?(part===7?'Finish':'Next part'):'Next')+'</button></div>';
  $('bk').onclick=function(){if(step){step--;show()}else home()};
  $('nx').onclick=function(){if(!last){step++;show();return}if(st.done.indexOf(part)<0)st.done.push(part);save();part<7?open(part+1):home()};
  window.scrollTo(0,0);main.focus({preventScroll:true})}

/* Tap a gap, then tap a word. Wrong answers are shown gently and can be changed. */
function gaps(bank,ok,after){var g=[].slice.call(main.querySelectorAll('.gap')),sel=0,val=g.map(function(){return''}),msg=$('gm');
  function draw(){g.forEach(function(e,i){e.textContent=val[i]||' ';e.classList.toggle('sel',i===sel)});on('.bank .b',function(b){val[sel]=b.textContent;g[sel].classList.remove('try','good');var n=val.indexOf('');if(n>=0)sel=n;draw()});
    [].forEach.call(main.querySelectorAll('.bank .b'),function(b){b.disabled=val.indexOf(b.textContent)>=0})}
  g.forEach(function(e,i){e.setAttribute('aria-label','Blank '+(i+1));e.onclick=function(){val[i]='';e.classList.remove('try','good');sel=i;draw()}});
  $('check').onclick=function(){if(val.indexOf('')>=0){msg.textContent='Fill in all the blanks first.';return}var bad=0;val.forEach(function(v,i){var y=ok[i].indexOf(v)>=0;if(!y)bad++;g[i].classList.toggle('good',y);g[i].classList.toggle('try',!y)});
    msg.textContent=bad?'Good work. Tap the yellow ones and try again.':'Well done! All correct.';if(!bad&&after)after()};draw()}
function gapHtml(t,n){return esc(t).replace(/\{\d\}/g,function(){return '<button class="gap"></button>'})}
function bank(w){return '<div class="bank">'+w.map(function(x){return '<button class="b">'+esc(x)+'</button>'}).join('')+'</div>'}
function note(k,ph,rows){return '<textarea rows="'+(rows||2)+'" data-k="'+k+'" aria-label="'+esc(ph)+'" placeholder="'+esc(ph)+'">'+esc(st.notes[k]||'')+'</textarea>'}
function notes(){[].forEach.call(main.querySelectorAll('textarea[data-k]'),function(t){t.oninput=function(){st.notes[t.dataset.k]=t.value;save()}})}

var BUILD=[
function(){return[
 {html:'<h1>What do you see?</h1>'+pic('theme','A father and daughter doing nine everyday activities')+'<p>Look at the picture. Say the English words you know.</p>'},
 {html:'<h1>Listen and repeat.</h1>'+pic('theme-words','The same picture with a word for each activity')+'<div class="grid">'+L.themeWords.map(function(w,i){return '<button class="b tw">'+(i+1)+'. '+w+'</button>'}).join('')+'</div>',run:function(){on('.tw',function(e,i){say([L.themeWords[i]],[e])})}}]},
function(){return L.vocab.map(function(v,i){return{html:'<h1>Listen and repeat.</h1>'+pic('v'+(i+1),v[1],'v')+'<p class="big w">'+v[0]+'</p><p class="line">'+v[1]+'</p>'+speak([v[0],v[1]])+'<p class="soft">Word '+(i+1)+' of 12</p>'}}).concat([
 {html:'<h1>Listen and repeat.</h1><table><tr><th>Subject</th><th>to be</th><th>verb + ing</th></tr>'+L.grammarRows.map(function(r){return '<tr><td>'+r.join('</td><td>')+'</td></tr>'}).join('')+'</table>'+L.grammarSay.map(function(g){return '<button class="b gs">'+g+'</button>'}).join(''),run:function(){on('.gs',function(e,i){say([L.grammarSay[i]],[e])})}}])},
function(){var lines=L.talk.map(function(t){return plain(t[1])});
 var body=L.talk.map(function(t){return '<button class="turn '+t[0]+'"><b>'+t[0]+':</b> '+hi(t[1])+'</button>'}).join('');
 return[{html:'<h1>Listen and repeat.</h1><button class="b go" id="all">Listen to it all</button>'+body+'<p class="soft">Tap a line to hear it again.</p>',run:function(){var t=main.querySelectorAll('.turn');$('all').onclick=function(){say(lines,t)};on('.turn',function(e,i){say([lines[i]],[e])})}},
 {html:'<h1>Now you talk.</h1><p>Choose a person. The phone says the other part.</p><div class="row"><button class="b who">I am A</button><button class="b who">I am B</button></div><div id="turns"></div><p class="msg" id="tm" role="status"></p><button class="b go" id="said" hidden>I said it</button><p class="soft">You can change the blue words to your own words.</p>',run:function(){
   on('.who',function(e,w){on('.who',function(){});[].forEach.call(main.querySelectorAll('.who'),function(b,j){b.classList.toggle('on',j===w);b.onclick=function(){begin(j)}});begin(w)});
   var run=0;function begin(w){var my=++run,i=0;stop();[].forEach.call(main.querySelectorAll('.who'),function(b,j){b.classList.toggle('on',j===w);b.onclick=function(){begin(j)}});$('turns').innerHTML='';
     (function go(){if(my!==run||!$('turns'))return;if(i>=L.talk.length){$('tm').textContent='Well done! Try the other person.';$('said').hidden=true;return}
       var t=L.talk[i],mine=(t[0]==='A')===(w===0);$('turns').insertAdjacentHTML('beforeend','<div class="turn '+t[0]+(mine?' play':'')+'"><b>'+t[0]+':</b> '+hi(t[1])+'</div>');
       var el=$('turns').lastChild;el.scrollIntoView({block:'center',behavior:'smooth'});
       if(mine){$('tm').textContent='Your turn. Say it.';$('said').hidden=false;$('said').onclick=function(){el.classList.remove('play');i++;go()}}
       else{$('tm').textContent='Listen.';$('said').hidden=true;var k=i;i++;say([lines[k]],[el]).then(function(ok){if(ok)go()})}})()}}}]},
function(){return L.sounds.map(function(s){return{html:'<h1>Listen and repeat.</h1><p class="big">The sound <span class="w">'+s.name+'</span></p><button class="b go" id="all">Listen to all</button>'+s.words.map(function(w){return '<button class="b pw line">'+(s.name==='/bl/'?'<span class="w">bl</span>'+w.slice(2):w.slice(0,-3)+'<span class="w">ing</span>')+'</button>'}).join('')+'<h2>Now you say them all.</h2>'+speak(s.words),run:function(){$('all').onclick=function(){say(s.words,main.querySelectorAll('.pw'))};on('.pw',function(e,i){say([s.words[i]],[e])})}}}).concat(
 L.soundSentences.map(function(t){return{html:'<h1>Listen and repeat.</h1><p class="line big">'+t+'</p>'+speak(t)}}),
 L.stress.map(function(g){return{html:'<h1>Hum the beat.</h1><p>The big line is higher, longer and louder.</p><div class="card"><div class="beat">'+g.beat.split('').map(function(b){return '<i class="'+b+'"></i>'}).join('')+'</div></div><button class="b go" id="hum">Hear the beat</button>'+g.words.map(function(w){return '<button class="b pw line">'+w+'</button>'}).join('')+'<p>Hum it. Clap it. Then say the word.</p>',run:function(){$('hum').onclick=function(){hum(g.beat)};on('.pw',function(e,i){say([g.words[i]],[e])})}}}))},
function(){return[
 {html:'<h1>Your language first.</h1><p>Hear this story in your own language before you read it in English.</p><p class="big">'+L.refs+'</p><button class="b lg">Bemba</button><button class="b lg">Nyanja</button><p class="msg" id="lm" role="status"></p><p>You can also read it in your own Bible now.</p>',run:function(){on('.lg',function(e){$('lm').textContent='The '+e.textContent+' recording will play here. We are waiting for permission to add it.'})}}]
 .concat(L.story.map(function(p,n){return{html:pic(L.storyPics[n],'Bible picture for this part of the story')+'<div id="tx">'+p.map(function(t){return '<button class="say line">'+esc(t)+'</button>'}).join('')+'</div><button class="b go" id="all" style="margin-top:12px">Listen</button><button class="b" id="hd">Hide the words</button><p class="soft">Tap a sentence to hear it again. Page '+(n+1)+' of '+L.story.length+'</p>',run:function(){
   $('all').onclick=function(){say(p,main.querySelectorAll('.say'))};on('.say',function(e,i){say([p[i]],[e])});$('hd').onclick=function(){var h=$('tx').classList.toggle('hide');this.textContent=h?'Show the words':'Hide the words'}}}}),
 L.questions.map(function(q,n){return{html:'<h1>Answer the questions.</h1><p class="line big">'+(n+1)+'. '+q.q+'</p><button class="b small" id="hear" style="margin-bottom:16px">Listen</button>'+(q.a?q.a.map(function(a){return '<button class="b an">'+a+'</button>'}).join('')+'<p class="msg" id="qm" role="status"></p>':'<p>Say your answer, or write it.</p>'+note('q'+n,'Your answer',3)),run:function(){$('hear').onclick=function(){say(q.q)};notes();on('.an',function(e,i){[].forEach.call(main.querySelectorAll('.an'),function(b){b.classList.remove('try')});e.classList.add(i===q.ok?'good':'try');$('qm').textContent=i===q.ok?'Yes, that is right.':'Not that one. Try again, or go back and read the story.'})}}}))},
function(){return[
 {html:'<h1>Listen and fill in the blanks.</h1><button class="b go" id="hear">Listen</button>'+bank(L.blankBank)+'<p class="blanks">'+gapHtml(L.blankText)+'</p><button class="b" id="check">Check</button><p class="msg" id="gm" role="status"></p>',run:function(){$('hear').onclick=function(){say(L.blankSay)};gaps(L.blankBank,L.blankOk)}}]
 .concat(L.doing.map(function(d,i){return{html:'<h1>What are they doing?</h1>'+pic('d'+(i+1),'Someone doing an activity','v')+'<p>Say a sentence.</p><button class="b" id="sw">Show an answer</button><div id="an" hidden><p class="line big">'+d+'</p>'+speak(d)+'</div><p class="soft">Picture '+(i+1)+' of 12</p>',run:function(){$('sw').onclick=function(){$('an').hidden=false;this.hidden=true}}}}),
 [{html:'<h1>Write questions and ask your partner.</h1><p>Ask a friend, or ask your teacher on a call.</p><div class="card g"><p>1. Are you <span class="w">playing now?</span></p><p class="w">No, I am studying.</p></div>'+L.partner.slice(1).map(function(p,i){return '<p style="margin-bottom:4px">'+(i+2)+'. '+p+'</p>'+note('p'+i,'Write your question',1)}).join(''),run:notes}])},
function(){var all=[].concat.apply([],L.song);return[{html:'<h1>Song</h1><p>Hear the words. Then say them, or sing!</p><button class="b go" id="all">Listen to the words</button>'+L.song.map(function(v,i){return '<div class="card '+['','g','y','p',''][i]+'">'+v.map(function(t){return '<button class="say line">'+t+'</button>'}).join('')+'</div>'}).join('')+'<p class="soft">The song’s own music will be added with the program’s recordings.</p>',run:function(){$('all').onclick=function(){say(all,main.querySelectorAll('.say'))};on('.say',function(e,i){say([all[i]],[e])})}}]},
function(){var mix=shuffle(L.order);return[
 {html:'<h1>Homework</h1><div class="card"><p><b>Read the next lesson’s Bible verses in your own language:</b></p><p class="big">'+L.nextRead+'</p></div><h2>Write about your plans for tomorrow.</h2><p class="w">I am eating lunch at my office tomorrow.</p>'+note('plan','I am …',5),run:notes},
 {html:'<h1>Put the sentences in order.</h1><p>Tap what happened first, then next.</p>'+mix.map(function(t){return '<button class="b od" style="text-align:left">'+esc(t)+'</button>'}).join('')+'<p class="msg" id="om" role="status"></p>',run:function(){var n=0;on('.od',function(e){if(e.classList.contains('good'))return;if(e.textContent===L.order[n]){n++;e.textContent=n+'. '+e.textContent;e.classList.remove('try');e.classList.add('good');$('om').textContent=n===L.order.length?'Well done! That is the story.':'Yes. What happened next?'}else{[].forEach.call(main.querySelectorAll('.try'),function(b){b.classList.remove('try')});e.classList.add('try');$('om').textContent='Not yet. Try another one.'}})}}]
 .concat(L.verses.map(function(v,i){return{html:'<h1>Choose one verse to memorize.</h1><div class="card '+['','g','y'][i]+'"><p class="line">'+v[0]+'</p><p><b>'+v[1]+'</b></p></div>'+speak(v[0])+'<p class="soft">Verse '+(i+1)+' of 3. You only need to learn one.</p>'}}),
 [{html:'<h1>Fill in the blanks.</h1>'+bank(L.verbBank)+L.verbs.map(function(v){return '<p class="blanks" style="margin:0">'+gapHtml(v[0])+'</p>'}).join('')+'<button class="b" id="check" style="margin-top:14px">Check</button><p class="msg" id="gm" role="status"></p>',run:function(){gaps(L.verbBank,L.verbs.map(function(v){return[v[1]]}),function(){say(L.verbs.map(function(v){return v[0].replace('{0}',v[1])}))})}},
 {html:'<h1>Now I Can…</h1>'+L.can.map(function(c,i){return '<label class="chk"><input type="checkbox" '+(st.can[i]?'checked':'')+'><span>'+c+'</span></label>'}).join('')+'<p style="margin-top:20px">Well done. Thank God for what you learned today.</p>',run:function(){[].forEach.call(main.querySelectorAll('input'),function(b,i){b.onchange=function(){st.can[i]=b.checked;save()}})}}])}];

/* ---- Start ---- */
function json(u){return fetch(file(u)).then(function(r){if(!r.ok)throw new Error(u);return r.json()})}
Promise.all([json('lesson.json'),json('audio.json')]).then(function(r){L=r[0];A=r[1];st.offline=false;home();
  Object.keys(A).forEach(function(t){fetch(file(A[t])).then(function(r){return r.blob()}).then(function(b){blobs[t]=URL.createObjectURL(b)}).catch(function(){})});
  var native=window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform();
  if(!native&&'serviceWorker' in navigator){navigator.serviceWorker.register('sw.js');navigator.serviceWorker.ready.then(function(){st.offline=true;ready()});if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}
  else{st.offline=!!native;ready()}
}).catch(function(){main.innerHTML='<h1>The lesson did not open.</h1><p>Connect to the internet once, then try again.</p>'});
document.addEventListener('visibilitychange',function(){if(document.hidden){stop();stopRec()}});
})();
