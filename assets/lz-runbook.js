/* LYPZA runbook process map renderer. LZRunbook.mount(el,{mode:'internal'|'public',domain:'DDD'|'GRC'|'DRA',switcher:true}) */
(function(){
var CSS='.lz-rb{color:#e8edef;font-family:Poppins,system-ui,sans-serif;position:relative}'+
'.lz-rb *{box-sizing:border-box}.lz-rb h3,.lz-rb p,.lz-rb li{font-family:inherit}.lz-rb__lbl{display:flex;flex-direction:column;align-items:center;gap:3px}'+
'.lz-rb__top{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between;margin:0 0 18px}'+
'.lz-rb__k{font:500 12px/1.4 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;color:var(--c);margin:0}'+
'.lz-rb__k:before{content:"";display:inline-block;width:7px;height:7px;background:var(--c);margin-right:10px;vertical-align:1px}'+
'.lz-rb__doms{display:flex;flex-wrap:wrap;gap:8px}'+
'.lz-rb__dom{font:500 12px/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.06em;padding:9px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:transparent;color:#aab3b8;cursor:pointer}'+
'.lz-rb__dom[aria-pressed=true]{color:#0b0d0f;background:var(--dc);border-color:var(--dc)}'+
'.lz-rb__sum{font-size:14px;line-height:1.55;color:#aab3b8;margin:0 0 20px;max-width:none}.lz-rb__sum b{color:#e8edef;font-weight:500}'+
'.lz-rb__track{list-style:none;margin:0 0 18px;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:0}'+
'.lz-rb__rail{position:relative}.lz-rb__rail:before{content:"";position:absolute;left:4%;right:4%;top:34px;height:2px;background:rgba(255,255,255,.1)}'+
'.lz-rb__flow{position:absolute;left:4%;top:34px;height:2px;width:0;background:var(--c);box-shadow:0 0 12px var(--c);transition:width .9s cubic-bezier(.4,0,.2,1)}'+
'.lz-rb__pulse{position:absolute;top:29px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--c);box-shadow:0 0 0 0 var(--c);transition:left .9s cubic-bezier(.4,0,.2,1);animation:lzrbp 1.6s infinite}'+
'@keyframes lzrbp{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--c) 70%,transparent)}100%{box-shadow:0 0 0 14px transparent}}'+
'.lz-rb__st{position:relative;text-align:center;padding:0 4px}'+
'.lz-rb__btn{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;border-radius:14px;padding:6px 2px 10px}'+
'.lz-rb__btn:focus-visible{outline:2px solid var(--c);outline-offset:2px}'+
'.lz-rb__dot{width:68px;height:68px;border-radius:20px;background:#111417;border:1px solid rgba(255,255,255,.1);display:grid;place-items:center;font:500 15px "JetBrains Mono",monospace;color:#7d878c;position:relative;z-index:1;transition:all .4s}'+
'.lz-rb__st.is-done .lz-rb__dot{color:var(--c);border-color:color-mix(in srgb,var(--c) 45%,transparent)}'+
'.lz-rb__st.is-on .lz-rb__dot{color:#0b0d0f;background:var(--c);border-color:var(--c);transform:scale(1.08);box-shadow:0 0 0 6px color-mix(in srgb,var(--c) 18%,transparent)}'+
'.lz-rb__t{font-size:13px;font-weight:500;line-height:1.3;color:#e8edef}.lz-rb__w{font:400 11px/1.3 "JetBrains Mono",monospace;color:#7d878c}'+
'.lz-rb__g{position:absolute;right:-8px;top:27px;width:16px;height:16px;transform:rotate(45deg);background:#0b0d0f;border:2px solid rgba(255,255,255,.25);z-index:2;transition:all .4s}'+
'.lz-rb__st.is-done .lz-rb__g{background:var(--c);border-color:var(--c)}'+
'.lz-rb__st:last-child .lz-rb__g{display:none}'+
'.lz-rb__loop{position:absolute;right:2%;top:-14px;font:400 11px "JetBrains Mono",monospace;color:#7d878c}'+
'.lz-rb__panel{background:#111417;border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:22px 20px 20px;animation:lzrbin .45s ease}'+
'@keyframes lzrbin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'+
'.lz-rb__ph{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline;margin:0 0 16px}.lz-rb__h{margin:0;font-size:20px;font-weight:600;line-height:1.3}'+
'.lz-rb__ph span{font:400 12px "JetBrains Mono",monospace;color:#aab3b8}'+
'.lz-rb__cols{display:grid;grid-template-columns:1.25fr 1fr 1.15fr;gap:22px}'+
'.lz-rb__col h4{font:500 11px/1.4 "JetBrains Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:#7d878c;margin:0 0 10px}'+
'.lz-rb__col ul{list-style:none;margin:0 0 14px;padding:0}.lz-rb__col li{position:relative;padding:0 0 8px 24px;font-size:14px;line-height:1.45;color:#d3d9dc}'+
'.lz-rb__todo li:before{content:"";position:absolute;left:0;top:3px;width:12px;height:12px;border:1.5px solid var(--c);border-radius:3px}'+
'.lz-rb__todo li.is-i:after{content:"internal";margin-left:8px;font:400 10px "JetBrains Mono",monospace;color:#7d878c;border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:1px 6px}'+
'.lz-rb__dom-l li:before{content:"";position:absolute;left:2px;top:7px;width:8px;height:8px;background:var(--c);border-radius:2px}'+
'.lz-rb__docs li:before{content:"\\25A4";position:absolute;left:0;top:0;color:#7d878c;font-size:13px}'+
'.lz-rb__gate{border:1px solid color-mix(in srgb,var(--c) 45%,transparent);border-radius:12px;padding:14px}'+
'.lz-rb__gate h4{color:var(--c)}.lz-rb__gate li:before{content:"\\2713";position:absolute;left:0;top:0;color:var(--c);font-weight:600}'+
'.lz-rb__fail{font-size:13px;line-height:1.45;color:#aab3b8;margin:4px 0 0;padding-top:10px;border-top:1px solid rgba(255,255,255,.08)}.lz-rb__fail b{color:#e8edef;font-weight:500}'+
'.lz-rb__who{font-size:13px;color:#aab3b8;margin:0}'+
'.lz-rb__ctl{display:flex;gap:8px;margin-top:16px}.lz-rb__ctl button{font:500 12px "JetBrains Mono",monospace;padding:8px 14px;border-radius:999px;background:transparent;color:#aab3b8;border:1px solid rgba(255,255,255,.14);cursor:pointer}'+
'@media(max-width:899px){.lz-rb__track{grid-template-columns:1fr;gap:4px}.lz-rb__rail:before,.lz-rb__flow,.lz-rb__pulse,.lz-rb__loop{display:none}'+
'.lz-rb__btn{flex-direction:row;text-align:left;gap:14px;padding:6px}.lz-rb__dot{width:48px;height:48px;border-radius:14px;flex:none}.lz-rb__g{display:none}'+
'.lz-rb__lbl{display:flex;flex-direction:column;gap:2px;align-items:flex-start}.lz-rb__cols{grid-template-columns:1fr}}'+
'@media(prefers-reduced-motion:reduce){.lz-rb *{animation:none!important;transition:none!important}}';
function e(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function li(a,cls){return a.length?'<ul class="'+cls+'">'+a.map(function(x){return typeof x==='string'?'<li>'+e(x)+'</li>':'<li'+(x.i?' class="is-i"':'')+'>'+e(x.x)+'</li>';}).join('')+'</ul>':'';}
function mount(el,o){
 o=o||{};var D=window.LZ_RUNBOOK,pub=o.mode==='public',dom=o.domain||'DDD',cur=0,timer=null,user=false;
 if(!document.getElementById('lz-rb-css')){var st=document.createElement('style');st.id='lz-rb-css';st.textContent=CSS;document.head.appendChild(st);}
 var S=D.stages,N=S.length;
 function stageItems(s){return s.items.filter(function(x){return !pub||!x.i;});}
 function domainBlock(s){var d=D.domains[dom],L=s.dk?d[s.dk]:null,h='';
  if(s.dk==='work'&&d.never)L=L.concat([d.never]);
  if(s.id==='delivery')h+='<p class="lz-rb__who"><b>'+e(d.offer)+'</b> · '+e(d.weeks)+'</p>';
  if(typeof L==='string')L=[L];
  if(!L)L=s.id==='intake'?['Lead path: '+d.path]:s.id==='proposal'?['Entry offer: '+d.offer+', '+d.weeks,'The SOW names '+d.name+' as the lead domain']:[];
  return h+li(L,'lz-rb__dom-l');}
 function panel(){var s=S[cur],g=s.gate,d=D.domains[dom];
  var pass=g.pass.concat(pub?[]:(g.passI||[]));
  return '<div class="lz-rb__panel" role="tabpanel"><div class="lz-rb__ph"><div class="lz-rb__h" role="heading" aria-level="3">'+s.n+' · '+e(s.t)+'</div><span>'+e(s.when)+' · '+e(s.who)+'</span></div>'+
  '<div class="lz-rb__cols"><div class="lz-rb__col"><h4>To do</h4>'+li(stageItems(s),'lz-rb__todo')+'</div>'+
  '<div class="lz-rb__col"><h4>'+e(d.name)+'</h4>'+domainBlock(s)+'<h4>Documents</h4>'+li(s.docs,'lz-rb__docs')+'</div>'+
  '<div class="lz-rb__col"><div class="lz-rb__gate"><h4>Gate '+s.n+' · '+e(g.t)+'</h4><ul>'+pass.map(function(x){return '<li>'+e(x)+'</li>';}).join('')+'</ul>'+
  '<p class="lz-rb__fail"><b>If it does not pass:</b> '+e(g.fail)+'</p></div></div></div>'+
  '<div class="lz-rb__ctl"><button data-rb-prev>← Previous</button><button data-rb-play>'+(timer?'Pause':'Play the process')+'</button><button data-rb-next>Next →</button></div></div>';}
 function draw(){var d=D.domains[dom];el.style.setProperty('--c',d.c);el.style.display='block';
  var h='<div class="lz-rb"><div class="lz-rb__top"><p class="lz-rb__k">Engagement runbook · '+N+' stages · '+(N-1)+' gates</p>';
  if(o.switcher!==false)h+='<div class="lz-rb__doms" role="group" aria-label="Practice domain">'+Object.keys(D.domains).map(function(k){return '<button class="lz-rb__dom" style="--dc:'+D.domains[k].c+'" data-rb-dom="'+k+'" aria-pressed="'+(k===dom)+'">'+e(D.domains[k].name)+'</button>';}).join('')+'</div>';
  h+='</div><p class="lz-rb__sum"><b>'+e(d.name)+'.</b> Lead path '+e(d.path)+'. Entry offer: '+e(d.offer)+', '+e(d.weeks)+'. Every stage ends at a gate. Work moves on only when the gate passes.</p>';
  h+='<div class="lz-rb__rail"><div class="lz-rb__flow"></div><div class="lz-rb__pulse"></div><span class="lz-rb__loop">↺ new phase returns to gate 03</span><ol class="lz-rb__track" role="tablist">'+S.map(function(s,i){return '<li class="lz-rb__st'+(i<cur?' is-done':'')+(i===cur?' is-on':'')+'"><button class="lz-rb__btn" role="tab" aria-selected="'+(i===cur)+'" data-rb-i="'+i+'"><span class="lz-rb__dot">'+s.n+'</span><span class="lz-rb__lbl"><span class="lz-rb__t">'+e(s.t)+'</span><span class="lz-rb__w">Gate: '+e(s.gate.t)+'</span></span></button><span class="lz-rb__g" aria-hidden="true"></span></li>';}).join('')+'</ol></div>'+panel()+'</div>';
  el.innerHTML=h;place();}
 function place(){var f=el.querySelector('.lz-rb__flow'),p=el.querySelector('.lz-rb__pulse');if(!f)return;
  var x=4+(92*(cur+.5)/N);requestAnimationFrame(function(){f.style.width=Math.max(0,x-4)+'%';p.style.left=x+'%';});}
 function go(i){cur=(i+N)%N;draw();}
 function play(){if(timer)return;timer=setInterval(function(){go(cur+1);},3800);draw();}
 function stop(){clearInterval(timer);timer=null;}
 el.addEventListener('click',function(ev){var t=ev.target.closest('button');if(!t||!el.contains(t))return;
  if(t.hasAttribute('data-rb-play')){if(timer){stop();draw();}else{user=true;play();}return;}
  stop();user=true;
  if(t.dataset.rbI!=null)go(+t.dataset.rbI);else if(t.dataset.rbDom){dom=t.dataset.rbDom;draw();}else if(t.hasAttribute('data-rb-prev'))go(cur-1);else if(t.hasAttribute('data-rb-next'))go(cur+1);});
 el.addEventListener('keydown',function(ev){if(!ev.target.closest('[role=tab]'))return;if(ev.key==='ArrowRight'||ev.key==='ArrowDown'){ev.preventDefault();stop();go(cur+1);el.querySelector('[data-rb-i="'+cur+'"]').focus();}if(ev.key==='ArrowLeft'||ev.key==='ArrowUp'){ev.preventDefault();stop();go(cur-1);el.querySelector('[data-rb-i="'+cur+'"]').focus();}});
 draw();
 var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!calm&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(user)return;if(x.isIntersecting)play();else{stop();}});},{threshold:.35});io.observe(el);}
 return {go:go,setDomain:function(k){dom=k;draw();}};
}
window.LZRunbook={mount:mount};
function auto(){document.querySelectorAll('[data-lz-runbook]:not([data-rb-on])').forEach(function(n){n.setAttribute('data-rb-on','');mount(n,{mode:'public',domain:n.getAttribute('data-lz-runbook'),switcher:false});});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',auto);else auto();
})();
