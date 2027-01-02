/* Brings the pictures on the website to life. Every page loads this one file: <script src="/assets/motion.js" defer></script>
   Source: /mnt/project-files/landing-page/motion/motion.js (README.md beside it). No video files and no libraries.
   - Pictures (jpg, png): parts are cut out of the same picture and moved, so there is nothing more to download. See PARTS.
   - Photos without a list of parts get a slow camera move.
   - Drawings inside a page (maps, scenes): the page builders put a class on what moves (m-sway, m-bob ...). See CSS.
   Only what is on the screen moves. A phone set to reduce motion shows still pictures and a button to play them.
   Plain old JavaScript on purpose, so that iPhones that can't update still run it. */
(function(){
var D=document,R=D.documentElement;
if(!D.querySelectorAll||!('animation' in R.style||'webkitAnimation' in R.style))return;

/* ---------- the parts that move, in percent of the picture ----------
   ['cut',x,y,w,h,move,delay,clip]  a piece of the picture (clip: 'o' round, or the corners of a shape)
   ['glow',x,y,size,colour,delay]   light that grows and fades
   ['ring',x,y,size,colour,delay]   a ring that spreads out
   ['go',x,y,size,dx,dy,secs,delay,sx,sy]  a round piece taken from sx,sy that travels by dx,dy
   ['note',x,y,size,colour,delay,lean]     a music note that floats up */
function px(a){return a.map(function(v){return Math.round(v/.096)/100})} // the corners were measured on a 960 pixel copy
function body(a,delay){ // a person, cut out along the outline, who breathes
  var p=px(a),xs=p.filter(function(v,i){return i%2===0}),ys=p.filter(function(v,i){return i%2}),
  x=Math.min.apply(0,xs),y=Math.min.apply(0,ys),w=Math.max.apply(0,xs)-x,h=Math.max.apply(0,ys)-y,c=[];
  for(var i=0;i<p.length;i+=2)c.push(((p[i]-x)/w*100).toFixed(1)+'% '+((p[i+1]-y)/h*100).toFixed(1)+'%');
  return ['cut',x,y,w,h,'breathe',delay,c.join(',')]}
function disc(cx,cy,r,delay,move){return ['cut',cx-r,cy-r,2*r,2*r,move||'pop',delay,'o']}
function flame(x1,y1,x2,y2,delay){return [['cut',x1,y1,x2-x1,y2-y1,'flame',delay,'o'],['glow',(x1+x2)/2,(y1+y2)/2,(y2-y1)*2.6,'255,190,70',delay]]}
function fruits(a){return a.map(function(f,i){return disc(f[0],f[1],f[2],i*.55,'fruit')})}
var TREE=fruits([[31.6,55.9,6],[50,30.2,6],[68.4,55.9,6]]);
function lettered(r){return function(){return r.map(function(f,i){return ['cut',f[0],f[1],f[2],f[3],'fruit',i*.55,'o']})}}
var PARTS={
coach:[body([150,338,235,338,272,380,278,435,255,480,218,495,225,505,290,525,325,600,345,728,35,728,52,610,95,530,160,505,160,492,125,475,102,430,108,380],0),
  body([730,338,812,338,850,380,856,430,835,475,795,495,795,505,850,522,890,560,922,640,925,728,615,728,622,655,615,625,632,570,700,520,745,505,745,490,705,470,684,435,690,380],1.4),
  disc(50,37.7,3.9,0,'fruit'),disc(37.8,49.3,3.9,.55,'fruit'),disc(62.2,49.3,3.9,1.1,'fruit')].concat(flame(18.1,56.6,21.8,64.4,0)),
clay:[body([290,374,345,395,364,440,372,470,345,495,365,515,415,560,418,590,400,605,425,690,432,718,150,718,155,660,175,605,165,585,168,555,215,505,212,480,208,450,220,410,245,385],0),
  body([700,347,765,365,768,410,772,450,745,485,790,515,820,500,865,520,872,555,860,580,850,598,890,630,902,700,898,735,890,757,865,790,815,790,780,780,660,792,575,795,560,770,555,700,560,650,575,625,568,610,575,580,605,570,635,545,680,505,680,490,645,465,636,435,642,400,655,365],1.1),
  ['cut',10.6,19.8,7.2,11.6,'note',0],['cut',16.2,24.8,8.1,11.3,'note',.5],['cut',35.4,29.6,8.9,11,'note',1],['cut',46.6,14.8,6.8,11.7,'note',1.5],
  ['note',33,50,6.5,'#A32A1E',0,1],['note',30,48,5.5,'#6B8846',1.6,-1],['note',34,49,6,'#D49A3A',3.2,1]].concat(flame(11.2,64,15.3,73.2,.3)),
biz:[[126,673],[95,539],[113,402],[179,281],[282,190],[411,141],[549,141],[678,190],[781,281],[847,402],[865,539],[833,673]].map(function(b,i){return disc(b[0]/9.6,b[1]/9.6,6,i*.3,'badge')})
  .concat([body([418,405,545,405,548,500,530,530,500,565,460,565,430,530,414,500],0),['cut',35,73.6,30,7.2,'sign',0]],flame(32.6,57,37,65,.2)),
pneuma:[body([165,272,215,300,222,340,205,375,185,395,235,405,260,470,268,520,250,548,248,600,80,600,75,565,70,520,75,470,90,410,140,392,135,372,112,345,108,310,125,285],0),
  body([800,252,850,275,850,320,855,345,830,375,812,392,870,405,888,470,930,492,938,560,920,578,880,578,880,638,712,638,714,540,692,520,705,440,760,395,748,370,735,340,740,300,770,265],1.3),
  disc(45.4,47.1,4,0),disc(54.5,47.1,4,1.2),
  ['go',28,54,6.4,10,-7,2.8,0,45.4,47.1],['go',62,46.5,6.4,8,5.5,2.8,1.4,45.4,47.1],['go',74,40,6.4,-11,-1.5,2.8,.7,54.5,47.1],['go',50.5,26,6.4,-.5,-9,2.8,2,54.5,47.1],
  ['go',74,76,6.4,-10,12,3.4,.4,45.4,47.1],['go',37,87,6.4,-11,-13,3.4,2.1,45.4,47.1],['go',64,10,6.4,17,12,3.4,1.2,54.5,47.1]],
edu:[['cut',14.2,19.2,25.4,13.2,'sign',0],['ring',27.1,40.6,12,'#A32A1E',0],['ring',27.1,40.6,12,'#A32A1E',1.1],disc(27.1,40.6,6,0),
  ['cut',53.5,10.6,42,48.2,'paper',0,'3% 0%,100% 4%,97% 100%,0% 96%'],['cut',17.3,66.5,65.5,31,'paper',1.2],['glow',50,80,62,'255,214,110',0]],
group:[['glow',49.2,56,46,'255,186,80',0]].concat([[22.5,25.4],[59.8,15.6],[87,43.3],[13,64],[77.5,82.5],[39.6,92.3]].map(function(g,i){return ['glow',g[0],g[1],24,'255,186,80',.6+i*.45]}),
  [[22.5,25.4],[59.8,15.6],[87,43.3],[13,64],[77.5,82.5],[39.6,92.3]].map(function(g,i){return ['go',49.2,54,2.6,g[0]-49.2,g[1]-54,3.6,i*.6,0,0]}),
  [[34.6,33.6,5],[50,30.2,5.4],[67.1,34.4,5.2],[39.1,53.5,4.7],[60.6,52,5.2]].map(function(h,i){return disc(h[0],h[1],h[2],i*.7,'nod')})),
'mark':TREE,'tree':TREE,'icon-192':fruits([[31.2,55.7,6],[49.8,29.7,6],[68.2,55.7,6]]),
'ministry-logo':null,'logo':null,
'clayworks-logo':[['cut',45.6,20,6,14,'flame',0,'o']],
'vessel-logo':[['cut',44.8,8.4,10.4,14.2,'flame',0,'o'],['glow',50,16,36,'255,190,70',0],['cut',23,36.5,18.5,12.5,'bowl',0],['cut',58.8,36.5,18.5,12.5,'bowl',.8],['cut',40,54,20,13.5,'bowl',1.6]],
vessel:[['cut',44.4,5.5,11.2,19,'flame',0,'o'],['glow',50,15,40,'255,190,70',0],['cut',22.5,44,19,17,'bowl',0],['cut',58.8,44,19,17,'bowl',.8],['cut',40,68,20,17.5,'bowl',1.6]],
cimco:[[37,51.5,4.2],[49.9,33.6,4.2],[62.5,51.5,4.2]].map(function(f,i){return disc(f[0],f[1],f[2],i*.55,'fruit')}).concat([['shine']]),
pneuma_coin:[['shine']],
sode:[['cut',28.4,39,8.4,13,'drop',0,'o'],['cut',45.8,31.5,8.4,13.5,'drop',.5,'o'],['cut',62.8,39,8.4,13,'drop',1,'o'],['shine']]};
PARTS['ministry-logo']=PARTS.logo=lettered([[28.4,32.3,9.8,9],[44.6,12.3,10.2,9],[60.9,32.3,10.2,9]])();
var PORTRAIT=lettered([[24,31.7,12,9.2],[43.6,11.1,12,9.2],[63.1,31.7,12,9.2]])(); // the 240 x 320 copy of the logo

var CSS='.mo-w{position:relative;display:block;box-sizing:border-box}.mo-w>.mo-i{position:relative;display:block;width:100%;height:100%}.mo-w img{position:static!important}'
+'.mo-hide{overflow:hidden;-webkit-mask-image:-webkit-radial-gradient(white,black)}.mo-s{position:absolute;left:0;top:0;right:0;bottom:0;display:block;pointer-events:none}.mo-s>mo-b{position:absolute;display:block;background-repeat:no-repeat}'
+'.mo-glow{border-radius:50%;opacity:0}.mo-ring{border-radius:50%;opacity:0;border:2px solid}.mo-note,.mo-go{opacity:0}.mo-go{border-radius:50%}.mo-note svg{display:block;width:100%;height:auto}'
+'.mo-shine{left:2%;top:2%;width:96%;height:96%;border-radius:50%;overflow:hidden}.mo-shine mo-c{position:absolute;top:-10%;left:0;width:34%;height:120%;transform:translateX(-160%) skewX(-18deg);background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.55),rgba(255,255,255,0))}'
+'.m-sway,.m-bob,.m-float,.m-hover,.m-glow,.m-flame,.m-pop,.m-smoke,.m-drop,.m-spin{transform-box:fill-box;transform-origin:50% 50%}.m-sway,.m-bob,.m-flame{transform-origin:50% 100%}'
+'@keyframes mo-breathe{0%,100%{transform:none}50%{transform:scale(1.006,1.024)}}@keyframes mo-nod{0%,60%,100%{transform:none}30%{transform:scale(1.05,1.08)}}'
+'@keyframes mo-fruit{0%,36%,100%{transform:none}14%{transform:scale(1.3)}22%{transform:scale(1.08)}28%{transform:scale(1.16)}}'
+'@keyframes mo-pop{0%,60%,100%{transform:none}25%{transform:scale(1.2)}}@keyframes mo-badge{0%,26%,100%{transform:none}10%{transform:scale(1.2) rotate(-7deg)}18%{transform:scale(1.06) rotate(5deg)}}'
+'@keyframes mo-sign{0%,50%,100%{transform:none}25%{transform:scale(1.06)}}@keyframes mo-paper{0%,100%{transform:none}50%{transform:scale(1.035)}}@keyframes mo-bowl{0%,100%{transform:none}50%{transform:scale(1.07)}}'
+'@keyframes mo-flame{0%,100%{transform:none}20%{transform:scale(1.05,1.16)}38%{transform:scale(1.1,1.04)}60%{transform:scale(1.02,1.22)}80%{transform:scale(1.09,1.08)}}'
+'@keyframes mo-notecut{0%,40%,100%{transform:none}20%{transform:scale(1.2)}}@keyframes mo-drop{0%,45%,100%{transform:none}22%{transform:scale(1.12,1.3)}}'
+'@keyframes mo-glow{0%,100%{opacity:.08;transform:scale(.85)}50%{opacity:.6;transform:scale(1.08)}}@keyframes mo-ring{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(2)}}'
+'@keyframes mo-go{0%{opacity:0;transform:none}18%{opacity:1}82%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y))}}'
+'@keyframes mo-rise{0%{opacity:0;transform:scale(.5)}20%{opacity:1}75%{opacity:.9}100%{opacity:0;transform:translate(var(--x),-420%) rotate(14deg)}}'
+'@keyframes mo-drift{0%{transform:scale(1.01)}100%{transform:scale(1.13) translate(var(--x),var(--y))}}@keyframes mo-turn{0%,100%{transform:perspective(900px) rotateY(-24deg)}50%{transform:perspective(900px) rotateY(24deg)}}'
+'@keyframes mo-shine{0%,30%{transform:translateX(-160%) skewX(-18deg)}75%,100%{transform:translateX(420%) skewX(-18deg)}}@keyframes mo-phone{0%,100%{transform:translateY(0) rotate(-.6deg)}50%{transform:translateY(-9px) rotate(.8deg)}}'
+'@keyframes mo-dot{0%,70%,100%{opacity:1;transform:none}35%{opacity:.55;transform:scale(1.35)}}'
+'@keyframes m-sway{0%,100%{transform:rotate(-2.4deg)}50%{transform:rotate(2.4deg)}}@keyframes m-bob{0%,50%,100%{transform:none}25%{transform:translateY(-3px) scale(1,1.035)}}@keyframes m-float{0%,100%{transform:translateX(-7px)}50%{transform:translateX(9px)}}'
+'@keyframes m-hover{0%,100%{transform:none}50%{transform:translateY(-6px)}}@keyframes m-glow{0%,100%{opacity:1;transform:none}50%{opacity:.45;transform:scale(1.12)}}@keyframes m-pop{0%,40%,100%{transform:none}20%{transform:scale(1.13)}}'
+'@keyframes m-smoke{0%{opacity:0;transform:translateY(8px)}35%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}@keyframes m-drop{0%{opacity:0;transform:translateY(-4px)}30%{opacity:1}100%{opacity:0;transform:translateY(14px)}}'
+'@keyframes m-flow{to{stroke-dashoffset:var(--f,-66px)}}@keyframes m-spin{to{transform:rotate(360deg)}}'
+mv('breathe',4.2)+mv('nod',4.6)+mv('fruit',4.4)+mv('pop',3.4)+mv('badge',4.8)+mv('sign',3.6)+mv('paper',4.6)+mv('bowl',3.6)+mv('flame',1.5)+mv('drop',2.8)
+'.mo-on .mo-c-note{animation:mo-notecut 3s ease-in-out infinite}.mo-on .mo-glow{animation:mo-glow 3.4s ease-in-out infinite}.mo-on .mo-ring{animation:mo-ring 2.2s ease-out infinite}'
+'.mo-on .mo-go{animation:mo-go 3s ease-in-out infinite}.mo-on .mo-note{animation:mo-rise 4.8s ease-out infinite}.mo-on .mo-drift{animation:mo-drift 11s ease-in-out infinite alternate}'
+'.mo-on .mo-turn{animation:mo-turn 6s ease-in-out infinite}.mo-on .mo-shine mo-c{animation:mo-shine 5s ease-in-out infinite}.mo-on.mo-phone{animation:mo-phone 5s ease-in-out infinite}'
+'.m-sway.mo-on{animation:m-sway 5.6s ease-in-out infinite}.m-bob.mo-on{animation:m-bob 3.6s ease-in-out infinite}.m-float.mo-on{animation:m-float 11s ease-in-out infinite}.m-hover.mo-on{animation:m-hover 3.4s ease-in-out infinite}'
+'.m-glow.mo-on{animation:m-glow 3s ease-in-out infinite}.m-flame.mo-on{animation:mo-flame 1.5s ease-in-out infinite}.m-pop.mo-on{animation:m-pop 3.6s ease-in-out infinite}.m-smoke.mo-on{animation:m-smoke 3.4s ease-out infinite}'
+'.m-drop.mo-on{animation:m-drop 1.6s ease-in infinite}.m-flow.mo-on{animation:m-flow 2.6s linear infinite}.m-spin.mo-on{animation:m-spin 24s linear infinite}'
+'.play span.mo-on{position:relative}.play span.mo-on:after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;border-radius:50%;box-shadow:0 0 0 3px #fff;animation:mo-ring 2.2s ease-out infinite}'
+'.mo-play{position:fixed;right:16px;bottom:16px;z-index:9;padding:13px 20px;border:0;border-radius:30px;background:#2B1A10;color:#fff;font:600 17px/1.2 Inter,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.4);cursor:pointer}'
+'.mo-stop{display:block;margin:22px auto 0;padding:12px 16px;min-height:44px;border:0;background:none;color:inherit;font:500 15px/1.3 Inter,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}'
+'@media print{.mo-s,.mo-play,.mo-stop{display:none!important}.mo-drift,.mo-turn{animation:none!important;transform:none!important}}';
function mv(n,s){var o=/breathe|flame|bowl/.test(n)?';transform-origin:50% 100%':n==='drop'?';transform-origin:50% 0':'';return '.mo-on .mo-c-'+n+'{animation:mo-'+n+' '+s+'s ease-in-out infinite'+o+'}'}

var all=[],going=false,wraps=[];
function add(e){all.push(e)}
function el(t,c,p){var e=D.createElement(t);if(c)e.className=c;if(p)p.appendChild(e);return e}
function each(q,f,from){[].forEach.call((from||D).querySelectorAll(q),f)}
function pct(v){return (Math.round(v*1000)/1000)+'%'}
function late(e,d){e.style.animationDelay='-'+(d||0)+'s'}

/* ---------- pictures ---------- */
function name(img){var s=(img.getAttribute('src')||'').split('?')[0],f=s.split('/').pop().replace(/\.\w+$/,'');
  if(s.indexOf('coins/')>-1&&f!=='tree')return f==='vessel-logo'?f:f.replace(/-\d+$/,'').replace(/^pneuma$/,'pneuma_coin');return f}
function piece(p,stage,url,ratio){ // ratio: width of the picture divided by its height
  var k=p[0],e,s;
  if(k==='shine'){e=el('mo-b','mo-shine',stage);el('mo-c','',e);return}
  e=el('mo-b',k==='cut'?'mo-c-'+p[5]:'mo-'+k,stage);s=e.style;
  function box(x,y,w,h){s.left=pct(x);s.top=pct(y);s.width=pct(w);s.height=pct(h)}
  function bg(x,y,w,h){s.backgroundImage='url("'+url+'")';s.backgroundSize=pct(1e4/w)+' '+pct(1e4/h);s.backgroundPosition=pct(x/(100-w)*100)+' '+pct(y/(100-h)*100)}
  function round(x,y,d){box(x-d/2,y-d*ratio/2,d,d*ratio)}
  if(k==='cut'){box(p[1],p[2],p[3],p[4]);bg(p[1],p[2],p[3],p[4]);late(e,p[6]);
    if(p[7]==='o')s.borderRadius='50%';else if(p[7]){s.webkitClipPath=s.clipPath='polygon('+p[7]+')'}}
  else if(k==='glow'){round(p[1],p[2],p[3]);s.background='radial-gradient(closest-side,rgba('+p[4]+',.75),rgba('+p[4]+',0))';late(e,p[5])}
  else if(k==='ring'){round(p[1],p[2],p[3]);s.borderColor=p[4];late(e,p[5])}
  else if(k==='go'){round(p[1],p[2],p[3]);s.setProperty('--x',pct(p[4]/p[3]*100));s.setProperty('--y',pct(p[5]/p[3]*100));
    if(p[8])bg(p[8]-p[3]/2,p[9]-p[3]/2,p[3],p[3]);else{s.background='#FFE9A8';s.boxShadow='0 0 8px 3px rgba(255,214,110,.9)'}
    late(e,p[7]);s.animationDuration=p[6]+'s'}
  else if(k==='note'){box(p[1],p[2],p[3],p[3]*ratio);s.setProperty('--x',p[6]*130+'%');late(e,p[5]);
    e.innerHTML='<svg viewBox="0 0 30 36"><ellipse cx="9" cy="29" rx="8" ry="6" transform="rotate(-18 9 29)" fill="'+p[4]+'"/><path d="M15 28V4L27 10" fill="none" stroke="'+p[4]+'" stroke-width="4"/></svg>'}
}
function fit(w){ // the wrapper takes the place that the picture had in the page
  var b=w.box,i=w.img,s=b.style;w.ok=0;s.cssText='display:contents';i.parentNode.style.display='contents';i.style.margin=w.margin;i.style.width=w.width;
  var c=getComputedStyle(i),r=i.offsetWidth,h=i.offsetHeight,pw=b.parentNode;
  if(!r||!h)return;w.ok=1;var was=i.getBoundingClientRect().top;
  var pc=getComputedStyle(pw),full=pw.clientWidth-parseFloat(pc.paddingLeft)-parseFloat(pc.paddingRight);
  var inl=pc.display==='inline',t={gridColumnStart:c.gridColumnStart,gridColumnEnd:c.gridColumnEnd,gridRowStart:c.gridRowStart,gridRowEnd:c.gridRowEnd,order:c.order,alignSelf:c.alignSelf,justifySelf:c.justifySelf,flex:c.flex,
    marginTop:c.marginTop,marginRight:c.marginRight,marginBottom:c.marginBottom,marginLeft:c.marginLeft},m;
  s.cssText=i.parentNode.style.display='';for(m in t)if(t[m])s[m]=t[m];
  s.width=!inl&&!/flex/.test(pc.display)&&Math.abs(full-r)<2&&!parseFloat(t.marginLeft)?'100%':r+'px';if(inl)s.display=c.display.indexOf('inline')===0?'inline-block':'block';
  s.maxWidth='100%';i.style.margin='0';if(w.width===''&&s.width!=='100%')i.style.width='100%';s.borderRadius=c.borderTopLeftRadius;
  if(/grid/.test(pc.display)){s.alignSelf='start';var off=was-b.getBoundingClientRect().top;if(Math.abs(off)>1)s.top=off+'px'}
  // a picture that is cropped to its frame keeps its parts in the right place
  if(w.stage&&c.objectFit==='cover'){var a=w.ratio,f=r/h,S=w.stage.style;
    if(f>a){S.top=S.bottom=pct((1-f/a)*50);S.left=S.right='0'}else{S.left=S.right=pct((1-a/f)*50);S.top=S.bottom='0'}}
}
function picture(img){
  if(img._mo)return;img._mo=1;
  var n=name(img),src=img.getAttribute('src')||'',p=PARTS[n],coin=src.indexOf('coins/')>-1&&/^(cimco|sode|pneuma_coin)$/.test(n);
  if(/move-|draw-/.test(src)||img.parentNode.querySelector('.mv')||img.parentNode.nodeName==='PICTURE')return;
  if(/shots/.test(img.parentNode.className)){img.classList.add('mo-phone');late(img,all.length%2*2);add(img);return}
  if(/^(coach|clay|biz|pneuma|edu|group)$/.test(n)&&!/assets\//.test(src))p=null;var photo=!p&&/\.jpe?g|img\/\w+\.svg/.test(src);if(!p&&!photo)return;
  function ready(){
    if(!img.naturalWidth||!img.parentNode)return;
    var ratio=img.naturalWidth/img.naturalHeight,b=D.createElement('mo-b'),i=el('mo-b','mo-i',b),w={box:b,img:img,ratio:ratio,margin:img.style.margin,width:img.style.width};
    b.className='mo-w'+(photo||/^(coach|clay|biz|pneuma|edu|group)$/.test(n)?' mo-hide':'');
    img.parentNode.insertBefore(b,img);i.appendChild(img);
    if(photo){var k=wraps.length%4;img.classList.add('mo-drift');img.style.setProperty('--x',[-3,3,2.5,-2.5][k]+'%');img.style.setProperty('--y',[2,-2,3,-3][k]+'%');late(img,k*2)}
    else{w.stage=el('mo-b','mo-s',i);if(n==='ministry-logo'&&ratio<.8)p=PORTRAIT;
      p.forEach(function(q){piece(q,w.stage,img.currentSrc||img.src,ratio)});if(coin){i.className+=' mo-turn';late(i,wraps.length*.8)}}
    wraps.push(w);fit(w);add(b);look()}
  if(img.complete&&img.naturalWidth)ready();else img.addEventListener('load',ready,{once:true})
}

/* ---------- drawings in the page ---------- */
function drawings(){
  var n=0;each('[class*="m-"]',function(e){if(e.ownerSVGElement&&/(^| )m-/.test(e.getAttribute('class'))){late(e,(n++*.83)%5.3);var y=e.parentNode;while(y&&y.nodeName!=='symbol'&&y.nodeName!=='svg')y=y.parentNode;if(y&&y.nodeName==='symbol'){e._use=[];each('use[href="#'+y.id+'"]',function(u){e._use.push(u.ownerSVGElement)})}add(e)}});
  each('.bdg',function(e,i){e.classList.add('m-pop');late(e,3.6-i*.3);add(e)});
  each('.play span',add)}

/* ---------- only what is on the screen moves ---------- */
var due=0;
function look(){due=0;var H=window.innerHeight,i,e,r,on;wraps.forEach(function(w){if(!w.ok&&w.box.parentNode&&w.box.parentNode.offsetWidth)fit(w)});
  for(i=0;i<all.length;i++){e=all[i];on=going&&(e._use||[e]).some(function(q){r=q.getBoundingClientRect();return r.width+r.height>0&&r.bottom>-30&&r.top<H+30});if(on!==!!e._on){e._on=on;e.classList[on?'add':'remove']('mo-on')}}
  if(!going)each('.mvi svg,svg.map',function(s){if(s.pauseAnimations)s.pauseAnimations()})}
function soon(){if(!due)due=setTimeout(look,120)}
function go(v){going=v;if(v)each('.mvi svg,svg.map',function(s){if(s.unpauseAnimations)s.unpauseAnimations()});look();if(stop)stop.textContent=v?'Pause the moving pictures':'Play the moving pictures'}

var stop,css=el('style');css.textContent=CSS;D.head.appendChild(css);
each('img',picture);drawings();
if(all.length||D.querySelector('.hero img')){
  var foot=D.querySelector('footer .in')||D.querySelector('footer');
  if(foot){stop=el('button','mo-stop');if(/flex/.test(getComputedStyle(foot).display))foot.parentNode.insertBefore(stop,foot.nextSibling);else foot.appendChild(stop);stop.type='button';stop.onclick=function(){var b=D.querySelector('.mo-play');if(b)b.parentNode.removeChild(b);go(!going)}}
  addEventListener('scroll',soon,{passive:true});addEventListener('load',soon);D.addEventListener('click',function(){setTimeout(look,60);setTimeout(look,500)});addEventListener('hashchange',soon);
  var width=innerWidth;addEventListener('resize',function(){if(innerWidth!==width){width=innerWidth;wraps.forEach(fit)}soon()});
  addEventListener('toggle',function(){wraps.forEach(fit);soon()},true);
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){
    go(false);var old=D.querySelector('.playall'),b=old||el('button','mo-play',D.body);if(!old)b.textContent='Play the moving pictures';
    b.addEventListener('click',function(){if(!old&&b.parentNode)b.parentNode.removeChild(b);go(true)})
  }else go(true)}
// a page that draws itself again (the quest game) gets its new pictures moving too
if(window.MutationObserver&&D.querySelector('[data-motion-again]'))new MutationObserver(function(){each('img',picture);soon()}).observe(D.body,{childList:true,subtree:true});
})();
