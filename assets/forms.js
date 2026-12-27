/* LYPZA engagement forms: owner-only fillable documents that become branded PDFs.
   Drafts and finals live in portal.form_records (operator only, aal2).
   A final PDF + JSON go to the vault-mirror bucket; tools/vault-pull.mjs copies them
   into the matching vault engagement folder. Sharing copies the PDF into
   portal-documents and adds a portal.documents row the client can see. */
(function(){
'use strict';
var FORMS=window.LZ_FORMS||[], DOMAINS=window.LZ_DOMAINS||{};
var C={bg:'#0b0d0f',panel:'#111417',head:'#15191c',ink:'#e8edef',muted:'#9aa4ab',faint:'#6f7a82',
  link:'#c27152',terra:'#9e5539',bronze:'#a87a40',purple:'#962a96',blue:'#33507a',white:'#ffffff'};
var PREPARER='Frederick Ainoo, PhD';
var RECURRING={status:1,change:1,invoice:1,acceptance:1};
var X={}; // pane state

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild;}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function formOf(k){for(var i=0;i<FORMS.length;i++)if(FORMS[i].key===k)return FORMS[i];return null;}
function note(t,ok){var n=X.root&&X.root.querySelector('[data-f-msg]');if(n){n.textContent=t;n.className=ok?'lzp-ok':'lzp-err';}}
function shortTitle(s){return String(s||'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'Document';}

/* ---------- naming ---------- */
function codeParts(vc){var m=String(vc||'').match(/^LZ-([A-Z0-9]+)-(\d{4})_/);return m?{client:m[1],yynn:m[2]}:null;}
function docId(rec,f){
  var p=codeParts(X.eng&&X.eng.vault_code);if(!p)return '';
  var t=f.docType+(RECURRING[f.key]?String((rec.data&&rec.data._seq)||1).padStart(2,'0'):'');
  return 'LZ-'+p.client+'-'+p.yynn+'-'+t+'-v'+rec.version;
}
function fileBase(rec,f){var id=docId(rec,f);return id?id+'_'+shortTitle(f.short||f.title):'';}

/* ---------- pane ---------- */
function pane(root,ctx){
  X.root=root;X.sb=ctx.sb;X.db=ctx.db;
  root.innerHTML='<div class="lzp-card"><p class="lzp-muted">Loading engagements\u2026</p></div>';
  X.db.from('engagements').select('id,title,service_line,vault_code,clients(name)').order('created_at',{ascending:false}).then(function(r){
    if(r.error){root.innerHTML='<div class="lzp-card"><p class="lzp-err">Could not read engagements: '+esc(r.error.message)+'</p></div>';return;}
    X.engs=r.data||[];
    if(!X.eng&&X.engs.length)X.eng=X.engs[0];
    else if(X.eng)X.eng=X.engs.filter(function(e){return e.id===X.eng.id;})[0]||X.engs[0];
    X.rec?drawEditor():drawList();
  });
}

function drawList(){
  var root=X.root,e=X.eng;
  if(!X.engs.length){root.innerHTML='<div class="lzp-card"><h2>Engagement forms</h2><p class="lzp-muted">Add an engagement first. Forms belong to an engagement.</p></div>';return;}
  var opts=X.engs.map(function(g){return '<option value="'+g.id+'"'+(e&&g.id===e.id?' selected':'')+'>'+esc((g.clients&&g.clients.name?g.clients.name+' \u00b7 ':'')+g.title)+'</option>';}).join('');
  root.innerHTML='<div class="lzp-card"><h2>Engagement forms</h2>'+
    '<p class="lzp-muted">Only you can see these. Fill a form, finalize it into a branded PDF, then share it with the client when you choose.</p>'+
    '<div class="lzp-grid2"><label>Engagement<select data-f-eng>'+opts+'</select></label>'+
    '<label>Vault folder code<input data-f-vc placeholder="LZ-ACME-2601_DDD_short-name" value="'+esc(e.vault_code||'')+'"></label></div>'+
    '<p class="lzp-meta">The folder code names every file and its vault backup folder: LZ-{client}-{yynn}_{'+Object.keys(DOMAINS).join('|')+'}_{short-name}.</p>'+
    '<button class="lzp-ghost" data-f-savevc>Save folder code</button> <span data-f-msg></span></div>'+
    '<div class="lzp-card"><h2>Documents</h2><div data-f-list><p class="lzp-muted">Loading\u2026</p></div></div>';
  root.querySelector('[data-f-eng]').onchange=function(){X.eng=X.engs.filter(function(g){return g.id===this.value;},this)[0];drawList();};
  root.querySelector('[data-f-savevc]').onclick=saveVaultCode;
  X.db.from('form_records').select('id,form_key,title,version,status,data,file_path,finalized_at,shared_document_id,updated_at').eq('engagement_id',e.id).order('updated_at',{ascending:false}).then(function(r){
    var box=root.querySelector('[data-f-list]');if(!box)return;
    if(r.error){box.innerHTML='<p class="lzp-err">Could not read forms: '+esc(r.error.message)+'</p>';return;}
    X.records=r.data||[];
    box.innerHTML='<table class="lzp-table"><thead><tr><th>#</th><th>Document</th><th>Records</th><th></th></tr></thead><tbody>'+
      FORMS.map(function(f){
        var recs=X.records.filter(function(x){return x.form_key===f.key;});
        var list=recs.map(function(x){return '<button class="lzp-link" data-f-open="'+x.id+'">'+esc(x.title)+' \u00b7 v'+esc(x.version)+' \u00b7 '+(x.status==='final'?(x.shared_document_id?'shared':'final'):'draft')+'</button>';}).join('<br>')||'<span class="lzp-muted">None yet</span>';
        var canNew=RECURRING[f.key]||!recs.length;
        return '<tr><td class="num">'+f.num+'</td><td>'+esc(f.title)+'<div class="lzp-meta">'+esc(f.purpose||'')+'</div></td><td>'+list+'</td><td>'+(canNew?'<button class="lzp-btn" data-f-new="'+f.key+'">New</button>':'')+'</td></tr>';
      }).join('')+'</tbody></table>';
    box.querySelectorAll('[data-f-new]').forEach(function(b){b.onclick=function(){newRecord(b.getAttribute('data-f-new'));};});
    box.querySelectorAll('[data-f-open]').forEach(function(b){b.onclick=function(){X.rec=X.records.filter(function(x){return x.id===b.getAttribute('data-f-open');})[0];drawEditor();};});
  });
}

async function saveVaultCode(){
  var v=X.root.querySelector('[data-f-vc]').value.trim();
  if(v&&!/^LZ-[A-Z0-9]+-\d{4}_(DDD|GRC|DRA|TRN|ADV)_[a-z0-9-]+$/.test(v)){note('Use the form LZ-ACME-2601_DDD_short-name (capital client code, four digits, a domain, a lowercase short name).');return;}
  var r=await X.db.from('engagements').update({vault_code:v||null}).eq('id',X.eng.id);
  if(r.error){note('Not saved: '+r.error.message);return;}
  X.eng.vault_code=v||null;note('Folder code saved.',true);
}

function newRecord(key){
  var f=formOf(key),data={};
  if(RECURRING[key]){data._seq=X.records.filter(function(x){return x.form_key===key;}).length+1;}
  var e=X.eng;
  if(e.clients&&e.clients.name){data.organization=e.clients.name;data.client=e.clients.name;}
  X.rec={id:null,form_key:key,title:f.title+(data._seq?' '+data._seq:''),version:'1.0',status:'draft',data:data};
  drawEditor();
}

/* ---------- editor ---------- */
function fieldHtml(fd,val,lock){
  var dis=lock?' disabled':'',id='f_'+fd.id,req=fd.required?' <span class="lzp-faint">required</span>':'';
  var help=fd.help?'<div class="lzp-meta">'+esc(fd.help)+'</div>':'';
  if(val==null&&fd.value!=null)val=fd.value;
  var lab='<span>'+esc(fd.label)+req+'</span>';
  switch(fd.type){
    case 'textarea':return '<label class="lzf-wide">'+lab+'<textarea rows="4" data-k="'+fd.id+'"'+dis+'>'+esc(val||'')+'</textarea>'+help+'</label>';
    case 'select':return '<label>'+lab+'<select data-k="'+fd.id+'"'+dis+'><option value=""></option>'+(fd.options||[]).map(function(o){return '<option'+(o===val?' selected':'')+'>'+esc(o)+'</option>';}).join('')+'</select>'+help+'</label>';
    case 'radio':return '<fieldset class="lzf-wide"><legend>'+esc(fd.label)+'</legend>'+(fd.options||[]).map(function(o){return '<label class="lzf-inline"><input type="radio" name="'+id+'" data-k="'+fd.id+'" value="'+esc(o)+'"'+(o===val?' checked':'')+dis+'> '+esc(o)+'</label>';}).join('')+help+'</fieldset>';
    case 'checkbox':
      if(fd.options){var arr=Array.isArray(val)?val:[];return '<fieldset class="lzf-wide"><legend>'+esc(fd.label)+'</legend>'+fd.options.map(function(o){return '<label class="lzf-inline"><input type="checkbox" data-k="'+fd.id+'" data-multi value="'+esc(o)+'"'+(arr.indexOf(o)>=0?' checked':'')+dis+'> '+esc(o)+'</label>';}).join('')+help+'</fieldset>';}
      return '<label class="lzf-inline lzf-wide"><input type="checkbox" data-k="'+fd.id+'"'+(val?' checked':'')+dis+'> '+esc(fd.label)+help+'</label>';
    case 'table':
      var rows=Array.isArray(val)&&val.length?val:[];var n=Math.max(rows.length,fd.rows||3);
      var h='<div class="lzf-wide"><span>'+esc(fd.label)+'</span>'+help+'<div class="lzf-tablewrap"><table class="lzp-table lzf-table" data-k="'+fd.id+'" data-table><thead><tr>'+fd.columns.map(function(c){return '<th>'+esc(c.label)+'</th>';}).join('')+'</tr></thead><tbody>';
      for(var r=0;r<n;r++){h+='<tr>'+fd.columns.map(function(c){var v=(rows[r]||{})[c.id];var t=c.type==='date'?'date':(c.type==='number'||c.type==='money')?'number':'text';return '<td><input type="'+t+'" data-c="'+c.id+'" value="'+esc(v==null?'':v)+'"'+(t==='number'?' step="any"':'')+dis+'></td>';}).join('')+'</tr>';}
      return h+'</tbody></table></div>'+(lock?'':'<button type="button" class="lzp-ghost" data-addrow="'+fd.id+'">Add row</button>')+'</div>';
    default:
      var t={date:'date',number:'number',money:'number',email:'email'}[fd.type]||'text';
      return '<label>'+lab+'<input type="'+t+'" data-k="'+fd.id+'" value="'+esc(val==null?'':val)+'"'+(t==='number'?' step="any"':'')+dis+'>'+help+'</label>';
  }
}

function drawEditor(){
  var rec=X.rec,f=formOf(rec.form_key),lock=rec.status==='final',d=rec.data||{};
  var id=docId(rec,f);
  X.root.innerHTML='<div class="lzp-card"><button class="lzp-link" data-f-back>\u2190 All forms</button>'+
    '<h2>'+esc(f.title)+'</h2><p class="lzp-muted">'+esc(f.purpose||'')+'</p>'+
    '<div class="lzp-grid2"><label>Title<input data-f-title value="'+esc(rec.title)+'"'+(lock?' disabled':'')+'></label>'+
    '<label>Version<input data-f-ver value="'+esc(rec.version)+'"'+(lock?' disabled':'')+'></label></div>'+
    '<p class="lzp-meta">'+(id?'Document ID '+esc(id):'Set the vault folder code on the forms page to give this a document ID.')+' \u00b7 '+esc(f.classification)+' \u00b7 Prepared by '+PREPARER+' \u00b7 '+(lock?'Final'+(rec.shared_document_id?', shared with the client':''):'Draft')+'</p></div>'+
    '<form class="lzf" data-f-form>'+f.sections.map(function(s){return '<div class="lzp-card"><h3>'+esc(s.title)+'</h3>'+(s.note?'<p class="lzp-meta">'+esc(s.note)+'</p>':'')+'<div class="lzf-grid">'+s.fields.map(function(fd){return fieldHtml(fd,d[fd.id],lock);}).join('')+'</div></div>';}).join('')+'</form>'+
    '<div class="lzp-card lzf-actions">'+(lock?'':'<button class="lzp-ghost" data-f-save>Save draft</button> ')+
    '<button class="lzp-ghost" data-f-preview>Preview PDF</button> '+
    (lock?'':'<button class="lzp-btn" data-f-final>Finalize</button> ')+
    (lock&&!rec.shared_document_id?'<button class="lzp-btn" data-f-share>Share with client</button> ':'')+
    (lock?'<button class="lzp-ghost" data-f-revise>New version</button> ':'')+
    '<span data-f-msg></span></div>';
  var q=function(s){return X.root.querySelector(s);};
  q('[data-f-back]').onclick=function(){X.rec=null;drawList();};
  X.root.querySelectorAll('[data-addrow]').forEach(function(b){b.onclick=function(){var t=X.root.querySelector('table[data-k="'+b.getAttribute('data-addrow')+'"] tbody');var tr=t.rows[0].cloneNode(true);tr.querySelectorAll('input').forEach(function(i){i.value='';});t.appendChild(tr);};});
  if(q('[data-f-save]'))q('[data-f-save]').onclick=function(){save('draft');};
  q('[data-f-preview]').onclick=preview;
  if(q('[data-f-final]'))q('[data-f-final]').onclick=finalize;
  if(q('[data-f-share]'))q('[data-f-share]').onclick=share;
  if(q('[data-f-revise]'))q('[data-f-revise]').onclick=revise;
}

function collect(){
  var rec=X.rec,f=formOf(rec.form_key);if(rec.status==='final')return rec.data;
  var form=X.root.querySelector('[data-f-form]'),d={};
  if(rec.data&&rec.data._seq)d._seq=rec.data._seq;
  f.sections.forEach(function(s){s.fields.forEach(function(fd){
    if(fd.type==='table'){var t=form.querySelector('table[data-k="'+fd.id+'"]');d[fd.id]=[].slice.call(t.tBodies[0].rows).map(function(tr){var o={},any=false;tr.querySelectorAll('input').forEach(function(i){o[i.getAttribute('data-c')]=i.value.trim();if(i.value.trim())any=true;});return any?o:null;}).filter(Boolean);return;}
    if(fd.type==='radio'){var c=form.querySelector('input[name="f_'+fd.id+'"]:checked');d[fd.id]=c?c.value:'';return;}
    if(fd.type==='checkbox'&&fd.options){d[fd.id]=[].slice.call(form.querySelectorAll('input[data-k="'+fd.id+'"]:checked')).map(function(i){return i.value;});return;}
    var i=form.querySelector('[data-k="'+fd.id+'"]');if(!i)return;
    d[fd.id]=i.type==='checkbox'?i.checked:i.value.trim();
  });});
  rec.title=X.root.querySelector('[data-f-title]').value.trim()||f.title;
  rec.version=X.root.querySelector('[data-f-ver]').value.trim()||'1.0';
  rec.data=d;return d;
}

function missing(){var f=formOf(X.rec.form_key),d=X.rec.data,out=[];f.sections.forEach(function(s){s.fields.forEach(function(fd){if(fd.required){var v=d[fd.id];if(v==null||v===''||(Array.isArray(v)&&!v.length))out.push(fd.label);}});});return out;}

async function save(status,extra){
  collect();var rec=X.rec;
  var row=Object.assign({engagement_id:X.eng.id,form_key:rec.form_key,title:rec.title,version:rec.version,status:status,data:rec.data},extra||{});
  var r=rec.id?await X.db.from('form_records').update(row).eq('id',rec.id).select().single():await X.db.from('form_records').insert(row).select().single();
  if(r.error){note('Not saved: '+r.error.message);return false;}
  X.rec=r.data;if(status==='draft'){note('Draft saved.',true);}return true;
}

async function preview(){
  collect();note('Building the PDF\u2026',true);
  try{var bytes=await buildPdf(X.rec,formOf(X.rec.form_key));openBlob(bytes);note('Preview opened in a new tab.',true);}catch(e){note('Could not build the PDF: '+e.message);}
}
function openBlob(bytes){var u=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));var a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},60000);}

async function finalize(){
  collect();var f=formOf(X.rec.form_key);
  if(!X.eng.vault_code){note('Set the vault folder code on the forms page first. It names the file and its backup folder.');return;}
  var miss=missing();if(miss.length){note('Fill the required fields first: '+miss.join(', ')+'.');return;}
  if(!confirm('Finalize '+X.rec.title+' v'+X.rec.version+'? The PDF is generated and the form locks. Changes after this need a new version.'))return;
  note('Building the PDF\u2026',true);
  try{
    var bytes=await buildPdf(X.rec,f),base=fileBase(X.rec,f),dir=X.eng.vault_code+'/'+f.folder+'/';
    var st=X.sb.storage.from('vault-mirror');
    var up=await st.upload(dir+base+'.pdf',new Blob([bytes],{type:'application/pdf'}),{upsert:true,contentType:'application/pdf'});
    if(up.error)throw new Error(up.error.message);
    var meta={document_id:docId(X.rec,f),form:f.key,title:X.rec.title,version:X.rec.version,engagement:X.eng.title,vault_code:X.eng.vault_code,finalized_at:new Date().toISOString(),data:X.rec.data};
    var up2=await st.upload(dir+base+'.json',new Blob([JSON.stringify(meta,null,2)],{type:'application/json'}),{upsert:true,contentType:'application/json'});
    if(up2.error)throw new Error(up2.error.message);
    X.rec.status='draft';// collect() still reads the form
    if(!await save('final',{file_path:dir+base+'.pdf',finalized_at:meta.finalized_at}))return;
    drawEditor();note('Finalized. The PDF is in the vault backup queue.',true);
  }catch(e){note('Could not finalize: '+e.message);}
}

async function share(){
  var rec=X.rec,f=formOf(rec.form_key);
  if(!confirm('Share '+rec.title+' v'+rec.version+' with everyone on this engagement? They will see it in their portal.'))return;
  note('Sharing\u2026',true);
  var dl=await X.sb.storage.from('vault-mirror').download(rec.file_path);
  if(dl.error){note('Could not read the final PDF: '+dl.error.message);return;}
  var name=rec.file_path.split('/').pop(),path=X.eng.id+'/'+name;
  var up=await X.sb.storage.from('portal-documents').upload(path,dl.data,{upsert:false,contentType:'application/pdf'});
  if(up.error){note('Could not upload: '+up.error.message);return;}
  var u=(await X.sb.auth.getUser()).data.user;
  var ins=await X.db.from('documents').insert({engagement_id:X.eng.id,title:rec.title,version:rec.version,storage_path:path,size_bytes:dl.data.size,added_by:u&&u.id}).select('id').single();
  if(ins.error){await X.sb.storage.from('portal-documents').remove([path]);note('Not shared: '+ins.error.message);return;}
  var r=await X.db.from('form_records').update({shared_document_id:ins.data.id}).eq('id',rec.id).select().single();
  if(r.error){note('Shared, but the form did not record it: '+r.error.message);return;}
  X.rec=r.data;drawEditor();note('Shared. The client sees it under their engagement documents.',true);
}

function revise(){
  var rec=X.rec,m=String(rec.version).match(/^(\d+)(?:\.(\d+))?$/);
  X.rec={id:null,form_key:rec.form_key,title:rec.title,version:m?m[1]+'.'+((+(m[2]||0))+1):rec.version+'-r',status:'draft',data:JSON.parse(JSON.stringify(rec.data||{}))};
  drawEditor();note('New version started from the final. Save it to keep it.',true);
}

/* ---------- PDF ---------- */
var FONTS=null,IMGS=null;
async function fetchBytes(u){var r=await fetch(u);if(!r.ok)throw new Error('Missing '+u);return new Uint8Array(await r.arrayBuffer());}
async function loadAssets(){
  if(!FONTS){FONTS=await Promise.all(['poppins-latin-400-normal','poppins-latin-500-normal','poppins-latin-600-normal','jetbrains-mono-latin-400-normal','jetbrains-mono-latin-500-normal'].map(function(n){return fetchBytes('assets/fonts/'+n+'.ttf');}));}
  if(!IMGS){IMGS=await Promise.all([fetchBytes('assets/brand/lypza-wordmark.png'),fetchBytes('assets/brand/lypza-mark.png')]);}
}
function hex(h,P){var n=parseInt(h.slice(1),16);return P.rgb((n>>16&255)/255,(n>>8&255)/255,(n&255)/255);}
function mix(a,b,t){var x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);function c(s){return Math.round(((x>>s)&255)*(1-t)+((y>>s)&255)*t);}return '#'+[c(16),c(8),c(0)].map(function(v){return v.toString(16).padStart(2,'0');}).join('');}
function gradAt(t){var s=[[0,C.terra],[.35,C.bronze],[.68,C.purple],[1,C.blue]];for(var i=1;i<s.length;i++)if(t<=s[i][0])return mix(s[i-1][1],s[i][1],(t-s[i-1][0])/(s[i][0]-s[i-1][0]));return C.blue;}
function clean(s){return String(s==null?'':s).replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014]/g,'-').replace(/\u2026/g,'...').replace(/\t/g,' ').replace(/[^\x0a\x20-\x7e\u00a0-\u017f\u00b7]/g,'');}
function splitHeading(t){
  var i=t.lastIndexOf(':');if(i>0)return [t.slice(0,i+1)+' ',t.slice(i+1).trim()];
  var m=t.match(/^(.*)( and | & )(.*)$/);if(m)return [m[1]+m[2],m[3]];
  i=t.lastIndexOf(',');if(i>0)return [t.slice(0,i+1)+' ',t.slice(i+1).trim()];
  i=t.lastIndexOf(' ');return i>0?[t.slice(0,i+1),t.slice(i+1)]:['',t];
}
function fmtVal(fd,v){
  if(v==null||v==='')return '';
  if(Array.isArray(v))return v.join(', ');
  if(v===true)return 'Yes';if(v===false)return '';
  if(fd.type==='money'&&v!==''&&!isNaN(+v))return 'USD '+(+v).toLocaleString('en-US',{minimumFractionDigits:+v%1?2:0,maximumFractionDigits:2});
  if(fd.type==='date'&&/^\d{4}-\d{2}-\d{2}$/.test(v)){var d=new Date(v+'T12:00:00');return d.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});}
  return String(v);
}

async function buildPdf(rec,f){
  var P=window.PDFLib;if(!P||!window.fontkit)throw new Error('PDF library not loaded');
  await loadAssets();
  var doc=await P.PDFDocument.create();doc.registerFontkit(window.fontkit);
  var F={r:await doc.embedFont(FONTS[0],{subset:false}),m:await doc.embedFont(FONTS[1],{subset:false}),b:await doc.embedFont(FONTS[2],{subset:false}),mono:await doc.embedFont(FONTS[3],{subset:false}),monoM:await doc.embedFont(FONTS[4],{subset:false})};
  var wm=await doc.embedPng(IMGS[0]),mk=await doc.embedPng(IMGS[1]);
  doc.setTitle(clean(rec.title+' v'+rec.version));doc.setAuthor(PREPARER);doc.setCreator('LYPZA client portal');doc.setProducer('LYPZA LLC');
  var W=612,H=792,M=54,CW=W-2*M,page,y,pages=[];
  var client=clean((X.eng.clients&&X.eng.clients.name)||rec.data.organization||'Client');
  var id=docId(rec,f)||'DRAFT';
  function rgb(h){return hex(h,P);}
  function newPage(){if(pages.length>=80)throw new Error('Layout ran past 80 pages at y='+y);page=doc.addPage([W,H]);pages.push(page);page.drawRectangle({x:0,y:0,width:W,height:H,color:rgb(C.bg)});y=H-M;}
  function line(x1,y1,x2,y2,col,a,w){page.drawLine({start:{x:x1,y:y1},end:{x:x2,y:y2},color:rgb(col),opacity:a,thickness:w||0.75});}
  function gradRule(x,yy,w,h){var n=60;for(var i=0;i<n;i++)page.drawRectangle({x:x+w*i/n,y:yy,width:w/n+0.3,height:h,color:rgb(gradAt(i/(n-1)))});}
  function text(s,x,yy,font,size,col,opts){var t=clean(s),mw=opts&&opts.maxWidth;if(mw){while(t.length>1&&font.widthOfTextAtSize(t,size)>mw)t=t.slice(0,-1);}page.drawText(t,{x:x,y:yy,font:font,size:size,color:rgb(col)});}
  function wrap(s,font,size,width){var out=[];clean(s).split('\n').forEach(function(par){var words=par.split(/ +/),cur='';words.forEach(function(w){var t=cur?cur+' '+w:w;if(font.widthOfTextAtSize(t,size)<=width||!cur)cur=t;else{out.push(cur);cur=w;}
      while(font.widthOfTextAtSize(cur,size)>width&&cur.length>1){var k=cur.length;while(k>1&&font.widthOfTextAtSize(cur.slice(0,k),size)>width)k--;out.push(cur.slice(0,k));cur=cur.slice(k);}});out.push(cur);});return out;}
  function need(h){if(y-h<M+30){newPage();}}
  function rrect(x,yy,w,h,r,col,op){page.drawSvgPath('M'+(x+r)+' 0 H'+(x+w-r)+' Q'+(x+w)+' 0 '+(x+w)+' '+r+' V'+(h-r)+' Q'+(x+w)+' '+h+' '+(x+w-r)+' '+h+' H'+(x+r)+' Q'+x+' '+h+' '+x+' '+(h-r)+' V'+r+' Q'+x+' 0 '+(x+r)+' 0 Z',{x:0,y:yy+h,color:rgb(col),opacity:op==null?1:op});}

  newPage();
  // header band
  var HB=112,top=H;
  for(var i=0;i<40;i++)page.drawRectangle({x:0,y:top-HB+HB*i/40,width:W,height:HB/40+0.3,color:rgb(mix(C.bg,C.panel,i/39))});
  function hb(fx,fy){return [fx*W,top-fy*HB];}
  [[.588,0,1,.8,C.bronze,.6],[.662,0,1,.613,C.purple,.45],[.735,0,1,.427,C.link,.22],[.515,1,.784,0,C.white,.06],[.613,1,.882,0,C.white,.06],[.711,1,.98,0,C.white,.05]].forEach(function(l){var a=hb(l[0],l[1]),b=hb(l[2],l[3]);line(a[0],a[1],b[0],b[1],l[4],l[5]);});
  var cc=hb(.858,.267);page.drawCircle({x:cc[0],y:cc[1],size:34.5,borderColor:rgb(C.white),borderOpacity:.07,borderWidth:.75});page.drawCircle({x:cc[0],y:cc[1],size:2.25,color:rgb(C.terra)});
  gradRule(0,top-2.25,W,2.25);
  line(0,top-HB,W,top-HB,C.white,.08);
  var chipH=19.5+9,chipW=110+15,chipY=top-21-chipH;
  rrect(M,chipY,chipW,chipH,4.5,'#bfb8ad');
  page.drawImage(wm,{x:M+7.5,y:chipY+4.5,width:110,height:19.5});
  var sec=clean(f.num+' \u00b7 '+(f.short||f.title)).toUpperCase(),dn=clean(rec.title);
  text(sec,W-M-F.mono.widthOfTextAtSize(sec,9),chipY+chipH-9,F.mono,9,C.link);
  text(dn,W-M-F.mono.widthOfTextAtSize(dn,9),chipY+chipH-22,F.mono,9,C.muted);
  var r2=clean(client+' \u00b7 '+id+' \u00b7 REV '+rec.version+' \u00b7 '+fmtVal({type:'date'},today())).toUpperCase();
  text(r2,M,chipY-19.5,F.mono,9,C.muted);
  y=top-HB-36;

  // title
  var parts=splitHeading(clean(rec.title||f.title)),ts=30;
  while(F.b.widthOfTextAtSize(parts[0]+parts[1],ts)>CW&&ts>18)ts-=1;
  text(parts[0],M,y-ts,F.b,ts,C.ink);text(parts[1],M+F.b.widthOfTextAtSize(parts[0],ts),y-ts,F.b,ts,C.link);
  y-=ts+12;
  if(f.purpose){wrap(f.purpose,F.r,10.5,CW).forEach(function(l){text(l,M,y-10.5,F.r,10.5,C.muted);y-=16;});}
  y-=10;

  // control block
  var cells=[['Client',client],['Engagement',clean(X.eng.title)],['Version',rec.version],['Date',fmtVal({type:'date'},(rec.finalized_at||'').slice(0,10)||today())],['Prepared by',PREPARER],['Classification',f.classification]];
  var cbH=2*34+14,cw=(CW-28)/3;
  rrect(M,y-cbH,CW,cbH,3,C.panel);
  cells.forEach(function(c,k){var cx=M+14+(k%3)*cw,cy=y-14-Math.floor(k/3)*34;text(c[0].toUpperCase(),cx,cy-7.2,F.mono,7.2,C.muted);var v=wrap(c[1],F.m,9.5,cw-8)[0]||'';text(v,cx,cy-21,F.m,9.5,C.ink);});
  y-=cbH+22;

  // sections
  f.sections.forEach(function(s){
    need(60);
    line(M,y,M+CW,y,C.white,.08);y-=7;
    page.drawRectangle({x:M,y:y-18,width:2.25,height:16,color:rgb(C.blue)});
    var hp=splitHeading(clean(s.title)),hs=15;
    text(hp[0],M+7.5,y-14,F.b,hs,C.ink);text(hp[1],M+7.5+F.b.widthOfTextAtSize(hp[0],hs),y-14,F.b,hs,C.link);
    y-=30;
    s.fields.forEach(function(fd){
      var v=rec.data[fd.id];
      if(fd.type==='table'){drawTable(fd,Array.isArray(v)?v:[]);return;}
      var val=fmtVal(fd,v),lines=val?wrap(val,F.r,10.3,CW):['-'];
      need(14+lines.length*15+8);
      text(clean(fd.label).toUpperCase(),M,y-7.2,F.mono,7.2,C.muted,{maxWidth:CW});
      y-=12;
      lines.forEach(function(l){if(y-15<M+30){newPage();}text(l,M,y-10.3,F.r,10.3,val?C.ink:C.faint);y-=15;});
      y-=8;
    });
    y-=6;
  });

  function drawTable(fd,rows){
    var cols=fd.columns,n=cols.length,cwid=CW/n,pad=6;
    need(30);
    text(clean(fd.label).toUpperCase(),M,y-7.2,F.mono,7.2,C.muted);y-=14;
    function head(){var hh=20;rrect(M,y-hh,CW,hh,4,C.head);cols.forEach(function(c,k){text(clean(c.label).toUpperCase(),M+k*cwid+pad,y-13,F.monoM,7,C.muted,{maxWidth:cwid-2*pad});});line(M,y-hh,M+CW,y-hh,C.purple,.45);y-=hh;}
    head();
    if(!rows.length){text('None recorded',M+pad,y-14,F.r,9.5,C.faint);y-=22;return;}
    rows.forEach(function(r){
      var cellLines=cols.map(function(c){return wrap(fmtVal(c,r[c.id])||'',F.r,9.3,cwid-2*pad);}),rh=Math.max.apply(null,cellLines.map(function(l){return l.length;}))*13+2*4.5;
      if(y-rh<M+30){newPage();head();}
      page.drawRectangle({x:M,y:y-rh,width:CW,height:rh,color:rgb(C.panel)});
      cellLines.forEach(function(ls,k){ls.forEach(function(l,j){text(l,M+k*cwid+pad,y-4.5-9.3-j*13,F.r,9.3,C.ink);});});
      line(M,y-rh,M+CW,y-rh,C.white,.06);y-=rh;
    });
    y-=12;
  }

  // footer band on last page
  var FB=128;if(y<30+FB+18){newPage();}
  var by=30;var bt=by+FB;
  page.drawRectangle({x:0,y:by,width:W,height:FB,color:rgb(C.panel)});
  gradRule(0,bt-2.25,W,2.25);
  function fb(fx,fyy){return [fx*W,bt-fyy*FB];}
  [[0,1,.368,0,C.blue,.6],[.074,1,.441,0,C.link,.22],[.637,1,1,.083,C.white,.05]].forEach(function(l){var a=fb(l[0],l[1]),b=fb(l[2],l[3]);line(a[0],a[1],b[0],b[1],l[4],l[5]);});
  line(0,bt-FB/2,W,bt-FB/2,C.white,.04);
  var sy=bt-22.5;
  page.drawImage(mk,{x:M,y:sy-42,width:42,height:42});
  var sx=M+42+12;
  text('Best regards,',sx,sy-10,F.r,9.75,C.muted);
  text(PREPARER,sx,sy-25,F.b,11.25,C.ink);
  text('LYPZA LLC',sx,sy-39,F.r,11.25,C.ink);
  text('Design, digital delivery, data, risk, policy and AI governance',sx,sy-53,F.r,9.4,C.muted);
  ['lypza.com','Client portal','office@lypza.com'].forEach(function(t,k){text(t,W-M-F.mono.widthOfTextAtSize(t,9),sy-10-k*14,F.mono,9,C.link);});

  // legal row on every page
  var N=pages.length;
  pages.forEach(function(pg,k){
    page=pg;var ly=k===N-1?by+12:24;
    if(k===N-1)line(M,ly+12,W-M,ly+12,C.white,.08);
    var lt=clean(client+' \u00b7 '+(f.classification||'Confidential')).toUpperCase(),rt=clean(id+' \u00b7 PAGE '+(k+1)+' OF '+N).toUpperCase();
    text(lt,M,ly,F.mono,8.25,C.faint);text(rt,W-M-F.mono.widthOfTextAtSize(rt,8.25),ly,F.mono,8.25,C.faint);
  });
  return await doc.save();
}

window.LZForms={pane:pane,_buildPdf:buildPdf,_state:X};
})();
