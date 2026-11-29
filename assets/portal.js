/* LYPZA client portal. Supabase project "Lypza Portal" (lbwmwvppwnfgzvzjmehg). The key is the public publishable key; row-level security decides access. */
(function(){
var SB_URL='https://lbwmwvppwnfgzvzjmehg.supabase.co';
var SB_KEY='sb_publishable_hPkr1ZxxnVYzqntlE8Vkow_grqfPlO2';
var STEPS=[['discovery','Discovery'],['assessment','Assessment'],['program_build','Program build'],['advisory_retainer','Advisory']];
var LINES=['AEC Data & Digital Twins','Cyber GRC & Compliance','Data & Responsible AI','Training & Curriculum','Executive Advisory'];
var ROLES=[['sponsor','Sponsor'],['lead','Lead'],['reviewer','Reviewer']];
var root=document.getElementById('lzp');
var view=document.getElementById('lzp-view');
if(!window.supabase){view.innerHTML='<p class="lzp-err">The portal could not load. Refresh the page to try again.</p>';return;}
var sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,storageKey:'lypza-portal'}});
var db=sb.schema('portal');
var email='';
var S={op:false,tab:'overview',days:30,A:null,open:{},filter:{q:'',kind:'',eng:''},form:null,msg:null};
var pinger=null;

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function set(h){view.innerHTML=h;var f=view.querySelector('input:not([type=checkbox]):not([type=file])');if(f&&!S.op)f.focus();}
function busy(btn,on){if(btn){btn.disabled=on;}}
function err(form,msg){var e=form.querySelector('.lzp-err');if(!e){e=document.createElement('p');e.className='lzp-err';e.setAttribute('role','alert');form.appendChild(e);}e.textContent=msg;}
function $(s,el){return (el||view).querySelector(s);}
function $$(s,el){return Array.prototype.slice.call((el||view).querySelectorAll(s));}

/* ---------- First-party tracking ---------- */
function device(){var w=Math.min(screen.width,screen.height);var t=/Mobi|Android|iPhone/i.test(navigator.userAgent);return t?(w>=700?'tablet':'mobile'):'desktop';}
function track(ev,eng,detail){try{db.rpc('track',{p_event:ev,p_engagement:eng||null,p_detail:detail||null}).then(function(){},function(){});}catch(x){}}
function startTracking(){
  if(!sessionStorage.getItem('lzp-session')){sessionStorage.setItem('lzp-session','1');track('session.start',null,{device:device()});}
  if(pinger)return;
  // One ping a minute while the page is in front: the "engaged minutes" figure.
  pinger=setInterval(function(){if(document.visibilityState==='visible')track('session.ping');},60000);
}
function stopTracking(){if(pinger){clearInterval(pinger);pinger=null;}sessionStorage.removeItem('lzp-session');}
function watchViews(){
  if(!('IntersectionObserver' in window))return;
  var seen={};var io=new IntersectionObserver(function(es){es.forEach(function(e){var id=e.target.getAttribute('data-eng');
    if(e.isIntersecting&&!seen[id]){seen[id]=1;track('engagement.view',id);}});},{threshold:.5});
  $$('[data-eng]').forEach(function(el){io.observe(el);});
}

/* ---------- Sign-in ---------- */
function showEmail(){
  S.op=false;root.classList.remove('is-op');
  set('<h2>Sign in to your <span class="hl">engagement</span></h2>'+
    '<p class="lzp-muted">The portal is open to invited clients. Enter the email address your invitation went to and we will send you a six-digit code.</p>'+
    '<form class="lzp-card" id="f"><label for="lzp-email">Email</label>'+
    '<input id="lzp-email" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" required>'+
    '<button class="lzp-btn" type="submit">Send code</button></form>'+
    '<p class="lzp-muted">No invitation yet? Every engagement starts with a free discovery call. <a href="https://lypza.as.me/" rel="noopener" style="color:#c27152">Start an engagement</a>.</p>');
  var f=document.getElementById('f');
  f.addEventListener('submit',async function(e){e.preventDefault();var b=f.querySelector('button');busy(b,true);
    email=f.querySelector('input').value.trim().toLowerCase();
    var r=await sb.auth.signInWithOtp({email:email,options:{shouldCreateUser:false}});
    busy(b,false);
    // Same answer whether or not the address is invited, so the form does not reveal who is a client.
    if(r.error&&r.error.status===429){err(f,'Too many attempts. Wait a minute, then try again.');return;}
    showCode();});
}

function showCode(){
  set('<h2>Check your <span class="hl">email</span></h2>'+
    '<p class="lzp-muted">If '+esc(email)+' has an invitation, a six-digit code is on its way. It expires in one hour.</p>'+
    '<form class="lzp-card" id="f"><label for="lzp-code">Code</label>'+
    '<input id="lzp-code" class="lzp-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required>'+
    '<button class="lzp-btn" type="submit">Sign in</button><br>'+
    '<button class="lzp-link" type="button" id="back">Use another email</button></form>');
  document.getElementById('back').onclick=showEmail;
  var f=document.getElementById('f');
  f.addEventListener('submit',async function(e){e.preventDefault();var b=f.querySelector('button');busy(b,true);
    var r=await sb.auth.verifyOtp({email:email,token:f.querySelector('input').value.trim(),type:'email'});
    busy(b,false);
    if(r.error){err(f,'That code did not work. Check it, or go back and request a new one.');return;}
    route();});
}

async function route(){
  var s=(await sb.auth.getSession()).data.session;
  if(!s){showEmail();return;}
  var aal=(await sb.auth.mfa.getAuthenticatorAssuranceLevel()).data||{};
  var op=await isOperatorRow();
  if(aal.nextLevel==='aal2'&&aal.currentLevel!=='aal2'){showTotp();return;}
  if(op&&aal.currentLevel!=='aal2'){showEnroll();return;}
  startTracking();
  if(op){S.op=true;root.classList.add('is-op');showPanel();}else showHome(false);
}
async function isOperatorRow(){var r=await db.from('operators').select('user_id').limit(1);return !!(r.data&&r.data.length);}

async function showTotp(){
  var fs=(await sb.auth.mfa.listFactors()).data;var factor=fs&&fs.totp&&fs.totp[0];
  if(!factor){showEnroll();return;}
  set('<h2>Enter your <span class="hl">app code</span></h2>'+
    '<p class="lzp-muted">Open your authenticator app and enter the six-digit code for LYPZA.</p>'+
    '<form class="lzp-card" id="f"><label for="lzp-totp">Code</label>'+
    '<input id="lzp-totp" class="lzp-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required>'+
    '<button class="lzp-btn" type="submit">Continue</button><br><button class="lzp-link" type="button" id="out">Sign out</button></form>');
  document.getElementById('out').onclick=signOut;
  var f=document.getElementById('f');
  f.addEventListener('submit',async function(e){e.preventDefault();var b=f.querySelector('button');busy(b,true);
    var r=await sb.auth.mfa.challengeAndVerify({factorId:factor.id,code:f.querySelector('input').value.trim()});
    busy(b,false);if(r.error){err(f,'That code did not work. Wait for the next code and try again.');return;}route();});
}

async function showEnroll(){
  var fs=(await sb.auth.mfa.listFactors()).data||{};
  // Clear a half-finished setup so a fresh QR code appears.
  (fs.all||[]).filter(function(x){return x.status==='unverified';}).forEach(function(x){sb.auth.mfa.unenroll({factorId:x.id});});
  var r=await sb.auth.mfa.enroll({factorType:'totp',friendlyName:'LYPZA portal'});
  if(r.error){set('<p class="lzp-err">Two-step setup could not start. Refresh the page to try again.</p>');return;}
  var t=r.data.totp;
  set('<h2>Set up your <span class="hl">app code</span></h2>'+
    '<p class="lzp-muted">Scan this with an authenticator app (1Password, Google Authenticator, Microsoft Authenticator or similar), then enter the code it shows.</p>'+
    '<div class="lzp-card"><img class="lzp-qr" alt="QR code for your authenticator app" src="'+esc(t.qr_code)+'">'+
    '<p class="lzp-muted" style="margin:0">Can\'t scan? Enter this key:</p><p class="lzp-secret">'+esc(t.secret)+'</p>'+
    '<form id="f"><label for="lzp-en">Code</label><input id="lzp-en" class="lzp-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required>'+
    '<button class="lzp-btn" type="submit">Turn on</button></form></div>');
  var f=document.getElementById('f');
  f.addEventListener('submit',async function(e){e.preventDefault();var b=f.querySelector('button');busy(b,true);
    var v=await sb.auth.mfa.challengeAndVerify({factorId:r.data.id,code:f.querySelector('input').value.trim()});
    busy(b,false);if(v.error){err(f,'That code did not work. Wait for the next code and try again.');return;}track('mfa.enrolled');route();});
}

/* ---------- Shared formatting ---------- */
function stepsHtml(cur){var i=STEPS.findIndex(function(s){return s[0]===cur;});
  return '<ol class="lzp-steps" aria-label="Engagement steps">'+STEPS.map(function(s,k){
    return '<li class="'+(k<i?'done':k===i?'now':'')+'"'+(k===i?' aria-current="step"':'')+'>'+s[1]+'</li>';}).join('')+'</ol>';}
function stepName(k){var s=STEPS.find(function(x){return x[0]===k;});return s?s[1]:k;}
function fmt(d){if(!d)return '';var x=new Date(String(d).length===10?d+'T12:00:00':d);return x.toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});}
function fmtShort(d){if(!d)return '';var x=new Date(String(d).length===10?d+'T12:00:00':d);return x.toLocaleDateString(undefined,{month:'short',day:'numeric'});}
function when(ts){if(!ts)return 'never';var s=(Date.now()-new Date(ts).getTime())/1000;
  if(s<60)return 'just now';if(s<3600)return Math.round(s/60)+' min ago';if(s<86400)return Math.round(s/3600)+' h ago';
  if(s<86400*7)return Math.round(s/86400)+' d ago';return fmtShort(ts);}
function stamp(ts){var x=new Date(ts);return x.toLocaleDateString(undefined,{month:'short',day:'numeric'})+' · '+x.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});}
function pl(n,one,many){return n===1?one:(many||one+'s');}
function size(n){if(n==null)return '';return n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function daysUntil(d){return Math.round((new Date(d+'T12:00:00')-new Date(today()+'T12:00:00'))/86400000);}
function nextVersion(v){var m=String(v||'1.0').match(/^(\d+)(?:\.(\d+))?$/);return m?m[1]+'.'+((+(m[2]||0))+1):'';}
function slug(s){return String(s).toLowerCase().replace(/\.[a-z0-9]+$/,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'document';}

/* Group a list of documents by title; the newest version leads, earlier ones follow. */
function byTitle(docs){var g={},order=[];docs.slice().sort(function(a,b){return new Date(b.added_at)-new Date(a.added_at);}).forEach(function(d){
  var k=d.title.toLowerCase();if(!g[k]){g[k]=[];order.push(k);}g[k].push(d);});return order.map(function(k){return g[k];});}

/* ---------- Client view ---------- */
async function showHome(op,into){
  var u=(await sb.auth.getUser()).data.user;
  var box=into||view;
  box.innerHTML='<p class="lzp-muted">Loading your engagements…</p>';
  var e=await db.from('engagements').select('id,title,service_line,current_step,next_milestone,status_note,closed_on,clients(name)').order('created_at',{ascending:false});
  var d=await db.from('documents').select('id,engagement_id,title,version,size_bytes,added_at').order('added_at',{ascending:false});
  if(e.error){box.innerHTML='<p class="lzp-err">Your engagements could not load. Refresh the page to try again.</p>';return;}
  var docs=d.data||[];
  var h=into?'<p class="lzp-muted">This is what a client sees for each engagement they belong to.</p>':
    '<div class="lzp-top"><h2>Your <span class="hl">engagements</span></h2>'+
    '<span><span class="lzp-meta">'+esc(u&&u.email)+'</span> <button class="lzp-link" id="out" type="button">Sign out</button></span></div>';
  if(!e.data.length){h+='<div class="lzp-card"><p class="lzp-muted" style="margin:0">Nothing is shared with this account yet. Once an engagement starts, it appears here.</p></div>';}
  e.data.forEach(function(g){
    var groups=byTitle(docs.filter(function(x){return x.engagement_id===g.id;}));
    h+='<section class="lzp-card" data-eng="'+esc(g.id)+'"><h3>'+esc(g.title)+'</h3>'+
      '<p class="lzp-meta">'+esc(g.clients&&g.clients.name)+' · '+esc(g.service_line)+(g.closed_on?' · closed '+fmt(g.closed_on):'')+'</p>'+
      stepsHtml(g.current_step)+
      (g.next_milestone?'<p class="lzp-meta">Next milestone: '+fmt(g.next_milestone)+'</p>':'')+
      (g.status_note?'<p class="lzp-muted" style="margin:10px 0 0">'+esc(g.status_note)+'</p>':'')+
      (groups.length?'<ul class="lzp-docs">'+groups.map(function(v){var x=v[0];
        return '<li><span>'+esc(x.title)+'<small>v'+esc(x.version)+' · '+fmt(String(x.added_at).slice(0,10))+(x.size_bytes!=null?' · '+size(x.size_bytes):'')+'</small>'+
        (v.length>1?'<span class="lzp-older">Earlier: '+v.slice(1).map(function(o){return '<button class="lzp-link" data-doc="'+esc(o.id)+'" type="button">v'+esc(o.version)+'</button>';}).join('')+'</span>':'')+'</span>'+
        '<button class="lzp-link" style="margin:0" data-doc="'+esc(x.id)+'" type="button">Download</button></li>';}).join('')+'</ul>':'<p class="lzp-meta">No documents shared yet.</p>')+
      '</section>';});
  h+='<div class="lzp-card tight"><h3>Your engagement <span class="hl">documents</span></h3><p class="lzp-meta" style="margin:0">Deliverables, status reports, change requests and acceptances arrive here, in this portal. LYPZA does not send engagement documents as email attachments. Each new version keeps the earlier ones beside it.</p></div>';
  h+='<p class="lzp-meta">Questions about an engagement? Reply to any email from LYPZA.</p>';
  box.innerHTML=h;
  var o=box.querySelector('#out');if(o)o.onclick=signOut;
  $$('[data-doc]',box).forEach(function(b){b.onclick=function(){download(b);};});
  if(!op)watchViews();
}

async function download(b){
  var t=b.textContent;b.textContent='Preparing…';b.disabled=true;
  try{var r=await sb.functions.invoke('portal-file',{body:{document_id:b.getAttribute('data-doc')}});
    if(r.error||!r.data||!r.data.url)throw 0;window.location.href=r.data.url;b.textContent=t;}
  catch(x){b.textContent='Not available, try again';}
  b.disabled=false;
}

/* ---------- Operator panel ---------- */
var TABS=[['overview','Overview'],['engagements','Engagements'],['people','People'],['activity','Activity'],['client','Client view'],['forms','Forms']];
var EVENTS={'session.start':'Signed in','session.ping':'Active','engagement.view':'Viewed engagement','document.link':'Downloaded',
  'signout':'Signed out','mfa.enrolled':'Turned on app code','member.invite':'Invited','member.add':'Access added',
  'member.remove':'Access removed','member.update':'Role changed','engagement.add':'Engagement created',
  'engagement.update':'Engagement updated','engagement.close':'Engagement closed','engagement.remove':'Engagement deleted',
  'client.add':'Client added','client.update':'Client updated','client.remove':'Client removed',
  'document.add':'Document shared','document.update':'Document updated','document.remove':'Document removed'};
var KINDS=[['','All activity'],['client','Client activity'],['document','Documents'],['access','Access and invitations'],['change','Your changes']];
function kindOf(f){if(f.by_operator)return 'change';if(/^member\./.test(f.event))return 'access';if(/^document\./.test(f.event))return 'document';return 'client';}

async function load(){var r=await db.rpc('analytics',{p_days:S.days});
  if(r.error){S.A=null;return r.error;}S.A=r.data;return null;}

async function showPanel(){
  set('<p class="lzp-muted">Loading the control panel…</p>');
  var e=await load();
  if(e){set('<p class="lzp-err">The control panel could not load. Sign out, sign in again with your app code, then retry.</p><button class="lzp-link" id="out" type="button">Sign out</button>');$('#out').onclick=signOut;return;}
  draw();
}

function attention(){var A=S.A,out=[];if(!A)return out;
  var engById={};A.engagements.forEach(function(g){engById[g.id]=g;});
  A.people.forEach(function(p){if(!p.sessions){var since=p.memberships[0]&&p.memberships[0].added_at;
    out.push({w:'warn',t:esc(p.email)+' has not signed in yet',s:'Invited '+when(since)+'. Resend from the engagement, or follow up by email.',go:'people'});}});
  A.engagements.forEach(function(g){if(g.closed_on)return;
    if(g.next_milestone){var n=daysUntil(g.next_milestone);
      if(n<0)out.push({w:'warn',t:esc(g.title)+': milestone passed '+(-n)+' d ago',s:'Update the next milestone or the status note.',go:'engagements',id:g.id});
      else if(n<=7)out.push({w:'',t:esc(g.title)+': milestone in '+n+' d',s:fmt(g.next_milestone),go:'engagements',id:g.id});}
    else out.push({w:'dim',t:esc(g.title)+' has no next milestone',s:'Clients see the date on their dashboard.',go:'engagements',id:g.id});
    if(!g.members)out.push({w:'warn',t:esc(g.title)+' has nobody invited',s:'Invite the sponsor or lead.',go:'engagements',id:g.id});
    else if(!g.last_client_activity||(Date.now()-new Date(g.last_client_activity))>14*86400000)
      out.push({w:'dim',t:esc(g.title)+': no client activity in 14 days',s:'Last seen '+when(g.last_client_activity)+'.',go:'engagements',id:g.id});});
  A.documents.forEach(function(d){if(!d.downloads&&(Date.now()-new Date(d.added_at))>3*86400000){var g=engById[d.engagement_id];
    out.push({w:'dim',t:esc(d.title)+' v'+esc(d.version)+' not opened yet',s:(g?esc(g.title)+' · ':'')+'shared '+when(d.added_at),go:'engagements',id:d.engagement_id});}});
  return out;}

function draw(){
  var A=S.A,att=attention();
  var h='<div class="lzp-top"><h2>Portal <span class="hl">control</span></h2>'+
    '<span><span class="lzp-meta">Operator · app code on</span> <button class="lzp-link" id="out" type="button">Sign out</button></span></div>'+
    '<div class="lzp-tabs" role="tablist">'+TABS.map(function(t){return '<button class="lzp-tab" role="tab" type="button" data-tab="'+t[0]+'" aria-selected="'+(S.tab===t[0])+'">'+t[1]+
      (t[0]==='overview'&&att.filter(function(a){return a.w==='warn';}).length?'<span class="n">'+att.filter(function(a){return a.w==='warn';}).length+'</span>':'')+'</button>';}).join('')+'</div>'+
    (S.msg?'<p class="'+(S.msg.ok?'lzp-ok':'lzp-err')+'" role="status" style="margin:0 0 16px">'+esc(S.msg.t)+'</p>':'')+
    '<div id="lzp-pane"></div>';
  set(h);S.msg=null;
  $('#out').onclick=signOut;
  $$('[data-tab]').forEach(function(b){b.onclick=function(){S.tab=b.getAttribute('data-tab');S.form=null;draw();};});
  var pane=$('#lzp-pane');
  if(S.tab==='overview')paneOverview(pane,att);
  else if(S.tab==='engagements')paneEngagements(pane);
  else if(S.tab==='people')panePeople(pane);
  else if(S.tab==='activity')paneActivity(pane);
  else if(S.tab==='forms'&&window.LZForms){pane.innerHTML='<div class="lzp-card"><h2>Engagement runbook</h2><p class="lzp-muted">Seven stages, six gates, three practice domains. Each form below belongs to the stage that names it.</p><div data-rb></div></div><div data-forms></div>';if(window.LZRunbook)LZRunbook.mount(pane.querySelector('[data-rb]'),{mode:'internal'});LZForms.pane(pane.querySelector('[data-forms]'),{sb:sb,db:db});}
  else showHome(true,pane);
}
function flash(t,ok){S.msg={t:t,ok:ok!==false};}
async function refresh(){var e=await load();if(e)flash('The panel could not refresh. Reload the page.',false);draw();}

function delta(now,prev){if(!prev&&!now)return '';if(!prev)return '<em class="up">new this period</em>';
  var p=Math.round((now-prev)/prev*100);return '<em class="'+(p>=0?'up':'down')+'">'+(p>=0?'+':'')+p+'% vs previous '+S.days+' d</em>';}
function kpi(v,l,sub){return '<div class="lzp-kpi"><b>'+v+'</b><span>'+l+'</span>'+(sub||'')+'</div>';}

function chart(series){
  var W=640,H=180,P=28,n=series.length,mx=1;
  series.forEach(function(s){mx=Math.max(mx,s.visitors,s.downloads,s.sessions);});
  var bw=(W-P*2)/n,y=function(v){return H-P-(v/mx)*(H-P*2);};
  var bars=series.map(function(s,i){var x=P+i*bw;return '<rect x="'+(x+bw*.18).toFixed(1)+'" y="'+y(s.visitors).toFixed(1)+'" width="'+(bw*.64).toFixed(1)+'" height="'+(H-P-y(s.visitors)).toFixed(1)+'" rx="2" fill="#9e5539"><title>'+fmtShort(s.day)+': '+s.visitors+' people, '+s.sessions+' sign-ins, '+s.downloads+' downloads</title></rect>';}).join('');
  var line=series.map(function(s,i){return (i?'L':'M')+(P+i*bw+bw/2).toFixed(1)+' '+y(s.downloads).toFixed(1);}).join(' ');
  var dots=series.map(function(s,i){return s.downloads?'<circle cx="'+(P+i*bw+bw/2).toFixed(1)+'" cy="'+y(s.downloads).toFixed(1)+'" r="3" fill="#e8edef"/>':'';}).join('');
  var lab=[0,Math.floor(n/2),n-1].map(function(i){return '<text x="'+(P+i*bw+bw/2).toFixed(1)+'" y="'+(H-8)+'" fill="rgba(232,237,239,.55)" font-size="10" text-anchor="middle" font-family="JetBrains Mono,monospace">'+fmtShort(series[i].day)+'</text>';}).join('');
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Daily people and downloads, last '+n+' days">'+
    '<line x1="'+P+'" x2="'+(W-P)+'" y1="'+(H-P)+'" y2="'+(H-P)+'" stroke="rgba(255,255,255,.12)"/>'+
    '<line x1="'+P+'" x2="'+(W-P)+'" y1="'+P+'" y2="'+P+'" stroke="rgba(255,255,255,.06)" stroke-dasharray="3 4"/>'+
    '<text x="'+(P-6)+'" y="'+(P+3)+'" fill="rgba(232,237,239,.55)" font-size="10" text-anchor="end" font-family="JetBrains Mono,monospace">'+mx+'</text>'+
    bars+'<path d="'+line+'" fill="none" stroke="#e8edef" stroke-width="1.5" stroke-opacity=".8"/>'+dots+lab+'</svg>';
}

function paneOverview(pane,att){
  var A=S.A,T=A.totals;
  var dev=A.devices||{},devTot=Object.keys(dev).reduce(function(a,k){return a+dev[k];},0);
  var top=A.documents.slice().sort(function(a,b){return b.downloads-a.downloads;}).slice(0,5);
  var h='<div class="lzp-bar"><label for="lzp-days" style="margin:0">Period</label><select id="lzp-days">'+
    [7,30,90,365].map(function(d){return '<option value="'+d+'"'+(S.days===d?' selected':'')+'>Last '+d+' days</option>';}).join('')+'</select>'+
    '<span class="sp"></span><span class="lzp-meta" style="margin:0">Updated '+when(A.generated_at)+'</span> <button class="lzp-ghost" id="lzp-re" type="button">Refresh</button></div>'+
    '<div class="lzp-kpis">'+
      kpi(T.visitors,'Active people')+
      kpi(T.sessions,'Sign-ins',delta(T.sessions,T.prev_sessions))+
      kpi(T.downloads,'Downloads',delta(T.downloads,T.prev_downloads))+
      kpi(T.minutes,'Engaged minutes')+
      kpi(T.engagements_open,'Open engagements','<em>'+T.engagements_closed+' closed · '+T.clients+' clients</em>')+
      kpi(T.people,'People with access','<em>'+(T.people_never_signed_in?T.people_never_signed_in+' not signed in yet':'everyone has signed in')+'</em>')+
    '</div>'+
    '<div class="lzp-grid2"><div class="lzp-card tight lzp-chart"><h3>Daily <span class="hl">activity</span></h3>'+chart(A.series)+
      '<div class="lzp-legend"><span><i style="background:#9e5539"></i>People active</span><span><i style="background:#e8edef"></i>Downloads</span><span>Your own visits are left out.</span></div></div>'+
    '<div class="lzp-card tight"><h3>Needs <span class="hl">attention</span></h3>'+
      (att.length?'<ul class="lzp-list">'+att.slice(0,8).map(function(a,i){return '<li><span class="lzp-dot '+a.w+'"></span><button class="lzp-link" style="margin:0;text-align:left" data-att="'+i+'" type="button">'+a.t+'</button><small>'+a.s+'</small></li>';}).join('')+'</ul>'+(att.length>8?'<p class="lzp-meta">'+(att.length-8)+' more in Engagements and People.</p>':''):'<p class="lzp-meta">Nothing needs you right now.</p>')+
    '</div></div>'+
    '<div class="lzp-grid2"><div class="lzp-card tight"><h3>Engagement <span class="hl">health</span></h3><div class="lzp-scroll"><table class="lzp-table"><thead><tr><th>Engagement</th><th>Step</th><th class="num">People</th><th class="num">Views</th><th class="num">Downloads</th><th>Last client activity</th></tr></thead><tbody>'+
      (A.engagements.length?A.engagements.map(function(g){return '<tr><td>'+esc(g.title)+'<small>'+esc(g.client)+(g.closed_on?' · closed':'')+'</small></td><td>'+stepName(g.current_step)+'</td><td class="num">'+g.members+'</td><td class="num">'+g.views+'</td><td class="num">'+g.downloads+'</td><td>'+when(g.last_client_activity)+'</td></tr>';}).join(''):'<tr><td colspan="6">No engagements yet.</td></tr>')+
      '</tbody></table></div></div>'+
    '<div class="lzp-card tight"><h3>Top <span class="hl">documents</span></h3>'+
      (top.length?'<ul class="lzp-list">'+top.map(function(d){return '<li>'+esc(d.title)+' <span class="lzp-pill">v'+esc(d.version)+'</span><small>'+d.downloads+' downloads · '+d.downloaders+' people · last '+when(d.last_download)+'</small></li>';}).join('')+'</ul>':'<p class="lzp-meta">No documents yet.</p>')+
      '<h4>Devices</h4>'+(devTot?'<ul class="lzp-list">'+Object.keys(dev).map(function(k){return '<li>'+esc(k)+'<small>'+dev[k]+' sign-ins · '+Math.round(dev[k]/devTot*100)+'%</small></li>';}).join('')+'</ul>':'<p class="lzp-meta">No client sign-ins in this period.</p>')+
    '</div></div>';
  pane.innerHTML=h;
  $('#lzp-days').onchange=async function(){S.days=+this.value;await refresh();};
  $('#lzp-re').onclick=refresh;
  $$('[data-att]').forEach(function(b){b.onclick=function(){var a=att[+b.getAttribute('data-att')];S.tab=a.go;if(a.id)S.open[a.id]=1;draw();};});
}

/* Engagements */
function engForm(g){g=g||{};var A=S.A;
  return '<form class="lzp-card" id="lzp-ef"><h3>'+(g.id?'Edit <span class="hl">engagement</span>':'New <span class="hl">engagement</span>')+'</h3><div class="lzp-form">'+
    '<div><label for="ef-client">Client</label><select id="ef-client">'+A.clients.map(function(c){return '<option value="'+esc(c.id)+'"'+(c.id===g.client_id?' selected':'')+'>'+esc(c.name)+'</option>';}).join('')+'<option value="__new">+ New client…</option></select></div>'+
    '<div id="ef-newc" hidden><label for="ef-cname">New client name</label><input id="ef-cname" maxlength="200"></div>'+
    '<div class="full"><label for="ef-title">Engagement title</label><input id="ef-title" maxlength="200" required value="'+esc(g.title)+'"></div>'+
    '<div><label for="ef-line">Service line</label><input id="ef-line" list="ef-lines" required value="'+esc(g.service_line||LINES[0])+'"><datalist id="ef-lines">'+LINES.map(function(l){return '<option value="'+esc(l)+'">';}).join('')+'</datalist></div>'+
    '<div><label for="ef-step">Current step</label><select id="ef-step">'+STEPS.map(function(s){return '<option value="'+s[0]+'"'+(s[0]===(g.current_step||'discovery')?' selected':'')+'>'+s[1]+'</option>';}).join('')+'</select></div>'+
    '<div><label for="ef-ms">Next milestone</label><input id="ef-ms" type="date" value="'+esc(g.next_milestone||'')+'"></div>'+
    '<div><label for="ef-start">Started on</label><input id="ef-start" type="date" value="'+esc(g.started_on||(g.id?'':today()))+'"></div>'+
    '<div class="full"><label for="ef-note">Status note for the client <span id="ef-cnt" class="lzp-meta"></span></label><textarea id="ef-note" maxlength="500">'+esc(g.status_note||'')+'</textarea></div>'+
    '<div><label><input type="checkbox" id="ef-mfa"'+(g.require_mfa?' checked':'')+'>Clients must use an app code</label></div>'+
    '<div><label for="ef-grace">Access after closing (days)</label><input id="ef-grace" type="number" min="0" max="365" value="'+(g.access_grace_days==null?90:g.access_grace_days)+'"></div>'+
    '</div><div class="lzp-actions"><button class="lzp-btn" type="submit" style="margin:0">'+(g.id?'Save changes':'Create engagement')+'</button><button class="lzp-ghost" type="button" id="ef-cancel">Cancel</button></div></form>';}

function bindEngForm(g){
  var f=$('#lzp-ef'),cs=$('#ef-client'),nc=$('#ef-newc'),note=$('#ef-note'),cnt=$('#ef-cnt');
  function showNew(){nc.hidden=cs.value!=='__new';}cs.onchange=showNew;if(!S.A.clients.length)cs.value='__new';showNew();
  function count(){cnt.textContent='('+note.value.length+'/500)';}note.oninput=count;count();
  $('#ef-cancel').onclick=function(){S.form=null;draw();};
  f.onsubmit=async function(e){e.preventDefault();var b=f.querySelector('[type=submit]');busy(b,true);
    var client=cs.value;
    if(client==='__new'){var nm=$('#ef-cname').value.trim();if(!nm){busy(b,false);err(f,'Enter the new client\'s name.');return;}
      var c=await db.from('clients').insert({name:nm}).select('id').single();if(c.error){busy(b,false);err(f,'The client could not be saved.');return;}client=c.data.id;}
    var row={client_id:client,title:$('#ef-title').value.trim(),service_line:$('#ef-line').value.trim(),current_step:$('#ef-step').value,
      next_milestone:$('#ef-ms').value||null,started_on:$('#ef-start').value||null,status_note:note.value.trim()||null,
      require_mfa:$('#ef-mfa').checked,access_grace_days:Math.max(0,Math.min(365,+$('#ef-grace').value||0))};
    if(!row.title||!row.service_line){busy(b,false);err(f,'Enter a title and a service line.');return;}
    var r=g&&g.id?await db.from('engagements').update(row).eq('id',g.id).select('id').single():await db.from('engagements').insert(row).select('id').single();
    busy(b,false);if(r.error){err(f,'The engagement could not be saved.');return;}
    S.form=null;S.open[r.data.id]=1;flash(g&&g.id?'Saved. Clients see the change on their next visit.':'Engagement created. Invite its people next.');await refresh();};
}

function inviteForm(g){return '<form class="lzp-card tight" id="lzp-if"><h3>Invite to <span class="hl">'+esc(g.title)+'</span></h3><div class="lzp-form">'+
  '<div><label for="if-email">Email</label><input id="if-email" type="email" autocomplete="off" required></div>'+
  '<div><label for="if-role">Role</label><select id="if-role">'+ROLES.map(function(r){return '<option value="'+r[0]+'"'+(r[0]==='reviewer'?' selected':'')+'>'+r[1]+'</option>';}).join('')+'</select></div></div>'+
  '<p class="lzp-meta">A new address gets the LYPZA invitation email. Someone who already has an account sees the engagement the next time they sign in.</p>'+
  '<div class="lzp-actions"><button class="lzp-btn" type="submit" style="margin:0">Send invitation</button><button class="lzp-ghost" type="button" data-cancel>Cancel</button></div></form>';}

function bindInvite(g){var f=$('#lzp-if');f.querySelector('[data-cancel]').onclick=function(){S.form=null;draw();};
  f.onsubmit=async function(e){e.preventDefault();var b=f.querySelector('[type=submit]');busy(b,true);
    var em=$('#if-email').value.trim().toLowerCase();
    var r=await sb.functions.invoke('portal-admin',{body:{action:'invite',email:em,engagement_id:g.id,role:$('#if-role').value}});
    busy(b,false);
    if(r.error||!r.data||!r.data.ok){var m='The invitation could not be sent.';try{var j=await r.error.context.json();if(j&&j.error)m=j.error;}catch(x){}err(f,m);return;}
    S.form=null;S.open[g.id]=1;flash(r.data.new_account?'Invitation sent to '+em+'.':em+' already had an account. Access added; they see it at their next sign-in.');await refresh();};}

function uploadForm(g,prev){return '<form class="lzp-card tight" id="lzp-uf"><h3>'+(prev?'New version of <span class="hl">'+esc(prev.title)+'</span>':'Share a document with <span class="hl">'+esc(g.title)+'</span>')+'</h3>'+
  '<div class="lzp-drop" id="uf-drop">Drop a file here, or <label for="uf-file" style="display:inline;color:#c27152;text-decoration:underline;cursor:pointer">choose one</label>. Up to 100 MB.<input id="uf-file" type="file" hidden></div>'+
  '<div class="lzp-form" style="margin-top:14px"><div class="full"><label for="uf-title">Title clients see</label><input id="uf-title" maxlength="200" required value="'+esc(prev?prev.title:'')+'"'+(prev?' readonly':'')+'></div>'+
  '<div><label for="uf-ver">Version</label><input id="uf-ver" maxlength="20" required value="'+esc(prev?nextVersion(prev.version):'1.0')+'"></div></div>'+
  '<div class="lzp-progress" hidden id="uf-prog"><i></i></div>'+
  '<div class="lzp-actions"><button class="lzp-btn" type="submit" style="margin:0">Upload and share</button><button class="lzp-ghost" type="button" data-cancel>Cancel</button></div></form>';}

function bindUpload(g,prev){var f=$('#lzp-uf'),inp=$('#uf-file'),drop=$('#uf-drop'),file=null;
  f.querySelector('[data-cancel]').onclick=function(){S.form=null;draw();};
  function pick(x){if(!x)return;if(x.size>104857600){err(f,'That file is over 100 MB.');return;}file=x;
    drop.textContent=x.name+' · '+size(x.size);if(!prev&&!$('#uf-title').value)$('#uf-title').value=x.name.replace(/\.[^.]+$/,'');}
  inp.onchange=function(){pick(inp.files[0]);};
  ['dragenter','dragover'].forEach(function(t){drop.addEventListener(t,function(e){e.preventDefault();drop.classList.add('over');});});
  ['dragleave','drop'].forEach(function(t){drop.addEventListener(t,function(e){e.preventDefault();drop.classList.remove('over');});});
  drop.addEventListener('drop',function(e){pick(e.dataTransfer.files[0]);});
  f.onsubmit=async function(e){e.preventDefault();if(!file){err(f,'Choose a file first.');return;}
    var b=f.querySelector('[type=submit]');busy(b,true);var pg=$('#uf-prog');pg.hidden=false;pg.firstChild.style.width='35%';
    var title=$('#uf-title').value.trim(),ver=$('#uf-ver').value.trim();
    var ext=(file.name.match(/\.[a-z0-9]{1,8}$/i)||[''])[0].toLowerCase();
    var path=g.id+'/'+slug(title)+'-v'+slug(ver)+'-'+Date.now().toString(36)+ext;
    var up=await sb.storage.from('portal-documents').upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});
    if(up.error){busy(b,false);pg.hidden=true;err(f,'The upload failed. Try again.');return;}
    pg.firstChild.style.width='80%';
    var u=(await sb.auth.getUser()).data.user;
    var ins=await db.from('documents').insert({engagement_id:g.id,title:title,version:ver,storage_path:path,size_bytes:file.size,added_by:u&&u.id});
    if(ins.error){await sb.storage.from('portal-documents').remove([path]);busy(b,false);pg.hidden=true;err(f,'The document could not be recorded, so the upload was removed.');return;}
    pg.firstChild.style.width='100%';S.form=null;S.open[g.id]=1;flash(title+' v'+ver+' is shared.');await refresh();};}

function paneEngagements(pane){
  var A=S.A,q=(S.filter.eq||'').toLowerCase();
  var h='<div class="lzp-bar"><button class="lzp-btn" style="margin:0" id="lzp-new" type="button">New engagement</button><span class="sp"></span>'+
    '<input id="lzp-eq" type="search" placeholder="Filter engagements" value="'+esc(S.filter.eq||'')+'" aria-label="Filter engagements"></div>';
  if(S.form&&S.form.k==='eng'&&!S.form.id)h+=engForm();
  var list=A.engagements.filter(function(g){return !q||(g.title+' '+g.client+' '+g.service_line).toLowerCase().indexOf(q)>=0;});
  if(!list.length)h+='<div class="lzp-card"><p class="lzp-muted" style="margin:0">'+(A.engagements.length?'No engagement matches.':'No engagements yet. Create the first one above.')+'</p></div>';
  list.forEach(function(g){
    var open=!!S.open[g.id],members=A.people.filter(function(p){return p.memberships.some(function(m){return m.engagement_id===g.id;});});
    var docs=A.documents.filter(function(d){return d.engagement_id===g.id;});
    var ms=g.next_milestone?daysUntil(g.next_milestone):null;
    if(S.form&&S.form.id===g.id&&S.form.k==='eng'){h+=engForm(g);return;}
    h+='<section class="lzp-card tight"><div class="lzp-eng-head"><div><h3>'+esc(g.title)+(g.closed_on?'<span class="lzp-pill">closed '+fmtShort(g.closed_on)+'</span>':'')+(ms!=null&&ms<0&&!g.closed_on?'<span class="lzp-pill warn">milestone passed</span>':'')+'</h3>'+
      '<p class="lzp-meta" style="margin:0">'+esc(g.client)+' · '+esc(g.service_line)+(g.require_mfa?' · app code required':'')+'</p></div>'+
      '<div class="lzp-actions" style="margin:0"><button class="lzp-ghost" data-act="edit" data-id="'+g.id+'" type="button">Edit</button>'+
      '<button class="lzp-ghost" data-act="invite" data-id="'+g.id+'" type="button">Invite</button>'+
      '<button class="lzp-ghost" data-act="upload" data-id="'+g.id+'" type="button">Upload</button>'+
      '<button class="lzp-ghost" data-act="toggle" data-id="'+g.id+'" type="button" aria-expanded="'+open+'">'+(open?'Hide details':'Details')+'</button></div></div>'+
      stepsHtml(g.current_step)+
      '<div class="lzp-stats"><span><b>'+g.members+'</b> '+pl(g.members,'person','people')+'</span><span><b>'+g.documents+'</b> '+pl(g.documents,'document')+'</span><span><b>'+g.views+'</b> '+pl(g.views,'view')+'</span><span><b>'+g.downloads+'</b> '+pl(g.downloads,'download')+'</span><span>next milestone <b>'+(g.next_milestone?fmtShort(g.next_milestone):'none')+'</b></span><span>last client activity <b>'+when(g.last_client_activity)+'</b></span></div>';
    if(S.form&&S.form.id===g.id&&S.form.k==='invite')h+='<div style="margin-top:16px">'+inviteForm(g)+'</div>';
    if(S.form&&S.form.id===g.id&&S.form.k==='upload')h+='<div style="margin-top:16px">'+uploadForm(g,S.form.prev)+'</div>';
    if(open){
      h+=(g.status_note?'<p class="lzp-muted" style="margin:14px 0 0">'+esc(g.status_note)+'</p>':'')+
        '<h4>People</h4>'+(members.length?'<div class="lzp-scroll"><table class="lzp-table"><thead><tr><th>Email</th><th>Role</th><th>Last seen</th><th class="num">Sign-ins</th><th class="num">Downloads</th><th></th></tr></thead><tbody>'+
        members.map(function(p){var m=p.memberships.find(function(x){return x.engagement_id===g.id;});
          return '<tr><td>'+esc(p.email)+'<small>'+(p.mfa?'app code on':'email code')+' · added '+fmtShort(m.added_at)+'</small></td><td><select data-role="'+esc(p.id)+'" data-eng="'+g.id+'" aria-label="Role for '+esc(p.email)+'" style="width:auto;padding:6px 10px;font-size:13px">'+
          ROLES.map(function(r){return '<option value="'+r[0]+'"'+(r[0]===m.role?' selected':'')+'>'+r[1]+'</option>';}).join('')+'</select></td><td>'+when(p.last_seen)+'</td><td class="num">'+p.sessions+'</td><td class="num">'+p.downloads+'</td>'+
          '<td><button class="lzp-ghost warn" data-act="unmember" data-id="'+g.id+'" data-user="'+esc(p.id)+'" data-email="'+esc(p.email)+'" type="button">Remove</button></td></tr>';}).join('')+'</tbody></table></div>':'<p class="lzp-meta">Nobody has access yet.</p>')+
        '<h4>Documents</h4>'+(docs.length?'<div class="lzp-scroll"><table class="lzp-table"><thead><tr><th>Document</th><th>Shared</th><th class="num">Downloads</th><th>Last opened</th><th></th></tr></thead><tbody>'+
        byTitle(docs).map(function(v){return v.map(function(d,i){return '<tr><td>'+(i?'<span style="color:rgba(232,237,239,.55)">earlier · </span>':'')+esc(d.title)+' <span class="lzp-pill">v'+esc(d.version)+'</span><small>'+size(d.size_bytes)+'</small></td><td>'+fmtShort(d.added_at)+'</td><td class="num">'+d.downloads+'<small>'+d.downloaders+' people</small></td><td>'+when(d.last_download)+'</td>'+
          '<td style="white-space:nowrap">'+(i?'':'<button class="lzp-ghost" data-act="version" data-id="'+g.id+'" data-doc="'+esc(d.id)+'" type="button">New version</button> ')+
          '<button class="lzp-ghost" data-act="preview" data-doc="'+esc(d.id)+'" type="button">Open</button> '+
          '<button class="lzp-ghost warn" data-act="undoc" data-id="'+g.id+'" data-doc="'+esc(d.id)+'" type="button">Remove</button></td></tr>';}).join('');}).join('')+'</tbody></table></div>':'<p class="lzp-meta">No documents shared yet.</p>')+
        '<div class="lzp-actions">'+(g.closed_on?'<button class="lzp-ghost" data-act="reopen" data-id="'+g.id+'" type="button">Reopen engagement</button>':'<button class="lzp-ghost warn" data-act="close" data-id="'+g.id+'" type="button">Close engagement</button>')+
        '<span class="lzp-meta" style="margin:8px 0 0">'+(g.closed_on?'Clients keep access until '+fmt(new Date(new Date(g.closed_on+'T12:00:00').getTime()+g.access_grace_days*86400000).toISOString().slice(0,10))+'.':'Closing keeps client access for '+g.access_grace_days+' days, then it ends.')+'</span></div>';
    }
    h+='</section>';
  });
  pane.innerHTML=h;
  $('#lzp-new').onclick=function(){S.form={k:'eng'};draw();};
  var eq=$('#lzp-eq');eq.oninput=function(){S.filter.eq=eq.value;var p=eq.selectionStart;paneEngagements(pane);var n=$('#lzp-eq');n.focus();n.setSelectionRange(p,p);};
  if(S.form&&S.form.k==='eng')bindEngForm(S.form.id?A.engagements.find(function(g){return g.id===S.form.id;}):null);
  if(S.form&&S.form.k==='invite')bindInvite(A.engagements.find(function(g){return g.id===S.form.id;}));
  if(S.form&&S.form.k==='upload')bindUpload(A.engagements.find(function(g){return g.id===S.form.id;}),S.form.prev);
  $$('[data-role]').forEach(function(s){s.onchange=async function(){s.disabled=true;
    var r=await db.from('members').update({role:s.value}).eq('engagement_id',s.getAttribute('data-eng')).eq('user_id',s.getAttribute('data-role'));
    flash(r.error?'The role could not be changed.':'Role changed.',!r.error);await refresh();};});
  $$('[data-act]').forEach(function(b){b.onclick=function(){act(b);};});
}

var armed=null;
function confirmTwice(b,label){if(armed===b){armed=null;return true;}if(armed)armed.textContent=armed.getAttribute('data-label');
  b.setAttribute('data-label',b.textContent);b.textContent=label;armed=b;setTimeout(function(){if(armed===b){b.textContent=b.getAttribute('data-label');armed=null;}},4000);return false;}

async function act(b){var a=b.getAttribute('data-act'),id=b.getAttribute('data-id'),A=S.A;
  if(a==='toggle'){S.open[id]=!S.open[id];draw();return;}
  if(a==='edit'){S.form={k:'eng',id:id};draw();return;}
  if(a==='invite'){S.form={k:'invite',id:id};draw();var x=$('#if-email');if(x)x.focus();return;}
  if(a==='upload'){S.form={k:'upload',id:id};draw();return;}
  if(a==='version'){S.form={k:'upload',id:id,prev:A.documents.find(function(d){return d.id===b.getAttribute('data-doc');})};draw();return;}
  if(a==='preview'){download(b);return;}
  if(a==='unmember'){if(!confirmTwice(b,'Confirm remove'))return;busy(b,true);
    var r=await db.from('members').delete().eq('engagement_id',id).eq('user_id',b.getAttribute('data-user'));
    flash(r.error?'Access could not be removed.':b.getAttribute('data-email')+' no longer has access.',!r.error);await refresh();return;}
  if(a==='undoc'){if(!confirmTwice(b,'Confirm remove'))return;busy(b,true);
    var d=A.documents.find(function(x){return x.id===b.getAttribute('data-doc');});
    var r2=await db.from('documents').delete().eq('id',d.id);
    if(!r2.error)await sb.storage.from('portal-documents').remove([d.storage_path]);
    flash(r2.error?'The document could not be removed.':d.title+' v'+d.version+' is removed.',!r2.error);await refresh();return;}
  if(a==='close'||a==='reopen'){if(a==='close'&&!confirmTwice(b,'Confirm close'))return;busy(b,true);
    var r3=await db.from('engagements').update({closed_on:a==='close'?today():null}).eq('id',id);
    flash(r3.error?'The engagement could not be updated.':(a==='close'?'Engagement closed.':'Engagement reopened.'),!r3.error);await refresh();return;}
}

/* People */
function panePeople(pane){var A=S.A,eng={};A.engagements.forEach(function(g){eng[g.id]=g;});
  var h='<div class="lzp-card tight"><h3>People with <span class="hl">access</span></h3><p class="lzp-meta" style="margin:0 0 12px">Everyone invited to at least one engagement. Invite or remove people from an engagement\'s card.</p>'+
    (A.people.length?'<div class="lzp-scroll"><table class="lzp-table"><thead><tr><th>Email</th><th>Engagements</th><th>Last seen</th><th class="num">Sign-ins</th><th class="num">Minutes</th><th class="num">Downloads</th><th>Sign-in</th></tr></thead><tbody>'+
    A.people.map(function(p){return '<tr><td>'+esc(p.email)+'<small>account since '+fmtShort(p.created_at)+'</small></td><td>'+p.memberships.map(function(m){var g=eng[m.engagement_id];return esc(g?g.title:'—')+' <small>'+esc(m.role)+'</small>';}).join('')+'</td>'+
      '<td>'+(p.sessions?when(p.last_seen):'<span class="lzp-pill warn">not yet</span>')+'</td><td class="num">'+p.sessions+'</td><td class="num">'+p.minutes+'</td><td class="num">'+p.downloads+'</td><td>'+(p.mfa?'app code':'email code')+'</td></tr>';}).join('')+'</tbody></table></div>':'<p class="lzp-meta">Nobody has been invited yet.</p>')+'</div>';
  pane.innerHTML=h;}

/* Activity */
function paneActivity(pane){var A=S.A,F=S.filter;
  var rows=A.feed.filter(function(f){if(F.kind&&kindOf(f)!==F.kind)return false;if(F.eng&&f.engagement_id!==F.eng)return false;
    if(F.q){var t=((f.email||'')+' '+(EVENTS[f.event]||f.event)+' '+(f.engagement||'')+' '+(f.document||'')+' '+JSON.stringify(f.detail||{})).toLowerCase();if(t.indexOf(F.q.toLowerCase())<0)return false;}return true;});
  var h='<div class="lzp-bar"><select id="ac-kind" aria-label="Kind of activity">'+KINDS.map(function(k){return '<option value="'+k[0]+'"'+(F.kind===k[0]?' selected':'')+'>'+k[1]+'</option>';}).join('')+'</select>'+
    '<select id="ac-eng" aria-label="Engagement"><option value="">All engagements</option>'+A.engagements.map(function(g){return '<option value="'+g.id+'"'+(F.eng===g.id?' selected':'')+'>'+esc(g.title)+'</option>';}).join('')+'</select>'+
    '<input id="ac-q" type="search" placeholder="Search people, documents…" value="'+esc(F.q)+'" aria-label="Search activity"><span class="sp"></span>'+
    '<span class="lzp-meta" style="margin:0">'+rows.length+' of '+A.feed.length+'</span><button class="lzp-ghost" id="ac-csv" type="button">Export CSV</button></div>'+
    '<div class="lzp-card tight">'+(rows.length?'<ul class="lzp-list">'+rows.map(function(f){var d=f.detail||{};
      var what=EVENTS[f.event]||f.event,obj=f.document||d.title||(f.event==='member.invite'?d.email:'')||'';
      return '<li><span class="lzp-dot '+(f.by_operator?'dim':f.event==='document.link'?'ok':'')+'"></span><b style="font-weight:600">'+esc(f.by_operator?'You':(f.email||'System'))+'</b> · '+esc(what)+(obj?' <span style="color:#c27152">'+esc(obj)+'</span>':'')+
        (d.role&&/^member/.test(f.event)?' as '+esc(d.role):'')+(d.step_from?' ('+esc(stepName(d.step_from))+' → '+esc(stepName(d.step))+')':'')+(d.device?' on '+esc(d.device):'')+
        '<small>'+stamp(f.at)+(f.engagement?' · '+esc(f.engagement):'')+'</small></li>';}).join('')+'</ul>':'<p class="lzp-meta">No activity matches.</p>')+
    '<p class="lzp-meta">Shows the latest 300 events. Every download, invitation and change is kept in the record.</p></div>';
  pane.innerHTML=h;
  $('#ac-kind').onchange=function(){F.kind=this.value;paneActivity(pane);};
  $('#ac-eng').onchange=function(){F.eng=this.value;paneActivity(pane);};
  var q=$('#ac-q');q.oninput=function(){F.q=q.value;var p=q.selectionStart;paneActivity(pane);var n=$('#ac-q');n.focus();n.setSelectionRange(p,p);};
  $('#ac-csv').onclick=function(){var c=function(v){v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';};
    var csv=['time,who,event,engagement,document,detail'].concat(rows.map(function(f){return [f.at,f.by_operator?'operator':f.email,EVENTS[f.event]||f.event,f.engagement,f.document,JSON.stringify(f.detail||{})].map(c).join(',');})).join('\r\n');
    var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'}));a.download='lypza-portal-activity-'+today()+'.csv';document.body.appendChild(a);a.click();a.remove();};
}

async function signOut(){try{await db.rpc('track',{p_event:'signout'});}catch(x){}stopTracking();await sb.auth.signOut();email='';showEmail();}
sb.auth.onAuthStateChange(function(ev){if(ev==='SIGNED_OUT'){stopTracking();showEmail();}});
route();
})();
