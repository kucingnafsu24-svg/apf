/* Halaman Request (/request): kirim & lihat daftar request. Data disimpan di tabel Supabase "requests"
   (buat dengan tools/request.sql). Kirim request butuh login; daftar request bisa dilihat semua orang. */
(function(){
 var C=window.APF_CONFIG||{};
 var $=function(id){return document.getElementById(id)};
 var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 var CATS=['Gambar','Psd','Clipfile','Asmr','Cosplayer','Live2d','Animasi','Game PC','Game Android','Manga','Font','VTuber / YouTuber','Lainnya'];
 var ST={pending:'Menunggu',processing:'Diproses',done:'Selesai',rejected:'Ditolak'};
 var COOLDOWN=30000; /* jeda antar kiriman di browser (batas harian dijaga di database) */
 var sb=null,user=null,rows=[],filter='all',lastSend=0,admin=false;

 function say(m,kind){var el=$('rq-msg');if(!m){el.hidden=true;return}el.hidden=false;el.className='rq-msg'+(kind?' '+kind:'');el.textContent=m}
 function ok(){return !!(window.supabase&&C.supabaseUrl&&C.supabaseAnonKey&&!/GANTI/.test(C.supabaseUrl)&&!/GANTI/.test(C.supabaseAnonKey))}
 function fmt(d){try{return new Date(d).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}}
 function human(e){
  var m=String((e&&e.message)||e||'');
  if(/Batas request/i.test(m))return 'Batas request harian tercapai (maksimal 5 per 24 jam). Coba lagi besok.';
  if(/row-level security|permission|JWT|not authenticated/i.test(m))return 'Kamu perlu login dulu untuk mengirim request.';
  if(/relation .* does not exist|schema cache|requests/i.test(m)&&/exist|cache/i.test(m))return 'Fitur request belum aktif: tabel "requests" belum dibuat di Supabase (jalankan tools/request.sql).';
  if(/check constraint|violates/i.test(m))return 'Isian tidak valid. Periksa judul (3–150 huruf) dan link (harus diawali http:// atau https://).';
  return 'Gagal memproses: '+m;
 }

 /* ---------- formulir ---------- */
 function drawForm(){
  var b=$('rq-body');
  if(!ok()){b.innerHTML='<div class="rq-login">Fitur request belum aktif (konfigurasi Supabase belum diisi).</div>';return}
  if(!user){b.innerHTML='<div class="rq-login">Login dulu untuk mengirim request.<br><a href="/login?next='+encodeURIComponent('/request')+'">Login</a></div>';return}
  b.innerHTML='<form id="rq-f" novalidate>'+
   '<label>Judul / nama yang dicari<input name="title" maxlength="150" required placeholder="Contoh: Nama artist, judul file, atau game"></label>'+
   '<label>Kategori<select name="category">'+CATS.map(function(c){return '<option>'+esc(c)+'</option>'}).join('')+'</select></label>'+
   '<label>Link referensi <small>(opsional)</small><input name="link" type="url" maxlength="500" placeholder="https://"></label>'+
   '<label>Keterangan <small>(opsional)</small><span class="rq-cnt" id="rq-c">0/1000</span><textarea name="note" maxlength="1000" placeholder="Detail tambahan, versi, atau kualitas yang diinginkan"></textarea></label>'+
   '<button class="rq-go" type="submit">Kirim request</button></form>';
  var f=$('rq-f');
  f.note.addEventListener('input',function(){$('rq-c').textContent=f.note.value.length+'/1000'});
  f.addEventListener('submit',submit);
 }
 function submit(e){
  e.preventDefault();say('');
  var f=e.target,t=f.title.value.trim(),l=f.link.value.trim(),n=f.note.value.trim(),btn=f.querySelector('.rq-go');
  if(t.length<3){say('Judul minimal 3 huruf.','err');return}
  if(l&&!/^https?:\/\/\S+$/i.test(l)){say('Link harus diawali http:// atau https://','err');return}
  var w=COOLDOWN-(Date.now()-lastSend);
  if(w>0){say('Tunggu '+Math.ceil(w/1000)+' detik sebelum mengirim request lagi.','err');return}
  btn.disabled=true;
  sb.from('requests').insert({title:t,category:f.category.value,link:l||null,note:n||null}).then(function(r){
   btn.disabled=false;
   if(r.error){say(human(r.error),'err');return}
   lastSend=Date.now();f.reset();$('rq-c').textContent='0/1000';
   say('Request terkirim. Terima kasih!','ok');load();
  },function(err){btn.disabled=false;say(human(err),'err')});
 }

 /* ---------- admin (hak akses dijaga database: tools/admin.sql) ---------- */
 function checkAdmin(){
  admin=false;if(!user){draw();return}
  sb.rpc('apf_is_admin').then(function(r){admin=!r.error&&r.data===true;draw()},function(){draw()});
 }
 function tools(r,st){
  return '<div class="rq-adm" data-id="'+esc(r.id)+'" style="display:grid;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line)">'+
   '<div style="display:flex;gap:8px"><button type="button" class="rq-set" data-s="processing" style="flex:1;padding:9px;border:0;border-radius:8px;background:#1f8a4c;color:#fff;font-weight:600;cursor:pointer">✓ Terima</button><button type="button" class="rq-set" data-s="rejected" style="flex:1;padding:9px;border:0;border-radius:8px;background:#be1e2d;color:#fff;font-weight:600;cursor:pointer">✕ Tolak</button></div>'+
   '<select aria-label="Status" style="padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--head)">'+Object.keys(ST).map(function(k){return '<option value="'+k+'"'+(k===st?' selected':'')+'>'+ST[k]+'</option>'}).join('')+'</select>'+
   '<textarea aria-label="Balasan admin" maxlength="500" placeholder="Balasan admin (terlihat semua orang)" style="padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--head);font:inherit">'+esc(r.admin_note||'')+'</textarea>'+
   '<div style="display:flex;gap:8px"><button type="button" class="rq-save">Simpan</button><button type="button" class="rq-del" data-id="'+esc(r.id)+'">Hapus request</button></div></div>';
 }
 /* ---------- daftar ---------- */
 function draw(){
  var box=$('rq-list'),a=rows.filter(function(r){return filter==='all'||r.status===filter});
  if(!a.length){box.innerHTML='<div class="rq-empty">'+(rows.length?'Tidak ada request dengan status ini.':'Belum ada request. Jadilah yang pertama!')+'</div>';return}
  box.innerHTML=a.map(function(r){
   var st=ST[r.status]?r.status:'pending',mine=user&&r.user_id===user.id&&st==='pending';
   return '<article class="rq-i"><div class="rq-t"><h3>'+esc(r.title)+'</h3><span class="rq-b '+st+'">'+ST[st]+'</span></div>'+
    '<p class="rq-m">'+esc(r.category||'Lainnya')+' · oleh '+esc(r.author||'Anonim')+' · '+fmt(r.created_at)+'</p>'+
    (r.note?'<p class="rq-n">'+esc(r.note)+'</p>':'')+
    (r.link&&/^https?:\/\//i.test(r.link)?'<a class="rq-l" href="'+esc(r.link)+'" target="_blank" rel="noopener noreferrer nofollow">'+esc(r.link)+'</a>':'')+
    (r.admin_note?'<div class="rq-a"><b>Admin:</b> '+esc(r.admin_note)+'</div>':'')+
    (admin?tools(r,st):mine?'<div><button type="button" class="rq-del" data-id="'+esc(r.id)+'">Hapus request</button></div>':'')+
    '</article>'}).join('');
 }
 function load(){
  if(!ok()){$('rq-list').innerHTML='<div class="rq-empty">Fitur request belum aktif.</div>';return}
  sb.from('requests').select('id,user_id,author,title,category,link,note,status,admin_note,created_at').order('created_at',{ascending:false}).limit(100).then(function(r){
   if(r.error){$('rq-list').innerHTML='<div class="rq-empty">'+esc(human(r.error))+'</div>';return}
   rows=r.data||[];draw();
  },function(err){$('rq-list').innerHTML='<div class="rq-empty">'+esc(human(err))+'</div>'});
 }
 $('rq-tabs').addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button');if(!b)return;
  filter=b.getAttribute('data-s');[].forEach.call($('rq-tabs').children,function(x){x.className=x===b?'on':''});draw();
 });
 $('rq-list').addEventListener('click',function(e){
  var q=e.target.closest&&e.target.closest('.rq-set');
  if(q){var box=q.closest('.rq-adm');box.querySelector('select').value=q.getAttribute('data-s');box.querySelector('.rq-save').click();return}
  var v=e.target.closest&&e.target.closest('.rq-save');
  if(v){var w=v.closest('.rq-adm');v.disabled=true;
   sb.from('requests').update({status:w.querySelector('select').value,admin_note:w.querySelector('textarea').value.trim()||null}).eq('id',w.getAttribute('data-id')).select('id').then(function(r){
    v.disabled=false;
    if(r.error||!(r.data||[]).length){say(r.error?human(r.error):'Gagal menyimpan: akun ini belum punya izin admin.','err');return}
    say('Request diperbarui.','ok');load();
   });return}
  var b=e.target.closest&&e.target.closest('.rq-del');if(!b||!confirm('Hapus request ini?'))return;
  b.disabled=true;
  sb.from('requests').delete().eq('id',b.getAttribute('data-id')).then(function(r){
   if(r.error){b.disabled=false;say(human(r.error),'err');return}
   say('Request dihapus.','ok');load();
  });
 });

 /* ---------- mulai ---------- */
 if(ok()){
  sb=window.supabase.createClient(C.supabaseUrl,C.supabaseAnonKey);
  sb.auth.getSession().then(function(r){user=r.data&&r.data.session&&r.data.session.user||null;drawForm();load();checkAdmin()},function(){drawForm();load()});
  sb.auth.onAuthStateChange(function(_e,s){var n=s&&s.user||null;if((n&&n.id)!==(user&&user.id)){user=n;drawForm();setTimeout(checkAdmin,0)}});
 }else{drawForm();load()}
})();
