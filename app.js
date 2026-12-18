/* Motor de mini apps v4-video (adaptado 2026-12-18 para el negocio de Maribel: video por lección, precio por moneda, sin IA).
   Base: motor v4 (2026-12-16). Basado en apps reales: pantalla «Hoy» (Headspace/Noom), racha con
   congelador e hitos (Duolingo), plan armado con las respuestas (BetterMe/Liven), camino de niveles y sellos (Woofz),
   lecciones en tarjetas con minutos y mini test (Noom/Blinkist), rutinas (Fabulous), anillos (Apple Fitness).
   No se edita por producto: todo sale de data.js (window.APP). */
(function(){
'use strict';
var A=window.APP,T=A.txt,$=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var KEY='app:'+A.slug,Q0=location.search,H0=location.hash.slice(1);
var S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
S=S||{};['done','chk','clicks','keys','tool','days','badges','quiz','prof','fav'].forEach(function(k){S[k]=S[k]||{}});
var now=Date.now();S.first=S.first||now;S.opens=(S.opens||0)+1;S.last=now;if(S.frz==null)S.frz=2;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}

/* ---------- llaves de upsells (?k=<id>.<llave>), resultado del quiz (?r=<test>.<resultado>) y nombre (?n=) ---------- */
(function(){var m=(Q0+'&'+location.hash).match(/[?&#]k=[a-z0-9-]+\.[A-Za-z0-9]{6,}/g)||[];
 m.forEach(function(x){var p=x.replace(/^.*k=/,'').split('.');if(A.upsells.some(function(u){return u.id===p[0]}))S.keys[p[0]]=p[1]});
 var r=Q0.match(/[?&]r=([a-z0-9-]+)\.([a-z0-9-]+)/i);
 if(r)(A.tools||[]).forEach(function(t){if(t.id===r[1]&&t.type==='test')t.results.forEach(function(x,i){if(x.id===r[2]){S.tool[t.id]={res:i,q:t.questions.length,from:'quiz'};S.prof.result=x.id}})});
 var n=Q0.match(/[?&]n=([^&]{1,40})/);if(n&&!S.prof.name){try{S.prof.name=decodeURIComponent(n[1]).replace(/[<>"]/g,'')}catch(e){}}
 if((m.length||r||n)&&history.replaceState)history.replaceState(null,'',location.pathname+location.hash.replace(/[&#]?k=[^&]*/,''));})();

/* ---------- fechas, racha y congelador (Duolingo: 1 lección alcanza para sumar el día) ---------- */
function dkey(t){var d=new Date(t);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
var TODAY=dkey(now),YEST=dkey(now-864e5);
function active(k){var d=S.days[k];return !!(d&&(d.l||d.f))}
(function(){var y2=dkey(now-2*864e5);if(!active(YEST)&&active(y2)&&S.frz>0&&S.lastFrz!==YEST){S.days[YEST]={f:1};S.frz--;S.lastFrz=YEST;S.usedFrz=1}})();
function streak(){var n=0,t=now;if(!active(TODAY))t-=864e5;while(active(dkey(t))){n++;t-=864e5}return n}
function best(){return Math.max(S.best||0,streak())}
function mark(){var d=S.days[TODAY]=S.days[TODAY]||{};d.l=(d.l||0)+1;var s=streak();if(s>(S.best||0))S.best=s;
 if(d.l===1){var ms=A.milestones||[3,7,14,21,30,60,100];if(ms.indexOf(s)>-1){celebrate(true);setTimeout(function(){sheet(sheetStreak(s,true))},400)}else celebrate()}else celebrate()}
var dayNo=Math.floor((new Date(TODAY)-new Date(dkey(S.first)))/864e5);

/* ---------- datos ---------- */
var MODS=A.modules.slice(),TOOLS=(A.tools||[]).slice();
function allItems(){var r=[];MODS.forEach(function(m){m.items.forEach(function(x){x._m=m;r.push(x)})});return r}
var IT=allItems();
function owned(u){return !!(S.keys[u.id]&&window.APP_U&&window.APP_U[S.keys[u.id]])}
function item(id){return IT.filter(function(x){return String(x.id)===String(id)})[0]}
function tool(id){return TOOLS.filter(function(t){return t.id===id})[0]}
function dn(){return IT.filter(function(x){return S.done[x.id]}).length}
function pct(){return IT.length?Math.round(dn()/IT.length*100):0}
function nm(s){var n=S.prof.name||T.friend||'';s=String(s||'');if(n)return s.replace(/\{name\}/g,n);s=s.replace(/\s*,\s*\{name\}/g,'').replace(/\{name\}\s*,\s*/g,'').replace(/\{name\}\s*/g,'');return s.charAt(0).toUpperCase()+s.slice(1)}
function plan(){var id=S.prof.plan||A.plan;var p=id?tool(id):null;return p||TOOLS.filter(function(t){return t.type==='plan'})[0]}

/* ---------- utilidades ---------- */
var IC={home:'<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
 path:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h6.5a3.5 3.5 0 0 0 0-7h-5a3.5 3.5 0 0 1 0-7H16"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 tool:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
 gift:'<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8S10 3 7.5 3.5 7 8 12 8zm0 0s2-5 4.5-4.5S17 8 12 8z"/>',
 me:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',back:'<path d="M19 12H5m6-6-6 6 6 6"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4"/>',
 calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
 quiz:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 fire:'<path d="M12 22c4 0 7-2.8 7-6.8 0-3.4-2.3-5.6-3.8-7.3-.4 1.8-1.4 3-2.7 3.6.3-3.4-1.2-6.6-4.5-8.5.3 3-1.2 5-2.8 6.8C3.8 11.4 5 13.5 5 15.2 5 19.2 8 22 12 22z"/>',
 snow:'<path d="M12 2v20M4.9 7l14.2 10M4.9 17 19.1 7M9 4l3 2 3-2M9 20l3-2 3 2"/>',
 play:'<path d="M7 4.5v15l12.5-7.5z"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
 heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
 text:'<path d="M4 7V5h12v2M10 5v14M7 19h6M14 12v-1h6v1M17 11v8M15.5 19h3"/>',
 share:'<path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
 dots:'<circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>',
 save:'<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
 moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>'};
var TOOLIC={checklist:'check',calc:'calc',plan:'cal',test:'quiz',routine:'sun'};
function ic(n,c){return '<svg class="ic '+(n==='arrow'||n==='back'?'flip ':'')+(c||'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(IC[n]||IC.star)+'</svg>'}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function img(src,cls,alt,eager){if(!src)return '';return '<img class="'+(cls||'')+'" src="img/'+src+'.webp" alt="'+esc(alt||'')+'"'+(eager?'':' loading="lazy"')+' decoding="async">'}
function st(i){return ' style="--i:'+i+'"'}
function buzz(n){try{if(navigator.vibrate)navigator.vibrate(n||12)}catch(e){}}
function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('on')},1900)}
function upLink(u){var b=u.url||A.store_url||'#';return b+(b.indexOf('?')>-1?'&':'?')+'utm_source=app&utm_medium=owned&utm_campaign='+encodeURIComponent(A.slug)+'&utm_content='+encodeURIComponent(u.id)}
var CUR=(function(){var q=Q0.match(/[?&]c=([A-Za-z]{3})/);if(q)S.cur=q[1].toUpperCase();if(S.cur&&(!A.currencies||A.currencies.indexOf(S.cur)>-1))return S.cur;
 var z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}var m=A.currency_tz||{},bk='';
 Object.keys(m).forEach(function(k){if(z.indexOf(k)===0&&k.length>bk.length)bk=k});if(bk)return m[bk];if(z)return A.currency_default||'USD';
 var l=((navigator.language||'').split('-')[1]||'').toUpperCase(),ml=A.currency_region||{};return ml[l]||A.currency_default||'USD'})();
function upPrice(u){var d=A.currency_default||'USD',p=u.prices&&(u.prices[CUR]||u.prices[d]);return p?{p:p[0],o:p[1]}:{p:u.price,o:u.old}}
function mins(x){return x.min||(x.dur?Math.max(1,Math.round(x.dur/60)):1)}
function fdur(s){s=Math.round(s);return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}
function lab(x){return x.dur?fdur(x.dur):mins(x)+' min'}
function hasVid(x){return !!(x.video&&x.video.src)}
function rings(vals,sz){var h='<svg class="rings" width="'+sz+'" height="'+sz+'" viewBox="0 0 '+sz+' '+sz+'">',w=sz*.1;
 vals.forEach(function(v,i){var r=sz/2-w/2-i*(w+3),c=2*Math.PI*r;h+='<circle cx="'+sz/2+'" cy="'+sz/2+'" r="'+r+'" class="rb rb'+i+'" stroke-width="'+w+'"/><circle cx="'+sz/2+'" cy="'+sz/2+'" r="'+r+'" class="rf rf'+i+'" stroke-width="'+w+'" stroke-dasharray="'+c+'" stroke-dashoffset="'+c+'" data-off="'+(c*(1-Math.min(1,v)))+'"/>'});
 return h+'</svg>'}

/* ---------- confeti ---------- */
function celebrate(big){buzz(big?[20,40,20]:15);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 var c=document.createElement('canvas'),x=c.getContext('2d'),W=c.width=innerWidth,Hh=c.height=innerHeight,cs=getComputedStyle(document.documentElement);
 c.className='confetti';document.body.appendChild(c);var col=['--a','--p','--ok','--a2'].map(function(v){return cs.getPropertyValue(v).trim()||'#f90'});
 var P=[],n=big?160:70;for(var i=0;i<n;i++)P.push({x:W/2+(Math.random()-.5)*W*.3,y:Hh*.35,vx:(Math.random()-.5)*12,vy:-Math.random()*14-4,r:Math.random()*6+4,c:col[i%4],a:Math.random()*6,s:(Math.random()-.5)*.3});
 var t0=performance.now();(function f(t){x.clearRect(0,0,W,Hh);var e=(t-t0)/1000;P.forEach(function(p){p.vy+=.45;p.x+=p.vx;p.y+=p.vy;p.a+=p.s;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.globalAlpha=Math.max(0,1-e/2.2);x.fillRect(-p.r/2,-p.r/2,p.r,p.r*.6);x.restore()});
  if(e<2.2)requestAnimationFrame(f);else c.remove()})(t0)}

/* ---------- hoja que sube desde abajo ---------- */
function sheet(html){var s=$('#sheet');s.innerHTML='<div class="sh-bg" data-close></div><div class="sh-card" role="dialog"><span class="grab"></span>'+html+'</div>';s.hidden=false;requestAnimationFrame(function(){requestAnimationFrame(function(){s.classList.add('on')})})}
function closeSheet(){var s=$('#sheet');s.classList.remove('on');setTimeout(function(){s.hidden=true;s.innerHTML=''},300)}
function sheetStreak(n,isNew){return '<div class="c"><div class="bigfire">'+ic('fire')+'<b>'+n+'</b></div><h2>'+esc(isNew?T.streakHit.replace('{n}',n):T.streakT)+'</h2><p class="mut">'+esc(T.streakSub)+'</p>'+
 '<div class="week">'+weekDots()+'</div><p class="frz">'+ic('snow')+esc(T.freezes.replace('{n}',S.frz))+'</p><button class="btn wide" data-close>'+esc(T.keepGoing)+'</button></div>'}
function weekDots(){var h='';for(var i=6;i>=0;i--){var t=now-i*864e5,k=dkey(t),d=S.days[k];h+='<span class="wd'+(d&&d.l?' on':d&&d.f?' fz':'')+(k===TODAY?' td':'')+'"><i>'+(d&&d.f?ic('snow'):d&&d.l?ic('check'):'')+'</i><small>'+new Date(t).toLocaleDateString(A.lang,{weekday:'narrow'})+'</small></span>'}return h}

/* ---------- contenido de upsells (u/<llave>.js) ---------- */
window.APP_U=window.APP_U||{};
function loadOwned(cb){var pend=A.upsells.filter(function(u){return S.keys[u.id]&&!window.APP_U[S.keys[u.id]]});
 if(!pend.length){merge();cb();return}var n=pend.length;
 pend.forEach(function(u){var s=document.createElement('script');s.src='u/'+S.keys[u.id]+'.js';var fin=function(){if(--n===0){merge();cb()}};
  s.addEventListener('error',function(){delete S.keys[u.id];save()});s.addEventListener('load',fin);s.addEventListener('error',fin);document.head.appendChild(s)})}
function merge(){A.upsells.forEach(function(u){var c=S.keys[u.id]&&window.APP_U[S.keys[u.id]];if(!c||u._merged)return;u._merged=1;
 (c.modules||[]).forEach(function(m){m.extra=u.id;MODS.push(m)});(c.tools||[]).forEach(function(t){t.extra=u.id;TOOLS.push(t)})});IT=allItems()}

/* ---------- sellos ---------- */
function badges(){var b=[];
 b.push({id:'first',t:T.bFirst,ok:dn()>=1,ic:'star'});
 MODS.forEach(function(m){b.push({id:'m-'+m.id,t:m.t,ok:m.items.every(function(x){return S.done[x.id]}),img:m.img})});
 (A.milestones||[3,7,14,21,30]).slice(0,4).forEach(function(n){b.push({id:'s'+n,t:T.bStreak.replace('{n}',n),ok:best()>=n,ic:'fire'})});
 TOOLS.filter(function(t){return t.type==='test'}).forEach(function(t){b.push({id:'t-'+t.id,t:t.t,ok:!!(S.tool[t.id]&&S.tool[t.id].res!=null),ic:'quiz'})});
 b.push({id:'all',t:T.bAll,ok:pct()===100,ic:'heart'});return b}
function checkBadges(quiet){var nw=badges().filter(function(b){return b.ok&&!S.badges[b.id]});nw.forEach(function(b){S.badges[b.id]=TODAY});save();
 if(nw.length&&S.welcomed&&!quiet){setTimeout(function(){sheet('<div class="c">'+(nw[0].img?img(nw[0].img,'bimg'):'<div class="bico">'+ic(nw[0].ic)+'</div>')+'<span class="pill">'+esc(T.newBadge)+'</span><h2>'+esc(nw[0].t)+'</h2><button class="btn wide" data-tab="me" data-close>'+esc(T.seeBadges)+'</button></div>');celebrate(true)},700)}}

/* ---------- bienvenida + preguntas iniciales ---------- */
var OB=A.onboarding||{},obStep=0,obQ=(OB.questions||[]);
function welcome(){var w=$('#welcome');if(S.welcomed){w.remove();return}w.hidden=false;document.body.classList.add('lock');obRender()}
function obRender(){var w=$('#welcome'),h;
 var total=1+(OB.ask_name?1:0)+obQ.length+1,dots='<div class="obdots">'+Array.apply(null,Array(total)).map(function(_,i){return '<i class="'+(i<=obStep?'on':'')+'"></i>'}).join('')+'</div>';
 var qi=obStep-1-(OB.ask_name?1:0);
 if(obStep===0)h='<div class="wimg">'+img(A.hero,'',A.name,true)+'</div><div class="wbody">'+dots+'<span class="pill">'+esc(T.wTag)+'</span><h1>'+esc(nm(T.wTitle))+'</h1><p class="lead">'+esc(T.wSub)+'</p><ol class="steps">'+T.wSteps.map(function(s,i){return '<li'+st(i+2)+'><span>'+(i+1)+'</span>'+esc(s)+'</li>'}).join('')+'</ol><button class="btn wide stick" data-ob="next">'+esc(T.wCta)+ic('arrow')+'</button></div>';
 else if(OB.ask_name&&obStep===1)h='<div class="wbody pad">'+dots+'<h1>'+esc(T.askName)+'</h1><p class="lead">'+esc(T.askNameSub)+'</p><input class="big-in" id="obname" maxlength="30" autocomplete="given-name" value="'+esc(S.prof.name||'')+'" placeholder="'+esc(T.namePh)+'"><button class="btn wide stick" data-ob="name">'+esc(T.next)+ic('arrow')+'</button><button class="lnk c wide" data-ob="skip">'+esc(T.skip)+'</button></div>';
 else if(qi>=0&&qi<obQ.length){var q=obQ[qi];h='<div class="wbody pad">'+dots+'<p class="kick">'+(qi+1)+' / '+obQ.length+'</p><h1>'+esc(nm(q.t))+'</h1>'+(q.d?'<p class="lead">'+esc(q.d)+'</p>':'')+'<div class="opts">'+q.options.map(function(o,i){return '<button class="opt'+(S.prof[q.id]===o.v?' sel':'')+'" data-obans="'+i+'"'+st(i)+'>'+(o.e?'<span class="oe">'+esc(o.e)+'</span>':'')+esc(o.t)+'</button>'}).join('')+'</div></div>'}
 else{var p=plan();h='<div class="wbody pad">'+dots+'<div class="ready">'+rings([1,1,1],120)+'</div><span class="pill">'+esc(T.readyTag)+'</span><h1>'+esc(nm(T.readyT))+'</h1><p class="lead">'+esc(nm(p?T.readySub.replace('{plan}',p.t).replace('{days}',p.days.length):T.wSub))+'</p>'+
  (obQ.length?'<ul class="summ">'+obQ.map(function(q){var o=q.options.filter(function(o){return o.v===S.prof[q.id]})[0];return o?'<li>'+ic('check')+'<span><small>'+esc(q.short||q.t)+'</small>'+esc(o.t)+'</span></li>':''}).join('')+'</ul>':'')+
  '<button class="btn wide stick" data-ob="go">'+esc(T.startPlan)+ic('arrow')+'</button></div>'}
 w.innerHTML=h;w.scrollTop=0;requestAnimationFrame(function(){requestAnimationFrame(function(){$$('#welcome .rf').forEach(function(c){c.style.strokeDashoffset=c.dataset.off})})});
 var ni=$('#obname');if(ni)setTimeout(function(){ni.focus()},300)}
function obNext(){obStep++;obRender()}
function obDone(){S.welcomed=1;save();var w=$('#welcome');w.classList.add('out');document.body.classList.remove('lock');tab='home';render();setTimeout(function(){w.remove();installAsk()},450)}

/* ---------- instalar: se pide ANTES de que avance (en iPhone el progreso no pasa de Safari a la app) ---------- */
var dp=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e});
var standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function installAsk(force){if(standalone||(!force&&(S.instAsk||0)>=2))return;S.instAsk=(S.instAsk||0)+1;save();
 sheet('<div class="c"><div class="appic">'+img(A.icon||A.hero,'',A.name)+'</div><h2>'+esc(T.instT)+'</h2><p class="mut">'+esc(T.instSub)+'</p>'+
 (ios?'<ol class="inst"><li><span>1</span>'+esc(T.instIos1)+' '+ic('share')+'</li><li><span>2</span>'+esc(T.instIos2)+'</li><li><span>3</span>'+esc(T.instIos3)+'</li></ol>':
  (dp?'':'<ol class="inst"><li><span>1</span>'+esc(T.instAnd1)+' '+ic('dots')+'</li><li><span>2</span>'+esc(T.instAnd2)+'</li></ol>'))+
 (dp?'<button class="btn wide" data-inst>'+esc(T.instBtn)+'</button>':'')+'<button class="lnk c wide" data-close>'+esc(T.later)+'</button></div>')}

/* ---------- vistas ---------- */
var view=$('#view'),tab='home',open=null,openTool=null;
function todayPlan(){var p=plan();if(!p)return null;var i=Math.min(dayNo,p.days.length-1);return {p:p,i:i,d:p.days[i]}}
function nextItem(){var g=S.prof.go&&item(S.prof.go);if(g&&!S.done[g.id])return g;return IT.filter(function(x){return !S.done[x.id]})[0]}
function greet(){var hr=new Date().getHours();return hr<12?T.gMorning:hr<19?T.gAfternoon:T.gEvening}
function home(){
 var tp=todayPlan(),nx=nextItem(),sv=streak(),td=S.days[TODAY]||{},goal=A.daily_goal||1;
 var tasks=[];if(tp){(tp.d.lessons||[]).forEach(function(id){var x=item(id);if(x)tasks.push({k:'l',x:x,ok:!!S.done[x.id]})});if(tp.d.tool&&tool(tp.d.tool))tasks.push({k:'t',x:tool(tp.d.tool),ok:!!(S.tool[tp.p.id]||{})[tp.i]})}
 if(!tasks.length&&nx)tasks.push({k:'l',x:nx,ok:false});
 var okN=tasks.filter(function(t){return t.ok}).length,dayOk=tp&&(S.tool[tp.p.id]||{})[tp.i];
 var h='<section class="hello"'+st(0)+'><div><p class="kick">'+esc(greet())+'</p><h1>'+esc(S.prof.name?nm(T.hiName):A.name)+'</h1><p class="mut">'+(tp?esc(T.day)+' '+(tp.i+1)+' / '+tp.p.days.length+' · ':'')+pct()+'% '+esc(T.ofCourse)+'</p></div>'+
  '<button class="streak'+(active(TODAY)?' lit':'')+'" data-streak aria-label="'+esc(T.streakT)+'">'+ic('fire')+'<b>'+sv+'</b></button></section>';
 if(S.usedFrz){h+='<div class="card frzmsg"'+st(1)+'>'+ic('snow')+'<span>'+esc(T.frzUsed)+'</span></div>';S.usedFrz=0;save()}
 h+='<section class="today-card"'+st(1)+'><div class="tch"><div><small>'+esc(T.today)+(tp?' · '+esc(T.day)+' '+(tp.i+1):'')+'</small><h2>'+esc(tp?nm(tp.d.t):T.keepReading)+'</h2></div>'+rings([tasks.length?okN/tasks.length:0,Math.min(1,(td.l||0)/goal),pct()/100],66)+'</div>';
 if(tp&&tp.d.body)h+='<div class="prose sm">'+tp.d.body+'</div>';
 h+='<div class="tasks">'+tasks.map(function(t){if(t.k==='l')return '<button class="task'+(t.ok?' ok':'')+'" data-open="'+esc(t.x.id)+'"><span class="tk">'+(t.ok?ic('check'):ic('play'))+'</span><span class="lt"><b>'+esc(t.x.t)+'</b><small>'+lab(t.x)+' · '+esc(t.x._m.t)+'</small></span>'+ic('arrow','chev')+'</button>';
  return '<button class="task'+(t.ok?' ok':'')+'" data-tool="'+t.x.id+'"><span class="tk">'+(t.ok?ic('check'):ic(TOOLIC[t.x.type]))+'</span><span class="lt"><b>'+esc(t.x.t)+'</b><small>'+esc(T.toolToday)+'</small></span>'+ic('arrow','chev')+'</button>'}).join('')+'</div>';
 if(tp&&T.seePlan)h+='<button class="lnk seeplan" data-tool="'+tp.p.id+'">'+esc(T.seePlan)+' '+ic('arrow')+'</button>';
 if(tp&&!dayOk)h+='<button class="btn wide" data-plan="'+tp.p.id+'" data-n="'+tp.i+'">'+ic('check')+esc(T.dayDone)+'</button>';
 else if(tp)h+='<p class="okline">'+ic('check')+esc(T.dayDoneOk)+'</p>';
 h+='</section>';
 if(A.cards&&A.cards.length){h+='<section class="letter"'+st(2)+'><small>'+esc(T.letterT)+'</small><p>'+esc(nm(A.cards[dayNo%A.cards.length]))+'</p></section>'}
 (A.featured||[]).forEach(function(id,k){var ft=tool(id);if(!ft)return;var fs=S.tool[ft.id]||{};h+='<button class="feat'+(k?' alt':'')+'" data-tool="'+ft.id+'"'+st(2)+'>'+(ft.img?img(ft.img,'fimg',ft.t):'')+'<span class="fb"><small>'+ic(TOOLIC[ft.type])+esc(ft.kick||T.tools)+'</small><b>'+esc(ft.t)+'</b><em>'+esc(ft.d||'')+'</em>'+'</span></button>'});
 var rt=TOOLS.filter(function(t){return t.type==='routine'})[0];if(rt)h+=routineMini(rt);
 if(nx&&!(tasks[0]&&tasks[0].x===nx))h+='<button class="next" data-open="'+esc(nx.id)+'"'+st(3)+'>'+img(nx.img||nx._m.img,'ni')+'<span class="nb"><small>'+esc(dn()?T.cont:T.start)+'</small><b>'+esc(nx.t)+'</b><em>'+lab(nx)+' '+ic('arrow')+'</em></span></button>';
 var no=A.upsells.filter(function(u){return !owned(u)&&!u.only_owned});if(no.length){var u=no[(dayNo+S.opens)%no.length];h+='<div class="shd"><h2>'+esc(dayNo>=2?T.offerDay:T.forYou)+'</h2><button class="lnk" data-tab="more">'+esc(T.all)+'</button></div>'+upCard(u,0,true)}
 if(A.bonuses&&A.bonuses.length)h+='<div class="shd"><h2>'+esc(T.gifts)+'</h2></div><div class="card gifts">'+A.bonuses.map(function(b,i){return '<div class="gift"'+st(i)+'><span class="gi">'+ic('gift')+'</span><div><b>'+esc(b.t)+'</b><small>'+esc(b.d)+'</small>'+(b.go?'<button class="lnk" data-open="'+esc(b.go)+'">'+esc(T.open)+'</button>':'')+(b.file?'<a class="lnk" href="'+esc(b.file)+'" target="_blank" rel="noopener">'+esc(T.download)+'</a>':'')+'</div></div>'}).join('')+'</div>';
 return h}
function rstate(t){var s=S.tool[t.id]=S.tool[t.id]||{};s[TODAY]=s[TODAY]||{};return s[TODAY]}
function routineMini(t){var s=rstate(t),tot=0,ok=0;t.slots.forEach(function(sl,a){sl.items.forEach(function(_,b){tot++;if(s[a+'.'+b])ok++})});
 return '<button class="tl card-tl"'+st(3)+' data-tool="'+t.id+'"><span class="ti">'+ic('sun')+'</span><span class="lt"><b>'+esc(t.t)+'</b><small>'+ok+' / '+tot+' · '+esc(T.today)+'</small><span class="bar"><i style="width:'+(tot?ok/tot*100:0)+'%"></i></span></span>'+ic('arrow','chev')+'</button>'}

function path(){
 if(open!==null){var x=item(open);if(x)return detail(x);open=null}
 var nx=nextItem(),left=IT.reduce(function(a,x){return a+(S.done[x.id]?0:mins(x))},0);
 var h='<header class="ph"'+st(0)+'><p class="kick">'+esc(T.idxKick)+'</p><h1>'+esc(T.idx)+'</h1><p class="mut">'+dn()+' / '+IT.length+' · '+left+' min '+esc(T.left)+'</p><button class="sbtn" data-tab="search">'+ic('search')+esc(T.search)+'</button></header>';
 MODS.forEach(function(m,k){var d=m.items.filter(function(x){return S.done[x.id]}).length;
  h+='<section class="unit'+(m.extra?' xm':'')+(d===m.items.length?' full':'')+'"'+st(k+1)+'><div class="uh">'+img(m.img,'uhi',m.t)+'<div><small>'+(m.extra?esc(T.extraMod):esc(T.mod)+' '+(m.n||k+1))+' · '+d+'/'+m.items.length+'</small><h2>'+esc(m.t)+'</h2>'+(m.d?'<p>'+esc(m.d)+'</p>':'')+'</div></div><div class="nodes">'+
  m.items.map(function(x,i){var ok=S.done[x.id],cur=nx===x;return '<button class="node'+(ok?' ok':'')+(cur?' cur':'')+(('video' in x)&&!hasVid(x)?' nov':'')+'" data-open="'+esc(x.id)+'" style="--o:'+[0,1,2,1][i%4]+'">'+(cur?'<em>'+esc(T.start)+'</em>':'')+'<span>'+(ok?ic('check'):cur?ic('play'):ic('star'))+'</span><b>'+esc(x.t)+'</b><small>'+lab(x)+'</small></button>'}).join('')+'</div>'+
  (d===m.items.length?'<div class="stamp">'+ic('check')+esc(T.unitDone)+'</div>':'')+'</section>'});
 A.upsells.filter(function(u){return !owned(u)&&u.path!==false&&!u.only_owned}).forEach(function(u,i){h+='<section class="unit locked"'+st(i)+'><div class="uh">'+img(u.img,'uhi',u.t)+'<div><small>'+ic('lock')+' '+esc(T.lockedHint)+'</small><h2>'+esc(u.t)+'</h2><p>'+esc(u.d)+'</p></div></div><button class="btn wide up-btn" data-up="'+u.id+'">'+ic('lock')+esc(T.unlock)+(upPrice(u).p?' · '+esc(upPrice(u).p):'')+'</button></section>'});
 return h}

function detail(x){
 var m=x._m,ix=IT.indexOf(x),nx=IT[ix+1],cards=x.cards||(x.body?[x.body]:[]);
 var ul=A.upsells.filter(function(u){return !owned(u)&&!u.only_owned&&u.after&&u.after.map(String).indexOf(String(x.id))>-1})[0];
 var h='<div class="dtop"><button class="back" data-back>'+ic('back')+esc(T.back)+'</button><span class="dact">'+(('video' in x)?'':'<button class="ibtn" data-tts aria-label="'+esc(T.listen)+'">'+ic('play')+'</button>')+'<button class="ibtn" data-fs aria-label="A+">'+ic('text')+'</button></span></div>'+
 (('video' in x)?vidBlock(x,m):'<div class="dh"'+st(0)+'>'+img(x.img||m.img,'dhi',x.t)+'<div class="dht"><small>'+esc(m.t)+' · '+lab(x)+'</small><h1>'+esc(x.t)+'</h1></div></div>');
 if(cards.length>1){h+='<div class="cdots">'+cards.map(function(_,i){return '<i class="'+(i===0?'on':'')+'"></i>'}).join('')+'</div><div class="cards" id="cards">'+cards.map(function(c,i){return '<article class="lcard prose">'+c+'<p class="cn">'+(i+1)+' / '+cards.length+(i<cards.length-1?' · '+esc(T.swipe):'')+'</p></article>'}).join('')+'</div>'}
 else if(cards.length)h+='<article class="card prose"'+st(1)+'>'+cards[0]+'</article>';
 if(x.checklist)h+='<div class="card"'+st(2)+'><h3>'+esc(T.checklist)+'</h3>'+x.checklist.map(function(c,i){var k=x.id+':'+i;return '<label class="chk"><input type="checkbox" data-chk="'+esc(k)+'"'+(S.chk[k]?' checked':'')+'><span>'+esc(c)+'</span></label>'}).join('')+'</div>';
 if(x.tool&&tool(x.tool))h+='<button class="tl card-tl"'+st(3)+' data-tool="'+x.tool+'"><span class="ti">'+ic(TOOLIC[tool(x.tool).type])+'</span><span class="lt"><small>'+esc(T.useTool)+'</small><b>'+esc(tool(x.tool).t)+'</b></span>'+ic('arrow','chev')+'</button>';
 if(x.quiz&&x.quiz.length)h+=miniQuiz(x);
 h+='<div class="dfoot"><button class="btn wide '+(S.done[x.id]?'ok':'')+'" data-done="'+esc(x.id)+'">'+(S.done[x.id]?ic('check')+esc(('video' in x&&T.undoneVid)||T.undone):esc(('video' in x&&T.markVid)||T.markDone))+'</button>'+(nx?'<button class="btn sec wide" data-open="'+esc(nx.id)+'">'+esc(T.nextB)+': '+esc(nx.t)+ic('arrow')+'</button>':'')+'</div>';
 if(ul)h+='<div class="shd"><h2>'+esc(T.fits)+'</h2></div>'+upCard(ul,0);
 return h}
function vidBlock(x,m){var v=x.video,h='<div class="vh"'+st(0)+'><small>'+esc(m.t)+(x.num?' · '+esc(x.num):'')+(hasVid(x)&&x.dur?' · '+lab(x):'')+'</small><h1>'+esc(x.t)+'</h1>'+(x.mus?'<p class="mus">'+esc(x.mus)+'</p>':'')+'</div>';
 if(hasVid(x))h+='<div class="vbox"'+st(1)+'><video data-vid="'+esc(x.id)+'" src="'+esc(v.src)+'" poster="'+esc(v.poster||(x.img?'img/'+x.img+'.webp':''))+'" controls playsinline preload="metadata"></video></div>';
 else h+='<div class="vbox soon"'+st(1)+'>'+img(x.img||m.img,'vsoon',x.t)+'</div><p class="vsoon-t"'+st(1)+'>'+ic('play')+'<span><b>'+esc(T.vSoon)+'</b><small>'+esc(T.vSoonSub)+'</small></span></p>';
 return h}
function miniQuiz(x){var q=S.quiz[x.id]||{};return '<div class="card mq"'+st(4)+'><span class="pill">'+esc(T.check)+'</span>'+x.quiz.map(function(z,i){var a=q[i];return '<div class="mqq"><b>'+esc(z.q)+'</b>'+z.options.map(function(o,j){var cls=a==null?'':(j===z.ok?' right':(j===a?' wrong':''));return '<button class="opt sm'+cls+'" data-mq="'+esc(x.id)+'" data-i="'+i+'" data-j="'+j+'"'+(a!=null?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+(a!=null?'<p class="'+(a===z.ok?'okline':'mut')+'">'+(a===z.ok?ic('check')+esc(T.right):esc(T.wrong))+(z.why?' '+esc(z.why):'')+'</p>':'')+'</div>'}).join('')+'</div>'}

function kit(){
 if(openTool){var t=tool(openTool);if(t)return '<button class="back" data-back>'+ic('back')+esc(T.back)+'</button><header class="ph"><p class="kick">'+esc(T.tools)+'</p><h1>'+esc(t.t)+'</h1>'+(t.d?'<p class="mut">'+esc(t.d)+'</p>':'')+'</header>'+TOOLV[t.type](t);openTool=null}
 return '<header class="ph"'+st(0)+'><p class="kick">'+esc(T.toolsKick)+'</p><h1>'+esc(T.tools)+'</h1></header><div class="lst">'+TOOLS.filter(function(t){return t.type!=='plan'||t===plan()}).map(function(t,i){return '<button class="tl" data-tool="'+t.id+'"'+st(i)+'><span class="ti">'+ic(TOOLIC[t.type])+'</span><span class="lt"><b>'+esc(t.t)+'</b><small>'+esc(t.d||'')+'</small></span>'+ic('arrow','chev')+'</button>'}).join('')+'</div>'}
var TOOLV={
 checklist:function(t){var s=S.tool[t.id]||{},n=t.items.filter(function(c,i){return s[i]}).length;
  return '<div class="card"><div class="bar"><i style="width:'+Math.round(n/t.items.length*100)+'%"></i></div><p class="mut sm">'+n+' / '+t.items.length+'</p>'+t.items.map(function(c,i){return '<label class="chk"><input type="checkbox" data-tchk="'+t.id+'" data-n="'+i+'"'+(s[i]?' checked':'')+'><span>'+esc(c)+'</span></label>'}).join('')+'</div>'},
 routine:function(t){var s=rstate(t);return t.slots.map(function(sl,a){var ok=sl.items.filter(function(_,b){return s[a+'.'+b]}).length;return '<div class="card slot'+(ok===sl.items.length?' full':'')+'"'+st(a)+'><div class="sloth">'+(sl.e?'<span class="oe">'+esc(sl.e)+'</span>':'')+'<b>'+esc(sl.t)+'</b><small>'+ok+'/'+sl.items.length+'</small></div>'+sl.items.map(function(c,b){return '<label class="chk"><input type="checkbox" data-rt="'+t.id+'" data-n="'+a+'.'+b+'"'+(s[a+'.'+b]?' checked':'')+'><span>'+esc(c)+'</span></label>'}).join('')+'</div>'}).join('')+'<p class="mut sm c">'+esc(T.routineReset)+'</p>'},
 calc:function(t){var s=S.tool[t.id]||{};return '<div class="card calc" data-calc="'+t.id+'">'+t.fields.map(function(f){var v=s[f.id]!=null?s[f.id]:(f.def!=null?f.def:'');return '<label class="fld"><span>'+esc(f.t)+'</span>'+(f.options?'<select data-f="'+f.id+'">'+f.options.map(function(o){return '<option value="'+esc(o.v)+'"'+(String(o.v)===String(v)?' selected':'')+'>'+esc(o.t)+'</option>'}).join('')+'</select>':'<input type="number" inputmode="decimal" step="any" data-f="'+f.id+'" value="'+esc(v)+'">')+(f.unit?'<em>'+esc(f.unit)+'</em>':'')+'</label>'}).join('')+'<div class="outs"></div></div>'},
 plan:function(t){var s=S.tool[t.id]||{},td=Math.min(dayNo,t.days.length-1),nd=t.days.filter(function(_,i){return s[i]}).length;
  return '<div class="card plansum"><div class="bar"><i style="width:'+Math.round(nd/t.days.length*100)+'%"></i></div><p class="mut sm">'+nd+' / '+t.days.length+' '+esc(T.daysDone)+'</p></div>'+
  t.days.map(function(d,i){var lk=i>td;return '<div class="card day'+(s[i]?' done':'')+(i===td?' now':'')+(lk?' fut':'')+'"'+st(Math.min(i,8))+'><div class="dayh"><span class="dno">'+(s[i]?ic('check'):lk?ic('lock'):(i+1))+'</span><div><small>'+esc(T.day)+' '+(i+1)+(i===td?' · '+esc(T.today):'')+'</small><b>'+esc(nm(d.t))+'</b></div></div>'+(d.body&&!lk?'<div class="prose">'+d.body+'</div>':'')+((d.lessons||[]).length&&!lk?'<div class="tasks">'+d.lessons.map(function(id){var x=item(id);return x?'<button class="task'+(S.done[x.id]?' ok':'')+'" data-open="'+esc(x.id)+'"><span class="tk">'+(S.done[x.id]?ic('check'):ic('play'))+'</span><span class="lt"><b>'+esc(x.t)+'</b><small>'+lab(x)+'</small></span></button>':''}).join('')+'</div>':'')+(lk?'':'<button class="btn sec sm" data-plan="'+t.id+'" data-n="'+i+'">'+(s[i]?esc(T.undone):esc(T.markDone))+'</button>')+'</div>'}).join('')},
 test:function(t){var s=S.tool[t.id]||{};
  if(s.res!=null){var r=t.results[s.res];return '<div class="card res">'+img(r.img,'resi',r.t)+'<span class="pill">'+esc(s.from==='quiz'?T.resultQuiz:T.result)+'</span><h2>'+esc(nm(r.t))+'</h2><div class="prose">'+(r.body||'')+'</div>'+(r.go?'<button class="btn wide" data-open="'+esc(r.go)+'">'+esc(T.open)+ic('arrow')+'</button>':'')+'<button class="btn sec wide" data-retest="'+t.id+'">'+esc(T.retake)+'</button></div>'}
  var q=t.questions[s.q||0];return '<div class="card quiz"><div class="bar"><i style="width:'+Math.round((s.q||0)/t.questions.length*100)+'%"></i></div><p class="mut sm">'+((s.q||0)+1)+' / '+t.questions.length+'</p><h2>'+esc(q.t)+'</h2>'+q.options.map(function(o,i){return '<button class="opt" data-ans="'+t.id+'" data-n="'+i+'">'+esc(o.t)+'</button>'}).join('')+'</div>'}
};
function runCalc(box){var t=tool(box.dataset.calc),v={},s=S.tool[t.id]=S.tool[t.id]||{};
 $$('[data-f]',box).forEach(function(el){var n=parseFloat(String(el.value).replace(',','.'));v[el.dataset.f]=isNaN(n)?0:n;s[el.dataset.f]=el.value});save();
 $('.outs',box).innerHTML=t.outputs.map(function(o){var r;try{r=Function.apply(null,Object.keys(v).concat(['return ('+o.f+')'])).apply(null,Object.keys(v).map(function(k){return v[k]}))}catch(e){r=NaN}
  var tx=isFinite(r)?Number(r).toLocaleString(A.lang,{maximumFractionDigits:o.dec!=null?o.dec:2}):'—';return '<div class="out"><small>'+esc(o.t)+'</small><b>'+tx+(o.unit?' <em>'+esc(o.unit)+'</em>':'')+'</b></div>'}).join('')+(t.note?'<p class="mut sm">'+esc(t.note)+'</p>':'')}

function me(){var b=badges(),got=b.filter(function(x){return x.ok}).length;
 return '<header class="ph"'+st(0)+'><p class="kick">'+esc(T.meKick)+'</p><h1>'+esc(S.prof.name||T.meT)+'</h1></header>'+
 '<div class="stats"'+st(1)+'><div>'+ic('fire')+'<b>'+streak()+'</b><small>'+esc(T.streakT)+'</small></div><div>'+ic('star')+'<b>'+best()+'</b><small>'+esc(T.bestT)+'</small></div><div>'+ic('check')+'<b>'+dn()+'</b><small>'+esc(T.lessonsT)+'</small></div><div>'+ic('snow')+'<b>'+S.frz+'</b><small>'+esc(T.frzT)+'</small></div></div>'+
 '<div class="card"'+st(2)+'><div class="week">'+weekDots()+'</div></div>'+
 '<div class="shd"><h2>'+esc(T.badgesT)+'</h2><small class="mut">'+got+' / '+b.length+'</small></div><div class="badges"'+st(3)+'>'+b.map(function(x){return '<div class="badge'+(x.ok?' ok':'')+'">'+(x.img?img(x.img,''):'<span>'+ic(x.ic)+'</span>')+'<small>'+esc(x.t)+'</small></div>'}).join('')+'</div>'+
 '<div class="shd"><h2>'+esc(T.settings)+'</h2></div><div class="lst"'+st(4)+'>'+
 '<div class="row-set"><span>'+esc(T.textSize)+'</span><span class="seg"><button data-fsset="0"'+(!S.fs?' class="on"':'')+'>A</button><button data-fsset="1"'+(S.fs===1?' class="on"':'')+'>A+</button><button data-fsset="2"'+(S.fs===2?' class="on"':'')+'>A++</button></span></div>'+
 '<div class="row-set"><span>'+esc(T.themeT)+'</span><span class="seg"><button data-th="auto"'+(!S.th?' class="on"':'')+'>'+esc(T.thAuto)+'</button><button data-th="light"'+(S.th==='light'?' class="on"':'')+' aria-label="light">'+ic('sun')+'</button><button data-th="dark"'+(S.th==='dark'?' class="on"':'')+' aria-label="dark">'+ic('moon')+'</button></span></div>'+
 (standalone?'':'<button class="tl" data-install><span class="ti">'+ic('share')+'</span><span class="lt"><b>'+esc(T.instT)+'</b><small>'+esc(T.instSub)+'</small></span>'+ic('arrow','chev')+'</button>')+
 '<button class="tl" data-backup><span class="ti">'+ic('save')+'</span><span class="lt"><b>'+esc(T.backupT)+'</b><small>'+esc(T.backupSub)+'</small></span>'+ic('arrow','chev')+'</button></div>'+
 (A.support?'<p class="disc">'+esc(T.support)+' <span class="sel">'+esc(A.support)+'</span></p>':'')}
function backupSheet(){var code;try{code=btoa(unescape(encodeURIComponent(JSON.stringify(S))))}catch(e){code=''}
 sheet('<h2>'+esc(T.backupT)+'</h2><p class="mut">'+esc(T.backupHow)+'</p><textarea class="code" id="bkout" readonly>'+esc(code)+'</textarea><button class="btn wide" data-copy>'+esc(T.copyCode)+'</button><h3 style="margin-top:18px">'+esc(T.restoreT)+'</h3><textarea class="code" id="bkin" placeholder="'+esc(T.pasteCode)+'"></textarea><button class="btn sec wide" data-restore>'+esc(T.restoreBtn)+'</button>')}

function search(){var q=S.q||'';return '<button class="back" data-tab="path">'+ic('back')+esc(T.back)+'</button><header class="ph"><h1>'+esc(T.search)+'</h1></header><label class="sbox">'+ic('search')+'<input type="search" id="q" placeholder="'+esc(T.ph)+'" value="'+esc(q)+'" autocomplete="off"></label><div id="res">'+resHtml(q)+'</div>'}
function plain(h){return String(h||'').replace(/<[^>]+>/g,' ')}
function resHtml(q){q=String(q).toLowerCase().trim();if(q.length<2)return '<p class="mut c">'+esc(T.min2)+'</p>'+(T.sugg?'<div class="sug">'+T.sugg.map(function(s){return '<button data-q="'+esc(s)+'">'+esc(s)+'</button>'}).join('')+'</div>':'');
 var r=IT.filter(function(x){return (x.t+' '+plain((x.cards||[]).join(' ')+(x.body||''))+' '+(x.k||'')).toLowerCase().indexOf(q)>-1});
 return r.length?'<div class="lst">'+r.map(function(x,i){return '<button class="li'+(S.done[x.id]?' done':'')+'" data-open="'+esc(x.id)+'"><span class="no">'+(S.done[x.id]?ic('check'):i+1)+'</span><span class="lt"><b>'+esc(x.t)+'</b><small>'+esc(x._m.t)+' · '+lab(x)+'</small></span>'+ic('arrow','chev')+'</button>'}).join('')+'</div>':'<p class="mut c">'+esc(T.none)+'</p>'}
function upCard(u,i,big){var o=owned(u);
 return '<article class="up'+(big?' big':'')+(o?' own':'')+'"'+st(i||0)+'>'+img(u.img,'upi',u.t)+'<div class="upb"><span class="pill">'+esc(o?T.owned:T.upTag)+'</span><h3>'+esc(u.t)+'</h3><p>'+esc(u.d)+'</p>'+(u.bullets?'<ul class="bl">'+u.bullets.map(function(b){return '<li>'+ic('check')+esc(b)+'</li>'}).join('')+'</ul>':'')+
 '<div class="row">'+(o?'<span></span><button class="btn ok" data-tab="path">'+esc(T.openOwned)+ic('arrow')+'</button>':(upPrice(u).p?'<span class="price">'+(upPrice(u).o?'<s>'+esc(upPrice(u).o)+'</s>':'')+esc(upPrice(u).p)+'</span>':'<span></span>')+'<button class="btn" data-up="'+u.id+'">'+esc(T.upCta)+ic('arrow')+'</button>')+'</div></div></article>'}
function more(){var vis=A.upsells.filter(function(u){return owned(u)||!u.only_owned});return '<header class="ph"'+st(0)+'><p class="kick">'+esc(T.moreKick)+'</p><h1>'+esc(T.moreT)+'</h1><p class="mut">'+esc(vis.length?T.moreSub:(T.moreEmpty||T.moreSub))+'</p></header>'+vis.map(function(u,i){return upCard(u,i+1,true)}).join('')+(T.guar?'<p class="disc">'+esc(T.guar)+'</p>':'')}

function render(keep){
 var y=window.scrollY,h=tab==='home'?home():tab==='path'?path():tab==='kit'?kit():tab==='search'?search():tab==='me'?me():more();
 view.innerHTML='<div class="vw">'+h+'</div>';window.scrollTo(0,keep?y:0);
 $$('.tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===tab||(tab==='search'&&b.dataset.tab==='path'))});
 requestAnimationFrame(function(){requestAnimationFrame(function(){$$('.vw .rf').forEach(function(c){c.style.strokeDashoffset=c.dataset.off})})});
 var q=$('#q');if(q)q.addEventListener('input',function(){S.q=q.value;save();$('#res').innerHTML=resHtml(q.value)});
 $$('[data-calc]').forEach(function(b){runCalc(b);b.addEventListener('input',function(){runCalc(b)})});
 $$('video[data-vid]').forEach(function(v){v.addEventListener('play',function(){$$('video').forEach(function(o){if(o!==v)o.pause()})});
  v.addEventListener('ended',function(){var id=v.dataset.vid;if(S.done[id])return;S.done[id]=1;mark();save();toast(T.vDone);var b=$('[data-done="'+id+'"]');if(b){b.classList.add('ok');b.innerHTML=ic('check')+esc(T.undoneVid||T.undone)}checkBadges()})});
 var cs=$('#cards');if(cs)cs.addEventListener('scroll',function(){var i=Math.round(Math.abs(cs.scrollLeft)/cs.clientWidth);$$('.cdots i').forEach(function(d,k){d.classList.toggle('on',k<=i)})},{passive:true});
}
function applyPrefs(){var r=document.documentElement;r.setAttribute('data-fs',S.fs||0);if(S.th)r.setAttribute('data-theme',S.th);else r.removeAttribute('data-theme')}

function tts(btn){var sy=window.speechSynthesis;if(!sy){toast(T.noAudio);return}
 if(sy.speaking){sy.cancel();btn.innerHTML=ic('play');return}
 var txt=$$('.vw .dht h1, .vw .prose').map(function(e){return e.innerText}).join('. ');var u=new SpeechSynthesisUtterance(txt);u.lang=A.lang;u.rate=.98;
 var v=sy.getVoices().filter(function(v){return v.lang&&v.lang.toLowerCase().indexOf(A.lang.toLowerCase())===0})[0];if(v)u.voice=v;
 u.onend=function(){btn.innerHTML=ic('play')};btn.innerHTML=ic('stop');sy.speak(u)}

document.addEventListener('click',function(e){
 var t=e.target.closest('[data-tab],[data-open],[data-back],[data-done],[data-up],[data-q],[data-tool],[data-plan],[data-ans],[data-retest],[data-ob],[data-obans],[data-close],[data-streak],[data-inst],[data-install],[data-backup],[data-copy],[data-restore],[data-mq],[data-tts],[data-fs],[data-fsset],[data-th]');if(!t)return;var d=t.dataset;
 if('close' in d){closeSheet();if(!d.tab)return}
 if(d.tab){tab=d.tab;open=null;openTool=null;render()}
 else if(d.ob){if(d.ob==='name'){var v=($('#obname').value||'').trim().slice(0,30).replace(/[<>"]/g,'');if(v)S.prof.name=v;save();obNext()}else if(d.ob==='go')obDone();else obNext()}
 else if(d.obans!=null){var qi=obStep-1-(OB.ask_name?1:0),q=obQ[qi],o=q.options[+d.obans];S.prof[q.id]=o.v;if(o.plan)S.prof.plan=o.plan;if(o.go)S.prof.go=String(o.go);if(o.set)Object.keys(o.set).forEach(function(k){S.prof[k]=o.set[k]});save();buzz(8);t.classList.add('sel');setTimeout(obNext,220)}
 else if(d.open){tab='path';open=d.open;render()}
 else if('back' in d){if(open!==null&&tab==='path')open=null;else openTool=null;render()}
 else if(d.done){if(S.done[d.done])delete S.done[d.done];else{S.done[d.done]=1;mark();toast(T.yay)}save();render(true);checkBadges()}
 else if(d.q){S.q=d.q;save();render()}
 else if(d.tool){tab='kit';openTool=d.tool;render()}
 else if(d.plan){var s=S.tool[d.plan]=S.tool[d.plan]||{};s[d.n]=s[d.n]?0:1;if(s[d.n]){celebrate(true);toast(T.dayDoneOk)}save();render(true);checkBadges()}
 else if(d.ans){var tt=tool(d.ans),ss=S.tool[d.ans]=S.tool[d.ans]||{},qq=ss.q||0;ss.sc=ss.sc||{};var op=tt.questions[qq].options[d.n];Object.keys(op.s||{}).forEach(function(k){ss.sc[k]=(ss.sc[k]||0)+op.s[k]});ss.q=qq+1;
  if(ss.q>=tt.questions.length){var b=0,bv=-1;tt.results.forEach(function(r,i){var v=ss.sc[r.id]||0;if(v>bv){bv=v;b=i}});ss.res=b;celebrate(true)}save();openTool=d.ans;render();checkBadges()}
 else if(d.retest){S.tool[d.retest]={};save();openTool=d.retest;render()}
 else if(d.mq){var z=S.quiz[d.mq]=S.quiz[d.mq]||{};z[d.i]=+d.j;var it=item(d.mq);if(+d.j===it.quiz[+d.i].ok)celebrate();save();render(true)}
 else if(d.up){var u=A.upsells.filter(function(x){return x.id===d.up})[0];S.clicks[u.id]=(S.clicks[u.id]||0)+1;save();window.open(upLink(u),'_blank','noopener')}
 else if('streak' in d)sheet(sheetStreak(streak(),false));
 else if('inst' in d){if(dp){dp.prompt();dp=null}closeSheet()}
 else if('install' in d)installAsk(true);
 else if('backup' in d)backupSheet();
 else if('copy' in d){var ta=$('#bkout');ta.select();(navigator.clipboard?navigator.clipboard.writeText(ta.value):Promise.reject()).then(function(){toast(T.copied)}).catch(function(){try{document.execCommand('copy');toast(T.copied)}catch(e){}})}
 else if('restore' in d){try{var o2=JSON.parse(decodeURIComponent(escape(atob(($('#bkin').value||'').trim()))));if(o2&&o2.done){S=o2;save();closeSheet();toast(T.restored);setTimeout(function(){location.reload()},700)}else toast(T.badCode)}catch(e){toast(T.badCode)}}
 else if('tts' in d)tts(t);
 else if('fs' in d){S.fs=((S.fs||0)+1)%3;save();applyPrefs()}
 else if(d.fsset!=null){S.fs=+d.fsset;save();applyPrefs();render(true)}
 else if(d.th){S.th=d.th==='auto'?null:d.th;save();applyPrefs();render(true)}
});
document.addEventListener('change',function(e){var el=e.target,d=el.dataset||{};
 if(d.chk){S.chk[d.chk]=el.checked?1:0;save();if(el.checked)buzz(8)}
 else if(d.tchk){var s=S.tool[d.tchk]=S.tool[d.tchk]||{};s[d.n]=el.checked?1:0;save();openTool=d.tchk;render(true)}
 else if(d.rt){var t=tool(d.rt),r=rstate(t);r[d.n]=el.checked?1:0;save();if(el.checked){buzz(8);var a=d.n.split('.')[0];if(t.slots[a].items.every(function(_,b){return r[a+'.'+b]}))celebrate()}openTool=d.rt;render(true)}
});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.id==='obname'){e.preventDefault();$('[data-ob="name"]').click()}});

if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(function(){});
/* vista por hash (capturas y links directos): #v=home|path|kit|search|more|me|item:<id>|tool:<id> · &nw sin bienvenida · &ob=N paso N · &demo=N días de muestra · &sheet=streak|install */
if(/(^|&)v=/.test(H0)){var v=H0.match(/v=([^&]+)/)[1];if(v.indexOf('item:')===0){tab='path';open=decodeURIComponent(v.slice(5))}else if(v.indexOf('tool:')===0){tab='kit';openTool=decodeURIComponent(v.slice(5))}else tab=v}
if(/(^|&)nw(&|$)/.test(H0)){S.welcomed=S.welcomed||2;S.instAsk=9}
var obm=H0.match(/ob=(\d)/);if(obm)obStep=+obm[1];
var demo=H0.match(/demo=(\d+)/);if(demo){var dn_=+demo[1];for(var i=0;i<dn_;i++)S.days[dkey(now-i*864e5)]={l:1};IT.slice(0,Math.ceil(IT.length/3)).forEach(function(x){S.done[x.id]=1});if(T.demoName&&!S.prof.name)S.prof.name=T.demoName;S.first=now-(dn_-1)*864e5;dayNo=dn_-1;S.best=dn_;checkBadges(true)}
var thm=H0.match(/th=(dark|light)/);if(thm)S.th=thm[1];
applyPrefs();
loadOwned(function(){welcome();render();checkBadges(!!demo);var sm=H0.match(/sheet=(\w+)/);if(sm){if(sm[1]==='streak')sheet(sheetStreak(streak(),false));if(sm[1]==='install'){standalone=false;installAsk(true)}}});
})();
